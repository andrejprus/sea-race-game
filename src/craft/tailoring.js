(() => {
  "use strict";
  const game = globalThis.SeaRace;
  const { Seat, Mesh, sprintSuit, sprintFit, garments, claspGloves, unit } = game.craftTools;

  // Midpoints projected onto the endpoint tangent planes round large facets
  // without blunting the zip teeth and hardware. Reconcile normals where a
  // fabric colour or an edge of the neckline cuts across a continuous panel.
  function soften(mesh) {
    const { vertices: v, indices: f } = mesh;
    const coincident = new Map();
    for (let i = 0; i < v.length; i += 10) {
      const key =
        Math.round(v[i] * 1e5) + "/" + Math.round(v[i + 1] * 1e5) + "/" + Math.round(v[i + 2] * 1e5);
      if (!coincident.has(key)) coincident.set(key, []);
      coincident.get(key).push(i);
    }
    for (const seam of coincident.values()) {
      if (seam.length < 2) continue;
      const i = seam[0];
      let sx = 0,
        sy = 0,
        sz = 0;
      for (const j of seam) {
        if (v[j + 3] * v[i + 3] + v[j + 4] * v[i + 4] + v[j + 5] * v[i + 5] < 0.58) continue;
        sx += v[j + 3];
        sy += v[j + 4];
        sz += v[j + 5];
      }
      const n = unit([sx, sy, sz]);
      for (const j of seam)
        if (v[j + 3] * n[0] + v[j + 4] * n[1] + v[j + 5] * n[2] > 0.75) v.set(n, j + 3);
    }
    const out = Array.from(v),
      faces = [],
      edges = new Map();
    function mid(i, j) {
      const id = Math.min(i, j) * v.length + Math.max(i, j);
      if (edges.has(id)) return edges.get(id);
      const a = 10 * i,
        b = 10 * j,
        k = out.length / 10;
      edges.set(id, k);
      let dotA = 0,
        dotB = 0;
      for (let d = 0; d < 3; d++) {
        const delta = v[b + d] - v[a + d];
        dotA += delta * v[a + d + 3];
        dotB += delta * v[b + d + 3];
      }
      const n = unit([v[a + 3] + v[b + 3], v[a + 4] + v[b + 4], v[a + 5] + v[b + 5]]);
      for (let d = 0; d < 3; d++) {
        const offset = (dotB * v[b + 3 + d] - dotA * v[a + 3 + d]) * 0.125;
        out.push((v[a + d] + v[b + d]) * 0.5 + Math.min(0.003, Math.max(-0.003, offset)));
      }
      out.push(...n, v[a + 6], v[a + 7], v[a + 8], v[a + 9]);
      return k;
    }
    for (let t = 0; t < f.length; t += 3) {
      const a = f[t],
        b = f[t + 1],
        c = f[t + 2];
      const x = mid(a, b),
        y = mid(b, c),
        z = mid(c, a);
      faces.push(a, x, z, x, b, y, z, y, c, x, y, z);
    }
    return { vertices: new Float32Array(out), indices: new Uint32Array(faces) };
  }

  function torso(style, jersey, detail) {
    const mesh =
      style < 6
        ? game.technicalSuit(style, jersey, detail)
        : style === 6
          ? sprintSuit(jersey)
          : garments.torso(style - 7, jersey);
    const v = mesh.vertices;
    for (let i = 0; i < v.length; i += 10) {
      if (v[i + 9] === 0 && Math.abs(v[i + 6] - sprintFit.skin[0]) < 0.001) v[i + 9] = 20;
      else if (v[i + 9] === 3) v[i + 9] = 21;
      // Leave the belt and buckle intact. Tuck the inner lining beneath
      // the seamless outer trousers, also when the rider stands up.
      if (v[i + 1] < 0.058) {
        const ease = Math.min(1, (0.058 - v[i + 1]) / 0.065);
        const tuck = 1 - 0.46 * ease * ease * (3 - 2 * ease);
        v[i] *= tuck;
        v[i + 2] *= tuck;
        if (v[i + 1] < 0) v[i + 1] *= 0.45;
      }
    }
    return detail && style >= 6 ? soften(mesh) : mesh;
  }
  class Layout {
    constructor() {
      this.data = [];
      this.triangles = [];
    }
    get count() {
      return this.data.length / 10;
    }
    vertex(x, y, z, material) {
      this.data.push(0, 0, 0, 0, 0, 0, x, y, z, material);
    }
    quad(a, b, c, d, side) {
      if (side > 0) this.triangles.push(a, b, c, b, d, c);
      else this.triangles.push(a, c, b, b, c, d);
    }
    finish() {
      return { vertices: new Float32Array(this.data), indices: new Uint32Array(this.triangles) };
    }
  }

  // Cloth has its own unwrap. The seam runs down the inside of the limb.
  // Seam duplicates use the same positions and normals on every pose.
  function limb(layout, chain, lookup) {
    const { ring, start, last, side, arm, covered, lower, bend, rows } = chain;
    const base = layout.count;
    for (let j = 0; j <= last; j++) {
      let y;
      if (j < lower) y = arm ? 807 + rows[j][0] * 1870 : 956 + rows[j][0] * 1280;
      else if (j <= lower + bend) y = (arm ? 807 : 956) - ((j - lower) / bend) * (arm ? 60 : 76);
      else y = arm ? 747 - rows[j][0] * 1814 : 880 - (326 * rows[j][0]) / chain.top;
      for (let i = 0; i <= ring; i++) {
        const col = arm ? (side === 1 ? i : ring / 2 - i) : side * (i - ring / 4);
        lookup.push(10 * (start + j * ring + ((col + ring) % ring)));
        if (covered)
          layout.vertex((arm ? 16 + (608 * i) / ring : 656 + (864 * i) / ring) / 1536, y / 1536, 1, 22);
        else layout.vertex(0, 0, 0, 20);
        if (i < ring && j < last) {
          const a = base + (ring + 1) * j + i;
          layout.quad(a, a + 1, a + ring + 1, a + ring + 2, side);
        }
      }
    }
    for (let j = 0; j < (arm ? 2 : 1); j++) {
      const tip = layout.count;
      lookup.push(10 * (start + (last + 1) * ring + j));
      if (covered) layout.vertex((arm ? 320 : 1088) / 1536, (j ? 29 : 1494) / 1536, 1, 22);
      else layout.vertex(0, 0, 0, 20);
      for (let i = 0; i < ring; i++) {
        const a = base + (j ? last : 0) * (ring + 1) + i;
        if (j === (side === 1 ? 1 : 0)) layout.triangles.push(tip, a, a + 1);
        else layout.triangles.push(tip, a + 1, a);
      }
    }
  }

  class RiderFit {
    constructor(parts, gear, jersey, detail, pose) {
      const suit = gear.suit;
      parts[2] = torso(suit, jersey, detail);
      for (let i = 4; i < 12; i++) {
        parts[i] = suit >= 7 && i < 8 ? garments.arm(i, suit - 7) : new Mesh().finish();
      }
      claspGloves(parts, gear.gloves, true);
      this.rig = new game.SkinRig(parts, suit, detail, true);
      const layout = new Layout(),
        lookup = [];
      for (const chain of this.rig.chains) limb(layout, chain, lookup);
      this.lookup = new Uint32Array(lookup);
      const bind = pose({}, 0);
      this.panels = this.rig.chains
        .slice(2)
        .map((chain, i) => new Seat(chain, suit, detail, layout, bind[2], bind[8 + i * 2]));
      this.mesh = layout.finish();
    }
    update(poses) {
      const skin = this.rig.update(poses).vertices;
      const { lookup, mesh, panels } = this,
        v = mesh.vertices;
      for (let i = 0; i < lookup.length; i++) {
        const a = i * 10,
          b = lookup[i],
          count = v[a + 9] === 20 ? 9 : 6;
        for (let j = 0; j < count; j++) v[a + j] = skin[b + j];
      }
      panels[0].update(v, skin, poses[2], poses[8]);
      panels[1].update(v, skin, poses[2], poses[10]);
      const left = panels[0].joins,
        right = panels[1].joins;
      for (let i = 0; i < left.length; i++) {
        const a = 10 * left[i],
          b = 10 * right[i];
        const x = v[a + 3] + v[b + 3],
          y = v[a + 4] + v[b + 4],
          z = v[a + 5] + v[b + 5],
          inv = 1 / Math.sqrt(x * x + y * y + z * z);
        v[a + 3] = v[b + 3] = x * inv;
        v[a + 4] = v[b + 4] = y * inv;
        v[a + 5] = v[b + 5] = z * inv;
      }
      return mesh;
    }
  }
  game.RiderFit = RiderFit;
})();
