(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms: { orb, ring } } = k;
  const { cities, both, bank, frame, pick, ashlar, rubble, turf, stucco, trim, tile, brick, lancet, dial,
    hip, windowBay, arch, ledge, face, relief, flag, stairs, adult, seat, coat, pines, spruce,
    blooms, rocks, reeds, crown, leaves, sprays, moor } = k.shore;
  const navy = 0x173954, chalk = 0xfff9e9, teal = 0x11858e, ice = 0xb9e8e5, bronze = 0x7d4827;
  const ruby = 0xce3526, coral = 0xff5824, peach = 0xffb735, honey = 0xf98c13, cream = 0xffdf8b;
  const steel = 0x8e9da4, zinc = 0xc3cdd0, iron = 0x364650, tar = 0x343032, oak = 0x964528;
  const glazing = 0x345870, roof = 0x494754, sand = 0xedd29b, plank = 0xb28e6d;
  const sun = [0xffc80c, 0x057456, 0xc83329];
  const clothes = [...coat, 0x12a6bc, 0xffcb29, 0xf4939b];
  const turn = TAU / 4;
  const cable = (m, a, b, r = .034, c = steel) => m.rod(a, b, r, r, c, M.metal, 4);
  const visitors = (m, q, stride = 0) => adult(m, q(1.47, 1.89), pick(q, clothes), iron, stride);

  // The cut amber has an uneven rind, a clear honey face and a dark
  // inclusion. A folded silver wire setting takes the weight of the stone.
  function amber(m, r, detail) {
    const row = (y, w, dx, a, c) => Array.from({ length: 9 }, (_, i) => {
      const t = TAU * i / 9 + a, s = w * (1 + .091 * Math.cos(5 * t));
      return [r * (dx + s * Math.cos(t)), r * (y + .059 * Math.sin(4 * t)),
        r * .78 * s * Math.sin(t), tint(c, .96 + .22 * Math.sin(i + a))];
    });
    const layers = [row(.16, .69, .03, -.29, 0xb64c03), row(.73, 1.02, -.04, 0, 0xfc790b),
      row(1.51, .87, .09, .25, 0xffbd34), row(2.03, .52, .16, .52, 0xffdc5c)];
    for (let j = 1; j < layers.length; j++) {
      const a = layers[j - 1], b = layers[j];
      for (let i = 0; i < a.length; i++) {
        const h = (i + 1) % a.length;
        m.tri(a[i], b[i], b[h], null, M.paint);
        m.tri(a[i], b[h], a[h], null, M.paint);
        if (detail && (i + j) % 3 === 1) {
          m.rod(a[i], b[h], r * .019, r * .007, cream, M.light, 4);
        }
      }
    }
    m.cap(layers[3], [.24 * r, 2.16 * r, 0, 0xfff4a1], M.paint);
    m.cap(layers[0], [0, -.09 * r, 0, bronze], M.rock, true);
    if (!detail) return;
    for (const s of both) {
      const f = m.at(0, 0, 0, s < 0 ? Math.PI : 0);
      const points = [[-1.02, .86, 0], [-.91, .42, .38], [-.45, .24, .58],
        [.26, .21, .63], [.83, .48, .44], [.99, .88, 0]];
      for (let i = 1; i < points.length; i++) {
        const p = j => points[j].map(v => r * v);
        f.rod(p(i - 1), p(i), r * .052, r * .051, zinc, M.metal, 6);
      }
      f.rod([-.63 * r, .81 * r, 0], [-1.047 * r, .871 * r, 0], .084 * r, .063 * r, zinc, M.metal, 6, true);
      // Both broad faces carry a dragonfly on a polished honey-coloured cut.
      const inset = f.at(-.146 * r, 1.206 * r, .794 * r, -.087);
      inset.rod([0, 0, -.442 * r], [0, 0, .018 * r], .461 * r, .368 * r, honey, M.paint, 10, true);
      inset.rod([0, 0, .015 * r], [0, 0, .022 * r], .34 * r, .332 * r, 0xffba24, M.light, 10, true);
      const insect = inset.at(0, 0, .036 * r);
      insect.rod([-.06 * r, -.243 * r, 0], [.07 * r, .143 * r, 0], .019 * r, .041 * r, tar, M.wood, 5);
      orb(insect, .076 * r, .155 * r, 0, .048 * r, .058 * r, tar, M.matte, 1, 5);
      for (const side of both) for (const j of [0, 1]) {
        const x = (.208 + j * .016) * side, y = (j ? .144 : -.066) - .077 * side;
        insect.quad([.018 * r, .044 * r, 0], [x * r, y * r, 0],
          [(x + .026) * r, (y + .084) * r, 0], [.035 * r, .081 * r, 0], tar);
      }
    }
    m.turn([[-.01, .61 * r, iron], [.11 * r, .77 * r, zinc], [.22 * r, .65 * r, bronze]], 14, M.metal);
  }
  k.shore.palangaMark = m => amber(m, 3.35, true);

  const deck = 5.37, half = 4.48, bay = 7.72;
  function buoy(m, r) {
    for (let j = 0; j < 8; j++) {
      ring(m, 0, 0, 0, r, r * .247, j % 2 ? chalk : coral, M.paint, j * TAU / 8, (j + 1) * TAU / 8, 2);
    }
  }

  function lamp(m) {
    m.turn([[0, .17, iron], [.58, .159, teal], [.74, .096, steel], [5.26, .067, zinc]], 7, M.metal);
    m.turn([[5.16, .083, iron], [5.32, .38, steel], [5.41, .5, chalk]], 10, M.metal);
    m.turn([[5.37, .426, peach], [5.59, .33, 0xffe6a4], [5.84, .121, chalk]], 9, M.light);
    m.turn([[5.81, .11, iron], [5.87, .409, steel], [5.97, .32, zinc], [6.037, .054, chalk]], 9, M.metal);
  }

  // Weathered concrete piles, a darker tide line and steel bearing pads
  // below the timber. Each bent supports four beams clear of the surf.
  function bent(world, m, broad) {
    for (const s of both) {
      const f = m.at(s * 3.31, 0, 0);
      f.turn([[-3.4, .45, 0x514b39], [.16, .412, 0x686746], [.81, .403, 0x727758],
        [1.01, .399, 0x9d9585], [3.69, .391, 0xc6bdb0], [3.95, .53, 0x9f9991]], 8, rubble, false);
      f.box(0, 4.19, 0, 1.16, .56, .94, 0x9b958c, ashlar);
      f.box(0, 4.48, 0, .79, .146, .72, tar, M.metal);
      if (broad) {
        f.turn([[.17, .431, 0x525b44], [.64, .421, 0x7e7649]], 8, M.rock);
        f.turn([[2.72, .432, steel], [2.83, .43, iron]], 8, M.metal);
      }
      world?.circle?.(f, .63);
    }
    m.box(0, 4.119, 0, 8.86, .368, .861, 0xbeb9ac, ashlar);
    m.box(0, 4.362, 0, 8.71, .156, .46, 0x686263, M.metal);
    for (const s of both) {
      const x = 3.305 * s;
      m.rod([x, 2.81, 0], [s * 1.31, 4.037, 0], .13, .169, 0x656361, M.metal, 5);
      if (broad) for (const side of both) {
        m.rod([x, 2.77, 0], [x, 4.64, side * 2.16], .116, .153, 0x685946, M.metal, 5);
      }
    }
  }

  // Palanga's white bands have a blue upright every few metres and
  // a russet wooden cap. Reserve a gap at the inner corner of the L.
  function barrier(m, length, near) {
    const n = Math.ceil(length / 2.26);
    for (const [y, w, h, c, mat] of [[.094, .145, .183, teal, M.paint], [.414, .116, .162, chalk, M.paint],
      [.838, .134, .201, chalk, M.paint], [1.133, .18, .132, oak, M.wood]]) {
      m.box(0, y, length / 2, w, h, length, c, mat);
    }
    for (let j = 0; j <= n; j++) {
      const z = j * length / n;
      m.box(0, .448, z, .163, 1.29, .164, teal, M.paint);
      if (!near) continue;
      m.box(0, -.02, z, .186, .224, .315, steel, M.metal);
      m.box(0, 1.04, z, .187, .082, .219, 0x3daeb4, M.metal);
      if (!j) continue;
      for (let i = 1; i <= 4; i++) {
        const b = (j - i / 5) * length / n;
        m.box(0, .521, b, .053, .663, .051, ice, M.metal);
      }
    }
  }

  function span(world, m, length, q, wing, lanterns) {
    const n = Math.floor(length / bay), step = length / n;
    m.box(0, deck - .288, length / 2, 8.92, .284, length, 0x5c4336, M.wood);
    const count = Math.ceil(length / .287);
    for (let i = 0; i < count; i++) {
      const c = tint(plank, q(.83, 1.13)), a = i * length / count, b = a + .956 * length / count;
      m.quad([-half, deck, b], [half, deck, b], [half, deck, a], [-half, deck, a], c, M.wood);
      for (const s of both) {
        const x = half * s;
        m.quad([x, deck, a], [x, deck, b], [x, deck - .153, b], [x, deck - .153, a], c, M.wood);
      }
    }
    for (const s of both) {
      for (const x of [1.27, 3.29]) {
        m.box(x * s, 4.79, length / 2, .296, .625, length, 0x746052, M.metal);
        m.box(x * s, 4.53, length / 2, .39, .107, length, bronze, M.metal);
      }
      const x = (half - .14) * s;
      m.box(x, 4.813, length / 2, .227, .579, length, 0xc6c0b5, ashlar);
      m.box(x, 4.951, length / 2, .235, .084, length, chalk, M.paint);
      m.box(x, 4.495, length / 2, .24, .111, length, iron, M.metal);
      const gap = wing && s === 1 ? 2 * half - .14 : 0;
      if (!wing && s < 0 && length > 20) {
        barrier(m.at(x, deck, 0), length - 19.5, false);
        barrier(m.at(x, deck, length - 16.4), 16.4, false);
      } else barrier(m.at(x, deck, gap), length - gap, wing);
    }
    for (let i = 0; i < n; i++) {
      const z = step * (i + .5);
      bent(world, m.at(0, 0, z), wing || i > n - 6);
      if (!(i % 2)) lamp(m.at(-3.944, deck, lanterns?.[i / 2] ?? z));
      if (i % 4 === 3) {
        const f = m.at(4.567, deck + .72, z, turn);
        f.box(0, 0, -.157, .421, .824, .142, navy, M.paint);
        buoy(f, .402);
      }
      if (i % 3 === 0) seat(m.at(3.43, deck, z + .535, -turn));
      if (i % 2 === 0) visitors(m.at(2.41, deck, z - 1.66, q(-1.3, 1.3)), q, 1);
      const x = q(-2.87, .76);
      visitors(m.at(x, deck, z + .72, .05), q, -1);
      if (i % 3 !== 2) visitors(m.at(x + .992, deck, z + .574, -.21), q, 1);
    }
  }

  function landing(world, m) {
    const level = 1.934;
    m.box(-5.864, deck - .143, -22.491, 2.894, .281, 2.866, plank, M.wood);
    m.box(-6.719, level - .208, -9.587, 4.397, .419, 6.218, iron, M.metal);
    for (let i = 0; i < 21; i++) {
      m.box(-6.719, level - .01, -12.542 + .296 * i, 4.389, .056, .28, plank, M.wood);
    }
    stairs(m.at(-5.876, level, -12.48), 2.563, deck - level, 8.704);
    barrier(m.at(-7.176, deck, -23.816), 2.73, true);
    barrier(m.at(-7.176, deck, -23.816, turn), 2.738, true);
    barrier(m.at(-8.762, level, -6.649, turn), 4.213, true);
    barrier(m.at(-8.762, level, -12.501), 2.137, true);
    for (const z of [-12.241, -6.911]) {
      const f = m.at(-8.561, 0, z);
      f.turn([[-2, .266, iron], [1.777, .246, tar], [2.468, .249, bronze], [2.5, .262, chalk]], 9, M.metal);
      world.circle(f, .486);
    }
    for (const s of both) {
      const x = s * 1.238 - 5.876;
      m.rod([x, level - .229, -12.458], [x, deck - .329, -21.219], .152, .159, iron, M.metal, 6);
      m.rod([x, -2.036, -23.341], [x, deck - .206, -23.341], .172, .156, steel, M.metal, 6);
    }
    // The small excursion boat follows the local water surface. The hard
    // chine changes section amidships and rises sharply towards the bow.
    const launch = world.move(m.at(-12.422, 0, -9.831), t => [.09 * Math.cos(t), 0, .141 * Math.sin(.427 * t)],
      { length: 14.394, beam: 4.42, draft: .94 });
    const widths = [[-7.12, 1.679], [-6.19, 2.046], [-3.311, 2.301], [1.861, 2.314],
      [4.169, 1.924], [6.481, .876], [7.28, .056]];
    const rows = widths.map(([z, x], i) => {
      const h = 1.357 + (i > 3 ? (i - 3) ** 2 * .094 : 0);
      return [[0, -1.14, z * .86, tar], [-x * .81, -.521, z * .91, navy], [-x, .477, z, honey],
        [-x, h - .18, z, peach], [-x * .97, h, z, chalk], [x * .97, h, z, chalk], [x, h - .18, z, peach],
        [x, .477, z, honey], [x * .81, -.521, z * .91, navy]];
    });
    launch.skin(rows, M.paint, false);
    for (const i of [0, 6]) launch.cap(rows[i], [0, .483, widths[i][0], peach], M.paint, !i);
    for (const s of both) {
      for (let i = 1; i < rows.length; i++) {
        const j = s > 0 ? 6 : 3;
        const p = k => rows[k][j].slice(0, 3);
        const b = p(i), a = p(i - 1);
        launch.rod(a, b, .111, .126, tar, M.wood, 7);
        const raised = ([x, y, z]) => [x * .958, y + .81, z];
        cable(launch, b, raised(b), .048);
        cable(launch, raised(a), raised(b), .049);
      }
      for (let i = 0; i < 5; i++) {
        const z = i * 1.119 - 3.927;
        launch.box(s * 1.742, 2.871, z, .114, 1.26, .129, chalk, M.paint);
        launch.rod([s * 2.379, .447, z], [s * 2.228, 1.432, z], .146, .178, chalk, M.paint, 7, true);
      }
      launch.box(s * 1.368, 4.773, 1.369, .127, 1.436, 2.26, peach, M.paint);
      buoy(launch.at(s * 1.497, 4.391, .721, s * turn), .436);
    }
    for (const [y, z, x, h, d, c, mat] of [[1.933, -.928, 3.417, 1.213, 6.769, peach, M.paint],
      [2.889, -.928, 3.419, .963, 6.774, navy, 51], [3.509, -.928, 3.884, .301, 7.304, chalk, M.paint],
      [4.101, 1.208, 2.74, 1, 2.796, peach, M.paint], [4.963, 1.208, 2.76, .823, 2.841, glazing, 51],
      [5.519, 1.208, 3.173, .332, 3.113, chalk, M.paint]]) launch.box(0, y, z, x, h, d, c, mat);
    for (const s of both) {
      launch.box(s * .57, 4.916, 2.642, .112, 1.027, .091, chalk, M.paint);
      orb(launch, s * 1.312, 5.783, 2.21, .182, .187, s < 0 ? ruby : 0x12cf70, M.light, 1, 6);
    }
    flag(launch.at(0, 3.557, -3.631, -turn), 3.158, 1.587, sun);
    cable(launch, [0, 5.522, .964], [0, 7.89, .824], .074);
    launch.box(0, 6.802, .85, 1.338, .129, .235, zinc, M.metal);
  }

  function pier(world, f, length, q) {
    const start = f.batch.count, moving = world.parts.length;
    const cross = 95.26;
    span(world, f.at(0, 0, -length), length - half, q, false);
    // Leave the central stretch free of posts in front of the lettering.
    span(world, f.at(-half, 0, 0, turn), cross, q, true, [3.931, 14.81, 25.163, 53.46]);
    for (const x of [-half, cross - half]) {
      barrier(f.at(x, deck, -half + .14), 2 * half - .28, true);
      f.at(x, 0, .08, x < 0 ? -turn : turn).ladder(0, .241, .35, deck);
    }
    landing(world, f);
    flag(f.at(cross - half - 1.2, deck, 2.97, -.35), 8.46, 5.27, sun);
    for (const s of both) {
      const end = f.at(s === 1 ? cross - half - 2.86 : -half + 2.11, deck, 0);
      for (let i = 0; i < 5; i++) visitors(end.at(q(-1.26, 1.14), 0, (i - 2) * 1.26, s * turn), q);
    }
    // A bronze sun and a row of marine enamel letters above the outside
    // rail. The underside stays open to the view along the beach.
    const sign = f.at(34.85, deck + 1.11, half - .19);
    for (let j = -2; j <= 2; j++) {
      sign.box(j * 5.22, .994, -.161, .156, 4.211, .184, iron, M.metal);
      cable(sign, [j * 5.22, 2.1, -.19], [j * 5.22, -1.11, -1.411], .078, iron);
    }
    sign.box(0, 1.609, 0, 23.88, 3.45, .231, navy, M.paint);
    for (const y of [-.018, 3.239]) sign.box(0, y, .125, 23.94, .104, .174, zinc, M.metal);
    relief(sign.at(2.475, .359, .143), "PALANGA", 2.48, chalk, M.paint, 1.06);
    const motif = sign.at(-9.33, 1.59, .191);
    orb(motif, 0, 0, 0, .849, .837, honey, M.light, .36);
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14;
      const p = r => [r * Math.sin(a), r * Math.cos(a), .063];
      motif.rod(p(1.013), p(i % 2 ? 1.31 : 1.52), .112, .054, peach, M.paint, 5, true);
    }
    SeaRace.scenicView?.landmark(world, f, start, moving);
    if (world.viewpoint) {
      const v = world.viewpoint;
      v.width = 54.6;
      v.distance = 65;
      // Include the apparent rise of the distant spire above the pier
      // in the shallow strip visible above the phone's selection sheet.
      v.height = 23.8;
    }
  }

  // The generic landmark slot has a 22 metre radius. Keep both arms,
  // the rail colours and the crest within that footprint.
  k.shore.palangaPier = (world, m, q = stream(109)) => {
    const f = m.at(-11.48, 0, 3.6), width = 32.11;
    span(world, f.at(0, 0, -16.22), 16.22 - half, q, false);
    span(world, f.at(-half, 0, 0, turn), width, q, true);
    for (const x of [-half, width - half]) {
      barrier(f.at(x, deck, -half + .14), 2 * half - .28, true);
    }
    const sign = m.at(0, deck + 1.15, 7.94);
    sign.box(0, 1.118, 0, 15.551, 2.441, .28, navy, M.paint);
    relief(sign.at(0, .279, .159), "PALANGA", 1.748, chalk, M.paint);
    flag(m.at(12.33, deck, 2.1, -.23), 7.862, 4.184, sun);
  };

  // Two concentric wheels on an A-frame. The spokes move with the rims,
  // while each glass cabin hangs upright on its own through-axle.
  function wheel(world, m) {
    const radius = 20.25, cabinCount = 16, top = 23.88;
    const c = m.at(0, top, 0), speed = TAU / 104;
    const rotor = world.move(c, t => [0, 0, 0, 0, 0, t * speed]);
    m.box(0, -.34, 0, 27, 1.91, 13, steel, ashlar);
    m.box(0, .673, 0, 26.83, .191, 12.88, chalk, ashlar);
    for (const s of both) {
      const z = s * 2.26;
      for (const sign of both) {
        const a = [sign * 10, .81, s * 5.61], b = [0, top, s * 3.04];
        m.rod(a, b, .739, .459, chalk, M.paint, 8);
        m.rod([sign * 10, .67, z], b, .296, .294, zinc, M.metal, 7);
        m.box(...a, 2.41, 1.34, 1.77, navy, M.paint);
        cable(m, [sign * 10, 1.5, s * 6.31], [0, top, s * 3.48], .097, cream);
      }
      m.rod([-8.13, 5.1, s * 5.1], [8.13, 5.1, s * 5.1], .219, .22, zinc, M.metal, 6);
      c.rod([0, 0, 0], [0, 0, 4.1 * s], 1.423, 1.223, navy, M.paint, 12, true);
      c.rod([0, 0, 4 * s], [0, 0, 4.27 * s], 1.011, .566, honey, M.light, 12, true);
      ring(rotor, 0, 0, z, radius, .283, chalk, M.paint, 0, TAU, 48);
      ring(rotor, 0, 0, z, radius - 1.646, .151, zinc, M.metal, 0, TAU, 48);
      ring(rotor, 0, 0, z + s * .27, radius, .099, cream, M.light, 0, TAU, 48);
    }
    for (let j = 0; j < cabinCount; j++) {
      const a = j * TAU / cabinCount;
      const at = (da, r, z) => [r * Math.cos(a + da), r * Math.sin(a + da), z];
      cable(rotor, at(0, radius, 2.32), at(0, radius, -2.32), .172, navy);
      for (const s of both) {
        const z = 2.26 * s;
        const tip = at(0, radius, z);
        rotor.rod([0, 0, 1.23 * s], tip, .179, .092, chalk, M.paint, 6);
        cable(rotor, [0, 0, 1.2 * s], at(.186, radius - 1.65, z), .068, zinc);
        cable(rotor, [0, 0, 1.561 * s], at(0, radius, z + s * .069), .077, cream);
        for (const h of both) cable(rotor, tip, at(h * TAU / 32, radius - 1.646, z), .084);
        orb(rotor, ...at(0, radius, z + .191 * s), .241, .241, peach, M.light, 1, 5);
      }
      const cabin = world.move(c, t => at(speed * t, radius, 0));
      cabin.turn([[-2.81, .719, navy], [-2.57, 1.07, chalk], [-2.19, 1.17, chalk]], 8, M.paint);
      cabin.turn([[-2.19, 1.14, glazing], [-1.25, 1.16, 0x517596], [-.752, .947, 0xb9e8ff]], 8, 51);
      cabin.turn([[-.783, 1.094, chalk], [-.579, .895, chalk], [-.496, .338, zinc]], 8, M.paint);
      for (const s of both) {
        cable(cabin, [0, -.72, .823 * s], [0, 0, 1.09 * s], .126, iron);
        cable(cabin, [1.15 * s, -2.13, 0], [.98 * s, -.667, 0], .052, zinc);
      }
    }
  }

  function pediment(f, x, y, z, w, h, c) {
    const a = [x - w / 2, y, z], b = [x + w / 2, y, z], t = [x, y + h, z];
    f.tri(a, b, t, c, stucco);
    for (const from of [a, b]) f.rod(from, t, w * .056, w * .052, trim, stucco, 5);
    ledge(f, x, y, z - .04, w + .228, .128 * h + .1, .236, trim);
  }

  function mansionBay(f, w, entrance) {
    const porcelain = 0xfff0d7;
    f.box(0, 6.585, -.717, w + .18, 13.41, 1.43, 0xe9dfca, stucco);
    for (const [y, h, d] of [[.13, .38, .32], [6.43, .23, .228], [12.69, .29, .41], [13.1, .31, .495]]) {
      ledge(f, 0, y, .018, w + .31, h, d, porcelain);
    }
    for (const j of [0, 1]) {
      if (!j && entrance) {
        arch(f, 0, 0, .086, 3.51, 5.29, porcelain, 0x263344, .37, .246, 12);
        pediment(f, 0, 5.42, .552, 4.58, .77, 0xcaba9c);
        continue;
      }
      const y = 3.16 + j * 6.26;
      windowBay(f, 0, y, .068, 1.782, 3.493, chalk, j ? 0x50687c : glazing, true);
      for (const s of both) ledge(f, s * 1.029, y, .047, .191, 3.871, .273, porcelain);
      ledge(f, 0, y + 1.842, .028, 2.494, .248, .331, chalk);
      if (!j) pediment(f, 0, y + 2.091, .314, 2.62, .83, 0xd8c8ae);
    }
  }

  function urn(m, q) {
    m.turn([[0, .282, iron], [.096, .284, iron], [.18, .141, bronze], [.32, .134, bronze],
      [.609, .414, iron], [.771, .413, iron], [.891, .483, bronze]], 7, M.metal);
    crown(m, q, 0, 1.11, 0, .566, .461, 0x729344, 5);
    blooms(m.at(0, 1.01, 0), q, .502, 0xffdd9b, 8);
  }

  // The wings wrap around a recessed forecourt. Set each window on a
  // separate tangent of the concave façade and follow that curve up to
  // the roof. Split the main staircase around the raised fountain niche.
  function palace(m, q) {
    const base = m.at(0, 3.53, 0), stone = 0xc7b99f;
    m.box(0, 1.374, -2.64, 58.2, 4.29, 19.8, stone, ashlar);
    m.box(0, 3.392, -2.51, 58.81, .289, 20.365, chalk, stucco);
    base.box(0, 6.38, -7.65, 40.12, 12.835, 9.397, 0xf1dfc8, stucco);
    const line = i => {
      const x = i * 4.41, s = Math.max(0, Math.abs(x) - 7) / 13;
      return [x, 0, -2.87 + 6.96 * s * s];
    };
    for (let i = -4; i <= 4; i++) {
      const a = line(i - .5), b = line(i + .5);
      const f = frame(base, a, b);
      mansionBay(f, Math.hypot(a[0] - b[0], a[2] - b[2]), i === 0);
      const edge = (p, y, z) => [p[0], y, z ?? p[2] + .451];
      base.quad(edge(a, 13.241), edge(b, 13.241), edge(b, 15.916, -7.73), edge(a, 15.916, -7.73), roof, M.metal);
      base.quad(edge(a, 13.241, -12.64), edge(a, 15.916, -7.73), edge(b, 15.916, -7.73),
        edge(b, 13.241, -12.64), roof, M.metal);
      base.rod(edge(a, 13.36), edge(a, 15.997, -7.71), .085, .083, zinc, M.metal, 4);
    }
    pediment(base, 0, 13.056, -2.19, 7.89, 1.687, 0xe5d1b3);
    for (const s of both) {
      const wing = base.at(23.37 * s, 0, 0);
      wing.box(0, 6.41, -3.72, 10.826, 13.134, 16.65, 0xe8dbc6, stucco);
      wing.box(0, 12.941, -3.77, 11.59, .559, 17.29, chalk);
      hip(wing, 0, 13.196, -3.77, 11.81, 17.46, 2.813, 5.84, roof, M.metal);
      for (const j of both) wing.box(j * 3.037, 15.26, -5.31, .967, 3.389, 1.17, trim, stucco);
      mansionBay(wing.at(0, 0, 5.61), 10.81);
      for (let i = -2; i < 2; i++) {
        const side = wing.at(s * 5.911, 0, -3.44 + (i + .5) * 4.1, turn * s);
        mansionBay(side, 4.03);
      }
      for (let j = 0; j < 11; j++) {
        const f = base.at(s * (8.64 + 1.876 * j), 0, 7.45);
        f.box(0, .545, 0, .382, 1.21, .433, trim);
        f.box(0, 1.15, 0, 2.04, .172, .465, chalk);
        for (let i = 1; i < 5; i++) f.rod([.364 * i * s, 0, 0], [.364 * i * s, 1.067, 0], .087, .069, trim, stucco, 5);
      }
      for (const x of [10.516, 21.77, 27.4]) urn(base.at(x * s, 1.217, 7.42), q);
    }
    m.turn([[0, 4.04, stone, 0, 7.2], [3.4, 4.1, 0xab957f, 0, 7.2],
      [3.555, 4.36, trim, 0, 7.2]], 23, ashlar, false);
    arch(m, 0, .282, 11.302, 2.52, 2.767, trim, iron, .221, .198, 12);
    m.turn([[.134, 1.454, stone, 0, 11.59, .55], [.469, 1.658, trim, 0, 11.59, .59]], 18, ashlar);
    for (const s of both) {
      const p = (t, h, dx) => [s * (4.72 + 2.87 * Math.sin(t * turn) + dx), 3.52 * t + h, 16.5 - t * 9.32];
      for (let j = 0; j < 19; j++) {
        const t = j / 19, u = (j + 1) / 19, dy = 3.52 / 19;
        const a = p(t, dy, -1.98), b = p(t, dy, 1.98);
        m.quad(p(t, 0, -1.98), p(t, 0, 1.98), b, a, stone, ashlar);
        m.quad(a, b, p(u, 0, 1.98), p(u, 0, -1.98), chalk, ashlar);
        for (const side of both) {
          const d = 2.041 * side;
          m.quad(p(t, -3.56 * t - .08, d), p(t, .228, d), p(u, .228, d),
            p(u, -3.56 * u - .08, d), stone, ashlar);
          m.rod(p(t, 1.136, d), p(u, 1.136, d), .147, .144, trim, stucco, 5);
          m.rod(p(t, .167, d), p(t, 1.139, d), .106, .083, chalk, stucco, 5);
        }
      }
      for (const t of [0, .48, 1]) {
        const f = m.at(...p(t, 0, 2.04));
        f.box(0, .711, 0, .692, 1.471, .701, trim);
        urn(f.at(0, 1.39, 0), q);
      }
    }
    // The lower landing joins the lawn walk through a clipped parterre.
    m.box(0, .033, 18.47, 14.51, .114, 5.115, 0xe7d2ab, ashlar);
    for (const s of both) {
      for (let j = 0; j < 5; j++) {
        const f = m.at(s * (9.74 + 4.269 * j), .194, 18.976);
        f.box(0, .141, 0, 4.28, .454, 2.273, 0x628132, turf);
        for (const a of both) f.box(0, .359, a * .953, 4.21, .271, .27, 0x33572a, turf);
        blooms(f.at(0, .26, 0), q, 1.423, j % 2 ? 0xf13b33 : 0xf1b738, 43);
      }
      for (let j = 0; j < 3; j++) visitors(m.at(s * (3.4 + j), .114, 17.94 + .24 * j, s * .55), q, j - 1);
    }
    m.box(0, .043, 13.824, 5.328, .224, 5.014, stone, ashlar);
    for (const s of both) {
      const fountain = m.at(0, .254, 14.058);
      const stream = (t, a) => [s * t * 1.662, .4 + 8.7 * t * (1 - t), a + .414 * Math.sin(t * Math.PI)];
      for (let j = 0; j < 8; j++) for (const a of [-.314, .314]) {
        fountain.rod(stream(j / 8, a), stream((j + 1) / 8, a), .074, .059, 0x9fe0fa, M.falls, 5);
      }
      if (s < 0) continue;
      fountain.turn([[.019, 1.92, trim, 0, 0, .69], [.463, 2.07, zinc, 0, 0, .69]], 18, ashlar);
      fountain.turn([[.413, 1.846, 0x70c7dd, 0, 0, .704], [.503, 1.879, 0x65b3d2, 0, 0, .704]], 18, M.falls);
    }
    const chapel = base.at(31.52, 0, -5.493);
    chapel.turn([[0, 5.691, 0xf1e3cc], [10.416, 5.681, 0xf3edda], [10.714, 6.077, trim]], 18, stucco, false);
    chapel.turn([[10.74, 6.092, roof], [13.74, 5.4, roof], [15.79, 3.72, steel], [16.829, .247, zinc]], 18, M.metal, false);
    for (let i = 0; i < 9; i++) {
      const f = chapel.at(0, 0, 0, i * TAU / 9);
      ring(f, 0, 6.064, 5.73, .993, .166, trim, stucco);
      f.rod([0, 6.064, 5.39], [0, 6.064, 5.745], .924, .924, navy, 51, 10, true);
    }
    for (const s of both) for (let i = 0; i < 16; i++) {
      const f = m.at(s * (11.52 + i * .948), .21, 12.48 + Math.sin(i * .331) * 2.07);
      crown(f, q, 0, .78, 0, 1.03, 1.217, 0x577130, 5);
      blooms(f.at(0, 0, 2.13), q, 1.56, i % 4 ? ruby : 0xeebc3d, 19);
    }
  }

  // The pointed copper spire is visible over the seafront treetops.
  // A clock sits in each triangular front above the paired bell openings.
  function church(m) {
    const russet = 0xc36643, red = 0xa4462c, pale = 0xe59c72, copper = 0x488b79;
    m.box(0, 19.42, 0, 12.381, 39.9, 12.381, russet, brick);
    for (const y of [2.361, 15.639, 22.56, 34.66, 38.711]) {
      m.box(0, y, 0, 12.982, .428, 12.982, red, brick);
      m.box(0, y + .33, 0, 13.227, .231, 13.227, pale, brick);
    }
    for (let j = 0; j < 4; j++) {
      const f = m.at(0, 0, 0, j * turn);
      const p = f.at(-5.96, 0, 5.96);
      p.box(0, 18.694, 0, 1.852, 38.742, 1.852, red, brick);
      p.box(0, 38.51, 0, 1.69, 3.974, 1.69, russet, brick);
      p.turn([[40.41, 1.387, pale], [44.32, .081, trim]], 4, M.metal, false, true, TAU / 8);
      for (const x of [-1.76, 1.76]) {
        lancet(f, x, 6.229, 24.376, 2.187, 8.694);
        for (let l = 0; l < 12; l++) face(f, x, 25.07 + l * .474, 6.351, 2.281, .189, tar, M.wood);
      }
      for (const x of [-2.32, 0, 2.32]) lancet(f, x, 6.235, 17.194, 1.302, 3.882);
      const tip = [0, 47.691, 6.216];
      f.tri([-5.83, 39.246, 6.219], [5.83, 39.246, 6.219], tip, russet, brick);
      for (const s of both) {
        const x = s * 5.743;
        f.rod([x, 39.128, 6.323], tip, .327, .281, pale, brick, 4);
        f.rod([x, 39.13, 6.174], [0, 47.594, 6.141], .351, .311, red, brick, 4);
      }
      f.box(0, 45.598, 6.199, 1.083, 5.82, .793, russet, brick);
      dial(f.at(0, 38.685, 6.759), 1.91);
      if (j === 0) {
        arch(f, 0, 0, 6.291, 4.637, 7.112, red, tar, .441, .346);
        for (const s of both) f.rod([0, 8.736, 6.806], [s * 3.611, 5.311, 6.806], .223, .223, pale, brick, 4);
        ring(f, 0, 12.184, 6.419, 2.297, .254, pale, stucco);
        f.rod([0, 12.184, 6.218], [0, 12.184, 6.376], 2.269, 2.269, glazing, 51, 16, true);
        for (let l = 0; l < 10; l++) {
          const phi = l * TAU / 10;
          cable(f, [0, 12.184, 6.456], [2.186 * Math.sin(phi), 12.184 + 2.186 * Math.cos(phi), 6.456], .085, chalk);
        }
      }
    }
    m.turn([[39.06, 6.038, copper], [43.12, 6.093, 0x559786], [47.478, 4.17, copper],
      [63.235, .932, 0x79a497], [67.314, .167, 0x367460]], 8, M.metal, false, true, TAU / 16);
    for (let j = 0; j < 8; j++) {
      const f = m.at(0, 0, 0, j * TAU / 8);
      f.rod([0, 43.08, 5.74], [0, 67.198, .193], .145, .055, 0x345954, M.metal, 5);
    }
    orb(m, 0, 67.19, 0, .479, .48, honey, M.metal, 1, 7);
    m.rod([0, 67.3, 0], [0, 70.24, 0], .136, .097, bronze, M.metal, 6);
    m.rod([-1.063, 69.25, 0], [1.063, 69.25, 0], .134, .134, bronze, M.metal, 5);
    const nave = m.at(0, 0, -22.78);
    nave.box(0, 9.411, 0, 23.178, 20.756, 38.171, russet, brick);
    hip(nave.at(0, 19.518, 0, turn), 0, 0, 0, 39.731, 24.456, 10.77, .31, roof, M.metal);
    for (const s of both) {
      const f = nave.at(s * 11.63, 0, 0, turn * s);
      for (let j = -3; j <= 3; j++) {
        const x = j * 5.316;
        lancet(f, x, .076, 6.36, 2.83, 10.695);
        f.box(x - 2.627, 8.986, .07, .963, 18.78, 2.043, red, brick);
        f.box(x - 2.627, 6.514, .4, 1.354, .432, 1.661, pale, brick);
      }
    }
  }

  // Timber summer villas along the promenade. The boarded gables have
  // a fretwork sunburst, decorated verge boards and a glazed veranda.
  function villa(m, color, turret) {
    const paint = 0xfff0cc, timber = 0x703529;
    m.box(0, .212, 0, 15.92, 1.153, 11.627, 0xa5957d, rubble);
    m.box(0, 4.539, 0, 15.263, 7.714, 11.219, color, M.wood);
    hip(m, 0, 8.354, 0, 16.762, 12.52, 4.581, 2.163, roof, tile);
    m.box(0, 8.299, 0, 16.702, .258, 12.537, timber, M.wood);
    for (let i = 0; i < 4; i++) {
      const f = m.at(0, 0, 0, turn * i), h = i % 2 ? 7.64 : 5.617;
      const n = i % 2 ? 4 : 6, w = i % 2 ? 10.722 : 15.143;
      for (let j = 0; j < n; j++) {
        const x = w * ((j + .5) / n - .5);
        for (const y of [2.77, 6.489]) windowBay(f, x, y, h, 1.326, 2.481, timber, glazing, false);
        f.box(x + w * .5 / n, 4.52, h, .113, 7.491, .164, timber, M.wood);
      }
      for (const y of [.84, 4.41, 8.082]) ledge(f, 0, y, h, w + .363, .219, .179, paint, M.wood);
    }
    const gable = (f, w, rise) => {
      const l = w * .5;
      for (const y of [.75, 4.456]) {
        f.box(0, y, -.94, w + .53, .233, 2.53, timber, M.wood);
        for (const x of [-l, l]) {
          f.box(x, y + 1.814, 0, .184, 3.733, .2, paint, M.wood);
          f.rod([x, y + 2.741, 0], [x * .747, y + 3.674, 0], .094, .09, paint, M.wood, 4);
        }
        f.box(0, y + 1.16, .025, w, .133, .188, paint, M.wood);
        for (let j = -6; j <= 6; j++) {
          const x = j * w / 14;
          f.box(x, y + .611, 0, .107, 1.086, .124, paint, M.wood);
          f.tri([x - .118, y + 1.013, .081], [x + .118, y + 1.013, .081],
            [x, y + .764, .081], paint, M.wood);
        }
      }
      f.tri([-l, 8.19, 0], [l, 8.19, 0], [0, 8.19 + rise, 0], color, M.wood);
      for (const s of both) {
        const a = [s * (l + .44), 8.108, .46], b = [0, 8.61 + rise, .46];
        f.quad(a, b, [0, b[1], -7.76], [a[0], a[1], -7.76], roof, tile);
        f.rod(a, b, .221, .213, timber, M.wood, 5);
        for (let i = 1; i < 7; i++) {
          const t = i / 7;
          f.rod([0, 8.421, .121], [s * l * t, 8.297 + rise * (1 - t), .121],
            .07, .081, paint, M.wood, 4);
        }
      }
      f.box(0, 8.327, .145, w + .21, .237, .322, timber, M.wood);
      f.rod([0, 9.54 + rise, .19], [0, 7.47 + rise, .19], .044, .079, iron, M.metal, 5);
    };
    gable(m.at(-2.01, 0, 7.863), 6.339, 5.939);
    if (!turret) {
      gable(m.at(9.71, 0, -.77, turn), 5.766, 5.161);
      return;
    }
    const t = m.at(6.831, 0, 4.59);
    t.turn([[.1, 2.741, color], [10.33, 2.741, color]], 8, M.wood, false);
    for (const y of [.765, 4.474, 8.569, 10.36]) t.turn([[y, 2.817, paint], [y + .281, 2.84, timber]], 8, M.wood, false);
    for (let i = 0; i < 8; i++) {
      const f = t.at(0, 0, 0, (i + .5) * TAU / 8);
      for (const y of [2.777, 6.422, 9.506]) windowBay(f, 0, y, 2.559, 1.034, y < 9 ? 2.324 : .848, paint, navy, false);
    }
    t.turn([[10.594, 3.254, roof], [11.194, 2.547, roof], [16.369, .127, steel]], 8, M.metal, false);
    t.rod([0, 16, 0], [0, 17.611, 0], .083, .042, bronze, M.metal);
    orb(t, 0, 16.56, 0, .228, .312, peach);
  }

  function umbrella(f, color) {
    f.rod([0, -.39, 0], [0, 2.811, 0], .051, .042, trim, M.paint);
    for (let j = 0; j < 12; j++) {
      const p = (i, y, r) => [r * Math.cos(i * TAU / 12), y, r * Math.sin(i * TAU / 12)];
      const a = p(j, 2.049, 1.661), b = p(j + 1, 2.049, 1.661);
      const c = j % 2 ? chalk : color;
      f.tri(b, a, [0, 2.751, 0], c, M.fabric);
      f.tri(a, b, p(j + .5, 1.887, 1.637), c, M.fabric);
    }
    for (const s of both) {
      const c = f.at(s * 1.227, .271, .965, s * .313);
      c.quad([-.358, 0, .943], [.358, 0, .943], [.358, 0, -.221], [-.358, 0, -.221], chalk, M.fabric);
      c.quad([-.358, 0, -.221], [.358, 0, -.221], [.358, .717, -.822], [-.358, .717, -.822], color, M.fabric);
      for (const x of [-.361, .361]) {
        cable(c, [x, -.497, .633], [x, .267, -.414]);
        cable(c, [x, -.516, -.623], [x, .011, .493]);
      }
    }
  }

  function booth(m, color) {
    m.box(0, 1.371, 0, 2.511, 2.981, 2.571, color, M.wood);
    for (let j = -4; j <= 4; j++) if (j % 2) face(m, j * .277, 1.418, 1.29, .263, 2.832, trim, M.wood);
    m.tri([-1.27, 2.836, 1.302], [1.27, 2.836, 1.302], [0, 3.857, 1.302], chalk, M.wood);
    for (const s of both) {
      m.quad([s * 1.483, 2.823, 1.573], [s * 1.483, 2.823, -1.522],
        [0, 3.969, -1.522], [0, 3.969, 1.573], color, M.paint);
      m.box(s * .628, 1.364, 1.317, .062, 2.532, .072, navy);
    }
    face(m, 0, 2.631, 1.32, 1.278, .059, navy);
    m.box(.492, 1.327, 1.38, .092, .294, .064, bronze, M.metal);
    m.box(0, .075, 1.621, 1.542, .219, .676, plank, M.wood);
  }

  function lookout(m, q) {
    for (const s of both) {
      for (const x of [-2.26, 2.26]) {
        m.rod([x, -.644, s * 1.964], [x * .787, 3.616, s * 1.557], .157, .117, chalk, M.paint, 6);
        m.rod([-x, .722, s * 1.866], [x * .787, 3.273, s * 1.59], .092, .094, ruby, M.paint, 5);
      }
      m.box(2.71 * s, 4.14, 0, .11, 1.252, 5.561, chalk, M.paint);
    }
    m.box(0, 3.521, 0, 5.624, .247, 5.714, chalk, M.wood);
    m.box(0, 4.516, -.931, 4.211, 1.886, 3.392, ruby, M.wood);
    m.box(0, 6.197, -.937, 4.493, 1.641, 3.693, glazing, 51);
    for (let i = -2; i <= 2; i++) m.box(i * 1.107, 6.132, .93, .091, 1.771, .09, chalk);
    m.box(0, 7.133, -.936, 5.116, .247, 4.42, chalk);
    hip(m, 0, 7.211, -.941, 5.31, 4.651, .921, .213, ruby);
    stairs(m.at(1.892, -.094, 7.837), 1.714, 3.757, 5.024);
    buoy(m.at(-1.342, 4.687, .924), .479);
    visitors(m.at(-.693, 3.681, 1.869), q);
    flag(m.at(2.453, 3.617, .312), 6.529, 2.831, [peach, ruby]);
    for (const [w, h] of [[.28, 1.064], [1.064, .28]]) face(m, .262, 4.596, .803 + w * .01, w, h, chalk);
  }

  function grass(m, q) {
    for (let i = 0; i < 13; i++) {
      const t = q(0, TAU), x = q(-1.69, 1.69), z = q(-.776, .469), h = q(.55, 1.449);
      const u = Math.sin(t) * .407 + .296, v = Math.cos(t) * .442;
      const c = pick(q, [0x99a33c, 0xabab42, 0x899137, 0xc6b455]);
      m.tri([x, -.416, z], [x + u * .57 - .105, h * .53, z + .178], [x + u, h, z + v], c, M.leaf);
      m.tri([x, -.416, z], [x + u * .33 + .153, h * .467, z - .093], [x + u, h, z + v], tint(c, .718), M.leaf);
    }
  }

  // Baltic shore pines have exposed, wind-bent boles and flattened crowns.
  function pine(m, q, h, close) {
    if (!close) return spruce(m, q, h, h * q(.166, .262), pick(q, pines), 0);
    const bend = q(.171, .359), bark = 0x704126;
    const at = v => [h * bend * v * v, h * v, h * .086 * v];
    m.rod(at(-.072), at(.591), h * .026, h * .016, bark, M.wood, 5);
    m.rod(at(.589), at(.891), h * .0166, h * .008, bark, M.wood, 5);
    const c = pick(q, pines);
    for (let i = 0; i < 4; i++) {
      const a = i * 2.37, t = .641 + i * .081, x = h * (Math.cos(a) * .17 + bend * t * t);
      const y = h * t, z = h * Math.sin(a) * .15;
      m.rod(at(t - .248), [x, y, z], .014 * h, .006 * h, bark, M.wood, 4);
      crown(m, q, x, y, z, .227 * h, .139 * h, c, 5);
      sprays(m, x, y, z, .224 * h, .143 * h, c, 6);
    }
  }

  // The tree line stands 80–120 m behind the dune. Keep a ragged,
  // wind-shaped outline there without modelling every individual twig.
  function treelinePine(m, q, h) {
    const r = q(.178, .271) * h, bend = q(-.061, .113) * h;
    const c = pick(q, pines);
    m.rod([0, -.62, 0], [.581 * bend, .671 * h, 0], .019 * h, .011 * h, bronze, M.wood, 4);
    for (let j = 0; j < 3; j++) {
      const t = .207 + j * .194, y = t + .401, n = 9 - j;
      const head = [bend * y, h * y, 0, tint(c, 1.174 + j * .116)];
      const phase = q(0, TAU);
      const hem = Array.from({ length: n }, (_, i) => {
        const a = i * TAU / n + phase, reach = r * (1 - j * .214) * q(.837, 1.134);
        const side = i % 2 ? .037 : -.047;
        return [bend * t + reach * Math.cos(a), h * (t + side + q(-.036, .037)),
          reach * Math.sin(a), tint(c, q(.682, 1.087) + j * .089)];
      });
      for (let i = 0; i < n; i++) m.tri(hem[i], head, hem[(i + 1) % n], null, 50);
    }
  }

  function treelineAlder(m, q, h) {
    const leaf = pick(q, leaves), r = h * q(.279, .392), lean = h * q(-.123, .12);
    m.rod([0, -.67, 0], [lean, .719 * h, 0], .023 * h, .009 * h, bronze, M.wood, 4);
    const phase = q(0, TAU);
    const tier = (y, reach, value, offset) => Array.from({ length: 6 }, (_, j) => {
      const a = phase + j * TAU / 6 + offset, d = r * reach * q(.796, 1.18);
      return [lean * y + d * Math.cos(a), h * (y + q(-.06, .057)),
        d * Math.sin(a), tint(leaf, value * q(.87, 1.113))];
    });
    const top = tier(.882, .691, 1.109, -.236);
    m.skin([tier(.324, .669, .568, 0), tier(.576, 1, .84, .19), top], 50);
    m.cap(top, [lean, h, 0, tint(leaf, 1.176)], 50);
  }

  function groyne(world, m, q, length) {
    for (let i = 0; i < length; i++) {
      const f = m.at(Math.cos(i * .591) * .562, -.029 * i, i * 1.327);
      rocks(f, q, q(1.184, 1.768), 5);
      if (i % 3 === 0) world.circle(f, 1.432);
    }
  }

  // Extend the wooden walk to a small resort market. The sunshades face
  // the path, leaving a clear line from the pier through to the wood.
  function promenade(m, q) {
    m.box(0, -.048, 18.18, 9.874, .246, 36.36, 0xcdad83, ashlar);
    for (let i = 0; i < 22; i++) {
      const f = m.at(q(-21.8, 24.9), -.62, q(39.27, 66.311));
      const h = q(9.46, 22.67);
      if (i % 3) pine(f, q, h, false);
      else {
        f.rod([0, -.57, 0], [.103, .84 * h, 0], .391, .213, bronze, M.wood, 5);
        crown(f, q, .102, .776 * h, 0, .412 * h, .471 * h, pick(q, leaves), 5);
      }
    }
    for (const s of both) {
      m.box(4.62 * s, .083, 18.18, .38, .069, 36.36, 0xa15139, brick);
      for (let i = 0; i < 10; i++) {
        m.box(2.229 * s, .077, .38 + i * 3.914, 4.41, .034, .136, trim, ashlar);
      }
      for (let i = 0; i < 3; i++) {
        const z = i * 7.724 + 9.443, c = [teal, ruby, peach, navy][i + (s > 0 ? 1 : 0)];
        const f = m.at(8.166 * s, .027, z, -s * turn);
        f.box(0, -.071, .894, 5.184, .291, 5.299, 0x795742, M.wood);
        f.box(0, .711, 0, 4.72, 1.282, 2.834, c, M.wood);
        f.box(0, 1.303, 1.319, 4.811, .181, 1.003, trim, M.wood);
        f.box(0, 1.893, -1.358, 4.71, 2.63, .22, plank, M.wood);
        for (const j of both) {
          f.box(2.217 * j, 2.031, 1.267, .171, 2.693, .19, chalk, M.paint);
          f.box(2.217 * j, 2.141, -.069, .159, 1.9, 2.04, c, M.wood);
        }
        hip(f, 0, 3.02, .011, 5.042, 3.474, 1.173, .241, c);
        for (let j = -4; j <= 4; j++) {
          const x = .555 * j, a = x - .279, b = x + .279, color = j % 2 ? c : chalk;
          f.quad([a, 3.155, 1.423], [b, 3.155, 1.423], [b, 2.718, 2.699], [a, 2.718, 2.699], color, M.fabric);
          f.box(x, 2.586, 2.689, .555, .283, .037, color, M.fabric);
          f.box(x, 1.49, 1.411, .488, q(.201, .373), .46, pick(q, [honey, ice, coral]), M.paint);
        }
        visitors(f.at(-.413, .03, 2.619, 2.79), q);
        visitors(f.at(.791, .04, 2.982, 3.53), q);
      }
      for (const z of [1.32, 13.313, 29.82]) lamp(m.at(4.713 * s, .076, z));
      for (let i = 0; i < 9; i++) {
        const x = (14 + q(-1.371, 2.714)) * s, z = 2.721 + i * 5.79;
        const f = m.at(x, -.371, z);
        if (i % 3 === 1) pine(f, q, q(9.46, 16.61), false);
        else {
          const h = q(9.84, 15.633);
          f.rod([0, -.571, 0], [1.212, h, 0], .38, .122, bronze, M.wood, 5);
          crown(f, q, 1.221, h, 0, h * .336, h * .424, pick(q, leaves), 6);
        }
      }
    }
  }

  // The headlands fade below the surface at the edges of the open sea.
  // The race line is unchanged. Set the dunes back to make room for the
  // long timber approach and terrace the park behind the marram grass.
  function coast(world, q) {
    const m = world.base, n = 288, rays = bank(world, 1, n);
    const start = -201, end = 57, beach = new Map(), land = 5.258;
    const bell = x => Math.exp(-x * x);
    for (let i = start; i <= end; i++) {
      const extra = 2 + 119 * bell((i + 6) / 19) + 76 * bell((i + 193) / 25) + 55 * bell((i - 48) / 20);
      const sink = Math.max(0, start + 7 - i, i - end + 7);
      const at = (d, y) => rays[(n + i) % n](d + extra, y - sink * sink * .692);
      beach.set(i, at);
    }
    const here = (i, d, y) => frame(m, beach.get(i)(d, y), beach.get(i + 1)(d, y));
    const shore = [];
    for (let i = start; i <= end; i++) {
      const at = beach.get(i), dunes = Math.sin(i * .39) + Math.cos(i * .811) * .45;
      const rough = q(-.491, .611), first = .229 * dunes + rough + 1.393;
      const path = i > -12 && i < -6 || i > -86 && i < -65;
      const crest = path ? 4.394 : 5.64 + 1.749 * dunes + q(-.633, .759);
      const umber = tint(0xb78a58, q(.94, 1.081)), yellow = tint(sand, q(.943, 1.03));
      const rows = [
        [0, -4.5], [first, -.29, umber], [first + .87, .222, 0xbd956d], [4.191, .58, 0xd7b67b],
        [6.11, .876, sand], [12.418, 1.611, yellow], [16.531, 2.13, 0xf2deb3],
        [19.261, 2.623, yellow], [22.692, crest * .757, sand],
        [26.74, crest, 0xd5c786], [29.338, crest - .091, 0xb9b760, turf],
        [34, land, 0x83984e, turf], [39, land, 0x8caa53, turf],
        [42.222, land, 0xc1976a, M.wood], [82, land, 0x7a9a44, turf],
        [122, land + q(.5, 2.5), 0x5c873e, turf], [198, land + q(4, 8), 0x426b39, turf],
      ];
      shore.push(rows.map(([d, y, c, mat]) => [at(d, y), c, mat ?? M.sand]));
    }
    for (let i = start; i < end; i++) {
      const a = shore[i - start], b = shore[i + 1 - start];
      for (let j = 1; j < a.length; j++) {
        const [p, c, mat] = a[j];
        m.quad(a[j - 1][0], b[j - 1][0], b[j][0], p, c, mat);
      }
      if (i <= start + 7 || i >= end - 7) continue;
      const edge = here(i, 2.368, 0), h = i => shore[i - start][9][0][1];
      world.circle(edge, 2.327);
      if (i < -11 || i > -7) {
        const distance = Math.hypot(edge.x, edge.z);
        const windy = i < -153 || i > 19;
        const park = i > -90 && i < -60;
        const funfair = i >= -6 && i <= 5;
        const houses = i > -128 && i < -107 || i > -56 && i < -33 || i > -160 && i < -141;
        if (i % 4 === 1 || i % 4 === -1) rocks(edge, q, q(.511, 1.141), 4);
        for (let j = 0; j < 3; j++) {
          const d = 26.74 + q(-.651, .756);
          const f = here(i, d, (h(i) + h(i + 1)) * .5 - .192);
          grass(f.at(q(-1.77, 1.77), 0, 0), q);
          if (!j && !park && i % 2) {
            crown(f, q, 0, .262, 0, 1.746, 1.096, pick(q, leaves), 5);
            sprays(f, 0, .321, 0, 1.611, .923, 0x698633, 8);
          }
        }
        if (windy && i % 3) reeds(here(i, 4.599, .601), q, 22, q(1.297, 2.52));
        if (!park && !funfair && !houses && q() < .785) {
          const f = here(i, q(35.651, 38.443), land - .325);
          pine(f, q, q(6.7, 14.19), i % 5 === 0);
        }
        for (let j = 0; j < (distance > 285 ? 4 : 3); j++) {
          const d = q(77.8, 122.1);
          const f = here(i, d, land - .238);
          if (f.x > 62 && f.x < 119 && f.z > 351 && f.z < 424) continue;
          const h = q(11.13, 23.714) + 3.311 * Math.sin(i / 4.36);
          if (j === 1 || q() < .162) treelineAlder(f, q, h);
          else treelinePine(f, q, h);
        }
        if (!windy && !park && !houses && Math.abs(i % 5) === 2) seat(here(i, 39.218, land));
        if (!windy && i % 3 === 0) {
          const group = here(i, q(11.98, 13.321), 1.563);
          umbrella(group, pick(q, [teal, coral, navy, ruby, peach]));
          visitors(group.at(-.442, .157, -1.631, .41), q);
        }
        if (windy && i % 8 === 0) {
          const f = here(i, 6.634, .471);
          amber(f, q(.513, 1.123), false);
          rocks(f, q, .611, 3);
        }
        if ((!windy && i % 3 !== 0 || park) && i % 5 === 0) {
          const f = here(i, 6.361, .937);
          visitors(f.at(-.544, 0, 0, 1.42), q, 1);
          visitors(f.at(.783, 0, 0, 1.47), q, -1);
        }
      }
    }
    for (const i of [-132, -62, -26, 12]) lookout(here(i, 18.216, 2.368), q);
    for (const i of [-152, -117, -98, -48, -17, 26]) {
      const f = here(i, 17.463, 2.227);
      for (let j = -2; j <= 2; j++) booth(f.at(j * 3.088, 0, 0), [teal, ruby, peach, navy, coral][j + 2]);
    }
    const station = here(-74, 59.437, land);
    palace(station, q);
    for (const [i, color, tower] of [[-155, 0xe7be79, false], [-149, 0xf5c999, true], [-122, 0xe48354, true],
      [-115, 0x8db5a8, false], [-52, 0xa95d3d, true], [-45, 0xe9aa5d, false], [-39, 0xf9d79e, true]]) {
      villa(here(i, 51.618, land), color, tower);
    }
    wheel(world, here(2, 56.914, land).at(0, 0, 0, .57));
    church(m.at(92, land, 376, Math.PI + .24));
    villa(m.at(10.941, land, 405.67, Math.PI + .087), 0x79aebe, true);
    promenade(m.at(48, land, 384.216), q);
    groyne(world, m.at(43.19, 0, 334.494, -turn + .12), q, 23);
  }

  // A low gravel bar in the infield, with broad drifts of beach grass.
  // Lower the ends and narrow the toe so it reads as windblown sand.
  function spit(world, m, q, size, trees) {
    const n = 71, row = (width, y, color) => Array.from({ length: n }, (_, j) => {
      const t = TAU * j / n, d = .885 + .102 * Math.cos(3 * t + .37) + .043 * Math.sin(t * 11);
      return [size * Math.cos(t) * d * width, y * (1 - .157 * Math.sin(t)),
        size * Math.sin(t) * width * 1.49 * d, tint(color, q(.904, 1.051))];
    });
    const rim = row(.976, .297, 0xcbac7a), crest = row(.391, 3.486, 0xb8b352);
    m.skin([row(1.038, -3.2, 0x7d613e), rim, row(.827, 1.343, sand), row(.559, 2.86, 0xf3dc9d), crest], M.sand);
    m.cap(crest, [0, 3.94, 0, 0x93a044], turf);
    for (let i = 0; i < n; i++) {
      const [x, , z] = rim[i], f = m.at(x, 0, z, Math.atan2(x, z));
      if (i % 3 === 0) world.circle(f, 1.413);
      if (i % 4 === 1) rocks(f, q, q(.683, 1.72), 5);
      if (i % 3 === 1) reeds(f, q, 23, q(1.264, 2.291));
      const tuft = m.at(.561 * x, 2.532, .561 * z);
      grass(tuft, q);
      if (i % 5 === 3) crown(tuft, q, 0, .45, 0, 1.515, 1.174, pick(q, leaves), 5);
      if (i % 12 === 3 && !trees) amber(m.at(x * .843, .912, z * .843), q(1.093, 1.896), false);
    }
    if (trees) {
      for (let j = 0; j < 11; j++) pine(m.at(q(-3, 3), 3.25, q(-8, 8)), q, q(5.45, 9.345), true);
    } else {
      amber(m.at(-.688, 3.476, 0, -.77), 3.628, true);
      rocks(m.at(-.67, 3.487, 0), q, 2.899, 8);
    }
  }

  function kite(world, site, color, phase) {
    const m = world.move(site, t => {
      const a = .217 * t + phase;
      return [3.164 * Math.cos(a), .15, 17.68 * Math.sin(a), .33 * Math.sin(a)];
    }, { foam: true });
    // The lines, the bar and the board share a moving water datum.
    m.box(0, .115, 0, .528, .121, 1.791, color, M.paint);
    for (const s of both) {
      m.rod([0, .174, s * .327], [.123, .479, s * .324], .073, .09, navy, M.fabric, 5);
      m.rod([.123, .479, s * .324], [-.193, .833, .013], .095, .109, navy, M.fabric, 5);
      m.rod([-.274, 1.243, s * .161], [.159, 1.32, s * .301], .057, .045, iron, M.fabric, 5);
    }
    m.rod([-.181, .766, 0], [-.291, 1.344, 0], .172, .223, color, M.fabric);
    orb(m, -.298, 1.527, 0, .125, .152, 0xc07d53, M.matte, 1, 6);
    cable(m, [.152, 1.32, -.483], [.152, 1.32, .483], .04, navy);
    const canopy = (u, t) => [7.6 + Math.sin(u) * 5.292 + t * .652,
      21.3 + Math.cos(u) * 5.293 - .262 * t * t, 3.842 * t + Math.cos(u)];
    for (let j = 0; j < 18; j++) {
      const a = -1.35 + j * .15, b = a + .15;
      const paint = j < 3 || j >= 15 ? navy : j % 4 < 2 ? color : chalk;
      for (const [t, end, c] of [[-.5, 0, paint], [0, .33, color], [.33, .5, navy]]) {
        m.quad(canopy(a, t), canopy(b, t), canopy(b, end), canopy(a, end), c, M.fabric);
      }
      m.rod(canopy(a, -.5), canopy(b, -.5), .126, .124, color, M.fabric, 5);
    }
    for (const s of both) for (const t of [-.5, .45]) {
      cable(m, [.152, 1.32, .41 * s], canopy(1.35 * s, t), .016, iron);
    }
  }

  cities.palanga = world => {
    const m = world.base, q = stream(world.seed + 73049);
    coast(world, q);
    const corner = m.at(48, 0, 235, Math.PI);
    pier(world, corner, 149.4, q);
    spit(world, m.at(-16, 0, 79, .37), q, 22.8, true);
    spit(world, m.at(-2, 0, -81, -.12), q, 21.8, false);
    moor(world, m.at(-193, 0, 91, -.77), q, coral, navy);
    moor(world, m.at(-184, 0, -117, -.27), q, peach, navy);
    moor(world, m.at(84, 0, 237, 1.19), q, teal, honey);
    kite(world, m.at(-155, 0, -24, .01), 0xff4924, 1);
    kite(world, m.at(-208, 0, 28, .71), 0x1acedd, 2.39);
  };
})();
