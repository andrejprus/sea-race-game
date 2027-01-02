"use strict";

SeaRace.hydro = (() => {
  // Hull-frame forward and starboard speeds are independent of yaw. Positive
  // helm is starboard, which decreases yaw in the renderer’s +Z-forward frame.
  const { defaults } = SeaRace.mass;
  const { set } = SeaRace.inertia;
  const unit = (v) => Math.max(0, Math.min(1, v));
  const limit = (v, max) => Math.min(max, Math.max(-max, v));
  const relax = (v, target, rate, dt) => v + (target - v) * -Math.expm1(-rate * dt);
  const smooth = (v) => unit(v) ** 2 * (3 - 2 * unit(v));
  const C = SeaRace.cornering, { turnRate } = C;

  function reset(r) {
    C.reset(r);
    r.turnLoad = 0;
    r.jet = r.nozzle = r.bucket = r.yawRate = r.skid = r.acceleration = 0;
    r.chine = r.rpm = r.plunge = r.planing = r.flowSpeed = 0;
    r.skip = r.skipCount = r.splash = 0;
    r.reverse = r.braking = false;
    r.immersion = 1;
    r.entry = {};
    r.body.entrySpeed = r.body.landingImpulse = 0;
    r.inertia.lastLanding = null;
    r.inertia.landing_loss = 0;
    SeaRace.propulsion.reset(r);
    SeaRace.braking.reset(r);
  }

  // Setup grows plain records in stages. Materialize the complete layouts
  // once, before binding water and contacts. Existing references to vectors,
  // sensors and typed arrays must survive. Never rebind on a rescue/reset.
  function finalize(r) {
    r.body = { ...r.body };
    r.corner = { ...r.corner };
    r.engine = { ...r.engine };
    r.brake = { ...r.brake };
  }

  function controls(r, throttle, brake, steer, dt, sea) {
    // Keep driver demand even when the brake interlock blocks forward power.
    r.engine.input = throttle;
    if (r.chine > 0 && !r.jump && !r.onRamp && r.body.wetPoints) {
      r.chine *= Math.exp(-dt / r.body.inertia_config.landing_grip_time);
      if (r.chine < .001) r.chine = 0;
    }
    const a=r.corner;
    a.sin=Math.sin(r.yaw); a.cos=Math.cos(r.yaw);
    const vx=r.vx-(sea?.currentX||0), vz=r.vz-(sea?.currentZ||0);
    a.forward=vx*a.sin+vz*a.cos;
    a.side=-vx*a.cos+vz*a.sin;
    r.flowSpeed=Math.hypot(vx,vz);
    const boost=SeaRace.braking.controls(r, throttle, brake, dt);
    SeaRace.steering.controls(r,steer*(sea?.grip ?? 1),dt);
    return boost;
  }

  function glide(r, sea, dt) {
    const m = r.body;
    const ax = sea.windX - r.vx, az = sea.windZ - r.vz;
    // Both the deck on ascent and the exposed bottom on descent add drag
    // in proportion to the air flow normal to the keel.
    const R=m.R;
    const normal = Math.abs(ax*R[3] - r.jumpVelocity*R[4] + az*R[5]);
    const flow = Math.hypot(ax, az, r.jumpVelocity);
    const k = 0.5 * m.air_density * SeaRace.speed.frontal(r) * m.inertia_config.air_drag_coefficient * (flow + m.inertia_config.air_normal_drag * normal) * m.inverse;
    const impulse = -Math.expm1(-k * dt);
    const f = m.total_mass_kg * impulse / dt;
    set(r.inertia.air, f * ax, -f * r.jumpVelocity, f * az);
    r.engine.airDrag = f * flow;
    r.vx += impulse * ax;
    r.vz += impulse * az;
    r.jumpVelocity *= 1 - impulse;
  }

  function resistance(r, plane, rough, coast, slope, loss, forward, dt) {
    const m = r.body, v = Math.abs(r.corner.forward), p = m.inertia_config, d = r.drive;
    const rho = m.localDensity || m.water_density;
    const c=m.immersionConfig, curve=SeaRace.propulsion.curve;
    r.velocity.wetArea = m.wettedArea;
    const hump = p.hump_drag * Math.exp(-(((v - p.hump_speed_fraction * m.planingSpeed) / p.hump_width) ** 2));
    const a=r.corner;
    const spray=SeaRace.propulsion.curve(r.cornerConfig.cornering_drag_curve,
      Math.abs(a.side)/Math.max(r.cornerConfig.min_speed,r.flowSpeed));
    const area = m.dragArea * (1 + .55 * r.damage.hull + (r.sea?.resistance || 0)) *
      (1 + d.turn_drag * spray + d.bow_wave_drag * Math.max(0,slope));
    const wetted=unit(m.depth/p.wetted_depth);
    const profile=curve(c.planing_drag_coefficient_curve,plane);
    const form=p.forward_drag_coefficient*p.water_drag_coefficient;
    const glide=profile*(1+plane*(p.planing_drag_coefficient-1));
    const scale=area*form*(glide+d.immersion_drag*(1-plane));
    r.velocity.dragQ=m.dragQ*scale;
    r.inertia.waterFactor=form*glide*wetted;
    const chop = plane * (p.rough_drag * rough + p.spray_drag * r.chine);
    const entry = .5 * rho * m.area * p.entry_drag * v * v * r.plunge;
    // Redirecting momentum throws water outboard. Pay that work once
    // along the keel, using only the non-dissipative part of rail force.
    const pressure = .5 * rho * a.sideArea * v * v;
    const induced = pressure > 0
      ? Math.min(d.induced_limit * Math.abs(a.lift), d.induced_drag * a.lift ** 2 / pressure)
      : 0;
    const fixed=-Math.sign(forward)*form*wetted*((p.skin_drag+hump+p.coast_drag*coast+chop+entry+induced)
      *unit(v/p.low_speed_blend)+loss);
    const drag=m.patchForward*scale+fixed;
    // Do not change the direction of relative travel in a single impulse.
    const cap=drag*forward<0?Math.min(1,Math.abs(forward*m.total_mass_kg/(dt*drag))):1;
    a.forwardDrag=drag*cap;
    r.engine.waterDrag=Math.abs(a.forwardDrag);
    m.planingDrag=Math.abs(m.patchForward*area*form*glide*plane*cap);
    SeaRace.immersion.distribute(r,scale,fixed,cap);
  }

  function propel(r, sea, assisted, dt) {
    if (!r.water?.debug) return integrate(r, sea, assisted, dt);
    const start = performance.now();
    integrate(r, sea, assisted, dt);
    r.body.hydroMs = performance.now() - start;
  }

  function integrate(r, sea, assisted, dt) {
    const a = r.corner, m = r.body;
    const cx = sea.currentX || 0, cz = sea.currentZ || 0;
    const vx = r.vx - cx, vz = r.vz - cz;
    const v = r.flowSpeed;
    const plane = SeaRace.propulsion.planing(r, v, dt);
    r.velocity.fast = plane * smooth((v - 16) / 26);
    r.velocity.wetArea = r.velocity.dragQ = 0;
    SeaRace.propulsion.update(r, dt, assisted);
    const e = r.engine;
    const drive = r.fallen ? 0 : e.command * r.immersion * (1 - r.bucket);
    // Aerated shallows starve the jet intake. Weed/curtains also increase
    // wetted drag. Both apply in the water frame, never as a speed clamp.
    const lossOfFeed = r.jump || r.onRamp ? 0 : (sea.resistance || 0);
    const force = (e.thrust + e.assist)*(1-.68*lossOfFeed);
    const alongJet = force * Math.cos(r.nozzle), sideJet = force * Math.sin(r.nozzle);
    SeaRace.balance.point(m.jetForce,sideJet,0,alongJet);
    SeaRace.balance.point(m.dragForce,0,0,0);
    C.turn(r,sea,plane,drive,dt);
    if (r.jump > 0) return glide(r, sea, dt);
    if (r.onRamp) return;
    const fx=a.sin, fz=a.cos, side=a.side;
    const rough = Math.max(0, sea.wave - 0.75) + (sea.turbulence || 0);
    const coast = (1 - drive) * plane;
    C.rail(r,rough,assisted,coast,dt);
    let forward=a.u, lateral=a.w;
    const slope = limit((m.along * forward + m.cross * side) / (v || 1), r.drive.face_slope);
    // Project wave pressure along both hull axes. Relative orbital
    // velocity is already present in the fluid-frame speeds above.
    e.waveForce = -m.support * limit(m.along,r.drive.face_slope) * r.drive.wave_gravity * plane;
    const crossForce = -m.support * limit(m.cross,r.drive.face_slope) * (r.water?.config.wave_pressure_side || 0);
    const loss = Math.max(0, slope * v + m.surfaceRate - r.heave) * Math.abs(slope) * r.drive.wave_loss * m.total_mass_kg;
    const p = m.inertia_config;
    resistance(r,plane,rough,coast,slope,loss,forward,dt);
    e.waveForce *= r.inertia.waterFactor;
    forward += (a.forwardDrag + e.waveForce)*dt*m.inverse;
    lateral += crossForce*dt*m.inverse;
    const q = r.brake;
    SeaRace.braking.resolve(r, forward, lateral, dt);
    SeaRace.balance.point(m.dragForce,(side-lateral)*m.total_mass_kg/dt,0,
      (forward-a.forward)*m.total_mass_kg/dt);
    set(r.inertia.water,(forward*fx-lateral*fz-vx)*m.total_mass_kg/dt,0,
      (forward*fz+lateral*fx-vz)*m.total_mass_kg/dt);
    set(r.inertia.jet, alongJet * fx + sideJet * fz, 0, alongJet * fz - sideJet * fx);
    set(r.inertia.brake, q.along * fx + q.across * fz, 0, q.along * fz - q.across * fx);
    forward += (alongJet + q.along) * dt * m.inverse;
    lateral -= (sideJet + q.across) * dt * m.inverse;
    const ax = sea.windX - r.vx, az = sea.windZ - r.vz;
    const wind = Math.hypot(ax, az);
    const air = .5 * m.air_density * SeaRace.speed.frontal(r) * p.air_drag_coefficient * wind;
    set(r.inertia.air, air * ax, 0, air * az);
    e.airDrag = air * wind;
    r.vx = cx + forward * fx - lateral * fz + r.inertia.air.x * dt * m.inverse;
    r.vz = cz + forward * fz + lateral * fx + r.inertia.air.z * dt * m.inverse;
  }

  // Read back after collisions and course limits, so the HUD, spray and
  // boost reward measure the same real motion regardless of steering input.
  function measure(r, dt, sea) {
    const previous = r.inertia.prevV;
    const before = Math.hypot(previous.x, previous.z);
    r.speed = Math.hypot(r.vx, r.vz);
    r.acceleration = r.inertia.reset ? 0 : relax(r.acceleration, (r.speed - before) / dt, r.drive.acceleration_filter, dt);
    r.slip = -(r.vx - sea.currentX) * Math.cos(r.yaw) + (r.vz - sea.currentZ) * Math.sin(r.yaw);
  }

  return { get g() { return defaults.gravity; }, reset, finalize, controls, propel, measure, turnRate, touchdown:SeaRace.waterEntry.touchdown };
})();
