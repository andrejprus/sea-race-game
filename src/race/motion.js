"use strict";

SeaRace.motion = (() => {
  const { clamp, mix } = SeaRace.math;
  const fields = ["hullY", "bank", "trim"];
  const live = ["heave", "followY", "restY"];
  const smoothstep = (v) => {
    const t = clamp(v);
    return t * t * (3 - 2 * t);
  };

  // Bounded damped oscillators, integrated only at the simulation tick.
  // They keep both displacement and velocity continuous at a contact.
  function spring(b, value, velocity, target, frequency, damping, maxAcceleration, dt) {
    const old = b[velocity];
    const force = (target - b[value]) * frequency ** 2 - 2 * damping * frequency * old;
    b[velocity] += dt * clamp(force, -maxAcceleration, maxAcceleration);
    b[value] += (old + b[velocity]) * 0.5 * dt;
  }
  function reset(b, t, wave) {
    const raw = SeaRace.weather.waterline(b, t, wave);
    b.hullY = raw.y;
    b.bank = raw.roll;
    b.trim = raw.pitch;
    b.followY = b.restY = raw.y;
    b.heave = b.pitchRate = b.bankRate = b.followRate = b.restRate = 0;
    b.airTime = 0;
    b.freeY = null;
  }

  // Free flight is a parabola in the world frame. A passing wave changes
  // clearance under the keel, not the height of the craft in mid air.
  function launch(b, y) {
    b.freeY = y;
    b.airTime = 0;
  }
  // Evaluate the time derivative of the same wetted patch at fixed x,z.
  // Its spatial slopes account separately for travelling into a crest.
  function entryPlane(b, t, wave, water, dt) {
    const past = SeaRace.weather.waterline(b, t - dt, wave);
    const rate = (water.surface - past.surface) / dt;
    return {
      dx: water.dx,
      dz: water.dz,
      rate,
      pitch: b.trim + Math.atan(water.along),
      roll: b.bank + Math.atan(water.cross),
    };
  }
  function fly(b, t, wave, dt) {
    const gravity = SeaRace.hydro.g;
    b.airTime += dt;
    b.freeY += dt * (b.jumpVelocity - 0.5 * gravity * dt);
    b.jumpVelocity -= gravity * dt;
    const raw = SeaRace.weather.waterline(b, t, wave);
    const gap = b.freeY - raw.surface - raw.lift;
    b.jump = Math.max(0.001, gap);
    const low =
      0.69 * Math.abs(b.trim + Math.atan(raw.along)) + 0.37 * Math.abs(b.bank + Math.atan(raw.cross));
    if (gap > Math.min(0.28, low) || b.jumpVelocity > 0) return false;
    b.entry = entryPlane(b, t, wave, raw, dt);
    b.freeY = null;
    return true;
  }

  function step(b, t, wave, dt) {
    const water = SeaRace.weather.waterline(b, t, wave);
    const afloat = water.surface + water.lift;
    const air = b.freeY != null;
    const deck = b.onRamp;
    let centre = water.y;
    let pitch = water.pitch - 0.0032 * clamp(b.acceleration || 0, -16, 16) + (b.kickPitch || 0);
    if (air) {
      // Hold the launch attitude, then level the bow before the first
      // contact. Follow the trajectory without transferring high frequency
      // ripples to the hull, even while crossing a trough.
      const speed = b.jumpVelocity;
      const rising = speed > 0;
      const cushion = rising ? 1 : smoothstep(b.jump / (0.32 - 0.131 * speed));
      const lift = b.takeoff?.launch
        ? 1 + 0.19 * (1 - smoothstep(b.airTime * 6))
        : smoothstep(b.airTime * 10);
      centre = b.freeY + 0.051 * speed * cushion * lift;
      pitch = mix(-0.006, -0.049 - 0.024 * speed, cushion);
    } else if (deck) {
      const along = Math.max(0, b.vx * deck.fx + b.vz * deck.fz);
      centre += Math.min(0.68, 0.061 * along * -Math.tan(b.deckPitch));
    }
    spring(b, "hullY", "heave", centre, 27, 0.91, 158, dt);
    spring(b, "trim", "pitchRate", pitch, deck ? 27 : 19, 0.99, 32, dt);
    spring(b, "bank", "bankRate", water.roll + (b.kickRoll || 0), 17, 0.94, 24, dt);

    // Independent long-travel chase boom. The same solved motion is
    // interpolated at 30, 60 or 144 Hz and when scrubbing a replay.
    if (!b.id) {
      spring(b, "restY", "restRate", afloat, 5.4, 1, 7, dt);
      spring(b, "followY", "followRate", b.hullY + 0.113 * b.heave, 10.6, 1, 41, dt);
    }
  }
  return { fields, live, spring, reset, launch, fly, step };
})();
