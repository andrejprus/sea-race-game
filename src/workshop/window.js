(() => {
  "use strict";
  const tools = SeaRace.workshopTools;
  const { Fixture, frame, rgb, color: c, front, up, TAU } = tools;
  const paint = (hex) => rgb(hex, 23);
  const chalk = paint(0xfff4dd),
    blue = paint(0x144e70),
    coral = paint(0xe55027),
    glass = paint(0x114159),
    rail = paint(0x87a9ac),
    slate = paint(0x394d60);
  const sides = [-1, 1];
  function port(m) {
    // Recessed pane, compression seals, weep vents and two lever locks.
    for (const s of sides) {
      const x = s * 2.535;
      m.block(x, 1.882, 0.021, 0.18, 2.526, 0.437, c.steel, c.trim);
      m.block(x - s * 0.091, 1.881, 0.033, 0.026, 2.39, 0.25, c.black);
      m.block(x + s * 0.018, 1.882, 0.244, 0.092, 2.44, 0.038, c.iron);
      for (const y of [0.89, 1.791, 2.914])
        m.tube([x + s * 0.018, y, 0.258], [x + s * 0.018, y, 0.272], 0.021, c.chrome, 8);
      m.block(s * 1.243, 1.885, 0.086, 0.084, 2.332, 0.188, c.zinc, c.trim);
      m.block(s * 1.243, 1.885, 0.19, 0.04, 2.332, 0.024, c.iron);
      for (const t of sides) m.block(s * 1.243 + t * 0.045, 1.885, 0.025, 0.014, 2.306, 0.22, c.black);
      m.block(s * 1.243, 1.476, 0.217, 0.078, 0.217, 0.048, c.chrome);
      m.block(s * 1.243, 1.513, 0.265, 0.042, 0.093, 0.092, c.trim);
      m.beam([s * 1.243, 1.514, 0.308], [s * 1.314, 1.375, 0.308], 0.042, 0.039, c.zinc);
      m.block(s * 1.31, 1.381, 0.31, 0.043, 0.039, 0.043, c.orange);
      m.beam([s * 2.381, 0.32, 0.086], [s * 2.381, 0.696, 0.529], 0.083, 0.076, c.iron);
    }
    for (const y of [0.714, 3.027]) {
      m.block(0, y, -0.023, 5.121, 0.158, 0.475, c.steel, c.trim);
      m.block(0, y, 0.221, 5.142, 0.048, 0.045, c.iron);
    }
    m.block(0, 0.691, 0.302, 5.371, 0.077, 0.645, c.zinc, c.trim);
    m.block(0, 0.685, 0.628, 5.37, 0.057, 0.024, c.chrome);
    m.panel(0, 0.654, 0.601, 4.87, 0.022, c.data);
    m.block(0, 2.834, 0.033, 4.974, 0.045, 0.099, c.zinc);
    m.block(0, 2.853, 0.05, 4.915, 0.016, 0.079, c.chrome);
    for (let i = -3; i <= 3; i++) m.panel(0.59 * i, 0.735, 0.218, 0.153, 0.022, c.black);
    for (const x of [-1.83, -0.057, 1.87]) {
      m.panel(x, 2.908, 0.045, 0.576, 0.01, c.chrome);
      m.panel(x - 0.241, 2.867, 0.049, 0.097, 0.012, c.stencil);
    }
    // A small port authority sticker in the lower right corner.
    m.casing(2.139, 0.961, 0.086, 0.37, 0.15, 0.02, 0.018, c.trim);
    m.panel(2.014, 0.96, 0.101, 0.056, 0.099, c.ice);
    for (let j = 0; j < 3; j++)
      m.panel(2.165 - 0.017 * j, 0.998 - 0.038 * j, 0.102, 0.198 - 0.034 * j, 0.011, c.chrome);
  }
  function horizon(m) {
    // A half-cylinder is still behind every oblique view through the pane.
    const sky = [0xf8e5bb, 0xffedc8, 0xbce7ed, 0x93d4e5, 0x65b3df, 0x4288d0, 0x245eac, 0x1d4e90];
    const heights = [-5, 1.5, 4.3, 9, 16, 24, 39, 68, 226];
    const n = 40;
    const edge = (i, h) => [
      169 * Math.sin((i * Math.PI) / n),
      h,
      -9.51 - 169 * Math.cos((i * Math.PI) / n),
    ];
    for (let i = -20; i < 20; i++) {
      for (let j = 0; j < sky.length; j++) {
        m.face(
          [
            edge(i, heights[j]),
            edge(i + 1, heights[j]),
            edge(i + 1, heights[j + 1]),
            edge(i, heights[j + 1]),
          ],
          rgb(sky[j], 24),
        );
      }
    }
    // The sea is below the sill. Extra geometric highlights survive on CPU.
    for (let k = 0; k < 16; k++) {
      const z = -9.65 - k * 11;
      for (let i = -8; i < 8; i++) {
        m.plate(
          (i + 0.5) * 22,
          0.17,
          z - 5.5,
          22,
          11,
          rgb(k === 0 ? 0x13b1b8 : k === 1 ? 0x1098a9 : k < 4 ? 0x06839b : 0x177196, 25),
        );
      }
    }
    for (let i = 0; i < 241; i++) {
      const x = Math.sin(9.71 * i) * 27,
        z = -11.2 - ((i * 3.747) % 32);
      m.plate(
        x,
        0.18,
        z,
        0.13 + 0.87 * Math.sin(i * 12.3) ** 2,
        0.048 + (i % 5) * 0.021,
        rgb(i % 7 ? 0x62c5cd : 0xffe6be, 25),
      );
    }
    for (let i = 0; i < 3; i++) {
      const z = -94 + i * 16;
      const cliff = (j, k) => {
        const x = (j - 47) * 2.1;
        const y =
          3.8 +
          1.6 * Math.sin(x * 0.31 + i * 12) +
          0.925 * Math.cos(x * 1.031 + i * 4) +
          0.746 * Math.sin(x * 2.41 + i);
        const ridge =
          y +
          (3.8 + i * 1.3) * (1 + Math.cos(0.16 * x - 1.6 * i)) * 0.5 +
          Math.min(7, Math.abs(x) * 0.255);
        return [x, 0.03 + (1 - k) * ridge * (1 - 0.28 * i), z + Math.cos(x * 0.318 + i) * 3.3 + k * 3];
      };
      for (let j = 0; j < 94; j++) {
        const hue = [0x88afc6, 0x5589a1, 0x397384][i];
        m.face([cliff(j, 1), cliff(j + 1, 1), cliff(j + 1, 0), cliff(j, 0)], paint(hue), front);
      }
    }
  }
  function beacon(m) {
    m.block(0, 0.51, 0, 6.45, 0.787, 3.34, slate);
    m.block(0, 0.95, 0, 6.57, 0.196, 3.514, rail);
    m.block(0, 0.957, 1.774, 6.525, 0.076, 0.123, blue);
    for (let i = -5; i <= 5; i++) {
      m.block(i * 0.569, 0.739, 1.754, 0.185, 0.553, 0.172, blue);
      m.rim(i * 0.569, 0.663, 1.903, 0.254, 0.142, slate, 10);
    }
    for (const [a, b, ra, rb, color] of [
      [1, 1.34, 1.66, 1.58, slate],
      [1.34, 2.45, 1.23, 1.08, chalk],
      [2.45, 3.69, 1.08, 0.96, coral],
      [3.69, 5.33, 0.96, 0.84, chalk],
      [5.33, 6.44, 0.84, 0.69, coral],
      [6.44, 6.933, 0.69, 0.66, chalk],
      [6.935, 7.19, 0.735, 1.14, blue],
      [7.19, 7.3, 1.193, 1.193, chalk],
      [7.28, 7.54, 0.793, 0.731, blue],
      [7.54, 8.52, 0.727, 0.727, glass],
      [8.52, 8.661, 0.9, 0.911, coral],
      [8.65, 9.245, 0.931, 0.094, coral],
      [9.18, 9.833, 0.054, 0.041, slate],
    ]) {
      m.tube([0, a, 0], [0, b, 0], ra, color, 18, rb);
    }
    m.tube([0, 8.021, 0.705], [0, 8.021, 0.75], 0.182, rgb(0xffec9e, 5), 10);
    m.panel(0, 1.86, 1.223, 0.58, 1.007, glass);
    for (let j = 0; j < 3; j++) m.panel(0, 3 + j * 1.49, 1.067 - j * 0.148, 0.31, 0.451, glass);
    for (let j = 0; j < 12; j++) {
      const a = (j * TAU) / 12;
      const pole = (t, y, r) => [Math.sin(t) * r, y, Math.cos(t) * r];
      m.tube(pole(a, 7.29, 1.121), pole(a, 7.812, 1.121), 0.022, blue, 5);
      m.tube(pole(a, 7.811, 1.121), pole(a + TAU / 12, 7.811, 1.121), 0.026, blue, 5);
      m.tube(pole(a, 7.478, 0.729), pole(a, 8.54, 0.729), 0.038, chalk, 5);
    }
    for (let i = 0; i < 5; i++) {
      const y = 1.374 + i * 1.058;
      const r = 1.233 - 0.108 * (y - 1.374);
      m.tube([0, y, 0], [0, y + 0.031, 0], r + 0.013, rail, 22, r + 0.011);
    }
    for (const s of sides) {
      m.block(-2.136 + s * 0.377, 1.797, 0.922, 0.067, 0.732, 0.054, blue);
      m.block(s * 0.349, 1.862, 1.226, 0.07, 1.014, 0.125, rail);
      m.block(-2.134, 1.801 + 0.32 * s, 0.922, 0.821, 0.084, 0.063, blue);
    }
    m.block(-2.01, 1.755, 0, 1.81, 1.48, 1.768, chalk);
    m.block(-2.01, 2.536, 0, 2.014, 0.251, 1.988, coral);
    m.panel(-2.135, 1.795, 0.91, 0.693, 0.62, glass);
    m.panel(-2.135, 1.795, 0.935, 0.035, 0.61, chalk);
    m.panel(-2.135, 1.81, 0.936, 0.697, 0.029, chalk);
    m.block(-2.628, 2.86, -0.481, 0.299, 0.566, 0.274, slate);
    m.block(-2.628, 3.151, -0.481, 0.375, 0.104, 0.364, chalk);
    for (let k = 0; k < 4; k++) {
      m.block(1.51, 1.049 + 0.086 * k, 1.689 - k * 0.229, 0.846, 0.103, 0.313, rail);
      m.block(1.51, 1.104 + 0.086 * k, 1.826 - k * 0.229, 0.867, 0.033, 0.062, chalk);
    }
  }
  function palm(m, x, y, z, h) {
    const trunk = paint(0x845d49);
    const p = [x + h * 0.078, y + h, z - 0.19];
    m.tube([x, y, z], p, 0.181, trunk, 7, 0.087);
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4,
        r = h * (0.25 + 0.079 * Math.cos(j));
      const leaf = (f, d) => [
        p[0] + Math.sin(a) * r * f + Math.cos(a) * d,
        p[1] +
          h * (0.143 * Math.sin(f * 3.81) - 0.049 * f + 0.063 * Math.cos(j) * f) -
          Math.abs(d) * 0.54,
        p[2] + Math.cos(a) * r * f - Math.sin(a) * d,
      ];
      const rows = [0.04, 0.23, 0.5, 0.75, 0.99].map((u) => {
        const w = Math.sin(u * Math.PI) * 0.148;
        return [leaf(u, -w), leaf(u, 0), leaf(u, w)];
      });
      m.grid(rows, paint([0x30776b, 0x63a05d, 0x175e5a][j % 3]), up);
    }
  }
  function town(m) {
    // Terraces, villas and a stone quay follow the point of the island.
    for (let i = 0; i < 17; i++) {
      const x = 6 + i * 2.36,
        z = -41 + Math.sin(i * 0.47) * 4.41;
      const h = 1.6 + Math.sin(0.21 * i) * 3.3 + 0.39 * Math.cos(i * 2.5);
      m.block(x, h * 0.5, z, 2.752, h, 6.6, paint(0x7d826a));
      m.block(x, h, z, 2.8, 0.371, 6.674, paint(0x3c8263));
      const b = h + 0.12;
      const w = 2.01 + (i % 3) * 0.125;
      for (let k = 0; k <= i % 3; k++) {
        const y = b + 0.783 + 1.6 * k;
        m.block(x, y, z, w, 1.611, 2.158, paint([0xffdfb8, 0xf1eeed, 0xffb98a, 0xfffaf1][i % 4]));
        m.block(x, y + 0.777, z, w + 0.261, 0.142, 2.499, k === i % 3 && i % 2 === 0 ? coral : chalk);
        for (const s of sides) m.panel(x + s * 0.464, y, z + 1.095, 0.622, 0.927, glass);
        m.block(x, y - 0.527, z + 1.316, w + 0.06, 0.117, 0.681, chalk);
        m.panel(x, y - 0.261, z + 1.679, w, 0.108, blue);
      }
      if (i % 2 === 0) palm(m, x - 0.796, b, z + 2.151, 2.97 + (i % 5) * 0.529);
    }
    m.block(13, 0.593, -34, 19.5, 1.12, 2.96, paint(0x869199));
    m.block(13, 1.172, -34, 19.63, 0.151, 3.01, chalk);
    for (let j = 0; j < 9; j++) {
      const x = j * 2.01 + 5;
      m.block(x, 0.847, -32.46, 0.356, 1.747, 0.358, slate);
      m.block(x, 1.67, -32.46, 0.369, 0.115, 0.361, chalk);
    }
    for (const x of [5.68, 8.11, 14.55]) palm(m, x, 1.191, -34, 3.13 + x * 0.138);
    // Masts in the second marina.
    for (let i = 0; i < 9; i++) {
      const x = -15.3 - i * 2.219,
        z = -39.31 - Math.sin(i * 1.14) * 2.94;
      m.block(x, 0.492, z, 2.478, 0.537, 1.252, i % 2 ? chalk : blue);
      m.tube([x, 0.72, z], [x, 4.39 + (i % 4) * 1.13, z], 0.05, rail, 6);
      m.block(x, 0.87, z, 1.226, 0.328, 0.96, chalk);
    }
  }
  function deck(m, sail, ink) {
    // Guard rails follow the outline of the bow, clear of the cabin windows.
    for (const s of sides) {
      const path = [
        [-2.167, 0.37],
        [-1.631, 0.527],
        [-0.914, 0.69],
        [0.157, 0.705],
        [1.192, 0.663],
        [1.82, 0.532],
        [2.256, 0.314],
        [2.549, 0.036],
      ];
      const guard = path.map(([x, z]) => [x, 0.799, z * s]);
      const railPath = path.map(([x, z]) => [x, 0.561, z * s]);
      m.hose(railPath, 0.025, ink);
      m.hose(guard, 0.012, rail, 5);
      for (let i = 0; i < guard.length; i++) m.tube(railPath[i], guard[i], 0.01, rail, 5);
      for (let i = 0; i < 4; i++) {
        const x = -1.24 + 0.697 * i;
        m.tube([x, 0.403, 0.554 * s], [x, 0.403, 0.692 * s], 0.074, slate, 10);
        m.tube([x, 0.403, 0.692 * s], [x, 0.403, 0.705 * s], 0.049, glass, 10);
      }
      m.tube([1.52, 0.779, 0.532 * s], [1.597, 0.363, 0.635 * s], 0.035, slate, 7);
      m.tube([1.531, 0.709, 0.55 * s], [1.588, 0.407, 0.624 * s], 0.062, chalk, 8);
      m.tube([-1.855, 0.58, 0.402 * s], [-1.855, 0.653, 0.402 * s], 0.036, rail, 7);
      m.tube([-1.979, 0.651, 0.406 * s], [-1.736, 0.651, 0.406 * s], 0.019, rail, 6);
      if (sail) {
        m.tube([-0.21, 0.876, 0.47 * s], [0.139, 4.118, 0], 0.011, rail, 5);
        m.tube([0.128, 5.235, 0], [-2.182, 0.679, s * 0.393], 0.007, rail, 5);
      }
    }
    m.block(-0.083, 0.886, 0, 2.528, 0.061, 1.165, rail);
    m.block(-0.083, 0.916, 0, 2.53, 0.042, 1.166, chalk);
    for (let i = 0; i < 3; i++)
      m.block(1.256 + i * 0.104, 0.605, 0.016, 0.076, 0.056, 0.65, paint(0xbd8351));
    const a = sail ? 5.427 : 1.817;
    const x = sail ? 0.129 : -0.796;
    m.face(
      [
        [x, a, 0],
        [x - 0.432, a - 0.061, 0.08],
        [x - 0.478, a - 0.187, 0.091],
        [x, a - 0.147, 0],
      ],
      coral,
      front,
    );
    m.tube([x, a - 0.107, 0], [x - 0.469, a - 0.15, 0.095], 0.023, chalk, 5);
  }
  function yacht(index) {
    const m = new Fixture();
    const sail = index === 0;
    const ink = sail ? coral : blue;
    m.skin(
      [
        [0.01, 1.963, 0.473],
        [0.251, 2.289, 0.644, 0, 0.041],
        [0.553, 2.514, 0.697, 0, 0.105],
      ],
      chalk,
      18,
      0.75,
    );
    m.skin(
      [
        [0.227, 2.287, 0.647, 0, 0.047],
        [0.284, 2.34, 0.672, 0, 0.051],
      ],
      ink,
      18,
      0.75,
      false,
    );
    m.block(-0.125, 0.693, 0, 2.39, 0.336, 1.132, chalk);
    for (let k = 0; k < 4; k++) m.panel(-0.871 + 0.493 * k, 0.702, 0.57, 0.324, 0.16, glass);
    deck(m, sail, ink);
    m.tube([-2.29, 0.595, 0.482], [-2.29, 0.034, 0.535], 0.054, rail, 7);
    if (sail) {
      m.tube([0.128, 0.766, 0], [0.128, 5.422, 0], 0.035, slate, 7);
      m.tube([-2.121, 1.206, 0], [0.16, 1.206, 0], 0.049, slate, 7);
      m.tube([0.136, 5.242, 0], [2.508, 0.542, 0], 0.012, rail, 5);
      for (const s of sides) {
        const edge = (u, k) => {
          const w = (s < 0 ? 2.135 : 1.812) * (1 - u);
          return [
            0.128 + s * (0.05 + k * w),
            1.277 + 3.983 * u,
            0.055 + 0.583 * Math.sin(k * Math.PI) * (0.16 + 0.84 * (1 - u)),
          ];
        };
        for (let i = 0; i < 9; i++) {
          const line = (u) => Array.from({ length: 6 }, (_, j) => edge(u, j / 5));
          m.grid(
            [line(i / 9), line((i + 0.999) / 9)],
            (i === 5 || i === 6) && s < 0 ? ink : s > 0 ? paint(0xffc453) : chalk,
            front,
          );
        }
      }
    } else {
      m.block(-0.16, 1.044, 0, 1.56, 0.418, 1.02, glass);
      m.block(-0.16, 1.273, 0, 1.863, 0.136, 1.133, chalk);
      m.tube([-0.58, 1.32, 0], [-0.81, 1.916, 0], 0.051, rail, 6);
      m.tube([-0.778, 1.92, -0.238], [-0.778, 1.92, 0.238], 0.093, blue, 6);
      m.block(-2.117, 0.586, 0, 0.303, 0.453, 0.81, slate);
    }
    for (const s of sides) {
      m.face(
        [
          [-2, 0.021, 0.392 * s],
          [-1.171, 0.021, 0.681 * s],
          [-5.48, 0.021, 1.201 * s],
          [-4.12, 0.021, 0.843 * s],
        ],
        paint(0xd0ffff),
        up,
      );
    }
    const batch = m.finish();
    batch.matrix = (t) => {
      const a = t * (sail ? 0.071 : -0.124) + (sail ? -0.12 : 2.131);
      return frame(
        (sail ? 13.52 : 21) * Math.sin(a),
        0.171 + 0.018 * Math.sin(t * 1.27),
        sail ? -23.5 + 2 * Math.cos(a) : -28.35 + 2.21 * Math.cos(a),
        Math.atan2((sail ? 0.15 : -0.11) * Math.sin(a), (sail ? 1 : -1) * Math.cos(a)),
        0.013 * Math.sin(t * 1.712),
      );
    };
    return batch;
  }
  function harbour() {
    const m = new Fixture();
    horizon(m);
    town(m);
    m.at(-10.41, 0, -37.76, 0.1, () => beacon(m));
    const waterfront = [m.finish(), yacht(0), yacht(1)];
    for (const block of waterfront) block.harbour = true;
    return waterfront;
  }
  Object.assign(tools, { harbour, port });
})();
