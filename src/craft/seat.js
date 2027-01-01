(() => {
  "use strict";
  const tools = globalThis.SeaRace.craftTools;

  // The two trouser panels meet along the same central seam. Five cross
  // sections from the hip joint to the waist, in millimetres. Each row
  // follows a meridian from a posed thigh to the waistband or centre seam.
  // The lower seat is broad across the pad and rounds into the hamstrings.
  // prettier-ignore
  const sections=[
   [[111,18,139],[87,33,127],[78,48,121],[73,64,115],[69,82,108]],
   [[151,31,118],[127,42,103],[114,52,98],[107,66,95],[102,82,92]],
   [[194,42,92],[168,47,82],[149,55,78],[136,67,75],[125,82,72]],
   [[221,42,55],[199,51,49],[179,61,48],[159,72,46],[145,82,46]],
   [[236,35,16],[215,47,13],[193,58,13],[172,71,14],[156,82,15]],
   [[244,19,-22],[222,36,-29],[200,53,-25],[178,69,-20],[157,82,-16]],
   [[246,0,-56],[223,19,-72],[199,43,-66],[175,65,-56],[148,82,-46]],
   [[240,-23,-83],[215,-4,-112],[190,29,-108],[162,58,-88],[133,82,-74]],
   [[230,-53,-97],[199,-27,-145],[166,13,-149],[137,51,-119],[109,82,-98]],
   [[214,-82,-103],[174,-54,-171],[135,-6,-180],[109,45,-150],[79,82,-115]],
   [[193,-105,-95],[146,-82,-181],[102,-26,-198],[72,39,-171],[42,82,-125]],
   [[169,-127,-79],[116,-106,-170],[74,-54,-192],[41,19,-181],[0,82,-128]],
   [[141,-141,-51],[86,-127,-144],[47,-90,-180],[23,-39,-180],[0,6,-168]],
   [[106,-144,-14],[61,-136,-95],[37,-116,-150],[16,-99,-161],[0,-78,-159]],
   [[80,-135,24],[41,-135,-21],[26,-133,-57],[13,-132,-91],[0,-128,-113]],
   [[69,-117,60],[41,-115,33],[24,-121,17],[12,-128,-2],[0,-132,-17]],
   [[65,-89,94],[41,-84,75],[25,-84,63],[12,-90,57],[0,-97,53]],
   [[65,-59,116],[37,-47,112],[21,-38,111],[10,-32,114],[0,-20,118]],
   [[75,-24,133],[39,-5,127],[20,19,126],[9,54,125],[0,82,123]],
   [[88,2,142],[62,21,130],[47,40,126],[39,61,124],[34,82,120]]
 ];

  const smooth = (x) => x * x * (3 - 2 * x);

  // Fraction of the soft light blocked by the cushion. Work in the same
  // frame as the posed legs and use the cross sections that built this hull.
  // Rounding the corner between the side and top keeps the falloff continuous.
  class SaddleContact {
    constructor(vehicle) {
      // The cushion changes only when the hull changes. Keep the exact
      // deltas of adjacent cross sections for every contact in a pose.
      const pad = tools.saddleProfile(vehicle).slice(1, 9);
      this.spans = pad.slice(1).map((b, i) => {
        const a = pad[i];
        return {
          from: a[0], to: b[0], length: b[0] - a[0],
          width: a[1], dw: b[1] - a[1], height: a[3], dh: b[3] - a[3],
        };
      });
    }

    shade(v, k) {
      const x = v[k], y = v[k + 1], z = v[k + 2], r = Math.abs(x);
      if (r > 0.364 || y > 0.967 || y < 0.378 || z < -1.235 || z > 0.273) return 0;
      const spans = this.spans;
      let i = 0;
      while (i + 1 < spans.length && z > spans[i].to) i++;
      const span = spans[i];
      const t = (z - span.from) / span.length;
      const w = span.width + t * span.dw;
      const top = span.height + t * span.dh;
      const lateral = Math.max(0, r - w + 0.047);
      const vertical = Math.max(0, y - top - 0.006 + 0.047);
      const radius = Math.sqrt(lateral * lateral + vertical * vertical);
      const gap = Math.max(0, radius - 0.047);
      if (gap >= 0.133) return 0;
      const facing = -((x < 0 ? -lateral : lateral) * v[k + 3] + vertical * v[k + 4]);
      const exposure = Math.max(0, Math.min(1, 0.58 + 0.54 * facing / (radius + 0.002)));
      const end = Math.min(1, (0.273 - z) / 0.164, (z + 1.235) / 0.21, (y - 0.378) / 0.171);
      const falloff = (1 - smooth(gap / 0.133)) / (1 + 370 * gap * gap);
      return exposure * falloff * smooth(end);
    }

    leg(v, chain) {
      // The rig regenerates these colours on every update. Apply the same
      // light before duplicating a vertex at a material boundary.
      const end = (chain.start + (chain.last + 1) * chain.ring) * 10;
      for (let k = chain.start * 10; k < end; k += 10) {
        const shade = this.shade(v, k);
        if (!shade) continue;
        const multiplier = 1 - (chain.covered ? 0.39 : 0.157) * shade;
        v[k + 6] *= multiplier;
        v[k + 7] *= multiplier;
        v[k + 8] *= multiplier;
      }
    }
  }
  tools.SaddleContact = SaddleContact;
  // Interpolate the cross sections around the leg. The longitudinal
  // section uses a different, curvature-continuous cubic below.
  function basis(t) {
    const u = t * t,
      v = u * t;
    return [
      -0.5 * t + u - 0.5 * v,
      1 - 2.5 * u + 1.5 * v,
      0.5 * t + 2 * u - 1.5 * v,
      0.5 * v - 0.5 * u,
    ];
  }
  function sample(i, j, k) {
    const n = Math.floor(i),
      weights = basis(i - n);
    let p = 0;
    for (let l = 0; l < 4; l++) p += weights[l] * sections[(n + l + 19) % 20][j][k];
    if (j === 4 && k === 0 && i >= 11 && i <= 18) return 0;
    return p * 0.001;
  }

  // Uniform cubic B-spline. Extrapolate both endpoints so that the surface
  // meets the exact thigh and waist rings. Correct the first span's tangent
  // from the moving leg, fading to zero with two continuous derivatives.
  function station(t) {
    const step = Math.min(5, Math.floor(t)), u = t - step;
    const ids = [Math.max(0, step - 1), step, step + 1, Math.min(6, step + 2)];
    const a = (1 - u) ** 3 / 6, d = u ** 3 / 6;
    const weights = [a, (4 - 6*u*u + 3*u*u*u)/6, (1 + 3*u + 3*u*u - 3*u*u*u)/6, d];
    if (!step) {
      weights[0] = 0;
      weights[1] += 2*a;
      weights[2] -= a;
    } else if (step === 5) {
      weights[3] = 0;
      weights[2] += 2*d;
      weights[1] -= d;
    }
    return { ids, weights, tangent: t < 2 ? t * (1 - t/2) ** 3 : 0 };
  }

  class Seat {
    constructor(chain, suit, detail, layout, body, leg, short = false) {
      this.chain = chain;
      const { side, ring } = chain;
      this.width = ring + 1;
      this.start = layout.count;
      this.rows = detail ? 36 : 18;
      this.hem = short ? (this.rows * 4) / 9 : suit === 9 ? this.rows / 3 : 0;
      // Some cuts continue the exposed thigh across the rig boundary.
      // Only the actual fabric edge casts a shadow.
      chain.bareSeam = this.hem > 0;
      const skinTone = (t) => {
        const shade = 0.999 - 0.085 * t ** 4;
        layout.vertex(0.88 * shade, 0.606 * shade, 0.465 * shade, 20);
      };
      this.control = new Float32Array(ring * 7 * 3);
      this.rest = new Float32Array(this.control.length);
      this.bind = new Float32Array(ring * 3);
      this.tangent = new Float32Array(ring * 3);
      this.offset = new Float64Array(3);
      this.extension = new Float32Array(ring);
      this.cut = suit;
      this.weightsOnLeg = [0, 0.919, 0.579, 0.289, 0.112, 0.025, 0];
      this.joins = [];
      this.weights = [];
      const { width, start, rows, hem } = this;
      for (let i = 0; i < ring; i++) {
        const u = ((i / ring) * 20 + 15) % 20;
        const a = u * Math.PI * 0.1;
        // The inner thigh has less room for folds than the outer hip.
        this.extension[i] = 0.055 + 0.925 * smooth(Math.max(0, -Math.sin(a)));
        const b = i * 21;
        const rest = this.rest;
        // The short cut joins its own cuff. The long cut follows the
        // wider thigh right through the rest of the leg.
        rest[b + 3] = side * Math.sin(a) * (suit === 9 ? 0.105 : 0.110);
        rest[b + 4] = suit === 8 ? 0.27 : 0.31;
        rest[b + 5] = 0.003 + Math.cos(a) * (suit === 9 ? 0.11 : 0.115);
        // Express the upper-thigh ring in the pelvis' bind frame. Its
        // change under steering will taper through the successive rings.
        const neutral = [0, 1, 2].map(
          (n) =>
            leg[12 + n] +
            leg[n] * rest[b + 3] +
            leg[n + 4] * rest[b + 4] +
            leg[n + 8] * rest[b + 5] -
            body[12 + n],
        );
        for (let l = 0; l < 3; l++)
          this.bind[i * 3 + l] = neutral.reduce((s, n, j) => s + body[4 * l + j] * n, 0);
        for (let j = 0; j < 5; j++) {
          const d = b + 6 + 3 * j;
          rest[d] = side * sample(u, j, 0);
          rest[d + 1] = sample(u, j, 1);
          rest[d + 2] = sample(u, j, 2);
          // Slightly higher waist on the board shorts.
          if (suit === 8 && j > 1)
            rest[d + 1] +=
              ((0.024 * (j - 1)) / 3) * smooth(Math.min(1, Math.max(0, (rest[d + 1] + 0.015) / 0.08)));
        }
      }
      for (let j = 0; j <= rows; j++) {
        this.weights.push(station((6 * j) / rows));
        for (let i = 0; i <= ring; i++) {
          const u = ((i / ring) * 20 + 15) % 20;
          const seam = u >= 11 && u <= 18;
          if (j === rows && seam) this.joins.push(start + j * width + i);
          const t = (j - hem) / (rows - hem);
          if (j < hem) skinTone(j / hem);
          else
            layout.vertex(
              (656 + (864 * i) / ring) / 1536,
              (554 - 525 * t) / 1536,
              seam ? 1 - 0.12 * t * t : 1,
              22,
            );
        }
      }
      const edge = layout.count;
      if (hem) for (let i = 0; i <= ring; i++) skinTone(1);
      // Preserve the unshadowed textile intensity or skin pigment.
      // Reusing a dimmed value here would darken the rider on every rewind.
      this.pigment = new Float32Array(layout.count - start);
      for (let i = start; i < layout.count; i++) {
        const k = 10 * i;
        this.pigment[i - start] = layout.data[k + (layout.data[k + 9] === 22 ? 8 : 6)];
      }
      for (let j = 0; j < rows; j++) {
        const b = start + j * width,
          c = j + 1 === hem ? edge : b + width;
        for (let i = 0; i < ring; i++) layout.quad(b + i, b + i + 1, c + i, c + i + 1, side);
      }
      this.duplicate = edge;
    }

    light(v, contact) {
      const { start, width, hem, pigment } = this;
      for (let i = 0; i < pigment.length; i++) {
        const k = (start + i) * 10;
        if (i < width && (hem || this.chain.covered)) continue;
        const occlusion = contact ? contact.shade(v, k) : 0;
        if (v[k + 9] === 22) {
          v[k + 8] = pigment[i] * (1 - 0.39 * occlusion);
        } else {
          const r = pigment[i] * (1 - 0.157 * occlusion);
          v[k + 6] = r;
          v[k + 7] = r * (0.606 / 0.88);
          v[k + 8] = r * (0.465 / 0.88);
        }
      }
    }

    update(v, skin, body, leg, seated = true) {
      const { chain, control, rest, width, rows, start, weights, hem, tangent, offset } = this;
      const { ring, side } = chain;
      // Measure how far the femur swings back and in relative to the
      // rider, independent of the rotation of the craft or a loose body.
      const swing = leg[4] * body[8] + leg[5] * body[9] + leg[6] * body[10];
      const inward = side * (leg[4] * body[0] + leg[5] * body[1] + leg[6] * body[2]);
      const reach = smooth(Math.min(1, Math.max(0, (swing + 0.46) / 0.42)));
      const cross = smooth(Math.min(1, Math.max(0, (inward + 0.24) / 0.27)));
      // The leg edge and the waist are pinned. Intermediate rings blend
      // motion into the pelvis rather than revolving the hips with a knee.
      for (let i = 0; i < ring; i++) {
        const k = i * 21;
        const q = 10 * (chain.start + chain.last * ring + ((ring + side * (i - ring / 4)) % ring));
        control[k] = skin[q];
        control[k + 1] = skin[q + 1];
        control[k + 2] = skin[q + 2];
        const bb = i * 3;
        const prev = q - 10 * ring;
        let before = 0, after = 0, travel = 0;
        for (let l = 0; l < 3; l++) {
          const neutral = body[12 + l] + body[l] * this.bind[bb] +
            body[4 + l] * this.bind[bb + 1] + body[8 + l] * this.bind[bb + 2];
          const moving = leg[12 + l] + leg[l] * rest[k + 3] +
            leg[4 + l] * rest[k + 4] + leg[8 + l] * rest[k + 5];
          const delta = moving - neutral;
          offset[l] = delta;
          control[k + 3 + l] = neutral + delta * this.weightsOnLeg[1];
          travel += delta * delta;
          before += (skin[q + l] - skin[prev + l]) ** 2;
        }
        // A raised thigh can move farther than the available cloth above
        // it. Limit travel towards the belt smoothly, in all three axes.
        const give = 1 / Math.sqrt(1 + travel / (0.069 * 0.069));
        for (let j = 2; j <= 6; j++) {
          const d = k + 3 * j, weight = give * this.weightsOnLeg[j];
          for (let l = 0; l < 3; l++) {
            control[d + l] = body[12 + l] + body[l] * rest[d] +
              body[4 + l] * rest[d + 1] + body[8 + l] * rest[d + 2] + offset[l] * weight;
          }
        }
        // When the feet trail behind the craft, spread the bend along
        // the five free control points instead of folding at the thigh.
        if (reach) {
          const relax = 0.36 * reach * (1 - 0.75 * cross * (1 - this.extension[i]));
          for (let pass = 0; pass < 4; pass++)
            for (let d = k + 3; d < k + 18; d++)
              control[d] += relax * (control[d - 3] + control[d + 3] - 2 * control[d]);
        }
        // As the knees come together, take up the slack towards the
        // direct path to the seam. Keep both pinned rings untouched.
        if (cross) {
          const tension = cross * this.extension[i];
          for (let j = 1; j <= 5; j++) {
            const d = k + 3 * j;
            for (let l = 0; l < 3; l++) {
              const along = control[k + l] + (control[k + 18 + l] - control[k + l]) * (j / 6);
              control[d + l] += tension * (along - control[d + l]);
            }
          }
        }
        for (let l = 0; l < 3; l++)
          after += (control[k + 3 + l] - skin[q + l]) ** 2;
        const scale = Math.sqrt(after / Math.max(before, 1e-12));
        for (let l = 0; l < 3; l++)
          tangent[bb + l] = (skin[q + l] - skin[prev + l]) * scale -
            (control[k + 3 + l] - skin[q + l]);
      }
      for (let j = 0; j <= rows; j++) {
        const { ids, weights: w, tangent: blend } = weights[j];
        const off = (start + width * j) * 10;
        const a = ids[0] * 3, b = ids[1] * 3, c = ids[2] * 3, d = ids[3] * 3;
        const liftWeight = smooth(Math.min(1, j / (rows * 0.34)));
        for (let i = 0; i < ring; i++) {
          const k = off + i * 10;
          for (let l = 0; l < 3; l++) {
            const p = i * 21 + l;
            v[k + l] = control[p + a] * w[0] + control[p + b] * w[1] +
              control[p + c] * w[2] + control[p + d] * w[3] + tangent[3 * i + l] * blend;
          }
          if (seated && j > 0) {
            // The underside compresses on the shaped pad at low speed.
            const x = Math.abs(v[k]),
              z = v[k + 2];
            const pad = 0.685 + Math.max(0, -z - 0.31) * 0.126 - 1.1 * x * x;
            const dy = pad - v[k + 1];
            if (dy > -0.01 && x < 0.232) {
              const taper = 1 - smooth(Math.min(1, Math.max(0, (x - 0.118) / 0.114)));
              // Keep a finite thickness under high compression. Clamping
              // an entire strip flat against the pad can turn it inside out.
              const depth = dy > 0.01 ? dy : 25 * (dy + 0.01) ** 2;
              const lift = taper * depth / (1 + depth / 0.071) * liftWeight;
              v[k + 1] += lift;
              v[k + 2] -= lift * 0.24;
            }
          }
        }
        v[off + ring * 10] = v[off];
        v[off + ring * 10 + 1] = v[off + 1];
        v[off + ring * 10 + 2] = v[off + 2];
      }

      // Central differences give equal shading on the sewn edges. Use the
      // real normal of the lower thigh at the join and duplicate only UVs.
      for (let j = 0; j <= rows; j++) {
        const off = (start + j * width) * 10;
        for (let i = 0; i <= ring; i++) {
          const k = off + i * 10;
          if (j === 0) {
            const q = 10 * (chain.start + chain.last * ring + ((ring + side * (i - ring / 4)) % ring));
            v[k + 3] = skin[q + 3];
            v[k + 4] = skin[q + 4];
            v[k + 5] = skin[q + 5];
            if (hem) for (let l = 6; l < 9; l++) v[k + l] = skin[q + l];
            else if (chain.covered) v[k + 8] = skin[q + 6] / 0.88;
            continue;
          }
          const left = off + 10 * ((i + ring - 1) % ring),
            right = off + 10 * ((i + 1) % ring);
          const prev = k - 10 * width,
            next = j < rows ? k + 10 * width : k;
          const x = v[right] - v[left],
            y = v[right + 1] - v[left + 1],
            z = v[right + 2] - v[left + 2];
          const a = v[next] - v[prev],
            b = v[next + 1] - v[prev + 1],
            c = v[next + 2] - v[prev + 2];
          const nx = y * c - z * b,
            ny = z * a - x * c,
            nz = x * b - y * a;
          const inv = side / Math.sqrt(nx * nx + ny * ny + nz * nz);
          v[k + 3] = nx * inv;
          v[k + 4] = ny * inv;
          v[k + 5] = nz * inv;
          if (j === hem) {
            const h = 10 * (this.duplicate + i);
            for (let l = 0; l < 6; l++) v[h + l] = v[k + l];
          }
        }
      }
    }
  }
  tools.Seat = Seat;
})();
