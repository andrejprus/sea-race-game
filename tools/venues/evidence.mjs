// Evidence is read-only. Count exact case keys, successful runs and existing
// media separately. A completed progress bar by itself earns no credit.
import {existsSync, readFileSync, statSync} from "node:fs";
import {join,resolve,relative} from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";

export const qa=fileURLToPath(new URL("../../tests/voyage/",import.meta.url));
export const safe=key=>{
  assert(/^[a-zA-Z0-9_-]+$/.test(key)&&typeof key==="string","Bad evidence tag");
  return key;
};
export const folder=tag=>join(qa,"runs",safe(tag));
export function read(file) {
  return existsSync(file)?JSON.parse(readFileSync(file,"utf8")):null;
}
export function local(root,name) {
  if(typeof name!=="string"||!name)return false;
  const path=resolve(root,name);
  return !relative(root,path).startsWith("..")&&existsSync(path)&&statSync(path).size>0;
}
export function ledger(tag,name,ids) {
  const file=join(folder(tag),name+".jsonl");
  const groups=new Map(ids.map(id=>[id,[]]));
  if(!existsSync(file))return groups;
  const data=readFileSync(file,"utf8");
  // A concurrent writer may not have finished its last append. No unclosed
  // record qualifies as evidence. Malformed complete lines are fatal.
  for(const line of data.slice(0,data.lastIndexOf("\n")+1).split("\n")){
    if(!line)continue;
    const row=JSON.parse(line),id=row.job?.trackId??row.trackId;
    assert(groups.has(id),"Unknown ID "+id+" in "+file);
    groups.get(id).push(row);
  }
  return groups;
}
const finite=Number.isFinite;
const both=["forward","reverse"],lines=["M","B"],modes=["trial","single"];
const variants=d=>d.sprint?["circuit","sprint"]:["circuit"];
function keys(...columns) {
  return columns.reduce((rows,fields)=>rows.flatMap(a=>fields.map(b=>a?a+"/"+b:String(b))),[""]);
}
const pick=names=>v=>names.map(k=>v[k]).join("/");
const routeKey=pick(["variant","difficulty","direction"]);
const raceKey=pick(["variant","difficulty","direction","mode","path"]);
const shotKey=pick(["variant","direction","path"]);
export function checkSet(rows,needed,key,valid) {
  const pending=new Set(needed),seen=new Set(),errors=[];
  let passed=0;
  assert.equal(pending.size,needed.length,"Duplicate expected case");
  for(const row of rows) {
    const id=key(row);
    if(seen.has(id)){errors.push({id,error:"duplicate"});continue;}
    seen.add(id);
    if(!pending.delete(id)){errors.push({id,error:"unexpected"});continue;}
    const issue=valid(row);
    if(issue)errors.push({id,error:issue});
    else passed++;
  }
  return {expected:needed.length,passed,errors,missing:[...pending],ok:passed===needed.length&&!errors.length};
}
export function inspect(rows,tag,d,options) {
  const {levels,weather,seed}=options;
  return checkSet(rows,keys(variants(d),levels,both),r=>routeKey(r.job),row=>{
    if(!row.pass)return row.error??"plan";
    const p=row.data;
    if(row.job.seed!==seed||!local(folder(tag),row.placements))return "seed or missing actualPlacement";
    if(p.ramps!==3||p.events!==d.events.length||p.runoff!==30||p.detourMetres<=0||
       !(p.savingMetres>0&&p.merge>p.split&&p.merge<p.length))return "incomplete plan";
    if(p.sections.length!==4||!p.sections.every(s=>s.probes>0&&s.minJacobian>0&&s.clearSpan>0))
      return "invalid section";
    if(p.seas.length!==weather.length||!weather.every(w=>p.seas.some(s=>s.weather===w&&
      s.sampled>0&&s.minDepth>0&&s.minAir>0&&finite(s.high)&&finite(s.low)&&s.high>=s.low)))return "weather";
  });
}
export function verifiedRace(r,d,options) {
  if(!r.ok)return r.reason||"not finished";
  if(r.weather!=="clear"||r.seed!==options.seed||r.laps!==1||r.vehicle!==0)return "configuration";
  if(options.equipped&&(!r.equipped||!(r.kg>r.kitKg&&r.kitKg>0)))return "loadout";
  const n=r.mode==="trial"?1:6;
  if(r.grid?.length!==n||r.fleet?.length!==n-1||r.grid.some(v=>!v.every(finite)))return "grid";
  if(!(r.seconds>0&&r.metres>0&&r.place>=1&&r.place<=n&&r.stop?.edge==="exit"&&
      Math.abs(r.stop.progress-r.expected)<.002&&r.ticks===r.stop.tick&&r.checkpoint===8))return "finish";
  if(!r.gates||r.gates.length!==9||!r.gates.every(([lap,g,tick,edge],i)=>
    lap===1&&g===i&&tick>0&&(!i||r.gates[i-1][2]<tick)&&(i<3||i>5||edge===r.path)))
    return "checkpoints";
  if(r.resets||r.falls)return "recovery";
  const mid=r.observations?.[0];
  if(mid?.edge!==r.path||!mid.xyz?.every(finite)||!finite(mid.room)||!finite(mid.speed)||
    r.decisions?.[0]!==r.path||!finite(r.clearance))return "route";
  for(let i=1;i<=d.events.length;i++){
    const log=r.events.filter(e=>e.id==="FX"+i);
    if(!log.some(e=>e.state==="warning")||!log.some(e=>e.state==="active"))return "FX"+i;
  }
}
export function races(rows,d,options) {
  const official=rows.filter(r=>!r.block.includes("-"));
  const out=checkSet(official,keys(variants(d),options.levels,both,modes,lines),raceKey,r=>verifiedRace(r,d,options));
  const select=fn=>official.filter(fn).length;
  const min=(fn)=>official.reduce((a,r)=>r.ok&&finite(fn(r))?Math.min(a??Infinity,fn(r)):a,null);
  const passedDir=dir=>select(r=>r.direction===dir&&!verifiedRace(r,d,options));
  return {...out,forward:passedDir("forward"),reverse:passedDir("reverse"),
    clearance:min(r=>r.clearance),midRoom:min(r=>r.observations?.[0]?.room),
    exits:select(r=>r.exits>0),recoveries:select(r=>r.resets>0),
    repeats:rows.length-official.length,contacts:select(r=>r.hits>0)};
}
export function replays(rows,d,options) {
  const tally=checkSet(rows,keys(variants(d),both,lines),shotKey,row=>{
    if(!row.ok||row.errors?.length)return row.errors?.join(",")||"replay";
    if(row.mode!=="trial"||row.difficulty!=="sport"||row.weather!=="clear"||row.seed!==options.seed)
      return "configuration";
    if(row.events!==d.events.length||row.ghosts!==1||!(row.seeks>0&&row.reads>0&&row.ticks>0&&
      row.bytes>0&&row.journeyBytes>0))return "missing replay";
  });
  return {...tally,reads:rows.reduce((n,r)=>n+(r.reads??0),0),seeks:rows.reduce((n,r)=>n+(r.seeks??0),0),
    files:rows.reduce((n,r)=>n+(r.ghosts??0),0)};
}
function roundIssue(r) {
  if(!r.ok)return r.error||"session";
  if(!(r.clock>0&&r.metres>0&&r.frames>0&&r.poseCounts?.length===3&&
    r.poseCounts.every(n=>n===r.frames)))return "camera or timing";
  if(r.mode==="knockout"&&!(r.duels>0))return "elimination without duel";
  if(r.mode==="trial"&&!(r.ghostBytes>0))return "trial without ghost";
  if(r.mode==="career"&&r.laps!==3)return "career";
  if(r.mode!=="knockout"&&(!r.crossings?.length||r.crossings.at(-1)[2]!==8||
     !r.contacts.some(e=>e[1]==="finish")))return "missing crossing";
}
export function rounds(rows,d,{weather,vehicles,pilots,seasonal,survey,seed}) {
  const pilot=pilots.includes(d.id);
  const all=["trial","single","knockout","career"];
  const needed=pilot?keys(vehicles,weather,all):[];
  if(!pilot&&survey)needed.push(...vehicles.map(String));
  if(!pilot&&!survey)for(const id of vehicles)for(const [i,w] of weather.entries()) {
    if(seasonal[(id*weather.length+i)%seasonal.length]===d.id)
      needed.push([id,w,all[(id+i)%all.length]].join("/"));
  }
  const key=!pilot&&survey?pick(["vehicle"]):pick(["vehicle","weather","mode"]);
  const tally=checkSet(rows,needed,key,r=>{
    if(r.seed!==seed||!weather.includes(r.weather)||!vehicles.includes(r.vehicle)||!all.includes(r.mode)||
       !both.includes(r.direction)||r.variant!=="circuit")return "session setup";
    return roundIssue(r);
  });
  return {...tally,duels:rows.reduce((n,r)=>n+(r.duels??0),0),
    poses:rows.reduce((n,r)=>n+(r.frames??0)*3,0),manualResets:rows.filter(r=>r.resets>0).length};
}
export function variantsRun(rows,d,{levels}) {
  const needed=[];
  if(d.sprint)needed.push(...keys(["sprint"],levels,both,modes));
  if(d.alternating)needed.push(...keys(["circuit"],levels,both,["single"]));
  return checkSet(rows,needed,pick(["variant","difficulty","direction","mode"]),r=>{
    const issue=roundIssue(r);
    if(issue)return issue;
    if(r.variant==="circuit"&&(r.laps!==3||r.branches?.length!==3||r.branches[1][1]!=="M"||
      !r.changes?.some(e=>e.lap===2&&!e.entryOpen)||!r.changes.some(e=>e.lap===3&&e.entryOpen)||
      r.changes.some((e,i,list)=>e.lap===2&&e.entryOpen||i>0&&e.lap<list[i-1].lap)))
      return "alternation";
  });
}
export function images(rows,tag,d,kind) {
  const brief=kind==="start";
  const needed=brief?keys(["circuit"],both,["auto"]):keys(variants(d),both,lines);
  const base=join(folder(tag),"frames");
  const tally=checkSet(rows,needed,shotKey,r=>{
    if(!r.visible||!r.frames?.length)return "visibility";
    if(r.canvas!==(kind==="canvas"))return "backend";
    const required=["intro","grid","lead","three"];
    if(!brief)required.push("warning","enter","outlet","rejoin","finish",...(r.path==="B"?["B25","B55"]:["H01"]),
      ...d.events.map((_,i)=>"eventFX"+(i+1)));
    const cuts=new Map(r.frames.map(f=>[f.label,f]));
    const missing=required.filter(key=>!cuts.has(key));
    if(missing.length)return "missing "+missing.join(",");
    if(!r.frames.every(f=>local(base,f.file)&&f.eye.every(finite)&&f.aim.every(finite)&&f.w>0&&f.h>0))
      return "file or camera";
    const target=d.id+(r.direction==="forward"?"/H01":"/C02");
    if(!["grid","lead","three"].some(name=>cuts.get(name)?.target===target&&cuts.get(name).core>=6))
      return "occluded in chase view";
    if(r.path==="B"&&(cuts.get("B25").edge!=="B"||cuts.get("B55").edge!=="B"))return "branch";
  });
  return {...tally,count:rows.reduce((n,r)=>n+r.frames.length,0),
    shots:rows.map(r=>({line:shotKey(r),first:r.frames[0].file,last:r.frames.at(-1).file,
      silhouette:Math.max(...r.frames.filter(f=>f.label!=="eventFX1"&&f.label!=="eventFX2").map(f=>f.core??0)),
      pulses:r.frames.filter(f=>f.label.startsWith("event")).map(f=>[f.label,f.tick,f.core])}))};
}
