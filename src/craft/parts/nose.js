(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, add, sub, mul, mix, unit } = tools;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], down = [0, -1, 0];
  const sides = [-1, 1];
  const samples = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const move = (q, axis, d) => add(q, mul(axis, d));

  // Each panel has its own crease. End skins share their perimeter with the
  // moulding and cap both ends, including the underside seen during a jump.
  function loft(m, rows, along, colors, end, cover = true) {
    for (let j = 0; j < colors.length; j++) {
      const k = (j + 1) % colors.length;
      m.grid(rows.map(row => [row[j], row[k]]), colors[j]);
    }
    if (cover) m.face(rows[0], end, mul(along, -1));
    m.face(rows.at(-1), end, along);
    return rows;
  }

  // Longitudinal sections [z, x, y, half beam, half height]. Flattened
  // chines and a peaked top seam give the shells a narrow moving highlight.
  function pod(m, profile, paint, rim, belt = p.trim, end = p.hull) {
    const rows = profile.map(([z, x, y, w, h]) =>
      [[-.71, -1], [.71, -1], [1, -.41], [1, .32], [.74, .82], [0, 1],
        [-.74, .82], [-1, .32], [-1, -.41]].map(([u, v]) => [x + w * u, y + h * v, z]));
    return loft(m, rows, Z, [p.carbon, belt, rim, belt, paint, paint, belt, rim, belt], end);
  }

  // The angle of attack changes along each foil. The leading edge is a
  // hard bevel, with separate upper and lower surfaces behind it.
  function foil(m, profile, paint, edge, tip = p.metal, cap = true) {
    const rows = profile.map(([x, y, back, front, h, rake = 0]) =>
      [[0, -.32], [0, .35], [.2, .82], [.54, 1], [.88, .53],
        [1, -.16], [.93, -.56], [.52, -.87], [.12, -.62]]
        .map(([u, v]) => [x, y + h * v + rake * u, back + u * (front - back)]));
    return loft(m, rows, X, [p.trim, tip, paint, paint, edge, tip, p.hull, p.carbon, p.trim], tip, cap);
  }

  // A chamfered plinth reaches into the ridge, leaving the two flanks free
  // for graphics. The load spreads out under the removable fairing.
  function foot(m, z, h, halfWidth, halfLength, accent) {
    const base = .697 - (z - 1) * .39;
    const ring = (w, y, d) => [[-1, .62], [-.72, 1], [.72, 1], [1, .62],
      [1, -.62], [.72, -1], [-.72, -1], [-1, -.62]].map(([a, b]) => [a * w, y, z + d * b]);
    const rows = [ring(.052, base, halfLength), ring(.058, h - .051, halfLength),
      ring(halfWidth, h - .024, halfLength * .81), ring(halfWidth, h, halfLength * .81)];
    for (const [j, c] of [p.hull, p.graphite, accent].entries())
      m.grid([rows[j], rows[j + 1]], c, null, true);
    m.face(rows[0], p.hull, down);
    m.face(rows[3], p.carbon, Y);
  }

  // Draw only the new part at the nominal design station, then translate
  // that rigid group onto the selected mould. familyShape applies last.
  function fit(build, depth) {
    return (m, mount) => {
      const first = m.vertices.length;
      const dz = (mount.rail.at(-1)[0] - 1.8) * depth;
      const rise = dz > 0 ? -.013 - dz * .11 : mount.tipY - .487 - dz * .28;
      build(m);
      for (let j = first; j < m.vertices.length; j += 10) {
        m.vertices[j + 1] += rise;
        m.vertices[j + 2] += dz;
      }
    };
  }

  // Garage views frame the full fitting across all forty moulds.
  (race.partViews ??= {}).nose = [
    null,
    [-0.719, 1.613, 2.752, 1.322, 1.368, 0.589, 0.017],
    [0.435, 1.91, 2.628, 1.288, 1.453, 0.544, 0.041],
    [-0.418, 2.1, 1.968, 1.367, 1.592, 0.502, 0.005],
    [0.194, 2.15, 2.007, 1.388, 1.495, 0.52, -0.005],
    [1.01, 1.98, 2.395, 1.441, 1.584, 0.58, -0.039],
    [-0.25, 2.064, 1.893, 1.378, 1.475, 0.507, 0.016],
    [0.476, 2.08, 2.315, 1.343, 1.528, 0.477, -0.019],
    [-0.357, 2.5, 2.507, 1.374, 1.544, 0.469, -0.055],
    [0.434, 2.104, 1.499, 0.887, 1.884, 0.449, -0.035],
    [-1.157, 1.964, 2.099, 1.51, 1.637, 0.655, 0.036],
    [0.35, 2.113, 2.292, 1.317, 1.618, 0.451, 0.053],
    [-0.738, 2.045, 2.241, 1.311, 1.518, 0.48, 0.038],
    [0.808, 2.16, 2.541, 1.342, 1.531, 0.477, -0.028],
    [-0.462, 2.088, 1.689, 0.847, 1.776, 0.462, -0.071],
    [1.206, 1.987, 2.105, 1.384, 1.749, 0.475, -0.025],
    [-0.31, 2.085, 2.137, 1.377, 1.552, 0.562, 0.018],
    [2.4, 1.485, 2.409, 1.667, 0.558, 0.416, 0.005],
    [0.534, 1.98, 1.375, 0.836, 1.852, 0.41, -0.019],
    [-0.258, 2.24, 3.028, 1.385, 1.607, 0.53, 0.011],
    [-1.09, 2.15, 2.445, 1.38, 1.588, 0.468, 0.035],
    [0.386, 2.208, 1.375, 0.809, 1.922, 0.429, -0.024],
    [-0.237, 2.017, 2.102, 1.447, 1.421, 0.523, 0.034],
    [-0.786, 2.115, 2.454, 1.362, 1.489, 0.499, -0.05],
    [0.304, 1.95, 1.775, 1.376, 1.548, 0.645, -0.017],
    [-0.643, 2.01, 2.384, 1.345, 1.524, 0.55, 0.078],
    [0.742, 2.235, 2.485, 1.467, 1.7, 0.529, -0.047],
    [0.705, 1.946, 1.987, 1.364, 1.61, 0.562, -0.021],
    [-0.509, 2.34, 2.617, 1.39, 1.619, 0.547, -0.052],
    [0.826, 1.962, 2.121, 1.362, 1.539, 0.437, 0.018],
  ];

  tools.noseParts = (kit) => {
    const { pair, turned, bolt, hose, alloy, gold, copper, ice, cobalt, cyan,
      pink, teal, amber, violet, scarlet, mint, orange } = kit;

    function rail(m, path, r, color, cap = p.metal) {
      hose(m, path, r, color, 6);
      for (const i of [0, path.length - 1]) {
        const d = unit(sub(path[i], path[i ? i - 1 : 1]));
        m.tube(move(path[i], d, -1.72 * r), move(path[i], d, .16 * r), 1.12 * r, cap, 7);
      }
    }

    function pin(m, q, axis, color = p.hull, r = .014) {
      m.tube(move(q, axis, -.009), move(q, axis, .004), r * 1.45, color, 9);
      bolt(m, move(q, axis, .005), axis, r);
    }

    function strut(m, a, b, r, color, collar = p.bright) {
      m.tube(a, b, r, color, 8, .77 * r);
      for (const t of [.09, .82])
        m.tube(mix(a, b, t), mix(a, b, t + .09), (1.21 - t * .25) * r, collar, 9);
    }

    // A projector is a sealed barrel with a stepped bezel, dark reflector
    // and a convex lens. Its axis can be toed out independently of the pod.
    function lamp(m, c, axis, r, rim, light, n = 14) {
      const pos = d => move(c, axis, d * r);
      m.tube(pos(-1.72), pos(-.68), .62 * r, p.carbon, n, .96 * r);
      turned(m, c, axis, [[-.75, .91], [-.35, 1], [-.14, 1.06], [.04, 1.02],
        [.1, .89], [.1, .8], [.02, .75], [-.17, .7], [-.17, .48],
        [.03, .47], [.15, .32], [.18, .16]].map(([d, w]) => [r * d, r * w]),
      [p.trim, rim, p.metal, p.bright, rim, light, p.darkGlass, p.inset, alloy, p.visor, light, ice], n);
    }

    // 1. Carbon bonnet with overlapping intake slats. A bronze hinge pin
    // threads each end of the runners, below the leading edge of each flap.
    function carbon(m) {
      pod(m, [[1.065, 0, .757, .122, .06], [1.18, 0, .745, .209, .072],
        [1.36, 0, .668, .226, .068], [1.54, 0, .596, .135, .055],
        [1.619, 0, .554, .061, .041]], p.inset, p.metal, p.carbon);
      pair(m => {
        const edge = [[.115, .799, 1.065], [.175, .822, 1.174], [.194, .752, 1.338],
          [.129, .651, 1.535], [.042, .589, 1.613]];
        rail(m, edge, .021, p.graphite, gold);
        rail(m, edge.map(q => add(q, [.012, .012, 0])), .006, ice);
        for (const q of edge.slice(1, 4)) pin(m, move(q, Y, .018), Y, copper, .009);
        for (let i = 0; i < 4; i++) {
          const z = 1.103 + .105 * i, h = .831 - .043 * i;
          const x = [.172, .191, .19, .158][i];
          foil(m, [[0, h, z, z + .099, .018, -.054], [x * .68, h, z, z + .095, .021, -.048],
            [x, h - .021, z + .047, z + .096, .015, -.024]], p.carbon, p.metal, p.trim, false);
        }
      })(m);
    }

    // 2. A continuous white shield with a recessed centre stripe. Its
    // cambered face tapers toward the latch above the stem.
    function shield(m) {
      const rows = [[1.136, .799, .132, .044], [1.236, .826, .264, .124],
        [1.365, .808, .305, .141], [1.499, .752, .255, .112],
        [1.62, .664, .153, .064], [1.743, .57, .023, .017]];
      foot(m, 1.397, .699, .084, .118, gold);
      pair(m => {
        const ribs = rows.map(([z, y, w, d]) => [[0, 0], [.094, .011], [.144, .018],
          [.55, .141], [.889, .528], [1, .859], [1, 1]].map(([u, v]) => [u * w, y - d * v, z]));
        m.grid(ribs.map(row => row.slice(0, 2)), p.hull, Y);
        m.grid(ribs.map(row => row.slice(1, 3)), gold, Y);
        m.grid(ribs.map(row => row.slice(2, 6)), p.enamel, Y);
        m.grid(ribs.map(row => row.slice(5)), cobalt, X);
        m.grid(ribs.map((row, i) => [row[6], [0, row[6][1] - .018, rows[i][0]]]), p.carbon, down);
        for (const i of [0, 5]) m.face([...ribs[i], [0, ribs[i][6][1] - .018, rows[i][0]]], p.hull, i ? Z : mul(Z, -1));
        rail(m, ribs.map(row => row[5]), .01, p.bright);
        const key = mix(ribs[2][1], ribs[3][1], .36);
        m.tube(key, add(key, [.065, .012, -.034]), .01, cobalt, 6, .004);
        m.tube(move(key, Y, .005), mix(ribs[2][0], ribs[3][0], .467), .009, gold, 6);
        for (const i of [1, 3, 4]) pin(m, ribs[i][4], unit([.51, 1, .23]), p.trim, .01);
        const flap = ribs.slice(1, 4).map(row => row[6]);
        for (let j = 0; j < 3; j++) {
          const a = mix(flap[0], flap[1], .23 + j * .27);
          m.tube(a, add(a, [.003, -.026, .063]), .008, gold, 6);
        }
      })(m);
    }

    // 3. Twin rally lamps with a forked yoke, independent pivots and
    // eyebrow guards on a single rail. There is daylight between the lamps.
    function projectors(m) {
      foot(m, 1.533, .681, .073, .082, orange);
      m.tube([-.32, .66, 1.56], [.32, .66, 1.56], .032, p.metal, 10);
      pair(m => {
        const q = [.194, .767, 1.712], axis = unit([.16, .046, 1]);
        lamp(m, q, axis, .113, orange, ice, 18);
        const path = [[.079, .674, 1.562], [.063, .764, 1.603], [.088, .853, 1.665],
          [.141, .894, 1.694], [.233, .894, 1.68], [.308, .85, 1.639], [.317, .758, 1.577],
          [.289, .662, 1.56]];
        rail(m, path, .019, p.trim, p.bright);
        m.tube([.235, .762, 1.601], [.333, .762, 1.601], .034, alloy, 10);
        pin(m, [.333, .762, 1.601], X, p.hull, .021);
        strut(m, [.046, .627, 1.505], [.233, .655, 1.56], .022, orange);
        for (const angle of [-.65, 0, .65]) {
          const q0 = [.2 + .101 * Math.sin(angle), .77 + .102 * Math.cos(angle), 1.717 - .016 * Math.sin(angle)];
          bolt(m, q0, axis, .009);
        }
      })(m);
    }

    // 4. A single arched light bridge. The black reveal between two
    // polished lips follows a parabolic opening from foot to foot.
    function arc(m) {
      foot(m, 1.475, .657, .103, .091, violet);
      m.tube([-.323, .656, 1.504], [.323, .656, 1.504], .028, alloy, 9);
      pod(m, [[1.449, 0, .666, .067, .024], [1.525, 0, .665, .117, .041],
        [1.553, 0, .665, .099, .032]], p.hull, violet, p.metal, p.inset);
      for (let j = -3; j <= 3; j++)
        m.tube([.022 * j, .645, 1.553], [.022 * j, .68, 1.553], .006, j ? p.trim : ice, 5);
      const path = samples(22, t => {
        const a = (t - .5) * Math.PI * .965;
        const point = (r, d) => [(.32 + r) * Math.sin(a), .635 + (.283 + r) * Math.cos(a),
          1.508 + d + Math.cos(a) * .054];
        return [point(-.043, -.059), point(.037, -.043), point(.046, .007),
          point(.034, .032), point(.017, .042), point(-.019, .042), point(-.034, .032), point(-.043, .011)];
      });
      const colors = [p.hull, violet, alloy, p.bright, ice, cyan, p.metal, p.carbon];
      for (let j = 0; j < 8; j++)
        m.grid(path.map(row => [row[j], row[(j + 1) % 8]]), colors[j]);
      m.face(path[0], p.carbon, down);
      m.face(path.at(-1), p.carbon, down);
      for (const i of [0, 2, 4, 18, 20, 22]) pin(m, path[i][3], Z, p.hull, .009);
      pair(m => {
        strut(m, [.071, .648, 1.48], [.284, .727, 1.51], .021, p.trim);
        m.tube([.28, .656, 1.48], [.34, .656, 1.54], .05, p.hull, 8);
        pin(m, [.34, .656, 1.54], unit([1, 0, 1]), violet, .019);
      })(m);
    }

    // 5. The dorsal spine grows out of a shark's muzzle. Recessed gills
    // and opposing rows of enamel teeth sit on the same curved cheek.
    function shark(m) {
      const rows = pod(m, [[1.206, 0, .717, .084, .081], [1.36, 0, .716, .186, .115],
        [1.533, 0, .654, .235, .127], [1.7, 0, .624, .197, .075],
        [1.818, 0, .621, .113, .049], [1.861, 0, .616, .037, .033]],
        p.graphite, p.inset, p.trim, p.enamel);
      const fin = [[-.017, .734, 1.324], [-.017, 1.006, 1.433],
        [-.017, .987, 1.477], [-.017, .864, 1.605], [-.017, .686, 1.637]];
      m.extrude(fin, [.034, 0, 0], alloy, p.carbon);
      rail(m, fin.slice(1).map(q => add(q, [.017, 0, 0])), .014, scarlet);
      pair(m => {
        for (let k = 1; k < 5; k++) {
          const corner = (s, t) => add(mix(mix(rows[k][2], rows[k][3], t),
            mix(rows[k + 1][2], rows[k + 1][3], t), s), [.002, 0, .001]);
          for (let j = 0; j < 3; j++) {
            const a = j / 3, b = a + .31;
            m.extrude([corner(a, .98), corner(b, .98), corner(b - .066, .31)], [-.007, 0, 0], p.enamel);
            m.extrude([corner(a, .01), corner(b, .01), corner(a + .097, .51)], [-.007, 0, 0], p.enamel);
          }
        }
        rail(m, rows.slice(1).map(row => row[2]), .008, scarlet);
        const eye = [.211, .715, 1.545];
        m.tube(add(eye, [-.041, 0, 0]), eye, .042, p.inset, 12);
        m.tube(eye, add(eye, [.005, 0, 0]), .027, amber, 12);
        m.tube(add(eye, [.004, 0, 0]), add(eye, [.01, 0, 0]), .016, p.visor, 10);
        rail(m, [rows[1][4], [.208, .748, 1.501], [.224, .743, 1.561], rows[3][4]], .008, p.metal);
        for (let i = 0; i < 3; i++) {
          const point = mix(rows[1][3], rows[2][3], .07 + i * .203);
          m.tube(add(point, [-.042, .051, -.035]), point, .011, p.carbon, 6, .017);
        }
      })(m);
    }

    // 6. Cobra. The flared hood is a bifurcated intake with two deep,
    // faceted sockets. Green ducts narrow down to a single central throat.
    function cobra(m) {
      foot(m, 1.423, .766, .117, .11, teal);
      pair(m => {
        const loop = [[-.105, -.056], [-.055, -.111], [.062, -.1], [.149, .048],
          [.126, .094], [-.066, .118], [-.121, .062]];
        const ring = (scale, d, x = .153, h = .795) => loop.map(([u, v]) =>
          [x + scale * u, h + scale * v, d - .19 * scale * u]);
        const rim = [ring(.42, 1.294, .064, .732), ring(.78, 1.409, .1, .771),
          ring(1.05, 1.528), ring(1, 1.566), ring(.9, 1.582), ring(.78, 1.574),
          ring(.724, 1.553), ring(.682, 1.493)];
        const colors = [p.hull, teal, alloy, gold, p.trim, mint, p.carbon];
        for (const [j, color] of colors.entries())
          m.grid([rim[j], rim[j + 1]], color, null, true);
        m.face(rim.at(-1), p.inset, Z);
        m.face(rim[0], p.graphite, mul(Z, -1));
        for (let j = 0; j < 5; j++) {
          const x = .097 + .03 * j;
          m.tube([x, .871, 1.529], [x - .04, .721, 1.497], .007, alloy, 5);
        }
        m.tube([.123, .706, 1.56], [.096, .596, 1.665], .027, p.bright, 7, .005);
        for (const j of [1, 3, 5]) pin(m, rim[3][j], Z, p.hull, .01);
        rail(m, rim.slice(0, 4).map(row => row[4]), .013, gold);
      })(m);
    }

    // 7. A triangular split beam. The side projectors sit farther aft,
    // tilted away from the headlight over the central stem.
    function rays(m) {
      foot(m, 1.494, .735, .065, .072, scarlet);
      pod(m, [[1.329, 0, .736, .046, .058], [1.476, 0, .782, .082, .098],
        [1.665, 0, .775, .073, .082]], p.enamel, scarlet, alloy);
      lamp(m, [0, .775, 1.717], Z, .077, scarlet, amber);
      pair(m => {
        strut(m, [.027, .684, 1.506], [.241, .675, 1.523], .037, p.carbon, scarlet);
        pod(m, [[1.307, .125, .704, .039, .035], [1.45, .189, .695, .072, .057],
          [1.588, .268, .671, .076, .071]], scarlet, p.enamel, p.hull);
        lamp(m, [.291, .668, 1.639], unit([.415, 0, 1]), .066, alloy, ice, 12);
        rail(m, [[.11, .724, 1.329], [.181, .751, 1.447], [.262, .742, 1.58]], .01, p.bright);
        strut(m, [.064, .794, 1.474], [.205, .724, 1.494], .017, p.metal);
      })(m);
    }

    // 8. Manta. A shallow saddle blends into curled, swept wings. The
    // leading edges converge on a pair of scoops either side of the crest.
    function manta(m) {
      foot(m, 1.521, .696, .102, .093, cobalt);
      pair(m => {
        const rows = foil(m, [[0, .728, 1.29, 1.821, .075, -.091],
          [.114, .711, 1.354, 1.865, .064, -.061], [.248, .69, 1.467, 1.833, .042, -.034],
          [.386, .689, 1.518, 1.794, .034, .012], [.514, .727, 1.472, 1.732, .032, .044],
          [.61, .811, 1.414, 1.641, .027, .019], [.647, .865, 1.438, 1.507, .014]],
        cobalt, cyan, p.bright, false);
        rail(m, rows.map(row => row[5]), .01, ice, cobalt);
        m.grid(rows.slice(1).map(row => [row[2],
          move(mix(row[2], row[3], .19), Y, .002)]), p.enamel, Y);
        pod(m, [[1.541, .087, .739, .042, .021], [1.731, .131, .713, .055, .061],
          [1.816, .161, .69, .043, .048]], cyan, alloy, cobalt, p.inset);
        for (let i = 0; i < 3; i++)
          m.tube([.13, .666 + i * .021, 1.816], [.195, .668 + i * .021, 1.816], .005, p.metal, 5);
      })(m);
    }

    // 9. Hammerhead. Wide, squared impact shoes on a low bridge attached
    // to the keel. Rubber pads alternate with recessed yellow side bands.
    function hammer(m) {
      pod(m, [[1.645, 0, .244, .049, .038], [1.804, 0, .264, .077, .042],
        [1.928, 0, .294, .099, .054]], p.enamel, gold, alloy);
      pair(m => {
        const rows = foil(m, [[0, .283, 1.821, 2.003, .064], [.182, .273, 1.793, 1.997, .059],
          [.342, .282, 1.818, 1.951, .04]], p.graphite, gold, p.hull, false);
        rail(m, rows.map(row => row[5]), .012, amber);
        pod(m, [[1.781, .318, .274, .059, .037], [1.842, .331, .296, .091, .051],
          [2.019, .332, .316, .094, .061], [2.04, .332, .316, .082, .051]],
        gold, p.rubber, p.metal, p.rubber);
        for (let j = 0; j < 4; j++) {
          const x = .275 + j * .038;
          m.tube([x, .282, 2.042], [x, .349, 2.042], .011, p.graphite, 6);
        }
        strut(m, [.059, .247, 1.745], [.306, .281, 1.887], .02, alloy, gold);
        for (const z of [1.872, 1.976]) pin(m, [.424, .305, z], X, p.hull);
        for (const j of [0, 1, 2]) {
          const x = .283 + .049 * j;
          m.tube([x, .36, 1.913], [x, .375, 2.013], .008, p.trim, 6);
        }
      })(m);
    }

    // 10. A single cambered sail with a polished headboard and a tension
    // stay on each flank. The root follows the slope of the bonnet.
    function sail(m) {
      foot(m, 1.537, .683, .124, .103, cobalt);
      const canvas = [[.666, 1.437, 1.804, .045], [.749, 1.426, 1.752, .071],
        [.863, 1.411, 1.675, .088], [.982, 1.416, 1.592, .077],
        [1.061, 1.447, 1.517, .062], [1.077, 1.461, 1.488, .061]]
        .map(([y, a, b, x]) => samples(7, t => [x - .036 * Math.sin(t * Math.PI), y, a + (b - a) * t]));
      m.grid(canvas, p.visor, X);
      const seam = (n, t) => mix(canvas[n][t], canvas[n+1][t], .18);
      for (const j of [0, 2, 4]) m.grid([canvas[j], canvas[j].map((q, k) => move(seam(j, k), X, .003))], p.enamel, X);
      rail(m, canvas.map(row => row.at(-1)), .014, p.bright, gold);
      rail(m, canvas.map(row => row[0]), .022, cobalt, gold);
      rail(m, canvas[0], .023, p.carbon);
      rail(m, canvas.map(row => row[4]), .007, gold, cobalt);
      for (const j of [1, 3]) rail(m, canvas[j], .006, p.bright, p.hull);
      m.tube([-.21, .673, 1.55], [.21, .673, 1.55], .026, alloy, 10);
      for (const s of sides) {
        const q = [s * .198, .674, 1.551];
        strut(m, q, canvas[4][0], .01, gold, p.bright);
        pin(m, q, Y, p.hull, .017);
        strut(m, q, canvas[0].at(-1), .013, cobalt);
      }
    }

    // 11. One uninterrupted blade of light on a slim swept base. The
    // exposed trailing struts allow a view through to the factory badge.
    function beam(m) {
      foot(m, 1.589, .634, .106, .073, amber);
      pair(m => {
        const rows = foil(m, [[0, .641, 1.707, 1.851, .045], [.122, .638, 1.677, 1.831, .048],
          [.283, .674, 1.548, 1.72, .037], [.382, .723, 1.469, 1.572, .027],
          [.408, .743, 1.447, 1.501, .016]], p.enamel, p.inset, p.hull, false);
        rail(m, rows.map(row => row[5]), .025, amber, p.hull);
        rail(m, rows.map(row => row[4]), .009, alloy);
        strut(m, [.06, .608, 1.562], [.327, .685, 1.566], .027, p.hull, gold);
        strut(m, [.062, .61, 1.572], [.104, .636, 1.761], .022, alloy);
        pin(m, rows[2][2], Y, p.carbon, .013);
      })(m);
    }

    // 12. Mantle. The skirt folds down each side, with a louvred outer
    // cheek, a rolled brass hem and a cut-back trailing edge.
    function mantle(m) {
      foot(m, 1.497, .737, .113, .082, teal);
      pair(m => {
        const skirt = [[1.233, .137, .773, .065], [1.394, .231, .812, .117],
          [1.523, .294, .781, .132], [1.672, .253, .754, .124], [1.779, .167, .698, .079]]
          .map(([z, w, h, drop]) => [[0, .024, 0], [.51, .072, 0], [.81, .267, .043],
            [.97, .44, .047], [1, .96, .023], [.91, 1, .016], [.37, .369, 0], [0, .288, 0]]
            .map(([u, v, d]) => [w * u, h - drop * v, z - d]));
        const palette = [teal, teal, gold, p.inset, alloy, p.carbon, p.trim];
        for (const [j, color] of palette.entries())
          m.grid(skirt.map(r => [r[j], r[j + 1]]), color, j < 4 ? [1, .4, 0] : down);
        for (const i of [0, 4]) m.face(skirt[i], p.hull, i ? Z : mul(Z, -1));
        rail(m, skirt.map(r => r[4]), .015, gold);
        rail(m, skirt.map(r => r[1]), .009, p.hull, gold);
        for (let n = 0; n < 4; n++) {
          const t = .19 + .183 * n;
          const a = mix(skirt[1][0], skirt[2][0], t);
          const b = mix(skirt[1][1], skirt[2][1], t);
          m.tube(mix(a, b, .18), mix(a, b, .83), .008, p.trim, 5);
        }
        for (let i = 1; i < 4; i++) {
          const on = (u, n) => mix(skirt[i][n], skirt[i+1][n], u);
          for (let j = 0; j < 4; j++) m.tube(on(j * .25, 3), on(j * .25 + .16, 4), .009, alloy, 6);
        }
        for (const r of skirt.slice(1, 4)) pin(m, r[2], unit([1, 1, 0]), p.hull, .009);
      })(m);
    }

    // 13. Low-observable faceting with recessed blade lights and sharply
    // folded cheeks. Every triangle has a separate flat normal.
    function stealth(m) {
      foot(m, 1.434, .752, .074, .089, p.trim);
      pair(m => {
        const rim = [[0, .801, 1.089], [.196, .769, 1.27], [.296, .705, 1.418],
          [.234, .621, 1.708], [.108, .604, 1.806], [0, .623, 1.891]];
        const crown = [.071, .877, 1.417], keel = [.073, .668, 1.489];
        const shade = [p.trim, p.graphite, p.darkGlass, p.carbon, p.hull];
        for (let i = 0; i < 5; i++) {
          m.face([crown, rim[i], rim[i+1]], shade[i], Y);
          m.face([keel, rim[i], rim[i+1]], p.hull, down);
        }
        m.face([[0, .837, 1.424], crown, rim[0]], p.hull, Y);
        m.face([[0, .837, 1.424], crown, rim.at(-1)], p.hull, Y);
        m.face([[0, .658, 1.47], keel, rim[0]], p.graphite, down);
        m.face([[0, .658, 1.47], keel, rim.at(-1)], p.graphite, down);
        const point = (i, t) => mix(rim[i], rim[i+1], t);
        rail(m, [point(2, .07), point(2, .91), rim[3], point(3, .93)], .012, p.red, p.trim);
        rail(m, [rim[0], crown, rim[5]], .009, alloy, p.trim);
        const panel = [crown, mix(crown, rim[3], .74), mix(crown, rim[4], .72)];
        m.extrude(panel, [.003, .005, .004], p.darkGlass, p.metal);
        pin(m, mix(crown, rim[1], .62), unit([.64, 1, 0]), p.hull, .012);
        m.tube(crown, rim[4], .005, p.red, 6);
        for (let j = 0; j < 3; j++) {
          const a = mix(crown, rim[2], .33 + .14 * j);
          m.tube(a, mix(a, rim[3], .34), .007, p.inset, 5, .012);
        }
      })(m);
    }

    // 14. Two swept lower splitters draw spray outwards. A ferrule at
    // each hinge carries a second tie rod back into the submerged stem.
    function katana(m) {
      pair(m => {
        const base = [.034, .196, 1.648];
        m.tube(base, [.126, .178, 1.829], .044, p.rubber, 8, .033);
        const rows = foil(m, [[.087, .173, 1.73, 1.861, .023], [.166, .182, 1.757, 1.978, .033],
          [.298, .187, 1.719, 1.98, .031], [.4, .202, 1.692, 1.896, .025],
          [.472, .248, 1.631, 1.788, .025], [.508, .314, 1.618, 1.673, .013]], p.bright, p.hull, scarlet);
        rail(m, rows.slice(1).map(row => row[1]), .009, scarlet);
        strut(m, [.061, .261, 1.722], [.319, .211, 1.803], .017, p.hull);
        const pinAt = [.139, .211, 1.82];
        pin(m, pinAt, Y, p.hull, .021);
        for (const [j, s] of [.21, .5, .76].entries()) {
          const line = k => move(mix(rows[2][k], rows[3][k], s), Y, .002);
          m.tube(line(2), line(3), .007, j ? p.carbon : p.red, 6);
        }
      })(m);
    }

    // 15. A long tapered bow ornament. A plated stem and three swept
    // feathers stand proud of the enamel base, with a bright tip insert.
    function ibis(m) {
      foot(m, 1.558, .662, .072, .102, copper);
      pod(m, [[1.382, 0, .671, .046, .044], [1.507, 0, .684, .121, .058],
        [1.699, 0, .663, .084, .083], [1.838, 0, .66, .066, .04],
        [2.002, 0, .659, .028, .023], [2.098, 0, .644, .009, .01]], p.enamel, gold, p.trim, gold);
      const neck = [[0, .717, 1.557], [0, .754, 1.65], [0, .813, 1.747], [0, .834, 1.817],
        [0, .814, 1.879], [0, .739, 1.962], [0, .65, 2.074]];
      rail(m, neck, .019, gold, p.bright);
      m.blob(neck[3], [.044, .044, .069], copper, 12, 6);
      pair(m => {
        pin(m, [.042, .844, 1.836], X, p.visor, .009);
        for (let j = 0; j < 3; j++) {
          const x = .06 + .042 * j, z = 1.81 - .059 * j;
          foil(m, [[.024, .698, z - .177, z, .028], [x, .757, z - .208, z - .055, .019],
            [x + .057, .833 - .028 * j, z - .297, z - .261, .012]],
          j === 1 ? copper : p.enamel, gold, p.bright);
        }
      })(m);
    }

    // 16. The flared elliptical aperture is open through to the hood.
    // The intake skin folds back into the throat, with a slender splitter
    // separating the two channels. Small tie plates secure the outer lip.
    function aperture(m) {
      foot(m, 1.545, .649, .083, .098, copper);
      const point = (a, r, d) => [r * .306 * Math.cos(a), .79 + .164 * r * Math.sin(a),
        1.569 + d - .048 * Math.sin(a)];
      const mould = [[.81, -.137], [.947, -.069], [1, -.014], [1, .051],
        [.954, .084], [.859, .093], [.789, .081], [.741, .044],
        [.707, -.092], [.692, -.137], [.81, -.137]];
      const finish = [p.hull, copper, p.trim, copper, p.bright, amber, p.graphite, p.hull, alloy, copper];
      const rings = mould.map(([r, d]) => Array.from({length: 28}, (_, i) => point(i * Math.PI / 14, r, d)));
      for (const [j, color] of finish.entries()) m.grid([rings[j], rings[j + 1]], color, null, true);
      for (let j = 0; j < 10; j++)
        pin(m, point(j * Math.PI / 5, .905, .089), Z, p.hull, .009);
      foil(m, [[-.235, .789, 1.482, 1.609, .026], [0, .775, 1.433, 1.682, .022],
        [.235, .789, 1.482, 1.609, .026]], p.carbon, copper);
      for (const s of sides) strut(m, [.041 * s, .627, 1.48], [.235 * s, .694, 1.547], .021, alloy);
    }

    // 17. A short wraparound windscreen fits in the narrow gap between
    // the steering lock and the cross-deck engine. The asymmetric lip
    // turns up at the left. Both clamps attach to the stock flyscreen.
    function sirocco(m, { canopyY }) {
      const curve = u => {
        const x = .226 * u, z = .596 - .025 * u * u;
        const low = canopyY - .037 - .073 * u * u;
        const high = canopyY + .214 - .082 * u * u - .044 * u;
        return [[x * .88, low, z - .012], [x, low + .037, z],
          [x * 1.025, high - .027, z - .027], [x, high, z - .043]];
      };
      const rows = samples(18, t => curve(t * 2 - 1));
      m.grid(rows.map(row => row.slice(0, 2)), p.hull, Z);
      m.grid(rows.map(row => row.slice(1, 3)), p.visor, Z);
      m.grid(rows.map(row => row.slice(2)), p.darkGlass, Z);
      rail(m, rows.map(row => row[3]), .008, gold);
      rail(m, rows.map(row => row[1]), .009, p.bright);
      // Short alignment marks on the driver-facing surface. Their ends
      // sink into the pane to stay flush after fitting the longer moulds.
      for (const i of [2, 3, 4, 5, 6, 12, 13, 14, 15, 16]) {
        const tick = t => move(mix(rows[i][1], rows[i][2], t), Z, -.002);
        m.tube(tick(.08), tick(i % 2 ? .18 : .27), .0035, i % 2 ? p.metal : ice, 5);
      }
      for (const i of [0, 18]) {
        const s = i ? 1 : -1;
        rail(m, rows[i], .014, p.trim);
        const a = [.154 * s, canopyY - .093, .563];
        strut(m, a, rows[i][1], .019, p.graphite);
        pin(m, rows[i][1], Z, gold);
        pin(m, rows[i][2], Z, p.carbon, .009);
        for (let j = 0; j < 3; j++) {
          const pt = curve(s * (.27 + .114 * j))[1];
          bolt(m, move(pt, Z, .007), Z, .009);
        }
      }
    }

    // 18. An offshore guard, two roll hoops around a perforated central
    // chin with elastic corner pads. Low enough to clear the factory lamps.
    function warden(m) {
      pod(m, [[1.6, 0, .207, .063, .052], [1.782, 0, .23, .102, .042],
        [1.947, 0, .272, .184, .059], [1.975, 0, .278, .161, .054]], orange, p.metal, p.trim, p.inset);
      pair(m => {
        const loop = h => [[.054, .208 + h, 1.666], [.204, .214 + h, 1.739],
          [.314, .229 + h, 1.852], [.312, .242 + h, 1.908], [.252, .252 + h, 1.991],
          [.119, .257 + h, 2.02], [0, .261 + h, 2.022]];
        const floor = loop(-.049), top = loop(.059);
        rail(m, floor, .021, alloy, p.trim);
        rail(m, top, .024, orange, p.hull);
        for (const j of [1, 2, 4, 5]) {
          const wide = j === 2 || j === 4;
          m.tube(floor[j], top[j], wide ? .044 : .022, wide ? p.rubber : p.bright, 9);
          pin(m, top[j], Y, p.trim, .014);
        }
        for (let j = 0; j < 3; j++) {
          const x = .021 + .042 * j;
          m.tube([x, .222, 1.975], [x, .311, 1.975], .011, p.metal, 6);
        }
        for (const t of [.18, .427, .674])
          m.tube(mix(top[4], top[5], t), mix(top[4], top[5], t + .12), .026, p.enamel, 8);
        m.tube(move(top[4], Z, .043), move(floor[4], Z, .043), .009, amber, 6);
      })(m);
    }

    // 19. High gull canard. The centre section rests on a pair of tall
    // aluminium pylons. Outboard flaps peel away from the trailing edge.
    function albatross(m) {
      foot(m, 1.568, .646, .122, .078, cobalt);
      pair(m => {
        const root = [.071, .634, 1.571];
        strut(m, root, [.213, .833, 1.541], .041, alloy, cobalt);
        strut(m, root, [.336, .865, 1.629], .022, cobalt);
        const rows = foil(m, [[0, .784, 1.426, 1.631, .04], [.152, .808, 1.448, 1.698, .04],
          [.314, .884, 1.522, 1.753, .028], [.401, .894, 1.569, 1.778, .026],
          [.592, .809, 1.652, 1.806, .022], [.71, .791, 1.694, 1.819, .014]],
        p.enamel, cobalt, cyan, false);
        rail(m, rows.slice(2).map(row => row[5]), .011, ice);
        foil(m, [[.298, .869, 1.46, 1.545, .019], [.514, .793, 1.517, 1.614, .014],
          [.653, .767, 1.6, 1.693, .011]], cobalt, p.metal, p.hull);
        strut(m, [.562, .794, 1.576], [.562, .811, 1.677], .013, p.trim);
        for (const j of [1, 2, 3]) pin(m, rows[j][3], Y, p.trim, .011);
        for (const t of [.24, .38, .52]) {
          const a = mix(rows[3][2], rows[4][2], t);
          const b = mix(rows[3][4], rows[4][4], t + .17);
          m.tube(a, b, .008, cobalt, 5, .012);
        }
      })(m);
    }

    // 20. A stepped comb traces the long raised spine. Alternating machined
    // teeth lock into a rubber insert above the polished leading edge.
    function sawfish(m) {
      const rows = pod(m, [[1.024, 0, .783, .063, .061], [1.178, 0, .768, .083, .076],
        [1.392, 0, .69, .083, .065], [1.636, 0, .632, .06, .048],
        [1.894, 0, .614, .042, .036], [2.043, 0, .616, .018, .027]],
      p.carbon, amber, p.metal, gold);
      rail(m, rows.map(row => row[5]), .017, p.trim, gold);
      pair(m => {
        for (let j = 0; j < 7; j++) {
          const u = j / 6, z = 1.154 + .121 * j, h = .806 - .197 * u;
          const root = .033 * (1 - u), w = .197 - .098 * u;
          foil(m, [[root, h, z - .082, z + .032, .027], [w * .67, h + .023, z - .109, z - .018, .018],
            [w, h + .043, z - .136, z - .109, .01]], j % 2 ? alloy : p.bright,
          gold, p.hull, j !== 6);
          pin(m, [w * .46, h + .032, z - .034], Y, p.hull, .008);
        }
      })(m);
    }

    // 21. Two streamlined wave-piercing shoes ride on short outriggers.
    // Raised runners along their outer chines deflect water downwards.
    function fathom(m) {
      pair(m => {
        const rows = pod(m, [[1.612, .25, .207, .039, .035], [1.752, .292, .217, .093, .092],
          [1.921, .32, .224, .099, .093], [2.043, .306, .214, .077, .078],
          [2.136, .282, .174, .042, .034], [2.174, .261, .18, .008, .016]],
        cyan, p.hull, p.carbon, p.metal);
        rail(m, rows.map(row => row[2]), .012, ice, cobalt);
        rail(m, rows.map(row => row[5]), .016, p.trim);
        strut(m, [.021, .19, 1.634], [.29, .222, 1.768], .036, alloy);
        strut(m, [.044, .261, 1.738], [.285, .245, 1.92], .025, cobalt);
        for (const j of [1, 2, 3]) pin(m, rows[j][4], unit([1, 1, 0]), p.hull, .012);
        foil(m, [[.299, .202, 1.867, 2.031, .028], [.454, .154, 1.911, 2.016, .015]],
          p.enamel, p.hull, alloy);
      })(m);
    }

    // 22. Split wave screens. A wide gap between their top corners keeps
    // the course in view, and each pane has its own articulated bottom rail.
    function vela(m) {
      foot(m, 1.335, .754, .074, .1, cyan);
      pair(m => {
        const panel = samples(10, u => {
          const x = .044 + .239 * u, z = 1.321 + .103 * u * u;
          const h = .831 + .167 * Math.sin(u * 1.91) - .019 * u;
          return [[x, .744 - .05 * u, z], [x, .787 - .055 * u, z + .009],
            [x + .064 * u, h - .012, z + .099 + .066 * u],
            [x + .061 * u, h, z + .091 + .069 * u]];
        });
        m.grid(panel.map(r => r.slice(0, 2)), p.hull, Z);
        m.grid(panel.map(r => r.slice(1, 3)), p.visor, Z);
        m.grid(panel.map(r => r.slice(2)), p.bright, Z);
        rail(m, panel.map(r => r[3]), .011, cyan);
        rail(m, panel.map(r => r[0]), .02, alloy, p.trim);
        rail(m, [panel[10][0], panel[10][1], panel[10][3]], .019, p.carbon);
        strut(m, [.061, .731, 1.365], panel[9][0], .023, p.trim);
        pin(m, panel[10][0], X, p.carbon, .022);
        for (const j of [1, 4, 7, 9]) pin(m, panel[j][1], Z, gold, .009);
      })(m);
    }

    // 23. An offset duct banks across the bonnet from the right. Air
    // enters through a canted scoop on the left with three pitched vanes.
    function chicane(m) {
      foot(m, 1.433, .739, .083, .117, pink);
      const rows = pod(m, [[1.155, .146, .748, .063, .038], [1.268, .15, .769, .1, .069],
        [1.384, .089, .739, .114, .091], [1.508, -.061, .732, .141, .084],
        [1.603, -.191, .742, .15, .088], [1.718, -.238, .768, .154, .119]],
      violet, p.bright, p.hull, p.inset);
      for (const j of [4, 6]) rail(m, rows.map(row => row[j]), .011, j === 4 ? pink : ice);
      rail(m, rows[4].slice(2, 8), .014, alloy, p.trim);
      for (let j = 0; j < 4; j++) {
        const t = .16 + .173 * j;
        const a = mix(rows[2][4], rows[3][4], t);
        const b = mix(rows[2][5], rows[3][5], t + .052);
        m.tube(a, b, .008, p.hull, 6);
      }
      for (let j = 0; j < 3; j++) {
        const y = .706 + j * .059, w = j === 1 ? .148 : .124;
        foil(m, [[-.238 - w, y, 1.701, 1.749, .012], [-.238 + w, y + .021, 1.702, 1.758, .012]],
          alloy, pink, p.metal);
      }
      strut(m, [-.041, .593, 1.515], [-.29, .707, 1.628], .024, alloy, pink);
      m.tube([-.392, .797, 1.712], [-.389, .857, 1.633], .024, p.trim, 8);
      for (const k of [3, 5, 7]) pin(m, rows.at(-1)[k], Z, p.carbon, .012);
    }

    // 24. A tall bank of adjustable slats on side bearings. The open slots
    // reveal two diagonal braces and the coloured locking quadrants.
    function shutter(m) {
      foot(m, 1.591, .629, .123, .077, scarlet);
      m.tube([-.204, .636, 1.591], [.204, .636, 1.591], .033, p.trim, 8);
      pair(m => {
        const at = (u, x = .185) => [x, .644 + .309 * u, 1.661 - .193 * u];
        strut(m, [.052, .617, 1.563], at(.77), .017, alloy);
        strut(m, [.185, .625, 1.571], at(0), .024, p.metal);
        const plate = [at(-.026), add(at(-.026), [0, 0, -.087]),
          add(at(.943), [0, 0, -.069]), at(1.02)];
        m.extrude(plate, [.024, 0, 0], scarlet, p.hull);
        for (let i = 0; i < 5; i++) {
          const t = .072 + .207 * i;
          const [, y, z] = at(t);
          foil(m, [[0, y, z - .084, z + .041, .013, -.023],
            [.2, y + .004, z - .074, z + .015, .014, -.013]], i === 4 ? scarlet : p.graphite, p.bright, alloy, false);
          pin(m, [.21, y, z - .025], X, p.hull, .013);
        }
        rail(m, [at(0), at(.52), at(1)], .012, p.red, p.trim);
      })(m);
    }

    // 25. Three overlapping armour plates wrap around the sloped hood.
    // Bolts and small inspection lights sit in the scallops at the edges.
    function aegis(m) {
      foot(m, 1.444, .748, .109, .11, copper);
      for (let i = 0; i < 3; i++) {
        const z = 1.14 + .177 * i, y = .777 - .054 * i, w = [.182, .27, .231][i];
        const rows = pod(m, [[z, 0, y, w * .769, .056], [z + .076, 0, y, w, .102],
          [z + .189, 0, y - .021, w, .086], [z + .237, 0, y - .037, w * .78, .049]],
        i === 1 ? copper : p.metal, p.hull, alloy, p.carbon);
        const lip = rows[2];
        rail(m, lip.slice(3, 8), .011, i === 1 ? gold : p.bright);
        m.tube(rows[1][5], lip[5], .014, p.hull, 7);
        for (const s of sides) {
          pin(m, rows[1][s === 1 ? 4 : 6], Y, p.hull, .013);
          const x = (w + .003) * s;
          m.tube([x, y + .017, z + .099], [x, y - .003, z + .165], .009, amber, 6);
        }
      }
      pair(m => {
        const ear = pod(m, [[1.483, .191, .683, .043, .048],
          [1.587, .269, .728, .083, .079], [1.684, .292, .754, .074, .063],
          [1.764, .294, .781, .056, .027]], p.metal, copper, p.hull, p.carbon);
        rail(m, ear.map(row => row[4]), .013, gold, p.trim);
        m.tube([.255, .781, 1.764], [.332, .781, 1.764], .011, amber, 6);
        pin(m, ear[1][3], X, p.trim, .014);
      })(m);
      lamp(m, [0, .635, 1.763], Z, .043, copper, amber, 12);
    }

    // 26. Canted fins on deeply swept triangular roots. A torsion link and
    // three cut-in steps stiffen the pressure side of each vertical blade.
    function cormorant(m) {
      foot(m, 1.57, .635, .123, .092, teal);
      pair(m => {
        foil(m, [[0, .629, 1.477, 1.743, .037], [.164, .65, 1.509, 1.811, .033],
          [.307, .709, 1.522, 1.754, .026]], p.hull, teal, p.bright, false);
        const levels = [[.268, .684, 1.494, 1.806], [.336, .779, 1.57, 1.817],
          [.41, .902, 1.665, 1.861], [.487, 1.007, 1.787, 1.904], [.498, 1.018, 1.84, 1.89]];
        const rows = levels.map(([x, h, a, b]) =>
          [[-.019, .13], [-.019, .76], [0, 1], [.022, .76], [.018, .15], [0, 0]]
            .map(([u, t]) => [x + u, h, a + (b - a) * t]));
        loft(m, rows, Y, [p.hull, p.metal, teal, p.darkGlass, teal, p.carbon], p.bright);
        rail(m, rows.map(r => r[2]), .013, mint);
        for (const j of [0, 1, 2]) {
          const a = mix(rows[j][4], rows[j+1][4], .41);
          const b = mix(rows[j][3], rows[j+1][3], .16);
          m.tube(a, b, .009, p.bright, 6, .015);
        }
        strut(m, [.132, .666, 1.591], [.357, .823, 1.718], .016, gold);
        pin(m, rows[1][3], X, p.trim, .014);
      })(m);
    }

    // 27. The two halves of the polarising dome meet under a polished
    // meridian. A hinged gold shade casts a crescent over the lens.
    function sundial(m) {
      foot(m, 1.572, .656, .122, .089, gold);
      const c = [0, .696, 1.596];
      const point = (a, t, d = 0) => {
        const r = Math.cos(t);
        return [(.231 + d) * Math.sin(a) * r, c[1] + (.208 + d) * Math.sin(t),
          c[2] + (.218 + d) * Math.cos(a) * r];
      };
      turned(m, c, Y, [[-.065, .135], [-.034, .209], [-.009, .246], [.016, .248],
        [.022, .23]], [p.trim, p.graphite, gold, p.bright, p.hull], 24);
      const dome = samples(8, t => Array.from({length: 24}, (_, j) => point(j * Math.PI / 12, .077 + t * 1.435)));
      m.grid(dome, p.visor, null, true);
      m.face(dome.at(-1), p.darkGlass, Y);
      rail(m, samples(18, t => point(0, t * Math.PI, .002)), .01, p.bright);
      rail(m, samples(18, t => point(Math.PI * .5, t * Math.PI, .002)), .014, gold);
      const shade = samples(14, t => {
        const a = (t - .5) * 2.92;
        return [point(a, .41, .002), point(a, .529, .033), point(a, .73, .004)];
      });
      m.grid(shade, gold, [0, 1, 1]);
      rail(m, shade.map(row => row[1]), .009, amber);
      for (let j = -5; j <= 5; j++) {
        const a = j * Math.PI / 12, axis = [Math.sin(a), 0, Math.cos(a)];
        pin(m, move(c, axis, .245), axis, p.trim, .01);
      }
      for (const s of sides) {
        const q = move(c, X, .223 * s);
        m.tube(q, move(q, X, .038 * s), .043, p.trim, 10, .032);
        pin(m, move(q, X, .038 * s), mul(X, s), p.bright, .017);
      }
    }

    // 28. A three-pronged prow. Horns sweep forward around the long keel
    // while a second set of small winglets folds up from the shoulder.
    function valkyrie(m) {
      foot(m, 1.512, .726, .142, .129, gold);
      const spike = pod(m, [[1.262, 0, .753, .051, .062], [1.477, 0, .774, .134, .114],
        [1.644, 0, .746, .122, .097], [1.838, 0, .662, .061, .065],
        [2.063, 0, .64, .014, .02]], p.enamel, gold, p.darkGlass, gold);
      rail(m, spike.map(row => row[5]), .013, gold);
      pair(m => {
        const bridge = foil(m, [[.066, .719, 1.368, 1.626, .051], [.208, .735, 1.49, 1.696, .047],
          [.333, .728, 1.582, 1.721, .038]], violet, p.bright, gold);
        rail(m, bridge.map(row => row[5]), .012, ice);
        const horn = pod(m, [[1.512, .264, .711, .039, .04], [1.62, .332, .754, .084, .072],
          [1.76, .346, .768, .069, .089], [1.891, .307, .728, .046, .044],
          [1.971, .247, .682, .008, .016]], p.enamel, violet, gold, p.metal);
        rail(m, horn.map(row => row[5]), .01, ice, gold);
        const plume = foil(m, [[.286, .776, 1.514, 1.759, .024],
          [.379, .861, 1.461, 1.654, .021], [.488, .92, 1.509, 1.558, .017]],
        p.darkGlass, gold, violet);
        rail(m, plume.map(row => row[1]), .01, violet, p.bright);
        pin(m, horn[1][3], X, p.trim, .018);
        strut(m, [.073, .682, 1.574], [.325, .715, 1.807], .017, p.metal, gold);
        for (const i of [1, 2]) pin(m, spike[i][4], Y, violet, .012);
      })(m);
    }

    // 29. A raised bridge spans two projector nacelles. The gap below
    // the bridge leaves the central ridge of the bonnet exposed.
    function mariner(m) {
      foot(m, 1.508, .724, .102, .084, teal);
      pair(m => {
        const arm = foil(m, [[0, .736, 1.412, 1.602, .035], [.104, .797, 1.43, 1.605, .042],
          [.205, .801, 1.474, 1.618, .037], [.31, .741, 1.512, 1.659, .031]],
          p.darkGlass, teal, p.bright, false);
        rail(m, arm.map(row => row[4]), .009, mint, p.metal);
        const shell = pod(m, [[1.274, .249, .767, .039, .035], [1.476, .299, .728, .102, .078],
          [1.626, .323, .699, .111, .091], [1.734, .318, .676, .09, .08]],
          teal, p.bright, p.carbon);
        rail(m, shell.map(row => row[5]), .013, gold);
        lamp(m, [.321, .677, 1.787], unit([.118, .031, 1]), .081, teal, mint, 18);
        const wing = foil(m, [[.233, .667, 1.46, 1.724, .021], [.364, .658, 1.532, 1.793, .026],
          [.477, .714, 1.637, 1.753, .013]], p.carbon, mint, p.bright);
        rail(m, wing.map(row => row[5]), .009, ice);
        strut(m, [.053, .672, 1.481], [.314, .634, 1.65], .022, alloy, gold);
        pin(m, shell[2][3], X, p.trim, .017);
      })(m);
    }

    // The lower splitters and fenders index from the keel rather than the
    // fairing ridge. This also keeps their leading edge below the neon rail.
    function keel(build) {
      return (m, mount) => {
        const first = m.vertices.length;
        const [tip, , y] = mount.rail.at(-1);
        build(m);
        for (let j = first; j < m.vertices.length; j += 10) {
          m.vertices[j + 1] += y - .409;
          m.vertices[j + 2] += tip - 1.8;
        }
      };
    }

    const builds = [null, fit(carbon, 0), fit(shield, .23), fit(projectors, .49), fit(arc, .26),
      fit(shark, .35), fit(cobra, .22), fit(rays, .28), fit(manta, .22), keel(hammer),
      fit(sail, .29), fit(beam, .41), fit(mantle, .39), fit(stealth, .28),
      keel(katana), fit(ibis, .68), fit(aperture, .41), sirocco, keel(warden),
      fit(albatross, .23), fit(sawfish, .12), keel(fathom), fit(vela, .11),
      fit(chicane, .34), fit(shutter, .38), fit(aegis, .29), fit(cormorant, .47),
      fit(sundial, .52), fit(valkyrie, .31), fit(mariner, .48)];
    return (mesh, mount, level, id) => builds[level](mesh, mount, id);
  };
})();
