(() => {
  "use strict";
  const { Mesh, oval, rig, extend, collections, add, sub, mul, unit, cross } = SeaRace.craftTools;
  // The footpads are fixed to the deck, the ankle wraps share the shin
  // transforms. Both use the same joint coordinates as the leg solver.
  const standard = [
    ["#172333", "#0e1722", "#fb791f", "#ebf6fd"],
    ["#1951a0", "#101e3e", "#48f8ea", "#f4ffff"],
    ["#9be5ed", "#142b46", "#edf9ff", "#00cbe9"],
    ["#f44891", "#341847", "#ffcfdc", "#72f2fa"],
    ["#527083", "#132231", "#fdd356", "#a6bbc5"],
    ["#fec51f", "#362224", "#ff6622", "#fff7ea"],
    ["#29ba97", "#163231", "#e4fb7d", "#f0f9cb"],
    ["#b9d1de", "#22395d", "#007fcd", "#ffffff"],
    ["#5042be", "#12173b", "#c07bff", "#adfdff"],
    ["#ec4629", "#2a1519", "#ffb935", "#fffef8"],
  ];
  const color = (id) => SeaRace.wardrobe.series(id)?.palette ?? standard[id] ?? standard[0];
  const inks = (id) => color(id).map((h) => collections.paint(h, 21));
  const tread = collections.paint("#0e141e");

  // Interpolate the last and its seam lines with the same tangents. Limit
  // the slope at extrema so the toe roll never overshoots the outsole.
  function station(rows, u) {
    const i = Math.min(rows.length - 2, Math.floor(u)), t = u - i;
    const a = rows[Math.max(0, i - 1)], b = rows[i], c = rows[i + 1];
    const d = rows[Math.min(rows.length - 1, i + 2)];
    const slope = (x, y) => x * y > 0 ? 2 * x * y / (x + y) : 0;
    return b.map((x, j) => {
      const step = c[j] - x;
      const left = i ? slope(x - a[j], step) : step;
      const right = i + 2 < rows.length ? slope(step, d[j] - c[j]) : step;
      return x + t * t * (3 - 2 * t) * step + t * (1 - t) * ((1 - t) * left - t * right);
    });
  }
  const sample = (steps, fn) => Array.from({ length: steps + 1 }, (_, i) => fn(i / steps));

  // Sweep one continuous oval along a lace or pull loop. The end caps are
  // buried in the shoe. Only the two ends of the strip have a seam.
  function cord(mesh, path, normal, width, height, ink, n) {
    const rings = path.map((p, i) => {
      const tangent = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const u = unit(cross(normal, tangent)), v = cross(tangent, u);
      return Array.from({ length: n }, (_, j) => {
        const a = 2 * Math.PI * j / n;
        return add(p, add(mul(u, width * Math.cos(a)), mul(v, height * Math.sin(a))));
      });
    });
    mesh.grid(rings, ink, null, true);
    mesh.face(rings[0], ink, sub(path[0], path[1]));
    mesh.face(rings.at(-1), ink, sub(path.at(-1), path.at(-2)));
  }
  // Four constructions, each with a separate sole, toe reinforcement and
  // fasteners. The arch and heel share one foot-shaped, tapered last.
  function shoe(mesh, id, detail, selectedSide) {
    const [main, base, accent, stitch] = inks(id);
    const family = id % 4,
      tier = Math.floor(id / 4);
    const n = detail ? 44 : 20;
    for (const side of [-1, 1]) {
      if (selectedSide && selectedSide !== side) continue;
      const [x, y, z] = rig.ankle(side);
      const at = (u, v, w) => [x + side * u, y + v, z + w];
      const sole = 0.019 + 0.002 * (tier % 3);
      const heel = -0.077;
      const toe = 0.199 + 0.003 * family;
      const ring = (h, rx, back, front) => [
        0.262 + h,
        rx,
        (front - back) * 0.5,
        z + (front + back) * 0.5,
        x,
      ];
      const contour = (rows, c, shape = 0.72, caps = false) => mesh.skin(rows, c, n, shape, caps);
      contour(
        [
          ring(0, 0.068, heel, toe - 0.007),
          ring(0.004, 0.074, heel - 0.003, toe),
          ring(sole - 0.003, 0.077, heel - 0.004, toe + 0.002),
          ring(sole, 0.076, heel - 0.003, toe),
        ],
        tread,
        0.68,
        true,
      );
      contour(
        [
          ring(sole - 0.002, 0.076, heel - 0.003, toe),
          ring(sole + 0.005, 0.078, heel - 0.002, toe + 0.001),
          ring(sole + 0.011, 0.076, heel, toe - 0.001),
        ],
        family === 3 ? accent : stitch,
        0.702,
      );
      const last = [
        ring(sole + 0.009, 0.076, heel, toe),
        ring(0.046, 0.075, heel - 0.002, toe - 0.005),
        ring(0.058, 0.074, heel - 0.001, toe - 0.018),
        ring(0.068, 0.073, heel, toe - 0.059),
        ring(0.081, 0.069, heel + 0.002, 0.114),
        ring(0.101, 0.067, heel + 0.005, 0.087),
        ring(0.124, 0.065, heel + 0.009, 0.072),
        ring(0.143, 0.056, heel + 0.02, 0.057),
      ];
      const step = detail ? 3 : 1;
      const foot = sample((last.length - 1) * step, (t) => station(last, (last.length - 1) * t));
      const section = (start, end) => foot.slice(start * step, end * step + 1);
      contour(foot, main, 0.83, true);
      const lifted = (rows, off) => rows.map(([h, w, r, z, x]) => [h, w + off, r + off, z, x]);
      mesh.panel(lifted(section(0, 3), 0.0025), base, -0.83, 0.83, n >> 1, 0.83);
      mesh.panel(lifted(section(0, 5), 0.002), base, 2.4, 3.882, n >> 1, 0.83);
      const arc = (rows, a, b, c, off = 0.003) => {
        const angles = a.map((v, i) => side > 0 ? [v, b[i]] : [-b[i], -v]);
        const ends = sample(rows.length - 1, (t) => station(angles, (a.length - 1) * t));
        mesh.panel(lifted(rows, off), c, ends.map(v => v[0]), ends.map(v => v[1]), 10, 0.83);
      };
      // Sculpted outer guard rises from the midsole. Different lacing
      // patterns, drainage ports and edge stitching distinguish each model.
      const rise = 0.07 * tier;
      arc(
        section(0, 5),
        [1.23 - rise, 1.39 - rise, 1.52, 1.83, 1.99, 2.19],
        [2.4, 2.58, 2.55, 2.57, 2.62, 2.66],
        base,
      );
      arc(
        section(1, 5),
        [1.19 - rise, 1.48 - rise, 1.76, 1.98, 2.1],
        [1.41 - rise, 1.67 - rise, 1.94, 2.17, 2.37],
        accent,
        0.0042,
      );
      for (let j = 0; j < 2 + (tier % 4); j++) {
        const zz = 0.113 - j * 0.018;
        mesh.tube(at(0.067, -0.047, zz), at(0.077, -0.047, zz), 0.0044, base, 8);
        mesh.tube(at(0.077, -0.047, zz), at(0.078, -0.047, zz), 0.0023, stitch, 7);
      }
      if (family === 1 || family === 3) {
        for (const j of family === 1 ? [2, 4] : [3]) {
          const strap = lifted(section(j, j + 1), 0.005);
          mesh.panel(strap, base, -1.47, 1.47, n >> 1, 0.83);
          const clamp = oval(station(strap, step * 0.52), side * 0.89, 0.83);
          mesh.blob(clamp, [0.012, 0.011, 0.017], accent, 16, 8);
        }
      } else {
        // The two diagonals share eyelets, crossing at different heights.
        // The tip of each lace is tucked into the upper by the edge falloff.
        const crossings = 3 + (tier % 2);
        for (let i = 0; i < crossings; i++) {
          for (const s of [-1, 1]) {
            const path = sample(detail ? 18 : 10, (t) => {
              const stationId = 2.68 + (i + t) * 2.14 / crossings;
              const row = station(last, stationId);
              const a = s * (1 - 2 * t) * (0.735 - (stationId - 2.68) * 0.085);
              const p = oval(row, a, 0.83);
              const hi = s === (i % 2 ? -1 : 1);
              const height = 0.0038 + (hi ? 0.005 * Math.sin(Math.PI * t) ** 4 : 0)
                - 0.005 * Math.abs(1 - 2 * t) ** 6;
              return add(p, [0, height, height * 0.65]);
            });
            cord(mesh, path, [0, 1, 0.6], 0.0031, 0.0022, i % 2 ? accent : stitch, 8);
          }
        }
      }
      // Ribbed toe roll and replaceable heel pull-loop.
      const a = family === 2 ? 0.92 : 0.64;
      const rim = lifted([last[2]], 0.0033)[0];
      const welt = sample(detail ? 20 : 10, t => oval(rim, a * (2 * t - 1), 0.83));
      cord(mesh, welt, [0, 1, 0], 0.0019, 0.0018, accent, 8);
      const loop = sample(detail ? 26 : 14, (t) => {
        const u = 1 - t;
        return at(0, 0.009 * u ** 3 + 0.102 * t * u * u + 0.204 * u * t * t + 0.04 * t ** 3,
          -0.055 * u ** 3 - 0.306 * t * u * u - 0.248 * u * t * t - 0.044 * t ** 3);
      });
      cord(mesh, loop, [1, 0, 0], 0.0037, 0.0098, accent, detail ? 12 : 8);
      for (let j = 0; j < 5 + family; j++) {
        const zz = -0.045 + (0.203 * j) / (4 + family);
        mesh.tube(at(0.071, -0.091, zz - 0.007), at(0.077, -0.081, zz), 0.0032, base, 5);
      }
    }
  }
  function cuffs(parts, id, detail) {
    const [main, base, accent, stitch] = inks(id);
    const h = 0.077 + 0.009 * (id % 4) + 0.0032 * Math.floor(id / 4);
    const n = detail ? 40 : 16;
    for (const side of [-1, 1]) {
      const m = new Mesh();
      const ring = (y, w) => [y, w, w + 0.006, -0.003];
      const row = [
        ring(-0.018, 0.059),
        ring(-0.004, 0.066),
        ring(0.01, 0.069),
        ring(0.019, 0.068),
        ring(h - 0.037, 0.063),
        ring(h - 0.027, 0.064),
        ring(h - 0.012, 0.067),
        ring(h - 0.004, 0.067),
        ring(h, 0.066),
        ring(h + 0.004, 0.062),
        ring(h + 0.005, 0.057),
        ring(h + 0.003, 0.052),
        ring(h - 0.002, 0.047),
      ];
      m.skin(row, base, n, 0.937, false);
      m.skin([ring(0.012, 0.07), ring(h - 0.025, 0.066), ring(h - 0.022, 0.066)], main, n, 0.91, false);
      m.skin([ring(h - 0.018, 0.068), ring(h - 0.008, 0.069)], accent, n, 0.91, false);
      m.skin([ring(h - 0.01, 0.0696), ring(h - 0.008, 0.0696)], stitch, n, 0.91, false);
      const at = (x, y, z) => [x * side, y, z],
        r = 0.023 + 0.0022 * (id % 5);
      if (id % 4 !== 1) {
        m.tube(at(0.055, 0.029, 0), at(0.071, 0.029, 0), r + 0.004, base, n);
        m.tube(at(0.071, 0.029, 0), at(0.076, 0.029, 0), r, accent, n, r - 0.004);
        m.tube(at(0.076, 0.029, 0), at(0.077, 0.029, 0), r * 0.63, base, n);
        for (let j = -1; j < 2; j++)
          m.tube(
            at(0.077, 0.03 + j * 0.007, -0.009),
            at(0.078, 0.025 + j * 0.007, 0.009),
            0.0014,
            stitch,
            5,
          );
      } else {
        const piping = sample(16, (t) => oval(
          ring(0.012 + (h - 0.033) * t ** 1.6, 0.069 + 0.0015 * Math.sin(t * Math.PI)),
          side * (2.31 - 1.42 * t), 0.91,
        ));
        cord(m, piping, [side, 0, 0], 0.0045, 0.0039, stitch, 8);
      }
      if (id >= 12) {
        for (let j = -1; j <= 1; j++) {
          m.tube(
            at(0.066, h - 0.033, j * 0.013),
            at(0.071, h - 0.023, j * 0.013 + 0.006),
            0.0022,
            accent,
            6,
          );
        }
      }
      const index = side > 0 ? 9 : 11;
      parts[index] = extend(parts[index], m);
    }
  }
  SeaRace.craftTools.footwear = { shoe, cuffs };
})();
