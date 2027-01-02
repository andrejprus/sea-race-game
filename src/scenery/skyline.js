"use strict";

// Vistas are laid out in canonical compass bearings. A break in an
// eight-point ridge remains open regardless of race direction, sky or LOD.
(()=>{
  const kit=SeaRace.sceneryKit;
  const {M,TAU,stream,tint,mix,terrain,canopy,palm}=kit;
  const {smooth}=SeaRace.channels;
  const {cos,sin,abs,max,min}=Math;
  const urban=new Set(["skyway","metro","flooded","arcades","gables","terraces"]);
  const port=new Set(["cranes","base","refinery"]);
  const mid=new Set(["metro","flooded","skyway","refinery","cranes","base","bastion"]);
  const shore={
    alps:"fjord",crater:"basalt",cliffs:"fjord",karst:"karst",cloudforest:"pine",rainforest:"mangrove",
    mesa:"canyon",dunes:"dunes",shelf:"ice",atoll:"coral",stars:"tundra",open:"coast"
  };
  const accent=0xf5c466,ash=0x465059,white=0xe7eeed;
  const unit=(world,i,k="horizon")=>stream(SeaRace.plans.seedFor(world.track.id,
    world.track.plan.identity.seed,"panorama",k+"/"+i));

  function mast(m,h,c) {
    m.rod([0,0,0],[0,h,0],.52,.14,c,M.metal,5);
    for(const s of [-1,1]) {
      m.rod([0,h*.78,0],[s*h*.24,0,.4],.067,.095,ash,M.metal,3);
      m.box(0,.61*h,0,3.8,.29,.48,white,M.paint);
    }
    m.box(0,h,0,.47,.47,.47,0xff6532,M.light);
  }
  function block(m,w,h,d,c,style,light,distant) {
    // Occluded faces use unbroken masonry. The seaward facade groups
    // windows into bands, preserving the outline against the water.
    const flooded=style==="flooded",neon=style==="skyway";
    const low=flooded?-6:.44;
    const top=max(2,h);
    const col=mix(ash,c,.68);
    m.box(0,(low+top)*.5,0,w,top-low,d,col,M.matte);
    if(flooded) {
      m.box(0,1.63,0,w+.08,3.8,d+.08,mix(col,0x423e31,.62),M.rock);
      m.box(0,3.56,0,w+.15,.17,d+.15,0xc0ad83,M.matte);
    }
    const rows=min(distant?6:11,Math.floor((top-2)/3.2));
    const coping=neon?1.18:flooded?.62:1;
    for(let i=0;i<rows;i++){
      const y=top-1.42-i*(top-2)/rows;
      const bandColor=i===0&&neon?light:mix(0x132730,c,.21);
      m.box(0,y,d*.5,w*.9,1.1,.19,bandColor,neon&&!i?M.light:M.glass);
      if(!distant) for(let j=0;j<3;j++)m.box((j-1)*w*.23,y,d*.5+.11,.23,1.27,.1,col);
    }
    if(flooded||style==="metro"||neon) {
      const ribbon=neon?light:tint(c,1.29);
      m.box(0,top,0,w*1.03,coping,d*1.04,ribbon,neon?M.light:M.matte);
      m.box(-w*.24,top+coping,0,w*.32,1.7,d*.72,tint(c,.87),M.metal);
      if(neon) {
        m.box(-w*.425,top*.6,d*.52,.49,top*.8,.5,light,M.light);
        m.box(w*.12,top*.74,0,1.2*w,top*.076,d*1.17,c,M.metal);
      }else if(flooded) {
        m.box(w*.36,top*.51,.17*d,w*.15,top*1.16,.83*d,tint(c,.72),M.rock);
        m.box(w*.36,top*1.09,.17*d,w*.17,.25,.86*d,tint(c,1.13),M.paint);
      }
    } else {
      const gable=style==="gables",span=1.04*w,deep=1.08*d;
      const a=gable?w*.45:1.55, col=mix(c,0xab553d,.83);
      const rear=[0,top+a,-deep*.5],front=[0,top+a,deep*.5];
      for(const s of [-1,1]) {
        const x=s*span*.5;
        m.quad(rear,[x,top,-deep*.5],[x,top,deep*.5],front,tint(col,s<0?.85:1.1),M.matte);
      }
      m.tri([-w*.5,top,d*.5],[w*.5,top,d*.5],front,c,M.paint);
    }
  }
  function district(m,r,h,q,d,style,far) {
    const flooded=style==="flooded",city=style==="metro"||style==="skyway";
    const terrace=style==="terraces";
    if(!flooded){
      m.box(0,-1.7,0,1.61*r,5.1,r*.97,0x556365,M.rock);
      m.box(0,.84,0,1.64*r,.24,r,0xc8c3ad,M.matte);
    }
    const count=far?5:3;
    const bed=city?0x47728a:terrace?white:d.ground;
    const rows=terrace&&far?3:1;
    for(let row=0;row<rows;row++)for(let i=0;i<count;i++) {
      const step=1.56*r/count;
      const w=step*q(.76,.97),z=(.27-.32*row)*r;
      const x=(i-(count-1)*.5)*step;
      const height=h*(rows>1?.25+.26*row:1)*q(.48,1);
      const b=m.at(x,0,z,0);
      block(b,w,height,r*(rows>1?.31:.37),mix(bed,white,q(0,.65)),style,i===1?d.trim:accent,far);
      if((flooded||city)&&i===1)mast(b.at(0,height+.3,0),min(18,h*.31),ash);
    }
    if(city) {
      const y=h*.53;
      m.box(0,y,-.29*r,1.8*r,1.05,4.2,0x6a8291,M.metal);
      for(const s of [-1,1])m.box(.7*r*s,y*.5-1,-.29*r,1.51,y+1.9,3.7,0x80939b,M.rock);
      m.box(0,y+.47,-.25*r,r*1.77,.33,1.51,d.trim,style==="skyway"?M.light:M.paint);
    }
  }
  function industry(m,r,h,q,d,kind) {
    const trim=mix(0xea8a24,d.trim,.54);
    const base=0x4c6069;
    m.box(0,-1,0,r*1.56,4.7,r*.97,base,M.rock);
    if(kind==="cranes") {
      const reach=min(.45*r,h*.52);
      const leg=h*.65;
      for(const sign of [-1,1]) {
        const v=m.at(r*sign*.31,1,0,q(-.43,.67));
        const H=leg*q(.74,1.03);
        for(const s of [-1,1]) {
          v.rod([s*4,0,0],[s,H,0],.87,.58,trim,M.paint,4);
          v.rod([0,H*1.39,0],[s*reach,H,0],.17,.23,ash,M.metal,4);
        }
        v.box(0,H,0,reach*2.35,1.31,1.8,trim,M.paint);
        v.box(0,H*1.2,0,.82,.4*H,1.1,base,M.metal);
        v.box(-reach*.89,H,0,4.56,2.7,2.7,0x903d2f,M.metal);
        v.box(reach*.74,H*.77,0,.21,H*.47,.21,ash,M.metal);
        v.box(reach*.74,H*.54,0,1,1,1,0x1d3035,M.metal);
      }
      for(let j=-1;j<2;j++) {
        const v=m.at(j*.45*r,0,r*.35);
        v.box(0,2.8,0,r*.41,2.9,2.67,j?0xb54b2b:0x1c7978,M.metal);
        if(j<=0)v.box(0,5.65,0,r*.41,2.84,2.67,j?0x777e8e:0xd9ab35,M.metal);
      }
    }else if(kind==="refinery"){
      for(let j=0;j<4;j++) {
        const v=m.at((j-1.5)*.345*r,1,0),H=q(.5,1)*h;
        v.turn([[0,r*.15,base],[H*.27,r*.15,base],[H*.32,r*.12,0xc8c8b3]],8,M.metal);
        v.turn([[H*.3,1.8,base],[.66*H,1,0xba583d],[.8*H,.95,white],[H,.87,0x96402b]],6,M.matte);
      }
      m.box(0,h*.22,.21*r,1.46*r,.91,1,0xef9243,M.metal);
    }else{
      const k=max(3,min(18,h*.6));
      for(const s of [-1,1]){
        const v=m.at(r*.35*s,1,0),w=r*.62;
        v.box(0,k*.46,0,w,k,r*.62,0x7d9194,M.paint);
        v.box(0,k*.41,r*.312,w*.85,k*.74,.47,0x273c43,M.metal);
        v.box(0,k,0,w*1.06,1,r*.72,0xaab8b8,M.metal);
      }
      m.box(0,k,0,r*.19,2*k,r*.23,0x91998f,M.matte);
      m.box(0,2*k,0,r*.27,k*.36,r*.28,0x122933,M.glass);
      mast(m.at(0,k*2,0),h*.43,ash);
    }
  }
  function rampart(m,r,h) {
    m.turn([[-4,.81*r,0x414341],[h*.34,.77*r,0x827659],[h*.37,.73*r,0xbeb18b]],9,M.rock);
    m.box(0,h*.49,0,1.29*r,h*.37,r*.52,0xc3a377,M.rock);
    for(let i=0;i<5;i++){
      const x=r*(i-2)*.28;
      m.box(x,h*.7,r*.22,.17*r,h*.1,.14*r,0xb09471,M.rock);
      m.box(x,h*.52,r*.264,.083*r,h*.15,.35,0x4a3533,M.wood);
      if(abs(i-2)===2)m.at(x,0,0).turn([[0,.176*r,0x8c785a],[h*.9,.15*r,0xb39d79],[h,.17*r,0xdebd93]],8,M.rock);
    }
  }
  function needles(m,r,h,q,kind,d) {
    for(let i=0;i<5;i++) {
      const w=r*q(.13,.25),y=h*q(.46,1),k=kind==="cavern"?0x383c50:mix(d.ground,ash,.39);
      const stone=m.at((i-2)*.34*r,0,q(-.3,.3)*r);
      const dx=q(-.62,.46)*w;
      stone.turn([[-5,w,k],[y*.29,w*1.1,tint(k,1.22)],[y*.7,.7*w,k,dx],
        [y*.94,.39*w,tint(k,1.31),dx],[y,.09*w,tint(k,1.46),dx]],5,M.rock,false);
      if(kind==="cavern") {
        const c=stone.at(0,y*1.02,0);
        c.turn([[-.21*y,w*.75,0x353351],[0,w*1.37,0x614d53],[y*.04,w*.83,0x40646e]],5,M.rock,false);
      }
    }
  }
  function isles(m,r,h,q,kind,d) {
    if(kind==="floating") {
      const top=m.at(0,h*.72,0);
      const size=min(h,r);
      top.turn([[-.54*size,.03*r,ash,-r*.15],[-.29*size,.34*r,0x492f4e],
        [-.06*size,.57*r,d.ground],[0,.68*r,0x68828d],[.04*size,.44*r,0x78914d]],7,M.rock,false);
      needles(top,r*.41,h*.32,q,"spire",d);
      for(let j=0;j<3;j++){
        const satellite=m.at((.37+.22*j)*r,h*(.45-.091*j),0);
        satellite.turn([[-7,.04*r,ash],[0,r*.092,d.ground],[1,.013*r,d.trim]],5,M.rock,false);
      }
    }else if(kind==="salt") {
      m.turn([[-4,r*.95,0xb58d71],[h*.22,r*.91,0xf5c2a8],[h*.26,.88*r,white],
        [h*.27,r*.73,0xcea88f],[h*.51,.69*r,white],[h*.55,.53*r,0xddb397],
        [h*.78,.5*r,0xffefe0],[h*.79,.42*r,0xd68d72],[h,.31*r,white]],9,M.sand,false);
    }else{
      const k=kind==="atoll",dense=kind==="rainforest";
      m.turn([[-4,r*.86,0x3d4c50],[.7,.84*r,k?0xffe6ba:0x536845],
        [max(1.2,h*.33),.68*r,k?0x83a354:0x395b3e]],9,M.matte);
      const foliage=dense?0x246145:0x4c824d;
      const count=dense?8:4;
      for(let i=0;i<count;i++){
        const p=m.at(q(-.55,.55)*r,h*.27,q(-.36,.37)*r);
        const size=min(17,h*q(.38,.56));
        if(k){palm(p,max(2,size),q);continue;}
        const spread=size*q(.55,.93);
        p.rod([0,-2,0],[0,size,0],.85,.49,0x4c4434,M.wood,4);
        canopy(p.at(0,size,0),spread,tint(foliage,q(.73,1.23)),q);
      }
    }
  }
  // Suppress unrelated high-contrast shapes immediately behind the focal
  // point. Silhouette protection extends beyond the actual model footprint.
  function relief(world,m,r) {
    const rays=world.track.plan.geography.sightLines;
    let factor=1;
    for(const ray of rays) {
      const dx=m.x-ray.x,dz=m.z-ray.z,at=dx*ray.fx+dz*ray.fz;
      if(at<ray.length*.74)continue;
      const distance=abs(dx*ray.fz-dz*ray.fx);
      const space=r*.75+at*(ray.spread/ray.length+.045);
      factor=min(factor,.12+.88*smooth((distance-space*.61)/max(1,space*.62)));
    }
    return factor;
  }
  function elevated(world,m,r,h,q,far) {
    const kind=world.vista.kind,d=world.track.venue;
    if(urban.has(kind))district(m,r,h,q,d,kind,far);
    else if(port.has(kind)) industry(m,r,h,q,d,kind);
    else if(kind==="bastion")rampart(m,r,h);
    else if(kind==="cavern"||kind==="spire") needles(m,r,h,q,kind,d);
    else if(["floating","salt","atoll","rainforest"].includes(kind)) isles(m,r,h,q,kind,d);
    else if(shore[kind])terrain(m,shore[kind],r,h,q,0);
    else throw Error("No skyline for "+world.track.id);
  }
  function middle(world,m,r,q,d) {
    const {kind}=world.vista;
    if(!mid.has(kind))return false;
    const axis=world.track.venue;
    if(kind==="flooded"&&d/world.track.length<Math.abs(axis.bend)*.01)return false;
    const y=kind==="flooded"?q(13,38):kind==="metro"||kind==="skyway"?q(22,79):q(18,43);
    elevated(world,m,r,y*max(.35,relief(world,m,r)),q,false);
    if(kind!=="flooded")world.quay(m,r);
    return true;
  }
  function horizon(world) {
    const {heights,kind}=world.vista;
    const count=urban.has(kind)?36:port.has(kind)?27:kind==="floating"?19:30;
    for(let i=0;i<count;i++){
      const q=unit(world,i);
      const bearing=(i+q(.04,.77))/count,angle=bearing*TAU;
      const x=sin(angle),z=cos(angle),f=bearing*8,j=Math.floor(f),p=smooth(f-j);
      const H=heights[j]*(1-p)+heights[(j+1)&7]*p;
      if(H<2.8)continue;
      const r=q(38,63);
      let support=0;
      for(const point of world.samples) support=max(support,(point.x-world.center.x)*x+(point.z-world.center.z)*z);
      const range=support+r+world.waterWidth+q(65,107);
      const m=world.center.at(range*x,0,range*z,angle+Math.PI);
      if(world.sites.some(v=>Math.hypot(m.x-v.x,m.z-v.z)<v.r+.72*r))continue;
      const height=H*relief(world,m,r)*q(.75,1.14);
      if(height<3.7)continue;
      elevated(world,m,r,height,q,true);
    }
  }
  kit.skyline=Object.freeze({middle,horizon,unit});
})();
