(() => {
  "use strict";
  const {
    Model,
    Batch,
    M,
    TAU,
    forms: { radial, orb, ring, ray },
  } = SeaRace.sceneryKit;
  const white = 0xfff0cc,
    gold = 0xffbf22,
    steel = 0x354858,
    wood = 0x915530,
    red = 0xe83e1f;
  const both = [-1, 1];
  function pole(m, h, c = steel, r = 0.31) {
    m.rod([0, 0, 0], [0, h, 0], r, r, c, M.metal, 8, true);
  }
  function arms(m, n, r, c) {
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        x = Math.sin(a),
        y = Math.cos(a);
      m.rod([0, 0, 0], [r * x, r * y, 0], 0.36, 0.41, c, M.metal);
      m.quad(
        [x, y, 0.1],
        [r * x, r * y, 0.1],
        [r * x + y * 1.6, r * y - x * 1.6, 0.1],
        [x + y, y - x, 0.1],
        c,
        M.paint,
      );
    }
    orb(m, 0, 0, 0, 0.81, 0.81, gold);
  }
  function crystal(m, w, h, c, lean, n = 5) {
    m.turn(
      [
        [0, w, steel],
        [h * 0.58, w, c, lean * 0.5],
        [h, 0.09, white, lean],
      ],
      n,
      M.ice,
      false,
    );
  }
  function wheel(m, r, c, n) {
    arms(m, n, r, c);
    ring(m, 0, 0, 0, r, 0.51, c);
  }
  function cage(m, r, h, c, n = 8) {
    radial(m, n, (f) => pole(f.at(0, 0, r), h, c, 0.21));
    for (const y of [0, h * 0.48, h - 0.4])
      m.turn(
        [
          [y, r + 0.21, c],
          [y + 0.39, r + 0.21, c],
        ],
        n,
        M.metal,
        false,
        y > h * 0.7,
      );
  }
  function lantern(m, h, c) {
    pole(m, h, steel, 0.74);
    m.turn(
      [
        [h, 2.1, white],
        [h + 3, 2.1, c],
      ],
      8,
      M.light,
    );
    m.turn(
      [
        [h + 3, 3, steel],
        [h + 4, 0.4, c],
      ],
      8,
      M.metal,
    );
    radial(m, 4, (f) => pole(f.at(0, h, 2), 3, steel, 0.26));
  }
  // Coordinates use a common ten-unit footprint. The waterline skirt and
  // upper model are fitted together to the physics profile below.
  const barriers = {
    karst(m, s) {
      pole(m, 9, gold);
      orb(m, 0, 5, 0, 3.8, 4, s.accent, M.light);
      for (const y of [1, 8.4]) m.box(0, y, 0, 4, 0.9, 4, s.roof);
      radial(m, 8, (f) => f.rod([0, 2, 2.7], [0, 7, 3.6], 0.15, 0.16, gold, M.metal));
    },
    coral(m, s) {
      radial(m, 5, (f, i) => {
        const h = 4 + (i % 3);
        f.rod([0, 0, 0], [0, 3, 3], 0.94, 0.76, s.accent, M.rock);
        f.rod([0, 3, 3], [0, h, 3], 0.77, 0.57, white, M.rock, 6, true);
      });
      pole(m, 7, red, 1.08);
    },
    harbor(m, s) {
      pole(m, 7, steel, 0.63);
      m.box(0, 5.6, 0, 5, 0.67, 1, gold);
      ring(m, 0, 4, 0, 3.7, 0.67, steel, M.metal, 3.4, 6);
      ring(m, 0, 8, 0, 1.2, 0.43, s.accent);
      for (const t of both) m.tri([4 * t, 5, 0], [2 * t, 3, 0], [4.4 * t, 2, 0], gold, M.metal);
    },
    mangrove(m, s) {
      cage(m, 3.7, 5, wood, 12);
      m.turn(
        [
          [5, 3.9, s.accent],
          [7, 0.79, wood],
        ],
        12,
        M.wood,
        false,
      );
      ring(m, 0, 7, 0, 1, 0.28, wood);
    },
    canyon(m, s) {
      for (const i of [-1, 0, 1]) {
        const h = 8 - i * i * 3;
        m.at(i * 2.7, 0, 0).turn(
          [
            [0, 1.9, wood],
            [h * 0.49, 1.65, red],
            [h * 0.59, 1.75, white],
            [h, 1.35, 0xd66a35],
          ],
          5,
          M.rock,
          false,
        );
      }
    },
    dunes(m, s) {
      m.turn(
        [
          [0, 2.5, gold],
          [2, 3.8, 0xca5826],
          [5, 3.6, s.accent],
          [7, 1.7, white],
          [8, 2.1, gold],
        ],
        12,
        M.paint,
      );
      for (const t of both) ring(m, 3 * t, 5, 0, 1.46, 0.39, gold);
    },
    pine(m) {
      for (const y of [1.4, 3.9])
        for (const t of both) {
          const f = m.at(0, y, 0, y > 3 ? 1.57 : 0);
          f.rod([-3.5, 0, t * 1.39], [3.5, 0, t * 1.39], 1.39, 1.39, wood, M.wood, 9, true);
          f.rod([3.5, 0, t * 1.39], [3.57, 0, t * 1.39], 1.13, 1.13, white, M.wood, 8, true);
        }
      for (const t of both) m.box(2.4 * t, 3.1, 0, 0.62, 5.4, 5.7, gold);
    },
    fjord(m, s) {
      pole(m, 7, wood, 0.55);
      for (const t of both) {
        const f = m.at(0, 4, t * 1.1, t > 0 ? 0 : Math.PI);
        f.rod([0, 0, 0], [0, 0, 0.57], 3.7, 3.7, s.roof, M.wood, 12, true);
        ring(f, 0, 0, 0.58, 3.6, 0.45, s.accent);
        f.box(0, 0, 0.65, 1, 7, 0.38, white);
        orb(f, 0, 0, 0.9, 1.39, 1.39, gold, M.metal);
      }
    },
    ice(m) {
      for (const i of [-1, 0, 1]) crystal(m.at(i * 2.4, 0, 0), 2, 9 - i * i * 4, 0x68d4fb, i * 1.7);
    },
    whaling(m, s) {
      for (const t of both) {
        m.rod([0, 0, 0], [t * 1.6, 4, 0], 1.72, 0.88, s.roof, M.paint);
        m.rod([0, 3, 0], [t * 4.4, 6, 0], 1.67, 0.37, s.roof, M.paint);
        m.tri([t * 4.4, 6, 0], [0, 4, 0], [t * 3, 2, 0], s.accent, M.paint);
      }
    },
    volcano(m, s) {
      m.turn(
        [
          [0, 4.7, steel],
          [3, 3.5, 0x571f25],
          [4, 2.8, s.accent],
          [5, 2.4, steel],
        ],
        8,
        M.rock,
        false,
      );
      radial(m, 5, (f) => f.rod([0, 3, 0], [0, 7, 2], 1.23, 0.09, 0xff8821, M.lava));
    },
    aurora(m, s) {
      pole(m, 8, white);
      for (let j = 0; j < 3; j++)
        ring(m.at(0, 0, 0, j * 1.04), 0, 5, 0, 3.6, 0.33, j % 2 ? s.roof : s.accent, M.light);
      orb(m, 0, 5, 0, 1.82, 1.82, 0x49aaf6, M.light);
    },
    marina(m, s) {
      m.turn(
        [
          [0, 3, steel],
          [2, 3, s.accent],
          [6, 1.7, s.roof],
          [7, 3.8, white],
          [8, 3.8, steel],
        ],
        12,
        M.metal,
      );
      for (let j = 0; j < 3; j++)
        m.turn(
          [
            [2 + j, 3.2, gold],
            [2.7 + j, 3.2, gold],
          ],
          12,
          M.fabric,
        );
    },
    industrial(m, s) {
      m.box(0, 6, 0, 4, 3, 3, s.accent);
      for (const t of both) m.box(1.34 * t, 6, 0, 0.54, 3.2, 3.2, steel);
      ring(m, 0, 2.72, 0, 2.62, 0.76, s.accent, M.metal, 1.5, 6.37);
    },
    neon(m, s) {
      pole(m, 6, s.roof);
      for (const t of both) {
        const f = m.at(0, 0, t * 0.51);
        f.rod([-4 * t, 2, 0], [0, 8, 0], 0.68, 0.68, s.accent, M.light);
        f.rod([0, 8, 0], [4 * t, 2, 0], 0.68, 0.68, 0x41ffff, M.light);
        f.box(0, 2, 0, 8, 1, 1, white, M.light);
      }
    },
    stadium(m, s) {
      for (let j = -1; j < 2; j++) {
        const h = 7 - 3 * j * j + j;
        m.box(j * 2.7, h / 2, 0, 2.55, h, 4, j ? s.accent : s.roof);
        m.box(j * 2.7, h, 0, 2.6, 0.54, 4.1, white);
      }
      for (const t of both) ray(m, 0, 5, 2.1 * t, 1.6, 0.7, gold);
    },
    pearl(m, s) {
      for (const t of both)
        for (let j = -2; j <= 2; j++)
          m.rod(
            [0, 0.1, 0],
            [1.38 * j, 3 - j * j * 0.45, 3 * t],
            0.4,
            1.04,
            j % 2 ? s.accent : white,
            M.rock,
            6,
            true,
          );
      orb(m, 0, 4, 0, 2.92, 2.92, 0xfffceb, M.ice);
    },
    spinnaker(m, s) {
      pole(m, 10, steel);
      for (const t of both)
        m.tri([0, 10, 0], [4 * t, 2, 1.4 * t], [0, 1, 0], t > 0 ? s.accent : s.roof, M.fabric);
      m.box(0, 1, 0, 8, 0.95, 2, gold);
    },
    delta(m, s) {
      for (const t of both) pole(m.at(t * 3, 0, 0), 6, s.roof, 0.58);
      m.box(0, 3, 0, 6, 4, 1.7, wood);
      for (let j = 0; j < 4; j++) m.box(0, 1 + j, 0, 6.5, 0.4, 2, s.accent);
      wheel(m.at(0, 6, 0), 1.9, red, 4);
    },
    fan(m, s) {
      for (let j = -3; j <= 3; j++)
        m.rod(
          [0, 0, 0],
          [4 * Math.sin(j * 0.43), 7 * Math.cos(j * 0.43), 0],
          0.37,
          0.82,
          j % 2 ? s.accent : s.roof,
          M.rock,
          5,
          true,
        );
    },
    cedar(m, s) {
      m.turn(
        [
          [0, 1.6, wood],
          [4, 3.6, wood],
          [8, 1, gold],
        ],
        8,
        M.wood,
      );
      for (let i = 0; i < 4; i++)
        radial(
          m,
          7,
          (f) => f.rod([0, 2 + i, 1], [0, 3 + i, 4 - i * 0.38], 0.48, 1, s.roof, M.wood, 5, true),
          i * 0.5,
        );
    },
    copper(m, s) {
      m.rod([0, 3.4, -3], [0, 3.4, 3], 2.65, 2.65, 0xcd6425, M.metal, 12, true);
      for (const t of both) wheel(m.at(0, 3.4, t * 2.37), 3.3, s.accent, 7);
    },
    backwater(m, s) {
      for (const t of both) pole(m.at(t * 3, 0, 0), 4, wood);
      m.box(0, 4, 0, 7, 1, 2, s.roof);
      for (let j = -2; j <= 2; j++) {
        m.box(j * 1.35, 2, 0, 0.72, 4, 0.75, wood);
        orb(m, j * 1.35, 4.8, 0, 0.64, 0.65, j % 2 ? s.accent : white);
      }
    },
    gust(m, s) {
      pole(m, 7, white, 0.49);
      for (let j = 0; j < 4; j++)
        m.rod(
          [j - 2, 7 - j * 0.4, 0],
          [j - 1, 6.6 - j * 0.4, 0],
          1.8 - j * 0.31,
          1.49 - j * 0.31,
          j % 2 ? s.accent : white,
          M.fabric,
          9,
        );
      ring(m, -2, 7, 0, 1.6, 0.3, s.accent);
    },
    terraces(m, s) {
      m.turn(
        [
          [0, 3.8, white],
          [1.6, 3.8, s.accent],
          [2, 2, white],
          [5.3, 2, white],
          [6, 3.5, s.accent],
          [7, 3.5, white],
        ],
        8,
        M.rock,
        false,
      );
      radial(m, 8, (f) => pole(f.at(0, 2, 2), 3.4, white, 0.47));
    },
    salt(m, s) {
      for (let i = 0; i < 5; i++)
        m.at(2 * Math.sin(i * 2.4), 0, 2 * Math.cos(i * 2.4), i * 0.54).box(
          0,
          1 + i * 0.7,
          0,
          3,
          2 + i,
          3,
          i % 2 ? s.accent : white,
          M.ice,
        );
    },
    beacons(m, s) {
      lantern(m, 6, s.accent);
      for (const j of [1, 3])
        m.turn(
          [
            [j, 1.9, s.accent],
            [j + 1, 1.8, white],
          ],
          8,
          M.paint,
        );
    },
    amber(m, s) {
      ring(m, 0, 2, 0, 3.8, 0.89, s.roof, M.rock, 0, Math.PI, 10);
      crystal(m, 2.4, 5.6, s.accent, 0, 7);
    },
    glacier(m, s) {
      for (const t of both) crystal(m.at(t * 2, 0, 0), 2.6, 6, 0x6bbfee, t * 1.6, 6);
      m.box(0, 5, 0, 3.2, 3, 3, s.accent);
      m.box(0, 5.5, 0, 3.4, 1.3, 3.1, s.roof);
      pole(m, 7.8, steel);
    },
    bear(m, s) {
      orb(m, 0, 3, 0, 3.75, 3, s.roof, M.wood);
      for (const t of both) {
        orb(m, 2.45 * t, 5, 0, 1.38, 1.44, wood);
        orb(m, 0, 2.1, 2.1 * t, 2, 1.56, white);
        orb(m, 0, 2.9, 3.94 * t, 0.79, 0.53, steel);
        for (const x of both) orb(m, 1.53 * x, 3.83, 3.06 * t, 0.46, 0.39, gold, M.light);
      }
    },
    breaker(m, s) {
      m.turn(
        [
          [0, 2.8, steel],
          [4, 4.4, s.accent],
          [5, 4.4, white],
        ],
        5,
        M.paint,
        false,
        true,
        TAU / 4,
      );
      m.box(0, 6, 0, 4, 2, 3, s.roof);
      m.box(0, 7, 0, 5, 0.43, 4, s.accent);
    },
    polaris(m, s) {
      pole(m, 6, white);
      for (let j = 0; j < 2; j++) {
        const f = m.at(0, 0, 0, (j * Math.PI) / 2);
        ray(f, 0, 5, 0, 4.4, 1.8, s.accent, M.light, 8);
        ring(f, 0, 5, 0, 3, 0.28, white);
      }
    },
    bridges(m, s) {
      for (const t of both) {
        pole(m.at(3.2 * t, 0, 0), 6, s.accent, 0.72);
        m.rod([3 * t, 5, 0], [0, 2, 0], 0.54, 0.48, steel, M.metal);
      }
      m.box(0, 6, 0, 8.5, 1.3, 2, white);
      m.box(0, 1, 0, 7, 1, 2.2, s.roof);
    },
    docklands(m, s) {
      for (let j = 0; j < 2; j++) {
        const f = m.at(0, 1.4 + 2.7 * j, 0, j * 0.57);
        f.box(0, 0, 0, 7.4, 2.7, 4.8, j ? s.accent : s.roof, M.metal);
        for (let i = -3; i <= 3; i++) f.box(i, 0, 0, 0.19, 2.57, 5, white);
      }
    },
    carnival(m, s) {
      pole(m, 7, gold, 0.75);
      radial(m, 10, (f, i) => {
        const c = i % 2 ? s.accent : white;
        f.tri([-1.52, 5, 4.2], [1.52, 5, 4.2], [0, 8, 0], c, M.fabric);
        f.box(0, 4.7, 4.1, 2.7, 1, 0.46, c);
        if (i % 2) pole(f.at(0, 0, 3.5), 4.6, gold, 0.28);
      });
    },
    laser(m, s) {
      for (const t of both) {
        m.rod([0, 0, 0], [t * 4, 4, 0], 0.53, 0.53, s.accent, M.light);
        m.rod([t * 4, 4, 0], [0, 9, 0], 0.53, 0.53, 0xff35e8, M.light);
      }
      m.turn(
        [
          [2, 0.2, white],
          [4, 2.3, s.roof],
          [7, 0.2, white],
        ],
        4,
        M.light,
        false,
      );
    },
    obsidian(m, s) {
      crystal(m, 3.8, 8, 0x271f49, 1, 3);
      for (const t of both) m.rod([0, 0, 0], [3.5 * t, 5, 0], 1.45, 0.17, s.accent, M.glass, 4);
    },
    ash(m, s) {
      for (let j = -1; j < 2; j++) {
        const h = 7 - j * j * 3;
        m.at(j * 2.7, 0, 0).turn(
          [
            [0, 1.4, steel],
            [h - 2, 1.2, s.roof],
            [h - 1, 1.2, s.accent],
            [h, 1.3, steel],
          ],
          8,
          M.metal,
        );
      }
    },
    caldera(m, s) {
      cage(m, 3.4, 4, steel);
      m.turn(
        [
          [0.1, 3, red],
          [4.3, 3.25, s.accent],
          [5.3, 2.28, gold],
        ],
        9,
        M.lava,
      );
      ring(m, 3, 4, 0, 1.58, 0.48, steel);
    },
    thunder(m, s) {
      const p = [
        [-1, 0, 0],
        [3, 5, 0],
        [-2, 5, 0],
        [1, 10, 0],
      ];
      for (let j = 1; j < 4; j++) m.rod(p[j - 1], p[j], 0.94, 0.83, gold, M.light, 5, true);
      for (const t of both) pole(m.at(t * 3, 0, 0), 3, s.roof, 0.85);
    },
    orchid(m, s) {
      pole(m, 4, s.roof, 1);
      radial(m, 6, (f) => f.rod([0, 3, 0], [0, 6, 3], 0.6, 1.79, s.accent, M.leaf, 8, true));
      orb(m, 0, 6, 0, 1.77, 1.58, gold, M.light);
    },
    roots(m) {
      pole(m, 6, wood, 1.45);
      radial(m, 6, (f, i) => {
        f.rod([0, 0, 4], [0, 4, 0], 0.67, 1, wood, M.wood);
        f.rod([0, 3, 0], [0, 6 + (i % 3), 3], 1, 0.44, i % 2 ? wood : 0xd9a35c, M.wood, 6, true);
      });
    },
    gulls(m, s) {
      m.turn(
        [
          [0, 2.74, wood],
          [3, 4.3, 0xba7a38],
          [3.6, 4.5, wood],
        ],
        10,
        M.wood,
        false,
      );
      radial(m, 3, (f) => orb(f, 0, 4, 1.92, 1.56, 2, white, M.rock));
    },
    mills(m, s) {
      pole(m, 5, wood, 0.81);
      for (const t of both) arms(m.at(0, 5, 1.3 * t, t > 0 ? 0 : Math.PI), 4, 4, t > 0 ? s.accent : white);
    },
    moon(m, s) {
      ring(m, 0, 4, 0, 3.76, 1, 0xffedad, M.light, 0.98, 5.57);
      ray(m, 1.6, 5, 0, 2, 0.8, s.accent, M.light, 4);
    },
    regatta(m, s) {
      pole(m, 9, s.roof, 0.53);
      for (let i = 0; i < 3; i++) {
        const f = m.at(0, 8 - i * 2.55, 0, i * 1.1);
        f.box(0, 0, 0, 8, 0.35, 0.4, white);
        for (const t of both) f.box(2.2 * t, -1, 0, 2.8, 1.94, 0.36, [red, s.accent, s.roof][i], M.flag);
      }
    },
    fiesta(m, s) {
      cage(m, 1.96, 2, wood, 6);
      m.turn(
        [
          [2, 1, gold],
          [4, 3.5, s.accent],
          [6, 4.5, white],
          [8, 3.9, s.roof],
          [9.4, 1.7, gold],
        ],
        12,
        M.fabric,
      );
    },
    watch(m, s) {
      for (const t of both) m.rod([3 * t, 0, 0], [0, 6, 0], 0.78, 0.44, s.roof, M.metal);
      m.box(0, 6, 0, 8, 2, 2, s.accent);
      for (let j = -3; j <= 3; j++) m.box(j, 6, 0, 0.22, 2.1, 2.15, white);
      orb(m, 0, 7.5, 0, 0.9, 0.9, red, M.light);
    },
    express(m, s) {
      m.box(0, 4, 0, 3.8, 8, 3.6, s.roof);
      for (const t of both) {
        const f = m.at(0, 0, 0, t > 0 ? 0 : Math.PI);
        for (const j of [0, 1]) orb(f, 0, 6.6 - 2.7 * j, 2, 1.03, 1.03, j ? gold : red, M.light);
        f.rod([0, 3, 0], [4, 6, 0], 0.56, 0.56, white, M.metal);
      }
    },
    crown(m, s) {
      m.turn(
        [
          [0, 3, steel],
          [2, 3.56, s.roof],
          [3, 3.87, s.accent],
        ],
        10,
        M.metal,
      );
      radial(m, 7, (f, i) => {
        const h = i % 2 ? 6 : 8;
        f.tri([-2, 2, 3], [2, 2, 3], [0, h, 4], s.accent, M.metal);
        orb(f, 0, h, 4, 0.66, 0.68, white, M.light);
      });
    },
  };

  SeaRace.sceneryKit.fittings = { pole, arms, crystal, wheel, cage, lantern, barriers };
  SeaRace.hazardMeshes.barrier = (track = {}) => {
    const { sites } = SeaRace.places;
    const style = sites[track.id] ?? sites.karst;
    const id = barriers[track.id] ? track.id : "karst";
    const { radius, top } = track.id ? style : SeaRace.impacts.shapes.barrier;
    const batch = new Batch(),
      m = new Model(batch);
    m.turn(
      [
        [-4, 4.6, steel],
        [-0.4, 5, steel],
        [0.87, 5, steel],
        [1, 4.55, style.roof],
      ],
      16,
      M.metal,
    );
    radial(m, 8, (f) => f.box(0, 0.52, 4.88, 1.46, 0.46, 0.11, 0xffb01d, M.light));
    const upper = batch.count * 10;
    barriers[id](m.at(0, 1, 0), style);
    const mesh = batch.finish(),
      v = mesh.vertices;
    let height = 0,
      reach = 5;
    for (let i = upper; i < v.length; i += 10) {
      height = Math.max(height, v[i + 1]);
      reach = Math.max(reach, Math.hypot(v[i], v[i + 2]));
    }
    const y = top / height;
    // Scale normals with the inverse transpose for the variable aspect ratio.
    for (let i = 0; i < v.length; i += 10) {
      const k = radius / (i < upper ? 5 : reach);
      v[i] *= k;
      v[i + 1] *= y;
      v[i + 2] *= k;
      const x = v[i + 3] / k,
        b = v[i + 4] / y,
        z = v[i + 5] / k,
        length = Math.hypot(x, b, z);
      v[i + 3] = x / length;
      v[i + 4] = b / length;
      v[i + 5] = z / length;
    }
    return mesh;
  };
})();
