#!/usr/bin/env node
import { parseArgs } from "node:util";
import { dispatch } from "./dispatch.mjs";
import { crew } from "./crew.mjs";
import { mkdirSync,existsSync } from "node:fs";
import {append,publish,lines} from "./journal.mjs";
import { execFileSync } from "node:child_process";
import { root,R,revision,byRegion,pilots ,series} from "./runtime.mjs";
const booleans=["equipped","replay","recovery","dynamic","incidents","browser","emulator","full","data","render","apk","resume","thematic","canvas","reduced","meter","help"];
const values=["real-seconds","warmup-seconds","device","apkFile","trackId","theme","direction","difficulty","weather","seed","mode","profile","variant","path","vehicle","laps","jobs","tag","retry","shots","width","height","scale","jpeg","tile"];
const {values:arg}=parseArgs({options:Object.fromEntries([
  ...booleans.map(k=>[k,{type:"boolean"}]),...values.map(k=>[k,{type:"string"}])])});
if(arg.incidents&&!arg.retry)throw Error("--incidents requires --retry TAG");
if(arg.help) {
  console.log(`node tools/venues/verify.mjs [--data | --full | --replay | --render | --apk]
  --trackId delta,ice | pilots | all  --theme T01,T02  --direction forward | reverse | both
  --variant circuit | sprint | all   --difficulty novice,rookie,sport,pro,legend
  --weather clear | all   --seed 7301   --profile medium  --path M,B | auto
  --mode single,trial,career,knockout  --vehicle 0  --laps 1  --jobs 3  --tag matrix
  --shots start | stations | drive    --width 800   --height 450   --canvas   --reduced
  --scale 0.5 | 1    --jpeg 50..100   --resume (same render sources and device)
  --tile 224 stores a single contact sheet for each run, with a timed crop per frame
  --apk [--emulator | --device SERIAL] [--apkFile tests/...-debug.apk]
  --apk --real-seconds 1..63 records real-time race frames before accelerated driving.
  --warmup-seconds 1..63 saves an additional real-time run before this measurement.
  --apk --meter also checks the wave diagnostics after real-time measurements.
  --replay checks in-race and stored trials, with optional --recovery and --dynamic.
  --browser runs --full on isolated Chromium pages with the same solver and controller.
  --equipped tests standard player gear and charge stations in --full and --render.
  --thematic adds a test of the previous theme after each group of five.
  --resume reuses valid results only when the simulation source digest matches.
  --retry TAG drives exactly the failing cases in tests/voyage/runs/TAG.
  --retry TAG --incidents also includes every fall, lane exit and recovery.
  Result codes 0 success, 1 verification or configuration error.`);
  process.exit(0);
}
process.chdir(root);
if(["full","data","render","apk","replay"].filter(k=>arg[k]).length>1)throw Error("Select one test suite");
const tagOf=s=>{if(!/^[A-Za-z0-9_-]+$/.test(s)) throw Error("Bad report name");return s;};
const tag=tagOf(arg.tag??(arg.replay?"replay":arg.full?"matrix":arg.data?"data":"preview"));
const out="tests/voyage/runs/"+tag;
const choice=(key,allowed,defaultValue)=>{
  if(arg[key]==="all"||arg[key]==="both"&&key==="direction") return allowed;
  const arr=arg[key]?.split(",")??defaultValue;
  if(arr.some(x=>!allowed.includes(x))) throw Error("Bad --"+key+" "+arr.join(","));
  return [...new Set(arr)];
};
const numeric=(s,lo,hi)=>{
  const n=Number(s);
  if(!Number.isSafeInteger(n)||n<lo||n>hi) throw Error("Out of range "+s);
  return n;
};
const themes=choice("theme",R.venues.regions,R.venues.regions);
if((arg.meter||arg["real-seconds"]!=null)&&!arg.apk)throw Error("--meter and --real-seconds require --apk");
const realSeconds=arg["real-seconds"]==null?0:numeric(arg["real-seconds"],1,63);
const warmupSeconds=arg["warmup-seconds"]==null?0:numeric(arg["warmup-seconds"],1,63);
if(warmupSeconds&&!realSeconds)throw Error("--warmup-seconds requires --real-seconds");
const ids=arg.trackId==="pilots"?pilots:choice("trackId",series.map(o=>o.id),series.map(o=>o.id));
const all=ids.filter(id=>themes.includes(R.venues.get(id).region));
const levels=choice("difficulty",Object.keys(R.difficulty.names),arg.full||arg.data?Object.keys(R.difficulty.names):["sport"]);
const directions=choice("direction",["forward","reverse"],arg.render?["forward"]:["forward","reverse"]);
const skies=choice("weather",Object.keys(R.weather.presets),arg.data?Object.keys(R.weather.presets):["clear"]);
const modes=choice("mode",["trial","single","knockout","career"],arg.full?["trial","single"]:["trial"]);
const variants=choice("variant",["circuit","sprint"],arg.full||arg.data?["circuit","sprint"]:["circuit"]);
const profiles=choice("profile",R.pacing.presets,["medium"]);
const paths=choice("path",["B","M","auto"],["M","B"]);
const seed=numeric(arg.seed??7301,1,0x7fffffff),laps=numeric(arg.laps??1,1,9);
const vehicle=numeric(arg.vehicle??0,0,R.fleet.vehicles.length-1);
const jobs=numeric(arg.jobs??3,1,8);
const shots=choice("shots",["start","stations","drive"],["stations"])[0];
const width=numeric(arg.width??800,320,4096),height=numeric(arg.height??450,160,2400);
const scale=arg.scale==null?null:Number(arg.scale);
if(scale!==null&&![.5,1].includes(scale)) throw Error("Render scale must be 0.5 or 1");
const jpeg=numeric(arg.jpeg??84,50,100);
const tile=arg.tile==null?null:numeric(arg.tile,96,1024);
if(arg.equipped&&!arg.full&&!arg.render) throw Error("--equipped requires --full or --render");
const args={width,height,jobs,equipped:!!arg.equipped,dynamic:!!arg.dynamic,recovery:!!arg.recovery,scale,jpeg,tile,resume:!!arg.resume,shots,all,levels,directions,skies,modes,variants,profiles,paths,seed,laps,vehicle,tag,out};
mkdirSync(out,{recursive:true});
if(!all.length) throw Error("Empty selection");
if(arg.render || arg.apk || arg.data || !arg.full) {
  const name=arg.replay?"replay":arg.render?"frames":arg.apk?"android":"inspect";
  const {run}=await import("./"+name+".mjs");
  if (arg.device&&arg.emulator)throw Error("Select an emulator or an attached test device");
  await run({...args,emulator:arg.emulator,device:arg.device,apkFile:arg.apkFile,canvas:!!arg.canvas,reduced:!!arg.reduced,
    realSeconds,warmupSeconds,meter:!!arg.meter});
} else await run();

