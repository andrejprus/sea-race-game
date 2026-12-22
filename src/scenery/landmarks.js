(() => {
  "use strict";
  const kit = globalThis.SeaRace.sceneryKit;
  const { TAU, M, tint, mix, terrain, palm, pennant, container } = kit;
  const cream = 0xfff3d9,
    blue = 0x18517e,
    steel = 0x304957,
    lamp = 0xffbe64;
  const rust = 0xdb4424,
    aqua = 0x26ddff,
    white = 0xf0f6ff;

  function lifeRing(m) {
    const point = (i, r, d) => [r * Math.cos((TAU * i) / 16), r * Math.sin((TAU * i) / 16), d];
    for (let i = 0; i < 16; i++) {
      const c = i % 4 ? 0xff5023 : cream;
      m.quad(
        point(i, 0.25, 0.13),
        point(i, 0.48, 0.13),
        point(i + 1, 0.48, 0.13),
        point(i + 1, 0.25, 0.13),
        c,
        M.paint,
      );
      m.quad(
        point(i, 0.48, 0.13),
        point(i, 0.48, -0.05),
        point(i + 1, 0.48, -0.05),
        point(i + 1, 0.48, 0.13),
        c,
        M.paint,
      );
    }
  }

  function deck(m, w, d, height, timber = false) {
    if (timber) {
      m.box(0, height - 0.32, 0, w, 0.62, d, 0x966347, M.wood);
      for (let x = -w / 2 + 0.52; x < w / 2; x += 3.65) {
        for (const z of [-d / 2 + 0.46, d / 2 - 0.46]) {
          m.rod([x, -2, z], [x, height + 0.37, z], 0.24, 0.19, 0x654b3e, M.wood, 6, true);
          if (x + 3.65 < w / 2 && z > 0) {
            const middle = [x + 1.83, height - 0.08, z];
            m.rod([x, height + 0.21, z], middle, 0.04, 0.04, cream, M.fabric, 4);
            m.rod(middle, [x + 3.65, height + 0.21, z], 0.04, 0.04, cream, M.fabric, 4);
          }
        }
      }
      if (w > 8) {
        lifeRing(m.at(-w * 0.36, height - 0.13, d / 2 + 0.11));
        m.at(w * 0.33, height, d * 0.32).turn(
          [
            [0, 0.49, 0x153648],
            [0.27, 0.53, blue],
            [0.91, 0.52, blue],
            [1, 0.49, steel],
          ],
          12,
          M.metal,
        );
      }
      return;
    }
    m.box(0, (height - 2) / 2, 0, w, height + 2, d, 0x545e68, M.rock);
    m.box(0, height - 0.17, 0, w + 0.34, 0.33, d + 0.34, 0xbfb8ab);
    for (let x = -w / 2 + 0.97; x < w / 2; x += 2.8) {
      m.box(x, height - 0.65, d / 2 + 0.05, 0.18, 1.3, 0.24, 0x20333e, M.fabric);
    }
    if (w < 33) {
      for (const dir of [-1, 1]) {
        const post = m.at(w * 0.43 * dir, height, d * 0.47);
        post.box(0, 0.24, 0, 0.31, 0.51, 0.31, steel, M.metal);
        post.box(0, 0.52, 0, 0.72, 0.16, 0.41, 0xffaf27, M.paint);
      }
      lifeRing(m.at(-w * 0.19, height - 0.59, d / 2 + 0.19));
    }
  }

  function bungalow(m, kind, color, q) {
    const hut = kind === "hut",
      snow = kind === "wharf";
    const w = q(4.4, 6.1),
      h = q(2.5, 3.8),
      z = 2.2;
    const roof = snow ? 0xf8feff : hut ? 0xba8640 : 0x97322a;
    m.box(0, h / 2, 0, w, h, z * 2, color, M.wood);
    m.box(0, h * 0.4, z + 0.08, 1.08, h * 0.79, 0.12, 0x503b2e, M.wood);
    for (const side of [-1, 1]) {
      const wall = m.at(side * w * 0.31, h * 0.56, z + 0.09);
      wall.box(0, 0, 0, 1.22, 1.41, 0.18, cream, M.paint);
      wall.box(0, 0, 0.13, 1.02, 1.21, 0.08, lamp, M.light);
      wall.box(0, 0, 0.19, 0.075, 1.18, 0.075, cream, M.wood);
      wall.box(0, 0, 0.19, 1.12, 0.075, 0.075, cream, M.wood);
      const eave = m.at(0, h, 0, side < 0 ? Math.PI : 0);
      eave.tri([-w * 0.5, 0, z], [w * 0.5, 0, z], [0, h * 0.54, z], color, M.wood);
      eave.quad(
        [0, h * 0.54, z + 0.57],
        [w * 0.63, -0.17, z + 0.57],
        [w * 0.63, -0.17, -z - 0.57],
        [0, h * 0.54, -z - 0.57],
        roof,
        snow ? M.snow : M.wood,
      );
      for (const depth of [-1, 1]) {
        eave.rod(
          [0, h * 0.54, depth * (z + 0.54)],
          [w * 0.63, -0.17, depth * (z + 0.54)],
          0.098,
          0.086,
          cream,
          M.wood,
          4,
        );
      }
    }
    if (hut) {
      for (let i = 0; i < 13; i++) {
        const x = w * ((i + 0.5) / 13 - 0.5);
        const y = h * (1.55 - 1.08 * Math.abs(x / w));
        m.tri(
          [x - 0.25, y, 2.77],
          [x + 0.25, y, 2.77],
          [x, y - q(0.44, 0.84), 2.82],
          tint(roof, q(0.75, 1.17)),
          M.wood,
        );
      }
    } else {
      m.box(-w * 0.26, h * 1.35, -1.3, 0.68, h * 0.76, 0.75, 0x925247, M.rock);
    }
  }

  function hamlet(m, type, r, q) {
    if (type === "villas") {
      terrain(m, "coast", r, 5.5, q, 1);
      const n = Math.floor(r / 3.5);
      for (let j = 0; j < n; j++) {
        const x = 5.25 * (j - (n - 1) * 0.5);
        const a = m.at(x, 0, q(0.12, 0.32) * r, q(-0.09, 0.09));
        const h = q(7.5, 13),
          c = mix(0xffd796, 0xfffcf4, q(0.32, 1));
        a.box(0, h / 2, 0, 5.7, h, 6.6, c);
        a.box(0, h, 0, 5.96, 0.28, 6.88, cream);
        for (const side of [-1, 1]) {
          for (let v = h - 1.52; v > 4.1; v -= 2.73) {
            const window = a.at(side * 1.31, v, 3.35);
            window.box(0, 0, 0, 1, 1.49, 0.18, steel, M.glass);
            for (const dir of [-1, 1]) {
              window.box(dir * 0.69, 0, 0, 0.37, 1.49, 0.17, blue, M.paint);
              window.box(dir * 0.51, -0.47, 0.53, 0.06, 0.56, 0.06, blue, M.paint);
            }
            window.box(0, -0.18, 0.53, 1.23, 0.06, 0.061, blue, M.paint);
            a.box(side * 1.31, v - 0.78, 3.58, 1.42, 0.19, 0.72, cream, M.rock);
          }
        }
        if (j === 1) {
          a.at(0, h, 0).turn(
            [
              [0, 2.56, blue],
              [1.2, 2.29, 0x2884be],
              [2.4, 1.32, 0x329bda],
              [2.67, 0.27, blue],
            ],
            16,
            M.paint,
          );
        } else a.box(0.95, h + 0.75, -1.68, 2.1, 1.48, 2.41, c);
      }
      palm(m.at(-0.34 * r, 2.2, 0.43 * r, 0.47), 7, q);
      return;
    }

    const cold = type === "wharf",
      wood = type === "lodge";
    const color = cold ? 0xba3425 : wood ? 0x773f28 : 0xbb8254;
    if (cold || wood) {
      terrain(m, cold ? "tundra" : "pine", r, 3.5, q, 1);
    }
    const base = m.at(0, 0, 0.31 * r);
    const y = wood || cold ? 3.6 : 1.77;
    deck(base, 1.31 * r, 0.55 * r, y, true);
    const n = Math.max(2, Math.floor(r / 5.6));
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 6.92;
      bungalow(base.at(x, y, -1.3, q(-0.09, 0.09)), type, i % 2 ? tint(color, 0.77) : color, q);
    }
    base.rod([0, y, 3.2], [0, y + 7.5, 3.2], 0.082, 0.054, cream, M.metal);
    pennant(base.at(0, y + 6.6, 3.2), cold ? blue : rust);
    deck(m.at(1.7, 0, 0.64 * r), 2.3, 0.55 * r, 1.45, true);
  }

  function lighthouse(world, m, q, r) {
    terrain(m, "coast", r, 3.7, q, 1);
    const tower = m.at(-1, 3, 1);
    const profile = [
      [-0.5, 3.2, steel],
      [0.76, 3.32, steel],
      [1, 2.56, cream],
    ];
    for (let i = 0; i < 5; i++) {
      const color = i % 2 ? rust : cream;
      profile.push(
        [1.03 + 3.1 * i, 2.54 - 0.186 * i, color],
        [4.09 + 3.1 * i, 2.36 - 0.186 * i, color],
      );
    }
    tower.turn(profile, 21, M.paint);
    tower.turn(
      [
        [16.5, 1.92, steel],
        [16.91, 2.67, steel],
        [17.31, 2.67, steel],
        [17.36, 1.33, steel],
        [19.95, 1.33, steel],
        [20.16, 1.87, rust],
        [21.5, 0.19, rust],
      ],
      21,
      M.paint,
    );
    for (let i = 0; i < 12; i++) {
      const side = tower.at(0, 0, 0, (TAU * i) / 12);
      side.box(0, 17.92, 2.5, 0.075, 1.16, 0.075, steel, M.metal);
      side.box(0, 18.48, 2.5, 1.39, 0.086, 0.092, steel, M.metal);
      side.box(0, 18.65, 1.34, 0.59, 2.22, 0.08, 0xffae4e, M.light);
      if (i % 3 === 0) {
        for (let j = 0; j < 5; j++) {
          side.box(0, 2.7 + j * 3.1, 2.47 - j * 0.186, 0.58, 1.09, 0.17, 0x25445d, M.glass);
        }
      }
    }
    const beacon = world.move(tower.at(0, 18.7, 0), (t) => [0, 0, 0, t * 1.63]);
    beacon.rod([0, 0, 1.2], [0, 0, 1.82], 0.47, 0.73, 0xfffaba, M.light, 14, true);
    tower.rod([0, 21, 0], [0, 23, 0], 0.09, 0.06, steel, M.metal);
    pennant(tower.at(0, 22.2, 0), rust);
    bungalow(m.at(5, 2.9, 3), "cottage", cream, q);
    deck(m.at(0, 0, r * 0.78), 6, r * 0.44, 1.3, true);
  }

  function mill(world, m, q, r) {
    terrain(m, "dunes", r, 3.5, q, 1);
    m.turn(
      [
        [-1, 3.47, 0xd78d43],
        [4.8, 3.1, 0xf5c67a],
        [12, 2.46, cream],
        [12.4, 2.87, rust],
        [15, 0.17, 0xbf4f28],
      ],
      16,
      M.rock,
    );
    for (let i = 0; i < 5; i++) {
      m.at(0, 0, 0, (i * TAU) / 5).box(0, 7.37, 2.95, 0.87, 1.63, 0.19, blue, M.paint);
    }
    m.rod([0, 11.4, 2], [0, 11.4, 3.61], 0.35, 0.27, steel, M.metal);
    const rotor = world.move(m.at(0, 11.4, 3.76), (t) => [0, 0, 0, 0, 0, t * 1.56]);
    for (let i = 0; i < 8; i++) {
      const a = (TAU * i) / 8,
        x = Math.cos(a),
        y = Math.sin(a);
      rotor.rod([0, 0, 0], [x * 6.8, y * 6.8, 0], 0.115, 0.07, 0x714732, M.wood, 4);
      rotor.tri(
        [x, y, 0.04],
        [6.68 * x, 6.68 * y, 0],
        [5.3 * x - 2 * y, 5.3 * y + 2 * x, 0.22],
        i % 2 ? cream : 0xff9055,
        M.fabric,
      );
    }
    palm(m.at(6.6, -0.36, 4.2, -1), 10.5, q);
  }

  function observatory(world, m, q, r) {
    terrain(m, "tundra", r, 4, q, 1);
    m.turn(
      [
        [3.4, 6.23, 0x193454],
        [4.6, 6.4, white],
        [8.46, 6.32, 0x8293ab],
        [8.52, 6.34, aqua],
        [8.89, 6.35, aqua],
        [9.1, 5.53, steel],
      ],
      20,
      M.paint,
    );
    const dome = world.move(m.at(0, 9, 0), (t) => [0, 0, 0, 1.17 * Math.sin(t * 0.14)]);
    dome.turn(
      [
        [0, 5.91, white],
        [2.7, 5.12, white],
        [4.34, 3.86, 0xc0ddec],
        [5.36, 2.46, 0xe7eeff],
        [5.92, 0.43, white],
      ],
      20,
      M.metal,
    );
    dome.rod([0, 2, 1.7], [0, 5.8, 6.4], 1.29, 0.87, steel, M.metal, 12);
    dome.rod([0, 5.77, 6.35], [0, 5.98, 6.63], 0.78, 0.78, aqua, M.light, 12, true);
    for (let i = -3; i <= 3; i++) {
      const side = m.at(0, 0, 0, (Math.PI * i) / 7);
      side.box(0, 6.4, 6.3, 1.62, 1.47, 0.17, steel, M.metal);
      side.box(0, 6.4, 6.42, 1.32, 1.2, 0.08, lamp, M.light);
    }
    const antenna = m.at(-7, 0, 1);
    antenna.rod([0, 2, 0], [0, 13, 0], 0.19, 0.12, steel, M.metal);
    antenna.box(0, 13, 0, 0.46, 0.39, 0.46, rust, M.light);
    for (const x of [-2, 2]) antenna.rod([0, 12, 0], [x, 2, 0], 0.057, 0.069, steel, M.metal, 4);
    m.rod([7.7, 1, 3], [7.7, 7.4, 3], 0.53, 0.39, steel, M.metal, 8);
    const dish = world.move(m.at(7.7, 7.36, 3), (t) => [0, 0, 0, 0.82 * Math.sin(t * 0.41), 0.92]);
    dish.turn(
      [
        [1.1, 2.14, white],
        [0.5, 1.72, 0x89c2dc],
        [0.15, 0.84, 0x5983a1],
        [0, 0.14, steel],
      ],
      18,
      M.metal,
      true,
      false,
    );
    for (let i = 0; i < 3; i++) {
      dish.at(0, 0, 0, (TAU * i) / 3).rod([0, 1.08, 2.1], [0, 2.1, 0], 0.059, 0.059, white, M.metal, 4);
    }
    dish.box(0, 2.1, 0, 0.33, 0.26, 0.33, aqua, M.light);
  }

  const accents = [0x11ddff, 0xfb207e, 0xff5924, 0xa67aff, 0x4afcb8];
  function tower(m, w, h, q, night, detail) {
    const ink = night ? 0x14203f : 0x3f7c8e;
    const trim = night ? 0x324674 : 0xf4eddc;
    const neon = accents[Math.floor(q(0, accents.length))];
    m.box(0, h / 2, 0, w, h, w, ink, M.glass);
    const step = night ? 3.25 : 3.42;
    const finish = q(0, 1);
    for (let j = 0; j < 4; j++) {
      const face = m.at(0, 0, 0, j * Math.PI * 0.5);
      const z = w * 0.5;
      if (night) {
        const edge = finish < 0.55 ? neon : trim;
        face.box(w * 0.49, h / 2, z, 0.33, h, 0.35, edge, M.light);
        face.box(0, h * 0.94, z, w, 0.44, 0.28, neon, M.light);
        if (detail && j % 2 === 0) {
          // A vertical, luminous chevron sign, facing the harbour.
          const sign = face.at(-w * 0.29, h * 0.57, z + 0.34);
          sign.box(0, 0, 0, 2.77, 12.5, 0.48, 0x191a35);
          for (let i = -1; i <= 1; i++) {
            for (const dir of [-1, 1]) {
              const y = i * 3.72;
              sign.quad(
                [0, y + 0.87, 0.27],
                [dir * 1.14, y - 0.48, 0.27],
                [dir * 1.14, y - 1.27, 0.27],
                [0, y, 0.27],
                neon,
                M.light,
              );
            }
          }
        }
      } else {
        face.box(0.48 * w, h / 2, z, 0.68, h, 0.34, trim, M.rock);
      }
      for (let y = 2; y < h - 1; y += step) {
        if (night) {
          const line = q() < 0.18;
          for (let x = -z + 1.47; x < z - 0.5; x += 2.17) {
            if (!line && q() < 0.44) continue;
            const c = line ? neon : mix(lamp, 0xccfaff, q());
            face.quad(
              [x - 0.71, y, z + 0.04],
              [x + 0.71, y, z + 0.04],
              [x + 0.71, y + 1.26, z + 0.04],
              [x - 0.71, y + 1.26, z + 0.04],
              tint(c, q(0.52, 0.96)),
              M.light,
            );
          }
        } else {
          face.box(0, y, z, w, 0.29, 1.68, trim);
          face.box(0, y + 0.79, z + 0.67, w * 0.98, 0.92, 0.16, 0x83a6a6, M.glass);
        }
      }
    }
    m.box(0, h, 0, w * 1.06, 0.55, w * 1.06, night ? neon : trim, night ? M.light : M.paint);
    if (finish < 0.32) {
      m.turn(
        [
          [h, w * 0.42, trim],
          [h + 3, w * 0.42, ink],
          [h + 4, w * 0.47, trim],
          [h + 5.33, w * 0.43, ink],
          [h + 5.72, w * 0.46, trim],
        ],
        15,
        M.glass,
      );
      if (night) {
        m.turn(
          [
            [h + 4, w * 0.49, neon],
            [h + 4.37, w * 0.49, neon],
          ],
          18,
          M.light,
          true,
          false,
        );
      }
    } else {
      m.box(0, h + 1.61, 0, w * 0.71, 3.08, w * 0.62, trim);
      if (finish > 0.63) {
        m.box(0, h + 5, 0, w * 0.52, 4.23, w * 0.51, ink, M.glass);
        m.box(0, h + 6.9, 0, w * 0.55, 0.6, w * 0.55, night ? neon : trim, night ? M.light : M.paint);
      }
    }
    if (finish > 0.45) {
      m.rod([0, h + 2.7, 0], [0, h + 12, 0], 0.27, 0.089, steel, M.metal);
      m.box(0, h + 12, 0, 0.45, 0.54, 0.45, 0xff2527, M.light);
    }
  }

  function waterfront(m, r, q, neon, lod) {
    deck(m, r * 1.39, r * 1.29, 2.37);
    const w = r * q(0.62, 0.87);
    const h = neon ? q(35, 91) : q(12, 33);
    tower(m.at(-0.1 * r, 2.38, -0.16 * r), w, h, q, neon, lod === 2);
    if (lod || neon) {
      // The public concourse and shops at the waterline stay in view when
      // the tops of the tallest buildings are above the chase camera.
      const fascia = neon ? accents[Math.floor(q(0, accents.length))] : 0xeae3d3;
      const front = m.at(0, 2.4, 0.32 * r);
      front.box(0, 1.83, 0, r * 1.11, 3.62, r * 0.21, steel, M.glass);
      front.box(0, 3.74, 0, r * 1.18, 0.41, r * 0.29, fascia, neon ? M.light : M.paint);
      for (let i = -4; i <= 4; i++) {
        const x = r * 0.13 * i;
        front.box(x, 1.76, r * 0.109, 0.31, 3.57, 0.35, neon ? steel : cream, M.paint);
        if (i < 4) {
          front.box(
            x + r * 0.065,
            2.67,
            r * 0.107,
            r * 0.097,
            0.31,
            0.069,
            neon ? fascia : lamp,
            M.light,
          );
        }
      }
      if (q() < 0.61) {
        const wing = m.at(0.38 * r, 2.37, -0.1 * r);
        const height = h * q(0.29, 0.69);
        wing.box(0, height * 0.5, 0, 0.39 * r, height, 0.48 * r, neon ? 0x182043 : blue, M.glass);
        for (let y = 0.2; y < height; y += 3.2) {
          wing.box(0, y, 0, 0.42 * r, 0.21, 0.51 * r, fascia, neon ? M.light : M.paint);
        }
      }
    }
    if (lod && !neon) {
      for (const x of [-0.54, -0.22, 0.19, 0.54]) {
        palm(m.at(r * x, 2.36, r * 0.49, q(-0.7, 0.7)), q(5, 9), q);
      }
    }
    if (lod) {
      for (let i = -2; i <= 2; i++) {
        const x = i * r * 0.31;
        m.box(x, 4.08, 0.61 * r, 0.14, 3.42, 0.14, steel, M.metal);
        m.box(x, 5.83, 0.61 * r, 0.45, 0.68, 0.45, neon ? aqua : lamp, M.light);
      }
      m.box(0, 3.18, r * 0.61, 1.29 * r, 0.08, 0.08, cream, M.paint);
    }
  }

  function terminal(world, m, r, q, crane) {
    deck(m, 1.41 * r, 1.41 * r, 2.3);
    for (let i = -Math.floor(r * 0.49); i <= r * 0.49; i++) {
      const x = i * 1.28;
      m.quad(
        [x - 0.42, 1.74, 0.711 * r],
        [x + 0.09, 1.74, 0.711 * r],
        [x + 0.46, 2.16, 0.711 * r],
        [x - 0.05, 2.16, 0.711 * r],
        0xffad27,
        M.paint,
      );
    }
    const colors = [0x197e83, 0x853725, 0xd65f30, 0x234f7b, 0xd4941c, 0x3f718c];
    const c = () => colors[Math.floor(q(0, colors.length))];
    const count = Math.floor(r * 0.42);
    for (let i = 0; i < count; i++) {
      const n = Math.floor(q(1, 4));
      for (let j = 0; j < n; j++) {
        container(m.at(2.56 * (i - (count - 1) * 0.5), 2.3 + 2.6 * j, -0.37 * r), c());
      }
    }
    if (!crane) {
      for (let i = -2; i <= 2; i++) container(m.at(i * 2.52, 2.3, 0.21 * r), c());
      return;
    }
    const ochre = 0xff952d;
    for (const x of [-4.6, 4.6]) {
      for (const z of [-0.54, 0.56]) {
        const foot = [x, 2.3, z * r];
        const peak = [x, 20.4, 0];
        m.rod(foot, peak, 0.79, 0.53, ochre, M.paint, 4);
        m.box(x, 2.9, z * r, 2.25, 1.55, 3.17, steel, M.metal);
      }
      m.box(x, 20.6, 0, 1, 1.75, 1.68 * r, ochre, M.paint);
      for (let j = 0; j < 10; j++) {
        const z = (j - 5) * r * 0.16;
        m.rod([x, 21.29, z], [x, 22.94, z + r * 0.08], 0.14, 0.11, ochre, M.paint, 4);
        m.rod([x, 22.94, z + r * 0.08], [x, 21.29, z + r * 0.16], 0.11, 0.14, ochre, M.paint, 4);
      }
      m.box(x, 22.98, 0, 0.35, 0.32, r * 1.58, ochre, M.paint);
      m.rod([x, 21, -4], [x, 30.5, -2], 0.41, 0.23, ochre, M.paint, 5);
      m.box(x, 30.5, -2, 0.54, 0.58, 0.54, 0xff4326, M.light);
      for (const z of [-0.78, 0.8]) {
        m.rod([x, 30.5, -2], [x, 21, z * r], 0.12, 0.12, steel, M.metal, 4);
      }
    }
    m.box(0, 21.5, -0.58 * r, 11, 2.45, 3.49, steel, M.metal);
    m.box(0, 21.5, 0.72 * r, 10, 1.17, 1.47, ochre, M.paint);
    const hook = world.move(m.at(0, 19.5, 0), (t) => [0, 0, 4 * Math.sin(t * 0.45)]);
    hook.box(0, 0, 0, 9.2, 1.21, 1.46, steel, M.metal);
    const load = world.move(m.at(0, 10, 0), (t) => [
      0,
      0.62 * Math.cos(t * 0.63),
      4 * Math.sin(t * 0.45),
    ]);
    for (const x of [-2.7, 2.7]) {
      // The cable travels through the trolley as the load moves up and down.
      load.rod([x, 2.59, 0], [x, 9.52, 0], 0.078, 0.078, steel, M.metal, 4);
    }
    container(load.at(0, 0, 0, Math.PI * 0.5), 0xd25134);
    m.box(4.7, 18.18, 7.7, 2.8, 3.32, 3.27, cream, M.paint);
    m.box(4.7, 18.21, 7.7, 2.91, 1.84, 3.35, steel, M.glass);
  }

  function ferris(world, m, r) {
    deck(m, r * 1.38, r * 0.84, 2.37);
    const radius = r * 0.62;
    const y = radius + 5.52;
    for (const z of [-2.2, 2.2]) {
      for (const x of [-1, 1]) {
        m.rod([x * r * 0.41, 2.34, z], [0, y, z], 0.57, 0.29, white, M.paint);
      }
    }
    m.rod([0, y, -2.74], [0, y, 2.74], 0.79, 0.79, steel, M.metal, 10, true);
    const rim = world.move(m.at(0, y, 0), (t) => [0, 0, 0, 0, 0, t * 0.13]);
    const n = 20;
    for (let i = 0; i < n; i++) {
      const point = (j, z) => [radius * Math.cos((j * TAU) / n), radius * Math.sin((j * TAU) / n), z];
      for (const z of [-1, 1]) {
        rim.rod(point(i, z), point(i + 1, z), 0.17, 0.17, white, M.paint, 5);
        rim.rod([0, 0, z], point(i, z), 0.082, 0.082, steel, M.metal, 4);
      }
      rim.rod(point(i, -1), point(i, 1), 0.55, 0.55, accents[i % 5], M.paint, 8, true);
      rim.rod(point(i, 1), point(i, 1.12), 0.34, 0.36, lamp, M.light, 8, true);
    }
  }

  function bleachers(m, r, q) {
    const w = r * 1.44;
    deck(m, w, r * 1.21, 2.35);
    const canopy = q() < 0.5 ? 0x1a587c : 0xf54827;
    for (let i = 0; i < 9; i++) {
      const y = 3.12 + i * 0.82,
        z = 5.5 - i * 1.34;
      m.box(0, y, z, w, 0.89, 1.43, 0x5a707e);
      for (let x = -w * 0.49; x < w * 0.49; x += 0.73) {
        if (Math.abs(x) < 0.91 || q() < 0.14) continue;
        const c = [0xff5938, 0x31a0b7, cream, 0xe7c634, 0x19578e][Math.floor(q(0, 5))];
        const h = y + q(1.03, 1.46);
        m.quad(
          [x - 0.27, y + 0.45, z],
          [x + 0.27, y + 0.45, z],
          [x + 0.18, h, z],
          [x - 0.18, h, z],
          c,
          M.fabric,
        );
        m.quad(
          [x - 0.115, h, z],
          [x + 0.115, h, z],
          [x + 0.116, h + 0.26, z],
          [x - 0.111, h + 0.26, z],
          q() < 0.5 ? 0xb27659 : 0xf1ba8c,
          M.matte,
        );
      }
    }
    m.box(0, 2.88, 7.07, w, 1.28, 0.22, canopy, M.paint);
    const square = w / 42;
    for (let i = 0; i < 42; i++) {
      const x = i * square - w * 0.5;
      for (let j = 0; j < 2; j++) {
        const y = 2.27 + j * 0.59;
        m.quad(
          [x, y, 7.2],
          [x + square, y, 7.2],
          [x + square, y + 0.59, 7.2],
          [x, y + 0.59, 7.2],
          (i + j) % 2 ? cream : steel,
          M.fabric,
        );
      }
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * w * 0.24;
      m.rod([x, 2.31, -7.2], [x, 15.87, -7.2], 0.25, 0.17, steel, M.metal, 5);
      m.rod([x, 11.7, -7.2], [x, 15, 4.6], 0.18, 0.11, steel, M.metal, 5);
      m.rod([x, 15.9, -7.2], [x, 15, 4.6], 0.19, 0.12, cream, M.paint, 5);
      m.rod([x, 15, -7.2], [x, 19, -7.2], 0.081, 0.065, cream, M.metal, 5);
      pennant(m.at(x, 17.77, -7.2), i % 2 ? canopy : rust, 1.47);
      if (i < 2) {
        const right = x + w * 0.24;
        m.quad(
          [x, 15, 4.6],
          [right, 15, 4.6],
          [right, 15.89, -7.2],
          [x, 15.89, -7.2],
          i % 2 ? white : canopy,
          M.fabric,
        );
      }
    }
    m.box(0, 14.96, 4.63, w, 0.36, 0.25, white, M.light);
  }

  function bridge(m, span) {
    const color = 0xf34022;
    const deck = span * 1.63;
    m.box(0, 15, 0, 2 * deck, 1.68, 7.7, steel, M.rock);
    for (const dir of [-1, 1]) {
      m.box(0, 16.37, dir * 3.82, 2 * deck, 0.82, 0.22, cream, M.paint);
      m.box(0, 14.82, dir * 3.92, 2 * deck, 0.27, 0.12, 0xffae30, M.light);
      m.box(span * dir, 2, 0, 6.7, 8.5, 14.2, steel, M.rock);
      for (const z of [-4.84, 4.84]) {
        const x = span * dir;
        m.box(x, 23, z, 3.8, 43, 2.47, color, M.paint);
        m.box(x, 44.38, z, 1.42, 0.52, 1.2, rust, M.light);
        m.rod([x, 43, z], [dir * deck, 16, z * 0.8], 0.27, 0.27, color, M.paint);
      }
      for (const h of [12, 26, 34, 41]) m.box(span * dir, h, 0, 2.1, 1.95, 8.89, color, M.paint);
      const cable = (t) => [span * t, 19 + 24 * t * t, dir * 4.82];
      for (let j = -12; j < 12; j++) {
        const a = cable(j / 12),
          b = cable((j + 1) / 12);
        m.rod(a, b, 0.31, 0.31, color, M.paint, 7);
        m.rod(a, [a[0], 15.7, dir * 3.71], 0.072, 0.078, cream, M.metal, 4);
      }
    }
  }

  function bridgeEnd(m, q) {
    terrain(m, "coast", 24, 16.2, q, 1);
    const station = m.at(0, 15.84, 0);
    station.box(0, -0.55, 3.38, 7.77, 1.09, 7.16, steel, M.rock);
    station.box(0, 2.1, -3.2, 14.58, 8.4, 8.44, white);
    station.box(0, 2.17, 1.11, 7.88, 4.54, 0.18, 0x0e2133, M.fabric);
    station.box(0, 5.1, 1.2, 14.84, 0.85, 1.31, rust, M.paint);
    station.box(0, 6.53, -3.2, 15.26, 0.45, 9.61, steel, M.metal);
    for (const dir of [-1, 1]) {
      station.box(dir * 5.87, 2.3, 1.12, 1.65, 2.75, 0.28, blue, M.glass);
      station.box(dir * 2.15, 4.13, 1.35, 2.73, 0.17, 0.22, lamp, M.light);
      const mast = station.at(dir * 6.37, 6.72, -2.16);
      mast.rod([0, 0, 0], [0, 9.83, 0], 0.29, 0.19, steel, M.metal);
      mast.box(0, 9.48, 0, 4.18, 2.36, 0.51, steel, M.metal);
      for (let i = -2; i <= 2; i++) {
        for (const y of [8.98, 9.98]) mast.box(i * 0.77, y, 0.31, 0.62, 0.75, 0.22, white, M.light);
      }
    }
  }

  Object.assign(kit, {
    hamlet,
    lighthouse,
    mill,
    observatory,
    waterfront,
    terminal,
    ferris,
    bleachers,
    bridge,
    bridgeEnd,
  });
})();
