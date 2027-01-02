import {readFileSync,existsSync} from "node:fs";
import {append,publish,lines} from "./journal.mjs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {dispatch} from "./dispatch.mjs";
import {play} from "./browser.mjs";
import {R,sources} from "./runtime.mjs";

// Executed in the offline test document. Only the driving loop advances the
// session. Playback is free to visit samples in a different order each time.
export function exercise(job) {
  const R=globalThis.SeaRace,dt=R.pacing.tick;
  const {trackId,difficulty,direction,mode,seed,weather,path,variant,recovery,vehicle,laps}=job;
  const reverse=direction==="reverse", sprint=variant==="sprint";
  const result={...job,ok:false,errors:[],events:0,episodes:0,reads:0,transitions:0,ghosts:0};
  const bug=(name,...data)=>{if(result.errors.length<9)result.errors.push([name,...data]);};
  const check=(test,msg)=>{if(!test)throw Error(msg);};
  class Store extends Map {
    getItem(k){return this.get(k)??null;}
    setItem(k,v){this.set(k,''+v);}
    removeItem(k){this.delete(k);}
    get length(){return this.size;}
    key(n){return [...this.keys()][n]??null;}
  }
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const close=(x,y)=>x.length===y.length?Math.max(0,...x.map((v,i)=>Math.abs(v-y[i]))):Infinity;
  function pose(b) {
    return {xyz:[b.x,b.hullY,b.z],progress:b.progress,edge:b.edgeId,
      lap:b.lap,fallen:!!b.fallen};
  }
  function frame(w,t,boats){
    return {boats:boats.map(pose),
      water:[w.amount,w.currentX,w.currentZ,w.shiftX,w.shiftZ,w.windX,w.windZ,...w.regions.map(z=>z.amount||0)],
      ramps:t.ramps.flatMap(p=>{const f=w.moorings.get(p);return [f.y,f.pitch,f.roll];}),
      phase:w.route.active.map(a=>[a.id,a.state]),open:w.route.entryOpen,
      motion:w.route.motion.flatMap(a=>[a.x,a.z]),hoist:w.route.aperture};
  }
  const storage=new Store(),Profile=R.profile.Profile,profile=new Profile(storage);
  profile.set("difficulty",difficulty);
  profile.data.garage[vehicle]={};
  profile.data.settings.vehicle=vehicle;
  profile.save();
  const index=R.tracks.findIndex(t=>t.id===trackId);
  const config=profile.configure({mode,index,laps,sprint,weather,water:{wave_seed:seed},seed,
    reverse,weatherSeed:seed,variableWeather:job.dynamic});
  const session=new R.Session(config,profile,new R.replay.Library(storage),new R.WakeSystem(1024));
  const {race,track:t,player:r}=session,log=race.route;
  const liveLimit={xyz:.04,progress:.004,water:.012,ramps:.004,motion:.006,hoist:1e-8};
  const timeline=new Map(),cuts=new Set(),stamps=new Set();
  const visit=(k)=>{stamps.add(k);timeline.set(k,frame(race.water,t,race.racers));};
  let indexRecovery=-1,previousState=0,takeoff=null,apex=0;
  try {
    check(r.vehicle===vehicle&&t.sprint===sprint&&config.mode===mode&&t.reverse===reverse&&
      config.difficulty===difficulty&&t.id===trackId,"Test setup differs from selected race");
    const limit=Math.ceil((sprint?t.finishDistance:t.length)*laps/5/dt+40/dt);
    for(let n=0;!session.finished&&n<limit;n++) {
      const control=R.pilot(race,r,path==="auto"?undefined:path);
      if(recovery&&indexRecovery<0&&r.progress>t.branch.split+.27*t.branch.span) {
        control.recover=true;indexRecovery=log.tick+1;
      }
      const count=log.episodes.length;
      session.advance(dt,control);
      if(session.prestart>0)continue;
      const k=log.tick, state=(r.pathCode||0)|(r.onRamp?4:0)|(r.jump?8:0)|(r.fallen?16:0);
      if(previousState!==state||k===indexRecovery){
        cuts.add(k);
        result.transitions++;
        previousState=state;
      }
      const change=log.episodes.length!==count;
      if(change)for(const e of log.episodes.slice(count))if(e.id.startsWith("FX")){
        if(e.state==="active")result.events++;
        result.episodes++;
      }
      if(k%480===0||change||session.finished||cuts.has(k))visit(k);
      if(r.jump>apex){
        apex=r.jump;
        takeoff={tick:k,pose:frame(race.water,t,race.racers)};
      }
    }
    check(session.finished&&race.time>15,"Did not finish");
    check(path==="auto"||log.decisions.some(a=>a.rider===0&&a.edgeId===path),"Wrong branch");
    check(!recovery||r.resets>0,"Recovery never executed");
    result.time=race.time;result.ticks=log.tick;result.resets=r.resets;
    result.seeks=stamps.size;result.layout=t.plan.identity.layoutVersion;
    result.physics=t.plan.identity.physicsVersion;
    result.journeyBytes=session.journey.bytes;
    if(takeoff) {
      result.apex=takeoff.tick;
      stamps.add(takeoff.tick);timeline.set(takeoff.tick,takeoff.pose);
    }
    // A once-only key cannot be emitted twice when a boat backs over
    // either boundary, even during a full reverse-order seek.
    const cues=log.episodes.filter(e=>e.id.startsWith("FX"));
    const starts=cues.filter(e=>e.state==="active").map(e=>[e.id,e.lap].join(":"));
    check(starts.length===new Set(starts).size,"Duplicate event");
    check(result.events===t.plan.events.length*laps,"Missing active event");
    const clips=[["live",new R.archive.Showcase(session,session.journey,race.time)]];
    if(mode==="trial") {
      const orig=R.profile.encodeKey(config), library=new R.replay.Library(storage);
      const entry=library.archive().find(a=>a.key===orig);
      check(entry?.playable&&session.ghostStored,"Missing archived ghost");
      const app={library,profile:new Profile(storage),reduced:true,wake:new R.WakeSystem(1024)};
      result.bytes=library.export(orig).length;
      check(R.archive.open(app,entry),"Cannot play archive");
      result.ghosts++;
      const clip=app.session.archive;
      check(eq(t.plan.identity,app.session.track.plan.identity),"Different archived world");
      check(clip.tape.meta.waveSeed===seed,"Different archived water seed");
      clips.push(["stored",clip]);
    }
    const checks=cues.flatMap(e=>[-1,0,1].map(q=>e.tick+q)).filter(k=>k>=0&&k<=log.tick);
    const times=[...stamps].sort((a,b)=>a-b);
    const original=JSON.stringify(log.episodes),raw=JSON.stringify([...storage]);
    result.errorsMax={};
    for(const [name,clip] of clips) {
      const errors=result.errorsMax[name]={xyz:0,progress:0,water:0,ramps:0,motion:0,hoist:0};
      const last=new Map();
      for(const k of [...times,...times.toReversed()]) {
        const expected=timeline.get(k);
        clip.seek(k*dt);
        const snapshot=clip.at(0),f=frame(snapshot.water,clip.course,snapshot.racers);
        const old=last.get(k);
        if(old) {
          if(["water","ramps","motion"].some(j=>close(old[j],f[j])>1e-5)||
            f.boats.some((b,i)=>close(old.boats[i].xyz,b.xyz)>1e-5||b.edge!==old.boats[i].edge)||
            old.open!==f.open||Math.abs(old.hoist-f.hoist)>1e-5||!eq(old.phase,f.phase))bug("nondeterministic",name,k);
        } else last.set(k,f);
        result.reads++;
        if(!eq(expected.phase,f.phase))bug("event",name,k,expected.phase,f.phase);
        if(f.open!==expected.open)bug("gate",name,k,expected.open,f.open);
        // Nonuniform samples are interpolated between keys. Test every
        // physical channel on the common grid, and the rider's state on cuts.
        const terminal=k===log.tick,cut=cuts.has(k);
        const grid=k%480===0;
        if(!terminal&&!cut&&!grid)continue;
        for(const [i,b] of f.boats.entries()){
          const ref=expected.boats[i];
          if(!ref)continue;
          if(b.edge!==ref.edge||b.fallen!==ref.fallen)bug("pose",name,k,i,b,ref);
          // The last real-time ring captures the tick after interpolating
          // the winner's time. The persistent ghost stores the exact gate.
          if(terminal&&name==="live"&&!grid)continue;
          if(!grid&&name==="live"&&i>0&&session.journey.step>8)continue;
          const delta=close(ref.xyz,b.xyz);
          const along=Math.abs(ref.progress-b.progress);
          if(delta>liveLimit.xyz)bug("position",name,k,i,delta,b.xyz,ref.xyz);
          if(along>(name==="stored"?.006:liveLimit.progress))bug("progress",name,k,i,along);
          errors.xyz=Math.max(delta,errors.xyz);
          errors.progress=Math.max(along,errors.progress);
        }
        if(!grid&&!(name==="stored"&&terminal))continue;
        for(const field of ["water","ramps","motion","hoist"])
          errors[field]=Math.max(errors[field],field==="hoist"?
            Math.abs(expected[field]-f[field]):close(expected[field],f[field]));
      }
      for(const [field,n] of Object.entries(errors))if(!(n<=(field==="progress"&&name==="stored"?.006:liveLimit[field])))
        bug("tolerance",field,name,n);
      for(const k of checks) {
        clip.seek(k*dt);const shot=clip.at(0);
        for(const a of shot.water.route.active){
          const e=cues.findLast(o=>o.id===a.id&&o.tick<=k);
          if((e?.state??"idle")!==a.state)bug("episode boundary",name,k,e,a.state);
        }
        result.reads++;
      }
      for(const k of cuts)for(const step of [k-1,k+1,k]){
        clip.seek(step*dt);
        const b=clip.at(0).racers[0];
        if(!Number.isFinite(b.x+b.z+b.progress+b.hullY))bug("invalid seek",name,k,step);
        result.reads++;
      }
    }
    check(original===JSON.stringify(log.episodes),"Seeking modified race events");
    check(raw===JSON.stringify([...storage]),"Seeking changed profile or archive");
  }catch(e){bug(e.message,log.tick,r.edgeKey,r.progress,String(e.stack).slice(0,320));}
  result.ok=!result.errors.length;
  return result;
}

