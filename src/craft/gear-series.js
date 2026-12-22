(() => {
  "use strict";
  const game = SeaRace;
  const { Mesh, palette: p, suitFabrics, extend, claspGloves, oval } = game.craftTools;
  const paint = (hex, material = 21) => [
    Number.parseInt(hex.slice(1, 3), 16) / 255,
    Number.parseInt(hex.slice(3, 5), 16) / 255,
    Number.parseInt(hex.slice(5, 7), 16) / 255,
    material,
  ];
  const palette = (id) => game.wardrobe.series(id)?.palette.map((hex) => paint(hex));
  // Recut the same material regions as their base pattern, keeping skin,
  // hooks, buckles, number glyphs and user-dyed panels separate.
  function trim(mesh, id) {
    const row = game.wardrobe.series(id);
    if (!row) return mesh;
    const { cut } = row,
      base = suitFabrics[cut];
    const colors = palette(id);
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 10) {
      const k = v[i + 9];
      if (k === 20 || k === 4 || k === 16 || (k === 0 && Math.abs(v[i + 6] - 0.88) < 0.002)) continue;
      if (k === 5) {
        v.set(colors[2].slice(0, 3), i + 6);
        continue;
      }
      const n = base.findIndex(
        (c) =>
          Math.abs(v[i + 6] - c[0]) + Math.abs(v[i + 7] - c[1]) + Math.abs(v[i + 8] - c[2]) < 0.001,
      );
      if (n === -1 || n >= 4) continue;
      // Guard the jersey's contrast and leave a stripe for the team dye.
      const bib = v[i + 2] < -0.11 && v[i + 1] > 0.28 && v[i + 1] < 0.426;
      if (n === 0 && v[i + 6] < 0 && Math.abs(v[i]) < 0.027) continue;
      const ink = bib && n === 2 && cut < 6 ? colors[1] : colors[n];
      v.set(ink.slice(0, 3), i + 6);
    }
    return mesh;
  }
  function gloves(parts, id, detail) {
    const row = game.wardrobe.series(id);
    if (!row) {
      claspGloves(parts, id, true);
      return;
    }
    const inks = row.palette.map((hex, j) => paint(hex, j === 0 ? 21 : 2));
    claspGloves(parts, row.cuff, true, inks);
    const m = new Mesh();
    for (const s of [-1, 1]) {
      const wrist = new Mesh(),
        z = 0.005 + (id % 4) * 0.005;
      const n = detail ? 22 : 14;
      const seam = (h, r = 0.069) => [h, r, r];
      wrist.skin(
        [seam(z - 0.001, 0.063), seam(z), seam(z + 0.006), seam(z + 0.008, 0.063)],
        inks[3],
        n,
        1,
        false,
      );
      // A molded, vented wrist clasp and a second pull tab on long gauntlets.
      const a = s * (0.33 + (id % 3) * 0.51);
      wrist.panel(
        [seam(z + 0.002), seam(z + 0.009, 0.071), seam(z + 0.026, 0.072), seam(z + 0.028)],
        inks[1],
        a - 0.38,
        a + 0.38,
        8,
      );
      for (let j = 0; j < 2 + (id % 3); j++) {
        const d = a - 0.24 + 0.117 * j;
        wrist.tube(
          oval(seam(z + 0.01, 0.0725), d),
          oval(seam(z + 0.023, 0.073), d),
          0.00186,
          inks[2],
          6,
        );
      }
      const slot = s > 0 ? 5 : 7;
      parts[slot] = extend(parts[slot], wrist);
      const full = id % 4;
      for (let j = 0; j < 4; j++) {
        const x = s * (0.329 + j * 0.029);
        const y = 0.111 - 0.0024 * Math.abs(j - 1.3);
        // Hardshell pads on the first knuckles or stitched chevrons. The
        // four fingers have separate caps and follow the steering assembly.
        if (full >= 2) m.blob([x, y + 0.006, -0.047], [0.012, 0.011, 0.022], inks[1], n / 2, 5);
        for (let l = 0; l <= full % 2; l++) {
          const h = y + 0.007 + 0.007 * l;
          const d = -0.042 - 0.01 * l;
          m.pipe(
            [
              [x - 0.009, h - 0.002, d],
              [x, h + 0.003, d + 0.005],
              [x + 0.009, h - 0.002, d],
            ],
            0.0024,
            j % 2 ? inks[3] : inks[2],
            5,
          );
        }
      }
    }
    parts[1] = extend(parts[1], m);
  }
  game.craftTools.collections = { paint, palette, trim, gloves };
})();
