"use strict";

SeaRace.ramps = (() => {
  // The deck, waterline and trajectory are shared by physics, both renderers
  // and previews. Dimensions in metres, origin at the centre, bow along +Z.
  const length = 9.6,
    half = 3.35;
  const { arcade } = SeaRace.mass;
  const { clamp } = SeaRace.math;
  const height = (u) => -0.135 + 0.815 * u + 1.12 * u * u;
  const slope = (u) => Math.atan((0.815 + 2.24 * u) / length);
  // The existing moored launch decks have four pontoon patches. Lines
  // constrain horizontal motion and resist vertical displacement and tilt.
  const defaults = Object.freeze({
    mass: 8400, draft: .32, freeboard: .122, longitudinal: 3.4, transverse: 2.45,
    heaveAnchor: .45, pitchAnchor: 2.8, rollAnchor: 3.7, damping: .84,
    travel: .86, tilt: .13, complianceRate: 12, maximumEntryRate: 2.6, pitchResponse: 1.65,
  });
  const state = (p,water) => p.mobile ? p : (water?.moorings || p.water?.moorings)?.get(p);
  function seaLevel(p, t, w) {
    const f = state(p,w);
    if (f && t >= f.time-f.step-1e-8 && t <= f.time+1e-8) return f.y+(t-f.time)*f.v;
    if (p.floating === false) return p.baseY ?? defaults.freeboard;
    // Menu previews and historical frames without a mooring simulation.
    const sample = SeaRace.weather.height;
    const dx = p.fx * defaults.longitudinal, dz = p.fz * defaults.longitudinal;
    return defaults.freeboard + (3*defaults.heaveAnchor*(p.y||0)+
      sample(p.x,p.z,t,w)+sample(p.x-dx,p.z-dz,t,w)+
      sample(p.x+dx,p.z+dz,t,w))/(3*(1+defaults.heaveAnchor));
  }
  function pitch(p,t,w) {
    const f = state(p,w);
    return f && Math.abs(t-f.time)<=f.step+1e-8 ? f.pitch+(t-f.time)*f.pitchRate : 0;
  }
  function roll(p,t,w) {
    const f = state(p,w);
    return f && Math.abs(t-f.time)<=f.step+1e-8 ? f.roll+(t-f.time)*f.rollRate : 0;
  }
  function update(track,water,t,dt) {
    if (!track.ramps) return;
    const map = water.moorings ??= new Map();
    const d = defaults, g = water.config.water_gravity;
    const yBase = water.config.base_water_height + d.freeboard;
    for (const p of track.ramps) {
      if (!p || p.floating === false) continue;
      const y0 = yBase + (p.y || 0);
      let f = map.get(p);
      if (!f) {
        const mass = Number.isFinite(p.mass) && p.mass>0 ? p.mass : d.mass;
        const stiffness = mass*g/d.draft;
        f = { mass, stiffness, time:t, step:dt, y:y0, v:0, pitch:0, roll:0, pitchRate:0, rollRate:0,
          load:0, fore:0, side:0, iPitch:mass*length**2/12, iRoll:mass*half**2/3, sample:{} };
        map.set(p,f);
      }
      f.time = t;
      f.step = dt;
      const k = f.stiffness, a=d.longitudinal, b=d.transverse;
      let lift = -k*d.heaveAnchor*(f.y-y0)-f.load;
      let mx = -k*d.pitchAnchor*a*a*f.pitch+f.fore;
      let mz = -k*d.rollAnchor*b*b*f.roll+f.side;
      for(let j=0;j<4;j++) {
        const u=(j<2?a:-a), v=(j&1?b:-b);
        const w=water.sample(p.x+p.fx*u+p.rx*v,p.z+p.fz*u+p.rz*v,t,f.sample,"level");
        const draft=clamp(w.height+d.freeboard+d.draft-f.y+u*f.pitch+v*f.roll,0,3*d.draft);
        const force=k*.25*(draft*w.density/water.config.water_density-d.draft);
        lift+=force; mx-=force*u; mz-=force*v;
      }
      const damp=2*d.damping;
      f.v+=dt*(lift/f.mass-damp*Math.sqrt(k*(1+d.heaveAnchor)/f.mass)*f.v);
      f.pitchRate+=dt*(mx/f.iPitch-damp*Math.sqrt(k*a*a*(1+d.pitchAnchor)/f.iPitch)*f.pitchRate);
      f.rollRate+=dt*(mz/f.iRoll-damp*Math.sqrt(k*b*b*(1+d.rollAnchor)/f.iRoll)*f.rollRate);
      f.y=clamp(f.y+dt*f.v,y0-d.travel,y0+d.travel);
      f.pitch=clamp(f.pitch+dt*f.pitchRate,-d.tilt,d.tilt);
      f.roll=clamp(f.roll+dt*f.rollRate,-d.tilt,d.tilt);
      if(Math.abs(f.y-y0)>=d.travel) f.v=0;
      if(Math.abs(f.pitch)>=d.tilt) f.pitchRate=0;
      if(Math.abs(f.roll)>=d.tilt) f.rollRate=0;
      f.load=f.fore=f.side=0;
    }
  }
  function deckY(p,t,w,u,cross,scale) {
    const trim=pitch(p,t,w), bank=roll(p,t,w);
    return seaLevel(p,t,w) + Math.cos(bank)*(Math.cos(trim)*scale*height(clamp(u)) -
      Math.sin(trim)*(u-.5)*length) - Math.sin(bank)*cross;
  }
  function position(track, target, index) {
    // Look for a sustainable runout in this sector. Score the entire
    // corridor a fast hull will need, not just curvature under the kicker.
    let choice = null,
      best = Infinity;
    for (let d = -52; d <= 52; d += 4) {
      if (index === 0 && d !== 0) continue;
      const distance = target + d;
      if (distance < 24 || track.length - distance < 79) continue;
      if ([0.135, 0.37, 0.617, 0.87].some((f) => Math.abs(f * track.length - distance) < 20)) continue;
      const turn = track.path(distance + 22).curvature;
      const inner = Math.abs(turn) < 0.002 ? ((track.index + index) % 2 ? 1 : -1) : Math.sign(turn);
      let lane = inner * Math.min(track.width * 0.39, 7.2);
      if (index === 0) {
        // Follow the actual tangent from the starting slot, in either
        // direction. The lane moves, the rider receives no steering input.
        const start = track.path(-12);
        const mid = track.path(distance);
        const ahead = (mid.x - start.x) * mid.fx + (mid.z - start.z) * mid.fz;
        const toCentre = ahead / Math.max(0.7, start.fx * mid.fx + start.fz * mid.fz);
        const cross =
          (start.x + start.fx * toCentre - mid.x) * mid.rx +
          (start.z + start.fz * toCentre - mid.z) * mid.rz;
        // Account for current during the approach from the grid. This
        // positions the physical deck once, independent of the racer.
        const flow = (track.currentX || 0) * mid.rx + (track.currentZ || 0) * mid.rz;
        lane = track.openingRamp?.lane ?? (clamp(cross, -1.45, 1.45) + 4 * flow);
      }
      const point = track.path(distance, lane);
      let risk = Math.abs(d) * 0.036;
      for (const s of [-7, 6, 16, 30, 44, 55]) {
        const land = track.path(distance + s);
        const x = point.x + s * point.fx - land.x;
        const z = point.z + s * point.fz - land.z;
        const spread = Math.abs(x * land.rx + z * land.rz);
        risk += Math.max(0, spread - track.width * 0.56) ** 2 + Math.abs(land.curvature) * 6;
      }
      if (risk < best) {
        best = risk;
        choice = { ...point, distance, lane, index };
      }
    }
    return choice;
  }
  function layout(track) {
    if(track.plan) return SeaRace.furniture.ramps(track,position);
    const first = track.openingRamp?.distance ?? (31 + (track.index % 5));
    return [first, track.length * 0.284, track.length * 0.726].map((target, i) =>
      position(track, target, i),
    );
  }

  function dismount(b) {
    b.deck = 0;
    b.deckPitch = 0;
    b.onRamp = null;
  }
  function detach(b, race, bump, edge) {
    const p = b.onRamp;
    const through = (b.vx-(p.vx||0))*p.fx + (b.vz-(p.vz||0))*p.fz;
    if(p.mobile) {
      SeaRace.platforms.release(race,p);
      b.deckExit=p.id;
    }
    // Deck reaction has already rotated the velocity. Release the
    // constraint without changing any angular or horizontal component.
    b.speed = Math.hypot(b.vx, b.vz);
    b.jump = Math.max(0.012, b.deck);
    b.jumpVelocity = b.deckVelocity + (bump ? arcade.kickSpeed : 0);
    b.skipCount = 0;
    SeaRace.motion.launch(b, b.launchY);
    b.nextJump = race.time + arcade.rampDelay;
    // A head sea may leave little forward speed at the lip. Count a real
    // upward departure even then. Sliding off the side is still a fall.
    const launch = !edge && through > b.body.inertia_config.idle_speed && b.jumpVelocity > 0;
    b.takeoff = { x: b.x, z: b.z, time: race.time, ramp: p.index, launch };
    dismount(b);
    if (!b.id && b.takeoff.launch) race.events.push({ type: "jump", ramp: p.index });
  }

  // Sweep in deck coordinates. Crossing a high edge from the outside
  // hits the fascia. A keel descending from above rides onto the deck.
  const fascia = { body:{ inverse:0 }, vx:0, vz:0 };
  function edgeHit(b, race, p, nx, nz, fraction, dt) {
    const m=b.body, B=SeaRace.balance;
    B.axes(b);
    const normal=B.unrotate(m.R,nx,0,nz,m.tmp);
    const point=B.point(m.collision,-m.rail*normal.x,.12,-m.arm*normal.z);
    const hit=B.world(b,point,m.tmp);
    const vx=b.vx, vz=b.vz;
    fascia.vx=(p.vx||0)+(p.spin||0)*(hit.z-p.z);
    fascia.vz=(p.vz||0)-(p.spin||0)*(hit.x-p.x);
    const j=B.obstacle(b,fascia,nx,nz,hit.x,hit.y,hit.z,dt);
    const remaining=(1-fraction)*dt;
    b.x+=(b.vx-vx)*remaining;
    b.z+=(b.vz-vz)*remaining;
    const overlap=(b.x-p.x)*nx+(b.z-p.z)*nz;
    const edge=(Math.abs(nx*p.fx+nz*p.fz)>.5 ? length*.5 : half);
    const depth=Math.max(0,edge-overlap);
    b.x+=depth*nx; b.z+=depth*nz;
    b.speed=Math.hypot(b.vx,b.vz);
    if (!j) return;
    if (b.water && m.depth>0) b.water.impact(b.x,b.z,race.time+3,m.contactLoss,nx,nz,"impact");
    SeaRace.impacts.strike(b,race,"ramp",j,p.index,nx,nz);
  }

  function contact(b, race, track, wave, dt) {
    if (b.finishTime !== null) return;
    // The final buoyancy substeps rotate and translate the keel *after*
    // this sweep. Remember which solid surface was still below the keel at
    // the end of the prediction. The flag is good for one tick, one rider
    // and one deck, and only while inside its footprint.
    const above = b.overDeck;
    b.overDeck = null;
    for (const p of race.route?.decks ?? track.ramps) {
      if(p.mobile && p!==b.onRamp && (p.hidden || !p.accepting || b.edgeId!==p.edgeId))continue;
      if(race.route && !p.mobile && b.edgeId==="B" && b.committed)continue;
      const offsetX = b.x - p.x, offsetZ = b.z - p.z;
      let along = offsetX * p.fx + offsetZ * p.fz;
      let cross = offsetX * p.rx + offsetZ * p.rz;
      let u = along / length + 0.5;
      if (p.mobile&&b.deckExit===p.id) {
        if(Math.abs(along)<length*.61&&Math.abs(cross)<half+1)continue;
        b.deckExit=null;
      }
      const relX=b.vx-(p.vx||0)-(p.spin||0)*offsetZ;
      const relZ=b.vz-(p.vz||0)+(p.spin||0)*offsetX;
      const speed = relX * p.fx + relZ * p.fz;
      const entering = !b.onRamp;
      const fromAir = entering && b.jump > 0;
      const scale = Number.isFinite(p.heightScale) ? clamp(p.heightScale, 0.25, 2) : 1;
      const water = race.water || wave;
      const t = race.time + 3;
      if (entering) {
        // Transform each endpoint in the platform frame at its own tick.
        const ox=b.startX-(p.startX??p.x),oz=b.startZ-(p.startZ??p.z);
        const fx=p.startFx??p.fx,fz=p.startFz??p.fz;
        const old=.5+(ox*fx+oz*fz)/length,oldCross=oz*fx-ox*fz;
        const du=u-old, dc=cross-oldCross;
        if (Math.min(u,old)>1 || Math.max(u,old)<0 ||
            Math.min(cross,oldCross)>half || Math.max(cross,oldCross)<-half) continue;
        // Clip the whole path against both axes, including a complete
        // crossing with neither endpoint inside the deck rectangle.
        const enterU = du ? ((du>0 ? 0 : 1)-old)/du : -Infinity;
        const enterSide = dc ? (-Math.sign(dc)*half-oldCross)/dc : -Infinity;
        const enter = Math.max(0, enterU, enterSide);
        const leave = Math.min(1, du ? ((du>0 ? 1 : 0)-old)/du : Infinity,
          dc ? (Math.sign(dc)*half-oldCross)/dc : Infinity);
        if (enter>leave || leave<=0) continue;
        const keel=b.body.keel*b.body.R[4];
        // Flight already advanced the vertical coordinate. A floating
        // hull advances after this sweep, so include its pending heave.
        const endY = b.jump || b.inertia.landingAge === 0 ? b.hullY : b.hullY + b.heave * dt;
        const gap = f => b.startY + f*(endY-b.startY) - keel -
          deckY(p,t-(1-f)*dt,water,old+du*f,oldCross+dc*f,scale);
        const settled = enter===0 && above===p.index && old>=0 && old<=1 && Math.abs(oldCross)<=half;
        const below = !settled && gap(enter) < -1e-8;
        if (below && enter === enterSide) {
          const side = -Math.sign(dc);
          edgeHit(b,race,p,side*p.rx,side*p.rz,enter,dt);
          return;
        }
        if (below && enter === enterU && du<0) {
          edgeHit(b,race,p,p.fx,p.fz,enter,dt);
          return;
        }
        if (gap(leave)>0) {
          if (race.route && leave===1) b.overDeck=p.index;
          continue;
        }
        if (below) {
          // The low leading lip is a ride-on surface, including when a
          // trough has left the descending keel momentarily airborne.
          const lowEntry = b.waveFlight && old<=0 && b.jumpVelocity<=0;
          if ((b.jump && !lowEntry) || (old>0 && u>.124) || speed<=0) continue;
        }
        if (leave<1) {
          // A fast diagonal pass can be above one edge and below the
          // next. Keep only the travel up to the first deck contact.
          let lo=enter, hi=below ? enter : leave;
          for (let i=0; i<12 && hi>lo; i++) {
            const mid=(lo+hi)*.5;
            if (gap(mid)>0) lo=mid;
            else hi=mid;
          }
          u=clamp(old+du*hi);
          along=(u-.5)*length;
          cross=clamp(oldCross+dc*hi,-half,half);
          b.x=p.x+along*p.fx+cross*p.rx;
          b.z=p.z+along*p.fz+cross*p.rz;
          b.hullY=b.startY+hi*(endY-b.startY);
        }
        // A grazing entry may exit at the side before the first deck step.
        // Use the swept contact height or the end of the pending heave,
        // never the launch height left by a previous ramp.
        b.launchY = leave < 1 ? b.hullY : endY;
        // The water or air solver already supplied this tick's impulse.
        b.onRamp = p;
        b.deckVelocity = b.jump ? b.jumpVelocity : b.heave;
        if (b.jump) {
          b.jump = b.jumpVelocity = 0;
          b.freeY = b.takeoff = null;
          b.waveFlight = false;
        }
      }
      if (b.onRamp !== p) continue;
      if (u < 0) {
        dismount(b);
        return;
      }
      if (Math.abs(cross) > half - 0.02) {
        detach(b, race, false, true);
        return;
      }
      const m = b.body;
      const load = clamp(u * m.deck_load_rate);
      const f = state(p,water);
      const deck = deckY(p,t,water,u,cross,scale) + m.keel*m.R[4];
      const trim=pitch(p,t,water), bank=roll(p,t,water);
      const theta = Math.atan(scale*Math.tan(slope(clamp(u))))-trim;
      const acrossV=relX*p.rx+relZ*p.rz;
      const platformV=f ? f.v-f.pitchRate*along-f.rollRate*cross-bank*acrossV : 0;
      const sin = Math.sin(theta), cos = Math.cos(theta);
      // Constrain the incoming velocity to the tangent. Work against
      // gravity and Coulomb friction uses the actual normal load on the arc.
      const alongV = speed * cos + (b.deckVelocity-platformV) * sin;
      const closing = fromAir ? speed * sin - (b.deckVelocity - platformV) * cos : 0;
      const curvature = scale * (2.24 / length ** 2) * cos ** 3;
      const normal = m.total_mass_kg * (m.gravity * cos + curvature * alongV ** 2);
      const k = b.inertia, e = b.engine;
      const direction = b.yaw + b.nozzle;
      const drive = entering ? 0 : (e.thrust + e.assist) *
        (Math.sin(direction) * p.fx + Math.cos(direction) * p.fz) * cos;
      // Entry has already received the water impulse. On subsequent ticks
      // resolve only the remaining wet stream along the deck tangent.
      let braking = 0;
      if (!entering) {
        const q = b.brake;
        const align = Math.cos(b.yaw)*p.fz + Math.sin(b.yaw)*p.fx;
        const cross = Math.cos(b.yaw)*p.fx - Math.sin(b.yaw)*p.fz;
        SeaRace.braking.resolve(b, alongV*cos*align, -alongV*cos*cross, dt);
        braking = (q.along*align + q.across*cross)*cos;
        SeaRace.inertia.set(k.brake, braking*cos*p.fx, braking*sin, braking*cos*p.fz);
      }
      const head = alongV + ((b.vx-relX)*p.fx+(b.vz-relZ)*p.fz)*cos - (race.sea.windX * p.fx + race.sea.windZ * p.fz) * cos;
      const air = entering ? 0 : .5 * m.air_density * SeaRace.speed.frontal(b) * m.inertia_config.air_drag_coefficient * head * Math.abs(head);
      if (!entering) {
        SeaRace.inertia.set(k.jet, drive*cos*p.fx, drive*sin, drive*cos*p.fz);
        SeaRace.inertia.set(k.air, -air*cos*p.fx, -air*sin, -air*cos*p.fz);
        e.airDrag = Math.abs(air);
      }
      const free = alongV + ((drive + braking - air) * m.inverse - m.gravity * sin) * dt;
      const resistance = m.friction * normal;
      const tangent = free - Math.sign(free) * Math.min(Math.abs(free), resistance * dt * m.inverse);
      const delta = tangent * cos - speed;
      b.vx += delta * p.fx;
      b.vz += delta * p.fz;
      b.speed = Math.hypot(b.vx, b.vz);
      if (f && !p.mobile) {
        f.load += normal*cos*load;
        f.fore += normal*cos*load*along;
        f.side += normal*cos*load*cross;
      }
      // Resolve penetration separately from momentum. Feeding the position
      // error back into the tangent would add energy on every uphill step.
      b.deckVelocity = tangent*sin+platformV;
      const error = deck - (b.hullY + b.deckVelocity * dt);
      const correction = clamp(error*defaults.complianceRate,-defaults.maximumEntryRate,defaults.maximumEntryRate);
      // Resolve the normal at the centre of pressure of the compressed
      // bow/stern and port/starboard contact pairs. The resultant cannot
      // leave the footprint. A banked or oblique entry shifts both arms.
      const B = SeaRace.balance, c = m.center;
      B.axes(b);
      const n = B.unrotate(m.R, -sin*p.fx, cos, -sin*p.fz, m.tmp);
      if (closing > 0) SeaRace.riderLoad.land(b, closing, n.y);
      const forward = Math.sin(b.yaw)*p.fx + Math.cos(b.yaw)*p.fz;
      const across = Math.cos(b.yaw)*p.fx - Math.sin(b.yaw)*p.fz;
      b.deckPitch = -theta * load * forward;
      const rollTarget = (theta*across+bank*forward)*load;
      // Large mismatches on a rising crest saturate the restoring
      // couple. Angular drag still acts on the full incoming spin.
      const torqueLimit = defaults.pitchResponse*m.deck_damping;
      const restoring = m.deck_stiffness*Math.sin(b.trim-b.deckPitch);
      const pitchBias = clamp(restoring,-torqueLimit,torqueLimit) + m.deck_damping*b.pitchRate;
      const rollBias = m.rail_stiffness * Math.sin(rollTarget - b.bank) - m.rail_damping*b.bankRate;
      const support = Math.max(1,normal*load);
      const x = clamp(rollBias/support,-m.rail,m.rail);
      const z = clamp(pitchBias/support,-m.arm,m.arm);
      B.point(m.contact,x,-m.keel,z);
      const dy=-m.keel-c.y, armX=x-c.x, armZ=z-c.z;
      k.yawDamping=m.inertia_config.ramp_yaw_damping;
      k.pitchDamping=m.deck_damping;
      k.rollDamping=m.rail_damping;
      const tDeck=B.point(m.torque, support*(dy*n.z-armZ*n.y),
        support*(armZ*n.x-armX*n.z)-m.inertia_config.ramp_yaw_damping*b.yawRate,
        support*(armX*n.y-dy*n.x));
      SeaRace.balanceControl.limitTorque(tDeck,m.max_deck_moment);
      if (!entering && drive) {
        // Only the stream still supplied by the submerged intake acts here.
        const a=b.corner;
        a.jetTorque=(a.jetZ-c.z)*m.jetForce.x+c.x*m.jetForce.z;
        const max=m.inertia_config.maximum_steering_torque;
        tDeck.y+=clamp(a.jetTorque,-max,max);
      }
      if (!entering && braking) {
        const torque = SeaRace.braking.moment(b, b.immersion);
        tDeck.x += torque.x;
        tDeck.y += torque.y;
        tDeck.z += torque.z;
      }
      B.impulse(b,tDeck.x*dt,tDeck.y*dt,tDeck.z*dt);
      B.advance(b,dt);
      m.deckReaction = support;
      b.launchY = b.hullY + (b.deckVelocity + correction)*dt;
      b.deck = Math.max(0, b.launchY - m.surface - m.keel + m.draft);
      if (u >= 1) detach(b, race, b.kickUntil >= race.time, false);
      return;
    }
  }
  function land(b, race) {
    if (!b.takeoff) return null;
    const { x, z, time, ramp, launch } = b.takeoff;
    b.takeoff = null;
    if (!launch) return null;
    const distance = Math.hypot(b.x - x, b.z - z);
    return { ramp, air: race.time - time, distance };
  }

  return { defaults, layout, length, half, height, slope, deckY, seaLevel, pitch, roll, update, contact, land, dismount };
})();
