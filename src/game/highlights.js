"use strict";

SeaRace.highlights = (() => {
  // A bounded ring of actual physics poses. Keep an extra wake lifetime before
  // the visible twenty seconds so the first frame already has foam and spray.
  const { tick } = SeaRace.pacing;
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
    ...(SeaRace.motion?.fields || ["deckPitch"]),
    "jump",
    "jumpVelocity",
    "impact",
    "turbo",
    "drift",
    "lane",
    "progress",
    "boost",
  ];
  const riderFields = [...(SeaRace.riding?.fields ?? []), "followY", "restY", "heave"];
  const stride = fields.length + 2;
  const duration = 20,
    preroll = 3.25;
  const capacity = Math.ceil((duration + preroll) / tick) + 2;
  class History {
    constructor(racers) {
      this.width = stride * racers.length;
      this.samples = new Float32Array(this.width * capacity);
      // The three waterjet channels fit in a byte each. Include every rider,
      // so bursts from rivals follow their actual nozzle angle on replay.
      this.jets = new Uint8Array(capacity * racers.length * 3);
      this.source = racers.map(({ id, name, vehicle, pump }) => ({ id, name, vehicle, pump }));
      // Only the player needs the full head, hair and suspension channels.
      this.hairSize = racers[0].braidState?.length || 0;
      this.channels = riderFields.length + this.hairSize;
      if (this.hairSize) this.motion = new Float32Array(this.channels * capacity);
      this.restart(racers);
    }
    restart(racers) {
      this.last = -1;
      this.push(racers);
    }
    get end() {
      return this.last * tick;
    }
    get start() {
      return Math.max(0, this.end - duration);
    }
    push(racers) {
      let slot = (++this.last % capacity) * this.width;
      if (this.motion) {
        const rider = racers[0];
        let head = (this.last % capacity) * this.channels;
        for (const field of riderFields) this.motion[head++] = rider[field];
        this.motion.set(rider.braidState, head);
      }
      const data = this.samples;
      let jet = (this.last % capacity) * racers.length * 3;
      for (const b of racers) {
        this.jets[jet++] = Math.round(128 + 254 * (b.nozzle ?? 0));
        this.jets[jet++] = Math.round(255 * (b.jet ?? 1));
        this.jets[jet++] = Math.round(255 * (b.bucket ?? 0));
        for (let i = 0; i < fields.length; i++) data[slot++] = b[fields[i]] ?? 0;
        data[slot++] = b.yaw;
        data[slot++] = b.finishTime ?? -1;
      }
    }
    sample(seconds, output) {
      const t = clamp(seconds / tick, Math.max(0, this.last - capacity + 1), this.last);
      const n = Math.floor(t);
      const data = this.samples;
      let a = (n % capacity) * this.width;
      let b = (Math.min(this.last, n + 1) % capacity) * this.width;
      for (const racer of output) {
        // A recovery is a cut. Never fly across the channel between frames.
        const weight =
          Math.abs(data[a] - data[b]) + Math.abs(data[a + 1] - data[b + 1]) > 1.3 ? 0 : t - n;
        for (let i = 0; i < fields.length; i++) {
          racer[fields[i]] = mix(data[a + i], data[b + i], weight);
        }
        let ga = 3 * (a / stride),
          gb = 3 * (b / stride);
        racer.nozzle = (mix(this.jets[ga], this.jets[gb], weight) - 128) / 254;
        racer.jet = mix(this.jets[ga + 1], this.jets[gb + 1], weight) / 255;
        racer.bucket = mix(this.jets[ga + 2], this.jets[gb + 2], weight) / 255;
        if (!racer.id && this.motion) {
          const m = this.motion;
          let i = (n % capacity) * this.channels,
            j = (Math.min(this.last, n + 1) % capacity) * this.channels;
          for (const field of riderFields) racer[field] = mix(m[i++], m[j++], weight);
          const hair = (racer.braidState ??= new Float32Array(this.hairSize));
          for (let k = 0; k < hair.length; k++) hair[k] = mix(m[i++], m[j++], weight);
        }
        const u = data[a + stride - 2];
        racer.yaw = u + weight * deltaAngle(u, data[b + stride - 2]);
        const finish = data[a + stride - 1];
        racer.finishTime = finish < 0 ? null : finish;
        a += stride;
        b += stride;
      }
      return output;
    }
  }

  class Playback {
    constructor(session) {
      this.history = session.history;
      this.climate = session.config.weather;
      this.racers = this.history.source.map((b) => ({ ...b }));
      this.wake = new SeaRace.WakeSystem();
      this.braid = new SeaRace.Braid(true);
      this.cursor = null;
      this.time = this.history.end;
      this.rate = 0.5;
      this.playing = false;
    }
    get start() {
      return this.history.start;
    }
    get end() {
      return this.history.end;
    }
    seek(seconds) {
      this.time = clamp(seconds, this.start, this.end);
      this.playing = false;
    }
    toggle() {
      if (this.end <= this.start) return;
      if (!this.playing && this.time >= this.end) this.time = this.start;
      this.playing = !this.playing;
    }
    at(dt) {
      const old = this.time;
      if (this.playing) {
        this.time = Math.min(this.end, this.time + this.rate * dt);
        if (this.time >= this.end) this.playing = false;
      }
      const time = this.time;
      const step = Math.floor(time / tick + 1e-6);
      if (this.cursor === null || this.cursor > step || step - this.cursor > 30) {
        this.wake.clear();
        this.braid.reset();
        this.cursor = Math.max(0, step - Math.round(preroll / tick));
      }
      // Reconstruct from the recorded world-space poses into a private
      // emitter. The paused race and its original live wake stay untouched.
      while (this.cursor < step) {
        const at = ++this.cursor * tick;
        this.history.sample(at, this.racers);
        this.wake.update(this.racers, at + 3, tick, SeaRace.weather.at(this.climate, at));
      }
      if (this.previous !== undefined && time !== this.previous && old !== this.previous)
        this.braid.reset();
      this.previous = time;
      return {
        t: time + 3,
        mode: "reel",
        weather: SeaRace.weather.at(this.climate, time),
        racers: this.history.sample(time, this.racers),
        motionDt: Math.max(0, time - old),
        replayWake: this.wake,
        braid: this.braid,
        countdown: 0,
      };
    }
  }
  return { History, Playback, duration };
})();
