"use strict";

// The game owns one Web Audio context. A dry cue bus stays intelligible
// over four independent submixes, even if a horn and thunder coincide.
SeaRace.Studio = (() => {
  const { clamp } = SeaRace.math;
  const levels = { motor: "motorVolume", water: "waterVolume", fx: "fxVolume", music: "musicVolume" };
  const handles = new WeakMap();

  // Share each decoded recording within the context. There is no fetch or
  // media element, so a local file and an Android asset work the same way.
  async function decode(ctx, name) {
    const bytes = atob(SeaRace.samples[name].data);
    const data = new Uint8Array(bytes.length);
    for (let i=0; i<data.length; ++i) data[i] = bytes.charCodeAt(i);
    return new Promise((ok, fail) => ctx.decodeAudioData(data.buffer, ok, fail));
  }
  function gain(ctx, destination, amount = 1) {
    const node = ctx.createGain();
    node.gain.value = amount;
    node.connect(destination);
    return node;
  }
  function ceiling(engine) {
    if (engine.output) return engine.output;
    const node = engine.ctx.createWaveShaper();
    const curve = new Float32Array(4097);
    for (let i=0;i<curve.length;i++) {
      const t = i/2048 - 1;
      curve[i] = Math.abs(t) < .48 ? t : Math.sign(t) * (.48 + .45 * Math.tanh((Math.abs(t) - .48)/.45));
    }
    node.curve = curve;
    node.connect(engine.master);
    return node;
  }
  // One-pole glides follow a moving target without reinitializing state at
  // every display frame. In steady state no new automation events are added.
  function glide(param, value, now, tau) {
    if (!param || !Number.isFinite(value) || handles.get(param) === value) return;
    handles.set(param,value);
    param.setTargetAtTime(value,now,tau);
  }

  return class Studio {
    static open(engine) {
      const c = engine.ctx;
      if (!c?.decodeAudioData || !c.createWaveShaper || !SeaRace.samples) return null;
      return new Studio(engine);
    }
    constructor(engine) {
      this.engine = engine;
      this.cfg = engine.settings;
      const ctx = this.ctx = engine.ctx;
      this.output = ceiling(engine);
      this.bed = gain(ctx,engine.mix ?? this.output);
      this.motor = gain(ctx,this.bed,0);
      this.water = gain(ctx,this.bed,0);
      this.field = gain(ctx,this.water,.46);
      this.harmonics = gain(ctx,this.motor);
      this.fx = gain(ctx,this.output,0);
      this.music = gain(ctx,this.bed,0);
      this.voices = new Map();
      this.loops = new Map();
      this.buffers = {};
      this.errors = [];
      this.peak = 0;
      // The physical model already owns 18 continuous layers, plus weather.
      // Keep space for countdown and course signals during busy contacts.
      this.limit = 20;
      this.mix = new SeaRace.MarineMix(this);
      this.cues = new SeaRace.RaceCues(this);
      this.loaded = Promise.all([
        this.load("hits","idle","mid","motor","boost"),
        this.load("wake","splash","thunder"),
      ]);
      this.apply();
    }
    async load(...names) {
      for (const name of names) {
        try {
          if (this.ctx.state === "closed") return;
          this.buffers[name] = await decode(this.ctx,name);
        } catch {
          this.errors.push(name);
        }
      }
    }
    get active() {
      return !!this.cfg.sound && this.cfg.volume !== 0 && !this.engine.blocked &&
        !this.engine.failed && this.ctx.state !== "closed" && !globalThis.document?.hidden;
    }
    apply() {
      const now = this.ctx.currentTime;
      for (const [bus,key] of Object.entries(levels)) {
        const level = bus === "music" && !this.cfg.music ? 0 : clamp(this.cfg[key] ?? (bus === "music" ? .48 : .86));
        glide(this[bus].gain,level,now,.022);
      }
      if (!this.active) return this.stop();
      if (this.cfg.music && this.cfg.musicVolume !== 0) this.album ??= this.load("score");
    }
    duck(strength, seconds) {
      if (this.cfg.fxVolume === 0) return;
      const g = this.bed.gain, now = this.ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setTargetAtTime(1-strength,now,.018);
      g.setTargetAtTime(1,now+seconds,.165);
    }
    reset(id) {
      const v = this.loops.get(id);
      if (v) this.end(v);
    }
    end(v, natural = false) {
      if (!this.voices.delete(v.source)) return;
      if (this.bubbles === v) this.bubbles = null;
      if (this.loops.get(v.id) === v) this.loops.delete(v.id);
      if (this.engine.stop) this.engine.stop(v.source,natural);
      else {
        v.source.onended = null;
        if (!natural) v.source.stop();
        v.source.disconnect();
      }
      v.gain.disconnect();
      v.filter?.disconnect();
      v.pan?.disconnect();
    }
    quietWeather() {
      for (const v of this.voices.values()) if (v.group === "weather") this.end(v);
    }
    stop(all = true, keepSong = false) {
      for (const v of this.voices.values()) {
        if (keepSong && v.id === "score") continue;
        if (all || v.group !== "ui") this.end(v);
      }
      this.cues.reset();
      this.mix.clear();
      this.bed.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bed.gain.value = 1;
      this.surface();
    }
    // Both live motor and wave buses reach the bed. The score and dry
    // controls bypass the water filter, including while a cue ducks the mix.
    surface() {
      if (!this.submerged) return;
      if (this.bubbles) this.end(this.bubbles);
      for (const bus of this.diveInputs) {
        bus.connect(this.bed);
        bus.disconnect(this.muffle);
        bus.disconnect(this.direct);
      }
      this.direct.disconnect();
      this.muffle.disconnect();
      this.submerged.disconnect();
      this.diveInputs = this.direct = this.muffle = this.submerged = null;
    }
    immerse(camera, time) {
      const wet = camera?.dive || 0;
      if (!wet && !this.submerged) return;
      const ctx = this.ctx, now = ctx.currentTime;
      if (!this.submerged) {
        this.muffle = ctx.createBiquadFilter();
        this.muffle.type = "lowpass";
        this.muffle.Q.value = -3;
        this.direct = gain(ctx,this.bed);
        this.submerged = gain(ctx,this.bed,0);
        this.muffle.connect(this.submerged);
        // A course may already route the two buses through a shared room.
        // In that case filter its output and leave the room itself intact.
        this.diveInputs = this.engine.rideInputs?.includes(this.motor)
          ? [this.engine.world] : [this.motor,this.water];
        for (const bus of this.diveInputs) {
          bus.connect(this.direct);
          bus.connect(this.muffle);
          bus.disconnect(this.bed);
        }
      }
      const depth = clamp(-(camera?.waterGap || 0)/10);
      glide(this.direct.gain,1-wet,now,.032);
      glide(this.submerged.gain,wet*(.79-.19*depth),now,.032);
      glide(this.muffle.frequency,1150-760*depth,now,.046);
      if (!wet) {
        if (this.bubbles) glide(this.bubbles.gain.gain,0,now,.018);
        if (this.submerged.gain.value < .0001) this.surface();
        return;
      }
      if (this.cfg.waterVolume === 0 || !this.engine.noise) {
        if (this.bubbles) this.end(this.bubbles);
        return;
      }
      // One resonant noise source for the bubbles. Modulate its short
      // bursts from replay time. Never schedule a sound beyond the clip.
      if (!this.bubbles) {
        const src = ctx.createBufferSource();
        src.buffer = this.engine.noise;
        src.loop = true;
        this.bubbles = this.voice(src,"water","bubbles",2,"water",false,"bandpass");
        if (!this.bubbles) return;
        this.bubbles.filter.Q.value = 11;
        src.start(now,Math.max(0,time)%src.buffer.duration);
      }
      const u = time*4.6, i = Math.floor(u), phase = u-i;
      const size = .5+.5*Math.sin(i*17.82+1.6);
      const burst = (.12+.88*size)*Math.exp(-5*phase);
      glide(this.bubbles.filter.frequency,295+337*(1-size)+245*phase,now,.022);
      glide(this.bubbles.gain.gain,wet*(.052+.41*burst),now,.025);
    }
    // A lower-rank splash may give up its tail for a more important cue.
    // Continuous sources never evict each other, even on an offline clock.
    voice(source, bus, id, rank, group, stereo, filter) {
      if (this.voices.size >= this.limit) {
        let oldest;
        for (const v of this.voices.values()) {
          if (v.rank <= rank && v.rank < 5 && (!oldest || v.rank < oldest.rank)) oldest = v;
        }
        if (!oldest) return null;
        this.end(oldest);
      }
      if (this.engine.claim && !this.engine.claim(source,group,rank)) return null;
      const ctx = this.ctx;
      const pan = stereo && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) pan.connect(this[bus]);
      const g = gain(ctx,pan || this[bus],0);
      const eq = filter ? ctx.createBiquadFilter() : null;
      if (eq) {
        eq.type = filter;
        eq.Q.value = .59;
        eq.connect(g);
      }
      source.connect(eq || g);
      const v = { source, id, group, gain:g, pan, filter:eq, rank };
      this.voices.set(source,v);
      this.peak = Math.max(this.peak,this.voices.size);
      source.onended = () => this.end(v,true);
      return v;
    }
    loop(id, key, bus, amount, rate, cutoff, pan = 0, offset = 0, filter = "lowpass") {
      const ctx = this.ctx, now = ctx.currentTime;
      let v = this.loops.get(id);
      if (v && this.engine.voices && !this.engine.voices.has(v.source)) {
        this.end(v,true);
        v = null;
      }
      if (!v && amount < .0005) return;
      if (!v) {
        const buffer = this.buffers[key];
        if (!buffer) return;
        const spec = SeaRace.samples[key], src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        // Both sides of the splice have matched handles. The period is
        // independent of encoder padding or device sample rate.
        src.loopStart = spec.pad;
        src.loopEnd = spec.pad + spec.loop;
        v = this.voice(src,bus,id,5,bus === "music" ? "music" : "recording",bus !== "music",filter);
        if (!v) return;
        src.playbackRate.value = rate;
        v.filter.frequency.value = cutoff;
        if (v.pan) v.pan.pan.value = pan;
        src.start(now,spec.pad + Math.max(0,offset)%spec.loop);
        this.loops.set(id,v);
      }
      if (amount < .0005) {
        v.quiet ??= now;
        if (now-v.quiet > (key === "score" ? .65 : .41)) return this.end(v);
      } else v.quiet = null;
      const music = bus === "music";
      glide(v.gain.gain,amount,now,music ? .115 : .047);
      glide(v.source.playbackRate,rate,now,.046);
      glide(v.filter.frequency,cutoff,now,music ? .25 : .068);
      glide(v.pan?.pan,pan,now,.052);
    }
    audition(key) {
      if (!this.active || !this.cfg[key] || !this.cues.once("monitor",.15)) return;
      if (key === "fxVolume") this.cues.select("continue");
      if (key === "motorVolume") this.cues.play("model");
      if (key === "waterVolume") this.cues.land({impact:.62,area:.9},1);
    }
    frame(app) {
      if (!this.active) return;
      if (this.engine.voices) {
        for (const v of this.voices.values()) if (!this.engine.voices.has(v.source)) this.end(v,true);
      }
      const s = app.session, screen = app.screen;
      if (this.screen !== screen) {
        if (screen === "pause" || this.screen === "reel" || this.screen === "race") this.stop(false,screen === "result");
        this.screen = screen;
      }
      if (screen === "reel") {
        if (!app.reel?.clip.playing && (this.voices.size || this.submerged)) this.stop(false);
        return;
      }
      if (screen === "pause") return;
      const ride = screen === "race" && s && !s.paused && !s.finished;
      this.mix.score(ride,screen);
      if (!ride) return this.mix.harbor(screen,app.preview,app.garage);
      this.mix.race(s.player,s.race.racers,s.config,s.weather,s.clock,1,false);
    }
    playback(frame, clip, camera) {
      if (!this.active || !clip.playing) return this.surface();
      this.immerse(camera,frame.t);
      const boat = frame.racers[frame.follow] ?? frame.racers[0];
      this.mix.score(false,"reel");
      this.mix.race(boat,frame.racers,frame,frame.weather,frame.t,clip.rate,true);
    }
  };
})();
