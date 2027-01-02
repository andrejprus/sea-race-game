import {readFileSync,mkdirSync,existsSync} from "node:fs";
import {append,publish} from "./journal.mjs";
import {join} from "node:path";
import {gzipSync} from "node:zlib";
import {R,revision,round,pilots,byRegion,series} from "./runtime.mjs";

// Exercise the very same water service and arc interpolants as the riders.
// Geometry is invariant across rendering profiles and game modes. They are
// tested separately in the drive and renderer suites, not multiplied here.
const close=(a,b,tolerance)=>Math.abs(a-b)<=tolerance;
const speed=(x,z)=>Math.hypot(x,z);
const numbers=(_,x)=>typeof x==="number"?round(x,6):x;
const allowedFlags=new Set(["approach","M","B","exit"]);
function requireValue(test,message,detail={}) {
  if(!test)throw Object.assign(new Error(message),{detail});
}
function seedJob(options,id,direction,difficulty,variant) {
  return {trackId:id,seed:options.seed,direction,difficulty,variant};
}
function write(file,value) {
  publish(file,JSON.stringify(value,numbers,2)+"\n");
}

export function inspectIdentity() {
  const regions=new Set(R.venues.regions);
  requireValue(regions.size===20&&series.length===100,"catalogue size");
  const order=new Set(),ids=new Set(),records=new Map();
  for(const [index,t] of series.entries()){
    const d=R.venues.get(t.id);
    requireValue(!ids.has(t.id)&&!order.has(t.index)&&t.index===index&&d.id===t.id,"duplicate id or ordinal",t);
    requireValue(regions.has(d.region),"unknown region",t);
    ids.add(t.id);order.add(t.index);
    const path="tests/maps/baseline/"+t.id+".json";
    if(existsSync(path)){
      const record=JSON.parse(readFileSync(path));
      for(const field of ["index","id","name","biome","weather","cup"])
        requireValue(record[field]===t[field],"changed "+field,t);
      records.set(t.id,record);
    }
    const original=R.createLegacyTrack(t.index,false,"sport");
    const now=R.routePreview(t.index,false,"sport",false);
    requireValue(Math.abs(original.length-now.length)>1,"original course still active",t);
  }
  for(const region of regions)requireValue(byRegion(region).length===5,"invalid region size",{region});
  const variants=(f,indices)=>{
    const actual=series.filter(t=>R.venues.get(t.id)[f]).map(t=>t.index+1);
    requireValue(String(actual)===String(indices),"invalid "+f+" catalogue",{actual,indices});
  };
  variants("sprint",[5,19,39,57,85]);variants("alternating",[5,33,35,44,85]);
  return records;
}