export async function run(arg){
  const {out,all,levels,directions,profiles,variants,skies,paths,modes,seed,dynamic,recovery,vehicle,laps,jobs}=arg;
  const list=[];
  assert(modes.every(m=>m==="trial"||m==="single"),"Use trial or single for replay inspection.");
  assert(!modes.includes("trial")||laps===1,"Stored records cover one trial only.");
  for(const id of all)for(const variant of variants) {
    if(variant==="sprint"&&(!R.venues.get(id).sprint||laps!==1))continue;
    for(const difficulty of levels)for(const direction of directions)for(const path of paths)
      for(const mode of modes)for(const weather of skies)for(const profile of profiles)
        list.push({trackId:id,difficulty,direction,variant,path,mode,seed,weather,vehicle,laps,profile,dynamic,recovery});
  }
  assert(list.length);
  const hash=createHash("sha256");
  for(const file of [...sources,"tools/venues/replay.mjs","tools/venues/dispatch.mjs"])hash.update(file).update(readFileSync(file));
  const stamp=hash.digest("hex").slice(0,24),code=j=>JSON.stringify(Object.keys(list[0]).map(k=>j[k]));
  const tag=out+"/replays",file=tag+".jsonl",done=new Set();
  const stats={expected:list.length,replays:0,views:0,ghosts:0,events:0,failures:0,seeks:0,stamp,
    started:new Date().toISOString(),head:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim()};
  const save=()=>{
    publish(tag+".json",JSON.stringify(stats,null,2));
  };
  function add(row,fresh) {
    const key=code(row);
    assert(stamp===row.stamp&&!done.has(key),"Mismatched or duplicate replay");
    done.add(key);
    if(fresh)append(file,JSON.stringify(row)+"\n");
    stats.replays++;
    stats.seeks+=row.reads;
    stats.events+=row.events;
    stats.ghosts+=row.ghosts;
    stats.views+=1+row.ghosts;
    if(!row.ok){
      stats.failures++;
      console.error("FAIL",row.trackId,row.direction,row.path,row.variant,row.errors[0]);
    } else if(list.length<30||stats.replays%25===0)console.log(stats.replays,row.trackId,row.reads,row.time.toFixed(3));
    if(fresh&&(stats.replays%10===0||!row.ok))save();
  }
  if(existsSync(file)){
    assert(arg.resume,"Use a new --tag, or --resume with identical sources");
    const keys=new Set(list.map(code));
    const {rows,trailing}=lines(file);
    for(const row of rows){
      assert(keys.has(code(row)),"Not the same replay matrix");add(row,false);
    }
    if(trailing)publish(file,rows.map(row=>JSON.stringify(row)+"\n").join(""));
  }
  const todo=list.filter(j=>!done.has(code(j)));
  const browser=await play();
  try{
    stats.browser=browser.version();save();
    const runners=await Promise.all(Array.from({length:Math.min(jobs,todo.length)},async()=>{
      const page=await browser.newPage({offline:true,serviceWorkers:"block"}),issues=[];
      page.on("pageerror",e=>issues.push(e.message));
      page.on("requestfailed",r=>issues.push(r.url()));
      await page.goto(new URL("./probe.html",import.meta.url).href,{timeout:120000});
      assert.deepEqual(await page.evaluate(()=>[...document.scripts].filter(s=>s.defer).map(s=>s.getAttribute("src").slice(6))),sources,"Run node tools/venues/studio.mjs --sync");
      return async job=>{
        assert(!issues.length,issues.join("\n"));
        const row=await page.evaluate(exercise,job);
        assert(!issues.length,issues.join("\n"));
        return row;
      };
    }));
    await dispatch(runners)(todo,(test,job)=>test(job),row=>add({...row,stamp},true));
    assert.equal(stats.replays,list.length);
  } finally {await browser.close();}
  stats.finished=new Date().toISOString();save();console.log(JSON.stringify(stats));
  if(stats.failures)process.exitCode=1;
}
