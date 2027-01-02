#!/usr/bin/env node
// Re-open the raw session ledgers behind a report. A series of valid single
// races is not a covering array unless every required pair actually occurred.
import assert from "node:assert/strict";
import {writeFileSync,renameSync} from "node:fs";
import {parseArgs} from "node:util";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {R,pilots,series,dt} from "./runtime.mjs";
import {folder,read,ledger,verifiedRace,races,replays,rounds,variantsRun} from "./evidence.mjs";
import {compare} from "./timing.mjs";

const directions=["forward","reverse"],paths=["M","B"],modes=["trial","single","knockout","career"];
const levels=Object.keys(R.difficulty.names),weather=Object.keys(R.weather.presets);
const vehicles=R.fleet.vehicles.map((_,i)=>i);
const ids=series.map(t=>t.id),seasonal=ids.filter(id=>!pilots.includes(id));
const pairs={trackId:seasonal,vehicle:vehicles,weather,mode:modes,difficulty:levels,
  profile:R.pacing.presets,direction:directions,reduced:[false,true]};
const columns=Object.keys(pairs);
const total={pilots:pilots.length*vehicles.length*weather.length*modes.length,
  series:seasonal.length*vehicles.length,variants:150,drives:5000,replays:420};
export function measuredPairs(records) {
  const result={};
  for(const [i,x] of columns.entries())for(const y of columns.slice(i+1)){
    const missing=new Set(pairs[x].flatMap(a=>pairs[y].map(b=>a+"/"+b)));
    const expected=missing.size;
    for(const r of records)if(r.ok)missing.delete(r[x]+"/"+r[y]);
    result[x+"-"+y]={expected,seen:expected-missing.size,missing:[...missing]};
  }
  return result;
}
const finite=Number.isFinite;
const equals=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function timing(ticks,seconds) {
  // Crossing time is interpolated in the last step. The drive log rounds
  // to six decimal places, but cutoffs can also land exactly on a tick.
  const drift=ticks-seconds/dt;
  return Number.isInteger(ticks)&&ticks>0&&finite(seconds)&&drift>=-.0001&&drift<=1.0001;
}
export function checkSession(r) {
  assert(r.ok,r.error);
  for(const k of columns.slice(1))assert(pairs[k].includes(r[k]),"Invalid "+k);
  assert(timing(r.tick,r.clock),"Clock outside final tick");
  const count=r.mode==="trial"?1:6;
  assert.equal(r.vehicles.length,count,"Incomplete field");
  assert(r.vehicles[0]===r.vehicle&&r.vehicles.every(v=>vehicles.includes(v)),"Vehicle identity");
  assert(equals([...r.order].sort(),Array.from({length:count},(_,i)=>i)),"Finishing order");
  assert.equal(r.place,r.order.indexOf(0)+1,"Player position");
  assert(r.metres>0&&r.frames>0&&r.xyz.every(finite)&&r.smallest&&finite(r.smallest.lane),"Missing telemetry");
  assert(r.poseCounts.length===3&&r.poseCounts.every(x=>x===r.frames),"Camera coverage");
  if(r.mode==="knockout") {
    assert(r.duels>0&&r.duels<=count-1&&R.Knockout.intervals.includes(r.period),"Elimination replay");
    return;
  }
  if(r.mode==="trial")assert(r.ghostBytes>0,"No saved ghost");
  assert(r.contacts.filter(a=>a[1]==="finish").length===1,"Must have one finish");
  assert(r.rank.length===r.laps,"Lap status");
  assert.equal(r.crossings.at(-1)?.[0],r.tick,"Finish crossing time");
  let previous=0;
  for(let lap=1;lap<=r.laps;lap++){
    let group=lap===1?-1:0;
    for(const [tick,,n,line] of r.crossings.filter(g=>g[1]===lap)){
      // Rolling back can legitimately repeat a group. Skipping one cannot.
      assert(tick>previous&&tick<=r.tick&&n<=group+1&&n>=0&&n<=8&&paths.includes(line),"Group order");
      previous=tick;group=n;
    }
    assert.equal(group,8,"Missing final group");
    assert(r.branches.some(([l,e,t])=>l===lap&&paths.includes(e)&&t<=previous),"No line recorded");
  }
  for(const [i,c] of r.changes.entries()){
    if(i)assert(c.tick>r.changes[i-1].tick,"Duplicate signal");
    assert(!c.entryOpen||c.open,"Entry into a closed passage");
    if(R.venues.get(r.trackId).alternating){
      assert(!c.entryOpen||c.lap%2===1,"Closed lap issued green");
      if(i)assert(c.lap>=r.changes[i-1].lap,"Green before last restricted approach");
    }
  }
}
function checkReplay(r) {
  assert(timing(r.ticks,r.time)&&r.reads>0&&r.seeks>0&&r.ghosts===1,"Replay measurement");
  for(const kind of ["live","stored"]){
    const limit={xyz:.04,progress:kind==="stored"?.006:.004,water:.012,ramps:.004,motion:.006,hoist:1e-8};
    for(const [key,max] of Object.entries(limit)){
      const error=r.errorsMax[kind][key];
      assert(finite(error)&&error>=0&&error<=max,kind+" replay "+key);
    }
  }
}
function identicalLine(r,p) {
  return r.trackId===p.trackId&&r.variant===p.variant&&r.direction===p.direction&&r.mode===p.mode&&
    r.difficulty===p.difficulty&&r.path===p.path&&r.vehicle===p.vehicle&&r.profile===p.profile&&
    r.seed===p.seed&&r.weather===p.weather&&r.equipped===p.equipped;
}
function checkRepeat(r,original,d,o) {
  assert(!verifiedRace(r,d,o),"Incomplete repeated race");
  assert.equal(r.difficulty,"sport");
  const previous=R.venues.regions.indexOf(d.region);
  assert.equal(r.block,R.venues.regions[previous+1]+"-"+d.region,"Unexpected theme pair");
  const twins=original.filter(q=>identicalLine(r,q));
  assert.equal(twins.length,1,"Missing or duplicate reference run");
  const q=twins[0];
  for(const k of ["signature","ticks","seconds","gates","observations","events","changes","metres","clearance","place"])
    assert(equals(q[k],r[k]),"Non-deterministic "+k);
}
function tally(rows,key,values){
  return Object.fromEntries(values.map(v=>[v,rows.filter(r=>r.ok&&r[key]===v).length]));
}
function sum(rows,k){return rows.reduce((a,r)=>a+(r[k]??0),0);}
export function verify(tag="progress",partial=false) {
  const out=folder(tag),summary=read(join(out,"summary.json"));
  assert(summary?.tracks===100&&summary.sourceTags,"Run report.mjs first");
  const options={levels,vehicles,pilots,seasonal,survey:true,weather,equipped:true,seed:summary.seed};
  const problems=[],logs={},totals={},counters={},revisions={};
  const issue=(scope,id,why)=>problems.push({scope,id,why});
  for(const [key,expected] of Object.entries(total)){
    const source=summary.sourceTags[key];
    const isSession=key!=="drives"&&key!=="replays";
    const file=isSession?"rounds":key;
    const book=read(join(folder(source),(key==="drives"?"progress":file)+".json"));
    assert(book,"No manifest for "+key);
    const entries=logs[key]=ledger(source,file,ids);
    const rows=[...entries.values()].flat(),ok=rows.filter(r=>r.ok);
    const stamp=book.revision??book.stamp;
    revisions[key]={source,head:book.head,stamp,finished:book.finished};
    totals[key]={expected,logged:rows.length,ok:ok.length,...tally(ok,"direction",directions)};
    if(!stamp||rows.some(r=>(r.revision??r.stamp)!==stamp))issue(key,source,"Mixed or missing source versions");
    if(book.expected!==expected||rows.length!==expected||(book.done??book.replays)!==expected||
       (book.failed??book.failures)!==0||!book.finished)issue(key,source,"Manifest incomplete or failed");
    if(isSession){
      if(book.scope!==({pilots:"full",series:"survey",variants:"variants"})[key])issue(key,source,"Wrong suite");
      if(new Set(rows.map(r=>r.code)).size!==rows.length)issue(key,source,"Duplicate job");
      if(book.cameras!==3*sum(rows,"frames")||book.duels!==sum(rows,"duels")||
          book.ghosts!==rows.filter(r=>r.ghostBytes>0).length)issue(key,source,"Manifest telemetry");
      // Fleet tests request a preference from the steering controller. A
      // rival, an outer wave or a closed gate may still divert an entry.
      // Forced M/B acceptance belongs to the separate 'drives' matrix.
      const asked=ok.filter(r=>paths.includes(r.path));
      const diverted=asked.filter(r=>r.branches?.[0]?.[1]!==r.path);
      counters[key]={modes:tally(ok,"mode",modes),poses:sum(ok,"frames")*3,
        duels:sum(ok,"duels"),ghosts:ok.filter(r=>r.ghostBytes>0).length,resets:sum(ok,"resets"),
        preferred:asked.length,diverted:diverted.map(r=>r.code),complete:ok.filter(r=>r.mode!=="knockout").length};
    }
    for(const id of ids){
      const group=entries.get(id),d=R.venues.get(id);
      const original=group.filter(r=>!r.block?.includes("-"));
      const repeats=group.filter(r=>r.block?.includes("-"));
      let test;
      if(key==="drives"){
        test=races(group,d,options);
        const wanted=d.region==="T20"?0:d.sprint?16:8;
        if(repeats.length!==wanted||new Set(repeats.map(r=>[r.variant,r.mode,r.direction,r.path].join("/"))).size!==wanted)
          issue(key,id,"Incomplete previous-theme coverage");
      }else if(key==="replays")test=replays(group,d,options);
      else if(key==="variants")test=variantsRun(group,d,options);
      else if((key==="pilots")===pilots.includes(id))test=rounds(group,d,options);
      else if(group.length)issue(key,id,"Unexpected course");
      if(test&&!test.ok)issue(key,id,{pending:test.missing.length,errors:test.errors});
      for(const row of group)try {
        if(isSession)checkSession(row);
        else if(key==="replays")checkReplay(row);
        else {
          assert(timing(row.ticks,row.seconds),"Drive timing");
          assert(row.backend?.startsWith("Chromium"),"Browser not recorded");
          if(row.block.includes("-"))checkRepeat(row,original,d,options);
        }
      }catch(error){issue(key,row.code??[id,row.block,row.variant,row.direction,row.difficulty,row.path,row.mode].join("/"),error.message);}
    }
  }
  const pairsMeasured=measuredPairs([...logs.series.values()].flat());
  for(const [col,done] of Object.entries(pairsMeasured))if(done.missing.length)
    issue("pairs",col,done.missing.length+" missing");
  const timingStats=compare(summary.sourceTags.drives,{partial,save:true});
  if(!timingStats.complete||timingStats.paired!==2100)issue("drives","timing","Unpaired or divergent results");
  const main=[...logs.drives.values()].flat().filter(r=>r.ok&&!r.block.includes("-"));
  const archived=[...logs.replays.values()].flat().filter(r=>r.ok);
  counters.drives={...tally(main,"direction",directions),...tally(main,"path",paths),
    resets:sum(main,"resets"),falls:sum(main,"falls"),contacts:sum(main,"hits"),
    runsOutside:main.filter(r=>r.exits>0).length,observations:sum(main.map(r=>({n:r.observations?.length})),"n"),
    fastest:Math.max(0,...main.map(r=>r.maxSpeed)),trial:timingStats.trial,grid:timingStats.grid};
  counters.replays={seeks:sum(archived,"seeks"),samples:sum(archived,"reads"),events:sum(archived,"events"),
    ghosts:sum(archived,"ghosts")};
  const result={examined:new Date().toISOString(),partial,ok:!partial&&problems.length===0,
    revisions,totals,counters,pairs:pairsMeasured,problems};
  const name=join(out,partial?"matrix-preview.json":"matrix.json");
  writeFileSync(name+".part",JSON.stringify(result,null,2)+"\n");
  renameSync(name+".part",name);
  return result;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {values}=parseArgs({options:{tag:{type:"string"},partial:{type:"boolean"}}});
  const result=verify(values.tag,values.partial);
  console.log(result.totals,"problems",result.problems.length,result.problems.slice(0,5));
  if(!values.partial){assert(result.ok);console.log("matrix verification passed");}
}
