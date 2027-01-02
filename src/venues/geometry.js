"use strict";

// Coordinates in metres. Only the main centreline carries official stations.
// The bypass has its own metre table and the two common checkpoint sections
// map it affinely into the main interval. Both directions use the same samples.
SeaRace.channels = (() => {
  const tau = 2 * Math.PI;
  const unit = x => Math.max(0, Math.min(1, x));
  const smooth = x => { x = unit(x); return x*x*(3-2*x); };
  const mod = (x,l) => x-l*Math.floor(x/l);
  function offset(cage, f) {
    return cage[0]*Math.sin(Math.PI*f)**2 * (1+cage[1]*(f-.5)+cage[2]*Math.sin(tau*f));
  }

  // Derivatives of the lateral-offset curve use dP/ds = (1 - k*u)T + u'R.
  // This avoids noisy second differences of the half-metre interpolation.
  function bypass(track,d,scale) {
    const cage=SeaRace.axes[d.id], from=d.split*.01*track.length;
    const span=(d.merge-d.split)*.01*track.length;
    const count=Math.ceil(span*2), raw=[], frames=[];
    let length=0;
    for(let i=0;i<=count;i++) {
      const t=i/count, u=offset(cage,t)*scale*d.side;
      const p=track.canonical(from+span*t,u);
      const h=1e-5;
      const du=(offset(cage,t+h)-offset(cage,t-h))*scale*d.side/(2*h*span);
      const fade=1-p.curvature*u;
      if(fade<.23) throw Error(d.id+" B folds back on M at "+t);
      const inv=1/Math.hypot(fade,du);
      if(i) length+=Math.hypot(p.x-raw[i-1].x,p.z-raw[i-1].z);
      raw.push({x:p.x,z:p.z,fx:(p.fx*fade+p.rx*du)*inv,fz:(p.fz*fade+p.rz*du)*inv,
        parent:from+span*t,offset:u,s:length});
    }
    const n=Math.ceil(length*2);
    for(let i=0,j=0;i<=n;i++) {
      const s=i*length/n;
      while(j+2<raw.length && raw[j+1].s<s) ++j;
      const a=raw[j], b=raw[j+1], t=(s-a.s)/(b.s-a.s);
      const fx=a.fx+(b.fx-a.fx)*t, fz=a.fz+(b.fz-a.fz)*t, inv=1/Math.hypot(fx,fz);
      frames.push({s,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,fx:fx*inv,fz:fz*inv,
        k:0,parent:a.parent+(b.parent-a.parent)*t,offset:a.offset+(b.offset-a.offset)*t});
    }
    for(let i=0;i<=n;i++) {
      const a=frames[Math.max(0,i-2)], b=frames[Math.min(n,i+2)];
      frames[i].k=(a.fx*b.fz-b.fx*a.fz)/(b.s-a.s);
    }
    return {length,n,frames};
  }

  function span(d,reverse,sprint) {
    const bounds=sprint && d.span ? d.span : [0,1];
    const start=reverse ? bounds[1] : bounds[0], sign=reverse?-1:1;
    return {start, sign, size:bounds[1]-bounds[0],
      split:sign*((reverse?d.merge:d.split)/100-start),
      merge:sign*((reverse?d.split:d.merge)/100-start)};
  }

  function install(track,d,scale,view) {
    const L=track.length, sign=view.sign;
    const split=view.split*L, merge=view.merge*L, span=merge-split;
    const curve=bypass(track,d,scale), ratio=curve.length/span;
    const side=sign*d.side;
    const clearance=SeaRace.passages.section({venue:d}).clearance;
    // Beam, the rolled rail and the lateral slip distance during a reaction.
    // A standard approach admits two hulls even at the smallest scale.
    const beam=Math.max(2.4,...(SeaRace.fleet?.vehicles??[]).map((_,id)=>SeaRace.fleet.spec(id).beam));
    const swept=beam+.82+Math.min(1.45,.039*36);
    const floor=2*swept+1.6;
    const narrow=Math.max(5.6,swept*.5+3.26)+(d.mechanic==="slalom"?0:.65)+
      .4*(scale-.7)+Math.max(-.35,Math.min(.4,(track.width-16)*.14));
    const wave=SeaRace.axes[d.id][1], tip=SeaRace.axes[d.id][2], bend=Math.abs(d.bend)*.01;
    function widthAt(distance,edgeId="M") {
      const q=mod(distance,L);
      if(edgeId==="B" && q>=split && q<=merge) {
        const f=sign===1?(q-split)/span:(merge-q)/span;
        const w=narrow+1.15*(1+Math.cos(tau*f+wave*3))+
          (d.mechanic==="slalom" ? 1.65*(1+Math.cos(tau*4*f)):0);
        const t=smooth(Math.min(f,1-f)/.24);
        return (1-t)*widthAt(distance)+t*w;
      }
      const p=mod(view.start+sign*q/L,1);
      const taper=smooth(Math.min(p,1-p)/.09);
      const reach=smooth((p-.01*d.split+.035)/.06)*smooth((.01*d.merge+.035-p)/.06);
      const tempo=1.5+tip*3.4;
      const inset=1.4*(1-Math.cos(tau*2*(p-bend)))+.45*(1-Math.cos(tau*(p*5-wave)))+
        tempo*reach+ (d.mechanic==="slalom"?1.3*(1+Math.sin(tau*8*p)):0);
      return Math.max(floor,track.width-inset*taper);
    }
    function routePath(edgeId,distance,lane=0,out={}) {
      const q=mod(distance,L);
      // Subtracting a reverse station from finishDistance can cross a node
      // by one ULP. Keep the requested edge's one-sided curvature there.
      if(edgeId!=="B" || q<split-1e-8 || q>merge+1e-8) return track.path(distance,lane,out);
      const v=unit((sign===1?q-split:merge-q)/span)*curve.n;
      const i=Math.min(curve.n-1,Math.max(0,Math.floor(v))), a=curve.frames[i],b=curve.frames[i+1];
      const t=v-i, x=a.fx+(b.fx-a.fx)*t,z=a.fz+(b.fz-a.fz)*t, inv=sign/Math.sqrt(x*x+z*z);
      out.fx=x*inv; out.fz=z*inv; out.rx=-out.fz; out.rz=out.fx;
      out.x=a.x+(b.x-a.x)*t+lane*out.rx;
      out.z=a.z+(b.z-a.z)*t+lane*out.rz;
      out.yaw=Math.atan2(out.fx,out.fz);
      out.curvature=sign*(a.k+(b.k-a.k)*t);
      return out;
    }
    const branch={split,merge,side,span,ratio,clearance,width:narrow,length:curve.length};
    // At a fork the outer bank keeps 30 m. The inner shoal may use only the
    // gap shared by both envelopes and only once they are physically apart.
    function dividerAt(distance,edgeId="M") {
      const q=mod(distance,L);
      if(q<=split || q>=merge) return Infinity;
      const f=sign===1?(q-split)/span:(merge-q)/span;
      const frame=curve.frames[Math.round(f*curve.n)];
      const gap=edgeId==="B"?Math.abs(frame.offset):offset(SeaRace.axes[d.id],f)*scale;
      const main=widthAt(edgeId==="B"?track.toRace(frame.parent):distance);
      const extra=gap-main-narrow;
      if(extra<5.4) return Infinity;
      return edgeId==="B" ? gap-main-extra*.46 : main+extra*.46;
    }
    Object.assign(track,{routePath,widthAt,dividerAt,branch,branchTable:curve.frames,
      venue:d,scale,sign,origin:view.start*L,finishDistance:view.size*L,
      sprint:view.size<1,edgeSpan:span,beam});
  }

  // Selector previews use a short arc table. No graph, scene or moving
  // objects are constructed. Positions are actual scaled metres.
  function preview(d,view,sample,points,scale) {
    const steps=48,n=points.length*steps, p=[];
    let L=0;
    for(let i=0;i<=n;i++) {
      const a=sample(points,Math.floor(i/steps)%points.length,(i%steps)/steps);
      if(i) L+=Math.hypot(a.x-p[i-1].x,a.z-p[i-1].z);
      p.push({...a,s:L});
    }
    function at(t,u=0) {
      const distance=mod(view.start+view.sign*t,1)*L;
      let a=0,b=n;
      while(b-a>1) {
        const j=(a+b)>>1;
        if(p[j].s<distance) a=j; else b=j;
      }
      const f=(distance-p[a].s)/(p[b].s-p[a].s);
      return {x:scale*(p[a].x+(p[b].x-p[a].x)*f-(p[a].fz+(p[b].fz-p[a].fz)*f)*u),
        z:scale*(p[a].z+(p[b].z-p[a].z)*f+(p[a].fx+(p[b].fx-p[a].fx)*f)*u)};
    }
    const main=Array.from({length:145},(_,i)=>at(i*view.size/144));
    if(!d)return {main,branch:[],length:L*scale,split:null,merge:null,side:0,closed:true,secret:false};
    const branch=Array.from({length:49},(_,i)=>{
      const f=i/48;
      return at(view.split+(view.merge-view.split)*f,offset(SeaRace.axes[d.id],view.sign>0?f:1-f)*d.side);
    });
    return {main,branch,length:L*scale*view.size,split:view.split*L*scale,merge:view.merge*L*scale,
      side:view.sign*d.side,closed:view.size===1,secret:d.secret};
  }
  return Object.freeze({span,install,preview,mod,smooth});
})();
