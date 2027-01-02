(() => {
  "use strict";
  const X = SeaRace.sceneryKit.exhibits, define = X.library("life");
  const { TAU, M, C, mix, tint, both, moving, line, arc, oval, stone, plinth,
    truss, person, windows, car, hull } = X;
  const { sin, cos, PI, atan2, hypot, sqrt, max, min } = Math;

  // Only actor motion follows an encounter cue. Sample the water, lighting
  // and current at real world time even while an actor waits off screen.
  const cue=(entry,t,water,phase)=>SeaRace.vignettes?.clock?.(entry,t,water,phase)??t;

  function penguin(m, lod, size=1) {
    const h=size;
    for(const s of both) {
      m.box(s*.115*h,.046*h,.088*h,h*.169,h*.093,h*.304,C.orange,M.paint);
      m.rod([s*.175*h,h*.616,0],[s*.318*h,.26*h,-.068*h],.097*h,.034*h,C.dark,M.matte,5,true);
    }
    oval(m,0,.458*h,0,h*.249,h*.453,h*.23,C.dark,M.matte,lod?5:8);
    oval(m,0,.437*h,.063*h,.225*h,.331*h,.212*h,C.white,M.matte,lod?5:7);
    oval(m,0,.829*h,.067*h,.178*h,.172*h,.193*h,C.dark,M.matte,lod?5:8);
    m.rod([0,.825*h,.19*h],[0,.79*h,.423*h],.081*h,.012*h,C.gold,M.paint,5,true);
    if(!lod) for(const s of both) {
      oval(m,s*.095*h,.759*h,.18*h,.052*h,.084*h,.057*h,C.orange,M.paint,5);
      oval(m,s*.078*h,.88*h,.23*h,.021*h,.021*h,.022*h,C.white,M.paint,5);
    }
  }

  define("penguins","water",9.1,3.08,"swim",(m,{lod,world})=>{
    const beach=plinth(m,8.15,5.78,.974,C.snow,M.ice,lod?7:13);
    const n=[9,6,4][lod];
    for(let i=0;i<n;i++) {
      const t=TAU*i/n;
      penguin(beach.at(4.1*cos(t),0,2.1*sin(t),t*.72),lod,1.43+.19*cos(i*3.1));
    }
    const leap = moving(world,m,t=>{
      const a=.43*t, dry=Math.max(0,cos(a));
      return [2.91*sin(a),-.77+2.01*dry,5.87+sin(a)*.95,PI*.5,(1-dry)*1.59];
    });
    penguin(leap,lod,1.49);
  });

  define("ice-calving","water",14.75,12.85,"tipping",(m,{lod,world,entry,phase})=>{
    const cap=m.at(0,-1.25,-3.22);
    stone(cap,8.66,13.55,5.4,C.ice,[9,7,5][lod],M.ice);
    cap.turn([[12.4,4.99,C.ice,.86,.84,.59],[13.62,3.66,C.snow,2.1,1.3,.57]],lod?5:9,M.snow,false);
    if(lod<2) {
      for(let j=0;j<4;j++) stone(m.at(4.3+j,-.62,-2),2.27,8.89-j*.7,2.6,
        mix(0x519abd,C.ice,j*.24),5,M.ice);
    }
    stone(m.at(-6,-1.52,1.06),4.15,8.98,4.23,0x71b1d1,6,M.ice);
    // The outer floe tips towards the pocket, clear of the main reach.
    const tip=moving(world,m,(t,water)=>{
      const a=.27*cue(entry,t,water,phase), w=(.5-.5*cos(a))**5;
      return [3.4,.74-w*2.85,3.4+1.57*w,.28,w*.83,w*.12];
    });
    stone(tip,3.52,7.57,2.55,0x75b9d1,lod?6:9,M.ice);
    line(tip,[[-2.25,.13,1.84],[-.65,2.27,2.43],[-1.53,4.69,2.08],[.34,6.1,1.79]],.135,C.snow,M.ice);
    if(!lod) for(let i=-2;i<=2;i++) stone(m.at(i*2.3,-.56,6.74+.84*cos(i)),1.44,1.14+.27*sin(i),1.25,C.ice,5,M.ice);
  });

  Object.assign(X,{penguin});

  // Position, tangent, pitch and bank all come from a single differentiable
  // path. The path closes behind the spectator line with no teleport.
  function flight(path, bankLimit=.61) {
    const sample=t=>{
      const halfStep=.05, [x,y,z]=path(t), a=path(t-halfStep), b=path(t+halfStep);
      const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2], speed=hypot(dx,dz);
      const ax=(a[0]-2*x+b[0])/(halfStep*halfStep), az=(a[2]-2*z+b[2])/(halfStep*halfStep);
      const bank=atan2(az*dx-ax*dz,9.81*speed);
      return [x,y,z,atan2(dx,dz),-atan2(dy,speed),max(-bankLimit,min(bank,bankLimit))];
    };
    sample.point=path;
    return sample;
  }

  function orbit(rx,rz,h,climb,speed,phase) {
    const rate=speed/sqrt(rx*rz);
    return flight(t=>{
      const u=phase+t*rate;
      return [rx*sin(u),h+climb*cos(u*2),rz*cos(u)];
    });
  }

  const airline={
    helicopter: phase=>orbit(33,22,27,4,8.2,phase),
    rescue: phase=>orbit(27,22,16,8,6.6,phase),
    airplane: phase=>orbit(54.72,41.65,38.17,7.44,18.16,phase),
    drone: phase=>orbit(15.7,11.27,12,3.72,5.11,phase),
    airship: phase=>orbit(37.63,27.23,39.17,2.76,6.42,phase),
    powered: phase=>orbit(37.13,29.52,27,5.1,10.3,phase),
  };

  function wing(m,span,chord,color,lod,rise=.08,sweep=.18) {
    for(const s of both) {
      const row=(t,d)=>[s*span*t*.5,t*t*rise,(-sweep*t+d*(1-.63*t))*chord];
      m.quad(row(0,-.55),row(0,.45),row(.86,.45),row(.86,-.55),color,M.paint);
      m.quad(row(.86,-.55),row(.86,.45),row(1,.32),row(1,-.38),C.orange,M.paint);
      if(lod===2)continue;
      m.rod(row(0,.44),row(.86,.445),chord*.086,chord*.032,tint(color,.73),M.metal,4);
      if(!lod) m.rod(row(.34,-.33),row(.81,-.33),.025,.018,C.iron,M.metal,4);
    }
  }

  define("glider","air",46,44,"flight",(m,{world,lod,phase})=>{
    const f=moving(world,m,orbit(34,28,34,4,11.46,phase));
    oval(f,0,0,.51,.51,.47,2.1,C.white,M.paint,[9,7,5][lod]);
    oval(f,0,.31,1,.41,.42,.95,C.glass,M.glass,lod?5:7);
    f.rod([0,0,.05],[0,.27,-5.24],.44,.15,C.white,M.paint,6,true);
    f.quad([0,.27,-5.4],[0,.27,-4.18],[0,1.67,-4.98],[0,1.67,-5.52],C.orange,M.paint);
    wing(f.at(0,.16,.07),18.6,1.42,C.white,lod,.89);
    wing(f.at(0,1.67,-5.26),3.49,.62,C.white,lod);
  });

  const railLine=[12.41,12.61], railHeight=5.69, railSpeed=9.72;
  define("train","shore",29.61,11.86,"rails",(m,c)=>{
    const {station}=X.boulevard(m,c,...railLine,1.77,railHeight,"rails");
    const {world,lod}=c;
    for(let i=0;i<4;i++) {
      const carriage=moving(world,m,t=>station(t*railSpeed-6.64*i));
      carriage.box(0,.61,0,2.52,.68,6.52,C.red,M.paint);
      carriage.box(0,1.91,0,2.58,2.02,6.38,C.cream,M.paint);
      carriage.box(0,2.99,0,2.74,.31,6.47,C.steel,M.metal);
      if(!i) {
        carriage.box(0,2.1,3.221,2.38,1.24,.139,C.glass,M.glass);
        line(carriage,[[-1.2,3.1,-.62],[0,4,.78],[1.2,3.1,-.62]],.057,C.iron);
      }
      for(const s of both) {
        const glass=carriage.at(1.295*s,1.09,0,PI*s*.5);
        windows(glass,6.29,1.89,6,1,C.navy,C.steel,lod);
        if(!i) carriage.box(.82*s,.69,3.31,.45,.26,.12,C.lamp,M.light);
        if(lod<2)for(const v of both)
          carriage.rod([.81*s,.29,1.96*v],[1.11*s,.29,1.96*v],.28,.28,C.dark,M.metal,lod?5:7,true);
      }
    }
    const stationHouse=m.at(0,4.85,-8.84);
    stationHouse.box(0,.42,0,17.4,.84,3.7,C.concrete,M.rock);
    for(const s of both)for(let i=-1;i<=1;i++) stationHouse.box(i*6,-1.62,s*1.52,.71,10.15,.42,C.steel,M.metal);
    stationHouse.box(0,3.6,0,18.3,.28,4.51,C.blue,M.paint);
  });

  define("traffic-flow","shore",25.1,9.96,"traffic",(m,c)=>{
    const road=X.boulevard(m,c,11,8.74,3.38,5.14);
    for(let j=0;j< (c.lod===2 ?4:8);j++) {
      const sign=(j&1)?1:-1;
      const vehicle=X.drive(m,c.world,road,sign>0 ? 6.61:-5.23,j*.125,1.44*sign);
      car(vehicle.at(0,0,0,sign<0?PI:0),c.lod,[C.cream,C.blue,C.red,C.gold][j%4],j===0?"bus":"car");
    }
  });

  function twoWheeler(m,c,motor) {
    const {world,lod}=c;
    plinth(m,12.15,8.26,1.41,0x90938a,M.rock,lod===2?8:14);
    const loop=X.boulevard(m,c,4.17,5.39,1.44,1.6,"garden");
    const rider=X.drive(m,world,loop,motor?3.7:2.86);
    const z=motor?.755:.566;
    for(const s of both) {
      const rim=rider.at(0,.348,z*s,PI*.5);
      arc(rim,.316,.316,motor?.083:.043,C.dark,[13,9,7][lod]);
      if(lod<2) for(let j=0;j<(motor?5:8);j++) {
        const a=TAU*j/(motor?5:8);
        rim.rod([0,0,0],[.31*cos(a),.31*sin(a),0],motor?.041:.013,.018,C.steel,M.metal,4);
      }
      rider.rod([s*.086,.35,z],[s*.08,1.09,.43],.043,.038,C.steel,M.metal,5);
      rider.rod([s*.09,.36,-z],[s*.081,.34,0],.028,.028,C.red,M.metal,4);
      rider.rod([s*.096,.35,-z],[s*.081,.87,-.27],.027,.028,C.red,M.metal,4);
      rider.rod([0,.31,0],[s*.137,.186+s*.14,0],.035,.037,C.iron,M.metal,4);
    }
    line(rider,[[0,.34,0],[0,.84,-.23],[0,.91,.42],[0,.34,0]],.056,motor?C.iron:C.red);
    if(motor) {
      oval(rider,0,.81,.21,.237,.235,.373,C.orange,M.paint,lod?5:8);
      rider.box(0,.51,0,.33,.31,.54,C.iron,M.metal);
      rider.rod([-.23,.27,-.23],[-.23,.54,-.84],.081,.11,C.steel,M.metal,5,true);
      oval(rider,0,.96,.58,.143,.137,.171,C.lamp,M.light,lod?5:7);
    }
    rider.rod([-.34,1.12,.42],[.34,1.12,.42],.03,.026,C.dark,M.metal,5);
    rider.box(0,.88,-.25,.25,.085,.38,C.dark,M.fabric);
    const torso=rider.at(0,.27,-.22);
    person(torso,lod,motor?C.navy:C.aqua,{crouch:.209,lean:.341,feet:[[-.137,-.145,.22],[.137,.135,.22]],cap:motor?C.red:C.cream,
      hands:[[-.287,.85,.64],[.287,.85,.64]]});
  }
  define("motorcycle","shore",12.84,4.4,"coast",(m,c)=>twoWheeler(m,c,true));
  define("cyclist","shore",12.84,4.4,"coast",(m,c)=>twoWheeler(m,c,false));

  define("pedestrian","shore",6.91,3.36,"static",(m,{lod})=>{
    const f=plinth(m,6.86,3.91,.73,C.concrete,M.rock,lod===2?7:10);
    f.box(0,.11,0,10.83,.21,3.35,C.sand,M.rock);
    for(let j=-1;j<=1;j++)person(f.at(j*2.15,.216,j*.72,j*1.31),lod,[C.gold,C.cream,C.red][j+1],
      {stride:.22,reach:.19,lean:.11,cap:j===1?C.red:0x493f3c});
    for(const s of both) {
      f.box(0,1.14,1.49*s,10.83,.073,.11,C.iron,M.metal);
      for(let j=-2;j<=2;j++) f.box(j*2.58,.69,1.49*s,.096,1.11,.12,C.iron,M.metal);
    }
  });

  define("lock","water",16.3,9.54,"sluice",(m,{world,lod})=>{
    for(const s of both) {
      const f=m.at(s*5.31,0,0);
      f.box(0,.71,0,2.56,6.67,25.31,C.concrete,M.rock);
      f.box(0,4.16,0,2.78,.41,25.46,C.cream,M.rock);
      X.cabin(f.at(0,4.36,-6),lod,2.68,3.56,3.88,C.red);
      for(const d of both) {
        const pivot=f.at(-s*1.31,0,9.84*d);
        const leaf=moving(world,pivot,t=>[0,0,0,s*d*(.1+1.39*(.5+.5*cos(.283*t+.5*d*PI))**3)]);
        leaf.box(-s*1.99,.53,0,3.98,5.76,.47,0x35616b,M.metal);
        for(let i=0;i<(lod===2 ?2:5);i++)leaf.box(-s*1.99,i*.72,.26*d,3.99,.14,.12,C.gold,M.paint);
        if(!lod)for(let i=0;i<5;i++)leaf.box(-s*(i*.82+.35),.71,0,.14,5.43,.58,C.dark,M.metal);
        f.box(-s*.88,4.91,d*9.56,.24,1.12,.29,C.gold,M.metal);
      }
    }
    const lift=moving(world,m,t=>[0,1.42*(.5+.5*cos(.283*t)),0]);
    lift.box(0,0,0,8.17,.09,18.96,C.sea,M.falls);
    const craft=hull(lift,lod,8.61,3.78,1.11,.76,C.orange);
    X.cabin(craft.at(0,0,-1.07),lod,2.98,1.7,2.31);
  },{draft:2.9});

  function jet(m,lod,s=1,folded=false) {
    // The carrier's folding wing tips stand clear of adjoining lift rails.
    m.rod([0,0,-3.61*s],[0,0,2.1*s],.55*s,.48*s,C.steel,M.metal,lod?6:9,true);
    m.rod([0,0,2.09*s],[0,.17*s,4.52*s],.48*s,.04*s,C.cream,M.metal,lod?6:9,true);
    oval(m,0,.39*s,1.31*s,.36*s,.37*s,1.1*s,C.glass,M.glass,lod?4:6);
    for(const d of both) {
      const x=d*s,x2=folded?1.87:4.43,y2=folded?2.54:0;
      const root=[x*.21,0,-2.39*s], tip=[1.83*x,.11*s,-2.34*s];
      m.quad(root,tip,[1.83*x,.11*s,.14*s],[.21*x,0,1.24*s],C.steel,M.paint);
      m.quad(tip,[x*x2,y2*s,-2.25*s],[x*x2,y2*s,-1.47*s],[1.83*x,.11*s,.14*s],C.cream,M.paint);
      m.tri([.17*x,.31*s,-3.48*s],[.8*x,1.88*s,-3.52*s],[.21*x,.19*s,-1.5*s],C.iron,M.paint);
      if(!lod) m.box(.46*x,-.5*s,-1.38*s,.14*s,.28*s,.87*s,C.dark,M.metal);
    }
  }

  function propeller(m,world,lod,r,axis=2,rate=26) {
    const rotor=moving(world,m,t=>[0,0,0,axis===1?t*rate:0,0,axis===2?t*rate:0]);
    const n=axis===1?4:3;
    for(let i=0;i<n;i++) {
      const q=TAU*i/n;
      const point=(u,w)=> {
        const a=r*(u*cos(q)+w*sin(q)), b=r*(u*sin(q)-w*cos(q));
        return axis===1?[a,0,b]:[a,b,0];
      };
      rotor.quad(point(.07,-.044),point(.07,.033),point(.92,.03),point(.92,-.032),C.dark,M.metal);
      rotor.quad(point(.92,-.032),point(.92,.03),point(1,.031),point(1,-.027),C.gold,M.paint);
    }
    oval(rotor,0,0,0,r*.095,r*.085,r*.096,C.steel,M.metal,lod?4:6);
  }

  function plane(m,lod,world,floats,stopped=false) {
    const color=floats?C.gold:C.red;
    m.rod([0,0,-4.81],[0,0,.36],.17,.92,C.white,M.metal,lod?6:9,true);
    m.rod([0,0,.34],[0,0,3.54],.91,.73,color,M.paint,lod?6:9,true);
    oval(m,0,.71,1.86,.87,.61,1.55,C.glass,M.glass,[8,6,5][lod]);
    wing(m.at(0,.84,.42),14.21,1.99,C.white,lod,.28,.18);
    wing(m.at(0,.31,-4.14),4.83,1.07,C.white,lod);
    m.quad([0,0,-4.61],[0,.2,-3.31],[0,1.96,-4.49],[0,1.88,-4.97],color,M.paint);
    for(const s of both) {
      m.rod([s*.43,-.26,1.22],[s*3.71,.89,.41],.071,.057,C.steel,M.metal,4);
      const pod=m.at(2.46*s,.71,.67);
      pod.rod([0,0,-1.08],[0,0,1.27],.34,.573,color,M.paint,lod?6:9,true);
      if(!stopped)propeller(pod.at(0,0,1.43),world,lod,1.38,2,30*s);
      if(floats) {
        const f=m.at(1.37*s,-1.67,.43);
        oval(f,0,0,0,.41,.42,3.62,C.cream,M.paint,lod?6:9);
        for(const z of both)f.rod([0,.31,1.26*z],[-s*.81,1.38,1.26*z],.085,.076,C.iron,M.metal,4);
      } else {
        const y=-1.52;
        m.rod([0,-.31,1.01],[1.31*s,y,1.17],.073,.089,C.steel,M.metal,5);
        m.rod([1.13*s,y,1.17],[1.48*s,y,1.17],.36,.357,C.dark,M.matte,lod?5:7,true);
      }
    }
    if(!floats){
      m.rod([0,.02,-3.91],[0,-1.62,-3.17],.083,.062,C.iron,M.metal,4);
      m.rod([-.14,-1.62,-3.17],[.14,-1.62,-3.17],.26,.26,C.dark,M.matte,lod?5:7,true);
    }
    if(!lod) for(let j=0;j<4;j++)m.box(0,.77,.94+j*.54,1.75,.71,.036,C.steel,M.metal);
  }

  // Closed stadium pattern with a straight landing run. Ground speed is
  // lowest at mid-runway. Smoothstep gives zero vertical speed on contact.
  function runway(sea) {
    const radius=29,a=42,half=2*a+PI*radius,roll=sea?1.74:2.48;
    return flight(t=>{
      const u=t*TAU/34;
      const s=(u-.56*sin(u))*half/PI;
      const dist=((s+half)%(2*half)+2*half)%(2*half)-half;
      const q=Math.abs(dist), d=Math.sign(dist);
      const bend=Math.max(0,Math.min(PI,(q-a)/radius));
      const x=q<=a?dist:q>=a+PI*radius?d*(half-q):d*(a+radius*sin(bend));
      const f=max(0,min(1,(q-25)/(half-47)));
      return [x,roll+f*f*(3-2*f)*31.4,radius*(cos(bend)-.77)];
    });
  }
  // Match the twin floats to four water probes on the straight contact
  // leg. Near one metre above the surface the support falls away smoothly.
  function landing(m,route) {
    const height=X.surfaceAt(m);
    return (t,water,foam=false)=>{
      const p=route(t);
      const u=max(0,min(1,(3.42-p[1])/1.68)), lift=u*u*(3-2*u);
      if(!lift)return foam?[p[0],-2.95,p[2],p[3],0,0,.001]:p;
      const x=p[0],z=p[2];
      const bowPort=height(x+2.6,z-1.37,t,water),bowStar=height(x+2.6,z+1.37,t,water);
      const aftPort=height(x-2.2,z-1.37,t,water),aftStar=height(x-2.2,z+1.37,t,water);
      const slope=(a,b)=>lift*max(-.19,min(.19,atan2(a,b)));
      const rise=(bowPort+bowStar+aftPort+aftStar)*.25;
      const pitch=slope(aftPort+aftStar-bowPort-bowStar,9.6);
      const roll=slope(bowPort+aftPort-bowStar-aftStar,5.48);
      if(foam)return [x,rise,z,p[3],pitch,roll,max(.001,lift*lift*lift)];
      p[1]+=lift*rise;
      p[4]+=pitch;
      p[5]+=roll;
      return p;
    };
  }
  function aerodrome(m,{lod,world},sea) {
    const orbit=runway(sea);
    const path=sea?landing(m,orbit):orbit;
    plane(moving(world,m,path),lod,world,sea);
    if(sea) {
      if(lod<2){
        const foam=moving(world,m,(t,water)=>path(t,water,true));
        for(const s of both) X.wakeRibbon(foam.at(s*1.37,0,.43),7.23,.82,lod);
      }
      for(const s of both) for(let i=-1;i<=1;i++) {
        const p=moving(world,m,()=>[i*27.4,0,6.6+s*6.86],{length:1.55,beam:1.55,draft:.67});
        p.turn([[-.74,.81,C.blue],[.55,.64,C.gold],[1.62,.24,C.red]],lod?5:7,M.paint);
      }
    } else {
      const f=m.at(0,0,6.67);
      f.box(0,-1.67,0,77.34,4.44,12.41,C.concrete,M.rock);
      f.box(0,.579,0,76.94,.04,11.67,C.iron,M.rock);
      for(const s of both) {
        f.box(0,.63,s*5.31,76.82,.05,.22,C.cream,M.paint);
        for(let i=-5;i<=5;i++) {
          f.box(i*6.72,.87,s*5.85,.29,.45,.26,C.lamp,M.light);
          if(!lod)f.box(s*32,.638,i*.81,7.86,.05,.41,C.white,M.paint);
        }
      }
      for(let j=-4;j<=4;j++) f.box(j*6.21,.627,0,3.81,.06,.26,C.white,M.paint);
      const hangar=f.at(-17.2,0,-15.1);
      hangar.box(0,-.13,0,17.4,6.28,10.48,C.steel,M.metal);
      hangar.box(0,1.59,5.25,15.87,2.91,.17,C.dark,M.rock);
      X.vault(hangar.at(0,3.02,0),lod,4.65,14.18,10.39,1.11,C.steel,M.rock);
    }
  }

  define("airplane-takeoff-landing","water",84.72,39.32,"flight",
    (m,c)=>aerodrome(m,c,false),{draft:3.98});
  define("seaplane","water",84.72,39.32,"flight",(m,c)=>aerodrome(m,c,true),{draft:1});

  function helicopter(m,{world,lod,phase},kind) {
    const rescue=kind==="rescue", media=kind==="media";
    const color=rescue?C.orange:media?C.blue:0x5b7772;
    const f=moving(world,m,rescue?airline.rescue(phase):airline.helicopter(phase));
    oval(f,0,0,0,1.36,1.39,2.78,color,M.metal,[9,7,5][lod]);
    oval(f,0,.17,1.61,1.23,1.16,1.57,C.glass,M.glass,lod?6:8);
    f.rod([0,.11,-1.41],[0,.71,-7.84],.69,.176,color,M.metal,6,true);
    f.quad([0,.66,-7.55],[0,2.24,-7.86],[0,2.27,-7.26],[0,.66,-6.57],color,M.paint);
    f.rod([0,1.23,-.32],[0,2.38,-.32],.24,.146,C.iron,M.metal,5);
    propeller(f.at(0,2.39,-.32),world,lod,6.72,1,18);
    propeller(f.at(.22,1.17,-7.49,PI*.5),world,lod,1.06,2,-33);
    for (const s of both) {
      line(f,[[s*.84,-.81,-.96],[1.24*s,-1.58,-.96],[1.24*s,-1.58,1.31],[s*.86,-.81,1.31]],.1,C.iron);
      f.rod([s*1.24,-1.58,-1.89],[s*1.24,-1.58,1.85],.114,.114,C.steel,M.metal,4,true);
      if(lod<2) f.box(s*1.24,.17,-.41,.148,1.03,1.77,C.glass,M.glass);
    }
    if(rescue) {
      f.rod([0,1.21,.29],[2.18,1.24,.29],.138,.108,C.steel,M.metal,5,true);
      f.rod([2.18,1.24,.29],[2.18,-4.89,.29],.051,.051,C.iron,M.metal,4);
      arc(f.at(2.18,-5.43,.29),.72,.77,.173,C.orange,lod?9:13);
      f.box(0,-.54,-2.18,2.61,.39,1.47,C.cream,M.paint);
    }else if(media) {
      oval(f,0,-1.06,2.39,.59,.56,.63,C.white,M.metal,lod?6:9);
      f.rod([0,-1.06,2.78],[0,-1.06,3.17],.39,.32,C.dark,M.glass,7,true);
      f.rod([0,0,-3.46],[0,1.36,-4.76],.11,.94,C.cream,M.metal,7,true);
    }
  }
  define("helicopter","air",43.21,37.88,"flight",(m,c)=>helicopter(m,c,"cargo"));
  define("rescue-helicopter","air",37.83,31.28,"winch",(m,c)=>helicopter(m,c,"rescue"));
  define("tv-helicopter","air",43.21,37.88,"flight",(m,c)=>helicopter(m,c,"media"));
  Object.assign(X,{jet,plane,flight,orbit,propeller});

  define("barge-unloading","water",20.71,14.87,"unload",(m,{world,lod})=>{
    const boat=m.at(-6.51,0,0);
    hull(boat,lod,22.17,7.21,1.32,1.37,C.rust,false);
    for(const s of both) X.cargo(boat.at(0,1.32,s*6.79),s>0?C.blue:C.cream,lod);
    const quai=plinth(m.at(7.19,0,0),8.36,11.32,1.32,C.concrete,M.rock,lod?7:11);
    for(const d of both) {
      quai.box(3.16,5.43,d*4.69,1.16,11.27,.83,C.gold,M.metal);
      truss(m,[-10.42,11.28,d*4.66],[11.28,11.28,d*4.66],1.84,0,lod?6:11,.16,C.gold);
      line(quai,[[3.16,.54,d*4.69],[-1.28,6.47,d*4.69],[-1.28,9.89,d*4.69]],.265,C.orange);
      X.cargo(quai.at(-.44,0,d*6.72,PI*.5),d>0?C.pine:C.steel,lod);
    }
    const slide=t=>-6.51*max(-1,min(1,cos(.279*t)*1.48));
    const lift=t=>1.32+4.71*min(1,(sin(.279*t)*1.71)**2);
    const load=moving(world,m,t=>[slide(t),lift(t),0]);
    X.cargo(load,C.red,lod);
    load.box(0,2.73,0,2.61,.39,6.14,C.iron,M.metal);
    const cart=moving(world,m,t=>[slide(t),11.32,0]);
    cart.box(0,.12,0,2.81,.68,9.17,C.orange,M.metal);
    for(const s of both)for(const d of both) {
      const cable=moving(world,m,t=>[slide(t)+s*1.06,11.18,d*2.97,0,0,0,8.42-lift(t)]);
      cable.rod([0,0,0],[0,-1,0],.011,.011,C.iron,M.metal,4);
    }
  },{draft:3.74});

  define("chimney-smoke","shore",11.63,27.23,"venting",(m,c)=>{
    const f=plinth(m,10.6,6.41,.93,C.iron,M.rock,c.lod?7:11);
    f.box(0,2.57,-1,13.37,5.16,6.92,C.rust,M.rock);
    windows(f.at(0,0,2.47),12.28,5.06,11,2,C.glass,C.steel,c.lod);
    for(const s of both) {
      const stack=f.at(3.52*s,5.09,0), h=12.14+1.23*s;
      stack.turn([[0,1.31,C.brick],[.57*h,1.19,C.brick],[.61*h,1.17,C.cream],
        [.76*h,1.14,C.cream],[.8*h,1.13,C.red],[h,1.07,C.iron]],c.lod?7:11,M.rock);
      X.plume(stack.at(0,h,0),c,6.71,0x787272,1.53);
    }
  });

  define("searchlights","shore",11.92,15.49,"sweep",(m,{lod,world})=>{
    const f=plinth(m,10.12,6.58,1.24,C.steel,M.rock,lod?7:11);
    for(const s of both){
      const p=f.at(s*5.74,0,0);
      p.turn([[0,1.98,C.concrete],[8.48,1.11,C.cream],[8.81,2.27,C.red]],lod?7:11,M.rock);
      const lamp=moving(world,p,t=>[0,10.38,0,.96*sin(t*.71+s),-.24+.26*cos(t*.483+s)]);
      lamp.rod([0,0,-1.55],[0,0,1.47],.87,1.54,C.iron,M.metal,[12,8,6][lod],true);
      lamp.rod([0,0,1.41],[0,0,1.68],1.39,1.31,C.lamp,M.light,lod?7:11,true);
      if(!lod)arc(lamp.at(0,0,1.57),1.46,1.46,.11,C.gold,13);
    }
  });

  // Both slope flyers use a triangular sail with standing rigging. The pilot
  // is suspended under its keel, hands on the apex bar, feet in a harness.
  function deltaWing(m,{world,lod,phase},engine) {
    const f=moving(world,m,engine?airline.powered(phase):orbit(37.13,29.52,33,5.1,8.24,phase));
    const color=engine?C.orange:C.blue;
    for(const s of both) {
      f.tri([0,.31,3.81],[5.76*s,-.41,-2.61],[3.12*s,-.18,-1.56],color,M.fabric);
      f.tri([0,.31,3.81],[3.12*s,-.18,-1.56],[0,0,-1.26],C.cream,M.fabric);
      line(f,[[0,.31,3.81],[s*5.76,-.41,-2.61],[s*.88,-2.32,1.01],[0,0,.37]],.037,C.iron);
      f.rod([s*.19,-1.74,.47],[s*.33,-2.29,1.03],.087,.067,C.navy,M.fabric,5);
      if(!lod) f.rod([0,.76,0],[s*5.76,-.41,-2.61],.018,.018,C.cream,M.metal,4);
    }
    f.rod([-.88,-2.32,1.01],[.88,-2.32,1.01],.064,.063,C.iron,M.metal,5);
    f.rod([0,.74,0],[0,-1.73,0],.065,.026,C.dark,M.metal,4);
    f.rod([0,-1.77,.5],[0,-1.48,-1.01],.269,.153,color,M.fabric,lod?5:8,true);
    oval(f,0,-1.74,.72,.193,.199,.213,C.gold,M.paint,[8,6,4][lod]);
    if(engine) {
      const mount=f.at(0,-1.63,-1.64);
      mount.box(0,0,.44,.62,.56,.71,C.iron,M.metal);
      arc(mount,1.14,1.14,.074,C.dark,[14,10,7][lod]);
      propeller(mount,world,lod,1.07);
    }
  }
  define("hang-glider","air",45.61,41,"flight",(m,c)=>deltaWing(m,c,false));
  define("powered-hang-glider","air",45.61,37,"flight",(m,c)=>deltaWing(m,c,true));

  function chute(f,lod,color,seatY=0) {
    const n=[13,9,6][lod];
    const point=(i,d)=>{
      const u=(i/n-.5)*2;
      return [4.67*u,seatY+8.81-2.37*u*u-.24*d*d,1.46*d-.63*u*u];
    };
    for(let j=0;j<n;j++){
      const shade=j&1?color:C.cream;
      for(const s of both) {
        const a=point(j,s),b=point(j+1,s);
        f.quad(a,b,point(j+1,0),point(j,0),shade,M.fabric);
        f.quad(a,b,[b[0],b[1]-.36,b[2]],[a[0],a[1]-.36,a[2]],tint(shade,.68),M.fabric);
        if(!(j%2)) f.rod(a,[Math.sign(a[0])*.42,seatY+1.58,.22],.021,.021,C.cream,M.metal,3);
      }
    }
    for(const s of both) {
      const grip=[s*.42,seatY+1.58,.22];
      line(f,[point(s>0?n:0,1),grip,[s*.18,.76+seatY,0]],.039,C.iron);
    }
    person(f.at(0,seatY,0),lod,C.navy,{crouch:.14,lean:-.1,stride:.13,cap:color,
      hands:[[-.42,1.58,.22],[.42,1.58,.22]]});
  }
  define("parachutist","air",31.42,57.88,"glide",(m,{world,lod,phase})=>{
    const path=orbit(22.84,16.81,31.43,13.43,5.97,phase);
    const f=moving(world,m,t=>{
      const [x,y,z,yaw,pitch,roll]=path(t);
      return [x,y,z,yaw,pitch*.13,roll*.37];
    });
    chute(f,lod,C.red);
  });

  define("camera-drone","air",18.46,17.42,"flight",(m,{lod,world,phase})=>{
    const f=moving(world,m,airline.drone(phase));
    f.box(0,0,0,.77,.34,1.14,C.white,M.paint);
    for(const s of both)for(const d of both) {
      f.rod([0,0,0],[s*.91,.15,d*.91],.084,.11,C.dark,M.metal,5);
      propeller(f.at(s*.91,.21,d*.91),world,lod,.72,1,s*d*31);
      f.box(s*.91,.084,d*.91,.18,.11,.21,s>0?C.red:C.aqua,M.light);
    }
    const lens=moving(world,f,t=>[0,-.31,.24,.63*sin(.83*t),.41]);
    oval(lens,0,0,0,.28,.27,.25,C.iron,M.metal,[9,7,5][lod]);
    lens.rod([0,0,.14],[0,0,.43],.151,.18,C.glass,M.glass,lod?5:7,true);
  });

  define("rockfall","shore",14.77,21.88,"debris",(m,{world,lod,entry,phase})=>{
    for(let j=-1;j<=1;j++)stone(m.at(6*j,0,-3.96),5.87,18.42+2.42*cos(j),4.52,0xad653f,[8,6,5][lod]);
    m.box(0,16.96,-.54,16.76,3.38,4.17,0xb56d3a,M.rock);
    for(let i=0;i<[7,5,3][lod];i++) {
      const stonelet=moving(world,m,(t,water)=>{
        const u=((cue(entry,t,water,phase)-i*.44)%13+13)%13;
        const g=min(2.17,u);
        return [(i-3)*1.84+.4*g,16.36-4.91*g*g,.53+3.46*g,.53*g,g*2.9,g*1.72];
      });
      stone(stonelet,1.06,1.26,.94,i&1?C.rust:C.plank,lod?5:7);
    }
  });
  Object.assign(X,{chute});

  define("pipe-steam","shore",11.88,15.46,"venting",(m,c)=>{
    const f=plinth(m,11.38,7.12,1.25,C.concrete,M.rock,c.lod?7:11);
    for(const s of both) {
      const p=f.at(4.44*s,0,0);
      line(p,[[4.16*s,.96,2.71],[0,.96,2.71],[0,2.44,2.71],[0,3.61,1.71],
        [0,3.61,-1.34],[0,5.24,-2.16],[0,7.61,-2.16]],.71,C.steel,M.metal,[9,7,5][c.lod]);
      for(let i=0;i<3;i++)p.rod([0,5.63+.77*i,-2.16],[0,5.84+.77*i,-2.16],.9,.9,
        i&1?C.red:C.iron,M.metal,c.lod?7:9,true);
      arc(p.at(0,2.28,3.56),.81,.81,.106,C.red,c.lod?8:13);
      X.plume(p.at(0,7.61,-2.16),c,5.38,C.ice,1.51);
      if(!c.lod)for(let i=0;i<3;i++) {
        const a=i*PI/3;
        p.rod([.81*cos(a),2.28+.81*sin(a),3.56],[-.81*cos(a),2.28-.81*sin(a),3.56],.062,.062,C.brick,M.metal,4);
      }
    }
  });

  function gull(m,world,lod,phase,color=C.white) {
    oval(m,0,0,0,.164,.179,.586,color,M.matte,lod?4:6);
    m.rod([0,.088,.4],[0,.119,.863],.084,.009,C.gold,M.paint,4);
    m.tri([0,.02,-.23],[-.29,.108,-.74],[.29,.108,-.74],color,M.matte);
    for(const s of both) {
      // At horizon scale a gliding pair of wings travels in the body batch.
      const wing=lod===2 ? m : moving(world,m,t=>[0,0,0,0,0,s*.29*sin(t*4.86+phase)]);
      wing.quad([0,0,.32],[s*.82,.21,.23],[s*.87,.21,-.37],[0,0,-.41],color,M.matte);
      wing.quad([s*.82,.21,.23],[s*1.63,.036,-.32],[s*1.41,.061,-.51],[s*.87,.21,-.37],C.iron,M.matte);
    }
  }
  define("birds-takeoff-water","water",20.41,12.38,"flight",(m,{world,lod,phase})=>{
    const surface=X.surfaceAt(m);
    for(let j=0;j<[5,4,3][lod];j++) {
      const u=t=>phase+j*.37+t*.511;
      const path=flight(t=>{
        const a=u(t), wing=max(0,cos(a)+.21);
        return [(15+.41*j)*sin(a),.19+(4.42+.47*j)*wing*wing,9.41*cos(a)+1.62*j];
      },.27);
      const f=moving(world,m,(t,water)=>{
        const p=path(t);
        if(p[1]<2)p[1]+=surface(p[0],p[2],t,water)*min(1,2-p[1]);
        return p;
      });
      gull(f,world,lod,j);
    }
  },{draft:.31});
  Object.assign(X,{gull});

  define("airship","air",60.73,51.58,"flight",(m,{world,lod,phase})=>{
    const f=moving(world,m,airline.airship(phase));
    oval(f,0,0,0,6.14,6.35,20.56,0xffdb9c,M.fabric,[17,12,8][lod]);
    for(const s of both) {
      f.quad([0,0,-11.63],[s*7.52,0,-16.77],[s*7.52,0,-20.47],[0,0,-18.54],C.red,M.fabric);
      f.quad([0,0,-11.89],[0,s*7.38,-17.29],[0,s*7.24,-20.62],[0,0,-19.35],C.red,M.fabric);
      f.rod([s*3.16,-5.17,-2.39],[s*4.86,-6.41,-3.22],.31,.43,C.iron,M.metal,5,true);
      propeller(f.at(s*4.86,-6.41,-3.51),world,lod,1.68,2,s*19.81);
      if(!lod) line(f,[[s*3.31,-4.76,-7.13],[s*1.41,-8.07,1.36],[s*3.31,-4.76,6.89]],.072,C.iron);
    }
    X.cabin(f.at(0,-8.41,.11),lod,3.42,2.29,7.27,C.red);
    for(let j=-1;j<=1;j++) {
      const g=f.at(0,0,j*7.18);
      const r=6.26-j*j*.45;
      arc(g,r,r+.16,.174,j===0?C.red:C.gold,[17,12,9][lod],0,TAU,M.paint);
    }
  });

  define("wind-turbine-blades","shore",14.75,41.8,"spin",(m,{world,lod})=>{
    const f=plinth(m,6.83,6.12,1.14,C.concrete,M.rock,lod?7:11);
    f.rod([0,0,0],[0,26.67,0],1.61,.71,C.cream,M.metal,lod?7:11,true);
    f.box(0,26.86,-.47,2.26,2.51,5.71,C.steel,M.metal);
    const rotor=moving(world,f,t=>[0,26.85,3.24,0,0,.57*t]);
    oval(rotor,0,0,0,1.49,1.47,1.59,C.orange,M.paint,[9,7,5][lod]);
    for(let j=0;j<3;j++) {
      const a=j*TAU/3;
      const pt=(u,v)=>[u*cos(a)+v*sin(a),u*sin(a)-v*cos(a),0];
      rotor.quad(pt(.71,-.41),pt(.71,.46),pt(4.21,.94),pt(4.21,-.71),C.white,M.paint);
      rotor.quad(pt(4.21,-.71),pt(4.21,.94),pt(11.33,.06),pt(11.33,-.57),C.cream,M.paint);
      rotor.quad(pt(11.33,-.57),pt(11.33,.06),pt(13.24,-.26),pt(13.24,-.57),C.red,M.paint);
    }
  });

  define("swimmers","water",8.44,1.58,"freestyle",(m,{world,lod,phase})=>{
    // Each swimmer tows a high-visibility float clear of the kick.
    for(const s of both) {
      const radius=5.8+s*1.04;
      const path=t=>{const a=t*1.31/radius+phase+s*.72;return [radius*sin(a),.04,radius*cos(a),a+PI*.5];};
      const f=moving(world,m,path,{length:1.88,beam:.49,draft:.224});
      const color=s>0?C.orange:C.blue;
      oval(f,0,-.076,0,.24,.167,.456,color,M.fabric,[8,6,5][lod]);
      oval(f,0,.027,.529,.144,.146,.173,0xb87552,M.matte,[8,6,4][lod]);
      oval(f,0,.107,.52,.153,.104,.174,C.gold,M.fabric,[8,6,4][lod]);
      for(const end of both) {
        const a=end*1.57+s*1.24;
        const arm=moving(world,f,t=>[end*.187,-.036,.319,0,t*3.22+a]);
        line(arm,[[0,0,0],[.118*end,.112,.307],[.125*end,0,.573]],.059,0xb87552,M.matte,5);
        const foot=moving(world,f,t=>[.09*end,-.115,-.341,0,.148*sin(t*8.01+a)]);
        foot.rod([0,0,0],[0,0,-.622],.09,.043,0xba7b52,M.matte,5,true);
      }
      const buoy=moving(world,m,t=>path(t-1.72),{length:.84,beam:.65,draft:.232});
      oval(buoy,0,.063,0,.284,.278,.476,C.orange,M.paint,[9,7,5][lod]);
      buoy.rod([0,.148,-.088],[0,.148,.094],.269,.269,C.cream,M.paint,lod?5:7,true);
      if(lod<2)X.rig(world,f,[0,.061,-.139],buoy,[0,.137,.42],.028,C.orange);
      if(!lod)X.wakeRibbon(moving(world,m,path,{foam:true}),1.47,.31,lod);
    }
  },{draft:.96});

  function board(f,lod,w,len,color) {
    const n=[16,12,8][lod],points=(h,r,tint)=>{
      const row=[];
      for(let j=0;j<n;j++) {
        const a=j*TAU/n,z=sin(a);
        row.push([r*w*.5*cos(a)*(1-.105*z),h+len*.059*Math.pow(max(z,0),4),r*len*.5*z,tint]);
      }
      return row;
    };
    const rings=[points(-.11,.93,C.cream),points(.026,1,color),points(.079,.927,color)];
    f.skin(rings,M.paint,false);
    f.cap(rings[0],[0,-.114,0,C.cream],M.paint,true);
    f.cap(rings[2],[0,.081,0,color],M.paint);
    f.tri([0,-.063,-len*.24],[0,-.378,-len*.389],[0,-.061,-len*.413],C.navy,M.paint);
    if(lod<2)for(const s of both)
      f.box(w*s*.274,.092,-.088*len,w*.058,.023,len*.463,C.cream,M.paint);
    if(!lod)f.box(0,.098,.189*len,w*.34,.028,.29,C.navy,M.matte);
    return f.at(0,.082,0);
  }

  function windRig(f,lod) {
    const top=[0,4.62,.24], foot=[0,.03,.743], clew=[-.03,1.36,-1.47];
    f.rod(foot,top,.048,.036,C.dark,M.metal,5,true);
    const n=[9,6,4][lod];
    const section=(i,side)=>{
      const u=i/n;
      return [side*(.161*sin(PI*u)-.03),4.62-4.59*u,.24+.503*u-side*2.08*(1-Math.abs(u-.716))];
    };
    for(let i=0;i<n;i++) {
      const paint=i&1?C.red:i>n*.49?C.ice:C.gold;
      const a=section(i,0),b=section(i,1),c=section(i+1,1),d=section(i+1,0);
      f.quad(a,b,c,d,paint,i===n-2?M.glass:M.fabric);
      if(!lod)f.rod(a,b,.016,.018,C.cream,M.metal,4);
    }
    const grip=[.376,1.35,-.273],fore=[.357,1.35,.248];
    line(f,[[0,1.35,.591],fore,grip,clew],.039,C.iron);
    person(f.at(.379,0,-.125,-1.49),lod,C.lime,{
      crouch:.145,spread:.24,lean:-.146,hands:[[-.148,1.35,-.009],[.37,1.35,.052]],cap:C.navy,
    });
  }

  function kiteRig(f,lod) {
    const c=[0,8.34,6.51],n=[12,9,6][lod];
    const edge=(j,d)=>{
      const u=j/n*2-1;
      return [3.91*u,c[1]-1.63*u*u-.24*d*d,c[2]+d-.83*u*u];
    };
    for(let j=0;j<n;j++) {
      const color=j%3===0?C.cream:C.orange;
      for(const s of both)f.quad(edge(j,s),edge(j+1,s),edge(j+1,0),edge(j,0),color,M.fabric);
      f.rod(edge(j,1),edge(j+1,1),.093,.079,C.aqua,M.matte,5);
    }
    for(const s of both){
      const a=[s*.334,1.26,.47];
      for(const d of both)f.rod(a,edge(s<0?0:n,d),.022,.022,C.white,M.metal,3);
    }
    f.rod([-.334,1.26,.47],[.334,1.26,.47],.044,.044,C.blue,M.metal,5,true);
    person(f,lod,C.pink,{crouch:.196,lean:-.227,stride:.16,
      hands:[[-.291,1.26,.47],[.291,1.26,.47]],cap:C.blue});
  }

  function surf(id,kind){
    const kite=kind==="kite",wind=kind==="wind",len=kite?1.77:wind?2.99:2.31;
    const beam=wind?.937:.684;
    define(id,"water",kite?24.67:19.1,kite?10.33:wind?6.14:3.88,"board",(m,c)=>{
      const {lod}=c;
      const f=X.cruise(m,c,{length:len,beam,draft:.127},kite?6.11:wind?4.75:3.79,14.4,11.98);
      const top=board(f,lod,beam,len,wind?C.aqua:kite?C.gold:C.red);
      if(wind)windRig(top,lod);
      else if(kite)kiteRig(top,lod);
      else {
        person(top,lod,C.blue,{crouch:.25,lean:.18,stride:.41,
          hands:[[-.693,1.15,.42],[.733,1.22,-.27]]});
        const n=[9,7,5][lod];
        for(const s of both) {
          const edge=(u,k)=>{
            // The outside shoulder of a breaking wave folds towards the tail.
            const crest=.037+(s>0?1.18:.68)*sin(PI*u);
            return [s*(.116+u*(s>0?3.48:2.41)),k===0?-.21:k===1?crest:crest*.69,
              -.61-1.48*u+k*(k===1?.26:-.43)];
          };
          for(let j=0;j<n;j++) {
            const u=j/n,v=(j+1)/n;
            f.quad(edge(u,0),edge(v,0),edge(v,1),edge(u,1),0x6ce1db,M.falls);
            f.quad(edge(u,1),edge(v,1),edge(v,2),edge(u,2),C.white,M.falls);
            if(!lod) {
              const lip=edge(u,1);
              oval(f,lip[0],lip[1]+.081,lip[2]-.061,.084,.093,.081,C.white,M.falls,4);
            }
          }
        }
      }
    },{draft:.46});
  }
  surf("surfer","break");
  surf("windsurfer","wind");
  surf("kitesurfer","kite");

  // A second hull orbits at a geometric lag. Use the actual two transforms
  // for the tow, including the independent water attitude of the ski contact.
  function tow(id,parasail,banana=false) {
    const radius=parasail?25.41:banana?17.15:19.82;
    const speed=parasail?8.21:banana?5.31:7.32;
    const lag=2*Math.asin((parasail?19.9:banana?12.42:13.6)/(2*radius));
    define(id,"water",radius+6.32,parasail?22.18:3.12,"tow",(m,{world,lod,phase})=>{
      function route(t,behind) {
        const a=speed*t/radius+phase-(behind?lag:0);
        return [radius*sin(a),behind&&parasail?10.38+.72*sin(.3*t):0,radius*cos(a),
          a+PI*.5,-.043,behind&&!parasail?.154:.036];
      }
      const boat=moving(world,m,t=>route(t,false),{length:5.72,beam:2.13,draft:.536});
      const d=hull(boat,lod,5.72,2.13,.77,.53,C.red);
      d.box(0,.51,.69,1.52,.59,.56,C.ice,M.glass);
      d.box(0,.304,.191,1.81,.59,.51,C.white,M.paint);
      d.rod([0,0,-2.14],[0,1.33,-2.14],.081,.058,C.steel,M.metal,5);
      person(d.at(-.266,.072,-.54),lod,C.lime,{crouch:.5,lean:.096,cap:C.red,
        hands:[[-.173,.71,.402],[.173,.71,.402]],feet:[[-.169,.075,.405],[.169,.075,.405]]});
      if(lod<2) X.wakeRibbon(moving(world,m,t=>route(t,false),{foam:true}),5.72,2.13,lod);
      const stern=banana?{length:4.69,beam:1.11,draft:.174}:{length:1.79,beam:.68,draft:.096};
      const rider=moving(world,m,t=>route(t,true),parasail?null:stern);
      if(banana){
        X.towable(rider.at(0,.13,0),lod);
        for(let j=0;j<3;j++) {
          const offset=j*.934-.97;
          person(rider.at(0,.033,offset-.39),lod,[C.orange,C.aqua,C.red][j],{
            spread:.373,crouch:.441,lean:.111,cap:C.cream,
            hands:[[-.194,.473,.39],[.194,.473,.39]],feet:[[-.431,.212,.123],[.431,.212,.123]],
          });
        }
        if(lod<2)X.wakeRibbon(moving(world,m,t=>route(t,true),{foam:true}),4.69,1.11,lod);
        rider.rod([0,.71,2.18],[0,.68,2.37],.124,.117,C.iron,M.metal,6,true);
      }else if(parasail) {
        chute(rider,lod,C.pink);
        for(const s of both)rider.rod([s*.18,.76,0],[0,.84,.29],.042,.042,C.gold,M.metal,4);
      } else {
        for(const s of both)board(rider.at(s*.212,0,0),lod,.138,1.79,C.aqua);
        person(rider.at(0,.081,0),lod,C.orange,{spread:.212,crouch:.221,lean:-.179,
          hands:[[-.232,.936,.436],[.232,.936,.436]],cap:C.navy});
        rider.rod([-.29,1.017,.436],[.29,1.017,.436],.048,.042,C.navy,M.metal,5,true);
        if(lod<2)X.wakeRibbon(moving(world,m,t=>route(t,true),{foam:true}),1.79,.68,lod);
      }
      X.rig(world,boat,[0,2.09,-2.14],rider,parasail?[0,.84,.29]:banana?[0,.68,2.37]:[0,1.017,.436],.028,C.cream);
    },{draft:.68});
  }
  tow("water-skier",false);
  tow("parasailer",true);
  tow("banana-boat",false,true);
  Object.assign(X,{board});

  // Both ends of the paddle stay attached to the wrists throughout the
  // stroke. Translation and grip rotation are evaluated in the boat frame.
  function paddler(f,{world,lod,phase},sup,paint,lag) {
    const lean=sup?.123:.183,hip=sup?.87:.279,shoulder=hip+.52-lean*.25;
    person(f,lod,paint,{
      lean,crouch:.87-hip,cap:C.cream,articulatedArms:true,
      feet:sup?undefined:[[-.146,.074,.53],[.146,.074,.53]],
    });
    const pivot=moving(world,f,t=>{
      const a=phase+t*2.39+lag;
      return sup?[.393,1.1,.411+.099*sin(a),.072,.76*sin(a),.17]
        :[0,.694,.489,.295*sin(a),0,.794*cos(a)];
    });
    if(sup) {
      pivot.rod([0,.516,0],[0,-1.493,0],.024,.027,C.navy,M.metal,5,true);
      pivot.rod([-.086,.532,0],[.086,.532,0],.031,.031,C.navy,M.metal,5,true);
      oval(pivot,0,-1.34,0,.117,.292,.037,C.orange,M.paint,[7,6,5][lod]);
    } else {
      pivot.rod([-1.31,0,0],[1.31,0,0],.025,.025,C.navy,M.metal,4,true);
      for(const s of both)oval(pivot,1.137*s,0,0,.287,.113,.034,C.gold,M.paint,[8,6,5][lod]);
    }
    for(const s of both){
      const grip=sup?[0,s<0?.459:-.167,0]:[s*.367,0,0];
      oval(pivot,...grip,.065,.063,.071,0xca8861,M.matte,4);
      X.rig(world,f,[s*.196,shoulder,lean],pivot,grip,.068,paint);
    }
  }

  define("sup","water",11.87,2.52,"paddle",(m,c)=>{
    const f=X.cruise(m,c,{length:3.34,beam:.88,draft:.108},1.63,8.35,6.11);
    paddler(board(f,c.lod,.868,3.34,C.blue),c,true,C.orange,0);
  },{draft:.78});
  function kayak(id,tandem) {
    const len=tandem?5.43:3.55,beam=tandem?.904:.801;
    define(id,"water",14.75,2.59,"paddle",(m,c)=>{
      const f=X.cruise(m,c,{length:len,beam,draft:.233},2.07,9.21,6.95);
      const n=[18,14,9][c.lod],row=(y,w,d,paint)=>{
        const out=[];
        for(let i=0;i<n;i++) {
          const a=i*TAU/n,z=sin(a);
          out.push([w*cos(a)*(.91-.23*z*z),y+.136*z*z*z*z,d*z,paint]);
        }
        return out;
      };
      const body=tandem?C.lime:C.red;
      const rings=[row(-.23,beam*.307,len*.421,C.dark),row(.06,beam*.54,len*.498,C.cream),
        row(.189,beam*.535,len*.5,body),row(.283,beam*.392,len*.466,body)];
      f.skin(rings,M.paint,false);
      f.cap(rings[0],[0,-.247,0,C.iron],M.matte,true);
      f.cap(rings[3],[0,.32,0,body],M.paint);
      for(const z of tandem?[-1.064,.769]:[-.21]) {
        const seat=f.at(0,.307,z);
        seat.rod([0,-.028,.116],[0,.023,.116],.341,.336,C.dark,M.matte,c.lod?6:9,true);
        oval(seat,0,.012,.279,.314,.047,.616,C.dark,M.matte,c.lod?6:9);
        paddler(seat,c,false,z>0?C.aqua:C.lime,z>0?.137:0);
      }
      if(!c.lod)for(const s of both)
        line(f,[[.149,.341,len*s*.327],[-.148,.35,len*s*.374],[.114,.378,len*s*.435]],.024,C.navy);
    },{draft:.73});
  }
  kayak("kayak",false);
  kayak("touring-baidarka",true);

  define("water-bike","water",12.19,2.32,"pedal",(m,c)=>{
    const {world,lod}=c,f=X.cruise(m,c,{length:3.53,beam:1.75,draft:.237},1.78,8.43,6.27);
    for(const s of both) {
      hull(f.at(s*.648,0,0),lod,3.48,.418,.214,.215,C.gold);
      f.box(0,.287,.76*s,1.43,.167,.26,C.blue,M.paint);
      line(f,[[.635*s,.36,-.74],[0,.812,-.376],[.635*s,.36,.78]],.053,C.blue);
    }
    f.box(0,.816,-.36,.441,.16,.423,C.iron,M.matte);
    line(f,[[0,.331,.78],[0,1.275,.221],[0,1.426,.176]],.061,C.blue);
    f.rod([-.336,1.366,.197],[.336,1.366,.197],.042,.044,C.iron,M.metal,5,true);
    person(f.at(0,.354,-.337),lod,C.red,{lean:.168,crouch:.271,cap:C.cream,
      articulatedLegs:true,hands:[[-.294,1.012,.534],[.294,1.012,.534]]});
    for(const s of both) {
      const hip=[.143*s,.953,-.337];
      const crank=t=>[s*.168,.533+s*.169*cos(4.79*t),.075+s*.169*sin(4.79*t)];
      const pedal=moving(world,f,crank);
      pedal.box(0,0,0,.181,.065,.128,C.dark,M.matte);
      pedal.box(0,.098,0,.139,.138,.26,C.cream,M.paint);
      const knee=moving(world,f,t=>{
        const p=crank(t),dy=p[1]+.098-hip[1],dz=p[2]-hip[2],d=hypot(dy,dz);
        const bow=sqrt(.458*.458-.25*d*d)/d;
        return [s*.151,hip[1]+.5*dy+dz*bow,hip[2]+.5*dz-dy*bow];
      });
      oval(knee,0,0,0,.082,.08,.08,C.navy,M.fabric,4);
      X.rig(world,f,[0,.533,.075],pedal,[0,0,0],.039,C.iron);
      X.rig(world,f,hip,knee,[0,0,0],.096,C.navy);
      X.rig(world,knee,[0,0,0],pedal,[0,.098,0],.074,C.navy);
    }
    const rotor=moving(world,f,t=>[0,.111,-1.3,0,-t*5.31]);
    for(let i=0;i<(lod===2?4:7);i++){
      const a=i*TAU/(lod===2?4:7), b=.342*cos(a), d=.342*sin(a);
      rotor.quad([-.28,b,d],[.28,b,d],[.28,.21*b,.21*d],[-.28,.21*b,.21*d],C.red,M.paint);
    }
    for(const s of both)line(f,[[0,.672,-.279],[.291*s,.11,-1.31],[-.291*s,.11,-1.31]],.046,C.blue);
  },{draft:.49});

  define("cable-car","shore",27.76,31.66,"shuttle",(m,{world,lod,phase})=>{
    const station=x=>19.93+.37*x-1.42*(1-x*x/361);
    for(const s of both) {
      const x=s*19,y=station(x),g=m.at(x,0,0);
      stone(g,7.53,y-5.31,7.29,0x645e52,[9,8,6][lod],M.rock,s*.117);
      const top=g.at(0,y-5.64,0);
      top.box(0,0,0,6.11,.52,8.52,C.concrete,M.rock);
      top.box(1.37*s,2.38,0,2.93,4.87,8.45,C.timber,M.wood);
      windows(top.at(1.37*s,.33,4.25),2.71,3.98,2,2,C.glass,C.plank,lod);
      top.box(0,5.11,0,6.37,.37,8.73,C.red,M.paint);
      top.rod([0,5.24,0],[0,5.84,0],2.08,2.07,C.iron,M.metal,lod?7:13,true);
      if(!lod)for(const d of both)X.cypress(g.at(s*3.77,y*.42,3.21*d),{lod},5.38);
    }
    const n=[18,13,9][lod];
    for(const s of both){
      const cable=Array.from({length:n+1},(_,i)=>{
        const x=38*i/n-19;
        return [x,station(x),2.076*s];
      });
      line(m,cable,.068,C.iron);
      const f=moving(world,m,t=>{
        const x=s*13.94*cos(.272*t+phase);
        return [x,station(x)-.11,s*2.076,0,0,.048*x/13.94];
      });
      line(f,[[0,0,0],[0,-1.37,0]],.112,C.iron);
      f.box(0,-.078,0,.67,.26,.38,C.iron,M.metal);
      f.box(0,-2.62,0,3.05,2.61,2.29,s>0?C.red:C.blue,M.paint);
      f.box(0,-2.339,0,3.096,1.24,2.32,C.glass,M.glass);
      f.box(0,-1.374,0,3.28,.197,2.45,C.white,M.metal);
      if(lod<2)for(const d of both)for(const x of [-1,0,1])
        f.box(x,-2.34,d*1.17,.063,1.29,.039,C.cream,M.metal);
    }
  });

  // Short shoreline herd. Alternate diagonal footfalls; each hoof has a
  // level stance interval and a smooth lift through the recovery phase.
  define("running-animals","shore",16.56,6.87,"trot",(m,{world,lod,phase})=>{
    const f=plinth(m,16.53,11.06,.87,0x8a864d,M.sand,[19,14,10][lod]);
    for(const s of both)X.cypress(f.at(s*3.68,0,-1.71),{lod},5.11);
    for(let i=0;i<2;i++) {
      const animal=moving(world,f,t=>{
        const a=t*.342+phase-.53*i;
        return [11.77*sin(a),0,7.11*cos(a),atan2(11.77*cos(a),-7.11*sin(a))];
      });
      const paint=i===0?0x814430:0xb06739;
      oval(animal,0,.973,0,.234,.365,.752,paint,M.matte,[9,7,5][lod]);
      animal.rod([0,1.033,.386],[0,1.585,.791],.213,.119,paint,M.matte,lod?5:7);
      oval(animal,0,1.599,.91,.15,.167,.279,paint,M.matte,[8,6,5][lod]);
      oval(animal,0,1.534,1.134,.096,.073,.102,C.dark,M.matte,4);
      line(animal,[[0,1.136,-.532],[0,1.144,-.782],[0,1.236,-.919]],.077,C.cream,M.matte);
      for(const s of both) {
        animal.rod([0,1.643,.807],[s*.221,1.841,.76],.082,.031,paint,M.matte,5,true);
        if(!i) {
          line(animal,[[s*.063,1.71,.86],[s*.263,1.932,.651],[s*.311,2.112,.494]],.034,C.cream,M.rock);
          if(lod<2)animal.rod([s*.22,1.897,.682],[s*.306,2.159,.762],.03,.017,C.cream,M.rock,4);
        }
        for(const z of both) {
          const footPhase=(s===z?0:PI)+i;
          const hoof=moving(world,animal,t=>{
            const a=t*10.47+footPhase;
            return [.133*s,.046+.23*max(0,sin(a))**2,.466*z-.39*cos(a)];
          });
          hoof.box(0,.015,0,.097,.118,.139,C.dark,M.matte);
          X.rig(world,animal,[.129*s,.922,.43*z],hoof,[0,.043,0],.063,paint);
        }
      }
    }
  });

  // A circular underwater track closes without rewinding the animal. Above
  // the surface the vertical component follows a free ballistic arc.
  function leap(f,world,peak,period,radius,height,depth,phase,actor) {
    const rate=TAU/period, surface=X.surfaceAt(f);
    const path=t=>{
      const a=phase+t*rate;
      const d=(t-peak)-period*Math.round((t-peak)/period);
      const h=height-4.905*d*d;
      // Smooth the change of velocity below the keel with a quadratic blend.
      const k=max(0,min(1,h+depth+.5));
      const y=k<1?-depth+.5*k*k:h;
      return [radius*sin(a),y,radius*cos(a),a+PI*.5,atan2(9.81*d*k,radius*rate)];
    };
    return moving(world,f,(t,water)=>{
      const p=path(actor?cue(actor.entry,t,water,actor.phase):t);
      p[1]+=surface(p[0],p[2],t,water);
      return p;
    });
  }

  define("jumping-dolphins-fish","water",16.11,4.89,"breach",(m,{world,lod,phase,entry})=>{
    const actor={entry,phase};
    for(let i=0;i<3;i++) {
      const body=leap(m,world,1.88+i*.221,11.76,9.33+i*2.26,1.3+.38*i,1.91,phase+.17*i,actor);
      X.fish(body,2.52-i*.194,0x45758b,lod,"dolphin");
    }
    for(let i=0;i<(lod===2?2:4);i++) {
      const body=leap(m,world,1.93+i*.139,7.88,5.17+.627*i,.73,.92,phase-1.11+.111*i,actor);
      X.fish(body,.612,0xe5cc67,lod);
    }
  },{draft:3.72});

  define("whale","water",32.81,10.64,"breach",(m,{world,lod,phase,entry})=>{
    const f=leap(m,world,22.72,24.61,23.65,2.71,5.43,phase,{entry,phase});
    const n=[14,11,8][lod],skin=0x203950,bone=0xb3cad2;
    const rings=[[-5.19,.347,-.13],[-3.63,.689,-.21],[-2.07,1.174,-.17],[.24,1.46,0],
      [2.61,1.421,.026],[4.12,1.12,-.061],[5.28,.682,-.23],[5.68,.104,-.26]];
    const body=rings.map(([z,r,y])=>Array.from({length:n},(_,i)=>{
      const a=TAU*i/n;
      return [r*cos(a)*.861,y-r*sin(a),z,sin(a)>.28?bone:skin];
    }));
    f.skin(body,M.matte,true);
    f.cap(body.at(-1),[0,-.256,5.72,skin],M.matte);
    for(const s of both) {
      f.rod([s*.91,.161,3.54],[s*1.12,.166,3.54],.116,.104,C.dark,M.glass,6,true);
      f.quad([s*1.01,.058,2.51],[s*1.16,-.211,.64],[s*3.22,-.79,-.56],[s*3.41,-.59,.18],bone,M.matte);
      f.tri([s*3.41,-.59,.18],[s*3.22,-.79,-.56],[s*4.12,-.67,-1.44],skin,M.matte);
      if(!lod)for(let j=0;j<4;j++) {
        const a=s*(.096+.196*j);
        line(f,rings.slice(3,7).map(([z,r,y])=>[.861*r*sin(a),y-1.016*r*cos(a),z]),.032,0x697f8a,M.matte);
      }
    }
    f.tri([0,.79,-2.41],[0,2.01,-2.29],[0,1.05,-.97],skin,M.matte);
    const flukes=moving(world,f,(t,water)=>[0,-.14,-5.01,0,-.429*sin(cue(entry,t,water,phase)*2.17)]);
    flukes.rod([0,0,.066],[0,-.161,-1.661],.354,.183,skin,M.matte,lod?6:9);
    for(const s of both){
      flukes.quad([0,-.162,-2.42],[s*1.82,-.222,-2.39],[s*1.674,-.042,-1.18],[0,0,-.78],skin,M.matte);
      flukes.tri([s*1.674,-.042,-1.18],[s*1.82,-.222,-2.39],[s*3.12,.014,-2.51],skin,M.matte);
    }
    const surface=X.surfaceAt(m);
    for(const off of [-.79,.766]) {
      const a=phase+(22.72+off)*TAU/24.61,x=23.65*sin(a),z=23.65*cos(a);
      const foam=moving(world,m,(t,water)=>{
        const d=cue(entry,t,water,phase)-22.72-off;
        const age=d-24.61*Math.round(d/24.61);
        const scale=max(.001,1-(age-.311)**2*1.471);
        return [x,surface(x,z,t,water),z,a+age,0,0,scale];
      });
      for(let j=0;j<[18,13,9][lod];j++) {
        const a=2.39*j,h=1.98+1.28*cos(1.69*j);
        foam.tri([1.54*sin(a),0,1.54*cos(a)],[1.87*sin(a+.192),0,1.87*cos(a+.192)],
          [3.23*sin(a),h,3.23*cos(a)],j&1?C.white:C.ice,M.falls);
      }
    }
  },{draft:11.83,previewTime:22.45});

  // A distant festival display. Each concentric shell is a single batch
  // with drag-limited expansion; gravity and drift act on the whole group.
  define("fireworks","air",31.72,64.99,"salvo",(m,{world,lod,phase})=>{
    const {c,s}=m;
    for(let i=0;i<3;i++) {
      const px=12.02*(i-1),pz=3.63*cos(i*2.39),h=39.43+6.01*i;
      const paint=[C.pink,C.gold,C.aqua][i];
      const elapsed=t=>((t-21.15-.456*i+4)%63+63)%63-4;
      const rocket=moving(world,m,t=>{
        const dt=elapsed(t),a=max(-2.51,min(0,dt));
        const active=dt<0&&dt> -2.51;
        const y=h+(h-4.905*2.51*2.51)/2.51*a-4.905*a*a;
        return [px,y,pz,0,0,0,active?min(1,-a*24):.0001];
      });
      rocket.rod([0,-1.89,0],[0,.017,0],.024,.113,C.gold,M.light,4);
      for(let j=0;j<(lod===2?1:2);j++) {
        const n=[29,19,12][lod];
        const shell=moving(world,m,(t,water)=>{
          const a=elapsed(t)-.132*j,u=max(0,min(1.84,a));
          const wx=max(-14,min(14,water?.windX??2)),wz=max(-14,min(14,water?.windZ??0));
          const scale=max(.0001,(1-Math.exp(-1.91*u))*min(1,(1.84-u)*9));
          return [px+(c*wx-s*wz)*.139*u,h+u*(4.41-4.905*u),pz+(s*wx+c*wz)*.139*u,phase,0,0,scale];
        });
        for(let k=0;k<n;k++) {
          const y=2*(k+.5)/n-1,r=sqrt(1-y*y),a=2.39996*k;
          const extent=11.39-j*5.11;
          const p=v=>[v*r*cos(a),y*v,v*r*sin(a)];
          shell.rod(p(extent*.686),p(extent),.037,.168,j?C.cream:paint,M.light,lod?3:4,true);
        }
      }
    }
  },{previewTime:22.49});

  define("airplane","air",69.81,54.86,"flight",(m,{world,lod,phase})=>{
    const f=moving(world,m,airline.airplane(phase));
    const n=[12,10,7][lod];
    const fuselage=[[-11.26,.171,.806],[-8.37,.79,.34],[-4.31,1.31,0],[6.36,1.31,0],
      [8.78,1.09,-.116],[10.49,.407,-.263],[10.89,.089,-.219]];
    f.skin(fuselage.map(([z,r,y])=>Array.from({length:n},(_,i)=>{
      const a=TAU*i/n;
      return [cos(a)*r,y-r*sin(a),z,sin(a)>.32?C.blue:C.cream];
    })),M.paint,true);
    wing(f,23.91,3.98,C.white,lod,.98,.887);
    wing(f.at(0,.596,-8.32),7.83,1.677,C.blue,lod,.25,.71);
    f.quad([0,.66,-6.8],[0,3.16,-9.41],[0,3.13,-11.45],[0,.56,-10.62],C.blue,M.paint);
    f.quad([0,3.16,-9.41],[0,4.51,-10.07],[0,4.44,-11.88],[0,3.13,-11.45],C.orange,M.paint);
    for(const s of both) {
      f.rod([s*4.76,-1.55,-1.86],[s*4.76,-1.55,1.25],.641,.756,C.blue,M.paint,n,true);
      f.rod([s*4.76,-1.55,1.252],[s*4.76,-1.55,1.331],.638,.639,C.dark,M.metal,lod?6:9,true);
      f.box(s*4.76,-.613,-1.13,.37,1.66,1.63,C.white,M.metal);
      f.quad([s*.081,.84,8.94],[s*1.011,.473,8.51],[s*.89,.198,9.43],[s*.096,.366,9.731],C.navy,M.glass);
      if(lod<2)for(let j=-4;j<=7;j++)
        f.box(1.301*s,.267,j*.813,.073,.291,.266,C.navy,M.glass);
    }
  });
  define("port-crane","shore",21.91,22.64,"jib",(m,c)=>{
    const f=plinth(m,14.12,12.37,1.35,C.concrete,M.rock,[13,11,8][c.lod]);
    for(const s of both) {
      f.box(s*3.21,.12,0,.112,.239,14.41,C.iron,M.metal);
      line(f,[[s*3.21,.143,-1.56],[s*1.84,2.38,-3.61],[s*3.21,.143,-5.66]],.314,C.gold);
      X.cargo(f.at(s*7.11,0,1.41),s>0?C.blue:C.red,c.lod);
    }
    f.box(0,2.41,-3.61,6.41,.63,5.47,C.iron,M.metal);
    X.jib(f.at(0,2.69,-3.61),c,1.32);
  });
  const trolleyX=t=>-4.57*cos(t*.44),trolleyY=14.69;
  define("container-lift","shore",15.13,18.44,"lift",(m,{world,lod})=>{
    const f=plinth(m,15.09,12.77,1.06,C.concrete,M.rock,[15,12,9][lod]);
    for(const s of both) {
      truss(f,[-8.68,13.07,s*3.14],[8.68,13.07,s*3.14],1.61,0,lod?9:15,.241,C.orange);
      for(const end of both) {
        f.box(s*8.01,6.51,end*3.14,.91,13.21,1.12,C.blue,M.metal);
        f.rod([s*8.01,8.96,end*3.14],[s*5.86,13.17,end*3.14],.232,.196,C.iron,M.metal,5);
      }
      X.cargo(f.at(3.293*s,0,6.09,PI*.5),s>0?C.cream:C.pine,lod);
    }
    const slide=trolleyX,lift=t=>1.83+7.61*sin(t*.44)**2;
    const load=moving(world,f,t=>[slide(t),lift(t),0]);
    X.cargo(load,C.red,lod);
    load.box(0,2.81,0,2.59,.48,6.19,C.gold,M.metal);
    const cart=moving(world,f,t=>[slide(t),trolleyY,0]);
    cart.box(0,.619,0,3.21,1.21,7.43,C.iron,M.metal);
    for(const s of both)for(const d of both) {
      const x=s*1.11,z=d*2.64;
      X.rig(world,cart,[x,.04,z],load,[x,2.97,z],.063,C.iron);
    }
    X.cabin(f.at(8.09,9.42,.09),lod,2.91,2.98,2.89,C.blue);
  });

  function formation(phase,i=0) {
    const row=Math.ceil(i*.5),side=i&1?-1:1;
    const rx=17.8+side*2.47*row,rz=13.32+side*1.97*row;
    return orbit(rx,rz,14.56+.73*row,2.61,.408*sqrt(rx*rz),phase-.172*row);
  }
  define("bird-flock","air",29.7,21.3,"flight",(m,{world,lod,phase})=>{
    const n=[9,7,5][lod];
    for(let i=0;i<n;i++){
      const path=formation(phase,i);
      gull(moving(world,m,path),world,lod,phase+i*1.43,i%3===0?C.cream:C.white);
    }
  });

  X.voice("train","rails",245,()=>{
    const {station}=X.circuit(...railLine,railHeight);
    return t=>station(t*railSpeed);
  });
  X.voice("container-lift","winch",175,()=>t=>[trolleyX(t),trolleyY+1.06,0]);
  for(const [id,kind,range,path] of [
    ["airplane","jet",370,airline.airplane],["airship","propeller",191,airline.airship],
    ["helicopter","rotor",286,airline.helicopter],["rescue-helicopter","rotor",280,airline.rescue],
    ["tv-helicopter","rotor",246,airline.helicopter],["camera-drone","rotor",101,airline.drone],
    ["powered-hang-glider","propeller",173,airline.powered],["bird-flock","flock",144,formation],
    ["seaplane","propeller",257,()=>runway(true)],["airplane-takeoff-landing","propeller",251,()=>runway(false)],
  ]) X.voice(id,kind,range,phase=>path(phase).point);

  // A brief, fixed-position plume at the crossing of the local free
  // surface. Evaluating age analytically avoids extra spawns after a seek.
  function reentry(m,ctx,period,radius,phase,peak,height,r) {
    const {world,lod}=ctx, contact=peak+sqrt(height/4.905);
    const heading=phase+TAU*contact/period, x=radius*sin(heading),z=radius*cos(heading);
    const surface=X.surfaceAt(m);
    const f=moving(world,m,(t,water)=>{
      const d=t-contact,age=d-period*Math.round(d/period);
      const scale=max(.001,1-((age-.19)/.43)**2);
      return [x,surface(x,z,t,water),z,heading+age*.51,0,0,scale];
    });
    const sides=lod?8:13;
    for(let i=0;i<sides;i++){
      const a=i*TAU/sides,b=(i+1)*TAU/sides,h=r*(.61+.28*cos(i*4.11));
      f.tri([r*.38*sin(a),.04,r*.38*cos(a)],[r*.38*sin(b),.04,r*.38*cos(b)],
        [r*sin(a),h,r*cos(a)],i&1?C.ice:C.white,M.falls);
    }
    arc(f.at(0,.067,0),r,r,.054,C.ice,sides,0,TAU,M.falls,true);
  }
  define("jumping-dolphins","water",16.77,4.52,"breach",(m,c)=>{
    const {world,lod,phase}=c;
    for(let i=0;i<(lod===2?3:4);i++){
      const r=9.19+1.79*i,a=phase+.29*i,h=2.27-.271*i,peak=1.77+i*.19,period=10.61;
      const body=leap(m,world,peak,period,r,h,1.81,a);
      X.fish(body,2.78-i*.239,0x468093,lod,"dolphin");
      if(lod<2)reentry(m,c,period,r,a,peak,h,1.41-.19*i);
    }
  },{draft:3.26});
  define("jumping-fish","water",11.87,2.85,"breach",(m,c)=>{
    const {world,lod,phase}=c;
    for(let i=0;i<[10,7,5][lod];i++){
      const row=Math.floor(i*.3334),k=i-row*3;
      const r=5.39+1.43*row,a=phase+.51*k+.17*row;
      const h=1.39+.29*sin(i*3.78),peak=1.72+k*.215+.119*row,period=8.24;
      const body=leap(m,world,peak,period,r,h,1.71,a);
      X.fish(body,1.17+.16*sin(i*2.67),[C.gold,C.lime,C.orange][k],lod);
      if(!lod&&!k)reentry(m,c,period,r,a,peak,h,.92);
    }
  },{draft:2.97});
})();
