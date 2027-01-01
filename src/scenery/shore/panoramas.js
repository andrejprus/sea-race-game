(() => {
  "use strict";
  const kit=SeaRace.sceneryKit;
  const {shore,stream,TAU}=kit;
  const {sin,cos,min,max,abs}=Math;
  const regions=new Map();
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

  // The headland is placed behind the support line of the whole channel,
  // even where a second arm loops inland. Leave the low, open bearings and
  // protected approaches in an authored course plan intact.
  function backdrop(world){
    const area=regions.get(world.track.id);
    if(!area)return;
    const skyline=kit.skyline;
    const compass=world.vista;
    const rays=world.track.plan?.geography?.sightLines??[];
    function exposure(m,r){
      let scale=1;
      for(const ray of rays){
        const dx=m.x-ray.x,dz=m.z-ray.z,at=dx*ray.fx+dz*ray.fz;
        if(at<ray.length*.74)continue;
        const margin=.75*r+at*(ray.spread/ray.length+.045);
        const sep=abs(dx*ray.fz-dz*ray.fx);
        scale=min(scale,.12+.88*ease((sep-.61*margin)/max(1,.62*margin)));
      }
      return scale;
    }
    function horizon(){
      const heights=compass?.heights??area.sky;
      const n=area.count??30;
      for(let i=0;i<n;i++){
        const q=compass?skyline.unit(world,i):stream(world.seed+Math.imul(i+197,91729));
        const bearing=(i+q(.04,.77))/n,a=bearing*TAU;
        const x=sin(a),z=cos(a),sector=bearing*8,j=Math.floor(sector);
        const f=ease(sector-j);
        const top=heights[j]*(1-f)+heights[(j+1)&7]*f;
        if(top<2.8)continue;
        const r=q(38,63);
        let edge=0;
        for(const p of world.samples){
          edge=max(edge,(p.x-world.center.x)*x+(p.z-world.center.z)*z);
        }
        const offset=edge+r+world.waterWidth+q(65,107);
        const m=world.center.at(x*offset,0,z*offset,a+Math.PI);
        if(world.sites.some(v=>Math.hypot(m.x-v.x,m.z-v.z)<v.r+.72*r))continue;
        const h=top*exposure(m,r)*q(.75,1.14);
        if(h>=3.7)area.far(m,q,r,h,i,world);
      }
      return true;
    }
    function middle(m,r,q,d){
      return area.middle?.(m,q,r,d,world,max(.35,exposure(m,r)))??false;
    }
    function quay(m,r,q,biome,i,lod){
      return area.quay?.(m,q,r,biome,i,lod,world)??false;
    }
    world.backdrop={horizon,middle,quay};
  }
  function panorama(ids,area){
    if(area.sky.length!==8||typeof area.far!=="function")throw Error("Invalid skyline");
    for(const id of ids){
      if(regions.has(id))throw Error("Duplicate skyline "+id);
      regions.set(id,area);
    }
  }
  // Destination buildings are placed before the rest of the backdrop.
  function village(world,m,type,r,q){
    return regions.get(world.track.id)?.village?.(m,type,r,q,world)??false;
  }
  Object.assign(shore.atlas,{backdrop,panorama,village});
})();
