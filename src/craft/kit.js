(() => {
  "use strict";

  // Garments stay in the local space of the existing twelve-part rig. Build
  // them at fitting time so the race can keep using its normal pose matrices.
  const race = globalThis.SeaRace;
  const { Mesh, oval, palette: p, sprintSuit, garments } = race.craftTools;
  const sides = [-1, 1],
    pi = Math.PI;
  const up = [0, 1, 0],
    fore = [0, 0, 1],
    aft = [0, 0, -1];
  const color = (hex, material = 3) => [
    (hex >> 16) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
    material,
  ];
  const plastic = (hex) => color(hex, 2);
  const matte = (hex) => color(hex, 0);
  const key = ([r, g, b]) =>
    r < 0 ? r : (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
  const swatch = Object.fromEntries(Object.entries(p).map(([name, value]) => [name, key(value)]));
  const pick = (n, limit) => (Number.isInteger(n) && n >= 0 && n < limit ? n : 0);

  // Preserve every old vertex and joint. The additional triangles join the
  // same GPU buffers, including those on the steering assembly and sleeves.
  function extend(original, addition) {
    if (!addition.indices.length) return original;
    const mesh = addition.finish();
    const vertices = new Float32Array(original.vertices.length + mesh.vertices.length);
    const indices = new Uint32Array(original.indices.length + mesh.indices.length);
    vertices.set(original.vertices);
    vertices.set(mesh.vertices, original.vertices.length);
    indices.set(original.indices);
    const start = original.vertices.length / 10;
    for (let i = 0; i < mesh.indices.length; ++i) {
      indices[original.indices.length + i] = start + mesh.indices[i];
    }
    return { vertices, indices };
  }

  function dye(mesh, resolve) {
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 10) {
      const replacement = resolve(key(v.subarray(i + 6, i + 9)), v[i], v[i + 1], v[i + 2], v[i + 9]);
      if (replacement) v.set(replacement, i + 6);
    }
  }

  // Radius changes are continuous at the belt and chest. Transform normals
  // with the inverse transpose so the shoulder and collar highlights survive.
  function tailor(mesh, part) {
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 10) {
      const x = v[i],
        y = v[i + 1],
        z = v[i + 2];
      let sx,
        sz,
        dx = 0,
        dz = 0,
        across = 0;
      if (part === 2) {
        const waist = Math.exp(-((y - 0.166) ** 2) / 0.024);
        const jacket = Math.exp(-((y - 0.39) ** 2) / 0.011);
        // The pad follows the same body section as the sprint top. Account
        // for its slope when transforming the normal of a rigid vest.
        const [profile, slope] = garments
          ? garments.padAt(y)
          : [0.017 * jacket, (-0.034 * jacket * (y - 0.39)) / 0.011];
        const scale = z > 0 ? 5.85 * Math.exp(-((Math.abs(x) - 0.086) ** 2) / 0.0039) : 0;
        const pad = profile * scale;
        sx = 0.975 - 0.129 * waist;
        dx = (0.258 * (y - 0.166) * waist) / 0.024;
        const front = z > 0 ? 0.089 * jacket : 0;
        sz = 0.978 - 0.062 * waist + front + pad;
        dz = (0.124 * (y - 0.166) * waist) / 0.024 - (2 * front * (y - 0.39)) / 0.011 + slope * scale;
        across = (-2 * Math.sign(x) * (Math.abs(x) - 0.086) * pad) / 0.0039;
      } else {
        sx = part < 8 ? 0.895 : 0.963;
        sz = part < 8 ? 0.923 : 0.971;
      }
      const nz = v[i + 5] / sz,
        nx = (v[i + 3] - z * across * nz) / sx;
      const ny = v[i + 4] - x * dx * nx - z * dz * nz;
      const length = Math.hypot(nx, ny, nz);
      v[i] = x * sx;
      v[i + 2] = z * sz;
      v[i + 3] = nx / length;
      v[i + 4] = ny / length;
      v[i + 5] = nz / length;
    }
  }

  // Primary flotation fabric, stretch lining, reinforcing panels, piping,
  // and the race number on the back protector. Narrow team stripes stay
  // paintable even on the white thermal jacket or red competition suit.
  const suits = [
    [p.jacket, p.suit, p.carbon, color(0xffc545), p.chalk],
    [color(0xf4f8fa), color(0xb9cddd), color(0x244475), color(0x55ccfb), p.chalk],
    [color(0x27323b), color(0x13181d), color(0x393e42), color(0xe5a25e), color(0xffdfad)],
    [color(0x11aace), color(0x113673), color(0x14275d), color(0x59ffed), p.chalk],
    [color(0xcbfa32), color(0x1b2b23), color(0x36472a), color(0xe7f7d8), color(0xe5ff6e)],
    [color(0xd5193e), color(0xa21832), color(0xededeb), color(0xfff8ef), color(0x1f2734)],
  ];

  function suitColors(part, index, cloth) {
    const [main, lining, armor, tape, number] = cloth;
    dye(part, (k, x, y, z) => {
      if (k === swatch.jacket) {
        if (index >= 4 && index < 8 && y < 0.094) return p.jacket;
        return main;
      }
      if (k === swatch.suit) return lining;
      if (k === swatch.carbon) return armor;
      if (k === swatch.chalk) {
        if (index === 2 && y > 0.259 && y < 0.42 && z < -0.14 && Math.abs(x) < 0.123) return number;
        return tape;
      }
      return null;
    });
  }

  // Sew into the rounded surfaces rather than placing flat floating decals.
  function inset(mesh, stations, side, from, to, paint, steps = 5, shape = 0.8) {
    const reversed = (angles) => angles.map((a) => -a);
    if (side > 0) mesh.panel(stations, paint, from, to, steps, shape);
    else mesh.panel(stations, paint, reversed(to), reversed(from), steps, shape);
  }

  function backStripe(m, side, y, rise, height, paint, width = 0.168) {
    const rows = [];
    for (let i = 0; i <= 6; ++i) {
      const t = i / 6;
      const x = 0.004 + width * t;
      const z = -0.18 + 0.86 * x * x + 0.021 * t ** 4;
      rows.push([
        [side * x, y + rise * t, z],
        [side * x, y + height + rise * t, z],
      ]);
    }
    m.grid(rows, paint, aft);
  }

  function vest(style, cloth) {
    const m = new Mesh();
    const [main, lining, , tape] = cloth;
    const lapel = [
      [0.402, 0.231, 0.177, 0.009],
      [0.45, 0.242, 0.166, 0.011],
      [0.507, 0.227, 0.145, 0.012],
      [0.542, 0.189, 0.119, 0.016],
      [0.563, 0.123, 0.093, 0.02],
    ];
    const sidePad = [
      [0.202, 0.201, 0.151],
      [0.264, 0.219, 0.162, 0.003],
      [0.369, 0.234, 0.17, 0.009],
      [0.456, 0.246, 0.161, 0.011],
      [0.498, 0.231, 0.147, 0.011],
      [0.532, 0.197, 0.133, 0.015],
    ];
    if (style) {
      m.skin(
        [
          [0.091, 0.179, 0.146],
          [0.105, 0.184, 0.151],
        ],
        p.jacket,
        20,
        0.8,
        false,
      );
    }
    // Sealed zipper slider, eyelet and flat pull tab over the storm flap.
    m.extrude(
      [
        [-0.011, 0.471, 0.173],
        [0.011, 0.471, 0.173],
        [0.009, 0.495, 0.161],
        [-0.009, 0.495, 0.161],
      ],
      [0, 0, 0.005],
      p.metal,
      p.trim,
    );
    m.tube([-0.007, 0.483, 0.174], [0.007, 0.483, 0.174], 0.005, p.bright, 7);
    m.extrude(
      [
        [-0.004, 0.482, 0.178],
        [0.004, 0.482, 0.178],
        [0.023, 0.447, 0.196],
        [0.01, 0.443, 0.196],
      ],
      [0, 0, 0.003],
      p.rubber,
      p.trim,
    );
    for (const s of sides) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      // Raised neoprene collar over a closed, water-resistant front zip.
      inset(
        m,
        lapel,
        s,
        [0.025, 0.028, 0.034, 0.045, 0.066],
        [0.17, 0.264, 0.378, 0.535, 0.76],
        p.rubber,
      );
      const braid = lapel.map((row, i) => oval(row, s * [0.17, 0.264, 0.378, 0.535, 0.76][i], 0.8));
      m.pipe(braid, 0.0038, style ? tape : p.graphite, 5);
      // Subdivide the flotation panel between the upper strap and the
      // shoulder so its curved profile remains intact above the buckle.
      inset(
        m,
        [
          [0.385, 0.225, 0.161, 0.011],
          [0.399, 0.225, 0.163, 0.01],
          [0.418, 0.228, 0.161, 0.011],
          [0.437, 0.23, 0.157, 0.01],
          [0.455, 0.235, 0.151, 0.011],
        ],
        s,
        [0.134, 0.166, 0.197, 0.224, 0.266],
        [0.66, 0.632, 0.594, 0.575, 0.55],
        main,
        7,
      );
      // Reflective shoulder tabs and the two rows of chest webbing are
      // stitched independently so paint never bleeds across the lining.
      for (let j = 0; j < 3; j++) {
        const x = 0.101 + j * 0.011;
        const z = 0.192 - 0.32 * x;
        m.face(
          [
            [x, 0.46, z],
            [x + 0.006, 0.46, z - 0.002],
            [x + 0.018, 0.48, z - 0.01],
            [x + 0.012, 0.48, z - 0.008],
          ].map(mirror),
          style ? main : p.jacket,
          fore,
        );
      }
      for (const [y, x, z] of [
        [0.301, 0.079, 0.17],
        [0.374, 0.086, 0.169],
      ]) {
        const web = [
          [x, y - 0.013, z],
          [x + 0.038, y - 0.013, z - 0.011],
          [x + 0.038, y + 0.013, z - 0.011],
          [x, y + 0.013, z],
        ];
        m.extrude(web.map(mirror), [0, 0, 0.005], p.trim, p.rubber);
        m.face(
          [
            [x + 0.008, y - 0.01, z + 0.004],
            [x + 0.015, y - 0.01, z + 0.002],
            [x + 0.015, y + 0.01, z + 0.002],
            [x + 0.008, y + 0.01, z + 0.004],
          ].map(mirror),
          p.jacket,
          fore,
        );
      }
      // Bind the kidney protector into the shoulder yoke with reinforced tape.
      const offset = [0, 0.16, 0.28, 0.05, 0.22, 0.11][style];
      const edge = [2.28, 2.214, 2.116, 2.003, 1.976, 1.72].map((a) => a + offset);
      inset(
        m,
        sidePad,
        s,
        edge,
        edge.map((a) => a + (style === 4 ? 0.267 : 0.126)),
        tape,
        3,
      );
      if (style) {
        const seam = edge.map((a) => a - 0.195);
        inset(
          m,
          sidePad,
          s,
          seam,
          seam.map((a) => a + 0.123),
          p.jacket,
          2,
        );
      }
      const shoulder = [
        [0.432, 0.24, 0.163, 0.012],
        [0.47, 0.242, 0.162, 0.013],
        [0.523, 0.211, 0.144, 0.012],
        [0.554, 0.176, 0.113, 0.018],
        [0.569, 0.112, 0.091, 0.022],
      ];
      inset(
        m,
        shoulder,
        s,
        [2.01, 2.013, 1.829, 1.364, 0.882],
        [2.349, 2.426, 2.455, 2.35, 1.56],
        style === 1 ? main : lining,
        6,
      );
      inset(
        m,
        shoulder,
        s,
        [1.892, 1.891, 1.663, 1.165, 0.713],
        [1.971, 1.962, 1.783, 1.329, 0.855],
        style ? tape : p.chalk,
        2,
      );
      // Short high-contrast stitches on the waist webbing.
      for (let i = 0; i < 7; ++i) {
        const x = 0.043 + 0.014 * i;
        const z = -0.161 + 0.62 * x * x;
        m.face(
          [
            [x, 0.151, z],
            [x + 0.009, 0.151, z + 0.001],
            [x + 0.009, 0.154, z + 0.001],
            [x, 0.154, z],
          ].map(mirror),
          p.graphite,
          aft,
        );
      }
      if (style === 0) {
        backStripe(m, s, 0.446, 0.016, 0.018, tape, 0.105);
        m.tube(mirror([0.138, 0.427, 0.141]), mirror([0.155, 0.47, 0.136]), 0.01, p.rubber, 6);
      } else if (style === 1) {
        // Quilted baffles, with a reflective hem embroidered around each edge.
        for (let i = 0; i < 3; ++i) {
          const y = 0.112 + i * 0.047;
          m.panel(
            [
              [y, 0.192, 0.162],
              [y + 0.012, 0.205, 0.178],
              [y + 0.031, 0.205, 0.183],
              [y + 0.042, 0.196, 0.163],
            ],
            main,
            s > 0 ? 1.71 : -2.63,
            s > 0 ? 2.63 : -1.71,
            7,
            0.82,
          );
        }
        backStripe(m, s, 0.426, 0.041, 0.032, main, 0.153);
        backStripe(m, s, 0.201, 0.029, 0.026, tape, 0.136);
      } else if (style === 2) {
        for (let i = 0; i < 3; ++i) {
          const y = 0.127 + i * 0.043;
          m.extrude(
            [
              [0.007, y, -0.165],
              [0.082, y + 0.008, -0.16],
              [0.104, y + 0.033, -0.156],
              [0.016, y + 0.036, -0.165],
            ].map(mirror),
            [0, 0, -0.013],
            p.trim,
            p.rubber,
          );
        }
        backStripe(m, s, 0.449, -0.032, 0.017, tape, 0.141);
      } else if (style === 3) {
        for (let j = 0; j < 3; ++j) {
          backStripe(m, s, 0.169 + j * 0.028, 0.057, 0.015, j === 1 ? main : tape, 0.133 - j * 0.009);
        }
        backStripe(m, s, 0.466, -0.039, 0.021, main, 0.153);
      } else if (style === 4) {
        backStripe(m, s, 0.131, 0.071, 0.036, tape, 0.164);
        backStripe(m, s, 0.474, -0.051, 0.028, main, 0.147);
        m.blob(mirror([0.151, 0.426, 0.137]), [0.024, 0.043, 0.019], p.trim, 8, 4);
        m.tube(mirror([0.151, 0.407, 0.155]), mirror([0.151, 0.448, 0.155]), 0.009, tape, 6);
      } else {
        for (let i = 0; i < 5; ++i) {
          const x = i * 0.029;
          const q = (xx, yy) => [s * xx, yy, -0.17 + 0.77 * xx * xx];
          for (let j = 0; j < 2; ++j) {
            const y = 0.137 + j * 0.03 + 0.012 * s * i;
            m.face(
              [
                q(x, y),
                q(x + 0.029, y + 0.012 * s),
                q(x + 0.029, y + 0.042 + 0.012 * s),
                q(x, y + 0.03),
              ],
              (i + j) % 2 ? p.chalk : p.carbon,
              aft,
            );
          }
        }
        backStripe(m, s, 0.462, -0.053, 0.023, s > 0 ? main : p.jacket, 0.146);
      }
    }
    return m;
  }

  function limbTrim(index, style, cloth) {
    const m = new Mesh();
    const [main, lining, armor, tape] = cloth;
    if (index === 4 || index === 6) {
      // The arms' local +Z always points outwards. Slide the shoulder patches
      // along the sleeve to keep the identifying colour visible in a turn.
      const top = [
        [0.231, 0.099, 0.098],
        [0.269, 0.116, 0.114],
        [0.323, 0.115, 0.111],
        [0.368, 0.095, 0.094],
        [0.397, 0.062, 0.064],
      ];
      const shift = [0.07, -0.32, 0.29, 0.12, -0.15, 0.24][style];
      const start = [-0.52, -0.89, -1.04, -0.85, -0.37].map((a) => a + shift);
      const end = [0.24, 0.76, 0.93, 0.87, 0.398].map((a) => a + shift);
      m.panel(top, style === 2 ? p.trim : main, start, end, 7);
      const stripe = top.map(([y, x, z]) => [y, x + 0.004, z + 0.004]);
      const edge = [-0.123, -0.247, -0.53, -0.665, -0.232].map((a) => a + shift);
      m.panel(
        stripe,
        tape,
        edge,
        edge.map((a) => a + 0.177),
        2,
      );
      if (style === 2) {
        for (let j = 0; j < 3; ++j) {
          const y = 0.259 + j * 0.031;
          m.panel(
            [
              [y, 0.121, 0.118],
              [y + 0.009, 0.124, 0.122],
              [y + 0.018, 0.118, 0.117],
            ],
            p.carbon,
            -0.6,
            0.68,
            5,
          );
        }
      }
      const count = [1, 2, 2, 3, 1, 2][style];
      for (let j = 0; j < count; ++j) {
        const y = 0.126 + 0.027 * j;
        const h = style === 4 ? 0.058 : 0.016;
        const r = 0.086 + j * 0.003;
        m.skin(
          [
            [y, r, r],
            [y + h, r + 0.005, r + 0.005],
          ],
          j % 2 ? lining : tape,
          12,
          1,
          false,
        );
      }
    } else if (index === 5 || index === 7) {
      const forearm = [
        [0.135, 0.079, 0.081],
        [0.175, 0.083, 0.086],
        [0.229, 0.088, 0.087],
        [0.26, 0.089, 0.091],
      ];
      const offset = [0.1, -0.49, 0.39, -0.16, 0.22, 0.09][style];
      const edge = [-0.7, -0.573, -0.216, -0.164].map((a) => a + offset);
      m.panel(
        forearm,
        style === 2 ? armor : main,
        edge,
        edge.map((a) => a + 0.69),
        4,
      );
      m.panel(
        forearm,
        tape,
        edge.map((a) => a - 0.17),
        edge.map((a) => a - 0.05),
        2,
      );
    } else if (index === 8 || index === 10) {
      const thigh = [
        [0.112, 0.111, 0.117],
        [0.198, 0.118, 0.127],
        [0.302, 0.128, 0.131],
        [0.397, 0.128, 0.126],
      ];
      const s = index === 8 ? 1 : -1;
      const angle = 1.21 + style * 0.115;
      inset(
        m,
        thigh,
        s,
        [angle - 0.25, angle - 0.1, angle + 0.16, angle + 0.42],
        [angle + 0.02, angle + 0.37, angle + 0.7, angle + 0.72],
        main,
        4,
        1,
      );
      inset(
        m,
        thigh,
        s,
        [angle + 0.09, angle + 0.43, angle + 0.768, angle + 0.77],
        [angle + 0.16, angle + 0.5, angle + 0.86, angle + 0.83],
        tape,
        2,
        1,
      );
    } else {
      m.skin(
        [
          [0.267, 0.088, 0.095, -0.016],
          [0.284, 0.088, 0.095, -0.015],
        ],
        main,
        14,
        1,
        false,
      );
    }
    return m;
  }

  function dressSuit(parts, style, jersey) {
    if (style >= 7) {
      const kind = style - 7;
      parts[2] = garments.torso(kind, jersey);
      for (const i of [4, 5, 6, 7]) parts[i] = garments.arm(i, kind);
      for (const i of [8, 9, 10, 11]) {
        if (kind) parts[i] = garments.leg(i, kind);
        else {
          suitColors(parts[i], i, garments.aurora);
          parts[i] = extend(parts[i], limbTrim(i, 3, garments.aurora));
          tailor(parts[i], i);
        }
      }
      return;
    }
    if (style === 6) {
      parts[2] = sprintSuit(jersey);
      // Match the vest with unarmoured black sleeves and race-striped legs.
      const trim = [p.rubber, p.carbon, p.suit, p.jacket, p.chalk];
      for (const i of [4, 5, 6, 7, 8, 9, 10, 11]) {
        suitColors(parts[i], i, trim);
        parts[i] = extend(parts[i], limbTrim(i, 0, trim));
        tailor(parts[i], i);
      }
      return;
    }
    const cloth = suits[style];
    for (const i of [2, 4, 5, 6, 7, 8, 9, 10, 11]) {
      if (style) suitColors(parts[i], i, cloth);
      parts[i] = extend(parts[i], i === 2 ? vest(style, cloth) : limbTrim(i, style, cloth));
      tailor(parts[i], i);
    }
  }

  function gloves(parts, style, bareArm, custom) {
    const [fabric, plate, trim] =
      custom ??
      (style >= 4
        ? garments.gloves[style - 4]
        : [
            [matte(0x182338), plastic(0x354858), plastic(0xecf3fb)],
            [matte(0xf0f6ff), plastic(0xc5deef), plastic(0x197ac0)],
            [matte(0x1f2731), plastic(0x374151), plastic(0xe69543)],
            [matte(0xd62d19), plastic(0xff6026), plastic(0x37e9e9)],
          ][style]);
    // The hand and cuff ride separate bones. Keep the glove on its own
    // material so changing the handlebar grip colour never recolours the hand.
    const finger = matte(0x101a24);
    dye(parts[1], (k, x, y, z) => {
      if (Math.abs(x) < 0.297 || Math.abs(x) > 0.45 || z > -0.026) return null;
      if (k === swatch.suit || k === swatch.carbon) return fabric;
      if (k === swatch.chalk || k === swatch.enamel) return trim;
      if (k === swatch.graphite) return plate;
      if (k === swatch.rubber) return finger;
      return null;
    });
    if (!style) return;
    const hand = new Mesh();
    for (const s of sides) {
      if (style >= 4) {
        const index = s > 0 ? 5 : 7;
        parts[index] = extend(parts[index], garments.glove(hand, s, style - 4, custom));
        continue;
      }
      const mirror = ([x, y, z]) => [s * x, y, z];
      if (style === 2) {
        for (let j = 0; j < 4; ++j) {
          const x = 0.334 + j * 0.027,
            y = 0.125 - 0.007 * Math.abs(j - 1.5);
          hand.blob([s * x, y, -0.088], [0.014, 0.016, 0.032], plate, 7, 3);
          hand.tube([s * x, y + 0.014, -0.094], [s * x, y + 0.014, -0.083], 0.005, trim, 5);
        }
      } else {
        hand.blob([s * 0.377, 0.125, -0.099], [0.055, 0.016, 0.038], plate, 10, 4);
        for (let j = 0; j < (style === 1 ? 2 : 3); ++j) {
          const z = -0.127 + 0.017 * j;
          hand.pipe(
            [
              [0.344, 0.129, z],
              [0.373, 0.144, z + 0.005],
              [0.411, 0.131, z + 0.013],
            ].map(mirror),
            0.004,
            trim,
            5,
          );
        }
      }
      const cuff = new Mesh();
      const height = [0.05, 0.079, 0.063, 0.071][style];
      if (bareArm) {
        cuff.skin(
          [
            [height, 0.064, 0.064],
            [height + 0.003, 0.04, 0.038],
          ],
          fabric,
          12,
          1,
          false,
        );
      }
      cuff.skin(
        [
          [0.004, 0.059, 0.059],
          [0.014, 0.067, 0.067],
          [height, 0.064, 0.064],
        ],
        fabric,
        12,
        1,
        false,
      );
      cuff.skin(
        [
          [height - 0.018, 0.066, 0.066],
          [height - 0.006, 0.066, 0.066],
        ],
        trim,
        12,
        1,
        false,
      );
      cuff.panel(
        [
          [0.01, 0.07, 0.07],
          [height - 0.02, 0.071, 0.071],
        ],
        plate,
        -0.69,
        0.55,
        6,
      );
      parts[s > 0 ? 5 : 7] = extend(parts[s > 0 ? 5 : 7], cuff);
    }
    parts[1] = extend(parts[1], hand);
  }

  const helmetPaint = [
    null,
    [plastic(0x18202d), plastic(0xfde56c)],
    [plastic(0xd2ddeb), plastic(0x1066ac)],
    [plastic(0x303f51), plastic(0x2cd9e9)],
    [plastic(0xfcfcf8), plastic(0x213a5d)],
  ];

  function helmetTrim(m, style) {
    const [base, accent] = helmetPaint[style];
    for (const s of sides) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      const outward = [s, 0, 0];
      if (style === 1) {
        // Motocross peak with a hollow underside and a reinforced chin bar.
        const patch = [
          [
            [0.001, 0.236, 0.127],
            [0.086, 0.212, 0.118],
            [0.142, 0.157, 0.052],
          ],
          [
            [0.001, 0.253, 0.194],
            [0.083, 0.235, 0.174],
            [0.139, 0.189, 0.124],
          ],
          [
            [0.001, 0.245, 0.274],
            [0.079, 0.238, 0.253],
            [0.118, 0.218, 0.193],
          ],
        ].map((row) => row.map(mirror));
        m.grid(patch, p.team, up);
        const underside = patch.map((row) => row.map(([x, y, z]) => [x, y - 0.012, z]));
        m.grid(underside, p.carbon, [0, -1, 0]);
        m.grid([underside[2], patch[2]], accent, fore);
        m.grid([underside.map((row) => row[2]), patch.map((row) => row[2])], base, outward);
        m.pipe(
          patch.map((row) => row[1]),
          0.004,
          p.trim,
          5,
        );
        m.grid(
          [
            [
              [0, -0.013, 0.219],
              [0.079, 0.012, 0.191],
              [0.123, 0.047, 0.118],
            ],
            [
              [0, 0.008, 0.248],
              [0.077, 0.025, 0.209],
              [0.128, 0.074, 0.102],
            ],
            [
              [0, 0.056, 0.235],
              [0.076, 0.054, 0.191],
              [0.125, 0.081, 0.099],
            ],
          ].map((row) => row.map(mirror)),
          base,
          fore,
        );
        for (let j = 0; j < 3; ++j) {
          const y = 0.016 + j * 0.011;
          m.tube(
            mirror([0.004, y, 0.249 - 0.003 * j]),
            mirror([0.063, y + 0.005, 0.221 - 0.004 * j]),
            0.0036,
            accent,
            5,
          );
        }
        m.extrude(
          [
            [0.068, 0.238, -0.106],
            [0.102, 0.202, -0.113],
            [0.097, 0.205, -0.151],
            [0.055, 0.258, -0.123],
          ].map(mirror),
          [0, 0.01, 0],
          accent,
          p.trim,
        );
      } else if (style === 2) {
        // A broad, tapered, vented tail shell reduces the head's wake.
        const wing = [
          [
            [0, 0.273, -0.088],
            [0.071, 0.258, -0.103],
            [0.126, 0.21, -0.073],
          ],
          [
            [0, 0.248, -0.163],
            [0.088, 0.231, -0.158],
            [0.121, 0.201, -0.119],
          ],
          [
            [0, 0.185, -0.239],
            [0.069, 0.18, -0.211],
            [0.111, 0.176, -0.138],
          ],
        ].map((row) => row.map(mirror));
        m.grid(wing, base, [0, 1, -1]);
        const bottom = wing[2].map(([x, y, z]) => [x, y - 0.022, z + 0.006]);
        m.grid([wing[2], bottom], accent, aft);
        m.grid(
          [
            bottom,
            [
              [0, 0.156, -0.155],
              [0.064, 0.155, -0.138],
              [0.109, 0.166, -0.105],
            ].map(mirror),
          ],
          p.carbon,
          [0, -1, 0],
        );
        m.pipe(
          wing.map((row) => row[1]),
          0.005,
          p.team,
          5,
        );
        m.face(
          [
            [0.131, 0.176, -0.04],
            [0.151, 0.12, -0.023],
            [0.14, 0.11, -0.077],
            [0.084, 0.167, -0.175],
            [0.116, 0.19, -0.126],
          ].map(mirror),
          accent,
          outward,
        );
      } else if (style === 3) {
        // Side communications unit and rear signal strip.
        m.tube(
          mirror([0.121, 0.109, -0.032]),
          mirror([0.169, 0.109, -0.032]),
          0.061,
          p.rubber,
          14,
          0.054,
        );
        m.tube(
          mirror([0.167, 0.109, -0.032]),
          mirror([0.177, 0.109, -0.032]),
          0.047,
          accent,
          12,
          0.044,
        );
        m.tube(mirror([0.177, 0.109, -0.032]), mirror([0.184, 0.109, -0.032]), 0.037, base, 12, 0.031);
        m.tube(mirror([0.181, 0.109, -0.032]), mirror([0.186, 0.109, -0.032]), 0.019, p.metal, 6);
        for (let j = 0; j < 3; ++j) {
          const a = 0.018 + j * 0.025;
          m.tube(
            mirror([a, 0.217, -0.159]),
            mirror([a + 0.017, 0.22, -0.157 + a * 0.214]),
            0.006,
            p.blue,
            6,
          );
        }
      } else {
        // Rigid cold-water jaw shell and padded side skirts. The gap at the
        // centre back is retained for the braid emerging below the trim.
        const cheek = [
          [-0.023, 0.106, 0.143, 0.041],
          [-0.009, 0.131, 0.17, 0.037],
          [0.024, 0.15, 0.187, 0.028],
          [0.055, 0.157, 0.187, 0.021],
          [0.079, 0.156, 0.178, 0.016],
        ];
        const detail = [1.011, 1.168, 1.326, 1.47, 1.654];
        const stripe = [1.339, 1.426, 1.625, 1.82, 1.935];
        inset(m, cheek, s, [0.125, 0.244, 0.359, 0.488, 0.729], detail, base, 8, 1);
        inset(m, cheek, s, [0, 0, 0, 0, 0], [0.125, 0.244, 0.359, 0.488, 0.729], p.hull, 5, 1);
        for (let j = 0; j < 3; ++j) {
          const x = 0.019 + 0.006 * j,
            y = 0.018 + 0.012 * j;
          m.tube(mirror([0.004, y, 0.219]), mirror([x, y, 0.216]), 0.003, p.graphite, 5);
        }
        inset(m, cheek, s, detail, stripe, accent, 3, 1);
        inset(m, cheek, s, stripe, [2.184, 2.4, 2.632, 2.76, 2.611], base, 6, 1);
        m.pipe(
          [
            [0.118, 0.044, -0.082],
            [0.091, 0.058, -0.126],
            [0.05, 0.076, -0.155],
          ].map(mirror),
          0.011,
          p.trim,
        );
      }
    }
    if (style === 3) {
      // Integrated crown camera. The glass tint belongs to the rider's
      // shield only, so the camera objective uses dark enamel.
      m.skin(
        [
          [0.284, 0.046, 0.054, 0.023],
          [0.306, 0.041, 0.046, 0.029],
        ],
        p.rubber,
        10,
        0.5,
      );
      m.skin(
        [
          [0.302, 0.038, 0.038, 0.03],
          [0.345, 0.036, 0.035, 0.03],
          [0.351, 0.031, 0.029, 0.03],
        ],
        base,
        10,
        0.34,
      );
      m.tube([0, 0.327, 0.055], [0, 0.327, 0.073], 0.019, p.metal, 10);
      m.tube([0, 0.327, 0.073], [0, 0.327, 0.078], 0.014, p.hull, 10);
      m.tube([0.021, 0.329, -0.005], [0.021, 0.329, -0.01], 0.005, p.red, 6);
    }
    if (style === 4) {
      const crown = [
        [0.206, 0.153, 0.17, -0.004],
        [0.241, 0.144, 0.16, -0.003],
        [0.273, 0.119, 0.132, -0.004],
        [0.297, 0.083, 0.093, -0.007],
        [0.309, 0.031, 0.044, -0.009],
      ];
      for (const s of sides) {
        const front = [0.561, 0.55, 0.473, 0.42, 0.338],
          side = [0.764, 0.788, 0.739, 0.76, 0.799];
        const rear = [2.91, 2.805, 2.714, 2.573, 2.233];
        inset(
          m,
          crown,
          s,
          front.map(() => 0),
          front,
          base,
          5,
          1,
        );
        inset(m, crown, s, front, side, accent, 4, 1);
        inset(m, crown, s, side, rear, base, 12, 1);
        inset(
          m,
          crown,
          s,
          rear,
          rear.map(() => pi),
          p.team,
          7,
          1,
        );
      }
      m.skin(
        [
          [0.306, 0.043, 0.058, -0.009],
          [0.312, 0.022, 0.036, -0.009],
        ],
        accent,
        16,
      );
    }
  }

  // Follow the curved cheeks when laying out the lids and brows. A shallow
  // cornea gives the iris a slight bulge even on the three-quarter camera.
  function eyes(m, s) {
    const point = (x, y, d = 0) => {
      const arc = Math.max(0, 1 - (x / 0.108) ** 2) ** 0.36;
      const cheek = 0.006 * Math.exp(-((y - 0.094) ** 2) / 0.00076 - (x - 0.051) ** 2 / 0.00051);
      const cornea = 0.0038 * Math.max(0, 1 - ((x - 0.044) / 0.025) ** 2);
      const base = y > 0.132 ? 0.019 + cheek + 0.39 * Math.abs(y - 0.123) : 0.024 + 0.22 * (0.12 - y);
      return [s * x, y, base + 0.114 * arc + cornea + d];
    };
    const eye = [],
      upper = [],
      lower = [],
      brow = [];
    function lids(u) {
      const arch = Math.sin(Math.PI * u);
      const y = 0.118 + 0.003 * u;
      return [y - 0.0051 * arch - 0.0003, y + 0.0074 * arch + 0.0003];
    }
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = 0.024 + 0.041 * u;
      const [low, top] = lids(u);
      eye.push([point(x, low, 0.0014), point(x, top, 0.0014)]);
      upper.push([point(x, top, 0.0024), point(x, top + 0.0019 + 0.0012 * u, 0.0024)]);
      lower.push([point(x, low - 0.0013, 0.0013), point(x, low, 0.0019)]);
      const bx = 0.017 + 0.061 * u;
      const by = 0.136 + 0.008 * Math.sin(u * 2.7) + 0.0001 * u;
      brow.push([point(bx, by, 0.002), point(bx, by + 0.0054 * (1 - u) + 0.0008, 0.002)]);
    }
    m.grid(eye, matte(0xdac6b9), fore);
    m.grid(upper, matte(0x301b1a), fore);
    m.grid(lower, matte(0x9d5645), fore);
    m.grid(brow, matte(0x58291b), fore);
    function disk(x, y, r, d, paint) {
      const contour = Array.from({ length: 13 }, (_, i) => {
        const u = (i / 6 - 1) * 0.997,
          px = x + u * r,
          h = r * Math.sqrt(1 - u * u);
        const [low, high] = lids((px - 0.024) / 0.041);
        return [point(px, Math.max(y - h, low), d), point(px, Math.min(y + h, high), d)];
      });
      m.grid(contour, paint, fore);
    }
    disk(0.044, 0.121, 0.0097, 0.0053, matte(0x39211b));
    disk(0.044, 0.1207, 0.0084, 0.0061, matte(0x815134));
    disk(0.044, 0.121, 0.0049, 0.0069, matte(0x1b1716));
    disk(0.044 - 0.002 * s, 0.123, 0.00145, 0.0079, p.enamel);
  }

  // Open patrol helmet. Cross sections describe the adult rider's jaw,
  // cheekbones and forehead. A narrower central profile forms the nose.
  function faceAndHair(m) {
    const skin = matte(0xe09b78),
      lip = matte(0xa34b41);
    const hair = color(0xa33f1a),
      copper = color(0xd76931),
      root = color(0x702717);
    const face = [
      [-0.011, 0.029, -0.006, 0.117, 0],
      [0.001, 0.045, -0.023, 0.138, 0],
      [0.014, 0.061, -0.046, 0.147, 0],
      [0.026, 0.069, -0.056, 0.144, 0],
      [0.041, 0.079, -0.071, 0.145, 0],
      [0.055, 0.087, -0.078, 0.146, 0.001],
      [0.067, 0.093, -0.082, 0.14, 0.005],
      [0.073, 0.096, -0.085, 0.137, 0.019],
      [0.08, 0.098, -0.087, 0.136, 0.029],
      [0.087, 0.1, -0.091, 0.135, 0.029],
      [0.104, 0.106, -0.093, 0.138, 0.019],
      [0.123, 0.108, -0.095, 0.132, 0.014],
      [0.145, 0.108, -0.097, 0.137, 0.004],
      [0.168, 0.108, -0.092, 0.14, 0],
      [0.193, 0.104, -0.072, 0.128, 0],
      [0.228, 0.079, -0.048, 0.101, 0],
    ];
    // Concentrate the tessellation around the nose and lips. The rear of
    // the head is hidden under padding and only needs a few sections.
    const angles = [
      0,
      0.054,
      0.107,
      0.158,
      0.2,
      0.26,
      0.33,
      0.41,
      0.51,
      0.63,
      0.77,
      0.94,
      1.126,
      1.314,
      1.504,
      1.76,
      2.041,
      2.316,
      2.6,
      2.88,
      pi,
    ];
    angles.push(
      ...angles
        .slice(1, -1)
        .reverse()
        .map((a) => -a),
    );
    const rows = face.map(([y, w, back, front, nose]) => {
      const mid = (front + back) / 2;
      return angles.map((a) => {
        const x = w * Math.sin(a),
          u = Math.cos(a);
        const cheek =
          0.006 * Math.exp(-((y - 0.094) ** 2) / 0.00076 - (Math.abs(x) - 0.051) ** 2 / 0.00051);
        const shape = Math.sign(u) * Math.abs(u) ** 0.72;
        const bridge = nose * Math.exp(-((x / 0.013) ** 2));
        const wing =
          0.012 * Math.exp(-((y - 0.077) ** 2) / 0.000046 - (Math.abs(x) - 0.015) ** 2 / 0.000057);
        return [x, y, mid + shape * (front - mid) + (u > 0 ? bridge + wing + cheek : 0)];
      });
    });
    m.grid(rows, skin, null, true);
    m.face(rows[0], skin, [0, -1, 0]);
    m.face(rows.at(-1), hair, up);
    for (const s of sides) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      {
        eyes(m, s);
        // Curved lip seam and the lower lip sit on the same jaw profile.
        const contour = [
          [
            [0, 0.054, 0.147],
            [0.008, 0.056, 0.147],
            [0.018, 0.052, 0.145],
            [0.03, 0.052, 0.14],
          ],
          [
            [0, 0.048, 0.151],
            [0.008, 0.048, 0.15],
            [0.018, 0.049, 0.146],
            [0.03, 0.052, 0.14],
          ],
          [
            [0, 0.045, 0.15],
            [0.008, 0.045, 0.149],
            [0.018, 0.046, 0.145],
            [0.03, 0.052, 0.14],
          ],
          [
            [0, 0.039, 0.146],
            [0.008, 0.04, 0.146],
            [0.018, 0.044, 0.144],
            [0.03, 0.052, 0.14],
          ],
        ].map((row) => row.map(mirror));
        // Shared endpoints would leave a collapsed grid cell at each corner.
        for (let j = 0; j < 3; ++j) {
          const shade = j === 0 ? lip : j === 1 ? matte(0x6d332a) : matte(0xc96058);
          m.grid([contour[j].slice(0, 3), contour[j + 1].slice(0, 3)], shade, fore);
          m.face([contour[j][2], contour[j + 1][2], contour[j][3]], shade, fore);
        }
        m.face(
          [
            [0.007, 0.071, 0.15],
            [0.012, 0.072, 0.149],
            [0.016, 0.075, 0.15],
            [0.014, 0.076, 0.154],
            [0.009, 0.073, 0.154],
          ].map(mirror),
          matte(0x7d422f),
          [0, -1, 0.3],
        );
      }
      m.blob(mirror([0.101, 0.086, 0.005]), [0.017, 0.034, 0.022], skin, 8, 5);
      // Copper side locks lead under the soft liner into the plait attachment.
      for (let j = 0; j < 3; ++j) {
        const z = 0.012 * j;
        m.pipe(
          [
            [0.087, 0.183, 0.074 - z],
            [0.104, 0.137, 0.059 - z],
            [0.11, 0.097, 0.043 - z],
            [0.1, 0.058, 0.032 - z],
          ].map(mirror),
          0.004,
          j === 1 ? copper : hair,
          5,
        );
      }
      m.pipe(
        [
          [0.111, 0.14, -0.024],
          [0.111, 0.092, -0.041],
          [0.086, 0.047, -0.071],
          [0.058, 0.036, -0.095],
          [0.027, 0.023, -0.113],
        ].map(mirror),
        0.018,
        hair,
        8,
      );
      m.pipe(
        [
          [0.122, 0.117, -0.027],
          [0.115, 0.079, -0.046],
          [0.088, 0.047, -0.085],
          [0.04, 0.028, -0.118],
        ].map(mirror),
        0.005,
        copper,
        6,
      );
      // Fitted jaw strap with a low-profile clasp under the ear.
      m.grid(
        [
          [
            [0.119, 0.153, 0.022],
            [0.112, 0.144, 0.059],
          ],
          [
            [0.115, 0.088, 0.028],
            [0.11, 0.083, 0.05],
          ],
          [
            [0.099, 0.035, 0.037],
            [0.095, 0.035, 0.063],
          ],
          [
            [0.066, 0.001, 0.063],
            [0.073, 0.008, 0.088],
          ],
          [
            [0.047, -0.01, 0.077],
            [0.045, -0.01, 0.106],
          ],
          [
            [0, -0.015, 0.082],
            [0, -0.015, 0.112],
          ],
        ].map((row) => row.map(mirror)),
        p.rubber,
        [s, -0.5, 0.4],
      );
      m.tube(mirror([0.095, 0.059, 0.044]), mirror([0.112, 0.059, 0.044]), 0.016, p.trim, 8);
      m.tube(mirror([0.113, 0.059, 0.044]), mirror([0.115, 0.059, 0.044]), 0.007, p.metal, 6);
    }
    m.blob([0, 0.055, -0.079], [0.089, 0.061, 0.055], root, 14, 6);
    m.blob([0, 0.025, -0.111], [0.052, 0.032, 0.032], hair, 12, 5);
  }

  function patrol(m, complexion) {
    if (complexion) complexion(m);
    else faceAndHair(m);
    const dome = [
      [0.177, 0.128, 0.145, 0.004],
      [0.198, 0.138, 0.153, 0.001],
      [0.226, 0.132, 0.143, -0.006],
      [0.256, 0.116, 0.127, -0.007],
      [0.28, 0.083, 0.096, -0.007],
      [0.294, 0.046, 0.062, -0.009],
      [0.297, 0.019, 0.032, -0.01],
    ];
    m.skin(dome, p.team, 24);
    const rear = [
      [0.026, 0.089, 0.129, -0.006],
      [0.057, 0.115, 0.149, -0.005],
      [0.119, 0.137, 0.16, -0.005],
      [0.169, 0.142, 0.159, -0.005],
      [0.201, 0.139, 0.157, -0.006],
    ];
    m.skin(
      [
        [0.169, 0.125, 0.146, 0.004],
        [0.179, 0.136, 0.155, 0.004],
        [0.19, 0.139, 0.156, 0.002],
      ],
      p.rubber,
      24,
    );
    for (const s of sides) {
      const mirror = ([x, y, z]) => [s * x, y, z];
      const start = [2.62, 2.327, 1.404, 1.278, 1.156],
        end = [2.91, 2.906, 2.456, 2.072, 2.262];
      inset(m, rear, s, [2.49, 2.221, 1.313, 1.145, 0.953], start, p.hull, 2, 1);
      inset(m, rear, s, start, end, p.team, 9, 1);
      inset(
        m,
        rear,
        s,
        end,
        end.map(() => pi),
        p.hull,
        8,
        1,
      );
      const vent = [
        [
          [0.042, 0.203, 0.151],
          [0.081, 0.206, 0.132],
        ],
        [
          [0.046, 0.226, 0.143],
          [0.083, 0.222, 0.12],
        ],
        [
          [0.046, 0.254, 0.117],
          [0.073, 0.251, 0.099],
        ],
        [
          [0.045, 0.263, 0.106],
          [0.058, 0.26, 0.1],
        ],
      ];
      m.grid(
        vent.map((row) => row.map(mirror)),
        p.inset,
        [0, 0.4, 1],
      );
      m.pipe(
        vent.map((pair) => mirror(pair[1])),
        0.003,
        p.trim,
        5,
      );
      m.tube(mirror([0.13, 0.164, 0.021]), mirror([0.144, 0.164, 0.021]), 0.017, p.trim, 8);
      m.tube(mirror([0.144, 0.164, 0.021]), mirror([0.147, 0.164, 0.021]), 0.008, p.metal, 6);
    }
  }

  const shades = [0x1177b6, 0xc0d3dd, 0xff9900, 0x182638, 0xb35aff, 0x04ffad];
  // The lens edge, gasket, brow and temple strap are different assemblies.
  // Keep the entire optic material 8 so the garage tint can change live.
  function shield(m, style, open) {
    const frame = [p.rubber, p.enamel, p.trim, p.rubber, p.carbon, p.trim][style];
    const tape = [p.graphite, p.metal, plastic(0xe69523), p.bright, p.team, plastic(0x16b993)][style];
    const optic = color(shades[style], 8);
    const half = style === 4 ? 5 : 12;
    const steps = style === 4 ? 4 : 7;
    const low = [0.061, 0.044, 0.069, 0.061, 0.077, 0.068][style];
    const high = [0.2, 0.219, 0.197, 0.208, 0.204, 0.186][style];
    const span = [1.32, 1.443, 1.29, 1.351, 1.277, 1.469][style];
    const noseCut = [0.033, 0.016, 0.047, 0.041, 0.026, 0.008][style];
    function point(u, v, depth) {
      const edge = Math.abs(u);
      const notch = noseCut * Math.max(0, 1 - edge * 3.9);
      const lower = low + notch + edge * edge * (style === 4 ? 0.057 : 0.022);
      const upper = high - edge * edge * (style === 5 ? 0.008 : 0.023);
      const a = u * (span - Math.abs(v - 0.5) * 0.181);
      const bow = Math.sin(v * pi) * 0.006;
      let y = lower + (upper - lower) * v;
      let x = Math.sin(a) * (0.169 + depth + bow);
      let z = Math.cos(a) * (0.213 + depth + bow) + 0.004 - v * 0.009;
      if (open) {
        y = 0.065 + 0.52 * y;
        x *= 0.769;
        z = z * 0.717 + 0.012;
      }
      return [x, y, z];
    }
    function lens(start, end) {
      const rows = Array.from({ length: steps + 1 }, (_, i) =>
        Array.from({ length: half * 2 + 1 }, (_, j) => {
          const u = start + ((end - start) * j) / (half * 2);
          return point(u, 0.086 + (0.828 * i) / steps, 0.009);
        }),
      );
      m.grid(rows, optic, fore);
    }
    const gasket = Array.from({ length: steps + 1 }, (_, i) =>
      Array.from({ length: half * 2 + 1 }, (_, j) => point(j / half - 1, i / steps, 0.001)),
    );
    if (open && style < 2) {
      // These two shields are translucent. The rubber runs around the lens,
      // leaving a genuine opening through to the face underneath.
      for (const side of [0, 1]) {
        const rim = Array.from({ length: half * 2 + 1 }, (_, i) => {
          const u = i / half - 1;
          return [point(u, side, 0.001), point(u * 0.94, side ? 0.904 : 0.096, 0.009)];
        });
        m.grid(rim, frame, fore);
        const edge = Array.from({ length: steps + 1 }, (_, i) => {
          const v = i / steps,
            u = side ? 1 : -1;
          return [point(u, v, 0.001), point(u * 0.94, v * 0.808 + 0.096, 0.009)];
        });
        m.grid(edge, frame, fore);
      }
    } else m.grid(gasket, frame, fore);
    if (style === 3) {
      lens(-0.925, -0.046);
      lens(0.046, 0.925);
    } else lens(-0.947, 0.947);

    for (const row of [gasket[0], gasket.at(-1)]) {
      const edge = row.map(([x, y, z]) => [x * 0.91, y, z - 0.021]);
      m.grid([row, edge], frame, [0, row === gasket[0] ? -1 : 1, 0.15]);
    }
    for (const s of sides) {
      const mount = point(s, 0.5, 0);
      m.tube(
        mount,
        [s * (open ? 0.13 : 0.175), open ? 0.142 : 0.134, 0.031],
        open ? 0.013 : 0.021,
        frame,
        8,
      );
      const y = open ? 0.141 : 0.129;
      const x = open ? 0.149 : 0.165;
      const z = open ? 0.174 : 0.19;
      const size = [0.017, 0.012, 0.027, 0.02, 0.014, 0.024][style];
      const rise = [0.006, 0.034, -0.012, 0.016, -0.016, 0.031][style];
      const ribbon = [];
      for (let j = 0; j <= 14; ++j) {
        const t = j / 14,
          a = s * (1.427 + t * (pi - 1.427));
        const h = y + rise * t;
        ribbon.push([
          [x * Math.sin(a), h - size, z * Math.cos(a)],
          [x * Math.sin(a), h + size, z * Math.cos(a)],
        ]);
      }
      if (s < 0) ribbon.reverse();
      m.grid(ribbon, frame, [s, 0, -1]);
      const trim = ribbon.map(([a, b]) =>
        [a, b].map(([x, y, z], i) => [1.009 * x, y + size * (i ? -0.23 : 1.53), 1.009 * z]),
      );
      m.grid(trim, tape, [s, 0, -1]);
      if (style === 2 || style === 5) {
        m.tube([s * (x - 0.008), y, -0.017], [s * (x + 0.009), y, -0.017], 0.023, frame, 8);
        m.tube([s * (x + 0.008), y, -0.017], [s * (x + 0.012), y, -0.017], 0.013, tape, 8);
      }
    }
  }

  function dressHelmet(stock, style, visor) {
    if (!style && !visor) return stock;
    const m = new Mesh();
    if (style === 5) {
      patrol(m);
      shield(m, visor, true);
      return m.finish();
    }
    dye(stock, (k, x, y, z, material) => {
      if (material === 8 && visor) return p.rubber;
      if (!style) return null;
      const [base, accent] = helmetPaint[style];
      if (k === swatch.enamel) return accent;
      if (k === swatch.hull) return base;
      return null;
    });
    if (style) helmetTrim(m, style);
    if (visor) shield(m, visor, false);
    return extend(stock, m);
  }

  race.craftTools.patrol = patrol;
  race.craftTools.suitFabrics = [
    ...suits,
    [p.jacket, p.carbon, p.rubber, p.chalk, p.chalk],
    ...(garments?.looks || []),
  ];
  race.craftTools.extend = extend;
  race.craftTools.claspGloves = gloves;

  race.dress = function dress(parts, gear = {}, jersey = 1, separateHead = false) {
    if (!Array.isArray(parts) || parts.length !== 12) return parts;
    const suit = pick(gear?.suit, garments ? 10 : sprintSuit ? 7 : 6);
    dressSuit(parts, suit, jersey);
    gloves(parts, pick(gear?.gloves, garments ? 10 : 4), suit >= 7);
    if (!separateHead) parts[3] = dressHelmet(parts[3], pick(gear?.helmet, 6), pick(gear?.visor, 6));
    return parts;
  };
})();
