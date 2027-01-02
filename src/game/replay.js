"use strict";

SeaRace.replay = (() => {
  const { mix, deltaAngle, clamp } = SeaRace.math;
  const prefix = "sea-stack-sprint.ghost.";
  const {frequency, maxSeconds} = SeaRace.replaySea;
  // Fixed-cadence pre-graph files retain their original bounds and their
  // special case for the exact five-minute endpoint.
  const maxFrames = frequency * 300;
  const ticksPerSecond = 120, every = ticksPerSecond / frequency;
  // The final row is at the interpolated sub-tick crossing.
  function validTimeline(meta,time,count) {
    const times=meta.keyTicks;
    if(!Array.isArray(times)||times.length!==count||count<2||
       count>SeaRace.replaySea.maxFrames||times[0]!==0)return false;
    for(let i=1;i<count;i++){
      const v=times[i];
      if(!Number.isFinite(v)||(i<count-1&&!Number.isSafeInteger(v))||
        v<=times[i-1]||v-times[i-1]>every+1e-6)return false;
    }
    const finish=times.at(-1);
    if(meta.endTick!=null&&(!Number.isSafeInteger(meta.endTick)||
        meta.endTick<finish-1e-6||meta.endTick>finish+1.000001))return false;
    return Math.abs(finish-time*ticksPerSecond)<1e-6;
  }
  function position(times,seconds) {
    const tick=Math.max(0,seconds*ticksPerSecond);
    const last=times.length-1;
    if(tick>times[last]+1e-7)return times.length;
    if(tick>=times[last]-1e-7)return last;
    let a=0,b=last;
    while(b-a>1) {
      const m=(a+b)>>>1;
      if(times[m]<=tick+1e-7)a=m;
      else b=m;
    }
    return a+Math.max(0,(tick-times[a])/(times[b]-times[a]));
  }
  const stride = 10;
  const fields = [
    "x",
    "z",
    "yaw",
    "speed",
    "lean",
    "jump",
    "jumpVelocity",
    "drift",
    "slip",
    "progress",
  ];
  // Quantized bounds include plenty of margin for recoveries, a complete
  // reverse route and unwrapped yaw. Reject outliers before interpolating.
  const low = [-130000, -130000, -20000000, 0, -150, 0, -4500, 0, -15000, -2500000];
  const high = [130000, 130000, 20000000, 15000, 150, 2000, 4500, 100, 15000, 2500000];
  const maxBytes = 1024*1024;
  const maxGhosts = 16;
  function validKey(k) {
    if (typeof k !== "string" || k.length >= 96) return false;
    // Older ghosts can have an earlier distance suffix or no suffix at all.
    // Stock upgrades retain the old 4/5 digits. New builds store exhaust
    // explicitly, followed by turbo, cooling and brakes (one base-36 digit each).
    const match = /^trial\.\d{1,3}\.[01]\.[a-z]+\.1\.([a-z]+)(?:-\d{2,3})?\.\d{1,2}\.([0-9a-z]{4}(?:[1-9a-z]|[0-9a-z](?!000)[0-9a-z]{3})?)(?:\.L[1-9]\d?P[1-9]\d?[CS])?$/.exec(k);
    return !!match && Object.hasOwn(SeaRace.difficulty.names, match[1]) &&
      SeaRace.fleet.performance.every((name, i) =>
        SeaRace.fleet.validOption(name, parseInt(match[2][i] ?? "0", 36)));
  }

  function describe(key) {
    if(!validKey(key))return null;
    const [,i,dir,weather,,level,v,parts,revision]=key.split(".");
    const index=+i,vehicle=+v,difficulty=level.split("-")[0];
    const layoutVersion=revision?+revision.slice(1,revision.indexOf("P")):1;
    const physicsVersion=revision?+revision.slice(revision.indexOf("P")+1,-1):1;
    const sprint=!!revision?.endsWith("S"),legacy=!revision;
    const tuning={};
    for(const [j,key] of SeaRace.fleet.performance.entries())tuning[key]=parseInt(parts[j]||"0",36);
    const variableWeather=weather==="dynamic";
    const config={index,vehicle,mode:"trial",laps:1,reverse:dir==="1",
      weather:variableWeather?"clear":weather,variableWeather,
      difficulty,tuning,layoutVersion,physicsVersion,sprint};
    const track=SeaRace.tracks[index];
    const playable=!!track&&SeaRace.fleet.validId(vehicle)&&Object.hasOwn(SeaRace.weather.presets,config.weather)&&
      level===SeaRace.difficulty.recordId(difficulty)&&
      Object.entries(tuning).every(([name,n])=>SeaRace.fleet.validOption(name,n))&&
      (legacy||layoutVersion===SeaRace.plans.layoutVersion&&physicsVersion===SeaRace.plans.physicsVersion)&&
      (!sprint||SeaRace.venues.get(track.id)?.sprint);
    return {config,key,legacy,playable:playable&&SeaRace.profile.encodeKey(config)===key};
  }
  function header(config,race) {
    const {layoutVersion=2,physicsVersion=2,mode,reverse,weather,index,vehicle,tuning,riderMass,sprint}=config;
    const seed=race?.track?.plan?.identity.seed??config.seed??7301;
    return {format:2,trackId:SeaRace.tracks[index].id,index,layoutVersion,physicsVersion,
      generatorVersion:SeaRace.plans?.generatorVersion,mode,reverse:!!reverse,
      weather:SeaRace.forecast.variable(config)?"dynamic":weather,vehicle,
      seed,waveSeed:race?.water?.config.wave_seed??config.water?.wave_seed??seed,
      sprint:!!sprint,difficulty:config.difficulty,tuning,riderMass,
      look:config.look,weatherSeed:config.weatherSeed, laps:config.laps};
  }
  function validHeader(meta,c) {
    if(!meta || meta.format!==2)return false;
    const expected=header(c);
    for(const key of ["trackId","index","layoutVersion","physicsVersion","mode","reverse","weather","vehicle",
      "sprint","difficulty","generatorVersion"])if(meta[key]!==expected[key])return false;
    if(SeaRace.fleet.performanceKey(meta.tuning)!==SeaRace.fleet.performanceKey(c.tuning))return false;
    for(const n of [meta.seed,meta.waveSeed])if(!Number.isSafeInteger(n)||n<0||n>0xffffffff)return false;
    if (meta.laps!=null && meta.laps!==c.laps) return false;
    if (meta.riderMass!=null && (!Number.isFinite(meta.riderMass)||meta.riderMass<1||meta.riderMass>500)) return false;
    for(const name of ["decisions","episodes","changes"]){
      const log=meta[name];
      if(log==null) continue;
      if(!Array.isArray(log)||log.length>2048)return false;
      let previous=0;
      for(const row of log) {
        if(!Number.isInteger(row?.tick)||row.tick<previous||row.tick>maxSeconds*ticksPerSecond||
           meta.endTick!=null&&row.tick>meta.endTick)return false;
        if(name==="decisions") {
          if(!["B","M"].includes(row.edgeId)||row.rider!==0)return false;
          if(row.recovery!=null&&(!Number.isFinite(row.recovery)||Math.abs(row.recovery)>25000))return false;
        }
        if(row.lap!=null&&(!Number.isInteger(row.lap)||row.lap<1||row.lap>9))return false;
        if(name==="changes"&&(typeof row.open!=="boolean"||
           row.entryOpen!=null&&typeof row.entryOpen!=="boolean"))return false;
        if(name==="episodes") {
          if(typeof row.id!=="string"||!row.id||row.id.length>64)return false;
          if(row.id==="hoist") {
            if(meta.trackId!=="industrial"||!Number.isFinite(row.weight)||row.weight<0||row.weight>1||
               row.held!=null&&typeof row.held!=="boolean")return false;
          } else if(!["warning","active","fade","cooldown","locked","sinking","ready","jet"].includes(row.state))return false;
        }
        previous=row.tick;
      }
    }
    return true;
  }
  // Quantized samples at 12 Hz keep a normal lap small. Rendering interpolates
  // both position and orientation, independently of display refresh rate.
  class Tape {
    constructor(vehicle, values = [], meta=null, poses=null) {
      this.vehicle = vehicle;
      this.values = values;
      this.meta=meta;
      this.poses=poses;
    }
    reset(player) {
      this.values.length=0;
      if(this.poses)this.poses.length=0;
      if(this.keys)this.keys.rows=0;
      if(this.meta?.keyTicks){this.meta.keyTicks.length=0;delete this.meta.endTick;}
      this.push(0,player);
    }
    start(config,race) {
      if(!race.track.plan)return;
      this.meta=header(config,race);
      this.keys=new SeaRace.replaySea.Keys(race.track.ramps.length,race.water.regions.length);
      // The race owns these bounded, append-only streams until serialization.
      this.meta.keyTicks=[];
      this.meta.decisions=race.route.decisions;
      this.meta.episodes=race.route.episodes;
      this.meta.changes=race.route.changes;
      this.poses=[];
    }
    get limitSeconds() {
      return this.meta?.keyTicks !== undefined ? maxSeconds : maxFrames / frequency;
    }
    complete(time) {
      if (!Number.isFinite(time) || time <= 0 || time > this.limitSeconds) return false;
      const count=this.values.length/stride;
      if(this.meta?.keyTicks!==undefined) {
        if(!this.keys||!this.poses||!validTimeline(this.meta,time,count))return false;
      } else if(count<2||count!==Math.min(maxFrames,Math.floor(time*frequency+1e-6)+1))return false;
      if(this.keys&&this.keys.rows!==count)return false;
      if(this.poses&&(!Array.isArray(this.poses)||this.poses.length!==count*4||
        !this.poses.every((n,i)=>Number.isInteger(n)&&(i%4?Math.abs(n)<32768:n>=0&&n<=3))))return false;
      return this.values.every(
        (v, i) => Number.isSafeInteger(v) && v >= low[i % stride] && v <= high[i % stride],
      );
    }
    push(time, player) {
      const times=this.meta?.keyTicks;
      if(times) {
        if(times.length>=SeaRace.replaySea.maxFrames||time>maxSeconds)return;
        const end=player.finishTime!=null;
        const at=end?time*ticksPerSecond:Math.round(time*ticksPerSecond);
        if(end)this.meta.endTick=player.water.route.tick;
        if(times.length&&at<=times.at(-1))return;
        // Never blend across dismount, remount, route change or a small
        // reset. Keep the 12 Hz grid aligned on either side of the change.
        const flags=(player.pathCode||0)|(player.fallen?4:0)|(player.onRamp?8:0)|(player.jump?16:0);
        if(at%every!==0&&!end&&this.flags===flags&&this.resets===player.resets)return;
        this.flags=flags;this.resets=player.resets;
        times.push(at);
      } else if (this.values.length>=maxFrames*stride||time*frequency+1e-6<this.values.length/stride)return;
      if(this.keys)this.keys.append(player.water,player.water.course,player);
      if(this.poses)this.poses.push(player.pathCode||0, Math.round(100*(player.hullY||0)),
        Math.round(1000*deltaAngle(0,player.bank||0)), Math.round(1000*deltaAngle(0,player.trim||0)));
      for (const field of fields)
        this.values.push(
          Math.round(
            (field === "jump" ? player.jump + (player.deck || 0) : player[field]) *
              (field === "yaw" ? 10000 : 100),
          ),
        );
    }
    frame(time,sea) {
      const times=this.meta?.keyTicks;
      const pos=times?position(times,time):time===maxFrames/frequency&&this.values.length===maxFrames*stride
        ? maxFrames-1 : Math.max(0,time*frequency);
      const index = Math.floor(pos) * stride;
      if (index + stride > this.values.length) return null;
      const next = Math.min(this.values.length - stride, index + stride);
      const f = pos - Math.floor(pos);
      const racer = { id: 0, vehicle: this.vehicle, impact: 0, turbo: 0, finishTime: null };
      if(times&&!this.cuts)this.cuts=new Set((this.meta.decisions??[])
        .filter(row=>row.recovery!=null).map(row=>row.tick));
      const cut=times&&this.cuts.has(times[next/stride]);
      const distant = cut ||
        Math.hypot(
          this.values[next] - this.values[index],
          this.values[next + 1] - this.values[index + 1],
        ) > 580;
      for (let i = 0; i < stride; i++) {
        const a = this.values[index + i],
          b = this.values[next + i];
        if (fields[i] === "yaw") racer.yaw = a / 10000 + deltaAngle(a / 10000, b / 10000) * (distant ? 0 : f);
        else racer[fields[i]] = mix(a, b, distant ? 0 : f) / 100;
      }
      if(this.poses){
        const i=index*4/stride,j=next*4/stride,t=distant?0:f;
        const code=this.poses[i];
        racer.pathCode=code;racer.edgeId=(code&1)?"B":"M";racer.lapPath=(code&2)?"B":"M";
        racer.hullY=mix(this.poses[i+1],this.poses[j+1],t)/100;
        for(const [field,k] of [["bank",2],["trim",3]]){
          const a=this.poses[i+k]/1000;
          racer[field]=a+t*deltaAngle(a,this.poses[j+k]/1000);
        }
      }
      racer.steer = clamp(racer.lean, -1, 1);
      if(this.keys)this.keys.sample(index/stride,f,sea,racer,distant);
      return racer;
    }
  }

  class Library {
    constructor(storage) {
      this.storage = storage;
      this.cache = new Map();
      // Ghosts the index failed to note, newest last.
      this.unlisted = [];
    }
    // The ghosts really in storage, oldest first. The index only remembers
    // their age. It can be damaged, missing or behind the stored ghosts.
    ghosts() {
      const found = new Set();
      for (let i = 0; i < this.storage.length; i++) {
        const name = this.storage.key(i);
        if (name?.startsWith(prefix) && validKey(name.slice(prefix.length)))
          found.add(name.slice(prefix.length));
      }
      let index = [];
      try {
        const text = this.storage.getItem(prefix + "index");
        if (text && text.length < 4096) index = JSON.parse(text);
      } catch {}
      const order = new Set(Array.isArray(index) ? index.filter(validKey) : []);
      // An index that names at least half as many ghosts as are stored is only
      // behind: what it misses was written after it. Without such an index a
      // ghost's age is unknown, and it goes first.
      const behind = order.size * 2 >= found.size;
      const known = [...order].filter((k) => found.has(k));
      const unknown = [...found].filter((k) => !order.has(k));
      const sorted = new Set(behind ? [...known, ...unknown] : [...unknown, ...known]);
      for (const key of this.unlisted)
        if (sorted.delete(key)) sorted.add(key);
      return [...sorted];
    }
    get(config, time) {
      if (!time) return null;
      const key = SeaRace.profile.encodeKey(config);
      const cached = this.cache.get(key);
      if (cached?.time === time && (!cached.tape.meta || validHeader(cached.tape.meta,config)))
        return cached.tape;
      try {
        const text = this.storage?.getItem(prefix + key);
        if (!text || text.length > maxBytes) return null;
        const raw = JSON.parse(text);
        if (raw?.time !== time || !Array.isArray(raw.frames)) return null;
        const old=config.layoutVersion===1;
        if(old ? raw.meta?.format>1 : !validHeader(raw.meta,config)) return null;
        const tape = new Tape(config.vehicle, raw.frames, raw.meta, raw.poses);
        if(raw.sea!=null) {
          if(old||!raw.poses)return null;
          tape.keys=SeaRace.replaySea.Keys.read(raw.sea,raw.frames.length/stride);
          if(!tape.keys)return null;
        }
        return tape.complete(time) ? tape : null;
      } catch {
        return null;
      }
    }
    hasEntries() {
      try { return !!this.storage && this.ghosts().length>0; }
      catch { return false; }
    }
    archive() {
      if(!this.storage)return [];
      try {
        return this.ghosts().reverse().map(key=>{
          const info=describe(key);
          const text=this.storage.getItem(prefix+key);
          try {
            const time=text.length<=maxBytes&&JSON.parse(text)?.time;
            const tape=info.playable&&this.get(info.config,time);
            return {...info,time:tape?time:0,playable:!!tape};
          } catch {return {...info,time:0,playable:false};}
        });
      } catch {return [];}
    }
    export(key) {
      if(!validKey(key))return null;
      try {return this.storage?.getItem(prefix+key)??null;} catch {return null;}
    }
    // Without write the ghost lasts until the page closes.
    save(config, time, tape, write = true) {
      if (!(tape instanceof Tape) || !tape.complete(time)) return false;
      const key = SeaRace.profile.encodeKey(config);
      if (!validKey(key)||config.layoutVersion===1||tape.meta&&!validHeader(tape.meta,config)) return false;
      this.cache.set(key, { time, tape });
      if (this.cache.size > 12) this.cache.delete(this.cache.keys().next().value);
      if (!this.storage || !write) return false;
      try {
        const read=this.ghosts().filter(k=>k!==key);
        // Keep previous generations out of the eviction pool. Each record
        // remains exportable under the key and exact bytes originally stored.
        const version=".L"+SeaRace.plans.layoutVersion+"P"+SeaRace.plans.physicsVersion;
        const current=k=>k.endsWith(version+"C")||k.endsWith(version+"S");
        const keys=read.filter(current), protectedKeys=read.filter(k=>!current(k));
        const data = JSON.stringify({ time, frames:tape.values,poses:tape.poses,sea:tape.keys,meta:tape.meta??header(config) });
        if(data.length>maxBytes)return false;
        const removed = [];
        // Evict old ghosts, never personal records or career progress.
        const evict = () => {
          const name = prefix + keys.shift();
          const text = this.storage.getItem(name);
          this.storage.removeItem(name);
          removed.push([name, text]);
        };
        // Write first and trim afterwards, a ghost that cannot be stored must
        // not cost an old one.
        try {
          for (;;) {
            try {
              this.storage.setItem(prefix + key, data);
              break;
            } catch (error) {
              if (error?.name !== "QuotaExceededError" || !keys.length) throw error;
              // Rewriting a stored ghost needs no space. If even that is
              // refused, eviction cannot help.
              if (!removed.length)
                this.storage.setItem(prefix + keys[0], this.storage.getItem(prefix + keys[0]));
              evict();
            }
          }
        } catch (error) {
          for (const [name, text] of removed.reverse()) this.storage.setItem(name, text);
          throw error;
        }
        while (keys.length >= maxGhosts) evict();
        // The ghost is stored even if its age cannot be noted: get() reads it
        // directly and the next save finds it among the storage keys. The index
        // is worth at most one old ghost.
        const note = () => this.storage.setItem(prefix + "index", JSON.stringify([...protectedKeys,...keys, key]));
        this.unlisted = this.unlisted.filter((k) => k !== key);
        try {
          try {
            note();
          } catch (error) {
            if (error?.name !== "QuotaExceededError" || !keys.length) throw error;
            evict();
            note();
          }
          this.unlisted = [];
        } catch {
          this.unlisted.push(key);
        }
        return true;
      } catch {
        return false;
      }
    }
  }
  return { Tape, Library, describe, validKey, header };
})();
