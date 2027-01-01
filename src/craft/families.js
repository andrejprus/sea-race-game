(() => {
  "use strict";

  // Load after geometry.js, before craft.js retires the construction tools.
  // Three handling archetypes share a rider rig. Each new generation reshapes
  // both ends of those hulls and carries its own factory hardware.
  const game = globalThis.SeaRace;
  const { Mesh, palette: p, sub, add, mul, mix, dot, cross, unit } = game.craftTools;
  const { nozzleDepth } = game.craftTools;
  const side = [1, 0, 0],
    up = [0, 1, 0],
    front = [0, 0, 1],
    rear = [0, 0, -1];
  const amber = [1, 0.39, 0.042, 5],
    ice = [0.68, 0.96, 1, 5],
    cyan = [0.03, 0.92, 1, 5];
  const bronze = [0.84, 0.43, 0.12, 2],
    titanium = [0.31, 0.39, 0.52, 4];
  const TAU = Math.PI * 2;
  // The original 24 IDs remain grouped in threes. Each subsequent pair has
  // its own lines and hardware, while fittings still use the physical id % 3.
  const validModel = (id) => Number.isInteger(id) && id >= 0 && id < 40;
  function designIndex(id) {
    if (!validModel(id)) return 0;
    return id < 24 ? Math.floor(id / 3) : 8 + id - 24;
  }

  // Bow and stern each have six design parameters. Length and lift are in
  // metres. Beam, depth and the extra shoulder width and height are fractions.
  // prettier-ignore
  const lines = [
    null,
    [[-.142, .067, .17, .013, .071, .044],[-.098, 0, .074, .059, .023, .06]], // rally
    [[ .123, .019, .13, .091, .093, .087],[ .149, 0, .076, .114, .029, .052]], // GT
    [[ .085,-.061,-.19,-.032,-.047,-.044],[-.054, 0,-.071,-.065,-.026,-.036]], // foil
    [[-.053, .022, .16, .082, .119, .061],[ .067, 0, .124, .085, .024, .044]], // turbine
    [[ .185, .052,-.15, .043, .063, .021],[ .148, 0, .029, .061, .041, .047]], // streamliner
    [[ .158,-.037,-.22,-.064, .036,-.052],[ .096, 0,-.065,-.089, .032, .046]], // stealth
    [[ .182,-.047,-.16,-.041,-.021, .049],[ .168, 0,-.047, .073,-.024, .053]], // trimaran
    // The short and long ends of each new mould have separate tapers. Use
    // little flare at the transom to keep the spoiler's slim braces straight.
    [[-.074,-.021,-.08,-.034, .032, .015],[ .026, 0, .051, .022, .017, .013]], // 24 sport
    [[ .135, .036,-.02, .059,-.035, .063],[-.038, 0,-.041, .063,-.012, .033]],
    [[-.205, .082, .19, .092, .066, .056],[-.111, 0, .123, .091, .019, .032]], // 26 rally
    [[-.103, .091, .09, .038, .103, .073],[ .028, 0, .084, .046, .021, .04]],
    [[ .19,  .031, .065,.063, .061, .044],[ .153, 0, .073, .099, .018, .046]], // 28 GT
    [[ .062, .009, .182,.05,  .073, .081],[ .189, 0, .099, .054, .009, .051]],
    [[ .15, -.054,-.171,-.058,-.064,-.037],[-.026,0,-.058,-.07, -.017,-.022]], // 30 hydro
    [[-.032,-.03, -.09,-.019,-.084,-.051],[ .095, 0,-.031, .018,-.042,-.031]],
    [[ .082, .011, .112,.042, .086, .047],[ .113, 0, .146, .077, .012, .024]], // 32 turbine
    [[-.116, .048, .138,.114, .048, .091],[-.055, 0, .082, .048, .026, .035]],
    [[ .234, .069,-.143,.053, .021, .033],[ .181, 0, .049, .072, .029, .017]], // 34 streamline
    [[ .105, .083,-.045,.019, .076, .023],[ .151, 0, .107, .041, .012, .051]],
    [[ .201,-.072,-.172,-.055, .029,-.094],[ .164,0,-.048,-.091, .021, .038]], // 36 stealth
    [[ .122,-.036,-.157,-.068,-.114,-.065],[-.076,0,-.023,-.082,-.034,-.019]],
    [[ .116,-.036,-.092,-.037,-.039, .01],[ .128, 0,-.041, .021,-.038, .023]], // 38 trimaran
    [[ .223,-.053,-.137,-.025,-.054, .013],[ .082,0,-.029, .072,-.023, .056]],
  ];

  // Apply once to a fresh hull or accessory mesh, never to the rider's
  // articulated parts. Equal positions in separate meshes deform identically.
  // The unmodified central band includes the feet, hip and steering column.
  function familyShape(modelId, mesh) {
    const shape = lines[designIndex(modelId)];
    if (!shape) return mesh;
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 10) {
      const x = v[i],
        y = v[i + 1],
        z = v[i + 2];
      if (z >= -0.7 && z <= 0.59) continue;
      const bow = z > 0;
      const [length, lift, beam, depth, flare, hump] = shape[bow ? 0 : 1];
      const slope = bow ? 1 / 1.17 : -1 / 0.88;
      const t = Math.min(1, (z - (bow ? 0.59 : -0.7)) * slope);
      // Both weights and their first derivatives join smoothly at each end.
      const rise = t * t * (3 - 2 * t);
      const shoulder = 16 * t * t * (1 - t) * (1 - t);
      const dr = 6 * t * (1 - t) * slope;
      const ds = 32 * t * (1 - t) * (1 - 2 * t) * slope;
      const sx = 1 + beam * rise + flare * shoulder;
      const sy = 1 + depth * rise + hump * shoulder;
      const dz = bow ? length : -length;
      v[i] = x * sx;
      v[i + 1] = y * sy + lift * rise;
      v[i + 2] = z + dz * rise;

      // Inverse transpose of the local Jacobian. Flared rails and sloping
      // badges retain their highlights after stretching the underlying panel.
      const nx = v[i + 3] / sx,
        ny = v[i + 4] / sy;
      const dxz = x * (beam * dr + flare * ds);
      const dyz = y * (depth * dr + hump * ds) + lift * dr;
      const nz = (v[i + 5] - dxz * nx - dyz * ny) / (1 + dz * dr);
      const inv = 1 / Math.hypot(nx, ny, nz);
      v[i + 3] = nx * inv;
      v[i + 4] = ny * inv;
      v[i + 5] = nz * inv;
    }
    return mesh;
  }

  // Mounts follow the original moulds, before the family transformation.
  // Bodywork sits outside the rail and leaves the replaceable induction,
  // spoiler, bottle rack, splitter and steering hardware accessible.
  const mounts = [
    { rail: 0.654, cowl: 0.49, stern: -1.57, tip: 1.8, lamp: 0.48, vents: 3 },
    { rail: 0.68, cowl: 0.533, stern: -1.52, tip: 1.668, lamp: 0.527, vents: 4 },
    { rail: 0.614, cowl: 0.44, stern: -1.61, tip: 1.92, lamp: 0.43, vents: 5 },
  ];

  function stud(m, point, axis = side, radius = 0.012) {
    m.tube(
      add(point, mul(axis, -0.007)),
      add(point, mul(axis, 0.005)),
      radius,
      p.metal,
      6,
      radius * 0.85,
    );
  }

  // An extruded strip follows a set of brackets. It can be a guard, a
  // tubular grab handle or a rigid trim line with a coloured inset.
  function rail(m, path, r, color, segments = 8) {
    let u, last;
    const rows = path.map((point, i) => {
      const axis = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      if (last) {
        // Parallel transport keeps tight bends clear of twists and folds.
        const k = cross(last, axis),
          ku = cross(k, u);
        u = unit(add(add(u, ku), mul(cross(k, ku), 1 / (1 + dot(last, axis)))));
      } else {
        u = unit(cross(Math.abs(axis[1]) < 0.9 ? up : front, axis));
      }
      const v = cross(axis, u);
      last = axis;
      return Array.from({ length: segments }, (_, j) => {
        const a = (TAU * j) / segments;
        return add(point, add(mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a))));
      });
    });
    m.grid(rows, color, null, true);
    m.face(rows[0], color, sub(path[0], path[1]));
    m.face(rows.at(-1), color, sub(path.at(-1), path.at(-2)));
  }

  // Recessed lenses and impellers. The dark inner sleeve sits behind a
  // machined lip, with the impeller vanes pitched toward its centre.
  function port(m, origin, axis, radius, light, turbine = false) {
    const u = unit(cross(up, axis)),
      v = cross(axis, u);
    const point = (a, r, d) =>
      add(
        origin,
        add(
          mul(axis, d * radius),
          add(mul(u, r * radius * Math.cos(a)), mul(v, r * radius * Math.sin(a))),
        ),
      );
    const ring = (r, d) => Array.from({ length: 14 }, (_, i) => point((TAU * i) / 14, r, d));
    const profile = [
      [-0.62, 0.92],
      [0, 1],
      [0.14, 0.91],
      [0.15, 0.84],
      [0.13, 0.72],
      [-0.22, 0.66],
    ];
    const rings = profile.map(([d, r]) => ring(r, d));
    const paints = [p.hull, p.metal, p.bright, light, p.inset];
    for (let i = 0; i < paints.length; i++) m.grid([rings[i], rings[i + 1]], paints[i], null, true);
    m.face(rings.at(-1), turbine ? p.inset : p.darkGlass, axis);
    if (turbine) {
      for (let i = 0; i < 9; i++) {
        const a = (TAU * i) / 9;
        m.face(
          [
            point(a, 0.18, 0.04),
            point(a + 0.38, 0.65, -0.12),
            point(a + 0.76, 0.65, -0.16),
            point(a + 0.33, 0.18, -0.03),
          ],
          i % 2 ? p.metal : titanium,
          axis,
        );
      }
    }
    const back = add(origin, mul(axis, -0.22 * radius));
    m.tube(
      back,
      add(origin, mul(axis, 0.053 * radius)),
      (turbine ? 0.23 : 0.53) * radius,
      turbine ? p.bright : light,
      10,
      (turbine ? 0.14 : 0.43) * radius,
    );
  }

  // Each row describes [longitudinal station, centre X/Y, half width/height].
  // The raised crown, chine and the dark underside meet at hard panel seams.
  function pod(m, stations, colors = [p.hull, p.team, p.team, p.enamel, p.trim]) {
    const contour = [
      [-0.88, -0.67],
      [0.52, -1],
      [0.95, -0.53],
      [1, 0.25],
      [0.72, 0.8],
      [0.22, 1],
      [-0.51, 0.91],
      [-0.96, 0.41],
      [-1, -0.38],
    ];
    const rows = stations.map(([z, x, y, w, h]) => contour.map(([u, v]) => [x + u * w, y + v * h, z]));
    const finishes = [
      p.carbon,
      colors[0],
      colors[1],
      colors[2],
      colors[3],
      colors[4],
      p.hull,
      p.trim,
      p.carbon,
    ];
    for (let j = 0; j < contour.length; j++) {
      const k = (j + 1) % contour.length;
      const [dx, dy] = contour[k].map((n, i) => n - contour[j][i]);
      m.grid(
        rows.map((row) => [row[j], row[k]]),
        finishes[j],
        [dy, -dx, 0],
      );
    }
    m.face(rows[0], p.hull, rear);
    m.face(rows.at(-1), p.hull, front);
    return rows;
  }

  function mountingArm(m, a, b, color = p.hull) {
    const arm = [
      add(a, [0, 0, -0.078]),
      add(b, [0, 0, -0.044]),
      add(b, [0, 0, 0.052]),
      add(a, [0, 0, 0.097]),
    ];
    m.extrude(arm, [0, 0.037, 0], color, p.carbon);
    m.tube(add(a, [0, 0.021, -0.078]), add(b, [0, 0.019, -0.044]), 0.014, p.metal, 7);
    stud(m, add(mix(a, b, 0.72), [0, 0.038, 0]), up, 0.014);
  }

  function louvres(m, [x, y, z], size, count, color = p.metal) {
    const w = size[0],
      h = size[1];
    const corners = [
      [x, y - h, z - w],
      [x, y + h, z - w + 0.036],
      [x, y + h, z + w],
      [x, y - h, z + w - 0.036],
    ];
    m.extrude(corners, [0.011, 0, 0], p.inset, p.graphite);
    for (let i = 0; i < count; i++) {
      const d = z - w + 0.028 + ((2 * w - 0.076) * i) / (count - 1);
      const a = [x - 0.004, y - 0.88 * h, d],
        b = [x - 0.004, y + 0.88 * h, d + 0.027];
      m.face([a, b, add(b, [0.04, 0, 0.03]), add(a, [0.04, 0, 0.03])], color, [1, 0.2, -0.33]);
    }
  }

  // Compact rally chassis. A two-level tubular cage wraps around each
  // shoulder. Clamp bands and work lights sit above the factory bumper.
  function rally(m, a, variant) {
    const x = a.rail + 0.063;
    const y = a.lamp + 0.084;
    const frontHoop = [
      [a.cowl - 0.043, 0.504, 0.956],
      [x - 0.03, 0.538, 0.954],
      [x + 0.015, 0.554, 1.093],
      [x - 0.043, y, 1.3],
      [0.517, y, a.tip - 0.121],
      [0.252, a.lamp + 0.045, a.tip + 0.069],
      [0.001, a.lamp + 0.041, a.tip + 0.108],
    ];
    rail(m, frontHoop, 0.031, p.team, 10);
    rail(
      m,
      [
        [a.rail - 0.09, 0.31, 0.566],
        [x, 0.32, 0.72],
        [x + 0.024, 0.348, 1.016],
        [x - 0.047, 0.354, 1.283],
        [0.511, y - 0.032, a.tip - 0.121],
      ],
      0.025,
      p.hull,
    );
    m.tube([x, 0.32, 0.72], [x - 0.029, 0.538, 0.954], 0.021, titanium);
    m.tube([x + 0.019, 0.349, 1.016], [x + 0.011, 0.55, 1.093], 0.026, p.bright);
    m.tube([x - 0.047, 0.354, 1.283], [x - 0.043, y, 1.3], 0.019, p.metal);
    const count = variant === 1 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const mount = [x - 0.092 - i * 0.119, 0.472, 1.108 + i * 0.055];
      m.tube(add(mount, [0, -0.071, -0.033]), add(mount, [0, 0.085, -0.054]), 0.023, p.hull);
      m.tube(add(mount, [0, 0.042, -0.051]), [x + 0.015, 0.554, 1.093], 0.018, titanium);
      port(m, mount, front, count === 2 ? 0.061 : 0.082, amber);
    }
    rail(
      m,
      [
        [a.rail - 0.064, 0.29, -1.23],
        [x - 0.014, 0.363, -1.328],
        [x + 0.045, 0.362, -1.17],
        [x + 0.065, 0.302, -0.76],
        [x + 0.053, 0.287, 0.174],
        [x, 0.32, 0.72],
      ],
      0.033,
      p.team,
      9,
    );
    rail(
      m,
      [
        [a.rail - 0.12, 0.296, -1.32],
        [x - 0.051, 0.519, -1.401],
        [x + 0.032, 0.552, -1.23],
        [x + 0.047, 0.49, -0.938],
        [x + 0.055, 0.318, -0.728],
      ],
      0.026,
      p.metal,
      8,
    );
    for (const z of [-1.12, -0.91]) {
      const base = [x + 0.041, 0.329, z],
        top = [x + 0.041, 0.518, z - 0.105];
      m.tube(base, top, 0.019, p.hull);
      stud(m, add(top, [0.014, 0, 0]));
    }
    const grip = [
      [x + 0.05, 0.295, -0.48],
      [x + 0.054, 0.289, -0.071],
    ];
    m.tube(...grip, 0.042, p.rubber, 10);
    for (let j = 0; j < 7; j++) {
      const u = (j + 1) / 8;
      m.tube(mix(...grip, u), mix(...grip, u + 0.031), 0.045, p.graphite, 8, 0.045, false);
    }
    const tail = [x - 0.024, 0.424, -1.401];
    m.tube([x - 0.025, 0.372, -1.34], [x - 0.025, 0.516, -1.376], 0.031, p.hull);
    port(m, tail, rear, 0.071, p.red);
    // The tight-course machine wears a high cage. A lower, raked handrail
    // on the long hull extends the rack toward its narrow tail.
    if (variant === 1) {
      rail(
        m,
        [
          [x + 0.032, 0.552, -1.23],
          [x + 0.017, 0.703, -1.279],
          [x - 0.114, 0.69, -1.268],
          [x - 0.149, 0.416, -1.139],
        ],
        0.023,
        p.team,
      );
      m.tube([x + 0.031, 0.556, -1.229], [x - 0.097, 0.686, -1.267], 0.012, p.bright);
    } else if (variant === 2) {
      rail(
        m,
        [
          [x + 0.046, 0.485, -0.942],
          [x + 0.064, 0.571, -1.179],
          [x - 0.014, 0.567, -1.51],
          [x - 0.171, 0.296, -1.429],
        ],
        0.022,
        p.team,
      );
    }
    const bar = [
      [x + 0.037, 0.33, -0.669],
      [x + 0.02, 0.306, 0.16],
    ];
    for (let i = 0; i < variant + 2; i++) {
      const point = mix(...bar, 0.12 + i * 0.136);
      m.tube(add(point, [0.01, -0.036, 0]), add(point, [0.01, 0.023, 0.09]), 0.012, p.enamel, 6);
    }
  }

  // Endurance GT. Recessed radiator grilles and a second seam divide the
  // sculpted luggage pods from the long running boards on either side.
  function endurance(m, a, variant) {
    const x = a.rail + 0.031;
    const tail = pod(
      m,
      [
        [a.stern - 0.051, x - 0.143, 0.332, 0.057, 0.061],
        [a.stern + 0.024, x - 0.085, 0.373, 0.122, 0.113],
        [-1.282, x - 0.014, 0.397, 0.131, 0.148],
        [-1.056, x + 0.007, 0.389, 0.121, 0.137],
        [-0.79, x + 0.016, 0.336, 0.11, 0.088],
        [-0.362, x + 0.011, 0.221, 0.085, 0.026],
        [0.17, x, 0.221, 0.079, 0.029],
        [0.51, x - 0.007, 0.269, 0.076, 0.044],
        [0.76, x - 0.042, 0.31, 0.052, 0.041],
      ],
      [p.trim, p.hull, p.team, p.enamel, p.team],
    );
    m.grid(
      tail
        .slice(0, 5)
        .map((row, i) => [
          add(row[4], [0.006, 0.004, 0]),
          add(mix(row[4], row[5], 0.14 + i * 0.091), [0.006, 0.004, 0]),
        ]),
      p.hull,
      side,
    );
    louvres(m, [x + 0.124, 0.388, -1.165], [0.141, 0.053], a.vents, p.bright);
    rail(
      m,
      tail.slice(1, 8).map((row) => add(row[2], [0.005, 0, 0])),
      0.011,
      p.bright,
      6,
    );
    m.tube([x - 0.141, 0.363, a.stern - 0.055], [x - 0.1, 0.357, a.stern - 0.052], 0.018, p.red, 7);
    const brow = pod(
      m,
      [
        [0.828, x - 0.086, 0.387, 0.087, 0.033],
        [0.953, x - 0.082, 0.479, 0.137, 0.09],
        [1.052, x - 0.095, 0.529, 0.134, 0.109],
        [1.221, x - 0.106, 0.522, 0.11, 0.101],
        [a.tip - 0.275, x - 0.201, a.lamp + 0.018, 0.062, 0.047],
        [a.tip - 0.188, x - 0.245, a.lamp, 0.038, 0.028],
      ],
      [p.trim, p.team, p.team, p.hull, p.enamel],
    );
    rail(
      m,
      brow.slice(1, 6).map((row) => add(row[3], [0.008, 0, 0])),
      0.012,
      ice,
      7,
    );
    m.grid(
      brow.slice(1, 5).map((row) => [add(row[4], [0.005, 0.004, 0]), add(row[5], [0.005, 0.004, 0])]),
      p.darkGlass,
      up,
    );
    mountingArm(m, [a.cowl - 0.111, 0.469, 1.15], [x - 0.085, 0.462, 1.12], p.enamel);
    for (let i = 0; i < variant + 2; i++) {
      const t = (i + 1) / (variant + 3);
      const point = mix(brow[2][4], brow[3][4], t);
      const end = mix(brow[2][3], brow[3][3], t);
      m.tube(point, add(end, [0.007, 0, 0.019]), 0.009, p.metal, 5);
    }
    for (const z of [-1.291, -1.004]) {
      m.tube([x + 0.022, 0.487, z], [x + 0.104, 0.469, z + 0.018], 0.013, p.hull, 7);
      stud(m, [x + 0.105, 0.468, z + 0.017]);
    }
    // On the wide hull a dorsal blade sweeps up from each rear shoulder.
    // On the speed hull the same hardpoints hold a long pointed nacelle.
    if (variant === 1) {
      const fin = x + 0.047;
      const profile = [
        [fin, 0.448, -1.354],
        [fin, 0.705, -1.428],
        [fin, 0.674, -1.302],
        [fin, 0.427, -0.91],
      ];
      m.extrude(profile, [0.039, 0, 0], p.team, p.hull);
      rail(
        m,
        profile.slice(1).map((q) => add(q, [0.021, 0, 0])),
        0.019,
        p.enamel,
      );
      m.tube(add(profile[0], [0.021, 0.067, -0.02]), add(profile[1], [0.021, -0.021, 0]), 0.015, p.red);
    } else if (variant === 2) {
      const duct = pod(
        m,
        [
          [a.stern - 0.102, x + 0.024, 0.416, 0.039, 0.037],
          [-1.431, x + 0.043, 0.487, 0.069, 0.081],
          [-1.271, x + 0.041, 0.525, 0.071, 0.085],
          [-1.016, x + 0.015, 0.505, 0.042, 0.053],
          [-0.836, x + 0.013, 0.41, 0.026, 0.023],
        ],
        [p.team, p.enamel, p.team, p.hull, p.hull],
      );
      rail(
        m,
        duct.slice(0, 4).map((row) => row[3]),
        0.013,
        p.red,
      );
      m.face(
        duct.at(-1).map((q) => add(q, [0, 0, 0.005])),
        p.darkGlass,
        front,
      );
    }
  }

  // Sections along the span of a cambered blade, [X, Y, trailing Z, leading Z].
  function aerofoil(m, stations, upper, trim) {
    const rows = stations.map(([x, y, a, b]) => {
      const at = (u, h) => [x, y + h, a + (b - a) * u];
      return [
        at(0, -0.017),
        at(0, 0.01),
        at(0.23, 0.026),
        at(0.79, 0.029),
        at(1, 0.011),
        at(0.93, -0.016),
        at(0.4, -0.026),
      ];
    });
    const color = [p.hull, trim, upper, p.hull, p.trim, p.carbon, p.carbon];
    for (let j = 0; j < 7; j++) {
      const k = (j + 1) % 7;
      const dz = rows[0][k][2] - rows[0][j][2],
        dy = rows[0][k][1] - rows[0][j][1];
      m.grid(
        rows.map((row) => [row[j], row[k]]),
        color[j],
        [0, dz, -dy],
      );
    }
    m.face(rows[0], p.carbon, [-1, 0, 0]);
    m.face(rows.at(-1), upper, side);
    return rows;
  }

  function foil(m, a, variant) {
    const tip = 0.867 + variant * 0.023;
    const lead = 1.194 + (a.tip - 1.8) * 0.21;
    const blade = aerofoil(
      m,
      [
        [a.cowl - 0.058, 0.447, 0.946, lead],
        [a.cowl + 0.089, 0.476, 0.854, lead - 0.025],
        [0.691, 0.49, 0.79, 1.083],
        [tip, [0.436, 0.542, 0.389][variant], 0.49 - 0.07 * variant, 0.806 - 0.037 * variant],
      ],
      p.team,
      p.enamel,
    );
    const tail = aerofoil(
      m,
      [
        [a.rail - 0.105, 0.284, -1.409, -0.91],
        [a.rail + 0.03, 0.34, -1.51, -1.012],
        [tip - 0.065, 0.361, -1.576, -1.153],
        [tip + 0.041, [0.497, 0.551, 0.443][variant], -1.641, -1.334],
      ],
      p.enamel,
      p.team,
    );
    for (const rows of [blade, tail]) {
      const [x, y, aft] = rows.at(-1)[0],
        nose = rows.at(-1)[4][2];
      m.extrude(
        [
          [x, y - 0.091, aft - 0.048],
          [x, y + 0.171 + variant * 0.041, aft + 0.015],
          [x, y + 0.066, nose - 0.068],
          [x, y - 0.039, nose + 0.038],
        ],
        [0.018, 0, 0],
        p.team,
        p.hull,
      );
      m.face(
        [
          [x + 0.021, y - 0.021, aft - 0.021],
          [x + 0.021, y + 0.083, aft + 0.041],
          [x + 0.021, y + 0.043, nose - 0.053],
          [x + 0.021, y + 0.007, nose - 0.019],
        ],
        p.hull,
        side,
      );
      m.tube(
        [x + 0.023, y - 0.027, aft - 0.024],
        [x + 0.023, y + 0.101, aft + 0.023],
        0.012,
        rows === tail ? p.red : p.blue,
        6,
      );
      rail(
        m,
        rows.map((r) => add(r[1], [0, 0.004, -0.003])),
        0.008,
        p.metal,
        6,
      );
      for (let j = 0; j < variant + 2; j++) {
        const t = j * 0.131;
        const e = mix(rows[2][2], rows[3][2], t);
        const stop = mix(rows[2][3], rows[3][3], t);
        m.tube(e, stop, 0.007, p.hull, 5);
      }
    }
    for (const [x, y, z] of [mix(blade[2][3], blade[3][3], 0.65), tail[2][3]]) {
      const start = [a.rail - 0.04, 0.24, z + 0.05];
      m.tube(start, [x, y, z], 0.024, titanium, 8);
      m.tube(mix(start, [x, y, z], 0.48), mix(start, [x, y, z], 0.72), 0.032, p.team, 7);
      stud(m, [x, y + 0.005, z], up);
    }
    if (variant === 2) {
      // Outboard, staggered second wing. The central transom is reserved
      // for the player's interchangeable spoiler and its upright brackets.
      const second = aerofoil(
        m,
        [
          [0.711, 0.466, -1.582, -1.311],
          [0.84, 0.537, -1.66, -1.408],
          [tip + 0.042, 0.58, -1.703, -1.491],
        ],
        p.team,
        p.enamel,
      );
      rail(
        m,
        second.map((row) => row[0]),
        0.011,
        p.red,
      );
      m.tube(tail[2][3], second[1][3], 0.018, p.metal);
    }
    // A fluted rub strip visually links the two separated foils.
    const chine = pod(m, [
      [-1.105, a.rail, 0.251, 0.084, 0.059],
      [-0.58, a.rail + 0.018, 0.28, 0.085, 0.054],
      [0.08, a.rail + 0.039, 0.268, 0.056, 0.046],
      [0.717, a.rail - 0.013, 0.307, 0.041, 0.046],
    ]);
    rail(
      m,
      chine.map((row) => row[3]),
      0.009,
      p.metal,
      6,
    );
  }

  // Two impeller nacelles above the bow and two matching hot outlets aft.
  // The intake faces forward of the replaceable side-mounted compressor.
  function turbine(m, a, variant) {
    const x = a.rail + (variant === 1 ? 0.008 : 0.023);
    const r = [0.123, 0.133, 0.119][variant];
    const y = a.lamp + 0.047;
    const f = [x, y, 1.261],
      b = [x - 0.045, 0.414, a.stern - 0.057];
    mountingArm(m, [a.cowl - 0.078, 0.417, 1.027], [x, 0.396, 1.047], p.team);
    mountingArm(m, [a.rail - 0.145, 0.296, -1.309], [x - 0.029, 0.311, -1.357], p.team);
    for (const [center, axis, color] of [
      [f, front, ice],
      [b, rear, p.red],
    ]) {
      const offset = (d) => add(center, mul(axis, d));
      const len = axis === front ? 0.347 : 0.489;
      m.tube(offset(-len), offset(-0.056), 0.077, p.hull, 14, r * 0.92);
      m.tube(offset(-len + 0.026), offset(-len * 0.48), 0.088, p.team, 14, r * 0.79, false);
      for (const d of [-len + 0.027, -len * 0.49, -0.091]) {
        const radius = d === -len + 0.027 ? 0.093 : r * 0.94;
        m.tube(offset(d), offset(d + 0.015), radius, p.bright, 14, radius * 0.839, false);
      }
      port(m, center, axis, r, color, true);
      // Raised ribs bridge the collar and centre sleeve.
      for (let j = 0; j < a.vents + 4; j++) {
        const angle = (j / (a.vents + 3) - 0.35) * Math.PI;
        const direction = [Math.cos(angle), Math.sin(angle), 0];
        m.tube(
          add(offset(-len * 0.48), mul(direction, r * 0.91)),
          add(offset(-0.039), mul(direction, r * 0.962)),
          0.008,
          bronze,
          5,
        );
      }
    }
    const duct = [
      [x - 0.09, 0.288, -0.992],
      [x, 0.354, -1.072],
      [x + 0.059, 0.369, -0.879],
      [x + 0.075, 0.34, -0.579],
      [x + 0.05, 0.322, 0.191],
      [x + 0.043, 0.329, 0.644],
      [x + 0.057, 0.349, 0.843],
      [x + 0.042, 0.433, 0.976],
      [x, 0.481, 1.042],
    ];
    rail(m, duct, 0.043, p.metal, 9);
    rail(
      m,
      duct.slice(1, 7).map((point) => add(point, [-0.021, -0.077, 0])),
      0.021,
      bronze,
      7,
    );
    for (const t of [0.12, 0.87]) {
      m.tube(mix(duct[3], duct[4], t), mix(duct[3], duct[4], t + 0.064), 0.052, titanium, 10);
    }
    const guard = pod(m, [
      [-0.48, x + 0.06, 0.344, 0.067, 0.053],
      [-0.35, x + 0.083, 0.341, 0.074, 0.075],
      [0.108, x + 0.062, 0.331, 0.074, 0.061],
      [0.203, x + 0.029, 0.32, 0.052, 0.04],
    ]);
    m.grid(
      guard.map((row) => [add(row[3], [0.006, 0, 0]), add(row[4], [0.006, 0.002, 0])]),
      p.hull,
      side,
    );
    louvres(m, [x + 0.139, 0.328, -0.143], [0.144, 0.039], a.vents, bronze);
    m.tube([x - 0.056, 0.402, -1.298], [a.rail - 0.165, 0.341, -1.322], 0.049, p.team, 9);
    if (variant === 1) {
      // Second, smaller outlets share the yoke with the main impellers.
      const top = add(b, [0.031, 0.176, 0.108]);
      m.tube(add(b, [0, 0.084, 0.173]), add(top, [0, 0, 0.074]), 0.049, titanium);
      m.tube(add(top, [0, 0, 0.26]), add(top, [0, 0, 0.03]), 0.037, p.team, 10, 0.077);
      port(m, top, rear, 0.076, p.red, true);
    } else if (variant === 2) {
      for (const z of [1.209, -1.401]) {
        const inner = [x - 0.01, z > 0 ? y + 0.095 : 0.49, z];
        const tip = add(inner, [0.149, 0.048, -0.112]);
        const panel = [inner, tip, add(tip, [0.031, -0.009, -0.092]), add(inner, [0, 0, -0.191])];
        m.extrude(panel, [0, 0.021, 0], p.enamel, p.hull);
        m.tube(add(tip, [0.004, 0.012, 0]), add(panel[2], [0, 0.012, 0]), 0.014, z > 0 ? ice : p.red);
      }
    }
  }

  // A 1950s-inspired long-deck streamliner with two chromed spines, warm
  // round lamps, faded brass portholes and long swept rear fenders.
  function streamliner(m, a, variant) {
    const x = a.rail + 0.027;
    const nose = pod(
      m,
      [
        [0.762, x - 0.085, 0.371, 0.058, 0.032],
        [0.948, x - 0.039, 0.452, 0.096, 0.112],
        [1.124, x - 0.046, 0.504, 0.124, 0.143],
        [1.305, x - 0.097, 0.513, 0.113, 0.129],
        [a.tip - 0.246, x - 0.196, a.lamp + 0.055, 0.087, 0.089],
        [a.tip - 0.164, x - 0.227, a.lamp + 0.041, 0.055, 0.05],
      ],
      [p.trim, p.team, p.team, p.enamel, p.team],
    );
    const back = pod(
      m,
      [
        [a.stern - 0.076, x - 0.139, 0.414, 0.047, 0.093],
        [a.stern + 0.012, x - 0.095, 0.414, 0.088, 0.131],
        [-1.312, x - 0.008, 0.398, 0.098, 0.137],
        [-1.126, x + 0.016, 0.394, 0.095, 0.102],
        [-0.763, x + 0.018, 0.331, 0.096, 0.076],
        [-0.378, x + 0.017, 0.307, 0.077, 0.054],
        [0.18, x + 0.002, 0.321, 0.079, 0.049],
        [0.674, x - 0.019, 0.326, 0.065, 0.044],
        [0.839, x - 0.054, 0.341, 0.047, 0.039],
      ],
      [p.hull, p.enamel, p.team, p.team, p.enamel],
    );
    mountingArm(m, [a.cowl - 0.11, 0.47, 1.174], [x - 0.091, 0.463, 1.209], p.team);
    rail(
      m,
      nose.map((row) => add(row[5], [0, 0.008, 0])),
      0.012,
      p.bright,
      8,
    );
    rail(
      m,
      back.map((row) => add(row[3], [0.007, 0, 0])),
      0.014,
      p.bright,
      8,
    );
    rail(
      m,
      back.slice(1, 8).map((row) => add(row[2], [0.005, 0, 0])),
      0.007,
      bronze,
      6,
    );
    port(m, [x - 0.221, a.lamp + 0.054, a.tip - 0.152], front, 0.071, [1, 0.82, 0.46, 5]);
    for (let i = 0; i < 3; i++) {
      const row = nose[i + 1];
      const start = mix(row[3], nose[i + 2][3], 0.53);
      m.tube(add(start, [-0.026, 0, 0]), add(start, [0.017, 0, 0]), 0.038, p.bright, 12, 0.034);
      m.tube(add(start, [0.016, 0, 0]), add(start, [0.021, 0, 0]), 0.025, p.inset, 10);
    }
    const top = 0.702 + 0.042 * variant;
    const fin = [
      [x - 0.016, 0.392, -1.411],
      [x - 0.016, top, -1.44],
      [x - 0.016, top - 0.026, -1.31],
      [x - 0.016, 0.441, -0.839],
      [x - 0.016, 0.367, -0.808],
    ];
    m.extrude(fin, [0.046, 0, 0], p.team, p.hull);
    rail(
      m,
      fin.slice(0, 4).map((point) => add(point, [0.023, 0.008, 0])),
      0.019,
      p.metal,
    );
    const panel = [
      [x + 0.036, 0.474, -1.388],
      [x + 0.036, top - 0.061, -1.391],
      [x + 0.036, top - 0.084, -1.313],
      [x + 0.036, 0.458, -0.963],
    ];
    m.face(panel, p.enamel, side);
    m.face(
      [panel[0], mix(panel[0], panel[1], 0.24), mix(panel[2], panel[3], 0.68), panel[3]].map((point) =>
        add(point, [0.004, 0, 0]),
      ),
      bronze,
      side,
    );
    for (let j = 0; j < variant + 1; j++) {
      const origin = [x + 0.009, 0.524 + j * 0.073, -1.455];
      m.tube(add(origin, [0, 0, 0.047]), origin, 0.042, p.bright, 10, 0.039);
      m.tube(origin, add(origin, [0, 0, -0.013]), 0.032, p.red, 10, 0.027);
    }
    port(m, [x - 0.137, 0.413, a.stern - 0.082], rear, 0.058, p.red);
    const seam = back.slice(3, 8).map((row) => row[5]);
    rail(m, seam, 0.012, p.bright, 8);
  }

  // Folded, low-gloss armour with a recessed luminous slit. Separate outer
  // and inner faces make the bevel readable from the chase view.
  function plate(m, points, trim, face = p.hull) {
    const outline = points.map(([x, y, z]) => [x - 0.021, y, z]);
    m.extrude(outline, [0.025, 0, 0], face, p.carbon);
    const center = mul(points.reduce(add), 1 / points.length);
    const inset = points.map((point) => add(mix(point, center, 0.18), [0.012, 0, 0]));
    m.face(inset, trim, side);
    const inner = inset.map((point) => add(mix(point, center, 0.12), [0.006, 0, 0]));
    m.face(inner, p.carbon, side);
  }

  function stealth(m, a, variant) {
    const x = a.rail + 0.108;
    const armor = pod(
      m,
      [
        [a.stern - 0.123, x - 0.104, 0.452, 0.029, 0.035],
        [a.stern - 0.029, x - 0.083, 0.434, 0.094, 0.121],
        [-1.135, x - 0.064, 0.402, 0.136, 0.111],
        [-0.671, x - 0.063, 0.271, 0.111, 0.063],
        [0.071, x - 0.054, 0.277, 0.099, 0.063],
        [0.586, x - 0.073, 0.336, 0.081, 0.071],
        [0.866, x - 0.081, 0.402, 0.099, 0.073],
        [1.078, x - 0.117, 0.506, 0.124, 0.126],
        [1.314, x - 0.14, 0.485, 0.081, 0.074],
        [a.tip - 0.106, x - 0.284, a.lamp + 0.021, 0.012, 0.014],
      ],
      [p.hull, p.carbon, p.team, p.hull, p.teamShade],
    );
    for (const [j, k] of [
      [0, 3],
      [6, 9],
    ]) {
      const path = armor.slice(j, k + 1).map((row) => add(row[3], [0.009, 0, 0]));
      rail(m, path, 0.011, j ? cyan : p.red, 6);
      m.grid(
        armor
          .slice(j, k + 1)
          .map((row) => [add(row[4], [0.009, 0.005, 0]), add(mix(row[5], row[6], 0.52), [0, 0.01, 0])]),
        p.darkGlass,
        up,
      );
    }
    const fin = x + 0.024;
    const y = [0.648, 0.83, 0.756][variant];
    plate(
      m,
      [
        [fin, 0.292, -1.403],
        [fin, y, -1.461],
        [fin, 0.628, -1.294],
        [fin, 0.312, -0.776],
        [fin, 0.277, -0.794],
      ],
      cyan,
      p.team,
    );
    m.tube([fin + 0.034, 0.452, -1.428], [fin + 0.034, y - 0.058, -1.439], 0.012, p.red, 6);
    const tip = x + 0.007;
    plate(
      m,
      [
        [tip, 0.362, 0.698],
        [tip, 0.588, 0.967],
        [tip, 0.634, 1.119],
        [tip, 0.398, 1.364],
        [tip, 0.321, 1.184],
      ],
      cyan,
      p.team,
    );
    for (let i = 0; i < a.vents; i++) {
      const z = 0.848 + i * 0.067;
      m.face(
        [
          [tip + 0.022, 0.421, z],
          [tip + 0.022, 0.531, z + 0.123],
          [tip + 0.022, 0.516, z + 0.169],
          [tip + 0.022, 0.421, z + 0.039],
        ],
        i === 0 ? cyan : titanium,
        side,
      );
    }
    for (let i = 0; i < 3; i++) {
      const z = -0.619 + i * 0.298;
      m.extrude(
        [
          [x + 0.019, 0.212, z],
          [x + 0.019, 0.355, z + 0.147],
          [x + 0.019, 0.35, z + 0.322],
          [x + 0.019, 0.221, z + 0.237],
        ],
        [0.06, 0, 0],
        i === 1 ? p.team : p.hull,
        p.carbon,
      );
      m.face(
        [
          [x + 0.083, 0.235, z + 0.057],
          [x + 0.083, 0.32, z + 0.151],
          [x + 0.083, 0.32, z + 0.191],
          [x + 0.083, 0.235, z + 0.101],
        ],
        cyan,
        side,
      );
    }
    mountingArm(m, [a.cowl - 0.068, 0.442, 1.122], [tip, 0.456, 1.082], p.carbon);
    mountingArm(m, [a.rail - 0.036, 0.331, -1.259], [fin, 0.418, -1.315], p.carbon);
    const sweep = variant === 1 ? 0.101 : 0.021;
    const root = [x - 0.024, 0.423, -1.34];
    const keel = [fin + 0.039, 0.497 + sweep, -1.612];
    const outer = add(keel, [0.09, 0.009, 0.063]);
    m.extrude([root, keel, outer, [fin + 0.007, 0.401, -1.065]], [0, 0.021, 0], p.trim, p.hull);
    m.tube(keel, outer, 0.014, p.red, 6);
    if (variant === 2) {
      const blade = [tip + 0.079, 0.36, 1.055];
      m.extrude(
        [[a.rail, 0.412, 1.26], blade, add(blade, [-0.008, -0.015, 0.263]), [a.rail, 0.417, 1.472]],
        [0, 0.023, 0],
        p.carbon,
        p.team,
      );
      m.tube(blade, add(blade, [-0.008, -0.015, 0.263]), 0.012, cyan, 6);
    }
  }

  // The three trimaran chassis share their chine stations with the steering
  // fins in custom.js. The float tips and suspension above the rails can vary.
  function floatLines(a, variant) {
    const x = [0.865, 0.885, 0.839][variant];
    const len = a.tip + 0.02;
    const tail = a.stern - 0.141;
    const stations = [
      [tail, x - 0.051, 0.229, 0.077, 0.119],
      [tail + 0.184, x - 0.028, 0.224, 0.108, 0.166],
      [-1.209, x - 0.008, 0.198, 0.115, 0.187],
      [-0.805, x, 0.167, 0.089, 0.147],
      [-0.226, x + 0.012, 0.142, 0.077, 0.141],
      [0.28, x + 0.011, 0.157, 0.081, 0.153],
      [0.692, x - 0.019, 0.216, 0.097, 0.171],
      [0.987, x - 0.065, 0.266, 0.123, 0.179],
      [1.289, x - 0.113, 0.337, 0.11, 0.158],
      [len - 0.184, x - 0.2, 0.43, 0.073, 0.098],
      [len, x - 0.273, 0.484, 0.019, 0.02],
    ];
    return { x, tail, stations };
  }

  // A race trimaran with two pointed floats on pairs of exposed suspension
  // arms. The open tunnel between each float and the keel remains visible.
  function trimaran(m, a, variant) {
    const { x, tail, stations } = floatLines(a, variant);
    const float = pod(m, stations, [p.hull, p.team, p.team, p.enamel, p.trim]);
    const bottom = float.map((row) => add(row[2], [0.004, 0, 0]));
    rail(m, bottom, 0.011, titanium, 7);
    rail(
      m,
      float.slice(5).map((row) => add(row[3], [0.007, 0.003, 0])),
      0.013,
      cyan,
      8,
    );
    rail(
      m,
      float.slice(0, 4).map((row) => add(row[3], [0.007, 0, 0])),
      0.011,
      p.red,
      8,
    );
    for (const [j, z, y] of [
      [2, -1.185, 0.335],
      [4, -0.203, 0.292],
      [7, 1.021, 0.39],
    ]) {
      const a0 = [j === 7 ? a.cowl - 0.061 : a.rail - 0.067, y, z - 0.076],
        b0 = float[j][5];
      mountingArm(m, a0, add(b0, [0, -0.024, 0]), p.hull);
      const upper = add(a0, [0.016, 0.031, -0.059]);
      const lower = add(b0, [-0.026, -0.074, 0.039]);
      m.tube(upper, lower, 0.021, p.bright, 9);
      m.tube(mix(upper, lower, 0.23), mix(upper, lower, 0.68), 0.032, bronze, 9);
      m.tube(add(b0, [0, -0.016, 0]), add(b0, [0, 0.023, 0]), 0.054, p.graphite, 10);
      stud(m, add(b0, [0, 0.023, 0]), up, 0.024);
    }
    const fin = x + 0.018,
      extra = variant === 1 ? 0.162 : 0;
    m.extrude(
      [
        [fin, 0.307, tail + 0.046],
        [fin, 0.594 + extra, tail - 0.117],
        [fin, 0.662 + extra, tail + 0.025],
        [fin, 0.523 + extra * 0.27, tail + 0.264],
        [fin, 0.31, -1.021],
      ],
      [0.039, 0, 0],
      p.team,
      p.hull,
    );
    m.face(
      [
        [fin + 0.043, 0.402, tail + 0.08],
        [fin + 0.043, 0.584 + extra, tail - 0.078],
        [fin + 0.043, 0.621 + extra, tail + 0.011],
        [fin + 0.043, 0.423, tail + 0.303],
      ],
      p.enamel,
      side,
    );
    m.tube(
      [fin + 0.018, 0.418, tail - 0.014],
      [fin + 0.018, 0.581 + extra, tail - 0.111],
      0.012,
      p.red,
      6,
    );
    if (variant === 2) {
      const blade = aerofoil(
        m,
        [
          [x - 0.117, 0.441, tail - 0.061, tail + 0.158],
          [fin + 0.019, 0.536, tail - 0.104, tail + 0.136],
          [x + 0.165, 0.612, tail - 0.154, tail + 0.017],
        ],
        p.enamel,
        p.team,
      );
      rail(
        m,
        blade.map((row) => row[0]),
        0.009,
        p.red,
      );
    }
    port(m, [x - 0.051, 0.236, tail - 0.015], rear, 0.078, p.blue, true);
    const ridge = float.slice(7, 11);
    m.grid(
      ridge.map((row) => [add(row[5], [0, 0.004, 0]), add(row[6], [0, 0.004, 0])]),
      p.team,
      up,
    );
    for (let i = 0; i < a.vents; i++) {
      const t = (i + 1) / (a.vents + 1);
      const start = mix(float[7][4], float[8][4], t),
        stop = mix(float[7][5], float[8][5], t);
      m.tube(add(start, [0, 0.006, 0]), add(stop, [0, 0.008, 0.031]), 0.008, p.carbon, 5);
    }
  }

  // The later production run uses the same three saddles and footwells.
  // The two Sport additions are a compact sprint machine and a taller
  // board with open side scoops. The original three stay completely bare.
  function sprint(m, a) {
    const x = a.rail + 0.055;
    const cheeks = pod(
      m,
      [
        [0.767, x - 0.107, 0.34, 0.061, 0.041],
        [0.937, x - 0.068, 0.397, 0.106, 0.091],
        [1.124, x - 0.082, 0.468, 0.128, 0.088],
        [1.267, x - 0.097, 0.478, 0.128, 0.078],
        [1.492, x - 0.198, 0.467, 0.079, 0.049],
        [a.tip - 0.105, 0.212, 0.46, 0.035, 0.02],
      ],
      [p.carbon, p.team, p.hull, p.team, p.enamel],
    );
    rail(
      m,
      cheeks.slice(2).map((row) => row[3]),
      0.014,
      ice,
    );
    for (let i = 0; i < 4; i++) {
      const t = (i + 1) / 5;
      const start = mix(cheeks[2][4], cheeks[3][4], t);
      const stop = mix(cheeks[2][2], cheeks[3][2], t);
      m.extrude(
        [start, add(start, [0, 0, 0.019]), add(stop, [0, 0, 0.078]), add(stop, [0, 0, 0.049])],
        [0.047, 0, -0.013],
        p.hull,
        p.team,
      );
    }
    // Drop the sill below the vinyl. The rear pod has a recessed red strip.
    const tail = pod(
      m,
      [
        [-1.528, x - 0.014, 0.361, 0.064, 0.067],
        [-1.206, x - 0.018, 0.392, 0.11, 0.094],
        [-0.934, x - 0.06, 0.332, 0.092, 0.057],
        [-0.49, x - 0.045, 0.225, 0.048, 0.03],
        [0.124, x - 0.051, 0.217, 0.045, 0.02],
        [0.615, x - 0.071, 0.262, 0.041, 0.025],
      ],
      [p.trim, p.hull, p.team, p.enamel, p.team],
    );
    rail(
      m,
      tail.slice(0, 3).map((row) => row[3]),
      0.013,
      p.red,
    );
    mountingArm(m, [a.rail - 0.122, 0.276, -1.13], [x - 0.025, 0.343, -1.154]);
    const bevel = tail[0].map((point) => add(point, [0, 0, -0.004]));
    m.face(bevel, p.darkGlass, rear);
    m.tube(add(bevel[7], [0, 0, -0.006]), add(bevel[3], [0, 0, -0.006]), 0.013, p.red);
    const blade = aerofoil(
      m,
      [
        [x - 0.057, 0.435, -1.329, -1.042],
        [x + 0.062, 0.451, -1.449, -1.084],
        [x + 0.132, 0.526, -1.562, -1.334],
      ],
      p.team,
      p.hull,
    );
    rail(
      m,
      blade.map((row) => row[1]),
      0.011,
      p.enamel,
    );
  }

  function slalom(m, a) {
    const x = a.rail + 0.042;
    // Paired mouldings frame a crescent-shaped intake on each shoulder.
    const intake = pod(
      m,
      [
        [0.776, x - 0.143, 0.377, 0.047, 0.03],
        [0.956, x - 0.121, 0.427, 0.094, 0.069],
        [1.125, x - 0.054, 0.449, 0.106, 0.097],
        [1.334, x - 0.099, 0.482, 0.085, 0.081],
        [1.51, x - 0.169, 0.518, 0.057, 0.032],
        [a.tip + 0.022, 0.278, 0.542, 0.019, 0.016],
      ],
      [p.hull, p.team, p.enamel, p.team, p.hull],
    );
    const lip = pod(
      m,
      [
        [0.897, x - 0.121, 0.39, 0.042, 0.034],
        [1.032, x - 0.055, 0.523, 0.072, 0.062],
        [1.149, x - 0.081, 0.609, 0.082, 0.043],
        [1.271, x - 0.113, 0.622, 0.067, 0.042],
        [1.449, x - 0.134, 0.521, 0.047, 0.031],
      ],
      [p.carbon, p.hull, p.team, p.team, p.enamel],
    );
    rail(
      m,
      lip.map((row) => row[3]),
      0.013,
      p.blue,
    );
    rail(
      m,
      intake.slice(2).map((row) => row[3]),
      0.012,
      ice,
    );
    for (let i = 0; i < 3; i++) {
      const t = i * 0.26;
      m.tube(mix(intake[2][4], intake[3][4], t), mix(lip[2][2], lip[3][2], t), 0.009, p.graphite, 6);
    }
    const grab = pod(m, [
      [-1.342, x - 0.014, 0.428, 0.079, 0.054],
      [-1.204, x + 0.025, 0.418, 0.092, 0.076],
      [-0.998, x + 0.027, 0.314, 0.092, 0.064],
      [-0.63, x - 0.008, 0.257, 0.068, 0.035],
      [-0.337, x - 0.048, 0.249, 0.042, 0.024],
    ]);
    rail(
      m,
      grab.slice(0, 3).map((row) => row[4]),
      0.017,
      p.red,
    );
    rail(
      m,
      [
        grab[0][5],
        [x + 0.027, 0.589, -1.39],
        [x + 0.061, 0.591, -1.238],
        [x + 0.057, 0.461, -1.104],
        grab[2][5],
      ],
      0.024,
      p.team,
    );
    mountingArm(m, [a.rail - 0.152, 0.31, -1.13], [x, 0.357, -1.188], p.team);
    m.tube(grab[1][3], grab[1][4], 0.022, p.bright);
  }

  // An offshore rally skid with inset rectangular lamps, boxed corners and
  // sprung tubular mounts. The low plate stops short of the bolt-on splitter.
  function raid(m, a) {
    const x = a.rail + 0.106;
    const bumper = pod(
      m,
      [
        [0.934, x - 0.126, 0.368, 0.087, 0.039],
        [1.121, x - 0.085, 0.388, 0.133, 0.071],
        [1.341, x - 0.075, 0.399, 0.121, 0.092],
        [1.591, x - 0.19, 0.419, 0.101, 0.077],
        [1.862, 0.226, 0.459, 0.112, 0.053],
        [a.tip + 0.078, 0.078, 0.469, 0.076, 0.039],
      ],
      [p.trim, p.team, p.team, p.hull, p.hull],
    );
    rail(
      m,
      bumper.map((row) => row[2]),
      0.019,
      p.metal,
    );
    const bar = [
      [a.cowl - 0.049, 0.472, 0.982],
      [x - 0.047, 0.516, 1.019],
      [x - 0.016, 0.532, 1.208],
      [x - 0.077, 0.54, 1.399],
      [x - 0.203, 0.507, 1.669],
      [0.225, 0.507, 1.892],
      [0.001, 0.512, a.tip + 0.065],
    ];
    rail(m, bar, 0.032, p.team);
    for (const i of [1, 2, 3]) m.tube(bumper[i][4], bar[i + 1], 0.021, titanium);
    const origin = [x - 0.126, 0.638, 1.45];
    const lens = (w, h, z) =>
      [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ].map(([u, v]) => add(origin, [u, v, z - 0.25 * u]));
    m.extrude(lens(0.119, 0.061, -0.092), [0, 0, 0.098], p.inset, p.graphite);
    const brackets = lens(0.096, 0.057, -0.054);
    m.tube(brackets[0], bar[4], 0.014, p.bright);
    m.tube(brackets[1], bar[3], 0.014, p.bright);
    for (let i = 0; i < 4; i++) {
      const dx = (i - 1.5) * 0.052;
      m.extrude(
        lens(0.021, 0.036, 0.006).map((q) => add(q, [dx, 0, -0.25 * dx])),
        [0, 0, 0.011],
        i ? ice : amber,
        p.metal,
      );
    }
    const railPath = [
      [a.rail - 0.09, 0.284, -1.209],
      [x - 0.025, 0.32, -1.438],
      [x + 0.023, 0.328, -1.236],
      [x + 0.01, 0.246, -0.508],
      [x, 0.249, 0.404],
      [x - 0.01, 0.328, 1.013],
      bumper[1][4],
    ];
    rail(m, railPath, 0.041, p.hull, 9);
    rail(
      m,
      railPath.slice(1, 6).map((q) => add(q, [0, 0.033, 0])),
      0.021,
      p.team,
    );
    for (const z of [-1.22, -0.431, 0.389]) {
      const y = z < -1 ? 0.293 : 0.239;
      mountingArm(m, [a.rail - 0.118, y, z], [x + 0.012, y, z + 0.04], p.team);
    }
    const top = [x + 0.029, 0.683, -1.392];
    rail(m, [railPath[1], top, [x + 0.041, 0.545, -1.176], railPath[3]], 0.026, p.bright);
    m.tube(railPath[2], top, 0.032, p.team);
    m.tube(add(top, [0, -0.101, 0.021]), top, 0.039, p.red);
  }

  // A segmented inflatable fender sits in its own reinforced cradle. Each
  // belt fits the local section rather than floating over a tapered tube.
  function patrol(m, a) {
    const x = a.rail + 0.091;
    const pad = pod(
      m,
      [
        [-1.465, x, 0.379, 0.082, 0.084],
        [-1.305, x + 0.031, 0.385, 0.113, 0.121],
        [-1.094, x + 0.028, 0.33, 0.13, 0.117],
        [-0.739, x + 0.015, 0.296, 0.113, 0.093],
        [-0.394, x + 0.011, 0.279, 0.102, 0.089],
        [0.11, x + 0.011, 0.287, 0.104, 0.082],
        [0.481, x + 0.008, 0.291, 0.094, 0.078],
        [0.916, x - 0.029, 0.34, 0.099, 0.098],
        [1.173, x - 0.081, 0.394, 0.114, 0.119],
        [1.454, x - 0.25, 0.469, 0.117, 0.091],
        [a.tip - 0.12, 0.305, 0.491, 0.093, 0.081],
        [a.tip + 0.035, 0.109, 0.49, 0.077, 0.046],
      ],
      [p.rubber, p.team, p.team, p.team, p.hull],
    );
    const rope = [];
    for (const i of [1, 3, 5, 7, 9, 10]) {
      const row = pad[i];
      m.grid(
        [row.map((q) => add(q, [0.007, 0.003, -0.038])), row.map((q) => add(q, [0.007, 0.003, 0.021]))],
        p.graphite,
        null,
        true,
      );
      const eye = add(row[4], [0.006, 0.032, 0]);
      m.tube(row[4], eye, 0.026, titanium, 8);
      rope.push(eye);
    }
    rail(m, rope, 0.012, p.enamel);
    for (const i of [2, 6, 8]) {
      const [, , z] = pad[i][5];
      const y = i === 8 ? 0.412 : 0.273;
      mountingArm(m, [i === 8 ? a.cowl - 0.097 : a.rail - 0.167, y, z], pad[i][8], p.trim);
    }
    port(m, [x, 0.379, -1.481], rear, 0.079, p.red);
    rail(m, [pad[7][5], [x - 0.028, 0.518, 0.957], [x - 0.07, 0.559, 1.185], pad[9][5]], 0.026, p.hull);
    m.tube([x - 0.071, 0.564, 1.177], [x - 0.057, 0.635, 1.187], 0.034, p.graphite);
    m.tube([x - 0.056, 0.641, 1.114], [x - 0.084, 0.637, 1.282], 0.069, p.metal, 10);
    port(m, [x - 0.084, 0.637, 1.304], front, 0.071, amber);
    const handle = [pad[3][5], [x + 0.011, 0.544, -0.927], [x + 0.002, 0.582, -1.219], pad[1][5]];
    rail(m, handle, 0.028, p.bright);
    m.tube(handle[1], handle[2], 0.034, p.rubber, 9);
  }

  // Endurance tourer with full-length running boards, waterproof panniers
  // and a raised luggage rack. The rim follows the lid's sloped hinges.
  function grandTour(m, a) {
    const x = a.rail + 0.042;
    const trunk = pod(
      m,
      [
        [-1.455, x + 0.005, 0.458, 0.089, 0.111],
        [-1.277, x + 0.022, 0.461, 0.107, 0.136],
        [-0.973, x + 0.028, 0.433, 0.114, 0.139],
        [-0.826, x + 0.017, 0.394, 0.091, 0.121],
        [-0.636, x - 0.017, 0.327, 0.055, 0.065],
        [-0.428, x - 0.051, 0.267, 0.026, 0.031],
      ],
      [p.trim, p.hull, p.team, p.team, p.enamel],
    );
    rail(
      m,
      trunk.slice(0, 5).map((row) => row[3]),
      0.012,
      p.bright,
    );
    for (const row of trunk.slice(1, 3)) {
      m.tube(row[2], row[4], 0.021, titanium);
      stud(m, row[4]);
    }
    const rack = [
      [x - 0.063, 0.548, -1.34],
      [x - 0.063, 0.664, -1.339],
      [x - 0.037, 0.653, -0.937],
      [x - 0.042, 0.523, -0.917],
    ];
    const outer = rack.map((q) => add(q, [0.132, 0, 0.019]));
    rail(m, rack, 0.014, p.bright);
    rail(m, outer, 0.014, p.bright);
    for (let i = 0; i < 5; i++) {
      const t = i * 0.25;
      m.tube(mix(rack[1], rack[2], t), mix(outer[1], outer[2], t), 0.013, p.graphite);
    }
    m.tube(trunk[0][2], trunk[0][4], 0.022, p.red);
    m.tube(trunk[0][4], trunk[0][6], 0.021, p.red);
    mountingArm(m, [a.rail - 0.139, 0.304, -1.174], [x, 0.361, -1.224], p.team);
    const rocker = pod(
      m,
      [
        [-1.28, x - 0.061, 0.293, 0.059, 0.054],
        [-0.617, x - 0.024, 0.253, 0.057, 0.032],
        [0.416, x - 0.018, 0.252, 0.046, 0.026],
        [0.717, x - 0.043, 0.292, 0.093, 0.063],
        [0.996, x - 0.066, 0.466, 0.144, 0.158],
        [1.196, x - 0.107, 0.523, 0.116, 0.134],
        [1.357, x - 0.162, 0.538, 0.097, 0.083],
        [1.52, x - 0.283, 0.548, 0.069, 0.049],
      ],
      [p.graphite, p.team, p.enamel, p.team, p.hull],
    );
    rail(
      m,
      rocker.slice(0, 5).map((row) => row[2]),
      0.014,
      p.bright,
    );
    rail(
      m,
      rocker.slice(4).map((row) => row[3]),
      0.017,
      ice,
    );
    mountingArm(m, [a.cowl - 0.126, 0.465, 1.128], [x - 0.051, 0.48, 1.084], p.enamel);
    // Smoked deflector over each headlight, on articulated chrome mounts.
    const panel = rocker
      .slice(4)
      .map((row, i) => [row[4], add(row[5], [-0.031, 0.15 - i * 0.045, -0.081 + i * 0.017])]);
    m.grid(panel, p.darkGlass, up);
    rail(
      m,
      panel.map((row) => row[1]),
      0.011,
      p.bright,
    );
    for (const i of [0, 2]) m.tube(rocker[i + 4][6], panel[i][1], 0.012, p.metal);
  }

  function longtail(m, a) {
    const x = a.rail + 0.074;
    // Flush red wraparound lamps and a long tapered fairing on either side.
    const fairing = pod(
      m,
      [
        [a.stern - 0.128, x + 0.031, 0.436, 0.034, 0.024],
        [-1.461, x + 0.031, 0.469, 0.074, 0.072],
        [-1.205, x + 0.007, 0.454, 0.102, 0.127],
        [-0.993, x, 0.416, 0.117, 0.127],
        [-0.812, x - 0.027, 0.331, 0.089, 0.067],
        [-0.429, x - 0.049, 0.241, 0.046, 0.032],
        [0.142, x - 0.043, 0.23, 0.043, 0.028],
        [0.494, x - 0.043, 0.26, 0.06, 0.044],
        [0.867, x - 0.047, 0.388, 0.092, 0.064],
        [1.069, x - 0.073, 0.474, 0.134, 0.116],
        [1.341, x - 0.136, 0.528, 0.116, 0.089],
        [1.65, x - 0.273, 0.487, 0.067, 0.05],
        [a.tip - 0.077, 0.179, 0.45, 0.042, 0.022],
      ],
      [p.teamShade, p.team, p.team, p.hull, p.enamel],
    );
    rail(
      m,
      fairing.slice(0, 4).map((row) => row[3]),
      0.018,
      p.red,
    );
    rail(
      m,
      fairing.slice(4, 9).map((row) => row[2]),
      0.014,
      p.bright,
    );
    rail(
      m,
      fairing.slice(9).map((row) => row[3]),
      0.017,
      p.blue,
    );
    mountingArm(m, [a.rail - 0.133, 0.294, -1.195], [x, 0.374, -1.204], p.trim);
    mountingArm(m, [a.cowl - 0.078, 0.429, 1.124], [x - 0.04, 0.477, 1.125], p.enamel);
    louvres(m, [x + 0.101, 0.452, -1.111], [0.135, 0.059], 6, p.bright);
    const fender = fairing.slice(8, 12);
    m.grid(
      fender.map((row) => [add(row[4], [0.005, 0.004, 0]), add(row[5], [0, 0.004, 0])]),
      p.darkGlass,
      up,
    );
    for (let i = 0; i < 4; i++) {
      const t = (i + 1) / 5;
      m.tube(
        mix(fender[1][4], fender[2][4], t),
        mix(fender[1][5], fender[2][5], t),
        0.009,
        p.graphite,
        6,
      );
    }
    // Twin upswept trim blades with a ribbed insert between their flanges.
    const wing = aerofoil(
      m,
      [
        [x - 0.031, 0.531, -1.383, -0.992],
        [x + 0.084, 0.563, -1.485, -1.081],
        [x + 0.136, 0.634, -1.601, -1.289],
        [x + 0.156, 0.739, -1.673, -1.486],
      ],
      p.team,
      p.enamel,
    );
    rail(
      m,
      wing.map((row) => row[1]),
      0.012,
      p.red,
    );
    m.tube(fairing[2][4], wing[1][3], 0.019, p.metal);
  }

  // A pair of closed hydrofoil loops. Each pressure and suction surface is
  // lofted separately, all the way around the wingtip and back to the hull.
  function loopFoil(m, a) {
    for (const aft of [false, true]) {
      const root = aft ? a.rail - 0.128 : a.cowl - 0.069;
      const h = aft ? 0.289 : 0.41,
        z = aft ? -1.139 : 1.074;
      const wing = aerofoil(
        m,
        [
          [root, h, z - 0.142, z + 0.14],
          [0.709, h - 0.026, z - 0.257, z + 0.129],
          [0.853, h - 0.017, z - 0.426, z - 0.12],
          [0.942, h + 0.039, z - 0.571, z - 0.308],
          [0.973, h + 0.137, z - 0.617, z - 0.371],
          [0.934, h + 0.237, z - 0.576, z - 0.304],
          [0.833, h + 0.289, z - 0.469, z - 0.186],
          [0.711, h + 0.259, z - 0.336, z - 0.082],
          [root + 0.032, h + 0.05, z - 0.187, z + 0.042],
        ],
        p.team,
        p.enamel,
      );
      rail(
        m,
        wing.map((row) => row[1]),
        0.013,
        aft ? p.red : ice,
      );
      rail(
        m,
        wing.slice(2, 7).map((row) => row[4]),
        0.009,
        p.bright,
      );
      const support = add(wing[6][3], [-0.028, -0.083, 0]);
      m.tube(wing[2][3], support, 0.017, p.metal);
      m.tube(mix(wing[2][3], support, 0.76), wing[6][3], 0.026, p.graphite);
      stud(m, wing[5][4]);
    }
    const edge = pod(m, [
      [-1.102, a.rail, 0.291, 0.062, 0.047],
      [-0.441, a.rail + 0.043, 0.248, 0.055, 0.034],
      [0.22, a.rail + 0.021, 0.239, 0.038, 0.033],
      [0.794, a.rail - 0.049, 0.339, 0.067, 0.051],
    ]);
    rail(
      m,
      edge.map((row) => row[4]),
      0.011,
      p.enamel,
    );
  }

  // Staggered hydroplanes with a planted, broad stern and small wing fences.
  function stackFoil(m, a) {
    for (const aft of [false, true]) {
      const z = aft ? -1.033 : 1.14,
        h = aft ? 0.277 : 0.422,
        root = aft ? 0.51 : 0.449;
      const span = aft ? 0.938 : 0.913,
        sweep = aft ? -0.104 : -0.192;
      const blades = [];
      for (let i = 0; i < (aft ? 3 : 2); i++) {
        const height = h + i * 0.137;
        const shift = z + i * sweep;
        const foil = aerofoil(
          m,
          [
            [root + i * 0.09, height, shift - 0.178, shift + 0.08],
            [0.768, height + 0.037, shift - 0.24, shift + 0.079],
            [span, height + 0.029, shift - 0.372, shift - 0.128],
          ],
          i === 1 ? p.hull : p.team,
          i === 1 ? p.team : p.enamel,
        );
        rail(
          m,
          foil.map((row) => row[1]),
          0.011,
          aft ? p.red : p.blue,
        );
        blades.push(foil);
      }
      const last = blades.at(-1),
        top = last[2][1];
      const fence = [
        [span, h - 0.062, z - 0.38],
        add(top, [0, 0.109, -0.023]),
        add(top, [0, 0.069, 0.217]),
        [span, h + 0.023, z - 0.057],
      ];
      plate(m, fence, p.enamel, p.team);
      for (const row of [0, 1]) {
        const base = blades[0][row][3];
        m.tube(base, last[row][3], 0.018, p.bright);
      }
      m.tube(blades[0][1][2], last[2][3], 0.011, p.metal, 6);
    }
    const sill = [
      [a.rail - 0.044, 0.263, -1.087],
      [a.rail + 0.03, 0.266, -0.667],
      [a.rail + 0.031, 0.237, 0.222],
      [a.rail + 0.024, 0.29, 0.693],
      [a.cowl, 0.391, 1.021],
    ];
    rail(m, sill, 0.033, p.team);
    rail(
      m,
      sill.map((x) => add(x, [0.016, 0.031, 0])),
      0.011,
      p.bright,
    );
  }

  // A low ram intake at the bow and a circular fan enclosed by a squared-off
  // vectoring shroud at the other end. The copper lines are independent tubes.
  function vectorJet(m, a) {
    const x = a.rail + 0.117;
    const intake = pod(
      m,
      [
        [0.701, x - 0.134, 0.301, 0.062, 0.047],
        [0.89, x - 0.07, 0.331, 0.122, 0.083],
        [1.046, x - 0.029, 0.471, 0.143, 0.152],
        [1.323, x - 0.051, 0.513, 0.153, 0.149],
      ],
      [p.trim, p.hull, p.team, p.team, p.hull],
    );
    port(m, [x - 0.051, 0.513, 1.365], front, 0.137, amber, true);
    mountingArm(m, [a.cowl - 0.103, 0.425, 1.094], [x - 0.038, 0.412, 1.093], p.team);
    const tail = pod(
      m,
      [
        [a.stern - 0.012, x - 0.022, 0.478, 0.144, 0.146],
        [-1.42, x, 0.498, 0.142, 0.144],
        [-1.194, x + 0.009, 0.482, 0.122, 0.119],
        [-0.926, x - 0.041, 0.36, 0.076, 0.064],
        [-0.733, x - 0.107, 0.289, 0.047, 0.046],
      ],
      [p.hull, p.team, p.trim, p.team, p.enamel],
    );
    port(m, [x - 0.022, 0.478, a.stern - 0.044], rear, 0.119, p.red, true);
    mountingArm(m, [a.rail - 0.131, 0.31, -1.207], [x, 0.418, -1.211], p.team);
    const cover = tail[0].map((q) => add(q, [0, 0, -0.074]));
    // The top and bottom lips leave the rotating centre of the outlet open.
    for (const stripe of [
      [0, 1, 2],
      [4, 5, 6],
    ]) {
      m.grid(
        [tail[0], cover].map((row) => stripe.map((i) => row[i])),
        p.team,
        stripe[0] === 0 ? [0, -1, 0] : up,
      );
      rail(
        m,
        stripe.map((i) => cover[i]),
        0.014,
        p.bright,
      );
    }
    for (const [duct, light] of [
      [tail, p.red],
      [intake, amber],
    ]) {
      rail(
        m,
        duct.map((row) => row[4]),
        0.013,
        light,
      );
      for (let j = 0; j < 4; j++) {
        const t = (j + 1) / 5;
        const from = duct === tail ? 0 : 2;
        const point = (k) => mix(duct[from][k], duct[from + 1][k], t);
        m.tube(point(4), point(5), 0.011, p.graphite, 6);
      }
    }
    const line = [
      tail[2][2],
      [x + 0.053, 0.304, -0.883],
      [x + 0.036, 0.244, -0.603],
      [x + 0.032, 0.238, 0.322],
      [x + 0.031, 0.328, 0.69],
      intake[1][3],
      intake[2][2],
    ];
    rail(m, line, 0.028, bronze);
    rail(
      m,
      line.map((q) => add(q, [-0.059, 0.028, 0])),
      0.031,
      titanium,
    );
    for (const z of [-0.472, 0.18]) {
      m.tube([x + 0.034, 0.243, z], [x + 0.034, 0.242, z + 0.071], 0.038, p.graphite);
      m.tube([x - 0.056, 0.277, z], [x + 0.038, 0.247, z], 0.019, p.metal);
    }
  }

  // Vortex banks tilt upwards, exposing the pitched vanes from the saddle
  // and from above. Each sits in a cradle with an exposed hydraulic damper.
  function vortex(m, a) {
    const x = a.rail + 0.065;
    const pads = pod(
      m,
      [
        [-1.447, x + 0.021, 0.37, 0.083, 0.061],
        [-1.216, x + 0.013, 0.433, 0.11, 0.08],
        [-0.923, x + 0.011, 0.313, 0.088, 0.052],
        [-0.547, x + 0.012, 0.251, 0.068, 0.035],
        [0.524, x - 0.012, 0.258, 0.066, 0.029],
        [0.815, x - 0.043, 0.392, 0.094, 0.065],
        [1.082, x - 0.092, 0.474, 0.128, 0.081],
        [1.343, x - 0.161, 0.44, 0.038, 0.061],
      ],
      [p.hull, p.team, p.team, p.enamel, p.team],
    );
    rail(
      m,
      pads.slice(1, 7).map((row) => row[3]),
      0.023,
      titanium,
      8,
    );
    for (const aft of [false, true]) {
      const direction = unit([0.27, 0.789, aft ? -0.564 : 0.564]);
      const base = aft ? [x, 0.419, -1.233] : [x - 0.102, 0.45, 1.064];
      const point = (d) => add(base, mul(direction, d));
      mountingArm(
        m,
        aft ? [a.rail - 0.153, 0.302, -1.168] : [a.cowl - 0.105, 0.436, 1.151],
        add(base, [0, -0.041, 0]),
        p.team,
      );
      m.tube(point(-0.044), point(0.082), 0.094, p.hull, 14, 0.132);
      m.tube(point(0.062), point(0.117), 0.134, p.team, 14, 0.14);
      m.tube(point(0.091), point(0.107), 0.141, p.bright, 14, 0.14, false);
      port(m, point(0.194), direction, 0.151, aft ? p.red : ice, true);
      const upper = add(point(0.101), [0.074, 0.042, 0]);
      const lower = pads[aft ? 2 : 5][3];
      m.tube(lower, upper, 0.019, p.bright, 9);
      m.tube(mix(lower, upper, 0.09), mix(lower, upper, 0.49), 0.034, bronze, 10);
      for (let j = 0; j < 4; j++) {
        const t = 0.14 + j * 0.083;
        m.tube(mix(lower, upper, t), mix(lower, upper, t + 0.027), 0.038, p.carbon, 8, 0.038, false);
      }
      const joint = [a.rail - 0.004, 0.286, aft ? -0.775 : 0.671];
      m.tube(lower, joint, 0.026, p.team);
    }
  }

  // Split cowl and a polished vertical tail on the touring streamliner.
  // Fluted chrome follows the fenders and folds around the lamp bezels.
  function deco(m, a) {
    const x = a.rail + 0.039;
    const rearDeck = pod(
      m,
      [
        [-1.602, x + 0.026, 0.442, 0.057, 0.085],
        [-1.338, x + 0.012, 0.462, 0.093, 0.132],
        [-1.006, x - 0.021, 0.371, 0.097, 0.103],
        [-0.694, x - 0.033, 0.319, 0.071, 0.061],
        [0.091, x - 0.041, 0.241, 0.043, 0.039],
        [0.731, x - 0.054, 0.298, 0.059, 0.054],
      ],
      [p.trim, p.team, p.enamel, p.enamel, p.team],
    );
    const nose = pod(
      m,
      [
        [0.736, x - 0.069, 0.321, 0.046, 0.048],
        [0.994, x - 0.034, 0.495, 0.103, 0.119],
        [1.212, x - 0.065, 0.602, 0.137, 0.132],
        [1.403, x - 0.127, 0.621, 0.101, 0.121],
        [a.tip - 0.085, x - 0.234, 0.567, 0.062, 0.069],
      ],
      [p.graphite, p.team, p.enamel, p.enamel, p.team],
    );
    mountingArm(m, [a.rail - 0.149, 0.312, -1.206], [x, 0.376, -1.23], p.enamel);
    mountingArm(m, [a.cowl - 0.157, 0.453, 1.188], [x - 0.04, 0.529, 1.204], p.enamel);
    port(m, [x - 0.243, 0.565, a.tip - 0.067], front, 0.076, [1, 0.87, 0.61, 5]);
    port(m, [x + 0.026, 0.437, -1.626], rear, 0.064, p.red);
    const finX = x + 0.019;
    const points = [
      [finX, 0.436, -1.48],
      [finX, 0.768, -1.622],
      [finX, 0.802, -1.475],
      [finX, 0.643, -1.249],
      [finX, 0.452, -0.991],
    ];
    m.extrude(points, [0.031, 0, 0], p.team, p.hull);
    m.face(
      points.map((q) => add(mix(q, points[3], 0.084), [-0.004, 0, 0])),
      p.enamel,
      [-1, 0, 0],
    );
    rail(
      m,
      points.slice(1).map((q) => add(q, [0.016, 0.005, 0])),
      0.017,
      p.bright,
    );
    const hub = [finX + 0.038, 0.55, -1.36];
    for (let i = 0; i < 5; i++) {
      const target = mix(points[1], points[3], i * 0.25);
      m.tube(hub, add(target, [0.029, 0, 0]), 0.009, bronze, 5);
    }
    stud(m, hub, side, 0.024);
    for (const deck of [nose, rearDeck]) {
      for (const t of [0, 0.27, 0.54]) {
        rail(
          m,
          deck.map((row) => add(mix(row[3], row[4], t), [0.006, 0, 0])),
          0.008,
          p.bright,
          6,
        );
      }
    }
    rail(
      m,
      nose.map((row) => row[5]),
      0.021,
      p.bright,
      8,
    );
  }

  // A runabout with amber wood inserts, raised gunwales and brass mooring
  // cleats. Plank joins follow the sheer all the way to the pointed bow.
  function marina(m, a) {
    const x = a.rail + 0.046;
    const teak = [0.71, 0.332, 0.113, 2],
      walnut = [0.346, 0.111, 0.063, 2];
    const hull = pod(
      m,
      [
        [-1.489, x + 0.039, 0.407, 0.072, 0.062],
        [-1.316, x + 0.032, 0.42, 0.096, 0.108],
        [-1.031, x + 0.013, 0.372, 0.088, 0.106],
        [-0.654, x - 0.004, 0.296, 0.078, 0.064],
        [-0.203, x - 0.006, 0.271, 0.068, 0.056],
        [0.457, x - 0.019, 0.295, 0.073, 0.065],
        [0.822, x - 0.043, 0.372, 0.092, 0.067],
        [1.062, x - 0.067, 0.447, 0.116, 0.087],
        [1.31, x - 0.132, 0.504, 0.129, 0.072],
        [1.537, x - 0.259, 0.502, 0.087, 0.07],
        [1.794, 0.224, 0.474, 0.049, 0.043],
        [1.938, 0.044, 0.456, 0.034, 0.032],
      ],
      [p.teamShade, p.team, walnut, teak, walnut],
    );
    for (const section of [3, 4, 5]) {
      const seam = (t) =>
        hull.map((row) => add(mix(row[section], row[section + 1], t), [0.003, 0.004, 0]));
      m.grid([seam(0.12), seam(0.499)], section === 4 ? walnut : teak, section === 3 ? side : up);
      rail(m, seam(0.54), 0.005, p.enamel, 5);
    }
    rail(
      m,
      hull.map((row) => row[3]),
      0.013,
      p.bright,
    );
    rail(
      m,
      hull.slice(7).map((row) => row[6]),
      0.011,
      bronze,
      6,
    );
    for (const t of [0.09, 0.41, 0.73]) {
      const hole = mix(hull[1][3], hull[2][3], t);
      m.tube(add(hole, [-0.021, 0, 0]), add(hole, [0.017, 0, 0]), 0.038, bronze, 10);
      m.tube(add(hole, [0.015, 0, 0]), add(hole, [0.019, 0, 0]), 0.027, p.darkGlass, 9);
    }
    mountingArm(m, [a.rail - 0.116, 0.295, -1.211], [x, 0.373, -1.225], p.enamel);
    mountingArm(m, [a.cowl - 0.121, 0.432, 1.139], [x - 0.06, 0.43, 1.099], p.enamel);
    for (const j of [1, 7]) {
      const p0 = hull[j][5];
      const top = add(p0, [0, 0.063, 0]);
      m.tube(p0, top, 0.019, bronze);
      m.tube(add(top, [0, 0, -0.085]), add(top, [0, 0, 0.085]), 0.019, p.bright);
    }
    // A small smoked side screen ahead of the rider and swept stern rails.
    const screen = hull
      .slice(6, 10)
      .map((row, i) => [row[4], add(row[5], [-0.047, 0.182 - 0.056 * i, -0.107 + 0.025 * i])]);
    m.grid(screen, p.darkGlass, side);
    rail(
      m,
      screen.map((row) => row[1]),
      0.014,
      p.bright,
    );
    rail(
      m,
      [hull[0][4], [x + 0.062, 0.552, -1.334], [x + 0.067, 0.567, -1.087], hull[3][4]],
      0.019,
      p.bright,
    );
    port(m, [x + 0.042, 0.413, -1.507], rear, 0.059, p.red);
  }

  // Low-observable bodywork with a chisel bow, deeply inset blade lights
  // and a dorsal spine that divides each broad, faceted tail fairing.
  function onyx(m, a) {
    const x = a.rail + 0.099;
    const shell = pod(
      m,
      [
        [a.stern - 0.198, x + 0.047, 0.406, 0.035, 0.038],
        [-1.458, x + 0.011, 0.411, 0.119, 0.087],
        [-1.184, x + 0.027, 0.42, 0.14, 0.12],
        [-0.719, x - 0.006, 0.286, 0.091, 0.077],
        [-0.231, x - 0.014, 0.242, 0.051, 0.041],
        [0.286, x - 0.039, 0.235, 0.061, 0.031],
        [0.81, x - 0.064, 0.373, 0.122, 0.076],
        [1.098, x - 0.069, 0.453, 0.153, 0.127],
        [1.341, x - 0.098, 0.47, 0.124, 0.092],
        [1.584, x - 0.142, 0.477, 0.053, 0.041],
        [a.tip + 0.031, 0.486, 0.464, 0.026, 0.014],
      ],
      [p.trim, p.hull, p.carbon, p.team, p.hull],
    );
    rail(
      m,
      shell.slice(6).map((row) => row[2]),
      0.014,
      p.red,
    );
    rail(
      m,
      shell.slice(0, 4).map((row) => row[3]),
      0.009,
      p.red,
    );
    mountingArm(m, [a.cowl - 0.061, 0.453, 1.083], [x - 0.058, 0.411, 1.153]);
    mountingArm(m, [a.rail - 0.122, 0.305, -1.217], [x, 0.409, -1.255]);
    for (const [from, to] of [
      [0, 3],
      [6, 9],
    ]) {
      const section = shell.slice(from, to + 1);
      const cap = section.map((row, i) => [
        row[4],
        add(row[5], [0.011, [0.035, 0.166, 0.197, 0.025][i], -0.091]),
        row[6],
      ]);
      m.grid(
        cap.map((row) => row.slice(0, 2)),
        p.hull,
        side,
      );
      m.grid(
        cap.map((row) => row.slice(1)),
        p.darkGlass,
        up,
      );
      m.face(cap[0], p.team, rear);
      m.face(cap.at(-1), p.team, front);
      rail(
        m,
        cap.map((row) => row[1]),
        0.009,
        p.team,
      );
      for (let j = 0; j < 4; j++) {
        const t = (j + 1) / 6;
        const high = mix(cap[1][1], cap[2][1], t);
        const low = mix(cap[1][0], cap[2][0], t);
        m.tube(high, low, 0.011, p.graphite, 6);
      }
    }
    const wing = aerofoil(
      m,
      [
        [x - 0.091, 0.392, -1.337, -0.893],
        [x + 0.081, 0.427, -1.387, -0.996],
        [x + 0.199, 0.448, -1.689, -1.143],
        [x + 0.239, 0.391, -1.823, -1.599],
      ],
      p.carbon,
      p.team,
    );
    rail(
      m,
      wing.map((row) => row[1]),
      0.011,
      p.red,
    );
  }

  // A shorter angular foil carries two translucent-looking, swept fins.
  // Staggering the vanes keeps both threads of light visible from behind.
  function firefly(m, a) {
    const x = a.rail + 0.094;
    const core = pod(
      m,
      [
        [-1.471, x, 0.299, 0.068, 0.071],
        [-1.238, x - 0.027, 0.35, 0.117, 0.086],
        [-0.886, x - 0.069, 0.293, 0.123, 0.064],
        [-0.49, x - 0.073, 0.252, 0.051, 0.033],
        [0.256, x - 0.069, 0.235, 0.059, 0.03],
        [0.711, x - 0.029, 0.341, 0.11, 0.056],
        [1.048, x - 0.073, 0.437, 0.131, 0.086],
        [1.529, x - 0.142, 0.523, 0.04, 0.019],
      ],
      [p.hull, p.team, p.hull, p.team, p.trim],
    );
    rail(
      m,
      core.map((row) => row[2]),
      0.013,
      cyan,
    );
    for (const aft of [false, true]) {
      const z = aft ? -1.078 : 1.123;
      const bottom = aft ? 0.323 : 0.39;
      const root = aft ? a.rail - 0.123 : a.cowl - 0.119;
      mountingArm(m, [root, bottom, z], [x, bottom + 0.014, z + 0.044], p.trim);
      for (let j = 0; j < 2; j++) {
        const foot = [x - 0.045 + j * 0.072, bottom, z + (j - 0.5) * 0.212];
        const height = (aft ? 0.481 : 0.322) - j * 0.143;
        const shift = aft ? -0.392 : 0.185;
        const tip = add(foot, [0.093, height, shift]);
        const panel = [
          add(foot, [0, 0, -0.183]),
          add(tip, [0, 0, -0.091]),
          tip,
          add(foot, [0, 0, 0.187]),
        ];
        m.extrude(panel, [0.029, 0, 0], j ? p.team : p.hull, p.carbon);
        const wire = panel.slice(0, 3).map((q) => add(q, [0.016, 0, 0]));
        m.pipe(wire, 0.014, aft && !j ? p.red : cyan, 7);
        const accent = panel.map((q) => add(mix(q, mix(tip, foot, 0.5), 0.27), [0.033, 0, 0]));
        m.face(accent, j ? p.darkGlass : p.team, side);
        m.face(
          accent.map((q) => add(q, [-0.037, 0, 0])),
          j ? p.team : titanium,
          [-1, 0, 0],
        );
        m.tube(add(foot, [-0.021, 0.038, 0]), add(foot, [0.047, 0.038, 0]), 0.031, p.metal, 9);
      }
    }
    for (let i = 0; i < 4; i++) {
      const z = -0.556 + i * 0.18;
      const root = x - 0.024;
      plate(
        m,
        [
          [root, 0.219, z],
          [root, 0.317, z + 0.048],
          [root, 0.306, z + 0.157],
          [root, 0.218, z + 0.116],
        ],
        cyan,
        p.hull,
      );
    }
  }

  // Two related offshore designs keep the same waterline section as the
  // older trimarans. One has a wide whale-tail rear foil, the other carries
  // twin air tunnels and faired suspension bridges for flatter water.
  function offshore(m, a, variant) {
    const { x, tail, stations } = floatLines(a, variant);
    const orca = variant === 2;
    stations[9] = orca
      ? [a.tip - 0.085, x - 0.144, 0.376, 0.071, 0.091]
      : [a.tip - 0.119, x - 0.234, 0.532, 0.078, 0.115];
    stations[10] = orca
      ? [a.tip + 0.124, x - 0.238, 0.314, 0.031, 0.033]
      : [a.tip + 0.087, x - 0.343, 0.651, 0.044, 0.027];
    const float = pod(
      m,
      stations,
      orca ? [p.trim, p.hull, p.enamel, p.team, p.hull] : [p.team, p.team, p.trim, p.hull, p.team],
    );
    rail(
      m,
      float.map((row) => row[3]),
      0.011,
      orca ? p.bright : cyan,
      7,
    );
    rail(
      m,
      float.slice(5).map((row) => row[4]),
      0.009,
      ice,
      6,
    );
    for (const [i, y] of [
      [2, 0.305],
      [5, 0.257],
      [7, 0.397],
    ]) {
      const [, , z] = float[i][5];
      const foot = [i === 7 ? a.cowl - 0.087 : a.rail - 0.095, y, z];
      const end = add(float[i][5], [-0.013, -0.039, 0]);
      if (orca) {
        mountingArm(m, foot, end, p.enamel);
        const base = add(foot, [0, 0.037, 0.091]);
        const tip = add(end, [0.013, 0.064, 0.021]);
        m.tube(base, tip, 0.024, p.graphite, 8);
        m.tube(mix(base, tip, 0.148), mix(base, tip, 0.592), 0.037, p.team, 9);
        m.tube(add(end, [0.015, -0.031, 0]), tip, 0.036, p.bright, 8);
      } else {
        const span = mix(foot, end, 0.59);
        const arm = aerofoil(
          m,
          [
            [foot[0], foot[1], z - 0.101, z + 0.093],
            [span[0], span[1] + 0.049, z - 0.166, z + 0.088],
            [end[0], end[1], z - 0.068, z + 0.05],
          ],
          p.team,
          p.hull,
        );
        m.tube(arm[0][3], arm[1][3], 0.019, p.metal);
        m.tube(arm[1][3], arm[2][3], 0.019, p.metal);
        stud(m, arm[1][2], up, 0.033);
      }
    }
    if (orca) {
      const wing = aerofoil(
        m,
        [
          [0.626, 0.432, tail - 0.123, tail + 0.191],
          [x - 0.077, 0.488, tail - 0.004, tail + 0.29],
          [x + 0.021, 0.493, tail + 0.038, tail + 0.322],
          [x + 0.115, 0.587, tail - 0.068, tail + 0.128],
          [x + 0.171, 0.681, tail - 0.211, tail - 0.084],
        ],
        p.enamel,
        p.hull,
      );
      rail(
        m,
        wing.map((row) => row[0]),
        0.014,
        p.red,
      );
      for (const row of [1, 2]) {
        m.tube(float[1][row + 3], wing[row][2], 0.033, p.hull);
        m.tube(float[2][row + 3], wing[row][3], 0.027, titanium);
      }
      const fin = x + 0.033;
      plate(
        m,
        [
          [fin, 0.268, 0.937],
          [fin, 0.702, 1.058],
          [fin, 0.593, 1.169],
          [fin, 0.257, 1.304],
        ],
        p.enamel,
        p.team,
      );
      m.tube(float[7][3], [fin, 0.469, 1.056], 0.027, p.bright);
      port(m, [x - 0.051, 0.224, tail - 0.011], rear, 0.079, p.red, true);
    } else {
      const duct = pod(
        m,
        [
          [tail - 0.058, x + 0.011, 0.518, 0.104, 0.129],
          [tail + 0.215, x, 0.474, 0.111, 0.139],
          [-1.032, x - 0.006, 0.393, 0.087, 0.089],
          [-0.733, x - 0.003, 0.319, 0.051, 0.046],
          [-0.39, x - 0.015, 0.243, 0.053, 0.032],
        ],
        [p.hull, p.team, p.team, p.trim, p.team],
      );
      rail(
        m,
        duct.map((row) => row[3]),
        0.013,
        p.red,
      );
      port(m, [x + 0.008, 0.52, tail - 0.077], rear, 0.119, ice, true);
      louvres(m, [x + 0.078, 0.468, tail + 0.252], [0.145, 0.066], 5, p.bright);
      const lip = pod(m, [
        [0.824, x - 0.058, 0.351, 0.103, 0.057],
        [1.02, x - 0.072, 0.496, 0.105, 0.081],
        [1.288, x - 0.123, 0.542, 0.123, 0.122],
        [1.461, x - 0.189, 0.523, 0.093, 0.106],
      ]);
      port(m, [x - 0.191, 0.529, 1.494], front, 0.102, cyan);
      rail(
        m,
        lip.map((row) => row[4]),
        0.011,
        p.bright,
      );
    }
  }

  // The second half is an exact reflection. Reverse winding as well as X
  // normals so highlights on matching machined faces are symmetric.
  function mirrored(mesh) {
    const half = mesh.finish(),
      v = half.vertices,
      f = half.indices;
    const vertices = new Float32Array(2 * v.length),
      indices = new Uint32Array(2 * f.length);
    vertices.set(v);
    vertices.set(v, v.length);
    indices.set(f);
    for (let i = v.length; i < vertices.length; i += 10) {
      vertices[i] *= -1;
      vertices[i + 3] *= -1;
    }
    const offset = v.length / 10;
    for (let i = 0; i < f.length; i += 3) {
      indices[f.length + i] = f[i] + offset;
      indices[f.length + i + 1] = f[i + 2] + offset;
      indices[f.length + i + 2] = f[i + 1] + offset;
    }
    return { vertices, indices };
  }

  // prettier-ignore
  const design = [
    null, rally, endurance, foil, turbine, streamliner, stealth, trimaran,
    sprint, slalom, raid, patrol, grandTour, longtail, loopFoil, stackFoil,
    vectorJet, vortex, deco, marina, onyx, firefly, offshore, offshore
  ];

  // Kits are returned in final coordinates. Only hulls and accessory meshes
  // supplied by the caller need a separate familyShape() pass.
  function familyKit(modelId) {
    const build = design[designIndex(modelId)];
    const m = new Mesh();
    if (!build) return m.finish();
    const variant = modelId % 3;
    build(m, mounts[variant], variant);
    return familyShape(modelId, mirrored(m));
  }

  // Follow the physical nozzle lip, including the stretch of the transom and
  // bolt-on pump stages. Its position is constant throughout the race.
  function jetMount(id, level = 0) {
    if (!validModel(id)) id = 0;
    const count = game.fleet?.catalog.pump.items.length ?? game.pumpOutlets?.length ?? 1;
    if (!Number.isInteger(level) || level < 0 || level >= count) level = 0;
    const type = id % 3;
    const twin = type === 2;
    const size = twin ? 0.77 : 1;
    const reach = level ? (0.083 + nozzleDepth(level) + 0.009) * size : 0.145 * (twin ? 0.8 : 1);
    const outlet = (distance, height, depth) => {
      const nozzle = {
        vertices: [distance, height, mounts[type].stern - depth, 0, 0, -1, 0, 0, 0, 0],
      };
      const [separation, y, z] = familyShape(id, nozzle).vertices;
      return { separation, y, z };
    };
    const main = outlet(twin ? 0.094 : 0, 0.017, reach);
    if (level >= 2) {
      const auxiliary = game.pumpOutlets?.[level] ?? [level === 2 ? .298 : .327, .069, .19];
      main.auxiliary = outlet(...auxiliary);
    }
    return main;
  }

  Object.assign(game, { familyShape, familyKit, jetMount });
})();
