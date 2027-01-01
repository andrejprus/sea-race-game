(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { palette: p, nozzleDepth, add, sub, mul, mix, unit } = tools;
  const { hull, trim, bright, metal, carbon, graphite, inset, rubber, enamel } = p;
  const tau = 2 * Math.PI;
  const sides = [-1, 1];
  const up = [0, 1, 0], aft = [0, 0, -1];
  const samples = (n, fn) => Array.from({ length: n + 1 }, (_, j) => fn(j / n));
  const circle = (n, fn) => Array.from({ length: n }, (_, j) => fn(j * tau / n));
  const power = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);

  // The workshop dimensions are millimetres from the transom. Water uses
  // the same pairs of delivery ports as the castings, in hull metres.
  const outlets = [
    null, null,
    [315, 58, 201], [290, 12, 168], [264, 88, 237], [339, 53, 125],
    [292, -32, 329], [354, 24, 234], [248, 97, 202], [275, 90, 273],
    [333, 14, 301], [244, -47, 151], [341, 27, 249], [331, 68, 294],
    [317, -78, 169], [299, 74, 209], [286, -4, 269], [341, 16, 218],
    [251, -80, 290], [346, 107, 292], [280, 150, 310], [241, -22, 243],
    [339, -25, 197], [321, -16, 320], [350, 63, 190], [282, 38, 318],
    [187, 155, 306], [326, -52, 253], [309, 48, 313], [303, 83, 336],
  ];
  race.pumpOutlets = outlets.map((v) => v && v.map((d) => d * .001));

  // Stay below the high boarding platform. A steep view would hide the
  // low discharge ducts behind the spoiler or a raised braking bucket.
  (race.partViews ??= {}).pump = [
    null,
    [-3.018, 1.26, .877, .681, -1.751, .384, 0],
    [2.841, 1.67, .917, .689, -1.778, .446, 0],
    [-2.971, 1.72, 1.136, .655, -1.844, .466, 0],
    [2.786, 1.67, .895, .713, -1.817, .409, 0],
    [-2.861, 1.78, 1.146, .699, -1.813, .421, 0],
    [2.908, 1.65, .861, .659, -1.892, .425, 0],
    [-2.937, 1.802, .938, .731, -1.822, .432, 0],
    [3.066, 1.585, .883, .681, -1.906, .393, 0],
    [-2.811, 1.701, .902, .689, -1.846, .413, 0],
    [2.834, 1.896, 1.047, .678, -1.865, .422, 0],
    [-2.789, 1.565, .909, .665, -1.884, .401, 0],
    [3.112, 1.615, .868, .679, -1.909, .461, 0],
    [-2.953, 1.909, .957, .702, -1.875, .433, 0],
    [2.825, 1.796, .972, .661, -1.861, .431, 0],
    [-2.868, 1.597, 1.101, .74, -1.861, .404, 0],
    [2.872, 1.731, .884, .691, -1.877, .443, 0],
    [-2.91, 1.842, 1.107, .655, -1.843, .442, 0],
    [2.928, 1.582, .849, .731, -1.875, .461, 0],
    [-2.884, 1.85, .898, .698, -1.892, .429, 0],
    [2.899, 1.719, .926, .768, -1.878, .405, 0],
    [-3.082, 1.566, .889, .678, -1.898, .411, 0],
    [2.752, 1.689, .912, .733, -1.834, .457, -.014],
    [2.957, 1.746, .903, .705, -1.876, .436, 0],
    [-2.843, 1.834, 1.037, .69, -1.883, .427, 0],
    [2.856, 1.68, .883, .754, -1.891, .441, 0],
    [-3.025, 1.607, .924, .732, -1.92, .399, 0],
    [2.887, 1.817, .988, .715, -1.897, .444, 0],
    [-2.902, 1.773, .893, .745, -1.869, .439, 0],
    [2.945, 1.688, .963, .729, -1.893, .417, 0],
  ];

  tools.pumpParts = ({
    hose, pair, impeller, alloy, gold, copper, ice, cobalt, cyan, pink, violet, teal,
    amber, scarlet, mint, orange,
  }) => (mesh, mount, level) => {
    const scale = mount.pumpScale, twin = mount.pump.length === 2;
    const reach = (92 + 1000 * nozzleDepth(level)) * scale;
    const width = twin ? 164 : 96;
    const [x, y, d] = outlets[level] ?? [];
    const mm = ([a, b, c]) => [a * .001, b * .001, -c * .001];
    const pos = ([a, b, c]) => [a * .001, b * .001, mount.stern - c * .001];
    const both = (build) => pair(build)(mesh);
    const rod = (a, b, r, color, end = r, n = 8) =>
      mesh.tube(pos(a), pos(b), r * .001, color, n, end * .001);
    const line = (path, r, color, n = 7) => hose(mesh, path.map(pos), r * .001, color, n);
    const plate = (points, delta, face, edge = hull) => mesh.extrude(points.map(pos), mm(delta), face, edge);
    const cap = ([a, b, c], r, ring = metal) => {
      rod([a, b, c - 7], [a, b, c + 1], r, ring, r * .92, 12);
      rod([a, b, c], [a, b, c + 5], r * .62, bright, r * .55, 6);
    };
    const piston = (a, b, r, paint) => {
      const along = (u) => mix(a, b, u);
      rod(a, b, r * .56, bright);
      rod(a, along(.66), r, paint, r * .92, 10);
      rod(along(.06), along(.154), r * 1.059, trim);
      rod(along(.55), along(.632), r * 1.023, metal);
      rod(along(.635), along(.699), r * .89, rubber, r * .71);
    };
    const crossbar = (span, height, depth, r, color) =>
      rod([-span, height, depth], [span, height, depth], r, color, r, 12);

    // Independent inside, outside and bevel surfaces retain the hard edge
    // of a machined lip. The same loft can close on itself to form a shroud.
    function loft(rings, paints, closed = false) {
      for (let i = 1; i < rings.length; i++) mesh.grid([rings[i - 1], rings[i]], paints[i - 1], null, true);
      if (closed) mesh.grid([rings.at(-1), rings[0]], paints.at(-1), null, true);
    }
    function hoop(contour, radius, depth, paint, edge, n = 24) {
      const ring = (w, c) => circle(n, (a) => pos(contour(a, w, c)));
      loft([ring(radius, -depth), ring(radius, depth), ring(-radius, depth), ring(-radius, -depth)],
        [edge, paint, carbon, metal], true);
    }

    // A round inlet bolts over the stock sleeve. Each side branch starts
    // at its own transom flange, bends away and then straightens at the
    // water outlet. Width, height, arc count and corner profile are chosen
    // independently for both stages. A dark inner taper leads to a stator.
    function duct(a, b, c, [w, h, n, exponent = 1], body, paint, seal, rotor, primary) {
      const s = primary ? scale : 1;
      const inlet = primary ? a : Math.max(243, Math.min(290, a));
      const originY = primary ? b : 49;
      const root = primary ? 59 * s : -13;
      const base = (primary ? 105 : 63) * s;
      const rear = (z, r) => circle(n, (t) => pos([inlet + r * Math.cos(t), originY - r * Math.sin(t), z]));
      const lip = (z, r) => circle(n, (t) => pos([
        a + w * r * s * power(Math.cos(t), exponent),
        b - h * r * s * power(Math.sin(t), exponent), z,
      ]));
      const shoulder = primary ? 146 * s : 39;
      const neck = c - (primary ? 35 : 22) * s;
      const throat = c - (primary ? 59 : 47) * s;
      const start = rear(shoulder, base), end = lip(neck, 1.025);
      loft([rear(root, base * .94), rear(root + 10, base * 1.041), rear(root + 28, base * 1.041), start],
        [rubber, paint, alloy]);
      // Cast flat-faced ducts have longitudinal runners. The flexible
      // sleeve in a moving yoke has two raised compression rings instead.
      // Interpolate the actual sections so all bands follow the taper.
      const section = (t, r) => {
        const centre = pos([inlet + t * (a - inlet), originY + t * (b - originY), shoulder + t * (neck - shoulder)]);
        return start.map((v, i) => mix(centre, mix(v, end[i], t), r));
      };
      if (primary && [4, 9, 12, 20, 23, 24, 26].includes(level)) {
        const turns = [start];
        for (const k of [.41, .68]) {
          turns.push(section(k, 1), section(k + .05, 1.071), section(k + .13, 1.071), section(k + .16, 1));
        }
        loft([...turns, end], [body, rubber, paint, metal, graphite, rubber, paint, metal, body]);
      } else if (exponent < .8 || (primary && [19, 21, 25].includes(level))) {
        loft([start, end], body === hull ? [trim] : [body]);
        const from = section(.13, .982), to = section(.959, .982);
        for (let j = 0; j < n; j += n >= 12 ? 2 : 1)
          mesh.tube(from[j], to[j], .007 * s, j % 4 ? alloy : paint, 5, .004 * s);
      } else if ((primary && level !== 1 && level !== 6) || (!primary && c > 198 && level !== 16)) {
        loft([start, section(.51, 1), section(.55, 1.053), section(.684, 1.053), section(.72, 1), end],
          [body, metal, primary ? paint : alloy, metal, body]);
      } else {
        loft([start, end], [body]);
      }
      const bore = lip(throat, .757);
      loft([end, lip(c - 19 * s, 1.065), lip(c - 8 * s, 1.06), lip(c - 4 * s, 1),
        lip(c, .983), lip(c, .829), lip(c - 6 * s, .794), bore],
        [metal, paint, bright, carbon, seal, metal, graphite]);
      mesh.face(bore, inset, aft);
      const r = Math.min(w, h) * s;
      if (rotor > 0) {
        impeller(mesh, pos([a, b, throat + 1]), aft, r * .77 * .001, rotor, paint);
      } else {
        const axis = (z) => [a, b, z];
        for (const t of [0, tau / 3, 2 * tau / 3]) {
          rod(axis(throat + 6), [a + r * .88 * Math.cos(t), b + r * .88 * Math.sin(t), throat - 1],
            r * .089, alloy, r * .051, 5);
        }
        rod(axis(throat - 2), axis(c - 14 * s), r * .27, paint, r * .161, 10);
        rod(axis(c - 15 * s), axis(c + (rotor < 0 ? 21 : -6) * s), r * .164, bright, r * .041);
      }
    }

    function cast(main, branch, body, paint, seal, rotor = 0, stator = 0) {
      for (const offset of mount.pump) duct(1000 * offset, 17, reach, main, body, paint, seal, rotor, true);
      if (branch) both(() => duct(x, y, d, branch, body, paint, seal, stator, false));
    }

    switch (level) {
      case 1: { // Sport. A split clamp with two pierced, triangulated ears.
        cast([87, 87, 20], null, carbon, scarlet, bright, 6);
        both(() => {
          const hinge = [width + 54, 57, 123];
          rod([width - 22, -9, 94], hinge, 22, alloy, 18);
          rod([width - 45, 80, 88], hinge, 13, metal);
          rod([width + 53, 56, -14], hinge, 20, graphite, 23);
          cap([width + 54, 57, 138], 22, scarlet);
          piston(hinge, [width - 19, 17, reach - 33], 13, scarlet);
        });
        for (const offset of mount.pump) {
          const rim = (t, r, z) => [1000 * offset + r * scale * Math.cos(t), 17 + r * scale * Math.sin(t), z * scale];
          for (let j = 0; j < 8; j++) {
            const t = (j + .5) * tau / 8;
            rod(rim(t, 103, 105), rim(t, 90, 189), 6 * scale, metal, 4 * scale, 6);
          }
        }
        break;
      }
      case 2: { // The two broad, racetrack-shaped side nozzles use a common lower beam.
        cast([72, 96, 16, .77], [88, 58, 16, .47], cobalt, enamel, cyan);
        crossbar(374, -23, 132, 19, metal);
        both(() => {
          plate([[184, -26, 113], [371, -26, 112], [406, -26, 155], [371, -26, 188], [234, -26, 171]],
            [0, 21, 0], cobalt, carbon);
          rod([244, -12, 171], [367, -12, 184], 7, ice);
          for (const shift of [-42, 42]) {
            rod([x + shift, 112, 163], [x + shift, 118, 89], 9, metal);
            cap([x + shift, 111, 169], 10);
          }
          plate([[x - 3, 14, 166], [x - 3, 105, 166], [x - 3, 104, 194], [x - 3, 14, 194]],
            [6, 0, 0], bright, alloy);
        });
        break;
      }
      case 3: { // A flared race diffuser with four fences and rising outer cheeks.
        cast([107, 71, 16, .43], [71, 54, 12, .48], graphite, gold, bright, 7);
        both(() => {
          plate([[0, -101, 51], [274, -101, 27], [421, -101, 112], [407, -101, 305],
            [101, -101, 336], [0, -101, 309]], [0, 18, 0], alloy, gold);
          for (const a of [198, 379]) {
            plate([[a, -95, 78], [a, 19, 54], [a, 41, 136], [a, -41, 297], [a, -96, 318]],
              [16, 0, 0], carbon, graphite);
            rod([a + 9, 37, 136], [a + 9, -42, 297], 8, gold, 6);
          }
          rod([302, -88, 82], [283, 11, 64], 26, hull, 18);
          rod([91, -89, 324], [364, -89, 299], 8, amber);
          for (const a of [132, 246, 342]) {
            rod([a, -93, 249], [a, -79, 249], 11, graphite, 9, 6);
            rod([a, -81, 249], [a, -76, 249], 6, bright, 5, 6);
          }
        });
        break;
      }
      case 4: { // Vectoring yoke. One hydraulic servo rotates both trunnions.
        cast([91, 91, 20], [56, 70, 12], hull, cyan, ice);
        const arm = width + 35;
        both(() => {
          rod([width - 39, 16, reach - 87], [arm + 22, 16, reach - 87], 33, metal);
          plate([[arm, -26, 111], [arm, 69, 139], [arm, 104, reach - 79], [arm, 39, reach - 26],
            [arm, -26, reach - 40]], [21, 0, 0], cobalt, alloy);
          rod([arm + 10, 87, reach - 73], [98, 141, reach - 89], 16, cyan, 21);
          cap([arm + 11, 16, reach - 29], 17, cobalt);
        });
        crossbar(111, 141, reach - 89, 19, cyan);
        piston([294, -4, 17], [arm + 17, -11, reach - 58], 21, copper);
        line([[296, 50, 39], [324, 2, 55], [331, -28, 83], [301, -51, 109], [241, -36, 134]],
          10, rubber);
        break;
      }
      case 5: { // Bronze cavitator with a projecting centrebody and slotted anti-ventilation lid.
        cast([78, 82, 16], [68, 61, 8], alloy, copper, gold, -1);
        both(() => {
          plate([[0, 163, 126], [206, 163, 97], [269, 163, 168], [190, 163, 307], [0, 163, 344]],
            [0, 18, 0], carbon, copper);
          for (const a of [49, 112, 175]) {
            plate([[a - 18, 181, 133], [a + 22, 181, 139], [a + 14, 181, 243], [a - 17, 181, 263]],
              [0, 5, 0], inset, metal);
            for (const z of [157, 188, 219]) rod([a - 19, 185, z], [a + 17, 185, z + 4], 5, copper);
          }
          plate([[181, 172, 119], [181, 172, 292], [181, -73, 214], [181, -119, 106], [181, -11, 52]],
            [19, 0, 0], trim, alloy);
          rod([190, -79, 140], [width - 31, 5, 171], 21, metal);
          rod([188, 135, 250], [57, 163, 325], 12, bright);
        });
        break;
      }
      case 6: { // Turbojet. Overlapping exhaust petals narrow around an axial impeller.
        cast([84, 84, 20], [73, 73, 12], carbon, teal, mint, 9, 6);
        for (const centre of mount.pump) {
          const at = (a, r, h) => [centre * 1000 + r * scale * Math.cos(a),
            17 + r * scale * Math.sin(a), reach - h * scale];
          for (let j = 0; j < 10; j++) {
            const t = tau * j / 10;
            plate([at(t - .3, 98, 167), at(t + .3, 98, 167), at(t + .237, 87, 30), at(t - .237, 87, 30)],
              [13 * scale * Math.cos(t), 13 * scale * Math.sin(t), 0], j % 2 ? alloy : bright, teal);
          }
        }
        both(() => {
          rod([x - 3, 4, 55], [x, -98, 264], 14, alloy);
          rod([x - 7, -99, 278], [width - 20, -17, reach - 54], 13, teal);
          rod([x, 30, 278], [width - 13, 61, reach - 91], 14, bright);
          rod([233, 74, 47], [318, 4, 238], 11, graphite);
        });
        break;
      }
      case 7: { // Comb. Splayed guide fences ride a roof above the jet.
        cast([96, 71, 8], [55, 66, 12, .68], trim, gold, bright);
        both(() => {
          plate([[0, 130, 131], [302, 130, 117], [389, 130, 191], [261, 130, 267], [0, 130, 298]],
            [0, 18, 0], gold, hull);
          for (let j = 0; j < 4; j++) {
            const a = 38 + j * 79, h = 263 - j * 32, depth = 317 - j * 21;
            plate([[a, 144, 119], [a, h - 9, 201], [a, h, 246], [a, 149, depth], [a, 132, depth - 12]],
              [16, 0, 0], j % 2 ? cobalt : hull, cobalt);
            rod([a + 9, h, 243], [a + 9, 146, depth], 7, ice, 5);
          }
          piston([314, 54, 118], [219, 136, 235], 18, alloy);
          rod([95, 137, 222], [width - 41, 54, 178], 21, alloy);
        });
        break;
      }
      case 8: { // Annular drive with a suspended stator and radial keys.
        cast([82, 82, 20], [57, 57, 12], rubber, violet, ice, 7);
        const rx = twin ? 202 : 164;
        const ring = (a, r, h) => [(rx + r) * Math.cos(a), 17 - (165 + r) * Math.sin(a), reach + h - 44];
        hoop(ring, 19, 39, violet, metal, 32);
        hoop((a, r, h) => ring(a, r - 10, h + 40), 6, 6, ice, alloy, 32);
        for (let j = 0; j < 8; j++) {
          const a = (j + .5) * tau / 8;
          const root = [(width - 34) * Math.cos(a), 17 - 57 * Math.sin(a), reach - 62];
          rod(root, ring(a + .15, -13, -12), 14, alloy, 22);
          cap(ring(a + .15, 5, 41), 10, gold);
        }
        break;
      }
      case 9: { // Pulse accumulator and twin external pressure pistons.
        cast([91, 83, 16, 1.23], [72, 59, 16], graphite, cobalt, cyan, 5);
        both(() => {
          const front = [275, -28, 54], tail = [202, -79, 284];
          piston(front, tail, 42, cobalt);
          rod(tail, [width - 22, -11, 171], 21, alloy, 15);
          cap(tail, 26, gold);
          line([[318, 85, 114], [369, 51, 142], [368, -16, 192], [307, -65, 228], [209, -77, 247]],
            15, bright);
          rod([248, 129, 153], [width - 62, 58, 252], 19, metal);
          rod([256, -46, 99], [281, 44, 64], 21, alloy);
        });
        break;
      }
      case 10: { // Pair of long rectangular tunnels with protective roof ribs.
        cast([113, 70, 16, .37], [70, 85, 16, .37], carbon, gold, amber, 0, 5);
        both(() => {
          const arch = (a, r, h) => [x + (90 + r) * power(Math.cos(a), .45),
            y - (112 + r) * power(Math.sin(a), .45), 219 + h];
          hoop(arch, 6, 103, gold, hull, 16);
          for (const j of [-71, 12, 72]) {
            hoop((a, r, h) => arch(a, r + 7, h + j), 4, 7, alloy, j === 12 ? gold : metal, 16);
          }
          for (const s of sides) {
            rod([x + 73 * s, y, 184], [x + 89 * s, y, 169], 16, alloy);
            rod([x + 67 * s, y, 270], [x + 89 * s, y, 263], 16, metal);
          }
          plate([[81, -24, 132], [260, -24, 128], [249, -24, 305], [77, -24, 214]],
            [0, 27, 0], graphite, gold);
        });
        break;
      }
      case 11: { // The vortex cage winds around the main nozzle in four smooth runs.
        cast([83, 83, 20], [54, 68, 12], hull, pink, ice, 9);
        const contour = (a, r, h) => [(width + 35 + r) * Math.cos(a),
          17 - (124 + r) * Math.sin(a), reach - 37 + h];
        hoop(contour, 13, 10, metal, pink);
        for (let j = 0; j < 4; j++) {
          const path = samples(20, (t) => {
            const a = j * tau / 4 + t * 3.38;
            return contour(a, 9 * Math.sin(Math.PI * t), (1 - t) * (176 - reach));
          });
          line(path, j % 2 ? 10 : 14, j % 2 ? bright : pink);
          rod(path[0], [path[0][0] * .53, 17 + (path[0][1] - 17) * .51, 107], 16, graphite, 23);
          cap(path.at(-1), 14, gold);
        }
        break;
      }
      case 12: { // Cruciform support. Opposing diagonal links meet on four journal bearings.
        cast([81, 81, 8], [55, 55, 8], alloy, teal, bright);
        both(() => {
          const hub = [206, 28, 309];
          for (const s of sides) {
            const end = [339, 18 + s * 159, 249];
            const centre = [width - 34, 17 - s * 57, reach - 73];
            piston(hub, end, 23, teal);
            rod(hub, centre, 19, metal, 14);
            plate([[302, 13 + s * 104, 221], [345, 13 + s * 114, 221], [374, 13 + s * 152, 221],
              [347, 13 + s * 166, 221], [305, 13 + s * 152, 221]], [0, 0, 31], teal, carbon);
            cap(end, 18, graphite);
          }
          rod(hub, [x, y, 181], 21, hull);
          cap([206, 28, 329], 33, gold);
        });
        break;
      }
      case 13: { // Quadjet. Two separately lined outlets inside each split nozzle.
        cast([106, 74, 16, .68], [77, 89, 16, .52], graphite, violet, bright);
        both(() => {
          for (const s of sides) {
            const ring = (a, r, h) => [x + (54 + r) * power(Math.cos(a), .58),
              y + s * 34 - (29 + r) * power(Math.sin(a), .58), d - 15 + h];
            hoop(ring, 6, 13, s === 1 ? ice : cyan, metal, 16);
          }
          plate([[x - 65, y - 5, d - 44], [x + 65, y - 5, d - 44],
            [x + 65, y - 5, d + 2], [x - 65, y - 5, d + 2]], [0, 10, 0], metal, violet);
          for (const s of sides) {
            const a = x + s * 86;
            plate([[a, -55, 94], [a, 86, 90], [a, 146, 202], [a, 126, 268], [a, -69, 286]],
              [s * 11, 0, 0], violet, graphite);
            rod([a, -65, 272], [x + s * 58, 1, 202], 16, alloy);
            rod([a, 137, 201], [a, 121, 272], 7, ice);
          }
          rod([274, 64, 190], [width - 29, 42, reach - 98], 22, alloy);
        });
        break;
      }
      case 14: { // Harpoon. Spearhead foils taper to an exposed pressure probe.
        cast([73, 82, 12, 1.49], [68, 51, 8], cobalt, enamel, gold, -1);
        both(() => {
          plate([[width - 19, -25, 173], [408, -25, 53], [341, -25, 157], [width - 37, -25, reach - 33]],
            [0, 29, 0], cobalt, carbon);
          rod([394, -8, 77], [width - 41, -9, reach - 42], 13, metal, 6);
          rod([312, -10, 106], [width - 24, 1, 257], 8, bright, 5);
          plate([[width - 42, 43, 175], [width - 42, 135, 103], [width - 42, 182, 135],
            [width - 42, 58, 292]], [17, 0, 0], cobalt, metal);
          rod([width - 33, 166, 151], [width - 33, 61, 305], 8, gold, 6);
        });
        break;
      }
      case 15: { // Hammer. A transverse pressure drum hangs between two forged elbows.
        cast([87, 67, 16, .55], [72, 59, 12, .58], hull, orange, bright, 6);
        crossbar(221, 175, 198, 58, alloy);
        crossbar(105, 175, 198, 62, orange);
        rod([0, 175, 237], [0, 175, 263], 42, graphite, 38, 16);
        rod([0, 175, 262], [0, 175, 269], 32, bright, 32, 16);
        rod([0, 175, 267], [0, 175, 271], 26, hull, 26, 16);
        rod([-5, 171, 271], [15, 189, 271], 4, amber, 2);
        cap([0, 175, 274], 6, metal);
        both(() => {
          for (const a of [104, 173]) rod([a - 11, 175, 198], [a + 9, 175, 198], 66, graphite, 66, 14);
          rod([236, 93, 88], [206, 147, 195], 35, carbon);
          plate([[175, 157, 167], [235, 119, 152], [251, 10, 216], [195, -26, 219], [174, 76, 195]],
            [20, 0, 0], orange, graphite);
          piston([212, 26, 202], [width - 25, -5, reach - 58], 19, orange);
          cap([210, 26, 227], 19, gold);
          rod([41, 224, 199], [39, 67, 277], 21, alloy, 15);
        });
        break;
      }
      case 16: { // Nautilus. Two growing volutes take the lower tangential feeds.
        cast([77, 79, 16], [63, 63, 16], carbon, copper, gold, 9, 7);
        both(() => {
          const spiral = (t, r, h) => {
            const a = 1.17 - t * 5.94, size = 72 + 33 * t + r;
            return [x + size * Math.cos(a), y - size * Math.sin(a), d - 56 + h];
          };
          const shell = samples(21, (t) => circle(9, (a) => {
            const r = 13 + 19 * t;
            return pos(spiral(t, r * Math.cos(a), r * Math.sin(a)));
          }));
          mesh.grid(shell, copper, null, true);
          mesh.face(shell[0], alloy, up);
          line([spiral(1, 0, 0), [239, -74, 207], [212, -71, 185], [206, -49, 143],
            [234, -12, 92], [275, 18, 72]], 31, graphite, 10);
          line(samples(21, (t) => spiral(t, 3, 10 + 20 * t)), 5, gold);
          for (const t of [.07, .27, .47, .67, .87]) {
            rod(spiral(t, 0, 2), spiral(t, 0, 19 + 19 * t), 9, alloy, 7, 6);
          }
        });
        break;
      }
      case 17: { // Ray. Two cambered, downturned lifting surfaces carry broad slot jets.
        cast([109, 68, 16, .45], [73, 53, 16, .45], teal, graphite, mint);
        both(() => {
          const rib = (a, h, start, end, thick) => [
            [a, h, start], [a, h + thick, start * .61 + end * .39],
            [a, h + 6, end], [a, h - 4, end - 2], [a, h - thick * .29, start + 35],
          ].map(pos);
          const wing = [rib(0, -49, 99, 337, 38), rib(193, -37, 45, 296, 46),
            rib(341, -51, 44, 244, 30), rib(429, -122, 136, 209, 15)];
          for (let j = 0; j < 5; j++) mesh.grid(wing.map((v) => [v[j], v[(j + 1) % 5]]),
            [alloy, teal, bright, carbon, graphite][j], j < 2 ? up : j === 2 ? aft : [0, -1, 0]);
          mesh.face(wing.at(-1), bright, [1, 0, 0]);
          line([[8, -45, 337], [193, -34, 296], [341, -47, 244], [429, -117, 209]], 7, mint);
          rod([197, -35, 213], [268, 27, 128], 18, metal);
          rod([199, -33, 194], [width - 38, 22, reach - 111], 17, alloy, 12);
        });
        break;
      }
      case 18: { // Lantern. The tall inspection well carries a strainer, safety bars and seals.
        cast([69, 92, 12, .58], [65, 69, 12], carbon, gold, amber, 6);
        const octagon = (a, r, h) => [(108 + r) * Math.cos(a), 213 - (106 + r) * Math.sin(a), 265 + h];
        hoop(octagon, 12, 62, gold, graphite, 8);
        hoop((a, r, h) => octagon(a, r - 14, h + 44), 5, 6, amber, hull, 8);
        rod([0, 213, 203], [0, 213, 229], 98, inset, 99, 8);
        for (const a of [-62, -31, 0, 31, 62]) {
          const h = 99 - Math.abs(a) * .5;
          rod([a, 213 - h, 289], [a, 213 + h, 289], 8, a ? metal : gold);
          rod([a, 171, 224], [a, 270, 224], 11, amber);
        }
        both(() => {
          piston([x, y + 34, 154], [93, 185, 225], 22, gold);
          rod([69, 143, 254], [width - 21, 64, reach - 67], 25, trim, 18);
          rod([59, 163, 211], [x, 11, 67], 15, bright);
        });
        break;
      }
      case 19: { // Jackal. Serrated guide jaws surround an eight-sided main jet.
        cast([101, 83, 8], [68, 55, 8], trim, scarlet, amber, 6);
        both(() => {
          for (const s of sides) {
            const a = width + 26;
            plate([[a, 17 + s * 32, 109], [a, 17 + s * 133, 124], [a, 17 + s * 172, 221],
              [a, 17 + s * 134, 341], [a, 17 + s * 81, 303]], [26, 0, 0], scarlet, carbon);
            for (let j = 0; j < 3; j++) {
              const h = 17 + s * (148 - j * 24), z = 339 - j * 16;
              plate([[a + 4, h, z - 38], [a + 4, h, z + 29], [a + 4, h - s * 23, z - 21]],
                [14, 0, 0], bright, bright);
            }
            rod([a + 11, 17 + s * 131, 203], [x - 23, y - 18, 173], 20, graphite, 16);
            piston([a + 13, 17 + s * 93, 148], [width - 29, 17 + s * 47, 226], 18, scarlet);
          }
          rod([width + 41, -29, 127], [width + 41, 61, 127], 25, alloy);
        });
        break;
      }
      case 20: { // Siphon. High external return bends with ferrules and a common header.
        cast([93, 93, 20], [56, 68, 12], cobalt, bright, cyan);
        both(() => {
          const path = [[259, 75, 96], [241, 161, 133], [216, 259, 173],
            [183, 302, 197], [135, 311, 216], [97, 282, 236], [79, 223, 256], [79, 70, 272]];
          line(path, 32, alloy, 10);
          line(path.map((q) => add(q, [0, 0, 29])), 7, cyan);
          for (const i of [1, 3, 6]) {
            const centre = path[i], tangent = unit(sub(path[i + 1], path[i - 1]));
            rod(sub(centre, mul(tangent, 13)), add(centre, mul(tangent, 13)), 38, cobalt, 38, 12);
            rod(centre, add(centre, mul(tangent, 6)), 39, bright, 39, 12);
          }
          rod([x, y - 27, 209], [width - 25, 11, reach - 82], 21, graphite);
        });
        crossbar(91, 187, 259, 17, carbon);
        break;
      }
      case 21: { // Matrix. Recessed hexagonal bypass cells interlock above the compact delivery block.
        cast([92, 95, 6], [59, 63, 6], graphite, orange, bright, 0, 5);
        for (let row = 0; row < 2; row++) {
          const columns = row ? 4 : 5;
          for (let j = 0; j < columns; j++) {
            const a = 77 * (j - (columns - 1) / 2), b = 151 + 65 * row, z = 261 - Math.abs(a) * .12;
            const port = (t, r, h) => [a + (46 + r) * Math.sin(t), b + (46 + r) * Math.cos(t), z + h];
            hoop(port, 5, 51, row ? metal : orange, graphite, 6);
            mesh.face(circle(6, (t) => pos(port(t, 0, -32))), inset, aft);
            rod([a, b - 39, z - 11], [a, b + 39, z - 11], 6, alloy);
          }
        }
        both(() => {
          plate([[162, 146, 195], [227, -37, 143], [270, 0, 154], [196, 159, 207]],
            [0, 0, 44], orange, graphite);
          rod([24, 158, 215], [width - 41, 57, 178], 21, alloy);
        });
        break;
      }
      case 22: { // Anvil. Offset hydraulic lift, toothed rack and two slender stay rods.
        cast([84, 98, 16, .45], [71, 54, 12], carbon, cobalt, bright, 7);
        const pin = [-222, 189, 215];
        plate([[-273, 15, 195], [-243, 244, 195], [-143, 266, 195], [-127, 44, 195],
          [-195, -83, 195]], [0, 0, 37], cobalt, graphite);
          rod([-267, 82, 181], [-253, 247, 205], 29, alloy);
        piston([-194, -61, 253], [-211, 278, 253], 32, gold);
        rod(pin, [-211, 277, 253], 28, hull);
        cap(pin, 23, bright);
        for (let j = 0; j < 5; j++) {
          const h = 47 + 35 * j;
          rod([-250, h, 202], [-287, h + 13, 266], 13, bright, 9, 6);
        }
        rod([-211, 276, 251], [41, 276, 251], 33, gold, 27);
        cap([-211, 276, 279], 23, hull);
        piston([-212, 43, 216], [-298, 4, 99], 25, metal);
        for (const s of sides) {
          rod([38, 282, 251], [width - 51, 53, 224 + s * 62], 17, metal, 23);
          rod([329, 4, 89], [width - 27, 31 * s, reach - 67], 14, alloy);
        }
        break;
      }
      case 23: { // Pincer. Articulated upper clips and wedge-shaped lower shoes.
        cast([86, 73, 16, 1.26], [72, 81, 8], scarlet, graphite, gold, 0, 7);
        both(() => {
          const pin = [266, 94, 247];
          plate([[201, 121, 218], [315, 21, 218], [347, 65, 218], [281, 171, 218], [232, 192, 218]],
            [0, 0, 45], scarlet, alloy);
          rod([234, 162, 238], [116, 244, 265], 34, graphite, 27);
          plate([[91, 207, 238], [166, 203, 238], [158, 266, 238], [105, 273, 238], [51, 245, 238]],
            [0, 0, 49], gold, scarlet);
          cap([138, 236, 288], 24, hull);
          cap([266, 94, 266], 31, gold);
          piston(pin, [width - 11, 42, reach - 93], 23, bright);
          plate([[206, -99, 52], [350, -99, 186], [383, -99, 283], [288, -99, 321], [214, -99, 270]],
            [0, 28, 0], trim, gold);
          rod([228, -87, 136], [width - 36, -21, 185], 17, alloy);
        });
        break;
      }
      case 24: { // Gyro. Counter-inclined bearing tracks on a common pitch spindle.
        cast([75, 75, 20], [61, 61, 16], graphite, cyan, ice, 8);
        const radius = width + 56;
        for (const s of sides) {
          const orbit = (a, r, h) => [(radius + r) * Math.cos(a), 17 - (146 + r) * Math.sin(a),
            reach - 118 + s * 91 * Math.sin(a) + h];
          hoop(orbit, 10, 13, s > 0 ? cyan : bright, s > 0 ? cobalt : alloy, 32);
          for (const t of [.5, 2.64, 3.64, 5.78]) cap(orbit(t, 0, 15), 10, cobalt);
        }
        both(() => {
          const at = [radius, 17, reach - 118];
          rod([width - 42, 17, at[2]], at, 21, metal, 30);
          cap(add(at, [0, 0, 23]), 29, cobalt);
          piston([342, 91, 82], at, 18, cyan);
        });
        break;
      }
      case 25: { // Kestrel. Twin swept keels, trimmed leading edges and staggered footplates.
        cast([82, 80, 8], [55, 93, 12, 1.24], cobalt, enamel, cyan, 7);
        both(() => {
          const vane = [[177, 53, 118], [199, 222, 134], [243, 316, 243], [267, 327, 323],
            [224, 52, 239]];
          plate(vane, [26, 0, 0], cobalt, alloy);
          line(vane.slice(0, 4), 9, metal);
          rod([227, 245, 216], [260, 304, 309], 16, bright, 11);
          rod([216, 186, 214], [241, 252, 278], 8, cyan, 6);
          rod([193, 81, 141], [x, 58, 181], 25, graphite);
          plate([[72, -61, 271], [249, -61, 98], [299, -61, 161], [242, -61, 288], [93, -61, 357]],
            [0, 19, 0], cobalt, carbon);
          rod([239, -23, 177], [width - 26, -21, 282], 24, alloy, 18);
        });
        break;
      }
      case 26: { // Delta. A triangular space frame around an elevated pair of ports.
        cast([88, 88, 16, 1.44], [65, 57, 8], graphite, orange, bright, 0, 5);
        const top = [0, 315, 276];
        crossbar(271, -118, 282, 21, graphite);
        both(() => {
          const foot = [261, -118, 282];
          const knuckle = [253, 155, 257];
          rod(foot, knuckle, 20, orange);
          rod(top, knuckle, 22, orange);
          rod([33, 268, 283], [161, 185, 272], 10, gold);
          rod([0, 294, 274], [35, 241, 257], 12, graphite);
          rod(foot, [width - 36, -16, reach - 119], 19, alloy);
          rod([67, 117, 153], [32, 289, 269], 17, metal);
          rod(knuckle, [x, y, d - 61], 19, alloy);
          cap([253, 155, 275], 24, hull);
          cap([261, -118, 301], 22, gold);
          for (let j = 0; j < 3; j++) {
            const a = 38 + 22 * j;
            rod([a, 157, 251], [a, 263 - 12 * j, 257], 8, metal);
          }
        });
        crossbar(154, 154, 251, 17, carbon);
        crossbar(103, 241, 257, 12, alloy);
        cap(top, 23, bright);
        break;
      }
      case 27: { // Leviathan. A fan of fluted shell plates and polished radial ribs.
        cast([102, 71, 16, .79], [78, 64, 12], hull, teal, mint, 9);
        both(() => {
          const fan = (t, r, h) => [r * Math.sin(t), 48 + r * Math.cos(t), 216 + h];
          for (let j = 0; j < 5; j++) {
            const t = j * .32, r = 271 - j * 7;
            const path = [fan(t, 71, 42), fan(t, r - 54, -78), fan(t + .122, r, -42),
              fan(t + .269, r - 9, 12), fan(t + .304, 74, 69)];
            plate(path, [0, 0, 21], j % 2 ? trim : teal, alloy);
            rod(fan(t + .15, 71, 62), fan(t + .15, r - 16, 1), 13, bright, 7);
            rod(fan(t + .094, r - 11, -17), fan(t + .252, r - 17, 26), 8, mint);
          }
          piston([x, y + 22, 126], [197, 96, 238], 25, graphite);
          rod([69, 108, 285], [width - 38, 39, 242], 26, alloy);
          rod([302, -6, 181], [width - 32, -9, reach - 124], 22, metal);
        });
        break;
      }
      case 28: { // Crown. Three hydraulic struts on a stepped forged bridge.
        cast([93, 97, 20], [78, 75, 12, .66], carbon, gold, amber, 10, 6);
        crossbar(222, 169, 236, 28, alloy);
        piston([0, 107, 197], [0, 324, 249], 41, gold);
        rod([0, 315, 247], [0, 341, 252], 36, gold, 22, 8);
        cap([0, 313, 262], 32, graphite);
        both(() => {
          const tip = [204, 274, 294];
          plate([[16, 129, 162], [189, 157, 152], [233, 217, 211], [146, 205, 251], [23, 179, 246]],
            [0, 0, 38], hull, gold);
          piston([153, 43, 141], tip, 34, gold);
          rod([201, 269, 287], [213, 302, 307], 30, gold, 14, 8);
          cap(tip, 29, copper);
          line([tip, [147, 226, 254], [72, 238, 241], [0, 311, 252]], 12, gold);
          line([[x, y + 51, 107], [278, 178, 162], [194, 205, 192], [94, 182, 203], [19, 193, 217]],
            19, metal);
          rod([188, 78, 167], [width - 34, 41, reach - 86], 23, graphite);
          rod([137, 83, 272], [x - 37, y, d - 85], 18, gold);
          plate([[195, -37, 101], [217, -136, 136], [293, -116, 208], [264, 31, 228]],
            [22, 0, 0], graphite, gold);
          rod([230, -107, 163], [width - 39, -23, reach - 77], 17, alloy);
        });
        for (const centre of mount.pump) for (let j = 0; j < 8; j++) {
          const a = tau * (j + .5) / 8;
          const at = (r, h) => [1000 * centre + r * scale * Math.cos(a),
            17 + r * scale * Math.sin(a), reach - h * scale];
          rod(at(99, 239), at(101, 43), 9 * scale, j % 2 ? gold : metal, 6 * scale, 6);
        }
        break;
      }
      case 29: { // Triplex. Two gimballed jets with independent trim rams.
        cast([101, 89, 16, .62], [72, 72, 16], graphite, teal, mint, 9, 7);
        crossbar(245, 175, 176, 21, alloy);
        crossbar(254, -89, 163, 16, carbon);
        both(() => {
          const point = (angle, r, h) => [x + r * Math.cos(angle), y + r * Math.sin(angle), d + h];
          hoop((a, r, h) => point(a, 100 + r, h - 24), 10, 22, teal, bright);
          for (let i = 0; i < 4; i++) {
            const a = i * tau / 4;
            rod(point(a, 74, -49), point(a, 111, -48), 12, alloy);
            cap(point(a, 98, -3), 12, gold);
          }
          const pivot = [217, 189, 191];
          rod([x, 179, d - 28], pivot, 17, metal);
          piston([92, 178, 169], pivot, 24, copper);
          piston([248, -89, 163], [x, -17, d - 31], 19, teal);
          rod([245, 163, 175], [width - 22, 68, 193], 18, carbon, 23);
          rod([250, -89, 162], [width - 28, -38, 196], 17, alloy);
          line([[95, 177, 174], [129, 219, 211], [211, 227, 247], [x, 177, d - 49]], 9, mint);
          cap(pivot, 21, gold);
        });
        break;
      }
    }
  };
})();
