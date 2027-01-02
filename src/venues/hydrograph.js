"use strict";

// Static bathymetry is local to the selected plan. Rasterise the centreline
// foot once, not once per hull point, camera query or water vertex. A single
// sheet is sufficient for these non-intersecting canals. Islands and dry
// areas are occluded with real banks. Never evaluate an extra sea at y=0.
SeaRace.hydrograph = (() => {
  const {smooth,mod}=SeaRace.channels;
  const {clamp}=SeaRace.math;
  const cache=new WeakMap(), pitch=3, inv=1/pitch;
  function soundings(t) {
    const {plan,branch:b,length:L}=t,{water,waterLevels,lock}=plan.geography;
    const amplitude=Math.max(...waterLevels.map(p=>Math.abs(p[1])))+(lock?.stroke??0);
    const min=[Infinity,Infinity], max=[-Infinity,-Infinity], path=[];
    function point(p,station,edge,half) {
      min[0]=Math.min(p.x,min[0]);min[1]=Math.min(p.z,min[1]);
      max[0]=Math.max(p.x,max[0]);max[1]=Math.max(p.z,max[1]);
      path.push({x:p.x,z:p.z,fx:p.fx,fz:p.fz,station,edge,half});
    }
    const n=Math.ceil(L/4);
    for(let i=0;i<n;i++) {
      const m=L*i/n;
      point(t.canonical(m),m,0,t.widthAt(t.toRace(m)));
    }
    for(let i=0;i<t.branchTable.length;i+=8){
      const f=i/(t.branchTable.length-1);
      const q=SeaRace.reservations.branchAt(t,f);
      point(t.branchTable[i],(t.venue.split+(t.venue.merge-t.venue.split)*f)*.01*L,1,t.widthAt(q,"B"));
    }
    // A non-zero reach can extend into a mooring pocket. Include its
    // actual bounds rather than letting it fall off the soundings texture.
    if(amplitude)for(const a of plan.anchors) {
      if(a.layer!=="shore"&&a.layer!=="water")continue;
      const r=a.footprint.radius+12,p=a.pose;
      min[0]=Math.min(min[0],p.x-r);min[1]=Math.min(min[1],p.z-r);
      max[0]=Math.max(max[0],p.x+r);max[1]=Math.max(max[1],p.z+r);
    }
    const range=Math.ceil((t.waterWidth+28)*inv), x0=Math.floor(min[0]*inv)-range-2,z0=Math.floor(min[1]*inv)-range-2;
    const cols=Math.ceil(max[0]*inv)-x0+range+3,rows=Math.ceil(max[1]*inv)-z0+range+3;
    const size=cols*rows;
    const dist=new Float32Array(size).fill(Infinity), nearest=new Uint16Array(size);
    const depth=new Float32Array(size).fill(water.depth);
    const level=amplitude?new Float32Array(size):null;
    const chamber=lock?{...lock,mask:new Float32Array(size),x0:cols,z0:rows,x1:0,z1:0}:null;
    for(let i=0;i<path.length;i++){
      const p=path[i],a=p.x*inv-x0,b=p.z*inv-z0,u=Math.round(a),v=Math.round(b);
      for(let j=v-range;j<=v+range;j++) {
        const d=(j-b)*(j-b);
        for(let k=u-range,r=j*cols+k;k<=u+range;k++,r++) {
          const e=d+(k-a)*(k-a);
          if(e>=dist[r])continue;
          dist[r]=e;nearest[r]=i;
        }
      }
    }
    const d=t.venue;
    for(let j=0,r=0;j<rows;j++)for(let i=0;i<cols;i++,r++) {
      const delta=Math.sqrt(dist[r])*pitch;
      if(delta>t.waterWidth+24)continue;
      const p=path[nearest[r]],dx=(i+x0)*pitch-p.x,dz=(j+z0)*pitch-p.z;
      const along=(dx*p.fx+dz*p.fz)/(p.edge?b.ratio:1);
      const s=mod(p.station+along,L)/L;
      const shore=p.edge?Math.max(14,p.half+7):t.waterWidth;
      const entrance=smooth((s-d.split*.01+.035)/.07),exit=smooth((s-d.merge*.01+.035)/.07);
      const deep=water.depth*(.74+.26*entrance-.24*p.edge*smooth(Math.min(s-d.split*.01,d.merge*.01-s)/.06)+
        .14*exit-.4*smooth((s-.92)/.08));
      const shallow=smooth((delta-p.half*.64)/(shore-.64*p.half));
      const rim=smooth((delta-shore)/13);
      depth[r]=Math.max(.7,(deep+Math.sin(27*s+d.bend*.31)*1.25)*(1-shallow)+1.15*shallow+rim*(water.depth-1.15));
      // Dredged branch floor. Leave room under the pilot on its
      // shallowest landing, then let localized shelves override it.
      if(p.edge&&delta<p.half+5){
        const full=smooth(Math.min(s-d.split*.01,d.merge*.01-s)/.06);
        const limit=d.mechanic==="shoal"?3.25:7.85;
        depth[r]+=full*Math.min(0,limit-depth[r]);
      }
      if(level)level[r]=SeaRace.basins.level(waterLevels,s)*(1-smooth((delta-t.waterWidth)/23));
      if(chamber&&!p.edge&&s*L>lock.start&&s*L<lock.end&&delta<p.half+10) {
        const head=smooth((s*L-lock.start)/(lock.first-lock.start));
        const tail=smooth((lock.end-s*L)/(lock.end-lock.last));
        chamber.mask[r]=head*tail*smooth((p.half+10-delta)/7);
        chamber.x0=Math.min(chamber.x0,i-2);chamber.x1=Math.max(chamber.x1,i+2);
        chamber.z0=Math.min(chamber.z0,j-2);chamber.z1=Math.max(chamber.z1,j+2);
      }
    }
    // A moored or diving exhibit has its own deep-water pocket. Do not
    // flatten the in-channel shelf that conveys actual loss of propulsion.
    for(const a of plan.anchors) {
      const moored=a.layer==="water";
      const bank=a.layer==="shore";
      if(!moored&&!bank&&a.layer!=="bed")continue;
      const w=a.footprint.radius+12;
      const datum=t.stillLevel(a.progress);
      const target=bank?0:Math.max(3,datum-a.heightRange[0]+.42);
      const x=a.pose.x*inv-x0,z=a.pose.z*inv-z0,h=Math.ceil(w*inv);
      for(let j=Math.max(0,Math.floor(z-h));j<rows&&j<=z+h;j++)
        for(let i=Math.max(0,Math.floor(x-h));i<cols&&i<=x+h;i++) {
          const k=j*cols+i;
          const weight=smooth((w-pitch*Math.hypot(i-x,j-z))/9);
          depth[k]+=Math.max(0,target-depth[k])*weight;
          if(level&&(bank||moored)) {
            const protectedReach=1-smooth((Math.sqrt(dist[k])*pitch-t.waterWidth+3)/6);
            level[k]+=(datum-level[k])*(1-protectedReach)*weight;
          }
        }
    }
    return {x0,z0,cols,rows,pitch,depth,level,amplitude,chamber,
      bytes:depth.byteLength+(level?.byteLength||0)+(chamber?.mask.byteLength||0)};
  }

  // Tensor cubic B-spline, positive weights and continuous velocities.
  // Only the water moves. Raising both the datum and the water column by
  // the same amount keeps the surveyed floor fixed under the lift.
  function cycle(grid,x,z,t,out) {
    const c=grid.chamber,u=x*inv-grid.x0,v=z*inv-grid.z0;
    if(u<=c.x0||u>=c.x1||v<=c.z0||v>=c.z1)return;
    const i=Math.floor(u),j=Math.floor(v),a=u-i,f=v-j,aa=1-a;
    const w0=aa*aa*aa/6,w1=(4-6*a*a+3*a*a*a)/6,w3=a*a*a/6,w2=1-w0-w1-w3;
    const d0=-aa*aa/2,d1=a*(1.5*a-2),d3=a*a/2,d2=-d0-d1-d3;
    const m=c.mask;
    let h=0,dx=0,dz=0;
    for(let k=-1;k<=2;k++) {
      const b=f-k,q=Math.abs(b),r=(j+k)*grid.cols+i;
      const w=q<1?2/3-q*q+.5*q*q*q:(2-q)*(2-q)*(2-q)/6;
      const slope=q<1?b*(1.5*q-2):-.5*Math.sign(b)*(2-q)*(2-q);
      const row=w0*m[r-1]+w1*m[r]+w2*m[r+1]+w3*m[r+2];
      h+=w*row;
      dx+=w*(d0*m[r-1]+d1*m[r]+d2*m[r+1]+d3*m[r+2]);
      dz+=slope*row;
    }
    if(h<=0)return;
    SeaRace.basins.strokeAt(c,t,out);
    dx*=inv*out.lockRise;dz*=inv*out.lockRise;
    out.lockRise*=h;out.lockRate*=h;
    out.baseline+=out.lockRise;out.depth+=out.lockRise;
    out.gradeX+=dx;out.depthX+=dx;
    out.gradeZ+=dz;out.depthZ+=dz;
  }

  function sampleBed(g,x,z,out) {
    const u=x*inv-g.x0,v=z*inv-g.z0;
    out.baseline=out.gradeX=out.gradeZ=out.depthX=out.depthZ=0;
    if(u<0||v<0||u>=g.cols-1||v>=g.rows-1) return;
    const i=u|0,j=v|0,r=j*g.cols+i,b=r+g.cols;
    const a=u-i,f=v-j,d=g.depth;
    out.depth=(1-f)*((1-a)*d[r]+a*d[r+1])+f*((1-a)*d[b]+a*d[b+1]);
    out.depthX=inv*((1-f)*(d[r+1]-d[r])+f*(d[b+1]-d[b]));
    out.depthZ=inv*((1-a)*(d[b]-d[r])+a*(d[b+1]-d[r+1]));
    const y=g.level;
    if(!y)return;
    const p=(1-a)*y[r]+a*y[r+1],q=(1-a)*y[b]+a*y[b+1];
    out.baseline=(1-f)*p+f*q;
    out.gradeX=inv*((1-f)*(y[r+1]-y[r])+f*(y[b+1]-y[b]));
    out.gradeZ=inv*(q-p);
  }

  // Local masks and their analytic derivatives. Water clocks have the
  // 3 s pre-start already added, including during replay reconstruction.
  function apply(a,out,x,z,t,survey=false) {
    const dx=x-a.x,dz=z-a.z;
    if(Math.abs(dx)>=a.range||Math.abs(dz)>=a.range)return;
    const f=(dx*a.fx+dz*a.fz)/a.length,u=(dx*a.rx+dz*a.rz)/a.width;
    const d=f*f+u*u;
    if(d>=1)return;
    const fade=clamp((1-d)*1.65),w=fade*fade*(3-2*fade);
    const grad=-19.8*fade*(1-fade);
    const gx=grad*(f*a.fx/a.length+u*a.rx/a.width);
    const gz=grad*(f*a.fz/a.length+u*a.rz/a.width);
    if(a.kind==="shelf"||a.kind==="floe") {
      const dh=a.strength-out.depth;
      out.depthX+=dh*gx-w*out.depthX;
      out.depthZ+=dh*gz-w*out.depthZ;
      out.depth+=dh*w;
      if(survey)return;
    }
    const phase=t*a.frequency+a.phase;
    const pulse=.5+.5*Math.sin(phase);
    const k=a.strength;
    let h=0,rx=0,rz=0,rate=0,speed=0,foam=0;
    out.modifiers|=a.mask;
    if(w>out.influence) {out.influence=w;out.action=a.id;out.material=a.kind;}
    switch(a.kind) {
      case "lock":
      case "flow":
      case "jet":
      case "tide": {
        const jet=a.kind==="jet";
        speed=k*(jet?smooth((pulse-.4)*2.5):a.kind==="tide"?1.8*pulse-.8:.62+.38*pulse);
        foam=Math.abs(speed)*.17;
        out.turbulence+=foam*w*.32;
        out.aeration+=foam*w*.19;
        if(jet){
          out.resistance+=foam*w*.48;
          out.mist+=foam*w*.66;
        }
        break;
      }
      case "curtain":
        speed=k;
        out.resistance+=.68*w;
        out.mist+=.88*w;
        out.aeration+=.39*w;
        foam=.92;
        break;
      case "mist":
        out.mist+=k*w*(.64+.36*pulse);
        out.turbulence+=.14*w;
        foam=.43;
        break;
      case "gust":
        out.gustX+=a.ux*k*(.28+.72*pulse)*w;
        out.gustZ+=a.uz*k*(.28+.72*pulse)*w;
        out.turbulence+=.12*w;
        foam=.34;
        break;
      case "oil":
        out.grip-=k*w*.79;
        out.foam*=1-.83*w;
        out.pollution+=w;
        break;
      case "weed":
        out.grip-=k*w*.34;
        out.resistance+=k*w*.63;
        out.plants+=w;
        break;
      case "floe":
      case "shelf":
        out.resistance+=w*.67;
        out.aeration+=w*.26;
        out.surf+=w*.78;
        foam=.37;
        break;
      case "vent": {
        const valve=smooth((pulse-.38)/.52);
        h=.31*valve;
        rate=.31*6*clamp((pulse-.38)/.52)*(1-clamp((pulse-.38)/.52))*.5*a.frequency*Math.cos(phase)/.52;
        out.lift=Math.max(out.lift,w*valve*k);
        out.aeration+=.56*w*valve;
        foam=.23+.69*valve;
        break;
      }
      case "swirl": {
        // Bounded Rankine core, tangential exit, no singularity at r=0.
        const rad=Math.sqrt(dx*dx+dz*dz),core=.26*a.width;
        const vel=w*k/Math.max(core,rad);
        const turn=Math.sign(a.angle),inward=clamp(.24+.54*(1-d));
        out.currentX+=vel*(turn*dz-inward*dx);
        out.currentZ+=vel*(-turn*dx-inward*dz);
        out.vortex+=turn*w;
        h=-.46*(1-d);
        rx=.92*(f*a.fx/a.length+u*a.rx/a.width);
        rz=.92*(f*a.fz/a.length+u*a.rz/a.width);
        foam=.92;
        break;
      }
      case "foam":
        foam=k;
        out.turbulence+=.27*w;
        break;
      default: {
        const wake=a.kind==="wake",surge=a.kind==="surge";
        const along=dx*a.ux+dz*a.uz,across=dz*a.ux-dx*a.uz;
        const zeta=a.k*along-phase;
        const secondary=wake?a.k*across*1.17+phase*.91:0;
        const envelope=surge?(.5+.5*pulse):1;
        const A=k*envelope*(wake?.64:1), p=Math.sin(zeta),q=Math.sin(secondary);
        const derivative=A*a.k*Math.cos(zeta),cross=wake?A*a.k*1.17*Math.cos(secondary):0;
        h=A*(p+q);
        rx=derivative*a.ux-cross*a.uz;
        rz=derivative*a.uz+cross*a.ux;
        rate=-A*a.frequency*Math.cos(zeta)+(wake?.91*A*a.frequency*Math.cos(secondary):0)+
          (surge?.25*a.frequency*Math.cos(phase)*k*p:0);
        out.vx+=w*A*a.frequency*(a.ux*p-a.uz*q);
        out.vz+=w*A*a.frequency*(a.uz*p+a.ux*q);
        foam=.19+.42*Math.max(0,p+q);
      }
    }
    out.currentX+=a.ux*w*speed; out.currentZ+=a.uz*w*speed;
    out.height+=w*h; out.rate+=w*rate;
    out.dx+=gx*h+w*rx;out.dz+=gz*h+w*rz;
    out.surf+=foam*w;
    // Flecks, not a continuous opaque white patch. The visible swell
    // and current markings also carry direction in both render paths.
    out.foam+=foam*w*(a.kind==="vent"||a.kind==="curtain"?.58:.27);
    out.spray+=w*foam;
  }
  function create(track) {
    const plan=track.plan;
    let grid=cache.get(plan);
    if(!grid){
      grid=soundings(track);
      cache.set(plan,grid);
      plan.runtime.memoryEstimate+=grid.bytes;
    }
    const {water}=plan.geography;
    const actions=plan.runtime.actions;
    const shelves=actions.filter(a=>a.kind==="shelf"||a.kind==="floe");
    return {grid,water,actions,shelves,relief:grid.amplitude,signature:plan.verification.signature};
  }
  // This is the static cross-section used by the seabed mesh and plants.
  // It is independent of wind, playback time and graphics settings.
  function survey(field,x,z,out={}) {
    out.depth=field.water.depth;
    sampleBed(field.grid,x,z,out);
    for(const a of field.shelves)apply(a,out,x,z,0,true);
    out.floor=out.baseline-out.depth;
    return out;
  }

  // Limit trough depth over submerged shelves. A rational continuation
  // matches both value and slope at the join and preserves 0.55 m of
  // water. Include the spatial derivative of the moving limit in normals.
  function breakShoal(out) {
    const capacity=Math.max(.1,out.depth-.55),value=out.height;
    if(value>=-.4*capacity)return;
    const u=-value/capacity,inv=.6/(u+.2);
    const slope=inv*inv,compressed=.4+.6*(1-inv);
    const bedSlope=out.depth>.65?u*slope-compressed:0;
    out.dx=out.dx*slope+out.depthX*bedSlope;
    out.dz=out.dz*slope+out.depthZ*bedSlope;
    out.rate=out.rate*slope+out.lockRate*bedSlope;
    out.height=-capacity*compressed;
    out.surf+=1-slope;
  }
  function sample(field,out,x,z,t,enabled) {
    const base=field.water;
    out.influence=out.modifiers=out.lift=out.gustX=out.gustZ=out.mist=out.resistance=0;
    out.grip=1;out.action=null;out.material=base.id;
    out.lockRise=out.lockRate=0;
    out.plants=base.growth*.1;out.pollution=base.film*.12;
    sampleBed(field.grid,x,z,out);
    if(enabled)for(let i=0;i<field.actions.length;i++)apply(field.actions[i],out,x,z,t);
    if(enabled&&field.grid.chamber)cycle(field.grid,x,z,t,out);
    out.grip=clamp(out.grip,.18,1);
    out.resistance=clamp(out.resistance);
    out.mist=clamp(out.mist);
    out.foam*=.75+.48*base.foam;
  }
  // Only present on a charted basin. Callers may reuse the same batch
  // for a different surface, including one without a seabed survey.
  const attributes = [
    "material", "influence", "grip", "resistance", "lift", "gustX", "gustZ",
    "mist", "plants", "pollution", "baseline", "gradeX", "gradeZ", "depthX", "depthZ"
  ];
  function clearSample(out) {
    for (const key of attributes) delete out[key];
  }
  return Object.freeze({create,sample,sampleBed,survey,breakShoal,clearSample});
})();