function trackCheck(t,baseline) {
  const p=t.plan,d=t.venue,v=R.routePreview(t.index,t.reverse,t.difficulty,t.sprint);
  const old=baseline?.[t.reverse?"reverse":"forward"].levels[t.difficulty];
  const b=t.branch, r=p.runtime, expected=R.difficulty.get(t.difficulty).scale;
  R.planSchema.validate(t);
  requireValue(!old||t.width===old.width&&t.waterWidth===old.waterWidth&&old.runoff===t.runoff,
    "changed width or runoff",{width:t.width,water:t.waterWidth});
  requireValue(close(t.finishDistance,v.length,.13)&&close(t.scale,expected,1e-8),"selector length or scale");
  requireValue((!t.sprint&&t.finishDistance===t.length)||(t.sprint&&d.sprint&&t.finishDistance<t.length),
    "sprint span");
  requireValue(b.split>0&&b.merge<t.finishDistance&&b.side===t.sign*d.side&&b.ratio<1&&b.ratio>.75,
    "missing or longer bypass");
  const stations=new Map(p.anchors.map(a=>[a.stableId.slice(t.id.length+1),a]));
  const check=(flag,key,msg)=>requireValue(flag,key+" "+msg,{anchor:key,station:stations.get(key)?.progress});
  for(const name of ["G00","A04","A04.1","A02","L01","R01","C01.0","C01.1","C02","C03","D01","H01",
    "A03.0","A03.1","A03.2","F01","F02.0","F02.5","F03","ACT.A","ACT.M","ACT.B","ACT.C","E01","FX1","FX2"]){
    check(stations.has(name),name,"missing");
  }
  if(t.sprint)check(stations.get("G01")?.progress===t.finishDistance,"G01","finish");
  check(r.gates.length===4&&r.markers.some(m=>m.edgeId==="B")&&r.markers.some(m=>m.edgeId==="M"),
    "course","buoys or charge gates");
  check(t.ramps.length===3&&t.ramps[0].distance<40,"RMP","coverage");
  for(const [i,deck] of t.ramps.entries()) {
    const key="RMP."+(i+1),a=stations.get(key);
    check(a&&a.collider.type==="deck"&&close(deck.x,a.pose.x,1e-5)&&close(deck.z,a.pose.z,1e-5),key,"collider mismatch");
    check(deck.distance>10&&deck.distance<t.finishDistance-10&&
      Math.abs(deck.lane)+a.collider.halfWidth<t.widthAt(deck.distance),key,"inaccessible");
  }
  for(let i=1;i<=3;i++){
    const key="HAZ."+i,h=stations.get(key);
    const body=t.hazards.fixed.find(o=>o.x===h?.pose.x&&o.z===h?.pose.z);
    check(body&&body.radius===h.collider.radius,key,"detached obstacle");
  }
  for(const e of p.events) {
    const a=stations.get(e.id);
    check(a&&!!e.sweptBounds&&a.meshId==="event/"+e.visualCue,e.id,"missing event mesh");
    check(e.trigger>=0&&e.trigger<t.finishDistance&&allowedFlags.has(e.edgeId),e.id,"unreachable");
  }
  const route=v;
  requireValue(route.side===b.side&&Math.abs(route.split-b.split)<.13&&Math.abs(route.merge-b.merge)<.13,"preview fork");
  return {originalMetres:old?.length,length:t.finishDistance,previewError:Math.abs(t.finishDistance-v.length),
    split:b.split,merge:b.merge,detourMetres:b.length,savingMetres:b.span-b.length,
    width:t.width,runoff:t.runoff,stations:stations.size,buoys:r.markers.length,ramps:t.ramps.length,
    hazards:t.hazards.fixed.length,events:p.events.length,resources:r.resources.length,warning:p.alternatives[0].warning,
    sightline:p.verification.metrics.sightlineMetres,heroHeight:p.verification.metrics.heroHeight,
    displaced:p.anchors.filter(a=>a.reason).length,rejections:r.rejections.length};
}

function sections(t) {
  const data=[];
  for(const edge of t.plan.edges) {
    const tag=edge.id, side=tag==="B";
    const p={},back={};
    const pairs=side?1:2;
    let probes=0,arc=0,widest=0,tightest=Infinity,worst=0,clear=Infinity,grade=0,minJac=Infinity,
      prev=0,last=0,px=0,pz=0,maxYaw=0;
    const c=t.beam+.82+Math.min(1.45,.039*36);
    for(let s=0;;) {
      const progress=edge.start+(edge.end-edge.start)*s/edge.length;
      t.routePath(tag,progress,0,p);
      const width=t.widthAt(progress,tag),level=t.stillLevel(progress);
      const bend=Math.abs(p.curvature);
      const safe=2*width-pairs*c-1.6;
      const jac=1-bend*width;
      requireValue(Number.isFinite(width+p.x+p.z+p.yaw+level+bend)&&safe>0&&
        close(p.fx*p.fx+p.fz*p.fz,1,1e-5)&&close(p.rx*p.fx+p.rz*p.fz,0,1e-5)&&jac>0,
        "unsafe section",{tag,progress,x:p.x,z:p.z,width,safe,jac});
      if(probes){
        const dist=speed(p.x-px,p.z-pz);
        requireValue(dist>0&&close(dist,s-prev,.006),"physical station discontinuity",{tag,s,dist,step:s-prev});
        arc+=dist;
        grade=Math.max(grade,Math.abs((level-last)/(s-prev)));
        maxYaw=Math.max(maxYaw,Math.abs(R.math.deltaAngle(back.yaw,p.yaw)));
      }
      px=p.x;pz=p.z;back.yaw=p.yaw;prev=s;last=level;
      tightest=Math.min(tightest,width);widest=Math.max(widest,width);worst=Math.max(worst,bend);
      clear=Math.min(clear,safe);minJac=Math.min(minJac,jac);probes++;
      if(s===edge.length)break;
      const step=bend>.025?.2:bend>.012?.4:.9;
      s=Math.min(edge.length,s+step);
    }
    requireValue(close(arc,edge.length,.24)&&grade<.6,"arc or slope",{tag,arc,metres:edge.length,grade});
    data.push({edgeId:tag,probes,length:edge.length,chordSum:arc,widthMin:tightest,widthMax:widest,
      curvature:worst,yawChange:maxYaw,grade,minJacobian:minJac,clearSpan:clear});
  }
  return data;
}

