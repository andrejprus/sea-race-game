(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {rubble,turf,ashlar}=k.shore;
  const ports=new Map();

  // Every landing is a local coordinate system at the waterline. The
  // silhouette used by the selector is measured after building the whole
  // assembly, including its animated sub-mesh transforms.
  function add(id,scene){
    const {barrier,emblem}=scene;
    if(ports.has(id))throw Error("Duplicate port "+id);
    k.fittings.barriers[id]=barrier;
    k.emblems.models[id]=s=>emblem(s.m);
    ports.set(id,scene);
  }

  function compose(world,m,options){
    const site=world.viewpoint;
    if(!options||!site)return;
    const {x=0,z=0,width=site.width,height=site.height,distance}=options;
    site.x+=x*m.c+z*m.s;
    site.z+=z*m.c-x*m.s;
    site.width=width;
    site.height=height;
    // A headland can screen one wing on the return course. Change the
    // preferred viewing direction without moving the site or the start.
    if(options.angle)site.yaw+=options.angle;
    if(distance!==undefined)site.distance=distance;
  }

  // A free coastal site can be well beyond the sloped channel. Sample
  // the still water below its actual footprint, not at the centreline.
  function waterline(world,m){
    const bed=SeaRace.hydrograph;
    if(!world.track.plan||!bed)return m;
    const {baseline}=bed.survey(bed.create(world.track),m.x,m.z);
    return m.at(0,baseline-m.y,0);
  }

  // Stone quays use a coping course, alternate header stones, waterline
  // staining and iron fixtures. Timber decks retain the view between the
  // piles. All posts follow the same elliptical outline as the deck boards.
  function wharf(m,q,r,d,h,kind,color,top){
    const wooden=kind==="deck",n=wooden?24:20;
    const side=wooden?M.wood:ashlar;
    const plank=wooden?0xa57449:0xc2b59b;
    const surface=top??plank;
    const wall=color??(wooden?0x704128:0x817264);
    const edge=(i,f,y,c)=>[f*r*Math.cos(i*TAU/n),y,f*d*Math.sin(i*TAU/n),c];
    const course=(w,y,c)=>Array.from({length:n},(_,i)=>edge(i,w,y,c));
    const key=course(.971,h,surface);
    const skirt=course(.992,h-.134,surface);
    const base=course(.988,h-.244,tint(wall,.89));
    m.skin([base,skirt,key],side,false);
    if(wooden){
      m.skin([course(.938,h-.443,wall),course(.938,h-.268,wall),base],side,false);
      // Variable chord lengths keep the deck flush with the arc.
      for(let j=0;j<n/2;j++){
        const a=key[j],b=key[j+1],c=key[(n-j-1)%n],e=key[(n-j)%n];
        if(!j)m.tri(a,c,b,surface,side);
        else if(j===n/2-1)m.tri(a,e,b,surface,side);
        else{
          const boards=Math.ceil((a[0]-b[0])/.332);
          const at=(p,t)=>[a[0]+(b[0]-a[0])*t,h,p*(a[2]+(b[2]-a[2])*t)];
          for(let l=0;l<boards;l++){
            const start=l/boards,end=(l+1)/boards;
            m.quad(at(-1,end),at(1,end),at(1,start),at(-1,start),tint(surface,q(.85,1.08)),side);
          }
        }
      }
    }else{
      const dark=tint(wall,.596);
      const wrack=Math.min(.57,h*.32),splash=Math.min(.93,h*.51);
      m.skin([course(.956,-4,dark),course(.956,wrack,dark),
        course(.95,splash,wall),course(.95,h-.266,wall),base],ashlar,false);
      m.cap(key,[0,h,0,surface],ashlar);
    }
    const p=wooden?.902:.965,bore=Math.min(.283,.044*d);
    const stride=r<9?2:1;
    for(let i=0;i<n;i+=stride){
      const [x,,z]=edge(i,p,0);
      if(wooden){
        const [u,,v]=edge(i+stride,p,0);
        const c=tint(wall,q(.84,1.06));
        m.rod([x,-3.22,z],[x,h-.24,z],bore*1.1,bore,c,side,7);
        m.rod([x,.025,z],[u,h-.29,v],.092,.1,wall,side,5);
        m.rod([x,-.18,z],[x,.38,z],bore*1.11,bore*1.113,0x353834,M.metal,7);
      }else if(i%2===0){
        const a=m.at(x,0,z,Math.atan2(x*d*d,z*r*r));
        a.box(0,h*.433,0,.49,h*1.021,.17,0x424848,M.metal);
        for(const y of [.34,.654])a.box(0,h*y,.097,.077,.077,.05,0xc0ad8e,M.metal);
      }
    }
  }

  // A common ledge joins the topography to the scene placed above it.
  // Distort the surf line and the talus separately, leaving the inhabited
  // platform planar. Each ring has a different material and grain scale.
  function pad(m,q,world,{r=20.6,h=2.2,kind="rock",top,color,ratio=1}={}){
    const d=r*ratio;
    if(kind==="deck"||kind==="quay"){
      wharf(m,q,r,d,h,kind,color,top);
    }else{
      const ice=kind==="ice",beach=kind==="sand";
      const cap=top??(ice?0xe4f8ff:beach?0xf9dfac:0x779343);
      const rock=color??(ice?0x85d4e4:beach?0xe7be82:0x827c6c);
      const side=ice?M.ice:beach?M.sand:rubble;
      const ground=ice?M.snow:beach?M.sand:turf;
      const n=r<8?23:r<14?33:47;
      const phase=q(0,TAU),bluff=Array.from({length:n},(_,i)=>{
        const a=i*TAU/n;
        return {x:r*Math.cos(a),z:d*Math.sin(a),shade:q(.83,1.09),
          width:q(.92,.958)+Math.sin(a*3+phase)*.021+Math.sin(7*a)*.012,
          lift:q(-.071,.078),scree:q(-.018,.021)};
      });
      const row=(w,y,c,shift=0,tilt=1)=>bluff.map(b=>{
        const f=w+(b.width-.941)*tilt+shift*b.scree;
        return [b.x*f,y+h*b.lift*tilt,b.z*f,tint(c,b.shade)];
      });
      const beachline=row(.947,.027,rock,0,.88),dark=mix(rock,0x324350,ice?.31:.44);
      const wrack=row(.927,h*.236,mix(rock,cap,.18),.731);
      m.skin([row(.901,-3.67,dark),row(.919,-.29,dark),beachline,wrack],side,beach);
      const crest=row(.849,h*.89,mix(rock,cap,beach?.93:.5),.19,.74);
      m.skin([wrack,row(.882,h*.43,rock,-1),row(.883,h*.52,rock,.91),
        row(.879,h*.58,tint(rock,1.086),.81),crest],side,beach);
      const level=row(.807,h,cap,0,0);
      m.skin([crest,level],ground);
      m.cap(level,[0,h,0,cap],ground);
      for(let i=0;i<n;i+=beach?7:4){
        const {x,z}=bluff[i],b=m.at(x*.876,h*.13,z*.876,i*.68);
        const size=Math.min(.96,d*q(.043,.074));
        const c=tint(rock,q(.78,1.12)),height=h*(beach?.23:q(.31,.711));
        b.turn([[-h*.27,size*.89,dark,0,0,.69],[height*.61,size,c,0,0,.85],
          [height,size*.52,tint(c,1.094),.18*size,0,.61]],5,side,false,true);
      }
    }
    // Localized foam along the rim, including long shallow ellipses.
    const count=Math.max(6,Math.ceil(r*.72));
    const wave=Math.min(d*.34,Math.PI*r/count);
    for(let i=0;i<count;i++){
      const a=i*TAU/count;
      world.circle(m.at(.86*r*Math.cos(a),0,.86*d*Math.sin(a)),wave);
    }
    return m.at(0,h,0);
  }

  k.shore.atlas={add,pad,compose,waterline,get:id=>ports.get(id)};
})();
