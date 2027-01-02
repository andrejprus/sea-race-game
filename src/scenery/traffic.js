(() => {
  "use strict";

  const game = globalThis.SeaRace;
  const kit = game.sceneryKit;
  const { TAU, M, stream, mix } = kit;
  const { sin, cos, hypot, PI } = Math;
  const sides = [-1, 1];
  const white = 0xfffcf2,
    pearl = 0xdce9ea,
    navy = 0x10283e,
    steel = 0x8097a8;
  const rubber = 0x12202c,
    glass = 0x165578,
    teak = 0xb57844;
  const gold = 0xe9a947,
    warm = 0xffd69a,
    ice = 0xbdeeff,
    orange = 0xff5616;
  const routes = [0x037887, 0x195ac5, 0xd63131, 0x124567, 0x643bb2, 0x0d9063];
  const rod = (m, a, b, r, c, mat = M.metal) => m.rod(a, b, r, r, c, mat, 5);

  // The frames face +Z. Counter-clockwise XZ sections give outward sides.
  function corners(w, rear, front, cut, y, color) {
    return [
      [-w + cut, rear],
      [w - cut, rear],
      [w, rear + cut],
      [w, front - cut],
      [w - cut, front],
      [-w + cut, front],
      [-w, front - cut],
      [-w, rear + cut],
    ].map(([x, z]) => [x, y, z, color]);
  }

  function cabin(m, y, rise, w, rear, front, cut, color, mat = M.paint, rake = 0, inset = 0) {
    const bottom = corners(w, rear, front, cut, y, color);
    const top = corners(w - inset, rear + rake * 0.34, front - rake, cut, y + rise, color);
    m.skin([bottom, top], mat, false);
    m.cap(top, [0, y + rise, (rear + front) / 2, color], mat);
    if (rake || inset) m.cap(bottom, [0, y, (rear + front) / 2, color], mat, true);
    return top;
  }

  function sidePanel(m, s, x, y, z, h, d, color, mat) {
    const a = z - s * d * 0.5,
      b = z + s * d * 0.5;
    m.quad([s * x, y, a], [s * x, y + h, a], [s * x, y + h, b], [s * x, y, b], color, mat);
  }

  function ensign(m, h, color) {
    rod(m, [0, 0, 0], [0, h, 0], 0.041, steel);
    for (let i = 0; i < 3; i++) {
      const y = h - 0.06 - i * 0.236;
      m.quad(
        [0, y, 0],
        [0.15, y - 0.1, -0.97],
        [0.12, y - 0.336, -1.02],
        [0, y - 0.236, 0],
        [color, white, orange][i],
        M.flag,
      );
    }
  }

  function antenna(m, height) {
    m.rod([0, 0, 0], [0, height, -0.43], 0.105, 0.056, pearl, M.metal, 7, true);
    for (const [k, d] of [
      [0.42, 1.81],
      [0.77, 1.16],
    ]) {
      const y = k * height,
        z = -k * 0.43;
      m.box(0, y, z, d, 0.095, 0.102, white, M.paint);
      for (const s of sides) {
        rod(m, [s * d * 0.41, y, z], [s * d * 0.41, y + 0.47, z], 0.027, navy);
        m.box(s * d * 0.43, y + 0.106, z, 0.115, 0.098, 0.12, s < 0 ? 0x37ed91 : 0xff2610, M.light);
      }
    }
    m.box(0, height, -0.43, 0.148, 0.165, 0.148, warm, M.light);
  }

  function radome(m, r) {
    m.turn(
      [
        [0, r * 0.47, steel],
        [r * 0.4, r * 0.48, white],
        [r * 0.55, r * 0.85, pearl],
        [r * 0.99, r, white],
        [r * 1.41, 0.84 * r, white],
        [r * 1.78, r * 0.48, white],
        [r * 1.92, r * 0.16, white],
      ],
      9,
      M.paint,
    );
  }

  // Hull sections are generated independently from the deckhouses. The
  // broad transom and the narrowing forefoot meet at a flared, raised stem.
  function hull(m, length, beam, deck, paint, stripe, fast = false, lines) {
    const outline = [
      [-1, lines?.stern ?? 0.79],
      [-0.96, 0.955],
      [-0.81, 1],
      [-0.42, 1],
      [0.28, 1],
      [0.49, 0.946],
      [0.66, lines?.shoulder ?? 0.787],
      [0.81, lines?.bow ?? 0.562],
      [0.916, lines?.stem ?? 0.323],
      [1, 0.037],
    ];
    const shape = [
      ...outline.map(([z, w]) => [w, z]),
      ...outline
        .slice()
        .reverse()
        .map(([z, w]) => [-w, z]),
    ];
    const heights = [
      [-0.63, 0.65, 0.82, 0x81342b],
      [0.022, 0.864, 0.926, navy],
      [0.13, 0.919, 0.947, stripe],
      [0.17, 0.933, 0.957, paint],
      [0.69, 0.99, 0.986, paint],
      [0.72, 0.995, 0.99, stripe],
      [0.83, 1, 0.997, white],
      [0.945, 1, 1, navy],
      [1, 0.998, 1, white],
    ];
    const edges = heights.map(([e, scale, stretch, col]) =>
      shape.map(([w, z]) => {
        const flare = lines?.flare ?? (fast ? 0.19 : 0.315);
        const rise = flare * Math.max(0, z - 0.28) ** 2 + 0.043 * z * z
          + (lines?.poop ?? 0) * Math.max(0, -z - 0.64) ** 2;
        return [
          beam * 0.5 * w * scale,
          deck * (e + rise * Math.max(e, 0)),
          length * 0.5 * z * stretch,
          col,
        ];
      }),
    );
    for (let i = 1; i < edges.length; i++) {
      m.skin([edges[i - 1], edges[i]], M.paint, false);
    }
    if (!fast) {
      // Two stripes grow together and rise along the flaring bow. Sample
      // the actual shell on each side so they meet neatly at the stem.
      for (const s of sides) {
        const curve = (i, k) => {
          const j = s > 0 ? i : shape.length - 1 - i;
          const a = edges[3][j],
            b = edges[4][j];
          return [
            a[0] + (b[0] - a[0]) * k + s * 0.036,
            a[1] + (b[1] - a[1]) * k,
            a[2] + (b[2] - a[2]) * k + 0.054,
          ];
        };
        const points = [0.193, 0.202, 0.274, 0.51, 0.737, 0.816];
        const widths = [0.029, 0.108, 0.223, 0.181, 0.143, 0.047];
        for (const [lo, hi, c] of [
          [-0.4, -0.15, gold],
          [0, 0.69, stripe],
          [0.69, 1, white],
        ]) {
          for (let j = 0; j < 5; j++) {
            const mark = (n, v) => curve(n + 4, points[n] + v * widths[n]);
            if (s === 1) m.quad(mark(j, lo), mark(j, hi), mark(j + 1, hi), mark(j + 1, lo), c, M.paint);
            else m.quad(mark(j, hi), mark(j, lo), mark(j + 1, lo), mark(j + 1, hi), c, M.paint);
          }
        }
      }
    }
    // Racers see the hull broadside. Add a rubbing strip under the rail,
    // a line of scuppers and paired navigation lights.
    for (const sign of sides) {
      const shell = m.at(0,0,0,sign*Math.PI/2);
      const w = beam*.499;
      const n = Math.ceil(length/3);
      for (let j=0; j<n; j++) {
        const x = (j/(n-1)-.5)*length*.41 + sign*length*.04;
        const port = shell.at(x,.64*deck,w);
        port.quad([-.16,-.058,0],[.16,-.058,0],[.16,.058,0],[-.16,.058,0],rubber,M.fabric);
      }
      shell.box(sign*.043*length,.89*deck,w,.618*length,.041,.046,steel,M.metal);
      m.box(sign*beam*.48,deck+.099,.124*length,.15,.186,.39,sign>0?0xff4319:0x25eb98,M.light);
    }
    const deckEdge = edges.at(-1);
    m.cap(
      deckEdge.map(([x, y, z]) => [x, y, z, teak]),
      [0, deck, 0, teak],
      M.wood,
    );
    return deckEdge;
  }

  // Follow the sheer line instead of drawing a flat fence through the bow.
  function rails(m, edge, height, radius, skip = () => false) {
    for (let i = 0; i < edge.length; i++) {
      const a = edge[i],
        b = edge[(i + 1) % edge.length];
      if (skip(a, b)) continue;
      const top = (p) => [p[0], p[1] + height, p[2]];
      rod(m, a, top(a), radius, steel);
      rod(m, top(a), top(b), radius, white);
    }
  }

  function lifeboat(m) {
    const edge = [
      [-0.25, -1.91],
      [0.25, -1.91],
      [0.48, -1.35],
      [0.48, 1.13],
      [0.27, 1.78],
      [0, 2.01],
      [-0.27, 1.78],
      [-0.48, 1.13],
      [-0.48, -1.35],
    ];
    const rings = [
      [-0.51, 0.53, 0xb03d14],
      [-0.13, 1, orange],
      [0.02, 1, 0xff8421],
      [0.28, 0.8, orange],
      [0.35, 0.58, pearl],
    ].map(([h, k, col]) => edge.map(([x, z]) => [x * k, h, z * (0.46 + 0.54 * k), col]));
    m.skin(rings, M.paint, false);
    m.cap(rings.at(-1), [0, 0.35, 0, white], M.paint);
    m.box(0, 0.204, 0.28, 1, 0.237, 1.83, navy, M.glass);
    m.box(0, 0.355, 0.27, 1.026, 0.117, 2.016, orange, M.paint);
    for (const z of [-1.52, 1.42]) {
      rod(m, [0, -0.17, z], [0, 0.91, z], 0.056, white);
      rod(m, [0, 0.86, z], [-0.97, 1.02, z], 0.085, pearl);
    }
  }

  const balconies = [
    [-21.96, 16.137, 4.013], [-19.728, 15.674, 4.166],
    [-17.628, 14.313, 4.116], [-15.473, 13.114, 3.922],
  ];
  const cabinCount = (rear, bow) => Math.floor((bow - rear - 2.41) / 1.52);

  function gallery(m, level, rear, bow, width, shade, random) {
    const y = 3.68 + level * 2.08;
    const overhang = level === 0 ? 0.37 : 0.52;
    const floor = width + overhang;
    // Slabs, dark recessed balcony doors, bright jambs and glass parapets.
    cabin(m, y, 0.23, floor, rear - 0.53, bow + 0.49, 0.96, white);
    cabin(m, y + 0.22, 1.9, width, rear, bow, 0.93, pearl);
    for (const s of sides) {
      const rows = cabinCount(rear, bow);
      const pitch = (bow - rear - 2.41) / rows;
      const span = rows * pitch;
      const center = (rear + bow) / 2;
      sidePanel(m, s, width + 0.014, y + 0.37, center, 1.49, span + 0.16, navy, M.glass);
      for (let j = 0; j < rows; j++) {
        const z = rear + 1.205 + (j + 0.5) * pitch;
        const light = random() < 0.17;
        sidePanel(
          m,
          s,
          width + 0.033,
          y + 0.49,
          z,
          1.235,
          pitch - 0.189,
          light ? (random() < 0.86 ? warm : ice) : mix(glass, navy, random(0.06, 0.73)),
          light ? M.light : M.glass,
        );
        sidePanel(m, s, width + 0.042, y + 0.369, z + pitch * 0.5, 1.61, 0.081, white, M.paint);
        if (level && j % 2 === 0) {
          m.quad(
            [s * width, y + 0.23, z],
            [s * floor, y + 0.23, z],
            [s * floor, y + 1, z],
            [s * width, y + 1, z],
            pearl,
            M.paint,
          );
        }
      }
      if (level) {
        const length = bow - rear - 1.024;
        sidePanel(m, s, floor - 0.012, y + 0.23, center, 0.47, length, shade, M.glass);
        m.box(s * floor, y + 0.767, center, 0.083, 0.086, length + 0.05, white, M.paint);
        m.box(
          s * floor,
          y + 0.092,
          center,
          0.041,
          0.046,
          length,
          level === 3 ? ice : gold,
          level === 3 ? M.light : M.paint,
        );
      }
    }
    for (const s of sides) {
      const wall = m.at(0, y, s === 1 ? bow : rear, s > 0 ? 0 : PI);
      const pane = (2 * (width - 1.04)) / 7;
      for (let j = -3; j <= 3; j++) {
        const x = pane * j,
          w = pane * 0.437;
        const lit = random() < 0.19;
        wall.quad(
          [x - w, 0.51, 0.015],
          [x + w, 0.51, 0.015],
          [x + w, 1.75, 0.015],
          [x - w, 1.75, 0.015],
          lit ? warm : navy,
          lit ? M.light : M.glass,
        );
      }
      wall.box(0, 0.727, 0.48, width * 1.76, 0.083, 0.091, white, M.paint);
      for (const x of [-0.84, -0.43, 0, 0.43, 0.84])
        wall.box(width * x, 0.493, 0.48, 0.05, 0.548, 0.058, steel, M.metal);
    }
  }

  function sunDeck(m, accent, moored) {
    // Pool, timber surround and paired loungers. The upper terrace is visible
    // from a ramp and from the high replay camera.
    cabin(m, 0, 0.128, 2.14, -4.08, 1.24, 0.72, pearl);
    cabin(m, 0.125, 0.014, 1.85, -3.88, 1.024, 0.57, 0x1ac9db, M.glass);
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const z = -3.48 + i * 1.193;
        m.box(s * 2.81, 0.169, z, 1.13, 0.205, 0.604, i % 2 ? white : accent, M.fabric);
        m.box(s * 3.23, 0.292, z, 0.285, 0.212, 0.596, pearl, M.fabric);
      }
      const canopy = m.at(s * 2.62, 0, -6.23);
      rod(canopy, [0, 0, 0], [0, 1.49, 0], 0.046, steel);
      canopy.turn(
        [
          [1.45, 0.977, white],
          [1.505, 0.994, accent],
          [1.873, 0.164, accent],
        ],
        9,
        M.fabric,
        false,
      );
    }
    if (moored) {
      // A swept exhaust stack with a cut-back crown and two separate uptakes.
      m.turn(
        [
          [0.02, 1.49, pearl, 0, -8.59, 1.49],
          [0.48, 1.58, navy, 0, -8.63, 1.44],
          [2.41, 1.36, accent, 0, -9.41, 1.36],
          [2.67, 1.348, white, 0, -9.49, 1.32],
          [2.96, 1.29, accent, 0, -9.59, 1.26],
          [3.14, 1.26, navy, 0, -9.66, 1.21],
        ],
        12,
        M.paint,
      );
    } else {
      // The vessel under way has a dark glass observation lounge and
      // splayed twin funnels on either side of the roof terrace.
      cabin(m, 0, 0.7, 3.126, -14.654, -10.582, 1.02, white);
      cabin(m, 0.694, 1.257, 3.048, -14.546, -10.675, 0.997, glass, M.glass, 0.46, 0.177);
      cabin(m, 1.945, 0.265, 3.239, -14.948, -10.57, 1.17, white);
      for (const s of sides) {
        m.turn(
          [
            [0, 1.061, navy, 1.463 * s, -8.88, 1.44],
            [0.28, 1.128, accent, 1.494 * s, -8.937, 1.44],
            [2.67, 0.948, accent, 1.75 * s, -9.703, 1.67],
            [2.86, 0.94, white, 1.781 * s, -9.798, 1.67],
            [3.19, 0.939, navy, 1.82 * s, -9.911, 1.67],
            [3.767, 0.885, navy, 1.87 * s, -10, 1.71],
          ],
          10,
          M.paint,
        );
        const trunk = m.at(s * 1.87, 3.724, -10);
        for (const z of [-0.572, 0.572])
          trunk.at(0, 0, z).turn(
            [
              [0, 0.452, steel],
              [0.53, 0.469, rubber],
            ],
            8,
            M.metal,
          );
        rod(m, [s * 2.628, 0.153, -8.871], [s * 3.18, 2.079, -9.71], 0.087, steel);
        rod(m, [s * 3.18, 2.079, -9.71], [s * 2.822, 3.242, -10.491], 0.087, steel);
      }
    }
    for (const s of sides) {
      if (moored) {
        m.at(s * 0.494, 3, -9.68).turn(
          [
            [0, 0.431, steel],
            [0.73, 0.468, rubber],
            [0.89, 0.437, navy],
          ],
          8,
          M.metal,
        );
        const x = s * 1.44;
        m.tri([x, 1.16, -8.91], [x, 2.33, -9.146], [x, 1.84, -10.51], white, M.paint);
      }
      radome(m.at(s * 2.185, 0, 4.27), 0.815);
    }
    // Swept bridge windows and projecting bridge wings.
    cabin(m, 0, 0.69, 3.98, 5.08, 11.38, 0.95, white);
    cabin(m, 0.68, 1.064, 3.91, 5.59, 11.61, 0.97, navy, M.glass, -0.52, -0.217);
    cabin(m, 1.74, 0.263, 4.404, 5.171, 12.551, 0.988, white);
    for (let j = -3; j <= 3; j++) {
      const x = j * 1.011;
      rod(m, [x, 0.648, 11.637], [x * 1.021, 1.79, 12.192], 0.046, pearl);
    }
    for (const s of sides) {
      m.box(4.35 * s, 0.567, 9.82, 1.255, 0.248, 3.181, pearl, M.paint);
      m.box(4.866 * s, 0.938, 9.82, 0.096, 0.691, 2.96, navy, M.glass);
      m.box(4.955 * s, 1.311, 10.59, 0.111, 0.14, 0.604, s > 0 ? 0xff4029 : 0x42eb8c, M.light);
    }
    antenna(m.at(0, 1.97, 8.49), 3.13);
    radome(m.at(0, 2, 10.7), 0.67);
  }

  function liner(m, accent, random, moored, track) {
    const yard = kit.shore?.shipyard;
    if (yard?.build(m, track, accent, moored, { hull, rails, cabin, antenna, ensign, radome, lifeboat, skipper })) {
      // Preserve the phase and wash of each later boat. The original liner
      // samples two colours per cabin on each side and seven lights per end.
      for (const [rear, bow] of balconies) {
        const draws = 4 * cabinCount(rear, bow) + 14;
        for (let j = 0; j < draws; j++) random();
      }
      return;
    }
    const deck = hull(m, 50, 10.16, 3.71, moored ? navy : 0x164460, accent);
    rails(m, deck, 0.8, 0.046, (a, b) => a[2] < 16.2 && b[2] < 16.2 && a[2] > -21 && b[2] > -21);
    for (const s of sides) {
      for (let j = 0; j < 23; j++) {
        const z = -19.08 + j * 1.151;
        if (moored && s < 0 && Math.abs(z + 4) < 1.08) continue;
        // The narrow glass band follows the flare of the hull.
        const x = s * 4.942;
        m.quad(
          [x, 1.807, z - 0.31 * s],
          [s * 5.018, 2.261, z - 0.31 * s],
          [s * 5.018, 2.261, z + 0.31 * s],
          [x, 1.807, z + 0.31 * s],
          j % 7 === 2 ? warm : 0x77cde1,
          j % 7 === 2 ? M.light : M.glass,
        );
      }
      const tenderSide = m.at(s * 4.522, 5.013, 0, s === 1 ? 0 : PI);
      for (const z of [-14.45, -9.52, 2.97, 7.88]) lifeboat(tenderSide.at(0, 0, s * z));
      m.box(s * 4.782, 5.937, -2.61, 0.297, 0.112, 31.04, white, M.paint);
      m.box(s * 4.96, 5.934, -2.61, 0.074, 0.071, 30.96, warm, M.light);
      const anchor = m.at(s * 1.808, 4.077, 19.1);
      anchor.box(0, 0.18, 0, 0.91, 0.36, 0.723, steel, M.metal);
      anchor.turn(
        [
          [0.28, 0.268, navy],
          [0.78, 0.23, rubber],
          [0.816, 0.334, steel],
        ],
        8,
        M.metal,
      );
    }
    const trim = [accent, navy, glass, accent];
    for (const [level, row] of balconies.entries())
      gallery(m, level, ...row, trim[level], random);
    const edge = cabin(m, 11.99, 0.284, 4.481, -15.807, 13.718, 1.142, white);
    rails(m, edge, 0.66, 0.048);
    for (const s of sides) {
      const x = s * 4.45;
      for (let i = 0; i < 10; i++)
        rod(m, [x, 12.21, -14 + i * 2.82], [x, 12.95, -14 + i * 2.82], 0.033, steel);
      m.box(x, 12.63, -1.392, 0.049, 0.063, 26.428, white, M.paint);
    }
    sunDeck(m.at(0, 12.27, 0), accent, moored);
    ensign(m.at(0, 3.751, -24.12), 2.193, accent);
    if (moored) {
      m.box(-4.99, 2.544, -4, 0.187, 1.87, 1.582, pearl, M.paint);
      m.box(-5.104, 2.513, -4, 0.12, 1.76, 1.303, navy, M.glass);
      m.box(-5.163, 3.37, -4, 0.107, 0.101, 1.391, warm, M.light);
    }
  }

  // The bollards and quay stay fixed while the hull rides gently at anchor.
  function moorings(berth) {
    for (const z of [-20, -11, 11, 20]) {
      const x = z > 15 ? -3.219 : z > 0 ? -4.807 : -4.962;
      const target = [x, 3.771, z * 0.881];
      const start = [-7.8, 1.62, z];
      const mid = [(x - 7.8) * 0.5, 2.29, z * 0.94];
      rod(berth, start, mid, 0.059, 0xbb976a, M.fabric);
      rod(berth, mid, target, 0.059, 0xbb976a, M.fabric);
    }
    const ramp = berth.at(0, 0, -4);
    ramp.box(-6.326, 1.548, 0, 2.948, 0.139, 1.245, steel, M.metal);
    for (const sign of sides) {
      for (const x of [-7.67, -6.316, -5.074])
        rod(ramp, [x, 1.53, sign * 0.59], [x, 2.392, sign * 0.59], 0.036, white);
      rod(ramp, [-7.711, 2.386, sign * 0.59], [-5.052, 2.386, sign * 0.59], 0.046, gold);
    }
  }

  function skipper(m, shirt) {
    for (const s of sides) {
      rod(m, [s * 0.157, 0, 0], [s * 0.105, 0.716, 0], 0.09, navy, M.fabric);
      rod(m, [s * 0.164, 1.116, 0], [s * 0.287, 0.972, 0.182], 0.075, shirt, M.fabric);
      rod(m, [s * 0.287, 0.972, 0.182], [s * 0.13, 0.986, 0.377], 0.061, 0xb66940, M.matte);
    }
    m.turn(
      [
        [0.613, 0.167, navy],
        [0.85, 0.218, shirt],
        [1.163, 0.262, shirt],
        [1.24, 0.146, shirt],
      ],
      6,
      M.fabric,
    );
    m.turn(
      [
        [1.204, 0.119, 0xb4663d],
        [1.342, 0.17, 0xe3a374],
        [1.503, 0.138, 0xbe7e50],
      ],
      7,
      M.matte,
    );
    m.box(0, 1.397, 0.151, 0.239, 0.074, 0.042, navy, M.glass);
    m.box(0, 1.503, 0.068, 0.361, 0.094, 0.405, white, M.fabric);
  }

  function yacht(m, accent) {
    // The aft 1.8 metres are a stepped transom, separate from the shell.
    const shell = m.at(0, 0, 0.91);
    const edge = hull(shell, 19.18, 5.62, 1.774, white, accent, true);
    rails(shell, edge, 0.57, 0.028, (a, b) => a[2] < 2.29 && b[2] < 2.29);
    // Teak bathing platform and companion steps climb to the aft lounge.
    for (let i = 0; i < 5; i++) {
      const z = -10.371 + i * 0.412;
      m.box(0, 0.633 + 0.267 * i, z, 4.188, 0.254, 0.628, white, M.paint);
      m.box(0, 0.766 + 0.267 * i, z - 0.061, 4.031, 0.028, 0.503, teak, M.wood);
      for (const s of sides)
        m.box(1.791 * s, 0.667 + 0.267 * i, z - 0.321, 0.212, 0.08, 0.019, ice, M.light);
    }
    for (const s of sides) {
      rod(m, [s * 1.656, 0.563, -10.511], [s * 1.656, 1.707, -8.557], 0.106, white);
      rod(m, [s * 1.656, 0.568, -10.511], [s * 1.656, 0.432, -8.183], 0.079, steel);
      rod(m, [s * 1.873, 0.668, -10.26], [s * 1.873, 1.418, -10.26], 0.042, steel);
      rod(m, [s * 1.873, 1.418, -10.26], [s * 2.013, 2.452, -8.51], 0.044, pearl);
      rod(m, [s * 2.013, 2.452, -8.51], [s * 2.013, 1.826, -8.51], 0.042, steel);
      for (let j = 0; j < 5; j++) {
        const z = -5.815 + j * 1.939;
        const x = s * 2.761;
        m.quad(
          [x, 0.88, z - 0.77 * s],
          [s * 2.793, 1.218, z - 0.63 * s],
          [s * 2.793, 1.218, z + 0.72 * s],
          [x, 0.88, z + 0.566 * s],
          navy,
          M.glass,
        );
      }
      m.box(s * 1.831, 2.073, -6.982, 0.831, 0.462, 2.194, pearl, M.fabric);
      m.box(s * 2.162, 2.433, -6.982, 0.175, 0.427, 2.178, accent, M.fabric);
      const sun = m.at(s * 0.73, 2.07, 6.775);
      sun.box(0, -0.106, 0, 1.404, 0.231, 2.534, white, M.paint);
      sun.box(0, 0.11, 0, 1.377, 0.243, 2.493, pearl, M.fabric);
      sun.box(0, 0.341, -0.801, 1.269, 0.26, 0.655, white, M.fabric);
      rod(m, [s * 2.172, 1.87, -6.78], [s * 2.063, 4.384, -4.519], 0.14, white, M.paint);
      rod(m, [s * 1.697, 4.31, -3.428], [s * 1.31, 6.073, -1.882], 0.114, pearl, M.paint);
      rod(m, [s * 1.634, 4.29, 1.092], [s * 1.32, 6.073, 0.416], 0.083, steel);
    }
    cabin(m, 1.787, 0.578, 2.27, -5.491, 5.762, 0.931, white);
    cabin(m, 2.361, 1.59, 2.199, -5.227, 5.608, 1.173, navy, M.glass, 2.127, 0.254);
    cabin(m, 3.951, 0.331, 2.403, -5.624, 4.304, 1.327, white);
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const z = -3.537 + i * 1.934;
        rod(m, [s * 2.214, 2.311, z], [s * 1.954, 4, z - 0.242], 0.061, pearl);
      }
      m.box(s * 2.403, 4.132, -0.68, 0.041, 0.074, 7.176, accent, M.paint);
      m.box(s * 1.38, 4.486, -2.321, 0.597, 0.441, 2.885, white, M.fabric);
      m.box(s * 1.632, 4.792, -2.321, 0.122, 0.393, 2.847, accent, M.fabric);
    }
    cabin(m, 4.281, 0.551, 1.863, 0.443, 3.14, 0.483, white);
    cabin(m, 4.818, 0.417, 1.8, 0.657, 3.02, 0.531, glass, M.glass, 0.437, 0.086);
    cabin(m, 6.018, 0.198, 1.716, -2.867, 1.714, 0.739, white);
    radome(m.at(0, 6.21, -0.974), 0.522);
    antenna(m.at(0, 6.19, 0.233), 1.68);
    ensign(m.at(-1.595, 1.61, -8.768), 1.65, accent);
    skipper(m.at(0.443, 4.281, 0.106), accent);
  }

  function catamaran(m, accent) {
    // Tall, cambered sails rather than flat triangular cards. Battens run
    // across each belly and a fluttering pennant marks the masthead.
    for (const s of sides) {
      hull(m.at(s * 2.551, 0, 0), 15.6, 1.648, 1.231, white, accent, true);
      m.box(2.553 * s, 1.226, -0.33, 1.143, 0.156, 9.521, pearl, M.paint);
      for (const z of [-3.61, 1.62, 4.89]) rod(m, [s * 2.566, 1.127, z], [0, 1.287, z], 0.13, steel);
      rod(m, [s * 2.546, 1.22, -3.722], [0, 16.18, 1.44], 0.023, white);
      rod(m, [s * 2.548, 1.29, 5.919], [0, 16.16, 1.44], 0.021, white);
      rod(m, [s * 2.551, 1.341, 6.513], [-0.637, 1.816, 7.127], 0.046, steel);
      rod(m, [s * 2.567, 1.319, -5.585], [0.937, 3.433, -6.336], 0.035, pearl);
      m.box(s * 1.647, 1.674, -4.656, 0.75, 0.374, 2.824, white, M.fabric);
    }
    cabin(m, 1.286, 0.19, 2.371, -6.306, 3.01, 0.465, teak, M.wood);
    cabin(m, 1.471, 0.537, 2.106, -3.467, 2.418, 0.762, white);
    cabin(m, 2.004, 0.84, 2.063, -3.263, 2.142, 0.654, navy, M.glass, 0.466, 0.167);
    cabin(m, 2.841, 0.241, 2.25, -3.746, 2.097, 0.647, pearl);
    m.rod([0, 1.317, 1.331], [0, 16.775, 1.401], 0.147, 0.071, white, M.metal, 8);
    rod(m, [0, 3.727, 1.327], [0.937, 3.433, -6.336], 0.092, steel);
    rod(m, [-0.637, 1.816, 7.127], [0, 16.426, 1.401], 0.023, white);
    for (const front of [true, false]) {
      function sail(t, u) {
        const height = front ? 13.39 : 12.517;
        const base = front ? 1.876 : 3.86;
        const chord = (front ? 5.773 : 7.562) * (1 - (front ? 0.977 : 0.847) * t);
        const billow = Math.sin(PI * u) * (0.61 + sin(PI * t) * 0.58) * (1 - 0.83 * t);
        const x = chord * u * (front ? -0.11 : 0.123) + billow;
        return [
          x,
          base + height * t - (front ? 0.044 : 0.405) * u * (1 - t),
          1.379 + (front ? 1 : -1) * u * chord,
        ];
      }
      for (let i = 0; i < 11; i++) {
        const a = i / 11,
          b = (i + 1) / 11;
        for (let j = 0; j < 6; j++) {
          const u = j / 6,
            v = (j + 1) / 6;
          const stripe = front ? i === 2 || (i >= 7 && i <= 8) : i === 1 || j === 0 || i >= 9;
          const color = stripe ? accent : front ? white : mix(pearl, white, u);
          m.quad(sail(a, u), sail(a, v), sail(b, v), sail(b, u), color, M.fabric);
          if (!front && i % 3 === 0) rod(m, sail(a, u), sail(a, v), 0.023, navy, M.fabric);
        }
      }
    }
    ensign(m.at(0, 16.07, 1.417), 1.124, accent);
    skipper(m.at(1.071, 1.476, -4.129, -0.41), orange);
  }

  function launch(m, accent) {
    hull(m, 9.16, 3.176, 1.006, accent, navy, true);
    cabin(m, 1.002, 0.306, 0.808, 1.982, 3.441, 0.347, white);
    cabin(m, 1.302, 0.083, 0.814, 1.974, 3.446, 0.331, rubber, M.fabric);
    m.box(0, 1.287, 1.952, 0.224, 0.098, 0.091, steel, M.metal);
    for (const s of sides) {
      const pontoon = [
        [1.267, 0.73, -4.296],
        [1.49, 0.707, -3.386],
        [1.511, 0.684, 0.991],
        [1.328, 0.779, 2.36],
        [0.81, 0.889, 3.556],
        [0, 1.085, 4.411],
      ].map(([x, y, z]) => [x * s, y, z]);
      for (let i = 1; i < pontoon.length; i++)
        m.rod(pontoon[i - 1], pontoon[i], 0.24, 0.248, rubber, M.fabric, 8, true);
      for (let i = 0; i < 4; i++) {
        const z = 0.716 - i * 1.287;
        const x = s * (1.51 - 0.006 * i);
        m.rod([x, 0.699, z], [x, 0.699, z - 0.182], 0.272, 0.272, accent, M.fabric, 10);
        m.rod([x, 0.699, z - 0.067], [x, 0.699, z - 0.114], 0.278, 0.278, white, M.fabric, 10);
      }
      for (const [x, y, z] of [
        [1.266, 0.973, 1.687],
        [0.554, 1.147, 3.681],
      ]) {
        rod(m, [s * x, y, z], [s * x, y + 0.482, z], 0.04, steel);
      }
      rod(m, [s * 1.266, 1.455, 1.687], [s * 0.554, 1.629, 3.681], 0.04, white);
      rod(m, [s * 0.554, 1.629, 3.681], [0, 1.682, 4.108], 0.04, white);
      // Striped rescue buoys hang from the aft canopy stanchions.
      rod(m, [s * 0.98, 2.827, -1.333], [s * 1.141, 2.189, -1.665], 0.019, white);
      const section = (i, color) =>
        Array.from({ length: 6 }, (_, k) => {
          const a = (i * TAU) / 16,
            b = (k * TAU) / 6,
            r = 0.338 + 0.093 * sin(b);
          return [s * 1.141 + 0.093 * cos(b), 1.852 + r * sin(a), -1.665 + r * cos(a), color];
        });
      for (let i = 0; i < 16; i++) {
        const color = i % 4 === 0 ? white : orange;
        m.skin([section(i, color), section(i + 1, color)], M.fabric);
      }
      const drive = m.at(s * 0.618, 0, -4.263);
      drive.box(0, 0.216, -0.122, 0.543, 1.429, 0.543, navy, M.paint);
      drive.box(0, 0.984, -0.194, 0.628, 0.593, 0.886, rubber, M.paint);
      drive.box(0, 1.114, -0.64, 0.52, 0.112, 0.027, accent, M.paint);
      rod(m, [s * 1.073, 1.008, -1.966], [s * 0.987, 2.774, -1.342], 0.071, steel);
      rod(m, [s * 1.128, 1.019, 0.374], [s * 0.948, 2.78, 0.091], 0.066, steel);
      m.box(s * 0.967, 2.972, -0.74, 0.376, 0.147, 0.366, s === 1 ? 0xef2612 : 0x00eece, M.light);
      m.box(0.905 * s, 1.193, -2.799, 0.441, 0.356, 1.187, white, M.fabric);
    }
    cabin(m, 0.953, 0.819, 1.152, -0.291, 1.382, 0.397, white);
    cabin(m, 1.763, 0.782, 1.098, -0.197, 1.211, 0.327, navy, M.glass, 0.423, 0.127);
    cabin(m, 2.746, 0.164, 1.283, -2.241, 1.109, 0.387, accent, M.paint);
    antenna(m.at(0, 2.893, -1.021), 1.306);
    skipper(m.at(0.43, 1.014, -0.791), orange);
    skipper(m.at(-0.359, 1.014, -0.937), navy);
  }

  // Broken ridgelines with a submerged skirt. The crest texture uses the
  // animated spray material and moves through the world's own wave field.
  function ridge(m, sample, segments, random) {
    let previous;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const row = [-1, 0, 1].map((u, k) => {
        const [x, y, z] = sample(t, u);
        return [x, y + (k === 1 ? random(-0.026, 0.041) : 0), z, k === 1 ? 0xf5fffa : 0x238ea4];
      });
      if (previous) {
        for (let j = 0; j < 2; j++) {
          const a = previous[j],
            b = previous[j + 1],
            c = row[j + 1],
            d = row[j];
          const winding = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]);
          if (winding > 0) m.quad(a, b, c, d, null, M.falls);
          else m.quad(b, a, d, c, null, M.falls);
        }
      }
      previous = row;
    }
  }

  function wash(m, route, random) {
    const { length, beam, radius, turn } = route;
    for (const side of sides) {
      // The leading crests peel away from the hull as its waterline widens.
      ridge(
        m,
        (t, u) => {
          const w = 0.217 + 0.87 * (1 - (1 - Math.min(1, t * 1.67)) ** 2);
          const skirt = beam * 0.5 * w + 0.52 * t + 0.26 * t * t;
          const arch = sin(PI * t);
          return [
            side * (skirt + u * (0.21 + 0.36 * arch)),
            u ? -0.211 : -0.128 + 0.456 * arch + 0.068 * sin(t * 24),
            length * (0.439 - 0.856 * t),
          ];
        },
        14,
        random,
      );
      for (let j = 0; j < 2; j++) {
        const stern = length * (j ? 0.452 : 0.411);
        const x = side * beam * (j ? 0.136 : 0.424);
        // Trace the path of a real stern point on the moving vessel.
        // Simply drawing a straight V leaves the turn on tight harbour arcs.
        const initial = hypot(radius - turn * x, stern);
        const start = Math.atan2(stern, radius - turn * x);
        const trail = (t, u) => {
          const a = start + (t * length * (j ? 0.471 : 0.74)) / initial;
          const swell = (0.188 + 0.812 * sin(PI * t)) * sin(t * 4.8 + 0.79);
          const breadth =
            (j ? 0.71 : 0.82) * (0.81 + 0.22 * sin(t * 53) + 0.14 * sin(t * 27)) * (1 - 0.46 * t);
          const spread = (j ? -0.133 * beam : 0.078 * length) * t + 0.12 * sin(17 * t);
          const r = initial - turn * side * (spread + u * breadth);
          const y = u
            ? -0.164
            : 0.033 + (0.156 + 0.085 * swell) * (1 - t) + 0.117 * Math.cos(t * 37) - 0.23 * t ** 7;
          return [turn * (radius - r * cos(a)), y, -r * sin(a)];
        };
        ridge(m, trail, 24, random);
        for (let i = 0; i < 34; i++) {
          const t = random(0.009, 0.98),
            u = random(0.4, 1.56) * (i % 2 ? 1 : -1);
          const a = trail(t, u),
            b = trail(t + random(0.012, 0.036), u + 0.09),
            c = trail(t + 0.01, u + random(0.12, 0.49));
          a[1] = 0.059;
          b[1] = 0.027;
          c[1] = random(0.087, 0.281) * (1 - 0.66 * t);
          m.tri(a, b, c, i % 3 ? 0xeaffff : 0x8ddfdf, M.falls);
        }
      }
    }
  }

  function inside(world, m) {
    const p = world.samples;
    let inBasin = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i],
        b = p[j];
      if (a.z > m.z !== b.z > m.z && m.x < ((b.x - a.x) * (m.z - a.z)) / (b.z - a.z) + a.x)
        inBasin = !inBasin;
    }
    return inBasin;
  }

  // Reserve the entire swept disk before banks are built. Its farthest
  // point includes the stern's radial offset and the spreading foam trail.
  // The skyline starts 83 m beyond the water's supporting planes. An inner
  // basin is inside them all, otherwise stay within 80 m of a track sample plus the free water.
  function lane(world, spec) {
    const { length: lap, runoff = 0 } = world.track;
    const width = world.waterWidth;
    const goal = spec.target * lap;
    for (const [radius, scale] of spec.options) {
      const length = spec.length * scale,
        beam = spec.beam * scale;
      const area = hypot(radius + beam * 0.51 + 0.22, length * 0.514) + 0.11 * length + 0.36;
      const clearance = width + area + 6.53;
      for (let i = 0; i < 96; i++) {
        const d = (goal + (lap * (i % 2 ? -1 : 1) * i) / 192 + lap) % lap;
        const frame = world.frame(d);
        for (const bank of [spec.side * world.outside, -spec.side * world.outside]) {
          // A liner can use more of the inner basin when the course
          // curves back towards it a little beyond this tangent.
          for (const offset of spec.length > 30 ? [0, 3.8, 8.5, 14, 21.5] : [0]) {
            const origin = frame.at(bank * (clearance + offset), 0, 0, spec.direction < 0 ? PI : 0);
            if (!world.available(origin, area, 1.025)) continue;
            if (clearance + offset + area > 80 + runoff && !inside(world, origin)) continue;
            // The later vegetation pass projects branches past the nominal
            // bank radius. Reserve clearance for that overhang as well as
            // the entire swept disk of the vessel and its foam trail.
            world.occupy(origin, area, 1.09);
            return {
              origin,
              length,
              beam,
              scale,
              radius,
              turn: bank * spec.direction,
              arrival: d / 25 + 2.35,
            };
          }
        }
      }
    }
  }

  function sailing(world, route, speed, phase) {
    const { origin, length, radius, turn, arrival } = route;
    const power = 1 - Math.min(1, length / 53);
    const rate = speed / radius;
    // Keep foam horizontal when the bow rides over a short chop. Both
    // callbacks are time samples of one route, so replay can seek freely.
    const head = (t) => rate * (t - arrival) + 0.057 * sin(0.42 * t + phase);
    const ship = world.move(origin, (t) => {
      const a = head(t);
      return [-turn*radius*cos(a),0,radius*sin(a),turn*a,-.009*power,turn*speed*speed/(radius*83)];
    }, {length,beam:route.beam,draft:length*.06});
    const wake = world.move(origin, (t) => {
      const a = head(t);
      return [-turn * radius * cos(a), 0, radius * sin(a), turn * a];
    },{foam:true});
    return { ship, wake };
  }

  // The berth belongs to the settlement. The pilot launch and sailing yacht
  // favour different quarters of the course from the liner and motor yacht.
  game.traffic = (world) => {
    const random = stream(world.seed + 39239);
    const tone = world.track.index % routes.length;
    const berth = world.berths?.[0];
    if (berth) {
      const anchored = world.move(berth, () => [0,0,0], {length:50,beam:10.16,draft:3});
      anchored.batch.motion.traffic="dock";
      liner(anchored, routes[tone], random, true, world.track);
      moorings(berth);
    }
    const traffic = [
      {
        build: liner,
        length: 50,
        beam: 10.16,
        side: -1,
        target: 0.255,
        direction: -1,
        speed: 5.48,
        options: [
          [48, 1],
          [42, 0.96],
          [36, 0.9],
          [31, 0.81],
          [26, 0.705],
          [24, 0.67],
          [21, 0.586],
          [18, 0.55],
          [16, 0.5],
        ],
      },
      {
        build: yacht,
        length: 21,
        beam: 5.62,
        side: 1,
        target: 0.482,
        direction: 1,
        speed: 6.25,
        options: [
          [24, 1],
          [17.31, 1],
          [14.5, 1],
        ],
      },
      {
        build: catamaran,
        length: 15.6,
        beam: 6.75,
        side: -1,
        target: 0.713,
        direction: -1,
        speed: 3.98,
        options: [
          [26, 1],
          [19, 1],
          [15.4, 1],
        ],
      },
      {
        build: launch,
        length: 9.16,
        beam: 3.5,
        side: 1,
        target: 0.84,
        direction: 1,
        speed: 7.18,
        options: [
          [19.05, 1],
          [14.6, 1],
          [10.45, 1],
        ],
      },
    ];
    for (const [i, spec] of traffic.entries()) {
      if(world.vista&&!world.vista.fleet.includes("LYSC"[i]))continue;
      const route = lane(world, spec);
      if (!route) continue;
      const { ship, wake } = sailing(world, route, spec.speed * Math.sqrt(route.scale), random(0, TAU));
      ship.batch.motion.traffic=["liner","yacht","sail","rescue"][i];
      wake.batch.motion.parentTraffic=ship.batch.motion.traffic;
      spec.build(ship, i === 3 ? orange : routes[(tone + 2 + i) % routes.length], random, false, world.track);
      if (route.scale !== 1) {
        const { verts, count } = ship.batch;
        for (let n = 0; n < count * 10; n += 10) {
          verts[n] *= route.scale;
          verts[n + 1] *= route.scale;
          verts[n + 2] *= route.scale;
        }
      }
      wash(wake, route, random);
    }
  };
})();
