(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, add, mul, mix, unit, cross } = tools;
  const tau = 2 * Math.PI;
  const sides = [-1, 1];
  const out = [0, 0, 1], up = [0, 1, 0], bow = [1, 0, 0];
  const arc = (n, fn) => Array.from({length: n + 1}, (_, i) => fn(i / n));
  const ring = (n, fn) => Array.from({length: n}, (_, i) => fn(tau * i / n, i));
  const polar = (a, r, d = 0) => [r * Math.cos(a), r * Math.sin(a), d];
  const radial = (a, r, t, d) => add(polar(a, r, d), polar(a + Math.PI / 2, t));

  tools.coolingParts = ({
    turned, hose, bolt, pair, mirror, impeller, alloy, gold, copper, ice, cobalt, cyan,
    pink, violet, teal, amber, mint, orange,
  }) => {
    const { hull, trim, carbon, rubber, graphite, inset, bright, metal, enamel } = p;
    const steelBlue = [0.12, 0.32, 0.46, 4], brine = [0.016, 0.49, 0.63, 2];

    // Shop drawings use millimetres. Read a point along the ski, up and
    // outboard from the centre of its exchanger. The saddle is cut to fit
    // the local rail on each mould. The outboard spacers clear the floats,
    // foil tips, induction pipes and the deeply flared sides of later hulls.
    function fixture(m, mount, id, [z, y, depth], bank) {
      const aft = z < -400, fore = z > 450;
      const large = (id >= 21 && id <= 23) || id >= 38;
      const foil = (id >= 9 && id <= 11) || id === 30 || id === 31;
      const beam = mount.rail[4][1] * 1000;
      let shim = 0;
      if (aft) shim = [27, 31, 32, 36].includes(id) ? 169 : 110;
      else if (fore) {
        if (foil) shim = 180;
        else if (large || id === 37) shim = 160;
        else if (id === 32 || id === 14) shim = 129;
        else if (id >= 3) shim = 58;
      } else if ((id >= 12 && id <= 17) || id === 27) shim = id === 27 ? 134 : 82;

      // A trimaran carries a compact rear core beyond each outer float
      // to keep its cooling circuit separate from the folded steering foil.
      const outrigger = large && aft, scale = outrigger ? 0.83 : 1;
      const x = outrigger ? [1277, 1297, 1251][id % 3] : beam + depth + shim;
      if (outrigger) {
        z += 79;
        y += 14;
      }
      const mm = scale / 1000;
      const at = ([s, h, d = 0]) => [x * 0.001 + d * mm, y * 0.001 + h * mm, z * 0.001 + s * mm];
      const axis = ([s, h, d = 0]) => unit([d, h, s]);
      const rod = (a, b, r, paint, n = 8, end = r) => m.tube(at(a), at(b), r * mm, paint, n, end * mm);
      const pipe = (path, r, paint, n = 7) => hose(m, path.map(at), r * mm, paint, n);
      const stud = (point, r = 9, dir = out) => bolt(m, at(point), axis(dir), r * mm);
      const extrude = (points, step, paint, edge) =>
        m.extrude(points.map(at), mul([step[2], step[1], step[0]], mm), paint, edge);
      const plate = (points, back, face, paint, edge) =>
        extrude(points.map(([s, h]) => [s, h, back]), [0, 0, face - back], paint, edge);
      // Long mounting faces follow the shoulder in short stations so
      // the trim and the casting bend together during the family fit.
      const rail = (stations, back, face, paint, edge) => {
        const rows = stations.map(([s, low, high]) => [
          at([s, low, back]), at([s, low, face]), at([s, high, face]), at([s, high, back]),
        ]);
        const normals = [[0, -1, 0], [1, 0, 0], up, [-1, 0, 0]];
        normals.forEach((normal, i) => m.grid(rows.map(row => [row[i], row[(i + 1) % 4]]),
          i === 1 ? paint : edge, normal));
        m.face(rows[0], edge, [0, 0, -1]);
        m.face(rows.at(-1), edge, [0, 0, 1]);
      };
      const bar = ([s, h], [t, j], width, back, face, paint, edge = paint) => {
        const d = width * 0.5 / Math.hypot(t - s, j - h);
        const ds = (j - h) * d, dh = (s - t) * d;
        plate([[s + ds, h + dh], [s - ds, h - dh], [t - ds, j - dh], [t + ds, j + dh]], back, face, paint, edge);
      };
      // Close the inboard end of exposed turned parts. The outer ring of a
      // turned socket may double back into the casting to make a shadow well.
      const turn = (center, dir, profile, paints, n = 12) => {
        const pos = at(center), vec = axis(dir);
        const u = unit(cross(vec, Math.abs(vec[1]) < 0.9 ? up : out)), v = cross(vec, u);
        const [h, r] = profile[0];
        const back = add(pos, mul(vec, h * mm));
        m.face(ring(n, a => add(back, mul(add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), r * mm))), paints[0], mul(vec, -1));
        turned(m, pos, vec, profile.map(([d, w]) => [d * mm, w * mm]), paints, n);
      };
      const fan = (center, dir, r, n, paint, signal) => {
        turn(center, dir, [[-0.64, 0.83], [-0.46, 1], [0.06, 1], [0.11, 0.936],
          [0.11, 0.85], [0.06, 0.81], [-0.17, 0.79]].map(a => mul2(a, r)),
          [hull, paint, bright, signal, alloy, graphite, inset], 18);
        const vec = axis(dir);
        impeller(m, add(at(center), mul(vec, -0.161 * r * mm)), vec, r * 0.79 * mm, n, paint);
      };
      // Both prongs enter a cast saddle buried in the raised edge of the
      // deck. The lowest saddle sits below the hot side of the turbo rack.
      function foot(target, paint, half = 39) {
        const [s, h, d] = target;
        const station = (z + s * scale) / 1000;
        const i = mount.rail.findIndex(row => row[0] >= station);
        const a = mount.rail[i - 1], b = mount.rail[i];
        const [, width, lift] = mix(a, b, (station - a[0]) / (b[0] - a[0]));
        const q = (width * 1000 - x) / scale;
        const seat = ((aft ? 269 : fore ? Math.max(367, 1000 * lift + 81) : 346) - y) / scale;
        const l = aft ? 14 : 27;
        plate([[s - half, seat - l], [s + half, seat - l], [s + half, seat + 5],
          [s + half - 12, seat + l], [s - half + 12, seat + l], [s - half, seat + 5]], q - 95 / scale, q + 18 / scale, graphite, rubber);
        const rise = aft ? 9 : 19;
        const base = [s, seat, q + 5], end = [s, h, d];
        extrude([[s - half + 4, seat - rise, q + 4], [s + half - 4, seat - rise, q + 4],
          [s + 17, h - rise, d], [s - 17, h - rise, d]], [0, 2 * rise, 0], paint, hull);
        rod(add(base, [0, rise - 4, 0]), add(end, [0, rise - 4, 0]), aft ? 6 : 10, metal, 6);
        rod(add(end, [0, 0, -11]), add(end, [0, 0, 9]), aft ? 15 : 23, paint, 8);
        stud(add(end, [0, 0, 9]), aft ? 8 : 11);
      }
      // Narrow saddles reach the ridge above each case. The fore and aft
      // carriers turn along the hull outside the factory fairings instead
      // of passing a strut through a foil or a stabilising float.
      function saddle(target, paint, half = 39) {
        const [s, h, d] = target;
        // The return line passes behind the engine's forward support.
        const centre = bank < 0 ? Math.min(-34, z) : z;
        const station = aft ? -242 + s * .26 : fore ? 47 + s * .46 : (centre + s) * .71;
        const height = 461;
        const start = (station - z) / scale;
        const rise = (height - y) / scale;
        // A rider's shin sweeps farther out in a sliding landing than
        // in a straight jump. Keep the inner face clear on narrow decks.
        const bottom = (356 - y) / scale;
        const back = (Math.max(557, beam - 119) - x) / scale;
        const face = (Math.max(580, beam - 76) - x) / scale;
        const pin = (back + face) / 2;
        const width = Math.min(half, 32);
        plate([[start - width, bottom], [start + width, bottom], [start + width, rise - 9],
          [start + width - 12, rise + 14], [start - width + 12, rise + 14], [start - width, rise - 9]],
          back, face, graphite, rubber);
        const swivel = aft ? [start - 38, (427 - y) / scale, s < 0 ? 13 : -45]
          : fore ? [start + 113, (579 - y) / scale, (s < 0 ? 2 : 57) + (foil ? 64 : 0)] : target;
        const [a, b, c] = swivel;
        extrude([[start - width + 4, rise - 18, pin], [start + width - 4, rise - 18, pin],
          [a + 13, b - 14, c], [a - 13, b - 14, c]], [0, 29, 0], paint, hull);
        if (aft || fore) rod(swivel, target, 16, metal, 6);
        else rod([start, rise + 7, pin], [s, h + 8, d], 9, metal, 6);
        rod([s, h, d - 11], [s, h, d + 9], aft ? 15 : 23, paint, 8);
        stud([s, h, d + 9], aft ? 8 : 11);
      }
      return { m, at, rod, pipe, stud, turn, fan, extrude, plate, bar, rail, foot: bank ? saddle : foot };
    }
    const mul2 = ([a, b], t) => [a * t, b * t];

    // Flux F1. Copper return bends and folded silver fins sit in a rubber
    // channel between two anodised headers. The filler is on the feed tank.
    function crossflow({ foot, plate, bar, stud, rod, pipe, turn }) {
      for (const k of sides) foot([k * 124, -64, -31], cobalt);
      plate([[-143, -90], [143, -90], [143, 81], [-143, 81]], -52, 16, inset, trim);
      for (const k of sides) {
        const x = k * 126;
        plate([[x - 19, -96], [x + 19, -96], [x + 24, 75], [x + 12, 98],
          [x - 12, 98], [x - 24, 75]], -50, 42, cyan, cobalt);
        bar([x, -65], [x, 65], 13, 41, 46, steelBlue);
        for (const y of [-81, 80]) stud([x, y, 42], 11);
        pipe([[x, -58, 12], [k * 168, -58, 12], [k * 187, -51, 12],
          [k * 197, -35, 12], [k * 197, 34, 12], [k * 187, 49, 12],
          [k * 168, 56, 12], [x, 56, 12]], 13, copper, 8);
        rod([k * 197, -17, 12], [k * 197, 17, 12], 17, bright);
        bar([-111, k * 83], [111, k * 83], 13, -39, 38, bright, alloy);
      }
      for (let i = -4; i <= 4; i++) {
        const y = 16 * i;
        bar([-110, y], [110, y], 7, 14, 33, i % 3 ? metal : ice, steelBlue);
      }
      turn([126, 91, -7], up, [[0, 17], [15, 17], [16, 25], [28, 25], [32, 18]], [alloy, bright, cobalt, metal, ice], 10);
    }

    // Flux F2. The axial seawater condenser sheds heat through a row of
    // turned vanes and takes water through a domed inlet at the bow.
    function condenser({ foot, turn, rod, pipe }) {
      for (const k of sides) foot([k * 151, -24, -23], steelBlue);
      turn([0, 0, 0], bow, [[-226, 22], [-198, 38], [-181, 60], [-135, 60],
        [-128, 40], [129, 40], [136, 61], [169, 61], [195, 48], [218, 29], [226, 12]],
        [metal, cobalt, cyan, bright, graphite, bright, cyan, cobalt, alloy, metal, ice], 14);
      for (let i = -5; i <= 5; i++) {
        const a = i * 22;
        rod([a - 4, 0, 0], [a + 4, 0, 0], 73 - Math.abs(i), i % 3 ? metal : bright, 12);
      }
      for (const k of sides) {
        rod([-156, 31 * k, 41], [157, 31 * k, 41], 9, copper, 7);
        rod([149 * k, 0, 0], [162 * k, 0, 0], 65, bright, 12);
      }
      pipe([[-208, 0, 0], [-245, 0, 0], [-264, -9, -9], [-272, -20, -35], [-272, -30, -55],
        [-253, -37, -71], [-212, -40, -74], [-178, -38, -57], [-150, -31, -30]], 17, cobalt, 8);
    }

    // Flux F3. A ram-air scoop. Cross sections expand along the duct, then
    // fold back through the bright lip to the recessed horizontal dividers.
    function scoop({ m, at, foot, rod, plate, stud }) {
      foot([-104, -38, -23], alloy);
      foot([68, -62, -54], cobalt);
      const section = (z, y, w, h) => [
        [-0.8, -1], [0.7, -1], [1, -0.61], [1, 0.52], [0.65, 1],
        [-0.72, 1], [-1, 0.59], [-1, -0.69],
      ].map(([d, v]) => at([z - 0.235 * h * v - 0.199 * d * w, y + h * v, d * w]));
      const shell = [
        [-218, -21, 49, 35], [-180, -22, 60, 53], [-65, -12, 77, 84],
        [115, 3, 104, 115], [153, 7, 114, 118], [168, 7, 109, 113],
        [169, 7, 93, 93], [152, 7, 89, 87], [77, 4, 78, 75],
      ].map(a => section(...a));
      const finish = [alloy, trim, cobalt, cyan, bright, bright, p.blue, hull];
      shell.slice(1).forEach((line, i) => m.grid([shell[i], line], finish[i], null, true));
      m.face(shell[0], graphite, [0, 0, -1]);
      m.face(shell.at(-1), inset, [0, 0, 1]);
      for (let i = -2; i <= 2; i++) {
        const h = 7 + 29 * i;
        rod([144 - h * 0.235, h, -89], [109 - h * 0.235, h, 87], 6, i ? metal : cyan, 6);
      }
      plate([[-149, -40], [109, -78], [103, 93], [-84, 34], [-158, -2]], 44, 80, cyan, trim);
      for (let i = 0; i < 3; i++) {
        const s = -110 + i * 52;
        plate([[s, -29], [s + 21, -32], [s + 52, 29 + i * 14], [s + 27, 21 + i * 14]], 74, 103, hull, bright);
      }
      stud([-130, -12, 81]);
    }

    // Chill C4. A gasketed plate pack compressed between blue end plates
    // with rising tie rods, a bleed screw and an external cold-water tap.
    function stack({ foot, extrude, rod, turn, pipe }) {
      for (const k of sides) foot([k * 63, -118, -24], cobalt);
      const corners = [[-103, -38], [-86, -62], [83, -62], [103, -41], [103, 43], [78, 68], [-82, 68], [-103, 47]];
      for (const k of sides) {
        extrude(corners.map(([s, d]) => [s, k * 121 - 14, d]), [0, 28, 0], bright, cobalt);
        for (const d of [-43, 46]) {
          rod([k * 80, -142, d], [k * 80, 148, d], 8, gold, 6);
          rod([k * 80, 135, d], [k * 80, 149, d], 13, metal, 6);
        }
      }
      for (let i = -5; i <= 5; i++) {
        const w = i % 2 ? 0.86 : 0.97;
        extrude(corners.map(([s, d]) => [w * s, i * 19 - 8, d * w]), [0, 16, 0],
          metal, i % 2 ? graphite : bright);
      }
      turn([0, 129, 0], up, [[0, 31], [20, 31], [21, 43], [42, 43], [48, 37],
        [48, 24], [41, 22]], [copper, metal, cobalt, bright, bright, trim, ice], 10);
      pipe([[46, 117, 0], [121, 117, 0], [142, 110, 0], [152, 88, 0], [152, -85, 0],
        [144, -109, 0], [119, -119, 0], [66, -119, 0]], 17, teal);
      turn([152, 2, 0], up, [[-45, 18], [-38, 27], [38, 27], [45, 18]], [bright, cobalt, bright, metal], 8);
    }

    // Chill C5. Water flows from the central header into two canted V banks.
    function butterfly({ foot, plate, bar, pipe, stud, turn }) {
      for (const k of sides) {
        foot([109 * k, -55, -29], teal);
        const panel = [[k * 21, -75], [k * 186, -113], [k * 237, 68],
          [k * 211, 108], [k * 47, 45]];
        plate(panel, -58, 11, inset, graphite);
        for (let i = 0; i < 7; i++) {
          const s = 36 + i * 23;
          bar([k * s, -74 - i * 5], [k * (s + 29), 49 + i * 8.5], 10, 9, 33, bright, steelBlue);
        }
        for (let i = 0; i < panel.length; i++) {
          bar(panel[i], panel[(i + 1) % panel.length], 18, -57, 41, i === 1 ? bright : teal, brine);
        }
        for (let i = 1; i < 4; i++) stud([...panel[i], 41], 8);
        pipe([[k * 36, 45, -8], [k * 60, 73, -8], [k * 58, 93, -8],
          [k * 44, 102, -8], [k * 18, 102, -8]], 11, bright);
      }
      turn([0, 0, 0], up, [[-94, 24], [-73, 40], [-39, 40], [-28, 36], [66, 36],
        [73, 41], [109, 41], [119, 23], [126, 23]], [alloy, teal, bright, steelBlue, gold, teal, bright, metal, gold], 10);
      bar([0, -17], [0, 59], 12, 29, 39, mint);
    }

    // Chill C6. A vertical receiver with a real helical evaporator pipe,
    // an external sight glass, union nuts and a two-piece pressure cap.
    function helix({ foot, turn, pipe, rod, bar }) {
      foot([0, -112, -46], violet, 56);
      turn([0, 0, 0], up, [[-158, 36], [-141, 65], [-125, 75], [-111, 75], [-105, 50],
        [104, 50], [109, 73], [133, 73], [144, 60], [161, 41],
        [170, 35], [187, 42], [201, 42], [208, 36]],
        [alloy, violet, bright, metal, graphite, metal, violet, bright, alloy, cobalt, gold, violet, bright, ice], 14);
      const helix = arc(76, t => {
        const a = tau * 4.5 * t;
        return [64 * Math.cos(a), -110 + 220 * t, 64 * Math.sin(a)];
      });
      pipe(helix, 13, copper, 7);
      pipe([[-43, 118, 0], [-98, 118, 0], [-118, 107, 0], [-123, 81, 0], [-123, -86, 0],
        [-117, -105, 0], [-95, -117, 0], [-58, -117, 0]], 15, cyan);
      for (const k of sides) {
        rod([-123, k * 74, 0], [-123, k * 96, 0], 22, bright, 6);
        rod([41, k * 121, 0], [84, k * 121, 0], 20, alloy, 8);
      }
      bar([-124, 54], [-124, -54], 8, 9, 17, ice);
      pipe([[81, -121, 0], [111, -115, 0], [129, -86, 1], [129, -54, 2],
        [112, -29, 1], [90, -15, 0], [74, 16, 0], [84, 70, 0], [82, 120, 0]], 11, violet);
    }

    // Polar P7. The support arms bolt straight into the stator on the single
    // axial blower. A silver thermal bridge runs over its outer fins.
    function turbine({ foot, fan, bar, pipe, stud }) {
      for (const k of sides) {
        foot([132 * k, -128, -48], steelBlue);
        bar([135 * k, -127], [65 * k, 0], 38, -66, 12, bright, hull);
        stud([131 * k, -124, 13], 12);
      }
      fan([0, 0, 16], out, 138, 9, teal, mint);
      for (let i = 0; i < 21; i++) {
        const a = i * 0.3;
        bar(polar(a, 130), polar(a, 159), 9, -35, 18, metal, alloy);
      }
      pipe(arc(20, t => polar(t * 3.25 - 0.074, 160, -10)), 11, copper);
      for (const k of sides) {
        bar([161 * k, -12], [149 * k, 38], 21, -48, 25, teal, graphite);
        stud([157 * k, 2, 25], 8);
      }
    }

    // Polar P8. A low row of raked heat-sink blades. The stepped fin tips
    // stand clear of the two longitudinal delivery tubes.
    function rake({ foot, plate, pipe, rod, stud, bar }) {
      for (const k of sides) foot([183 * k, -53, -16], bright);
      plate([[-261, -69], [230, -69], [283, -35], [245, -25], [-182, -30]],
        -50, 42, steelBlue, hull);
      for (let i = 0; i < 9; i++) {
        const s = i * 48 - 177, h = 83 - Math.abs(4 - i) * 11;
        const root = [[s - 21, -44], [s + 17, -44], [s - 49, h - 11], [s - 81, h]];
        plate(root, -36, 36, i % 2 ? bright : cyan, i % 2 ? alloy : cobalt);
        bar([s - 5, -31], [s - 62, h - 11], 7, 35, 40, i % 2 ? steelBlue : bright);
      }
      for (const k of sides) {
        const d = 32 * k;
        pipe([[-236, -52, d], [-241, -26, d], [-233, -8, d],
          [-213, 2, d], [172, 2, d], [213, -14, d], [222, -40, d]], 9, copper);
        rod([k * 151, -49, 40], [k * 194, -49, 40], 7, ice, 6);
        stud([k * 219, -51, 42], 8);
      }
    }

    // Polar P9. Seven deep sockets form a brazed cellular matrix. Every
    // cell has a distinct inlet throat and a cross vane at its back.
    function honeycomb({ foot, turn, rod, bar, stud, pipe }) {
      for (const k of sides) {
        foot([78 * k, -52, -47], brine);
        bar([k * 149, 0], [k * 119, -85], 18, -38, 18, gold, alloy);
        bar([k * 149, 0], [k * 119, 85], 18, -38, 18, gold, alloy);
        stud([k * 149, 0, 19]);
      }
      for (let j = -1; j <= 1; j++) {
        const h = j * 82;
        for (let i = -1 + Math.abs(j) * 0.5; i <= 1; i++) {
          const s = i * 96, d = !i && !j ? 24 : 0;
          turn([s, h, 0], out, [[-69, 32], [-40, 56], [33 + d, 56], [41 + d, 52],
            [41 + d, 42], [31 + d, 39], [-8, 39]],
            [graphite, cobalt, metal, !d ? bright : gold, !d ? cyan : ice, steelBlue, inset], 6);
          rod([s, h - 38, 3], [s, h + 38, 3], 5, metal, 6);
          rod([s - 34, h, 2], [s + 34, h, 2], 5, !d ? alloy : mint, 6);
        }
        pipe([[-62, h, -35], [62, h, -35]], 15, cyan);
      }
      for (const k of sides) {
        pipe([[k * 57, -84, -13], [k * 95, -97, -11], [k * 109, -90, -11], [k * 145, -34, -9],
          [k * 151, -13, -9], [k * 146, 22, -9], [k * 103, 87, -9], [k * 63, 90, -10]], 10, copper);
      }
    }

    // Cryo C10. Tall scimitar vanes cantilever off a rising coolant trunk.
    // Successive vanes roll a little farther out of the side of the hull.
    function scimitar({ foot, plate, bar, pipe, rod, stud }) {
      foot([102, -136, -35], bright);
      foot([-74, -148, -18], alloy);
      plate([[-127, -159], [109, -165], [148, -81], [89, -47], [-51, -117]],
        -64, 15, violet, hull);
      bar([109, -141], [38, 165], 55, -47, 21, bright, graphite);
      for (let j = 0; j < 5; j++) {
        const x = 106 - j * 16, y = -109 + j * 54, d = j * 8;
        const fin = [[x, y], [x, y + 34], [x - 116, y + 72], [x - 223 + j * 8, y + 74], [x - 103, y + 27]];
        plate(fin, -17 - d / 3, 25 + d, j % 2 ? cyan : enamel, steelBlue);
        bar([x - 17, y + 25], [x - 125, y + 61], 8, 21 + d, 30 + d, violet);
        stud([x - 7, y + 16, 25 + d], 10);
      }
      pipe([[33, 159, 0], [53, 177, 0], [88, 179, 0], [111, 158, 0],
        [161, -64, 0], [159, -98, 0], [123, -119, 0]], 17, violet, 8);
      for (const t of [0.13, 0.23, 0.68, 0.78]) {
        const at = u => [111 + 50 * u, 158 - 222 * u, 0];
        rod(at(t), at(t + 0.058), 21, bright);
      }
      bar([-91, -145], [46, -145], 10, 14, 20, ice);
      for (const h of [-109, -94, -79]) bar([30, h], [73, h + 8], 7, 12, 21, alloy, bright);
    }

    // Cryo C11. A continuous loop of alternating inboard and outboard
    // bends brings each pass of the coolant line into the free stream.
    function braid({ foot, pipe, plate, stud, rod }) {
      for (const k of sides) {
        const end = k * 226;
        foot([end, -11, -21], cobalt);
        plate([[end - 17, -66], [end + 17, -66], [end + 30, -37], [end + 30, 42],
          [end + 14, 63], [end - 16, 63], [end - 30, 42], [end - 30, -37]], -59, 51, bright, steelBlue);
        for (const y of [-44, 44]) stud([end, y, 52], 10);
        const strand = arc(36, t => {
          const a = 2.5 * tau * t;
          return [-214 + 428 * t, k * 54 * Math.cos(a), k * 37 * Math.sin(a)];
        });
        pipe(strand, 14, k > 0 ? cyan : copper);
        pipe([[end, -36, 2], [k * 264, -36, 2], [k * 281, -25, 2], [k * 287, -3, 2],
          [k * 281, 23, 2], [k * 265, 36, 2], [end, 36, 2]], 13, cobalt);
        rod([k * 88, -66, -1], [k * 88, 66, -1], 15, steelBlue);
        for (const h of [-1, 1]) rod([k * 88, h * 42, 0], [k * 88, h * 59, 0], 22, bright);
      }
      rod([-215, 0, -6], [215, 0, -6], 12, graphite, 8);
      for (const k of sides) {
        const s = k * 226;
        rod([s, 0, 46], [s, 0, 58], 21, steelBlue);
        rod([s, 0, 57], [s, 0, 64], 13, ice, 6);
      }
    }

    // Cryo C12. A planetary pair. The small aftercooler sits forward
    // and below its larger partner on the far end of a shared cast base.
    function planetary({ foot, fan, plate, bar, rod, pipe, stud }) {
      for (const k of sides) foot([k * 118, -110, -39], cyan);
      plate([[-178, -137], [146, -137], [212, -74], [85, 82], [-129, 27]],
        -61, -22, steelBlue, carbon);
      for (let i = 0; i < 6; i++) {
        const x = -148 + i * 31;
        bar([x, -129], [x + 42, -61], 10, -24, 12, bright, alloy);
      }
      const axis = unit([0.128, 0.14, 1]);
      fan([-70, 38, 32], axis, 124, 8, cobalt, ice);
      fan([123, -49, 32], axis, 83, 6, violet, mint);
      pipe([[-169, 31, -8], [-195, 86, -7], [-192, 129, -6], [-165, 156, -1],
        [-104, 173, 2], [-35, 173, 2], [32, 152, 0], [73, 113, 0], [95, 73, 0],
        [140, 62, 0], [181, 35, 0], [188, 0, 0]], 15, gold, 8);
      for (const [s, h] of [[-129, 159], [52, 126], [166, 33]]) {
        rod([s, h, -16], [s, h, 26], 21, graphite);
        stud([s, h, 26], 12);
      }
    }

    // Frost F13. Three separated ram gills are carved out of a long
    // wedge. Shingled blades protect the exchanger on a glancing impact.
    function gills({ foot, plate, bar, rail, extrude, pipe, rod, stud }) {
      foot([-138, -51, -26], bright);
      foot([178, -47, -38], alloy);
      rail([[-282, -57, -52], [-231, -62, 2], [-151, -67, 33], [-76, -73, 57], [5, -79, 74],
        [91, -86, 91], [177, -91, 109], [253, -63, 68], [275, -56, 32], [304, -17, -13]],
        -76, 12, steelBlue, graphite);
      for (let i = 0; i < 3; i++) {
        const s = -155 + i * 143, h = 48 + i * 24;
        const edge = [[s - 56, -52], [s + 34, -60 - i * 6], [s + 105, h - 11], [s + 21, h - 32]];
        plate(edge, -8, 23, inset, trim);
        for (const t of [0.22, 0.46, 0.7]) {
          bar(mix2(edge[0], edge[3], t), mix2(edge[1], edge[2], t), 8, 22, 33, ice, alloy);
        }
        const blade = [[s - 73, -55, 11], [s - 43, -57, 55 + i * 10],
          [s + 42, h - 26, 55 + i * 10], [s + 6, h - 19, 11]];
        extrude(blade, [10, -4, 0], cyan, enamel);
      }
      pipe([[-266, -39, 3], [-212, -4, 4], [-66, 49, 5], [165, 106, 5],
        [216, 92, 3], [264, 52, -4], [281, 5, -8]], 10, bright);
      bar([-216, -61], [176, -85], 11, 6, 28, cyan);
      for (const [s, h] of [[-238, -34], [266, -16], [234, 48]]) {
        rod([s, h, -8], [s, h, 15], 14, alloy, 6);
        stud([s, h, 15], 10);
      }
    }
    const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

    // Frost F14. Inclined oil jackets share a low circular sump. Rings on
    // the two heads act as independent heat sinks in the side slipstream.
    function vee({ foot, turn, rod, pipe, bar, stud }) {
      for (const k of sides) {
        foot([k * 68, -81, -42], cobalt);
        bar([k * 85, -92], [k * 42, -43], 64, -57, 16, graphite, hull);
        const dir = unit([k * 0.77, 1, 0]), pos = d => add([k * 33, -55, -8], mul(dir, d));
        turn(pos(0), dir, [[5, 44], [51, 48], [173, 48], [177, 67], [196, 67],
          [208, 54], [210, 26], [229, 26]], [cobalt, graphite, metal, cyan, bright, alloy, gold, ice], 10);
        for (let i = 0; i < 6; i++) {
          const t = 59 + 20 * i;
          rod(pos(t), pos(t + 9), 65, i % 3 ? bright : metal, 10);
        }
        pipe([pos(192), add(pos(208), [k * 26, 0, 56]), add(pos(191), [k * 44, -3, 73]),
          [k * 180, 51, 76], [k * 134, -17, 75], [k * 58, -61, 58]], 12, copper);
      }
      turn([0, -69, 0], out, [[-72, 81], [13, 82], [38, 74], [46, 64], [51, 60],
        [51, 45], [29, 39], [29, 25], [49, 23]], [hull, cobalt, bright, cyan, alloy, trim, steelBlue, gold, bright], 16);
      for (const a of ring(6, a => a)) stud(add(polar(a, 54, 51), [0, -69, 0]), 7);
    }

    // Rift R15. A spaced pair of eductors. The smaller pilot throat and
    // main water ejector share the braided bypass below their centreline.
    function eductors({ foot, turn, rod, pipe, stud }) {
      for (const k of sides) {
        const s = k * 185, h = k * 10, w = k < 0 ? 1 : 0.79;
        foot([s, h - 15, -45], brine);
        const dir = unit([0.49, 0.22, 1]);
        turn([s, h, 0], dir, [[-69, 37], [-44, 49], [-11, 49], [3, 60],
          [55, 66], [66, 59], [66, 47], [55, 41], [23, 33], [15, 33]].map(a => mul2(a, w)),
          [alloy, brine, bright, cobalt, metal, mint, bright, steelBlue, graphite, inset], 12);
        for (const a of ring(6, a => a)) {
          const point = [s + Math.cos(a) * 55 * w, h + Math.sin(a) * 55 * w,
            -(0.49 * Math.cos(a) + 0.22 * Math.sin(a)) * 55 * w];
          rod(add(point, mul(dir, -9 * w)), add(point, mul(dir, 49 * w)), 6, metal, 6);
        }
      }
      for (const k of sides) {
        pipe([[-181, -11, 0], [-131, -7, 0], [-99, k * 33, 2], [-76, k * 41, 5],
          [74, k * 41, 5], [95, k * 36, 3], [131, 12, 0], [172, 9, 0]], 11, k > 0 ? copper : cyan);
        rod([k * 57, -55, 6], [k * 57, 55, 6], 15, alloy);
        for (const j of sides) stud([k * 57, j * 38, 19], 8);
      }
    }

    // Sleet S16. Two mirrored, inclined stacks of alloy strips straddle an
    // open rhombus. Tie straps lead out to insulated valves on each point.
    function diamond({ foot, turn, bar, plate, pipe, stud }) {
      for (const k of sides) {
        foot([k * 132, -38, -43], violet);
        const p = [[k * 37, 0], [k * 155, -51], [k * 230, 0], [k * 155, 51]];
        plate(p, -64, 13, graphite, alloy);
        for (let i = -3; i <= 3; i++) {
          const u = Math.abs(i);
          bar([k * (32 + 28 * u), 12 * i], [k * (223 - 19 * u), 12 * i], 7, 9, 37, i ? bright : cyan, steelBlue);
        }
        for (const j of sides) {
          bar([k * 207, 0], [0, j * 118], 30, -40, 48, violet, cobalt);
          bar([k * 166, j * 25], [k * 45, j * 94], 8, 23, 55, ice);
          pipe([[0, j * 116, -10], [k * 42, j * 119, -9], [k * 102, j * 97, -9],
            [k * 206, j * 43, -9], [k * 227, j * 17, -8], [k * 227, 0, -8]], 10, bright);
        }
        turn([k * 222, 0, 0], out, [[-56, 31], [29, 38], [44, 36], [50, 30], [50, 21], [45, 17]],
          [violet, metal, bright, alloy, graphite, gold], 8);
        stud([0, k * 111, 49], 11);
        bar([k * 39, 0], [k * 91, 0], 17, -19, 30, gold, alloy);
      }
      turn([0, 0, 0], out, [[-69, 23], [-28, 36], [32, 46], [46, 40], [46, 32],
        [38, 29], [38, 13], [52, 12]], [metal, violet, cobalt, bright, ice, steelBlue, gold, bright], 12);
    }

    // Boreal B17. A tall reservoir and a short expansion bottle. The two
    // cases have separate fill valves, level slots and a shared steel rack.
    function receivers({ foot, rod, turn, pipe, bar, stud }) {
      for (const k of sides) {
        const s = k * 81, head = k > 0 ? 86 : 149;
        foot([s, -121, -33], cobalt);
        turn([s, 0, 0], up, [[-149, 34], [-145, 47], [-125, 62], [-104, 64], [-99, 56],
          [head - 56, 56], [head - 51, 61], [head - 36, 61], [head - 17, 47],
          [head, 23], [head + 14, 22], [head + 16, 29], [head + 30, 29]],
          [metal, alloy, cobalt, bright, k > 0 ? cyan : enamel, metal, cobalt, bright, alloy, graphite, gold, copper, ice], 12);
        bar([s, -91], [s, head - 61], 23, 47, 59, trim);
        bar([s, -84], [s, head - 82], 10, 58, 62, k > 0 ? mint : amber);
        rod([s - 23, head + 11, 0], [s + 26, head + 11, 0], 10, bright, 6);
      }
      pipe([[-99, 158, 0], [-142, 158, 0], [-161, 142, 0], [-170, 100, 0],
        [-170, -56, 0], [-153, -113, 0], [-107, -127, 0]], 12, cyan);
      pipe([[-63, 154, 0], [-25, 154, 0], [-8, 134, 0], [9, 110, 0], [38, 96, 0], [64, 96, 0]], 13, hull);
      for (const h of [-111, 2]) {
        bar([-143, h], [142, h], 20, 41, 69, steelBlue, metal);
        for (const k of sides) stud([k * 128, h, 69], 9);
      }
    }

    // Tundra T18. Sunburst fin pack. An unobstructed tunnel below the
    // semicircle keeps the rail visible between its two manifold feet.
    function sunburst({ foot, bar, rod, pipe, turn, plate, stud }) {
      for (const k of sides) {
        const s = k * 145;
        foot([s, -54, -32], orange);
        turn([s, -32, 0], up, [[-61, 43], [-49, 53], [-27, 53], [-16, 43], [54, 43], [66, 35]],
          [steelBlue, orange, bright, metal, graphite, copper], 10);
        stud([s, -71, 51], 11);
      }
      const point = (a, r, d) => add([0, -21, 0], polar(a, r, d));
      for (let i = 0; i <= 16; i++) {
        const a = i * Math.PI / 16;
        const tip = 198 + 14 * Math.cos(4 * a);
        const panel = [point(a - 0.043, 99, 0), point(a + 0.043, 99, 0),
          point(a + 0.062, tip - 14, 0), point(a + 0.018, tip, 0), point(a - 0.061, tip - 9, 0)];
        plate(panel, -39, 39, i % 4 ? bright : orange, alloy);
        bar(point(a, 118, 0), point(a, tip - 25, 0), 5, 38, 44, i % 4 ? steelBlue : bright);
      }
      for (const [r, d, w, paint] of [[115, 0, 24, graphite], [146, 32, 12, copper], [167, 34, 8, gold]]) {
        pipe(arc(24, t => point(t * Math.PI, r, d)), w, paint, 7);
      }
      for (const k of sides) rod([k * 113, -22, 0], [k * 154, -22, 1], 21, alloy);
    }

    // Brine B19. A long shell-and-tube cooler supported by two gimbals.
    // The bundle can slide lengthwise under its perforated heat guard.
    function shell({ foot, turn, rod, pipe, bar, stud }) {
      for (const k of sides) {
        const s = k * 227;
        foot([s, -49, -42], gold);
        bar([s, -54], [s - 12 * k, 21], 51, -50, 9, steelBlue, hull);
        turn([s, -29, 0], out, [[-45, 39], [46, 44], [57, 34], [57, 20], [48, 16]],
          [hull, gold, bright, trim, alloy], 12);
        stud([s, -29, 50], 12);
      }
      turn([0, 27, -16], bow, [[-241, 21], [-224, 29], [-185, 29], [-176, 44],
        [-156, 63], [-141, 63], [-137, 54], [94, 54], [99, 65], [121, 65], [127, 43],
        [150, 43], [155, 32], [226, 32], [238, 22]],
        [gold, metal, alloy, bright, violet, metal, carbon, metal, violet, bright, gold, metal, alloy, gold, bright], 14);
      for (const a of ring(9, a => a)) {
        const y = 27 + 54 * Math.sin(a), x = -16 + 54 * Math.cos(a);
        rod([-145, y, x], [109, y, x], 9, bright, 6);
      }
      for (let i = 0; i < 4; i++) {
        const y = -41 - i * 18;
        pipe([[-141, 21, 3], [-148 - 17 * i, -14, 3], [-142 - 17 * i, y + 11, 3],
          [-127 - 17 * i, y, 3], [99 + i * 21, y, 3], [116 + i * 21, y + 9, 3],
          [126 + i * 21, -16, 3], [120, 21, 3]], 7, i % 2 ? copper : gold, 6);
      }
      for (const s of [-73, 31]) rod([s, 27, -16], [s + 21, 27, -16], 66, violet, 14);
    }

    // Narwhal N20. An arched, split-level intercooler. The two ends point
    // into the airflow. The open lower channel frames the return serpent.
    function fork({ foot, bar, plate, pipe, stud, turn }) {
      foot([-173, -16, -24], brine);
      foot([116, -73, -35], steelBlue);
      bar([-225, -52], [-193, 72], 58, -51, 22, steelBlue, hull);
      plate([[-228, 54], [-143, 111], [169, 147], [220, 102],
        [127, 49], [-118, 32]], -69, 25, brine, hull);
      plate([[-257, -34], [-163, -24], [118, -26], [240, -65],
        [147, -99], [-159, -76]], -55, 21, cobalt, hull);
      turn([-211, 0, 0], out, [[-58, 31], [34, 41], [40, 35], [40, 24],
        [35, 18]], [cobalt, metal, bright, trim, gold], 10);
      for (let i = 0; i < 7; i++) {
        const s = -176 + 43 * i;
        bar([s, 46 + i * 2], [s + 46, 95 + i * 5], 29, 23, 45, graphite, bright);
        bar([s + 5, 49 + i * 2], [s + 41, 90 + i * 5], 10, 43, 50, ice);
      }
      for (const k of sides) {
        pipe([[-212, -14, k * 17], [-153, 7, k * 17], [9, 18, k * 17],
          [93, 19, k * 17], [114, 7, k * 17], [113, -9, k * 17],
          [92, -25, k * 17], [37, -37, k * 17]], 10, k > 0 ? gold : bright);
      }
      for (const [s, y, r] of [[196, 99, 50], [213, -61, 41]]) {
        turn([s, y, 0], [1, 0.1, 0.55], [[-57, r], [41, r + 7], [58, r], [58, r - 9],
          [50, r - 14], [6, r - 17]], [steelBlue, bright, cyan, ice, graphite, inset], 12);
        for (const k of sides) {
          const plane = h => [s + 17 - 0.1 * h, y + h];
          bar(plane(-r * 0.63), plane(r * 0.63), 9, 6 + 12 * k, 15 + 12 * k, bright);
        }
      }
      for (const s of [-202, -65, 75]) stud([s, -48, 21], 11);
    }

    // Mistral M21. Staggered bellmouths deliver air to a common header.
    // The heat pipes reach right into the bore of each velocity stack.
    function trumpets({ foot, pipe, rod, bar, rail, turn, stud }) {
      for (const k of sides) foot([k * 127, -64, -48], teal);
      rail(arc(6, t => [-181 + 345 * t, -102, -26]), -70, 21, teal, graphite);
      rail(arc(4, t => [-123 + 247 * t, -81, -59]), 8, 25, steelBlue, graphite);
      for (let i = 0; i < 4; i++) {
        const s = -176 + i * 115, y = 75 - i * 23;
        const dir = unit([0.36, 0.54, 1]);
        pipe([[s - 27, -61, -33], [s - 21, (y - 85) / 2, -29],
          [s - 11, y - 13, -10], [s, y, 21]], 27, steelBlue, 10);
        turn([s, y, 25], dir, [[-43, 32], [-8, 34], [21, 46], [29, 55], [43, 55],
          [47, 51], [47, 43], [38, 39], [21, 36], [-18, 24]],
          [teal, metal, bright, copper, gold, bright, mint, alloy, graphite, inset], 12);
        const h = [s + 6, y + 8, 39];
        for (const k of sides) {
          const at = a => add(h, [a, k * 12, -0.36 * a - 0.54 * k * 12]);
          rod(at(-36), at(36), 5, bright, 6);
        }
      }
      for (const k of sides) stud([k * 148, -71, 22], 11);
      for (let i = 0; i < 8; i++) bar([-109 + i * 30, -85], [-92 + i * 30, -56], 9, 12, 32, bright);
      pipe([[-153, -83, -1], [-157, -104, -2], [-144, -122, -2],
        [106, -122, -2], [131, -109, -2], [137, -83, -3]], 12, copper);
    }

    // Blizzard B22. An exposed crossflow blower. The long curved blades
    // of two cage rotors run between separate, slotted bearing brackets.
    function cages({ foot, turn, bar, plate, extrude, pipe, stud }) {
      for (const k of sides) {
        const s = 184 * k;
        foot([s, -87, -32], cobalt);
        const plan = [[s - 24, -120], [s + 26, -120], [s + 33, -85], [s + 29, 113],
          [s, 136], [s - 31, 119], [s - 36, -84]];
        plate(plan, -77, 20, cobalt, hull);
        bar([s, -88], [s, 82], 23, 18, 30, steelBlue);
        for (const y of [-85, 86]) stud([s, y, 31], 11);
        const h = 70 * k;
        turn([0, h, -8], bow, [[-184, 28], [-173, 53], [-154, 60], [-143, 60],
          [-140, 27], [140, 27], [143, 60], [154, 60], [174, 53], [184, 28]],
          [hull, cobalt, bright, metal, graphite, metal, bright, cobalt, hull, alloy], 12);
        for (const a of ring(12, a => a)) {
          const point = (r, bias, s) => [s, h + r * Math.cos(a + bias), -8 + r * Math.sin(a + bias)];
          const blade = [point(32, -0.22, -143), point(53, 0.075, -143),
            point(53, 0.26, 143), point(32, -0.04, 143)];
          extrude(blade, [0, -5 * Math.sin(a), 5 * Math.cos(a)], cyan, bright);
        }
        pipe([[s, -74, 0], [k * 217, -74, 0], [k * 242, -57, 0],
          [k * 251, -22, 0], [k * 251, 43, 0], [k * 233, 81, 0], [s, 90, 0]], 17, gold);
      }
    }

    // Petal P23. Hairpin tubes run from a central polished header through
    // a scalloped edge guard. The gaps between loops are open all the way.
    function petals({ foot, bar, pipe, turn, stud, rod }) {
      for (const k of sides) {
        foot([104 * k, -118, -48], steelBlue);
        bar([105 * k, -114], [34 * k, -29], 44, -80, -34, gold, hull);
      }
      turn([0, 0, 0], out, [[-82, 45], [-60, 77], [4, 87], [22, 80], [25, 70],
        [25, 55], [35, 54], [57, 41], [67, 25], [70, 11]],
        [hull, cobalt, alloy, bright, steelBlue, gold, metal, bright, enamel, ice], 16);
      for (const [a, i] of ring(10, (a, i) => [a, i])) {
        const pt = (r, t, d) => radial(a, r, t, d);
        pipe([pt(68, -20, -23), pt(137, -36, -3), pt(163, -30, 10),
          pt(177, -14, 14), pt(178, 8, 14), pt(167, 28, 12),
          pt(144, 36, 7), pt(68, 21, -22)], 11, i % 2 ? copper : gold, 6);
        rod(pt(123, -30, -7), pt(123, 30, -2), 8, alloy, 6);
        rod(pt(150, -30, 2), pt(150, 30, 8), 6, bright, 6);
        stud(pt(62, 0, 26), 6);
      }
    }

    // Drift D24. A very flat split diffuser draws air along both sides of
    // a silver splitter. Short radial vanes stiffen each side outlet.
    function diffuser({ foot, plate, bar, pipe, stud, extrude }) {
      for (const k of sides) {
        foot([k * 154, -31, -30], copper);
        plate([[-292, k * 65], [-204, k * 77], [14, k * 55],
          [14, k * 12], [-170, k * 17]], -53, 21, inset, steelBlue);
        plate([[14, k * 55], [193, k * 68], [274, k * 24],
          [89, k * 12], [14, k * 12]], -53, 21, inset, steelBlue);
        const lip = [[-309, k * 76, 64], [-188, k * 78, 71], [12, k * 49, 61],
          [198, k * 67, 37], [285, k * 9, 2]];
        pipe(lip, 9, k > 0 ? orange : bright);
        for (let i = 1; i < lip.length; i++) {
          const [a, b] = [lip[i - 1], lip[i]];
          extrude([a, b, [b[0], b[1] - k * 6, -42], [a[0], a[1] - k * 6, -42]],
            [0, k * -9, 0], k > 0 ? orange : metal, graphite);
        }
        for (let i = 0; i < 10; i++) {
          const s = -241 + i * 49;
          const h = 43 + Math.max(0, -s * 0.10, s * 0.08);
          bar([s + 21, k * 7], [s, k * h], 8, 12, 41, bright, alloy);
        }
      }
      plate([[-224, 0], [-184, -19], [261, -14], [281, 0], [265, 13], [-171, 19]],
        -50, 59, copper, graphite);
      bar([-173, 1], [215, 1], 9, 27, 64, amber, steelBlue);
      for (const s of [-190, 245]) stud([s, 0, 59], 10);
      for (const k of sides) {
        bar([-223, k * 8], [-284, k * 69], 14, 14, 57, orange, bright);
        stud([-268, k * 54, 57], 9);
      }
    }

    // Aurora A25. Progressively taller return bends stand on a sloping
    // collector. Ceramic sleeves insulate the hot side of each pass.
    function harp({ foot, plate, pipe, rod, bar, stud }) {
      foot([-191, -81, -31], violet);
      foot([164, -43, -30], cobalt);
      plate([[-266, -103], [-197, -132], [204, -77], [263, -18], [242, -2], [-220, -60]],
        -63, 24, cobalt, steelBlue);
      bar([-218, -90], [208, -38], 12, 20, 32, cyan);
      for (let i = 0; i < 6; i++) {
        const s = -197 + i * 80, h = 156 - i * 25, b = -77 + 10 * i;
        pipe([[s - 24, b, -5], [s - 56, h - 39, -5], [s - 54, h - 12, -5],
          [s - 37, h, 0], [s - 13, h - 4, 3], [s - 5, h - 25, 5], [s + 25, b, 5]],
          12, [violet, pink, gold, teal, cyan, ice][i], 8);
        for (const k of sides) {
          const low = [s + k * 24, b, k * 5], top = [s + k * 25 - 31, h - 36, k * 5];
          rod(low, mix(low, top, 0.33), 19, bright);
          rod(mix(low, top, 0.32), mix(low, top, 0.44), 17, graphite);
        }
      }
      for (const s of [-219, 211]) stud([s, -65 + s * 0.12, 29], 10);
    }

    // Rime R26. A three-way plenum with fins fanning out into triangular
    // branches. The central bleed valve is protected by a triangular cage.
    function trident({ foot, plate, turn, bar, pipe, stud }) {
      for (const k of sides) foot([k * 127, -102, -39], cyan);
      const points = [0.5, 7 / 6, 11 / 6];
      for (const t of points) {
        const a = t * Math.PI;
        const pt = (r, b) => radial(a, r, b, 0);
        const edge = [pt(16, 0), pt(113, -68), pt(159, -55), pt(196, 0), pt(159, 55), pt(113, 68)];
        plate(edge, -74, 9, inset, steelBlue);
        for (let i = -3; i <= 3; i++) {
          bar(pt(43 + 13 * Math.abs(i), 8 * i), pt(179 - 14 * Math.abs(i), 15 * i), 8, 8, 33, bright, alloy);
        }
        edge.forEach((v, i) => bar(v, edge[(i + 1) % edge.length], 18, -56, 44, i % 3 ? cyan : brine, cobalt));
        for (const i of [1, 3, 5]) stud([edge[i][0], edge[i][1], 44], 8);
        bar(pt(71, -32), pt(71, 32), 12, 31, 40, gold);
        bar(pt(124, -52), pt(124, 52), 8, 31, 40, steelBlue);
        bar(pt(51, 0), pt(152, 0), 9, 32, 43, ice);
        pipe([radial(a, 102, 53, -8), polar(a + 0.59, 104, -9), polar(a + 1.05, 96, -8),
          polar(a + 1.51, 104, -8), radial(a + tau / 3, 102, -53, -8)], 13, copper);
      }
      turn([0, 0, 0], out, [[-72, 39], [52, 50], [66, 45], [66, 34], [56, 29], [56, 17], [75, 15]],
        [brine, metal, gold, alloy, trim, metal, ice], 12);
    }

    // Yukon Y27. A biplane condenser. Both cambered foil cores are made
    // from swept air passages on vertical, perforated support pylons.
    function biplane({ foot, bar, plate, rod, pipe, stud, extrude }) {
      for (const k of sides) {
        foot([k * 141, -73, -45], steelBlue);
        const s = k * 137;
        bar([s + 28, -87], [s - 32, 92], 48, -63, 23, gold, graphite);
        for (const y of [-37, 0, 37]) {
          rod([s - y * 0.32, y, 4], [s - y * 0.32, y, 29], 12, inset, 8);
        }
        const low = [[-265, -82], [-168, -121], [158, -108], [294, -49], [164, -47], [-131, -53]];
        const contour = low.map(([z, y]) => [z - 27 * k, y * k]);
        plate([...contour.slice(1), contour[0]], -51, 19, steelBlue, cobalt);
        for (let i = 0; i < 7; i++) {
          const s = -155 + i * 48 - k * 27;
          const left = [s - 30, -110 * k, 19], right = [s + 13, -51 * k, 19];
          extrude([left, right, add(right, [-25, 0, 51]), add(left, [-25, 0, 51])],
            [10, 0, 0], bright, alloy);
        }
        for (let i = 1; i < contour.length; i++) {
          rod([...contour[i - 1], 25], [...contour[i], 25], 9, bright, 6);
        }
        for (const i of [1, 2]) stud([...contour[i], 32], 11);
      }
      pipe([[-203, 80, -5], [-255, 68, 0], [-274, 38, 1], [-273, -15, 5],
        [-241, -61, 3], [-187, -84, 0]], 14, copper);
      pipe([[202, -83, 4], [228, -52, 6], [232, -11, 6], [183, 97, 2]], 14, cyan);
    }

    // Absolute Z28. A hubless, water-cooled annulus with an open centre.
    // The thin inner venturi returns through the core. Swept radial webs
    // bridge both rings, behind a continuous ceramic leading edge.
    function annulus({ m, at, foot, pipe, plate, bar, stud, rod }) {
      for (const k of sides) {
        foot([k * 186, -121, -47], cobalt);
        plate([[k * 115, -129], [k * 237, -154], [k * 299, -34], [k * 226, 31],
          [k * 164, 47]], -67, 16, steelBlue, hull);
        for (let i = 0; i < 5; i++) {
          const y = -113 + i * 29;
          bar([k * (158 + i * 7), y - 8], [k * (228 + (i < 3 ? i : 4 - i) * 19), y + 21],
            14, 14, 35, bright, graphite);
        }
        pipe([[k * 206, -135, 14], [k * 258, -112, 14], [k * 291, -48, 14],
          [k * 287, -17, 15], [k * 259, 14, 15], [k * 203, 49, 16],
          [k * 178, 101, 16], [k * 146, 136, 17], [k * 94, 139, 17]], 15, cyan);
        stud([k * 219, -128, 16], 11);
      }
      const hoop = (sections, colors) => {
        const rows = sections.map(([r, d]) => ring(24, a => at(polar(-a, r, d))));
        rows.forEach((line, i) => m.grid([line, rows[(i + 1) % rows.length]], colors[i], null, true));
      };
      hoop([[171, -64], [178, -38], [178, 49], [170, 61], [156, 61], [152, 49],
        [152, -43], [159, -64]], [alloy, cobalt, bright, gold, ice, steelBlue, metal, graphite]);
      hoop([[87, -61], [83, 41], [79, 57], [69, 57], [61, 20], [61, -42],
        [67, -61]], [steelBlue, bright, mint, cyan, cobalt, metal, graphite]);
      for (const [a, i] of ring(20, (a, i) => [a, i])) {
        const rows = [[78, 0, -18], [103, 0.03, -5], [131, 0.13, 9], [159, 0.29, 19]].map(([r, b, d]) =>
          [at(polar(a + b, r, d - 36)), at(polar(a + b + 0.16, r, d + 6)), at(polar(a + b + 0.21, r, d + 6))]);
        m.grid(rows.map(line => line.slice(0, 2)), i % 2 ? alloy : steelBlue, [1, 0, 0]);
        m.grid(rows.map(line => line.slice(1)), bright, [1, 0, 0]);
        if (!(i % 2)) stud(polar(a, 163, 61), 6);
      }
      for (const k of sides) rod([k * 128, -132, -10], [k * 176, -90, -15], 16, gold);
    }

    // Glacier G29. Two angled banks of exposed cooling fins feed the
    // central fan. A copper header follows the top edge of each bank.
    function glacier({ foot, fan, plate, bar, pipe, stud }) {
      for (const k of sides) {
        foot([k * 164, -87, -32], teal);
        const q = (x, y) => [k * x, y];
        const border = [q(49, 56), q(94, -98), q(207, -98), q(268, 71), q(232, 121)];
        plate(border, -54, 11, inset, brine);
        for (let j = 0; j < 8; j++) {
          const x = 102 + j * 14;
          bar(q(x, -82), q(x + 33, 55 + j * 7), 7, 9, 36, bright, steelBlue);
        }
        for (let j = 0; j < border.length; j++)
          bar(border[j], border[(j + 1) % border.length], 15, -29, 42, teal, alloy);
        pipe([[k * 61, 43, 35], [k * 112, 91, 43], [k * 231, 122, 43],
          [k * 273, 76, 43], [k * 212, -81, 37], [k * 162, -94, 13]], 11, copper);
        for (const x of [105, 187]) stud([k * x, -98, 43], 8);
      }
      fan([0, -12, 58], out, 105, 9, cobalt, mint);
      for (const k of sides) bar([0, -12], [k * 123, 49], 33, -29, 21, alloy);
    }

    // Flux F2. An expansion chamber and a separate glass level column.
    // The two elbows follow opposite ends of the pressure vessel.
    function expansion({ foot, turn, rod, pipe, bar, stud }) {
      foot([12, -105, -58], cobalt);
      turn([22, 0, 0], up, [[-142, 45], [-116, 87], [-77, 109], [-32, 111],
        [-19, 105], [28, 102], [73, 88], [96, 42], [126, 36], [131, 46],
        [156, 46], [166, 37]], [steelBlue, cobalt, cyan, bright, metal, brine,
        cobalt, steelBlue, gold, alloy, bright, hull], 16);
      stud([22, 167, 0], 24, up);
      rod([-129, -86, 18], [-129, 83, 18], 21, ice, 10);
      for (const k of sides) {
        rod([-129, 67 * k, 18], [-129, 93 * k, 18], 30, copper);
        pipe([[-129, 87 * k, 18], [-129, 103 * k, 18], [-113, 114 * k, 18],
          [-80, 114 * k, 18], [-47, 86 * k, 18], [-41, 58 * k, 18]], 14, cobalt);
        bar([-98, 56 * k], [-39, 39 * k], 12, 12, 29, alloy);
      }
      for (let j = -2; j <= 2; j++) rod([-142, j * 19, 36], [-123, j * 19, 36], 4, trim, 6);
      rod([-61, 0, 103], [103, 0, 103], 8, bright, 6);
      pipe([[80, -58, 31], [138, -76, 31], [162, -65, 24], [170, -32, 20],
        [170, 22, 0], [148, 48, 0], [101, 48, 0]], 17, copper);
    }

    // Chill C4. The impeller feeds a growing spiral with a tangential
    // outlet and an offset flange. The vane tips stay behind the rim.
    function scroll({ foot, rod, turn, fan, pipe, bar, stud }) {
      foot([0, -61, -49], teal);
      turn([0, 0, -38], out, [[-31, 72], [-17, 107], [33, 108], [42, 94]],
        [alloy, brine, bright, steelBlue], 16);
      fan([0, 0, 62], out, 92, 9, teal, cyan);
      const coils = arc(24, t => polar(t * 5.85 - 4.29, 88 + 39 * t, 3));
      pipe(coils, 24, teal, 8);
      pipe([coils.at(-1), [-46, 127, 3], [-107, 125, 3], [-134, 111, 3],
        [-145, 87, 3], [-145, 49, 3]], 29, teal, 10);
      turn([-145, 62, 3], up, [[-76, 29], [-59, 39], [-51, 35], [-16, 29], [-5, 35],
        [14, 35], [24, 28]], [metal, gold, alloy, bright, cobalt, metal, hull], 10);
      bar([-145, -3], [-72, -53], 41, -26, 13, steelBlue, hull);
      for (const a of ring(7, a => a)) {
        rod(polar(a, 65, -16), polar(a, 104, 13), 14, alloy);
        stud(polar(a, 88, 59), 7);
      }
    }

    // Chill C6. Two counterflow stacks of chevron plates share an
    // insulated keel. A copper balance pipe runs over the folded tips.
    function chevrons({ foot, plate, bar, rod, pipe, stud }) {
      for (const k of sides) {
        foot([111 * k, -78, -31], violet);
        const q = (s, h) => [s * k, h];
        const outline = [q(0, -109), q(161, -64), q(199, 98), q(171, 126), q(0, 42)];
        plate(outline, -66, 0, inset, violet);
        for (let i = 0; i < 7; i++) {
          bar(q(0, -96 + i * 21), q(158 + 5 * i, -51 + i * 27), 11, -7, 42,
            i === 6 ? pink : bright, steelBlue);
        }
        bar(outline[1], outline[2], 22, -34, 57, violet, alloy);
        pipe([[k * 171, -45, 37], [k * 177, -66, 37], [k * 171, -96, 31],
          [k * 145, -117, 11], [k * 78, -117, 11], [k * 20, -92, 11]], 13, cobalt);
        for (const j of [1, 2]) stud([...outline[j], 57]);
      }
      rod([0, -119, 18], [0, 59, 18], 30, violet);
      pipe([[-171, 89, -23], [-164, 125, -23], [-139, 144, -23], [-92, 144, -23],
        [0, 104, -23], [92, 144, -23], [139, 144, -23], [164, 125, -23], [171, 89, -23]], 13, copper);
    }

    // Polar P9. Strainer basket with crossing stainless straps, a
    // removable bronze lid and a drain valve below the filter element.
    function basket({ foot, turn, rod, pipe, stud }) {
      foot([0, -66, -53], brine);
      turn([0, 0, 0], up, [[-157, 36], [-137, 36], [-124, 26], [-106, 28], [-94, 77],
        [-74, 84], [88, 111], [95, 131], [119, 132], [134, 120], [150, 48]],
        [gold, alloy, graphite, steelBlue, bright, brine, metal, copper, gold, alloy, cobalt], 12);
      for (const a of ring(12, a => a)) {
        const on = (a, r, h) => [r * Math.sin(a), h, r * Math.cos(a)];
        for (const k of sides) {
          const strand = arc(6, t => on(a + k * t * 1.03, 85 + 27 * t, -80 + t * 169));
          pipe(strand, 6, k < 0 ? alloy : bright, 5);
        }
        stud(on(a, 96, 139), 9, up);
      }
      rod([-62, -143, 0], [62, -143, 0], 11, copper);
      pipe([[-42, 141, 0], [-42, 167, 0], [-27, 180, 0],
        [27, 180, 0], [42, 167, 0], [42, 141, 0]], 13, gold);
      pipe([[-79, 45, -8], [-136, 45, -8], [-159, 19, -8],
        [-159, -47, -8], [-126, -75, -8], [-64, -75, -8]], 16, teal);
    }

    // Cryo C10. Graduated metering valves sit on a drilled common rail.
    // The outlet tubes share a rising top header behind the handwheels.
    function valves({ foot, turn, rod, pipe, bar, stud }) {
      for (const k of sides) foot([122 * k, -91, -29], steelBlue);
      turn([0, -89, 0], bow, [[-208, 24], [-192, 36], [-174, 36], [-168, 29],
        [168, 29], [174, 36], [192, 36], [208, 24]], [alloy, bright, gold, brine, gold, bright, alloy, hull]);
      bar([-152, -42], [153, -42], 24, -45, 28, steelBlue);
      const header = [];
      for (let i = 0; i < 4; i++) {
        const z = i * 95 - 142, h = 3 + i * 32;
        turn([z, 0, 0], up, [[-89, 24], [-68, 34], [-48, 34], [-43, 26], [h, 26],
          [h + 8, 39], [h + 36, 39], [h + 48, 22], [h + 63, 16]],
          [cobalt, alloy, gold, metal, bright, brine, steelBlue, gold, hull], 10);
        const c = [z, h + 18, 30];
        turn(c, out, [[-24, 21], [10, 25], [19, 26], [22, 16]], [alloy, copper, gold, trim], 10);
        rod([z - 29, h + 6, 51], [z + 29, h + 30, 51], 8, cyan, 7);
        stud([z, h + 18, 56], 8);
        header.push([z, h + 53, -3]);
      }
      pipe(header, 11, copper);
      pipe([[142, 135, -3], [176, 142, -3], [188, 130, -3],
        [188, -36, -3], [176, -62, -3], [146, -79, -3]], 12, gold);
    }

    // Cryo C11. A tapered air chest. Each shutter steps farther out
    // towards the air stream, with a pivot shaft at the fold.
    function airChest({ foot, plate, extrude, bar, pipe, rod, stud }) {
      const edge = [[-191, -72], [-158, -117], [137, -117], [195, 59], [152, 108], [-66, 126]];
      plate(edge, -74, 9, inset, steelBlue);
      for (const k of sides) {
        foot([109 * k, -86, -49], cobalt);
        pipe([[126 * k, -82, -16], [162 * k, -119, -16], [204 * k, -119, -16],
          [222 * k, -92, -16], [222 * k, -12, -16], [185 * k, 14, -16], [113 * k, 14, -16]],
          14, copper);
      }
      for (let j = 0; j < 5; j++) {
        const a = -160 + 24 * j, b = 139 + j * 7, h = -89 + j * 41;
        rod([a - 11, h + 11, 12], [b + 14, h + 11, 12], 8, metal, 6);
        extrude([[a, h + 12, 4], [b, h + 12, 4], [b - 7, h - 9, 61],
          [a - 11, h - 9, 61]], [0, 8, 1], j % 2 ? ice : cyan, cobalt);
      }
      edge.forEach((v, i) => {
        bar(v, edge[(i + 1) % edge.length], 18, -33, 48, cobalt, alloy);
        stud([...v, 49], 8);
      });
    }

    // Cryo C12. Three accumulator diaphragms around a central regulator.
    // Staggering their depths leaves room for the brass ring manifold.
    function accumulator({ foot, turn, plate, bar, pipe, stud }) {
      foot([0, -73, -52], cobalt);
      const axes = ring(3, a => a + Math.PI / 2);
      plate(axes.map(a => polar(a, 135)), -61, -9, steelBlue, graphite);
      for (const [j, a] of axes.entries()) {
        const pos = polar(a, 103), depth = j * 11;
        turn(pos, out, [[-75, 38], [-53, 65], [-29, 68], [-25, 73], [5, 73], [9, 68],
          [26 + depth, 65], [43 + depth, 48], [48 + depth, 29], [47 + depth, 19]],
          [metal, steelBlue, bright, cyan, alloy, j === 0 ? brine : cobalt, metal, bright, gold, hull], 14);
        stud(add(pos, [0, 0, 49 + depth]), 11);
        for (const t of [-1, 1]) {
          bar(radial(a, 49, 25 * t), radial(a, 93, 68 * t), 13, -31, 31, alloy);
        }
        pipe(arc(8, t => polar(a + .48 + t * 1.14, 111 + Math.sin(t * Math.PI) * 17, -8)), 13, copper);
      }
      turn([0, 0, 0], out, [[-58, 36], [46, 41], [56, 35], [56, 27], [42, 19]],
        [alloy, gold, bright, graphite, ice], 10);
    }

    // Frost F14. A flat copper evaporator with sprung radial clips.
    // The inner end feeds a bulkhead union, the outer end a dryer.
    function spiral({ foot, turn, bar, rod, pipe, stud }) {
      foot([-69, -79, -31], steelBlue);
      foot([131, -74, -25], teal);
      turn([-45, 0, 0], out, [[-58, 94], [-46, 134], [-17, 139], [0, 139],
        [3, 127], [-11, 121]], [alloy, steelBlue, teal, bright, metal, hull], 18);
      const end = -.44, turns = 4;
      const coil = arc(turns * 11, t => add([-45, 0, 3], polar(end + t * turns * tau, 23 + t * 95)));
      pipe(coil, 9, copper, 6);
      for (const a of ring(4, a => a + .68)) {
        const tip = add([-45, 0, 0], polar(a, 131));
        bar([-45, 0], tip, 11, 8, 20, alloy);
        stud([tip[0], tip[1], 21], 9);
      }
      rod([-45, 0, -12], [-45, 0, 32], 26, gold, 8);
      turn([141, 0, 0], up, [[-132, 21], [-103, 37], [-64, 37], [-57, 29],
        [64, 29], [73, 37], [106, 37], [118, 22]], [alloy, bright, cobalt, teal, gold, metal, bright, trim]);
      pipe([coil.at(-1), [78, -21, 21], [109, -12, 21], [141, -12, 5]], 11, gold);
      pipe([[141, 101, 0], [141, 131, 0], [121, 145, 0], [69, 145, 0],
        [51, 135, 0], [32, 90, 0]], 13, teal);
    }

    // Boreal B17. A canted fan pivots between two cheeks. Two guard
    // rails meet just ahead of the spinner and tie into the pivot pins.
    function pivot({ foot, fan, bar, plate, turn, rod, pipe, stud }) {
      fan([0, 7, 42], [0, .41, 1], 141, 6, cobalt, mint);
      bar([-173, -116], [173, -116], 33, -49, 18, steelBlue, alloy);
      for (const k of sides) {
        const z = 167 * k;
        foot([z, -107, -28], steelBlue);
        plate([[z - 24, -127], [z + 24, -127], [z + 17, 34], [z - 17, 34]], -39, 51, brine, hull);
        turn([z, 4, 17], [k, 0, 0], [[-51, 15], [-14, 23], [12, 24],
          [16, 33], [36, 33], [43, 26]], [metal, gold, alloy, cobalt, bright, trim], 10);
        stud([z + 43 * k, 4, 17], 12, [k, 0, 0]);
        const guard = arc(12, t => {
          const a = Math.PI * t;
          return [170 * Math.cos(a), 86 * k * Math.sin(a) + 4, 48 + (63 - 38 * k) * Math.sin(a)];
        });
        pipe(guard, 8, bright, 6);
      }
      rod([0, -89, 150], [0, 92, 72], 8, gold, 6);
      stud([0, 3, 113], 13);
    }

    // Tundra T18. A stepped dry cooler with long and short cores, each
    // fed through a drilled cover, inside a single square copper return.
    function dryCooler({ foot, plate, bar, rod, pipe, turn, stud }) {
      for (const k of sides) {
        const z = k * 83, h = k === 1 ? 122 : 53;
        foot([z, -87, -29], alloy);
        const edge = [[z - 71, -106], [z + 71, -106], [z + 71, h - 26],
          [z + 46, h], [z - 46, h], [z - 71, h - 26]];
        plate(edge, -59, 13, graphite, steelBlue);
        edge.forEach((v, i) => bar(v, edge[(i + 1) % edge.length], 14, -29, 42, orange, alloy));
        for (let j = -2; j <= 2; j++) {
          for (let y = -75; y < h - 15; y += 31) {
            const s = z + 24 * j;
            rod([s, y, 5], [s, y, 32], 11, j % 2 ? alloy : bright, 6, 8);
          }
        }
        for (const i of [0, 1, 3, 4]) stud([...edge[i], 43], 8);
        turn([z, h, -9], up, [[-19, 21], [9, 29], [24, 29], [32, 19]],
          [steelBlue, metal, gold, trim], 10);
      }
      pipe([[-83, 74, -9], [-83, 107, -9], [-72, 131, -9], [-23, 154, -9],
        [42, 154, -9], [83, 141, -9]], 13, copper);
      pipe([[-126, -19, -11], [-184, -19, -11], [-201, -38, -11],
        [-201, -103, -11], [-181, -126, -11], [176, -126, -11], [199, -105, -11],
        [199, -40, -11], [181, -16, -11], [139, -16, -11]], 17, gold);
    }

    // Brine B19. A countercurrent heat exchanger. Interleaved banks
    // carry hot and cold coolant across opposite faces of the core.
    function lattice({ foot, turn, bar, pipe, rod, stud }) {
      for (const k of sides) {
        const z = 167 * k;
        foot([z, -82, -23], violet);
        turn([z, 0, 0], up, [[-135, 23], [-126, 41], [-87, 41], [-82, 33],
          [82, 33], [87, 42], [121, 42], [135, 27]],
          [bright, violet, gold, alloy, gold, violet, bright, steelBlue], 10);
        rod([-171, 94 * k, -6], [171, 94 * k, -6], 21, steelBlue);
        bar([-167, k * 112], [167, k * 112], 12, 9, 23, bright);
        for (const h of [-94, 94]) stud([z, h, 42], 13);
        for (let i = 0; i < 5; i++) {
          const a = i * 58 - 116;
          const pt = (s, y) => [a + s * k, y, 19 * k];
          pipe([pt(-27, -98), pt(-27, -63), pt(27, 63), pt(27, 98)], 13,
            k > 0 ? copper : cyan, 7);
        }
      }
      rod([-166, 0, 0], [166, 0, 0], 10, metal, 6);
      pipe([[-167, 107, 5], [-167, 143, 5], [-161, 156, 5], [-117, 156, 5],
        [-86, 145, 5], [-71, 107, 5]], 11, gold);
    }

    // Blizzard B22. An exposed regulator spring on an inclined relief
    // valve. The vertical feed cylinder ends in a polished glass cap.
    function relief({ foot, turn, bar, pipe, rod, stud }) {
      foot([116, -104, -25], brine);
      foot([-74, -104, -25], cobalt);
      bar([-137, -109], [155, -109], 44, -51, 41, cobalt, hull);
      const axis = [-.34, 1, 0];
      turn([-55, 0, 0], axis, [[-139, 34], [-115, 59], [-78, 59], [-64, 42], [-48, 42],
        [-41, 22], [83, 22], [88, 85], [111, 85], [116, 68], [159, 38], [169, 23]],
        [steelBlue, gold, alloy, cobalt, metal, steelBlue, alloy, bright, brine, cobalt, metal, hull], 14);
      const spring = arc(59, t => {
        const a = 5 * tau * t, s = 47 * Math.cos(a), h = 146 * t - 55;
        return [-55 + (s - .34 * h) * .947, (h + .34 * s) * .947, 47 * Math.sin(a)];
      });
      pipe(spring, 9, copper, 6);
      turn([115, 0, 0], up, [[-122, 34], [-56, 44], [-44, 35], [42, 35],
        [53, 49], [68, 49], [83, 44], [96, 29], [102, 14]],
        [alloy, bright, teal, metal, cobalt, bright, mint, ice, bright], 12);
      rod([91, 61, 38], [139, 61, 38], 9, bright, 6);
      for (const z of [-92, 59, 134]) stud([z, -109, 41]);
      pipe([[115, -45, 0], [162, -45, 0], [181, -35, 0], [188, 9, 0],
        [179, 32, 0], [149, 51, 0]], 13, gold);
      pipe([[95, 82, 0], [57, 91, 0], [11, 92, 0], [-32, 104, 0]], 14, teal);
    }

    // Petal P23. A low swept intake folds into a tall return elbow.
    // The lip and throat have different centres, leaving a deep recess
    // around the guide vanes and an exposed seam on the trailing edge.
    function ram({ m, at, foot, rod, pipe, plate, turn, stud }) {
      foot([116, -74, -24], steelBlue);
      foot([-106, -83, -33], brine);
      const aperture = [[-186, -48], [-142, -121], [113, -102], [181, 7],
        [134, 133], [61, 118], [-141, 23]];
      const loops = [[.59, 49, -74], [.96, 0, 7], [1, 0, 41], [.95, 0, 56],
        [.84, 0, 57], [.67, 25, -13]].map(([r, z, d]) => aperture.map(([s, h]) => [s * r + z, h * r, d]));
      m.face(loops[0].map(at), hull, [-1, 0, 0]);
      const paints = [steelBlue, teal, bright, mint, brine];
      for (let j = 0; j < paints.length; j++) {
        const a = loops[j], b = loops[j + 1];
        for (let i = 0; i < a.length; i++) {
          const next = (i + 1) % a.length;
          m.face([a[i], b[i], b[next], a[next]].map(at), paints[j]);
        }
      }
      m.face(loops.at(-1).map(at), inset, [1, 0, 0]);
      for (let j = 0; j < 5; j++) {
        const z = j * 48 - 97;
        const upper = 16 + 22 * j;
        plate([[z - 11, -92], [z + 2, -92], [z + 22, upper], [z + 12, upper]],
          -34, 41, j % 2 ? alloy : bright, steelBlue);
      }
      for (const [s, h] of aperture) stud([s * .9, h * .9, 57], 7);
      turn([133, -4, -26], up, [[-125, 36], [-98, 56], [-75, 43],
        [121, 34], [134, 48], [158, 47], [166, 35]], [alloy, gold, steelBlue, gold, teal, bright, hull], 10);
      rod([-143, -78, -16], [144, -65, -16], 27, alloy);
      pipe([[133, 138, -27], [78, 138, -27], [-124, 61, -27],
        [-154, 43, -27], [-164, 0, -27], [-137, -27, -16]], 14, copper);
    }

    // Rime R26. The six lobes distribute return water in three pairs.
    // A bronze bypass links each pair around the central turbine.
    function distributor({ foot, fan, turn, rod, bar, pipe, stud }) {
      for (const k of sides) foot([69 * k, -91, -46], brine);
      turn([0, 0, 0], out, [[-75, 88], [-54, 118], [-29, 122], [-16, 105], [5, 96]],
        [alloy, brine, bright, cobalt, hull], 18);
      fan([0, 0, 58], out, 93, 10, cobalt, ice);
      for (const [i, a] of ring(6, a => a).entries()) {
        const at = (r, b = 0, d = 0) => radial(a, r, b, d);
        bar(at(61), at(153), 56, -52, 16, steelBlue, alloy);
        turn(at(135), out, [[-67, 24], [-45, 37], [15, 37], [24, 43],
          [43, 42], [57, 34], [57, 21], [45, 19]],
          [alloy, brine, bright, i % 2 ? teal : cobalt, metal, cyan, steelBlue, trim], 10);
        stud(at(135, 0, 46), 11);
        rod(at(76, 0, 33), at(106, 0, 30), 10, gold);
        const line = arc(10, t => polar(a + t * tau / 6, 141 + 31 * Math.sin(t * Math.PI), -7));
        pipe(line, 12, i % 2 ? teal : copper);
      }
    }

    // Hull station, vertical datum and stand-off from the waist rail.
    const drawings = [
      null,
      [-129, 505, 94, crossflow], [-814, 343, 170, condenser],
      [1160, 564, 210, scoop], [204, 591, 185, stack],
      [782, 567, 232, butterfly], [-189, 567, 132, helix],
      [21, 591, 138, turbine], [-849, 343, 174, rake],
      [1249, 565, 214, honeycomb], [-44, 592, 123, scimitar],
      [-754, 345, 170, braid], [167, 570, 195, planetary],
      [1045, 551, 207, gills], [-77, 582, 147, vee],
      [-887, 344, 185, eductors], [1011, 573, 205, diamond],
      [179, 608, 186, receivers], [-123, 567, 145, sunburst],
      [858, 539, 223, shell], [-44, 519, 144, fork],
      [1130, 562, 218, trumpets], [66, 596, 189, cages],
      [-154, 611, 135, petals], [-765, 344, 171, diffuser],
      [979, 559, 209, harp], [169, 609, 182, trident],
      [1051, 559, 205, biplane], [45, 593, 192, annulus],
      [81, 572, 183, glacier],
    ];
    // The primary loop retains its original centre and service view.
    // Each second loop has a separate station, standoff and inspection mark.
    const returns = {
      2: [109, 598, 182, expansion, 1.24, .33],
      4: [-133, 597, 171, scroll, 1.873, .319],
      6: [107, 596, 153, chevrons, 1.952, .39],
      9: [-117, 632, 219, basket, 1.18, .388],
      10: [112, 594, 188, valves, 1.922, .276],
      11: [-19, 602, 164, airChest, 1.225, .358],
      12: [-151, 589, 207, accumulator, 1.293, .278],
      14: [157, 604, 163, spiral, 1.86, .331],
      17: [-99, 593, 195, pivot, 1.25, .48],
      18: [123, 581, 169, dryCooler, 1.972, .29],
      19: [-116, 602, 175, lattice, 1.179, .319],
      22: [-143, 591, 182, relief, 1.892, .29],
      23: [134, 579, 198, ram, 1.21, .29],
      26: [-125, 629, 187, distributor, 1.809, .318],
    };
    (race.partSides ??= {}).cooling = drawings.map((_, n) => {
      if (!returns[n]) return;
      const [z, y, depth, , angle, pitch] = returns[n];
      return [[-.68 - depth / 1000, .66 + y / 1000, z / 1000, -angle, pitch]];
    });
    const build = (mesh, mount, drawing, id, bank) => drawing[3](fixture(mesh, mount, id, drawing, bank));
    const one = (mesh, mount, level, id) => build(mesh, mount, drawings[level], id, returns[level] ? 1 : 0);
    const other = mirror((mesh, mount, level, id) => build(mesh, mount, returns[level], id, -1));
    const twin = pair(one);
    return (mesh, mount, level, id) => {
      if (!returns[level]) return twin(mesh, mount, level, id);
      one(mesh, mount, level, id);
      other(mesh, mount, level, id);
    };
  };

  (race.partViews ??= {}).cooling = [
    null,
    [1.24, 1.37, 1.556, 1.142, -0.136, 0.313, 0.78],
    [1.14, 1.62, 1.434, 0.988, -0.784, 0.343, 0.99],
    [0.89, 1.66, 1.712, 1.234, 1.263, 0.444, 0.932],
    [1.96, 1.74, 1.809, 1.227, 0.228, 0.342, 0.83],
    [-1.36, 1.81, 1.766, 1.212, 0.787, 0.315, -0.91],
    [1.24, 1.68, 1.747, 1.224, -0.212, 0.376, 0.78],
    [1.98, 1.62, 1.908, 1.216, 0.02, 0.354, 0.78],
    [-1.12, 1.78, 1.538, 0.985, -0.8, 0.331, -1],
    [1.22, 1.65, 1.704, 1.247, 1.3, 0.423, 0.93],
    [1.85, 1.75, 1.746, 1.233, -0.023, 0.366, 0.78],
    [1.88, 1.74, 1.375, 0.999, -0.759, 0.386, 1.02],
    [1.36, 1.72, 1.701, 1.222, 0.154, 0.339, 0.84],
    [-1.23, 1.81, 1.891, 1.221, 1.124, 0.37, -0.9],
    [1.22, 1.69, 1.973, 1.207, -0.111, 0.314, 0.79],
    [1.41, 1.55, 1.325, 1, -0.899, 0.357, 1.01],
    [-1.75, 1.573, 1.72, 1.241, 1.065, 0.378, -0.92],
    [1.15, 1.81, 1.88, 1.249, 0.169, 0.335, 0.84],
    [1.88, 1.73, 1.778, 1.215, -0.103, 0.347, 0.79],
    [1.31, 1.64, 1.61, 1.189, 0.887, 0.381, 0.93],
    [-1.03, 1.453, 1.706, 1.142, -0.049, 0.365, -0.8],
    [1.02, 1.73, 1.59, 1.231, 1.231, 0.395, 0.947],
    [1.09, 1.71, 1.789, 1.239, 0.103, 0.337, 0.9],
    [1.74, 1.72, 1.611, 1.231, -0.139, 0.383, 0.78],
    [-1.87, 1.77, 1.393, 0.986, -0.769, 0.399, -1],
    [-1.26, 1.71, 1.794, 1.237, 1.029, 0.354, -0.92],
    [1.17, 1.72, 1.733, 1.255, 0.173, 0.387, 0.84],
    [1.86, 1.9, 1.8, 1.221, 1.123, 0.364, 0.92],
    [1.24, 1.93, 1.779, 1.228, 0.037, 0.32, 0.85],
    [-1.367, 1.72, 1.884, 1.234, .069, .369, -.899],
  ];
})();
