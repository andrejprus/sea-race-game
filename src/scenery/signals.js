(() => {
  "use strict";
  const {
    M,
    TAU,
    forms: { orb, ring, radial, ray },
    fittings: { pole, arms, crystal, cage, barriers },
  } = SeaRace.sceneryKit;
  const white = 0xfff8ea,
    red = 0xef3825,
    gold = 0xffba24,
    ink = 0x1e3448,
    teal = 0x28d9cb,
    wood = 0x964f2f,
    green = 0x409036;
  const both = [-1, 1],
    pi = Math.PI;
  function bar(f, a, b, r, c, mat = M.metal) {
    f.rod(a, b, r, r, c, mat, 6, true);
  }
  function face(m, fn) {
    for (const s of both) fn(m.at(0, 0, 0, s === 1 ? 0 : pi));
  }
  function roof(m, y, w, h, c) {
    m.turn(
      [
        [y, w, c],
        [y + h, 0.2, c],
      ],
      4,
      M.paint,
      false,
      true,
      pi / 4,
    );
  }
  function disc(f, r, c) {
    f.rod([0, 0, -0.7], [0, 0, 0.7], r, r, c, M.paint, 16, true);
    ring(f, 0, 0, 0, r, 0.76, ink);
  }
  function head(m, x, y, z, r, c) {
    orb(m, x, y, z, r, r, c);
    for (const t of both) orb(m, x + t * r * 0.4, y + 0.17 * r, z + 0.9 * r, 0.21 * r, 0.18 * r, ink);
  }
  const signals = {
    santorini(m, s) {
      for (const t of both) pole(m.at(t * 3, 0, 0), 6, white, 0.66);
      ring(m, 0, 6, 0, 3, 0.75, s.accent, M.paint, 0, pi);
      bar(m, [0, 6, 0], [0, 9, 0], 0.28, ink);
      m.turn(
        [
          [1, 2.7, gold],
          [2, 2, gold],
          [5, 1.56, 0xffcb52],
          [7, 0.31, ink],
        ],
        12,
        M.metal,
      );
      orb(m, 0, 0.64, 0, 0.73, 0.68, ink);
    },
    naxos(m, s) {
      pole(m, 5, white);
      face(m, (f) => ray(f, 0, 4, 0.72, 4.6, 2.8, gold, M.light, 12));
      disc(m.at(0, 4, 0), 2.52, s.accent);
    },
    rhodes(m) {
      m.turn(
        [
          [0, 2.6, green],
          [2, 1.53, wood],
          [5, 3.8, 0xa46d33],
          [6, 3.8, gold],
        ],
        10,
        M.metal,
        false,
      );
      radial(m, 5, (f, i) => f.rod([0, 5, 1], [0, i % 2 ? 10 : 8, 2], 1.3, 0.14, i % 2 ? gold : red, M.lava));
    },
    mykonos(m, s) {
      m.turn(
        [
          [0, 3.6, white],
          [4, 2.8, white],
          [5, 3.1, s.accent],
          [6.5, 0.1, red],
        ],
        12,
        M.paint,
      );
      face(m, (f) => arms(f.at(0, 4, 2.9), 8, 3.3, s.accent));
    },
    crete(m) {
      for (const t of both) m.rod([0, 1, 0], [4 * t, 7, 0], 2.42, 0.24, white, M.rock);
      m.box(0, 1, 0, 7.3, 1.7, 3, red);
      m.box(0, 2, 0, 6, 0.46, 3.3, gold);
    },
    bergen(m, s) {
      for (const [x, h, c] of [
        [-2, 4, red],
        [2, 6, s.accent],
      ]) {
        const f = m.at(x, 0, 0);
        f.box(0, h / 2, 0, 3.7, h, 4, c);
        roof(f, h, 3.4, 2.8, ink);
        face(f, (g) => g.box(0, h * 0.54, 2.1, 1.85, 2, 0.34, white, M.light));
      }
    },
    geiranger(m) {
      for (const t of both) {
        bar(m, [t * 3, 0, 0], [t, 4, 0], 0.46, ink);
        m.rod([t * 1.76, 4, -3], [t * 1.76, 6, 3], 1.42, 1.65, gold, M.metal, 10, true);
        m.rod([t * 1.76, 6, 3], [t * 1.76, 6.1, 3.23], 1.37, 1.37, 0x218aca, M.glass, 10, true);
      }
    },
    tromso(m, s) {
      for (let j = 0; j < 4; j++) {
        const f = m.at(0, 0, j * 1.8 - 2.7),
          h = 7 + (j % 2) * 2;
        for (const t of both) bar(f, [3.2 * t, 0, 0], [0, h, 0], 0.38, j % 2 ? white : s.accent, M.light);
      }
      crystal(m, 1.81, 6, teal, 0);
    },
    lofoten(m) {
      for (const t of both) pole(m.at(t * 4, 0, 0), 7, wood, 0.38);
      m.box(0, 7, 0, 9, 0.64, 0.76, wood);
      for (let j = -1; j <= 1; j++) {
        m.tri([2 * j, 5, 0], [2 * j - 1.11, 7, 0], [2 * j + 1.11, 7, 0], gold, M.paint);
        orb(m, 2 * j, 3, 0, 0.92, 2.28, white, M.paint, 0.7);
        face(m, (f) => orb(f, 2 * j, 2, 0.61, 0.26, 0.26, ink));
      }
    },
    stavanger(m, s) {
      pole(m, 8, s.accent, 1.26);
      for (let j = 0; j < 16; j++) m.at(0, j * 0.44, 0, j * 0.75).box(0, 1, 1.6, 3, 0.82, 3.2, ink, M.metal);
      m.turn(
        [
          [7, 2.6, gold],
          [8, 2.6, gold],
          [9, 1.6, ink],
        ],
        8,
        M.metal,
      );
    },
    antigua(m, s) {
      m.turn(
        [
          [0, 2.4, wood],
          [1, 3.6, ink],
          [3, 4, wood],
          [3.6, 4.1, gold],
        ],
        8,
        M.wood,
        false,
      );
      for (const t of both) {
        m.rod([t * 1.5, 4, 0], [4 * t, 6.2, 0], 1.26, 0.92, ink, M.metal, 9, true);
        disc(m.at(t * 1.42, 2.8, 2), 1.37, s.accent);
      }
    },
    barbados(m, s) {
      m.turn(
        [
          [0, 3.2, red],
          [4.4, 4, red],
          [5, 4.2, s.accent],
          [5.3, 4.1, white],
        ],
        14,
        M.metal,
      );
      radial(m, 10, (f) => bar(f, [0, 0, 3.21], [1.3, 4.8, 3.8], 0.18, gold));
      for (const t of both) {
        bar(m, [3 * t, 8, 0], [-t, 5.6, 0], 0.22, wood);
        orb(m, t * 3, 8, 0, 0.72, 0.68, ink);
      }
    },
    jamaica(m, s) {
      pole(m, 5, gold, 0.5);
      const f = m.at(0, 4, 0);
      disc(f, 3.86, ink);
      face(f, (g) => {
        for (const j of [2.4, 3.1, 3.67]) ring(g, 0, 0, 0.81, j, 0.14, j > 3.5 ? red : green);
        orb(g, 0, 0, 0.79, 1.77, 1.77, gold, M.light, 0.22);
        g.box(1, 2, 1, 0.62, 2.8, 0.33, s.accent);
      });
    },
    lucia(m) {
      for (const t of both) {
        crystal(m.at(t * 2.3, 0, 0), 2.2, 7 + t, green, t, 7);
        bar(m, [t * 3, 5, 0], [t * 3, 9, 0], 0.2, wood);
      }
      bar(m, [-3, 9, 0], [3, 9, 0], 0.21, wood);
      for (const x of [-1.6, 0, 1.6]) {
        const y = x ? 7.6 : 6.4;
        bar(m, [x, 9, 0], [x, y, 0], 0.13, ink);
        orb(m, x, y, 0, 0.59, 0.93, gold, M.light);
      }
    },
    curacao(m) {
      for (const t of both) {
        const f = m.at(t * 1.85, 0, 0);
        f.box(0, 2.5, 0, 3.61, 5, 3, t > 0 ? 0xff5084 : teal);
        ring(f, 0, 5, 0, 1.57, 0.54, white);
        f.box(0, 2, 0, 1.6, 2.3, 3.3, ink);
      }
    },
    como(m, s) {
      for (let j = 0; j < 3; j++) {
        const f = m.at(0, j * 2.35, 0);
        f.turn(
          [
            [0, 1, white],
            [1, 4.41 - j, white],
            [1.4, 4.32 - j, s.accent],
          ],
          10,
          M.rock,
          false,
        );
        pole(f, 2.5, white, 0.82);
      }
      radial(m, 5, (f) => bar(f, [0, 7, 0], [0, 8, 2], 0.33, teal, M.falls));
    },
    lugano(m, s) {
      for (const t of both) bar(m, [t * 3, 0, 0], [0, 3, 0], 0.69, ink);
      m.box(0, 4, 0, 6.8, 4, 4.7, red);
      m.box(0, 4.6, 0, 7, 2, 5, s.accent, M.glass);
      m.box(0, 6, 0, 7.4, 0.74, 5.1, white);
      for (const t of both) m.box(t * 1.5, 4.5, 0, 0.39, 2.4, 5.3, red);
      ring(m, 0, 7, 0, 1.2, 0.41, ink);
    },
    bled(m, s) {
      m.box(0, 1.2, 0, 4.4, 2.4, 4, white);
      m.turn(
        [
          [2.4, 3.2, s.accent],
          [4.8, 1.5, green],
          [6, 2.5, green],
          [9, 0.13, gold],
        ],
        8,
        M.metal,
        false,
      );
      orb(m, 0, 9, 0, 0.64, 0.58, gold, M.light);
    },
    garda(m) {
      m.turn(
        [
          [0, 3.65, 0xa55632],
          [5, 3, 0xe29d53],
          [6, 4, 0xffd697],
        ],
        8,
        M.rock,
        false,
      );
      radial(m, 8, (f) => {
        for (const t of both) f.rod([0, 5.7, 3.3], [t * 0.92, 8, 3.3], 0.65, 0.42, white, M.rock, 4, true);
        f.box(0, 3.6, 3.3, 0.45, 1.6, 0.33, ink);
      });
    },
    leman(m, s) {
      cage(m, 3, 2, white);
      radial(m, 7, (f) => {
        bar(f, [0, 2, 1.4], [0, 6, 1.72], 0.41, teal, M.falls);
        f.rod([0, 6, 1.72], [0, 7, 4.3], 0.42, 0.12, white, M.falls);
      });
      pole(m, 9, s.accent, 0.7);
      orb(m, 0, 9, 0, 1.16, 1.26, teal, M.ice);
    },
    borabora(m, s) {
      for (const t of both) for (const z of both) pole(m.at(2 * t, 0, 2 * z), 3, wood, 0.36);
      m.box(0, 3, 0, 6, 3, 5, s.accent);
      m.turn(
        [
          [4.5, 4.82, wood],
          [5, 4.54, gold],
          [8, 0.3, wood],
        ],
        8,
        M.wood,
        false,
      );
      face(m, (f) => f.box(0, 3, 2.51, 2, 2.74, 0.31, white, M.light));
    },
    tahiti(m, s) {
      orb(m, 0, 4, 0, 3.64, 4.25, wood, M.wood, 0.6);
      face(m, (f) => {
        for (const t of both) ring(f, t * 1.4, 5, 2, 1, 0.37, s.accent, M.light);
        f.box(0, 2.7, 2, 3.62, 0.75, 0.53, white);
      });
      for (let j = -2; j <= 2; j++)
        m.rod([0, 5, 0], [j * 1.67, 10 - j * j * 0.45, 0], 0.39, 0.74, j % 2 ? gold : red, M.fabric, 6, true);
    },
    fiji(m, s) {
      for (const t of both) m.rod([-3, 1, 2 * t], [3, 1, 2 * t], 1.11, 1.11, s.accent, M.wood, 7, true);
      for (const t of both) m.box(t * 2, 2, 0, 0.61, 0.64, 6, wood);
      pole(m, 8, ink);
      m.tri([0, 8, 0], [0, 3, 0], [4, 7, 0], white, M.fabric);
      m.tri([0, 8, 0], [0, 3, 0], [-3, 4, 0], red, M.fabric);
    },
    samoa(m) {
      m.rod([-3.8, 3, 0], [3.8, 3, 0], 2.1, 2.1, wood, M.wood, 10, true);
      for (const t of both) {
        m.box(t * 2.7, 1, 0, 0.6, 2, 4, gold);
        bar(m, [0, 4, 0], [t * 2.63, 8, 0], 0.41, wood);
        ring(m.at(t * 2.91, 3, 0, pi / 2), 0, 0, 0, 2.13, 0.21, gold);
      }
      m.box(0, 4.97, 0, 5, 0.3, 0.52, ink);
    },
    vanuatu(m, s) {
      for (let j = -1; j <= 1; j++) {
        const f = m.at(j * 2.5, 0, 0),
          h = 9 - 3 * j * j;
        pole(f, h, wood, 1.2);
        f.box(0, h * 0.42, 0, 0.42, h * 0.55, 2.52, ink);
        f.box(0, h * 0.83, 0, 2.51, 0.61, 2.5, j ? s.accent : white);
        orb(f, 0, h, 0, 1.14, 1.17, j ? red : gold);
      }
    },
    hakone(m) {
      for (const t of both) bar(m, [t * 3, 0, 0], [t * 2, 8, 0], 0.54, red);
      m.box(0, 5, 0, 7.3, 0.86, 1.3, red);
      m.box(0, 7, 0, 8.7, 1.31, 1.6, red);
      m.box(0, 8, 0, 9, 0.78, 1.74, ink);
      orb(m, 0, 4, 0, 0.81, 1.27, gold, M.light);
    },
    okinawa(m) {
      orb(m, 0, 3.8, 0, 4, 3.86, 0xc35426, M.rock);
      face(m, (f) => {
        for (const t of both) {
          f.rod([t * 2, 5, 0], [t * 3.4, 8, 0], 1.61, 0.12, gold, M.rock);
          orb(f, 1.4 * t, 4.7, 3.64, 0.71, 0.76, white);
          orb(f, 1.4 * t, 4.7, 4.18, 0.34, 0.33, ink);
          f.rod([t, 3, 3.72], [t, 1, 3.56], 0.5, 0.15, white, M.rock);
        }
        orb(f, 0, 3, 3.82, 1, 0.74, ink);
      });
    },
    kobe(m) {
      radial(m, 10, (f) => {
        for (const t of both) bar(f, [0, 0, 4], [-1.42 * t, 7, -2.16], 0.24, red);
      });
      m.turn(
        [
          [7, 3.2, white],
          [8, 3.2, ink],
          [9, 3, white],
        ],
        12,
        M.metal,
      );
      pole(m, 11, red, 0.26);
    },
    yokohama(m, s) {
      for (let j = -2; j <= 2; j++) {
        m.at(j * 1.52, 0, 0).turn(
          [
            [0, 1.8, s.accent],
            [4, 1.68, white, -0.22],
            [9 - j * j, 1.2, teal, 0, -1.7],
          ],
          5,
          M.glass,
          false,
        );
      }
      face(m, (f) => ring(f, 0, 4, 2, 1.76, 0.39, gold));
    },
    tokyo(m, s) {
      pole(m, 7, ink, 0.61);
      for (let j = -2; j <= 2; j++) {
        const f = m.at(j * 1.67, 0, 0);
        f.box(0, 4 - j * j * 0.34, 0, 1.44, 6 - j * j, 1.61, j % 2 ? s.accent : teal, M.light);
        f.box(0, 8 - j * j * 0.86, 0, 1.42, 1.4, 1.65, 0xff38aa, M.light);
      }
    },
    aqaba(m) {
      m.box(0, 1, 0, 7, 2, 4, 0xdd9559);
      for (const i of [-3, -1, 1, 3]) pole(m.at(i, 0, 0), 6, white, 0.6);
      m.tri([-4, 6, 0], [4, 6, 0], [0, 9, 0], 0xe27834, M.rock);
      m.box(0, 6, 0, 8, 0.75, 3, gold);
      orb(m, 0, 7, 0, 0.77, 0.71, gold, M.light);
    },
    dahab(m, s) {
      pole(m, 9, ink);
      const points = [
        [0, 10, 0],
        [4, 6, 0],
        [0, 1, 0],
        [-4, 6, 0],
      ];
      for (let j = 0; j < 4; j++)
        m.tri(points[j], points[(j + 1) % 4], [0, 6, 1], j % 2 ? s.accent : gold, M.fabric);
      for (const t of both) bar(m, [t * 4, 6, 0], [0, 1, 0], 0.27, white);
    },
    hurghada(m, s) {
      orb(m, 0, 3, 0, 4.82, 2.52, gold, M.metal, 0.71);
      m.box(0, 5, 0, 3, 2, 2, s.accent);
      bar(m, [0, 5, 0], [0, 8, 0], 0.35, ink);
      m.box(1, 8, 0, 2.51, 0.7, 0.7, ink);
      face(m, (f) => {
        for (const j of [-2, 0, 2]) orb(f, j, 3, 3.16, 0.83, 0.83, ink, M.glass, 0.56);
      });
    },
    jeddah(m, s) {
      for (let i = 0; i < 6; i++) {
        const f = m.at(0, i * 1.41, 0, i * 0.32);
        f.box(0, 0.63, 0, 7 - i * 0.5, 1.39, 4, ink, M.glass);
        f.box(0, 1.3, 0, 7.24 - i * 0.5, 0.34, 4.17, i % 2 ? s.accent : teal, M.light);
      }
    },
    suez(m, s) {
      for (const t of both) {
        pole(m.at(t * 3, 0, 0), 6, ink, 0.98);
        m.box(t * 3, 6, 0, 2.41, 1, 3, s.accent);
        m.box(t * 1.41, 2, 0, 2.72, 4, 2, red);
        m.box(t * 1.41, 3, 0, 2.72, 0.5, 2.32, white);
      }
      bar(m, [-3, 7, 0], [3, 7, 0], 0.42, gold);
    },
    bariloche(m) {
      for (const t of both) {
        bar(m, [t * 3, 0, 0], [-t * 2.7, 8, 0], 0.71, t > 0 ? red : teal);
        bar(m, [-t * 2.7, 8, 0], [-t * 3.8, 9, 1], 0.71, white);
        pole(m.at(t * 3.6, 0, 0), 6, ink, 0.21);
      }
      orb(m, 0, 4, 0, 1.28, 1.28, gold);
    },
    valdes(m) {
      orb(m, 0, 2, 0, 3.6, 2.13, 0x63544b, M.rock);
      face(m, (f) => {
        head(f, 0, 4, 1.4, 2, 0x806454);
        orb(f, 0, 3.46, 3.12, 1.48, 0.9, white);
        orb(f, 0, 3.9, 3.87, 0.56, 0.45, ink);
        for (const t of both)
          for (const y of [3, 3.44]) bar(f, [0, y, 3.87], [t * 3, y + 0.21, 3.3], 0.09, white);
      });
    },
    chiloe(m, s) {
      for (const j of [-1, 0, 1]) {
        const f = m.at(j * 2.67, 0, 0);
        pole(f, 3, wood, 0.55);
        f.box(0, 3.8 + j, 0, 2.5, 3.7, 3, j ? s.accent : red);
        roof(f, 5.6 + j, 2.36, 2, ink);
        f.box(0, 4 + j, 0, 1.21, 1.31, 3.24, white);
      }
    },
    arenas(m) {
      pole(m, 4, red, 0.54);
      orb(m, 0, 4, 0, 1.33, 1.43, gold, M.metal, 3);
      m.box(0, 4, -3.2, 4.5, 0.37, 1.1, white);
      m.tri([0, 4, -1.5], [0, 7, -3.6], [0, 4, -3.6], red, M.paint);
      for (const t of both) {
        const x = t * 2.45;
        m.box(x, 4.6, 0, 4.5, 0.55, 1.7, red);
        orb(m, 4.65 * t, 4.6, 0, 0.34, 0.37, white, M.light);
        bar(m, [x, 3.9, -0.8], [x, 3.9, 1.3], 0.71, ink);
        bar(m, [x - 0.64, 2.94, 1.4], [x + 0.64, 4.86, 1.4], 0.19, white);
        orb(m, x, 3.9, 1.5, 0.39, 0.39, gold);
      }
    },
    ushuaia(m, s) {
      pole(m, 9, ink, 0.68);
      for (let j = 0; j < 4; j++) {
        const f = m.at(0, 2 + j * 1.84, 0, j % 2 ? pi : 0.24),
          c = j % 2 ? gold : s.accent;
        f.box(0, 0, 0, 6.41, 1.38, 0.67, c);
        f.tri([3, -1.56, 0], [3, 1.56, 0], [4.92, 0, 0], c, M.paint);
      }
    },
    maldives(m, s) {
      pole(m, 4, ink, 0.54);
      for (const t of both) {
        m.tri([0, 3, 4], [4.9 * t, 6, 0], [0, 3, -4], s.accent, M.fabric);
        m.tri([0, 3, 4], [4.9 * t, 6, 0], [t * 2, 2, 0], teal, M.paint);
      }
      orb(m, 0, 3, 0, 1.71, 1.24, ink, M.paint, 2.4);
    },
    zanzibar(m, s) {
      cage(m, 3.52, 3.6, wood, 12);
      radial(m, 6, (f, i) => orb(f, 0, 4, 2.12, 1.34, 1.56, [s.accent, gold, red][i % 3]));
      orb(m, 0, 5, 0, 2.21, 1.82, green);
    },
    seychelles(m) {
      orb(m, 0, 2, 0, 3.56, 2.82, green, M.rock);
      orb(m, 0, 4, 0, 2.44, 1.25, 0xaeba43, M.rock);
      for (const t of both) {
        head(m, 0, 2, t * 3.47, 1.4, 0x87af39);
        for (const x of both) bar(m, [x, 2, 0], [x * 3.8, 1, t * 2], 0.78, green);
      }
    },
    mauritius(m) {
      pole(m, 4, wood, 0.86);
      const f = m.at(0, 4, 0);
      disc(f, 3.52, ink);
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10;
        bar(f, [0, 0, 0], [4.51 * Math.sin(a), 4.51 * Math.cos(a), 0], 0.51, gold);
      }
      orb(f, 0, 0, 0, 1.46, 1.46, red);
    },
    reunion(m, s) {
      const p = [
        [-4, 3],
        [-2.8, 3],
        [-2, 5],
        [0, 0.8],
        [1, 8],
        [2.5, 3],
        [4, 3],
      ];
      for (let i = 1; i < p.length; i++) bar(m, [...p[i - 1], 0], [...p[i], 0], 0.51, s.accent, M.lava);
      for (const t of both) pole(m.at(t * 4, 0, 0), 4, ink, 0.52);
    },
    lisbon(m) {
      m.box(0, 2.6, 0, 7, 4.89, 4.7, gold);
      for (const j of [-2, 0, 2]) m.box(j, 3.4, 0, 1.53, 2, 5, ink, M.glass);
      m.box(0, 5, 0, 7.65, 0.65, 5.1, white);
      for (const t of both) {
        bar(m, [0, 5, 0], [t * 2, 7, 0], 0.22, ink);
        bar(m, [t * 2, 7, 0], [0, 9, 0], 0.22, ink);
        orb(m, t * 3.4, 1.6, 0, 0.63, 0.64, white, M.light);
      }
    },
    stockholm(m) {
      for (const j of [-1, 0, 1]) {
        const f = m.at(j * 2.75, 0, 0);
        pole(f, 6 - j * j * 3, ink, 0.3);
        const g = f.at(0, 6 - j * j * 3, 0);
        g.box(0, 0, 0, 2.91, 1.29, 3, gold);
        for (const t of [-1, 0, 1]) bar(g, [t, 0, 0], [t * 1.27, 1.6, 0], 0.38, gold);
      }
    },
    singapore(m, s) {
      for (const j of [-1, 0, 1]) {
        const f = m.at(j * 2.72, 0, 0);
        f.box(0, 3, 0, 1.78, 6, 4, s.accent, M.glass);
        for (let i = 0; i < 4; i++) f.box(0, 1 + i * 1.23, 0, 1.84, 0.18, 4.15, teal, M.light);
      }
      m.turn(
        [
          [6, 3, ink, 0, 0, 0.38],
          [7.5, 4.9, white, 0, 0, 0.38],
        ],
        8,
        M.paint,
        false,
      );
      for (const j of [-2, 0, 2]) orb(m, j, 7.93, 0, 1, 1, green, M.leaf);
    },
    reykjavik(m, s) {
      for (let j = -3; j <= 3; j++) {
        const f = m.at(j * 1.28, 0, 0),
          h = 10 - 2 * Math.abs(j);
        pole(f, h, j % 2 ? s.accent : white, 0.81);
        f.box(0, h * 0.53, 0, 0.39, h * 0.76, 1.8, teal, M.light);
      }
    },
    monaco(m) {
      pole(m, 4, ink, 1.12);
      const f = m.at(0, 4, 0);
      disc(f, 4, gold);
      face(f, (g) => {
        for (let j = 0; j < 16; j++) {
          const a = (j * TAU) / 16;
          g.tri(
            [0, 0, 1],
            [4 * Math.sin(a), 4 * Math.cos(a), 1],
            [4 * Math.sin(a + TAU / 16), 4 * Math.cos(a + TAU / 16), 1],
            !j ? green : j % 2 ? red : ink,
            M.paint,
          );
        }
        orb(g, 0, 0, 1, 0.93, 1, gold);
        orb(g, 2, 2, 1.43, 0.56, 0.56, white, M.light);
      });
    },
  };
  Object.assign(barriers, signals);
})();
