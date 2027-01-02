"use strict";

// The last twenty seconds keep the original 120 Hz physics and wake tape.
// At earlier times use key poses at 15 Hz. All seek operations are local
// to the player. They never call Race.step, unlock items or publish events.
SeaRace.archive = (() => {
  const { clamp,mix,deltaAngle } = SeaRace.math;
  const { tick } = SeaRace.pacing;
  const contestChannels = SeaRace.contest?.channels ?? [];
  const keys = ["x","z","vx","vz","speed","hullY","lean","steer","jump","jumpVelocity",
    "drift","slip","lane","jetOutput","boost","turbo","massSide","massForward","massRise",
    "massTuck","fallX","fallY","fallZ","fallYaw","fallAngle","fallTrim","wakeSpeed","landingSpeed",
    ...contestChannels];
  const scales = [24,24,128,128,128,700,4000,4000,1024,256,4096,128,320,4096,2048,2048,
    4096,4096,4096,4096,24,700,24,2048,2048,2048,2048,2048,
    ...contestChannels.map(() => 4096)];
  const stride=keys.length+4, page=128, angle=n=>Math.round(deltaAngle(0,n||0)*8192);
  const maxBytes=5*1024*1024;

  class Journey {
    constructor(race) {
      this.course=race.track;
      this.log=race.route;
      this.count=race.racers.length;
      this.size=0;
      this.pages=[];
      this.step=8;
      this.waterWidth=SeaRace.replaySea.width(race.track.ramps.length,race.water.regions.length);
      // Variable-time rows retain transitions between the regular 15 Hz
      // samples. Each row has an integral tick and a mask of riders that
      // may not be interpolated across this boundary.
      this.behaviour=new Uint16Array(this.count);
      this.resets=new Uint32Array(this.count);
      this.pageBytes=page*(this.count*(stride*2+8)+this.waterWidth*4+5);
      this.maxPages=Math.floor(maxBytes/(this.pageBytes*2))*2;
      this.bytes=0;
      this.push(0,race);
    }
    // Keep one sample of every pair. Prefer a cut (e.g. remount),
    // then a branch or flight transition, then the regular grid.
    shrink() {
      const n=this.count;
      for(let j=1;j<this.size/2;j++) {
        const a=this.pages[(j*2/page)|0], b=this.pages[(j/page)|0];
        const left=j*2%page,right=left+1,slot=j%page;
        const x=a.changes[left],y=a.changes[right];
        const keep=y&63 || (!x&&y)?right:left;
        b.ticks[slot]=a.ticks[keep];
        b.changes[slot]=a.changes[keep]|(keep===right?x&63:0);
        const from=keep*n,to=slot*n;
        for(let i=0;i<n;i++) {
          b.progress[to+i]=a.progress[from+i];
          b.finish[to+i]=a.finish[from+i];
          for(let k=0;k<stride;k++) b.data[(to+i)*stride+k]=a.data[(from+i)*stride+k];
        }
        const w=this.waterWidth;
        for(let k=0;k<w;k++) b.sea[slot*w+k]=a.sea[keep*w+k];
      }
      this.step*=2; this.size>>=1; this.pages.length>>=1; this.bytes>>=1;
    }
    reset(race) {
      this.pages.length=0;
      this.step=8;
      this.size=this.bytes=0;
      this.push(0,race);
    }
    push(at,race) {
      let changes=0;
      for(const r of race.racers) {
        const flags=(r.lap<<6)|(r.committed?32:0)|(r.onRamp?16:0)|(r.jump?8:0)|(r.fallen?4:0)|r.pathCode;
        if(flags!==this.behaviour[r.id])changes|=64;
        if((r.resets||0)!==this.resets[r.id]||((flags^this.behaviour[r.id])&4))
          changes|=1<<r.id;
        this.behaviour[r.id]=flags;
        this.resets[r.id]=r.resets||0;
      }
      if(!changes&&at%this.step!==0)return;
      if(!(this.size%page)) {
        const n=page*this.count;
        if(this.pages.length>=this.maxPages)this.shrink();
        this.pages.push({data:new Int16Array(n*stride),progress:new Float32Array(n),
          finish:new Float32Array(n),sea:new Float32Array(page*this.waterWidth),
          ticks:new Uint32Array(page),changes:new Uint8Array(page)});
        this.bytes+=this.pageBytes;
      }
      const q=this.pages[(this.size/page)|0], row=this.size++%page, w=race.water;
      q.ticks[row]=at;
      q.changes[row]=changes;
      SeaRace.replaySea.capture(w,this.course,q.sea,row*this.waterWidth);
      let j=row*this.count;
      for(const b of race.racers) {
        const d=q.data;
        let f=j*stride;
        for(let k=0;k<keys.length;k++)d[f++]=clamp(Math.round((b[keys[k]]||0)*scales[k]),-32768,32767);
        d[f++]=angle(b.yaw);d[f++]=angle(b.bank);d[f++]=angle(b.trim);
        d[f]=(b.lap<<5)|(b.onRamp?16:0)|(b.committed?8:0)|(b.fallen?4:0)|b.pathCode;
        q.progress[j]=b.progress;q.finish[j++]=b.finishTime??-1;
      }
    }
    sample(seconds,racers,sea) {
      const at=Math.max(0,seconds/tick);
      let n=0,hi=this.size;
      while(n+1<hi) {
        const m=(n+hi)>>>1;
        if(this.pages[(m/page)|0].ticks[m%page]<=at+1e-8)n=m;
        else hi=m;
      }
      const next=Math.min(n+1,this.size-1);
      const a=this.pages[(n/page)|0],b=this.pages[(next/page)|0];
      const i=n%page,j=next%page,span=b.ticks[j]-a.ticks[i];
      const fraction=span?clamp((at-a.ticks[i])/span,0,1):0;
      const w=this.waterWidth;
      for(let k=0;k<w;k++)sea[k]=mix(a.sea[i*w+k],b.sea[j*w+k],fraction);
      const u=a.data,v=b.data;
      for(const r of racers) {
        const left=i*this.count+r.id,right=j*this.count+r.id, ai=left*stride,bi=right*stride;
        const x=ai+keys.length,y=bi+keys.length;
        const code=u[x+3];
        const reset=(b.changes[j]&(1<<r.id))||((code^v[y+3])&4)||
          Math.abs(b.progress[right]-a.progress[left])>110*span*tick;
        const weight=reset?0:fraction;
        for(let k=0;k<keys.length;k++) r[keys[k]]=mix(u[ai+k],v[bi+k],weight)/scales[k];
        SeaRace.pacing.orientation(r,u[x]/8192,u[x+1]/8192,u[x+2]/8192,
          v[y]/8192,v[y+1]/8192,v[y+2]/8192,weight);
        r.progress=mix(a.progress[left],b.progress[right],weight);
        r.finishTime=a.finish[left]<0?null:a.finish[left];
        r.lap=(code&65535)>>>5;
        r.onRamp=!!(code&16);
        r.committed=!!(code&8);
        r.fallen=(code&4)?1:0;
        r.edgeId=code&1?"B":"M";r.lapPath=code&2?"B":"M";
        SeaRace.routes.station(r,this.course);
      }
    }
  }

  // Beyond the exact twenty-second window the file contains only poses
  // and a current. Rebuild the old streaks from those keys at 5 Hz, without
  // stepping the race or simulating 30 seconds of droplets on every seek.
  class RecordedFoam {
    constructor(show) {
      this.poses = show.live ? show.racers.map(r => ({id:r.id})) : [{}];
      this.sea = new Float64Array(show.sea.length);
      this.field = new SeaRace.FoamField(this.poses.length, 0);
      this.cursor = -1;
      this.point = {port:{load:1},starboard:{load:1},segment:0};
    }
    at(show,time) {
      const {poses,sea,field,point} = this;
      const slot = Math.floor(time*5+1e-6);
      if (slot < this.cursor || slot-this.cursor > field.rows) {
        field.data.fill(0);
        field.last = -1;
        this.cursor = Math.max(-1,slot-field.rows);
      }
      while (this.cursor < slot) {
        const s = (++this.cursor)/5;
        field.begin(s+3);
        if (show.live) show.tape.sample(s,poses,sea);
        else poses[0] = show.tape.frame(s,sea);
        const weather = SeaRace.forecast.at(show.session.climate,s);
        point.currentX = sea[1] ?? weather.streamX ?? 0;
        point.currentZ = sea[2] ?? weather.streamZ ?? 0;
        for (const b of poses) {
          if (!b || b.finishTime != null || b.jump>0 || b.onRamp || b.deck>.094 || !(b.speed>1.6)) continue;
          point.x = b.x;
          point.z = b.z;
          point.drive = b.jetOutput ?? clamp(b.speed/18);
          point.power = clamp((b.speed-1.6)/23);
          point.slide = clamp(b.lean || 0,-1,1);
          point.churn = .15*Math.abs(point.slide);
          point.froth = point.power * (b.wakeSpeed ?? clamp(b.speed/28));
          field.record(b,point,weather);
        }
      }
      return field;
    }
  }

  class Showcase {
    constructor(session,source,duration) {
      this.session=session;
      this.tape=source;
      this.history=session.history;
      this.course=session.track;
      this.sea=new Float64Array(source.waterWidth??source.keys?.sea??0);
      this.racers=this.history.source.map(b=>({...b,surface:{}}));
      this.live=source instanceof Journey;
      this.log=this.live?source.log:source.meta;
      this.water=SeaRace.water.create(this.course,session.waterOptions);
      this.water.local.playback=true;
      this.wake=new SeaRace.WakeSystem(1024);
      this.foam=new RecordedFoam(this);
      this.braid=new SeaRace.Braid(true);
      this.start=0;
      this.end=duration;
      this.cursor=null;
      this.time=this.live?duration:0;
      this.rate=this.live?.5:1;
      this.playing=false;
      if(this.live)this.exact=new SeaRace.highlights.Playback(session);
    }
    seek(seconds) {
      this.time=clamp(seconds,0,this.end);
      this.playing=false;
    }
    toggle() {
      if(this.end<=0)return;
      if(!this.playing&&this.time>=this.end)this.time=0;
      this.playing=!this.playing;
    }
    snapshot(seconds) {
      const t=seconds+3,racers=this.racers,w=this.water;
      const weather=SeaRace.forecast.at(this.session.climate,seconds);
      if(this.live) {
        const h=this.sea;
        this.tape.sample(seconds,racers,h);
        SeaRace.replaySea.apply(w,t,this.course,h);
      } else {
        const b=racers[0],frame=this.tape.frame(seconds,this.sea);
        if(!frame)throw Error("Missing replay keyframe");
        Object.assign(b,frame);
        b.lap=1;
        if(this.course.plan) {
          // Stored trial tapes contain the path and position, not lane or hull width.
          const p=this.course.routePath(b.edgeId,b.progress);
          b.lane=(b.x-p.x)*p.rx+(b.z-p.z)*p.rz;
          b.committed=b.lapPath==="B" ||
            (b.edgeId==="M" && SeaRace.routes.pastMouth(this.course.branch,b.progress));
          SeaRace.routes.station(b,this.course);
        }
        if(this.tape.keys)SeaRace.replaySea.apply(w,t,this.course,this.sea);
        else {
          b.vx=Math.sin(b.yaw)*b.speed;
          b.vz=Math.cos(b.yaw)*b.speed;
          b.wakeSpeed=clamp(b.speed/28);
          b.jetOutput=clamp(b.speed/18);
          const c=w.config.current_velocity;
          w.update(t,0,{...weather,currentX:c.x+(weather.streamX||0),currentZ:c.z+(weather.streamZ||0)});
          if(!this.tape.poses)b.hullY=w.height(b.x,b.z,t)+b.jump;
          SeaRace.ramps.update(this.course,w,t,0);
        }
      }
      // The race clock stops at the hull's sub-tick crossing, after the
      // world (hoist, traffic, decks) has taken its final fixed step.
      const clock=seconds===this.end&&this.log?.endTick!=null?this.log.endTick*tick:seconds;
      SeaRace.episodes?.restore(w,this.course,this.log,clock,racers);
      for(const r of racers){
        r.water=w;
        w.sample(r.x,r.z,t,r.surface);
      }
      return weather;
    }
    at(dt,focus=0) {
      const previous=this.time;
      if(this.playing) {
        this.time=Math.min(this.end,this.time+dt*this.rate);
        if(this.time>=this.end)this.playing=false;
      }
      const time=this.previous=this.time;
      if(this.exact && time>=this.history.start) {
        this.cursor=null;
        this.exact.seek(time===this.end?this.exact.end:time);
        const frame=this.exact.at(0,focus);
        frame.motionDt=time-previous;
        return frame;
      }
      // Rebuild at most one wake lifetime, from the keyframes immediately
      // before the selected time. The same seek never accumulates foam.
      const cursor=Math.floor(time*30+1e-7);
      if(this.cursor===null||cursor<this.cursor||cursor-this.cursor>16||focus!==this.wake.focus) {
        this.wake.clear(focus,true);this.braid.reset();
        this.cursor=Math.max(0,cursor-96);
      }
      while(this.cursor<cursor) {
        const s=(++this.cursor)/30;
        this.wake.update(this.racers,s+3,1/30,this.snapshot(s));
      }
      this.wake.playbackFoam=this.foam.at(this,time);
      return {t:time+3,mode:"reel",weather:this.snapshot(time),racers:this.racers,water:this.water,
        motionDt:Math.max(0,time-previous),replayWake:this.wake,braid:this.braid,countdown:0};
    }
  }

  function open(app,entry) {
    if(!entry?.playable)return false;
    const tape=app.library.get(entry.config,entry.time);
    if(!tape)return false;
    const meta=tape.meta;
    const c={...app.profile.configure(entry.config),...entry.config};
    c.look=SeaRace.customize.appearance(c.vehicle,meta?.look);
    if(!entry.legacy) {
      c.seed=meta.seed;c.water={wave_seed:meta.waveSeed};
      c.riderMass=meta.riderMass??c.riderMass;
    }
    const session=new SeaRace.Session(c,app.profile,app.library,app.wake);
    if(tape.keys&&(tape.keys.regions!==session.race.water.regions.length||
      tape.keys.ramps!==session.track.ramps.length))return false;
    session.paused=true;
    session.archive=new Showcase(session,tape,entry.time);
    session.archive.playing=!app.reduced;
    app.session=session;
    return true;
  }
  function download(app,entry) {
    if(!entry)return false;
    const raw=app.library.export(entry.key);
    if(raw==null)return false;
    const name="sea-"+entry.key+".json";
    if(globalThis.SeaArchive?.exportReplay) return globalThis.SeaArchive.exportReplay(name,raw);
    const a=document.createElement("a");
    try {
      a.download=name;
      a.href=URL.createObjectURL(new Blob([raw],{type:"application/json"}));
      document.body.append(a);
      a.click();
      return true;
    } catch {return false;}
    finally {
      a.remove();
      if(a.href)setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    }
  }
  return Object.freeze({Journey,Showcase,open,download});
})();
