"use strict";

// Visual film on hull, saddle, clothing and helmet, in that order. Keep
// the four levels with the recorded wake so that rewinding cannot carry
// rain or a fall back into a dry part of the race.
SeaRace.Wetness = (() => {
  const hz = 10, zones = 4;
  const unit = x => Math.min(1, Math.max(0, x));
  const step = t => Math.floor(t * hz + 1e-6);
  const film = (level, water, dry) => unit(level + (1-level)*water - dry);

  return class Wetness {
    constructor(boats, seconds = 20) {
      this.stride = boats * zones;
      this.rows = Math.ceil(seconds * hz) + 3;
      this.data = new Uint8Array(this.rows * this.stride);
      this.current = new Float32Array(this.stride);
      this.samples = Array.from({length: boats}, () => new Float32Array(zones));
      this.first = this.last = -1;
    }

    begin(time, weather) {
      const row = step(time);
      if (row <= this.last) return false;
      const start = Math.max(0, row - this.rows + 1);
      this.first = this.last < 0 ? row : Math.max(this.first, start);
      // If the display skipped a tick, hold the last known state in the
      // intervening rows instead of exposing an older lap on a seek.
      if (row > this.last + 1 && this.last >= 0) {
        const i = this.last % this.rows * this.stride;
        for (let k=Math.max(start, this.last+1); k<row; k++)
          this.data.copyWithin(k % this.rows * this.stride, i, i+this.stride);
      }
      this.last = row;
      this.rain = unit(weather.rain || 0);
      const sun = weather.night ? 0 : 1 - .8*unit(weather.clouds || 0);
      const wind = Math.hypot(weather.windX || 0, weather.windZ || 0);
      this.evaporation = .027 + .024*sun + .0016*wind;
      return true;
    }

    // Impacts can be shorter than a sampling interval. Accumulate their
    // peaks independently of the continuous spray and the particle budget.
    splash(id, impact, dive) {
      if (!this.samples[id]) return;
      const a = this.current, i = id*zones;
      a[i] = Math.max(a[i], .98*impact);
      a[i+1] = Math.max(a[i+1], .76*impact);
      a[i+2] = dive ? 1 : Math.max(a[i+2], .47*impact);
      a[i+3] = dive ? 1 : Math.max(a[i+3], .19*impact);
    }

    record(b, p, afloat) {
      if (this.last < 0 || !this.samples[b.id]) return;
      const a = this.current, i = b.id*zones;
      const dry = (this.evaporation + .0009*Math.abs(b.speed))*(1-this.rain)/hz;
      const rain = .61*this.rain/hz;
      const spray = p ? unit(p.spray*p.power*(.23 + .32*p.froth + .42*p.churn +
        .24*Math.abs(p.slide) + .21*p.braking)) : 0;
      a[i] = film(a[i], rain + .19*spray + (afloat ? .006 : 0), dry*.82);
      a[i+1] = film(a[i+1], rain*.84 + .087*spray, dry);
      a[i+2] = film(a[i+2], rain + .042*spray, dry*.81);
      a[i+3] = film(a[i+3], rain*1.14 + .021*spray, dry*1.24);
      const offset = this.last % this.rows * this.stride + i;
      for (let j=0; j<zones; j++) this.data[offset+j] = Math.round(a[i+j]*255);
    }

    copyTo(view, start, end) {
      const first = Math.max(this.first, step(start));
      const last = Math.min(this.last, Math.ceil(end*hz));
      if (first > last) return;
      view.first = first;
      view.last = last;
      for (let row=first; row<=last; row++) {
        const i = row % this.rows * this.stride;
        view.data.set(this.data.subarray(i, i+this.stride), row % view.rows * this.stride);
      }
    }

    sample(id, time) {
      const out = this.samples[id];
      if (!out || this.last < 0) return null;
      const t = Math.max(this.first, Math.min(this.last, time*hz));
      const row = Math.floor(t), f = t - row;
      const i = row % this.rows * this.stride + id*zones;
      const k = Math.ceil(t) % this.rows * this.stride + id*zones;
      for (let j=0; j<zones; j++)
        out[j] = (this.data[i+j]*(1-f) + this.data[k+j]*f)/255;
      return out;
    }
  };
})();
