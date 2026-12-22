(() => {
  "use strict";

  const tools = globalThis.SeaRace.workshopTools;
  const { Fixture, color: c, rgb, TAU, front, frame } = tools;
  const sides = [-1, 1];
  const quarter = Math.PI / 2;

  // Layered aluminium backing, dark porcelain enamel and a cut-out wave
  // formed by three rising ribbons. The mark is drawn entirely in geometry.
  function crest(m) {
    m.casing(0, 3.126, 0.235, 3.441, 3.117, 0.18, 0.275, c.zinc, c.trim);
    m.casing(0, 3.126, 0.336, 3.344, 3.018, 0.056, 0.256, c.trim, c.chrome);
    m.casing(0, 3.126, 0.375, 3.16, 2.833, 0.036, 0.219, rgb(0x0d1e2d), c.zinc);
    for (let i = -10; i <= 10; ++i) {
      m.panel(i * 0.134, 3.12, 0.402, 0.018, 2.451, c.blue);
    }
    const contour = [
      [-1.21, 0.669],
      [-0.317, 1.061],
      [0.731, 0.861],
      [1.197, 0.434],
      [0.859, -0.518],
      [0.06, -1.059],
      [-0.828, -0.777],
      [-1.21, 0.669],
    ];
    for (let i = 1; i < contour.length; ++i) {
      const point = ([x, y]) => [x, y + 3.13, 0.436];
      m.beam(point(contour[i - 1]), point(contour[i]), 0.028, 0.044, c.data);
    }
    // A wide wave breaks into a crest and two streaks of spray.
    const ribbon = (stations, paint) => {
      const path = stations.map(([x, a, b]) => [
        [x, a + 3.156, 0.485],
        [x, b + 3.156, 0.485],
      ]);
      m.grid(path, paint, front);
      for (const edge of [0, 1]) {
        m.grid(
          path.map((row) => [row[edge], [row[edge][0], row[edge][1], 0.443]]),
          c.cyan,
        );
      }
    };
    ribbon(
      [
        [-1.376, 0.124, 0.088],
        [-0.866, 0.137, -0.098],
        [-0.528, 0.194, -0.139],
        [-0.289, 0.334, -0.057],
        [0.117, 0.598, 0.279],
        [0.316, 0.666, 0.391],
        [0.655, 0.708, 0.549],
        [0.943, 0.612, 0.586],
      ],
      c.cool,
    );
    ribbon(
      [
        [-1.031, -0.171, -0.194],
        [-0.639, -0.206, -0.377],
        [-0.266, -0.171, -0.418],
        [0.042, 0.059, -0.352],
        [0.404, 0.263, -0.092],
        [0.699, 0.323, 0.124],
        [1.094, 0.253, 0.221],
      ],
      c.ice,
    );
    ribbon(
      [
        [-0.607, -0.47, -0.5],
        [-0.199, -0.519, -0.679],
        [0.075, -0.423, -0.608],
        [0.462, -0.178, -0.325],
        [0.776, -0.085, -0.109],
      ],
      c.data,
    );
    for (const side of sides) {
      m.block(side * 1.613, 3.113, 0.402, 0.045, 2.054, 0.039, c.steel);
      for (const h of [1.961, 4.298]) {
        m.tube([side * 1.429, h, 0.364], [side * 1.429, h, 0.41], 0.035, c.chrome, 6);
      }
    }
    m.block(0, 1.637, 0.376, 2.247, 0.114, 0.104, c.black);
    m.panel(0, 1.635, 0.431, 2.152, 0.049, c.ice);
  }

  // Stencilled bay marks are slanted, with unpainted breaks in the numerals.
  function bayMark(m, x, y, z, size, number) {
    const stroke = (a, b, paint = c.stencil, width = 0.146) => {
      const at = ([u, v]) => [x + (u + v * 0.175) * size, y + v * size, z];
      m.beam(at(a), at(b), width * size, 0.004, paint);
    };
    for (const sign of sides) {
      const k = sign === -1 ? -0.561 : -0.111;
      stroke([k, -0.316], [k, 0.318]);
      stroke([k, 0.288], [k - sign * 0.136, 0.447]);
      stroke([k, -0.287], [k - sign * 0.136, -0.447]);
    }
    stroke([-0.472, 0.418], [-0.201, 0.418]);
    stroke([-0.472, -0.418], [-0.201, -0.418]);
    if (number === 1) {
      stroke([0.385, -0.493], [0.385, 0.491]);
      stroke([0.139, 0.249], [0.366, 0.441]);
    } else {
      stroke([0.11, 0.418], [0.617, 0.418]);
      stroke([0.549, 0.432], [0.544, 0.073]);
      stroke([0.568, 0.128], [0.184, -0.131]);
      stroke([0.204, -0.097], [0.204, -0.47]);
      stroke([0.132, -0.419], [0.634, -0.419]);
    }
    for (let j = 0; j < 3; ++j) {
      stroke([0.832 + j * 0.14, -0.47], [0.932 + j * 0.14, -0.19], c.caution, 0.066);
    }
  }

  function shutter(m, number) {
    m.block(0, 1.515, 0.113, 5.206, 3.03, 0.185, c.rubber);
    for (let i = 0; i < 13; ++i) {
      const y = 0.151 + 0.212 * i;
      m.block(0, y, 0.225, 4.988, 0.201, 0.102, i % 3 ? c.wallLight : c.steel);
      m.panel(0, y + 0.078, 0.278, 4.946, 0.017, c.zinc);
      if (i === 9) {
        for (let k = -3; k <= 3; ++k) {
          m.casing(0.666 * k, y, 0.286, 0.578, 0.161, 0.044, 0.038, c.night, c.zinc);
          m.panel(0.666 * k, y + 0.028, 0.31, 0.521, 0.063, c.glassLight);
        }
      }
    }
    bayMark(m, -0.115, 1.227, 0.293, 1.061, number);
    m.block(0, 0.088, 0.295, 5.021, 0.151, 0.093, c.rubber);
    m.block(0, 2.924, 0.327, 5.26, 0.322, 0.437, c.trim);
    m.block(0, 2.762, 0.534, 4.704, 0.063, 0.065, number === 1 ? c.warm : c.ice);
    for (const sign of sides) {
      m.block(sign * 2.489, 1.426, 0.365, 0.127, 2.843, 0.201, c.zinc);
      m.block(sign * 2.395, 1.393, 0.316, 0.044, 2.686, 0.066, c.rubber);
      for (let i = 0; i < 10; ++i) {
        m.beam(
          [sign * 2.439, 0.182 + i * 0.233, 0.469],
          [sign * 2.542, 0.258 + i * 0.233, 0.469],
          0.096,
          0.013,
          c.caution,
        );
      }
      m.block(sign * 1.674, 0.474, 0.313, 0.537, 0.147, 0.078, c.trim);
      m.block(sign * 1.674, 0.451, 0.389, 0.405, 0.047, 0.085, c.iron);
    }
  }

  function caster(m, x, z) {
    m.block(x, 0.127, z, 0.073, 0.118, 0.074, c.zinc);
    m.tube([x, 0.082, z - 0.047], [x, 0.082, z + 0.047], 0.082, c.black, 10);
    m.tube([x, 0.082, z + 0.047], [x, 0.082, z + 0.058], 0.045, c.iron, 8);
  }

  function cabinet(m, x, z, w, paint, rolling = false) {
    if (rolling) {
      for (const s of sides) for (const d of sides) caster(m, x + s * (w / 2 - 0.117), z + d * 0.224);
    } else {
      m.block(x, 0.092, z, w - 0.071, 0.184, 0.575, c.rubber);
    }
    m.casing(x, 0.589, z, w, 0.858, 0.643, 0.04, paint, c.trim);
    m.block(x, 1.026, z, w + 0.023, 0.061, 0.686, c.rubber);
    m.block(x, 1.065, z, w + 0.026, 0.019, 0.694, c.zinc);
    m.block(x, 0.181, z, w + 0.016, 0.052, 0.658, c.zinc);
    m.panel(x, 0.598, z + 0.324, w - 0.1, 0.76, c.seam);
    for (const [i, y] of [0.33, 0.527, 0.682, 0.805, 0.917].entries()) {
      const h = [0.212, 0.151, 0.123, 0.093, 0.092][i];
      const dz = z + (rolling && i === 3 ? 0.454 : 0.357);
      m.block(x, y, dz, w - 0.125, h, 0.061, paint);
      m.panel(x, y + h / 2 - 0.04, dz + 0.032, w - 0.181, 0.042, c.trim);
      m.block(x, y + h / 2 - 0.02, dz + 0.042, w - 0.176, 0.018, 0.024, c.chrome);
      m.panel(x - w * 0.316, y - 0.014, dz + 0.034, 0.106, 0.023, c.stencil);
      m.panel(x - w * 0.263, y - 0.014, dz + 0.035, 0.021, 0.024, i % 2 ? c.caution : c.cyan);
      if (dz > z + 0.38) {
        m.block(x, y - 0.038, dz - 0.08, w - 0.146, 0.014, 0.149, c.black);
        for (const sign of sides)
          m.block(x + sign * (w / 2 - 0.077), y, dz - 0.085, 0.025, 0.089, 0.147, paint);
      }
    }
    if (rolling) {
      const end = x + w / 2;
      for (const sign of sides)
        m.tube([end, 0.94, z + sign * 0.233], [end + 0.109, 0.94, z + sign * 0.233], 0.018, c.iron);
      m.tube([end + 0.11, 0.94, z - 0.245], [end + 0.11, 0.94, z + 0.245], 0.027, c.tread);
    }
  }

  function monitor(m, x, y, z) {
    m.block(x, y, z / 2, 0.287, 0.277, z, c.zinc);
    m.block(x, y, 0.115, 0.387, 0.348, 0.209, c.trim);
    m.casing(x, y, z, 1.078, 0.644, 0.078, 0.042, c.rubber, c.steel);
    m.casing(x, y, z + 0.045, 1.024, 0.59, 0.022, 0.031, rgb(0x0a1623), c.trim);
    m.panel(x - 0.311, y + 0.226, z + 0.059, 0.265, 0.022, c.cool);
    for (let k = 0; k < 9; ++k) {
      const u = x - 0.411 + k * 0.067;
      const h = 0.07 + 0.115 * Math.abs(Math.sin(k * 1.239));
      m.panel(u, y - 0.124, z + 0.061, 0.043, 0.175, c.glassLight);
      m.panel(u, y - 0.211 + h / 2, z + 0.063, 0.043, h, k === 8 ? c.warm : c.data);
    }
    const line = (i) => [
      x - 0.433 + i * 0.035,
      y + 0.076 + 0.045 * Math.sin(i * 0.605) + 0.013 * (i % 3),
      z + 0.066,
    ];
    for (let i = 0; i < 17; ++i) m.beam(line(i), line(i + 1), 0.012, 0.004, c.ice);
    m.rim(x + 0.316, y + 0.064, z + 0.063, 0.108, 0.073, c.data);
    m.rim(x + 0.316, y + 0.064, z + 0.069, 0.064, 0.057, c.cool);
    for (let k = 0; k < 3; ++k)
      m.panel(x + 0.31, y - 0.117 - k * 0.044, z + 0.061, 0.244 - 0.055 * k, 0.012, c.stencil);
    m.panel(x + 0.453, y - 0.308, z + 0.057, 0.029, 0.012, c.signal);
  }

  function toolsOnWall(m) {
    m.block(0, 1.91, 0.158, 4.81, 1.539, 0.144, c.trim);
    // Perforated sheet backing, with channels for movable tool hooks.
    for (let j = 0; j < 10; ++j) {
      for (let i = 0; i < 35; ++i) {
        m.panel(-2.272 + i * 0.133, 1.303 + j * 0.134, 0.232, 0.033, 0.026, c.shadow);
      }
    }
    for (const y of [1.203, 2.374, 2.603]) m.block(0, y, 0.251, 4.74, 0.049, 0.043, c.zinc);
    // Graduated box-end spanners with a ring and a real open jaw.
    for (let i = 0; i < 7; ++i) {
      const x = -2.135 + 0.158 * i,
        y = 2.329,
        length = 0.661 - 0.049 * i;
      m.block(x, y - length / 2, 0.349, 0.049, length, 0.023, c.chrome);
      m.panel(x, y - length / 2, 0.362, 0.017, length * 0.754, c.zinc);
      m.rim(x, y, 0.364, 0.061, 0.034, c.chrome, 10);
      m.tube([x, y, 0.246], [x, y, 0.379], 0.021, c.iron, 6);
      m.block(x, y - length, 0.35, 0.103, 0.051, 0.035, c.chrome);
      for (const sign of sides) {
        m.beam(
          [x + 0.037 * sign, y - length, 0.35],
          [x + 0.059 * sign, y - length - 0.083, 0.35],
          0.031,
          0.034,
          c.chrome,
        );
      }
    }
    // Socket rail, screwdriver rack and two pairs of pliers.
    m.block(-1.658, 1.404, 0.311, 1.112, 0.044, 0.115, c.steel);
    for (let j = 0; j < 10; ++j) {
      const x = -2.096 + j * 0.096;
      const size = 0.024 + j * 0.0015;
      m.tube([x, 1.425, 0.316], [x, 1.483 + j * 0.009, 0.316], size, c.chrome, 8);
    }
    m.block(0.897, 1.986, 0.295, 0.615, 0.064, 0.142, c.zinc);
    for (let j = 0; j < 5; ++j) {
      const x = 0.669 + j * 0.109;
      m.tube([x, 1.587, 0.346], [x, 2.04, 0.346], 0.014, c.chrome, 6);
      m.tube([x, 2.025, 0.346], [x, 2.224, 0.346], 0.047, j % 2 ? c.cyan : c.orange, 8, 0.039);
      m.tube([x, 2.173, 0.346], [x, 2.202, 0.346], 0.046, c.rubber, 8);
    }
    for (const x of [1.457, 1.771]) {
      for (const s of sides) {
        m.beam(
          [x + s * 0.083, 1.811, 0.364],
          [x, 2.11, 0.364],
          0.048,
          0.039,
          s < 0 ? c.orange : c.ochre,
        );
        m.beam([x, 2.11, 0.364], [x - s * 0.048, 2.271, 0.364], 0.035, 0.035, c.chrome);
      }
      m.tube([x, 2.11, 0.298], [x, 2.11, 0.395], 0.047, c.iron, 8);
    }
  }

  function can(m, x, y, z, paint, height = 0.267) {
    m.tube([x, y, z], [x, y + height, z], 0.058, paint, 10);
    m.tube([x, y + height * 0.31, z], [x, y + height * 0.68, z], 0.059, c.stencil, 10);
    m.tube([x, y + height, z], [x, y + height + 0.03, z], 0.057, c.zinc, 10, 0.029);
    m.tube([x, y + height + 0.03, z], [x, y + height + 0.061, z], 0.021, c.rubber, 8);
  }

  function bench(m) {
    for (let j = 0; j < 4; ++j) cabinet(m, (j - 1.5) * 1.193, 0.54, 1.161, j % 2 ? c.steel : c.blue);
    m.block(0, 1.102, 0.544, 4.897, 0.057, 0.809, c.iron);
    m.block(0, 1.106, 0.958, 4.836, 0.034, 0.021, c.chrome);
    toolsOnWall(m);
    monitor(m, -0.319, 1.989, 0.356);
    // Raised task light under a shallow overhead cabinet.
    m.block(0, 2.727, 0.314, 4.815, 0.214, 0.464, c.steel);
    m.block(0, 2.589, 0.397, 4.585, 0.067, 0.256, c.lamp);
    m.panel(0, 2.633, 0.551, 4.732, 0.036, c.cool);
    // Steel bench vise on a swivel base.
    m.tube([-1.899, 1.131, 0.714], [-1.899, 1.193, 0.714], 0.158, c.zinc, 12);
    m.block(-1.899, 1.271, 0.711, 0.189, 0.168, 0.305, c.cyan);
    for (const s of sides) {
      m.block(-1.899, 1.369, 0.704 + s * 0.151, 0.282, 0.122, 0.054, c.blue);
      m.block(-1.899, 1.426, 0.704 + s * 0.151, 0.298, 0.059, 0.059, c.chrome);
    }
    m.tube([-1.899, 1.242, 0.616], [-1.899, 1.242, 1.023], 0.044, c.chrome, 8);
    m.tube([-2.029, 1.142, 1], [-1.769, 1.342, 1], 0.016, c.iron, 8);
    for (let j = 0; j < 5; ++j)
      can(m, 1.435 + 0.171 * j, 1.131, 0.631, j % 2 ? c.ochre : c.cyan, 0.219 + j * 0.014);
  }

  function locker(m, x, paint) {
    m.block(x, 0.114, 0.437, 1.211, 0.222, 0.631, c.black);
    m.casing(x, 1.335, 0.431, 1.293, 2.426, 0.746, 0.079, c.blue, c.trim);
    for (const sign of sides) {
      const u = x + sign * 0.31;
      m.casing(u, 1.34, 0.837, 0.597, 2.304, 0.063, 0.037, paint, c.zinc);
      m.panel(u, 2.297, 0.873, 0.281, 0.067, c.stencil);
      m.panel(u, 2.297, 0.876, 0.185, 0.029, c.tread);
      m.block(u - sign * 0.196, 1.321, 0.902, 0.045, 0.268, 0.067, c.chrome);
      for (const base of [0.338, 2.036]) {
        for (let k = 0; k < 4; ++k) {
          m.panel(u, base + k * 0.046, 0.871, 0.367, 0.026, c.shadow);
          m.panel(u, base + 0.008 + k * 0.046, 0.872, 0.364, 0.009, c.zinc);
        }
      }
    }
  }

  Object.assign(tools, { crest, bayMark, shutter, cabinet, monitor, bench, can, locker, caster });
})();
