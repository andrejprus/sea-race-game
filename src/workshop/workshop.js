(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const {
    Fixture,
    color: c,
    frame,
    front,
    TAU,
    walls,
    corners,
    floor,
    turntable,
    cradle,
    shell,
    ceiling,
    crest,
    shutter,
    port,
    harbour,
    cabinet,
    bench,
    locker,
    monitor,
    rack,
    equipmentWall,
    helmetBench,
    rescueStand,
    can,
    caster,
  } = race.workshopTools;
  delete race.workshopTools;
  const sides = [-1, 1];
  const quarter = Math.PI / 2;

  // Spare trailer wheels. A shaped carcass, paired grooves and angled tread
  // blocks surround a recessed five-spoke hub with individually fitted lugs.
  function wheel(m, alloy) {
    m.at(
      0,
      0,
      0,
      0,
      () => {
        m.band(
          [
            [0.216, -0.11],
            [0.292, -0.125],
            [0.332, -0.104],
            [0.348, -0.082],
            [0.35, 0.082],
            [0.332, 0.104],
            [0.292, 0.125],
            [0.216, 0.11],
            [0.216, -0.11],
          ],
          c.rubber,
          24,
        );
        for (const sign of sides) {
          m.band(
            [
              [0.351, sign * 0.028 - 0.007],
              [0.351, sign * 0.028 + 0.007],
            ],
            c.black,
            24,
          );
          for (let i = 0; i < 24; ++i) {
            m.at(0, 0, 0, (i * TAU) / 24, () => {
              m.face(
                [
                  [-0.028, sign * 0.009, 0.352],
                  [0.017, sign * 0.009, 0.352],
                  [0.04, sign * 0.084, 0.352],
                  [-0.005, sign * 0.084, 0.352],
                ],
                c.tread,
                front,
              );
            });
          }
        }
      },
      0,
      quarter,
    );
    m.rim(0, 0, 0.126, 0.302, 0.288, c.tread);
    m.rim(0, 0, 0.124, 0.277, 0.271, c.tread);
    // Paired balance marks and embossed shoulder blocks.
    for (const side of sides) {
      for (let j = -3; j <= 3; ++j) {
        m.at(
          0,
          0,
          0,
          0,
          () => {
            m.panel(0, side * 0.305, 0.125, 0.027, 0.014, j === 0 ? c.stripe : c.tread);
          },
          j * 0.133,
        );
      }
    }
    m.rim(0, 0, 0.117, 0.236, 0.21, alloy ? c.chrome : c.zinc);
    m.tube([0, 0, -0.093], [0, 0, 0.113], 0.218, c.trim, 24, 0.21, false);
    m.tube([0, 0, -0.094], [0, 0, -0.083], 0.219, c.shadow, 24);
    if (!alloy) return;
    m.tube([0, 0, -0.062], [0, 0, 0.038], 0.174, c.iron, 16);
    m.tube([0, 0, 0.027], [0, 0, 0.106], 0.081, c.zinc, 12);
    m.tube([0, 0, 0.094], [0, 0, 0.116], 0.037, c.chrome, 10);
    for (let j = 0; j < 5; ++j) {
      m.at(
        0,
        0,
        0,
        0,
        () => {
          m.extrude(
            [
              [-0.036, 0.058, 0.081],
              [0.019, 0.051, 0.081],
              [0.049, 0.213, 0.057],
              [-0.044, 0.213, 0.057],
            ],
            [0, 0, 0.023],
            c.iron,
            c.zinc,
          );
          m.tube([0, 0.057, 0.105], [0, 0.057, 0.119], 0.012, c.chrome, 6);
        },
        (TAU * j) / 5,
      );
    }
  }

  function spares(m, paint) {
    for (const side of sides) {
      const x = side * 1.287;
      for (const z of [0.32, 0.915]) {
        m.block(x, 1.175, z, 0.073, 2.35, 0.072, c.steel);
        m.block(x, 0.046, z, 0.126, 0.092, 0.158, c.zinc);
      }
      m.beam([x, 0.129, 0.312], [x, 1.111, 0.932], 0.05, 0.049, c.iron);
    }
    for (let j = 0; j < 2; ++j) {
      const y = 0.156 + j * 0.952;
      for (const z of [0.423, 0.8]) m.block(0, y, z, 2.639, 0.091, 0.092, paint);
      for (let i = -1; i <= 1; ++i) {
        m.at(i * 0.81, y + 0.39, 0.619, 0, () => wheel(m, j === 0 || !i));
        m.panel(i * 0.81, y, 0.85, 0.242, 0.043, c.stencil);
      }
    }
    m.block(0, 2.24, 0.607, 2.651, 0.11, 0.683, paint);
    m.block(0, 2.169, 0.79, 2.415, 0.047, 0.124, c.cool);
    m.beam([-1.242, 0.15, 0.334], [1.242, 2.218, 0.334], 0.041, 0.039, c.zinc);
  }

  function gauge(m, x, y, z) {
    m.tube([x, y, z - 0.076], [x, y, z], 0.086, c.zinc, 16);
    m.tube([x, y, z], [x, y, z + 0.008], 0.072, c.stencil, 16);
    m.rim(x, y, z + 0.011, 0.083, 0.069, c.chrome, 16);
    for (let j = 0; j < 8; ++j) {
      const a = j * 0.636 - 0.622;
      m.panel(
        x + 0.056 * Math.cos(a),
        y + 0.056 * Math.sin(a),
        z + 0.012,
        0.009,
        0.009,
        j < 2 ? c.red : c.black,
      );
    }
    m.beam([x - 0.018, y - 0.021, z + 0.014], [x + 0.033, y + 0.037, z + 0.014], 0.009, 0.008, c.red);
  }

  function reel(m, x, y, z, paint) {
    m.block(x, y, z / 2, 0.14, 0.275, z, c.zinc);
    m.tube([x, y, z - 0.105], [x, y, z + 0.041], 0.132, c.iron, 12);
    m.rim(x, y, z + 0.058, 0.266, 0.223, c.zinc);
    m.tube([x, y, z + 0.014], [x, y, z + 0.086], 0.087, paint, 12);
    const points = [];
    for (let i = 0; i <= 64; ++i) {
      const a = (-TAU * i) / 16;
      const r = 0.212 + 0.033 * Math.cos(a);
      points.push([x + r * Math.sin(a), y - 0.058 + r * Math.cos(a), z - 0.004 + i * 0.0022]);
    }
    points.push(
      [x - 0.164, y + 0.131, z + 0.166],
      [x - 0.273, y - 0.047, z + 0.181],
      [x - 0.345, y - 0.533, z + 0.174],
      [x - 0.326, y - 0.633, z + 0.17],
      [x - 0.28, y - 0.697, z + 0.144],
    );
    m.hose(points, 0.018, paint);
    m.tube(points.at(-2), points.at(-1), 0.027, c.chrome);
  }

  function compressor(m) {
    for (const side of sides) caster(m, side * 0.56, 0.721);
    // Air receiver, motor, finned pump and belt guard.
    m.block(0, 0.202, 0.711, 1.463, 0.111, 0.52, c.zinc);
    m.tube([-0.589, 0.49, 0.665], [0.589, 0.49, 0.665], 0.253, c.orange, 20);
    for (const side of sides) {
      const x = side * 0.577;
      m.tube([x, 0.49, 0.665], [x + side * 0.123, 0.49, 0.665], 0.253, c.orange, 20, 0.17);
      m.tube(
        [x + side * 0.123, 0.49, 0.665],
        [x + side * 0.151, 0.49, 0.665],
        0.17,
        c.ochre,
        20,
        0.061,
      );
      m.tube([x - 0.026, 0.49, 0.665], [x + 0.026, 0.49, 0.665], 0.256, c.zinc, 20);
    }
    m.block(0, 0.763, 0.635, 1.19, 0.079, 0.369, c.trim);
    m.tube([-0.512, 0.943, 0.661], [-0.046, 0.943, 0.661], 0.145, c.zinc, 12);
    for (let j = 0; j < 6; ++j) {
      const x = 0.178 + 0.043 * j;
      m.block(x, 0.978, 0.652, 0.023, 0.34, 0.316, j % 2 ? c.zinc : c.iron);
    }
    m.casing(-0.03, 0.921, 0.856, 0.716, 0.227, 0.072, 0.089, c.ochre, c.trim);
    for (const x of [-0.26, 0.209]) m.rim(x, 0.92, 0.895, 0.074, 0.059, c.zinc, 12);
    m.hose(
      [
        [0.33, 1.119, 0.633],
        [0.36, 1.215, 0.627],
        [0.48, 1.219, 0.629],
        [0.633, 1.135, 0.632],
        [0.665, 0.639, 0.641],
      ],
      0.022,
      c.bronze,
    );
    m.block(-0.387, 1.128, 0.666, 0.141, 0.161, 0.102, c.iron);
    gauge(m, -0.387, 1.232, 0.766);
    reel(m, -0.78, 1.847, 0.374, c.ochre);
    reel(m, 0.037, 1.847, 0.374, c.cyan);
    m.hose(
      [
        [-0.243, 1.148, 0.518],
        [-0.293, 1.04, 0.529],
        [-0.401, 0.977, 0.565],
        [-0.558, 0.882, 0.581],
        [-0.633, 0.679, 0.614],
      ],
      0.014,
      c.cyan,
    );
    m.hose(
      [
        [-1.061, 1.157, 0.517],
        [-1.015, 0.82, 0.473],
        [-0.877, 0.561, 0.459],
        [-0.693, 0.472, 0.541],
      ],
      0.015,
      c.ochre,
    );
  }

  // High-pressure cylinders are secured with a common rail. Small valves,
  // instrument faces and flexible lines remain legible above the worktop.
  function cylinders(m) {
    m.block(0, 0.081, 0.532, 1.375, 0.161, 0.688, c.trim);
    for (const s of sides) m.block(s * 0.649, 0.782, 0.507, 0.064, 1.513, 0.071, c.zinc);
    for (let j = -1; j <= 1; ++j) {
      const x = 0.411 * j,
        y = j ? 1.335 : 1.504;
      m.skin(
        [
          [0.167, 0.137, 0.137, 0.572, x],
          [0.21, 0.17, 0.17, 0.572, x],
          [y - 0.145, 0.17, 0.17, 0.572, x],
          [y - 0.05, 0.139, 0.139, 0.572, x],
          [y, 0.061, 0.061, 0.572, x],
        ],
        j === 1 ? c.cyan : j ? c.red : c.steel,
        12,
      );
      m.tube([x, y - 0.373, 0.572], [x, y - 0.262, 0.572], 0.171, c.stencil, 12);
      m.tube([x, y, 0.572], [x, y + 0.13, 0.572], 0.043, c.bronze);
      m.tube([x, y + 0.13, 0.572], [x, y + 0.161, 0.572], 0.093, c.ochre, 10);
      gauge(m, x, y + 0.071, 0.739);
      m.hose(
        [
          [x + 0.021, y + 0.063, 0.549],
          [x + 0.105, y + 0.064, 0.557],
          [x + 0.163, y - 0.031, 0.552],
          [x + 0.176, 0.332, 0.534],
        ],
        0.018,
        c.black,
      );
    }
    m.block(0, 0.806, 0.811, 1.351, 0.079, 0.038, c.iron);
    m.block(0, 0.803, 0.836, 0.331, 0.064, 0.021, c.caution);
  }

  // A cutaway pump on a service stand ties the shop equipment to waterjets.
  function impeller(m, scale, paint) {
    for (let j = 0; j < 7; ++j) {
      m.at(
        0,
        0,
        0,
        0,
        () => {
          const p = (x, y, z) => [scale * x, scale * y, scale * z];
          m.extrude(
            [
              p(-0.118, 0.115, 0),
              p(0.04, 0.087, 0.063),
              p(0.223, 0.43, 0.09),
              p(0.124, 0.76, 0.045),
              p(-0.135, 0.832, -0.018),
              p(-0.223, 0.483, -0.068),
            ],
            p(0, 0, 0.032),
            paint,
            c.zinc,
          );
        },
        (TAU * j) / 7,
      );
    }
    m.tube([0, 0, -0.045 * scale], [0, 0, 0.126 * scale], 0.206 * scale, c.trim, 16, 0.146 * scale);
    m.tube([0, 0, 0.126 * scale], [0, 0, 0.148 * scale], 0.081 * scale, c.chrome, 8);
  }

  function pump(m) {
    for (const side of sides) {
      m.beam([side * 0.68, 0.117, 0.68], [side * 0.303, 0.793, 0.68], 0.073, 0.329, c.ochre);
      m.block(side * 0.641, 0.089, 0.701, 0.249, 0.139, 0.92, c.steel);
    }
    m.tube([0, 0.893, 0.208], [0, 0.893, 0.86], 0.314, c.steel, 24, 0.503);
    m.tube([0, 0.893, 0.846], [0, 0.893, 1.128], 0.514, c.zinc, 24, 0.552, false);
    m.tube([0, 0.893, 0.857], [0, 0.893, 0.879], 0.518, c.black, 24);
    m.rim(0, 0.893, 1.129, 0.604, 0.526, c.chrome, 32);
    m.rim(0, 0.893, 1.131, 0.518, 0.489, c.ochre, 32);
    for (let i = 0; i < 16; ++i) {
      const x = 0.563 * Math.cos((i * TAU) / 16),
        y = 0.893 + 0.563 * Math.sin((i * TAU) / 16);
      m.tube([x, y, 1.119], [x, y, 1.151], 0.022, c.zinc, 6);
    }
    m.at(0, 0.893, 1.013, 0, () => impeller(m, 0.553, c.chrome));
  }

  function extractor(m, x) {
    m.casing(x, 1.681, 0.284, 2.117, 2.201, 0.266, 0.257, c.steel, c.zinc);
    m.tube([x, 1.681, 0.411], [x, 1.681, 0.492], 0.987, c.shadow, 36);
    m.tube([x, 1.681, 0.466], [x, 1.681, 0.821], 0.961, c.trim, 36, 0.957, false);
    m.rim(x, 1.681, 0.829, 1.006, 0.913, c.zinc, 40);
    m.rim(x, 1.681, 0.834, 0.948, 0.915, c.cyan, 40);
    for (const r of [0.251, 0.491, 0.724, 0.884]) m.rim(x, 1.681, 0.807, r, r - 0.016, c.steel, 36);
    for (let j = 0; j < 8; ++j) {
      const a = (j * TAU) / 8;
      m.tube(
        [x, 1.681, 0.827],
        [x + 0.93 * Math.cos(a), 1.681 + 0.93 * Math.sin(a), 0.827],
        0.014,
        c.zinc,
        6,
      );
    }
    m.tube([x, 1.681, 0.778], [x, 1.681, 0.868], 0.171, c.trim, 12);
  }

  function extinguisher(m) {
    m.block(0, 0.729, 0.263, 0.353, 1.456, 0.227, c.trim);
    m.panel(0, 1.283, 0.38, 0.291, 0.317, c.red);
    m.panel(0, 1.281, 0.384, 0.078, 0.199, c.white);
    m.panel(0, 1.281, 0.386, 0.192, 0.076, c.white);
    m.block(0, 0.183, 0.431, 0.304, 0.04, 0.421, c.zinc);
    m.skin(
      [
        [0.196, 0.099, 0.099, 0.497],
        [0.232, 0.119, 0.119, 0.497],
        [0.791, 0.119, 0.119, 0.497],
        [0.827, 0.101, 0.101, 0.497],
        [0.872, 0.052, 0.052, 0.497],
      ],
      c.red,
      14,
    );
    m.tube([0, 0.486, 0.497], [0, 0.695, 0.497], 0.12, c.stencil, 14);
    m.tube([0, 0.868, 0.497], [0, 0.942, 0.497], 0.044, c.bronze);
    m.block(-0.036, 0.949, 0.502, 0.207, 0.026, 0.063, c.iron);
    m.beam([0.025, 0.953, 0.497], [-0.135, 1.036, 0.497], 0.025, 0.041, c.black);
    m.hose(
      [
        [0.035, 0.887, 0.5],
        [0.107, 0.887, 0.5],
        [0.157, 0.824, 0.497],
        [0.176, 0.714, 0.485],
        [0.173, 0.462, 0.478],
      ],
      0.017,
      c.black,
    );
    m.tube([0.173, 0.486, 0.478], [0.173, 0.321, 0.478], 0.019, c.black, 8, 0.048);
  }

  function serviceCase(m) {
    m.casing(0, 0.153, 0, 0.726, 0.294, 0.476, 0.038, c.trim, c.black);
    m.casing(0, 0.311, 0, 0.747, 0.081, 0.485, 0.024, c.steel, c.trim);
    for (const k of [-1, 1]) {
      m.block(k * 0.251, 0.179, 0, 0.038, 0.335, 0.485, c.zinc);
      m.block(k * 0.251, 0.257, 0.257, 0.071, 0.085, 0.03, c.chrome);
      m.block(k * 0.251, 0.269, 0.274, 0.04, 0.019, 0.021, c.trim);
    }
    m.block(0, 0.247, 0.245, 0.247, 0.062, 0.025, c.rubber);
    m.block(0, 0.236, 0.284, 0.182, 0.039, 0.061, c.iron);
    m.panel(0, 0.113, 0.242, 0.232, 0.057, c.stencil);
    for (let j = -4; j <= 4; ++j) m.panel(0.022 * j, 0.113, 0.245, 0.009, 0.048, c.black);
  }

  function floorHose(m) {
    const path = [
      [-0.271, 0.609, -0.483],
      [-0.462, 0.161, -0.427],
      [-0.431, 0.074, -0.295],
    ];
    for (let i = 0; i <= 40; ++i) {
      const a = (TAU * i) / 20 - quarter;
      const radius = 0.354 + 0.0026 * i;
      path.push([radius * Math.sin(a), 0.024 + 0.0007 * i, radius * Math.cos(a)]);
    }
    path.push(
      [-0.386, 0.046, 0.262],
      [-0.206, 0.026, 0.462],
      [0.137, 0.026, 0.55],
      [0.466, 0.027, 0.491],
    );
    m.hose(path, 0.021, c.black, 7);
    m.tube(path.at(-2), path.at(-1), 0.024, c.ochre, 8);
    m.tube(path.at(-1), [0.571, 0.027, 0.473], 0.026, c.chrome, 6);
  }

  function rotor(x, sign) {
    const m = new Fixture();
    impeller(m, 1.035, c.iron);
    const batch = m.finish();
    batch.matrix = (time) => frame(-8.88, 1.681, -x, quarter, time * sign * 2.24);
    return batch;
  }

  // An overhead bridge hoist is parked over the service aisle, outside the
  // six-and-a-half metre orbit. The hook pivots from its cable attachment.
  function crane() {
    const m = new Fixture();
    // Paired runways carry the bridge on four flanged wheels.
    for (const sign of sides) {
      const x = sign * 6.026;
      m.block(x, 5.282, 0, 0.147, 0.453, 17.42, c.ochre);
      for (const h of [5.016, 5.555]) m.block(x, h, 0, 0.392, 0.097, 17.69, c.zinc);
      for (const z of [-8.441, -4.839, 0, 4.839, 8.441]) {
        m.block(x, 6.097, z, 0.171, 1.193, 0.114, c.iron);
        m.block(x, 5.63, z, 0.378, 0.087, 0.313, c.trim);
        m.beam([x, 6.51, z], [x + 0.657 * sign, 6.641, z], 0.085, 0.087, c.steel);
      }
      m.block(x, 4.871, 7.63, 0.468, 0.249, 1.327, c.trim);
      for (const z of [7.166, 8.099]) {
        m.tube([x - 0.236, 4.861, z], [x + 0.245, 4.861, z], 0.126, c.zinc, 12);
        m.tube([x - 0.248, 4.861, z], [x + 0.253, 4.861, z], 0.052, c.iron, 10);
      }
      m.block(x, 4.47, 7.63, 0.207, 0.611, 0.556, c.steel);
    }
    m.block(0, 4.521, 7.63, 12.201, 0.452, 0.236, c.ochre);
    for (const h of [4.261, 4.782]) m.block(0, h, 7.63, 12.263, 0.079, 0.498, c.iron);
    for (let j = -8; j <= 8; ++j) {
      m.block(0.735 * j, 4.512, 7.494, 0.052, 0.455, 0.082, c.orange);
      m.block(0.735 * j, 4.512, 7.484, 0.109, 0.106, 0.112, c.zinc);
    }
    m.at(-2.039, 4.28, 7.633, Math.PI, () => {
      m.casing(0, 0.016, 0, 1.531, 0.673, 0.864, 0.124, c.orange, c.ochre);
      m.casing(0, -0.397, 0, 0.906, 0.283, 0.585, 0.082, c.zinc, c.trim);
      for (const sign of sides) {
        m.tube([sign * 0.509, 0.01, 0.408], [sign * 0.509, 0.01, 0.474], 0.179, c.trim, 14);
        m.tube([sign * 0.509, 0.01, 0.472], [sign * 0.509, 0.01, 0.492], 0.084, c.iron, 8);
      }
      for (let j = -2; j <= 2; ++j) {
        const x = j * 0.119;
        m.beam([x - 0.053, -0.133, 0.437], [x + 0.053, 0.129, 0.437], 0.069, 0.012, c.trim);
      }
      m.block(0, -0.555, 0, 0.637, 0.07, 0.443, c.black);
    });
    return m.finish();
  }

  function hook() {
    const m = new Fixture();
    for (const side of sides) m.tube([side * 0.183, 0, 0], [side * 0.139, -1.132, 0], 0.017, c.iron, 6);
    m.tube([0, -1.091, -0.073], [0, -1.091, 0.081], 0.147, c.zinc, 12);
    m.casing(0, -1.102, 0.089, 0.344, 0.362, 0.052, 0.073, c.orange, c.ochre);
    m.tube([0, -1.102, 0.111], [0, -1.102, 0.149], 0.075, c.chrome, 8);
    m.tube([0, -1.27, 0], [0, -1.396, 0], 0.046, c.zinc, 8);
    m.hose(
      [
        [0, -1.346, 0],
        [-0.026, -1.403, 0],
        [-0.111, -1.468, 0],
        [-0.121, -1.554, 0],
        [-0.068, -1.617, 0],
        [0.016, -1.643, 0],
        [0.099, -1.592, 0],
        [0.122, -1.481, 0],
      ],
      0.04,
      c.iron,
      9,
    );
    m.tube([0.109, -1.514, 0], [0.013, -1.392, 0], 0.009, c.caution, 6);
    const batch = m.finish();
    batch.matrix = (time) => frame(-2.039, 3.719, 7.633, Math.PI, 0.043 * Math.sin(time * 1.37));
    return batch;
  }

  function wallEquipment([x, z, yaw], index) {
    const m = new Fixture();
    m.at(x, 0, z, yaw, () => {
      if (index === 0) {
        bench(m);
        helmetBench?.(m);
        m.at(4.576, 0, 0, 0, () => spares(m, c.orange));
        locker(m, -5.22, c.steel);
        if (equipmentWall) m.at(-3.793, 0, 0, 0, () => equipmentWall(m));
        else locker(m, -3.839, c.blue);
        cabinet(m, 3.773, 1.729, 1.109, c.red, true);
        can(m, 3.729, 1.075, 1.68, c.ochre);
        if (!equipmentWall) {
          m.at(-3.64, 0, 1.455, 0.14, () => serviceCase(m));
          m.at(-4.449, 0, 1.393, -0.067, () => serviceCase(m));
          m.at(-4.449, 0.36, 1.393, 0.009, () => serviceCase(m));
        }
      } else if (index === 1) {
        shutter(m, 1);
        m.at(-4.046, 0, 0, 0, () => compressor(m));
        m.at(-5.596, 0, 0, 0, () => cylinders(m));
        m.at(4.51, 0, 0, 0, () => pump(m));
        monitor(m, 4.495, 2.046, 0.352);
        m.at(3.256, 0, 0, 0, () => extinguisher(m));
        m.at(-3.882, 0, 1.42, 0, () => floorHose(m));
        m.at(5.569, 0, 1.138, 0.102, () => serviceCase(m));
      } else if (index === 2) {
        for (const s of sides) extractor(m, s * 1.172);
        m.at(4.516, 0, 0, 0, () => spares(m, c.cyan));
        locker(m, -5.217, c.steel);
        locker(m, -3.823, c.ochre);
        cabinet(m, 2.586, 1.536, 1.139, c.orange, true);
        m.at(4.309, 0, 1.635, -0.167, () => serviceCase(m));
      } else {
        if (port) port(m);
        else shutter(m, 2);
        m.at(-4.431, 0, 0, 0, () => pump(m));
        m.at(4.466, 0, 0, 0, () => compressor(m));
        monitor(m, -4.429, 2.023, 0.352);
        cabinet(m, -5.541, 1.604, 1.013, c.steel, true);
        m.at(-3.259, 0, 0, 0, () => extinguisher(m));
        m.at(4.642, 0, 1.427, 0, () => floorHose(m));
      }
    });
    return m.finish();
  }

  function cornerEquipment() {
    const m = new Fixture();
    corners.forEach(([x, z, yaw], index) => {
      m.at(x, 0, z, yaw, () => {
        if (index === 0) {
          crest(m);
          for (const side of sides) cabinet(m, 0.804 * side, 0.694, 1.579, c.blue);
        } else if (index === 2) {
          for (const side of sides) {
            locker(m, 0.701 * side, c.steel);
            reel(m, 0.712 * side, 3.372, 0.32, side > 0 ? c.orange : c.cyan);
          }
        } else {
          cabinet(m, -0.777, 0.694, 1.52, c.ochre);
          monitor(m, -0.781, 1.866, 0.442);
          if (index === 3 && rescueStand) m.at(1.008, 0, 0.749, -0.212, () => rescueStand(m));
          else {
            m.at(0.774, 0, 0.23, 0, () => cylinders(m));
            reel(m, 0.693, 2.599, 0.386, c.black);
          }
        }
      });
    });
    return m.finish();
  }

  // Oscilloscope cursor follows the sampled pressure wave painted on the
  // diagnostic panel above the exposed waterjet in bay 01.
  function scanner() {
    const m = new Fixture();
    m.panel(0, 0, 0, 0.009, 0.161, c.data);
    m.panel(0, 0, 0.003, 0.026, 0.026, c.warm);
    const batch = m.finish();
    batch.matrix = (time) => {
      const f = 8.5 + 8.5 * Math.sin(time * 1.93);
      const sample = (i) => 2.122 + 0.045 * Math.sin(i * 0.605) + 0.013 * (i % 3);
      const i = Math.floor(f);
      const y = sample(i) + (f - i) * (sample(i + 1) - sample(i));
      return frame(-4.062 - f * 0.035, y, 9.068, Math.PI);
    };
    return batch;
  }

  // Place the background in the same frame in both renderers. Only the
  // animated fixtures need a matrix product on distant tuning views.
  function backdrop(batch) {
    const motion = batch.matrix;
    batch.placement = (time, room) => {
      if (!motion) return room ?? race.math.identity;
      const local = motion(time);
      return room ? race.math.multiply(room, local) : local;
    };
    return batch;
  }
  const fixed = () => race.math.identity;

  race.createWorkshop = function createWorkshop() {
    return {
      batches: [
        backdrop(floor()),
        { ...turntable(), placement: fixed },
        { ...cradle(), placement: fixed },
        backdrop(shell()),
        backdrop(ceiling()),
        ...walls.map(wallEquipment).map(backdrop),
        backdrop(cornerEquipment()),
        backdrop(crane()),
        backdrop(rotor(-1.172, 1)),
        backdrop(rotor(1.172, -1)),
        backdrop(hook()),
        backdrop(scanner()),
        ...(rack ? [backdrop(rack())] : []),
        ...(harbour ? harbour().map(backdrop) : []),
      ],
    };
  };
})();
