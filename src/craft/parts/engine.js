(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, add, sub, mul, mix, unit, cross } = tools;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const signs = [-1, 1];
  const tau = 2 * Math.PI;
  const radial = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * tau / n, i));
  const move = (v, axis, d) => add(v, mul(axis, d));

  // Machined cross-sections use one frame for the bore, rim and cap screws.
  function frame(center, axis) {
    const u = unit(cross(axis, Math.abs(axis[1]) < 0.9 ? Y : Z));
    const v = cross(axis, u);
    return (a, b, d) => add(move(center, axis, d), add(mul(u, a), mul(v, b)));
  }

  // Local coordinates for port installations. Reflect only the new fittings
  // so central housings and asymmetric auxiliaries are never double drawn.
  function port(build) {
    return (m, mount) => {
      const { vertices: v, indices: f } = m;
      const start = v.length, first = f.length;
      build(m, mount);
      for (let i = start; i < v.length; i += 10) {
        v[i] *= -1;
        v[i + 3] *= -1;
      }
      for (let j = first; j < f.length; j += 3) [f[j], f[j + 1]] = [f[j + 1], f[j]];
    };
  }

  // Frame the service side for pairs and the linked banks on Leviathan.
  // Look down on the cross-deck engines to clear a raised turbo inlet.
  (race.partViews ??= {}).engine = [
    null,
    [1.32, 1.31, 1.877, 1.317, 0.418, 0.273, 0.47],
    [-0.83, 1.67, 1.865, 1.305, 0.453, 0.36, -0.44],
    [1.274, 1.67, 1.808, 1.348, 0.432, 0.336, 0.51],
    [-1.81, 1.67, 1.953, 1.321, 0.387, 0.275, -0.48],
    [1.476, 1.67, 2.115, 1.343, 0.427, 0.31, 0.498],
    [-1.459, 1.67, 1.683, 1.335, 0.422, 0.327, -0.518],
    [1.921, 1.67, 2.031, 1.384, 0.382, 0.323, 0.512],
    [0.769, 0.741, 3.54, 1.744, 0.784, 0.361, 0],
    [1.26, 1.67, 2.028, 1.35, 0.455, 0.316, 0.544],
    [-1.055, 1.67, 1.909, 1.36, 0.555, 0.301, -0.57],
    [-0.593, 0.741, 3.506, 1.644, 0.769, 0.316, 0],
    [0.918, 1.67, 1.921, 1.369, 0.533, 0.281, 0.535],
    [-1.921, 1.437, 2.497, 1.349, 0.44, 0.308, -0.48],
    [0.278, 0.741, 3.479, 1.729, 0.786, 0.306, 0],
    [1.815, 1.67, 1.743, 1.357, 0.416, 0.371, 0.532],
    [-1.331, 1.67, 2.116, 1.364, 0.514, 0.269, -0.554],
    [1.39, 1.67, 1.767, 1.324, 0.413, 0.361, 0.51],
    [-0.321, 0.741, 3.363, 1.64, 0.75, 0.355, 0],
    [-1.92, 1.67, 1.877, 1.303, 0.345, 0.328, -0.532],
    [1.48, 1.67, 1.832, 1.342, 0.479, 0.325, 0.535],
    [-1.085, 1.12, 2.938, 1.438, 0.418, 0.342, -0.51],
    [0.811, 1.67, 2.153, 1.37, 0.675, 0.269, 0.597],
    [1.965, 1.67, 1.986, 1.428, 0.43, 0.433, 0.524],
    [0.264, 0.741, 3.438, 1.603, 0.767, 0.361, 0],
    [-1.1, 1.67, 2.001, 1.373, 0.453, 0.321, -0.529],
    [-0.727, 1.12, 3.176, 1.646, 0.753, 0.37, 0],
    [-1.755, 1.67, 1.808, 1.338, 0.389, 0.301, -0.494],
    [1.289, 1.437, 2.604, 1.506, 0.578, 0.642, 0.298],
    [1.265, 1.675, 2.031, 1.377, 0.443, 0.365, 0.513],
  ];

  tools.engineParts = (kit) => {
    const { turned, hose, bolt, pair, compressor, impeller, alloy, gold, copper,
      ice, cobalt, cyan, pink, violet, teal, amber, scarlet, mint, orange } = kit;

    function drum(m, c, axis, profile, finish, n = 12) {
      const at = frame(c, axis), [d, r] = profile[0];
      m.face(radial(n, a => at(r * Math.cos(a), r * Math.sin(a), d)), finish[0], mul(axis, -1));
      turned(m, c, axis, profile, finish, n);
    }

    // Successive shoulders of a casting. The sides break at every corner,
    // with bevels around the raised cover or a return into a shadowed port.
    function casting(m, border, at, profile, finish) {
      let last;
      for (const [i, [d, r]] of profile.entries()) {
        const row = border.map(([u, v]) => at(u * r, v * r, d));
        const axis = sub(at(0, 0, 1), at(0, 0, 0));
        if (!i) m.face(row, finish[0], mul(axis, -1));
        else {
          const [depth, radius] = profile[i - 1];
          for (let j = 0; j < row.length; j++) {
            const k = (j + 1) % row.length;
            const side = sub(mix(row[j], row[k], 0.5), at(0, 0, d));
            const out = add(mul(side, d - depth), mul(axis, radius - r));
            m.face([last[j], last[k], row[k], row[j]], finish[i - 1], out);
          }
        }
        if (i === profile.length - 1) m.face(row, finish.at(-1), axis);
        last = row;
      }
    }

    const chamfer = (a, b, k) => [
      [-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k],
      [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k],
    ];

    function cover(m, center, axis, a, b, depth, paint, edge = alloy, trim = p.bright) {
      const at = frame(center, axis);
      casting(m, chamfer(a, b, Math.min(a, b) * 0.36), at,
        [[-depth, 0.89], [-depth * 0.62, 1], [-depth * 0.15, 1], [0, 0.91]],
        [p.trim, edge, trim, paint]);
      return at;
    }

    // Ferrules bite into the line at each socket. No end faces across bends.
    function line(m, path, r, color, cuff = p.bright) {
      hose(m, path, r, color, 8);
      for (const [a, b] of [[path[0], path[1]], [path.at(-1), path.at(-2)]]) {
        m.tube(a, mix(a, b, 0.54), r * 1.22, p.trim, 8);
        m.tube(mix(a, b, 0.43), mix(a, b, 0.63), r * 1.24, cuff, 8);
      }
    }

    // Heater return and oil gallery share a six-point casting sunk into
    // the side of the hood. The outer step is clear of the mirror stalk.
    function cradle(m, mount, y, z, w, h, x, paint) {
      const foot = 0.134 + (mount.engineX - 0.524) * 0.42;
      const border = [[-w, -h * 0.57], [-w * 0.76, -h], [w * 0.75, -h],
        [w, -h * 0.37], [w * 0.85, h], [-w * 0.81, h]];
      const at = (u, v, d) => [d, y + v, z + u];
      casting(m, border, at, [[foot, 0.93], [x - 0.032, 1], [x - 0.021, 1],
        [x - 0.019, 0.91], [x, 0.87]], [p.hull, paint, p.bright, alloy, p.trim]);
      for (const s of signs) bolt(m, at(s * w * 0.68, h * 0.52, x), X);
      return at(0, 0, x - 0.012);
    }

    // Centre-line motors bolt to a sloped plinth forward of the fly screen.
    function bridge(m, mount, z, w, d, h, paint) {
      const at = (u, v, y) => [u, y - 0.31 * v, z + v];
      const lift = (mount.canopyY - 0.975) * 0.42;
      const base = h + lift;
      casting(m, chamfer(w, d, 0.026), at,
        [[0.805 + lift, 0.84], [base - 0.041, 1], [base - 0.024, 1], [base, 0.86]],
        [p.hull, paint, alloy, p.carbon]);
      for (const s of signs) for (const t of signs)
        bolt(m, at(s * w * 0.71, t * d * 0.6, base), Y, 0.009);
      return [0, base, z];
    }

    // A flared velocity stack, with the throat sunk well behind the bell.
    function bell(m, c, axis, r, color, trim = p.bright, n = 12) {
      const profile = [[-1.62, 0.5], [-0.84, 0.6], [-0.36, 0.82], [-0.17, 1],
        [0, 1], [0.04, 0.85], [-0.25, 0.697], [-0.81, 0.49]];
      drum(m, c, axis, profile.map(([d, s]) => [d * r, s * r]),
        [p.trim, color, trim, color, trim, alloy, p.hull, p.inset], n);
    }

    function pulley(m, c, axis, r, trim) {
      const p0 = frame(c, axis);
      drum(m, c, axis, [[-0.048, 0.78 * r], [-0.033, r], [-0.011, r],
        [0, 0.93 * r], [0, 0.75 * r], [-0.006, 0.71 * r]],
        [alloy, p.rubber, p.bright, trim, p.trim, p.hull], 16);
      m.tube(p0(0, 0, -0.009), p0(0, 0, 0.013), r * 0.36, alloy, 10, r * 0.29);
      bolt(m, p0(0, 0, 0.014), axis, r * 0.19);
      for (const v of radial(5, a => p0(Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54, -0.005)))
        m.tube(move(v, axis, -0.005), move(v, axis, 0.003), 0.088 * r, trim, 6);
    }

    // 1. Side snorkels. A row of swept metal gills protects the black inlet.
    function gills(m, mount) {
      cradle(m, mount, 0.602, 0.417, 0.122, 0.092, 0.421, teal);
      const at = (u, v, d) => [d, 0.637 + v + 0.175 * u, 0.417 + u];
      const rim = [[-0.173, -0.061], [0.119, -0.095], [0.179, -0.047],
        [0.178, 0.046], [0.107, 0.113], [-0.124, 0.078]];
      casting(m, rim, at, [[0.398, 0.71], [0.474, 1], [0.528, 0.99],
        [0.55, 0.89], [0.55, 0.805], [0.503, 0.76]],
        [p.trim, teal, alloy, p.bright, p.hull, p.inset]);
      for (let j = 0; j < 5; j++) {
        const z = -0.092 + 0.047 * j;
        m.extrude([at(z - 0.011, -0.066, 0.498), at(z + 0.026, 0.071 + 0.142 * z, 0.498),
          at(z + 0.025, 0.067 + 0.142 * z, 0.554), at(z - 0.011, -0.057, 0.553)], [0, 0, 0.009], p.bright, alloy);
      }
      for (const z of [-0.11, 0.074]) bolt(m, at(z, -0.067 - 0.086 * z, 0.549), X, 0.009);
      line(m, [at(-0.141, 0, 0.461), at(-0.185, -0.021, 0.413),
        [0.368, 0.56, 0.229], [0.312, 0.561, 0.259], [0.259, 0.57, 0.352]], 0.029, copper);
    }

    // 2. Three individual, forward-facing throats on a swept elbow manifold.
    function straight(m, mount) {
      cradle(m, mount, 0.671, 0.349, 0.069, 0.131, 0.37, cobalt);
      for (const n of [-1, 0, 1]) {
        const y = 0.668 + n * 0.123, x = 0.511 + 0.047 * n, z = 0.56 - 0.067 * n;
        const axis = unit([0.28, 0.05, 1]), c = [x, y, z];
        line(m, [[0.273, y, 0.343], [x - 0.129, y, 0.285], [x - 0.071, y, 0.301],
          [x - 0.038, y, 0.341], move(c, axis, -0.067)], 0.036, p.metal, cobalt);
        bell(m, c, axis, 0.066, cobalt);
        m.tube(move(c, axis, -0.097), move(c, axis, -0.069), 0.045, cobalt);
        m.tube(move(c, axis, -0.077), move(c, axis, -0.07), 0.047, p.bright);
      }
      m.tube([0.441, 0.539, 0.39], [0.538, 0.796, 0.39], 0.009, p.bright);
    }

    // 3. A large single scroll with an external relief diaphragm and rod.
    function turbine(m, mount) {
      const a = cradle(m, mount, 0.661, 0.448, 0.128, 0.121, 0.447, scarlet);
      const head = [0.559, 0.691, 0.448], axis = unit([1, 0.116, 0.305]);
      const tail = compressor(m, head, axis, 0.17, copper, gold, amber, 11, 1, 0);
      m.tube(a, tail, 0.087, alloy);
      const valve = [0.483, 0.787, 0.27];
      drum(m, valve, Y, [[-0.104, 0.032], [-0.056, 0.059], [-0.008, 0.061],
        [0.008, 0.062], [0.033, 0.05], [0.048, 0.023]],
        [p.graphite, scarlet, p.bright, scarlet, alloy, gold]);
      m.tube(move(valve, Y, -0.1), [0.544, 0.559, 0.332], 0.009, p.bright, 7);
      line(m, [move(valve, Y, 0.04), [0.476, 0.862, 0.268], [0.427, 0.869, 0.313],
        [0.423, 0.856, 0.402], [0.511, 0.804, 0.437]], 0.012, scarlet);
    }

    // 4. A belt-drive compressor with a ribbed, wedge-shaped pressure chest.
    function belted(m, mount) {
      cradle(m, mount, 0.651, 0.401, 0.137, 0.093, 0.429, gold);
      const at = (u, v, d) => [d, 0.632 + v, 0.41 + u];
      casting(m, [[-0.159, -0.082], [0.128, -0.096], [0.176, -0.043],
        [0.175, 0.104], [0.069, 0.197], [-0.114, 0.161], [-0.171, 0.028]],
        at, [[0.397, 0.8], [0.447, 1], [0.538, 1], [0.561, 0.92]], [alloy, violet, p.bright, p.trim]);
      for (let i = 0; i < 6; i++) {
        const z = -0.099 + 0.031 * i;
        m.tube(at(z, 0.154 + (z + 0.1) * 0.194, 0.442), at(z, 0.146 + (z + 0.1) * 0.194, 0.581),
          0.012, p.metal, 6);
      }
      for (const s of signs) {
        pulley(m, at(s * 0.1, 0, 0.593), X, 0.091, gold);
        const strand = d => [at(-0.1, d, 0.564), at(0.1, d, 0.564), at(0.1, d, 0.58), at(-0.1, d, 0.58)];
        m.extrude(strand(s * 0.085), [0, s * 0.009, 0], p.graphite, p.rubber);
      }
      line(m, [[0.452, 0.736, 0.304], [0.453, 0.777, 0.239], [0.391, 0.781, 0.196],
        [0.306, 0.754, 0.22], [0.221, 0.71, 0.326]], 0.033, copper);
    }

    // 5. Compound turbo. Show both stages on the same flank. The small
    // high-pressure scroll feeds the larger one through a curved crossover.
    function twins(m, mount) {
      cradle(m, mount, 0.63, 0.417, 0.148, 0.094, 0.436, orange);
      const low = [0.519, 0.603, 0.308], high = [0.566, 0.751, 0.533];
      for (const [c, axis, r, color, trim] of [
        [low, unit([1, 0.121, -0.293]), 0.109, orange, copper],
        [high, unit([1, 0.174, 0.358]), 0.119, cobalt, cyan],
      ]) {
        const tail = compressor(m, c, axis, r, color, p.metal, trim, 7, 0, 0);
        m.tube(tail, [0.352, 0.635, c[2]], 0.06, p.trim, 8, 0.053);
      }
      line(m, [[0.478, 0.596, 0.328], [0.488, 0.738, 0.274], [0.48, 0.824, 0.298],
        [0.465, 0.85, 0.405], [0.486, 0.79, 0.544]], 0.034, alloy, gold);
      line(m, [[0.54, 0.666, 0.548], [0.548, 0.578, 0.579], [0.539, 0.527, 0.54],
        [0.509, 0.523, 0.446], [0.453, 0.551, 0.366]], 0.023, cobalt);
    }

    // 6. Eccentric rotary. The three convex flanks are true circular arcs
    // centred on the opposite apex. Seals ride just inside the chamber.
    function rotary(m, mount) {
      cradle(m, mount, 0.677, 0.431, 0.127, 0.131, 0.44, orange);
      const c = [0.575, 0.683, 0.424], at = frame(c, X);
      const shell = radial(36, a => [0.194 * Math.cos(a), 0.153 * Math.sin(a) * (1 - 0.22 * Math.cos(2 * a))]);
      casting(m, shell, at, [[-0.166, 0.73], [-0.122, 1], [-0.11, 1], [-0.102, 0.963],
        [-0.038, 0.963], [-0.035, 1], [-0.013, 1], [0, 0.97], [0, 0.83], [-0.047, 0.8]],
        [p.trim, orange, p.bright, p.carbon, p.metal, orange, p.bright, alloy, copper, p.inset]);
      const arc = radial(3, a => Array.from({ length: 10 }, (_, j) => {
        const t = a + Math.PI + (j / 10 - 0.5) * Math.PI / 3;
        return [0.018 + 0.132 * (Math.cos(a) + Math.sqrt(3) * Math.cos(t)),
          0.132 * (Math.sin(a) + Math.sqrt(3) * Math.sin(t))];
      })).flat();
      casting(m, arc, at, [[-0.051, 1], [-0.012, 1], [-0.006, 0.94], [-0.006, 0.79], [-0.02, 0.71]],
        [alloy, p.bright, orange, copper, p.trim]);
      pulley(m, at(0.018, 0, 0.013), X, 0.049, gold);
      for (let j = 0; j < shell.length; j += 3)
        bolt(m, at(shell[j][0] * 0.91, shell[j][1] * 0.91, 0.001), X, 0.009);
      for (const z of [0.353, 0.51])
        line(m, [[0.498, 0.742, z], [0.456, 0.823, z], [0.391, 0.835, z - 0.018],
          [0.303, 0.788, z - 0.023], [0.236, 0.686, z]], 0.017, orange);
    }

    // 7. Sequential induction. Air descends from the high filter through
    // three progressively smaller enamelled runners into the lower manifold.
    function cascade(m, mount) {
      cradle(m, mount, 0.63, 0.438, 0.126, 0.108, 0.438, cyan);
      const high = [0.488, 0.89, 0.541];
      drum(m, high, Y, [[-0.21, 0.056], [-0.146, 0.089], [-0.127, 0.096], [-0.037, 0.098],
        [-0.032, 0.106], [-0.012, 0.106], [0.005, 0.083]],
        [alloy, cobalt, p.inset, p.bright, cyan, p.metal, p.trim], 16);
      for (const a of radial(16, a => a)) {
        const u = add(high, [0.096 * Math.cos(a), -0.137, 0.096 * Math.sin(a)]);
        m.tube(u, move(u, Y, 0.109), 0.007, p.bright, 5);
      }
      bolt(m, move(high, Y, 0.005), Y, 0.022);
      for (let j = 0; j < 3; j++) {
        const x = 0.493 + j * 0.059, y = 0.816 - j * 0.075, z = 0.243 + j * 0.062;
        const path = [[0.473, y, 0.536], [x, y + 0.003, 0.448], [x, y, z + 0.032],
          [x - 0.019, y - 0.039, z - 0.032], [x - 0.068, y - 0.095, z - 0.056],
          [x - 0.133, y - 0.108, z - 0.016], [0.279, 0.614, 0.418]];
        line(m, path, 0.036 - 0.0025 * j, [cyan, p.metal, cobalt][j]);
      }
    }

    // 8. Eight short-stroke bores on a V crankcase. Each bank carries
    // a separate polished rocker cover and four individual ignition leads.
    function eight(m, mount) {
      const base = bridge(m, mount, 0.761, 0.146, 0.081, 1.016, scarlet);
      const at = (x, y, z) => add(base, [x, y, z]);
      m.tube(at(0, 0.026, -0.115), at(0, 0.026, 0.112), 0.065, alloy, 10);
      pulley(m, at(0, 0.036, 0.126), Z, 0.051, scarlet);
      for (const s of signs) {
        const axis = unit([s, 0.704, 0]);
        for (let i = 0; i < 4; i++) {
          const z = i * 0.067 - 0.102;
          m.tube(at(0, 0.022, z), at(s * 0.144, 0.128, z), 0.032, p.metal, 8);
          m.tube(at(s * 0.075, 0.078, z), at(s * 0.085, 0.086, z), 0.035, copper, 8);
          hose(m, [at(0.02 * s, 0.043, z), at(s * 0.027, 0.124, z),
            at(0.065 * s, 0.16, z), at(s * 0.107, 0.142, z)], 0.009, p.rubber, 6);
        }
        const lid = cover(m, at(s * 0.165, 0.139, -0.001), axis, 0.142, 0.062, 0.065, scarlet);
        for (const dy of [-0.017, 0.017])
          m.tube(lid(-0.109, dy, 0), lid(0.109, dy, 0), 0.007, p.bright, 6);
        for (const t of signs) bolt(m, lid(0.106 * t, 0.036, 0), axis, 0.008);
      }
    }

    // 9. Hybrid assist. The exposed copper windings on one side and
    // double-cam combustion head on the other have separate service points.
    function hybrid(m, mount) {
      cradle(m, mount, 0.621, 0.43, 0.093, 0.101, 0.476, teal);
      const c = [0.547, 0.691, 0.437];
      drum(m, c, Y, [[-0.178, 0.071], [-0.121, 0.124], [-0.091, 0.124],
        [-0.085, 0.087], [0.082, 0.087], [0.091, 0.134], [0.122, 0.134], [0.144, 0.112]],
        [p.trim, teal, alloy, p.hull, p.bright, teal, alloy, p.carbon], 16);
      for (const j of radial(12, a => a)) {
        const at = (t, y, r) => add(c, [r * Math.cos(j + t), y, r * Math.sin(j + t)]);
        hose(m, [at(0, -0.106, 0.08), at(-0.121, -0.067, 0.11), at(0.102, 0.071, 0.11),
          at(0, 0.101, 0.076)], 0.021, copper, 7);
        bolt(m, at(0, 0.145, 0.096), Y, 0.009);
      }
      drum(m, move(c, Y, 0.143), Y, [[-0.01, 0.066], [0.01, 0.066], [0.018, 0.052],
        [0.018, 0.041]], [teal, mint, p.metal, p.hull]);
      line(m, [[0.486, 0.696, 0.436], [0.417, 0.787, 0.434],
        [0.366, 0.823, 0.383], [0.203, 0.728, 0.383]], 0.024, orange);
      port((m, mount) => {
        cradle(m, mount, 0.635, 0.38, 0.112, 0.116, 0.392, teal);
        const lid = cover(m, [0.514, 0.674, 0.384], X, 0.154, 0.124, 0.146, p.trim, teal);
        for (const sign of signs) {
          m.tube(lid(-0.132, 0.067 * sign, 0), lid(0.132, 0.067 * sign, 0), 0.041, alloy, 10);
          for (const z of [-0.091, 0, 0.091])
            m.tube(lid(z - 0.016, 0.067 * sign, 0), lid(z + 0.016, 0.067 * sign, 0), 0.046, copper);
        }
      })(m, mount);
    }

    // 10. Axial turbine on a long outrigger. A rib cage ties the inlet
    // stators to the small hot end, with access to the exposed splitter.
    function axial(m, mount) {
      const a = cradle(m, mount, 0.681, 0.528, 0.108, 0.084, 0.484, cobalt);
      // Three moulds carry high shoulder wings. Fit the short rotor cage
      // between the same rear oil feed and the back edge of those wings.
      const offset = mount.shortBay ? 0.191 : 0;
      const c = [0.59, 0.701, 0.813 - offset], at = frame(c, Z);
      m.tube(a, at(-0.022, 0, -0.281 + offset), 0.082, p.trim);
      drum(m, c, Z, [[-0.602 + offset, 0.048], [-0.473 + offset * 0.79, 0.092],
        [-0.429 + offset * 0.79, 0.093], [-0.415 + offset * 0.79, 0.079],
        [-0.238, 0.079], [-0.21, 0.091], [-0.192, 0.093], [-0.121, 0.093],
        [-0.052, 0.098], [-0.035, 0.089], [0, 0.086], [0.003, 0.077], [-0.051, 0.074]],
        [alloy, cobalt, p.bright, p.hull, p.metal, cyan, cobalt, alloy, cyan, p.metal, p.bright, p.trim, p.inset], 18);
      for (const a of radial(10, a => a)) {
        const q = (z, r) => at(r * Math.cos(a), r * Math.sin(a), z);
        m.tube(q(-0.441 + offset * 0.79, 0.088), q(-0.202, 0.088), 0.008, p.metal, 6);
        bolt(m, q(-0.188, 0.087), Z, 0.007);
      }
      impeller(m, at(0, 0, -0.05), Z, 0.073, 14, cyan);
      m.tube(at(0, 0, -0.046), at(0, 0, 0.039), 0.021, p.bright, 12, 0.004);
      line(m, [at(0, -0.062, -0.422 + offset), at(-0.031, -0.123, -0.477 + offset),
        [0.462, 0.83, 0.334], [0.332, 0.812, 0.378], [0.2, 0.736, 0.404]], 0.018, cyan);
    }

    // 11. Two small high-pressure rotors feed a wide centre stage. Each
    // machined inlet has its own volute and a radial drain into the plinth.
    function three(m, mount) {
      const base = bridge(m, mount, 0.768, 0.194, 0.085, 1.012, violet);
      const shell = cover(m, add(base, [0, 0.058, 0.018]), Z, 0.193, 0.076, 0.099, p.trim, violet);
      for (const s of signs) {
        m.tube(shell(s * 0.011, -0.043, 0.001), shell(s * 0.157, -0.046, 0.001), 0.008, gold, 6);
        bolt(m, shell(s * 0.065, -0.012, 0.002), Z, 0.011);
      }
      for (const i of [1, -1, 0]) {
        const c = add(base, [i * 0.155, i ? 0.061 : 0.14, i ? 0.024 : 0.006]);
        const axis = unit([i * 0.36, 0.783, 1]), r = i ? 0.078 : 0.108;
        const at = frame(c, axis);
        const point = (angle, distance, d) => at(distance * Math.cos(angle), distance * Math.sin(angle), d);
        drum(m, c, axis, [[-r, r * 0.53], [-0.39 * r, r * 0.74], [0.26 * r, 0.683 * r],
          [0.34 * r, r * 0.614], [0.34 * r, r * 0.551], [0.054 * r, r * 0.505]],
          [p.trim, alloy, p.bright, i ? violet : gold, p.trim, p.inset]);
        const arc = Array.from({ length: 19 }, (_, j) =>
          point(1.95 + j * 0.311, r * (0.712 + j * 0.009), 0));
        arc.push(point(7.927, 0.875 * r, -0.014), point(8.293, 0.662 * r, -0.04), at(0, 0, -0.057));
        hose(m, arc, r * 0.194, i ? violet : gold);
        impeller(m, at(0, 0, r * 0.056), axis, r * 0.492, i ? 7 : 10, i ? gold : violet);
      }
    }

    // 12. Cross-flow blower. A mesh guard spans the intake above the
    // exposed pair of lobed rotors, coupled through the outboard gears.
    function blower(m, mount) {
      cradle(m, mount, 0.651, 0.458, 0.113, 0.127, 0.428, scarlet);
      const c = [0.575, 0.634, 0.425];
      const end = cover(m, add(c, [0.006, -0.004, 0]), X, 0.179, 0.079, 0.166, p.trim, p.hull);
      for (const s of signs) {
        const axis = move(c, Z, s * 0.084);
        m.tube(move(axis, X, -0.174), axis, 0.074, p.metal, 14);
        m.tube(axis, move(axis, X, 0.024), 0.071, copper, 12, 0.066);
        m.tube(move(axis, X, 0.023), move(axis, X, 0.034), 0.038, alloy);
        bolt(m, move(axis, X, 0.036), X, 0.019);
        for (const a of radial(12, a => a + s * 0.131)) {
          const tooth = add(axis, [0.023, 0.071 * Math.cos(a), 0.071 * Math.sin(a)]);
          m.tube(move(tooth, X, -0.013), tooth, 0.011, alloy, 5);
        }
      }
      for (const s of signs) bolt(m, end(s * 0.148, 0.056, 0.003), X);
      const at = (u, v, d) => [0.516 + u, 0.794 + v, d];
      casting(m, chamfer(0.133, 0.077, 0.032), at,
        [[0.263, 0.512], [0.415, 0.818], [0.546, 1], [0.592, 1], [0.608, 0.94],
          [0.608, 0.79], [0.556, 0.74]], [p.trim, scarlet, scarlet, p.metal, p.bright, copper, p.inset]);
      for (let j = -3; j < 4; j++)
        m.tube(at(j * 0.029 - 0.01, -0.061, 0.578), at(j * 0.029 + 0.01, 0.061, 0.589), 0.006, gold, 6);
      m.tube(at(-0.109, 0, 0.594), at(0.11, 0, 0.594), 0.006, alloy, 6);
      for (const x of [-0.058, -0.029, 0, 0.029, 0.058])
        m.tube(at(x, 0.052, 0.371), at(x, 0.078, 0.557), 0.006, p.bright, 6);
    }

    // 13. Six individual intakes above each bank. Both lines of trumpets
    // rake outward away from the screen, fed by a plated fuel rail below.
    function twelve(m, mount) {
      cradle(m, mount, 0.608, 0.411, 0.132, 0.089, 0.432, cobalt);
      const coverAt = cover(m, [0.543, 0.625, 0.415], X, 0.219, 0.084, 0.145, cobalt);
      const axis = unit([0.657, 1, -0.059]);
      for (let i = 0; i < 6; i++) {
        const z = i * 0.081 + 0.216, c = [0.561, 0.794, z];
        m.tube([0.453, 0.633, z], move(c, axis, -0.041), 0.029, p.metal);
        bell(m, c, axis, 0.039, copper, gold, 8);
        bolt(m, coverAt(z - 0.415, 0.012, 0), X, 0.013);
      }
      for (const dy of [-0.053, 0.052])
        m.tube(coverAt(-0.181, dy, 0), coverAt(0.184, dy, 0), 0.01, p.bright, 6);
    }

    // 14. Horizontally opposed twin with finned barrels and pushrods.
    function boxer(m, mount) {
      const base = bridge(m, mount, 0.762, 0.122, 0.081, 1.005, teal);
      const c = move(base, Y, 0.056);
      cover(m, move(c, Z, 0.086), Z, 0.099, 0.105, 0.179, teal, p.trim);
      pulley(m, move(c, Z, 0.108), Z, 0.066, p.bright);
      const hatch = cover(m, add(c, [0, 0.122, -0.024]), Y, 0.067, 0.055, 0.037, teal, p.trim);
      for (const t of [-1, 0, 1])
        m.tube(hatch(-0.049, t * 0.023, 0), hatch(0.049, t * 0.023, 0), 0.006, gold, 6);
      for (const s of signs) {
        const axis = [s, 0, 0], at = (d, y = 0, z = 0) => add(c, [s * d, y, z + s * 0.012]);
        m.tube(at(0.042), at(0.252), 0.069, p.trim, 10);
        for (let i = 0; i < 5; i++) {
          const x = 0.103 + 0.023 * i;
          m.tube(at(x), at(x + 0.009), 0.087, p.metal, 12);
        }
        const lid = cover(m, at(0.279), axis, 0.084, 0.087, 0.067, teal);
        for (const t of signs) {
          m.tube(at(0.056, 0.057, t * 0.065), at(0.24, 0.057, t * 0.065), 0.011, gold);
          bolt(m, lid(0.042 * t, 0, 0), axis);
        }
        line(m, [at(0.226, -0.048, 0.024), at(0.218, -0.12, 0.046),
          at(0.169, -0.134, 0.049), at(0.077, -0.068, 0.017)], 0.018, copper);
      }
    }

    // 15. Seven-cylinder radial. Start the ring just off vertical so the
    // harness snakes between two heads before entering the crankcase.
    function cyclone(m, mount) {
      cradle(m, mount, 0.684, 0.402, 0.114, 0.104, 0.45, scarlet);
      const c = [0.531, 0.704, 0.416], at = frame(c, X);
      const q = (a, r, d) => at(r * Math.cos(a), r * Math.sin(a), d);
      drum(m, c, X, [[-0.123, 0.063], [-0.078, 0.105], [0.052, 0.105],
        [0.072, 0.089], [0.081, 0.061], [0.094, 0.055]],
        [p.trim, alloy, p.bright, scarlet, gold, p.trim], 18);
      bolt(m, at(0, 0, 0.096), X, 0.033);
      for (const a of radial(7, a => a + 0.098)) {
        const axis = unit(sub(q(a, 1, 0), c));
        m.tube(q(a, 0.078, 0), q(a, 0.18, 0), 0.039, p.carbon);
        for (const r of [0.115, 0.136, 0.157])
          m.tube(q(a, r, 0), q(a, r + 0.009, 0), 0.051, p.metal, 9);
        cover(m, q(a, 0.212, 0), axis, 0.055, 0.054, 0.048, scarlet, copper);
        m.tube(q(a - 0.258, 0.074, 0.073), q(a - 0.116, 0.191, 0.048), 0.007, p.bright, 6);
        bolt(m, q(a, 0.082, 0.078), X, 0.01);
      }
    }

    // 16. A long inclined triple. Independent coils under the blue spine
    // drive three spark plugs with orange high-tension leads.
    function meridian(m, mount) {
      cradle(m, mount, 0.609, 0.473, 0.128, 0.083, 0.461, orange);
      const at = (u, v, d) => [d, 0.613 + v + 0.148 * u, 0.473 + u];
      casting(m, chamfer(0.242, 0.059, 0.027), at, [[0.429, 0.85], [0.473, 1],
        [0.561, 1], [0.577, 0.94]], [p.trim, cobalt, alloy, p.hull]);
      for (const n of [-1, 0, 1]) {
        const c = at(n * 0.154, 0.186, 0.571), axis = unit([0.36, 1, -0.461]);
        drum(m, c, axis, [[-0.211, 0.069], [-0.096, 0.066], [-0.077, 0.071], [-0.032, 0.071],
          [-0.02, 0.065], [-0.008, 0.065], [0.006, 0.056], [0.013, 0.024]],
          [alloy, p.bright, cobalt, alloy, orange, p.bright, p.trim, p.rubber], 10);
        m.tube(move(c, axis, -0.007), move(c, axis, 0.024), 0.018, p.enamel);
        line(m, [move(c, axis, 0.018), add(c, [0.024, 0.054, -0.012]),
          add(c, [0.085, 0.042, -0.025]), add(c, [0.094, -0.037, -0.04]),
          at(0.154 * n - 0.031, 0.014, 0.565)], 0.012, orange);
      }
    }

    // 17. Three crankshafts on the corners of a triangular opposed-piston
    // block. Separate timing bands run around the outside of all three.
    function delta(m, mount) {
      cradle(m, mount, 0.654, 0.418, 0.121, 0.096, 0.45, gold);
      const c = [0.532, 0.647, 0.422], at = frame(c, X);
      const corners = radial(3, a => [Math.cos(a - Math.PI / 2), Math.sin(a - Math.PI / 2)]);
      const hub = i => at(0.186 * corners[i][0], 0.186 * corners[i][1], 0);
      casting(m, corners, at, [[-0.114, 0.209], [-0.096, 0.226], [0.021, 0.226],
        [0.034, 0.215], [0.034, 0.148], [0.019, 0.132]], [alloy, p.trim, gold, violet, alloy, p.carbon]);
      for (let i = 0; i < 3; i++) {
        const next = hub((i + 1) % 3), point = t => mix(hub(i), next, t);
        const out = unit(sub(point(0.5), c));
        m.tube(hub(i), next, 0.051, alloy, 10);
        for (const t of [0.26, 0.39, 0.61, 0.74])
          m.tube(point(t - 0.032), point(t + 0.032), 0.059, copper, 10);
        pulley(m, move(hub(i), X, 0.073), X, 0.064, gold);
        const belt = t => move(move(point(t), out, 0.061), X, 0.054);
        m.tube(belt(0), belt(1), 0.008, p.rubber, 6);
      }
      bolt(m, move(c, X, 0.022), X, 0.026);
    }

    // 18. Transverse electric drive with visible field coils, a common
    // copper bus and insulated cables terminating in both end shields.
    function magnetar(m, mount) {
      const base = bridge(m, mount, 0.764, 0.17, 0.076, 1.005, cyan);
      const c = move(base, Y, 0.06);
      m.tube(move(c, X, -0.317), move(c, X, 0.317), 0.078, p.carbon, 16);
      for (const s of signs) {
        const axis = [s, 0, 0];
        const at = (u, v, d) => add(c, [s * u, v, d]);
        drum(m, c, axis, [[0.227, 0.096], [0.248, 0.109], [0.303, 0.109],
          [0.316, 0.098], [0.323, 0.085], [0.327, 0.063], [0.298, 0.061]],
          [alloy, cobalt, cyan, p.bright, alloy, mint, p.inset], 16);
        m.tube(at(0.314, 0, 0), at(0.359, 0, 0), 0.041, alloy, 10, 0.021);
        bolt(m, at(0.359, 0, 0), axis);
        for (let j = 0; j < 5; j++) {
          const t = 0.035 + 0.041 * j;
          m.tube(at(t, 0, 0), at(t + 0.031, 0, 0), 0.096, copper, 14);
        }
        line(m, [at(0.268, 0.082, 0.001), at(0.266, 0.121, 0.008),
          at(0.197, 0.133, 0.017), at(0.083, 0.119, 0.018), at(0.018, 0.08, 0.019)], 0.016, s > 0 ? cyan : orange);
      }
      m.tube(move(c, X, -0.036), move(c, X, 0.036), 0.106, alloy, 16);
      m.tube(move(c, X, -0.015), move(c, X, 0.015), 0.108, ice, 16);
    }

    // 19. Long equal-length headers converge under the head. Heat stains
    // are painted on the polished elbows close to the exhaust manifold.
    function viper(m, mount) {
      cradle(m, mount, 0.664, 0.416, 0.136, 0.073, 0.422, scarlet);
      const at = cover(m, [0.489, 0.745, 0.412], X, 0.204, 0.068, 0.105, scarlet, p.carbon);
      for (const dy of [-0.029, 0.029]) {
        m.tube(at(-0.175, dy, 0), at(0.175, dy, 0), 0.007, p.bright, 6);
        for (const s of signs) bolt(m, at(s * 0.156, dy, 0.006), X, 0.009);
      }
      for (let j = 0; j < 4; j++) {
        const z = 0.282 + j * 0.093, x = 0.522 + 0.036 * j, h = 0.501 + 0.026 * j;
        const path = [[0.419, 0.695, z], [x - 0.042, 0.673, z], [x, 0.63, z - 0.008],
          [x, h + 0.026, z - 0.026], [x - 0.011, h, z - 0.078],
          [0.455 + j * 0.037, h, 0.16], [0.41, 0.531, 0.155]];
        hose(m, path, 0.03, p.metal, 10);
        for (const [i, color] of [copper, violet, cobalt].entries())
          m.tube(mix(path[0], path[1], 0.23 * i), mix(path[0], path[1], 0.23 * (i + 1)), 0.032, color, 9);
      }
      line(m, [[0.555, 0.542, 0.169], [0.424, 0.531, 0.155],
        [0.353, 0.533, 0.182], [0.314, 0.547, 0.27], [0.296, 0.604, 0.399]], 0.057, alloy, gold);
    }

    // 20. Crosshead and big end. The outboard connecting rod runs from an
    // offset crankpin on the spoked flywheel into the polished piston guide.
    function anvil(m, mount) {
      cradle(m, mount, 0.598, 0.379, 0.13, 0.074, 0.466, copper);
      const stroke = mount.shortBay ? 0.184 : 0.253;
      const c = [0.521, 0.697, mount.shortBay ? 0.281 : 0.322], at = frame(c, X);
      const point = (a, r, d) => at(r * Math.cos(a), r * Math.sin(a), d);
      const ring = radial(27, a => point(a, 0.135, 0));
      hose(m, [...ring, ring[0]], 0.023, copper, 10);
      m.tube(at(0, 0, -0.115), at(0, 0, 0.049), 0.044, alloy, 12);
      m.tube(at(0, 0, 0.046), at(0, 0, 0.055), 0.038, p.carbon, 12);
      bolt(m, at(0, 0, 0.055), X, 0.021);
      for (const a of radial(9, a => a)) {
        m.tube(at(0, 0, 0), point(a, 0.14, 0), 0.016, gold, 8, 0.009);
        bolt(m, point(a, 0.135, 0.021), X, 0.009);
      }
      const pin = point(2.07, 0.089, 0.069), end = at(stroke, 0.036, 0.069);
      const q = (z, y, x) => at(z, y, x);
      m.tube(move(pin, X, -0.084), move(pin, X, 0.024), 0.029, p.metal);
      m.tube(pin, end, 0.021, p.bright, 8, 0.013);
      bolt(m, move(pin, X, 0.025), X, 0.016);
      bolt(m, move(end, X, 0.034), X, 0.016);
      const barrel = mount.shortBay ? 0.159 : 0.213;
      drum(m, end, Z, [[-0.037, 0.034], [0.013, 0.035], [0.029, 0.083],
        [barrel - 0.047, 0.084], [barrel - 0.025, 0.094], [barrel, 0.086]],
        [p.metal, p.bright, p.trim, copper, gold, p.hull]);
      for (let j = 0; j < 4; j++) {
        const z = stroke + 0.036 + (barrel - 0.117) * j / 3;
        m.tube(q(z, 0.036, 0.069), q(z + 0.014, 0.036, 0.069), 0.093, alloy, 10);
      }
      line(m, [at(stroke + 0.095, 0.069, 0.004), at(stroke + 0.041, 0.09, -0.048),
        at(0.192, 0.098, -0.067), at(0.152, 0.091, -0.16)], 0.03, p.metal);
    }

    // 21. A flattened radial induction plate, edged by curved gold vanes.
    // The filter plugs into the top of a low rectangular collector.
    function helios(m, mount) {
      cradle(m, mount, 0.631, 0.399, 0.082, 0.069, 0.481, gold);
      const c = [0.519, 0.751, 0.414], axis = unit([0.392, 1, 0.09]);
      const at = frame(c, axis);
      const point = (a, r, d) => at(r * Math.cos(a), r * Math.sin(a), d);
      drum(m, c, axis, [[-0.159, 0.078], [-0.089, 0.098], [-0.039, 0.167],
        [-0.012, 0.199], [0.003, 0.197], [0.003, 0.182], [-0.024, 0.175]],
        [p.trim, alloy, copper, gold, p.bright, alloy, p.inset], 24);
      for (const a of radial(18, a => a)) {
        const blade = [[0.051, 0, 0.042], [0.09, 0.187, 0.035], [0.151, 0.276, 0.015],
          [0.185, 0.407, 0]].map(([r, u, d]) =>
          [point(a + u - 0.121, r, -0.023), point(a + u, r, d), point(a + u + 0.043, r, d)]);
        m.grid(blade.map(row => row.slice(0, 2)), copper, axis);
        m.grid(blade.map(row => row.slice(1)), gold, axis);
      }
      drum(m, c, axis, [[-0.029, 0.073], [0.044, 0.071], [0.062, 0.058], [0.062, 0.046],
        [0.042, 0.042]], [alloy, p.bright, amber, p.hull, p.trim], 14);
      bolt(m, at(0, 0, 0.046), axis, 0.029);
    }

    // 22. Two angular inlet ducts tuck under the mirror guards. Three
    // sprung louvers shield each deep throat from incoming spray.
    function typhoon(m, mount) {
      cradle(m, mount, 0.649, 0.489, 0.095, 0.061, 0.495, cyan);
      const at = (u, v, d) => [0.598 + u + (d - 0.8) * 0.238,
        0.718 + v + (d - 0.8) * 0.183, mount.shortBay ? 0.278 + (d - 0.278) * 0.61 : d];
      const border = [[-0.117, 0.058], [-0.108, -0.015], [-0.069, -0.042],
        [0.112, -0.028], [0.128, 0.062], [0.026, 0.081]];
      casting(m, border, at, [[0.284, 0.36], [0.433, 0.667], [0.513, 0.842],
        [0.725, 0.921], [0.829, 1], [0.852, 0.963], [0.852, 0.812], [0.78, 0.746]],
        [p.hull, p.enamel, cobalt, cyan, p.bright, cobalt, alloy, p.inset]);
      for (const z of [0.406, 0.452, 0.501, 0.55])
        m.tube(at(0.071, 0.029, z), at(0.069, -0.018, z - 0.039), 0.009, p.bright, 6);
      for (const z of [0.494, 0.588, 0.686, 0.753]) {
        const span = 0.106 + (z - 0.5) * 0.046;
        m.extrude([at(-span, 0.039, z), at(span, 0.044, z),
          at(span, 0.062, z + 0.024), at(-span, 0.062, z + 0.024)],
          [0, 0.011, 0], p.bright, alloy);
        bolt(m, at(span, 0.048, z + 0.008), X, 0.009);
      }
      for (const n of [-1, 0, 1])
        m.extrude([at(-0.078, 0.018 + n * 0.028, 0.824), at(0.099, 0.018 + n * 0.028, 0.824),
          at(0.1, 0.029 + n * 0.028, 0.843), at(-0.077, 0.029 + n * 0.028, 0.843)],
          [0, 0.007, 0], p.bright, gold);
      line(m, [at(0.02, 0, 0.643), at(0.086, 0.044, 0.552), at(0.098, 0.064, 0.358),
        [0.512, 0.645, 0.259], [0.449, 0.58, 0.269], [0.347, 0.564, 0.424]], 0.024, cobalt);
    }

    // 23. Pulse hybrid. Two exposed capacitor towers feed a common bus.
    // The thin white channels are insulating spacers between bronze taps.
    function pulsar(m, mount) {
      cradle(m, mount, 0.589, 0.457, 0.137, 0.082, 0.492, pink);
      const points = [[0.479, 0.551, 0.323], [0.568, 0.554, 0.532]];
      for (const [j, c] of points.entries()) {
        const h = 0.287 + j * 0.141;
        drum(m, c, Y, [[-0.034, 0.071], [0.031, 0.088], [0.049, 0.082], [0.058, 0.07],
          [h - 0.056, 0.07], [h - 0.048, 0.086], [h - 0.018, 0.088], [h, 0.064], [h + 0.013, 0.037]],
          [p.trim, violet, p.bright, p.hull, p.metal, violet, alloy, p.trim, copper], 14);
        for (let k = 0; k < (j ? 6 : 3); k++) {
          const y = 0.072 + k * 0.05;
          m.tube(move(c, Y, y), move(c, Y, y + 0.021), 0.077, k % 2 ? ice : pink, 12);
          m.tube(move(c, Y, y + 0.021), move(c, Y, y + 0.029), 0.078, copper, 12);
        }
        for (const s of signs) {
          const foot = add(c, [s * 0.04, 0, 0.064]);
          m.tube(foot, move(foot, Y, h - 0.029), 0.009, p.metal, 6);
        }
      }
      line(m, [[0.479, 0.839, 0.323], [0.479, 0.9, 0.323], [0.499, 0.941, 0.383],
        [0.55, 1.019, 0.476], [0.568, 1.03, 0.523], [0.568, 0.978, 0.532]], 0.016, p.rubber);
      m.tube(move(points[0], Y, 0.027), move(points[1], Y, 0.027), 0.04, gold);
    }

    // 24. A compact transverse airbox with two low, serrated shoulder
    // scoops feeding an enamelled octagonal core and a central safety latch.
    function sentinel(m, mount) {
      const base = bridge(m, mount, 0.773, 0.127, 0.079, 1.012, p.enamel);
      const at = (u, v, d) => add(base, [u, 0.061 + 0.889 * v + 0.457 * d, 0.889 * d - 0.457 * v]);
      const border = [[-0.223, -0.02], [-0.156, -0.073], [0.156, -0.073],
        [0.223, -0.02], [0.212, 0.066], [0.129, 0.083], [-0.129, 0.083], [-0.212, 0.066]];
      casting(m, border, at, [[-0.114, 0.677], [-0.058, 1], [0.087, 1],
        [0.105, 0.94], [0.105, 0.764], [0.061, 0.691]],
        [p.trim, p.enamel, teal, alloy, p.hull, p.inset]);
      for (let i = -4; i <= 4; i++)
        m.tube(at(i * 0.032, -0.055, 0.081), at(i * 0.032 + 0.011, 0.061, 0.081), 0.007, alloy, 6);
      cover(m, at(0, 0.066, 0.107), Z, 0.026, 0.034, 0.039, orange);
      for (const s of signs) {
        const tab = [at(s * 0.038, 0.083, -0.035), at(s * 0.171, 0.072, -0.021),
          at(s * 0.147, 0.076, 0.061), at(s * 0.04, 0.082, 0.065)];
        m.extrude(tab, [0, 0.007, -0.004], p.hull, teal);
        for (let j = 0; j < 3; j++) {
          const u = 0.057 + j * 0.033;
          m.tube(at(s * u, 0.086 - j * 0.002, -0.027), at(s * (u + 0.01), 0.094 - j * 0.003, 0.059), 0.006, teal, 6);
        }
      }
      for (const s of signs) {
        const axis = unit([s * 0.48, 0.456, 1]), c = at(s * 0.305, 0.003, 0.08);
        bell(m, c, axis, 0.087, teal, alloy, 8);
        m.tube(at(s * 0.151, 0.002, -0.016), move(c, axis, -0.085), 0.051, p.trim);
        for (const d of [-0.026, 0, 0.026]) {
          const a = frame(c, axis);
          m.tube(a(-0.066, d, -0.013), a(0.066, d, -0.013), 0.006, gold, 6);
        }
      }
    }

    // 25. Three widely splayed, swept-back cylinders. Twin hydraulic rails
    // run along the base of each barrel up to its vented head.
    function talon(m, mount) {
      cradle(m, mount, 0.586, 0.429, 0.117, 0.073, 0.428, orange);
      const base = [0.49, 0.596, 0.433];
      const shoe = cover(m, move(base, X, 0.051), X, 0.122, 0.082, 0.158, p.carbon, orange);
      m.tube(shoe(-0.097, 0.036, 0), shoe(0.097, 0.036, 0), 0.013, gold, 7);
      for (const j of [-1, 0, 1]) {
        m.tube(shoe(j * 0.079, 0.035, -0.01), shoe(j * 0.079, 0.035, 0.024), 0.023, alloy);
        bolt(m, shoe(j * 0.079, 0.035, 0.024), X, 0.013);
      }
      for (const i of [-1, 0, 1]) {
        const b = move(base, Z, 0.075 * i);
        const top = [0.53 + 0.043 * i, 0.872 - 0.054 * i * i, 0.412 + 0.165 * i];
        const axis = unit(sub(top, b));
        m.tube(b, top, 0.046, alloy, 10, 0.052);
        for (const u of [0.57, 0.674, 0.777])
          m.tube(mix(b, top, u), mix(b, top, u + 0.046), 0.066, p.bright, 10);
        drum(m, top, axis, [[-0.04, 0.06], [0.013, 0.068],
          [0.027, 0.059], [0.039, 0.027]], [orange, p.bright, p.trim, gold], 10);
        for (const s of signs) {
          const shift = [0.051, 0, 0.024 * s];
          m.tube(add(b, shift), add(top, shift), 0.008, copper, 6);
        }
        bolt(m, move(top, axis, 0.041), axis);
      }
    }

    // 26. Annular motor. A split stator surrounds an open centre. Short
    // copper turns emerge from dark slots instead of a solid painted rotor.
    function eclipse(m, mount) {
      const base = bridge(m, mount, 0.751, 0.157, 0.082, 1, cobalt);
      const c = move(base, Y, 0.057), axis = unit([0, 1, 0.407]), at = frame(c, axis);
      const pt = (a, r, h) => at(r * Math.cos(a), r * Math.sin(a) * 0.498, h);
      const ring = (r, h) => radial(40, a => pt(a, r, h));
      const profile = [[0.131, 0.052], [0.117, 0.036], [0.117, -0.035], [0.132, -0.052],
        [0.213, -0.052], [0.213, 0.048], [0.204, 0.057], [0.188, 0.057], [0.178, 0.044], [0.131, 0.052]];
      const finish = [ice, p.hull, p.metal, p.trim, cobalt, alloy, p.bright, cyan, p.trim];
      for (let i = 0; i < finish.length; i++)
        m.grid([ring(...profile[i]), ring(...profile[i + 1])], finish[i], null, true);
      for (const a of radial(20, a => a)) {
        const path = [[0.195, -0.046], [0.226, -0.039], [0.237, -0.016], [0.235, 0.029],
          [0.222, 0.058], [0.205, 0.066], [0.177, 0.068], [0.155, 0.057], [0.149, 0.032]];
        hose(m, path.map(([r, h], j) => pt(a + j * 0.01, r, h)), 0.011, copper, 6);
      }
      for (const s of signs) {
        const p0 = add(base, [0.081 * s, -0.026, 0.001]);
        m.tube(p0, add(c, [s * 0.178, 0, 0]), 0.032, p.metal);
      }
    }

    // 27. Slanted banks nestled below the handles. The exposed rear
    // sprocket drives a visible camshaft under a row of individual rockers.
    function kestrel(m, mount) {
      cradle(m, mount, 0.612, 0.358, 0.084, 0.078, 0.422, cobalt);
      const at = (u, v, d) => [d, 0.676 + v + 0.528 * u, 0.382 + u];
      casting(m, chamfer(0.177, 0.091, 0.051), at, [[0.392, 0.78], [0.435, 1],
        [0.503, 1], [0.524, 0.891]], [alloy, cobalt, p.bright, p.carbon]);
      pulley(m, at(-0.109, 0, 0.559), X, 0.095, gold);
      const start = at(-0.113, 0.043, 0.555), end = at(0.192, 0.043, 0.555);
      m.tube(start, end, 0.016, p.bright, 10);
      for (const j of [-1, 0, 1, 2]) {
        const z = 0.04 + j * 0.061, h = j % 2 ? 0.048 : 0.024;
        m.tube(at(z - 0.008, h, 0.559), at(z + 0.018, h, 0.559), 0.037, gold, 10);
        m.tube(at(z, h, 0.542), at(z + 0.018, -0.06, 0.516), 0.009, alloy, 6);
      }
      line(m, [at(0.145, 0.022, 0.511), at(0.199, 0.041, 0.411),
        at(0.214, -0.029, 0.383), at(0.141, -0.032, 0.317)], 0.026, cyan);
    }

    // 28. Four banks of four, with inboard overdrive manifolds standing
    // above two rows of lower side heads. A wide ribbed bridge ties both
    // halves together and keeps their finned lower chambers easy to service.
    function leviathan(m, mount) {
      const base = bridge(m, mount, 0.767, 0.144, 0.078, 1.006, gold);
      const at = (x, y, z) => add(base, [x, y, z]);
      const lid = cover(m, at(0, 0.111, 0.008), Y, 0.166, 0.101, 0.138, p.hull, scarlet, gold);
      for (let i = -2; i < 3; i++)
        m.tube(lid(i * 0.051, -0.082, 0), lid(i * 0.051, 0.081, 0), 0.008, gold, 6);
      for (const s of signs) {
        const aim = unit([s * 0.764, 1, 0]);
        const coverAt = cover(m, at(s * 0.268, 0.134, 0.002), aim, 0.108, 0.062, 0.047, scarlet, alloy, gold);
        for (const t of signs) {
          m.tube(coverAt(0.084 * t, 0.028, 0), coverAt(-0.084 * t, -0.028, 0), 0.007, gold, 6);
          bolt(m, coverAt(0.077 * t, 0.029, 0.005), aim, 0.01);
        }
        for (let i = 0; i < 4; i++) {
          const z = -0.077 + i * 0.051;
          m.tube(at(s * 0.117, 0.009, z), at(s * 0.254, 0.118, z), 0.024, p.metal, 8);
        }
      }
      pair((m, mount) => {
        cradle(m, mount, 0.649, 0.473, 0.126, 0.121, 0.449, gold);
        const body = cover(m, [0.533, 0.717, 0.434], X, 0.192, 0.122, 0.129, scarlet, p.hull, gold);
        for (let i = 0; i < 4; i++) {
          const z = -0.129 + i * 0.086;
          m.tube(body(z, 0.074, 0), body(z, -0.084, 0), 0.034, alloy, 8);
          m.tube(body(z, -0.049, 0), body(z, -0.076, 0), 0.04, gold, 8);
          bolt(m, body(z, -0.078, 0), Y);
        }
        for (const z of [-0.145, 0, 0.145])
          line(m, [body(z, 0.056, 0), body(z, 0.106, 0.044), body(z, 0.149, 0.039),
            body(z, 0.172, -0.014), body(z, 0.122, -0.087)], 0.018, copper);
        line(m, [[0.464, 0.812, 0.552], [0.464, 0.918, 0.579], at(0.447, 0.069, -0.156),
          at(0.384, 0.128, -0.106), at(0.305, 0.118, -0.043)], 0.04, p.bright, gold);
      })(m, mount);
    }

    // 29. Five radial cylinders share a scalloped crankcase. Each
    // cylinder has its own fin stack, rocker cover and copper return.
    function tempest(m, mount) {
      const base = cradle(m, mount, .683, .436, .149, .133, .446, teal);
      const c = move(base, X, .067);
      drum(m, c, X, [[-.083, .091], [-.043, .137], [.029, .137],
        [.054, .115], [.06, .092]], [p.trim, cobalt, teal, p.bright, p.carbon], 20);
      for (let j = 0; j < 5; j++) {
        const a = j * tau / 5;
        const axis = [0, Math.cos(a), Math.sin(a)], tangent = cross(X, axis);
        const head = move(c, axis, .218);
        m.tube(move(c, axis, .102), head, .047, alloy, 10, .061);
        for (const d of [.144, .165, .186])
          m.tube(move(c, axis, d), move(c, axis, d + .009), .065, p.bright, 10);
        cover(m, head, axis, .069, .058, .026, teal, p.trim, ice);
        const at = (u, v, d) => move(move(move(c, X, u), tangent, v), axis, d);
        line(m, [at(.039, -.029, .094), at(.079, -.033, .117),
          at(.078, -.036, .182), at(.044, -.032, .204)], .011, copper, gold);
        m.tube(at(.045, .032, .094), at(.058, .036, .201), .009, p.metal, 6);
      }
      pulley(m, move(c, X, .086), X, .093, gold);
    }

    // The asymmetric engines carry their service equipment separately.
    // Dimensions on each casting run fore, up and out from the hood socket.
    // A lower, shorter socket keeps the rear corner clear of the rider's knee.
    function auxiliary(draw, paint, side, y, z, width, height, angle, pitch) {
      const fit = (m, mount) => {
        cradle(m, mount, y, z, width, height, .429, paint);
        draw(m, (s, h, d) => [.429 + d, y + h, z + s]);
      };
      const install = side === 1 ? fit : kit.mirror(fit);
      install.views = [[side * .522, y + .685, z, side * angle, pitch]];
      return install;
    }

    // Straight-through intake. Three bent injector pipes from an upper
    // metering rail enter the plenum through separate brass union nuts.
    function injectors(m, at) {
      cover(m, at(0, -.025, .097), X, .165, .06, .121, cobalt, alloy);
      drum(m, at(0, .107, .045), Z, [[-.155, .023], [-.126, .037], [.126, .037],
        [.151, .029]], [gold, cobalt, gold, p.trim]);
      for (const i of [-1, 0, 1]) {
        const z = .097 * i;
        line(m, [at(z, .106, .052), at(z, .115, .117), at(z, .094, .144),
          at(z, .042, .146), at(z, .005, .125), at(z, -.012, .086)], .016, p.metal, gold);
        m.tube(at(z, .068, .046), at(z, .039, .046), .029, gold, 6);
        m.tube(at(z, .049, .046), at(z, .014, .046), .019, p.graphite);
      }
    }

    // Single turbine. A spring-loaded relief valve with a visible stem.
    function relief(m, at) {
      const c = at(.045, 0, .069);
      drum(m, c, Y, [[-.111, .049], [-.09, .07], [-.047, .07], [-.036, .046],
        [.076, .046], [.083, .087], [.105, .086], [.131, .053], [.146, .026]],
        [p.trim, copper, gold, p.carbon, p.metal, scarlet, copper, p.bright, gold]);
      for (const h of [-.024, .006, .036, .066])
        m.tube(at(.045, h, .069), at(.045, h + .013, .069), .055, gold, 10);
      drum(m, at(-.093, .045, .081), Y, [[-.089, .03], [-.036, .044], [.038, .046],
        [.045, .049], [.068, .033]], [p.trim, scarlet, p.bright, copper, gold], 10);
      m.tube(at(-.093, .109, .081), at(-.093, .16, .081), .012, p.bright);
      m.tube(at(-.093, .158, .081), at(.045, .14, .07), .016, p.trim);
      for (const s of signs) bolt(m, at(-.024 + s * .069, .164 - s * .009, .075), Y);
      line(m, [at(-.093, .033, .117), at(-.093, .02, .153), at(-.076, -.047, .16),
        at(-.027, -.068, .146), at(.045, -.07, .099)], .019, scarlet, gold);
    }

    // Compressor drive. A flyball governor, with a sliding collar and
    // opposed bronze weights supported by the two forks of the yoke.
    function governor(m, at) {
      cover(m, at(0, -.042, .113), X, .117, .067, .138, violet, p.trim, gold);
      pulley(m, at(0, -.045, .149), X, .058, gold);
      drum(m, at(0, 0, .051), Y, [[.007, .057], [.034, .062], [.045, .019],
        [.17, .019], [.173, .037], [.192, .033]], [alloy, gold, p.bright, gold, violet, p.trim], 10);
      for (const s of signs) {
        const hub = at(s * .109, .096, .051);
        for (const x of [.03, .072]) {
          m.tube(at(0, .177, x), at(s * .102, .096, x), .009, gold, 6);
          m.tube(at(0, .051, x), at(s * .106, .098, x), .008, p.metal, 6);
        }
        m.blob(hub, [.039, .042, .04], copper, 10, 5);
        bolt(m, move(hub, X, .039), X, .015);
      }
    }

    // Compound turbo. Two compact intercooler cores with opposing rake.
    function cores(m, at) {
      for (const s of signs) {
        const face = (z, h, d) => at(s * (.071 + h * .21) + z, h, d);
        casting(m, chamfer(.062, .128, .02), face, [[-.017, .8], [.022, 1], [.106, 1],
          [.119, .9]], [p.hull, s < 0 ? orange : cobalt, p.metal, p.inset]);
        for (let j = -3; j <= 3; j++) {
          const h = j * .028;
          m.extrude([face(-.053, h - .007, .114), face(.053, h - .007, .114),
            face(.053, h + .007, .114), face(-.053, h + .007, .114)], [.019, .008, 0], p.bright, alloy);
        }
      }
      hose(m, [at(-.096, .106, .061), at(-.096, .145, .062), at(-.064, .165, .062),
        at(.064, .165, .062), at(.096, .145, .062), at(.096, .106, .061)], .024, copper, 7);
    }

    // Rotary motor. A crescent counterweight sits off the shaft centre.
    function eccentric(m, at) {
      const c = at(0, 0, .087);
      drum(m, c, X, [[-.112, .091], [-.084, .143], [-.028, .143], [-.017, .155],
        [0, .151], [0, .129], [-.022, .124]], [p.hull, orange, alloy, copper, p.bright, p.trim, p.inset], 24);
      const sector = (a, r, d) => at(r * Math.cos(a), r * Math.sin(a), d);
      for (let i = 0; i < 10; i++) {
        const a = i * .316 - .887, b = a + .316;
        m.extrude([sector(a, .036, .061), sector(a, .116, .061), sector(b, .116, .061),
          sector(b, .036, .061)], [.065, 0, 0], i % 2 ? orange : copper, p.trim);
        if (i % 2) bolt(m, sector(a + .158, .093, .127), X);
      }
      pulley(m, at(-.038, -.027, .121), X, .065, gold);
    }

    // Cascade. The stepped valve block meters the three induction stages.
    function metering(m, at) {
      cover(m, at(0, -.036, .114), X, .175, .058, .139, p.graphite, cobalt);
      for (let j = -1; j <= 1; j++) {
        const z = j * .109, h = .123 - j * .058;
        drum(m, at(z, 0, .069), Y, [[.006, .047], [.033, .051], [.042, .035],
          [h, .035], [h + .014, .049], [h + .036, .043], [h + .041, .023]],
          [cobalt, p.bright, cyan, alloy, cobalt, p.bright, p.hull], 10);
        bolt(m, at(z, h + .043, .069), Y);
        m.tube(at(z, -.035, .105), at(z, -.035, .143), .032, p.metal, 6, .024);
      }
      m.tube(at(-.149, -.035, .146), at(.149, -.035, .146), .013, copper);
    }

    // Axial drive. An open radial diffuser with fixed, twisted guide vanes.
    function diffuser(m, at) {
      const c = at(0, 0, .144), axis = unit([1, .2, -.22]);
      const section = frame(c, axis);
      drum(m, c, axis, [[-.183, .091], [-.117, .088], [-.097, .129], [-.071, .123],
        [-.032, .139], [-.018, .151], [0, .151], [0, .124], [-.061, .104]],
        [p.hull, p.metal, cobalt, alloy, cyan, p.bright, cobalt, p.trim, p.inset], 20);
      impeller(m, move(c, axis, -.06), axis, .108, 13, cyan);
      for (const a of radial(5, a => a)) {
        m.tube(section(.021 * Math.cos(a), .021 * Math.sin(a), -.014),
          section(.139 * Math.cos(a + .36), .139 * Math.sin(a + .36), -.008), .008, p.metal, 6);
      }
      m.tube(move(c, axis, -.06), move(c, axis, .016), .034, cobalt, 10, .026);
      bolt(m, move(c, axis, .017), axis, .015);
    }

    // Cyclone. Seven contacts feed the seven cylinders from one magneto.
    function magneto(m, at) {
      drum(m, at(0, 0, .141), X, [[-.17, .104], [-.115, .132], [-.08, .129],
        [-.072, .077], [-.016, .075], [0, .055]], [p.trim, scarlet, gold, p.carbon, p.metal, copper], 18);
      const socket = (a, r, x) => at(r * Math.cos(a), r * Math.sin(a), x);
      for (const a of radial(7, a => a)) {
        m.tube(socket(a, .111, .047), socket(a, .111, .109), .02, p.enamel);
        m.tube(socket(a, .111, .099), socket(a, .111, .131), .016, gold);
        hose(m, [socket(a, .111, .122), socket(a, .11, .143), socket(a + .074, .089, .156),
          socket(a + .219, .06, .144), socket(a + .268, .049, .118)], .009, scarlet, 6);
      }
      bolt(m, at(0, 0, .143), X, .029);
    }

    // Meridian. A slanted injection pump with three brass plunger barrels.
    function injectionPump(m, at) {
      cover(m, at(0, -.021, .1), X, .18, .078, .119, cobalt, p.carbon, orange);
      const dir = unit([.25, 1, .37]);
      for (const i of [-1, 0, 1]) {
        const a = at(i * .102 - .021, .012, .041);
        drum(m, a, dir, [[0, .04], [.062, .042], [.072, .03], [.12, .029],
          [.124, .041], [.146, .038]], [alloy, p.bright, copper, gold, orange, p.trim], 8);
        line(m, [move(a, dir, .134), move(a, dir, .181), add(a, [.063, .173, .093]),
          add(a, [.116, .154, .098]), add(a, [.124, .022, .027]), add(a, [.04, -.043, .013])], .011, gold);
        bolt(m, at(i * .102, -.031, .103), X, .019);
      }
    }

    // Deltic. Cut-away gear chest exposing the offset reduction train.
    function reduction(m, at) {
      cover(m, at(0, .011, .068), X, .183, .124, .101, p.carbon, violet, gold);
      for (const [z, y, r, n] of [[-.063, .011, .092, 14], [.092, -.011, .051, 8]]) {
        const tooth = (a, d, x) => at(z + d * Math.cos(a), y + d * Math.sin(a), x);
        drum(m, at(z, y, .122), X, [[-.069, r * .6], [-.044, r], [0, r], [0, r * .72],
          [-.016, r * .67]], [p.trim, copper, gold, alloy, p.trim], n * 2);
        for (const a of radial(n, a => a)) {
          const t = a + (n === 8 ? .41 : 0), b = .97 / n;
          m.extrude([tooth(t - b * 1.7, r - .004, .086), tooth(t - b, r + .011, .086),
            tooth(t + b, r + .011, .086), tooth(t + b * 1.7, r - .004, .086)],
          [.035, 0, 0], gold, copper);
        }
        m.tube(at(z, y, .103), at(z, y, .137), r * .392, alloy, 10);
        bolt(m, at(z, y, .139), X, .017);
      }
    }

    // Viper. Four inclined velocity stacks opposite the tuned headers.
    function trumpets(m, at) {
      const axis = unit([1, .371, -.146]);
      cover(m, at(0, 0, .088), X, .189, .078, .106, scarlet, p.carbon);
      for (let i = 0; i < 4; i++) {
        const z = -.144 + i * .096;
        bell(m, at(z, .038, .147), axis, .048, scarlet, copper, 12);
        bolt(m, at(z, -.04, .09), X);
      }
      m.tube(at(-.159, -.057, .093), at(.159, -.057, .093), .009, p.bright);
    }

    // Anvil. A second eccentric operates the upright oil pump. Its upper
    // sleeve rides between two polished guide rods below the delivery cap.
    function oilPump(m, at) {
      cover(m, at(0, -.042, .09), X, .117, .075, .13, p.trim, copper);
      pulley(m, at(-.02, -.042, .134), X, .072, copper);
      drum(m, at(.023, .008, .076), Y, [[0, .046], [.051, .067], [.086, .068],
        [.097, .056], [.15, .057], [.161, .074], [.189, .069]], [p.trim, copper, gold, alloy, gold, copper, p.hull]);
      for (const s of signs) m.tube(at(.023 + .068 * s, .016, .081), at(.023 + .068 * s, .193, .081), .01, p.bright);
      const pin = at(-.054, -.027, .153), head = at(.023, .108, .153);
      m.tube(pin, head, .014, p.metal);
      for (const q of [pin, head]) {
        m.tube(move(q, X, -.037), move(q, X, .009), .021, copper);
        bolt(m, move(q, X, .011), X);
      }
    }

    // Helios. Graduated copper fins shield a recessed golden heat sink.
    function sink(m, at) {
      const rim = [[-.173, -.046], [-.131, -.083], [.112, -.124], [.175, -.048],
        [.152, .06], [.021, .126], [-.141, .079]];
      casting(m, rim, at, [[-.024, .75], [.03, 1], [.092, 1], [.113, .94], [.113, .86], [.071, .78]],
        [p.hull, copper, gold, p.bright, alloy, p.inset]);
      for (let j = -3; j <= 3; j++) {
        const z = j * .038, h = .096 - Math.abs(j) * .014;
        m.extrude([at(z - .012, -h - z * .15, .063), at(z + .012, h - z * .15, .063),
          at(z + .026, h * .76, .13), at(z - .005, -h * .74, .141)], [0, 0, .011], gold, copper);
        m.tube(at(z - .002, -h * .75, .141), at(z + .031, h * .77, .132), .005, amber, 6);
      }
      line(m, [at(-.131, .042, .038), at(-.193, .058, .044), at(-.186, .117, .071),
        at(-.124, .138, .081), at(.054, .115, .076), at(.108, .053, .049)], .014, copper, gold);
    }

    // Pulsar. The hybrid's capacitor bank supplies this open-armature motor.
    function armature(m, at) {
      const c = at(0, 0, .079);
      drum(m, c, Z, [[-.167, .045], [-.143, .095], [-.11, .095], [-.09, .053],
        [.09, .053], [.11, .095], [.143, .095], [.167, .045]],
        [alloy, violet, p.metal, p.carbon, p.metal, violet, alloy, p.trim], 14);
      const helix = Array.from({ length: 85 }, (_, i) =>
        at(.185 * (i / 84 - .5), .063 * Math.sin(i * tau / 12), .079 + .063 * Math.cos(i * tau / 12)));
      hose(m, helix, .011, copper, 6);
      for (const s of signs) {
        const z = s * .129;
        m.tube(at(z, .073, .081), at(z, .143, .081), .019, p.enamel);
        bolt(m, at(z, .147, .081), Y, .018);
        m.tube(at(-.131, s * .059, .143), at(.131, s * .059, .143), .008, pink);
      }
      m.tube(at(-.137, .134, .081), at(.137, .134, .081), .011, gold);
    }

    // Talon. Three high-pressure feeds sweep over a mechanical regulator.
    function manifold(m, at) {
      cover(m, at(0, -.043, .088), X, .149, .055, .115, orange, p.graphite, gold);
      drum(m, at(.031, .012, .069), Y, [[-.032, .054], [.027, .057], [.082, .041],
        [.097, .075], [.131, .074], [.145, .049]], [alloy, copper, gold, orange, p.metal, p.trim], 12);
      bolt(m, at(.031, .158, .069), Y, .025);
      for (let j = -1; j <= 1; j++) {
        const z = j * .036, x = .127 + .025 * j;
        line(m, [at(.031 + z, .112, .094), at(.031 + z, .142, x), at(-.021 + z, .183, x),
          at(-.108 + z, .148, x), at(-.117 + z, .041, x), at(-.069 + z, -.046, .069)], .015, j ? copper : p.bright, gold);
      }
    }

    const auxiliaries = {
      2: auxiliary(injectors, cobalt, 1, .627, .459, .133, .079, 1.21, .46),
      3: auxiliary(relief, scarlet, -1, .656, .384, .112, .092, 1.92, .36),
      4: auxiliary(governor, violet, 1, .635, .469, .109, .072, 1.33, .29),
      5: auxiliary(cores, orange, -1, .674, .372, .109, .078, 1.91, .39),
      6: auxiliary(eccentric, orange, 1, .682, .396, .103, .096, 1.28, .31),
      7: auxiliary(metering, cobalt, -1, .641, .407, .137, .081, 1.85, .39),
      10: auxiliary(diffuser, cyan, 1, .681, .383, .113, .096, 1.96, .31),
      15: auxiliary(magneto, scarlet, -1, .693, .461, .118, .097, 1.23, .36),
      16: auxiliary(injectionPump, cobalt, 1, .627, .415, .133, .079, 1.96, .4),
      17: auxiliary(reduction, violet, -1, .657, .44, .145, .106, 1.245, .33),
      19: auxiliary(trumpets, scarlet, 1, .66, .441, .141, .079, 1.952, .39),
      20: auxiliary(oilPump, copper, -1, .648, .467, .114, .089, 1.276, .32),
      21: auxiliary(sink, gold, 1, .679, .445, .13, .086, 1.941, .413),
      23: auxiliary(armature, violet, -1, .682, .387, .129, .086, 1.118, .43),
      25: auxiliary(manifold, orange, 1, .652, .43, .132, .075, 1.913, .44),
    };
    (race.partSides ??= {}).engine = race.partViews.engine.map((_, n) => auxiliaries[n]?.views);

    const builds = [null, pair(gills), port(straight), turbine, port(belted), twins,
      port(rotary), cascade, eight, hybrid, port(axial), three, pair(blower), pair(twelve), boxer,
      cyclone, port(meridian), delta, magnetar, port(viper), anvil, port(helios), pair(typhoon),
      pulsar, sentinel, port(talon), eclipse, pair(kestrel), leviathan, pair(tempest)];
    return (mesh, mount, level, id) => {
      const shortBay = id === 30 || id === 31 || id === 35;
      builds[level](mesh, shortBay ? { ...mount, shortBay } : mount);
      auxiliaries[level]?.(mesh, mount);
    };
  };
})();
