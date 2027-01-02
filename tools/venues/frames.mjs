import {createHash} from "node:crypto";
import {existsSync,readFileSync,mkdirSync} from "node:fs";
import {append,publish,lines} from "./journal.mjs";
import {play,game} from "./browser.mjs";
import {R,revision,sources,loadout} from "./runtime.mjs";

// Called inside the game in a disposable local browser context. Repeated
// hidden → visible → hidden renders at a frozen simulation tick distinguish
// visible mesh pixels from wave noise, movement and temporal post-effects.
function sample(options) {
  const {trackId,direction,difficulty,variant,weather,profile,vehicle,mode,seed,shots,path,reduced}=options;
  const {frame:source,display,render}=venueLab;
  const R=SeaRace, reverse=direction==="reverse";
  const config={index:R.tracks.findIndex(v=>v.id===trackId),reverse,weather,mode,seed,difficulty,
    sprint:variant==="sprint",water:{wave_seed:seed},vehicle,laps:1};
  if(options.kit)Object.assign(config,options.kit);
  const {track:t,race}=R.Session.prepare(config);
  const charge=options.kit&&mode!=="trial"&&new R.challenges.Circuit(t,race.knockout?2:1);
  const stats={boostTime:0,air:0,clean:0,gates:0},notifications=[];
  const b=race.racers[0],dt=R.pacing.tick,cam=new R.Camera();
  const staging=R.staging,ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
  const quality=new R.pacing.Governor().read(profile);
  const resolution=options.scale??quality.resolution;
  const result=[];
  // Scale on the evidence canvas only, after reading the real drawing
  // buffer. Pixel counts are always taken at the selected render scale.
  const thumb=options.tile;
  const tiles=thumb?document.createElement("canvas").getContext("2d",{alpha:false}):null;
  const columns=shots==="start"?4:shots==="stations"?3:5;
  function saveFrame(row,canvas) {
    if(!thumb) {
      row.image=canvas.toDataURL("image/jpeg",options.jpeg/100).split(",")[1];
      return;
    }
    const w=2*Math.ceil(thumb/2),h=2*Math.round(canvas.height*w/(2*canvas.width));
    if(!result.length){
      tiles.canvas.width=w*columns;
      tiles.canvas.height=h*(shots==="drive"?6:columns===3?3:1);
      tiles.imageSmoothingQuality="high";
    }
    const x=result.length%columns*w,y=Math.floor(result.length/columns)*h;
    if(y+h>tiles.canvas.height)throw Error("More shots than rows on contact sheet");
    tiles.drawImage(canvas,x,y,w,h);
    row.crop=[x,y,w,h];
  }
  let target="",omitted=false,visible=0,lastLod=-1,camera;
  const reference=new Uint8Array(4),gl=display.backend.gl;
  const frame={...source,...config,mode:"race",countdown:0,reduceMotion:reduced,view:0,ghost:null,shift:null,
    track:t,water:race.water,buoys:race.buoys,racers:race.racers,quality:quality.quality,weather:R.weather.at(weather,0),
    motionBlur:0,cameraSettings:{...source.cameraSettings,quality:quality.quality},resolution};
  R.staging={...staging,visible(meta,f,c,h){
    const show=staging.visible(meta,f,c,h);
    if(!show||meta?.selector?.id!==target)return show;
    if(omitted)return false;
    visible++;
    lastLod=meta.lod;
    return true;
  }};
  const setClock=(time,dt=0)=>{
    frame.t=time;frame.weather=R.weather.at(weather,time);
    frame.countdown=Math.max(0,3-time);
    camera=cam.update(frame,dt);
    frame.previewCamera={update:()=>camera};
  };
  function capture(label,key) {
    target=key?t.id+"/"+key:"";
    let elapsed;
    function draw(hide) {
      visible=0;lastLod=-1;omitted=hide;
      const start=performance.now();
      render(frame,0);
      if(gl)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,reference);
      elapsed=performance.now()-start;
      if(gl&&gl.getError())throw Error("WebGL error at "+label);
      if(gl!==display.backend.gl)throw Error("Changed backend at "+label);
      const canvas=display.canvas;
      if(!key)return;
      if(ctx.canvas.width!==canvas.width||ctx.canvas.height!==canvas.height){
        ctx.canvas.width=canvas.width;ctx.canvas.height=canvas.height;
      }
      ctx.drawImage(canvas,0,0);
      return ctx.getImageData(0,0,canvas.width,canvas.height).data;
    }
    const before=key&&draw(true),actual=draw(false);
    const {width:w,height:h}=display.canvas;
    const row={label,target,tick:race.route.tick,time:frame.t,eye:[...camera.eye],aim:[...camera.aim],fov:camera.fov,
      yaw:b.yaw,xyz:[b.x,b.hullY,b.z],jump:b.jump,velocityY:b.jumpVelocity,group:b.checkpoint,
      finish:b.finishTime,open:race.route.entryOpen,exposure:quality.quality,resolution,
      events:race.route.active.map(a=>[a.id,a.state,Math.round(a.ratio*1000)/1000]),
      w,h,progress:b.progress,edge:b.edgeId,lane:b.lane,speed:b.speed,clearance:b.clearance,
      batches:visible,lod:lastLod,elapsedMs:elapsed};
    saveFrame(row,display.canvas);
    if(key) {
      const after=draw(true);
      const change=(x,y,j)=>Math.max(Math.abs(x[j]-y[j]),Math.abs(x[j+1]-y[j+1]),Math.abs(x[j+2]-y[j+2]));
      const mark=new Uint8Array(w*h);
      let pixels=0,core=0,contrast=0,noise=0,lo=w,top=h,hi=0,bottom=0;
      const limit=key.startsWith("FX")?h:.662*h;
      for(let y=0;y<limit;y++)for(let x=0;x<w;x++){
        const j=4*(y*w+x);
        const control=change(before,after,j);
        const difference=Math.min(change(before,actual,j),change(actual,after,j));
        if(control>8)noise++;
        if(difference<9||difference<=control+3)continue;
        mark[y*w+x]=1;
        pixels++;contrast+=difference;
        lo=Math.min(x,lo);top=Math.min(y,top);hi=Math.max(x,hi);bottom=Math.max(y,bottom);
        if(x>.055*w&&x<.945*w&&y>.055*h)core++;
      }
      Object.assign(row,{pixels,core,noise,contrast:pixels?contrast/pixels:0,box:pixels?[lo,top,hi,bottom]:null});
      if(shots==="start" && pixels) {
        // Preserve the actual object's aspect ratio and use scene luminance,
        // never the coloured catalogue icon, for pairwise comparisons.
        const nx=72,ny=48,scale=Math.max((hi-lo+1)/nx,(bottom-top+1)/ny);
        const midX=(hi+lo)/2,midY=(top+bottom)/2;
        const mask=new Uint8Array(nx*ny), tone=new Uint8Array(nx*ny), horizon=new Uint8Array(nx*24);
        const luminance=j=>Math.round(.2126*actual[j]+.7152*actual[j+1]+.0722*actual[j+2]);
        for(let y=0,k=0;y<ny;y++) for(let x=0;x<nx;x++,k++){
          let mass=0,sum=0;
          for(let sub=0;sub<9;sub++){
            const px=Math.round(midX+(x+(sub%3+.5)/3-nx*.5)*scale);
            const py=Math.round(midY+(y+(Math.floor(sub/3)+.5)/3-ny*.5)*scale);
            if(px<lo||px>hi||py<top||py>bottom||!mark[py*w+px])continue;
            mass++;sum+=luminance((py*w+px)*4);
          }
          mask[k]=Math.round(255*mass/9);
          tone[k]=Math.round(sum/9);
        }
        for(let y=0,k=0;y<24;y++)for(let x=0;x<nx;x++,k++){
          let sum=0;
          for(let sub=0;sub<9;sub++) {
            const px=Math.floor((x+(sub%3+.5)/3)*w/nx);
            const py=Math.floor((.12+.48*(y+(Math.floor(sub/3)+.5)/3)/24)*h);
            sum+=luminance((py*w+px)*4);
          }
          horizon[k]=Math.round(sum/9);
        }
        const encode=a=>btoa(String.fromCharCode(...a));
        row.gray={width:nx,height:ny,mask:encode(mask),tone:encode(tone),horizon:encode(horizon)};
      }
    }
    result.push(row);
  }
  try {
    if(shots==="stations") {
      for(const {edgeId,progress,label} of t.plan.verification.cameraPoses) {
        const p=t.routePath(edgeId,progress);
        Object.assign(b,{progress,edgeId,x:p.x,z:p.z,yaw:p.yaw,lane:0,vx:0,vz:0});
        R.waveRace.update(race,t,6,0,R.weather.at(weather,6));
        R.motion.reset(b,6,race.sea.wave);
        cam.reset();setClock(6);capture(label,label==="grid"?(reverse?"C02":"H01"):null);
      }
    } else {
      for(let i=0;i<Math.round(3/dt);i++) {
        const time=i*dt;
        R.waveRace.update(race,t,time,dt,R.weather.at(weather,time));
        for(const rider of race.racers)R.motion.reset(rider,time,race.sea.wave);
        if(i%4===0)setClock(time,4*dt);
        if(i===4)capture("intro",reverse?"C02":"H01");
      }
      setClock(3);
      capture("grid",reverse?"C02":"H01");
      const stations=t.plan.verification.cameraPoses.slice(1).filter(p=>
        p.progress>=0&&p.progress<t.finishDistance&&(p.edgeId==="B"?path!=="M":path!=="B"||p.label!=="H01"));
      const {split,span,merge}=t.branch;
      const passage=t.plan.runtime.passage;
      const exitFraction=reverse?1-passage.from:passage.to;
      // Positions for the drive are *additional* to the specified canonical
      // cuts. In reverse it is the old merge which needs early warning.
      stations.push({label:"warning",progress:split-Math.min(split*.6,68)},
        {label:"enter",progress:split+20},
        {label:"outlet",progress:split+span*exitFraction-6},
        {label:"rejoin",progress:merge+6});
      const done=new Set();
      let previous=-Infinity,jumping=false,apex=false,landed=false;
      for(let i=1;i<=360||shots==="drive";++i) {
        if(race.finished||i>t.finishDistance*24)break;
        const input=R.pilot(race,b,path==="auto"?undefined:path);
        race.step(dt,input,R.weather.at(weather,race.time+3));
        if(charge)charge.advance(race,stats,dt,notifications);
        if(i%4&&!race.finished)continue;
        setClock(race.time+3,4*dt);
        if(i===180||i===360) capture(i===180?"lead":"three",reverse?"C02":"H01");
        if(shots==="drive") {
          if(jumping&&b.jumpVelocity<=0&&!apex) {apex=true;capture("apex");}
          if(apex&&b.jump<=0&&!landed){landed=true;capture("landing");}
          if(b.jump>.8)jumping=true;
          for(const row of stations)if(previous<row.progress&&b.progress>=row.progress&&!done.has(row.label)) {
            done.add(row.label);
            if(row.edgeId==="B"&&b.edgeId!=="B") {
              if(path==="B")throw Error("Not on B at "+row.label);
              continue;
            }
            capture(row.label);
          }
          for(const a of race.route.active) if(a.state==="active"&&a.ratio>=.31&&!done.has("event"+a.id)){
            done.add("event"+a.id);
            capture("event"+a.id,a.id);
          }
          if(race.finished)capture("finish");
          previous=b.progress;
        }
      }
      if(shots==="drive"&&(!race.finished||!race.knockout&&path!=="auto"&&b.lapPath!==path))
        throw Error(t.id+" rendered drive did not finish on "+path);
    }
    if(tiles) {
      const strip=document.createElement("canvas");
      strip.width=tiles.canvas.width;
      strip.height=result.at(-1).crop[1]+result.at(-1).crop[3];
      strip.getContext("2d").drawImage(tiles.canvas,0,0);
      result[0].image=strip.toDataURL("image/jpeg",options.jpeg/100).split(",")[1];
    }
    return result;
  } finally {R.staging=staging;}
}
export async function run(options) {
  const {all,modes,levels,directions,variants,skies,profiles,vehicle,seed,canvas,reduced,paths,out,shots}=options;
  const digest=createHash("sha256");
  for(const name of [...sources,"src/app.js","index.html","tools/venues/frames.mjs","tools/venues/browser.mjs"])
    digest.update(name).update(readFileSync(name));
  const images=digest.digest("hex").slice(0,20);
  const browser=await play();
  const dir=out+"/frames";
  mkdirSync(dir,{recursive:true});
  try {
    const {page,info,check,context}=await game(browser,options);
    const manifest=dir+"/index.jsonl",device=dir+"/device.json";
    const environment={...info,images,revision,shots,equipped:options.equipped,scale:options.scale,jpeg:options.jpeg,tile:options.tile,seed,reduced};
    const finished=new Map();
    const prefix=cfg=>[cfg.trackId,cfg.direction,cfg.difficulty,cfg.variant,cfg.weather,cfg.mode,cfg.profile,cfg.path,
      ...(cfg.vehicle?[cfg.vehicle]:[])].join("-");
    if(options.resume&&existsSync(manifest)) {
      if(JSON.stringify(environment)!==readFileSync(device,"utf8"))throw Error("Sources or device changed, use a fresh --tag");
      const retained=[];
      for(const row of lines(manifest).rows){
        if(!row.frames.length||row.frames.some(f=>!existsSync(dir+"/"+f.file)||
          f.gray&&!existsSync(dir+"/"+f.gray.file)))continue;
        finished.set(prefix(row),row);
        retained.push(JSON.stringify(row)+"\n");
      }
      publish(manifest,retained.join(""));
    }else{
      if(existsSync(manifest))throw Error("Keep these frames under their own tag or resume");
      publish(device,JSON.stringify(environment));
      publish(manifest,"");
    }
    console.log(info.backend,info.gpu);
    let count=0,miss=0,reused=0;
    for(const trackId of all) for(const difficulty of levels) for(const direction of directions)
      for(const variant of variants) for(const weather of skies) for(const mode of modes)
        for(const profile of profiles) for(const path of shots==="drive"?paths:["auto"]) {
          if(variant==="sprint"&&(!R.venues.get(trackId).sprint||!["trial","single"].includes(mode)))continue;
          const config={trackId,difficulty,direction,variant,weather,mode,vehicle,seed,profile,canvas,reduced,path,shots,
            scale:options.scale,jpeg:options.jpeg,tile:options.tile};
          const name=prefix(config);
          if(finished.has(name)){
            const row=finished.get(name);
            count+=row.frames.length;
            if(!row.visible)miss++;
            reused++;
            continue;
          }
          const kit=options.equipped?loadout(R,vehicle,difficulty):null;
          if(kit) config.kit=kit;
          const rows=await page.evaluate(sample,config);
          check();
          const stats=[];
          for(const row of rows) {
            row.file=name+"-"+(row.crop?"strip":row.label)+".jpg";
            if(row.image)publish(dir+"/"+row.file,Buffer.from(row.image,"base64"));
            delete row.image;count++;
            if(row.gray) {
              const key=name+"-"+row.label+".luma";
              publish(dir+"/"+key,Buffer.concat(["mask","tone","horizon"].map(k=>Buffer.from(row.gray[k],"base64"))));
              row.gray={file:key,width:row.gray.width,height:row.gray.height};
            }
            if(row.target&&(row.target.endsWith("/H01")||row.target.endsWith("/C02")))stats.push(row.core);
          }
          // A flyover alone cannot identify the course in reduced motion.
          // Require the landmark in the actual riding view in the first
          // three seconds. The nine fixed station shots only include grid.
          const seen=stats.length?Math.max(...(shots==="stations"?stats:stats.slice(1))):null;
          const visible=seen==null||seen>=6;
          if(!visible)miss++;
          const finish=rows.find(f=>f.label==="finish");
          if(shots==="drive"&&!finish)throw Error(name+" missing finish frame");
          append(manifest,JSON.stringify({...config,visible,frames:rows})+"\n");
          console.log(name,stats.join(","),visible?"":"NOT VISIBLE");
        }
    await context.close();
    if(!count)throw Error("No matching frames");
    console.log({count,miss,reused});
    if(miss)process.exitCode=1;
  } finally {await browser.close();}
}
