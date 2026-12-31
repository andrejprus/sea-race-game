"use strict";

// Nitro depends on charge and intake flow. Only impact damage derates the motor.
SeaRace.engineState = (() => {
  const { clamp } = SeaRace.math;
  const { arcade } = SeaRace.mass;
  // Effective water fraction in the pump, after priming and ventilation.
  const cutFeed = .15, restartFeed = .30, fullFeed = .90;

  function regulate(b, dt) {
    const e = b.engine, config = b.speedConfig;
    e.powerLimit = 1 - .45 * b.damage.engine;
    const enabled = e.rpm >= b.drive.idle_rpm && !b.fallen && !b.braking && config.boost_force > 0;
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
      const refill = (arcade.boostRefill + arcade.driftRefill * b.drift) * b.hull.coolingGain;
      b.boost = clamp(b.boost + refill * dt);
    }
    // Retain the spool-up and decay of the motor, but immediately cap
    // residual boost when the pump loses its water supply.
    const response = -Math.expm1(-dt * (b.boosting ? 10 : 6));
    b.turbo = Math.min(limit, b.turbo + (dose - b.turbo) * response);
  }

  return { regulate };
})();
