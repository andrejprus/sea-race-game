"use strict";

SeaRace.Raster = (() => {
  const { identity, multiply, clamp } = SeaRace.math;
  const pack = (r, g, b) =>
    0xff000000 | clamp(r | 0, 0, 255) | (clamp(g | 0, 0, 255) << 8) | (clamp(b | 0, 0, 255) << 16);

  // The scenery builder emits faces in geographic order. Cull neighbouring
  // groups with a sphere before projecting any of their vertices. Bake the
  // directional light once per course. Moving objects keep their own matrix.
  class Surface {
    constructor(mesh, weather, coast = false) {
      const { vertices: v, indices: f } = mesh;
      this.indices = f;
      const n = v.length / 10;
      this.positions = new Float32Array(n * 3);
      this.shades = new Uint32Array(n);
      const sun = weather.sun;
      const light = weather.palette[3];
      const dim = weather.night ? 0.24 : 1 - weather.clouds * 0.28;
      for (let i = 0, k = 0; i < n; i++, k += 10) {
        const mat = v[k + 9];
        if (mat === 18 || mat === 19) this.monitors = v;
        this.positions[i * 3] = v[k];
        this.positions[i * 3 + 1] = coast ? Math.max(-0.04, v[k + 1]) : v[k + 1];
        this.positions[i * 3 + 2] = v[k + 2];
        const incidence = Math.max(0, v[k + 3] * sun[0] + v[k + 4] * sun[1] + v[k + 5] * sun[2]);
        const ambient = (0.52 + 0.17 * v[k + 4]) * (weather.night ? 0.47 : 1);
        const key = incidence * 0.74 * dim;
        const glow = mat === 5 || mat === 13;
        const r = glow ? 1.46 : ambient * 0.92 + light[0] * key;
        const g = glow ? 1.32 : ambient + light[1] * key;
        const b = glow ? 1.24 : ambient * 1.14 + light[2] * key;
        // A zero denotes a paint zone to be filled at draw time.
        this.shades[i] =
          v[k + 6] < 0 ? 0 : pack(v[k + 6] * 255 * r, v[k + 7] * 255 * g, v[k + 8] * 255 * b);
      }
      this.matrix = mesh.matrix;
      this.groups = [];
      for (let start = 0; start < f.length; start += 576) {
        const end = Math.min(start + 576, f.length);
        let x0 = Infinity,
          x1 = -Infinity,
          y0 = Infinity,
          y1 = -Infinity,
          z0 = Infinity,
          z1 = -Infinity;
        for (let i = start; i < end; i++) {
          const j = f[i] * 3,
            x = this.positions[j],
            y = this.positions[j + 1],
            z = this.positions[j + 2];
          if (x < x0) x0 = x;
          if (y < y0) y0 = y;
          if (z < z0) z0 = z;
          if (x > x1) x1 = x;
          if (y > y1) y1 = y;
          if (z > z1) z1 = z;
        }
        this.groups.push({
          start,
          end,
          x: (x0 + x1) / 2,
          y: (y0 + y1) / 2,
          z: (z0 + z1) / 2,
          r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
        });
      }
    }
  }

  class Raster {
    constructor() {
      this.canvas = document.createElement("canvas");
      this.ctx = this.canvas.getContext("2d", { alpha: false });
      this.stamp = 0;
      this.projected = new Float32Array(0);
    }
    start(width, height, vp) {
      if (this.canvas.width !== width || this.canvas.height !== height || !this.image) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.image = this.ctx.createImageData(width, height);
        this.pixels = new Uint32Array(this.image.data.buffer);
        this.depth = new Float32Array(width * height);
      }
      this.vp = vp;
      this.depth.fill(0);
    }
    draw(surface, model = identity, paint = null, ghost = false, screens = null) {
      const { positions: p, indices: f, shades, groups } = surface;
      const M = model === identity ? this.vp : multiply(this.vp, model);
      const { width: W, height: H } = this.canvas;
      const depth = this.depth,
        pixels = this.pixels;
      if (p.length > this.projected.length) {
        this.projected = new Float32Array(p.length);
        this.visited = new Uint32Array(p.length / 3);
      }
      const q = this.projected,
        visited = this.visited,
        tag = ++this.stamp;
      if (tag >= 0xfffffffe) {
        visited.fill(0);
        this.stamp = 0;
      }
      const rx = 1 + Math.hypot(M[0], M[4], M[8]);
      const ry = 1 + Math.hypot(M[1], M[5], M[9]);
      const tint = paint ? pack(paint[0] * 255, paint[1] * 255, paint[2] * 255) : 0xffd0d0d0;
      for (const group of groups) {
        const { x, y, z, r, start, end } = group;
        const d = M[3] * x + M[7] * y + M[11] * z + M[15];
        if (d + r < 0.08 || d - r > 520) continue;
        if (Math.abs(M[0] * x + M[4] * y + M[8] * z + M[12]) > d + rx * r) continue;
        if (Math.abs(M[1] * x + M[5] * y + M[9] * z + M[13]) > d + ry * r) continue;
        for (let i = start; i < end; i++) {
          const v = f[i];
          if (visited[v] === tag) continue;
          visited[v] = tag;
          const j = v * 3,
            px = p[j],
            py = p[j + 1],
            pz = p[j + 2];
          const w = M[3] * px + M[7] * py + M[11] * pz + M[15];
          const inv = w > 0.065 ? 1 / w : 0;
          q[j] = (1 + (M[0] * px + M[4] * py + M[8] * pz + M[12]) * inv) * W * 0.5;
          q[j + 1] = (1 - (M[1] * px + M[5] * py + M[9] * pz + M[13]) * inv) * H * 0.5;
          q[j + 2] = inv;
        }
        for (let i = start; i < end; i += 3) {
          const a = f[i] * 3,
            b = f[i + 1] * 3,
            c = f[i + 2] * 3;
          const az = q[a + 2],
            bz = q[b + 2],
            cz = q[c + 2];
          if (!az || !bz || !cz) continue;
          const ax = q[a],
            ay = q[a + 1],
            bx = q[b],
            by = q[b + 1],
            cx = q[c],
            cy = q[c + 1];
          const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
          const x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx)));
          if (x0 > x1) continue;
          const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
          const y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy)));
          if (y0 > y1) continue;
          const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
          if (Math.abs(det) < 0.01) continue;
          const dxA = (by - cy) / det,
            dyA = (cx - bx) / det,
            dxB = (cy - ay) / det,
            dyB = (ax - cx) / det;
          let rgb = shades[f[i]] || tint;
          const map = screens && surface.monitors;
          const va = f[i] * 10,
            vb = f[i + 1] * 10,
            vc = f[i + 2] * 10;
          const panel = map && map[va + 9] === 18;
          if (map && map[va + 9] === 19) {
            const glow =
              Math.sin(5.7 * screens.time + 83 * map[va] + 33 * map[va + 1] + 74 * map[va + 2]) > 0
                ? 310
                : 88;
            rgb = pack(glow * map[va + 6], glow * map[va + 7], glow * map[va + 8]);
          }
          for (let row = y0; row <= y1; row++) {
            let u = dxA * (x0 - cx) + dyA * (row - cy),
              v = dxB * (x0 - cx) + dyB * (row - cy);
            for (let col = x0, j = row * W + x0; col <= x1; col++, j++, u += dxA, v += dxB) {
              if (u < 0 || v < 0 || u + v > 1) continue;
              const inv = cz + (az - cz) * u + (bz - cz) * v;
              if (inv <= depth[j]) continue;
              if (ghost && (col + row) & 1) continue;
              depth[j] = inv;
              if (panel) {
                const s = (u * az) / inv,
                  t = (v * bz) / inv;
                const x = map[va + 6] * s + map[vb + 6] * t + map[vc + 6] * (1 - s - t);
                const y = map[va + 7] * s + map[vb + 7] * t + map[vc + 7] * (1 - s - t);
                pixels[j] =
                  screens.pixels[((x * 511) | 0) + (map[va + 8] * 256 + ((y * 255) | 0)) * 512];
              } else pixels[j] = ghost ? 0xffffe467 : rgb;
            }
          }
        }
      }
    }
    present(ctx) {
      this.ctx.putImageData(this.image, 0, 0);
      ctx.drawImage(this.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }
  return { Raster, Surface, pack };
})();
