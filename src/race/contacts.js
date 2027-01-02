"use strict";

SeaRace.contacts = (() => {
  const { arcade } = SeaRace.mass;
  const B = SeaRace.balance,
    { clamp } = SeaRace.math;

  function fall(r, race, dv = 0, nx = 0, nz = 0) {
    if (r.fallen) return;
    // Sample all four contacts before separation resets the rider's posture.
    const pose = SeaRace.riding.pose(r, race.time + 3);
    const motion = SeaRace.riderLoad.release(r, race.time + 3);
    r.remountAt = race.time + arcade.remountTime;
    r.kickUntil = -1;
    r.jet = r.bucket = r.turbo = 0;
    r.boosting = false;
    // Each body inherits the velocity at its own centre of mass.
    SeaRace.balance.separate(r);
    const m = r.body;
    // During a midair collision the tracked centre changes from the loaded
    // craft to the bare hull. Preserve its drop distance and both world poses.
    if (r.freeY != null) {
      const bareY = B.world(r, m.center, m.tmp).y;
      r.apexY += bareY - r.freeY;
      r.freeY = bareY;
    }
    SeaRace.ragdoll.release(r, pose, dv, nx, nz, motion);
    if (!r.id) {
      const capsize = !!r.corner?.capsized;
      const impact = clamp(Math.abs(r.bankRate) / r.cornerConfig.capsize_angular_velocity_threshold);
      race.events.push({type:"fall", capsize, impact, gain:r.cornerConfig.cornering_audio_response});
    }
  }

  // Three discs per hull. Sweep relative motion through the full tick,
  // using the first entry root, even if the endpoints no longer overlap.
  function collide(a, b, race, dt) {
    const dx = a.x - b.x, dz = a.z - b.z;
    const sx = a.startX - b.startX, sz = a.startZ - b.startZ;
    const range = (a.hull.length + b.hull.length) * 0.5;
    if ((Math.abs(dx) > range && dx * sx > 0 && Math.abs(sx) > range) ||
        (Math.abs(dz) > range && dz * sz > 0 && Math.abs(sz) > range)) return;
    // Clip the horizontal sweep to the interval of vertical overlap.
    // A landing can begin after the bows are already alongside. Static
    // supports extend below the water, floating objects have a bottom.
    const height = a.startY - b.startY, endHeight = a.hullY - b.hullY;
    const top = b.kind ? b.top + a.body.keel : 1.18;
    const bottom = b.bottom ?? (b.kind && !b.body.inverse ? -Infinity : -1.18);
    if (Math.min(height,endHeight) > top || Math.max(height,endHeight) < bottom) return;
    const dy = endHeight - height;
    const lower = height > top ? (top-height)/dy : height < bottom ? (bottom-height)/dy : 0;
    const upper = endHeight > top ? (top-height)/dy : endHeight < bottom ? (bottom-height)/dy : 1;
    const ax = Math.sin(a.startYaw ?? a.yaw), az = Math.cos(a.startYaw ?? a.yaw);
    const bx = Math.sin(b.startYaw ?? b.yaw), bz = Math.cos(b.startYaw ?? b.yaw);
    const dax = Math.sin(a.yaw) - ax, daz = Math.cos(a.yaw) - az;
    const dbx = Math.sin(b.yaw) - bx, dbz = Math.cos(b.yaw) - bz;
    const radius = (a.hull.beam + b.hull.beam) * 0.5;
    const ra = (a.hull.length - a.hull.beam) * 0.5;
    // A long passing hull needs more discs than a jet ski. The separation
    // of consecutive centres is bounded by the diameter of a single disc.
    const count=b.kinematic?Math.max(1,Math.ceil((b.hull.length-b.hull.beam)/b.hull.beam)):1;
    const rb = (b.hull.length - b.hull.beam) * 0.5/count;
    let sweptX = 0, sweptZ = 0, closing = false;
    let first = 2, nx = 0, nz = 0, depth = 0, hitX = 0, hitZ = 0;
    for (let j = -1; j <= 1; ++j) {
      for (let k = rb ? -count : 0; k <= (rb ? count : 0); ++k) {
        const x = sx + j * ra * ax - k * rb * bx;
        const z = sz + j * ra * az - k * rb * bz;
        // Sweep each centre along its own chord when yaw changes.
        const ux = dx - sx + j * ra * dax - k * rb * dbx;
        const uz = dz - sz + j * ra * daz - k * rb * dbz;
        const travel = ux * ux + uz * uz;
        const dot = x * ux + z * uz;
        const gap = x * x + z * z - radius * radius;
        let t = 0;
        if (gap > 0) {
          if (dot >= 0 || travel < 1e-14) continue;
          const discriminant = dot * dot - travel * gap;
          if (discriminant < 0) continue;
          t = gap / (-dot + Math.sqrt(discriminant));
        }
        t = Math.max(t, lower);
        if (t > upper || t > first) continue;
        const cx = x + t * ux, cz = z + t * uz;
        const d = Math.hypot(cx, cz);
        if (d > radius + 1e-8) continue;
        // On descent several discs may touch simultaneously. A tip
        // already moving out must not mask a closing contact mid-hull.
        const entering = cx*ux + cz*uz <= 0;
        if (t === first) {
          if (lower > 0 && closing !== entering) {
            if (closing) continue;
          } else if (radius - d <= depth) continue;
        }
        closing = entering;
        first = t;
        depth = Math.max(0, radius - d);
        nx = d > 1e-9 ? cx / d : travel ? -ux / Math.sqrt(travel) : 1;
        nz = d > 1e-9 ? cz / d : travel ? -uz / Math.sqrt(travel) : 0;
        hitX = (j * ra * (ax + t*dax) + k * rb * (bx + t*dbx)) * 0.5;
        hitZ = (j * ra * (az + t*daz) + k * rb * (bz + t*dbz)) * 0.5;
        sweptX = ux;
        sweptZ = uz;
      }
    }
    if (first > 1) return;
    const ma = a.body.inverse, mb = b.body.inverse;
    // Evaluate both moment arms at impact, not at the frame endpoint.
    // The true contact is halfway between the two facing disc surfaces.
    const ax1 = a.x, az1 = a.z, bx1 = b.x, bz1 = b.z;
    const avx = a.vx, avz = a.vz, bvx = b.vx, bvz = b.vz;
    a.x = a.startX + first * (ax1 - a.startX);
    a.z = a.startZ + first * (az1 - a.startZ);
    b.x = b.startX + first * (bx1 - b.startX);
    b.z = b.startZ + first * (bz1 - b.startZ);
    const bias = (b.hull.beam - a.hull.beam) * 0.25;
    const solve = b.kind ? B.obstacle : b.float ? SeaRace.buoys.hit : B.collide;
    const contactY = b.kind ? a.hullY : (a.hullY + b.hullY) * .5;
    const impulse = solve(a, b, nx, nz,
      (a.x + b.x) * 0.5 + hitX + bias * nx, contactY + 0.16,
      (a.z + b.z) * 0.5 + hitZ + bias * nz, dt);
    if (impulse && race.water && (a.body.depth > 0 || b.float || b.body.depth > 0)) {
      const closing = (bvx-avx)*nx+(bvz-avz)*nz;
      const separation = (a.vx-b.vx)*nx+(a.vz-b.vz)*nz;
      const work = b.kind || b.float ? a.body.contactLoss : Math.max(0,.5*impulse*(closing-separation));
      if (work>0) race.water.impact((a.x+b.x)*.5+hitX+bias*nx,
        (a.z+b.z)*.5+hitZ+bias*nz,race.time+3,work,nx,nz,"impact");
    }
    // Include friction in the remaining travel. Only correct residual
    // penetration along the contact normal, without adding any velocity.
    const time = dt * (1 - first);
    a.x = ax1 + (a.vx - avx) * time;
    a.z = az1 + (a.vz - avz) * time;
    b.x = bx1 + (b.vx - bvx) * time;
    b.z = bz1 + (b.vz - bvz) * time;
    if (b.float) {
      SeaRace.impacts.strike(a, race, "buoy", impulse, undefined, nx, nz);
      return;
    }
    const remaining = nx * (a.x - b.x - dx + (1-first)*sweptX) +
      nz * (a.z - b.z - dz + (1-first)*sweptZ);
    const correction = Math.max(0, depth - remaining) / (ma + mb);
    a.x += nx * correction * ma;
    a.z += nz * correction * ma;
    b.x -= nx * correction * mb;
    b.z -= nz * correction * mb;
    if (!impulse) return;
    SeaRace.impacts.strike(a, race, b.kind ?? "craft", impulse, b.id, nx, nz);
    if (!b.kind) SeaRace.impacts.strike(b, race, "craft", impulse, a.id, -nx, -nz);
  }
  return { collide, fall, drift: SeaRace.ragdoll.step };
})();
