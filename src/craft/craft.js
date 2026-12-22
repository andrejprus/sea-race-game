(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const {
    add,
    sub,
    mul,
    dot,
    cross,
    length,
    unit,
    rig,
    buildHull,
    boots,
    footwear,
    handlebar,
    glovedHand,
    legs,
    arms,
    torso,
    helmet,
  } = race.craftTools;
  delete race.craftTools;

  const leftAndRight = [1, -1];
  const clamp = (value) => Math.max(-1, Math.min(1, value));
  const frame = (x, y, z, p) =>
    new Float32Array([
      x[0],
      x[1],
      x[2],
      0,
      y[0],
      y[1],
      y[2],
      0,
      z[0],
      z[1],
      z[2],
      0,
      p[0],
      p[1],
      p[2],
      1,
    ]);

  function rotate(p, yaw, roll, pitch) {
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw);
    const cr = Math.cos(roll),
      sr = Math.sin(roll);
    const cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    return frame(
      [cy * cr, sr, -sy * cr],
      [sy * sp - cy * sr * cp, cr * cp, cy * sp + sy * sr * cp],
      [sy * cp + cy * sr * sp, -cr * sp, cy * cp - sy * sr * sp],
      p,
    );
  }

  function point(m, [x, y, z]) {
    return [
      m[0] * x + m[4] * y + m[8] * z + m[12],
      m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14],
    ];
  }

  // The workshop can turn the same steering assembly without a mounted rider.
  function barePose({ steer = 0 } = {}) {
    return [rotate([0, 0, 0], 0, 0, 0), rotate(rig.handlebar, -0.29 * steer, 0, 0)];
  }

  // Sleeves and trouser legs run up the local Y axis.
  function limb(start, end, size, front) {
    const axis = sub(end, start);
    const x = unit(cross(axis, front));
    const z = unit(cross(x, axis));
    return frame(x, mul(axis, 1 / size), z, start);
  }

  function bend(parts, root, tip, pole, front, upper, lower) {
    const delta = sub(tip, root);
    const reach = length(delta);
    const direction = mul(delta, 1 / reach);
    const outward = unit(sub(pole, mul(direction, dot(direction, pole))));
    const along = (reach * reach + upper * upper - lower * lower) / (2 * reach);
    const height = Math.sqrt(Math.max(0, upper * upper - along * along));
    const joint = add(add(root, mul(direction, along)), mul(outward, height));
    parts.push(limb(joint, root, upper, front), limb(tip, joint, lower, front));
  }

  // One stateless pose can be sampled at simulation time, menu time or ghost
  // playback time. The caller applies hull pitch, banking and jumps separately.
  function pose(racer, time = 0) {
    const {
      id = 0,
      speed = 0,
      steer = 0,
      lean = 0,
      drift = 0,
      slip: velocity = 0,
      jump = 0,
      jumpVelocity = 0,
      impact = 0,
      turbo = 0,
    } = racer;
    const run = Math.min(1, Math.abs(speed) / 28);
    const slip = clamp(velocity / 9);
    const live = racer.rise != null;
    const air = racer.unload ?? Math.min(1, jump * 2.1 + Math.abs(jumpVelocity) * 0.052);
    const turn = clamp(0.72 * lean + 0.22 * steer - 0.13 * slip);
    const phase = id * 2.39;
    const breath = Math.sin(2.36 * time + phase);
    const bounce = (live ? 0 : 1) * run * (1 - air) * Math.sin(13.13 * time + phase);
    const idle = (1 - run) * Math.sin(1.34 * time + phase);
    // At low speed, glance across the starting grid and settle back on course.
    // A continuous time function keeps the motion identical in a replay.
    const glance = (1 - run) ** 3 * Math.sin(0.89 * time + phase) ** 7;

    // Hands turn with the bars. The hips cross the seat as the rider loads the
    // inside foot, lifts off the pad over a jump and folds down on impact.
    const transforms = barePose(racer);
    const bars = transforms[1];
    const hip = [
      -(0.064 + 0.031 * drift) * turn,
      0.816 +
        0.059 * run +
        0.034 * drift +
        (racer.rise ?? 0.074 * air - 0.057 * impact) +
        0.011 * Math.abs(turn) +
        0.006 * breath +
        0.008 * bounce,
      -0.266 -
        0.051 * run -
        0.022 * drift +
        0.036 * air +
        (live ? 0.032 * racer.fold : 0.047 * impact) +
        0.059 * Math.abs(turn),
    ];
    const tuck =
      0.213 +
      0.226 * run +
      0.141 * turbo +
      0.063 * drift +
      (racer.fold ?? -0.086 * air + 0.129 * impact) +
      0.009 * breath +
      0.011 * bounce;
    const body = rotate(
      hip,
      (live ? -0.164 : -0.254) * steer - 0.047 * turn + (racer.reach ?? 0) + 0.062 * glance,
      (live ? 0.147 : 0.201) * turn + 0.017 * idle + (racer.shoulder ?? 0),
      tuck,
    );

    // At full lock the outside hand moves forward. Load that arm by shifting
    // the rider's weight along its line of pull before solving both elbows.
    // This leaves a small bend, including in the air and under countersteer.
    for (const s of leftAndRight) {
      const reach = sub(point(bars, rig.grip(s)), point(body, rig.shoulder(s)));
      const distance = length(reach);
      const give = distance - (rig.upperArm + rig.forearm - 0.018);
      if (give <= 0) continue;
      for (let k = 0; k < 3; k++) body[12 + k] += (reach[k] * give) / distance;
    }
    const head = rotate(
      point(body, rig.neck),
      -0.393 * steer - 0.184 * lean + 0.116 * slip + 0.071 * idle + 0.368 * glance,
      (racer.lookTilt ?? 0.128 * turn) + 0.017 * bounce + 0.038 * glance,
      0.076 +
        0.041 * run +
        (racer.nod ?? 0.134 * impact - 0.077 * clamp(jumpVelocity / 5)) +
        0.012 * Math.sin(2.36 * time + phase + 0.6) +
        0.017 * bounce -
        0.04 * Math.abs(glance),
    );

    transforms.push(body, head);
    for (const s of leftAndRight) {
      bend(
        transforms,
        point(body, rig.shoulder(s)),
        point(bars, rig.grip(s)),
        [s * (0.78 + 0.35 * run + 0.21 * drift), -0.56 + 0.38 * run - 0.19 * air, -0.62],
        [s, 0.12, 0],
        rig.upperArm,
        rig.forearm,
      );
    }
    for (const s of leftAndRight) {
      bend(
        transforms,
        point(body, rig.hip(s)),
        rig.ankle(s),
        [s * (0.31 + 0.076 * drift), 0.09, 1],
        [0, 0, 1],
        rig.thigh,
        rig.shin,
      );
    }
    return transforms;
  }

  if (race.riding) race.riding.pose = pose;

  // Mesh order matches pose(): deck and boots, bars and gloves, body, helmet,
  // both arm chains, both leg chains. Within each chain the upper limb is first.
  race.createCraft = function createCraft(
    vehicle = 0,
    showRider = true,
    jersey,
    gear = null,
    detail = true,
  ) {
    const hull = buildHull(vehicle);
    const parts = [hull, handlebar(vehicle, showRider, gear && glovedHand, detail)];
    if (!showRider) return { parts: parts.map((mesh) => mesh.finish()), pose: barePose };
    if (gear && footwear) footwear.shoe(hull, gear.boots ?? 0, detail);
    else boots(hull);
    if (gear) {
      // Player clothing is deformed continuously, leaving just the rigid
      // attachments on individual bones. Rivals keep the lightweight rig.
      const fixed = parts.map((m) => m.finish());
      const skin = new race.RiderFit(fixed, gear, jersey, detail, pose);
      return { parts: fixed, pose, skin };
    }
    parts.push(torso(vehicle, jersey), helmet(vehicle));
    for (const s of leftAndRight) parts.push(...arms(s));
    for (const s of leftAndRight) parts.push(...legs(s));
    return { parts: parts.map((mesh) => mesh.finish()), pose };
  };
})();
