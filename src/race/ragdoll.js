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
      waterShare: weight / 100,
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
    const links = [],
      segments = [];
    // The span is a collision capsule, not another mass or a replay bone.
    // Allocate its middle a portion of the two ends' wetted area.
    function segment(i, j, radius) {
      const a = n[i],
        b = n[j];
      b.parent = a;
      const waterShare = 0.6 * Math.min(a.share, b.share);
      a.waterShare -= waterShare * 0.5;
      b.waterShare -= waterShare * 0.5;
      segments.push({ a, b, radius, waterShare, water: {}, wet: 0, probe: {} });
    }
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
      segment(root, joint, arm ? 0.074 : 0.096);
      segment(joint, tip, arm ? 0.071 : 0.09);
    }
    // Non-neighbour exclusion, in particular both hands against the helmet
    // and both sets of knees/ankles against one another.
    for (let i = 7; i < n.length; i++)
      for (let j = 0; j < i; j++) {
        if (i >= 8 && !(i % 2) && j === i - 1) continue;
        if (chains[(i - 7) >> 1].root === j) continue;
        link(i, j, n[i].radius + n[j].radius, Infinity);
      }
    // Cover the gaps between joint spheres without adding mass, buoyancy
    // or replay channels. A span sharing a joint is free to bend there.
    const pairs = [];
    function pair({ a, b, radius }, c, e, r) {
      if (a === c || a === e || b === c || b === e) return;
      pairs.push({ a, b, c, e, reach: radius + r });
    }
    for (const [i, s] of segments.entries()) {
      for (let j = 0; j < i; j++) {
        const other = segments[j];
        pair(s, other.a, other.b, other.radius);
      }
      pair(s, n[6], n[6], n[6].radius);
      pair(s, n[4], n[4], n[4].radius);
      pair(s, n[4], n[5], 0.09);
      pair(s, n[2], n[3], 0.1);
      pair(s, n[0], n[1], 0.12);
      pair(s, n[0], n[4], 0.105);
      pair(s, n[1], n[4], 0.105);
    }
    const invI = { pitch: 1 / xx, yaw: zz / det, roll: yy / det, yz: -yz / det, xy: 0, xz: 0 };
    const torso = { body: { R: new Float64Array(9), invI }, x: 0, hullY: 0, z: 0 };
    return {
      n,
      core,
      rest,
      mass,
      links,
      pairs,
      torso,
      tmp: B.vec(),
      pose: new Float32Array(n.length * 3),
      nearby: [],
      segments,
      sweeps: [],
      splash: {},
      ripple: {},
      grip: { tip: 0, held: false, rail: B.vec(), target: B.vec(), velocity: B.vec() },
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

  // The rest points are centred on the jacket's centre of mass, so a
  // uniform velocity drops out of this angular momentum sum.
  function jacketSpin(d) {
    let mx = 0, my = 0, mz = 0;
    for (const p of d.core) {
      const q = B.unrotate(d.R, p.vx, p.vy, p.vz, d.tmp);
      mx += p.share * (p.ry * q.z - p.rz * q.y);
      my += p.share * (p.rz * q.x - p.rx * q.z);
      mz += p.share * (p.rx * q.y - p.ry * q.x);
    }
    return B.product(d.torso.body.invI, mx, my, mz, d.tmp);
  }

  // An edge dipping in at high speed can roll the jacket very quickly.
  // The broad face then resists the turn. Damp excess angular speed about
  // its centre, without taking away forward momentum or steering the pose.
  function waterBrake(d, h) {
    let wet = 0;
    for (const p of d.n) wet += p.share * p.wet;
    if (!wet) return;
    const { x, y, z } = jacketSpin(d);
    const rate = Math.hypot(x, y, z);
    if (rate <= 7) return;
    const drag = h * 2.8 * Math.sqrt(wet) * (rate - 7);
    const k = drag / (1 + drag);
    for (const p of d.core) {
      const q = B.rotate(d.R, y * p.rz - z * p.ry, z * p.rx - x * p.rz, x * p.ry - y * p.rx, d.tmp);
      p.vx -= k * q.x;
      p.vy -= k * q.y;
      p.vz -= k * q.z;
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

  function disjoint(a, b, c, e, reach) {
    return Math.max(a, b) + reach <= Math.min(c, e) || Math.max(c, e) + reach <= Math.min(a, b);
  }

  function displace(p, x, y, z, k) {
    p.x += x * k;
    p.y += y * k;
    p.z += z * k;
  }

  // Closest points on two finite spans. The second may be a sphere.
  // Clamp the second parameter, then project back onto the first span
  // when the minimum lies at either end of the second.
  function separate({ a, b, c, e, reach }) {
    if (
      disjoint(a.x, b.x, c.x, e.x, reach) ||
      disjoint(a.y, b.y, c.y, e.y, reach) ||
      disjoint(a.z, b.z, c.z, e.z, reach)
    )
      return;
    const ux = b.x - a.x,
      uy = b.y - a.y,
      uz = b.z - a.z;
    const vx = e.x - c.x,
      vy = e.y - c.y,
      vz = e.z - c.z;
    let x = a.x - c.x,
      y = a.y - c.y,
      z = a.z - c.z;
    const uu = ux * ux + uy * uy + uz * uz;
    const vv = vx * vx + vy * vy + vz * vz;
    const uv = ux * vx + uy * vy + uz * vz;
    const u = ux * x + uy * y + uz * z;
    const v = vx * x + vy * y + vz * z;
    const det = uu * vv - uv * uv;
    let s = det > 1e-12 ? clamp((uv * v - vv * u) / det) : 0;
    const t = vv > 1e-12 ? clamp((v + uv * s) / vv) : 0;
    if (t === 0 || t === 1) s = uu > 1e-12 ? clamp((uv * t - u) / uu) : 0;
    x += ux * s - vx * t;
    y += uy * s - vy * t;
    z += uz * s - vz * t;
    const length2 = x * x + y * y + z * z;
    if (length2 >= reach * reach) return;
    const length = Math.sqrt(length2);
    let norm = length;
    if (norm < 1e-8) {
      // Exactly crossed axes have no separating vector. Pick their normal
      // or a stable perpendicular for parallel axes and point contacts.
      x = uy * vz - uz * vy;
      y = uz * vx - ux * vz;
      z = ux * vy - uy * vx;
      norm = Math.hypot(x, y, z);
      if (norm < 1e-8) {
        x = Math.abs(ux) > Math.abs(uz) ? -uy : 0;
        y = Math.abs(ux) > Math.abs(uz) ? ux : -uz;
        z = Math.abs(ux) > Math.abs(uz) ? 0 : uy;
        norm = Math.hypot(x, y, z);
        if (norm < 1e-8) return;
      }
    }
    // Equal and opposite corrections at the two contact points. The
    // interpolation weights enter twice in the inverse effective mass.
    const wa = (1 - s) * a.inv,
      wb = s * b.inv,
      wc = (1 - t) * c.inv,
      we = t * e.inv;
    const k = (reach - length) / (norm * ((1 - s) * wa + s * wb + (1 - t) * wc + t * we));
    displace(a, x, y, z, k * wa);
    displace(b, x, y, z, k * wb);
    displace(c, x, y, z, -k * wc);
    displace(e, x, y, z, -k * we);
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

  // A push changes the speed of the whole rider. Apply the reaction to
  // the empty hull and give every joint the same change in velocity.
  function pushOff(r, x, y, z) {
    const f = r.body.separated, d = f.doll;
    const ratio = f.mass * r.body.inverse;
    r.vx -= ratio * x;
    r.heave -= ratio * y;
    r.vz -= ratio * z;
    if (r.jump) r.jumpVelocity = r.heave;
    f.vx += x;
    f.heave += y;
    f.vz += z;
    for (const p of d.n) {
      p.vx += x;
      p.vy += y;
      p.vz += z;
    }
    publish(r, d);
  }

  function release(r, pose, dv, nx, nz, motion) {
    const m = r.body,
      f = m.separated,
      { rig, point } = SeaRace.createCraft;
    const d = (f.doll ??= build(rig));
    f.torso = d.torso;
    d.R = f.torso.body.R;
    d.age = 0;
    d.phase = "flight";
    d.hardLanding = r.inertia?.landingAge === 0 && !!r.inertia.lastLanding?.unsafe;
    d.capsized = !d.hardLanding && !!r.corner?.capsized;
    d.entryBursts = 0;
    d.swimTime = 0;
    d.strokePhase = 0;
    d.grip.tip = 0;
    d.grip.held = false;
    d.bearing = r.yaw;
    d.submerged = false;
    d.nextSplash = 0;
    d.nearby.length = 0;
    for (const s of d.segments) {
      s.hit = null;
      s.wet = 0;
    }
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
    // The impact turns the hull under the rider. Only the remaining
    // supports transmit this change of angular velocity. Preserve the
    // original spin of a stunt even when both hands are off the bars.
    const beforeHit = motion?.spin;
    const shock = d.hardLanding ? r.inertia.lastLanding.normal : dv;
    const loose = beforeHit ? clamp(shock / 12) *
      (1 - .12 * (motion.left + motion.right) - .18 * motion.feet) : 0;
    const spin = B.rotate(m.R, f.wx, f.wy, f.wz, B.vec());
    if (shock > 0) {
      const speed = Math.hypot(spin.x, spin.y, spin.z);
      // The arms cannot lock the whole body to a spinning wreck.
      const gain = (1 - loose) * (speed > 6 ? (6 + 2 * Math.tanh((speed - 6) / 2)) / speed : 1);
      spin.x *= gain;
      spin.y *= gain;
      spin.z *= gain;
      if (loose) {
        const w = B.rotate(m.R, beforeHit.pitchRate, beforeHit.yawRate, beforeHit.bankRate, d.tmp);
        spin.x += loose * w.x;
        spin.y += loose * w.y;
        spin.z += loose * w.z;
      }
    }
    // Retain part of the pre-impact velocity. Transfer the opposite
    // impulse to the bare craft. Bound the kick by dissipated contact work.
    const ratio = f.mass * m.inverse;
    const budget = Math.max(0, m.contactLoss || 0);
    const kick = Math.min(18, 0.63 * dv, Math.sqrt((0.55 * budget) / (f.mass * (1 + ratio))));
    let kx = -nx * kick,
      ky = 0.285 * kick,
      kz = -nz * kick;
    if (!kick && (d.hardLanding || d.capsized)) {
      // The rider rolls off the lower rail as a foot or hand braces.
      // Allow the empty bow to pass alongside instead of driving over
      // the swimmer. On a capsized craft a short push against the rail
      // lets the vest rise beside the hull even when it is stationary.
      const impact = r.inertia.lastLanding;
      const x = Math.cos(r.yaw), z = -Math.sin(r.yaw);
      const v = (f.vx - r.vx) * x + (f.vz - r.vz) * z;
      // On an inverted craft, the rolling deck can be carrying the
      // shoulders back towards the keel. Choose the nearer exit after
      // a short brace instead of amplifying that inward motion.
      const offset = (f.x - r.x) * x + (f.z - r.z) * z;
      const slide = d.capsized ? offset + .1 * v : Math.abs(v) > .4 ? v : 0;
      const side = Math.sign(slide || -m.R[1] || motion?.lean || 1);
      const support = motion ? Math.max(motion.left, motion.right, motion.feet) : 1;
      // Water resistance per kilogram scales with the inverse cube root
      // of mass. Quicker extension helps lighter riders clear the same rail.
      const brace = 1.9 * clamp(Math.cbrt(85 / f.mass), 1, 1.6);
      const relative = support * (d.hardLanding ? Math.min(2.7, .18 * impact.normal) : brace);
      const work = d.hardLanding ? .02 * impact.loss : 125;
      const limit = Math.sqrt(v * v + 2 * (1 + ratio) * work / f.mass);
      const delta = support ? Math.max(0, Math.min(relative, limit) - side * v) / (1 + ratio) : 0;
      kx = x * side * delta;
      kz = z * side * delta;
    }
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
    pushOff(r, kx, ky, kz);
  }

  // Reject distant objects once per tick, then solve only nearby contacts.
  // The deck, moored markers and cargo use the race's live surface heights.
  function nearby(d, r, race, t, sweep) {
    const list = d.nearby;
    list.length = d.sweepCount = d.travel = 0;
    const close = (q, radius) =>
      Math.abs(q.x - r.fallX) < radius + 2.6 && Math.abs(q.z - r.fallZ) < radius + 2.6;
    function mobile(q, radius) {
      const dx = sweep ? q.x - (q.startX ?? q.x) : 0;
      const dz = sweep ? q.z - (q.startZ ?? q.z) : 0;
      if (!close(q, radius + Math.abs(dx) + Math.abs(dz))) return;
      const dy = sweep ? q.hullY - (q.startY ?? q.hullY) : 0;
      if (!q.kind && !q.float) B.axes(q);
      if (!(dx || dy || dz || q.kinematic)) {
        list.push(q);
        return;
      }
      // Interpolate a collision proxy only. Actual impulse recipients stay
      // at their integrated positions, even when two riders hit one buoy.
      const shape = (d.sweeps[d.sweepCount++] ??= {});
      shape.sweptBody = q;
      shape.dx = dx;
      shape.dy = dy;
      shape.dz = dz;
      shape.hull = q.hull;
      shape.body = q.body;
      shape.kind = q.kind;
      shape.float = q.float;
      // Passage walls and traffic have rounded ends. Their broad-phase
      // radius covers their length and must not be used as their beam.
      shape.halfAxis = q.kinematic ? Math.max(0, (q.hull.length - q.hull.beam) * .5) : 0;
      shape.turn = q.kinematic && sweep ? deltaAngle(q.startYaw ?? q.yaw, q.yaw) : 0;
      shape.radius = q.kinematic ? q.hull.beam * .5 : q.radius;
      shape.bottom = q.bottom;
      shape.top = q.top;
      d.travel = Math.max(d.travel, Math.hypot(dx, dy, dz) + Math.abs(shape.turn) * shape.halfAxis);
      list.push(shape);
    }
    for (const q of race.solids ?? []) if (close(q, q.radius)) list.push(q);
    for (const q of race.cargo ?? []) mobile(q, q.radius);
    for (const q of race.route?.walls ?? []) mobile(q, q.radius);
    for (const q of race.route?.motion ?? []) if (!q.hidden) mobile(q, q.radius);
    for (const q of race.buoys ?? []) mobile(q, q.hull.beam * 0.5);
    for (const q of race.racers ?? []) {
      if (q.finishTime != null || (q === r && !d.capsized && d.age < (d.hardLanding ? .04 : .12))) continue;
      mobile(q, q.hull.length * 0.5);
    }
    const ramp = SeaRace.ramps;
    for (const q of race.route?.decks ?? race.track?.ramps ?? []) {
      if (!q || q.hidden || !close(q, 6)) continue;
      const scale = clamp(q.heightScale ?? 1, 0.25, 2);
      const pitch = ramp.pitch(q, t, race.water),
        bank = ramp.roll(q, t, race.water);
      list.push({
        rampShape: q,
        vx: q.vx, vz: q.vz, heave: q.mobile ? q.v : 0,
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
    p.hit = q.sweptBody ?? q;
  }
  function contact(p, q, recess) {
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
      const underside = p.y - q.level + 0.48 + radius;
      if (edge <= 0 || end <= 0 || underside <= 0) return;
      const u = clamp(0.5 + along / length);
      const top = q.level + q.slope * height(u) + q.fore * along + q.side * cross;
      const k = q.slope * Math.tan(slope(u)) + q.fore;
      const inv = 1 / Math.sqrt(1 + k * k + q.side * q.side);
      const up = (top - p.y) * inv + radius;
      if (up <= 0) return;
      if (underside < Math.min(up, edge, end)) push(p, q, 0, -1, 0, underside);
      else if (up <= Math.min(edge, end))
        push(p, q, -inv * (k * a.fx + q.side * a.rx), inv, -inv * (k * a.fz + q.side * a.rz), up);
      else if (edge < end) push(p, q, Math.sign(cross) * a.rx, 0, Math.sign(cross) * a.rz, edge);
      else push(p, q, Math.sign(along) * a.fx, 0, Math.sign(along) * a.fz, end);
      return;
    }
    let x = p.x - q.x,
      y = p.y - q.hullY,
      z = p.z - q.z;
    if (q.kind || q.float) {
      if (q.halfAxis) {
        const u = clamp(x * q.fx + z * q.fz, -q.halfAxis, q.halfAxis);
        x -= q.fx * u;
        z -= q.fz * u;
      }
      const reach = radius + (q.radius ?? q.hull.beam * 0.5),
        h = x * x + z * z;
      if (h >= reach * reach) return;
      const top = (q.top ?? q.hull.beam) + radius - y;
      const bottom = y + radius - (q.bottom ?? (q.body.inverse ? -.33 : -Infinity));
      if (top <= 0 || bottom <= 0) return;
      const dist = Math.sqrt(h),
        depth = reach - dist;
      if (depth >= Math.min(top, bottom)) push(p, q, 0, top < bottom ? 1 : -1, 0, Math.min(top, bottom));
      else if (dist > 1e-8) push(p, q, x / dist, 0, z / dist, depth);
      else if (q.halfAxis) push(p, q, -q.fz, 0, q.fx, depth);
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
    const reach = radius + q.hull.beam * 0.48 - recess;
    const l2 = x * x + y * y + z * z;
    if (l2 >= reach * reach) return;
    const l = Math.sqrt(l2);
    if (l > 1e-8) push(p, q, x / l, y / l, z / l, reach - l);
    else push(p, q, R[3], R[4], R[5], reach);
  }

  // Intersect a limb centreline with a slab expanded by its contact
  // radius. Keep the surviving interval in coordinates along the limb.
  function clip(span, pos, delta, low, high) {
    if (Math.abs(delta) < 1e-10) return pos > low && pos < high;
    const a = (low - pos) / delta,
      b = (high - pos) / delta;
    span.low = Math.max(span.low, Math.min(a, b));
    span.high = Math.min(span.high, Math.max(a, b));
    return span.low < span.high;
  }

  function alongSpan(s, q) {
    const { a, b, radius } = s;
    const dx = b.x - a.x,
      dy = b.y - a.y,
      dz = b.z - a.z;
    s.low = 0;
    s.high = 1;
    if (q.rampShape) {
      const deck = q.rampShape,
        { half, length } = SeaRace.ramps;
      const x = a.x - deck.x,
        z = a.z - deck.z;
      const side = half + radius,
        end = 0.5 * length + radius;
      if (
        !clip(s, x * deck.rx + z * deck.rz, dx * deck.rx + dz * deck.rz, -side, side) ||
        !clip(s, x * deck.fx + z * deck.fz, dx * deck.fx + dz * deck.fz, -end, end)
      )
        return -1;
      // The top is curved. Clip to its chord within this short interval,
      // then test the actual deck normal and height at the contact.
      const u = x * deck.fx + z * deck.fz,
        du = dx * deck.fx + dz * deck.fz;
      const v = x * deck.rx + z * deck.rz,
        dv = dx * deck.rx + dz * deck.rz;
      const h = q.level + q.fore * u + q.side * v;
      const rise = q.fore * du + q.side * dv;
      const h0 = h + q.slope * SeaRace.ramps.height(clamp(0.5 + u / length));
      const h1 = h + rise + q.slope * SeaRace.ramps.height(clamp(0.5 + (u + du) / length));
      if (
        !clip(s, a.y - h0, dy - h1 + h0, -Infinity, radius) ||
        !clip(s, a.y, dy, q.level - 0.48 - radius, Infinity)
      )
        return -1;
      return 0.5 * (s.low + s.high);
    }
    const x = a.x - q.x,
      y = a.y - q.hullY,
      z = a.z - q.z;
    if (q.kind || q.float) {
      const r = radius + (q.radius ?? q.hull.beam * 0.5);
      if (q.halfAxis) {
        // Intersect the limb with the vertical interval, then the strip
        // between the end caps. If the strip misses, try the round ends.
        if (!clip(s, y, dy, q.bottom - radius, q.top + radius)) return -1;
        const low = s.low, high = s.high;
        const u = x*q.fx + z*q.fz, du = dx*q.fx + dz*q.fz;
        if (clip(s, u, du, -q.halfAxis, q.halfAxis) &&
            clip(s, z*q.fx - x*q.fz, dz*q.fx - dx*q.fz, -r, r))
          return .5 * (s.low + s.high);
        const len = dx*dx + dz*dz;
        for (let end = -1; end <= 1; end += 2) {
          const a = x - end*q.halfAxis*q.fx, b = z - end*q.halfAxis*q.fz;
          const t = len > 1e-10 ? -(a*dx + b*dz)/len : .5*(low + high);
          const gap = r*r - (a+t*dx)**2 - (b+t*dz)**2;
          if (gap <= 0) continue;
          const dt = len > 1e-10 ? Math.sqrt(gap/len) : 1;
          const first = Math.max(low,t-dt), last = Math.min(high,t+dt);
          if (first < last) return .5 * (first + last);
        }
        return -1;
      }
      const len = dx * dx + dz * dz;
      if (len < 1e-10) return -1;
      const t = -(x * dx + z * dz) / len;
      const dist2 = (x + t * dx) ** 2 + (z + t * dz) ** 2;
      if (dist2 >= r * r) return -1;
      const half = Math.sqrt((r * r - dist2) / len);
      s.low = Math.max(0, t - half);
      s.high = Math.min(1, t + half);
      if (
        s.low >= s.high ||
        !clip(s, y, dy, q.body.inverse ? -0.33 - radius : -Infinity, (q.top ?? q.hull.beam) + radius)
      )
        return -1;
      return t > s.low && t < s.high ? t : 0.5 * (s.low + s.high);
    }
    // Closest pair of points on the limb and finite keel line.
    const R = q.body.R,
      half = (q.hull.length - q.hull.beam) * 0.5;
    const along = x * R[6] + y * R[7] + z * R[8],
      tilt = dx * R[6] + dy * R[7] + dz * R[8];
    const len = dx * dx + dy * dy + dz * dz;
    if (len < 1e-10) return -1;
    const level = 0.12 + 0.08 * (1 - clamp(Math.abs(along + 0.5 * tilt) / Math.max(0.01, half)));
    const dot = (x - R[3] * level) * dx + (y - R[4] * level) * dy + (z - R[5] * level) * dz;
    const t = clamp((tilt * along - dot) / Math.max(len - tilt * tilt, 1e-10));
    const u = clamp(along + t * tilt, -half, half);
    return (u * tilt - dot) / len;
  }

  function segmentContact(s, q, recess) {
    const { a, b, probe } = s;
    if (a.hit === (q.sweptBody ?? q) && b.hit === a.hit) return;
    const t = alongSpan(s, q);
    if (!(t > 0 && t < 1)) return;
    const u = 1 - t;
    const x = u * a.x + t * b.x,
      y = u * a.y + t * b.y,
      z = u * a.z + t * b.z;
    probe.x = x;
    probe.y = y;
    probe.z = z;
    probe.radius = s.radius;
    probe.hit = null;
    contact(probe, q, recess);
    if (!probe.hit) return;
    // The contact is a linear combination of the two joints. The squared
    // interpolation weights give its inverse effective mass. Transfer the
    // correction and later impulse through the same Jacobian.
    const inv = (u * u) / a.share + (t * t) / b.share;
    const wa = u / (a.share * inv),
      wb = t / (b.share * inv);
    a.x += wa * (probe.x - x);
    a.y += wa * (probe.y - y);
    a.z += wa * (probe.z - z);
    b.x += wb * (probe.x - x);
    b.y += wb * (probe.y - y);
    b.z += wb * (probe.z - z);
    s.hit = probe.hit;
    s.nx = probe.nx;
    s.ny = probe.ny;
    s.nz = probe.nz;
    s.wa = wa;
    s.wb = wb;
    s.t = t;
    s.share = 1 / inv;
  }

  function segmentResponse(s, race, mass) {
    const { a, b, t, wa, wb, hit } = s;
    // Endpoint contacts have already resolved their impact. Do not send
    // a second impulse into the same float from that end of this span.
    if (a.hit === hit || b.hit === hit) return 0;
    const u = 1 - t;
    s.vx = u * a.vx + t * b.vx;
    s.vy = u * a.vy + t * b.vy;
    s.vz = u * a.vz + t * b.vz;
    const x = (s.ux = u * a.ux + t * b.ux),
      y = (s.uy = u * a.uy + t * b.uy),
      z = (s.uz = u * a.uz + t * b.uz);
    respond(s, race, mass);
    a.ux += wa * (s.ux - x);
    a.uy += wa * (s.uy - y);
    a.uz += wa * (s.uz - z);
    b.ux += wb * (s.ux - x);
    b.uy += wb * (s.uy - y);
    b.uz += wb * (s.uz - z);
    return s.share * ((hit.vx || 0) ** 2 + (hit.vz || 0) ** 2 + (hit.heave || 0) ** 2);
  }

  // Both the joint and the middle of the span see their own local flow.
  // The average multiplier across uniformly distributed directions is 1.
  function dragArea(p, vx, vy, vz) {
    const a = p.parent ?? p.a;
    if (!a) return 1;
    const x = p.x - a.x,
      y = p.y - a.y,
      z = p.z - a.z;
    const dot = x * vx + y * vy + z * vz;
    const product = (x * x + y * y + z * z) * (vx * vx + vy * vy + vz * vz);
    return 1 + 0.7 * (1 / 3 - (dot * dot) / Math.max(1e-12, product));
  }

  function solve(d) {
    for (const chain of chains) bend(d, chain);
    for (const pair of d.pairs) separate(pair);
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

  function sample(p, race, t, wave) {
    const w = p.water;
    if (race.water?.sample) race.water.sample(p.x, p.z, t, w, "drift");
    else {
      w.height = SeaRace.weather.height(p.x, p.z, t, wave);
      w.vx = race.sea?.currentX ?? 0;
      w.vz = race.sea?.currentZ ?? 0;
      w.rate = 0;
      w.dx = w.dz = 0;
      w.density = undefined;
    }
  }

  function midpoint(s) {
    const { a, b } = s;
    s.x = 0.5 * (a.x + b.x);
    s.y = 0.5 * (a.y + b.y);
    s.z = 0.5 * (a.z + b.z);
    s.vx = 0.5 * (a.vx + b.vx);
    s.vy = 0.5 * (a.vy + b.vy);
    s.vz = 0.5 * (a.vz + b.vz);
  }

  // Force in excess of free fall, integrated implicitly in the local flow.
  // Multiply by the allocated mass fraction here, then divide by the real
  // joint mass only once all contributing samples have been accumulated.
  function waterImpulse(p, d, m, f, h) {
    const w = p.water,
      vest = p.vest;
    const wet = clamp((w.height - p.y + p.radius + vest) / (2 * p.radius + 0.32 * vest));
    p.ix = p.iy = p.iz = 0;
    if (wet > 0) {
      const vx = p.vx - (w.vx ?? 0),
        vy = p.vy - (w.rate ?? 0),
        vz = p.vz - (w.vz ?? 0);
      if (!f.inWater) {
        f.inWater = true;
        d.phase = "entry";
      }
      if (!p.wet && d.phase === "entry" && d.entryBursts < 4 && d.age >= d.nextSplash) {
        // Closing speed through a moving, sloped surface. Tangential
        // motion makes a fan, but cannot create a crown on its own.
        const dx = w.dx ?? 0, dz = w.dz ?? 0;
        const normal = Math.max(0, (dx * p.vx + dz * p.vz - vy) / Math.sqrt(1 + dx * dx + dz * dz));
        const energy = 0.5 * f.mass * p.waterShare *
          (normal ** 2 + .32 * clamp(normal / 1.5) * (vx * vx + vz * vz));
        if (energy > Math.max(1, d.splashEnergy)) {
          d.splashEnergy = energy;
          Object.assign(d.splash, {
            kind: "entry",
            x: p.x,
            y: w.height,
            z: p.z,
            vx,
            vy,
            vz,
            normal,
            currentX: w.vx ?? 0,
            currentZ: w.vz ?? 0,
            gain: clamp(Math.sqrt(energy) / 16),
          });
        }
      }
      const lift = (p.buoyancy * (w.density ?? m.water_density)) / m.swimmerDensity;
      const drag = f.drag * Math.sqrt(vx * vx + vy * vy + vz * vz) * p.drag * dragArea(p, vx, vy, vz);
      const lateral = h * wet * (drag + m.floating_rider_drag);
      const vertical = h * wet * (drag + f.damping * (0.81 - 0.41 * clamp(vy / 0.15, -1, 1)));
      const scale = (-p.waterShare * lateral) / (1 + lateral);
      p.ix = vx * scale;
      p.iz = vz * scale;
      p.iy = (p.waterShare * (h * wet * m.gravity * lift - (vy - h * m.gravity) * vertical)) / (1 + vertical);
    }
    p.wet = wet;
  }

  function step(r, race, wave, dt, sweep = false) {
    const m = r.body,
      f = m.separated,
      d = f.doll;
    if (!(dt > 0 && f.mass > 0 && d)) return;
    const t = race.time + 3;
    r.riderSplash = null;
    nearby(d, r, race, t, sweep);
    // Sample the flow at each body part once per fixed tick. Within that
    // tick integrate partial immersion and contact at a shorter time step.
    const freeboard = clamp(m.floating_rider_height, 0, 0.32);
    const bias = clamp(m.floating_rider_height * 2.7, 0, 1.1);
    let fastest = 0;
    for (let i = 0; i < d.n.length; i++) {
      const p = d.n[i],
        jacket = i >= 2 && i <= 5;
      sample(p, race, t, wave);
      p.vest = jacket ? freeboard : 0;
      // Preserve the total volume of jacket, helmet and limbs.
      p.buoyancy = 1 + (jacket ? bias : i === 6 ? 0.18 : (-bias * 32 - 0.18 * 8) / 60);
      p.drag = i >= 7 ? 1.38 : 1;
      fastest = Math.max(fastest, p.vx * p.vx + p.vy * p.vy + p.vz * p.vz);
    }
    const chest = d.n[4];
    d.rippleReady = false;
    if (d.n[6].wet > .5) d.submerged = true;
    if (d.phase === "entry" && chest.wet > .2 && chest.vy - (chest.water.rate ?? 0) > -.65) {
      d.phase = "rise";
    }
    if (d.phase === "rise" || d.swimTime) SeaRace.riderLoad.swim(d, dt, r, r.remountAt - race.time);
    else SeaRace.riderLoad.brace(d, m.gravity, dt);
    for (const s of d.segments) {
      midpoint(s);
      sample(s, race, t, wave);
      s.vest = 0;
      s.buoyancy = 0.5 * (s.a.buoyancy + s.b.buoyancy);
      s.drag = 0.5 * (s.a.drag + s.b.drag);
    }
    const steps = clamp(Math.ceil((Math.sqrt(fastest) * dt + d.travel) / 0.075), 2, 8);
    const h = dt / steps;
    d.splashEnergy = 0;
    for (let k = 0; k < steps; k++) {
      let cx = 0,
        cy = 0,
        cz = 0;
      let moving = 0,
        external = false, hullOnly = true;
      for (const p of d.n) waterImpulse(p, d, m, f, h);
      for (const s of d.segments) {
        if (k) midpoint(s);
        waterImpulse(s, d, m, f, h);
        s.a.ix += 0.5 * s.ix;
        s.b.ix += 0.5 * s.ix;
        s.a.iy += 0.5 * s.iy;
        s.b.iy += 0.5 * s.iy;
        s.a.iz += 0.5 * s.iz;
        s.b.iz += 0.5 * s.iz;
      }
      for (const p of d.n) {
        p.vx += p.ix / p.share;
        p.vy += p.iy / p.share - h * m.gravity;
        p.vz += p.iz / p.share;
        cx += p.share * p.vx;
        cy += p.share * p.vy;
        cz += p.share * p.vz;
        p.hit = null;
        p.x0 = p.x;
        p.y0 = p.y;
        p.z0 = p.z;
        p.x += p.vx * h;
        p.y += p.vy * h;
        p.z += p.vz * h;
      }
      const remaining = (steps - k - 1) / steps;
      for (let i = 0; i < d.sweepCount; i++) {
        const q = d.sweeps[i];
        q.x = q.sweptBody.x - remaining * q.dx;
        q.hullY = q.sweptBody.hullY - remaining * q.dy;
        q.z = q.sweptBody.z - remaining * q.dz;
        if (q.halfAxis) {
          const yaw = q.sweptBody.yaw - remaining * q.turn;
          q.fx = Math.sin(yaw);
          q.fz = Math.cos(yaw);
        }
      }
      for (const s of d.segments) s.hit = null;
      // The legs start inside the footwells. When the deck is already
      // underwater, close those recesses gradually as the rider rolls
      // out. Switching on the whole capsule at once can flip the torso.
      const recess = d.capsized ? r.hull.beam * .36 * clamp(1 - d.age / .20) : 0;
      for (let iteration = 0; iteration < 7; iteration++) {
        solve(d);
        for (const q of d.nearby) {
          const gap = (q.sweptBody ?? q) === r ? recess : 0;
          for (const p of d.n) contact(p, q, gap);
          for (const s of d.segments) segmentContact(s, q, gap);
        }
      }
      for (const p of d.n) {
        p.ux = (p.x - p.x0) / h;
        p.uy = (p.y - p.y0) / h;
        p.uz = (p.z - p.z0) / h;
        if (p.hit) {
          external = true;
          if (p.hit !== r) hullOnly = false;
          respond(p, race, f.mass);
          // A moving obstacle can do work. Limit the energy introduced
          // when a craft has already overlapped a limb at the start of a tick.
          moving += p.share * ((p.hit.vx || 0) ** 2 + (p.hit.vz || 0) ** 2 + (p.hit.heave || 0) ** 2);
        }
      }
      for (const s of d.segments) {
        if (!s.hit) continue;
        external = true;
        if (s.hit !== r) hullOnly = false;
        moving += segmentResponse(s, race, f.mass);
      }
      // Internal constraints can dissipate relative motion, but cannot
      // brake the centre of mass. Only obstacles exchange momentum here.
      // The rider and deck can still be travelling together when contact
      // resumes. Their shared speed cannot power a second launch. Bound
      // the correction by the incoming motion relative to the deck.
      if (external && hullOnly) {
        cx = r.vx;
        cy = r.jump ? r.jumpVelocity : r.heave;
        cz = r.vz;
        moving = 0;
      } else if (external) cx = cy = cz = 0;
      let incoming = 0,
        outgoing = 0;
      for (const p of d.n) {
        incoming += p.share * ((p.vx - cx) ** 2 + (p.vy - cy) ** 2 + (p.vz - cz) ** 2);
        outgoing += p.share * ((p.ux - cx) ** 2 + (p.uy - cy) ** 2 + (p.uz - cz) ** 2);
      }
      const limit = incoming + moving;
      const scale = outgoing > limit ? Math.sqrt(limit / outgoing) : 1;
      for (const p of d.n) {
        p.vx = cx + (p.ux - cx) * scale;
        p.vy = cy + (p.uy - cy) * scale;
        p.vz = cz + (p.uz - cz) * scale;
      }
      if (f.inWater) waterBrake(d, h);
      d.age += h;
    }
    if (d.splashEnergy) {
      const s = (r.riderSplash = d.splash);
      race.water?.impact?.(s.x, s.z, t, d.splashEnergy, s.vx, s.vz, "impact");
      d.entryBursts++;
      d.nextSplash = d.age + 0.095;
    } else if (d.rippleReady) r.riderSplash = d.ripple;
    publish(r, d);
  }
  return { release, step, pushOff, jacketSpin, chains, headLength };
})();
