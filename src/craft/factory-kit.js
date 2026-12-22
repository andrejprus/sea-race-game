(() => {
  "use strict";

  // The final four items in every category are dedicated factory designs.
  // Work in the same local coordinates as the competition parts. Each
  // assembly is merged into the hull draw call when the loadout changes.
  const { palette: p, add, mix, mul } = SeaRace.craftTools;
  const up = [0, 1, 0],
    front = [0, 0, 1],
    aft = [0, 0, -1],
    sides = [-1, 1];
  const tau = 2 * Math.PI;
  SeaRace.craftTools.factoryKit = ({
    turned,
    hose,
    bolt,
    band,
    alloy,
    gold,
    copper,
    ice,
    cobalt,
    cyan,
    pink,
    violet,
    teal,
    amber,
    flange,
    block,
  }) => {
    const lacquer = [[0.87, 0.99, 0.14, 2], pink, teal, [0.33, 0.27, 0.68, 2]];
    const lamp = [
      [0.92, 1, 0.26, 5],
      [1, 0.31, 0.79, 5],
      [0.13, 0.92, 0.82, 5],
      [0.588, 0.529, 1, 5],
    ];
    const partners = [p.enamel, p.hull, cobalt, gold];
    const grid = (steps, fn) => Array.from({ length: steps + 1 }, (_, k) => fn(k / steps));
    const polar = (count, fn) => Array.from({ length: count }, (_, k) => fn((tau * k) / count, k));

    function engine(m, mount, i) {
      for (const s of sides) {
        const at = ([x, h, z]) => [s * (mount.engineX + x), mount.engineY + h, z];
        const side = [s, 0, 0],
          paint = lacquer[i];
        const panel = [
          [-0.12, 0.019, 0.182],
          [-0.12, 0.086, 0.328],
          [-0.12, 0.062, 0.722],
          [-0.12, -0.036, 0.984],
          [-0.12, -0.129, 0.814],
          [-0.12, -0.151, 0.339],
        ].map(at);
        m.extrude(panel, [s * 0.172, 0, 0], p.carbon, alloy);
        for (const z of [0.298, 0.781]) {
          m.tube(at([0.061, -0.092, z]), at([0.061, 0.014, z + 0.038]), 0.013, p.bright);
          bolt(m, at([0.071, -0.059, z]), side, 0.019);
        }
        if (i === 0) {
          // Axial intake housing with a shrouded belt drive.
          const center = at([0.095, 0.035, 0.275]);
          turned(
            m,
            center,
            front,
            [
              [0, 0.047],
              [0.076, 0.091],
              [0.126, 0.113],
              [0.344, 0.116],
              [0.418, 0.102],
              [0.453, 0.133],
              [0.51, 0.124],
              [0.51, 0.1],
              [0.476, 0.087],
            ],
            [alloy, p.metal, p.hull, paint, alloy, p.bright, paint, p.graphite, p.inset],
            18,
          );
          for (let j = 0; j < 4; j++)
            m.tube(
              at([0.095, 0.035, 0.435 + j * 0.043]),
              at([0.095, 0.035, 0.449 + j * 0.043]),
              0.123,
              j === 1 ? lamp[0] : alloy,
              16,
            );
          const outer = at([0.146, -0.07, 0.433]);
          flange(m, outer, side, 0.087, paint, p.bright);
          m.tube(at([0.07, 0.129, 0.444]), at([0.07, 0.129, 0.821]), 0.041, paint, 8, 0.014);
          for (let j = 0; j < 8; j++) {
            const a = (j * tau) / 8;
            m.tube(
              at([0.095, 0.035, 0.764]),
              at([0.095 + Math.sin(a) * 0.09, 0.035 + Math.cos(a) * 0.09, 0.771]),
              0.012,
              alloy,
              6,
              0.007,
            );
          }
        } else if (i === 1) {
          // Three individually plumbed turbines per bank.
          for (let k = 0; k < 3; k++) {
            const z = 0.331 + 0.199 * k,
              h = k === 1 ? 0.049 : -0.014,
              r = k === 1 ? 0.112 : 0.091;
            const root = at([0.043, h, z]);
            flange(m, root, side, r, k === 1 ? p.enamel : paint, lamp[1], 16);
            for (let j = 0; j < 6; j++) {
              const a = (j * tau) / 6;
              const pt = (t, radius) => at([0.074, h + Math.cos(t) * radius, z + Math.sin(t) * radius]);
              m.tube(pt(a, 0.012), pt(a + 0.57, 0.061), 0.01, p.bright, 6, 0.006);
            }
            bolt(m, at([0.084, h, z]), side, 0.019);
            hose(
              m,
              [
                [0.031, h - 0.033, z - 0.069],
                [0.114, h - 0.075, z - 0.061],
                [0.119, -0.137, z + 0.019],
                [0.064, -0.147, z + 0.049],
              ].map(at),
              0.021,
              copper,
            );
          }
          m.tube(at([0.007, 0.085, 0.276]), at([0.007, 0.079, 0.806]), 0.024, p.metal);
        } else if (i === 2) {
          block(m, at, 0.062, 0.068, 0.542, 0.166, 0.208, 0.418, p.enamel, cobalt);
          const mouth = at([0.063, 0.093, 0.78]);
          flange(m, mouth, front, 0.102, teal, ice, 12);
          m.tube(at([0.061, 0.092, 0.738]), mouth, 0.081, p.metal, 12, 0.097);
          for (let j = 0; j < 7; j++) {
            const z = 0.359 + j * 0.058;
            m.tube(at([0.15, -0.037, z]), at([0.15, 0.146, z + 0.017]), 0.012, j % 2 ? teal : p.bright);
          }
          for (const x of [-0.014, 0.077]) {
            hose(
              m,
              [
                [x, 0.173, 0.666],
                [x, 0.196, 0.48],
                [x, 0.184, 0.284],
                [x, 0.125, 0.225],
                [x, 0.017, 0.24],
              ].map(at),
              0.028,
              x < 0 ? teal : alloy,
            );
          }
        } else {
          // Twelve short stacks with a continuous cam cover and headers.
          block(m, at, 0.038, 0.061, 0.55, 0.141, 0.129, 0.641, p.hull, alloy);
          for (let j = 0; j < 6; j++) {
            const z = 0.29 + j * 0.104;
            const top = at([0.094, 0.171, z]);
            m.tube(at([0.051, 0.051, z]), top, 0.041, p.bright, 10, 0.048);
            flange(m, top, up, 0.05, gold, lamp[3], 12);
            hose(
              m,
              [
                [0.051, 0.019, z],
                [0.151, 0.026, z],
                [0.16, -0.043, z - 0.017],
                [0.127, -0.101, z - 0.046],
                [0.057, -0.123, z - 0.061],
              ].map(at),
              0.021,
              j % 2 ? gold : copper,
            );
          }
          m.tube(at([0.123, 0.067, 0.245]), at([0.123, 0.067, 0.859]), 0.022, paint);
          m.tube(at([0.137, 0.085, 0.281]), at([0.137, 0.085, 0.826]), 0.007, lamp[3], 6);
        }
      }
    }

    function pump(m, mount, i, depth) {
      const stern = mount.rail[0][0],
        paint = lacquer[i],
        reach = (0.092 + depth) * mount.pumpScale;
      const spread = mount.pump.length === 2 ? 0.223 : 0.142;
      for (const s of sides) {
        const at = ([x, h, d]) => [s * x, h, stern - d];
        const bar = at([spread, 0.143, 0.078]);
        m.tube(at([0.332, 0.184, 0.076]), bar, 0.024, p.metal);
        if (i === 0) {
          // Slotted half tunnels around the outer pumps.
          const arc = (d, w) =>
            grid(10, (a) =>
              at([
                0.321 + w * Math.sin(a * tau * 0.5 - tau * 0.25),
                0.061 + w * Math.sin(a * tau * 0.5),
                d,
              ]),
            );
          m.grid(
            [
              arc(0.073, 0.131),
              arc(0.23, 0.129),
              arc(0.318, 0.108),
              arc(0.318, 0.092),
              arc(0.127, 0.113),
            ],
            p.hull,
            null,
            true,
          );
          for (const d of [0.13, 0.212, 0.274, 0.32])
            hose(
              m,
              arc(d, d < 0.27 ? 0.133 : d < 0.299 ? 0.125 : 0.105),
              0.012,
              d === 0.32 ? lamp[0] : paint,
            );
          for (const n of [-1, 1])
            m.tube(
              at([0.323 + n * 0.117, 0.062, 0.14]),
              at([0.316 + n * 0.105, -0.077, 0.29]),
              0.014,
              p.bright,
            );
        } else if (i === 1) {
          for (let j = 0; j < 4; j++) {
            const path = grid(15, (k) => {
              const t = k * 3.4 + (j * Math.PI) / 2;
              return at([
                spread + 0.041 + 0.032 * Math.sin(t),
                0.042 + 0.105 * Math.cos(t),
                0.053 + k * (reach - 0.039),
              ]);
            });
            hose(m, path, 0.012, j % 2 ? paint : p.bright);
          }
          flange(m, at([spread + 0.041, 0.042, reach - 0.019]), aft, 0.067, paint, lamp[1], 10);
          m.tube(bar, at([spread + 0.027, 0.042, reach - 0.085]), 0.019, p.metal);
        } else if (i === 2) {
          const x = spread + 0.034;
          m.tube(at([x, 0.049, 0.103]), at([x, 0.049, reach + 0.021]), 0.041, p.metal, 10, 0.019);
          for (let k = 0; k < 4; k++) {
            const angle = (k * Math.PI) / 2 + 0.63;
            const local = (r, d) => at([x + Math.sin(angle) * r, 0.049 + Math.cos(angle) * r, d]);
            m.extrude(
              [
                local(0.021, 0.11),
                local(0.116, 0.191),
                local(0.162, reach + 0.017),
                local(0.029, reach),
              ],
              [s * 0.017 * Math.cos(angle), -0.017 * Math.sin(angle), 0],
              paint,
              alloy,
            );
            m.tube(local(0.162, reach + 0.017), local(0.029, reach), 0.009, lamp[2]);
          }
        } else {
          // Two pairs of diverter paddles ahead of the twin auxiliary exits.
          for (const n of [-1, 1]) {
            const x = 0.323 + n * 0.076;
            const fin = [
              [x, 0.176, 0.058],
              [x, 0.179, 0.244],
              [x, 0.076, 0.294],
              [x, -0.089, 0.247],
              [x, -0.057, 0.082],
            ].map(at);
            m.extrude(fin, [s * 0.013, 0, 0], paint, p.metal);
            m.tube(fin[1], fin[2], 0.01, lamp[3]);
            m.tube(fin[2], fin[3], 0.01, lamp[3]);
            bolt(m, add(fin[2], [s * 0.014, 0, 0]), [s, 0, 0], 0.021);
          }
          const shelf = [
            [0.006, 0.152, 0.068],
            [0.41, 0.181, 0.074],
            [0.389, 0.17, 0.247],
            [0.141, 0.163, reach],
            [0.006, 0.15, reach],
          ].map(at);
          m.extrude(shelf, [0, 0.019, 0], p.hull, gold);
          m.tube(shelf[2], shelf[3], 0.013, lamp[3]);
        }
      }
    }
    function handling(m, mount, i) {
      for (const s of sides) {
        const base = mount.rail.slice(0, 7);
        const rail = base.map(([z, w, h]) => [s * (w + 0.027), h - 0.058, z]);
        const pt = (j, w, h, z) => add(rail[j], [s * w, h, z]);
        hose(m, rail, 0.041, p.hull, 9);
        hose(
          m,
          rail.map((q) => add(q, [s * 0.035, 0.015, 0])),
          0.011,
          lamp[i],
        );
        const paint = lacquer[i];
        if (i === 0) {
          for (const j of [1, 3]) {
            const positions = grid(5, (t) => [
              pt(j, 0.019 + 0.123 * t, -0.026 - 0.239 * t, 0.134 - 0.296 * t * t),
              pt(j, 0.018 + 0.122 * t, -0.026 - 0.224 * t, -0.194 - 0.073 * t),
            ]);
            m.grid(positions, paint, [s, 0, 0]);
            const inner = positions.map((row) => row.map((q) => add(q, [s * 0.02, -0.002, 0])));
            m.grid(inner, p.hull, [-s, 0, 0]);
            for (const k of [0, 1])
              hose(
                m,
                positions.map((row) => row[k]),
                0.014,
                k ? alloy : lamp[0],
              );
            m.tube(positions[0][0], positions[0][1], 0.026, p.bright);
          }
        } else if (i === 1) {
          // A bank of small skegs, progressively raked towards the bow.
          for (let j = 0; j < 4; j++)
            for (const r of [0, 0.5]) {
              const a = pt(j + 1, 0.014, -0.023, r * 0.288 - 0.11);
              const edge = add(a, [s * 0.071, -0.167 + j * 0.015, -0.094]);
              m.extrude(
                [a, add(a, [0, 0, 0.116]), add(edge, [0, 0.019, 0.082]), edge],
                [s * 0.022, 0, 0],
                j % 2 ? p.hull : paint,
                p.metal,
              );
              m.tube(a, edge, 0.008, lamp[1]);
              bolt(m, add(a, [s * 0.026, 0, 0.046]), [s, 0, 0]);
            }
        } else if (i === 2) {
          for (const j of [1, 3]) {
            const x = pt(j, 0.166, -0.218, -0.148);
            const wing = [
              add(x, [-s * 0.118, 0, 0.21]),
              add(x, [s * 0.062, 0.031, 0.023]),
              add(x, [s * 0.073, 0.016, -0.108]),
              add(x, [-s * 0.107, -0.008, -0.041]),
            ];
            m.extrude(wing, [0, 0.019, 0], teal, p.hull);
            m.tube(wing[0], wing[1], 0.012, ice);
            m.tube(wing[3], pt(j, 0, 0, -0.071), 0.021, alloy, 8, 0.039);
            m.tube(wing[1], pt(j, 0, 0, 0.139), 0.02, p.metal, 8, 0.037);
            m.tube(wing[2], pt(j, 0.03, 0, -0.082), 0.014, cobalt);
            m.tube(wing[1], pt(j, 0.095, -0.005, 0.047), 0.013, ice);
          }
        } else {
          for (let j = 1; j <= 4; j++) {
            const a = pt(j, 0.08, 0.008, 0.083),
              b = pt(j, 0.158, -0.103, -0.164);
            m.extrude(
              [a, pt(j, 0.105, -0.162, 0.023), pt(j, 0.137, -0.202, -0.113), b],
              [s * 0.031, 0, 0],
              j % 2 ? paint : gold,
              p.hull,
            );
            m.tube(pt(j, 0, 0, 0), b, 0.026, alloy);
            m.tube(pt(j, 0, 0, 0.084), a, 0.047, p.bright, 10);
            m.tube(add(a, [s * 0.032, 0, 0]), add(b, [s * 0.032, 0, 0]), 0.012, lamp[3]);
            bolt(m, add(a, [s * 0.041, 0, 0]), [s, 0, 0], 0.024);
          }
        }
      }
    }

    function boost(m, mount, i) {
      const paint = lacquer[i];
      for (const s of sides) {
        const at = ([x, h, z]) => [s * (mount.engineX - 0.157 + x), mount.rackY + h, z];
        block(m, at, 0.019, -0.088, -1.061, 0.274, 0.14, 0.574, alloy, p.hull);
        for (const z of [-1.32, -0.802])
          m.tube(at([-0.092, -0.041, z]), at([0.146, -0.041, z]), 0.027, paint);
        if (i === 0) {
          for (let j = 0; j < 2; j++) {
            const z = -1.195 + j * 0.262;
            m.blob(at([0.029, 0.073, z]), [0.123, 0.125, 0.123], j ? p.bright : paint, 16, 10);
            const rim = grid(24, (t) =>
              at([0.029 + 0.124 * Math.sin(t * tau), 0.073, z + 0.124 * Math.cos(t * tau)]),
            );
            hose(m, rim, 0.011, p.hull);
            flange(m, at([0.029, 0.175, z]), up, 0.078, alloy, lamp[0]);
            m.tube(at([0.03, 0.182, z]), at([0.03, 0.249, z]), 0.021, p.metal);
          }
          m.tube(at([0.03, 0.24, -1.195]), at([0.03, 0.24, -0.933]), 0.016, p.bright);
        } else if (i === 1) {
          for (let j = 0; j < 3; j++) {
            const z = -1.243 + j * 0.173;
            const h = 0.207 - j * 0.037;
            turned(
              m,
              at([0.029, -0.043, z]),
              up,
              [
                [0, 0.054],
                [0.023, 0.079],
                [h, 0.079],
                [h + 0.032, 0.068],
                [h + 0.04, 0.03],
              ],
              [p.hull, cobalt, p.bright, p.metal, paint],
              12,
            );
            for (let k = 0; k < 3; k++) {
              const l = 0.027 + k * 0.039;
              m.tube(at([0.029, l, z]), at([0.029, l + 0.019, z]), 0.083, k % 2 ? lamp[1] : ice, 12);
            }
            m.tube(at([0.029, h, z]), at([0.029, h + 0.034, z]), 0.024, p.metal, 8, 0.03);
          }
          hose(
            m,
            [
              [0.031, 0.235, -1.243],
              [0.149, 0.175, -1.241],
              [0.149, 0.144, -0.922],
              [0.029, 0.164, -0.893],
            ].map(at),
            0.016,
            p.metal,
          );
        } else if (i === 2) {
          const back = at([0.032, 0.087, -1.327]);
          m.tube(back, at([0.032, 0.087, -0.792]), 0.094, p.darkGlass, 14);
          for (let j = 0; j < 8; j++) {
            const d = 0.061 * j + 0.033;
            m.tube(
              add(back, [0, 0, d]),
              add(back, [0, 0, d + 0.018]),
              j % 2 ? 0.13 : 0.105,
              j % 2 ? teal : ice,
              16,
            );
          }
          flange(m, back, aft, 0.121, cobalt, lamp[2]);
          for (let k = 0; k < 3; k++) {
            const path = grid(22, (t) =>
              at([
                0.032 + 0.13 * Math.cos(t * tau + (k * tau) / 3),
                0.087 + 0.13 * Math.sin(t * tau + (k * tau) / 3),
                -1.304 + t * 0.428,
              ]),
            );
            hose(m, path, 0.012, k ? alloy : lamp[2]);
          }
        } else {
          for (let j = 0; j < 3; j++)
            for (let k = 0; k < 2; k++) {
              const x = k * 0.124 - 0.034,
                z = -1.235 + j * 0.167;
              block(m, at, x, 0.082, z, 0.116, 0.194, 0.154, p.hull, paint);
              block(m, at, x, 0.178, z, 0.108, 0.027, 0.131, p.bright, gold);
              m.tube(at([x, 0.189, z]), at([x, 0.216, z]), 0.037, j ? lamp[3] : amber, 8, 0.031);
              if (k) m.tube(at([0.152, 0.127, z]), at([0.152, 0.027, z]), 0.014, ice);
            }
          for (const d of [-0.034, 0.09])
            m.tube(at([d, 0.218, -1.234]), at([d, 0.218, -0.903]), 0.013, gold);
        }
        hose(
          m,
          [
            [0.134, 0.115, -1.253],
            [0.178, 0.127, -1.155],
            [0.177, 0.074, -0.79],
            [0.106, 0.013, -0.701],
            [0.049, -0.129, -0.681],
          ].map(at),
          0.02,
          paint,
        );
      }
    }

    function nose(m, mount, i) {
      const { rail, roof } = mount,
        z = rail.at(-1)[0],
        y = mount.tipY;
      for (const s of sides) {
        const at = ([x, h, d]) => [s * x, y + h, z + d];
        const paint = lacquer[i],
          width = [0.285, 0.244, 0.428, 0.351][i];
        const ridge = roof.map((h, k) => {
          const x = width * (1 - 0.18 * k);
          return [
            [0, h + 0.075, rail[8 + k][0]],
            [x * s, h - 0.023, k === 3 ? z + 0.044 : rail[8 + k][0]],
            [(x + 0.023) * s, h - 0.132, rail[8 + k][0]],
          ];
        });
        m.grid(
          ridge.map((row) => row.slice(0, 2)),
          i === 1 ? p.enamel : p.hull,
          up,
        );
        m.grid(
          ridge.map((row) => row.slice(1)),
          paint,
          [s, 0, 0],
        );
        m.face(ridge.at(-1), p.metal, front);
        hose(
          m,
          ridge.map((row) => row[1]),
          0.013,
          lamp[i],
        );
        if (i === 0) {
          const blade = [
            [0.153, 0.086, -0.071],
            [0.181, 0.194, -0.215],
            [0.218, 0.418, -0.405],
            [0.248, 0.367, -0.53],
            [0.213, 0.145, -0.393],
          ].map(at);
          m.extrude(blade, [s * 0.024, 0, 0], paint, p.hull);
          hose(m, blade.slice(0, 3), 0.013, p.bright);
          m.tube(blade[3], at([0.325, 0.051, -0.409]), 0.021, alloy);
        } else if (i === 1) {
          for (let j = 0; j < 3; j++) {
            const line = grid(9, (t) =>
              at([0.006 + 0.34 * t, 0.019 + 0.035 * j + 0.073 * t, -0.024 - 0.37 * t * t - 0.044 * j]),
            );
            hose(m, line, 0.024, p.hull);
            hose(
              m,
              line.map((q) => add(q, [0, 0.008, 0.014])),
              0.015,
              j === 1 ? lamp[1] : ice,
            );
          }
        } else if (i === 2) {
          const skirt = rail.slice(7, 12).map(([z, w, h], j) => {
            const dx = [0.025, 0.112, 0.131, 0.086, 0.011][j],
              lift = [0.029, 0.091, 0.068, 0.025, 0.02][j];
            return [
              [s * (w - 0.053), h + 0.011, z],
              [s * (w + dx), h + lift, z - 0.082],
              [s * (w + dx), h - 0.067, z + 0.014],
              [s * (w - 0.077), h - 0.07, z + 0.017],
            ];
          });
          m.grid(skirt, teal, null, true);
          m.face(skirt[0], alloy, aft);
          m.face(skirt.at(-1), alloy, front);
          hose(
            m,
            skirt.map((row) => row[1]),
            0.018,
            ice,
          );
          for (const j of [1, 2, 3]) m.tube(skirt[j][1], skirt[j][2], 0.013, cobalt);
        } else {
          const shell = [
            [0, 0.055, 0.092],
            [0.21, 0.025, -0.014],
            [0.391, 0.074, -0.334],
            [0.267, 0.237, -0.497],
            [0.018, 0.318, -0.625],
          ].map(at);
          const point = at([0.116, 0.238, -0.269]);
          for (let k = 0; k < 5; k++)
            m.face(
              [point, shell[k], shell[(k + 1) % 5]],
              k === 1 || k === 4 ? paint : k === 2 ? p.darkGlass : p.hull,
              [s * 0.27, 0.94, 0.18],
            );
          hose(m, shell.slice(0, 3), 0.018, gold);
          m.tube(shell[1], point, 0.012, ice);
          m.tube(shell[2], point, 0.009, lamp[3]);
        }
      }
    }
    function spoiler(m, mount, i) {
      const base = mount.rail[0][0];
      const heights = [0.813, 0.902, 0.824, 0.864];
      const y = heights[i],
        paint = lacquer[i];
      const section = (points, w, d, top, light) => {
        const rows = points.map((pt) =>
          [
            [0, -w, -d * 0.6],
            [0, w, -d * 0.59],
            [0, w * 1.35, d * 0.185],
            [0, 0, d * 0.57],
            [0, -w, d * 0.32],
          ].map((v) => add(pt, v)),
        );
        m.grid(
          rows.map((r) => r.slice(1, 4)),
          top,
          up,
        );
        m.grid(
          rows.map((r) => [r[3], r[4], r[0]]),
          p.graphite,
          [0, -1, 0],
        );
        m.grid(
          rows.map((r) => r.slice(0, 2)),
          alloy,
          aft,
        );
        const side = [Math.sign(points.at(-1)[0] - points[0][0]), 0, 0];
        m.face(rows[0], alloy, mul(side, -1));
        m.face(rows.at(-1), alloy, side);
        hose(
          m,
          points.map((q) => add(q, [0, 0, -d * 0.605])),
          0.011,
          light,
          7,
        );
      };
      for (const s of sides) {
        const at = ([x, h, z]) => [s * x, h, base + z];
        const foot = at([0.409, 0.35, 0.151]);
        block(m, at, 0.409, 0.319, 0.157, 0.114, 0.101, 0.26, p.bright, p.hull);
        for (const d of [0.09, 0.216]) bolt(m, at([0.44, 0.376, d]), up, 0.013);
        const cap = at([i === 1 ? 0.323 : 0.454, y, i === 2 ? 0.091 : 0.023]);
        m.tube(foot, cap, 0.039, p.graphite, 8, 0.029);
        m.tube(at([0.413, 0.361, 0.079]), cap, 0.019, paint);
        if (i === 0) {
          const path = grid(15, (t) =>
            at([0.815 * t, 0.66 + 0.234 * Math.cos(t * 1.57), -0.041 + 0.114 * Math.cos(t * 3.1)]),
          );
          section(path, 0.024, 0.227, paint, lamp[0]);
          section(
            grid(8, (t) => at([0.731 * t, 0.61 + 0.174 * t * t, -0.044])),
            0.016,
            0.098,
            alloy,
            ice,
          );
          m.tube(cap, path[8], 0.034, p.metal);
        } else if (i === 1) {
          const start = at([0.461, 0.57, 0.023]),
            end = at([-0.326, 0.886, 0.006]);
          m.tube(start, end, 0.024, alloy);
          m.tube(at([0.39, 0.414, 0.134]), end, 0.028, paint);
          section(
            [at([0, y, 0.041]), cap, at([0.705, y + 0.022, -0.113])],
            0.021,
            0.18,
            p.enamel,
            lamp[1],
          );
          section(
            [at([0, 0.639, -0.089]), at([0.443, 0.627, -0.063]), at([0.765, 0.566, -0.105])],
            0.018,
            0.159,
            p.hull,
            lamp[1],
          );
          const endcap = at([0.705, y + 0.022, -0.113]);
          m.tube(endcap, at([0.749, 0.569, -0.105]), 0.033, paint, 7, 0.021);
          m.tube(at([0.621, 0.969, -0.113]), endcap, 0.022, p.bright, 7, 0.041);
        } else if (i === 2) {
          section(
            [at([0, 0.972, -0.276]), at([0.213, 0.887, -0.108]), cap, at([0.781, 0.943, 0.207])],
            0.027,
            0.179,
            paint,
            ice,
          );
          const brace = [
            at([0.384, 0.513, 0.067]),
            at([0.594, 0.793, 0.078]),
            at([0.747, 0.917, 0.199]),
            at([0.437, 0.719, 0.08]),
          ];
          m.extrude(brace, [s * 0.033, 0, 0], cobalt, p.metal);
          section(
            [at([0.415, 0.607, 0.123]), at([0.612, 0.645, 0.043]), at([0.771, 0.769, -0.192])],
            0.018,
            0.151,
            p.hull,
            lamp[2],
          );
        } else {
          const arc = (r, d) =>
            polar(32, (t) =>
              at([
                0.396 + 0.357 * Math.cos(t) * r,
                0.827 + 0.214 * Math.sin(t) * r + 0.043 * Math.cos(t),
                d + 0.035 * Math.cos(t),
              ]),
            );
          m.grid(
            [arc(1, -0.084), arc(1, 0.08), arc(0.805, 0.086), arc(0.82, -0.084), arc(1, -0.084)],
            p.hull,
            null,
            true,
          );
          m.grid([arc(1, -0.085), arc(0.828, -0.085)], paint, aft, true);
          const rim = arc(0.897, -0.089);
          hose(m, [...rim, rim[0]], 0.01, lamp[3]);
          section([at([0, y, 0.006]), cap, at([0.728, 0.896, 0.051])], 0.023, 0.197, gold, ice);
          m.tube(cap, at([0.388, 1.027, 0]), 0.023, p.metal);
        }
      }
    }

    function vinyl({ sheet, draw, u, v, a, b, pad, skirt }, i) {
      const t = (q) => (v(q) - a) / (b - a);
      const f = (q) => u(q) / (pad ? 0.137 : skirt ? 0.295 : 0.241);
      const shades = [p.enamel, p.hull, lacquer[i], partners[i], gold];
      if (i === 3) {
        const path = (q) => t(q) - 0.044 * Math.sin(q[3] * 3);
        for (const [lo, hi, ink] of [
          [-0.05, 0.098, p.hull],
          [0.107, 0.162, ice],
          [0.179, 0.665, violet],
          [0.671, 0.796, gold],
          [0.8, 1.046, p.hull],
        ])
          draw(band(sheet, path, lo, hi), ink);
        return;
      }
      const min = Math.floor(Math.min(...sheet.map(f))),
        max = Math.floor(Math.max(...sheet.map(f)));
      for (let k = min; k <= max; k++) {
        const fragment = band(sheet, f, k, k + 1);
        if (fragment.length < 3) continue;
        if (i === 0) {
          const zig = (q) => t(q) + (f(q) - k - 0.5) * (k % 2 ? 1 : -1);
          draw(band(fragment, zig, -0.55, 0.305), shades[(k + 1) & 3]);
          draw(band(fragment, zig, 0.305, 0.608), shades[(k + 2) & 3]);
          draw(band(fragment, zig, 0.608, 1.55), shades[k & 3]);
        } else if (i === 1) {
          const angle = (q) => t(q) - 0.116 * (f(q) - k - 0.5);
          for (let l = 0; l <= 4; l++) {
            const stripe = band(fragment, angle, l * 0.246 - 0.047, l * 0.246 + 0.124);
            draw(band(stripe, f, k + 0.054 * l, k + 0.995), [p.enamel, p.hull, pink, ice, violet][l]);
          }
        } else {
          for (let j = 0; j < 3; j++) {
            const stripe = band(fragment, t, (j + 0.064) / 3, (j + 0.952) / 3);
            draw(band(stripe, f, k + 0.024, k + 0.472), [teal, p.enamel, p.hull, cobalt][(k + j) & 3]);
            draw(
              band(stripe, f, k + 0.515, k + 0.973),
              [teal, p.enamel, p.hull, cobalt][(k + j + 2) & 3],
            );
          }
        }
      }
    }

    function neon(m, mount, i) {
      for (const s of sides) {
        const strip = mount.rail.map(([z, w, h]) => [s * (w + 0.014), h + 0.009, z]);
        const [z, w, h] = mount.rail[0],
          c = lamp[i];
        hose(
          m,
          [[s * 0.212, h + 0.037, z - 0.033], [s * (w - 0.036), h + 0.039, z - 0.021], ...strip],
          0.014,
          c,
        );
        const ring = grid(18, (t) => [
          s * (w - 0.061 + 0.082 * Math.cos(t * tau)),
          h + 0.108 + 0.039 * Math.sin(t * tau),
          z - 0.038,
        ]);
        hose(m, ring, 0.011, c, 7);
        for (let j = 0; j < strip.length - 1; j++) {
          const pos = (k, y) => add(mix(strip[j], strip[j + 1], k), [s * 0.009, y, 0.002]);
          if (i === 0) {
            for (let k = 0; k < 4; k++) {
              const start = pos(k / 4 + 0.018, 0.035);
              m.tube(start, pos(k / 4 + 0.193, 0.055), 0.013, k % 2 ? c : ice, 7);
            }
          } else if (i === 1) {
            const pt = grid(12, (t) => pos(t, 0.047 + 0.036 * Math.sin(t * tau)));
            hose(m, pt, 0.013, c);
            hose(
              m,
              grid(12, (t) => pos(t, 0.047 - 0.036 * Math.sin(t * tau))),
              0.01,
              lamp[3],
            );
          } else if (i === 2) {
            for (const k of [0.1, 0.425, 0.75]) {
              const a = pos(k, 0.081),
                b = pos(k + 0.154, 0.048),
                d = pos(k, 0.022);
              m.tube(a, b, 0.012, c);
              m.tube(b, d, 0.012, ice);
            }
          } else {
            for (let k = 0; k < 5; k++)
              m.tube(
                pos(0.192 * k, 0.027),
                pos(0.192 * k, 0.063 + 0.029 * Math.cos(j + k)),
                0.016,
                [c, lamp[2], p.blue, ice, lamp[1]][(k + j) % 5],
                6,
                0.009,
              );
          }
        }
        const line = mount.rail
          .slice(0, 5)
          .map(([z, w, h], j) => [s * (w - 0.051), h + 0.087 + Math.sin(j * 0.7) * 0.092, z + 0.009]);
        hose(m, line, 0.019, c);
        hose(
          m,
          line.map((q) => add(q, [-s * 0.019, 0.035, 0.01])),
          0.009,
          i === 3 ? lamp[1] : ice,
        );
      }
    }

    function exhaust(m, mount, i) {
      for (const s of sides) {
        const x = mount.pump.length === 2 ? 0.467 : 0.489,
          stern = mount.rail[0][0];
        const at = ([dx, h, d]) => [s * (x + dx), 0.345 + h, stern - d];
        const paint = lacquer[i];
        const root = at([0, 0, 0.011]);
        m.tube(at([-0.109, -0.036, -0.193]), root, 0.079, alloy, 14, 0.123);
        const cone = (dx, h, d, r, n = 10) => {
          turned(
            m,
            at([dx, h, 0.003]),
            aft,
            [
              [0, r * 0.86],
              [0.033, r],
              [d - 0.056, r * 0.989],
              [d - 0.037, r * 1.08],
              [d - 0.019, r * 1.08],
              [d, r],
              [d, r * 0.775],
              [d - 0.013, r * 0.739],
              [d - 0.066, r * 0.69],
            ],
            [p.metal, p.hull, paint, alloy, p.bright, paint, lamp[i], p.inset, p.inset],
            n,
          );
        };
        if (i === 0) {
          for (let j = 0; j < 5; j++) {
            const angle = (j * tau) / 5;
            cone(Math.sin(angle) * 0.088, 0.088 * Math.cos(angle), 0.232, 0.049, 10);
          }
          m.tube(root, at([0, 0, 0.26]), 0.037, alloy, 10, 0.01);
        } else if (i === 1) {
          const passage = (h, d, x, y) =>
            [
              [-x * 0.8, -y],
              [x * 0.8, -y],
              [x, -y * 0.53],
              [x, y * 0.53],
              [x * 0.8, y],
              [-x * 0.8, y],
              [-x, y * 0.53],
              [-x, -y * 0.53],
            ].map(([u, v]) => at([u, h + v, d]));
          for (const h of [-0.059, 0.059]) {
            const lip = passage(h, 0.244, 0.154, 0.054);
            m.grid([passage(h, 0, 0.094, 0.048), lip], p.graphite, null, true);
            m.grid([lip, passage(h, 0.244, 0.138, 0.038)], p.bright, aft, true);
            m.face(passage(h, 0.236, 0.14, 0.044), p.inset, aft);
            m.tube(at([-0.107, h, 0.245]), at([0.107, h, 0.245]), 0.008, lamp[1]);
          }
        } else if (i === 2) {
          cone(0, 0, 0.314, 0.133, 20);
          for (let j = 0; j < 12; j++) {
            const t = (j * tau) / 12;
            const point = (a, r) => at([Math.cos(a) * r, Math.sin(a) * r, 0.292]);
            m.extrude(
              [
                point(t, 0.028),
                point(t + 0.058, 0.104),
                point(t + 0.361, 0.105),
                point(t + 0.267, 0.026),
              ],
              [0, 0, -0.013],
              teal,
              p.metal,
            );
          }
          m.tube(at([0, 0, 0.245]), at([0, 0, 0.349]), 0.041, p.bright, 12, 0.014);
          flange(m, at([0, 0, 0.318]), aft, 0.029, cobalt, ice);
        } else {
          for (const n of [-1, 1])
            for (let j = 0; j < 4; j++)
              cone((j - 1.5) * 0.078, n * 0.059, 0.293 + (j % 2) * 0.037 + 0.034 * n, 0.037, 8);
          for (const j of [0, 1]) {
            const z = 0.087 + j * 0.096;
            const path = [
              [-0.169, 0, z],
              [-0.161, 0.103, z],
              [0.155, 0.103, z],
              [0.163, -0.106, z],
              [-0.163, -0.106, z],
              [-0.169, 0, z],
            ].map(at);
            hose(m, path, 0.012, j ? gold : p.metal);
          }
        }
      }
    }
    return { engine, pump, handling, boost, nose, spoiler, vinyl, neon, exhaust };
  };
})();
