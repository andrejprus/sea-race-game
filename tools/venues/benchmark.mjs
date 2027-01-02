#!/usr/bin/env node
import { parseArgs } from "node:util";
import { mkdirSync,writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { cpus,platform,release,totalmem,loadavg } from "node:os";
import { play } from "./browser.mjs";
import { R,pilots,root } from "./runtime.mjs";
import assert from "node:assert/strict";
process.chdir(root);
const {values:arg}=parseArgs({options:{
  ...Object.fromEntries(["tag","seconds","frames","changes","profile","difficulty","weather","seed","width","height","trackId","mode","path"]
    .map(k=>[k,{type:"string"}])),
  heat:{type:"boolean"},plain:{type:"boolean"},reverse:{type:"boolean"},help:{type:"boolean"},
}});
if(arg.help) {
  console.log(`node tools/venues/benchmark.mjs --tag bench --changes 20 --profile lite --frames 120
 --heat     at least 900 s of active riding over a minimum of 20 transitions
 --plain    disable GL instrumentation
 --seconds  minimum riding time per course in seconds, excluding loading and countdown
 --trackId delta,ice   --weather clear  --difficulty sport  --width 800 --height 450
 --mode single | trial   --path M | B | auto --reverse --seed 7301`);
  process.exit();
}
function bounded(key,def,min,max) {
  const v=Number(arg[key]??def);
  assert(Number.isInteger(v)&&v>=min&&v<=max,key);
  return v;
}
const tag=arg.tag??"benchmark";
assert(/^[a-zA-Z0-9_-]+$/.test(tag));
const out="tests/voyage/runs/"+tag;
mkdirSync(out,{recursive:true});
const ids=arg.trackId?arg.trackId.split(","):pilots;
for(const id of ids)assert.ok(R.venues.get(id),id);
const changes=bounded("changes",20,arg.heat?20:1,160);
const heatSeconds=arg.heat?Math.ceil(900/changes):0;
const settings={changes,frames:bounded("frames",120,4,30000),
  seconds:Math.max(heatSeconds,bounded("seconds",0,0,180)),width:bounded("width",800,320,4096),
  height:bounded("height",450,240,2400),profile:arg.profile||"lite",mode:arg.mode??"single",
  difficulty:arg.difficulty??"sport",reverse:!!arg.reverse,weather:arg.weather??"clear",
  path:arg.path??"auto",seed:bounded("seed",7301,1,2147483647),instrumentation:!arg.plain};
assert(R.pacing.presets.includes(settings.profile));
assert(["single","trial"].includes(settings.mode)&&["auto","M","B"].includes(settings.path));
assert(Object.hasOwn(R.difficulty.names,settings.difficulty)&&Object.hasOwn(R.weather.presets,settings.weather));
const command=(tool,args)=>{
  try{return execFileSync(tool,args,{encoding:"utf8",stdio:["ignore","pipe","ignore"],timeout:5000}).trim();}
  catch{return null;}
};
function status() {
  return {utc:new Date().toISOString(),load:loadavg(),thermal:platform()==="darwin"?command("pmset",["-g","therm"]):null};
}
const report={settings,host:{cpu:cpus()[0].model,logical:cpus().length,ram:totalmem(),platform:platform(),release:release()},
 start:status(),runs:[],issues:[],completed:false};
function flush(){writeFileSync(out+"/performance.json",JSON.stringify(report,null,2));}
function begin(settings) {
  const R=SeaRace,a=window.meterApp;
  const gl=a.renderer.backend.gl;
  if(!gl)throw Error("WebGL2 required for GL counters");
  const ext=gl.getExtension("WEBGL_debug_renderer_info");
  a.profile.set("quality",settings.profile);
  a.profile.set("difficulty",settings.difficulty);
  a.profile.set("music",false);
  const read=a.input.read.bind(a.input);
  a.input.read=function() {
    const s=a.session;
    if(a.screen!=="race"||!s||s.prestart||s.finished)return read();
    return R.pilot(s.race,s.player,settings.path==="auto"?undefined:settings.path);
  };
  // Weak references distinguish intentional plan/geometry memoisation
  // from per-race state, which must be collectable after returning home.
  const handles=[];
  window.watchRace=()=>{
    if(!globalThis.WeakRef)return;
    const s=a.session;
    const weak=object=>object&&typeof object==="object"?new WeakRef(object):null;
    const r=s.race,t=s.track;
    handles.push({session:weak(s),race:weak(r),water:weak(r.water),
      track:weak(t),squad:weak(r.racers),rider:weak(r.racers[0]),tail:weak(r.racers.at(-1)),wake:weak(r.water.wakes),
      route:weak(r.route),rig:weak(t.ramps[0]),weights:weak(r.cargo),record:weak(s.recording),history:weak(s.history),
      scene:weak(a.renderer.backend.scene),journey:weak(s.journey),plan:weak(s.track.plan)});
  };
  window.survivors=()=>{
    const result={};
    for(let i=0;i<handles.length;i++)for(const [name,ref] of Object.entries(handles[i])){
      if(ref?.deref())(result[name]??=[]).push(i+1);
    }
    return result;
  };
  window.references=()=>{
    const targets=handles.at(-1),seen=new Set(),pending=[[a,"app"],[R,"game"]],paths={};
    const keys=Object.keys(targets);
    const skip=v=>!v||typeof v!=="object"||ArrayBuffer.isView(v)||v instanceof Node||v===window;
    for(let i=0;i<pending.length&&i<70000;i++){
      const [v,path]=pending[i];
      if(skip(v)||seen.has(v))continue;
      seen.add(v);
      for(const k of keys)if(v===targets[k]?.deref())paths[k]=path;
      if(v instanceof Map){
        let t=0;
        for(const [key,val] of v){
          pending.push([key,path+".keys["+t+"]"],[val,path+".values["+(t++)+"]"]);
          if(t>120)break;
        }
      } else {
        const names=Array.isArray(v)?Object.keys(v).slice(0,40):Object.getOwnPropertyNames(v).slice(0,400);
        for(const name of names) {
          const o=Object.getOwnPropertyDescriptor(v,name)?.value;
          if(!skip(o))pending.push([o,path+"."+name]);
        }
      }
    }
    return paths;
  };
  window.stateSample=()=>({
    screen:a.screen,audio:a.audio.stats(),cache:R.courseCache.metrics(),gl:window.venueGPU?structuredClone(window.venueGPU):null,
    scene:a.renderer.backend.scene?.route??null,ready:!document.body.classList.contains("course-busy"),
    riderCount:a.session?.race.racers.length,clock:a.session?.race.time,level:a.governor.read(a.profile.settings.quality),
    size:[a.renderer.canvas.width,a.renderer.canvas.height],hidden:document.hidden,
  });
  return {backend:a.renderer.name,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    browser:navigator.userAgent,dpr:devicePixelRatio,viewport:[innerWidth,innerHeight],first:stateSample()};
}
async function measure([id,settings]) {
  const a=meterApp,R=SeaRace,stats=window.venueGPU;
  const stages=[],frames=[],build=[],initial=performance.now(),cache=R.courseCache.metrics();
  let elapsed=0,previous=0,countdown=0,first=0,lastPaint=0,startTick=0,startProfile="",peakAudio=0;
  let lastLevel="",lastProgress=-1,cpu=0,render=0,drawCalls=0,triangles=0,draws=0;
  const tick=a.tick,draw=a.draw,update=a.update,advance=R.courseCache.advance;
  const now=()=>performance.now();
  function wrap(f,add){return function(...args){
    const t=now();const result=f.apply(a,args);add(now()-t);return result;
  };}
  function dist(values) {
    const sorted=values.toSorted((a,b)=>a-b);
    const pct=k=>sorted[Math.max(0,Math.ceil(k*values.length)-1)]??0;
    const sum=values.reduce((n,x)=>n+x,0);
    return {p50:pct(.50),p95:pct(.95),p99:pct(.99),max:sorted.at(-1),mean:sum/Math.max(1,values.length)};
  }
  try{
    R.courseCache={...R.courseCache,advance(...args){
      const start=now(),result=advance(...args);
      if(lastProgress!==1)build.push(now()-start);
      lastProgress=result;
      return result;
    }};
    a.draw=wrap(draw,x=>{render=x;draws++;});
    a.update=wrap(update,x=>{cpu=x;});
    const config={mode:settings.mode,laps:3,index:R.tracks.findIndex(t=>t.id===id),weather:settings.weather,
      reverse:settings.reverse,seed:settings.seed,water:{wave_seed:settings.seed}};
    a.start(config);
    const s=a.session,courseMs=now()-initial;
    const result=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error("Timed out during "+id)),(settings.seconds+180)*1000);
      a.tick=function(t){
        try {
          const before=now(),old=draws;
          const calls=stats?.draws||0,tris=stats?.triangles||0;
          tick.call(this,t);
          if(this.courseLoader.error||this.renderer.loss||this.renderer.name!=="WebGL 2")throw Error("Lost renderer on "+id);
          if(draws===old)return;
          if(!first)first=now()-initial;
          if(this.screen!=="race"||s.finished)throw Error("Unexpected end during benchmark "+this.screen);
          if(s.prestart){countdown++;return;}
          if(!previous) {previous=t;startTick=s.race.route.tick;lastPaint=now();return;}
          const dt=t-previous;previous=t;elapsed+=dt;
          drawCalls=(stats?.draws||0)-calls;triangles=(stats?.triangles||0)-tris;
          const info=this.governor.read(settings.profile),key=info.quality+"@"+info.resolution;
          if(key!==lastLevel){
            if(!startProfile)startProfile=key;
            stages.push([elapsed,key]);lastLevel=key;
          }
          frames.push([dt,cpu,render,drawCalls,triangles,now()-before]);
          peakAudio=Math.max(peakAudio,a.audio.stats().live);
          if(elapsed<settings.seconds*1000||frames.length<settings.frames)return;
          clearTimeout(timer);
          watchRace();
          const live=stateSample();
          const quant=i=>dist(frames.map(x=>x[i]));
          const ticks=s.race.route.tick-startTick;
          const duration=now()-lastPaint;
          resolve({id,total:frames.length,ticks,wall:duration,elapsed,fps:frames.length*1000/elapsed,
            simRatio:ticks/(120*elapsed/1000),slow33:frames.filter(f=>f[0]>33.34).length,
            long:frames.filter(f=>f[0]>100).length,pacing:quant(0),simulation:quant(1),draw:quant(2),work:quant(5),
            calls:stats?quant(3):null,triangles:stats?quant(4):null,peakAudio,courseMs,firstMs:first,countdown,
            parts:build.length,buildMs:build.reduce((n,x)=>n+x,0),slices:dist(build),cache,live,stages,
            intervals:frames.map(f=>Math.round(f[0]*100)/100)});
        }catch(e){clearTimeout(timer);reject(e);}
      };
    });
    return result;
  }finally {
    a.tick=tick;a.draw=draw;a.update=update;
    R.courseCache={...R.courseCache,advance};
  }
}
function distribution(values) {
 const copy=values.toSorted((a,b)=>a-b);
 const q=x=>copy[Math.ceil(x*copy.length)-1];
 return {p50:q(.50),p95:q(.95),p99:q(.99)};
}
const browser=await play();
try {
 const context=await browser.newContext({viewport:{width:settings.width,height:settings.height},offline:true,serviceWorkers:"block"});
 const page=await context.newPage();
 page.setDefaultTimeout(120000);
 page.on("pageerror",e=>report.issues.push(e.stack));
 page.on("requestfailed",r=>report.issues.push(r.url()));
 page.on("request",r=>{if(/^https?:/.test(r.url()))report.issues.push(r.url());});
 if(settings.instrumentation)await page.addInitScript({path:resolve("tools/venues/monitor.js")});
 const cdp=await context.newCDPSession(page);
 const heap=async()=>{await cdp.send("HeapProfiler.collectGarbage");return cdp.send("Runtime.getHeapUsage");};
 const started=Date.now();
 await page.goto(pathToFileURL(resolve("index.html")).href+"?photo=1");
 await page.waitForFunction(()=>!document.getElementById("loading")&&document.body?.dataset.screen==="home"&&!document.querySelector("#home")?.inert);
 report.toHomeMs=Date.now()-started;
 await page.evaluate(()=>{
   const real=SeaRace.Choices.prototype.close;
   SeaRace.Choices.prototype.close=function(...args){
     window.meterApp=this.app;return real.apply(this,args);
   };
 });
 await page.locator('[data-action="single"]:visible').first().click();
 await page.waitForFunction(()=>window.meterApp?.renderer?.backend?.gl);
 report.device=await page.evaluate(begin,settings);
 await page.evaluate(()=>{meterApp.home();SeaRace.courseCache.clear();});
 report.before=await heap();
 // First two launches are the same track so the warm start reuses a full plan.
 for(let i=0;i<changes;i++){
   const id=ids[Math.max(i-1,0)%ids.length];
   const row=await page.evaluate(measure,[id,settings]);
   row.heap=await cdp.send("Runtime.getHeapUsage");
   row.depart=await page.evaluate(async()=>{
     meterApp.home();
     await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f)));
     return stateSample();
   });
   row.reclaimed=await heap();
   row.survivors=await page.evaluate(()=>survivors());
   row.host=status();report.runs.push(row);flush();
   console.log(i+1,id,row.total,"frames",row.fps.toFixed(2),"fps",row.pacing.p95.toFixed(1),"ms p95",
     row.depart.gl?.bytes,row.reclaimed.usedSize,row.peakAudio);
   assert(row.depart.scene===null&&!row.depart.audio.race&&!row.depart.cache.loading);
   assert(row.live.scene&&row.live.ready&&row.live.riderCount===(settings.mode==="single"?6:1));
   assert(row.ticks&&row.live.cache.bytes<=row.live.cache.limit);
   assert(!report.issues.length,report.issues[0]);
 }
 const frames=report.runs.flatMap(r=>r.intervals);
 report.summary={count:frames.length,elapsedMs:frames.reduce((n,x)=>n+x,0),
   fps:frames.length*1000/frames.reduce((n,x)=>n+x,0),...distribution(frames),
   long:report.runs.reduce((n,x)=>n+x.long,0),peakVoices:Math.max(...report.runs.map(r=>r.peakAudio)),
   peakGPU:Math.max(...report.runs.map(r=>r.live.gl?.peak??0))||null,
   peakHeap:Math.max(...report.runs.map(r=>r.heap.usedSize)),
   peakNativeArrays:Math.max(...report.runs.map(r=>r.heap.backingStorageSize)),
   maxAfterLeaving:Math.max(...report.runs.map(r=>r.reclaimed.usedSize))};
 report.after=await page.evaluate(()=>{SeaRace.courseCache.clear();return stateSample();});
 report.after.heap=await heap();
 report.after.survivors=await page.evaluate(()=>survivors());
 const retained=report.after.survivors;
 report.after.references=await page.evaluate(()=>references());
 console.log("Survivors",JSON.stringify(retained),report.after.references);
 if(report.runs.length>=3){
   // One prepared course can survive the last scene. No mutable race,
   // including its HUD painter and deck moorings, may escape an exit.
   for (const [i,row] of report.runs.entries()) {
     for(const [kind,v] of Object.entries(row.survivors))
       if(kind!=="plan")assert(!v.length,"Retained "+kind+" at departure "+(i+1));
     if(settings.instrumentation)assert(row.depart.gl.bytes>0&&row.live.gl.bytes>=row.depart.gl.bytes);
   }
   for (const [kind,v] of Object.entries(retained))
     if(kind!=="plan")assert(!v.length,"Retained "+kind);
   assert((retained.plan?.length??0)<=1,"Stale plans after clearing course cache");
 }
 report.finish=status();
 report.completed=true;
 console.log(report.summary);await context.close();
}finally{flush();await browser.close();}
