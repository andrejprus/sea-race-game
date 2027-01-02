#!/usr/bin/env node
import {parseArgs} from "node:util";
import {createHash} from "node:crypto";
import {readFileSync,mkdirSync,existsSync} from "node:fs";
import {append,publish,lines} from "./journal.mjs";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {dispatch} from "./dispatch.mjs";
import {play} from "./browser.mjs";
import {raceRound} from "./rounds.mjs";
import {root,R,sources,pilots,series} from "./runtime.mjs";
process.chdir(root);
const {values:arg}=parseArgs({options:{
  ...Object.fromEntries(["tag","scope","jobs","retry","seed","trackId","limit"].map(k=>[k,{type:"string"}])),
  resume:{type:"boolean"},plan:{type:"boolean"},help:{type:"boolean"}
}});
if(arg.help) {
  console.log(`node tools/venues/coverage.mjs --scope smoke | series | survey | pilots | full | variants
  --tag NAME  --jobs 2  --seed 7301  --trackId delta,ice  --limit 8
  --resume requires identical sources and tests, --retry OLD replays failures on the current revision.
  --plan enumerates sessions without launching a browser.
  Every race uses a synthetic offline profile. Each camera samples the same race.
  smoke runs the four modes on each pilot. series pairs every craft with every forecast across the other tracks.
  survey extends series to each vehicle on each of the 95 tracks, checking all pairs.
  pilots repeats the vehicle and weather pairing on every pilot. full crosses every pair with every race mode on each pilot.
  variants checks separate sprints and multi-lap entrance cycles at all five difficulties.`);
  process.exit(0);
}
const scope=arg.scope??"smoke",tag=arg.tag??scope,seed=Number(arg.seed??7301);
const safe=s=>{assert(/^[a-zA-Z0-9_-]+$/.test(s));return s;};
const folder=tag=>"tests/voyage/runs/"+safe(tag);
const jobs=Number(arg.jobs??2),limit=Number(arg.limit??1e6);
assert(Number.isSafeInteger(seed)&&seed>0&&seed<=2147483647);
assert(Number.isInteger(jobs)&&jobs>=1&&jobs<=8);
assert(Number.isInteger(limit)&&limit>0);
const levels=Object.keys(R.difficulty.names),weather=Object.keys(R.weather.presets);
const modes=["trial","single","knockout","career"],fleet=R.fleet.vehicles.length;
const tiers=R.pacing.presets;
const seasonal=series.filter(t=>!pilots.includes(t.id)).map(t=>t.id);
const schedules=[];
function entry(trackId,v,w,m,pass,route="circuit",level,direction,laps=1) {
  const branch=route==="sprint"?"sprint":"circuit";
  const code=[trackId,v,w,m,pass,route,level,direction,laps].join("/");
  schedules.push({code,trackId,vehicle:v,weather:weather[w],mode:modes[m],variant:branch,seed,
    direction:direction??(["forward","reverse"][(v+Math.floor(w/2)+pass)%2]),
    difficulty:level??levels[(v+pass+w*3)%levels.length],
    profile:tiers[(3*w+v+pass)%tiers.length],period:R.Knockout.intervals[(v+w+pass)%3],
    path:route==="cycles"?"B":m===2||m===3?"auto":(Math.floor(v/2)+w+pass)%2?"M":"B",
    laps:m===3?3:laps,reduced:!!((v+pass+Math.floor(w/3))%2)});
}
if(scope==="smoke") {
  for(const [j,id] of pilots.entries())for(let m=0;m<4;m++)
    entry(id, (j*9+m*13)%fleet,(3*m+j)%weather.length,m,j);
}else if(scope==="variants"){
  for(const track of series) {
    const d=R.venues.get(track.id);
    for(const direction of ["forward","reverse"])for(const [i,l] of levels.entries()) {
      if(d.sprint)for(let m=0;m<2;m++)entry(track.id,(i*7+m+track.index)%fleet,0,m,i,"sprint",l,direction);
      if(d.alternating)entry(track.id,(i*7+track.index)%fleet,0,1,i,"cycles",l,direction,3);
    }
  }
}else if(["pilots","series","survey","full"].includes(scope)){
  const all=scope==="full"?modes.length:1;
  for(let turn=0;turn<all;turn++)for(let v=0;v<fleet;v++)for(let w=0;w<weather.length;w++){
    const ids=scope==="series"||scope==="survey"?[seasonal[(v*weather.length+w)%seasonal.length]]:pilots;
    for(const [j,id]of ids.entries())entry(id,v,w,(v+w+j+turn)%modes.length,j+turn);
  }
  if(scope==="survey"){
    // Keep every original series test (including its difficulty, forecast,
    // start direction and driver). Add one run for every untried hull/map.
    const tested=new Set(schedules.map(s=>s.trackId+"/"+s.vehicle));
    for(let v=0;v<fleet;v++)for(const [i,id] of seasonal.entries()) {
      if(tested.has(id+"/"+v))continue;
      const w=(3*v+i*5+Math.floor(i/4))%weather.length;
      const m=(i+3*v+Math.floor(i/6)+Math.floor(v/weather.length))%modes.length;
      const pass=i+Math.floor(v/6);
      entry(id,v,w,m,pass,"circuit",levels[(v+i)%levels.length]);
    }
    const pairs={trackId:seasonal,vehicle:R.fleet.vehicles,weather,mode:modes,difficulty:levels,
      profile:tiers,direction:[false,true],reduced:[false,true]};
    const columns=Object.keys(pairs);
    const sizes={};
    for(const [i,x] of columns.entries())for(const y of columns.slice(i+1)){
      const n=pairs[x].length*pairs[y].length;
      const code=x+"-"+y;
      sizes[code]=new Set(schedules.map(s=>s[x]+"/"+s[y])).size;
      assert.equal(sizes[code],n,"Uncovered pair "+code);
    }
    assert.equal(schedules.length,seasonal.length*fleet);
    if(arg.plan)console.log(sizes);
  }
}else throw Error("Unknown scope "+scope);
const inGroup=arg.trackId?.split(",")??series.map(t=>t.id);
assert(inGroup.every(id=>series.some(t=>t.id===id)));
const directory=folder(tag);
const read=tag=>lines(folder(tag)+"/rounds.jsonl").rows;
let queue=schedules.filter(j=>inGroup.includes(j.trackId));
if(arg.retry){
  assert(arg.retry!==tag);
  const retry=read(arg.retry).filter(r=>!r.ok).map(r=>r.code);
  queue=queue.filter(job=>retry.includes(job.code));
}
queue=queue.slice(0,limit);
assert(queue.length>0&&queue.length===new Set(queue.map(j=>j.code)).size);
const hash=createHash("sha256");
for(const file of [...sources,"tools/venues/rounds.mjs","tools/venues/coverage.mjs","tools/venues/dispatch.mjs"])
  hash.update(file).update(readFileSync(file));
