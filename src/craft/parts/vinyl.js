(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const tools = race.craftTools;
  const { buildHull, palette: p, sub, dot, cross, unit } = tools;
  const sides = [-1, 1];
  const tau = 2 * Math.PI;

  // A print is a stack of coloured contours in panel coordinates. Cut it
  // into disjoint trapezoids once. This keeps even the finest overprints on
  // a single skin, with no depth bias between ink colours in either renderer.
  function separate(layers) {
    const edges = [], cuts = new Set();
    for (const [layer, { xy }] of layers.entries()) {
      for (let i = 0, j = xy.length - 2; i < xy.length; j = i, i += 2) {
        const a = xy[j + 1], b = xy[i + 1];
        if (Math.abs(b - a) < 1e-7) continue;
        const k = (xy[i] - xy[j]) / (b - a);
        const c = xy[i] - b * k, lo = Math.min(a, b), hi = Math.max(a, b);
        cuts.add(lo);
        cuts.add(hi);
        for (const edge of edges) {
          if (hi <= edge.lo || edge.hi <= lo || edge.k === k) continue;
          const y = (edge.c - c) / (k - edge.k);
          if (y > lo && y < hi && y > edge.lo && y < edge.hi) cuts.add(y);
        }
        edges.push({ layer, k, c, lo, hi });
      }
    }
    const rows = [...cuts].sort((a, b) => a - b);
    const pieces = [], inside = new Uint8Array(layers.length);
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i], mid = (a + b) / 2;
      if (b - a < 1e-6) continue;
      const row = edges.filter(e => mid > e.lo && mid < e.hi);
      row.sort((l, r) => (l.k - r.k) * mid + l.c - r.c);
      let left, top = -1;
      for (const edge of row) {
        const color = layers[top]?.color;
        inside[edge.layer] ^= 1;
        if (inside[edge.layer]) top = Math.max(top, edge.layer);
        else while (top >= 0 && !inside[top]) top--;
        if (color === layers[top]?.color) continue;
        if (color) {
          const last = left.last;
          const x0 = left.k * a + left.c, x1 = left.k * b + left.c;
          const x2 = edge.k * a + edge.c, x3 = edge.k * b + edge.c;
          if (last && last.b === a && last.right === edge && last.color === color) {
            last.b = b;
            last.lo = Math.min(last.lo, x1);
            last.hi = Math.max(last.hi, x3);
          } else if (x2 + x3 - x0 - x1 > 1e-6) {
            left.last = { color, a, b, left, right: edge, lo: Math.min(x0, x1), hi: Math.max(x2, x3) };
            pieces.push(left.last);
          }
        }
        left = edge;
      }
    }
    return pieces;
  }

  // The mould changes *after* fittings are built. Interpolate the actual
  // reshaped triangles, then return their cuts to fitting coordinates.
  // Sampling both basis vectors gives the transverse scale and deck rise at
  // each station without duplicating any hull-family parameters.
  function mould(id) {
    if (id < 3) return { shape: q => q, restore: q => q.slice(0, 3) };
    const vertices = new Float32Array(401 * 20);
    for (let i = 0; i <= 400; i++) {
      const z = i * .01 - 2;
      vertices.set([1, 0, z, 0, 1, 0], i * 20);
      vertices.set([0, 1, z, 0, 1, 0], i * 20 + 10);
    }
    race.familyShape(id, { vertices });
    return {
      shape(point) {
        const v = [...point, 0, 1, 0];
        race.familyShape(id, { vertices: v });
        return v.slice(0, 3);
      },
      restore([x, y, z]) {
        let i = 0, j = 400;
        while (j - i > 1) {
          const m = (i + j) >> 1;
          if (vertices[20 * m + 2] > z) j = m;
          else i = m;
        }
        const offset = i * 20;
        const t = (z - vertices[offset + 2]) / (vertices[offset + 22] - vertices[offset + 2]);
        const at = k => vertices[offset + k] * (1 - t) + vertices[offset + k + 20] * t;
        return [x / at(0), (y - at(1)) / (at(11) - at(1)), (i + t) * .01 - 2];
      },
    };
  }

  // Recover the uninterrupted bonnet from the ridge out to the inlet seam.
  // Stock pinstripes, glass, louvers and badges are separate, disconnected
  // meshes. Their triangles must never receive a second image of the design.
  function panels({ model, rail, stern }) {
    const { vertices: v, indices: f } = buildHull(model);
    const hood = [], fabric = [], rim = [], tail = [];
    const ridge = new Set();
    const stations = new Map(rail.map(([z, w]) => [z, w - .018]));
    const beam = [1, 1.08, .89][model], length = [1, .937, 1.093][model];
    for (let i = 0; i < f.length; i += 3) {
      const index = f[i] * 10, finish = v[index + 9];
      if (finish !== 2 && finish !== 3) continue;
      const a = v[index + 2], b = v[f[i + 1] * 10 + 2], c = v[f[i + 2] * 10 + 2];
      // Half-steps introduced by the curved deck and pad are printable.
      // Keep short seams, locks and the rub strip out of the vinyl mesh.
      if (Math.max(a, b, c) - Math.min(a, b, c) < .051) continue;
      const q = [index, 10 * f[i + 1], 10 * f[i + 2]].map(n => v.slice(n, n + 3));
      const n = unit(cross(sub(q[1], q[0]), sub(q[2], q[0])));
      const sign = Math.sign(q[0][0] + q[1][0] + q[2][0]);
      if (finish === 2 && n[1] > .25 && q.every(([, y, z]) => z >= .7 && y > .405)) {
        const keys = q.map(p => p.join());
        for (let k = 0; k < 3; k++) if (!q[k][0] && q[k][1] > .5) ridge.add(keys[k]);
        hood.push({ q, keys });
      }
      if (finish === 2 && sign * n[0] > .85 && q.every(([x, , z]) => {
        if (z < -1.08 || z > .91 || !stations.has(z)) return false;
        const r = Math.abs(x) / stations.get(z);
        return Math.abs(r - .943) < .001 || Math.abs(r - .99) < .001;
      })) {
        rim.push(q.map(([x, y, z]) => [x + sign * .016, y + .003, z, 100 * z,
          18 * (Math.abs(x) / stations.get(z) - .943) / .047]));
      }
      if (finish === 3 && n[1] > .6 && q.every(([x, y, z]) =>
        Math.abs(x) >= .1 && y > .53 && z >= -1.235 && z <= -.74)) {
        fabric.push(q.map(([x, y, z]) => [x + sign * .002, y + .006, z,
          (z + 1.235) * 100, Math.abs(x) * 100 - 12]));
      }
      if (finish === 2 && n[1] > .6 && q.every(([x, , z]) =>
        Math.abs(x) > .257 && Math.abs(x) < .45 &&
        (z === stern + .076 || z === -1.252 || z === -1.033 || z === -.87))) {
        tail.push(q.map(([x, y, z]) => [x, y + .01, z, (z + 1.44) * 100, Math.abs(x) * 100 - 28]));
      }
    }
    // Both halves form one printing bed across the centreline.
    const bonnet = [];
    for (let i = 0; i < 6; i++) {
      for (const face of hood) {
        if (face.used || !face.keys.some(key => ridge.has(key))) continue;
        face.used = true;
        for (const key of face.keys) ridge.add(key);
        bonnet.push(face.q.map(([x, y, z]) => [x, y + .012, z + .002,
          x * 100 / beam, (z - .9) * 100 / length]));
      }
    }
    return { bonnet, rim, fabric, tail };
  }

  tools.vinylParts = ({ clip, band }) => {
    const beds = [], prints = [];
    let lastId, form;

    // On broad or tall fairings a single crest would disappear under the
    // central shell. Move a matched pair onto the free shoulders instead.
    // [centre from keel, centre from screen, horizontal and vertical scales].
    const narrow = [27.5, 12, .388, .46];
    const slatted = [30, 21, .383, .48];
    const wide = [22.6, 21, .492, .51];
    const layouts = [null, narrow, narrow, null, wide, wide, wide, wide, wide, null,
      null, null, wide, narrow, null, null, wide, null, null, wide, narrow,
      null, wide, wide, wide, narrow, null, wide, wide, wide];

    function placement(zone, tri, level, layout) {
      // Racing numbers read from left to right on both rails.
      if (zone === "rim" && level === 16 && tri[0][0] > 0) {
        return tri.map(([x, y, z, u, v]) => [x, y, z, -10 - u, v]);
      }
      if (zone !== "bonnet") return tri;
      if (!layout) {
        // Keep the head of the turtle and the crowns clear of the glass.
        if ([15, 17, 18, 19, 21, 22, 23, 24, 26, 27, 28, 29].includes(level))
          return tri.map(([x, y, z, u, v]) => [x, y, z, u, (v - 7) / .91]);
        return tri;
      }
      const [cx, cy, sx, sy] = layout;
      const side = Math.sign(tri[0][0] + tri[1][0] + tri[2][0]);
      return tri.map(([x, y, z, u, v]) => [x, y, z, (u - side * cx) / sx, (v - cy) / sy + 36]);
    }
    function cut(mesh, form, triangle, strips) {
      const face = triangle.map(([x, y, z, u, v]) => [...form.shape([x, y, z]), u, v]);
      // Long narrow cuts must retain the parent panel's normal. Their
      // triangles only become coplanar after the final family transform.
      const normal = unit(cross(sub(triangle[1], triangle[0]), sub(triangle[2], triangle[0])));
      const u = face.map(q => q[3]), v = face.map(q => q[4]);
      const l = Math.min(...u), r = Math.max(...u), t = Math.min(...v), b = Math.max(...v);
      for (const piece of strips) {
        if (piece.hi <= l || piece.lo >= r || piece.b <= t || piece.a >= b) continue;
        const { left, right, color } = piece;
        let poly = band(face, q => q[4], piece.a, piece.b);
        poly = clip(poly, q => q[3] - left.k * q[4] - left.c);
        poly = clip(poly, q => right.k * q[4] + right.c - q[3]);
        if (poly.length < 3) continue;
        const ids = [];
        const at = i => ids[i] ??= mesh.vertex(form.restore(poly[i]), color);
        for (let i = 2; i < poly.length; i++) {
          const n = cross(sub(poly[i - 1], poly[0]), sub(poly[i], poly[0]));
          if (dot(n, n) > 4e-16) mesh.triangle(at(0), at(i - 1), at(i), normal);
        }
      }
    }

    return (mesh, mount, level, id) => {
      const bed = beds[mount.model] ??= panels(mount);
      if (lastId !== id || !form) {
        lastId = id;
        form = mould(id);
      }
      const print = prints[level] ??= artwork(level);
      const pattern = Number.isInteger(mount.nose) && layouts[mount.nose];
      // The broad white hull has twin raised louvres beside the screen.
      const layout = pattern === narrow && mount.model === 1 ? slatted : pattern;
      for (const key in print) {
        for (const tri of bed[key]) cut(mesh, form, placement(key, tri, level, layout), print[key]);
      }
    };
  };

  function ink(hex, finish = 2) {
    return [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, finish];
  }
  const dark = ink(0x080e21, 3), white = p.enamel, steel = p.bright;
  const red = ink(0xfa253e), flame = ink(0xff6314), sun = ink(0xffdf26), gold = ink(0xffb52b);
  const cyan = ink(0x06ebff), marine = ink(0x1743bc, 3), blue = ink(0x0b86f4);
  const green = ink(0x38f8a5), lime = ink(0xd0ff2e), pine = ink(0x02666c, 3);
  const violet = ink(0x6e24c5), rose = ink(0xfd2188), grape = ink(0x320f52, 3);
  const coral = ink(0xff736b), sky = ink(0x8bfaff), sand = ink(0xffefa8);
  const bronze = ink(0xad5522), wine = ink(0x831644, 3), indigo = ink(0x1b2663, 3);

  // Nominal centimetres. The crest occupies the front deck (X transverse,
  // Y towards the bow). The rub-rail, rear pad and pods run stern to bow.
  function artwork(level) {
    const bonnet = [], rim = [], fabric = [], tail = [];
    function pen(layers) {
      function draw(color, ...xy) {
        layers.push({ color, xy });
      }
      draw.oval = (color, x, y, rx, ry = rx, sides = 18, start = 0) => {
        const xy = [];
        for (let i = 0; i < sides; i++) {
          const a = start + i * tau / sides;
          xy.push(x + rx * Math.cos(a), y + ry * Math.sin(a));
        }
        draw(color, ...xy);
      };
      draw.mirror = (color, ...xy) => {
        draw(color, ...xy);
        draw(color, ...xy.map((v, i) => i % 2 ? v : -v));
      };
      draw.rect = (color, x, y, w, h) => draw(color, x, y, x + w, y, x + w, y + h, x, y + h);
      return draw;
    }
    const h = pen(bonnet), s = pen(rim), t = pen(tail), f = pen(fabric);

    function flash(pen, x, y, radius, color) {
      pen(color, x, y - radius, x + .24 * radius, y - .2 * radius,
        x + radius, y, x + .24 * radius, y + .2 * radius,
        x, y + radius, x - .24 * radius, y + .2 * radius, x - radius, y,
        x - .24 * radius, y - .2 * radius);
    }
    function slashes(pen, colors, x, y, w, height, rake, gap = 1) {
      for (const color of colors) {
        pen(color, x, y, x + w, y, x + rake + w, y + height, x + rake, y + height);
        x += w + gap;
      }
    }
    function jewel(pen, x, y, w, r, color) {
      pen(color, x - w, y, x, y - r, x + w, y, x, y + r);
    }
    function pinstripe(pen, a, b, y, width, color) {
      pen(color, a, y + width, a + 8, y, b, y, b - 8, y + width);
    }

    switch (level) {
      case 1: // Endurance stripes sweeping in towards the prow.
        h.mirror(dark, 7, 0, 27, -10, 15, 70, 4, 76);
        h.mirror(white, 9, 0, 21, -6, 12, 72, 6, 75);
        h.mirror(red, 23, -8, 25, -9, 14, 70, 13, 71);
        h.mirror(steel, 29, -11, 32, -12, 19, 58, 17, 61);
        s(dark, -108, 12, 68, 0, 89, 0, 71, 8, -108, 18);
        s(white, -108, 13, 70, 1, 81, 1, 68, 6, -108, 17);
        s(red, -105, 10, 34, 1, 16, 4, -98, 11);
        f.rect(white, 2, 1, 44, 3.6);
        t.rect(dark, 1, 2, 37, 10);
        t.rect(white, 1, 3, 37, 5);
        t.rect(red, 1, 9, 37, 1.4);
        break;

      case 2: // A branched discharge with split plasma cores.
        h.mirror(indigo, 26, -8, 44, 4, 22, 30, 32, 28, 4, 65,
          11, 41, 2, 42, 18, 19, 10, 20);
        h.mirror(cyan, 30, -7, 39, 3, 13, 34, 27, 32, 6, 61, 15, 38, 6, 40, 21, 17, 14, 19);
        h.mirror(white, 36, 1, 9, 37, 21, 34, 13, 41, 16, 37, 6, 39);
        h.mirror(violet, 44, 9, 40, 26, 34, 24, 21, 43, 35, 29, 39, 31);
        h.mirror(sun, 3, 35, 6, 25, 14, 23);
        flash(h, 0, 59, 9, white);
        s(indigo, -107, 12, -38, 1, -30, 9, 54, 0, 38, 9, 88, 8, 25, 18, 30, 10, -48, 18, -52, 10);
        s(cyan, -103, 12, -40, 3, -34, 11, 49, 1, 26, 13, 85, 8, 29, 16, 37, 7, -44, 16, -46, 8);
        s(white, -78, 10, -42, 5, -38, 13, 29, 5, -42, 15, -44, 7);
        flash(s, 54, 8, 6, sun);
        f(cyan, 3, 4, 25, .6, 21, 4, 44, 1, 13, 7, 18, 3);
        break;

      case 3: // The flag tapers as it crosses the shoulder.
        for (let j = 0; j < 5; j++) {
          const y = 8 + j * 9;
          for (let i = 0; i < 4; i++) {
            const x = 7 + i * 8 - j * 1.4;
            const bend = i === 3 ? 3 : 0;
            h.mirror((i + j) % 2 ? white : dark, x, y, x + 8, y + bend,
              x + 6.6, y + 9 + bend, x - 1.4, y + 9);
          }
        }
        h.mirror(gold, 4, 54, 33, 54, 30, 57, 4, 57);
        h.mirror(red, 4, 59, 23, 59, 12, 65, 4, 65);
        for (let i = 0; i < 11; i++) {
          for (let j = 0; j < 2; j++) {
            const x = i * 9 - 18 - 3 * j;
            s((i + j) % 2 ? white : dark, x, 8 * j, x + 9, 8 * j, x + 6, 8 * j + 8, x - 3, 8 * j + 8);
          }
        }
        s.rect(gold, -24, 16, 98, 2);
        slashes(s, [red, gold, dark], -51, 0, 8, 18, -7);
        for (let i = 0; i < 5; i++) {
          t.rect(i % 2 ? white : dark, 3 + i * 6, 1, 6, 6);
          t.rect(i % 2 ? dark : white, 3 + i * 6, 7, 6, 6);
        }
        break;

      case 4: // Wide, nested arrowheads across the centre seam.
        for (const [i, color] of [dark, green, white, dark].entries()) {
          const y = i * 12 - 4, r = 43 - 3 * i;
          h(color, -r, y, 0, y + 23, r, y, r - 3, y + 11, 0, y + 33, 3 - r, y + 11);
        }
        h.mirror(green, 21, 56, 1, 68, 13, 65);
        for (const [i, color] of [white, dark, green, pine, lime].entries()) {
          const x = -96 + i * 16;
          s(color, x, 0, x + 11, 0, x + 24, 9, x + 11, 18, x, 18, x + 13, 9);
        }
        pinstripe(s, -6, 76, 8, 2, green);
        for (const [i, color] of [green, white, dark].entries()) {
          const x = 4 + 9 * i;
          t(color, x, 1, x + 6, 1, x + 13, 7, x + 6, 13, x, 13, x + 7, 7);
        }
        break;

      case 5: { // A white ray enters a cut-glass prism.
        const colors = [red, flame, sun, green, cyan, blue, violet, rose];
        h(dark, -41, 34, 0, 11, 41, 34, 0, 70);
        for (let i = 0; i < 8; i++) {
          const x = 8 * i - 32;
          h(colors[i], (i - 4) * .8, 34, (i - 3) * .8, 34, x + 8, 67, x, 67);
        }
        h(steel, 0, 14, 21, 45, -21, 45);
        h(indigo, 0, 19, 16, 42, -16, 42);
        h(white, -42, 15, -40, 9, 0, 34, -1, 36);
        h(sky, 0, 34, 8, 42, -8, 42);
        for (const [i, c] of colors.entries()) {
          const x = i * 11 - 51;
          s(c, x + 20, 0, x + 31, 0, x + 11, 18, x, 18);
          f.rect(c, i * 5 + 2, .5, 5, 5.2);
        }
        pinstripe(s, -106, -22, 1, 2, white);
        pinstripe(s, 32, 90, 14, 3, dark);
        break;
      }

      case 6: // Harlequin diamonds with foil rivets at the joins.
        for (let j = 0; j < 4; j++) {
          for (let i = -2; i <= 2; i++) {
            const x = i * 15 + (j % 2) * 7.5;
            if (Math.abs(x) > 39 - j * 3 || (!j && Math.abs(x) < 14)) continue;
            const y = 11 + j * 13;
            jewel(h, x, y, 7.2, 12.4, [dark, rose, sky, violet][(i + 2 + j * 2) % 4]);
            jewel(h, x, y, 2, 3.8, j % 2 ? white : gold);
          }
        }
        for (let i = 0; i < 8; i++) {
          const x = -66 + 19 * i;
          jewel(s, x, 9, 9, 9, [rose, grape, sky, white][i % 4]);
          jewel(s, x, 9, 2, 3.4, gold);
        }
        for (let i = 0; i < 3; i++) jewel(t, 9 + 12 * i, 7, 6, 6, [grape, rose, sky][i]);
        break;

      case 7: // Irregular, forked zebra coat sweeping from one shoulder.
        h(white, -39, 1, -18, 7, 6, 26, 27, -7, 44, 0, 23, 65, 3, 69, -29, 52);
        h(dark, -42, 7, -13, 15, -2, 34, 7, 38, 20, 6, 29, -6, 12, 35, 3, 43, -9, 33, -19, 19);
        h(dark, -44, 18, -23, 23, -14, 32, -25, 29, -10, 41, -21, 38, -31, 28, -44, 25);
        h(dark, 34, -4, 39, -5, 25, 29, 35, 20, 29, 34, 8, 47, 19, 31);
        h(dark, -36, 33, -20, 43, 4, 49, -30, 46);
        h(dark, -29, 52, -11, 50, 0, 55, 13, 47, 33, 39, 6, 56, -4, 60);
        h(dark, 26, 51, 17, 63, 3, 66);
        h.mirror(lime, 43, 3, 46, 8, 29, 48);
        s(white, -101, 2, -4, 0, 73, 7, 45, 17, -84, 16);
        for (const [x, q] of [[-98, 13], [-82, 6], [-66, 14], [-45, 7], [-32, 15], [-14, 8], [5, 16], [27, 8]]) {
          s(dark, x, 1, x + q, 1, x + 22, 9, x + 30, 16, x + 14, 10, x + 8, 5);
        }
        slashes(f, [dark, white, dark, white], 6, .5, 6, 5.5, 7, .4);
        break;

      case 8: { // Curling breaker with a hooked crest and foam droplets.
        h(indigo, -40, 41, -27, 42, -17, 28, -7, 16, 9, 13, 22, 18, 30, 32,
          18, 28, 12, 36, 16, 44, 24, 46, 39, 40, 20, 63, 3, 69, -20, 60);
        h(cyan, -39, 42, -23, 44, -15, 30, -4, 19, 10, 16, 21, 20, 28, 31, 21, 26, 14, 26,
          8, 32, 7, 41, 14, 48, 23, 50, 34, 45, 22, 58, 5, 63, -16, 58);
        h(white, -20, 32, -9, 16, 4, 12, 16, 15, 25, 23, 31, 34, 21, 27,
          21, 31, 15, 29, 14, 35, 11, 31, 7, 35, 8, 27, 2, 32, 2, 26, -5, 31, -5, 23);
        h(blue, -33, 46, -18, 45, -5, 35, 0, 34, 2, 46, 11, 53, 26, 53, 9, 58, -16, 54);
        h(white, -28, 54, -13, 55, 8, 61, 20, 60, 2, 66);
        for (const [x, y, r] of [[-27, 28, 4], [-17, 14, 2], [33, 19, 3], [37, 27, 1.6], [21, 39, 2]]) {
          h.oval(white, x, y, r, r, 8);
        }
        for (let i = 0; i < 4; i++) {
          const x = -105 + i * 44;
          s([indigo, marine, blue, cyan][i], x, 15, x + 12, 8, x + 25, 1, x + 35, 2,
            x + 45, 8, x + 35, 6, x + 32, 10, x + 38, 15, x + 47, 16, x + 20, 18);
          s(white, x + 13, 7, x + 25, 0, x + 35, 1, x + 44, 8, x + 33, 4, x + 28, 7, x + 26, 4);
        }
        t(blue, 3, 12, 15, 2, 25, 0, 33, 4, 24, 4, 21, 8, 27, 12);
        t(white, 7, 8, 19, 0, 31, 1, 24, 4, 19, 3);
        break;
      }

      case 9: // Perforated honeycomb with a diagonal row of hot cells.
        for (let j = -2; j <= 2; j++) {
          const x = 14 * j, start = j % 2 ? 18 : 10;
          for (let y = start; y < 62; y += 16) {
            if ((!x && y < 20) || (Math.abs(x) > 24 && y > 45)) continue;
            const hot = Math.abs(y + .5 * x - 34) < 9;
            h.oval(hot ? sun : dark, x, y, 9.1, 9, 6);
            h.oval(hot ? flame : green, x, y, 7.4, 7.3, 6);
            h.oval(hot ? red : dark, x, y, 5.3, 5.3, 6);
          }
        }
        for (let i = 0; i < 7; i++) {
          const x = -56 + i * 18;
          s.oval(i === 3 ? sun : dark, x, 9, 8.5, 9, 6);
          s.oval(i === 3 ? red : green, x, 9, 6, 6.5, 6);
          s.oval(dark, x, 9, 4, 4.5, 6);
        }
        t.oval(green, 21, 7, 9, 6, 6);
        t.oval(dark, 21, 7, 6, 4, 6);
        break;

      case 10: // Split crystal facets meeting at a single bright edge.
        for (const sign of sides) {
          const fan = (color, ...xy) => h(color, ...xy.map((x, i) => i % 2 ? x : x * sign));
          fan(sign < 0 ? violet : marine, 0, 29, 21, 0, 44, 8, 24, 49);
          fan(sign < 0 ? rose : cyan, 0, 29, 21, 0, 17, 26);
          fan(sign < 0 ? grape : indigo, 17, 26, 44, 8, 24, 49);
          fan(sign < 0 ? coral : white, 17, 26, 24, 49, 0, 29);
          fan(sign < 0 ? wine : blue, 24, 49, 0, 29, 0, 69);
          fan(steel, 24, 49, 36, 34, 30, 50, 0, 69);
        }
        for (const [i, color] of [grape, rose, white, blue, marine, cyan].entries()) {
          const x = i * 25 - 90;
          s(color, x, 1, x + 24, 1, x + 30, 17);
          s([violet, wine, coral, sky, indigo, blue][i], x, 1, x + 30, 17, x + 6, 17);
        }
        t(violet, 0, 0, 38, 0, 26, 13);
        t(cyan, 0, 0, 26, 13, 9, 13);
        t(white, 26, 13, 38, 0, 23, 5);
        break;

      case 11: // Tidal contours run between two opposing eddies.
        for (const sign of sides) {
          const tide = (color, x, y, r) => h.oval(color, x * sign, 36 + y * sign, r, .86 * r, r > 10 ? 14 : 10);
          for (const [i, color] of [dark, pine, green, sky, marine].entries()) {
            tide(color, 16, -8, 18 - 3.25 * i);
          }
          tide(cyan, 15, -7, 3.5);
        }
        h(pine, -39, 14, -25, 11, -10, 20, 1, 32, 15, 43, 29, 48, 21, 59, 9, 54,
          -2, 41, -11, 30, -23, 22);
        h(sky, -39, 14, -25, 13, -10, 21, 1, 34, 15, 45, 28, 49, 18, 54,
          8, 48, -1, 39, -7, 30, -16, 22);
        h(white, -39, 14, -26, 13, -13, 21, 1, 36, 12, 44, 26, 49,
          18, 49, 10, 45, -1, 37, -16, 21);
        h(green, -24, 61, -9, 64, 0, 62, 9, 56, 1, 66, -8, 68);
        for (const [i, color] of [marine, cyan, white, pine].entries()) {
          const x = -108 + 9 * i;
          s(color, x, 16, x + 24, 8, x + 70, 0, x + 49, 9,
            x + 67, 11, x + 103, 1, x + 71, 13, x + 32, 13, x + 40, 8);
        }
        f(pine, 2, 6, 13, 1, 23, 0, 40, 3, 29, 2, 18, 5);
        f(sky, 2, 5, 13, 0, 32, 0, 15, 2);
        break;

      case 12: // Woven tartan. Longitudinal bands alternate over and under.
        h(wine, -32, 6, 31, 12, 27, 55, -29, 51);
        for (const x of [-25, -5, 15]) {
          h(indigo, x, 7, x + 9, 8, x + 5, 53, x - 4, 52);
          h(sand, x + 4, 7, x + 5.4, 7, x + 1.4, 53, x, 53);
        }
        for (const y of [10, 29, 48]) {
          h(pine, -36, y, 34, y + 6, 31, y + 13, -32, y + 8);
          h(gold, -34, y + 3, 34, y + 9, 32, y + 10, -33, y + 4);
          for (const x of [-23, -3, 17]) {
            const v = y + (x + 36) * .085;
            h(dark, x, v, x + 5, v + .4, x + 4, v + 8, x - 1, v + 7);
          }
        }
        s.rect(pine, -82, 3, 140, 13);
        s.rect(sand, -82, 8, 140, 2);
        for (let x = -80; x < 60; x += 20) {
          s.rect(wine, x, 0, 10, 18);
          s.rect(gold, x + 4, 0, 2, 18);
          s.rect(dark, x, 7, 10, 4);
        }
        f.rect(pine, 5, 1, 36, 5);
        for (let x = 5; x < 42; x += 9) f.rect(sand, x, 1, 3, 5);
        break;

      case 13: // Tracer rounds; the three streaks change bearing separately.
        for (const [i, color] of [rose, sun, cyan].entries()) {
          const x = -33 + i * 18, y = 31 + 13 * i;
          h(dark, x - 8, -8, x + 20, y - 7, x + 25, y + 6, x + 9, y + 6);
          h(color, x - 5, 0, x + 18, y - 7, x + 20, y, x + 12, y + 3);
          h.oval(color, x + 17, y, 7, 7, 10);
          flash(h, x + 17, y, 7.5, white);
          h(steel, x + 7, 3, x + 17, y - 14, x + 15, y - 10);
          pinstripe(s, -106 + i * 31, 19 + i * 33, i * 6 + .5, 4.7, dark);
          pinstripe(s, -100 + i * 32, 16 + i * 33, i * 6 + 1, 2.8, color);
          flash(s, 10 + i * 33, i * 6 + 2.5, 4, white);
          pinstripe(t, 2 + i * 4, 28 + i * 4, i * 4, 3, color);
        }
        break;

      case 14: // Barracuda. A jaw across the front, gill marks on the rails.
        h(dark, -37, 24, -23, 34, 0, 40, 23, 34, 37, 24,
          30, 46, 16, 62, 0, 69, -16, 62, -30, 46);
        h(red, -34, 30, -21, 38, 0, 43, 21, 38, 34, 30,
          28, 45, 14, 59, 0, 65, -14, 59, -28, 45);
        h(wine, -29, 36, 0, 45, 29, 36, 18, 54, 0, 60, -18, 54);
        for (let j = 0; j < 4; j++) {
          const x = j * 7.6, y = 42 - j * j * .8;
          h.mirror(white, x, y, x + 7.7, y - (2 * j + 1) * .8, x + 3, y + 12 - j * 1.4);
          h.mirror(steel, x, y, x + 2, y, x + 3, y + 12 - j * 1.4);
          const z = 64 - j * j * 1.5;
          h.mirror(sand, x, z, x + 7.5, z - (2 * j + 1) * 1.5, x + 3.5, z - 10 - j);
        }
        h.mirror(dark, 10, 21, 41, 3, 28, 24, 17, 28);
        h.mirror(sun, 14, 21, 33, 12, 25, 23, 18, 25);
        h.mirror(dark, 21, 17, 25, 16, 22, 24);
        for (let i = 0; i < 4; i++) {
          const x = 55 - 26 * i;
          s(dark, x, 0, x + 20, 0, x + 7, 9, x + 5, 18, x - 5, 10);
          s(red, x + 3, 2, x + 12, 1, x + 1, 11, x + 4, 17, x - 2, 10);
          s(white, x + 18, 1, x + 9, 11, x + 6, 17, x + 8, 9);
        }
        slashes(f, [dark, white, red], 7, 0, 6, 6, 4);
        break;

      case 15: // Sunset. A stepped solar disc, island silhouette and reflected light.
        h(grape, -38, 20, -23, 5, 17, 14, 39, 3, 24, 57, 0, 67, -28, 58);
        h.oval(sun, 2, 34, 20, 20, 26);
        h.rect(gold, -17, 27, 38, 6);
        h.rect(flame, -18, 33, 40, 7);
        h.rect(rose, -17, 40, 38, 7);
        for (const y of [29, 35, 40, 44]) h.rect(grape, -20, y, 44, 1.3);
        h(dark, -33, 46, -23, 39, -12, 43, -4, 47, 5, 46, 17, 42, 24, 36, 35, 35,
          29, 48, 15, 54, 2, 57, -26, 51);
        h(dark, -20, 46, -19, 32, -15, 24, -17, 34, -16, 45);
        h(dark, -15, 24, -22, 18, -30, 19, -25, 16, -20, 17, -16, 21,
          -15, 14, -10, 12, -14, 22, -9, 19, -3, 22, -11, 23, -7, 28, -6, 32, -14, 26,
          -20, 28, -24, 33, -22, 26, -18, 24, -28, 24, -22, 21);
        pinstripe(h, -17, 24, 49, 2.5, coral);
        pinstripe(h, -14, 19, 54, 2, rose);
        pinstripe(h, -11, 14, 59, 1.7, gold);
        flash(h, 28, 23, 4, white);
        flash(h, -31, 36, 2.6, sky);
        for (const [i, c] of [sun, flame, rose, grape].entries()) {
          pinstripe(s, -96 + i * 14, 42 + i * 15, i * 4.5, 4, c);
          pinstripe(t, 1 + i * 3, 29 + i * 3, i * 3.3, 2.7, c);
        }
        break;

      case 16: // Rally. Cut stencil numerals repeat upright on both sides.
        h.mirror(marine, 8, 18, 21, -6, 35, -11, 8, 64);
        h.mirror(cyan, 37, -8, 42, -4, 18, 56);
        h.oval(dark, 0, 38, 25, 25, 22);
        h.oval(white, 0, 38, 23.3, 23.3, 22);
        h.oval(sun, 0, 38, 21.3, 21.3, 22);
        function number(pen, x, y, scale) {
          const mark = (color, ...xy) => pen(color, ...xy.map((v, i) => v * scale + (i % 2 ? y : x)));
          mark(dark, -16, -6, -8, -13, -2, -13, -6, 13, -13, 13, -10, -5, -17, 0);
          mark(dark, 4, -13, 18, -13, 17, -7, 7, -7, 6, -3, 14, -3, 17, 0,
            15, 10, 12, 13, 1, 13, -2, 9, 1, -9);
          mark(sun, 5, 2, 10, 2, 9, 7, 4, 7);
        }
        number(h, 0, 38, 1);
        slashes(s, [dark, marine, cyan, white], -91, 0, 14, 18, -12);
        slashes(s, [white, cyan, marine, dark], 39, 0, 12, 18, -12);
        s(dark, -21, 0, 26, 0, 16, 18, -31, 18);
        s(sun, -19, 1, 23, 1, 14, 17, -28, 17);
        number(s, -2, 9, .53);
        slashes(t, [cyan, marine, white], 7, 1, 7, 10, -6);
        break;

      case 17: // Two carp swim around a shared pool of negative space.
        for (const dir of sides) {
          const fish = (color, ...xy) => h(color, ...xy.map((v, i) => i % 2 ? 37 + dir * v : dir * v));
          fish(indigo, -1, -22, 10, -23, 18, -19, 22, -9, 21, 0,
            11, 12, 14, 23, 7, 17, -3, 20, 6, 9, 9, -1, 0, -6, -6, -14);
          fish(white, -1, -20, 7, -22, 16, -18, 21, -11, 19, -1, 9, 11,
            11, 19, 7, 15, 1, 17, 7, 10, 10, 2, 8, -5, 1, -7, -4, -14);
          fish(dir > 0 ? red : flame, -2, -17, 6, -20, 11, -16, 7, -10, 0, -10);
          fish(dir > 0 ? flame : red, 10, -5, 13, -12, 19, -10, 18, -3, 14, 1);
          fish(white, 17, -8, 29, -7, 25, -2, 18, 1);
          fish(gold, 10, 2, 16, 1, 9, 10);
          h.oval(dark, dir * 2, 37 - dir * 12, 1.8, 1.8, 9);
          h.oval(dark, dir * 7, 37 - dir * 19, 1.4, 1.4, 9);
          for (const [x, y, r] of [[26, -17, 3.3], [31, -10, 1.8], [26, 4, 2.6]]) {
            h.oval(sky, dir * x, 37 + dir * y, r, r, 9);
            h.oval(pine, dir * x, 37 + dir * y, r * .66, r * .66, 9);
          }
        }
        for (let i = 0; i < 7; i++) {
          const x = -76 + i * 19, y = 8 + Math.sin(i) * 4;
          s([red, white, flame, dark][i % 4], x - 12, y - 5, x - 6, y - 2, x, y - 5,
            x + 7, y - 2, x + 9, y + 1, x, y + 5, x - 6, y + 2, x - 12, y + 5);
        }
        t.oval(white, 20, 7, 12, 6, 12);
        t.oval(red, 23, 6, 6, 4, 12);
        break;

      case 18: // Firebird with a swept crown and five separated primaries.
        h.mirror(wine, 0, 38, 17, 22, 43, -4, 37, 28, 17, 51, 0, 66);
        h.mirror(red, 5, 37, 31, 14, 45, -8, 38, 19, 17, 42, 4, 50);
        h.mirror(flame, 3, 41, 22, 32, 41, 15, 33, 33, 6, 53);
        h.mirror(sun, 8, 50, 36, 34, 30, 45, 10, 54);
        h.mirror(gold, 3, 38, 18, 17, 35, -6, 25, 16, 12, 35);
        h.mirror(sand, 9, 56, 27, 50, 17, 58, 4, 63);
        h(wine, -7, 38, 0, 23, 9, 17, 5, 27, 13, 30, 5, 33, 8, 45, 0, 70, -9, 45);
        h(gold, -5, 40, -1, 28, 5, 22, 3, 28, 12, 30, 2, 33, 5, 44, 0, 62);
        h(white, -4, 34, 0, 29, 1, 36, 0, 51);
        h(dark, 0, 28, 4, 28, 1, 30);
        for (const [i, color] of [wine, red, flame, sun, white].entries()) {
          const x = -105 + i * 27;
          s(color, x, 0, x + 35, 7, x + 65, 17, x + 26, 14, x + 15, 10, x + 30, 10);
        }
        f(flame, 0, 0, 43, 4, 23, 7);
        f(sun, 1, 1, 27, 4, 19, 5);
        break;

      case 19: { // Green sea turtle with separate flippers and tiled carapace.
        h.mirror(pine, 9, 30, 21, 15, 33, 10, 40, 13, 33, 17, 25, 31, 15, 42);
        h.mirror(green, 15, 33, 24, 17, 35, 12, 26, 25, 22, 32);
        h.mirror(pine, 10, 48, 22, 50, 25, 57, 14, 57);
        h.mirror(lime, 13, 50, 21, 52, 23, 55, 16, 55);
        h.oval(dark, 0, 21, 8, 10, 10);
        h.oval(green, 0, 21, 6.6, 8, 10);
        for (const sign of sides) h.oval(dark, sign * 5, 20, 1.5, 2.3, 7);
        h.oval(dark, 0, 41, 19, 21, 12);
        h.oval(sand, 0, 41, 17.6, 19.5, 12);
        h.oval(pine, 0, 41, 16.2, 18.1, 12);
        h.oval(lime, 0, 40, 7, 9, 6);
        h.mirror(green, 2, 25, 11, 29, 5, 33, 2, 30);
        h.mirror(cyan, 7, 34, 13, 31, 15, 41, 13, 48, 7, 46, 9, 40);
        h.mirror(green, 6, 48, 11, 50, 1, 57, 1, 50);
        for (let i = 0; i < 6; i++) {
          const x = -88 + i * 27;
          s([pine, lime, green][i % 3], x, 9, x + 6, 1, x + 19, 0, x + 24, 8, x + 16, 17, x + 5, 16);
          s(dark, x + 4, 9, x + 8, 4, x + 17, 3, x + 20, 8, x + 15, 14, x + 7, 14);
        }
        t.oval(pine, 19, 7, 13, 6, 8);
        jewel(t, 19, 7, 10, 5, green);
        break;
      }

      case 20: // A brass compass rose with alternating light and dark facets.
        h.oval(dark, 0, 38, 24, 24, 24);
        h.oval(gold, 0, 38, 22.8, 22.8, 24);
        h.oval(indigo, 0, 38, 21, 21, 24);
        for (let i = 0; i < 8; i++) {
          const angle = tau * i / 8;
          const ray = (r, d) => [r * Math.cos(angle) - d * Math.sin(angle),
            38 + r * Math.sin(angle) + d * Math.cos(angle)];
          const len = i % 2 ? 19 : (i % 4 ? 29 : 38);
          h(i % 2 ? steel : sand, ...ray(0, 0), ...ray(7, -4), ...ray(len, 0));
          h(i % 2 ? blue : i === 6 ? red : bronze, ...ray(0, 0), ...ray(7, 4), ...ray(len, 0));
        }
        h.oval(dark, 0, 38, 5, 5, 10);
        h.oval(gold, 0, 38, 3, 3, 10);
        flash(h, 0, 38, 3.2, white);
        pinstripe(s, -102, 82, 7, 4, indigo);
        for (let i = 0; i < 5; i++) {
          const x = 33 * i - 68;
          jewel(s, x, 9, 20, 7, i === 2 ? red : dark);
          flash(s, x, 9, i === 2 ? 10 : 6, i % 2 ? gold : sand);
        }
        flash(t, 20, 7, 8, gold);
        flash(t, 20, 7, 4, white);
        break;

      case 21: // Lotus flower. Each leaf has a distinct folded edge.
        h(grape, -38, 22, -16, 29, 0, 11, 16, 29, 38, 22, 28, 48, 0, 68, -28, 48);
        h.mirror(pine, 0, 56, 13, 49, 31, 47, 21, 59, 0, 62);
        h.mirror(green, 0, 57, 22, 53, 12, 58);
        h.mirror(rose, 1, 52, 16, 31, 39, 19, 31, 39, 21, 48);
        h.mirror(coral, 8, 48, 25, 37, 37, 24, 27, 42);
        h.mirror(wine, 2, 50, 9, 28, 20, 12, 22, 36);
        h.mirror(rose, 2, 50, 15, 30, 20, 17, 19, 37);
        h(sand, 0, 14, 10, 35, 0, 50, -10, 35);
        h(white, 0, 14, 0, 50, -10, 35);
        h.mirror(gold, 0, 55, 9, 47, 18, 44, 11, 53);
        jewel(h, 0, 52, 5, 6, sun);
        for (let i = 0; i < 4; i++) {
          const x = -89 + i * 43;
          s(pine, x, 16, x + 20, 6, x + 42, 2, x + 35, 10);
          s(rose, x + 18, 10, x + 7, 9, x + 2, 0, x + 12, 3);
          s(white, x + 18, 10, x + 17, 4, x + 23, 0, x + 22, 5);
          s(gold, x + 18, 12, x + 26, 11, x + 33, 17, x + 24, 16);
        }
        jewel(f, 24, 3, 14, 3.2, rose);
        jewel(f, 24, 3, 8, 2, white);
        break;

      case 22: // A single hooked bill, eye and stepped flight feathers.
        h(dark, -40, 13, -12, 21, -3, 13, 18, 13, 33, 23, 30, 36, 22, 39,
          18, 56, 1, 67, -16, 57, -26, 43, -11, 43, -41, 27, -24, 29);
        h(steel, -37, 16, -12, 23, -1, 17, 15, 15, 28, 23, 20, 31, -7, 30);
        h(white, -24, 25, -6, 25, 7, 20, 19, 20, 23, 23, 6, 26, -4, 29);
        h(blue, -37, 29, -11, 32, 7, 40, -10, 39);
        h(cyan, -25, 41, -11, 45, 10, 45, 0, 51);
        h(marine, -19, 47, 12, 52, 3, 61);
        h(gold, 21, 30, 32, 26, 37, 31, 32, 42, 30, 36, 21, 35);
        h(sun, 24, 31, 34, 30, 32, 34);
        h(sun, 1, 31, 17, 27, 14, 35, 8, 37);
        h.oval(dark, 11, 31, 2.7, 2.7, 8);
        h.oval(white, 10, 30, 1.2, 1.2, 7);
        for (const [i, color] of [white, steel, sky, cyan, blue, marine].entries()) {
          const x = -106 + i * 24;
          s(color, x, 0, x + 48, 8, x + 58, 16, x + 41, 17);
        }
        slashes(t, [marine, cyan, white], 3, 1, 7, 11, 9);
        break;

      case 23: // Rocket climbing past a ringed planet and a field of stars.
        h(indigo, -38, 13, -12, 22, 12, 9, 32, 11, 37, 29, 17, 59, -14, 66, -33, 46);
        h.oval(rose, 21, 39, 9, 9, 14);
        h(gold, 6, 46, 18, 37, 33, 33, 35, 34, 26, 35, 18, 39, 9, 46, 21, 42, 26, 39, 26, 41,
          15, 47, 7, 48);
        h(flame, -8, 37, 0, 43, -6, 50, -25, 62, -17, 50, -21, 51);
        h(sun, -7, 39, -2, 43, -17, 55);
        h(red, -16, 29, -1, 25, 8, 37, 7, 51, 0, 42, -8, 34, -20, 36);
        h(white, -13, 34, -6, 22, 7, 14, 20, 12, 16, 26, 7, 35, -2, 42);
        h(steel, -4, 39, 8, 30, 16, 16, 19, 14, 16, 26, 7, 35, -2, 42);
        h(red, 8, 14, 21, 11, 17, 24);
        h.oval(dark, 4, 26, 5.3, 5.3, 12);
        h.oval(cyan, 4, 26, 3.6, 3.6, 12);
        flash(h, 3, 25, 2.4, white);
        for (const [x, y, r] of [[-25, 20, 4], [-28, 43, 3], [8, 54, 4], [29, 22, 3], [-2, 59, 2]]) {
          flash(h, x, y, r, white);
        }
        for (let i = 0; i < 5; i++) {
          const x = i * 32 - 51, y = i % 2 ? 12 : 5;
          pinstripe(s, x - 35, x + 4, y - 1.5, 3, i % 2 ? rose : indigo);
          flash(s, x, y, 6, i % 2 ? white : gold);
        }
        flash(t, 18, 7, 8, white);
        flash(t, 30, 4, 4, sun);
        break;

      case 24: // Kraken, a pointed mantle and rolling tentacles.
        h(grape, 0, 8, 19, 20, 17, 40, 9, 47, -9, 47, -17, 40, -19, 20);
        h(red, 0, 11, 16, 23, 12, 41, 0, 48, -12, 41, -16, 23);
        h(coral, 0, 12, 0, 33, -14, 24);
        h.mirror(grape, 11, 35, 18, 30, 25, 16, 34, 13, 39, 20, 34, 28,
          31, 20, 25, 33, 17, 42, 10, 47);
        h.mirror(rose, 11, 36, 20, 31, 27, 17, 33, 15, 37, 19, 34, 24, 33, 19,
          29, 21, 25, 32, 13, 45);
        h.mirror(grape, 4, 41, 20, 39, 29, 32, 36, 35, 33, 46, 22, 52, 16, 47,
          24, 46, 27, 42, 11, 49);
        h.mirror(coral, 6, 43, 21, 40, 30, 34, 34, 36, 31, 45, 22, 50, 19, 48,
          26, 46, 30, 39, 10, 48);
        h.mirror(red, 3, 43, 14, 47, 13, 54, 23, 53, 18, 61, 8, 60, 6, 52, 4, 60, 0, 67, 0, 45);
        h.mirror(dark, 1, 35, 15, 27, 13, 38, 6, 41);
        h.mirror(sun, 3, 35, 13, 30, 10, 37, 6, 38);
        h.mirror(dark, 7, 33, 10, 31, 8, 38);
        s(grape, -95, 10, -62, 1, -39, 4, -26, 12, 6, 12, 34, 0, 53, 3, 76, 15, 45, 9, 30, 10,
          9, 18, -28, 17, -48, 9);
        for (let i = 0; i < 10; i++) {
          const y = 10 - 5 * Math.cos(i * .83);
          s.oval(coral, i * 14 - 70, y, 4, 3, 8);
        }
        f(red, 1, 5, 15, 1, 23, 3, 45, 1, 22, 7, 15, 4);
        break;

      case 25: // Vortex, six curved vanes broken by radial cut-outs.
        for (let i = 0; i < 6; i++) {
          const a = i * tau / 6;
          const point = (r, t) => [1.13 * r * Math.cos(a + t), 37 + r * Math.sin(a + t)];
          h(i % 2 ? dark : white, ...point(5, 0), ...point(17, .27), ...point(26, .83),
            ...point(31, 1.41), ...point(24, 1.15), ...point(12, .94), ...point(5, .76));
          h(i % 2 ? rose : violet, ...point(8, .25), ...point(17, .43),
            ...point(26, .97), ...point(18, .67));
        }
        h.oval(dark, 0, 37, 6, 6, 12);
        h.oval(rose, 0, 37, 4, 4, 12);
        h.oval(white, 0, 37, 2, 2, 10);
        for (let i = 0; i < 5; i++) {
          const x = i * 31 - 94;
          s(i % 2 ? dark : white, x, 2, x + 23, 3, x + 36, 12, x + 32, 18, x + 22, 14);
          s(rose, x + 8, 4, x + 22, 6, x + 31, 14);
        }
        slashes(t, [dark, rose, white], 1, 1, 6, 10, 12);
        break;

      case 26: // Onyx, split obsidian mask with narrow green pupils.
        h.mirror(dark, 0, 20, 14, 20, 33, 3, 36, 22, 26, 39, 30, 45,
          19, 45, 22, 51, 12, 50, 7, 61, 0, 64);
        h.mirror(indigo, 0, 22, 12, 23, 19, 19, 13, 29, 9, 31, 5, 42);
        h.mirror(bronze, 19, 21, 32, 8, 27, 22);
        h.mirror(gold, 17, 24, 33, 17, 24, 25, 11, 35);
        h.mirror(lime, 7, 34, 23, 28, 18, 37, 11, 38);
        h.mirror(dark, 14, 31, 17, 30, 15, 39);
        h.mirror(steel, 24, 34, 18, 40, 7, 41, 12, 43, 25, 40);
        h.mirror(white, 4, 47, 14, 45, 7, 54, 0, 50);
        h(gold, -6, 45, 6, 45, 0, 51);
        h.mirror(gold, 13, 49, 37, 44, 13, 51);
        h.mirror(gold, 11, 52, 29, 55, 10, 54);
        for (let j = 0; j < 3; j++) {
          const x = 25 * j - 30;
          s(dark, x - 23, 18, x - 7, 5, x + 15, 0, x + 4, 8);
          s(lime, x - 18, 16, x - 4, 6, x + 9, 2, x + 2, 7);
          s(gold, x - 18, 17, x + 18, 5, x + 10, 9);
        }
        slashes(f, [dark, gold, dark], 9, 0, 5, 6, -6);
        break;

      case 27: { // Arcade, an original eight-bit sub with a three-bladed propeller.
        const cells = [
          "    BBWW        ",
          "    B           ",
          "   BBBBB    B B ",
          "  BLLLLLB   BBB ",
          " BBBBBBBBBBB B  ",
          " BLLBBLLBBLB BBB",
          "BLBCBWBBCBLBBB B",
          "BLLBBLLBBLLB B  ",
          " BLLLLLLRRB  BB ",
          "  BBBBBBBB      ",
          "   BB  BB       ",
        ];
        const dyes = { B: dark, W: white, L: lime, R: red, C: cyan };
        for (const [j, row] of cells.entries()) {
          for (let i = 0; i < row.length;) {
            let end = i + 1;
            while (row[end] === row[i]) end++;
            if (dyes[row[i]]) h.rect(dyes[row[i]], i * 4 - 31, 14 + j * 4, 4 * (end - i), 4);
            i = end;
          }
        }
        h.rect(sky, -35, 18, 6, 6);
        h.rect(blue, -29, 26, 4, 4);
        h.rect(white, -23, 20, 4, 4);
        h.rect(cyan, 12, 10, 4, 4);
        h.rect(white, 16, 6, 4, 4);
        for (let i = 0; i < 8; i++) {
          const x = -98 + 23 * i;
          s.rect(i % 2 ? dark : marine, x, 2, 19, 14);
          s.rect(i < 6 ? lime : red, x + 3, 5, 13, 8);
          s.rect(white, x + 3, 5, 4, 3);
        }
        for (let i = 0; i < 5; i++) f.rect(i < 4 ? lime : red, 4 + i * 8, 1, 6, 5);
        break;
      }

      case 28: // Imperial, gilded coronet, inset rubies and a laurel wreath.
        h(indigo, -23, 15, 0, 22, 23, 15, 21, 49, 0, 66, -21, 49);
        h(dark, -21, 20, 0, 25, 21, 20, 18, 47, 0, 61, -18, 47);
        h(gold, -20, 24, -9, 33, 0, 17, 9, 33, 20, 24, 15, 43, -15, 43);
        h(sand, -19, 25, -9, 36, 0, 19, 0, 41, -13, 41);
        h(bronze, 1, 23, 8, 37, 17, 29, 13, 41, 1, 41);
        jewel(h, 0, 34, 5, 7, wine);
        h(red, -4, 34, 0, 28, 0, 40);
        h(gold, -15, 45, 15, 45, 14, 49, -14, 49);
        for (const x of [-10, 0, 10]) jewel(h, x, 47, 2.5, 1.5, red);
        for (const sign of sides) {
          flash(h, sign * 20, 23, 4, white);
          flash(h, sign * 11, 35, 2.4, white);
        }
        flash(h, 0, 16, 5, white);
        h.mirror(gold, 0, 61, 21, 48, 32, 25, 22, 51, 2, 64);
        for (const [x, y, w, r] of [[5, 59, 9, 2], [12, 54, 10, 1], [19, 48, 10, -2],
          [24, 40, 9, -4], [28, 31, 8, -8], [31, 23, 4, -10]]) {
          h.mirror(sand, x, y, x + w * .6, y + r - 1, x + w, y + r, x + w * .45, y + 4);
        }
        for (const dir of sides) {
          const leaf = (...xy) => s(gold, ...xy.map((e, i) => i % 2 ? e : e * dir));
          leaf(7, 9, 70, 8, 83, 9, 7, 11);
          for (let i = 0; i < 4; i++) {
            const x = 14 * i + 13;
            leaf(x, 8, x + 6, 2, x + 18, 0, x + 10, 7);
            leaf(x, 11, x + 6, 16, x + 18, 18, x + 10, 12);
          }
        }
        jewel(s, 0, 9, 13, 9, dark);
        jewel(s, 0, 9, 8, 7, gold);
        jewel(s, 0, 9, 5, 5, red);
        t(gold, 7, 1, 14, 6, 20, 0, 25, 6, 32, 1, 29, 11, 10, 11);
        jewel(t, 20, 7, 3, 3, red);
        break;

      case 29: { // Ray. A spotted eagle ray and three trailing wakes.
        h.oval(marine, 0, 35, 25, 27, 28);
        h.oval(dark, 0, 35, 23, 25, 28);
        h.mirror(cyan, 0, 17, 8, 24, 18, 32, 35, 28, 26, 39, 11, 48, 7, 54, 0, 50);
        h.mirror(pine, 0, 20, 9, 28, 18, 34, 31, 30, 24, 38, 8, 46, 6, 51, 0, 47);
        h(sky, -2, 27, -2, 15, 3, 8, 3, 2, 5, 8, 1, 16, 2, 29);
        h.mirror(white, 0, 47, 5, 51, 7, 56, 9, 48, 4, 44, 0, 44);
        h.mirror(green, 1, 22, 10, 34, 4, 43, 0, 45);
        for (const dir of sides) {
          h.oval(gold, dir * 7, 45, 1.7);
          for (const [x, y, r] of [[5, 38, 1.2], [9, 35, 1], [12, 39, 1.4], [18, 36, 1.1]])
            h.oval(white, dir * x, y, r, r, 7);
          flash(h, dir * 17, 19, 4, white);
        }
        for (const [i, color] of [green, sky, marine].entries()) {
          const x = -103 + 19 * i, y = 2 + i * 5;
          s(color, x, y, x + 56, y + 1, x + 84, y + 6, x + 145, y + 1,
            x + 116, y + 5, x + 83, y + 10, x + 50, y + 4);
        }
        slashes(t, [marine, cyan, green], 7, 1, 5, 10, 6, 2);
        slashes(f, [green, white, cyan], 10, 1, 6, 6, 4, 2);
        break;
      }
    }

    return { bonnet: separate(bonnet), rim: separate(rim), tail: separate(tail), fabric: separate(fabric) };
  }

  (race.partViews ??= {}).vinyl = [
    null,
    [-0.47, 1.11, 3.343, 1.31, 1.223, 0.59, -0.081],
    [0.28, 0.96, 3.286, 1.31, 1.23, 0.576, 0.053],
    [-0.32, 0.78, 3.229, 1.29, 1.224, 0.591, -0.044],
    [0.02, 1.04, 3.4, 1.29, 1.261, 0.531, 0.006],
    [-0.19, 0.93, 3.343, 1.3, 1.274, 0.546, -0.037],
    [0.33, 0.72, 3.286, 1.29, 1.207, 0.598, 0.041],
    [-0.28, 1.01, 3.229, 1.32, 1.237, 0.58, -0.068],
    [0.16, 0.74, 3.4, 1.31, 1.269, 0.545, 0.029],
    [-0.31, 0.96, 3.343, 1.3, 1.226, 0.547, -0.039],
    [0.24, 0.88, 3.286, 1.31, 1.245, 0.578, 0.057],
    [-0.05, 0.69, 3.229, 1.29, 1.282, 0.586, -0.012],
    [0.38, 0.97, 3.4, 1.28, 1.214, 0.537, 0.034],
    [-0.45, 0.86, 3.343, 1.3, 1.163, 0.522, -0.032],
    [0.04, 0.92, 3.286, 1.29, 1.271, 0.561, 0.01],
    [-0.12, 0.72, 3.229, 1.3, 1.255, 0.584, -0.029],
    [0.07, 0.84, 3.4, 1.29, 1.227, 0.546, 0.02],
    [-0.22, 0.74, 3.343, 1.28, 1.216, 0.514, -0.043],
    [0.08, 0.87, 3.286, 1.31, 1.264, 0.593, 0.021],
    [-0.14, 0.82, 3.229, 1.29, 1.235, 0.533, -0.035],
    [0.06, 0.67, 3.4, 1.3, 1.264, 0.534, 0.012],
    [-0.18, 0.91, 3.343, 1.29, 1.258, 0.537, -0.047],
    [0.21, 0.76, 3.286, 1.29, 1.249, 0.56, 0.036],
    [-0.24, 0.78, 3.229, 1.3, 1.246, 0.585, -0.053],
    [0.01, 0.85, 3.4, 1.3, 1.275, 0.515, 0.003],
    [-0.29, 0.66, 3.343, 1.28, 1.222, 0.563, -0.04],
    [0.12, 0.92, 3.286, 1.29, 1.242, 0.535, 0.021],
    [-0.03, 0.69, 3.229, 1.3, 1.228, 0.517, -0.006],
    [0.09, 0.82, 3.4, 1.29, 1.26, 0.517, 0.023],
    [-.895, 1.341, 3.348, 1.297, 1.227, .514, -.014],
  ];
})();
