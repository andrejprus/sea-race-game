(() => {
  "use strict";

  const tools = globalThis.SeaRace.craftTools;
  const { Mesh, palette: p, add, oval } = tools;
  const sides = [-1, 1];
  const up = [0, 1, 0],
    aft = [0, 0, -1],
    fore = [0, 0, 1];
  const pi = Math.PI;

  // Anchor points are shared by the mounted gear and the limb solver.
  // Shins and forearms end inside the ankle cuffs and glove gauntlets.
  const rig = {
    ankle: (s) => [s * 0.371, 0.358, -0.408],
    grip: (s) => [s * 0.381, 0.069, -0.104],
    handlebar: [0, 0.974, 0.401],
    hip: (s) => [s * 0.127, 0.005, -0.014],
    shoulder: (s) => [s * 0.22, 0.488, 0],
    neck: [0, 0.598, 0.05],
    thigh: 0.438,
    shin: 0.431,
    upperArm: 0.324,
    forearm: 0.347,
  };

  function inflate(profile, offset) {
    return profile.map(([y, x, z, ...rest]) => [y, x + offset, z + offset, ...rest]);
  }

  function mirroredPanel(mesh, profile, color, side, starts, ends, count, shape = 1) {
    const mirror = (a) => a.map((x) => -x);
    if (side > 0) mesh.panel(profile, color, starts, ends, count, shape);
    else mesh.panel(profile, color, mirror(ends), mirror(starts), count, shape);
  }

  function boots(mesh, side) {
    for (const s of sides) {
      if (side && side !== s) continue;
      const [x, y, z] = rig.ankle(s);
      const stations = [
        [0.263, 0.07, 0.139, z + 0.057, x],
        [0.285, 0.074, 0.146, z + 0.062, x],
        [0.309, 0.075, 0.14, z + 0.057, x],
        [0.336, 0.07, 0.126, z + 0.05, x],
        [0.36, 0.061, 0.082, z + 0.018, x],
        [0.412, 0.064, 0.071, z, x],
      ];
      mesh.skin(stations.slice(0, 2), p.rubber, 12, 0.68);
      mesh.skin(stations.slice(1), p.suit, 12, 0.79);
      mesh.skin(
        [
          [0.29, 0.076, 0.145, z + 0.06, x],
          [0.298, 0.077, 0.144, z + 0.06, x],
        ],
        p.chalk,
        12,
        0.7,
        false,
      );
      mesh.skin(
        [
          [y + 0.012, 0.075, 0.081, z + 0.008, x],
          [y + 0.046, 0.075, 0.079, z + 0.004, x],
        ],
        p.rubber,
        12,
        0.83,
      );
      mesh.skin(
        [
          [y + 0.032, 0.077, 0.081, z + 0.005, x],
          [y + 0.045, 0.077, 0.081, z + 0.005, x],
        ],
        p.jacket,
        12,
        0.83,
        false,
      );
      mesh.tube([x - 0.058, 0.324, z + 0.153], [x + 0.058, 0.324, z + 0.153], 0.011, p.rubber, 6);
      mesh.blob([x + s * 0.06, y, z], [0.018, 0.035, 0.031], p.graphite, 8, 4);
      for (let i = 0; i < 3; i++) {
        mesh.tube(
          [x - 0.04, 0.336 + i * 0.009, z + 0.134 - i * 0.021],
          [x + 0.04, 0.336 + i * 0.009, z + 0.134 - i * 0.021],
          0.005,
          p.graphite,
          5,
        );
      }
    }
  }

  function handlebar(vehicle, showRider = true, hand, detail) {
    const mesh = new Mesh();
    mesh.tube([0, -0.048, 0], [0, 0.052, -0.012], 0.082, p.trim, 12, 0.07);
    mesh.tube([-0.112, 0.025, 0], [0.112, 0.025, 0], 0.033, p.rubber);
    mesh.extrude(
      [
        [-0.089, -0.008, -0.048],
        [0.089, -0.008, -0.048],
        [0.116, 0.063, 0],
        [-0.116, 0.063, 0],
      ],
      [0, 0.014, -0.013],
      p.hull,
      p.team,
    );
    mesh.face(
      [
        [-0.073, 0.021, -0.055],
        [0.073, 0.021, -0.055],
        [0.09, 0.071, -0.022],
        [-0.09, 0.071, -0.022],
      ],
      p.darkGlass,
      [0, 1, -1],
    );
    for (let i = 0; i < 7; i++) {
      const x = -0.058 + i * 0.017;
      mesh.tube([x, 0.038, -0.049], [x + 0.006, 0.056, -0.038], 0.003, i < 5 ? p.blue : p.red, 4);
    }
    for (const s of sides) {
      const grip = (x) => [s * x, 0.052, -0.078];
      mesh.tube([s * 0.083, 0.025, 0], grip(0.228), 0.024, p.metal, 8, 0.019);
      mesh.tube(grip(0.222), grip(0.469), 0.021, p.rubber, hand ? 20 : 8);
      mesh.tube(grip(0.218), grip(0.279), 0.041, p.trim, 8, 0.037);
      mesh.tube(grip(0.279), grip(0.294), 0.045, p.team, 8);
      mesh.tube(grip(0.455), grip(0.479), 0.029, p.metal, hand ? 24 : 8);
      mesh.pipe(
        [
          [s * 0.257, 0.056, -0.079],
          [s * 0.298, 0.063, -0.011],
          [s * 0.439, 0.056, -0.02],
        ],
        0.008,
        p.metal,
      );
      mesh.pipe(
        [
          [s * 0.257, 0.043, -0.086],
          [s * 0.245, -0.045, -0.054],
          [s * 0.088, -0.074, 0.008],
        ],
        0.009,
        p.rubber,
      );
      if (vehicle === 1) {
        // Wraparound deflectors on the short, wide slalom ski.
        const guard = [
          [
            [0.245, 0.044, -0.018],
            [0.257, 0.099, -0.007],
          ],
          [
            [0.318, 0.009, 0.004],
            [0.327, 0.131, 0.03],
          ],
          [
            [0.448, 0.014, -0.01],
            [0.427, 0.125, 0.017],
          ],
          [
            [0.496, 0.029, -0.068],
            [0.482, 0.092, -0.058],
          ],
        ].map((pair) => pair.map(([x, y, z]) => [s * x, y, z]));
        mesh.grid(guard, p.enamel, fore);
        mesh.grid(
          guard.map((pair) => pair.map((v) => add(v, [0, 0, -0.006]))),
          p.hull,
          aft,
        );
        mesh.pipe(
          guard.map((pair) => pair[1]),
          0.009,
          p.team,
        );
        mesh.pipe(
          guard.map((pair) => pair[0]),
          0.011,
          p.rubber,
        );
        mesh.tube(grip(0.475), guard.at(-1)[0], 0.012, p.graphite);
      }

      if (!showRider) continue;
      if (hand) {
        hand(mesh, s, detail);
        continue;
      }
      // Finger loops wrap the grip. Knuckle protectors face the wind.
      mesh.blob([s * 0.373, 0.072, -0.089], [0.074, 0.053, 0.061], p.suit, 10, 5);
      mesh.blob(rig.grip(s), [0.058, 0.059, 0.062], p.carbon, 10, 5);
      mesh.blob([s * 0.325, 0.035, -0.095], [0.024, 0.031, 0.043], p.suit, 7, 4);
      for (let i = 0; i < 4; i++) {
        const x = s * (0.333 + i * 0.026);
        const y = 0.098 - Math.abs(1.5 - i) * 0.007;
        mesh.tube([x, y, -0.061], [x, 0.031, -0.05], 0.014, p.rubber, 6, 0.012);
        mesh.tube(
          [x, y + 0.007, -0.061],
          [x, y - 0.001, -0.042],
          0.012,
          i === 0 ? p.enamel : p.graphite,
          6,
          0.011,
        );
      }
      mesh.blob([s * 0.376, 0.117, -0.1], [0.054, 0.012, 0.032], p.trim, 8, 4);
      mesh.pipe(
        [
          [s * 0.335, 0.117, -0.081],
          [s * 0.381, 0.132, -0.092],
          [s * 0.421, 0.118, -0.083],
        ],
        0.005,
        p.chalk,
        5,
      );
    }
    return mesh;
  }

  function legs(s) {
    const thigh = new Mesh(),
      shin = new Mesh();
    const thighProfile = [
      [-0.049, 0.045, 0.053],
      [-0.015, 0.078, 0.08],
      [0.041, 0.093, 0.091],
      [0.112, 0.094, 0.103],
      [0.214, 0.102, 0.113],
      [0.327, 0.116, 0.117],
      [0.413, 0.111, 0.107],
      [0.463, 0.091, 0.094],
      [0.491, 0.046, 0.052],
    ];
    thigh.skin(thighProfile, p.suit, 12);
    const panel = inflate(thighProfile.slice(1, 7), 0.004);
    mirroredPanel(
      thigh,
      panel,
      p.carbon,
      s,
      [0.64, 0.29, 0.14, 0.21, 0.71, 0.98],
      [1.73, 1.99, 2.16, 2.57, 2.41, 2.05],
      6,
    );
    mirroredPanel(
      thigh,
      inflate(panel, 0.004),
      p.jacket,
      s,
      [1.06, 0.83, 0.67, 0.91, 1.49, 1.94],
      [1.18, 1.19, 1.18, 1.22, 1.79, 2.03],
      2,
    );
    mirroredPanel(
      thigh,
      inflate(panel.slice(1, 5), 0.005),
      p.chalk,
      s,
      [1.36, 1.23, 1.39, 1.88],
      [1.41, 1.38, 1.65, 1.94],
      2,
    );
    mirroredPanel(
      thigh,
      inflate(panel, 0.006),
      p.graphite,
      s,
      [2.26, 2.23, 2.33, 2.66, 2.69, 2.29],
      [2.62, 2.73, 2.74, 2.94, 2.8, 2.51],
      3,
    );
    // Corrugated stretch fabric above the knee armour.
    for (let i = 0; i < 3; i++) {
      const y = 0.074 + i * 0.019;
      const r = 0.1 + i * 0.001;
      thigh.panel(
        [
          [y, r, r],
          [y + 0.004, r + 0.001, r + 0.006],
          [y + 0.01, r, r],
        ],
        p.carbon,
        -0.75,
        0.75,
        4,
      );
    }

    const calf = [
      [-0.023, 0.048, 0.052],
      [0.041, 0.057, 0.059],
      [0.102, 0.058, 0.068, -0.009],
      [0.187, 0.072, 0.081, -0.014],
      [0.263, 0.078, 0.089, -0.018],
      [0.331, 0.076, 0.077, -0.009],
      [0.396, 0.081, 0.085],
      [0.45, 0.076, 0.076],
      [0.475, 0.044, 0.045],
    ];
    shin.skin(calf, p.suit, 12);
    shin.panel(
      inflate(calf.slice(2, 6), 0.006),
      p.graphite,
      [-0.26, -0.63, -0.65, -0.51],
      [0.26, 0.63, 0.65, 0.51],
      4,
    );
    mirroredPanel(
      shin,
      inflate(calf.slice(1, 7), 0.005),
      p.carbon,
      s,
      [0.11, 0.26, 0.62, 0.68, 0.69, 0.56],
      [1.25, 2.16, 2.56, 2.61, 2.05, 1.36],
      6,
    );
    mirroredPanel(
      shin,
      inflate(calf.slice(2, 7), 0.01),
      p.chalk,
      s,
      [1.77, 1.81, 1.82, 1.31, 0.75],
      [1.83, 2.04, 2.18, 1.53, 0.88],
      2,
    );
    shin.skin(
      [
        [0.283, 0.085, 0.092, -0.016],
        [0.315, 0.082, 0.087, -0.012],
      ],
      p.rubber,
      12,
      1,
      false,
    );
    shin.panel(
      inflate(calf.slice(2, 6), 0.008),
      p.carbon,
      [2.81, 2.57, 2.42, 2.63],
      [3.47, 3.71, 3.86, 3.65],
      4,
    );
    shin.panel(inflate(calf.slice(2, 5), 0.013), p.jacket, [3.02, 2.79, 2.52], [3.13, 3.04, 2.87], 2);
    shin.blob([0, 0.398, 0.035], [0.091, 0.112, 0.069], p.carbon, 10, 5);
    shin.blob([0, 0.413, 0.071], [0.067, 0.082, 0.038], p.trim, 10, 5);
    shin.tube([s * 0.079, 0.412, 0.026], [s * 0.093, 0.412, 0.026], 0.034, p.rubber, 8, 0.026);
    shin.tube([s * 0.094, 0.412, 0.026], [s * 0.097, 0.412, 0.026], 0.017, p.metal, 6);
    return [thigh, shin];
  }

  function arms(s) {
    // The local Z axis of both sleeves faces out from the rider's midline.
    const upper = new Mesh(),
      lower = new Mesh();
    const deltoid = [
      [-0.039, 0.035, 0.035],
      [0.003, 0.064, 0.063],
      [0.072, 0.07, 0.067],
      [0.143, 0.075, 0.075],
      [0.219, 0.082, 0.079],
      [0.269, 0.093, 0.091],
      [0.321, 0.093, 0.089],
      [0.371, 0.073, 0.072],
      [0.399, 0.039, 0.04],
    ];
    upper.skin(deltoid, p.suit, 12);
    upper.panel(
      inflate(deltoid.slice(1, 6), 0.006),
      p.graphite,
      [-0.51, -0.86, -0.65, -0.78, -0.37],
      [0.43, 0.69, 0.48, 0.54, 0.23],
      5,
    );
    upper.panel(inflate(deltoid.slice(4), 0.007), p.carbon, -1.42, 1.44, 8);
    upper.panel(
      inflate(deltoid.slice(4), 0.013),
      p.jacket,
      [-0.19, -0.74, -1.16, -1.19, -0.71],
      [0.16, 0.58, 0.92, 0.91, 0.49],
      8,
    );
    upper.panel(
      inflate(deltoid.slice(4), 0.017),
      p.chalk,
      [-0.26, -0.44, -0.62, -0.67, -0.56],
      [-0.13, -0.09, -0.16, -0.53, -0.44],
      3,
    );
    upper.panel(
      inflate(deltoid.slice(5), 0.017),
      p.carbon,
      [0.09, -0.04, -0.12, -0.18],
      [0.18, 0.34, 0.44, 0.17],
      4,
    );
    for (let i = 0; i < 3; i++) {
      const a = i * 0.242;
      upper.panel(
        inflate(deltoid.slice(2, 5), 0.012),
        p.chalk,
        [a - 0.67, a - 0.56, a - 0.38],
        [a - 0.6, a - 0.41, a - 0.25],
        2,
      );
    }
    // Double-stitched cuff and reflective heat transfer.
    upper.skin(
      [
        [0.057, 0.071, 0.07],
        [0.069, 0.074, 0.072],
        [0.09, 0.075, 0.073],
      ],
      p.carbon,
      14,
      1,
      false,
    );
    upper.skin(
      [
        [0.061, 0.073, 0.072],
        [0.071, 0.076, 0.075],
      ],
      p.jacket,
      14,
      1,
      false,
    );
    upper.skin(
      [
        [0.08, 0.077, 0.075],
        [0.086, 0.078, 0.076],
      ],
      p.chalk,
      14,
      1,
      false,
    );
    const upperTape = inflate(deltoid.slice(2, 6), 0.008);
    for (const sign of sides) {
      mirroredPanel(
        upper,
        upperTape,
        p.carbon,
        sign,
        [0.84, 0.97, 0.87, 0.64],
        [1.73, 1.99, 2.19, 2.33],
        5,
      );
      mirroredPanel(
        upper,
        inflate(upperTape, 0.003),
        p.graphite,
        sign,
        [1.42, 1.37, 1.17, 1.01],
        [1.59, 1.81, 1.48, 1.17],
        2,
      );
    }
    const sleeve = [
      [-0.011, 0.048, 0.047],
      [0.025, 0.049, 0.05],
      [0.08, 0.055, 0.056],
      [0.17, 0.067, 0.069],
      [0.25, 0.071, 0.07],
      [0.322, 0.068, 0.064],
      [0.363, 0.061, 0.061],
      [0.396, 0.041, 0.041],
      [0.404, 0.024, 0.024],
    ];
    lower.skin(sleeve, p.suit, 12);
    lower.panel(
      inflate(sleeve.slice(1, 7), 0.005),
      p.carbon,
      [-0.39, -1.05, -1.32, -1.21, -0.86, -0.63],
      [0.32, 1.02, 1.13, 1.01, 0.94, 0.36],
      6,
    );
    lower.panel(
      inflate(sleeve.slice(2, 6), 0.009),
      p.trim,
      [-0.29, -0.83, -0.75, -0.32],
      [0.29, 0.69, 0.62, 0.39],
      5,
    );
    lower.panel(
      inflate(sleeve.slice(2, 6), 0.014),
      p.jacket,
      [0.03, 0.15, 0.12, -0.18],
      [0.18, 0.64, 0.67, -0.07],
      3,
    );
    lower.skin(
      [
        [0.006, 0.06, 0.06],
        [0.044, 0.063, 0.063],
      ],
      p.rubber,
      12,
    );
    lower.skin(
      [
        [0.034, 0.065, 0.065],
        [0.053, 0.064, 0.064],
      ],
      p.jacket,
      12,
    );
    lower.skin(
      [
        [0.06, 0.06, 0.061],
        [0.068, 0.062, 0.063],
      ],
      p.chalk,
      12,
      1,
      false,
    );
    lower.blob([0, 0.335, 0.037], [0.059, 0.067, 0.041], p.trim, 8, 5);
    for (const sign of sides) {
      mirroredPanel(
        lower,
        inflate(sleeve.slice(2, 6), 0.007),
        p.graphite,
        sign,
        [1.34, 1.17, 1.21, 1.41],
        [1.47, 1.68, 1.61, 1.54],
        3,
      );
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.239 + i * 0.021;
      lower.panel(
        [
          [y, 0.076, 0.076],
          [y + 0.007, 0.08, 0.079],
          [y + 0.014, 0.075, 0.075],
        ],
        p.carbon,
        -1.85,
        1.85,
        9,
      );
    }
    // The timer sits on the left wrist, facing the rider.
    if (s > 0) {
      lower.skin(
        [
          [0.084, 0.063, 0.062],
          [0.139, 0.069, 0.067],
        ],
        p.rubber,
        12,
        1,
        false,
      );
      lower.tube([-0.047, 0.109, 0.022], [-0.071, 0.109, 0.025], 0.038, p.metal, 10, 0.032);
      lower.tube([-0.071, 0.109, 0.025], [-0.073, 0.109, 0.025], 0.029, p.darkGlass, 10);
      lower.tube([-0.074, 0.097, 0.011], [-0.074, 0.116, 0.025], 0.003, p.blue, 4);
    }
    return [upper, lower];
  }

  // The race number follows the convex back of the life vest. The strokes
  // stay broad so a two-digit number reads on the small chase-camera rider.
  function number(mesh, jersey) {
    const top = [
      [0.82, 0],
      [4.28, 0],
      [5, 0.78],
      [3.53, 1.5],
      [0, 1.5],
      [0, 0.82],
    ];
    const bottom = [
      [0, 7.51],
      [5, 7.51],
      [5, 8.24],
      [4.16, 9],
      [0.71, 9],
      [0, 8.26],
    ];
    const upperRight = [
      [3.52, 1.5],
      [5, 0.78],
      [5, 4.13],
      [3.52, 4.55],
    ];
    const lowerRight = [
      [3.52, 4.55],
      [5, 4.13],
      [5, 7.51],
      [3.52, 7.51],
    ];
    const lowerLeft = [
      [0, 4.57],
      [1.48, 4.93],
      [1.48, 7.51],
      [0, 7.51],
    ];
    const upperLeft = [
      [0, 0.82],
      [1.48, 1.5],
      [1.48, 4.54],
      [0, 4.57],
    ];
    const mid = [
      [0, 4.57],
      [0.78, 3.72],
      [3.52, 3.72],
      [5, 4.13],
      [4.25, 5.2],
      [0, 5.2],
    ];
    const glyphs = [
      [
        top,
        bottom,
        upperRight,
        lowerRight,
        [
          [0, 1.5],
          [1.47, 1.5],
          [1.47, 7.51],
          [0, 7.51],
        ],
      ],
      [
        [
          [1.15, 0],
          [2.81, 0],
          [2.81, 9],
          [1.15, 9],
        ],
        [
          [-0.52, 1.04],
          [1.15, 0],
          [1.15, 1.8],
          [-0.52, 2.33],
        ],
      ],
      [top, upperRight, mid, lowerLeft, bottom],
      [
        top,
        upperRight,
        lowerRight,
        [
          [0.83, 3.75],
          [3.52, 3.75],
          [3.52, 5.18],
          [0.52, 5.18],
        ],
        bottom,
      ],
      [upperLeft, mid, upperRight, lowerRight],
      [top, upperLeft, mid, lowerRight, bottom],
      [top, upperLeft, mid, lowerLeft, lowerRight, bottom],
      [top, upperRight, lowerRight],
      [top, upperLeft, upperRight, mid, lowerLeft, lowerRight, bottom],
      [top, upperLeft, upperRight, mid, lowerRight, bottom],
    ];
    for (let i = 0; i < 2; i++) {
      const glyph = i === 0 ? Math.floor(jersey / 10) : jersey % 10;
      const offset = (jersey % 10 === 1 ? 0.79 : 0) - (Math.floor(jersey / 10) === 1 ? 0.76 : 0);
      for (const stroke of glyphs[glyph]) {
        mesh.face(
          stroke.map(([x, y]) => {
            const px = (5.6 - x - i * 6.2 + (y - 4.5) * 0.197 - offset) * 0.018;
            return [px, 0.414 - 0.016 * y, -0.176 + px * px * 0.63];
          }),
          p.chalk,
          aft,
        );
      }
    }
  }

  // Project every stroke onto the same surface used for the garment. Long
  // strokes need intermediate vertices, especially across the shoulder blades.
  function printNumber(m, jersey, steps, ink, surface, scale = 1, centre = 0.342) {
    const emit = ([u, v]) => {
      const x = u * scale,
        y = centre + (v - 0.342) * scale;
      const i = m.vertex([x, y, surface(x, y) - 0.0018], ink);
      const h = 0.0005;
      const normal = tools.unit([
        surface(x + h, y) - surface(x - h, y),
        surface(x, y + h) - surface(x, y - h),
        -2 * h,
      ]);
      for (let j = 0; j < 3; j++) m.vertices[i * 10 + 3 + j] = normal[j];
      return i;
    };
    number(
      {
        face(points) {
          for (let i = 2; i < points.length; i++) {
            const a = points[0],
              b = points[i - 1],
              c = points[i];
            const flip = (b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0]);
            let prev;
            for (let j = 0; j <= steps; j++) {
              const row = [];
              for (let k = 0; k <= j; k++) {
                const t = j / steps,
                  v = k / steps;
                row.push(
                  emit([
                    a[0] * (1 - t) + b[0] * (t - v) + c[0] * v,
                    a[1] * (1 - t) + b[1] * (t - v) + c[1] * v,
                  ]),
                );
              }
              for (let k = 0; k < j; k++) {
                const tri = (a, b, c) => (flip ? m.indices.push(a, c, b) : m.indices.push(a, b, c));
                tri(prev[k], row[k], row[k + 1]);
                if (k) tri(prev[k - 1], row[k], prev[k]);
              }
              prev = row;
            }
          }
        },
      },
      Number.isInteger(jersey) && jersey >= 0 && jersey <= 99 ? jersey : 1,
    );
  }

  function torso(vehicle, jersey) {
    const mesh = new Mesh();
    const wetsuit = [
      [-0.125, 0.105, 0.078, -0.018],
      [-0.097, 0.164, 0.129, -0.011],
      [-0.04, 0.182, 0.141, -0.006],
      [0.026, 0.175, 0.135],
      [0.09, 0.153, 0.125],
      [0.15, 0.151, 0.12],
      [0.241, 0.16, 0.113],
      [0.361, 0.195, 0.128],
      [0.446, 0.219, 0.136],
      [0.496, 0.22, 0.114],
      [0.542, 0.142, 0.092, 0.01],
      [0.575, 0.086, 0.071, 0.024],
    ];
    mesh.skin(wetsuit, p.suit, 16, 0.84);
    mesh.panel(
      inflate(wetsuit.slice(1, 5), 0.005),
      p.carbon,
      [2.55, 2.01, 1.93, 2.25],
      [3.73, 4.27, 4.35, 4.03],
      8,
      0.84,
    );
    mesh.panel(inflate(wetsuit.slice(2, 4), 0.01), p.graphite, 2.18, 4.1, 8, 0.84);
    mesh.skin(
      [
        [0.511, 0.079, 0.081, 0.03],
        [0.615, 0.073, 0.075, 0.049],
        [0.657, 0.088, 0.081, 0.057],
      ],
      p.carbon,
      12,
    );
    const belt = [
      [0.01, 0.184, 0.151],
      [0.066, 0.174, 0.149],
    ];
    mesh.skin(belt, p.rubber, 16, 0.84);
    const vest = [
      [0.076, 0.162, 0.129],
      [0.106, 0.179, 0.144],
      [0.187, 0.182, 0.148],
      [0.264, 0.195, 0.151, 0.005],
      [0.37, 0.217, 0.161, 0.009],
      [0.457, 0.234, 0.151, 0.011],
      [0.505, 0.218, 0.132, 0.012],
      [0.549, 0.169, 0.105, 0.016],
      [0.565, 0.104, 0.085, 0.02],
    ];
    const shape = 0.8;
    mesh.skin(vest, p.jacket, 20, shape);
    const waist = [
      [0.117, 0.185, 0.151],
      [0.165, 0.188, 0.153],
    ];
    mesh.skin(waist, p.rubber, 20, shape, false);
    mesh.skin(
      [
        [0.167, 0.186, 0.153],
        [0.183, 0.187, 0.154],
      ],
      p.carbon,
      20,
      shape,
      false,
    );
    // Fitted back protector and shoulder yoke.
    mesh.skin(
      [
        [0.189, 0.076, 0.022, -0.136],
        [0.226, 0.129, 0.028, -0.135],
        [0.299, 0.154, 0.032, -0.135],
        [0.394, 0.162, 0.034, -0.134],
        [0.454, 0.145, 0.029, -0.125],
        [0.481, 0.083, 0.027, -0.12],
      ],
      p.carbon,
      16,
      0.7,
    );
    mesh.panel(inflate(vest.slice(6), 0.008), p.suit, pi - 1.18, pi + 1.18, 8, shape);
    number(mesh, Number.isInteger(jersey) && jersey >= 0 && jersey <= 99 ? jersey : vehicle + 1);
    for (const s of sides) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      const flank = inflate(vest.slice(1, 8), 0.006);
      mirroredPanel(
        mesh,
        flank,
        p.suit,
        s,
        [1.33, 1.15, 1.08, 0.98, 0.83, 0.77, 0.97],
        [1.75, 2.04, 2.16, 2.11, 2.16, 1.92, 1.36],
        6,
        shape,
      );
      mirroredPanel(
        mesh,
        inflate(vest.slice(2, 8), 0.01),
        p.chalk,
        s,
        [2.67, 2.32, 2.24, 2.21, 2.23, 2.17],
        [2.81, 2.64, 2.42, 2.38, 2.46, 2.31],
        2,
        shape,
      );
      // Raised reflective tape over each shoulder.
      mirroredPanel(
        mesh,
        inflate(vest.slice(4), 0.008),
        p.carbon,
        s,
        [0.65, 0.57, 0.52, 0.45, 0.39],
        [0.84, 0.83, 0.93, 1.26, 1.49],
        4,
        shape,
      );
      mirroredPanel(
        mesh,
        inflate(vest.slice(5, 8), 0.013),
        p.chalk,
        s,
        [0.43, 0.34, 0.18],
        [0.55, 0.51, 0.42],
        2,
        shape,
      );

      // Fitted straps over three segmented pads protecting the ribs.
      for (const [y, rx, rz] of [
        [0.301, 0.21, 0.165],
        [0.374, 0.223, 0.172],
      ]) {
        const strap = [
          [y - 0.016, rx, rz, 0.006],
          [y + 0.016, rx + 0.006, rz + 0.003, 0.008],
        ];
        mirroredPanel(mesh, strap, p.rubber, s, [0.11, 0.11], [1.16, 1.21], 7, shape);
        mirroredPanel(mesh, inflate(strap, 0.005), p.graphite, s, [0.54, 0.54], [0.71, 0.71], 2, shape);
      }
      for (let i = 0; i < 3; i++) {
        const y = 0.219 + i * 0.06,
          rx = 0.199 + i * 0.011;
        const pad = [
          [y, rx, 0.151],
          [y + 0.016, rx + 0.011, 0.154],
          [y + 0.049, rx + 0.016, 0.155],
          [y + 0.056, rx + 0.01, 0.152],
        ];
        mirroredPanel(
          mesh,
          pad,
          p.carbon,
          s,
          [1.27, 1.13, 1.1, 1.23],
          [1.83, 1.94, 1.89, 1.81],
          5,
          shape,
        );
      }
      mirroredPanel(mesh, inflate(waist, 0.008), p.graphite, s, [2.4, 2.4], [2.73, 2.73], 4, shape);
      mirroredPanel(mesh, inflate(waist, 0.011), p.rubber, s, [2.46, 2.46], [2.67, 2.67], 3, shape);
      mesh.pipe(
        [
          [0.032, 0.139, -0.151],
          [0.018, 0.107, -0.169],
          [0, 0.101, -0.17],
        ].map(mirror),
        0.007,
        p.metal,
        6,
      );
      mesh.face(
        [
          [0.009, 0.467, -0.157],
          [0.117, 0.493, -0.132],
          [0.1, 0.509, -0.132],
          [0.009, 0.484, -0.155],
        ].map(mirror),
        p.chalk,
        aft,
      );
      mesh.face(
        [
          [0.015, 0.196, -0.168],
          [0.094, 0.223, -0.16],
          [0.084, 0.236, -0.162],
          [0.01, 0.211, -0.168],
        ].map(mirror),
        p.jacket,
        aft,
      );
      for (let i = 0; i < 3; i++) {
        const a = 2.52 + 0.133 * i;
        mirroredPanel(
          mesh,
          inflate(belt, 0.005),
          p.graphite,
          s,
          [a, a - 0.08],
          [a + 0.071, a - 0.01],
          2,
          0.84,
        );
      }
      for (const y of [0.23, 0.435]) {
        const x = y < 0.3 ? 0.109 : 0.123;
        mesh.tube(mirror([x, y, -0.15]), mirror([x, y, -0.158]), 0.006, p.metal, 6);
      }
    }
    const zipper = inflate(vest, 0.009);
    mesh.panel(zipper, p.rubber, -0.091, 0.091, 2, shape);
    mesh.panel(inflate(zipper, 0.003), p.metal, -0.012, 0.012, 2, shape);
    for (const y of [0.138, 0.301, 0.374]) {
      const z = y < 0.2 ? 0.16 : 0.182;
      mesh.extrude(
        [
          [-0.052, y - 0.02, z],
          [0.052, y - 0.02, z],
          [0.052, y + 0.02, z],
          [-0.052, y + 0.02, z],
        ],
        [0, 0, 0.013],
        p.rubber,
      );
      mesh.face(
        [
          [-0.02, y - 0.014, z + 0.014],
          [0.031, y - 0.014, z + 0.014],
          [0.031, y + 0.014, z + 0.014],
          [-0.02, y + 0.014, z + 0.014],
        ],
        p.graphite,
        fore,
      );
      for (let i = 0; i < 2; i++) {
        const x = -0.012 + i * 0.018;
        mesh.face(
          [
            [x, y - 0.009, z + 0.015],
            [x + 0.01, y - 0.009, z + 0.015],
            [x + 0.01, y + 0.009, z + 0.015],
            [x, y + 0.009, z + 0.015],
          ],
          p.inset,
          fore,
        );
      }
    }
    return mesh;
  }

  function helmet(vehicle) {
    const mesh = new Mesh();
    const shell = [
      [-0.025, 0.081, 0.126, 0.052],
      [-0.006, 0.114, 0.154, 0.041],
      [0.045, 0.136, 0.175, 0.023],
      [0.105, 0.147, 0.172, 0.01],
      [0.168, 0.148, 0.166, 0.001],
      [0.217, 0.14, 0.151, -0.003],
      [0.257, 0.115, 0.127, -0.004],
      [0.281, 0.08, 0.089, -0.003],
      [0.295, 0.038, 0.046],
      [0.3, 0.011, 0.014],
    ];
    // Both sides use the same seven paint regions. Adjacent regions meet at
    // shared angular boundaries instead of stacking decals on the curved shell.
    const boundaries = [
      [0.09, 0.18, 1.26, 1.54, 1.67, 1.82],
      [0.14, 0.26, 1.36, 1.61, 1.77, 1.87],
      [0.36, 0.71, 1.54, 1.82, 2.12, 2.25],
      [0.81, 1.06, 1.4, 2.11, 2.36, 2.5],
      [0.72, 1.12, 1.52, 2.32, 2.57, 2.69],
      [0.18, 0.38, 1.12, 2.21, 2.63, 2.74],
      [0.25, 0.48, 0.94, 1.73, 2.54, 2.69],
      [0.42, 0.61, 1.14, 1.56, 2.44, 2.53],
      [0.78, 0.95, 1.34, 1.67, 1.88, 2.04],
      [0.95, 1.12, 1.37, 1.61, 1.72, 1.85],
    ].map((row) => [0, ...row, pi]);
    const paints = [p.hull, p.enamel, p.team, p.hull, p.team, p.enamel, p.hull];
    const divisions = [6, 3, 7, 7, 4, 2, 8];
    const cuts = Array.from({ length: 8 }, (_, i) => boundaries.map((row) => row[i]));
    mesh.skin(inflate(shell.slice(0, 2), 0.003), p.rubber, 24);
    mesh.face(
      Array.from({ length: 24 }, (_, i) => oval(shell.at(-1), (i * pi) / 12)),
      p.hull,
      up,
    );
    for (const s of sides) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      paints.forEach((color, i) => {
        mirroredPanel(mesh, shell, color, s, cuts[i], cuts[i + 1], divisions[i]);
      });

      // Recessed intake on the crown, with the inlet above the brow.
      const scoop = [
        [
          [0.056, 0.224, 0.135],
          [0.091, 0.215, 0.116],
        ],
        [
          [0.06, 0.238, 0.132],
          [0.088, 0.229, 0.117],
        ],
        [
          [0.068, 0.268, 0.089],
          [0.086, 0.26, 0.075],
        ],
        [
          [0.066, 0.285, 0.021],
          [0.077, 0.277, 0.021],
        ],
      ].map((row) => row.map(mirror));
      mesh.grid(scoop.slice(1), p.hull, up);
      mesh.face([...scoop[0], scoop[1][1], scoop[1][0]], p.inset, fore);
      mesh.pipe(
        scoop.slice(1).map((pair) => pair[0]),
        0.003,
        p.trim,
        5,
      );
      mesh.pipe(
        scoop.slice(1).map((pair) => pair[1]),
        0.003,
        p.rubber,
        5,
      );
      mesh.pipe(
        [
          [0.057, 0.217, 0.14],
          [0.074, 0.211, 0.131],
          [0.093, 0.207, 0.115],
        ].map(mirror),
        0.003,
        p.hull,
        5,
      );

      // Visor hinge and side air extractor.
      mesh.tube(mirror([0.131, 0.134, 0.048]), mirror([0.158, 0.134, 0.048]), 0.036, p.rubber, 12);
      mesh.tube(mirror([0.158, 0.134, 0.048]), mirror([0.164, 0.134, 0.048]), 0.026, p.trim, 10, 0.023);
      mesh.tube(mirror([0.164, 0.134, 0.048]), mirror([0.166, 0.134, 0.048]), 0.011, p.metal, 6);
      mesh.tube(mirror([0.166, 0.134, 0.048]), mirror([0.167, 0.134, 0.048]), 0.005, p.inset, 6);
      mesh.face(
        [
          [0.145, 0.153, -0.06],
          [0.13, 0.188, -0.09],
          [0.13, 0.162, -0.102],
          [0.144, 0.141, -0.077],
        ].map(mirror),
        p.inset,
        [s, 0, -1],
      );

      // Tail graphic remains readable from the chase view.
      mesh.grid(
        [
          [
            [0.004, 0.064, -0.169],
            [0.004, 0.099, -0.176],
          ],
          [
            [0.053, 0.088, -0.161],
            [0.059, 0.122, -0.163],
          ],
          [
            [0.081, 0.117, -0.146],
            [0.068, 0.135, -0.159],
          ],
        ].map((row) => row.map(mirror)),
        p.enamel,
        aft,
      );
      mesh.grid(
        [
          [
            [0.004, 0.109, -0.176],
            [0.004, 0.127, -0.175],
          ],
          [
            [0.048, 0.128, -0.169],
            [0.044, 0.148, -0.17],
          ],
          [
            [0.078, 0.145, -0.156],
            [0.064, 0.153, -0.161],
          ],
        ].map((row) => row.map(mirror)),
        p.team,
        aft,
      );
      const vents = [
        [0.014, 0.129, 0.169, 0.035],
        [0.039, 0.139, 0.176, 0.025],
        [0.054, 0.143, 0.179, 0.021],
      ];
      mirroredPanel(mesh, vents, p.inset, s, [2.26, 2.42, 2.54], [2.71, 2.94, 2.83], 6);
      for (let i = 0; i < 3; i++) {
        const a = 2.44 + i * 0.108;
        mesh.tube(mirror(oval(vents[0], a)), mirror(oval(vents[1], a + 0.127)), 0.003, p.trim, 5);
      }
      mesh.face(
        [
          [0.014, 0.038, 0.2],
          [0.087, 0.069, 0.163],
          [0.075, 0.044, 0.181],
          [0.024, 0.022, 0.201],
        ].map(mirror),
        p.inset,
        fore,
      );
    }
    for (let i = 0; i < 3; i++) {
      const y = 0.019 + i * 0.011;
      const w = 0.045 - i * 0.005;
      const z = 0.202 + i * 0.001;
      mesh.face(
        [
          [-w, y, z],
          [w, y, z],
          [w - 0.005, y + 0.006, z + 0.001],
          [-w + 0.005, y + 0.006, z + 0.001],
        ],
        p.graphite,
        fore,
      );
    }
    // Slightly pinched lens at the bridge, with a dark continuous gasket.
    function lens(inset, depth, color) {
      const rows = [];
      for (let i = 0; i <= 8; i++) {
        const v = i / 8;
        const row = [];
        for (let j = -12; j <= 12; j++) {
          const u = j / 12;
          const a = u * (1.32 - inset - Math.abs(v - 0.5) * 0.27);
          const edge = Math.abs(u);
          const nose = 0.036 * Math.max(0, 1 - edge * 4);
          const low = 0.066 + nose + 0.019 * edge + inset * 0.16;
          const high = 0.204 - 0.03 * edge * edge - inset * 0.16;
          const y = low + v * (high - low);
          const bow = Math.sin(pi * v) * 0.011;
          row.push([
            Math.sin(a) * (0.145 + depth + bow),
            y,
            Math.cos(a) * (0.185 + depth + bow) + 0.008 - 0.015 * v,
          ]);
        }
        rows.push(row);
      }
      mesh.grid(rows, color, fore);
      return rows;
    }
    const gasket = lens(0, 0.009, p.rubber);
    const shield = lens(0.055, 0.014, p.visor);
    mesh.grid([gasket[0], shield[0]], p.trim, [0, -1, 1]);
    mesh.grid([gasket.at(-1), shield.at(-1)], p.trim, [0, 1, 1]);
    mesh.grid(
      [gasket[0], gasket[0].map(([x, y, z]) => [x * 0.9, y - 0.005, z - 0.022])],
      p.rubber,
      [0, -1, 1],
    );
    mesh.grid(
      [gasket.at(-1), gasket.at(-1).map(([x, y, z]) => [x * 0.91, y + 0.009, z - 0.03])],
      p.hull,
      [0, 1, 1],
    );
    for (const edge of [0, 24]) {
      mesh.grid(
        gasket.map((row, i) => [row[edge], shield[i][edge]]),
        p.trim,
        [edge ? 1 : -1, 0, 0],
      );
    }
    const lip = [
      [0.183, 0.151, 0.168, -0.006],
      [0.199, 0.16, 0.177, -0.004],
      [0.207, 0.158, 0.175, -0.003],
      [0.216, 0.14, 0.163, -0.005],
    ];
    mesh.panel(lip, p.hull, pi - 1.06, pi + 1.06, 12);
    mesh.panel(
      inflate(lip.slice(1, 3), 0.002),
      vehicle === 2 ? p.enamel : p.team,
      pi - 0.96,
      pi + 0.96,
      12,
    );
    mesh.panel(inflate(shell.slice(5, 7), 0.005), p.inset, pi - 0.24, pi + 0.24, 4);
    for (let i = -1; i <= 1; i++) {
      const angle = pi + i * 0.14;
      mesh.tube(
        oval(inflate(shell.slice(5, 6), 0.008)[0], angle),
        oval(inflate(shell.slice(6, 7), 0.008)[0], angle),
        0.003,
        p.trim,
        5,
      );
    }
    return mesh;
  }

  Object.assign(tools, { rig, boots, handlebar, legs, arms, torso, helmet, number, printNumber });
})();
