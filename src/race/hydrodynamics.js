"use strict";

SeaRace.hydro = (() => {
  // Hull-frame forward and starboard speeds are independent of yaw. Positive
  // helm is starboard, which decreases yaw in the renderer’s +Z-forward frame.
  const g = 9.80665;
  const unit = (v) => Math.max(0, Math.min(1, v));
  const limit = (v, max) => Math.min(max, Math.max(-max, v));
  const relax = (v, target, rate, dt) => v + (target - v) * -Math.expm1(-rate * dt);
  const smooth = (v) => unit(v) ** 2 * (3 - 2 * unit(v));
  const turnRate = (speed) => 0.85 + 0.96 * unit(speed / 8) - 0.55 * unit((speed - 12) / 19);

  function reset(r) {
    r.jet = r.nozzle = r.bucket = r.yawRate = r.skid = r.acceleration = 0;
    r.kickRoll = r.kickPitch = r.chine = r.rpm = 0;
    r.reverse = r.braking = false;
    r.immersion = 1;
    r.entry = null;
  }

  // At low speed a jet is thrust limited, at high speed it is power limited.
  // Nominal bollard pull and shaft power are specific to the installed parts.
  function thrust(hull, v) {
    const limit = hull.power * 735.499 * 0.8;
    const pull = hull.thrust * hull.mass;
    return pull / Math.hypot(1, (pull * v) / limit);
  }

  function controls(r, throttle, brake, steer, dt) {
    const reversed = r.steer * steer <= 0;
    r.steer = relax(r.steer, steer, reversed ? 14 : 9.8, dt);
    r.nozzle = relax(r.nozzle, r.steer * 0.465, 26, dt);
    if (brake > 0.1 && !r.braking) r.reverse = r.speed < 0.38 && !r.onRamp && !r.jump;
    r.braking = brake > 0.1;
    if (!r.braking) r.reverse = false;
    r.bucket = relax(r.bucket, brake, brake > r.bucket ? 15 : 19, dt);
    r.jet = relax(r.jet, throttle, throttle > r.jet ? 11.2 : 13.6, dt);
    const dry = r.jump > 0 || r.deck > 0.095;
    const load = dry ? 0 : 1 - unit((r.heave || 0) / 6) * 0.19;
    r.immersion = relax(r.immersion, load, dry ? 30 : 14, dt);
    const rev = Math.max(0.69 * r.bucket, r.jet);
    r.rpm = relax(
      r.rpm,
      Math.sqrt(rev) * (0.78 + 0.14 * unit(r.speed / 26) + 0.19 * (1 - r.immersion)),
      12,
      dt,
    );
    r.kickRoll *= Math.exp(-7 * dt);
    r.kickPitch *= Math.exp(-8 * dt);
    r.chine *= Math.exp(-6 * dt);
  }

  function propel(r, sea, assisted, dt) {
    const h = r.hull,
      v = r.speed,
      airborne = r.jump > 0;
    const plane = smooth((v - 3) / 10);
    const rough = sea.wave - 0.75;
    const helm = r.nozzle / 0.465;
    const bank = Math.abs(helm) * plane;
    const counter = helm * r.slip > 0;
    const drive = r.jet * (1 - r.bucket);
    const coast = (1 - drive) * plane;
    const wide = smooth((bank - 0.42) / 0.51);
    const sideways = smooth((Math.abs(r.slip) - 2.4) / 6);
    const release = wide * smooth((v - 10) / 11) * (0.49 + 0.51 * sideways);
    // Loss of transverse grip has memory: unloaded chines do not bite
    // instantly when the helm returns to centre. Opposite lock helps.
    const request = unit(release + sideways * (0.26 * coast + 0.43 * r.bucket));
    r.skid = relax(
      r.skid,
      airborne ? r.skid : counter ? 0 : request,
      counter ? 15 : request > r.skid ? 8.2 : 2.45,
      dt,
    );

    const flow = 0.27 + 0.73 * Math.sqrt(drive) + (0.39 - 0.22 * drive) * r.bucket;
    const authority = (1 - plane) * (0.94 + 0.06 * flow) + plane * flow;
    const yawTarget =
      -helm * turnRate(v) * authority * (1 + 0.11 * wide + 0.18 * r.bucket) * (r.reverse ? -1 : 1);
    // A nozzle moment about the centre of mass is opposed by hydrodynamic
    // yaw damping. In free flight, bar movement alone cannot redirect the ski.
    const inertia = (h.mass * (h.length ** 2 + h.beam ** 2)) / 12;
    const damping = (counter ? 9400 : 5100) * (1 - 0.18 * r.skid);
    const jetMoment =
      yawTarget * damping * (1 - 0.63 * unit((Math.abs(r.slip) / (v || 1) - 0.79) / 0.2));
    const env = plane * rough * (r.bank || 0) * 0.17;
    if (airborne) {
      r.yawRate *= Math.exp(-0.59 * dt);
      r.yawRate += (-0.71 * helm + 0.24 * r.lean) * dt;
    } else {
      const rudder = r.onRamp ? 0.16 : 1;
      r.yawRate = relax(r.yawRate, (rudder * jetMoment) / damping + env, damping / inertia, dt);
    }
    r.yaw += r.yawRate * dt;
    r.lean = relax(
      r.lean,
      limit(r.steer * (0.24 + 0.56 * plane) - 0.16 * r.yawRate * plane, 1),
      7.3,
      dt,
    );
    if (airborne) {
      // Aerodynamic drag depends on the wind relative to the moving rider.
      const ax = sea.windX - r.vx,
        az = sea.windZ - r.vz;
      const k = (0.5 * 1.225 * 0.36 * Math.hypot(ax, az) * dt) / h.mass;
      r.vx += k * ax;
      r.vz += k * az;
      return;
    }
    const fx = Math.sin(r.yaw),
      fz = Math.cos(r.yaw);
    let forward = r.vx * fx + r.vz * fz;
    const side = -r.vx * fz + r.vz * fx;
    const traction =
      h.grip *
      (1 - rough * 0.14) *
      (assisted ? 1.18 : 1) *
      (counter ? 1.64 : 1) *
      (1 - 0.32 * bank) *
      (1 - 0.68 * r.skid) *
      (1 - 0.23 * coast);
    const sideLimit =
      g *
      (0.46 + 0.34 * h.grip + 0.93 * Number(counter)) *
      (1 - 0.41 * r.skid) *
      (1 - 0.215 * rough * wide);
    const bite = r.onRamp ? 0.67 : 1 - 0.34 * r.chine;
    let lateral = side - limit(side * -Math.expm1(-traction * dt), sideLimit * dt) * bite;
    // The part of the reaction normal to motion redirects the velocity;
    // the remainder is work lost to turbulent water along the exposed rail.
    if (forward > 0)
      forward = Math.sqrt(forward ** 2 + (0.76 - 0.27 * r.skid) * (side * side - lateral * lateral));

    const wet = h.mass;
    const pressure = r.onRamp ? 0 : r.immersion;
    const engine = thrust(h, v) * drive * (1 + ((1.28 * h.extra) / h.thrust) * r.turbo);
    const force = engine * pressure;
    const cruise = thrust(h, h.top);
    const skin = 0.39 * wet;
    const hump = 0.91 * wet * Math.exp(-(((v - 5.7) / 3.2) ** 2));
    const drag =
      skin +
      (cruise - skin) * (v / h.top) ** 2 +
      hump +
      wet * (1.12 * coast + 0.66 * plane * rough + 0.54 * plane * r.chine);
    const braking = !r.reverse ? (11.4 + 3.1 * plane) * r.bucket * pressure : 0;
    const damp = Math.max(
      0,
      1 - ((Math.max(0, drag / wet) + braking) * dt) / (Math.hypot(forward, lateral) || 1),
    );
    forward *= damp;
    lateral *= damp;
    // Side force of the deflected jet is applied at the stern.
    forward += (force * Math.cos(r.nozzle) * dt) / wet;
    lateral -= (force * Math.sin(r.nozzle) * dt) / wet;
    if (r.reverse) forward -= 4.25 * r.bucket * unit(1 + forward / 3.15) * dt;
    if (r.braking && !r.reverse && v < 0.23 && r.jet < 0.07) forward = lateral = 0;
    const sail = plane * dt * 0.065 * (415 / h.mass);
    r.vx = forward * fx - lateral * fz + sea.windX * sail;
    r.vz = forward * fz + lateral * fx + sea.windZ * sail;
    r.acceleration = relax(r.acceleration, (Math.hypot(r.vx, r.vz) - v) / dt, 11, dt);
  }
  // Project relative velocity onto a moving, inclined water surface. The
  // bottom is broad along the keel while a chine catches transverse motion.
  // A glancing touchdown therefore costs less speed than landing sideways.
  function touchdown(r) {
    const contact = r.entry ?? { dx: 0, dz: 0, rate: 0, pitch: 0, roll: 0 };
    const { dx, dz, rate, pitch, roll } = contact;
    const c = Math.cos(r.yaw),
      s = Math.sin(r.yaw);
    const normalY = 1 / Math.hypot(dx, 1, dz);
    const relative = rate + dx * r.vx + dz * r.vz - r.jumpVelocity;
    const normal = Math.max(0, relative * normalY);
    const forward = r.vx * s + r.vz * c;
    const side = -r.vx * c + r.vz * s;
    const fall = normal + Math.max(0, pitch) * Math.abs(forward) * 0.31 + Math.abs(roll * side) * 0.62;
    const load = Math.sqrt(r.hull.mass / 408);
    const wet = unit((fall * load) / 9.2);
    const chine = unit((Math.abs(side) * 0.066 + Math.abs(roll) * 0.76) * wet);
    const alongLoss = Math.min(0.27, wet * (0.031 + 0.24 * Math.abs(pitch)) + 0.042 * chine);
    const sidewaysLoss = 0.09 * wet + 0.25 * chine;
    const ahead = forward * (1 - alongLoss);
    const lateral = side * (1 - sidewaysLoss);
    const pressure = normal * normalY * 0.36;
    r.vx = ahead * s - lateral * c - dx * pressure;
    r.vz = ahead * c + lateral * s - dz * pressure;
    const loss = Math.min(1, Math.hypot(ahead, lateral) / (Math.hypot(r.vx, r.vz) || 1));
    r.vx *= loss;
    r.vz *= loss;
    r.kickPitch = limit(-pitch * wet * 0.55 - 0.036 * wet, 0.16);
    r.kickRoll = limit(-roll * wet * 0.57 + 0.009 * side * wet, 0.23);
    r.yawRate += limit(-side * 0.031 * wet, 0.4);
    r.impact = wet;
    r.chine = chine;
    r.skid = Math.max(r.skid, chine * 0.9);
    r.immersion = 0.46 + 0.25 * (1 - wet);
    r.entry = null;
    return { normal, side, pitch, roll, impulse: normal * r.hull.mass };
  }

  return { g, reset, controls, propel, turnRate, touchdown };
})();
