"use strict";

// One world-space mesh for WebGL and the software renderer. Square rings
// concentrate samples around the hull without stretching rows across the
// horizon. All tiers sample the complete spectrum, including local events.
SeaRace.WaterGrid = (() => {
  const tiers = {
    lite: [5, 0.34, 1.38],
    low: [8, 0.26, 1.21],
    medium: [10, 0.21, 1.18],
    high: [12, 0.17, 1.155],
    ultra: [15, 0.135, 1.13],
  };
  const stride = 8; // x, height, z, gradient x/z, depth, foam, turbulence

  // Hold a slow-moving view on the world grid near each cell centre.
  // The interpolation has zero derivative at both ends of a crossing.
  function alignOffset(x, spacing) {
    const u = x / spacing, phase = u - Math.floor(u);
    const f = Math.max(0, Math.min(1, (phase - .16) / .68));
    return (f * f * (3 - 2 * f) - phase) * spacing;
  }

  class WaterGrid {
    // This controls drawing only. Hull contacts always query the surface
    // at the original physics coordinates, independent of this mesh.
    static detail(frame) {
      return Object.hasOwn(tiers, frame.waveDetail) ? frame.waveDetail : frame.quality;
    }
    static spacing(quality) {
      return tiers[quality][1];
    }

    constructor(quality) {
      const [n, spacing, growth] = tiers[quality] || tiers.medium;
      this.quality = quality;
      this.spacing = spacing;
      this.steps = 2 * n;
      this.ring = 8 * n;
      this.sample = {};
      this.lookup = (x, z) => this.heightAt(x, z);
      const radii = [0];
      let r = 0, step = spacing;
      while (r < 550) {
        r += step;
        radii.push(r);
        if (r > 2) step *= r > 46 ? 1.39 : growth;
      }
      // The final strip lies beyond the fog. Its outer edge must clear the
      // corners of the wide-angle view, not just the centre of the far plane.
      radii[radii.length - 1] = 3072;
      this.radii = radii;
      this.build(n);
    }

    build(n) {
      // A regular patch gives the bow and stern as many samples per square
      // metre as the centre. Do not spend a full ring on the first few cm.
      const { steps, radii, spacing } = this, width = steps + 1;
      const ends = this.ends = new Uint32Array(radii.length);
      const faces = this.faces = new Uint32Array(radii.length);
      this.align = n >= 12 ? new Float32Array(radii.length) : null;
      ends[n] = width * width;
      faces[n] = steps * steps * 6;
      const fold = this.quality === "lite" ? radii.findIndex(r => r >= 4) + 1 : radii.length;
      let previous = this.ring;
      for (let j = n + 1; j < radii.length; j++) {
        const points = j >= fold ? this.ring / 2 : this.ring;
        if (this.align && radii[j - 1] >= 4) {
          const f = Math.min(1, (radii[j - 1] - 4) / 5);
          this.align[j] = f * f * (3 - 2 * f);
        }
        ends[j] = ends[j - 1] + points;
        faces[j] = faces[j - 1] + (previous + points) * 3;
        previous = points;
      }
      const count = this.count = ends[ends.length - 1];
      this.vertices = new Float32Array(stride * count);
      this.outside = new Uint8Array(count);
      this.needed = new Uint8Array(count);
      const indices = this.indices = new Uint32Array(faces[faces.length - 1]);
      const offsets = this.offsets = new Float32Array(count * 2);
      const edge = this.edge = new Uint32Array(this.ring);
      let k = 0;
      const face = (a, b, c) => {
        indices[k++] = a;
        indices[k++] = b;
        indices[k++] = c;
      };
      for (let z = 0; z < width; z++) for (let x = 0; x < width; x++) {
        const i = z * width + x;
        offsets[2 * i] = (x - n) * spacing;
        offsets[2 * i + 1] = (z - n) * spacing;
        if (x < steps && z < steps) {
          face(i, i + 1, i + width + 1);
          face(i, i + width + 1, i + width);
        }
      }
      for (let s = 0; s < steps; s++) {
        edge[s] = s;
        edge[steps + s] = width * s + steps;
        edge[steps * 2 + s] = ends[n] - 1 - s;
        edge[steps * 3 + s] = (steps - s) * width;
      }
      for (let j = n + 1; j < radii.length; j++) {
        const start = ends[j - 1], points = ends[j] - start, sideCount = points / 4;
        for (let s = 0; s < points; s++) {
          const side = Math.floor(s / sideCount);
          const u = 2 * (s % sideCount) / sideCount - 1;
          const next = (s + 1) % points;
          const c = start + s, d = start + next;
          offsets[2 * c] = radii[j] * (side === 0 ? u : side === 1 ? 1 : side === 2 ? -u : -1);
          offsets[2 * c + 1] = radii[j] * (side === 0 ? -1 : side === 1 ? u : side === 2 ? 1 : -u);
          // Join two inner edges to one outer edge with no T junction.
          if (j === fold) {
            const a = ends[j - 2] + 2 * s;
            face(a, c, a + 1);
            face(a + 1, c, d);
            face(a + 1, d, ends[j - 2] + 2 * next);
            continue;
          }
          const a = j === n + 1 ? edge[s] : c - points;
          const b = j === n + 1 ? edge[next] : d - points;
          // Split along the shorter diagonal on both halves of a side.
          if (u < 0) {
            face(a, c, d);
            face(a, d, b);
          } else {
            face(a, c, b);
            face(b, c, d);
          }
        }
      }
    }

    // Test the whole vertical water column against each side of the
    // projection. A triangle can be dropped only when all three columns
    // lie beyond the same plane, even if a crest reaches its upper limit.
    visible(vp, level, relief, reach) {
      const { vertices: v, indices, radii, outside, needed, count } = this;
      const left = Math.abs(vp[7] + vp[4]) * relief + .01;
      const right = Math.abs(vp[7] - vp[4]) * relief + .01;
      const bottom = Math.abs(vp[7] + vp[5]) * relief + .01;
      const top = Math.abs(vp[7] - vp[5]) * relief + .01;
      const cx = vp[12] + vp[4] * level;
      const cy = vp[13] + vp[5] * level;
      const cw = vp[15] + vp[7] * level;
      // Include the first complete ring enclosing the hull. heightAt
      // also needs vertices just outside its four-metre query radius.
      let ring = 1;
      while (radii[ring] < Math.max(4, reach * .12)) ring++;
      const inner = this.ends[ring];
      needed.fill(1, 0, inner);
      needed.fill(0, inner);
      outside.fill(0, 0, inner);
      for (let i = inner; i < count; i++) {
        const x = v[i * stride], z = v[i * stride + 2];
        const X = vp[0]*x + vp[8]*z + cx;
        const Y = vp[1]*x + vp[9]*z + cy;
        const W = vp[3]*x + vp[11]*z + cw;
        outside[i] = (X < -W-left ? 1 : 0) | (X > W+right ? 2 : 0) |
          (Y < -W-bottom ? 4 : 0) | (Y > W+top ? 8 : 0);
      }
      for (let j = this.faces[ring]; j < indices.length; j += 3) {
        const a = indices[j], b = indices[j + 1], c = indices[j + 2];
        if (!(outside[a] & outside[b] & outside[c])) needed[a] = needed[b] = needed[c] = 1;
      }
    }

    update(frame, vp) {
      const { vertices: v, offsets, sample, needed, count } = this;
      const focus = frame.racers[frame.follow ?? 0];
      this.x = focus.x;
      this.z = focus.z;
      const { water, t } = frame;
      const level = water?.config.base_water_height ?? 0;
      const reach = water?.config.wave_render_lod_distance ?? 55;
      const relief = (water?.config.maximum_combined_wave_height ?? 6) + (water?.basin?.relief ?? 0);
      // Keep the entire heightAt patch on the hull. Let the outer rings
      // settle when stopped and smoothly release the lock at speed.
      const speed = Math.abs(focus.speed || 0);
      const align = this.align && speed < 5;
      const inner = align ? this.ends[this.steps / 2] : count;
      for (let i = 0; i < inner; i++) {
        v[i * stride] = this.x + offsets[i * 2];
        v[i * stride + 2] = this.z + offsets[i * 2 + 1];
      }
      if (align) {
        const f = speed / 5, gain = 1 - f * f * (3 - 2 * f);
        const dx = gain * alignOffset(this.x, this.spacing);
        const dz = gain * alignOffset(this.z, this.spacing);
        for (let j = this.steps / 2 + 1; j < this.ends.length; j++) {
          const x = this.x + this.align[j] * dx, z = this.z + this.align[j] * dz;
          for (let i = this.ends[j - 1]; i < this.ends[j]; i++) {
            v[i * stride] = x + offsets[i * 2];
            v[i * stride + 2] = z + offsets[i * 2 + 1];
          }
        }
      }
      if (vp) this.visible(vp, level, relief, reach);
      this.evaluations = 0;
      for (let i = 0; i < count; i++) {
        const k = i * stride;
        if (vp && !needed[i]) {
          v[k + 1] = level;
          v[k + 3] = v[k + 4] = v[k + 6] = v[k + 7] = 0;
          v[k + 5] = 20;
          continue;
        }
        const x = v[k], z = v[k + 2];
        if (water) water.sample(x, z, t, sample, true);
        else SeaRace.water.defaultSample(x, z, t, frame.weather.wave, sample);
        v[k + 1] = sample.height;
        v[k + 3] = sample.dx;
        v[k + 4] = sample.dz;
        v[k + 5] = sample.depth;
        v[k + 6] = sample.foam;
        v[k + 7] = sample.turbulence;
        this.evaluations++;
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
      if (r > 4) return null; // Only the interior is guaranteed fully sampled.
      const n = steps / 2;
      if (r <= radii[n]) {
        const u = Math.max(0, x / this.spacing + n), w = Math.max(0, z / this.spacing + n);
        const i = Math.min(steps - 1, Math.floor(u)), j = Math.min(steps - 1, Math.floor(w));
        const first = (j * (steps + 1) + i) * stride + 1, next = first + (steps + 1) * stride;
        const a = v[first], b = v[first + stride], c = v[next], d = v[next + stride];
        return a + (b - a) * (u - i) + (c - a) * (w - j) + (a - b - c + d) * Math.min(u - i, w - j);
      }
      const side = r === -z ? 0 : r === x ? 1 : r === z ? 2 : 3;
      const along = side === 0 ? x : side === 1 ? z : side === 2 ? -x : -z;
      const index = (along / r + 1) * steps / 2;
      const seg = Math.min(steps - 1, Math.floor(index));
      const s = side * steps + seg;
      let j = n + 1;
      while (radii[j] < r) j++;
      const first = this.ends[j - 1], next = (s + 1) % ring;
      // Mirror the same two triangles on the second half of a side.
      const flip = seg >= steps / 2;
      const left = flip ? next : s, right = flip ? s : next;
      const c = first + left, d = first + right;
      const low = j === n + 1 ? this.edge[left] : c - ring;
      const high = j === n + 1 ? this.edge[right] : d - ring;
      const ri = radii[j - 1], ro = radii[j];
      const f = (r - ri) / (ro - ri);
      const a = v[low * stride + 1];
      const h = v[d * stride + 1];
      const u = r * (flip ? seg + 1 - index : index - seg);
      if (u <= f * ro) {
        const b = v[c * stride + 1];
        return a + (b - a) * f + (h - b) * (u / ro);
      }
      return a + (h - a) * f + (v[high * stride + 1] - a) * ((u - f * ro) / ri);
    }
  }
  return WaterGrid;
})();
