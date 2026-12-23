"use strict";

SeaRace.AudioEngine = class AudioEngine {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.failed = false;
  }

  unlock() {
    if (!this.settings.sound || this.failed) return;
    try {
      if (!this.ctx) {
        const ctx = (this.ctx = new AudioContext());
        this.master = ctx.createGain();
        this.master.gain.value = 0;
        this.master.connect(ctx.destination);
        const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
        const data = noise.getChannelData(0);
        const random = SeaRace.math.random(58246);
        for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
        this.noise = noise;
        this.wind = this.rumble(1900, "bandpass");
        this.wash = this.rumble(470, "lowpass");
        this.propeller = this.rumble(120, "bandpass");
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
          osc.connect(tone).connect(gain).connect(this.master);
          osc.start();
          return { osc, gain, pitch, tone };
        });
        this.music = ctx.createGain();
        this.music.gain.value = 0;
        this.music.connect(this.master);
        this.beat = 0;
        this.next = 0;
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      this.apply();
    } catch {
      this.failed = true;
    }
  }

  apply() {
    if (!this.ctx || this.failed) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.settings.sound ? this.settings.volume : 0, now, 0.018);
    this.music.gain.setTargetAtTime(this.settings.music ? 0.31 : 0, now, 0.04);
  }

  rumble(frequency, filter) {
    const ctx = this.ctx,
      gain = ctx.createGain();
    const noise = ctx.createBufferSource(),
      tone = ctx.createBiquadFilter();
    noise.buffer = this.noise;
    noise.loop = true;
    tone.type = filter;
    tone.frequency.value = frequency;
    gain.gain.value = 0;
    noise.connect(tone).connect(gain).connect(this.master);
    noise.start(0, frequency / 900);
    return { gain, tone };
  }

  note(freq, end, duration, volume, type = "sine", delay = 0, destination = this.master) {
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

  play(name) {
    if (!this.ctx || !this.settings.sound || this.failed) return;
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
      case "land":
        this.note(3450, 270, 0.97, 0.74, "noise");
        this.note(120, 58, 0.28, 0.22);
        break;
      case "collision":
        this.note(730, 65, 0.4, 0.7, "noise");
        this.note(95, 40, 0.21, 0.23, "triangle");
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
    if (!this.ctx || this.failed || !this.settings.sound) return;
    const now = this.ctx.currentTime;
    const active = session && !session.paused && !session.finished;
    const p = session?.player;
    const v = active ? p.speed / 40 : 0;
    const rev = active ? (p.rpm ?? input.throttle) : 0;
    const level = active ? 0.048 + 0.098 * v + 0.038 * rev : 0;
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
    const hz = tuning * (45 + v * 51 + rev * 91 + (active ? p.turbo * 27 : 0));
    for (const { osc, gain, pitch, tone } of this.tones) {
      osc.frequency.setTargetAtTime(hz * pitch + Math.sin(now * 31) * 1.5, now, 0.074);
      tone.frequency.setTargetAtTime(cutoff * (260 + v * 440), now, 0.08);
      gain.gain.setTargetAtTime(level * (pitch > 1 ? overtones : 0.64), now, 0.057);
    }
    this.propeller.tone.frequency.setTargetAtTime(hz * 1.6, now, 0.058);
    this.propeller.gain.gain.setTargetAtTime(level * 1.3, now, 0.1);
    const rain = active ? session.weather.rain || 0 : 0;
    this.wind.gain.gain.setTargetAtTime(0.115 * v * v + rain * 0.14, now, 0.13);
    const wash = active && !p.jump ? v * (0.24 + 0.32 * p.drift) + 0.48 * p.impact : 0;
    this.wash.gain.gain.setTargetAtTime(wash + rain * 0.23, now, 0.06);
    this.wash.tone.frequency.setTargetAtTime(700 + v * 1300, now, 0.1);
    if (this.settings.music && !session?.paused) this.score(now);
  }

  suspend() {
    if (this.ctx?.state === "running") this.ctx.suspend().catch(() => {});
  }
};
