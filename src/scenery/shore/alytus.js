(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms:{orb,ring} }=k;
  const { cities, rubble, ashlar, face, trim, both, slate, rise, woodland, crown, sprays, birch,
    elm, adult, pick, leaves, coat, spruce, pines, lakeside, spot, bikeTraffic, gazebo, light,
    seat, stairs, relief, flag, blooms }=k.shore;
  const metal=0x284337,cap=0x64776e,steel=0xcad3cd,pearl=0xfffdf1,iron=0x29343b;
  const base=0xabaa9f,stone=0xc8c3b9,wood=0x93633d,gold=0xd4a048,level=3.36;

  // Separate layers of curled petals, a folded calyx and spiralling buds.
  function rose(m,r,near=true,c=pearl) {
    for(let j=0;j<(near?4:2);j++){
      const count=[7,6,5,4][j],sc=r*[1,.737,.491,.283][j];
      for(let i=0;i<count;i++){
        const a=i*TAU/count+.514*j;
        const p=(u,v)=>{
          const phi=a+u*(.74-.217*v),lift=.076+.204*j;
          const d=sc*(.116+.845*v-.159*u*u*v);
          const z=r*(lift+.327*v-.142*u*u+.058*Math.sin(v*Math.PI));
          return [Math.sin(phi)*d,Math.cos(phi)*d,z];
        };
        const steps=near?5:3;
        for(let l=0;l<steps;l++){
          const a0=l*2/steps-1,b0=a0+2/steps;
          m.quad(p(a0,0),p(a0,.75),p(b0,.75),p(b0,0),tint(c,.73+.049*j),M.paint);
          m.quad(p(a0,.75),p(a0,1),p(b0,1),p(b0,.75),tint(c,.992-.074*j),M.paint);
        }
      }
    }
    orb(m,0,0,.736*r,.143*r,.153*r,0xf5c24d,M.metal,.87,7);
    for(let j=0;j<5;j++){
      const a=j*TAU/5,x=r*Math.sin(a),y=r*Math.cos(a);
      m.tri([0,0,-.078*r],[x-.34*y,y+.34*x,-.23*r],[x*.65,y*.65,-.031*r],0x367142,M.leaf);
    }
  }

  function crest(m){
    m.turn([[-1,3.54,slate],[.71,3.59,stone],[1.24,2.77,base],[1.44,2.48,slate]],12,ashlar);
    m.box(0,2.09,0,1.42,3.2,1.67,metal,M.metal);
    for(const s of both)rose(m.at(0,4.81,s*.61,s<0?Math.PI:0),3.94);
  }

  function pier(m) {
    const section=(y,x,z,c)=>[
      [x,y,z-.94,c],[x-.85,y,z,c],[.85-x,y,z,c],[-x,y,z-.94,c],
      [-x,y,.94-z,c],[.85-x,y,-z,c],[x-.85,y,-z,c],[x,y,.94-z,c],
    ];
    m.skin([section(-1.48,4.49,4.91,0x897761),section(4.44,4.38,4.81,0xa08a79),
      section(4.87,4.51,4.96,stone)],rubble,false);
    m.skin([section(4.89,3.31,3.4,0x98948c),section(34.56,2.32,2.54,stone),
      section(35.81,3.51,4.35,base),section(37.66,3.37,4.35,stone)],M.matte,false);
    for(let i=1;i<=12;i++){
      const y=4.89+i*2.37, x=3.323-(y-4.89)*.99/29.67,z=3.413-(y-4.89)*.86/29.67;
      m.skin([section(y,x,z,tint(base,.68)),section(y+.063,x,z,base)],M.matte,false);
    }
    m.box(0,4.81,0,8.96,.29,9.96,stone,ashlar);
    m.box(0,35.65,0,6.36,.34,8.75,0x8c938f);
    m.box(0,37.66,0,6.89,.32,8.91,stone);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      for(let j=1;j<=12;j++){
        const y=4.26+j*2.37,z=3.4-.029*(y-4.9);
        for(const x of [-1.17,0,1.17])face(f,x,y,z+.036,.085,.081,0x89857d);
      }
      f.box(0,34.8,3.91,6.81,.18,2.2,cap,M.metal);
      for(const h of [35.34,35.98])f.box(0,h,4.89,6.87,.083,.086,steel,M.metal);
      for(let j=-3;j<=3;j++)f.box(j*1.11,35.36,4.89,.061,1.22,.065,steel,M.metal);
      f.box(0,35.14,4.901,.76,.14,.12,0xffd791,M.light);
    }
  }

  function lattice(m,from,to,depth,n) {
    const step=(to-from)/n;
    const steelBar=(a,b,r,c=metal)=>m.rod(a,b,r,r,c,M.metal,6);
    const y=i=>36.69-depth*(1-(2*i/n-1)**2);
    for(const s of both){
      const z=2.41*s;
      for(let i=0;i<n;i++){
        const a=i*step+from,b=a+step,low=y(i),next=y(i+1);
        steelBar([a,low,z],[b,next,z],.234);
        steelBar([a,low,z],[a,37.23,s*2.88],.123);
        steelBar([a,low,z],[a+step*.5,37.27,s*2.88],.126);
        steelBar([b,next,z],[a+step*.5,37.27,s*2.88],.125);
        steelBar([a,low,z],[b,next,-z],.052,cap);
        m.box(a,low,z,.821,.59,.63,0x455b4d,M.metal);
        if(s===1){
          steelBar([a,low,z],[a,low,-z],.121);
          m.box(a,37.06,0,.21,.34,6.48,steel,M.metal);
          m.box(a+.5*step,37.06,0,.18,.28,6.43,cap,M.metal);
        }
      }
    }
  }

  function bridge(world,m,q) {
    // The full-length footbridge sits high over the central bends. Its
    // tubular lower chords dip between the pylons, below the walking deck.
    const half=120.26;
    m.box(0,37.71,0,half*2,.77,6.71,0x99a39e,M.metal);
    m.box(0,38.067,0,half*2,.06,6.47,0x9e8d7a,ashlar);
    m.box(0,38.106,0,half*2,.017,.106,trim);
    for(let i=-1;i<=1;i++)m.box(0,37.04,i*1.33,half*2,.5,.25,metal,M.metal);
    for(const s of both){
      const z=s*3.301;
      m.rod([-half,37.61,z],[half,37.61,z],.481,.481,pearl,M.metal,12);
      for(const y of [38.32,39.34])m.box(0,y,z,half*2,.079,.084,iron,M.metal);
      for(let i=-76;i<=76;i++){
        const x=i*1.57;
        m.box(x,38.72,z,.075,1.27,.078,iron,M.metal);
        for(let j=1;j<=3;j++)m.box(x+.394*j,38.82,z,.029,1.02,.04,metal,M.metal);
        if(!(i%7))m.box(x,37.49,z+s*.48,.583,.139,.12,0xffe6a1,M.light);
        if(!(i%11)&&i%22===11*s){
          const lamp=m.at(x,38.112,z-s*.36,s>0?Math.PI:0);
          light(lamp,5.13,1.23);
        }
      }
      // Bearings and inspection walk sit above the reused masonry plinth.
      pier(m.at(s*56.1,0,0));
      const end=m.at(s*116.83,0,0,s*TAU/4);
      end.box(0,30.36,0,11.38,13.43,11.48,0x887563,rubble);
      end.box(0,36.69,0,12.41,.94,12.44,0xaba498,ashlar);
      end.box(0,37.41,0,11.22,.78,11.81,stone,ashlar);
      end.box(0,38.09,6.42,6.79,.075,13.43,0xbca68c,ashlar);
      for(let j=0;j<6;j++){
        adult(m.at(s*q(34,96),38.11,q(1.82,2.91),q(-1.11,1.17)),q(1.54,1.87),pick(q,coat));
      }
    }
    lattice(m,-116.82,-56.1,6.69,8);
    lattice(m,-56.1,56.1,10.36,14);
    lattice(m,56.1,116.82,6.69,8);
    bikeTraffic(world,m,38.115,127.71);
  }

  function roses(m,q) {
    // Steel heart seen near the cycle route. Drooping padlocks and white
    // blooms wrap the upper edges on both faces.
    const wire=0x9ca4a7;
    const point=(i,r,z)=>{
      const a=i/40*TAU,s=Math.sin(a);
      return [r*16*s*s*s,6.45+r*(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4)),z];
    };
    m.turn([[-1,5.75,base],[.31,5.75,base],[.44,5.46,stone],[.69,5.17,stone]],12,ashlar);
    m.box(0,1.34,0,1.83,1.81,1.12,iron,M.metal);
    for(let i=0;i<40;i++){
      for(const s of both){
        const z=s*.36;
        for(const r of [.26,.31])m.rod(point(i,r,z),point(i+1,r,z),.082,.081,wire,M.metal,6);
        m.rod(point(i,.261,z),point(i,.31,z),.063,.06,slate,M.metal,4);
        const [x,y]=point(i,.288,z);
        const f=m.at(x,y,z,s>0?0:Math.PI);
        if(i%3===0)rose(f,q(.41,.69),false);
        else {
          f.box(0,-.214,0,.191,.27,.11,pick(q,[gold,0xca6341,0x87938b]),M.metal);
          ring(f,0,-.052,0,.061,.021,gold,M.metal,0,Math.PI,5);
        }
      }
      m.rod(point(i,.31,-.36),point(i,.31,.36),.07,.07,iron,M.metal,4);
    }
    for(const s of both){
      adult(m.at(s*2.19,.67,2.52,-s*.44),1.69,pick(q,coat));
      blooms(m.at(s*5.61,.14,3.54),q,1.67,0xfffcdd,27);
    }
  }

  function hillfort(world,m,q) {
    const hill=rise(world,m,q,23.41,47.02,36.16,.414,0x8cad40,32);
    const top=hill.crest;
    // The bare, flat hilltop is edged by a timber safety fence. Each
    // landing is cut into the slope along the bent access route.
    for(let i=0;i<40;i++){
      if(i===9||i===10)continue;
      const p=(j,y)=>[16.44*Math.cos(j*TAU/40),y,12.38*Math.sin(j*TAU/40)];
      top.rod(p(i,0),p(i,1.27),.091,.082,wood,M.wood,6);
      for(const y of [.46,1.08])top.rod(p(i,y),p(i+1,y),.081,.074,wood,M.wood,5);
      if(!(i%7))adult(top.at(...p(i,0),q(0,TAU)),q(1.46,1.84),pick(q,coat));
    }
    flag(top.at(2,0,-2),10.4,5.27,[0xffbd18,0x007047,0xbc242d]);
    const pts=[m.at(0,0,36.2),hill.slope(8,.255),hill.slope(8,.498),hill.slope(8,.759),top.at(0,0,11.86)];
    for(let j=0;j<4;j++){
      const a=pts[j],b=pts[j+1];
      stairs(world.base.at(a.x,a.y+.07,a.z,Math.atan2(a.x-b.x,a.z-b.z)),2.61,b.y-a.y,Math.hypot(a.x-b.x,a.z-b.z));
    }
    for(let i=0;i<32;i++){
      if(i===8||i===9||i===7)continue;
      const t=hill.slope(i,q(.072,.55));
      if(i%2)spruce(t,q,q(7,14),q(2.6,4.14),pick(q,pines));
      else elm(t,q,q(6,13),q(2.17,4.13),pick(q,leaves),1);
    }
  }

  function bandshell(m,q) {
    // Timber acoustic shell backed by a fan of stage lights.
    const truss=(u,r,z)=>[Math.cos(u*Math.PI)*r,Math.sin(u*Math.PI)*r*.763+2,z];
    const n=24;
    m.box(0,.66,0,41,2.49,18.42,0x806f60,ashlar);
    m.box(0,1.94,0,41.71,.155,18.64,wood,M.wood);
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n;
      const r=20;
      m.quad(truss(a,r,8.91),truss(a,r,-9.41),truss(b,r,-9.41),truss(b,r,8.91),0x46635c,M.metal);
      m.tri(truss(a,r,-9.17),truss(a,0,-9.17),truss(b,r,-9.17),0x8f4f2e,M.wood);
      for(const z of [-8,-4,0,4,8]){
        const v=19.84-Math.abs(z)*.051;
        m.rod(truss(a,v,z),truss(b,v,z),.27,.28,0xd19352,M.wood,6);
      }
      m.rod(truss(a,19.36,8.16),truss(a,19.36,-9.28),.129,.129,metal,M.metal,5);
      m.rod(truss(a,19.39,8.87),truss(b,19.39,8.87),.111,.111,0xffce81,M.light,5);
      if(!(j%2)) {
        const f=m.at(...truss(a,18.37,7.61));
        f.box(0,.42,0,.124,1.39,.12,iron,M.metal);
        f.rod([0,0,-.43],[0,-.16,.49],.31,.43,iron,M.metal,8);
        f.rod([0,-.16,.49],[0,-.193,.54],.371,.37,0xffe6bc,M.light,8,true);
      }
    }
    rose(m.at(0,10.43,-8.7),4.42);
    relief(m.at(.37,4.14,-8.72),"ALYTUS",2.69,pearl,M.paint);
    for(const s of both){
      m.box(s*14.37,4.61,.124,3.06,5.32,2.74,iron);
      for(let j=0;j<3;j++){
        m.rod([s*14.37,j*1.54+2.99,1.52],[s*14.37,j*1.54+2.99,1.67],.68,.74,0x18202b,M.matte,12,true);
        ring(m,s*14.37,j*1.54+2.99,1.68,.68,.054,steel,M.metal,0,TAU,10);
      }
      stairs(m.at(s*17.98,0,13.63),4.73,2.04,4.41);
    }
    for(let j=0;j<15;j++){
      const x=q(-11.49,11.49);
      adult(m.at(x,2.03,q(-.761,5.71),q(-.63,.67)),q(1.49,1.85),pick(q,coat),slate,j%2);
    }
  }

  cities.alytus=world=>{
    const q=stream(world.seed+2601);
    const via=world.frame(130);
    const slope=spot(world,.321,98,-.21), amph=spot(world,.689,88,.12);
    const garden=spot(world,.876,82,.07);
    const local=f=>{
      const dx=f.x-via.x,dz=f.z-via.z;
      return [dx*via.c-dz*via.s,dx*via.s+dz*via.c];
    };
    const close=(f,a,r)=>Math.hypot(f.x-a.x,f.z-a.z)<r;
    const block=f=>{
      const [x,z]=local(f);
      return (x< -44&&x> -81&&z> -46&&z< -8)
        ||(Math.abs(x)<169&&Math.abs(z)<(Math.abs(x)>75?54:10))
        ||close(f,slope,43)||close(f,amph,27)||close(f,garden,18);
    };
    for(const [f,r]of [[slope,43],[amph,28],[garden,19]])world.occupy(f,r,1);
    lakeside(world,{level,trees:.69,evergreen:.677,town:.039,rocksAt:.371,
      grass:0x76903d,path:0xbba780,walk:true,skip:(water,here)=>block(here)});
    woodland(world,{count:22,near:135,high:15,trees:16,evergreen:.73,skip:block});
    const first=via.batch.count;
    bridge(world,via,q);
    SeaRace.scenicView?.landmark(world,via.at(0,0,0,Math.PI),first,world.parts.length);
    if(world.viewpoint){
      const v=world.viewpoint;
      v.distance=111;
      v.width=92;
      v.height=56.88;
      v.x+=49*Math.cos(v.yaw);
      v.z-=49*Math.sin(v.yaw);
    }
    for(const s of both){
      const point=via.at(s*121.51,level,0,s*TAU/4);
      const hill=rise(world,point,q,38.05-level,67.39,53.42,.29,0x647f3c,42);
      for(let i=0;i<42;i++){
        for(let l=0;l<4;l++){
          const f=hill.slope(i,.06+.216*l+q(.02,.16)),[x,z]=local(f);
          if(Math.abs(z)<6.31||(Math.abs(x)<82&&Math.abs(z)<34))continue;
          if(l%2===0){
            const r=q(1.7,4.79),c=pick(q,leaves);
            crown(f,q,0,r*.36,0,r,r*.79,c,4);
            sprays(f,0,r*.41,0,r,r*.73,c,10);
          }else if(i%12===1)birch(f,q,q(8,13));
          else if((i+l)%3===0)elm(f,q,q(8,16),q(3.1,5.51),pick(q,leaves),0);
          else spruce(f,q,q(7.46,19.38),q(2.15,4.51),pick(q,pines),i%4===0?1:0);
        }
      }
      for(const j of both){
        seat(hill.crest.at(5.83*j,0,2.53,-s));
        for(let l=0;l<3;l++)blooms(hill.crest.at(j*(6.73+l*1.1),0,-3.22),
          q,1.13,0xfff9d6,17);
      }
      if(s===world.outside)roses(hill.crest.at(-9.46,.06,1.91,-s*TAU/4),q);
      else gazebo(hill.crest.at(9.83,.07,1.28),q,3.47);
      const bank=via.at(s*64.26,level,-8.79,-s*TAU/4);
      light(bank.at(3.72,0,1.16),4.82);
      adult(bank.at(2.24,0,.8),1.78,pick(q,coat));
      for(let i=0;i<7;i++)blooms(bank.at(i*1.71-5.31,0,1),q,1.95,pearl,24);
      if(s===world.outside){
        const sign=via.at(-64.1,level,-18.68,Math.PI-.48);
        sign.box(0,.35,0,22.75,1.41,1.61,stone,ashlar);
        sign.box(0,1.12,0,22.92,.17,1.79,metal,M.metal);
        relief(sign.at(0,1.42,.25),"ALYTUS",3.42,pearl,M.paint);
        rose(sign.at(12.52,3.21,.16),2.67);
        sign.box(12.51,1.66,0,.47,3.91,.37,metal,M.metal);
        for(let i=-5;i<=5;i++)blooms(sign.at(i*1.95,.11,1.68),q,1.36,i%2?0xe4514b:pearl,22);
      }
    }
    hillfort(world,slope.at(0,level-.16,0),q);
    bandshell(amph.at(0,level,0),q);
    roses(garden.at(0,level,0),q);
    for(const s of both){
      gazebo(garden.at(s*13.8,level,-6.61,.3*s),q,3.31);
      for(let i=0;i<5;i++){
        const t=garden.at(s*(4.41+i*2.461),level,4.03+i*.42);
        blooms(t,q,1.82,i%2?0xf6c244:pearl,31);
        if(i%2===0)seat(t.at(0,0,-2.61,s*.27));
      }
    }
  };

  Object.assign(k.shore,{whiteRose:rose,roseCrest:crest,roseBridge:bridge});
})();
