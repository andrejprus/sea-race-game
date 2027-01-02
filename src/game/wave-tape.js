"use strict";

// Bounded replay stream. Store wind response, mooring poses and packet
// births, never a mesh. Backward seeking uses a separate surface and pool.
SeaRace.WaveTape = (() => {
  const kinds = ["wake","bow","landing","impact","reflected"];
  const stride=22;
  const level=x=>Math.round(15*SeaRace.math.clamp(x||0));
  const packed=(a,b)=>level(a)|(level(b)<<4);
  class Tape {
    constructor(history, race) {
      this.size = history.size;
      this.channels = 7+3*(race.track.ramps?.length ?? 0)+race.water.regions.length;
      const {wake_wave_lifetime,impact_wave_lifetime,reflected_wave_lifetime}=race.water.config;
      this.preroll = Math.max(wake_wave_lifetime,impact_wave_lifetime,reflected_wave_lifetime||0);
      this.limits = new Array(race.water.exposed.length);
      this.frames = new Float32Array(this.size*this.channels);
      this.racers = race.racers.length;
      this.jets = new Uint16Array(this.size*this.racers*2);
      this.rails = new Uint8Array(this.size*this.racers*3);
      this.events = new Float32Array(4096*stride);
      this.count = 0;
      const water = race.water;
      water.local.onAdd = w => this.packet(w);
      water.onEffect = event => (this.effects ??= new SeaRace.water.WaterEffects(1024)).push(event);
      this.capture(0,race);
    }
    packet(w) {
      let i = (this.count++ % (this.events.length/stride))*stride;
      const a = this.events;
      a[i++]=w.x; a[i++]=w.z; a[i++]=w.t;
      a[i++]=w.amplitude; a[i++]=w.wavelength;
      a[i++]=w.fx; a[i++]=w.fz; a[i++]=kinds.indexOf(w.wave_type);
      a[i++]=w.rail; a[i++]=w.half; a[i++]=w.owner; a[i++]=w.wave_phase; a[i++]=w.delay;
      // Reconstruct from emission conditions even after the rider or
      // weather has changed. Only scalar packet data enters the tape.
      a[i++]=w.cx; a[i++]=w.cz; a[i++]=w.asymmetry; a[i++]=w.jet;
      a[i++]=w.decay; a[i++]=w.depth; a[i++]=w.eddyLife; a[i++]=w.wave_lifetime;
      a[i]=w.jetAngle;
    }
    capture(tick,race) {
      const w=race.water, a=this.frames, slot=tick%this.size;
      let i=slot*this.channels;
      a[i++]=w.amount; a[i++]=w.windX; a[i++]=w.windZ;
      a[i++]=w.currentX; a[i++]=w.currentZ;
      a[i++]=w.shiftX; a[i++]=w.shiftZ;
      for (const p of race.track.ramps || []) {
        const f=w.moorings?.get(p);
        a[i++]=f?.y ?? 0;
        a[i++]=f?.pitch ?? 0;
        a[i++]=f?.roll ?? 0;
      }
      for(let n=0;n<w.regions.length;n++)a[i++]=w.regions[n].amount||0;
      for(let n=0;n<w.exposed.length;n++){
        const f=w.exposed[n], width=f.components.length+1;
        if(!f.limited && !this.limits[n])continue;
        const levels=this.limits[n]??=new Float32Array(this.size*width);
        let at=slot*width;
        levels[at++]=+f.limited;
        if(f.limited)for(let k=0;k<f.components.length;k++)levels[at++]=f.components[k].level;
      }
      i=slot*this.racers*2;
      let r=slot*this.racers*3;
      for (const b of race.racers) {
        this.jets[i++]=Math.round((b.wakeSpeed || 0)*4096);
        this.jets[i++]=Math.round((b.landingSpeed || 0)*4096);
        const m=b.body;
        this.rails[r++]=packed(m.portWet,m.starboardWet);
        this.rails[r++]=packed(m.noseWet,m.sternWet);
        this.rails[r++]=packed(m.dynamicSupport,m.slamForce*m.inverse/m.gravity);
      }
    }
    // A round clip owns only its interval of the rolling history.
    clip(clip,extract) {
      const out=Object.create(Tape.prototype);
      out.channels=this.channels;
      out.preroll=this.preroll;
      out.racers=this.racers;
      out.size=clip.size;
      out.frames=extract(this.frames,this.channels);
      out.limits=this.limits.map(levels=>extract(levels,levels.length/this.size));
      out.jets=extract(this.jets,this.racers*2);
      out.rails=extract(this.rails,this.racers*3);
      out.events=this.range(clip.origin*SeaRace.pacing.tick+3,clip.end+3);
      out.effects=this.effects?.range(clip.origin*SeaRace.pacing.tick+3,clip.end+3);
      out.count=out.events.length/stride;
      return out;
    }
    range(start,end) {
      const packets=[], a=this.events, n=a.length/stride;
      for (let j=Math.max(0,this.count-n);j<this.count;j++) {
        const i=(j%n)*stride;
        if (a[i+2]>=start-this.preroll && a[i+2]<=end+.0001) packets.push(i);
      }
      // A reflected packet can be born partway through a time step.
      packets.sort((i,j)=>a[i+2]-a[j+2]);
      const list=new Float32Array(packets.length*stride);
      for (let j=0;j<packets.length;j++) list.set(a.subarray(packets[j],packets[j]+stride),j*stride);
      return list;
    }
  }

  class Reader {
    constructor(session,history) {
      this.record=history.waves;
      this.origin=history.origin;
      this.start=history.start;
      this.track=session.track;
      // Standalone wave recordings can be read without a live race.
      this.log=session.race?.route;
      this.field=SeaRace.water.create(this.track,{...session.waterOptions,
        water_density:session.player.body.water_density, water_gravity:session.player.body.gravity});
      this.field.local.playback=true;
      this.field.moorings=new Map();
      for (const p of this.track.ramps || [])
        this.field.moorings.set(p,{v:0,pitchRate:0,rollRate:0,step:SeaRace.pacing.tick});
      const start=Math.max(history.origin*SeaRace.pacing.tick,history.end-(history.size-1)*SeaRace.pacing.tick)+3;
      this.list=this.record.range(start,history.end+3);
      this.effects=this.record.effects?.range(start,history.end+3);
      this.weather={regions:new Float64Array(this.field.regions.length)};
      this.last=Math.round(history.end/SeaRace.pacing.tick)-this.origin;
      this.first=Math.max(0,this.last-this.record.size+1);
      this.bracket={step:SeaRace.pacing.tick};
      // Cache two endpoints per reader, independent of recording length.
      this.frames=Array.from({length:2},()=>({
        tick:-1, levels:this.field.exposed.map(f=>new Float64Array(f.components.length)),
      }));
      this.seek();
    }
    seek() {
      this.field.local.update(-1);
      this.field.effects=null;
      this.nextEffect=0;
      this.offset=0;
    }
    levels(tick) {
      const frame=this.frames[tick%2];
      if(frame.tick===tick)return frame.levels;
      const tape=this.record,a=tape.frames,slot=tick%tape.size,at=slot*tape.channels;
      const regions=this.weather.regions;
      for(let q=0;q<regions.length;q++)regions[q]=a[at+tape.channels-regions.length+q];
      this.field.replayLevels(a[at],a[at+1],a[at+2],regions,frame.levels);
      for(let q=0;q<tape.limits.length;q++){
        const levels=tape.limits[q];
        if(!levels)continue;
        const values=frame.levels[q],index=slot*(values.length+1);
        if(levels[index])for(let i=0;i<values.length;i++)values[i]=levels[index+i+1];
      }
      frame.tick=tick;
      return frame.levels;
    }
    read(time,racers) {
      const tape=this.record, a=tape.frames, t=time+3, w=this.field;
      const slot=SeaRace.math.clamp(time/SeaRace.pacing.tick-this.origin,this.first,this.last);
      const n=Math.floor(slot+1e-7), j=n%tape.size;
      const k=(n+1)%tape.size;
      const alpha=slot-n>1e-7?slot-n:0;
      // At a recorded tick the simulation reports the derivative of the
      // step just completed. Between ticks use the enclosing interval.
      const end=alpha?n+1:n, pair=this.bracket;
      pair.left=this.levels(Math.max(this.first,end-1));
      pair.right=this.levels(end);
      pair.alpha=alpha||1;
      const get=i=>a[j*tape.channels+i]+alpha*(a[k*tape.channels+i]-a[j*tape.channels+i]);
      const weather=this.weather;
      weather.wave=Math.pow(get(0),2/3);
      weather.windX=get(1); weather.windZ=get(2);
      weather.currentX=get(3); weather.currentZ=get(4);
      weather.shiftX=get(5); weather.shiftZ=get(6);
      const regions=weather.regions;
      for(let q=0;q<regions.length;q++)regions[q]=get(tape.channels-regions.length+q);
      w.update(t,0,weather,pair);
      let i=7;
      for (const f of w.moorings.values()) {
        f.time=t;
        f.y=get(i++); f.pitch=get(i++); f.roll=get(i++);
      }
      if(this.effects){
        const target=w.effects??=new SeaRace.water.WaterEffects(48);
        while(this.nextEffect<this.effects.count){
          const event=this.effects.at(this.nextEffect);
          if(event.t>t+.00003)break;
          this.nextEffect++;
          if(event.t>=t-1.4)target.push(event);
        }
      }
      const events=this.list;
      while(this.offset<events.length && events[this.offset+2] <= t+.00003) {
        const o=this.offset; this.offset+=stride;
        const type=kinds[events[o+7]];
        if (events[o+2]<=t-events[o+20]) continue;
        const p=w.local.add(events[o],events[o+1],events[o+2],events[o+3],events[o+4],events[o+5],events[o+6],
          type,events[o+8],events[o+9],events[o+10],events[o+11],events[o+12],events[o+13],
          events[o+14],events[o+15],events[o+16],events[o+17],events[o+18],events[o+19],events[o+21]);
        if (p?.type==="landing") {
          let nearest=Infinity, rider;
          for (const b of racers) {
            const d=(b.x-p.x)**2+(b.z-p.z)**2;
            if(d<nearest){nearest=d;rider=b;}
          }
          if (nearest<9) {
            const e=rider.entry ??= {};
            e.x=p.x; e.z=p.z; e.y=w.height(p.x,p.z,t);
          }
        }
      }
      for (const b of racers) {
        b.water=w;
        w.sample(b.x,b.z,t,b.surface ??= {});
        const offset=(j*tape.racers+b.id)*2;
        b.wakeSpeed=tape.jets[offset]/4096;
        b.landingSpeed=tape.jets[offset+1]/4096;
        const state=b.railState??={}, r=(j*tape.racers+b.id)*3, rail=tape.rails;
        state.portWet=(rail[r]&15)/15; state.starboardWet=(rail[r]>>4)/15;
        state.noseWet=(rail[r+1]&15)/15; state.sternWet=(rail[r+1]>>4)/15;
        state.dynamicSupport=(rail[r+2]&15)/15; state.slam=(rail[r+2]>>4)/15;
      }
      if(this.log) SeaRace.episodes.restore(w,this.track,this.log,time,racers);
      return w;
    }
  }
  return {Tape,Reader};
})();
