"use strict";

SeaRace.buildRamp = (Builder, far = false) => {
  const mesh = new Builder();
  const { height, length, half } = SeaRace.ramps;
  const yellow = [1, 0.72, 0.05],
    orange = [1, 0.176, 0.009],
    white = [0.985, 0.99, 1],
    light = [0.44, 0.85, 1];
  const base = [0.06, 0.107, 0.166],
    pad = [0.108, 0.199, 0.274],
    steel = [0.39, 0.51, 0.63],
    rubber = [0.023, 0.046, 0.078];
  const z = (u) => length * (u - 0.5);
  const at = (x, u, offset = 0) => [x, height(u) + offset, z(u)];
  function strip(x1, x2, u, v, h = 0, paint = base, material = 3) {
    if (x2 < x1) [x1, x2] = [x2, x1];
    mesh.quad(at(x1, u, h), at(x1, v, h), at(x2, v, h), at(x2, u, h), paint, material);
  }
  const sections = far ? 12 : 24;
  for (let i = 0; i < sections; i++) {
    const u = i / sections,
      v = (i + 1) / sections;
    strip(-half, half, u, v, 0, i % 2 ? base : pad);
    if (!far) strip(-half, half, u, u + 0.004, 0.004, rubber);
    for (const s of [-1, 1]) {
      const x = half * s;
      const a = s > 0 ? u : v,
        b = s > 0 ? v : u;
      mesh.quad(at(x, a, -0.26), at(x, a), at(x, b), at(x, b, -0.26), i % 2 ? orange : rubber, 2);
      strip(s * (half - 0.48), x, u, v, 0.013, (far ? i % 2 === 0 : i % 4 < 2) ? yellow : rubber, 2);
      strip(s * (half - 0.54), s * (half - 0.49), u, v, 0.017, white, 5);
      if (far) {
        if (i >= 4 && i % 2 === 0) mesh.box(x, height(u)*.5, z(u), .13, height(u), .15, steel, 4);
        continue;
      }
      strip(x, x + s * 0.04, u, v, 0.017, steel, 4);
      strip(s * 2.35, s * 2.43, u, v, 0.009, steel, 4);
      // Narrow raised ribs keep the approach readable at water level.
      for (let j = 0; j < 3; j++) {
        const start = s * (2.45 + j * 0.091);
        strip(start, start + s * 0.025, u, v, 0.019, rubber);
      }
      if (i % 3 === 0)
        mesh.box(
          x,
          0.5 * (height(u) - 0.28),
          z(u),
          0.115,
          Math.max(0.09, height(u) + 0.085),
          0.132,
          steel,
          4,
        );
      if (i % 3 === 1) mesh.box(x + s * 0.05, height(u) - 0.061, z(u), 0.072, 0.071, 0.26, light, 5);
    }
  }
  // The printed arrows follow the curved deck rather than cutting chords
  // through it. White noses, burnt orange borders, slim retroreflective trim.
  for (const start of [0.11, 0.359, 0.608]) {
    for (const s of [-1, 1]) {
      const steps = far ? 3 : 9;
      for (let i = 0; i < steps; i++) {
        const a = i / steps,
          b = (i + 1) / steps;
        const edge = (u, k, lift) => at(2.12 * s * u, start + 0.131 * (1 - u) + k, lift);
        for (const [low, high, tint, glow] of [
          [-0.015, 0.13, orange, 2],
          [0.009, 0.095, white, 5],
          [0.096, 0.14, orange, 5],
        ]) {
          const offset = tint === white ? 0.048 : glow === 5 ? 0.045 : 0.031;
          const corners = [
            edge(a, low, offset),
            edge(a, high, offset),
            edge(b, high, offset),
            edge(b, low, offset),
          ];
          mesh.quad(...(s > 0 ? corners : corners.reverse()), tint, glow);
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * (half - 0.22);
    if (!far) for (let j=4;j<8;j++) {
      const u=j/8, v=(j+1)/8;
      const edge=half*s;
      const bottom=z(j%2 ? u : v), top=j%2 ? v : u;
      mesh.beam([edge,.186,bottom],[edge,height(top)-.17,z(top)],[1,0,0],.09,.075,steel);
      mesh.box(edge,height(u)-.095,z(u),.164,.146,.114,white,4);
    }
    // Twin floating pontoons, steel frames and luminous end markers.
    mesh.box(x, -0.097, 0.05, 0.79, 0.69, length + 0.14, orange);
    mesh.box(x, 0.059, 0.05, 0.806, 0.115, length + 0.18, white);
    if (!far) {
      mesh.box(x, -0.112, 0.05, 0.818, 0.103, length + 0.2, base);
      for (let i = 0; i < 7; i++) mesh.box(x, -0.082, (i - 3) * 1.44, 0.829, 0.741, 0.08, rubber);
    }
    for (const u of [0.035, 0.989]) {
      const y = height(u),
        z0 = z(u);
      // The approach floats rise above the low end of the deck. Carry the
      // beacons on their collars and keep their tops at the same elevation.
      const foot = Math.max(.19, y);
      if (far) {
        mesh.box(x, (foot+y+.84)*.5, z0, .15, y+.84-foot, .15, rubber);
        mesh.box(x, y+.965, z0, .225, .28, .225, yellow, 5);
      } else {
        const ring = (a,b,r,t,paint,mat) => mesh.ring(a,b,r,t,paint,mat,x,8,z0);
        ring(foot-.05,foot+.06,.164,.112,steel,4);
        const h = (y+.82-foot-.06)/6;
        for (let j = 0; j < 6; j++) {
          ring(foot+.06+j*h,foot+.06+(j+1)*h,j ? .078 : .112,.078,j%2 ? rubber : orange,2);
        }
        ring(y+.82,y+.87,.078,.121,steel,4);
        ring(y+.87,y+1.079,.121,.121,yellow,5);
        ring(y+1.079,y+1.129,.121,.001,base,2);
      }
    }
  }
  strip(-half, half, 0.914, 0.96, 0.04, orange, 5);
  strip(-half, half, 0.97, 1, 0.034, white);
  mesh.box(0, height(1) - 0.126, length * 0.5, 2 * half, 0.255, 0.111, rubber);
  if (far) {
    mesh.box(0, .9, length*.5-.07, 6.32, .132, .15, steel, 4);
    for (const x of [-3, 3]) mesh.box(x, .92, length*.5-.07, .13, 1.61, .14, steel, 4);
    for (let x = -3; x <= 3; x += 1.5) mesh.box(x, .9, length*.5, .28, .34, .18, orange, 5);
    return mesh.finish();
  }
  mesh.box(0, height(1) - 0.113, length * 0.5 + 0.068, 2 * half - 0.16, 0.118, 0.053, orange);
  // Tie the rear light rail back to the pontoon frames.
  const rear = length*.5-.07;
  mesh.box(0,.9,rear,6.32,.132,.158,steel,4);
  for (const s of [-1,1]) {
    mesh.beam([s*3,.18,rear],[s*1.5,.9,rear],[0,0,1],.12,.098,steel);
    mesh.beam([s*1.5,.9,rear],[0,height(1)-.2,rear],[0,0,1],.12,.098,steel);
  }
  for (let x = -3; x <= 3; x += 1.5) {
    mesh.box(x, 0.67, length * 0.5 - 0.07, 0.095, 1.81, 0.107, steel, 4);
    mesh.box(x, 0.9, length * 0.5 + 0.063, 0.37, 0.45, 0.16, base);
    mesh.box(x, 0.9, length * 0.5 + 0.165, 0.235, 0.29, 0.051, orange, 5);
  }
  return mesh.finish();
};
