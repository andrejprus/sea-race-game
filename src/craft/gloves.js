(() => {
  "use strict";
  const tools = globalThis.SeaRace.craftTools;
  const { Mesh, palette: p } = tools;
  const tau = Math.PI * 2;
  const smooth = (x) => {
    const t = Math.min(1, Math.max(0, x));
    return t * t * (3 - 2 * t);
  };
  const arc = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const power = (x, e) => Math.sign(x) * Math.abs(x) ** e;

  // The axis of the 42 mm grip is below and ahead of the wrist anchor.
  // The palm arches over the bar, narrowing towards the little finger.
  // z, centre x, half width, inner and outer heights, in millimetres.
  const palm = [
    [-161,384,13,58,87], [-157,383,27,42,99], [-149,380,43,33,108],
    [-137,378,54,28,115], [-122,376,59,25,121], [-112,375,62,27,124],
    [-106,374,63,33,125], [-102,374,64,43,126], [-99,374,64,56,126],
    [-96,374,64,65,126], [-91,374,64,70,126], [-85,374,63,73,125],
    [-79,374,62,74,122], [-73,374,60,74,116], [-67,373,57,72,106],
    [-62,372,51,69,97], [-59,371,39,68,90], [-57,370,23,71,82],
  ];
  function metacarpus(m, side, n) {
    const rings = palm.map(([z, x, r, bottom, top]) =>
      Array.from({ length: n }, (_, i) => {
        const a = i * tau / n, u = power(Math.cos(a), 0.79), v = power(Math.sin(a), 0.74);
        const outer = 1.8 * u * side * smooth((z + 147) / 55);
        return [(side * x + r * u) / 1000, (bottom + (top - bottom) * (v + 1) / 2 - outer) / 1000, z / 1000];
      }),
    );
    m.grid(rings, p.suit, null, true);
    m.face(rings[0], p.suit, [0, 0, -1]);
    m.face(rings.at(-1), p.suit, [0, 0, 1]);
  }

  // Sample the top of the same superellipse as the palm. Interpolate the
  // two heights, just as a strip of triangles between the stations does.
  function surface(side, x, z, offset) {
    const height = ([d, center, width, lo, hi]) => {
      const u = (1000 * x - center) / width;
      const v = Math.max(0, 1 - Math.abs(u) ** (2 / 0.79)) ** (0.74 / 2);
      return lo + (hi - lo) * (v + 1) / 2 - 1.8 * u * smooth((d + 147) / 55);
    };
    const depth = 1000 * z;
    let i = 1;
    while (i < palm.length - 1 && palm[i][0] < depth) ++i;
    const a = palm[i - 1], b = palm[i];
    const t = (depth - a[0]) / (b[0] - a[0]);
    return [side * x, (height(a) * (1 - t) + height(b) * t) / 1000 + offset, z];
  }

  // Round each corner, turn down the rim into the backing and subdivide
  // the top so even long strips follow the curve across the knuckles.
  function guard(m, side, detail, outline, paint, rise = 0.005, backing = 0) {
    const n = outline.length;
    const mean = (axis) => outline.reduce((sum, p) => sum + p[axis], 0) / n;
    const x = mean(0), z = mean(1);
    const size = Math.max(...outline.map(([u, w]) => Math.hypot(u - x, w - z)));
    const cuts = size < 0.012 ? 1 : size < 0.032 ? 2 : 3;
    const edge = !detail ? outline : outline.flatMap((p, i) => {
      const a = outline[(i + n - 1) % n], b = outline[(i + 1) % n];
      return arc(cuts, (t) => p.map((c, j) =>
        c + 0.28 * ((1 - t) ** 2 * (a[j] - c) + t * t * (b[j] - c))));
    });
    const section = [[1, -0.0007]];
    if (detail && rise > 0.002) section.push([0.96, rise * 0.58], [0.85, rise * 0.9]);
    section.push([0.72, rise]);
    if (detail && size > 0.012) section.push([0.4, rise]);
    if (detail && size > 0.032) section.push([0.2, rise]);
    const rings = section.map(([r, h]) =>
      edge.map(([u, w]) => surface(side, x + (u - x) * r, z + (w - z) * r, backing + h)));
    m.grid(rings, paint, [0, 1, 0], true);
    m.face(rings.at(-1), paint, [0, 1, 0]);
  }

  function knuckles(shield, paint, trim, rise, backing = 0) {
    for (let j = 0; j < 4; j++) {
      const x = 0.334 + j * 0.026;
      const z = -0.098 - 0.003 * Math.abs(j - 1.2) + (j === 3 ? -0.005 : 0);
      shield([
        [x - 0.011, z + 0.013], [x - 0.008, z - 0.021],
        [x + 0.007, z - 0.022], [x + 0.011, z + 0.012],
        [x + 0.007, z + 0.024], [x - 0.009, z + 0.023],
      ], paint, rise, backing);
      shield([
        [x - 0.006, z - 0.004], [x + 0.006, z - 0.006],
        [x + 0.005, z + 0.001], [x - 0.005, z + 0.003],
      ], trim, 0.0008, backing + rise);
    }
  }

  // Abducted thumb with a fleshy base at the wrist. Its distal pad
  // opposes the curled fingertips underneath the handlebar.
  function thumb(m, side, n) {
    const path = [
      [352,80,-116,29,25], [340,71,-117,29,24], [331,61,-118,26,22],
      [323,50,-117,23,18.3], [320,39,-112,21,16.2], [319,30,-106,19,15.8],
      [320,23,-98,18,15.2], [324,18,-89,17,15], [330,16,-81,16,14],
      [337,16,-75,14,13], [342,17,-72,10,9], [345,18,-70,5,4],
    ];
    const rings = path.map(([x, y, z, w, h], j) => {
      const a = path[Math.max(0, j - 1)], b = path[Math.min(path.length - 1, j + 1)];
      const ty = b[1] - a[1], tz = b[2] - a[2], inv = 1 / Math.hypot(ty, tz);
      return Array.from({ length: n }, (_, i) => {
        const u = tau * i / n, span = h * Math.sin(u) * inv;
        const dy = y + span * tz - 52, dz = z - span * ty + 78;
        const radius = Math.hypot(dy, dz);
        // Ease the thumb pad onto the bar without a sharp cut at contact.
        const pressure = 20.72 - radius;
        const scale = 1 + (pressure + Math.hypot(pressure, 0.6)) / (2 * radius);
        return [
          (side * x + w * Math.cos(u)) / 1000,
          (52 + scale * dy) / 1000,
          (-78 + scale * dz) / 1000,
        ];
      });
    });
    m.grid(rings.slice(0, 7), p.suit, null, true);
    m.grid(rings.slice(6), p.rubber, null, true);
    m.face(rings.at(-1), p.rubber, [0, 0.2, 1]);
  }

  const fingers = [
    [0.33, 0.0134, 1, 3.346], [0.358, 0.0137, 1.03, 3.56],
    [0.385, 0.0129, 0.99, 3.407], [0.411, 0.0121, 0.91, 3.035],
  ];
  function finger(side, digit, t, a, lift = 0) {
    const [x, r, thickness, end] = fingers[digit];
    const angle = -0.75 + t * (end + 0.75);
    const flex = 0.95 + 0.05 * Math.cos(5.1 * Math.PI * (t - 0.067));
    const radius = r * thickness * flex;
    const tip = Math.sqrt(Math.max(0.003, 1 - Math.max(0, (t - 0.89) / 0.11) ** 2));
    const base = (0.025 - digit * 0.001) * (1 - smooth((t - 0.07) / 0.34));
    const crest = Math.sin(a);
    const rho = 0.02070 + radius * (1 + tip * crest) + base + lift * (0.5 + 0.5 * crest);
    const curl = (1.45 - digit) * (0.0016 + 0.0012 * Math.cos(t * Math.PI));
    return [
      side * (x - curl * (t - 0.25)) + r * tip * Math.cos(a),
      0.052 + rho * Math.cos(angle),
      -0.078 + rho * Math.sin(angle),
    ];
  }
  // Wrap the protective pads, piping and optional team markings directly
  // around each finger. Nothing floats over the knuckle when viewed edge-on.
  function patch(m, side, digit, from, to, ink, height, chevron = 0) {
    const steps = to - from < 0.037 ? 3 : 10;
    const rows = arc(steps, (t) => arc(10, (s) => {
      const span = 2 * s - 1, edge = Math.min(s, 1 - s, t, 1 - t);
      const rim = chevron ? height - 0.001 : height > 0.004 ? 0.0028 : -0.0008;
      const lift = rim + (height - rim) * smooth(edge * 7);
      return finger(side, digit, from + t * (to - from) + chevron * (1 - Math.abs(span)),
        Math.PI / 2 + span * (chevron ? 0.81 : 1.438), lift);
    }));
    m.grid(rows, ink);
  }
  function hand(mesh, side, detailed) {
    const count = detailed ? 18 : 10;
    metacarpus(mesh, side, count * 2);
    thumb(mesh, side, count);
    for (let digit = 0; digit < 4; digit++) {
      const rings = arc(detailed ? 36 : 20, (t) =>
        Array.from({ length: count }, (_, i) => finger(side, digit, t, i * tau / count)));
      mesh.grid(rings, p.rubber, null, true);
      mesh.face(rings.at(-1), p.rubber, [0, 0, -1]);
      patch(mesh, side, digit, 0.087, 0.338, p.graphite, 0.0034);
      patch(mesh, side, digit, 0.372, 0.555, p.suit, 0.0019);
      patch(mesh, side, digit, 0.257, 0.287, digit === 0 ? p.chalk : p.carbon, 0.0042);
    }
  }
  tools.glovePatch = patch;
  tools.gloveForms = (m, side, detail) => {
    const shield = guard.bind(null, m, side, detail);
    return { shield, knuckles: knuckles.bind(null, shield) };
  };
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
