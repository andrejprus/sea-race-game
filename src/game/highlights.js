"use strict";

SeaRace.highlights = (() => {
  // A bounded ring of actual physics poses. Keep an extra wake lifetime before
  // the visible twenty seconds so the first frame already has foam and spray.
  const { tick } = SeaRace.pacing;
  const { mix, deltaAngle, clamp } = SeaRace.math;
  // Keep the high-precision channels in metres and radians. A seated rider
  // needs a displacement, a detached one a world pose, never both at once.
  const fields = [
    "x", "z", "vx", "vz", "speed", "lean", "slip", "deck",
    ...(SeaRace.motion ? ["hullY", "bank", "trim"] : ["deckPitch"]),
    "jump", "jumpVelocity", "lane", "progress",
  ];
  const mounted = ["massSide", "massForward", "massRise", "massTuck", "yawRate"];
  const detached = ["fallX", "fallY", "fallZ", "fallYaw", "fallAngle"];
  const riderFields = [...(SeaRace.riding?.fields ?? []), "followY", "restY", "heave"];
  // The hips follow massRise, already in the mounted sample. Six signed
  // channels retain the other riders' spring displacements without hair.
  const rivalFields = (SeaRace.riding?.fields ?? []).filter(k => k !== "rise");
  const rivalScale = 16384;
  // Only fallen ticks store joints. Local offsets need no world coordinates
  // and fit in signed shorts at sub-millimetre resolution.
  const jointScale = 8192;
  const bankIndex = fields.indexOf("bank"), trimIndex = fields.indexOf("trim");
  const stride = fields.length + mounted.length + 1;
  // Normalized visual channels share the existing per-racer byte buffer.
  const gestures = SeaRace.contest?.channels ?? [];
  const fractions = ["impact", "turbo", "drift", "boost", "freeFeet", "freeLeft", "freeRight"];
  const jetStride = 11 + fractions.length;
  // Four signed water heights in metres. Swell alone cannot reproduce
  // waves from passing racers during a backward seek.
  const waterStride = 4;
  const duration = 20,
    preroll = 3.25;
  const capacity = Math.ceil((duration + preroll) / tick) + 2;
  class Recording {
    get end() {
      return this.last * tick;
    }
    get start() {
      return Math.max(0, this.end - this.duration);
    }
    cargoAt(seconds, output) {
      if (!this.cargoTrack) return;
      const t = clamp(seconds/tick - this.origin, Math.max(0,this.last-this.origin-this.size+1), this.last-this.origin);
      const n = Math.floor(t);
      let i = (n%this.size)*this.cargoWidth;
      let j = (Math.min(n+1,this.last-this.origin)%this.size)*this.cargoWidth;
      const data = this.cargoTrack;
      for (const q of output) {
        q.x = mix(data[i++], data[j++], t-n);
        q.z = mix(data[i++], data[j++], t-n);
      }
      return output;
    }
    sample(seconds, output) {
      // The running ring uses global ticks. Short clips keep absolute race
      // time (for waves and light) but address their samples from zero.
      const last = this.last - this.origin,
        capacity = this.size;
      const t = clamp(seconds / tick - this.origin, Math.max(0, last - capacity + 1), last);
      const n = Math.floor(t);
      const data = this.samples;
      let a = (n % capacity) * this.width;
      let b = (Math.min(last, n + 1) % capacity) * this.width;
      for (const racer of output) {
        const state = this.states[a / stride];
        racer.fallen = state & 1;
        racer.finishTime = state & 2 ? this.finishes[racer.id] : null;
        // A recovery is a cut. Never fly across the channel between frames.
        const weight =
          racer.fallen !== (this.states[b / stride] & 1) ||
          Math.abs(data[a] - data[b]) + Math.abs(data[a + 1] - data[b + 1]) > 1.3 ? 0 : t - n;
        for (let i = 0; i < fields.length; i++) {
          racer[fields[i]] = mix(data[a + i], data[b + i], weight);
        }
        // Fall and remount have zero blend weight. Do not mix a local
        // seated offset with an absolute world position across a cut.
        if (this.routes) {
          // A branch choice is discrete. Never interpolate a bit field across
          // a split, a merge, a restart or a lap boundary.
          const code = this.routes[a / stride];
          racer.edgeId = code & 1 ? "B" : "M";
          racer.lapPath = code & 2 ? "B" : "M";
          racer.committed = !!(code & 4);
          racer.onRamp = !!(code & 8);
          racer.lap = code >>> 4;
          SeaRace.routes.station(racer, this.course);
        }
        const pose = racer.fallen ? detached : mounted;
        const unused = racer.fallen ? mounted : detached;
        for (let i = 0; i < pose.length; i++) {
          const index = fields.length + i;
          racer[pose[i]] = mix(data[a + index], data[b + index], weight);
          racer[unused[i]] = 0;
        }
        if (racer.fallen && this.pitch) {
          const u = this.pitch[a / stride] * Math.PI / 32767;
          const v = this.pitch[b / stride] * Math.PI / 32767;
          racer.fallTrim = u + weight * deltaAngle(u,v);
        } else racer.fallTrim = 0;
        // A sparse channel keeps the original sample/jet layout intact.
        // Old recordings and frames before the first push read as neutral.
        const first = this.pushes?.[a/stride], nextPush = this.pushes?.[b/stride];
        for (let i=0;i<gestures.length;i++)
          racer[gestures[i]] = mix(first?.[i] ?? 0,nextPush?.[i] ?? 0,weight);
        const frame = this.joints?.[a/stride];
        if (frame) {
          const next = this.joints[b/stride] ?? frame;
          racer.fallVX = mix(frame.vx, next.vx, weight);
          racer.fallVZ = mix(frame.vz, next.vz, weight);
          const pose = racer.jointPose ??= new Float32Array(frame.pose.length);
          for (let k=0;k<pose.length;k++)
            pose[k] = mix(frame.pose[k],next.pose[k],weight)/jointScale;
          racer.riderSplash = frame.splash;
        } else {
          racer.fallVX = racer.fallVZ = 0;
          racer.jointPose = racer.riderSplash = null;
        }
        const ga = jetStride * (a / stride),
          gb = jetStride * (b / stride);
        racer.nozzle = (mix(this.jets[ga], this.jets[gb], weight) - 128) / 254;
        racer.jetOutput = racer.jet = mix(this.jets[ga + 1], this.jets[gb + 1], weight) / 255;
        racer.bucket = mix(this.jets[ga + 2], this.jets[gb + 2], weight) / 255;
        racer.flowSpeed = mix(this.jets[ga + 3], this.jets[gb + 3], weight) / 4;
        racer.planing = mix(this.jets[ga + 4], this.jets[gb + 4], weight) / 255;
        racer.sprayRise = mix(this.jets[ga + 5], this.jets[gb + 5], weight) / 255;
        racer.brakeSpray = mix(this.jets[ga + 6], this.jets[gb + 6], weight) / 255;
        racer.brakeBow = mix(this.jets[ga + 7], this.jets[gb + 7], weight) / 255;
        racer.cornerSpray = mix(this.jets[ga + 9], this.jets[gb + 9], weight) / 255;
        racer.motorShake = (mix(this.jets[ga + 8], this.jets[gb + 8], weight) - 128) / 127;
        racer.steer = (mix(this.jets[ga + 10], this.jets[gb + 10], weight) - 128) / 127;
        for (let i = 0; i < fractions.length; i++)
          racer[fractions[i]] = mix(this.jets[ga + 11 + i], this.jets[gb + 11 + i], weight) / 255;
        if (this.water) {
          const levels = racer.waterLevels ??= new Float32Array(waterStride);
          const ia = waterStride * (a / stride), ib = waterStride * (b / stride);
          for (let k = 0; k < waterStride; k++)
            levels[k] = mix(this.water[ia + k], this.water[ib + k], weight) / this.heightScale;
        }
        if (!racer.id && this.motion) {
          const m = this.motion;
          let i = (n % capacity) * this.channels,
            j = (Math.min(last, n + 1) % capacity) * this.channels;
          for (const field of riderFields) racer[field] = mix(m[i++], m[j++], weight);
          const hair = (racer.braidState ??= new Float32Array(this.hairSize));
          for (let k = 0; k < hair.length; k++) hair[k] = mix(m[i++], m[j++], weight);
        } else if (racer.id && this.rivalMotion) {
          const m = this.rivalMotion;
          const offset = (racer.id - 1) * rivalFields.length;
          let i = (n % capacity) * this.rivalWidth + offset;
          let j = (Math.min(last, n + 1) % capacity) * this.rivalWidth + offset;
          racer.rise = racer.massRise;
          for (const field of rivalFields) racer[field] = mix(m[i++], m[j++], weight) / rivalScale;
        }
        const u = data[a + stride - 1];
        if (bankIndex >= 0 && trimIndex >= 0) {
          SeaRace.pacing.orientation(racer, u, data[a + bankIndex], data[a + trimIndex],
            data[b + stride - 1], data[b + bankIndex], data[b + trimIndex], weight);
        } else racer.yaw = u + weight * deltaAngle(u, data[b + stride - 1]);
        a += stride;
        b += stride;
      }
      return output;
    }
  }

  class History extends Recording {
    constructor(racers, knockout) {
      super();
      this.size = capacity;
      this.origin = 0;
      this.duration = duration;
      this.width = stride * racers.length;
      this.course = racers[0].water?.course;
      if (this.course) this.routes = new Uint16Array(capacity * racers.length);
      this.heightScale = racers[0].water?.basin?.relief ? 3072 : 8192;
      this.cargoWidth = 2*(racers[0].water?.cargo?.length || 0);
      if (this.cargoWidth) this.cargoTrack = new Float32Array(this.cargoWidth*capacity);
      this.samples = new Float32Array(this.width * capacity);
      // A racer finishes at most once per race. Store that time once and
      // keep the exact fall and finish transitions in each 120 Hz sample.
      this.finishes = new Float32Array(racers.length);
      this.states = new Uint8Array(capacity * racers.length);
      // Keep nozzle and spray channels for every rider, including rivals.
      this.jets = new Uint8Array(capacity * racers.length * jetStride);
      if (racers.every(b => b.body?.levels))
        this.water = new Int16Array(capacity * racers.length * waterStride);
      this.source = racers.map(({ id, name, vehicle, pump, body, speedConfig, drive, hull }) => ({
        id, name, vehicle, pump, speedConfig, drive, seat: body?.seat, turboPower: hull?.turboPower ?? 0,
        hull: hull && { beam: hull.beam, length: hull.length },
        patch: body && { arm: body.arm, rail: body.rail, keel: body.keel },
      }));
      // Only the player needs full precision for the braid attachment.
      this.hairSize = racers[0].braidState?.length || 0;
      this.channels = riderFields.length + this.hairSize;
      if (this.hairSize) this.motion = new Float32Array(this.channels * capacity);
      if (racers[1]?.rise != null && rivalFields.length) {
        this.rivalWidth = (racers.length - 1) * rivalFields.length;
        this.rivalMotion = new Int16Array(this.rivalWidth * capacity);
      }
      if (knockout) this.duels = new SeaRace.DuelRecorder(racers.length);
      this.restart(racers);
    }
    restart(racers) {
      this.last = -1;
      this.finishes.fill(0);
      this.push(racers);
    }
    push(racers) {
      let slot = (++this.last % capacity) * this.width;
      this.duels?.push(this.last, racers);
      if (this.cargoTrack) {
        let i = (this.last%capacity)*this.cargoWidth;
        for (const q of racers[0].water.cargo) {
          this.cargoTrack[i++] = q.x;
          this.cargoTrack[i++] = q.z;
        }
      }
      if (this.motion) {
        const rider = racers[0];
        let head = (this.last % capacity) * this.channels;
        for (const field of riderFields) this.motion[head++] = rider[field];
        this.motion.set(rider.braidState, head);
      }
      const data = this.samples;
      let rival = (this.last % capacity) * (this.rivalWidth || 0);
      let jet = (this.last % capacity) * racers.length * jetStride;
      let water = (this.last % capacity) * racers.length * waterStride;
      for (const b of racers) {
        if (this.routes) this.routes[slot / stride] =
          (b.lap << 4) | (b.onRamp ? 8 : 0) | (b.committed ? 4 : 0) | b.pathCode;
        if (b.id && this.rivalMotion) {
          for (const field of rivalFields)
            this.rivalMotion[rival++] = Math.round(clamp(b[field] * rivalScale, -32768, 32767));
        }
        if (this.water) {
          for (let k = 0; k < waterStride; k++)
            this.water[water++] = Math.round(clamp(this.heightScale * b.body.levels[k], -32768, 32767));
        }
        this.jets[jet++] = Math.round(clamp(128 + 254 * (b.nozzle ?? 0), 0, 255));
        this.jets[jet++] = Math.round(255 * (b.jetOutput ?? b.jet ?? 1));
        this.jets[jet++] = Math.round(255 * (b.bucket ?? 0));
        this.jets[jet++] = Math.round(clamp(4 * (b.flowSpeed ?? b.speed), 0, 255));
        this.jets[jet++] = Math.round(255 * clamp(b.planing || 0));
        this.jets[jet++] = Math.round(255 * SeaRace.weather.sprayRise(b));
        this.jets[jet++] = Math.round(255 * clamp(b.brakeSpray || 0));
        this.jets[jet++] = Math.round(255 * clamp(b.brakeBow || 0));
        this.jets[jet++] = Math.round(128 + 127 * (b.motorShake || 0));
        this.jets[jet++] = Math.round(255 * clamp(b.cornerSpray || 0));
        this.jets[jet++] = Math.round(128 + 127 * clamp(b.steer || 0, -1, 1));
        for (let i = 0; i < fractions.length; i++)
          this.jets[jet++] = Math.round(255 * clamp(b[fractions[i]] || 0));
        if (b.pushX || b.recoil) {
          this.pushes ??= new Array(this.size * racers.length);
          this.pushes[slot/stride] = gestures.map(key => b[key] ?? 0);
        } else if (this.pushes) this.pushes[slot/stride] = null;
        if (b.fallen && b.jointPose) {
          this.joints ??= new Array(this.size * racers.length);
          const pose = new Int16Array(b.jointPose.length);
          for (let k=0;k<pose.length;k++) pose[k]=Math.round(b.jointPose[k]*jointScale);
          // Immutable entries may be shared by clips after the ring wraps.
          this.joints[slot/stride] = {
            pose, vx: b.fallVX ?? 0, vz: b.fallVZ ?? 0,
            splash: b.riderSplash && {...b.riderSplash},
          };
        } else if (this.joints) this.joints[slot/stride]=null;
        if (b.fallen) {
          this.pitch ??= new Int16Array(this.size * racers.length);
          this.pitch[slot/stride] = Math.round(deltaAngle(0,b.fallTrim ?? 0)*32767/Math.PI);
        }
        const finished = b.finishTime != null;
        if (finished) this.finishes[b.id] = b.finishTime;
        this.states[slot / stride] = (b.fallen ? 1 : 0) | (finished ? 2 : 0);
        for (let i = 0; i < fields.length; i++) data[slot++] = b[fields[i]] ?? 0;
        const pose = b.fallen ? detached : mounted;
        for (let i = 0; i < pose.length; i++) data[slot++] = b[pose[i]] ?? 0;
        data[slot++] = b.yaw;
      }
    }
    // Keep only the approach to a cutoff and just enough water history
    // to reconstruct its wake. No bitmaps or replay data go into the save.
    roundClip(mark) {
      const clip = new Recording();
      clip.duration = SeaRace.DuelRecorder.seconds;
      if (mark && this.duels) clip.duel = this.duels.capture(this.last, mark);
      clip.last = this.last;
      clip.origin = Math.max(0, this.last - Math.ceil((clip.duration + preroll) / tick));
      clip.size = clip.last - clip.origin + 1;
      clip.source = this.source;
      clip.width = this.width;
      clip.hairSize = this.hairSize;
      clip.channels = this.channels;
      const first = clip.origin % capacity;
      const extract = (data, width) => {
        const output = new data.constructor(clip.size * width);
        const untilWrap = Math.min(clip.size, capacity - first);
        output.set(data.subarray(first * width, (first + untilWrap) * width));
        if (untilWrap < clip.size)
          output.set(data.subarray(0, (clip.size - untilWrap) * width), untilWrap * width);
        return output;
      };
      clip.course = this.course;
      clip.heightScale = this.heightScale;
      if (this.routes) clip.routes = extract(this.routes,this.source.length);
      clip.finishes = this.finishes.slice();
      clip.states = extract(this.states, this.source.length);
      clip.jets = extract(this.jets, this.source.length * jetStride);
      if (this.pitch) clip.pitch = extract(this.pitch,this.source.length);
      if (this.pushes) {
        const count = this.source.length;
        clip.pushes = Array.from({length:clip.size*count},
          (_,i) => this.pushes[(first*count+i)%(capacity*count)]);
      }
      if (this.joints) {
        const count=this.source.length;
        clip.joints=Array.from({length:clip.size*count},
          (_,i)=>this.joints[(first*count+i)%this.joints.length]);
      }
      if (this.water) clip.water = extract(this.water, this.source.length * waterStride);
      clip.samples = extract(this.samples, this.width);
      if (this.cargoTrack) {
        clip.cargoWidth = this.cargoWidth;
        clip.cargoTrack = extract(this.cargoTrack,this.cargoWidth);
      }
      if (this.motion) clip.motion = extract(this.motion, this.channels);
      if (this.rivalMotion) {
        clip.rivalWidth = this.rivalWidth;
        clip.rivalMotion = extract(this.rivalMotion, this.rivalWidth);
      }
      if (this.waves) clip.waves = this.waves.clip(clip,extract);
      // Wake timestamps include the three-second starting sequence.
      if (this.foamFilm) clip.foamFilm = this.foamFilm.clip(clip.start+3, clip.end+3);
      return clip;
    }
  }

  class Playback {
    constructor(session, history = session.history) {
      this.history = history;
      this.cargo = Array.from({length:history.cargoWidth/2}, () => ({}));
      if (history.waves) this.water = new SeaRace.WaveTape.Reader(session,history);
      this.climate = session.climate ?? session.config.weather;
      this.racers = this.history.source.map((b) => ({ ...b }));
      this.wake = new SeaRace.WakeSystem();
      this.wake.playbackFoam = history.foamFilm;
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
    at(dt, focus = 0) {
      const old = this.time;
      if (this.playing) {
        this.time = Math.min(this.end, this.time + this.rate * dt);
        if (this.time >= this.end) this.playing = false;
      }
      const time = this.time;
      const step = Math.floor(time / tick + 1e-6);
      if (
        this.cursor === null ||
        this.cursor > step ||
        step - this.cursor > 30 ||
        this.wake.focus !== focus
      ) {
        this.wake.clear(focus, true);
        this.water?.seek();
        this.braid.reset();
        this.cursor = Math.max(0, step - Math.round(preroll / tick));
      }
      // Reconstruct from the recorded world-space poses into a private
      // emitter. The paused race and its original live wake stay untouched.
      while (this.cursor < step) {
        const at = ++this.cursor * tick;
        this.history.sample(at, this.racers);
        this.water?.read(at,this.racers);
        this.wake.update(this.racers, at + 3, tick, SeaRace.forecast.at(this.climate, at));
      }
      if (this.previous !== undefined && time !== this.previous && old !== this.previous)
        this.braid.reset();
      this.previous = time;
      return {
        t: time + 3,
        mode: "reel",
        cargo: this.history.cargoAt(time,this.cargo),
        weather: SeaRace.forecast.at(this.climate, time),
        racers: this.history.sample(time, this.racers),
        water: this.water?.read(time,this.racers),
        motionDt: Math.max(0, time - old),
        replayWake: this.wake,
        braid: this.braid,
        countdown: 0,
      };
    }
  }
  return { History, Playback, duration };
})();
