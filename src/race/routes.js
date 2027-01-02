"use strict";

// Discrete decisions live on the fixed race clock. Newton projection only
// visits the previous edge, or the two legal children of its split node.
SeaRace.routes = (() => {
  const {smooth}=SeaRace.channels;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const unit=x=>clamp(x,0,1);
  function setup(race) {
    const t=race.track, b=t.branch, fork=t.plan.alternatives[0];
    const gates=[0,b.split*.55,b.split,...fork.checkpointEquivalence.map(k=>k.progress),
      b.merge,b.merge+.52*(t.finishDistance-b.merge),t.finishDistance];
    const state={tick:0,open:true,entryOpen:true,occupied:0,nextChange:false,
      gates,decisions:[],changes:[],episodes:[],active:[],sources:[],sensors:[],lap:1,frontLap:1};
    race.route=state;
    for(const r of race.racers) {
      Object.assign(r,{edgeId:"M",edgeKey:"approach",edgeS:r.progress,lapPath:"M",pathCode:0,
        physicalDistance:0,checkpoint:0,safeProgress:r.progress,lastClear:r.progress,
        planning:null,committed:false,routeChoice:null,routeProbe:{},bypassDeck:null,resets:0,interactions:0,
        clearance:Infinity,minMargin:t.width,lastGateTick:-1});
    }
    // A race-local field is used by render callbacks, never by the static
    // scene cache. A seek may instead supply an independent replay state.
    race.water.route=state;
    SeaRace.episodes?.setup(race);
  }
  function tick(race,dt) {
    const s=race.route, t=race.track, a=t.plan.alternatives[0];
    s.tick++;
    let occupied=0,front=s.frontLap,earliest=Infinity;
    for(const r of race.racers) {
      front=Math.max(front,r.lap);
      if(r.finishTime!=null) continue;
      if(r.edgeId==="B") ++occupied;
      if(a.alternating) {
        const past=r.committed || r.progress-(r.lap-1)*t.length>=t.branch.split+16;
        earliest=Math.min(earliest,r.lap+(past?1:0));
      }
    }
    // One physical signal, including when a leader is two laps ahead.
    // Wait for every unfinished rider to clear the last restricted fork.
    // The front of the field must not retreat when a leader finishes.
    const lap=front%2===1&&earliest<front?front-1:front;
    s.frontLap=front;s.occupied=occupied;s.lap=lap;
    const requested=!a.alternating || lap%2===1;
    const permit=SeaRace.episodes?.permit(race)??true;
    const previous=s.entryOpen;
    s.entryOpen=requested&&permit;
    s.nextChange=!s.entryOpen&&occupied>0;
    const open=s.entryOpen||occupied>0;
    if(s.open!==open||previous!==s.entryOpen) {
      s.open=open;
      s.changes.push({tick:s.tick,lap,open,entryOpen:s.entryOpen});
      if(previous!==s.entryOpen) race.events.push({type:"passage",open:s.entryOpen});
    }
    SeaRace.episodes?.tick(race,dt);
  }
  function select(r,race,level,force) {
    const t=race.track,b=t.branch,s=race.route;
    const p=r.progress-(r.lap-1)*t.length;
    r.waitForGate=false;
    if(p>b.merge || p<b.split-180) return;
    if(r.committed || (r.edgeId==="B"&&!s.entryOpen&&s.open)) {r.planning=r.edgeId;return;}
    if(!s.entryOpen) {
      const cycle=s.industrial||s.platforms.some(p=>p.locked!=null);
      // The main channel stays open. A driver already lined up for a
      // temporarily closed reach can coast into its holding bay.
      r.waitForGate=cycle&&p<b.split&&(force==="B"||(!force&&r.planning==="B"&&b.split-p<58))
        &&(!t.plan.alternatives[0].alternating||s.lap%2===1);
      r.planning=r.waitForGate?"B":"M";
      return;
    }
    if(force==="M" || force==="B") {r.planning=force;return;}
    if(r.planning) return;
    const a=t.plan.alternatives[0];
    let waiting=0;
    for(const other of race.racers) {
      if(other===r || other.finishTime!=null) continue;
      const gap=other.progress-r.progress;
      if(gap> -7&&gap<60&&(other.planning==="B"||other.edgeId==="B")) waiting+=1-gap/100;
    }
    const traffic=SeaRace.episodes?.delay(race,r)??0;
    const caution=(1-level.passing)*.94+.34*(1-r.form);
    const alternate=a.expectedTime+caution*a.risk+waiting*.93+traffic;
    r.planning=alternate<a.mainTime+.58*level.pace?"B":"M";
  }
  function look(t,r,distance,lane=0,out={}) {
    if(!t.branch) return t.path(r.progress+distance,lane,out);
    const b=t.branch;
    const edge=r.committed?r.edgeId:r.planning??r.edgeId;
    if(edge==="B") {
      const q=r.progress-(r.lap-1)*t.length;
      const prefix=Math.max(0,b.split-q);
      if(distance>prefix) {
        const reach=Math.min((distance-prefix)/b.ratio,Math.max(0,b.merge-Math.max(q,b.split)));
        distance+=reach*(1-b.ratio);
      }
    }
    return t.routePath(edge,r.progress+distance,lane,out);
  }
  // Preview wet turning room, in metres along the chosen waterway. At the
  // shared mouth take the outside bank into account while crossing lanes.
  // Limit only the controls. Both the jet and a sliding hull retain inertia.
  function turningRoom(t,r,edge,q,lane,speed) {
    const b=t.branch, v=r.speed, out=r.routeProbe;
    if(q>b.split+5 && q<b.merge-9) {
      // Feed forward the transverse displacement of the next arc. The
      // impeller has to bite before the heading error reaches its limit.
      const k=look(t,r,Math.min(27,v),0,out).curvature;
      const lead=clamp(.42*k*v*v,-2.8,2.8);
      lane+=lead*smooth((q-b.split-5)/26)*smooth((b.merge-q-9)/20);
    }
    if(q<b.split && v>9) {
      // Moving to the outside of an approaching S-bend can leave the jet
      // already pointing in when its hull is still sliding out. Predict
      // distance to the buoy line during one steering response, and ease
      // across later without widening the actual decision boundary.
      const here=t.path(q,0,out);
      const drift=b.side*(here.rx*r.vx+here.rz*r.vz);
      if(drift>1) {
        const d=Math.min(b.split-q,1.22*v);
        const turn=-b.side*t.path(q+d*.67,0,out).curvature;
        if(turn>0) {
          const outer=b.side*r.lane+drift*1.17+.5*turn*d*d;
          const room=t.widthAt(q+d)-.5*r.hull.beam;
          const avoid=smooth((outer-room+4)/4);
          lane-=b.side*avoid*Math.max(0,b.side*lane-1.6);
          speed=Math.min(speed,32-avoid*14);
        }
      }
    }
    if(v>9) {
      for(let d=9;d<49;d+=13) {
        const along=look(t,r,d,0,out);
        const k=along.curvature;
        if(Math.abs(k)<.007) continue;
        const into=Math.max(0,d-Math.max(0,b.split-q));
        const section=q+d+into*(1/b.ratio-1);
        const width=t.widthAt(section,edge);
        // Keep some of the available lateral acceleration in reserve for
        // a cross-current and for the smaller beam clearance of a chute.
        const outer=unit(-k*lane*12);
        const ability=clamp(4.5+.43*(width-5)-outer*1.6,4.1,10.5);
        const corner=Math.sqrt(ability/Math.abs(k));
        speed=Math.min(speed,corner+.17*Math.max(0,d-v*.86));
      }
    }
    out.lane=lane;out.speed=speed;
    return out;
  }

  // Anticipate a sustained main-channel corner even if the nearer wave
  // is temporarily flat. v² / radius must leave a reserve for re-entry
  // after a crest. The projected turning limit is a throttle target only.
  function approachBend(t,r,skill) {
    const v=r.speed;
    r.routeProbe.turnIn=0;
    if(v<12) return Infinity;
    const reserve=r.body.gravity*(.52+.065*skill);
    let approach=Infinity;
    for(let d=11;d<=53;d+=14) {
      const signed=look(t,r,d,0,r.routeProbe).curvature;
      const curve=Math.abs(signed);
      if(d<30) {
        // Follow the inside shoulder before the yaw servo saturates. On
        // straight water this bias and the extra steering demand are zero.
        const accel=v*v*signed;
        const engage=smooth((Math.abs(accel)-3.5)/2.5);
        r.routeProbe.turnIn+=.5*engage*clamp(.52*accel,-3.3,3.3);
      }
      if(curve<.009)continue;
      const room=clamp(t.widthAt(r.progress+d)-7,0,9);
      const turnSpeed=Math.sqrt((reserve+.18*room)/curve);
      // One second to settle the intake and rudder, then allow roughly
      // 3 m/s² of coast-down from the current speed before the apex.
      const distance=Math.max(0,d-1.08*v);
      approach=Math.min(approach,turnSpeed+3*distance/v);
    }
    return approach;
  }

  function steer(r,race,lane,desired,level) {
    const skill=level.passing;
    // Keep an entry margin when spray hides the next crest. Unlike an
    // extra drag force this will not arrest a skid or slow a boat in air.
    const spray=smooth((race.sea.wave-1.15)/.8);
    const cruise=level.sprayPace*(1+.035*r.form)+Math.max(0,r.hull.top-34)*.24;
    desired-=spray*Math.max(0,desired-cruise);
    const t=race.track,b=t.branch,p=r.progress-(r.lap-1)*t.length;
    const edge=r.committed?r.edgeId:r.planning??"M";
    const core=edge==="B" && p>=b.split && p<b.merge;
    const inSight=smooth((p-b.split+104)/69)*(1-smooth((p-b.split+2)/48));
    const aim=edge==="B"?b.side*5.65:-b.side*3.1;
    if(core) lane*=.19;
    else if(p>b.merge-40&&p<b.merge+34) lane*=.55;
    lane=lane*(1-inSight)+aim*inSight;
    const space=t.widthAt(r.progress,edge);
    // If two lines cross before the fork, the trailing pilot drops back by
    // a hull length before changing lanes. Merely steering apart can pin the
    // outside hull against the other rider all the way through the split.
    const rem=b.split-p;
    if(edge==="M" && !r.committed && rem<53 && rem>-16 && r.speed>10 && race.route.entryOpen) {
      // An S on approach can leave the bow pointing down the shortcut
      // even when the main-line target is on the other side. Compare the
      // projected hull with the *curved* main reach over one helm response.
      // Set up on the inside only if the drift would carry us into B.
      const lead=Math.min(1.88*r.speed,41,rem+21);
      const aim=t.path(p+lead,0,r.routeProbe);
      const dt=lead/r.speed;
      const drift=b.side*((r.x+r.vx*dt-aim.x)*aim.rx+(r.z+r.vz*dt-aim.z)*aim.rz);
      const tighten=smooth((-aim.curvature*b.side-.002)/.006);
      const error=smooth((drift+.4)/3.4);
      lane-=b.side*3.75*error*tighten*smooth((53-rem)/18)*smooth((rem+16)/15);
    }
    if(rem>0 && rem<121) for(const other of race.racers) {
      if(other===r||other.finishTime!=null||other.fallen||other.jump>1.5) continue;
      const gap=other.progress-r.progress;
      const order=gap>.1 || gap>=-.1&&other.id<r.id;
      if(!order||gap>25) continue;
      const otherEdge=other.planning??(b.side*other.lane>2.2?"B":"M");
      if(otherEdge===edge) continue;
      const rightOfWay=edge==="B"?b.side:-b.side;
      const offset=rightOfWay*(r.lane-other.lane);
      const beam=(r.hull.beam+other.hull.beam)*.5;
      if(offset>beam+1.3) continue;
      const separation=(r.hull.length+other.hull.length)*.5+2;
      const predicted=gap-Math.max(0,r.speed-other.speed)*.72;
      if(predicted>separation+1.5) continue;
      desired=Math.min(desired,Math.max(7,other.speed-clamp(separation+1-predicted,0,6)));
      // Stick to our current side during the initial braking transient.
      if(offset<0 && gap<separation && rem>27)
        lane-=rightOfWay* Math.max(0,rightOfWay*(lane-other.lane)+beam+.7);
    }
    // Predict the merge at arrival, leaving the other craft its braking room.
    if(core&&p>b.merge-65) for(const other of race.racers) {
      if(other===r||other.edgeId==="B"||other.finishTime!=null) continue;
      const gap=other.progress-r.progress;
      if(gap>-3&&gap<14) {
        lane+=b.side*1.6;
        desired=Math.min(desired,Math.max(11,other.speed-2.8));
      }
    }
    if(!core) {
      // A deck near the end of a bend points farther out than the landing
      // lane. Align before the nose meets the ramp, while still steering on
      // water. A rider already passing clear of the ramp stays on that line.
      for(const lip of t.ramps) {
        const ahead=lip.distance-p;
        if(!lip.index||ahead< -5||ahead>62||Math.abs(lip.curvature)<.006)continue;
        if(Math.abs(lip.lane-r.lane)>SeaRace.ramps.half+2.5)continue;
        const land=t.path(lip.distance+36,0,r.routeProbe);
        const turn=(land.x-lip.x)*lip.rx+(land.z-lip.z)*lip.rz+lip.lane;
        const room=t.widthAt(lip.distance+36);
        const risk=smooth((Math.abs(turn)/room-.24)/.28);
        const engage=smooth((62-ahead)/31)*risk;
        const target=lip.lane+clamp(turn*.28,-1.45,1.45);
        lane+=engage*(target-lane);
        desired=Math.min(desired,36-engage*15);
      }
    }
    if(core) desired=Math.min(desired,23+skill*10);
    if(p>b.split-65&&p<b.split+12) desired=Math.min(desired,25+skill*9);
    const aimPoint=SeaRace.episodes?.guide(race,r,lane,desired);
    if(aimPoint){lane=aimPoint.lane;desired=aimPoint.speed;}
    r.routeProbe.saveBoost=false;
    if(!r.waitForGate) {
      if(edge==="B"&&p>b.split-91&&p<b.merge) {
        const room=turningRoom(t,r,edge,p,lane,desired);
        lane=room.lane;desired=room.speed;
      } else {
        const approach=approachBend(t,r,skill);
        if(Math.abs(p-b.split)>82&&Math.abs(p-b.merge)>40)
          lane+=r.routeProbe.turnIn;
        r.routeProbe.saveBoost=approach<r.speed+2;
        desired=Math.min(desired,approach);
      }
    }
    // On a slow climb the intake can leave the water before the bow
    // reaches the lip. Once rolling back, aim for the open side of this
    // deck instead of repeatedly lining up with the same dry incline.
    const deck=r.onRamp;
    if(deck&&!deck.mobile&&r.vx*deck.fx+r.vz*deck.fz<-.5) r.bypassDeck=deck;
    if(r.bypassDeck) {
      const lip=r.bypassDeck, ahead=lip.distance-p;
      if(core||r.returnAt!=null||r.waitForGate||ahead>35||ahead< -16) r.bypassDeck=null;
      else {
        const side=lip.lane>0?-1:1;
        const clear=lip.lane+side*(SeaRace.ramps.half+2.5);
        const target=side>0?Math.max(lane,clear):Math.min(lane,clear);
        lane+=smooth((ahead+16)/10)*(target-lane);
      }
    }
    const limit=space*(core?.53:.68);
    r.routeProbe.lane=clamp(lane,-limit,limit);
    r.routeProbe.speed=desired;
    return r.routeProbe;
  }

  function pastMouth(branch,q) {
    return q-branch.split>=Math.min(16,branch.span*.06);
  }
  function decide(r,race,q) {
    const t=race.track,b=t.branch,prev=r.edgeId;
    if(q<b.split-1.6) {
      if(r.routeChoice) {
        r.committed=false;r.edgeId=r.lapPath="M";r.pathCode=0;r.routeChoice=null;
      }
      return;
    }
    if(q>b.merge+.01) {
      r.edgeId="M";r.planning=null;
      return;
    }
    if(q<b.split) return;
    // A rider re-entering the merge backwards must follow the branch already
    // recorded for this lap, even if a bridge has moved in the meantime.
    if(r.committed) {r.edgeId=r.lapPath;return;}
    const station=r.progress, main=t.path(station), alternate=t.routePath("B",station);
    const dx=r.x-main.x,dz=r.z-main.z;
    const cross=b.side*(dx*main.rx+dz*main.rz);
    const flow=b.side*(r.vx*main.rx+r.vz*main.rz);
    const y=Number.isFinite(r.hullY)?r.hullY-t.stillLevel(station):0;
    const clear=y+2.6<b.clearance&&Math.abs(cross)<t.widthAt(station)+1.2;
    const gap=Math.hypot(main.x-alternate.x,main.z-alternate.z);
    const ahead=r.vx*alternate.fx+r.vz*alternate.fz;
    const threshold=Math.max(2.2,gap*.47)+(prev==="B"?-.78:.6);
    // A closure affects new arrivals only. Hold a provisional admission
    // through the shared mouth, even if a faster opponent starts a new lap.
    const admitted=prev==="B" && race.route.open;
    const branch=admitted&&!race.route.entryOpen ||
      race.route.entryOpen&&clear&&ahead>=0&&cross+clamp(flow*.21,-1.7,1.7)>threshold;
    r.edgeId=branch?"B":"M";
    r.routeChoice=r.edgeId;
    if(pastMouth(b,q)) {
      r.committed=true;
      r.planning=r.lapPath=r.edgeId;
      race.route.decisions.push({tick:race.route.tick,rider:r.id,lap:r.lap,edgeId:r.edgeId});
      if(!r.id) race.events.push({type:"branch",edgeId:r.edgeId});
    }
    r.pathCode=branch?1:0;
  }
  function station(r,t) {
    const q=r.progress-(r.lap-1)*t.length, b=t.branch;
    if(q<b.split) {r.edgeKey="approach";r.edgeS=q;}
    else if(q>=b.merge) {r.edgeKey="exit";r.edgeS=q-b.merge;}
    else {r.edgeKey=r.edgeId;r.edgeS=(q-b.split)*(r.edgeId==="B"?b.ratio:1);}
    r.pathCode=(r.edgeId==="B"?1:0)+(r.lapPath==="B"?2:0);
    r.clearance=r.edgeId==="B" && q>b.split-6 && q<b.merge?b.clearance:36;
  }
  function projectPoint(t,edge,at,x,z,ratio,lo,hi,p) {
    t.routePath(edge,at,0,p);
    for(let i=0;i<3;i++) {
      const dx=x-p.x,dz=z-p.z,lane=dx*p.rx+dz*p.rz;
      const correction=(dx*p.fx+dz*p.fz)/(Math.max(.4,1-p.curvature*lane)*ratio);
      if(Math.abs(correction)<.0008) break;
      at=clamp(at+correction,lo,hi);
      t.routePath(edge,at,0,p);
    }
    return at;
  }
  function projection(r,race) {
    const t=race.track,b=t.branch,prev=r.progress;
    const q=prev-(r.lap-1)*t.length,old=r.edgeId;
    if(!r.fallen&&(old==="B"||r.routeChoice||q>b.split-2&&q<b.merge+3)) decide(r,race,q);
    const travel=Math.hypot(r.x-r.startX,r.z-r.startZ);
    const edge=r.edgeId,p=r.point,ratio=edge==="B" && q<b.merge?b.ratio:1;
    let anchor=prev;
    // At a fork the tangent and the arc-length scale change together.
    // Reproject the starting hull position before bounding displacement.
    // Never use this for a teleport, a jump across the divider or a merge.
    const offset=q-b.split;
    if(old!==edge && travel<1 && offset>=0 && offset<=Math.min(16,b.span*.06)+1) {
      t.routePath(old,prev,r.lane,p);
      if(Math.hypot(p.x-r.startX,p.z-r.startZ)<.03) {
        const lo=prev-Math.min(8,offset);
        const hi=Math.min(prev+8,(r.lap-1)*t.length+race.route.gates[3]-2.25);
        anchor=projectPoint(t,edge,prev,r.startX,r.startZ,ratio,lo,hi,p);
      }
    }
    const at=projectPoint(t,edge,prev,r.x,r.z,ratio,anchor-2.25,anchor+2.25,p);
    r.progress=at;
    r.lane=(r.x-p.x)*p.rx+(r.z-p.z)*p.rz;
    r.physicalDistance+=travel;
    station(r,t);
    return p;
  }
  function waterLimit(t,r,width) {
    const b=t.branch;
    // On the inside of the fork the two reaches share a real dry divider.
    // Contacts must remain on the selected side even when airborne.
    const inward=Math.sign(r.lane)===(r.edgeId==="B"?-b.side:b.side);
    // The branch coping is structural. Between the two strips the wider
    // main runoff is replaced by the measured dry island, never added to it.
    if(r.edgeId==="B"&&r.committed)return width+1.6;
    if(inward && r.committed) {
      const edge=t.dividerAt(r.progress,r.edgeId);
      if(Number.isFinite(edge)) return Math.max(width+.2,edge-.5*r.hull.beam);
    }
    return width+t.runoff;
  }
  function checkpoint(r,race,prev,dt,width) {
    if(r.fallen) return false;
    const t=race.track,s=race.route,gates=s.gates,base=(r.lap-1)*t.length;
    if(r.progress<=prev) {
      // A turn round must not keep an advantage in the standings. Unwind
      // local groups, leaving completed laps alone. The 60 cm dead band
      // avoids alternating gate credits while bobbing astride the line.
      while(r.checkpoint>1&&r.progress<base+gates[r.checkpoint-1]-.6) --r.checkpoint;
      return true;
    }
    const next=base+gates[r.checkpoint];
    if(r.progress<next) return true;
    const final=r.checkpoint===gates.length-1;
    const broad=final?width:width+Math.min(17,t.runoff*.58);
    // Cross strictly in order on a swept tick. Re-crossing a line backwards,
    // a projection jump or a disconnected checkpoint never earns another lap.
    if(prev>next+.006||Math.abs(r.lane)>broad||r.lastGateTick===s.tick||
       (r.progress-prev)>Math.max(.95,dt*r.speed*3.6+.5)) {
      if(r.returnAt==null) {
        r.returnAt=next-5;
        if(!r.id) race.events.push({type:"missed",arch:final});
      }
      return false;
    }
    if(r.returnAt!=null && r.returnAt<=prev) return false;
    r.lastGateTick=s.tick;
    if(!final) ++r.checkpoint;
    r.safeProgress=Math.max(r.safeProgress,next);
    return true;
  }
  function resetLap(r) {
    r.checkpoint=1;r.committed=false;r.routeChoice=null;r.planning=null;r.bypassDeck=null;
    r.edgeId=r.lapPath="M";r.pathCode=0;r.edgeS=0;r.edgeKey="approach";
  }
  function recover(r,race,berth) {
    const t=race.track,q=berth-(r.lap-1)*t.length;
    r.bypassDeck=null;
    if(q<t.branch.split) {r.edgeId=r.lapPath="M";r.routeChoice=null;r.committed=false;r.planning=null;}
    else if(q>t.branch.merge) r.edgeId="M";
    else r.edgeId=r.lapPath;
    const gates=race.route.gates;
    while(r.checkpoint>0 && gates[r.checkpoint-1]>q+.01) r.checkpoint--;
    ++r.resets;station(r,t);
    race.route.decisions.push({tick:race.route.tick,lap:r.lap,rider:r.id,edgeId:r.edgeId,recovery:berth});
  }
  return Object.freeze({setup,tick,select,look,steer,projection,waterLimit,checkpoint,resetLap,recover,station,pastMouth});
})();
