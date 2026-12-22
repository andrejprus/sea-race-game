(() => {
  "use strict";
  const game = globalThis.SeaRace;
  const tools = game.workshopTools;
  const { color: c, rgb } = tools;
  const sides = [-1, 1];
  const cloth = (hex) => rgb(hex, 30);
  const frost = cloth(0xe4f6fb),
    coal = cloth(0x151e2f),
    strap = cloth(0x253d52),
    lining = cloth(0x344c61);
  const orange = cloth(0xff7025),
    mint = cloth(0x12d4bd),
    azure = cloth(0x2382ef);

  // The actual shop models with no head inside. Bake just once, so changing
  // the racer's helmet never changes the paint or visor left on this bench.
  function spare(m, id, lens, paint, level) {
    const fit = { ...game.wardrobe.factory(id, lens), level };
    const model = game.headgear.build({ helmet: id, visor: lens }, fit, false, false);
    const meshes = [model.shell, model.jaw, model.visor, model.lens].filter(Boolean);
    let base = Infinity;
    for (const { vertices: v } of meshes)
      for (let i = 1; i < v.length; i += 10) base = Math.min(base, v[i]);
    const size = 1.31;
    for (const mesh of meshes) {
      const first = m.vertices.length / 10;
      const v = mesh.vertices;
      for (let i = 0; i < v.length; i += 10) {
        const scale = -v[i + 6];
        const mat = mesh === model.lens ? 29 : v[i + 9] === 5 ? 5 : 26;
        m.vertices.push(
          size * v[i],
          size * (v[i + 1] - base),
          size * v[i + 2],
          v[i + 3],
          v[i + 4],
          v[i + 5],
          scale > 0 ? paint[0] * scale : v[i + 6],
          scale > 0 ? paint[1] * scale : v[i + 7],
          scale > 0 ? paint[2] * scale : v[i + 8],
          mat,
        );
      }
      for (const index of mesh.indices) m.indices.push(first + index);
    }
    // A black fabric liner down to the chin and a seat for the neck seal.
    m.skin(
      [
        [0, 0.127, 0.148, -0.018],
        [0.071, 0.149, 0.158, -0.017],
        [0.18, 0.158, 0.17, -0.021],
        [0.277, 0.134, 0.139, -0.018],
      ],
      coal,
      20,
    );
  }

  function helmetBench(m) {
    m.block(-0.036, 1.103, 1.185, 2.733, 0.057, 0.52, c.iron, c.zinc);
    m.block(-0.036, 1.113, 1.449, 2.743, 0.059, 0.028, c.chrome);
    m.block(-0.036, 1.068, 1.447, 2.668, 0.042, 0.024, c.black);
    m.panel(-0.036, 1.07, 1.46, 2.633, 0.007, c.ice);
    for (const x of [-1.184, 0, 1.184])
      m.beam([x, 0.754, 0.872], [x, 1.081, 1.388], 0.058, 0.064, c.steel);
    const samples = [
      [14, 6, orange, 0.54, 1],
      [12, 17, cloth(0x8651fc), -0.17, 0],
      [9, 20, frost, -0.57, 3],
      [7, 14, mint, -1.08, 2],
    ];
    samples.forEach(([id, lens, paint, angle, level], i) => {
      m.at((i - 1.5) * 0.652 - 0.036, 1.132, 1.132, 0, () => {
        m.casing(0, 0.01, 0, 0.603, 0.023, 0.55, 0.009, c.rubber, c.shadow);
        m.tube([0, 0.021, 0], [0, 0.032, 0], 0.221, coal, 26, 0.211);
        m.tube([0, 0.032, 0], [0, 0.041, 0], 0.19, strap, 24);
        m.panel(0, 0.001, 0.333, 0.398, 0.033, coal);
        m.panel(-0.146, 0.001, 0.335, 0.059, 0.021, paint);
        for (let j = 0; j <= i; j++) m.panel(0.145 - j * 0.025, 0.001, 0.335, 0.012, 0.02, frost);
        m.at(0, 0.041, 0, angle, () => spare(m, id, lens, paint, level));
      });
    });
  }

  // Wetsuits hang from the rail by a steel hook. The shoulders take the
  // load and the empty sleeves and legs flatten under their own weight.
  function suit(m, main, accent, variant) {
    const offset = variant === 1 ? 0.021 : 0;
    const top = 2.158 + offset;
    m.hose(
      [
        [-0.034, 2.307, 0],
        [-0.045, 2.353, 0],
        [-0.024, 2.379, 0],
        [0.019, 2.381, 0],
        [0.043, 2.36, 0],
        [0.039, 2.329, 0],
        [0, 2.288, 0],
        [0, top, 0],
      ],
      0.007,
      c.chrome,
      7,
    );
    for (const s of sides) m.beam([0, 2.239, 0], [0.18 * s, top - 0.032, 0], 0.028, 0.034, lining);
    const body = [
      [1.459, 0.161, 0.051, 0],
      [1.544, 0.175, 0.057, 0],
      [1.669, 0.144, 0.05, 0.006],
      [1.788, 0.135, 0.044, 0.002],
      [1.864, 0.158, 0.048, 0],
      [2.015, 0.181, 0.063, 0.003],
      [top - 0.042, 0.191, 0.054, 0.001],
      [top, 0.13, 0.048, 0],
      [top + 0.019, 0.078, 0.049, 0],
    ];
    m.skin(body, main, 16, 0.91);
    m.skin(
      [
        [top, 0.084, 0.053],
        [top + 0.063, 0.079, 0.05],
      ],
      coal,
      16,
    );
    m.skin(
      [
        [top + 0.042, 0.083, 0.051],
        [top + 0.056, 0.082, 0.051],
      ],
      accent,
      16,
    );
    m.skin(
      [
        [top + 0.0632, 0.061, 0.04],
        [top + 0.064, 0.061, 0.04],
      ],
      c.shadow,
      16,
    );
    for (const s of sides) {
      const on = (u, d) =>
        body.map(([y, w, r, z]) => [s * w * Math.sin(u), y, z + r * Math.cos(u) + d]);
      m.grid([on(0.772, 0.004), on(1.43, 0.004)], coal, [0, 0, 1]);
      m.hose(on(0.772, 0.0043), 0.006, accent);
      const thigh = 0.077 * s;
      const ankle = (0.08 + 0.012 * variant) * s;
      m.skin(
        [
          [0.734, 0.046, 0.039, -0.01, ankle],
          [0.913, 0.054, 0.041, 0, ankle],
          [1.128, 0.061, 0.034, 0.013, thigh],
          [1.232, 0.057, 0.042, 0.014, thigh],
          [1.43, 0.078, 0.049, 0, thigh],
          [1.536, 0.082, 0.052, 0, thigh],
        ],
        coal,
        12,
        0.87,
      );
      m.skin(
        [
          [1.011, 0.058, 0.042, 0.008, ankle],
          [1.14, 0.065, 0.044, 0.013, thigh],
          [1.204, 0.063, 0.045, 0.014, thigh],
        ],
        strap,
        12,
        0.86,
      );
      m.skin(
        [
          [0.771, 0.05, 0.042, -0.01, ankle],
          [0.81, 0.051, 0.043, -0.01, ankle],
        ],
        main,
        12,
      );
      m.beam([s * 0.133, 1.065, 0.032], [s * 0.14, 1.48, 0.032], 0.008, 0.01, accent);
      m.skin(
        [
          [1.516, 0.035, 0.035, 0.038, s * 0.211],
          [1.719, 0.041, 0.046, 0.012, s * 0.209],
          [1.853, 0.05, 0.045, -0.013, s * 0.214],
          [2.035, 0.059, 0.053, -0.007, s * 0.193],
          [top - 0.047, 0.053, 0.041, 0, s * 0.175],
          [top - 0.017, 0.047, 0.03, 0, s * 0.147],
        ],
        main,
        12,
      );
      m.skin(
        [
          [1.516, 0.036, 0.036, 0.038, s * 0.211],
          [1.579, 0.04, 0.042, 0.031, s * 0.21],
        ],
        coal,
        12,
      );
      m.skin(
        [
          [1.831, 0.052, 0.049, -0.012, s * 0.214],
          [1.961, 0.058, 0.053, -0.008, s * 0.201],
        ],
        strap,
        12,
      );
      for (let j = 0; j <= variant; j++) {
        const y = 1.865 + j * 0.033;
        const x = s * (0.21 - j * 0.003);
        m.skin(
          [
            [y, 0.055, 0.052, -0.011, x],
            [y + 0.019, 0.056, 0.053, -0.011, x],
          ],
          accent,
          12,
        );
      }
      m.beam([s * 0.145, top - 0.046, 0.043], [s * 0.045, 2.019, 0.067], 0.043, 0.011, accent);
      m.beam([s * 0.152, top - 0.067, 0.049], [s * 0.05, 1.984, 0.068], 0.011, 0.01, coal);
      m.tube([0.097 * s, 1.907, 0.054], [0.097 * s, 1.907, 0.057], 0.022, s < 0 ? coal : accent, 8);
    }
    const zip = body.map(([y, , r, z]) => [0, y, z + r + 0.005]);
    m.hose(zip, 0.011, coal);
    m.hose(
      zip.map(([x, y, z]) => [x, y, z + 0.01]),
      0.003,
      c.chrome,
    );
    m.casing(0, top - 0.019, 0.072, 0.02, 0.057, 0.009, 0.005, c.chrome);
    m.skin(
      [
        [1.6, 0.171, 0.062, 0.002],
        [1.661, 0.156, 0.06, 0.005],
      ],
      coal,
      16,
      0.86,
    );
    m.casing(0, 1.631, 0.072, 0.094, 0.069, 0.021, 0.01, c.chrome);
    m.panel(0, 1.631, 0.084, 0.072, 0.043, strap);
    m.panel(0, 1.631, 0.085, 0.037, 0.014, accent);
  }
  function boot(m, paint) {
    m.skin(
      [
        [0, 0.066, 0.139, 0.058],
        [0.03, 0.067, 0.145, 0.06],
        [0.044, 0.065, 0.141, 0.064],
      ],
      coal,
      12,
      0.72,
    );
    m.skin(
      [
        [0.033, 0.065, 0.144, 0.062],
        [0.063, 0.062, 0.137, 0.064],
        [0.084, 0.055, 0.098, 0.039],
        [0.118, 0.05, 0.061, 0],
        [0.223, 0.054, 0.062, -0.002],
      ],
      lining,
      12,
      0.75,
    );
    m.skin(
      [
        [0.166, 0.055, 0.066],
        [0.197, 0.057, 0.066],
      ],
      paint,
      12,
      0.72,
    );
    m.skin(
      [
        [0.205, 0.057, 0.065],
        [0.237, 0.058, 0.066],
      ],
      coal,
      12,
      0.78,
    );
    for (let i = 0; i < 3; i++)
      m.block(0, 0.092 + i * 0.019, 0.111 - i * 0.022, 0.088, 0.013, 0.022, frost);
    m.panel(0, 0.18, 0.069, 0.043, 0.015, coal);
  }
  function gloves(m, paint) {
    m.skin(
      [
        [0.027, 0.058, 0.046, 0],
        [0.079, 0.077, 0.055, 0],
        [0.169, 0.065, 0.041, 0],
      ],
      strap,
      10,
      0.79,
    );
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.035;
      m.tube([x, 0.151, 0], [x * 1.1, 0.238 - 0.017 * Math.abs(i - 1), 0.012], 0.017, lining, 7, 0.013);
      m.block(x, 0.202, 0.021, 0.024, 0.021, 0.011, paint);
    }
    m.tube([0.047, 0.082, 0], [0.103, 0.144, 0.032], 0.025, coal, 7, 0.021);
    m.casing(0, 0.119, 0.052, 0.123, 0.066, 0.021, 0.011, paint);
    m.casing(0, 0.055, 0.056, 0.13, 0.044, 0.02, 0.009, coal);
    m.panel(0.024, 0.055, 0.068, 0.04, 0.012, frost);
  }
  function equipmentWall(m) {
    m.block(0, 0.091, 0.5, 1.427, 0.18, 0.767, c.rubber);
    m.casing(0, 1.334, 0.181, 1.533, 2.43, 0.172, 0.051, c.steel, c.zinc);
    m.panel(0, 1.323, 0.271, 1.471, 2.31, c.seam);
    for (let i = -6; i <= 6; i++) m.block(i * 0.108, 1.355, 0.285, 0.022, 2.228, 0.025, c.trim);
    for (const s of sides) {
      m.block(0.738 * s, 1.349, 0.61, 0.056, 2.332, 0.783, c.blue, c.steel);
      m.panel(0.738 * s, 1.349, 1.003, 0.033, 2.293, c.chrome);
      m.panel(0.686 * s, 1.384, 0.451, 0.017, 1.97, c.ice);
      for (const y of [0.301, 1.323, 2.36])
        m.tube([0.726 * s, y - 0.056, 1.015], [0.726 * s, y + 0.056, 1.015], 0.026, c.zinc, 9);
    }
    for (const y of [0.167, 0.503, 0.624, 2.493]) {
      m.block(0, y, 0.607, 1.529, 0.064, 0.799, c.steel, c.zinc);
      m.panel(0, y, 1.008, 1.415, 0.019, c.chrome);
    }
    m.panel(0, 2.452, 0.962, 1.336, 0.027, c.cool);
    m.panel(0, 0.459, 0.972, 1.32, 0.014, c.ice);
    for (const s of sides) {
      m.casing(0.351 * s, 0.567, 0.979, 0.685, 0.112, 0.069, 0.018, c.trim);
      m.block(0.351 * s, 0.567, 1.027, 0.153, 0.022, 0.038, c.iron);
    }
    m.tube([-0.729, 2.34, 0.647], [0.729, 2.34, 0.647], 0.022, c.chrome, 14);
    const paint = [orange, azure, mint];
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * 0.471;
      m.at(x, 0, k === 1 ? 0.684 : 0.647, k === 1 ? -0.09 : -0.43, () =>
        suit(m, paint[k], k === 1 ? orange : frost, k),
      );
      for (const s of sides)
        m.at(x - 0.095 + 0.078 * s, 0.201, 0.692, 0.096 * s, () => boot(m, paint[k]));
      m.at(x + 0.127, 0.194, 0.749, -0.22, () => gloves(m, paint[k]));
    }
  }
  Object.assign(tools, { helmetBench, equipmentWall });
})();
