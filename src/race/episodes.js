"use strict";

// Only the race clock may change these states. Mesh callbacks receive a
// read-only view. A replay cursor reconstructs it from the transition log.
SeaRace.episodes=(()=>{
  const {smooth}=SeaRace.channels;
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
  const hz=120;
  // reach, station along reach, fraction of local half width, waterline
  // length, beam, emerged height, lateral stroke, period, yaw, yaw swing.
  // Orientations and sides are canonical: reversing never reflects the sea.
  const traffic={
    harbor: [
      ["ferry","M",.37,-.76,9,3.8,3.4,4.1,13.2,1.56,.04],
      ["gondola","M",.65,.57,8.5,1.43,1.42,3.5,9.1,-.38,.67]],
    ice:[["floe","B",.34,.81,4.2,2.1,1.32,1.22,8.7,.18,.55]],
    industrial:[["barge","M",.47,.84,10.2,3.9,3.24,5.9,15.2,-1.47,.09]],
    pine:[["timber","M",.43,-.65,7.8,1.28,1.16,1.7,7.8,.24,.94],
      ["timber","M",.66,.72,6.6,1.32,1.18,1.9,6.4,-.54,.66]],
    roots:[["trunk","B",.49,-.78,5,1.34,.84,1.1,9.1,.20,.53]],
    docklands:[["container","M",.46,.57,5.7,2.36,2.13,3.5,7.3,.52,.62]],
    cedar:[["spool","M",.59,-.57,2.8,2.4,1.9,2.43,8.62,.24,.42]],
    zanzibar:[["basket","M",.42,-.51,3.4,2.12,2.28,2.75,6.5,.74,.38]],
    carnival:[["tyre","M",.66,.72,2.42,2.42,.84,.87,6.2,0,.49]],
    glacier:[["floe","M",.43,-.66,6.2,3.1,1.62,1.68,7.46,.46,.39]],
    tromso:[["floe","B",.56,.81,4.4,2.2,1.15,.84,10,.39,.55]],
    canyon:[["rockfall","M",.59,.78,2.3,2.3,2.1,0,9.3,.27,.54]],
  };
  function compile(t) {
    const s=t.plan.runtime;
    s.motion=(traffic[t.id]??[]).map(([kind,edge,f,lane,length,beam,top,stroke,period,yaw,arc],i)=>{
      const progress=SeaRace.reservations.branchAt(t,f);
      const shift=lane*t.widthAt(progress,edge);
      const p=t.routePath(edge,progress,shift*t.sign);
      p.yaw=Math.atan2(p.fx*t.sign,p.fz*t.sign)+yaw;
      const sweep=length*.5+stroke+.65;
      const collider={type:"kinematic",x:p.x,z:p.z,radius:sweep,length,beam,top:kind==="rockfall"?21:top+1.6};
      const a=SeaRace.reservations.put(t,"MOVE."+(i+1),"traffic",p,progress,sweep,collider.top,{
        edgeId:edge,layer:"traffic",side:Math.sign(lane),animation:kind,collider,priority:1});
      return {...a.pose,rx:p.rx*t.sign,rz:p.rz*t.sign,id:a.stableId,edgeId:edge,progress,kind,length,beam,
        top,stroke,period,arc,phase:f*11.41,shift,sweep};
    });
  }
  // Only horizontal positions are needed for animals avoiding hulls. Do
  // not retain racers (or an entire race) through a replay's event log.
  function locations(s,racers) {
    if(!s.nearby)return;
    for(let i=0;i<racers.length;i++){
      const p=s.nearby[i]??={};
      p.x=racers[i].x;p.z=racers[i].z;
    }
    s.nearby.length=racers.length;
  }
  function states(t,s) {
    if(SeaRace.exhibits?.forTrack(t.id).some(a=>a.surfaceExcursion))
      Object.defineProperty(s,"nearby",{value:[],configurable:true});
    s.active=t.plan.events.map(e=>({id:e.id,source:e,lap:0,state:"idle",at:0,ratio:0,weight:0}));
    s.motion=t.plan.runtime.motion.map(a=>({anchor:a,id:a.id,edgeId:a.edgeId,kinematic:true,
      kind:a.kind,hull:{length:a.length,beam:a.beam},body:{inverse:0},top:a.top,bottom:-2.1,
      radius:a.length*.5,hidden:false,sample:{},vx:0,vz:0,spin:0}));
    SeaRace.platforms.setup(t,s);
  }
  function setup(race) {
    const t=race.track,s=race.route;
    states(t,s);
    locations(s,race.racers);
    SeaRace.portals.setup(race);
    s.industrial=t.venue.mechanic==="barge";
    s.aperture=s.industrial?0:1;
    s.enabled=true;
    s.visits=[];
    s.tick=0;
    for(const r of race.racers) {
      r.ventContact=null;
      r.seenAction=null;
      r.deckExit=null;
      r.minimumOpening=100;
    }
    for(const p of s.motion)pose(p,race.water,3);
    SeaRace.platforms.advance(s,race.water,3,1/hz,false);
  }
  function liftAt(height,tick,held) {
    const phase=tick%1920;
    const target=held?1:smooth(phase/220)*(1-smooth((phase-1320)/200));
    return clamp(target,height-1/135,height+1/135);
  }
  function permit(race) {
    const s=race.route;
    const closing=s.platforms.some(p=>p.locked!=null);
    if(!(s.industrial||closing)||!s.enabled)return true;
    // The hoist may rise in front of arriving craft. It cannot lower until
    // both the branch and its braking envelope are empty.
    const delta=race.track.branch.split;
    let near=false;
    for(const b of race.racers) {
      const remaining=delta-b.progress+(b.lap-1)*race.track.length;
      if(b.finishTime!=null||b.fallen||remaining< -18||remaining>156)continue;
      // The stop line is in a side pocket. Include braking lag, a steering
      // correction and room for the entire hull in the protected approach.
      if(closing&&(b.edgeId==="B"||b.lane*race.track.branch.side<=1.8&&b.planning!=="B"))continue;
      const braking=SeaRace.braking.forecast(b,b.speed,1);
      const envelope=Math.min(156,Math.max(34,b.speed*1.6,braking+.88*b.speed+b.hull.length));
      if(remaining<envelope){near=true;break;}
    }
    // A pilot already past the stop signal cannot leave the approach
    // safely. Hold the deck through this group, then bar new arrivals.
    if(closing) {
      s.pending=near&&s.entryOpen;
      return s.pending;
    }
    s.pending=false;
    s.hoistHeld=!!(s.occupied||near&&s.entryOpen);
    s.aperture=liftAt(s.aperture,s.tick,s.hoistHeld);
    return s.aperture>=.985;
  }
  function transition(race,a,state,lap) {
    const s=race.route;
    a.lap=lap;a.state=state;a.at=s.tick;
    const row={id:a.id,tick:s.tick,state,lap};
    s.episodes.push(row);
    if(state==="warning"||state==="active")race.events.push({type:"episode",cue:a.source.audioCue,...row});
  }
  function blend(a,tick) {
    const age=tick-a.at;
    a.ratio=a.state==="active"?clamp(age/a.source.duration):
      a.state==="warning"?clamp(age/300):a.state==="fade"||a.state==="cooldown"?1:0;
    a.weight=a.state==="active"?.22+.78*smooth(age/32):a.state==="fade"?1-smooth(age/a.source.fade):
      a.state==="warning"?.22*smooth(age/48):0;
  }
  function tick(race) {
    const s=race.route,t=race.track,r=race.racers[0];
    for(const a of s.active) {
      const e=a.source;
      // A shared passage must start opening for the first arrival. Keep the
      // highest verified lap even when the leader finishes or is eliminated.
      let observer=r;
      if(e.observer==="leader") for(const craft of race.racers) {
        if(craft.finishTime==null && craft.progress>observer.progress) observer=craft;
      }
      const lap=observer.lap,distance=observer.progress-(lap-1)*t.length;
      if(a.lap<lap&&s.enabled&&distance>=e.trigger-e.prewarn&&observer.finishTime==null)
        transition(race,a,"warning",lap);
      if(a.state==="warning"&&lap===a.lap&&distance>=e.trigger&&s.enabled)transition(race,a,"active",lap);
      // A late event can finish after the observer starts the next lap.
      if(a.state==="active"&&(s.tick-a.at>=e.duration||!s.enabled))transition(race,a,"fade",a.lap);
      if(a.state==="fade"&&s.tick-a.at>=e.fade)transition(race,a,"cooldown",a.lap);
      blend(a,s.tick);
    }
    if(s.industrial) {
      // Record the interlock, not just the crane position. Seeking can
      // now reconstruct the actual curve with at most 59 local steps.
      if(s.interlock!==s.hoistHeld||!s.hoistTime||s.tick-s.hoistTime>=60) {
        s.hoistTime=s.tick;s.interlock=s.hoistHeld;
        s.episodes.push({id:"hoist",tick:s.tick,weight:s.aperture,held:s.interlock});
      }
    }
  }
  function pose(p,w,t) {
    const a=p.anchor,rate=2*Math.PI/a.period,phase=t*rate+a.phase,angle=phase*.5;
    const shift=a.stroke*Math.sin(phase),v=a.stroke*rate*Math.cos(phase);
    p.x=a.x+shift*a.rx;p.z=a.z+shift*a.rz;
    p.yaw=a.yaw+a.arc*Math.sin(angle);
    p.vx=v*a.rx;p.vz=v*a.rz;p.spin=rate*.5*a.arc*Math.cos(angle);
    p.hullY=w.height(p.x,p.z,t);
    p.hidden=false;
    p.bank=.057*Math.sin(phase+.54);
    const f=Math.sin(p.yaw)*a.length*.31,z=Math.cos(p.yaw)*a.length*.31;
    p.trim=Math.atan2(w.height(p.x-f,p.z-z,t)-w.height(p.x+f,p.z+z,t),a.length*.62);
    if(a.kind==="rockfall") {
      // The boulder drops in a fixed strip outside the fast line. Its
      // growing ground shadow precedes impact by more than two seconds.
      const clock=(t%a.period),fall=Math.max(0,clock-2.2);
      p.warning=smooth(clock/2.2)*(1-smooth((clock-4)/.8));
      p.hullY+=Math.max(-6,18-4.9*fall*fall);
      p.hidden=clock>4.42;
      p.bottom=-1.24;
      p.bank=fall*1.35;
    }
    return p;
  }
  function advance(race,dt) {
    const s=race.route,w=race.water,time=race.time+3;
    locations(s,race.racers);
    for(const p of s.motion) {
      p.startX=p.x;p.startZ=p.z;p.startY=p.hullY;p.startYaw=p.yaw;
      const was=p.hidden;
      pose(p,w,time);
      if(was&&!p.hidden)p.startY=p.hullY;
    }
    SeaRace.platforms.advance(s,w,time,dt,true);
  }
  function contacts(race,r,dt) {
    const s=race.route;
    if(!s.enabled)return;
    const q=r.progress-(r.lap-1)*race.track.length;
    for(const p of s.motion) {
      if(p.edgeId!==r.edgeId||p.hidden||Math.abs(q-p.anchor.progress)>p.anchor.sweep*2+9)continue;
      SeaRace.contacts.collide(r,p,race,dt);
    }
  }
  function control(r,race) {
    const s=race.route,w=r.surface;
    if(!s.enabled||r.fallen)return;
    if(w.action!==r.seenAction) {
      r.seenAction=w.action;
      if(w.action) {
        ++r.interactions;
        if(!r.id&&s.visits.length<96)s.visits.push({tick:s.tick,id:w.action,lap:r.lap,edgeId:r.edgeId,speed:r.speed});
      }
    }
    if(w.material!=="vent"||w.influence<.01) r.ventContact=null;
    if(!r.jump&&!r.onRamp&&w.lift>.7&&r.ventContact!==w.action&&w.material==="vent"&&r.immersion>.06) {
      r.ventContact=w.action;
      r.jumpVelocity=Math.min(8.7,Math.max(0,r.heave)+w.lift);
      r.jump=.001;r.skip=r.skipCount=0;r.waveFlight=false;
      SeaRace.motion.launch(r,r.hullY);
      r.nextJump=race.time+.68;
      if(!r.id){
        race.events.push({type:"vent",cue:"blowholes"});
        s.episodes.push({id:w.action,tick:s.tick,lap:r.lap,state:"jet"});
      }
    }
  }
  function delay(race,r) {
    const s=race.route,t=race.track;
    const projected=race.time+(t.branch.split-r.progress+(r.lap-1)*t.length)/Math.max(16,r.speed);
    let cost=s.industrial&&projected%16>10.9?12:0;
    for(const p of s.motion)if(p.edgeId==="B")cost+=p.anchor.stroke*.18;
    return cost;
  }
  function guide(race,r,lane,speed) {
    const s=race.route,t=race.track,b=t.branch;
    const edge=r.committed?r.edgeId:r.planning??r.edgeId;
    const q=r.progress-(r.lap-1)*t.length,rem=b.split-q;
    const ratio=edge==="B"?b.ratio:1;
    // Approach a cycling passage on the outside of the through lane.
    // The marker is upstream of the braking distance even on wet water.
    if(r.waitForGate&&rem>0&&rem<157) {
      speed=Math.min(speed,Math.max(0,(rem-59)*.35));
      lane+=smooth((157-rem)/62)*(b.side*t.widthAt(q,"M")*.56-lane);
    }
    for(const p of s.motion) {
      if(p.edgeId!==edge||!s.enabled)continue;
      const a=p.anchor,gap=(a.progress-q)*ratio;
      if(gap>99||gap< -15)continue;
      const ahead=Math.max(0,gap/Math.max(8,r.speed));
      const future=a.shift+a.stroke*Math.sin((race.time+3+ahead)*2*Math.PI/a.period+a.phase);
      const dir=-Math.sign(a.shift*t.sign);
      const risk=smooth((98-gap)/62)*smooth((gap+15)/16);
      const margin=Math.max(2.1,a.length*.52+2.25-Math.abs(future));
      const target=dir*Math.min(margin,t.widthAt(r.progress,edge)*.57);
      lane+=risk*(target-lane);
      speed=Math.min(speed,34-risk*Math.max(2,9-Math.abs(future)));
    }
    if(edge==="B"&&q>b.split+19&&q<b.merge-12) {
      // Project lateral motion down the actual reach. This catches a slide
      // into a curving wall while there is still water for the jet to grip.
      const ahead=Math.max(6,r.speed*.52);
      const target=t.routePath("B",q+ahead/b.ratio,0,r.routeProbe);
      const cross=(r.x+r.vx*.52-target.x)*target.rx+(r.z+r.vz*.52-target.z)*target.rz;
      const free=t.widthAt(q+ahead/b.ratio,"B")-.5*r.hull.beam;
      const danger=smooth((Math.abs(cross)-free*.51)/(free*.43));
      lane-=Math.sign(cross)*danger*2;
      if(danger>.1)speed=Math.min(speed,24-8*danger);
    }
    for(const p of s.platforms) {
      if(edge!=="B"||p.hidden)continue;
      const ahead=(p.distance-q)*b.ratio;
      if(ahead< -9||ahead>61)continue;
      const eta=Math.max(0,ahead/Math.max(9,r.speed));
      const shift=p.lane+t.sign*p.throwM*Math.sin((race.time+3+eta)*2*Math.PI/p.period+p.phase);
      const lead=clamp(p.drift*.52,-1.7,1.7)*smooth((33-ahead)/16);
      lane+=smooth((60-ahead)/33)*(shift+lead-lane);
      const bend=t.routePath("B",p.distance+34/b.ratio,0,r.routeProbe).curvature;
      const safety=clamp(25-1.42*Math.abs(p.drift),16,25);
      speed=Math.min(speed,Math.abs(bend)>.008?Math.min(safety,21):safety+2);
    }
    if(edge==="B"&&b.clearance<10&&q>b.split-15&&q<b.merge-10)speed=Math.min(speed,25);
    r.routeProbe.lane=lane;r.routeProbe.speed=speed;
    return r.routeProbe;
  }
  function restore(w,t,log,time,racers) {
    if(!t.plan||!log)return;
    let s=w.route;
    if(!s||s===log) {
      s={};
      states(t,s);w.route=s;
    }
    locations(s,racers);
    s.open=s.entryOpen=true;
    s.tick=Math.floor(time*hz+1e-5);
    s.lap=racers[0]?.lap??1;
    s.occupied=racers.reduce((n,r)=>n+Number(r.edgeId==="B"),0);
    s.hoistTime=0;s.interlock=null;
    s.aperture=t.id==="industrial"?0:1;
    for(const a of s.active){a.lap=0;a.at=0;a.state="idle";}
    for(const row of log.changes??[]) {
      if(row.tick>s.tick)break;
      s.open=row.open;s.entryOpen=row.entryOpen??row.open;
    }
    for(const row of log.episodes??[]) {
      if(row.id==="hoist") {
        if(row.tick<=s.tick) {
          s.aperture=row.weight;s.hoistTime=row.tick;s.interlock=row.held;
        }
        else {
          if(s.interlock==null) {
            const u=clamp((s.tick-s.hoistTime)/(row.tick-s.hoistTime));
            if(Number.isFinite(u))s.aperture+=u*(row.weight-s.aperture);
          }
          break;
        }
      }
      if(row.tick>s.tick)continue;
      const a=s.active.find(o=>o.id===row.id);
      if(a) {a.lap=row.lap;a.at=row.tick;a.state=row.state;}
    }
    if(s.interlock!=null)for(let k=s.hoistTime+1;k<=s.tick;k++)
      s.aperture=liftAt(s.aperture,k,s.interlock);
    s.nextChange=!s.entryOpen&&s.occupied>0;
    for(const a of s.active)blend(a,s.tick);
    for(const p of s.motion)pose(p,w,time+3);
    SeaRace.platforms.restore(s,w,time+3,log);
  }
  return Object.freeze({compile,setup,permit,tick,advance,pose,contacts,control,delay,guide,restore});
})();
