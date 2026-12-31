(() => {
  "use strict";

  // These surfaces live in the twelve original joint frames. Local +Y
  // runs up each limb and +Z faces out on the sleeves, forward on the legs.
  const tools = globalThis.SeaRace.craftTools;
  const { Mesh, oval, palette: p, number, sprintFit } = tools;
  const { rows, skin } = sprintFit;
  const sides = [-1, 1],
    pi = Math.PI;
  const up = [0, 1, 0],
    aft = [0, 0, -1];
  const tone = (hex, kind = 3) => [
    (hex >> 16) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
    kind,
  ];
  const looks = [
    [tone(0x6539ba), tone(0x271644), tone(0xfe55a4), tone(0x7fffe5)],
    [tone(0x007e92), tone(0x0d2752), tone(0xf6f5eb), tone(0x4fe3dc)],
    [tone(0xc72032), tone(0x391c29), tone(0xf8a522), tone(0xffe6a2)],
  ];

  // The dry suits have a rigid shell over the same profile as the light
  // garments. Sample the shared section and its slope for the normal matrix.
  function padAt(y) {
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1],
        b = rows[i];
      if (y < b[0]) {
        const slope = (b[4] - a[4]) / (b[0] - a[0]);
        return [a[4] + slope * (y - a[0]), slope];
      }
    }
    return [0, 0];
  }

  function band(m, profile, paint, n = 16, shape = 1) {
    m.skin(profile, paint, n, shape, false);
  }

  function mirrorPanel(m, stations, s, paint, a, b, steps = 4) {
    if (s > 0) m.panel(stations, paint, a, b, steps);
    else
      m.panel(
        stations,
        paint,
        b.map((x) => -x),
        a.map((x) => -x),
        steps,
      );
  }

  // Merge the lighting normal at the centreline and at the neck. These
  // boundaries are split for the fabric pattern only, not for the skin.
  function smoothSkin(mesh) {
    const groups = new Map();
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 10) {
      if (v[i + 9] !== 0) continue;
      const key =
        Math.round(v[i] * 1e5) + "/" + Math.round(v[i + 1] * 1e5) + "/" + Math.round(v[i + 2] * 1e5);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(i);
    }
    for (const seam of groups.values()) {
      if (seam.length < 2) continue;
      const n = [3, 4, 5].map((k) => seam.reduce((sum, i) => sum + v[i + k], 0));
      const length = Math.hypot(...n);
      if (length < 0.1) continue;
      for (const i of seam) for (let k = 0; k < 3; k++) v[i + 3 + k] = n[k] / length;
    }
    return mesh;
  }

  // The three cuts share every body station with the original sprint
  // garment. Adjacent fabric and skin patches meet on the very same curve.
  // This avoids intersections through a second, coincident body mesh.
  function torso(kind, jersey, fit, detail = false) {
    const point = fit?.point ?? sprintFit.point;
    const m = new Mesh();
    const [main, dark, accent, light] = looks[kind];
    const waistEnd = [0, 1, 0][kind],
      topStart = [0, 3, 4][kind];
    const neckline = [];
    const neckStart = [10, 9, 7][kind];
    const neck = (i) => {
      if (i <= neckStart) return 0.025;
      if (fit && i < 15 && kind !== 2) {
        const t = (i - neckStart) / (15 - neckStart);
        return (kind === 0 ? 0.391 : 0.471) * Math.sqrt(1 - (1 - t) ** 2);
      }
      return rows[i][5] * [0.72, 0.87, 1][kind];
    };
    const arm = (i) =>
      i < 10 ? 1.21 : [1.22, 1.08, 1.015][kind] + (i - 10) * [0.029, 0.052, 0.045][kind];
    const back = (i) => (i < 10 ? 1.82 : [1.94, 2.104, 2.245][kind] - (i - 10) * 0.049);
    const cut = (s, start, end, paint, lo, hi, steps, raise = 0) => {
      const section = [];
      const sample = fit?.sample ?? ((fn, i) => (typeof fn === "function" ? fn(i) : fn));
      for (let i = start; i <= end; i += detail && i >= 4 && i < 12 ? 0.5 : 1) {
        const a = sample(lo, i);
        const b = sample(hi, i);
        const ring = fit ? fit.rings[2 * i] : rows[i];
        const row = [];
        for (let j = 0; j <= steps; j++) row.push(point(ring, s * (a + ((b - a) * j) / steps), raise));
        section.push(s > 0 ? row : row.reverse());
      }
      m.grid(section, paint);
    };
    for (const s of sides) {
      const base = (lo, hi, n, start, end = 15) => {
        const a = typeof lo === "function" ? lo(15) : lo,
          b = typeof hi === "function" ? hi(15) : hi;
        for (let i = 0; i < n; i++) neckline.push(s * (a + ((b - a) * (s < 0 ? i + 1 : i)) / n));
        if (waistEnd) cut(s, 0, waistEnd, dark, lo, hi, n);
        if (topStart) cut(s, waistEnd, topStart, skin, lo, hi, n);
        cut(s, topStart, start, main, lo, hi, n);
        if (start < end) cut(s, start, end, skin, lo, hi, n);
        if (end < 15) cut(s, end, 15, main, lo, hi, n);
      };
      base(0, neck, 4, neckStart);
      base(neck, arm, 10, 15);
      base(arm, back, 5, 10, 13);
      base(back, pi, 7, 15);
      // Bound edges keep the shoulder straps taut. The same side seam
      // continues behind the arm and into the bib on the back.
      cut(s, neckStart, 15, dark, neck, (i) => neck(i) + 0.074, 2, 0.0038);
      if (fit) {
        const thread = tone(0xc0c7ca);
        cut(
          s,
          neckStart,
          15,
          thread,
          (i) => neck(i) + 0.046,
          (i) => neck(i) + 0.052,
          1,
          0.0049,
        );
      }
      cut(s, 10, 15, accent, (i) => arm(i) - 0.083, arm, 2, 0.004);
      cut(s, 10, 15, dark, back, (i) => back(i) + 0.11, 2, 0.004);
      cut(s, 13, 14, light, arm, back, 5, 0.004);
      cut(
        s,
        topStart,
        10,
        dark,
        (i) => 1.35 + 0.016 * i,
        (i) => 1.88 - 0.013 * i,
        4,
        0.004,
      );
      cut(
        s,
        topStart,
        12,
        p.jacket,
        (i) => 2.021 + 0.012 * i,
        (i) => 2.123 + 0.013 * i,
        2,
        0.006,
      );

      if (kind === 0) {
        // Aurora. The woven streamers curve from the belt to opposite
        // shoulders. A narrow, sealed front zipper follows the centreline.
        const curve = (i) =>
          Math.max(
            neck(i) + 0.397,
            Math.min(arm(i) - 0.17, 0.74 + 0.28 * Math.sin(i * 0.47 + s * 0.91)),
          );
        for (let k = 0; k < 3; k++) {
          const a = (i) => curve(i) - 0.253 + k * 0.138;
          cut(s, 0, 15, [light, accent, dark][k], a, (i) => a(i) + [0.055, 0.128, 0.081][k], 3, 0.0075);
        }
        cut(s, 0, 10, dark, 0, 0.066, 2, 0.004);
        cut(s, 0, 10, p.metal, 0, 0.011, 1, 0.006);
        cut(
          s,
          0,
          6,
          accent,
          (i) => 2.12 + 0.053 * i,
          (i) => 2.45 + 0.03 * i,
          4,
          0.009,
        );
        cut(
          s,
          8,
          14,
          accent,
          (i) => 2.35 - 0.056 * (i - 8),
          (i) => 2.58 - 0.055 * (i - 8),
          3,
          0.009,
        );
      } else if (kind === 1) {
        // Typhoon. Broad nautical panels and vertical shoulder reinforcement
        // continue over the straps of a cropped, fitted paddling top.
        const edge = (i) =>
          Math.max(neck(i) + 0.201, Math.min(0.895, 0.72 + 0.378 * Math.cos(0.42 * (i - 3))));
        cut(s, 3, 15, accent, edge, (i) => edge(i) + 0.27, 5, 0.007);
        cut(
          s,
          3,
          15,
          light,
          (i) => edge(i) - 0.117,
          (i) => edge(i) - 0.033,
          2,
          0.008,
        );
        cut(
          s,
          4,
          11,
          accent,
          (i) => 2.28 + 0.058 * Math.cos(i),
          (i) => 2.47 + 0.065 * Math.cos(i),
          3,
          0.006,
        );
        cut(s, 3, 9, dark, 0, 0.06, 2, 0.004);
        cut(s, 3, 9, p.bright, 0, 0.014, 1, 0.006);
      } else {
        // Phoenix. Three separate tapered inlays sweep from the lower
        // elastic to the sides. The chest has an uninterrupted opaque base.
        for (let j = 0; j < 3; j++) {
          const lo = (i) =>
            0.082 +
            j * 0.14 +
            (fit?.sample ? 0.056 * (i - 4) + 0.017 * (i - 4) ** 2 : 0.028 * (i - 4) ** 2);
          cut(
            s,
            4,
            9,
            [accent, light, accent][j],
            lo,
            (i) => lo(i) + 0.137 - 0.016 * (i - 4),
            3,
            0.007,
          );
        }
        cut(
          s,
          7,
          15,
          accent,
          (i) => neck(i) + 0.077,
          (i) => neck(i) + 0.142,
          2,
          0.006,
        );
        cut(
          s,
          6,
          12,
          accent,
          (i) => 2.402 - 0.046 * (i - 6),
          (i) => 2.53 - 0.048 * (i - 6),
          3,
          0.006,
        );
      }
    }

    // Seat and waistband are continuous over both hips, including when
    // the rider is standing on the footboards after a landing.
    m.skin(
      [
        [-0.12, 0.1, 0.076, -0.02],
        [-0.088, 0.165, 0.124, -0.01],
        [-0.03, 0.181, 0.14],
        [0.048, 0.163, 0.128],
        [0.079, 0.154, 0.123],
      ],
      kind === 2 ? main : dark,
      20,
      0.89,
    );
    const y = [0.069, 0.107, 0.068][kind],
      r = [0.16, 0.155, 0.16][kind];
    band(
      m,
      [
        [y - 0.033, r + 0.014, 0.14],
        [y - 0.014, r + 0.008, 0.135],
        [y + 0.008, r, 0.129],
      ],
      dark,
      22,
      0.89,
    );
    band(
      m,
      [
        [y - 0.013, r + 0.009, 0.137],
        [y - 0.002, r + 0.004, 0.134],
      ],
      kind === 1 ? accent : p.jacket,
      22,
      0.89,
    );

    // Low-profile rear race bib. The dome leaves a clear field for the
    // editable digits and meets the shoulders without crossing the braid.
    const bottom = [0.201, 0.222, 0.252][kind];
    m.skin(
      [
        [bottom, 0.107, 0.03, -0.122],
        [0.267, 0.137, 0.045, -0.121],
        [0.322, 0.152, 0.036, -0.134],
        [0.401, 0.153, 0.037, -0.132],
        [0.44, 0.136, 0.031, -0.127],
        [0.466, 0.1, 0.018, -0.121],
      ],
      dark,
      20,
      0.78,
    );
    number(m, Number.isInteger(jersey) && jersey >= 0 && jersey <= 99 ? jersey : 1);
    for (const s of sides) {
      const mir = ([x, y, z]) => [s * x, y, z];
      const stripe = (y, rise, w, paint, z0) => {
        const row = Array.from({ length: 6 }, (_, i) => {
          const x = 0.003 + (i * w) / 5,
            z = z0 + 0.79 * x * x;
          return [
            [s * x, y + (rise * i) / 5, z],
            [s * x, y + 0.014 + (rise * i) / 5, z],
          ];
        });
        m.grid(row, paint, aft);
      };
      stripe(0.426, [0.027, 0.007, -0.009][kind], 0.117, p.jacket, -0.166);
      stripe(bottom + 0.006, [0.029, 0.012, -0.006][kind], 0.105, accent, -0.165);
      if (kind === 0) {
        const sweep = Array.from({ length: 11 }, (_, i) => {
          const a = s * (pi - i * 0.094);
          const t = 0.52 + i * 0.065;
          const row = (u) => rows[1].map((x, j) => x + (rows[2][j] - x) * u);
          return [point(row(t), a, 0.006), point(row(t + 0.241), a, 0.006)];
        });
        m.grid(sweep, light, aft);
      }
      if (kind === 1) {
        m.face(
          [
            [0.122, 0.281, -0.161],
            [0.139, 0.289, -0.153],
            [0.145, 0.394, -0.152],
            [0.123, 0.41, -0.161],
          ].map(mir),
          accent,
          aft,
        );
        m.tube(mir([0.009, 0.095, 0.138]), mir([0.04, 0.049, 0.153]), 0.004, p.chalk, 5);
      }
      if (kind === 2) {
        for (let j = 0; j < 3; j++) {
          const y = 0.32 + j * 0.034;
          m.face(
            [
              [0.122, y, -0.161],
              [0.154, y + 0.03, -0.142],
              [0.132, y + 0.026, -0.158],
            ].map(mir),
            j === 1 ? light : accent,
            aft,
          );
        }
      }
    }
    if (kind === 0) {
      m.tube([0, 0.462, 0.171], [0, 0.442, 0.19], 0.008, p.metal, 7);
    } else {
      const h = kind === 1 ? 0.217 : 0.265;
      const rx = kind === 1 ? 0.157 : 0.166,
        rz = kind === 1 ? 0.125 : 0.138;
      band(
        m,
        [
          [h - 0.01, rx - 0.003, rz - 0.003, 0.004],
          [h + 0.013, rx + 0.005, rz + 0.005, 0.004],
          [h + 0.024, rx + 0.011, rz + 0.011, 0.005],
        ],
        dark,
        28,
        0.92,
      );
      band(
        m,
        [
          [h + 0.002, rx + 0.004, rz + 0.004, 0.004],
          [h + 0.011, rx + 0.007, rz + 0.008, 0.004],
        ],
        accent,
        28,
        0.92,
      );
    }
    // The top ring joins the same neck, helmet socket and braid as Laguna.
    neckline.sort((a, b) => a - b);
    const throat = neckline.map((a) => point(rows[15], a, 0));
    const collar = [
      [0.575, 0.076, 0.068, 0.035],
      [0.598, 0.058, 0.066, 0.045],
      [0.629, 0.061, 0.071, 0.051],
      [0.65, 0.079, 0.075, 0.05],
    ];
    const rings = collar.map((row) => neckline.map((a) => oval(row, a)));
    m.grid([throat, ...rings], skin, null, true);
    m.face(rings.at(-1), p.rubber, up);
    return smoothSkin(m.finish());
  }

  // The sleeve-free versions use tapered sections with separate deltoid,
  // triceps, elbow and wrist contours. Each cap crosses its joint slightly,
  // keeping a sealed silhouette throughout the handlebar's full travel.
  function arm(index, kind, tailored = false) {
    const m = new Mesh();
    const [main, dark, accent, light] = looks[kind];
    const segments = tailored ? 40 : 16;
    if (index === 4 || index === 6) {
      m.skin(
        [
          [-0.051, 0.003, 0.003],
          [-0.05, 0.011, 0.011],
          [-0.044, 0.026, 0.026],
          [-0.033, 0.039, 0.039],
          [-0.017, 0.048, 0.048],
          [0, 0.051, 0.051],
          [0.041, 0.052, 0.055],
          [0.095, 0.06, 0.061, -0.002],
          [0.142, 0.067, 0.067, -0.005],
          [0.193, 0.069, 0.069, -0.007],
          [0.229, 0.066, 0.065, -0.009],
          [0.259, 0.069, 0.067, -0.006],
          [0.292, 0.077, 0.077, -0.004],
          [0.328, 0.079, 0.077, -0.004],
          [0.358, 0.071, 0.069, -0.006],
          [0.382, 0.05, 0.054, -0.009],
          [0.398, 0.021, 0.022, -0.011],
        ],
        skin,
        16,
      );
      if (kind !== 2) {
        const y = kind === 0 ? 0.178 : 0.12;
        const fit = tailored ? 0.0136 : 0;
        band(
          m,
          [
            [y, 0.071 - fit, 0.072 - fit, -0.006],
            [y + 0.044, 0.073 - fit, 0.072 - fit, -0.005],
          ],
          dark,
          segments,
        );
        band(
          m,
          [
            [y + 0.007, 0.073 - fit, 0.074 - fit, -0.006],
            [y + 0.022, 0.074 - fit, 0.074 - fit, -0.006],
          ],
          kind ? accent : main,
          segments,
        );
        m.panel(
          [
            [y + 0.004, 0.076 - fit, 0.076 - fit, -0.006],
            [y + 0.04, 0.076 - fit, 0.076 - fit, -0.006],
          ],
          p.jacket,
          -0.42,
          0.25,
          3,
        );
      }
    } else {
      m.skin(
        [
          [-0.009, 0.036, 0.034],
          [0.018, 0.044, 0.04],
          [0.058, 0.042, 0.039],
          [0.095, 0.042, 0.044],
          [0.139, 0.048, 0.048],
          [0.19, 0.056, 0.055, 0.001],
          [0.246, 0.063, 0.06, 0.003],
          [0.28, 0.062, 0.059, 0.002],
          [0.313, 0.057, 0.055],
          [0.347, 0.051, 0.051],
          [0.364, 0.048, 0.048],
          [0.38, 0.039, 0.039],
          [0.391, 0.026, 0.026],
          [0.397, 0.011, 0.011],
          [0.398, 0.003, 0.003],
        ],
        skin,
        16,
      );
      // A wrist-mounted lap timer sits above the glove closure.
      if (index === 5) {
        const fit = tailored ? 0.0071 : 0;
        band(
          m,
          [
            [0.092, 0.047 - fit, 0.049 - fit],
            [0.123, 0.05 - fit, 0.051 - fit],
          ],
          p.rubber,
          segments,
        );
        m.tube([fit - 0.036, 0.109, 0.016], [fit - 0.055, 0.109, 0.02], 0.026, p.metal, 24, 0.023);
        m.tube([fit - 0.054, 0.109, 0.02], [fit - 0.057, 0.109, 0.02], 0.02, p.darkGlass, 24);
        m.tube([fit - 0.058, 0.101, 0.012], [fit - 0.058, 0.116, 0.024], 0.0025, light, 4);
      }
    }
    return m.finish();
  }

  function leg(index, kind) {
    const m = new Mesh();
    const [main, dark, accent, light] = looks[kind];
    const s = index < 10 ? 1 : -1;
    if (index === 8 || index === 10) {
      // A shared cross section leaves a continuous opaque seat. The side
      // seam of the racing briefs rises on the outer thigh, while the
      // board shorts finish halfway down the quadriceps.
      const hip = kind === 1 ? 0.203 : 0.367;
      const hem = (a) => hip + (kind === 1 ? 0.008 : 0.032) * s * Math.sin(a) - 0.009 * Math.cos(a);
      const n = 20;
      const ring = (y, rx, rz, z = 0) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i * 2 * pi) / n;
          return oval([typeof y === "function" ? y(a) : y, rx, rz, z], a);
        });
      const edge = ring(hem, kind === 1 ? 0.099 : 0.108, kind === 1 ? 0.105 : 0.11, 0.002);
      const leg = [
        ring(-0.079, 0.004, 0.004),
        ring(-0.077, 0.018, 0.018),
        ring(-0.067, 0.042, 0.042),
        ring(-0.049, 0.062, 0.062),
        ring(-0.025, 0.075, 0.075),
        ring(0, 0.079, 0.079),
        ring(0.048, 0.078, 0.08, 0.002),
        ring(0.094, 0.082, 0.086, 0.004),
        ring(0.144, 0.091, 0.094, 0.005),
      ];
      if (kind === 2)
        leg.push(
          ring(0.211, 0.099, 0.103, 0.005),
          ring(0.265, 0.105, 0.108, 0.004),
          ring(0.311, 0.108, 0.111, 0.003),
        );
      m.grid([...leg, edge], skin, null, true);
      m.face(leg[0], skin, [0, -1, 0]);
      const trim = ring(
        (a) => hem(a) + 0.008,
        kind === 1 ? 0.108 : 0.111,
        kind === 1 ? 0.112 : 0.115,
        0.002,
      );
      m.grid([edge, trim], accent, null, true);
      const binding = ring(
        (a) => hem(a) + 0.023,
        kind === 1 ? 0.11 : 0.112,
        kind === 1 ? 0.114 : 0.115,
        0.001,
      );
      m.grid([trim, binding], kind === 1 ? main : dark, null, true);
      const cap = ring(0.495, 0.05, 0.055);
      const body = kind === 1 ? [ring(0.308, 0.118, 0.12), ring(0.387, 0.114, 0.116)] : [];
      m.grid(
        [binding, ...body, ring(0.438, 0.105, 0.107), ring(0.466, 0.091, 0.094), cap],
        kind === 1 ? dark : main,
        null,
        true,
      );
      m.face(cap, main, up);
      if (kind === 1) {
        const side = [
          [0.232, 0.113, 0.118],
          [0.302, 0.122, 0.125],
          [0.373, 0.119, 0.122],
          [0.438, 0.109, 0.112],
        ];
        mirrorPanel(m, side, s, main, [0.76, 0.98, 1.12, 1.25], [1.68, 1.83, 1.91, 2.1], 6);
        mirrorPanel(m, side, s, accent, [1.76, 1.93, 2.01, 2.2], [1.85, 2.12, 2.32, 2.32], 3);
        mirrorPanel(m, side, s, p.jacket, [0.57, 0.79, 0.93, 1.06], [0.69, 0.91, 1.05, 1.18], 2);
      }
    } else {
      m.skin(
        [
          [-0.018, 0.043, 0.049],
          [0.037, 0.048, 0.052],
          [0.091, 0.045, 0.054, -0.008],
          [0.15, 0.05, 0.066, -0.013],
          [0.208, 0.062, 0.073, -0.015],
          [0.255, 0.067, 0.079, -0.015],
          [0.293, 0.066, 0.073, -0.01],
          [0.34, 0.056, 0.061, -0.004],
          [0.369, 0.061, 0.07, 0.001],
          [0.41, 0.076, 0.078, 0.002],
          [0.431, 0.079, 0.079],
          [0.456, 0.075, 0.075],
          [0.48, 0.062, 0.062],
          [0.498, 0.042, 0.042],
          [0.508, 0.018, 0.018],
          [0.51, 0.004, 0.004],
        ],
        skin,
        20,
      );
      // Neoprene seals continue into the stock boots on the deck mesh.
      band(
        m,
        [
          [0.013, 0.061, 0.059],
          [0.051, 0.063, 0.065],
          [0.081, 0.055, 0.063, -0.004],
        ],
        dark,
      );
      band(
        m,
        [
          [0.067, 0.06, 0.067, -0.003],
          [0.077, 0.059, 0.066, -0.004],
        ],
        light,
      );
    }
    return m.finish();
  }

  // Hand details are built in the steering frame. The gauntlet below is
  // attached to the forearm instead, so the wrist can articulate freely.
  const gloves = [
    [0x122544, 0x346ca7, 0xb4eaff],
    [0x232627, 0xc0f628, 0xf4ffbc],
    [0x00a89a, 0xff7157, 0xffecde],
    [0x4f218c, 0xfa4fbc, 0x63ffe5],
    [0x381a1b, 0xe53b1f, 0xffb12c],
    [0xc6ced4, 0x28384c, 0xffad2a],
  ].map(([base, pad, edge]) => [tone(base, 0), tone(pad, 2), tone(edge, 2)]);

  function glove(hand, s, style, custom) {
    const [fabric, plate, trim] = custom ?? gloves[style];
    const cuff = new Mesh();
    const h = [0.081, 0.056, 0.065, 0.077, 0.069, 0.073][style];
    band(
      cuff,
      [
        [0.002, 0.056, 0.055],
        [0.017, 0.067, 0.065],
        [h, 0.061, 0.061],
        [h + 0.002, 0.039, 0.038],
      ],
      fabric,
      12,
    );
    const line = (y, width, c) =>
      band(
        cuff,
        [
          [y, 0.068, 0.068],
          [y + width, 0.068, 0.068],
        ],
        c,
        12,
      );
    line(h - 0.016, 0.012, trim);
    if (style === 0 || style === 2 || style === 5) line(0.013, 0.009, plate);
    const edge = [-0.41, -0.33, -0.77, -0.56, -0.63, -0.79][style];
    cuff.panel(
      [
        [0.009, 0.069, 0.069],
        [h - 0.016, 0.071, 0.071],
      ],
      plate,
      [edge, edge + 0.22],
      [0.56, 0.81],
      6,
    );
    // Convex plates sit flush on the knuckles instead of on a flat plane.
    const wrap = ([x, z, d = 0]) => [
      s * x,
      0.137 - 3.78 * (x - 0.375) ** 2 - 5.8 * (z + 0.096) ** 2 + d,
      z,
    ];
    const shield = (points, paint, depth = 0.005) => {
      hand.extrude(points.map(wrap), [0, depth, 0], paint, fabric);
    };
    const inset = (pts, paint) => hand.face(pts.map(wrap), paint, up);
    const pad = [
      [0.325, -0.103],
      [0.343, -0.131],
      [0.401, -0.131],
      [0.43, -0.103],
      [0.413, -0.062],
      [0.34, -0.063],
    ];
    if (style === 0) {
      // Storm. Three overlapping transverse ridges deflect spray.
      shield(pad, plate);
      for (let j = 0; j < 3; j++) {
        const z = -0.12 + 0.021 * j;
        hand.pipe(
          [
            [0.344, z, 0.006],
            [0.376, z + 0.004, 0.009],
            [0.412, z, 0.005],
          ].map(wrap),
          0.004,
          trim,
          5,
        );
      }
    } else if (style === 1) {
      // Volt. Two skewed high-visibility panels meet at a lightning seam.
      shield(
        [
          [0.331, -0.11],
          [0.357, -0.132],
          [0.395, -0.132],
          [0.376, -0.103],
          [0.339, -0.068],
        ],
        plate,
      );
      shield(
        [
          [0.362, -0.092],
          [0.408, -0.123],
          [0.424, -0.081],
          [0.405, -0.062],
          [0.342, -0.063],
        ],
        plate,
      );
      inset(
        [
          [0.374, -0.132, 0.009],
          [0.39, -0.132, 0.009],
          [0.36, -0.093, 0.011],
          [0.351, -0.095, 0.009],
        ],
        fabric,
      );
      inset(
        [
          [0.352, -0.099, 0.011],
          [0.398, -0.108, 0.011],
          [0.365, -0.064, 0.009],
          [0.376, -0.092, 0.011],
        ],
        fabric,
      );
    } else if (style === 2) {
      // Reef. Four separate soft metacarpal pads and a contrast thumb.
      shield(pad, fabric, 0.003);
      for (let j = 0; j < 4; j++) {
        const x = 0.335 + j * 0.026,
          z = -0.101 - 0.01 * Math.cos(j * 2.08);
        hand.blob(wrap([x, z]), [0.012, 0.011, 0.029], plate, 6, 3);
        inset(
          [
            [x - 0.006, z, 0.012],
            [x + 0.006, z, 0.012],
            [x + 0.005, z + 0.009, 0.012],
            [x - 0.005, z + 0.009, 0.012],
          ],
          trim,
        );
      }
      hand.tube([s * 0.303, 0.039, -0.118], [s * 0.308, 0.061, -0.092], 0.007, plate, 6);
    } else if (style === 3) {
      // Spectrum. A concentric low-profile wrist sensor on a split shield.
      shield(pad, plate);
      const disk = (bottom, top, r, color) =>
        hand.tube([s * 0.375, bottom, -0.096], [s * 0.375, top, -0.096], r, color, 10);
      disk(0.134, 0.144, 0.029, fabric);
      disk(0.144, 0.147, 0.023, trim);
      disk(0.147, 0.149, 0.017, plate);
      inset(
        [
          [0.368, -0.094, 0.013],
          [0.383, -0.104, 0.013],
          [0.382, -0.092, 0.013],
        ],
        trim,
      );
    } else if (style === 4) {
      // Magma. Staggered armour has hot contrast piping on its leading edge.
      for (let j = 0; j < 3; j++) {
        const x = 0.334 + j * 0.029;
        shield(
          [
            [x - 0.008, -0.093],
            [x + 0.003, -0.128],
            [x + 0.023, -0.122],
            [x + 0.018, -0.069],
            [x + 0.004, -0.063],
          ],
          plate,
          0.008,
        );
        inset(
          [
            [x - 0.001, -0.09, 0.009],
            [x + 0.013, -0.118, 0.01],
            [x + 0.012, -0.071, 0.009],
          ],
          trim,
        );
      }
    } else {
      // Titan. Chamfered metal knuckle guard and recessed slotted vents.
      shield(pad, plate);
      shield(
        [
          [0.343, -0.102, 0.006],
          [0.36, -0.123, 0.006],
          [0.407, -0.118, 0.006],
          [0.417, -0.086, 0.006],
          [0.391, -0.068, 0.006],
          [0.35, -0.082, 0.006],
        ],
        p.bright,
      );
      for (let j = 0; j < 3; j++) {
        const x = 0.357 + j * 0.016;
        inset(
          [
            [x, -0.087, 0.012],
            [x + 0.008, -0.11, 0.013],
            [x + 0.016, -0.11, 0.013],
            [x + 0.008, -0.087, 0.012],
          ],
          j === 1 ? trim : plate,
        );
      }
      cuff.panel(
        [
          [0.019, 0.072, 0.072],
          [0.049, 0.073, 0.073],
        ],
        p.metal,
        -0.46,
        0.57,
        4,
      );
    }
    return cuff;
  }

  tools.garments = { torso, arm, leg, padAt, gloves, glove, looks, aurora: [...looks[0], p.chalk] };
})();
