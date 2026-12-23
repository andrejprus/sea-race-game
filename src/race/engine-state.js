"use strict";

// Race-local state. Recovering a rider resets the controls and pump, but
// the same motor and tank stay on the hull until a new race is created.
SeaRace.engineState = (() => {
  const { clamp } = SeaRace.math;
  const { arcade } = SeaRace.mass;
  const warm = 70, trip = 105, resume = 96;

  function create(m) {
    return {
      temperature: warm, overheated: false, protection: 0,
      powerLimit: m.fuel_mass_kg ? 1 : 0, fuelKg: m.fuel_mass_kg, fuelRate: 0,
    };
  }

  function regulate(b, dt) {
    const e = b.engine;
    e.protection += (Number(e.overheated) - e.protection) * -Math.expm1(-dt / .35);
    // Impacts owns the permanent loss. Thermal protection can recover.
    e.powerLimit = e.fuelKg ? (1 - .45 * b.damage.engine) * (1 - .35 * e.protection) : 0;
    const available = !e.overheated && e.fuelKg > 0 && e.rpm >= b.drive.idle_rpm && e.wet > 0 &&
      !b.onRamp && !b.fallen && !b.braking && b.speedConfig.boost_force > 0;
    const boost = available && e.boostRequest && b.boost > (b.boosting ? 0 : .22);
    b.boosting = boost;
    b.turbo = available ? b.turbo + (Number(boost) - b.turbo) * -Math.expm1(-dt * (boost ? 10 : 6)) : 0;
    const rate = boost ? -1 / b.speedConfig.boost_duration : arcade.boostRefill + arcade.driftRefill * b.drift;
    b.boost = clamp(b.boost + rate * dt);
  }

  function deliver(b, kw, dt) {
    const e = b.engine, m = b.body;
    // The tank is exact at every tick. Idle sets a minimum burn, never
    // extra shaft work. The kill switch cuts fuel when the rider falls.
    const rate = Math.max(b.drive.idle_fuel_kg_s, kw * 1000 / m.fuel_energy_per_kg);
    const demand = b.fallen ? 0 : rate * dt;
    const used = Math.min(e.fuelKg, demand);
    // At the end of the tank only the fuelled part of the tick produces power.
    e.power = demand > 0 ? kw * (used / demand) : 0;
    m.work += e.power * 1000 * dt;
    e.fuelRate = used / dt;
    e.fuelKg -= used;

    // Lumped thermal capacity. The cooling jacket is fed by the pump.
    // Free revs still produce heat while the intake is clear of the water.
    const load = e.power / m.engine_power_kw;
    const heating = 2.12 * load + .78 * e.command * b.rpm ** 2 + 1.65 * Math.max(0, load - 1);
    const cooling = .009 + b.immersion * (.063 + .012 * clamp(b.flowSpeed / 20));
    e.temperature += (heating / cooling + warm - e.temperature) * -Math.expm1(-cooling * dt);
    if (e.temperature >= trip) e.overheated = true;
    else if (e.temperature <= resume) e.overheated = false;
  }

  return { create, regulate, deliver, trip, resume };
})();
