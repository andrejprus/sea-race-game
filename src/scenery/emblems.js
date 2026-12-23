(() => {
  "use strict";
  // A small sculpture above the timing lights and a full-size version on the
  // coast share the same local coordinates. +Y is up, the front faces +Z.
  const kit = SeaRace.sceneryKit;
  const { M, TAU, tint } = kit;
  const gold = 0xffb526,
    cream = 0xfff0c6,
    brass = 0xb85a19,
    ink = 0x142440;
  const red = 0xe82c26,
    pink = 0xff5178,
    orange = 0xff671d,
    blue = 0x1964cf;
  const mint = 0x29e5c4,
    green = 0x198459,
    lime = 0xaace3e,
    purple = 0x7b41bd;
  const wood = 0x854124,
    snow = 0xefffff,
    sky = 0x59d9ff,
    steel = 0x70869b;
  const both = [-1, 1],
    pi = Math.PI;

  // Rounded bodies, tapered struts and raised enamel work. Each die has a
  // ridge down the front, a flat back and a darker return along its edge.
  class Studio {
    constructor(m) {
      this.m = m;
    }
    block(x, y, w, h, c, z = 0, d = 1) {
      this.m.box(x, y, z, w, h, d, c, M.paint);
    }
    bar(x, y, u, v, r, c, end = r, z = 0) {
      this.m.rod([x, y, z], [u, v, z], r, end, c, M.metal, 7, true);
    }
    oval(x, y, w, h, c, z = 0, d = w * 0.62) {
      kit.forms.orb(this.m, x, y, z, w, h, c, M.paint, d / w, 8);
    }
    plate(c, outline, z = 0, d = 0.65) {
      const n = outline.length / 2;
      let x = 0,
        y = 0;
      for (let j = 0; j < outline.length; j += 2) {
        x += outline[j];
        y += outline[j + 1];
      }
      const front = [x / n, y / n, z + d],
        back = [x / n, y / n, z - d * 0.72];
      for (let i = 0; i < outline.length; i += 2) {
        const j = (i + 2) % outline.length;
        const a = [outline[i], outline[i + 1], z],
          b = [outline[j], outline[j + 1], z];
        if ((a[0] - front[0]) * (b[1] - front[1]) < (a[1] - front[1]) * (b[0] - front[0])) {
          this.m.tri(b, a, front, c, M.paint);
          this.m.tri(a, b, back, tint(c, 0.86), M.paint);
          continue;
        }
        this.m.tri(a, b, front, c, M.paint);
        this.m.tri(b, a, back, tint(c, 0.86), M.paint);
      }
    }
    arc(x, y, r, c, w = 0.28, start = 0, end = TAU, z = 0) {
      const n = Math.ceil((end - start) * 2.65);
      // Share each cross section so bends stay watertight even on thick rings.
      const rows = Array.from({ length: n + 1 }, (_, i) => {
        const a = start + ((end - start) * i) / n;
        return Array.from({ length: 6 }, (_, j) => {
          const b = (j * TAU) / 6,
            d = r + w * Math.cos(b);
          return [x + d * Math.cos(a), y + d * Math.sin(a), z + w * Math.sin(b), c];
        });
      });
      this.m.skin(rows, M.metal);
      if (end - start < TAU) {
        for (const [a, i] of [
          [start, 0],
          [end, n],
        ])
          this.m.cap(rows[i], [x + r * Math.cos(a), y + r * Math.sin(a), z, c], M.metal, i === 0);
      }
    }
    rays(x, y, n, base, tip, w, c, z = 0, phase = 0) {
      for (let i = 0; i < n; i++) {
        const a = phase + (TAU * i) / n,
          u = Math.sin(a),
          v = Math.cos(a);
        this.plate(
          c,
          [
            x + base * u,
            y + base * v,
            x + u * (base + 0.7) + w * v,
            y + v * (base + 0.7) - w * u,
            x + tip * u,
            y + tip * v,
            x + u * (base + 0.7) - w * v,
            y + v * (base + 0.7) + w * u,
          ],
          z,
          w * 0.66,
        );
      }
    }
    eye(x, y, z) {
      this.oval(x, y, 0.49, 0.5, cream, z, 0.28);
      this.oval(x - 0.08, y + 0.03, 0.25, 0.3, ink, z + 0.22, 0.15);
    }
    hull(c) {
      this.plate(c, [-5, 2.4, -3, 0.5, 2.8, 0.5, 5.3, 2.4], 0, 1.35);
      this.block(0, 2.25, 9.8, 0.32, cream, 0, 1.4);
    }
    sail(x, y, w, h, c, z = 0) {
      this.plate(c, [x, y, x + w, y + 0.45, x + w * 0.75, y + h * 0.54, x, y + h], z, 0.89);
    }
    petal(x, y, u, v, w, c, z = 0) {
      const a = Math.atan2(v - y, u - x),
        i = Math.sin(a) * w,
        j = Math.cos(a) * w;
      const h = x * 0.4 + u * 0.6,
        k = y * 0.4 + v * 0.6;
      this.plate(c, [x, y, h + i, k - j, u, v, h - i, k + j], z, w * 0.68);
    }
    peak(x, y, w, h, c) {
      this.plate(c, [x - w, y, x + w, y, x, y + h], 0, w * 0.66);
      this.plate(
        snow,
        [x - w * 0.37, y + h * 0.64, x + w * 0.37, y + h * 0.64, x, y + h + 0.04],
        w * 0.25,
        w * 0.22,
      );
    }
    tower(x, w, h, c, cap) {
      this.block(x, h * 0.5, w, h, c, 0, w * 0.68);
      this.plate(cap, [x - w * 0.7, h - 0.1, x + w * 0.7, h - 0.1, x, h + w * 0.65], 0, w * 0.6);
      this.block(x, h * 0.67, w * 0.35, h * 0.28, ink, w * 0.35, 0.14);
    }
  }

  // Every entry is drawn in its own proportions. Shared primitive dimensions
  // do not depend on course index, direction, random placement or weather.
  const emblems = {
    // 01 Дракон с жемчужиной
    karst(s) {
      s.arc(0, 4.4, 3.55, green, 0.88, -2.5, 1.75);
      for (let i = 0; i < 7; i++) {
        const a = i * 0.56 - 2.25,
          x = Math.cos(a),
          y = Math.sin(a);
        s.bar(x * 4.1, 4.4 + y * 4.1, x * 5.5 - y, 4.4 + y * 5.5 + x, 0.54, gold, 0.04);
      }
      s.oval(-1.6, 7.6, 1.9, 1.45, green);
      s.oval(-3.3, 6.9, 1.62, 0.76, mint);
      s.bar(-1.2, 8.5, 0.4, 10.4, 0.46, gold, 0.08);
      s.eye(-2.2, 7.9, 1);
      s.oval(-2, 3.5, 1.35, 1.35, gold);
    },
    // 02 Рыба-бабочка
    coral(s) {
      s.plate(orange, [2, 4, 5, 7.2, 4.6, 1.4], 0, 1.3);
      s.plate(gold, [-2, 5, -0.4, 9, 2, 6]);
      s.oval(-0.65, 4.7, 3.9, 3.1, gold);
      for (const x of [-0.9, 1.1]) s.oval(x, 4.7, 0.45, x < 0 ? 3.14 : 2.66, ink, 1.65, 0.85);
      s.eye(-3.3, 5.1, 1.8);
    },
    // 03 Якорь с кольцом
    harbor(s) {
      s.arc(0, 8.9, 1.05, gold, 0.41);
      s.bar(0, 8, 0, 0.7, 0.56, blue, 0.74);
      s.bar(-2.6, 6.75, 2.6, 6.75, 0.41, gold);
      s.arc(0, 4.9, 4.1, blue, 0.51, pi + 0.21, TAU - 0.21);
      for (const t of both) s.plate(gold, [4.9 * t, 5.6, 2.4 * t, 3.57, 5 * t, 2.65]);
    },
    // 04 Зимородок
    mangrove(s) {
      s.bar(-3, 1, 3, 2, 0.48, wood, 0.21);
      s.plate(blue, [-1, 4, 4, 0.2, 2, 5]);
      s.oval(0, 4.4, 2, 2.8, orange);
      s.oval(-1.1, 7.1, 1.95, 1.68, mint);
      s.petal(-0.1, 6.5, 2.7, 1.8, 1.32, blue, 1.2);
      s.plate(ink, [-2, 7.2, -6, 6.2, -2.1, 6]);
      s.eye(-1.7, 7.38, 1.05);
    },
    // 05 Голова бизона
    canyon(s) {
      for (const t of both) {
        s.bar(2 * t, 6, 4.6 * t, 7.1, 0.94, cream, 0.57);
        s.bar(4.6 * t, 7, 5 * t, 9.7, 0.61, cream, 0.06);
      }
      s.oval(0, 5.5, 3.4, 3.7, wood);
      s.oval(0, 2.7, 2.1, 1.44, brass, 1.45);
      for (const t of both) {
        s.eye(t * 1.5, 5.28, 1.94);
        s.oval(0.78 * t, 2.8, 0.33, 0.46, ink, 2.71);
      }
      s.petal(-0.8, 2, 0.2, -0.25, 0.78, wood);
    },
    // 06 Крылатый скарабей
    dunes(s) {
      for (const t of both)
        for (let i = 0; i < 4; i++)
          s.petal(t * 0.8, 4.6 - i * 0.2, t * (6.4 - i * 0.64), 8 - i * 1.63, 0.69, i % 2 ? mint : blue);
      s.oval(0, 4.2, 1.87, 2.85, blue);
      s.bar(0, 2, 0, 6, 0.17, gold, 0.17, 1.25);
      s.oval(0, 8, 1.45, 1.45, gold);
    },
    // 07 Два скрещённых весла
    pine(s) {
      for (const t of both) {
        s.bar(t * 3.1, 0, -t * 2.35, 6.5, 0.23, wood, 0.23, t * 0.39);
        s.petal(-t * 1.8, 5.8, -t * 4.9, 9.7, 1.12, t < 0 ? red : cream, t * 0.39);
      }
      s.arc(0, 3.8, 2.3, gold, 0.28);
      s.oval(0, 3.8, 0.7, 0.7, brass, 1);
    },
    // 08 Драккар
    fjord(s) {
      s.hull(wood);
      s.bar(0, 2, 0, 9, 0.21, wood);
      for (let j = -2; j <= 2; j++) {
        s.block(j, 6.15, 0.99, 4.65, j % 2 ? red : cream, 0.72 - j * j * 0.14, 0.38);
        s.oval(j * 1.32, 1.53, 0.61, 0.6, j % 2 ? blue : gold, 1.18);
      }
      s.bar(-4.4, 2, -5.1, 4.7, 0.38, wood);
      s.plate(gold, [-5.7, 5.7, -6.7, 4.7, -4.5, 4, -4.6, 5.9]);
    },
    // 09 Шестилучевая снежинка
    ice(s) {
      for (let i = 0; i < 6; i++) {
        const u = Math.sin((i * pi) / 3),
          v = Math.cos((i * pi) / 3);
        s.bar(0, 5, u * 4.9, 5 + v * 4.9, 0.45, sky, 0.31);
        for (const t of both)
          s.bar(2.6 * u, 5 + 2.6 * v, 3.84 * u + 1.31 * v * t, 5 + 3.84 * v - 1.31 * u * t, 0.31, snow, 0.24);
      }
      s.oval(0, 5, 1.3, 1.3, blue);
    },
    // 10 Горбатый кит
    whaling(s) {
      s.oval(-1.5, 3.5, 4.35, 2.29, blue);
      s.oval(-2.1, 2.61, 3.5, 1.51, cream, 0.58);
      s.bar(1.3, 3.6, 4.8, 5.45, 1.48, blue, 0.53);
      for (const t of both) s.petal(4.8, 5.4, 4.8 + t * 2.35, 7.65, 0.85, blue);
      s.petal(-0.94, 3.4, 1.79, 0.16, 0.85, blue, 2.18);
      s.eye(-4.08, 3.86, 2);
      for (const t of both) s.petal(-2, 5.7, -2 + t * 1.88, 8.9, 0.52, sky);
    },
    // 11 Жар-птица
    volcano(s) {
      for (const t of both)
        for (let i = 0; i < 5; i++)
          s.petal(0, 3.5, t * (5.6 - 0.81 * i), 4.6 + 1.23 * i, 0.79, i % 2 ? gold : red);
      s.petal(0, 7, 0, 0, 1.3, orange, 1);
      s.oval(0, 7.27, 1, 1.3, gold, 1);
      s.plate(cream, [-0.5, 7.8, -2.2, 7.3, -0.4, 6.8], 1.3);
    },
    // 12 Орбита планеты
    aurora(s) {
      s.oval(0, 4.4, 3.6, 3.6, purple, 0, 3.6);
      const path = (i) => [
        5.7 * Math.cos(i),
        4.4 + 1.55 * Math.cos(i) + 1.2 * Math.sin(i),
        4.8 * Math.sin(i),
      ];
      for (let i = 0; i < 26; i++)
        s.m.rod(path((TAU * i) / 26), path((TAU * (i + 1)) / 26), 0.31, 0.31, mint, M.light, 5);
      s.oval(-3.78, 8.65, 1, 1, snow);
    },
    // 13 Солнечные часы
    marina(s) {
      s.rays(0, 5, 12, 2.9, 5, 0.65, gold);
      s.arc(0, 5, 2.8, orange, 0.39);
      s.oval(0, 5, 2.61, 2.61, cream);
      s.bar(0, 5, 1.5, 6.7, 0.19, blue, 0.15, 1.78);
      s.bar(0, 5, -1.69, 5, 0.22, blue, 0.2, 1.8);
    },
    // 14 Зубчатая передача
    industrial(s) {
      for (const [x, y, r, n, c] of [
        [-1.6, 3.7, 3, 12, orange],
        [2.98, 7, 1.75, 8, steel],
      ]) {
        s.arc(x, y, r * 0.79, c, r * 0.22);
        for (let i = 0; i < n; i++) {
          const a = (TAU * i) / n,
            u = Math.sin(a),
            v = Math.cos(a);
          s.bar(x + r * 0.96 * u, y + r * 0.96 * v, x + r * 1.23 * u, y + r * 1.23 * v, r * 0.17, c);
          if (!(i % 2)) s.bar(x, y, x + r * 0.75 * u, y + r * 0.75 * v, 0.22, c);
        }
        s.oval(x, y, r * 0.32, r * 0.32, ink);
      }
    },
    // 15 Неоновый скат
    neon(s) {
      for (const t of both) {
        s.plate(purple, [0, 7, t * 6.45, 8, t * 3.65, 4.55, 0, 3.35]);
        s.bar(t * 0.49, 7, t * 6.4, 8, 0.35, pink, 0.15, 0.3);
        s.bar(t * 0.8, 7, t * 1.3, 8.6, 0.37, mint, 0.1);
      }
      s.oval(0, 5.7, 1.74, 2.22, ink, 0.55);
      s.bar(0, 4, 0.85, -0.37, 0.39, mint, 0.06);
    },
    // 16 Клетчатый флаг
    stadium(s) {
      s.bar(-3.9, 0, -3.9, 9.6, 0.28, gold);
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 4; j++)
          s.block(
            i * 1.2 - 3,
            4.5 + j * 1.2 + Math.sin(i) * 0.56,
            1.22,
            1.22,
            (i + j) % 2 ? snow : ink,
            Math.cos(i) * 0.7,
            0.81,
          );
    },
    // 17 Морская звезда
    pearl(s) {
      s.rays(0, 5, 5, 0.9, 5.5, 1.49, pink);
      s.oval(0, 5, 1.83, 1.83, orange);
      s.oval(0, 5, 0.93, 0.95, gold, 1.13);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 2; j++)
          s.oval(
            (2.3 + j) * Math.sin((i * TAU) / 5),
            5 + (2.3 + j) * Math.cos((i * TAU) / 5),
            0.26,
            0.26,
            cream,
            0.91,
          );
    },
    // 18 Парусный катамаран
    spinnaker(s) {
      s.hull(blue);
      s.bar(-0.9, 2.1, -0.9, 10.3, 0.21, steel);
      s.sail(-0.58, 2.83, 4.5, 7.4, orange);
      s.sail(-1.3, 3, -3.5, 5.23, snow);
      s.bar(-3.7, 0.68, 4.3, 0.68, 0.46, mint, 0.46, 1.76);
    },
    // 19 Стрекоза
    delta(s) {
      for (const t of both) {
        s.petal(0, 6, 5.8 * t, 8.6, 1.19, mint);
        s.petal(0, 5.5, t * 5.3, 3.5, 0.94, sky);
        s.oval(0.63 * t, 7.64, 0.72, 0.68, green, 0.42);
      }
      s.bar(0, 6.9, 0, 0.1, 0.79, blue, 0.18, 0.53);
      for (let i = 0; i < 4; i++) s.oval(0, 1.7 + i * 1.13, 0.37 + i * 0.08, 0.31, gold, 0.67);
    },
    // 20 Наутилус
    fan(s) {
      s.oval(0, 4.6, 4.19, 4.07, cream);
      const spiral = (a) => [
        (0.26 + 0.32 * a) * Math.cos(a),
        4.6 + (0.26 + 0.32 * a) * Math.sin(a),
        2.72 - 0.009 * a * a,
      ];
      for (let i = 0; i < 32; i++)
        s.m.rod(spiral(i * 0.38), spiral((i + 1) * 0.38), 0.22, 0.25, brass, M.paint, 5);
      for (const t of both) s.petal(2, 2.5, 5.47, 2 + t * 1.2, 0.53, orange);
    },
    // 21 Кедровая ветка
    cedar(s) {
      s.bar(-3, 0, 2.1, 9, 0.55, wood, 0.14);
      for (let j = 0; j < 6; j++) {
        const x = -2 + j * 0.64,
          y = 1.84 + j * 1.14,
          t = j % 2 ? 1 : -1;
        s.petal(x, y, x + t * (4 - 0.2 * j), y + 2.56, 0.96, j % 2 ? green : lime);
      }
      for (const x of [1.6, 3.2]) s.oval(x, 2.2 + x * 0.52, 0.89, 1.56, brass, 0.6);
    },
    // 22 Кирка и молот
    copper(s) {
      for (const t of both) s.bar(-3 * t, 0, 3 * t, 8, 0.35, wood);
      s.arc(0, 3, 5.75, steel, 0.49, 0.5, 1.55);
      s.bar(-4.76, 6.12, -1.7, 8.52, 1, brass);
    },
    // 23 Поплавок на крючке
    backwater(s) {
      s.arc(0.7, 3.5, 2.91, steel, 0.39, pi, TAU);
      s.bar(3.6, 3.5, 3.6, 8.25, 0.4, steel);
      s.arc(3.6, 9, 0.82, gold, 0.31);
      s.plate(steel, [-2.2, 5.4, -3.3, 3.36, -1.25, 3.1]);
      s.bar(-1.9, 4.71, -1.9, 6.69, 0.13, steel);
      s.oval(-1.9, 7.8, 1.92, 1.75, red);
      s.oval(-1.9, 6.96, 1.84, 0.85, cream);
      s.bar(-1.9, 9, -1.9, 10.6, 0.24, red);
    },
    // 24 Бумажный змей
    gust(s) {
      const corners = [
        [0, 10],
        [4, 7],
        [0, 2.8],
        [-4, 7],
      ];
      corners.forEach(([x, y], i) => {
        const [u, v] = corners[(i + 1) % 4];
        s.plate([red, gold, blue, green][i], [0, 7, x, y, u, v]);
      });
      s.bar(0, 2.9, -1.3, 1.3, 0.16, brass);
      s.bar(-1.3, 1.3, 1, -0.45, 0.16, brass);
      for (const t of both) s.petal(-1.3, 1.3, -1.3 + 1.6 * t, 1.5, 0.57, pink, 0.35);
    },
    // 25 Кубок с оливами
    terraces(s) {
      s.m.turn(
        [
          [0, 2, blue],
          [0.4, 2.1, cream],
          [1, 0.66, blue],
          [4.4, 1.52, cream],
          [5, 1.14, blue],
          [6, 1.3, cream],
        ],
        12,
        M.paint,
      );
      for (const t of both) {
        s.arc(1.54 * t, 3.77, 1.31, gold, 0.24);
        s.bar(0, 5, t * 3.48, 9.78, 0.14, wood);
        for (let i = 0; i < 3; i++)
          s.petal(t * (1 + i), 6.2 + i * 1.3, t * (3.25 + i), 6.4 + i * 1.32, 0.68, green);
        s.oval(t * 1.36, 8.1, 0.64, 0.93, ink);
      }
    },
    // 26 Соляной кристалл
    salt(s) {
      for (let i = -2; i <= 2; i++) {
        const h = 7.65 - 1.42 * Math.abs(i);
        s.bar(i, 0, i * 1.87, h, 1.26, i % 2 ? pink : cream, 1, Math.abs(i) % 2);
        s.bar(i * 1.87, h, i * 2.15, h + 1.94, 1.1, i % 2 ? red : pink, 0.04, Math.abs(i) % 2);
      }
    },
    // 27 Морской бинокль
    beacons(s) {
      s.block(0, 4.7, 5, 1.62, brass);
      for (const t of both) {
        s.bar(1.49 * t, 8.6, 2.9 * t, 2, 1.26, ink, 2.36);
        s.oval(t * 2.92, 2.06, 2.33, 1.6, gold, 0.93);
        s.oval(t * 2.92, 2.06, 1.88, 1.18, sky, 1.85);
        s.bar(t * 1.49, 8.4, t * 1.34, 9.38, 1.53, gold, 1.55);
      }
    },
    // 28 Солнце в арке
    amber(s) {
      s.arc(0, 4, 4.31, brass, 0.81, 0, pi);
      for (const t of both) s.bar(t * 4.31, 4, t * 4.31, 0, 0.81, brass, 1.22);
      s.rays(0, 3.56, 8, 1.43, 3.33, 0.63, gold);
      s.oval(0, 3.56, 1.76, 1.79, orange);
    },
    // 29 Айсберг с трещиной
    glacier(s) {
      s.plate(sky, [-5, 1, -2, 7, 0, 10, 1, 6, -0.9, 1], 0, 2.54);
      s.plate(snow, [-0.58, 1, 2.26, 7.3, 5.18, 1], 0, 2);
      s.plate(blue, [-5.3, 1, 5.5, 1, 2.28, -1.2, -2.77, -1.2]);
    },
    // 30 Медвежий след
    bear(s) {
      s.oval(0, 3, 3.85, 2.5, cream);
      for (let j = -2; j <= 2; j++) {
        const y = 7.3 - 0.51 * j * j;
        s.oval(j * 1.89, y, 0.93, 1.31, snow);
        s.bar(j * 1.89, y + 1.17, j * 2.06, y + 2.56, 0.4, steel, 0.04);
      }
    },
    // 31 Гребной винт
    breaker(s) {
      for (let i = 0; i < 3; i++) {
        const a = (i * TAU) / 3,
          u = Math.sin(a),
          v = Math.cos(a);
        s.plate(
          brass,
          [
            0,
            4,
            2.6 * u - 1.51 * v,
            4 + 2.6 * v + 1.51 * u,
            5.39 * u,
            4 + 5.39 * v,
            4 * u + 2.42 * v,
            4 + 4 * v - 2.42 * u,
          ],
          0,
          1.1,
        );
      }
      s.oval(0, 4, 1.78, 1.78, gold);
      s.oval(0, 4, 0.72, 0.72, ink, 1.12);
    },
    // 32 Полярная звезда
    polaris(s) {
      s.rays(0, 5, 4, 1.22, 3.86, 0.72, mint, 0, pi / 4);
      s.rays(0, 5, 4, 0.13, 5.5, 1.12, snow, 0.73);
      s.arc(0, 5, 2.6, gold, 0.24);
      s.oval(0, 5, 1, 1, sky, 1.4);
    },
    // 33 Подъёмный мост
    bridges(s) {
      for (const t of both) {
        s.tower(4 * t, 2.45, 6, cream, red);
        s.bar(4 * t, 2, t * 0.71, 4.73, 0.46, blue);
        s.bar(t * 4, 5.7, t * 0.72, 4.87, 0.14, gold);
      }
      s.block(0, 0.64, 10.4, 0.78, steel);
    },
    // 34 Портовый захват
    docklands(s) {
      for (const t of both) {
        s.bar(0, 8.8, t * 4.32, 4, 0.43, orange);
        s.bar(t * 4.32, 4, t * 1.12, 0.7, 0.62, ink, 0.18);
        s.oval(t * 4.32, 4, 0.81, 0.82, gold);
      }
      s.block(0, 2.85, 5.22, 2.83, red);
      for (let i = -2; i <= 2; i++) s.block(i, 2.85, 0.29, 2.71, cream, 0.52, 0.19);
      s.block(0, 8.8, 3.54, 1.43, ink);
    },
    // 35 Карнавальная маска
    carnival(s) {
      for (const t of both) {
        for (let j = 0; j < 3; j++)
          s.petal(t * 2, 4, t * (1.17 + 2.1 * j), 9.78 - j, 1.02, [pink, mint, purple][j]);
        s.plate(gold, [0, 5.1, 5.7 * t, 6.4, 3.38 * t, 1.27, 0, 1], 1);
        s.petal(t * 0.65, 2.78, t * 3.9, 4.39, 0.69, ink, 1.82);
      }
      s.petal(0, 4, 0, -0.17, 0.77, red, 2);
    },
    // 36 Световая призма
    laser(s) {
      s.plate(purple, [-4, 1.5, 4, 1.5, 0, 9], 0, 2.1);
      for (const t of both) s.bar(0, 9, t * 4, 1.5, 0.26, mint);
      s.bar(-6, 4, -0.79, 4, 0.31, snow, 0.24, 2.3);
      for (let i = 0; i < 5; i++)
        s.bar(-0.9, 4, 6, i * 1.58 + 0.6, 0.19, [red, orange, gold, mint, sky][i], 0.19, 2.3);
    },
    // 37 Огранённый обсидиан
    obsidian(s) {
      s.plate(ink, [-5, 6.5, -2.34, 9, 2.34, 9, 5, 6.5, 0, -0.3], 0, 2.56);
      s.bar(-5, 6.5, 5, 6.5, 0.19, orange, 0.19, 2.2);
      for (const t of both) s.bar(t * 2.48, 8.9, 0, -0.3, 0.18, purple, 0.15, 2.39);
    },
    // 38 Печь с расплавом
    ash(s) {
      s.m.turn(
        [
          [0.1, 2.6, steel],
          [1, 3.1, ink],
          [5.34, 3.92, steel],
          [5.71, 4, red],
        ],
        10,
        M.metal,
      );
      for (const t of both) s.bar(t * 3.41, 3.62, t * 5.42, 3.62, 0.65, brass);
      for (let i = -1; i <= 1; i++)
        s.petal(i * 2, 5, i * 2 + 0.57, 10.62 - 1.6 * Math.abs(i), 1.37, i ? orange : gold);
    },
    // 39 Комета
    caldera(s) {
      for (let j = -1; j <= 1; j++) s.petal(-1.5, 3, 5.05 - j * 1.49, 8 + j * 1.75, 1.18, j ? orange : gold);
      s.oval(-1.62, 3, 3.2, 3.19, red);
      s.oval(-1.62, 3, 2.16, 2.25, gold, 1.62);
    },
    // 40 Грозовой разряд
    thunder(s) {
      s.oval(0, 7.5, 2.72, 2.31, steel);
      for (const t of both) s.oval(2.98 * t, 6.55, 2.39, 1.86, steel);
      s.plate(gold, [-2.79, 3.12, 0.19, 7, 2.7, 7, 0.28, 3.12], 1.61);
      s.plate(gold, [-0.21, 4.13, 2.15, 4.13, -1.95, -0.85], 1.63);
    },
    // 41 Орхидея
    orchid(s) {
      for (let j = 0; j < 5; j++)
        s.petal(
          0,
          4.7,
          5.25 * Math.sin((j * TAU) / 5),
          4.7 + 5 * Math.cos((j * TAU) / 5),
          2.13,
          j ? pink : purple,
        );
      s.oval(0, 4, 1.66, 1.5, cream, 1.03);
      s.petal(0, 5, 0, 1.24, 1.1, gold, 2);
    },
    // 42 Лесная сова
    roots(s) {
      s.oval(0, 4, 2.95, 3.98, wood);
      for (const t of both) {
        s.petal(2 * t, 5, t * 3.47, 9.5, 1.37, wood);
        s.oval(t * 1.63, 6, 1.86, 1.92, cream, 1);
        s.oval(t * 1.63, 6, 1.22, 1.22, gold, 2);
        s.oval(t * 1.63, 6, 0.58, 0.58, ink, 2.67);
      }
      s.petal(0, 5.4, 0, 3.1, 0.68, orange, 2.3);
    },
    // 43 Парящая чайка
    gulls(s) {
      for (const t of both) {
        s.plate(snow, [0, 3, 3 * t, 7, 5 * t, 6.8, 1 * t, 2], 0, 1.5);
        s.plate(ink, [3 * t, 7, 8 * t, 4, 4 * t, 5]);
      }
      s.oval(0, 2.51, 1.33, 1.23, snow, 0, 2.68);
      s.oval(0, 3, 1, 1, snow, 2.6);
      s.bar(0, 2.76, 0.18, 2.33, 0.49, orange, 0.13, 3.15);
    },
    // 44 Ветряная вертушка
    mills(s) {
      s.bar(0, 0, 0, 6, 0.32, wood);
      for (let i = 0; i < 4; i++) {
        const a = (i * pi) / 2,
          u = Math.sin(a),
          v = Math.cos(a);
        s.plate([red, blue, lime, gold][i], [0, 5, u * 4.8, 5 + v * 4.8, u * 3 + v * 3, 5 + v * 3 - u * 3]);
      }
      s.oval(0, 5, 0.88, 0.88, cream, 0.6);
    },
    // 45 Серп луны
    moon(s) {
      s.arc(0, 5, 3.81, cream, 0.88, 0.85, 5.43);
      for (const t of both) s.bar(2.4, 5 + 2.9 * t, 4.7, 5 + 1.6 * t, 0.92, cream, 0.06);
      s.rays(1.71, 5, 5, 0.14, 2.17, 0.73, gold);
    },
    // 46 Лавровый венок
    regatta(s) {
      s.arc(0, 5, 4, gold, 0.19, 2.13, 7.29);
      for (const t of both)
        for (let i = 0; i < 7; i++) {
          const a = 0.1 + i * 0.36,
            x = 4 * t * Math.sin(a),
            y = 5 - 4 * Math.cos(a);
          s.petal(x, y, x + t * Math.sin(a + 0.7) * 2.12, y - Math.cos(a + 0.7) * 2.12, 0.66, gold);
        }
      s.plate(red, [-1.28, 7.4, 0.08, 8.94, 0.96, 8.94, 0.96, 2.48, -0.22, 2.48, -0.22, 7.14]);
    },
    // 47 Воздушный шар с корзиной
    fiesta(s) {
      s.oval(0, 6.3, 3.84, 3.94, red);
      s.oval(0, 6.3, 2.29, 3.97, gold, 1, 0.62 * 2.52);
      s.oval(0, 6.3, 0.96, 4, pink, 2.16, 0.68);
      for (const t of both) s.bar(t, 1, t * 1.98, 3.36, 0.16, brass);
      s.block(0, 0.66, 2.64, 1.52, wood, 0, 2.05);
    },
    // 48 Морской секстант
    watch(s) {
      s.arc(0, 9, 8.56, gold, 0.47, -2.16, -0.98);
      for (const t of both) s.bar(0, 9, t * 4.68, 1.9, 0.36, brass);
      s.bar(0, 9, -2.2, -0.18, 0.32, steel);
      s.bar(-3.63, 6.32, 2.7, 6.32, 0.71, ink, 0.45, 1.12);
      s.oval(0, 9, 0.86, 0.86, gold);
    },
    // 49 Локомотив
    express(s) {
      s.block(0, 3.57, 9.5, 3.12, blue, 0, 3.18);
      s.block(2.86, 6, 3.72, 4.41, red);
      s.block(2.9, 6.72, 2.32, 2.14, sky, 0.68);
      s.block(2.9, 8.32, 4.65, 0.57, ink);
      s.bar(-3, 4, -3, 7.21, 0.68, ink, 1.08);
      for (const i of [-3, 0, 3]) {
        s.oval(i, 1.61, 1.36, 1.36, ink, 1.57);
        s.oval(i, 1.61, 0.62, 0.62, gold, 2.3);
      }
      s.bar(-3, 1.54, 3, 1.54, 0.21, steel, 0.21, 2.8);
    },
    // 50 Трезубец
    crown(s) {
      s.bar(0, 0, 0, 9, 0.38, gold);
      s.arc(0, 6.4, 3.19, gold, 0.46, pi, TAU);
      for (const t of [-1, 0, 1]) s.petal(3.19 * t, t ? 5.95 : 7.26, t * 3.56, t ? 9.27 : 11, 0.86, gold);
      s.oval(0, 3.11, 0.86, 1.14, blue, 0.58);
    },
    // 51 Амфора
    santorini(s) {
      s.m.turn(
        [
          [0, 1.58, blue],
          [0.4, 1.6, snow],
          [1, 0.93, cream],
          [3, 2.52, blue],
          [5, 2.92, snow],
          [6, 2.81, blue],
          [7, 1.24, cream],
          [8.65, 1.12, snow],
          [9.1, 1.68, blue],
        ],
        16,
        M.paint,
      );
      for (const t of both) s.arc(2.35 * t, 6.58, 1.46, blue, 0.36);
      s.rays(0, 4.62, 8, 0.28, 1.41, 0.4, blue, 2.94);
    },
    // 52 Мраморный портал
    naxos(s) {
      for (const t of both) {
        s.block(t * 3, 4.26, 1.46, 8.36, cream, 0, 2);
        s.block(t * 3, 8.01, 2.11, 0.96, gold, 0, 2.26);
      }
      s.block(0, 0.39, 9.54, 0.87, cream, 0, 3.54);
      s.block(0, 9, 8.8, 1.38, snow, 0, 2.26);
      s.arc(0, 4.41, 1.39, blue, 0.35);
      s.bar(0, 5.84, 0, 8.41, 0.13, brass);
    },
    // 53 Шлем с гребнем
    rhodes(s) {
      s.arc(0, 4.91, 4.71, red, 1.12, 0.08, pi * 0.97);
      s.oval(0, 4.81, 3.5, 3.42, gold);
      s.block(0, 3.21, 6.35, 3.28, ink, 1.3, 1.66);
      s.petal(0, 5.8, 0, 1.81, 0.68, gold, 2.3);
      for (const t of both)
        s.plate(brass, [3.53 * t, 4.65, 3.36 * t, 0.3, 1.41 * t, 1, 0.95 * t, 3.68], 2.28);
    },
    // 54 Пеликан
    mykonos(s) {
      s.oval(1, 2.85, 3.81, 2.29, snow);
      s.oval(1.69, 3.28, 3.21, 1.57, pink, 1.18);
      s.bar(-1.68, 2.17, -0.87, 8.16, 1.32, snow, 0.73);
      s.oval(-1.2, 8, 1.51, 1.37, snow);
      s.plate(orange, [-1.88, 8.05, -6.49, 7, -4.58, 5.53, -2.16, 5.81]);
      s.eye(-1.53, 8.3, 0.8);
    },
    // 55 Двойной топор
    crete(s) {
      s.bar(0, 0, 0, 9, 0.5, wood);
      for (const t of both) {
        s.plate(brass, [0, 7.86, t * 4.44, 10, t * 5.25, 6.76, t * 4.47, 3.62, 0, 5.55], 0, 1.25);
        s.bar(t * 4.44, 10, t * 5.25, 6.76, 0.29, gold);
        s.bar(t * 4.47, 3.62, t * 5.25, 6.76, 0.29, gold);
      }
      s.oval(0, 6.79, 0.93, 1.62, blue, 0.96);
    },
    // 56 Три дома на пристани
    bergen(s) {
      for (let j = -1; j <= 1; j++) {
        s.tower(j * 3.1, 2.95, 7 - Math.abs(j) * 1.47, [red, gold, blue][j + 1], wood);
        s.block(j * 3.1, 1.22, 1.29, 2.46, cream, 1.07, 0.23);
      }
      s.block(0, 0.14, 10.26, 0.68, wood, 0, 3);
    },
    // 57 Каскад над ущельем
    geiranger(s) {
      s.peak(-2, 1.3, 3.38, 8.6, steel);
      s.peak(2.21, 1.3, 3.22, 7.29, green);
      for (let j = -1; j <= 1; j++) {
        s.bar(j, 6.96, j * 1.35, 1, 0.62, j ? sky : snow, 0.74, 2.32);
        s.oval(j * 2.15, 0.84, 2, 1.05, snow, 2.48);
      }
    },
    // 58 Олень с ветвистыми рогами
    tromso(s) {
      s.oval(0, 3.35, 2.02, 2.94, wood);
      for (const t of both) {
        s.bar(t, 5, t * 4.62, 9, 0.48, cream, 0.19);
        for (let i = 0; i < 3; i++)
          s.bar(t * (1.4 + i), 5.52 + i * 1.12, t * (1.19 + i), 7.89 + i, 0.22, cream, 0.09);
        s.petal(t, 4.31, t * 4.11, 5.49, 0.64, wood);
        s.eye(t, 3.86, 1.04);
      }
      s.oval(0, 1.35, 1.16, 0.85, ink, 1.22);
    },
    // 59 Рыбацкая сушилка
    lofoten(s) {
      for (const t of both) s.bar(4.65 * t, 0, -0.52 * t, 9.74, 0.35, wood);
      s.bar(-4, 6.91, 4, 6.91, 0.31, brass);
      for (let i = -1; i <= 1; i++) {
        s.oval(i * 1.84, 3.43, 0.73, 2.59, i ? cream : gold, 0.7);
        s.plate(steel, [i * 1.84, 5.26, i * 1.84 - 0.9, 7.02, i * 1.84 + 0.9, 7.02], 0.73);
      }
    },
    // 60 Три меча
    stavanger(s) {
      for (let j = -1; j <= 1; j++) {
        const h = 7 - Math.abs(j) * 1.71;
        s.petal(j * 3, -0.24, j * 3, h + 0.62, 0.66, snow);
        s.bar(j * 3, h, j * 3, h + 2.42, 0.32, wood);
        s.block(j * 3, h, 2.66, 0.53, gold, 0, 1);
        s.oval(j * 3, h + 2.36, 0.62, 0.62, gold);
      }
      s.oval(0, 0.42, 4.97, 1, steel);
    },
    // 61 Трёхмачтовый фрегат
    antigua(s) {
      s.hull(ink);
      for (const j of [-1, 0, 1]) {
        const h = 10 - 1.6 * Math.abs(j);
        s.bar(j * 3, 2, j * 3, h, 0.18, wood);
        for (let i = 0; i < 2; i++)
          s.plate(
            i ? cream : snow,
            [
              j * 3 - 1.42,
              h - 3 * i - 2.7,
              j * 3 + 1.42,
              h - 3 * i - 2.7,
              j * 3 + 1,
              h - 3 * i - 0.5,
              j * 3 - 1,
              h - 3 * i - 0.5,
            ],
            0.41,
          );
      }
    },
    // 62 Летучая рыба
    barbados(s) {
      s.oval(0, 4.2, 4.13, 1.52, blue);
      s.eye(-2.87, 4.56, 1.76);
      for (const t of both) s.petal(3, 4, 5.63, 4 + 2.35 * t, 0.68, gold);
      s.petal(-1, 4, 3.8, 9.24, 1.53, sky, 1.9);
      s.petal(-1, 4, 3.2, 0.71, 1.05, mint, 1.9);
    },
    // 63 Барабан с плетением
    jamaica(s) {
      s.m.turn(
        [
          [0, 2.25, wood],
          [3, 1.03, ink],
          [5, 2.76, green],
          [6.36, 3.1, gold],
          [7.1, 3.18, cream],
        ],
        12,
        M.wood,
      );
      for (let j = 0; j < 12; j++) {
        const f = s.m.at(0, 0, 0, (j * pi) / 6);
        for (const t of both) f.rod([0, 3.3, 1.26], [t * 0.82, 6.42, 3], 0.09, 0.09, red, M.fabric, 5);
      }
      for (const t of both) s.bar(-t * 0.33, 7, t * 4.6, 9.65, 0.21, wood, 0.39);
    },
    // 64 Вершины Питон
    lucia(s) {
      s.oval(0, 5.65, 3.57, 3.6, gold, -2);
      s.plate(green, [-5, 0, -1.13, 10, 0.63, 0], 0, 2.1);
      s.plate(lime, [-0.5, 0, 2.38, 7.36, 5.26, 0], 0, 1.86);
      s.oval(0, 0.15, 5.3, 0.51, sky, 1);
    },
    // 65 Фламинго
    curacao(s) {
      s.bar(1, 0.24, 1, 4.61, 0.22, red);
      s.bar(1, 4, -1.71, 2, 0.19, red);
      s.bar(-1.71, 2, 1.81, 1.17, 0.19, red);
      s.oval(1, 4.61, 3.48, 1.61, pink);
      s.arc(-0.76, 6.42, 1.34, pink, 0.54, pi * 0.42, pi * 1.57);
      s.oval(-1.86, 8.05, 1.26, 1.12, pink);
      s.eye(-2.22, 8.35, 0.72);
      s.petal(-2.4, 8, -4.47, 6.32, 0.82, ink);
    },
    // 66 Деревянный катер
    como(s) {
      s.hull(brass);
      s.block(0, 1.16, 6.54, 0.41, red, 1.34, 0.26);
      s.plate(sky, [-3.4, 2.5, -1.16, 5.88, 2, 5.88, 3.2, 2.5]);
      s.block(0.27, 5.89, 4.7, 0.53, cream);
      s.bar(3, 2.49, 3, 7, 0.16, steel);
      s.plate(red, [3, 7, 5.63, 6.21, 3, 5.46]);
    },
    // 67 Кабина фуникулёра
    lugano(s) {
      s.bar(-5, 7.9, 5, 10, 0.23, ink);
      s.bar(0, 6.6, 1.1, 9.39, 0.32, steel);
      s.block(0, 3.75, 7.64, 5.54, red, 0, 4.53);
      for (let i = -1; i <= 1; i++) s.block(2.42 * i, 4.49, 2.07, 2.93, sky, 0, 4.68);
      s.block(0, 6.68, 8.26, 0.53, ink, 0, 4.96);
    },
    // 68 Лебедь
    bled(s) {
      s.oval(1.11, 2, 3.78, 1.86, snow);
      s.petal(-0.58, 2, 5.39, 5.02, 1.39, cream, 2.03);
      s.bar(-1.85, 2, -3.3, 6.79, 0.94, snow, 0.52);
      s.arc(-1.88, 6.8, 1.51, snow, 0.61, 0, pi);
      s.oval(-0.33, 6.85, 0.88, 0.79, snow);
      s.eye(-0.31, 7, 0.49);
      s.petal(0, 6.8, 1.51, 5.69, 0.45, orange);
    },
    // 69 Ветка лимона
    garda(s) {
      s.bar(1, 5, -2, 9.91, 0.37, green, 0.14);
      s.petal(-1, 8, 4.45, 9.53, 1.27, lime);
      s.petal(-0.9, 8, -5.24, 6.7, 1.06, green);
      s.oval(1, 3.34, 2.67, 3.47, 0xffcf19);
      s.oval(-2.21, 4.16, 1.66, 2.51, gold, -1.23);
    },
    // 70 Женевская струя
    leman(s) {
      for (let i = -3; i <= 3; i++) {
        const x = i * 1.33,
          h = 9.9 - i * i * 0.64;
        s.petal(0, 0.22, x, h - 0.9, 0.53, i % 2 ? mint : sky);
        s.oval(x, h, 0.49, 0.79, snow);
      }
      s.oval(0, 0.47, 4.49, 0.73, blue);
    },
    // 71 Морская черепаха
    borabora(s) {
      for (const t of both) {
        s.petal(t * 1.5, 6, t * 5.61, 8.48, 1.14, mint);
        s.petal(t * 1.6, 3, t * 3.67, 0.34, 0.82, mint);
      }
      s.oval(0, 8.74, 1.26, 1.37, green);
      s.oval(0, 4.7, 3.38, 3.62, lime);
      s.oval(0, 4.68, 2.77, 3.14, green, 0.88);
      s.rays(0, 4.68, 6, 0.45, 2.68, 0.78, lime, 2.64);
    },
    // 72 Тики
    tahiti(s) {
      s.block(0, 4.53, 5.97, 8.28, wood, 0, 3.85);
      for (const t of both) {
        s.bar(t * 0.37, 5.53, t * 3.46, 7.2, 0.43, ink, 0.76, 2.07);
        s.oval(t * 1.6, 4.8, 1, 1, cream, 2.13);
        s.oval(t * 1.6, 4.8, 0.47, 0.47, ink, 2.76);
        s.petal(t, 8, 4.18 * t, 10.36, 1.11, red);
      }
      s.block(0, 2.05, 4.3, 1.22, ink, 2, 0.52);
      for (let j = -2; j <= 2; j++) s.block(0.79 * j, 2.08, 0.54, 0.93, cream, 2.22, 0.3);
      s.petal(0, 6.37, 0, 2.51, 0.72, brass, 2.79);
    },
    // 73 Гибискус
    fiji(s) {
      for (let j = 0; j < 5; j++)
        s.oval(2.84 * Math.sin((j * TAU) / 5), 4.61 + 2.84 * Math.cos((j * TAU) / 5), 2.6, 2.41, red);
      s.oval(0, 4.61, 2.04, 2, orange, 1);
      s.bar(0, 4.61, 2.66, 8.69, 0.31, gold, 0.19, 2.37);
      for (let j = 0; j < 3; j++) s.oval(2.36 + j * 0.53, 8.34 + j * 0.24, 0.49, 0.5, cream, 2.58);
    },
    // 74 Витая раковина
    samoa(s) {
      for (let i = 0; i < 5; i++) {
        const w = 4.21 - i * 0.78;
        s.oval(i * 0.3 - 1, 2.04 + i * 1.65, w, 1.65, i % 2 ? pink : cream);
      }
      s.oval(-1.75, 2.41, 2.46, 1.41, brass, 2);
      s.oval(-1.94, 2.59, 1.84, 0.96, ink, 2.89);
    },
    // 75 Кольцо из клыка
    vanuatu(s) {
      s.arc(0, 4.58, 4.28, gold, 0.86, 0.46, TAU - 0.07);
      s.bar(4.22, 4.28, 3.39, 7.73, 0.9, cream, 0.08);
      s.petal(0, 1.28, 0, 7.64, 1.81, green);
      for (let i = 0; i < 4; i++)
        for (const t of both) s.bar(0, 2.51 + i, t * 1.29, 3.23 + i, 0.13, lime, 0.11, 1.25);
    },
    // 76 Ворота тории
    hakone(s) {
      for (const t of both) {
        s.bar(t * 3.3, 0, t * 2.9, 8.36, 0.63, red, 0.49);
        s.bar(t * 3.3, 0, t * 3.24, 1.4, 0.74, ink);
        s.bar(t * 3.76, 8.58, t * 5.82, 9.34, 0.48, ink, 0.34);
      }
      s.block(0, 6.32, 9.86, 0.64, red);
      s.block(0, 7.91, 10.22, 0.72, red);
      s.block(0, 8.59, 7.87, 0.93, ink);
      s.block(0, 7.17, 1.27, 1.91, gold, 0.49);
    },
    // 77 Лев сиса
    okinawa(s) {
      s.rays(0, 4.66, 11, 2.46, 5.23, 1.41, brass);
      s.oval(0, 4.64, 3.39, 3.68, orange);
      for (const t of both) {
        s.eye(t * 1.45, 5.78, 1.97);
        s.oval(t * 1.1, 3.37, 1.29, 1.06, cream, 1.94);
        s.bar(t * 1.63, 3.2, t * 1.41, 1.49, 0.34, snow, 0.06, 2.54);
      }
      s.oval(0, 4.3, 0.91, 0.63, ink, 2.56);
    },
    // 78 Маяк с решётчатой башней
    kobe(s) {
      for (let i = -2; i <= 2; i++) {
        s.bar(1.71 * i, 0.22, -i * 1.25, 8, 0.2, red);
        s.bar(-i * 1.25, 8, i * 1.37, 0, 0.19, cream, 0.15, 0.41);
      }
      s.block(0, 8.61, 6.78, 1.56, red, 0, 3.16);
      s.block(0, 8.6, 6.96, 0.61, sky, 0, 3.29);
      s.bar(0, 9, 0, 10.72, 0.23, gold);
    },
    // 79 Колесо с кабинками
    yokohama(s) {
      s.arc(0, 5, 4.25, cream, 0.27);
      for (let i = 0; i < 10; i++) {
        const x = 4.27 * Math.cos((i * TAU) / 10),
          y = 5 + 4.27 * Math.sin((i * TAU) / 10);
        s.bar(0, 5, x, y, 0.13, steel);
        s.block(x, y - 0.35, 1.33, 1.4, [red, blue, gold, pink, mint][i % 5], 0.44, 1.37);
      }
      for (const t of both) s.bar(t * 2.16, 0, 0, 5, 0.3, ink, 0.25, 1.16);
      s.oval(0, 5, 0.93, 0.93, red, 1.32);
    },
    // 80 Телебашня
    tokyo(s) {
      for (const t of both) {
        s.bar(3.43 * t, 0.29, 0.88 * t, 5.76, 0.76, red, 0.46);
        s.bar(0.88 * t, 5.76, 0, 9.3, 0.51, snow, 0.28);
        s.bar(2.4 * t, 2.2, -1.28 * t, 4.86, 0.26, orange);
      }
      s.block(0, 5.18, 5, 1.16, red);
      s.block(0, 5.36, 5.15, 0.42, mint, 0, 1.12);
      s.block(0, 8.37, 2.49, 0.69, red);
      s.bar(0, 9, 0, 12.76, 0.38, red, 0.06);
    },
    // 81 Восточный светильник
    aqaba(s) {
      s.m.turn(
        [
          [0, 2.52, brass],
          [1, 1.19, gold],
          [2.28, 2.8, brass],
          [4.2, 2.91, gold],
          [5, 1.59, cream],
          [6, 0.42, gold],
        ],
        12,
        M.metal,
      );
      s.arc(3.21, 3.8, 1.47, brass, 0.36);
      s.bar(-2.39, 3, -5.27, 5.3, 0.96, gold, 0.46);
      s.petal(-5.27, 5.41, -4.64, 8.94, 0.76, mint);
    },
    // 82 Доска с парусом
    dahab(s) {
      s.oval(0, 0.37, 5.39, 0.56, gold, 0, 1.17);
      s.bar(1.46, 0.63, -2.61, 10.43, 0.22, ink);
      s.plate(red, [-2.25, 9.74, 3.35, 6.17, 4.6, 2.21, 1.26, 1.27]);
      s.plate(gold, [-0.5, 5.67, 3.18, 5.31, 4, 3.54, 0.48, 3.37], 0.85);
    },
    // 83 Рыба-ангел
    hurghada(s) {
      s.petal(0, 0.36, 1.25, 10, 3.74, blue);
      s.petal(-4.81, 5.34, 2.77, 4.91, 2.65, mint, 1.21);
      s.plate(gold, [2.27, 5, 5.5, 7.3, 5.5, 2.4]);
      s.eye(-2.54, 5.78, 2.54);
      s.petal(0.81, 3.7, 2.32, 7.12, 0.71, gold, 2.87);
    },
    // 84 Ажурный фонарь
    jeddah(s) {
      s.arc(0, 10.26, 1.14, brass, 0.24);
      s.m.turn(
        [
          [0, 2.41, gold],
          [1, 3.28, brass],
          [6.88, 2.85, gold],
          [7.29, 3.58, blue],
          [9.2, 0.51, gold],
        ],
        8,
        M.glass,
      );
      for (let j = 0; j < 8; j++) {
        const f = s.m.at(0, 0, 0, (j * pi) / 4);
        f.rod([0, 1, 3.34], [0, 6.98, 2.98], 0.23, 0.18, ink, M.metal);
      }
      s.petal(0, 1.3, 0, 6.6, 1.02, cream, 3.32);
    },
    // 85 Контейнеровоз
    suez(s) {
      s.hull(red);
      s.block(3.42, 4.65, 2.51, 4.68, cream);
      s.block(3.42, 6.18, 2.63, 0.65, ink, 0, 1.04);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2 + (i === 1); j++)
          s.block(
            -3.52 + i * 2.15,
            3.22 + j * 1.52,
            2.04,
            1.41,
            [orange, blue, green, brass][(i + j) % 4],
            0,
            2,
          );
    },
    // 86 Лыжи у вершины
    bariloche(s) {
      s.peak(0.41, 0, 4.63, 8.37, blue);
      for (const t of both) {
        s.bar(t * 3, 0, -t * 3, 9, 0.47, t > 0 ? red : gold, 0.47, 3 + t * 0.52);
        s.oval(-t * 3.18, 9.43, 0.6, 0.87, t > 0 ? red : gold, 3 + t * 0.52);
      }
    },
    // 87 Морской лев
    valdes(s) {
      s.oval(0.57, 2.07, 3.96, 1.79, wood);
      s.bar(-1.7, 1.71, -1.59, 6.38, 1.83, wood, 1.11);
      s.oval(-1.97, 6.72, 1.72, 1.61, wood);
      s.oval(-2.89, 7.53, 1.43, 0.81, cream, 1);
      s.eye(-1.53, 7, 1.33);
      s.oval(-3.93, 8, 0.6, 0.52, ink, 1.18);
      s.petal(-1.89, 3.08, 0.7, -0.14, 0.91, brass, 2.58);
      s.oval(-3.99, 9.92, 1.49, 1.49, red);
    },
    // 88 Дом на сваях
    chiloe(s) {
      for (let j = -2; j <= 2; j++) s.bar(1.91 * j, 0, 1.91 * j, 3, 0.27, wood);
      s.block(0, 4.48, 8.71, 3.92, mint, 0, 2.61);
      s.plate(red, [-5.46, 6.42, 0, 9.26, 5.46, 6.42], 0, 2.17);
      for (const t of both) s.block(2.62 * t, 4.76, 1.46, 1.69, cream, 1.34, 0.19);
      s.block(0, 4, 1.92, 2.84, blue, 1.34, 0.29);
    },
    // 89 Альбатрос над гребнем
    arenas(s) {
      for (const t of both) {
        s.petal(0, 6.65, 7.42 * t, 8.46, 1.09, snow);
        s.petal(t * 5.61, 8.27, t * 9.39, 7.62, 0.49, ink, 0.49);
        s.arc(3.49 * t, 0.06, 3.4, blue, 0.64, 0, pi);
      }
      s.oval(0, 6.22, 1.55, 1.21, snow, 0, 2.12);
      s.petal(0, 6.67, 0, 4.36, 0.42, gold, 2.29);
    },
    // 90 Пингвин
    ushuaia(s) {
      s.oval(0, 4.11, 2.54, 4.17, ink);
      s.oval(0, 7.97, 2.07, 2.19, ink);
      s.oval(0, 3.93, 1.96, 3.01, snow, 1);
      for (const t of both) {
        s.eye(t * 0.88, 8.26, 1.2);
        s.petal(2 * t, 6.39, 3.92 * t, 2.04, 0.79, ink);
        s.oval(t * 1.36, 0.45, 1.24, 0.48, orange, 0.39);
      }
      s.plate(orange, [-0.97, 7.68, 0.97, 7.68, 0, 6.47], 1.68);
    },
    // 91 Прыгающий дельфин
    maldives(s) {
      s.arc(0, 2.1, 4, blue, 1.33, 0, 2.6);
      s.oval(-3.27, 4.62, 1.91, 1.42, sky);
      s.petal(-4, 4.78, -6.59, 3.55, 0.59, sky);
      s.eye(-3.79, 4.96, 1.17);
      s.petal(0, 6.21, 1.46, 8.94, 0.97, blue);
      for (const t of both) s.petal(4, 2.44, 4 + 2.18 * t, 0.28, 0.78, blue);
    },
    // 92 Бутоны гвоздики
    zanzibar(s) {
      for (let j = -1; j <= 1; j++) {
        s.bar(0, 0, j * 3.47, 8 - j * j * 1.77, 0.36, wood, 0.64);
        s.oval(j * 3.47, 8.66 - j * j * 1.77, 1.26, 1.33, red);
        if (j) s.petal(0, 1.74, j * 5.26, 3.96, 1.17, green, 1.1);
      }
    },
    // 93 Сейшельский орех
    seychelles(s) {
      for (const t of both) {
        s.oval(t * 1.69, 3.69, 2.52, 3.51, brass);
        s.oval(t * 2, 4, 1.67, 2.63, wood, 1.11);
        s.petal(0, 6.46, t * 4.82, 8.79, 1.03, lime);
      }
      s.petal(0, 6.13, 0.14, 10.43, 1, green, 0.88);
    },
    // 94 Дронт
    mauritius(s) {
      for (const t of both) s.bar(t, 0, t, 2.49, 0.31, orange);
      s.oval(0, 4.17, 3.53, 2.69, steel);
      s.oval(-1.69, 7, 1.92, 1.88, steel);
      s.eye(-2.39, 7.36, 1.22);
      s.oval(-4.22, 6.74, 1.83, 0.8, gold);
      s.petal(-5.32, 7.18, -5.51, 5.35, 0.67, ink);
      s.petal(0.81, 3.76, 4.41, 6.63, 1.13, snow, 0.73);
      s.oval(0.66, 4.11, 1.94, 1.2, blue, 1.83);
    },
    // 95 Извержение
    reunion(s) {
      s.m.turn(
        [
          [0, 5.4, ink],
          [1.5, 3.64, steel],
          [4.74, 2.01, ink],
          [5, 1.88, orange],
        ],
        9,
        M.rock,
        false,
      );
      for (let i = -2; i <= 2; i++) {
        const y = 9.74 - i * i * 0.62;
        s.petal(0, 4.88, i * 1.92, y - 0.63, 0.61, i % 2 ? red : gold);
        s.oval(i * 1.93, y, 0.63, 0.61, orange);
      }
    },
    // 96 Жёлтый трамвай
    lisbon(s) {
      s.block(0, 4.11, 7.27, 6.31, gold, 0, 3.65);
      for (let i = -1; i <= 1; i++) s.block(2.26 * i, 5.36, 1.96, 2.52, ink, 0, 3.79);
      s.block(0, 7.21, 7.81, 0.69, cream, 0, 4.12);
      s.block(0, 1, 7.16, 0.83, ink, 0, 4.05);
      s.oval(0, 2.62, 0.73, 0.73, snow, 1.91);
      for (const t of both) s.bar(t * 1.74, 7.44, 0, 9.89, 0.16, steel);
      s.block(0, 9.98, 4.17, 0.23, ink);
    },
    // 97 Три короны
    stockholm(s) {
      for (const [x, y] of [
        [-2.52, 5.32],
        [2.52, 5.32],
        [0, 0.44],
      ]) {
        s.block(x, y + 0.66, 4.12, 1.31, gold);
        for (let i = -1; i <= 1; i++)
          s.petal(x + 1.14 * i, y + 1, x + 1.97 * i, y + 4.16 - 0.56 * i * i, 0.88, gold);
        s.oval(x, y + 0.71, 0.43, 0.52, blue, 0.58);
      }
    },
    // 98 Сад на высоте
    singapore(s) {
      for (const i of [-1, 0, 1]) {
        const x = i * 3.78,
          h = 9.38 - i * i * 3.02;
        s.bar(x, 0.09, x, h, 0.77, purple, 0.3);
        for (let j = -2; j <= 2; j++) s.bar(x, h - 3.8, x + 1.15 * j, h - 0.27 * j * j, 0.17, pink, 0.12);
        s.oval(x, h - 0.16, 2.53, 0.81, green);
        s.oval(x, h + 0.22, 1.91, 0.73, lime);
      }
    },
    // 99 Гейзер
    reykjavik(s) {
      s.oval(0, 0.39, 4.87, 1.14, ink);
      s.m.turn(
        [
          [0.58, 2.63, blue],
          [1.71, 1.23, mint],
          [6.88, 0.89, sky],
          [8.65, 2.73, snow],
        ],
        10,
        M.ice,
      );
      for (let i = -2; i <= 2; i++) {
        s.oval(i * 1.64, 9.14 - i * i * 0.57, 1.36, 1.57, snow);
        if (i) s.oval(i * 2.39, 5.79 - i * i * 0.74, 0.36, 0.79, sky);
      }
    },
    // 100 Гоночный болид
    monaco(s) {
      s.plate(red, [-1.85, 4.18, -1, 8.94, 1, 8.94, 1.85, 4.18, 0.86, 0, -0.86, 0], 0, 1.64);
      s.block(0, 0.41, 6.4, 0.74, cream);
      s.block(0, 9.13, 7.39, 1.01, red);
      for (const y of [2.28, 7.03]) {
        s.bar(-3.59, y, 3.59, y, 0.36, steel);
        for (const t of both) s.block(3.21 * t, y, 1.78, 2.43, ink, 0, 2.26);
      }
      s.oval(0, 5.93, 1.24, 1.49, ink, 1.16);
      s.oval(0, 5.44, 0.86, 0.92, gold, 1.96);
    },
  };

  // Measure only the new vertices. Centre the piece on the mounting point
  // and fit its true silhouette, including wings, sails and antennae.
  function install(m, id, span, height) {
    const { batch } = m;
    const start = batch.count * 10;
    emblems[id](new Studio(m));
    const v = batch.verts,
      end = batch.count * 10;
    let r = 0,
      low = Infinity,
      high = -Infinity;
    for (let i = start; i < end; i += 10) {
      r = Math.max(r, Math.hypot(v[i] - m.x, v[i + 2] - m.z));
      low = Math.min(low, v[i + 1]);
      high = Math.max(high, v[i + 1]);
    }
    const scale = Math.min(span / (2 * r), height / (high - low));
    for (let i = start; i < end; i += 10) {
      v[i] = m.x + (v[i] - m.x) * scale;
      v[i + 1] = m.y + (v[i + 1] - low) * scale;
      v[i + 2] = m.z + (v[i + 2] - m.z) * scale;
    }
  }
  kit.emblems = { models: emblems, install };
})();
