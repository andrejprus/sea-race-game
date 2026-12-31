(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms:{orb,ring} }=k;
  const { both, slate, turf, trim, spruce, pick, pines, birch, elm, leaves }=k.shore;

  // A plateau can be longer than the infield. Trim each spoke against the
  // whole racing line, retaining a wide centre for the abutment or station.
  function rise(world,m,q,h,width,depth,top=.41,grass=0x789641,n=36) {
    const spokes=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n,x=width*Math.cos(a)*q(.92,1.08),z=depth*Math.sin(a)*q(.93,1.07);
      let r=1;
      for(let j=1;j<=12;j++){
        const f=m.at(x*j/12,0,z*j/12);
        if(world.clearance(f.x,f.z)<8.6){
          r=(j-1)/12;
          break;
        }
      }
      return [r*x,r*z];
    });
    const layers=[[-.84,1],[h*.161,.91+top*.09],[h*.61,.46+top*.54],
      [h*.94,.086+top*.914],[h,top]];
    const rings=layers.map(([y,r],i)=>spokes.map(([x,z])=>
      [x*r,y,z*r,tint(grass,q(.84,1.13)*(.86+i*.057))]));
    m.skin(rings,turf,true);
    m.cap(rings.at(-1),[0,h,0,grass],turf);
    return {
      crest:m.at(0,h,0),
      slope:(i,u)=>{
        const [x,z]=spokes[(i%n+n)%n];
        const e=Math.max(0,Math.min(.999,u))*4,j=Math.floor(e),a=layers[j],b=layers[j+1];
        const f=e-j,r=a[1]+(b[1]-a[1])*f;
        return m.at(x*r,a[0]+(b[0]-a[0])*f,z*r);
      },
    };
  }

  function woodland(world,{count=23,near=120,high=24,trees=10,evergreen=.7,skip}={}) {
    const q=stream(world.seed+7927);
    for(let i=0;i<count;i++){
      const a=i*TAU/count,s=Math.sin(a),c=Math.cos(a);
      let reach=0;
      for(const f of world.samples)reach=Math.max(reach,(f.x-world.center.x)*s+(f.z-world.center.z)*c);
      const d=reach+world.waterWidth+near+q(-33,18);
      const f=world.center.at(s*d,0,c*d,Math.PI+a);
      if(skip?.(f,i))continue;
      const h=q(high*.53,high*1.41),w=Math.max(48,d*4.32/count);
      const hill=rise(world,f,q,h,w,q(43,72),q(.29,.56),0x6a8b48,16);
      for(let j=0;j<trees;j++){
        const t=hill.slope(j%9,q(.34,1));
        if(q()<evergreen)spruce(t,q,q(10.31,23.18),q(2.78,5.86),pick(q,pines),0);
        else elm(t,q,q(8,16),q(3.21,6.18),pick(q,leaves),0);
      }
    }
  }

  function bicycle(m,c) {
    const rubber=0x22242a,steel=0xc9d2d7;
    for(const x of [-.61,.61]){
      const f=m.at(x,.361,0);
      ring(f,0,0,0,.346,.031,rubber,M.matte,0,TAU,14);
      for(let i=0;i<5;i++){
        const a=TAU*i/10,dx=.332*Math.sin(a),dy=.332*Math.cos(a);
        f.rod([-dx,dy,0],[dx,-dy,0],.011,.011,steel,M.metal,3);
      }
      f.rod([0,0,-.061],[0,0,.061],.044,.044,slate,M.metal,6,true);
    }
    const p=[-.61,.36,0],a=[-.204,.99,0],b=[-.049,.32,0],d=[.416,1.09,0];
    for(const [u,v]of [[p,a],[a,b],[p,b],[b,d],[a,d],[d,[.61,.36,0]]])
      m.rod(u,v,.031,.029,c,M.paint,5);
    m.box(-.237,1.005,0,.34,.094,.152,slate);
    m.box(.41,1.147,0,.086,.051,.591,rubber);
    const skin=0xbd825d;
    for(const s of both){
      const knee=[s*.121+.122,.689-s*.127,s*.129],foot=[-.055,.339-s*.126,s*.119];
      m.rod([-.162,1.066,.068*s],knee,.103,.071,slate,M.fabric,6);
      m.rod(knee,foot,.067,.041,skin,M.matte,5);
      m.box(foot[0]+.03,foot[1],foot[2],.239,.091,.114,rubber);
      m.rod([.178,1.524,.13*s],[.44,1.17,.23*s],.063,.043,skin,M.matte,5);
    }
    m.rod([-.16,1.038,0],[.181,1.51,0],.137,.196,c,M.fabric,8,true);
    orb(m,.238,1.676,0,.125,.158,skin,M.matte,.86,6);
    orb(m,.227,1.771,0,.168,.104,trim,M.paint,.843,6);
  }

  function bikeTraffic(world,m,y,half,count=4) {
    for(let i=0;i<count;i++){
      const s=i%2?1:-1;
      const cyclist=world.move(m,t=>{
        const d=(t*(4.28+i*.258)+i*half*.591+half*.76)%(2*half)-half;
        return [s*d,y,1.37*s,s>0?0:Math.PI];
      });
      bicycle(cyclist,[0xebb52a,0xe04428,0x34659b,0x50c66d][i%4]);
    }
  }

  function gazebo(m,q,r=4.2) {
    const wood=0x895032,roof=0x455b52;
    m.turn([[-.41,r*1.11,slate],[.32,r*1.11,slate],[.57,r,wood]],8,M.wood,false,true,TAU/16);
    for(let i=0;i<8;i++){
      const f=m.at(0,0,0,i*TAU/8);
      const x=r*.38,z=r*.915;
      f.box(x,2.38,z,.215,3.8,.189,wood,M.wood);
      for(const s of both)f.rod([x,3.21,z],[x+s*.82,4.14,z-s*.11],.074,.089,wood,M.wood,5);
      if(i%4){
        f.box(0,1.58,z,2*x,.12,.17,0xa9704a,M.wood);
        for(let l=-3;l<=3;l++)f.box(l*x*.25,1.04,z,.064,.911,.083,wood,M.wood);
      }
    }
    m.turn([[4.06,1.2*r,wood],[4.29,1.23*r,roof],[6.68,.183,roof]],8,M.metal,false,true,TAU/16);
    orb(m,0,6.82,0,.21,.272,0xdfa145,M.metal,1,7);
    if(q()>.25)birch(m.at(-1.41*r,0,-1.27*r),q,11.38);
  }

  Object.assign(k.shore,{rise,woodland,bikeTraffic,gazebo});
})();
