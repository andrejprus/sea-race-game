"use strict";

// Relative rider motion on deck, during release and in the water.
SeaRace.riderLoad = (() => {
  const { clamp } = SeaRace.math;
  const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t));

  function reset(m) {
    m.priorRider = null;
    m.legCompression = m.legRate = m.balanceLoss = 0;
    m.swayX = m.swayZ = m.swayRateX = m.swayRateZ = 0;
  }

  // Keep the controls and seat offsets from the start of this tick. Build
  // the extra skeleton only on ejection, never per racer on a normal tick.
  function remember(b, dt) {
    if (b.fallen || !b.body.payload) return;
    const p = b.body.priorRider ??= {};
    p.dt = dt;
    p.steer = b.steer;
    p.lean = b.lean;
    p.slip = b.slip;
    p.speed = b.speed;
    p.drift = b.drift;
    p.turbo = b.turbo;
    p.jump = b.jump;
    p.jumpVelocity = b.jumpVelocity;
    p.bucket = b.bucket;
    p.massSide = b.massSide;
    p.massRise = b.massRise;
    p.massForward = b.massForward;
    p.massTuck = b.massTuck;
    p.freeLeft = b.freeLeft;
    p.freeRight = b.freeRight;
    p.freeFeet = b.freeFeet;
    p.handPush = b.handPush;
    p.footPush = b.footPush;
    p.pushX = b.pushX;
    p.pushY = b.pushY;
    p.pushZ = b.pushZ;
    p.recoil = b.recoil;
  }

  function release(b, time) {
    const p = b.body.priorRider;
    const result = {
      left: 1 - b.freeLeft, right: 1 - b.freeRight, feet: 1 - b.freeFeet,
      lean: b.massSide / (b.body.rider_lean_side_limit || 1),
    };
    if (!(p?.dt > 0)) return result;
    const previous = { ...p, id: b.id, seat: b.body.seat };
    // The upper body is integrated after contact. Reconstruct the start
    // of its motion from the live springs, independently of display FPS.
    if (b.rise != null) {
      previous.rise = p.massRise;
      for (const key of SeaRace.riding.fields) {
        if (key !== "rise") previous[key] = b[key] - p.dt * b[key + "Rate"];
      }
    }
    result.previous = SeaRace.riding.pose(previous, time - p.dt);
    result.dt = p.dt;
    return result;
  }

  // The two shoulders can approach the water at different speeds in a roll.
  // Pull along each pair's line of centres so the impulse and torque cancel.
  function brace(d, gravity, dt) {
    const ready = smooth((d.age - 0.1) / 0.1);
    if (!ready || d.n[4].wet) return;
    // Both arms read the same initial neck velocity, regardless of order.
    const neck = d.n[5];
    const { vx, vy, vz } = neck;
    // Let contact take over even if only the middle of a limb caught a crest.
    for (const span of d.segments) span.b.blocked = span.wet > 0 || !!span.hit;
    for (const { root, joint, tip, arm } of SeaRace.ragdoll.chains) {
      const a = d.n[root], b = d.n[joint], c = d.n[tip];
      if (a.wet || b.wet || c.wet || a.hit || b.hit || c.hit || b.blocked || c.blocked) continue;
      const w = a.water, dx = w.dx ?? 0, dz = w.dz ?? 0;
      const closing = (w.rate ?? 0) + dx * a.vx + dz * a.vz - a.vy;
      const gap = a.y - a.radius - w.height;
      if (closing <= 0 || gap <= 0) continue;
      const time = (2 * gap) / (closing + Math.sqrt(closing * closing + 2 * gravity * gap));
      const soon = smooth((0.38 - time) / 0.2) * smooth(closing / 1.5);
      if (!soon) continue;
      // +Z is the front of the jacket. Guard the face only when it is
      // turning into the wave. The knees can flex even on a sideways fall.
      const facing = (dx * d.R[6] - d.R[7] + dz * d.R[8]) / Math.sqrt(1 + dx * dx + dz * dz);
      const strength = ready * soon * (arm ? smooth((facing - 0.05) / 0.65) : smooth(facing + 0.55));
      if (!strength) continue;
      const anchor = arm ? neck : a;
      const x = c.x - anchor.x, y = c.y - anchor.y, z = c.z - anchor.z;
      const length = Math.sqrt(x * x + y * y + z * z);
      const slack = arm ? 0.3 : 0.405;
      if (length <= slack) continue;
      const rate = ((c.vx - (arm ? vx : a.vx)) * x + (c.vy - (arm ? vy : a.vy)) * y +
        (c.vz - (arm ? vz : a.vz)) * z) / length;
      const pull = clamp(240 * (length - slack) + 22 * rate, 0, arm ? 48 : 30);
      const amount = (strength * pull * dt) / length;
      const reaction = amount * c.share / anchor.share;
      c.vx -= x * amount;
      c.vy -= y * amount;
      c.vz -= z * amount;
      anchor.vx += x * reaction;
      anchor.vy += y * reaction;
      anchor.vz += z * reaction;
    }
  }

  // A short recovery stroke after the vest enters the water. Drives act
  // in jacket space. They exchange momentum with the torso, leaving lift
  // and translation to the existing buoyancy, drag and contact solver.
  function swim(d, dt) {
    d.swimTime += dt;
    const t = d.swimTime;
    const effort = smooth((t - 0.1) / 0.25) * smooth((2.8 - t) / 0.65);
    if (!effort || !d.n[4].wet) return;
    const B = SeaRace.balance, R = d.R, q = d.tmp;
    const torso = d.torso;
    const chest = d.n[4], water = chest.water;
    const speed = Math.hypot(chest.vx - (water.vx ?? 0), chest.vy - (water.rate ?? 0),
      chest.vz - (water.vz ?? 0));
    const strength = effort * smooth((5 - speed) / 3) * smooth(chest.wet / 0.35);
    if (!strength) return;

    // Measure the jacket's spin so damping only slows motion at the joint.
    let mx = 0, my = 0, mz = 0;
    for (const p of d.core) {
      B.unrotate(R, p.vx, p.vy, p.vz, q);
      mx += p.share * (p.ry * q.z - p.rz * q.y);
      my += p.share * (p.rz * q.x - p.rx * q.z);
      mz += p.share * (p.rx * q.y - p.ry * q.x);
    }
    const { x: wx, y: wy, z: wz } = B.product(torso.body.invI, mx, my, mz, q);
    let fx = 0, fy = 0, fz = 0;
    mx = my = mz = 0;
    function reach(root, tip, x, y, z, rate, limit, gain) {
      const a = d.n[root], p = d.n[tip];
      if (!gain || a.hit || p.hit) return;
      const { x: u, y: v, z: w } = B.unrotate(R, p.x - a.x, p.y - a.y, p.z - a.z, q);
      B.unrotate(R, p.vx - a.vx, p.vy - a.vy, p.vz - a.vz, q);
      const ax = rate * (rate * (x - u) - 1.6 * (q.x - wy * w + wz * v));
      const ay = rate * (rate * (y - v) - 1.6 * (q.y - wz * u + wx * w));
      const az = rate * (rate * (z - w) - 1.6 * (q.z - wx * v + wy * u));
      const k = dt * strength * gain * limit / Math.max(limit, Math.hypot(ax, ay, az));
      B.rotate(R, k * ax, k * ay, k * az, q);
      p.vx += q.x;
      p.vy += q.y;
      p.vz += q.z;
      const j = p.share * k;
      fx -= j * ax;
      fy -= j * ay;
      fz -= j * az;
      mx -= j * ((v + a.ry) * az - (w + a.rz) * ay);
      my -= j * ((w + a.rz) * ax - (u + a.rx) * az);
      mz -= j * ((u + a.rx) * ay - (v + a.ry) * ax);
    }

    // Lift the chin as the front of the jacket pitches into the surface.
    const tilt = clamp(0.13 - 0.85 * R[7], -0.12, 0.75);
    const length = SeaRace.ragdoll.headLength;
    reach(5, 6, 0, length * Math.cos(tilt), -length * Math.sin(tilt), 17, 18, 1);
    for (const span of d.segments) span.b.blocked = !!span.hit;
    for (const { root, joint, tip, arm, side } of SeaRace.ragdoll.chains) {
      const elbow = d.n[joint], end = d.n[tip];
      if (elbow.hit || elbow.blocked || end.blocked) continue;
      const wet = smooth((elbow.wet + end.wet) / 0.7);
      if (arm) {
        const phase = 7 * t + side * 0.52;
        const sweep = Math.sin(phase), press = Math.cos(phase);
        reach(root, tip, side * (0.32 - 0.19 * sweep), -0.2 + 0.12 * press,
          0.34 + 0.1 * sweep, 13, 30, wet);
      } else {
        const kick = side * Math.sin(10 * t);
        reach(root, tip, side * 0.09, -0.74 + 0.07 * kick, 0.22 * kick, 10, 21, wet);
      }
    }
    // Apply the combined opposite impulse and moment as one rigid motion.
    B.product(torso.body.invI, mx, my, mz, q);
    const { x, y, z } = q;
    for (const p of d.core) {
      B.rotate(R, fx / d.mass + y * p.rz - z * p.ry, fy / d.mass + z * p.rx - x * p.rz,
        fz / d.mass + x * p.ry - y * p.rx, q);
      p.vx += q.x;
      p.vy += q.y;
      p.vz += q.z;
    }
  }

  function collision(b, jx, jy, jz) {
    const m = b.body;
    if (b.fallen || !m.payload) return;
    // The pilot initially carries on in the old direction. Resolve the
    // full impulse in deck coordinates, including a blow to the bow/stern.
    const j = SeaRace.balance.unrotate(m.R, jx, jy, jz, m.tmp);
    const gain = m.inverse / m.shock_velocity;
    const severity = clamp(Math.hypot(j.x, j.z) * gain);
    m.balanceLoss = clamp(m.balanceLoss + severity * severity);
    const rate = m.rider_shock * 11;
    m.swayRateX = clamp(m.swayRateX - rate * j.x * gain, -rate, rate);
    m.swayRateZ = clamp(m.swayRateZ - rate * j.z * gain, -rate, rate);
  }

  function land(b, deltaV, alignment) {
    const m = b.body;
    if (b.fallen || deltaV <= 0) return;
    // Only the component normal to the platform closes the knee joint.
    const load = clamp(deltaV * alignment / m.rider_heave_scale);
    m.legRate = Math.min(3.2, m.legRate + 72 * m.rider_squat * load);
    m.balanceLoss = clamp(m.balanceLoss + load * m.landingRisk);
  }

  function step(b, dt, load) {
    const m = b.body, air = b.freeY != null;
    const { spring } = SeaRace.motion;
    // A fast roll with little remaining support can also break balance.
    // Keep an intentional roll in flight independent of the water response.
    const risk = air || b.onRamp ? 0 : b.corner.capsizeRisk;
    const loss = risk * clamp(1 - m.stability);
    m.balanceLoss += (loss - m.balanceLoss) * -Math.expm1(-dt * (loss > m.balanceLoss ? 9 : 3.6));
    if (m.balanceLoss < 1e-5) m.balanceLoss = 0;
    const counter = m.rider_lean_side_limit * Math.sin(b.bank) * loss;
    spring(m, "swayX", "swayRateX", counter, 11, .48, 65, dt);
    spring(m, "swayZ", "swayRateZ", 0, 11, .58, 65, dt);
    spring(m, "legCompression", "legRate", air ? 0 : m.rider_squat * load, 17, .74, 100, dt);
    if (m.legCompression < 0 || m.legCompression > .105) {
      m.legCompression = clamp(m.legCompression, 0, .105);
      m.legRate = 0;
    }
    // Extend off the lip and again before entry. A short skip does not
    // leave enough time to group. The flight estimate follows the waves.
    return air ? smooth(b.airTime / .25) * smooth(m.flightTime / m.control_window) : 0;
  }
  return { reset, remember, release, brace, swim, collision, land, step };
})();
