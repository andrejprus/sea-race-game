"use strict";

// Continuous treelines in the floodplains. Each reach has a start and end
// station in the canonical direction, bank, crown height and spacing (m).
// Outside these reaches the composition opens out into a pool or the sea.
(()=>{
  const kit=SeaRace.sceneryKit;
  const {M,stream,mix,tint,TAU}=kit;
  const reaches={
    mangrove:{
      crown:[0.76,0.21,0.53],crop:"roots",
      // Keep the crossing skiff in view around the first bend. Fractions
      // belong to the same bank in either direction of travel.
      openings:[["FX1",.178,.256],["FX1",.30,.363]],
      shade:0x153f32,sun:0x73a046,wood:0x583625,
      rows:[[.002,.225,1,18,11],[.012,.29,-1,22,12],[.28,.47,1,16,10],
        [.315,.493,-1,21,13],[.52,.645,1,14,11],[.968,.998,-1,11,12]]
    },
    orchid:{
      crown:[0.68,0.243,0.38],crop:"flower",
      shade:0x174539,sun:0x9faf46,wood:0x67452b,
      rows:[[.047,.17,-1,12,12],[.232,.451,1,21,11],[.33,.53,-1,16,12],
        [.443,.595,1,24,12],[.635,.717,-1,16,13]]
    },
    roots:{
      crown:[0.65,0.3,0.44],crop:"beard",
      shade:0x152f2b,sun:0x688334,wood:0x523b2b,
      rows:[[.923,.997,1,16,11],[.017,.16,1,23,11],[.07,.335,-1,26,13],
        [.203,.491,1,22,10],[.375,.598,-1,20,12],[.502,.71,1,23,14],[.625,.786,-1,13,12]]
    },
    samoa:{
      crown:[0.82,0.149,0.47],crop:"fruit",
      shade:0x235940,sun:0x78a33a,wood:0x754836,
      rows:[[.01,.102,1,10,14],[.062,.236,-1,12,12],[.137,.302,1,14,14],
        [.57,.725,1,20,13],[.643,.81,-1,16,13],[.759,.84,1,14,15],
        [.28,.44,-1,12,10],[.55,.61,-1,16,12],[.878,.975,1,11,13]]
    },
    zanzibar:{
      crown:[0.73,0.254,0.49],crop:"clove",
      shade:0x264c25,sun:0x9db241,wood:0x714230,
      rows:[[.018,.143,-1,11,13],[.066,.262,1,13,10],[.171,.314,-1,11,11],
        [.636,.769,-1,16,12],[.68,.928,1,17,14],[.809,.96,-1,18,13]]
    }
  };

  // Lobes break up the shaded underside and the sunlit outer skirt.
  // Shared perimeter vertices keep the distant canopy light enough for
  // the software renderer. Leaf material sways in the race's wind vector.
  function lobe(m,x,y,z,size,h,c,q,thin=false) {
    const n=thin?5:7,ring=[],top=[],bottom=[];
    for(let i=0;i<n;i++) {
      const t=TAU*(i+q(-.16,.16))/n;
      const r=size*q(.76,1),dx=Math.cos(t)*r,dz=Math.sin(t)*r;
      const light=tint(c,q(.8,1.12));
      bottom.push([x+.66*dx,y-h*q(.37,.54),z+.66*dz,tint(light,.39)]);
      ring.push([x+dx,y+h*q(-.22,.19),z+dz,tint(light,.85)]);
      top.push([x+.6*dx,y+h*q(.46,.79),z+.61*dz,tint(light,1.25)]);
    }
    // Share rim vertices with the two tips. A thin lobe has the same
    // wind response and shading with one less ring under the crown.
    const start=m.batch.count;
    m.skin(thin?[ring,top]:[bottom,ring,top],M.leaf);
    const high=m.batch.count-n;
    const a=m.vertex([x,y+h,z],[0,1,0],tint(c,1.44),M.leaf);
    const b=m.vertex([x,y-.62*h,z],[0,-1,0],tint(c,.34),M.leaf);
    for(let i=0;i<n;++i) {
      const j=(i+1)%n;
      m.batch.face(high+j,high+i,a);
      m.batch.face(start+i,start+j,b);
    }
  }

  function grove(m,h,r,q,palette,far) {
    const {wood,shade,sun}=palette;
    const c=mix(shade,sun,q(.32,.68));
    // The wedge continues below trough height and hides the seam between
    // adjacent crowns without filling the open space below the prop roots.
    m.turn([[-5,r*.95,0x44332a],[.3,r*.93,0x544527],[q(1.35,2.4),r*.78,0x3f582b,0,-.08*r],
      [h*.23,r*.57,shade,.13*r,-.23*r]],7,M.rock);
    const dx=r*q(-.19,.17);
    const hip=[0,h*.32,.27*r],chest=[dx,h*.64,.22*r],crown=[-.5*dx,h*.85,.09*r];
    // Keep a continuous load-bearing stem on the bank, including the
    // far row where there is no separate root fan.
    m.rod([dx*.44,-.7,r*.165],hip,r*.16,r*.09,tint(wood,.79),M.wood,5);
    m.rod(hip,chest,r*.083,r*.055,wood,M.wood,5);
    m.rod(chest,crown,r*.065,r*.038,tint(wood,1.13),M.wood,5);
    if(!far) {
      // Buttress roots radiate around the shore-facing half of the trunk.
      const fork=[dx*.25,h*.43,.25*r];
      for(let i=0;i<5;i++){
        const a=(i-2)*.86+q(-.18,.18),x=r*Math.sin(a),z=r*Math.cos(a);
        const knee=[x*.38,h*q(.16,.29),z*.36+r*.32];
        const foot=[x*.79,-1.7,z*.61+r*.33];
        m.rod(fork,knee,.55,.31,tint(wood,q(.81,1.18)),M.wood,4);
        m.rod(knee,foot,.35,.098,wood,M.wood,4);
      }
    }
    const [skirt,pitch,stride]=palette.crown;
    for(const s of [-1,1]) {
      const arm=[r*stride*s,h*q(.58,.8),r*q(.13,.37)];
      m.rod(chest,arm,.41,.19,wood,M.wood,4);
      lobe(m,...arm,r*.36,h*.182,tint(c,q(.77,1.21)),q,true);
      if(!far) for(let j=0;j<2;j++) {
        const [x,y,z]=arm;
        const tip=[x+q(-.51,.44),y-h*q(.21,.46),z+.38*r];
        m.rod([x,y,z+.23*r],tip,.104,.04,shade,M.leaf,3);
      }
    }
    lobe(m,...crown,skirt*r,h*pitch,tint(c,1.07),q,far);
    // The lee side has a denser lower storey than exposed roots.
    lobe(m,-.18*r,h*(far?.36:.29),.32*r,r*(far?.61:.56),.244*h,mix(shade,sun,.24),q,true);
    if(far)return;
    const crop=palette.crop;
    if(crop==="beard"||crop==="roots") {
      const count=crop==="beard"?9:5;
      for(let i=0;i<count;i++){
        const dx=r*(i/(count-1)-.5)*.81;
        const a=[dx,h*q(.72,.86),r*.48],b=[dx-.29,h*q(.13,.38),r*.55];
        m.rod(a,b,q(.09,.18),.048,mix(wood,shade,.4),M.leaf,3);
      }
    } else {
      const living=crop==="flower"?0xeb7495:crop==="clove"?0xe87231:0xb8c72f;
      for(let i=0;i<5;i++){
        const b=m.at(q(-.47,.16)*r,h*q(.22,.41),q(.65,.77)*r,q(-.45,.45));
        const size=q(.16,.33);
        b.rod([0,.17,-r*.32],[0,0,0],.07,.05,shade,M.wood,3);
        if(crop==="flower"){
          for(let k=0;k<5;k++){
            const l=b.at(0,0,0,k*TAU/5);
            l.tri([0,0,0],[size*2,size*1.35,-size],[size*2,size,size],tint(living,q(.71,1.31)),M.leaf);
          }
        }else b.turn([[-size,.09,living],[0,size,living],[size,.1,tint(living,1.18)]],4,M.leaf);
      }
    }
  }

  function forest(world) {
    const track=world.track,palette=reaches[track.id];
    if(!palette||!track.plan)return;
    const accepted=[],sight=[];
    for(const [key,from,to] of palette.openings??[]) {
      const bank=world.stations.get(track.id+"/"+key);
      if(!bank)throw Error(track.id+" missing forest vista "+key);
      const n=Math.ceil((to-from)*track.length/9);
      for(let j=0;j<=n;j++) {
        const {x,z}=track.canonical((from+(to-from)*j/n)*track.length);
        const dx=bank.pose.x-x,dz=bank.pose.z-z,length=Math.hypot(dx,dz);
        sight.push({key,x,z,length,fx:dx/length,fz:dz/length,spread:bank.footprint.radius+4});
      }
    }
    let attempts=0;
    for(const far of [false,true]) for(const [index,row] of palette.rows.entries()) {
      const [from,to,side,height,step]=row;
      // Preserve coverage of every inlet on long layouts. Spread the same
      // number of clusters beyond 1.9 km to keep static geometry bounded.
      const count=Math.ceil((to-from)*Math.min(track.length,1900)/(step*(far?1.69:1)));
      for(let i=0;i<count;i++) {
        const id=track.id+"/forest/"+index+"/"+(far?"ridge/":"fringe/")+i;
        const seed=SeaRace.plans.seedFor(track.id,track.plan.identity.seed,"vegetation",id);
        const q=stream(seed),p=from+(to-from)*(i+.5+q(-.18,.18))/count;
        const f=world.frame(track.length*p);
        const radius=(far?16:10.4)*q(.92,1.05),high=height*q(.78,1.31)*(far?1.52:1);
        // Prefer the water's edge. Move behind settlements or occupied
        // bays. Never draw trees in the reserved vista of a hero or sign.
        // Smaller saplings can fill narrow pockets on the compact layouts.
        const compact=track.length<1640;
        for(const shift of far?[38,55,72]:compact?[0,9,20,3,14,30]:[0,9,20]) {
          attempts++;
          const small=!far&&(shift===3||shift===14||shift===30);
          const r=small?radius*.67:radius,h=small?high*.71:high;
          const m=f.at(side*(world.waterWidth+7+r+shift),0,0,-side*Math.PI/2);
          if(!world.available(m,r))continue;
          if(sight.some(ray=>SeaRace.reservations.blocks(ray,m,r+2)))continue;
          if(accepted.some(a=>(a.x-m.x)**2+(a.z-m.z)**2<(.41*(a.r+r))**2))continue;
          const b=m.batch, first=b.count, start=b.length;
          grove(m,h,r,q,palette,far);
          world.circle(m,r*.77);
          accepted.push({id,p,x:m.x,z:m.z,r,first,last:b.count,triangles:(b.length-start)/3});
          break;
        }
      }
    }
    for(const a of accepted)world.sites.push({x:a.x,z:a.z,r:a.r,gap:.87});
    world.forest={attempts,accepted,sight};
  }
  kit.forest=forest;
})();
