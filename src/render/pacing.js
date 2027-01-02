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
    "fallVX",
    "fallVZ",
    "speed",
    "lean",
    "steer",
    "slip",
    "deck",
    "deckPitch",
    "jump",
    "jumpVelocity",
    "impact",
    "acceleration",
    "cornerSpray",
    "yawRate",
    "bankRate",
    "pitchRate",
    "nozzle",
    "jet",
    "jetOutput",
    "motorLoad",
    "motorShake",
    "planing",
    "flowSpeed",
    "bucket",
    "brakeSpray",
    "brakeBow",
    "brakeLoad",
    "turbo",
    "drift",
    "lane",
    "progress",
    ...(SeaRace.motion?.fields || []),
    ...(SeaRace.contest?.channels || []),
    ...(SeaRace.motion?.live || []),
  ];
  const riderFields = SeaRace.riding?.fields ?? [];
  const copy = r => ({...r, braidState:r.braidState?.slice(), jointPose:r.jointPose?.slice()});
  function joints(out, from, to, w) {
    if (!to) {
      out.jointPose = null;
      return;
    }
    const pose = out.jointPose ??= new Float32Array(to.length);
    if (!from || w === 1) pose.set(to);
    else for (let k=0;k<pose.length;k++) pose[k]=mix(from[k],to[k],w);
  }
  const tick = 1 / (SeaRace.inertia?.defaults.physics_tick_rate ?? 120);
  // Choose equivalent Y-Z-X angles at a change of Euler branch. Without
  // this, a half-frame can show an extra flip that did not occur in R.
  function orientation(out, yaw, bank, trim, nextYaw, nextBank, nextTrim, w) {
    if (Math.cos(nextYaw - yaw) < 0 && Math.cos(nextTrim - trim) < 0) {
      yaw += Math.PI;
      trim += Math.PI;
      bank = Math.PI - bank;
    }
    out.yaw = yaw + deltaAngle(yaw, nextYaw) * w;
    out.bank = bank + deltaAngle(bank, nextBank) * w;
    out.trim = trim + deltaAngle(trim, nextTrim) * w;
  }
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
        joints(a,null,b.jointPose,1);
        if (b.rise != null) for (const field of riderFields) a[field] = b[field];
        if (b.braidState) a.braidState.set(b.braidState);
        for (const field of fields) a[field] = b[field];
      }
    }
    at(remainder) {
      const blend = clamp(remainder / tick);
      for (let i = 0; i < this.racers.length; i++) {
        const a = this.before[i],
          b = this.racers[i],
          c = this.screen[i];
        const cut = b.inertia?.reset || a.fallen !== b.fallen ||
          Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 1.3;
        const w = cut ? 1 : blend;
        joints(c,a.jointPose,b.jointPose,w);
        for (const field of fields) c[field] = mix(a[field] ?? 0, b[field] ?? 0, w);
        if (b.rise != null) {
          for (const field of riderFields) c[field] = mix(a[field], b[field], w);
        }
        if (b.braidState) {
          for (let k = 0; k < c.braidState.length; k++)
            c.braidState[k] = mix(a.braidState[k], b.braidState[k], w);
        }
        orientation(c, a.yaw, a.bank ?? 0, a.trim ?? 0, b.yaw, b.bank ?? 0, b.trim ?? 0, w);
        c.finishTime = b.finishTime;
        c.onRamp = b.onRamp;
        c.boost = b.boost;
        c.lap = b.lap;
        c.edgeId = b.edgeId;
        c.edgeS = b.edgeS;
        c.lapPath = b.lapPath;
        c.committed = b.committed;
        c.clearance = b.clearance;
        c.outside = b.outside;
      }
      return this.screen;
    }
  }

  // Cut reflections and shadows before sacrificing the clarity of the scene.
  // Recovery uses the intermediate resolutions to avoid a big jump in load.
  const steps = [
    ["low", 0.72],
    ["low", 0.86],
    ["low", 1],
    ["medium", 0.85],
    ["medium", 1],
    ["high", 0.85],
    ["high", 1],
  ];
  const initial = 4;
  const memoryKey = "sea-stack-sprint.graphics.v1";
  const presets = ["auto", "lite", "low", "medium", "high", "ultra"];

  const lightKeys = ["bloom", "edgeFilter", "refraction", "caustics", "reflections", "shadows"];
  const lightModes = ["auto", "off", "low", "high"];
  function lightLevel(setting, enabled, base = 0) {
    if (setting === "off") return 0;
    if (setting === "low") return 1;
    if (setting === "high") return 2;
    return enabled ? 2 : base;
  }

  // With the FPS overlay enabled, keep just the latest long intervals.
  // Attribute each gap to the PREVIOUS callback and the wait that followed.
  // This measures main-thread work, not presentation time on the GPU.
  const stalls = [];
  function recordFrame(start, updated, end, continuous) {
    if (continuous && lastStart != null && start - lastStart >= 100) {
      if (stalls.length >= 16) stalls.shift();
      stalls.push({
        atMs: start, intervalMs: start - lastStart, updateMs: lastUpdated - lastStart,
        drawMs: lastEnd - lastUpdated, waitMs: start - lastEnd,
      });
    }
    lastStart = start;
    lastUpdated = updated;
    lastEnd = end;
  }
  let lastStart, lastUpdated, lastEnd;

  const frameRates = Object.freeze([0, 30, 60, 90, 120]);

  // Accumulate display time only. Inputs, audio and physics still run on
  // every animation callback. Carry fractional frames across refreshes
  // (e.g. 60 FPS on 144 Hz), never try to replay a missed presentation.
  class FrameLimit {
    constructor() {
      this.rate = this.credit = this.pending = this.longest = 0;
      this.elapsed = this.pulse = 0;
    }
    due(seconds, rate, force = false) {
      if (!(seconds > 0)) {
        this.rate = rate;
        this.credit = this.pending = this.longest = this.elapsed = this.pulse = 0;
        return true;
      }
      this.pending += seconds;
      this.longest = Math.max(this.longest, seconds);
      if (!rate || this.rate !== rate || force || seconds > .25) {
        this.rate = rate;
        this.credit = 0;
      } else {
        this.credit += seconds * rate;
        const whole = Math.floor(this.credit + 1e-7);
        if (!whole) return false;
        this.credit -= whole;
      }
      this.elapsed = this.pending;
      this.pulse = this.longest;
      this.pending = this.longest = 0;
      return true;
    }
  }

  class Governor {
    constructor(storage = null) {
      this.storage = storage;
      this.level = initial;
      this.fresh = true;
      this.relief = false;
      this.fps = this.struggling = 0;
      this.target = 60;
      this.pressure = 0;
      this.reset();
    }
    // A hint, never a dependency of the player profile. Check only on a
    // change of viewport/backend, never read storage in the render loop.
    configure(backend, width, height, dpr) {
      const area = Math.round(width * height * dpr * dpr);
      if (this.device?.backend === backend && this.device.dpr === dpr &&
          Math.abs(area / this.device.area - 1) < .15) return;
      this.device = { backend, area, dpr };
      let hint;
      try {
        hint = JSON.parse(this.storage?.getItem(memoryKey) ?? "null");
      } catch { /* No storage or invalid data. Use the normal first run. */ }
      const match = hint?.backend === backend && hint.dpr === dpr &&
        Number.isFinite(hint.area) && Math.abs(area / hint.area - 1) < .15 &&
        Number.isInteger(hint.level) && hint.level >= 0 && hint.level < steps.length;
      this.level = match ? hint.level : initial;
      this.fresh = !match;
      this.relief = !!(match && hint.level === 0 && hint.relief === true);
      this.saved = match ? (this.relief ? -1 : hint.level) : null;
      this.struggling = 0;
      this.reset();
    }
    remember() {
      const code = this.relief ? -1 : this.level;
      if (this.pressure || !this.device || code === this.saved || this.stable < 3) return;
      this.saved = code;
      try {
        this.storage?.setItem(memoryKey, JSON.stringify({ ...this.device, level: this.level, relief: this.relief }));
      } catch { /* Stay at the current level even if storage is blocked. */ }
    }
    reset() {
      this.streak = this.period = 0;
      this.busy = this.misses = 0;
      this.lateMask = this.lateCount = 0;
      this.gridSamples = this.gridBusy = 0;
      this.cooldown = .15;
      this.count = this.total = this.observed = this.slow = 0;
      this.stable = this.headroom = 0;
    }
    // A temporary Android ceiling. Keep the saved tier and the player's
    // own settings separate from the current thermal limit.
    setPressure(level) {
      if ((level !== 0 && level !== 1 && level !== 2) || level === this.pressure) return;
      this.pressure = level;
      this.struggling = 0;
      this.reset();
    }
    limit(settings) {
      const rate = settings.fpsLimit;
      if (!this.pressure || settings.quality !== "auto") return rate;
      const ceiling = this.pressure === 2 ? 30 : 60;
      return Math.min(rate || ceiling, ceiling);
    }
    read(setting) {
      const auto = setting === "auto";
      if (setting === "lite" || (auto && (this.relief || this.pressure === 2))) return { quality: "lite", resolution: .72 };
      const level = this.pressure ? Math.min(this.level, 3) : this.level;
      const [quality, resolution] = auto ? steps[level] : [setting, 1];
      return { quality, resolution };
    }
    // The countdown has no powered hulls or opponent steering yet.
    // A steady refresh rate there can mask a lack of room for both at GO.
    // Count work inside callbacks, excluding the wait for the next refresh.
    gridLoad(ms) {
      if (this.relief || this.pressure === 2) return;
      if (ms > 500 / this.target) this.gridBusy++;
      if (++this.gridSamples < 18) return;
      if (this.gridBusy >= 14) {
        this.level = 0;
        this.relief = true;
        this.fresh = false;
        this.reset();
      }
      this.gridSamples = this.gridBusy = 0;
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
    sample(seconds, automatic, racing = true, elapsed = seconds, pulse = seconds, limit = 0) {
      if (!(seconds > 0.0001 && seconds <= 0.25)) return;
      // Count displayed frames for the meter, but use actual browser delays
      // to avoid treating a deliberate skip as GPU overload.
      if (this.pressure === 2) automatic = false;
      if (this.target < 60) this.noteCadence(pulse, false);
      // At the start and in crowded turns a half-second average can
      // hide a train of missed frames. Require four busy intervals and
      // two distinct misses in the last four. A single stall or a stable
      // 30 Hz display must not force Lite.
      if (!automatic || !racing || this.relief || pulse <= 1 / 38) {
        this.busy = this.misses = 0;
      } else {
        this.busy = Math.min(4, this.busy + 1);
        this.misses = ((this.misses << 1) & 15) | Number(pulse > 1 / 29.5);
        if (this.busy === 4 && (this.misses & (this.misses - 1))) {
          this.relief = this.level <= initial;
          this.level = this.relief ? 0 : initial;
          this.fresh = false;
          this.reset();
          return;
        }
      }
      // On a 60 Hz screen a run of 33.3 ms intervals is already a missed
      // refresh every other frame. Six of eight such intervals justify
      // one cheaper preset. Leave pixel density and Lite to the usual
      // checks. Count browser pulses, never gaps we scheduled ourselves.
      if (automatic && racing && !this.relief && this.level > 2 &&
          this.target >= 50 && (!limit || limit >= 50)) {
        const late = Number(pulse > 1 / 32);
        this.lateCount += late - (this.lateMask >> 7);
        this.lateMask = ((this.lateMask << 1) & 255) | late;
        if (this.lateCount >= 6) {
          this.level = this.level > initial ? initial : 2;
          this.fresh = false;
          this.reset();
          return;
        }
      } else {
        this.lateMask = this.lateCount = 0;
      }
      if (this.cooldown > 0) {
        this.cooldown -= seconds;
        return;
      }
      this.count++;
      this.total += seconds;
      // The physics cap and quality filter must not hide a long pause
      // from the FPS display.
      this.observed += elapsed;
      const target = limit ? Math.min(limit, this.target) : this.target;
      const minimum = Math.max(29.5, Math.min(47, target * .88));
      this.slow += Number(pulse > 1 / minimum);
      if (this.total < .55) return;
      const frequency = this.count / this.total;
      this.fps = Math.round(this.count / this.observed);
      if (automatic) {
        const overloaded = this.slow > 1 && (frequency < minimum || this.slow > this.count * .29);
        const spare = !this.pressure && frequency > target * .95 && this.slow <= this.count * .055;
        const level = this.level;
        const relief = this.relief;
        // Only offer to pin Lite after sustained trouble in a live race.
        if (racing) this.struggling = !this.pressure && level === 0 && frequency < 26 && overloaded
          ? this.struggling + this.total : 0;
        this.headroom = spare ? this.headroom + this.total : 0;
        if (overloaded && frequency < 29.5 && level <= initial) {
          // A saturated low tier can still be CPU-bound on geometry and
          // extra passes. Use the same cheap path as Lite without locking it.
          this.level = 0;
          this.relief = true;
        } else if (overloaded && level > 0) {
          this.level = level > 4 ? 4 : level > 2 ? 2 : frequency < 32 ? 0 : level - 1;
        } else if (spare && this.fresh && this.headroom >= 1.5) {
          this.level = steps.length - 1;
        } else if (this.headroom >= 7 && level < steps.length - 1) {
          if (this.relief) this.relief = false;
          else this.level++;
        }
        if (this.level !== level || this.relief !== relief) {
          this.fresh = false;
          this.reset();
        } else {
          this.stable = overloaded && level > 0 ? 0 : this.stable + this.total;
          if (!limit) this.remember();
        }
      } else {
        this.struggling = this.stable = this.headroom = 0;
      }
      this.count = this.total = this.observed = this.slow = 0;
    }
  }
  // Long replays store the swimmer's world pose without an articulated skeleton.
  function hasSwimmer(rider) {
    return rider.fallen > 0.5 && Number.isFinite(rider.fallX) &&
      Number.isFinite(rider.fallY) && Number.isFinite(rider.fallZ);
  }
  return { Poses, Governor, FrameLimit, frameRates, lightKeys, lightModes, lightLevel, tick, orientation, presets, stalls, recordFrame, hasSwimmer };
})();