function readResults(tag) {
  const file="tests/voyage/runs/"+tagOf(tag)+"/drives.jsonl";
  if(!existsSync(file)) throw Error("No earlier drives "+file);
  return lines(file).rows;
}
function identity(j) {
  const {block,trackId,variant,difficulty,direction,weather,seed,mode,vehicle,laps,path,profile}=j;
  return {block,trackId,variant,difficulty,direction,weather,seed,mode,vehicle,laps,path,profile,equipped:!!j.equipped};
}
function schedule() {
  if(arg.retry) {
    if(arg.retry===tag)throw Error("Keep the original results under their own tag");
    const cases=new Map();
    for(const row of readResults(arg.retry)) {
      if(!all.includes(row.trackId)||!levels.includes(row.difficulty)||!directions.includes(row.direction)||
        !variants.includes(row.variant)||(arg.path&&!paths.includes(row.path))||(arg.mode&&!modes.includes(row.mode)))continue;
      if(row.ok&&!(arg.incidents&&(row.falls||row.exits||row.resets)))continue;
      const task={...identity(row),block:"retry",equipped:!!(arg.equipped||row.equipped)};
      cases.set(JSON.stringify(task),task);
    }
    return [{name:"retry",jobs:[...cases.values()]}];
  }
  const queue=[],done=new Set();
  function group(block,list,again=false) {
    const groupJobs=[];
    for(const trackId of list) {
      if(!all.includes(trackId)||(!again&&done.has(trackId)))continue;
      done.add(trackId);
      for(const variant of variants) for(const difficulty of again?[levels.includes("sport")?"sport":levels[0]]:levels)
        for(const direction of directions) for(const weather of skies) for(const mode of modes)
          for(const profile of profiles) for(const path of paths) {
            if(variant==="sprint"&&(!R.venues.get(trackId).sprint||!["trial","single"].includes(mode))) continue;
            groupJobs.push({block,trackId,variant,difficulty,direction,weather,seed,mode,vehicle,
              laps:variant==="sprint"?1:laps,path,profile,equipped:args.equipped});
          }
    }
    if(groupJobs.length)queue.push({name:block,jobs:groupJobs});
  }
  group("pilots",pilots);
  let previous=null;
  for(const name of themes){
    group(name,byRegion(name));
    if(previous&&arg.thematic)group(name+"-"+previous,byRegion(previous),true);
    previous=name;
  }
  return queue;
}
async function run() {
  const start=new Date().toISOString();
  const ledger=out+"/drives.jsonl",progress=out+"/progress.json";
  const good=new Map();
  const engine=arg.browser?"Chromium":"Node";
  if(arg.resume&&existsSync(ledger)) {
    for(const r of readResults(tag)){
      const key=JSON.stringify(identity(r));
      if(r.revision!==revision||!(r.backend??"Node").startsWith(engine)||good.has(key))
        throw Error("Different source, backend or duplicate drive. Use a fresh --tag");
      good.set(key,r);
    }
  }
  const queue=schedule(),expected=queue.reduce((n,g)=>n+g.jobs.length,0);
  if(!expected)throw Error("No matching supported drives");
  const status={start,head:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),
    revision,expected,done:0,failed:0,byId:{},completed:[]};
  const save=()=>{
    publish(progress,JSON.stringify(status,null,2));
  };
  if(existsSync(ledger)&&!arg.resume)throw Error("Use a new --tag or --resume for "+tag);
  if(good.size){
    const planned=new Set(queue.flatMap(g=>g.jobs.map(j=>JSON.stringify(identity(j)))));
    for(const [key,row] of good){
      if(!planned.has(key))throw Error("Drive set changed. Use a fresh --tag");
      if(!row.ok)good.delete(key);
    }
  }
  // Retain every verified row if an interrupted run is resumed twice.
  publish(ledger,[...good.values()].map(row=>JSON.stringify(row)+"\n").join(""));
  save();
  const {backend,runners,close}=await crew(Math.min(expected,jobs),arg.browser);
  status.backend=backend;
  function record(r,cached) {
    if(!cached)append(ledger,JSON.stringify({...r,revision,backend})+"\n");
    const id=r.trackId;
    const tally=status.byId[id]??={passed:0,failed:0};
    ++status.done;
    if(r.ok)++tally.passed;
    else {
      ++status.failed;++tally.failed;
      console.error("FAIL",id,r.variant,r.difficulty,r.direction,r.mode,r.path,r.reason,r.stop);
    }
    if(!(status.done%25))save();
  }
  console.log(start,revision,expected,"runs",runners.length,backend,"workers",out);
  try{
    const runBlock=dispatch(runners);
    for(const block of queue) {
      status.active=block.name;
      await runBlock(block.jobs,async(run,job)=>{
        const cached=good.get(JSON.stringify(identity(job)));
        return {result:cached??await run(job),cached:!!cached};
      },row=>record(row.result,row.cached));
      status.completed.push(block.name);
      save();
      console.log(new Date().toISOString(),block.name,status.done,status.failed);
    }
    status.active=null;status.finished=new Date().toISOString();save();
    if(status.failed)process.exitCode=1;
  }finally{await close();}
}
