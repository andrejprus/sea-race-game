"use strict";

// Adapt the world-space field to the existing body-frame solvers. A local
// stream already includes orbital motion. No separate current impulse.
SeaRace.waveRace = (() => {
  const { clamp } = SeaRace.math;
  function setup(race, track, options) {
    const m = race.racers[0].body;
    const water = SeaRace.water.create(track, {
      wave_physics_lod_distance:m.lod_distance, ...options, water_gravity:m.gravity, water_density:m.water_density,
    });
    const attach = target => Object.defineProperty(target, "water", {value:water, configurable:true});
    attach(race);
    // A prescribed laboratory flow takes precedence over wind-driven drift.
    race.weatherCurrent = water.dynamic && options?.current_velocity == null && options?.current_strength == null;
    for (const r of race.racers) {
      attach(r);
      r.sea = {};
      r.surface = {};
      r.waveJump = { active:false, height:0, distance:0, landing:0, impact:0, inverted:false };
      if (r.id) r.wavePlan = { point:{}, sample:{}, risk:0, offset:0 };
    }
    water.debug = water.config.wave_debug_enabled;
    if(track.plan)Object.defineProperty(water,"course",{value:track});
    if (Object.isExtensible(track)) attach(track);
    // The mutable mooring map belongs to the provider, never to the geometry.
    for (const p of track.ramps || []) if (p && Object.isExtensible(p)) attach(p);
  }

  function update(race, track, t, dt, weather) {
    const sea = race.sea, water = race.water;
    sea.wave = Number.isFinite(weather.wave) ? clamp(weather.wave,0,5) : .75;
    const c=water.config;
    sea.windX = Number.isFinite(weather.windX) ? weather.windX : c.wind_speed*Math.sin(c.wind_direction);
    sea.windZ = Number.isFinite(weather.windZ) ? weather.windZ : c.wind_speed*Math.cos(c.wind_direction);
    const flow = race.weatherCurrent && water.dynamic;
    sea.currentX = Number.isFinite(weather.currentX) ? weather.currentX :
      c.current_velocity.x + (flow && Number.isFinite(weather.streamX) ? weather.streamX : 0);
    sea.currentZ = Number.isFinite(weather.currentZ) ? weather.currentZ :
      c.current_velocity.z + (flow && Number.isFinite(weather.streamZ) ? weather.streamZ : 0);
    water.update(t,dt,sea);
    sea.currentX=water.currentX;
    sea.currentZ=water.currentZ;
    SeaRace.ramps.update(track,water,t,dt);
    for (const r of race.racers) {
      if (r.finishTime != null) continue;
      const s = water.sample(r.x,r.z,t,r.surface), local = r.sea;
      water.encounter(s,r,r.waveEncounter??={});
      local.currentX = s.vx;
      local.currentZ = s.vz;
      local.windX = sea.windX + (s.gustX || 0);
      local.windZ = sea.windZ + (s.gustZ || 0);
      local.grip = s.grip ?? 1;
      local.resistance = s.resistance ?? 0;
      local.wave = clamp(s.steepness * 4 + s.turbulence * 2 + s.amplitude, 0, 3);
      local.density = s.density;
      r.velocity.wake = s.wake;
    }
  }

  // At each navigation decision inspect the centreline and two attainable
  // alternatives. The planner changes helm and throttle only.
  function risk(r, track, lane, horizon, distance) {
    const plan = r.wavePlan, p = SeaRace.routes.look(track,r,distance,lane,plan.point);
    const s = r.water.sample(p.x,p.z,r.water.time+horizon,plan.sample);
    const face = (s.dx*p.fx+s.dz*p.fz)*r.speed+s.rate;
    const beam = Math.abs(s.dx*p.rx+s.dz*p.rz);
    const closing = Math.max(0,face-(r.jump ? r.jumpVelocity-r.body.gravity*horizon : r.heave));
    const rise = Math.max(0,s.height-r.surface.height);
    const encounter=Math.abs((s.kx*p.fx+s.kz*p.fz)*r.speed-s.omega);
    const unload=clamp((s.amplitude*encounter*encounter-r.body.gravity)/(3*r.body.gravity));
    const bow=clamp((rise+r.body.arm*(r.trim+s.dx*p.fx+s.dz*p.fz))/r.body.max_depth);
    const bank=clamp(Math.abs(r.bank+r.bankRate*horizon)*beam);
    const cross=Math.abs(s.currentX*p.rx+s.currentZ*p.rz);
    const wash=clamp((s.aeration||0)+cross/Math.max(1,r.speed));
    const deep=clamp((r.body.noseWet||0)-r.body.draft/r.body.max_depth);
    return clamp(Math.max(0,closing-1.6)/10+beam*.85+s.turbulence*.32+Math.abs(s.wake)*2+
      rise*.17+unload*.19+bow*.085+bank*.35+wash*.18+deep*.12);
  }

  function pathRisk(r,track,lane,horizon,distance){
    if (r.body.lod && r.body.lodMix === 1) return risk(r,track,lane,horizon,distance);
    const near=risk(r,track,lane,horizon*.48,distance*.48);
    const far=risk(r,track,lane,horizon,distance);
    return Math.max(.85*near,far);
  }
  function navigate(r, track, lane, accuracy) {
    const plan = r.wavePlan, m = r.body;
    const air = r.jump > 0;
    const horizon = air ? clamp((r.jumpVelocity + Math.sqrt(r.jumpVelocity**2+2*m.gravity*r.jump))/m.gravity,.08,1.3)
      : .36+.29*accuracy;
    let distance = r.speed*horizon + (air ? 0 : 1);
    let atRamp = false;
    for (const p of track.ramps || []) {
      if (!p) continue;
      const ahead = p.distance - r.progress % track.length;
      if (ahead>5 && ahead<distance+9 && Math.abs(p.lane-lane)<4) {
        distance = ahead-5;
        atRamp = true;
        break;
      }
    }
    const arrival=atRamp?Math.min(horizon,distance/Math.max(1,r.speed)):horizon;
    const base=pathRisk(r,track,lane,arrival,distance);
    let best = base, offset = 0;
    if (!air && !r.onRamp && base > .14) {
      for (let side=-1;side<=1;side+=2) {
        const shift=side*Math.min(3.2,distance*.24)*accuracy;
        const value=pathRisk(r,track,lane+shift,arrival,distance)+.08;
        if (value<best) { best=value; offset=shift; }
      }
    }
    const instability = (1-m.stability) + r.skid + (1-r.immersion);
    const danger = clamp(best*(1+.18*instability+(atRamp?.22:0))-.16);
    plan.risk += (danger-plan.risk)*(.16+.27*accuracy);
    plan.offset += (offset-plan.offset)*.24;
    return plan;
  }

  function land(r, race, contact) {
    const m = r.body, p = m.points[m.entryIndex]?.world || r;
    const energy = Math.max(0, contact.work);
    const q=m.points[m.entryIndex], water=q?.water;
    const depth=water?Math.max(0,water.height-p.y):0;
    const transfer=clamp(.45+.35*contact.area/m.area+.2*clamp(depth/m.draft));
    r.waveJump.landing=energy;
    if(r.waveFlight)r.waveJump.distance=Math.hypot(r.x-r.waveJump.x,r.z-r.waveJump.z);
    const hit = race.water.impact(p.x,p.z,race.time+3,energy*transfer,
      r.vx-(water?.vx||0),r.vz-(water?.vz||0),"landing");
    r.landingSpeed = hit?.wave_speed ?? 0;
    if (!r.id && r.waveFlight) race.events.push({ type:"waveLand", impact:r.impact, contact });
  }
  function emit(race) {
    const t = race.time+3;
    // Emit only after the whole fleet has read the same field.
    for (const r of race.racers) {
      if (r.finishTime != null) continue;
      const m = r.body;
      const j=r.waveJump;
      if(r.waveFlight){
        j.height=Math.max(j.height,r.jump);
        j.distance=Math.hypot(r.x-j.x,r.z-j.z);
      }
      j.active=!!r.waveFlight;
      const inverted=m.R[4]<0;
      if(inverted&&!j.inverted&&m.depth>0&&!m.slamEnergy) {
        const speed=m.rail*r.bankRate;
        race.water.impact(r.x,r.z,t,.5*m.total_mass_kg*speed*speed*clamp(m.depth/m.draft),
          -Math.cos(r.yaw)*speed,Math.sin(r.yaw)*speed,"impact");
      }
      j.inverted=inverted;
      if (!r.jump && !r.onRamp && m.depth>0) {
        const segment = race.water.emitWake(r,t);
        if (segment) r.wakeSpeed = segment.wave_speed;
        if (m.slamEnergy>0) {
          j.impact=m.slamEnergy;
          const p = m.slamPoint;
          race.water.impact(p.x,p.z,t,m.slamEnergy,r.vx,r.vz,"impact");
          if (!r.id) race.events.push({type:"waveHit",energy:m.slamEnergy,area:m.wettedArea,impact:clamp(m.slamForce*m.inverse/(m.gravity*4)),side:r.bankRate});
        }
      }
    }
  }
  return { setup, update, navigate, land, emit };
})();
