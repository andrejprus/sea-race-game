"use strict";

SeaRace.riding = (() => {
  const { clamp } = SeaRace.math;
  const { spring } = SeaRace.motion;
  const fields = ["rise", "fold", "shoulder", "reach", "lookTilt", "nod", "unload"];

  // The target can also be evaluated on a preview with no spring state.
  function fold(b) {
    const grouped = b.jump > 0 ? .54 : .21;
    const angle = grouped * b.massTuck + .59 * b.massForward;
    if (b.jump || !b.bucket) return angle;
    // The usual speed-dependent crouch would otherwise keep the shoulders
    // forward even after the hips have moved back under braking.
    const brace = b.bucket * clamp(.38 - 13 * b.massForward) * clamp(b.speed / 3);
    const run = clamp(b.speed / 28);
    return angle - brace * (.32 + .226 * run + angle);
  }

  // Each response has its own mass and damping. Record the displacement, not
  // the solver's velocity, so an arbitrary backward seek needs no warm-up.
  class Rider {
    constructor(b, weather) {
      // Only the player's model renders hair. Other riders use the same
      // suspension but need no geometry or bone matrices on a physics tick.
      if (!b.id) this.braid = new SeaRace.Braid();
      this.reset(b, 0, weather);
    }
    reset(b, t, weather) {
      // Adding computed keys to an already large racer record can turn
      // every subsequent physics lookup into a dictionary access in V8.
      b.rise = b.riseRate = b.fold = b.foldRate = 0;
      b.shoulder = b.shoulderRate = b.reach = b.reachRate = 0;
      b.lookTilt = b.lookTiltRate = b.nod = b.nodRate = 0;
      b.unload = b.unloadRate = 0;
      this.previousY = b.heave;
      this.previousSpeed = b.speed;
      if (this.braid) {
        this.braid.reset();
        this.hair(b, t, 0, weather);
      }
    }
    hair(b, t, dt, weather) {
      const poses = SeaRace.riding.pose(b, t);
      b.braidState = this.braid.advance(b, poses, dt, t, weather);
    }
    step(b, t, dt, weather) {
      const vertical = clamp((b.heave - this.previousY) / (dt * 25), -1, 1);
      const fore = clamp((b.speed - this.previousSpeed) / (dt * 15), -1, 1);
      this.previousY = b.heave;
      this.previousSpeed = b.speed;

      // Push up on the footwells as the bow climbs. Float above the seat
      // over the crest and take the returning load with knees and elbows.
      const free = b.jump > 0;
      const m = b.body, s = b.surface;
      const wet = !free && !b.onRamp && m?.depth > 0 ? clamp(m.depth / .045) : 0;
      const fx = Math.sin(b.yaw || 0), fz = Math.cos(b.yaw || 0);
      // Blend the average pitch of the wetted footprint and the slope now
      // crossing the seat. A crest passing under the rider can lead the hull.
      const local = fx * (s?.dx || 0) + fz * (s?.dz || 0);
      const slope = wet * clamp(1.75 * (m?.along || 0) + .75 * local, -1, 1);
      const climbing = Math.max(clamp(-b.deckPitch * 3.5), slope);
      const plunge = wet * clamp((m?.noseWet || 0) - (m?.sternWet || 0));
      const rail = wet * ((m?.starboardWet || 0) - (m?.portWet || 0));
      const plane = wet * clamp(m?.dynamicSupport || 0);
      const wash = wet * clamp(4 * Math.abs(s?.wake || 0) + .75 * (s?.turbulence || 0));
      const slap = wet && m.slamForce > 0 ? clamp(m.slamForce * m.inverse / (3 * m.gravity)) : 0;
      // Project current relative to travel onto the port axis. Drifting
      // with the stream should leave the rider balanced on the saddle.
      const cross = wet * clamp(((s?.currentX || 0) - (b.vx || 0)) * fz / 4 -
        ((s?.currentZ || 0) - (b.vz || 0)) * fx / 4, -1, 1);
      const crest = clamp(-vertical) * clamp(Math.abs(b.pitchRate) + Math.abs(b.bankRate));
      const extension = free ? 1 : Math.max(climbing * .73, .24 * crest);
      const load = clamp(Math.max(b.impact, slap, (m?.legCompression || 0) * 7) + Math.max(0, vertical) * .22);
      // This is the same displacement used to assemble the tensor. Only
      // the neck, shoulders and elbow response have secondary suspension.
      spring(b, "unload", "unloadRate", extension, 19, 0.97, 165, dt);
      b.rise = b.massRise;
      spring(
        b,
        "fold",
        "foldRate",
        0.16 * load + .075 * slope + .036 * plane + .029 * wash - .079 * plunge +
          fold(b) + 1.4 * (m?.swayZ || 0) - 0.051 * fore +
          0.16 * clamp((b.acceleration || 0) / (b.drive?.acceleration_scale ?? 7)) + vertical * 0.053 + 0.082 * clamp(-b.heave / 9),
        15,
        0.84,
        48,
        dt,
      );

      const counter = clamp(b.slip / 9, -1, 1);
      const steer = b.steer * 0.66 + b.lean * 0.34;
      const side = clamp(b.bankRate * 0.27, -1, 1);
      spring(
        b,
        "shoulder",
        "shoulderRate",
        -0.93 * b.massSide - 1.6 * (m?.swayX || 0) + .102 * steer - .045 * counter - .04 * side - .067 * rail + .029 * cross,
        13,
        0.82,
        18,
        dt,
      );
      spring(
        b,
        "reach",
        "reachRate",
        -0.145 * steer + 0.067 * counter + 0.033 * side + .038 * rail,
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
        0.282 * steer - 0.325 * Math.sin(b.bank) - 0.087 * side - 0.058 * counter + .041 * rail,
        11,
        0.8,
        20,
        dt,
      );
      // On takeoff the shoulder suspension unloads before the crest passes.
      // Keep looking towards the landing, with a limited cervical range
      // during flips. On contact the neck gives with the rest of the body.
      const gaze = clamp((.355 + .23 * b.unload) * Math.sin(b.trim), -.25, .25);
      spring(
        b,
        "nod",
        "nodRate",
        0.13 * load - 0.079 * clamp(b.heave / 6, -1, 1) - gaze + 0.047 * vertical
          - .036 * slope + .047 * plunge,
        12,
        0.74,
        24,
        dt,
      );
      if (this.braid) this.hair(b, t, dt, weather);
    }
  }
  return { fields, Rider, fold };
})();
