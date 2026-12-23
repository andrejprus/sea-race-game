"use strict";

// Race-local state. Recovering a rider resets the controls and pump, but
// the same motor and tank stay on the hull until a new race is created.
SeaRace.engineState = (() => {
  const { clamp } = SeaRace.math;
  const { arcade } = SeaRace.mass;
  const warm = 70, trip = 105, resume = 96;
  // Fractions of the combined heat capacity. The gauge reads the block
  // at the cooling jacket, while combustion heats the smaller core first.
  const coreShare = .2, blockShare = 1 - coreShare;
  const exchangeTime = .52, drainTime = .16, refillTime = .42;
  // Effective water fraction in the pump, after priming and ventilation.
  const cutFeed = .15, restartFeed = .30, fullFeed = .90;

  function create(m) {
    return {
      temperature: warm, coreTemperature: warm, coolingFlow: 0,
      overheated: false, protection: 0,
      powerLimit: m.fuel_mass_kg ? 1 : 0, fuelKg: m.fuel_mass_kg, fuelRate: 0,
    };
  }

  function regulate(b, dt) {
    const e = b.engine;
    e.protection += (Number(e.overheated) - e.protection) * -Math.expm1(-dt / .35);
    // Impacts owns the permanent loss. Thermal protection can recover.
    e.powerLimit = e.fuelKg ? (1 - .45 * b.damage.engine) * (1 - .35 * e.protection) : 0;
    nitro(b, dt);
  }

  function nitro(b, dt) {
    const e = b.engine, config = b.speedConfig;
    const enabled = !e.overheated && e.fuelKg > 0 && e.rpm >= b.drive.idle_rpm &&
      !b.fallen && !b.braking && config.boost_force > 0;
    const feed = enabled && !b.onRamp && !b.jump ? b.immersion : 0;
    // Keep an existing press across a wave. A new press needs the full
    // starting reserve, and the valve reopens only after the pump refills.
    const held = enabled && e.boostRequest && b.boost > 0;
    const ready = b.boosting ? feed > cutFeed : feed >= restartFeed;
    b.boosting = held && ready && (e.boostArmed || b.boost > .22);
    e.boostArmed = held && (e.boostArmed || b.boosting);

    const x = clamp((feed - cutFeed) / (fullFeed - cutFeed));
    const limit = x * x * (3 - 2 * x);
    let dose = 0;
    if (b.boosting) {
      const cost = dt / config.boost_duration;
      const used = Math.min(b.boost, limit * cost);
      dose = used / cost;
      b.boost -= used;
      // Round-off at the end of an exact-duration burst is not another pulse.
      if (b.boost < 1e-12) b.boost = 0;
    } else {
      b.boost = clamp(b.boost + (arcade.boostRefill + arcade.driftRefill * b.drift) * dt);
    }
    // Retain the spool-up and decay of the motor, but immediately cap
    // residual boost when the pump loses its water supply.
    const response = -Math.expm1(-dt * (b.boosting ? 10 : 6));
    b.turbo = Math.min(limit, b.turbo + (dose - b.turbo) * response);
  }

  function deliver(b, kw, dt) {
    const e = b.engine, m = b.body;
    // The tank is exact at every tick. Idle sets a minimum burn, never
    // extra shaft work. The kill switch cuts fuel when the rider falls.
    const rate = Math.max(b.drive.idle_fuel_kg_s, kw * 1000 / m.fuel_energy_per_kg);
    const demand = b.fallen ? 0 : rate * dt;
    const used = Math.min(e.fuelKg, demand);
    // At the end of the tank only the fuelled part of the tick produces power.
    const firing = demand > 0 ? used / demand : 0;
    e.power = kw * firing;
    m.work += e.power * 1000 * dt;
    e.fuelRate = used / dt;
    e.fuelKg -= used;

    thermal(b, firing, dt);
  }

  function thermal(b, firing, dt) {
    const e = b.engine, m = b.body;
    // Cooling water comes from the pump. The jacket can still circulate
    // some water at idle. A dry inlet drains it faster than it refills.
    const flow = e.massFlow > 0 ? e.massFlow / m.ratedFlow : 0;
    // The small cooling branch saturates well before the jet reaches full flow.
    const target = flow ? Math.min(b.immersion, flow / (.08 + .92 * flow)) *
      (1 - .45 * e.cavitation ** 2) : 0;
    const delay = target < e.coolingFlow ? drainTime : refillTime;
    e.coolingFlow += (target - e.coolingFlow) * -Math.expm1(-dt / delay);

    const load = e.power / m.engine_power_kw;
    const heating = 2.12 * load + .78 * firing * e.command * b.rpm ** 2 + 1.65 * Math.max(0, load - 1);
    const cooling = .009 + e.coolingFlow * (.063 + .012 * clamp(b.flowSpeed / 20));
    // Half a step of heat input and cooling on either side of the exact
    // internal exchange. The transfer preserves the capacity-weighted sum.
    const input = heating * dt / (2 * coreShare);
    const retention = Math.exp(-cooling * dt / (2 * blockShare));
    const block = warm + (e.temperature - warm) * retention;
    const core = e.coreTemperature + input;
    const transfer = (core - block) * -Math.expm1(-dt / exchangeTime);
    e.coreTemperature = core + input - blockShare * transfer;
    e.temperature = warm + (block + coreShare * transfer - warm) * retention;
    if (e.temperature >= trip) e.overheated = true;
    else if (e.temperature <= resume) e.overheated = false;
  }

  return { create, regulate, deliver, trip, resume };
})();
