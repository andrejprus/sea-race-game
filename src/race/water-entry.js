"use strict";

// Resolve one contact per flight. Motion finds the first wet patch. The
// continuous buoyancy solver takes over after the impulse, including the
// subsequent dive, rocking and recovery of lift.
SeaRace.waterEntry = (() => {
  const B = SeaRace.balance, { clamp } = SeaRace.math, { arcade } = SeaRace.mass;
  const smooth = v => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const limit = (v, max) => clamp(v, -max, max);

  // The effective mass at a moving point includes the angular response.
  // Never reverse the local slip in a friction impulse. Return the work
  // dissipated relative to the water, which may itself be doing work.
  function friction(b, w, x, y, z, drag) {
    const m = b.body;
    const inv = B.response(b, m.contact, x, y, z);
    const v = (b.vx-w.vx)*x + (b.jumpVelocity-w.vy)*y + (b.vz-w.vz)*z + m.spinNormal;
    const j = v * drag / ((1 + drag) * inv);
    B.apply(b, -j, x, y, z);
    return j * (v - .5*j*inv);
  }

  function touchdown(b) {
    const m = b.body, p = m.inertia_config, first = m.points[m.entryIndex];
    const w = first.water, { nx, ny, nz } = w;
    const { pitch, roll, drop } = b.entry;
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
    const vx = b.vx-w.vx, vz = b.vz-w.vz, vy = b.jumpVelocity-w.vy;
    const forward = vx*s + vz*c, side = -vx*c + vz*s;
    const before = SeaRace.mass.kinetic(b);
    const second = b.skipCount > 0;
    const bank = Math.abs(roll);
    const bow = smooth((pitch-.04)/.28);
    const stern = smooth((-pitch-.055)/.27);
    const rail = smooth((bank-.085)/.45);
    const error = Math.max(bow, stern, rail, smooth(Math.abs(side)/9));
    const kind = bank > Math.max(.16, Math.abs(pitch)) ? "side"
      : pitch > .085 ? "bow" : pitch < p.skip_trim ? "stern" : "level";

    // A broad flat patch supports the centre. On an edge the pressure
    // moves out towards the rail or tip and can spin the hull over.
    const arm = limit(p.landing_pitch_arm*pitch, p.landing_arm_limit);
    const contact = B.point(m.contact,
      m.center.x*(1-rail) - m.rail*limit(p.landing_roll_arm*roll, p.landing_rail_limit),
      first.y, m.center.z*(1-error) + m.arm*arm*(.24+.76*error));
    const approach = -(vx*nx + vy*ny + vz*nz);
    let inv = B.response(b, contact, nx, ny, nz);
    // A rotating tip may hit while the centre of mass is still rising.
    if (approach <= m.spinNormal) {
      B.point(contact, first.x, first.y, first.z);
      inv = B.response(b, contact, nx, ny, nz);
    }
    const normal = Math.max(0, approach-m.spinNormal);
    const wet = clamp(normal/p.landing_load);
    const area = m.area/(1 + p.landing_area_pitch*Math.abs(pitch) + p.landing_area_roll*bank);
    const added = w.density*area*(p.landing_added_depth + p.landing_added_time*normal);
    const damping = p.landing_impact_damping;
    let impulse = normal*damping/(inv*damping + (1 + p.landing_foam*(1-wet))/added);
    B.apply(b, impulse, nx, ny, nz);
    let work = impulse*(normal-.5*impulse*inv);

    // Sweep along the sloping water tangent, then across it. A buried
    // nose scoops water forward. A stern hit instead unloads the rails.
    const edge = Math.sin(pitch)**2 + Math.sin(roll)**2;
    const sweep = added*m.inverse*wet*p.landing_energy_absorption;
    const drag = p.landing_drag + (.17+.83*error)*(p.landing_pitch*Math.abs(pitch)
      + p.landing_bank*bank + p.landing_edge_drag*edge) + p.landing_bow_drag*bow;
    const chine = clamp(wet*(Math.abs(side)*p.landing_chine_slip + bank*p.landing_chine_roll
      + stern*p.landing_stern_release));
    const slope = w.dx*s + w.dz*c;
    const length = Math.hypot(1, slope);
    const x = s/length, y = slope/length, z = c/length;
    work += friction(b, w, x, y, z, sweep*drag);
    work += friction(b, w, ny*z-nz*y, nz*x-nx*z, nx*y-ny*x,
      sweep*(p.landing_crossflow+p.landing_chine*chine));

    // Only a shallow, fast, bow-up pass can skip. The second pressure
    // pulse acts under the centre as the footprint spreads. Account for
    // its work now, so the next flight inherits the solved velocity once.
    if (!second && !b.waveFlight && !b.fallen && pitch < p.skip_trim && pitch > -.22 &&
        bank < .16 && Math.abs(side) < 3 && Math.abs(b.pitchRate) < 2.8 &&
        normal > arcade.skipThreshold && forward > p.skip_speed_ratio*normal) {
      const incoming = approach - impulse*m.inverse;
      const rebound = Math.min(normal*arcade.skipRestitution, Math.sqrt(2*work*m.inverse));
      const j = (incoming+rebound)*m.total_mass_kg;
      if (j > 0 && rebound > p.skip_min_speed && b.jumpVelocity+j*ny*m.inverse > 0) {
        B.response(b, m.center, nx, ny, nz);
        B.apply(b, j, nx, ny, nz);
        work += j*(incoming-.5*j*m.inverse);
        impulse += j;
        b.skip = b.jumpVelocity;
        b.skipCount = 1;
      }
    }
    b.heave = b.jumpVelocity;
    const loss = Math.max(0, before-SeaRace.mass.kinetic(b));
    const speedLoss = Math.hypot(vx, vz)-Math.hypot(b.vx-w.vx, b.vz-w.vz);
    // The wedge loads faster at the nose. Report mean resultant force
    // over the pressure pulse, independent of display and physics rates.
    const duration = m.immersionConfig.water_impact_duration / (1 + bow + .4*rail);
    const delta = Math.hypot(b.vx-w.vx-vx, b.heave-w.vy-vy, b.vz-w.vz-vz);
    const force = m.total_mass_kg*delta/duration;
    const shock = clamp(wet*error + .5*chine);
    const load = force*m.immersionConfig.water_impact_duration /
      Math.sqrt(2*m.total_mass_kg*p.splash_energy);
    b.splash = Math.tanh(.75*Math.sqrt(Math.max(0, work)/p.splash_energy) + .65*load);
    b.impact = b.splash;
    b.plunge = Math.sqrt(wet)*(.08+.92*Math.max(bow, .52*stern, rail));
    b.chine = Math.max(b.chine, chine);
    b.skid = Math.max(b.skid, chine*p.landing_skid);
    m.landingImpulse = impulse;
    m.entrySpeed = normal;
    const unsafe = Math.max(normal, delta) > m.entry_fall_speed &&
      Math.max(error, m.landingRisk) > m.risk_threshold;
    return { kind, pitch, roll, drop, normal, side, area, impulse, force, speedLoss, shock, bow,
      energy:before, loss, work, rebound:b.skip, second, unsafe };
  }
  return { touchdown };
})();
