(() => {
  "use strict";
  const tools = SeaRace.craftTools;
  const { rings } = tools.contour;
  const blend = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => {
    const t = Math.max(0, Math.min(x, 1));
    return t * t * (3 - 2 * t);
  };
  // Tabulate the body sections once. The shoulder turns with the upper arm
  // while the beveled opening of a sleeveless garment stays on the torso.
  // The gradients below are in metres per metre in the torso's local space.
  const table = [];
  const low = 0.39,
    count = 102;
  for (let i = 0, j = 14; i <= count; i++) {
    const y = low + i * 0.002;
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
  function shoulder(v, chain, m) {
    const { rows, ring, start, last, side } = chain;
    let first = last;
    while (rows[first - 1][0] > 0.225) first--;
    const end = 10 * (start + (last + 1) * ring + 2);
    // Ease the deltoid into the rib cage across a 32 mm contact patch.
    // The fold inside the armpit remains sharper than the collarbone.
    for (let k = 10 * (start + first * ring); k < end; k += 10) {
      const vx = v[k] - m[12],
        vy = v[k + 1] - m[13],
        vz = v[k + 2] - m[14];
      const y = m[4] * vx + m[5] * vy + m[6] * vz;
      if (y <= low || y >= 0.589) continue;
      const x = side * (m[0] * vx + m[1] * vy + m[2] * vz);
      if (x < 0.109 || x > 0.267) continue;
      const z = m[8] * vx + m[9] * vy + m[10] * vz;
      const f = (y - low) * 500,
        i = f | 0,
        t = f - i;
      const a = table[i],
        b = table[i + 1];
      const rx = blend(a.x, b.x, t),
        rz = blend(a.z, b.z, t);
      const u = x / rx,
        w = (z - blend(a.c, b.c, t)) / rz;
      // The torso is lofted with a power .92 oval. Differentiate its
      // implicit form so both parts share the same light at contact.
      const power = 2 / 0.92;
      const nx = u ** (power - 1) / rx,
        nz = (Math.sign(w) * Math.abs(w) ** (power - 1)) / rz;
      const ny =
        -nx * u * blend(a.dx, b.dx, t) - nz * (w * blend(a.dz, b.dz, t) + blend(a.dc, b.dc, t));
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const d = ((nx * x + nz * w * rz - 1) * inv) / power;
      const radius = 0.016 + 0.019 * smooth((y - 0.409) / 0.083);
      if (d > radius || d < -2 * radius) continue;
      const weight =
        smooth((y - low) / 0.047) * smooth((0.588 - y) / 0.03) * smooth((x - 0.109) / 0.044);
      const reach = weight * smooth(2 + d / radius);
      const bend = 1 - Math.max(-1, d / radius);
      const lift = 0.82 * radius * 0.25 * bend * bend * reach;
      const influence = reach * (1 - smooth((d / radius + 0.35) * 0.741));
      const X = inv * (side * nx * m[0] + ny * m[4] + nz * m[8]);
      const Y = inv * (side * nx * m[1] + ny * m[5] + nz * m[9]);
      const Z = inv * (side * nx * m[2] + ny * m[6] + nz * m[10]);
      v[k] += X * lift;
      v[k + 1] += Y * lift;
      v[k + 2] += Z * lift;
      const qx = blend(v[k + 3], X, influence);
      const qy = blend(v[k + 4], Y, influence);
      const qz = blend(v[k + 5], Z, influence);
      const den = 1 / Math.sqrt(Math.max(1e-10, qx * qx + qy * qy + qz * qz));
      v[k + 3] = qx * den;
      v[k + 4] = qy * den;
      v[k + 5] = qz * den;
      const shade = influence * (0.011 + 0.074 * smooth((0.474 - y) / 0.074));
      v[k + 6] *= 1 - 0.76 * shade;
      v[k + 7] *= 1 - shade;
      v[k + 8] *= 1 - 1.08 * shade;
    }
  }
  tools.shoulder = shoulder;
})();
