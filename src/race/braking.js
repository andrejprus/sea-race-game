"use strict";

// One pump. The bucket diverts its output, it is not another hull drag term.
// Local x points to port, z forward. N, m, kg, s and radians throughout.
SeaRace.braking = (() => {
  const { clamp } = SeaRace.math;
  const { curve } = SeaRace.propulsion;
  const follow = (x, y, tau, dt) => x + (y - x) * -Math.expm1(-dt / tau);
  const families = {
    // bucket rating (N), rise time (s), hydraulic recovery, diversion efficiency
    Beginner:     [1350, .30, .24, .81],
    Recreational: [1610, .24, .19, .80],
    Sport:        [1670, .18, .16, .84],
    Racing:       [1880, .13, .12, .87],
    Freestyle:    [1480, .16, .13, .82],
    Heavy:        [1920, .26, .21, .81],
    Supercharged: [1800, .14, .14, .89],
  };
  const profiles = {
    arcade:     { response: .72, force: 1.18, help: 1.65, grip: 1.18 },
    balanced:   { response: 1, force: 1, help: 1, grip: 1 },
    simulation: { response: 1.16, force: .95, help: .13, grip: .78 },
  };
  // Corrections of installed bucket rating by permanent model ID, from the
  // flat-water test. They never depend on the current load or rider.
  const factors = Object.freeze([
    0.84793, 0.67764, 1, 0.91253, 0.6962,
    1, 0.87015, 0.63603, 1.18593, 0.7228,
    0.57132, 0.94456, 0.81839, 0.61522, 1.07252,
    0.64153, 0.59992, 1.03462, 0.66389, 0.48,
    0.9645, 0.87462, 0.53313, 1.24951, 0.60131,
    0.74193, 0.80714, 0.61869, 1, 0.75333,
    0.61124, 0.53978, 0.81529, 0.63129, 0.57936,
    0.48, 0.61774, 0.49297, 0.8602, 0.67251,
  ]);
  const defaults = {
    reverse_bucket_enabled: true, emergency_brake_enabled: true,
    brake_response_time: .032, brake_fall_time: .105, brake_input_deadzone: .025,
    brake_input_curve: [0,.25,.5,.75,1], brake_force_speed_curve: [1,1,.85,.66,.48,.29,.17,.12],
    curve_range_ms: 35, reverse_bucket_position: 1, reverse_bucket_response_time: .048,
    reverse_thrust_curve: [1,.99,.92,.62,0], reverse_activation_speed: .35,
    reverse_activation_delay: .38, reverse_hysteresis: .16, reverse_maximum_speed: 3.15,
    emergency_threshold: .93, emergency_gain: 1.12, reverse_rating_fraction: .76,
    braking_stabilization_max_torque: 370, braking_pitch_damping: 330,
    braking_roll_damping: 210, braking_yaw_damping: 135,
    braking_steering_curve: [1.12,1.05,.95,.87,.82],
    braking_planing_transition_curve: [1,1.01,1.025,1.055,1.08],
    braking_water_contact_threshold: .045, landing_brake_recovery_time: .36,
    rider_braking_lean_strength: .092, rider_braking_response_time: .23,
    camera_braking_response: .19, camera_braking_fov_curve: [0,.003,.009,.021,.036],
    camera_braking_distance: .45, camera_braking_vibration: .012,
    braking_spray_intensity_curve: [0,.21,.46,.74,1],
    braking_audio_intensity_curve: [0,.28,.53,.76,1],
    stopping_speed_threshold: .3, braking_distance_tolerance: .12,
    speed_blend: .82, reverse_nozzle_ratio: .38, brake_ram_recovery: .56,
    nozzle_arm_fraction: .47, feedback_acceleration: 6, feedback_time: .11,
    prediction_time: .45, minimum_prediction_deceleration: 1, reverse_idle_band: .006, emergency_slip: .16,
    air_brake_control: 1,
  };
  const fractions = new Set(["reverse_bucket_position","reverse_jet_efficiency","emergency_threshold",
    "braking_water_contact_threshold","brake_ram_recovery","reverse_nozzle_ratio"]);
  const nonnegative = /force$|_strength$|_torque$|_damping$|^camera_braking_(distance|vibration)|^air_brake_control$|_deadzone$|_delay$|_efficiency$|_thrust$|_ratio$/;
  function setup(b, options = {}) {
    const name = Object.hasOwn(profiles, options.braking_profile) ? options.braking_profile : b.body.profile;
    const mode = profiles[name], family = families[b.drive.name];
    const rating = family[0] * mode.force * (factors[b.vehicle] ?? 1);
    const p = { ...defaults, maximum_braking_force: rating * b.hull.brakeGain,
      maximum_reverse_thrust: rating * defaults.reverse_rating_fraction,
      brake_rise_time: family[1] * mode.response,
      braking_thrust_recovery_time: family[2] * mode.response,
      reverse_jet_efficiency: family[3], braking_lateral_drag: mode.grip,
      braking_stabilization_strength: mode.help,
    };
    for (const key in p) {
      const v = options[key], base = p[key];
      if (Array.isArray(base)) {
        const valid = Array.isArray(v) && v.length >= 2 && v.length <= 128 &&
          Array.from(v).every(x => Number.isFinite(x) && x >= 0 && x <= 2);
        p[key] = Object.freeze(valid ? v.slice() : base);
      } else if (typeof base === "boolean") {
        if (typeof v === "boolean") p[key] = v;
      } else if (Number.isFinite(v) && v >= (nonnegative.test(key) ? 0 : .05 * base)
          && v <= (fractions.has(key) ? 1 : base * 5)) p[key] = v;
    }
    const emergency = options.emergency_brake_force;
    p.emergency_brake_force = Number.isFinite(emergency) && emergency >= 0 && emergency < 30000
      ? emergency : p.maximum_braking_force * p.emergency_gain;
    p.profile = name;
    p.arm = -p.nozzle_arm_fraction * b.hull.length;
    b.brakeConfig = Object.freeze(p);
    b.brake ??= { log: null, assist: SeaRace.balance.vec(), probe: {} };
  }

  function reset(b) {
    Object.assign(b.brake, {
      request: 0, actual: 0, signal: 0, requestedForce: 0, force: 0, reverseForce: 0,
      ready: false, delay: 0, reverseLevel: 0, emergency: false, contact: 1, flow: 0,
      along: 0, across: 0, forwardPower: 0, valve: 0, pump: 0, lever: 0,
      measuring: false, stopped: false, initial: 0, initialWorld: 0, distance: 0,
      worldDistance: 0, elapsed: 0, deceleration: 0, peak: 0, predicted: 0, learned: 0,
      reason: "", brace: 0, active: 0, prior: 0,
    });
    b.brakeSpray = b.brakeLoad = b.brakeBow = b.brakeAudio = 0;
  }
  function rating(p, amount) {
    const extra = p.emergency_brake_enabled && p.emergency_threshold < 1
      ? clamp((amount - p.emergency_threshold) / (1 - p.emergency_threshold)) : 0;
    return amount * (p.maximum_braking_force + (p.emergency_brake_force - p.maximum_braking_force) * extra);
  }
  function controls(b, throttle, input, dt) {
    const q = b.brake, p = b.brakeConfig;
    const request = !b.fallen && Number.isFinite(input) && input > p.brake_input_deadzone ? clamp(input) : 0;
    const pressed = request > 0;
    const forward = b.corner.forward;

    const afloat = !b.onRamp && !b.jump && !b.fallen;
    // Edge-triggered reverse. Holding the brake through a stop never arms it.
    if (pressed && !b.braking) {
      const speed = b.flowSpeed;
      q.ready = !b.id && afloat && p.reverse_bucket_enabled &&
        Math.abs(forward) <= p.reverse_activation_speed && speed <= p.reverse_activation_speed;
      if (!q.ready && speed > p.stopping_speed_threshold) {
        q.initial = speed;
        q.initialWorld = b.speed;
        q.worldDistance = q.elapsed = q.distance = q.peak = 0;
        q.measuring = true;
        q.stopped = false;
      }
    }
    if (!pressed || !afloat || forward > p.reverse_activation_speed + p.reverse_hysteresis) {
      q.ready = false;
      q.delay = 0;
      b.reverse = false;
    }
    if (q.ready && !b.reverse) {
      q.delay += dt;
      b.reverse = q.delay >= p.reverse_activation_delay;
    }
    if (b.reverse || b.fallen || (!pressed && throttle > b.drive.throttle_deadzone)) q.measuring = false;
    b.braking = pressed;
    q.request = request;
    q.emergency = p.emergency_brake_enabled && request >= p.emergency_threshold && !q.ready;
    q.requestedForce = q.ready ? 0 : rating(p, request);
    const target = pressed && p.reverse_bucket_enabled ? clamp(curve(p.brake_input_curve, request)) : 0;
    q.signal = follow(q.signal, target, p.brake_response_time, dt);
    q.actual = follow(q.actual, q.signal, q.signal > q.actual ? p.brake_rise_time : p.brake_fall_time, dt);
    q.reverseLevel = b.reverse ? follow(q.reverseLevel, q.actual, p.brake_rise_time, dt) : 0;
    // The bucket first passes through a split-flow neutral position. Spool
    // down on release without converting residual reverse power into drive.
    const bucket = target ? p.reverse_bucket_position : 0;
    b.bucket = follow(b.bucket, bucket, target ? p.reverse_bucket_response_time : p.brake_fall_time, dt);
    if (!target && b.bucket < 1e-6) b.bucket = 0;
    q.valve = Math.max(0, 2 * b.bucket - 1);
    q.pump = q.actual * q.valve * (b.reverse ? 1 : clamp(forward / p.speed_blend));
    SeaRace.propulsion.throttle(b, pressed ? 0 : throttle, dt);
    // Only the forward channel may retain power after a throttle release.
    // Once the gate passes neutral, all of that flow is diverted.
    if (!pressed && !q.valve && !q.pump && q.actual < 1e-6) q.forwardPower = b.engine.command;
    else if (q.valve) q.forwardPower = 0;
    else q.forwardPower = follow(q.forwardPower, b.jet, b.drive.engine_response_time, dt);
    return !pressed && b.bucket < p.reverse_idle_band;
  }

  // Resolve the hydraulic limit from the pump's actual mass flow and exit
  // velocity. Recovered inlet momentum also falls to zero on ventilation.
  function divert(b, dt) {
    const p = b.brakeConfig, q = b.brake, e = b.engine;
    const jet = e.thrust;
    const wet = e.wet > p.braking_water_contact_threshold && !b.jump && !b.fallen;
    const tau = p.braking_thrust_recovery_time + e.landing * p.landing_brake_recovery_time;
    q.contact = wet ? follow(q.contact, 1, tau, dt) : 0;
    q.reverseForce = q.force = q.along = q.across = 0;
    if (!q.valve && !b.bucket && q.forwardPower === e.command) {
      q.flow = q.lever = 0;
      b.jetOutput = clamp(jet / b.body.pull);
      return;
    }
    const u = b.flowSpeed / p.curve_range_ms;
    const available = (jet + e.massFlow * b.flowSpeed * p.brake_ram_recovery * e.command)
      * p.reverse_jet_efficiency * q.valve * q.contact;
    const limit = rating(p, q.actual) * clamp(curve(p.brake_force_speed_curve, u));
    q.flow = Math.min(available, limit * q.valve * b.immersion);
    const straight = Math.max(0, 1 - 2*b.bucket);
    const share = e.command > 0 ? Math.min(1, q.forwardPower / e.command) : 0;
    e.thrust = jet * straight * share;
    e.jetDelta = e.massFlow ? e.thrust / e.massFlow : 0;
    e.assist *= straight * share;
    b.jetOutput = clamp(e.thrust / b.body.pull);
    q.lever = clamp(q.flow / (p.maximum_braking_force || 1));
  }

  // A braking stream must do non-positive work, including in a slide. Bound
  // its impulse by the remaining momentum along the nozzle, after hull drag.
  function resolve(b, forward, lateral, dt) {
    const p = b.brakeConfig, q = b.brake;
    if (!q.flow) return;
    const angle = b.nozzle * p.reverse_nozzle_ratio;
    const c = Math.cos(angle), s = Math.sin(angle);
    const projected = forward*c - lateral*s;
    if (b.reverse) {
      const t = -forward / p.reverse_maximum_speed;
      const limit = p.maximum_reverse_thrust * q.reverseLevel * curve(p.reverse_thrust_curve, t);
      q.reverseForce = Math.min(q.flow,limit);
    } else {
      const speed = Math.max(0, Math.min(forward, projected));
      q.force = Math.min(q.flow * clamp(speed / p.speed_blend), speed * b.body.total_mass_kg / (dt + p.brake_response_time));
    }
    const force = q.force + q.reverseForce;
    q.along = -c * force;
    q.across = -s * force;
  }

  function moment(b, wet) {
    const q = b.brake, p = b.brakeConfig, m = b.body;
    const gain = wet * p.braking_stabilization_strength * q.active;
    const t = SeaRace.balance.point(q.assist, -gain*p.braking_pitch_damping*b.pitchRate,
      -gain*p.braking_yaw_damping*b.yawRate, -gain*p.braking_roll_damping*b.bankRate);
    SeaRace.balanceControl.limitTorque(t,p.braking_stabilization_max_torque);
    // r × F for the bucket outlet, relative to the instantaneous centre.
    t.x += (m.brake_height-m.center.y)*q.along;
    t.y += (p.arm-m.center.z)*q.across + m.center.x*q.along;
    t.z -= (m.brake_height-m.center.y)*q.across;
    return t;
  }

  // Forecast only. The integrator never reads a stopping time or a target
  // distance. Blend installed capacity with observed loss of specific energy.
  function forecast(b, v, amount) {
    const q = b.brake, p = b.brakeConfig, m = b.body;
    if (v <= p.stopping_speed_threshold) return 0;
    const wet = b.jump ? 0 : b.immersion * q.contact;
    const k = b.inertia;
    const projected = Math.max(0,b.engine.waterDrag - (k.air.x*b.vx+k.air.z*b.vz)/(b.speed || 1));
    const capacity = rating(p, amount) * curve(p.brake_force_speed_curve, v/p.curve_range_ms);
    const a = (capacity * wet + projected) * m.inverse;
    const observed = q.learned || a;
    const blend = q.measuring ? clamp(q.elapsed/p.prediction_time) : q.prior;
    const decel = a + (observed-a)*blend;
    const lag = p.brake_response_time + p.brake_rise_time + p.reverse_bucket_response_time;
    return v*lag*(1-q.actual) + v*v / (2*Math.max(p.minimum_prediction_deceleration, decel));
  }

  function read(b, dt, sea, time) {
    const q = b.brake, p = b.brakeConfig, k = b.inertia;
    const v = b.velocity.water;
    const before = Math.hypot(k.prevV.x-sea.currentX,k.prevV.z-sea.currentZ);
    q.deceleration = k.reset ? 0 : (before-v)/dt;
    if (q.measuring) {
      // Integrate accepted displacements, including contact and ramp motion.
      const dx = b.x-b.startX, dz = b.z-b.startZ;
      q.distance += Math.hypot(dx-sea.currentX*dt,dz-sea.currentZ*dt);
      q.worldDistance += Math.hypot(dx,dz);
      q.elapsed += dt;
      q.peak = Math.max(q.peak,q.deceleration);
      if (q.force && !k.Collision && !k.Recovering && q.deceleration > 0) {
        q.learned = follow(q.learned || q.deceleration,q.deceleration,p.prediction_time,dt);
      }
      if (v <= p.stopping_speed_threshold && !b.jump && !b.onRamp) {
        q.measuring = false;
        q.stopped = true;
        if (q.distance > 0) {
          q.learned = (q.initial*q.initial - v*v)/(2*q.distance);
          q.prior = q.actual * b.body.stability;
        }
        if (q.log) q.log.stop(q);
      }
    }
    const dry = b.jump || b.fallen || b.onRamp && !b.immersion;
    const load = dry ? 0 : clamp((q.force+q.reverseForce)/(p.maximum_braking_force || 1));
    q.active = follow(q.active,load,p.feedback_time,dt);
    const bow = b.body.points;
    const dip = (bow[0].depth+bow[1].depth)/(2*b.body.draft);
    const speed = clamp(v/b.body.planingSpeed);
    b.brakeBow = dry ? 0 : clamp(dip * speed * q.active);
    b.brakeSpray = dry ? 0 : curve(p.braking_spray_intensity_curve, load);
    b.brakeAudio = dry ? 0 : curve(p.braking_audio_intensity_curve, load);
    b.brakeLoad = follow(b.brakeLoad, dry ? 0 : q.active*clamp(q.deceleration/p.feedback_acceleration),p.feedback_time,dt);
    k.Planing = k.Gliding;
    k.Reversing = b.reverse;
    k.Neutral = !b.reverse && !k.Accelerating && !b.jump && !b.onRamp && v <= p.stopping_speed_threshold;
    k.Braking = !b.reverse && !k.Neutral && (q.force > 0 || (b.braking && !dry));
    k.EmergencyBraking = k.Braking && q.emergency;
    if (q.log && time+1e-8 >= q.log.next) {
      q.predicted = forecast(b,v,q.request || 1);
      q.log.sample(b,time);
    }
  }

  // Preview actual stations on the spline, not the straight-line chord.
  function navigate(b, race, track, difficulty) {
    const q = b.brake, v = b.speed, top = b.hull.top;
    const policy = SeaRace.difficulty.get(difficulty).braking, input = b.input;
    q.reason = "";
    if (b.jump || b.onRamp || v < 1) return;
    const wet = clamp(b.immersion * b.body.stability);
    const rough = clamp(race.sea.wave / 3) * (2-wet);
    const range = q.predicted = forecast(b,b.velocity.water,1);
    const sight = Math.min(track.length/4, (range + v*policy.reaction) * policy.margin);
    let brake = input.brake;
    for (let d=5; d<=sight; d+=b.body.lod ? 11 : 6) {
      const curve = Math.abs(SeaRace.routes.look(track,b,d,0,q.probe).curvature);
      const goal = Math.min(top*(1-clamp(curve*32)*(1-policy.bend+.06*rough)),
        b.corner.entryTarget ?? top);
      const need = sight*(1-(goal/v)**2);
      if (need > d) {
        brake = Math.max(brake,clamp((v-goal)/7));
        q.reason = "bend";
        break;
      }
    }
    if (track.ramps) for (const ramp of track.ramps) {
      if (race.route&&track.branch&&ramp.distance>=track.branch.split&&ramp.distance<=track.branch.merge&&
        (b.committed?b.edgeId:b.planning)==="B")continue;
      const delta = ramp.distance - b.progress;
      const gap = delta - Math.floor(delta / track.length) * track.length - SeaRace.ramps.length/2;
      if (gap<0 || gap>sight || Math.abs(b.lane-ramp.lane)>SeaRace.ramps.half+1) continue;
      const goal = top*(policy.ramp-.07*rough)/Math.sqrt(ramp.heightScale || 1);
      if (gap < sight*(1-(goal/v)**2)) {
        brake = Math.max(brake,clamp((v-goal)/6));
        q.reason = "ramp";
      }
    }
    for (const other of race.racers) {
      if (other===b || other.finishTime!==null || other.jump>1.5) continue;
      if (race.route&&other.edgeId!==b.edgeId&&Math.hypot(other.x-b.x,other.z-b.z)>18) continue;
      const d = other.progress-b.progress;
      const gap = d-Math.round(d/track.length)*track.length - (b.hull.length+other.hull.length)/2;
      if (gap < -1 || gap > sight || Math.abs(other.lane-b.lane) > (other.hull.beam+b.hull.beam)*.65) continue;
      const closing = v-other.speed*Math.cos(other.yaw-b.yaw);
      if (closing>1 && gap < sight*(closing/v)**2 + closing*policy.reaction) {
        brake = Math.max(brake,clamp(closing*policy.reaction/Math.max(.1,gap)));
        q.reason = "traffic";
      }
    }
    const width=race.route?track.widthAt(b.progress,b.edgeId):track.width;
    if (Math.abs(b.lane)>width-1 && b.lane*b.slip>0) {
      // Slip is measured in the body frame. A hull pointing back into
      // the channel can still slide toward the bank. At displacement
      // speed braking then starves the jet just when it needs thrust
      // to beat the cross-current, leaving it pinned on the shore.
      const tangent=race.route&&v<8?track.routePath(b.edgeId,b.progress,0,q.probe):null;
      const inward=tangent&&Math.sign(b.lane)*
        (Math.sin(b.yaw)*tangent.rx+Math.cos(b.yaw)*tangent.rz)<-.22;
      if (!inward) {
        brake = Math.max(brake,clamp(Math.abs(b.slip)/6));
        q.reason = "boundary";
      }
    }
    if (brake>b.brakeConfig.brake_input_deadzone) {
      input.brake = brake;
      input.boost = false;
      input.throttle = 0;
    }
  }

  return { setup, reset, controls, divert, resolve, moment, read, navigate, forecast, defaults, factors, families, profiles };
})();
