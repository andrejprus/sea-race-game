(() => {
  "use strict";
  const game = globalThis.SeaRace;
  // Portrait loads after tailoring. Keep the shared registry until the
  // first fitting, when its Neck constructor is available.
  const tools = game.craftTools;
  const {
    Seat,
    SaddleContact,
    Mesh,
    Deltoid,
    contour,
    shoulder,
    sprintSuit,
    sprintFit,
    garments,
    collections,
    footwear,
    swim,
    unit,
    wrist,
    extend,
  } = tools;

  const fabrics = tools.suitFabrics;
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
      // Subdivide by geometric error, independent of the graphics mode.
      // Splitting a flat printed stroke or a buckle buys no curvature.
      // Decide once per edge so both neighbouring triangles split together.
      if (Math.abs(dotA) + Math.abs(dotB) < 0.00072) {
        edges.set(id, -1);
        return -1;
      }
      const n = unit([v[a + 3] + v[b + 3], v[a + 4] + v[b + 4], v[a + 5] + v[b + 5]]);
      for (let d = 0; d < 3; d++) {
        const offset = (dotB * v[b + 3 + d] - dotA * v[a + 3 + d]) * 0.125;
        out.push((v[a + d] + v[b + d]) * 0.5 + Math.min(0.003, Math.max(-0.003, offset)));
      }
      out.push(...n, v[a + 6], v[a + 7], v[a + 8], v[a + 9]);
      return k;
    }
    // Rotate the winding until AB is a split edge and CA is unsplit.
    function partial(a, b, c, x, y) {
      if (y < 0) faces.push(a, x, c, x, b, c);
      else faces.push(a, x, c, x, b, y, x, y, c);
    }
    for (let t = 0; t < f.length; t += 3) {
      const a = f[t],
        b = f[t + 1],
        c = f[t + 2];
      const x = mid(a, b),
        y = mid(b, c),
        z = mid(c, a);
      if (x < 0 && y < 0 && z < 0) faces.push(a, b, c);
      else if (x >= 0 && z < 0) partial(a, b, c, x, y);
      else if (y >= 0 && x < 0) partial(b, c, a, y, z);
      else if (z >= 0 && y < 0) partial(c, a, b, z, x);
      else faces.push(a, x, z, x, b, y, z, y, c, x, y, z);
    }
    return { vertices: new Float32Array(out), indices: new Uint32Array(faces) };
  }

  // A folded elastic edge covers the join to the torso. It rises over
  // the centre back and flattens across the abdomen.
  function waistband(style, detail, id) {
    const m = new Mesh();
    const [main, lining, armor, tape] = collections.palette(id) ?? fabrics[style];
    const colors = style === 9 ? [lining, armor, lining] : [lining, tape, lining];
    const n = detail ? 72 : 36;
    const seam = (t, lift = 0) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * Math.PI * 2) / n,
          c = Math.cos(a),
          s = Math.sin(a);
        const back = Math.max(0, -c);
        const y = 0.058 + t * 0.035 + (style === 8 ? 0.022 : 0) + 0.004 * back - 0.003 * s * s;
        const flare = (style === 8 ? 0.006 : 0.017) * s * s * (1 - t);
        const rx = 0.186 - 0.024 * t + lift + flare,
          rz = 0.14 + 0.019 * back - 0.009 * t - 0.012 * t * back + lift + flare * back;
        // The lower edge covers the pinned trouser panels. Roll the top
        // directly into the body contour, especially in the small of the
        // back where a circular band would leave a crescent of daylight.
        const u = Math.min(1, Math.max(0, (t - 0.54) / 0.45));
        if (!u) return [s * rx, y, rz * c];
        const w = u * u * u * (4 - 3 * u);
        const [x, , z] = contour.point(contour.station(y), a, 0.005 + lift);
        return [s * rx * (1 - w) + w * x, y, rz * c * (1 - w) + w * z];
      });
    const band = (rows, ink) => m.grid(rows, [ink[0], ink[1], ink[2], 21], null, true);
    const stripe = seam(0.23), edge = seam(0.36), lip = seam(0.93);
    band([seam(-0.025, -0.026), seam(-0.018, -0.004), seam(0.043), stripe], colors[0]);
    band([stripe, edge], colors[1]);
    band([edge, seam(0.5), seam(0.6), seam(0.69), seam(0.78), seam(0.86), lip], colors[0]);
    band([lip, seam(0.975, -0.0007), seam(1, -0.0026), seam(1, -0.01)], main);
    return m;
  }
  // Fit the lumbar hollow and obliques to the same sections as the
  // flexible panels. The cut is fixed once, before the moving spine.
  // At both ends displacement, slope and curvature return to zero.
  function waist(v, give) {
    for (let i = 0; i < v.length; i += 10) {
      const x = v[i], y = v[i + 1], z = v[i + 2];
      const t = (y - 0.09) / 0.178;
      if (t <= 0 || t >= 1) continue;
      const arc = 4 * t * (1 - t);
      const w = give * arc ** 3;
      const dy = 12 * give * arc * arc * (1 - 2 * t) / 0.178;
      // Paired ridges either side of the spine fade towards the flanks.
      const u = x / 0.043, a = u * u, ridge = 0.024 * Math.exp(-a);
      const depth = 0.052 + (1 - 2 * a) * ridge;
      const slope = u * (4 * a - 6) * ridge / 0.043;
      const offset = 0.0057 + 0.109 * (0.179 - y) - depth * z;
      const width = 1 - 0.044 * w;
      v[i] = x * width;
      v[i + 2] = z + w * offset;
      // Inverse transpose of this section's shear and taper. This also
      // carries the normals on the sewn edges and their duplicate UVs.
      const nz = v[i + 5] / (1 - w * depth);
      const nx = (v[i + 3] + nz * w * z * slope) / width;
      const ny = v[i + 4] + nx * x * 0.044 * dy - nz * (dy * offset - 0.109 * w);
      const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
      v[i + 3] = nx / length;
      v[i + 4] = ny / length;
      v[i + 5] = nz / length;
    }
  }

  function torso(style, jersey, detail, id) {
    const mesh =
      id === 10
        ? swim(jersey, detail, collections.palette(id))
        : style < 6
          ? game.technicalSuit(style, jersey, detail, contour.shape)
          : style === 6
            ? sprintSuit(jersey, detail, contour)
            : garments.torso(style - 7, jersey, contour, detail);
    if (id !== 10) collections.trim(mesh, id);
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
    waist(v, style < 6 ? 0.46 : style === 6 ? 0.72 : 1);
    const top = contour.shade(detail && style >= 6 ? soften(mesh) : mesh);
    if (style < 8) return top;
    const belt = waistband(style, detail, id);
    waist(belt.vertices, 1);
    return extend(top, belt);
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

  // The number, seams and garment panels follow the same cross-section.
  // The weight and its derivative vanish at both ends, keeping the pelvis
  // and shoulder girdle anchored to the existing inverse kinematics.
  class Spine {
    constructor(mesh) {
      const v = mesh.vertices, count = v.length / 10;
      const rest = new Float32Array(3 * count);
      const data = new Float32Array(5 * count);
      for (let i = 0, j = 0, k = 0; i < v.length; i += 10, j += 3, k += 5) {
        rest[j] = v[i];
        rest[j + 1] = v[i + 1];
        rest[j + 2] = v[i + 2];
        const t = (v[i + 1] - 0.116) / 0.328;
        if (t <= 0 || t >= 1) continue;
        const arc = 4 * t * (1 - t);
        data[k] = arc * arc;
        data[k + 1] = 8 * arc * (1 - 2 * t) / 0.328;
        data[k + 2] = v[i + 3];
        data[k + 3] = v[i + 4];
        data[k + 4] = v[i + 5];
      }
      this.data = data;
      this.rest = mesh.rest = rest;
      this.mesh = mesh;
    }

    update(poses) {
      const { vertices: v } = this.mesh, { data, rest } = this;
      const m = poses[2];
      const bend = poses.offSeat ? 0 : Math.atan2(-m[9], m[5]) - 0.213;
      const lean = 0.034 * m[1];
      const twist = 0.084 * m[2];
      const round = Math.max(-0.018, Math.min(0.012, -0.042 * bend));
      const breath = (poses.breath || 0) * 0.009;
      for (let i = 0, j = 0, k = 0; i < v.length; i += 10, j += 3, k += 5) {
        const w = data[k];
        if (!w) continue;
        const x = rest[j], z = rest[j + 2];
        const dx = lean + twist * z + breath * x;
        const dz = round - twist * x + breath * z;
        v[i] = x + w * dx;
        v[i + 2] = z + w * dz;
        // Inverse transpose of the local deformation. Evaluate the same
        // gradient at coincident vertices on either side of a colour break.
        const a = 1 + w * breath, b = w * twist;
        const nx = a * data[k + 2] + b * data[k + 4];
        const nz = a * data[k + 4] - b * data[k + 2];
        const ny = (a * a + b * b) * data[k + 3] - data[k + 1] * (dx * nx + dz * nz);
        const scale = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        v[i + 3] = nx * scale;
        v[i + 4] = ny * scale;
        v[i + 5] = nz * scale;
      }
    }
  }

  // The moving limbs are already in the craft frame. Bring the fitted
  // torso to that same neutral frame so skin grain crosses the shoulder.
  function skinCoordinates(v, frame) {
    const rest = new Float32Array((v.length / 10) * 3);
    for (let i = 0, j = 0; i < v.length; i += 10, j += 3) {
      for (let k = 0; k < 3; k++) {
        rest[j + k] = frame && v[i + 9] === 20
          ? frame[12 + k] + frame[k] * v[i] + frame[4 + k] * v[i + 1] + frame[8 + k] * v[i + 2]
          : v[i + k];
      }
    }
    return rest;
  }

  class RiderFit {
    constructor(parts, gear, jersey, detail, pose, vehicle) {
      const suit = game.wardrobe.cut(gear.suit);
      parts[2] = torso(suit, jersey, detail, gear.suit);
      this.spine = new Spine(parts[2]);
      this.neck = suit >= 6 ? new tools.Neck(parts[2]) : null;
      for (let i = 4; i < 12; i++) {
        parts[i] =
          suit >= 7 && i < 8
            ? collections.trim(garments.arm(i, suit - 7, true), gear.suit)
            : new Mesh().finish();
      }
      if (!gear.gloves) for (const i of [5, 7]) parts[i] = extend(parts[i], wrist(detail));
      collections.gloves(parts, gear.gloves, detail);
      // The grip and glove share the same transform but their finishes and
      // paint zones must remain independent.
      const glove = parts[1].vertices;
      for (let i = 0; i < glove.length; i += 10) {
        const x = Math.abs(glove[i]);
        if (
          x > 0.296 &&
          x < 0.451 &&
          glove[i + 2] < -0.024 &&
          (glove[i + 9] === 0 || glove[i + 9] === 3)
        ) {
          glove[i + 9] = 21;
        }
      }
      footwear.cuffs(parts, gear.boots ?? 0, detail);
      this.rig = new game.SkinRig(parts, suit, detail, true);
      this.contact = new SaddleContact(vehicle);
      this.deltoids = suit < 7 ? [] :
        this.rig.chains.slice(0, 2).map((arm) => new Deltoid(this.spine, arm));
      const layout = new Layout(),
        lookup = [];
      for (const chain of this.rig.chains) limb(layout, chain, lookup);
      this.lookup = new Uint32Array(lookup);
      const bind = pose({}, 0);
      this.panels = this.rig.chains
        .slice(2)
        .map(
          (chain, i) =>
            new Seat(chain, suit, detail, layout, bind[2], bind[8 + i * 2], gear.suit === 10),
        );
      this.mesh = layout.finish();
      if (suit >= 7) {
        // Skin pigment belongs to the rider. Bind the texture once in the
        // neutral pose so a turn cannot slide it over the elbows or knees.
        // Sewn and UV-split vertices inherit the very same coordinates.
        const { vertices } = this.update(bind);
        this.mesh.rest = skinCoordinates(vertices);
        parts[2].rest = skinCoordinates(parts[2].vertices, bind[2]);
      }
    }
    update(poses) {
      for (const arm of this.deltoids) arm.reset();
      this.spine.update(poses);
      this.neck?.update(poses[2], poses[3]);
      const skin = this.rig.update(poses, shoulder).vertices;
      for (const arm of this.deltoids) {
        arm.update(skin, poses[2]);
        this.rig.fairArm(arm.chain);
      }
      const contact = poses.offSeat ? null : this.contact;
      if (contact) for (const panel of this.panels) contact.leg(skin, panel.chain);
      const { lookup, mesh, panels } = this,
        v = mesh.vertices;
      for (let i = 0, a = 0; i < lookup.length; i++, a += 10) {
        const b = lookup[i];
        // Position and normal always follow the rig. The last three
        // values hold colour or the original cloth UV and fresh lighting.
        v[a] = skin[b];
        v[a + 1] = skin[b + 1];
        v[a + 2] = skin[b + 2];
        v[a + 3] = skin[b + 3];
        v[a + 4] = skin[b + 4];
        v[a + 5] = skin[b + 5];
        if (v[a + 9] === 20) {
          v[a + 6] = skin[b + 6];
          v[a + 7] = skin[b + 7];
          v[a + 8] = skin[b + 8];
        } else v[a + 8] = skin[b + 6] / 0.88;
      }
      panels[0].update(v, skin, poses[2], poses[8], !poses.offSeat);
      panels[1].update(v, skin, poses[2], poses[10], !poses.offSeat);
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
      for (const panel of panels) panel.light(v, contact);
      return mesh;
    }
  }
  game.RiderFit = RiderFit;
})();
