"use strict";

SeaRace.balanceControl = (() => {
  const B = SeaRace.balance;
  const { clamp, deltaAngle } = SeaRace.math;
  const parameters = {
    rider_lean_forward_limit: 0.195,
    rider_lean_backward_limit: 0.17,
    rider_lean_side_limit: 0.215,
    rider_lean_speed: 1.65,
    rider_return_speed: 1.12,
    center_of_mass_smoothing: 10,
    center_of_mass_max_shift: 0.083,
    capsize_angle_threshold: 1.66,
    lod_distance: 82,
    control_window: 0.42,
    trick_torque: 8600,
    air_steer: 235,
    wave_yaw_factor: 0.046,
    entry_fall_speed: 14,
    max_deck_moment: 11800,
    deck_stiffness: 154000,
    deck_damping: 10600,
    rail_stiffness: 26000,
    rail_damping: 3050,
    jet_height: 0.055,
    drag_height: 0.028,
    brake_height: -0.07,
    grip_height: 0.178,
    rail_moment: 1430,
    anchor_rate: 6.5,
    max_depth: 0.62,
    planing_lift: 0.0075,
    vertical_damping: 0.19,
    wave_follow: 0.26,
    max_surface_rate: 5,
    entry_velocity: 3,
    collision_duration: 0.36,
    fall_roll_speed: 3.4,
    floating_rider_height: 0.22,
    floating_rider_drag: 4,
    immersion_damping_depth: 0.065,
    slide_moment_loss: 0.43,
    stunt_assist_loss: 0.75,
    slow_assist: 0.65,
    assisted_pitch_drag: 105,
    assisted_pitch_spring: 185,
    assisted_yaw_drag: 65,
    assisted_roll_drag: 180,
    assisted_roll_spring: 510,
    lift_loss: 0.78,
    rate_penalty: 0.11,
    slip_penalty: 0.14,
    risk_threshold: 0.8,
    deck_load_rate: 4.3,
    rider_acceleration_scale: 16,
    rider_heave_scale: 6,
    rider_lag: 5,
    rider_steer: 0.83,
    rider_centripetal: 0.24,
    rider_slip: 0.008,
    rider_roll: 0.055,
    rider_impact: 0.28,
    rider_inertia: 0.078,
    rider_lurch: 0.064,
    rider_throttle: 0.039,
    rider_plane: 0.04,
    rider_deck: 0.21,
    rider_compression: 0.04,
    rider_pitch: 0.022,
    rider_air_lean: 0.12,
    rider_shock: 0.27,
    rider_launch_rise: 0.293,
    rider_plane_rise: 0.034,
    rider_deck_squat: 0.28,
    rider_squat: 0.072,
    rider_wave: 0.013,
    rider_air_tuck: 0.14,
    rider_water_tuck: 0.29,
    rider_run_tuck: 0.12,
    anchor_return_time: 0.18,
    risk_rate: 0.17,
    risk_slip: 0.02,
    risk_time: 0.62,
    shock_velocity: 10,
    aero_min_speed: 4,
    trick_response: 4,
    air_pitch_arm: 6.4,
    air_roll_arm: 1.85,
    air_roll_spring: 340,
    air_roll_drag: 98,
    air_yaw_drag: 85,
    entry_pitch_spring: 7200,
    entry_pitch_drag: 2050,
    entry_angle: 0.045,
    entry_angle_gain: 0.004,
    entry_angle_max: 0.32,
    entry_trim_control: 0.2,
    entry_angle_min: -0.11,
    brake_brace: 1.65,
    brake_tuck: 0.32,
    brake_skid: 0.18,
  };
  const profiles = {
    arcade: {
      stabilization_strength: 1.55,
      stabilization_max_torque: 1220,
      air_control_strength: 1.32,
      air_control_max_torque: 980,
      landing_stabilization_strength: 1.52,
    },
    balanced: {
      stabilization_strength: 0.86,
      stabilization_max_torque: 780,
      air_control_strength: 1,
      air_control_max_torque: 710,
      landing_stabilization_strength: 1,
    },
    simulation: {
      stabilization_strength: 0.13,
      stabilization_max_torque: 170,
      air_control_strength: 0.25,
      air_control_max_torque: 260,
      landing_stabilization_strength: 0.16,
    },
  };
  // Rider displacement in metres and tuck. Angular targets are in tricks.js.
  const tricks = {
    frontflip: [0, 0.02, 0.16, 1],
    backflip: [0, 0.03, -0.16, 1],
    barrelRoll: [-0.18, 0.05, 0, 0.9],
    flatSpin: [-0.06, 0.015, -0.04, 0.88],
    superman: [0, 0.17, -0.17, 0],
    noHands: [0, 0.16, -0.08, 0.06],
    oneHand: [-0.09, 0.14, 0.03, 0.21],
  };
  for (const key of SeaRace.tricks.keys)
    if (SeaRace.tricks.figures[key].axis === "y") tricks[key] = tricks.flatSpin;
  const positive = new Set([
    "control_window",
    "capsize_angle_threshold",
    "max_depth",
    "immersion_damping_depth",
    "rider_acceleration_scale",
    "rider_heave_scale",
    "entry_velocity",
    "shock_velocity",
    "center_of_mass_smoothing",
    "rider_lean_speed",
    "rider_return_speed",
    "anchor_rate",
    "collision_duration",
  ]);
  const valid = (n, k) => Number.isFinite(n) && Math.abs(n) <= Math.abs(k) * 5 && n * k >= 0;
  function profile(b, key, custom) {
    const m = b.body;
    m.profile = Object.hasOwn(profiles, key) ? key : "balanced";
    const p = profiles[m.profile];
    if (b.inertia) {
      custom = custom ? { ...b.inertia.overrides, ...custom } : b.inertia.overrides;
      m.inertia_config = SeaRace.inertia.configure(custom, m.profile);
    }
    if (b.brake) SeaRace.braking.setup(b, custom);
    for (const k in p) m[k] = valid(custom?.[k], p[k]) ? custom[k] : p[k];
  }
  function setup(b, input) {
    const m = b.body;
    for (const k in parameters) {
      const v = input[k];
      const allowed = k.endsWith("_height")
        ? Number.isFinite(v) && Math.abs(v) <= 1
        : valid(v, parameters[k]);
      m[k] = allowed && (!positive.has(k) || v > 0) ? v : parameters[k];
    }
    if (!Number.isFinite(input.jet_height))
      m.jet_height += m.pump_mass_position.y - B.layouts[b.vehicle].pump_mass_position.y;
    m.capsize_angle_threshold = Math.min(Math.PI, m.capsize_angle_threshold);
    profile(b, input.stabilization ?? input.cornering_physics_profile, input);
    m.stability = 1;
    m.trickBlend = 0;
    m.landingRisk = 0;
    m.flightTime = 0;
    m.trickAxis = B.vec();
    m.reaction = B.vec();
    m.hitTime = 0;
    m.leanInertia = 0;
    b.massSide = b.massRise = b.massForward = b.massTuck = 0;
  }
  function shift(current, goal, m, dt) {
    const v = Math.abs(goal) < Math.abs(current) ? m.rider_return_speed : m.rider_lean_speed;
    const d = goal - current;
    return Math.abs(d) < 1e-6
      ? goal
      : current + clamp(d * -Math.expm1(-m.center_of_mass_smoothing * dt), -v * dt, v * dt);
  }
  function anchor(current, goal, m, dt) {
    return current + clamp(goal - current, -m.anchor_rate * dt, m.anchor_rate * dt);
  }
  function posture(b, dt) {
    const m = b.body,
      air = b.freeY != null;
    if (b.fallen) return;
    const a = clamp(
      (b.acceleration * m.inertia_config.rider_inertia_response) / m.rider_acceleration_scale,
      -1,
      1,
    );
    const incoming = clamp(-b.heave / m.rider_heave_scale);
    const plane = b.planing;
    const corner=b.corner, cfg=b.cornerConfig;
    const lateral = clamp((corner?.lateralG ?? 0), -1, 1);
    const brace=(cfg?.rider_balance_strength ?? 0)*Math.sin(b.bank)*(corner?.release ?? 0);
    const side = clamp(
      b.lean * m.rider_steer * (cfg?.rider_weight_transfer_strength ?? 1) - brace +
        lateral * m.rider_centripetal -
        b.slip * m.rider_slip -
        b.bankRate * m.rider_roll,
      -1,
      1,
    );
    // Summing patch loads at equilibrium may leave a few ulps of excess
    // support. A stationary rider should keep the cached tensor.
    const excess = m.support * m.inverse / m.gravity - 1;
    const compressionWave = air || b.onRamp || excess < 1e-10 ? 0 : clamp(excess / 3);
    const load = clamp(b.impact + m.rider_impact * (incoming + compressionWave));
    const v = b.jumpVelocity;
    m.flightTime = air ? (v + Math.sqrt(v * v + 2 * m.gravity * b.jump)) / m.gravity : 0;
    const group = SeaRace.riderLoad.step(b, dt, load);
    // Initial inertial lurch under braking, followed by counter-lean.
    m.leanInertia += (a - m.leanInertia) * -Math.expm1(-m.rider_lag * dt);
    let z = air
      ? m.rider_air_lean * (b.brake.actual * b.brakeConfig.air_brake_control - b.jet) * (1 - .6 * group)
      : m.rider_inertia * m.leanInertia -
        m.rider_lurch * (a - m.leanInertia) +
        m.rider_throttle * b.jet +
        m.rider_plane * plane -
        m.rider_deck * b.deckPitch -
        m.rider_compression * load -
        m.rider_pitch * b.pitchRate;
    // A recovering rider has less leverage to hold the inside line.
    let x = -side * m.rider_lean_side_limit * (1 - .55 * m.balanceLoss) + m.swayX;
    z += m.swayZ;
    // Stand on the footwells once support leaves the hull. Keep travel in
    // the knees for entry. The regular mass solver below also interpolates
    // into and out of any trick, so there is no separate visual offset.
    const extension = air ? m.rider_launch_rise * (1 - .16 * clamp(-v / m.rider_heave_scale)) : 0;
    let y = air
      ? extension - .28 * m.rider_squat * group
      : m.rider_plane_rise * plane -
        m.rider_deck_squat * b.deckPitch -
        m.legCompression -
        m.rider_wave * clamp(b.heave, -1, 1);
    let tuck = air ? m.rider_air_tuck * group : load * m.rider_water_tuck + plane * m.rider_run_tuck;
    if (air) {
      z *= .25;
    } else if (b.turbo > 0 && !b.onRamp && !b.fallen) {
      // Brace against the bars and lower the hips as the bow lifts.
      z += .052 * b.turbo;
      y -= .047 * b.turbo;
      tuck += .54 * b.turbo;
    }
    const brake = b.brake,
      pBrake = b.brakeConfig;
    const braking = !air && !b.onRamp && !b.reverse && !brake.ready;
    const compression = braking ? b.brakeLoad * m.inertia_config.rider_inertia_response : 0;
    // Settle back as the bucket takes load, even before peak deceleration.
    // Let go of the brace near rest. Reverse uses the same control.
    const push = braking ? brake.actual * clamp(b.flowSpeed / 3) * m.inertia_config.rider_inertia_response : 0;
    brake.brace += (Math.max(compression, push) - brake.brace) * -Math.expm1(-dt / pBrake.rider_braking_response_time);
    if (!air) {
      z += pBrake.rider_braking_lean_strength * (compression - m.brake_brace * brake.brace);
      y = Math.max(-.065, y - .55 * pBrake.rider_braking_lean_strength * compression);
      tuck += compression * (m.brake_tuck + m.brake_skid * b.skid);
    }
    const time = clamp(m.flightTime / m.control_window);
    m.landingRisk = clamp(
      (Math.abs(Math.sin(b.trim)) +
        Math.abs(Math.sin(b.bank)) +
        m.risk_rate * Math.hypot(b.bankRate, b.pitchRate) +
        m.risk_slip * Math.abs(b.slip)) *
        (1 - m.risk_time * time),
    );
    B.point(m.trickAxis, 0, 0, 0);
    B.point(b.inertia.target, 0, 0, 0);
    const active = air && b.stunt ? SeaRace.tricks.control(b) : null;
    const n = active?.length || 0;
    let X = 0, Y = 0, Z = 0, T = 0;
    if (n) for (const key of active) {
      const p = tricks[key];
      X += p[0] * (SeaRace.tricks.figures[key].axis ? b.stunt.turn.dir : 1);
      Y += p[1];
      Z += p[2];
      T += p[3];
    }
    m.trickBlend = shift(m.trickBlend, n ? time : 0, m, dt);
    if (n) {
      const f = m.trickBlend;
      x += (X / n - x) * f;
      y += (Y / n - y) * f;
      z += (Z / n - z) * f;
      tuck += (T / n - tuck) * f;
    }
    if (active) SeaRace.tricks.supports(b, dt);
    else {
      b.freeFeet = anchor(b.freeFeet, 0, m, dt);
      b.freeLeft = anchor(b.freeLeft, 0, m, dt);
      b.freeRight = anchor(b.freeRight, 0, m, dt);
    }
    x = clamp(x, -m.rider_lean_side_limit, m.rider_lean_side_limit);
    z = clamp(z, -m.rider_lean_backward_limit, m.rider_lean_forward_limit);
    const scale = Math.min(1, m.center_of_mass_max_shift / (m.share * Math.hypot(x, y, z) || 1e-10));
    const dx = x * scale - b.massSide,
      dy = y * scale - b.massRise,
      dz = z * scale - b.massForward;
    const distance = Math.hypot(dx, dy, dz);
    const returning = dx * b.massSide + dy * b.massRise + dz * b.massForward < 0;
    const speed = returning ? m.rider_return_speed : m.rider_lean_speed;
    // One interpolation factor preserves both the speed limit and the
    // displacement sphere, including diagonal changes of direction.
    const blend =
      distance < 1e-6
        ? 1
        : Math.min(-Math.expm1(-m.center_of_mass_smoothing * dt), (speed * dt) / distance);
    b.massSide += dx * blend;
    b.extension = b.massRise += dy * blend;
    b.weightShift = b.massForward += dz * blend;
    b.massTuck = shift(b.massTuck, clamp(tuck), m, dt);
    B.distribute(b, m.seat.x + b.massSide, m.seat.y + b.massRise, m.seat.z + b.massForward, b.massTuck);
  }
  function limitTorque(v, max) {
    const k = Math.min(1, max / (Math.hypot(v.x, v.y, v.z) || 1));
    v.x *= k;
    v.y *= k;
    v.z *= k;
  }
  function demand(k, p, a, rate, inertia, max, remaining, limit, offset = 0) {
    if (!k.target[a] && !offset) return -rate / p.angular_response_time;
    const gap = offset + (k.target[a] ? k.target[a] - k.rotation[a] : 0);
    // The torque budget limits both spin-up and stopping distance. Short
    // flights can end in an incomplete rotation. Never snap to the target.
    const accel = max / inertia;
    // The torque servo cannot reverse an existing spin instantaneously.
    // Lead the braking point by its response time so that a half-turn
    // does not sweep past the landing and then visibly wind back.
    const braking = accel * p.spin_braking_fraction;
    const lead = braking * p.angular_response_time;
    const stop = Math.sqrt(2 * braking * Math.abs(gap) + lead * lead) - lead;
    const goal =
      Math.sign(gap) *
      Math.min(limit, stop, Math.abs(gap) * p.spin_gain, Math.max(0, remaining) * accel);
    return (goal - rate) / p.angular_response_time;
  }
  function air(b, dt) {
    const m = b.body,
      axis = m.trickAxis,
      assist = m.reaction,
      t = m.torque;
    const p = m.inertia_config,
      k = b.inertia,
      i = m.inertia_tensor;
    const q =
      0.5 *
      m.air_density *
      m.air_drag_area *
      p.air_drag_coefficient *
      (b.speed * b.speed + b.jumpVelocity * b.jumpVelocity);
    const angle = deltaAngle(
      0,
      b.trim + Math.atan2(b.jumpVelocity, Math.max(m.aero_min_speed, b.speed)),
    );
    const bank = deltaAngle(0, b.bank);
    const settings = b.handling,
      c = b.cornerConfig;
    const stick = settings.helmInvert ? -b.steer : b.steer;
    const gain =
      ((b.fallen ? 0 : m.air_control_strength) * (1 - m.trickBlend) * settings.helmAir) / 100;
    const landing = (m.landing_stabilization_strength * settings.helmLand) / 100;
    const near = 1 - clamp(m.flightTime / m.control_window);
    const stabilize = near * landing;
    const { arcade } = SeaRace.mass;
    // Level the keel on descent. Throttle shifts the target aft and
    // braking lowers the bow. Both still share the pilot's torque limit.
    const descent = clamp(1 - b.jumpVelocity / m.entry_velocity) * landing;
    const brake = b.brake.actual * b.brakeConfig.air_brake_control;
    const entryTrim = clamp(
      m.entry_angle - m.entry_angle_gain * b.jumpVelocity +
        m.entry_trim_control * c.air_pitch_control_strength * (brake - .4 * b.jet),
      m.entry_angle_min,
      m.entry_angle_max,
    );
    const entryTorque =
      descent *
      (m.entry_pitch_spring * deltaAngle(b.trim, entryTrim) - m.entry_pitch_drag * b.pitchRate);
    B.point(
      assist,
      (arcade.airPitch * c.air_pitch_control_strength * (brake - b.jet) + entryTorque) *
        gain,
      (-m.air_steer * stick * c.air_yaw_control_strength - m.air_yaw_drag * b.yawRate * near) * gain,
      (arcade.airRoll * stick * c.air_roll_control_strength -
        stabilize * (m.air_roll_spring * bank + m.air_roll_drag * b.bankRate)) *
        gain,
    );
    limitTorque(assist, m.air_control_max_torque);
    const max = b.fallen ? 0 : SeaRace.tricks.torque(m);
    if (max && (axis.x || axis.y || axis.z)) {
      // Solve for a bounded body torque, including the gyroscopic couple.
      // Without the off-diagonal terms a nominal flat spin can tumble.
      const wx = b.pitchRate,
        wy = b.yawRate,
        wz = b.bankRate;
      const l = B.product(i, wx, wy, wz, m.tmp);
      const blend = clamp(m.trickBlend * m.trick_response);
      const limit = Math.min(b.stunt.limit, b.stunt.turn.pace * b.stunt.throttle);
      // Holding a completed turn used to lock the pitch at takeoff even
      // when the bow was still pointing up a steep ramp. Ease back into
      // the approach cone inside the same finite torque budget.
      const pitch = deltaAngle(0, b.trim) - (axis.x ? k.rotation.x - k.target.x : 0);
      const level = b.stunt.turn.done
        ? (clamp(pitch, -.28, .28) - pitch) * clamp(near * 2) * Math.min(1, landing)
        : 0;
      B.product(
        i,
        demand(k, p, "x", wx, i.pitch, max, m.flightTime, limit, level),
        demand(k, p, "y", wy, i.yaw, max, m.flightTime, limit),
        demand(k, p, "z", wz, i.roll, max, m.flightTime, limit),
        t,
      );
      t.x = assist.x + blend * (t.x + wy * l.z - wz * l.y);
      t.y = assist.y + blend * (t.y + wz * l.x - wx * l.z);
      t.z = assist.z + blend * (t.z + wx * l.y - wy * l.x);
      limitTorque(t, max);
    } else {
      B.point(t, assist.x, assist.y, assist.z);
      limitTorque(t, p.maximum_air_control_torque);
    }
    const damping = q * p.air_angular_damping;
    k.pitchDamping = damping * p.pitch_air_drag;
    k.yawDamping = damping * p.yaw_air_drag;
    k.rollDamping = damping * p.roll_air_drag;
    t.x -= q * m.air_pitch_arm * Math.sin(angle) + k.pitchDamping * b.pitchRate;
    t.y -= k.yawDamping * b.yawRate;
    t.z -= q * m.air_roll_arm * Math.sin(bank) + k.rollDamping * b.bankRate;
    B.impulse(b, t.x * dt, t.y * dt, t.z * dt);
    k.rotation.x += b.pitchRate * dt;
    k.rotation.y += b.yawRate * dt;
    k.rotation.z += b.bankRate * dt;
    B.advance(b, dt);
    if (b.stunt) SeaRace.tricks.measure(b, dt);
  }
  return { parameters, profiles, tricks, profile, setup, posture, air, limitTorque };
})();
