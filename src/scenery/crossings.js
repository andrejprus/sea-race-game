"use strict";

// Moving obstructions receive their matrices directly from the contact
// bodies. Dimensions, yaw and waterline come from the physical assembly.
SeaRace.crossings=(()=>{
  const {M,TAU,tint,curve}=SeaRace.sceneryKit;
  const dark=0x20343b,white=0xf5ebd4,rust=0xae5534,yellow=0xffac20;
  const pair=[-1,1];
  function load(m,w,h,d,lod) {
    m.box(0,h*.5,0,w,h,d,rust,M.metal);
    for(const s of pair) {
      m.box(0,h-.05,s*(d*.5-.07),w+.08,.14,.18,white,M.paint);
      m.box(s*w*.5,h*.5,0,.088,h+.05,d*.94,0x994733,M.metal);
      if(!lod) {
        for(let i=0;i<9;i++)m.box(s*w*.51,h*.5,(i-4)*d/10,.095,h,.092,0x873720,M.metal);
        m.box(s*w*.49,h-.33,.36*d,.15,.4,.72,yellow,M.paint);
      }
    }
  }
  function hull(m,w,d,lod,col,bow) {
    const n=lod===2?6:10;
    const ring=(y,rx,rz,Z,color)=>Array.from({length:n},(_,i)=>{
      const a=i*TAU/n,z=Math.cos(a),x=Math.sin(a);
      const f=bow?1-.23*z:1;
      const shape=bow?.93:.55;
      const bend=u=>Math.sign(u)*Math.pow(Math.abs(u),shape);
      return [bend(x)*rx*f,y+Math.pow(Math.abs(z),7)*bow,Z+bend(z)*rz,color];
    });
    const deck=ring(.69,w*.49,d*.5,0,col);
    m.skin([ring(-.84,w*.23,d*.44,0,rust),ring(.06,w*.49,d*.48,0,dark),
      ring(.26,w*.51,d*.485,0,white),deck],M.paint,false);
    m.cap(deck,[0,.69,0,col],M.wood);
    if(lod===0)for(const s of pair)for(const z of [-.24,0,.24]) {
      m.rod([s*w*.49,.3,z*d],[s*w*.53,.3,z*d],.27,.26,dark,M.matte,7,true);
    }
  }
  function boat(m,a,lod) {
    const {length:d,beam:w,top:h,kind}=a;
    const box=kind==="barge";
    hull(m,w,d,lod,box?0x4f5653:0x26758b,.036);
    if(box) {
      load(m.at(0,.66,d*.09),w*.75,h*.7,d*.53,lod);
      m.box(0,1.22,-d*.29,w*.56,1.53,d*.19,white,M.metal);
      m.box(0,1.8,-d*.29,w*.57,.53,d*.21,dark,M.glass);
      if(!lod)m.box(.68,2.38,-d*.29,.41,1.31,.41,yellow,M.metal);
    }else{
      for(const s of pair)m.box(0,1.57,s*.19*d,w*.84,1.76,d*.31,white,M.metal);
      m.box(0,1.78,0,w*.86,.64,d*.67,0x193e54,M.glass);
      m.box(0,2.53,0,w*.92,.28,d*.71,0xe68c32,M.paint);
      m.box(0,2.94,d*.16,w*.62,.62,d*.21,white,M.metal);
      m.box(0,3.04,d*.16,w*.64,.21,d*.219,dark,M.glass);
      if(!lod)for(const s of pair)for(let j=-3;j<=3;j++)
        m.box(s*w*.43,1.82,j*d*.091,.052,.74,.12,white,M.metal);
    }
    for(const s of pair){
      m.box(s*w*.28,h-.04,0,.34,.18,.46,s<0?0xff5947:0x35e6b2,M.light);
      if(lod<2)for(let j=0;j<4;j++) {
        const x=s*w*(.26+.066*j),z=-d*.42-j*.55;
        m.tri([x,0,z],[x+.26*s,.08,z-.84],[x+.49*s,.05,z-.17],0xa7d7dd,M.falls);
      }
    }
  }
  function model(m,a,lod) {
    const {length:d,beam:w,top:h,kind}=a;
    const r=w*.5, f=lod===2?5:8;
    switch(kind) {
      case "barge":case "ferry":boat(m,a,lod);break;
      case "gondola":
        hull(m,w,d,lod,0x633f31,.45);
        for(const s of pair) {
          m.box(0,.72,s*.15*d,w*.81,.32,.55,0xb24b34,M.fabric);
          m.rod([0,.78,s*.4*d],[s*.17,1.45,s*.49*d],.16,.077,0xc3b284,M.metal,5,true);
        }
        m.rod([-.63,.44,-.91],[.45,1.27,-1.34],.066,.065,0xe3c683,M.wood);
        break;
      case "timber":case "trunk":
        for(const s of pair) {
          const x=s*.48*r;
          m.rod([x,.2,-.49*d],[x,.18,d*.493],r*.55,r*.48,s>0?0x94613a:0x684834,M.wood,f,true);
          for(const j of pair)m.rod([x,.2,j*.49*d],[x,.2,j*.5*d],r*.43,r*.41,0xe7bd7a,M.wood,6,true);
        }
        m.rod([0,h-.34,-.44*d],[0,h-.35,d*.44],r*.48,r*.44,0xac774a,M.wood,f,true);
        for(const u of pair)m.rod([0,.42,d*u*.26],[0,.42,d*u*.26+.17],r,r,yellow,M.fabric,f);
        break;
      case "container":load(m.at(0,-.52,0),w,h+.52,d,lod);break;
      case "floe":case "rockfall": {
        const ice=kind==="floe", c=ice?0xafdeed:0xaf5b32, top=ice?0xf9fcff:0xd49754;
        const ratio=d/w;
        m.turn([[-1,r*.48,tint(c,.6),0,0,ratio],[.19,r,c,0,0,ratio],
          [.79*h,r*.83,tint(c,.84),.13,-.08,ratio],[h,r*.46,top,.16,.17,ratio]],f,ice?M.ice:M.rock,false);
        if(ice&&lod<2) m.rod([-r*.62,h*.84,d*.24],[r*.64,h*.91,-d*.23],.078,.027,0x38729e,M.ice,4);
        break;
      }
      case "tyre":
        curve(m,f+3,u=>[Math.cos(TAU*u)*r*.69,.32,Math.sin(TAU*u)*r*.69],.36,.36,dark,M.matte,6);
        for(const s of pair)m.box(s*r*.71,.45,0,.67,.73,.28,yellow,M.paint);
        break;
      case "basket":case "spool":
        m.turn([[-.74,.58*r,rust],[.11,r,0x865330],[h*.69,r*.7,0xb57b37],[h*.8,r*.89,0xe1b566]],f,M.wood,false);
        if(kind==="basket") for(let j=0;j<5;j++) {
          const x=.5*Math.sin(j*TAU/5),z=.5*Math.cos(j*TAU/5),c=j%2?0xa9d241:0xf08a23;
          m.turn([[h-.62,.1,c,x,z],[h-.28,.33,c,x,z],[h,.14,c,x,z]],5,M.leaf);
        }
        else m.rod([0,h*.8,0],[0,h,0],r,r,0xedc17c,M.wood,f,true);
        if(lod<2)for(let j=0;j<4;j++)m.rod([0,j*.28+.21,0],[0,j*.28+.31,0],r,r,0xd9a05f,M.wood,f);
        break;
      default:throw Error(a.id+" needs a real contact mesh");
    }
  }
  function build(world,group) {
    for(const [i,a] of world.track.plan.runtime.motion.entries()){
      const anchor=world.stations.get(a.id);
      group(world,anchor,(_,lod)=>{
        const m=world.move(world.base,(_time,w)=>{
          const p=w?.route?.motion?.[i]??a;
          return [p.x,p.hidden?-36:(p.hullY??a.y),p.z,p.yaw,p.trim??0,p.bank??0];
        });
        model(m,a,lod);
        if(a.kind!=="rockfall")return;
        const marker=world.move(world.base,(time,w)=>{
          const p=w?.route?.motion?.[i];
          return [a.x,p?.warning>.01?(w.height(a.x,a.z,time)+.068):-36,a.z,p?.yaw??0];
        });
        marker.turn([[-.09,2.03,dark],[.02,1.78,0x342626],[.05,1.57,0x282731]],10,M.matte,false);
        for(let j=0;j<6;j++){
          const u=j*TAU/6;
          marker.at(0,0,0,u).box(0,.11,1.91,.56,.11,.29,0xff8844,M.light);
        }
      });
    }
  }
  return Object.freeze({build});
})();
