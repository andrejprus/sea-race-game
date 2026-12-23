(() => {
  "use strict";
  const kit = SeaRace.sceneryKit;
  const {
    TAU,
    M,
    tint,
    canopy,
    pine,
    palm,
    forms: { radial, orb, ring },
  } = kit;
  const wood = 0x65402a,
    green = 0x439349,
    lime = 0x93bf3c,
    snow = 0xf5ffff,
    slate = 0x475462;
  const both = [-1, 1];
  function grove(m, q, n, fn, r = 8) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + q(-0.25, 0.25),
        d = r * Math.sqrt(i / n);
      fn(m.at(d * Math.cos(a), 0, d * Math.sin(a), q(-0.4, 0.4)), i);
    }
  }
  function crag(m, w, h, c, lean = 0, mat = M.rock, n = 6) {
    m.turn(
      [
        [-1, w, tint(c, 0.6)],
        [h * 0.26, w * 1.04, c, lean * 0.18],
        [h * 0.79, w * 0.72, tint(c, 1.14), lean * 0.7],
        [h, w * 0.18, tint(c, 1.37), lean],
      ],
      n,
      mat,
      false,
    );
  }
  function bloom(m, h, r, c, n = 6, mat = M.leaf) {
    m.rod([0, 0, 0], [0, h, 0], 0.28, 0.19, green, M.wood, 5);
    radial(m, n, (g) => g.rod([0, h, 0], [0, h + r * 0.53, r], r * 0.23, r * 0.47, c, mat, 6, true));
    orb(m, 0, h + r * 0.32, 0, r * 0.49, r * 0.48, 0xffcb22, M.paint, 1, 7);
  }
  function tree(m, h, r, c, q) {
    m.rod([0, 0, 0], [0, h, 0], r * 0.22, r * 0.09, wood, M.wood, 5);
    canopy(m.at(0, h, 0), r, c, q);
  }
  function ledge(m, r, h, c) {
    m.turn(
      [
        [-1, r, tint(c, 0.67)],
        [h * 0.53, r * 0.85, c],
        [h, r, tint(c, 1.26)],
      ],
      8,
      M.rock,
      false,
    );
  }
  function cascade(m, w, h, ice = false) {
    ledge(m, w, h, ice ? 0x71afce : slate);
    for (let j = -3; j <= 3; j++) {
      const x = w * j * 0.23;
      m.rod(
        [x, h, w * 0.72],
        [x, -0.4, w * 1.23],
        w * 0.17,
        w * 0.24,
        j % 2 ? 0xa9eeff : snow,
        ice ? M.ice : M.falls,
        5,
        true,
      );
      orb(m, x, 0.58, 1.24 * w, w * 0.29, w * 0.14, snow, M.snow, 1, 6);
    }
  }
  function reeds(m, q, n, h, c) {
    grove(m, q, n, (f) => {
      const y = q(0.4, 1) * h,
        x = q(-1, 1);
      f.rod([0, 0, 0], [x, y, 0], 0.18, 0.08, green, M.leaf, 4);
      f.rod([x, y, 0], [x, y + 1.6, 0], 0.41, 0.2, c, M.leaf, 5, true);
    });
  }
  kit.botany = { grove, crag, bloom, tree, ledge, cascade, reeds };
  kit.reserves = {
    karst(m, s, q) {
      grove(m, q, 8, (f) => {
        const h = q(10, 22);
        f.rod([0, 0, 0], [1, h, 0], 0.52, 0.35, 0x84a737, M.wood);
        for (let j = 1; j <= 4; j++) {
          f.box(0.2 * j, h * 0.2 * j, 0, 1.04, 0.23, 1.04, 0xd3db69);
          const x = j % 2 ? 4 : -3;
          f.tri(
            [0.2 * j, h * 0.2 * j, 0],
            [x, h * 0.2 * j + 2, 1],
            [x * 0.5, h * 0.2 * j + 2, 0],
            green,
            M.leaf,
          );
        }
      });
    },
    coral(m, s, q) {
      grove(m, q, 4, (f, i) => {
        const c = [0xff6055, 0xe23962, 0xff941e, 0xff847e][i],
          h = q(7, 12);
        f.rod([0, 0, 0], [0, h, 0], 1.3, 0.41, c, M.rock);
        for (let j = 1; j <= 4; j++) {
          const x = (j % 2 ? 1 : -1) * q(2, 4),
            y = (h * j) / 6;
          f.rod([0, y, 0], [x, y + 1, 0], 0.83, 0.64, c, M.rock);
          f.rod([x, y + 1, 0], [x, y + q(3, 6), 0], 0.68, 0.37, c, M.rock, 6, true);
        }
      });
    },
    harbor(m, s, q) {
      grove(m, q, 7, (f) => {
        const h = q(9, 20);
        f.rod([0, 0, 0], [0, 3, 0], 0.56, 0.35, wood, M.wood);
        f.turn(
          [
            [2, 0.5, green],
            [5, 1.85, 0x295a34],
            [h * 0.74, 1.35, green],
            [h, 0.14, lime],
          ],
          7,
          M.leaf,
          false,
        );
      });
      grove(m.at(0, 0, 6), q, 5, (f) => canopy(f.at(0, 2, 0), 2.6, 0xe34498, q), 5);
    },
    mangrove(m, s, q) {
      grove(
        m,
        q,
        3,
        (f) => {
          const h = q(8, 13);
          radial(f, 8, (g) => g.rod([0, 0, q(3, 6)], [0, h * 0.75, 0], 0.34, 1, wood, M.wood, 5));
          tree(f, h, 5.5, 0x2d953c, q);
          radial(f, 6, (g) => g.rod([0, h, 4], [0, h - q(3, 7), 4], 0.24, 0.12, lime, M.leaf, 4));
        },
        6,
      );
    },
    canyon(m, s, q) {
      grove(m, q, 4, (f) => {
        const h = q(8, 22);
        f.turn(
          [
            [0, 4, 0xb2472b],
            [h * 0.3, 2.2, 0xe57743],
            [h * 0.44, 2.6, 0xffca84],
            [h * 0.53, 1.8, 0xb34023],
            [h * 0.92, 1.2, 0xea8044],
            [h, 3.8, 0x9e4228],
            [h + 2, 3.1, 0xffb873],
          ],
          7,
          M.rock,
          false,
        );
      });
    },
    dunes(m, s, q) {
      palm(m, q(14, 18), q);
      grove(m, q, 6, (f) => radial(f, 9, (g) => g.tri([-1, 0, 0], [1, 0, 0], [0, q(2, 6), 3], lime, M.leaf)));
    },
    pine(m, s, q) {
      grove(m, q, 5, (f, i) => pine(f, q(11, 21), q, i === 0));
      for (let j = 0; j < 4; j++) orb(m, j * 2 - 3, 1, 9, 1.6, 1.5, 0xe94a34, M.leaf);
    },
    fjord(m, s, q) {
      cascade(m, 8, q(16, 25));
      for (const x of [-7, 7]) crag(m.at(x, 0, -1), 4, q(16, 29), 0x6a7180, x * 0.4);
    },
    ice(m, s, q) {
      ring(m, 0, 2, 0, 9, 3.1, 0xb0f2ff, M.ice, 0, Math.PI, 12);
      for (let j = -3; j <= 3; j++)
        m.rod([j * 2, 9 - j * j * 0.34, 0], [j * 2, q(1, 5), 0], 1, 0.08, 0x65b3db, M.ice);
    },
    whaling(m, s, q) {
      ledge(m, 9, 4, 0x867969);
      for (let j = -3; j <= 3; j++)
        for (const t of both) {
          const f = m.at(j * 2.5, 4, 0, Math.PI * 0.5);
          ring(f, 0, 7, 0, 4 + q(0, 2), 0.48, 0xeee0bf, M.rock, t > 0 ? -1.5 : 2, t > 0 ? 1.14 : 4.7, 7);
        }
    },
    volcano(m, s, q) {
      grove(m, q, 8, (f) => {
        const h = q(5, 16);
        f.turn(
          [
            [0, 3, 0x2a2534],
            [h * 0.75, 2.7, 0x503232],
            [h, 2.25, 0x342835],
            [h + 0.25, 2.3, 0xff6122],
          ],
          6,
          M.rock,
          false,
        );
        f.rod([0, h, 2], [0, 0, 3], 0.38, 0.66, 0xff7510, M.lava);
      });
    },
    aurora(m, s, q) {
      grove(m, q, 9, (f, i) =>
        crag(f, 1.8, q(6, 23), [0x38efd7, 0x459ad7, 0x9474ee][i % 3], q(-5, 5), M.ice, 4),
      );
    },
    marina(m, s, q) {
      grove(m, q, 3, (f) => palm(f, q(10, 16), q, true), 6);
      grove(m, q, 6, (f, i) => bloom(f, q(1, 4), 2, i % 2 ? 0xff5246 : 0xffe153, 5));
    },
    industrial(m, s, q) {
      grove(m, q, 4, (f) => ledge(f, 3.8, q(3, 8), 0x886045));
      reeds(m.at(0, 0, 4), q, 17, 10, 0x844022);
    },
    neon(m, s, q) {
      grove(m, q, 5, (f, i) => {
        const h = q(7, 16);
        f.rod([0, 0, 0], [0, h, 0], 0.69, 0.28, 0x392944, M.wood);
        radial(f, 7, (g) => {
          g.rod([0, h, 0], [0, h + 2, 4], 0.6, 0.18, i % 2 ? s.accent : 0x42dfff, M.light, 4);
          g.rod([0, h + 2, 4], [0, h - 2, 5], 0.34, 0.04, i % 2 ? 0xf93bd1 : 0x64fbff, M.light, 4);
        });
      });
    },
    stadium(m, s, q) {
      grove(m, q, 5, (f) => {
        const h = q(9, 16);
        tree(f, h, 3.5, 0x4ab153, q);
        for (let j = 1; j < 3; j++)
          orb(f, 0, h * (1 - j * 0.28), 0, 3.5 + j * 0.3, 1.72, j % 2 ? 0x288e47 : lime, M.leaf);
      });
    },
    pearl(m, s, q) {
      grove(
        m,
        q,
        3,
        (f) => {
          radial(f, 9, (g, i) =>
            g.rod([0, 0, 0], [0, q(2, 5), 5], 0.5, 1.75, i % 2 ? s.accent : 0xffdebc, M.rock, 7, true),
          );
          orb(f, 0, 4, 0, 3.5, 3.5, snow, M.ice);
        },
        6,
      );
    },
    spinnaker(m, s, q) {
      for (const i of [-1, 0, 1]) {
        const h = q(11, 22);
        m.at(i * 6, 0, i * i * 3).turn(
          [
            [0, 4, 0xb3a38b],
            [h * 0.37, 4.6, 0xdedacc, 1, 0, 0.4],
            [h, 0.21, snow, 4],
          ],
          5,
          M.rock,
          false,
        );
      }
    },
    delta(m, s, q) {
      grove(m, q, 5, (f) => {
        f.turn(
          [
            [0, 4, 0x507b32],
            [0.74, 4.5, 0x74b034],
            [0.9, 4.5, lime],
          ],
          9,
          M.leaf,
        );
        bloom(f, q(2, 7), 3.7, 0xff8db8, 7);
      });
    },
    fan(m, s, q) {
      for (let j = -5; j <= 5; j++) {
        const a = j * 0.24;
        m.rod(
          [j * 0.5, 0, 0],
          [Math.sin(a) * 13, Math.cos(a) * q(13, 20), 0],
          1.38,
          1.91,
          j % 2 ? 0x847563 : 0xb49971,
          M.rock,
          6,
          true,
        );
      }
    },
    cedar(m, s, q) {
      grove(
        m,
        q,
        3,
        (f) => {
          const h = q(11, 20);
          tree(f, h, 4.2, 0x29824a, q);
          for (let i = 0; i < 3; i++) canopy(f.at(i - 1, h * (0.41 + i * 0.2), 0), 6 - i, 0x226646, q);
        },
        6,
      );
    },
    copper(m, s, q) {
      grove(m, q, 6, (f) => {
        const h = q(6, 19);
        f.turn(
          [
            [0, 3, 0x8e482c],
            [h * 0.52, 3.7, 0xb85b3e],
            [h * 0.59, 3.6, 0x4cb19a],
            [h * 0.72, 3.2, 0x247965],
            [h * 0.79, 3.5, 0xb65a34],
            [h, 2, 0xf79054],
          ],
          6,
          M.rock,
          false,
        );
      });
    },
    backwater(m, s, q) {
      tree(m, 13, 8, 0x75ac44, q);
      radial(m, 17, (g) => g.rod([0, 13, 6], [0, q(1, 5), 8], 1.2, 0.23, 0x89b842, M.leaf, 5));
      reeds(m, q, 11, 3, 0xf5c681);
    },
    gust(m, s, q) {
      grove(
        m,
        q,
        5,
        (f) => {
          const h = q(8, 17);
          f.rod([0, 0, 0], [5, h, 0], 0.74, 0.19, wood, M.wood);
          for (let i = 0; i < 3; i++)
            f.rod([3, h * 0.7 + i, 0], [8, h + i, 0], 2.3, 0.33, 0x5c892d, M.leaf, 6, true);
        },
        6,
      );
    },
    terraces(m, s, q) {
      for (let i = 0; i < 5; i++) {
        const f = m.at(0, i * 2.4, -i);
        ledge(f, 12 - 1.6 * i, 2.5, 0xfff6df);
        f.turn(
          [
            [2.5, 11 - 1.6 * i, snow],
            [2.66, 11 - 1.6 * i, 0x49d5e0],
          ],
          8,
          M.glass,
        );
      }
      crag(m.at(-6, 0, -5), 3, q(13, 19), 0xe2dabc);
    },
    salt(m, s, q) {
      grove(m, q, 7, (f, i) => {
        const h = q(5, 11);
        f.turn(
          [
            [0, 4, 0xffbbb8],
            [h * 0.38, 3.2, 0xffd9ce],
            [h, 1.8, i % 2 ? 0xff95ac : snow, 1],
          ],
          4,
          M.ice,
          false,
        );
        f.at(2, h * 0.65, 0, 0.5).box(0, 1, 0, 2.7, 3, 3, 0xffefe3, M.ice);
      });
    },
    beacons(m, s, q) {
      for (const i of [-1, 0, 1]) {
        const f = m.at(7 * i, 0, i * i * 3),
          h = q(10, 18);
        ledge(f, 4.6, h, 0x645d55);
        canopy(f.at(0, h, 0), 4, 0x91ad3b, q);
        f.rod([0, h, 4], [0, 0.1, 5], 0.52, 1.26, snow, M.falls);
      }
    },
    amber(m, s, q) {
      for (const t of both) {
        const f = m.at(5 * t, 0, 0, t * 0.53);
        ring(f, 0, 1, 0, q(6, 8), 2.65, 0xdb812d, M.rock, 0, Math.PI, 10);
        orb(f, 0, 7, 0, 1.53, 3.8, 0xffbe15, M.glass);
      }
    },
    glacier(m, s, q) {
      cascade(m, 8, q(11, 17), true);
      grove(m.at(0, 0, -6), q, 6, (f) => crag(f, 3, q(13, 25), 0x6bbbe7, 1, M.ice), 5);
    },
    bear(m, s, q) {
      ledge(m, 10, 5, 0x666354);
      for (const t of both) crag(m.at(t * 7, 4, 0), 3, q(5, 10), 0x879168);
      ring(m, 0, 5, 5, 5, 2.4, 0x535360, M.rock, 0, Math.PI, 8);
      orb(m, 0, 5, 4, 4, 4, 0x252031, M.rock, 0.24);
      grove(m.at(0, 0, -4), q, 3, (f) => pine(f.at(0, 5, 0), q(8, 15), q, true), 5);
    },
    breaker(m, s, q) {
      for (let j = -3; j <= 3; j++) {
        const f = m.at(j * 3, 0, q(-3, 3), j * 0.17),
          h = q(4, 17);
        f.turn(
          [
            [0, 3.3, 0x5199ba],
            [h * 0.76, 3.7, 0x9fe0ff, -1, 0, 0.62],
            [h, 3.2, snow, -2, 0, 0.41],
          ],
          4,
          M.ice,
          false,
        );
      }
    },
    polaris(m, s, q) {
      radial(m, 8, (f) => f.rod([0, 5, 0], [0, q(6, 12), 11], 2.2, 0.03, 0x92beff, M.ice, 5));
      crag(m, 4, q(15, 21), 0xd6e8ff, 0, M.ice, 8);
    },
    bridges(m, s, q) {
      for (const t of both) {
        const f = m.at(t * 5, 0, 0);
        tree(f, 12, 4, 0xff913c, q);
        radial(f, 4, (g) => canopy(g.at(0, 9, 3), 3.7, 0xdc4628, q));
      }
      grove(m, q, 5, (f) => canopy(f.at(0, 2, 0), 3, 0xffb52c, q));
    },
    docklands(m, s, q) {
      grove(m, q, 7, (f) => ledge(f, 3.2, q(2, 7), 0x62615e));
      for (const t of both) {
        const f = m.at(6 * t, 0, 1);
        for (let i = 0; i < 4; i++) f.rod([0, 1, 0], [t * 2, q(7, 13), i], 0.65, 0.21, 0xc3894f, M.leaf);
        canopy(f.at(t * 2, 9, 2), 4, 0xefbc57, q);
      }
    },
    carnival(m, s, q) {
      grove(m, q, 6, (f, i) => {
        const h = q(6, 15),
          c = [0xff70ba, 0xffcc34, 0x9b6ddd][i % 3];
        tree(f, h, 3.7, c, q);
        canopy(f.at(1, h + 2, 0), 2.9, c, q);
      });
    },
    laser(m, s, q) {
      grove(m, q, 6, (f, i) => {
        const c = i % 2 ? s.accent : 0xff41ca;
        f.rod([0, 0, 0], [0, 9, 0], 0.85, 0.46, 0x312554, M.wood);
        for (let j = 0; j < 3; j++) {
          f.turn(
            [
              [5 + j * 3, 4 - j, c],
              [5.3 + j * 3, 4 - j, c],
            ],
            7,
            M.light,
          );
          f.turn(
            [
              [5.3 + j * 3, 4 - j, 0x6341aa],
              [9 + j * 3, 0.3, s.roof],
            ],
            7,
            M.leaf,
            false,
          );
        }
      });
    },
    obsidian(m, s, q) {
      grove(m, q, 8, (f, i) => crag(f, q(2, 4), q(8, 19), i % 2 ? 0x221b36 : 0x443957, q(-4, 4), M.glass, 3));
    },
    ash(m, s, q) {
      grove(m, q, 6, (f) => {
        const h = q(8, 15);
        f.rod([0, 0, 0], [1, h, 0], 1, 0.42, 0x473b3c, M.wood);
        for (const t of both) f.rod([0, h * 0.41, 0], [4 * t, h * 0.87, 1], 0.54, 0.21, 0x49332b, M.wood);
        orb(f, 0, 1, 0, 3, 2, 0xaca5a1, M.rock);
      });
    },
    caldera(m, s, q) {
      m.turn(
        [
          [0, 12, 0x4c2631],
          [4, 9, 0x873f22],
          [8, 7, 0x4f2c2d],
          [8.2, 6, 0xff8e00],
        ],
        10,
        M.rock,
        false,
      );
      grove(
        m.at(0, 7, 0),
        q,
        6,
        (f) => {
          const y = q(4, 13);
          const x = q(-4, 4);
          f.rod([0, 0, 0], [x, y, 0], 1.4, 0.15, 0xff5808, M.lava);
          f.rod([x, y, 0], [2 * x, y * 0.72, 1], 0.21, 0.48, 0xff9421, M.lava);
          orb(f, 2 * x, y * 0.56, 1, 0.59, 0.82, 0xffa51b, M.lava);
        },
        4,
      );
    },
    thunder(m, s, q) {
      for (let j = -2; j <= 2; j++) {
        const f = m.at(j * 4, 0, 0);
        crag(f, 3.4, q(9, 20), 0x3e465f, -3);
        f.rod([0, 1, 3], [-1, 6, 3], 0.38, 0.26, 0xa9d9fb, M.ice);
        f.rod([-1, 6, 3], [0, 9, 2], 0.26, 0.12, 0xa9d9fb, M.ice);
      }
    },
    orchid(m, s, q) {
      grove(m, q, 5, (f, i) => {
        bloom(f, q(6, 13), 4.4, i % 2 ? s.accent : 0xffc7ec, 5);
        radial(f, 4, (g) => g.rod([0, 0.6, 0], [0, 4, 4], 1.23, 0.13, green, M.leaf, 5));
      });
    },
    roots(m, s, q) {
      for (const t of both) {
        const f = m.at(t * 5, 0, 0);
        f.turn(
          [
            [0, 4, wood],
            [5, 2, wood],
            [14, 1.6, wood, t * 3],
            [19, 0.6, wood, t * 2],
          ],
          7,
          M.wood,
        );
        for (let j = -2; j <= 2; j++) ring(f, 0, 1, j, 5 + q(0, 2), 0.73, wood, M.wood, 0, Math.PI, 7);
        canopy(f.at(2 * t, 17, 0), 5, 0x4a772d, q);
      }
    },
    gulls(m, s, q) {
      for (let j = -1; j <= 1; j++) {
        const h = q(8, 19),
          f = m.at(j * 7, 0, j * j * 2);
        ledge(f, 4.6, h, 0xa6a6a0);
        f.turn(
          [
            [h, 4.6, snow],
            [h + 0.9, 4, snow],
            [h + 2, 3.7, wood],
          ],
          9,
          M.rock,
          false,
        );
        for (const t of both) orb(f, t, h + 2.7, 0, 1, 1.36, 0xe8edcb, M.rock);
      }
    },
    mills(m, s, q) {
      for (let j = -2; j <= 2; j++) {
        const f = m.at(j * 4, 0, j * j - 4);
        for (let i = -1; i <= 1; i++)
          bloom(f.at(0, 0, i * 4), q(2, 6), 2, [0xeb3629, 0xffbe1e, 0xff699c][i + 1], 4);
      }
    },
    moon(m, s, q) {
      grove(m, q, 6, (f) => {
        const h = q(5, 11);
        f.rod([0, 0, 0], [0, h, 0], 0.91, 0.54, 0x6f75c1, M.wood);
        f.turn(
          [
            [h - 0.6, 1, 0x89e2ff],
            [h, 4, 0x90f2ff],
            [h + 0.33, 4, 0x9482ec],
            [h + 2.6, 0.6, 0x7151ce],
          ],
          9,
          M.light,
        );
      });
    },
    regatta(m, s, q) {
      grove(m, q, 4, (f) => {
        const h = q(7, 12);
        tree(f, h, 4.6, 0x498922, q);
        radial(f, 6, (g) => orb(g, 0, h - 0.6, 3.4, 0.85, 0.82, 0xff9a0a, M.paint, 1, 6));
      });
    },
    fiesta(m, s, q) {
      grove(m, q, 5, (f) => {
        const h = q(6, 14);
        f.rod([0, 0, 0], [0, h, 0], 1.2, 0.82, 0x549536, M.leaf, 7, true);
        for (const t of both) {
          f.rod([0, h * 0.4, 0], [t * 2.7, h * 0.46, 0], 0.75, 0.71, green, M.leaf);
          f.rod([t * 2.7, h * 0.46, 0], [t * 2.7, h * 0.85, 0], 0.71, 0.65, green, M.leaf, 6, true);
        }
        orb(f, 0, h, 0, 1.21, 0.95, s.accent, M.leaf);
      });
    },
    watch(m, s, q) {
      grove(m, q, 5, (f) => {
        const h = q(7, 16);
        crag(f, 2.6, h, 0x55809a, 0, M.ice);
        for (let j = 1; j < 5; j++) orb(f, 0, h * j * 0.22, 0, 3.7 - j * 0.42, 1.9, snow, M.snow, 1, 7);
      });
    },
    express(m, s, q) {
      grove(m, q, 7, (f) => {
        const h = q(8, 19);
        f.rod([0, 0, 0], [0, h, 0], 0.54, 0.4, wood, M.wood);
        for (let i = 0; i < 3; i++)
          canopy(f.at(0, h * 0.59 + i * 2.8, 0), 2.65, i % 2 ? 0xf5762f : 0xffac20, q);
      });
    },
    crown(m, s, q) {
      grove(
        m,
        q,
        3,
        (f) => {
          const h = q(9, 17);
          f.rod([0, 0, 0], [0, h, 0], 1.24, 0.75, wood, M.wood);
          radial(f, 9, (g, i) => {
            const c = i % 2 ? 0xde9322 : 0xffdb53;
            g.tri([0, h, 0], [0, h + 6, 5], [2, h + 1, 5], c, M.leaf);
            g.tri([0, h, 0], [2, h + 1, 5], [0, h - 2, 7], c, M.leaf);
          });
        },
        6,
      );
    },
  };
})();
