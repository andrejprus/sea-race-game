"use strict";

// The original experiments use each venue's opening straight. The hydro
// course uses one fixed geometry, independent of the selected scenery.
SeaRace.waveLab = (() => {
  const profiles = {
    weather:"По погоде", flat:"Зеркальная гладь", calm:"Штиль", light:"Лёгкое волнение",
    moderate:"Умеренные волны", rough:"Неспокойная вода", heavy:"Высокие волны",
    storm:"Шторм", extreme:"Экстремальные волны",
  };
  const names = [
    "Обычная трасса", "Гладь", "Синусоида", "Волна Герстнера", "Короткие волны",
    "Длинные волны", "Низкие волны", "Высокие волны", "Крутые гребни",
    "Встречная волна", "Попутная волна", "Боковая волна", "Диагональная волна",
    "Перекрёстные волны", "Турбулентность", "Встречное течение", "Попутное течение",
    "Боковое течение", "Следы гидроциклов", "Отражение", "Малая глубина",
    "Низкий трамплин", "Высокий трамплин", "Трамплин перед волной",
    "Посадка на гребне", "Посадка во впадине", "Смена погоды", "Граница зон",
  ];
  // Keep the original identifiers stable for in-memory test-drive comparisons.
  const heights=[0,.05,.1,.2,.3,.5,.75,1,1.5,2,3,4,5];
  const firstHeight=names.length;
  const metres=h=>h.toFixed(2).replace(".",",")+" м";
  for(const h of heights)names.push("Высота "+metres(h));
  names.push("13 участков от 0 до 5 м","Крутая волна 1 × 6 м","Длинная волна 1 × 32 м",
    "Группа высоких волн","Рост и спад высоты","Трамплин на волне 0,25 м",
    "Трамплин на волне 1,50 м","Боковая волна у трамплина","Гигантская волна 8 м");
  function heightTrial(n,track,ramp,field,wave,area) {
    const test=n-firstHeight, index=test-heights.length;
    field.maximum_combined_wave_height=10;
    const train=(h,length=Math.max(16,12*h),angle=Math.PI)=>wave(.5*h,length,angle);
    if(index>=5&&index<=7){
      const h=index===5?.25:1.5;
      area.components=[train(h,22,index===7?Math.PI/2:Math.PI)];
      area.x=ramp.x; area.z=ramp.z; area.radius=38;
      field.obstacles.push({x:ramp.x,z:ramp.z,nx:-ramp.fx,nz:-ramp.fz,radius:SeaRace.ramps.half});
    } else {
      track.ramps=track.ramps.slice(1);
      if(index<0)area.components=[train(heights[test])];
      if(index===0){
        track.ramps=[];
        const step=track.length/heights.length;
        field.zones=heights.map((h,i)=>{
          const p=track.path(i*step);
          return {id:metres(h),x:p.x,z:p.z,radius:step*.51,blend:step*.24,
            components:[{...train(h),direction:p.yaw+Math.PI}]};
        });
      }
      if(index===1||index===2)area.components=[train(1,index===1?6:32)];
      if(index===3)Object.assign(area,{profile:"storm",radius:66,blend:26});
      if(index===4)area.components=[{...train(1.5,24),group_strength:.6,group_duration:12,group_phase:-Math.PI/2}];
      if(index===8)Object.assign(area,{components:[train(8,96)],radius:84,blend:32});
    }
    return field;
  }

  const circuit=names.length;
  const cases=[
    [0,"Зеркальная гладь"], [18,"Волны одной высоты"], [36,"Волны разной высоты"],
    [54,"Разные частоты"], [72,"Серия встречных волн"], [90,"Попутные волны"],
    [108,"Боковые волны"], [126,"Диагональные волны"], [144,"Пересечение волн"],
    [162,"Слабое течение"], [180,"Сильное течение"], [198,"Боковое течение"], [216,"Вихревое течение"],
    [238,"Подъём на волну"], [260,"Спуск с волны"], [282,"Частичное погружение"],
    [304,"Полное погружение"], [326,"Плавучесть"], [348,"Удар о воду"],
    [370,"Отражение от стены"], [392,"Отражение от берега"], [414,"Одиночный след"],
    [436,"Пересечение следов"], [458,"Турбулентность"], [480,"Перепад глубины"],
    [528,"Выход на глиссирование"], [612,"Возврат к плаванию"], [810,"Скоростная прямая"],
    [928,"Низкий трамплин"], [980,"Средний трамплин"], [1032,"Высокий трамплин"],
    [1084,"Боковая волна у настила"], [1136,"Трамплин на течении"],
    [1188,"Посадка на гребне"], [1240,"Посадка во впадине"], [1292,"Посадка на след"],
    [1344,"Посадка в вихри"], [1385,"Смена погоды"], [1413,"Смена профиля"], [1441,"Нагрузка"],
  ].map(([distance,name],i)=>({distance,name,id:circuit+i+1}));
  names.push("Полигон · 40 зон",...cases.map((v,i)=>String(i+1).padStart(2,"0")+" · "+v.name));
  const isHydro=id=>Number.isInteger(+id)&&+id>=circuit&&+id<names.length;

  // Four tangential straights and quarter circles. Even the outer banks fit
  // inside the renderer's 512 m distance map. The grid occupies the first
  // 18 m of the straight. Mirroring keeps the same run-up in reverse.
  function layout(track) {
    const side=269, radius=62, quarter=side+Math.PI*radius/2;
    const sign=track.reverse?-1:1, length=4*quarter;
    function path(d,lane=0,out={}) {
      const u=(d+18)%length, s=u<0?u+length:u;
      const i=Math.floor(s/quarter), advance=s-i*quarter;
      const arc=Math.max(0,advance-side)/radius;
      const a=i*Math.PI/2, c=Math.cos(a), h=Math.sin(a);
      const x=side/2+radius*Math.cos(arc), z=Math.min(side,advance)-side/2+radius*Math.sin(arc);
      out.fx=-sign*Math.sin(a+arc); out.fz=Math.cos(a+arc);
      out.rx=-out.fz; out.rz=out.fx;
      out.x=sign*(c*x-h*z)+lane*out.rx;
      out.z=h*x+c*z+lane*out.rz;
      out.yaw=Math.atan2(out.fx,out.fz);
      out.curvature=arc?sign/radius:0;
      return out;
    }
    Object.assign(track,{hydro:true,name:"Гидрополигон",length,path,extent:side/2+radius,hazards:null,ramps:[],width:16,
      runoff:30,waterWidth:46,currentX:0,currentZ:0});
  }

  // Set a phase once, before the run. A different approach or vehicle
  // changes the actual contact point. Nothing tracks or steers the hull.
  function phaseAt(v,p,t,phase) {
    const w=SeaRace.water.component(v);
    v.phase=phase-w.kx*p.x-w.kz*p.z+w.angular_frequency*t;
    return v;
  }
  function station(track,field,n,single) {
    const ramp=n>=29&&n<=37, landing=n>=34&&n<=37;
    const test=cases[n-1], d=single?(ramp?31:n===28?120:42):test.distance;
    const p=track.path(d);
    const half=single?(n===28?145:58):
      Math.min(d-(cases[n-2]?.distance??(cases.at(-1).distance-track.length)),
        (cases[n]?.distance??track.length)-d)*.52;
    const z={id:names[test.id],x:p.x,z:p.z,angle:p.yaw,shape:"box",halfLength:half,halfWidth:25,
      blend:Math.min(14,half*.48)};
    field.zones.push(z);
    const train=(amplitude=.42,wavelength=20,offset=Math.PI)=>
      ({type:"sine",amplitude,wavelength,direction:p.yaw+offset,phase:.75});
    const stream=(speed,fx=p.fx,fz=p.fz)=>{ z.currentX=fx*speed; z.currentZ=fz*speed; };
    if(n===1)stream(0);
    if(n===2)z.components=[train()];
    if(n===3)z.components=[train(.5,24),train(.16,12)];
    if(n===4)z.components=[train(.13,36),train(.13,12),train(.13,4)];
    if(n>=5&&n<=8)z.components=[train(.42,20,[1,0,.5,.75][n-5]*Math.PI)];
    if(n===9)z.components=[train(.45,19),train(.37,14,Math.PI*.52)];
    if(n===10||n===11)stream(n===10?.35:-3.6);
    if(n===12)stream(3,p.rx,p.rz);
    if(n===13)Object.assign(z,{vortex:3.8,turbulence:.22});
    if(n===14||n===15)z.components=[phaseAt(train(.97,34),p,6,n===14?Math.PI:0)];
    if(n===16)z.components=[train(.44,9,Math.PI/2)];
    if(n===17&&!single)z.components=[train(1.76,16)];
    if(n===19&&!single)z.components=[train(1.1,10)];
    if(n===20||n===21){
      field.obstacles.push({x:p.x+2*p.rx,z:p.z+2*p.rz,nx:-p.rx,nz:-p.rz,radius:8,
        material:n===20?"concrete":"sand"});
    }
    if(n===24)Object.assign(z,{turbulence:.96,aeration:.35});
    if(n===25)Object.assign(z,{depth:1.35,components:[train(.3,12)]});
    if(n===28&&!single)z.halfLength=90;
    if(ramp){
      const scale=n===29?.55:n===31?1.35:1;
      const distance=landing&&!single?d-16:d;
      const deck={...track.path(distance),distance,lane:0,index:track.ramps.length,heightScale:scale};
      track.ramps.push(deck);
      field.obstacles.push({x:deck.x,z:deck.z,nx:-deck.fx,nz:-deck.fz,radius:SeaRace.ramps.half,material:"ramp"});
      if(n===32)z.components=[train(.38,15,Math.PI/2)];
      if(n===33)stream(-3);
      if(landing&&single){
        Object.assign(p,track.path(d+26));
        Object.assign(z,{x:p.x,z:p.z,halfLength:20,blend:7});
      }
      if(n===34||n===35)z.components=[phaseAt(train(.47,27),p,9,n===34?Math.PI/2:-Math.PI/2)];
      if(n===37)Object.assign(z,{turbulence:.98,aeration:.61});
    }
    if(n===38||(n===40&&single))field.profile="weather";
    if(n===39){
      if(single)field.profile="calm";
      z.profile="heavy";
    }
    if(n===40){
      if(!single)z.profile="storm";
      Object.assign(z,{turbulence:.8,vortex:2.6,aeration:.3});
      stream(-2.2);
    }
    if(n===20||n===21||n===22||n===23||n===36||n===40)
      (field.source??=[]).push({...p,n,next:3});
    // Keep an otherwise changing sea flat between controlled experiments.
    if(!single&&n!==38&&!z.components&&!z.profile)z.components=[];
  }
  function hydro(track,id) {
    layout(track);
    const n=id-circuit;
    const field={profile:"flat",zones:[],obstacles:[],test:n};
    if(n)station(track,field,n,true);
    else for(let j=1;j<=cases.length;j++)station(track,field,j,false);
    return field;
  }

  // Initial conditions belong only to the isolated experiment. They are
  // set before the first pose, never reapplied during a simulation step.
  function prepare(b,n) {
    const m=b.body;
    if(n===16)b.bank=.34;
    if(n===17)b.hullY=m.surface+m.keel-m.max_depth-.06;
    if(n===18)b.hullY-=.07;
    if(n===19){
      b.jump=2.3;
      SeaRace.motion.launch(b,b.hullY+b.jump);
    }
    if(n===27){
      b.speed=17;
      b.vx=Math.sin(b.yaw)*b.speed;
      b.vz=Math.cos(b.yaw)*b.speed;
    }
  }

  function options(track, config) {
    // The test bench prescribes its own flow. Do not mix in a location's
    // prevailing current when tools pass a live track to a laboratory trial.
    const options=trialOptions(track,config);
    if(track.plan) {
      options.venueEffects=false;
      if(options.current_velocity==null&&options.current_strength==null)
        options.current_velocity={x:0,z:0};
    }
    return options;
  }
  function trialOptions(track, config) {
    const n = Number(config.waveCourse || 0);
    if(isHydro(n))return hydro(track,n);
    const profile = config.waveProfile || "weather";
    if (!n) return { profile, ...(profile==="flat" ? { zones:[] } : {}) };
    const start = track.path(0), mid = track.path(42);
    const ramp = track.ramps[0], heading = start.yaw;
    const wave = (amplitude=.47,wavelength=20,offset=Math.PI,type="sine") =>
      ({amplitude,wavelength,direction:heading+offset,type,phase:.75});
    const area = {id:names[n],x:mid.x,z:mid.z,radius:45,blend:14,priority:1};
    const field = {profile:"flat",zones:[area],obstacles:[]};
    if(n>=firstHeight&&n<circuit)return heightTrial(n,track,ramp,field,wave,area);
    // Keep an unbroken run-up in the non-ramp trials.
    if (n<21 || n>25) track.ramps = track.ramps.slice(1);
    else {
      ramp.heightScale = n===21 ? .55 : n===22 ? 1.35 : 1;
      field.obstacles.push({x:ramp.x,z:ramp.z,nx:-ramp.fx,nz:-ramp.fz,radius:SeaRace.ramps.half});
    }
    const shapes = [
      null, null, wave(), wave(.47,20,Math.PI,"gerstner"), wave(.11,3.8),
      wave(.47,52), wave(.08), wave(1.13,29), wave(.68,9),
      wave(), wave(.47,20,0), wave(.47,20,Math.PI/2), wave(.47,20,Math.PI*.75),
    ];
    if (shapes[n]) field.components = [shapes[n]];
    if (n===13) field.components = [wave(.54,19),wave(.4,14,1.3),wave(.2,8,-.4)];
    if (n===14) Object.assign(area,{profile:"rough",turbulence:.96});
    if (n>=15 && n<=17) {
      const flow = n===15 ? -3 : 3;
      area.currentX = flow*(n===17 ? mid.rx : mid.fx);
      area.currentZ = flow*(n===17 ? mid.rz : mid.fz);
    }
    if (n===18 || n===19) {
      field.source = mid;
      if (n===19) field.obstacles.push({x:mid.x+mid.rx*3,z:mid.z+mid.rz*3,nx:-mid.rx,nz:-mid.rz,radius:8});
    }
    if (n===20) {
      field.profile="rough";
      Object.assign(area,{depth:1.15,turbulence:.44,angle:mid.yaw});
    }
    if (n>=23 && n<=25) {
      // The reference line targets a crest or trough around first touchdown.
      // No assist: an altered approach changes the actual contact phase.
      const distance = 25.9;
      const x=ramp.x+distance*ramp.fx, z=ramp.z+distance*ramp.fz;
      const v=wave(n===23 ? 1.24 : .54,24);
      const w=SeaRace.water.component(v);
      v.phase=(n===25 ? -1 : 1)*Math.PI/2-x*w.kx-z*w.kz+9.02*w.angular_frequency;
      Object.assign(area,{x,z,radius:24,blend:9,components:[v]});
    }
    if (n===26) field.profile="weather";
    if (n===27) {
      field.profile="calm";
      Object.assign(area,{profile:"heavy",radius:32,blend:18});
    }
    return field;
  }

  function schedule(config) {
    const n=+config.waveCourse;
    if (n!==26&&n!==circuit&&n!==circuit+38&&n!==circuit+40) return SeaRace.forecast.compile(config);
    return SeaRace.forecast.compile({mode:"knockout",period:8,
      forecast:["fog","wind","storm","breeze","fog"], waveLab:true});
  }

  function emitStation(water,p,t,b) {
    if(t<p.next||Math.abs(p.x-b.x)>75||Math.abs(p.z-b.z)>75)return;
    const {x,z,rx,rz,n}=p;
    if(n===20||n===21){
      if(water.impact(x,z,t,44000,rx,rz,"impact")){
        water.add_water_splash(p,{x:2*rx,y:5,z:2*rz},.022,t);
        water.add_water_ripple(p,.08,.56,t);
      }
      p.next=t+1.6;
      return;
    }
    if(n===36){
      // Parallel pass. At the reference landing time the nearer lobe
      // has travelled about one metre from the source ski's rail.
      p.next=t+.8;
      for(let j=-4;j<=4;j++)
        water.local.add(x+rx*1.5+j*p.fx*3,z+rz*1.5+j*p.fz*3,t,.22,3.8,p.fx,p.fz,"wake",.52,3.2,-1);
      return;
    }
    // A repeatable transverse pass leaves a pair of outward-moving fronts.
    // Simultaneous oblique passes carry distinct owner IDs through replay.
    p.next=t+1.25;
    const count=n===23||n===40?2:1;
    for(let i=0;i<count;i++){
      const fx=i?(p.fx+rx)*Math.SQRT1_2:rx, fz=i?(p.fz+rz)*Math.SQRT1_2:rz;
      for(let j=-2;j<=2;j++)
        water.local.add(x+j*fx*3,z+j*fz*3,t,.22,3.8,fx,fz,"wake",.52,3.2,-1-i);
    }
  }
  function emit(water, source, t, n,b) {
    if(Array.isArray(source)){
      for(const p of source)emitStation(water,p,t,b);
      return;
    }
    if (!source || t<3 || t<(water.nextSource ?? 0)) return;
    water.nextSource = t+(n===18 ? 1.32 : 2.45);
    const {x,z,rx,rz} = source;
    if (n===19) {
      if(water.impact(x,z,t,42000,rx,rz,"impact")){
        water.add_water_splash(source,{x:1.6*rx,y:4.5,z:1.6*rz},.02,t);
        water.add_water_ripple(source,.075,.5,t);
      }
      return;
    }
    // A repeatable transverse pass. Reuse the race packet propagator.
    for (let i=-3;i<=3;i++)
      water.local.add(x+rx*i*2,z+rz*i*2,t,.16,3,rx,rz,"wake",.54,2.7,-1);
  }
  return { names, profiles, heights, firstHeight, options, emit, schedule, circuit, cases, isHydro, prepare };
})();
