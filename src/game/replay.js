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
  const maxGhosts = 16;
  function validKey(k) {
    if (typeof k !== "string" || k.length >= 96) return false;
    // Older ghosts can have an earlier distance suffix or no suffix at all.
    // Stock upgrades retain the old 4/5 digits. New builds store exhaust
    // explicitly, followed by turbo, cooling and brakes (one base-36 digit each).
    const match = /^trial\.\d{1,3}\.[01]\.[a-z]+\.1\.([a-z]+)(?:-\d{2,3})?\.\d{1,2}\.([0-9a-z]{4}(?:[1-9a-z]|[0-9a-z](?!000)[0-9a-z]{3})?)$/.exec(k);
    return !!match && Object.hasOwn(SeaRace.difficulty.names, match[1]) &&
      SeaRace.fleet.performance.every((name, i) =>
        SeaRace.fleet.validOption(name, parseInt(match[2][i] ?? "0", 36)));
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
        if (fields[i] === "yaw") racer.yaw = a / 10000 + deltaAngle(a / 10000, b / 10000) * (distant ? 0 : f);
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
      // Ghosts the index failed to note, newest last.
      this.unlisted = [];
    }
    // The ghosts really in storage, oldest first. The index only remembers
    // their age. It can be damaged, missing or behind the stored ghosts.
    ghosts() {
      const found = new Set();
      for (let i = 0; i < this.storage.length; i++) {
        const name = this.storage.key(i);
        if (name?.startsWith(prefix) && validKey(name.slice(prefix.length)))
          found.add(name.slice(prefix.length));
      }
      let index = [];
      try {
        const text = this.storage.getItem(prefix + "index");
        if (text && text.length < 4096) index = JSON.parse(text);
      } catch {}
      const order = new Set(Array.isArray(index) ? index.filter(validKey) : []);
      // An index that names at least half as many ghosts as are stored is only
      // behind: what it misses was written after it. Without such an index a
      // ghost's age is unknown, and it goes first.
      const behind = order.size * 2 >= found.size;
      const known = [...order].filter((k) => found.has(k));
      const unknown = [...found].filter((k) => !order.has(k));
      const sorted = new Set(behind ? [...known, ...unknown] : [...unknown, ...known]);
      for (const key of this.unlisted)
        if (sorted.delete(key)) sorted.add(key);
      return [...sorted];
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
    // Without write the ghost lasts until the page closes.
    save(config, time, tape, write = true) {
      if (!(tape instanceof Tape) || !tape.complete(time)) return false;
      const key = SeaRace.profile.encodeKey(config);
      if (!validKey(key)) return false;
      this.cache.set(key, { time, tape });
      if (this.cache.size > 12) this.cache.delete(this.cache.keys().next().value);
      if (!this.storage || !write) return false;
      try {
        const keys = this.ghosts().filter((k) => k !== key);
        const data = JSON.stringify({ time, frames: tape.values });
        const removed = [];
        // Evict old ghosts, never personal records or career progress.
        const evict = () => {
          const name = prefix + keys.shift();
          const text = this.storage.getItem(name);
          this.storage.removeItem(name);
          removed.push([name, text]);
        };
        // Write first and trim afterwards, a ghost that cannot be stored must
        // not cost an old one.
        try {
          for (;;) {
            try {
              this.storage.setItem(prefix + key, data);
              break;
            } catch (error) {
              if (error?.name !== "QuotaExceededError" || !keys.length) throw error;
              // Rewriting a stored ghost needs no space. If even that is
              // refused, eviction cannot help.
              if (!removed.length)
                this.storage.setItem(prefix + keys[0], this.storage.getItem(prefix + keys[0]));
              evict();
            }
          }
        } catch (error) {
          for (const [name, text] of removed.reverse()) this.storage.setItem(name, text);
          throw error;
        }
        while (keys.length >= maxGhosts) evict();
        // The ghost is stored even if its age cannot be noted: get() reads it
        // directly and the next save finds it among the storage keys. The index
        // is worth at most one old ghost.
        const note = () => this.storage.setItem(prefix + "index", JSON.stringify([...keys, key]));
        this.unlisted = this.unlisted.filter((k) => k !== key);
        try {
          try {
            note();
          } catch (error) {
            if (error?.name !== "QuotaExceededError" || !keys.length) throw error;
            evict();
            note();
          }
          this.unlisted = [];
        } catch {
          this.unlisted.push(key);
        }
        return true;
      } catch {
        return false;
      }
    }
  }
  return { Tape, Library };
})();
