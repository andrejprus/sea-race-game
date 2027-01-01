(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const { palette: p, add, sub, mul, mix, unit } = race.craftTools;
  const { hull, trim, bright, metal, carbon, graphite, inset, rubber } = p;
  const tau = 2 * Math.PI, both = [-1, 1];
  const aft = [0, 0, -1], fore = [0, 0, 1];
  const around = (n, fn) => Array.from({ length: n }, (_, j) => fn(tau * j / n, j));
  const power = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);
  const straw = [.91, .669, .345, 4], bronze = [.613, .288, .148, 4];
  const plum = [.493, .235, .412, 4], oxide = [.174, .328, .711, 4];
  const chrome = [.89, .954, 1, 4], soot = [.065, .049, .056, 3];
  const ceramic = [.864, .794, .63, 2];

  // Camera marks include the garage pedestal and the full range of stern lengths.
  (race.partViews ??= {}).exhaust = [
    null,
    [-2.476, 1.15, 1.314, 0.894, -1.741, 0.33, -0.353],
    [2.645, 1.16, 1.475, 0.955, -1.722, 0.321, 0.424],
    [-2.526, 1.26, 1.333, 0.943, -1.777, 0.333, -0.387],
    [-3.016, 1.69, 1.82, 1.005, -1.728, 0.517, 0.008],
    [2.717, 1.17, 1.402, 0.925, -1.767, 0.383, 0.406],
    [-2.766, 1.19, 1.426, 0.956, -1.707, 0.377, -0.434],
    [3.023, 1.79, 1.904, 0.913, -1.766, 0.563, -0.007],
    [-2.457, 1.22, 1.4, 0.93, -1.777, 0.357, -0.372],
    [3.042, 1.67, 1.846, 0.958, -1.717, 0.501, -0.001],
    [2.739, 1.22, 1.447, 0.956, -1.74, 0.372, 0.421],
    [-2.641, 1.255, 1.607, 0.958, -1.732, 0.335, -0.429],
    [2.756, 1.18, 1.492, 0.952, -1.735, 0.393, 0.419],
    [-3.075, 1.776, 1.837, 1.002, -1.779, 0.562, -0.002],
    [-3.096, 1.731, 1.755, 1.015, -1.738, 0.555, 0.001],
    [2.925, 1.57, 1.558, 0.987, -1.729, 0.492, -0.023],
    [-2.535, 1.18, 1.38, 0.918, -1.774, 0.331, -0.423],
    [3.103, 1.68, 1.815, 0.996, -1.771, 0.611, -0.001],
    [2.778, 1.171, 1.418, 0.958, -1.771, 0.416, 0.433],
    [-2.672, 1.242, 1.33, 0.997, -1.789, 0.332, -0.409],
    [2.682, 1.19, 1.46, 0.973, -1.768, 0.383, 0.427],
    [-2.783, 1.21, 1.461, 0.971, -1.728, 0.366, -0.45],
    [-3.059, 1.746, 1.881, 0.959, -1.742, 0.548, 0.004],
    [3.081, 1.69, 1.874, 0.96, -1.739, 0.525, -0.002],
    [-2.445, 1.18, 1.55, 0.952, -1.824, 0.351, -0.332],
    [-3.008, 1.78, 1.989, 0.971, -1.788, 0.55, 0.009],
    [2.628, 1.15, 1.6, 0.945, -1.738, 0.425, 0.413],
    [-2.974, 1.69, 1.726, 0.99, -1.73, 0.615, -0.003],
    [2.982, 1.781, 1.71, 0.954, -1.773, 0.575, -0.007],
    [-2.793, 1.585, 1.549, .969, -1.817, .464, -.118],
  ];

  // The secondary outlet has its own centre and viewing angle. Signed
  // x places it across the jet from the original pipe. A single transom
  // datum here also keeps the camera near the tip on the longer hulls.
  const outlets = {
    1: [456, 334, 223, 2.81, .31],
    2: [-449, 354, 267, 2.616, .29],
    3: [465, 333, 245, 2.734, .318],
    5: [-461, 349, 242, 2.826, .273],
    6: [451, 342, 264, 2.576, .365],
    8: [476, 347, 239, 2.892, .29],
    10: [-463, 349, 234, 2.723, .393],
    11: [457, 357, 269, 2.58, .317],
    12: [-461, 334, 258, 2.73, .256],
    16: [435, 351, 222, 2.473, .35],
    18: [-453, 337, 247, 2.86, .391],
    19: [458, 328, 278, 2.746, .232],
    20: [-469, 348, 266, 2.407, .326],
    21: [466, 343, 302, 2.598, .42],
    24: [482, 364, 212, 2.757, .279],
    26: [-451, 346, 261, 2.834, .359],
  };
  (race.partSides ??= {}).exhaust = race.partViews.exhaust.map((_, n) => {
    if (!outlets[n]) return;
    const [x, y, d, angle, pitch] = outlets[n];
    return [[x / 1000, .65 + y / 1000, -1.615 - d / 1000, Math.sign(x) * angle, pitch]];
  });

  // Positions relative to the transom in millimetres. Positive d points
  // astern. The shafts, pump linkage and the number plate have separate
  // paths between the two dry exhaust takeoffs on all three moulds.
  race.craftTools.exhaustParts = ({
    hose, bolt, impeller, pair, mirror, alloy, gold, copper, cobalt, violet, scarlet, teal, cyan, orange,
  }) => (mesh, mount, level) => {
    const start = mesh.vertices.length, first = mesh.indices.length;
    const pos = ([x, y, d]) => [x * .001, y * .001, mount.stern - d * .001];
    const delta = ([x, y, d]) => [x * .001, y * .001, -d * .001];
    const twin = (build) => pair(build)(mesh);
    const rod = (a, b, r, color, end = r, n = 8) =>
      mesh.tube(pos(a), pos(b), r * .001, color, n, end * .001);
    const pipe = (path, radius, paint, n = 9) =>
      hose(mesh, path.map(pos), radius * .001, paint, n);
    const plate = (points, offset, paint, edge = hull) =>
      mesh.extrude(points.map(pos), delta(offset), paint, edge);
    const stud = (q, r = 6, axis = aft) => bolt(mesh, pos(q), axis, r * .001);
    const collar = (a, b, r, color, w = 12) => {
      const t = mul(unit(sub(b, a)), w * .5), c = mix(a, b, .5);
      rod(sub(c, t), add(c, t), r, color, r, 12);
    };

    // A cross section can be skewed for a slash cut or clocked to follow
    // the hull. Retain the bevel, inner wall and shadow of every opening.
    const oval = (center, w, h = w, n = 16, exponent = 1, roll = 0, rake = 0, phase = 0) => {
      const cs = Math.cos(roll), sn = Math.sin(roll);
      const points = around(n, (t) => {
        const a = w * power(Math.cos(t + phase), exponent);
        const b = -h * power(Math.sin(t + phase), exponent);
        return [a * cs - b * sn, a * sn + b * cs, b * rake];
      });
      return (d, scale) => points.map(([x, y, z]) =>
        add(center, [x * scale, y * scale, d + z * scale]));
    };
    const contour = (q, points) => {
      const area = points.reduce((sum, [x, y], i) => {
        const [u, v] = points[(i + 1) % points.length];
        return sum + x * v - y * u;
      }, 0);
      if (area > 0) points = points.slice().reverse();
      return (d, scale) => points.map(([x, y, z = 0]) =>
        add(q, [x * scale, y * scale, d + z * scale]));
    };
    function form(section, profile, back = carbon) {
      let row;
      for (const [d, size, color] of profile) {
        const next = section(d, size).map(pos);
        if (!row) {
          if (back) mesh.face(next, back, fore);
        } else mesh.grid([row, next], color, null, true);
        row = next;
      }
      mesh.face(row, inset, aft);
    }
    const tip = (section, depth, body, bead, lining = bronze) => form(section, [
      [-depth, .81], [-depth * .64, .94, body], [-8, 1, body],
      [-3, 1.046, bead], [1, 1, bright], [1, .83, bead],
      [-6, .777, lining], [-Math.min(33, depth * .49), .719, soot],
    ]);

    // Resilient through-hull coupling. Its two cheeks fasten to the
    // transom just above the bumper and clear the plate even at full beam.
    function coupling(x, paint, finish = metal) {
      const root = [x, 226, 0];
      const flange = contour(root, [
        [-34, -22], [-25, -31], [22, -31], [35, -17],
        [35, 18], [24, 30], [-23, 30], [-34, 20],
      ]);
      plate(flange(-14, 1), [0, 0, 55], graphite, rubber);
      plate(flange(38, .98), [0, 0, 8], finish, paint);
      rod([x, 226, 43], [x, 226, 69], 26, paint, 25, 12);
      rod([x, 226, 55], [x, 226, 62], 28, bright, 28, 12);
      for (const s of both) stud([x + 25 * s, 226 - 17 * s, 47], 5);
      return [x, 226, 66];
    }
    function riser(root, end, paint = metal, r = 24) {
      const heel = add(root, [0, 0, 23]);
      const low = mix(heel, end, .36), high = mix(heel, end, .78);
      pipe([add(root, [0, 0, -15]), heel, low, high, end], r, paint, 12);
      collar(high, end, r + 4, bright, 11);
    }

    switch (level) {
      case 1: { // Chrome. Single straight-through silencer with a rolled rim.
        const root = coupling(377, carbon);
        const q = [426, 298, 271];
        riser(root, [409, 281, 131], alloy);
        const shell = oval(q, 78, 78, 24);
        form(shell, [
          [-155, .57], [-135, .92, metal], [-127, .99, bright],
          [-48, 1, chrome], [-39, .949, bright], [-32, .91, alloy],
          [-12, .91, metal], [-7, .963, bright], [-2, .979, chrome],
          [2, .94, bright], [2, .819, chrome], [-5, .76, straw],
          [-14, .75, bronze], [-52, .709, soot],
        ]);
        for (const z of [161, 206]) {
          rod([426, 298, z], [426, 298, z + 10], 81, z === 161 ? graphite : copper, 81, 24);
          plate([[469, 358, z], [481, 345, z], [496, 352, z], [481, 371, z]],
            [0, 0, 13], alloy, metal);
          stud([482, 357, z + 13]);
        }
        rod([391, 210, 41], [440, 235, 169], 9, metal);
        break;
      }
      case 2: { // Oval. A broad oblique mouth with a split heat shield.
        const root = coupling(375, teal, bronze);
        const q = [462, 353, 216], slope = .36;
        const shell = oval(q, 136, 65, 24, .81, slope, -.29);
        riser(root, [416, 332, 155], bronze);
        form(shell, [
          [-83, .624], [-65, .923, graphite], [-36, 1.027, metal],
          [-24, 1.033, teal], [-11, 1.011, alloy], [-2, 1, bright],
          [2, .94, straw], [2, .824, bright], [-6, .771, bronze], [-47, .729, soot],
        ]);
        const point = (a, b, d) => add(q, [
          a * Math.cos(slope) - b * Math.sin(slope), a * Math.sin(slope) + b * Math.cos(slope),
          d - .29 * b,
        ]);
        for (const y of [-12, 12]) {
          const web = [[-109, -3], [-103, 2], [92, 3], [116, -2]];
          plate(web.map(([x, h]) => point(x, h + y, -28)), [0, 0, 16], y < 0 ? teal : bright, alloy);
        }
        for (const s of both) {
          const a = point(s * 102, 3, -48);
          rod(add(root, [0, 2, -15]), a, 11, graphite, 8);
          stud(point(s * 119, 0, 2), 7);
        }
        break;
      }
      case 3: { // Twin. Two staggered slash-cut pipes and a diagonal tie.
        const root = coupling(382, scarlet);
        const a = [408, 287, 317], b = [503, 377, 254];
        riser(root, [408, 287, 148], bright);
        pipe([[408, 286, 161], [437, 315, 156], [473, 349, 156], [503, 377, 178]], 33, metal, 12);
        for (const [q, length] of [[a, 185], [b, 98]]) {
          const ring = oval(q, 61, 58, 18, 1, -.17, .51);
          form(ring, [
            [-length, .58], [-length + 23, .959, alloy], [-46, 1, carbon],
            [-37, 1, scarlet], [-8, .992, metal], [0, .972, bright],
            [0, .84, chrome], [-12, .81, oxide], [-36, .77, soot],
          ]);
        }
        const arm = [[367, 320, 171], [387, 302, 171], [485, 395, 171], [462, 416, 171]];
        plate(arm, [0, 0, 19], scarlet, graphite);
        rod([456, 245, 192], [550, 337, 192], 9, alloy);
        for (const q of [[383, 320, 189], [466, 399, 189]]) stud(q);
        break;
      }
      case 4: // Titanium. Welded elbows turn up to blue, heat-stained facets.
        twin(() => {
          const root = coupling(372, oxide, straw);
          const joint = [395, 365, 117];
          riser(root, joint, metal);
          const q = [422, 406, 207];
          const ring = oval(q, 88, 91, 8, 1, .161, -.48, Math.PI / 8);
          form(ring, [
            [-89, .65], [-73, .873, alloy], [-62, .945, metal], [-53, .97, straw],
            [-42, .983, bronze], [-34, .991, plum], [-18, 1, oxide], [-9, 1.05, cobalt],
            [0, 1, cyan], [0, .881, bright], [-5, .809, violet], [-14, .724, oxide], [-39, .71, soot],
          ]);
          for (const z of [.23, .46, .69]) {
            const a = mix(root, joint, z);
            collar(a, mix(root, joint, z + .14), 28, z === .46 ? plum : straw, 8);
          }
          const shield = [[373, 238, 104], [407, 238, 104], [512, 337, 127],
            [465, 402, 145], [388, 352, 134]];
          plate(shield, [0, 0, 19], oxide, graphite);
          rod([392, 217, 43], [462, 368, 138], 9, graphite, 13);
          for (let j = 0; j < 3; j++) {
            const x = 418 + 20 * j, h = 265 + 19 * j;
            rod([x - 18, h + 18, 137 + j * 4], [x, h, 133 + j * 5], 6, straw);
          }
          stud([491, 336, 145], 8);
        });
        break;
      case 5: { // Triad. Three individual velocity stacks on a triangular chest.
        const root = coupling(384, scarlet);
        riser(root, [438, 313, 151], bronze);
        const rib = [[360, 248], [377, 233], [527, 239], [562, 266],
          [496, 404], [443, 426], [403, 398]];
        plate(rib.map(([x, y]) => [x, y, 132]), [0, 0, 39], alloy, scarlet);
        for (const [x, y, z] of [[405, 282, 325], [516, 291, 274], [455, 386, 231]]) {
          const ring = oval([x, y, z], 52);
          form(ring, [
            [159 - z, .76], [179 - z, .959, bright], [187 - z, .959, scarlet],
            [-32, .678, bronze], [-24, .687, straw], [-11, .863, gold],
            [-5, 1, bright], [0, 1, copper], [0, .87, straw], [-18, .654, bronze],
            [-39, .54, soot],
          ]);
        }
        for (const [x, y] of [[390, 249], [527, 255], [454, 412], [456, 315]]) stud([x, y, 172], 8);
        rod([363, 209, 42], [384, 243, 163], 9, graphite);
        break;
      }
      case 6: { // Honeycomb. A keyed six-sided catalytic cassette.
        const root = coupling(381, gold);
        const q = [464, 354, 205];
        riser(root, [447, 337, 147], alloy);
        const caseRing = oval(q, 122, 128, 6);
        form(caseRing, [
          [-73, .698], [-57, .964, trim], [-48, 1, gold], [-24, 1, graphite],
          [-18, 1.049, metal], [-13, 1, bright], [-13, .872, gold],
          [-17, .851, bronze], [-42, .851, carbon],
        ]);
        const tile = (a, radius) => add(q, [radius * Math.cos(a), radius * Math.sin(a), 0]);
        for (const a of [-1, ...around(6, (t) => t + Math.PI / 6)]) {
          const cell = oval(tile(a, a < 0 ? 0 : 61), 34, 34, 6);
          tip(cell, 49, carbon, a < 0 ? copper : bright);
        }
        for (const a of around(6, (t) => t)) stud(add(tile(a, 108), [0, 0, -13]));
        rod([361, 214, 45], [374, 299, 159], 11, hull);
        break;
      }
      case 7: // Diffuser. The rectangular flare hangs under three diverging fins.
        twin(() => {
          const root = coupling(383, orange, alloy);
          const q = [459, 353, 231];
          riser(root, [436, 347, 145], alloy);
          const section = contour(q, [[-112, -62], [67, -79], [128, -29], [101, 73], [-89, 49]]);
          form(section, [
            [-119, .414], [-80, .677, graphite], [-16, 1.025, carbon],
            [-6, 1.054, orange], [1, 1, bright], [1, .777, alloy],
            [-12, .727, bronze], [-63, .57, inset],
          ]);
          for (const x of [-59, -8, 48]) {
            const rake = x * .26;
            plate([[459 + x * .63, 302, 167], [459 + x, 404, 221],
              [459 + x + rake, 435, 288], [459 + x + rake, 258, 266]],
            [9, 0, 0], trim, metal);
            rod([463 + x + rake, 258, 267], [463 + x + rake, 434, 288], 6, orange);
          }
          plate([[544, 282, 188], [582, 343, 153], [558, 429, 221],
            [573, 387, 303], [568, 248, 318]], [15, 0, 0], metal, orange);
          rod([576, 255, 315], [581, 388, 302], 8, bright);
          rod([381, 247, 43], [487, 383, 202], 11, metal);
          rod([397, 214, 45], [515, 304, 178], 9, graphite);
          collar([397, 214, 45], [515, 304, 178], 12, straw);
        });
        break;
      case 8: { // Rocket. Flared thrust bell, three fins and an exposed centrebody.
        const root = coupling(374, scarlet, gold);
        const q = [453, 362, 311];
        riser(root, [428, 329, 142], bronze);
        const bell = oval(q, 101, 101, 22);
        form(bell, [
          [-182, .492], [-157, .731, metal], [-131, .77, scarlet], [-124, .78, straw],
          [-103, .604, copper], [-79, .63, bronze], [-52, .727, graphite],
          [-11, 1, alloy], [-4, 1.016, gold], [1, .989, bright],
          [1, .909, straw], [-40, .664, bronze], [-64, .579, soot],
        ]);
        const axis = (z) => [453, 362, z];
        rod(axis(239), axis(286), 35, copper, 28, 14);
        rod(axis(284), axis(346), 29, bright, 4, 14);
        for (const a of around(3, (v) => v + .57)) {
          const rib = (r, d, shift = -6) => [453 + r * Math.cos(a) - shift * Math.sin(a),
            362 + r * Math.sin(a) + shift * Math.cos(a), d];
          plate([rib(52, 150), rib(112, 201), rib(131, 301), rib(89, 276), rib(51, 217)],
            [-12 * Math.sin(a), 12 * Math.cos(a), 0], scarlet, scarlet);
          rod(rib(111, 201, 0), rib(131, 301, 0), 6, bright, 4);
        }
        rod([390, 210, 41], [457, 294, 171], 13, graphite, 9);
        break;
      }
      case 9: // Quartet. Two tall saddle boxes with square ceramic liners.
        twin(() => {
          const root = coupling(377, carbon);
          const box = [[356, 247], [378, 220], [462, 243], [501, 422],
            [472, 457], [391, 447]];
          riser(root, [389, 288, 112], alloy);
          plate(box.map(([x, y]) => [x, y, 99]), [0, 0, 53], trim, carbon);
          for (const [x, y, d] of [[410, 285, 222], [433, 389, 186]]) {
            const shape = oval([x, y, d], 54, 45, 16, .37, -.18, .066);
            form(shape, [
              [139 - d, .86], [154 - d, 1, graphite], [-19, 1.015, metal],
              [-11, 1.025, cobalt], [1, .968, alloy], [1, .76, ceramic],
              [-7, .704, copper], [-29, .656, soot],
            ]);
          }
          for (const s of both) {
            rod([407 + s * 53, 246, 147], [444 + s * 53, 418, 147], 7, cobalt);
            stud([422 + s * 48, 337, 154]);
          }
        });
        break;
      case 10: { // Penta. Five independent runners held by a pentagonal spider.
        const root = coupling(383, violet, alloy);
        const q = [466, 359, 267];
        riser(root, [450, 337, 149], metal);
        const polar = (a, r, d) => [466 + r * Math.cos(a), 359 + r * Math.sin(a), d];
        const angles = around(5, (t) => t + Math.PI / 2);
        plate(angles.map((a) => polar(a, 105, 139)), [0, 0, 24], plum, graphite);
        for (const a of angles) {
          const leg = polar(a, 72, 270);
          tip(oval(leg, 39, 39, 12), 116, alloy, straw);
          const side = a + Math.PI / 5;
          rod(polar(side, 17, 214), polar(side, 93, 214), 9, violet);
          rod(polar(a, 93, 215), polar(a + tau / 5, 93, 215), 7, metal);
          rod(polar(side, 86, 211), polar(side, 86, 246), 11, graphite);
          stud(polar(side, 86, 247), 7);
        }
        rod([466, 359, 145], [466, 359, 243], 23, bronze, 27, 10);
        rod([466, 359, 239], [466, 359, 262], 26, gold, 21, 5);
        stud(add(q, [0, 0, -4]), 12);
        break;
      }
      case 11: { // Slot. Long, narrow, canted louvres and a stepped side shield.
        const root = coupling(376, cobalt);
        riser(root, [418, 298, 121], graphite);
        const fin = [[348, 268, 108], [366, 229, 108], [528, 276, 108],
          [570, 444, 108], [548, 461, 108], [397, 406, 108]];
        plate(fin, [0, 0, 33], carbon, metal);
        for (let j = 0; j < 3; j++) {
          const q = [448 + j * 13, 291 + j * 57, 245 - j * 37];
          const slit = oval(q, 109, 22, 16, .402, .329, -.49);
          form(slit, [
            [130 - q[2], .84], [-18, 1.05, graphite], [-9, 1.087, cobalt],
            [0, 1, bright], [0, .768, cyan], [-5, .662, alloy], [-28, .648, soot],
          ]);
          rod(add(q, [-95, -14, -4]), add(q, [99, 51, -4]), 5, chrome);
        }
        rod([366, 210, 41], [371, 270, 118], 10, alloy);
        rod([396, 231, 40], [517, 277, 127], 9, alloy);
        break;
      }
      case 12: { // Turbine. A pitched exhaust extractor with an offset bypass.
        const root = coupling(379, copper);
        const q = [480, 343, 231];
        riser(root, [438, 293, 145], straw);
        const aperture = oval(q, 97, 97, 24);
        form(aperture, [
          [-99, .676], [-67, .93, graphite], [-54, .97, bronze],
          [-27, 1, alloy], [-23, 1.069, gold], [-7, 1.078, metal],
          [1, 1, bright], [1, .882, straw], [-13, .834, bronze], [-44, .821, soot],
        ]);
        impeller(mesh, pos([480, 343, 190]), aft, .08, 11, gold);
        for (const a of around(9, t => t + .13)) {
          stud([480 + 94 * Math.cos(a), 343 + 94 * Math.sin(a), 1 + q[2]], 5);
        }
        pipe([[514, 271, 156], [472, 244, 155], [425, 246, 151], [383, 278, 158],
          [363, 328, 166], [368, 389, 184], [391, 422, 193], [397, 427, 216]], 17, copper, 10);
        tip(oval([388, 446, 261], 32), 67, graphite, straw);
        rod([383, 382, 173], [432, 412, 178], 11, alloy);
        break;
      }
      case 13: // Octave. Eight cut pipes rise in two swept ranks.
        twin(() => {
          const root = coupling(386, scarlet);
          riser(root, [405, 310, 147], metal);
          const track = [[344, 303, 159], [406, 253, 159], [596, 422, 133],
            [559, 485, 133], [526, 485, 133]];
          plate(track, [0, 0, 29], alloy, scarlet);
          for (let i = 0; i < 4; i++) {
            const q = [384 + i * 56, 321 + i * 41, 332 - i * 29];
            const mouth = oval(q, 34, 34, 12, 1, .61, .47);
            tip(mouth, 174 - i * 22, i % 2 ? metal : graphite, i % 2 ? straw : bright, oxide);
            const foot = add(q, [-22, 24, 178 - 9 * i - q[2]]);
            stud(foot, 7);
          }
          rod([360, 344, 196], [528, 467, 171], 9, scarlet);
          rod([407, 275, 189], [582, 427, 160], 9, alloy);
          for (let j = 0; j < 3; j++) {
            const a = [447 + 55 * j, 312 + 47 * j, 183 - 9 * j];
            rod(a, add(a, [-33, 2, 43]), 8, straw);
            stud(a, 9);
          }
          rod([395, 217, 46], [555, 432, 149], 9, metal);
        });
        break;
      case 14: // Aerie. Upright dry stacks with overhanging spray caps.
        twin(() => {
          const root = coupling(374, teal);
          const foot = [437, 289, 133];
          riser(root, foot, bright);
          rod([437, 278, 133], [463, 441, 141], 39, alloy, 48, 14);
          for (let j = 0; j < 4; j++) {
            const a = [439 + j * 6, 296 + j * 37, 134 + j * 2];
            rod(a, add(a, [2, 12, .61]), 43 + j * 2, j === 0 ? teal : metal, 44 + j * 2, 14);
          }
          const port = oval([461, 428, 242], 75, 53, 16, .567, .134, -.46);
          tip(port, 113, graphite, teal);
          plate([[381, 473, 119], [447, 466, 76], [535, 483, 107], [549, 491, 183],
            [458, 489, 259], [386, 480, 217]], [0, 10, -2], bright, alloy);
          for (const i of [-1, 0, 1]) {
            const h = 428 + i * 19;
            plate([[401, h - 9, 208 - 8 * i], [521, h + 6, 208 - 8 * i],
              [518, h + 8, 234 - 8 * i], [403, h - 6, 234 - 8 * i]],
            [0, 6, 0], metal, teal);
          }
          for (const side of both) {
            rod([442 + side * 33, 314, 143], [458 + side * 62, 480 + side * 7, 159], 9, teal);
            stud([458 + side * 62, 484 + side * 7, 159], 7, [0, 1, 0]);
          }
        });
        break;
      case 15: { // Ribbon. A common long slot follows the top of the number panel.
        twin(() => {
          const root = coupling(371, copper);
          riser(root, [394, 382, 154], bronze);
          pipe([[393, 368, 151], [388, 415, 173], [360, 452, 190], [323, 467, 199]], 26, metal, 12);
          rod([365, 334, 139], [381, 413, 170], 7, straw);
          rod([408, 318, 132], [419, 406, 167], 7, copper);
        });
        const slot = oval([0, 472, 248], 376, 28, 36, .371);
        form(slot, [
          [-86, .77], [-69, 1, graphite], [-31, 1.06, bronze],
          [-21, 1.084, metal], [-13, 1.061, graphite], [-3, 1, gold],
          [2, .968, bright], [2, .807, straw], [-6, .77, bronze], [-42, .717, soot],
        ]);
        for (let i = -4; i <= 4; i++) {
          const x = i * 67;
          rod([x, 451, 222], [x + 12, 492, 235], 5, i % 2 ? alloy : straw);
        }
        break;
      }
      case 16: { // Cinder. Side-dump spark trap on a transverse expansion tank.
        const root = coupling(385, bronze);
        riser(root, [397, 294, 134], bronze);
        const end = (x) => [x, 317, 195];
        rod(end(352), end(543), 73, alloy, 79, 18);
        for (const [x, r] of [[354, 75], [386, 79], [501, 81], [533, 81]]) {
          rod(end(x), end(x + 11), r, x === 386 || x === 501 ? copper : metal, r, 18);
        }
        const fins = [0, 1, 2, 3];
        for (const i of fins) {
          const d = 232 + i * 10, h = 376 - i * 11;
          rod([394, h, d], [507, h, d], 6, i % 2 ? straw : graphite);
        }
        const mouth = oval([532, 323, 312], 61, 68, 16, .786, -1.32, -.379);
        tip(mouth, 104, carbon, copper, straw);
        for (let i = -2; i <= 2; i++) {
          const dx = i * 18;
          rod([532 + dx, 266, 306 - dx * .38], [532 + dx, 383, 296 - dx * .38], 4, metal);
        }
        rod(end(540), end(555), 76, metal, 61, 16);
        rod(end(555), end(561), 48, graphite, 43, 14);
        for (const a of around(6, t => t)) {
          stud([555, 317 + 56 * Math.cos(a), 195 + 56 * Math.sin(a)], 6, [1, 0, 0]);
        }
        rod([402, 212, 43], [522, 243, 181], 10, metal);
        break;
      }
      case 17: // Tusk. Curved tuned horns open upwards past the boarding step.
        twin(() => {
          const root = coupling(385, bronze);
          const path = [root, [401, 238, 117], [435, 252, 157],
            [489, 279, 181], [518, 328, 198], [521, 375, 224], [510, 398, 247]];
          rod([385, 226, 59], [396, 235, 103], 26, bronze, 37, 14);
          pipe(path, 32, ceramic, 14);
          for (let j = 1; j < path.length - 1; j++) {
            collar(path[j], path[j + 1], 36, j % 2 ? bronze : straw, 9);
          }
          const horn = oval([492, 418, 294], 93, 79, 20, 1, .41, -.481);
          form(horn, [
            [-77, .476], [-52, .503, bronze], [-38, .536, ceramic], [-19, .729, ceramic],
            [-9, .92, straw], [-4, 1, bright], [1, .98, gold], [1, .876, bronze],
            [-14, .68, copper], [-43, .409, soot],
          ]);
          pipe([[412, 244, 139], [407, 283, 166], [421, 318, 202],
            [461, 329, 216], [508, 326, 202]], 14, straw, 9);
          rod([413, 242, 123], [479, 426, 232], 9, graphite);
          rod([484, 278, 177], [468, 406, 220], 7, copper);
        });
        break;
      case 18: { // Furnace. Double door chamber with floating dampers and hinges.
        const root = coupling(379, scarlet);
        const box = contour([497, 346, 218], [
          [-80, -102], [-56, -130], [56, -130], [80, -102],
          [80, 83], [46, 131], [-46, 131], [-80, 83],
        ]);
        riser(root, [459, 293, 155], bronze);
        form(box, [
          [-87, .62], [-71, .955, alloy], [-64, .98, scarlet],
          [-39, .998, carbon], [-32, 1.046, alloy], [-9, 1.056, graphite],
          [1, .946, scarlet], [1, .841, bright], [-8, .797, bronze],
          [-49, .761, soot],
        ]);
        rod([497, 233, 210], [497, 459, 210], 8, bronze);
        for (const s of both) {
          const a = 497 + 61 * s, b = 497 + 8 * s;
          rod([a, 244, 217], [a, 439, 217], 8, metal);
          for (let j = 0; j < 5; j++) {
            const y = 250 + j * 40;
            plate([[a, y, 216], [b, y + 6, 184], [b, y + 29, 184], [a, y + 24, 216]],
              [0, 0, 5], j % 2 ? copper : straw, graphite);
            rod([a + 11 * s, y + 4, 217], [a + 11 * s, y + 21, 217], 10, alloy);
          }
          for (const y of [244, 438]) stud([497 + s * 56, y, 218], 7);
        }
        rod([437, 293, 196], [375, 397, 264], 12, metal);
        rod([437, 422, 202], [375, 397, 264], 11, graphite);
        rod([375, 397, 229], [375, 397, 285], 20, scarlet, 23, 12);
        rod([375, 397, 279], [392, 322, 304], 9, bright);
        rod([391, 325, 302], [400, 282, 318], 16, scarlet);
        stud([375, 397, 286], 10);
        break;
      }
      case 19: { // Dart. Blade-shaped castings with a long upper slash.
        const root = coupling(373, cobalt, alloy);
        riser(root, [403, 299, 159], oxide);
        plate([[351, 260, 146], [385, 235, 146], [533, 276, 146],
          [558, 345, 146], [422, 355, 146]], [0, 0, 32], alloy, cobalt);
        for (let i = 0; i < 3; i++) {
          const x = 393 + 71 * i, y = 316 + 34 * i, d = 337 - i * 41;
          const slit = contour([x, y, d], [
            [-32, -26, -48], [-9, -71, -63], [21, -54, -44], [29, 11, -22],
            [7, 107, 34], [-22, 38, 12],
          ]);
          form(slit, [
            [127 - d, .46], [180 - d, .697, cobalt], [-34, 1, graphite],
            [-13, 1.05, oxide], [-4, 1.04, bright], [0, .96, chrome],
            [0, .737, cyan], [-19, .671, alloy], [-49, .574, soot],
          ]);
          rod([x + 9, y - 59, d - 72], [x, y + 77, d + 6], 4, metal);
        }
        rod([402, 212, 43], [530, 284, 154], 12, metal, 9);
        break;
      }
      case 20: { // Boa. A long resonant return loop folds around its own muffler.
        const root = coupling(378, copper, graphite);
        const path = [
          root, [392, 239, 117], [443, 247, 158], [504, 247, 187],
          [543, 273, 203], [564, 316, 211], [562, 382, 208],
          [535, 431, 197], [487, 456, 178], [422, 456, 164],
          [380, 433, 158], [362, 390, 166], [370, 353, 188],
          [398, 337, 211], [436, 336, 230], [451, 343, 256],
        ];
        pipe(path, 21, copper, 14);
        for (const j of [1, 3, 5, 7, 9, 11, 13]) {
          collar(path[j], path[j + 1], 24, j === 5 || j === 9 ? graphite : straw, 14);
        }
        tip(oval([455, 345, 327], 59, 63, 20, .87), 97, graphite, straw, bronze);
        for (const [a, b] of [[[432, 247, 155], [444, 297, 259]], [[491, 457, 183], [482, 387, 259]]]) {
          rod(a, b, 11, alloy);
          collar(a, b, 13, bronze);
        }
        break;
      }
      case 21: { // Rosette. Petals open around a separate annular exhaust.
        const root = coupling(383, violet);
        const q = [478, 366, 248];
        riser(root, [443, 326, 146], plum);
        const hub = oval(q, 67, 67, 21);
        form(hub, [
          [-119, .923], [-80, 1.04, metal], [-57, 1, violet],
          [-9, .882, plum], [-1, .854, straw], [0, .71, bright],
          [-11, .638, copper], [-61, .626, soot],
        ]);
        for (const a of around(7, t => t + .178)) {
          const pt = (r, s, d) => [478 + r * Math.cos(a) + s * Math.sin(a),
            366 + r * Math.sin(a) - s * Math.cos(a), d];
          const petal = [[-18, 59], [-34, 88], [-18, 116], [5, 127], [29, 101], [23, 68]];
          const ring = (d, t) => petal.map(([s, r]) => pt(84 + (r - 84) * t + .283 * d,
            s * t + .127 * d, 226 + d - .31 * (r - 84) * t));
          form(ring, [
            [-66, .53], [-41, .621, alloy], [-14, .91, plum], [-6, 1, violet],
            [0, .961, bright], [0, .711, straw], [-24, .498, soot],
          ]);
          stud(pt(60, 2, 193), 5);
        }
        break;
      }
      case 22: // Recurve. Two hanging reverse-flow cans with elevated return tubes.
        twin(() => {
          const root = coupling(377, gold, alloy);
          riser(root, [391, 363, 133], straw);
          const high = [[391, 350, 127], [393, 412, 143], [414, 447, 161],
            [452, 455, 182], [492, 440, 196], [516, 401, 191], [521, 347, 182], [515, 312, 171]];
          pipe(high, 23, bronze, 12);
          for (const j of [0, 2, 4, 6]) collar(high[j], high[j + 1], 27, gold, 14);
          const shell = oval([499, 313, 253], 84, 65, 18, .72, .196, -.391);
          form(shell, [
            [-135, .62], [-114, .9, alloy], [-80, .997, bright], [-73, 1.033, gold],
            [-29, .928, carbon], [-22, .939, metal], [-8, .898, bronze],
            [0, .882, bright], [0, .69, straw], [-41, .664, soot],
          ]);
          rod([389, 227, 60], [462, 273, 197], 12, metal, 9);
          rod([381, 335, 130], [518, 359, 176], 8, trim);
        });
        break;
      case 23: // Sickle. A pair of curved slit outlets in narrow swept cheeks.
        twin(() => {
          const root = coupling(378, teal, alloy);
          riser(root, [462, 283, 179], metal);
          const arc = (u, t, depth) => {
            const a = -1.08 + 2.273 * u, r = 129 + t * (10 + 27 * Math.sin(Math.PI * u));
            return [366 + r * Math.cos(a), 353 + .937 * r * Math.sin(a),
              249 + depth - 76 * u + 20 * t];
          };
          const course = (h, t) => Array.from({ length: 15 }, (_, j) => arc(j / 14, t, h));
          const strip = (a, b, color) => mesh.grid([course(...b).map(pos), course(...a).map(pos)], color);
          const stations = [[-66, .1], [-53, .9, graphite], [-8, 1, alloy], [0, .88, teal],
            [0, .58, bright], [-29, .52, carbon], [-29, -.48, inset],
            [0, -.54, carbon], [0, -.81, bright], [-6, -1, cyan],
            [-51, -.91, alloy], [-66, .1, graphite]];
          for (let i = 1; i < stations.length; i++) strip(stations[i - 1], stations[i], stations[i][2]);
          for (const u of [0, 1]) {
            const rim = (i) => pos(arc(u, stations[i][1], stations[i][0]));
            const axis = [-1, u ? .48 : -.48, 0];
            for (const facet of [[0, 1, 5, 6, 10], [1, 2, 3, 4, 5], [6, 7, 8, 9, 10]]) {
              mesh.face(facet.map(rim), alloy, axis);
            }
            rod(arc(u, -.95, -2), arc(u, .94, -2), 7, bright);
            rod(arc(u, 0, -57), arc(u, 0, -2), 9, alloy);
            stud(arc(u, 0, -2), 8);
          }
          for (let j = 1; j <= 5; j++) {
            rod(arc(j / 6, -.67, -4), arc(j / 6, .69, -11), 4, metal);
          }
          rod([391, 229, 45], arc(.69, -.6, -39), 10, graphite, 7);
          rod(arc(.69, -.55, -29), arc(.19, -.58, -27), 8, bronze);
        });
        break;
      case 24: { // Bellows. A segmented flex joint carries a hinged rain hood.
        const root = coupling(374, cobalt);
        const q = [433, 352, 319];
        const from = [398, 299, 128], to = [426, 363, 231];
        riser(root, from, alloy);
        rod(from, to, 48, graphite, 61, 18);
        for (let j = 0; j < 6; j++) {
          const a = mix(from, to, .15 * j), b = mix(from, to, .15 * j + .09);
          rod(a, b, 61 + j * 3, j % 3 ? alloy : cobalt, 64 + j * 3, 16);
        }
        const outlet = contour(q, [[-85, 59], [-64, 83], [62, 83], [85, 61],
          [54, -44], [15, -73], [-21, -71], [-55, -41]]);
        form(outlet, [
          [-114, .652], [-68, .87, alloy], [-43, .954, metal],
          [-29, .999, graphite], [-20, 1.038, cobalt], [-13, 1.021, oxide],
          [-6, 1, bright], [1, .952, metal], [1, .826, chrome], [-7, .794, plum],
          [-38, .712, soot],
        ]);
        rod([354, 427, 299], [511, 427, 299], 11, graphite);
        for (const s of both) {
          const x = 426 + s * 56;
          rod([x, 411, 301], [x, 450, 301], 10, cobalt);
          stud([x, 428, 307], 8);
        }
        const lid = outlet(0, 1).map(([x, y]) => [x, 443 + .34 * (435 - y), 293 + .94 * (435 - y)]);
        plate(lid, [0, 8, -3], cobalt, bright);
        for (const x of [398, 433, 468]) {
          rod([x, 459, 319], [x, 493, 410], 6, metal);
        }
        rod([398, 223, 39], [475, 321, 240], 9, metal);
        break;
      }
      case 25: // Torpedo. Pointed silencers with a bypass annulus and long skids.
        twin(() => {
          const root = coupling(381, scarlet);
          const axis = (z) => [481, 367, z];
          riser(root, axis(149), alloy);
          const spindle = oval(axis(293), 86, 86, 18);
          form(spindle, [
            [-166, .508], [-148, .844, graphite], [-113, 1, metal],
            [-73, 1.034, scarlet], [-42, .947, scarlet], [-16, .853, bronze],
            [0, .769, alloy], [0, .671, bright], [-61, .591, soot],
          ]);
          rod(axis(227), axis(304), 31, bronze, 36, 14);
          rod(axis(304), axis(368), 36, bright, 5, 14);
          for (const a of around(3, t => t + Math.PI * .5)) {
            const at = (r, d, offset) => [481 + r * Math.cos(a) + offset * Math.sin(a),
              367 + r * Math.sin(a) - offset * Math.cos(a), d];
            const vane = [[53, 161], [109, 189], [129, 335], [91, 326], [52, 248]];
            plate(vane.map(([r, d]) => at(r, d, -9)), [18 * Math.sin(a), -18 * Math.cos(a), 0],
              alloy, graphite);
            rod(at(109, 190, 0), at(129, 334, 0), 7, scarlet);
            rod(at(123, 332, 0), at(97, 323, 0), 8, bright);
            rod(at(62, 264, 0), at(25, 300, 0), 5, bright);
          }
          rod([397, 212, 41], [486, 309, 210], 10, alloy);
        });
        break;
      case 26: { // Cathedral. A fluted organ bank on a transverse manifold.
        const root = coupling(382, gold);
        riser(root, [425, 266, 166], copper);
        rod([356, 265, 172], [563, 265, 172], 32, bronze, 35, 14);
        for (let j = 0; j < 5; j++) {
          const x = 376 + 45 * j, h = [340, 403, 467, 435, 375][j];
          rod([x, 262, 172], [x, h, 193], 20, j === 2 ? straw : metal, 20, 12);
          rod([x, 276, 174], [x, 295, 176], 22, graphite, 22, 12);
          const mouth = oval([x, h, 244], 22, 34, 12, 1, 0, -.688);
          form(mouth, [
            [-66, .64], [-45, .836, bronze], [-18, .839, straw], [-9, 1, gold],
            [1, .98, bright], [1, .731, straw], [-24, .69, soot],
          ]);
          stud([x, 314, 203], 6);
        }
        rod([367, 314, 197], [565, 314, 197], 8, gold);
        rod([399, 213, 41], [530, 248, 167], 9, graphite);
        break;
      }
      case 27: { // Phoenix. Rising split flues carry nested feather-shaped vents.
        twin(() => {
          const root = coupling(379, scarlet, bronze);
          riser(root, [382, 371, 161], bronze);
          pipe([[382, 355, 155], [375, 396, 169], [351, 429, 183],
            [298, 456, 196], [227, 466, 198]], 22, copper, 12);
          const wing = [[226, 457, 183], [410, 366, 135], [504, 352, 138],
            [566, 399, 146], [467, 455, 178], [273, 487, 197]];
          plate(wing, [0, 0, 27], scarlet, graphite);
          for (let j = 0; j < 3; j++) {
            const q = [360 + 58 * j, 459 - j * 43, 252 - j * 15];
            const opening = contour(q, [[-69, 3], [-19, -27], [62, -9],
              [123, 38], [17, 28], [-41, 22]]);
            form(opening, [
              [-86, .561], [-39, .923, carbon], [-16, 1, scarlet],
              [-6, 1, copper], [0, .929, gold], [0, .703, straw], [-26, .59, soot],
            ]);
          }
          rod([398, 218, 41], [486, 373, 147], 11, metal);
        });
        const span = oval([0, 474, 221], 277, 19, 28, .421);
        tip(span, 61, carbon, gold);
        for (const x of [-178, -87, 0, 87, 178]) {
          rod([x, 457, 210], [x * .81, 491, 210], 4, copper);
        }
        break;
      }
      case 28: { // Requiem. Twin open-frame variable annuli, tied by a balance pipe.
        twin(() => {
          const root = coupling(383, gold, oxide);
          const q = [468, 348, 301];
          riser(root, [448, 327, 146], straw);
          form(oval(q, 93, 93, 24), [
            [-169, .667], [-144, .901, alloy], [-126, .92, oxide],
            [-102, .782, metal], [-66, .741, graphite], [-41, .911, bronze],
            [-26, 1.043, alloy], [-8, 1.018, oxide], [0, 1, bright],
            [1, .897, gold], [-8, .83, straw], [-69, .69, soot],
          ]);
          const point = (a, r, d) => [468 + r * Math.cos(a), 348 + r * Math.sin(a), d];
          for (const a of around(6, t => t + .286)) {
            const blade = [
              point(a - .226, 73, 158), point(a + .153, 79, 159), point(a + .494, 103, 226),
              point(a + .331, 122, 287), point(a + .093, 103, 282),
            ];
            plate(blade, [4 * Math.cos(a), 4 * Math.sin(a), 4], alloy, oxide);
            rod(point(a + .05, 83, 163), point(a + .348, 119, 287), 6, straw);
            stud(point(a + .331, 121, 286), 7);
            rod(point(a, 71, 269), point(a + .383, 39, 302), 6, gold);
          }
          form(oval([468, 348, 337], 47, 47, 12), [
            [-112, .567], [-65, .71, metal], [-24, 1, bronze],
            [-10, 1, straw], [0, .882, bright], [0, .711, gold], [-43, .636, soot],
          ]);
          pipe([[409, 377, 164], [383, 423, 166], [351, 461, 183],
            [302, 475, 206], [247, 475, 213]], 17, gold, 10);
          rod([391, 210, 41], [518, 288, 187], 12, alloy);
        });
        rod([-262, 475, 213], [262, 475, 213], 21, graphite, 21, 12);
        for (const x of [-243, -176, -154, -45, 28, 139, 161, 228]) {
          rod([x, 475, 213], [x + 15, 475, 213], 24, x % 2 ? straw : oxide, 24, 12);
        }
        break;
      }
      case 29: { // Siren. A triangular bundle of slash-cut hexagonal bells.
        twin(() => {
          const root = coupling(386, teal, bronze);
          const junction = [438, 341, 154];
          riser(root, junction, copper, 29);
          const tips = [[384, 334, 289], [487, 322, 323], [449, 415, 257]];
          for (const [j, q] of tips.entries()) {
            const base = add(q, [0, 0, -89]);
            rod(junction, base, 32, bronze, 36, 12);
            collar(junction, base, 37, chrome, 11);
            const bell = oval(q, 54, 51, 6, 1, -.12, -.39, Math.PI / 6);
            tip(bell, 98, j === 2 ? graphite : teal, straw, oxide);
          }
          const band = [[328, 311, 171], [419, 269, 181], [536, 291, 198],
            [529, 372, 182], [471, 461, 143], [406, 447, 141], [328, 311, 171]];
          pipe(band, 9, chrome);
          for (const q of [band[0], band[2], band[4]]) stud(q, 11);
          rod([393, 229, 45], band[2], 12, alloy);
          rod([379, 232, 46], band[0], 11, graphite);
        });
        break;
      }
    }

    const outlet = outlets[level];
    if (!outlet) return;

    // Both pipes are drawn in the same local frame. Reverse one of the
    // two batches in isolation so previous upgrades stay where they were.
    if (outlet[0] > 0) {
      const { vertices, indices } = mesh;
      for (let j = start; j < vertices.length; j += 10) {
        vertices[j] *= -1;
        vertices[j + 3] *= -1;
      }
      for (let j = first; j < indices.length; j += 3) {
        [indices[j], indices[j + 1]] = [indices[j + 1], indices[j]];
      }
    }

    function secondary() {
      const [x, y, d] = outlet;
      const q = [Math.abs(x), y, d];
      const at = (u, h, z) => add(q, [u, h, z]);
      const spoke = (a, r, z) => at(r * Math.cos(a), r * Math.sin(a), z);
      const inlet = (w, color, end, size = 23) => riser(coupling(w, color), end, alloy, size);
      switch (level) {
        case 1: { // Chrome. Angled bypass pair held by a stainless double strap.
          const a = at(-36, -18, 19), b = at(55, 33, -22);
          inlet(382, graphite, at(-36, -18, -67));
          rod(at(-36, -18, -64), at(55, 33, -76), 28, metal, 20, 12);
          tip(oval(a, 59, 57, 16, 1, .14, .21), 95, chrome, copper);
          tip(oval(b, 37, 39, 14, 1, -.23, -.42), 52, alloy, chrome);
          for (const z of [-58, -35]) {
            const bar = [[-65, 24], [37, 83], [67, 74], [-12, 14]];
            plate(bar.map(([u, h]) => at(u, h, z)), [0, 0, 9], bright, graphite);
            for (const u of [-31, 31]) stud(at(u, 44 + u * .55, z + 9), 7);
          }
          break;
        }
        case 2: { // Oval. An upright teardrop throat and an angled splash guard.
          inlet(376, teal, at(-23, -38, -111));
          const drop = contour(q, [[-63, -61], [-36, -98], [13, -105], [59, -68],
            [75, -16], [47, 74], [14, 113], [-19, 95], [-66, 14]]);
          form(drop, [[-129, .59], [-98, .93, graphite], [-37, 1, teal], [-24, 1.06, metal],
            [-8, 1.049, oxide], [0, 1, bright], [0, .84, straw], [-14, .78, bronze], [-57, .69, soot]]);
          for (let i = -1; i <= 1; i++) {
            const h = i * 41 - 9, radius = 70 - Math.abs(i) * 8;
            plate([at(-radius, h, -9), at(radius, h, -9), at(radius - 6, h + 18, -33),
              at(-radius + 6, h + 18, -33)], [0, 5, 0], teal, chrome);
          }
          rod(at(-57, 57, -22), at(63, 56, -22), 6, alloy);
          plate([at(-52, 50, -19), at(60, 50, -19), at(31, 106, 49), at(-48, 96, 42)],
            [0, 8, -4], teal, bright);
          for (const s of both) rod(at(43 * s, 52, -19), at(35 * s, 99, 39), 7, alloy);
          break;
        }
        case 3: { // Twin. A pair of polished runners feeds a single triangular silencer.
          const root = coupling(378, scarlet);
          for (const s of both) {
            const end = at(s * 53, -32, -76);
            const mid = at(s * 53, -72, -125);
            const heel = add(root, [0, 0, 17]);
            pipe([add(root, [0, 0, -18]), heel, mix(heel, mid, .32), mix(heel, mid, .73),
              mid, mix(mid, end, .59), end], 18, metal, 10);
            collar(mid, end, 22, scarlet);
          }
          const shape = contour(q, [[-109, -37], [-82, -64], [81, -64], [103, -41],
            [41, 79], [15, 99], [-22, 99], [-53, 62]]);
          tip(shape, 101, carbon, scarlet, chrome);
          const baffle = [[-53, -31], [52, -31], [8, 46], [-7, 46]];
          tip(contour(at(0, 1, -8), baffle), 47, metal, chrome);
          for (const p of [[-89, -43], [88, -43], [0, 91]]) stud(at(...p, 1), 8);
          break;
        }
        case 5: { // Triad. Three short, stepped slots inside one diagonal shield.
          inlet(382, scarlet, at(-19, -31, -88));
          const corners = [[-112, -46], [-64, -111], [88, -54], [115, 39], [69, 92], [-81, 52]];
          plate(corners.map(([u, h]) => at(u, h, -105)), [0, 0, 31], bronze, scarlet);
          for (let j = -1; j <= 1; j++) {
            const c = at(j * 14, j * 51, j * 24);
            tip(oval(c, 93 - Math.abs(j) * 18, 24, 14, .54, .279), 89 + j * 24, graphite, straw, chrome);
            stud(at(-91 + j * 6, -23 + j * 36, -73), 7);
          }
          rod(at(79, -58, -81), at(100, 54, -3), 9, bright);
          rod(at(99, 54, -3), at(53, 65, 9), 9, copper);
          break;
        }
        case 6: { // Honeycomb. Removable steel spark screen on a bolted round flange.
          inlet(375, gold, at(-32, -37, -96));
          form(oval(q, 98, 99, 24), [[-117, .61], [-95, .88, bronze], [-42, .94, graphite],
            [-35, 1.062, bright], [-14, 1.062, gold], [-2, 1, copper], [-2, .853, chrome],
            [-13, .78, straw], [-64, .764, carbon]]);
          for (const a of around(6, a => a + .174)) stud(spoke(a, 91, -1), 8);
          for (let j = -3; j <= 3; j++) {
            const u = j * 21, h = Math.sqrt(88 ** 2 - u ** 2);
            rod(at(u, -h, -19), at(u, h, -19), 4, metal, 4, 6);
            rod(at(-h, u, -26), at(h, u, -26), 4, bronze, 4, 6);
          }
          rod(at(0, 0, -32), at(0, 0, -5), 17, gold, 21, 6);
          stud(at(0, 0, -4), 9);
          break;
        }
        case 8: { // Rocket. Three small expansion bells on a triangular reaction block.
          inlet(386, scarlet, at(-63, -23, -92), 26);
          const corners = [[-111, 21], [-34, -95], [39, -94], [115, 17], [89, 72], [-87, 72]];
          plate(corners.map(([u, h]) => at(u, h, -106)), [0, 0, 43], alloy, scarlet);
          for (const [j, a] of around(3, a => a - Math.PI / 2).entries()) {
            const target = spoke(a, 66, 18 - 12 * j);
            form(oval(target, 51, 52, 14), [[-89, .608], [-75, .828, metal], [-57, .63, copper],
              [-39, .556, gold], [-8, .97, alloy], [0, 1, bright], [0, .836, gold], [-39, .47, soot]]);
            rod(add(target, [0, 0, -48]), add(target, [0, 0, 11]), 11, bronze, 3, 10);
          }
          stud(at(0, 0, -62), 15);
          break;
        }
        case 10: { // Penta. Five separate radial deflectors around a ceramic nose.
          inlet(378, violet, at(-31, -42, -81));
          const rim = oval(q, 109, 112, 10, 1, .148);
          form(rim, [[-104, .633], [-82, 1, plum], [-43, 1, carbon], [-35, 1.075, metal],
            [-6, 1.019, violet], [0, 1, chrome], [0, .87, straw], [-46, .773, soot]]);
          rod(at(0, 0, -55), at(0, 0, 9), 32, graphite, 27, 10);
          rod(at(0, 0, 5), at(0, 0, 42), 28, ceramic, 8, 10);
          for (const a of around(5, a => a + .15)) {
            plate([spoke(a + .14, 21, 11), spoke(a - .11, 99, -13),
              spoke(a + .21, 94, -38), spoke(a + .48, 19, -18)], [0, 0, 8], straw, copper);
            stud(spoke(a, 102, 1), 7);
          }
          break;
        }
        case 11: { // Slot. A canted pair of tall flues shares the same forked riser.
          const junction = at(0, -52, -126);
          inlet(380, cobalt, junction);
          for (const s of both) {
            const end = at(s * 48, 0, -94);
            rod(junction, end, 21, metal, 32, 12);
            const z = s * 21;
            tip(oval(at(s * 47, 7 * s, z), 43, 97, 14, .55, -.17, -.27), 113 + z, oxide, cyan, chrome);
            for (let j = -1; j <= 1; j++) {
              const h = j * 47;
              rod(at(s * 47 - 38 + h * .17, h, z - h * .27 - 12),
                at(s * 47 + 38 + h * .17, h, z - h * .27 - 12), 5, alloy, 5, 6);
            }
          }
          rod(at(-95, -64, -81), at(66, -53, -81), 8, cobalt);
          break;
        }
        case 12: { // Turbine. A radial bypass bends back to an offset return bell.
          const root = coupling(375, copper);
          const path = [root, add(root, [0, 0, 33]), ...around(14, (a, i) =>
            spoke(a - 2.27, 121 - 5 * i, -122 + 3.5 * i))];
          pipe(path, 19, copper, 10);
          for (let j = 2; j < path.length - 1; j += 3) collar(path[j], path[j + 1], 23, bright);
          const end = at(3, -6, -8);
          rod(path.at(-1), add(end, [0, 0, -73]), 18, bronze, 26, 12);
          tip(oval(end, 55, 55, 18), 73, alloy, straw);
          for (const a of [.24, 1.93, 3.437]) rod(spoke(a, 43, -49), spoke(a, 86, -91), 9, graphite);
          break;
        }
        case 16: { // Cinder. A vertical spark trap under a fluted rain cap.
          const p = h => at(0, h, -24);
          inlet(383, bronze, p(-84));
          rod(p(-96), p(48), 61, carbon, 64, 16);
          for (const h of [-88, -41, 36, 76]) rod(p(h), p(h + 14), 72, h < 0 ? copper : straw, 73, 16);
          for (const a of around(8, a => a)) {
            const x = 65 * Math.cos(a), z = 65 * Math.sin(a) - 24;
            rod(at(x, -49, z), at(x, 91, z), 7, metal, 7, 6);
          }
          rod(p(84), p(101), 89, bronze, 90, 16);
          rod(p(100), p(134), 90, copper, 24, 16);
          stud(p(135), 13, [0, 1, 0]);
          tip(oval(at(0, -13, 69), 54, 25, 16, .6), 57, graphite, bright);
          break;
        }
        case 18: { // Furnace. A tilting butterfly damper across a low, wide flue.
          inlet(377, scarlet, at(-47, -38, -102));
          tip(oval(q, 116, 87, 22, .71), 121, graphite, scarlet, straw);
          const gate = around(16, a => at(91 * Math.cos(a), 51 * Math.sin(a), -14 + 29 * Math.sin(a)));
          plate(gate, [0, 5, -4], bronze, metal);
          rod(at(-103, 1, -15), at(132, 1, -15), 10, bright, 10, 10);
          const pivot = at(125, 1, -15), handle = at(118, 79, -79);
          rod(pivot, handle, 9, metal);
          rod(handle, at(117, 114, -111), 16, scarlet, 13);
          stud(pivot, 13, [1, 0, 0]);
          for (const s of both) rod(at(s * 103, -54, -73), at(s * 103, 54, -73), 13, copper);
          break;
        }
        case 19: { // Dart. A single long kite-shaped throat and split blade guard.
          inlet(381, cobalt, at(-42, -34, -109));
          const kite = contour(q, [[-102, 7], [-8, -97], [72, -48], [103, 23],
            [51, 101], [-17, 81]]);
          form(kite, [[-131, .67], [-96, .93, metal], [-81, 1, cobalt], [-17, .99, carbon],
            [-9, 1.057, oxide], [1, 1.011, bright], [1, .852, cyan], [-12, .779, alloy], [-68, .68, soot]]);
          for (const s of both) {
            plate([at(-84, 2, -17), at(7, 78 * s, 2), at(71, 51 * s, 19),
              at(9, 49 * s, 4)], [0, 0, 8], cobalt, metal);
            rod(at(-82, 2, -12), at(13, 69 * s, 6), 5, chrome);
          }
          rod(at(-89, 4, -12), at(86, 11, 19), 7, graphite);
          rod(at(87, 11, 18), at(87, 11, -34), 9, metal);
          break;
        }
        case 20: { // Boa. A short counter-resonator with a corrugated copper jacket.
          inlet(379, copper, at(-32, -51, -116));
          form(oval(q, 74, 77, 18), [[-136, .562], [-112, .897, bronze], [-64, .958, alloy],
            [-48, .932, copper], [-23, .643, graphite], [-8, .92, bronze], [0, 1, gold],
            [0, .83, straw], [-34, .529, soot]]);
          for (let i = 0; i < 5; i++) {
            const z = -108 + 15 * i;
            rod(at(0, 0, z), at(0, 0, z + 8), 85 - i, i % 2 ? straw : copper, 82 - i, 16);
          }
          for (const s of both) {
            pipe([at(66 * s, 0, -116), at(98 * s, 0, -94), at(111 * s, 14, -66),
              at(107 * s, 32, -47), at(77 * s, 43, -36), at(31 * s, 34, -57)], 13, bronze);
            rod(at(110 * s, 12, -74), at(111 * s, 17, -58), 16, bright);
          }
          break;
        }
        case 21: { // Rosette. Two interwoven spiral off-takes on a round collector.
          inlet(385, violet, at(-37, -36, -162));
          rod(at(0, 0, -175), at(0, 0, -146), 75, plum, 86, 16);
          for (const s of both) {
            const path = Array.from({ length: 14 }, (_, j) =>
              spoke((s < 0 ? Math.PI : 0) + j * .302, 61 + 17 * Math.sin(Math.PI * j / 13), -158 + 10 * j));
            pipe(path, 21, s < 0 ? plum : alloy, 10);
            for (const j of [3, 7, 11]) collar(path[j], path[j + 1], 25, straw);
            tip(oval(add(path[13], [0, 0, 45]), 46, 42, 16, .74, .53, .25), 59, violet, chrome);
          }
          break;
        }
        case 24: { // Bellows. Three overlapping shutters with an external spring return.
          inlet(382, cobalt, at(-43, -54, -66));
          const shell = oval(q, 88, 106, 16, .52);
          tip(shell, 81, carbon, cobalt, chrome);
          for (let j = -1; j <= 1; j++) {
            const y = 52 * j;
            plate([at(-74, y - 5, 17), at(74, y - 5, 17), at(74, y + 21, -14),
              at(-74, y + 21, -14)], [0, 4, 7], oxide, chrome);
            rod(at(-88, y + 16, -9), at(108, y + 16, -9), 7, metal);
            stud(at(103, y + 16, -6), 8);
          }
          rod(at(103, -42, -9), at(103, 76, -9), 6, bright);
          const spring = Array.from({ length: 41 }, (_, j) =>
            at(103 + 12 * Math.sin(j * Math.PI / 4), -37 + 2.55 * j, -9 + 12 * Math.cos(j * Math.PI / 4)));
          pipe(spring, 4, copper, 6);
          break;
        }
        case 26: { // Cathedral. A brass lancet aperture with a central mullion.
          inlet(374, gold, at(-29, -57, -103));
          const lancet = contour(q, [[-82, -79], [-63, -101], [63, -101], [82, -79],
            [82, 32], [64, 79], [0, 137], [-64, 79], [-82, 32]]);
          form(lancet, [[-125, .627], [-94, .94, graphite], [-70, 1, copper], [-33, 1, carbon],
            [-27, 1.04, metal], [-9, 1.048, bronze], [1, 1, bright], [1, .862, gold], [-57, .749, soot]]);
          rod(at(0, -92, -15), at(0, 109, -15), 8, gold);
          for (const s of both) {
            const edge = [at(0, 12, -15), at(s * 14, 37, -15), at(s * 34, 51, -15),
              at(s * 59, 45, -15), at(s * 69, 19, -15), at(s * 69, -71, -15)];
            pipe(edge, 8, straw);
            rod(at(s * 59, -73, -15), at(s * 73, -79, -15), 9, bronze);
            stud(at(s * 73, -80, 0), 9);
          }
          tip(oval(at(0, 72, -3), 32, 29, 12), 59, bronze, straw);
          break;
        }
      }
    }
    if (outlet[0] > 0) secondary();
    else mirror(secondary)(mesh);
  };
})();
