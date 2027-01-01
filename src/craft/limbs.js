(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const { rig, sprintFit } = race.craftTools;
  const skin = sprintFit.skin.map(Math.fround);

  // The clothing meshes still contain all their original skin patches.
  // Strip just those triangles. Compact in source order so the first
  // exposed row of each trouser cuff remains the binding's original edge.
  function removeSkinFaces(mesh) {
    const { vertices: v, indices: f } = mesh;
    const exposed = (i) =>
      v[i + 6] === skin[0] &&
      v[i + 7] === skin[1] &&
      v[i + 8] === skin[2] &&
      (v[i + 9] === skin[3] || v[i + 9] === 20);
    const remap = new Int32Array(v.length / 10).fill(-1);
    let count = 0;
    for (let i = 0; i < f.length; i += 3) {
      const a = f[i],
        b = f[i + 1],
        c = f[i + 2];
      if (exposed(a * 10) && exposed(b * 10) && exposed(c * 10)) continue;
      remap[a] = remap[b] = remap[c] = 0;
      f[count++] = a;
      f[count++] = b;
      f[count++] = c;
    }
    let used = 0;
    for (let i = 0; i < remap.length; i++) {
      if (remap[i] < 0) continue;
      remap[i] = used;
      v.copyWithin(used * 10, i * 10, i * 10 + 10);
      used++;
    }
    for (let i = 0; i < count; i++) f[i] = remap[f[i]];
    mesh.vertices = v.slice(0, used * 10);
    mesh.indices = f.slice(0, count);
  }

  // Millimetres from the hinge. Each row gives the mediolateral radius,
  // the extensor and flexor depths, the offset on the garment's local Z,
  // and a relief for muscle bellies or tendons. No spherical joint caps.
  // prettier-ignore
  const forearm = [
    [0,50,53,45,0,0],[20,51,53,46,0,.4],[45,55,54,51,1,1.1],
    [83,59,57,59,2,3.8],[108,59,58,60,2,4.2],[142,56,56,56,1,3.4],
    [186,50,50,49,0,2.5],[224,45,46,45,0,1.9],[256,42,42,41,0,1.2],
    [282,41,40,40,0,.8],[308,42,39,40,0,.5],[331,42,40,39,0,0],
    [349,33,32,31,0,0],[358,19,18,18,0,0]
  ];
  // prettier-ignore
  const upperArm = [
    [0,50,53,45,0,0],[26,50,53,46,-1,.3],[55,52,54,51,-2,.7],
    [90,58,59,59,-3,1.4],[121,62,63,64,-5,2.6],[154,65,66,67,-6,3.3],
    [185,66,67,67,-6,3.1],[211,65,67,64,-6,1.8],[236,64,65,62,-6,.8],
    [255,67,67,64,-6,1.8],[284,73,72,70,-7,3.5],[308,76,75,73,-9,3.9],
    [330,75,75,72,-12,3.6],[351,69,69,67,-17,2],[368,57,58,57,-23,1],
    [381,42,43,42,-28,.3],[389,27,27,27,-31,0],[393,13,13,13,-33,0]
  ];
  // prettier-ignore
  const shin = [
    [0,73,79,64,0,0],[22,72,78,64,0,.4],[48,66,71,63,0,1.1],
    [73,60,63,65,-3,1.8],[98,61,59,69,-6,2.4],[126,64,60,74,-9,3.4],
    [153,66,63,78,-11,4],[185,65,63,77,-12,4],[222,60,61,72,-13,3.4],
    [257,54,57,68,-12,2.8],[295,49,53,61,-10,2.1],[329,47,51,57,-8,1.4],
    [359,45,50,52,-4,1],[388,48,51,51,-1,.5],[426,45,48,48,0,0]
  ];
  // prettier-ignore
  const thigh = [
    [0,73,79,64,0,0],[32,74,79,67,0,.7],[57,76,79,72,1,2],
    [89,80,82,79,3,3.2],[120,85,87,85,4,4],[157,91,94,93,4,4.2],
    [205,97,102,100,4,3.8],[248,101,106,103,4,3.2],[304,106,109,106,3,2.1],
    [368,107,110,109,2,1.3]
  ];

  const mix = (a, b, t) => a + (b - a) * t;
  function smooth(a, b, x) {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  // Cubic interpolation with a zero slope at each hinge and local extremum.
  // SkinRig allocates the profiles, topology and working frame just once.
  function sample(table, y) {
    let i = 0;
    while (i + 2 < table.length && table[i + 1][0] < y) i++;
    const b = table[i],
      c = table[i + 1],
      a = table[i - 1] || b,
      d = table[i + 2] || c;
    const span = c[0] - b[0],
      t = (y - b[0]) / span;
    const slope = (l, m, r, k) =>
      (m[k] - l[k]) * (r[k] - m[k]) <= 0 ? 0 : ((r[k] - l[k]) * span) / (r[0] - l[0]);
    return b.map((x, k) => {
      if (!k) return y * 0.001;
      const s = slope(a, b, c, k),
        e = slope(b, c, d, k);
      return (mix(x, c[k], t * t * (3 - 2 * t)) + t * (1 - t) * ((1 - t) * s - t * e)) * 0.001;
    });
  }

  function build(arm, side, suit, detail, start, edge, tailored) {
    const fine = detail && tailored;
    const ring = fine ? (arm ? 40 : 60) : detail ? (arm ? 32 : 40) : 20;
    const bend = fine ? 16 : detail ? 12 : 8;
    const lower = fine ? 26 : detail ? (arm ? 23 : 20) : arm ? 14 : 13;
    const upper = fine ? (arm ? 32 : 22) : detail ? (arm ? 27 : 16) : arm ? 15 : 11;
    const last = lower + bend + upper;
    const distal = arm ? forearm : shin,
      proximal = arm ? upperArm : thigh;
    const top = arm ? 393 : suit === 8 ? 203 : tailored ? 258 : 367;
    const covered = suit < (arm ? 7 : 8);
    const rows = [], pleats = new Float64Array(last + 1), binding = new Float64Array(last + 1);
    for (let j = 0; j <= last; j++) {
      if (j <= lower) rows.push(sample(distal, distal.at(-1)[0] * (1 - j / lower)));
      else if (j < lower + bend) rows.push(null);
      else {
        const f = (j - lower - bend) / upper;
        // More samples around the shoulder summit and garment binding.
        rows.push(sample(proximal, top * f * (1 + (arm ? 0.68 : 0.24) * (1 - f))));
      }
    }
    // Fit the anatomical sections before adding the shell. Keep some depth
    // at the triceps and calf even where the frontal silhouette narrows.
    if (tailored) {
      for (let j = 0; j < rows.length; j++) {
        const row = rows[j];
        if (!row) continue;
        const upper = j > lower;
        const d = row[0];
        if (arm) {
          const cap = upper ? smooth(0.19, 0.326, d) : 0;
          const wrist = upper ? 0 : smooth(0.18, 0.31, d);
          const belly = upper ? smooth(0.027, 0.142, d) : smooth(0.012, 0.075, d);
          const width = 0.86 - 0.052 * belly + 0.113 * cap + 0.083 * wrist;
          row[1] *= width;
          row[2] *= width + 0.039 * (1 - cap);
          row[3] *= width + (upper ? 0.075 : 0.051) * belly * (1 - cap);
          if (!upper) {
            // The broad forearm belly runs into a flatter section over
            // the two wrist bones. Set the extensor taper slightly higher
            // than the flexor so the two silhouettes do not run parallel.
            const taper = smooth(0.048, 0.223, d) * (1 - smooth(0.24, 0.304, d));
            const flat = smooth(0.025, 0.193, d) * (1 - smooth(0.234, 0.3, d));
            row[1] *= 1 - 0.056 * taper;
            row[2] *= 1 - 0.138 * flat;
            row[3] *= 1 - 0.107 * taper;
            row[4] -= 0.0016 * flat;
          }
        } else {
          const volume = upper ? smooth(0.015, 0.244, d) : smooth(0.048, 0.154, d);
          const ankle = upper ? 0 : smooth(0.28, 0.37, d);
          row[1] *= 0.835 + (upper ? 0.132 : 0.052) * volume + 0.088 * ankle;
          row[2] *= 0.89 + (upper ? 0.108 : 0.022) * volume + 0.064 * ankle;
          row[3] *= 0.876 + (upper ? 0.109 : 0.041) * volume + 0.057 * ankle;
          if (!upper) {
            // The shin narrows under the tibial plateau before widening
            // into the two heads of the calf. Leave the boot seal intact.
            const taper = smooth(0.018, 0.083, d) * (1 - smooth(0.083, 0.192, d));
            row[1] -= 0.0038 * taper;
            row[2] -= 0.0016 * taper;
            row[3] -= 0.0034 * taper;
          }
        }
        if (!covered) continue;
        const cuff = upper ? 1 : 1 - smooth(arm ? 0.254 : 0.314, arm ? 0.34 : 0.408, d);
        const outer = arm ? 0.0058 + 0.0034 * (upper ? smooth(0.205, 0.31, d) : 0) : 0.005;
        // A broad fold has enough samples even on the more widely spaced
        // shin rings. Its height depends on the inside of the posed bend.
        pleats[j] = 0.0011 * Math.cos(78 * (d - 0.071)) *
          smooth(0.014, 0.057, d) * (1 - smooth(0.084, 0.143, d));
        const bulk = outer * cuff * (upper && arm ? 1 - smooth(0.359, 0.399, d) : 1);
        for (let l = 1; l < 4; l++) row[l] += bulk;
      }
      // Ease the paired muscle bellies into the elbow and the calf
      // into the knee. Keep the sections at the hinges and cuffs fixed.
      for (let pass = 0; pass < (arm ? 3 : 5); pass++) {
        for (let k = 1; k < 6; k++) {
          let prev = rows[0][k];
          for (let j = 1; j < lower; j++) {
            const r = rows[j], value = r[k];
            const w = 0.31 * smooth(0.013, 0.046, r[0]) * (1 - smooth(0.165, 0.247, r[0]));
            r[k] += w * (prev + rows[j + 1][k] - 2 * value);
            prev = value;
          }
        }
      }
    }
    // Ease into the upper-thigh ring over a longer arc, meeting the
    // original binding with equal value and slope at 90% of the length.
    // These weights depend only on the cut, not the pose.
    if (!arm) {
      for (let j = lower + bend + 1; j <= last; j++) {
        const u = Math.min(1, rows[j][0] / (top * 0.001));
        const reach = tailored && u < 0.90
          ? 0.66 + Math.max(0, u - 0.42) ** 2 / 0.96 : u;
        binding[j] = smooth(0.66, 1, reach);
      }
    }
    // These longitudinal weights belong to the cut. They are identical
    // around a ring and stay fixed when the rider moves or changes lean.
    const weights = rows.map((r, j) => {
      if (j >= lower && j <= lower + bend) return null;
      const upper = j > lower;
      const limit = upper ? top * 0.001 : arm ? rig.forearm : rig.shin;
      const u = Math.min(1, r[0] / limit);
      return {
        warp: upper ? u : Math.min(1, u / 0.75),
        release: smooth(0.06, 0.73, u),
        twist: upper ? 0.26 : 0.48 - 0.7 * u,
        warmth: (arm ? 0.31 : 0.21) * (1 - smooth(0, 0.42, u)),
      };
    });
    const spokes = Array.from({ length: ring }, (_, i) => {
      const angle = (Math.PI * 2 * i) / ring;
      const spoke = { cos: Math.cos(angle), sin: Math.sin(angle) };
      if (!arm && tailored) {
        const d = suit === 8 ? 0.008 * side * spoke.sin - 0.009 * spoke.cos : 0;
        spoke.x = (suit === 8 ? 0.099 : covered ? 0.107 : 0.102) * spoke.sin;
        spoke.z = (suit === 8 ? 0.105 : covered ? 0.112 : 0.107) * spoke.cos + 0.003;
        spoke.y = top * 0.001 + d;
      } else if (!arm) {
        // Follow the actual diagonal cloth hem, including intermediate
        // samples on its straight edges at the higher resolution.
        const a = (i * 20) / ring,
          u = Math.floor(a) * 10,
          v = ((Math.floor(a) + 1) % 20) * 10;
        const coord = (k) => mix(edge[u + k], edge[v + k], a % 1);
        spoke.x = coord(0);
        spoke.y = coord(1);
        spoke.z = coord(2);
      }
      return spoke;
    });
    const band = suit === 7 ? 0.178 : suit === 8 ? 0.12 : 0;
    // Keep the armband, the elbow fold and the deltoid cap pinned.
    // The falloff is constant in the rig's local frame.
    const blend = new Float64Array(last + 1);
    const bendEnd = lower + bend + (arm ? 2 : 8);
    for (let j = lower - 2; j <= bendEnd; j++) {
      const step = j - lower - bend;
      // Distribute the turn into the quadriceps instead of leaving a
      // secondary ridge where the joint smoothing abruptly stops.
      if (!arm && step > 0) blend[j] = 0.46 * smooth(9, 2, step);
      else blend[j] = j < lower || step > 0 ? 0.27 : 0.46;
    }
    if (arm) {
      const anchor = band ? band + 0.046 : 0.092;
      for (let j = lower + bend + 4; j < last; j++) {
        const d = rows[j][0];
        blend[j] = 0.48 * smooth(anchor, anchor + 0.018, d) * smooth(0.39, 0.359, d);
      }
    }
    return {
      arm,
      side,
      tailored,
      covered,
      start,
      ring,
      last,
      lower,
      bend,
      rows,
      weights,
      pleats,
      binding,
      blend,
      bendEnd,
      spokes,
      band,
      top: top * 0.001,
      count: (last + 1) * ring + 2,
      arc: new Float64Array((bend + 1) * 2),
      across: new Float64Array(3),
      up: new Float64Array(3),
      inside: new Float64Array(3),
    };
  }

  function connect(f, offset, { start, ring, last }) {
    const base = start + (last + 1) * ring;
    const tri = (a, b, c) => {
      f[offset++] = a;
      f[offset++] = b;
      f[offset++] = c;
    };
    for (let i = 0; i < ring; i++) {
      const k = (i + 1) % ring;
      tri(base, start + k, start + i);
      for (let row = 0; row < last; row++) {
        const a = start + row * ring + i,
          b = start + row * ring + k;
        tri(a, b, a + ring);
        tri(b, b + ring, a + ring);
      }
      tri(base + 1, start + last * ring + i, start + last * ring + k);
    }
    return offset;
  }

  function unit(a) {
    const inv = 1 / Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
    a[0] *= inv;
    a[1] *= inv;
    a[2] *= inv;
  }
  function cross(out, a, b) {
    out[0] = a[1] * b[2] - a[2] * b[1];
    out[1] = a[2] * b[0] - a[0] * b[2];
    out[2] = a[0] * b[1] - a[1] * b[0];
    unit(out);
  }
  const axisDot = (m, i, v) => m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2];
  function color(v, k, heat, shade) {
    v[k + 6] = skin[0] * shade;
    v[k + 7] = (skin[1] - 0.041 * heat) * shade;
    v[k + 8] = (skin[2] - 0.028 * heat) * shade;
    v[k + 9] = 20;
  }

  // Local Y from each pose points from the grip or foot towards the
  // torso. Their bisector runs through the joint. Local Z on each bone
  // stays aligned to its garment, independent of the plane of flexion.
  function solveBend(chain, lo, hi) {
    const { bend, arc, up, inside, across } = chain;
    const a = 1 / Math.sqrt(lo[4] * lo[4] + lo[5] * lo[5] + lo[6] * lo[6]);
    const b = 1 / Math.sqrt(hi[4] * hi[4] + hi[5] * hi[5] + hi[6] * hi[6]);
    for (let k = 0; k < 3; k++) {
      up[k] = hi[k + 4] * b + lo[k + 4] * a;
      inside[k] = hi[k + 4] * b - lo[k + 4] * a;
    }
    const sin = Math.sqrt(inside[0] ** 2 + inside[1] ** 2 + inside[2] ** 2) * 0.5;
    const cos = Math.sqrt(up[0] ** 2 + up[1] ** 2 + up[2] ** 2) * 0.5;
    unit(up);
    if (sin < 1e-5) {
      for (let k = 0; k < 3; k++) inside[k] = -hi[k + 8];
    }
    cross(across, inside, up);
    cross(inside, up, across);
    const half = Math.atan2(sin, cos);
    for (let i = 0; i <= bend; i++) {
      const t = (2 * i) / bend - 1;
      arc[2 * i] = sin > 1e-5 ? Math.sin(t * half) / sin : t;
      arc[2 * i + 1] = sin > 1e-5 ? (cos - Math.cos(t * half)) / sin : 0;
    }
    chain.sin = sin;
    chain.cos = cos;
    chain.lowerScale = a;
    chain.upperScale = b;
  }

  // Arc coordinates are shared by all meridians. A smooth positive part
  // of the flexor depth sets the cutback along each bone. The inside of a
  // flexed elbow compresses to a small fold, while its outer surface rolls
  // around the olecranon. The same construction rounds the patella.
  function deform(v, chain, lo, hi) {
    solveBend(chain, lo, hi);
    const { arm, side, start, ring, last, lower, bend, rows, spokes, top, band } = chain;
    const { arc, across, up, inside, sin, cos, lowerScale: a, upperScale: b } = chain;
    const hinge = rows[lower],
      y0 = hi[13];
    const phaseX = axisDot(hi, 8, across);
    const phaseY = cos * axisDot(hi, 8, inside) - sin * axisDot(hi, 8, up);
    const hemX = axisDot(hi, 0, up), hemY = axisDot(hi, 4, up), hemZ = axisDot(hi, 8, up);
    const distalX = axisDot(lo, 8, across);
    const distalY = cos * axisDot(lo, 8, inside) + sin * axisDot(lo, 8, up);
    const end = lower + bend;
    const scale = arm ? rig.forearm : rig.shin;
    const edge = (start + (last + 1) * ring) * 10;
    for (let i = 0; i < ring; i++) {
      const spoke = spokes[i];
      const n = arm ? spoke.cos : spoke.cos * phaseX - spoke.sin * phaseY;
      const m = arm ? spoke.sin : spoke.sin * phaseX + spoke.cos * phaseY;
      const lateral = arm ? -n * side : n * side;
      const width = n * hinge[1];
      const topZ = (n * phaseX + m * phaseY) ** 2;
      const bottomZ = (n * distalX + m * distalY) ** 2;
      const hemGap = arm ? 1 : spoke.x * hemX + spoke.y * hemY + spoke.z * hemZ;
      const depthAtRest = m * (m > 0 ? hinge[3] : hinge[2]);
      const free =
        0.004 +
        (0.5 * (depthAtRest + Math.sqrt(depthAtRest ** 2 + (arm ? 0.0012 : 0.0024))) * sin) / cos;
      // When the muscle bellies press together, compress their inner
      // profiles progressively instead of cutting past the next binding.
      const onset = arm ? 0.134 : 0.106;
      const slack = arm ? 0.06 : 0.039;
      const cut = free <= onset ? free : onset + (slack * (free - onset)) / (slack + free - onset);
      const compression = cut / free;
      const z = depthAtRest * compression;
      const extent = cut * cos - z * sin;
      const depth = cut * sin + z * cos;
      const extensor = Math.max(0, -m),
        flexor = Math.max(0, m);
      const cap = extensor ** 4,
        fold = flexor ** 3;
      // Round the lateral margins of the patella into shallow recesses
      // on either side of the tendon. All terms follow the bend plane.
      const knee = !arm && chain.tailored;
      const patella = knee ? cap * extensor * (1 - 3.8 * lateral * lateral) : 0;
      const hollow = knee ? cap * lateral * lateral : 0;
      // The profile along each spoke depends on the bend plane. Evaluate
      // its powers once, then use the same factors on all rows of the leg.
      const tipWeight = arm ? 0 : extensor ** 6;
      const medial = arm ? 0 : Math.max(0, -0.8 * lateral - 0.6 * m);
      const calf = arm ? 0 : (1 - lateral * 0.29) * (1 - 0.77 * flexor ** 8);
      const calfDepth = arm ? 0 : 1.24 * calf * flexor - 0.89 * extensor ** 8;
      const thighDepth = -1.32 * medial * medial - 0.42 * cap;
      // The bony tip keeps its prominence as the joint closes. Restore
      // the part of its silhouette lost to the curved cutback.
      const tip = (extensor * extensor * cut * sin) / (1 + cos) + cap * (arm ? 0.003 : 0.005) * sin;
      for (let j = 0; j <= bend; j++) {
        const t = (2 * j) / bend - 1;
        const k = (start + (j + lower) * ring + i) * 10;
        const crease = fold * (1 - smooth(0, 0.36, Math.abs(t))) * sin;
        const along = extent * arc[2 * j];
        const rise = (1 - t * t) ** 2;
        // A flatter kneecap rides a little above the centre of rotation.
        // The elbow has a smaller, distinctly off-centre bony prominence.
        const prominence = arm ? cap * (0.0017 - 0.0025 * t) :
          tipWeight * ((knee ? 0.0022 : 0.0027) + 0.0048 * t) - 0.0022 * lateral * lateral * extensor +
          0.0033 * patella - 0.0098 * hollow;
        const q = depth + extent * arc[2 * j + 1] - rise * (tip + prominence * sin)
          - Math.min(0.00165, 0.09 * extent) * crease;
        const breadth = arm ? 0.034 : knee ? 0.052 + 0.065 * t : 0.057;
        const x = width * (1 + (breadth - 0.018 * lateral) * rise * sin);
        v[k] = hi[12] + across[0] * x + inside[0] * q + up[0] * along;
        v[k + 1] = y0 + across[1] * x + inside[1] * q + up[1] * along;
        v[k + 2] = hi[14] + across[2] * x + inside[2] * q + up[2] * along;
        color(v, k, (0.44 + 0.29 * cap + 0.30 * patella * sin) * rise,
          0.999 - (0.074 * fold + 0.235 * hollow) * rise * sin - 0.082 * crease);
      }

      // Each half uses its posed bone as a local frame. A monotone spacing
      // adjustment carries the compressed inner ring into the straight limb
      // without changing the wrist, boot, shoulder or trouser edge.
      for (let j = 0; j <= last; j++) {
        if (j === lower) {
          j = end;
          continue;
        }
        const r = rows[j],
          upper = j > end;
        const axis = upper ? hi : lo;
        const direction = upper ? 1 : -1;
        const limit = upper ? top : scale;
        const { warp, release, twist, warmth } = chain.weights[j];
        const t = 1 - warp;
        const d = upper ? b : a;
        const along =
          direction *
          (r[0] / d + (cut * t * t) / (1 - (warp * cut * d) / (upper ? limit : 0.75 * limit)));
        const shape = r[5];
        let x = n * r[1],
          q = m * (m > 0 ? r[3] : r[2]);
        if (arm) {
          // Biceps and triceps separate above the elbow. The radial
          // forearm ridge spirals towards the thumb at the gauntlet.
          const ridge = Math.max(0, 0.82 * lateral + 0.58 * m - twist);
          x += shape * n * (0.75 * lateral - 0.29 * m);
          q += shape * (ridge * ridge + (0.68 + 0.49 * sin) * fold - 0.68 * cap);
        } else {
          // Asymmetric calf heads, a narrow tibial ridge and the medial
          // teardrop of the quadriceps tapering into the knee.
          x += shape * n * (upper ? 0.85 * medial : 0.44 - 0.61 * lateral);
          q += shape * (upper ? thighDepth : calfDepth);
        }
        if (chain.pleats[j]) {
          const ridge = chain.pleats[j] * (0.18 + sin * (0.24 + 0.89 * fold));
          x += n * ridge;
          q += m * ridge;
        }
        q *= mix(compression, 1, release);
        let offset = r[4];
        // Fit to the *posed* strap height. Account for the arm rotating
        // inside a slightly elliptical wristband or boot seal, leaving
        // clearance for their polygonal inner faces.
        const y = upper ? along * d : scale + along * d;
        let contact = 0,
          radius = 0,
          shift = 0;
        if (upper && arm && band) {
          const progress = Math.min(1, Math.max(0, (y - band) / 0.044));
          // The two muscle bellies come together on a deeply folded arm.
          // Suppress the bulge under the band only on that contact patch.
          const support = smooth(0.008, 0.04, along * cos - q * sin);
          contact =
            smooth(band - 0.054, band, y) * (1 - smooth(band + 0.044, band + 0.081, y)) * support;
          radius = (chain.tailored ? 0.0558 : 0.0694) + 0.00194 * progress +
            0.00097 * topZ * (1 - 2 * progress);
          shift = -0.006 + 0.001 * progress;
        } else if (!upper && arm && side === 1 && !chain.covered) {
          contact = smooth(0.061, 0.092, y) * (1 - smooth(0.123, 0.167, y));
          const progress = Math.min(1, Math.max(0, (y - 0.092) / 0.031));
          radius = (chain.tailored ? 0.0351 : 0.0459) + 0.00295 * progress +
            (0.00196 - 0.00098 * progress) * bottomZ;
        } else if (!upper && !arm) {
          contact = smooth(0.017, 0.051, y) * (1 - smooth(0.081, 0.159, y));
          radius = 0.0524 + 0.0071 * bottomZ;
          shift = -0.004;
        }
        x = mix(x, n * radius, contact);
        q = mix(q, m * radius, contact);
        offset = mix(offset, shift, contact);
        const binding = chain.binding[j];
        const k = (start + j * ring + i) * 10;
        for (let l = 0; l < 3; l++) {
          const value =
            hi[12 + l] +
            across[l] * x +
            axis[8 + l] * offset +
            axis[4 + l] * d * along +
            q * (cos * inside[l] - direction * sin * up[l]);
          if (binding > 0) {
            const target =
              hi[12 + l] + hi[l] * spoke.x + hi[4 + l] * (spoke.y + r[0] - top) + hi[l + 8] * spoke.z;
            v[k + l] = mix(value, target, binding);
          } else v[k + l] = value;
        }
        // A heavily flexed muscle can reach the crease before the rest
        // of its ring. Ease only that contact area away from the opposite
        // half, preserving distance along the bone and the sewn edge.
        if (sin > 0.76 && (arm || j < last)) {
          const gap =
            direction *
            ((v[k] - hi[12]) * up[0] + (v[k + 1] - y0) * up[1] + (v[k + 2] - hi[14]) * up[2]);
          const overlap = Math.min(0.01, 0.9 * extent) - gap;
          if (overlap > 0) {
            const room = mix(1, smooth(0, 0.014, hemGap), binding);
            const push = (room * overlap * overlap) / (overlap + Math.min(0.008, 0.72 * extent));
            for (let l = 0; l < 3; l++)
              v[k + l] += push * (direction * up[l] - (inside[l] * cos) / sin);
          }
        }
        // Contact with the cuff or thigh binding attenuates the broad
        // skylight. Keep a little warmth on either side of the joint.
        const edgeShade = chain.bareSeam || chain.covered ? 0 : 0.085 * binding;
        color(v, k, warmth, 0.999 - edgeShade - 0.116 * contact);
      }
    }
    for (let l = 0; l < 3; l++) {
      v[edge + l] = lo[12 + l] + lo[4 + l] * (arm ? -0.017 : -0.004);
      v[edge + 10 + l] =
        hi[12 + l] + hi[4 + l] * (arm ? 0.395 : top + 0.057) + hi[l + 8] * (arm ? -0.034 : 0.001);
      v[edge + 3 + l] = -lo[4 + l] * a;
      v[edge + 13 + l] = hi[4 + l] * b;
    }
    color(v, edge, 0, 0.99);
    color(v, edge + 10, 0, 0.99);
  }

  // The inside and outside of a bent limb have very different arc lengths.
  // Fair the join in proportion to chord length. This leaves a straight
  // meridian unchanged even if the two adjacent edges differ by 10x.
  function fairProfile(v, { start, lower, bend, ring, last, blend, bendEnd }, upper = false) {
    const stride = 10 * ring;
    const first = upper ? lower + bend + 4 : lower - 2;
    const end = upper ? last - 2 : bendEnd;
    for (let i = 0; i < ring; i++) {
      let k = 10 * (start + first * ring + i);
      let x = v[k - stride],
        y = v[k - stride + 1],
        z = v[k - stride + 2];
      let a = Math.sqrt((v[k] - x) ** 2 + (v[k + 1] - y) ** 2 + (v[k + 2] - z) ** 2);
      for (let j = first; j <= end; j++, k += stride) {
        const dx = v[k + stride] - v[k],
          dy = v[k + stride + 1] - v[k + 1],
          dz = v[k + stride + 2] - v[k + 2];
        const b = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const q = blend[j] / Math.max(1e-10, a + b);
        const cx = v[k],
          cy = v[k + 1],
          cz = v[k + 2];
        v[k] += q * (a * dx - b * (cx - x));
        v[k + 1] += q * (a * dy - b * (cy - y));
        v[k + 2] += q * (a * dz - b * (cz - z));
        x = cx;
        y = cy;
        z = cz;
        a = b;
      }
    }
  }

  // During a fall the knees can cross under the pelvis. Compress soft
  // tissue towards the midplane with a positive slope even at full contact.
  // Fade out before the knee so that neither joint has to move.
  function innerThigh(v, { start, lower, bend, last, ring, side }, body) {
    const root = lower + bend, span = last - root;
    for (let j = root + 1; j <= last; j++) {
      const falloff = side * smooth(0, 0.84, (j - root) / span);
      for (let i = 0; i < ring; i++) {
        const k = (start + j * ring + i) * 10;
        const distance = side * (body[0] * (v[k] - body[12]) +
          body[1] * (v[k + 1] - body[13]) + body[2] * (v[k + 2] - body[14]));
        if (distance >= 0.068) continue;
        const overlap = 0.068 - distance;
        const amount = falloff * overlap * overlap / (0.062 + overlap);
        for (let l = 0; l < 3; l++) v[k + l] += body[l] * amount;
      }
    }
  }

  // Centred surface derivatives yield a smooth unit normal across the
  // shared rings. No diagonal of a tessellated quad gets extra weight.
  function normals(v, { start, ring, last, arm }) {
    const step = ring * 10,
      edge = (start + (last + 1) * ring) * 10;
    for (let j = 0; j <= last; j++) {
      for (let i = 0; i < ring; i++) {
        const k = (start + j * ring + i) * 10;
        const l = i ? k - 10 : k + step - 10,
          r = i + 1 < ring ? k + 10 : k - step + 10;
        const a = j ? k - step : edge,
          b = j < last ? k + step : arm ? edge + 10 : k;
        const x = v[r] - v[l],
          y = v[r + 1] - v[l + 1],
          z = v[r + 2] - v[l + 2];
        const u = v[b] - v[a],
          w = v[b + 1] - v[a + 1],
          h = v[b + 2] - v[a + 2];
        const nx = y * h - z * w,
          ny = z * u - x * h,
          nz = x * w - y * u;
        const d = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        v[k + 3] = nx * d;
        v[k + 4] = ny * d;
        v[k + 5] = nz * d;
      }
    }
  }

  class SkinRig {
    constructor(parts, suit, detail, tailored = false) {
      this.chains = [];
      let count = 0,
        size = 0;
      const end = tailored ? 12 : suit === 7 ? 8 : suit === 8 || suit === 9 ? 12 : 4;
      for (let slot = 4; slot < end; slot += 2) {
        const arm = slot < 8,
          side = slot % 4 === 0 ? 1 : -1;
        const upper = parts[slot],
          lower = parts[slot + 1];
        if (!tailored || (arm && suit >= 7)) {
          removeSkinFaces(upper);
          removeSkinFaces(lower);
        }
        const chain = build(arm, side, suit, detail, count, upper.vertices, tailored);
        count += chain.count;
        size += 6 * (chain.count - 2);
        this.chains.push(chain);
      }
      const indices = new Uint32Array(size);
      let offset = 0;
      for (const chain of this.chains) offset = connect(indices, offset, chain);
      this.mesh = { vertices: new Float32Array(count * 10), indices };
    }
    // Two short passes spread a sudden bend across neighbouring rings
    // without moving the strap. Exposed arms need this after the deltoid
    // has met the torso, with the shared lighting normals left intact.
    fairArm(chain) {
      for (let pass = 0; pass < 2; pass++) fairProfile(this.mesh.vertices, chain, true);
    }
    update(poses, fitShoulder) {
      for (let i = 0; i < this.chains.length; i++) {
        const chain = this.chains[i];
        deform(this.mesh.vertices, chain, poses[5 + i * 2], poses[4 + i * 2]);
        if (chain.tailored) {
          // A second pass across the bend carries the tangent over both
          // sides of the short inner fold before its normals are built.
          fairProfile(this.mesh.vertices, chain);
          fairProfile(this.mesh.vertices, chain);
        }
        if (chain.tailored && !chain.arm && poses.offSeat)
          innerThigh(this.mesh.vertices, chain, poses[2]);
        if (chain.arm && fitShoulder) {
          fitShoulder(this.mesh.vertices, chain, poses[2]);
          if (chain.covered) this.fairArm(chain);
        }
        normals(this.mesh.vertices, chain);
      }
      return this.mesh;
    }
  }
  race.SkinRig = SkinRig;
})();
