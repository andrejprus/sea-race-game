(() => {
  "use strict";
  const tools = SeaRace.craftTools;
  const rings = [...tools.contour.rings,
    [0.575, 0.076, 0.068, 0.035],
    [0.598, 0.058, 0.066, 0.045],
  ];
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
    const { rows, ring, start, last, side, covered } = chain;
    let first = last;
    while (rows[first - 1][0] > 0.19) first--;
    const wrist = 10 * (start + (last + 1) * ring);
    // Set the upper arm into the socket. Roll its summit down from the
    // clavicle and forward towards the grips. The cuff and rig stay fixed.
    // The normals are evaluated on this final surface by SkinRig.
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
      if (x < 0.085 || x > 0.295 || y >= 0.588) continue;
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
      const cap = smooth((y - 0.413) / 0.104);
      const radius = 0.016 + 0.031 * cap;
      const uDist = (d - (covered ? 0.011 : 0)) / radius;
      if (uDist > 1 || uDist < -1.6) continue;
      const reach = wrap * smooth((0.588 - y) / 0.04) * smooth((x - 0.085) / 0.06) *
        (1 - smooth((x - 0.248) / 0.047));
      // A soft union is restricted to the visible side of the contact.
      // The hidden underside stays inside the jacket at large steering angles.
      const inner = Math.max(0, 0.22 - Math.abs(uDist + 0.45));
      const bend = 1 - Math.max(-0.45, uDist) - inner * inner / 0.88;
      const lift = reach * radius * 0.185 * bend * bend * smooth((uDist + 1.6) / 1.19);
      v[k] += inv * (side * nx * m[0] + ny * m[4] + nz * m[8]) * lift;
      v[k + 1] += inv * (side * nx * m[1] + ny * m[5] + nz * m[9]) * lift;
      v[k + 2] += inv * (side * nx * m[2] + ny * m[6] + nz * m[10]) * lift;
      const shade = reach * (1 - smooth((uDist + 0.2) / 1.2)) * (0.027 + 0.099 * (1 - cap));
      v[k + 6] *= 1 - 0.76 * shade;
      v[k + 7] *= 1 - shade;
      v[k + 8] *= 1 - 1.08 * shade;
    }
  }
  tools.shoulder = shoulder;
})();
