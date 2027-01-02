"use strict";

// Crossings are hollow. Build only the shell, never a solid spanning the
// water. The soffit samples are also used by the helmet and camera sweeps.
SeaRace.spanScene=(()=>{
  const {M,terrain,bridge,bridgeEnd,stream,tint,canopy,palm}=SeaRace.sceneryKit;
  function natural(m,c,q,lod) {
    const ice=c.kind==="ice",lush=c.kind==="karst";
    const mat=ice?M.ice:M.rock;
    const stone=ice?0xb6edff:lush?0x968b76:0xd89558;
    const cap=ice?0xf3fcff:lush?0x547b36:0xffd079;
    const rows=[];
    for(const [j,o] of c.profile.entries()){
      const {x,base,h,z,r}=o;
      const under=tint(stone,.66);
      rows.push([[x,base,z+r,under],[x,base,z-r,under],
        [x,base+(h-base)*.51,z-r*1.065,tint(stone,q(.84,1.08))],
        [x,h-.67,z-r*.76,cap],[x,h,z,cap],[x,h-.21,z+r*.77,cap],
        [x,base+(h-base)*.46,z+r*1.075,tint(stone,q(.8,1.11))]]);
      if(lod===2)continue;
      if(lush&&j%3===0) {
        canopy(m.at(x,h-.41,z),q(2.5,4.7),tint(0x60843c,q(.82,1.24)),q,lod===0?1:0);
        if(!lod&&j%6===0)palm(m.at(x,h-.53,z-1.6),q(4.5,8.2),q,true);
      }
      if(!ice&&j%2)continue;
      for(const side of [-1,1]) {
        const d=q(.45,1.15),start=z+side*r;
        m.rod([x,base+.04,start],[x+d,base+(h-base)*.62,start],.18,d,stone,mat,ice?5:6,true);
        if(!lod)for(const s of [-1,1])
          m.rod([x+s*d,base+.08,start],[x+s*d*1.31,base+1.68,start],.044,d*.48,under,mat,4,true);
      }
    }
    m.skin(rows,mat,false);
    for(const j of [0,rows.length-1]){
      const {x,base,h,z}=c.profile[j];
      m.cap(rows[j],[x,(base+h)*.5,z,stone],mat,j===0);
    }
  }

  function distant(m,c,lod) {
    const arch=c.kind==="arch",fan=c.kind==="fan";
    const color=arch?0x167f99:fan?0xe9e9df:0xe74a25,steel=0x45535d,cream=0xf5ebce;
    const beam=(a,b,r,col)=>m.rod(a,b,r,r,col,M.paint,4);
    m.box(0,15,0,2*c.deck,1.68,7.92,steel,M.metal);
    for(const dir of [-1,1]) {
      m.box(0,16.18,dir*3.86,2*c.deck,.64,.34,cream,M.paint);
      if(!lod)continue;
      if(lod===1)for(let x=-c.deck+2;x<c.deck-1;x+=8.2)m.box(x,15.87,dir*.14,3.8,.05,.15,cream,M.paint);
      const h=arch?18.5:44, x=dir*c.span;
      m.box(x,1,0,6.7,10.5,14.2,steel,M.rock);
      m.box(x,h,0,4,.9,12.5,color,M.paint);
      for(const z of [-4.84,4.84]) {
        m.box(x,(h+6)/2,z,3.65,h-5,2.52,color,M.paint);
        if(fan) {
          for(let i=1;i<=5;i++)
            beam([x,26+3.45*i,z],[x*(1-i*.19),16,z*.8],.17,cream);
        } else {
          const point=u=>[x*u,arch?38-20*u*u:19+24*u*u,z];
          for(let i=0;i<8;i++){
            const p=point(i/8);
            beam(p,point((i+1)/8),arch?.72:.46,color);
            if(i%2||lod===1)beam(p,[p[0],15.75,z*.8],.12,cream);
          }
        }
      }
    }
  }

  function draw(m,c,lod,seed) {
    if(c.road) {
      if(lod===0)bridge(m,c.span,c.kind,c.deck);
      else distant(m,c,lod);
    } else natural(m,c,stream(seed),lod);
    for(const [i,p] of c.parcels.entries()){
      const q=stream(seed+9271*(i+1));
      const end=p.r===c.radius;
      const a=m.at(-p.side*(end?c.span:c.deck+4),0,0,p.side*Math.PI*.5);
      if(c.road&&!end&&lod===0)bridgeEnd(a,q,p.r);
      else if(c.road) {
        terrain(a,"coast",p.r,c.approach&&end?5.9:16.2,q,0);
        if(!c.approach||!end) {
          a.box(0,15.18,0,11.4,1.48,7.9,0x43515e,M.rock);
          a.box(0,18.05,-2.62,10.1,4.6,5.6,0xf6ecdf,M.paint);
          a.box(0,18.74,.26,9.37,1.61,.24,0x276675,M.glass);
        }
      } else {
        const type=c.kind==="dunes"?"canyon":c.kind;
        terrain(a,type,p.r,q(29,35),q,2-lod);
      }
    }
  }
  function build(world,group) {
    for(const c of world.track.plan.runtime.crossings) {
      for(const p of c.parcels) {
        world.sites.push({x:p.x,z:p.z,r:p.r,gap:1});
      }
      const a=world.stations.get(c.id);
      group(world,a,(m,lod)=>{
        // Keep one set of measured waterlines. The coarse links are
        // alternative meshes of the same parcel, not additional shores.
        m.batch.shoreline=(site,ring,r,detail)=>{
          if(lod===0)world.shoreline(site,ring,r,detail);
        };
        draw(m,c,lod,a.seed);
        delete m.batch.shoreline;
      });
    }
  }
  return Object.freeze({build});
})();
