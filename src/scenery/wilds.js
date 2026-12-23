(() => {
  "use strict";
  const kit = SeaRace.sceneryKit;
  const {
    TAU,
    M,
    palm,
    pine,
    canopy,
    tint,
    forms: { orb, ring, radial },
    botany: { grove, crag, bloom, tree, ledge, cascade, reeds },
  } = kit;
  const both = [-1, 1],
    wood = 0x6b3b22,
    leaf = 0x31854a,
    moss = 0x93bd43,
    white = 0xfff8e6,
    black = 0x1e2b3c,
    gold = 0xffb028,
    blue = 0x36b8d7,
    red = 0xe64321,
    pink = 0xff679d,
    rock = 0x807d72;
  function twig(f, a, b, r, c = wood) {
    f.rod(a, b, r, r * 0.49, c, M.wood, 5, true);
  }
  function oval(m, x, y, z, r, h, c, d = 1) {
    orb(m, x, y, z, r, h, c, M.paint, d, 7);
  }
  function eyes(f, y, z, w, c = black) {
    for (const t of both) oval(f, w * t, y, z, 0.18, 0.23, c);
  }
  function leafFan(f, n, r, c) {
    radial(f, n, (g, i) => {
      const h = (i % 2 ? 0.54 : 0.91) * r;
      g.tri([0, 0, 0], [r * 0.24, h * 0.51, r * 0.6], [0, h, r], c, M.leaf);
      g.tri([0, 0, 0], [-r * 0.24, h * 0.51, r * 0.6], [0, h, r], tint(c, 0.73), M.leaf);
    });
  }
  function fruit(f, n, h, r, c, q) {
    tree(f, h, r, 0x296f34, q);
    radial(f, n, (g) => oval(g, 0, h - q(0.1, 1.1), r * 0.87, 0.64, 0.88, c));
  }
  function bird(m, h, c, beak, neck = 1) {
    for (const t of both) twig(m, [t * 0.6, 0, 0], [t * 0.6, h, 0], 0.22, gold);
    oval(m, 0, h, 0, 1.84, 1.5, c, 1.5);
    twig(m, [0, h, 1], [0, h + neck, 2], 0.64, c);
    oval(m, 0, h + neck, 2, 1.04, 1.04, c);
    eyes(m, h + neck + 0.19, 2.88, 0.5);
    m.rod([0, h + neck, 2.8], [0, h + neck - 0.26, 4.7], 0.52, 0.1, beak, M.paint, 5, true);
  }
  function outcrop(m, q, n, c, h) {
    grove(m, q, n, (f) => oval(f, 0, q(0.5, 2), 0, q(2.4, 4.3), q(2, h), c));
  }
  const sets = {
    santorini(m, s, q) {
      for (const i of [-1, 0, 1]) {
        const f = m.at(i * 6, 0, -1);
        ledge(f, 4.4, q(4, 8), 0xebe2d3);
        for (let j = 0; j < 4; j++)
          canopy(f.at(Math.sin(j), 9 - j * 1.6, 2 + j * 0.65), 2.72, j % 2 ? 0xa71865 : 0xef2794, q);
      }
    },
    naxos(m, s, q) {
      for (let j = -2; j <= 2; j++) {
        const f = m.at(j * 4, 0, j * j - 3, q(-0.3, 0.3)),
          h = q(7, 16);
        f.turn(
          [
            [0, 3.8, 0xcac0ad],
            [h * 0.46, 3.4, white],
            [h * 0.61, 3, 0xbaaba3],
            [h * 0.66, 3.04, white],
            [h, 2.6, white, 1],
          ],
          4,
          M.rock,
          false,
        );
      }
      reeds(m.at(0, 0, 6), q, 8, 4, 0x906aca);
    },
    rhodes(m, s, q) {
      grove(
        m,
        q,
        4,
        (f) => {
          const h = q(6, 11);
          for (const t of both) {
            twig(f, [0, 0, 0], [t * 2, h, 0], 1.3);
            canopy(f.at(t * 2, h, 0), 3.7, 0x8ba16a, q);
            for (let j = 0; j < 3; j++) oval(f, t * j, h - 1, 3, 0.43, 0.7, 0x333139);
          }
        },
        6,
      );
    },
    mykonos(m, s, q) {
      grove(m, q, 7, (f) => {
        const h = q(5, 11);
        f.rod([0, 0, 0], [0, h, 0], 0.73, 0.34, leaf, M.leaf);
        for (let j = 0; j < 4; j++) oval(f, j % 2 ? -1 : 1, h * j * 0.22 + 1, 0, 1.72, 1.9, 0x6fb981, 0.37);
        oval(f, 0, h, 0, 0.98, 1.4, 0xf4384a);
      });
    },
    crete(m, s, q) {
      for (const t of both) {
        const f = m.at(t * 7, 0, 0);
        f.turn(
          [
            [0, 5, 0xa95832],
            [5, 4, 0xffc583, 0, 0, 1.7],
            [10, 6, 0xbf6943, t, 0, 1.35],
            [q(13, 20), 4, 0xd9905e, t * 2],
          ],
          7,
          M.rock,
          false,
        );
        for (let j = 0; j < 3; j++) canopy(f.at(0, 4, 6 + j), 2.21, 0xd17faa, q);
      }
      m.turn(
        [
          [0.1, 3, blue, 0, 0, 3],
          [0.58, 2.9, 0x61eacd, 0, 0, 3],
        ],
        9,
        M.glass,
      );
    },
    bergen(m, s, q) {
      grove(m, q, 5, (f, i) => {
        const h = q(9, 17);
        twig(f, [0, 0, 0], [1, h, 0], 0.82, white);
        for (let j = 1; j < 6; j++) f.box(j * 0.12, (h * j) / 8, 0, 1.34, 0.4, 1.23, black);
        canopy(f.at(0, h, 0), 3.4, i % 2 ? 0xfda526 : 0xf06127, q);
        canopy(f.at(1, h - 3, 1), 3.81, 0xd88c1b, q);
      });
    },
    geiranger(m, s, q) {
      const h = q(18, 25);
      ledge(m.at(0, 0, -2), 10, h, 0x56707d);
      for (let j = -3; j <= 3; j++) {
        const x = j * 2.52,
          y = h - Math.abs(j) * 0.83;
        m.rod([x, y, 5], [x * 1.13, 0.3, 10], 0.37, 0.96, white, M.falls, 5, true);
        oval(m, x, 1, 10, 1.56, 1, 0xbbecff);
        canopy(m.at(x, h, 2), 2.72, moss, q);
      }
    },
    tromso(m, s, q) {
      grove(m, q, 4, (f, i) => {
        const h = q(7, 13);
        crag(f, 3.1, h, 0x96a8da, -1, M.ice);
        radial(f, 6, (g) => {
          g.rod([0, h, 0], [0, h + 4, 3.2], 0.32, 0.19, i % 2 ? 0x3ceae9 : 0xb480ff, M.light);
          for (const t of both) g.tri([0, h + 2, 1.3], [t * 1.4, h + 4, 1], [0, h + 4, 3], 0xe8feff, M.ice);
        });
      });
    },
    lofoten(m, s, q) {
      outcrop(m, q, 7, 0x716968, 4);
      grove(m, q, 4, (f) => {
        const g = f.at(0, 2, 0);
        oval(g, 0, 2, 0, 2.2, 2.8, black);
        oval(g, 0, 2, 1.24, 1.7, 2.4, white);
        oval(g, 0, 5, 0, 1.93, 2.1, black);
        oval(g, 0, 5, 1.3, 1.45, 1.56, white);
        eyes(g, 5.7, 2.61, 0.64);
        g.rod([0, 5, 2.3], [0, 4.7, 4.37], 1.02, 0.29, 0xff6623, M.paint, 5, true);
      });
    },
    stavanger(m, s, q) {
      const h = q(14, 20);
      m.turn(
        [
          [0, 8, 0x524c52],
          [h * 0.58, 6, 0x8e8380, 0, -1],
          [h - 3, 8.35, 0x666671, 0, 3],
          [h, 9.3, 0xa4a28d, 0, 4],
        ],
        5,
        M.rock,
        false,
      );
      for (const t of both) pine(m.at(3 * t, h, -1), q(4, 8), q, false);
    },
    antigua(m, s, q) {
      grove(
        m,
        q,
        3,
        (f) => {
          const h = q(6, 13);
          f.rod([0, 0, 0], [2, h, 0], 1.13, 0.63, wood, M.wood);
          leafFan(f.at(2, h, 0), 11, 4.5, leaf);
          for (let j = 0; j < 4; j++) oval(f, 1 + j * 0.53, h - 1, 1, 0.77, 1.1, 0xfa7a23);
        },
        6,
      );
      grove(m.at(0, 0, 4), q, 5, (f) => bloom(f, 2.8, 2.2, white, 6), 5);
    },
    barbados(m, s, q) {
      for (let j = -4; j <= 4; j++) {
        const f = m.at(j * 2.22, 0, q(-3, 4));
        for (let i = 0; i < 3; i++) {
          const h = q(5, 13),
            x = q(-1, 1);
          twig(f, [x, 0, i], [x + 1, h, i], 0.4, 0xb3b431);
          f.tri([x, h * 0.65, i], [x - 3, h + 1, i + 1], [x + 1, h, i], leaf, M.leaf);
          f.rod([x + 1, h, i], [x + 2, h + 2.7, i], 0.5, 0.15, white, M.leaf);
        }
      }
    },
    jamaica(m, s, q) {
      grove(
        m,
        q,
        5,
        (f) => {
          const h = q(8, 15);
          twig(f, [0, 0, 0], [0, h, 0], 0.96, leaf);
          leafFan(f.at(0, h, 0), 8, 5.2, 0x65b82e);
          for (let j = 0; j < 4; j++)
            for (const t of both)
              f.rod(
                [0, h - j * 0.72, 1],
                [t * 1.51, h - j * 0.73 + 0.47, 1.6],
                0.43,
                0.27,
                gold,
                M.leaf,
                6,
                true,
              );
        },
        7,
      );
    },
    lucia(m, s, q) {
      for (const t of both) {
        const f = m.at(t * 6, 0, 0);
        crag(f, 6.31, q(16, 26), 0x596956, t * 1.5);
        for (let j = 0; j < 3; j++) canopy(f.at(0, 4 + 4 * j, 5 - j), 3.4, j % 2 ? leaf : moss, q);
      }
    },
    curacao(m, s, q) {
      grove(
        m,
        q,
        3,
        (f) => {
          const h = q(7, 12);
          f.rod([0, 0, 0], [3, h, 0], 1.53, 0.54, wood, M.wood);
          for (let j = 0; j < 4; j++) {
            twig(f, [2, h - 2, 0], [j * 2, h + 2 - j, 0], 0.54);
            canopy(f.at(j * 2, h + 1 - j, 0), 3.15, j % 2 ? moss : leaf, q);
          }
        },
        5,
      );
      bird(m.at(-6, 0, 5), 4, pink, black, 4.1);
    },
    como(m, s, q) {
      for (let i = -1; i <= 1; i++) fruit(m.at(i * 6, 0, -2), 9, q(8, 12), 4.3, 0xffef21, q);
      for (let j = -4; j <= 4; j++) bloom(m.at(j * 2.2, 0, 6), q(2, 4), 1.51, 0xc93573, 5);
    },
    lugano(m, s, q) {
      grove(
        m,
        q,
        4,
        (f) => {
          const h = q(8, 15);
          twig(f, [0, 0, 0], [0, h, 0], 1.25);
          leafFan(f.at(0, h, 0), 14, 4.9, 0x7d9940);
          radial(f, 6, (g) => g.rod([0, h, 0], [0, h - 4, 4], 0.88, 0.17, 0x4c8834, M.leaf, 4));
        },
        7,
      );
    },
    bled(m, s, q) {
      reeds(m.at(0, 0, -4), q, 16, 6, 0x985e37);
      for (const t of both) {
        const f = m.at(t * 4, 0, 4, -t * 0.58);
        oval(f, 0, 2, 0, 3.7, 2, white, 1.6);
        ring(f, 0, 6, 3, 2.1, 0.71, white, M.paint, -1.7, 2, 9);
        oval(f, -1, 8, 3, 1.29, 1, white);
        f.rod([-1, 8, 3], [-1.85, 7.7, 5], 0.64, 0.15, gold, M.paint);
      }
    },
    garda(m, s, q) {
      for (let j = 0; j < 3; j++) {
        const f = m.at(0, 2.3 * j, 6 - 6 * j);
        ledge(f.at(0, -2.3 * j, 0), 7, 1 + 2.3 * j, 0xb59b7e);
        beamRow(f, q, j);
      }
      function beamRow(f, q, j) {
        for (let x = -3; x <= 3; x++) {
          twig(f, [x * 3, 0, 0], [3 * x, 5 + j, 0], 0.25);
          canopy(f.at(x * 3, 4 + j, 0), 2.2, leaf, q);
          oval(f, x * 3, 3 + j, 1.6, 0.93, 1.25, 0x652985);
        }
      }
    },
    leman(m, s, q) {
      for (const t of both) {
        const f = m.at(t * 5, 0, 0);
        for (let i = 0; i < 3; i++) {
          const g = f.at(i * 1.75, 0, 1 - i);
          twig(g, [0, 0, 0], [0, 10, 1], 0.82);
          canopy(g.at(0, 10, 1), 3.6, 0x6da352, q);
          for (let k = 0; k < 4; k++) g.rod([0, 10, 1], [1, q(3, 8), k + 2], 0.97, 0.41, 0x9a71de, M.leaf);
        }
      }
    },
    borabora(m, s, q) {
      for (const j of [-1, 0, 1]) {
        const f = m.at(6 * j, 0, 2 * j * j);
        const h = q(4, 10);
        f.turn(
          [
            [0, 2.65, 0xee7e59],
            [h, 3.28, pink],
            [h + 0.51, 2.63, 0xffc2c2],
            [h - 0.9, 2, 0x7e3061],
          ],
          10,
          M.rock,
          false,
        );
        radial(f, 9, (g) => g.rod([0, h, 2.3], [0, h + 2, 3], 0.53, 0.17, white, M.rock));
      }
    },
    tahiti(m, s, q) {
      grove(
        m,
        q,
        4,
        (f, i) => {
          const h = q(6, 13);
          tree(f, h, 4.74, leaf, q);
          radial(f, 5, (g) => bloom(g.at(0, h - 1, 3), 1.7, 1.73, i % 2 ? white : 0xfff3c7, 5));
        },
        6,
      );
    },
    fiji(m, s, q) {
      grove(
        m,
        q,
        3,
        (f) => {
          const h = q(7, 11);
          twig(f, [0, 0, 0], [0, h, 0], 1.27);
          for (let i = 0; i < 3; i++) leafFan(f.at(0, h - 2 * i, 0, i * 0.7), 6, 4.4, leaf);
          for (let i = -1; i <= 1; i++) oval(f, i, h, 2, 1, 1.6, 0xf47d24);
        },
        6,
      );
      bird(m.at(4, 1, 6), 2.8, 0x2d99ca, red, 2);
    },
    samoa(m, s, q) {
      for (const t of both) {
        const f = m.at(5 * t, 0, 0);
        twig(f, [0, 0, 0], [t, 12, 0], 1.37);
        canopy(f.at(0, 12, 0), 6, leaf, q);
        for (let j = -2; j <= 2; j++) {
          const z = q(2, 5);
          f.rod([j, 12, z], [j, 2, z], 0.41, 0.2, wood, M.wood);
          oval(f, j, 9, z, 1.2, 1.31, 0xbfe457);
        }
      }
    },
    vanuatu(m, s, q) {
      outcrop(m, q, 6, 0x494754, 5);
      for (const j of [-1, 0, 1]) {
        const f = m.at(j * 5, 0, j * j);
        const h = q(9, 17);
        f.rod([0, 1, 0], [0, h, 0], 1.3, 0.73, 0x97e9f8, M.falls);
        radial(f, 6, (g) => g.rod([0, h - 1, 0], [0, h + q(0.5, 3.2), 2], 0.69, 0.09, white, M.falls));
      }
    },
    hakone(m, s, q) {
      grove(
        m,
        q,
        4,
        (f) => {
          twig(f, [0, 0, 0], [1, 8, 0], 1.13);
          for (const x of [-3, 0, 3]) {
            twig(f, [0, 5, 0], [x, 10, 0], 0.77);
            canopy(f.at(x, 10 - Math.abs(x) * 0.44, 0), 3.7, x ? 0xff89ad : 0xffccd5, q);
          }
        },
        6,
      );
      outcrop(m, q, 5, 0x64504c, 2.1);
    },
    okinawa(m, s, q) {
      for (const i of [-1, 0, 1]) {
        const f = m.at(6 * i, 0, 0, 0.41 * i);
        const h = q(6, 13);
        f.rod([0, 0, 0], [1, h, 0], 1.41, 0.63, 0xb94326, M.rock);
        for (let j = 0; j < 4; j++) {
          f.turn(
            [
              [h - j * 1.72, 1.3, 0xf98039],
              [h + 0.7 - j * 1.72, 4 - j * 0.51, j % 2 ? 0xf35235 : 0xffc7b1],
            ],
            8,
            M.rock,
            false,
          );
        }
      }
    },
    kobe(m, s, q) {
      for (let j = -1; j <= 1; j++) {
        const f = m.at(j * 6, 0, j * j * 2);
        const h = q(9, 17);
        twig(f, [0, 0, 0], [1, h, 0], 1.26);
        for (let i = 0; i < 4; i++) {
          const x = i % 2 ? 3 : -2,
            y = h * 0.5 + i * 2;
          twig(f, [0, y - 1, 0], [x, y, 0], 0.73);
          oval(f, x, y, 0, 4 - i * 0.44, 1.36, i % 2 ? 0xdc3025 : 0xff7518);
        }
      }
    },
    yokohama(m, s, q) {
      grove(m, q, 4, (f) => {
        const h = q(6, 13);
        twig(f, [0, 0, 0], [0, h, 0], 0.73);
        for (let i = 0; i < 3; i++) {
          const y = h - i * 3;
          f.turn(
            [
              [y - 2, 1.2, 0xbc952d],
              [y, 3.8, 0xf7b717],
              [y + 1, 3.5, 0xffdb43],
              [y + 2, 0.5, 0xffee8b],
            ],
            7,
            M.leaf,
            false,
          );
        }
      });
    },
    tokyo(m, s, q) {
      grove(m, q, 6, (f, i) => {
        const h = q(6, 17);
        f.rod([0, 0, 0], [0, h, 0], 0.33, 0.16, black, M.wood);
        for (let j = 0; j < 5; j++) {
          const a = j * 1.257;
          const x = Math.cos(a) * 2.1,
            z = Math.sin(a) * 2.1;
          orb(f, x, h, z, 1.57, 2.15, i % 2 ? 0xff5d9f : 0x5cedff, M.light, 0.65, 6);
        }
        orb(f, 0, h + 1, 0, 1.1, 1.1, gold, M.light);
      });
    },
    aqaba(m, s, q) {
      for (let j = 0; j < 5; j++) {
        const f = m.at(j * 4 - 8, 0, q(-3, 3));
        const h = q(7, 15);
        f.turn(
          [
            [0, 3, 0xc1643e],
            [h * 0.39, 4, 0xe27532, 0, 0, 0.47],
            [h, 2.45, 0xf09556, 3, 0, 0.4],
          ],
          5,
          M.rock,
          false,
        );
        for (let k = 0; k < 3; k++)
          f.rod([0, h * 0.45 + k, 1.54], [3, h * 0.52 + k, 1], 0.11, 0.31, 0xf7cb86, M.sand);
      }
    },
    dahab(m, s, q) {
      grove(m, q, 6, (f) => {
        const h = q(10, 16);
        twig(f, [0, 0, 0], [0, h, 0], 0.85);
        leafFan(f.at(0, h, 0), 9, 4.2, 0x588c37);
        for (const t of both) oval(f, 1.6 * t, h - 1, 1, 1.16, 2.1, 0xd66a18);
      });
    },
    hurghada(m, s, q) {
      grove(
        m,
        q,
        3,
        (f, i) => {
          const y = q(6, 10),
            c = i % 2 ? red : 0xff7c28;
          for (let j = -3; j <= 3; j++) {
            const x = j * 1.4,
              h = y - j * j * 0.34;
            twig(f, [0, 0, 0], [x, h, 0], 0.61, c);
            for (const t of both) twig(f, [x * 0.8, h * 0.74, 0], [x + t, h + 2, 0], 0.29, 0xffc568);
          }
        },
        5,
      );
    },
    jeddah(m, s, q) {
      grove(m, q, 5, (f, i) => {
        const h = q(5, 14),
          c = i % 2 ? 0x62e8dd : 0x3686d8;
        f.turn(
          [
            [0, 2.6, 0x365985],
            [h * 0.74, 2.1, c],
            [h, 3.1, white],
            [h + 0.25, 2.42, c],
            [h - 1, 1.86, black],
          ],
          7,
          M.ice,
          false,
        );
        radial(f, 7, (g) => orb(g, 0, h, 2.7, 0.35, 0.37, 0x50f8db, M.light, 1, 5));
      });
    },
    suez(m, s, q) {
      for (let i = 0; i < 4; i++) {
        const f = m.at((i - 1.5) * 5, 0, 0, q(-0.3, 0.3)),
          h = q(5, 11);
        f.turn(
          [
            [0, 5, 0x995435],
            [h * 0.38, 5.3, 0xe1b24f],
            [h * 0.45, 5.1, white],
            [h, 1.12, 0xffdd97, 2],
          ],
          6,
          M.sand,
          false,
        );
      }
      reeds(m.at(0, 0, 6), q, 9, 3, 0xd89029);
    },
    bariloche(m, s, q) {
      for (const j of [-1, 0, 1]) {
        const f = m.at(j * 6, 0, j * j),
          h = q(9, 19);
        twig(f, [0, 0, 0], [1, h, 0], 1.3, 0xe28642);
        for (let i = 0; i < 5; i++) {
          twig(f, [0, h * 0.52, 0], [Math.cos(i) * 3, h - i, Math.sin(i) * 3], 0.65, 0xbd612e);
          canopy(f.at(Math.cos(i) * 3, h - i, Math.sin(i) * 3), 2.72, 0x357350, q);
        }
      }
    },
    valdes(m, s, q) {
      ledge(m, 10, 2.4, rock);
      grove(
        m,
        q,
        4,
        (f, i) => {
          const g = f.at(0, 2, 0),
            h = q(2, 5),
            c = i % 2 ? 0x72594d : 0x493b39;
          oval(g, 0, 1.3, 0, 2.67, 1.66, c, 1.65);
          g.rod([0, 1, 2], [0, h + 1, 3], 1.78, 1.14, c, M.rock);
          oval(g, 0, h + 1, 3, 1.31, 1.34, c);
          oval(g, 0, h + 0.66, 4, 1, 0.65, 0xdab686);
          eyes(g, h + 1.36, 4.13, 0.53);
          for (const t of both) g.tri([0, 1, -2], [t * 2, 1, -6], [0, 2, -5], c, M.rock);
        },
        6,
      );
    },
    chiloe(m, s, q) {
      grove(m, q, 6, (f) => {
        const h = q(7, 14);
        f.turn(
          [
            [0, 1.2, wood],
            [h, 1, wood, 1],
          ],
          6,
          M.wood,
        );
        const g = f.at(1, h, 0);
        radial(g, 10, (a) => a.rod([0, 0, 0], [0, 2.5, 4], 0.88, 0.18, 0x539d54, M.leaf, 5));
        for (const t of both) g.rod([0, 0, 0], [2 * t, -3, 1], 0.65, 0.18, 0xd42741, M.leaf);
      });
    },
    arenas(m, s, q) {
      for (const j of [-1, 1]) {
        const f = m.at(j * 4, 0, 0),
          h = q(7, 12);
        twig(f, [0, 0, 0], [1, h, 0], 1);
        for (let k = 0; k < 6; k++) {
          f.rod([0, h - k, 0], [9, h - k * 0.5, 0], 2.12, 0.09, k % 2 ? 0x507537 : 0x709a38, M.leaf);
        }
      }
      outcrop(m, q, 5, rock, 2.6);
    },
    ushuaia(m, s, q) {
      ledge(m, 9, 2, 0xd7e9f2);
      grove(m, q, 6, (f) => {
        const h = q(3.1, 5.2);
        oval(f, 0, h, 0, 1.89, h * 0.72, black);
        oval(f, 0, h, 1, 1.43, h * 0.61, white);
        oval(f, 0, h * 1.7, 0, 1.53, 1.68, black);
        eyes(f, h * 1.7 + 0.3, 1.32, 0.56, white);
        f.rod([0, h * 1.7, 1], [0, h * 1.7 - 0.41, 2.53], 0.52, 0.1, gold, M.paint);
        for (const t of both) f.rod([t, h * 1.34, 0], [2.5 * t, h * 0.64, 0], 0.68, 0.22, black, M.paint);
      });
    },
    maldives(m, s, q) {
      grove(m, q, 5, (f, i) => {
        const h = q(3, 8);
        f.rod([0, 0, 0], [0, h, 0], 1.36, 1.72, 0xc15894, M.rock);
        radial(f, 10, (a, j) => {
          const y = h + 2 + (j % 3);
          a.rod([0, h, 0], [0, y, 3], 0.75, 0.28, i % 2 ? 0x169ec5 : 0x845dca, M.leaf);
          orb(a, 0, y, 3, 0.43, 0.48, 0x58ffdf, M.light, 1, 5);
        });
      });
    },
    zanzibar(m, s, q) {
      grove(m, q, 4, (f) => {
        const h = q(7, 13);
        f.turn(
          [
            [0, 2, wood],
            [h * 0.41, 1.27, 0xd78e58],
            [h, 0.42, wood, 2],
          ],
          6,
          M.wood,
        );
        for (let j = 0; j < 3; j++) {
          const y = h - j * 2;
          canopy(f.at(j, y, 0), 3.6, j % 2 ? 0x217442 : leaf, q);
          radial(f, 5, (g) => oval(g, 0, y - 1, 3, 0.44, 0.73, 0xde241f));
        }
      });
      bird(m.at(0, 1, 8), 2.8, white, black, 1.8);
    },
    seychelles(m, s, q) {
      for (let i = 0; i < 5; i++) {
        const f = m.at(i * 4 - 8, 0, q(-2, 3));
        const h = q(8, 19);
        f.turn(
          [
            [0, 3.6, 0xe5bd8a],
            [3, 3, 0xd39763],
            [h * 0.75, 4.6, 0xe9b383, 1],
            [h, 2.2, 0xffdaa4, 2],
          ],
          8,
          M.rock,
        );
        for (let j = -1; j <= 1; j++)
          f.rod([j, 3, 2.74], [1 + j, h * 0.72, 4.4], 0.17, 0.23, 0xac714f, M.rock);
      }
      palm(m.at(-6, 0, 7), 11, q);
    },
    mauritius(m, s, q) {
      const palette = [0xbb3928, 0xb76e31, 0xeb993d, 0xc886ac, 0x9671a4, 0xbc633a, 0xeec455];
      for (let j = 0; j < 7; j++) {
        const f = m.at(0, 0.82 * j, -j * 0.79);
        f.turn(
          [
            [0, 11 - j, palette[j]],
            [1.75, 10.4 - j, palette[j]],
          ],
          12,
          M.sand,
          false,
        );
      }
      bird(m.at(0, 6, -3), 1.6, 0x847465, gold, 2.4);
    },
    reunion(m, s, q) {
      for (let i = 0; i < 3; i++) {
        const f = m.at(i * 7 - 7, 0, 0);
        crag(f, 5, q(14, 22), 0x433d43, q(-1, 1), M.rock, 7);
        ring(f, 0, 2, 3, 3.5, 0.67, 0xff5726, M.lava, 0, Math.PI, 10);
        f.rod([0, 4, 4], [0, 0.1, 10], 0.42, 1.68, 0xff7c18, M.lava);
      }
    },
    lisbon(m, s, q) {
      grove(
        m,
        q,
        4,
        (f) => {
          const h = q(9, 14);
          twig(f, [0, 0, 0], [0, h, 0], 1.07);
          for (const t of both) {
            twig(f, [0, h * 0.43, 0], [3 * t, h - 0.7, 0], 0.64);
            canopy(f.at(3 * t, h, 0), 4.4, 0x9567db, q);
          }
          canopy(f.at(0, h + 2, 0), 3.52, 0xc997fd, q);
        },
        6,
      );
    },
    stockholm(m, s, q) {
      for (const t of both) {
        const f = m.at(t * 5, 0, -1);
        pine(f, 14, q, false);
        ledge(f, 4.6, 2.4, 0xa5897c);
      }
      const f = m.at(0, 0, 6);
      for (const x of both) for (const z of both) twig(f, [x, 0, z * 2], [x, 4, z * 2], 0.54);
      oval(f, 0, 5, 0, 2.7, 2.4, 0x69391e, 1.55);
      oval(f, 0, 8, 2, 1.89, 2.43, 0x8c4c26);
      eyes(f, 8.35, 3.69, 0.55);
      oval(f, 0, 7, 3.75, 1.21, 0.72, black);
      for (const t of both) {
        twig(f, [0, 9, 2], [t * 5, 12, 2], 0.74, 0xe5c190);
        for (let j = 1; j <= 3; j++)
          twig(f, [t * j * 1.54, 9 + j, 2], [t * j * 1.83, 11 + j, 2], 0.42, white);
      }
    },
    singapore(m, s, q) {
      grove(
        m,
        q,
        3,
        (f, i) => {
          const h = q(9, 15);
          f.turn(
            [
              [0, 2, wood],
              [h * 0.55, 1.65, 0x6d6c3e],
              [h, 5.3, 0x49a034],
            ],
            9,
            M.leaf,
            false,
          );
          radial(f, 10, (g) => {
            g.rod([0, 0, 2], [0, h, 5], 0.26, 0.39, i % 2 ? pink : 0x98f3b1, M.light);
            g.rod([0, h, 5], [0, h + 2, 6], 0.56, 0.14, leaf, M.leaf);
          });
          canopy(f.at(0, h, 0), 5.4, 0x60b539, q);
        },
        6,
      );
    },
    reykjavik(m, s, q) {
      for (let i = 0; i < 4; i++) {
        const f = m.at(i * 5 - 7.5, 0, q(-3, 4));
        ledge(f, 4.6, 3, 0x555963);
        f.turn(
          [
            [3, 4, 0x519cba],
            [3.3, 3.6, 0x74f4f3],
          ],
          12,
          M.glass,
        );
        for (let j = 0; j < 4; j++)
          orb(f, Math.sin(j) * 1.3, 4 + j * 2, 0, 0.89 + j * 0.47, 1.7, 0xcdeff5, M.falls, 1, 6);
      }
    },
    monaco(m, s, q) {
      for (const x of [-8, -4, 0, 4, 8]) {
        const f = m.at(x, 0, x * x * 0.06);
        tree(f, q(6, 11), 2.9, 0x217341, q);
        for (let j = 0; j < 4; j++) {
          const g = f.at(0, 0, 0, j * 1.57);
          bloom(g.at(0, 0, 2.68), q(2, 4), 1.47, j % 2 ? 0xff3131 : 0xfff1de, 6);
        }
      }
    },
  };
  Object.assign(kit.reserves, sets);
})();
