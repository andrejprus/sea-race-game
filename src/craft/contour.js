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
    [242, 0, 1, 2, 3, 3, 1, 0, 0],
    [264, 3, 5,10,14,12, 6, 0, 0],
    [288, 9,17,31,40,34,16, 1, 0],
    [301,11,24,46,56,49,23, 2, 0],
    [319,13,34,62,74,66,34, 3, 0],
    [332,13,39,70,83,75,42, 4, 0],
    [350,12,41,76,89,82,49, 7, 0],
    [370,10,39,75,88,81,50, 9, 0],
    [395, 8,33,66,79,73,47,10, 0],
    [428, 6,24,49,60,56,36, 9, 0],
    [466, 5,15,29,34,31,20, 6, 0],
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
    // Cubic B-spline, mirrored at the centre, with continuous curvature
    // through each control section. No isolated peak in the specular lobe.
    const t = u + 1 - i,
      r = 1 - t;
    return (
      row[i === 1 ? 2 : i - 1] * r ** 3 +
      row[i] * (4 - 6 * t * t + 3 * t ** 3) +
      row[i + 1] * (4 - 6 * r * r + 3 * r ** 3) +
      row[Math.min(8, i + 2)] * t ** 3
    ) / 6;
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

  const bell = (value, width) => Math.exp(-((value / width) ** 2));
  function relief(x, y, cosine) {
    // Taper the shoulder blades into the lumbar curve. Keep the relief
    // shallow so that the fabric follows the surface without a hard groove.
    if (cosine < 0) {
      const centre = 0.0039 * bell(x, 0.038) * bell(y - 0.35, 0.155);
      const blades = 0.0062 * bell(Math.abs(x) - 0.103, 0.058) * bell(y - 0.438, 0.076);
      return (centre - blades) * cosine * cosine;
    }
    const collar = y - 0.514 - Math.abs(x) * 0.155;
    const ridge = 0.0034 * bell(collar, 0.013) * bell(Math.abs(x) - 0.091, 0.071);
    const hollow = 0.0052 * bell(x, 0.03) * bell(y - 0.528, 0.022);
    const abdomen = 0.0034 * bell(Math.abs(x) - 0.045, 0.041) * bell(y - 0.169, 0.065);
    return (ridge - hollow + abdomen) * cosine * cosine;
  }

  function point(row, a, raise) {
    const c = Math.cos(a);
    const [y, rx, rz, z] = row;
    const [x, , depth] = oval([y, rx + raise, rz + raise, z], a, 0.92);
    const rest = (x * rx) / (rx + raise);
    return [x, y, depth + shape(rest, y, c) + relief(rest, y, c)];
  }

  // The neck follows the collar in the torso frame. The two oblique bands
  // run from behind the ears towards the central notch of the clavicles.
  // prettier-ignore
  const neckRows = [
    [.568,.096,.07, .03 ], [.574,.082,.067,.034], [.581,.071,.065,.038],
    [.59, .063,.063,.042], [.601,.059,.063,.046], [.612,.058,.065,.049],
    [.622,.06, .068,.051], [.632,.064,.071,.052], [.641,.069,.073,.051],
    [.65, .073,.073,.049], [.658,.072,.069,.048], [.666,.067,.062,.047],
    [.673,.057,.051,.047], [.679,.041,.039,.047],
  ];
  function neck(angles, detail = true) {
    const stations = detail ? neckRows : [0, 1, 3, 5, 8, 11].map(i => neckRows[i]);
    return stations.map((row) =>
      angles.map((angle) => {
        const [x, y, z] = oval(row, angle);
        const t = Math.min(1, (y - 0.563) / 0.087);
        const arc = Math.acos(Math.cos(angle));
        const tendons = bell(arc - 0.36 - 1.15 * t, 0.25);
        const throat = bell(arc, 0.43) * bell(y - 0.591, 0.021);
        const lift = (0.0028 * tendons + 0.0016 * throat) * Math.sin(Math.PI * t);
        return [x + lift * Math.sin(angle), y, z + lift * Math.cos(angle)];
      }),
    );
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
      if (i >= 0 && i < 15 && row !== section.at(-1)) dense.push(rings[2 * i + 1]);
    }
    return dense;
  }
  function station(y) {
    let i = 0;
    while (i < rings.length - 2 && rings[i + 1][0] < y) i++;
    const a = rings[i],
      b = rings[i + 1];
    const t = (y - a[0]) / (b[0] - a[0]);
    return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
  }

  // A folded edge follows the actual torso at every height. Rolling the
  // ends into the cloth avoids a floating ring in side and rear views.
  function binding(m, detail, start, end, paint, stripe, padding = 0) {
    const n = detail ? 56 : 20;
    const ring = (t, lift) => {
      const row = station(start + t * (end - start));
      return Array.from({ length: n }, (_, j) => point(row, (2 * Math.PI * j) / n, padding + lift));
    };
    const loops = [
      ring(0, -0.002),
      ring(0.038, 0.0032),
      ring(0.149, 0.0048),
      ring(0.375, 0.0052),
      ring(0.649, 0.0052),
      ring(0.851, 0.0048),
      ring(0.962, 0.0032),
      ring(1, -0.002),
    ];
    m.grid(detail ? loops.slice(0, 4) : [loops[0], loops[2], loops[3]], paint, null, true);
    m.grid(loops.slice(3, 5), stripe, null, true);
    m.grid(detail ? loops.slice(4) : [loops[4], loops[5], loops[7]], paint, null, true);
  }

  // Invert the oval at a fixed horizontal coordinate. Use the same rings
  // and scapular relief for the cloth, binding, stripes and ink.
  function back(x, y, padding = 0) {
    const [, rx, rz, z] = station(y);
    const u = Math.abs(x) / (rx + padding);
    const c = -Math.sqrt(Math.max(0, 1 - u ** (2 / 0.92)));
    return z - (rz + padding) * (-c) ** 0.92 + relief((x * rx) / (rx + padding), y, c);
  }

  function bib(m, jersey, detail, kind, cloth, accent, light) {
    const jacket = kind === -1;
    const bottom = jacket ? 0.272 : [0.222, 0.243, 0.278][kind],
      top = 0.464;
    const aft = [0, 0, -1];
    const ink = (x, y) => {
      const relief = jacket ? 0 : 0.0038 * smooth(Math.min(1, Math.abs(x) / 0.117));
      return back(x, y, jacket ? 0.015 : 0) - 0.0034 - relief;
    };
    const row = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
    const panel = row(detail ? 24 : 9, (v) => {
      const y = bottom + smooth(v) * (top - bottom);
      const edge = Math.min(y - bottom, top - y);
      const radius = 0.022;
      const half = 0.111 + Math.sqrt(radius ** 2 - Math.max(0, radius - edge) ** 2);
      return row(detail ? 22 : 10, (u) => {
        const x = (2 * smooth(u) - 1) * half;
        const rim = Math.min(edge, half - Math.abs(x));
        const rolled = 1 - smooth(Math.min(1, rim / 0.008));
        const z = ink(x, y);
        return [x, y, z + (back(x, y, jacket ? 0.015 : 0) - z - 0.0004) * rolled];
      });
    });
    m.grid(panel, cloth, aft);
    const inset = kind === 2 || jacket;
    const scale = inset ? 0.88 : 0.96;
    tools.printNumber(m, jersey, detail ? 5 : 2, tools.palette.chalk, ink, scale, inset ? 0.37 : 0.348);
    for (const s of [-1, 1]) {
      const at = (x, y) => [s * x, y, ink(x, y) - 0.0016];
      const stripe = (y, lift, color) =>
        m.grid(row(10, (t) => {
          const x = 0.002 + 0.101 * t,
            h = y + lift * t;
          return [at(x, h), at(x, h + 0.009)];
        }), color, aft);
      stripe(top - 0.025, jacket ? 0.009 : [0.012, 0.007, -0.008][kind], tools.palette.jacket);
      stripe(bottom + 0.009, jacket ? 0.007 : [0.017, 0.008, 0.003][kind], accent);
      if (kind === 1) {
        m.grid(row(10, (t) => [
          at(0.113, 0.288 + 0.123 * t), at(0.124, 0.297 + 0.105 * t),
        ]), accent, aft);
      }
      if (kind === 2) {
        for (let j = 0; j < 3; j++) {
          const y = 0.316 + j * 0.034;
          m.face([at(0.109, y), at(0.126, y + 0.024), at(0.11, y + 0.014)], j === 1 ? light : accent, aft);
        }
      }
    }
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
      const front = smooth(Math.max(0, Math.min(1, (z - 0.002) / 0.075)));
      const neck = bell(y - 0.611, 0.053) * bell(x, 0.105);
      const centre = bell(y - 0.369, 0.075) * bell(x, 0.029);
      const line = y - 0.514 - 0.155 * Math.abs(x);
      const clavicle = bell(Math.abs(x) - 0.09, 0.081) *
        (0.044 * bell(line + 0.015, 0.013) - 0.032 * bell(line, 0.012));
      const socket = bell(Math.abs(x) - 0.189, 0.046) * bell(y - 0.418, 0.068) * bell(z, 0.106);
      const belt = bell(y - 0.112, 0.021);
      const shade = (0.11 + 0.076 * front) * neck + front * (0.231 * centre + clavicle) +
        0.18 * socket + 0.086 * belt;
      v[i + 6] *= 1 - 0.78 * shade;
      v[i + 7] *= 1 - shade;
      v[i + 8] *= 1 - 1.08 * shade;
    }
    return mesh;
  }
  tools.contour = { shape, point, shade, rings, sample, expand, neckRows, neck, back, bib, binding, station };
})();
