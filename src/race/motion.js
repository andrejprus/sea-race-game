"use strict";

SeaRace.motion = (() => {
  const { clamp } = SeaRace.math;
  const B = SeaRace.balance, H = SeaRace.immersion;
  const fields = ["hullY", "massSide", "massForward", "massRise", "massTuck", "freeFeet", "freeLeft", "freeRight", "bank", "trim", "fallen", "fallX", "fallY", "fallZ", "fallYaw", "fallAngle", "fallTrim"];
  const live = ["heave", "followY", "restY"];

  // Damped suspension for the camera, rider and deck contact. Free water
  // motion below is driven by displaced volume, lift and pressure moments.
  function spring(b, value, velocity, target, frequency, damping, maxAcceleration, dt) {
    const old = b[velocity];
    const force = (target - b[value]) * frequency ** 2 - 2 * damping * frequency * old;
    b[velocity] += dt * clamp(force, -maxAcceleration, maxAcceleration);
    b[value] += (old + b[velocity]) * 0.5 * dt;
  }

  // Integrate the waterplane with 8–12 patches. Preserve the calibrated
  // second moments of the original four corners and the total waterplane
  // area, even when adding a pair of interior stations on either axis.
  function stations(b) {
    const m = b.body;
    const count = clamp(Math.round(b.water?.config.wave_physics_sample_count || 8), 8, 12);
    if (m.points.length === count) return;
    const layout = [[0, Math.SQRT2], [0, -Math.SQRT2], [1.25, 0], [-1.25, 0]];
    if (count >= 10) layout.push([0, .6], [0, -.6]);
    if (count === 12) layout.push([.6, 0], [-.6, 0]);
    if (count % 2) layout.push([0, 0]);
    const weight = .28 / layout.length;
    let xx = 1, zz = 1;
    for (const [x, z] of layout) {
      xx -= weight * x * x;
      zz -= weight * z * z;
    }
    const a = Math.sqrt(xx / .72), d = Math.sqrt(zz / .72);
    layout.unshift([a, d], [-a, d], [a, -d], [-a, -d]);
    m.points = layout.map(([x, z], j) => ({
      x: x * m.rail, z: z * m.arm, y: -m.keel, weight: j < 4 ? .18 : weight,
      world: B.vec(), water: {}, velocity: B.vec(), relative: B.vec(), moment: B.vec(),
      depth: 0, volume: 0, fraction: 0, buoyancy: 0, drag: 0, gap: Infinity,
    }));
    H.geometry(b);
    m.probes=m.points.map(q=>q.world);
    m.samples=m.points.map(q=>q.water);
    m.loads = new Float64Array(count);
    m.levels = new Float64Array(count);
    m.slamPoint = B.vec();
    m.intake = B.vec();
    m.intakeWater = {};
  }

  // Local velocities include the rotation about the moving centre of mass.
  // rate is ∂height/∂t. The material surface velocity includes advection
  // by the horizontal flow, so relative normal speed counts it just once.
  function velocity(b, q, y) {
    const m = b.body, w = q.water;
    const x = q.x - m.center.x, z = q.z - m.center.z;
    y -= m.center.y;
    const v = B.rotate(m.R, b.yawRate*z - b.bankRate*y, b.bankRate*x - b.pitchRate*z,
      b.pitchRate*y - b.yawRate*x, q.velocity);
    v.x += b.vx;
    v.y += b.heave;
    v.z += b.vz;
    const r = B.point(q.relative, v.x-w.vx, v.y-w.rate-w.vx*w.dx-w.vz*w.dz, v.z-w.vz);
    return -(r.x*w.nx + r.y*w.ny + r.z*w.nz);
  }

  function probe(b, t, wave, world, out) {
    if (b.water?.ready) return b.water.sample(world.x, world.z, t, out);
    // The preview surface does not know the race's salinity or per-model
    // settings. Preserve those values until a local field is ready.
    SeaRace.water.defaultSample(world.x, world.z, t, wave, out);
    out.density = b.body.water_density;
    return out;
  }

  // The long and transverse centreline probes can extend slightly outside
  // the four corners. Extrapolate elevation there but keep flow and density
  // within the sampled range. Rebuild a unit normal from the blended slope.
  function interpolate(w, a, b, c, d, u, v, mix) {
    const height = (u*a.height+(1-u)*b.height)*v + (u*c.height+(1-u)*d.height)*(1-v);
    w.height += (height-w.height)*mix;
    u = clamp(u);
    v = clamp(v);
    const i = mix*u*v, j = mix*(1-u)*v, k = mix*u*(1-v), l = mix*(1-u)*(1-v), r = 1-mix;
    w.dx = r*w.dx + i*a.dx + j*b.dx + k*c.dx + l*d.dx;
    w.dz = r*w.dz + i*a.dz + j*b.dz + k*c.dz + l*d.dz;
    w.rate = r*w.rate + i*a.rate + j*b.rate + k*c.rate + l*d.rate;
    w.vx = r*w.vx + i*a.vx + j*b.vx + k*c.vx + l*d.vx;
    w.vz = r*w.vz + i*a.vz + j*b.vz + k*c.vz + l*d.vz;
    w.density = r*w.density + i*a.density + j*b.density + k*c.density + l*d.density;
    w.aeration = r*(w.aeration || 0) + i*a.aeration + j*b.aeration + k*c.aeration + l*d.aeration;
    w.omega = r*w.omega + i*a.omega + j*b.omega + k*c.omega + l*d.omega;
    w.kx = r*w.kx + i*a.kx + j*b.kx + k*c.kx + l*d.kx;
    w.kz = r*w.kz + i*a.kz + j*b.kz + k*c.kz + l*d.kz;
    w.vy = w.rate + w.vx*w.dx + w.vz*w.dz;
    w.ny = 1/Math.sqrt(1 + w.dx*w.dx + w.dz*w.dz);
    w.nx = -w.dx*w.ny;
    w.nz = -w.dz*w.ny;
  }

  function sample(b, t, wave) {
    const m = b.body, timed = b.water?.debug;
    const start = timed ? performance.now() : 0;
    B.axes(b);
    const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
    let surface = 0, dx = 0, dz = 0, rate = 0, encounter = 0, density = 0;
    // LOD interpolates the extra patches only for distant opponents. The
    // corners remain exact. Fade in/out over time before skipping probes.
    const corners = m.points;
    const mix = b.freeY == null && !b.onRamp && !m.sections ? m.lodMix : 0;
    m.directProbes = mix === 1 ? 4 : corners.length;
    for (const q of corners) {
      // The deck, rather than the keel, enters first after inversion.
      q.y=-m.keel+q.height*clamp(-m.R[4]);
      B.world(b,q,q.world);
    }
    const batch=b.water?.ready && mix<1 && b.water.sample_water_surface_batch;
    if(batch)b.water.sample_water_surface_batch(m.probes,t,m.samples);
    for (let j = 0; j < corners.length; j++) {
      const q = corners[j], w = q.water;
      if (!batch && (j < 4 || mix < 1)) probe(b, t, wave, q.world, w);
      if (j >= 4 && mix > 0) {
        interpolate(w, corners[0].water, corners[1].water, corners[2].water, corners[3].water,
          .5 + .5*q.x/corners[0].x, .5 + .5*q.z/corners[0].z, mix);
      }
      m.levels[j] = w.height;
      surface += q.weight * w.height;
      dx += q.weight * w.dx;
      dz += q.weight * w.dz;
      rate += q.weight * w.rate;
      density += q.weight * w.density;
      encounter += q.weight * Math.abs(w.omega - w.kx*b.vx - w.kz*b.vz);
    }
    m.surface = surface;
    m.encounterRate = encounter;
    m.surfaceRate = rate;
    m.localDensity = density;
    m.along = dx*fx + dz*fz;
    m.cross = dz*fx - dx*fz;
    m.sampleTime = t;
    if (timed) m.waterMs = performance.now() - start;
  }

  function reset(b, t, wave) {
    const m = b.body;
    if(!m.immersionConfig) H.setup(b);
    stations(b);
    H.clear(m);
    for(const q of m.points){q.armed=true;q.impactTime=q.depth=q.dragForward=q.dragLateral=q.dragYaw=0;}
    m.lodMix = m.slamTimer = m.slamForce = m.slamEnergy = m.peakPatchForce = 0;
    m.entryIndex = -1;
    m.gridYaw = b.yaw;
    b.bank = b.trim = b.hullY = 0;
    b.freeY = null;
    sample(b, t, wave);
    b.hullY = m.surface + m.keel - m.draft;
    b.bank = -Math.atan(m.cross);
    b.trim = -Math.atan(m.along);
    b.followY = b.restY = b.hullY;
    b.heave = b.pitchRate = b.bankRate = b.followRate = b.restRate = 0;
    b.airTime = b.deckVelocity = 0;
    b.overDeck = null;
    b.stunt = null;
    b.lastSurface = m.surface;
    sample(b, t, wave);
    afloat(b, 0);
    H.state(b);
  }

  function dry(m) {
    H.clear(m);
    m.loads.fill(0);
    for (const q of m.points) {
      q.depth = q.volume = q.fraction = q.buoyancy = q.drag = 0;
      q.wettedArea=q.projectedArea=q.lift=q.slam=q.dragForward=q.dragLateral=q.impactTime=0;
      q.dragYaw=q.dynamicPressure=q.planingArea=0;
      q.armed=true;
      q.gap = Infinity;
      B.point(q.moment,0,0,0);
    }
    B.point(m.center_of_buoyancy,0,0,0);
    m.wetPoints = m.buoyancy = m.depth = m.displaced_water_volume = m.support = 0;
    m.minimumGap = 0;
    m.slamForce = m.slamEnergy = 0;
  }
  function launch(b, y) {
    B.axes(b);
    b.hullY = y;
    b.freeY = B.world(b, b.body.center, b.body.tmp).y;
    b.apexY = b.freeY;
    b.heave = b.jumpVelocity;
    b.airTime = b.plunge = 0;
    SeaRace.tricks.launch(b);
    b.body.lodMix = 0;
    b.body.entryIndex = -1;
    dry(b.body);
  }

  function fly(b, t, wave, dt) {
    const m = b.body;
    b.airTime += dt;
    const dy = dt * (b.jumpVelocity - 0.5 * m.gravity * dt);
    b.freeY += dy;
    b.apexY = Math.max(b.apexY, b.freeY);
    b.hullY += dy;
    b.jumpVelocity -= m.gravity * dt;
    b.heave = b.jumpVelocity;
    SeaRace.balanceControl.air(b, dt);
    sample(b, t, wave);
    b.jump = Math.max(.001, b.hullY - m.surface - m.keel);
    // Find the earliest swept patch, including an upslope that overtakes
    // an ascending ski. A button hop starts wet and must clear its cavity.
    let index = -1, first = Infinity;
    for (let j = 0; j < m.points.length; j++) {
      const q = m.points[j], old = q.gap;
      const gap = q.gap = q.world.y - q.water.height;
      const closing = velocity(b, q, q.y);
      if (gap > 0 || (b.jumpVelocity > 0 && (closing <= 0 || !(old > 0 && Number.isFinite(old))))) continue;
      const f = Number.isFinite(old) && old > 0 ? old / (old-gap) : gap;
      if (f < first) { first = f; index = j; }
    }
    if (index < 0) return false;
    m.entryIndex = index;
    const q = m.points[index], w = q.water, e = b.entry;
    // Resolve the local normal in the actual body frame, including a
    // combined roll and pitch. Positive pitch means the bow enters first.
    const n = B.unrotate(m.R, w.nx, w.ny, w.nz, m.tmp);
    e.pitch = Math.atan2(-n.z, Math.hypot(n.x, n.y));
    e.roll = Math.atan2(n.x, n.y);
    e.drop = b.apexY - b.freeY;
    e.dx = w.dx;
    e.dz = w.dz;
    e.rate = w.rate;
    e.x = q.world.x;
    e.y = w.height;
    e.z = q.world.z;
    b.freeY = null;
    return true;
  }

  function afloat(b, dt, steps = 1) {
    const m=b.body, c=m.center, R=m.R, p=m.inertia_config, k=b.inertia;
    const cfg = b.water?.config || SeaRace.water.defaults;
    const timed = b.water?.debug, start = timed ? performance.now() : 0;
    B.axes(b);
    const h=m.immersionConfig, tables=H.curves(h);
    m.dynamicPressure=m.planingArea=m.planingLift=m.wettedArea=m.projectedArea=0;
    m.impactMs=m.planingMs=0;
    m.dissipation=m.dragDissipation||0;
    m.waterPower=m.flowWork||0;
    const damping=4*m.damping*m.vertical_damping*p.vertical_drag_coefficient;
    // Entrained air in the nose cavity delays the build-up of pressure
    // on descent. Full damping returns on the way back up.
    const cavity = b.plunge * (k.lastLanding?.bow || 0);
    const s=Math.sin(b.yaw), co=Math.cos(b.yaw);
    let force=0, pitch=0, roll=0, yaw=0, volume=0, bx=0, by=0, bz=0, dragY=0, dampingY=0;
    let slamX=0, slamZ=0;
    m.minimumGap = Infinity;
    m.wetPoints = m.buoyancy = 0;
    for(let j=0;j<m.points.length;j++){
      const q = m.points[j], w = q.water;
      const x=q.x, z=q.z;
      const prior=q.depth;
      m.minimumGap = Math.min(m.minimumGap,q.world.y-w.height);
      const y=H.section(q,m,tables), depth=q.depth, dv=q.volume;
      if (depth>0) m.wetPoints++;
      const dx=x-c.x, dy=y-c.y, dz=z-c.z;
      const rx=dy*R[7]-dz*R[4], ry=dz*R[1]-dx*R[7], rz=dx*R[4]-dy*R[1];
      const closing=velocity(b,q,y);
      m.wettedArea+=q.wettedArea;
      m.projectedArea+=q.projectedArea;
      m.buoyancy+=q.buoyancy;
      const liftStart=timed?performance.now():0;
      H.lift(b,m,q,s,co,tables);
      const impactStart=timed?performance.now():0;
      const slam=H.impact(b,m,q,prior,closing,dt,cfg);
      if(timed){
        m.planingMs+=impactStart-liftStart;
        m.impactMs+=performance.now()-impactStart;
      }
      // Only a fraction of horizontal motion across the slope entrains
      // water vertically. Orbital and current motion enter once via vy.
      const advected=clamp(q.relative.x*w.dx+q.relative.z*w.dz,-m.max_surface_rate,m.max_surface_rate);
      const relative=q.relative.y-m.wave_follow*advected;
      const support = relative < 0 && z > 0 ? 1 - .84*cavity : 1;
      const localDamping=q.weight*damping*support*Math.sqrt(1+q.lift/Math.max(1,q.buoyancy))*clamp(depth/m.immersion_damping_depth)
        +.5*w.density*h.vertical_form_drag*q.wettedArea*Math.abs(relative)*p.vertical_drag_coefficient;
      q.drag=Math.max(-q.buoyancy-q.lift,-localDamping*relative);
      const load=q.buoyancy+q.lift+q.drag+slam*w.ny;
      m.dissipation+=Math.max(0,-q.drag*relative)+slam*Math.max(0,closing);
      m.waterPower+=load*w.vy+slam*(w.nx*w.vx+w.nz*w.vz);
      m.slamForce+=slam/steps;
      slamX+=slam*w.nx; slamZ+=slam*w.nz;
      const impulse=B.unrotate(R,slam*w.nx,0,slam*w.nz,m.tmp);
      dampingY+=localDamping;
      dragY+=q.drag;
      m.loads[j]=load;
      volume+=dv;bx+=q.buoyancy*x;by+=q.buoyancy*y;bz+=q.buoyancy*z;
      const cross=w.dz*s-w.dx*co;
      const moment=B.point(q.moment,load*rx+dy*impulse.z-dz*impulse.y,
        load*(ry+m.wave_yaw_factor*(dz*cross+dx*m.along))+dz*impulse.x-dx*impulse.z,
        load*rz+dx*impulse.y-dy*impulse.x);
      force+=load;pitch+=moment.x;roll+=moment.z;yaw+=moment.y;
      // The solver adds the sum m.dragYaw once after this loop.
      moment.y+=q.dragYaw;
    }
    b.vx+=slamX*m.inverse*dt; b.vz+=slamZ*m.inverse*dt;
    k.water.x+=slamX/steps; k.water.z+=slamZ/steps;
    const inv=m.buoyancy?1/m.buoyancy:0;
    m.noseWet=(m.points[0].fraction+m.points[1].fraction+m.points[4].fraction)/3;
    m.sternWet=(m.points[2].fraction+m.points[3].fraction+m.points[5].fraction)/3;
    m.portWet=(m.points[0].fraction+m.points[2].fraction+m.points[6].fraction)/3;
    m.starboardWet=(m.points[1].fraction+m.points[3].fraction+m.points[7].fraction)/3;
    m.liftCoefficient=m.dynamicPressure?m.planingLift/m.dynamicPressure:0;
    m.dynamicPressure=m.planingArea?m.dynamicPressure/m.planingArea:0;
    m.dynamicSupport=m.planingLift*m.inverse/m.gravity;
    m.verticalDrag=dragY;
    B.point(m.center_of_buoyancy,bx*inv,by*inv,bz*inv);
    m.support=force;
    m.displaced_water_volume=volume;
    m.depth=volume/m.area;
    const wet=clamp(m.depth/p.wetted_depth);
    k.waterFactor=wet;
    const fast=b.velocity.fast, cSpeed=b.speedConfig;
    k.pitchDamping=p.pitch_damping*wet*p.water_angular_damping*(1+fast*cSpeed.high_speed_pitch_damping);
    k.rollDamping=p.roll_damping*wet*p.water_angular_damping*(1+fast*cSpeed.high_speed_roll_damping);
    k.pitchDamping*=1+h.planing_pitch_damping*b.planing;
    // As the wetted footprint spreads after first contact, displaced
    // water resists rapid pitching. Fade the additional rotational drag
    // to zero within the existing landing interval. No second impact.
    if (wet && k.landingAge<p.landing_time) {
      const age=(k.landingAge/p.landing_time)**2;
      const fade=1-age*age*(3-2*age);
      k.pitchDamping+=m.damping*m.arm*m.arm*wet*fade*p.water_angular_damping*
        clamp(cfg.wave_entry_pitch_damping);
    }
    k.rollDamping*=1+h.planing_roll_damping*b.planing;
    const corner=b.corner, config=b.cornerConfig;
    corner.supportRoll=roll;
    corner.supportPitch=pitch;
    k.rollDamping+=config.lean_damping*wet*(1+config.lean_recovery_strength*(1-Math.abs(b.lean)));
    k.verticalDamping=dampingY;
    k.water.y=dragY;
    // Dynamic load transfer is a force couple, separate from rider motion.
    const jet=m.jetForce, drag=m.dragForce;
    const brake = SeaRace.braking.moment(b,wet);
    pitch+=wet*((m.jet_height-c.y)*jet.z+(m.drag_height-c.y)*drag.z)-k.pitchDamping*b.pitchRate+brake.x;
    // With boost, the pump trims the hull about the aft contact patches.
    // Scale the couple by real jet load. Once the bow has climbed above
    // the local water slope the extra leverage falls away smoothly.
    if (b.turbo > 0 && jet.z > 0 && wet && !b.fallen && !b.onRamp) {
      const weight = m.total_mass_kg * m.gravity;
      const thrust = clamp(jet.z / (.42 * weight));
      const angle = -b.trim - Math.atan(m.along);
      const relief = clamp((.205 - angle) / .094);
      const transfer = wet * b.turbo * thrust * relief * (.42 + .58 * clamp(b.flowSpeed / 14));
      pitch -= .86 * weight * m.arm * transfer;
      // The upgraded nozzle counters a rising bow above the local water slope.
      if (b.hull.turboPower > 0 || b.hull.trimLoad > 0) {
        // A more powerful compressor needs the trim tab to engage earlier,
        // before unloading the intake. Retain the old linkage through C14.
        const pressure = clamp((b.hull.turboGain - 1.7) / .7) * .55 + .26 * b.hull.trimLoad;
        const trim = clamp((angle - .17 + .041 * pressure) / .10);
        const lever = (.24 + .18 * pressure) * m.arm;
        pitch += wet * jet.z * lever * b.turbo * trim * trim * (3 - 2 * trim);
      }
    }
    yaw+=brake.y+m.dragYaw;
    roll+=brake.z;
    roll+=wet*((c.y-m.jet_height)*jet.x+(c.y-m.grip_height)*drag.x+
      corner.leanMoment)-k.rollDamping*b.bankRate;
    const gain=b.fallen?0:m.stabilization_strength*wet*b.handling.helmAssist/100*(1-m.stunt_assist_loss*m.trickBlend);
    const restore=gain*(1+fast*cSpeed.high_speed_stabilization_strength)*(1+m.slow_assist*(1-b.planing)+b.impact*m.landing_stabilization_strength*b.handling.helmLand/100);
    const curves=b.cornerConfig, speed=b.corner.normalized, sample=SeaRace.propulsion.curve;
    const a=B.point(m.reaction,-restore*sample(curves.pitch_stabilization_curve,speed)*(m.assisted_pitch_drag*b.pitchRate+m.assisted_pitch_spring*R[7]*-1),
      clamp(gain*b.corner.assist,-curves.cornering_stabilization_max_torque,curves.cornering_stabilization_max_torque),-restore*sample(curves.roll_stabilization_curve,speed)*(m.assisted_roll_drag*b.bankRate+m.assisted_roll_spring*R[1]));
    SeaRace.balanceControl.limitTorque(a,Math.min(p.maximum_stabilization_torque,m.stabilization_max_torque));
    pitch+=a.x;yaw+=a.y;roll+=a.z;
    // In countdown the starter restrains horizontal travel. The main
    // steering solver is idle, so the mooring also damps yaw drift.
    if (m.sampleTime<=3 && !b.speed && dt) {
      const rate=m.anchor_rate*SeaRace.math.deltaAngle(b.yaw,m.gridYaw);
      yaw+=clamp((rate-b.yawRate)*p.yaw_damping,-p.maximum_steering_torque,p.maximum_steering_torque);
    }
    B.point(m.torque,pitch,yaw+(m.steeringTorque||0),roll);
    b.heave+=dt*(force*m.inverse-m.gravity);
    b.hullY+=dt*b.heave;
    if(dt){
      B.impulse(b,pitch*dt,yaw*dt,roll*dt);
      B.advance(b,dt);
    }
    if (timed) m.buoyancyMs = performance.now() - start;
    b.lastSurface = m.surface;
    if (b.plunge > 0) {
      // Spray persists as the hull pushes the entry cavity open.
      b.impact = Math.max(b.impact, clamp(b.splash * b.plunge * m.depth / 0.32));
      // Refill the cavity as both bow patches submerge. Contact on the
      // stern alone should not restore the full pressure under the bow.
      const bowWet = (m.points[0].depth + m.points[1].depth) / (2 * m.max_depth);
      b.plunge = Math.max(0, b.plunge - dt * (0.25 + bowWet * (1.2 + clamp(b.heave))));
    }
  }

  function needsDetail(b) {
    const m = b.body;
    return !!(b.jump || b.onRamp || b.fallen || b.skip || m.sections ||
      m.hitTime > 0 || b.inertia.landingAge < m.inertia_config.landing_time || m.R[4] < .6);
  }

  function step(b, t, wave, dt) {
    const m = b.body;
    const cfg = b.water?.config || SeaRace.water.defaults;
    const steps = clamp(Math.round(cfg.wave_physics_substeps || 1),1,4);
    // Impacts and launches can occur after the distance decision. Return
    // to exact pressures on this tick, before applying contact forces.
    if (needsDetail(b)) {
      m.lod = false;
      m.lodMix = 0;
    } else {
      m.lodMix = clamp(m.lodMix + (m.lod ? 1 : -1)*dt/m.control_window);
    }
    if (b.onRamp) {
      dry(m);
      b.hullY = b.launchY;
      b.heave = b.deckVelocity;
      sample(b,t,wave);
    } else if (b.freeY == null) {
      // Resolve pressure and body rotation at substeps, keeping the
      // already integrated horizontal displacement and engine budget.
      // fly() already integrated the final flight step. Touchdown
      // changes momentum once. Refresh the footprint for the next tick
      // without advancing position, gravity or angular velocity twice.
      const landed = m.sampleTime === t && b.inertia.landingAge === 0;
      const n = landed ? 1 : steps;
      m.slamForce = m.slamEnergy = m.peakPatchForce = 0;
      m.slamTimer = Math.max(0, m.slamTimer-dt);
      for(let j=1; j<=n; j++){
        const at=t-(n-j)*dt/n;
        if(m.sampleTime!==at) sample(b,at,wave);
        afloat(b,landed ? 0 : dt/n,n);
      }
      // Emit one burst at the strongest patch using energy integrated over
      // the entire tick. Mean decelerations below 0.1 g produce no burst.
      if (m.slamEnergy && !m.slamTimer && m.slamForce > m.immersionConfig.impact_yield*m.total_mass_kg*m.gravity) {
        m.slamTimer = cfg.wave_slam_cooldown;
        b.impact = Math.max(b.impact,clamp(Math.sqrt(m.slamEnergy/m.inertia_config.splash_energy)));
      } else m.slamEnergy = 0;
    }
    if (b.freeY != null || b.onRamp) b.lastSurface = m.surface;
    if (!b.id) {
      spring(b, "restY", "restRate", m.surface + m.keel - m.draft, 5.4, 1, 7, dt);
      spring(b, "followY", "followRate", b.hullY + 0.113 * b.heave, 10.6, 1, 41, dt);
    }
  }
  return { fields, live, spring, reset, launch, fly, step, needsDetail };
})();
