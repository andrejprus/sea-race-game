(() => {
  "use strict";

  // These helpers live only while the scene scripts load. world.js publishes
  // createScenery and retires the shared construction namespace.
  const TAU = Math.PI * 2;
  const M = Object.freeze({
    matte: 0,
    rock: 1,
    paint: 2,
    fabric: 3,
    metal: 4,
    light: 5,
    leaf: 6,
    ice: 7,
    glass: 8,
    sand: 9,
    wood: 10,
    snow: 11,
    falls: 12,
    lava: 13,
    flag: 14,
    bed: 41,
    spray: 42,
    veil: 43,
    crust: 61,
    blueIce: 62,
    pane: 63,
    skylight: 64,
  });

  function stream(seed) {
    // Separate streams per site keep neighbouring landmarks stable while editing.
    let state = seed | 0;
    return (min = 0, max = 1) => {
      state = (Math.imul(state, 1664525) + 1013904223) | 0;
      return min + (max - min) * ((state >>> 0) / 4294967296);
    };
  }

  function mix(a, b, t) {
    const s = 1 - t;
    return (
      ((s * (a >> 16) + t * (b >> 16)) << 16) |
      ((s * ((a >> 8) & 255) + t * ((b >> 8) & 255)) << 8) |
      (s * (a & 255) + t * (b & 255))
    );
  }

  function tint(c, gain) {
    return (
      (Math.min(255, gain * (c >> 16)) << 16) |
      (Math.min(255, gain * ((c >> 8) & 255)) << 8) |
      Math.min(255, gain * (c & 255))
    );
  }

  function diff(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  function unit(a) {
    const f = 1 / Math.sqrt(a[0] ** 2 + a[1] ** 2 + a[2] ** 2);
    return [a[0] * f, a[1] * f, a[2] * f];
  }

  function grow(a) {
    const next = new a.constructor(a.length * 2);
    next.set(a);
    return next;
  }

  class Batch {
    constructor(motion,capacity=motion?512:32768) {
      this.motion = motion;
      this.verts = new Float32Array(10 * capacity);
      this.faces = new Uint32Array(3 * capacity);
      this.count = 0;
      this.length = 0;
    }

    face(a, b, c) {
      if (this.length === this.faces.length) this.faces = grow(this.faces);
      this.faces[this.length++] = a;
      this.faces[this.length++] = b;
      this.faces[this.length++] = c;
    }

    // After painting a region, split only corners on a material boundary.
    // WebGL takes the flat material from the last corner, Canvas from the
    // first. Keep the existing WebGL finish, vertex colours and normals.
    flatMaterials(start) {
      const variants = new Map();
      for (let i = start; i < this.length; i += 3) {
        const material = this.verts[this.faces[i + 2] * 10 + 9];
        for (let k = i; k < i + 2; k++) {
          const index = this.faces[k], offset = index * 10;
          if (this.verts[offset + 9] === material) continue;
          const key = index * 256 + material;
          let variant = variants.get(key);
          if (variant === undefined) {
            variant = this.count++;
            const target = variant * 10;
            if (target === this.verts.length) this.verts = grow(this.verts);
            this.verts.copyWithin(target, offset, offset + 9);
            this.verts[target + 9] = material;
            variants.set(key, variant);
          }
          this.faces[k] = variant;
        }
      }
    }

    finish() {
      const result = {
        vertices: this.verts.slice(0, this.count * 10),
        indices: this.faces.slice(0, this.length),
      };
      if (this.veil) result.veil=true;
      if (this.motion) result.matrix = this.motion;
      if (this.visibility) result.visibility=this.visibility;
      // Only the compact upload buffers and time callback are needed after
      // construction. Free the growth buffers even if a model is retained.
      this.verts = null;
      this.faces = null;
      this.shoreline = null;
      return result;
    }
  }

  // A local, Y-up modelling frame. All children write into the same batch,
  // so trees, windows and rocks cost no extra scene draws.
  class Model {
    constructor(batch, x = 0, y = 0, z = 0, yaw = 0) {
      this.batch = batch;
      this.x = x;
      this.y = y;
      this.z = z;
      this.yaw = yaw;
      this.c = Math.cos(yaw);
      this.s = Math.sin(yaw);
    }

    point(x, y, z) {
      return [this.x + this.c * x + this.s * z, this.y + y, this.z - this.s * x + this.c * z];
    }

    at(x, y, z, yaw = 0) {
      return new Model(this.batch, ...this.point(x, y, z), this.yaw + yaw);
    }

    vertex(p, n, color, mat) {
      const b = this.batch;
      let i = b.count * 10;
      if (i === b.verts.length) b.verts = grow(b.verts);
      const v = b.verts;
      v[i++] = this.x + this.c * p[0] + this.s * p[2];
      v[i++] = this.y + p[1];
      v[i++] = this.z - this.s * p[0] + this.c * p[2];
      v[i++] = this.c * n[0] + this.s * n[2];
      v[i++] = n[1];
      v[i++] = -this.s * n[0] + this.c * n[2];
      v[i++] = (color >> 16) / 255;
      v[i++] = ((color >> 8) & 255) / 255;
      v[i++] = (color & 255) / 255;
      if (mat===M.veil || mat===M.pane) b.veil=true;
      v[i] = mat;
      return b.count++;
    }

    tri(a, b, c, color, mat = M.matte) {
      const n = unit(cross(diff(b, a), diff(c, a)));
      const i = this.vertex(a, n, color ?? a[3], mat);
      this.vertex(b, n, color ?? b[3], mat);
      this.vertex(c, n, color ?? c[3], mat);
      this.batch.face(i, i + 1, i + 2);
    }

    quad(a, b, c, d, color, mat = M.matte) {
      const n = unit(cross(diff(c, a), diff(d, b)));
      const i = this.vertex(a, n, color ?? a[3], mat);
      this.vertex(b, n, color ?? b[3], mat);
      this.vertex(c, n, color ?? c[3], mat);
      this.vertex(d, n, color ?? d[3], mat);
      this.batch.face(i, i + 1, i + 2);
      this.batch.face(i, i + 2, i + 3);
    }

    // Rows progress along the shape's axis. Each section wraps clockwise
    // when viewed from above, with vertices in [x, y, z, packedRGB] format.
    skin(rows, mat, smooth = true) {
      const size = rows[0].length;
      const start = this.batch.count;
      for (let j = 0; j < rows.length; j++) {
        const row = rows[j];
        const high = rows[j + 1] || row;
        const low = rows[j - 1] || row;
        for (let k = 0; k < size; k++) {
          const next = (k + 1) % size;
          if (!smooth) {
            if (j) this.quad(low[k], row[k], row[next], low[next], null, mat);
            continue;
          }
          const side = diff(row[next], row[(k + size - 1) % size]);
          const normal = unit(cross(diff(high[k], low[k]), side));
          const i = this.vertex(row[k], normal, row[k][3], mat);
          if (j) {
            const m = start + j * size + next;
            this.batch.face(i - size, i, m);
            this.batch.face(i - size, m, m - size);
          }
        }
      }
    }

    cap(row, center, mat, bottom = false) {
      for (let k = 0; k < row.length; k++) {
        const a = row[k],
          b = row[(k + 1) % row.length];
        this.tri(bottom ? a : b, bottom ? b : a, center, null, mat);
      }
    }

    // Profile entries are height, radius, colour and optional X/Z offset
    // and depth ratio. Use offset sections to bend trunks and rake hulls.
    turn(profile, sides, mat, smooth = true, close = true, phase = 0) {
      const rows = profile.map(([y, r, color, x = 0, z = 0, depth = 1]) =>
        Array.from({ length: sides }, (_, i) => {
          const t = phase + (TAU * i) / sides;
          return [x + r * Math.cos(t), y, z + r * Math.sin(t) * depth, color];
        }),
      );
      this.skin(rows, mat, smooth);
      if (close) {
        const [y, , col, x = 0, z = 0] = profile.at(-1);
        this.cap(rows.at(-1), [x, y, z, col], mat);
      }
    }

    box(x, y, z, w, h, d, color, mat = M.matte) {
      const a = x - w / 2,
        b = x + w / 2;
      const u = y - h / 2,
        v = y + h / 2;
      const i = z - d / 2,
        j = z + d / 2;
      this.quad([a, u, j], [b, u, j], [b, v, j], [a, v, j], color, mat);
      this.quad([b, u, i], [a, u, i], [a, v, i], [b, v, i], color, mat);
      this.quad([a, u, i], [a, u, j], [a, v, j], [a, v, i], color, mat);
      this.quad([b, u, j], [b, u, i], [b, v, i], [b, v, j], color, mat);
      this.quad([a, v, j], [b, v, j], [b, v, i], [a, v, i], color, mat);
      this.quad([a, u, i], [b, u, i], [b, u, j], [a, u, j], color, mat);
    }

    // Local +Z faces the channel. The last rung sits just below the coping.
    ladder(x, z, bottom, top, color = 0xffaf2d) {
      for (const sign of [-1, 1]) {
        const rail = x + sign * .29;
        this.box(rail, (bottom+top)/2 + .19, z, .074, top-bottom+.38, .08, color, M.paint);
        this.box(rail, top+.38, z-.12, .074, .08, .31, color, M.paint);
      }
      const n = Math.ceil((top-bottom)/.34);
      for (let i=0; i<n; i++) {
        const y = top - (i+.5)*(top-bottom)/n;
        this.quad([x-.29,y-.036,z],[x+.29,y-.036,z],
          [x+.29,y+.036,z],[x-.29,y+.036,z],0xc7d7d4,M.metal);
      }
    }

    rod(a, b, r, end, color, mat, sides = 6, close = false) {
      const axis = unit(diff(b, a));
      const u = unit(cross(axis, Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
      const v = cross(u, axis);
      const lower = [],
        upper = [];
      for (let i = 0; i < sides; i++) {
        const ang = (TAU * i) / sides;
        const s = Math.sin(ang),
          c = Math.cos(ang);
        const x = c * u[0] + s * v[0];
        const y = c * u[1] + s * v[1];
        const z = c * u[2] + s * v[2];
        lower.push([a[0] + r * x, a[1] + r * y, a[2] + r * z, color]);
        upper.push([b[0] + end * x, b[1] + end * y, b[2] + end * z, color]);
      }
      this.skin([lower, upper], mat);
      if (close) this.cap(upper, [...b, color], mat);
    }
  }

  // Rotation order is YXZ, followed by translation. The renderer can keep
  // uploaded geometry resident and move rigid subassemblies independently.
  function pose(x, y, z, yaw = 0, pitch = 0, roll = 0) {
    const a = Math.cos(yaw),
      b = Math.sin(yaw);
    const c = Math.cos(pitch),
      d = Math.sin(pitch);
    const e = Math.cos(roll),
      f = Math.sin(roll);
    return new Float32Array([
      a * e + b * d * f,
      c * f,
      -b * e + a * d * f,
      0,
      -a * f + b * d * e,
      c * e,
      b * f + a * d * e,
      0,
      b * c,
      -d,
      a * c,
      0,
      x,
      y,
      z,
      1,
    ]);
  }

  globalThis.SeaRace.sceneryKit = { TAU, M, stream, tint, mix, Model, Batch, pose };
})();
