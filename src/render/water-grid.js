"use strict";

// One world-space mesh for WebGL and the software renderer. Square rings
// concentrate samples around the hull without stretching rows across the
// horizon. All tiers sample the complete spectrum, including local events.
SeaRace.WaterGrid = (() => {
  const tiers = {
    lite: [4, 0.43, 1.36],
    low: [8, 0.26, 1.21],
    medium: [10, 0.21, 1.18],
    high: [12, 0.17, 1.155],
    ultra: [15, 0.135, 1.13],
  };
  const stride = 8; // x, height, z, gradient x/z, depth, foam, turbulence

  class WaterGrid {
    constructor(quality) {
      const [n, spacing, growth] = tiers[quality] || tiers.medium;
      this.quality = quality;
      this.steps = 2 * n;
      this.ring = 8 * n;
      const radii = [0];
      let r = 0, step = spacing;
      while (r < 550) {
        r += step;
        radii.push(r);
        if (r > 2) step *= r > 46 ? 1.39 : growth;
      }
      this.radii = radii;
      this.count = 1 + this.ring * (radii.length - 1);
      this.vertices = new Float32Array(stride * this.count);
      this.indices = new Uint32Array((this.count - 1) * 6 - 3 * this.ring);
      this.sample = {};
      this.lookup = (x, z) => this.heightAt(x, z);
      const offsets = this.offsets = new Float32Array(this.count * 2);
      let k = 0;
      for (let j = 1; j < radii.length; j++) {
        const first = 1 + (j - 1) * this.ring;
        for (let s = 0; s < this.ring; s++) {
          const side = Math.floor(s / this.steps);
          const u = (s % this.steps) / n - 1;
          const c = first + s, d = first + (s + 1) % this.ring;
          offsets[c * 2] = radii[j] * (side === 0 ? u : side === 1 ? 1 : side === 2 ? -u : -1);
          offsets[c * 2 + 1] = radii[j] * (side === 0 ? -1 : side === 1 ? u : side === 2 ? 1 : -u);
          const a = j > 1 ? c - this.ring : 0;
          this.indices[k++] = a;
          this.indices[k++] = c;
          this.indices[k++] = d;
          if (j > 1) {
            this.indices[k++] = a;
            this.indices[k++] = d;
            this.indices[k++] = d - this.ring;
          }
        }
      }
    }

    update(frame, vp) {
      const { vertices: v, offsets, sample, radii, ring } = this;
      const focus = frame.racers[frame.follow ?? 0];
      this.x = focus.x;
      this.z = focus.z;
      const { water, t } = frame;
      const level = water?.config.base_water_height ?? 0;
      const reach = water?.config.wave_render_lod_distance ?? 55;
      const relief = (water?.config.maximum_combined_wave_height ?? 6) + Math.abs(level);
      // A conservative frustum test includes the full vertical envelope
      // and the adjacent ring. Off-screen vertices never influence physics.
      const kx = vp ? Math.abs(vp[0]) + Math.abs(vp[8]) + Math.abs(vp[3]) + Math.abs(vp[11]) : 0;
      const ky = vp ? (Math.abs(vp[4]) + Math.abs(vp[7])) * relief : 0;
      this.evaluations = 0;
      for (let j = 0, i = 0; j < radii.length; j++) {
        const end = 1 + j * ring;
        const radius = radii[j];
        const next = radii[j + 1] ?? radius;
        const span = Math.max(next - radius, radius - (radii[j - 1] || 0)) + 2 * next / this.steps;
        const margin = span * kx + ky;
        for (; i < end; i++) {
          const k = i * stride;
          const x = v[k] = Math.fround(this.x + offsets[i * 2]);
          const z = v[k + 2] = Math.fround(this.z + offsets[i * 2 + 1]);
          if (vp && radius > Math.max(4, reach * .12) &&
            Math.abs(vp[0]*x + vp[8]*z + vp[12]) > vp[3]*x + vp[11]*z + vp[15] + margin) {
            v[k + 1] = level;
            v[k + 3] = v[k + 4] = v[k + 6] = v[k + 7] = 0;
            v[k + 5] = 20;
            continue;
          }
          if (water) water.sample(x, z, t, sample);
          else SeaRace.water.defaultSample(x, z, t, frame.weather.wave, sample);
          v[k + 1] = sample.height;
          v[k + 3] = sample.dx;
          v[k + 4] = sample.dz;
          v[k + 5] = sample.depth;
          v[k + 6] = sample.foam;
          v[k + 7] = sample.turbulence;
          this.evaluations++;
        }
      }
      if (water) {
        if (water.renderHeight !== this.lookup) {
          Object.defineProperties(water, {
            renderHeight: { value: this.lookup, configurable: true },
            renderTime: { value: t, writable: true, configurable: true },
          });
        }
        water.renderTime = t;
      }
      return this;
    }

    // Barycentric interpolation on exactly the two indexed triangles
    // of a ring sector. Diagnostics compare this value with a fresh query
    // at the display time, without waiting for a GPU readback.
    heightAt(x, z) {
      const { vertices: v, radii, steps, ring } = this;
      x -= this.x;
      z -= this.z;
      const r = Math.max(Math.abs(x), Math.abs(z));
      if (!r) return v[1];
      if (r > 4) return null; // Only the interior is guaranteed fully sampled.
      const side = r === -z ? 0 : r === x ? 1 : r === z ? 2 : 3;
      const along = side === 0 ? x : side === 1 ? z : side === 2 ? -x : -z;
      const index = (along / r + 1) * steps / 2;
      const seg = Math.min(steps - 1, Math.floor(index));
      const s = side * steps + seg;
      let j = 1;
      while (radii[j] < r) j++;
      const first = 1 + (j - 1) * ring;
      const c = first + s, d = first + (s + 1) % ring;
      const ri = radii[j - 1], ro = radii[j];
      const f = (r - ri) / (ro - ri);
      const a = v[(j > 1 ? c - ring : 0) * stride + 1];
      const h = v[d * stride + 1];
      const u = r * (index - seg);
      if (u <= f * ro || j === 1) {
        const b = v[c * stride + 1];
        return a + (b - a) * f + (h - b) * (u / ro);
      }
      return a + (h - a) * f + (v[(d - ring) * stride + 1] - a) * ((u - f * ro) / ri);
    }
  }
  return WaterGrid;
})();
