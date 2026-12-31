"use strict";

SeaRace.AudioEngine = class AudioEngine {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.failed = false;
  }

  unlock() {
    if (!this.settings.sound || globalThis.document?.hidden) return;
    try {
      if (!this.ctx || this.ctx.state === "closed") {
        const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        const ctx = (this.ctx = new Context());
        this.master = ctx.createGain();
        this.master.gain.value = 0;
        this.master.connect(ctx.destination);
        const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
        const data = noise.getChannelData(0);
        const random = SeaRace.math.random(58246);
        for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
        this.noise = noise;
        this.studio = SeaRace.Studio?.open(this);
        this.wind = this.rumble(1900, "bandpass");
        this.wash = this.rumble(470, "lowpass");
        this.surf = this.rumble(180, "bandpass");
        this.swell = this.rumble(135, "lowpass");
        this.chop = this.rumble(2260, "bandpass");
        this.current = this.rumble(610, "bandpass", true);
        this.wake = this.rumble(880, "bandpass");
        this.dive = this.rumble(225, "lowpass");
        this.turbulence = this.rumble(1120, "bandpass");
        this.propeller = this.rumble(120, "bandpass");
        this.bucketWash = this.rumble(310, "bandpass");
        this.bowSpray = this.rumble(2180, "highpass");
        this.rail = this.rumble(335, "lowpass", true);
        this.foam = this.rumble(2400, "bandpass");
        this.intake = this.rumble(940, "bandpass");
        this.tones = [
          ["sawtooth", 0.38],
          ["triangle", 1],
          ["sine", 1.985],
        ].map(([type, pitch]) => {
          const osc = ctx.createOscillator(),
            gain = ctx.createGain();
          const tone = ctx.createBiquadFilter();
          tone.type = "lowpass";
          tone.frequency.value = 355;
          osc.type = type;
          gain.gain.value = 0;
          osc.connect(tone).connect(gain).connect(this.studio?.harmonics ?? this.master);
          osc.start();
          return { osc, gain, pitch, tone };
        });
        this.music = ctx.createGain();
        this.music.gain.value = 0;
        this.music.connect(this.master);
        this.beat = 0;
        this.next = 0;
      }
      if (this.ctx.state === "suspended" || this.ctx.state === "interrupted") this.ctx.resume().catch(() => {});
      this.failed = this.blocked = false;
      this.apply();
    } catch {
      this.ctx?.close?.().catch(() => {});
      this.ctx = this.studio = null;
      this.failed = true;
    }
  }

  apply() {
    if (!this.ctx || this.failed) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.settings.sound ? (this.settings.volume ?? .62) : 0, now, 0.018);
    this.music.gain.setTargetAtTime(this.settings.music ? 0.31 : 0, now, 0.04);
    this.studio?.apply();
  }

  rumble(frequency, filter, stereo = false) {
    const ctx = this.ctx,
      gain = ctx.createGain();
    const noise = ctx.createBufferSource(),
      tone = ctx.createBiquadFilter();
    noise.buffer = this.noise;
    noise.loop = true;
    tone.type = filter;
    tone.frequency.value = frequency;
    gain.gain.value = 0;
    const pan = stereo && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const field = this.studio?.field ?? this.master;
    noise.connect(tone).connect(gain).connect(pan ?? field);
    pan?.connect(field);
    noise.start(0, frequency / 900);
    return { gain, tone, pan: pan?.pan };
  }

  note(freq, end, duration, volume, type = "sine", delay = 0, destination = this.studio?.fx ?? this.master) {
    if (this.studio && destination === this.studio.fx)
      return this.studio.cues.hit(freq,end,duration,volume,type === "noise" ? "air" : type,delay);
    const ctx = this.ctx,
      now = ctx.currentTime + delay;
    const gain = ctx.createGain(),
      tone = ctx.createBiquadFilter();
    const isNoise = type === "noise";
    const source = isNoise ? ctx.createBufferSource() : ctx.createOscillator();
    if (isNoise) {
      source.buffer = this.noise;
      tone.type = "lowpass";
    } else {
      source.type = type;
      tone.frequency.value = 3000;
    }
    const param = isNoise ? tone.frequency : source.frequency;
    param.setValueAtTime(freq, now);
    param.exponentialRampToValueAtTime(end, now + duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(tone).connect(gain).connect(destination);
    source.start(now);
    source.stop(now + duration + 0.01);
  }

  play(name, event, waterGain = 1) {
    if (!this.ctx || !this.settings.sound || this.settings.volume === 0 || this.failed || this.blocked) return;
    if (this.studio?.cues.play(name,event,waterGain)) return;
    switch (name) {
      case "select":
        this.note(480, 690, 0.085, 0.08);
        break;
      case "beep":
        this.note(660, 660, 0.24, 0.17, "triangle");
        break;
      case "go":
        this.note(970, 1190, 0.57, 0.23, "triangle");
        break;
      case "jump":
        this.note(1100, 4800, 0.49, 0.21, "noise");
        break;
      case "fall": {
        if (!event?.capsize) break;
        // A rolling deck produces a low wash after the initial impact.
        const level=SeaRace.math.clamp((.36+.64*event.impact)*event.gain*waterGain);
        if (level) this.note(940, 95, .82, .44*level, "noise");
        break;
      }
      case "waveLeave": {
        const lift = SeaRace.math.clamp((event?.impact ?? 1) * waterGain);
        if (lift && !(this.nextLeave > this.ctx.currentTime)) {
          this.nextLeave = this.ctx.currentTime + .12;
          this.note(1550, 4600, .2, .17 * lift, "noise");
        }
        break;
      }
      case "waveHit":
      case "waveLand":
      case "land": {
        const { clamp } = SeaRace.math;
        const energy = event?.energy ?? event?.contact?.loss;
        const peak = clamp(event?.impact ?? 1);
        // The hull thump follows peak load. Spray has a longer tail on
        // broad contacts that dissipate more energy. Debounce only entries.
        const work = energy == null ? peak : Math.sqrt(clamp(energy / 16000));
        const area = clamp((event?.area ?? event?.contact?.area ?? 1) * .5);
        const intensity = clamp((.57 * peak + .43 * work) * waterGain);
        if (!intensity || this.nextSlap > this.ctx.currentTime) break;
        this.nextSlap = this.ctx.currentTime + .12;
        const side = clamp(Math.abs(event?.side || 0));
        this.note(3460 + 1200 * side - 820 * area, 270, .19 + .52 * work + .23 * area,
          .59 * intensity, "noise");
        this.note(140 + 60 * side - 40 * area, 58, .22 + .12 * area, .19 * intensity);
        break;
      }
      case "collision":
        this.note(730, 65, 0.4, 0.7, "noise");
        this.note(95, 40, 0.21, 0.23, "triangle");
        break;
      case "pushStart":
        this.note(710, 3300, event.limb === "foot" ? .216 : .14, .13, "noise");
        break;
      case "pushHit":
        this.note(2300, 184, .115, .29, "noise");
        this.note(event.limb === "foot" ? 114 : 158, 53, .16, .19);
        if (event.ejected) this.note(3150, 224, .66, .32, "noise", .19);
        break;
      case "boost":
        this.note(220, 990, 0.76, 0.14, "triangle");
        this.note(310, 2700, 1.22, 0.42, "noise");
        break;
      case "charge":
        this.note(460, 920, 0.19, 0.085, "sine");
        this.note(920, 1380, 0.23, 0.068, "sine", 0.08);
        break;
      case "recover":
        this.note(480, 145, 0.24, 0.16);
        break;
      case "lap":
        this.note(570, 570, 0.25, 0.13);
        this.note(840, 840, 0.36, 0.15, "sine", 0.14);
        break;
      case "warning":
        this.note(940, 810, 0.17, 0.14, "triangle");
        this.note(1880, 1620, 0.115, 0.05);
        break;
      case "survived":
        this.note(525, 660, 0.22, 0.12, "triangle");
        this.note(785, 990, 0.32, 0.15, "triangle", 0.115);
        break;
      case "eliminated":
        this.note(390, 196, 0.42, 0.155, "triangle");
        this.note(294, 147, 0.6, 0.145, "triangle", 0.18);
        break;
      case "finish":
        [330, 415, 495, 660, 830, 990].forEach((hz, i) =>
          this.note(hz, hz, 0.69, 0.19, "triangle", i * 0.112),
        );
        break;
    }
  }

  score(now) {
    if (this.studio) return;
    const beat = 60 / 124 / 2;
    if (this.next < now - 0.2) this.next = now;
    while (this.next < now + 0.12) {
      const n = this.beat++;
      const delay = Math.max(0, this.next - now);
      const root = [110, 87.31, 130.81, 98][(n >> 4) % 4];
      if (n % 4 === 0) this.note(160, 37, 0.26, 0.4, "sine", delay, this.music);
      if (n % 2 === 1) this.note(4800, 2100, 0.108, 0.13, "noise", delay, this.music);
      if (n % 4 === 2) this.note(1970, 180, 0.21, 0.31, "noise", delay, this.music);
      if (n % 4 !== 2) this.note(root, root, 0.31, 0.22, "triangle", delay, this.music);
      if (n % 2 === 1 || n % 8 === 0) {
        const semitones = [0, 7, 12, 15, 12, 7, 19, 12, 0, 7, 12, 19, 12, 15, 7, 12];
        const high = root * 2 * 2 ** (semitones[n % 16] / 12);
        this.note(high, high, 0.56, 0.11, "sine", delay, this.music);
      }
      this.next += beat;
    }
  }

  update(session, input) {
    if (!this.ctx || this.failed || this.blocked || !this.settings.sound) return;
    const now = this.ctx.currentTime;
    const active = session && !session.paused && !session.finished;
    const p = session?.player;
    const { clamp } = SeaRace.math;
    const v = active ? clamp((p.velocity?.water ?? p.speed) / 40, 0, 1.6) : 0;
    const engine = active ? p.engine : null;
    const rev = engine ? SeaRace.propulsion.curve(p.speedConfig.engine_audio_rpm_curve, p.rpm) : 0;
    const load = engine?.load ?? 0;
    const jet = active ? p.jetOutput : 0;
    const vent = engine ? rev * (engine.ventilation + .5 * engine.cavitation) : 0;
    const pull = engine ? Math.max(0, Math.min(1, p.acceleration / p.drive.acceleration_scale)) : 0;
    const level = engine && !p.fallen ? .036 + .047 * rev + .081 * load + .025 * pull : 0;
    // Each muffler changes resonance and the harmonic balance. The motor's
    // fundamental still follows load, so a rev rises when the jet leaves water.
    const pipe = session?.config?.tuning?.exhaust ?? 0;
    const tuning = [1, 1.05, 0.95, 0.89, 1.09, 0.92, 0.97, 0.84, 1.12, 0.87, 0.81, 1.02, 1.16, 0.785][
      pipe
    ];
    const cutoff = [1, 1.14, 0.85, 1.23, 1.47, 1.68, 1.27, 1.08, 1.82, 1.54, 1.18, 1.76, 1.93, 1.43][
      pipe
    ];
    const overtones = [
      0.28, 0.32, 0.21, 0.38, 0.43, 0.48, 0.36, 0.51, 0.46, 0.55, 0.49, 0.4, 0.52, 0.58,
    ][pipe];
    const hz = tuning * (engine ? 20 + engine.rpm / 48 : 45);
    for (const { osc, gain, pitch, tone } of this.tones) {
      osc.frequency.setTargetAtTime(hz * pitch + Math.sin(now * 31) * 1.5, now, 0.074);
      tone.frequency.setTargetAtTime(cutoff * (250 + rev * 200 + load * 330 + pull * 100), now, 0.08);
      gain.gain.setTargetAtTime(level * (pitch > 1 ? overtones : 0.64), now, 0.057);
    }
    const sideways = active ? p.cornerAudio || 0 : 0;
    // A wet pump catches again after a loss of prime. Integrate changes
    // in the actual intake fill, with a short decay in audio-clock time.
    const prime = engine?.prime ?? 0;
    const elapsed = now - this.lastMix;
    this.refill = engine && engine === this.motor && elapsed >= 0 && elapsed < .4
      ? clamp(this.refill * Math.exp(-elapsed / .16) + Math.max(0, prime - this.prime)) : 0;
    this.prime = prime;
    this.lastMix = now;
    this.motor = engine;
    const recovery = engine ? clamp(Math.max(0, p.corner.exitWash - sideways) * pull + this.refill) : 0;
    this.propeller.tone.frequency.setTargetAtTime(hz * (1.6 + sideways*.21 + recovery*.34), now, 0.058);
    this.propeller.gain.gain.setTargetAtTime(jet * (.19 + .18*recovery), now, 0.1);
    // A brighter intake hiss on lift-off and aeration, without starting
    // or stopping a source at the waterline.
    this.intake.tone.frequency.setTargetAtTime(640 + rev * 980 + vent * 1640, now, .085);
    this.intake.gain.gain.setTargetAtTime(level * (.24 + .7 * pull + 1.45 * vent + .8 * (rev - load)), now, .07);
    const rain = active ? session.weather.rain || 0 : 0;
    this.wind.gain.gain.setTargetAtTime((active ? SeaRace.speed.response(p, "wind_audio_speed_curve", p.velocity.air) : 0) + rain * 0.14, now, 0.13);
    this.waterMix(now, active ? p : null, v, rev, jet, vent, sideways, rain);
    if (this.settings.music && !session?.paused) this.score(now);
  }

  waterMix(now, p, v, rev, jet, vent, sideways, rain) {
    const { clamp } = SeaRace.math;
    const m = p?.body;
    const wet = m && !p.jump && !p.onRamp ? clamp(m.depth / .045) : 0;
    const slap = wet ? clamp((m.support * m.inverse - m.gravity) / 36) : 0;
    const field = p?.surface;
    const config = p?.water?.config ?? SeaRace.water.defaults;
    const gain = field ? clamp(config.wave_audio_intensity ?? 1, 0, 2) : 0;
    const response = config.wave_audio_intensity_curve ?? SeaRace.water.defaults.wave_audio_intensity_curve;
    const surf = field ? clamp(SeaRace.propulsion.curve(response,
      field.surf + field.amplitude * .4 + Math.abs(field.rate) * .15 + .28 * field.foam)) : 0;
    const contact = wet ? wet * Math.sqrt(clamp((m.wettedArea ?? m.area) / m.area)) : 0;
    const churn = field ? clamp(field.turbulence) : 0;
    const wake = field ? clamp(Math.abs(field.wake) * 5) : 0;
    const bubbles = clamp(field?.aeration || 0);
    const rail = wet ? (m.starboardWet || 0) - (m.portWet || 0) : 0;
    const plane = wet ? clamp(m.dynamicSupport ?? p.planing) : 0;
    const nose = wet ? clamp((m.noseWet || 0) - (m.sternWet || 0)) : 0;
    const depth = wet ? Math.max(m.points[4]?.depth ?? 0, m.depth) : 0;
    const dive = wet ? clamp(depth / m.draft - 1) : 0;
    this.surf.tone.frequency.setTargetAtTime(360 - surf * 218 - dive * 55, now, .14);
    this.surf.gain.gain.setTargetAtTime(gain * (.032 + surf * .19), now, .18);
    this.turbulence.tone.frequency.setTargetAtTime(760 + churn * 840 + v * 270, now, .1);
    this.turbulence.gain.gain.setTargetAtTime(gain * churn * (.042 + .17 * contact), now, .08);
    if (this.current) {
      // The spectrum supplies angular frequency. Encounter rate already
      // accounts for travel, wave direction and current in the solver.
      const rapid = clamp(((m?.encounterRate || 0) - 2) / 12);
      const omega = field ? Math.abs(field.intrinsicOmega ?? field.omega) : 0;
      const swell = field ? clamp(field.amplitude * 1.3) * (1 - clamp((omega - 2) / 5)) : 0;
      const flow = field ? clamp(Math.hypot(field.currentX, field.currentZ) / 5) : 0;
      const cross = field ? field.currentX * Math.cos(p.yaw) - field.currentZ * Math.sin(p.yaw) : 0;
      this.current.pan?.setTargetAtTime(clamp(cross / 6, -.65, .65), now, .22);
      this.current.tone.frequency.setTargetAtTime(390 + 740 * flow, now, .21);
      this.current.gain.gain.setTargetAtTime(gain * flow * (.042 + .081 * contact), now, .18);
      this.swell.tone.frequency.setTargetAtTime(145 + 118 * swell, now, .27);
      this.swell.gain.gain.setTargetAtTime(gain * swell * (.083 + .115 * surf), now, .32);
      this.chop.tone.frequency.setTargetAtTime(1780 + 1830 * rapid, now, .071);
      this.chop.gain.gain.setTargetAtTime(gain * rapid * contact * (.045 + .13 * surf), now, .055);
      this.wake.tone.frequency.setTargetAtTime(720 + 1120 * wake + 580 * bubbles, now, .075);
      this.wake.gain.gain.setTargetAtTime(gain * wake * (.071 + .12 * v) * contact, now, .072);
      this.dive.tone.frequency.setTargetAtTime(320 - 165 * dive, now, .12);
      this.dive.gain.gain.setTargetAtTime(gain * wet * (.16 * dive + .074 * nose), now, .1);
    }
    const wash = p ? gain * contact * (v * (.21 + .32 * p.drift) + .09 * jet + .48 * p.impact + .24 * slap) : 0;
    const stream = p?.brakeAudio || 0;
    const bow = p?.brakeBow || 0;
    const hard = (p?.brakeLoad || 0) ** 2;
    this.bucketWash.tone.frequency.setTargetAtTime(190 + rev * 390 + 120 * vent, now, .085);
    this.bucketWash.gain.gain.setTargetAtTime(stream * (.18 + .19 * rev) + .17 * hard, now, .068);
    this.bowSpray.tone.frequency.setTargetAtTime(1750 + 940 * v, now, .075);
    this.bowSpray.gain.gain.setTargetAtTime(.14 * bow + .075 * stream * v + gain * wet * nose * (.038 + .066 * v), now, .085);
    // Low rail rumble under the hull, high planing hiss and aerated drift.
    const bite = sideways * wet;
    const dip = p ? clamp(Math.abs(p.bank) * 3) : 0;
    this.rail.tone.frequency.setTargetAtTime(255 + 390*dip + 170*slap, now, .095);
    this.rail.pan?.setTargetAtTime(.72 * rail, now, .08);
    this.rail.gain.gain.setTargetAtTime(bite * (.21 + dip * .22 + slap * .35)
      + gain * wet * Math.abs(rail) * (.07 + .13 * v), now, .065);
    this.foam.tone.frequency.setTargetAtTime(1850 + 1450 * bite + 720 * v + 325 * plane, now, .09);
    const froth = wet ? .09 * (field?.foam || 0) + .12 * dive + .072 * v * plane + .11 * bubbles : 0;
    this.foam.gain.gain.setTargetAtTime(wet ? gain * wet * froth + bite * (.10 + .17 * p.drift + .08 * (1 - m.stability)) : 0, now, .09);
    this.wash.gain.gain.setTargetAtTime(wash + rain * 0.23, now, 0.06);
    this.wash.tone.frequency.setTargetAtTime(700 + v * 1300, now, 0.1);
  }

  suspend() {
    this.blocked = true;
    this.studio?.stop();
    if (this.ctx?.state === "running") this.ctx.suspend().catch(() => {});
  }
};
