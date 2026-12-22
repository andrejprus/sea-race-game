(() => {
  "use strict";
  const game = globalThis.SeaRace;
  const { Mesh, patrol, palette: p } = game.craftTools;
  const { transform, multiply, clamp } = game.math;
  const sides = [-1, 1];
  const rgb = (hex, m = 2) => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, m];
  const trims = [
    p.enamel,
    rgb(0xf8c34a),
    rgb(0x54a9ed),
    p.blue,
    rgb(0xc9f0ff),
    p.bright,
    rgb(0xff9d3e),
    rgb(0x71ffd6),
    rgb(0xfe435b),
    rgb(0xffbc41),
  ];
  const rail = [
    [-0.159, 0.158],
    [-0.151, 0.214],
    [-0.123, 0.253],
    [-0.09, 0.282],
    [-0.058, 0.294],
    [-0.014, 0.301],
    [0.042, 0.294],
    [0.081, 0.278],
    [0.108, 0.254],
    [0.131, 0.222],
    [0.153, 0.201],
  ];
  function crest(m, x, width, paint, lift = 0) {
    const row = (w) =>
      rail.map(([z, y], i) => {
        const a = i / 10;
        return [
          x + w * width * (0.69 + 0.31 * Math.sin(Math.PI * a)),
          y - 0.74 * x * x + lift * Math.sin(Math.PI * a),
          z * (1 - 2 * x * x),
        ];
      });
    m.grid([row(-1), row(1)], paint, [0, 1, 0]);
    if (lift > 0.005) {
      for (const k of sides)
        m.grid([row(k), row(k).map(([x, y, z]) => [x, y - 0.008 - lift, z])], p.trim, [k, 0, 0]);
    }
  }

  // Landmark rows from chin to forehead. Centerline nose, cheekbones and
  // recessed orbits contour the photograph on a real, fully closed head.
  function complexion(m, rows, angles) {
    const yMap = [
      0.954, 0.916, 0.876, 0.832, 0.783, 0.727, 0.674, 0.654, 0.627, 0.598, 0.522, 0.435, 0.346, 0.257,
      0.16, 0.07,
    ];
    const start = m.vertices.length;
    const shaped = rows.map((row) =>
      row.map(([x, y, z], i) => {
        if (Math.cos(angles[i]) < 0) return [x, y, z];
        const eye = Math.exp(-((y - 0.123) ** 2) / 0.00014 - (Math.abs(x) - 0.046) ** 2 / 0.00044);
        const mouth = Math.exp(-((y - 0.047) ** 2) / 0.000068 - (x * x) / 0.00115);
        return [x, y, z - 0.0038 * eye + 0.0041 * mouth];
      }),
    );
    m.grid(shaped, [0, 0, 0, 17], null, true);
    for (let i = 0; i < rows.length; i++) {
      rows[i].forEach(([x], j) => {
        const k = start + (i * angles.length + j) * 10;
        m.vertices[k + 6] = clamp(0.505 + x * 3.13, 0.185, 0.815);
        m.vertices[k + 7] = yMap[i];
        m.vertices[k + 8] =
          clamp((Math.cos(angles[j]) - 0.05) * 2.9, 0, 1) * clamp((0.102 - Math.abs(x)) / 0.018, 0, 1);
      });
    }
  }

  function fairing(m, style) {
    const accent = trims[style];
    const carbon = p.carbon;
    if (style === 0 || style === 5) crest(m, 0, style ? 0.019 : 0.011, accent);
    if (style === 3 || style === 8 || style === 9) crest(m, 0, 0.022, carbon, 0.009);
    if (style === 1 || style === 6) {
      // A sculpted sun peak, hollow underneath with a rubber lip.
      const peak = style === 1 ? 0.259 : 0.219;
      const panel = [0, 0.48, 1].map((t) =>
        Array.from({ length: 17 }, (_, j) => {
          const u = (j - 8) / 8;
          return [
            u * (0.128 + 0.018 * t),
            0.222 + 0.018 * t - 0.029 * u * u,
            0.068 + t * (peak - 0.068) - 0.091 * t * u * u,
          ];
        }),
      );
      m.grid(panel, p.team, [0, 1, 0]);
      const edge = panel.at(-1);
      m.grid([edge, edge.map(([x, y, z]) => [x, y - 0.009, z])], carbon, [0, 0, 1]);
      m.pipe(edge, 0.0035, accent, 5);
    }
    for (const s of sides) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      function cap(at, end, y, z, r, paint, n = 12) {
        m.tube([s * at, y, z], [s * end, y, z], r, paint, n);
      }
      const offset = [0.039, 0.061, 0.019, 0.053, 0.045, 0.026, 0.072, 0.036, 0.068, 0.041][style];
      crest(m, s * offset, 0.0045 + (style % 4) * 0.002, accent, style === 8 ? 0.022 : 0);
      if (style === 0 || style === 5) {
        const r = style === 0 ? 0.025 : 0.036;
        cap(0.118, 0.14, 0.121, -0.031, r + 0.004, carbon);
        cap(0.14, 0.145, 0.121, -0.031, r, accent);
        cap(0.145, 0.147, 0.121, -0.031, r * 0.65, p.team);
        if (style === 5) {
          m.extrude(
            [
              [0.11, 0.16, -0.073],
              [0.104, 0.198, -0.104],
              [0.091, 0.23, -0.098],
              [0.112, 0.221, -0.067],
            ].map(mirror),
            [s * 0.009, 0, 0],
            p.bright,
            p.trim,
          );
        }
      } else if (style === 2 || style === 6 || style === 9) {
        // Tapered rear stabilizers, angled outward on the Comet.
        const end = style === 2 ? -0.245 : style === 6 ? -0.211 : -0.237;
        const x = style === 9 ? 0.14 : 0.067;
        const edge = [
          [0.12, 0.148, -0.032],
          [0.122, 0.202, -0.041],
          [0.103, 0.249, -0.081],
          [x, 0.22, end],
          [x * 0.86, 0.188, end + 0.017],
        ].map(mirror);
        m.extrude(edge, [s * 0.011, 0.003, 0], style === 2 ? p.team : accent, carbon);
        m.tube(
          mirror([0.119, 0.235, -0.081]),
          mirror([x + 0.01, 0.215, end + 0.018]),
          0.005,
          style === 6 ? p.rubber : p.blue,
          6,
        );
        if (style === 9) crest(m, s * 0.064, 0.014, accent, 0.014);
      } else if (style === 4 || style === 7) {
        const soft = style === 4;
        const layers = soft ? [p.suit, p.graphite, p.chalk, p.team] : [p.trim, p.hull, accent, p.trim];
        layers.forEach((c, i) =>
          cap(
            0.11 + i * 0.012,
            0.127 + i * 0.012,
            soft ? 0.092 : 0.119,
            -0.012,
            (soft ? 0.064 : 0.055) - i * (soft ? 0.005 : 0.011),
            c,
            soft ? 12 : 24,
          ),
        );
        if (soft) m.blob(mirror([0.104, 0.057, -0.016]), [0.024, 0.049, 0.061], p.chalk);
        else m.blob(mirror([0.161, 0.119, -0.012]), [0.007, 0.014, 0.014], p.blue);
      } else {
        const fin = style === 8;
        const back = fin ? -0.161 : -0.113;
        m.extrude(
          [
            [0.131, 0.121, 0.011],
            [0.14, 0.203, 0.01],
            [0.125, 0.222, back],
            [0.109, 0.141, -0.093],
          ].map(mirror),
          [0.012 * s, 0, 0],
          carbon,
          p.hull,
        );
        for (let i = 0; i < (fin ? 3 : 5); i++) {
          const z = -0.009 - i * 0.021;
          m.pipe(
            [
              [0.15, 0.161, z],
              [0.149, 0.194, z - 0.002],
              [0.142, 0.211, z - 0.017],
            ].map(mirror),
            fin ? 0.006 : 0.003,
            accent,
            5,
          );
        }
        if (fin)
          m.tube(
            mirror([0.135, 0.19, -0.045]),
            mirror([0.118, 0.257, -0.144]),
            0.017,
            p.team,
            6,
            0.007,
          );
      }
      cap(0.119, 0.147, 0.151, 0.02, 0.025, p.trim);
      cap(0.147, 0.152, 0.151, 0.02, 0.019, accent);
      cap(0.152, 0.155, 0.151, 0.02, 0.01, carbon, 8);
      cap(0.155, 0.1565, 0.151, 0.02, 0.006, p.metal, 6);
    }
    // Rear lens receives the practical accent of the selected design.
    m.tube([-0.046, 0.114, -0.16], [0.046, 0.114, -0.16], 0.008, carbon, 6);
    m.tube([-0.038, 0.114, -0.166], [0.038, 0.114, -0.166], 0.004, accent, 6);
  }

  function hardware(m, level, style) {
    if (level < 1) return;
    for (const s of sides) {
      const at = (x, y, z) => [x * s, y, z];
      m.tube(at(0.105, 0.108, -0.056), at(0.16, 0.108, -0.056), 0.033, p.rubber, 10);
      m.tube(at(0.159, 0.108, -0.056), at(0.169, 0.108, -0.056), 0.028, p.metal, 10);
      m.tube(at(0.169, 0.108, -0.056), at(0.173, 0.108, -0.056), 0.024, p.carbon, 10);
      for (let j = -1; j < 2; j++)
        m.tube(
          at(0.174, 0.108 + j * 0.008, -0.067),
          at(0.174, 0.108 + j * 0.008, -0.045),
          0.002,
          p.blue,
          5,
        );
      if (s > 0) {
        m.pipe(
          [
            at(0.161, 0.092, -0.041),
            at(0.168, 0.065, 0.037),
            at(0.119, 0.043, 0.115),
            at(0.073, 0.043, 0.144),
          ],
          0.004,
          p.rubber,
          7,
        );
        m.blob(at(0.069, 0.043, 0.146), [0.018, 0.008, 0.009], p.graphite);
      } else {
        m.pipe(
          [at(0.158, 0.123, -0.071), at(0.159, 0.158, -0.109), at(0.152, 0.263, -0.149)],
          0.004,
          p.rubber,
          7,
        );
        m.blob(at(0.152, 0.261, -0.149), [0.005, 0.009, 0.005], p.blue);
      }
    }
    if (level < 2) return;
    for (const s of sides) {
      const x = 0.074 * s;
      m.tube([x, 0.196, -0.115], [x, 0.26, -0.168], 0.01, p.carbon, 6);
      m.tube([x, 0.248, -0.174], [x, 0.252, -0.211], 0.006, p.blue, 6);
    }
    m.extrude(
      [
        [-0.141, 0.249, -0.183],
        [-0.081, 0.255, -0.137],
        [0.081, 0.255, -0.137],
        [0.141, 0.249, -0.183],
        [0.12, 0.26, -0.199],
        [-0.12, 0.26, -0.199],
      ],
      [0, 0.008, 0],
      p.team,
      p.trim,
    );
    m.tube([-0.116, 0.263, -0.2], [0.116, 0.263, -0.2], 0.004, trims[style], 6);
    if (level < 3) return;
    m.tube([0, 0.288, 0.014], [0, 0.326, 0.014], 0.019, p.metal, 10);
    m.extrude(
      [
        [-0.038, 0.319, -0.013],
        [0.038, 0.319, -0.013],
        [0.038, 0.37, -0.013],
        [-0.038, 0.37, -0.013],
      ],
      [0, 0, 0.042],
      p.carbon,
      p.trim,
    );
    m.tube([0.014, 0.347, 0.028], [0.014, 0.347, 0.041], 0.019, p.metal, 14);
    m.tube([0.014, 0.347, 0.041], [0.014, 0.347, 0.044], 0.016, p.inset, 14);
    m.tube([0.014, 0.347, 0.044], [0.014, 0.347, 0.045], 0.009, rgb(0x1e69af, 4), 12);
    m.blob([-0.021, 0.354, 0.03], [0.004, 0.004, 0.004], p.red);
    m.face(
      [
        [-0.026, 0.327, -0.014],
        [0.025, 0.327, -0.014],
        [0.025, 0.359, -0.014],
        [-0.026, 0.359, -0.014],
      ],
      p.inset,
      [0, 0, -1],
    );
    m.tube([-0.017, 0.333, -0.015], [0.006, 0.333, -0.015], 0.002, p.blue, 6);
  }
  function chin(gear, fit) {
    if (fit.type === "open") return null;
    const m = new Mesh();
    const modular = fit.type === "modular";
    const shell = [
      [-0.026, 0.092, 0.146, 0.027],
      [0.0, 0.118, 0.176, 0.025],
      [0.026, 0.129, 0.19, 0.018],
      [0.062, 0.137, 0.183, 0.017],
      [0.081, 0.132, 0.179, 0.013],
      [0.091, 0.131, 0.17, 0.011],
    ];
    // Each bumper arcs into the temple pivots and leaves a real eye port.
    const sector = (rows, c, depth = 0) => {
      const points = rows.map(([h, a, b, z]) =>
        Array.from({ length: 27 }, (_, j) => {
          const u = (j - 13) / 13,
            t = u * 1.52;
          return [
            Math.sin(t) * (a + depth),
            h + (h + 0.026) * 0.42 * u * u,
            Math.cos(t) * (b + depth) + z,
          ];
        }),
      );
      m.grid(points, c);
      return points;
    };
    const edges = sector(shell, p.team);
    const inner = sector(shell, p.rubber, -0.011);
    for (const i of [0, edges.length - 1]) {
      m.grid([edges[i], inner[i]], p.rubber, [0, i ? 1 : -1, 0]);
      m.pipe(edges[i], 0.004, p.carbon, 5);
    }
    for (const s of sides) {
      const x = s * 0.133;
      m.extrude(
        [
          [x, 0.016, 0.009],
          [x, 0.094, 0.084],
          [x, 0.156, 0.036],
          [x, 0.153, -0.016],
          [x, 0.058, -0.03],
        ],
        [s * 0.011, 0, 0],
        modular ? p.trim : p.team,
        p.carbon,
      );
      m.tube([x, 0.044, 0.03], [s * 0.094, 0.049, 0.155], 0.007, trims[gear.helmet], 6);
      if (modular) {
        m.tube([x, 0.151, 0.02], [s * 0.163, 0.151, 0.02], 0.029, p.carbon, 12);
        m.tube([s * 0.163, 0.151, 0.02], [s * 0.17, 0.151, 0.02], 0.02, p.metal, 10);
        m.tube([s * 0.17, 0.151, 0.02], [s * 0.173, 0.151, 0.02], 0.011, p.red, 8);
      }
    }
    m.extrude(
      [
        [-0.042, 0.004, 0.203],
        [0.042, 0.004, 0.203],
        [0.051, 0.055, 0.203],
        [-0.051, 0.055, 0.203],
      ],
      [0, 0, 0.01],
      p.carbon,
      p.trim,
    );
    for (let j = 0; j < 4; j++)
      m.tube(
        [-0.032, 0.013 + 0.01 * j, 0.214],
        [0.032, 0.013 + 0.01 * j, 0.214],
        0.0022,
        j === 3 ? p.metal : p.inset,
        6,
      );
    return m.finish();
  }

  // Removable, wraparound polycarbonate. Both its seal and the lens rotate
  // on the same pair of pins, independently of the chin guard.
  function visor(style, fit) {
    if (fit.position === "none") return {};
    const rim = new Mesh(),
      lens = new Mesh();
    const height = [0.081, 0.048, 0.077, 0.079, 0.084, 0.063, 0.071, 0.061, 0.084, 0.043][style];
    const top = [0.192, 0.21, 0.198, 0.204, 0.186, 0.206, 0.214, 0.201, 0.19, 0.211][style];
    const width = [1.43, 1.52, 1.35, 1.39, 1.44, 1.5, 1.46, 1.42, 1.32, 1.474][style];
    const frame = [
      p.carbon,
      p.metal,
      p.rubber,
      p.trim,
      p.graphite,
      p.rubber,
      p.trim,
      p.enamel,
      p.team,
      p.rubber,
    ][style];
    const tint = rgb(Number.parseInt(game.wardrobe.shades[style].slice(1), 16), 8);
    const count = style === 4 ? 8 : 28;
    const edgeDepth = style === 1 ? 0.003 : style === 2 || style === 8 ? 0.011 : 0.0055;
    const point = (u, v, d = 0) => {
      const a = u * (width - (v - 0.52) ** 2 * 0.36);
      const dip =
        [0.014, 0.01, 0.035, 0.03, 0.021, 0, 0.009, 0.017, 0.041, 0][style] *
        Math.max(0, 1 - Math.abs(u) * 3.35);
      const low = height + dip + u * u * (0.107 - height);
      const high = top - u * u * (top - 0.173);
      const bow = 0.006 * Math.sin(Math.PI * v) + d;
      const full = fit.type !== "open";
      return [
        (0.16 + bow) * Math.sin(a),
        low + (high - low) * v,
        (0.181 + (full ? 0.027 : 0) + bow) * Math.cos(a) + 0.011 - 0.009 * v,
      ];
    };
    const strip = (v, d, x = 1) =>
      Array.from({ length: count + 1 }, (_, i) => point(((i * 2) / count - 1) * x, v, d));
    const surface = Array.from({ length: 9 }, (_, i) => strip(i / 8, 0));
    lens.grid(surface, tint, [0, 0, 1]);
    for (const k of [0, 1]) {
      const border = strip(k, 0.001);
      const bevel = border.map(([x, y, z]) => [0.97 * x, y + (k ? 0.003 : -0.003), z - 0.008]);
      rim.grid([border, bevel], frame, [0, k ? 1 : -1, 0.3]);
      rim.pipe(border, k ? edgeDepth : edgeDepth * 0.68, frame, 5);
      if (k && [2, 3, 6, 7, 9].includes(style))
        rim.pipe(strip(0.97, 0.007, 0.93), 0.0025, trims[style], 5);
    }
    for (const s of sides) {
      const edge = surface.map((row) => row[s < 0 ? 0 : count]);
      rim.pipe(edge, edgeDepth, frame, 5);
      rim.tube(edge[4], [s * 0.158, 0.151, 0.02], 0.012, p.trim, 8);
      rim.tube([s * 0.152, 0.151, 0.02], [s * 0.163, 0.151, 0.02], 0.017, frame, 10);
      rim.tube([s * 0.163, 0.151, 0.02], [s * 0.165, 0.151, 0.02], 0.008, p.bright, 8);
      if (style === 8 || style === 2) {
        for (let i = 0; i < 3; i++)
          rim.tube(
            point(s * (0.74 + i * 0.07), 0.19, 0.004),
            point(s * (0.69 + i * 0.07), 0.69, 0.006),
            0.0024,
            p.chalk,
            5,
          );
      }
    }
    if (style === 3)
      rim.pipe([point(0, 0, 0.002), point(0, 0.5, 0.005), point(0, 1, 0.002)], 0.007, frame, 6);
    if (style === 6 || style === 9) {
      rim.grid([strip(0.83, 0.002), strip(1, 0.002)], style === 6 ? p.hull : p.team, [0, 0.2, 1]);
      rim.pipe(strip(0.83, 0.002), 0.002, p.bright, 5);
    }
    return {
      visor: rim.finish(),
      lens: lens.finish(),
      clear: style === 0 || style === 1 || style === 9,
    };
  }

  function build(gear, fit) {
    const m = new Mesh();
    patrol(m, complexion);
    fairing(m, gear.helmet);
    hardware(m, fit.level, gear.helmet);
    return { shell: m.finish(), jaw: chin(gear, fit), ...visor(gear.visor, fit) };
  }

  function key(fit) {
    return fit ? [fit.type, fit.level, Number(fit.position !== "none")].join("-") : "";
  }
  const pivot = transform(0, -0.151, -0.02);
  function pivoted(head, angle) {
    if (!angle) return head;
    return multiply(head, multiply(transform(0, 0.151, 0.02, 0, 0, -angle), pivot));
  }
  function matrices(head, fit) {
    const lift = fit.lift ?? Number(fit.position === "up");
    const opened = fit.opening ?? Number(fit.flip);
    // When the whole chin bar swings over the brow, stow the lens with it.
    return {
      jaw: pivoted(head, opened * 1.95),
      visor: pivoted(head, Math.max(lift * 1.24, opened * 1.77)),
    };
  }
  game.headgear = { build, key, matrices };
})();
