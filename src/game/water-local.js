"use strict";

(() => {
  const W=SeaRace.water, {clamp}=SeaRace.math, {curve}=SeaRace.propulsion;
  // Finer buckets reduce the number of unrelated wake segments tested
  // under each hull. Physical limits are in metres, independent of the index.
  const cell=3, mask=4095;
  const noFaces=new Uint32Array(mask+1);
  const hash=(x,z)=>(x+z*37)&mask;
  // Cover every position that can affect the requested time interval.
  // The moving core drifts with the current while the outer fronts grow.
  // Include both ends of a diagonal wake, even at the edge of a cell.
  function indexPacket(w,start,end) {
    const first=Math.max(w.delay,start-w.t), last=Math.min(w.wave_lifetime,end-w.t);
    if(last<=first){w.cellCount=0;return}
    const px=w.x+w.cx*first, pz=w.z+w.cz*first;
    const dx=w.cx*(last-first), dz=w.cz*(last-first);
    const across=Math.max(w.eddyRadius,w.rail+w.width+w.wave_speed*last);
    const rx=(w.segment ? Math.abs(w.fx)*w.half+Math.abs(w.fz)*across : across)+1e-7;
    const rz=(w.segment ? Math.abs(w.fz)*w.half+Math.abs(w.fx)*across : across)+1e-7;
    const x0=Math.floor((px+Math.min(0,dx)-rx)/cell);
    const z0=Math.floor((pz+Math.min(0,dz)-rz)/cell);
    const x1=Math.floor((px+Math.max(0,dx)+rx)/cell);
    const z1=Math.floor((pz+Math.max(0,dz)+rz)/cell);
    const capacity=(x1-x0+1)*(z1-z0+1);
    if(!w.cells || w.cells.length<capacity) w.cells=new Uint16Array(Math.max(32,capacity,2*(w.cells?.length||0)));
    const limit=w.half+.5*(Math.abs(dx*w.fx+dz*w.fz)+cell*(Math.abs(w.fx)+Math.abs(w.fz)))+1e-7;
    let count=0;
    for(let x=x0;x<=x1;x++) {
      const along=((x+.5)*cell-px-.5*dx)*w.fx;
      for(let z=z0;z<=z1;z++){
        if(w.segment && Math.abs(along+((z+.5)*cell-pz-.5*dz)*w.fz)>limit)continue;
        w.cells[count++]=hash(x,z);
      }
    }
    w.cellCount=count;
  }
  // Shared kernel for outward, transverse and stern components. The
  // derivatives include the moving origin, envelope, attack and decay.
  function crest(f,w,distance,nx,nz,envelope,ax,az) {
    const u=distance/w.width;
    if(Math.abs(u)>=1) return;
    const strength=w.strength, rate=w.rate;
    const q=1-u*u, phase=w.wave_number*distance+w.wave_phase;
    const cos=Math.cos(phase), h=q*q*q*cos;
    const dh=-q*q*(6*u*cos/w.width+q*w.wave_number*Math.sin(phase));
    const height=strength*envelope*h;
    f.height+=height;
    if(w.segment) f.wake+=height;
    if(w.type==="reflected")f.reflected+=height;
    const gx=strength*(envelope*dh*nx+h*ax),gz=strength*(envelope*dh*nz+h*az);
    f.dx+=gx; f.dz+=gz;
    f.rate+=envelope*(rate*h-strength*dh*w.wave_speed)-w.cx*gx-w.cz*gz;
    f.vx+=height*w.angular_frequency*nx;
    f.vz+=height*w.angular_frequency*nz;
    // Limit energy even at a zero crossing where multiple fronts have
    // vanishing height but aligned gradients. Track the envelope derivative.
    const e=strength*envelope*q*q;
    const de=-4*strength*envelope*q*u/w.width;
    f.budget+=e*w.wave_number;
    const bx=de*nx+strength*ax*q*q,bz=de*nz+strength*az*q*q;
    f.bx+=bx*w.wave_number;
    f.bz+=bz*w.wave_number;
    f.bt+=(rate*envelope*q*q-de*w.wave_speed-bx*w.cx-bz*w.cz)*w.wave_number;
    f.turbulence+=e*w.churnNow;
    f.aeration+=e*w.air;
    if(e>f.amplitude){
      const m=Math.sqrt(nx*nx+nz*nz);
      if(m>.01){
        f.amplitude=e; f.dirX=nx/m; f.dirZ=nz/m;
        f.kx=w.wave_number*f.dirX; f.kz=w.wave_number*f.dirZ;
        f.intrinsicOmega=w.angular_frequency; f.phase=phase+Math.PI*.5;
        f.omega=w.angular_frequency+w.cx*f.kx+w.cz*f.kz;
      }
    }
  }

  function packet(f,w,t,age,px,pz,travel,along,side,dist) {
    if(w.sampleTime!==t) {
      const a=clamp((age-w.delay)/w.attack), tail=1-age/w.wave_lifetime, start=a*a*(3-2*a);
      const decay=w.amplitude*Math.exp(-age*w.wave_decay);
      w.strength=decay*tail*tail*start;
      w.rate=decay*tail*tail*6*a*(1-a)/w.attack-w.strength*(w.wave_decay+2/(w.wave_lifetime-age));
      const life=w.plumeLife>age?1-age/w.plumeLife:0;
      w.plumeNow=life?start*life*life*Math.exp(-age*w.turbulenceDecay):0;
      w.churnNow=w.eddyLife>age?w.plumeNow:0;
      w.swirl=w.churnNow*w.churn*w.amplitude*Math.cos(w.rotation*age+w.wave_phase);
      w.sampleTime=t;
    }
    // The central jet and eddy stay behind as the wave fronts separate.
    // This finite core is included in the packet's swept spatial bounds.
    if(w.plumeNow){
      const q=1-(w.segment?along*along+(side/w.eddyRadius)**2:(px*px+pz*pz)/w.eddyRadius**2);
      if(q>0){
        const radial=q*q/w.eddyRadius, force=w.jet*w.plumeNow*q*q;
        f.turbulentX-=pz*radial*w.swirl; f.turbulentZ+=px*radial*w.swirl;
        f.jetX+=w.jetDirX*force; f.jetZ+=w.jetDirZ*force;
        f.turbulence+=w.churn*w.amplitude*w.churnNow*q*q;
        f.aeration+=w.air*w.plumeNow*q*q;
      }
    }
    if(w.segment){
      // Smooth signed chine loading keeps asymmetric turns differentiable
      // through the centreline. Adjacent patches overlap along the keel.
      const r=Math.sqrt(side*side+.01), u=side/r, mask=1-along*along;
      const load=1+w.asymmetry*u, lateral=mask*mask*w.asymmetry*.01/(r*r*r);
      const a=-4*along*mask*load/w.half;
      crest(f,w,r-w.rail-travel,u*w.fz,-u*w.fx,mask*mask*load,
        a*w.fx+lateral*w.fz,a*w.fz-lateral*w.fx);
      if(w.stern&&Math.abs(side)<w.eddyRadius){
        const q=1-(side/w.eddyRadius)**2, scale=w.stern*q*mask;
        const da=-4*along*q*scale/w.half,db=-4*side*scale*mask/(w.eddyRadius*w.eddyRadius);
        crest(f,w,-along*w.half-travel,-w.fx,-w.fz,scale*mask*q,da*w.fx+db*w.fz,da*w.fz-db*w.fx);
      }
    }else{
      const nx=px/dist,nz=pz/dist,dot=nx*w.fx+nz*w.fz;
      crest(f,w,dist-travel,nx,nz,1-w.bias*(1-dot),w.bias*(w.fx-dot*nx)/dist,w.bias*(w.fz-dot*nz)/dist);
    }
  }

  function face(c,o,water) {
    const norm=Math.hypot(o.nx,o.nz);
    if(!norm||!Number.isFinite(norm+o.x+o.z)||Math.abs(o.x)+Math.abs(o.z)>1e8)return;
    const material=Object.hasOwn(c.wave_reflection_materials,o.material)?
      c.wave_reflection_materials[o.material]:clamp(c.wave_reflection_coefficient);
    const absorption=W.number(o.absorption,clamp(c.wave_absorption_coefficient),0,1);
    const reflection=W.number(o.reflection,material,0,1)*Math.sqrt(1-absorption);
    let site=null;
    if(water)for(const z of water.zones){
      if(!z.field)continue;
      const x=o.x-z.x,d=o.z-z.z;
      if(z.shape==="box"?Math.abs(x*z.fx+d*z.fz)<=z.halfLength&&Math.abs(x*z.fz-d*z.fx)<=z.halfWidth:
        x*x+d*d<=z.radius*z.radius)site=z;
    }
    return {x:o.x,z:o.z,nx:o.nx/norm,nz:o.nz/norm,radius:W.number(o.radius,2,.1,100),
      phase:W.number(o.phase),material:o.material,site,reflection,energy:reflection*reflection};
  }

  // One dominant train per finite face. Mirroring the incident phase
  // preserves phase at the wall and permits partial standing waves. A
  // continuously driven train reaches only c*life from its reflecting face.
  function reflected(f,o,x,z,t,water,kTime,rate) {
    const dx=x-o.x,dz=z-o.z, side=(dx*o.nz-dz*o.nx)/o.radius;
    if(Math.abs(side)>=1)return;
    const d=dx*o.nx+dz*o.nz, u=d/o.range;
    if(Math.abs(u)>=1)return;
    const w=o.main,weight=o.next?kTime:o.fading?1-kTime:1;
    if(!weight)return;
    W.prepareSpectrum(o.spectrum,t);
    const a=1-u*u,b=1-side*side,gain=o.gain*a*b*weight;
    const amp=w.sampleA*gain*a*b;
    const change=(o.next?rate:o.fading?-rate:0)*w.sampleA;
    const growth=(w.sampleRate*weight+change)*o.gain*a*a*b*b;
    const gx=-4*w.sampleA*gain*(u*b*o.nx/o.range+side*a*o.nz/o.radius);
    const gz=-4*w.sampleA*gain*(u*b*o.nz/o.range-side*a*o.nx/o.radius);
    const cx=o.site?.currentX??water.currentX,cz=o.site?.currentZ??water.currentZ;
    const sx=o.site?.currentX==null?water.shiftX+cx*(t-water.time):cx*t;
    const sz=o.site?.currentZ==null?water.shiftZ+cz*(t-water.time):cz*t;
    const phase=w.kx*(o.x-sx)+w.kz*(o.z-sz)+w.offset+w.wave_number*(dx*o.fx+dz*o.fz)+o.phase;
    const sin=Math.sin(phase), h=amp*sin, gradient=amp*Math.cos(phase);
    f.height+=h; f.reflected+=h;
    f.dx+=gx*sin+gradient*w.wave_number*o.fx;
    f.dz+=gz*sin+gradient*w.wave_number*o.fz;
    f.rate+=growth*sin-gradient*(w.angular_frequency+w.kx*cx+w.kz*cz);
    f.vx+=h*w.orbital*o.fx; f.vz+=h*w.orbital*o.fz;
    f.budget+=amp*w.wave_number;
    f.bx+=gx*w.wave_number; f.bz+=gz*w.wave_number;
    f.bt+=growth*w.wave_number;
    f.turbulence+=water.config.reflection_roughness*amp*w.wave_number;
  }

  class Locals {
    constructor(c,obstacles,water) {
      this.c=c;
      Object.defineProperty(this,"water",{value:water});
      this.source={};
      this.obstacles=[];
      this.reflecting=c.wave_reflection_enabled&&c.maximum_wave_reflections&&c.reflected_wave_lifetime&&c.maximum_active_reflections;
      for(const entry of obstacles){
        const o=face(c,entry,water);
        if(o)this.obstacles.push(o);
      }
      this.faces=[];
      this.faceCells=!this.obstacles.length?noFaces:this.obstacles.length<=32?new Uint32Array(mask+1):null;
      this.ambient=0;
      let steady=0;
      if(water)for(const z of water.zones)if(z.vortex||z.turbulence){
        if(steady<c.maximum_active_turbulence_zones)steady++;
        else z.vortex=z.turbulence=0;
      }
      this.stats={wakes:0,impacts:0,reflections:0,turbulence:steady};
      this.active=[];
      this.field={height:0,dx:0,dz:0,rate:0,wake:0,vx:0,vz:0,turbulence:0,budget:0,bx:0,bz:0,bt:0};
      const n=c.maximum_active_wake_segments+c.maximum_active_impact_waves;
      this.pool=Array.from({length:n},()=>({wave_origin:{}}));
      this.head=new Uint32Array(mask+1);
      // Pack the packet number (at most 1280 entries) and next link.
      // Even a 60 m sweep plus boundary padding fits in 21 link bits:
      // at most 22 × 22 cells per packet and 1280 active packets.
      this.links=new Uint32Array(n*32+1);
      this.indexStart=Infinity;
      this.indexEnd=-Infinity;
      this.dirty=false;
      this.refreshFaces();
    }

    refreshFaces() {
      const c=this.c, stats=this.stats, faces=this.faces;
      stats.reflections-=this.ambient;
      let n=0;
      for(let j=0;j<this.obstacles.length;j++){
        const face=this.obstacles[j], site=face.site??this.water;
        face.active=false;
        if(face.transition)face.transition.active=false;
        if(!site||!this.reflecting||!face.reflection)continue;
        const target=site.heightZone?this.water.target:site.target;
        for(let i=0;i<(target?2:1)&&stats.reflections<c.maximum_active_reflections;i++){
          const field=i?target:site.field??this.water.field;
          const w=field.main;
          if(!w||w.scripted)continue;
          const dot=w.fx*face.nx+w.fz*face.nz, gain=Math.abs(dot)*face.reflection;
          if(gain*w.amplitude<c.minimum_reflected_wave_amplitude)continue;
          const o=i?(face.transition??={...face,next:true}):face;
          o.spectrum=field; o.fading=!!target; o.active=true;
          o.main=w; o.gain=gain; o.fx=w.fx-2*dot*o.nx; o.fz=w.fz-2*dot*o.nz;
          o.range=w.wave_speed*c.reflected_wave_lifetime;
          faces[n++]=o;stats.reflections++;
        }
      }
      this.ambient=faces.length=n;
      // Masks grow only if the longest train at a face changes. Hash
      // collisions add candidates, never a second copy of a reflection.
      if(this.faceCells)for(let i=0;i<this.obstacles.length;i++){
        const o=this.obstacles[i];
        const reach=o.radius+Math.max(c.obstacle_flow_range,o.range||0,o.transition?.range||0);
        if(o.reach>=reach)continue;
        o.reach=reach;
        for(let x=Math.floor((o.x-reach)/cell);x<=Math.floor((o.x+reach)/cell);x++)
          for(let z=Math.floor((o.z-reach)/cell);z<=Math.floor((o.z+reach)/cell);z++)
            this.faceCells[hash(x,z)]|=1<<i;
      }
    }

    update(t) {
      this.time=t;
      const a=this.active;
      if(this.obstacles.length)this.refreshFaces();
      for(let i=a.length-1;i>=0;i--){
        const v=a[i], age=t-v.t;
        if(v.eddy&&(age>=v.eddyLife||age>=v.wave_lifetime||age<0)){
          v.eddy=false;this.stats.turbulence--;
        }
        if(age>=v.wave_lifetime || age<0) {
          this.stats[v.group]--;
          a[i]=a[a.length-1]; a.pop(); this.pool.push(v);
          this.dirty=true;
        } else {
          v.wave_radius=v.wave_speed*age+v.rail;
          if(v.echo && age>=v.echoTime) {
            v.echo=false;
            this.add(v.ex,v.ez,v.t+v.echoTime,v.ea,v.wavelength,v.efx,v.efz,"reflected",0,0,0,v.ep);
          }
        }
      }
    }

    rebuild(t) {
      // Reuse cell lists across additions and removals. Include a short
      // lookback for display interpolation and the pilot's forecast.
      // A seek in either direction refreshes bounds before sampling.
      const move=t==null || t<this.indexStart || t>this.indexEnd;
      if(move){
        const now=this.time??t;
        this.indexStart=t==null ? -Infinity : Math.min(now,t)-.04;
        this.indexEnd=t==null ? Infinity : Math.max(now+.8,t+.08);
      }
      this.head.fill(0);
      let i=0;
      for(let j=0;j<this.active.length;j++){
        const w=this.active[j];
        if(move)indexPacket(w,this.indexStart,this.indexEnd);
        const last=i+w.cellCount;
        if(last>=this.links.length){
          const links=new Uint32Array(Math.max(last+1,this.links.length*2));
          links.set(this.links);
          this.links=links;
        }
        for(let k=0;k<w.cellCount;k++){
          const h=w.cells[k];
          this.links[++i]=(this.head[h]<<11)|j; this.head[h]=i;
        }
      }
      this.dirty=false;
    }

    sample(out,x,z,t,kTime=0,rate=0) {
      if(!this.obstacles.length&&!this.active.length)return;
      if(this.dirty || (this.active.length && (t<this.indexStart || t>this.indexEnd))) this.rebuild(t);
      const h=hash(Math.floor(x/cell),Math.floor(z/cell));
      let bits=this.faceCells?this.faceCells[h]:0;
      if(!this.head[h]&&this.faceCells&&!bits) return;
      const f=this.field;
      f.height=f.dx=f.dz=f.rate=f.wake=f.vx=f.vz=f.turbulence=0;
      f.budget=f.bx=f.bz=f.bt=f.reflected=f.amplitude=f.aeration=0;
      f.turbulentX=f.turbulentZ=f.jetX=f.jetZ=0;
      for(let i=0;this.faceCells?bits:i<this.obstacles.length;i++){
        if(this.faceCells){i=31-Math.clz32(bits&-bits);bits&=bits-1}
        const o=this.obstacles[i];
        if(o.active)reflected(f,o,x,z,t,this.water,kTime,rate);
        if(o.transition?.active)reflected(f,o.transition,x,z,t,this.water,kTime,rate);
        // Even a perfectly absorbing face diverts a passing current.
        if(out.currentX||out.currentZ){
          const dx=x-o.x,dz=z-o.z, side=(dx*o.nz-dz*o.nx)/o.radius;
          const d=(dx*o.nx+dz*o.nz)/this.c.obstacle_flow_range;
          if(Math.abs(side)>=1||Math.abs(d)>=1)continue;
          const normal=out.currentX*o.nx+out.currentZ*o.nz;
          const shear=normal*this.c.reflection_flow_gain*((1-d*d)*(1-side*side))**2;
          out.currentX-=shear*o.nx;out.currentZ-=shear*o.nz;
          out.turbulence+=this.c.reflection_roughness*Math.abs(shear);
        }
      }
      // Test exact support while walking the chain. Most candidates in a
      // cell miss this point. Only enter the wave kernel for the survivors.
      for(let n=this.head[h];n;){
        const link=this.links[n], w=this.active[link&2047];
        n=link>>>11;
        const age=t-w.t;
        if(age<=w.delay || age>=w.wave_lifetime)continue;
        const px=x-w.x-age*w.cx, pz=z-w.z-age*w.cz;
        const travel=age*w.wave_speed;
        let along,side,dist;
        if(w.segment){
          along=(px*w.fx+pz*w.fz)/w.half;
          if(Math.abs(along)>=1)continue;
          side=px*w.fz-pz*w.fx;
          if(Math.abs(side)>Math.max(w.eddyRadius,w.rail+travel+w.width))continue;
        }else{
          const d2=px*px+pz*pz;
          if(d2>Math.max(w.eddyRadius,travel+w.width)**2)continue;
          dist=Math.sqrt(d2+.0625);
        }
        packet(f,w,t,age,px,pz,travel,along,side,dist);
      }
      out.turbulence+=f.turbulence;
      out.aeration+=f.aeration;
      out.turbulentX+=f.turbulentX*this.c.turbulence_strength;
      out.turbulentZ+=f.turbulentZ*this.c.turbulence_strength;
      out.jetX+=f.jetX; out.jetZ+=f.jetZ;
      const slope=this.c.maximum_combined_wave_steepness;
      if(!f.budget || !slope) return;
      // Soft saturation preserves continuity and attenuates the gradient by
      // the actual derivative of the transfer function at this point.
      const max=this.c.maximum_local_height, h0=f.height/max, b=f.budget/slope;
      const d=1/Math.sqrt(1+h0*h0+b*b), g=d*d*d*(1+b*b), e=d*d*d*f.height*b/slope;
      out.height+=f.height*d; out.wake=f.wake*d; out.reflected+=f.reflected*d;
      out.dx+=g*f.dx-e*f.bx; out.dz+=g*f.dz-e*f.bz; out.rate+=g*f.rate-e*f.bt;
      out.vx+=d*f.vx; out.vz+=d*f.vz;
      if(f.amplitude*d>out.amplitude){
        out.amplitude=f.amplitude*d; out.phase=f.phase;
        out.dirX=f.dirX; out.dirZ=f.dirZ; out.kx=f.kx; out.kz=f.kz;
        out.omega=f.omega; out.intrinsicOmega=f.intrinsicOmega;
      }
    }

    add(x,z,t,amplitude,wavelength,fx,fz,type,rail=0,half=0,owner=-1,phase=0,delay=0,
      cx,cz,asymmetry=0,jet=0,decay=1,depth,eddyLife,jetAngle) {
      const c=this.c, segment=type==="wake" || type==="bow", stats=this.stats;
      const reflected=type==="reflected";
      amplitude=Math.min(amplitude,.5*(segment?c.wake_wave_maximum_height:c.impact_wave_maximum_height));
      if(!Number.isFinite(x+z+t+amplitude+wavelength+fx+fz+rail+half+phase+delay) || amplitude<c.minimum_wave_amplitude ||
        Math.abs(x)+Math.abs(z)+Math.abs(t)>1e8||rail<0||rail>3||half<0||half>8||delay<0||
        (segment && (!half||!(fx*fx+fz*fz))) ||
        (reflected && (stats.reflections>=c.maximum_active_reflections||amplitude<c.minimum_reflected_wave_amplitude))||
        (segment ? stats.wakes>=c.maximum_active_wake_segments :
          stats.impacts+stats.reflections-this.ambient>=c.maximum_active_impact_waves)) return;
      if(cx==null||cz==null){
        const s=this.water?.sample(x,z,t,this.source);
        cx=s?.currentX??0;cz=s?.currentZ??0;depth=s?.depth;
      }
      if(!Number.isFinite(cx+cz+asymmetry+jet+decay))return;
      const w=this.pool.pop();
      w.x=w.wave_origin.x=x; w.z=w.wave_origin.z=z; w.t=t;
      w.direction=Math.atan2(fx,fz); w.amplitude=amplitude; w.wavelength=wavelength;
      w.wave_decay=segment?c.wake_wave_decay*decay:c.impact_wave_decay;
      w.wave_lifetime=segment?(type==="bow"?Math.min(c.wake_bow_lifetime,c.wake_wave_lifetime):c.wake_wave_lifetime):
        reflected?c.reflected_wave_lifetime:c.impact_wave_lifetime;
      w.type=type; w.phase=phase;
      w.depth=W.number(depth,c.water_depth,.2,1e4);
      W.component(w,c,w.depth,w);
      const norm=Math.hypot(fx,fz)||1;
      w.fx=fx/norm; w.fz=fz/norm;
      w.owner=owner; w.rail=rail; w.half=half; w.segment=segment;
      w.delay=delay; w.attack=c.local_attack; w.sampleTime=null;
      w.cx=cx;w.cz=cz;w.asymmetry=clamp(asymmetry,-.65,.65);w.jet=jet;w.decay=decay;
      // The wake spreads normal to the track through water. The jet is
      // aligned with the actual nozzle, including when the hull is skidding.
      w.jetAngle=Number.isFinite(jetAngle)?jetAngle:w.direction;
      w.jetDirX=Math.sin(w.jetAngle);w.jetDirZ=Math.cos(w.jetAngle);
      w.eddyRadius=c.turbulence_radius;
      w.rotation=c.turbulence_rotation;
      w.stern=type==="wake"?c.wake_stern_ratio:0;
      w.turbulenceDecay=c.turbulence_decay;
      w.churn=segment?c.wake_churn*(1+Math.abs(w.asymmetry)):c.impact_churn;
      w.air=segment?c.wake_aeration:c.impact_aeration;
      w.width=c.local_width*w.wavelength;
      w.bias=type==="reflected"?.5:c.impact_bias;
      // Replaying a seek can create a packet well after its birth tick.
      w.wave_radius=rail+w.wave_speed*Math.max(0,(this.water?.time??t)-t);
      // Keep all non-zero portions inside the spatial index, including
      // at extreme user-supplied lifetimes and wavelengths.
      w.width=Math.min(w.width,10);
      const drift=Math.max(Math.abs(cx),Math.abs(cz)),width=Math.max(rail+w.width,w.eddyRadius);
      w.wave_lifetime=Math.min(w.wave_lifetime,(30-half-width)/(w.wave_speed+.5*drift));
      if(w.wave_lifetime<=delay||w.amplitude<c.minimum_wave_amplitude){this.pool.push(w);return}
      const across=width+w.wave_lifetime*w.wave_speed;
      w.extent=half+across+drift*w.wave_lifetime;
      indexPacket(w,this.indexStart,this.indexEnd);
      // The eddy budget only governs rotating flow. A wake still carries
      // pump momentum and entrained air when every vortex slot is busy.
      w.plumeLife=Math.min(w.wave_lifetime,c.turbulence_lifetime);
      w.eddyLife=eddyLife??(stats.turbulence<c.maximum_active_turbulence_zones?w.plumeLife:0);
      w.eddy=w.eddyLife>w.delay&&(this.water?.time??t)-t<w.eddyLife;
      if(w.eddy)stats.turbulence++;
      w.group=segment?"wakes":type==="reflected"?"reflections":"impacts";
      stats[w.group]++;
      this.active.push(w); this.dirty=true;
      w.echo=false;
      if(!this.playback && this.reflecting && type!=="reflected") this.reflect(w);
      this.onAdd?.(w);
      return w;
    }

    // One finite reflecting face per packet. Pick the earliest illuminated
    // point, apply r = d - 2 (d dot n) n, schedule the echo at arrival.
    reflect(w) {
      const c=this.c;
      let first=w.wave_lifetime;
      for(let i=0;i<this.obstacles.length;i++){
        const o=this.obstacles[i];
        const px=o.x-w.x,pz=o.z-w.z;
        if(px*px+pz*pz>(w.extent+o.radius)**2) continue;
        const nx=o.nx,nz=o.nz;
        const offset=clamp(px*nz-pz*nx,-o.radius,o.radius);
        const x=px-offset*nz, z=pz+offset*nx;
        // Intersect a drifting circular front with a finite face. On a
        // wake use the actual chine normal, not the hull's velocity.
        let when,dx,dz;
        if(w.segment){
          const sign=Math.sign(x*w.fz-z*w.fx);
          dx=w.fz*sign;dz=-w.fx*sign;
          when=(x*dx+z*dz-w.rail)/(w.wave_speed+w.cx*dx+w.cz*dz);
          if(Math.abs((x-w.cx*when)*w.fx+(z-w.cz*when)*w.fz)>=w.half)continue;
        }else{
          const d2=x*x+z*z, dot=x*w.cx+z*w.cz;
          when=d2/(dot+Math.sqrt(dot*dot+d2*(w.wave_speed**2-w.cx**2-w.cz**2)));
          dx=(x-w.cx*when)/(when*w.wave_speed);dz=(z-w.cz*when)/(when*w.wave_speed);
        }
        if(!(when<first&&when>w.delay))continue;
        const dot=dx*nx+dz*nz;
        const amp=w.amplitude*o.reflection*Math.abs(dot)*Math.exp(-w.wave_decay*when)*(1-when/w.wave_lifetime)**2;
        if(!(amp>=c.minimum_reflected_wave_amplitude)) continue;
        first=when;
        w.echo=true; w.echoTime=when;
        w.ea=amp; w.ex=x+w.x; w.ez=z+w.z;
        w.efx=dx-2*dot*nx; w.efz=dz-2*dot*nz;
        w.ep=w.wave_phase+o.phase;
      }
    }

    impact(x,z,t,energy,dx=0,dz=0,type="impact",radius) {
      const c=this.c;
      if(!c.impact_wave_enabled || !Number.isFinite(energy) || energy<=0) return;
      const q=clamp(Math.sqrt(energy/c.impact_wave_reference_energy));
      const a=curve(c.impact_wave_energy_curve,q), len=Math.hypot(dx,dz)||1;
      const wavelength=radius==null ? c.impact_length_min+(c.impact_length_max-c.impact_length_min)*q :
        clamp(2*radius,c.impact_length_min,c.impact_length_max);
      return this.add(x,z,t,a,wavelength,dx/len,dz/len,type==="landing"?type:"impact");
    }

    // Generic traffic supplies its speed through the water. A rider has a
    // separate source below, including pump, trim and hull displacement.
    passingWake(x,z,t,fx,fz,speed) {
      const c=this.c;
      if(!c.wake_wave_enabled || speed<c.wake_min_speed)return;
      const q=clamp(speed/30);
      const a=.12*curve(c.wake_wave_amplitude_curve,q);
      const width=.55*curve(c.wake_width_curve,q);
      const length=curve(c.wake_wave_wavelength_curve,q);
      const half=clamp(.5*speed*c.wake_wave_emission_interval*c.wake_overlap,.6,4);
      return this.add(x,z,t,a,length,fx,fz,"wake",width,half);
    }

    emitWake(r,t) {
      const c=this.c, m=r.body;
      if(!c.wake_wave_enabled || r.jump || r.onRamp || !(m.depth>0)) return;
      const dt=t-r.waveEmitTime;
      if(dt>=0 && dt<c.wake_wave_emission_interval) {
        // Measure the gap from the advected patch, using its current at
        // birth, exactly as packet() does. Ground speed would bias spacing.
        const dx=r.x-r.waveEmitX-dt*(r.waveEmitCurrentX||0);
        const dz=r.z-r.waveEmitZ-dt*(r.waveEmitCurrentZ||0);
        if(dx*dx+dz*dz<c.wake_wave_emission_distance**2)return;
      }
      const s=r.surface??this.water?.sample(r.x,r.z,t,this.source);
      const vx=r.vx-(s?.vx??0),vz=r.vz-(s?.vz??0),speed=Math.hypot(vx,vz);
      if(!speed||speed<c.wake_min_speed)return;
      const cx=s?.currentX??0,cz=s?.currentZ??0;
      const spec=r.speedConfig, speedRatio=clamp(speed/(spec.curve_speed||1));
      const fx=vx/speed, fz=vz/speed;
      const brake=clamp(Math.max(r.bucket||0,r.brake?.actual||0));
      const drive=clamp(r.jetOutput??r.jet??0);
      const surge=clamp((r.acceleration||0)/c.wake_reference_acceleration);
      const plane=clamp(r.planing||0),trim=Math.abs(r.trim||0);
      const load=clamp(c.wake_slip_gain*((r.slip||0)/speed+(r.bank||0))+
        c.wake_steer_gain*(r.yawRate||0),-.65,.65);
      const wet=clamp((m.wettedArea??m.area??1)/(m.area||1));
      // Compare the displaced mass with the mass supported at rest.
      // The equivalent draft is V / area and would cancel V exactly.
      const density=m.localDensity||s?.density||m.water_density||c.water_density;
      const volume=m.displaced_water_volume==null?1:
        clamp(m.displaced_water_volume*density/m.total_mass_kg,0,1.5);
      const response=1+surge*c.wake_acceleration_gain+brake*c.wake_brake_gain+trim*c.wake_trim_gain;
      const amp=spec.wake_amplitude*curve(c.wake_wave_amplitude_curve,speedRatio)*
        Math.sqrt(m.total_mass_kg/c.wake_reference_mass)*clamp(m.depth/c.wake_min_depth)*
        (c.wake_displacement+c.wake_planing_gain*plane+c.wake_jet_gain*drive)*
        (1+c.wake_hull_gain*(m.rail-.5))*response*clamp(1+c.wake_wet_gain*(wet+volume-2),.2,1.3);
      const len=curve(c.wake_wave_wavelength_curve,speedRatio)*Math.sqrt(m.arm);
      const wide=curve(c.wake_width_curve,speedRatio)*(1+c.wake_width_gain*Math.abs(load));
      // A deployed bucket alone moves no water. Use the resolved pump
      // force for a live craft. Lab sources may only supply a bucket level.
      const q=r.brake, p=r.brakeConfig;
      const reverse=p&&q?clamp(((q.force||0)+(q.reverseForce||0))/(p.maximum_braking_force||1)):brake;
      const jet=c.wake_jet_velocity*(reverse-(p&&q?1:1-brake)*drive*(1+surge*c.wake_acceleration_gain));
      const jetAngle=(Number.isFinite(r.yaw)?r.yaw:Math.atan2(fx,fz))+
        (r.nozzle||0)*(jet>0?(p?.reverse_nozzle_ratio??1):1);
      const decay=clamp(1+c.wake_brake_decay*brake-c.wake_acceleration_decay*surge,.1,4);
      const half=clamp(c.wake_overlap*Math.min(c.wake_wave_emission_distance,c.wake_wave_emission_interval*speed),1.3,8);
      // The near field is already counted by the hull's pressure and
      // resistance solver. Release only after the finite patch clears it.
      // This is a property of the wave, not an exclusion of its owner.
      const delay=(half+m.arm*.6)/speed;
      const wake=this.add(r.x-m.arm*fx,r.z-m.arm*fz,t,amp,len,fx,fz,"wake",m.rail*wide,half,r.id,0,delay,
        cx,cz,load,jet,decay,s?.depth,undefined,jetAngle);
      if(wake) {
        r.waveEmitTime=t; r.waveEmitX=r.x; r.waveEmitZ=r.z;
        r.waveEmitCurrentX=cx;r.waveEmitCurrentZ=cz;
        const bow=amp*c.wake_bow_ratio*(1-.46*plane);
        const bowDelay=delay+2*m.arm/speed;
        if(bowDelay<c.wake_bow_lifetime)
          this.add(r.x+m.arm*fx,r.z+m.arm*fz,t,bow,len*c.wake_bow_length,fx,fz,"bow",m.rail*.8*wide,half,r.id,0,bowDelay,
            cx,cz,load,0,decay,s?.depth);
      }
      return wake;
    }
  }
  W.Locals=Locals;
})();
