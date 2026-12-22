(() => {
  "use strict";
  const tools = globalThis.SeaRace.craftTools;
  const { oval, sprintFit } = tools;

  // Horizontal sections of a supported sports top in millimetres. Each row
  // is a height above the saddle. The columns measure the extra depth over
  // the rib cage, from the sternum to the side in 32 mm steps. The section
  // broadens at the band and tapers gradually into the collarbone.
  // prettier-ignore
  const sections = [
    [215, 0, 0, 0, 0, 0, 0, 0, 0],
    [264, 1, 2, 4, 5, 5, 1, 0, 0],
    [288, 6,12,24,29,25,11, 0, 0],
    [301,11,22,44,55,49,21, 1, 0],
    [319,16,34,60,73,66,33, 3, 0],
    [332,18,40,67,81,75,42, 4, 0],
    [350,18,43,72,86,80,49, 7, 0],
    [370,15,41,70,83,77,50, 9, 0],
    [395,12,35,62,75,71,47,10, 0],
    [428, 9,26,47,58,56,36, 9, 0],
    [466, 6,15,28,33,31,20, 6, 0],
    [488, 4, 9,16,19,17,11, 4, 0],
    [512, 2, 4, 7, 8, 6, 3, 1, 0],
    [536, 0, 1, 2, 2, 1, 0, 0, 0],
    [551, 0, 0, 0, 0, 0, 0, 0, 0],
  ];
  const smooth = (t) => t * t * (3 - 2 * t);
  // Cubic interpolation with shared monotone tangents. The slope at
  // the centreline is zero, so both sides meet without a hard seam.
  function curve(a, b, c, d, t, left = 1, right = 1) {
    const secant = c - b;
    const tangent = (s) => (secant * s <= 0 ? 0 : (2 * secant * s) / (secant + s));
    return (
      b +
      smooth(t) * secant +
      t * (1 - t) * ((1 - t) * tangent((b - a) * left) - t * tangent((d - c) * right))
    );
  }
  function section(row, x) {
    const u = Math.min(6.99999, Math.abs(x) / 0.032);
    const i = 1 + Math.floor(u);
    return curve(row[Math.max(1, i - 1)], row[i], row[i + 1], row[Math.min(8, i + 2)], u + 1 - i);
  }
  function shape(x, y, cosine, padded = false) {
    if (cosine <= 0 || y <= 0.215 || y >= 0.551) return 0;
    const mm = y * 1000;
    const last = sections.length - 1;
    let i = 0;
    while (i < last - 1 && sections[i + 1][0] < mm) i++;
    const a = sections[i],
      b = sections[i + 1];
    const t = (mm - a[0]) / (b[0] - a[0]);
    const depth = curve(
      section(sections[Math.max(0, i - 1)], x),
      section(a, x),
      section(b, x),
      section(sections[Math.min(last, i + 2)], x),
      t,
      i ? (b[0] - a[0]) / (a[0] - sections[i - 1][0]) : 1,
      i < last - 1 ? (b[0] - a[0]) / (sections[i + 2][0] - b[0]) : 1,
    );
    // Closed jackets bridge the sternum with flexible flotation foam.
    // The bridge and the two side panels are one continuous textile.
    const rib = padded ? 0.41 * Math.exp(-x * x * 224) : 0;
    const span =
      rib > 0
        ? rib *
          (curve(sections[Math.max(0, i - 1)][4], a[4], b[4], sections[Math.min(last, i + 2)][4], t) -
            depth)
        : 0;
    return (depth + span) * 0.001 * smooth(Math.min(1, cosine / 0.52));
  }

  function point(row, a, raise) {
    const c = Math.cos(a);
    if (c <= 0) return sprintFit.point(row, a, raise);
    const [y, rx, rz, z] = row;
    const [x, , depth] = oval([y, rx + raise, rz + raise, z], a, 0.92);
    return [x, y, depth + shape((x * rx) / (rx + raise), y, c)];
  }
  // A seam and its adjacent fabric share each extra intermediate ring.
  // This keeps the silhouette continuous even when their colours differ.
  function sample(fn, u) {
    if (typeof fn !== "function") return fn;
    const i = Math.floor(u);
    if (u === i) return fn(i);
    return curve(fn(Math.max(0, i - 1)), fn(i), fn(i + 1), fn(Math.min(15, i + 2)), u - i);
  }
  const rings = Array.from({ length: 31 }, (_, i) =>
    sprintFit.rows[0].map((_, k) => sample((j) => sprintFit.rows[j][k], i * 0.5)),
  );
  function expand(section) {
    const dense = [];
    for (const row of section) {
      const i = sprintFit.rows.indexOf(row);
      dense.push(row);
      if (i >= 4 && i < 12 && row !== section.at(-1)) dense.push(rings[2 * i + 1]);
    }
    return dense;
  }
  function shade(mesh) {
    // Broad occlusion at the neck and under the bound edges. Use the same
    // vertex tints for sunlight and the compact software renderer.
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 10) {
      if (v[i + 9] !== 20) continue;
      const x = v[i],
        y = v[i + 1],
        z = v[i + 2];
      if (y < 0.285 || z < 0.035) continue;
      const neck = Math.exp(-((y - 0.584) ** 2 * 310 + x * x * 132));
      const centre = Math.exp(-((y - 0.369) ** 2 * 178 + x * x * 1220));
      const line = y - 0.522 - 0.18 * Math.abs(x);
      const clavicle =
        Math.exp(-x * x * 142) *
        (0.025 * Math.exp(-((line + 0.011) ** 2) * 4100) - 0.035 * Math.exp(-line * line * 5200));
      const shade = 0.136 * neck + 0.231 * centre + clavicle;
      v[i + 6] *= 1 - 0.78 * shade;
      v[i + 7] *= 1 - shade;
      v[i + 8] *= 1 - 1.08 * shade;
    }
    return mesh;
  }
  tools.contour = { shape, point, shade, rings, sample, expand };
})();
