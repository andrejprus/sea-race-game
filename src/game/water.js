"use strict";

(() => {
  const W=SeaRace.water, {profiles, number}=W, {clamp,mix}=SeaRace.math;
  const smooth=x=>x*x*(3-2*x);
  const known=id=>Object.hasOwn(profiles,id);
  const current=(value,fallback)=>number(value,fallback,-20,20);

  // The world-space point of a Gerstner wave is implicit. Solve X=u+Q(u)
  // using its positive definite horizontal Jacobian. Bounds on sum(qAk)
  // keep both the inverse and the final world normal single-valued.
  function invert(list,x,z,t,out) {
    let u=x,v=z;
    for(let n=0;n<10;n++){
      let a=1,b=0,d=1,rx=u-x,rz=v-z,tx=0,tz=0;
      for(let j=0;j<list.length;j++){
        const w=list[j];
        if(!w.q) continue;
        const theta=u*w.kx+v*w.kz-w.angular_frequency*t+w.wave_phase;
        const c=w.q*w.sampleA*Math.cos(theta), s=w.q*w.sampleA*Math.sin(theta);
        rx+=c*w.fx; rz+=c*w.fz;
        a-=s*w.kx*w.fx; b-=s*w.kx*w.fz; d-=s*w.kz*w.fz;
        const speed=s*w.angular_frequency+w.q*w.sampleRate*Math.cos(theta);
        tx+=speed*w.fx; tz+=speed*w.fz;
      }
      const jacobian=a*d-b*b, inv=1/jacobian;
      if(Math.abs(rx)+Math.abs(rz)<1e-9||n===9) {
        out.u=u; out.v=v; out.a=d*inv; out.b=-b*inv; out.d=a*inv;
        out.tx=tx; out.tz=tz;
        // A shrinking horizontal area concentrates bubbles at the crest.
        out.compression=Math.max(0,1-jacobian);
        return;
      }
      u-=(d*rx-b*rz)*inv; v-=(a*rz-b*rx)*inv;
    }
  }

  function build(c,p,inputs,dir,depth=c.water_depth,spread) {
    const list=Array.isArray(inputs)?inputs:W.spectrum(p,p.seed??c.wave_seed,dir,spread,c);
    const components=[];
    let steepness=0, amplitude=0, gerstner=false;
    for(let i=0;i<Math.min(32,list.length);i++){
      const w=W.component(list[i],c,depth);
      components.push(w);
      w.amplitude=Math.min(w.amplitude,w.ceiling/(1+w.group));
      w.base=w.amplitude;
      steepness+=w.amplitude*w.slopeCost;
      amplitude+=w.amplitude;
      gerstner ||= !!w.q;
    }
    const gain=Math.min(1,c.maximum_combined_wave_steepness/(steepness||1));
    for(const w of components) {
      w.base*=gain;
      w.level=w.base;
      w.change=0;
      w.modulation=Math.min(w.group,.35*c.wave_amplitude_change_rate/(w.groupRate*(w.ceiling||1)));
    }
    const field={components,gerstner,solution:{},amplitude:amplitude*gain,steepness:steepness*gain,
      maximum:inputs ? c.maximum_combined_wave_height : p.maximum,
      turbulence:inputs ? 0 : p.turbulence, foam:inputs ? 1 : p.foam, spray:inputs ? 1 : p.spray,time:0,step:0};
    field.densityG=.5*c.water_density*c.water_gravity;
    field.prepared=NaN;
    commit(field,0,0);
    return field;
  }

  // Energy-weighted heading can turn with the wind, without rotating the
  // phase fronts about a distant world origin. k and omega continue to
  // describe the dominant component for encounter-frequency diagnostics.
  function direction(s) {
    let x=0,z=0, peak=0;
    s.main=null;
    for(let i=0;i<s.components.length;i++){
      const w=s.components[i], energy=w.amplitude*w.amplitude;
      x+=w.fx*energy; z+=w.fz*energy;
      if(energy>peak){peak=energy;s.main=w}
    }
    const length=Math.sqrt(x*x+z*z);
    s.dirX=length>1e-12?x/length:s.main?.fx||0;
    s.dirZ=length>1e-12?z/length:s.main?.fz||0;
  }

  // Cache a single set of temporal coefficients for every probe of a tick
  // or render frame. A prediction must never mutate the simulation state.
  function prepare(s,t) {
    if(t===s.prepared)return;
    const age=clamp(t-s.time,-s.step,s.step);
    const moving=Math.abs(age)<s.step;
    for(let i=0;i<s.components.length;i++){
      const w=s.components[i], level=w.level+age*w.change;
      const phase=t*w.groupRate+w.groupPhase;
      const gain=w.modulation ? 1+w.modulation*Math.sin(phase) : 1;
      w.sampleA=level*gain;
      w.sampleRate=(moving?w.change*gain:0)+(w.modulation?level*w.modulation*w.groupRate*Math.cos(phase):0);
      w.offset=w.wave_phase-w.angular_frequency*t;
    }
    s.prepared=t;
  }

  function commit(s,t,step) {
    s.time=t; s.step=step; s.prepared=NaN;
    prepare(s,t);
    let sum=0,squares=0,steepness=0;
    for(let i=0;i<s.components.length;i++){
      const w=s.components[i], a=w.amplitude=w.sampleA;
      w.growth=w.sampleRate;
      w.wave_height=2*a;
      w.relative_steepness=2*a/w.wavelength;
      w.wave_steepness=a*w.wave_number;
      w.crest=a*(1+w.sharpness*.5);
      w.trough=a*(-1+w.sharpness*.5);
      w.wave_energy=s.densityG*a*a;
      sum+=a; squares+=a*a; steepness+=w.wave_steepness;
    }
    s.amplitude=sum; s.steepness=steepness;
    s.significant=Math.sqrt(8*squares);
    direction(s);
  }

  // Integrate the mean flow once, then evaluate the intrinsic spectrum
  // in its moving frame. The chain rule recovers world-space derivatives.
  function evaluate(s,x,z,t,out,shiftX,shiftZ,cx,cz) {
    const list=s.components;
    prepare(s,t);
    x-=shiftX; z-=shiftZ;
    let h=0,dx=0,dz=0,rate=0,vx=0,vz=0,phase=0,amplitude=0;
    const point=s.solution;
    let main=null;
    if(s.gerstner) {
      invert(list,x,z,t,point);
      // The forward map already differentiates q A(t) cos(theta) for
      // every Gerstner component, including the envelope's contribution.
      vx=point.tx; vz=point.tz;
    }
    for(let i=0;i<list.length;i++){
      const w=list[i];
      if(!w.sampleA&&!w.sampleRate) continue;
      let theta=(w.q?point.u:x)*w.kx+(w.q?point.v:z)*w.kz+w.offset;
      let a=w.sampleA;
      let sin;
      if(w.scripted){
        // A designer-authored incident train can be restricted both in
        // space and time, with an analytic attack, decay and smooth exit.
        const elapsed=t-w.start, px=x-w.x+cx*w.start, pz=z-w.z+cz*w.start;
        if(elapsed<=0 || (w.wave_lifetime && elapsed>=w.wave_lifetime)) continue;
        const inv=w.wave_radius?1/(w.wave_radius*w.wave_radius):0;
        const u=(px*px+pz*pz)*inv;
        if(u>=1) continue;
        const rim=1-u, rise=clamp(elapsed/w.attack);
        const tail=w.wave_lifetime?1-elapsed/w.wave_lifetime:1;
        const decay=a*Math.exp(-w.wave_decay*elapsed);
        a=decay*tail*tail*smooth(rise);
        theta=px*w.kx+pz*w.kz-w.angular_frequency*elapsed+w.wave_phase;
        sin=Math.sin(theta);
        const shape=sin+w.sharpness*(sin*sin-.5)+w.asymmetry*Math.cos(theta)**3;
        const grad=-4*inv*rim*a*shape;
        dx+=grad*px; dz+=grad*pz;
        const fade=w.wave_lifetime?2/(w.wave_lifetime-elapsed):0;
        rate+=rim*rim*shape*(decay*tail*tail*6*rise*(1-rise)/w.attack-a*(w.wave_decay+fade));
        a*=rim*rim;
      } else sin=Math.sin(theta);
      if(a>amplitude){amplitude=a;phase=theta;main=w}
      const cos=Math.cos(theta);
      const derivative=a*cos*(1+2*w.sharpness*sin-3*w.asymmetry*sin*cos);
      const shape=sin+w.sharpness*(sin*sin-.5)+w.asymmetry*cos*cos*cos;
      h+=a*shape;
      rate+=w.sampleRate*shape;
      let gx=w.kx*derivative, gz=w.kz*derivative;
      rate-=w.angular_frequency*derivative;
      if(w.q){
        gx=derivative*(point.a*w.kx+point.b*w.kz);
        gz=derivative*(point.b*w.kx+point.d*w.kz);
        rate-=gx*point.tx+gz*point.tz;
      } else {
        // Linear orbital velocity with finite-depth coth(kd) correction.
        const speed=a*sin*w.orbital;
        vx+=w.fx*speed; vz+=w.fz*speed;
      }
      dx+=gx; dz+=gz;
    }
    out.kx=main?.kx||0; out.kz=main?.kz||0; out.intrinsicOmega=main?.angular_frequency||0;
    out.omega=out.intrinsicOmega+cx*out.kx+cz*out.kz;
    out.amplitude=amplitude; out.phase=phase;
    out.dirX=main?s.dirX:0; out.dirZ=main?s.dirZ:0;
    out.height=h; out.dx=dx; out.dz=dz; out.rate=rate-cx*dx-cz*dz;
    out.vx=vx; out.vz=vz;
    out.turbulence=s.turbulence;
    out.compression=s.gerstner?point.compression:0;
    out.spray=s.spray; out.foam=s.foam;
  }

  // Limit only the last fifth of the crest budget. Analytic slopes and
  // surface velocity remain the derivatives of the rendered height.
  function limit(out,maximum) {
    if(!maximum) { out.height=out.dx=out.dz=out.rate=0; return; }
    const excess=Math.abs(out.height)-.4*maximum;
    if(excess<=0) return;
    const k=1/(1+10*excess/maximum);
    out.height=Math.sign(out.height)*(.4*maximum+excess*k);
    out.dx*=k*k; out.dz*=k*k; out.rate*=k*k;
  }

  function blend(out,other,k,gx=0,gz=0,rate=0) {
    const diff=other.height-out.height;
    out.dx=mix(out.dx,other.dx,k)+gx*diff;
    out.dz=mix(out.dz,other.dz,k)+gz*diff;
    out.rate=mix(out.rate,other.rate,k)+rate*diff;
    out.height+=k*diff;
    out.vx=mix(out.vx,other.vx,k); out.vz=mix(out.vz,other.vz,k);
    // Keep k, phase and frequency on a single dispersion branch. Blending
    // two opposed wave vectors could otherwise produce k=0 with omega>0.
    out.amplitude*=1-k;
    if(other.amplitude*k>out.amplitude||k===1){
      out.amplitude=other.amplitude*k; out.phase=other.phase;
      out.kx=other.kx; out.kz=other.kz;
      out.omega=other.omega; out.intrinsicOmega=other.intrinsicOmega;
    }
    out.dirX=mix(out.dirX,other.dirX,k); out.dirZ=mix(out.dirZ,other.dirZ,k);
    out.turbulence=mix(out.turbulence,other.turbulence,k);
    out.compression=mix(out.compression,other.compression,k);
    out.foam=mix(out.foam,other.foam,k); out.spray=mix(out.spray,other.spray,k);
  }

  // Preserve the incident frequency in the shallows. Wave energy lost
  // near the bank increases surf foam instead of raising the height cap.
  function shoal(c,base,angle,depth) {
    const list=base.components.map(w=>({
      wave_period:w.wave_period, phase:w.wave_phase, type:"shallow",
      amplitude:w.base*SeaRace.propulsion.curve(c.shallow_water_height_curve,depth/6),
      group_strength:w.group,group_duration:W.tau/w.groupRate,group_phase:w.groupPhase,
      direction:w.wave_direction+.22*Math.sin(2*(angle-w.wave_direction)), sharpness:.27,
    }));
    const field=build(c,profiles.flat,list,0,depth);
    field.maximum=Math.min(field.maximum,c.depth_breaking_ratio*depth);
    return field;
  }

  function zone(v,i,c,base) {
    const radius=number(v.radius,28,.25,1e4), angle=number(v.angle);
    const box=v.shape==="box", halfWidth=number(v.halfWidth,radius,.25,1e4);
    const halfLength=number(v.halfLength,radius,.25,1e4);
    const flow=v.currentX!=null||v.currentZ!=null||v.vortex;
    const blend=number(v.blend,flow?c.current_zone_blend_distance:c.water_zone_blend_distance,.1,1e3);
    const depth=number(v.depth,c.water_depth,.2,1e4);
    const shallow=depth<c.water_depth && depth<6;
    const p=v.heightZone ? {...profiles.rough,local:true,seed:c.wave_seed+Math.imul(i+1,7919),
      min:Math.max(.7,v.length*.12),max:v.length,height:v.mean,maximum:v.max,
      direction:v.direction,sharpness:v.id==="jump"?.23:.12} : known(v.profile)?profiles[v.profile]:null;
    let field=null;
    if(v.components||p) field=build(c,p||profiles.flat,v.components,v.direction,depth);
    else if(shallow) {
      field=shoal(c,base,angle,depth);
    }
    return {
      kind:v.kind??"custom",id:v.id??"zone-"+i, x:number(v.x),z:number(v.z),radius,angle,shape:box?"box":"circle",
      halfWidth,halfLength,bound:box?Math.hypot(halfWidth,halfLength):radius,
      blend:Math.max(.1,Math.min(blend,box?Math.min(halfLength,halfWidth):radius)),
      priority:number(v.priority),fx:Math.sin(angle),fz:Math.cos(angle),
      heightZone:!!v.heightZone,minimum:v.min,maximum:v.max,mean:v.mean,response:Math.max(.05,v.response||1),
      field,depth,shallow,follow:shallow && !v.components && !p, target:null,density:number(v.density,c.water_density,1,3000),
      scale:number(v.scale,1,0,2), currentX:current(v.currentX,null),currentZ:current(v.currentZ,null),
      vortex:number(v.vortex,0,-c.maximum_current_speed,c.maximum_current_speed),
      core:radius*c.vortex_core_ratio, aeration:number(v.aeration,0,0,1),
      eddyScale:number(v.eddyScale,c.turbulence_scale,.1,100),
      turbulence:number(v.turbulence,0,0,1), profile:v.profile,
    };
  }

  function applyZone(water,v,x,z,t,out,other,tmp,kTime,rate,shiftX,shiftZ,covered) {
    const dx=x-v.x,dz=z-v.z;
    let k,gx,gz;
    if(v.shape==="box") {
      const along=v.fx*dx+v.fz*dz, across=v.fz*dx-v.fx*dz;
      const a=v.halfLength-Math.abs(along), b=v.halfWidth-Math.abs(across);
      if(a<=0||b<=0) return;
      // Separable masks keep the normal continuous on the corner diagonal.
      const u=Math.min(1,a/v.blend), w=Math.min(1,b/v.blend);
      const da=-6*u*(1-u)*smooth(w)*Math.sign(along)/v.blend;
      const db=-6*w*(1-w)*smooth(u)*Math.sign(across)/v.blend;
      k=smooth(u)*smooth(w);
      gx=da*v.fx+db*v.fz; gz=da*v.fz-db*v.fx;
    } else {
      const d=Math.sqrt(dx*dx+dz*dz);
      if(d>=v.radius) return;
      const u=Math.min(1,(v.radius-d)/v.blend);
      k=smooth(u);
      const grad=-6*u*(1-u)/(v.blend*(d||1));
      gx=grad*dx; gz=grad*dz;
    }
    // A prescribed profile replaces weather-driven zones as well as the
    // background. Authored test areas and shallow-water transforms remain.
    let maskRate=0;
    if(v.heightZone&&kTime) {
      maskRate=-k*rate;
      k*=1-kTime; gx*=1-kTime; gz*=1-kTime;
    }
    const local=v.currentX!==null||v.currentZ!==null;
    let cx=v.currentX??water.currentX, cz=v.currentZ??water.currentZ;
    if(local){
      const speed2=cx*cx+cz*cz, limit=water.config.maximum_current_speed;
      const g=speed2>limit*limit?limit/Math.sqrt(speed2):1;
      cx*=g; cz*=g;
      shiftX=v.currentX===null?shiftX*g:cx*t;
      shiftZ=v.currentZ===null?shiftZ*g:cz*t;
    }
    const field=v.field||(local?water.field:null);
    if(field&&!covered){
      evaluate(field,x,z,t,other,shiftX,shiftZ,cx,cz);
      limit(other,field.maximum);
      const target=v.field?v.target:water.target;
      if(target){
        evaluate(target,x,z,t,tmp,shiftX,shiftZ,cx,cz);
        limit(tmp,target.maximum);
        blend(other,tmp,kTime,0,0,rate);
      }
      blend(out,other,k,gx,gz,maskRate);
      if(out.weights) {
        for(let i=0;i<out.weights.length;i++)out.weights[i]*=1-k;
        if(v.field)out.weights[2+v.index]=k;
        else {
          out.weights[0]+=k*(1-kTime);
          out.weights[1]+=k*kTime;
        }
      }
    }
    if(v.scale!==1&&!covered) {
      const scale=mix(1,v.scale,k), derivative=out.height*(v.scale-1);
      out.dx=scale*out.dx+gx*derivative;
      out.dz=scale*out.dz+gz*derivative;
      out.height*=scale; out.rate*=scale; out.amplitude*=scale;
      out.vx*=scale; out.vz*=scale;
      if(out.weights)for(let i=0;i<out.weights.length;i++)out.weights[i]*=scale;
    }
    if(k>.5) {out.zone=v.id;out.zoneIndex=v.index;}
    out.depth=mix(out.depth,v.depth,k);
    out.density=mix(out.density,v.density,k);
    if(local){
      out.currentX=mix(out.currentX,cx,k);
      out.currentZ=mix(out.currentZ,cz,k);
    }
    if(v.vortex){
      // Regularized vortex. Finite angular speed at the core, inverse
      // radius in the far field, smooth falloff at the zone boundary.
      const a=k*2*v.core*v.vortex/(dx*dx+dz*dz+v.core*v.core);
      out.currentX-=a*dz; out.currentZ+=a*dx;
      out.vortex+=a*Math.sqrt(dx*dx+dz*dz);
    }
    if(v.turbulence) {
      const strength=k*v.turbulence*(1-out.eddy);
      out.eddy+=strength;
      if(local||v.eddyScale!==water.config.turbulence_scale){
        const c=water.config, scale=strength*c.turbulence_speed*c.turbulence_strength;
        out.turbulentX+=scale*Math.sin((z-shiftZ)/v.eddyScale-c.turbulence_rotation*t);
        out.turbulentZ+=scale*Math.cos((x-shiftX)/v.eddyScale+c.turbulence_rotation*t);
        out.stream+=strength;
      }
    }
    if(v.aeration)out.aeration+=k*v.aeration*(1-out.aeration);
    if(v.shallow) out.surf+=k;
  }

  // Limiting only sum(k A) allows short channels to carry the same slope
  // as open water. A 2.7 m planing hull then clears its intake on nearly
  // every ripple. Use fixed reference dimensions for the whole field,
  // independent of which craft, camera or replay is sampling it.
  function fetchLimits(components,exposure) {
    // At random phase, variance of slope plus variance of its change over
    // half a hull is sum(.5 A² k² (1 + (1.35 k)²)). Allocate that budget in
    // proportion to the base spectrum with one extra power of wavelength
    // in the energy. Long swell survives as the short faces start to break.
    let energy=0;
    for(const w of components) {
      const k=w.wave_number;
      energy+=.5*w.base*w.base*w.wavelength*k*k*(1+1.35*1.35*k*k);
    }
    if(!energy)return;
    const gain=(.072+.016*exposure)/Math.sqrt(energy);
    for(const w of components)w.breakingLevel=w.base*Math.sqrt(w.wavelength)*gain;
  }

  // Change directional energy on a fixed set of wave vectors. Rotating
  // k directly would shift phase proportionally to distance from the origin.
  function targets(s,c,amount,wx,wz,wind) {
    let steepness=0;
    for(let i=0;i<s.components.length;i++){
      const w=s.components[i], alignment=clamp((wx*w.fx+wz*w.fz)/c.wind_reference_speed,-1,1);
      const response=c.wind_gain*(i<2?c.wind_swell_response:1);
      w.target=Math.min(w.ceiling/(1+w.group),w.base*amount*Math.max(0,1+response*wind*(.4+alignment)));
      // Monotone C1 roll-off. The shared target calculation also supplies
      // the replay endpoints. Keep local authored waves and prescribed
      // spectra outside the wind-fetch budget.
      if(w.breakingLevel>0&&w.target>.62*w.breakingLevel){
        const excess=w.target-.62*w.breakingLevel;
        w.target=.62*w.breakingLevel+excess/(1+excess/(.38*w.breakingLevel));
      }
      steepness+=w.target*w.slopeCost;
    }
    return Math.min(1,c.maximum_combined_wave_steepness/(steepness||1));
  }

  function advance(s,c,amount,wx,wz,step,wind) {
    const gain=targets(s,c,amount,wx,wz,wind);
    const limit=c.wave_amplitude_change_rate*.65*step;
    let fraction=1;
    // Move the entire spectrum by one fraction. Convex interpolation
    // preserves the slope budget even while energy moves between bands.
    for(let i=0;i<s.components.length;i++){
      const w=s.components[i];
      w.target*=gain;
      const delta=Math.abs(w.target-w.level)*(1+w.group);
      if(step && delta>limit)fraction=Math.min(fraction,limit/delta);
    }
    for(let i=0;i<s.components.length;i++){
      const w=s.components[i], delta=(w.target-w.level)*fraction;
      w.level+=delta;
      w.change=step?delta/step:0;
    }
    s.limited=fraction<1;
  }

  function openAmount(amount,exposure) {
    // Short fetch saturates above the ordinary sea. The open ocean still
    // rises as H ~ wave^2. The same C1 transition is used for replay keys.
    if(amount<=1)return amount;
    const swell=amount*(1+smooth(clamp(amount-1))*(Math.cbrt(amount)-1));
    if(exposure===1)return swell;
    const excess=swell-1;
    return mix(1+excess/(1+5*excess),swell,exposure);
  }

  function weather(s,c,amount,wx,wz,time,step,wind,replay) {
    if(replay) {
      const left=replay.left[s.channel],right=replay.right[s.channel];
      step=replay.step;
      for(let i=0;i<s.components.length;i++){
        const w=s.components[i];
        w.level=mix(left[i],right[i],replay.alpha);
        w.change=(right[i]-left[i])/step;
      }
    } else advance(s,c,amount,wx,wz,step,wind);
    commit(s,time,step);
    s.turbulence=clamp(c.wind_chop_response*amount+.003*Math.hypot(wx,wz));
    s.spray=.73+.29*amount; s.foam=.64+.38*amount;
  }

  // Compact static buckets, already ordered by priority. Large custom
  // areas fall back to the full sorted list rather than allocating a huge grid.
  function indexZones(zones) {
    const cells=new Map();
    for(let i=0;i<zones.length;i++)zones[i].index=i;
    if(zones.length<5||zones.some(z=>z.bound>250))return null;
    for(const z of zones){
      for(let x=Math.floor((z.x-z.bound)/32);x<=Math.floor((z.x+z.bound)/32);x++)
        for(let y=Math.floor((z.z-z.bound)/32);y<=Math.floor((z.z+z.bound)/32);y++){
          const key=x*65536+y;
          if(!cells.has(key))cells.set(key,[]);
          cells.get(key).push(z);
        }
    }
    return cells;
  }

  // Visual events have their own bounded stream. A slow reader can miss
  // old spray, but a burst never evicts a physical packet from a replay.
  class WaterEffects {
    constructor(limit) {
      this.limit=limit;
      this.items=[];
      this.count=0;
    }
    get first() { return Math.max(0,this.count-this.limit); }
    at(i) { return i>=this.first&&i<this.count ? this.items[i%this.limit] : undefined; }
    push(event) {
      const i=this.count++%this.limit;
      Object.assign(this.items[i]??={},event);
    }
    range(start,end) {
      const out=new WaterEffects(this.limit);
      for(let i=this.first;i<this.count;i++){
        const event=this.at(i);
        if(event.t>=start-1.4 && event.t<=end+.00003)out.push(event);
      }
      return out;
    }
  }
  W.WaterEffects=WaterEffects;
  const positive=v=>Number.isFinite(v)&&v>0;
  const validPoint=p=>Number.isFinite(p?.x)&&Number.isFinite(p.z)&&Math.abs(p.x)+Math.abs(p.z)<1e8;
  const vector=v=>Number.isFinite(v?.x)&&Number.isFinite(v.z)&&Number.isFinite(v.y??0);

  // Reuse the exact intercept and rise for each segment. Keep double
  // precision and the same interpolation order as the propulsion curves.
  function response(table) {
    const n=table.length-1, segments=new Float64Array(2*n);
    for(let i=0;i<n;++i) {
      segments[2*i]=table[i];
      segments[2*i+1]=table[i+1]-table[i];
    }
    return segments;
  }

  function lookup(segments,x) {
    const n=segments.length/2, index=clamp(x)*n;
    const i=Math.min(index|0,n-1);
    return segments[2*i]+segments[2*i+1]*(index-i);
  }

  function drift(out,c,x,z,t,shiftX,shiftZ) {
    // Perpendicular stream-function gradients make smooth, deterministic
    // eddies. Transport them with the current. Air content is independent.
    if(out.turbulence){
      const scale=c.turbulence_speed*Math.max(0,out.turbulence-out.stream*c.turbulence_strength);
      out.turbulentX+=scale*Math.sin((z-shiftZ)/c.turbulence_scale-c.turbulence_rotation*t);
      out.turbulentZ+=scale*Math.cos((x-shiftX)/c.turbulence_scale+c.turbulence_rotation*t);
    }
    const ux=out.turbulentX+out.jetX, uz=out.turbulentZ+out.jetZ, u2=ux*ux+uz*uz;
    const reduce=u2>c.turbulence_velocity_limit**2?c.turbulence_velocity_limit/Math.sqrt(u2):1;
    out.turbulentX*=reduce; out.turbulentZ*=reduce; out.jetX*=reduce; out.jetZ*=reduce;
    out.vx+=out.currentX+ux*reduce; out.vz+=out.currentZ+uz*reduce;
  }

  class Surface {
    constructor(track={},options={}) {
      const c=this.config=W.settings(track,options);
      this.foamCurve=response(c.wave_foam_steepness_curve);
      this.sprayCurve=response(c.wave_spray_intensity_curve);
      const inputs=options.components??options.wave_components??(options.wave_amplitude!=null||options.wave_height!=null ? [options] :
        SeaRace.waveHeight.band(c,options.wave_direction));
      const p=known(c.water_surface_profile)?profiles[c.water_surface_profile]:profiles.rough;
      this.profile=inputs?"custom":known(c.water_surface_profile)?p.id:"weather";
      this.dynamic=this.profile==="weather";
      const features=W.course(track,this.dynamic,c);
      this.basin=track.plan && options.venueEffects!==false ? SeaRace.hydrograph.create(track) : null;
      this.venueEffects=this.dynamic && options.venueEffects!==false;
      const base=this.basin?.water;
      this.exposure=base?.exposure??1;
      // Preserve explicit spectra and the still-water laboratory exactly.
      const material=base&&this.dynamic?{...p, direction:base.direction,
        height:Math.min(1.38,.55+base.amplitude), max:Math.min(64,Math.max(14,2.1/(base.frequency**2))),
        turbulence:.05+.13*base.turbulence,foam:.65+.4*base.foam}:p;
      this.field=build(c,material,inputs,options.wave_direction,c.water_depth,options.wave_direction_spread);
      this.components=this.field.components;
      if(base&&this.dynamic&&c.significant_wave_height==null&&c.mean_wave_height==null)
        fetchLimits(this.components,this.exposure);
      const zones=Array.isArray(options.zones)?options.zones:features.zones;
      this.zones=zones.filter(Boolean).map((v,i)=>zone(v,i,c,this.field)).sort((a,b)=>a.priority-b.priority);
      this.cells=indexZones(this.zones);
      this.exposed=[];
      this.regions=[];
      if(this.dynamic) {
        this.exposed.push(this.field);
        for(const v of this.zones){
          if(v.field && (v.heightZone||v.follow))this.exposed.push(v.field);
          if(v.heightZone)v.field.region=v.region=this.regions.push(v)-1;
        }
        for(let i=0;i<this.exposed.length;i++)this.exposed[i].channel=i;
      }
      this.fetch=1-Math.exp(-c.wind_fetch/85);
      this.openLimit=Math.min(c.maximum_combined_wave_height,
        !track.path||track.weather==="storm"||track.weather==="wind"?4:1.98);
      const obstacles=Array.isArray(options.obstacles)?options.obstacles:features.obstacles;
      this.local=new W.Locals(c,obstacles.filter(Boolean),this);
      this.stats=this.local.stats;
      this.locals=this.local.active;
      this.scratch={}; this.tmp={}; this.shoal={};
      this.currentX=c.current_velocity.x; this.currentZ=c.current_velocity.z;
      this.shiftX=this.shiftZ=0;
      this.time=0; this.ready=false; this.amount=1;
      this.windX=this.windZ=0;
      this.target=null;
    }

    setProfile(name,duration=this.config.water_surface_transition_time) {
      if(!known(name)) return false;
      if(this.target) {
        this.queued=name; this.queuedDuration=duration;
        return true;
      }
      if(name===this.profile) return false;
      this.target=build(this.config,profiles[name]);
      for(const v of this.zones) if(v.follow) v.target=shoal(this.config,this.target,v.angle,v.depth);
      this.next=name;
      this.start=this.time;
      this.duration=number(duration,profiles[name].response,.1,120);
      this.local.refreshFaces();
      return true;
    }

    windGain(wx,wz) {
      const c=this.config;
      const speed=Math.hypot(wx,wz);
      const screen=mix(1,.32+.68*this.exposure,smooth(clamp((speed-4)/8)));
      return this.fetch*screen*SeaRace.propulsion.curve(c.wind_wave_height_curve,speed/c.wind_reference_speed);
    }

    update(t,dt,w={},replay=null) {
      const c=this.config;
      const previous=this.time;
      this.time=number(t,this.time);
      const step=number(dt,0,0,120), initial=!this.ready||step===0;
      const a=initial?1:-Math.expm1(-step/c.wind_wave_response_time);
      const wx=number(w.windX,c.wind_speed*Math.sin(c.wind_direction),-80,80);
      const wz=number(w.windZ,c.wind_speed*Math.cos(c.wind_direction),-80,80);
      this.windX=mix(this.windX,wx,a); this.windZ=mix(this.windZ,wz,a);
      const cx=current(w.currentX,c.current_velocity.x),cz=current(w.currentZ,c.current_velocity.z);
      const gain=Math.min(1,c.maximum_current_speed/(Math.sqrt(cx*cx+cz*cz)||1));
      const relax=initial||!c.current_transition_time?1:-Math.expm1(-step/c.current_transition_time);
      const vx=mix(this.currentX,cx*gain,relax),vz=mix(this.currentZ,cz*gain,relax);
      // Integrating displacement keeps the phase continuous across a change
      // of current. History restores this integral when seeking to a frame.
      this.shiftX=initial?number(w.shiftX,vx*this.time,-2e7,2e7):this.shiftX+(this.currentX+vx)*.5*(this.time-previous);
      this.shiftZ=initial?number(w.shiftZ,vz*this.time,-2e7,2e7):this.shiftZ+(this.currentZ+vz)*.5*(this.time-previous);
      this.currentX=vx;this.currentZ=vz;
      if(this.dynamic) {
        const wave=number(w.wave,.75,0,5);
        this.amount=mix(this.amount,wave*Math.sqrt(wave),initial?1:-Math.expm1(-step/c.water_surface_transition_time));
        const wind=replay?0:this.windGain(this.windX,this.windZ);
        const dt=initial?0:step;
        this.field.maximum=this.openLimit;
        const exposed=openAmount(this.amount,this.exposure);
        // The programmed ramp and corner bands share the same shelter.
        // Never amplify their authored limits in a fully exposed sea.
        const scale=Math.sqrt(Math.min(this.amount,exposed));
        // Fade the regional minimum below half strength. A relaxing sea
        // approaches zero asymptotically, so testing for exact zero traps
        // a permanent swell even when the wind has been calm for minutes.
        const floorGain=smooth(clamp(2*scale));
        weather(this.field,c,exposed,this.windX,this.windZ,this.time,dt,wind,replay);
        for(let i=0;i<this.zones.length;i++){
          const v=this.zones[i];
          if(v.heightZone){
            // Sheltered and exposed areas respond at their own rates. Still
            // water remains still, even in a nominally rough section.
            const target=clamp(v.mean*scale,v.minimum*floorGain,v.maximum)/(v.mean||1);
            v.amount=w.regions?.[v.region]??(initial?target:mix(v.amount,target,-Math.expm1(-dt/v.response)));
            weather(v.field,c,v.amount,this.windX,this.windZ,this.time,dt,wind,replay);
          } else if(v.follow)weather(v.field,c,exposed,this.windX,this.windZ,this.time,dt,wind,replay);
        }
      }
      if(!this.dynamic)commit(this.field,this.time,0);
      if(this.target)commit(this.target,this.time,0);
      for(let i=0;i<this.zones.length;i++){
        const v=this.zones[i];
        if(v.field&&(!this.dynamic||(!v.follow&&!v.heightZone))) commit(v.field,this.time,0);
        if(v.target)commit(v.target,this.time,0);
      }
      if(this.target && this.time>=this.start+this.duration) {
        this.field=this.target; this.components=this.field.components;
        this.profile=this.next; this.target=null; this.dynamic=false;
        for(const v of this.zones) {
          if(v.target) { v.field=v.target; v.target=null; }
          if(v.heightZone) v.field=null;
        }
        this.exposed.length=this.regions.length=0;
        if(this.queued) {
          this.setProfile(this.queued,this.queuedDuration);
          this.queued=null;
        }
      }
      this.local.update(this.time);
      this.ready=true;
      return this;
    }

    // Rebuild one endpoint of the recording with exactly the same wind
    // and slope limits as a live tick. The tape supplies any slew overrides.
    replayLevels(amount,wx,wz,regions,out) {
      const wind=this.windGain(wx,wz), exposed=openAmount(amount,this.exposure);
      for(let i=0;i<this.exposed.length;i++){
        const f=this.exposed[i], values=out[i];
        const gain=targets(f,this.config,regions[f.region]??exposed,wx,wz,wind);
        for(let j=0;j<f.components.length;j++)values[j]=gain*f.components[j].target;
      }
    }

    emitWake(r,t=this.time) { return this.local.emitWake(r,t); }
    impact(x,z,t,energy,dx,dz,type) { return this.local.impact(x,z,t,energy,dx,dz,type); }

    // The full sample is the public contract. Narrow probes are private
    // to callers that only need lift or horizontal flow and wave slopes.
    sample(x,z,t=this.time,out={},mode=false) {
      if(!Number.isFinite(x+z+t) || Math.abs(x)+Math.abs(z)+Math.abs(t)>1e8){ x=number(x); z=number(z); t=number(t,this.time); }
      const c=this.config, temp=this.tmp;
      const shiftX=this.shiftX+this.currentX*(t-this.time),shiftZ=this.shiftZ+this.currentZ*(t-this.time);
      const zones=this.cells?this.cells.get(Math.floor(x/32)*65536+Math.floor(z/32)):this.zones;
      // An opaque core replaces every underlying wave. Keep the scalar
      // passes for depth, aeration and currents even when skipping spectra.
      let covered=-1;
      if(zones&&!this.target&&!out.weights)for(let i=zones.length-1;i>=0;i--){
        const v=zones[i];
        if(!v.heightZone||!v.field||v.shape!=="circle"||v.currentX!==null||v.currentZ!==null||v.scale!==1)continue;
        const dx=x-v.x,dz=z-v.z,r=v.radius-v.blend;
        if(dx*dx+dz*dz<r*r){covered=i;break}
      }
      const field=covered>=0?zones[covered].field:this.field;
      evaluate(field,x,z,t,out,shiftX,shiftZ,this.currentX,this.currentZ);
      if(covered>=0||field.maximum<c.maximum_combined_wave_height) limit(out,field.maximum);
      let kTime=0, rate=0;
      if(this.target) {
        const k=clamp((t-this.start)/this.duration);
        kTime=smooth(k); rate=6*k*(1-k)/this.duration;
        evaluate(this.target,x,z,t,temp,shiftX,shiftZ,this.currentX,this.currentZ);
        if(this.target.maximum<c.maximum_combined_wave_height) limit(temp,this.target.maximum);
        blend(out,temp,kTime,0,0,rate);
      }
      if(out.weights) {
        out.weights.fill(0);
        out.weights[0]=1-kTime; out.weights[1]=kTime;
      }
      out.currentX=this.currentX; out.currentZ=this.currentZ;
      out.surf=out.wake=out.vortex=out.eddy=out.stream=out.aeration=out.reflected=0;
      out.turbulentX=out.turbulentZ=out.jetX=out.jetZ=0; out.zone="open"; out.zoneIndex=-1;
      out.depth=c.water_depth; out.density=c.water_density;
      if(zones)for(let i=0;i<zones.length;i++) {
        const v=zones[i];
        if(v.heightZone&&!v.field)continue;
        if(Math.abs(x-v.x)<v.bound && Math.abs(z-v.z)<v.bound) applyZone(this,v,x,z,t,out,temp,this.shoal,kTime,rate,shiftX,shiftZ,i<=covered);
      }
      this.local.sample(out,x,z,t,kTime,rate);
      if(this.basin) SeaRace.hydrograph.sample(this.basin,out,x,z,t,this.venueEffects);
      limit(out,c.maximum_combined_wave_height);
      const flow2=out.currentX*out.currentX+out.currentZ*out.currentZ;
      if(flow2>c.maximum_current_speed*c.maximum_current_speed){
        const scale=c.maximum_current_speed/Math.sqrt(flow2);
        out.currentX*=scale; out.currentZ*=scale;
      }
      if(this.basin) {
        if(this.venueEffects&&out.height<0) SeaRace.hydrograph.breakShoal(out);
        out.dx+=out.gradeX;
        out.dz+=out.gradeZ;
        out.rate+=out.lockRate;
      }
      const slope2=out.dx*out.dx+out.dz*out.dz;
      out.steepness=Math.sqrt(slope2);
      out.turbulence=clamp(c.turbulence_strength*(out.turbulence+.45*slope2+out.eddy+c.turbulence_shear*Math.abs(out.vortex)));
      // Finish the common fields in the same order as a mesh probe.
      // Level probes need only height and density. Drifting objects also
      // respond to currents and turbulence, never to the spray curve.
      if(mode && mode!==true) {
        if(mode==="drift") drift(out,c,x,z,t,shiftX,shiftZ);
        out.height+=c.base_water_height+(this.basin?out.baseline:0);
        return out;
      }
      const steep=lookup(this.foamCurve,out.steepness*2.7);
      const crest=clamp(steep*(.45+c.foam_height_gain*Math.max(0,out.height)+.12*Math.abs(out.rate))+
        Math.max(0,out.steepness-c.foam_crest_threshold)*c.foam_crest_gain*.42);
      out.surf*=clamp(.19+steep+Math.abs(out.height)/(out.depth*c.depth_breaking_ratio));
      out.aeration=clamp(out.aeration+c.crest_aeration*crest);
      out.foam=clamp(c.wave_foam_intensity*out.foam*(crest+.57*out.turbulence+c.foam_surf_gain*out.surf));
      // The mesh uses these same slopes, depth and foam. Orbital drift,
      // normalisation and spray response only feed physical water queries.
      if(mode===true){
        out.height+=c.base_water_height+(this.basin?out.baseline:0);
        return out;
      }
      out.ny=1/Math.sqrt(1+slope2); out.nx=-out.dx*out.ny; out.nz=-out.dz*out.ny;
      const inv=1/(Math.sqrt(out.dirX*out.dirX+out.dirZ*out.dirZ)||1);
      out.dirX*=inv; out.dirZ*=inv;
      drift(out,c,x,z,t,shiftX,shiftZ);
      out.vy=out.rate+out.vx*out.dx+out.vz*out.dz;
      out.spray*=.75+lookup(this.sprayCurve,crest+.4*out.turbulence);
      out.stillLevel=c.base_water_height+(this.basin?out.baseline:0);
      out.deviation=out.height;
      out.floor=out.stillLevel-out.depth;
      out.waterColumn=out.depth+out.deviation;
      out.height+=out.stillLevel;
      out.wetness=clamp(.24*out.spray+.54*out.foam+.36*out.aeration);
      if(!this.basin){
        if(out.material!==undefined) SeaRace.hydrograph.clearSample(out);
        out.modifiers=out.lockRise=out.lockRate=0;
        out.action=null;
      }
      return out;
    }

    height(x,z,t) { return this.sample(x,z,t,this.scratch,"level").height; }
    get_water_height(p,t) { return this.height(p.x,p.z,t); }
    get_water_normal(p,t) { const s=this.sample(p.x,p.z,t,this.scratch); return {x:s.nx,y:s.ny,z:s.nz}; }
    get_water_velocity(p,t) { const s=this.sample(p.x,p.z,t,this.scratch); return {x:s.vx,y:s.vy,z:s.vz}; }
    get_water_depth(p) { return this.sample(p.x,p.z,this.time,this.scratch).depth; }
    get_water_current(p,t) { const s=this.sample(p.x,p.z,t,this.scratch); return {x:s.currentX,z:s.currentZ}; }
    get_wave_direction(p,t) { const s=this.sample(p.x,p.z,t,this.scratch); return {x:s.dirX,z:s.dirZ}; }
    // Signed bearing of the dominant component relative to the bow and
    // the actual track over ground. A drifting hull can have two bearings.
    encounter(s,b,out={}) {
      const kx=s.kx, kz=s.kz, along=kx*b.vx+kz*b.vz;
      out.angularFrequency=Math.abs(s.omega-along);
      out.frequency=out.angularFrequency/W.tau;
      out.moving=!!(b.vx||b.vz);
      if(kx||kz){
        const angle=(Math.atan2(kx,kz)-b.yaw)%W.tau;
        out.headingAngle=angle>Math.PI?angle-W.tau:angle< -Math.PI?angle+W.tau:angle;
        out.travelAngle=out.moving?Math.atan2(kx*b.vz-kz*b.vx,along):0;
      }else out.headingAngle=out.travelAngle=0;
      return out;
    }
    get_water_density(p) { return this.sample(p.x,p.z,this.time,this.scratch).density; }
    get_water_turbulence(p,t) { return this.sample(p.x,p.z,t,this.scratch).turbulence; }
    get_water_foam(p,t) { return this.sample(p.x,p.z,t,this.scratch).foam; }
    // A force in newtons acting through the source radius in metres does
    // F*r joules of work. Scalar forces radiate equally in every direction.
    add_water_impulse(p,force,radius=1) {
      if(!validPoint(p)||!positive(radius))return;
      const directed=vector(force);
      const magnitude=directed ? Math.hypot(force.x,force.y??0,force.z) : force;
      if(!positive(magnitude))return;
      const r=clamp(radius,.02,8);
      return this.local.impact(p.x,p.z,this.time,magnitude*r,directed?force.x:0,directed?force.z:0,"impact",r);
    }
    add_water_wake(p,direction,speed) {
      if(!validPoint(p)||!vector(direction)||!positive(speed))return;
      const n=Math.hypot(direction.x,direction.z);
      if(!positive(n))return;
      return this.local.passingWake(p.x,p.z,this.time,direction.x/n,direction.z/n,speed);
    }
    add_water_splash(p,velocity,volume,t=this.time) {
      if(!vector(velocity)||!positive(volume))return;
      // Volume in cubic metres. The plume reaches full size at 40 litres.
      const gain=Math.sqrt(clamp(volume/.04));
      return this.visual("splash",p,t,gain,0,velocity);
    }
    add_water_ripple(p,amplitude,radius,t=this.time) {
      if(!positive(amplitude)||!positive(radius))return;
      return this.visual("ripple",p,t,clamp(amplitude/.12),clamp(radius,.035,3));
    }
    visual(kind,p,t,gain,radius,v) {
      if(!validPoint(p)||!Number.isFinite(t)||Math.abs(t)>1e8)return;
      const effects=this.effects??=new WaterEffects(48);
      if(t<effects.at(effects.count-1)?.t)return;
      const s=this.sample(p.x,p.z,t,this.scratch);
      const event={kind,x:p.x,z:p.z,y:s.height,t,gain,radius,
        vx:clamp(v?.x??0,-60,60),vz:clamp(v?.z??0,-60,60),normal:Math.min(20,Math.abs(v?.y??0)),
        currentX:s.currentX,currentZ:s.currentZ};
      effects.push(event);
      this.onEffect?.(event);
      return true;
    }
    sample_water_surface(p,t,out) { return this.sample(p.x,p.z,t,out); }
    sample_water_surface_batch(positions,t,results=[]) {
      for(let i=0;i<positions.length;i++) results[i]=this.sample_water_surface(positions[i],t,results[i]);
      return results;
    }
  }

  W.prepareSpectrum=prepare;
  const preview=new Surface();
  W.create=(track,options)=>new Surface(track??{},options??{});
  W.defaultSample=(x,z,t,wave,out)=>{
    if(wave?.sample) return wave.sample(x,z,t,out);
    if(wave!==preview.last || !preview.ready) {
      preview.last=wave;
      preview.update(0,0,{wave});
    }
    return preview.sample(x,z,t,out);
  };
})();
