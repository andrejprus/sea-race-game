"use strict";

// Follow the sampled weather clock, even when the preview, replay or a slow
// frame skips the flash. No pending timers or scheduled thunder after pause.
SeaRace.WeatherAudio = class WeatherAudio {
  constructor(engine) {
    this.engine = engine;
  }

  start() {
    const { ctx, noise, master } = this.engine;
    const source = ctx.createBufferSource();
    if (this.engine.claim && !this.engine.claim(source, "weather")) return;
    this.source = source;
    source.buffer = noise;
    source.loop = true;
    const layer = (type, frequency, q) => {
      const filter = ctx.createBiquadFilter(), level = ctx.createGain();
      filter.type = type;
      filter.frequency.value = frequency;
      filter.Q.value = q;
      level.gain.value = 0;
      source.connect(filter).connect(level).connect(this.engine.studio?.water ?? this.engine.fallback?.water ?? this.engine.mix ?? master);
      return { gain: level.gain, frequency: filter.frequency };
    };
    this.rain = layer("bandpass", 4100, .76);
    this.gale = layer("bandpass", 680, 1.36);
    this.roll = layer("lowpass", 168, 1.6);
    this.crack = layer("bandpass", 385, .91);
    source.start();
  }

  update(w, preview) {
    const { ctx, settings, failed, blocked, voices } = this.engine;
    if (!ctx || failed || blocked || !settings.sound || !settings.volume || ctx.state === "closed")
      return this.stop();
    const gust = w.gust || 0;
    const gale = SeaRace.math.clamp((Math.hypot(w.windX || 0, w.windZ || 0) - 5) / 18);
    const rain = w.rain || 0;
    const thunder = w.thunder || 0;
    this.engine.studio?.cues.storm(w,preview);
    if (!rain && !thunder && w.wind < 5) return this.stop();
    if (voices && !voices.has(this.source)) this.source = null;
    if (!this.source) this.start();
    if (!this.source) return;
    const now = ctx.currentTime, scale = preview ? .72 : 1;
    this.rain.gain.setTargetAtTime(rain * (.16 + .045 * gust) * scale, now, .085);
    this.gale.frequency.setTargetAtTime(340 + 620 * gale + 220 * gust, now, .14);
    this.gale.gain.setTargetAtTime(gale * (.19 + .18 * gust) * scale, now, .12);
    // A close broadband crack gives way to lower, rolling echoes. Keep
    // energy in the low mids so the rumble is audible on phone speakers.
    const body = this.engine.studio?.buffers.thunder ? .57 : 1;
    this.crack.frequency.setTargetAtTime(175 + 680 * thunder ** 3, now, .035);
    this.crack.gain.setTargetAtTime(.72 * thunder ** 2 * scale * body, now, .024);
    this.roll.frequency.setTargetAtTime(98 + 142 * thunder, now, .09);
    this.roll.gain.setTargetAtTime(1.95 * thunder * scale * body, now, .047);
  }

  stop() {
    if (!this.source) return;
    this.engine.studio?.quietWeather();
    if (this.engine.stop) this.engine.stop(this.source);
    else {
      this.source.stop();
      this.source.disconnect();
    }
    this.source = this.rain = this.gale = this.roll = this.crack = null;
  }
};
