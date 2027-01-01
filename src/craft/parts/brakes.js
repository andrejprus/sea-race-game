(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, add, sub, mul, mix, unit, cross, length } = tools;
  const tau = Math.PI * 2;
  const X = [1, 0, 0], Y = [0, 1, 0], AFT = [0, 0, -1];
  const both = [-1, 1];
  const steps = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  // Workshop drawings use millimetres. Positive reach runs aft from the
  // transom or the spindle of a side unit. Convert once at construction.
  const mm = (x, y, reach) => [x * .001, y * .001, -reach * .001];
  const origin = (base) => (x = 0, y = 0, reach = 0) => add(base, mm(x, y, reach));
  const away = (base, axis, distance) => add(base, mul(axis, distance * .001));

  // For a mirrored pair, frame the complete near-side mechanism. A centred
  // mark includes both hinges and the span of a single cross-transom unit.
  (race.partViews ??= {}).brakes = [
    null,
    [-2.64, 1.66, 1.68, .69, -1.93, .401, -.665],
    [1.198, 1.68, 1.161, .68, .928, .339, .874],
    [-1.783, 1.934, 1.267, .781, -1.96, .428, -.761],
    [-2.776, 1.801, 1.146, .696, .29, .434, -.918],
    [1.814, 1.612, 1.119, .672, .049, .371, 1.038],
    [-3.023, 1.96, 1.33, .71, -2.076, .572, 0],
    [2.454, 1.69, 1.47, .683, -2.015, .408, .698],
    [-1.311, 1.58, 1.029, .69, .79, .389, -.872],
    [-3.081, 2.27, 1.47, .77, -2.063, .594, 0],
    [-2.345, 1.77, 1.536, .711, -1.971, .424, -.718],
    [1.82, 1.72, 1.064, .679, -.915, .374, 1.118],
    [-2.115, 1.63, 1.121, .66, .405, .401, -1.014],
    [2.87, 1.79, 1.221, .747, -2.025, .42, .694],
    [-2.89, 2.06, 1.455, .822, -2.062, .545, 0],
    [2.872, 1.862, 1.814, .701, -2.018, .466, .795],
    [-1.64, 1.898, 1.17, .664, -.281, .453, -1.108],
    [2.353, 1.68, 1.271, .688, -1.925, .431, .827],
    [-2.194, 1.57, 1.181, .701, .565, .376, -.973],
    [-2.757, 1.77, 1.112, .768, -2.019, .434, -.719],
    [1.487, 1.63, 1.061, .692, 1.227, .344, .827],
    [-1.828, 1.692, 1.075, .693, .925, .372, -.925],
    [3.057, 2.361, 1.46, .773, -2.088, .634, 0],
    [-2.985, 2.092, 1.399, .84, -2.099, .546, 0],
    [-1.958, 1.873, 1.246, .675, .25, .413, -1.039],
    [-2.714, 1.94, 1.672, .817, -1.991, .438, -.816],
    [-1.961, 1.762, 1.198, .691, 1.265, .364, -.884],
    [1.212, 1.911, 1.293, .695, .332, .44, 1.046],
    [-3.078, 2.086, 1.285, .853, -2.114, .573, 0],
    [2.712, 1.875, 1.342, .768, -2.063, .434, .641],
  ];

  tools.brakesParts = ({
    turned, pair, hose, alloy, scarlet, cobalt, cyan, violet, copper, gold, amber, teal, orange, mint, ice, pink,
  }) => {
    const rod = (m, a, b, r, color, end = r, n = 7) =>
      m.tube(a, b, r * .001, color, n, end * .001);
    const line = (m, path, r, color) => hose(m, path, r * .001, color, 6);
    const plate = (m, points, delta, color, edge = p.carbon) => m.extrude(points, delta, color, edge);
    const axle = (m, point, axis, radius, half, color, n = 10) =>
      rod(m, away(point, axis, -half), away(point, axis, half), radius, color, radius, n);
    const head = (m, point, axis, r = 11) =>
      rod(m, away(point, axis, -4), away(point, axis, 5), r, p.bright, r * .79, 6);

    // Recessed hub and exposed hex spindle. Only the outboard cap is stepped.
    function bearing(m, pivot, axis, radius, half, metal) {
      const d = (a) => away(pivot, axis, a);
      rod(m, d(-half), d(half - 4), radius, metal, radius, 12);
      turned(m, pivot, axis, [
        [half - 5, radius], [half, radius * .89], [half, radius * .69],
        [half + 3, radius * .63], [half + 3, radius * .4],
      ].map(([z, r]) => [z * .001, r * .001]), [alloy, p.bright, p.hull, p.carbon, p.inset]);
      head(m, d(half + 4), axis, radius * .41);
    }

    // Clevis, pressure cylinder, seal and hard-chromed rod. The radius follows
    // the load of the mechanism, with the piston visibly entering the seal.
    function ram(m, a, b, paint, r = 20) {
      const at = (u) => mix(a, b, u);
      rod(m, a, b, r * .51, p.bright);
      rod(m, at(.032), at(.568), r, paint, r * .91, 9);
      rod(m, at(.068), at(.157), r * 1.077, p.hull);
      rod(m, at(.471), at(.56), r * 1.046, alloy);
      rod(m, at(.55), at(.598), r * .91, p.bright, r * .756);
      rod(m, at(.864), at(.986), r * .64, p.trim, r * .889);
    }

    // A hollow turned hoop, also used to roll a rim onto an open drum.
    function ring(m, center, axis, radius, wall, half, face, edge = alloy, n = 22) {
      const u = unit(cross(axis, Math.abs(axis[1]) < .9 ? Y : AFT));
      const v = cross(axis, u);
      const points = (d, r) => Array.from({ length: n }, (_, j) => {
        const a = tau * j / n;
        return away(away(away(center, axis, d), u, r * Math.cos(a)), v, r * Math.sin(a));
      });
      const back = points(-half, radius), lip = points(half, radius);
      const inner = points(half, radius - wall), bore = points(-half, radius - wall);
      m.grid([back, lip], edge, null, true);
      m.grid([lip, inner], face, axis, true);
      m.grid([inner, bore], p.hull, null, true);
      m.grid([bore, back], edge, mul(axis, -1), true);
    }

    // Bent laminate built from short stations. Independent front, reverse
    // and edge normals preserve the crease along a curved scoop or blade.
    function strip(m, rows, delta, paint, edge = p.hull) {
      const out = rows.map((row) => row.map((q) => add(q, delta)));
      m.grid(rows, edge, mul(delta, -1));
      m.grid(out, paint, delta);
      for (const i of [0, 1]) {
        const span = sub(rows[0][i], rows[0][1 - i]);
        m.grid(rows.map((row, j) => [row[i], out[j][i]]), edge, span);
        const j = i ? rows.length - 1 : 0;
        m.grid([rows[j], out[j]], edge, sub(rows[j][0], rows[i ? j - 1 : 1][0]));
      }
      return out;
    }

    // A tapered box spar between two bearings, cut normal to its own axis.
    function spar(m, a, b, wide, narrow, depth, paint, axis = Y) {
      const side = unit(cross(sub(b, a), axis)), h = mul(axis, depth * .001);
      const section = (at, w) => both.map((s) => sub(away(at, side, w * s), h));
      plate(m, [...section(a, wide), ...section(b, narrow).reverse()], mul(h, 2), paint, p.hull);
    }

    // A tongue fitted just below the rub strip, stepped outboard before
    // passing the auxiliary jet mouths. The narrow twin-jet hull extends
    // far enough forward inside the tongue to take the same two bolts.
    function transom(m, T, end, paint) {
      const root = T(523, 75, 181);
      plate(m, [T(318, 24, -149), T(405, 24, -149), T(534, 24, -24), T(483, 24, 7)],
        mm(0, 39, 0), alloy);
      plate(m, [T(464, 27, -62), T(527, 27, -38), T(560, 27, 180), T(484, 27, 202)],
        mm(0, 45, 0), alloy);
      spar(m, root, end, 43, 29, 19, paint);
      rod(m, T(511, 64, 81), end, 21, alloy, 14);
      line(m, [T(481, 61, -18), T(499, 85, 49), T(516, 92, 117), T(523, 82, 186)], 8, paint);
      for (const x of [499, 536]) head(m, T(x, 72, 136), Y, 10);
      return root;
    }

    // Side brakes run below the steering fins. Their shafts extend beyond
    // the second running surface of a trimaran. X is the bearing position.
    function runner(m, trimaran, station, x, height, paint, deep = false) {
      const channel = station < -.1 ? -91 : station < .59 ? -49 : station < .8 ? 4 : station < 1 ? 46 : 84;
      const hub = x + (trimaran ? (deep ? 286 : 233) : 0);
      const B = origin([0, 0, station]);
      const inner = B(station > 1 || station < -.1 ? 246 : 321, channel);
      const elbow = B(hub - 56, channel);
      const centre = B(hub, height);
      spar(m, inner, elbow, 39, 29, 16, alloy);
      spar(m, B(hub - 107, channel), centre, 34, 24, 15, paint);
      rod(m, B(hub - 173, channel), centre, 17, p.hull, 22);
      line(m, [B(427, channel, 26), B(hub - 96, channel, 26),
        B(hub - 52, channel + 7, 29), B(hub, height, 17)], 7, paint);
      head(m, B(hub - 76, channel + 16, -16), Y);
      return origin(centre);
    }

    // Fin F1 — a compact, raked trim tab with a rolled kick and end fence.
    function tab(m, T) {
      const pin = T(619, 92, 245), Q = origin(pin);
      const root = transom(m, T, pin, scarlet);
      bearing(m, pin, X, 31, 148, alloy);
      axle(m, Q(-22), X, 36, 74, scarlet);
      const P = (x, d, h = 0) => Q(x, -.51 * d + h, d);
      plate(m, [P(-131, 0), P(119, 0), P(211, 166), P(173, 257), P(-49, 219), P(-108, 157)],
        mm(0, 17, 0), scarlet, alloy);
      plate(m, [P(-92, 42, 16), P(102, 42, 16), P(161, 197, 16), P(-45, 165, 16)],
        mm(0, 5, 0), p.carbon);
      for (let j = 0; j < 3; j++) {
        const d = 92 + j * 31;
        rod(m, P(-58, d, 21), P(127, d + 18, 21), 6, j === 2 ? p.bright : alloy);
      }
      const fence = [P(117, 6), P(117, 55, 62), P(117, 168, 97), P(117, 211, 14)];
      plate(m, fence, mm(12, 0, 0), p.enamel, scarlet);
      line(m, [P(-49, 219, 13), P(173, 257, 13), P(209, 166, 13)], 9, p.red);
      const eye = P(26, 160, 59), foot = Q(-62, 53, -7);
      rod(m, P(26, 160, 8), eye, 18, alloy);
      axle(m, eye, X, 21, 31, p.graphite);
      rod(m, root, foot, 21, alloy);
      axle(m, foot, X, 24, 27, p.hull);
      ram(m, foot, eye, gold, 19);
    }

    // Fin F2 — bow canard, a swept crescent with a white sacrificial edge.
    function crescent(m, T, tri) {
      const Q = runner(m, tri, .958, 766, 46, cyan);
      const rows = steps(12, (t) => {
        const h = 106 - 268 * t, d = 281 * t * t - 128;
        return [Q(4, h, d), Q(4, h, d + 32 + 203 * (1 - t))];
      });
      const face = strip(m, rows, mm(33, 0, 0), cyan);
      line(m, face.map(([q]) => q), 13, p.enamel);
      line(m, face.map(([, q]) => q), 9, p.blue);
      for (let j = 0; j < 3; j++) {
        const t = .25 + j * .19;
        line(m, face.slice(0, 9 - j).map(([a, b]) => mix(a, b, t)), 7, j === 0 ? cobalt : p.hull);
      }
      plate(m, [Q(-5, 63, 54), Q(-5, 121, 127), Q(-5, 87, 206), Q(-5, 11, 132), Q(-5, -24, 27)],
        mm(38, 0, 0), cobalt, alloy);
      bearing(m, Q(), X, 49, 52, cobalt);
      ram(m, Q(46, 22, 7), Q(36, 93, 161), gold);
      head(m, Q(36, 92, 161), X, 17);
      for (const z of [-92, -46]) head(m, Q(38, 84, z), X, 10);
    }

    // Fin F3 — a steerable split rudder turning on a vertical kingpin.
    function rudder(m, T) {
      const Q = origin(T(723, 54, 331));
      const root = transom(m, T, Q(), orange);
      bearing(m, Q(), Y, 43, 82, orange);
      const P = (d, h, x = 0) => Q(d * .56 + x, h, d);
      plate(m, [P(-26, 53), P(122, 298), P(191, 322), P(222, 172), P(152, -48), P(23, -176), P(-34, -156)],
        mm(32, 0, 0), orange, p.hull);
      const mask = [P(10, -26, 28), P(109, 225, 28), P(162, 261, 28), P(183, 166, 28), P(90, -64, 28)];
      plate(m, mask, mm(8, 0, 0), p.carbon, p.metal);
      for (let j = 0; j < 3; j++)
        rod(m, P(83 + j * 19, 122 + j * 32, 36), P(177 - j * 4, 97 + j * 32, 36), 8, j ? p.bright : amber);
      line(m, [P(190, 320, 21), P(221, 172, 21), P(152, -48, 21), P(23, -175, 21)], 10, p.red);
      rod(m, P(55, -34, 36), P(150, 44, 36), 14, alloy);
      for (const pt of [P(55, -34, 49), P(150, 44, 49)]) head(m, pt, X, 13);
      const arm = Q(-106, 56, 20);
      rod(m, Q(0, 59, 0), arm, 22, alloy);
      ram(m, root, arm, cobalt, 17);
      head(m, add(arm, mm(0, 21, 0)), Y, 14);
    }

    // Reef R4 — four shutter vanes driven by a common rack outside the sill.
    function shutter(m, T, tri) {
      const Q = runner(m, tri, .324, 828, 14, teal);
      const P = (x, y, d = 0) => Q(x + .37 * d, y, .43 * x + d);
      for (const x of [0, 232]) {
        const frame = [P(x, -138, 42), P(x, -137, -29), P(x, 109, -55), P(x, 168, -4), P(x, 121, 37)];
        plate(m, frame, mm(18, 0, 8), teal, p.trim);
        line(m, [frame[0], frame[4], frame[3]], 9, p.bright);
      }
      for (let i = 0; i < 4; i++) {
        const y = 113 - i * 69;
        const slat = [P(6, y, -28), P(237, y, -28), P(237, y - 45, 34), P(6, y - 45, 34)];
        plate(m, slat, mm(0, 12, 0), i === 1 ? p.enamel : cobalt, alloy);
        rod(m, slat[2], slat[3], 8, i % 2 ? mint : teal);
        rod(m, P(0, y - 23), P(260, y - 23), 15, p.metal, 14);
        head(m, P(261, y - 23), X, 12);
      }
      const track = [P(268, -119, 3), P(268, 98, 3)];
      rod(m, ...track, 11, p.hull);
      const clevis = P(150, 106, 52), lower = P(225, -99, 55);
      for (const a of [clevis, lower]) {
        rod(m, a, add(a, mm(0, 0, -54)), 16, alloy);
        head(m, a, AFT);
      }
      ram(m, clevis, lower, gold, 15);
    }

    // Reef R5 — ventilated wet rotor with a floating red caliper. The
    // windows between swept spokes go all the way through to the hull.
    function disc(m, T, tri) {
      const Q = runner(m, tri, .049, 908, 23, scarlet);
      const at = (a, r, x) => Q(x, r * Math.cos(a), r * Math.sin(a));
      ring(m, Q(31), X, 166, 45, 16, p.bright, alloy, 32);
      ring(m, Q(47), X, 163, 8, 3, gold, copper, 32);
      for (let i = 0; i < 8; i++) {
        const a = i * tau / 8;
        plate(m, [at(a, 32, 13), at(a + .36, 32, 13), at(a + .67, 128, 13), at(a + .44, 129, 13)],
          mm(21, 0, 0), gold, p.trim);
        head(m, at(a + .53, 116, 35), X, 9);
        for (const j of [0, 1]) {
          const point = at(a + .37 * j, 139 + j * 7, 47);
          axle(m, point, X, 8, 2, p.inset, 7);
        }
      }
      bearing(m, Q(), X, 58, 45, scarlet);
      const jaw = [Q(-16, 105, -138), Q(-16, 138, -76), Q(-16, 101, -32),
        Q(-16, -25, -106), Q(-16, -35, -164), Q(-16, 51, -184)];
      plate(m, jaw, mm(93, 0, 0), scarlet, p.hull);
      ram(m, Q(76, -12, -139), Q(76, 95, -82), p.bright, 16);
      line(m, [Q(20, 118, -96), Q(11, 124, -35), Q(9, 75, 4), Q(2, 45)], 9, scarlet);
    }

    // Reef R6 — one diverter bucket on either side of the water jet.
    function bucket(m, T) {
      const pin = T(514, 74, 371), Q = origin(pin);
      const foot = transom(m, T, pin, cobalt);
      bearing(m, pin, X, 32, 119, gold);
      const rows = steps(12, (t) => {
        const a = 2.61 * t - 1.44;
        const d = 11 + 147 * Math.cos(a), h = 143 * Math.sin(a) - 26;
        return [Q(-185 + 19 * t, h, d), Q(119 - 34 * t, h, d)];
      });
      const outer = strip(m, rows, mm(0, 0, 21), cobalt, alloy);
      for (const i of [0, 1]) {
        line(m, outer.map((row) => row[i]), 13, p.bright);
        rod(m, Q(i ? 81 : -99), outer[6][i], 17, alloy, 14);
      }
      for (const t of [.22, .45, .68])
        line(m, outer.map(([a, b]) => mix(a, b, t)), 10, t === .45 ? ice : cyan);
      rod(m, ...outer[11], 11, ice);
      for (const j of [4, 7, 10]) {
        const [start, end] = outer[j];
        rod(m, mix(start, end, .52), mix(start, end, .72), 10, p.hull);
      }
      const cheek = [Q(104, -104, 51), Q(104, -31, -18), Q(104, 69, 24),
        Q(104, 68, 105), Q(104, -16, 133)];
      plate(m, cheek, mm(17, 0, 0), cobalt, alloy);
      rod(m, Q(121, -17, 111), Q(121, 34, 52), 12, gold);
      head(m, Q(121, -17, 111), X);
      ram(m, foot, outer[1][1], gold, 22);
    }

    // Claw C7 — three independent articulated fingers, each with a
    // replaceable gold tip below the knuckle.
    function claw(m, T) {
      const pin = T(665, 64, 284), Q = origin(pin);
      const root = transom(m, T, pin, violet);
      bearing(m, pin, X, 34, 178, alloy);
      for (let i = -1; i <= 1; i++) {
        const P = origin(Q(122 * i));
        const d = 152 - Math.abs(i) * 47, h = 104 - i * 26;
        axle(m, P(), X, 39, 39, violet);
        const knuckle = P(19 * i, h, d);
        spar(m, P(), knuckle, 44, 32, 23, violet);
        bearing(m, knuckle, X, 33, 37, gold);
        const jaw = (y, z) => P(19 * i - 26, y, d + z);
        const blade = [jaw(h, -12), jaw(h + 12, 21), jaw(h - 46, 93),
          jaw(-61, 93), jaw(-166, 19), jaw(-84, 5)];
        plate(m, blade, mm(55, 0, 0), violet, p.graphite);
        line(m, [blade[1], blade[2], blade[3], blade[4]].map((q) => add(q, mm(22, 0, 0))), 13, gold);
        rod(m, P(19 * i + 31, h - 32, d + 45), P(19 * i + 31, -71, d + 46), 8, pink);
      }
      ram(m, root, Q(-141, 130, 105), copper, 21);
    }

    // Claw C8 — opposing scissor jaws with staggered inner teeth.
    function caliper(m, T, tri) {
      const Q = runner(m, tri, .944, 838, 21, orange);
      for (const s of both) {
        const P = (z, h, x = 0) => Q(x + s * 21, h * s, z);
        const jaw = [P(-72, -24), P(-41, 47), P(130, 139), P(276, 144), P(365, 99),
          P(227, 79), P(104, 57)];
        plate(m, jaw, mm(31, 0, 0), s > 0 ? scarlet : orange, p.hull);
        line(m, [jaw[1], jaw[2], jaw[3], jaw[4]].map((q) => add(q, mm(30, 0, 0))), 9, amber);
        for (let j = 0; j < 3; j++) {
          const d = 115 + j * 63 + (s > 0 ? 21 : 0), h = d * .15 + 51;
          plate(m, [P(d, h), P(d + 48, h + 8), P(d + 30, h - 44)], mm(33, 0, 0), p.bright, alloy);
        }
        rod(m, P(18, 19, 34), P(161, 106, 34), 10, p.graphite);
        head(m, P(163, 106, 33), X, 16);
      }
      bearing(m, Q(), X, 53, 65, alloy);
      for (const s of both) {
        const hub = Q(s * 27, s * 104, 186);
        axle(m, hub, X, 21, 29, p.graphite);
        head(m, add(hub, mm(29, 0, 0)), X, 13);
      }
      ram(m, Q(1, -104, 186), Q(55, 104, 186), cobalt, 17);
    }

    // Claw C9 — paired dihedral doors on a high torsion beam. The
    // centre span is made once, after mirroring the independent leaves.
    function butterfly(m, T) {
      const Q = origin(T(546, 79, 438));
      const root = transom(m, T, Q(), orange);
      const top = T(297, 279, 458);
      const P = (x, y, d = 0) => Q(x, y, d + .212 * x);
      const blade = [P(-254, 200), P(-51, 192), P(197, 15), P(242, -188), P(46, -201), P(-219, 37)];
      plate(m, blade, mm(0, 0, 34), scarlet, p.carbon);
      plate(m, [P(-212, 157, 32), P(-62, 151, 32), P(149, -12, 32), P(171, -134, 32),
        P(70, -142, 32), P(-163, 49, 32)], mm(0, 0, 8), p.graphite, alloy);
      for (let i = 0; i < 3; i++) {
        const shift = i * 49;
        rod(m, P(-138 + shift, 78, 42), P(-17 + shift, -32, 42), 11, i === 1 ? p.bright : orange);
      }
      line(m, [P(-47, 191, 33), P(196, 16, 33), P(238, -186, 33)], 12, amber);
      spar(m, Q(), top, 36, 24, 19, p.metal, AFT);
      bearing(m, Q(), AFT, 53, 53, gold);
      ram(m, root, Q(42, -145, 35), copper, 21);
    }

    // Grip G10 — transverse paddle wheel. The bent paddles run between
    // two open rims, so the water channel is visible from either end.
    function wheel(m, T) {
      const Q = origin(T(737, 72, 388));
      const inner = Q(-139), root = transom(m, T, inner, cyan);
      const at = (x, a, r) => Q(x, r * Math.cos(a), r * Math.sin(a));
      for (const s of both) {
        ring(m, Q(s * 104), X, 151, 21, 12, p.bright, cobalt);
        for (let j = 0; j < 4; j++) {
          const a = j * tau / 4;
          rod(m, at(s * 104, a, 20), at(s * 104, a + .17, 138), 17, gold, 11);
        }
      }
      bearing(m, Q(-12), X, 43, 145, cobalt);
      for (let i = 0; i < 7; i++) {
        const a = i * tau / 7;
        const lip = (t) => both.map((s) => at(s * 98, a + t * .46, 37 + 134 * t));
        strip(m, steps(4, lip), sub(at(0, a + .82, 16), Q()), cyan, p.trim);
        rod(m, ...lip(1), 9, ice);
      }
      const brake = Q(-118, 101, 28);
      rod(m, Q(-134), brake, 23, alloy);
      ram(m, root, brake, scarlet);
    }

    // Grip G11 — an expanding four-bar diamond on the aft running board.
    function diamond(m, T, tri) {
      const Q = runner(m, tri, -1.001, 996, -1, gold, true);
      const corners = [Q(0, 5, 151), Q(0, 173, -79), Q(0, 5, -340), Q(0, -111, -76)];
      for (let i = 0; i < 4; i++) {
        const a = corners[i], b = corners[(i + 1) % 4];
        spar(m, a, b, 31, 22, 13, i % 2 ? cobalt : gold, X);
        bearing(m, a, X, 39, 26, i % 2 ? gold : p.trim);
        const rise = mm(16, 0, 0);
        rod(m, add(mix(a, b, .19), rise), add(mix(a, b, .81), rise), 7, i % 2 ? ice : p.hull);
      }
      for (const pt of [corners[1], corners[3]]) {
        const a = add(pt, mm(-7, 0, 0));
        plate(m, [a, add(mix(a, corners[0], .52), mm(-7, 0, 0)), add(mix(a, corners[2], .49), mm(-7, 0, 0))],
          mm(12, 0, 0), p.carbon, alloy);
      }
      ram(m, corners[0], corners[2], scarlet, 23);
      axle(m, Q(), X, 27, 24, alloy);
      head(m, Q(24), X, 15);
    }

    // Grip G12 — offset flywheel with a tensioned triangular drag track.
    function tread(m, T, tri) {
      const Q = runner(m, tri, .409, 891, 17, orange);
      const wheels = [Q(0, 83, 6), Q(0, -66, 196), Q(0, -67, -184)];
      plate(m, wheels.map((a) => add(a, mm(-52, 0, 0))), mm(34, 0, 0), alloy, p.trim);
      rod(m, Q(-36), Q(0, 86), 23, p.hull);
      for (const hub of wheels) {
        axle(m, hub, X, 67, 45, p.hull, 16);
        bearing(m, hub, X, 51, 51, orange);
      }
      const arc = (index, lo, hi) => steps(5, (t) => {
        const a = lo + t * (hi - lo);
        return origin(wheels[index])(0, 76 * Math.cos(a), 76 * Math.sin(a));
      });
      const path = [...arc(0, -.677, .677), ...arc(1, .677, Math.PI), ...arc(2, Math.PI, tau - .677)];
      path.push(path[0]);
      for (const s of both) line(m, path.map((a) => add(a, mm(s * 39, 0, 0))), 12, gold);
      const row = (a) => both.map((s) => add(a, mm(41 * s, 0, 0)));
      m.grid(path.map(row), p.rubber);
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1], b = path[j], count = Math.ceil(length(sub(a, b)) * 13);
        for (let k = 0; k < count; k++) rod(m, ...row(mix(a, b, k / count)), 12, j % 3 ? alloy : p.bright, 12, 5);
      }
    }

    // Anchor A13 — a forged stock, open recovery eye and opposed flukes.
    function fluke(m, T) {
      const Q = origin(T(708, 72, 444)), root = transom(m, T, Q(), teal);
      const head = Q(0, 171, -8);
      ring(m, head, AFT, 76, 25, 16, gold, copper);
      rod(m, Q(0, -176), Q(0, 125), 36, p.graphite, 24);
      rod(m, Q(-135, 75), Q(135, 75), 22, gold);
      for (const s of both) {
        const at = (x, y, d = 0) => Q(s * x, y, d);
        const arm = steps(7, (u) => [at(192 * u, -193 + 151 * u * u), at(164 * u, -135 + 124 * u * u)]);
        const face = strip(m, arm, mm(0, 0, 28), teal, alloy);
        line(m, face.map(([a]) => a), 9, mint);
        const tip = [at(103, -14), at(197, 73), at(241, -61), at(139, -71)];
        plate(m, tip, mm(0, 0, 31), gold, copper);
        rod(m, at(175, -11, 33), at(195, 59, 33), 7, p.bright);
        axle(m, at(133, 75), X, 26, 13, teal);
      }
      bearing(m, Q(), AFT, 48, 41, gold);
      ram(m, root, Q(-111, 75), teal, 19);
    }

    // Anchor A14 — full-width reverse deflector with swept spill channels.
    function deflector(m, T) {
      const Q = origin(T(512, 81, 423)), root = transom(m, T, Q(), gold);
      const rows = steps(10, (t) => {
        const x = 342 - 47 * t, y = 225 - 402 * t;
        const d = 5 + 77 * Math.sin(Math.PI * t);
        return [Q(52, y, d), Q(-x, y + 93 * t, d + 30)];
      });
      const outer = strip(m, rows, mm(0, 0, 27), scarlet, p.graphite);
      for (const t of [0, .23, .79, 1]) {
        const edge = outer.map(([a, b]) => mix(a, b, t));
        line(m, edge, t === 0 || t === 1 ? 12 : 8, t === 1 ? amber : gold);
      }
      for (const i of [3, 5, 7, 9]) {
        const [a, b] = outer[i];
        rod(m, mix(a, b, .29), mix(a, b, .72), 10, p.carbon);
      }
      bearing(m, Q(44, 0, 54), X, 48, 61, gold);
      rod(m, Q(), Q(0, 0, 96), 32, alloy);
      ram(m, root, Q(46, 0, 46), scarlet, 22);
      for (const row of [1, 9]) {
        const [start, end] = outer[row];
        for (const t of [.12, .91]) head(m, mix(start, end, t), AFT, 13);
      }
    }

    // Orca — a gull-wing brake foil with distinct suction and pressure
    // faces. The dihedral reverses at the outboard knuckle.
    function gull(m, T) {
      const pin = T(548, 84, 321), Q = origin(pin);
      const root = transom(m, T, pin, p.enamel);
      const rows = [
        [-81, 10, -63, 193], [75, -14, -39, 196], [198, -67, -4, 192],
        [318, -172, 72, 179], [431, -151, 105, 212], [509, -49, 146, 231],
        [547, 73, 173, 235], [550, 138, 187, 221],
      ].map(([x, h, a, b]) => [
        Q(x, h, a), Q(x, h + 18, a + .17 * (b - a)), Q(x, h + 6, a + .52 * (b - a)),
        Q(x, h - 24, b), Q(x, h - 38, b - 9), Q(x, h - 25, a + .32 * (b - a)),
      ]);
      for (const [j, ink] of [p.hull, p.enamel, cobalt, cyan, alloy, p.trim].entries()) {
        m.grid(rows.map((row) => [row[(j + 1) % 6], row[j]]), ink);
      }
      m.face(rows[0], alloy, mul(X, -1));
      m.face(rows.at(-1), p.enamel, Y);
      line(m, rows.map((row) => row[3]), 10, ice);
      line(m, rows.map((row) => row[1]), 8, p.enamel);
      const rib = rows.slice(1, 6).map((row) => mix(row[2], row[3], .44));
      line(m, rib, 9, cyan);
      rod(m, Q(35, 44), rib[2], 17, p.trim, 11);
      bearing(m, pin, X, 39, 92, cobalt);
      ram(m, root, rows[2][2], gold, 23);
    }

    // Kelp — a row of individual hinged shells on a longitudinal manifold.
    function shells(m, T, tri) {
      const Q = runner(m, tri, .044, 966, -7, teal, true);
      const fore = Q(0, -6, -142), aft = Q(0, -26, 615);
      rod(m, fore, aft, 26, p.graphite);
      ram(m, Q(0, -7), Q(0, -23, 370), copper, 28);
      for (let j = 0; j < 4; j++) {
        const hinge = mix(fore, aft, j * .31);
        const P = origin(hinge), sign = j % 2 ? -1 : 1;
        const rows = steps(8, (t) => {
          const y = sign * (sign > 0 ? 168 : 117) * t, d = 92 * t + 24 * t * t;
          const x = sign > 0 ? 28 + 53 * Math.sin(t * Math.PI) : 25;
          return [P(0, y, d), P(x, y * (sign > 0 ? .64 : .43), d + 45 + 104 * t)];
        });
        const shell = strip(m, rows, mm(16, 0, 0), j % 2 ? cyan : teal, p.hull);
        line(m, shell.map(([, q]) => q), 9, j % 2 ? ice : mint);
        line(m, shell.map(([a, b]) => mix(a, b, .34)), 6, p.bright);
        rod(m, hinge, shell[6][1], 13, gold, 9);
        axle(m, hinge, X, 30, 43, alloy);
        head(m, P(44), X, 15);
      }
    }

    // Dynamo — a vertical bucket rotor between open spiders. Successive
    // sections twist a quarter turn from the lower to the upper bearing.
    function dynamo(m, T) {
      const Q = origin(T(839, 68, 362));
      const root = transom(m, T, Q(-155), orange);
      const at = (a, y, r) => Q(r * Math.cos(a), y, r * Math.sin(a));
      rod(m, Q(0, -175), Q(0, 176), 27, alloy);
      for (const s of both) {
        const h = 146 * s;
        const hub = Q(0, h);
        ring(m, hub, Y, 143, 21, 12, gold, p.trim);
        for (let i = 0; i < 3; i++) rod(m, hub, at(i * tau / 3, h, 142), 16, gold, 11);
        axle(m, hub, Y, 49, 20, orange);
        rod(m, Q(-155), Q(-161, h), 21, alloy);
        rod(m, Q(-161, h), hub, 17, p.hull);
      }
      for (let i = 0; i < 3; i++) {
        const rows = steps(9, (t) => {
          const a = i * tau / 3 + t * 1.53, y = 282 * t - 141;
          return [at(a, y, 14), at(a + .64, y, 84), at(a + .41, y, 137)];
        });
        m.grid(rows, i === 1 ? copper : orange);
        line(m, rows.map((row) => row[2]), 9, amber);
      }
      ram(m, root, Q(-160, 126), scarlet, 19);
      head(m, Q(0, 175), Y, 21);
    }

    // Buckler — drop-down armoured pad. A diagonal brace distributes
    // pressure behind a perforated octagonal strike face.
    function buckler(m, T, tri) {
      const Q = runner(m, tri, .652, 864, 29, violet);
      const at = (x, y, d = 0) => Q(56 + x + .59 * d, y, 74 - x + d);
      const panel = (scale, d) => [
        [-85, -88], [-54, -154], [62, -154], [103, -58],
        [93, 112], [49, 165], [-44, 165], [-96, 95],
      ].map(([x, y]) => at(x * scale, y * scale, d));
      rod(m, Q(), at(0, 47), 29, alloy);
      plate(m, panel(1, 0), mm(16, 0, 27), violet, p.trim);
      plate(m, panel(.83, 27), mm(5, 0, 8), p.graphite, alloy);
      for (const s of both) {
        rod(m, at(s * 49, 123, 34), at(-s * 49, -116, 34), 16, p.bright);
        for (const t of both) {
          const a = at(s * 50, t * 116, 39);
          axle(m, a, AFT, 21, 15, gold);
          head(m, add(a, mm(0, 0, 15)), AFT);
        }
        for (let j = -1; j <= 1; j++) axle(m, at(61 * s, 33 * j, 35), unit([1, 0, -1]), 12, 3, p.inset);
      }
      bearing(m, at(0, 0, 44), unit([1, 0, -1]), 46, 22, violet);
      ram(m, Q(), at(53, 121), gold, 18);
    }

    // Tidal — water-driven turbine brake with an exposed blade pack,
    // a peripheral friction band and three stator arms.
    function tidal(m, T) {
      const Q = origin(T(729, 96, 453));
      const base = transom(m, T, Q(-125, -17, -76), cobalt);
      const at = (a, r, d) => Q(r * Math.sin(a), r * Math.cos(a), d);
      ring(m, Q(), AFT, 204, 19, 53, gold, cobalt, 28);
      ring(m, Q(0, 0, 54), AFT, 193, 9, 6, ice, alloy, 28);
      for (let i = 0; i < 3; i++) {
        const a = .37 + i * tau / 3;
        rod(m, Q(0, 0, -43), at(a, 198, -42), 18, alloy, 24);
        head(m, at(a, 198, 55), AFT, 11);
      }
      for (let i = 0; i < 9; i++) {
        const a = i * tau / 9;
        const blade = steps(5, (t) => {
          const r = 28 + 152 * t, b = a + .987 * t * t;
          return [at(b, r, -26), at(b + .36, r, 18), at(b + .49, r, 29)];
        });
        m.grid(blade.map((row) => row.slice(0, 2)), i % 3 ? p.metal : cobalt, AFT);
        m.grid(blade.map((row) => row.slice(1)), p.bright, AFT);
      }
      bearing(m, Q(), AFT, 51, 65, scarlet);
      const clamp = [Q(-199, -2, 39), Q(-149, -6, 39), Q(-108, -119, 39), Q(-171, -160, 39), Q(-215, -78, 39)];
      plate(m, clamp, mm(0, 0, 37), scarlet, alloy);
      const saddle = [Q(-179, -32, 77), Q(-147, -119, 77)];
      rod(m, ...saddle, 12, p.trim);
      for (const point of saddle) head(m, point, AFT);
      ram(m, base, Q(-174, -83, 52), gold);
      rod(m, Q(-125, -17, -76), Q(0, 0, -47), 26, alloy);
    }

    // Scythe — long hook swinging clear of a forward ski. The cast
    // counterweight sits ahead of the common pivot.
    function scythe(m, T, tri) {
      const Q = runner(m, tri, 1.233, 720, 74, copper);
      const hook = steps(13, (t) => {
        const a = 2.865 * t;
        const x = 56 * t;
        return [Q(x, 101 * Math.cos(a) - 78, 214 * Math.sin(a)),
          Q(x, (31 + 68 * t) * Math.cos(a) - 77, (106 + 100 * t) * Math.sin(a))];
      });
      const face = strip(m, hook, mm(32, 0, 0), copper, p.hull);
      line(m, face.map(([a]) => a), 9, gold);
      line(m, face.map(([, b]) => b), 7, amber);
      const ski = [Q(-13, 61, -159), Q(-13, 79, -133), Q(-13, -31, 78),
        Q(-13, -105, 163), Q(-13, -87, -77)];
      plate(m, ski, mm(38, 0, 0), cobalt, alloy);
      bearing(m, Q(), X, 51, 57, gold);
      rod(m, Q(26, 35, -126), Q(27, -58, -84), 23, p.trim);
      ram(m, Q(37, 17, -69), face[6][1], p.bright, 17);
    }

    // Hive — a folding inlet with open hexagonal ducts. Each cell has
    // a bright machined lip, a dark return and an unobstructed bore.
    function hive(m, T, tri) {
      const Q = runner(m, tri, .902, 805, 48, teal);
      const axis = unit([1, .14, .26]), right = unit(cross(axis, Y)), high = cross(right, axis);
      const pivot = Q(87, 0, 11);
      for (let i = 0; i < 7; i++) {
        const a = (i - .5) * tau / 6;
        const offset = i === 0 ? 0 : 104;
        const centre = away(away(pivot, right, offset * Math.cos(a)), high, offset * Math.sin(a));
        const depth = !i ? 80 : i % 2 ? 55 : 44;
        ring(m, centre, axis, 61, 13, depth, i ? teal : gold, alloy, 6);
        ring(m, away(centre, axis, depth), axis, 55, 5, 6, i ? p.bright : amber, p.hull, 6);
        if (!i) continue;
        const point = away(centre, axis, 10 - depth);
        rod(m, Q(), point, 17, p.trim, 12);
        const bar = away(centre, axis, -8);
        rod(m, away(bar, high, -49), away(bar, high, 49), 7, p.metal);
      }
      bearing(m, Q(), Y, 37, 32, gold);
      ram(m, Q(0, 17, -4), Q(58, 31, 131), copper, 16);
    }

    // Prism — fan blades sharing a single trunnion. Each petal carries
    // its own facet, polished crease and small luminous trailing cap.
    function prism(m, T) {
      const pin = T(464, 83, 437), Q = origin(pin);
      const root = transom(m, T, pin, violet);
      for (let j = 0; j < 5; j++) {
        const a = -.647 + j * .535, r = [302, 386, 441, 387, 314][j];
        const P = (h, angle, d) => Q(h * Math.cos(a + angle), h * Math.sin(a + angle), j * 13 + d);
        const sail = [P(13, 0, 0), P(r * .71, -.221, 0), P(r * .96, -.162, 0), P(r, .131, 0), P(r * .58, .24, 0)];
        plate(m, sail, mm(0, 0, 14), [cobalt, violet, pink, violet, cobalt][j], p.hull);
        rod(m, P(34, 0, 15), P(r * .95, .024, 15), 14, p.bright, 6);
        rod(m, add(sail[2], mm(0, 0, 13)), add(sail[3], mm(0, 0, 13)), 9, j % 2 ? ice : p.red);
      }
      bearing(m, Q(0, 0, 31), AFT, 69, 53, gold);
      ram(m, root, Q(183, -72, 0), violet);
    }

    // Apex — single overhead press. Offset accumulator, feed pipe and
    // service lever sit on the transverse yoke, between the two shoes.
    function press(m, T) {
      const pin = T(476, 62, 447), Q = origin(pin);
      const root = transom(m, T, pin, scarlet);
      const outer = Q(74, -143, 84), top = Q(-201, 269, 37);
      spar(m, pin, top, 48, 41, 22, gold, AFT);
      const shoe = [Q(-39, 67, 52), Q(73, 63, 52), Q(151, -77, 52), Q(113, -182, 52), Q(-79, -150, 52)];
      plate(m, shoe, mm(0, 0, 32), p.carbon, scarlet);
      for (let i = 0; i < 4; i++) {
        const y = -122 + i * 41;
        rod(m, Q(-58 + i * 7, y, 85), Q(119 - i * 9, y + 18, 85), 11, i === 3 ? amber : alloy);
      }
      bearing(m, pin, AFT, 54, 91, scarlet);
      rod(m, pin, outer, 23, p.hull);
      rod(m, top, Q(-72, -110, 93), 24, p.bright);
      ram(m, root, outer, scarlet);
      head(m, outer, AFT, 19);
    }

    // Fold — a concertina barrier. Every second hinge carries the
    // shorter link of the push-pull drive.
    function concertina(m, T, tri) {
      const Q = runner(m, tri, .279, 914, 17, cyan);
      const fold = (i, h = 0) => Q(i % 2 ? 88 : 0, h, 309 - i * 81);
      for (let i = 0; i <= 8; i++) {
        const at = (u) => fold(i, u);
        rod(m, at(-123), at(146), 13, p.bright);
        axle(m, at(131), Y, 20, 14, gold);
        if (!i) continue;
        const prev = (u) => fold(i - 1, u);
        const sheet = [prev(-117), prev(127), at(111), at(-102)];
        plate(m, sheet, mm(14, 0, 0), i % 2 ? cobalt : cyan, p.hull);
        const link = (a) => add(a, mm(16, 0, 0));
        rod(m, link(prev(66)), link(at(47)), 9, i % 2 ? p.enamel : mint);
        rod(m, link(prev(-74)), link(at(-53)), 7, alloy);
      }
      rod(m, fold(0, -89), fold(8, -89), 15, p.hull);
      ram(m, fold(0, 126), fold(4, 126), scarlet, 17);
      ram(m, fold(8, 126), fold(4, 126), copper, 17);
    }

    // Tempest — a high rake, three independent planes and end plates
    // of progressively decreasing span.
    function stack(m, T) {
      const pin = T(716, 41, 289), Q = origin(pin);
      const root = transom(m, T, pin, scarlet);
      const top = Q(61, 438, 157);
      spar(m, Q(0, -117, -8), top, 59, 34, 17, scarlet, X);
      bearing(m, pin, X, 46, 48, alloy);
      for (let i = 0; i < 3; i++) {
        const h = 175 * i, z = 25 + i * 43, w = 283 - i * 51;
        const P = (x, y, d) => Q(x + i * 22, h + y - .441 * d, z + d);
        const edge = [P(-21, -42, -41), P(w * .61, -22, -9), P(w, 16, 105),
          P(w - 43, 13, 204), P(-41, -42, 138)];
        plate(m, edge, mm(0, 22, 0), i === 1 ? p.enamel : scarlet, p.hull);
        line(m, edge.slice(2).map((a) => add(a, mm(0, 19, 0))), 11, i === 1 ? p.bright : p.red);
        const wing = [P(w - 39, 4, 63), P(w - 39, 84, 125), P(w - 39, 95, 183), P(w - 39, 7, 182)];
        plate(m, wing, mm(17, 0, 0), p.enamel, gold);
        const tip = P(w - 38, 21, 95);
        rod(m, P(0, -49, -19), tip, 15, alloy);
        head(m, add(tip, mm(0, 15, 0)), Y, 13);
      }
      ram(m, root, Q(27, 204, 83), gold, 22);
    }

    // Harrow — forward brake comb. Independent tines hang from a common
    // swept bar and curl underneath the water channel.
    function harrow(m, T, tri) {
      const Q = runner(m, tri, 1.17, 682, 82, orange);
      const P = (x, h = 0, d = 0) => Q(x, h, -.65 * x + d);
      rod(m, P(-64), P(283), 24, alloy);
      for (let i = 0; i < 6; i++) {
        const x = i * 56 - 40, low = -189 + 19 * Math.abs(i - 2);
        const pt = (h, d) => P(x, h, d);
        const hook = [pt(16, 0), pt(-2, -47), pt(low + 26, -113), pt(low, -66), pt(low + 3, 5), pt(-63, 21)];
        plate(m, hook, mm(29, 0, -19), orange, p.carbon);
        m.pipe(hook.slice(1, 5).map((a) => add(a, mm(15, 0, -10))), .009, gold, 6);
        axle(m, pt(0, 0), unit([1, 0, .65]), 31, 16, i % 2 ? scarlet : p.bright);
        const cleat = (y, d) => add(pt(y, d), mm(29, 0, -19));
        rod(m, cleat(-27, -19), cleat(low + 34, -56), 10, p.bright);
        head(m, cleat(low + 34, -56), X, 15);
      }
      ram(m, Q(), P(231, 82, 25), scarlet, 18);
      rod(m, P(231, 82, 25), P(227), 16, alloy);
      head(m, P(231, 91, 24), Y, 14);
    }

    // Helix — longitudinal drag screw. Two continuous helical edges
    // span the open cage, with a bright tip ribbon on each face.
    function screw(m, T, tri) {
      const Q = runner(m, tri, .342, 1002, 19, cobalt);
      const at = (t, r, a = 0) => Q(r * Math.cos(a + 11 * t), r * Math.sin(a + 11 * t), 668 * t - 334);
      const front = at(0, 0), back = at(1, 0);
      rod(m, front, back, 26, p.bright);
      for (const phase of [0, Math.PI]) {
        const web = steps(28, (t) => [at(t, 22, phase), at(t, 66, phase + .11), at(t, 99, phase + .32)]);
        m.grid(web, phase ? cyan : cobalt);
        line(m, web.map((row) => row[2]), 9, phase ? ice : gold);
      }
      for (const sign of both) {
        const point = Q(0, 0, 335 * sign);
        ring(m, point, AFT, 125, 19, 14, p.bright, cobalt);
        for (let j = 0; j < 3; j++) {
          const a = j * tau / 3;
          rod(m, point, Q(115 * Math.cos(a), 115 * Math.sin(a), 335 * sign), 15, p.trim, 11);
        }
        bearing(m, point, mul(AFT, sign), 36, 27, gold);
      }
      for (const y of [-70, 71]) {
        const fore = Q(-94, y, -333), aft = Q(-94, y, 333);
        rod(m, fore, aft, 13, alloy);
        rod(m, Q(), fore, 19, p.hull, 12);
      }
      ram(m, Q(), Q(-98, 70, 302), gold);
    }

    // Atlas — a radial array of variable vanes around the central jet.
    // The annular track never crosses the outlet, even with twin nozzles.
    function atlas(m, T) {
      const pin = T(522, 75, 467), Q = origin(pin);
      const root = transom(m, T, pin, scarlet);
      const at = (a, r, d) => T(r * Math.cos(a), 10 + r * Math.sin(a), d);
      for (let i = 0; i < 5; i++) {
        const a = -.136 + .363 * i;
        const r = 617 - 32 * i;
        const vane = [at(a - .179, 261, 485), at(a + .181, 261, 485), at(a + .195, r - 62, 485),
          at(a + .113, r, 485), at(a - .107, r - 9, 485), at(a - .163, r - 68, 485)];
        plate(m, vane, mm(0, 0, 37), i % 2 ? scarlet : p.carbon, gold);
        rod(m, at(a, 289, 524), at(a + .045, r - 51, 524), 16, i % 2 ? p.hull : p.bright, 9);
        rod(m, at(a + .111, r, 517), at(a - .109, r - 9, 517), 11, amber);
        axle(m, at(a, 275, 502), AFT, 32, 30, gold);
        head(m, at(a, 275, 533), AFT, 17);
      }
      const rim = steps(16, (u) => at(-.295 + 1.8658 * u, 251, 512));
      line(m, rim, 19, alloy);
      line(m, rim.map((q) => add(q, mm(0, 0, 18))), 8, p.red);
      bearing(m, Q(0, 0, 37), AFT, 62, 54, scarlet);
      ram(m, root, Q(0, 0, 25), gold);
    }

    // D29. Three linked diving planes pivot inside an open, raked
    // frame. The outboard drag link moves all three horns together.
    function diver(m, T) {
      const point = (x, y) => T(x, y, 469 + y * .21);
      const root = transom(m, T, point(466, 94), teal);
      for (const x of [466, 799]) {
        const a = point(x, -117), b = point(x, 309);
        rod(m, a, b, 21, p.graphite);
        ram(m, root, point(x, 184), copper, 22);
        for (const q of [a, b]) bearing(m, q, X, 31, 29, teal);
      }
      for (const y of [-117, 309]) rod(m, point(466, y), point(799, y), 16, alloy);
      rod(m, point(834, -71), point(834, 268), 11, gold);
      for (const h of [-51, 94, 239]) {
        const Q = origin(point(633, h));
        const plane = [Q(-162, -36, 38), Q(162, -36, 38), Q(162, 34, -44),
          Q(117, 61, -76), Q(-110, 61, -76), Q(-162, 34, -44)];
        plate(m, plane, mm(0, 11, 12), h === 94 ? cobalt : teal, alloy);
        rod(m, plane[0], plane[1], 11, mint);
        for (const s of both) bearing(m, Q(s * 167, 0, 0), X, 27, 24, gold);
        rod(m, Q(171, 0, 0), Q(201, 18, 8), 11, p.bright);
        head(m, Q(201, 18, 8), X, 10);
      }
    }

    function bridge(m, T, level) {
      const beam = (x, h, d, r, paint) => rod(m, T(-x, h, d), T(x, h, d), r, paint, r, 12);
      if (level === 9) {
        beam(338, 279, 458, 31, p.graphite);
        beam(187, 279, 458, 36, orange);
        beam(159, 279, 491, 8, amber);
      } else if (level === 14) {
        beam(217, 306, 443, 35, gold);
        beam(113, 306, 443, 41, p.graphite);
        beam(74, 306, 481, 9, p.red);
      } else if (level === 23) {
        beam(316, 331, 484, 42, alloy);
        beam(248, 331, 484, 49, p.hull);
        const tower = [T(-197, 308, 481), T(-137, 439, 481), T(108, 479, 481), T(204, 375, 481), T(168, 295, 481)];
        plate(m, tower, mm(0, 0, 51), scarlet, gold);
        line(m, tower.slice(1, 4).map((q) => add(q, mm(0, 0, 49))), 12, amber);
        ram(m, T(-119, 367, 547), T(126, 398, 547), alloy, 31);
        for (const x of [-119, 126]) head(m, T(x, x < 0 ? 367 : 398, 538), AFT, 23);
        const at = origin(T(193, 373, 463));
        axle(m, at(), Y, 54, 111, gold);
        axle(m, at(0, 6), Y, 58, 46, p.graphite);
        line(m, [at(0, 104), at(0, 139), at(-41, 153), at(-97, 133), at(-119, 74)], 13, copper);
      }
    }

    const designs = [
      null, tab, crescent, rudder, shutter, disc, bucket, claw, caliper, butterfly, wheel, diamond, tread,
      fluke, deflector, gull, shells, dynamo, buckler, tidal, scythe, hive, prism, press, concertina,
      stack, harrow, screw, atlas, diver,
    ];
    const sides = pair((mesh, { T, trimaran }, level) => designs[level](mesh, T, trimaran));
    return (mesh, mount, level, modelId) => {
      const trimaran = (modelId >= 21 && modelId <= 23) || modelId === 38 || modelId === 39;
      const T = origin([0, 0, mount.rail[0][0]]);
      sides(mesh, { T, trimaran }, level);
      bridge(mesh, T, level);
    };
  };
})();
