"use strict";

// Course furniture is laid out in world coordinates, shared by both directions
// and both renderers. Only the race owns motion, impulses and damage.
SeaRace.impacts = (() => {
  const { clamp } = SeaRace.math;
  const { arcade } = SeaRace.mass;
  const shapes = {
    shore: { radius: 12, top: 3.2, rebound: .045, friction: .38 },
    rock: { radius: 2.25, top: 1.85, rebound: .22, friction: .3 },
    barrier: { radius: 2.12, top: 3.8, rebound: .16, friction: .28 },
    pier: { radius: 1.75, top: 14.2, rebound: .12, friction: .24 },
    gauge: { radius: 1.16, top: 6.4, rebound: .09, friction: .23 },
    cargo: { radius: .61, top: .85, rebound: .24, friction: .18, mass: 112 },
  };
  function layout(track) {
    if(track.plan) return SeaRace.furniture.hazardLayout(track,shapes);
    const fixed = [], cargo = [];
    const direction = track.reverse ? -1 : 1;
    const at = (d, lane, kind) => {
      const p = track.path(d * direction, lane * direction);
      return { x:p.x, z:p.z, yaw: Math.atan2(direction*p.fx,direction*p.fz),
        kind, ...shapes[kind] };
    };
    // Place secondary load-bearing columns directly below the existing deck.
    const bridges = SeaRace.bridgeStations?.(track) ?? [];
    for (const bridge of bridges) {
      for (const side of [-1,1]) fixed.push(at(bridge, side*(track.width+9), "pier"));
    }
    const samples = [];
    for (let d=0; d<track.length; d+=3) samples.push(track.path(d * direction));
    function place(kind, fraction, side, gap) {
      for (let n=0; n<48; n++) {
        const d = fraction*track.length + (n%2 ? -1 : 1)*Math.ceil(n/2)*6;
        const p = at(d, side*(track.width+gap), kind);
        // Reject folded inside offsets at hairpins and neighbouring reaches.
        const min = track.width + gap - .6;
        if (samples.some(q => (p.x-q.x)**2 + (p.z-q.z)**2 < min*min)) continue;
        const close = q => (p.x-q.x)**2 + (p.z-q.z)**2 < (p.radius+q.radius+5)**2;
        if (fixed.some(close) || cargo.some(close)) continue;
        (kind === "cargo" ? cargo : fixed).push(p);
        return;
      }
    }
    for (const side of [-1,1]) {
      const phase = side > 0 ? .43 : 0;
      place("shore", .19+phase, side, 31);
      place("rock", .24+phase, side, 7);
      place("rock", .39+phase, -side, 4.5);
      place("cargo", .315+phase, side, -1.65);
    }
    const placeStyle = SeaRace.places?.sites[track.id];
    if (placeStyle) {
      const { radius, top, stations } = placeStyle;
      const { length, width } = track;
      const pairs = Math.round(length / 16);
      const buoys = [];
      for (let i=1;i<pairs;i++) {
        for (const side of [-1,1]) buoys.push(at(length*i/pairs,side*width,"buoy"));
      }
      // Check both approaches to every ramp. A direction change can move
      // the deck along the course and onto the opposite bank.
      const opposite = SeaRace.ramps?.layout({
        ...track, reverse:!track.reverse,
        path(d,lane=0) {
          const p=track.path(-d,-lane);
          for (const key of ["fx","fz","rx","rz","curvature"]) p[key]*=-1;
          return p;
        },
      }) ?? [];
      const ramps=[...(track.ramps ?? []), ...opposite].filter(Boolean);
      const gates=[.135,.37,.617,.87];
      for (const [j,station] of stations.entries()) {
        // Search the gaps between buoys on the requested side first.
        const start = Math.floor(Math.abs(station)*pairs/100);
        for(let n=0;n<pairs;n++) {
          const i=start+(n%2?-1:1)*Math.ceil(n/2);
          const d=(i+.5)*length/pairs;
          if (d<72 || length-d<72 || gates.some(f=>Math.min(
            Math.abs(f*length-d),Math.abs((1-f)*length-d))<11)) continue;
          const lane = Math.max(9.8+radius,width-1.25-(j+track.index)%3*.83);
          const p = { ...at(d, Math.sign(station)*lane, "barrier"), radius, top };
          const near=(q,r)=>(q.x-p.x)**2+(q.z-p.z)**2 < (radius+r)**2;
          if (samples.some(q=>near(q,9.6)) || ramps.some(q=>near(q,11)) ||
              buoys.some(q=>near(q,2.4)) || fixed.some(q=>near(q,q.radius+2)) ||
              cargo.some(q=>near(q,q.radius+4))) continue;
          fixed.push(p);
          break;
        }
      }
    }
    return { fixed, cargo, bridges, path:track.path };
  }

  function body(p) {
    const size = p.radius*2;
    return { ...p, hull:{ length:size, beam:size }, body:{ inverse:p.mass ? 1/p.mass : 0 },
      startX:p.x, startZ:p.z, startY:p.y??0, hullY:p.y??0, vx:0, vz:0,
      anchor:p, sample:{} };
  }

  function setup(race) {
    const track = race.track;
    // A laboratory course can replace the spline in place.
    const layout = track.hazards?.path === track.path ? track.hazards : null;
    race.solids = layout ? layout.fixed.map(body) : [];
    race.cargo = layout ? layout.cargo.map(body) : [];
    race.water.cargo = race.cargo;
    for (const r of race.racers)
      r.damage = { hull:0, engine:0, kind:null, time:-Infinity, deltaV:0, nextSound:0 };
  }

  function update(race, dt) {
    const t = race.time + 3;
    for (const q of race.cargo) {
      q.startX = q.x;
      q.startZ = q.z;
      // A slack retaining line keeps the floating drum in its cove. Drag
      // is relative to the local flow, including wake and wave velocity.
      const s = race.water.sample(q.x,q.z,t,q.sample,"drift");
      const dx=q.x-q.anchor.x, dz=q.z-q.anchor.z;
      const extension = Math.hypot(dx,dz);
      const line = extension>1 ? 3*(extension-1)/extension : 0;
      const drag = dt*(.8+.65*Math.hypot(q.vx-s.vx,q.vz-s.vz));
      q.vx = (q.vx + drag*s.vx - dt*line*dx)/(1+drag);
      q.vz = (q.vz + drag*s.vz - dt*line*dz)/(1+drag);
      q.x += q.vx*dt;
      q.z += q.vz*dt;
      q.startY = q.ready ? q.hullY : s.height;
      q.hullY = s.height;
      q.ready = true;
    }
  }

  function check(r, race, dt) {
    for (const q of race.solids) SeaRace.contacts.collide(r,q,race,dt);
    for (const q of race.cargo) SeaRace.contacts.collide(r,q,race,dt);
    if(race.route) {
      SeaRace.portals.contacts(r,race,dt);
      SeaRace.episodes.contacts(race,r,dt);
    }
  }

  // The damage curve uses the normal speed change of this particular mass.
  // Glancing blows and sustained pressure below the yield point do no damage.
  function strike(r, race, kind, impulse, index, nx, nz) {
    if (!impulse) return;
    const d = r.damage, m = r.body;
    const dv = impulse*m.inverse;
    if (dv < .45) return;
    if (race.route && index!=null) {
      const locks=d.lastContact??=new Map(),key=kind+"/"+index;
      const last=locks.get(key);
      locks.set(key,race.time);
      if(last!=null&&race.time-last<.33)return;
    }
    d.kind = kind;
    d.time = race.time;
    d.deltaV = dv;
    const stern = clamp(.5 - m.collision.z / r.hull.length);
    const load = Math.max(0,dv-3);
    d.hull = clamp(d.hull + load*load / 1050);
    d.engine = clamp(d.engine + Math.max(0,dv-7)**2 * (.45+stern) / 1350);
    if (!r.id && race.time >= d.nextSound) {
      const event = { type:"collision", kind, impulse };
      if (kind === "craft") event.other = index;
      if (kind === "ramp") event.ramp = index;
      race.events.push(event);
      d.nextSound = race.time + .32;
    }
    if (dv > arcade.fallDeltaV) SeaRace.contacts.fall(r,race,dv,nx,nz);
  }

  const unsafeBerth=new Set(["vent","swirl","jet","curtain","oil","floe","weed"]);
  function clear(r, race, p) {
    const radius = r.hull.length*.5+.35;
    if(race.route?.enabled) {
      // Keep the entire craft outside intermittent jets and eddies,
      // including their off phase. Same local axes as the water sampler.
      for(const a of race.track.plan.runtime.actions) {
        if(!unsafeBerth.has(a.kind)&&Math.abs(a.strength)<3.2)continue;
        const x=p.x-a.x,z=p.z-a.z;
        if(Math.abs(x*a.fx+z*a.fz)<a.length+radius&&
          Math.abs(x*a.rx+z*a.rz)<a.width+radius)return false;
      }
    }
    for (const other of race.racers) {
      if (other !== r && other.finishTime === null &&
          Math.hypot(other.x-p.x,other.z-p.z)<radius+other.hull.length*.5) return false;
    }
    for (const q of race.solids)
      if (Math.hypot(p.x-q.x,p.z-q.z)<radius+q.radius) return false;
    for (const q of race.cargo)
      if (Math.hypot(p.x-q.x,p.z-q.z)<radius+q.radius) return false;
    for (const q of race.buoys)
      if (Math.hypot(p.x-q.x,p.z-q.z)<radius+q.hull.beam*.5) return false;
    for (const q of race.route?.motion??[]) {
      const a=q.anchor;
      if(Math.hypot(p.x-a.x,p.z-a.z)<radius+a.sweep)return false;
    }
    for (const q of race.route?.decks ?? race.track.ramps ?? []) {
      if(q.mobile&&Math.hypot(p.x-q.anchor.x,p.z-q.anchor.z)<radius+q.sweep)return false;
      const dx=p.x-q.x, dz=p.z-q.z;
      if (Math.abs(dx*q.fx+dz*q.fz)<radius+SeaRace.ramps.length*.5 &&
          Math.abs(dx*q.rx+dz*q.rz)<radius+SeaRace.ramps.half) return false;
    }
    return true;
  }
  return { layout, shapes, setup, update, check, strike, clear };
})();
