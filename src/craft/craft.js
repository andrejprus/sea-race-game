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
    Mesh,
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
    if (Math.abs(dot(axis, front)) > .99 * length(axis) * length(front))
      front = Math.abs(axis[1]) < size * .85 ? [0, 1, 0] : [1, 0, 0];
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

  // Transport the transverse axis by the shortest rotation from jacket +Y
  // to the bone. Projecting a fixed "front" onto a tumbling limb can change
  // its roll abruptly near parallel vectors, even between two replay samples.
  function freeLimb(start, end, size, side) {
    const axis = sub(end, start), y = unit(axis);
    const rest = side ? [0,0,-side] : [1,0,0];
    const d = 1 + y[1];
    // Exactly upside down there is no unique shortest rotation.
    const tx = d > 1e-8 ? sub(rest, mul([y[0], d, y[2]], dot(rest,y) / d)) : rest;
    const z = unit(cross(tx, y));
    return frame(cross(y, z), mul(axis, 1 / size), z, start);
  }

  // Distance from the grip centre to a flat rail. Carry the rail normal
  // back through the same shortest rotation as freeLimb. This gives the
  // palm and curled fingers room without building a glove mesh in physics.
  function palmDepth(R, elbow, wrist, hand, hull, side) {
    const dx = elbow.x - wrist.x, dy = elbow.y - wrist.y, dz = elbow.z - wrist.z;
    const l = Math.hypot(dx, dy, dz) || 1;
    const x = dx / l, y = dy / l, z = dz / l;
    const nx = side * hull[0], ny = side * hull[1], nz = side * hull[2];
    const d = 1 + x * R[3] + y * R[4] + z * R[5];
    if (d < .001) return wrist.radius;
    const forward = x * nx + y * ny + z * nz;
    const t = (forward + nx * R[3] + ny * R[4] + nz * R[5]) / d;
    const u = nx - t * x, v = ny - t * y, w = nz - t * z;
    const thumb = hand * (u * R[0] + v * R[1] + w * R[2]);
    const up = u * R[6] + v * R[7] + w * R[8];
    // Finger centres and curl radius relative to rig.grip (gloves.js).
    const knuckles = .025 + .04 * thumb - .035 * up + .014 * forward;
    const finger = Math.max(.051 * thumb, -.03 * thumb) + .017 * up + .026 * forward;
    return Math.max(.055, knuckles, finger + .013 + .033 * Math.hypot(up, forward));
  }

  // Joint coordinates are relative to the rider's centre, in jacket axes.
  // Use those coordinates directly for the joint centres, including on seek.
  function fallingPose(racer) {
    const parts = barePose(racer);
    // Skinning uses rider space here. The deck's seat pad no longer applies.
    parts.offSeat = true;
    const joint = i => racer.jointPose.subarray(3*i, 3*i+3);
    const hip = sub(mul(add(joint(0), joint(1)), .5), [0, rig.hip(1)[1], rig.hip(1)[2]]);
    const body = rotate(hip, 0, 0, 0);
    const neck = point(body, rig.neck);
    const up = unit(sub(joint(6), neck));
    const forward = unit(cross([1,0,0], up));
    parts.push(body, frame(cross(up,forward), up, forward, neck));
    for (const {joint:mid, tip, arm, side} of race.ragdoll.chains) {
      const a = point(body, arm ? rig.shoulder(side) : rig.hip(side));
      const b = joint(mid), c = joint(tip);
      parts.push(freeLimb(b, a, arm ? rig.upperArm : rig.thigh, arm ? side : 0),
        freeLimb(c, b, arm ? rig.forearm : rig.shin, arm ? side : 0));
    }
    return parts;
  }

  // One stateless pose can be sampled at simulation time, menu time or ghost
  // playback time. The caller applies hull pitch, banking and jumps separately.
  // The target follows the rival's near arm / leg in hull coordinates.
  // Lift clear of the grip or rail on the way out and back. The two-bone
  // solver always gets a reachable target, even on a missed strike.
  function pushTarget(racer, root, base, s, amount, leg) {
    const arc = 4*amount*(1-amount);
    const target = [
      base[0] + (racer.pushX-base[0])*amount + s*(leg ? .035 : .06)*arc,
      base[1] + (racer.pushY-base[1])*amount + (leg ? .19 : .113)*arc,
      base[2] + (racer.pushZ-base[2])*amount + (leg ? .13 : -.065)*arc,
    ];
    const reach = sub(target,root);
    const limit = leg ? rig.thigh+rig.shin-.013 : rig.upperArm+rig.forearm-.013;
    return add(root,mul(reach,Math.min(1,limit/Math.max(.001,length(reach)))));
  }

  function pose(racer, time = 0) {
    if (racer.fallen > 0.5 && racer.jointPose) return fallingPose(racer);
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
    const dynamic = Number.isFinite(racer.massSide);
    const stretch = racer.freeFeet || 0;
    const freeHand = s => (s === 1 ? racer.freeLeft : racer.freeRight) || 0;
    const salute = freeHand(1) - freeHand(-1);
    const spread = Math.min(freeHand(1), freeHand(-1));
    if (dynamic) {
      const origin = race.mass.defaults.rider_mass_position;
      const seat = racer.body?.seat ?? racer.seat ?? origin;
      hip[0] = seat.x - origin.x + 0.58 * racer.massSide;
      hip[1] = seat.y - origin.y + 0.816 + racer.massRise + 0.006 * breath;
      hip[2] = seat.z - origin.z - 0.266 + 0.61 * racer.massForward;
    }
    // Unweight the footwells before moving aft. At extension the shoulders
    // stay over the bars while the legs trail the hips, clear of the seat.
    hip[1] += .16 * stretch + .08 * stretch * (1 - stretch);
    hip[2] -= .31 * stretch * stretch;
    const palm = racer.handPush || 0, boot = racer.footPush || 0, recoil = racer.recoil || 0;
    const intent = palm + boot;
    hip[0] += .096*palm + .12*boot + .09*recoil;
    hip[1] += .027*Math.abs(palm) + .09*Math.abs(boot);
    hip[2] -= .05*Math.abs(recoil);
    const tuck =
      0.213 +
      0.226 * run +
      0.141 * turbo +
      0.063 * drift +
      (racer.fold ?? (dynamic ? race.riding.fold(racer) : -0.086 * air + 0.129 * impact)) +
      0.009 * breath +
      0.011 * bounce;
    const body = rotate(
      hip,
      (live ? -0.164 : -0.254) * steer - 0.047 * turn + (racer.reach ?? 0) + 0.062 * glance + .23 * salute + .17*palm + .10*boot - .21*recoil,
      (live ? 0.147 : 0.201) * turn + 0.017 * idle + (racer.shoulder ?? (dynamic ? -0.93*racer.massSide : 0)) + .11 * salute - .34*palm + .095*boot - .33*recoil,
      tuck + (1.36 + .018 * breath - tuck) * stretch - .17 * spread - .145*Math.abs(intent) - .18*Math.abs(recoil),
    );

    const hand = s => {
      const p = point(bars, rig.grip(s)), f = freeHand(s);
      if (palm*s > 0) return pushTarget(racer,point(body,rig.shoulder(s)),p,s,palm*s,false);
      if (!f) return p;
      const shoulder = point(body, rig.shoulder(s));
      const arc = 4 * f * (1 - f);
      const solo = s * salute;
      // Sweep around the handlebar guard. A free hand rises higher when
      // the opposite shoulder still carries the load through its grip.
      const reach = [s * (.545 - .13 * solo), .264 + .167 * solo + .013 * breath, -.055];
      return add(add(mul(p, 1 - f), mul(add(shoulder, reach), f)), [s*.10*arc, .105*arc, .018*arc]);
    };
    // At full lock the outside hand moves forward. Load that arm by shifting
    // the rider's weight along its line of pull before solving both elbows.
    // This leaves a small bend, including in the air and under countersteer.
    for (const s of leftAndRight) {
      const reach = sub(hand(s), point(body, rig.shoulder(s)));
      const distance = length(reach);
      const give = distance - (rig.upperArm + rig.forearm - 0.018);
      if (give <= 0) continue;
      for (let k = 0; k < 3; k++) body[12 + k] += (reach[k] * give) / distance;
    }
    const head = rotate(
      point(body, rig.neck),
      -0.393 * steer - 0.184 * lean + 0.116 * slip + 0.071 * idle + 0.368 * glance + .86*intent - .34*recoil,
      (racer.lookTilt ?? 0.128 * turn) + 0.017 * bounce + 0.038 * glance,
      0.076 +
        0.041 * run +
        (racer.nod ?? 0.134 * impact - 0.077 * clamp(jumpVelocity / 5)) +
        0.012 * Math.sin(2.36 * time + phase + 0.6) +
        0.017 * bounce -
        0.04 * Math.abs(glance),
    );

    transforms.push(body, head);
    // Keep expansion in phase with the rider's existing breathing motion.
    // Playback can sample any time directly, without accumulating an offset.
    transforms.breath = breath;
    for (const s of leftAndRight) {
      const f = freeHand(s);
      const punch = Math.max(0,palm*s);
      bend(
        transforms,
        point(body, rig.shoulder(s)),
        hand(s),
        punch ? [s*(.78-.58*punch), -.56-.065*punch, -.62-.19*punch] :
          [s * (0.78 + 0.35 * run + 0.21 * drift - .65*f), -0.56 + 0.38 * run - 0.19 * air - .37*f, -0.62],
        punch ? [s*(1-.82*punch), .12-.81*punch, .65*punch] :
          [s * (1 - .6*f), 0.12 - .66*f, .28*f],
        rig.upperArm,
        rig.forearm,
      );
    }
    for (const s of leftAndRight) {
      if (boot*s > 0) {
        const root = point(body,rig.hip(s)), f = boot*s;
        bend(transforms,root,pushTarget(racer,root,rig.ankle(s),s,f,true),
          [s*(.31-.23*f),.09+.57*f,1-.38*f], [0,-.55*f,1], rig.thigh,rig.shin);
        continue;
      }
      const root = point(body, rig.hip(s));
      const ankle = rig.ankle(s);
      let pole = [s * (0.31 + 0.076 * drift), 0.09, 1], front = [0, 0, 1];
      if (stretch) {
        const f = stretch, arc = 4 * f * (1 - f);
        const trail = add(root, [s*.095, -.035 + .015*breath, -.847]);
        for (let k=0;k<3;k++) ankle[k] += (trail[k] - ankle[k]) * f;
        ankle[0] += s * .092 * arc;
        ankle[1] += .038 * arc;
        pole = [s * (.31 - .24*f + .08*arc), .09 - .86*f, 1 - .94*f];
        front = [0, -Math.sin(1.42*f), Math.cos(1.42*f)];
      }
      bend(
        transforms,
        root, ankle, pole, front,
        rig.thigh,
        rig.shin,
      );
    }
    return transforms;
  }

  if (race.riding) race.riding.pose = pose;

  // Mounted gloves and boots normally share draw calls with the bars and
  // deck. Detach them for a fall or a released grip, including in replay.
  function riderFrame(b, base) {
    if (!(b.fallen > 0.5)) return base;
    const seat = b.body?.seat ?? b.seat ?? race.mass.defaults.rider_mass_position;
    const mat = race.math.transform(b.fallX, b.fallY, b.fallZ, b.fallYaw, b.fallAngle, b.fallTrim);
    if (b.jointPose) return mat;
    // The drift integrator follows the separated rider's centre, while
    // the rig still uses local coordinates relative to the deck.
    for (let i=0;i<3;i++) mat[12+i] -= mat[i]*seat.x + mat[4+i]*seat.y + mat[8+i]*seat.z;
    return mat;
  }

  function splitPose(racer, time) {
    const matrices = pose(racer, time);
    const fallen = racer.fallen > 0.5 && racer.jointPose;
    function attachment(segment, anchor, hand) {
      let matrix;
      if (fallen) {
        // The shin and forearm already provide an orthogonal local frame.
        // Re-selecting a world axis here can flip a boot or glove when
        // quantization moves the replay across the axis switch.
        const axis = unit(segment.subarray(4,7));
        const x = hand ? mul(segment.subarray(8,11), Math.sign(anchor[0])) : segment.subarray(0,3);
        const normal = cross(x, axis);
        matrix = frame(x, hand ? normal : axis, hand ? mul(axis,-1) : normal, [0,0,0]);
      } else if (!hand && racer.footPush * anchor[0] > 0) {
        const f = Math.abs(racer.footPush);
        matrix = rotate([0,0,0],1.28*racer.footPush,.42*racer.footPush,.08*f);
      } else {
        const f = racer.freeFeet || 0;
        matrix = hand ? matrices[1].slice() : rotate([0,0,0], 0, -.16 * f * Math.sign(anchor[0]), 2.08 * f);
      }
      const at = point(matrix, anchor);
      for (let k=0;k<3;k++) matrix[12+k] += segment[12+k]-at[k];
      return matrix;
    }
    matrices.push(attachment(matrices[9], rig.ankle(1), false));
    for (const s of leftAndRight) {
      const hand = matrices[s === 1 ? 5 : 7];
      const swing = (s === 1 ? racer.freeLeft : racer.freeRight) || 0;
      if (!fallen && racer.handPush*s > 0) {
        const f = racer.handPush*s;
        const glove = rotate([0,0,0],s*1.23*f-.29*(racer.steer||0)*(1-f),s*.25*f,.43*f);
        const at = point(glove,rig.grip(s));
        for (let k=0;k<3;k++) glove[12+k] += hand[12+k]-at[k];
        matrices.push(glove);
      } else if (fallen || !swing) matrices.push(attachment(hand, rig.grip(s), true));
      else {
        const glove = rotate([0,0,0], -.29 * (racer.steer || 0) * (1 - swing), s*.61*swing, 1.4*swing);
        const at = point(glove, rig.grip(s));
        for (let k=0;k<3;k++) glove[12+k] += hand[12+k]-at[k];
        matrices.push(glove);
      }
    }
    matrices.push(attachment(matrices[11], rig.ankle(-1), false));
    return matrices;
  }

  // Mesh order matches pose(): deck and boots, bars and gloves, body, helmet,
  // both arm chains, both leg chains. Within each chain the upper limb is first.
  race.createCraft = function createCraft(
    vehicle = 0,
    showRider = true,
    jersey,
    gear = null,
    detail = true,
    detached = false,
  ) {
    const hull = buildHull(vehicle);
    const bars = handlebar(vehicle, showRider && !detached, gear && glovedHand, detail);
    const parts = [hull, bars];
    if (!showRider) return { parts: parts.map((mesh) => mesh.finish()), pose: barePose };
    let rightBoot;
    if (detached) {
      parts[0] = new Mesh();
      parts[1] = new Mesh();
      rightBoot = new Mesh();
      glovedHand(parts[1], 1, detail);
      glovedHand(parts[1], -1, detail);
    }
    function shoe(mesh, side) {
      if (gear && footwear) footwear.shoe(mesh, gear.boots ?? 0, detail, side);
      else boots(mesh, side);
    }
    shoe(parts[0], detached ? 1 : 0);
    if (detached) shoe(rightBoot, -1);
    function finish(fixed, skin) {
      if (!detached) return { parts: fixed, pose, skin };
      // Fit both gloves before separating them. Individual styles can add
      // knuckle guards to either hand in the same mesh as the grip.
      const {vertices,indices} = fixed[1];
      const hands = leftAndRight.map(side => {
        const mesh = new Mesh(), map = new Map();
        for (const i of indices) {
          if (side*vertices[10*i] < 0) continue;
          if (!map.has(i)) {
            map.set(i, mesh.vertices.length/10);
            mesh.vertices.push(...vertices.subarray(10*i,10*i+10));
          }
          mesh.indices.push(map.get(i));
        }
        return mesh.finish();
      });
      fixed.push(fixed[0], ...hands, rightBoot.finish());
      fixed[0] = hull.finish();
      fixed[1] = bars.finish();
      return { parts: fixed, pose: splitPose, skin };
    }
    if (gear) {
      // Player clothing is deformed continuously, leaving just the rigid
      // attachments on individual bones. Rivals keep the lightweight rig.
      const fixed = parts.map((m) => m.finish());
      const skin = new race.RiderFit(fixed, gear, jersey, detail, pose, vehicle);
      return finish(fixed, skin);
    }
    parts.push(torso(vehicle, jersey), helmet(vehicle));
    for (const s of leftAndRight) parts.push(...arms(s));
    for (const s of leftAndRight) parts.push(...legs(s));
    return finish(parts.map((mesh) => mesh.finish()));
  };
  // Both renderers build the player's entire outfit in one pass. Graphics
  // settings can change at any frame without replacing the body or refitting
  // the eyelids. A bare craft, an opponent or a ghost has no player fitting.
  function forDisplay(id, rider, jersey, gear, fit, detached, prepared) {
    if (prepared && rider && !gear && !fit && !detached && prepared.id === id && prepared.jersey === jersey)
      return prepared.craft;
    const craft = race.createCraft(id % 3, rider, jersey, fit ? gear : null, true, detached);
    if (id > 2) race.familyShape(id, craft.parts[0]);
    if (fit) {
      craft.head = race.headgear.build(gear, fit, true);
      craft.parts[3] = craft.head.shell;
      craft.eyelids = new race.headgear.Eyelids(craft.head.shell);
    }
    return craft;
  }
  Object.assign(race.createCraft, {rig, point, riderFrame, forDisplay, palmDepth});
  race.createCraft.hullCenters = buildHull.centers;
  race.createCraft.rails = buildHull.rails;
  race.createCraft.separateParts = (b) => Math.abs(b?.handPush) > .001 ||
    Math.abs(b?.footPush) > .001 || b?.fallen > 0.5 || b?.freeFeet > 0.001 ||
    b?.freeLeft > 0.001 || b?.freeRight > 0.001;
})();
