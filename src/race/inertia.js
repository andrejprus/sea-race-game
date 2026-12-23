"use strict";

// One set of coefficients per entrant. Body dimensions, mass, inertia tensor
// and buoyancy live in mass/balance. No velocity is stored in this setup.
SeaRace.inertia = (() => {
  const defaults = Object.freeze({
    physics_tick_rate: 120,
    forward_drag_coefficient: 1,
    lateral_drag_coefficient: 1,
    vertical_drag_coefficient: 1,
    air_drag_coefficient: 1,
    water_drag_coefficient: 1,
    planing_drag_coefficient: 1,
    pitch_damping: 470,
    roll_damping: 165,
    yaw_damping: 5400,
    water_angular_damping: 1,
    air_angular_damping: 1,
    ramp_yaw_damping: 180,
    ramp_friction: SeaRace.mass.defaults.deck_friction,
    collision_restitution: SeaRace.mass.defaults.restitution,
    collision_friction: 0.19,
    maximum_steering_torque: 12800,
    maximum_air_control_torque: 9600,
    maximum_stabilization_torque: 2400,
    angular_response_time: 0.065,
    spin_rate_limit: 14.5,
    spin_braking_fraction: 0.8,
    spin_gain: 12,
    air_normal_drag: 5.2,
    pitch_air_drag: 4.2,
    roll_air_drag: 1.5,
    yaw_air_drag: 0.34,
    landing_impact_damping: 1,
    landing_energy_absorption: 1,
    wave_launch_speed: 1.65,
    wave_launch_gap: 0.045,
    launch_heave_gain: 0.32,
    launch_heave_min: -0.7,
    launch_heave_max: 1.25,
    landing_roll_arm: 2,
    landing_pitch_arm: 2.5,
    landing_rail_limit: 0.75,
    landing_arm_limit: 0.73,
    landing_area_pitch: 2.5,
    landing_area_roll: 1.7,
    landing_added_depth: 0.13,
    landing_added_time: 0.024,
    landing_chine_slip: 0.066,
    landing_chine_roll: 0.76,
    landing_skid: 0.9,
    skip_trim: -0.075,
    skip_speed_ratio: 2.6,
    skip_min_speed: 0.5,
    landing_load: 9,
    landing_drag: 0.012,
    landing_bow_drag: 0.27,
    landing_stern_release: 0.95,
    landing_grip_time: 0.34,
    landing_shock_time: 0.21,
    landing_pitch: 0.38,
    landing_bank: 0.32,
    landing_edge_drag: 1.15,
    landing_crossflow: 0.25,
    landing_chine: 0.34,
    landing_foam: 4,
    // Scale the spray signal to the normal energy of a 480 kg craft
    // entering at 10 m/s. Water-entry impulse and work are solved separately.
    splash_energy: 24000,
    rider_lean_response: 7.3,
    rider_inertia_response: 1,
    camera_inertia_strength: 1,
    camera_position_smoothing: 6,
    camera_rotation_smoothing: 8.7,
    camera_vertical_response: 36,
    camera_vertical_acceleration: 28,
    nozzle_travel: 0.465,
    low_speed_blend: 0.65,
    coast_drag: 448,
    hump_drag: 370,
    hump_width: 3.2,
    hump_speed_fraction: 0.54,
    spray_drag: 216,
    rough_drag: 265,
    entry_drag: 0.012,
    skin_drag: 155,
    reference_draft: 0.17,
    reference_mass: 400,
    wetted_depth: 0.055,
    counter_damping: 2400,
    drift_damping_loss: 0.52,
    idle_speed: 0.35,
    input_gate: 0.07,
    slide_angle: 0.16,
    turn_gate: 0.12,
    collision_time: 0.22,
    recovery_time: 0.62,
    landing_time: 0.12,
    buoy_mass: 8,
    buoy_radius: 0.69,
    buoy_drag: 3.5,
    buoy_mooring: 14,
  });
  const limits = {
    landing_rail_limit: 1,
    landing_arm_limit: 1,
    landing_skid: 1,
    spin_braking_fraction: 1,
    spin_rate_limit: 15,
    collision_restitution: 1,
    collision_friction: 1,
    ramp_friction: 1,
    nozzle_travel: 1,
    drift_damping_loss: 1,
    camera_inertia_strength: 2,
    rider_inertia_response: 2,
    air_angular_damping: 4,
    water_angular_damping: 4,
  };
  const keys = Object.keys(defaults);
  const behavior = {
    arcade: {
      rider_lean_response: 8.6,
      lateral_drag_coefficient: 1.14,
      drift_damping_loss: 0.43,
      landing_energy_absorption: 0.76,
      yaw_damping: 5600,
    },
    balanced: {},
    simulation: {
      rider_lean_response: 6.7,
      lateral_drag_coefficient: 0.87,
      drift_damping_loss: 0.58,
      landing_energy_absorption: 1.22,
      yaw_damping: 5200,
    },
  };
  function configure(input, profile) {
    const p = { ...defaults, ...behavior[profile] };
    for (const key of keys) {
      const v = input?.[key];
      if (!Number.isFinite(v)) continue;
      if (
        defaults[key] < 0
          ? v <= 0 && v >= defaults[key] * 5
          : v >= 0 && v <= (limits[key] ?? defaults[key] * 5)
      )
        p[key] = v;
    }
    for (const key of [
      "reference_mass",
      "reference_draft",
      "wetted_depth",
      "angular_response_time",
      "landing_added_depth",
      "landing_load",
      "landing_grip_time",
      "splash_energy",
      "hump_width",
      "nozzle_travel",
      "low_speed_blend",
      "buoy_mass",
      "buoy_radius",
      "buoy_mooring",
      "camera_position_smoothing",
      "camera_rotation_smoothing",
      "camera_vertical_response",
      "camera_vertical_acceleration",
    ]) {
      if (p[key] < defaults[key] * 0.1) p[key] = defaults[key];
    }
    // A race shares its clock with input, interpolation and replays.
    p.physics_tick_rate = defaults.physics_tick_rate;
    return Object.freeze(p);
  }

  const vec = () => ({ x: 0, y: 0, z: 0 });
  function set(v, x, y, z) {
    v.x = x;
    v.y = y;
    v.z = z;
  }
  const sampleCount = 180,
    channels = 4;
  function setup(b, input) {
    const m = b.body,
      p = configure(input, m.profile);
    m.inertia_config = p;
    if (input?.ramp_friction != null) m.friction = p.ramp_friction;
    if (input?.collision_restitution != null) m.restitution = p.collision_restitution;
    // Changing assists also rebuilds braking. Retain the entrant's own
    // scalar settings and curves, independent of later garage edits.
    const overrides = {};
    for (const key in input) {
      const v = input[key];
      if (Array.isArray(v) && v.every(Number.isFinite)) overrides[key] = Object.freeze(v.slice());
      else if (typeof v === "string" || typeof v === "boolean" || Number.isFinite(v)) overrides[key] = v;
    }
    b.inertia = {
      overrides: Object.freeze(overrides),
      rotation: vec(),
      target: vec(),
      linear_velocity: vec(),
      angular_velocity: vec(),
      linear_momentum: vec(),
      angular_momentum: vec(),
      acceleration: vec(),
      angular_acceleration: vec(),
      prevV: vec(),
      prevW: vec(),
      jet: vec(),
      water: vec(),
      air: vec(),
      brake: vec(),
      collision_impulse: vec(),
      collision_force: vec(),
      linear_energy: 0,
      angular_energy: 0,
      landing_loss: 0,
      collision_loss: 0,
      collisionAge: Infinity,
      landingAge: Infinity,
      reset: false,
      contact: "Floating",
      pitchDamping: 0,
      rollDamping: 0,
      yawDamping: 0,
      verticalDamping: 0,
      waterFactor: 0,
      history: b.id ? null : new Float32Array(sampleCount * channels),
      count: 0,
      head: 0,
      elapsed: 0,
    };
  }
  function begin(b, dt) {
    const k = b.inertia;
    SeaRace.riderLoad.remember(b, dt);
    set(k.prevV, b.vx, b.jump ? b.jumpVelocity : b.heave, b.vz);
    set(k.prevW, b.pitchRate, b.yawRate, b.bankRate);
    set(k.air, 0, 0, 0);
    set(k.water, 0, 0, 0);
    set(k.jet, 0, 0, 0);
    set(k.brake, 0, 0, 0);
    k.collisionAge += dt;
    k.landingAge += dt;
    k.pitchDamping = k.rollDamping = k.yawDamping = k.verticalDamping = k.waterFactor = 0;
    k.reset = false;
  }
  function collision(b, jx, jy, jz, loss, dt) {
    const k = b.inertia;
    SeaRace.riderLoad.collision(b, jx, jy, jz);
    if (k.collisionAge > 0) {
      set(k.collision_impulse, 0, 0, 0);
      k.collision_loss = 0;
    }
    const j = k.collision_impulse;
    j.x += jx;
    j.y += jy;
    j.z += jz;
    set(k.collision_force, j.x / dt, j.y / dt, j.z / dt);
    k.collisionAge = 0;
    k.collision_loss += Math.max(0, loss);
  }
  function landing(b, impact) {
    const k = b.inertia;
    k.landingAge = 0;
    k.lastLanding = impact;
    k.landing_loss = impact.loss;
    // Entry angles resolve the wave normal in the rider's deck frame.
    const alignment = Math.cos(impact.pitch ?? 0) * Math.cos(impact.roll ?? 0);
    SeaRace.riderLoad.land(b, b.body.landingImpulse * b.body.inverse, alignment);
  }

  // The contact mode selects the solver. Control/activity flags can coexist
  // and are derived from the completed tick, including external impulses.
  function read(b, dt, sea) {
    const k = b.inertia,
      m = b.body,
      p = m.inertia_config,
      mass = m.total_mass_kg;
    const c = Math.cos(b.yaw),
      s = Math.sin(b.yaw),
      vy = b.jump ? b.jumpVelocity : b.heave;
    const vx = b.vx - sea.currentX,
      vz = b.vz - sea.currentZ;
    const v = k.linear_velocity,
      w = k.angular_velocity,
      dv = k.prevV,
      dw = k.prevW;
    set(v, b.vx, vy, b.vz);
    set(w, b.pitchRate, b.yawRate, b.bankRate);
    const rate = k.reset ? 0 : 1 / dt;
    set(k.acceleration, (v.x - dv.x) * rate, (v.y - dv.y) * rate, (v.z - dv.z) * rate);
    set(k.angular_acceleration, (w.x - dw.x) * rate, (w.y - dw.y) * rate, (w.z - dw.z) * rate);
    set(k.linear_momentum, v.x * mass, vy * mass, v.z * mass);
    k.linear_energy = 0.5 * mass * (v.x * v.x + vy * vy + v.z * v.z);
    const B = SeaRace.balance;
    const l = B.product(m.inertia_tensor, w.x, w.y, w.z, m.tmp);
    k.angular_energy = 0.5 * (w.x * l.x + w.y * l.y + w.z * l.z);
    B.rotate(m.R, l.x, l.y, l.z, k.angular_momentum);
    k.mass_kg = mass;
    k.inertia_tensor = m.inertia_tensor;
    k.forward = v.x * s + v.z * c;
    k.lateral = -v.x * c + v.z * s;
    k.direction = b.speed > 1e-6 ? Math.atan2(v.x, v.z) : b.yaw;
    k.slip_angle = Math.atan2(-vx * c + vz * s, Math.max(1e-6, Math.abs(vx * s + vz * c)));
    const water = !b.jump && !b.onRamp;
    k.Capsized = !!b.corner?.capsized && water;
    k.RiderDetached = !!b.fallen;
    k.Collision = k.collisionAge < p.collision_time;
    k.Recovering = k.reset || k.collisionAge < p.recovery_time || k.landingAge < p.recovery_time;
    k.contact = b.onRamp
      ? "RampContact"
      : b.jump
        ? "Airborne"
        : k.landingAge < p.landing_time
          ? "Landing"
          : m.depth > m.keel + m.center.y
            ? "Submerged"
            : "Floating";
    k.Braking = water && b.braking && !b.reverse;
    k.Accelerating = water && !k.Braking && b.jet > p.input_gate && b.engine.thrust > 0 && !b.fallen;
    k.Gliding = water && m.depth > 0 && b.planing > 0.5;
    k.Coasting = water && !k.Accelerating && !b.braking && b.flowSpeed > p.idle_speed;
    k.Turning = Math.abs(b.yawRate) > p.turn_gate;
    k.Sliding = water && b.flowSpeed > p.idle_speed && Math.abs(k.slip_angle) > p.slide_angle;
    if (!k.history) return;
    k.elapsed += dt;
    if (k.elapsed + 1e-10 < 1 / 20) return;
    k.elapsed -= 1 / 20;
    const a = k.history,
      j = k.head * channels;
    a[j] = Math.sqrt((2 * k.linear_energy) / mass);
    a[j + 1] = mass * a[j];
    a[j + 2] = k.linear_energy + k.angular_energy;
    a[j + 3] = Math.hypot(w.x, w.y, w.z);
    k.head = (k.head + 1) % sampleCount;
    k.count = Math.min(sampleCount, k.count + 1);
  }
  return {
    defaults,
    behavior,
    configure,
    setup,
    begin,
    collision,
    landing,
    read,
    sampleCount,
    channels,
    set,
  };
})();
