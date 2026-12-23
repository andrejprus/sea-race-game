"use strict";

// Powertrain only. The existing hull solver applies the returned jet force
// once, in its own frame. Units are SI except engine ratings (kW and rpm).
SeaRace.propulsion = (() => {
  const { clamp } = SeaRace.math;

  const omega = Math.PI / 30;
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const follow = (x, goal, time, dt) => x + (goal - x) * -Math.expm1(-dt / time);
  // Pump matching, effective wetted CdA (m²) and full-range response times.
  // These are game calibrations, independent of the current payload.
  const profiles = {
    Beginner:     { pull: 132, area: .0072, rise: .45, recovery: .60, rpm: 6800, lag: .17 },
    Recreational: { pull: 213, area: .0048, rise: .34, recovery: .49, rpm: 7350, lag: .13 },
    Sport:        { pull: 209, area: .00412, rise: .25, recovery: .40, rpm: 8050, lag: .10 },
    Racing:       { pull: 286, area: .00372, rise: .15, recovery: .25, rpm: 8900, lag: .07 },
    Freestyle:    { pull: 232, area: .0049, rise: .18, recovery: .33, rpm: 8450, lag: .08 },
    Heavy:        { pull: 275, area: .0042, rise: .37, recovery: .54, rpm: 7200, lag: .15 },
    Supercharged: { pull: 327, area: .0039, rise: .16, recovery: .29, rpm: 9300, lag: .08 },
  };
  const defaults = {
    minimum_rpm: 750, idle_rpm: 1380, rpm_increase_rate: 20400, rpm_decrease_rate: 14200,
    engine_efficiency: .95, unloaded_power: .14, loaded_rpm_ratio: .934, rpm_response: .095,
    throttle_fall_time: .19, throttle_deadzone: .012, reverse_rpm_input: .69,
    engine_power_curve: [.045, .12, .29, .51, .74, .91, 1, .982],
    engine_torque_curve: [.23, .42, .69, .88, .98, 1, .96, .87],
    throttle_response_curve: [0, .25, .5, .75, 1],
    jet_efficiency_curve: [.965, .985, 1, .997, .981],
    jet_thrust_curve: [1, 1.08, 1.14, 1.19, 1.22],
    jet_intake_submersion_threshold: .036, ventilation_threshold: .044,
    ventilation_time: .054, exposure_speed: 2.8, ventilation_loss: .5,
    cavitation_efficiency_curve: [1, .99, .955, .875, .76],
    suction_pressure: 130000, atmospheric_pressure: 101325, vapour_pressure: 2300,
    ram_recovery: .09, cavitation_range: 39000, cavitation_time: .084,
    planing_transition_curve: [0, .055, .38, .82, 1],
    loaded_response: .076, vibration_divisor: 10, jet_height_offset: .019,
    pump_reference_speed: 30, pump_arm: .84, peak_torque_ratio: .84,
    entry_load_gain: .12, trim_limit: .2, lift_at_rest: .6,
    transition_width: 1.32, transition_time: .13, trim_gain: 1.6, balance_gain: .59,
    wetted_gain: .42, immersion_drag: .68, turn_drag: .18, bow_wave_drag: .39,
    induced_drag: .72, induced_limit: .22,
    face_slope: .16, wave_gravity: .23, wave_loss: .15,
    acceleration_assist_strength: 0, maximum_assist_force: 240,
    landing_thrust_recovery_time: .43, bad_entry_delay: 2.2, entry_speed: 10,
    entry_slip: 8, entry_angle: .56, entry_spin: 5, entry_horizontal: 32,
    camera_acceleration_response: .52, camera_fov_response: .061,
    camera_load_vibration: .008, camera_filter: 5, acceleration_scale: 7,
    acceleration_filter: 11, hull_vibration: .0016,
    emergency_velocity_limit: 145,
  };
  // Uniformly spaced samples, linear interpolation, no allocations during a tick.
  function curve(table, x) {
    const index = clamp(x) * (table.length - 1);
    const i = Math.min(index | 0, table.length - 2);
    return table[i] + (table[i+1] - table[i]) * (index - i);
  }
  const inRange = (v, min, max, fallback) => Number.isFinite(v) && v >= min && v <= max ? v : fallback;
  function setup(b, options) {
    const m = b.body, h = b.hull, o = options || {};
    const name = typeof o.acceleration_profile === "string" && Object.hasOwn(profiles, o.acceleration_profile) ? o.acceleration_profile : SeaRace.fleet.vehicles[b.vehicle].accelerationProfile;
    const profile = profiles[name];
    const max = inRange(o.maximum_engine_rpm ?? o.maximum_rpm, 4000, 16000, profile.rpm);
    const min = inRange(o.minimum_rpm, 200, 1600, defaults.minimum_rpm);
    const idle = inRange(o.idle_rpm, min, max * .6, Math.max(min, defaults.idle_rpm));
    const intake = o.jet_intake_position;
    const cfg = {
      ...defaults, throttle_rise_time: profile.rise, engine_response_time: profile.lag,
      jet_thrust_recovery_time: profile.recovery, planing_lift_coefficient: m.planing_lift,
      maximum_jet_thrust: h.thrust * h.pumpMatch * profile.pull,
    };
    for (const key in cfg) {
      const value = key === "jet_thrust_curve" ? o.jet_thrust_speed_curve ?? o[key] : o[key];
      const fallback = cfg[key];
      if (Array.isArray(fallback)) {
        const ramp = key === "throttle_response_curve" || key === "planing_transition_curve";
        const valid = Array.isArray(value) && value.length >= 2 && value.length <= 256 &&
          Array.from(value).every((n, i) => Number.isFinite(n) && n >= 0 && n <= 2 &&
            (!ramp || !i || n >= value[i - 1])) &&
          (!ramp || (value[0] === 0 && value[value.length - 1] === 1));
        cfg[key] = Object.freeze(valid ? value.slice() : fallback);
      } else {
        const zero = key.startsWith("camera_") || key.includes("assist") ||
          key === "throttle_deadzone" || key === "hull_vibration" || key === "induced_drag";
        cfg[key] = inRange(value, zero ? 0 : fallback * .08, fallback ? fallback * 5 : 1, fallback);
      }
    }
    const ratedTorque = m.engine_power_kw * 1000 / (profile.rpm * omega * cfg.peak_torque_ratio);
    cfg.engine_torque_nm = inRange(o.engine_torque_nm, 1, 3000, ratedTorque);
    cfg.engine_efficiency = clamp(cfg.engine_efficiency);
    cfg.ventilation_loss = clamp(cfg.ventilation_loss);
    cfg.lift_at_rest = clamp(cfg.lift_at_rest);
    cfg.wetted_gain = clamp(cfg.wetted_gain, 0, .95);
    cfg.reverse_rpm_input = clamp(cfg.reverse_rpm_input);
    cfg.pump_arm = clamp(cfg.pump_arm);
    cfg.throttle_deadzone = clamp(cfg.throttle_deadzone, 0, .25);
    cfg.loaded_rpm_ratio = clamp(cfg.loaded_rpm_ratio, .6, 1);
    cfg.unloaded_power = clamp(cfg.unloaded_power);
    cfg.emergency_velocity_limit = inRange(o.emergency_velocity_limit, 75, 500, defaults.emergency_velocity_limit);
    cfg.planing_transition_speed = inRange(o.planing_transition_speed, 2, 45, 0);
    cfg.jet_intake_position = Object.freeze({
      x: inRange(intake?.x, -m.rail, m.rail, 0),
      y: inRange(intake?.y, -1, 1, cfg.jet_height_offset - m.keel),
      z: inRange(intake?.z, -h.length/2, h.length/2, -cfg.pump_arm * m.arm),
    });
    cfg.minimum_rpm = min;
    cfg.idle_rpm = idle;
    // Game calibration in kg/s. Larger motors and a faster idle consume more.
    const idleFuel = .0002 * Math.sqrt(m.engine_power_kw / 100) * idle / defaults.idle_rpm;
    cfg.idle_fuel_kg_s = inRange(o.idle_fuel_kg_s, 0, .003, clamp(idleFuel, .00008, .0006));
    // Match the impeller to the installed engine at its loaded operating point.
    // A lower torque limit must leave the same impeller on the shaft.
    const rated = profile.rpm * cfg.loaded_rpm_ratio;
    const span = omega * Math.max(profile.rpm * .1, rated - idle);
    const nominal = h.power * 735.499 * defaults.engine_efficiency *
      curve(defaults.engine_power_curve, cfg.loaded_rpm_ratio) / (omega * rated);
    cfg.pump_torque_factor = nominal / (span * span);
    const inertia = .34 * nominal * cfg.rpm_response / span;
    cfg.engine_inertia_kg_m2 = inRange(o.engine_inertia_kg_m2, .001, .5, clamp(inertia, .003, .075));
    b.drive = Object.freeze({ ...cfg, name, maximum_rpm: max });
    // The impeller is sized from the installed hardware. An override of
    // shaft power or fluid density must not resize the intake or change drag.
    const reference = h.power * 735.499 * SeaRace.mass.defaults.jet_efficiency * defaults.engine_efficiency;
    m.pull = cfg.maximum_jet_thrust;
    m.pumpSpeed = Math.sqrt(2 * reference / m.pull * cfg.pump_reference_speed);
    m.dragArea = profile.area * h.dragScale;
    // A lower rev ceiling does not resize the impeller or raise rated torque.
    m.ratedFlow = m.pull ** 2 / (2 * reference) * (m.water_density / SeaRace.mass.water.sea) *
      (max / profile.rpm);
    b.engine = SeaRace.engineState.create(m);
  }

  function reset(b) {
    // A new race starts warm. Remounting a stalled craft must spin it up.
    const idle = b.drive.idle_rpm;
    Object.assign(b.engine, {
      input: 0, request: 0, command: 0, requestedPower: 0, power: 0, torque: 0,
      rpm: b.engine.fuelKg ? Math.min(b.engine.rpm ?? idle, idle) : 0, load: 0, thrust: 0, assist: 0,
      boostRequest: false, boostArmed: false, fuelRate: 0, spinPower: 0, pumpPower: 0,
      massFlow: 0, jetDelta: 0, depth: 0, wet: 1, prime: 1, flooded: true,
      ventilation: 0, cavitation: 0, efficiency: 0, landing: 0, shaftLoad: 1,
      airDrag: 0, waterDrag: 0, waveForce: 0, emergency: b.velocity?.alarms ?? 0,
    });
    b.rpm = b.engine.rpm / b.drive.maximum_rpm;
    b.jetOutput = b.motorLoad = b.motorPhase = b.motorShake = 0;
  }
  function throttle(b, level, dt) {
    const p = b.drive, e = b.engine;
    e.request = b.fallen || !Number.isFinite(level) ? 0 : clamp(level);
    const target = e.request <= p.throttle_deadzone ? 0 : clamp(curve(p.throttle_response_curve, e.request));
    const time = target > b.jet ? p.throttle_rise_time : p.throttle_fall_time;
    b.jet += clamp(target - b.jet, -dt/time, dt/time);
    e.command = follow(e.command, Math.max(b.jet, p.reverse_rpm_input * b.brake.pump), p.engine_response_time, dt);
    if (!target && e.command < 1e-5) e.command = 0;
  }

  function landing(b, impact) {
    const e = b.engine, p = b.drive;
    const angle = Math.hypot(impact.pitch, impact.roll) / p.entry_angle;
    const speed = impact.normal / p.entry_speed * (1 + b.speed / p.entry_horizontal);
    const unstable = Math.hypot(b.bankRate, b.pitchRate) / p.entry_spin;
    e.landing = clamp(angle + Math.abs(impact.side) / p.entry_slip + unstable + p.entry_load_gain * speed);
    e.prime = 0;
  }

  function planing(b, v, dt) {
    const p = b.drive, m = b.body;
    const braking = curve(b.brakeConfig.braking_planing_transition_curve, b.brake.active);
    const transition = (p.planing_transition_speed || m.planingSpeed) * (braking || 1);
    const trim = clamp(-SeaRace.math.deltaAngle(0,b.trim) - m.along, -p.trim_limit, p.trim_limit);
    const balance = m.center.z / m.arm;
    const gain = 1 + p.trim_gain * trim - p.balance_gain * balance;
    // Hydrodynamic support is measured at the preceding pressure step.
    // The throttle and trim response follows it, never providing the lift.
    const relief = m.immersionConfig;
    const support = clamp(m.dynamicSupport / relief.planing_support);
    const speed = support * clamp(v * gain / (transition * p.transition_width));
    const target = b.jump || b.onRamp ? 0 : clamp(curve(p.planing_transition_curve, speed));
    b.planing = follow(b.planing, target, p.transition_time, dt);
    return b.planing;
  }

  function pull(speed, massFlow, watts, maximum) {
    if (!(watts > 0 && massFlow > 0)) return 0;
    return Math.min(maximum, 2 * watts / (Math.sqrt(speed*speed + 2*watts/massFlow) + speed));
  }

  // Integrate the shaft once the actual fuel-limited engine power is known.
  // Work used to speed up the rotor cannot also accelerate the water.
  function spin(b, running, watts, density, dt) {
    const p = b.drive, e = b.engine;
    e.spinPower = 0;
    if (!running) {
      e.rpm = Math.max(e.rpm - p.rpm_decrease_rate * dt, follow(e.rpm, 0, p.rpm_response, dt));
      if (e.rpm < 1) e.rpm = 0;
      return;
    }
    if (e.rpm < p.idle_rpm) {
      // The starter turns the motor with the jet disengaged.
      const rate = Math.min(p.rpm_increase_rate, p.idle_rpm / p.rpm_response);
      e.rpm = Math.min(p.idle_rpm, e.rpm + rate * dt);
      return;
    }
    const w = omega * e.rpm, excess = omega * Math.max(0, e.rpm - p.idle_rpm);
    const inertia = p.engine_inertia_kg_m2;
    // Pump torque grows quadratically with speed above idle. Aeration
    // unloads the coupling, cavitation reduces blade loading even when wet.
    const wet = density / SeaRace.mass.water.sea * (1 - .16 * e.cavitation ** 2);
    const dry = .72 * p.unloaded_power;
    const k = p.pump_torque_factor * (dry + (wet - dry) * e.shaftLoad);
    const drag = inertia / p.rpm_response * clamp(1 - 10 * e.command);
    const load = (k * excess + drag) * excess;
    // Implicit slope of the resisting torque damps the step for light rotors.
    const net = watts / w - load;
    const dw = dt * net / (inertia + dt * (2 * k * excess + drag));
    // Integrate positive work as a change in ½ I ω². On overrun,
    // friction and churning dissipate the slowing rotor's energy.
    const delta = dw > 0 ? 2 * dw / (1 + Math.sqrt(1 + 2 * dw / w)) : dw;
    const next = e.rpm + clamp(delta / omega, -p.rpm_decrease_rate * dt, p.rpm_increase_rate * dt);
    e.rpm = clamp(next, p.idle_rpm, p.maximum_rpm);
    const end = omega * e.rpm;
    e.spinPower = Math.max(0, inertia * (end - w) * (end + w) / (2000 * dt));
  }

  function update(b, dt, assisted = false) {
    const p = b.drive, e = b.engine, m = b.body, a = p.jet_intake_position;
    // Sample the intake at its actual rotated world position before the
    // horizontal step. A chine can remain afloat after the pump runs dry.
    const cfg = b.water?.config;
    SeaRace.balance.axes(b);
    const at = SeaRace.balance.world(b,a,m.intake);
    // The intake is a single point. Even distant AI must lose thrust on
    // the same short trough, which is not resolved by a hull-centre tangent.
    const inlet=b.water?.ready?b.water.sample(at.x,at.z,b.water.time,m.intakeWater):null;
    const surface=inlet?inlet.height:m.surface+a.z*m.along-a.x*m.cross;
    const density=inlet?.density??m.water_density;
    const depth = m.intakeDepth = surface - at.y;
    const exposure = clamp((e.depth - depth) / (dt * p.exposure_speed));
    e.depth = depth;
    const band = cfg?.water_contact_hysteresis ?? 0;
    const detached = b.jump || b.fallen || (!m.wetPoints && !b.onRamp);
    if (detached || depth <= 0) e.flooded = false;
    else if (depth >= band) e.flooded = true;
    const targetWet = smooth(depth / p.jet_intake_submersion_threshold);
    const rate = targetWet < e.wet ? cfg?.wave_intake_response : cfg?.wave_intake_recovery;
    e.wet = !e.flooded ? 0 : rate ? follow(e.wet,targetWet,1/rate,dt) : targetWet;
    const entrained = (inlet?.aeration || 0) * m.immersionConfig.aeration_loss;
    const air = e.wet ? 1 - (1-entrained)*(1-smooth(1 - depth / p.ventilation_threshold + exposure * (1 - e.wet))) : 1;
    e.ventilation = follow(e.ventilation, air, air > e.ventilation ? p.ventilation_time : p.jet_thrust_recovery_time, dt);
    const recovery = p.jet_thrust_recovery_time + p.landing_thrust_recovery_time * e.landing * p.bad_entry_delay;
    // A passing hollow interrupts inflow immediately but the pump
    // retains water for a short interval. A full flight drains it.
    e.prime = detached ? 0 : follow(e.prime, e.wet, recovery / 3, dt);
    e.landing = follow(e.landing, 0, recovery, dt);
    const feed = e.prime * e.wet * (1 - p.ventilation_loss * e.ventilation);
    b.immersion = clamp(feed);
    SeaRace.engineState.regulate(b, dt);
    const running = e.fuelKg > 0 && !b.fallen;
    if (!running || e.rpm < p.idle_rpm) e.command = 0;
    // Part-load pumping losses reduce usable torque at small openings.
    // Keep the measured actuator command intact. Match both value and
    // slope at idle (including brake modulation) and half throttle.
    const partial = 2 * e.command * Math.max(0, 1 - 2 * e.command);
    const effective = e.command * (1 - partial * partial);
    const speed = b.flowSpeed;
    // Rotating parts unload over several ticks even on a sharp crest.
    // Water delivery still stops on the first fully dry tick.
    e.shaftLoad = follow(e.shaftLoad, b.immersion, p.loaded_response, dt);
    e.load = effective * e.shaftLoad * e.powerLimit;
    // Cavitation from local suction pressure, distinct from entrained air.
    const suction = p.suction_pressure * b.rpm ** 2 * e.load;
    const head = density * (m.gravity * Math.max(0,depth) + .5 * speed ** 2 * p.ram_recovery);
    const deficit = (suction + p.vapour_pressure - p.atmospheric_pressure - head) / p.cavitation_range;
    e.cavitation = follow(e.cavitation, clamp(deficit), p.cavitation_time, dt);
    const hydraulic = clamp(curve(p.cavitation_efficiency_curve, e.cavitation)) * m.efficiency;
    e.efficiency = clamp(hydraulic * curve(p.jet_efficiency_curve, speed / m.pumpSpeed)) * b.immersion;
    const boost = 1 + b.speedConfig.boost_force * b.turbo / m.pull;
    e.requestedPower = e.request * m.engine_power_kw * boost;
    const power = m.engine_power_kw * curve(p.engine_power_curve, b.rpm);
    const torque = p.engine_torque_nm * curve(p.engine_torque_curve, b.rpm);
    const availability = Math.min(power, torque * omega * e.rpm / 1000);
    const output = availability * effective * boost * p.engine_efficiency * e.powerLimit;
    const flow = e.rpm < p.idle_rpm ? 0 :
      m.ratedFlow * (density / m.water_density) * b.rpm * curve(p.jet_thrust_curve, speed / m.pumpSpeed);
    e.massFlow = flow * b.immersion;
    e.maxPull = m.pull * boost;
    const fraction = p.unloaded_power + (1 - p.unloaded_power) * e.shaftLoad;
    const shaft = SeaRace.stability.assist(b, output * fraction, availability * p.engine_efficiency * e.powerLimit * fraction, dt);
    SeaRace.engineState.deliver(b, shaft, dt);
    // Off-throttle steering spends its supplement directly on the jet.
    spin(b, running, 1000 * Math.min(output * fraction, e.power), density, dt);
    b.rpm = e.rpm / p.maximum_rpm;
    e.pumpPower = Math.max(0, e.power - e.spinPower);
    e.torque = e.rpm ? e.power * 1000 / (omega * e.rpm) : 0;
    // P = ṁ Δv (v + Δv/2). Rationalized positive root stays well
    // conditioned at coast and does not divide by the boat's speed at rest.
    const watts = e.pumpPower * 1000 * e.efficiency;
    e.thrust = pull(speed, e.massFlow, watts, e.maxPull);
    e.jetDelta = e.massFlow ? e.thrust / e.massFlow : 0;
    e.assist = assisted ? Math.min(e.thrust * p.acceleration_assist_strength, p.maximum_assist_force) : 0;
    SeaRace.braking.divert(b, dt);
    b.motorLoad = e.load;
    b.motorPhase = (b.motorPhase + dt * e.rpm * omega / p.vibration_divisor) % (2 * Math.PI);
    b.motorShake = Math.sin(b.motorPhase) * e.load;
    e.airDrag = e.waterDrag = e.waveForce = 0;
  }
  return { defaults, profiles, curve, pull, setup, reset, throttle, landing, planing, update };
})();
