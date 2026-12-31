(() => {
  "use strict";
  const tools = SeaRace.craftTools;
  const { unit, sub, mul, add, cross, dot, palette: p } = tools;
  const tau = Math.PI * 2;
  const saturate = (x) => Math.min(1, Math.max(0, x));
  const smooth = (x) => {
    const t = saturate(x);
    return t * t * (3 - 2 * t);
  };
  const bell = (a, b) => Math.exp(-a * a - b * b);
  const angles = (n, f) => Array.from({ length: n }, (_, i) => f((i * tau) / n));
  const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const skin = [0.857, 0.606, 0.488, 20];
  // Non-uniform cubic interpolation preserves the short landmarks around
  // the lower lip and nose without rounding off the entire face profile.
  function sample(points, t) {
    const i = Math.min(points.length - 2, Math.floor(t));
    const a = points[Math.max(0, i - 1)],
      b = points[i],
      c = points[i + 1],
      d = points[Math.min(points.length - 1, i + 2)];
    const u = t - i;
    return b.map((q, k) => {
      const l = (c[k] - a[k]) * 0.5,
        r = (d[k] - q) * 0.5;
      return q + u * (l + u * (3 * (c[k] - q) - 2 * l - r + u * (2 * (q - c[k]) + l + r)));
    });
  }

  // Sagittal landmarks in metres. Chin, lower lip, Cupid's bow, columella,
  // tip, bridge, eyes and brow each align with the portrait albedo.
  // Height / half width / occiput / facial plane / UV ordinate.
  const shape = [
    [-0.014, 0.018, 0.024, 0.111, 0.973],
    [-0.01, 0.032, 0.004, 0.123, 0.958],
    [-0.003, 0.045, -0.012, 0.133, 0.933],
    [0.006, 0.056, -0.029, 0.138, 0.903],
    [0.015, 0.063, -0.042, 0.139, 0.868],
    [0.024, 0.069, -0.051, 0.136, 0.836],
    [0.032, 0.073, -0.058, 0.136, 0.808],
    [0.039, 0.077, -0.063, 0.138, 0.779],
    [0.046, 0.081, -0.069, 0.138, 0.752],
    [0.051, 0.083, -0.073, 0.139, 0.732],
    [0.06, 0.087, -0.077, 0.137, 0.694],
    [0.068, 0.091, -0.08, 0.136, 0.664],
    [0.074, 0.093, -0.082, 0.135, 0.643],
    [0.081, 0.096, -0.086, 0.135, 0.624],
    [0.09, 0.098, -0.089, 0.135, 0.594],
    [0.104, 0.101, -0.093, 0.134, 0.527],
    [0.116, 0.102, -0.095, 0.132, 0.468],
    [0.124, 0.103, -0.097, 0.132, 0.435],
    [0.136, 0.104, -0.098, 0.134, 0.389],
    [0.148, 0.105, -0.099, 0.137, 0.343],
    [0.164, 0.105, -0.095, 0.139, 0.278],
    [0.184, 0.104, -0.084, 0.135, 0.206],
    [0.21, 0.1, -0.068, 0.122, 0.123],
    [0.239, 0.073, -0.049, 0.093, 0.052],
  ];
  function face(m, detail) {
    const n = detail ? 96 : 62;
    const meridians = angles(n, (t) => t - 0.765 * Math.sin(t));
    const lines = line((shape.length - 1) * (detail ? 3 : 2), (q) =>
      sample(shape, q * (shape.length - 1)),
    );
    const rows = [],
      uv = [];
    for (const [y, w, back, front, v] of lines) {
      const center = (front + back) * 0.5;
      rows.push(
        meridians.map((a) => {
          const u = Math.cos(a),
            x = w * Math.sin(a),
            l = Math.abs(x);
          const mask = smooth(u * 3.1);
          const cheek = bell((y - 0.094) / 0.026, (l - 0.055) / 0.029);
          const socket = bell((y - 0.126) / 0.018, (l - 0.046) / 0.026);
          const eye = bell((y - 0.123) / 0.009, (l - 0.046) / 0.016);
          // The inner brow sits lower than the arch in a racing stance.
          const brow = bell((y - .135 - .185 * l) / .011, (l - .041) / .029);
          const furrow = .00131 * bell((y - .146) / .016, l / .0057);
          const bridge = 0.0192 * bell((y - 0.1) / 0.036, l / 0.0146);
          const tip = 0.0157 * bell((y - 0.083) / 0.013, l / 0.0168);
          const wings = 0.0109 * bell((y - 0.077) / 0.0084, (l - 0.0143) / 0.0095);
          const septum = 0.0088 * bell((y - 0.071) / 0.0053, l / 0.0063);
          // Closed lips, with a shallow groove where the two surfaces meet.
          const seam = .044 - .0014 * (l / .036) ** 2;
          const lip =
            bell((y - seam + .0061) / .0054, l / .028) * .0067 +
            bell((y - seam - .0068) / .0056, l / .029) * .0062 -
            bell((y - seam) / .0023, l / .034) * .0016;
          const chin = 0.002 * bell((y - 0.009) / 0.013, l / 0.026);
          const hollow = .0012 * bell((y - seam) / .009, (l - .036) / .007);
          const z =
            center +
            (front - center) * u * (1 + 0.18 * (1 - u * u)) +
            mask *
              (bridge +
                tip +
                wings +
                septum +
                lip +
                chin +
                0.0072 * cheek -
                0.0057 * socket +
                0.0042 * eye +
                .0041 * brow -
                furrow -
                hollow);
          const slope = smooth((0.074 - y) / 0.085) * (1 - smooth((u - 0.14) / 0.63));
          const height = y + 0.027 * slope - 0.0026 * cheek * mask;
          const weight =
            smooth((u - 0.12) / 0.39) * smooth((0.105 - l) / 0.021) * smooth((y + 0.015) / 0.01);
          // Slightly compress the side projection towards the hairline, so
          // the temple stays free of stretched eyebrows and background pixels.
          uv.push([
            0.505 + Math.max(-0.304, Math.min(0.302, x * (3.25 - 0.125 * smooth((l - 0.058) / 0.032)))),
            v,
            weight,
          ]);
          return [x, height, z];
        }),
      );
    }
    const first = m.vertices.length;
    m.grid(rows, [0, 0, 0, 17], null, true);
    for (let j = 0; j < uv.length; j++) {
      const off = first + j * 10 + 6;
      for (let k = 0; k < 3; k++) m.vertices[off + k] = uv[j][k];
    }
    m.face(rows[0], skin, [0, -1, 0]);
    m.face(rows.at(-1), skin, [0, 1, 0]);
  }

  // The head and the neck rotate in different frames. Keep a small, shared
  // height field of the underside of the actual jaw, sampled every 2 mm in
  // the head frame. It only supplies contact normals and skin colour.
  const width = 56, height = 124, rear = 52;
  let jaw;
  function jawField() {
    if (jaw) return jaw;
    const m = new tools.Mesh();
    face(m, true);
    const { vertices: v, indices: f } = m.finish();
    const data = new Float32Array(width * height * 5);
    for (let k = 0; k < data.length; k += 5) data[k] = 1;
    for (let i = 0; i < f.length; i += 3) {
      const a = 10 * f[i], b = 10 * f[i + 1], c = 10 * f[i + 2];
      if (v[a + 9] !== 17 || v[a + 1] > 0.121) continue;
      const x = 500 * v[a], z = rear + 500 * v[a + 2];
      const u = 500 * v[b] - x, w = rear + 500 * v[b + 2] - z;
      const r = 500 * v[c] - x, s = rear + 500 * v[c + 2] - z;
      const area = u * s - w * r;
      if (area < 1e-8) continue;
      const x0 = Math.max(0, Math.ceil(x + Math.min(u, r, 0)));
      const x1 = Math.min(width - 1, Math.floor(x + Math.max(u, r, 0)));
      const z0 = Math.max(0, Math.ceil(z + Math.min(w, s, 0)));
      const z1 = Math.min(height - 1, Math.floor(z + Math.max(w, s, 0)));
      for (let j = z0; j <= z1; j++) for (let h = x0; h <= x1; h++) {
        const t = ((h - x) * s - (j - z) * r) / area;
        const q = ((j - z) * u - (h - x) * w) / area;
        if (t < -1e-6 || q < -1e-6 || t + q > 1.000001) continue;
        const k = (j * width + h) * 5;
        const at = (l) => v[a + l] * (1 - t - q) + t * v[b + l] + q * v[c + l];
        const y = at(1);
        if (data[k] <= y) continue;
        data[k] = y;
        data[k + 1] = at(3);
        data[k + 2] = at(4);
        data[k + 3] = at(5);
        data[k + 4] = 1 - 0.117 * smooth((at(7) - 0.54) / 0.37);
      }
    }
    return jaw = data;
  }

  class Neck {
    constructor(mesh) {
      const v = mesh.vertices, indices = [], bind = [];
      for (let i = 0; i < v.length; i += 10) {
        if (v[i + 9] !== 20 || v[i + 1] < 0.564 || v[i + 1] > 0.672) continue;
        indices.push(i);
        for (let k = 3; k < 9; k++) bind.push(v[i + k]);
      }
      this.mesh = mesh;
      this.indices = new Uint32Array(indices);
      this.bind = new Float32Array(bind);
      this.data = jawField();
      this.frame = new Float64Array(12);
      this.sample = new Float64Array(5);
    }

    update(body, head) {
      const { indices, bind, data, frame: m, sample: p } = this;
      const v = this.mesh.vertices;
      for (let i = 0; i < 3; i++) {
        const k = 4 * i;
        for (let j = 0; j < 4; j++) {
          const a = j * 4;
          m[3 * j + i] = head[k] * (body[a] - (j === 3 ? head[12] : 0)) +
            head[k + 1] * (body[a + 1] - (j === 3 ? head[13] : 0)) +
            head[k + 2] * (body[a + 2] - (j === 3 ? head[14] : 0));
        }
      }
      for (let i = 0; i < indices.length; i++) {
        const k = indices[i], j = 6 * i;
        for (let l = 0; l < 6; l++) v[k + 3 + l] = bind[j + l];
        const x = v[k], y = v[k + 1], z = v[k + 2];
        const q = m[0] * x + m[3] * y + m[6] * z + m[9];
        const h = m[1] * x + m[4] * y + m[7] * z + m[10];
        const r = m[2] * x + m[5] * y + m[8] * z + m[11];
        const u = 500 * Math.abs(q), w = rear + 500 * r;
        if (w < 0 || w >= height - 1 || u >= width - 1) continue;
        const a = Math.floor(u), b = Math.floor(w), left = u - a, top = w - b;
        const lo = 5 * (a + b * width), hi = lo + 5 * width;
        if (data[lo] > 0.2 || data[hi] > 0.2 || data[lo + 5] > 0.2 || data[hi + 5] > 0.2) continue;
        for (let l = 0; l < 5; l++) {
          const back = data[lo + l] * (1 - left) + data[lo + 5 + l] * left;
          const front = data[hi + l] * (1 - left) + data[hi + 5 + l] * left;
          p[l] = back * (1 - top) + front * top;
        }
        const gap = Math.abs(h - p[0]) * Math.max(0.39, -p[2]);
        if (gap > 0.026) continue;
        if (q < 0) p[1] *= -1;
        const nx = m[0] * p[1] + m[1] * p[2] + m[2] * p[3];
        const ny = m[3] * p[1] + m[4] * p[2] + m[5] * p[3];
        const nz = m[6] * p[1] + m[7] * p[2] + m[8] * p[3];
        const alignment = nx * bind[j] + ny * bind[j + 1] + nz * bind[j + 2];
        const weight = (1 - smooth(gap / 0.026)) * smooth((y - 0.565) / 0.028) *
          smooth((0.671 - y) / 0.016) * smooth((r + 0.079) / 0.03);
        // Keep a crease underneath the chin. Never turn the surface normal
        // through a tangent plane at the back of the jaw.
        const t = weight * smooth((alignment + 0.28) / 0.62);
        const X = bind[j] * (1 - t) + nx * t;
        const Y = bind[j + 1] * (1 - t) + ny * t;
        const Z = bind[j + 2] * (1 - t) + nz * t;
        const inv = 1 / Math.sqrt(X * X + Y * Y + Z * Z);
        v[k + 3] = X * inv;
        v[k + 4] = Y * inv;
        v[k + 5] = Z * inv;
        // Match the jaw pigment after the skin material's base tint.
        const tone = p[4] * weight;
        v[k + 6] = bind[j + 3] * (1 - weight) + 0.89 * tone;
        v[k + 7] = bind[j + 4] * (1 - weight) + 0.611 * tone;
        v[k + 8] = bind[j + 5] * (1 - weight) + 0.472 * tone;
      }
    }
  }
  tools.Neck = Neck;

  // A transported oval section keeps along-strand coordinates even on
  // locks that sweep around the edge of the helmet.
  function lock(m, guide, radius, color, segments, sides, section = 1, taper = 0.14) {
    const points = line(segments, (t) => sample(guide, t * (guide.length - 1)));
    let a;
    const rings = points.map((q, i) => {
      const t = i / segments;
      const tangent = unit(sub(points[Math.min(i + 1, segments)], points[Math.max(0, i - 1)]));
      const ref =
        a && Math.abs(dot(a, tangent)) < 0.96 ? a : Math.abs(tangent[0]) < 0.98 ? [1, 0, 0] : [0, 1, 0];
      const b = unit(cross(tangent, ref));
      a = cross(b, tangent);
      const r = radius * (1 - (1 - taper) * smooth((t - 0.49) / 0.51));
      return angles(sides, (u) =>
        add(q, add(mul(a, r * Math.cos(u)), mul(b, r * section * Math.sin(u)))),
      );
    });
    const first = m.vertices.length;
    m.grid(rings, color, null, true);
    if (color[3] !== 27) return;
    for (let j = 0; j <= segments; j++)
      for (let k = 0; k < sides; k++) {
        const off = first + (j * sides + k) * 10;
        m.vertices[off + 6] =
          0.49 + 0.42 * Math.cos((k * tau) / sides + 0.24 * Math.sin((j / segments) * 3.25));
        m.vertices[off + 7] = j / segments;
      }
  }
  function ear(m, at, detail) {
    // Roll the outer rim, inner ridge, concha and soft lobe out of the
    // same surface. h is the height, w runs towards the face, u points out.
    const side = at([1, 0, 0])[0];
    const occlusion = [];
    const rows = line(detail ? 32 : 20, (t) => {
      const latitude = (t - 0.5) * 3.08;
      const h = Math.sin(latitude), radius = Math.cos(latitude);
      const lobe = smooth((-h - 0.46) / 0.42);
      return angles(detail ? 40 : 24, (angle) => {
        const w = radius * Math.cos(angle), u = side * radius * Math.sin(angle);
        const outer = smooth(u / 0.35);
        const rim = bell((u - 0.52) / 0.215, 0) * (1 - lobe);
        const concha = bell((w - 0.09) / 0.45, (h + 0.09) / 0.39);
        const groove = bell((u - 0.72) / 0.11, 0) * (1 - lobe);
        const fold = bell((w + 0.31 - 0.68 * h * h) / 0.18, h / 0.56);
        const tragus = bell((w - 0.53) / 0.22, (h + 0.15) / 0.16);
        const relief = 0.0058 * rim + 0.0031 * fold + 0.0038 * tragus -
          0.0071 * concha - 0.0016 * groove;
        const x = 0.102 - 0.0025 * w + 0.0126 * u + 0.0026 * lobe + outer * relief;
        const z = 0.005 - 0.0045 * h + 0.018 * (1 + 0.136 * h - 0.123 * lobe) * w;
        occlusion.push(outer * (0.34 * concha + 0.125 * groove + 0.064 * smooth(h)));
        return at([x, 0.0845 + 0.0313 * h, z]);
      });
    });
    const first = m.vertices.length;
    m.grid(rows, skin, null, true);
    for (let j = 0; j < occlusion.length; j++) {
      const i = first + 10 * j + 6, d = occlusion[j];
      m.vertices[i] *= 1 - 0.61 * d;
      m.vertices[i + 1] *= 0.965 - d;
      m.vertices[i + 2] *= 0.958 - 1.15 * d;
    }
    m.face(rows[0], skin, [0, -1, 0]);
    m.face(rows.at(-1), skin, [0, 1, 0]);
    m.blob(at([0.113, 0.062, 0.008]), [0.0029, 0.0034, 0.0034], p.bright, 12, 8);
  }
  // Sweep the short locks under the rim towards the base of the braid.
  function nape(m, center, size, tint, detail) {
    const first = m.vertices.length;
    m.blob(center, size, [0, 0, tint, 27], detail ? 34 : 18, detail ? 19 : 10);
    for (let i = first; i < m.vertices.length; i += 10) {
      const x = m.vertices[i] / size[0], y = (m.vertices[i + 1] - center[1]) / size[1];
      m.vertices[i + 6] = 0.5 + 0.43 * x * (1 - 0.14 * y);
      m.vertices[i + 7] = 0.5 - 0.46 * y;
    }
  }
  function strap(m, at, side) {
    const guide = [
      [0.116, 0.17, 0.049],
      [0.107, 0.119, 0.052],
      [0.1, 0.084, 0.053],
      [0.087, 0.057, 0.058],
      [0.077, 0.039, 0.065],
      [0.062, 0.019, 0.079],
      [0.049, 0.003, 0.088],
      [0.036, -0.007, 0.093],
      [0, -0.015, 0.094],
    ].map(at);
    const count = (guide.length - 1) * 3;
    const rows = line(count, (t) => {
      const position = sample(guide, t * (guide.length - 1));
      const width = 0.012 + 0.003 * Math.sin(t * Math.PI);
      return [add(position, [0, 0, -width]), add(position, [0, 0, width])];
    });
    m.grid(rows, p.rubber, [side, -0.68, 0.37]);
    for (const k of [0, 1])
      m.pipe(
        rows.map((r) => r[k]),
        0.00135,
        p.graphite,
        5,
      );
    m.tube(at([0.083, 0.061, 0.059]), at([0.096, 0.061, 0.059]), 0.012, p.trim, 16);
    m.tube(at([0.096, 0.061, 0.059]), at([0.097, 0.061, 0.059]), 0.006, p.metal, 12);
  }
  function hair(m, at, s, detail) {
    const rows = detail ? 20 : 12;
    const strand = (guide, r, colour = 1, thin = 0.27) =>
      lock(m, guide.map(at), r, [0.5, 0, colour, 27], rows, detail ? 8 : 6, 0.72, thin);
    // Fan out from the side part, tuck behind the ear, gather at the nape.
    for (let j = 0; j < 5; j++) {
      const q = j / 4;
      strand(
        [
          [0.086, 0.183, 0.09 - 0.028 * q],
          [0.101, 0.15, 0.074 - 0.038 * q],
          [0.108, 0.129, 0.054 - 0.029 * q],
          [0.111, 0.124, 0.023 - 0.041 * q],
          [0.109, 0.099, -0.029 - 0.024 * q],
          [0.095, 0.061, -0.055 - 0.028 * q],
          [0.062, 0.039, -0.102 - 0.011 * q],
          [0.021, 0.028, -0.126],
        ],
        0.009,
        0.72 + 0.18 * Math.cos(j * 2.7),
        0.38,
      );
    }
    for (let j = 0; j < (detail ? 13 : 7); j++) {
      const f = j / 13,
        l = 0.0022 * Math.sin(j * 3.9);
      strand(
        [
          [0.102, 0.154, 0.038 - 0.016 * f],
          [0.117, 0.131, 0.026 - 0.025 * f],
          [0.12, 0.105, -0.021 - 0.028 * f],
          [0.102, 0.069 + l, -0.068 - 0.017 * f],
          [0.081, 0.039 - 0.012 * f, -0.101],
          [0.037, 0.025 - 0.01 * f, -0.126],
          [0.007, 0.022, -0.131],
        ],
        0.0024 + 0.001 * (j % 3),
        0.73 + 0.214 * Math.cos(j),
        0.13,
      );
    }
    // Soft loose tendrils in front of the ear, flowing behind the jaw strap.
    for (let j = 0; j < (detail ? 9 : 5); j++) {
      const f = j / 9;
      const y = 0.055 + 0.052 * f + 0.004 * Math.sin(5.2 * j + s);
      strand(
        [
          [0.085, 0.177, 0.094 - 0.019 * f],
          [0.099, 0.147, 0.079 - 0.007 * f],
          [0.102 + 0.005 * f, 0.126, 0.069 - 0.013 * f],
          [0.108 + 0.003 * f, 0.108, 0.053 - 0.016 * f],
          [0.106 + 0.006 * f, y + 0.011, 0.041 + 0.003 * Math.cos(j)],
          [0.099 + 0.008 * f, y, 0.04 - 0.02 * f],
        ],
        0.0022 + 0.0014 * Math.sin(j * 2.32) ** 2,
        0.66 + 0.17 * (j % 3),
        0.025,
      );
    }
    for (let j = 0; j < (detail ? 7 : 3); j++) {
      const t = j / 7;
      strand(
        [
          [0.093, 0.168, 0.085],
          [0.11, 0.141, 0.073],
          [0.123 + 0.003 * Math.cos(j), 0.113, 0.048],
          [0.121 + 0.007 * t, 0.114 - 0.013 * t, 0.004],
          [0.129 + 0.008 * Math.sin(j), 0.107 - 0.024 * t, -0.044],
          [0.115 + 0.013 * t, 0.118 - 0.035 * t, -0.087],
        ],
        0.00074 + 0.00012 * (j % 2),
        0.86 + 0.06 * (j % 3),
        0.081,
      );
      strand(
        [
          [0.099, 0.067, -0.067],
          [0.082, 0.036, -0.102],
          [0.056 + t * 0.013, 0.023 - 0.017 * t, -0.126],
          [0.025, 0.036 - 0.03 * t, -0.145],
          [0.01, 0.017 - 0.026 * t, -0.154],
        ],
        0.0021,
        0.74 + 0.16 * (j % 2),
        0.07,
      );
    }
  }

  tools.athleteHead = (m, detail = true) => {
    face(m, detail);
    nape(m, [0, 0.068, -0.076], [0.084, 0.057, 0.06], 0.66, detail);
    nape(m, [0, 0.029, -0.107], [0.051, 0.031, 0.033], 0.78, detail);
    for (const s of [-1, 1]) {
      const at = ([x, y, z]) => [s * x, y, z];
      ear(m, at, detail);
      hair(m, at, s, detail);
      strap(m, at, s);
    }
  };
})();
