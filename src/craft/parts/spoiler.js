(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const { palette: p, add, mix, mul, unit } = race.craftTools;
  const { hull, trim, metal, bright, carbon, rubber, enamel, graphite, inset, team } = p;
  const sides = [-1, 1], up = [0, 1, 0];
  const steps = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const across = (half) => [
    ...half.slice(1).reverse().map(([x, ...rest]) => [-x, ...rest]), ...half,
  ];

  // Individual workshop views show each complete assembly and its attachment.
  (race.partViews ??= {}).spoiler = [
    null,
    [-2.57, 1.56, 2.478, 1.198, -1.53, .398, .074],
    [2.53, 2.1, 2.773, 1.403, -1.62, .567, -.081],
    [-2.81, 1.82, 2.877, 1.317, -1.62, .573, .005],
    [-2.804, 1.78, 2.938, 1.268, -1.78, .553, .1],
    [2.729, 1.77, 2.089, 1.409, -1.85, .575, .015],
    [-2.829, 2.2, 2.75, 1.34, -1.56, .658, .017],
    [2.478, 2.11, 2.405, 1.445, -1.82, .528, .064],
    [-2.74, 1.92, 2.741, 1.101, -1.75, .646, .154],
    [-2.794, 1.49, 2.139, 1.519, -1.81, .585, .043],
    [2.553, 1.73, 2.209, 1.419, -1.63, .528, -.048],
    [-3.048, 1.97, 2.293, 1.48, -1.82, .609, -.018],
    [2.726, 1.886, 3.342, 1.598, -1.87, .492, .163],
    [-2.717, 2.15, 2.332, 1.452, -1.801, .532, 0],
    [-2.482, 1.79, 2.335, 1.435, -1.653, .608, .131],
    [2.706, 1.97, 2.77, 1.384, -1.861, .628, .047],
    [-2.869, 1.843, 2.568, 1.53, -1.762, .413, .015],
    [2.93, 2.056, 2.392, 1.549, -1.769, .637, .028],
    [-2.516, 1.983, 2.606, 1.394, -1.735, .64, .023],
    [2.64, 1.846, 2.269, 1.599, -1.874, .463, -.113],
    [2.518, 2.117, 2.632, 1.379, -1.848, .539, -.046],
    [-2.883, 2.21, 2.191, 1.444, -1.811, .652, -.023],
    [2.346, 1.614, 2.442, 1.116, -1.805, .663, -.142],
    [-2.633, 1.659, 2.414, 1.542, -1.908, .555, -.06],
    [-2.896, 1.991, 2.162, 1.476, -1.801, .623, -.001],
    [2.603, 2.186, 2.19, 1.455, -1.814, .595, .005],
    [-2.553, 2.183, 2.521, 1.437, -1.794, .581, .018],
    [-2.757, 2.053, 2.423, 1.533, -1.978, .552, -.025],
    [2.836, 2.129, 2.972, 1.492, -1.822, .6, -.002],
    [-2.428, 1.932, 2.356, 1.534, -1.859, .473, -.023],
  ];

  race.craftTools.spoilerParts = ({
    pair, bolt, turned, alloy, cobalt, teal, cyan, gold, copper, violet, scarlet, orange,
    pink, amber, ice, mint,
  }) => (mesh, mount, level, modelId) => {
    // Coordinates in mm. Positive reach extends aft from the transom.
    // The saddle and handgrips are fixed to the rider datum on all three
    // hulls, while the platform and the race number move with the stern.
    const type = mount.pump.length === 2 ? 2 : mount.stern > -1.55 ? 1 : 0;
    // The aft trick extends the boots behind the saddle. On shorter hulls
    // rake the supports further back, keeping the three feet on the deck.
    // Minimum foil datums are measured from the unscaled rider pivot.
    const setback = [
      0, 1550, 1750, 1700, 1770, 1660, 1690, 1730, 1910, 1700, 1650,
      1650, 1550, 1690, 1600, 1650, 1710, 1650, 1820, 1680, 1890, 1680,
      1800, 1600, 1820, 1700, 1660, 1770, 1730, 1760,
    ][level];
    const jet = race.jetMount?.(modelId);
    const stern = jet ? jet.z + (type === 2 ? .116 : .145) : mount.stern;
    const rake = Math.max(0, setback + 1000 * stern);
    const datum = mount.stern - rake * .001;
    const pos = ([x, y, d]) => [x * .001, y * .001, datum - d * .001];
    const delta = ([x, y, d]) => [x * .001, y * .001, -d * .001];
    const both = (fn) => pair(fn)(mesh);
    const rod = (a, b, r, color, end = r, n = 8) =>
      mesh.tube(pos(a), pos(b), r * .001, color, n, end * .001);
    const plate = (points, offset, paint, edge = hull) =>
      mesh.extrude(points.map(pos), delta(offset), paint, edge);
    const screw = (q, axis = up, r = 9) => bolt(mesh, pos(q), axis, r * .001);

    // Airfoil sections follow the local dihedral all the way around a
    // return or a closed loop. Each station is [span, height, reach,
    // chord, half thickness, trailing-edge rise]. The crown, rolled nose,
    // thin trailing ribbon and carbon underside have separate normals.
    function foil(path, paint, accent, edge = metal, loop = false, underside = carbon) {
      const axes = path.map((_, i) => {
        const a = i ? path[i - 1] : loop ? path.at(-2) : path[0];
        const b = i + 1 < path.length ? path[i + 1] : loop ? path[1] : path.at(-1);
        return unit([b[0] - a[0], b[1] - a[1], 0]);
      });
      const sections = path.map(([x, y, d, c, t = 25, pitch = 0], i) => {
        const [u, v] = axes[i];
        const point = (r, h) => {
          const lift = t * h + r * pitch;
          return pos([x - lift * v, y + lift * u, d + c * r]);
        };
        return [
          point(.5, -.28), point(.5, .35), point(.418, .58), point(.345, .715),
          point(.123, .97), point(-.238, 1.04), point(-.42, .75), point(-.5, .08),
          point(-.465, -.46), point(-.272, -.88), point(.18, -.684),
        ];
      });
      for (const [ids, color] of [
        [[0, 1], accent], [[1, 2], hull], [[2, 3], edge],
        [[6, 7, 8], edge], [[8, 9, 10, 0], underside],
      ]) mesh.grid(sections.map((row) => ids.map((i) => row[i])), color);
      // Cast contrasting panels directly into the crown. Each colour
      // change shares its station with both skins, including on a bend.
      const crown = sections.map((row) => row.slice(3, 7));
      const skin = typeof paint === "function" ? paint : () => paint;
      let start = 0;
      for (let i = 1; i < path.length; i++) {
        if (i === path.length - 1 || skin(start) !== skin(i)) {
          mesh.grid(crown.slice(start, i + 1), skin(start));
          start = i;
        }
      }
      if (!loop) {
        mesh.face(sections[0], edge, mul(axes[0], -1));
        mesh.face(sections.at(-1), edge, axes.at(-1));
      }
      return sections;
    }

    // Press ribs into the crown between a pair of span stations. Attach
    // the ends to the actual airfoil so they follow changes in incidence.
    function ribs(a, b, color, count) {
      for (let j = 0; j < count; j++) {
        const u = (j + 1) / (count + 1);
        const low = mix(a[3], b[3], u);
        const crest = mix(a[4], b[4], u);
        const high = mix(a[5], b[5], u);
        mesh.tube(low, crest, .004, color, 6, .009);
        mesh.tube(crest, high, .009, color, 6, .003);
      }
    }

    // A three-piece foot: rubber isolator, chamfered plinth and a
    // replaceable cap. Use a short overhang for the fixing screws.
    function base(q, w, depth, h, color) {
      const pad = (radius, length, low, high, top, side) => {
        const k = Math.min(radius * .37, length * .35);
        plate([
          [-radius, -length + k], [-radius + k, -length], [radius - k, -length],
          [radius, -length + k], [radius, length - k], [radius - k, length],
          [-radius + k, length], [-radius, length - k],
        ].map(([x, z]) => add(q, [x, low, z])), [0, high - low, 0], top, side);
      };
      pad(w, depth, -h, -19, rubber, graphite);
      pad(w - 3, depth - 3, -21, -12, alloy, color);
      pad(w - 6, depth - 5, -14, 0, metal, hull);
      for (const s of sides) screw(add(q, [s * (w - 17), 1, 0]), up, 7);
      return q;
    }
    const cowl = (x, paint) => base([x, [582, 666, 535][type], 1338 + datum * 1000],
      x ? 53 : 94, 72, type === 1 ? 103 : 85, paint);
    const shoulder = [[212, 196, 211][type], [622, 666, 575][type], 1420 + datum * 1000];
    const grip = (paint) => base(shoulder, 47, 43, 74, paint);
    const deck = (paint) => base([130, type === 2 ? 312 : 296, -14 - rake], 49, 39, 54, paint);

    // Machined eye, socket face and hex nut on both ends of a hinge.
    function pivot(q, r, w, paint) {
      rod(add(q, [-w, 0, 0]), add(q, [w, 0, 0]), r, paint, r, 12);
      for (const s of sides) {
        const end = add(q, [s * w, 0, 0]);
        const axis = [s, 0, 0];
        turned(mesh, pos(end), axis, [
          [-.002, r * .00094], [.004, r * .00089], [.004, r * .00065], [.002, r * .00058],
        ], [metal, bright, hull, inset], 10);
        screw(add(end, [s * 4, 0, 0]), axis, r * .408);
      }
    }

    // Adjustable braces use a studded carbon sleeve, a metal collar at
    // each end and a slimmer chromed shaft that slides into the bore.
    function stay(a, b, r, accent) {
      const at = (t) => mix(a, b, t);
      rod(a, b, r * .61, bright, r * .48);
      rod(a, at(.66), r, carbon, r * .88, 10);
      rod(at(.057), at(.151), r * 1.055, alloy);
      rod(at(.446), at(.549), r * .95, accent);
      rod(at(.577), at(.667), r * .939, metal, r * .841);
      rod(at(.849), b, r * .737, trim, r * .961);
    }
    // Hollow two-leg tower with a low knee. The race number stays
    // behind the vertical leg, clear of the compression strut.
    function tower(top, paint, spread) {
      const foot = deck(paint), knee = [130 + spread, 555, -5 - rake];
      rod(add(foot, [0, -10, 0]), knee, 28, trim, 24, 10);
      rod(mix(foot, knee, .56), mix(foot, knee, .77), 27, paint, 26, 10);
      stay(knee, top, 24, paint);
      pivot(knee, 31, 25, graphite);
      return knee;
    }

    // Finite-thickness side fences with a stepped inlay, flush fasteners
    // and a folded reflective seam along the rear edge.
    function fence(x, profile, paint, edge) {
      const outer = (a) => [x + 7, ...a];
      const center = mul(profile.map(outer).reduce(add), 1 / profile.length);
      plate(profile.map(([y, d]) => [x - 11, y, d]), [18, 0, 0], paint, carbon);
      plate(profile.map((pt) => add(mix(center, outer(pt), .81), [-1, 0, 0])),
        [4, 0, 0], hull, alloy);
      const points = profile.map((pt) => add(mix(center, outer(pt), .64), [4, 0, 0]));
      for (const q of [points[0], points.at(-1)]) screw(q, [1, 0, 0], 9);
      rod(outer(profile[0]), outer(profile[1]), 6, edge, 5, 6);
    }

    // 01. A short kick-up lip. The trailing strip rises off the cowl
    // while the chamfered outer corners tuck down towards the grab bar.
    function lip() {
      foil(across([
        [0, 719, -81, 290, 34, 78], [164, 721, -72, 278, 34, 74],
        [186, 718, -68, 274, 33, 73], [225, 715, -62, 256, 32, 69],
        [298, 703, -48, 226, 31, 63], [361, 674, -19, 151, 24, 49],
        [388, 645, 4, 88, 18, 27],
      ]), (i) => [team, team, team, hull, enamel, team][i < 6 ? i : 11 - i], p.red, bright);
      both(() => {
        const a = grip(team);
        rod(add(a, [0, -10, 0]), [244, 710, -80], 27, hull, 36, 10);
        stay(add(a, [10, -5, 21]), [280, 720, -8], 14, team);
        for (const x of [98, 134, 170]) {
          plate([[x, 711, -48], [x, 784, 25], [x, 793, 58], [x, 737, 44]],
            [7, 0, 0], graphite, hull);
        }
      });
    }

    // 02. A high main plane on inclined trestles with slanted endplates.
    function high() {
      foil(across([
        [0, 1072, 86, 253, 34, 23], [346, 1074, 91, 241, 33, 24],
        [498, 1082, 107, 221, 30, 25], [519, 1084, 110, 219, 29, 25],
        [557, 1087, 113, 214, 28, 26], [644, 1092, 122, 209, 27, 27],
      ]), (i) => [cobalt, enamel, cobalt, enamel, enamel][i < 5 ? i : 9 - i], p.blue, cobalt);
      both(() => {
        const top = [335, 1069, 91];
        const knee = tower(top, cobalt, 17);
        stay(add(knee, [0, -14, 0]), [515, 1073, 143], 18, cyan);
        pivot(top, 28, 38, cobalt);
        fence(642, [[961, 212], [1140, 264], [1171, 210], [1127, -21], [1001, 1]], cobalt, p.blue);
      });
    }

    // 03. Twin flaps in tandem, joined at their swept cranks rather
    // than stacked above each other. Both trailing slots remain open.
    function tandem() {
      foil(across([
        [0, 749, -103, 210, 26, 34], [269, 762, -83, 200, 30, 42],
        [546, 805, 18, 160, 21, 28], [694, 883, 80, 110, 17, 26],
      ]), graphite, ice, teal);
      foil(across([
        [0, 827, 146, 136, 24, 50], [216, 835, 152, 142, 26, 48],
        [471, 873, 216, 150, 21, 31], [578, 889, 247, 133, 16, 29],
      ]), teal, mint, bright);
      both(() => {
        const a = grip(teal), b = [266, 758, -81], c = [424, 867, 216];
        rod(add(a, [0, -9, 0]), b, 27, trim, 36);
        rod(b, c, 31, hull, 22);
        stay(add(a, [0, -4, 6]), c, 17, teal);
        pivot(c, 31, 28, alloy);
      });
    }

    // 04. Two forked swallowtail feathers taper to counter-swept tips.
    function swallow() {
      both(() => {
        const root = [98, 759, -104];
        const tip = foil([
          [36, 755, -108, 108, 18], [98, 759, -104, 173, 25],
          [236, 776, -28, 261, 38], [408, 820, 76, 329, 39],
          [547, 856, 206, 287, 36], [588, 888, 332, 232, 24],
          [576, 954, 456, 130, 18], [548, 997, 533, 38, 9],
        ], (i) => i === 1 || i === 5 ? hull : i === 6 ? enamel : violet, pink, enamel);
        ribs(tip[3], tip[4], graphite, 3);
        const foot = cowl(116, violet);
        rod(add(foot, [0, -9, 0]), root, 31, hull, 41);
        stay(foot, [408, 799, 164], 21, violet);
        pivot([232, 777, 5], 35, 38, alloy);
        rod([119, 728, -115], [232, 772, 5], 21, metal, 15);
      });
    }

    // 05. Three progressively narrower planes on a rigid central spine.
    function stack() {
      for (const [i, y, d, w, c, paint] of [
        [0, 727, 177, 506, 234, hull], [1, 884, 241, 391, 177, gold],
        [2, 1024, 313, 271, 133, enamel],
      ]) {
        foil(across([[0, y, d, c, 25, 16], [w * .72, y + 3, d, c - 12, 24, 23],
          [w, y + 23, d - 17, c - 35, 22, 38]]), paint, i === 1 ? p.red : amber, i ? trim : gold);
      }
      both(() => {
        const knee = tower([170, 731, 152], copper, 28);
        rod(knee, [213, 1026, 319], 24, alloy, 15);
        plate([[168, 696, 123], [168, 1040, 269], [168, 1054, 345], [168, 707, 229]],
          [26, 0, 0], hull, gold);
        for (const [y, d] of [[733, 166], [879, 239], [1027, 315]]) {
          screw([193, y - 25, d], [1, 0, 0], 12);
        }
      });
    }

    // 06. Gull wing with a hollow at each shoulder, a rising outer panel
    // and short drooped tips. The bridge sits on the central fairing.
    function gull() {
      const arch = steps(18, (u) => [
        845 * u, 819 + 103 * Math.cos(2.42 * Math.PI * u) - 70 * u + 91 * u ** 4,
        168 - 175 * Math.sin(Math.PI * u), 223 - 94 * u, 33 - 14 * u, 19,
      ]);
      foil(across(arch), (i) => [0, 1, 6, 29, 34, 35].includes(i) ? teal : enamel, ice, teal);
      const q = cowl(0, teal);
      plate([[-22, q[1] - 12, q[2] - 26], [-22, 927, 43], [-22, 910, 168], [-22, q[1] - 4, q[2] + 47]],
        [44, 0, 0], teal, carbon);
      both(() => {
        const a = grip(teal), b = arch[7].slice(0, 3);
        rod(add(a, [0, -7, 0]), b, 24, metal, 31);
        pivot(b, 27, 27, teal);
        stay(add(b, [0, -1, 23]), arch[13], 14, teal);
      });
    }

    // 07. Braced biplane. The lower wing sticks out past the upper one,
    // with an open bay, N-struts and diagonal tension wires on each side.
    function biplane() {
      for (const [y, d, w, paint, rim] of [[752, 234, 795, cobalt, gold], [1006, 112, 658, enamel, cobalt]]) {
        foil(across([[0, y, d, 203, 30, 21], [425, y, d, 192, 27, 25],
          [w - 42, y + 20, d + 6, 174, 24, 22], [w, y + 31, d + 11, 92, 17, 13]]),
          paint, amber, rim);
      }
      both(() => {
        tower([235, 753, 218], cobalt, 0);
        const a = [588, 756, 226], b = [564, 1018, 129];
        for (const [x, d] of [[-32, -53], [32, 54]]) {
          rod(add(a, [x, 0, d]), add(b, [x, 0, d]), 12, gold, 10);
        }
        rod(add(a, [-32, 0, -51]), add(b, [32, 0, 54]), 9, alloy);
        rod([209, 754, 196], b, 5, bright, 5, 6);
        rod([164, 1008, 143], a, 5, bright, 5, 6);
        rod([209, 754, 228], [164, 1008, 143], 20, hull, 15);
        pivot(a, 23, 44, cobalt);
      });
    }

    // 08. Arrowhead with a high apex, hollow shoulders and thin fences.
    function arrow() {
      foil(across([
        [0, 1029, -140, 171, 27], [78, 996, -78, 229, 30],
        [371, 885, 139, 269, 36], [552, 813, 288, 171, 24],
        [723, 730, 458, 59, 13],
      ]), scarlet, amber, carbon);
      const root = cowl(0, scarlet);
      pivot([0, 1016, -107], 35, 45, gold);
      rod(add(root, [0, -6, 0]), [0, 1010, -107], 43, trim, 26);
      both(() => {
        const a = grip(scarlet), b = [371, 879, 144];
        stay(a, b, 25, scarlet);
        fence(378, [[837, 269], [958, 326], [985, 191], [883, 46], [842, 49]], scarlet, amber);
        rod(add(a, [0, -5, 0]), [99, 975, -77], 14, bright, 10);
      });
    }

    // 09. Short annular duct foil. The inside of the ring is visible
    // from either end. A separate vane straightens flow through the bore.
    function annulus() {
      const radius = 246;
      foil(steps(32, (u) => {
        const t = u * 2 * Math.PI;
        return [radius * Math.sin(t), 861 + radius * Math.cos(t), 189 + 61 * Math.cos(t),
          222 + 36 * Math.sin(2 * t), 28, 8];
      }), cyan, ice, cobalt, true);
      foil([[-239, 825, 207, 135, 14, 27], [0, 799, 249, 183, 20, 33],
        [239, 825, 207, 135, 14, 27]], graphite, ice, metal);
      both(() => {
        const a = [214, 746, 162], b = grip(cyan);
        stay(b, a, 29, cobalt);
        pivot(a, 33, 38, cobalt);
        rod(add(b, [0, -7, 0]), [169, 676, 108], 19, metal, 15);
      });
    }

    // 10. A single arch springs directly from the two rear shoulders.
    function bridge() {
      const half = steps(16, (u) => {
        const a = u * 1.61;
        return [481 * Math.sin(a), 725 + 339 * Math.cos(a), 52 + 163 * Math.cos(a),
          202 - 65 * Math.cos(a), 32, 21];
      });
      foil(across(half), (i) => i < 4 || i > 27 ? carbon : i % 17 === 7 ? enamel : gold, amber, hull);
      both(() => {
        const foot = grip(gold), end = half.at(-1).slice(0, 3);
        rod(add(foot, [0, -10, 0]), end, 35, trim, 26);
        pivot(end, 36, 38, copper);
        stay(foot, half[11].slice(0, 3), 18, gold);
        rod(half[5], half[15], 9, metal, 8, 7);
      });
    }

    // 11. Two offset planes cross at a central clutch rather than
    // meeting at their tips. Their inner profiles overlap only at the hub.
    function crossWing() {
      for (const s of sides) {
        foil([[-622, 848 - s * 191, 283 - s * 82, 147, 23, 19],
          [-230, 848 - s * 76, 230 - s * 82, 157, 26, 22], [0, 848, 212 - s * 82, 149, 23],
          [230, 848 + s * 76, 230 - s * 82, 153, 26, 22],
          [622, 848 + s * 191, 283 - s * 82, 147, 23, 19]],
          s === 1 ? team : enamel, s === 1 ? ice : p.red, s === 1 ? bright : hull);
        const [x, y, d] = shoulder;
        stay([s * x, y - 4, d], [s * 389, 721, 249 + s * 82], 21, team);
      }
      both(() => {
        const q = grip(team);
        rod(q, [0, 850, 131], 17, alloy, 22);
      });
      rod([0, 848, 108], [0, 848, 335], 68, graphite, 52, 16);
      rod([0, 848, 322], [0, 848, 345], 54, team, 46, 16);
      rod([0, 848, 344], [0, 848, 351], 32, trim, 32, 12);
      rod([0, 848, 350], [0, 848, 354], 18, bright, 16, 6);
    }

    // 12. The ends of a deep crescent sweep forward past the shoulders.
    function crescent() {
      const half = steps(16, (u) => {
        const a = u * 1.47;
        return [786 * Math.sin(a), 767 + 116 * u ** 3, 443 - 597 * (1 - Math.cos(a)),
          126 + 101 * Math.cos(a) - 75 * u ** 5, 31 - 17 * u, 44 - 33 * u];
      });
      foil(across(half), (i) => {
        const u = Math.min(i, 31 - i);
        return u < 3 || u === 7 ? trim : u === 6 ? enamel : orange;
      }, p.red, trim);
      both(() => {
        const knee = tower([192, 755, 408], orange, 25);
        rod(knee, half[7], 14, alloy);
        pivot(half[3], 26, 21, gold);
      });
    }

    // 13. Banked orbital hoop enclosing a free-standing central vane.
    function orbit() {
      const arc = steps(44, (u) => {
        const a = 2 * Math.PI * u;
        return [661 * Math.sin(a), 857 + 178 * Math.cos(a) + 99 * Math.sin(a),
          217 - 129 * Math.cos(a), 137, 24, 12];
      });
      foil(arc, violet, pink, bright, true);
      const foot = cowl(0, violet);
      rod(add(foot, [0, -6, 0]), [0, 851, 188], 31, hull, 41);
      rod([0, 851, 110], [0, 851, 265], 64, graphite, 55, 16);
      rod([0, 851, 263], [0, 851, 285], 57, violet, 42, 16);
      rod([0, 851, 283], [0, 851, 291], 29, ice, 21, 12);
      both(() => {
        const j = [458, 858, 272];
        foil([[0, 851, 176, 120, 27], [260, 850, 214, 103, 24], j.concat(85, 17)],
          carbon, ice, violet);
        stay(grip(violet), j, 19, violet);
      });
      for (const s of sides) {
        const q = arc[s > 0 ? 5 : 39].slice(0, 3);
        stay([s * 458, 858, 272], q, 17, violet);
        pivot(q, 22, 23, alloy);
      }
    }

    // 14. Mako. Two swept dorsal fins, no bridge across the wake.
    function mako() {
      both(() => {
        const a = grip(cobalt);
        const b = [306, 702, -51];
        rod(add(a, [0, -6, 0]), b, 31, alloy, 41);
        const fin = foil([
          [272, 662, -71, 204, 41], [308, 707, -42, 325, 36],
          [369, 807, 69, 296, 29], [417, 955, 111, 226, 23],
          [460, 1085, 194, 125, 18], [487, 1140, 269, 37, 10],
        ], (i) => i === 3 ? hull : cobalt, ice, enamel, false, cobalt);
        ribs(fin[2], fin[3], bright, 3);
        for (const [j, s] of [[2, 1], [3, 1], [4, -1]]) {
          mesh.tube(fin[j][8], fin[j][9], .004, s > 0 ? cyan : enamel, 6, .009);
          mesh.tube(fin[j][9], fin[j][10], .009, s > 0 ? cyan : enamel, 6, .004);
        }
        pivot(b, 47, 52, cobalt);
        stay(a, [374, 821, 144], 16, cyan);
        foil([[339, 759, 88, 151, 15], [458, 763, 167, 107, 12], [507, 781, 236, 58, 9]],
          enamel, ice, graphite);
      });
    }

    // 15. Manta. A low, broad delta fans out from a twin-skeg belly.
    // The aft notch runs up between the two outer gliding surfaces.
    function manta() {
      const shell = foil(across([
        [0, 702, 66, 419, 46, 22], [146, 721, 75, 491, 49, 28],
        [289, 732, 134, 555, 45, 54], [422, 728, 162, 491, 41, 52],
        [531, 735, 211, 362, 35, 44], [676, 770, 269, 196, 24, 35],
        [844, 859, 327, 49, 12, 12],
      ]), (i) => [teal, carbon, graphite, graphite, carbon, trim][i < 6 ? i : 11 - i], mint, teal);
      for (const i of [3, 8]) ribs(shell[i], shell[i + 1], alloy, 4);
      for (const i of [4, 5, 6, 7]) ribs(shell[i], shell[i + 1], teal, 1);
      both(() => {
        const a = grip(teal);
        rod(add(a, [0, -10, 0]), [246, 723, 71], 35, trim, 57, 10);
        for (const x of [154, 224, 294, 364]) {
          plate([[x, 719, 101], [x, 634, 251], [x, 634, 318], [x, 742, 309]],
            [11, 0, 0], trim, alloy);
          rod([x + 5, 634, 315], [x + 5, 746, 307], 7, teal, 6);
        }
        rod([119, 704, 136], [346, 702, 306], 18, carbon, 11);
      });
    }

    // 16. Lyre. Split returning horns curl back over the central socket.
    function lyre() {
      const foot = cowl(0, copper);
      pivot([0, 742, 107], 59, 83, copper);
      rod(add(foot, [0, -11, 0]), [0, 741, 106], 37, trim, 45);
      both(() => {
        const curve = steps(18, (u) => {
          const a = u * 2.35;
          return [62 + 359 * Math.sin(a), 741 + 179 * (1 - Math.cos(a)),
            113 - 149 * Math.sin(2 * a), 218 - 91 * u, 35 - u * 12];
        });
        foil(curve, (i) => i >= 13 ? trim : copper, amber, gold, false, graphite);
        const q = curve[10].slice(0, 3);
        foil([curve.at(-1).slice(0, 3).concat(124, 23), [221, 1104, 286, 115, 18],
          [133, 1116, 295, 53, 12]].reverse(), enamel, amber, gold);
        pivot(q, 38, 41, trim);
        stay(grip(copper), q, 21, copper);
      });
    }

    // 17. Fennec. Two tall, canted box stabilisers with an open centre.
    function fennec() {
      both(() => {
        const base = [303, 694, 146], tip = [696, 1128, 205];
        foil([base.concat(176, 29), [366, 698, 165, 203, 30], [581, 826, 198, 161, 24],
          [670, 969, 208, 133, 20], tip.concat(108, 16)], orange, amber, carbon);
        foil([base.concat(142, 30), [348, 877, 132, 172, 26], [502, 1024, 146, 164, 23],
          tip.concat(106, 18)], (i) => i === 0 ? graphite : enamel, p.red, graphite);
        const foot = grip(orange);
        stay(foot, [404, 932, 127], 18, orange);
        rod(add(foot, [0, -4, 0]), base, 28, trim, 35);
        pivot(base, 42, 43, orange);
        pivot(tip, 22, 23, hull);
      });
    }

    // 18. Osprey. A high centre panel, downward elbows, then three
    // separate high-lift fingers extending out from each shoulder.
    function osprey() {
      const main = foil(across([
        [0, 979, 75, 283, 40, 13], [126, 951, 61, 305, 39, 20],
        [335, 820, 101, 317, 35, 23], [435, 819, 153, 318, 29, 21],
      ]), (i) => i === 2 || i === 3 ? trim : hull, ice, gold);
      for (const i of [1, 4]) ribs(main[i], main[i + 1], gold, 2);
      both(() => {
        const q = [382, 813, 114];
        const foot = grip(gold);
        rod(foot, q, 36, alloy, 25);
        pivot(q, 41, 43, gold);
        stay(foot, [129, 947, 73], 21, gold);
        for (const [i, y, d, x] of [[0, 1076, 90, 776], [1, 983, 255, 824], [2, 891, 386, 751]]) {
          const z = 29 + i * 120;
          foil([[429, 811 + i * 9, z, 97, 22], [530, 807 + 24 * (1 - i), z + 28, 122, 22],
            [672, (851 + y) * .5, d - 66, 107, 18], [x, y, d, 40, 9]],
            [gold, enamel, trim][i], ice, i === 1 ? metal : graphite);
        }
      });
    }

    // 19. Dorsal. The tall centre rudder blends into a short T-tail.
    function dorsal() {
      const a = cowl(0, scarlet);
      foil([[0, a[1] - 3, a[2] + 8, 100, 34], [0, 704, -109, 245, 45],
        [0, 832, 110, 343, 41], [0, 1020, 259, 244, 30],
        [0, 1167, 300, 226, 24]], scarlet, amber, carbon, false, scarlet);
      foil(across([[0, 1166, 296, 235, 32, 24], [246, 1162, 371, 168, 27, 21],
        [390, 1115, 424, 113, 18, 19], [428, 1067, 437, 57, 13, 17]]),
        enamel, p.red, scarlet);
      both(() => {
        const foot = grip(scarlet);
        stay(foot, [27, 838, 78], 26, scarlet);
        for (let j = 0; j < 3; j++) {
          const h = 813 + j * 43, d = j * 37;
          rod([33, h, d + 46], [34, h + 18, d + 165], 10, enamel, 6);
        }
      });
      pivot([0, 849, 91], 48, 47, graphite);
    }

    // 20. Stratus. A single port-side swan-neck carries the centre of
    // pressure. A short counterweight balances the cantilever at its heel.
    function stratus() {
      const a = grip(violet), elbow = [353, 1052, -17];
      foil([a.concat(84, 36), [368, 785, -82, 165, 43],
        [381, 961, -56, 144, 31], elbow.concat(149, 27),
        [251, 1095, 17, 119, 23], [80, 1091, 96, 93, 18],
        [12, 995, 171, 90, 24]], violet, pink, carbon);
      const b = [8, 974, 193];
      pivot(b, 42, 56, violet);
      stay(add(a, [0, -5, 10]), [328, 932, -12], 19, pink);
      rod([332, 790, -78], [456, 765, -58], 37, graphite, 43, 12);
      pivot([456, 765, -58], 48, 28, violet);
      foil([[-769, 881, 236, 132, 18, 29], [-589, 965, 207, 220, 25, 27],
        [-172, 981, 186, 239, 29, 29], b.concat(231, 30, 21),
        [562, 925, 251, 173, 25, 26], [733, 982, 284, 114, 19, 21]],
        violet, ice, enamel);
      fence(734, [[912, 337], [1046, 362], [1066, 294], [988, 192], [937, 200]], violet, ice);
      rod([-727, 895, 190], [-738, 902, 311], 15, bright, 12, 10);
    }

    // 21. Kite. An open diamond framed by a pair of clamped battens.
    function kite() {
      for (const s of sides) {
        foil(across([[0, 880 + s * 237, 199 - s * 62, 169, 30],
          [493, 879 + s * 37, 171 - 15 * s, 176, 24],
          [589, 879 + s * 2, 170, 142, 20]]),
          s === 1 ? cyan : trim, mint, s === 1 ? enamel : cyan);
      }
      both(() => {
        const knee = tower([168, 714, 244], cyan, -13);
        const hinge = [582, 878, 168];
        rod(knee, [486, 835, 187], 15, metal, 13);
        pivot(hinge, 37, 39, cyan);
        foil([hinge.concat(117, 22), [714, 893, 249, 137, 24, 26],
          [786, 929, 303, 87, 16, 29]], trim, ice, cyan);
      });
    }

    // 22. Chord. A broad, stepped cascade in a converging race duct.
    // The slots between the five vanes go all the way through the frame.
    function chord() {
      both(() => {
        const start = [332, 817, -105], end = [421, 661, 449];
        stay(grip(orange), [373, 737, 123], 24, orange);
        foil([[306, 817, -73, 89, 46], [330, 797, -8, 141, 50],
          [369, 757, 130, 192, 49], [395, 708, 301, 185, 49],
          [421, 661, 433, 113, 39]], orange, amber, carbon);
        rod(start, end, 23, carbon, 29);
        pivot(start, 32, 45, carbon);
        pivot(end, 36, 46, orange);
      });
      for (let j = 0; j < 5; j++) {
        const d = -77 + j * 124, y = 816 - j * 36, w = 333 + j * 22;
        foil(across([[0, y - 41, d + 24, 93, 19, 46], [w * .7, y - 15, d - 3, 106, 23, 38],
          [w, y, d, 91, 20, 32]]), j % 2 ? trim : metal, amber, j % 2 ? bright : graphite);
      }
    }

    // 23. Mantis. Two raised deflector paddles on hydraulic quadrants.
    function mantis() {
      both(() => {
        const base = grip(teal), pivotPoint = [304, 768, 288];
        rod(base, pivotPoint, 32, trim, 39, 10);
        pivot(pivotPoint, 53, 76, teal);
        stay(add(base, [0, -7, 0]), [292, 921, 341], 23, teal);
        foil([[108, 841, 299, 112, 22, 132], [167, 900, 309, 165, 26, 257],
          [299, 903, 328, 193, 34, 336], [487, 926, 316, 151, 29, 336],
          [566, 982, 320, 82, 20, 191]], teal, mint, bright, false, teal);
        const spine = [307, 1058, 418];
        rod(pivotPoint, spine, 22, rubber, 16);
        rod(add(pivotPoint, [0, 0, 25]), spine, 8, bright, 5);
        for (let j = 0; j < 3; j++) {
          const d = 316 + j * 28, y = 833 + j * 60;
          rod([337, y, d], [493, y + 34, d - 23], 13, hull, 8);
        }
      });
    }

    // 24. Pelican. Paired oval flow tunnels with deep inboard inlets
    // and adjustable outlet sills. They are slung from a shared spar.
    function pelican() {
      foil(across([[0, 917, 119, 216, 39], [145, 964, 94, 155, 30],
        [253, 1050, 111, 128, 24]]), enamel, ice, cobalt);
      both(() => {
        const hoop = steps(28, (t) => {
          const a = 2 * t * Math.PI;
          return [382 + 257 * Math.sin(a), 876 + 171 * Math.cos(a),
            157 + 62 * Math.sin(a), 242 - 109 * Math.sin(a), 28, 16];
        });
        foil(hoop, cobalt, ice, metal, true);
        foil([[162, 798, 162, 144, 16, 38], [361, 779, 208, 120, 22, 31],
          [617, 807, 245, 91, 13, 29]], graphite, ice, cyan);
        const q = grip(cobalt);
        rod(q, [352, 703, 153], 33, hull, 42);
        pivot([385, 711, 156], 36, 48, alloy);
        stay(q, [132, 846, 91], 20, cyan);
      });
    }

    // 25. Fjord. Fully separated outboard vanes on upright unison bars.
    function fjord() {
      both(() => {
        const a = grip(copper), heel = [375, 705, 246], tip = [356, 1054, 78];
        rod(a, heel, 27, trim, 36);
        rod(heel, tip, 28, metal, 20, 10);
        stay(mix(a, heel, .57), tip, 21, copper);
        for (let j = 0; j < 4; j++) {
          const q = mix(heel, tip, j / 3), [x, y, d] = q, w = 789 - 45 * j;
          foil([[x, y, d, 163, 23], [x + 124, y + 7, d + 44, 197, 28, 31],
            [w - 43, y + 18, d + 112, 147, 21, 21], [w, y + 34, d + 114, 82, 14, 14]],
            j === 3 ? copper : graphite, amber, copper);
          pivot(q, 31, 32, hull);
        }
      });
    }

    // 26. Harp. A single tensioned blade with a high split mast and
    // a fan of fine stays. The outriggers do not need vertical posts.
    function harp() {
      const a = cowl(0, gold), summit = [0, 1172, 65];
      rod(add(a, [0, -4, 0]), summit, 43, hull, 24, 12);
      pivot(summit, 36, 52, gold);
      foil(across([[0, 762, 66, 269, 42, 25], [250, 734, 151, 227, 30, 32],
        [474, 701, 250, 182, 29, 23], [711, 686, 328, 139, 23, 26],
        [809, 716, 349, 97, 15, 17]]), gold, amber, trim);
      both(() => {
        const from = [29, 1160, 69];
        for (let j = 0; j < 5; j++) {
          const x = 181 + j * 134;
          const q = [x, 760 - Math.min(73, x * .112), 78 + x * .353];
          rod(from, q, 5, bright, 4, 6);
          rod(mix(from, q, .862), q, 10, graphite, 11, 6);
          rod(mix(from, q, .9), mix(from, q, .933), 12, copper, 11, 6);
        }
        stay(grip(gold), [255, 723, 146], 25, gold);
      });
    }

    // 27. Scorpion. Articulated centre boom curving above two independent
    // lower flaps. A return hook carries the short upper stabiliser.
    function scorpion() {
      const a = cowl(0, scarlet);
      const joints = [a, [0, 729, -43], [0, 792, 287], [0, 935, 473], [0, 1084, 407], [0, 1115, 196]];
      for (let j = 1; j < joints.length; j++) {
        const u = joints[j - 1], v = joints[j];
        rod(u, v, 41, hull, 36, 10);
        rod(mix(u, v, .29), mix(u, v, .56), 42, scarlet, 41, 10);
        pivot(v, 46, 46, j % 2 ? scarlet : graphite);
      }
      foil(across([[0, 1115, 196, 224, 39], [154, 1084, 137, 201, 28],
        [231, 1027, 57, 141, 22], [264, 967, 16, 82, 17]]), scarlet, p.red, bright);
      both(() => {
        const hinge = [260, 730, 169];
        foil([[173, 753, 176, 148, 25, 38], hinge.concat(206, 33, 35),
          [514, 722, 306, 259, 36, 42], [620, 764, 376, 214, 27, 35],
          [682, 869, 397, 79, 14, 18]], carbon, p.red, scarlet);
        stay(grip(scarlet), hinge, 23, scarlet);
        rod(joints[2], hinge, 24, alloy, 18);
        pivot(hinge, 38, 34, scarlet);
      });
    }

    // 28. Seraph. Two folding wings composed of overlapping primary
    // feathers, separate root fairings and short contra-swept elevators.
    function seraph() {
      both(() => {
        const hinge = [239, 779, 121];
        const foot = grip(gold);
        stay(foot, [414, 881, 58], 26, gold);
        rod(foot, hinge, 37, graphite, 45, 10);
        foil([[38, 729, 181, 190, 31], [142, 746, 135, 258, 37],
          hinge.concat(287, 40), [416, 901, 77, 269, 37],
          [524, 1031, 96, 177, 27], [583, 1137, 146, 85, 16]],
          gold, amber, enamel);
        pivot([220, 757, 140], 42, 48, graphite);
        for (let j = 0; j < 4; j++) {
          const x = 427 - j * 65, y = 921 - j * 43, d = 68 + j * 52;
          foil([[x, y, d, 114, 23], [x + 117, y + 68 - j * 32, d + 48, 153, 26, 25],
            [x + 214, y + 151 - j * 46, d + 101, 119, 23, 32],
            [736 + j * 34, 1174 - j * 124, d + 157, 41, 11, 15]],
            [enamel, cobalt, enamel, trim][j], ice, j % 2 ? gold : metal);
        }
        foil([[35, 687, 217, 115, 17, 19], [195, 662, 312, 172, 23, 33],
          [294, 684, 429, 109, 18, 25]], cobalt, ice, gold);
        rod([113, 742, 186], [189, 659, 304], 19, bright, 14);
      });
    }

    // 29. Two swept closed wings. The upper returns hinge from a
    // central spine, above a slotted lower plane and its trim linkage.
    function alcyon() {
      both(() => {
        const joint = [191, 731, 97], top = [104, 1054, 182];
        const knee = tower(joint, teal, 32);
        stay(knee, [437, 782, 145], 19, alloy);
        const wing = foil([joint.concat(234, 34), [403, 773, 147, 253, 37],
          [626, 848, 212, 199, 31], [721, 952, 238, 151, 23],
          [683, 1023, 216, 129, 21], [503, 1094, 158, 158, 24],
          [287, 1101, 142, 194, 27], top.concat(164, 25), [84, 937, 161, 142, 22],
          [127, 797, 122, 172, 24], joint.concat(234, 34)],
          i => i < 2 || i > 6 ? teal : i === 3 ? gold : enamel, mint, alloy, true);
        ribs(wing[1], wing[2], bright, 4);
        stay(joint, top, 18, gold);
        pivot(joint, 41, 39, graphite);
        pivot(top, 38, 35, teal);
      });
      rod([-104, 1054, 182], [104, 1054, 182], 23, alloy);
      rod([-191, 731, 97], [191, 731, 97], 29, teal);
    }

    [
      null, lip, high, tandem, swallow, stack, gull, biplane, arrow, annulus,
      bridge, crossWing, crescent, orbit, mako, manta, lyre, fennec, osprey,
      dorsal, stratus, kite, chord, mantis, pelican, fjord, harp, scorpion, seraph, alcyon,
    ][level]();
  };
})();
