(() => {
  "use strict";
  const { Mesh, oval, contour, palette: p, number } = SeaRace.craftTools;
  const skin = [0.88, 0.606, 0.465, 20];
  const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  // The cut, lining and skin share a single closed surface. Each seam is
  // a meridian of the form. There is no second surface that can show through
  // the fabric on a hard landing or when the camera is close.
  function swim(jersey, detail, inks) {
    const m = new Mesh();
    const [main, dark, peach, cream] = inks;
    const divisions = detail ? [9, 20, 16, 10] : [6, 14, 12, 7];
    // Front inner/outer bindings follow a fitted triangle then narrow into
    // shoulder tape. Each datum corresponds to a landmark above the saddle.
    const inner = [
      0.1, 0.1, 0.1, 0.1, 0.075, 0.105, 0.148, 0.181, 0.235, 0.328, 0.429, 0.484, 0.527, 0.635, 0.83,
      1.15,
    ];
    const outer = [
      1.43, 1.43, 1.43, 1.43, 1.51, 1.39, 1.31, 1.16, 1.016, 0.826, 0.597, 0.546, 0.592, 0.717, 0.929,
      1.295,
    ];
    const rear = [
      2.6, 2.6, 2.6, 2.6, 2.6, 2.55, 2.53, 2.531, 2.542, 2.56, 2.599, 2.512, 2.316, 2.123, 2.01, 1.896,
    ];
    const border = (k, u) =>
      k === 0 ? 0 : k === 4 ? Math.PI : contour.sample((i) => [inner, outer, rear][k - 1][i], u);
    const section = (s, k, u, off = 0) => {
      const row = contour.rings[2 * u];
      const a = border(k, u),
        b = border(k + 1, u);
      const points = line(divisions[k], (v) => contour.point(row, s * (a + (b - a) * v), off));
      return s < 0 ? points.reverse() : points;
    };
    const throat = [];
    for (const s of [-1, 1]) {
      const sheet = (k, from, to, paint) => {
        const rows = [];
        for (let i = from; i <= to; i += 0.5) rows.push(section(s, k, i));
        m.grid(rows, paint);
      };
      for (let k = 0; k < 4; k++) {
        sheet(k, 0, 4, skin);
        if (k === 1) {
          sheet(k, 4, 10.5, main);
          sheet(k, 10.5, 15, dark);
        } else if (k === 3) {
          sheet(k, 4, 9.5, dark);
          sheet(k, 9.5, 15, skin);
        } else sheet(k, 4, 15, skin);
        for (const v of section(s, k, 15).slice(0, -1)) throat.push(v);
      }
      const seam = (k, from, to, dx, w, paint, lift) => {
        const rows = [];
        for (let i = from; i <= to; i += 0.5) {
          const a = border(k, i) + dx;
          const row = line(3, (t) => contour.point(contour.rings[i * 2], s * (a + w * t), lift));
          rows.push(s < 0 ? row.reverse() : row);
        }
        m.grid(rows, paint);
      };
      seam(1, 4, 10.5, -0.011, 0.052, dark, 0.0029);
      seam(1, 4, 10.5, 0.018, 0.009, cream, 0.00365);
      seam(2, 4, 10.5, -0.039, 0.053, dark, 0.003);
      seam(2, 4, 10.5, -0.051, 0.012, peach, 0.0033);
      seam(1, 10.5, 15, 0.015, 0.024, peach, 0.002);
      seam(3, 4, 9.5, -0.034, 0.052, peach, 0.003);
      // A double stitch and the tiny adjuster on the halter.
      const rail = (k, u, d) => contour.point(contour.rings[u * 2], s * (border(k, u) + d), 0.0037);
      m.tube(rail(1, 10.5, -0.009), rail(2, 10.5, 0.009), 0.0031, p.bright, 9);
      m.tube(rail(1, 11, -0.008), rail(2, 11, 0.008), 0.0025, p.metal, 9);
      // A narrow strap over the shoulder is secured to the back panel.
      const strap = [];
      for (let i = 0; i <= 11; i++) {
        const u = 9.5 + i * 0.5;
        const a = border(3, u);
        strap.push(
          line(4, (q) => contour.point(contour.rings[u * 2], s * (a + 0.108 * q - 0.05), 0.0022)),
        );
      }
      m.grid(s < 0 ? strap.map((row) => row.reverse()) : strap, dark);
      m.pipe(
        strap.map((row) => row[2]),
        0.0015,
        peach,
        5,
      );
      // Bend the tape over the shoulder between the two sewn edges.
      const crest = contour.rings[30];
      const bridge = line(detail ? 12 : 7, (t) => {
        const arc = Math.sin(t * Math.PI);
        return line(4, (w) => {
          const a = contour.point(crest, s * (1.15 + 0.145 * w), 0.0014);
          const b = contour.point(crest, s * (1.954 - 0.108 * w), 0.0022);
          return [
            a[0] + (b[0] - a[0]) * t + s * (0.0038 + 0.004 * (w - 0.5)) * arc,
            crest[0] + (0.0049 - 0.0029 * w) * arc,
            a[2] + (b[2] - a[2]) * t,
          ];
        });
      });
      m.grid(bridge, dark, [0, 1, 0]);
      m.pipe(
        bridge.map((row) => row[1]),
        0.00115,
        peach,
        5,
      );
      // A pair of curved elastic straps joins the two front and rear bindings.
      for (const [u, gap] of [
        [4.5, -0.04],
        [5, 0.072],
      ]) {
        const edge = line(22, (t) => {
          const a = border(2, u) * (1 - t) + border(3, u) * t;
          const row = [...contour.rings[u * 2]];
          row[0] += gap * Math.sin(t * Math.PI) * 0.17;
          return contour.point(row, s * a, 0.0038);
        });
        m.pipe(edge, 0.0051, dark, 8);
      }
      const clasps = line(12, (k) => contour.point(contour.rings[9], s * border(1, 4.5) * k, 0.0035));
      m.pipe(clasps, 0.0058, dark, 9);
      const loops = line(16, (t) => [
        s * (0.011 + 0.0085 * Math.cos(t * 2 * Math.PI)),
        0.276 + 0.009 * Math.sin(t * 2 * Math.PI),
        0.15,
      ]);
      m.pipe(loops, 0.00185, p.metal, 6);
      // The top edge of the race bib has a contrasting woven border.
      m.grid([section(s, 3, 9, 0.002), section(s, 3, 9.5, 0.002)], main);
    }
    throat.sort((a, b) => Math.atan2(a[0], a[2] - 0.027) - Math.atan2(b[0], b[2] - 0.027));
    const collar = [
      [0.57, 0.092, 0.069, 0.031],
      [0.579, 0.075, 0.065, 0.037],
      [0.59, 0.065, 0.063, 0.042],
      [0.603, 0.061, 0.064, 0.047],
      [0.62, 0.061, 0.069, 0.052],
      [0.635, 0.069, 0.072, 0.052],
      [0.65, 0.079, 0.075, 0.05],
    ];
    const rings = collar.map((row) =>
      throat.map(([x, , z]) => oval(row, Math.atan2(x / 0.11, (z - 0.027) / 0.073))),
    );
    m.grid([throat, ...rings], skin, null, true);
    m.face(rings.at(-1), skin, [0, 1, 0]);
    // Tailor the smaller, curved number print to the real back panel.
    const first = m.vertices.length;
    number(m, Number.isInteger(jersey) && jersey >= 0 && jersey <= 99 ? jersey : 1);
    for (let i = first; i < m.vertices.length; i += 10) {
      const x = m.vertices[i] * 0.72;
      const y = 0.347 + (m.vertices[i + 1] - 0.342) * 0.715;
      let j = 0;
      while (contour.rings[j + 1][0] < y) j++;
      const a = contour.rings[j],
        b = contour.rings[j + 1];
      const r = a.map((v, k) => v + ((b[k] - v) * (y - a[0])) / (b[0] - a[0]));
      const u = Math.asin((Math.abs(x) / r[1]) ** (1 / 0.92));
      m.vertices[i] = x;
      m.vertices[i + 1] = y;
      m.vertices[i + 2] = contour.point(r, Math.PI - u, 0.0052)[2];
    }
    return m.finish();
  }
  SeaRace.craftTools.swim = swim;
})();
