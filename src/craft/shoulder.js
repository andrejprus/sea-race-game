(() => {
  "use strict";
  const tools = SeaRace.craftTools;
  const rings = [...tools.contour.rings, ...tools.contour.neckRows];
  const blend = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => {
    const t = Math.max(0, Math.min(x, 1));
    return t * t * (3 - 2 * t);
  };
  // Tabulate the body sections once. The shoulder turns with the upper arm
  // while the beveled opening of a sleeveless garment stays on the torso.
  // The gradients below are in metres per metre in the torso's local space.
  const table = [];
  const low = 0.39, bottom = 0.332,
    count = 131;
  for (let i = 0, j = 12; i <= count; i++) {
    const y = bottom + i * 0.002;
    while (j < rings.length - 2 && rings[j + 1][0] < y) j++;
    const a = rings[j],
      b = rings[j + 1];
    const t = (y - a[0]) / (b[0] - a[0]);
    const sample = (k) => blend(a[k], b[k], t);
    table.push({ x: sample(1), z: sample(2), c: sample(3) });
  }
  for (const [i, row] of table.entries()) {
    const a = table[Math.max(0, i - 2)],
      b = table[Math.min(count, i + 2)];
    row.dx = (b.x - a.x) * 125;
    row.dz = (b.z - a.z) * 125;
    row.dc = (b.c - a.c) * 125;
  }
  // Differentiate the same power oval for sleeves and exposed skin.
  // x is the positive half-width, in local torso coordinates.
  function ribDistance(x, y, z, normal) {
    const f = (y - bottom) * 500,
      i = f | 0,
      t = f - i;
    const a = table[i],
      b = table[i + 1];
    const rx = blend(a.x, b.x, t),
      rz = blend(a.z, b.z, t);
    const u = x / rx,
      w = (z - blend(a.c, b.c, t)) / rz;
    const power = 2 / 0.92;
    const nx = u ** (power - 1) / rx,
      nz = (Math.sign(w) * Math.abs(w) ** (power - 1)) / rz;
    const ny =
      -nx * u * blend(a.dx, b.dx, t) - nz * (w * blend(a.dz, b.dz, t) + blend(a.dc, b.dc, t));
    const inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
    normal[0] = nx * inv;
    normal[1] = ny * inv;
    normal[2] = nz * inv;
    return ((nx * x + nz * w * rz - 1) * inv) / power;
  }

  function shoulder(v, chain, m) {
    const { rows, ring, start, last, side, covered } = chain;
    chain.ribNormal ??= new Float64Array(3);
    let first = last;
    while (rows[first - 1][0] > 0.19) first--;
    const wrist = 10 * (start + (last + 1) * ring);
    // Set the upper arm into the socket. Roll its summit down from the
    // clavicle and forward towards the grips. The cuff and rig stay fixed.
    // SkinRig differentiates the posed arm before the deltoid is blended.
    for (let k = 10 * (start + first * ring); k < wrist + 20; k += 10) {
      if (k === wrist) continue; // Only the second end cap belongs to the shoulder.
      const vx = v[k] - m[12],
        vy = v[k + 1] - m[13],
        vz = v[k + 2] - m[14];
      let y = m[4] * vx + m[5] * vy + m[6] * vz;
      if (y <= low) continue;
      let x = side * (m[0] * vx + m[1] * vy + m[2] * vz);
      const z = m[8] * vx + m[9] * vy + m[10] * vz;
      const row = Math.min(last, Math.floor((k / 10 - start) / ring));
      const wrap = smooth((rows[row][0] - 0.221) / 0.113) * smooth((y - low) / 0.105);
      const inset = wrap * (0.015 + 0.011 * smooth((x - 0.15) / 0.12));
      const drop = wrap * smooth((y - 0.469) / 0.089) * (0.003 + 0.018 * smooth((x - 0.149) / 0.105));
      x -= inset;
      y -= drop;
      v[k] -= side * inset * m[0] + drop * m[4];
      v[k + 1] -= side * inset * m[1] + drop * m[5];
      v[k + 2] -= side * inset * m[2] + drop * m[6];
      if (!covered || x < 0.085 || x > 0.295 || y >= 0.588) continue;
      const normal = chain.ribNormal;
      const d = ribDistance(x, y, z, normal);
      const nx = normal[0], ny = normal[1], nz = normal[2];
      const cap = smooth((y - 0.413) / 0.104);
      const radius = 0.016 + 0.031 * cap;
      const uDist = (d - 0.011) / radius;
      if (uDist > 1 || uDist < -1.6) continue;
      const reach = wrap * smooth((0.588 - y) / 0.04) * smooth((x - 0.085) / 0.06) *
        (1 - smooth((x - 0.248) / 0.047));
      // A soft union is restricted to the visible side of the contact.
      // The hidden underside stays inside the jacket at large steering angles.
      const inner = Math.max(0, 0.22 - Math.abs(uDist + 0.45));
      const bend = 1 - Math.max(-0.45, uDist) - inner * inner / 0.88;
      const lift = reach * radius * 0.185 * bend * bend * smooth((uDist + 1.6) / 1.19);
      v[k] += (side * nx * m[0] + ny * m[4] + nz * m[8]) * lift;
      v[k + 1] += (side * nx * m[1] + ny * m[5] + nz * m[9]) * lift;
      v[k + 2] += (side * nx * m[2] + ny * m[6] + nz * m[10]) * lift;
      const shade = reach * (1 - smooth((uDist + 0.2) / 1.2)) * (0.027 + 0.099 * (1 - cap));
      v[k + 6] *= 1 - 0.76 * shade;
      v[k + 7] *= 1 - shade;
      v[k + 8] *= 1 - 1.08 * shade;
    }
  }
  // An exposed deltoid shares a rounded transition with the rib cage.
  // Sample both distances in the moving torso frame. A vertex at the
  // junction receives the same displacement and lighting from either side.
  class Deltoid {
    constructor({ mesh, rest }, chain) {
      this.mesh = mesh;
      this.rest = rest;
      this.chain = chain;
      const { side, rows, last } = chain;
      const v = mesh.vertices, indices = [], bind = [];
      for (let k = 0; k < v.length; k += 10) {
        if (v[k] * side < 0.102 || v[k + 1] < 0.338 || v[k + 1] > 0.562 ||
          Math.abs(v[k + 2]) > 0.159) continue;
        indices.push(k);
        for (let i = 3; i < 9; i++) bind.push(v[k + i]);
      }
      this.indices = new Uint32Array(indices);
      this.bind = new Float32Array(bind);
      const row = (d) => {
        let j = last;
        while (rows[j - 1][0] >= d) j--;
        return j;
      };
      this.first = row(0.223);
      this.proximal = row(0.311);
      this.distal = row(0.246);
    }

    reset() {
      const { mesh, indices, bind, rest } = this, { vertices: v } = mesh;
      for (let i = 0; i < indices.length; i++) {
        const k = indices[i], j = (k / 10) * 3;
        v[k] = rest[j];
        v[k + 1] = rest[j + 1];
        v[k + 2] = rest[j + 2];
        for (let l = 0; l < 6; l++) v[k + 3 + l] = bind[6 * i + l];
      }
    }

    update(arm, m) {
      const { start, side, ring, last } = this.chain;
      const chest = this.mesh.vertices, indices = this.indices;
      // Fitted arm axis, including its forward roll under load.
      const centre = (row) => {
        const k = 10 * (start + row * ring);
        const mean = (j) => {
          let sum = 0;
          for (let n = 0; n < ring; n++) sum += arm[k + n * 10 + j];
          return sum / ring - m[12 + j];
        };
        const x = mean(0), y = mean(1), z = mean(2);
        return [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z,
          m[8] * x + m[9] * y + m[10] * z];
      };
      const a = centre(this.proximal), b = centre(this.distal);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const axis = 1 / Math.sqrt(ux * ux + uy * uy + uz * uz);
      const startArm = 10 * (start + this.first * ring);
      const n = (last + 1 - this.first) * ring;
      for (let j = 0; j < indices.length + n; j++) {
        const sleeve = j >= indices.length;
        const v = sleeve ? arm : chest;
        const k = sleeve ? startArm + 10 * (j - indices.length) : indices[j];
        let x = v[k], y = v[k + 1], z = v[k + 2];
        if (sleeve) {
          const dx = x - m[12], dy = y - m[13], dz = z - m[14];
          x = m[0] * dx + m[1] * dy + m[2] * dz;
          y = m[4] * dx + m[5] * dy + m[6] * dz;
          z = m[8] * dx + m[9] * dy + m[10] * dz;
        }
        if (side * x < 0.106 || y < 0.344 || y > 0.558 || Math.abs(z) > 0.152) continue;
        const ax = x - a[0], ay = y - a[1], az = z - a[2];
        const along = Math.max(0, Math.min(0.105, (ax * ux + ay * uy + az * uz) * axis));
        const qx = ax - along * axis * ux, qy = ay - along * axis * uy, qz = az - along * axis * uz;
        const len = Math.sqrt(qx * qx + qy * qy + qz * qz);
        if (len < 0.016 || len > 0.124) continue;
        const armGap = len - (0.068 - 0.098 * along);
        const width = 0.032 + 0.012 * smooth((y - 0.408) / 0.094);
        if (!sleeve && (armGap >= width || armGap <= -1.32 * width)) continue;
        const normal = this.chain.ribNormal;
        const torsoGap = ribDistance(side * x, y, z, normal);
        const d = (sleeve ? torsoGap : armGap) / width;
        if (d >= 1 || d <= -1.32) continue;
        const bx = normal[0] * side, by = normal[1], bz = normal[2];
        const tx = qx / len, ty = qy / len, tz = qz / len;
        const dot = bx * tx + by * ty + bz * tz;
        const area = smooth((y - 0.344) / 0.041) * smooth((0.558 - y) / 0.035) *
          smooth((x * side - 0.106) / 0.046) * smooth((0.152 - Math.abs(z)) / 0.04) *
          smooth((dot + 0.66) / 0.43) * smooth((d + 1.32) / 0.96);
        if (!area) continue;
        const fall = d >= 0 ? (1 - d) ** 2 : 1 - 2 * d / (1 - 5 * d);
        const lift = 0.207 * width * fall * area / (1 + dot);
        const dx = lift * (bx + tx), dy = lift * (by + ty), dz = lift * (bz + tz);
        v[k] += sleeve ? m[0] * dx + m[4] * dy + m[8] * dz : dx;
        v[k + 1] += sleeve ? m[1] * dx + m[5] * dy + m[9] * dz : dy;
        v[k + 2] += sleeve ? m[2] * dx + m[6] * dy + m[10] * dz : dz;
        if (!sleeve && v[k + 9] !== 20) continue;
        const share = smooth(0.5 + 0.38 * (torsoGap - armGap) / width);
        const mix = area * (1 - smooth(d));
        const hx = blend(bx, tx, share), hy = blend(by, ty, share), hz = blend(bz, tz, share);
        const ox = sleeve ? m[0] * hx + m[4] * hy + m[8] * hz : hx;
        const oy = sleeve ? m[1] * hx + m[5] * hy + m[9] * hz : hy;
        const oz = sleeve ? m[2] * hx + m[6] * hy + m[10] * hz : hz;
        const light = mix * smooth((ox * v[k + 3] + oy * v[k + 4] + oz * v[k + 5] + 0.07) / 0.33);
        const fx = blend(v[k + 3], ox, light), fy = blend(v[k + 4], oy, light), fz = blend(v[k + 5], oz, light);
        const scale = 1 / Math.sqrt(fx * fx + fy * fy + fz * fz);
        v[k + 3] = fx * scale;
        v[k + 4] = fy * scale;
        v[k + 5] = fz * scale;
        const shade = 0.17 * smooth((0.499 - y) / 0.115);
        v[k + 6] = blend(v[k + 6], 0.88 * (1 - 0.78 * shade), mix);
        v[k + 7] = blend(v[k + 7], 0.606 * (1 - shade), mix);
        v[k + 8] = blend(v[k + 8], 0.465 * (1 - 1.08 * shade), mix);
      }
    }
  }
  tools.Deltoid = Deltoid;
  tools.shoulder = shoulder;
})();
