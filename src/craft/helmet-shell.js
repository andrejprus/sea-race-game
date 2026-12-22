(() => {
  "use strict";
  const { palette: p } = SeaRace.craftTools;
  const tau = Math.PI * 2;
  const seq = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  // One ellipsoid controls the crown, all raised paint strips and the
  // recessed air intakes. The pinstripes stay tangent instead of vanishing
  // inside the helmet or floating over its silhouette.
  function cap(x, theta, extra = 0) {
    const c = Math.sqrt(Math.max(0.003, 1 - (x / 0.141) ** 2));
    return [
      x,
      0.19 + (0.112 + extra) * Math.sin(theta) * c,
      -0.005 + (0.162 + extra) * Math.cos(theta) * c,
    ];
  }
  function crest(m, x, width, paint, lift = 0) {
    const rows = seq(34, (u) => {
      const a = 0.031 + u * (Math.PI - 0.092);
      const H = 0.0019 + lift * Math.sin(Math.PI * u);
      const w = width * (0.65 + 0.35 * Math.sin(Math.PI * u));
      return seq(3, (t) => cap(x + (t * 2 - 1) * w, a, H));
    });
    m.grid(rows, paint);
    for (const k of [0, 3]) {
      const outside = rows.map((r) => r[k]);
      m.grid(
        [
          outside,
          outside.map(([x, y, z]) => [
            x,
            0.19 + (y - 0.19) * (0.982 - 8 * lift),
            -0.005 + (z + 0.005) * (0.987 - 7 * lift),
          ]),
        ],
        lift > 0.004 ? p.trim : paint,
        [k ? 1 : -1, 0, 0],
      );
    }
  }
  function shell(m, detail) {
    const n = detail ? 72 : 44;
    const ring = (fn) => Array.from({ length: n }, (_, i) => fn((i * tau) / n));
    const dome = seq(detail ? 16 : 10, (q) =>
      ring((a) => {
        const theta = q * 1.537;
        return [
          0.141 * Math.sin(a) * Math.cos(theta),
          0.19 + 0.112 * Math.sin(theta),
          -0.005 + 0.162 * Math.cos(a) * Math.cos(theta),
        ];
      }),
    );
    m.grid(dome, p.team, null, true);
    m.face(dome.at(-1), p.team, [0, 1, 0]);
    const skirt = (a, t, off = 0, h = 0) => {
      const c = Math.cos(a);
      const fall = 0.064 * ease((0.63 - c) / 0.79) + 0.064 * ease((-0.17 - c) / 0.826);
      const depth = 0.009 + fall;
      const taper = t * t * depth;
      const x = Math.sin(a) * (0.141 - 0.133 * taper + off);
      const z = -0.005 + c * (0.162 - 0.103 * taper + off);
      return [x, 0.19 - depth * t + h, z];
    };
    const lower = seq(detail ? 8 : 5, (q) => ring((a) => skirt(a, 1 - q)));
    m.grid(lower, p.team, null, true);
    const binding = [
      ring((a) => skirt(a, 1, -0.011, -0.014)),
      ring((a) => skirt(a, 1, -0.003, -0.012)),
      ring((a) => skirt(a, 1, 0.0005, -0.009)),
      ring((a) => skirt(a, 1, 0.001, -0.003)),
      ring((a) => skirt(a, 1, 0.0002, 0)),
      ring((a) => skirt(a, 1, -0.002, 0.002)),
    ];
    m.grid(binding, p.rubber, null, true);
    // Closed inner shell with a rounded foam edge around both temples.
    m.grid([ring((a) => skirt(a, 0, -0.013)), binding[0]], p.graphite, null, true);
    m.face(
      ring((a) => skirt(a, 0, -0.013)),
      p.carbon,
      [0, -1, 0],
    );
    for (const s of [-1, 1]) {
      const port = seq(12, (t) => {
        const angle = 0.14 + 0.712 * t,
          width = 0.011 + 0.004 * Math.sin(t * Math.PI) - 0.004 * t;
        const x = 0.067 + 0.009 * t;
        return seq(6, (q) => cap(s * (x + width * (q * 2 - 1)), angle, 0.0036));
      });
      m.grid(port, p.inset, [0, 0.64, 1]);
      for (const i of [0, 6])
        m.pipe(
          port.map((row) => row[i]),
          0.00195,
          p.trim,
          6,
        );
      for (let j = 2; j <= 10; j += 2) {
        const [a, b] = [port[j][0], port[j].at(-1)];
        m.tube(a, b, 0.00145, p.graphite, 6);
      }
      // Separate black cheek inserts follow the low swept rear rather than
      // intersecting the crown at a different radius.
      const rear = seq(9, (q) =>
        seq(16, (f) => skirt(s * (1.9 + 0.34 * q + f * (0.81 - 0.13 * q)), 0.93 - q * 0.81, 0.0016)),
      );
      m.grid(rear, p.hull, [s * 0.46, 0, -1]);
      const piping = seq(24, (f) => skirt(s * (1.13 + 1.93 * f), 0.99, 0.0015, 0.004));
      m.pipe(piping, 0.0015, p.trim, 5);
    }
    const tail = seq(16, (f) => skirt(2.816 + 0.65 * f, 0.577, 0.002));
    m.pipe(tail, 0.007, p.carbon, 8);
  }
  function trim(m, id, accent, detail) {
    const k = id - 10;
    const theme = SeaRace.wardrobe.series(id);
    if (!theme) return;
    const convert = (i) =>
      [1, 3, 5].map((j) => Number.parseInt(theme.palette[i].slice(j, j + 2), 16) / 255);
    const base = [...convert(1), 2],
      light = [...convert(3), 2],
      main = [...convert(0), 2];
    const count = detail ? 20 : 12;
    // Seven families of crests. The second generation adds rear diffusers.
    for (const s of [-1, 1]) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      const at = (d, h, w) => mirror([d, h, w]);
      const x = 0.075 + 0.0031 * (k % 7);
      const wing = seq(19, (t) =>
        seq(4, (q) => {
          const arc = 1.13 + 1.84 * t;
          return cap(
            s * (x + 0.021 * t + (0.01 + 0.006 * Math.cos(t * 2.35 + k)) * (2 * q - 1)),
            arc,
            0.004 + 0.0045 * (k % 3) * Math.sin(t * Math.PI),
          );
        }),
      );
      m.grid(wing, main, [s, 1, 0]);
      const line = wing.map((v) => v[4]);
      m.pipe(line, 0.00195, light, 5);
      const r = 0.023 + 0.0025 * (k % 5),
        z = -0.043 - 0.003 * (k % 4);
      const y = 0.142;
      m.tube(at(0.117, y, z), at(0.149, y, z), r + 0.004, base, count);
      m.tube(at(0.149, y, z), at(0.154, y, z), r, main, count, r - 0.004);
      m.tube(at(0.154, y, z), at(0.156, y, z), r * 0.62, base, count);
      for (let j = 0; j < 3 + (k % 4); j++) {
        const angle = (j * tau) / (3 + (k % 4));
        const point = (t) => at(0.157, y + Math.sin(angle) * r * t, z + Math.cos(angle) * r * t);
        m.tube(point(0.19), point(0.51), 0.00195, j % 2 ? light : accent, 6);
      }
      if (k >= 7)
        for (let j = 0; j < 2 + (k % 2); j++) {
          const x = 0.031 + j * 0.023;
          m.extrude(
            [
              [x, 0.157, -0.141],
              [x, 0.196, -0.151],
              [x, 0.201, -0.186],
              [x, 0.162, -0.177],
            ].map(mirror),
            [s * 0.006, 0, -0.003],
            base,
            main,
          );
        }
    }
    for (let i = 0; i < 2 + (k % 4); i++) {
      const u = (i - 1 - (k % 4) * 0.5) * 0.021;
      m.tube([u, 0.116, -0.161], [u + 0.015, 0.116, -0.161], 0.0029, accent, 6);
    }
  }
  SeaRace.craftTools.helmetSurface = { shell, crest, trim };
})();
