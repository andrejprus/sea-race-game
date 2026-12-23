(() => {
  "use strict";
  // Front faces +Z. All details are in metres above the local quay.
  const kit = SeaRace.sceneryKit;
  const {
    TAU,
    M,
    tint,
    forms: { orb, ring, radial, ray },
    buildings: { hall, drum, flag, frame, clock, spin },
  } = kit;
  const pi = Math.PI,
    both = [-1, 1],
    white = 0xfff6df,
    ink = 0x143448,
    blue = 0x1571bc,
    gold = 0xffb429,
    wood = 0x86422b,
    red = 0xe03c25,
    light = 0xffdd94,
    green = 0x178471,
    teal = 0x14dfde;
  function beam(m, a, b, r, c, mat = M.metal) {
    m.rod(a, b, r, r, c, mat, 6, true);
  }
  function shaft(m, x, z, h, r, c) {
    beam(m, [x, 0, z], [x, h, z], r, c);
  }
  function roof(m, w, y, d, h, c) {
    for (const t of both) {
      m.quad([0, y + h, d], [w * t, y, d], [w * t, y, -d], [0, y + h, -d], c, M.paint);
      beam(m, [0, y + h, d], [t * w, y, d], 0.23, white);
      m.tri([w, y, d * t], [-w, y, d * t], [0, y + h, d * t], tint(c, 0.8), M.paint);
    }
    beam(m, [0, y + h, -d], [0, y + h, d], 0.35, c);
  }
  function arcade(m, n, r, h, c) {
    for (let i = 0; i < n; i++) {
      const x = (2 * i - n + 1) * r;
      ring(m, x, h, 0, r, 0.5, c, M.rock, 0, pi, 9);
      shaft(m, x - r, 0, h, 0.52, c);
      m.box(x, h + r + 0.45, 0, r * 2 + 0.1, 0.9, 1.3, c);
      orb(m, x, h + 0.5, 0, 0.42, 0.6, light, M.light, 1, 6);
    }
    shaft(m, n * r, 0, h, 0.52, c);
  }
  function bell(m, r, c = gold) {
    m.turn(
      [
        [-r, r, c],
        [-r * 0.72, 0.87 * r, c],
        [r * 0.4, 0.65 * r, c],
        [r, 0.24 * r, c],
      ],
      12,
      M.metal,
    );
    orb(m, 0, -r, 0, r * 0.31, r * 0.36, ink);
  }
  function vessel(m, w, c) {
    m.turn(
      [
        [0, w * 0.62, ink, 0, 0, 0.29],
        [2, w, c, 0, 0, 0.29],
        [2.5, w, white, 0, 0, 0.29],
      ],
      10,
      M.paint,
      false,
    );
  }
  function spire(m, r, h, c) {
    m.turn(
      [
        [0, r, c],
        [h * 0.19, r * 0.86, c],
        [h, 0.12, gold],
      ],
      8,
      M.metal,
      false,
    );
    orb(m, 0, h, 0, 0.46, 0.54, light, M.light);
  }
  function lights(m, w, y, z, c, n) {
    for (let j = 0; j < n; j++) orb(m, (j / (n - 1) - 0.5) * w, y, z, 0.38, 0.38, c, M.light, 1, 6);
  }
  const harbors = {
    santorini(m, { accent }, world) {
      for (const i of [-1, 0, 1]) {
        const f = m.at(8 * i, 0, i * i * 4),
          h = i === 1 ? 20 : i === 0 ? 13 : 8;
        hall(f, 8, h, 10, white, accent, 2);
        if (i !== 1) {
          orb(f, 0, h + 0.5, 0, 4.4, 5.2, accent, M.paint);
          shaft(f, 0, 0, h + 7, 0.21, white);
        }
      }
      const f = m.at(8, 20, 4);
      arcade(f, 1, 3.2, 4, white);
      const b = world.move(f.at(0, 5, 0), (t) => [0, 0, 0, 0, 0, 0.36 * Math.sin(2 * t)]);
      bell(b.at(0, -2, 0), 1.82);
      arcade(m.at(-4, 0, 10), 3, 2.7, 3, white);
    },
    naxos(m, { accent }) {
      // A monumental marble doorway with a suspended sun and an olive frieze.
      const stone = 0xffedc4;
      for (let j = 0; j < 4; j++) m.box(0, j * 1.25, 0, 30 - 2 * j, 2.2, 19 - 2 * j, stone, M.rock);
      for (const s of both) {
        m.box(s * 8, 15, 0, 4, 23, 6, stone, M.rock);
        m.box(s * 8, 25, 0, 6, 2, 7, white);
        for (let j = -1; j < 2; j++) shaft(m, s * 8 + j, 3, 24, 0.24, white);
      }
      m.box(0, 28, 0, 24, 4, 7, stone);
      m.box(0, 28, 3.6, 22, 1, 0.28, accent);
      ring(m, 0, 17, 0, 5, 0.64, gold);
      ray(m, 0, 17, 0, 4, 2, light, M.light, 12);
      lights(m, 19, 28, 4, light, 9);
    },
    rhodes(m, { accent }) {
      hall(m, 22, 9, 13, 0xcca472, wood, 1);
      for (const s of both) {
        const f = m.at(s * 9, 0, 0);
        f.turn(
          [
            [0, 6, 0xc0956b],
            [13, 4, 0xedc697],
            [17, 5, 0xe4c090],
          ],
          8,
          M.rock,
          false,
        );
        radial(f, 8, (g) => g.box(0, 17.9, 4.45, 2, 2, 1.35, 0xdbb078));
      }
      // Bronze guardian carrying a torch above the gate.
      for (const s of both) beam(m, [s * 4, 9, 0], [s * 1.5, 19, 0], 1.2, green);
      m.turn(
        [
          [18, 3.2, green],
          [26, 4.2, green],
          [27, 1.6, gold],
        ],
        7,
        M.metal,
        false,
      );
      orb(m, 0, 29, 0, 2.55, 3, green, M.metal);
      beam(m, [-3, 25, 0], [-8, 31, 0], 1, green);
      m.rod([-8, 30, 0], [-8, 36, 0], 1.2, 2, gold, M.metal);
      spire(m.at(-8, 36, 0), 1.8, 4, 0xff6820);
      m.rod([4, 23, 0], [4, 23, 3], 4, 4, accent, M.metal, 14, true);
      ray(m, 4, 23, 3.1, 3, 1.5, gold);
    },
    mykonos(m, { accent }, world) {
      drum(m, 8, 16, white, accent, 14);
      roof(m, 10, 16, 8, 6, 0xbf603f);
      const f = spin(world, m.at(0, 15, 9), 0.43);
      for (let j = 0; j < 12; j++) {
        const a = (TAU * j) / 12,
          x = Math.sin(a),
          y = Math.cos(a);
        beam(f, [0, 0, 0], [x * 13, y * 13, 0], 0.17, wood);
        f.tri(
          [2 * x, 2 * y, 0.1],
          [12 * x, 12 * y, 0.1],
          [11 * x + 4 * y, 11 * y - 4 * x, 0.1],
          j % 3 ? white : 0x58b4fc,
          M.fabric,
        );
      }
      ring(f, 0, 0, 0, 12, 0.14, wood);
      orb(f, 0, 0, 0, 1.5, 1.5, gold);
      for (const s of both) hall(m.at(s * 11, 0, 0), 6, 7, 7, white, accent, 1);
    },
    crete(m) {
      for (let j = 0; j < 3; j++) {
        const f = m.at(0, 7 * j, -3 * j),
          n = 5 - j;
        f.box(0, 0.6, 0, n * 5 + 2, 1.2, 13, 0xf3cb87);
        f.box(0, 4, -4, n * 5, 7, 4, wood);
        for (let i = 0; i < n; i++) {
          const g = f.at((i - (n - 1) / 2) * 5, 1, 5);
          g.turn(
            [
              [0, 0.88, red],
              [5, 1.36, red],
              [5.3, 1.53, ink],
              [6, 1.5, ink],
            ],
            10,
            M.paint,
          );
        }
        f.box(0, 7.3, 0, n * 5 + 2, 1.4, 14, ink);
        f.box(0, 7.3, 7.1, n * 5, 0.46, 0.27, 0x35b9be);
      }
      for (const s of both) m.rod([0, 22, -4], [5 * s, 29, -4], 2.65, 0.44, white, M.rock);
    },
    bergen(m, { accent }) {
      for (let j = -2; j <= 2; j++) {
        const f = m.at(j * 5.7, 0, 1 - j * j * 0.45),
          h = 12 + ((j + 2) % 3) * 3;
        const c = [0xc53826, 0xf4a431, 0xf2eee3, accent, 0xb53523][j + 2];
        hall(f, 5.55, h, 12, c, ink, 3);
        roof(f, 2.92, h, 6.6, 5, ink);
        f.box(0, h + 1.6, 6.7, 1.45, 2, 0.28, light, M.light);
        for (const x of [-2.4, 2.4]) f.box(x, h / 2, 6.4, 0.29, h, 0.3, white);
        f.box(0, h, 8, 0.35, 0.4, 4, wood);
        beam(f, [0, h, 10], [0, h - 4, 10], 0.09, ink);
        f.box(0, h - 4, 10, 1.56, 1.48, 1.46, wood, M.wood);
      }
    },
    geiranger(m, { accent }, world) {
      for (const s of both) beam(m, [s * 13, 0, 2], [s * 6, 20, 0], 1.65, ink);
      hall(m.at(0, 20, 0), 25, 6, 10, accent, white, 1);
      m.box(0, 19, 7, 23, 1.1, 7, ink);
      for (let j = 0; j < 9; j++) m.box(j * 2.7 - 10.8, 20, 10, 0.35, 2, 0.34, white);
      lights(m, 21, 19, 10.7, light, 9);
      for (let j = 0; j < 28; j++) m.box(0, 0.7 * j, 13 - 0.62 * j, 4.5, 1, 1.05, 0xb79866, M.wood);
      const f = world.move(m.at(0, 28, 0), (t) => [0, 0, 0, Math.sin(0.52 * t) * 0.81]);
      f.rod([0, 0, -3], [0, 2, 5], 1.42, 2.21, ink, M.metal, 12, true);
      f.rod([0, 2, 5], [0, 2.2, 5.5], 2, 2, teal, M.glass, 12, true);
    },
    tromso(m, { accent }) {
      for (let j = -4; j <= 4; j++) {
        const y = 30 - 2.6 * (j + 4),
          z = j * 3;
        m.tri([-12, 0, z], [12, 0, z], [0, y, z], j % 2 ? 0x3591bc : accent, M.glass);
        for (const s of both) beam(m, [s * 12, 0, z], [0, y, z], 0.71, white);
        beam(m, [0, y, z], [0, y - 2.6, z + 3], 0.38, teal, M.light);
      }
      for (let j = -4; j <= 4; j++)
        m.box(j * 1.4, 4, 12.1, 0.49, 9 - Math.abs(j), 0.25, j % 2 ? light : teal, M.light);
      ring(m, 0, 14, 3, 4, 0.63, light, M.light);
    },
    lofoten(m) {
      for (const s of both) {
        const f = m.at(s * 9, 0, -3);
        hall(f, 9, 9, 13, red, ink);
        roof(f, 5.4, 9, 7.6, 5, ink);
        for (let j = 0; j < 5; j++) {
          const g = f.at(0, 0, 7 + j * 1.5);
          for (const t of both) beam(g, [t * 4, 0, 0], [-t, 12, 0], 0.31, wood);
        }
        beam(f, [0, 10, 6], [0, 10, 14], 0.37, wood);
        for (let j = 0; j < 6; j++) {
          const z = 8 + j;
          f.rod([0, 10, z], [2, 5, z], 0.16, 0.52, 0xe9bd83, M.fabric, 6, true);
          f.rod([0, 10, z], [-2, 5, z], 0.16, 0.52, white, M.fabric, 6, true);
        }
      }
      vessel(m.at(0, 0, 4, pi / 2), 8, 0x2a7197);
    },
    stavanger(m, { accent }, world) {
      for (const x of [-8, 8]) for (const z of [-6, 6]) shaft(m, x, z, 11, 1.8, ink);
      m.box(0, 11, 0, 28, 3, 19, gold);
      hall(m.at(-7, 12, 0), 11, 9, 13, white, accent);
      frame(m.at(6, 12, 0), 21, 5, 0xe34326);
      const f = world.move(m.at(6, 19, 0), (t) => [0, 2 * Math.sin(t), 0, t * 1.3]);
      f.rod([0, -11, 0], [0, 12, 0], 0.95, 0.95, ink, M.metal);
      for (let j = 0; j < 20; j++) f.at(0, j * 0.95 - 9, 0, j * 0.85).box(0, 0, 1, 2.6, 0.74, 1.3, gold);
      lights(m, 26, 11, 9.7, light, 11);
    },
    antigua(m, { accent }) {
      hall(m.at(0, 0, -5), 25, 9, 10, white, accent);
      for (const s of both) arcade(m.at(s * 10, 0, 2, pi / 2), 3, 2.7, 4, 0xffcc88);
      const f = m.at(0, 4, 7);
      vessel(f, 13, wood);
      for (let j = -1; j <= 1; j++) {
        const x = j * 7,
          h = 22 - 6 * j * j;
        shaft(f, x, 0, h, 0.23, wood);
        for (let k = 0; k < 2; k++) {
          const y = h - 5 - 6 * k;
          f.quad(
            [x - 3, y + 4, 0],
            [x + 3, y + 4, 0],
            [x + 2.6, y - 1, 1],
            [x - 3, y - 1, 1],
            j ? white : accent,
            M.fabric,
          );
          beam(f, [x - 3.5, y + 4, 0], [x + 3.5, y + 4, 0], 0.15, wood);
        }
      }
    },
    barbados(m, { accent }, world) {
      for (const s of both) {
        hall(m.at(10 * s, 0, 0), 7, 8, 13, accent, ink);
        roof(m.at(10 * s, 0, 0), 4, 8, 7, 4, white);
      }
      drum(m, 7.6, 8, white, green);
      arcade(m.at(0, 0, 9), 3, 3, 4, 0xc35732);
      const f = world.move(m.at(0, 8, 0), (t) => [0, 0.4 * Math.sin(3 * t), 0, 0, 0, 0.1 * Math.sin(t)]);
      f.turn(
        [
          [0, 6, red],
          [10, 8, red],
          [11, 8.2, white],
          [11.3, 8.2, gold],
        ],
        16,
        M.metal,
      );
      radial(f, 14, (g) => g.rod([0, 0, 6], [0, 11, 8], 0.31, 0.31, gold, M.metal));
      for (const s of both) beam(f, [s * 13, 22, 0], [-s * 3, 11, 0], 0.54, wood);
    },
    jamaica(m, { accent }, world) {
      hall(m, 23, 10, 12, 0x207047, gold);
      roof(m, 13, 10, 7, 4, 0xa72718);
      for (const s of both) {
        const f = m.at(10 * s, 0, 7);
        f.box(0, 11, 0, 6, 22, 4, ink);
        for (let j = 0; j < 3; j++) {
          const y = 4 + j * 7;
          f.rod([0, y, 2], [0, y, 3], 2.72, 1.55, [green, gold, red][j], M.metal, 12, true);
          orb(f, 0, y, 3, 1.34, 1.34, ink);
        }
      }
      const f = spin(world, m.at(0, 17, 7), 1);
      f.rod([0, 0, -1], [0, 0, 0], 6.9, 6.9, ink, M.paint, 24, true);
      ring(f, 0, 0, 0.14, 5.6, 0.23, gold);
      orb(f, 0, 0, 0.25, 2.35, 2.35, accent, M.light, 0.1);
      f.box(0, 4, 0.34, 0.51, 2, 0.32, white);
    },
    lucia(m, { accent }) {
      for (const s of both) {
        const f = m.at(s * 7, 0, 0);
        for (let j = 0; j < 4; j++) {
          const h = 5.1 * j;
          hall(f.at(-s * j, h, -j * 1.7), 12 - j * 2, 5, 10 - j, accent, wood, 1);
          f.box(-s * j, h + 5, 6 - 2 * j, 13 - 2 * j, 0.7, 5, white);
        }
        spire(f.at(-3 * s, 20, -5), 3, 10, green);
      }
      m.box(0, 15, 6, 13, 0.83, 4, wood);
      for (const s of both) beam(m, [s * 7, 21, 5], [0, 15, 7], 0.22, gold);
      orb(m, 0, 11, 9, 3, 4, 0xff851a, M.light);
    },
    curacao(m, { accent }) {
      for (let j = -1; j <= 1; j++) {
        const f = m.at(9 * j, 0, 2 - j * j),
          h = 13 + 4 * (1 - j * j),
          c = [0xff8a30, accent, 0xee4470][j + 1];
        hall(f, 8.8, h, 12, c, white, 3);
        for (let k = 0; k < 4; k++) f.box(0, h + 1 + 1.2 * k, 4, 8 - 1.6 * k, 1.4, 4, c);
        for (const t of both) ring(f, 2.2 * t, h + 2, 6.3, 1.81, 0.42, white);
        orb(f, 0, h + 6, 5.5, 0.9, 1.26, gold);
        f.box(0, h * 0.45, 7, 8, 0.5, 2.5, white);
      }
    },
    como(m, { accent }) {
      hall(m, 25, 11, 11, 0xfab96f, accent, 2);
      arcade(m.at(0, 0, 8), 5, 2.63, 5, white);
      const f = m.at(0, 11, -2);
      drum(f, 6, 9, white, white);
      orb(f, 0, 9.4, 0, 6.45, 5.46, 0x458875, M.metal);
      spire(f.at(0, 14.5, 0), 1.18, 5, gold);
      for (const s of both) {
        const g = m.at(s * 10, 12, 0);
        g.rod([0, 0, 0], [0, 2, 0], 0.9, 1.9, white, M.rock);
        orb(g, 0, 3, 0, 2.3, 1.8, 0x3c9538, M.leaf);
      }
      for (let j = 0; j < 3; j++)
        m.turn(
          [
            [j * 2, 1.2, white, 0, 12],
            [j * 2 + 1, 3.8 - j, white, 0, 12],
          ],
          10,
          M.rock,
        );
      shaft(m, 0, 12, 5, 0.64, white);
      m.rod([0, 5, 12], [0, 10, 12], 0.51, 0.19, teal, M.falls);
    },
    lugano(m, { accent }, world) {
      // A sloping funicular track on trestles, with two counterbalanced cars.
      hall(m.at(-8, 0, 0), 12, 8, 12, white, red);
      hall(m.at(10, 0, 0), 7, 23, 11, accent, ink, 5);
      roof(m.at(10, 0, 0), 5, 23, 7, 5, red);
      for (let j = 0; j < 9; j++) {
        shaft(m, j * 3 - 12, 9.5, 4 + j * 2, 0.39, wood);
        m.box(j * 3 - 12, 3.8 + j * 2, 9.5, 0.76, 0.62, 5, wood);
      }
      for (const s of both) {
        beam(m, [-13, 3.4, 9.5 + 2 * s], [13, 20.7, 9.5 + 2 * s], 0.44, ink);
        const f = world.move(m.at(0, 12.58, 9.5 + 2 * s), (t) => {
          const x = 8 * s * Math.sin(0.49 * t);
          return [x, (x * 2) / 3, 0];
        });
        f.box(0, 1.3, 0, 5.6, 3.8, 3.32, s > 0 ? red : gold);
        f.box(0, 1.65, 0, 5.77, 1.92, 3.5, ink, M.glass);
        f.box(0, 3.2, 0, 6, 0.52, 3.7, white);
      }
    },
    bled(m) {
      hall(m.at(-4, 0, -1), 17, 10, 13, white, 0xa14534);
      roof(m.at(-4, 0, -1), 9, 10, 8, 8, 0x974331);
      const f = m.at(7, 0, 2);
      hall(f, 7, 22, 8, white, wood, 3);
      clock(f.at(0, 18, 4.35), 2.7);
      f.turn(
        [
          [22, 4, green],
          [25, 2.2, green],
          [27, 3, green],
          [30, 1, green],
          [35, 0.14, green],
        ],
        8,
        M.metal,
        false,
      );
      f.box(0, 35, 0, 0.32, 4, 0.32, gold);
      f.box(0, 36, 0, 2.2, 0.32, 0.32, gold);
      for (let j = 0; j < 10; j++) m.box(-4, j * 0.48, 14 - j * 0.87, 5, 1.3, 1, 0xecc78d, M.rock);
      bell(m.at(-4, 9, 7), 2.31);
    },
    garda(m, { accent }) {
      // Slender crenellations and a chain winch lifting the harbour gate.
      hall(m.at(0, 0, -5), 26, 9, 11, 0xc98954, ink);
      for (const [x, h] of [
        [-10, 15],
        [-3, 12],
        [5, 18],
        [11, 28],
      ]) {
        const f = m.at(x, 0, x === 11 ? -2 : 1);
        hall(f, 6, h, 8, 0xce945c, wood, 3);
        for (let i = 0; i < 4; i++) {
          const g = f.at(0, h, 0, (i * pi) / 2);
          for (let j = -1; j < 2; j++)
            for (const t of both)
              g.rod([j * 2, 0, 3], [j * 2 + t * 0.57, 2.4, 3], 0.59, 0.48, white, M.rock, 4, true);
        }
      }
      flag(m.at(11, 28, -2), 8, accent);
      ring(m, -2, 3, 6, 4, 0.81, white, M.rock, 0, pi);
      for (const s of both) beam(m, [s * 4 - 2, 11, 5], [s * 4 - 2, 3, 13], 0.2, ink);
      m.box(-2, 3, 10, 8, 1, 8, wood, M.wood);
    },
    leman(m, { accent }, world) {
      hall(m.at(0, 0, -3), 24, 8, 9, accent, white);
      const f = m.at(0, 0, 6);
      drum(f, 7, 5, white, blue);
      radial(f, 9, (g) => {
        g.rod([0, 4, 6], [0, 14, 9], 0.55, 0.16, 0x9fe5ff, M.falls);
        g.rod([0, 14, 9], [0, 8, 11], 0.19, 0.41, white, M.falls);
      });
      const top = world.move(f, (t) => [0, 2 * Math.sin(0.77 * t), 0, t * 0.54]);
      radial(top, 7, (g) => {
        g.rod([0, 3, 1], [0, 32, 1.4], 0.85, 0.56, white, M.falls);
        g.rod([0, 32, 1.4], [0, 35, 4], 0.66, 0.25, 0x9adfff, M.falls);
        orb(g, 0, 33, 5, 0.51, 1.26, white, M.falls);
      });
    },
    borabora(m, { accent }) {
      // Connected bungalows and woven canopies on an arc.
      for (let j = -2; j <= 2; j++) {
        const f = m.at(j * 6, 0, j * j * 2 - 6, j * 0.29);
        const h = j ? 6 : 11;
        for (const t of both) shaft(f, t * 2.35, 0, 5, 0.54, wood);
        drum(f.at(0, 4, 0), 3.7, h, white, accent, 6);
        f.turn(
          [
            [4 + h, 5.8, 0xe19437],
            [6 + h, 4, 0xf4be57],
            [11 + h, 0.36, wood],
          ],
          8,
          M.wood,
          false,
        );
        orb(f, 0, 4 + h, 5, 0.58, 1.1, light, M.light);
      }
      m.box(0, 4, 7, 26, 0.7, 3, wood, M.wood);
      m.box(0, 4, 2, 3, 0.6, 12, wood, M.wood);
      for (const t of both) beam(m, [t * 11, 0, 9], [t * 5, 10, 9], 0.22, accent);
    },
    tahiti(m, { accent }, world) {
      drum(m, 10, 9, wood, red);
      // A carved festival mask with a moving feather fan.
      const f = world.move(m.at(0, 14, -3), (t) => [0, 0, 0, 0, 0, Math.sin(t) * 0.12]);
      for (let j = -5; j <= 5; j++) {
        const a = 0.218 * j;
        f.rod(
          [0, 0, 0],
          [15 * Math.sin(a), 20 * Math.cos(a), 0],
          0.8,
          1.85,
          j % 2 ? accent : gold,
          M.fabric,
          6,
          true,
        );
      }
      orb(m, 0, 16, 2, 8, 10, wood, M.wood, 0.6);
      for (const t of both) {
        ring(m, 3.7 * t, 18, 6, 2.18, 0.74, white);
        orb(m, 3.7 * t, 18, 6, 0.86, 1.24, teal, M.light);
        beam(m, [t * 6, 12, 4], [t * 4, 7, 5], 1, white);
      }
      m.box(0, 11, 6.5, 6, 1.3, 1, red);
      m.rod([0, 18, 6], [0, 12, 9], 0.64, 1.6, 0xb25629, M.wood, 6, true);
    },
    fiji(m, { accent }) {
      hall(m.at(0, 0, -3), 18, 8, 13, wood, accent);
      for (let j = 0; j < 3; j++) roof(m.at(0, 0, -3), 12 - j * 2, 8 + j * 4, 10 - j * 2, 7, 0xc88636);
      for (const t of both) {
        const f = m.at(t * 4, 5, 9, t * 0.18);
        vessel(f, 11, t > 0 ? red : wood);
        beam(m, [t * 13, 0, 6], [t * 13, 19, 6], 0.33, white);
        m.tri([t * 13, 18, 6], [t * 13, 10, 6], [t * 8, 13, 7], accent, M.flag);
      }
      shaft(m, 0, 9, 25, 0.31, ink);
      m.tri([0, 24, 9], [0, 7, 9], [12, 21, 10], white, M.fabric);
      for (const s of both) shaft(m, s * 7, 9, 5, 0.49, wood);
    },
    samoa(m, { accent }) {
      radial(m, 14, (f, i) => {
        shaft(f, 0, 12, 12, 0.54, i % 2 ? wood : accent);
        f.box(0, 7, 12, 1.26, 1.31, 1.22, white);
        f.rod([0, 12, 12], [0, 18, 0], 0.44, 0.44, white, M.wood);
      });
      m.turn(
        [
          [12, 15, wood],
          [14, 14.7, 0xe3a553],
          [20, 10, 0xbe7938],
          [23, 4, 0xf3b24c],
          [24, 1, wood],
        ],
        16,
        M.wood,
        false,
      );
      m.rod([-7, 5, 6], [7, 5, 6], 2.2, 2.2, wood, M.wood, 10, true);
      m.box(0, 7, 6, 11, 0.4, 0.8, ink);
      for (const t of both) beam(m, [t * 7, 0, 6], [t * 4, 5, 6], 0.79, white);
    },
    vanuatu(m, { accent }) {
      for (const j of [-2, -1, 0, 1, 2]) {
        const f = m.at(j * 5, 0, j * j);
        const h = 32 - Math.abs(j) * 8;
        f.turn(
          [
            [0, 3, wood],
            [h * 0.76, 2, 0xd18e48],
            [h, 2.7, wood],
          ],
          7,
          M.wood,
          false,
        );
        f.box(0, h * 0.38, 2.48, 0.78, h * 0.5, 0.34, ink);
        for (const t of both) orb(f, t, h * 0.84, 2, 0.58, 0.68, light, M.light);
        ring(f, 0, h * 0.69, 2.3, 1, 0.31, accent);
      }
      hall(m.at(0, 0, -6), 24, 7, 8, wood, ink);
      roof(m.at(0, 0, -6), 13, 7, 5, 8, 0xb34227);
    },
    hakone(m, { accent }) {
      for (const t of both) {
        m.rod([t * 10, 0, 0], [t * 8, 25, 0], 1.53, 1.08, red, M.paint);
        m.rod([t * 10, 0, 0], [t * 9.61, 4, 0], 1.72, 1.55, ink, M.metal);
        for (const u of both) beam(m, [t * 14, 0, u * 6], [t * 9, 8, 0], 0.51, red);
        beam(m, [t * 12, 25, 0], [t * 17, 27, 0], 1.26, ink);
      }
      m.box(0, 18, 0, 27, 2, 2.3, red);
      m.box(0, 23, 0, 31, 2, 3, red);
      m.box(0, 25, 0, 27, 2.3, 3.4, ink);
      m.box(0, 20, 2, 4, 7, 1, gold);
      for (let j = -3; j <= 3; j++) {
        const y = 12 + j * j * 0.42;
        beam(m, [j * 2, 17, 0], [j * 2, y, 0], 0.11, gold);
        orb(m, j * 2, y, 0, 0.81, 1.44, j % 2 ? white : accent, M.light);
      }
    },
    okinawa(m, { accent }) {
      for (const j of [0, 1]) {
        const f = m.at(0, 10 * j, 0);
        hall(f, 23 - j * 7, 10, 12 - j * 3, red, gold, 2);
        roof(f, 15 - j * 3, 10, 8 - j, 6, 0xb84023);
        for (let k = -4 + j; k <= 4 - j; k++) beam(f, [3 * k, 10, 8 - j], [3 * k, 10, -8 + j], 0.28, gold);
        for (const x of [-9, -3, 3, 9]) shaft(f, x, 6.5 - j, 10, 0.39, accent);
      }
      for (const t of both) {
        const f = m.at(11 * t, 0, 10);
        orb(f, 0, 3, 0, 2.7, 3.6, 0xad4621, M.rock);
        orb(f, 0, 7, 0, 3, 2.8, gold, M.rock);
        for (const x of both) orb(f, x, 7, 2.54, 0.48, 0.56, ink);
        f.box(0, 5.9, 2.74, 2, 0.81, 0.56, white);
      }
    },
    kobe(m, { accent }, world) {
      drum(m, 10, 6, white, red);
      for (let i = 0; i < 14; i++) {
        const a = (TAU * i) / 14;
        for (const t of both)
          beam(
            m,
            [10 * Math.sin(a), 6, 10 * Math.cos(a)],
            [7 * Math.sin(a + t * 2.48), 31, 7 * Math.cos(a + t * 2.48)],
            0.33,
            t > 0 ? red : white,
          );
      }
      const f = world.move(m.at(0, 30, 0), (t) => [0, 0, 0, t * 0.36]);
      drum(f, 8, 6, accent, white, 16);
      radial(f, 10, (g) => orb(g, 0, 5, 8.2, 0.45, 0.5, red, M.light));
      spire(f.at(0, 6, 0), 2, 7, red);
    },
    yokohama(m, { accent }) {
      hall(m, 28, 8, 9, ink, accent);
      for (let j = -5; j <= 5; j++) {
        const f = m.at(j * 2.44, 0, 0),
          h = 10 + Math.sqrt(100 - j * j * 3.8) * 2.1;
        f.turn(
          [
            [8, 1.75, white, 0, 0, 3],
            [h - 3, 1.52, blue, 0, -4, 3],
            [h, 0.71, white, 0, -7],
          ],
          6,
          M.glass,
          false,
        );
        f.rod([0, 9, 5], [0, h, -6], 0.31, 0.23, white, M.paint);
      }
      ring(m, 0, 14, 6, 5, 0.68, gold);
      m.box(0, 14, 6, 12, 0.68, 0.55, white);
      m.box(0, 14, 6, 0.68, 12, 0.55, white);
    },
    tokyo(m, { accent }, world) {
      for (let j = 0; j < 4; j++) {
        const f = m.at(0, 0, 0, (pi * j) / 2);
        hall(f.at(0, 0, 9), 11, 16 + j * 4, 7, ink, accent, 5);
        lights(f, 9, 13, 12.6, teal, 7);
      }
      shaft(m, 0, 0, 36, 1.3, ink);
      const f = world.move(m.at(0, 28, 0), (t) => [0, 0, 0, t * 0.38]);
      for (const t of both) {
        const a = f.at(0, 0, 0, t > 0 ? 0 : pi);
        ring(a, 0, 0, 0, 10, 0.51, accent, M.light);
        a.box(0, 0, 0.5, 5, 5, 0.9, 0xff4274, M.light);
        for (let j = -2; j <= 2; j++) a.box(j * 2, 5 - j * j * 0.34, 0.5, 1.6, 1.6, 1, teal, M.light);
      }
      spire(m.at(0, 32, 0), 1.1, 11, white);
    },
    aqaba(m, { accent }) {
      for (const s of both) {
        const f = m.at(10 * s, 0, 1);
        hall(f, 8, 18, 14, 0xb65b39, 0xd78c5c, 3);
        for (let i = 0; i < 4; i++) shaft(f, i * 2 - 3, 7.4, 18, 0.62, 0xffbc8b);
      }
      const f = m.at(0, 0, -1);
      drum(f, 6, 24, 0xe89c70, 0xb2512c);
      spire(f.at(0, 24, 0), 7, 8, 0xcc6c38);
      for (const t of both) beam(f, [0, 16, 7], [13 * t, 11, 7], 1.2, 0xffbd86);
      arcade(f.at(0, 0, 9), 3, 3.8, 7, 0xf2a36f);
      ring(f, 0, 20, 6, 3, 0.46, accent);
      ray(f, 0, 20, 6.1, 2.4, 1.3, gold, M.light, 6);
    },
    dahab(m, { accent }, world) {
      radial(m, 7, (f, i) => {
        const h = 10 + i;
        f = f.at(0, 0, 11);
        shaft(f, 0, 0, h, 0.28, wood);
        f.tri([0, h, 0], [-7, 6, -3], [0, 9, -11], i % 2 ? white : accent, M.fabric);
        f.tri([0, h, 0], [7, 6, -3], [0, 9, -11], i % 2 ? white : accent, M.fabric);
      });
      drum(m, 5, 11, 0xf4ca75, ink);
      const f = world.move(m.at(0, 25, 0), (t) => [
        Math.sin(t) * 3,
        1.5 * Math.cos(t),
        0,
        0,
        0,
        Math.sin(t) * 0.32,
      ]);
      for (const s of both) f.tri([0, 5, 0], [5 * s, 0, 1], [0, -8, 0], s > 0 ? red : accent, M.fabric);
      beam(f, [0, -6, 0], [0, -16, 0], 0.082, white);
      lights(m, 19, 6, 9, light, 9);
    },
    hurghada(m, { accent }) {
      hall(m, 22, 10, 12, white, accent);
      for (const x of [-10, 10]) m.rod([x, 3, 7], [x, 17, 7], 1.6, 1, blue, M.metal);
      const f = m.at(0, 17, 4);
      orb(f, 0, 0, 0, 13, 5, 0xeca312, M.metal, 0.42, 16);
      hall(f.at(0, 3, -1), 6, 4, 4, gold, ink, 1);
      beam(f, [0, 8, 0], [0, 12, 0], 0.71, ink);
      beam(f, [0, 12, 0], [3, 12, 0], 0.8, ink);
      for (let j = -2; j <= 2; j++) {
        const g = f.at(j * 4, 0, 4.4 - j * j * 0.28);
        g.rod([0, 0, 0], [0, 0, 1.55], 1.64, 1.64, ink, M.glass, 12, true);
        ring(g, 0, 0, 1.55, 1.72, 0.27, white);
      }
      f.tri([-11, 0, 0], [-16, 6, 0], [-16, -5, 0], accent, M.metal);
    },
    jeddah(m, { accent }) {
      for (let j = 0; j < 10; j++) {
        const f = m.at(0, 4 * j, 0, j * 0.085);
        f.box(0, 2, 0, 20 - j, 3.86, 14 - j * 0.64, j % 2 ? 0x176793 : ink, M.glass);
        f.box(0, 4, 0, 20.6 - j, 0.36, 14.6 - j * 0.64, white);
        for (const t of both)
          f.box(t * (10 - j * 0.5), 2, 7 - j * 0.32, 0.56, 4.3, 0.52, t > 0 ? accent : gold, M.light);
      }
      spire(m.at(0, 40, 0), 1.5, 6, gold);
      radial(m, 8, (f) => f.rod([0, 15, 7], [0, 0, 15], 1.09, 0.75, white, M.rock));
    },
    suez(m, { accent }, world) {
      for (const s of both) {
        const f = m.at(s * 11, 0, 0);
        hall(f, 7, 14, 16, ink, white, 3);
        f.box(0, 15, 0, 8, 2, 18, accent);
        f.box(-3 * s, 7, 8, 1, 13, 1, gold);
        lights(f, 5, 15, 9.3, light, 5);
      }
      const f = world.move(m.at(0, 1, 0), (t) => [0, 3 + 3 * Math.sin(t * 0.56), 0]);
      f.box(0, -3.9, 0, 14.9, 7.8, 12, 0x208fa6, M.glass);
      vessel(f, 8, red);
      hall(f.at(3, 2, 0), 5, 5, 4, white, accent, 1);
      f.box(-3, 4, 0, 6, 3, 4, green);
      for (const t of both) beam(m, [t * 11, 16, -7], [t * 5, 25, -7], 0.65, ink);
      m.box(0, 25, -7, 12, 2, 4, accent);
    },
    bariloche(m, { accent }) {
      hall(m, 24, 10, 12, 0x9a7761, wood);
      for (const j of [-1, 0, 1]) {
        const f = m.at(j * 9, 8, 0);
        roof(f, 6, 2, 7, 12 - j * j * 3, 0x653422);
        for (const t of both) beam(f, [0, 14 - j * j * 3, 7.3], [6 * t, 2, 7.3], 0.65, white);
      }
      for (const s of both) {
        const f = m.at(s * 3, 0, 10);
        f.rod([s * 4, 0, 0], [-s * 3, 16, 0], 0.72, 0.54, s > 0 ? red : accent, M.paint, 6, true);
        f.rod([-s * 3, 16, 0], [-s * 4, 17, 1], 0.54, 0.36, white, M.paint);
      }
      ring(m, 0, 11, 10, 4, 0.64, gold);
    },
    valdes(m, { accent }) {
      drum(m, 11, 7, white, accent);
      for (const t of both) {
        const f = m.at(t * 8, 0, -4);
        f.rod([0, 5, 0], [t * 4, 14, 0], 2.2, 1.4, ink, M.metal);
        orb(f, t * 4, 15, 0, 2.1, 2.52, white);
      }
      const f = m.at(0, 10, 3);
      orb(f, 0, 4, 0, 10, 5.3, 0x364763, M.paint, 0.58);
      orb(f, 1, 1, 1, 8, 3, white, M.paint, 0.61);
      for (const s of both) f.tri([-7, 3, 0], [-15, 5 + s * 6, 0], [-11, 4, 0], blue, M.paint);
      orb(f, 6, 5, 4.2, 0.71, 0.72, ink);
      for (const t of both) f.rod([2, 8, 0], [t * 5 + 2, 15, 0], 0.22, 0.96, teal, M.falls, 7, true);
    },
    chiloe(m, { accent }) {
      for (const i of [-1, 0, 1]) {
        const f = m.at(i * 9, 0, i * i * 4),
          h = i === -1 ? 7 : i === 1 ? 10 : 4;
        for (const t of both) for (const z of both) shaft(f, 3 * t, 5 * z, h, 0.45, wood);
        const g = f.at(0, h, 0),
          c = [0xfe782b, 0x2977a3, 0xffc42c][i + 1];
        hall(g, 8, 9, 11, c, white);
        roof(g, 4.6, 9, 6.3, 4.3, accent);
        g.box(0, 4, 6.7, 9, 0.56, 3, white);
        for (let j = -4; j <= 4; j++) shaft(g.at(0, 4, 0), j, 8, 1.8, 0.12, white);
        for (let j = 0; j < 4; j++) g.box(0, 0.84 * j, 5.61, 8, 0.16, 0.28, white);
      }
    },
    arenas(m, { accent }, world) {
      hall(m.at(0, 0, -4), 22, 10, 11, white, ink);
      roof(m.at(0, 0, -4), 12, 10, 6, 5, red);
      const f = m.at(0, 14, 5);
      f.box(0, 0, 0, 28, 1.1, 5, ink);
      for (const s of both) {
        f.box(s * 10, -6, 0, 1.8, 13, 3, accent);
        const g = spin(world, f.at(s * 7, 1, 3), s * 2.35);
        for (let i = 0; i < 3; i++) {
          const a = (i * TAU) / 3;
          g.rod([0, 0, 0], [5.3 * Math.sin(a), 5.3 * Math.cos(a), 0], 0.94, 0.39, white, M.paint, 6, true);
        }
        orb(g, 0, 0, 0, 1, 1.1, red);
      }
      orb(f, 0, 1, 0, 3.5, 3.1, gold, M.metal, 2.61);
      f.box(0, 2, 8, 4, 1.45, 0.46, ink, M.glass);
      f.tri([0, 1, -5], [0, 10, -10], [0, 0, -10], red, M.paint);
    },
    ushuaia(m, { accent }) {
      for (let i = -1; i <= 1; i++) {
        const f = m.at(i * 9, 0, 0);
        frame(f, 6, 4, ink);
        f.turn(
          [
            [6, 5, accent],
            [12, 5, red],
            [14, 4, white],
          ],
          8,
          M.paint,
          false,
        );
        radial(f, 8, (g) => g.box(0, 10, 4.8, 2.7, 2, 0.52, ink, M.glass));
      }
      shaft(m, 0, 0, 29, 0.46, ink);
      for (let i = 0; i < 6; i++) {
        const f = m.at(0, 16 + 2 * i, 0, i % 2 ? 0.43 : -0.43);
        f.box(0, 0, 0, 13, 1.4, 0.48, i % 2 ? gold : accent);
        const x = i % 2 ? 6 : -6;
        f.tri([x, 1.5, 0], [x, -1.5, 0], [x * 1.52, 0, 0], i % 2 ? gold : accent, M.paint);
      }
      orb(m, 0, 30, 0, 1, 1.6, red, M.light);
    },
    maldives(m, { accent }) {
      // A transparent tunnel with a manta canopy spanning the two suites.
      for (const s of both) {
        const f = m.at(10 * s, 0, 0);
        drum(f, 5.6, 9, white, wood);
        orb(f, 0, 9, 0, 6, 6, 0x24bccc, M.glass);
        f.rod([0, 5, 0], [0, 20, 0], 0.39, 0.26, wood, M.wood);
      }
      for (let j = -5; j <= 5; j++)
        ring(m.at(j * 1.72, 0, 0, pi / 2), 0, 3, 0, 4, 0.29, accent, M.glass, 0, pi, 9);
      for (const s of both) {
        m.tri([0, 17, 8], [s * 16, 23, 0], [0, 17, -8], 0x2198a6, M.fabric);
        m.tri([s * 16, 23, 0], [s * 5, 14, -3], [0, 17, 8], accent, M.fabric);
        beam(m, [0, 17, 8], [s * 16, 23, 0], 0.24, white);
      }
      m.rod([0, 17, -6], [0, 20, -16], 0.65, 0.06, blue, M.metal);
    },
    zanzibar(m, { accent }) {
      hall(m, 25, 14, 13, 0xecc691, wood, 3);
      arcade(m.at(0, 0, 9), 5, 2.52, 4, white);
      for (let j = -2; j <= 2; j++) {
        const f = m.at(j * 5, 8, 7.5);
        f.box(0, 2, 0, 4.2, 5, 3, wood);
        for (let i = -1; i < 2; i++) f.box(i, 2, 1.56, 0.64, 3, 0.32, accent);
        f.box(0, 5, 0, 4.8, 0.61, 4, red);
        f.turn(
          [
            [0, 0.35, wood, 0, 2],
            [-1, 1.6, [red, green, gold, red, accent][j + 2], 0, 2],
          ],
          8,
          M.fabric,
        );
      }
      drum(m.at(0, 14, -3), 4.4, 8, white, wood);
      orb(m, 0, 22, -3, 4.42, 4, accent, M.metal);
      flag(m.at(0, 25, -3), 6, red);
    },
    seychelles(m, { accent }) {
      drum(m, 10, 7, 0xbca88e, accent);
      // A tiled turtle shell above a conservation centre.
      orb(m, 0, 8, 0, 10.6, 10, 0x357346, M.leaf, 1.15);
      radial(m, 9, (f) => f.rod([0, 15, 4], [0, 9, 10], 2.74, 2.87, 0x7f9f51, M.paint, 6, true));
      orb(m, 0, 9, 12, 4, 3.8, 0x6da63c);
      for (const t of both) {
        orb(m, 2 * t, 10, 14.7, 0.67, 0.67, ink);
        for (const z of both)
          m.rod([7 * t, 9, z * 5], [14 * t, 5, z * 9], 2.59, 0.78, green, M.paint, 6, true);
      }
    },
    mauritius(m, { accent }, world) {
      hall(m.at(-4, 0, 0), 18, 13, 14, 0xd99054, ink, 2);
      roof(m.at(-4, 0, 0), 10, 13, 8, 6, accent);
      const f = m.at(9, 0, -1);
      f.turn(
        [
          [0, 4, 0x57382b],
          [18, 2.3, 0x914523],
          [25, 2.11, red],
          [26, 2.47, 0xe5a374],
        ],
        12,
        M.rock,
      );
      for (let j = 0; j < 2; j++) {
        const g = spin(world, m.at(-9 + j * 9, 6.8, 9), j ? 1.1 : -1.1);
        g.rod([0, 0, -1], [0, 0, 1], 4, 4, ink, M.metal, 14, true);
        for (let k = 0; k < 12; k++) {
          const a = (k * TAU) / 12;
          g.rod([0, 0, 1], [Math.sin(a) * 4.52, Math.cos(a) * 4.52, 1], 0.38, 0.67, gold, M.metal, 4, true);
        }
      }
    },
    reunion(m, { accent }) {
      for (const s of both) {
        const f = m.at(s * 7, 0, 0);
        f.turn(
          [
            [0, 7, ink],
            [6, 7, accent],
            [12, 4, ink],
            [22, 1.8, red],
          ],
          8,
          M.rock,
          false,
        );
        f.box(0, 6, 6, 8, 3, 1.6, 0xff8826, M.light);
      }
      hall(m.at(0, 14, -1), 18, 6, 10, white, ink, 1);
      const p = [
        [-14, 25],
        [-7, 25],
        [-5, 29],
        [-1, 20],
        [2, 34],
        [6, 23],
        [8, 25],
        [14, 25],
      ];
      for (let i = 1; i < p.length; i++) beam(m, [...p[i - 1], 0], [...p[i], 0], 0.46, 0xff6935, M.lava);
      for (const t of both) shaft(m, t * 14, 0, 26, 0.36, ink);
    },
    lisbon(m, { accent }, world) {
      for (const s of both) {
        const f = m.at(s * 9, 0, 0);
        hall(f, 9, 16, 11, 0xf6d8a8, accent, 3);
        roof(f, 5, 16, 6.6, 4, red);
        arcade(f.at(0, 0, 7), 2, 2.4, 5, white);
        shaft(f, 0, 8, 15, 0.31, ink);
      }
      beam(m, [-14, 15, 8], [14, 15, 8], 0.12, ink);
      m.box(0, 1, 10, 28, 2, 5, 0x97806d);
      const f = world.move(m.at(0, 2, 10), (t) => [8 * Math.sin(0.63 * t), 0, 0]);
      hall(f, 11, 6, 4, gold, white, 1);
      for (const s of both) {
        beam(f, [0, 6, -2], [s * 2, 10, -2], 0.18, ink);
        beam(f, [s * 2, 10, -2], [0, 13, -2], 0.18, ink);
        orb(f, 5.5 * s, 2, 1, 0.65, 0.66, light, M.light);
      }
    },
    stockholm(m, { accent }) {
      hall(m.at(0, 0, -4), 27, 10, 11, 0x9c4934, green);
      arcade(m.at(2, 0, 4), 5, 2.2, 5, 0xb55532);
      const f = m.at(-10, 0, 2);
      hall(f, 8, 24, 9, 0xb34b26, green, 5);
      drum(f.at(0, 24, 0), 4, 6, accent, green, 8);
      spire(f.at(0, 30, 0), 4, 8, green);
      for (let j = -1; j <= 1; j++) {
        const g = f.at(j * 2.15, 38 - j * j, 0);
        g.box(0, 0, 0, 1.97, 0.78, 0.85, gold, M.light);
        for (let x = -1; x <= 1; x++) g.box(x * 0.82, 0.51, 0, 0.32, 0.94, 0.62, light, M.light);
      }
      for (let j = 0; j < 5; j++) flag(m.at(3 * j - 4, 10, -3), 6, j % 2 ? blue : gold);
    },
    singapore(m, { accent }, world) {
      for (let j = -1; j <= 1; j++) {
        const f = m.at(10 * j, 0, 2 * j * j);
        f.turn(
          [
            [0, 4.8, ink],
            [19, 4.1, blue, -j * 2],
            [27, 3.4, accent, -j],
          ],
          8,
          M.glass,
          false,
        );
        for (let i = 0; i < 7; i++) f.box(-j, 3 + 3 * i, 4, 6, 0.26, 0.56, i % 2 ? teal : white, M.light);
      }
      vessel(m.at(0, 27, 0), 17, white);
      const f = world.move(m.at(0, 30, 0), (t) => [0, 0, 0, 0.07 * t]);
      radial(f, 7, (g) => {
        shaft(g, 0, 7, 3, 0.26, wood);
        orb(g, 0, 3, 7, 1.6, 1.3, 0x59ad3c, M.leaf);
      });
      lights(m, 24, 28, 4, light, 9);
    },
    reykjavik(m, { accent }) {
      for (let j = -7; j <= 7; j++) {
        const h = 7 + 30 * Math.pow(0.765, Math.abs(j)),
          f = m.at(j * 1.92, 0, -Math.abs(j) * 0.67);
        f.turn(
          [
            [0, 1.36, 0x83a4ba],
            [h - 0.5, 1.36, white],
            [h, 1.4, accent],
          ],
          6,
          M.rock,
          false,
        );
        f.box(0, h * 0.53, 1.31, 0.37, h * 0.74, 0.28, 0x91edff, M.light);
      }
      hall(m.at(0, 0, -5), 12, 19, 10, 0xdbeced, blue);
      clock(m.at(0, 25, 1.81), 2.7);
      ring(m, 0, 1, 3, 4, 0.89, white, M.rock, 0, pi, 12);
      for (let j = 0; j < 6; j++) m.box(0, 6 - j * 0.81, 4 + j * 1.6, 9 + j, 1.1, 2.2, white);
    },
    monaco(m, { accent }, world) {
      hall(m, 26, 12, 13, 0xf9cb94, white, 2);
      arcade(m.at(0, 0, 9), 5, 2.65, 5, white);
      for (const t of both) {
        const f = m.at(10 * t, 12, 0);
        drum(f, 4.3, 8, white, accent);
        orb(f, 0, 8.3, 0, 4.67, 6, 0x357e77, M.metal);
        spire(f.at(0, 14, 0), 1.1, 5, gold);
      }
      const f = spin(world, m.at(0, 20, 7), -0.36);
      ring(f, 0, 0, 0, 7, 0.63, gold, M.light);
      for (let i = 0; i < 18; i++) {
        const a = (i * TAU) / 18;
        f.tri(
          [0, 0, 0],
          [6.76 * Math.sin(a), 6.76 * Math.cos(a), 0],
          [6.76 * Math.sin(a + TAU / 18), 6.76 * Math.cos(a + TAU / 18), 0],
          i === 0 ? green : i % 2 ? red : ink,
          M.paint,
        );
      }
      orb(f, 0, 0, 0, 1.8, 1.8, gold, M.metal);
      orb(f, 0, 5.5, 1, 0.72, 0.72, white, M.light);
      lights(m, 24, 12, 7.4, light, 17);
    },
  };
  Object.assign(kit.architecture, harbors);
})();
