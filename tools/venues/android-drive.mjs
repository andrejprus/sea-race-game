import {setTimeout as delay} from "node:timers/promises";
import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {join} from "node:path";

// All probes are installed on the QA WebView through the Android debug
// transport. There is no global game handle or test input in release scripts.
function probes(config) {
  const R=SeaRace;
  const report=globalThis.voyageReport={config,frames:[],simulation:0};
  const close=R.Choices.prototype.close;
  R.Choices.prototype.close=function(...args){
    report.app=this.app;
    return close.apply(this,args);
  };
  const prepare=R.Session.prepare;
  R.Session.prepare=function(c,preview){
    if(!preview) {
      c.seed=config.seed;
      c.water={...c.water,wave_seed:config.seed};
    }
    return prepare.call(this,c,preview);
  };
  const drive=R.Session.prototype.advance;
  R.Session.prototype.advance=function(dt,input){
    report.input=input;
    if(report.motion) {
      const t=performance.now();
      const control=R.pilot(this.race,this.player,config.path==="auto"?undefined:config.path);
      const result=drive.call(this,dt,control);
      report.motion.physics+=performance.now()-t;
      return result;
    }
    if(!report.auto)return drive.call(this,dt,input);
    // Measure wall-clock frames before enabling accelerated control. Keep
    // every 120 Hz physics tick, collision, clock, input and checkpoint.
    report.frames.push(performance.now());
    for(let i=0;i<report.auto&&!this.paused&&!this.finished;i++) {
      const control=R.pilot(this.race,this.player,config.path==="auto"?undefined:config.path);
      drive.call(this,R.pacing.tick,control);
      report.simulation++;
      if(report.simulation>65000)throw Error("Drive timeout");
    }
  };
  return {agent:navigator.userAgent,dpr:devicePixelRatio,w:innerWidth,h:innerHeight};
}
// Drive at the unmodified game clock. Measure presented scene submissions
// independently of requestAnimationFrame callbacks skipped by the limiter.
function recordMotion(seconds) {
  const report=voyageReport, {renderer,session}=report.app;
  const samples=[], render=renderer.render;
  return new Promise((resolve,reject)=>{
    report.motion={physics:0};
    const restore=()=>{
      delete renderer.render;
      report.motion=null;
      clearTimeout(limit);
    };
    const limit=setTimeout(()=>{restore();reject(Error("Real-time drive stopped"));},1000*(seconds+12));
    renderer.render=function(...args){
      const start=performance.now();
      const out=render.apply(this,args);
      if(!out||args[0].mode!=="race")return out;
      const t=performance.now();
      samples.push([t,session.race.time,report.motion.physics,t-start,
        this.canvas.width,this.canvas.height,session.player.progress]);
      report.motion.physics=0;
      if(t-samples[0][0]>=1000*seconds||session.finished){
        restore();
        resolve(samples);
      }
      return out;
    };
  });
}
function motionSummary(rows) {
  assert(rows.length>=2);
  const a=rows[0], b=rows.at(-1), span=b[0]-a[0];
  const gaps=rows.slice(1).map((r,i)=>r[0]-rows[i][0]);
  const percentiles=series=>{
    const v=series.slice().sort((x,y)=>x-y);
    return [.5,.95,.99,1].map(q=>v[Math.max(0,Math.ceil(q*v.length)-1)]);
  };
  let minimum=Infinity,below=0,total=0;
  for(let i=0,j=0;rows[i][0]+1000<=b[0];i++){
    while(j<rows.length&&rows[j][0]<=rows[i][0]+1000)j++;
    minimum=Math.min(minimum,j-i-1);
    below+=Number(j-i-1<30);
    total++;
  }
  return {frames:rows.length,seconds:span/1000,rate:1000*(rows.length-1)/span,
    minimum:total?minimum:null,below,total,clock:1000*(b[1]-a[1])/span,
    gapMs:percentiles(gaps),simulationMs:percentiles(rows.map(r=>r[2])),
    rendererMs:percentiles(rows.map(r=>r[3])),start:a[6],end:b[6]};
}
export async function instrument({evaluate,capture,waitFor,call,shell,dir,activity,options:opt,log,device}){
  const each=(expression,ms)=>waitFor(()=>evaluate(expression),ms);
  const screen=(s,ms=90000)=>each("document.body?.dataset.screen==="+JSON.stringify(s),ms);
  const stage=(name,info)=>{device.stage=name;console.log(name,info||"");log();};
  const scroll=async selector=>{
    const point=await evaluate(`(()=>{
      const el=[...document.querySelectorAll(${JSON.stringify(selector)})].find(e=>e.getClientRects().length);
      if(!el)return null;
      el.scrollIntoView({block:"center",inline:"center",behavior:"instant"});
      const b=el.getBoundingClientRect();
      return {x:b.x+b.width*.5,y:b.y+b.height*.5,d:devicePixelRatio};
    })()`);
    if(!point)throw Error("No control "+selector);
    return point;
  };
  const tap=async action=>{
    await delay(400);
    const {x,y,d}=await scroll('[data-action="'+action+'"]');
    await delay(260);
    await shell("input","tap",String(Math.round(x*d)),String(Math.round(y*d)));
  };
  const config={id:opt.all[0],reverse:opt.directions[0]==="reverse",weather:opt.skies[0],
    difficulty:opt.levels[0],profile:opt.profiles[0],path:opt.paths[0],
    mode:opt.modes[0],sprint:opt.variants[0]==="sprint",seed:opt.seed};
  try {
    stage("loading");
    await screen("home");
    await each('!document.querySelector("#loading")?.getClientRects().length');
    const info=await evaluate("("+probes.toString()+")("+JSON.stringify(config)+")");
    device.browser=info;
    stage("home",info);await capture("home");
    await tap(config.mode);await screen(config.mode);
    await each("!!voyageReport.app?.preview");
    device.timings=[];
    const choose=async(key,source)=>{
      const start=Date.now();
      const elapsed=await evaluate(`(()=>{
        const {app,config}=voyageReport,t=performance.now();
        ${source}
        return performance.now()-t;
      })()`);
      await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))");
      device.timings.push({key,elapsed,wall:Date.now()-start}); log();
    };
    await choose("quality","if(app.profile.settings.quality!==config.profile)app.option('quality',config.profile);");
    await choose("sound","if(!app.profile.settings.sound)app.option('sound',true);");
    for(const key of ["index","difficulty","weather","reverse","sprint"]){
      const value=key==="index"?"String(SeaRace.tracks.findIndex(t=>t.id===config.id))":"config."+key;
      await choose(key,`const value=${value}; if(String(app.options.${key})!==String(value)){
        ${key==="sprint"?"if(!!app.options.sprint!==config.sprint)app.action('sprint')":"app.option('"+key+"',value)"}
      }`);
    }
    const chosen=await evaluate(`(()=>{
      const {app,config}=voyageReport;
      return [app.preview.track.id,app.preview.track.reverse,app.preview.track.sprint];
    })()`);
    assert.deepEqual(chosen,[config.id,config.reverse,config.sprint]);
    stage("selected",chosen);
    await capture("picker");await tap("launch");await screen("race");
    await each("voyageReport.app.session?.race?.time>0",110000);
    const sample=async()=>await evaluate(`(()=>{
      const {app,input,simulation}=voyageReport;
      const {track:t,player:p,race:s}=app.session;
      const gl=app.renderer.backend.gl,ext=gl?.getExtension("WEBGL_debug_renderer_info");
      return {screen:app.screen,track:t.id,quality:app.profile.settings.quality,difficulty:t.difficulty?.id||app.session.config.difficulty,
        profile:app.governor.read(app.profile.settings.quality),ticks:s.route.tick,progress:p.progress,line:p.lapPath,
        last:p.checkpoint,expected:s.route.gates.length-1,seconds:s.time,finished:s.finished,simulation,
        audio:app.audio.stats(),state:app.audio.ctx?.state,size:[innerWidth,innerHeight],
        canvas:[app.renderer.canvas.width,app.renderer.canvas.height],backend:app.renderer.name,
        gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,
        controls:[input?.throttle,input?.steer],scripts:document.scripts.length,
        memory:performance.memory?.usedJSHeapSize};
    })()`);
    device.start=await sample();stage("running",device.start.backend);
    await capture("race");
    // Simultaneous pointer streams, followed by a native pause, rotation
    // and Android Back. Rotate only the AVD created by this command.
    const points=await evaluate(`["gas","right"].map((k,id)=>{
      const b=document.querySelector('[data-control="'+k+'"]').getBoundingClientRect();
      if(b.width<1)throw Error("Missing touch surface "+k);
      return {x:b.x+b.width/2,y:b.y+b.height/2,id:id+1};
    })`);
    await call("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    try{
      await each("voyageReport.input.throttle>0&&voyageReport.input.steer>0",8000);
      device.steer=await sample();await capture("touch");
    }finally{await call("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
    await each("!voyageReport.input.throttle&&!voyageReport.input.steer",10000);
    stage("input",device.steer.controls);
    await shell("input","keyevent","KEYCODE_BACK");await screen("pause");
    device.paused=await sample();await capture("pause");
    if(opt.emulator) {
      await shell("cmd","window","user-rotation","lock","1");
      await each("innerWidth>innerHeight",9000);
      device.landscape=await sample();await capture("landscape");
    }
    assert.equal(device.paused.audio.race,0);
    await tap("resume");await screen("race");
    await shell("input","keyevent","KEYCODE_HOME");await delay(1450);
    await shell("am","start","-W","-n",activity);await screen("pause");
    device.sleep=await sample();await delay(600);
    assert.equal((await sample()).ticks,device.sleep.ticks);
    stage("resume",device.sleep.state);await tap("resume");await screen("race");
    await each("voyageReport.app.audio.ctx?.state==='running'",12000);
    device.resumed=await sample();
    // Android scheduling sample. Distinct from the accelerated trajectory.
    const times=await evaluate(`new Promise(resolve=>{
      const list=[];function paint(t){list.push(t);if(list.length<61)requestAnimationFrame(paint);else resolve(list);}
      requestAnimationFrame(paint);
    })`);
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
    device.pacing={rAFms:intervals,p50:intervals[29],p95:intervals[56],p99:intervals[59],
      hz:60000/(times.at(-1)-times[0]),over50ms:intervals.filter(x=>x>50).length};
    stage("drive",device.pacing.hz);
    for (const [key,seconds] of [["warmup",opt.warmupSeconds],["motion",opt.realSeconds]]) {
      if (!seconds) continue;
      assert(Number.isInteger(seconds)&&seconds>=1&&seconds<=63);
      if(await evaluate("voyageReport.app.session.finished"))throw Error("Race ended before measurement");
      const rows=await evaluate("("+recordMotion.toString()+")("+seconds+")");
      device[key]=motionSummary(rows);
      writeFileSync(join(dir,key+".json"),JSON.stringify({columns:["tMs","raceTime","physicsMs","renderMs","width","height","progress"],rows}));
      stage(key==="warmup"?"warmup":"real drive",device[key]);
      if (device[key].seconds<seconds) throw Error("Race shorter than requested measurement");
    }
    // Exercise the diagnostic flag only in the isolated QA package. Keep
    // this check outside the timing sample and the accelerated drive.
    if(opt.meter) {
      assert.equal(await evaluate("SeaRace.FrameMeter.requested"),true);
      await evaluate("voyageReport.app.option('waveDebug',true)");
      await each("voyageReport.app.session.waveLog?.meter?.written>3");
      await evaluate("document.querySelector('#wavePanel .cost').parentElement.open=true");
      await each("document.querySelector('#wavePanel .cost').innerText.includes('FPS')");
      device.meter=await evaluate(`(()=>{
        const panel=document.querySelector('#wavePanel .cost');
        panel.scrollIntoView({block:'end'});
        const log=voyageReport.app.session.waveLog;
        return Object.fromEntries(SeaRace.FrameMeter.columns.map(name=>[name,log.value(log.count-1,log.columns.indexOf(name))]));
      })()`);
      assert(device.meter.frameMs>0&&device.meter.waterNodes>0&&device.meter.waterSamples>0);
      if(device.start.backend==="WebGL 2")assert(device.meter.drawCalls>0&&device.meter.triangles>0);
      await capture("meter");
      await evaluate("voyageReport.app.option('waveDebug',false)");
      await each("!voyageReport.app.session.waveLog");
      stage("meter",device.meter);
    }
    await evaluate("voyageReport.auto=50");
    await screen("result",300000);
    device.end=await sample();await capture("finish");
    assert.equal(device.end.track,config.id);
    assert.ok(device.end.finished&&device.end.last===device.end.expected);
    if(config.path!=="auto")assert.equal(device.end.line,config.path);
    assert.equal(device.end.audio.race,0);
    writeFileSync(join(dir,"memory.txt"),await shell("dumpsys","meminfo","dev.prus.searace.qa"));
    stage("finish",device.end.seconds);
    return {...config,frames:await evaluate("voyageReport.frames.length"),ticks:device.end.ticks};
  }catch(error) {
    await capture("failed").catch(()=>{});
    device.page=await evaluate('({screen:document.body?.dataset.screen,loader:document.querySelector("#loading")?.innerText,text:document.body?.innerText.slice(0,320)})').catch(()=>undefined);
    throw error;
  }
}
