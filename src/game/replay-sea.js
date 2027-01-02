"use strict";

// Full-race keys retain the current integral and the sprung pose of each
// pontoon. Re-evaluating the wind at the seek time loses both. Channels use
// SI units, radians and normalised controls. No mesh or camera data is saved.
SeaRace.replaySea = (() => {
  const { mix, clamp } = SeaRace.math;
  const motion = {
    vx:[128,200],vz:[128,200],steer:[1024,2],turbo:[512,20],boost:[512,20],
    deck:[256,32],fallen:[1024,100],fallX:[64,3000],fallY:[256,100],fallZ:[64,3000],
    fallYaw:[2048,2000],fallAngle:[2048,2000],fallTrim:[2048,2000],jetOutput:[256,100],
    wakeSpeed:[256,100],landingSpeed:[256,100],massSide:[512,4],massForward:[512,4],
    massRise:[512,4],massTuck:[512,4],
  };
  const names=Object.keys(motion);
  // Timed layouts can take more than five minutes on displacement craft
  // in a head sea. Reserve discontinuity keys in addition to the 12 Hz grid.
  // Capacity grows on demand, the storage byte limit remains independent.
  const maxSeconds=600, frequency=12;
  const maxFrames=frequency*maxSeconds+2048;
  const width = (ramps,regions) => 7+3*ramps+regions;
  function capture(w,track,a,i=0) {
    a[i++]=w.amount;
    a[i++]=w.currentX;a[i++]=w.currentZ;
    a[i++]=w.shiftX;a[i++]=w.shiftZ;
    a[i++]=w.windX;a[i++]=w.windZ;
    for(const p of track.ramps) {
      const f=w.moorings?.get(p);
      a[i++]=f?.y??0;a[i++]=f?.pitch??0;a[i++]=f?.roll??0;
    }
    for(const region of w.regions)a[i++]=region.amount||0;
    return i;
  }
  function apply(w,t,track,a) {
    const n=7+3*track.ramps.length;
    const here=w.replayConditions??={regions:new Float64Array(w.regions.length)};
    if(n+here.regions.length!==a.length)throw Error("Replay sea layout");
    here.wave=Math.pow(Math.max(0,a[0]),2/3);
    here.currentX=a[1];here.currentZ=a[2];
    here.shiftX=a[3];here.shiftZ=a[4];
    here.windX=a[5];here.windZ=a[6];
    for(let i=0;i<here.regions.length;i++)here.regions[i]=a[n+i];
    w.update(t,0,here);
    if(!w.moorings)SeaRace.ramps.update(track,w,t,0);
    let at=7;
    for(const p of track.ramps) {
      const f=w.moorings.get(p);
      if(f) {
        f.time=t;
        f.y=a[at];f.pitch=a[at+1];f.roll=a[at+2];
      }
      at+=3;
    }
  }

  // Delta coding across adjacent frames keeps calm water cheap. Each token
  // is an unsigned variable-length integer. Even values skip unchanged
  // channels, odd values encode one signed difference. A corrupt run cannot
  // allocate beyond the validated number of rows.
  function pack(values,count,stride) {
    const bytes=[];
    const put=value=>{
      while(value>=128){bytes.push(128+(value&127));value>>>=7;}
      bytes.push(value);
    };
    let run=0;
    for(let i=0;i<count;i++){
      const delta=values[i]-(i<stride?0:values[i-stride]);
      if(!delta){run++;continue;}
      if(run){put((run-1)*2);run=0;}
      put(delta>0?4*delta-3:-4*delta-1);
    }
    if(run)put((run-1)*2);
    let text="";
    for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.slice(i,i+8192));
    return btoa(text);
  }
  function unpack(source,values,stride,limit) {
    if(typeof source!=="string"||source.length>1024*1024)return false;
    const text=atob(source);
    let index=0,i=0;
    while(index<text.length) {
      let token=0,shift=0,b;
      do {
        if(shift>28||index===text.length)return false;
        b=text.charCodeAt(index++);
        token+=(b&127)*2**shift;
        shift+=7;
      }while(b&128);
      const run=token&1?1:1+token/2;
      if(i+run>values.length)return false;
      const delta=token&1?(token&2?-(token+1)/4:(token+3)/4):0;
      for(let j=0;j<run;j++,i++){
        const v=delta+(i<stride?0:values[i-stride]);
        if(Math.abs(v)>limit[i%stride])return false;
        values[i]=v;
      }
    }
    return i===values.length;
  }

  class Keys {
    constructor(ramps,regions,capacity=256) {
      this.ramps=ramps;
      this.regions=regions;
      this.sea=width(ramps,regions);
      const units=[[4096,25],[1024,80],[1024,80],[512,30000],[512,30000],[512,80],[512,80]];
      for(let i=0;i<ramps;i++)units.push([4096,100],[8192,2],[8192,2]);
      for(let i=0;i<regions;i++)units.push([4096,40]);
      units.push(...Object.values(motion));
      this.stride=units.length;
      this.scale=Int32Array.from(units,([s])=>s);
      this.limit=Int32Array.from(units,([s,m])=>s*m);
      this.frame=new Float64Array(this.stride);
      this.rows=0;
      this.values=new Int32Array(this.stride*capacity);
    }
    append(w,track,r) {
      const j=this.rows*this.stride;
      if(this.rows>=maxFrames)return;
      if(j>=this.values.length){
        const next=new Int32Array(Math.min(maxFrames,2*this.rows)*this.stride);
        next.set(this.values);
        this.values=next;
      }
      const a=this.frame;
      let i=capture(w,track,a);
      for(const field of names)a[i++]=r[field]||0;
      for(let k=0;k<this.stride;k++)this.values[j+k]=clamp(Math.round(a[k]*this.scale[k]),-this.limit[k],this.limit[k]);
      this.rows++;
    }
    sample(frame,weight,out,boat,cut=false) {
      const i=this.stride*frame,j=this.stride*Math.min(frame+1,this.rows-1);
      const v=this.values;
      if(out)for(let k=0;k<this.sea;k++)out[k]=mix(v[i+k],v[j+k],weight)/this.scale[k];
      if(boat) {
        const f=this.sea+6;
        if(cut||!v[i+f]!==!v[j+f])weight=0;
        for(let k=this.sea;k<this.stride;k++)boat[names[k-this.sea]]=mix(v[i+k],v[j+k],weight)/this.scale[k];
      }
    }
    toJSON() {
      return {format:1,regions:this.regions,ramps:this.ramps,data:pack(this.values,this.stride*this.rows,this.stride)};
    }
    static read(raw,count) {
      if(raw?.format!==1||!Number.isInteger(raw.regions)||raw.regions<0||raw.regions>64||
         raw.ramps!==3||!Number.isInteger(count)||count<2||count>maxFrames)return null;
      const result=new Keys(raw.ramps,raw.regions,count);
      try {
        if(!unpack(raw.data,result.values,result.stride,result.limit))return null;
        result.rows=count;
        return result;
      } catch{return null;}
    }
  }
  return Object.freeze({capture,apply,width,Keys,maxFrames,maxSeconds,frequency});
})();
