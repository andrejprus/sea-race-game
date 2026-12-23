"use strict";

// SI throughout. Local x is port, y is up, z is forward. Each entrant
// owns one body. The hull geometry is cached. Fuel and rider load can change during a race.
SeaRace.mass = (() => {
  const { clamp } = SeaRace.math;
  const water = { fresh: 1000, sea: 1025 };
  const defaults = {
    gravity: 9.81, air_density: 1.225, air_drag_area: 0.39,
    center_of_mass_offset: { x: 0, y: 0.17, z: 0.035 },
    rider_mass_position: { x: 0, y: 0.98, z: -0.16 },
    rider_mass_kg: 80, fuel_mass_kg: 22, equipment_mass_kg: 8,
    // Effective density with flotation gear, reference draft and drag area.
    swimmer_density: 800, swimmer_draft: 0.30, swimmer_drag_area: 0.22,
    waterplane_factor: 0.49, keel_depth: 0.19, jet_efficiency: 0.8,
    restitution: 0.16, deck_friction: 0.024, minimum_bounce_speed: 0.5,
  };
  // Permanent garage IDs, including the two additional variants per family.
  // Any setup parameter can be overridden on an individual model.
  const dryMass = [
    292, 218, 354, 304, 228, 366, 339, 249, 412, 270, 202, 357,
    329, 246, 404, 278, 211, 362, 286, 224, 371, 345, 248, 428,
    253, 235, 265, 242, 317, 280, 240, 192, 315, 274, 244, 208,
    258, 230, 326, 289,
  ];
  const models = dryMass.map((dry_mass_kg) => ({ dry_mass_kg }));
  const riders = [
    {}, { rider_mass_kg: 91, rider_equipment_mass_kg: 6.2 },
    { rider_mass_kg: 63, rider_equipment_mass_kg: 4.4 },
    { rider_mass_kg: 105, rider_equipment_mass_kg: 7.3 },
    { rider_mass_kg: 73, rider_equipment_mass_kg: 4.9 },
    { rider_mass_kg: 84, rider_equipment_mass_kg: 5.7 },
  ];
  // Gameplay aids are separate from physical constants. Setting an impulse,
  // steering assist or air control torque to zero disables that aid.
  const arcade = {
    jumpSpeed: 3.85, jumpGain: 0.081, jumpLimit: 7.5, kickSpeed: 1.05,
    launchThreshold: 5, jumpDelay: 1.65, rampDelay: 1.36, kickWindow: 0.32,
    boostGain: 1.28, boostRefill: 0.027, driftRefill: 0.24,
    assistGain: 0.68, assistLimit: 0.25, assistTime: 0.55, assistGrip: 1.18,
    idleHelm: 0.85, slowHelm: 0.96, fastReduction: 0.55, counterGrip: 0.68,
    skidRelease: 0.61, airYaw: 235, airRoll: 68, airPitch: 95,
    fallDeltaV: 13.5, remountTime: 2.8, skipThreshold: 5.5, skipRestitution: 0.24,
  };
  const valid = (x) => Number.isFinite(x) && x >= 1e-6 && x < 1e6;
  const riderRange = { min: 1, max: 350 };
  const selectable = (x) => Number.isInteger(x) && x >= riderRange.min && x <= riderRange.max;
  const positive = (x, fallback) => valid(x) ? x : fallback;
  const optional = (x, fallback) => x === 0 ? 0 : positive(x, fallback);
  function vector(v, fallback) {
    const out = {};
    for (const k of ["x", "y", "z"]) out[k] = Number.isFinite(v?.[k]) ? v[k] : fallback[k];
    return out;
  }

  function kit(gear, fit) {
    const cut = SeaRace.wardrobe.cut(gear?.suit ?? 0);
    const bootsId = Number.isInteger(gear?.boots) && gear.boots >= 0 ? gear.boots : 0;
    const glovesId = Number.isInteger(gear?.gloves) && gear.gloves >= 0 ? gear.gloves : 0;
    const clothing = [1.65, 2.5, 2.15, 1.8, 1.55, 1.9, 1.4, 1.7, 2.1, 0.65][cut] ?? 1.65;
    const helmet = fit?.type === "modular" ? 1.74 : fit?.type === "open" ? 1.12 : 1.48;
    const protection = helmet + (fit?.position === "none" ? 0 : 0.12) + 0.78;
    const boots = 0.85 + (bootsId % 5) * 0.09;
    const gloves = 0.18 + (glovesId % 4) * 0.035;
    return clothing + protection + boots + gloves;
  }

  function setup(r, track, options) {
    const h = r.hull;
    const input = { ...defaults, ...models[r.vehicle], ...riders[r.id], ...options };
    const dry = positive(input.dry_mass_kg, dryMass[r.vehicle]);
    const fuel = optional(input.fuel_mass_kg, defaults.fuel_mass_kg);
    const equipment = optional(input.equipment_mass_kg, defaults.equipment_mass_kg) + h.hardware;
    const body = r.body = {
      dry_mass_kg: dry, fuel_mass_kg: fuel, equipment_mass_kg: equipment,
      craft_mass_kg: dry + fuel + equipment,
      rider_mass_kg: positive(input.rider_mass_kg, defaults.rider_mass_kg),
      rider_equipment_mass_kg: optional(input.rider_equipment_mass_kg, kit(input.gear, input.helmetFit)),
      gravity: positive(input.gravity, defaults.gravity),
      water_density: positive(input.water_density, track.fresh ? water.fresh : water.sea),
      swimmerDensity: positive(input.swimmer_density, defaults.swimmer_density),
      swimmerDraft: positive(input.swimmer_draft, defaults.swimmer_draft),
      swimmerDrag: positive(input.swimmer_drag_area, defaults.swimmer_drag_area),
      air_density: optional(input.air_density, defaults.air_density),
      air_drag_area: optional(input.air_drag_area, defaults.air_drag_area),
      engine_power_kw: positive(input.engine_power_kw, h.power * 0.735499),
      center_of_mass_offset: vector(input.center_of_mass_offset, defaults.center_of_mass_offset),
      seat: vector(input.rider_mass_position, defaults.rider_mass_position),
      rider_mass_position: {}, center: {}, inertia_tensor: {},
      area: h.length * h.beam * positive(input.waterplane_factor, defaults.waterplane_factor),
      keel: positive(input.keel_depth, defaults.keel_depth),
      arm: h.length * 0.29, rail: h.beam * 0.37,
      restitution: clamp(optional(input.restitution, defaults.restitution)),
      // Limit tip travel per tick independently of the trick controller.
      // Default limit corresponds to 28 m/s at half the hull length.
      maximum_angular_speed: clamp(positive(input.maximum_angular_speed, 56 / h.length), .1, 24),
      minimum_bounce_speed: clamp(positive(input.minimum_bounce_speed, defaults.minimum_bounce_speed), .05, 5),
      spinLimited: false, lastContact: null,
      friction: optional(input.deck_friction, defaults.deck_friction),
      efficiency: clamp(positive(input.jet_efficiency, defaults.jet_efficiency)),
      displaced_water_volume: 0, buoyancy: 0, depth: 0,
      loads: new Float64Array(4), levels: new Float64Array(4),
      work: 0, collisionImpulse: 0, landingImpulse: 0,
    };
    SeaRace.balance.setup(r, input);
    r.fallX = r.fallY = r.fallZ = r.fallYaw = r.fallAngle = r.fallTrim = 0;
    mount(r, true);
  }

  function mount(r, aboard) {
    const m = r.body;
    r.fallen = aboard ? 0 : 1;
    r.jointPose = r.riderSplash = null;
    if (aboard) m.separated.mass = m.separated.energy = 0;
    m.payload = aboard ? m.rider_mass_kg + m.rider_equipment_mass_kg : 0;
    properties(m);
    r.freeFeet = r.freeLeft = r.freeRight = 0;
    r.massSide = r.massForward = r.massRise = r.massTuck = 0;
    r.weightShift = r.extension = 0;
    m.trickBlend = m.leanInertia = 0;
    SeaRace.riderLoad.reset(m);
    // Reset and remount position the hull explicitly. They are separate
    // from a weight shift within a moving body.
    SeaRace.balance.distribute(r, m.seat.x, m.seat.y, m.seat.z, 0, false);
  }

  function properties(m) {
    m.total_mass_kg = m.craft_mass_kg + m.payload;
    m.inverse = 1 / m.total_mass_kg;
    m.power_to_weight_ratio = m.engine_power_kw * m.inverse;
    m.share = m.payload * m.inverse;
    m.reduced = m.share * m.craft_mass_kg;
    m.draft = m.total_mass_kg / (m.water_density * m.area);
    m.planingSpeed = Math.sqrt(2 * m.gravity * m.draft / 0.028);
    m.damping = 2 * Math.sqrt(m.total_mass_kg * m.area * m.water_density * m.gravity);
  }

  function posture(r, dt) {
    SeaRace.balanceControl.posture(r, dt);
  }
  function kinetic(r) {
    const m = r.body;
    const vy = r.jump ? r.jumpVelocity : r.heave;
    return 0.5 * m.total_mass_kg * (r.vx ** 2 + r.vz ** 2 + vy ** 2) + SeaRace.balance.spinEnergy(r);
  }
  return { defaults, models, riders, water, arcade, riderRange, selectable, setup, properties, mount, posture, kinetic, valid };
})();
