"use strict";

// Optical footprints use the same metre frame and wave phase as hydrograph.
// Four cells at most (approach, M, B, exit). Culling is purely visual.
SeaRace.flow = (()=>{
  const {smooth}=SeaRace.channels;
  const {clamp}=SeaRace.math;
  const types=Object.freeze({
    flow:0,tide:0,lock:0,gust:0,jet:0,
    shelf:1,floe:2,oil:3,weed:4,swirl:5,vent:6,mist:6,curtain:6,foam:6,
    surge:7,swell:7,chop:7,wave:7,wake:8
  });
  const ink=new WeakMap();
  function prepare(water,b) {
    if(!water?.basin||!water.venueEffects)return null;
    const set=water.basin.actions;
    let v=ink.get(water);
    if(!v) {
      v={count:0,cells:set.map((a,i)=>({
        a,kind:types[a.kind],shape:"fieldShape["+i+"]",frame:"fieldOrigin["+i+"]",
        vector:"fieldVector["+i+"]",phase:0,wave:0,scale:0
      })),list:new Array(set.length)};
      ink.set(water,v);
    }
    const t=water.time;
    v.count=0;
    for(const c of v.cells) {
      const a=c.a;
      if((a.x-b.x)**2+(a.z-b.z)**2>(a.range+178)**2)continue;
      const phase=t*a.frequency+a.phase;
      const pulse=.5+.5*Math.sin(phase);
      c.scale=1;
      c.wave=a.k;
      c.phase=phase;
      if(c.kind===0) {
        // Integrate speed, so a tide reverses without sliding a texture
        // backwards through the instant of zero velocity.
        const tide=a.kind==="tide",gust=a.kind==="gust",jet=a.kind==="jet";
        const mean=tide?.1:gust?.64:jet?.44:.81;
        const amp=tide?.9:gust?.36:jet?.44:.19;
        c.phase=a.strength*(mean*t-amp*Math.cos(phase)/Math.max(.15,a.frequency));
        c.scale=jet?.14+.86*smooth((pulse-.4)*2.5):
          tide?.14+.86*Math.abs(1.8*pulse-.8):mean+amp*Math.sin(phase);
      }else if(c.kind===5) {
        c.wave=Math.sign(a.angle);
        c.phase=t*a.strength*.22;
      }else if(c.kind===6) {
        c.scale=a.kind==="vent"?.16+.84*smooth((pulse-.38)/.52):
          a.kind==="foam"?a.strength:a.kind==="mist"?.64+.36*pulse:1;
      }else if(a.kind==="surge") c.scale=.5+.5*pulse;
      v.list[v.count++]=c;
    }
    return v.count?v:null;
  }

  function uniforms(program,v) {
    program.int("fieldCount",v?.count??0);
    if(!v)return;
    for(let i=0;i<v.count;i++) {
      const {a,kind,phase,wave,scale}=v.list[i],key=v.cells[i];
      program.vec4(key.frame,a.x,a.z,a.rx,a.rz);
      program.vec4(key.shape,1/a.width,1/a.length,kind,scale);
      program.vec4(key.vector,a.ux,a.uz,wave,phase);
    }
  }

  // Software path uses the same footprint and phase. Avoid allocations or
  // extra water samples in the inner loop of the rasterizer.
  function color(v,x,z,pixel,visibility,light,grain) {
    let r=pixel&255,g=pixel>>8&255,b=pixel>>16&255;
    for(let i=0;i<v.count;i++){
      const c=v.list[i],a=c.a;
      const dx=x-a.x,dz=z-a.z;
      if(Math.abs(dx)>=a.range||Math.abs(dz)>=a.range)continue;
      const u=(dx*a.rx+dz*a.rz)/a.width,f=(dx*a.fx+dz*a.fz)/a.length;
      const d=u*u+f*f;
      if(d>=1)continue;
      const w=smooth((1-d)*1.65)*visibility*c.scale;
      const along=dx*a.ux+dz*a.uz,across=dz*a.ux-dx*a.uz;
      let cr=214,cg=244,cb=251,k=.35;
      switch(c.kind) {
        case 0:
          k=.075+.5*smooth((Math.sin(4*across+grain*.92)-.1)*1.5)*
            smooth((Math.cos(1.26*(along-c.phase)+across*1.65+grain)-.1)*2);
          break;
        case 1:case 2:
          if(c.kind===1) {cr=181;cg=224;cb=138;}
          k=.43+.19*grain+.21*smooth((d-.55)*4);break;
        case 3: {
          const hue=Math.sin(grain*3+along*.94+across*.42);
          cr=50+34*hue;cg=46-28*hue;cb=93+24*hue;k=.71;break;
        }
        case 4:cr=51;cg=95;cb=29;k=.58+grain*.46;break;
        case 5: k=.11+.57*smooth(1.7*(Math.cos(16*Math.sqrt(d)+
          3*(Math.atan2(dx,dz)*c.wave-c.phase)+grain)-.1));break;
        case 6:k=.29+.35*grain+.21*Math.sin(d*15-c.phase*2);break;
        default:{
          let crest=Math.sin(along*c.wave-c.phase);
          if(c.kind===8)crest+=Math.sin(across*c.wave*1.17+c.phase*.91);
          k=.06+.48*smooth((crest-.4+.38*grain)*2.1);
        }
      }
      const mix=clamp(w*k);
      r+=(cr*light-r)*mix;g+=(cg*light-g)*mix;b+=(cb*light-b)*mix;
    }
    return 0xff000000|(b<<16)|(g<<8)|r;
  }

  return Object.freeze({prepare,uniforms,color,types});
})();
