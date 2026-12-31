(() => {
  "use strict";

  // All fittings are authored in metres around the same datums as hull.js.
  // Build once on an equipment change, draw in one pass on the hull matrix.
  const race = globalThis.SeaRace;
  const { Mesh, palette: p, buildHull, add, sub, mul, mix, unit, dot, cross } = race.craftTools;
  const { nozzleDepth } = race.craftTools;
  const sides = [-1, 1];
  const up = [0, 1, 0],
    down = [0, -1, 0],
    aft = [0, 0, -1],
    fore = [0, 0, 1];
  const tau = 2 * Math.PI;
  const gold = [0.95, 0.63, 0.18, 2];
  const copper = [0.84, 0.32, 0.097, 2];
  const ice = [0.65, 0.94, 1, 5];
  const alloy = [0.35, 0.43, 0.52, 4];
  const cobalt = [0.045, 0.18, 0.63, 2];
  const cyan = [0.025, 0.81, 0.94, 2];
  const pink = [0.99, 0.075, 0.49, 2];
  const violet = [0.46, 0.107, 0.89, 2];
  const teal = [0.019, 0.82, 0.58, 2];
  const amber = [1, 0.46, 0.062, 5];
  const ultraviolet = [152 / 255, 71 / 255, 1, 5];
  const neonColors = [
    null,
    [0.02, 0.94, 1, 5],
    [1, 0.055, 0.47, 5],
    [0.54, 1, 0.025, 5],
    [1, 0.49, 0.045, 5],
    ultraviolet,
  ];

  // Accessory mounting rails. Stations run from stern to bow and follow
  // the *outside* of the bumper on each of the three chassis.
  const mounts = [
    {
      rail: [
        [-1.57, 0.487, 0.179],
        [-1.4, 0.583, 0.18],
        [-1.08, 0.632, 0.176],
        [-0.65, 0.656, 0.17],
        [-0.17, 0.662, 0.178],
        [0.21, 0.66, 0.189],
        [0.56, 0.646, 0.217],
        [0.91, 0.611, 0.245],
        [1.23, 0.516, 0.285],
        [1.51, 0.38, 0.334],
        [1.711, 0.216, 0.383],
        [1.8, 0.07, 0.409],
      ],
      engineX: 0.524,
      engineY: 0.615,
      rackY: 0.494,
      canopyY: 0.975,
      tipY: 0.487,
      roof: [0.737, 0.627, 0.541, 0.502],
      pump: [0],
      pumpScale: 1,
    },
    {
      rail: [
        [-1.52, 0.541, 0.185],
        [-1.39, 0.616, 0.179],
        [-1.08, 0.667, 0.174],
        [-0.65, 0.679, 0.17],
        [-0.17, 0.685, 0.178],
        [0.21, 0.677, 0.189],
        [0.56, 0.662, 0.214],
        [0.91, 0.643, 0.246],
        [1.21, 0.58, 0.304],
        [1.432, 0.488, 0.356],
        [1.581, 0.334, 0.406],
        [1.668, 0.138, 0.423],
      ],
      engineX: 0.558,
      engineY: 0.633,
      rackY: 0.527,
      canopyY: 1.02,
      tipY: 0.533,
      roof: [0.795, 0.678, 0.613, 0.561],
      pump: [0],
      pumpScale: 1,
    },
    {
      rail: [
        [-1.61, 0.414, 0.197],
        [-1.4, 0.53, 0.184],
        [-1.08, 0.584, 0.176],
        [-0.65, 0.61, 0.17],
        [-0.17, 0.62, 0.178],
        [0.21, 0.628, 0.189],
        [0.56, 0.625, 0.204],
        [0.91, 0.58, 0.225],
        [1.284, 0.462, 0.262],
        [1.587, 0.316, 0.307],
        [1.807, 0.165, 0.351],
        [1.92, 0.049, 0.375],
      ],
      engineX: 0.476,
      engineY: 0.595,
      rackY: 0.451,
      canopyY: 0.936,
      tipY: 0.446,
      roof: [0.716, 0.593, 0.515, 0.478],
      pump: [-0.094, 0.094],
      pumpScale: 0.77,
    },
  ];
  const mirror =
    (sign) =>
    ([x, y, z]) => [sign * x, y, z];

  function circle(origin, a, b, radius, sides) {
    return Array.from({ length: sides }, (_, i) => {
      const t = (i * tau) / sides;
      return add(origin, add(mul(a, radius * Math.cos(t)), mul(b, radius * Math.sin(t))));
    });
  }

  // Revolve a turned profile about any unit axis. A step at equal depth
  // makes a radial ledge and a backwards step cuts a recess into a nozzle.
  function turned(mesh, origin, axis, profile, colors, segments = 12) {
    const u = unit(cross(axis, Math.abs(axis[1]) < 0.9 ? up : fore));
    const v = cross(axis, u);
    const rings = profile.map(([depth, r]) => circle(add(origin, mul(axis, depth)), u, v, r, segments));
    for (let i = 1; i < rings.length; i++) {
      mesh.grid([rings[i - 1], rings[i]], colors[i - 1], null, true);
    }
    mesh.face(rings.at(-1), colors.at(-1), axis);
  }

  // Transport the section along the hose so it stays circular through bends.
  // Open ends always terminate in a socket, clamp or manifold.
  function hose(mesh, path, radius, color, sides = 8) {
    let v;
    const rings = path.map((point, i) => {
      const direction = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const reference =
        v && Math.abs(dot(v, direction)) < 0.97 ? v : Math.abs(direction[1]) < 0.9 ? up : fore;
      const u = unit(cross(reference, direction));
      v = cross(direction, u);
      return circle(point, u, v, radius, sides);
    });
    mesh.grid(rings, color, null, true);
  }

  function bolt(mesh, p0, axis, r = 0.012) {
    mesh.tube(add(p0, mul(axis, -0.005)), add(p0, mul(axis, 0.005)), r, p.metal, 6, r * 0.8);
  }

  const hardwareTools = {
    turned,
    hose,
    bolt,
    band,
    alloy,
    gold,
    copper,
    ice,
    cobalt,
    cyan,
    pink,
    violet,
    teal,
    amber,
  };
  const competition = race.craftTools.performanceKit?.(hardwareTools);
  const auxiliary = race.craftTools.turboKit?.(hardwareTools);

  const kitFor = (level) => (level < 10 ? competition : competition.factory);
  const variant = (level) => (level - 6) % 4;
  function engine(mesh, mount, level) {
    if (level >= 6) return kitFor(level).engine(mesh, mount, variant(level));
    const { engineX: x, engineY: y } = mount;
    for (const sign of sides) {
      const side = [sign, 0, 0],
        reflect = mirror(sign);
      const local = ([dx, dy, z]) => reflect([x + dx, y + dy, z]);
      // The inlet and external heat exchanger sit between the rub rail and
      // the mirrors. The mount enters the side of the moulded cowl.
      const housing = [
        [-0.215, -0.16, 0.319],
        [-0.215, 0.026, 0.378],
        [-0.215, 0.049, 0.609],
        [-0.215, -0.011, 0.807],
        [-0.215, -0.159, 0.725],
      ].map(local);
      mesh.extrude(housing, mul(side, 0.257), p.trim, p.hull);
      mesh.extrude(
        [
          [0.043, -0.121, 0.385],
          [0.043, 0.002, 0.407],
          [0.043, 0.009, 0.588],
          [0.043, -0.026, 0.755],
          [0.043, -0.124, 0.689],
        ].map(local),
        mul(side, 0.011),
        p.inset,
        alloy,
      );
      const cover = [
        [
          [-0.219, 0.034, 0.382],
          [0.035, 0.034, 0.382],
        ],
        [
          [-0.198, 0.061, 0.543],
          [0.041, 0.054, 0.544],
        ],
        [
          [-0.098, 0.049, 0.655],
          [0.028, 0.038, 0.658],
        ],
        [
          [-0.074, -0.003, 0.761],
          [0.007, 0.004, 0.755],
        ],
      ].map((row) => row.map(local));
      mesh.grid(cover, level === 1 ? p.team : p.carbon, up);
      mesh.pipe(
        cover.map((row) => row[1]),
        0.009,
        level === 3 ? gold : p.trim,
      );
      for (let i = 0; i < 3; i++) {
        const sample = (t) => add(mix(cover[0][0], cover[1][0], t), [0, 0.003, 0]);
        const t = 0.16 + i * 0.29;
        const a = sample(t),
          b = sample(t + 0.12);
        mesh.face(
          [a, b, add(b, mul(side, 0.211 - i * 0.02)), add(a, mul(side, 0.211 - i * 0.02))],
          level === 1 ? p.rubber : p.graphite,
          up,
        );
      }

      const duct = (dy, r, color, path) => {
        const terminal = [0.144 - x, dy, 0.362];
        hose(mesh, [terminal, [0.28 - x, dy, 0.309], ...path].map(local), r, color, 10);
        mesh.tube(
          local([0.241 - x, dy, 0.324]),
          local([0.285 - x, dy, 0.305]),
          r + 0.009,
          p.rubber,
          10,
        );
        mesh.tube(
          local([0.274 - x, dy, 0.308]),
          local([0.286 - x, dy, 0.304]),
          r + 0.011,
          p.bright,
          10,
        );
      };

      if (level === 1) {
        for (let i = 0; i < 6; i++) {
          const z = 0.392 + i * 0.052;
          mesh.extrude(
            [
              [0.054, -0.111, z],
              [0.054, -0.006, z + 0.03],
              [0.054, -0.01, z + 0.058],
              [0.054, -0.113, z + 0.023],
            ].map(local),
            mul(side, 0.016),
            i % 2 ? p.metal : p.enamel,
            p.graphite,
          );
        }
        duct(-0.086, 0.038, p.metal, [
          [-0.13, -0.086, 0.287],
          [0.004, -0.086, 0.336],
          [0.047, -0.075, 0.356],
          [0.054, -0.04, 0.378],
          [0.038, -0.04, 0.445],
        ]);
        mesh.tube(local([-0.073, -0.086, 0.309]), local([-0.032, -0.086, 0.323]), 0.045, p.team);
      } else if (level === 2) {
        // A matched pair of forward-facing induction trumpets with flared lips.
        for (let i = 0; i < 2; i++) {
          const dy = -0.09 + i * 0.116;
          const depth = 0.707 + i * 0.042;
          duct(dy, 0.049, p.metal, [
            [-0.112, dy, 0.306],
            [-0.03, dy, 0.335],
            [0.049, dy, 0.366],
            [0.084, dy, 0.411],
            [0.088, dy, 0.511],
            [0.088, dy, depth],
          ]);
          mesh.tube(local([0.088, dy, 0.482]), local([0.088, dy, 0.568]), 0.054, cobalt, 10);
          for (const z of [0.475, 0.568]) {
            mesh.tube(local([0.088, dy, z]), local([0.088, dy, z + 0.012]), 0.057, p.bright, 10);
          }
          turned(
            mesh,
            local([0.088, dy, depth - 0.038]),
            fore,
            [
              [0, 0.051],
              [0.078, 0.063],
              [0.094, 0.063],
              [0.094, 0.05],
              [0.037, 0.043],
            ],
            [p.team, p.metal, p.bright, p.inset],
            12,
          );
        }
      } else if (level === 4) {
        // The belt runs around two exposed pulleys on the supercharger.
        // Its ribbed plenum has a separate dark intake and polished lip.
        mesh.extrude(
          [
            [-0.14, -0.025, 0.387],
            [-0.14, 0.089, 0.386],
            [-0.14, 0.136, 0.562],
            [-0.14, 0.13, 0.709],
            [-0.14, 0.048, 0.788],
            [-0.14, -0.041, 0.717],
          ].map(local),
          mul(side, 0.211),
          p.team,
          p.trim,
        );
        for (let i = 0; i < 6; i++) {
          const z = 0.406 + 0.046 * i,
            h = Math.min(0.131, 0.094 + i * 0.013);
          mesh.tube(local([-0.126, h, z]), local([0.072, h, z]), 0.012, alloy, 6);
        }
        const rim = [
          [-0.103, 0.023, 0.786],
          [0.042, 0.023, 0.786],
          [0.042, 0.103, 0.745],
          [-0.103, 0.103, 0.745],
        ].map(local);
        mesh.face(rim, p.inset, fore);
        mesh.pipe([...rim, rim[0]], 0.012, p.bright);
        const hub = (z) => local([0.079, -0.026, z]);
        for (const z of [0.436, 0.655]) {
          turned(
            mesh,
            hub(z),
            side,
            [
              [-0.052, 0.081],
              [0.008, 0.089],
              [0.025, 0.089],
              [0.032, 0.073],
              [0.032, 0.049],
              [0.019, 0.044],
            ],
            [p.trim, p.rubber, p.bright, copper, p.hull],
            12,
          );
          mesh.tube(hub(z), add(hub(z), mul(side, 0.049)), 0.024, gold, 6, 0.017);
        }
        for (const dy of [-0.11, 0.058]) {
          const belt = [
            [0.085, dy, 0.436],
            [0.104, dy, 0.436],
            [0.104, dy, 0.655],
            [0.085, dy, 0.655],
          ].map(local);
          mesh.extrude(belt, [0, dy < 0 ? -0.01 : 0.01, 0], p.graphite, p.rubber);
        }
        duct(0.036, 0.044, p.bright, [
          [-0.126, 0.052, 0.274],
          [-0.018, 0.056, 0.282],
          [0.011, 0.055, 0.326],
          [0.011, 0.053, 0.427],
        ]);
        mesh.tube(local([-0.128, 0.053, 0.273]), local([-0.065, 0.055, 0.277]), 0.049, copper);
      } else if (level === 5) {
        // Separate low- and high-pressure stages, a curving blue charge
        // pipe above the shoulder and a second intake beneath the cowl.
        for (let i = 0; i < 2; i++) {
          const axis = unit([sign, 0.13, i ? 0.24 : -0.23]);
          const center = local([0.047, i ? 0.014 : -0.034, i ? 0.674 : 0.419]);
          const point = (angle, distance, radius) => {
            const u = unit(cross(up, axis)),
              v = cross(axis, u);
            return add(
              add(center, mul(axis, distance)),
              add(mul(u, radius * Math.cos(angle)), mul(v, radius * Math.sin(angle))),
            );
          };
          turned(
            mesh,
            center,
            axis,
            [
              [-0.065, 0.082],
              [0.02, 0.113],
              [0.056, 0.109],
              [0.081, 0.083],
              [0.081, 0.067],
              [0.093, 0.065],
              [0.093, 0.054],
              [0.055, 0.046],
            ],
            [p.trim, alloy, i ? violet : cobalt, p.bright, p.hull, ice, p.inset],
            12,
          );
          for (let j = 0; j < 8; j++) {
            const a = (j * tau) / 8;
            mesh.face(
              [
                point(a, 0.091, 0.012),
                point(a + 0.22, 0.076, 0.05),
                point(a + 0.64, 0.069, 0.05),
                point(a + 0.4, 0.084, 0.013),
              ],
              p.metal,
              axis,
            );
          }
          mesh.tube(center, add(center, mul(axis, 0.106)), 0.021, gold, 8, 0.009);
        }
        duct(0.092, 0.039, cyan, [
          [-0.151, 0.101, 0.265],
          [-0.057, 0.117, 0.273],
          [0.026, 0.124, 0.326],
          [0.053, 0.128, 0.401],
          [0.047, 0.123, 0.541],
          [0.009, 0.096, 0.643],
          [-0.049, 0.011, 0.688],
        ]);
        for (const z of [0.412, 0.527]) {
          mesh.tube(local([0.05, 0.126, z]), local([0.048, 0.125, z + 0.029]), 0.044, p.bright, 10);
        }
        duct(-0.104, 0.034, cobalt, [
          [-0.112, -0.104, 0.271],
          [-0.029, -0.102, 0.282],
          [0.024, -0.104, 0.345],
          [0.029, -0.109, 0.464],
        ]);
      } else {
        // Compressor scroll with a machined lip, a recessed impeller and
        // a visible pressure line that feeds back into the engine enclosure.
        const axis = unit([sign, 0.17, 0.16]);
        const center = local([0.042, -0.024, 0.537]);
        turned(
          mesh,
          center,
          axis,
          [
            [-0.055, 0.109],
            [0.021, 0.147],
            [0.064, 0.139],
            [0.08, 0.116],
            [0.081, 0.096],
            [0.092, 0.089],
            [0.092, 0.074],
            [0.058, 0.07],
          ],
          [p.carbon, p.metal, alloy, gold, p.trim, p.bright, p.inset],
          18,
        );
        const radial = unit(cross(up, axis)),
          vertical = cross(axis, radial);
        const blade = (angle, radius, depth) =>
          add(
            add(center, mul(axis, depth)),
            add(mul(radial, Math.cos(angle) * radius), mul(vertical, Math.sin(angle) * radius)),
          );
        for (let i = 0; i < 10; i++) {
          const a = (i * tau) / 10;
          mesh.face(
            [
              blade(a, 0.015, 0.096),
              blade(a + 0.27, 0.066, 0.078),
              blade(a + 0.59, 0.067, 0.072),
              blade(a + 0.23, 0.018, 0.081),
            ],
            p.metal,
            axis,
          );
        }
        mesh.tube(add(center, mul(axis, 0.059)), add(center, mul(axis, 0.11)), 0.024, gold, 8, 0.013);
        duct(-0.061, 0.039, copper, [
          [-0.17, -0.061, 0.272],
          [-0.04, -0.055, 0.257],
          [0.02, -0.034, 0.271],
          [0.062, 0.047, 0.313],
          [0.054, 0.095, 0.368],
          [0.014, 0.093, 0.518],
        ]);
        mesh.tube(local([0.053, 0.089, 0.364]), local([0.036, 0.098, 0.408]), 0.046, alloy, 10);
        hose(
          mesh,
          [
            [0.022, -0.08, 0.633],
            [0.085, -0.063, 0.735],
            [0.087, 0.016, 0.806],
            [0.036, 0.064, 0.847],
            [-0.086, 0.056, 0.879],
            [-0.202, 0.033, 0.872],
          ].map(local),
          0.037,
          p.metal,
        );
      }
      for (const z of [0.399, 0.671]) bolt(mesh, local([0.048, -0.142, z]), side);
    }
  }

  function pump(mesh, mount, level) {
    const stern = mount.rail[0][0];
    const scale = mount.pumpScale;
    const accent = [
      null,
      p.team,
      p.bright,
      gold,
      cyan,
      copper,
      teal,
      gold,
      violet,
      cobalt,
      gold,
      pink,
      teal,
      violet,
    ][level];
    // Keep the main and auxiliary outlet lips aligned with jetMount(). The
    // vectoring yoke and anti-cavitation plate sit outside these cylinders.
    const depth = nozzleDepth(level);
    if (level >= 6) kitFor(level).pump(mesh, mount, variant(level), depth);
    for (const x of mount.pump) {
      const center = [x, 0.017, stern - 0.083 * scale];
      turned(
        mesh,
        center,
        aft,
        [
          [0, 0.11],
          [0.031, 0.118],
          [0.049, 0.116],
          [depth - 0.02, 0.106],
          [depth, 0.104],
          [depth, 0.094],
          [depth + 0.009, 0.093],
          [depth + 0.009, 0.082],
          [depth - 0.061, 0.073],
        ].map(([z, r]) => [z * scale, r * scale]),
        [alloy, accent, p.trim, p.metal, p.bright, p.rubber, level === 3 ? p.blue : accent, p.inset],
        16,
      );
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8;
        const root = add(center, [Math.cos(a) * 0.111 * scale, Math.sin(a) * 0.111 * scale, 0]);
        mesh.tube(
          add(root, mul(aft, 0.05 * scale)),
          add(root, mul(aft, (depth - 0.018) * scale)),
          0.009 * scale,
          level === 3 ? gold : level === 5 ? p.bright : p.graphite,
          5,
        );
      }
      if (level >= 4) {
        const rim = (angle, distance, radius) =>
          add(center, [
            Math.cos(angle) * radius * scale,
            Math.sin(angle) * radius * scale,
            -distance * scale,
          ]);
        for (let i = 0; i < 8; i++) {
          const a = (i * tau) / 8;
          const blade = [
            rim(a - 0.31, 0.073, 0.12),
            rim(a + 0.31, 0.073, 0.12),
            rim(a + 0.25, depth - 0.031, 0.116),
            rim(a - 0.25, depth - 0.031, 0.116),
          ];
          mesh.face(blade, level === 4 ? p.trim : gold, [Math.cos(a), Math.sin(a), 0]);
          mesh.face(
            [
              rim(a - 0.25, depth - 0.025, 0.116),
              rim(a + 0.25, depth - 0.025, 0.116),
              rim(a + 0.23, depth - 0.008, 0.112),
              rim(a - 0.23, depth - 0.008, 0.112),
            ],
            level === 4 ? ice : amber,
            [Math.cos(a), Math.sin(a), 0],
          );
        }
      }
    }

    for (const s of sides) {
      const local = ([x, y, dz]) => [s * x, y, stern - dz];
      const plate = [
        [0.019, 0.222, 0.119],
        [0.241, 0.222, 0.119],
        [0.321, 0.218, 0.013],
        [0.066, 0.218, -0.059],
      ].map(local);
      mesh.extrude(plate, [0, 0.034, 0], p.graphite, p.hull);
      mesh.tube(local([0.132, 0.221, 0.078]), local([0.137, 0.162, 0]), 0.028, alloy, 7);
      bolt(mesh, local([0.245, 0.254, 0.049]), up);
      for (let i = 0; i < 3; i++) {
        const x = 0.059 + 0.055 * i;
        mesh.face(
          [
            [x, 0.259, 0.111],
            [x + 0.031, 0.259, 0.111],
            [x + 0.087, 0.259, 0.013],
            [x + 0.049, 0.259, 0.013],
          ].map(local),
          accent,
          up,
        );
      }
      hose(
        mesh,
        [
          [0.252, 0.174, 0],
          [0.232, 0.198, 0.083],
          [0.187, 0.185, 0.132],
          [0.159, 0.075, 0.171],
          [mount.pump.length === 2 ? 0.166 : 0.073, 0.045, 0.168],
        ].map(local),
        0.018,
        alloy,
      );
      if (level >= 2) {
        const x = level === 2 ? 0.298 : 0.327;
        const exhaust = local([x, 0.069, 0.019]);
        turned(
          mesh,
          exhaust,
          aft,
          [
            [-0.04, 0.078],
            [0.045, 0.092],
            [0.074, 0.089],
            [0.138, 0.076],
            [0.164, 0.079],
            [0.171, 0.058],
            [0.092, 0.055],
          ],
          [p.hull, accent, alloy, p.graphite, p.bright, p.inset],
          12,
        );
        mesh.tube(local([x, 0.069, 0.116]), local([x, 0.069, 0.135]), 0.085, accent, 12, 0.083, false);
        mesh.tube(local([0.275, 0.052, -0.026]), local([0.279, 0.193, 0.071]), 0.025, p.trim);
      }
      if (level === 3) {
        const blade = [
          [0.04, -0.108, 0.033],
          [0.443, -0.042, -0.084],
          [0.442, -0.032, 0.119],
          [0.296, -0.067, 0.204],
          [0.065, -0.109, 0.236],
        ].map(local);
        mesh.extrude(blade, [0, 0.021, 0], p.hull, p.team);
        mesh.tube(local([0.324, -0.044, 0.146]), local([0.324, 0.051, 0.098]), 0.028, p.trim, 6);
        for (const x of [0.203, 0.404]) {
          mesh.extrude(
            [
              [x, -0.082, 0.006],
              [x, -0.117, 0.177],
              [x, -0.023, 0.2],
              [x, 0.043, 0.078],
            ].map(local),
            [s * 0.012, 0, 0],
            p.trim,
            gold,
          );
        }
        mesh.pipe(
          [
            [0.368, 0.163, 0],
            [0.326, 0.202, 0.124],
            [0.204, 0.205, 0.163],
            [0.042, 0.187, 0.179],
          ].map(local),
          0.018,
          p.hull,
        );
        mesh.tube(local([0.203, 0.207, 0.18]), local([0.054, 0.188, 0.196]), 0.007, p.blue, 5);
      } else if (level === 4) {
        // A pair of pivoting cheeks and polished steering rams clamp onto
        // the extended nozzle. The eyelets remain visible behind the plate.
        const x = mount.pump.length === 2 ? 0.188 : 0.121;
        const cheek = [
          [x, -0.082, 0.098],
          [x, -0.133, 0.298],
          [x, -0.089, 0.362],
          [x, 0.103, 0.32],
          [x, 0.121, 0.18],
          [x, 0.078, 0.119],
        ].map(local);
        mesh.extrude(cheek, [s * 0.022, 0, 0], p.team, alloy);
        const pin = local([x + 0.027, 0.071, 0.246]);
        const socket = local([0.316, 0.182, 0.032]);
        mesh.tube(local([x - 0.018, 0.071, 0.246]), pin, 0.039, alloy, 10);
        mesh.tube(socket, pin, 0.019, p.bright, 8);
        mesh.tube(socket, mix(socket, pin, 0.57), 0.033, cyan, 8);
        mesh.tube(mix(socket, pin, 0.52), mix(socket, pin, 0.6), 0.037, p.rubber, 8);
        mesh.tube(cheek[2], cheek[3], 0.012, ice, 6);
      } else if (level === 5) {
        // A slotted plate bridges the pumps. Twin deep fences and upright
        // strakes shed the wake clear of the main and auxiliary inlets.
        const plate = [
          [0.009, 0.15, 0.12],
          [0.009, 0.142, 0.369],
          [0.161, 0.142, 0.33],
          [0.37, 0.168, 0.18],
          [0.402, 0.176, 0.048],
        ].map(local);
        mesh.extrude(plate, [0, 0.029, 0], p.hull, p.team);
        for (let i = 0; i < 4; i++) {
          const x = 0.037 + 0.069 * i;
          const h = 0.173 + i * 0.0068;
          const z = 0.338 - i * 0.043;
          mesh.extrude(
            [
              [x, h, z],
              [x, h + 0.037, z - 0.054],
              [x, h + 0.039, 0.112],
              [x, h, 0.088],
            ].map(local),
            [s * 0.012, 0, 0],
            alloy,
            i % 2 ? copper : gold,
          );
        }
        mesh.extrude(
          [
            [0.207, 0.171, 0.119],
            [0.207, 0.17, 0.286],
            [0.207, -0.124, 0.315],
            [0.207, -0.138, 0.183],
            [0.207, -0.063, 0.037],
          ].map(local),
          [s * 0.016, 0, 0],
          p.trim,
          copper,
        );
        mesh.tube(local([0.221, -0.067, 0.231]), local([0.278, 0.006, 0.07]), 0.013, p.metal, 8);
        mesh.pipe(plate.slice(1, 4), 0.011, amber, 6);
      }
    }
  }

  function handling(mesh, mount, level) {
    if (level >= 6) return kitFor(level).handling(mesh, mount, variant(level));
    for (const s of sides) {
      const ext = [0, 0.065, 0.099, 0.134, 0.137, 0.126][level];
      const rail = mount.rail.slice(1, 6);
      const rows = rail.map(([z, w, y], i) => {
        const span = [0.55, 1, 0.85, 0.49, 0.07][i] * ext;
        const bottom = y - 0.12;
        return [
          [w - 0.064, bottom + 0.018, z],
          [w + span, bottom, z - span * 0.9],
          [w + span * 0.9, bottom + 0.035, z - span * 0.92],
          [w - 0.031, bottom + 0.069, z],
        ].map(mirror(s));
      });
      const normals = [down, [s, 0, 0], up];
      const finishes = [p.rubber, p.team, level === 2 ? p.enamel : p.hull];
      for (let i = 0; i < 3; i++) {
        mesh.grid(
          rows.map((row) => [row[i], row[i + 1]]),
          finishes[i],
          normals[i],
        );
      }
      mesh.face(rows[0], p.trim, aft);
      mesh.face(rows.at(-1), p.hull, fore);
      for (const section of rows.slice(0, 4)) {
        const point = mix(section[2], section[3], 0.44);
        bolt(mesh, point, up);
      }
      if (level === 4) {
        // Swept keels with a raised, replaceable wear strip. Attach these
        // at the actual chine so the outer floats can carry the same parts.
        const [z, w, h] = mount.rail[1];
        const local = ([dx, dy, dz]) => [s * (w + dx), h + dy, z + dz];
        const keels = [
          [
            [0.091, -0.08, -0.058],
            [0.136, 0.206, -0.154],
            [0.14, 0.239, -0.026],
            [0.153, 0.171, 0.101],
            [0.185, -0.068, 0.428],
          ],
          [
            [0.172, -0.075, 0.382],
            [0.209, 0.09, 0.323],
            [0.21, 0.117, 0.423],
            [0.19, 0.044, 0.548],
            [0.16, -0.061, 0.841],
          ],
        ];
        for (const points of keels) {
          const web = points.map(local);
          mesh.extrude(web, [s * 0.022, 0, 0], p.hull, p.team);
          mesh.pipe(web.slice(1, 4), 0.014, gold, 6);
          const rise = [s * 0.027, 0, 0];
          mesh.face(
            [
              mix(web[0], web[1], 0.54),
              mix(web[0], web[1], 0.77),
              mix(web[4], web[3], 0.68),
              mix(web[4], web[3], 0.29),
            ].map((v) => add(v, rise)),
            p.enamel,
            [s, 0, 0],
          );
          mesh.tube(web[0], add(web[0], [-s * 0.196, 0, 0]), 0.023, alloy, 8);
        }
      } else if (level === 5) {
        // Two separate foils supported above the wet running surface by
        // tapered struts. Wide outer tips fold upward and return inboard.
        for (const index of [1, 5]) {
          const foil = mount.rail.slice(index, index + 3).map(([z, w, y], i) => {
            const span = [0.188, 0.223, 0.126][i];
            const rise = (index === 1 ? 0.17 : 0.113) - i * 0.037;
            return [
              [w - 0.032, y - 0.04, z],
              [w + 0.025, y + rise - 0.041, z - 0.075],
              [w + span, y + rise, z - 0.17],
              [w + span - 0.041, y + rise + 0.094, z - 0.185],
            ].map(mirror(s));
          });
          for (const [j, paint, normal] of [
            [0, p.trim, [s, 0, 0]],
            [1, p.team, up],
            [2, p.hull, [s, 0, 0]],
          ]) {
            mesh.grid(
              foil.map((row) => [row[j], row[j + 1]]),
              paint,
              normal,
            );
          }
          for (const row of [foil[0], foil[1]]) {
            const base = add(row[0], [-s * 0.076, -0.008, 0.018]);
            mesh.tube(base, row[2], 0.025, alloy, 8, 0.017);
            mesh.tube(mix(base, row[2], 0.22), mix(base, row[2], 0.53), 0.031, p.trim, 6, 0.026, false);
            mesh.tube(row[1], row[2], 0.013, p.bright, 6);
          }
          mesh.pipe(
            foil.map((row) => row[3]),
            0.013,
            p.blue,
            6,
          );
        }
      } else if (level >= 2) {
        const fin = [0, 1, 2].map((i) => {
          const pos = rows[i][1];
          const height = level === 3 ? [0.263, 0.128, 0.02] : [0.199, 0.085, 0.01];
          return [pos, add(pos, [-0.017 * s, height[i], -0.041])];
        });
        mesh.grid(fin, p.hull, [s, 0, 0]);
        mesh.grid(
          fin.map((row) => row.map((pos) => add(pos, [-0.012 * s, 0, 0]))),
          p.trim,
          [-s, 0, 0],
        );
        mesh.pipe(
          fin.map((pair) => pair[1]),
          0.01,
          level === 3 ? gold : p.team,
        );
        mesh.grid(
          fin.map(([a, b]) => [
            add(mix(a, b, 0.34), [0.004 * s, 0, 0]),
            add(mix(a, b, 0.58), [0.004 * s, 0, 0]),
          ]),
          level === 3 ? p.enamel : p.team,
          [s, 0, 0],
        );
      }
      if (level === 3) {
        const lower = rows.map(([inside, edge], i) => [
          add(inside, [0, -0.087, 0]),
          add(edge, [s * 0.008, -0.058 + i * 0.006, -0.029]),
        ]);
        mesh.grid(lower, p.carbon, up);
        mesh.pipe(
          lower.map((row) => row[1]),
          0.013,
          alloy,
        );
        for (let i = 1; i < 4; i++) {
          const pin = mix(rows[i][0], rows[i][1], 0.75);
          mesh.tube(pin, add(pin, [0, -0.074, 0]), 0.022, p.metal, 7);
        }
        const wing = mount.rail.slice(5, 8).map(([z, w, y], i) =>
          [
            [w - 0.05, y - 0.065, z],
            [w + [0.117, 0.065, 0.014][i], y - 0.023, z - 0.109],
          ].map(mirror(s)),
        );
        mesh.grid(wing, p.team, up);
        mesh.pipe(
          wing.map((row) => row[1]),
          0.012,
          p.hull,
        );
      }
    }
  }

  function boostPack(mesh, mount, level) {
    for (const sign of sides) {
      const local = ([x, h, z]) => [sign * (mount.engineX - 0.135 + x), mount.rackY + h, z];
      const seat = [
        [-0.14, -0.018, -1.214],
        [0.142, -0.018, -1.232],
        [0.142, -0.018, -0.801],
        [-0.14, -0.018, -0.808],
      ].map(local);
      mesh.extrude(seat, [0, 0.031, 0], p.trim, p.carbon);
      for (const z of [-1.184, -0.852]) {
        mesh.tube(local([0.083, -0.222, z]), local([0.083, 0.004, z]), 0.028, alloy, 8);
        mesh.tube(local([-0.094, -0.216, z]), local([-0.094, 0.004, z]), 0.028, p.trim, 8);
      }
      if (level === 4) {
        // Two recessed cooling stacks with white insulated side rails and
        // a visibly charged, cyan manifold beneath the heat exchanger.
        const shell = [
          [-0.133, 0.01, -1.196],
          [-0.133, 0.164, -1.196],
          [-0.133, 0.217, -1.142],
          [-0.133, 0.217, -0.906],
          [-0.133, 0.158, -0.829],
          [-0.133, 0.01, -0.829],
        ].map(local);
        mesh.extrude(shell, [sign * 0.258, 0, 0], p.inset, p.hull);
        for (const x of [-0.114, 0.105]) {
          mesh.pipe(
            shell.slice(0, 6).map((a) => [a[0] + sign * (x + 0.133), a[1], a[2]]),
            0.018,
            p.enamel,
          );
        }
        for (let i = 0; i < 6; i++) {
          const z = -1.118 + i * 0.039;
          mesh.extrude(
            [
              [-0.1, 0.218, z],
              [0.1, 0.218, z],
              [0.1, 0.218, z + 0.024],
              [-0.1, 0.218, z + 0.024],
            ].map(local),
            [0, 0.013, 0],
            i === 0 || i === 5 ? cyan : alloy,
            cobalt,
          );
          mesh.extrude(
            [
              [0.125, 0.039, z - 0.008],
              [0.125, 0.16, z + 0.019],
              [0.125, 0.159, z + 0.034],
              [0.125, 0.038, z + 0.009],
            ].map(local),
            [sign * 0.012, 0, 0],
            i % 2 ? p.bright : cyan,
            p.trim,
          );
        }
        for (let i = 0; i < 3; i++) {
          const y = 0.051 + i * 0.041;
          mesh.extrude(
            [
              [-0.081, y, -1.198],
              [0.071, y, -1.198],
              [0.081, y + 0.021, -1.198],
              [-0.071, y + 0.021, -1.198],
            ].map(local),
            [0, 0, -0.013],
            i === 2 ? ice : p.blue,
            cobalt,
          );
        }
        hose(
          mesh,
          [
            [0.066, 0.114, -0.845],
            [0.066, 0.117, -0.757],
            [0.001, 0.121, -0.703],
            [-0.136, 0.067, -0.672],
            [-0.213, -0.04, -0.712],
          ].map(local),
          0.024,
          p.metal,
        );
      } else {
        // Three parallel cylinders nest against a triangular retainer on
        // each side of the saddle. The upper one discharges into a manifold.
        for (const [slot, dx, dy] of [
          [0, -0.065, 0.066],
          [1, 0.065, 0.066],
          [2, 0, 0.18],
        ]) {
          const point = (z) => local([dx, dy, z]);
          const paint = slot === 2 ? gold : violet;
          const cap = -1.205 + slot * 0.015;
          turned(
            mesh,
            point(cap),
            fore,
            [
              [-0.032, 0.029],
              [-0.022, 0.052],
              [0.01, 0.058],
              [-0.876 - cap, 0.058],
              [-0.837 - cap, 0.049],
              [-0.807 - cap, 0.028],
            ],
            [alloy, paint, paint, paint, alloy],
            10,
          );
          mesh.tube(point(cap - 0.029), point(cap - 0.042), 0.032, p.trim, 8, 0.029);
          mesh.tube(point(cap - 0.041), point(cap - 0.048), 0.023, slot === 2 ? amber : ultraviolet, 8);
          mesh.tube(point(-0.818), point(-0.781), 0.021, copper, 8);
          mesh.tube(point(-0.784), local([0, 0.096, -0.758]), 0.012, alloy, 6);
          for (const z of [-1.113, -0.912]) {
            mesh.tube(point(z - 0.011), point(z + 0.011), 0.062, p.rubber, 10, 0.062, false);
            mesh.tube(point(z - 0.004), point(z + 0.004), 0.064, p.bright, 10, 0.064, false);
          }
          mesh.tube(
            local([dx, dy + 0.058, -1.081]),
            local([dx, dy + 0.058, -0.937]),
            0.006,
            p.enamel,
            5,
          );
        }
        for (const z of [-1.113, -0.912]) {
          const frame = [
            [-0.136, 0.007, z],
            [-0.122, 0.095, z],
            [-0.044, 0.238, z],
            [0.044, 0.238, z],
            [0.122, 0.095, z],
            [0.136, 0.007, z],
          ].map(local);
          hose(mesh, frame, 0.009, p.metal, 5);
        }
        hose(
          mesh,
          [
            [0, 0.096, -0.799],
            [0, 0.096, -0.757],
            [-0.055, 0.084, -0.693],
            [-0.159, 0.062, -0.676],
            [-0.219, -0.083, -0.711],
          ].map(local),
          0.021,
          p.rubber,
        );
      }
    }
  }

  function boost(mesh, mount, level) {
    if (level >= 6) return kitFor(level).boost(mesh, mount, variant(level));
    if (level >= 4) return boostPack(mesh, mount, level);
    for (const sign of sides) {
      // The forward clamps are behind the heel. The bottle valves discharge
      // into the saddle wall through braided hard lines and anodised couplers.
      const y = mount.rackY + (level === 3 ? 0.08 : 0.046);
      const x = mount.engineX - 0.15 + (level === 3 ? 0.008 : 0);
      const reflect = mirror(sign);
      const radius = [0, 0.057, 0.082, 0.064][level];
      const width = level === 3 ? 0.143 : radius + 0.035;
      const plate = [
        [x - width, y - radius - 0.027, -1.244],
        [x + width, y - radius - 0.027, -1.23],
        [x + width, y - radius - 0.027, -0.793],
        [x - width, y - radius - 0.027, -0.794],
      ].map(reflect);
      mesh.extrude(plate, [0, 0.024, 0], p.graphite, p.hull);
      mesh.tube(
        reflect([x + width - 0.013, y - radius + 0.008, -1.213]),
        reflect([x + width - 0.013, y - radius + 0.008, -0.814]),
        0.012,
        alloy,
        6,
      );
      for (const z of [-1.17, -0.865]) {
        mesh.tube(reflect([x, 0.254, z]), reflect([x, y - radius, z]), 0.032, p.trim, 8, 0.027);
        mesh.tube(
          reflect([x - 0.074, 0.321, z]),
          reflect([x + width * 0.74, y - radius - 0.009, z]),
          0.015,
          p.metal,
          6,
        );
      }
      const offsets = level === 3 ? [-0.072, 0.072] : [0];
      const color = [null, alloy, cobalt, cyan][level];
      for (const dx of offsets) {
        const height = y + (dx > 0 ? 0.022 : 0);
        const point = (z, dy = 0) => reflect([x + dx, height + dy, z]);
        const end = level === 1 ? -1.146 : -1.222;
        // Capsule ends, dark retaining bands, luminous charge marks.
        turned(
          mesh,
          point(end),
          fore,
          [
            [-0.031, 0.58 * radius],
            [-0.02, 0.87 * radius],
            [0.007, radius],
            [-0.871 - end, radius],
            [-0.825 - end, 0.85 * radius],
            [-0.799 - end, 0.5 * radius],
          ],
          [color, color, color, color, alloy],
          12,
        );
        for (const z of [end + 0.058, -0.916]) {
          mesh.tube(
            point(z - 0.013),
            point(z + 0.013),
            radius + 0.006,
            p.rubber,
            12,
            radius + 0.006,
            false,
          );
          mesh.tube(
            point(z - 0.004),
            point(z + 0.004),
            radius + 0.008,
            level === 3 ? gold : p.bright,
            12,
            radius + 0.008,
            false,
          );
          for (const edge of sides) {
            const px = x + dx + edge * radius * 0.76;
            mesh.tube(
              reflect([px, y - radius - 0.015, z]),
              reflect([px, height - radius * 0.32, z]),
              0.012,
              p.trim,
              6,
            );
          }
        }
        mesh.tube(point(-0.816), point(-0.765), 0.029, gold, 8, 0.021);
        mesh.tube(point(end - 0.032), point(end - 0.038), radius * 0.59, alloy, 10, radius * 0.5);
        mesh.tube(point(end - 0.04), point(end - 0.044), radius * 0.41, level === 3 ? ice : p.blue, 10);
        mesh.tube(
          point(end + 0.087, radius),
          point(-0.949, radius),
          0.006,
          level === 1 ? p.team : p.enamel,
          5,
        );
        hose(
          mesh,
          [
            point(-0.781),
            point(-0.725),
            reflect([x + dx - 0.037, height - 0.02, -0.686]),
            reflect([x + dx - 0.061, height - 0.083, -0.68]),
            reflect([0.189, 0.379, -0.686]),
          ],
          0.013,
          p.rubber,
          6,
        );
        if (level > 1) {
          mesh.tube(point(-0.777), point(-0.777, 0.044), 0.011, p.metal, 6);
          mesh.tube(point(-0.779, 0.052), point(-0.789, 0.067), 0.023, p.trim, 8);
          mesh.tube(point(-0.79, 0.068), point(-0.792, 0.071), 0.017, p.enamel, 8);
        }
      }
    }
  }

  function nose(mesh, mount, level) {
    if (level >= 6) return kitFor(level).nose(mesh, mount, variant(level));
    const { rail, canopyY, tipY } = mount;
    const tip = rail.at(-1)[0];
    const lip = [0, 0.043, 0.058, 0.087, 0.092, 0.13][level];
    const color = level === 2 ? p.enamel : level === 4 ? alloy : p.hull;
    for (const s of sides) {
      const reflect = mirror(s);
      // Bow splitter follows the actual planing rail rather than a straight
      // approximation to it, including on the short, wide slalom hull.
      const profile = rail.slice(7).map(([z, w, y], i) => {
        const dz = lip * [0.1, 0.34, 0.6, 0.9, 1][i];
        const span = lip * [0.95, 1, 0.78, 0.51, 0.08][i];
        return [
          [w - 0.041, y - 0.085, z],
          [w + span, y - 0.043, z + dz],
          [w + span * 0.87, y + 0.002, z + dz],
          [w - 0.017, y + 0.028, z],
        ].map(reflect);
      });
      const railY = rail.at(-1)[2];
      const center = [
        [0, railY - 0.083, tip],
        [0, railY - 0.047, tip + lip + 0.051],
        [0, railY + 0.003, tip + lip + 0.051],
        [0, tipY - 0.036, tip],
      ].map(reflect);
      profile.push(center);
      for (const [j, material, hint] of [
        [0, p.carbon, down],
        [1, color, [s, 0, 1]],
        [2, p.team, up],
      ]) {
        mesh.grid(
          profile.map((row) => [row[j], row[j + 1]]),
          material,
          hint,
        );
      }
      mesh.face(profile[0], p.hull, aft);
      mesh.pipe(
        profile.slice(1).map((row) => row[2]),
        0.008,
        level === 3 ? ice : p.metal,
      );
      if (level >= 2) {
        const shell = rail.slice(8).map(([z, w, y], i) => {
          const h = mount.roof[i];
          return [
            [w - 0.012, y + 0.004, z],
            [w + 0.021, y + (h - y) * 0.26, z + 0.022],
            [w * 0.87, y + (h - y) * 0.64, z + 0.052],
            [w * 0.673, h - 0.044, z + 0.04],
            [w * 0.352, h - 0.014, z + 0.033],
            [0, h, z + 0.027],
          ].map(reflect);
        });
        const paints =
          level === 4
            ? [alloy, p.trim, p.hull, p.team, p.hull]
            : level === 5
              ? [p.hull, p.inset, p.team, p.trim, p.team]
              : level === 2
                ? [p.hull, p.team, p.trim, p.enamel, p.enamel]
                : [p.team, p.hull, p.trim, p.hull, p.team];
        for (let j = 0; j < 5; j++) {
          mesh.grid(
            shell.map((row) => [row[j], row[j + 1]]),
            paints[j],
            j === 0 ? [s, -0.28, 0.71] : [s, 0.76, 0.2],
          );
        }
        mesh.face(shell.at(-1), color, fore);
        mesh.face(shell[0], p.hull, aft);
        const brow = shell.map((row) => row[2]);
        mesh.pipe(brow, 0.012, p.hull);
        if (level < 4) {
          mesh.pipe(
            brow.map((pos) => add(pos, [0.008 * s, 0.004, 0.011])),
            0.008,
            p.blue,
          );
        }
        mesh.grid(
          shell.map((row, i) => [
            add(mix(row[3], row[4], [0.18, 0.24, 0.45, 0.97][i]), [0, 0.004, 0]),
            add(mix(row[3], row[4], [0.44, 0.62, 0.68, 0.99][i]), [0, 0.004, 0]),
          ]),
          level === 2 ? p.hull : p.enamel,
          up,
        );
        // A stepped seam seats the raised cover into the lower stock cowl.
        mesh.pipe(shell[0].slice(2), 0.009, p.rubber);
        bolt(mesh, shell[0][3], up, 0.013);
        if (level === 4) {
          // A single continuous light bar wraps around the nose. Keep its
          // facets registered to the longitudinal stations of this chassis.
          const arc = shell.map((row) => add(mix(row[1], row[2], 0.59), [0.023 * s, 0.008, 0.024]));
          const tipPoint = arc.at(-1);
          arc.push([0, tipPoint[1], tipPoint[2] + 0.021]);
          mesh.pipe(arc, 0.042, p.carbon, 8);
          mesh.pipe(
            arc.map((v) => add(v, [v[0] === 0 ? 0 : s * 0.027, 0.007, 0.026])),
            0.022,
            ice,
            8,
          );
          mesh.tube(arc[0], add(arc[0], [0, 0, -0.041]), 0.044, alloy, 8, 0.029);
          for (let i = 0; i < 3; i++) {
            const fraction = 0.059 + 0.219 * i;
            const slot = (u, t) =>
              add(
                mix(mix(shell[0][4], shell[1][4], u), mix(shell[0][5], shell[1][5], u), t),
                [0, 0.01, 0],
              );
            mesh.extrude(
              [
                slot(fraction, 0.16),
                slot(fraction + 0.135, 0.14),
                slot(fraction + 0.166, 0.82),
                slot(fraction + 0.05, 0.78),
              ],
              [0, 0.023, 0],
              p.metal,
              p.inset,
            );
          }
        } else if (level === 5) {
          // The sawtooth jaws follow the side panels all the way round the
          // bow. The slotted gill and eye are inset below a sharp eyebrow.
          const outward = [s, 0.25, 0.71];
          for (let i = 0; i < 3; i++) {
            const tooth = (t, u) => {
              const a = mix(shell[i][1], shell[i + 1][1], t);
              const b = mix(shell[i][2], shell[i + 1][2], t);
              return add(mix(a, b, u), [0.016 * s, 0.006, 0.02]);
            };
            const count = i === 2 ? 2 : 4;
            for (let j = 0; j < count; j++) {
              const a = j / count,
                b = (j + 1) / count;
              mesh.face(
                [tooth(a, 0.97), tooth(b - 0.004, 0.97), tooth(b - 0.032, 0.35)],
                p.enamel,
                outward,
              );
              mesh.face(
                [tooth(a, 0.034), tooth(b - 0.004, 0.034), tooth(a + 0.026, 0.52)],
                p.enamel,
                outward,
              );
            }
          }
          const eye = (t, u) =>
            add(mix(mix(shell[0][2], shell[1][2], t), mix(shell[0][3], shell[1][3], t), u), [
              s * 0.021,
              0.014,
              0.024,
            ]);
          mesh.face(
            [eye(0.06, 0.78), eye(0.71, 0.32), eye(0.39, 0.166), eye(0.14, 0.28)],
            p.inset,
            outward,
          );
          mesh.tube(eye(0.22, 0.427), eye(0.579, 0.314), 0.013, amber, 7, 0.005);
          for (let i = 0; i < 3; i++) {
            const [z, w, h] = rail[7];
            const x = w + 0.028,
              dz = z + 0.033 + i * 0.081;
            mesh.extrude(
              [
                [x - 0.089, h + 0.036, dz],
                [x - 0.025, h + 0.177, dz - 0.062],
                [x + 0.035, h + 0.151, dz - 0.041],
                [x + 0.031, h + 0.047, dz + 0.033],
              ].map(reflect),
              [0, 0, 0.027],
              p.hull,
              p.team,
            );
          }
        } else if (level === 3) {
          // Paired compact projector housings protected by vertical canards.
          const axis = unit([s * 0.66, 0.242, 1]);
          for (let i = 0; i < 2; i++) {
            const x = rail[8][1] * (0.89 - 0.236 * i);
            const index = Math.abs(shell[1][1][0]) < x ? 0 : 1;
            const a = shell[index][1],
              b = shell[index + 1][1];
            const anchor = mix(a, b, (s * x - a[0]) / (b[0] - a[0]));
            const origin = add(anchor, [-0.044 * s, 0.021, 0.011]);
            turned(
              mesh,
              origin,
              axis,
              [
                [-0.069, 0.05],
                [0.076, 0.051],
                [0.092, 0.047],
                [0.092, 0.034],
                [0.081, 0.027],
              ],
              [p.hull, alloy, p.trim, ice],
              10,
            );
          }
          const fin = [rail[7], rail[8], rail[9]].map(([z, w, y], i) =>
            [
              [w + 0.022, y - 0.007, z],
              [w + 0.061, y + [0.116, 0.092, 0.039][i], z + 0.054],
            ].map(reflect),
          );
          mesh.grid(fin, p.hull, [s, 0, 1]);
          mesh.pipe(
            fin.map((pair) => pair[1]),
            0.01,
            p.team,
          );
        }
      }

      // Tinted flyscreen. The mounting bolts follow the stock screen height
      // so the bars at full lock and the rider's gloves always clear it.
      const height = [0, 0.061, 0.104, 0.145, 0.192, 0.123][level];
      const screen = [
        [
          [0, canopyY - 0.049, 0.553],
          [0.155, canopyY - 0.09, 0.559],
          [0.23, canopyY - 0.142, 0.624],
        ],
        [
          [0, canopyY + 0.017, 0.534],
          [0.176, canopyY - 0.021, 0.557],
          [0.249, canopyY - 0.093, 0.648],
        ],
        [
          [0, canopyY + height, 0.494],
          [0.164, canopyY + height - 0.019, 0.529],
          [0.246, canopyY + height * 0.32, 0.62],
        ],
      ].map((row) => row.map(reflect));
      mesh.grid(screen, level === 2 || level === 4 ? p.visor : p.darkGlass, fore);
      mesh.grid(
        screen.map((row) => row.map((point) => add(point, [0, 0, -0.006]))),
        p.darkGlass,
        aft,
      );
      mesh.pipe(screen.at(-1), 0.01, level === 1 ? p.trim : p.hull);
      mesh.pipe(
        screen.map((row) => row[2]),
        0.012,
        p.trim,
      );
      bolt(mesh, screen[1][2], [s, 0, 0]);

      // Matching fairing extensions flow over the mirror pods. Their tips
      // remain visible above the intakes from the low chase camera.
      const tipX = 0.482 + 0.06 * level;
      const wingY = 0.845 + 0.024 * level;
      const cap = [
        [0.287, 0.835, 0.682],
        [0.431, 0.851, 0.664],
        [tipX, wingY, 0.714],
        [tipX - 0.013, wingY - 0.009, 0.78],
        [0.319, 0.831, 0.807],
      ].map(reflect);
      mesh.extrude(cap, [0, 0.018, 0], level === 2 ? p.enamel : level === 4 ? alloy : p.hull, p.team);
      mesh.tube(
        reflect([0.432, 0.859, 0.662]),
        reflect([tipX, wingY + 0.007, 0.71]),
        0.008,
        level === 1 ? p.team : level === 5 ? amber : ice,
        5,
      );
      if (level >= 4) {
        const height = level === 4 ? 0.071 : 0.144;
        const tip = [
          [tipX - 0.176, wingY - 0.031, 0.703],
          [tipX, wingY - 0.004, 0.709],
          [tipX - 0.052, wingY + height, 0.686],
          [tipX - 0.112, wingY + height - 0.017, 0.68],
        ].map(reflect);
        mesh.extrude(tip, [0, 0, 0.049], level === 4 ? alloy : p.team, p.hull);
        mesh.tube(tip[2], tip[3], 0.009, level === 4 ? ice : amber, 6);
      } else if (level === 3) {
        mesh.extrude(
          [
            [0.474, 0.813, 0.737],
            [tipX, 0.837, 0.731],
            [tipX - 0.024, 0.828, 0.794],
            [0.429, 0.808, 0.791],
          ].map(reflect),
          [0, 0.017, 0],
          p.team,
          p.trim,
        );
        mesh.tube(
          reflect([tipX - 0.025, 0.849, 0.755]),
          reflect([tipX - 0.025, wingY, 0.755]),
          0.014,
          alloy,
          6,
        );
      }
    }
  }

  function spoiler(mesh, mount, level) {
    if (level >= 6) return kitFor(level).spoiler(mesh, mount, variant(level));
    const z = mount.rail[0][0];
    const span = [0, 0.453, 0.609, 0.692, 0.768, 0.755][level];
    const y = [0, 0.661, 0.784, 0.891, 0.773, 0.964][level];
    const x = mount.pump.length === 2 ? 0.424 : 0.398;
    const post = level === 1 ? 0.329 : 0.441;
    for (const sign of sides) {
      const local = ([x, h, dz]) => [sign * x, h, z + dz];
      const side = [sign, 0, 0];
      // Reinforced base straddles the stock pods, outboard of the bottle rack.
      mesh.extrude(
        [
          [x - 0.043, 0.288, 0.059],
          [x + 0.033, 0.288, 0.068],
          [x + 0.047, 0.288, 0.223],
          [x - 0.036, 0.288, 0.203],
        ].map(local),
        [0, 0.079, 0],
        p.graphite,
        p.hull,
      );
      const brace = [
        [x, 0.339, 0.066],
        [post, y - 0.019, -0.125],
        [post, y, 0.011],
        [x, 0.356, 0.192],
      ].map(local);
      mesh.extrude(brace, mul(side, 0.031), p.trim, p.team);
      hose(
        mesh,
        [
          [x + 0.016, 0.34, 0.225],
          [x + 0.025, 0.445, 0.161],
          [post + 0.032, y - 0.018, -0.072],
        ].map(local),
        0.016,
        p.metal,
      );
      for (const endpoint of [brace[0], brace[1]]) bolt(mesh, add(endpoint, mul(side, 0.035)), side);

      if (level === 4) {
        // Two independent swept wings leave a clear V in the centre. The
        // surface changes dihedral at the strut and curls up into the tips.
        const swept = [
          [0.059, 0.018, 0.115, 0.122],
          [0.237, -0.019, 0.088, 0.178],
          [0.461, 0, 0.043, 0.206],
          [0.647, 0.074, -0.039, 0.247],
          [span, 0.19, -0.237, 0.161],
        ].map(([w, rise, front, chord]) =>
          [
            [w, y + rise - 0.035, front - chord],
            [w, y + rise + 0.01, front - chord],
            [w, y + rise + 0.027, front - 0.46 * chord],
            [w, y + rise + 0.011, front],
            [w, y + rise - 0.034, front],
          ].map(local),
        );
        for (const [a, b, color, normal] of [
          [0, 1, p.trim, aft],
          [1, 2, p.team, up],
          [2, 3, p.hull, up],
          [3, 4, alloy, fore],
          [4, 0, p.carbon, down],
        ])
          mesh.grid(
            swept.map((row) => [row[a], row[b]]),
            color,
            normal,
          );
        mesh.face(swept[0], p.hull, mul(side, -1));
        mesh.face(swept.at(-1), p.team, side);
        mesh.pipe(
          swept.map((row) => mix(row[0], row[1], 0.54)),
          0.01,
          p.blue,
        );
        mesh.pipe(
          swept.map((row) => row[3]),
          0.009,
          p.metal,
        );
        mesh.grid(
          swept
            .slice(1)
            .map((row) => [
              add(mix(row[1], row[2], 0.54), [0, 0.004, 0]),
              add(mix(row[1], row[2], 0.74), [0, 0.004, 0]),
            ]),
          p.enamel,
          up,
        );
        mesh.tube(local([post, 0.582, -0.037]), swept[3][0], 0.021, alloy, 8, 0.014);
        mesh.tube(local([0, y - 0.093, 0.079]), swept[1][4], 0.022, p.trim, 8);
        continue;
      }

      const blade = (altitude, setback, halfWidth, chord, paint) => {
        const strips = [0, 0.28, 0.77, 1].map((t, i) => {
          const dz = setback + [0.051, 0.043, -0.011, -0.027][i];
          const top = altitude + [0, 0.003, 0.005, level === 3 ? 0.061 : 0.019][i];
          const width = t * halfWidth;
          return [
            [width, top - 0.041, dz - chord],
            [width, top + 0.011, dz - chord],
            [width, top + 0.027, dz - chord * 0.57],
            [width, top + 0.016, dz],
            [width, top - 0.018, dz],
          ].map(local);
        });
        for (const [j, k, color, hint] of [
          [0, 1, p.carbon, aft],
          [1, 2, paint, up],
          [2, 3, p.hull, up],
          [3, 4, p.team, fore],
          [4, 0, p.rubber, down],
        ]) {
          mesh.grid(
            strips.map((row) => [row[j], row[k]]),
            color,
            hint,
          );
        }
        mesh.face(strips.at(-1), p.hull, side);
        return strips;
      };
      const main = blade(y, 0.031, span, 0.197, level === 1 ? p.team : level === 5 ? gold : p.enamel);
      const light = main.slice(0, 3).map((row) => add(mix(row[0], row[1], 0.61), [0, 0, -0.006]));
      mesh.pipe(light, 0.008, p.red, 6);
      // The centre mark is split across the left and right blade skins.
      const mark = (x, t) => {
        const segment = mix(mix(main[0][1], main[1][1], x), mix(main[0][2], main[1][2], x), t);
        return add(segment, [0, 0.003, 0]);
      };
      mesh.face(
        [mark(0, 0.07), mark(0.74, 0.41), mark(0.79, 0.84), mark(0, 0.52)],
        level === 1 ? p.enamel : p.hull,
        up,
      );
      for (const t of [0.72, 0.79]) {
        const rim = (q, u) =>
          add(mix(mix(main[1][1], main[2][1], q), mix(main[1][2], main[2][2], q), u), [0, 0.003, 0]);
        mesh.face(
          [rim(t, 0), rim(t + 0.04, 0), rim(t + 0.15, 1), rim(t + 0.11, 1)],
          level === 1 ? p.hull : p.team,
          up,
        );
      }

      if (level >= 2) {
        const depth = level === 2 ? 0.071 : level === 5 ? 0.268 : 0.153;
        const plate = [
          [span, y - depth, -0.184],
          [span, y + 0.073, -0.232],
          [span, y + 0.094, -0.12],
          [span, y + 0.058, 0.036],
          [span, y - depth, 0.071],
        ].map(local);
        mesh.extrude(plate, mul(side, 0.02), p.team, p.hull);
        mesh.face(
          [
            [span + 0.023, y - depth * 0.81, -0.137],
            [span + 0.023, y + 0.041, -0.211],
            [span + 0.023, y + 0.062, -0.107],
            [span + 0.023, y - depth * 0.57, 0.025],
          ].map(local),
          p.hull,
          side,
        );
        bolt(mesh, local([span + 0.024, y + 0.032, -0.146]), side);
        bolt(mesh, local([span + 0.024, y + 0.013, -0.01]), side);
      }
      if (level === 3 || level === 5) {
        const secondary = blade(y - 0.138, 0.071, span, 0.164, p.team);
        mesh.pipe(
          secondary.slice(2).map((row) => row[1]),
          0.009,
          p.blue,
          5,
        );
        mesh.tube(
          local([0.221, y - 0.124, -0.022]),
          local([0.21, y - 0.017, -0.057]),
          0.017,
          p.graphite,
          6,
          0.013,
        );
        if (level === 5) {
          const lower = blade(y - 0.253, 0.069, span, 0.188, p.enamel);
          mesh.pipe(
            lower.map((row) => row[1]),
            0.009,
            amber,
            5,
          );
          mesh.tube(
            local([0.218, y - 0.249, -0.042]),
            local([0.222, y - 0.153, -0.012]),
            0.017,
            p.trim,
            6,
          );
          for (let i = 0; i < 3; i++) {
            const h = y - 0.117 * i;
            mesh.tube(
              local([span + 0.023, h + 0.026, -0.143]),
              local([span + 0.023, h - 0.032, -0.032]),
              0.013,
              gold,
              6,
            );
          }
        }
      }
    }
  }

  // Project cut vinyl onto the actual hull triangles. Only eligible exterior
  // panels are retained. The vents, glass, running lights and seat crest stay
  // clear of the film, even on the slalom hull's wider shoulders.
  const surfaces = new Map();
  function paintSurfaces(vehicle) {
    if (surfaces.has(vehicle)) return surfaces.get(vehicle);
    const { vertices: data, indices } = buildHull(vehicle).finish();
    const panels = [];
    for (let i = 0; i < indices.length; i += 3) {
      const first = indices[i] * 10;
      const material = data[first + 9];
      if (material !== 2 && material !== 3) continue;
      const points = [0, 1, 2].map((j) => {
        const k = indices[i + j] * 10;
        return [data[k], data[k + 1], data[k + 2]];
      });
      const center = mul(points.reduce(add), 1 / 3);
      const x = Math.abs(center[0]),
        [, y, z] = center;
      const normal = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
      const s = Math.sign(center[0]);
      const lateral = s * normal[0];
      if (normal[1] < -0.25 || lateral < -0.29) continue;
      const hood =
        material === 2 &&
        z > 0.655 &&
        y > 0.48 &&
        x < 0.466 &&
        (z > 1.075 || x > 0.218) &&
        (x < 0.254 || y < 0.76);
      const skirt = material === 2 && x > 0.48 && y > 0.19 && y < 0.45 && z < 1.27 && lateral > 0.45;
      const pod = material === 2 && x > 0.252 && x < 0.48 && y > 0.27 && z < -0.96 && normal[1] > 0.2;
      const pad =
        material === 3 &&
        x > 0.106 &&
        x < 0.231 &&
        z > -1.25 &&
        z < -0.731 &&
        y > 0.58 &&
        normal[1] > 0.5;
      if (!(hood || skirt || pod || pad)) continue;
      const zone = hood ? "hood" : skirt ? "skirt" : pod ? "pod" : "pad";
      const lift = skirt ? [s * 0.017, 0.004, 0] : [s * 0.004, 0.011, 0.002];
      const corners = points.map((position) => {
        const v = skirt ? position[1] : Math.abs(position[0]);
        return [...add(position, lift), position[2], v];
      });
      panels.push({ corners, normal, zone });
    }
    surfaces.set(vehicle, panels);
    return panels;
  }

  // Clip the 3D surface polygon with half-planes in its two decal coordinates.
  // Interpolation keeps the edges on the underlying panel in every view.
  function clip(poly, distance) {
    const next = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      const da = distance(a),
        db = distance(b);
      if (da >= 0) next.push(a);
      if (da * db < 0) {
        const t = da / (da - db);
        next.push(a.map((value, k) => value + (b[k] - value) * t));
      }
    }
    return next;
  }

  function band(poly, position, min, max) {
    return clip(
      clip(poly, (v) => position(v) - min),
      (v) => max - position(v),
    );
  }

  function vinyl(mesh, vehicle, level) {
    for (const { corners, normal, zone } of paintSurfaces(vehicle)) {
      const hood = zone === "hood",
        skirt = zone === "skirt";
      const pad = zone === "pad";
      const v = (point) => point[4];
      const u = (point) => point[3] + (skirt ? 0.68 : -0.28) * v(point);
      const draw = (poly, color) => {
        if (poly.length < 3) return;
        // A cut grazing a triangle corner can leave a zero-area polygon.
        const vertices = poly.map((point) => point.slice(0, 3));
        for (let i = 2; i < vertices.length; i++) {
          const a = vertices[0],
            b = vertices[i - 1],
            c = vertices[i];
          if (Math.abs(dot(normal, cross(sub(b, a), sub(c, a)))) > 1e-8) {
            mesh.face([a, b, c], color, normal);
          }
        }
      };
      const a = hood ? 0.112 : skirt ? 0.199 : pad ? 0.102 : 0.278;
      const b = hood ? 0.334 : skirt ? 0.435 : pad ? 0.189 : 0.449;
      const sheet = band(corners, v, a, b);
      if (sheet.length < 3) continue;

      if (level >= 6) {
        kitFor(level).vinyl({ sheet, draw, u, v, a, b, pad, skirt }, variant(level));
      } else if (level === 5) {
        // A broad prism band cuts diagonally across the fairing. Crosswise
        // bands on the seat follow each rib when the saddle is reshaped.
        const spectrum = [p.hull, violet, cobalt, cyan, teal, gold, pink, p.hull];
        const sweep = (point) => {
          if (pad) return (point[3] + 1.252) / 0.536;
          const t = (v(point) - a) / (b - a);
          return t + (skirt ? 0.102 * point[3] : 0.027 * point[3]);
        };
        for (let i = 0; i < spectrum.length; i++) {
          draw(band(sheet, sweep, i / 8, (i + 1) / 8), spectrum[i]);
        }
      } else if (level === 1 && !skirt) {
        const w = b - a;
        draw(band(sheet, v, a, a + 0.17 * w), p.enamel);
        draw(band(sheet, v, a + 0.17 * w, a + 0.61 * w), p.rubber);
        draw(band(sheet, v, a + 0.61 * w, a + 0.73 * w), p.enamel);
        draw(band(sheet, v, a + 0.83 * w, b), p.hull);
      } else if (level === 3) {
        const pitch = pad ? 0.043 : skirt ? 0.073 : 0.064;
        const cells = sheet.map(u);
        const first = Math.floor(Math.min(...cells) / pitch);
        const last = Math.floor(Math.max(...cells) / pitch);
        for (let j = first; j <= last; j++) {
          const strip = band(sheet, u, j * pitch, (j + 1) * pitch);
          for (let k = 0; k < 2; k++) {
            const color = (k + j) % 2 ? p.hull : gold;
            draw(band(strip, v, a + k * pitch, a + (k + 1) * pitch), color);
          }
        }
        draw(band(sheet, v, a + 2.08 * pitch, a + 2.27 * pitch), gold);
      } else {
        const pitch = level === 1 ? 0.611 : level === 4 ? (pad ? 0.139 : 0.339) : pad ? 0.227 : 0.464;
        // Break each slash into two halves at its apex so the change in
        // direction reads as a sharp lightning bolt on the curved surfaces.
        const middle = (a + b) * 0.5;
        for (const half of [-1, 1]) {
          const field = clip(sheet, (point) => half * (v(point) - middle));
          if (field.length < 3) continue;
          const diagonal = (point) =>
            point[3] -
            (v(point) - middle) *
              (level === 1 ? 0.93 : level === 4 ? -half * 1.13 : 0.83 + half * 1.06);
          const range = field.map(diagonal);
          const lo = Math.floor(Math.min(...range) / pitch);
          const hi = Math.floor(Math.max(...range) / pitch);
          for (let i = lo; i <= hi; i++) {
            const mark = (start, end, color) =>
              draw(band(field, diagonal, (i + start) * pitch, (i + end) * pitch), color);
            if (level === 4) {
              mark(0, 0.29, p.hull);
              mark(0.29, 0.44, p.enamel);
              mark(0.44, 0.55, p.hull);
              mark(0.55, 0.77, teal);
              mark(0.77, 0.85, p.hull);
            } else if (level === 1) {
              mark(0.01, 0.11, p.enamel);
              mark(0.11, 0.38, p.hull);
              mark(0.38, 0.44, p.enamel);
              mark(0.51, 0.59, p.hull);
            } else {
              mark(0, 0.13, pink);
              mark(0.13, 0.29, p.hull);
              mark(0.29, 0.57, cyan);
              mark(0.57, 0.61, p.enamel);
              mark(0.61, 0.8, p.hull);
              mark(0.8, 0.89, pink);
              mark(0.89, 1, p.hull);
            }
          }
        }
      }
    }
  }

  function neon(mesh, mount, level) {
    if (level >= 6) return kitFor(level).neon(mesh, mount, variant(level));
    const light = neonColors[level];
    for (const s of sides) {
      const line = mount.rail.map(([z, w, y]) => [s * (w + 0.008), y + 0.004, z]);
      const [z, , y] = mount.rail[0];
      const rear = [[s * 0.208, y, z - 0.047], [s * 0.398, y, z - 0.043], line[0]];
      const bow = mount.rail.at(-1);
      const path = [...rear.slice(0, 2), ...line, [0, bow[2] + 0.004, bow[0] + 0.016]];
      hose(mesh, path, 0.016, light, 8);
      // The short companion strip climbs the stern and remains visible over
      // the wake, even when the lower rail rolls below the waterline.
      const tail = mount.rail
        .slice(0, 4)
        .map(([z, w, y], i) => [
          s * (w - [0.04, 0.058, 0.07, 0.065][i]),
          y + [0.076, 0.125, 0.171, 0.196][i],
          z,
        ]);
      hose(mesh, tail, 0.013, light, 7);
      const returnLine = [add(tail[0], [-s * 0.079, -0.009, -0.019]), tail[0]];
      mesh.tube(...returnLine, 0.013, light, 7);
    }
  }

  // The dry exhausts are high on the transom, separate from the water-jet
  // outlets. Each replaceable tip has a flared case, lip and recessed core.
  function exhaust(mesh, mount, level) {
    if (level >= 6) return kitFor(level).exhaust(mesh, mount, variant(level));
    const stern = mount.rail[0][0];
    const x = mount.pump.length === 2 ? 0.472 : 0.489;
    for (const sign of sides) {
      const local = ([dx, y, depth]) => [sign * (x + dx), y, stern - depth];
      const bracket = [
        [-0.133, 0.263, -0.094],
        [-0.103, 0.399, -0.094],
        [0.076, 0.399, -0.094],
        [0.119, 0.351, -0.094],
        [0.104, 0.247, -0.094],
        [0.036, 0.227, -0.094],
        [-0.088, 0.227, -0.094],
      ].map(local);
      mesh.extrude(bracket, [0, 0, -0.139], p.graphite, p.hull);
      for (const dx of [-0.092, 0.084]) {
        bolt(mesh, local([dx, 0.26, 0.048]), aft, 0.011);
      }
      // Narrow louvres on the outer heat shields point astern.
      for (let i = 0; i < 3; i++) {
        const cut = (y, z) => local([0.107 + (y - 0.247) * 0.144, y, z - 0.085 + i * 0.039]);
        mesh.face([cut(0.269, 0), cut(0.269, 0.025), cut(0.337, 0.047), cut(0.337, 0.022)], p.inset, [
          sign,
          0,
          0,
        ]);
        mesh.face([cut(0.269, 0.025), cut(0.269, 0.031), cut(0.337, 0.053), cut(0.337, 0.047)], alloy, [
          sign,
          0,
          0,
        ]);
      }

      // The order of rings defines the section along the pipe. A negative
      // step at the end returns inside the lip to form the dark bore.
      const tip = (offset, y, reach, width, height, count, profile, finish, rake = 0) => {
        let last;
        for (const [j, [length, size]] of profile.entries()) {
          const ring = Array.from({ length: count }, (_, i) => {
            const a = (i * tau) / count;
            const lift = -Math.sin(a);
            return local([
              offset + sign * Math.cos(a) * width * size,
              y + height * size * lift + 0.022 * length,
              0.03 + (reach - 0.03) * length + rake * lift,
            ]);
          });
          if (last) mesh.grid([last, ring], finish[j - 1], null, true);
          last = ring;
        }
        mesh.face(last, p.inset, aft);
      };
      const flare = [
        [0, 0.76],
        [0.53, 1],
        [0.72, 0.97],
        [0.94, 0.97],
        [1, 0.926],
        [1, 0.71],
        [0.62, 0.65],
      ];
      if (level === 1) {
        tip(0, 0.307, 0.163, 0.085, 0.079, 14, flare, [
          alloy,
          p.rubber,
          p.metal,
          p.bright,
          alloy,
          p.trim,
        ]);
        mesh.tube(local([0, 0.323, 0.119]), local([0, 0.323, 0.13]), 0.085, p.bright, 12, 0.085, false);
      } else if (level === 2) {
        tip(
          0,
          0.304,
          0.191,
          0.118,
          0.059,
          16,
          flare,
          [p.trim, p.team, p.hull, p.metal, p.bright, p.rubber],
          0.018,
        );
        mesh.tube(local([0, 0.279, 0.173]), local([0, 0.369, 0.202]), 0.009, p.metal, 6);
      } else if (level === 3) {
        for (const s of sides) {
          tip(
            0.055 * s,
            0.308 + 0.016 * s,
            0.197 + 0.024 * s,
            0.055,
            0.055,
            10,
            flare,
            [p.hull, copper, p.metal, p.bright, gold, p.trim],
            0.008,
          );
        }
      } else if (level === 4) {
        const titanium = [
          [0, 0.87],
          [0.31, 1],
          [0.42, 0.98],
          [0.57, 0.984],
          [0.68, 0.993],
          [0.78, 0.996],
          [0.91, 1],
          [1, 0.96],
          [1, 0.817],
          [0.52, 0.766],
        ];
        tip(
          0,
          0.31,
          0.217,
          0.111,
          0.098,
          12,
          titanium,
          [p.trim, p.metal, gold, copper, violet, cobalt, cyan, p.bright, p.carbon],
          0.015,
        );
        for (const dir of sides) {
          mesh.tube(
            local([0.097 * dir, 0.263, 0.036]),
            local([0.112 * dir, 0.266, 0.131]),
            0.012,
            alloy,
            6,
          );
        }
      } else {
        const stack = [
          [0, 0.91],
          [0.67, 1],
          [0.871, 1],
          [1, 0.89],
          [1, 0.74],
          [0.51, 0.7],
        ];
        for (const [dx, y, z] of [
          [-0.055, 0.274, 0.197],
          [0.055, 0.274, 0.197],
          [0, 0.366, 0.233],
        ]) {
          tip(dx, y, z, 0.052, 0.052, 8, stack, [p.carbon, alloy, p.bright, dx ? cyan : gold, p.trim]);
        }
      }
    }
  }

  // The trimaran has a second pair of running surfaces outside the main
  // hull. Steering fins bolt onto the outer chines of those two floats.
  function trimaranRails(mount, model) {
    const center = [0.865, 0.885, 0.839][model];
    const edge = [0.063, 0.103, 0.106, 0.091, 0.085, 0.09, 0.08, 0.063, 0.033];
    const rise = [0, 0.063, 0.039, 0.019, 0.013, 0.017, 0.03, 0.044, 0.038];
    return {
      rail: mount.rail.map(([z, w, y], i) =>
        i < edge.length ? [z, center + edge[i], y + rise[i]] : [z, w, y],
      ),
    };
  }

  // A transom number board sits above the jet instead of painting through
  // tubes and the tow ring. Its UVs are baked before the family reshaping
  // pass so lettering stays centered even on the longest hulls.
  function numberBoard(mesh, mount) {
    const stern = mount.rail[0][0];
    const point = (x, h, d = 0) => [x, 0.369 + h, stern - 0.105 + 0.16 * h - d];
    function outline(w, h, d) {
      const r = 0.024;
      return [
        [-w + r, -h],
        [w - r, -h],
        [w, -h + r],
        [w, h - r],
        [w - r, h],
        [-w + r, h],
        [-w, h - r],
        [-w, -h + r],
      ].map(([x, y]) => point(x, y, d));
    }
    for (const s of sides) {
      mesh.tube([s * 0.214, 0.25, stern + 0.067], point(s * 0.214, -0.054, -0.031), 0.022, p.metal, 8);
      mesh.tube(
        [s * 0.198, 0.293, stern + 0.088],
        point(s * 0.214, 0.049, -0.031),
        0.018,
        p.graphite,
        8,
      );
    }
    mesh.extrude(outline(0.337, 0.127, -0.043), [0, 0, -0.041], p.graphite, p.rubber);
    mesh.extrude(outline(0.327, 0.117, 0), [0, 0, -0.004], p.bright, p.rubber);
    const first = mesh.vertices.length;
    mesh.face(outline(0.321, 0.111, 0.005), [0, 0, 0, 16], aft);
    for (let i = first; i < mesh.vertices.length; i += 10) {
      mesh.vertices[i + 6] = 0.75 - mesh.vertices[i] * 0.759;
      mesh.vertices[i + 7] = 0.75 - (mesh.vertices[i + 1] - 0.369) * 2.19;
    }
    for (const s of sides) {
      for (const row of [-1, 1]) {
        const h = row * 0.078,
          x = s * 0.297;
        mesh.tube(point(x, h, 0.006), point(x, h, 0.011), 0.009, p.metal, 6);
      }
      mesh.tube(point(s * 0.108, -0.119, 0.002), point(s * 0.23, -0.119, 0.002), 0.004, p.red, 6);
    }
  }

  // A stock selection has no extra draw call. Treat unknown saved tiers as
  // stock so that restoring an obsolete profile cannot emit broken geometry.
  race.createExtras = function createExtras(
    vehicle = 0,
    tuning = {},
    modelId = vehicle,
    board = false,
  ) {
    const model = Number.isInteger(vehicle) && mounts[vehicle] ? vehicle : 0;
    const mount = mounts[model];
    const mesh = new Mesh();
    const trimaran = (modelId >= 21 && modelId <= 23) || modelId === 38 || modelId === 39;
    const rail = trimaran ? trimaranRails(mount, model).rail : mount.rail;
    const base = { ...mount, stern: mount.rail[0][0], outerRail: rail };
    const fit = (slot, original) => {
      const level = tuning?.[slot];
      const build = auxiliary?.[slot];
      if (!Number.isInteger(level) || level <= 0) return;
      if (build && level <= 28) build(mesh, base, level, modelId);
      else if (!build && original && level <= 13) original(mesh, mount, level);
    };
    fit("engine", engine);
    fit("pump", pump);
    fit("handling", (batch, _, level) => handling(batch, { rail }, level));
    fit("boost", boost);
    fit("nose", nose);
    fit("spoiler", spoiler);
    fit("vinyl", (batch, _, level) => vinyl(batch, model, level));
    fit("neon", neon);
    fit("exhaust", exhaust);
    fit("turbo");
    fit("cooling");
    fit("brakes");
    if (board) numberBoard(mesh, mount);
    return mesh.finish();
  };
  race.fittings = (id, tuning, board) => {
    const mesh = race.createExtras(id % 3, tuning, id, board);
    return id > 2 && mesh.indices.length ? race.familyShape(id, mesh) : mesh;
  };
})();
