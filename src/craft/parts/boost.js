(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, add, sub, length, mix, mul, dot, cross, unit, saddleProfile } = tools;
  const { hull, trim, bright, metal, carbon, graphite, inset, rubber, enamel } = p;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const sides = [-1, 1];
  const tau = Math.PI * 2;
  const violetLight = [.77, .23, 1, 5];
  const lime = [.584, .912, .069, 2];
  const along = (a, v, t) => add(a, mul(v, t));
  const arc = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const offsets = (dir) => {
    const u = unit(cross(dir, Math.abs(dir[1]) < .9 ? Y : Z));
    const v = cross(dir, u);
    return (t, r) => add(mul(u, r * Math.cos(t)), mul(v, r * Math.sin(t)));
  };

  // The aft pad presents a central latch. For paired racks, target the
  // accessible side through the gap between the spoiler and the turbo.
  (race.partViews ??= {}).boost = [
    null,
    [1.315, 0.458, 2.233, 0.974, -0.799, 0.271, 0.378],
    [-1.95, 0.57, 2.563, 1.079, -0.981, 0.271, -0.418],
    [1.97, 0.747, 2.631, 1.284, -1.144, 0.357, 0.501],
    [-1.79, 0.485, 2.607, 1.114, -1.133, 0.271, -0.415],
    [1.16, 0.547, 2.394, 1.041, -0.904, 0.3, 0.376],
    [-1.89, 0.643, 2.72, 1.276, -1.152, 0.326, -0.544],
    [1.73, 0.272, 2.286, 1.004, -0.862, 0.271, 0.381],
    [-1.43, 0.411, 2.49, 1.057, -0.987, 0.271, -0.379],
    [2.116, 0.689, 2.757, 1.28, -1.115, 0.321, 0.51],
    [-2.061, 0.626, 2.813, 1.264, -1.147, 0.311, -0.553],
    [-1.111, 0.391, 2.452, 1.087, -1.01, 0.369, -0.389],
    [1.386, 0.367, 2.686, 1.098, -1.068, 0.271, 0.372],
    [-1.238, 0.485, 2.47, 1.061, -0.969, 0.3, -0.38],
    [0.368, 0.272, 2.69, 1.409, -1.162, 0.361, 0],
    [1.902, 0.448, 2.275, 1.044, -0.953, 0.271, 0.398],
    [-3.107, 0.114, 2.699, 1.394, -1.178, 0.39, 0],
    [1.307, 0.498, 2.517, 1.07, -0.989, 0.276, 0.353],
    [-2.045, 0.643, 2.712, 1.268, -1.142, 0.313, -0.52],
    [-1.426, 0.554, 2.505, 1.418, -1.159, 0.321, 0],
    [1.057, 0.403, 2.339, 1.02, -0.939, 0.383, 0.4],
    [-2.161, 0.695, 2.638, 1.275, -1.123, 0.367, -0.501],
    [-2.778, 0.227, 2.703, 1.413, -1.151, 0.391, 0],
    [1.214, 0.408, 2.307, 1.052, -0.952, 0.347, 0.35],
    [2.01, 0.676, 2.596, 1.268, -1.128, 0.383, 0.486],
    [2.25, 0.577, 2.774, 1.271, -1.123, 0.332, 0.533],
    [-1.32, 0.394, 2.4, 1.026, -0.912, 0.271, -0.363],
    [0.82, 0.426, 2.655, 1.417, -1.177, 0.386, 0],
    [1.37, 0.466, 2.932, 1.307, -1.15, 0.322, 0.518],
    [-2.409, 1.513, 2.877, 1.414, -1.114, .441, -.552],
  ];

  tools.boostParts = ({
    turned, hose, alloy, gold, copper, ice, cobalt, cyan, pink, violet, teal,
    amber, scarlet, mint, orange,
  }) => {
    // All drawings use millimetres. Rotate each rack into its own seat on
    // the hull before conversion to metres and the shared family deformation.
    function rack(draw, x, y, z, slope = 0, side = 1) {
      function install(m, mount, level, id) {
        const { vertices: v, indices: f } = m;
        const start = v.length, first = f.length;
        draw(m);
        const c = Math.cos(slope), s = Math.sin(slope);
        const sign = side < 0 ? -1 : 1;
        const pad = x === 0 ? (saddleProfile(id % 3)[0][2] - .455) * 1000 : 0;
        // The narrow streamliner has an extra fin inboard of the rail.
        // On the short rally chassis the rear cage curls forwards.
        const width = id === 17 && x > 500 ? .905 : 1;
        const forward = id === 4 && (level === 6 || level === 10 || level === 28 || level === 29) ? 48 : 0;
        for (let i = start; i < v.length; i += 10) {
          const h = v[i + 1], d = v[i + 2], nh = v[i + 4], nd = v[i + 5];
          v[i] = sign * width * (x + v[i]) * .001;
          v[i + 1] = (y + pad + h * c - d * s) * .001;
          v[i + 2] = (z + forward + h * s + d * c) * .001;
          v[i + 3] *= sign / width;
          v[i + 4] = nh * c - nd * s;
          v[i + 5] = nh * s + nd * c;
        }
        if (sign < 0) for (let i = first; i < f.length; i += 3)
          [f[i + 1], f[i + 2]] = [f[i + 2], f[i + 1]];
      }
      return install;
    }

    function lathe(m, center, axis, rings, colors, n = 12) {
      const [d, r] = rings[0], offset = offsets(axis);
      const base = along(center, axis, d);
      m.face(Array.from({ length: n }, (_, j) => add(base, offset(tau * j / n, r))),
        colors[0], mul(axis, -1));
      turned(m, center, axis, rings, colors, n);
    }

    function pin(m, a, dir, r = 7, paint = bright) {
      m.tube(along(a, dir, -4), along(a, dir, 4), r, paint, 6, r * .82);
    }

    // The magazine and coil face up towards the service opening, while
    // the legs below remain square to their attachment points.
    function cant(m, start, pivot, angle, depth = 1) {
      const v = m.vertices, c = Math.cos(angle), s = Math.sin(angle);
      for (let i = start; i < v.length; i += 10) {
        const x = v[i], y = v[i + 1] - pivot, u = v[i + 3], w = v[i + 4];
        v[i] = depth * (c * x - s * y);
        v[i + 1] = pivot + c * y + s * x;
        v[i + 3] = (c * u - s * w) / depth;
        v[i + 4] = c * w + s * u;
      }
    }

    // Transport each section parallel to the incoming straight and mitre
    // on the angle bisector. Even the short ferrule bends retain their bore.
    function elbow(m, path, r, paint, n = 7) {
      const start = unit(sub(path[1], path[0]));
      let u = offsets(start)(0, 1);
      const sections = path.map((p, i) => {
        const a = i ? unit(sub(p, path[i - 1])) : start;
        const b = i + 1 < path.length ? unit(sub(path[i + 1], p)) : a;
        const norm = unit(add(a, b)), c = dot(norm, a);
        const v = cross(a, u);
        const ring = Array.from({ length: n }, (_, j) => {
          const angle = j * tau / n;
          const d = add(mul(u, r * Math.cos(angle)), mul(v, r * Math.sin(angle)));
          return along(add(p, d), a, -dot(norm, d) / c);
        });
        u = along(u, norm, -2 * dot(norm, u));
        return ring;
      });
      m.grid(sections, paint, null, true);
    }

    function line(m, path, r, paint, collar = bright) {
      const points = [path[0]];
      for (let i = 1; i < path.length - 1; i++) {
        const p = path[i], a = sub(path[i - 1], p), b = sub(path[i + 1], p);
        const d = Math.min(length(a) * .44, length(b) * .44, r * 2.5);
        if (d < r * 1.3) points.push(p);
        else points.push(along(p, unit(a), d), along(p, unit(b), d));
      }
      points.push(path.at(-1));
      elbow(m, points, r, paint);
      for (const [a, b] of [[path[0], path[1]], [path.at(-1), path.at(-2)]]) {
        m.tube(a, mix(a, b, .48), r * 1.23, rubber);
        m.tube(mix(a, b, .3), mix(a, b, .54), r * 1.32, collar, 8, r * 1.21);
      }
    }

    function coil(m, a, b, radius, gauge, turns, paint) {
      const offset = offsets(unit(sub(b, a)));
      const path = arc(12 * turns, t => add(mix(a, b, t), offset(t * turns * tau, radius)));
      hose(m, path, gauge, paint, 7);
    }

    function plate(m, y, shape, height, paint, edge = carbon) {
      m.extrude(shape.map(([x, z]) => [x, y, z]), [0, height, 0], paint, edge);
    }

    function slab(m, x, y, z, w, h, d, paint, edge = carbon, bevel = 6) {
      const a = w / 2, b = d / 2, u = a - bevel, v = b - bevel;
      plate(m, y, [[-u, -b], [u, -b], [a, -v], [a, v], [u, b], [-u, b], [-a, v], [-a, -v]]
        .map(([dx, dz]) => [x + dx, z + dz]), h, paint, edge);
    }

    function panel(m, x, outline, thickness, top, edge = alloy) {
      m.extrude(outline.map(([z, y]) => [x, y, z]), [thickness, 0, 0], top, edge);
    }

    // Outboard saddles stand on two short cantilevers, with their inner
    // bushings sunk through the cowling into the structural pod beneath it.
    function saddle(m, width, half, paint) {
      for (const s of sides) {
        const z = s * half;
        const shape = [[-69, -17], [width - 17, -14], [width, 0], [width - 17, 14], [-69, 17]];
        plate(m, -23, shape.map(([u, v]) => [u, z + v]), 24, paint, graphite);
        m.extrude([[-197, -114], [-168, -114], [-29, -23], [-69, 0], [-197, -83]]
          .map(([u, v]) => [u, v, z - 14]), [0, 0, 28], metal, graphite);
        m.tube([-175, -284, z], [-175, -88, z], 25, trim, 8, 21);
        m.tube([-175, -123, z], [-175, -106, z], 25, metal, 8);
        pin(m, [-175, -72, z], Y, 10);
        pin(m, [width - 17, 1, z], Y);
        m.tube([-175, -207, z], [-21, -16, z], 13, alloy);
      }
    }

    function cell(m, a, b, radius, paint, ring, n = 12) {
      const axis = unit(sub(b, a)), d = length(sub(b, a)), r = radius;
      lathe(m, a, axis, [
        [0, .51 * r], [.18 * r, .84 * r], [.54 * r, r], [d - 1.22 * r, r],
        [d - .83 * r, .9 * r], [d - .45 * r, .5 * r], [d - .41 * r, .36 * r],
        [d, .36 * r],
      ], [metal, paint, paint, paint, paint, bright, gold, trim], n);
      for (const t of [.235, .69])
        m.tube(mix(a, b, t), mix(a, b, t + .073), r + 3, ring, n);
    }

    // Bezel, inset glass and pointer remain separate at close range.
    function gauge(m, center, dir, r, color) {
      lathe(m, center, dir, [[-13, r * .94], [-3, r], [3, r * .98], [5, r * .85],
        [4, r * .77], [1, r * .75]], [hull, metal, bright, alloy, inset, enamel], 16);
      const ring = offsets(dir);
      for (let i = 0; i < 7; i++) {
        const at = k => add(along(center, dir, 1.5), ring(.42 + .739 * i, r * k));
        m.tube(at(.54), at(.69), r * .042, i < 2 ? scarlet : trim, 5);
      }
      const hub = along(center, dir, 2.4);
      m.tube(hub, add(hub, ring(2.31, .62 * r)), .082 * r, color, 6, .035 * r);
      pin(m, hub, dir, r * .13, inset);
    }

    // 1. Replaceable twin capsules in a recessed shoulder socket.
    function capsules(m) {
      slab(m, 0, -76, 0, 163, 80, 196, graphite, hull, 36);
      for (const s of sides) {
        const x = s * 35;
        lathe(m, [x, 27, -108], Z, [
          [0, 11], [5, 21], [16, 29], [29, 31], [164, 31],
          [176, 29], [189, 21], [193, 13], [198, 12],
        ], [alloy, bright, metal, s > 0 ? teal : enamel, metal, bright, alloy, gold, mint], 12);
        m.tube([x, 57, -56], [x, 57, 34], 4, s > 0 ? mint : teal, 6);
        for (const z of [-65, 36]) {
          m.tube([x, 27, z], [x, 27, z + 13], 34, trim, 12);
          pin(m, [x, 61, z + 6], Y, 6);
        }
        m.tube([x, 27, 86], [x, 27, 106], 9, copper);
        pin(m, [s * 73, 4, -26], Y);
      }
      line(m, [[-35, 27, 101], [-35, 27, 134], [35, 27, 134], [35, 27, 101]], 7, metal, teal);
    }

    // 2. A long strapped pressure bottle discharges through a valve and
    // bypass line on each side. Both brass stems remain accessible aft.
    function flasks(m) {
      cell(m, [0, 49, 176], [0, 49, -166], 49, cobalt, bright, 16);
      for (const z of [-69, 84]) {
        slab(m, 0, -119, z, 123, 123, 31, alloy, trim, 9);
        for (const s of sides) pin(m, [s * 51, 4, z], Y, 8);
      }
      m.tube([0, 49, -162], [0, 49, -181], 21, copper, 8);
      m.tube([0, 49, -171], [62, 49, -171], 11, bright, 8);
      m.tube([1, 49, -170], [1, 73, -170], 8, gold);
      m.tube([1, 71, -170], [1, 82, -170], 22, scarlet, 10);
      pin(m, [1, 82, -170], Y);
      line(m, [[57, 49, -171], [81, 49, -171], [81, 25, -136],
        [81, 17, 84], [46, -2, 84]], 9, rubber, gold);
      m.tube([36, 82, -51], [36, 82, 68], 5, p.blue, 6);
      slab(m, 18, 74, 10, 28, 26, 121, hull, trim, 7);
      for (let j = 0; j < 5; j++) {
        const z = -36 + j * 23;
        m.tube([27, 99, z], [j % 2 ? 17 : 9, 99, z], 4, bright, 5);
      }
    }

    // 3. The outboard V cradle feeds a bifurcated manifold.
    function quartet(m) {
      saddle(m, 71, 66, scarlet);
      slab(m, 0, -18, 0, 111, 28, 173, trim, carbon, 30);
      for (const s of sides) {
        const base = [0, 2, s * 43], end = [0, 231, s * 83];
        cell(m, base, end, 41, scarlet, alloy, 12);
        m.tube(end, [0, 244, s * 87], 18, bright, 8);
        m.tube([0, 231, s * 83], [0, 237, s * 85], 21, hull, 10);
        m.tube([38, 72, s * 56], [38, 124, s * 65], 5, amber, 6);
      }
      line(m, [[0, 236, -87], [0, 265, -87], [23, 277, 0],
        [0, 265, 87], [0, 236, 87]], 9, trim, gold);
      m.tube([0, 19, 0], [23, 276, 0], 11, gold);
      m.tube([1, 1, 0], [1, 32, 0], 19, rubber, 10);
    }

    // 4. A vacuum-insulated cryogenic cassette with a six-point frost
    // emblem, recessed blue window and fold-over white corner protectors.
    function cryoblock(m) {
      const skin = [[-91, -88], [-54, -129], [69, -113], [86, -73],
        [86, 47], [34, 111], [-39, 111], [-91, 62]];
      plate(m, -89, skin.map(([x, z]) => [x * .71, z * .68]), 96, cobalt, trim);
      plate(m, -5, skin, 79, enamel, cobalt);
      plate(m, 71, skin.map(([x, z]) => [x * .879, z * .884]), 9, graphite, bright);
      lathe(m, [-7, 81, -20], Y, [[-3, 62], [5, 60], [5, 51], [2, 47]],
        [metal, enamel, cyan, p.visor], 12);
      for (let j = 0; j < 6; j++) {
        const t = j * tau / 6;
        const at = (u, r) => [-7 + r * Math.cos(u), 83, -20 + r * Math.sin(u)];
        m.tube(at(t, 0), at(t, 41), 3.6, ice, 6);
        for (const s of sides) m.tube(at(t, 21), at(t + .347 * s, 32), 2.9, ice, 5);
      }
      for (const z of [-70, -35, 0, 35]) {
        panel(m, 81, [[z - 11, 6], [z + 11, 6], [z + 21, 64], [z, 64]], 13, enamel, alloy);
        panel(m, 93, [[z - 6, 14], [z + 6, 14], [z + 14, 53], [z + 2, 53]], 3, p.blue, cyan);
      }
      for (const s of sides) {
        pin(m, [s * 47, 80, -89], Y);
        line(m, [[s * 45, 68, 43], [s * 45, 94, 43], [s * 45, 94, 77],
          [s * 45, 32, 125], [s * 45, 32, 81]], 8, enamel, cyan);
      }
    }

    // 5. Three short cross-flow bottles sit in individual open-ended slots
    // in the sponson inserts. Their top straps follow the sloping deck.
    function sixPack(m) {
      for (let i = -1; i <= 1; i++) {
        const z = i * 87;
        slab(m, -22, -85, z, 132, 89, 46, trim, carbon, 12);
        cell(m, [90 - 11 * i, 41, z], [-94, 41, z], 37, i ? violet : gold, metal, 10);
        m.tube([78 - 11 * i, 41, z], [94 - 11 * i, 41, z], 16, hull, 8);
        pin(m, [94 - 11 * i, 41, z], X, 10, i ? violetLight : amber);
        m.tube([-89, 41, z], [-104, 41, z], 10, copper);
      }
      m.tube([-102, 41, -96], [-102, 41, 96], 12, alloy);
      for (const s of sides) pin(m, [-102, 51, s * 73], Y);
    }

    // 6. The receiver sits outboard of the footwell. An oblique gauge
    // faces the mechanic above the discharge valve.
    function receiver(m) {
      saddle(m, 79, 58, teal);
      lathe(m, [0, 7, 0], Y, [[-19, 61], [0, 66], [17, 66], [20, 42], [36, 67],
        [59, 76], [163, 76], [190, 65], [209, 42], [214, 21], [235, 21]],
        [carbon, alloy, bright, metal, teal, teal, teal, teal, bright, copper, gold], 20);
      for (const y of [81, 148]) m.tube([0, y, 0], [0, y + 11, 0], 79, alloy, 18);
      const dir = unit([1, .53, -.27]);
      m.tube([0, 215, 0], [65, 244, -18], 15, bright);
      gauge(m, [66, 245, -18], dir, 44, scarlet);
      m.tube([0, 234, 0], [0, 250, 0], 34, orange, 10, 30);
      pin(m, [0, 250, 0], Y, 10);
      line(m, [[0, 225, 0], [0, 225, 82], [29, 194, 100],
        [29, 59, 100], [0, 44, 52]], 12, rubber, gold);
    }

    // 7. A wedge of sealed, individually removable hexagonal cold cells.
    function iceCells(m) {
      plate(m, -85, [[-87, -118], [2, -118], [106, 4], [59, 86], [-51, 125], [-85, 88]],
        94, alloy, hull);
      for (const [x, z, h] of [[-53, -96, 65], [17, -84, 65], [-28, -34, 55],
        [42, -24, 55], [-58, 24, 44], [11, 34, 44], [-30, 91, 33]]) {
        lathe(m, [x, 0, z], Y, [[1, 29], [16, 37], [h, 37], [h + 9, 33],
          [h + 9, 27], [h + 3, 25], [h - 5, 23]],
          [cyan, cobalt, metal, enamel, trim, cyan, ice], 6);
        m.tube([x, h - 6, z], [x, h + 1, z], 17, p.visor, 6, 14);
        m.tube([x, h, z], [x, h + 3, z], 10, p.blue, 6);
      }
      line(m, [[28, 12, -101], [83, 21, -71], [112, 21, -16],
        [81, 21, 47], [60, 12, 72], [3, 12, 68]], 9, bright, cyan);
      for (const z of [-61, 64]) pin(m, [-79, 9, z], Y, 7);
    }

    // 8. Lightning arrestor. The jagged conductor bridges two ceramic
    // standoffs above a forked graphite skid, with a second return below.
    function storm(m) {
      const towers = [[-45, -112], [38, 118]];
      for (const [x, z] of towers) {
        lathe(m, [x, 0, z], Y, [[-93, 37], [2, 46], [8, 39], [8, 28],
          [53, 26], [57, 34], [77, 29], [77, 21], [91, 20]],
          [hull, cobalt, alloy, enamel, bright, cobalt, metal, gold, amber], 10);
        for (const y of [15, 30, 45]) m.tube([x, y, z], [x, y + 8, z], 36, enamel, 10, 32);
        pin(m, [x, 91, z], Y, 12);
      }
      const bolt = [[[-63, -118], [-18, -124], [57, -11], [-11, -11]],
        [[57, -11], [76, 17], [-70, 17], [-88, -11]],
        [[-70, 17], [-4, 17], [56, 114], [19, 128]]];
      for (const face of bolt) plate(m, 70, face, 17, gold, copper);
      line(m, [[-45, 85, -109], [26, 87, 2], [-36, 87, 2], [38, 85, 114]], 5, amber, trim);
      for (const s of sides) {
        const points = [[-45, 17, -112], [s * 73, 17, s * 31], [38, 17, 118]];
        line(m, points, 18, carbon, cobalt);
        line(m, points.map(([x, h, z]) => [x, h + 15, z]), 5, p.blue);
      }
    }

    // 9. Ceramic-ended plasma tube. The copper winding is continuous
    // from one electrode to the other, inside a split crash cage.
    function plasma(m) {
      saddle(m, 76, 43, violet);
      lathe(m, [0, 0, 0], Y, [[-17, 73], [9, 74], [17, 68], [31, 54], [38, 38],
        [56, 33], [187, 33], [203, 38], [212, 54], [231, 66], [245, 42], [249, 21]],
        [carbon, violet, metal, violet, bright, violetLight, bright, violet, graphite,
          metal, violet, violetLight], 16);
      coil(m, [0, 29, 0], [0, 211, 0], 45, 7, 5, copper);
      for (const s of sides) {
        line(m, [[0, 4, s * 51], [0, 36, s * 89], [0, 179, s * 89],
          [0, 231, s * 58], [0, 231, s * 44]], 13, hull, bright);
        m.tube([0, 63, s * 88], [0, 143, s * 88], 15, violet);
        m.tube([13, 69, s * 88], [13, 113, s * 88], 4, ice, 6);
      }
      pin(m, [0, 249, 0], Y, 10);
    }

    // 10. Articulated spherical reservoir with an equatorial seam. The
    // trunnions seat in the arms of a single forward-raked cast cradle.
    function sphere(m) {
      saddle(m, 49, 52, gold);
      const c = [0, 135, 0];
      m.blob(c, [93, 93, 93], teal, 20, 14);
      lathe(m, c, Y, [[-14, 93], [-9, 97], [9, 97], [14, 93]],
        [bright, gold, bright, teal], 20);
      lathe(m, c, Y, [[79, 43], [93, 47], [102, 41], [105, 31], [101, 28]],
        [trim, bright, gold, inset, mint], 14);
      for (let j = 0; j < 4; j++) {
        const t = (.125 + j * .25) * tau;
        const strap = arc(7, k => {
          const a = k * 1.17;
          return add(c, [93 * Math.cos(a) * Math.sin(t), 93 * Math.sin(a), 93 * Math.cos(a) * Math.cos(t)]);
        });
        hose(m, strap, 5, bright, 6);
      }
      for (const s of sides) {
        const shape = [[-77, -9], [42, -9], [36, 42], [26, 142], [15, 166],
          [-6, 174], [-27, 159], [-53, 71]];
        m.extrude(shape.map(([x, y]) => [x, y, s * 96]), [0, 0, s * 15], metal, trim);
        m.tube([8, 135, s * 82], [8, 135, s * 116], 29, graphite, 10, 24);
        pin(m, [8, 135, s * 116], mul(Z, s), 16, gold);
        m.tube([0, -9, s * 47], [0, 7, s * 97], 19, alloy);
      }
      line(m, [[0, 80, 0], [0, 21, 0], [0, -6, 47]], 21, trim, bright);
    }

    // 11. The ice cascade uses four descending trays, the return sweeps
    // under the steps into the pod instead of crossing the service lids.
    function cascade(m) {
      panel(m, -51, [[-159, -76], [-159, 72], [-123, 81], [149, 17], [149, -76]],
        102, cobalt, hull);
      for (let j = 0; j < 4; j++) {
        const z = -117 + j * 75, h = 88 - 17 * j, a = 64 + j * 9;
        slab(m, 0, -6, z, 2 * a, h, 61, cyan, alloy, 10);
        slab(m, 0, h - 16, z, 2 * a + 8, 18, 61, cobalt, p.blue, 12);
        slab(m, 0, h - 1, z, 2 * a + 13, 10, 64, j < 2 ? cobalt : p.visor, metal, 13);
        m.tube([-a + 9, h + 8, z], [a - 9, h + 8, z], 7, metal, 8);
        m.tube([-a + 17, h + 8, z], [a - 17, h + 8, z], 8, j < 2 ? ice : cyan, 8);
        pin(m, [a - 9, h + 9, z], Y);
      }
      line(m, [[48, 37, -121], [93, 37, -121], [111, 32, -38],
        [111, 1, 128], [53, 1, 128]], 8, p.blue, enamel);
    }

    // 12. Exposed return spring and ram between red end stops.
    function pulse(m) {
      for (const s of sides) {
        const z = s * 158;
        slab(m, 0, -94, z, 132, 133, 38, scarlet, trim, 11);
        m.tube([0, 47, z - 22], [0, 47, z + 22], 43, scarlet, 12);
        for (const k of sides) pin(m, [k * 53, 39, z], Y);
      }
      m.tube([0, 47, -156], [0, 47, 159], 16, metal, 12);
      m.tube([0, 47, -152], [0, 47, -32], 29, rubber, 12);
      m.tube([0, 47, -50], [0, 47, -12], 43, bright, 12, 40);
      coil(m, [0, 47, -16], [0, 47, 141], 30, 6, 6, gold);
      for (const s of sides) {
        m.tube([s * 52, 23, -152], [s * 52, 23, 152], 11, alloy);
        line(m, [[s * 35, 44, -152], [s * 59, 62, -119],
          [s * 59, 62, -74], [s * 9, 54, -74]], 7, scarlet, amber);
      }
    }

    // 13. Castellated bus bars expose the heads of a capacitor bank.
    function supercells(m) {
      const base = [[-102, -104], [-67, -158], [21, -158], [74, -113], [107, 27],
        [46, 159], [-42, 159], [-102, 48]];
      plate(m, -87, base.map(([x, z]) => [x * .66, z * .68]), 96, trim, carbon);
      plate(m, 4, base, 16, graphite, gold);
      for (let i = 0; i < 5; i++) {
        const z = -109 + i * 54, x = i === 4 ? -1 : -27 + i * 14;
        const h = 77 - i * 8;
        slab(m, x, 14, z, 120, h - 14, 47, i % 2 ? teal : trim, hull, 10);
        for (const s of sides) {
          pin(m, [x + 42 * s, h, z], Y, 12, i % 2 ? bright : copper);
          m.tube([x + 22 * s, h, z - 8], [x, h, z + 11], 5, mint, 6);
        }
      }
      for (const s of sides) {
        const wire = [[-27, 77, -109], [-13, 69, -55], [1, 61, -1],
          [15, 53, 53], [-1, 45, 107]].map(([x, y, z]) => [x + s * 42, y + 3, z]);
        hose(m, wire, 6, s > 0 ? gold : bright);
      }
    }

    // 14. Pancake flywheel. The opposed pole shoes hold stationary
    // copper laminations over an annular rotor with a flush central lock.
    function flux(m) {
      lathe(m, [0, 0, 0], Y, [[-34, 66], [4, 83], [9, 96], [26, 96],
        [31, 92], [31, 77], [25, 73], [21, 73]],
        [carbon, alloy, trim, bright, copper, gold, hull, inset], 24);
      lathe(m, [0, 21, 0], Y, [[-4, 68], [5, 68], [8, 63], [8, 50],
        [2, 45], [2, 28], [13, 24], [16, 20]],
        [metal, enamel, teal, bright, trim, metal, gold, hull], 20);
      pin(m, [0, 37, 0], Y, 14, bright);
      for (let j = 0; j < 8; j++) {
        const a = tau * j / 8;
        pin(m, [57 * Math.cos(a), 29, 57 * Math.sin(a)], Y, 6, j % 2 ? trim : mint);
      }
      for (const s of sides) {
        slab(m, s * 87, 6, 0, 32, 34, 81, gold, graphite, 11);
        for (const z of [-24, -8, 8, 24])
          m.tube([s * 75, 38, z], [s * 99, 38, z], 6, copper, 6);
      }
    }

    // 15. Two armoured check valves feed the pointed pressure plenum.
    function vulcan(m) {
      const keel = [[-103, -147], [90, -128], [88, -24], [13, 164], [-27, 164], [-103, -68]];
      plate(m, -82, keel.map(([x, z]) => [.68 * x, .71 * z]), 94, alloy, carbon);
      plate(m, 4, keel, 25, scarlet, graphite);
      for (const s of sides) {
        const face = [[s * 8, -123], [s * 84, -111], [s * 76, -23], [s * 8, 138]];
        const lower = face.map(([x, z]) => [x, 21, z]);
        const upper = face.map(([x, z]) => [.89 * x, 67 - z * .13, z * .93]);
        for (let j = 0; j < 4; j++) {
          const k = (j + 1) % 4;
          m.face([lower[j], lower[k], upper[k], upper[j]], j ? scarlet : trim, sub(lower[j], [0, 40, 0]));
        }
        m.face(upper, scarlet, Y);
        for (let j = 0; j < 3; j++) {
          const z = -46 + 36 * j, a = s * (60 - 10 * j);
          const cut = [[s * 13, z], [a, z - 22], [a - s * 2, z - 7], [s * 13, z + 15]];
          m.extrude(cut.map(([x, d]) => [x, 64 - .14 * d, d]), [0, 6, 0], inset, copper);
          m.tube([s * 18, 70 - .14 * z, z + 4], [a - 3 * s, 73 - .14 * z, z - 16], 3, amber, 6);
        }
        lathe(m, [s * 45, 59, -90], Y, [[-7, 24], [26, 24], [33, 17], [33, 12]],
          [hull, bright, gold, amber], 10);
        pin(m, [s * 45, 92, -90], Y, 8, copper);
        line(m, [[s * 45, 76, -100], [s * 45, 64, -138],
          [s * 73, 33, -134], [s * 78, 20, -81]], 7, graphite, gold);
        pin(m, [s * 77, 29, -26], Y, 7);
        pin(m, [s * 16, 29, 122], Y, 6);
      }
      m.tube([0, 72, -109], [0, 36, 144], 12, trim, 8, 6);
    }

    // 16. Inverted bow springs. The leaves share an anchor at the latch
    // and bear on two offset eccentrics under the tensioning cord.
    function cinch(m) {
      slab(m, 0, -37, -37, 107, 46, 70, alloy, graphite, 17);
      lathe(m, [0, 7, -39], Y, [[0, 40], [16, 39], [21, 33], [21, 26], [18, 21]],
        [hull, orange, bright, gold, inset], 14);
      pin(m, [0, 25, -39], Y, 13);
      for (const s of sides) {
        for (const i of [0, 1]) {
          const leaves = arc(10, t => {
            const x = s * (28 + 94 * t), z = -36 + 91 * t * t + 21 * i;
            return [[x, 3, z], [x, 25 - 9 * t, z], [x, 25 - 9 * t, z + 13], [x, 3, z + 13]];
          });
          m.grid(leaves, i ? copper : orange, null, true);
        }
        const hub = [s * 114, 0, 63];
        lathe(m, hub, Y, [[-4, 28], [10, 28], [13, 23], [18, 23], [20, 28],
          [26, 28], [27, 15]], [trim, alloy, hull, alloy, graphite, bright, trim], 12);
        pin(m, [s * 114, 27, 63], Y, 9);
        line(m, [[s * 110, 14, 63], [s * 67, 14, 79], [0, 14, 41]],
          5, p.red, metal);
      }
      m.tube([0, 13, -38], [0, 13, 46], 14, bright, 8, 9);
      pin(m, [0, 21, 39], Y, 7, gold);
    }

    // 17. Long tapered accumulator locked between two short stays. A
    // pilot line follows the narrowing body into the forward regulator.
    function lance(m) {
      for (const z of [-158, 125]) {
        slab(m, 0, -80, z, 82, 105, 34, metal, hull, 10);
        m.tube([0, 32, z - 21], [0, 32, z + 21], z < 0 ? 34 : 24, trim, 10);
      }
      lathe(m, [0, 34, 0], Z, [[-242, 7], [-192, 24], [-181, 27], [-133, 31],
        [-104, 39], [-68, 42], [64, 31], [91, 24], [133, 18], [202, 11]],
        [bright, gold, alloy, trim, gold, enamel, gold, alloy, hull, mint], 12);
      for (const z of [-168, -121, 76]) {
        const r = z < 0 ? 36 : 29;
        m.tube([0, 34, z], [0, 34, z + 14], r, teal, 12);
      }
      line(m, [[24, 34, -151], [60, 34, -151], [60, 34, -42],
        [43, 26, 146], [10, 29, 146]], 7, teal, bright);
      m.tube([0, 72, -69], [0, 64, 46], 5, teal, 6, 3);
    }

    // 18. Three high-current capacitor stacks splay out from the common
    // collector. A copper bus tracks the three terminal heights.
    function ampere(m) {
      saddle(m, 62, 66, copper);
      slab(m, 0, -17, 0, 85, 57, 162, metal, cobalt, 17);
      const bus = [];
      for (let i = -1; i <= 1; i++) {
        const a = [0, 28, i * 44], b = [i * 13, i ? 208 : 273, i * 91];
        const at = t => mix(a, b, t);
        m.tube(a, b, 13, gold, 8);
        m.tube(at(.04), at(.24), 22, hull, 10, 25);
        for (let j = 0; j < 5; j++) {
          const u = .23 + j * .12;
          m.tube(at(u), at(u + .083), 28, j % 2 ? enamel : p.blue, 10, 21);
        }
        m.tube(at(.83), at(.95), 24, copper, 10, 19);
        pin(m, b, Y, 14, bright);
        bus.push(at(.89));
      }
      line(m, bus, 10, copper, bright);
      line(m, [[6, 107, -51], [46, 102, -51], [46, 51, 37], [12, 31, 65]], 9, rubber, gold);
    }

    // 19. A serpentine inductor is embedded in an asymmetric insulating
    // bed. Stepped bends leave a gap between adjacent copper passes.
    function copperhead(m) {
      const bed = [[-81, -61], [-50, -86], [51, -86], [81, -61],
        [81, 47], [19, 106], [-37, 105], [-81, 39]];
      plate(m, -37, bed, 43, graphite, hull);
      plate(m, 4, bed.map(([x, z]) => [x * .91, z * .92]), 6, inset, bright);
      const spine = [[-52, 16, -61], [47, 16, -61]];
      for (let j = 0; j < 4; j++) {
        const s = j % 2 ? -1 : 1, start = -61 + 29 * j;
        for (let i = 1; i <= 6; i++) {
          const t = i * Math.PI / 6;
          spine.push([s * (47 + 14.5 * Math.sin(t)), 16, start + 14.5 * (1 - Math.cos(t))]);
        }
        spine.push([-s * (j === 3 ? 17 : 47), 16, start + 29]);
      }
      hose(m, spine, 8, copper, 8);
      for (const [x, y, z] of [spine[0], spine.at(-1)]) {
        lathe(m, [x, y, z], Y, [[-10, 15], [6, 16], [11, 12], [12, 8]],
          [teal, metal, bright, mint], 8);
      }
      for (const x of [-21, 23]) slab(m, x, 18, -15, 13, 8, 109, teal, trim, 4);
      for (const s of sides) pin(m, [s * 61, 8, -70], Y);
      slab(m, -9, 8, 78, 46, 11, 20, mint, teal, 6);
    }

    // 20. A floating armature rides two rails. Its field coils sit
    // between independent stops and the tall release bridge.
    function maglev(m) {
      for (const s of sides) {
        const x = s * 67;
        panel(m, x - 12, [[-158, -82], [-158, 19], [-135, 47],
          [131, 47], [175, 0], [175, -82]], 24, trim, graphite);
        m.tube([x, 44, -138], [x, 44, 131], 11, bright, 10);
        m.tube([x, 44, -123], [x, 44, -86], 20, orange, 10);
        m.tube([x, 44, 68], [x, 44, 111], 18, teal, 10);
        coil(m, [x, 44, 4], [x, 44, 76], 16, 5, 4, copper);
        for (const z of [-117, 91]) pin(m, [x, 59, z], Y, 8);
      }
      slab(m, 0, -27, -142, 131, 52, 24, alloy, carbon);
      slab(m, 0, -21, 129, 128, 40, 31, alloy, carbon);
      slab(m, 0, 21, -21, 182, 38, 58, hull, teal, 14);
      const slug = [[-71, -47], [-51, -76], [51, -76], [71, -47],
        [42, 4], [0, 42], [-42, 4]];
      plate(m, 53, slug, 15, bright, alloy);
      for (const s of sides) {
        const arrow = [[s * 45, -49], [s * 53, -33], [0, 24], [0, -3]];
        plate(m, 66, arrow, 7, teal, trim);
        m.tube([s * 42, 72, -37], [0, 72, 11], 4, mint, 6);
      }
    }

    // 21. A toroidal store with an open centre. Thick insulated windings
    // wrap the core around the hoop instead of crossing the aperture.
    function gauss(m) {
      saddle(m, 69, 53, trim);
      const start = m.vertices.length;
      const bend = (t, r, x = 0) => [x, 151 + r * Math.cos(t), r * Math.sin(t)];
      const pipe = (t, u, r, paint, n) =>
        hose(m, arc(n, a => bend(t + a * u, 91)), r, paint, 10);
      pipe(0, tau, 26, cobalt, 40);
      for (let j = 0; j < 5; j++) {
        const t = tau * j / 5;
        pipe(t - .109, .218, 33, gold, 3);
        pipe(t - .043, .086, 35, bright, 2);
        const winding = arc(30, u => {
          const a = u * tau * 3;
          return bend(t + .096 + u * 1.066, 91 - Math.cos(a) * 29, Math.sin(a) * 29);
        });
        hose(m, winding, 7, copper, 6);
      }
      cant(m, start, 151, .35);
      for (const s of sides) {
        const support = [[s * 29, -7], [s * 81, -7], [s * 91, 77],
          [s * 71, 107], [s * 46, 65]];
        panel(m, -24, support, 48, alloy, carbon);
        pin(m, [24, 21, s * 59], X, 10);
      }
    }

    // 22. Split pressure bladder. Each painted half follows a curved rib
    // and leaves the illuminated spinal lock visible along its full length.
    function scarab(m) {
      lathe(m, [0, 0, 0], Y, [[-34, 57], [-1, 84], [11, 80], [12, 69]],
        [carbon, gold, trim, hull], 16);
      for (const s of sides) {
        const sections = [[-77, 22, 14], [-58, 61, 30], [-17, 81, 47],
          [25, 76, 46], [66, 49, 37], [92, 23, 24]];
        const at = ([z, w, h], a) => [s * (8 + w * Math.sin(a)), 8 + h * Math.cos(a), z];
        const rows = sections.map(station => arc(9, t => at(station, t * 1.73 - .084)));
        m.grid(rows, teal, Y);
        const inner = rows.map(row => row[0]), outer = rows.map(row => row.at(-1));
        m.grid([inner, inner.map(([x, h, z]) => [x, -3, z])], gold, [-s, 0, 0]);
        m.face(rows[0], alloy, [0, 0, -1]);
        m.face(rows.at(-1), alloy, Z);
        hose(m, outer, 5, copper, 6);
        for (const i of [1, 3, 4]) {
          hose(m, arc(8, t => at(sections[i], t * 1.45)), 4, i === 3 ? bright : gold, 6);
        }
        const catchPlate = [[65, -44], [108, -61], [126, -42], [97, 52], [59, 51]];
        plate(m, 3, catchPlate.map(([x, z]) => [s * x, z]), 12, trim, metal);
        m.tube([s * 102, 14, -25], [s * 89, 14, 33], 6, gold);
        pin(m, [s * 106, 16, -40], Y, 10, mint);
      }
      m.tube([0, 5, -63], [0, 39, 3], 12, trim, 8);
      m.tube([0, 41, -21], [0, 36, 67], 6, mint, 8);
      lathe(m, [0, 17, -47], Y, [[-8, 24], [17, 24], [28, 17], [29, 11]],
        [trim, copper, gold, mint], 10);
    }

    // 23. Open delta frame. Each of the three isolated junctions has
    // its own ceramic bush and the lower return conductor is exposed.
    function vector(m) {
      const corners = [[-88, -125], [85, -101], [-7, 147]];
      for (let i = 0; i < 3; i++) {
        const [x, z] = corners[i], [u, v] = corners[(i + 1) % 3];
        const h = i === 2 ? 31 : 48, end = i === 1 ? 31 : 48;
        lathe(m, [x, 0, z], Y, [[-96, 22], [-7, 30], [8, 32], [h, 29],
          [h + 9, 34], [h + 18, 30], [h + 18, 23], [h + 15, 20]],
          [carbon, alloy, trim, metal, scarlet, bright, trim, amber], 10);
        pin(m, [x, h + 15, z], Y, 12, gold);
        const a = [x, h - 10, z], b = [u, end - 10, v];
        for (let j = 0; j < 4; j++)
          m.tube(mix(a, b, j / 4), mix(a, b, (j + 1) / 4), 15, scarlet, 8);
        m.tube([x, 11, z], [u, 11, v], 10, gold);
        for (const t of [.22, .71]) m.tube(mix(a, b, t), mix(a, b, t + .089), 19, alloy, 8);
        m.tube(add(mix(a, b, .34), [0, 14, 0]), add(mix(a, b, .64), [0, 14, 0]), 6, amber, 6);
      }
    }

    // 24. A high voltage arrester canted forward between twin cheek
    // plates. The dark tie-rod runs inside the porcelain petticoats.
    function fulgur(m) {
      saddle(m, 68, 61, cobalt);
      const foot = [0, 4, -53], tip = [0, 264, 116], axis = unit(sub(tip, foot));
      const at = t => mix(foot, tip, t);
      m.tube(foot, tip, 17, hull, 10);
      m.tube(foot, at(.18), 43, metal, 12, 31);
      m.tube(at(.15), at(.25), 29, cobalt, 10, 25);
      for (let j = 0; j < 6; j++) {
        const k = .216 + j * .097;
        m.tube(at(k), at(k + .034), 41, cobalt, 12, 43);
        m.tube(at(k + .032), at(k + .098), 43, enamel, 12, 22);
        m.tube(at(k + .077), at(k + .104), 27, j % 2 ? cyan : gold, 10);
      }
      lathe(m, at(.797), axis, [[-6, 27], [13, 36], [29, 36], [42, 27], [44, 21], [62, 18]],
        [metal, cobalt, metal, bright, gold, ice], 12);
      line(m, [[0, 0, 65], [0, 96, 118], [0, 169, 141], [0, 243, 97]], 11, cobalt, gold);
      for (const s of sides) {
        panel(m, s * 31, [[-84, -8], [-15, 78], [44, 83], [73, -7]], s * 9, trim, alloy);
        pin(m, [s * 39, 46, -8], mul(X, s), 11);
      }
    }

    // 25. An indexed magazine. Five topped-up cartridges, one empty
    // well, a locking lever and a raised brass detent.
    function calibre(m) {
      saddle(m, 46, 63, lime);
      const start = m.vertices.length, center = [0, 131, 0];
      lathe(m, center, X, [[-72, 81], [-57, 98], [-36, 98], [-32, 90], [36, 90],
        [41, 102], [56, 102], [62, 97], [62, 88], [56, 85]],
        [metal, lime, bright, graphite, metal, lime, bright, trim, alloy, hull], 24);
      lathe(m, center, X, [[46, 27], [72, 25], [76, 19], [76, 13]],
        [bright, alloy, gold, carbon], 8);
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6, c = [60, 131 + 56 * Math.cos(a), 56 * Math.sin(a)];
        lathe(m, c, X, [[-8, 23], [2, 22], [6, 18], [6, 15], [2, 13]],
          [alloy, bright, gold, trim, inset], 10);
        if (i !== 2) m.tube(along(c, X, 1), along(c, X, 10), 12, i ? teal : mint, 10, 10);
      }
      cant(m, start, 131, .38, .68);
      for (const s of sides) {
        panel(m, -58, [[s * 18, -9], [s * 87, -9], [s * 78, 71], [s * 42, 104]],
          79, graphite, trim);
        pin(m, [20, 22, s * 49], X, 10);
      }
      line(m, [[-38, 190, 57], [-38, 242, 57], [-4, 265, 23], [8, 233, 18]], 10, lime);
      m.tube([-31, 247, 51], [-9, 262, 28], 13, rubber);
    }

    // 26. A triangulated space frame has different spans on the two
    // chords. The laced diagonal conductors meet the insulated nodes.
    function lattice(m) {
      const lower = [[-41, 19, -156], [31, 19, -68], [-34, 16, 43], [18, 13, 157]];
      const upper = [[63, 65, -129], [-64, 59, -35], [64, 47, 77]];
      for (let j = 0; j < lower.length; j++) {
        const a = lower[j];
        m.tube([a[0], -91, a[2]], a, 17, graphite, 8, 25);
        lathe(m, a, Y, [[-9, 27], [5, 28], [15, 18]], [metal, teal, gold], 8);
        if (j === upper.length) continue;
        const b = lower[j + 1], top = upper[j];
        m.tube(a, b, 10, bright, 8);
        for (const q of [a, b]) {
          m.tube(q, top, 11, teal, 8);
          m.tube(mix(q, top, .33), mix(q, top, .62), 14, alloy, 8);
        }
        m.blob(top, [19, 19, 19], gold, 10, 6);
        pin(m, add(top, [0, 17, 0]), Y, 10, mint);
        if (j) m.tube(upper[j - 1], top, 8, copper, 8);
      }
    }

    // 27. Four independent corner cells cradle a central distributor.
    // Electrical and pressure lines leave on opposite diagonals.
    function nexus(m) {
      const core = [0, 0, 0];
      lathe(m, core, Y, [[-35, 38], [8, 54], [21, 54], [34, 43], [34, 36],
        [27, 30], [24, 25]], [hull, pink, gold, bright, trim, violet, violetLight], 12);
      pin(m, [0, 25, 0], Y, 15, gold);
      for (const x of sides) for (const z of sides) {
        const end = [x * 70, 10, z * 69];
        const arm = [x * 22, 11, z * 21];
        const dir = unit(sub(end, arm));
        lathe(m, end, dir, [[-54, 18], [-30, 23], [-23, 27], [5, 27], [11, 20], [13, 14]],
          [trim, alloy, x * z > 0 ? violet : pink, bright, gold, violetLight], 10);
        line(m, [[x * 66, 26, z * 56], [x * 58, 39, z * 54],
          [x * 27, 29, z * 28]], 6, x * z > 0 ? bright : copper);
      }
    }

    // 28. A pair of split-hoop inertial stores with integral triangular
    // pressure cores, crown clamps and cross-braced alloy outriggers.
    function zenith(m) {
      saddle(m, 83, 68, gold);
      const c = [0, 167, 0];
      const frame = [[-74, -10], [-94, 135], [-63, 259], [-9, 318],
        [13, 318], [68, 241], [94, 135], [74, -10]];
      for (const s of sides) {
        const edge = frame.map(([z, y]) => [s * 42, y, z]);
        elbow(m, edge, 14, s > 0 ? gold : bright);
        const rail = frame.slice(1, -1).map(([z, y]) => [s * 49, y, z]);
        elbow(m, rail, 10, s > 0 ? enamel : teal, 6);
        m.tube([s * 42, 26, 73], [s * 42, 106, -81], 9, trim);
        m.tube([s * 42, 26, -73], [s * 42, 106, 81], 9, trim);
      }
      lathe(m, c, X, [[-57, 47], [-48, 65], [-29, 82], [17, 82],
        [25, 75], [41, 69], [51, 56], [52, 48], [45, 39]],
        [trim, teal, graphite, gold, metal, trim, bright, gold, inset], 16);
      panel(m, 43, [[-31, 147], [0, 203], [31, 147]], 11, teal, alloy);
      panel(m, 51, [[-18, 154], [0, 185], [18, 154]], 6, mint, cyan);
      for (const z of [-55, 55]) {
        m.tube([-58, 243, z], [58, 243, z], 16, teal, 8);
        pin(m, [58, 243, z], X, 10);
      }
      m.tube([-59, 307, 0], [59, 307, 0], 24, hull, 10);
      m.tube([-23, 307, 0], [23, 307, 0], 25, mint, 10);
      pin(m, [59, 307, 0], X, 16, gold);
      line(m, [[0, -8, 58], [0, 33, 99], [0, 158, 113],
        [0, 256, 91], [0, 303, 11]], 13, teal, bright);
    }

    // 29. Independent bottles feed a single pressure dial through the
    // split manifold. A low cage leaves the dial visible from above.
    function gemini(m) {
      saddle(m, 83, 68, teal);
      slab(m, 0, -5, 0, 124, 23, 184, graphite, alloy, 20);
      for (const s of sides) {
        const z = s * 44, x = s * 49;
        cell(m, [0, 12, z], [0, 201, z], 39, s === 1 ? teal : cobalt, bright, 10);
        line(m, [[0, 196, z], [0, 218, z], [0, 230, s * 28], [0, 230, s * 12]], 10, copper);
        line(m, [[x, 7, -67], [x, 138, -67], [x, 166, -44],
          [x, 166, 44], [x, 138, 67], [x, 7, 67]], 9, metal);
        m.tube([x, 56, -67], [x, 56, 67], 6, mint, 6);
        pin(m, [x, 166, 0], Y, 11, gold);
      }
      lathe(m, [0, 229, 0], Y, [[-19, 16], [1, 25], [12, 42]], [teal, carbon]);
      gauge(m, [0, 249, 0], Y, 43, scarlet);
    }

    // Mount the working face on the side shown by its fitting view.
    // The remote circuit has an independent bracket on the other side.
    const feeds = tools.boostFeeds({
      rack, saddle, slab, panel, plate, line, cell, lathe, coil, gauge, pin, hose,
      alloy, gold, copper, ice, cobalt, cyan, pink, violet, teal, amber, scarlet, mint, orange,
    });
    const rigs = [
      null,
      rack(capsules, 378, 327, -794, .34),
      rack(flasks, 394, 408, -939, .36, -1),
      rack(quartet, 539, 598, -1117),
      rack(cryoblock, 409, 438, -1088, .25, -1),
      rack(sixPack, 392, 377, -873, .44),
      rack(receiver, 558, 598, -1134, 0, -1),
      rack(iceCells, 377, 348, -826, .39),
      rack(storm, 386, 393, -943, .39, -1),
      rack(plasma, 550, 610, -1093),
      rack(sphere, 575, 603, -1118, 0, -1),
      rack(cascade, 372, 406, -959, .42, -1),
      rack(pulse, 375, 418, -1007, .342),
      rack(supercells, 392, 387, -927, .407, -1),
      rack(flux, 0, 727, -1114, -.529),
      rack(vulcan, 392, 382, -911, .408),
      rack(cinch, 0, 716, -1152, -.51),
      rack(lance, 356, 386, -921, .38),
      rack(ampere, 545, 595, -1111, 0, -1),
      rack(copperhead, 0, 719, -1132, -.563),
      rack(maglev, 397, 371, -885, .412),
      rack(gauss, 546, 592, -1103, 0, -1),
      rack(scarab, 0, 721, -1120, -.54),
      rack(vector, 392, 383, -901, .409),
      rack(fulgur, 531, 599, -1124),
      rack(calibre, 578, 596, -1097),
      rack(lattice, 377, 365, -864, .418, -1),
      rack(nexus, 0, 721, -1134, -.52),
      rack(zenith, 552, 596, -1114),
      rack(gemini, 552, 596, -1114, 0, -1),
    ];
    return (mesh, mount, level, id) => {
      rigs[level](mesh, mount, level, id);
      feeds[level](mesh, mount, level, id);
    };
  };
})();
