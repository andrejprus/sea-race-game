#!/usr/bin/env node
// Compare boats crossing exactly the same two control groups. Route distance
// is physical. A smaller official progress delta would be a judging error.
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {parseArgs} from "node:util";
import assert from "node:assert/strict";

const root=fileURLToPath(new URL("../../tests/voyage/runs/",import.meta.url));
const rounded=x=>Math.round(x*1e4)/1e4;
const median=values=>{
  const a=[...values].sort((a,b)=>a-b),mid=a.length>>1;
  return a.length?rounded((a[mid]+a[(a.length-1)>>1])/2):null;
};
const keyFields=["trackId","variant","difficulty","direction","mode","vehicle","weather","seed","profile","laps","equipped"];
function reach(r) {
  const split=r.gates.filter(([lap,id])=>lap===1&&id===2);
  const merge=r.gates.filter(([lap,id])=>lap===1&&id===6);
  assert(split.length===1&&merge.length===1&&merge[0][2]>split[0][2],r.trackId+" missing equivalent gates");
  const e=r.observations.find(s=>s.lap===1);
  assert(e&&e.edge===r.path&&e.tick>=split[0][2]&&e.tick<=merge[0][2],r.trackId+" wrong observation");
  return {inTick:split[0][2],outTick:merge[0][2],time:rounded((merge[0][2]-split[0][2])/120),
    tick:e.tick,metres:e.s,xyz:e.xyz,speed:e.speed,room:e.room,clearance:r.clearance,
    elapsed:r.seconds,travelled:r.metres,resets:r.resets,falls:r.falls,hits:r.hits};
}
export function compare(tag,{partial=false,save=false}={}) {
  assert(/^[a-zA-Z0-9._-]+$/.test(tag)&&!tag.includes(".."),"invalid tag");
  const folder=resolve(root,tag);
  const status=JSON.parse(readFileSync(folder+"/progress.json","utf8"));
  const text=readFileSync(folder+"/drives.jsonl","utf8");
  const rows=text.slice(0,text.lastIndexOf("\n")).trim().split("\n").filter(Boolean).map(s=>JSON.parse(s));
  if(!partial)assert(status.expected===rows.length&&status.done===rows.length,"unfinished ledger");
  const pairs=new Map(),failed=[],missing=[],out=[],byId={},instability=[];
  for(const row of rows){
    if(!["M","B"].includes(row.path)||row.laps!==1)continue;
    assert.equal(row.revision,status.revision,"mixed race revisions");
    const id=keyFields.map(k=>row[k]).join("/");
    if(!row.ok){failed.push([id,row.path,row.reason]);continue;}
    const pair=pairs.get(id)??{};
    if(pair[row.path]) {
      const earlier=pair[row.path];
      if(row.ticks!==earlier.ticks||row.seconds!==earlier.seconds||JSON.stringify(row.gates)!==JSON.stringify(earlier.gates))
        instability.push([id,row.path,earlier.block,row.block,earlier.ticks,row.ticks]);
      continue;
    }
    pair[row.path]=row;
    pairs.set(id,pair);
  }
  for(const [id,pair] of pairs) {
    if(!pair.M||!pair.B){missing.push([id,pair.B?"M":"B"]);continue;}
    const m=reach(pair.M), b=reach(pair.B);
    const row={...Object.fromEntries(keyFields.map(k=>[k,pair.M[k]])),M:m,B:b,
      deltaReach:rounded(m.time-b.time),deltaRace:rounded(m.elapsed-b.elapsed),
      physicalSaving:rounded(m.travelled-b.travelled),extraMargin:rounded(m.room-b.room)};
    out.push(row);
    (byId[row.trackId]??=[]).push(row);
  }
  function stats(list) {
    return {runs:list.length,fasterB:list.filter(r=>r.deltaReach>0).length,
      medianReachSaving:median(list.map(r=>r.deltaReach)),fasterToFinish:list.filter(r=>r.deltaRace>0).length,
      medianLapSaving:median(list.map(r=>r.deltaRace)),medianDistance:median(list.map(r=>r.physicalSaving)),
      medianSafetyMarginM:median(list.map(r=>r.M.room)),medianSafetyMarginB:median(list.map(r=>r.B.room))};
  }
  const scores=list=>({trial:stats(list.filter(r=>r.mode==="trial")),grid:stats(list.filter(r=>r.mode==="single"))});
  const overview=Object.fromEntries(Object.entries(byId).map(([id,list])=>[id,scores(list)]));
  const report={tag,revision:status.revision,rows:rows.length,expected:status.expected,paired:out.length,failed,missing,
    instability,complete:status.expected===rows.length&&status.done===rows.length&&!failed.length&&!missing.length&&!instability.length,
    ...scores(out),byId:overview,comparisons:out};
  if(save)writeFileSync(folder+"/timing.json",JSON.stringify(report)+"\n");
  return report;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {values}=parseArgs({options:{tag:{type:"string"},partial:{type:"boolean"}}});
  const report=compare(values.tag,{partial:values.partial,save:true});
  const {tag,revision,expected,rows,paired,trial,grid,failed,missing,instability,byId}=report;
  const slower=Object.entries(byId).filter(([,v])=>v.trial.runs&&v.trial.medianReachSaving<=0).map(([k])=>k);
  console.log({tag,revision,expected,rows,paired,trial,grid,slower,failed:failed.length,
    missing:missing.length,divergentRepeats:instability.length});
  if(!report.complete&&!values.partial)process.exitCode=1;
}
