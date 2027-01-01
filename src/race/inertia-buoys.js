"use strict";

// Lightweight moored course markers. Only disturbed floats need integration.
// The race owns the offsets, independent of track, renderer and replay caches.
SeaRace.buoys = (() => {
  const B = SeaRace.balance;
  const { clamp } = SeaRace.math;
  function create(track, p) {
    if (!track.waterWidth || !SeaRace.course) return [];
    const size = p.buoy_radius * 2;
    const hull = { length: size, beam: size };
    const list = SeaRace.course.markers(track).map((marker) => ({
      marker,
      hull,
      x: marker.x,
      z: marker.z,
      vx: 0,
      vz: 0,
      yaw: 0,
      startX: marker.x,
      startZ: marker.z,
      hullY: 0,
      startY: 0,
      sample: {},
      heave: 0, bank: 0, trim: 0, pitchRate: 0, bankRate: 0,
      floating: false, last: -Infinity,
      body: { inverse: 1 / p.buoy_mass },
      float: true,
      active: false,
      mask: 0,
    }));
    // Preserve drawing order. The broad phase queries an independent index
    // of stationary anchors and a short list of displaced markers.
    list.anchors = Array.from(list).sort((a, b) => a.marker.x - b.marker.x);
    list.moving = [];
    list.floating = [];
    return list;
  }
  function firstAnchor(anchors,minX) {
    let low=0, high=anchors.length;
    while (low<high) {
      const mid=(low+high)>>>1;
      if (anchors[mid].marker.x<minX) low=mid+1;
      else high=mid;
    }
    return low;
  }
  // Only floats within sight of a racer need a live heave/roll state.
  // A sealed air chamber displaces a full marker mass at design draft.
  function float(q,race,dt,t,p) {
    if (q.last===t) return;
    const s = race.water.sample(q.x,q.z,t,q.sample,"drift");
    const mass = 1/q.body.inverse, radius = p.buoy_radius;
    const g = race.racers[0].body.gravity, draft = .48*radius;
    const area = p.buoy_mass / (SeaRace.mass.water.sea*draft);
    const stiffness = g*s.density*area;
    const inertia = mass*radius*radius*.6;
    const restore = mass*g*draft;
    if (t-q.last>2*dt) {
      q.hullY = s.height;
      q.heave = s.rate;
      q.trim = -Math.atan(s.dz);
      q.bank = Math.atan(s.dx);
      q.pitchRate = q.bankRate = 0;
    }
    q.last = t;
    q.floating = true;
    q.startY = q.hullY;
    const depth = clamp(s.height+draft-q.hullY,0,2*draft);
    const damping = 2*Math.sqrt(stiffness*mass)*clamp(depth/draft);
    const relative = s.rate-q.heave;
    q.heave += dt*((stiffness*depth+damping*relative)/mass-g);
    q.hullY += dt*q.heave;
    const viscous = 2*Math.sqrt(restore*inertia);
    q.pitchRate -= dt*(restore*(q.trim+Math.atan(s.dz))+viscous*q.pitchRate)/inertia;
    q.bankRate -= dt*(restore*(q.bank-Math.atan(s.dx))+viscous*q.bankRate)/inertia;
    q.trim += dt*q.pitchRate;
    q.bank += dt*q.bankRate;
    if (q.dry && depth>0) race.water.impact(q.x,q.z,t,.5*mass*relative**2,q.vx,q.vz,"impact");
    q.dry = !depth;
  }
  function update(race, dt) {
    const list = race.buoys.moving,
      p = race.racers[0].body.inertia_config;
    if (!list) return;
    if (race.water) {
      const t = race.time+3, range = race.water.config.wave_physics_lod_distance;
      const {anchors, floating}=race.buoys;
      for (const q of floating) q.floating=false;
      floating.length=0;
      for (const r of race.racers) {
        if (r.finishTime!=null) continue;
        const end=r.x+range;
        for (let i=firstAnchor(anchors,r.x-range);i<anchors.length;i++) {
          const q=anchors[i];
          if (q.marker.x>end) break;
          if (!q.active && !q.floating && (r.x-q.x)**2+(r.z-q.z)**2<range*range) {
            float(q,race,dt,t,p);
            floating.push(q);
            // A moored marker can be displaced by the stream before
            // any collision. Use the same tether and broad phase.
            if (q.sample.currentX || q.sample.currentZ) {
              q.active=true;
              list.push(q);
            }
          }
        }
      }
      // Displaced markers can be well outside the anchor's cell.
      for (const q of list) {
        if (q.last===t) continue;
        // Outside the active area let the spring settle on its own.
        if (!race.racers.some(r=>r.finishTime==null && (r.x-q.x)**2+(r.z-q.z)**2<range*range)) continue;
        float(q,race,dt,t,p);
        floating.push(q);
      }
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const q = list[i];
      q.startX = q.x;
      q.startZ = q.z;
      const dx = q.x - q.marker.x,
        dz = q.z - q.marker.z;
      // A yielding tether and quadratic drag return the float to its mark.
      const u=q.floating?q.sample.vx:0, v=q.floating?q.sample.vz:0;
      const drag=dt*(p.buoy_drag+Math.hypot(q.vx-u,q.vz-v));
      const k=1/(1+drag);
      q.vx = (q.vx+drag*u-dt*p.buoy_mooring*dx)*k;
      q.vz = (q.vz+drag*v-dt*p.buoy_mooring*dz)*k;
      q.x += q.vx * dt;
      q.z += q.vz * dt;
      if (!q.mask && dx * dx + dz * dz + q.vx * q.vx + q.vz * q.vz < 1e-7) {
        q.x = q.startX = q.marker.x;
        q.z = q.startZ = q.marker.z;
        q.active = false;
        q.vx = q.vz = 0;
        list[i] = list[list.length - 1];
        list.pop();
      }
    }
  }
  function test(b, q, race, dt) {
    if (race.water) {
      if (!q.floating) race.buoys.floating.push(q);
      float(q,race,dt,race.time+3,b.body.inertia_config);
      return SeaRace.contacts.collide(b,q,race,dt);
    }
    const wave = race.sea.wave;
    q.startY = SeaRace.weather.height(q.startX, q.startZ, race.time + 3 - dt, wave);
    q.hullY = SeaRace.weather.height(q.x, q.z, race.time + 3, wave);
    SeaRace.contacts.collide(b, q, race, dt);
  }
  function check(b, race, dt) {
    const list = race.buoys;
    if (!list.length) return;
    const { anchors, moving } = list,
      bit = 1 << b.id;
    const margin = (b.hull.length + list[0].hull.beam) * 0.5;
    const minX = Math.min(b.x, b.startX) - margin,
      maxX = Math.max(b.x, b.startX) + margin;
    const minZ = Math.min(b.z, b.startZ) - margin,
      maxZ = Math.max(b.z, b.startZ) + margin;
    for (let i = 0; i < moving.length; i++) {
      const q = moving[i];
      if (
        minX > Math.max(q.x, q.startX) ||
        maxX < Math.min(q.x, q.startX) ||
        minZ > Math.max(q.z, q.startZ) ||
        maxZ < Math.min(q.z, q.startZ)
      ) {
        q.mask &= ~bit;
      } else if (!(q.mask & bit)) test(b, q, race, dt);
    }
    for (let i = firstAnchor(anchors,minX); i < anchors.length; i++) {
      const q = anchors[i];
      if (q.marker.x > maxX) break;
      if (q.active || q.z < minZ || q.z > maxZ) continue;
      test(b, q, race, dt);
      if (q.active) moving.push(q);
    }
  }
  function hit(b, q, nx, nz, x, y, z, dt) {
    const j = B.obstacle(b, q, nx, nz, x, y, z, dt);
    if (j) {
      q.mask |= 1 << b.id;
      q.active = true;
    }
    return j;
  }
  return { create, update, check, hit };
})();
