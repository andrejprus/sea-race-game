(() => {
  "use strict";

  // These builders run at vehicle selection. The animation loop only moves the
  // twelve finished meshes. Colour sentinels are replaced in the race shader.
  const rgb = (hex, material) => [
    ((hex >> 16) & 255) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
    material,
  ];
  const palette = {
    team: [-1, 0, 0, 2],
    teamShade: [-0.5, 0, 0, 2],
    jacket: [-1, 0, 0, 3],
    enamel: rgb(0xfafbf6, 2),
    chalk: rgb(0xecf3fb, 3),
    hull: rgb(0x121e2c, 2),
    trim: rgb(0x293d54, 2),
    carbon: rgb(0x16202d, 3),
    rubber: rgb(0x0a1018, 3),
    graphite: rgb(0x354858, 3),
    suit: rgb(0x182338, 3),
    inset: rgb(0x050a11, 0),
    metal: rgb(0x889dae, 4),
    bright: rgb(0xd0dfeb, 4),
    darkGlass: rgb(0x11283f, 8),
    visor: rgb(0x155579, 8),
    blue: rgb(0x5cdefa, 5),
    red: rgb(0xff3722, 5),
  };

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const length = (a) => Math.sqrt(dot(a, a));
  const unit = (a) => mul(a, 1 / (length(a) || 1));
  const mix = (a, b, t) => add(a, mul(sub(b, a), t));
  const power = (x, exponent) => Math.sign(x) * Math.pow(Math.abs(x), exponent);
  const TAU = Math.PI * 2;

  // A station describes an asymmetric oval [height, x radius, z radius,
  // centre z, centre x]. Shorter arcs make panels on the same tailored form.
  function oval([y, rx, rz, z = 0, x = 0], angle, shape = 1) {
    return [x + rx * power(Math.sin(angle), shape), y, z + rz * power(Math.cos(angle), shape)];
  }

  class Mesh {
    constructor() {
      this.vertices = [];
      this.indices = [];
    }

    vertex(p, color) {
      const index = this.vertices.length / 10;
      this.vertices.push(...p, 0, 0, 0, ...color);
      return index;
    }

    triangle(a, b, c, normal) {
      this.indices.push(a, b, c);
      for (const index of [a, b, c]) {
        const offset = index * 10 + 3;
        for (let k = 0; k < 3; k++) this.vertices[offset + k] += normal[k];
      }
    }

    // Adjacent cells share vertices for smooth highlights. End each grid at
    // an intentional crease. Winding can be set by an outward reference vector.
    grid(rows, color, outward, wrap = false) {
      const width = rows[0].length;
      const ids = rows.map((row) => row.map((p) => this.vertex(p, color)));
      const emit = (i, j, k, a, b, c) => {
        const normal = cross(sub(b, a), sub(c, a));
        if (dot(normal, normal) < 1e-19) return;
        if (outward && dot(normal, outward) < 0) {
          this.triangle(i, k, j, mul(normal, -1));
        } else {
          this.triangle(i, j, k, normal);
        }
      };
      for (let r = 1; r < rows.length; r++) {
        const prev = rows[r - 1],
          next = rows[r];
        const p = ids[r - 1],
          n = ids[r];
        for (let i = 0; i < width - (wrap ? 0 : 1); i++) {
          const j = (i + 1) % width;
          emit(p[i], p[j], n[i], prev[i], prev[j], next[i]);
          emit(n[i], p[j], n[j], next[i], prev[j], next[j]);
        }
      }
    }

    face(points, color, outward) {
      const ids = points.map((p) => this.vertex(p, color));
      for (let i = 2; i < points.length; i++) {
        const normal = cross(sub(points[i - 1], points[0]), sub(points[i], points[0]));
        if (dot(normal, normal) < 1e-19) continue;
        if (outward && dot(outward, normal) < 0) {
          this.triangle(ids[0], ids[i], ids[i - 1], mul(normal, -1));
        } else {
          this.triangle(ids[0], ids[i - 1], ids[i], normal);
        }
      }
    }

    // Flat hard-sided fittings, landing pads and hydrofoils.
    extrude(points, offset, top, edge = top) {
      const lifted = points.map((p) => add(p, offset));
      const center = mul(points.reduce(add), 1 / points.length);
      this.face(points, edge, mul(offset, -1));
      this.face(lifted, top, offset);
      for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        this.face(
          [points[i], points[j], lifted[j], lifted[i]],
          edge,
          sub(mix(points[i], points[j], 0.5), center),
        );
      }
    }

    skin(profile, color, sides = 14, shape = 1, caps = true) {
      const rows = profile.map((station) =>
        Array.from({ length: sides }, (_, i) => oval(station, (i * TAU) / sides, shape)),
      );
      this.grid(rows, color, null, true);
      if (caps) {
        this.face(rows[0], color, [0, -1, 0]);
        this.face(rows.at(-1), color, [0, 1, 0]);
      }
    }

    // Angles in radians from +Z. End angles can vary at each station.
    panel(profile, color, start, end, steps = 5, shape = 1) {
      this.grid(
        profile.map((station, i) => {
          const a = Array.isArray(start) ? start[i] : start;
          const b = Array.isArray(end) ? end[i] : end;
          return Array.from({ length: steps + 1 }, (_, j) =>
            oval(station, a + ((b - a) * j) / steps, shape),
          );
        }),
        color,
      );
    }

    blob([x, y, z], [rx, ry, rz], color, sides = 10, bands = 6) {
      const profile = [];
      for (let i = 0; i <= bands; i++) {
        const a = (i / bands - 0.5) * 3.03;
        profile.push([y + ry * Math.sin(a), rx * Math.cos(a), rz * Math.cos(a), z, x]);
      }
      this.skin(profile, color, sides);
    }

    tube(a, b, radius, color, sides = 8, endRadius = radius, caps = true) {
      const axis = unit(sub(b, a));
      const u = unit(cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      const v = cross(axis, u);
      const ring = (center, size) =>
        Array.from({ length: sides }, (_, i) => {
          const angle = (i * TAU) / sides;
          const dir = add(mul(u, Math.cos(angle)), mul(v, Math.sin(angle)));
          return add(center, mul(dir, size));
        });
      const lo = ring(a, radius),
        hi = ring(b, endRadius);
      this.grid([lo, hi], color, null, true);
      if (caps) {
        this.face(lo, color, mul(axis, -1));
        this.face(hi, color, axis);
      }
    }

    pipe(points, radius, color, sides = 6) {
      for (let i = 1; i < points.length; i++) {
        this.tube(points[i - 1], points[i], radius, color, sides);
      }
    }

    finish() {
      const data = this.vertices;
      for (let n = 3; n < data.length; n += 10) {
        const scale = 1 / Math.hypot(data[n], data[n + 1], data[n + 2]);
        data[n] *= scale;
        data[n + 1] *= scale;
        data[n + 2] *= scale;
      }
      return { vertices: new Float32Array(data), indices: new Uint32Array(this.indices) };
    }
  }

  globalThis.SeaRace.craftTools = {
    Mesh,
    // Both the actual lip and the water plume use the same projection.
    nozzleDepth: (level) => 0.094 + 0.035 * (level <= 5 ? level : 5 + (level - 5) * 0.1),
    palette,
    add,
    sub,
    mul,
    dot,
    cross,
    length,
    unit,
    mix,
    oval,
  };
})();
