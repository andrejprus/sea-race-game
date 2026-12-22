(() => {
  "use strict";
  const tools = globalThis.SeaRace.craftTools;
  const { Mesh, palette: p, rig } = tools;
  const tau = Math.PI * 2;
  // Build each finger around the actual grip axis. The first knuckles rise
  // under the dorsal guard. The fingertips close back underneath the bar.
  function hand(mesh, side, detailed) {
    const count = detailed ? 14 : 8;
    mesh.blob([side * 0.375, 0.079, -0.096], [0.068, 0.048, 0.057], p.suit, count * 2, count);
    mesh.blob(rig.grip(side), [0.055, 0.052, 0.059], p.carbon, count * 2, count);
    mesh.blob([side * 0.32, 0.043, -0.092], [0.023, 0.031, 0.038], p.suit, count, count >> 1);
    mesh.blob([side * 0.332, 0.026, -0.074], [0.026, 0.018, 0.033], p.rubber, count, count >> 1);
    for (let digit = 0; digit < 4; digit++) {
      const xs = 0.329 + digit * 0.029;
      const height = 1 - 0.058 * Math.abs(digit - 1.1);
      const loop = (t, depth = 0) => {
        const angle = -0.61 + 4.11 * t;
        const u = Math.cos(angle),
          v = Math.sin(angle);
        const radial = 0.031 + 0.023 * Math.exp(-((t - 0.05) ** 2) / 0.079);
        const tip = Math.min(1, Math.sqrt(Math.max(0.002, (1 - t) * 10)));
        const rx = (digit === 3 ? 0.013 : 0.0143) * tip + depth;
        const ry = 0.014 * height * tip * (1 + 0.11 * Math.cos(4 * Math.PI * t)) + depth;
        const x = side * (xs + 0.0025 * Math.cos(t * 2.7 + digit));
        return Array.from({ length: count }, (_, i) => {
          const a = (tau * i) / count;
          const radius = radial + ry * Math.sin(a);
          return [x + rx * Math.cos(a), 0.052 + u * radius, -0.078 + v * radius];
        });
      };
      const steps = detailed ? 22 : 12;
      mesh.grid(
        Array.from({ length: steps + 1 }, (_, i) => loop(i / steps)),
        p.rubber,
        null,
        true,
      );
      for (const [a, b, color] of [
        [0.135, 0.349, p.graphite],
        [0.385, 0.526, p.suit],
      ]) {
        const rows = [a, a + 0.024, (a + b) * 0.5, b - 0.018, b].map((t, j) =>
          loop(t, j === 0 || j === 4 ? 0.0006 : 0.003),
        );
        mesh.grid(rows, color, null, true);
      }
      mesh.grid(
        [loop(0.277, 0.0036), loop(0.31, 0.0036)],
        digit === 0 ? p.chalk : p.carbon,
        null,
        true,
      );
    }
    for (let j = 0; j < 3; j++) {
      const x = side * (0.345 + 0.03 * j);
      mesh.blob(
        [x, 0.124 - 0.004 * Math.abs(j - 1), -0.088],
        [0.014, 0.011, 0.029],
        p.graphite,
        count,
        count >> 1,
      );
      mesh.tube([x - 0.005, 0.133, -0.092], [x + 0.005, 0.133, -0.083], 0.0023, p.chalk, 6);
    }
  }
  function wrist(detail) {
    const m = new Mesh(),
      n = detail ? 36 : 20;
    m.skin(
      [
        [0.009, 0.055, 0.057],
        [0.02, 0.06, 0.062],
        [0.046, 0.058, 0.06],
        [0.066, 0.054, 0.056],
        [0.071, 0.041, 0.041],
      ],
      p.carbon,
      n,
      1,
      false,
    );
    m.skin(
      [
        [0.025, 0.0605, 0.063],
        [0.032, 0.0603, 0.062],
      ],
      p.chalk,
      n,
      1,
      false,
    );
    m.skin(
      [
        [0.048, 0.059, 0.061],
        [0.061, 0.057, 0.0585],
      ],
      p.jacket,
      n,
      1,
      false,
    );
    m.panel(
      [
        [0.019, 0.063, 0.065],
        [0.055, 0.062, 0.063],
      ],
      p.rubber,
      -0.48,
      0.46,
      9,
    );
    m.panel(
      [
        [0.032, 0.064, 0.066],
        [0.041, 0.064, 0.065],
      ],
      p.chalk,
      -0.14,
      0.32,
      6,
    );
    return m;
  }
  tools.glovedHand = hand;
  tools.wrist = wrist;
})();
