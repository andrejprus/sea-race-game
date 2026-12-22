(() => {
  "use strict";

  // Four competition kits for each station. Measurements refer to the hull's
  // original mounting points. The family transform is applied to the complete
  // assembly, including fasteners and markings, after installation.
  const tools = globalThis.SeaRace.craftTools;
  const { palette: p, add, mix } = tools;
  const sides = [-1, 1],
    up = [0, 1, 0],
    aft = [0, 0, -1],
    front = [0, 0, 1];
  const tau = Math.PI * 2;
  tools.performanceKit = ({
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
  }) => {
    const accents = [teal, gold, copper, cyan];
    const lights = [ice, amber, p.red, p.blue];
    const block = (m, at, x, y, z, w, h, d, paint, edge = p.hull) => {
      const points = [
        [x - w / 2, y - h / 2, z - d / 2],
        [x + w / 2, y - h / 2, z - d / 2],
        [x + w / 2, y - h / 2, z + d / 2],
        [x - w / 2, y - h / 2, z + d / 2],
      ];
      m.extrude(points.map(at), [0, h, 0], paint, edge);
    };
    const flange = (m, base, axis, r, paint, light, n = 14) => {
      turned(
        m,
        base,
        axis,
        [
          [0, r],
          [0.019, r],
          [0.032, r * 0.82],
          [0.032, r * 0.7],
          [0.014, r * 0.62],
        ].map(([d, w]) => [d * r * 12, w]),
        [p.metal, paint, light, p.graphite, p.inset],
        n,
      );
    };

    function engine(m, mount, i) {
      const paint = accents[i];
      for (const sign of sides) {
        const at = ([dx, dy, z]) => [sign * (mount.engineX + dx), mount.engineY + dy, z];
        const outward = [sign, 0, 0];
        // A common ribbed heat sink and side flange sit inside the cowling.
        m.extrude(
          [
            [-0.109, -0.145, 0.32],
            [-0.109, 0.021, 0.235],
            [-0.109, 0.093, 0.37],
            [-0.109, 0.051, 0.77],
            [-0.109, -0.092, 0.87],
            [-0.109, -0.16, 0.736],
          ].map(at),
          [sign * 0.162, 0, 0],
          p.carbon,
          alloy,
        );
        for (let l = 0; l < 7; l++) {
          m.tube(
            at([0.056, -0.122, 0.38 + l * 0.061]),
            at([0.056, 0.032, 0.42 + l * 0.061]),
            0.009,
            p.metal,
            6,
          );
        }
        if (i === 0) {
          // Radial housing with a real impeller and three-lobe end cap.
          const center = at([0.032, 0, 0.528]);
          flange(m, center, outward, 0.162, teal, ice, 24);
          for (let j = 0; j < 9; j++) {
            const t = (j * tau) / 9;
            const point = (a, r) => at([0.073, Math.cos(a) * r, 0.528 + Math.sin(a) * r]);
            m.extrude(
              [point(t, 0.035), point(t + 0.18, 0.098), point(t + 0.61, 0.098), point(t + 0.38, 0.035)],
              [sign * 0.009, 0, 0],
              p.bright,
              alloy,
            );
          }
          m.tube(center, at([0.101, 0, 0.528]), 0.052, teal, 6, 0.037);
          bolt(m, at([0.102, 0, 0.528]), outward, 0.021);
          hose(
            m,
            [
              [0.02, 0, 0.31],
              [0.068, 0.137, 0.36],
              [0.05, 0.159, 0.593],
              [-0.003, 0.117, 0.761],
              [-0.079, 0.023, 0.829],
            ].map(at),
            0.026,
            teal,
            10,
          );
        } else if (i === 1) {
          // Three ram-air intakes at graduated heights.
          for (let j = 0; j < 3; j++) {
            const z = 0.331 + j * 0.169,
              h = 0.135 - j * 0.043;
            const root = at([0.061, -0.078, z]);
            const throat = at([0.084, h, z + 0.063]);
            m.tube(root, throat, 0.048, alloy, 10, 0.065);
            flange(m, throat, up, 0.077, gold, amber);
            hose(
              m,
              [
                [-0.073, -0.052, z - 0.05],
                [0.117, -0.061, z - 0.036],
                [0.127, 0.016, z],
                [0.074, h, z + 0.05],
              ].map(at),
              0.019,
              copper,
            );
          }
        } else if (i === 2) {
          // One visible bank of four vented heads on either side of the seat.
          for (let j = 0; j < 4; j++) {
            const z = 0.342 + j * 0.126;
            const tip = at([0.106, 0.102, z]);
            m.tube(at([-0.025, -0.065, z]), tip, 0.055, p.metal, 10, 0.061);
            flange(m, tip, [sign * 0.6, 0.8, 0], 0.059, copper, p.red, 10);
            hose(
              m,
              [
                [0.088, 0.032, z],
                [0.152, -0.024, z],
                [0.129, -0.113, z + 0.012],
                [0.057, -0.136, z + 0.026],
              ].map(at),
              0.021,
              copper,
            );
          }
          block(m, at, 0.012, 0.097, 0.541, 0.091, 0.054, 0.542, p.team, p.hull);
          m.tube(at([0.07, 0.116, 0.322]), at([0.07, 0.116, 0.701]), 0.008, p.red, 6);
        } else {
          m.extrude(
            [
              [0.032, -0.141, 0.288],
              [0.032, 0.066, 0.329],
              [0.032, 0.128, 0.479],
              [0.032, 0.103, 0.771],
              [0.032, -0.022, 0.903],
              [0.032, -0.119, 0.736],
            ].map(at),
            [sign * 0.092, 0, 0],
            p.enamel,
            cobalt,
          );
          for (let j = 0; j < 5; j++) {
            const z = 0.405 + j * 0.066;
            m.extrude(
              [
                [0.125, -0.071, z - 0.022],
                [0.125, 0.062, z + 0.026],
                [0.125, 0.062, z + 0.066],
                [0.125, -0.071, z + 0.019],
              ].map(at),
              [sign * 0.012, 0, 0],
              cobalt,
              p.metal,
            );
            m.tube(at([0.139, -0.04, z]), at([0.139, 0.05, z + 0.031]), 0.008, ice, 6);
          }
          for (const j of [0, 1])
            hose(
              m,
              [
                [-0.06, 0.106, 0.321 + j * 0.036],
                [0.014, 0.143, 0.386 + j * 0.024],
                [0.054, 0.155, 0.48],
                [0.055, 0.129, 0.791],
                [0.023, 0.032, 0.864],
              ].map(([x, y, z]) => at([x + j * 0.031, y, z])),
              0.014,
              j ? cyan : p.hull,
            );
        }
        for (const z of [0.327, 0.737]) bolt(m, at([0.057, -0.099, z]), outward);
      }
    }

    function pump(m, mount, i, depth) {
      const z = mount.rail[0][0],
        paint = [teal, gold, violet, cobalt][i];
      const reach = (0.083 + depth + 0.009) * mount.pumpScale;
      for (const side of sides) {
        const at = ([x, y, d]) => [x * side, y, z - d];
        // Keep clear of the main and auxiliary exhaust circles. The jet
        // origin lies on the lip itself, even with the long shrouds.
        const end = reach + 0.033,
          outer = 0.377;
        if (i === 0) {
          for (let k = 0; k < 2; k++) {
            const x = 0.187 + k * 0.048;
            m.extrude(
              [
                [x, 0.129, 0.123],
                [x, 0.205, 0.27],
                [x, 0.166, end],
                [x, -0.056, end - 0.041],
                [x, -0.098, 0.131],
              ].map(at),
              [side * 0.018, 0, 0],
              k ? p.metal : paint,
              p.hull,
            );
            m.tube(at([x, 0.169, end]), at([x, 0.207, 0.27]), 0.008, ice, 6);
          }
          m.tube(at([0.187, 0.023, 0.303]), at([0.284, 0.124, 0.121]), 0.019, p.metal);
        } else if (i === 1) {
          const lid = [
            [0.004, 0.151, 0.09],
            [0.39, 0.159, 0.07],
            [0.346, 0.156, 0.233],
            [0.13, 0.132, end],
            [0.004, 0.132, end],
          ];
          m.extrude(lid.map(at), [0, 0.029, 0], p.carbon, gold);
          for (let j = 0; j < 4; j++) {
            const x = 0.026 + j * 0.076;
            m.extrude(
              [
                [x, 0.174, 0.122],
                [x, 0.247 - j * 0.013, 0.195],
                [x, 0.16, end - 0.052 * j],
              ].map(at),
              [0.019 * side, 0, 0],
              gold,
              p.bright,
            );
          }
          m.tube(at([0.393, 0.166, 0.09]), at([0.11, 0.145, end]), 0.01, amber);
        } else if (i === 2) {
          const rx = mount.pump.length > 1 ? 0.225 : 0.164;
          const path = (d, r) =>
            Array.from({ length: 17 }, (_, j) => {
              const a = (j * Math.PI) / 16;
              return at([Math.sin(a) * rx * r, 0.017 + Math.cos(a) * 0.143 * r, d]);
            });
          m.grid(
            [path(0.182, 1.08), path(end, 0.99), path(end, 0.91), path(0.178, 0.94)],
            paint,
            [0, 0, -1],
          );
          hose(m, path(end + 0.004, 0.97), 0.009, ice, 7);
          for (const n of [1, -1])
            m.tube(at([rx, 0.017, end - 0.058]), at([0.319, 0.072 + n * 0.05, 0.094]), 0.016, p.bright);
        } else {
          const x = mount.pump.length === 2 ? 0.226 : 0.176;
          for (const n of [1, -1]) {
            const blade = [
              [x, 0.01 + n * 0.034, 0.134],
              [0.263, 0.084 + n * 0.075, 0.173],
              [0.205, 0.039 + n * 0.114, end],
              [x - 0.03, 0.01 + n * 0.087, end + 0.008],
            ].map(at);
            m.extrude(blade, [0.017 * side, 0, 0], paint, p.metal);
            m.tube(blade[2], blade[3], 0.012, p.blue, 6);
          }
          const strut = [
            at([outer, 0.144, 0.075]),
            at([0.251, 0.204, 0.149]),
            at([0.145, 0.213, end - 0.067]),
            at([0.109, 0.151, end]),
          ];
          hose(m, strut, 0.023, alloy);
          m.tube(strut[1], strut[2], 0.026, p.blue, 8);
        }
      }
    }
    function handling(m, mount, i) {
      const paint = accents[i];
      for (const sign of sides) {
        const edge = mount.rail.slice(1, 6);
        const point = (k, w, h, d = 0) => [sign * (edge[k][1] + w), edge[k][2] + h, edge[k][0] + d];
        const strake = (from, to, w, h, drop, ink) => {
          const rows = [];
          for (let j = from; j <= to; j++) {
            const t = (j - from) / (to - from),
              width = w * (0.6 + 0.4 * Math.sin(Math.PI * (t + 0.14)));
            rows.push([
              point(j, 0.002, h),
              point(j, width, h - 0.014, -0.055),
              point(j, width, h - drop, -0.065),
              point(j, 0.003, h - drop + 0.021),
            ]);
          }
          m.grid(rows, ink, null, true);
          m.face(rows[0], alloy, aft);
          m.face(rows.at(-1), alloy, front);
          hose(
            m,
            rows.map((r) => r[1]),
            0.011,
            lights[i],
            7,
          );
        };
        strake(0, 4, 0.065, -0.028, 0.076, p.hull);
        for (let j = 0; j < 4; j++) bolt(m, point(j, 0.06, -0.061), [sign, 0, 0], 0.014);
        if (i === 0) {
          for (let j = 0; j < 3; j++) {
            const wing = [
              point(j, 0.021, -0.088, -0.13),
              point(j, 0.182, -0.139, -0.168),
              point(j, 0.136, -0.096, 0.046),
              point(j, 0.023, -0.076, 0.12),
            ];
            m.extrude(wing, [0, 0.026, 0], paint, p.metal);
            m.tube(wing[1], wing[2], 0.013, p.bright);
            m.tube(point(j, 0.035, -0.028), wing[2], 0.012, alloy);
          }
        } else if (i === 1) {
          strake(0, 4, 0.196, -0.093, 0.065, gold);
          for (let j = 0; j < 4; j++) {
            const foot = point(j, 0.143, -0.115);
            m.tube(foot, point(j, 0.03, -0.038, 0.09), 0.026, alloy);
            bolt(m, foot, up, 0.023);
          }
        } else if (i === 2) {
          for (const j of [0, 2]) {
            m.extrude(
              [
                point(j, 0.011, -0.049),
                point(j, 0.09, -0.25, -0.108),
                point(j, 0.109, -0.282, 0.215),
                point(j, 0.019, -0.05, 0.23),
              ],
              [sign * 0.032, 0, 0],
              p.metal,
              paint,
            );
            const blade = [
              point(j, 0.038, -0.277, -0.051),
              point(j, 0.198, -0.268, -0.165),
              point(j, 0.223, -0.245, -0.044),
              point(j, 0.112, -0.229, 0.24),
              point(j, 0.034, -0.246, 0.212),
            ];
            m.extrude(blade, [0, 0.032, 0], p.hull, copper);
            m.tube(blade[1], blade[2], 0.013, p.red);
            m.tube(point(j, 0.018, -0.015, 0.093), blade[3], 0.019, p.metal);
          }
        } else {
          for (const j of [0, 1, 3]) {
            const a = point(j, 0.103, -0.042),
              b = point(j, 0.103, -0.304, -0.062);
            m.tube(a, b, 0.027, p.metal);
            m.tube(point(j, 0, -0.041), a, 0.047, alloy, 10);
            const blade = [
              point(j, 0.092, -0.069, 0.083),
              point(j, 0.151, -0.061, -0.18),
              point(j, 0.152, -0.302, -0.23),
              point(j, 0.089, -0.308, 0.017),
            ];
            m.extrude(blade, [sign * 0.041, 0, 0], j === 1 ? cyan : cobalt, p.enamel);
            m.tube(blade[1], blade[2], 0.012, p.blue, 6);
            bolt(m, a, up, 0.028);
          }
        }
      }
    }

    function boost(m, mount, i) {
      const paint = accents[i];
      for (const s of sides) {
        const at = ([dx, h, z]) => [s * (mount.engineX - 0.132 + dx), mount.rackY + h, z];
        const side = [s, 0, 0];
        block(m, at, 0, -0.091, -1.03, 0.236, 0.146, 0.551, p.graphite, p.hull);
        const bottle = (dx, h, z, r, len, material) => {
          const back = at([dx, h, z]);
          turned(
            m,
            back,
            front,
            [
              [-0.024, 0.5 * r],
              [0, r * 0.94],
              [0.037, r],
              [len - 0.045, r],
              [len - 0.011, r * 0.86],
              [len, r * 0.42],
            ],
            [p.metal, paint, material, paint, alloy, p.metal],
            14,
          );
          for (const dz of [0.063, len - 0.068])
            m.tube(at([dx, h, z + dz]), at([dx, h, z + dz + 0.029]), r + 0.005, p.rubber, 14);
          flange(m, back, aft, r * 0.64, p.bright, lights[i], 12);
          m.tube(at([dx, h, z + len]), at([dx, h, z + len + 0.048]), r * 0.31, p.metal, 8);
        };
        if (i === 0) {
          bottle(0.008, 0.102, -1.304, 0.128, 0.471, teal);
          const base = at([0.12, 0.099, -0.988]);
          flange(m, base, side, 0.083, p.bright, ice);
          m.tube(at([0.147, 0.099, -0.988]), at([0.149, 0.122, -0.959]), 0.006, p.red, 6);
          m.tube(at([0.008, 0.245, -1.14]), at([0.008, 0.245, -0.951]), 0.017, p.bright, 10);
        } else if (i === 1) {
          for (let j = 0; j < 4; j++) {
            const z = -1.24 + j * 0.123;
            block(m, at, 0, 0.065, z, 0.222, 0.187, 0.111, p.darkGlass, alloy);
            block(m, at, 0, 0.169, z, 0.211, 0.024, 0.094, p.bright, p.metal);
            m.tube(at([0.116, 0.016, z]), at([0.116, 0.147, z]), 0.021, ice, 8);
            m.tube(at([-0.084, 0.183, z]), at([0.083, 0.183, z]), 0.013, j % 2 ? cobalt : cyan, 8);
          }
          hose(
            m,
            [
              [0.114, 0.144, -1.215],
              [0.14, 0.161, -1.163],
              [0.14, 0.161, -0.89],
              [0.12, 0.033, -0.805],
            ].map(at),
            0.016,
            p.bright,
          );
        } else if (i === 2) {
          bottle(0.052, 0.031, -1.318, 0.067, 0.516, copper);
          bottle(-0.066, 0.061, -1.297, 0.067, 0.492, gold);
          bottle(0.033, 0.166, -1.247, 0.085, 0.397, p.hull);
          hose(
            m,
            [
              [0.05, 0.15, -1.271],
              [0.128, 0.162, -1.241],
              [0.156, 0.116, -1.18],
              [0.153, 0.11, -0.956],
              [0.108, 0.045, -0.845],
            ].map(at),
            0.018,
            p.red,
          );
        } else {
          // A dark accumulator core, ceramic end caps and transverse bands.
          bottle(0.002, 0.106, -1.33, 0.115, 0.536, cobalt);
          for (let j = 0; j < 6; j++) {
            const z = -1.226 + j * 0.059;
            m.tube(
              at([0.002, 0.106, z]),
              at([0.002, 0.106, z + 0.026]),
              0.124,
              j % 2 ? p.blue : ice,
              14,
            );
          }
          for (const x of [-0.072, 0.072])
            m.tube(at([x, 0.212, -1.29]), at([x, 0.212, -0.84]), 0.018, p.bright, 8);
          m.tube(at([0.132, 0.102, -1.29]), at([0.132, 0.102, -0.826]), 0.023, p.hull);
        }
        hose(
          m,
          [
            [0, 0.049, -0.861],
            [0.077, 0.079, -0.767],
            [0.092, 0.045, -0.684],
            [0.031, -0.108, -0.626],
          ].map(at),
          0.026,
          paint,
        );
        for (const z of [-1.235, -0.848]) bolt(m, at([0.122, -0.08, z]), side, 0.019);
      }
    }

    function nose(m, mount, i) {
      const { rail, roof, tipY } = mount;
      const frontZ = rail.at(-1)[0],
        paint = [teal, p.enamel, cobalt, gold][i];
      const lift = [0.115, 0.075, 0.035, 0.086][i];
      const span = [0.31, 0.324, 0.498, 0.343][i];
      for (const s of sides) {
        const at = ([x, y, z]) => [s * x, y, z];
        const hood = roof.map((h, k) => {
          const r = rail[8 + k],
            w = span * [1, 0.96, 0.69, 0.32][k],
            y = h + lift * [0.7, 1, 0.92, 0.19][k];
          return [
            [0, y + 0.031, r[0]],
            [w * 0.56, y + 0.008, r[0]],
            [w, h - 0.057, r[0]],
            [w * 0.79, h - 0.135, r[0]],
          ].map(at);
        });
        m.grid(
          hood.map((r) => r.slice(0, 2)),
          i === 1 ? p.hull : paint,
          up,
        );
        m.grid(
          hood.map((r) => r.slice(1, 3)),
          i === 0 ? p.carbon : p.team,
          up,
        );
        m.grid(
          hood.map((r) => r.slice(2)),
          p.hull,
          [s, 0, 0],
        );
        for (const end of [0, 3]) m.face(hood[end], p.hull, end ? front : aft);
        hose(
          m,
          hood.map((r) => r[1]),
          0.012,
          i === 1 ? p.red : ice,
        );
        if (i === 0) {
          const duct = at([0.141, roof[0] + 0.049, rail[8][0]]);
          m.tube(add(duct, [0, -0.068, -0.16]), duct, 0.058, alloy, 14, 0.118);
          flange(m, duct, front, 0.117, teal, ice);
          for (const dy of [-0.034, 0, 0.034])
            m.tube(add(duct, [-0.061, dy, 0.036]), add(duct, [0.061, dy, 0.036]), 0.009, p.metal);
        } else if (i === 1) {
          for (let k = 0; k < 3; k++) {
            const light = at([0.072 + 0.102 * k, roof[2] - 0.026 + k * 0.023, rail[10][0] - 0.076 * k]);
            m.tube(add(light, [0, -0.029, -0.152]), light, 0.068, p.hull, 12, 0.061);
            flange(m, light, front, 0.059, p.metal, ice);
            m.tube(light, add(light, [0, 0, 0.02]), 0.034, k === 2 ? amber : ice, 12);
          }
        } else if (i === 2) {
          const fin = [
            hood[0][1],
            at([0.54, roof[0] - 0.082, rail[8][0] - 0.175]),
            at([0.628, roof[1] - 0.072, rail[8][0] + 0.011]),
            at([0.285, roof[2] - 0.031, rail[10][0]]),
            hood[2][1],
          ];
          m.extrude(fin, [0, 0.027, 0], cobalt, p.metal);
          hose(m, fin.slice(1, 4), 0.017, p.blue);
        } else {
          const y = tipY + 0.012;
          const bar = [
            [0, y, frontZ - 0.19],
            [0.372, y - 0.081, frontZ - 0.335],
            [0.385, y - 0.075, frontZ - 0.049],
            [0.278, y - 0.043, frontZ + 0.06],
            [0, y, frontZ + 0.085],
          ].map(at);
          m.extrude(bar, [0, 0.059, 0], p.hull, gold);
          hose(
            m,
            bar.slice(2).map((pt) => add(pt, [0, 0.04, 0.007])),
            0.016,
            amber,
          );
          for (let k = 0; k < 3; k++)
            bolt(m, at([0.101 + k * 0.094, y + 0.06 - k * 0.016, frontZ - 0.025]), up);
        }
        const railLip = rail
          .slice(7)
          .map(([z, w, y], j) =>
            at([w + 0.007 + (i === 2 ? 0.069 : 0.021) * Math.sin(j * 0.71), y - 0.021, z + 0.006 * j]),
          );
        hose(m, railLip, 0.026, i === 1 ? p.enamel : p.hull);
        hose(
          m,
          railLip.map((point) => add(point, [s * 0.015, 0.017, 0])),
          0.011,
          paint,
        );
      }
    }
    function spoiler(m, mount, i) {
      const z = mount.rail[0][0],
        paint = [teal, p.enamel, copper, cyan][i];
      const y = [0.783, 0.922, 0.895, 0.803][i];
      const wing = (profile, color, light) => {
        const sections = profile.map(([x, h, d, width]) => [
          [x, h - 0.023, z + d - width * 0.52],
          [x, h + 0.019, z + d - width * 0.52],
          [x, h + 0.036, z + d + width * 0.21],
          [x, h - 0.002, z + d + width * 0.5],
          [x, h - 0.026, z + d + width * 0.23],
        ]);
        m.grid(
          sections.map((r) => r.slice(1, 4)),
          color,
          up,
        );
        m.grid(
          sections.map((r) => [r[3], r[4], r[0]]),
          p.graphite,
          [0, -1, 0],
        );
        m.grid(
          sections.map((r) => r.slice(0, 2)),
          alloy,
          aft,
        );
        m.face(sections.at(-1), p.metal, [1, 0, 0]);
        m.face(sections[0], p.metal, [-1, 0, 0]);
        hose(
          m,
          sections.map((r) => mix(r[0], r[1], 0.54)),
          0.01,
          light,
          6,
        );
      };
      for (const s of sides) {
        const at = ([x, h, d]) => [s * x, h, z + d];
        block(m, at, 0.398, 0.333, 0.154, 0.117, 0.11, 0.217, p.metal, p.hull);
        const topY = y - (i === 0 ? 0.104 : i === 3 ? 0.167 : 0);
        const post = [
          [0.397, 0.354, 0.047],
          [0.397, 0.354, 0.231],
          [0.397, topY, 0.098],
          [0.397, topY, -0.078],
        ].map(at);
        m.extrude(post, [0.034 * s, 0, 0], p.hull, paint);
        m.tube(at([0.437, 0.357, 0.115]), at([0.437, topY, 0.019]), 0.012, lights[i], 6);
        for (const h of [0.401, topY - 0.047])
          bolt(m, at([0.436, h, 0.09 - (h - 0.405) * 0.11]), [s, 0, 0], 0.017);
      }
      if (i === 0) {
        wing(
          [
            [-0.782, 0.918, -0.052, 0.143],
            [-0.65, 0.772, -0.015, 0.206],
            [-0.402, 0.677, 0.003, 0.218],
            [0, y, 0.034, 0.23],
            [0.402, 0.677, 0.003, 0.218],
            [0.65, 0.772, -0.015, 0.206],
            [0.782, 0.918, -0.052, 0.143],
          ],
          teal,
          ice,
        );
      } else if (i === 1) {
        for (const h of [y - 0.198, y])
          wing(
            [
              [-0.712, h + 0.022, -0.025, 0.146],
              [0, h, 0.04, 0.252],
              [0.712, h + 0.022, -0.025, 0.146],
            ],
            h === y ? p.enamel : p.hull,
            h === y ? amber : ice,
          );
        for (const s of sides) {
          const tip = [
            [0.7, 0.638, -0.124],
            [0.7, 1.016, -0.11],
            [0.7, 1.043, 0.061],
            [0.7, 0.687, 0.143],
          ].map(([x, h, d]) => [s * x, h, z + d]);
          m.extrude(tip, [s * 0.025, 0, 0], p.team, alloy);
          m.tube(tip[0], tip[1], 0.014, amber);
        }
      } else if (i === 2) {
        wing(
          [
            [-0.78, 0.811, -0.241, 0.137],
            [-0.37, y, -0.023, 0.238],
            [0, 1.031, 0.197, 0.26],
            [0.37, y, -0.023, 0.238],
            [0.78, 0.811, -0.241, 0.137],
          ],
          copper,
          p.red,
        );
        wing(
          [
            [-0.423, y - 0.165, 0.043, 0.095],
            [0, y - 0.123, -0.082, 0.191],
            [0.423, y - 0.165, 0.043, 0.095],
          ],
          p.hull,
          ice,
        );
      } else {
        // Closed oval wing with a hollow centre, shaped leading edge and
        // inset luminous trailing strip. No cap across the opening.
        const ring = (r, d) =>
          Array.from({ length: 44 }, (_, k) => {
            const a = (k * tau) / 44;
            return [
              0.744 * Math.sin(a) * r,
              y + 0.244 * Math.cos(a) * r,
              z + d - 0.036 * Math.cos(2 * a),
            ];
          });
        m.grid(
          [
            ring(1, -0.079),
            ring(1.02, 0.022),
            ring(0.99, 0.112),
            ring(0.884, 0.115),
            ring(0.846, 0),
            ring(0.875, -0.079),
            ring(1, -0.079),
          ],
          p.hull,
          null,
          true,
        );
        m.grid([ring(0.995, -0.08), ring(0.89, -0.08)], cyan, aft, true);
        const path = ring(0.95, -0.083);
        hose(m, [...path, path[0]], 0.013, ice);
        wing(
          [
            [-0.708, y, -0.004, 0.128],
            [0, y - 0.064, 0.005, 0.187],
            [0.708, y, -0.004, 0.128],
          ],
          p.enamel,
          p.blue,
        );
      }
    }

    // Subdivide along the two projected panel coordinates. Work only inside
    // the current triangle's range, rather than iterating the entire stencil.
    function vinyl({ sheet, draw, u, v, a, b, pad, skirt }, i) {
      const t = (point) => (v(point) - a) / (b - a);
      const tiles = (poly, f, fn) => {
        if (poly.length < 3) return;
        const values = poly.map(f);
        const end = Math.floor(Math.max(...values));
        for (let k = Math.floor(Math.min(...values)); k <= end; k++) {
          const cell = band(poly, f, k, k + 1);
          if (cell.length >= 3) fn(cell, k);
        }
      };
      const pitch = pad ? 0.126 : skirt ? 0.276 : 0.225;
      if (i === 0) {
        const f = (pt) => u(pt) / pitch + t(pt) * 1.3;
        const g = (pt) => u(pt) / pitch - t(pt) * 1.3;
        tiles(sheet, f, (row, x) =>
          tiles(row, g, (cell, y) => {
            draw(cell, [p.enamel, p.hull, teal, gold][(x + 2 * y) & 3]);
          }),
        );
      } else if (i === 1) {
        const f = (pt) => (u(pt) / pitch) * 1.63 + t(pt) * 1.31;
        tiles(sheet, f, (stripe, k) => {
          const seam = (pt) => f(pt) - k + 0.37 * t(pt);
          draw(band(stripe, seam, 0, 0.673), p.hull);
          draw(band(stripe, seam, 0.673, 1.37), p.enamel);
        });
      } else if (i === 2) {
        const f = (pt) => (u(pt) / pitch) * 2;
        tiles(sheet, f, (strip, k) => {
          const phase = (n) => 0.197 * Math.cos(n * 0.74);
          const wave = (pt) => t(pt) - phase(k) - (phase(k + 1) - phase(k)) * (f(pt) - k);
          for (const [lo, hi, paint] of [
            [-0.21, 0.19, cobalt],
            [0.19, 0.28, p.enamel],
            [0.28, 0.53, cyan],
            [0.53, 0.61, p.hull],
            [0.61, 0.71, p.enamel],
            [0.71, 1.21, teal],
          ])
            draw(band(strip, wave, lo, hi), paint);
        });
      } else {
        const f = (pt) => (u(pt) / pitch) * 1.78;
        const g = (pt) => t(pt) * 3.54;
        tiles(sheet, f, (strip, k) => {
          draw(band(strip, f, k, k + 0.1), ice);
          const cell = band(strip, f, k + 0.1, k + 1);
          tiles(cell, g, (row, l) => {
            draw(band(row, g, l, l + 0.136), p.enamel);
            draw(
              band(row, g, l + 0.136, l + 1),
              [(k + l) % 3 === 0 ? pink : violet, p.hull][(k + l) & 1],
            );
          });
        });
      }
    }

    function neon(m, mount, i) {
      const primary = [ice, p.red, [0.01, 0.966, 0.673, 5], [0.255, 0.4, 1, 5]][i];
      const accent = [p.blue, amber, ice, [0.723, 0.21, 1, 5]][i];
      for (const s of sides) {
        const line = mount.rail.map(([z, w, y]) => [s * (w + 0.014), y + 0.008, z]);
        const [z, w, h] = mount.rail[0];
        line.unshift([s * 0.214, h, z - 0.04], [s * (w - 0.075), h + 0.004, z - 0.038]);
        const bow = mount.rail.at(-1);
        line.push([0, bow[2] + 0.01, bow[0] + 0.021]);
        hose(m, line, 0.019, primary);
        for (let j = 2; j < line.length - 2; j++) {
          const a = line[j],
            b = line[j + 1];
          const point = (k, y) => add(mix(a, b, k), [s * 0.009, y, 0.002]);
          if (i === 0) {
            m.tube(point(0.065, 0.049), point(0.923, 0.049), 0.011, accent);
          } else if (i === 1) {
            for (let k = 0; k < 3; k++)
              m.tube(
                point(k / 3, 0.008),
                point((k + 0.67) / 3, 0.088 - 0.017 * k),
                0.016,
                accent,
                7,
                0.004,
              );
          } else if (i === 2) {
            const wave = Array.from({ length: 6 }, (_, k) =>
              point(k / 5, 0.051 + 0.027 * Math.sin((j + k / 5) * Math.PI)),
            );
            hose(m, wave, 0.011, accent);
          } else {
            for (let k = 0; k < 2; k++) {
              const path = [
                point(k / 2, 0.016),
                point(k / 2 + 0.189, 0.065),
                point(k / 2 + 0.366, 0.018),
              ];
              hose(m, path, 0.012, k ? accent : primary);
            }
          }
        }
        // Separate stern markers stay visible from the pursuit camera.
        const tail = mount.rail
          .slice(0, 4)
          .map(([z, w, y], k) => [s * (w - 0.036 - 0.011 * k), y + 0.088 + 0.045 * k, z]);
        hose(m, tail, 0.015, primary);
        for (let j = 0; j <= i; j++) {
          const corner = [s * (0.203 + 0.055 * j), h + 0.061, z - 0.042];
          m.tube(corner, add(corner, [s * 0.031, 0.067, 0.006]), 0.012, accent);
        }
      }
    }

    function exhaust(m, mount, i) {
      const stern = mount.rail[0][0],
        x0 = mount.pump.length === 2 ? 0.459 : 0.495;
      for (const s of sides) {
        const at = ([dx, h, d]) => [s * (x0 + dx), h, stern - d];
        const mountAxis = at([-0.005, 0.336, 0.042]);
        m.tube(at([-0.084, 0.282, -0.135]), mountAxis, 0.104, p.hull, 14, 0.126);
        const nozzle = (dx, h, d, r, n, paint) => {
          const root = at([dx, h, 0.011]);
          const profile = [
            [0, r * 0.81],
            [0.053, r],
            [d - 0.072, r * 0.96],
            [d - 0.054, r * 1.073],
            [d - 0.023, r * 1.08],
            [d, r],
            [d, r * 0.826],
            [d - 0.013, r * 0.805],
            [d - 0.077, r * 0.705],
          ];
          turned(
            m,
            root,
            aft,
            profile,
            [alloy, p.graphite, p.metal, paint, p.bright, paint, lights[i], p.inset, p.inset],
            n,
          );
        };
        if (i === 0) {
          nozzle(0, 0.333, 0.247, 0.043, 6, teal);
          for (let k = 0; k < 6; k++) {
            const t = (k * tau) / 6;
            nozzle(Math.sin(t) * 0.083, 0.333 + Math.cos(t) * 0.083, 0.206, 0.042, 6, teal);
          }
        } else if (i === 1) {
          nozzle(0.018, 0.335, 0.266, 0.131, 10, gold);
          for (let k = 0; k < 9; k++) {
            const a = (k * tau) / 9;
            const xy = (r, d) => at([0.018 + r * Math.sin(a), 0.335 + r * Math.cos(a), d]);
            m.tube(xy(0.113, 0.066), xy(0.151, 0.211), 0.012, p.bright, 6, 0.007);
          }
          m.tube(at([0.018, 0.335, 0.161]), at([0.018, 0.335, 0.282]), 0.051, gold, 12, 0.011);
        } else if (i === 2) {
          nozzle(0.042, 0.349, 0.341, 0.099, 16, copper);
          nozzle(-0.102, 0.347, 0.195, 0.054, 12, p.metal);
          for (let j = 0; j < 3; j++) {
            const a = (j * tau) / 3;
            const coord = (d, r) => at([0.042 + r * Math.cos(a), 0.349 + r * Math.sin(a), d]);
            const fin = [
              coord(0.083, 0.088),
              coord(0.173, 0.147),
              coord(0.312, 0.115),
              coord(0.302, 0.091),
            ];
            m.extrude(fin, [s * Math.sin(a) * 0.016, -s * Math.cos(a) * 0.016, 0], copper, alloy);
          }
        } else {
          for (const dx of [-0.062, 0.062])
            for (const dy of [-0.061, 0.061])
              nozzle(dx, 0.343 + dy, 0.269 + dx * 0.32 + dy * 0.39, 0.059, 12, dx > 0 ? cobalt : cyan);
          hose(
            m,
            [
              [-0.104, 0.208, 0.089],
              [-0.151, 0.316, 0.09],
              [-0.107, 0.464, 0.089],
              [0.118, 0.464, 0.089],
              [0.16, 0.33, 0.079],
              [0.103, 0.201, 0.081],
            ].map(at),
            0.016,
            p.bright,
          );
        }
      }
    }
    const factory = tools.factoryKit?.({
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
    });
    return { engine, pump, handling, boost, nose, spoiler, vinyl, neon, exhaust, factory };
  };
})();
