"use strict";

SeaRace.softwareDetail = (() => {
  // Weld features smaller than a pixel on the low-resolution world buffer.
  // Keep the original groups, face colours and rig pivots. A triangle that
  // has collapsed to one edge no longer needs a projection or a depth test.
  function coarse(mesh, cell) {
    const { vertices: v, indices: f } = mesh;
    if (f.length < 108) return mesh;
    const ids = new Map();
    const group = new Uint32Array(v.length / 10);
    const centers = new Float32Array(4 * group.length);
    for (let i = 0, k = 0; i < group.length; i++, k += 10) {
      const key =
        Math.round(v[k] / cell) +
        2048 * (Math.round(v[k + 1] / cell) + 2048 * Math.round(v[k + 2] / cell));
      let id = ids.get(key);
      if (id === undefined) {
        id = 4 * ids.size;
        ids.set(key, id);
      }
      group[i] = id;
      centers[id] += v[k];
      centers[id + 1] += v[k + 1];
      centers[id + 2] += v[k + 2];
      centers[id + 3]++;
    }
    const indices = new Uint32Array(f.length);
    const remap = new Uint32Array(group.length);
    const vertices = new Float32Array(v.length);
    let next = 0,
      end = 0;
    for (let i = 0; i < f.length; i += 3) {
      const a = group[f[i]],
        b = group[f[i + 1]],
        c = group[f[i + 2]];
      if (a === b || a === c || b === c) continue;
      for (let j = i; j < i + 3; j++) {
        const original = f[j];
        if (!remap[original]) {
          const base = next * 10,
            id = group[original];
          vertices[base] = centers[id] / centers[id + 3];
          vertices[base + 1] = centers[id + 1] / centers[id + 3];
          vertices[base + 2] = centers[id + 2] / centers[id + 3];
          for (let k = 3; k < 10; k++) vertices[base + k] = v[original * 10 + k];
          remap[original] = ++next;
        }
        indices[end++] = remap[original] - 1;
      }
    }
    return { vertices: vertices.slice(0, next * 10), indices: indices.slice(0, end) };
  }

  // Interpolate the actual wave field under the hull in world space. Only
  // 289 evaluations of the spectrum are needed, even for an upgraded craft.
  class Waterline {
    constructor() {
      this.samples = new Float32Array(17 * 17);
      this.gaps = new Float32Array(0);
      this.sides = new Uint8Array(0);
    }
    update(frame, b) {
      this.x = b.x;
      this.z = b.z;
      const { height } = SeaRace.weather;
      for (let i = -8; i <= 8; i++)
        for (let j = -8; j <= 8; j++)
          this.samples[i + 8 + (j + 8) * 17] = height(
            b.x + i * 0.327,
            b.z + j * 0.327,
            frame.t,
            frame.water ?? frame.weather.wave,
          );
    }
    clearance(x, y, z) {
      const a = Math.max(0, Math.min(15.999, 8 + (x - this.x) / 0.327));
      const b = Math.max(0, Math.min(15.999, 8 + (z - this.z) / 0.327));
      const i = a | 0,
        j = b | 0,
        n = i + 17 * j,
        u = a - i,
        v = b - j;
      const h = this.samples;
      const bottom = h[n] + u * (h[n + 1] - h[n]);
      const top = h[n + 17] + u * (h[n + 18] - h[n + 17]);
      return y - bottom - v * (top - bottom);
    }
  }
  return { coarse, Waterline };
})();
