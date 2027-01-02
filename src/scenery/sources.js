"use strict";

// Point and line sources rise out of the optical footprints in flow.js.
// These are only spray, foam and plants. The solver owns the impulse and the
// phase, and keeps running with the same input even if a draw pass is skipped.
SeaRace.sources=(()=>{
  const {M,Model,Batch,pose,stream,mix,TAU}=SeaRace.sceneryKit;
  const {smooth}=SeaRace.channels;
  const water=0xb6dfdf,peak=0xecfaf6;
  function animated(world,a,transform) {
    const {x,y,z,frequency,phase}=a;
    const batch=new Batch((t,w)=>{
      const level=w?.height?.(x,z,t)??y;
      const clock=frequency*t+phase;
      return transform(x,level,z,t,clock,.5+.5*Math.sin(clock),w?.route?.reduced);
    },256);
    world.parts.push(batch);
    return new Model(batch);
  }
  // Jets taper and break into droplets on the descending arm of a parabola.
  // Local +z is the transport vector, not necessarily the racing line.
  function spout(world,a,lod,q) {
    const vent=a.kind==="vent",yaw=Math.atan2(a.ux,a.uz);
    const m=animated(world,a,(x,y,z,t,c,u,still)=>{
      const v=vent?smooth((u-.38)/.52):smooth((u-.4)*2.5);
      const mat=pose(x,y-.07,z,yaw);
      mat[5]=.075+.925*v;
      if(!still) {
        mat[4]=.032*Math.sin(5.2*t)*v;
        mat[6]=.058*Math.cos(4.5*t)*v;
      }
      return mat;
    });
    const h=vent?Math.min(6.6,a.strength):Math.min(3.1,.69*a.strength);
    const n=[17,10,5][lod],stages=lod===0?7:4;
    for(let i=0;i<n;++i) {
      const angle=i*TAU/n, large=i%4===0;
      const reach=vent?q(1,2.1):a.width*q(.51,.89);
      const u=vent?.27*Math.cos(angle):q(-1.6,1.6);
      const v=vent?.27*Math.sin(angle):-reach;
      const du=vent?(reach-.38)*Math.cos(angle):q(-.61,.61);
      const dv=vent?(reach-.38)*Math.sin(angle):2*reach;
      const arc=h*q(large?.79:.46,1),base=large?.15:.074;
      const point=s=>[u+du*s,-.22+4*s*(1-s)*arc,v+dv*s];
      let p=point(0);
      for(let j=1;j<=stages;++j) {
        const f=j/stages,end=point(f);
        m.rod(p,end,base*(1.2-.66*f),base*(1.13-.66*f),mix(water,peak,f),j<2?M.falls:M.spray,lod===0?5:3);
        p=end;
      }
      if(!lod)for(let j=0;j<4;j++) {
        const [x,y,z]=point(q(.29,.92)),size=q(.038,.089),dx=q(-.21,.21);
        m.tri([x+dx,y,z],[x+dx+size,y+size*2,z+size],[x+dx-size,y+.05,z+size],peak,M.spray);
      }
    }
  }
  function veil(world,a,lod,q,roof) {
    const falls=a.kind==="curtain",gust=a.kind==="gust";
    const yaw=gust?Math.atan2(a.ux,a.uz):a.yaw;
    const m=animated(world,a,(x,y,z,t,c,u,still)=>{
      const v=still?.5:u;
      const mat=pose(x,falls?a.y:y,z,yaw);
      if(!falls)mat[5]=gust?.65+.35*v:.57+.43*v;
      const lean=falls?.015:gust?.3:.12;
      mat[4]=lean*Math.sin(c);mat[6]=lean*(.4+v);
      return mat;
    });
    const count=[40,24,12][lod],wide=a.width;
    for(let i=0;i<count;i++){
      const u=(i+q(.1,.9))/count*2-1;
      const x=u*(gust?a.length*.68:wide*.88);
      const z=falls?-.053*x+q(-1,1):q(-.46,.46)*(gust?a.width:a.length);
      const h=falls?roof:gust?q(.42,1.58):q(.72,2.43);
      if(gust) {
        const w=q(.011,.037),d=q(1.6,4.2),col=world.track.venue.region==="T11"?0xdaba7f:0xc2ded9;
        m.quad([x,h,z-d],[x,h+w,z-d*.32],[x,h+.07,z+d],[x,h-w,z],col,M.spray);
      } else {
        const w=wide/count*q(.29,1.05);
        const dx=q(-.22,.22),dz=q(.03,.54);
        const x1=falls?x-.34*wide*Math.sin(a.angle):x+dx;
        const y0=falls?-1.35:-.49;
        const mid=[x+dx,h*.38,z+dz];
        const shade=mix(water,peak,q(.1,.9));
        if(falls) {
          m.rod([x1,h,z-.04],mid,w*.5,w*.81,shade,M.spray,4);
          m.rod(mid,[x,y0,z],w*.81,w,shade,M.spray,4);
        } else {
          m.rod([x,y0,z],mid,w*.77,w,shade,M.spray,4);
          m.rod(mid,[x1,h,z+.39],w,.038,shade,M.spray,4);
        }
      }
    }
  }
  function weeds(world,a,lod,q) {
    const m=animated(world,a,(x,y,z,t,c,u,still)=>{
      const mat=pose(x,y,z,a.yaw);
      mat[6]=.23+(still?0:.18*Math.sin(t*1.3));
      return mat;
    });
    for(let i=0;i<[90,43,21][lod];i++){
      const angle=i*2.39996323,r=Math.sqrt(q())*.93;
      const leaf=m.at(Math.cos(angle)*r*a.width,0,Math.sin(angle)*r*a.length,angle);
      const h=q(.07,.24),w=q(.09,.22),length=q(.4,.99),color=mix(0x356238,0xa1ad42,q());
      leaf.quad([0,-.8,0],[w,h*.6,.22],[.06,h,length],[-w,h*.79,.28],color,M.leaf);
      if(!lod)leaf.tri([.04,h*.58,.25],[-w*1.92,h*.7,length*.65],[0,-.38,0],color,M.leaf);
    }
  }
  // The sleeve follows wave crests. A second pointer reads the pressure
  // in the stilling well so that crests cannot hide a change of level.
  function gauge(world,a,m,lod) {
    const {x,y,z}=a.pose,stroke=world.track.plan.geography.lock.stroke;
    const body=world.track.venue.ground,dark=0x20333e,trim=0xffb32a;
    const n=[16,10,6][lod];
    m.turn([[-4,.99,dark],[-.7,.98,dark],[-.35,.61,body],[5.75,.61,body],
      [5.9,.84,dark],[6.12,.84,trim],[6.4,.31,dark]],n,M.metal);
    for(let i=0;i<4;i++) {
      const face=m.at(0,0,0,i*Math.PI/2);
      face.box(0,4.24,.61,.8,2.77,.077,dark,M.paint);
      const count=[12,6,3][lod];
      for(let j=0;j<=count;j++) {
        const w=j%(count/3)?.34:.71;
        face.box(.35-w*.5,3.21+2.03*j/count,.68,w,.071,.05,peak,M.paint);
      }
      if(lod===0)for(let j=0;j<4;j++)face.box(0,1.56+j*.29,.62,.49,.135,.052,
        j%2?dark:trim,M.paint);
    }
    const sample={};
    const read=(t,w)=>w?.sample?.(x,z,t,sample);
    const float=world.move(m,(t,w)=>[0,Math.min(2.53,Math.max(-2.87,(read(t,w)?.height??y)-y)),0]);
    float.turn([[-.17,.77,dark],[.02,1.16,dark],[.29,1.14,trim],[.44,.95,peak],[.5,.77,dark]],n,M.paint);
    const arm=world.move(m,(t,w)=>[0,3.21+2.03*Math.min(1,(read(t,w)?.lockRise??0)/stroke),0]);
    arm.turn([[-.121,.86,dark],[-.084,1.06,trim],[.082,1.06,trim],[.128,.86,dark]],n,M.light);
  }
  function build(world,group) {
    if(world.track.plan.geography.lock)for(const i of [1,2]) {
      const a=world.stations.get(world.track.id+"/GAUGE."+i);
      group(world,a,(m,lod)=>gauge(world,a,m,lod));
    }
    for(const a of world.track.plan.runtime.actions) {
      if(!["jet","vent","curtain","mist","gust","weed"].includes(a.kind))continue;
      const station=world.stations.get(a.id);
      const roof=a.edgeId==="B"?world.track.branch.clearance+.74:15;
      group(world,station,(_,lod)=>{
        const q=stream(station.seed);
        if(a.kind==="jet"||a.kind==="vent")spout(world,a,lod,q);
        else if(a.kind==="weed")weeds(world,a,lod,q);
        else veil(world,a,lod,q,Math.min(15,roof));
      });
    }
  }
  return Object.freeze({build});
})();
