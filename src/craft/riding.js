"use strict";

SeaRace.riding = (() => {
  const { clamp } = SeaRace.math;
  const { spring } = SeaRace.motion;
  const fields = ["rise", "fold", "shoulder", "reach", "lookTilt", "nod", "unload"];
  // Each response has its own mass and damping. Record the displacement, not
  // the solver's velocity, so an arbitrary backward seek needs no warm-up.
  class Rider {
    constructor(b, weather) {
      this.braid = new SeaRace.Braid();
      this.reset(b, 0, weather);
    }
    reset(b, t, weather) {
      for (const field of fields) {
        b[field] = 0;
        b[field + "Rate"] = 0;
      }
      this.previousY = b.heave;
      this.previousSpeed = b.speed;
      this.braid.reset();
      this.hair(b, t, 0, weather);
    }
    hair(b, t, dt, weather) {
      const poses = SeaRace.riding.pose(b, t);
      b.braidState = this.braid.advance(b, poses, dt, t, weather);
    }
    step(b, t, dt, weather) {
      const run = clamp(b.speed / 25);
      const vertical = clamp((b.heave - this.previousY) / (dt * 25), -1, 1);
      const fore = clamp((b.speed - this.previousSpeed) / (dt * 15), -1, 1);
      this.previousY = b.heave;
      this.previousSpeed = b.speed;

      // Push up on the footwells as the bow climbs. Float above the seat
      // over the crest and take the returning load with knees and elbows.
      const climbing = clamp(-b.deckPitch * 3.5);
      const free = b.jump > 0;
      const extension = free ? 1 : climbing * 0.73;
      const load = clamp(b.impact + Math.max(0, vertical) * 0.22);
      const swell = free ? 0 : run * (clamp(-b.heave / 3, -1, 1) * 0.025 - vertical * 0.016);
      spring(b, "unload", "unloadRate", extension, 19, 0.97, 165, dt);
      spring(b, "rise", "riseRate", 0.145 * extension + swell - 0.053 * load, 17, 0.8, 21, dt);
      spring(
        b,
        "fold",
        "foldRate",
        0.16 * load - 0.042 * extension - 0.051 * fore + vertical * 0.053 + 0.082 * clamp(-b.heave / 9),
        15,
        0.84,
        30,
        dt,
      );

      const counter = clamp(b.slip / 9, -1, 1);
      const steer = b.steer * 0.66 + b.lean * 0.34;
      const side = clamp(b.bankRate * 0.27, -1, 1);
      spring(
        b,
        "shoulder",
        "shoulderRate",
        0.118 * steer - 0.068 * counter - 0.064 * side,
        13,
        0.82,
        18,
        dt,
      );
      spring(
        b,
        "reach",
        "reachRate",
        -0.145 * steer + 0.067 * counter + 0.033 * side,
        16,
        0.85,
        19,
        dt,
      );
      // The gaze follows the line into the bend. The neck counter-rotates
      // under a rolling deck and nods after the shoulders have taken a hit.
      spring(
        b,
        "lookTilt",
        "lookTiltRate",
        0.282 * steer - 0.325 * b.bank - 0.087 * side - 0.058 * counter,
        11,
        0.8,
        20,
        dt,
      );
      spring(
        b,
        "nod",
        "nodRate",
        0.13 * load - 0.079 * clamp(b.heave / 6, -1, 1) - 0.225 * b.trim + 0.047 * vertical,
        12,
        0.74,
        24,
        dt,
      );
      this.hair(b, t, dt, weather);
    }
  }
  return { fields, Rider };
})();
