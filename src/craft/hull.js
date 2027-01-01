(() => {
  "use strict";

  const tools = globalThis.SeaRace.craftTools;
  const { Mesh, palette: p, sub, add, mix, unit, mul, cross } = tools;
  const right = [-1, 0, 0],
    left = [1, 0, 0];
  const up = [0, 1, 0],
    aft = [0, 0, -1],
    fore = [0, 0, 1];
  const sides = [-1, 1];

  // Coordinates at the rail, from the transom to the bow
  // [z, half beam, rail height, keel height, deck height].
  // The wide grip hull carries its beam forward. The speed hull has a long
  // fine entry and a raised transom. The footwells have a common mounting area.
  const stations = [
    [
      [-1.57, 0.469, 0.168, -0.11, 0.234],
      [-1.4, 0.565, 0.17, -0.149, 0.241],
      [-1.08, 0.614, 0.166, -0.166, 0.245],
      [-0.65, 0.638, 0.16, -0.181, 0.245],
      [-0.17, 0.644, 0.168, -0.197, 0.245],
      [0.21, 0.642, 0.179, -0.204, 0.261],
      [0.56, 0.628, 0.207, -0.185, 0.313],
      [0.91, 0.593, 0.235, -0.143, 0.372],
      [1.23, 0.498, 0.275, -0.046, 0.423],
      [1.51, 0.362, 0.324, 0.091, 0.457],
      [1.711, 0.198, 0.373, 0.241, 0.465],
      [1.8, 0.052, 0.399, 0.337, 0.458],
    ],
    [
      [-1.52, 0.523, 0.175, -0.11, 0.236],
      [-1.39, 0.598, 0.169, -0.15, 0.242],
      [-1.08, 0.649, 0.164, -0.167, 0.245],
      [-0.65, 0.661, 0.16, -0.185, 0.245],
      [-0.17, 0.667, 0.168, -0.211, 0.245],
      [0.21, 0.659, 0.179, -0.219, 0.266],
      [0.56, 0.644, 0.204, -0.187, 0.319],
      [0.91, 0.625, 0.236, -0.139, 0.383],
      [1.21, 0.562, 0.294, -0.033, 0.451],
      [1.432, 0.47, 0.346, 0.125, 0.492],
      [1.581, 0.316, 0.396, 0.251, 0.523],
      [1.668, 0.12, 0.413, 0.355, 0.511],
    ],
    [
      [-1.61, 0.396, 0.187, -0.096, 0.252],
      [-1.4, 0.512, 0.174, -0.126, 0.248],
      [-1.08, 0.566, 0.166, -0.166, 0.245],
      [-0.65, 0.592, 0.16, -0.187, 0.245],
      [-0.17, 0.602, 0.168, -0.206, 0.245],
      [0.21, 0.61, 0.179, -0.216, 0.261],
      [0.56, 0.607, 0.194, -0.19, 0.306],
      [0.91, 0.562, 0.215, -0.146, 0.352],
      [1.284, 0.444, 0.252, -0.068, 0.409],
      [1.587, 0.298, 0.297, 0.073, 0.433],
      [1.807, 0.147, 0.341, 0.214, 0.44],
      [1.92, 0.031, 0.365, 0.313, 0.406],
    ],
  ];

  // Insert a Hermite midpoint between the original mounting stations.
  // Clamp curvature at hard folds and leave the attachment planes in place
  // for every family, including those with a separate vinyl surface.
  function fairCurve(rows, limit = 0.003) {
    const smooth = [rows[0]];
    for (let i = 1; i < rows.length; i++) {
      const current = rows[i], prev = rows[i - 1];
      const before = rows[i - 2] || prev, after = rows[i + 1] || current;
      const between = current.map((b, j) => {
        const a = prev[j], start = before[j], end = after[j];
        const mid = mix(a, b, 0.5);
        const dz = b[2] - a[2];
        if (dz < 0.005) return mid;
        for (let k = 0; k < 2; k++) {
          const v = (b[k] - start[k]) / (b[2] - start[2]);
          const w = (end[k] - a[k]) / (end[2] - a[2]);
          mid[k] += Math.max(-limit, Math.min(limit, dz * (v - w) * 0.125));
        }
        return mid;
      });
      smooth.push(between, current);
    }
    return smooth;
  }

  // Each cross section runs from bottom centre, around one side, to the
  // top centre. Bands stay smooth along the length but break sharply at chines.
  function loft(mesh, sections, finishes, back = p.hull, front = p.hull) {
    if (sections.length >= 6)
      sections = fairCurve(sections, finishes.length > 10 ? 0.006 : 0.003);
    for (const sign of sides) {
      const rows = sections.map((row) => row.map(([x, y, z]) => [sign * x, y, z]));
      for (let j = 0; j < finishes.length; j++) {
        const outward = sub(rows[2][j + 1], rows[2][j]);
        const hint = [sign * outward[1], -sign * outward[0], 0];
        mesh.grid(
          rows.map((row) => [row[j], row[j + 1]]),
          finishes[j],
          hint,
        );
      }
      for (const [section, color, normal] of [
        [rows[0], back, aft],
        [rows.at(-1), front, fore],
      ]) {
        const low = section[0],
          high = section.at(-1);
        const mid = mix(low, high, 0.5);
        for (let i = 1; i < section.length; i++) {
          mesh.face([mid, section[i - 1], section[i]], color, normal);
        }
      }
    }
  }

  // Marine fastener with a beveled metal head and an inset hex socket.
  function fastener(mesh, center, axis, size) {
    const x = unit(cross(axis, Math.abs(axis[1]) > 0.86 ? fore : up));
    const y = cross(axis, x);
    const ring = (radius, offset) =>
      Array.from({length: 6}, (_, i) => {
        const a = Math.PI * i / 3;
        const r = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
        return add(center, add(mul(r, radius * size), mul(axis, size * offset)));
      });
    const base = ring(1.09, -.19), edge = ring(.88, .33), opening = ring(.41, .32);
    mesh.grid([base, edge], p.graphite, null, true);
    mesh.grid([edge, opening], p.metal, axis, true);
    mesh.face(opening, p.inset, axis);
  }

  // A sealed air duct follows the curvature of the fairing. The vanes
  // point down and aft so spray cannot be driven straight into the intake.
  function scoop(mesh, rail, sign, variant) {
    const facing = [sign, .16, .21];
    const at = (u, v, lift) => {
      const t = 5.98 + u * 1.37 + v * .183;
      const i = Math.floor(t);
      const sample = row => mix(row[3], row[4], .184 + v * (.603 - .096 * u));
      return add(mix(sample(rail[i]), sample(rail[i + 1]), t - i), [sign * lift, .25 * lift, .22 * lift]);
    };
    const shape = [[.0, .32], [.076, .012], [.70, .0], [.944, .134], [1., .49],
      [.94, .812], [.615, 1.], [.065, .91]];
    const inset = (x, y, d) => shape.map(([u, v]) => at(.5 + x * (u - .5), .5 + y * (v - .5), d));
    const frame = inset(1, 1, .014), lip = inset(.953, .827, .015), opening = inset(.94, .78, .008);
    mesh.grid([inset(1.02, 1.08, -.003), frame], p.rubber, null, true);
    mesh.grid([frame, lip], p.trim, facing, true);
    mesh.grid([lip, opening], p.graphite, null, true);
    // Narrow strips stay aligned with the changing beam of the bow.
    mesh.grid([[opening[0], opening[7]], [opening[1], opening[6]], [opening[2], opening[5]],
      [opening[3], opening[4]]], p.inset, facing);
    const count = 5 + variant;
    for (let j = 0; j < count; ++j) {
      const u = .173 + j * (.655 / (count - 1));
      const line = (dx, lift) => [at(u + dx, .124, lift), at(u + dx - .052, .833, lift)];
      const tip = line(.0, .02);
      mesh.grid([line(-.031, .008), tip], p.carbon, facing);
      mesh.grid([tip, line(.018, .019)], p.metal, facing);
      mesh.grid([line(.018, .019), line(.059, .008)], p.graphite, facing);
    }
  }

  function hullShell(mesh, vehicle, lines) {
    const sections = lines.map(([z, w, y, k, d]) => [
      [0, k, z],
      [0.27 * w, k + 0.11 * (y - k), z],
      [0.3 * w, k + 0.1 * (y - k), z],
      [0.79 * w, k + 0.49 * (y - k), z],
      [0.835 * w, k + 0.465 * (y - k), z],
      [0.96 * w, y - 0.061, z],
      [w - 0.009, y - 0.022, z],
      [w + 0.008, y - 0.019, z],
      [w + 0.018, y - 0.005, z],
      [w + 0.018, y + 0.021, z],
      [w + 0.004, y + 0.036, z],
      [w * 0.964, y + 0.041, z],
      [w * 0.89, d, z],
      [0, d, z],
    ]);
    loft(mesh, sections, [
      p.hull,
      p.trim,
      p.hull,
      p.trim,
      p.carbon,
      vehicle === 2 ? p.team : p.hull,
      p.rubber,
      p.graphite,
      p.rubber,
      p.carbon,
      p.rubber,
      vehicle === 1 ? p.team : p.enamel,
      p.carbon,
    ]);

    for (const sign of sides) {
      const mount = (x, y, z) => [sign * x, y, z];
      // Raised sponsons at the waterline keep their hard trailing edge.
      const offset = vehicle === 1 ? 0.033 : vehicle === 2 ? -0.043 : 0;
      const strake = [
        mount(0.564 + offset, 0.037, -1.405),
        mount(0.641 + offset, 0.032, -1.299),
        mount(0.655 + offset, 0.071, -0.81),
        mount(0.627 + offset, 0.087, -0.43),
        mount(0.572 + offset, 0.056, -0.74),
      ];
      mesh.extrude(strake, [0, 0.029, 0], p.graphite, p.rubber);

      // Glancing white trim at the bow and low air scoops along the foot rails.
      const rail = lines.slice(1, 10).map(([z, w, y, , d], i) => {
        const rise = [0.026, 0.089, 0.141, 0.133, 0.127, 0.138, 0.119, 0.066, 0.021][i];
        const high = d + rise;
        return [
          mount(w * 0.77, d - 0.006, z),
          mount(w * 0.82, high - 0.025, z),
          mount(w * 0.867, high, z),
          mount(w * 0.943, high - 0.015, z),
          mount(w * 0.99, y + 0.037, z),
        ];
      });
      const railColors = [
        p.rubber,
        p.trim,
        vehicle === 1 ? p.enamel : p.team,
        vehicle === 2 ? p.enamel : p.team,
      ];
      // The replaceable side strips are ruled panels, with a planar
      // printing bed between the same stations as the bumper fasteners.
      for (let j = 0; j < railColors.length; j++) {
        const hint = j === 0 ? [-sign, 0, 0] : j === 3 ? [sign, 0, 0] : up;
        mesh.grid(
          rail.map((row) => [row[j], row[j + 1]]),
          railColors[j],
          hint,
        );
      }
      mesh.face(rail[0], p.carbon, aft);
      mesh.face(rail.at(-1), p.hull, fore);
      const flash = (first, last, from, to, color, lift) => {
        const row = rail.slice(first, last + 1).map((section, i) => {
          const point = (t) => add(mix(section[3], section[4], t), [sign * lift, 0.002, 0]);
          return [point(from[i]), point(to[i])];
        });
        mesh.grid(row, color, [sign, 0.25, 0]);
      };
      flash(
        1,
        6,
        [0.76, 0.25, 0.05, 0.09, 0.27, 0.73],
        [0.85, 0.91, 0.72, 0.46, 0.42, 0.78],
        vehicle === 2 ? p.team : p.hull,
        0.004,
      );
      flash(
        1,
        5,
        [0.72, 0.24, 0.1, 0.09, 0.28],
        [0.77, 0.35, 0.37, 0.19, 0.31],
        vehicle === 2 ? p.hull : p.enamel,
        0.009,
      );
      // Small flag motif cut into the laminate above the rub rail.
      const cell = (i, j) => {
        const t = 0.17 + i * 0.112 + j * 0.038;
        const top = mix(rail[2][3], rail[3][3], t);
        const bottom = mix(rail[2][4], rail[3][4], t);
        return add(mix(top, bottom, 0.49 + j * 0.211), [sign * 0.012, 0.004, 0]);
      };
      for (let i = 0; i < 6; i++) {
        const j = i % 2;
        mesh.face(
          [cell(i, j), cell(i + 1, j), cell(i + 1, j + 1), cell(i, j + 1)],
          vehicle === 2 ? p.hull : p.enamel,
          [sign, 0.25, 0],
        );
      }

      scoop(mesh, rail, sign, vehicle);
      // Stainless fasteners for the replaceable rail and rear sponsons.
      for (const [z, w, y] of lines.slice(1, 9)) {
        fastener(mesh, mount(w + .018, y + .009, z), [sign, 0, 0], .01);
      }
      for (const z of [-1.12, -0.943]) {
        const seat = add(mix(strake[1], strake[2], (z + 1.299) / 0.489), [0, 0.0145, 0]);
        mesh.tube(
          add(seat, [-sign * 0.005, 0, 0]),
          add(seat, [sign * 0.009, 0, 0]),
          0.012,
          p.metal,
          6,
          0.01,
        );
      }

      // Grip mats are raised above the moulded floor. Tread runs transversely.
      const pad = [
        [0.247, -1.22],
        [0.415, -1.139],
        [0.455, -0.885],
        [0.456, 0.064],
        [0.42, 0.181],
        [0.264, 0.151],
        [0.205, -0.09],
        [0.211, -0.94],
      ];
      mesh.extrude(
        pad.map(([x, z]) => mount(x, 0.247, z)),
        [0, 0.012, 0],
        p.rubber,
      );
      for (let i = 0; i < 10; i++) {
        const z = -1.087 + i * 0.109;
        mesh.extrude(
          [
            mount(0.248, 0.258, z),
            mount(0.421, 0.258, z + 0.04),
            mount(0.421, 0.258, z + 0.065),
            mount(0.248, 0.258, z + 0.03),
          ],
          [0, .005, 0],
          p.graphite,
          p.rubber,
        );
      }
    }
  }

  // Shared cross-sections of the saddle and its contact surface.
  // Longitudinal position, half-width, base height, padded height.
  function saddleProfile(vehicle) {
    const tall = vehicle === 1 ? 0.058 : vehicle === 2 ? -0.04 : 0;
    const padding = [0, 0.069, 0.126, 0.116, 0.111, 0.106, 0.107, 0.102, 0.066, 0];
    return [
      [-1.36, 0.144, 0.455 + tall],
      [-1.235, 0.217, 0.565 + tall],
      [-1.032, 0.247, 0.637 + tall],
      [-0.74, 0.235, 0.641 + tall],
      [-0.538, 0.208, 0.598],
      [-0.327, 0.178, 0.578],
      [-0.08, 0.148, 0.581],
      [0.121, 0.16, 0.626],
      [0.273, 0.191, 0.674],
      [0.42, 0.185, 0.687],
    ].map(([z, w, h], i) => [z, w, h, h + padding[i]]);
  }
  tools.saddleProfile = saddleProfile;

  function saddle(mesh, vehicle) {
    // Moulded seat base and bolsters. The stepped pad narrows for the knees.
    const profile = saddleProfile(vehicle);
    const tall = profile[0][2] - 0.455;
    loft(
      mesh,
      profile.map(([z, w, h]) => [
        [0, 0.233, z],
        [w + 0.033, 0.242, z],
        [w + 0.042, 0.314, z],
        [w + 0.024, h - 0.092, z],
        [w, h - 0.035, z],
        [0.93 * w, h + 0.006, z],
        [0, h + 0.014, z],
      ]),
      [p.carbon, p.rubber, p.trim, p.team, p.hull, p.rubber],
    );

    const pad = profile.slice(1, 9);
    loft(
      mesh,
      pad.map(([z, w, h, top]) => {
        return [
          [0, h - 0.02, z],
          [w * 0.96, h - 0.017, z],
          [w * 1.012, h + 0.02, z],
          [w * 0.976, top - 0.052, z],
          [w * 0.92, top - 0.034, z],
          [w * 0.765, top - 0.008, z],
          [w * 0.5, top, z],
          [0, top + 0.008, z],
        ];
      }),
      [p.rubber, p.rubber, vehicle === 2 ? p.team : p.carbon, p.team, p.carbon, p.graphite, p.carbon],
      p.carbon,
    );

    // Non-slip ribbing and a chromed latch along the seat back.
    for (let i = 0; i < 5; i++) {
      const z = -1.003 + 0.061 * i;
      const y = 0.775 + tall - i * 0.0014;
      mesh.pipe(
        [
          [-0.146, y - 0.012, z],
          [0, y, z - 0.047],
          [0.146, y - 0.012, z],
        ],
        0.006,
        p.rubber,
        5,
      );
    }
    const latch = 0.59 + tall;
    mesh.extrude(
      [
        [-0.067, latch, -1.238],
        [0.067, latch, -1.238],
        [0.043, latch + 0.028, -1.238],
        [-0.043, latch + 0.028, -1.238],
      ],
      [0, 0, -0.006],
      p.metal,
      p.rubber,
    );
    // Double-stitched centre insert with an embroidered chevron.
    const padPoint = (x, t, lift) => [x, 0.642 + tall + 0.129 * t + lift, -1.235 + 0.203 * t];
    for (const sign of sides) {
      mesh.grid(
        [
          [padPoint(0, 0.13, 0.004), padPoint(0, 0.26, 0.004)],
          [padPoint(sign * 0.082, 0.36, 0.004), padPoint(sign * 0.082, 0.52, 0.004)],
        ],
        p.chalk,
        up,
      );
      mesh.grid(
        [
          [padPoint(0, 0.33, 0.004), padPoint(0, 0.45, 0.004)],
          [padPoint(sign * 0.082, 0.58, 0.004), padPoint(sign * 0.082, 0.73, 0.004)],
        ],
        p.jacket,
        up,
      );
      mesh.tube(
        padPoint(sign * 0.096, 0.035, 0.002),
        padPoint(sign * 0.112, 0.97, 0.001),
        0.004,
        p.rubber,
        5,
      );
    }
  }

  function fairing(mesh, vehicle) {
    // Sculpted cowl. Each row is [z, half width, low seam, centre ridge].
    const cowl = [
      [
        [0.092, 0.143, 0.376, 0.704],
        [0.298, 0.264, 0.297, 0.798],
        [0.513, 0.411, 0.315, 0.868],
        [0.755, 0.503, 0.345, 0.848],
        [1.035, 0.511, 0.378, 0.754],
        [1.283, 0.433, 0.417, 0.652],
        [1.523, 0.293, 0.448, 0.562],
        [1.746, 0.069, 0.454, 0.486],
      ],
      [
        [0.108, 0.152, 0.365, 0.712],
        [0.31, 0.283, 0.299, 0.814],
        [0.506, 0.421, 0.312, 0.877],
        [0.742, 0.54, 0.349, 0.861],
        [1.001, 0.552, 0.381, 0.801],
        [1.265, 0.483, 0.441, 0.706],
        [1.488, 0.341, 0.483, 0.581],
        [1.609, 0.149, 0.503, 0.529],
      ],
      [
        [0.119, 0.131, 0.356, 0.696],
        [0.288, 0.246, 0.292, 0.799],
        [0.47, 0.34, 0.302, 0.835],
        [0.707, 0.426, 0.321, 0.813],
        [1.004, 0.457, 0.353, 0.742],
        [1.325, 0.383, 0.398, 0.634],
        [1.626, 0.234, 0.424, 0.526],
        [1.849, 0.063, 0.413, 0.444],
      ],
    ][vehicle];
    const sections = cowl.map(([z, w, low, high]) => {
      const at = (u, t) => [u * w, low + (high - low) * t, z];
      return [
        at(0, -0.064),
        at(0.954, -0.016),
        at(1, 0.162),
        at(0.983, 0.231),
        at(0.937, 0.37),
        at(0.865, 0.47),
        at(0.905, 0.569),
        at(vehicle === 1 ? 0.808 : 0.689, 0.822),
        at(0.378, 0.938),
        at(0, 1),
      ];
    });
    loft(
      mesh,
      sections,
      [
        p.hull,
        p.team,
        p.enamel,
        p.hull,
        p.inset,
        p.trim,
        vehicle === 1 ? p.enamel : p.team,
        vehicle === 1 ? p.enamel : p.team,
        vehicle === 2 ? p.hull : p.team,
      ],
      p.trim,
      p.team,
    );

    // The enamel badge follows the hood ridge between the closure lines.
    const ridge = (t) => mix(sections[5][9], sections[6][9], t);
    const badge = (x, t, lift) => add(ridge(t), [x, lift - 0.08 * Math.abs(x), 0]);
    mesh.face(
      [
        badge(0, 0.13, 0.006),
        badge(0.068, 0.24, 0.006),
        badge(0.057, 0.52, 0.006),
        badge(0, 0.73, 0.006),
        badge(-0.057, 0.52, 0.006),
        badge(-0.068, 0.24, 0.006),
      ],
      p.hull,
      up,
    );
    for (const sign of sides) {
      mesh.face(
        [
          badge(0, 0.33, 0.01),
          badge(sign * 0.054, 0.227, 0.01),
          badge(sign * 0.049, 0.329, 0.01),
          badge(0, 0.45, 0.01),
        ],
        p.enamel,
        up,
      );
      mesh.face(
        [
          badge(0, 0.51, 0.01),
          badge(sign * 0.042, 0.408, 0.01),
          badge(sign * 0.032, 0.504, 0.01),
          badge(0, 0.609, 0.01),
        ],
        p.team,
        up,
      );
    }

    for (const sign of sides) {
      const axis = sign < 0 ? right : left;
      const mirror = ([x, y, z]) => [sign * x, y, z];
      const strip = (index, start, tops, bottoms, color, lift) => {
        const sample = (section, t) => {
          const point = mix(section[index], section[index + 1], t);
          return mirror(add(point, [lift, lift, 0]));
        };
        const rows = sections.slice(start, start + tops.length);
        const path = rows.map((section, i) => [sample(section, tops[i]), sample(section, bottoms[i])]);
        mesh.grid(fairCurve(path), color, [sign, 1, 0]);
      };

      // Paired cutlines and a day running light set deep into the intake.
      strip(
        6,
        2,
        [0.89, 0.36, 0.03, 0.04, 0.52, 0.85],
        [0.96, 0.91, 0.75, 0.41, 0.7, 0.89],
        p.hull,
        0.003,
      );
      strip(
        6,
        2,
        [0.89, 0.42, 0.2, 0.04, 0.52, 0.85],
        [0.93, 0.69, 0.38, 0.23, 0.63, 0.87],
        vehicle === 1 ? p.team : p.enamel,
        0.006,
      );
      strip(
        7,
        3,
        [0.11, 0.05, 0.28, 0.74],
        [0.17, 0.32, 0.61, 0.81],
        vehicle === 2 ? p.enamel : p.teamShade,
        0.004,
      );
      // Insets for the hood releases taper toward the prow.
      strip(
        8,
        3,
        [0.02, 0.06, 0.42, 0.77],
        [0.09, 0.16, 0.47, 0.83],
        vehicle === 2 ? p.team : p.hull,
        0.003,
      );
      if (vehicle !== 1) {
        strip(7, 2, [0.52, 0.43, 0.58, 0.92], [0.61, 0.85, 0.95, 0.97], p.teamShade, 0.004);
      }
      strip(4, 3, [0.37, 0.075, 0.051, 0.64], [0.48, 0.55, 0.81, 0.77], p.blue, 0.008);
      if (vehicle !== 0) {
        strip(
          3,
          1,
          [0.38, 0.08, 0.07, 0.5, 0.72],
          [0.46, 0.92, 0.84, 0.72, 0.77],
          vehicle === 1 ? p.enamel : p.team,
          0.007,
        );
      }

      // Louvres sit inside the forward side vents.
      for (let i = 0; i < (vehicle === 1 ? 5 : 3); i++) {
        const t = (i + 1) / 6;
        const edge = (j, t0) => mix(sections[2][j], sections[3][j], t0);
        const a = add(edge(3, t), [0.021, 0, 0]);
        const b = add(edge(5, t + 0.074), [0.021, 0, 0]);
        mesh.tube(
          mirror(a),
          mirror(b),
          vehicle === 1 ? 0.011 : 0.008,
          vehicle === 1 ? p.team : p.metal,
          5,
        );
      }

      if (vehicle === 1) {
        // Twin slatted ducts in the white, broad-shouldered nose.
        strip(7, 2, [0.53, 0.28, 0.45, 0.9], [0.59, 0.87, 0.96, 0.98], p.hull, 0.011);
        for (let i = 0; i < 4; i++) {
          const sample = (t) =>
            add(
              mix(
                mix(sections[3][7], sections[4][7], t),
                mix(sections[3][8], sections[4][8], t),
                0.379 + i * 0.125,
              ),
              [0.014, 0.02, 0],
            );
          mesh.tube(mirror(sample(0.08)), mirror(sample(0.87)), 0.009, p.graphite, 6);
        }
      } else if (vehicle === 2) {
        // Swept spray deflectors on the long racing bow.
        mesh.extrude(
          [
            [0.297, 0.375, 0.346],
            [0.572, 0.365, 0.489],
            [0.552, 0.421, 0.936],
            [0.333, 0.448, 1.357],
          ].map(mirror),
          [0, 0.024, 0],
          p.enamel,
          p.team,
        );
      }
      mesh.tube(mirror([0.177, 0.774, 0.55]), mirror([0.372, 0.806, 0.732]), 0.024, p.rubber, 7, 0.018);
      mesh.blob(mirror([0.38, 0.822, 0.735]), [0.094, 0.046, 0.061], p.hull);
      mesh.blob(mirror([0.38, 0.822, 0.703]), [0.073, 0.031, 0.038], p.metal, 8, 4);
      // A contrasting painted lip across the mirror casing.
      mesh.pipe(
        [
          [0.303, 0.826, 0.775],
          [0.375, 0.834, 0.792],
          [0.446, 0.823, 0.778],
        ].map(mirror),
        0.009,
        p.team,
        6,
      );
      const release = mirror(mix(sections[4][7], sections[4][8], 0.18));
      mesh.tube(release, add(release, [sign * 0.006, 0.012, 0.003]), 0.022, p.rubber, 10, 0.019);
      fastener(mesh, add(release, [sign * .006, .012, .003]), unit([sign * .5, 1, .25]), .014);
      mesh.face(
        [
          [0.138, 0.828, 0.552],
          [0.232, 0.803, 0.684],
          [0.328, 0.787, 0.74],
          [0.273, 0.79, 0.638],
        ].map(mirror),
        p.hull,
        up,
      );
    }

    const rise = [0, 0.045, -0.039][vehicle];
    const screen = [
      [0.467, 0.143, 0.804, 0.953 + rise],
      [0.568, 0.207, 0.797, 0.975 + rise],
      [0.712, 0.235, 0.776, 0.928 + rise],
      [0.867, 0.212, 0.744, 0.862 + rise],
      [1.047, 0.104, 0.712, 0.775],
      [1.117, 0.019, 0.698, 0.734],
    ];
    loft(
      mesh,
      screen.map(([z, w, bottom, top]) => [
        [0, bottom, z],
        [w, bottom, z],
        [w * 0.95, bottom + (top - bottom) * 0.45, z],
        [w * 0.681, top - 0.021, z],
        [0, top, z],
      ]),
      [p.hull, p.hull, p.trim, p.darkGlass],
      p.carbon,
    );
    for (const sign of sides) {
      mesh.pipe(
        screen.map(([z, w, , top]) => [sign * w * 0.682, top - 0.021, z]),
        0.007,
        p.hull,
      );
      mesh.tube([sign * 0.175, 0.84, 0.569], [sign * 0.217, 0.861, 0.569], 0.014, p.metal, 6);
    }
    mesh.tube([0, 0.64, 0.472], [0, 0.967, 0.393], 0.102, p.rubber, 12, 0.062);
    for (let i = 0; i < 4; i++) {
      const y = 0.843 + i * 0.027,
        z = 0.425 - i * 0.007;
      const radius = 0.084 - i * 0.003;
      mesh.tube([0, y, z], [0, y + 0.014, z - 0.004], radius, p.trim, 12, radius + 0.005, false);
    }
  }

  function transom(mesh, lines, vehicle) {
    const z = lines[0][0],
      w = lines[0][1],
      deck = lines[0][4];
    // Waterjet in a reinforced transom. Stacked open sleeves preserve depth
    // inside the nozzle even from the low chase camera.
    const jet = (offset, scale) => {
      const center = (dz) => [offset, 0.017, z + dz * scale];
      mesh.tube(center(0.048), center(-0.057), 0.118 * scale, p.rubber, 16, 0.107 * scale);
      mesh.tube(center(-0.059), center(-0.135), 0.105 * scale, p.metal, 16, 0.092 * scale, false);
      mesh.tube(center(-0.116), center(-0.144), 0.096 * scale, p.graphite, 16, 0.092 * scale, false);
      mesh.tube(center(-0.145), center(-0.045), 0.079 * scale, p.inset, 16, 0.08 * scale, false);
      mesh.tube(center(-0.059), center(-0.063), 0.08 * scale, p.inset, 16);
      mesh.tube(center(-0.059), center(-0.088), 0.036 * scale, p.metal, 10, 0.018 * scale);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const hinge = [Math.cos(a) * 0.104 * scale, Math.sin(a) * 0.104 * scale, 0];
        mesh.tube(add(center(-0.051), hinge), add(center(-0.075), hinge), 0.011 * scale, p.graphite, 6);
      }
      const lip = [0, 1].map((ring) =>
        Array.from({ length: 16 }, (_, i) => {
          const a = (i * Math.PI) / 8;
          const radius = (ring ? 0.092 : 0.079) * scale;
          return add(center(-0.145), [radius * Math.cos(a), radius * Math.sin(a), 0]);
        }),
      );
      mesh.grid(lip, p.bright, aft, true);
    };
    if (vehicle === 2) {
      jet(-0.094, 0.8);
      jet(0.094, 0.8);
    } else {
      jet(0, 1);
    }
    mesh.tube([-w, 0.168, z - 0.012], [w, 0.168, z - 0.012], 0.031, p.rubber);
    mesh.tube([-0.218, 0.147, z - 0.119], [0.218, 0.147, z - 0.119], 0.016, p.metal);
    mesh.tube([-0.148, 0.147, z - 0.119], [0.148, 0.147, z - 0.119], 0.021, p.rubber);
    // Recessed towing eye set into the centre of the boarding platform.
    const anchor = [0, deck, z + 0.064];
    mesh.tube(anchor, add(anchor, [0, 0.012, 0]), 0.058, p.rubber, 12);
    mesh.pipe(
      [
        [-0.033, deck + 0.012, z + 0.064],
        [-0.025, deck + 0.042, z + 0.06],
        [0.025, deck + 0.042, z + 0.06],
        [0.033, deck + 0.012, z + 0.064],
      ],
      0.009,
      p.metal,
    );
    const heightOffset = [0, 0.036, -0.048][vehicle];
    const tailSections = [
      [-1.446, 0.147, 0.349, 0.479],
      [-1.412, 0.211, 0.324, 0.502],
      [-1.347, 0.228, 0.312, 0.523],
      [-1.218, 0.209, 0.321, 0.575],
    ];
    loft(
      mesh,
      tailSections.map(([z, w, low, high]) => {
        const top = high + heightOffset;
        return [
          [0, low, z],
          [w * 0.79, low + 0.025, z],
          [w, top - 0.052, z],
          [w * 0.92, top - 0.012, z],
          [w * 0.74, top, z],
          [0, top, z],
        ];
      }),
      [p.rubber, p.hull, p.team, p.enamel, p.hull],
      p.trim,
    );

    const handleHeight = vehicle === 0 ? 0.57 : 0.52;
    for (const sign of sides) {
      const mirror = ([x, y, z]) => [x * sign, y, z];
      const side = [sign, 0, 0];
      mesh.tube(mirror([0.218, 0.147, z - 0.119]), mirror([0.218, 0.154, z]), 0.015, p.metal, 6);
      mesh.tube(mirror([0.276, 0.08, z]), mirror([0.328, 0.152, z - 0.022]), 0.02, p.graphite, 6);
      mesh.tube(
        mirror([0.343, 0.084, z]),
        mirror([0.343, 0.084, z - 0.025]),
        0.032,
        p.graphite,
        10,
        0.028,
      );
      mesh.tube(
        mirror([0.343, 0.084, z - 0.025]),
        mirror([0.343, 0.084, z - 0.033]),
        0.014,
        p.metal,
        6,
      );
      const pin = vehicle === 2 ? 0.178 : 0.094;
      mesh.tube(mirror([0.251, 0.026, z]), mirror([pin, 0.016, z - 0.089]), 0.014, p.metal, 6, 0.01);
      const step = [
        [0.05, deck, z - 0.038],
        [w * 0.85, deck, z - 0.038],
        [w * 0.94, deck, z + 0.13],
        [0.248, deck, -1.159],
        [0.05, deck, -1.253],
      ];
      mesh.extrude(step.map(mirror), [0, 0.026, 0], p.rubber, p.trim);
      for (let i = 0; i < 4; i++) {
        const t = 0.071 + i * 0.061;
        const y = deck + 0.029;
        mesh.face(
          [
            [t, y, z - 0.03],
            [t + 0.023, y, z - 0.03],
            [t + 0.102, y, z + 0.142],
            [t + 0.078, y, z + 0.142],
          ].map(mirror),
          p.graphite,
          up,
        );
      }
      if (vehicle !== 1) {
        const root = [0.251, 0.431, -1.047];
        const grip = [0.257, handleHeight, -1.367];
        mesh.tube(mirror(root), mirror(grip), 0.042, p.hull, 8, 0.03);
        mesh.tube(mirror(grip), mirror([0.163, handleHeight + 0.014, -1.451]), 0.031, p.hull, 8, 0.024);
        mesh.tube(
          mirror([0.163, handleHeight + 0.014, -1.451]),
          mirror([0, handleHeight + 0.025, -1.45]),
          0.027,
          p.rubber,
          8,
        );
        mesh.tube(
          mirror([0.235, 0.421, -1.022]),
          mirror([0.295, 0.421, -1.022]),
          0.028,
          p.metal,
          8,
          0.021,
        );
      }
      const tip = (x, y) => [x * sign, y + heightOffset, -1.448];
      mesh.face(
        [tip(0.005, 0.373), tip(0.122, 0.391), tip(0.127, 0.449), tip(0.005, 0.423)],
        p.inset,
        aft,
      );
      for (let i = 0; i < 3; i++) {
        const x = 0.027 + 0.035 * i;
        const y = 0.382 + i * 0.006;
        mesh.tube(
          [sign * x, y + heightOffset, -1.45],
          [sign * (x + 0.016), y + heightOffset + 0.038, -1.45],
          0.005,
          p.graphite,
          5,
        );
      }

      // Distinct aft bodywork, shaped to be visible while racing from behind.
      const podHeight = [0.46, 0.491, 0.363][vehicle];
      const shell = [
        [z - 0.011, 0.276, 0.398, deck, deck + 0.061],
        [z + 0.076, 0.248, 0.483, deck, podHeight - 0.036],
        [-1.252, 0.231, 0.493, 0.247, podHeight],
        [-1.033, 0.236, 0.469, 0.245, podHeight - 0.053],
        [-0.87, 0.261, 0.404, 0.245, 0.306],
      ];
      const pods = shell.map(([z, inner, outer, floor, high]) =>
        [
          [inner, floor, z],
          [inner + 0.035, high - 0.013, z],
          [(inner + outer) * 0.5, high, z],
          [outer - 0.055, high - 0.024, z],
          [outer, floor + 0.019, z],
          [outer - 0.013, floor, z],
        ].map(mirror),
      );
      const body = [p.hull, p.team, vehicle === 1 ? p.enamel : p.team, p.hull, p.team];
      const hints = [[-sign, 0.3, 0], up, up, side, side];
      for (let i = 0; i < body.length; i++) {
        mesh.grid(
          pods.map((row) => [row[i], row[i + 1]]),
          body[i],
          hints[i],
        );
      }
      mesh.face(pods[0], p.rubber, aft);
      mesh.face(pods.at(-1), p.carbon, fore);
      if (vehicle !== 2) {
        mesh.grid(
          pods.slice(0, 4).map((row, i) => {
            const point = (t) => add(mix(row[3], row[4], t), [sign * 0.012, 0.008, -0.009]);
            return [point(0.18 + i * 0.15), point(0.18 + i * 0.15 + (i === 3 ? 0.02 : 0.14))];
          }),
          p.red,
          [sign, 1, -1],
        );
        mesh.grid(
          pods.slice(1, 4).map((row, i) => {
            const point = (t) => add(mix(row[2], row[3], t), [0, 0.006, -0.002]);
            return [point(0.03 + i * 0.18), point(0.77 - i * 0.14)];
          }),
          vehicle === 1 ? p.team : p.enamel,
          up,
        );
      }

      if (vehicle === 1) {
        // Twin short tail supports with a centre grab bar.
        const strut = [
          [0.276, 0.391, -1.37],
          [0.276, 0.588, -1.512],
          [0.276, 0.607, -1.377],
          [0.276, 0.364, -1.103],
        ];
        mesh.extrude(strut.map(mirror), [sign * 0.041, 0, 0], p.team, p.hull);
        mesh.tube(mirror([0.307, 0.59, -1.472]), [0, 0.59, -1.472], 0.035, p.rubber, 8);
        mesh.tube(mirror([0.291, 0.581, -1.506]), [0, 0.581, -1.506], 0.009, p.red, 6);
        mesh.extrude(
          [
            [0, 0.608, -1.487],
            [0.31, 0.608, -1.487],
            [0.289, 0.608, -1.356],
            [0, 0.608, -1.366],
          ].map(mirror),
          [0, 0.022, 0],
          p.enamel,
          p.hull,
        );
        mesh.face(
          [
            [0, 0.632, -1.475],
            [0.209, 0.632, -1.475],
            [0.174, 0.632, -1.38],
            [0, 0.632, -1.38],
          ].map(mirror),
          p.hull,
          up,
        );
        mesh.tube(mirror([0.266, 0.628, -1.422]), mirror([0.266, 0.635, -1.422]), 0.014, p.metal, 8);
      } else if (vehicle === 2) {
        // Slim rear fins stay clear of both the saddle and the feet.
        const fin = [
          [0.374, 0.278, -1.523],
          [0.374, 0.591, -1.536],
          [0.374, 0.574, -1.421],
          [0.374, 0.296, -0.922],
        ];
        mesh.extrude(fin.map(mirror), [sign * 0.034, 0, 0], p.team, p.hull);
        mesh.face(
          [
            [0.411, 0.529, -1.534],
            [0.411, 0.578, -1.526],
            [0.411, 0.563, -1.431],
            [0.411, 0.411, -1.176],
          ].map(mirror),
          p.enamel,
          side,
        );
        mesh.face(
          [
            [0.372, 0.529, -1.534],
            [0.372, 0.578, -1.526],
            [0.372, 0.563, -1.431],
            [0.372, 0.411, -1.176],
          ].map(mirror),
          p.enamel,
          [-sign, 0, 0],
        );
        mesh.tube(mirror([0.391, 0.361, -1.534]), mirror([0.391, 0.52, -1.541]), 0.011, p.red, 6);
      } else {
        mesh.pipe(
          [
            [0.008, 0.444, -1.451],
            [0.124, 0.465, -1.451],
            [0.195, 0.466, -1.419],
          ].map(mirror),
          0.012,
          p.red,
          7,
        );
      }
    }
  }

  function buildHull(vehicle) {
    const mesh = new Mesh();
    const lines = stations[vehicle];
    hullShell(mesh, vehicle, lines);
    saddle(mesh, vehicle);
    fairing(mesh, vehicle);
    transom(mesh, lines, vehicle);
    return mesh;
  }

  tools.buildHull = buildHull;
  // The straight part of the rubber bumper is common to every family.
  // Sample the outside face of the same strip used by hullShell, before
  // the bow and transom start to flare. No render mesh is needed in a race.
  buildHull.rails = stations.map((lines) =>
    lines.slice(3, 7).map(([z, w, y]) => ({ z, x: w + 0.018, y: y + 0.008 })),
  );
  // Midpoints of the actual shell bounds, excluding bars and saddle.
  // Kept with the drawing data so the solver never needs a render mesh.
  buildHull.centers = stations.map((lines) => ({
    x: 0,
    y: (Math.min(...lines.map((s) => s[3])) + Math.max(...lines.map((s) => s[4]))) / 2,
    z: (lines[0][0] + lines.at(-1)[0]) / 2,
  }));
})();