const stamp=hash.digest("hex").slice(0,24);
const status={scope,started:new Date().toISOString(),head:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  stamp,expected:queue.length,done:0,failed:0,duels:0,cameras:0,ghosts:0};
console.log(JSON.stringify(status));
if(arg.plan)process.exit(0);
mkdirSync(directory,{recursive:true});
const ledger=directory+"/rounds.jsonl",progress=directory+"/rounds.json";
const done=new Set();
const save=()=>{
  publish(progress,JSON.stringify(status,null,2));
};
function record(row,adding) {
  assert(!done.has(row.code)&&stamp===row.stamp,"Mixed revisions or duplicate case "+row.code);
  if(adding)append(ledger,JSON.stringify(row)+"\n");
  status.done++;done.add(row.code);
  status.duels+=row.duels??0;
  status.cameras+=(row.frames??0)*3;
  if(row.ghostBytes)status.ghosts++;
  if(!row.ok){status.failed++;console.error("FAIL",row.code,row.error,row.tick,row.progress);}
  else if(status.done%25===0||queue.length<=24)console.log(new Date().toISOString(),status.done,row.code,row.clock.toFixed(2),row.ms);
  if(adding&&(status.done%25===0||!row.ok))save();
}
if(existsSync(ledger)){
  assert(arg.resume,"Use a new --tag or resume an identical run");
  const {rows,trailing}=lines(ledger),planned=new Map(queue.map(q=>[q.code,q]));
  for(const row of rows){
    const job=planned.get(row.code);
    assert(job&&Object.keys(job).every(k=>job[k]===row[k]),"Different set of scenarios or seed");
    record(row,false);
  }
  if(trailing)publish(ledger,rows.map(row=>JSON.stringify(row)+"\n").join(""));
}
save();
const browser=await play();
try {
  status.backend="Chromium "+browser.version();save();
  const runners=await Promise.all(Array.from({length:Math.min(jobs,queue.length)},async ()=>{
    const page=await browser.newPage({offline:true,serviceWorkers:"block"}),issues=[];
    page.on("pageerror",err=>issues.push(err.message));
    page.on("requestfailed",r=>issues.push(r.url()));
    await page.goto(new URL("probe.html",import.meta.url).href,{timeout:120000});
    const loaded=await page.evaluate(()=>[...document.scripts].filter(s=>s.defer).map(s=>s.getAttribute("src").slice(6)));
    assert.deepEqual(loaded,sources,"Run node tools/venues/studio.mjs --sync");
    await page.addScriptTag({content:"globalThis.testSession="+raceRound.toString()});
    return async task=>{
      assert.deepEqual(issues,[]);
      const row=await page.evaluate(job=>{
        try {return testSession(job);}
        catch(error){return {...job,ok:false,error:error.message,trace:error.stack};}
      },task);
      assert.deepEqual(issues,[]);
      return row;
    };
  }));
  await dispatch(runners)(queue.filter(j=>!done.has(j.code)),(run,job)=>run(job),row=>record({...row,stamp},true));
  assert.equal(status.done,status.expected);
  status.finished=new Date().toISOString();save();
  console.log(JSON.stringify(status));if(status.failed)process.exitCode=1;
} finally {await browser.close();}
