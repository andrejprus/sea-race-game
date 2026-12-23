"use strict";

SeaRace.replay = (() => {
  const { mix, deltaAngle, clamp } = SeaRace.math;
  const prefix = "sea-stack-sprint.ghost.";
  const frequency = 12;
  const maxFrames = frequency * 300;
  const stride = 10;
  const fields = [
    "x",
    "z",
    "yaw",
    "speed",
    "lean",
    "jump",
    "jumpVelocity",
    "drift",
    "slip",
    "progress",
  ];
  // Quantized bounds include plenty of margin for recoveries, a complete
  // reverse route and unwrapped yaw. Reject outliers before interpolating.
  const low = [-65000, -65000, -20000000, 0, -150, 0, -4500, 0, -15000, -2500000];
  const high = [65000, 65000, 20000000, 15000, 150, 2000, 4500, 100, 15000, 2500000];
  const maxBytes = maxFrames * stride * 11 + 96;
  function validKey(k) {
    if (typeof k !== "string" || k.length >= 96) return false;
    // Older ghosts can have an earlier distance suffix or no suffix at all.
    const match = /^trial\.\d{1,2}\.[01]\.[a-z]+\.1\.([a-z]+)(?:-\d{2,3})?\.\d{1,2}\.[0-9a-d]{4}[1-9a-d]?$/.exec(k);
    return !!match && Object.hasOwn(SeaRace.difficulty.names, match[1]);
  }

  // Quantized samples at 12 Hz keep a normal lap small. Rendering interpolates
  // both position and orientation, independently of display refresh rate.
  class Tape {
    constructor(vehicle, values = []) {
      this.vehicle = vehicle;
      this.values = values;
    }
    complete(time) {
      if (!Number.isFinite(time) || time <= 0 || time > maxFrames / frequency) return false;
      const count = Math.min(maxFrames, Math.floor(time * frequency + 1e-6) + 1);
      if (count < 2 || this.values.length !== count * stride) return false;
      return this.values.every(
        (v, i) => Number.isSafeInteger(v) && v >= low[i % stride] && v <= high[i % stride],
      );
    }
    push(time, player) {
      if (
        this.values.length >= maxFrames * stride ||
        time * frequency + 1e-6 < this.values.length / stride
      )
        return;
      for (const field of fields)
        this.values.push(
          Math.round(
            (field === "jump" ? player.jump + (player.deck || 0) : player[field]) *
              (field === "yaw" ? 10000 : 100),
          ),
        );
    }
    frame(time) {
      const pos = Math.max(0, time * frequency);
      const index = Math.floor(pos) * stride;
      if (index + stride > this.values.length) return null;
      const next = Math.min(this.values.length - stride, index + stride);
      const f = pos - Math.floor(pos);
      const racer = { id: 0, vehicle: this.vehicle, impact: 0, turbo: 0, finishTime: null };
      const distant =
        Math.hypot(
          this.values[next] - this.values[index],
          this.values[next + 1] - this.values[index + 1],
        ) > 580;
      for (let i = 0; i < stride; i++) {
        const a = this.values[index + i],
          b = this.values[next + i];
        if (fields[i] === "yaw") racer.yaw = a / 10000 + deltaAngle(a / 10000, b / 10000) * f;
        else racer[fields[i]] = mix(a, b, distant ? 0 : f) / 100;
      }
      racer.steer = clamp(racer.lean, -1, 1);
      return racer;
    }
  }

  class Library {
    constructor(storage) {
      this.storage = storage;
      this.cache = new Map();
    }
    get(config, time) {
      if (!time) return null;
      const key = SeaRace.profile.encodeKey(config);
      const cached = this.cache.get(key);
      if (cached?.time === time) return cached.tape;
      try {
        const text = this.storage?.getItem(prefix + key);
        if (!text || text.length > maxBytes) return null;
        const raw = JSON.parse(text);
        if (raw?.time !== time || !Array.isArray(raw.frames)) return null;
        const tape = new Tape(config.vehicle, raw.frames);
        return tape.complete(time) ? tape : null;
      } catch {
        return null;
      }
    }
    save(config, time, tape) {
      if (!(tape instanceof Tape) || !tape.complete(time)) return false;
      const key = SeaRace.profile.encodeKey(config);
      if (!validKey(key)) return false;
      this.cache.set(key, { time, tape });
      if (this.cache.size > 12) this.cache.delete(this.cache.keys().next().value);
      if (!this.storage) return false;
      try {
        const text = this.storage.getItem(prefix + "index");
        let entries = [];
        if (text && text.length < 4096) {
          try {
            entries = JSON.parse(text);
          } catch {
            entries = [];
          }
        }
        const keys = Array.isArray(entries)
          ? [...new Set(entries.filter((k) => validKey(k) && k !== key))]
          : [];
        // Evict old ghosts, never personal records or career progress.
        while (keys.length >= 16) this.storage.removeItem(prefix + keys.shift());
        const data = JSON.stringify({ time, frames: tape.values });
        for (;;) {
          try {
            this.storage.setItem(prefix + key, data);
            break;
          } catch (error) {
            if (error?.name !== "QuotaExceededError" || !keys.length) throw error;
            this.storage.removeItem(prefix + keys.shift());
          }
        }
        this.storage.setItem(prefix + "index", JSON.stringify([...keys, key]));
        return true;
      } catch {
        return false;
      }
    }
  }
  return { Tape, Library };
})();
