(() => {
  "use strict";
  const kit = globalThis.SeaRace.sceneryKit;
  const { TAU, M, mix, tint } = kit;

  // Horizontal sections of a landform. Height and radius are fractions of
  // its site, and the colour changes encode strata, wet edges and vegetation.
  // prettier-ignore
  const profiles = {
    karst: [
      [0,.83,0x1e3442], [.06,.78,0x344653], [.10,.86,0x514f54],
      [.17,.85,0x6a695e], [.20,.78,0x667356], [.29,.74,0x6a695f],
      [.46,.79,0x969383], [.58,.72,0x898170], [.62,.65,0x426339],
      [.67,.63,0x7d7a69], [.77,.68,0x817968], [.84,.54,0x686b55],
      [.90,.48,0x294928], [.96,.35,0x456127], [1,.15,0x637b36]
    ],
    coral: [
      [0,.91,0xcca370], [.13,.88,0xecc78e], [.29,.82,0xffe6ae],
      [.53,.68,0xffe9b9], [.69,.54,0xe9cc8e], [.84,.47,0x91ab55],
      [.98,.32,0x86a93b], [1,.17,0x80a347]
    ],
    mangrove: [
      [0,.78,0x4c4940], [.38,.74,0x7f6d46], [.51,.63,0x526131],
      [.85,.50,0x627f36], [1,.21,0x70863e]
    ],
    canyon: [
      [0,.85,0x562e31], [.08,.87,0x9c5030], [.14,.78,0xd17c45],
      [.19,.75,0xc2623d], [.20,.76,0xf2a469], [.22,.74,0xe69862],
      [.33,.67,0xbb573b], [.37,.66,0xa6412f], [.46,.64,0xd2794b],
      [.48,.68,0xf5954f], [.50,.67,0xe68b50], [.53,.59,0x913b26],
      [.62,.56,0xbe5233], [.72,.56,0xc5613e], [.74,.55,0xeb8650],
      [.75,.54,0xffbb7b], [.79,.51,0xffb869], [.81,.50,0xd96638],
      [.92,.48,0x9f432f], [.95,.53,0xe99554], [.99,.51,0xef9357],
      [1,.45,0xf6b870]
    ],
    pine: [
      [0,.86,0x283e45], [.15,.84,0x525755], [.36,.78,0x6d7069],
      [.45,.73,0x8e816b], [.55,.68,0x66743a], [.69,.61,0x5c773b],
      [.77,.53,0x486339], [.95,.40,0x486444], [1,.12,0x698447]
    ],
    fjord: [
      [0,.84,0x213143], [.05,.87,0x39404c], [.11,.75,0x626671],
      [.22,.69,0x545e68], [.39,.71,0x656c71], [.42,.64,0x505c58],
      [.55,.62,0x7f8581], [.70,.52,0x747b83], [.74,.41,0x858b8a],
      [.82,.36,0xbfcacc], [.85,.23,0xe4f0f3], [1,.04,0xf7fbf9]
    ],
    ice: [
      [0,.83,0x16739b], [.11,.85,0x1b9cc5], [.14,.77,0x3fc2e6],
      [.56,.68,0x84e1f4], [.75,.63,0xc6f8ff], [.84,.39,0xe2ffff],
      [1,.21,0xf3faff]
    ],
    floe: [
      [0,.95,0x519abd], [.54,.91,0x8eddee], [.72,.9,0xcaf4ff],
      [.94,.83,0xf4fbff], [1,.49,0xeaf5ff]
    ],
    coast: [
      [0,.9,0x294453], [.31,.84,0x595c5e], [.63,.79,0x9c8a77],
      [.76,.67,0xd1b793], [.96,.61,0x98a464], [1,.42,0xa4a96b]
    ],
    tundra: [
      [0,.83,0x33404e], [.34,.87,0x5e6671], [.69,.74,0x716c72],
      [.78,.68,0xadc4d2], [.91,.63,0xeaf7ff], [1,.38,0xffffff]
    ],
    basalt: [
      [0,.86,0x161b29], [.08,.81,0x26202b], [.19,.76,0x43313b],
      [.27,.72,0x53444e], [.37,.73,0x4f4546], [.44,.61,0x302a31],
      [.53,.59,0x4d4647], [.79,.46,0x4c3a40], [.83,.41,0x4a3836],
      [.93,.35,0x62382e], [1,.22,0x91634f]
    ],
    volcano: [
      [0,.94,0x291e2a], [.12,.78,0x35212e], [.35,.51,0x49303c],
      [.60,.33,0x4d3137], [.82,.21,0x5b2c2d], [.95,.14,0x902925],
      [1,.12,0xff5824], [.95,.09,0xffb231]
    ]
  };

  function leafFan(m, size, color, q, count = 11) {
    // Two sections of a curved, folded blade. Indexed ribs need eight
    // vertices (compared to twelve for a pair of angular folds).
    for (let i = 0; i < count; i++) {
      const leaf = m.at(0, 0, 0, i * 2.39996);
      const reach = size * q(0.48, 1.34);
      const rise = size * q(0.54, 1.08);
      const light = tint(color, q(0.77, 1.22));
      const bend = q(-0.2, 0.2) * size, end = rise + size * q(-0.76, 0.49);
      const width = size * q(0.091, 0.24);
      const arch = .37 * rise + .16 * (rise - end);
      const rib = (t, dir, spread) => {
        const x = t * t * bend + dir * width * spread;
        const y = t * end + 4 * arch * t * (1 - t) - Math.abs(dir) * width * .39;
        const slope = (end + 4 * arch * (1 - 2 * t)) / reach;
        const nx = dir * .46;
        const k = 1 / Math.sqrt(1 + nx * nx + slope * slope);
        const c = tint(light, (.44 + .81 * t) * (1 - .16 * Math.abs(dir)));
        return leaf.vertex([x, y, t * reach], [nx * k, k, -slope * k], c, M.leaf);
      };
      const base = rib(0, 0, 0);
      for (const dir of [-1, 0, 1]) rib(.33, dir, .82);
      for (const dir of [-1, 0, 1]) rib(.71, dir, .69);
      const tip = rib(1, 0, 0);
      for (let j = 0; j < 2; j++) {
        const a = base + j + 1, b = a + 3;
        leaf.batch.face(base, a, a + 1);
        leaf.batch.face(a, b, b + 1);
        leaf.batch.face(a, b + 1, a + 1);
        leaf.batch.face(b, tip, b + 1);
      }
    }
  }

  // An outward-facing cluster, with a folded rim. These small irregular
  // crowns also break up the skyline of the riverside trees in town.
  function bough(m, x, y, z, width, height, angle, color, material = M.leaf) {
    const s = Math.sin(angle), c = Math.cos(angle);
    const vertex = (u, v, w, mul) => {
      const k = 1 / Math.hypot(u, v, w);
      const a = c * u + s * w, b = c * w - s * u;
      return m.vertex([x + width * a, y + height * v, z + width * b],
        [k * a, k * v, k * b], tint(color, mul), material);
    };
    const i = vertex(0, .05, .96, .91);
    vertex(-.99, -.16, .08, .68);
    vertex(-.53, .87, .33, 1.11);
    vertex(.33, 1.08, .11, 1.29);
    vertex(.94, .19, .23, .95);
    vertex(.54, -.73, .04, .6);
    vertex(-.52, -.86, .21, .53);
    for (let k = 0; k < 6; k++) {
      const a = i + k + 1, b = i + 1 + (k + 1) % 6;
      m.batch.face(i, b, a);
    }
  }

  function canopy(m, size, color, q, detail = 0) {
    const n = detail ? 8 : 6;
    const rings = [[], [], []];
    for (let i = 0; i < n; i++) {
      const t = (TAU * i) / n;
      const r = q(0.68, 1.04) * size;
      const x = r * Math.cos(t),
        z = r * Math.sin(t);
      const c = tint(color, q(0.83, 1.14));
      rings[0].push([x * 0.66, -size * q(0.24, 0.5), z * 0.66, tint(c, 0.4)]);
      rings[1].push([x, size * q(-0.1, 0.22), z, tint(c, 0.83)]);
      rings[2].push([x * 0.69, size * q(0.19, 0.62), z * 0.69, tint(c, 1.22)]);
    }
    m.skin(rings, M.leaf);
    m.cap(rings[2], [0, size * 0.68, 0, tint(color, 1.48)], M.leaf);
    m.cap(rings[0], [0, -size * 0.54, 0, tint(color, 0.26)], M.leaf, true);
    for (let i = 0; i < n; i++) {
      const [x, y, z, c] = rings[1][i];
      const lift = q(-.29, .36);
      if (i % (detail || size >= 2.45 ? 2 : 3)) continue;
      const r = size * (.38 + .071 * Math.sin(i * 4.37 + x));
      bough(m, x * .87, y + size * lift, z * .87, r * 1.27, r,
        Math.atan2(x, z), tint(c, 1.09 + .37 * lift));
    }
    if (detail) leafFan(m.at(0, size * .36, 0), size * .57, color, q, 7);
  }

  function vines(m, q, length) {
    for (let i = 0; i < 4; i++) {
      const l = length * q(0.38, 1),
        x = q(-0.64, 0.64);
      const c = mix(0x22472a, 0x7ca72f, q());
      const z = q(0.05, 0.4);
      const drift = q(-0.22, 0.22);
      m.tri(
        [x + 0.24, 0.62, 0, c],
        [x - 0.24, 0.62, 0, c],
        [x + drift, -l, z, tint(c, 0.59)],
        null,
        M.leaf,
      );
      for (let j = 1; j <= 4; j++) {
        const t = j / 5,
          s = x + drift * t,
          y = -l * t;
        const width = (j % 2 ? -1 : 1) * (0.54 - t * 0.25);
        m.tri(
          [s, y + 0.24, z * t, c],
          [s + width, y - 0.23, z * t + 0.19, tint(c, 1.29)],
          [s, y - 0.08, z * t, tint(c, 0.64)],
          null,
          M.leaf,
        );
      }
    }
  }

  function parasol(m, color) {
    m.rod([0, -1.2, 0], [0, 2.98, 0], 0.075, 0.061, 0x966841, M.wood, 6, true);
    const edge = (i, h) => [1.73 * Math.cos((TAU * i) / 12), h, 1.73 * Math.sin((TAU * i) / 12)];
    for (let i = 0; i < 12; i++) {
      const c = i % 2 ? 0xfff4e1 : color;
      m.tri([0, 2.93, 0], edge(i + 1, 2.27), edge(i, 2.27), c, M.fabric);
      m.quad(edge(i, 2.27), edge(i + 1, 2.27), edge(i + 1, 2.02), edge(i, 2.02), c, M.fabric);
    }
    for (const dir of [-1, 1]) {
      const chair = m.at(dir * 0.84, 0, 0.37, dir * 0.15);
      chair.box(0, 0.27, 0, 0.68, 0.13, 1.52, 0xffeee0, M.paint);
      chair.quad(
        [-0.34, 0.29, -0.39],
        [0.34, 0.29, -0.39],
        [0.34, 0.82, -0.84],
        [-0.34, 0.82, -0.84],
        color,
        M.fabric,
      );
      for (const z of [-0.49, 0.51]) chair.box(0, -0.08, z, 0.63, 0.69, 0.096, 0xa97642, M.wood);
    }
  }

  function palm(m, h, q, close = false) {
    const x = h * q(0.15, 0.43);
    const r = Math.min(0.38, 0.026 * h);
    m.turn(
      [
        [0, r * 1.52, 0x573f2d],
        [h * 0.09, r, 0x87674b, x * 0.04],
        [h * 0.5, r * 0.79, 0xad875c, x * 0.68],
        [h * 0.85, r * 0.67, 0x9b7546, x * 0.97],
        [h, r * 0.78, 0x5a622e, x],
      ],
      7,
      M.wood,
      true,
      false,
    );
    if (close) for (let j=0; j<4; j++) {
      const fruit=m.at(x,h,0,j*1.57).at(0,-.43,.31);
      fruit.turn([[-.21,.094,0x473b20],[0,.21,0x80742e],[.27,.12,0x99a343]],5,M.leaf);
    }
    const n = close ? 15 : 10;
    for (let i = 0; i < n; i++) {
      const frond = m.at(x, h, 0, (TAU * i) / n + q(-0.18, 0.18));
      const len = h * q(0.37, 0.59),
        rise = q(0.29, 0.48);
      const dip = i % 3 === 0 ? q(0.03, 0.25) : i % 3 === 1 ? q(-0.31, -0.1) : q(-0.65, -0.42);
      const color = mix(0x176642, 0x98b92d, q(0.18, 0.95));
      const steps = close ? 6 : 4;
      for (let j = 0; j < steps; j++) {
        const point = (t, edge) => {
          const fade = Math.sin(Math.PI * (0.025 + 0.95 * t));
          const width = (0.033 + 0.12 * fade) * len;
          const y = len * (rise * 4 * t * (1 - t) + dip * t) - Math.abs(edge) * width * 0.7;
          return [
            edge * width + len * 0.11 * t * t,
            y,
            t * len,
            tint(color, 0.52 + 0.61 * t + 0.14 * edge),
          ];
        };
        const a = j / steps,
          b = (j + 1) / steps;
        const tip = Math.min(1.033, b + (close ? .056 : .034));
        const base = a + (close ? .084 : .052);
        for (const side of [-1, 1]) {
          const rib = point(a, 0), end = point(b, 0), outer = point(tip, side);
          const shoulder = point(base, side * (.72 + .26 * Math.cos(j * 3.4 + i)));
          if (side > 0) frond.quad(rib, end, outer, shoulder, null, M.leaf);
          else frond.quad(rib, shoulder, outer, end, null, M.leaf);
          if (close && j > 0 && j < steps - 1) {
            const finger = point(base + .036, side * 1.27);
            finger[1] -= len * .055;
            frond.tri(shoulder, finger, point(a + .042, side * .24), null, M.leaf);
          }
        }
      }
    }
  }

  function mangrove(m, h, q, close) {
    const wood = 0x60432f;
    const hinge = [h * 0.04, h * 0.35, 0];
    const apex = [-h * 0.14, h * 0.86, 0];
    m.rod(hinge, apex, h * 0.057, h * 0.033, wood, M.wood, 6);
    for (let i = 0; i < 7; i++) {
      const b = m.at(0, 0, 0, (TAU * i) / 7);
      const knee = [h * q(0.11, 0.2), h * q(0.19, 0.36), 0],
        ankle = [h * q(0.24, 0.39), -2, 0];
      b.rod([0, h * 0.46, 0], knee, h * 0.03, h * 0.019, wood, M.wood, 4);
      b.rod(knee, ankle, h * 0.022, 0.06, wood, M.wood, 4);
      if (close) b.rod(knee, [knee[0] * 0.91, -2, h * 0.14], h * 0.013, 0.045, wood, M.wood, 4);
      if (i % 2 === 0) {
        const limb = [h * 0.29, h * q(0.78, 0.97), 0];
        b.rod([0, h * 0.56, 0], limb, h * 0.035, h * 0.015, wood, M.wood, 4);
        const twig = b.at(...limb);
        canopy(twig, h * 0.31, mix(0x326532, 0x728d35, q()), q, close);
        if (i % 4 === 0)
          canopy(twig.at(h * 0.11, h * 0.13, -h * 0.11), h * 0.21, mix(0x397838, 0x73982c, q()), q);
      }
    }
    canopy(m.at(...apex), h * 0.42, 0x488735, q, close);
  }

  // Boughs fan out from a shared core. Their drooping ends and the
  // shorter forks between them form a broken outline even from below.
  function whorl(m, hub, row, detail, material = M.leaf) {
    const n = row.length;
    const root = m.vertex(hub, [0, 1, 0], hub[3], material);
    const step = detail ? 4 : 2;
    for (let i = 0; i < n; ++i) {
      const tip = row[i], next = row[(i + 1) % n];
      const x = tip[0] - hub[0], z = tip[2] - hub[2], drop = tip[1] - hub[1];
      const radius = Math.max(.001, Math.hypot(x, z));
      const lean = Math.sin(i * 7.923 + radius * 2.67 + tip[1]);
      const vertex = (u, v, t, light) => {
        const dx = x * u + (next[0] - hub[0]) * v;
        const dz = z * u + (next[2] - hub[2]) * v;
        const up = radius * (.86 - .63 * t);
        const inv = 1 / Math.hypot(dx, up, dz);
        return m.vertex([hub[0] + dx, hub[1] + t * drop, hub[2] + dz],
          [dx * inv, up * inv, dz * inv], tint(tip[3], light), material);
      };
      const a = vertex(1.11 + .089 * lean, 0, 1.01 + .086 * lean, .81);
      const b = root + 1 + (i + 1) % n * step;
      if (detail) {
        // A raised ridge, a lower, uneven side shoot and a notch back
        // into the crown. Each ridge is shared by four triangles.
        const ridge = vertex(.51, .09, .38, 1.39);
        const tine = vertex(.62, .35, .89 - .076 * lean, 1.05);
        const notch = vertex(.18, .46, .64, .69);
        m.batch.face(root, ridge, a);
        m.batch.face(a, ridge, tine);
        m.batch.face(tine, ridge, notch);
        m.batch.face(notch, ridge, root);
        m.batch.face(root, b, notch);
      } else {
        const notch = vertex(.35, .36, .66 - .065 * lean, .97);
        m.batch.face(root, notch, a);
        m.batch.face(root, b, notch);
      }
    }
  }

  function pine(m, h, q, frost) {
    m.rod([0, 0, 0], [0, h * 0.85, 0], h * 0.034, h * 0.012, 0x573f30, M.wood, 4);
    const color = mix(0x164537, 0x498456, q());
    const tiers = h > 8 ? 5 : 3;
    for (let j = 0; j < tiers; j++) {
      const a = j / tiers;
      const y = h * (0.15 + 0.67 * a),
        r = h * q(0.165, 0.23) * (1 - 0.69 * a);
      const apex = [0, Math.min(h, y + h * 0.33), 0, tint(color, 1.24)];
      const row = [];
      const n = h > 8 ? 10 : 7;
      for (let i = 0; i < n; i++) {
        const ang = TAU * (i / n + 0.094 * j);
        const length = i % 2 ? r : r * 0.76;
        row.push([
          Math.cos(ang) * length,
          y + h * q(-0.05, 0.05),
          Math.sin(ang) * length,
          tint(color, q(0.48, 0.84)),
        ]);
      }
      if (h > 6) {
        for (let i = 0; i < n; i += 2) {
          const [x, v, z] = row[i];
          row[i] = [x * 1.43, v - h * q(0.013, 0.072), z * 1.43, tint(color, 0.73)];
        }
      }
      whorl(m, apex, row, h > 8 && (j & 1) === 0);
      if (frost && j >= tiers - 2) {
        const tips = row.map(([x, v, z]) => [x * 0.79, v + h * 0.109, z * 0.79, 0xbbcee0]);
        m.cap(tips, [0, apex[1] + h * 0.022, 0, 0xf5fbff], M.snow);
      }
    }
  }

  // The lava follows the actual rock mesh, including its lip and bulges.
  function lavaFlow(m, rows, at, width) {
    const n = rows[0].length;
    const section = rows.slice().reverse();
    let previous;
    for (let j = 0; j < section.length; j++) {
      const row = section[j],
        p = row[at];
      const u = row[(at + 1) % n],
        v = row[(at + n - 1) % n];
      const len = Math.hypot(u[0] - v[0], u[2] - v[2]);
      const dx = (u[0] - v[0]) / len,
        dz = (u[2] - v[2]) / len;
      const w = width * (1 + (j / section.length) ** 3);
      const line = [-1, -0.72, -0.3, 0, 0.33, 0.79, 1].map((t, i) => {
        const k = 0.44 - Math.abs(t) ** 2 * 0.38;
        return [
          p[0] + k * dz + t * w * dx,
          p[1],
          p[2] - k * dx + t * w * dz,
          i % 2 ? 0xffc534 : 0xb52608,
        ];
      });
      if (previous) {
        for (let i = 1; i < line.length; i++) {
          m.quad(previous[i - 1], previous[i], line[i], line[i - 1], null, M.lava);
        }
      }
      previous = line;
    }
  }

  function waterfall(m, rows, r, q) {
    const lip = rows[7][Math.round(rows[0].length / 4)];
    const end = r * 1.03;
    const width = r * q(0.064, 0.12);
    // Carry the brink back into the cliff even where a deep vertical crack
    // passes across the opening.
    const shelf = m.at(lip[0], lip[1], lip[2] - 0.2 * r);
    shelf.turn(
      [
        [-r * 0.23, width * 1.81, 0x35485a, 0, 0, 2.4],
        [-r * 0.07, width * 2.35, 0x374b56, 0, 0, 1.66],
        [0.01, width * 1.58, 0x687d81, 0, 0, 1.79],
      ],
      9,
      M.rock,
      false,
    );
    // Narrow strands spill off the lip in a parabola, separate on descent
    // and fan out just before impact. Material 12 carries the moving foam.
    for (let i = -10; i <= 10; i++) {
      const gap = Math.abs(i) > 7 ? 0.012 : -0.011;
      const fall = q(0.95, 1.04),
        drift = q(-0.08, 0.08);
      const color = mix(0x5c9db6, 0xeafaff, q(0.15, 1));
      const point = (t, u) => {
        const v = t * t;
        const x = lip[0] + width * (u * (0.87 + 0.85 * v) + drift * v);
        const y = lip[1] * (1 - v) - 1.9 * v;
        const z = lip[2] - 0.5 + (end - lip[2] + 0.5) * fall * (1 - (1 - t) ** 3) + v * 0.92;
        return [x, y, z, mix(color, 0xf7ffff, v * 0.87)];
      };
      for (let j = 0; j < 11; j++) {
        const a = i / 10 + gap,
          b = (i + 1) / 10 - gap;
        const start = j / 11,
          stop = (j + 1) / 11;
        m.quad(point(start, a), point(stop, a), point(stop, b), point(start, b), null, M.falls);
      }
    }
    for (let i = 0; i < 38; i++) {
      const x = lip[0] + q(-1.65, 1.65) * width;
      const z = end + q(-1, 1.84);
      m.tri(
        [x - 0.47, -0.25, z],
        [x + 0.54, -0.22, z + 0.28],
        [x + q(-1, 1), q(0.5, 2.1), z + 0.34],
        0xcce8f4,
        M.falls,
      );
    }
  }

  // Build outcrops from the actual waterline, within the reserved island
  // footprint. A separate seed keeps trees, houses and shipping lanes stable.
  function reef(m, ring, r, h, type, lod) {
    const pick = kit.stream(Math.round(m.x*971 + m.z*2321));
    const frozen = ["floe","ice","tundra","fjord"].includes(type);
    const hot = type==="basalt" || type==="volcano";
    const sand = type==="coral" || type==="dunes";
    const rock = frozen ? 0x5bb4ce : hot ? 0x392c39 : sand ? 0xad8252 :
      type==="canyon" ? 0xac5234 : type==="karst" ? 0x4c5f6d : 0x62615b;
    const sun = frozen ? 0xe7fbff : hot ? 0x715658 : sand ? 0xffdc92 :
      type==="karst" ? 0xa2ac9e : tint(rock,1.42);
    const clumps = lod ? 3 + lod * 2 : 2;
    for (let j=0; j<clumps; j++) {
      const [x,,z] = ring[Math.floor((j+pick(.05,.95))*ring.length/clumps)];
      const root = m.at(x,0,z,Math.atan2(x,z));
      const size = Math.min(r*.109,2.65)*pick(.52,1);
      const tall = Math.min(7,h*.46)*pick(.47,1.13);
      for (let k=0; k<=lod; k++) {
        const a = size*(1-.23*k), b = tall*(1-.31*k);
        const point = root.at((k===1 ? 1 : k===2 ? -1 : 0)*size*.94,0,-a*.16,pick(-.32,.32));
        point.turn([
          [-1.4,a,tint(rock,.44),0,0,.68],
          [.16*b,a*.94,tint(rock,.76),0,.05*a,.72],
          [.78*b,a*.77,rock,.11*a,-.14*a,.63],
          [b,a*pick(.22,.62),sun,.23*a,-.25*a,.59]
        ],hot ? 6 : 5, frozen ? M.ice : M.rock,false);
        if (!k && lod && !frozen && !hot && type!=="canyon") {
          leafFan(point.at(.23*a,b-.17,-.25*a),a*.59,sand ? 0xb7af4e : 0x6a8c32,pick,6);
        }
      }
    }
  }

  function dune(m, r, h, q, lod) {
    // Windward slope, a sinuous crest line, and a steeper lee slip face.
    // A cross-section grid keeps long dunes from reading as conical hills.
    const phase = q(0, TAU),
      skew = q(0.18, 0.47);
    const s = m.at(0, 0, 0, q(-1.55, 1.55));
    const lanes = lod ? 27 : 14,
      steps = lod ? 16 : 8;
    const sand = mix(0xe69d47, 0xf6bb62, q());
    const point = (v, u) => {
      const side = Math.sqrt(1 - 0.992 * v * v);
      const wave = Math.sin(v * 4 + phase) * 0.16;
      const peak = skew + wave;
      const fraction = u < 0 ? 1 + u : 1 - u;
      const x = r * 0.88 * side * (peak * fraction + u);
      const fade = u < 0 ? fraction ** 1.47 : fraction ** 0.86;
      const y = h * (1 - v * v) ** 0.87 * fade * (1 + 0.14 * Math.cos(v * 6 + phase)) - 0.72;
      const color = mix(tint(sand, u < 0 ? 0.98 : 0.82), 0xffe79a, fade ** 1.37);
      return [x, y, r * v * 0.98, color];
    };
    for (let j = 0; j < lanes; j++) {
      const a = (j * 2) / lanes - 1,
        b = ((j + 1) * 2) / lanes - 1;
      for (let i = 0; i < steps; i++) {
        const u = (i * 2) / steps - 1,
          v = ((i + 1) * 2) / steps - 1;
        s.quad(point(a, u), point(b, u), point(b, v), point(a, v), null, M.sand);
      }
    }
    const ring = Array.from({ length: 18 }, (_, i) => [
      0.81 * r * Math.cos((i * TAU) / 18),
      0,
      0.91 * r * Math.sin((i * TAU) / 18),
    ]);
    s.batch.shoreline(s, ring, r, lod);
    reef(s,ring,r,h,"dunes",lod);
    s.batch.outcrop?.(s,"dunes",r,h,lod,null,null,point);
    if (!lod || r < 11) return;
    const oasis = q() < 0.36;
    for (let i = 0; i < 8; i++) {
      const [x, y, z] = point(q(-0.57, 0.57), q(-0.69, -0.32));
      const p = s.at(x, y - 0.22, z, q(0, TAU));
      if (oasis && i < 3) palm(p, q(5, 8), q);
      else leafFan(p, q(0.6, 1.6), mix(0x787732, 0xa9a74b, q()), q, 8);
    }
  }

  function terrain(m, type, r, h, q, lod = 1) {
    if (type === "dunes") return dune(m, r, h, q, lod);
    const ice = type === "ice" || type === "floe";
    const karst = type === "karst";
    const angular = ice || karst || type === "basalt" || type === "canyon" || type === "fjord";
    const sections = ice ? 9 + 2 * lod : karst ? 19 + 12 * lod : 13 + 8 * lod;
    const profile = profiles[type];
    const count = profile.length;
    const phase = q(0, TAU),
      phase2 = q(0, TAU);
    const columns = Array.from({ length: sections }, (_, i) => {
      const t = (TAU * i) / sections;
      const ridge = 0.083 * Math.sin(3 * t + phase) + 0.048 * Math.cos(5 * t + phase2);
      const crack = q() < 0.18 ? q(karst ? 0.62 : 0.8, 0.87) : q(0.94, 1.08);
      const height = ice ? q(0.7, 1.16) : 1 + (karst ? 0.136 : 0.067) * Math.sin(3 * t + phase2);
      return { t, ridge, crack, height, value: q(0.89, 1.12) * crack };
    });

    const rows = [];
    const lean = ice ? 0.19 : q(-0.17, 0.17);
    const taper = karst ? q(-0.28, 0.19) : type === "canyon" ? q(-0.42, 0.37) : 0;
    const depth = karst ? q(0.6, 1) : 1;
    for (let j = -1; j < count; j++) {
      const [y, radius, color] = profile[Math.max(0, j)];
      const row = [];
      for (const col of columns) {
        const { t, ridge, crack, height, value } = col;
        const tilt = Math.sin(2 * t + phase2) * 0.027 * y;
        let v = y * height + tilt + q(-0.022, 0.022) * y;
        if (type === "canyon") v = y + 0.3 * tilt;
        const wrinkle = Math.cos(7 * t + phase + y * 2.7) * 0.043 + q(-0.029, 0.029);
        const rho = Math.min(0.968, radius * (1 + ridge + wrinkle + taper * y) * crack);
        const x = r * (rho * Math.cos(t) * depth + lean * y * y);
        const z = r * rho * Math.sin(t);
        const elevation = j < 0 ? -3 : h * v;
        let c = tint(color, value * q(0.9, 1.07));
        if (ice) c = mix(c, 0xecfeff, q(0.02, 0.23));
        if (karst && j >= 3 && j < count - 2) {
          const seam = 0.52 * Math.sin(4 * t + phase + y * 6) + 0.24 * Math.cos(t * 9);
          c = mix(c, 0x274424, Math.min(0.88, Math.max(0, (y - 0.39) * 1.4 + seam)));
        }
        row.push([x, elevation, z, c]);
      }
      rows.push(row);
    }
    const material = ice ? M.ice : type === "coral" ? M.sand : M.rock;
    m.batch.shoreline(m, rows[1], r, lod);
    reef(m,rows[1],r,h,type,lod);
    // Extrude broken buttresses on the steep faces. Reuse vertices at
    // the edges so the pale seam and shaded split meet the cliff exactly.
    if (angular && type !== "floe") {
      for (let i=0; i<sections-1; i+=lod ? 3 : 5) {
        const from = 2, to = count-1;
        const ridge = [];
        for (let j=from; j<=to; j++) {
          const a=rows[j][i], b=rows[j][i+1];
          const v=(j-from)/(to-from), reach=1+.14*Math.sin(Math.PI*v);
          const shade=ice ? 0x77daef : karst ? 0x45535e : tint(a[3],.65);
          ridge.push([(a[0]*.63+b[0]*.37)*reach, a[1]*.63+b[1]*.37,
            (a[2]*.63+b[2]*.37)*reach, mix(shade,b[3],.22)]);
          if (j>from) {
            const tip=ridge.at(-1), prev=ridge.at(-2);
            m.quad(rows[j-1][i],a,tip,prev,null,material);
            m.quad(prev,tip,b,rows[j-1][i+1],null,material);
          }
        }
      }
    }
    m.skin(rows, material, !angular);
    const crest = [r * lean, h * profile.at(-1)[0], 0, profile.at(-1)[2]];
    const snowy = type === "tundra" || type === "floe" || type === "fjord";
    m.cap(rows.at(-1), crest, type === "volcano" ? M.lava : snowy ? M.snow : material);
    m.batch.outcrop?.(m,type,r,h,lod,rows,crest);
    if (type === "volcano") {
      for (let k = 0; k < sections; k += 4) lavaFlow(m, rows, k, r * 0.012);
      return m.at(crest[0], crest[1], crest[2]);
    }
    if (!lod) return;

    const choose = (row) => row[Math.floor(q(0, sections))];
    const spot = (i, offset = 0) => {
      const [x, y, z] = choose(rows[i]);
      return m.at(x, y + offset, z, Math.atan2(x, z));
    };

    if (karst) {
      for (let i = 0; i < 7 * lod + 10; i++) {
        const j = [4, 5, 9, count - 2, count][i % 5];
        const branch = spot(j);
        const size = Math.min(2.62, r * q(0.057, 0.127));
        const c = mix(0x133b29, 0x7eaa39, q(0.09, 0.77));
        canopy(branch, size, c, q, i % 3 !== 2);
        if (i % 2 === 0)
          canopy(branch.at(size * 0.84, size * 0.25, -0.16 * size), size * 0.68, tint(c, 1.12), q);
        if (i % 3 === 0) vines(branch.at(0, 0, size * 0.49), q, q(0.81, 3.8));
      }
      for (let i = 0; i < sections; i++) {
        const [x, y, z] = rows[Math.floor(q(2.6, 6.8))][i];
        if (z < -r * 0.2 || q() < 0.24) continue;
        const b = m.at(x, y - 0.25, z, Math.atan2(x, z));
        leafFan(b, Math.min(2.48, r * q(0.057, 0.153)), mix(0x205832, 0x97be43, q(0.14, 0.83)), q);
      }
      const [x, y, z] = rows[5][Math.floor(sections * q(0.18, 0.34))];
      const grove = m.at(x, y - 0.28, z, Math.atan2(x, z));
      palm(grove.at(0, 0, 0, q(-1.5, -0.26)), q(5, 9), q, true);
      palm(grove.at(-1.24, -0.56, -0.56, q(-2.87, -1.9)), q(4.4, 8), q, lod === 2);
      if (lod === 2) palm(spot(count - 2, -0.4).at(0, 0, 0, -1.23), q(6, 10), q, true);
    }
    if (type === "mangrove") {
      for (let i = 0; i < 2 + lod; i++) {
        mangrove(spot(i % 2 ? 2 : 4, -0.54), q(5.2, 10.6), q, lod === 2);
      }
      for (let i = 0; i < 8; i++) {
        leafFan(spot(2, -0.25), q(0.62, 1.41), mix(0x476525, 0x839934, q()), q, 6);
      }
    }
    if (type === "coral") {
      for (let i = 0; i < 5 + lod * 4; i++) {
        canopy(spot(6), q(1.2, 2.4), mix(0x309443, 0x96a828, q()), q, 1);
      }
      for (let i = 0; i < lod * 2 + 2; i++) {
        palm(spot(i % 2 ? 5 : 7, -0.46).at(0, 0, 0, q(-2.2, -0.91)), q(7, 13), q, lod === 2);
      }
      if (lod === 2 || q() < 0.33) {
        const p = rows[4][Math.floor(sections * q(0.13, 0.35))];
        parasol(m.at(p[0], p[1], p[2], Math.atan2(p[0], p[2])), q() < 0.5 ? 0x0d90c2 : 0xe65737);
      }
    }
    if (ice) {
      // Wind-packed ridges break the edges of otherwise level floes. The
      // blue underside shows through at the tilted faces of each shard.
      const floe = type === "floe";
      for (let j = 0; j < (floe ? 7 : 4); j++) {
        const [x, y, z] = choose(rows[floe ? 4 : 2]);
        const cluster = m.at(x * 0.91, y - 0.29, z * 0.91, q(0, TAU));
        const size = r * q(0.052, 0.109);
        for (let i = 0; i < 3; i++) {
          const a = cluster.at(size * q(-0.78, 0.78), 0, size * q(-0.72, 0.72), q(0, TAU));
          const h = size * q(0.48, floe ? 1.11 : 2.43);
          a.turn(
            [
              [-2.2, size * 0.5, 0x348ab3],
              [h * 0.46, size * 0.56, 0x80d6eb, size * 0.14, 0, 0.7],
              [h, size * 0.35, 0xdaf6ff, size * 0.52, size * 0.12, 0.51],
            ],
            5,
            M.ice,
            false,
          );
        }
      }
    }
    if (type === "pine" || type === "fjord") {
      const alpine = type === "fjord";
      const n = alpine ? lod * 4 : lod * 12 + 4;
      for (let i = 0; i < n; i++) {
        const row = alpine ? (i % 2 ? 3 : 6) : (i % 4) + 5;
        pine(spot(row, -0.53), q(4.4, 12.7), q, alpine);
      }
      if (alpine && lod === 2) {
        waterfall(m, rows, r, q);
      }
    }
    if (type === "basalt") {
      for (let i = 0; i < sections; i++) {
        const [x, , z] = rows[3][i];
        const radius = r * q(0.077, 0.125);
        const col = tint(0x514249, q(0.64, 1.19));
        const top = h * q(0.22, 0.62);
        m.at(x, 0, z).turn(
          [
            [-2, radius, 0x271f2c],
            [top, radius, col],
            [top + 0.2, radius * 0.92, tint(col, 1.5)],
          ],
          6,
          M.rock,
          false,
        );
      }
      if (lod === 2) lavaFlow(m, rows, Math.floor(sections / 4), r * 0.055);
    }
    if (type === "canyon") {
      for (let i = 0; i < 3; i++) {
        const c = spot(i ? 4 : count, -0.4);
        const tall = q(2, 5);
        c.rod([0, 0, 0], [0, tall, 0], 0.26, 0.2, 0x4f743c, M.leaf, 7, true);
        for (const side of [-1, 1]) {
          const joint = [side * 0.65, tall * q(0.4, 0.59), 0];
          c.rod([0, joint[1] - 0.3, 0], joint, 0.19, 0.16, 0x426733, M.leaf);
          c.rod(joint, [joint[0], joint[1] + q(0.5, 1.2), 0], 0.17, 0.13, 0x628041, M.leaf, 6, true);
        }
      }
    }

    // Talus, stranded coral and broken ice at the intertidal edge.
    if (type !== "mangrove" && type !== "floe") {
      for (let i = 0; i < lod * 5; i++) {
        const s = spot(1),
          d = q(0.42, Math.min(2.4, 0.115 * r));
        const c = ice ? 0xaaf2ff : type === "coral" ? 0xcbb48c : profile[3][2];
        s.turn(
          [
            [-1, d * 0.8, tint(c, 0.39)],
            [d * 0.37, d, tint(c, 0.64)],
            [d * 0.92, d * 0.51, c, d * 0.15, d * 0.26],
          ],
          6,
          ice ? M.ice : M.rock,
          false,
        );
      }
    }
  }

  function arch(m, span, q, type) {
    const lush = type === "karst",
      ice = type === "ice";
    const stone = lush ? 0x968b76 : ice ? 0xb6edff : 0xd89558;
    const top = lush ? 0x547b36 : ice ? 0xf3fcff : 0xffd079;
    const rows = [];
    // Arch sections use +X as their axis. Their elliptical underside keeps
    // the centre high and merges into the shoulders of the two flanking stacks.
    for (let j = 0; j <= 38; j++) {
      const x = ((2 * j) / 38 - 1) * span;
      const f = x / span;
      // Even an oblique approach to a shoulder needs ten metres of headroom.
      const base = Math.max(11.25, 18.7 - 12.7 * Math.abs(f) ** 1.78 + 0.62 * Math.sin(f * 3.1));
      const crown = 22.8 + 1.55 * Math.sin(f * 4) + f * f * 2.7 + q(-0.9, 0.9);
      const depth = 5 + f * f * 5 + q(-0.55, 0.55);
      const row = [];
      for (let k = 0; k < 17; k++) {
        const t = (TAU * k) / 17;
        const y = base + (crown - base) * (0.5 + 0.5 * Math.sin(t));
        const z = (Math.cos(t) * depth + 1.35 * Math.sin(3.1 * f)) * q(0.91, 1.09);
        const color = Math.sin(t) > 0.54 ? top : tint(stone, 0.84 + 0.24 * Math.sin(t));
        row.push([x, y + q(-0.72, 0.72), z, tint(color, q(0.76, 1.16))]);
      }
      rows.push(row);
      if (ice && j % 2 === 0) {
        const tip = row[13];
        const len = Math.min(q(0.63, 2.42), tip[1] - 10.5);
        if (len > 0) m.rod(tip.slice(0, 3), [x, tip[1] - len, tip[2]], 0.42, 0.022, 0xb6f8ff, M.ice, 5);
      }
      if (lush && j % 2 === 0) {
        canopy(m.at(x, crown - 0.11, 0), q(1.4, 3.8), mix(0x356330, 0x8bad3b, q()), q, 1);
        for (const dir of [-1, 1]) {
          const p = m.at(x, crown - 1.6, dir * depth * 0.83, dir < 0 ? Math.PI : 0);
          canopy(p, q(0.86, 2.48), mix(0x306133, 0x77903c, q()), q, 1);
          vines(p, q, q(0.8, 5.6));
        }
      }
    }
    const material = ice ? M.ice : M.rock;
    m.skin(rows, material, false);
    for (let i=1; i<rows.length-1; i+=2) {
      for (const k of [1,8,12,15]) {
        const [x,y,z] = rows[i][k];
        const d = .66+.31*Math.cos(i*4.4+k);
        const len = Math.min(Math.max(0,y-10.6),d*(ice ? 2.91 : 1.77));
        if (len < .12) continue;
        m.at(x,y,z).turn([[-len,d*.19,tint(stone,.54),0,d*.29],
          [-len*.27,d,tint(stone,.81)],[.76,d*.63,stone]],5,material,false);
      }
    }
    m.cap(rows[0], [-span, 16, 0, stone], material, true);
    m.cap(rows.at(-1), [span, 16, 0, stone], material);
    if (lush) {
      for (const f of [-0.78, -0.67, 0.43]) {
        const p = rows[Math.round(19 + 19 * f)][4];
        palm(m.at(p[0], p[1] - 0.45, p[2], q(0, TAU)), q(5.4, 8.7), q, true);
      }
    }
  }

  Object.assign(kit, { terrain, arch, palm, canopy, pine, bough, whorl });
})();
