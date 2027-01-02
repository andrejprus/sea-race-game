// Re-open the placement export. Validation on the in-memory track alone
// cannot detect stale or truncated archives and mismatched direction keys.
import {gunzipSync} from "node:zlib";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {folder,local} from "./evidence.mjs";
const finite=Number.isFinite;
const close=(a,b)=>Math.abs(a-b)<.00001;
const positive=n=>finite(n)&&n>0;
const stages=new Set(["approach","M","B","exit"]);
const expectedShots=["grid","bend","choice","B25","B55","H01","merge","FX2","C02"];
const mandatory=["G00","A04","A02","L01","R01","C01.0","C01.1","C02","C03","D01","H01",
  "A03.0","A03.1","A03.2","F01","F02.0","F02.5","F03","ACT.A","ACT.M","ACT.B","ACT.C","E01","FX1","FX2",
  "TURBO.0","TURBO.1","TURBO.2","TURBO.3","RMP.1","RMP.2","RMP.3","HAZ.1","HAZ.2","HAZ.3"];
export function inspectFile(snapshot,job,t,design,data) {
  const {identity:i,verification:v,actualPlacement:items,rejected,events}=snapshot;
  const dir=job.direction==="forward"?1:-1;
  const validate=(ok,warning)=>{if(!ok)throw Error(warning);};
  validate(i.trackId===t.id&&i.originalIndex===t.index&&i.designRegionId===design.region&&
    i.variant===job.variant&&i.seed===job.seed&&i.direction===dir&&i.difficulty===job.difficulty,"plan identity");
  validate([i.layoutVersion,i.physicsVersion,i.generatorVersion].every(positive)&&
    snapshot.signature===[t.id,i.layoutVersion,i.physicsVersion,i.generatorVersion,job.difficulty,
      job.seed,dir,job.variant].join("/")&&v.signature===snapshot.signature,"wrong version");
  const poses=new Map(v.cameraPoses.map(p=>[p.label,p]));
  validate(expectedShots.every(k=>poses.has(k))&&v.cameraPoses.every(p=>
    [p.x,p.z,p.yaw,p.progress].every(finite)&&stages.has(p.edgeId)),"missing pose");
  const ids=new Map();
  let moved=0,colliders=0,attempts=0;
  const types=Object.create(null);
  for(const a of items){
    const id=a.stableId;
    validate(id.startsWith(t.id+"/")&&!ids.has(id)&&a.meshId,"duplicate or empty mesh "+id);
    ids.set(id,a);
    const {x,y,z,yaw}=a.pose;
    validate(stages.has(a.edgeId)&&[x,y,z,yaw,a.s,a.p,a.progress].every(finite)&&a.s>=-.001,"invalid pose "+id);
    validate([0,1,2].every(j=>finite(a.bounds.min[j])&&finite(a.bounds.max[j])&&
      a.bounds.min[j]<=a.bounds.max[j]&&a.lods[j]===j),"bounds or levels "+id);
    if(a.collider){
      const shape=a.collider;
      const sweep=snapshot.dynamic.find(body=>body.id===id);
      let valid;
      if(shape.type==="deck")valid=positive(shape.halfWidth)&&positive(shape.length)&&close(shape.yaw,yaw);
      else if(shape.type==="kinematic")valid=!!sweep&&sweep.edgeId===a.edgeId&&
        close(sweep.x,x)&&close(sweep.z,z)&&close(sweep.length,shape.length)&&close(sweep.beam,shape.beam)&&
        close(sweep.sweep,shape.radius)&&positive(sweep.period)&&positive(sweep.sweep);
      else valid=["static","buoyant"].includes(shape.type)&&positive(shape.radius);
      validate(valid&&close(shape.x,x)&&close(shape.z,z),"collider "+id);
      colliders++;
    }
    if(a.reason) {
      validate(typeof a.reason.conflict==="string"&&a.reason.conflict.trim()&&finite(a.reason.shiftMetres),
        "missing relocation reason "+id);
      moved++;
    }
  }
  for(const key of mandatory)validate(ids.has(t.id+"/"+key),"missing "+key);
  for(const key of ["HAZ.1","HAZ.2","HAZ.3","RMP.1","RMP.2","RMP.3"])
    validate(ids.get(t.id+"/"+key).collider,"missing collider "+key);
  if(job.variant==="sprint")validate(close(ids.get(t.id+"/G01")?.progress,data.length),"sprint finish");
  for(const body of snapshot.dynamic)validate(ids.get(body.id)?.collider?.type==="kinematic","orphan motion "+body.id);
  for(const e of events)validate(e.replayKey===t.id+"/"+e.id&&ids.has(e.replayKey)&&e.visualCue&&
    e.trigger>=0&&e.trigger<data.length&&e.prewarn>0,"invalid episode "+e.id);
  for(const r of rejected){
    validate(r.id&&r.first&&Number.isInteger(r.count)&&r.count>0,"invalid rejection "+r.id);
    attempts+=r.count;
    types[r.first]=(types[r.first]??0)+1;
  }
  validate(data.stations===ids.size&&data.rejections===rejected.length&&data.displaced===moved&&
    events.length===design.events.length,"export totals");
  return {poses:poses.size,stations:ids.size,colliders,moved,conflicts:rejected.length,attempts,types};
}
export function archive(row,tag) {
  const dir=folder(tag);
  if(!local(dir,row.placements))throw Error("absent placement");
  return JSON.parse(gunzipSync(readFileSync(join(dir,row.placements)),{maxOutputLength:4194304}).toString());
}
export function auditFiles(rows,tag,t,d) {
  const total={plans:0,poses:0,stations:0,colliders:0,moved:0,conflicts:0,attempts:0,types:{}};
  const errors=[];
  for(const row of rows) {
    if(!row.pass)continue;
    try {
      const current=inspectFile(archive(row,tag),row.job,t,d,row.data);
      total.plans++;
      for(const k of ["poses","stations","colliders","moved","conflicts","attempts"]) total[k]+=current[k];
      for(const [k,n] of Object.entries(current.types))total.types[k]=(total.types[k]??0)+n;
    } catch (e) {errors.push({id:row.placements,error:e.message});}
  }
  return {...total,errors};
}
