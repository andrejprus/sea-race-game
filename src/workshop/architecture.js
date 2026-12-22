(() => {
  "use strict";

  const tools = globalThis.SeaRace.workshopTools;
  const { Fixture, color: c, rgb, polar, TAU, up, front } = tools;
  const sides = [-1, 1];
  const quarter = Math.PI / 2;

  // Chamfer the four corners to give the room eight distinct sight lines.
  // Entries are wall centre X, centre Z and yaw, with local Z facing inward.
  const walls = [
    [9.5, 0, -quarter],
    [0, 9.5, Math.PI],
    [-9.5, 0, quarter],
    [0, -9.5, 0],
  ];
  const corners = [
    [8, 8, (-3 * quarter) / 2],
    [-8, 8, (3 * quarter) / 2],
    [-8, -8, quarter / 2],
    [8, -8, -quarter / 2],
  ];

  function floor() {
    const m = new Fixture();
    m.plate(0, 0, 0, 19.2, 19.2, c.floor);
    // Expansion joints and actual slotted steel drainage channels.
    for (let k = -3; k <= 3; ++k) {
      m.plate(k * 2.5, 0.001, 0, 0.016, 19, c.seam);
      m.plate(0, 0.0012, k * 2.5, 19, 0.016, c.seam);
    }
    for (const sign of sides) {
      const x = 4.7 * sign;
      m.plate(x, 0.002, 0, 0.24, 16, c.zinc);
      m.plate(x, 0.003, 0, 0.207, 16, c.shadow);
      for (let k = 0; k < 232; ++k) {
        m.plate(x, 0.004, ((k + 0.5) * 16) / 232 - 8, 0.203, k % 16 ? 0.024 : 0.053, c.steel);
      }
    }

    // Retain broad areas of uninterrupted wet concrete for the reflections.
    for (let k = 0; k < 4; ++k) {
      m.at(0, 0, 0, quarter * k, () => {
        for (const sign of sides) {
          m.plate(1.33 * sign, 0.0023, 5.62, 0.046, 4.93, c.stripe);
          m.plate(1.16 * sign, 0.0023, 3.17, 0.31, 0.04, c.stripe);
          for (let j = 0; j < 5; ++j) {
            const z = 5.84 + 0.21 * j;
            const x = 1.22 * sign;
            const inside = x - sign * 0.315;
            m.face(
              [
                [x, 0.0025, z],
                [inside, 0.0025, z - 0.15],
                [inside, 0.0025, z - 0.06],
                [x, 0.0025, z + 0.09],
              ],
              j === 0 ? c.caution : c.stripe,
              up,
            );
          }
          m.plate(sign * 5, 0.0024, 7.07, 3.18, 0.044, c.stripe);
          for (let j = 0; j < 4; ++j) {
            m.plate(sign * (3.44 + j * 1.03), 0.0025, 7.26, 0.046, 0.42, c.stripe);
          }
        }
        // Low recessed line lights in a protective steel frame.
        for (const sign of sides) {
          const x = 2.78 * sign;
          m.block(x, 0.012, 5.85, 0.17, 0.024, 1.82, c.trim);
          m.plate(x, 0.025, 5.85, 0.076, 1.66, k === 1 ? c.warm : c.data);
          for (const z of [5.15, 5.85, 6.55]) m.block(x, 0.026, z, 0.146, 0.012, 0.028, c.zinc);
        }
      });
    }
    return m.finish();
  }

  function turntable() {
    const m = new Fixture();
    // A recessed drive track with a beveled steel edge, service covers and
    // discrete luminous segments. The central pad stays dark for the hull.
    m.band(
      [
        [2.61, 0.0035],
        [2.58, 0.0035],
      ],
      c.stripe,
      144,
    );
    m.band(
      [
        [2.43, 0.004],
        [2.415, 0.004],
      ],
      c.stripe,
      144,
    );
    m.band(
      [
        [2.24, 0],
        [2.24, 0.037],
        [2.2, 0.068],
        [2.14, 0.068],
      ],
      c.zinc,
      144,
    );
    m.band(
      [
        [2.2, 0.069],
        [2.12, 0.069],
      ],
      c.rubber,
      144,
    );
    m.band(
      [
        [2.12, 0.033],
        [2.12, 0.104],
        [2.16, 0.121],
      ],
      c.trim,
      144,
    );
    m.band(
      [
        [2.162, 0.121],
        [2.162, 0.152],
        [2.14, 0.167],
      ],
      c.iron,
      144,
    );
    m.band(
      [
        [2.14, 0.167],
        [1.975, 0.167],
      ],
      c.steel,
      144,
    );
    m.band(
      [
        [1.98, 0.166],
        [1.935, 0.151],
      ],
      c.shadow,
      144,
    );
    m.band(
      [
        [1.933, 0.151],
        [1.911, 0.158],
      ],
      c.zinc,
      144,
    );
    m.face(
      Array.from({ length: 144 }, (_, i) => polar(1.915, 0.155, (TAU * i) / 144)),
      c.rubber,
      up,
    );

    for (let i = 0; i < 12; ++i) {
      const a = (i * TAU) / 12;
      const t = TAU / 12;
      const color = i % 2 ? c.ice : c.cool;
      m.band(
        [
          [2.126, 0.074],
          [2.126, 0.107],
        ],
        color,
        12,
        a + 0.012,
        t - 0.024,
      );
      m.band(
        [
          [2.072, 0.168],
          [2.048, 0.168],
        ],
        i % 3 === 0 ? c.warm : c.ice,
        12,
        a + 0.035,
        t - 0.07,
      );
      m.band(
        [
          [1.903, 0.156],
          [0.95, 0.156],
        ],
        i % 2 ? c.trim : c.blue,
        12,
        a + 0.003,
        t - 0.006,
      );
      m.band(
        [
          [0.932, 0.156],
          [0.912, 0.156],
        ],
        c.zinc,
        12,
        a + 0.006,
        t - 0.012,
      );
      m.at(0, 0, 0, a, () => {
        m.plate(0, 0.169, 2.053, 0.066, 0.148, c.trim);
        m.tube([0, 0.17, 2.05], [0, 0.182, 2.05], 0.022, c.chrome, 6);
        m.tube([0, 0.182, 2.05], [0, 0.184, 2.05], 0.011, c.black, 6);
        for (const sign of sides) {
          m.tube([sign * 0.082, 0.158, 1.841], [sign * 0.082, 0.166, 1.841], 0.016, c.iron, 6);
        }
        if (i % 3 === 0) {
          m.face(
            [
              [-0.064, 0.006, 2.36],
              [0, 0.006, 2.255],
              [0.064, 0.006, 2.36],
            ],
            c.caution,
            up,
          );
          m.plate(0, 0.006, 2.51, 0.03, 0.13, c.stencil);
        }
      });
      m.at(0, 0, 0, a + t / 2, () => {
        // Flush inspection hatches with recessed pull handles. The aft and
        // forward sectors leave room to work around the nozzle and bow.
        if (i % 3 === 1) {
          m.plate(0, 0.158, 1.488, 0.342, 0.17, c.shadow);
          m.plate(0, 0.159, 1.488, 0.318, 0.146, c.zinc);
          m.plate(0, 0.16, 1.488, 0.218, 0.088, c.black);
          m.block(0, 0.17, 1.505, 0.202, 0.019, 0.026, c.iron);
          for (const sign of sides)
            m.tube([sign * 0.138, 0.16, 1.486], [sign * 0.138, 0.167, 1.486], 0.011, c.chrome, 6);
        } else {
          for (let k = -4; k <= 4; ++k) {
            const x = 0.046 * k;
            m.face(
              [
                [x - 0.018, 0.158, 1.442],
                [x + 0.009, 0.158, 1.442],
                [x + 0.051, 0.158, 1.549],
                [x + 0.024, 0.158, 1.549],
              ],
              k < -2 ? c.stripe : c.trim,
              up,
            );
          }
        }
      });
      // Tread slots, radial indexing marks and a bright major tick.
      for (let j = 0; j < 10; ++j) {
        const angle = a + (t * j) / 10;
        m.at(0, 0, 0, angle, () => {
          if (j) {
            m.plate(0, 0.0045, 2.5, 0.015, j % 5 === 0 ? 0.112 : 0.051, c.stripe);
            m.plate(0, 0.158, 1.72, 0.016, 0.176, c.black);
            m.plate(0, 0.17, 2.11, 0.02, 0.036, c.zinc);
          }
        });
      }
    }
    // Long ribs and rubber contact mat directly underneath the keel.
    m.plate(0, 0.16, 0, 1.24, 2.63, c.shadow);
    for (let i = -10; i <= 10; ++i) m.plate(0, 0.162, i * 0.118, 1.22, 0.094, c.black);
    // Forged tie-down eyes with a recessed base at each quarter.
    for (const side of sides)
      for (const end of sides) {
        m.at(side * 0.841, 0, end * 0.854, (side * end * Math.PI) / 4, () => {
          m.block(0, 0.17, 0, 0.252, 0.029, 0.127, c.zinc);
          m.block(0, 0.184, 0, 0.162, 0.014, 0.078, c.black);
          m.hose(
            [
              [-0.064, 0.187, 0.008],
              [-0.057, 0.225, -0.004],
              [-0.031, 0.247, -0.011],
              [0.031, 0.247, -0.011],
              [0.057, 0.225, -0.004],
              [0.064, 0.187, 0.008],
            ],
            0.011,
            c.chrome,
            8,
          );
          for (const s of sides) m.tube([s * 0.104, 0.185, 0], [s * 0.104, 0.195, 0], 0.014, c.iron, 6);
        });
      }
    return m.finish();
  }

  // At both hull stations the chines rise about 24 degrees. Four elastomer
  // pads support the sloping skin, leaving the central intake and jet clear.
  function cradle() {
    const m = new Fixture();
    for (const sign of sides) {
      const x = sign * 0.42;
      for (const z of [-0.65, 0.56]) m.block(x, 0.165, z, 0.158, 0.021, 0.347, c.rubber);
      m.block(x, 0.202, -0.044, 0.118, 0.074, 2.19, c.zinc);
      m.block(x, 0.242, -0.044, 0.146, 0.025, 2.24, c.steel);
      // Pin tracks, offset hydraulic lines and compression fittings.
      m.block(x, 0.256, -0.047, 0.07, 0.009, 1.676, c.trim);
      m.tube([x, 0.267, -0.835], [x, 0.267, 0.757], 0.016, c.chrome, 8);
      for (let k = 0; k < 12; ++k) {
        const z = -0.488 + k * 0.081;
        m.tube([sign * 0.476, 0.206, z], [sign * 0.483, 0.206, z], 0.013, c.black, 8);
      }
      const supply = sign * 0.528;
      m.hose(
        [
          [x, 0.231, -0.946],
          [supply, 0.232, -0.917],
          [sign * 0.573, 0.205, -0.84],
          [sign * 0.573, 0.193, -0.727],
          [supply, 0.193, -0.494],
          [supply, 0.191, 0.406],
          [sign * 0.584, 0.19, 0.516],
          [sign * 0.591, 0.191, 0.642],
          [supply, 0.221, 0.728],
          [x, 0.225, 0.766],
        ],
        0.016,
        c.black,
        8,
      );
      for (const z of [-0.426, -0.033, 0.367]) {
        m.tube([supply, 0.193, z - 0.023], [supply, 0.193, z + 0.023], 0.021, c.iron, 8);
        m.block(sign * 0.502, 0.2, z, 0.06, 0.021, 0.036, c.iron);
      }
      for (const z of [-1.063, 0.987]) {
        m.block(x, 0.227, z, 0.217, 0.092, 0.152, c.trim);
        m.block(x, 0.253, z, 0.178, 0.044, 0.098, c.orange);
        m.tube([x, 0.276, z], [x, 0.287, z], 0.024, c.chrome, 6);
      }
    }
    for (const z of [-0.65, 0.56]) {
      m.block(0, 0.286, z, 1.148, 0.091, 0.207, c.trim);
      m.block(0, 0.331, z, 1.166, 0.021, 0.219, c.iron);
      m.block(0, 0.283, z, 0.397, 0.05, 0.22, c.blue);
      for (const side of sides) {
        m.panel(0, 0.281, z + side * 0.112, 0.17, 0.014, c.data);
      }
      for (const sign of sides) {
        const x = sign * 0.35;
        const lift = z < 0 ? 0.563 : 0.575;
        m.block(sign * 0.576, 0.288, z, 0.024, 0.088, 0.192, c.ochre);
        for (const dz of [-0.058, 0.058]) {
          m.tube([sign * 0.584, 0.291, z + dz], [sign * 0.598, 0.291, z + dz], 0.019, c.chrome, 6);
        }
        for (const offset of [-0.131, 0.131]) {
          const a = z + offset;
          m.beam([0.17 * sign, 0.322, a], [0.423 * sign, 0.498, a], 0.062, 0.032, c.ochre);
          m.beam([0.456 * sign, 0.334, a], [0.229 * sign, 0.447, a], 0.056, 0.031, c.steel);
          m.tube([x, 0.407, a - 0.026], [x, 0.407, a + 0.026], 0.032, c.chrome, 8);
          m.tube([x, 0.407, a - 0.032], [x, 0.407, a + 0.032], 0.017, c.zinc, 6);
        }
        m.hose(
          [
            [x, 0.37, z],
            [sign * 0.476, 0.382, z],
            [sign * 0.548, 0.425, z - 0.018],
            [sign * 0.612, 0.386, z - 0.076],
            [sign * 0.622, 0.296, z - 0.117],
            [sign * 0.573, 0.204, z - 0.119],
          ],
          0.013,
          c.tread,
          8,
        );
        m.tube([x, 0.37, z], [sign * 0.48, 0.382, z], 0.022, c.bronze, 6);
        m.tube([x, 0.34, z], [x, 0.451, z], 0.061, c.zinc, 12);
        m.tube([x, 0.429, z], [x, 0.49, z], 0.041, c.chrome, 12);
        m.tube([x, 0.425, z], [x, 0.446, z], 0.064, c.orange, 12);
        m.at(
          x,
          lift,
          z,
          0,
          () => {
            m.block(0, -0.076, 0, 0.319, 0.048, 0.329, c.iron);
            m.block(0, -0.05, 0, 0.302, 0.038, 0.317, c.trim);
            m.block(0, -0.018, 0, 0.287, 0.047, 0.294, c.black);
            for (const offset of [-0.118, -0.06, 0, 0.06, 0.118]) {
              m.block(0, 0.005, offset, 0.277, 0.01, 0.031, c.rubber);
            }
          },
          sign * (z < 0 ? 0.406 : 0.45),
          z < 0 ? 0.018 : -0.11,
        );
      }
    }
    return m.finish();
  }

  // Fabricated I columns, sill bumpers, grouped wiring and lit observation panes.
  function wall(m, index) {
    const accent = index === 1 || index === 2 ? c.warm : c.ice;
    const glazed = index === 3 && tools.port;
    if (glazed) {
      for (const s of sides) m.block(s * 4.53, 3.35, -0.1, 4.01, 6.7, 0.2, c.ceiling);
      m.block(0, 0.348, -0.1, 5.05, 0.696, 0.2, c.ceiling);
      m.block(0, 4.86, -0.1, 5.05, 3.68, 0.2, c.ceiling);
    } else m.block(0, 3.35, -0.1, 13.07, 6.7, 0.2, c.ceiling);
    for (const x of [-4.56, 0, 4.56]) {
      const w = x ? 3.54 : 5.29;
      if (x || !glazed) m.panel(x, 1.696, 0.008, w, 3.116, c.wall);
      m.panel(x, 0.42, 0.012, w, 0.746, c.trim);
      const n = x ? 4 : 6;
      for (let i = 1; (x || !glazed) && i < n; ++i) {
        const u = x + w * (i / n - 0.5);
        m.block(u, 1.714, 0.033, 0.026, 3.04, 0.054, c.blue);
      }
      m.block(x, 0.134, 0.078, w, 0.18, 0.126, c.rubber);
      m.block(x, 0.238, 0.078, w, 0.034, 0.14, c.iron);
      m.block(x, 3.145, 0.077, w, 0.157, 0.135, c.steel);
      m.block(x, 3.036, 0.068, w, 0.053, 0.106, c.seam);
      if (x) {
        m.block(x, 2.78, 0.197, 2.46, 0.133, 0.252, c.trim);
        m.block(x, 2.747, 0.327, 2.211, 0.057, 0.032, c.lamp);
        m.block(x, 2.708, 0.237, 2.26, 0.026, 0.153, c.cool);
      }

      // Each high window has its own mullions and a faint secondary skyline.
      m.panel(x, 4.478, 0.032, w, 2.33, c.night);
      for (let i = 0; i < n; ++i) {
        const u = x + w * ((i + 0.5) / n - 0.5);
        m.panel(u, 4.51, 0.04, w / n - 0.065, 2.18, (i + index) % 3 ? c.glass : c.glassLight);
        m.panel(u, 5.22, 0.044, w / n - 0.07, 0.618, c.glass);
        m.face(
          [
            [u - 0.331, 4.301, 0.049],
            [u - 0.204, 4.301, 0.049],
            [u + 0.36, 4.792, 0.049],
            [u + 0.233, 4.792, 0.049],
          ],
          rgb(0x2a4d64, 8),
          front,
        );
        m.block(u + w / n / 2, 4.476, 0.112, 0.059, 2.33, 0.124, c.steel);
        m.panel(u, 3.76, 0.051, w / n - 0.067, 0.62, c.night);
        for (let b = 0; b < 3; ++b) {
          const h = 0.073 + 0.314 * Math.abs(Math.sin(index * 25 + x + b * 3.1 + i * 0.806));
          const v = u + 0.237 * (b - 1);
          m.panel(v, 4.063 + h / 2, 0.055, 0.231, h, c.night);
          for (let k = 0; k < h / 0.086 - 1; ++k) {
            if ((b + k * 3 + i + index) % 4 === 1) continue;
            const lights = (b + k + i) % 3 ? rgb(0x1e526e, 5) : rgb(0x9b713a, 5);
            m.panel(v - 0.045, 4.118 + 0.086 * k, 0.058, 0.064, 0.023, lights);
            if ((b + i) % 2) m.panel(v + 0.051, 4.118 + 0.086 * k, 0.058, 0.049, 0.023, lights);
          }
        }
      }
      for (const h of [3.36, 4.86, 5.599]) m.block(x, h, 0.118, w, 0.057, 0.138, c.zinc);
      m.block(x, 5.98, 0.096, w, 0.128, 0.162, c.blue);
    }

    for (const x of [-6.36, -2.72, 2.72, 6.36]) {
      m.block(x, 3.275, 0.178, 0.112, 6.55, 0.338, c.steel);
      m.block(x, 3.275, 0.362, 0.279, 6.55, 0.057, c.trim);
      m.block(x, 3.275, 0.396, 0.207, 6.55, 0.028, c.steel);
      m.block(x, 0.326, 0.207, 0.403, 0.652, 0.517, c.trim);
      m.block(x, 0.543, 0.251, 0.408, 0.121, 0.445, c.ochre);
      m.block(x, 2.204, 0.438, 0.116, 2.959, 0.072, c.black);
      m.panel(x, 2.221, 0.477, 0.042, 2.836, accent);
      for (const y of [0.817, 1.46, 2.86, 3.565]) {
        m.block(x, y, 0.477, 0.141, 0.04, 0.027, c.zinc);
      }
      for (const y of [1.01, 2.661, 4.387, 5.514]) {
        for (const sign of sides) {
          m.tube([x + sign * 0.087, y, 0.389], [x + sign * 0.087, y, 0.422], 0.024, c.iron, 6);
        }
      }
      m.beam([x, 4.582, 0.254], [x, 6.383, 1.837], 0.193, 0.204, c.steel);
    }
    for (const y of [3.61, 3.81]) {
      m.tube([-6.39, y, 0.546], [6.39, y, 0.546], 0.063, y < 3.7 ? c.bronze : c.zinc, 10);
      for (let i = -3; i <= 3; ++i) {
        m.tube([i * 1.93 - 0.034, y, 0.546], [i * 1.93 + 0.034, y, 0.546], 0.079, c.iron, 10);
      }
    }
    m.block(0, 5.73, 0.434, 12.93, 0.19, 0.477, c.steel);
    m.block(0, 5.604, 0.556, 12.93, 0.068, 0.467, c.iron);
    for (const s of sides) {
      // Wiring trays, pipe supports and paired electrical circuits at the
      // edge of each service bay. Group the cables where they change level.
      for (const j of [0, 1]) {
        const x = s * (3.039 + j * 0.066);
        m.hose(
          [
            [x, 1.821, 0.146],
            [x, 2.746, 0.146],
            [x + s * 0.021, 2.848, 0.163],
            [x + s * 0.083, 2.917, 0.17],
            [x + s * 0.208, 2.938, 0.171],
            [s * 6.219, 2.938 + j * 0.043, 0.17],
          ],
          0.018,
          j ? c.iron : c.black,
        );
      }
      m.block(s * 3.071, 1.692, 0.137, 0.292, 0.423, 0.216, c.blue);
      m.casing(s * 3.071, 1.692, 0.268, 0.249, 0.379, 0.049, 0.026, c.steel, c.zinc);
      m.panel(s * 3.071, 1.753, 0.296, 0.168, 0.147, c.black);
      m.panel(s * 3.071, 1.796, 0.297, 0.119, 0.022, c.data);
      for (const j of [-1, 0, 1])
        m.panel(s * 3.071 + j * 0.043, 1.719, 0.299, 0.026, 0.031, j ? c.iron : c.signal);
      m.tube([s * 3.071, 1.592, 0.293], [s * 3.071, 1.592, 0.311], 0.056, c.caution, 10);
      m.tube([s * 3.071, 1.592, 0.312], [s * 3.071, 1.592, 0.356], 0.039, c.red, 10);
      for (const x of [3.742, 4.591, 5.427]) m.block(s * x, 2.959, 0.158, 0.041, 0.134, 0.112, c.zinc);
      for (const x of [2.72, 6.339]) {
        m.block(s * x, 3.713, 0.485, 0.091, 0.453, 0.272, c.trim);
        m.block(s * x, 3.711, 0.633, 0.124, 0.389, 0.034, c.zinc);
      }
    }
  }

  function shell() {
    const m = new Fixture();
    walls.forEach(([x, z, yaw], i) => m.at(x, 0, z, yaw, () => wall(m, i)));
    corners.forEach(([x, z, yaw], i) => {
      m.at(x, 0, z, yaw, () => {
        m.block(0, 3.35, -0.108, 4.33, 6.7, 0.22, c.wall);
        m.block(0, 1.83, 0.061, 4.217, 3.66, 0.102, c.trim);
        for (let v = -10; v <= 10; ++v) {
          m.block(v * 0.196, 3.16, 0.133, 0.061, 6.27, 0.064, i % 2 ? c.blue : c.zinc);
        }
        for (const side of sides) {
          m.block(1.884 * side, 2.874, 0.25, 0.203, 5.748, 0.253, c.trim);
          m.panel(1.884 * side, 2.74, 0.382, 0.045, 4.366, i % 2 ? c.warm : c.ice);
        }
        m.block(0, 5.749, 0.354, 4.263, 0.188, 0.441, c.steel);
        m.block(0, 0.168, 0.227, 4.239, 0.336, 0.328, c.rubber);
      });
    });
    return m.finish();
  }

  function ceiling() {
    const m = new Fixture();
    m.block(0, 6.76, 0, 19.12, 0.13, 19.12, c.ceiling);
    for (let i = -9; i <= 9; ++i) m.block(i, 6.61, 0, 0.067, 0.146, 18.994, c.blue);
    for (const z of [-6.36, -2.72, 2.72, 6.36]) {
      for (const y of [5.959, 6.473]) {
        m.block(0, y, z, 18.39, 0.102, 0.164, c.steel);
        m.block(0, y - 0.071, z, 18.39, 0.039, 0.209, c.iron);
      }
      for (let j = 0; j < 26; ++j) {
        const x = (j - 13) * 0.69;
        m.beam(
          [x, j % 2 ? 6.471 : 5.955, z],
          [x + 0.69, j % 2 ? 5.955 : 6.471, z],
          0.067,
          0.084,
          c.zinc,
        );
      }
    }

    // Cable-suspended octagonal softbox, clear of the entire orbit.
    for (let j = 0; j < 8; ++j) {
      const a = (TAU * j) / 8;
      m.at(0, 0, 0, a, () => {
        m.block(0, 4.944, 3.36, 2.784, 0.139, 0.362, c.steel);
        m.block(0, 4.855, 3.36, 2.733, 0.054, 0.308, c.trim);
        m.block(0, 4.822, 3.36, 2.507, 0.026, 0.245, c.lamp);
        m.block(0, 4.909, 3.173, 2.515, 0.056, 0.021, j % 2 ? c.cool : c.ice);
        for (const sign of sides) {
          m.tube([sign * 1.139, 4.95, 3.36], [sign * 1.139, 6.65, 3.36], 0.016, c.zinc, 6);
          m.block(sign * 1.139, 5.044, 3.36, 0.134, 0.091, 0.204, c.trim);
          m.block(sign * 1.139, 6.646, 3.36, 0.119, 0.101, 0.161, c.steel);
        }
      });
    }
    return m.finish();
  }

  Object.assign(tools, { walls, corners, floor, turntable, cradle, shell, ceiling });
})();
