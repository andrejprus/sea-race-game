(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, add, sub, mul, mix, cross, unit } = tools;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const tau = 2 * Math.PI;
  const steps = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const mm = (v) => mul(v, .001);

  tools.handlingParts = ({
    turned, mirror, hose, alloy, gold, copper, ice, cobalt, cyan, pink, violet,
    teal, amber, scarlet, mint, orange,
  }) => {
    const { bright, metal, carbon, enamel, hull, graphite, inset } = p;
    const lemon = [.855, .994, .083, 2], navy = [.045, .087, .245, 2];
    const pear = [.15, .81, .21, 2], cherry = [.69, .014, .094, 2];

    // Dimensions below are in millimetres. One offset across the jig keeps
    // the axles straight where the rail narrows. On a trimaran the mounting
    // sleeves engage the outer float.
    function fixture(m, mount, level, right) {
      const stripe = right ? mint : scarlet;
      const rail = mount.outerRail;
      const spread = (rail[3][1] - .656) * (rail === mount.rail ? .42 : .91);
      // Forward assemblies keep clear of the inner edge of the
      // shutter brake, even on a wide float. Use a short sleeve there.
      const forward = level === 2 || level === 10 || level === 26;
      const shift = forward ? Math.min(.246, spread) : spread;
      const at = ([x, y, z]) => [x * .001 + shift, y * .001, z * .001];
      const rod = (a, b, r, color, end = r, n = 8) =>
        m.tube(at(a), at(b), r * .001, color, n, end * .001);
      const line = (points, r, color) => hose(m, points.map(at), r * .001, color, 7);
      const plate = (points, d, color, edge = carbon) => m.extrude(points.map(at), mm(d), color, edge);
      const bolt = (q, r = 10, axis = X) =>
        rod(sub(q, mul(axis, 4)), add(q, mul(axis, 6)), r, bright, r * .78, 6);
      const cheek = (x, yz, t, color, edge) =>
        plate(yz.map(([y, z]) => [x, y, z]), [t, 0, 0], color, edge);

      // Clipped corners, a contrasting chamfer and a recessed centre frame
      // the face. Keep the back closed on fins that stand free of the body.
      function facet(x, yz, thickness, color, bevel = metal) {
        const c = yz.reduce(([h, z], [a, b]) => [h + a / yz.length, z + b / yz.length], [0, 0]);
        const rim = yz.map(([h, z]) => at([x + thickness, h, z]));
        const inlay = rim.map(q => mix(q, at([x + thickness + 35, ...c]), .105));
        cheek(x, yz, thickness, bevel, carbon);
        m.grid([rim, inlay], bevel, X, true);
        m.face(inlay, color, X);
      }

      // Each pressure surface follows a cambered, finite-thickness section.
      // Keep separate normals on the polished leading edge and the shear
      // web across the trailing edge. The two end stations close the foil.
      function foil(rows, paint, leading = bright, vertical = false, tip = paint) {
        const dir = vertical ? X : Y;
        const sections = rows.map(([x, y, tail, nose, r]) => {
          const point = (t, h) => at(add([x, y, tail + (nose - tail) * t], mul(dir, h * r)));
          return [
            point(0, .13), point(.28, .71), point(.65, 1), point(.9, .74), point(1, .18),
            point(.963, -.44), point(.73, -.76), point(.29, -.58), point(0, -.19),
          ];
        });
        const colors = [paint, paint, paint, leading, stripe, alloy, hull, hull, carbon];
        for (const [j, ink] of colors.entries()) {
          const normal = j === 8 ? [0, 0, -1] : j < 4 ? dir : mul(dir, -1);
          m.grid(sections.map(s => [s[j], s[(j + 1) % colors.length]]), ink, normal);
        }
        const axis = vertical ? Y : X;
        const sign = rows[0][vertical ? 1 : 0] > rows.at(-1)[vertical ? 1 : 0] ? 1 : -1;
        for (const [ring, color, side] of [[sections[0], alloy, sign], [sections.at(-1), tip, -sign]]) {
          const center = mul(ring.reduce(add), 1 / ring.length);
          for (let i = 0; i < ring.length; i++)
            m.face([center, ring[i], ring[(i + 1) % ring.length]], color, mul(axis, side));
        }
      }

      // Fitted transverse sleeve. The shoulder sits outside the wet chine,
      // and the root extends inboard far enough to engage the narrow hull.
      function stud(x, h, z, r, color) {
        const base = z < -1275 || z > 710 ? 449 : 524;
        rod([base, h, z], [x, h, z], r * .82, alloy, r * .76);
        // A castellated collar on one end, two independent compression
        // rings at the other. Both fit under the same protective flange.
        if (right) {
          rod([x - 55, h, z], [x - 30, h, z], r, color, r * .91, 8);
          for (const d of [49, 39])
            rod([x - d, h, z], [x - d + 6, h, z], r * 1.02, stripe, r, 12);
        } else {
          rod([x - 55, h, z], [x - 31, h, z], r * .98, stripe, r, 6);
          rod([x - 55, h, z], [x - 46, h, z], r, color, r * .97, 12);
        }
        rod([x - 32, h, z], [x - 16, h, z], r * 1.04, bright, r * .93, 10);
      }

      // A radial cap on the exposed side of a joint. The recessed hex is
      // independent of its washer, so it remains visible at grazing angles.
      function cap(q, r, finish, axis = X) {
        const ring = right
          ? [[-8, .86], [-2, 1], [5, .99], [7, .83], [7, .62], [3, .55]]
          : [[-8, .86], [0, 1], [6, .93], [6, .69], [3, .61]];
        const finishers = right
          ? [alloy, finish, bright, stripe, graphite, inset]
          : [alloy, finish, stripe, graphite, inset];
        turned(m, at(q), axis, ring.map(([d, t]) => [d * .001, r * t * .001]),
          finishers, right ? 12 : 8);
        if (!right) {
          bolt(add(q, mul(axis, 5)), r * .394, axis);
          return;
        }
        rod(add(q, mul(axis, 2)), add(q, mul(axis, 9)), .43 * r, gold, .32 * r, 10);
        const dir = unit(cross(axis, Math.abs(axis[1]) < .9 ? Y : Z));
        const hub = add(q, mul(axis, 8));
        rod(sub(hub, mul(dir, .46 * r)), add(hub, mul(dir, .46 * r)), .1 * r, bright);
      }

      // Double-ended servo with chrome rod, piston seal and a shorter
      // trunnion at the driven end. The stroke lies along the control horn.
      function ram(a, b, r, color) {
        const at = t => mix(a, b, t);
        rod(a, b, r * .46, bright);
        rod(at(.04), at(.61), r, color, r * .92, 10);
        rod(at(.08), at(.163), r * 1.02, carbon);
        rod(at(.5), at(.579), r * 1.04, metal);
        rod(at(.6), at(.66), r * .93, graphite, r * .69);
        rod(at(.837), at(.953), r * .63, alloy, r * .79);
      }

      // Annular bearing or curved guard. The two polished returns and dark
      // bore also wrap the open ends of a partial arc.
      function rim(o, radius, depth, width, paint, axis = X, from = 0, to = tau, stretch = 1) {
        const u = unit(cross(Y, axis));
        const point = (a, r, d) => add(o, add(mul(axis, d),
          add(mul(Y, Math.sin(a) * r), mul(u, Math.cos(a) * r * stretch))));
        const profile = [
          [radius, -depth], [radius, depth * .56], [radius - width * .27, depth],
          [radius - width * .82, depth], [radius - width, depth * .65], [radius - width, -depth],
        ];
        const sections = steps(Math.ceil(24 * (to - from) / tau), t =>
          profile.map(([r, d]) => at(point(from + t * (to - from), r, d))));
        const inks = [alloy, bright, paint, graphite, inset, metal];
        for (let i = 0; i < 6; i++)
          m.grid(sections.map(row => [row[(i + 1) % 6], row[i]]), inks[i]);
        if (to - from < tau) {
          m.face(sections[0], graphite, sub(sections[0][0], sections[1][0]));
          m.face(sections.at(-1), graphite, sub(sections.at(-1)[0], sections.at(-2)[0]));
        }
        return point;
      }

      return { plate, cheek, bolt, cap, foil, facet, stud, rod, line, ram, rim };
    }

    // 01. Low, hollow racing sponson. A stepped rub strip protects the
    // replaceable skeg. Its three oblique drains face the trailing end.
    function sponson({ stud, facet, cheek, line, cap, foil, rod }) {
      for (const z of [-1145, -833]) stud(739, 84, z, 32, orange);
      facet(680, [[92, -1381], [139, -1314], [138, -969], [115, -751],
        [72, -639], [24, -714], [-6, -1015], [-12, -1334]], 84, orange, bright);
      cheek(767, [[103, -1331], [116, -1211], [95, -809], [64, -717],
        [45, -875], [31, -1310]], 5, hull);
      for (const z of [-1277, -1214, -1151]) {
        cheek(713, [[51, z], [94, z + 28], [96, z + 52], [49, z + 24]], 66, alloy, inset);
      }
      // Fit through-pins. The long fairing and the small bosses follow
      // slightly different curves on flared and stretched hulls.
      for (const [z, r] of [[-1052, 24], [-877, 19]]) {
        rod([660, 76, z], [774, 76, z], r * .86, graphite, r * .95, 10);
        cap([772, 76, z], r, copper);
      }
      line([[768, 14, -1322], [768, 23, -1110], [768, 33, -942], [767, 52, -758]], 7, ice);
      foil([[712, 43, -1330, -877, 22], [724, -35, -1341, -1012, 17],
        [738, -88, -1311, -1234, 8]], graphite, metal, true, bright);
    }

    // 02. Split canard with a high turned-up fence and a second, much
    // shorter return. There is a through-slot between the two blades.
    function canard({ stud, foil, facet, cap, rod, line, bolt }) {
      stud(687, 99, 332, 27, cobalt);
      stud(684, 127, 585, 25, cyan);
      foil([[544, 136, 391, 771, 20], [637, 131, 334, 703, 22],
        [698, 119, 296, 569, 18], [737, 101, 238, 423, 12]], cobalt, cyan);
      foil([[575, 61, 305, 503, 13], [687, 56, 253, 465, 14],
        [738, 59, 202, 346, 9]], enamel, metal);
      facet(728, [[140, 202], [159, 243], [121, 409], [61, 417],
        [22, 319], [26, 201]], 13, cyan);
      cap([744, 89, 293], 31, cobalt);
      line([[743, 126, 221], [746, 140, 252], [746, 109, 371]], 6, ice);
      rod([644, 66, 369], [645, 126, 513], 13, metal, 9);
      rod([629, 140, 625], [687, 129, 421], 10, alloy, 18);
      for (const [x, h, z] of [[636, 144, 604], [681, 145, 449]]) {
        rod([x, h - 17, z], [x, h, z], 18, navy);
        bolt([x, h, z], 13, Y);
      }
      line([[716, 79, 308], [705, 94, 363], [685, 134, 426]], 7, cyan);
    }

    // 03. An inverted gull hydrofoil. The span loads an inclined mast and
    // the long diagonal stay carries compression back into a second pin.
    function gull({ stud, cap, foil, ram, rod, line, cheek }) {
      stud(758, 99, -422, 36, gold);
      stud(728, 74, -246, 26, gold);
      foil([[731, 122, -524, -339, 26], [746, 21, -594, -389, 21],
        [757, -96, -668, -474, 19], [758, -147, -672, -538, 16]], gold, bright, true);
      foil([[582, -70, -674, -545, 11], [701, -109, -702, -470, 17],
        [776, -132, -719, -438, 21], [833, -113, -743, -499, 19],
        [868, -38, -767, -619, 12]], cherry, gold, false, enamel);
      cheek(865, [[-58, -756], [7, -801], [31, -743], [-28, -636]], 12, gold);
      cap([753, 94, -422], 29, cherry);
      ram([706, 74, -246], [758, -96, -510], 18, cherry);
      rod([753, 69, -455], [826, -104, -605], 12, metal, 9);
      cheek(753, [[106, -478], [77, -491], [-58, -559], [-67, -524], [19, -425]], 11, hull, copper);
      for (let j = 0; j < 3; j++) {
        const h = 63 - j * 26, z = -473 - j * 11;
        rod([767, h, z], [768, h - 1, z + 36], 6, bright);
      }
      line([[756, 81, -387], [766, 12, -412], [772, -78, -464]], 6, amber);
    }

    // 04. A pair of swept keels, set on different axes. A light wear shoe
    // below the outer keel and a bevel on the inner one share the impacts.
    function keels({ stud, facet, foil, line, cap, cheek }) {
      stud(743, 103, -1304, 31, teal);
      stud(722, 96, -1140, 27, navy);
      foil([[605, 107, -1310, -1102, 20], [597, -54, -1418, -1177, 18],
        [577, -164, -1465, -1337, 12]], navy, teal, true, metal);
      facet(695, [[131, -1442], [145, -1208], [91, -1088], [-32, -1190],
        [-143, -1401], [-159, -1582], [-33, -1531]], 45, teal, metal);
      cheek(742, [[107, -1416], [118, -1254], [80, -1189], [-102, -1394], [-128, -1547]],
        4, navy, graphite);
      line([[744, -142, -1561], [744, -128, -1414], [743, -51, -1250], [741, 31, -1171]], 10, bright);
      line([[746, -87, -1491], [750, -40, -1410], [749, 66, -1271]], 7, mint);
      for (let j = 0; j < 3; j++) {
        const y = 33 - 22 * j, z = -1301 - j * 21;
        cheek(739, [[y, z], [y + 3, z + 48], [y - 11, z + 34], [y - 14, z - 11]], 12, bright);
      }
      cap([748, 90, -1373], 24, teal);
      cap([747, 83, -1225], 19, teal);
    }

    // 05. Two independently pivoted steering tabs with a shared tie rod.
    function tandem({ stud, cap, foil, rod, ram, cheek, line, bolt }) {
      for (const [z, r, reach] of [[-737, 42, 171], [-360, 32, 127]]) {
        stud(768, 91, z, r, scarlet);
        rod([724, 94, z], [749, -41, z - 7], 26, alloy, 18, 10);
        foil([[736, 87, z - reach, z + 56, 19], [753, -41, z - reach - 11, z + 23, 17],
          [775, -r * 3.2, z - reach - 19, z - 109, 11]], scarlet, bright, true, gold);
        cheek(765, [[7, z - 110], [29, z - 65], [-28, z - 72], [-58, z - 126]], 6, enamel);
        line([[752, 67, z - reach], [764, -42, z - reach - 11],
          [785, -r * 3.13, z - reach - 15]], 9, metal);
        rod([767, 46, z - reach + 6], [767, 46, z - 44], 9, graphite);
        bolt([771, 46, z - reach + 20]);
        rod([747, -18, z + 11], [771, -20, z + 10], 18, alloy);
        bolt([771, -20, z + 10], 12);
        cap([769, 91, z], r, alloy);
      }
      rod([769, 70, -737], [769, 70, -360], 10, bright);
      ram([769, 70, -360], [769, 70, -703], 20, graphite);
    }

    // 06. Trim plate on a piano hinge. Three cast ribs stiffen the long
    // span, while a hydraulic jack reacts against the top of the cheek.
    function trimmer({ stud, plate, line, rod, ram, cap, foil }) {
      stud(921, 46, -1191, 23, alloy);
      stud(748, 104, -1104, 33, gold);
      const Q = (x, t, lift = 0) => [x, 47 - t * .43 + lift, -1191 - t];
      plate([Q(610, 0), Q(906, 0), Q(978, 234), Q(937, 363), Q(673, 323), Q(627, 234)],
        [0, 20, 0], navy, metal);
      plate([Q(668, 27, 19), Q(875, 27, 19), Q(944, 267, 19), Q(679, 256, 19)],
        [0, 5, 0], cobalt, alloy);
      for (const x of [683, 781, 879]) {
        rod(Q(x - 31, 0), Q(x + 27, 0), 29, gold, 29, 10);
        rod(Q(x, 6, 24), Q(x + 39, 263, 24), 12, bright, 7);
      }
      rod(Q(897, 0), Q(922, 0), 24, graphite);
      for (const x of [705, 753, 801, 849]) {
        rod(Q(x, 281, 19), Q(x + 6, 319, 19), 13, graphite, 11);
        rod(Q(x, 283, 25), Q(x + 4, 295, 25), 9, bright);
      }
      cap(Q(922, 0), 25, copper);
      cap([748, 103, -1104], 26, gold);
      ram([731, 110, -1107], Q(830, 246, 30), 24, gold);
      foil([[924, -88, -1544, -1388, 14], [934, 6, -1514, -1407, 9]], cobalt, gold, true);
      line([Q(679, 319, 20), Q(932, 355, 20), Q(970, 239, 19)], 9, ice);
    }

    // 07. A double rail along the waist. Cross-drilled standoffs link a
    // tensioned lower cable to the polished chord of the upper channel.
    function rails({ stud, rod, cap, line, plate }) {
      const row = [[-588, 687, 74], [-326, 691, 73], [-32, 707, 81], [232, 693, 97], [507, 663, 117]];
      for (const [z, x, h] of row) {
        stud(x + 18, h, z, 23, metal);
        plate([[x, h + 18, z + 24], [x, h + 17, z - 24], [x, h - 78, z - 47], [x, h - 81, z - 15]],
          [31, 0, 0], orange, graphite);
        cap([x + 31, h, z], 19, orange);
      }
      const top = row.map(([z, x, h]) => [x + 5, h, z]);
      const low = row.map(([z, x, h]) => [x + 18, h - 63, z - 32]);
      line(top, 23, bright);
      line(row.map(([z, x, h]) => [x + 17, h + 18, z]), 7, amber);
      line(low, 17, copper);
      for (const j of [0, 4]) {
        rod(top[j], low[j], 23, carbon);
        rod(add(low[j], [0, 0, -23]), add(low[j], [0, 0, 27]), 24, alloy);
      }
    }

    // 08. T-foil with a broad foot, a slotted centre column and a swept
    // reversing lip. The arch leaves a visible gap above the control plane.
    function foilBox({ stud, foil, facet, cap, rod, ram, line }) {
      stud(762, 73, -710, 31, cyan);
      stud(769, 102, -514, 26, alloy);
      facet(709, [[121, -731], [129, -537], [83, -494], [48, -525],
        [30, -733]], 66, cyan, bright);
      for (const [z, dz] of [[-691, -73], [-549, 35]]) {
        foil([[749, 80, z - 51, z + 44, 21], [754, -32, z - 45 + dz * .5, z + 29 + dz * .5, 21],
          [765, -156, z - 36 + dz, z + 19 + dz, 13]], graphite, cyan, true, bright);
        cap([778, z < -600 ? 73 : 92, z], 23, navy);
      }
      foil([[566, -112, -872, -534, 13], [747, -144, -825, -431, 21],
        [847, -138, -798, -490, 17], [891, -97, -777, -606, 13]], cyan, bright, false, navy);
      foil([[604, -77, -874, -786, 8], [774, -91, -844, -781, 11],
        [878, -67, -810, -719, 9]], bright, navy);
      rod([621, -88, -806], [622, -122, -789], 13, alloy);
      rod([852, -67, -749], [852, -128, -742], 11, metal);
      ram([786, 79, -679], [761, -100, -507], 16, gold);
      line([[773, 51, -694], [777, -17, -729], [780, -124, -767]], 7, ice);
    }

    // 09. Balanced rudder. A cylindrical post ahead of the blade turns in
    // two split bearings. The after edge carries a narrower flap.
    function sideRudder({ stud, facet, cap, rod, line, cheek, ram }) {
      stud(788, 104, -1171, 31, cobalt);
      stud(744, 111, -1361, 29, cobalt);
      rod([766, -129, -1171], [766, 154, -1171], 21, bright, 21, 12);
      for (const h of [61, -91])
        rod([766, h - 19, -1171], [766, h + 19, -1171], 34, navy, 34, 12);
      facet(742, [[85, -1395], [86, -1126], [69, -1101], [-146, -1146],
        [-156, -1338], [-127, -1377]], 37, cobalt);
      cheek(782, [[62, -1382], [63, -1249], [-120, -1309], [-125, -1352]], 4, enamel, navy);
      facet(739, [[68, -1485], [85, -1403], [-139, -1392], [-150, -1448]], 44, navy);
      for (const h of [56, -102]) {
        rod([765, h, -1427], [765, h, -1346], 15, bright);
        cap([789, h, -1415], 17, gold);
      }
      line([[787, 57, -1469], [787, -51, -1458], [787, -131, -1439]], 8, p.blue);
      ram([732, 109, -1358], [794, 125, -1172], 17, copper);
      for (const z of [-1344, -1317, -1290])
        rod([789, 21, z], [790, -48, z - 6], 7, graphite, 5);
      cap([789, 107, -1171], 28, copper);
    }

    // 10. Progressive slalom blade. Eight radial sections shrink toward
    // the upturned tip, with a second elastic bow running below the shoe.
    function slalom({ stud, foil, line, cap, rod }) {
      stud(676, 111, 661, 23, violet);
      stud(669, 134, 826, 21, alloy);
      const curve = t => [656 + t * 57, 141 - t * 98,
        579 - 235 * Math.sin(t * 1.48), 891 - t * t * 444, 19 - t * 9];
      foil(steps(8, curve), violet, bright, true, pink);
      line(steps(8, t => {
        const [x, h, a, b, r] = curve(t);
        return [x + r * .79, h, a * .67 + b * .33];
      }), 7, pink);
      line([[663, 127, 817], [694, 64, 793], [705, 45, 723],
        [718, 36, 538], [713, 45, 409]], 11, metal);
      rod([683, 71, 560], [716, 36, 588], 9, cobalt, 17);
      for (let j = 0; j < 3; j++) {
        const z = 551 + 39 * j;
        rod([695, 104, z], [717, 60, z - 74], 7, metal, 11);
        rod([710, 72, z - 49], [711, 65, z - 58], 11, violet);
      }
      cap([680, 125, 693], 19, pink);
      cap([673, 132, 811], 18, violet);
    }

    // 11. Removable toothed cartridge. Rake grows progressively steeper
    // down the set, each tooth held in a separate solid metal socket.
    function comb({ stud, rod, foil, cheek, line, bolt }) {
      for (const z of [-785, -389]) stud(740, 78, z, 28, lemon);
      cheek(689, [[47, -881], [119, -850], [105, -264], [49, -236]], 66, hull);
      line([[755, 97, -849], [755, 91, -493], [755, 86, -277]], 8, lemon);
      for (let i = 0; i < 6; i++) {
        const z = -791 + i * 95;
        const y = -132 + i * 16;
        const sweep = 96 - 9 * i;
        foil([[727, 66, z - 39, z + 42, 18], [748, 0, z - 34 - sweep * .45, z + 29 - sweep * .41, 15],
          [773, y, z - sweep - 29, z - sweep + 13, 8]], i % 2 ? graphite : lemon, bright, true);
        rod([716, 61, z], [758, 61, z], 30, metal, 23, 8);
        bolt([760, 61, z], 12);
        rod([755, 11, z - 21], [767, y * .72, z - sweep * .88], 8, i % 2 ? copper : hull, 5);
      }
    }

    // 12. Fore-and-aft lifting planes. The first is a flat canard, the
    // rear is a deep V with winglets. Both use a triangular tubular frame.
    function tandemFoil({ stud, cap, foil, rod, line, facet, ram }) {
      for (const [z, y, tip, reach] of [[-1176, -104, 917, 287], [-555, -42, 868, 214]]) {
        const a = [738, 104, z], b = [724, 64, z - 118];
        stud(...a, 29, copper);
        stud(...b, 24, alloy);
        const c = [tip - 83, y, z - 122];
        rod(a, c, 18, copper, 11);
        rod(b, c, 16, bright, 13);
        rod(a, [680, y, z - 79], 14, alloy);
        foil([[613, y + 23, z - 182, z + 64, 11], [699, y, z - 194, z + 46, 15],
          [tip - 81, y - 2, z - reach + 53, z - 15, 17], [tip, y + 44, z - reach, z - 127, 9]],
          z < -700 ? teal : copper, bright);
        facet(tip - 22, [[y + 32, z - reach + 5], [y + 95, z - reach - 27],
          [y + 112, z - reach + 4], [y + 42, z - 152]], 18, navy);
        ram([717, 66, z - 114], [tip - 42, y + 25, z - reach + 40], 18, z < -700 ? teal : copper);
        rod([tip - 99, y, z - 112], [tip - 51, y, z - 112], 20, graphite);
        cap([tip - 51, y, z - 112], 18, gold);
        cap(a, 24, teal);
        cap(b, 18, copper);
        line([[tip, y + 37, z - reach + 5], [tip - 81, y, z - reach + 56], [699, y, z - 192]], 7, mint);
      }
    }

    // 13. A four-bar linkage synchronises two hinged paddles. The red
    // drive crank and exposed short connecting rod sit outside both fins.
    function active({ stud, cap, ram, rod, facet, line, bolt }) {
      const o = [731, 78, -392], a = [769, -64, -562], b = [785, -82, -223];
      stud(...o, 45, scarlet);
      stud(727, 81, -712, 26, gold);
      for (const [x, h, z] of [a, b]) {
        const q = [x - 37, 97, z + 49];
        stud(...q, 32, graphite);
        facet(x - 53, [[114, z + 29], [91, z + 88], [-54, z + 56],
          [-127, z - 23], [-139, z - 92], [-71, z - 84]], 38, scarlet);
        line([[x - 10, 87, z + 50], [x - 11, -32, z + 29], [x - 10, -117, z - 54]], 8, amber);
        rod(q, [x, 97, z + 49], 30, gold, 21);
        cap([x, 97, z + 49], 23, alloy);
        rod([x - 31, h, z], [802, h, z], 19, alloy);
        bolt([804, h, z], 12);
      }
      rod([797, a[1], a[2]], [797, b[1], b[2]], 13, bright);
      rod(o, [790, 78, -392], 37, carbon);
      rod([781, 78, -392], [794, -72, -436], 17, gold, 21);
      ram([722, 86, -711], [793, -71, -435], 21, orange);
      cap([792, 78, -392], 30, scarlet);
      cap([799, -71, -435], 22, gold);
    }

    // 14. A retractable daggerboard in a chamfered cassette. A matching
    // short forward heel guides the board in its open stop.
    function dagger({ stud, facet, cheek, line, cap, bolt, rod, ram }) {
      stud(722, 92, -279, 33, gold);
      stud(722, 79, -145, 24, graphite);
      facet(681, [[139, -350], [137, -166], [95, -97], [7, -127], [1, -327]],
        75, navy, bright);
      cheek(757, [[108, -319], [107, -191], [64, -156], [28, -206], [28, -327]], 6, inset);
      facet(719, [[66, -299], [72, -193], [-131, -319], [-184, -428], [-133, -429]], 46, gold);
      line([[768, 45, -277], [769, -53, -329], [769, -158, -407]], 7, bright);
      cheek(769, [[78, -267], [75, -211], [-29, -295], [-51, -337]], 4, navy, copper);
      rod([730, 13, -172], [724, -53, -201], 18, metal, 13);
      ram([700, 68, -280], [758, -127, -401], 16, graphite);
      line([[726, 33, -187], [741, 4, -146], [762, 0, -160], [766, 32, -223]], 8, copper);
      rod([722, -49, -199], [742, -49, -199], 19, graphite);
      bolt([743, -49, -199], 11);
      cap([775, 62, -238], 26, copper);
      for (const z of [-323, -174]) bolt([759, 118, z], 10);
    }

    // 15. Hollow elliptical box rudder. Four spokes stay clear of the
    // rounded bow and trail of the central, independently pitched vane.
    function halo({ stud, rim, cap, foil, rod, line, ram }) {
      const center = [773, -6, -676];
      stud(752, 98, -553, 32, violet);
      stud(747, 83, -824, 31, navy);
      const arc = rim(center, 151, 28, 29, violet, X, 0, tau, 1.34);
      line(steps(15, t => arc(.19 + 3.64 * t, 134, 27)), 6, ice);
      for (const a of [.89, 2.26, 4.12, 5.34]) {
        rod(arc(a, 12, 0), arc(a, 135, 0), 16, bright, 10);
        cap(arc(a, 136, 28), 14, copper);
      }
      foil([[665, 8, -736, -609, 12], [743, -3, -773, -584, 20],
        [852, -13, -743, -629, 12]], cyan, violet, false, gold);
      rod([737, -6, -676], [837, -6, -676], 33, graphite);
      cap([840, -6, -676], 31, violet);
      ram([710, 80, -824], [738, -5, -674], 17, violet);
    }

    // 16. A long streamlined chine probe with a raked cutting edge.
    // The aft shoe and nose cone sit clear of the float's rising stem.
    function needle({ stud, rod, line, cap, foil, facet }) {
      stud(635, 122, 712, 24, navy);
      stud(624, 117, 855, 18, metal);
      rod([639, 113, 639], [638, 126, 967], 38, navy, 30, 12);
      rod([638, 126, 967], [552, 152, 1233], 30, orange, 6, 12);
      for (const z of [684, 747, 945]) {
        const h = 113 + (z - 639) * .039;
        rod([638, h, z], [638, h + 1, z + 23], z === 945 ? 33 : 39, bright);
      }
      foil([[602, 103, 596, 992, 24], [668, 91, 522, 885, 18],
        [702, 66, 446, 649, 11]], orange, bright, false, navy);
      facet(687, [[117, 458], [116, 519], [74, 665], [43, 629], [27, 429]], 16, navy);
      foil([[650, 129, 652, 933, 19], [664, 175, 624, 791, 13],
        [662, 186, 569, 648, 8]], navy, bright, true, orange);
      line([[675, 162, 654], [675, 159, 736], [662, 141, 869]], 7, amber);
      cap([707, 76, 528], 22, orange);
      line([[701, 52, 460], [697, 75, 621], [666, 116, 821], [664, 131, 943]], 7, amber);
    }

    // 17. A gimballed duct steers water through a pair of opposed inner
    // vanes. Twin pins support the sleeve within the larger trunnion hoop.
    function gimbal({ stud, cap, rim, foil, rod, line, ram }) {
      stud(783, 94, -1322, 35, cobalt);
      stud(738, 44, -1178, 24, alloy);
      const pivot = [816, -4, -1317];
      const arc = rim(pivot, 149, 26, 25, cobalt, Z, -.44, 3.55);
      line(steps(12, t => arc(-.26 + 3.56 * t, 135, 26)), 6, mint);
      for (const z of [-1406, -1226]) rim([816, -4, z], 118, 15, 22, cyan, Z);
      for (const [d, h] of [[-97, -39], [97, 39], [-62, 86], [61, -86]]) {
        rod([816 + d, h - 4, -1400], [816 + d, h - 4, -1231], 13, metal, 16);
      }
      for (const x of [786, 846]) {
        foil([[x, 98, -1413, -1232, 11], [x + 6, -4, -1418, -1223, 16],
          [x, -106, -1413, -1232, 10]], gold, bright, true);
      }
      rod([665, -4, -1317], [969, -4, -1317], 18, alloy);
      for (const a of [.28, 1.28, 1.86, 2.86]) {
        rod(arc(a, 128, -21), arc(a, 104, -89), 13, navy);
        rod(arc(a, 128, 21), arc(a, 104, 89), 13, bright);
        cap(arc(a, 136, 24), 14, cyan, Z);
      }
      cap([971, -4, -1317], 30, gold);
      ram([724, 43, -1178], [691, -1, -1317], 15, copper);
    }

    // 18. Three articulated shoes spread load across the wet chine. Their
    // polished contact pads and ball joints can be replaced individually.
    function gecko({ stud, plate, rod, cap, line, bolt }) {
      stud(687, 104, 189, 30, pear);
      stud(676, 81, -62, 24, graphite);
      rod([671, 107, -91], [676, 97, 276], 30, pear, 23, 10);
      for (const [z, reach, h] of [[-49, -132, 22], [83, -51, 35], [206, 53, 49]]) {
        const a = [683, 102, z], b = [724, h, z + reach];
        rod(a, b, 22, alloy, 14);
        rod(mix(a, b, .34), mix(a, b, .58), 25, navy, 21);
        rod(mix(a, b, .57), mix(a, b, .65), 23, bright, 20);
        cap([701, 102, z], 24, pear);
        const foot = (x, dz, lift = 0) => add(b, [x, lift, dz]);
        plate([foot(-36, -21), foot(-20, -64), foot(12, -63),
          foot(33, -18), foot(17, 47), foot(-22, 38)], [0, -22, 0], bright, graphite);
        line([foot(10, -59), foot(25, -19), foot(15, 41)], 8, lemon);
        rod(foot(0, 0, -3), foot(0, 0, 18), 21, hull);
        bolt(foot(10, 0, 17), 11, Y);
      }
    }

    // 19. A continuous corrugated fin. A polished return follows its lower
    // edge, leaving two arches open between the three elastic rubber stops.
    function ripple({ stud, foil, line, cap, rod }) {
      const row = t => [697 + 19 * t, 82 + 43 * Math.cos(5 * Math.PI * t), t * 675 - 122];
      const band = steps(25, row);
      const outline = (v, i) => band.map(([x, h, z]) => [x + v, h + i, z]);
      for (const t of [0, .4, .8]) {
        const [x, h, z] = row(t);
        stud(x + 9, h, z, 21, teal);
        cap([x + 24, h, z], 21, teal);
      }
      line(band, 27, cobalt);
      line(outline(24, 6), 8, mint);
      line(outline(12, -19), 10, teal);
      for (const t of [.2, .6, 1]) {
        const [x, h, z] = row(t);
        rod([x - 34, h, z], [x + 24, h, z], 31, graphite, 27, 10);
        cap([x + 23, h, z], 20, cyan);
      }
      foil([[592, 119, -143, 669, 18], [648, 124, -119, 608, 13],
        [704, 125, -136, 496, 9]], teal, bright);
    }

    // 20. A short torque tube carries a sprung offset rudder. A helical
    // torsion spring loops over the stem and hooks into the trailing arm.
    function torsion({ stud, facet, cap, rod, line, ram, foil }) {
      stud(833, 74, -769, 36, scarlet);
      stud(709, 87, -582, 32, graphite);
      rod([694, 74, -769], [819, 74, -769], 39, carbon, 39, 12);
      const coil = steps(46, t => [702 + t * 110, 74 - Math.cos(t * tau * 3.65) * 55,
        -769 + Math.sin(t * tau * 3.65) * 55]);
      line([[693, 52, -811], [699, 29, -795], ...coil], 10, orange);
      rod(coil.at(-1), [820, 32, -879], 10, orange);
      facet(799, [[123, -784], [108, -719], [59, -716],
        [-73, -877], [-51, -919], [16, -906]], 37, graphite);
      line([[843, 73, -733], [838, 22, -771], [838, -42, -862]], 7, amber);
      cap([839, 74, -769], 44, scarlet);
      cap([839, -26, -876], 24, gold);
      foil([[794, -24, -914, -812, 20], [794, -77, -938, -723, 19],
        [804, -127, -936, -659, 12], [809, -150, -888, -775, 8]], scarlet, bright, true);
      line([[820, -68, -835], [822, -85, -792], [817, -118, -724]], 7, gold);
      ram([710, 89, -587], [805, 20, -860], 22, scarlet);
    }

    // 21. A broad manta planform with an upswept outer tip and two
    // separate wing fences. A short pilot fin projects below the elbow.
    function stingray({ stud, cap, foil, line, rod, facet }) {
      stud(715, 78, -1102, 28, navy);
      stud(686, 115, -1357, 26, gold);
      foil([[553, 98, -1454, -1088, 24], [685, 71, -1514, -999, 30],
        [841, 12, -1508, -1081, 25], [958, 19, -1527, -1231, 18],
        [1025, 76, -1516, -1385, 13]], navy, cyan, false, gold);
      foil([[659, 68, -1425, -1278, 20], [695, -52, -1488, -1321, 16],
        [743, -133, -1516, -1447, 11]], gold, bright, true);
      for (const [x, h, z] of [[850, 14, -1401], [965, 25, -1448]]) {
        facet(x, [[h, z - 97], [h + 72, z - 103], [h + 92, z - 73],
          [h + 51, z + 24], [h, z + 86]], 17, cyan);
        cap([x + 22, h + 45, z - 51], 16, gold);
      }
      line([[693, 86, -1509], [843, 16, -1508], [954, 30, -1528], [1027, 82, -1516]], 9, ice);
      rod([690, 106, -1355], [891, 31, -1320], 18, metal, 9);
      for (const [x, h, z] of [[731, 77, -1291], [778, 59, -1282], [822, 45, -1271]]) {
        rod([x, h - 15, z - 37], [x, h, z + 93], 14, graphite, 8);
        rod([x, h + 1, z], [x, h + 5, z + 58], 6, cyan, 4);
      }
      cap([898, 32, -1323], 24, gold, Y);
      rod([711, 84, -1113], [787, 36, -1132], 17, gold, 9);
    }

    // 22. Split paddle with an open central passage. The through-axle
    // supports the upper forks, the bottom pins sit in a second bridge.
    function rudder({ stud, facet, cap, rod, line, ram, cheek }) {
      stud(744, 111, -413, 33, gold);
      stud(737, 99, -647, 27, alloy);
      for (const [z, dir, paint] of [[-631, -1, cherry], [-385, 1, enamel]]) {
        const s = d => z + d * dir;
        facet(717, [[123, s(-47)], [133, s(48)], [87, s(83)], [-65, s(94)],
          [-142, s(37)], [-137, s(-59)], [-85, s(-89)]], 50, paint);
        cheek(769, [[64, s(-31)], [72, s(35)], [-51, s(60)], [-104, s(22)],
          [-94, s(-36)]], 5, navy);
        line([[777, 51, s(13)], [778, -22, s(25)], [777, -72, s(14)]], 9, amber);
        rod([730, 101, z], [803, 101, z], 35, carbon, 24);
        cap([804, 101, z], 23, gold);
        cap([772, -105, z], 18, gold);
      }
      rod([747, -104, -620], [747, -104, -395], 21, gold, 15);
      ram([793, 101, -628], [793, 101, -389], 27, cherry);
      line([[742, 52, -606], [737, 83, -540], [737, 83, -485], [742, 52, -377]], 10, bright);
    }

    // 23. Axial screw stabiliser. A pair of continuous twisted flights
    // leads disturbed water past the two bearings without closing the slot.
    function spiral({ stud, cap, foil, rod, line, rim, plate }) {
      for (const z of [-847, -291]) {
        stud(789, 87, z, 32, teal);
        foil([[763, 107, z - 58, z + 61, 21], [771, -38, z - 31, z + 33, 17]],
          teal, bright, true);
        rim([769, -17, z], 61, 18, 19, bright, Z);
        cap([790, 87, z], 29, copper);
      }
      rod([769, -17, -897], [769, -17, -234], 39, graphite, 39, 12);
      for (const z of [-852, -297]) rod([769, -17, z - 17], [769, -17, z + 28], 48, copper);
      for (const sign of [-1, 1]) {
        const path = (t, r, dz = 0) => {
          const a = 1.53 * tau * t;
          return [769 + r * Math.cos(a) * sign, -17 + r * Math.sin(a) * sign, -799 + t * 460 + dz];
        };
        const edge = steps(24, t => path(t, 103));
        for (let j = 0; j < 24; j++) {
          const a = j / 24, b = (j + 1) / 24;
          plate([path(a, 32), edge[j], edge[j + 1], path(b, 32)], [0, 0, 12],
            sign === 1 ? teal : copper, metal);
        }
        line(edge, 7, sign === 1 ? mint : amber);
      }
    }

    // 24. A high-aspect surface-piercing foil. Its scissor struts pivot
    // around one pin. The curved tip fence curls back inboard.
    function glider({ stud, cap, line, foil, rod, ram, facet }) {
      stud(723, 116, -1211, 30, violet);
      stud(716, 79, -1388, 24, alloy);
      foil([[578, -39, -1367, -1140, 14], [736, -93, -1417, -1154, 20],
        [927, -110, -1491, -1289, 17], [1036, -78, -1531, -1386, 12]],
        violet, bright, false, gold);
      facet(1011, [[-69, -1528], [46, -1579], [104, -1537], [113, -1465],
        [-13, -1382], [-86, -1401]], 27, gold);
      line([[1038, -56, -1514], [1041, 46, -1553], [1040, 87, -1512]], 9, ice);
      rod([692, 117, -1211], [949, -104, -1421], 24, graphite, 16);
      rod([699, 76, -1388], [901, -100, -1289], 16, bright, 13);
      rod([750, -84, -1364], [792, 33, -1290], 14, alloy);
      rod([869, -108, -1366], [934, -89, -1424], 18, graphite, 21);
      cap([932, -76, -1424], 28, gold, Y);
      line([[613, -36, -1334], [733, -75, -1377], [908, -96, -1451], [1024, -65, -1497]], 7, gold);
      rod([717, 101, -1234], [750, 63, -1264], 27, gold, 25);
      ram([706, 117, -1203], [763, -83, -1353], 18, gold);
      cap([824, 12, -1314], 27, violet);
      cap([722, 118, -1211], 23, gold);
      cap([1039, -42, -1440], 20, violet);
    }

    // 25. Serrated dorsal profile. Three continuous swept sections are
    // deeply slotted and their edges meet at a common low trailing spine.
    function sailfish({ stud, cap, foil, cheek, line, rod, ram }) {
      stud(754, 102, -238, 29, navy);
      stud(740, 78, -504, 24, alloy);
      rod([739, -83, -867], [744, -12, -203], 25, navy, 37, 10);
      rod([741, -85, -859], [743, -96, -937], 25, copper, 4, 9);
      for (let i = 0; i < 3; i++) {
        const z = -829 + 192 * i, h = 24 + i * 58;
        const x = 732 + i * 6;
        foil([[x, -72 + i * 19, z + 2, z + 238, 18],
          [x, h * .53, z + 80, z + 239, 21],
          [x, h, z + 196, z + 251, 11]], i === 1 ? copper : navy, bright, true, gold);
        line([[x + 12, -55 + i * 19, z + 46], [x + 17, h * .49, z + 122],
          [x + 9, h - 4, z + 210]], 8, i === 1 ? amber : ice);
      }
      cheek(724, [[29, -304], [12, -179], [-112, -291], [-146, -499],
        [-78, -691]], 30, copper, metal);
      line([[754, -77, -687], [757, -138, -502], [755, -108, -298]], 8, bright);
      for (const [x, z] of [[746, -329], [741, -503], [740, -692]]) {
        const h = -13 + (z + 212) * .104;
        rod([x, h, z - 11], [x, h + 1, z + 14], 35, alloy);
        rod([x, h, z - 7], [x, h, z + 1], 37, gold);
      }
      ram([732, 78, -501], [772, 3, -300], 17, alloy);
      cap([755, 103, -238], 25, gold);
      cap([767, -22, -398], 23, gold);
    }

    // 26. An exposed quadrant and a long pointer on the guide shoe. Teeth
    // on the return arc indicate the travel of the short control horn.
    function compass({ stud, cap, rim, rod, facet, line, ram }) {
      const o = [718, 26, 355];
      stud(704, 82, 205, 24, orange);
      stud(697, 116, 491, 26, gold);
      const arc = rim(o, 125, 22, 24, gold, X, .047, 3.126, 1.58);
      line(steps(16, t => arc(.12 + 2.91 * t, 122, 13)), 6, amber);
      for (let i = 0; i < 9; i++) {
        const a = .35 + i * .29;
        rod(arc(a, 111, 21), arc(a, i % 2 ? 92 : 79, 21), 6, bright, 5, 6);
      }
      rod(arc(.061, 117, -9), arc(3.08, 117, -9), 12, graphite);
      rod(o, [674, 81, 205], 13, metal);
      rod(o, [682, 115, 491], 12, bright);
      facet(727, [[11, 312], [41, 297], [128, 478], [77, 449]], 18, scarlet);
      cap([748, 31, 355], 23, gold);
      ram([688, 85, 206], [710, 28, 355], 17, copper);
      facet(656, [[129, 480], [141, 533], [84, 652], [57, 547]], 23, orange);
    }

    // 27. Vertical rotor between two slotted bearing plates. The pitched
    // blades span the whole open cage and expose the central drive shaft.
    function typhoon({ stud, cap, plate, line, rod, rim, foil, bolt }) {
      const P = (h, angle, r) => [799 + r * Math.sin(angle), h, -1271 + r * Math.cos(angle)];
      for (const z of [-1370, -1176]) {
        stud(799, 92, z, 28, cyan);
        cap([811, 92, z], 25, navy);
      }
      for (const h of [-141, 98]) {
        const deck = steps(15, t => P(h, t * tau * 15 / 16, 140));
        plate(deck, [0, 21, 0], navy, metal);
        rod(P(h, 0, 0), P(h + 24, 0, 0), 54, alloy, 49, 12);
        line(steps(12, t => P(h + 15, t * Math.PI, 139)), 8, cyan);
      }
      for (const a of [.2, 1.38, 2.56]) {
        rod(P(-126, a, 128), P(104, a, 128), 9, metal);
        bolt(P(119, a, 111), 13, Y);
        rod(P(121, a, 37), P(121, a, 95), 7, metal, 12);
      }
      rod(P(-150, 0, 0), P(145, 0, 0), 22, gold, 32, 12);
      cap(P(145, 0, 0), 36, gold, Y);
      for (let i = 0; i < 5; i++) {
        const a = i * tau / 5;
        const blade = t => P(-122 + 226 * t, a + .66 * t, 99);
        const outer = steps(4, blade);
        for (let j = 1; j < outer.length; j++) {
          const A = outer[j - 1], B = outer[j];
          const inboard = v => mix(v, P(v[1], 0, 0), .66);
          const tangent = [13 * Math.cos(a), 0, -13 * Math.sin(a)];
          plate([A, B, inboard(B), inboard(A)], tangent, i % 2 ? cyan : bright, alloy);
        }
        line(outer, 9, i % 2 ? ice : navy);
      }
      rim([801, 89, -1117], 38, 13, 16, cyan, Z);
      foil([[619, 58, -1366, -1194, 23], [656, -67, -1373, -1211, 21],
        [699, -142, -1350, -1234, 21]], navy, bright, true);
    }

    // 28. A compound wing. Three overlapping feathers on a raked carrier
    // share a hydraulic sweep lever, with each feather finished by a
    // separate winglet and a polished contact line on the exposed edge.
    function peregrine({ stud, rod, facet, foil, line, cap, ram, cheek }) {
      stud(764, 85, -341, 39, gold);
      stud(747, 91, -715, 33, cherry);
      facet(691, [[132, -743], [139, -358], [98, -239], [52, -282],
        [23, -492], [48, -749]], 72, navy, bright);
      for (let i = 0; i < 3; i++) {
        const z = -731 + i * 178;
        const tip = 929 - i * 48, h = -40 - 46 * i;
        const paint = [gold, cherry, enamel][i];
        foil([[715, 76, z - 94, z + 135, 21], [754, 33, z - 123, z + 89, 18],
          [tip - 57, h, z - 186, z - 42, 15], [tip, h + 18, z - 213, z - 130, 9]],
          paint, bright, false, cherry);
        cheek(tip - 12, [[h + 9, z - 207], [h + 91, z - 225], [h + 99, z - 189],
          [h + 21, z - 124]], 17, navy, paint);
        const hinge = [774, 19 - i * 19, z - 81];
        rod([749, 50, z - 67], hinge, 14, graphite, 12);
        rod(hinge, [tip - 15, h + 22, z - 166], 11, metal, 7);
        cap(hinge, 17, gold, Y);
        cap([tip + 8, h + 51, z - 185], 16, gold);
        line([[739, 56, z - 111], [755, 34, z - 125], [tip - 56, h + 2, z - 183],
          [tip - 3, h + 22, z - 209]], 7, i === 1 ? amber : ice);
      }
      ram([736, 106, -329], [905, 4, -809], 24, cherry);
      rod([723, 93, -713], [908, -29, -879], 21, bright, 13);
      cap([766, 93, -711], 33, gold);
      cap([775, 86, -339], 34, gold);
      line([[755, 97, -713], [784, 111, -630], [782, 115, -476], [760, 92, -344]], 12, gold);
    }

    // 29. A box foil opens out from two pivots. A swept strut joins
    // the tips and carries the actuator, clear of the lower blade.
    function orca({ stud, foil, facet, cap, ram, line, rod }) {
      for (const z of [-655, -285]) stud(723, 78, z, 32, teal);
      facet(676, [[105, -727], [127, -606], [115, -258], [44, -181],
        [11, -399], [22, -713]], 53, graphite, alloy);
      foil([[704, 82, -685, -253, 25], [809, 99, -728, -391, 23],
        [913, 77, -828, -581, 17]], teal, bright, false, gold);
      foil([[672, 26, -639, -261, 19], [748, -84, -735, -399, 19],
        [845, -125, -848, -578, 16], [913, -83, -850, -662, 11]], graphite, teal);
      facet(901, [[82, -823], [95, -718], [73, -595], [-89, -681],
        [-111, -805], [-62, -866]], 22, teal, bright);
      line([[928, 53, -644], [928, -56, -707], [928, -76, -789]], 8, mint);
      ram([731, 68, -279], [906, -55, -729], 23, copper);
      rod([723, 59, -651], [906, -54, -763], 12, alloy);
      for (const z of [-651, -284]) cap([735, 75, z], 29, gold);
      cap([924, 12, -755], 36, gold);
    }

    const designs = [
      null, sponson, canard, gull, keels, tandem, trimmer, rails, foilBox, sideRudder,
      slalom, comb, tandemFoil, active, dagger, halo, needle, gimbal, gecko, ripple,
      torsion, stingray, rudder, spiral, glider, sailfish, compass, typhoon, peregrine, orca,
    ];
    const right = mirror((m, mount, level) => designs[level](fixture(m, mount, level, true)));
    return (m, mount, level) => {
      // The pressure surfaces stay balanced even when the linkages differ.
      designs[level](fixture(m, mount, level, false));
      right(m, mount, level);
    };
  };

  // Close-ups follow the near working face. The side alternates so the
  // leading edge, control linkage or open duct is visible in each view.
  (race.partViews ??= {}).handling = [
    null,
    [-1.813, 1.72, 1.09, 0.645, -1.06, 0.435, -0.81],
    [1.972, 1.58, 1.501, 0.712, 0.47, 0.286, 0.765],
    [-1.102, 1.65, 1.178, 0.635, -0.528, 0.355, -0.882],
    [1.846, 1.74, 0.927, 0.604, -1.407, 0.318, 0.758],
    [-1.431, 1.71, 0.952, 0.639, -0.664, 0.339, -0.856],
    [2.478, 1.72, 1.376, 0.604, -1.4, 0.403, 0.864],
    [-2.176, 1.94, 1.536, 0.667, -0.101, 0.425, -0.786],
    [1.865, 1.55, 1.043, 0.612, -0.654, 0.334, 0.866],
    [-1.942, 1.56, 1.004, 0.62, -1.375, 0.339, -0.837],
    [1.459, 1.54, 1.665, 0.752, 0.621, 0.284, 0.76],
    [-1.691, 1.61, 0.962, 0.621, -0.573, 0.361, -0.874],
    [2.019, 1.89, 1.507, 0.618, -1.068, 0.431, 0.871],
    [1.71, 1.57, 1.014, 0.637, -0.418, 0.322, 0.882],
    [-1.239, 1.58, 1.021, 0.625, -0.27, 0.297, -0.876],
    [1.249, 1.65, 1.294, 0.636, -0.701, 0.314, 0.886],
    [-0.846, 1.86, 1.544, 0.744, 0.877, 0.396, -0.673],
    [-2.61, 1.72, 1.121, 0.627, -1.39, 0.319, -0.83],
    [1.697, 1.61, 1.227, 0.7, 0.053, 0.284, 0.816],
    [-1.968, 1.72, 1.665, 0.705, 0.231, 0.338, -0.783],
    [1.261, 1.52, 0.951, 0.625, -0.76, 0.294, 0.891],
    [-2.109, 1.763, 1.583, 0.66, -1.393, 0.34, -0.868],
    [1.728, 1.51, 1.023, 0.638, -0.486, 0.318, 0.878],
    [-1.953, 1.64, 1.156, 0.65, -0.574, 0.352, -0.912],
    [1.279, 1.723, 1.191, 0.625, -1.493, 0.366, 0.866],
    [-1.342, 1.749, 0.963, 0.629, -0.582, 0.356, -0.873],
    [1.041, 1.51, 1.596, 0.712, 0.391, 0.284, 0.784],
    [-2.072, 1.69, 1.155, 0.625, -1.39, 0.322, -0.898],
    [1.025, 1.807, 1.409, 0.652, -0.617, 0.361, 0.936],
    [-1.987, 1.69, 1.282, .672, -.548, .356, -.836],
  ];
})();
