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
          const brow = bell((y - 0.145) / 0.011, (l - 0.044) / 0.029);
          const bridge = 0.0208 * bell((y - 0.098) / 0.033, l / 0.014);
          const tip = 0.0174 * bell((y - 0.083) / 0.0118, l / 0.0157);
          const wings = 0.0109 * bell((y - 0.077) / 0.0084, (l - 0.0143) / 0.0095);
          const septum = 0.0088 * bell((y - 0.071) / 0.0053, l / 0.0063);
          const lip =
            bell((y - 0.039 - (0.003 * l) / 0.037) / 0.005, l / 0.032) * 0.0063 +
            bell((y - 0.052 - (0.002 * l) / 0.037) / 0.0056, l / 0.031) * 0.0064;
          const chin = 0.003 * bell((y - 0.009) / 0.013, l / 0.026);
          const hollow = 0.0026 * bell((y - 0.049) / 0.012, (l - 0.041) / 0.009);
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
                0.0032 * brow -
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

  // A transported oval section gives swept hair and the rolled ear helix
  // soft edges. Material 27 uses along-strand coordinates, even when bent.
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
    const n = detail ? 20 : 12;
    m.blob(at([0.103, 0.084, 0.006]), [0.013, 0.032, 0.017], skin, n, detail ? 14 : 7);
    m.blob(at([0.113, 0.086, 0.005]), [0.0034, 0.018, 0.009], [0.67, 0.334, 0.244, 20], n, 7);
    lock(
      m,
      [
        [0.113, 0.069, 0.012],
        [0.114, 0.061, 0.002],
        [0.117, 0.076, -0.008],
        [0.119, 0.096, -0.012],
        [0.114, 0.112, -0.004],
        [0.109, 0.113, 0.013],
        [0.111, 0.098, 0.017],
      ].map(at),
      0.0042,
      skin,
      detail ? 27 : 16,
      7,
      0.95,
      0.73,
    );
    lock(
      m,
      [
        [0.115, 0.073, 0.005],
        [0.118, 0.085, -0.002],
        [0.115, 0.099, 0.004],
      ].map(at),
      0.0033,
      skin,
      11,
      6,
    );
    m.blob(at([0.109, 0.063, 0.008]), [0.007, 0.009, 0.008], skin, 10, 7);
    m.blob(at([0.115, 0.062, 0.007]), [0.0029, 0.0034, 0.0034], p.bright, 9, 5);
  }
  function strap(m, at, side) {
    const guide = [
      [0.118, 0.166, 0.049],
      [0.112, 0.119, 0.052],
      [0.106, 0.084, 0.053],
      [0.098, 0.057, 0.058],
      [0.087, 0.039, 0.065],
      [0.071, 0.019, 0.079],
      [0.054, 0.003, 0.088],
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
    m.tube(at([0.09, 0.061, 0.059]), at([0.11, 0.061, 0.059]), 0.012, p.trim, 16);
    m.tube(at([0.11, 0.061, 0.059]), at([0.112, 0.061, 0.059]), 0.006, p.metal, 12);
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
          [0.134 + 0.015 * t, 0.091 - 0.018 * t, 0.004],
          [0.147 + 0.009 * Math.sin(j), 0.099 - 0.033 * t, -0.044],
          [0.139 + 0.021 * t, 0.115 - 0.04 * t, -0.087],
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
    m.blob([0, 0.068, -0.076], [0.084, 0.057, 0.06], [0.218, 0.069, 0.033, 3], 18, 8);
    m.blob([0, 0.029, -0.107], [0.051, 0.031, 0.033], [0.37, 0.108, 0.038, 3], 17, 7);
    for (const s of [-1, 1]) {
      const at = ([x, y, z]) => [s * x, y, z];
      ear(m, at, detail);
      hair(m, at, s, detail);
      strap(m, at, s);
    }
  };
})();
