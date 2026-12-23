"use strict";

SeaRace.pacing = (() => {
  // Animation runs at display refresh, simulating at exactly 120 Hz. Keep only the
  // last two samples and avoid interpolating across a return to the course.
  const { mix, deltaAngle, clamp } = SeaRace.math;
  const fields = [
    "x",
    "z",
    "vx",
    "vz",
    "speed",
    "lean",
    "steer",
    "slip",
    "deck",
    "deckPitch",
    "jump",
    "jumpVelocity",
    "impact",
    "nozzle",
    "jet",
    "bucket",
    "turbo",
    "drift",
    "lane",
    "progress",
    ...(SeaRace.motion?.fields || []),
    ...(SeaRace.motion?.live || []),
  ];
  const riderFields = SeaRace.riding?.fields ?? [];
  const copy = (r) => (r.braidState ? { ...r, braidState: r.braidState.slice() } : { ...r });
  const tick = 1 / 120;
  class Poses {
    constructor(racers) {
      this.racers = racers;
      this.before = racers.map(copy);
      this.screen = racers.map(copy);
    }
    capture() {
      for (let i = 0; i < this.racers.length; i++) {
        const a = this.before[i],
          b = this.racers[i];
        a.yaw = b.yaw;
        if (b.braidState) {
          a.braidState.set(b.braidState);
          for (const field of riderFields) a[field] = b[field];
        }
        for (const field of fields) a[field] = b[field];
      }
    }
    at(remainder) {
      const blend = clamp(remainder / tick);
      for (let i = 0; i < this.racers.length; i++) {
        const a = this.before[i],
          b = this.racers[i],
          c = this.screen[i];
        const w = Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 1.3 ? 1 : blend;
        for (const field of fields) c[field] = mix(a[field] ?? 0, b[field] ?? 0, w);
        if (b.braidState) {
          for (const field of riderFields) c[field] = mix(a[field], b[field], w);
          for (let k = 0; k < c.braidState.length; k++)
            c.braidState[k] = mix(a.braidState[k], b.braidState[k], w);
        }
        c.yaw = a.yaw + deltaAngle(a.yaw, b.yaw) * w;
        c.finishTime = b.finishTime;
        c.boost = b.boost;
        c.lap = b.lap;
        c.outside = b.outside;
      }
      return this.screen;
    }
  }

  // First ease fill pressure, then reduce shadow and reflection cost. Require
  // sustained headroom to increase quality, so one light bend cannot cause churn.
  const steps = [
    ["low", 0.72],
    ["low", 0.86],
    ["low", 1],
    ["medium", 0.85],
    ["medium", 1],
    ["high", 0.85],
    ["high", 1],
  ];
  class Governor {
    constructor() {
      this.level = steps.length - 1;
      this.fps = 0;
      this.target = 60;
      this.reset();
    }
    reset() {
      this.streak = 0;
      this.period = 0;
      this.cooldown = 0.74;
      this.count = 0;
      this.total = 0;
      this.slow = 0;
      this.headroom = 0;
    }
    read(setting) {
      const [quality, resolution] = setting === "auto" ? steps[this.level] : [setting, 1];
      return { quality, resolution };
    }
    // Learn a lower browser limit only from idle frames (menus, a paused race
    // or a still replay). Rendering at half speed on a busy GPU must not lower it.
    noteCadence(seconds, idle) {
      if (!(seconds > 0 && seconds <= 0.035) || (!idle && seconds >= 1 / (this.target + 3))) {
        this.streak = 0;
        return;
      }
      const dt = Math.max(1 / 60, seconds);
      if (Math.abs(dt - this.period) > 0.0012) this.streak = 0;
      this.period += (dt - this.period) / ++this.streak;
      if (this.streak < 10) return;
      const hz = Math.max(30, Math.round(1 / this.period));
      this.streak = 0;
      if (Math.abs(this.target - hz) > 1) {
        this.target = hz;
        this.reset();
      }
    }
    sample(seconds, automatic) {
      if (!(seconds > 0.0001 && seconds <= 0.25)) return;
      if (this.target < 60) this.noteCadence(seconds, false);
      if (this.cooldown > 0) {
        this.cooldown -= seconds;
        return;
      }
      this.count++;
      this.total += seconds;
      const minimum = Math.min(47, this.target * 0.88);
      this.slow += Number(seconds > 1 / minimum);
      if (this.total < 1.12) return;
      const frequency = this.count / this.total;
      this.fps = Math.round(frequency);
      if (automatic) {
        if (this.slow > 1 && (frequency < minimum || this.slow > this.count * 0.29)) {
          this.level = Math.max(0, this.level - (frequency < this.target * (32 / 60) ? 2 : 1));
          this.headroom = 0;
          this.cooldown = 0.7;
        } else if (frequency > this.target * 0.95 && this.slow <= this.count * 0.055) {
          this.headroom += this.total;
          if (this.headroom > 7 && this.level < steps.length - 1) {
            this.level++;
            this.cooldown = 0.7;
            this.headroom = 0;
          }
        } else this.headroom = 0;
      }
      this.count = 0;
      this.total = 0;
      this.slow = 0;
    }
  }
  return { Poses, Governor, tick };
})();
