"use strict";

// Distances are fractions of the shorter reach. There is deliberately no
// extra propulsion. A moving or tilting deck does work via its velocity
// at the actual point of contact in the existing ramp solver.
SeaRace.platforms = (() => {
  // station, lateral offset (m), throw (m), heading arc (rad), bank (rad),
  // throw period (s), crown height factor and behaviour.
  const fixtures={
    marina:   [[.60, .85,0,0,.088,4.6,.72,"tilt"]],
    stadium:  [[.22,0,0,0,0,3.8,.52,"series"],[.55,0,0,0,0,3.8,.57,"series"],[.76,0,0,0,0,4,.72,"series"]],
    breaker:  [[.56,-.52,0,0,.076,5.6,.7,"tilt"]],
    carnival: [[.41,.7,0,0,.023,4.1,.81,"fragile"]],
    laser:    [[.50,.38,0,.32,.045,7.2,.83,"turn"]],
    gulls:    [[.38,-.3,0,0,.035,3.2,.67,"series"],[.73,.54,0,0,.045,4.2,.73,"series"]],
    moon:     [[.57,.38,0,.06,.02,6.1,.89,"series"]],
    crown:    [[.46,-.22,.66,.05,.083,5.4,.74,"tilt"]],
    naxos:    [[.63,.24,0,0,.04,5.9,1.07,"leap"]],
    antigua:  [[.56,-.56,.23,0,.052,5.6,.72,"tilt"]],
    tahiti:   [[.59,-.34,.62,.045,.112,5.1,.81,"tilt"]],
    tokyo:    [[.56,0,2.38,.066,.034,6.8,.92,"shuttle"]],
    hurghada: [[.72,.75,.22,0,.097,6.3,.73,"tilt"]],
    bariloche:[[.54,-.54,0,0,.021,7.3,1.21,"leap"]],
  };
  const sinking=170,hidden=1260,reset=1440;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function spacing(track,list) {
    const stations=list.map(([f])=>f);
    // The three-jump oval is shorter on the two introductory layouts.
    // Leave 50 m for a boosted spin in either direction, plus one
    // complete deck and a metre on water before the next approach.
    const gap=(50+SeaRace.ramps.length+1)/(track.branch.span*track.branch.ratio);
    for(let i=stations.length-2;i>0;--i) {
      if(list[i][7]==="series")
        stations[i]=Math.min(stations[i],stations[i+1]-gap);
    }
    for(let i=1;i<stations.length;++i) {
      if(list[i][7]!=="series")continue;
      stations[i]=Math.max(stations[i],stations[i-1]+gap);
      if(stations[i]>.8)throw new Error(track.id+": no landing room for deck "+(i+1));
    }
    return stations;
  }
  function compile(t) {
    const deckList=fixtures[t.id]??[];
    const stations=spacing(t,deckList);
    t.plan.runtime.platforms=deckList.map(([design,lane,throwM,turn,bank,period,h,kind],i)=>{
      const f=stations[i];
      const q=SeaRace.reservations.branchAt(t,f);
      const p=t.routePath("B",q,lane*t.sign);
      const top=t.branch.clearance<10?Math.min(.62,h):h;
      // Anticipate one second in flight after the lip. The component
      // normal to the launch tangent sets the driver's aiming offset.
      const distance=24*Math.sqrt(top/.78)+SeaRace.ramps.length*.5;
      const goal=t.routePath("B",q+distance/t.branch.ratio);
      const drift=(goal.x-p.x)*p.rx+(goal.z-p.z)*p.rz;
      const a=SeaRace.reservations.put(t,"B.RMP."+(i+1),"platform",p,q,5.9+throwM,top*2+.9,{
        layer:"floating",animation:kind,edgeId:"B",clearance:t.branch.clearance,priority:1,
        // Report signed displacement along the canonical bypass. Reversing
        // changes edgeS, not the physical site selected at build time.
        reason:f===design?null:{conflict:"boosted landing interval",requestedFraction:design,
          placedFraction:f,shiftMetres:(f-design)*t.branch.span*t.branch.ratio},
        collider:{type:"deck",x:p.x,z:p.z,yaw:p.yaw,halfWidth:3.35,length:9.6}});
      return {...p,id:a.stableId,distance:q,drift,throwM,turn,bank,period,kind,index:3+i,lane:lane*t.sign,
        edgeId:"B",floating:false,mobile:true,heightScale:top,phase:f*5.2,sign:t.sign,
        sweep:a.footprint.radius,level:t.stillLevel(q)};
    });
  }
  function setup(t,s) {
    s.platforms=t.plan.runtime.platforms.map(anchor=>({...anchor,anchor,ready:false,accepting:true,
      collapse:null,hidden:false,step:1/120,v:0,vx:0,vz:0,spin:0,pitchRate:0,rollRate:0}));
    s.decks=(t.ramps||[]).concat(s.platforms);
  }
  function pose(p,t,water,dt,tick) {
    const a=p.anchor, rate=2*Math.PI/a.period, angle=t*rate+a.phase;
    const u=Math.sin(angle),v=Math.cos(angle);
    const shift=a.sign*a.throwM*u;
    const age=p.collapse==null?-1:tick-p.collapse;
    const amount=age<0?0:smooth(age/sinking)*(1-smooth((age-hidden)/(reset-hidden)));
    p.hidden=age>=sinking&&age<hidden;
    p.startX=p.x;p.startZ=p.z;p.startFx=p.fx;p.startFz=p.fz;
    p.x=a.x+shift*a.rx;p.z=a.z+shift*a.rz;
    p.vx=a.rx*a.sign*a.throwM*rate*v;
    p.vz=a.rz*a.sign*a.throwM*rate*v;
    p.yaw=a.yaw+a.turn*u;p.spin=a.turn*rate*v;
    p.fx=Math.sin(p.yaw);p.fz=Math.cos(p.yaw);p.rx=-p.fz;p.rz=p.fx;
    p.time=t;p.step=dt;
    const pitch=.018*a.sign*Math.sin(angle*2)+amount*.25;
    const roll=a.sign*a.bank*u;
    const surface=water.height(p.x,p.z,t);
    const y=surface+SeaRace.ramps.defaults.freeboard-amount*5.5;
    if(p.ready&&dt>0) {
      p.pitchRate=(pitch-p.pitch)/dt;p.rollRate=(roll-p.roll)/dt;
      p.v=Math.min(5,Math.max(-5,(y-p.y)/dt));
    } else {
      p.startX=p.x;p.startZ=p.z;p.startFx=p.fx;p.startFz=p.fz;
      p.v=p.pitchRate=p.rollRate=0;
    }
    p.baseY=p.y=y;p.pitch=pitch;p.roll=roll;p.ready=true;
    return p;
  }
  function release(race,p) {
    if(p.kind!=="fragile"||p.locked)return;
    const s=race.route;
    p.locked=s.tick;
    s.episodes.push({id:p.id,tick:s.tick,state:"locked"});
  }
  function advance(s,water,t,dt,record) {
    for(const p of s.platforms) {
      if(p.locked!=null) {
        // Close only the inlet. An occupied deck and the entire downstream
        // escape remain intact until the last admitted craft has merged.
        if(record&&p.collapse==null&&!s.occupied&&!s.pending) {
          p.collapse=s.tick;
          s.episodes.push({id:p.id,tick:s.tick,state:"sinking"});
        }
        if(p.collapse!=null&&s.tick-p.collapse>=reset) {
          p.locked=p.collapse=null;
          if(record)s.episodes.push({id:p.id,tick:s.tick,state:"ready"});
        }
      }
      p.accepting=p.collapse==null;
      pose(p,t,water,dt,s.tick);
    }
  }
  function restore(s,water,t,log) {
    for(const p of s.platforms) {
      p.ready=false;
      p.locked=p.collapse=null;
      if(p.kind!=="fragile")continue;
      for(const row of log.episodes??[]) {
        if(row.tick>s.tick)break;
        if(row.id!==p.id)continue;
        if(row.state==="locked")p.locked=row.tick;
        if(row.state==="sinking")p.collapse=row.tick;
        if(row.state==="ready")p.locked=p.collapse=null;
      }
    }
    advance(s,water,t,0,false);
  }
  return Object.freeze({compile,setup,pose,advance,restore,release});
})();
