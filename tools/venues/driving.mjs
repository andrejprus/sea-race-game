import { parentPort, isMainThread } from "node:worker_threads";
import { R, dt, prepare, ready, round, loadout } from "./runtime.mjs";

function snapshot(r,s) {
  return {tick:s.tick,lap:r.lap,edge:r.edgeKey,s:round(r.edgeS),progress:round(r.progress),
    lane:round(r.lane),speed:round(r.speed),xyz:[round(r.x),round(r.hullY),round(r.z)]};
}
// A preference only changes which target the controller follows. Everything
// from countdown to the interpolated finish runs on the production solvers.
export function drive(job, onStep=null) {
  const {track:t,race,rider:r}=prepare(job);
  const {weather,path,mode}=job, s=race.route, b=t.branch;
  ready(race,weather);
  const kg=r.body.total_mass_kg, kitKg=r.body.rider_equipment_mass_kg;
  const charge=job.equipped&&mode!=="trial"&&new R.challenges.Circuit(t,race.knockout?2:job.laps);
  const stats={boostTime:0,air:0,clean:0,gates:0},signals=[];
  const observations=[],gates=[],incidents=[],decks=[],decisions=[],t0=performance.now();
  const maxTicks=Math.ceil((race.knockout?260:race.finishDistance/7+18)/dt);
  let progress=r.progress,lastGain=0,vMax=0,previous=r.progress,reason="",contact="",limit=r.minMargin;
  let smallest=null,falls=0,hits=0,jumps=0,exits=0,peak=0,step=0,crest=0,openTime=null;
  const grid=race.racers.map(a=>[a.vehicle,round(a.progress),round(a.lane)]);
  for(;!race.finished && step<maxTicks;step++) {
    const control=R.pilot(race,r,path==="auto"?undefined:path);
    const group=r.checkpoint;
    const lap=r.lap;
    const offset=(lap-1)*t.length;
    previous=r.progress;
    race.step(dt,control,R.weather.at(weather,race.time+3));
    if(charge) charge.advance(race,stats,dt,signals);
    if(onStep) onStep(race,control);
    if(!Number.isFinite(r.progress+r.x+r.z+r.hullY+r.speed+r.physicalDistance)){
      reason="non-finite state";break;
    }
    const delta=r.progress-previous;
    if(delta>2.26){reason="forward projection discontinuity";break;}
    if(r.progress>progress+.5){progress=r.progress;lastGain=step;}
    if(step-lastGain>Math.ceil(24/dt)){reason="no progress in 24 s";break;}
    if(r.lastGateTick===s.tick) gates.push([lap,group,s.tick,r.edgeId]);
    if(r.minMargin<limit){limit=r.minMargin;smallest=snapshot(r,s);}
    if(r.speed>vMax)vMax=r.speed;
    if(r.jump>peak){peak=r.jump;crest=step;}
    if(r.progress>=offset+b.split&&previous<offset+b.split) openTime=s.entryOpen;
    const mid=offset+b.split+b.span*.5;
    if(previous<mid&&r.progress>=mid) {
      observations.push({...snapshot(r,s),room:round(t.widthAt(r.progress,r.edgeId)-Math.abs(r.lane)-r.hull.beam*.5),
        physical:round(r.physicalDistance),admitted:openTime,complete:round((r.progress-offset)/t.finishDistance,5)});
    }
    if(r.onRamp&&r.onRamp!==contact) {
      contact=r.onRamp;
      decks.push([s.tick,r.edgeId,typeof contact==="object"?(contact.id??contact.index??contact.anchor?.id):contact]);
    } else if(!r.onRamp) contact="";
    for(const e of race.events) {
      if(e.type==="jump") jumps++;
      if(e.type==="collision") hits++;
      if(e.type==="fall") falls++;
      if(e.type==="offcourse") exits++;
      if(e.type==="branch") decisions.push(e.edgeId);
      if(["fall","collision","missed","recover","offcourse","jump","vent"].includes(e.type)&&incidents.length<32)
        incidents.push({event:e.type,...snapshot(r,s)});
    }
  }
  if(!race.finished)reason=reason||"finish timeout";
  if(!reason&&!race.knockout) {
    if(r.finishTime==null||Math.abs(r.progress-race.finishDistance)>.001) reason="invalid finish";
    else if(r.checkpoint!==s.gates.length-1||!gates.length||gates.at(-1)[1]!==s.gates.length-1) reason="missing gate";
    else if(!observations.length||!decisions.length)reason="no split traversal";
    else if(path!=="auto"&&observations[0].edge!==path)reason="line "+observations[0].edge+" instead of "+path;
    else if(r.resets&&mode==="trial")reason="recovery on timed run";
    else if(gates.some(([lap,group],i)=>group>0 && (!i||gates[i-1][1]!==group-1&&
      !(group===1&&lap>1&&gates[i-1][1]===s.gates.length-1)))) reason="group skipped";
  }
  const fleet=race.racers.slice(1).map(a=>[a.id,round(a.progress),a.lapPath,a.checkpoint,a.resets]);
  return {...job,signature:t.plan.verification.signature,ok:!reason,reason,grid,fleet,kg,kitKg,charges:stats.gates,
    seconds:round(race.time,6),ticks:s.tick,elapsedMs:Math.round(performance.now()-t0),
    place:race.order().indexOf(r)+1,stop:snapshot(r,s),metres:round(r.physicalDistance),expected:round(t.finishDistance),
    checkpoint:r.checkpoint,gates,decisions,observations,clearance:round(limit),smallest,maxSpeed:round(vMax),
    jumps,peak:round(peak),crest,falls,hits,exits,resets:r.resets,incidents,decks,visits:s.visits,
    events:s.episodes.filter(e=>e.id!=="hoist"),changes:s.changes};
}

if(!isMainThread) parentPort.on("message",job=>{
  try{parentPort.postMessage(drive(job));}
  catch(e){parentPort.postMessage({...job,ok:false,reason:e.stack});}
});

// Only local verifier code travels to the offline page. Jobs and proposals
// are structured data, passed separately and never concatenated into code.
export function driver() {
  return `"use strict";
    globalThis.runVenue=(()=>{
      const R=SeaRace, dt=R.pacing.tick,round=${round.toString()};
      ${ready.toString()}
      ${loadout.toString()}
      ${prepare.toString()}
      ${snapshot.toString()}
      return ${drive.toString()};
    })();`;
}
