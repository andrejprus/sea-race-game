"use strict";

// Position-based articulated rider. Metres, seconds and world-space velocities.
// The first six particles form one rigid jacket. Other particles carry their
// own inertia, contact radius and share of the displaced volume.
SeaRace.ragdoll = (() => {
  const B = SeaRace.balance;
  const { clamp, deltaAngle } = SeaRace.math;
  // Hips, shoulders, sternum, neck, helmet, then each joint and its endpoint.
  const weights = [11, 11, 8, 8, 13, 3, 8, 3, 2, 3, 2, 9, 5, 9, 5];
  const radii = [
    0.12, 0.12, 0.1, 0.1, 0.17, 0.09, 0.148, 0.075, 0.074, 0.075, 0.074, 0.096, 0.097, 0.096, 0.097,
  ];
  const chains = [
    { root: 2, joint: 7, tip: 8, side: 1, arm: true },
    { root: 3, joint: 9, tip: 10, side: -1, arm: true },
    { root: 0, joint: 11, tip: 12, side: 1, arm: false },
    { root: 1, joint: 13, tip: 14, side: -1, arm: false },
  ];
  const headLength = 0.156;

  function build(rig) {
    const n = weights.map((weight, i) => ({
      share: weight / 100,
      inv: 1 / weight,
      radius: radii[i],
      water: {},
    }));
    const rest = [rig.hip(1), rig.hip(-1), rig.shoulder(1), rig.shoulder(-1), [0, 0.31, 0.095], rig.neck];
    const centre = [0, 0, 0];
    const core = n.slice(0, rest.length);
    const mass = core.reduce((sum, p) => sum + p.share, 0);
    for (const [i, v] of rest.entries()) for (let k = 0; k < 3; k++) centre[k] += (v[k] * n[i].share) / mass;
    let xx = 0,
      yy = 0,
      zz = 0,
      yz = 0;
    for (const [i, p] of core.entries()) {
      const [x, y, z] = rest[i].map((v, k) => v - centre[k]);
      Object.assign(p, { rx: x, ry: y, rz: z });
      xx += p.share * (y * y + z * z);
      yy += p.share * (x * x + z * z);
      zz += p.share * (x * x + y * y);
      yz -= p.share * y * z;
    }
    const det = yy * zz - yz * yz;
    const links = [];
    function link(a, b, min, max = min) {
      links.push({ a: n[a], b: n[b], min, max });
    }
    link(5, 6, headLength);
    // Neck cone and stops at the shoulders.
    link(4, 6, 0.39, 0.47);
    link(2, 6, 0.24, 0.415);
    link(3, 6, 0.24, 0.415);
    for (const { root, joint, tip, arm } of chains) {
      const a = arm ? rig.upperArm : rig.thigh,
        b = arm ? rig.forearm : rig.shin;
      link(root, tip, arm ? 0.17 : 0.245, a + b - 0.004);
      link(root ^ 1, joint, arm ? 0.36 : 0.32, arm ? 0.765 : 0.665);
      link(root, joint, a);
      link(joint, tip, b);
    }
    // Non-neighbour exclusion, in particular both hands against the helmet
    // and both sets of knees/ankles against one another.
    for (let i = 7; i < n.length; i++)
      for (let j = 0; j < i; j++) {
        if (i >= 8 && !(i % 2) && j === i - 1) continue;
        if (chains[(i - 7) >> 1].root === j) continue;
        link(i, j, n[i].radius + n[j].radius, Infinity);
      }
    const invI = { pitch: 1 / xx, yaw: zz / det, roll: yy / det, yz: -yz / det, xy: 0, xz: 0 };
    const torso = { body: { R: new Float64Array(9), invI }, x: 0, hullY: 0, z: 0 };
    return {
      n,
      core,
      rest,
      mass,
      links,
      torso,
      tmp: B.vec(),
      pose: new Float32Array(n.length * 3),
      nearby: [],
      splash: {},
      age: 0,
    };
  }

  // Fit the rigid core to its predicted positions. Resolve the residual
  // torque in its own frame, then rotate the orthonormal basis by exp(dw).
  // Applying the fitted shape about its weighted mean preserves translation.
  function jacket(d) {
    let cx = 0,
      cy = 0,
      cz = 0;
    for (const p of d.core) {
      cx += p.share * p.x;
      cy += p.share * p.y;
      cz += p.share * p.z;
    }
    cx /= d.mass;
    cy /= d.mass;
    cz /= d.mass;
    d.torso.x = cx;
    d.torso.hullY = cy;
    d.torso.z = cz;
    const R = d.R;
    let mx = 0,
      my = 0,
      mz = 0;
    for (const p of d.core) {
      const q = B.unrotate(R, p.x - cx, p.y - cy, p.z - cz, d.tmp);
      mx += p.share * (p.ry * q.z - p.rz * q.y);
      my += p.share * (p.rz * q.x - p.rx * q.z);
      mz += p.share * (p.rx * q.y - p.ry * q.x);
    }
    const w = B.product(d.torso.body.invI, mx, my, mz, d.tmp);
    const angle = Math.sqrt(w.x * w.x + w.y * w.y + w.z * w.z);
    if (angle > 1e-10) {
      const x = w.x / angle,
        y = w.y / angle,
        z = w.z / angle;
      const s = Math.sin(angle),
        c = Math.cos(angle);
      for (let k = 0; k < 3; k++) {
        const a = R[k],
          b = R[k + 3],
          e = R[k + 6],
          dot = (a * x + b * y + e * z) * (1 - c);
        R[k] = a * c + dot * x + s * (b * z - e * y);
        R[k + 3] = b * c + dot * y + s * (e * x - a * z);
        R[k + 6] = e * c + dot * z + s * (a * y - b * x);
      }
    }
    for (const p of d.core) {
      B.rotate(R, p.rx, p.ry, p.rz, p);
      p.x += cx;
      p.y += cy;
      p.z += cz;
    }
  }

  function distance({ a, b, min, max }) {
    const x = b.x - a.x,
      y = b.y - a.y,
      z = b.z - a.z,
      l2 = x * x + y * y + z * z;
    if (l2 >= min * min && l2 <= max * max) return;
    const l = Math.sqrt(l2);
    if (l < 1e-9) return;
    const scale = (1 - (l < min ? min : max) / l) / (a.inv + b.inv);
    const u = a.inv * scale,
      v = b.inv * scale;
    a.x += x * u;
    a.y += y * u;
    a.z += z * u;
    b.x -= x * v;
    b.y -= y * v;
    b.z -= z * v;
  }

  // A length limit alone still lets a knee pop through dead centre.
  // Keep the elbow behind (and outside) the arm, the knee in front of
  // the leg. Project the bend direction perpendicular to the whole limb.
  function bend(d, { root, joint, tip, side, arm }) {
    const R = d.R,
      a = d.n[root],
      b = d.n[joint],
      c = d.n[tip];
    const x = c.x - a.x,
      y = c.y - a.y,
      z = c.z - a.z;
    const out = side * (arm ? 0.82 : 0.19),
      fore = arm ? -0.65 : 1;
    let u = R[0] * out + R[6] * fore,
      v = R[1] * out + R[7] * fore,
      w = R[2] * out + R[8] * fore;
    const t = (u * x + v * y + w * z) / Math.max(x * x + y * y + z * z, 1e-9);
    u -= t * x;
    v -= t * y;
    w -= t * z;
    const l = Math.sqrt(u * u + v * v + w * w);
    if (l < 0.08) return;
    const offset = ((b.x - a.x) * u + (b.y - a.y) * v + (b.z - a.z) * w) / l;
    if (offset > 0.018) return;
    const k = ((0.018 - offset) * 0.55) / (l * (b.inv + 0.25 * (a.inv + c.inv)));
    const da = 0.5 * a.inv * k,
      db = b.inv * k,
      dc = 0.5 * c.inv * k;
    a.x -= u * da;
    a.y -= v * da;
    a.z -= w * da;
    b.x += u * db;
    b.y += v * db;
    b.z += w * db;
    c.x -= u * dc;
    c.y -= v * dc;
    c.z -= w * dc;
  }

  // Only local offsets are needed by the renderers and the recording.
  // Keep Euler angles on a continuous branch as the jacket turns over.
  function publish(r, d) {
    let x = 0,
      y = 0,
      z = 0,
      vx = 0,
      vy = 0,
      vz = 0;
    for (const p of d.n) {
      x += p.x * p.share;
      y += p.y * p.share;
      z += p.z * p.share;
      vx += p.vx * p.share;
      vy += p.vy * p.share;
      vz += p.vz * p.share;
    }
    r.fallX = x;
    r.fallY = y;
    r.fallZ = z;
    r.fallVX = vx;
    r.fallVY = vy;
    r.fallVZ = vz;
    const R = d.R;
    const sign = Math.cos(r.fallYaw) * R[0] - Math.sin(r.fallYaw) * R[2] < 0 ? -1 : 1;
    const h = Math.hypot(R[0], R[2]);
    if (h > 1e-8) r.fallYaw += deltaAngle(r.fallYaw, Math.atan2(-sign * R[2], sign * R[0]));
    r.fallAngle += deltaAngle(r.fallAngle, Math.atan2(R[1], sign * h));
    if (h > 1e-8) r.fallTrim += deltaAngle(r.fallTrim, Math.atan2(-sign * R[7], sign * R[4]));
    let i = 0;
    for (const p of d.n) {
      const q = B.unrotate(R, p.x - x, p.y - y, p.z - z, d.tmp);
      d.pose[i++] = q.x;
      d.pose[i++] = q.y;
      d.pose[i++] = q.z;
    }
    r.jointPose = d.pose;
  }

  function release(r, pose, dv, nx, nz, motion) {
    const m = r.body,
      f = m.separated,
      { rig, point } = SeaRace.createCraft;
    const d = (f.doll ??= build(rig));
    f.torso = d.torso;
    d.R = f.torso.body.R;
    d.age = 0;
    d.nextSplash = 0;
    d.nearby.length = 0;
    f.inWater = false;
    f.volume = f.mass / m.swimmerDensity;
    f.drag = (0.5 * m.water_density * m.swimmerDrag * (f.mass / 85) ** (2 / 3)) / f.mass;
    f.damping = 2 * Math.sqrt((m.gravity * m.water_density) / (SeaRace.mass.water.fresh * m.swimmerDraft));
    const before = motion?.previous;
    const at = (i, local, prior) => {
      const p = d.n[i];
      B.world(r, B.point(d.tmp, ...local), p);
      p.hit = null;
      p.wet = 0;
      // Take differences in deck coordinates. Hull translation and spin
      // enter separately below. Limit discontinuities at a trick boundary.
      p.vx = p.vy = p.vz = 0;
      if (prior) {
        const x = local[0] - prior[0],
          y = local[1] - prior[1],
          z = local[2] - prior[2];
        const scale = 1 / Math.max(motion.dt, Math.hypot(x, y, z) / 7);
        const v = B.rotate(m.R, x * scale, y * scale, z * scale, d.tmp);
        p.vx = v.x;
        p.vy = v.y;
        p.vz = v.z;
      }
    };
    d.rest.forEach((v, i) => at(i, point(pose[2], v), before && point(before[2], v)));
    const head = [0, headLength, 0];
    at(6, point(pose[3], head), before && point(before[3], head));
    for (let i = 4; i < 12; i++) at(i + 3, pose[i].subarray(12, 15), before?.[i].subarray(12, 15));
    for (let k = 0; k < 3; k++) {
      const q = B.rotate(m.R, pose[2][4 * k], pose[2][4 * k + 1], pose[2][4 * k + 2], d.tmp);
      d.R.set([q.x, q.y, q.z], k * 3);
    }
    // A fully extended stunt can start against a joint stop. Relax that
    // geometry before deriving velocities so it cannot act like a spring.
    for (let j = 0; j < 10; j++) solve(d);
    r.fallYaw = r.yaw;
    r.fallAngle = r.bank;
    r.fallTrim = r.trim;
    r.freeLeft = r.freeRight = r.freeFeet = 1;
    const spin = B.rotate(m.R, f.wx, f.wy, f.wz, B.vec());
    // Retain part of the pre-impact velocity. Transfer the opposite
    // impulse to the bare craft. Bound the kick by dissipated contact work.
    const ratio = f.mass * m.inverse;
    const budget = Math.max(0, m.contactLoss || 0);
    const kick = Math.min(18, 0.63 * dv, Math.sqrt((0.55 * budget) / (f.mass * (1 + ratio))));
    const kx = -nx * kick,
      ky = 0.285 * kick,
      kz = -nz * kick;
    r.vx -= ratio * kx;
    r.vz -= ratio * kz;
    r.heave -= ratio * ky;
    if (r.jump) r.jumpVelocity = r.heave;
    f.vx += kx;
    f.heave += ky;
    f.vz += kz;
    let vx = 0,
      vy = 0,
      vz = 0;
    // The bearing side resists longer. No grip or footwell reaction on
    // a limb that was already free. Remove the mean below so the motion
    // of individual joints cannot propel the whole rider.
    const bias = clamp(0.3 * (motion?.lean ?? 0) - 0.6 * (nx * m.R[0] + nz * m.R[2]), -0.8, 0.8);
    for (let i = 0; i < d.n.length; i++) {
      const p = d.n[i],
        x = p.x - f.x,
        y = p.y - f.y,
        z = p.z - f.z;
      let gain = 0.19 * y,
        spread = 0;
      if (i >= 8 && i % 2 === 0) {
        const { side, arm } = chains[(i - 8) / 2];
        const support = arm ? (side > 0 ? motion?.left : motion?.right) : motion?.feet;
        const load = (support ?? 1) * (1 + side * bias);
        gain -= (arm ? 0.12 : 0.28) * load;
        if (arm) spread = side * 0.095 * kick * load;
      }
      p.vx += spin.y * z - spin.z * y + gain * kx + spread * d.R[0];
      p.vy += spin.z * x - spin.x * z + gain * ky + spread * d.R[1];
      p.vz += spin.x * y - spin.y * x + gain * kz + spread * d.R[2];
      vx += p.vx * p.share;
      vy += p.vy * p.share;
      vz += p.vz * p.share;
    }
    for (const p of d.n) {
      p.vx += f.vx - vx;
      p.vy += f.heave - vy;
      p.vz += f.vz - vz;
    }
    publish(r, d);
  }

  // Reject distant objects once per tick, then solve only nearby contacts.
  // The deck, moored markers and cargo use the race's live surface heights.
  function nearby(d, r, race, t) {
    const list = d.nearby;
    list.length = 0;
    const close = (q, radius) =>
      Math.abs(q.x - r.fallX) < radius + 2.6 && Math.abs(q.z - r.fallZ) < radius + 2.6;
    for (const q of race.solids ?? []) if (close(q, q.radius)) list.push(q);
    for (const q of race.cargo ?? []) if (close(q, q.radius)) list.push(q);
    for (const q of race.buoys ?? []) if (close(q, q.hull.beam * 0.5)) list.push(q);
    for (const q of race.racers ?? []) {
      if (q.finishTime != null || (q === r && d.age < 0.12) || !close(q, q.hull.length * 0.5)) continue;
      B.axes(q);
      list.push(q);
    }
    const ramp = SeaRace.ramps;
    for (const q of race.track?.ramps ?? []) {
      if (!q || !close(q, 6)) continue;
      const scale = clamp(q.heightScale ?? 1, 0.25, 2);
      const pitch = ramp.pitch(q, t, race.water),
        bank = ramp.roll(q, t, race.water);
      list.push({
        rampShape: q,
        level: ramp.seaLevel(q, t, race.water),
        slope: Math.cos(bank) * Math.cos(pitch) * scale,
        fore: -Math.cos(bank) * Math.sin(pitch),
        side: -Math.sin(bank),
      });
    }
  }

  // Save the contact normal and incoming speed for the velocity solve.
  // Geometric separation of an overlap must never add launch energy.
  function push(p, q, x, y, z, depth) {
    p.x += x * depth;
    p.y += y * depth;
    p.z += z * depth;
    p.nx = x;
    p.ny = y;
    p.nz = z;
    p.hit = q;
  }
  function contact(p, q) {
    const radius = p.radius;
    if (q.rampShape) {
      const { half, length, height, slope } = SeaRace.ramps,
        a = q.rampShape;
      const x = p.x - a.x,
        z = p.z - a.z;
      const cross = x * a.rx + z * a.rz,
        along = x * a.fx + z * a.fz;
      const edge = half + radius - Math.abs(cross),
        end = 0.5 * length + radius - Math.abs(along);
      if (edge <= 0 || end <= 0 || p.y < q.level - 0.48 - radius) return;
      const u = clamp(0.5 + along / length);
      const top = q.level + q.slope * height(u) + q.fore * along + q.side * cross;
      const k = q.slope * Math.tan(slope(u)) + q.fore;
      const inv = 1 / Math.sqrt(1 + k * k + q.side * q.side);
      const up = (top - p.y) * inv + radius;
      if (up <= 0) return;
      if (up <= Math.min(edge, end))
        push(p, q, -inv * (k * a.fx + q.side * a.rx), inv, -inv * (k * a.fz + q.side * a.rz), up);
      else if (edge < end) push(p, q, Math.sign(cross) * a.rx, 0, Math.sign(cross) * a.rz, edge);
      else push(p, q, Math.sign(along) * a.fx, 0, Math.sign(along) * a.fz, end);
      return;
    }
    let x = p.x - q.x,
      y = p.y - q.hullY,
      z = p.z - q.z;
    if (q.kind || q.float) {
      const reach = radius + (q.radius ?? q.hull.beam * 0.5),
        h = x * x + z * z;
      if (h >= reach * reach) return;
      const top = (q.top ?? q.hull.beam) + radius - y;
      const bottom = q.body.inverse ? y + radius + 0.33 : Infinity;
      if (top <= 0 || bottom <= 0) return;
      const dist = Math.sqrt(h),
        depth = reach - dist;
      if (depth >= Math.min(top, bottom)) push(p, q, 0, top < bottom ? 1 : -1, 0, Math.min(top, bottom));
      else if (dist > 1e-8) push(p, q, x / dist, 0, z / dist, depth);
      else push(p, q, 1, 0, 0, depth);
      return;
    }
    // Capsule along the pitched keel. Its centre rises towards the seat.
    const R = q.body.R,
      half = (q.hull.length - q.hull.beam) * 0.5;
    const u = clamp(x * R[6] + y * R[7] + z * R[8], -half, half);
    const h = 0.12 + 0.08 * (1 - Math.abs(u) / Math.max(0.01, half));
    x -= R[6] * u + R[3] * h;
    y -= R[7] * u + R[4] * h;
    z -= R[8] * u + R[5] * h;
    const reach = radius + q.hull.beam * 0.48;
    const l2 = x * x + y * y + z * z;
    if (l2 >= reach * reach) return;
    const l = Math.sqrt(l2);
    if (l > 1e-8) push(p, q, x / l, y / l, z / l, reach - l);
    else push(p, q, R[3], R[4], R[5], reach);
  }

  function solve(d) {
    for (const chain of chains) bend(d, chain);
    for (const link of d.links) distance(link);
    jacket(d);
  }

  function respond(p, race, mass) {
    const q = p.hit,
      nx = p.nx,
      ny = p.ny,
      nz = p.nz;
    const vx = q.vx ?? 0,
      vy = q.jump ? q.jumpVelocity : (q.heave ?? 0),
      vz = q.vz ?? 0;
    const before = (p.vx - vx) * nx + (p.vy - vy) * ny + (p.vz - vz) * nz;
    const after = (p.ux - vx) * nx + (p.uy - vy) * ny + (p.uz - vz) * nz;
    const moving = q.float || q.kind === "cargo";
    const inverse = moving ? q.body.inverse : 0;
    const impulse = Math.max(0, -1.16 * before) / (1 / (mass * p.share) + inverse * (nx * nx + nz * nz));
    const target = before + impulse / (mass * p.share);
    // Keep motion tangent to a wall but dissipate sliding energy.
    const slide = Math.hypot(p.ux - vx - after * nx, p.uy - vy - after * ny, p.uz - vz - after * nz);
    const grip = 1 - Math.min(1, (0.27 * Math.max(0, -before)) / (slide + 0.001));
    p.ux = vx + grip * (p.ux - vx - after * nx) + target * nx;
    p.uy = vy + grip * (p.uy - vy - after * ny) + target * ny;
    p.uz = vz + grip * (p.uz - vz - after * nz) + target * nz;
    if (inverse && impulse > 0) {
      q.vx -= impulse * nx * inverse;
      q.vz -= impulse * nz * inverse;
      if (q.float && !q.active) {
        q.active = true;
        race.buoys.moving.push(q);
      }
    }
  }

  function step(r, race, wave, dt) {
    const m = r.body,
      f = m.separated,
      d = f.doll;
    if (!(dt > 0 && f.mass > 0 && d)) return;
    const t = race.time + 3;
    r.riderSplash = null;
    nearby(d, r, race, t);
    // Sample the flow at each body part once per fixed tick. Within that
    // tick integrate partial immersion and contact at a shorter time step.
    let fastest = 0;
    for (const p of d.n) {
      const w = p.water;
      if (race.water?.sample) race.water.sample(p.x, p.z, t, w);
      else {
        w.height = SeaRace.weather.height(p.x, p.z, t, wave);
        w.vx = race.sea?.currentX ?? 0;
        w.vz = race.sea?.currentZ ?? 0;
        w.rate = 0;
        w.density = m.water_density;
      }
      fastest = Math.max(fastest, p.vx * p.vx + p.vy * p.vy + p.vz * p.vz);
    }
    const steps = clamp(Math.ceil((Math.sqrt(fastest) * dt) / 0.075), 2, 8);
    const h = dt / steps;
    const freeboard = clamp(m.floating_rider_height, 0, 0.32);
    const bias = clamp(m.floating_rider_height * 2.7, 0, 1.1);
    let splash = 0;
    for (let k = 0; k < steps; k++) {
      let incoming = 0,
        outgoing = 0,
        moving = 0;
      for (let i = 0; i < d.n.length; i++) {
        const p = d.n[i],
          w = p.water;
        const jacket = i >= 2 && i <= 5;
        // The life vest reaches below the shoulder joints. Its lower edge
        // starts displacing water before the tops of the shoulders go under.
        const vest = jacket ? freeboard : 0;
        const depth = w.height - p.y + p.radius + vest;
        const wet = clamp(depth / (2 * p.radius + 0.32 * vest));
        const cx = w.vx ?? 0,
          cy = w.rate ?? 0,
          cz = w.vz ?? 0;
        const vx = p.vx - cx,
          vy = p.vy - cy,
          vz = p.vz - cz;
        const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
        if (wet && !p.wet) {
          f.inWater = true;
          const energy = 0.5 * f.mass * p.share * (Math.min(0, vy) ** 2 + 0.36 * (vx * vx + vz * vz));
          if (energy > Math.max(1, splash) && d.age >= d.nextSplash) {
            splash = energy;
            Object.assign(d.splash, {
              x: p.x,
              y: w.height,
              z: p.z,
              vx,
              vz,
              gain: clamp(Math.sqrt(energy) / 14),
            });
          }
        }
        p.wet = wet;
        // Put more of the displaced volume in the jacket (32% of mass).
        // A terminal immersed limb therefore sinks while the shoulders rise.
        const buoyancy = 1 + (jacket ? bias : i === 6 ? 0.18 : (-bias * 32 - 0.18 * 8) / 60);
        const lift = (wet * buoyancy * (w.density ?? m.water_density)) / m.swimmerDensity;
        const drag = f.drag * speed * (i >= 7 ? 1.38 : 1);
        const damp = 1 + h * wet * (drag + m.floating_rider_drag);
        p.vx = cx + vx / damp;
        p.vz = cz + vz / damp;
        // Stronger damping on entry than while rising. Blend smoothly at
        // rest so two ends of a slow-moving limb do not switch abruptly.
        const damping = f.damping * (0.81 - 0.41 * clamp(vy / 0.15, -1, 1));
        p.vy = cy + (vy + h * m.gravity * (lift - 1)) / (1 + h * wet * (drag + damping));
        incoming += p.share * (p.vx * p.vx + p.vy * p.vy + p.vz * p.vz);
        p.hit = null;
        p.x0 = p.x;
        p.y0 = p.y;
        p.z0 = p.z;
        p.x += p.vx * h;
        p.y += p.vy * h;
        p.z += p.vz * h;
      }
      for (let iteration = 0; iteration < 7; iteration++) {
        solve(d);
        for (const q of d.nearby) for (const p of d.n) contact(p, q);
      }
      for (const p of d.n) {
        p.ux = (p.x - p.x0) / h;
        p.uy = (p.y - p.y0) / h;
        p.uz = (p.z - p.z0) / h;
        if (p.hit) {
          respond(p, race, f.mass);
          // A moving obstacle can do work. Limit the energy introduced
          // when a craft has already overlapped a limb at the start of a tick.
          moving += p.share * ((p.hit.vx || 0) ** 2 + (p.hit.vz || 0) ** 2 + (p.hit.heave || 0) ** 2);
        }
        outgoing += p.share * (p.ux * p.ux + p.uy * p.uy + p.uz * p.uz);
      }
      const limit = incoming + moving;
      const scale = outgoing > limit ? Math.sqrt(limit / outgoing) : 1;
      for (const p of d.n) {
        p.vx = p.ux * scale;
        p.vy = p.uy * scale;
        p.vz = p.uz * scale;
      }
      d.age += h;
    }
    if (splash) {
      const s = (r.riderSplash = d.splash);
      race.water?.impact?.(s.x, s.z, t, splash, s.vx, s.vz, "impact");
      d.nextSplash = d.age + 0.065;
    }
    publish(r, d);
  }
  return { release, step, chains, headLength };
})();