function weatherCheck(t,skies) {
  const result=[];
  // The maximum of a sum of unrelated phases is not measured by a single
  // synchronized snapshot. Sweep the clock, the throats and both edges.
  const stations=[];
  for(const a of t.plan.runtime.actions)
    for(const scale of [-.6,0,.6])stations.push({x:a.x+a.rx*a.width*scale,z:a.z+a.rz*a.width*scale,id:a.id});
  for(const p of t.ramps)for(const d of [-13,0,22])stations.push({...t.path(p.distance+d,p.lane),id:"RMP."+p.index});
  for(const row of t.plan.runtime.passage.rows)if(row.core)stations.push({...row,id:"B"});
  for(const e of t.plan.edges)for(let j=0;j<e.sampleTable.length;j+=5)stations.push({...e.sampleTable[j],id:e.id});
  const options={wave_seed:t.plan.identity.seed};
  for(const weather of skies) {
    let high=0,low=0,normal=0,maxFlow=0,minDepth=Infinity,minAir=Infinity,sampled=0;
    const w=R.water.create(t,options), out={};
    for(let i=0;i<5;i++){
      const time=4.75+i*1.817;
      const wind=R.weather.at(weather,time);
      w.update(time,0,wind);
      for(const p of stations) {
        const s=w.sample(p.x,p.z,time,out);
        const err=Math.abs(s.nx*s.nx+s.ny*s.ny+s.nz*s.nz-1);
        const flow=speed(s.currentX,s.currentZ);
        requireValue(Number.isFinite(s.height+s.depth+s.stillLevel+s.deviation+s.vx+s.vz+s.vy+s.mist+s.wetness+
          s.turbulence+s.grip+s.modifiers+flow)&&err<.0005&&s.depth>0&&s.ny>0&&s.wetness>=0&&s.wetness<=1&&
          close(s.height,s.stillLevel+s.deviation,1e-6),"invalid water",
          {weather,time,station:p.id,x:p.x,z:p.z,depth:s.depth,err,wetness:s.wetness});
        low=Math.min(low,s.deviation); high=Math.max(high,s.deviation); normal=Math.max(normal,err);
        maxFlow=Math.max(maxFlow,flow); minDepth=Math.min(minDepth,s.depth);
        if(p.id==="B")minAir=Math.min(minAir,t.branch.clearance-s.deviation-3.1);
        sampled++;
      }
    }
    requireValue(minAir>0,"B wave reaches roof",{weather,minAir});
    result.push({weather,sampled,high,low,maxFlow,minDepth,normal,minAir});
  }
  return result;
}

