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
    p.pitchRate = b.pitchRate;
    p.bankRate = b.bankRate;
    p.yawRate = b.yawRate;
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
    // Speed and boost also pose the shoulders. An impact can cut both
    // instantly, but that change of input is not a muscular velocity.
    // Keep the actual joint springs and the release of each support.
    const prior = (key, rate) => b[key] + clamp(p[key] - b[key], -rate * p.dt, rate * p.dt);
    previous.speed = prior("speed", 15);
    previous.turbo = prior("turbo", 3);
    previous.slip = prior("slip", 14);
    previous.drift = prior("drift", 4);
    result.spin = p;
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
      // On a side entry the lower arm comes in first. Keep the high arm
      // free to balance and let a back-first fall settle onto the jacket.
      const side = root % 2 ? -1 : 1;
      const low = side * (dx * d.R[0] - d.R[1] + dz * d.R[2]) / Math.sqrt(1 + dx * dx + dz * dz);
      const guard = Math.max(smooth((facing - .05) / .65), .78 * smooth((low - .18) / .68));
      const strength = ready * soon * (arm ? guard : smooth(facing + .55 + .22 * low));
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

  // Aim for the nearest point of the hull's centre line. Shorten the
  // last pull progressively, leaving room for the helmet and bent elbow.
  function approach(d, r) {
    const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw);
    const x = r.x - r.fallX, z = r.z - r.fallZ;
    const half = .5 * (r.hull.length - r.hull.beam);
    const along = clamp(x * fx + z * fz, -half, half);
    const dx = x - along * fx, dz = z - along * fz;
    const distance = Math.hypot(dx, dz);
    const gap = distance - r.hull.beam * .5;
    if (gap > 0) d.bearing = Math.atan2(dx, dz);
    if (d.phase === "rise") {
      const head = d.n[6];
      // Under an overturned hull, sweep out past the nearest rail first.
      // Trying to rise vertically here pins the helmet against the deck.
      if (head.y < head.water.height && gap < .28) {
        if (distance > .025) d.bearing = Math.atan2(-dx, -dz);
        return smooth((.28 - gap) / .32);
      }
      if (head.y < head.water.height || d.R[4] < .05) return 0;
      if (d.submerged) ripple(d, head, "surface", .28);
    }
    // Hysteresis keeps a rocking craft from restarting the kick.
    d.phase = gap < (d.phase === "tread" ? .79 : .61) ? "tread" : "swim";
    return d.phase === "swim" ? smooth((gap - .53) / .67) : 0;
  }

  // Find a reachable place for one palm. Track the nearest station during
  // the reach, then keep the same point in hull coordinates while in touch.
  // This is a joint target, never a constraint towing the rider along.
  function braceAtRail(d, r, facing) {
    const g = d.grip, B = SeaRace.balance, q = d.tmp;
    const heldTip = g.held ? g.tip : 0, heldZ = g.rail.z;
    const head = d.n[6], R = r.body.R;
    if (d.phase !== "tread" || facing < .72 || d.R[4] < .45 || head.wet > .22 ||
      Math.abs(R[4]) < .8 || r.jump > 0) return 0;
    const rail = SeaRace.createCraft.rails[r.vehicle % 3];
    const { upperArm, forearm } = SeaRace.createCraft.rig;
    let best = Infinity, chosen = 0;
    for (const { root, joint, tip, arm, side: hand } of SeaRace.ragdoll.chains) {
      if (!arm) continue;
      const a = d.n[root], elbow = d.n[joint], end = d.n[tip];
      if (a.hit || elbow.hit || elbow.blocked || end.blocked || (end.hit && end.hit !== r)) continue;
      const keep = heldTip === tip;
      B.local(r, a, q);
      const side = Math.sign(q.x);
      if (Math.abs(q.x) < .5) continue;
      // When the shoulders are close, spread the support out along the
      // rail instead of folding the wrist directly under the shoulder.
      const along = hand * (d.R[0] * R[6] + d.R[1] * R[7] + d.R[2] * R[8]);
      const reach = Math.abs(q.x) - r.hull.beam * .5;
      const spread = .23 * along * smooth((.6 - reach) / .32);
      const z = keep ? heldZ : clamp(q.z + spread, rail[0].z, rail.at(-1).z);
      let i = 1;
      while (rail[i].z < z) i++;
      const lo = rail[i - 1], hi = rail[i], t = (z - lo.z) / (hi.z - lo.z);
      const pad = SeaRace.createCraft.palmDepth(d.R, elbow, end, hand, R, side);
      const x = side * (lo.x + t * (hi.x - lo.x) + pad);
      const y = lo.y + t * (hi.y - lo.y);
      const distance = Math.hypot(x - q.x, y - q.y, z - q.z);
      // Do not exchange hands as the shoulders roll on successive waves.
      const score = keep ? 0 : Math.abs(distance - .36) - (g.tip === tip ? .13 : 0);
      if (distance < .17 || distance > upperArm + forearm - .012 || score >= best) continue;
      // Include roll and pitch at the rail. A passing or tumbling craft
      // must not catch the swimmer by the wrist.
      const c = r.body.center, u = x - c.x, v = y - c.y, w = z - c.z;
      B.rotate(R, r.yawRate * w - r.bankRate * v, r.bankRate * u - r.pitchRate * w,
        r.pitchRate * v - r.yawRate * u, q);
      const vx = q.x + r.vx, vy = q.y + r.heave, vz = q.z + r.vz;
      if (Math.hypot(vx - r.fallVX, vy - r.fallVY, vz - r.fallVZ) > 1.25) continue;
      B.world(r, B.point(q, x, y, z), q);
      const height = q.y - end.water.height;
      if (height < -.08 || height > .44) continue;
      best = score;
      chosen = tip;
      g.error = Math.hypot(q.x - end.x, q.y - end.y, q.z - end.z);
      g.held = g.error < (keep ? .055 : .027);
      B.point(g.rail, x, y, z);
      B.point(g.velocity, vx, vy, vz);
      B.unrotate(d.R, q.x - a.x, q.y - a.y, q.z - a.z, g.target);
    }
    return chosen;
  }

  function ripple(d, p, kind, gain) {
    const w = p.water;
    d.rippleReady = true;
    Object.assign(d.ripple, {
      kind, gain, x: p.x, y: w.height, z: p.z,
      vx: p.vx - (w.vx ?? 0), vy: p.vy - (w.rate ?? 0), vz: p.vz - (w.vz ?? 0),
      currentX: w.vx ?? 0, currentZ: w.vz ?? 0,
    });
  }

  // The arms scull to turn the shoulders, the vest rights the trunk.
  // Distribute the couple about the centre of the immersed mass so
  // righting alone can't pull the rider towards the craft.
  function paddle(d, dt, drive, push, lift, wx, wy, wz) {
    const R = d.R, q = d.tmp;
    const yaw = Math.atan2(-R[2], R[0]), fx = Math.sin(yaw), fz = Math.cos(yaw);
    const tilt = Math.atan2(-R[7], R[4]), roll = Math.asin(clamp(R[1], -1, 1));
    const turn = SeaRace.math.deltaAngle(yaw, d.bearing);
    const w = d.n[4].water;
    const slope = fx * (w.dx ?? 0) + fz * (w.dz ?? 0);
    const pitch = .37 + .56 * drive - clamp(slope, -.25, .25);
    SeaRace.balance.rotate(R, wx, wy, wz, q);
    // A back-first entry needs a stronger righting stroke. The vest
    // has already lifted the shoulders, but the hips still trail in
    // front. Sweep the feet underneath before starting a long pull.
    const righting = smooth(R[7] / .62) * smooth((R[4] + .88) / .64);
    const ax = clamp(44 * (pitch - tilt) - 11 * (q.x * fz - q.z * fx), -21, 21 + 31 * righting);
    let ay = clamp(12 * (clamp(5 * turn, -3.2, 3.2) - q.y), -28, 28);
    const az = clamp(-61 * roll - 14 * (q.x * fx + q.z * fz), -24, 24);
    let x = ax * fz + az * fx, z = az * fz - ax * fx;
    if (d.capsized && d.phase === "rise" && drive) {
      // When upside down yaw is ambiguous. Roll the shoulders towards the
      // open side before trying to lift the head into the hull. The couple
      // is the cross product of jacket up and the outward, rising stroke.
      const ux = .94 * Math.sin(d.bearing), uz = .94 * Math.cos(d.bearing);
      const turnX = 56 * (R[4] * uz - R[5] * .34) - 11 * q.x;
      const turnY = 56 * (R[5] * ux - R[3] * uz) - 11 * q.y;
      const turnZ = 56 * (R[3] * .34 - R[4] * ux) - 11 * q.z;
      x += drive * (clamp(turnX, -32, 32) - x);
      ay += drive * (clamp(turnY, -32, 32) - ay);
      z += drive * (clamp(turnZ, -32, 32) - z);
    }
    let m = 0, cx = 0, cy = 0, cz = 0;
    for (const p of d.n) {
      if (p.hit || p.blocked) continue;
      const weight = p.wet * p.share;
      m += weight;
      cx += weight * p.x;
      cy += weight * p.y;
      cz += weight * p.z;
    }
    if (m < .12) return;
    cx /= m;
    cy /= m;
    cz /= m;
    const thrust = Math.min(7.5, push) * drive;
    const tx = thrust * Math.sin(d.bearing), tz = thrust * Math.cos(d.bearing);
    const ty = Math.min(4, lift);
    for (const p of d.n) {
      if (!p.wet || p.hit || p.blocked) continue;
      const a = p.x - cx, b = p.y - cy, c = p.z - cz;
      const h = dt * p.wet;
      p.vx += h * (tx + ay * c - z * b);
      p.vy += h * (ty + z * a - x * c);
      p.vz += h * (tz + x * b - ay * a);
    }
  }

  // Drives in jacket space exchange momentum with the torso. Only an
  // immersed stroke can push against the water and produce propulsion.
  function swim(d, dt, r, remaining = SeaRace.mass.arcade.remountTime - d.swimTime) {
    d.swimTime += dt;
    const t = d.swimTime;
    // Ease out of the last pull for pickup. If the recovery lane is
    // occupied, float on the vest while the game looks for a clear slot.
    const effort = smooth((t - .05) / .23) * smooth(remaining / .22);
    const B = SeaRace.balance, R = d.R, q = d.tmp;
    const torso = d.torso;
    const chest = d.n[4], water = chest.water;
    const speed = Math.hypot(chest.vx - (water.vx ?? 0), chest.vy - (water.rate ?? 0),
      chest.vz - (water.vz ?? 0));
    const strength = effort * smooth((5 - speed) / 3) * smooth(chest.wet / 0.35);
    if (!strength) {
      d.grip.tip = 0;
      d.grip.held = false;
      return;
    }
    const drive = r ? approach(d, r) : 0;
    const towardX = Math.sin(d.bearing), towardZ = Math.cos(d.bearing);
    // Scull while turning, then lengthen the stroke in the new direction.
    const facing = towardZ * R[0] - towardX * R[2];
    const reachScale = drive * smooth(facing);
    for (const span of d.segments) span.b.blocked = !!span.hit;
    const grip = d.grip;
    grip.tip = r && remaining > .18 ? braceAtRail(d, r, facing) : 0;
    if (!grip.tip) grip.held = false;
    const last = d.strokePhase;
    const cycle = d.phase === "rise" && !drive && !last ? 0 : (last + dt * strength / 1.12) % 1;
    d.strokePhase = cycle;
    const extend = smooth(cycle / .21);
    const catchWater = smooth((cycle - .21) / .24);
    const pull = smooth((cycle - .45) / .26);
    const gather = smooth((cycle - .71) / .29);
    const fold = smooth((cycle - .35) / .31) - smooth((cycle - .66) / .22);
    const kick = smooth((cycle - .58) / .17) - smooth((cycle - .75) / .25);
    let push = 0, lift = 0;

    // Measure the jacket's spin so damping only slows motion at the joint.
    const { x: wx, y: wy, z: wz } = SeaRace.ragdoll.jacketSpin(d);
    let fx = 0, fy = 0, fz = 0;
    let mx = 0, my = 0, mz = 0;
    function reach(root, tip, x, y, z, rate, limit, gain) {
      const a = d.n[root], p = d.n[tip];
      if (!gain || a.hit || (p.hit && tip !== grip.tip)) return;
      const { x: u, y: v, z: w } = B.unrotate(R, p.x - a.x, p.y - a.y, p.z - a.z, q);
      if (tip === grip.tip) {
        // Dampen slip against the moving rail, not the turning jacket.
        const rail = grip.velocity;
        B.unrotate(R, p.vx - rail.x, p.vy - rail.y, p.vz - rail.z, q);
      } else {
        B.unrotate(R, p.vx - a.vx, p.vy - a.vy, p.vz - a.vz, q);
        q.x = q.x - wy * w + wz * v;
        q.y = q.y - wz * u + wx * w;
        q.z = q.z - wx * v + wy * u;
      }
      const ax = rate * (rate * (x - u) - 1.6 * q.x);
      const ay = rate * (rate * (y - v) - 1.6 * q.y);
      const az = rate * (rate * (z - w) - 1.6 * q.z);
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
    const tilt = clamp(.09 - .89 * R[7], -.12, .75);
    const length = SeaRace.ragdoll.headLength;
    reach(5, 6, 0, length * Math.cos(tilt), -length * Math.sin(tilt), 17, 18, 1);
    for (const { root, joint, tip, arm, side } of SeaRace.ragdoll.chains) {
      const a = d.n[root], elbow = d.n[joint], end = d.n[tip];
      if (tip === grip.tip) {
        const { x, y, z } = grip.target;
        // Stiffen the wrist as the palm meets the rail. The other hand
        // still sculls. This arm can neither generate thrust nor a splash.
        const rate = 25 + 13 * smooth((.19 - grip.error) / .14);
        reach(root, tip, x, y, z, rate, 45, 1);
        continue;
      }
      if (a.hit || elbow.hit || elbow.blocked || end.blocked || end.hit) continue;
      const wet = smooth((elbow.wet + end.wet) / 0.7);
      const phase = cycle * 2 * Math.PI + side * .43;
      if (arm) {
        // Head-up breaststroke. Reach together, sweep wide, draw under
        // the shoulders and fold back in. Keep the catch near the surface.
        const out = -.09 - .03 * extend + .46 * catchWater - .13 * pull - .30 * gather;
        const front = .23 + .36 * extend - .16 * catchWater - .39 * pull + .19 * gather;
        const depth = .12 - .10 * extend + .05 * catchWater + .11 * pull - .06 * gather;
        const v = (1 - reachScale) * (.28 + .11 * Math.cos(phase)) + reachScale * front;
        const h = clamp(a.water.height - a.y - depth, -.34, .1);
        const lateral = reachScale * out + (1 - reachScale) * (.18 - .22 * Math.sin(phase));
        reach(root, tip, side * lateral, R[4] * h - R[7] * v, R[4] * v + R[7] * h, 22, 56, wet);
        const at = side > 0 ? .35 : .47;
        if (last < at && cycle >= at && end.wet && end.y > end.water.height - .26 &&
          d.n[6].wet < .5) ripple(d, end, "stroke", .14 + .09 * drive);
      } else {
        // Recover the heels during the pull, then snap out and together
        // just before the hands stretch into the next glide.
        const flutter = side * Math.sin(phase * 2) * (1 - reachScale);
        reach(root, tip, side * (.065 + .22 * kick), -.8 + .29 * fold + .07 * flutter,
          -.08 - .29 * fold + .18 * flutter, 17, 47, wet);
      }
      // Only a sweep pushing water away from the destination contributes.
      const backward = (a.vx - end.vx) * towardX + (a.vz - end.vz) * towardZ;
      push += end.wet * (arm ? 5.8 : 4.6) * clamp(backward / 1.15);
      // Once the first underwater pull clears the rail, press down
      // against the water to bring the face up alongside the craft.
      if (d.phase === "rise" && cycle) {
        lift += end.wet * (1 - drive) * 3 * clamp((a.vy - end.vy) / .95);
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
    if (r) paddle(d, dt * strength, drive, push, lift, wx, wy, wz);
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
