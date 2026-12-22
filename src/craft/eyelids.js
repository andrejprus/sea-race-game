(() => {
  "use strict";
  const { mix, clamp } = SeaRace.math;
  const smooth = (a, b, x) => {
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
  const times = [2.5, 6.81, 10.43, 10.79, 15.2, 20.86];
  const stride = 10,
    rows = 12;
  const gradient = [
    [0.52, 0.295, 0.205],
    [0.549, 0.31, 0.217],
    [0.672, 0.411, 0.293],
    [0.72, 0.47, 0.329],
    [0.754, 0.501, 0.363],
    [0.743, 0.457, 0.332],
    [0.7, 0.413, 0.303],
    [0.584, 0.302, 0.219],
    [0.343, 0.166, 0.133],
    [0.162, 0.069, 0.056],
    [0.084, 0.039, 0.037],
    [0.174, 0.081, 0.069],
  ];
  // Intersect an eye meridian with the original 3D head. Form a small
  // guide for the lid, in the same local coordinates as the brow.
  function rail(v, u) {
    const hits = [];
    for (let i = 10; i < v.length; i += stride) {
      if (v[i + 9] !== 17 || v[i - 1] !== 17) continue;
      if (v[i + 7] < 0.36 || v[i + 7] > 0.495 || v[i + 8] < 0.6 || v[i - 2] < 0.6) continue;
      const a = v[i - 4],
        b = v[i + 6];
      if (!(a <= u && b > u) || b - a > 0.06) continue;
      const f = (u - a) / (b - a);
      hits.push([
        768 * v[i + 7],
        ...Array.from({ length: 6 }, (_, k) => mix(v[i - 10 + k], v[i + k], f)),
      ]);
    }
    hits.sort((a, b) => a[0] - b[0]);
    const data = new Float32Array(6 * 76);
    for (let j = 0, i = 0; j < 76; j++) {
      const y = j + 293;
      while (i + 2 < hits.length && hits[i + 1][0] < y) i++;
      const l = hits[i],
        r = hits[i + 1],
        f = (y - l[0]) / (r[0] - l[0]);
      for (let d = 0; d < 6; d++) data[6 * j + d] = mix(l[d + 1], r[d + 1], f);
    }
    return data;
  }
  class Eyelids {
    static amount(t) {
      // The leading edge moves quickly, pauses briefly and opens more
      // gradually. The clock comes from the same real or recorded frame.
      const clock = t % 24.5;
      for (const start of times) {
        const d = clock - start;
        if (d > 0 && d < 0.226) return smooth(0, 0.084, d) * (1 - smooth(0.104, 0.226, d));
      }
      return 0;
    }
    constructor(shell) {
      this.guides = [];
      const faces = [],
        n = 32;
      for (const side of [-1, 1]) {
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          const eye = side < 0 ? 331 - u * 122 : 449 + u * 115;
          const arch = Math.sin(Math.PI * u) ** 0.91;
          const corners = (side < 0 ? 352 : 351) - u * 12;
          const top = corners - arch * (31 + 3 * (1 - u)) - 0.7;
          const low = corners + arch * (10.3 + 2 * (u - 0.5)) + 0.55;
          const path = rail(shell.vertices, eye / 768);
          this.guides.push({ path, arch, top, low, u });
          if (!j) continue;
          const start = (this.guides.length - 1) * rows;
          for (let k = 0; k < rows - 1; k++) {
            const a = start + k,
              b = a - rows;
            if (side > 0) faces.push(a, b, a + 1, b, b + 1, a + 1);
            else faces.push(a, a + 1, b, b, a + 1, b + 1);
          }
        }
      }
      this.vertices = new Float32Array(this.guides.length * rows * stride);
      this.indices = new Uint32Array(faces);
    }
    update(amount) {
      const v = this.vertices;
      let i = 0;
      for (const { path, arch, top, low, u } of this.guides) {
        const height = amount * (low - top);
        const fold = top - 8 * arch;
        const lid = top + height - 0.7;
        for (let j = 0; j < rows; j++) {
          const r = j / 9;
          const y = j <= 9 ? mix(fold, lid, r) : lid + (j - 9) * arch * 1.52;
          const a = Math.floor(y - 293),
            k = 6 * a,
            t = y - 293 - a;
          const rib = Math.sin(Math.min(1, r) * Math.PI);
          const light = 1 - 0.18 * (1 - arch) - 0.032 * Math.sin(52 * u) * Math.cos(6 * r);
          const offset =
            (0.00046 + 0.00064 * rib + 0.00045 * Math.max(0, j - 8)) * arch * smooth(0, 0.21, amount) -
            0.0004 * (1 - smooth(0, 0.35, r)) -
            0.00015 * (1 - arch);
          for (let c = 0; c < 3; c++) {
            const n = mix(path[k + c + 3], path[k + c + 9], t);
            v[i + c] = mix(path[k + c], path[k + c + 6], t) + n * offset;
            v[i + c + 3] = n + (c === 1 ? 0.18 * Math.cos(Math.PI * r) : 0);
            v[i + c + 6] = gradient[j][c] * light;
          }
          const mag = 1 / Math.sqrt(v[i + 3] ** 2 + v[i + 4] ** 2 + v[i + 5] ** 2);
          v[i + 3] *= mag;
          v[i + 4] *= mag;
          v[i + 5] *= mag;
          v[i + 9] = 28;
          i += stride;
        }
      }
      return this;
    }
  }
  SeaRace.craftTools.Eyelids = Eyelids;
})();