function mirror(t,other) {
  let gap=0,turn=0,width=0,elevation=0,stations=0;
  for(const e of t.plan.edges)for(const a of e.sampleTable) {
    const s=t.finishDistance-a.progress;
    const b=other.routePath(e.id,s);
    gap=Math.max(gap,speed(a.x-b.x,a.z-b.z));
    turn=Math.max(turn,Math.abs(a.curvature+b.curvature));
    width=Math.max(width,Math.abs(a.widthLeft-other.widthAt(s,e.id)));
    elevation=Math.max(elevation,Math.abs(a.y-other.stillLevel(s)));
  }
  requireValue(gap<.001&&turn<.00002&&width<.001&&elevation<.001,"reversed geometry",{gap,turn,width,elevation});
  const paired=new Map(other.plan.anchors.map(a=>[a.stableId,a]));
  for(const a of t.plan.anchors) {
    if(!["shore","bed","hardware","water"].includes(a.layer))continue;
    const b=paired.get(a.stableId);
    requireValue(b&&speed(a.pose.x-b.pose.x,a.pose.z-b.pose.z)<.02&&close(a.pose.y,b.pose.y,.02),
      "anchor swaps side",{station:a.stableId,forward:a.pose,reverse:b?.pose});
    stations++;
  }
  return {gap,turn,width,elevation,stations};
}
export function placement(t) {
  const p=t.plan;
  return {identity:p.identity,units:R.planSchema.units,signature:p.verification.signature,verification:p.verification,
    actualPlacement:p.anchors,events:p.events,markers:p.runtime.markers,crossings:p.runtime.crossings,
    dynamic:p.runtime.motion,eligible:p.alternatives,rejected:p.runtime.rejections};
}
export function check(t,baseline,skies,forward) {
  const result=trackCheck(t,baseline);
  result.sections=sections(t);
  if(forward)result.reverse=mirror(t,forward);
  result.seas=weatherCheck(t,skies);
  result.bytes=t.plan.runtime.memoryEstimate;
  return result;
}

export async function run(options) {
  const {out,all,directions,levels,variants,skies}=options;
  const dir=join(out,"placements");
  mkdirSync(dir,{recursive:true});
  const records=inspectIdentity();
  const report={revision,began:new Date().toISOString(),all,directions,levels,variants,skies,seed:options.seed,
    checked:0,planned:0,success:0,failed:[],sections:0,weatherSamples:0,weatherCases:0,
    baselineIds:records.size,placements:0,displaced:0,rejections:0,progress:{}};
  const ids=[...new Set([...pilots,...R.venues.regions.flatMap(byRegion)])].filter(t=>all.includes(t));
  const file=join(out,"inspections.jsonl"),summary=join(out,"inspections.json");
  publish(file,"");
  const progress=()=>{
    write(summary,report);
    console.log(report.checked,report.success,"checked, failures",report.failed.length,"samples",report.weatherSamples);
  };
  for(const id of ids) {
    const modes=variants.filter(v=>v==="circuit"||R.venues.get(id).sprint);
    report.planned+=modes.length*levels.length*directions.length;
  }
  requireValue(report.planned>0,"Empty variant selection");
  for(const id of ids) {
    const t=R.tracks.find(o=>o.id===id);
    const modes=variants.filter(v=>v==="circuit"||R.venues.get(id).sprint);
    const row=report.progress[id]={success:0,failed:0,region:R.venues.get(id).region};
    for(const difficulty of levels)for(const variant of modes){
      let forward;
      for(const direction of directions){
        const job=seedJob(options,id,direction,difficulty,variant);
        const result={job,revision,pass:false};
        report.checked++;
        try{
          const start=performance.now();
          const candidate=R.createTrack(t.index,direction==="reverse",difficulty,{sprint:variant==="sprint",seed:job.seed});
          result.elapsedMs=performance.now()-start;
          const relative=join("placements",[id,difficulty,direction,variant].join("-")+".json.gz");
          publish(join(out,relative),gzipSync(JSON.stringify(placement(candidate),numbers),{level:3}));
          result.placements=relative;
          result.data=check(candidate,records.get(id),skies,direction==="reverse"&&forward);
          if(direction==="forward")forward=candidate;
          report.sections+=result.data.sections.reduce((n,r)=>n+r.probes,0);
          report.weatherSamples+=result.data.seas.reduce((n,r)=>n+r.sampled,0);
          report.weatherCases+=result.data.seas.length;
          report.placements+=result.data.stations;
          report.displaced+=result.data.displaced;
          report.rejections+=result.data.rejections;
          result.pass=true;
          row.success++;report.success++;
        }catch(e) {
          result.failure={cause:e.message,detail:e.detail,at:e.stack.split("\n").slice(1,3)};
          report.failed.push({...job,...result.failure});row.failed++;
          if(report.failed.length<8) console.error(job,result.failure);
        }
        append(file,JSON.stringify(result,numbers)+"\n");
      }
    }
    if(Object.keys(report.progress).length%5===0)progress();
  }
  report.finished=new Date().toISOString();
  progress();
  requireValue(report.success===report.planned,"Incomplete venue data verification",{failures:report.failed.length});
  return report;
}
