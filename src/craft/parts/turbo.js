(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, add, sub, mul, mix, unit, cross } = tools;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const tau = 2 * Math.PI;
  const signs = [-1, 1];
  const railShoe = { floor: .297, inside: .092, edge: .063, stud: .049, inlet: .023, inset: .009 };
  const twinShoe = { floor: .34, inside: .043, edge: .028, stud: .022, inlet: .008, inset: .002 };
  const polar = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * tau / n, i));
  const move = (point, dir, d) => add(point, mul(dir, d));
  const local = (origin, axis) => {
    const u = unit(cross(Math.abs(axis[1]) > 0.9 ? Z : Y, axis));
    const v = cross(axis, u);
    return (x, y, d) => add(add(origin, mul(axis, d)), add(mul(u, x), mul(v, y)));
  };

  // The initial camera shows the primary intake. The matching pressure
  // circuit has a separate mark where the two sides differ.
  (race.partViews ??= {}).turbo = [
    null,
    [1.315, 1.8, 1.977, 1.339, -0.649, 0.452, 0.753],
    [-2.219, 1.88, 1.958, 1.293, -0.823, 0.409, -0.777],
    [-0.83, 1.836, 2.16, 1.561, 1.157, 0.433, -0.445],
    [1.84, 1.782, 2.362, 1.352, -0.924, 0.37, 0.764],
    [-2.143, 1.976, 2.006, 1.416, -0.64, 0.51, -0.756],
    [1.326, 1.814, 2.181, 1.61, 1.25, 0.462, 0.469],
    [1.99, 2.035, 2.061, 1.393, -0.84, 0.484, 0.732],
    [-2.665, 1.847, 1.78, 1.27, -0.833, 0.465, -0.747],
    [0.398, 2.01, 2.307, 1.581, 1.116, 0.544, 0],
    [2.065, 1.877, 1.992, 1.346, -0.852, 0.45, 0.752],
    [-0.899, 1.825, 2.18, 1.588, 1.1, 0.448, -0.538],
    [-2.237, 2.028, 1.95, 1.41, -0.924, 0.509, -0.773],
    [1.992, 1.94, 2.098, 1.427, -0.828, 0.502, 0.744],
    [-1.956, 1.935, 2.124, 1.393, -0.799, 0.416, -0.771],
    [-0.531, 1.31, 3.058, 1.517, 1.157, 0.448, -0.565],
    [2.056, 2.041, 2.012, 1.444, -0.8, 0.535, 0.72],
    [2.192, 1.89, 1.877, 1.324, -0.837, 0.463, 0.787],
    [-1.274, 2.098, 2.125, 1.404, -0.814, 0.444, -0.793],
    [-1.938, 2.025, 1.983, 1.423, -0.824, 0.529, -0.724],
    [0.029, 1.678, 2.825, 1.615, 1.057, 0.485, 0],
    [1.281, 1.909, 2.07, 1.382, -0.838, 0.464, 0.782],
    [0.288, 1.907, 2.354, 1.592, 1.088, 0.477, 0.597],
    [-1.377, 2.052, 2.365, 1.454, -0.845, 0.455, -0.773],
    [2.401, 1.859, 2.082, 1.352, -0.834, 0.483, 0.757],
    [-0.736, 1.93, 2.306, 1.624, 1.162, 0.461, -0.465],
    [-2.063, 2.122, 2.231, 1.422, -0.808, 0.467, -0.752],
    [1.809, 2.125, 2.294, 1.462, -0.843, 0.47, 0.743],
    [-1.893, 2.153, 2.238, 1.445, -0.869, 0.475, -0.762],
    [1.961, 1.889, 2.139, 1.392, -.815, .413, .827],
  ];

  tools.turboParts = (kit) => {
    const { turned, hose, bolt, pair, compressor, impeller, alloy, gold, copper,
      ice, cobalt, cyan, pink, violet, teal, amber, scarlet, mint, orange } = kit;

    // A turned blank with a closed back. The stock lathe caps only its last
    // ring. Match its angular datum so machining a bevel leaves no pinholes.
    function lathe(m, center, axis, rings, colors, n = 16) {
      const [d, r] = rings[0];
      const at = local(center, axis);
      m.face(polar(n, a => at(r * Math.cos(a), r * Math.sin(a), d)), colors[0], mul(axis, -1));
      turned(m, center, axis, rings, colors, n);
    }

    // Broad swept paddles with a high-pitch root and a capped central nut,
    // used in the low-pressure bells instead of a narrow radial impeller.
    function paddles(m, center, axis, r, count, trim) {
      const at = local(center, axis), pitch = tau / count;
      const point = (t, u, d) => at(r * u * Math.cos(t), r * u * Math.sin(t), r * d);
      for (let i = 0; i < count; i++) {
        const blade = [[0.171, 0, 0.41], [0.399, -0.15, 0.58], [0.735, -0.09, 0.484],
          [0.908, 0.07, 0.351], [0.96, 0.201, 0.114]].map(([u, a, w]) => {
          const t = (i + a) * pitch;
          return [point(t, u, 0.04), point(t + 0.84 * pitch * w, u, 0.27 - 0.129 * u),
            point(t + pitch * w, u, 0.23 - 0.124 * u)];
        });
        m.grid(blade.map(row => row.slice(0, 2)), p.bright, axis);
        m.grid(blade.map(row => row.slice(1)), trim, axis);
      }
      lathe(m, center, axis, [
        [-0.08 * r, 0.274 * r], [0.24 * r, 0.272 * r],
        [0.305 * r, 0.214 * r], [0.315 * r, 0.167 * r],
      ], [alloy, p.metal, trim, p.hull], 10);
      m.tube(at(0, 0, r * 0.294), at(0, 0, r * 0.387), r * 0.13, p.bright, 6);
    }

    // Straight-cut stators surrounding a swept second row and a long,
    // pointed spinner. The vanes land inside the dark annular casing.
    function stators(m, center, axis, r, count, trim) {
      const at = local(center, axis), pitch = tau / count;
      const point = (t, u, d) => at(r * u * Math.cos(t), r * u * Math.sin(t), r * d);
      for (let i = 0; i < count; i++) {
        const t = i * pitch;
        const section = (u, a, h) => [point(t + a, u, 0.01), point(t + a + 0.63 * pitch, u, h)];
        m.grid([section(0.297, -0.182, 0.215), section(0.611, 0, 0.186),
          section(0.969, 0, 0.152)], i % 2 ? p.metal : p.bright, axis);
      }
      lathe(m, center, axis, [
        [-0.056 * r, 0.394 * r], [0.163 * r, 0.384 * r], [0.204 * r, 0.347 * r],
        [0.214 * r, 0.302 * r], [0.411 * r, 0.193 * r], [0.55 * r, 0.055 * r],
      ], [trim, p.bright, p.trim, trim, p.bright, p.metal], 12);
    }

    function wheel(m, center, axis, r, paint, trim, blades, depth = 0.55, rotor = impeller) {
      const n = r > 0.14 ? 20 : 16;
      lathe(m, center, axis, [
        [-depth * r, 0.83 * r], [-depth * r * 0.6, r], [-0.065 * r, r],
        [0.017 * r, 0.947 * r], [0.018 * r, 0.852 * r], [-0.02 * r, 0.815 * r],
        [-0.158 * r, 0.788 * r],
      ], [p.trim, paint, p.metal, trim, p.bright, p.hull, p.inset], n);
      rotor(m, move(center, axis, -0.155 * r), axis, 0.78 * r, blades, paint);
    }

    function line(m, path, r, paint, collar = p.bright) {
      hose(m, path, r, paint, r < 0.02 ? 6 : 10);
      for (const [a, b] of [[path[0], path[1]], [path.at(-1), path.at(-2)]]) {
        m.tube(a, mix(a, b, 0.46), r * 1.153, p.rubber, 8);
        m.tube(mix(a, b, 0.33), mix(a, b, 0.51), r * 1.21, collar, 8);
      }
    }

    function link(m, a, b, r, paint = alloy, trim = p.bright) {
      m.tube(a, b, r, paint, 8, r * 0.91);
      for (const t of [0.12, 0.76])
        m.tube(mix(a, b, t), mix(a, b, t + 0.113), r * 1.137, trim, 8);
    }

    // Faceted sandwich panel. Shape coordinates are [fore, up] in the
    // vehicle frame. The first face is inboard of the coloured service lid.
    function cheek(m, x, outline, thickness, top, edge = p.carbon) {
      m.extrude(outline.map(([z, y]) => [x, y, z]), [thickness, 0, 0], top, edge);
    }

    // A duct with a hard crease along each corner. Sweep successive scaled
    // versions of a convex aperture out through a rolled lip and back inside.
    function intake(m, center, axis, outline, depth, paint, trim) {
      const at = local(center, axis);
      const shells = [[0.59, -depth], [1, -0.023], [0.985, 0], [0.85, 0], [0.756, -0.068]];
      const rows = shells.map(([k, d]) => outline.map(([x, y]) => at(k * x, k * y, d)));
      const shades = [paint, p.metal, trim, p.hull];
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i - 1], b = rows[i];
        for (let j = 0; j < a.length; j++) {
          const k = (j + 1) % a.length;
          m.face([a[j], a[k], b[k], b[j]], shades[i - 1]);
        }
      }
      m.face(rows[0], p.graphite, mul(axis, -1));
      m.face(rows.at(-1), p.inset, axis);
      return at;
    }

    // Both feet of a pressure circuit sit on the narrow crest of the rail.
    // Their stations converge ahead of the side cases. Limit the inboard
    // offset so the rider's heel clears the heads of the bolts on landing.
    function foot(m, mount, z, half, paint) {
      const beam = mount.rail[3][1];
      const { floor, inside, edge, stud, inlet, inset } = mount.shoe;
      const twin = mount.shoe === twinShoe;
      const w = twin ? Math.max(.544, beam - .083) : beam;
      if (twin) z = -.585 + (z + .708) * .32;
      const corners = [
        [-inside, -0.81], [-edge, -1], [0.01, -0.82],
        [0.01, 0.82], [-edge, 1], [-inside, 0.84],
      ];
      m.extrude(corners.map(([x, d]) => [w + x, floor, z + d * half]),
        [0, .409 - floor, 0], alloy, p.trim);
      for (const sign of signs) {
        bolt(m, [w - stud, 0.41, z + sign * half * 0.765], Y);
        bolt(m, [w + 0.011, 0.36, z + sign * half * 0.658], X);
        const point = t => [w + 0.01, 0.388, z + sign * t * half];
        m.tube(point(0.06), point(0.72), 0.008, paint, 6);
      }
      cheek(m, w + inset, [[z - 0.42 * half, 0.375], [z - 0.35 * half, 0.345],
        [z + 0.35 * half, 0.345], [z + 0.42 * half, 0.375]], 0.012 - inset, p.inset, alloy);
      m.tube([w + 0.014, 0.361, z - 0.295 * half], [w + 0.014, 0.361, z + 0.295 * half], 0.004, p.bright, 6);
      return [w - inlet, 0.401, z];
    }

    // The intake manifold on the bow bolts through the shoulder just ahead
    // of the factory mirror. Its lower edge disappears under the cowl.
    function shoulder(m, mount, paint, sign = 1) {
      const x = 0.34 + (mount.engineX - 0.524) * 0.28;
      const shape = [[-0.045, -0.037], [-0.02, -0.061], [0.044, -0.05],
        [0.047, 0.028], [0.021, 0.061], [-0.043, 0.059]];
      const shell = (h, scale = 1) => shape.map(([u, v]) => [sign * (x + scale * u), h, 1.008 + scale * v]);
      m.extrude(shell(0.598), [0, 0.178, 0], p.metal, p.hull);
      m.extrude(shell(0.771, 1.062), [0, 0.035, 0], p.trim, paint);
      m.extrude(shell(0.735, 1.037), [0, 0.011, 0], p.metal, alloy);
      const direction = [sign, 0, 0];
      for (const y of [0.723, 0.761])
        bolt(m, [sign * (x + 0.046), y, 1.005], direction, 0.009);
      for (const k of signs) bolt(m, [sign * (x - 0.024), 0.807, 1.008 + k * 0.032], Y, 0.01);
      return [sign * x, 0.796, 1.008];
    }

    // P1. A sand-cast single scroll with a separate wastegate and a
    // diagonally braced oil return. The turbine faces out to the mechanic.
    function pulse(m, mount) {
      const a = foot(m, mount, -0.591, 0.12, scarlet);
      const head = [0.822, 0.737, -0.676];
      const neck = compressor(m, head, unit([1, 0.12, -0.26]), 0.178, scarlet, gold, amber, 9, 1, 0);
      // Route the feed over the outside edge of its shoe. A high boot's
      // ankle buckle passes this elbow as the rider unweights the heel.
      const feed = add(a, [.011, 0, 0]);
      link(m, feed, neck, .039, copper);
      link(m, add(a, [0, 0, -0.077]), add(head, [-0.079, -0.09, -0.085]), 0.018);
      const valve = [0.794, 0.701, -0.476];
      lathe(m, valve, Y, [
        [-0.04, 0.032], [0.018, 0.049], [0.041, 0.05], [0.05, 0.038], [0.051, 0.019],
      ], [copper, scarlet, p.bright, p.hull, gold], 12);
      line(m, [add(valve, [0, -0.026, 0]), [0.794, 0.579, -0.475],
        [0.78, 0.532, -0.489], [0.738, 0.503, -0.519], mix(feed, neck, 0.34)], 0.019, p.trim);
    }

    // P2. Long axial cartridges with throttled tail cones and feed spines.
    function longtail(m, mount) {
      const seed = foot(m, mount, -0.783, 0.181, cyan);
      const c = [0.817, 0.665, -0.965], axis = unit([0.088, 0.16, -1]);
      const at = local(c, axis);
      lathe(m, c, axis, [
        [-0.471, 0.052], [-0.343, 0.099], [-0.28, 0.099], [-0.27, 0.114],
        [-0.103, 0.12], [-0.091, 0.13], [-0.045, 0.13], [0.003, 0.112],
      ], [alloy, p.carbon, p.metal, cobalt, cyan, p.hull, p.bright, p.inset]);
      wheel(m, at(0, 0, 0.035), axis, 0.109, cyan, ice, 16, 0.55, stators);
      for (const k of signs) {
        const linkZ = -0.18 + k * 0.123;
        link(m, add(seed, [0, 0, k * 0.109]), at(0, -0.067, linkZ), 0.029, p.trim);
        m.tube(at(-0.068, 0.117, linkZ), at(0.068, 0.117, linkZ), 0.02, alloy, 8);
      }
      m.tube(at(0, 0.093, -0.35), at(0, 0.143, -0.089), 0.023, p.enamel, 8, 0.012);
      for (let i = 0; i < 4; i++) {
        const x = -0.121;
        const d = -0.223 + i * 0.032;
        m.tube(at(x, 0, d), at(x + 0.031, 0.076, d + 0.037), 0.009, p.bright, 6);
      }
    }

    // P3. A wide, squared-off ram scoop with a projecting eyebrow.
    function scoop(m, mount) {
      const a = shoulder(m, mount, cobalt);
      const axis = unit([0.31, 0.104, 1]), c = [0.545, 0.976, 1.299];
      const at = intake(m, c, axis, [
        [-0.197, 0.058], [-0.157, -0.088], [0.141, -0.102], [0.204, -0.039],
        [0.207, 0.079], [0.191, 0.098], [-0.154, 0.098],
      ], 0.331, cobalt, p.enamel);
      wheel(m, at(0.02, 0, -0.048), axis, 0.068, cyan, ice, 7);
      for (const sign of signs) for (let j = 0; j < 2; j++) {
        const x = sign * (0.092 + j * 0.024);
        m.tube(at(x, -0.073, -0.03), at(x + 0.025, 0.085, -0.009), 0.008, alloy, 6);
      }
      m.tube(at(-0.162, 0.088, 0), at(0.19, 0.088, 0), 0.011, ice, 6);
      link(m, a, at(0, -0.02, -0.279), 0.049, alloy, cobalt);
      line(m, [a, [0.389, 0.856, 1.034], [0.438, 0.868, 1.048],
        [0.552, 0.868, 1.102], at(0.071, -0.025, -0.125)], 0.028, cyan);
    }

    // V4. Horizontal vortex pots. A three-arm spider carries the bearing
    // over an open centrifugal wheel, above a fluted pressure chamber.
    function vortex(m, mount) {
      const a = foot(m, mount, -0.852, 0.108, teal);
      const axis = unit([0.318, 1, -0.339]), c = [0.815, 0.733, -0.913];
      const at = local(c, axis), point = (r, t, d) => at(r * Math.cos(t), r * Math.sin(t), d);
      lathe(m, c, axis, [
        [-0.264, 0.055], [-0.162, 0.083], [-0.094, 0.166], [-0.051, 0.186],
        [-0.028, 0.185], [-0.018, 0.158],
      ], [p.carbon, teal, p.trim, gold, alloy, p.inset]);
      wheel(m, c, axis, 0.158, teal, mint, 12);
      link(m, a, at(0, 0, -0.22), 0.042, copper);
      for (const angle of [0.14, 2.234, 4.329]) {
        line(m, [point(0.168, angle, -0.04), point(0.16, angle, 0.017),
          point(0.121, angle, 0.046), point(0.019, angle, 0.049)], 0.009, p.bright, gold);
        m.tube(point(0.07, angle, -0.175), point(0.16, angle, -0.079), 0.014, p.bright, 6);
      }
      m.tube(at(0, 0, 0.009), at(0, 0, 0.06), 0.031, gold, 8, 0.023);
      bolt(m, at(0, 0, 0.061), axis, 0.017);
    }

    // V5. A tall Roots blower with a detachable racetrack face and two
    // meshing drive gears. The scavenge line loops over the whole pack.
    function roots(m, mount) {
      const a = foot(m, mount, -0.587, 0.138, violet);
      const z = -0.657, x = 0.865;
      const cover = (r, h) => Array.from({ length: 16 }, (_, i) => {
        const t = tau * (i + 0.5) / 16;
        return [z + r * Math.cos(t), 0.72 + r * Math.sin(t) + h * Math.sign(Math.sin(t))];
      });
      cheek(m, 0.69, cover(0.133, 0.126), 0.16, violet, p.trim);
      cheek(m, 0.845, cover(0.119, 0.121), 0.024, p.inset, p.metal);
      link(m, a, [0.77, 0.536, z], 0.045, alloy);
      for (const k of signs) {
        const y = 0.72 + k * 0.113, at = (u, r) => [x + 0.028, y + r * Math.cos(u), z + r * Math.sin(u)];
        m.tube([x, y, z], [x + 0.02, y, z], 0.089, alloy, 16);
        m.tube([x + 0.019, y, z], [x + 0.026, y, z], 0.071, k > 0 ? violet : cobalt, 16);
        for (let i = 0; i < 10; i++) {
          const t = (i + (k === 1 ? 0.5 : 0)) * tau / 10;
          const root = at(t, 0.078);
          m.tube(add(root, [-0.015, 0, 0]), at(t, 0.105), 0.013, p.bright, 5);
        }
        m.tube([x + 0.023, y, z], [x + 0.04, y, z], 0.036, p.bright, 8, 0.024);
        bolt(m, [x + 0.04, y, z], X, 0.016);
        for (const s of signs) bolt(m, [x + 0.004, 0.72 + k * 0.032, z + s * 0.101], X);
      }
      line(m, [[0.734, 0.916, z], [0.734, 1.006, z], [0.734, 1.048, -0.626],
        [0.734, 1.051, -0.551], [0.734, 1.019, -0.482], [0.734, 0.957, -0.453],
        [0.734, 0.665, -0.453], [0.734, 0.591, -0.48], [0.734, 0.591, -0.586]], 0.035, pink);
      for (let i = 0; i < 5; i++) {
        const y = 0.587 + i * 0.055;
        m.tube([0.703, y, z - 0.128], [0.839, y, z - 0.128], 0.01, violet, 6);
      }
    }

    // V6. Two forward-facing velocity stacks with an oversize bell and
    // a tapered delivery elbow. A side rod braces the overhung lip.
    function trumpets(m, mount) {
      const a = shoulder(m, mount, copper);
      const c = [0.622, 0.998, 1.296], axis = unit([0.642, 0.228, 1]), at = local(c, axis);
      lathe(m, c, axis, [
        [-0.331, 0.062], [-0.226, 0.065], [-0.163, 0.087], [-0.062, 0.106],
        [-0.018, 0.147], [0.001, 0.15], [0.018, 0.144], [0.02, 0.127],
        [-0.018, 0.113], [-0.09, 0.092],
      ], [p.hull, copper, gold, copper, p.bright, p.metal, gold, alloy, p.trim, p.inset], 20);
      wheel(m, at(0, 0, -0.068), axis, 0.091, copper, amber, 5, 0.55, paddles);
      link(m, a, at(0, 0, -0.304), 0.05, copper);
      link(m, add(a, [0, 0, 0.031]), at(-0.091, -0.031, -0.05), 0.014, p.bright);
      for (const d of [-0.269, -0.232, -0.195]) {
        m.tube(at(0, 0, d), at(0, 0, d + 0.017), 0.084, d === -0.232 ? p.hull : alloy, 12);
      }
    }

    // A7. Triangular cast frame. Three prominent isolators sit on the
    // corners, with a circular inlet bored in the centre of the web.
    function delta(m, mount) {
      const a = foot(m, mount, -0.788, 0.175, orange);
      const shell = [[-1.11, 0.559], [-1.063, 0.493], [-0.527, 0.493],
        [-0.482, 0.561], [-0.73, 1.029], [-0.817, 1.03]];
      const co = k => shell.map(([z, y]) => [-0.79 + k * (z + 0.79), 0.708 + k * (y - 0.708)]);
      cheek(m, 0.69, shell, 0.142, gold, p.trim);
      cheek(m, 0.831, co(0.934), 0.021, p.hull, orange);
      const c = [0.893, 0.694, -0.787];
      wheel(m, c, X, 0.161, orange, gold, 15, 0.55, stators);
      link(m, a, [0.731, 0.532, -0.754], 0.043, p.hull, gold);
      for (const [z, y] of [[-1.011, 0.565], [-0.579, 0.565], [-0.779, 0.951]]) {
        lathe(m, [0.857, y, z], X, [
          [-0.021, 0.049], [0.019, 0.048], [0.027, 0.037], [0.028, 0.03],
        ], [p.rubber, p.metal, gold, p.trim], 8);
        bolt(m, [0.887, y, z], X, 0.018);
      }
      for (const s of signs) {
        const d = -0.793 + 0.205 * s;
        m.tube([0.848, 0.635, d], [0.848, 0.902, -0.781 + 0.065 * s], 0.012, amber, 6);
        m.tube(add(a, [0, 0, 0.135 * s]), [0.771, 0.534, d], 0.019, alloy, 8);
      }
    }

    // A8. A pair of slit intakes, tucked under a low swept carbon fairing.
    // The intake fences stand proud of the aperture to reject spray.
    function wedge(m, mount) {
      const a = foot(m, mount, -0.849, 0.139, ice);
      const axis = unit([0.567, 0.157, -1]);
      const c = [0.872, 0.659, -0.966];
      const at = intake(m, c, axis, [
        [-0.196, 0.059], [-0.134, -0.081], [0.094, -0.081],
        [0.174, -0.021], [0.185, 0.076], [-0.181, 0.081],
      ], 0.266, p.carbon, teal);
      const panel = [[-1.113, 0.722], [-0.636, 0.654],
        [-0.437, 0.778], [-0.588, 0.802], [-0.961, 0.787]];
      cheek(m, 0.728, panel, 0.156, p.enamel, teal);
      cheek(m, 0.883, [[-0.912, 0.749], [-0.647, 0.682], [-0.487, 0.774], [-0.63, 0.784]],
        0.011, p.hull, alloy);
      link(m, add(a, [0, 0, -0.077]), at(0.053, -0.022, -0.113), 0.048, alloy);
      link(m, add(a, [0, 0, 0.076]), [0.788, 0.724, -0.575], 0.021, p.trim, teal);
      wheel(m, at(0, 0, -0.047), axis, 0.057, cyan, ice, 7);
      for (let i = -2; i < 3; i++) {
        const x = 0.048 * i;
        m.tube(at(x, -0.072, -0.015), at(x - 0.04, 0.071, 0.007), 0.007, p.bright, 6);
      }
      m.tube(at(-0.175, 0.073, 0.005), at(0.178, 0.069, 0.005), 0.007, ice, 6);
      for (const z of [-0.751, -0.626]) bolt(m, [0.896, 0.746, z], X);
    }

    // A9. A raised drag-racing plenum spanning the bow. Two part-open
    // throttle butterflies share a spindle with a return lever at its end.
    function butterflies(m, mount) {
      for (const s of [1, -1]) {
        const a = shoulder(m, mount, scarlet, s);
        const c = [s * 0.171, 1.104, 1.273];
        const target = [s * 0.214, 1.067, 1.07];
        line(m, [a, [s * 0.341, 0.901, 1.009], [s * 0.32, 0.984, 1.018],
          [s * 0.276, 1.038, 1.036], target], 0.057, p.bright, scarlet);
        link(m, a, [s * 0.29, 1.04, 1.147], 0.019, p.trim);
        const at = intake(m, c, Z, [
          [-0.157, -0.048], [-0.124, -0.098], [0.127, -0.098], [0.157, -0.051],
          [0.157, 0.051], [0.124, 0.098], [-0.124, 0.098], [-0.157, 0.048],
        ], 0.213, scarlet, p.bright);
        wheel(m, at(0, 0, -0.046), Z, 0.071, gold, amber, 8);
        const disc = polar(16, angle => at(0.117 * Math.cos(angle), 0.042 * Math.sin(angle), 0.018 + 0.064 * Math.sin(angle)));
        m.extrude(disc, [0, -0.007, 0.004], gold, copper);
        for (const dx of [-0.047, 0.047]) bolt(m, at(dx, -0.003, 0.031), Z);
      }
      m.tube([-0.224, 1.101, 1.076], [0.224, 1.101, 1.076], 0.092, p.trim, 10);
      m.tube([-0.339, 1.103, 1.288], [0.338, 1.103, 1.288], 0.012, p.metal, 8);
      for (const s of signs)
        m.tube([s * 0.319, 1.103, 1.288], [s * 0.302, 1.103, 1.25], 0.016, p.trim);
      link(m, [0.338, 1.103, 1.288], [0.338, 1.035, 1.235], 0.015, scarlet, p.metal);
    }

    // T10. A horizontal two-lobed twin on a common Y manifold. Separate
    // starter caps, a bridge across both spindles and a single dump valve.
    function tandem(m, mount) {
      const a = foot(m, mount, -0.792, 0.137, cobalt);
      const z = -0.798, c = [0.724, 0.551, z];
      link(m, a, c, 0.057, cobalt);
      for (const s of signs) {
        const h = [0.831, 0.724, z + s * 0.17];
        const axis = unit([1, 0.137, s * 0.11]), at = local(h, axis);
        lathe(m, h, axis, [
          [-0.159, 0.079], [-0.127, 0.132], [-0.118, 0.141], [-0.037, 0.15],
          [-0.028, 0.164], [-0.011, 0.164], [0.007, 0.154], [0.01, 0.13],
        ], [p.hull, p.bright, cobalt, alloy, copper, gold, p.metal, p.inset]);
        wheel(m, at(0, 0, 0.033), axis, 0.123, cobalt, ice, 6, 0.55, paddles);
        link(m, c, at(0, -0.063, -0.086), 0.042, p.bright, p.trim);
        const tip = add(h, [-0.049, 0.135, -s * 0.054]);
        m.tube(tip, [0.782, 0.831, z], 0.019, p.bright, 8);
        link(m, add(a, [0, 0, s * 0.101]), at(-0.026, -0.094, -0.069), 0.016, alloy, gold);
      }
      m.tube([0.776, 0.824, z], [0.776, 0.886, z], 0.035, copper, 10, 0.046);
      m.tube([0.776, 0.879, z], [0.776, 0.902, z], 0.052, gold, 10, 0.041);
      bolt(m, [0.776, 0.903, z], Y, 0.018);
    }

    // T11. Paired, splayed inlets at the tips of a swept wing.
    function canard(m, mount) {
      const a = shoulder(m, mount, cyan);
      const foil = [[0.329, 0.908, 0.984], [0.52, 0.884, 0.954],
        [0.829, 0.875, 1.099], [0.837, 0.884, 1.202],
        [0.53, 0.899, 1.286], [0.365, 0.916, 1.191]];
      m.tube(a, [0.411, 0.922, 1.059], 0.053, p.trim, 8, 0.07);
      m.extrude(foil, [0, 0.037, 0], p.graphite, cyan);
      for (let i = 0; i < 2; i++) {
        const c = [0.487 + 0.209 * i, 1.002, 1.287 - 0.078 * i];
        const axis = unit([0.08 + 0.345 * i, 0.074, 1]), at = local(c, axis);
        lathe(m, c, axis, [
          [-0.257, 0.038], [-0.162, 0.083], [-0.069, 0.09], [-0.043, 0.109], [-0.015, 0.108],
        ], [p.metal, p.enamel, alloy, cyan, p.hull], 12);
        wheel(m, c, axis, 0.101, p.hull, i ? mint : ice, 8);
        m.tube(at(0, 0.077, -0.145), at(0, 0.098, -0.027), 0.011, cobalt, 6);
      }
      cheek(m, 0.819, [[1.077, 0.886], [1.207, 0.886], [1.13, 1.045], [1.061, 1.091]],
        0.018, cobalt, p.enamel);
      m.tube([0.829, 0.905, 1.205], [0.829, 1.043, 1.132], 0.008, ice, 6);
      for (const z of [1.09, 1.163]) bolt(m, [0.838, 0.935, z], X, 0.009);
    }

    // T12. Vertical twin jets. A looped equalisation pipe sits outboard
    // of the rails; the upper unit is staggered ahead of the lower one.
    function stacked(m, mount) {
      const a = foot(m, mount, -0.866, 0.126, scarlet);
      const ends = [];
      for (let i = 0; i < 2; i++) {
        const c = [0.834, 0.603 + 0.293 * i, -1.106 + 0.14 * i];
        const axis = unit([0.131, 0.078, -1]), at = local(c, axis);
        lathe(m, c, axis, [
          [-0.393, 0.053], [-0.312, 0.076], [-0.295, 0.091], [-0.154, 0.111],
          [-0.136, 0.099], [-0.053, 0.104], [-0.027, 0.131], [-0.001, 0.135],
        ], [alloy, p.metal, scarlet, gold, p.hull, copper, p.bright, p.inset]);
        wheel(m, at(0, 0, 0.018), axis, 0.114, scarlet, amber, 14, 0.55, stators);
        link(m, add(a, [0, 0, i ? 0.079 : -0.079]), at(0.055, -0.016, -0.218), 0.033, p.trim);
        ends.push(at(-0.085, 0, -0.101));
      }
      line(m, [ends[0], [0.982, 0.601, -0.958], [1.003, 0.66, -0.935], [1.003, 0.812, -0.902],
        [0.971, 0.873, -0.865], ends[1]], 0.024, gold, p.hull);
      cheek(m, 0.746, [[-0.967, 0.625], [-0.788, 0.619], [-0.694, 0.895], [-0.82, 0.914]], 0.038, alloy);
      link(m, [0.77, 0.586, -0.748], [0.769, 0.866, -0.607], 0.04, alloy, p.bright);
    }

    // C13. A big low-pressure stage feeds a higher, smaller wheel via
    // a dogleg crossover. The two housings have separate service bands.
    function cascade(m, mount) {
      const a = foot(m, mount, -0.704, 0.161, teal);
      const lo = [0.836, 0.681, -0.926], hi = [0.876, 0.892, -0.61];
      link(m, a, [0.715, 0.647, -0.884], 0.056, p.trim, teal);
      link(m, add(a, [0, 0, 0.107]), [0.735, 0.856, -0.599], 0.034, alloy);
      for (const [center, r, paint] of [[lo, 0.195, teal], [hi, 0.132, gold]]) {
        const at = local(center, X);
        lathe(m, center, X, [
          [-0.191, r * 0.49], [-0.136, r * 0.796], [-0.094, r], [-0.067, r],
          [-0.059, r * 1.035], [-0.047, r * 1.035], [-0.038, r], [-0.012, r],
          [0.008, r * 0.884],
        ], [p.hull, alloy, paint, p.bright, p.trim, p.bright, paint, paint, alloy]);
        wheel(m, at(0, 0, 0.04), X, r * 0.76, paint, p.bright, 9);
        for (let i = 0; i < 6; i++) {
          const t = tau * i / 6;
          bolt(m, at(r * 0.827 * Math.cos(t), r * 0.827 * Math.sin(t), 0.009), X, 0.011);
        }
      }
      line(m, [[0.769, 0.776, -0.976], [0.769, 0.919, -0.976], [0.769, 0.99, -0.944],
        [0.769, 1.014, -0.882], [0.769, 1.014, -0.794], [0.769, 0.987, -0.713],
        [0.769, 0.921, -0.665]], 0.046, gold);
      line(m, [[0.807, 0.671, -0.792], [0.807, 0.671, -0.572], [0.807, 0.713, -0.534],
        [0.807, 0.841, -0.534]], 0.031, p.bright, teal);
    }

    // C14. A coaxial second stage is suspended on swept stators inside
    // the outer fan. Fins, inlet lip and feed tube deliberately lie aft.
    function annular(m, mount) {
      const a = foot(m, mount, -0.588, 0.124, orange);
      const c = [0.83, 0.761, -0.853], axis = unit([0.589, 0.367, -1]);
      const at = local(c, axis), pt = (t, r, d) => at(r * Math.cos(t), r * Math.sin(t), d);
      const joint = at(0, 0, -0.182);
      link(m, a, joint, 0.062, p.trim, orange);
      link(m, add(a, [0, 0, -0.092]), at(0, -0.131, -0.09), 0.024, p.metal);
      lathe(m, c, axis, [
        [-0.219, 0.056], [-0.19, 0.087], [-0.123, 0.146], [-0.099, 0.186],
        [-0.075, 0.199], [-0.037, 0.207],
      ], [copper, p.metal, scarlet, p.bright, gold, p.inset]);
      wheel(m, c, axis, 0.206, scarlet, gold, 7, 0.55, paddles);
      for (let i = 0; i < 4; i++) {
        const t = tau * i / 4 + 0.38;
        m.tube(pt(t, 0.19, -0.017), pt(t + 0.35, 0.062, 0.049), 0.009, p.bright, 6, 0.014);
      }
      wheel(m, at(0, 0, 0.088), axis, 0.085, gold, ice, 7, 0.93);
      m.tube(pt(0, 0, 0.01), pt(0, 0, 0.053), 0.049, alloy, 10);
    }


    // H15. A vertical lift fan set into a flat wing. A line of pitched
    // guide vanes keeps spray from pouring straight into the compressor.
    function harrier(m, mount) {
      const a = shoulder(m, mount, orange);
      const c = [0.568, 1.004, 1.174], axis = unit([0.11, 1, 0.226]);
      const at = intake(m, c, axis, [
        [-0.185, -0.084], [-0.103, -0.19], [0.131, -0.19], [0.19, -0.111],
        [0.19, 0.16], [0.123, 0.19], [-0.161, 0.19], [-0.185, 0.088],
      ], 0.119, alloy, orange);
      wheel(m, at(0, 0, -0.034), axis, 0.143, p.trim, ice, 10);
      for (let i = -2; i < 3; i++) {
        const y = i * 0.056;
        const span = i === -2 ? 0.142 : 0.171;
        const blade = [at(-span, y, -0.006), at(span, y, -0.006),
          at(span, y - 0.017, 0.021), at(-span, y - 0.017, 0.021)];
        m.extrude(blade, mul(axis, 0.005), p.metal, p.hull);
      }
      line(m, [a, [0.403, 0.873, 1.05], [0.473, 0.894, 1.116], at(0, 0, -0.075)], 0.053, orange);
      link(m, add(a, [0.022, 0, 0.027]), at(0.116, -0.12, -0.051), 0.016, p.trim, gold);
      cheek(m, 0.739, [[0.964, 1.142], [1.035, 0.943], [1.35, 0.947],
        [1.356, 1.018]], 0.028, p.enamel, orange);
      m.tube([0.757, 1.138, 0.978], [0.757, 1.022, 1.344], 0.009, p.hull, 6);
      for (const z of [1.049, 1.29]) m.tube([.749, .982, z], [.778, .982, z], .012, p.metal, 6, .01);
    }

    // S16. An overhung snorkel bends through a half turn, returning air to
    // a low rotor. The bell, bypass and relief actuator all share its bend.
    function stinger(m, mount) {
      const a = foot(m, mount, -0.697, 0.145, amber);
      const hub = [0.812, 0.617, -0.862];
      const scoop = [0.809, 0.967, -0.976], axis = unit([0.373, 0.158, -1]);
      line(m, [[0.756, 0.624, -0.847], [0.738, 0.628, -0.694],
        [0.723, 0.673, -0.568], [0.72, 0.771, -0.525], [0.72, 0.872, -0.562],
        [0.727, 0.93, -0.642], [0.741, 0.936, -0.771], move(scoop, axis, -0.075)],
        0.069, gold, p.trim);
      lathe(m, scoop, axis, [
        [-0.19, 0.072], [-0.11, 0.094], [-0.05, 0.14], [-0.026, 0.146], [0, 0.14],
        [0.003, 0.121], [-0.094, 0.081],
      ], [p.trim, orange, alloy, gold, p.bright, p.hull, p.inset]);
      const at = local(scoop, axis);
      for (const s of signs) m.tube(at(s * 0.052, -0.115, -0.005), at(s * 0.052, 0.115, -0.005), 0.009, amber, 6);
      link(m, a, [0.746, 0.559, -0.811], 0.047, alloy, p.trim);
      wheel(m, hub, unit([1, 0.146, -0.313]), 0.141, copper, gold, 8, 1.03);
      const pin = [0.846, 0.759, -0.598];
      link(m, [0.758, 0.778, -0.54], pin, 0.022, p.trim);
      m.tube(add(pin, [0, -0.096, 0]), add(pin, [0, 0.096, 0]), 0.035, p.carbon, 10);
      for (const h of [-0.081, 0, 0.081])
        m.tube(add(pin, [0, h - 0.009, 0]), add(pin, [0, h + 0.009, 0]), 0.039, orange, 10);
      line(m, [add(pin, [0, -0.088, 0]), [0.846, 0.587, -0.598],
        [0.842, 0.556, -0.644], [0.8, 0.564, -0.793]], 0.014, p.metal);
    }

    // D17. A belt-driven e-compressor. The motor windings are visible
    // between the end shields, behind the two main pulleys and the belt.
    function dynamo(m, mount) {
      const a = foot(m, mount, -0.86, 0.14, orange);
      const motor = [0.794, 0.775, -0.602], fan = [0.802, 0.629, -0.942];
      const low = d => move(fan, X, d), high = d => move(motor, X, d);
      wheel(m, low(0.064), X, 0.157, cobalt, cyan, 9, 1.14);
      link(m, a, low(-0.063), 0.04, p.trim);
      link(m, add(a, [0, 0, 0.067]), high(-0.059), 0.021, p.bright, p.trim);
      m.tube(high(-0.118), high(0.104), 0.068, p.hull, 12);
      for (let i = 0; i < 10; i++) {
        const t = tau * i / 10;
        const coil = [0, 0.084 * Math.cos(t), 0.084 * Math.sin(t)];
        m.tube(add(high(-0.082), coil), add(high(0.07), coil), 0.024, copper, 6);
      }
      for (const d of [-0.112, 0.062]) m.tube(high(d), high(d + 0.038), 0.112, alloy, 14);
      for (const center of [low(0.092), high(0.101)]) {
        const r = center[1] > 0.7 ? 0.058 : 0.041;
        lathe(m, center, X, [
          [-0.058, r * 0.57], [0, r * 0.6], [0.001, r], [0.035, r], [0.04, r * 0.81],
        ], [p.metal, gold, p.rubber, p.metal, orange], 12);
        bolt(m, add(center, [0.041, 0, 0]), X, r * 0.37);
      }
      for (const s of signs) {
        const off = [0, s * 0.91, -s * 0.413];
        m.tube(move(low(0.111), off, 0.036), move(high(0.119), off, 0.055), 0.012, p.rubber, 8);
      }
    }

    // T18. Three small pressure stages sit at the tips of a cast star.
    // Flexible oil lines run from the outer cups to the central union.
    function trident(m, mount) {
      const a = foot(m, mount, -0.766, 0.145, violet);
      const center = [0.741, 0.718, -0.77];
      const at = (t, r, dx) => add(center, [dx, r * Math.cos(t), r * Math.sin(t)]);
      m.tube(add(center, [-0.058, 0, 0]), add(center, [0.136, 0, 0]), 0.104, p.trim, 12, 0.069);
      link(m, a, center, 0.052, p.hull, violet);
      for (let j = 0; j < 3; j++) {
        const t = 0.121 + j * tau / 3;
        const cup = at(t, 0.207, 0.084);
        const axis = unit([1, 0.18 * Math.cos(t), 0.18 * Math.sin(t)]);
        const tip = move(cup, axis, 0.041);
        m.tube(center, at(t, 0.207, 0), 0.055, violet, 8, 0.081);
        m.tube(move(cup, axis, -0.119), cup, 0.091, violet, 12, 0.118);
        wheel(m, tip, axis, 0.112, violet, j ? p.bright : mint, 4, 0.55, paddles);
        line(m, [at(t + 0.36, 0.195, 0.066), at(t + 0.69, 0.141, 0.108),
          at(t + 0.87, 0.099, 0.126), at(t + 0.98, 0.059, 0.129)], 0.011, cyan);
      }
      m.tube(at(0, 0, 0.127), at(0, 0, 0.161), 0.072, p.metal, 6, 0.054);
      m.tube(at(0, 0, 0.158), at(0, 0, 0.169), 0.042, cyan, 6);
      bolt(m, at(0, 0, 0.17), X, 0.024);
    }

    // M19. A scimitar-shaped dorsal fin grows from a long flow divider.
    // The intake is recessed in the fin root between two trailing slots.
    function marlin(m, mount) {
      const a = foot(m, mount, -0.77, 0.159, teal);
      const hull = [[-1.153, 0.62], [-0.967, 0.524], [-0.738, 0.476],
        [-0.528, 0.516], [-0.417, 0.602], [-0.557, 0.698], [-0.892, 0.737]];
      cheek(m, 0.717, hull, 0.153, cobalt, p.hull);
      link(m, a, [0.779, 0.557, -0.766], 0.041, alloy);
      link(m, add(a, [0, 0, -0.12]), [0.742, 0.586, -1.032], 0.019, p.metal, teal);
      const fin = [[-0.932, 0.676], [-0.529, 0.65], [-0.65, 0.809],
        [-0.843, 0.957], [-1.083, 1.024], [-0.989, 0.87]];
      cheek(m, 0.745, fin, 0.092, p.enamel, teal);
      cheek(m, 0.835, [[-0.943, 0.802], [-0.684, 0.719], [-0.797, 0.898], [-1.035, 1.001]],
        0.012, p.trim, cobalt);
      wheel(m, [0.902, 0.671, -0.707], X, 0.13, p.enamel, cyan, 10, 0.78);
      for (let j = 0; j < 3; j++) {
        const z = -0.995 + j * 0.043;
        m.tube([0.871, 0.577, z], [0.871, 0.669, z - 0.045], 0.009, ice, 6);
      }
      m.tube([0.796, 1.022, -1.083], [0.796, 0.955, -0.843], 0.013, mint, 8);
      for (const z of [-0.936, -0.81]) bolt(m, [0.849, 0.866, z], X, 0.012);
    }

    // C20. An eight-sided updraught barrel bridges both shoulders. Four
    // exposed pipes turn down from its rim into the split delivery rails.
    function caldera(m, mount) {
      const axis = unit([0, 1, 0.403]), c = [0, 1.154, 1.125], at = local(c, axis);
      for (const s of [1, -1]) {
        const a = shoulder(m, mount, copper, s);
        const top = [s * 0.377, 1.015, 1.072];
        link(m, a, top, 0.053, p.trim, gold);
        m.tube([s * 0.37, 1.021, 0.969], [s * 0.37, 1.033, 1.252], 0.047, copper, 10);
        for (const h of signs) {
          const z = 1.114 + h * 0.094;
          line(m, [[s * 0.37, 1.025, z], [s * 0.347, 1.115, z],
            [s * 0.301, 1.147, z], [s * 0.251, 1.15, z], [s * 0.175, 1.09, z]], 0.029, copper);
        }
      }
      lathe(m, c, axis, [
        [-0.14, 0.178], [-0.087, 0.229], [-0.039, 0.24], [-0.009, 0.236], [0.006, 0.219],
      ], [p.hull, scarlet, p.trim, gold, p.inset], 8);
      wheel(m, at(0, 0, 0.019), axis, 0.19, scarlet, amber, 19, 0.55, stators);
      for (let i = 0; i < 8; i++) {
        const t = tau * i / 8;
        bolt(m, at(Math.cos(t) * 0.206, Math.sin(t) * 0.206, 0.007), axis);
      }
    }

    // H21. A sectioned Lysholm compressor. Spin each three-lobed profile
    // in the opposite direction down the length of the rotor. The machined
    // lands and darker recessed threads meet the bearing plates at both ends.
    function screws(m, mount) {
      const a = foot(m, mount, -0.782, 0.175, copper);
      const panel = [[-1.105, 0.594], [-1.056, 0.52], [-0.539, 0.52],
        [-0.49, 0.619], [-0.49, 0.824], [-0.56, 0.893], [-1.047, 0.893], [-1.105, 0.827]];
      cheek(m, 0.709, panel, 0.048, p.inset, alloy);
      for (const s of signs) {
        const z = -0.798 + s * 0.258;
        const profile = [[0.715, 0.548], [0.872, 0.548], [0.931, 0.609],
          [0.931, 0.819], [0.876, 0.875], [0.715, 0.875]];
        m.extrude(profile.map(([x, y]) => [x, y, z - 0.033]), [0, 0, 0.066], p.trim, cobalt);
        link(m, add(a, [0, 0, s * 0.124]), [0.778, 0.562, z], 0.029, alloy);
        for (const h of signs) {
          const y = 0.713 + 0.078 * h;
          m.tube([0.833, y, z], [0.833, y, z + s * 0.05], 0.059, p.metal, 10, 0.046);
          bolt(m, [0.833, y, z + s * 0.051], [0, 0, s], 0.022);
          bolt(m, [0.932, y, z], X, 0.015);
        }
      }
      for (const s of signs) {
        const y = 0.713 + s * 0.078;
        const rows = Array.from({ length: 19 }, (_, j) => polar(12, (phi, i) => {
          const t = phi + s * j * tau / 30;
          const radius = [0.082, 0.078, 0.043, 0.048][i % 4];
          return [0.832 + radius * Math.cos(t), y + radius * Math.sin(t), -1.033 + j * 0.026];
        }));
        for (let i = 0; i < 12; i++) {
          const shades = [s > 0 ? gold : p.bright, alloy, p.hull, s > 0 ? copper : p.metal];
          m.grid(rows.map(row => [row[i], row[(i + 1) % 12]]), shades[i % 4]);
        }
      }
      for (const y of [0.557, 0.869])
        m.tube([0.873, y, -1.067], [0.873, y, -0.522], 0.017, copper, 8);
    }


    // Q22. A transverse ramjet perched on the bow shoulder. A conical
    // splitter sits on three pylons ahead of the low-pressure stage.
    function quasar(m, mount) {
      const a = shoulder(m, mount, violet);
      const axis = unit([0.908, 0.172, 0.483]), c = [0.648, 1.012, 1.249];
      const at = local(c, axis), point = (r, t, d) => at(r * Math.cos(t), r * Math.sin(t), d);
      lathe(m, c, axis, [
        [-0.338, 0.066], [-0.26, 0.109], [-0.172, 0.126], [-0.101, 0.116],
        [-0.083, 0.146], [-0.049, 0.165], [-0.021, 0.165], [0.004, 0.154], [0.007, 0.143],
      ], [p.trim, violet, cobalt, alloy, violet, cyan, p.metal, p.enamel, p.inset]);
      wheel(m, at(0, 0, 0.017), axis, 0.139, cobalt, ice, 10);
      lathe(m, c, axis, [
        [0.014, 0.031], [0.047, 0.069], [0.089, 0.057], [0.103, 0.046], [0.185, 0.008],
      ], [alloy, p.enamel, violet, p.bright, cyan], 12);
      for (let i = 0; i < 3; i++) {
        const t = tau * i / 3 + 0.475;
        m.tube(point(0.152, t, -0.003), point(0.043, t, 0.066), 0.009, p.bright, 6);
      }
      link(m, a, at(0, -0.031, -0.283), 0.056, p.trim, cyan);
      line(m, [[0.35, 0.797, 1.041], [0.389, 0.857, 1.129],
        [0.415, 0.857, 1.181], at(-0.078, -0.044, -0.175)], 0.024, p.metal, violet);
      for (const d of [-0.252, -0.22, -0.188])
        m.tube(at(0, 0, d), at(0, 0, d + 0.01), 0.131, p.bright, 12);
    }

    // V23. Opposed bellmouths on a V-block. They discharge down through
    // a common turbine with a splined rotor cover and two tension stays.
    function fork(m, mount) {
      const a = foot(m, mount, -0.803, 0.143, scarlet);
      const yoke = [0.787, 0.631, -0.801];
      link(m, a, yoke, 0.054, alloy, gold);
      const branch = (s, r, dx = 0) => add(yoke, [dx, 0.748 * r, s * r * 0.663]);
      for (const s of signs) {
        const c = branch(s, 0.444, 0.023);
        const axis = unit(sub(c, yoke));
        lathe(m, c, axis, [
          [-0.45, 0.054], [-0.291, 0.071], [-0.263, 0.067], [-0.194, 0.085],
          [-0.125, 0.076], [-0.043, 0.117], [-0.014, 0.13], [0, 0.124],
          [0.003, 0.109], [-0.038, 0.097],
        ], [p.hull, p.metal, scarlet, copper, gold, p.trim, p.bright, amber, alloy, p.inset]);
        wheel(m, move(c, axis, -0.018), axis, 0.098, scarlet, p.bright, 7);
        link(m, add(a, [0, 0, s * 0.12]), branch(s, 0.301, -0.011), 0.017, p.metal, copper);
        line(m, [branch(s, 0.129, 0.037), branch(s, 0.195, 0.118), branch(s, 0.278, 0.119),
          branch(s, 0.357, 0.066)], 0.011, p.bright);
      }
      lathe(m, yoke, X, [
        [-0.09, 0.079], [0.025, 0.132], [0.081, 0.131], [0.106, 0.116],
        [0.108, 0.101], [0.115, 0.099],
      ], [alloy, scarlet, gold, p.bright, copper, p.inset]);
      for (let i = 0; i < 8; i++) {
        const t = i * tau / 8;
        const tip = add(yoke, [0.119, 0.091 * Math.cos(t), 0.091 * Math.sin(t)]);
        m.tube(add(yoke, [0.121, 0, 0]), tip, 0.012, copper, 6, 0.007);
      }
      m.tube(add(yoke, [0.111, 0, 0]), add(yoke, [0.148, 0, 0]), 0.041, gold, 8, 0.032);
      bolt(m, add(yoke, [0.149, 0, 0]), X, 0.021);
    }

    // O24. A load ring clear of the rotor and tied back by four rails.
    // The daylight between turbine and ring is open all the way through.
    function orbital(m, mount) {
      const a = foot(m, mount, -0.796, 0.166, cyan);
      const axis = unit([1, 0.264, -0.632]), c = [0.838, 0.737, -0.862];
      const at = local(c, axis), point = (r, t, d) => at(r * Math.cos(t), r * Math.sin(t), d);
      const rows = [[0.218, -0.021], [0.218, 0.012], [0.208, 0.027], [0.195, 0.027],
        [0.191, 0.02], [0.191, -0.02], [0.218, -0.021]];
      const ring = rows.map(([r, d]) => polar(24, t => point(r, t, d)));
      for (let i = 1; i < ring.length; i++)
        m.grid([ring[i - 1], ring[i]], [p.trim, p.bright, cyan, ice, alloy, p.hull][i - 1], null, true);
      lathe(m, c, axis, [
        [-0.194, 0.059], [-0.16, 0.108], [-0.112, 0.097], [-0.014, 0.106],
      ], [alloy, p.enamel, cobalt, p.inset]);
      wheel(m, at(0, 0, 0.011), axis, 0.121, p.enamel, cyan, 5, 0.55, paddles);
      for (let i = 0; i < 4; i++) {
        const t = tau * i / 4 + 0.478;
        link(m, point(0.074, t, -0.143), point(0.206, t + 0.32, 0.007), 0.014, p.metal, cyan);
        m.tube(point(0.208, t + 0.32, -0.018), point(0.208, t + 0.32, 0.034), 0.022, p.hull, 8);
        bolt(m, point(0.208, t + 0.32, 0.035), axis);
      }
      link(m, a, at(0, 0, -0.162), 0.061, p.trim, p.bright);
      link(m, add(a, [0, 0, -0.131]), at(0, -0.203, -0.009), 0.022, alloy);
    }

    // S25. A cobra hood over two narrow auxiliary ducts. The central slot
    // exposes a larger wheel recessed behind the lip of the folded shell.
    function cobra(m, mount) {
      const a = shoulder(m, mount, teal);
      const axis = unit([0.432, 0.112, 1]), c = [0.568, 1.055, 1.289];
      const at = intake(m, c, axis, [
        [-0.226, 0.044], [-0.143, -0.122], [0, -0.153], [0.143, -0.122],
        [0.226, 0.044], [0.189, 0.093], [0, 0.129], [-0.189, 0.093],
      ], 0.288, teal, gold);
      wheel(m, at(0, -0.014, -0.041), axis, 0.096, teal, mint, 9);
      line(m, [a, [0.383, 0.895, 1.008], [0.424, 0.947, 1.018],
        [0.457, 0.972, 1.054], at(0, -0.041, -0.195)], 0.063, p.trim, gold);
      for (const s of signs) {
        const lip = [[0.08, 0.047], [0.154, -0.069], [0.229, 0.079], [0.131, 0.099]];
        m.extrude(lip.map(([x, y]) => at(x * s, y, -0.019)), mul(axis, 0.065), p.hull, teal);
        m.tube(at(s * 0.115, 0.056, 0.042), at(s * 0.197, 0.066, 0.042), 0.011, mint, 6);
        m.tube(at(s * 0.139, -0.043, 0.042), at(s * 0.182, 0.016, 0.042), 0.009, p.metal, 6);
        link(m, add(a, [s * 0.028, 0, 0.024]), at(s * 0.096, -0.064, -0.152), 0.016, copper, gold);
      }
      m.tube(at(-0.103, 0.084, -0.003), at(0.103, 0.084, -0.003), 0.009, gold, 6);
      m.tube(at(0, -0.046, -0.058), at(0, -0.153, 0.008), 0.014, p.bright, 6, 0.008);
    }

    // X26. Four angled splitters grow around an electric compressor. Each
    // outer scoop has two depth planes, a hard spine and a polished knife edge.
    function crosswind(m, mount) {
      const a = foot(m, mount, -0.746, 0.181, violet);
      const c = [0.817, 0.758, -0.788], axis = unit([1, 0.11, -0.269]);
      const at = local(c, axis);
      const pt = (t, r, d) => at(r * Math.cos(t), r * Math.sin(t), d);
      link(m, a, at(0, 0, -0.117), 0.048, p.hull, p.bright);
      for (const s of signs)
        link(m, add(a, [0, 0, s * 0.128]), at(-0.109 * s, -0.095, -0.064), 0.017, alloy);
      lathe(m, c, axis, [
        [-0.173, 0.08], [-0.084, 0.129], [-0.052, 0.16],
        [-0.038, 0.17], [-0.019, 0.17], [0.004, 0.152],
      ], [p.hull, p.bright, cobalt, violet, alloy, p.trim]);
      wheel(m, at(0, 0, 0.041), axis, 0.136, violet, ice, 11);
      for (let i = 0; i < 4; i++) {
        const t = i * tau / 4 + 0.712;
        const profile = [[-0.418, 0.128], [-0.181, 0.349], [0.017, 0.396],
          [0.122, 0.382], [0.282, 0.139]];
        const piece = (d, k) => profile.map(([a, r]) => pt(t + a * k, r * k, d));
        m.extrude(piece(-0.058, 1), mul(axis, 0.092), violet, p.carbon);
        m.extrude(piece(0.03, 0.886), mul(axis, 0.014), p.inset, alloy);
        m.tube(pt(t, 0.165, 0.041), pt(t - 0.029, 0.321, 0.044), 0.009, i % 2 ? ice : pink, 6);
        m.tube(pt(t + 0.103, 0.378, 0.015), pt(t + 0.278, 0.146, 0.018), 0.009, p.bright, 6);
        bolt(m, pt(t - 0.033, 0.24, 0.045), axis);
      }
    }

    // R27. A hooked twin ram manifold feeding a side-exit turbine. Both
    // arms turn back like gull wings and terminate in flared ram scoops.
    function corsair(m, mount) {
      const a = foot(m, mount, -0.698, 0.159, cobalt);
      const c = [0.886, 0.674, -0.796], axis = unit([1, 0.286, -0.166]);
      const at = local(c, axis);
      link(m, a, at(0, -0.035, -0.134), 0.054, copper, p.bright);
      lathe(m, c, axis, [
        [-0.226, 0.067], [-0.179, 0.142], [-0.109, 0.16], [-0.102, 0.177],
        [-0.062, 0.183], [-0.043, 0.147], [-0.021, 0.142],
      ], [gold, cobalt, p.bright, p.hull, gold, alloy, p.inset]);
      wheel(m, at(0, 0, 0.019), axis, 0.141, cobalt, gold, 11);
      for (const s of signs) {
        const arm = (y, z, x = 0.781) => [x, y, -0.796 + s * z];
        const nose = arm(1.019, 0.253, 0.884), dir = unit([0.861, 0.263, -s * 0.42]);
        const path = [arm(0.622, 0.108), arm(0.597, 0.221), arm(0.641, 0.292),
          arm(0.759, 0.322), arm(0.876, 0.311), arm(0.956, 0.313), arm(0.996, 0.285, 0.817)];
        line(m, path, 0.046, cobalt, gold);
        const lip = intake(m, nose, dir, [[-0.112, -0.051], [0.077, -0.066], [0.118, 0.051],
          [0.107, 0.071], [-0.067, 0.064]], 0.157, gold, p.enamel);
        for (let k = -1; k < 2; k++)
          m.tube(lip(0.052 * k, -0.054, -0.012), lip(0.052 * k + 0.024, 0.063, -0.006), 0.006, amber, 6);
        link(m, arm(0.764, 0.322), at(-s * 0.109, 0.045, -0.105), 0.017, p.trim, p.metal);
      }
      link(m, add(a, [0, 0, -0.123]), at(0.138, -0.049, -0.134), 0.022, p.bright, gold);
    }

    // R28. A three-throat crown above a large radial compressor. The
    // centre trumpet is taller, the outer two cant away in opposite banks.
    // Exposed nickel braces and a gold pressure rail frame the turbine.
    function regent(m, mount) {
      const a = foot(m, mount, -0.815, 0.175, scarlet);
      const c = [0.843, 0.687, -0.817], axis = unit([1, 0.147, -0.326]);
      const at = local(c, axis);
      link(m, a, at(0, -0.082, -0.127), 0.056, p.hull, gold);
      lathe(m, c, axis, [
        [-0.192, 0.103], [-0.158, 0.161], [-0.128, 0.186], [-0.108, 0.201],
        [-0.073, 0.204], [-0.067, 0.218], [-0.04, 0.218], [-0.008, 0.196],
        [0.007, 0.188], [0.01, 0.169],
      ], [p.trim, p.metal, copper, scarlet, p.bright, gold, scarlet, p.trim, gold, p.inset], 20);
      wheel(m, at(0, 0, 0.041), axis, 0.158, gold, amber, 18, 0.55, stators);
      for (let j = 0; j < 10; j++) {
        const t = tau * j / 10;
        bolt(m, at(0.18 * Math.cos(t), 0.18 * Math.sin(t), 0.011), axis, 0.01);
      }
      for (let s = -1; s <= 1; s++) {
        const tip = [0.789, s ? 0.972 : 1.079, -0.8 + s * 0.233];
        const dir = unit([0.262, 1, s * 0.624]);
        lathe(m, tip, dir, [
          [-0.287, 0.043], [-0.187, 0.065], [-0.105, 0.056], [-0.03, 0.083],
          [-0.017, 0.098], [0.002, 0.097], [0.013, 0.089], [0.01, 0.073],
          [-0.053, 0.053],
        ], [p.hull, scarlet, copper, p.metal, gold, p.bright, gold, p.trim, p.inset], 12);
        const lip = local(tip, dir);
        for (const v of signs) m.tube(lip(0.027 * v, -0.074, -0.001), lip(0.027 * v, 0.074, -0.001), 0.006, amber, 5);
      }
      for (const s of signs) {
        const edge = (y, t) => [0.793, y, -0.813 + s * t];
        link(m, add(a, [0, 0, s * 0.127]), edge(0.622, 0.286), 0.019, p.metal, gold);
        line(m, [edge(0.616, 0.134), edge(0.611, 0.262), edge(0.653, 0.315),
          edge(0.756, 0.315), edge(0.833, 0.28), edge(0.892, 0.158)], 0.026, gold);
      }
    }


    // B29. Two unequal pressure stages on a common casting. A curved
    // transfer pipe runs over the smaller wheel to the main inlet.
    function binary(m, mount) {
      const base = foot(m, mount, -.792, .164, teal);
      // Rivet the inset across the curved moulding on both sides.
      for (const s of signs)
        m.tube(move(base, Z, .047 * s), [mount.rail[3][1] + .016, .361, -.792 + .047 * s], .007, gold, 6);
      cheek(m, .689, [[-1.026, .617], [-.91, .464], [-.665, .462], [-.53, .715],
        [-.64, .902], [-.949, .864]], .101, p.carbon, teal);
      for (const s of signs)
        link(m, move(base, Z, .093 * s), [.733, .615, -.804 + .19 * s], .039, alloy, gold);
      for (const [i, [z, y, r]] of [[-.923, .657, .176], [-.617, .768, .139]].entries()) {
        const c = [.851, y, z], axis = unit([1, .201, i ? -.067 : -.29]);
        const at = local(c, axis);
        lathe(m, c, axis, [[-.155, r * .64], [-.078, r], [-.016, r],
          [.009, r * .962], [.011, r * .832]], [p.trim, i ? copper : teal, p.bright, mint, p.inset]);
        wheel(m, at(0, 0, .027), axis, r * .823, i ? cobalt : teal, gold, i ? 7 : 11, .56, paddles);
        for (const a of polar(6, a => a))
          bolt(m, at(.9 * r * Math.cos(a), .9 * r * Math.sin(a), .012), axis, .008);
      }
      line(m, [[.772, .766, -.976], [.748, .928, -.924], [.755, .985, -.784],
        [.768, .947, -.654], [.769, .831, -.617]], .034, copper, alloy);
      line(m, [[.76, .542, -.943], [.82, .466, -.851], [.818, .502, -.643],
        [.771, .693, -.581]], .024, teal, p.metal);
    }

    function port(build) {
      return (mesh, mount) => {
        const { vertices, indices } = mesh;
        const start = vertices.length, first = indices.length;
        build(mesh, mount);
        for (let i = start; i < vertices.length; i += 10) {
          vertices[i] *= -1;
          vertices[i + 3] *= -1;
        }
        for (let i = first; i < indices.length; i += 3)
          [indices[i], indices[i + 2]] = [indices[i + 2], indices[i]];
      };
    }

    // Keep the pressure plumbing on its own hard point across the hull.
    // Both sides use the same family-specific lift, so the support under
    // a pressure vessel still lands on the deck even on the deep GT mould.
    function circuit(draw, color, side, z, y, angle, pitch) {
      const bow = z > 0;
      const x = bow ? .557 : .794;
      const fit = (m, mount) => {
        const base = bow ? shoulder(m, mount, color) : foot(m, mount, z, .132, color);
        draw(m, base, (s, h = 0, d = 0) => [x + d, y + h, z + s]);
      };
      const build = side > 0 ? fit : kit.mirror(fit);
      build.views = [[side * x, y + (bow ? .671 : .689), z, side * angle, pitch]];
      return build;
    }

    // P1. A split butterfly valve with its own diaphragm and pushrod.
    function throttle(m, base, at) {
      const q = at(0, .009, .083);
      lathe(m, q, X, [[-.177, .092], [-.137, .133], [-.049, .135], [-.042, .147],
        [-.015, .147], [0, .132], [0, .118], [-.112, .109]],
        [p.trim, scarlet, alloy, copper, gold, p.bright, p.carbon, p.inset], 20);
      link(m, base, at(.019, -.063, -.039), .049, alloy, gold);
      const gate = polar(16, a => at(.107 * Math.sin(a), .009 + .072 * Math.cos(a),
        .039 + .064 * Math.cos(a)));
      m.extrude(gate, [.006, -.005, 0], gold, copper);
      m.tube(at(-.199, .009, .04), at(.129, .009, .04), .011, p.bright);
      const stem = at(-.191, -.059, -.032);
      lathe(m, stem, Y, [[-.057, .044], [-.022, .058], [.057, .059], [.079, .032]],
        [p.trim, scarlet, copper, p.metal], 10);
      m.tube(stem, at(-.191, .009, .038), .012, alloy);
      line(m, [at(-.191, -.098, -.032), at(-.171, -.146, -.031), at(-.106, -.166, -.036),
        at(-.045, -.095, -.04)], .016, copper);
    }

    // P3. A round bellmouth stands clear of the rectangular ram scoop.
    function bellmouth(m, base, at) {
      const axis = unit([.31, .12, 1]), c = at(.137);
      lathe(m, c, axis, [[-.286, .043], [-.241, .086], [-.187, .094], [-.143, .075],
        [-.091, .091], [-.031, .151], [-.011, .156], [.001, .147], [.001, .129], [-.076, .075]],
        [p.carbon, cobalt, alloy, p.trim, cobalt, p.metal, p.bright, cyan, alloy, p.inset], 20);
      const face = local(c, axis);
      wheel(m, face(0, 0, -.052), axis, .077, cobalt, ice, 7, .55, paddles);
      link(m, base, face(0, -.035, -.214), .043, p.trim, cobalt);
      for (const s of signs) {
        const rim = face(.131 * s, .05, -.018);
        link(m, face(.048 * s, .058, -.187), rim, .011, p.bright);
        bolt(m, face(.131 * s, .05, .002), axis, .009);
      }
    }

    // V5. Exposed pleated paper element in a cast outlet elbow.
    function filter(m, base, at) {
      const c = at(-.014, -.069), axis = unit([.083, .964, -.287]);
      lathe(m, c, axis, [[-.109, .047], [-.033, .07], [0, .14], [.025, .14],
        [.04, .118], [.234, .076], [.237, .089], [.27, .088], [.284, .056]],
        [p.hull, alloy, violet, p.bright, p.inset, alloy, violet, p.metal, p.trim], 18);
      const point = local(c, axis);
      for (const a of polar(18, a => a)) {
        const flank = (d, r) => point(r * Math.cos(a), r * Math.sin(a), d);
        m.tube(flank(.028, .126), flank(.238, .079), .012, p.enamel, 5, .008);
      }
      bolt(m, point(0, 0, .286), axis, .027);
      link(m, base, point(0, 0, -.071), .048, violet, p.bright);
      link(m, add(base, [0, 0, -.082]), point(0, -.09, .017), .019, p.metal, pink);
    }

    // A7. The two poppets open at different loads. A low manifold and
    // an exposed bridge join their stems above the triangular guard.
    function poppets(m, base, at) {
      const top = at(0, .136);
      link(m, base, at(0, -.094), .048, p.hull, gold);
      m.tube(at(-.16, -.109), at(.16, -.109), .043, alloy, 10);
      for (const s of signs) {
        const h = .142 + .042 * s, z = .123 * s;
        lathe(m, at(z), Y, [[-.121, .048], [-.079, .062], [-.035, .043], [h - .079, .043],
          [h - .062, .079], [h - .037, .082], [h - .008, .041], [h, .022]],
          [gold, p.metal, p.trim, alloy, orange, gold, p.metal, p.hull], 10);
        for (let j = 0; j < 3; j++) {
          const y = -.026 + (h - .065) * j / 2;
          m.tube(at(z, y), at(z, y + .014), .049, copper);
        }
        m.tube(at(z, h - .029), at(z, h + .038), .012, p.bright);
        m.tube(add(top, [0, .024, 0]), at(z, h + .024), .017, p.metal);
      }
      m.extrude([at(-.15, -.132, .023), at(.15, -.132, .023),
        at(.022, .044, .023), at(-.022, .044, .023)], [.045, 0, 0], orange, p.carbon);
      for (const z of [-.084, .084]) bolt(m, at(z, -.094, .069), X);
    }

    // T10. Both chargers empty into a common Y-shaped pressure receiver.
    function receiver(m, base, at) {
      const q = at(0, -.038);
      link(m, base, q, .051, cobalt);
      lathe(m, q, Z, [[-.209, .047], [-.181, .093], [-.143, .094], [-.12, .077],
        [.12, .077], [.143, .094], [.181, .093], [.209, .047]],
        [p.metal, cobalt, gold, p.trim, gold, cobalt, p.metal, p.hull]);
      for (const s of signs) {
        const axis = unit([.161, 1, s * .55]);
        const neck = at(.131 * s, .187);
        lathe(m, neck, axis, [[-.257, .037], [-.164, .064], [-.124, .062], [-.06, .081],
          [-.016, .082], [0, .067], [0, .054], [-.081, .046]],
          [cobalt, p.bright, alloy, cobalt, p.metal, ice, p.trim, p.inset], 12);
        link(m, at(.159 * s, .016), move(neck, axis, -.049), .015, p.metal, gold);
        bolt(m, at(.207 * s, -.038), [0, 0, s], .023);
      }
      m.tube(at(-.151, .13), at(.151, .13), .015, copper);
    }

    // T12. A spiral Bourdon tube and needle on a recessed pressure dial.
    function pressure(m, base, at) {
      const c = at(0, .008, .079);
      link(m, base, at(0, -.091, -.035), .047, copper, scarlet);
      lathe(m, c, X, [[-.181, .062], [-.141, .146], [-.062, .158], [-.048, .17],
        [-.025, .17], [0, .152], [0, .131], [-.036, .13]],
        [p.trim, scarlet, alloy, gold, p.metal, p.bright, p.hull, p.carbon], 20);
      const dial = (a, r, x) => at(r * Math.sin(a), .008 + r * Math.cos(a), x);
      for (let i = -6; i <= 6; i++) {
        const a = i * .38;
        m.tube(dial(a, i % 2 ? .101 : .09, .047), dial(a, .121, .047), .006,
          i < -3 ? scarlet : p.enamel, 6);
      }
      const spiral = Array.from({ length: 41 }, (_, i) => dial(.28 * i, .014 + .00167 * i, .049));
      hose(m, spiral, .006, copper, 6);
      m.tube(dial(0, 0, .073), dial(-.872, .113, .073), .013, amber, 6, .004);
      m.tube(at(0, .008, .036), at(0, .008, .089), .026, gold);
      bolt(m, at(0, .008, .091), X);
    }

    // C13. The transfer cooler has unequal header tanks and a high return.
    function transfer(m, base, at) {
      const panel = [[-.187, -.107], [.169, -.129], [.19, -.108], [.172, .107],
        [.141, .131], [-.177, .086]];
      m.extrude(panel.map(([s, h]) => at(s, h, -.069)), [.124, 0, 0], p.inset, p.trim);
      link(m, base, at(0, -.076), .061, teal, alloy);
      for (const s of signs) {
        const z = .176 * s;
        lathe(m, at(z), Y, [[-.143, .036], [-.122, .06], [.115 + s * .032, .059],
          [.146 + s * .032, .042]], [alloy, teal, gold, p.trim], 10);
        link(m, add(base, [0, 0, s * .11]), at(z, -.104), .021, p.metal);
      }
      for (let i = -3; i <= 3; i++) {
        const h = i * .028;
        m.tube(at(-.158, h * .901 - .008, .055), at(.158, h * 1.135, .055), .01, p.bright, 6);
      }
      line(m, [at(-.176, .081), at(-.176, .146), at(-.142, .188), at(-.084, .216),
        at(.119, .216), at(.175, .194), at(.176, .136)], .026, gold, teal);
    }

    // H15. A pair of guide vanes inside a swept vertical return duct.
    function vector(m, base, at) {
      const axis = unit([.59, .129, 1]);
      const point = intake(m, at(.119), axis, [[-.086, -.107], [.053, -.122], [.098, -.082],
        [.058, .172], [-.039, .179], [-.101, .067]], .221, p.enamel, orange);
      link(m, base, point(.006, -.068, -.18), .046, alloy, orange);
      for (const s of signs) {
        const z = s * .029;
        m.extrude([point(z - .017, -.094, -.05), point(z - .011, .146, -.043),
          point(z + .013, .164, .016), point(z + .012, -.102, .017)], mul(axis, .009), p.graphite, p.metal);
        link(m, point(s * .063, 0, -.084), point(s * .071, .111, -.03), .013, alloy, orange);
      }
      for (const h of [-.048, .02, .094])
        m.tube(point(-.071, h, -.013), point(.069, h, -.013), .006, orange, 6);
      line(m, [base, at(-.077, -.108, -.119), at(-.031, -.065, -.114),
        at(.041, .007, -.081), point(-.048, .045, -.063)], .014, p.metal, orange);
    }

    // S16. Conical cyclone separator with a tangential delivery pipe.
    function separator(m, base, at) {
      lathe(m, at(0), Y, [[-.181, .041], [-.161, .057], [.038, .114], [.06, .121],
        [.14, .121], [.16, .109], [.186, .049], [.226, .048], [.226, .031], [.166, .031]],
        [alloy, gold, p.metal, orange, gold, p.hull, copper, p.bright, alloy, p.inset], 16);
      link(m, base, at(0, -.131), .038, p.trim, gold);
      for (const h of [-.107, -.076, -.045]) {
        const r = .083 + .29 * (h + .107);
        m.tube(at(0, h), at(0, h + .012), r, copper, 12, r + .004);
      }
      line(m, [at(0, .094, .09), at(.12, .094, .09), at(.176, .082, .073),
        at(.199, .036, .04), at(.199, -.111), at(.156, -.15, -.059),
        add(base, [0, 0, .087])], .031, orange, p.bright);
    }

    // T18. A three-port manifold in front of one long curved return.
    function manifold(m, base, at) {
      link(m, base, at(.005, -.093), .054, cobalt, violet);
      m.tube(at(-.173, -.086), at(.173, -.086), .055, p.trim, 10);
      for (const i of [-1, 0, 1]) {
        const z = i * .143, h = .101 - .058 * Math.abs(i);
        link(m, at(z, -.087), at(z, h), .044, violet, alloy);
        const axis = unit([1, .264, i * .178]);
        lathe(m, at(z, h, .086), axis, [[-.106, .052], [-.076, .074], [-.03, .071],
          [-.012, .064], [0, .071], [0, .054], [-.058, .047]],
          [p.trim, violet, p.metal, cobalt, mint, p.hull, p.inset], 12);
        m.tube(at(z - .035, h - .026, .078), at(z + .035, h + .05, .074), .008, p.metal);
      }
      line(m, [at(-.143, .092), at(-.137, .136), at(-.061, .197), at(.061, .197),
        at(.137, .136), at(.143, .092)], .019, cyan, p.metal);
    }

    // H21. A helical oil return on the oil separator, with a second
    // smaller feed cartridge and a copper link across the two crowns.
    function oilReturn(m, base, at) {
      link(m, base, at(0, -.131), .043, alloy, copper);
      m.tube(at(-.145, -.128), at(.141, -.128), .038, alloy);
      for (const s of signs) {
        const z = .118 * s, h = .147 + .052 * s;
        lathe(m, at(z), Y, [[-.149, .053], [-.117, .081], [-.093, .079], [-.082, .048],
          [h - .045, .048], [h - .021, .081], [h, .08], [h + .023, .044]],
          [p.trim, cobalt, p.metal, p.carbon, p.metal, cobalt, copper, alloy], 12);
        const coil = Array.from({ length: 46 }, (_, j) => {
          const a = j * tau / 9;
          return at(z + .055 * Math.sin(a), -.094 + (h + .063) * j / 45, .055 * Math.cos(a));
        });
        hose(m, coil, .012, s < 0 ? p.bright : copper, 6);
        bolt(m, at(z, h + .024), Y, .023);
      }
      link(m, at(-.118, .096), at(.118, .186), .021, copper);
    }

    // Q22. The magnetic starter has a segmented cage around the stator.
    function starter(m, base, at) {
      const c = at(.036, 0, .071), axis = unit([.978, .154, .463]);
      const section = local(c, axis);
      const point = (a, r, d) => section(r * Math.cos(a), r * Math.sin(a), d);
      lathe(m, c, axis, [[-.223, .051], [-.157, .106], [-.114, .135], [-.017, .137],
        [0, .119], [0, .101], [-.036, .089]],
        [p.trim, alloy, p.carbon, violet, ice, cobalt, p.inset], 20);
      wheel(m, section(0, 0, -.016), axis, .082, cobalt, cyan, 7);
      for (const a of polar(10, a => a)) {
        const rib = [point(a, .119, -.149), point(a, .152, -.11), point(a, .156, -.046),
          point(a, .125, -.009)];
        hose(m, rib, .018, copper, 6);
        bolt(m, point(a, .127, -.014), axis, .009);
      }
      link(m, base, section(0, -.057, -.139), .047, p.hull, cyan);
      link(m, add(base, [.022, 0, .027]), section(.071, -.078, -.069), .017, p.metal);
    }

    // V23. Swept hinged gates attached to one outboard actuator.
    function shutters(m, base, at) {
      const point = intake(m, at(0, 0, .072), X, [[-.196, -.107], [.197, -.107],
        [.164, .037], [.08, .151], [-.094, .151], [-.177, .064]], .156, scarlet, gold);
      link(m, base, point(0, -.046, -.102), .051, alloy);
      for (let j = -1; j <= 1; j++) {
        const h = .081 * j + .015, w = .152 - .027 * j;
        m.extrude([point(-w, h - .026, .014), point(w, h - .026, .014),
          point(w - .023, h + .014, -.039), point(-w + .023, h + .014, -.039)],
          [.012, 0, 0], scarlet, p.bright);
        m.tube(point(-w, h, -.024), point(.205, h, -.024), .009, gold, 6);
      }
      m.tube(point(.197, -.076, -.024), point(.197, .111, -.024), .013, p.metal);
      link(m, add(base, [0, 0, -.093]), point(.197, -.065, -.024), .025, p.carbon, gold);
    }

    // S25. Two canted feed horns above a curved common throat.
    function horns(m, base, at) {
      const root = at(-.024, -.036);
      link(m, base, root, .049, p.trim, teal);
      for (const s of signs) {
        const c = at(.128, .065 * s, .102 * s), axis = unit([.283 * s, .21 * s, 1]);
        lathe(m, c, axis, [[-.184, .039], [-.104, .059], [-.071, .058], [-.029, .091],
          [-.008, .106], [.004, .104], [.006, .084], [-.037, .066]],
          [p.trim, gold, teal, alloy, p.bright, mint, p.hull, p.inset], 14);
        link(m, root, move(c, axis, -.121), .032, teal, gold);
        const p0 = local(c, axis);
        m.tube(p0(-.074, -.044, -.009), p0(.073, .049, -.009), .007, gold, 6);
        m.tube(p0(-.043, .073, -.005), p0(.049, -.074, -.005), .007, p.bright, 6);
      }
      line(m, [at(.047, -.035, -.079), at(-.012, .052, -.106), at(-.018, .126, -.063),
        at(-.018, .139, .009), at(.026, .092, .074)], .017, gold, teal);
    }

    // R27. A long diffuser and two swept tail plates on a split cradle.
    function diffuser(m, base, at) {
      const axis = unit([.249, .136, -1]), c = at(-.191, .048, .029);
      const point = local(c, axis);
      lathe(m, c, axis, [[-.423, .048], [-.33, .083], [-.283, .091], [-.264, .077],
        [-.198, .074], [-.146, .091], [-.066, .152], [-.011, .153]],
        [alloy, cobalt, gold, p.hull, gold, cobalt, p.bright, p.inset]);
      wheel(m, point(0, 0, .012), axis, .141, cobalt, gold, 12, .55, stators);
      for (const s of signs) {
        link(m, add(base, [0, 0, .087 * s]), point(0, -.042, -.223 - .124 * s), .031, copper);
        const wing = [[.019, -.135], [.114, -.095], [.194, -.361], [.078, -.287]];
        m.extrude(wing.map(([h, d]) => point(s * .063, h * s, d)),
          [.017, 0, 0], gold, cobalt);
        m.tube(point(s * .063, .113 * s, -.103), point(s * .063, .19 * s, -.353), .009, p.metal);
      }
    }

    const circuits = {
      1: circuit(throttle, scarlet, -1, -.797, .718, 2.096, .37),
      3: circuit(bellmouth, cobalt, 1, 1.148, .993, .597, .273),
      5: circuit(filter, violet, 1, -.84, .682, 1.116, .364),
      7: circuit(poppets, orange, -1, -.681, .705, 1.968, .31),
      10: circuit(receiver, cobalt, -1, -.728, .681, 1.297, .634),
      12: circuit(pressure, scarlet, 1, -.702, .704, 1.375, .25),
      13: circuit(transfer, teal, -1, -.821, .73, 1.932, .433),
      15: circuit(vector, orange, 1, 1.137, .981, .88, .356),
      16: circuit(separator, orange, -1, -.769, .727, 1.256, .462),
      18: circuit(manifold, violet, 1, -.732, .747, 1.913, .324),
      21: circuit(oilReturn, copper, -1, -.683, .706, 1.249, .372),
      22: circuit(starter, violet, -1, 1.152, .978, 1.023, .322),
      23: circuit(shutters, scarlet, 1, -.79, .718, 2.013, .393),
      25: circuit(horns, teal, 1, 1.131, 1.01, .439, .308),
      27: circuit(diffuser, cobalt, -1, -.759, .745, 2.419, .354),
    };
    (race.partSides ??= {}).turbo = race.partViews.turbo.map((_, n) => circuits[n]?.views);

    const builds = [
      null, pulse, pair(longtail), port(scoop), pair(vortex), port(roots), pair(trumpets),
      delta, pair(wedge), butterflies, tandem, pair(canard), port(stacked), cascade, pair(annular),
      port(harrier), stinger, pair(dynamo), port(trident), pair(marlin), caldera, screws,
      quasar, port(fork), pair(orbital), port(cobra), pair(crosswind), corsair, pair(regent),
      pair(binary),
    ];
    // Per-hull risers above the factory side cases, outside the rider's
    // footwell. The tallest racks carry a proportionally smaller power unit.
    // Keep the entire contact footprint in place on the original tread.
    const risers = [
      0, 0, 0, 0.09, 0.09, 0.11, 0.07, 0.11, 0.09, 0,
      0, 0, 0, 0, 0, 0.09, 0.13, 0.13, 0.05, 0.05,
      0.03, 0, 0, 0, 0, 0.05, 0.09, 0.15, 0.24, 0.13,
      0, 0.05, 0.09, 0, 0.09, 0.13, 0.15, 0.05, 0, 0.05,
    ];
    return (mesh, mount, level, modelId) => {
      const v = mesh.vertices, start = v.length;
      mount = { ...mount, shoe: circuits[level] ? twinShoe : railShoe };
      builds[level](mesh, mount);
      circuits[level]?.(mesh, mount);
      const rise = risers[modelId];
      if (!rise || v[start + 2] > 0) return;
      const width = mount.rail[3][1] + 0.01;
      const fit = 1 - 0.72 * rise;
      for (let i = start; i < v.length; i += 10) {
        if (v[i + 1] === mount.shoe.floor) continue;
        const x = Math.sign(v[i]) * width;
        v[i] = x + (v[i] - x) * fit;
        v[i + 1] = 0.409 + rise + (v[i + 1] - 0.409) * fit;
        v[i + 2] = -0.8 + (v[i + 2] + 0.8) * fit;
      }
    };
  };
})();
