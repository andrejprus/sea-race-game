"use strict";

SeaRace.WaveView = (() => {
  const layers = [
    "Физическая поверхность","Сетка рендера","Точки замера","Плавучесть","Мокрые участки",
    "Нормали","Скорость воды","Течение","Силы плавучести","Сопротивление","Моменты",
    "Направления волн","Границы зон","Следы","Локальные волны","Отражения","Прогноз посадки",
  ];
  const color = [
    "#59f3dd","#ffb266","#c9f5ff","#beffa1","#6ba5ff","#ff8d97","#81caff","#e6bf78","#bafb6c",
    "#f77554","#eaa6fc","#ffdc82","#ffe18f","#50deff","#ea8fc8","#ffb95a","#ffffa1",
  ];
  const labels = ["Уровень, м","Подъём, м/с","Плавучесть, Н","Сопротивление, Н","Тангаж, °","Крен, °"];
  const f=(v,d=2)=>SeaRace.i18n.decimal(v, d);
  const triple=(a,b,c)=>[a,b,c].map(x=>f(x)).join("  ");
  const modes=["Плавание","Водоизмещение","Переход","Глиссирование","Полёт","Трамплин"];
  const percent=value=>f(100*value,1)+"%";
  const pointNames={frontPort:"Нос слева",frontStarboard:"Нос справа",aftPort:"Корма слева",
    aftStarboard:"Корма справа",bow:"Нос",stern:"Корма",port:"Левый борт",starboard:"Правый борт",
    bottom:"Днище",intake:"Водозабор",center:"Центр",innerPort:"Слева внутри",innerStarboard:"Справа внутри"};
  const deg=180/Math.PI;
  const {view,clamp} = SeaRace.math;
  const enabled=(mask,i)=>!!(mask & (1<<i));
  function options(s,check) {
    return '<details class="balance-options"><summary>Слои волн</summary>'+
      layers.map((name,i)=>check("waveBit"+i,name,enabled(s.waveMask,i))).join("")+"</details>";
  }

  function draw(canvas,camera,pose,b,mask,t,log) {
    const w=innerWidth,h=innerHeight;
    if (canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
    const ctx=canvas.getContext("2d"), cam=view(camera.eye,camera.aim,camera.roll);
    ctx.clearRect(0,0,w,h);
    const focal=h/(2*Math.tan(camera.fov/2));
    const field=b.water, m=b.body;
    function project(x,y,z) {
      x-=camera.eye[0];y-=camera.eye[1];z-=camera.eye[2];
      const dot=v=>x*v[0]+y*v[1]+z*v[2];
      const depth=dot(cam.forward);
      if (depth<.18) return null;
      return [w*.5+focal*dot(cam.side)/depth,h*.5-focal*dot(cam.up)/depth];
    }
    function line(id,a,c,arrow=false) {
      if (!a || !c) return;
      ctx.strokeStyle=color[id];ctx.lineWidth=arrow?2:1;
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...c);
      if (arrow) {
        const theta=Math.atan2(c[1]-a[1],c[0]-a[0]);
        for(const d of [-.5,.5]){
          ctx.moveTo(...c);ctx.lineTo(c[0]-7*Math.cos(theta+d),c[1]-7*Math.sin(theta+d));
        }
      }
      ctx.stroke();
    }
    function dot(id,p,radius=3) {
      if (!p || !enabled(mask,id)) return;
      ctx.fillStyle=color[id];ctx.beginPath();ctx.arc(...p,radius,0,Math.PI*2);ctx.fill();
    }
    function vector(id,p,x,y,z,scale) {
      if (!enabled(mask,id)) return;
      const mag=Math.hypot(x,y,z);
      if (!(mag>1e-5)) return;
      const k=clamp(Math.log1p(mag/scale),.1,2.4)/mag;
      line(id,project(p.x,p.y,p.z),project(p.x+x*k,p.y+y*k,p.z+z*k),true);
    }
    function sea(x,z,id) {
      const y=id===1 ? field.renderHeight?.(x,z) : field.height(x,z,t);
      return Number.isFinite(y) ? project(x,y,z) : null;
    }
    for (let id=0;id<2;id++) if(enabled(mask,id)) {
      ctx.globalAlpha=.72;
      if(id===1)ctx.setLineDash([4,3]);
      for(let axis=0;axis<2;axis++) for(let i=-6;i<=6;i++){
        let last=null;
        for(let j=-10;j<=10;j++){
          const next=sea(pose.x+.55*(axis?i:j),pose.z+.55*(axis?j:i),id);
          line(id,last,next);
          last=next;
        }
      }
      ctx.setLineDash([]);ctx.globalAlpha=1;
    }
    for (const q of m.points) {
      const p=q.world, s=q.water, top={x:p.x,y:s.height,z:p.z};
      const bottom=project(p.x,p.y,p.z);
      const surface=project(top.x,top.y,top.z);
      if(q.depth>0 && enabled(mask,4)){
        line(4,bottom,surface);
        dot(4,bottom,3+6*q.fraction);
      }
      dot(2,surface); dot(3,bottom);
      vector(5,top,s.nx,s.ny,s.nz,.8);
      vector(6,top,s.vx,s.vy,s.vz,1);
      vector(7,top,s.currentX,0,s.currentZ,1);
      vector(8,p,0,q.buoyancy,0,450);
      vector(9,p,0,q.drag,0,380);
      if(enabled(mask,10)) {
        const v=SeaRace.balance.rotate(m.R,q.moment.x,q.moment.y,q.moment.z,{});
        vector(10,p,v.x,v.y,v.z,500);
      }
    }
    const centre={x:pose.x,y:pose.hullY,z:pose.z};
    const drag=b.inertia.water;
    vector(9,centre,drag.x,drag.y,drag.z,1200);
    if(enabled(mask,11)) for(let j=0;j<log.used;j++){
      const {component:a,amplitude}=log.spectrum[j];
      vector(11,centre,a.fx*amplitude,0,a.fz*amplitude,.05);
    }
    function perimeter(o,id) {
      if(!enabled(mask,id))return;
      const R=o.wave_radius ?? o.radius;
      if(Math.hypot(o.x-b.x,o.z-b.z)>60+(o.bound||R))return;
      let prior;
      for(let j=0;j<=32;j++) {
        const a=j*Math.PI/16;
        let x=R*Math.sin(a),z=R*Math.cos(a);
        if(o.shape==="box"){
          const length=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
          const u=o.halfLength*Math.cos(a)/length,v=o.halfWidth*Math.sin(a)/length;
          x=u*o.fx+v*o.fz;z=u*o.fz-v*o.fx;
        }
        const next=sea(o.x+x,o.z+z,id);
        line(id,prior,next);prior=next;
      }
    }
    if(enabled(mask,12)) for(const z of field.zones)perimeter(z,12);
    if(enabled(mask,15))for(const face of field.local.obstacles){
      const {x,z,nx,nz,radius:r}=face;
      if((x-b.x)**2+(z-b.z)**2>(r+50)**2)continue;
      line(15,sea(x-r*nz,z+r*nx,15),sea(x+r*nz,z-r*nx,15));
      line(15,sea(x,z,15),sea(x+nx,z+nz,15),true);
    }
    for(const o of field.locals){
      if(o.segment && enabled(mask,13)){
        if((o.x-b.x)**2+(o.z-b.z)**2>1600)continue;
        for(const side of [-1,1]){
          const age=t-o.t;
          const x=o.x+age*o.cx+side*o.wave_radius*o.fz,z=o.z+age*o.cz-side*o.wave_radius*o.fx;
          line(13,sea(x-o.fx*o.half,z-o.fz*o.half),sea(x+o.fx*o.half,z+o.fz*o.half));
        }
      } else if(!o.segment) perimeter(o,o.wave_type==="reflected"?15:14);
    }
    if(enabled(mask,16) && b.jump){
      for(let step=1;step<=144;step++){
        const d=step/48,x=b.x+b.vx*d,z=b.z+b.vz*d,y=b.hullY+b.jumpVelocity*d-m.gravity*d*d*.5;
        if(y-m.keel<=field.height(x,z,t+d) && b.jumpVelocity<d*m.gravity){
          dot(16,project(x,y,z),8);
          break;
        }
      }
    }
  }
  function graph(canvas,log,channel) {
    const ctx=canvas.getContext("2d"), w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const start=Math.max(0,log.count-120);
    const scale=channel===5||channel===6?deg:1;
    let peak=.001;
    for(let i=start;i<log.count;i++)peak=Math.max(peak,Math.abs(log.value(i,channel)*scale));
    ctx.strokeStyle="#42677c";ctx.beginPath();ctx.moveTo(0,h/2);ctx.lineTo(w,h/2);ctx.stroke();
    ctx.strokeStyle=color[(channel-1)%color.length];ctx.lineWidth=2;ctx.beginPath();
    for(let i=start;i<log.count;i++)
      ctx.lineTo((i-start)*w/119,h/2-log.value(i,channel)*scale*h*.46/peak);
    ctx.stroke();
    canvas.previousElementSibling.lastChild.textContent=f(log.value(log.count-1,channel)*scale,channel>2?1:2);
  }
  const waveTypes = {
    sine:"Синусоида", scripted:"Заданная волна", gerstner:"Волна Герстнера",
    wake:"След", bow:"Нос", landing:"Посадка", impact:"Удар", reflected:"Отражение",
    swell:"Зыбь", packet:"Пакет волн", crossing:"Перекрёстные волны",
    wind:"Ветровая волна", turbulent:"Турбулентность", ripple:"Рябь",
  };
  const zones = {
    start:"Старт", "mooring-0":"Старт", straight:"Прямая", turn:"Поворот", tight:"Резкий поворот",
    open:"Открытая вода", jump:"Прыжок", churn:"Турбулентность", storm:"Шторм", inlet:"Залив", strait:"Пролив",
    approach:"Подход к трамплину", landing:"Зона посадки", shoal:"Малая глубина", zone:"Зона",
  };
  function zoneName(name) {
    if(Object.hasOwn(zones,name))return zones[name];
    const part=/^([a-z]+)-([0-9]+)$/.exec(name);
    return part&&Object.hasOwn(zones,part[1]) ? zones[part[1]]+" "+(Number(part[2])+1) : name;
  }
  function waveInfo(a,amplitude=a.amplitude) {
    return [waveTypes[a.wave_type]||a.wave_type, f(amplitude,3),f(2*amplitude,3),f(a.wavelength),f(2*amplitude/a.wavelength,3),f(a.wave_period),f(a.wave_frequency),
      f(a.wave_direction*deg,0)+"°",f(a.wave_speed)].join("  ");
  }
  class WaveView {
    static options=options;
    constructor() {
      this.el=document.getElementById("wavePanel");
      this.canvas=document.getElementById("waveScene");
      this.el.innerHTML=`<header><b>Волны</b><button type="button" class="save">JSON ↓</button>
        <button type="button" class="fold" aria-label="Свернуть" aria-expanded="true">−</button>
        <button type="button" data-action="waveDebug" aria-label="Закрыть">×</button></header>
        <section><div class="wave-status"></div><div class="wave-charts">${labels.map(title=>`<figure><figcaption>${title}<b></b></figcaption>
        <canvas width="268" height="66"></canvas></figure>`).join("")}</div>
        <button type="button" class="channels">Показать тангаж и крен</button>
        <details><summary>Вода и течение</summary><pre class="reading"></pre></details>
        <details><summary>Корпус и погружение</summary><pre class="hull"></pre></details>
        <details><summary>Силы и энергия</summary><pre class="forces"></pre></details>
        <details><summary>Глиссирование</summary><pre class="planing"></pre></details>
        <details><summary>Производительность</summary><pre class="cost"></pre></details>
        <details><summary>Точки корпуса</summary><pre class="points"></pre></details>
        <details><summary>Состав волн</summary><pre class="spectrum"></pre></details></section>`;
      this.graphs=this.el.querySelectorAll("figure canvas");
      this.section=this.el.querySelector("section");
      this.section.addEventListener("toggle",()=>{this.last=-1;},true);
      this.el.querySelector(".channels").onclick=e=>{
        this.angles=!this.angles;
        this.last=-1;
        e.currentTarget.textContent=this.angles?"Показать осадку и ускорение":"Показать тангаж и крен";
      };
      this.el.querySelector(".fold").onclick=e=>{
        const hidden=this.section.toggleAttribute("hidden");
        this.last=-1;
        e.currentTarget.textContent=hidden?"+":"−";
        e.currentTarget.setAttribute("aria-label",hidden?"Развернуть":"Свернуть");
        e.currentTarget.setAttribute("aria-expanded",String(!hidden));
      };
      this.el.querySelector(".save").onclick=()=>{
        if(!this.session?.waveLog)return;
        const blob=new Blob([JSON.stringify(this.session.waveLog.export(this.session))],{type:"application/json"});
        const a=document.createElement("a");
        a.href=URL.createObjectURL(blob);
        a.download="sea-waves-"+this.session.track.index+"-"+(this.session.config.waveCourse||0)+".json";
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      };
    }
    update(session,camera,frame) {
      const settings=session.profile.settings;
      const log=session.waveLog;
      const show=!!log && (settings.waveDebug || session.race.water.config.wave_debug_enabled);
      this.el.hidden=this.canvas.hidden=!show;
      if(!show){this.session=null;return;}
      if(this.session!==session)this.last=-1;
      this.session=session;
      const b=session.player, field=b.water, pose=frame.racers[0], t=frame.t;
      log.error=null;
      for (const {world:{x,z}} of b.body.points) {
        const y=field.renderHeight?.(x,z);
        if (!Number.isFinite(y)) continue;
        const error=y-field.height(x,z,field.renderTime);
        if (log.error===null || Math.abs(error)>Math.abs(log.error)) log.error=error;
      }
      draw(this.canvas,camera,pose,b,settings.waveMask,t,log);
      if(this.last===log.count || !log.count || this.section.hidden)return;
      this.last=log.count;
      this.graphs.forEach((g,i)=>{
        const extra=!this.angles&&i>=4;
        const label=extra?(i===4?"Осадка, м":"Линейное ускорение, м/с²"):labels[i];
        const caption=g.previousElementSibling;
        if(caption.firstChild.nodeValue!==SeaRace.i18n.t(label)) caption.firstChild.nodeValue=label;
        graph(g,log,extra?log.columns.indexOf(i===4?"draft":"accelY"):i+1);
      });
      const s=log.surface, m=b.body, c=field.config;
      const read=name=>log.value(log.count-1,log.columns.indexOf(name));
      const vector=prefix=>triple(read(prefix+"X"),read(prefix+"Y"),read(prefix+"Z"));
      const timing=name=>read(name)<0?"—":f(read(name),3);
      const count=name=>read(name)<0?"—":read(name);
      const mode=modes[read("waterMode")]||"—";
      const zone=zoneName(s.zone);
      const profile=SeaRace.waveLab.profiles[field.profile]||"Заданный профиль";
      this.el.querySelector(".wave-status").textContent=zone+" · "+mode+" · 10 с";
      const write=(key,lines)=>{
        const pre=this.el.querySelector("."+key);
        if(pre.parentElement.open)pre.textContent=lines().join("\n");
      };
      write("reading",()=>[
        "Зона  "+zone+" · "+profile+" · Код генерации "+c.wave_seed,
        "Направление  "+(s.amplitude?f(read("azimuth")*deg,1)+"°":"—"),
        "Угол к корпусу / ходу, °  "+f(read("headingAngle")*deg,1)+" / "+f(read("travelAngle")*deg,1),
        "Частота / встреча, Гц  "+f(read("waveHz"))+" / "+f(read("encounterHz")),
        "Период  "+(read("wavePeriod")?f(read("wavePeriod"))+" с":"—"),
        "Длина / амплитуда, м  "+f(read("wavelength"))+" / "+f(s.amplitude,3),
        "Высоты волн, м · мин / сред / макс",
        triple(log.min,log.mean,log.max),
        "ΣA  "+f(log.sum)+" м    Hs  "+f(log.significant)+" м",
        "Ноль / уровень / Δ, м  "+triple(c.base_water_height,s.height,s.height-c.base_water_height),
        "Вода, м/с  "+triple(s.vx,s.vy,s.vz),
        "Течение X/Z  "+f(s.currentX)+" / "+f(s.currentZ),
        "Скорость  "+f(read("currentSpeed"))+" м/с · "+(read("currentSpeed")?f(read("currentAngle")*deg,1)+"°":"—"),
        "Углы от +Z к +X",
        "Нормаль  "+triple(s.nx,s.ny,s.nz),
        "Уклон / турбулентность  "+f(s.steepness)+" / "+f(s.turbulence),
        "Аэрация  "+percent(s.aeration),
        "Глубина  "+f(s.depth)+" м   ρ "+f(s.density,0),
      ]);
      write("hull",()=>[
        "Масса  "+f(read("mass"),1)+" кг",
        "Центр масс, м  "+vector("cg"),
        "Центр плавучести, м  "+(read("volume")?vector("cb"):"—"),
        "Осадка  "+f(read("draft"),3)+" м",
        "Вытеснено  "+f(read("volume"),3)+" м³",
        "Смочено  "+f(read("wettedArea"),3)+" м²",
        "Проекция  "+f(read("projectedArea"),3)+" м²",
        "Нос / корма  "+percent(read("noseWet"))+" / "+percent(read("sternWet")),
        "Лево / право  "+percent(read("portWet"))+" / "+percent(read("starboardWet")),
        "Контакт  "+m.wetPoints+" / "+m.points.length+"   Забор "+f(read("intake")*100,1)+" см",
        "Тангаж / крен / курс, °",
        triple(read("pitch")*deg,read("roll")*deg,read("yaw")*deg),
        "Скорость XYZ, м/с  "+triple(read("hullVx"),read("hullVy"),read("hullVz")),
        "ω, рад/с  "+triple(read("pitchRate"),read("yawRate"),read("bankRate")),
        "Отрыв, м · высота / путь  "+f(read("jumpHeight"))+" / "+f(read("jumpDistance")),
      ]);
      write("forces",()=>[
        "Плавучесть  "+f(read("buoyancy"),0)+" Н",
        "Сопротивление, Н",
        "Вдоль / поперёк / по вертикали",
        triple(read("forwardDrag"),read("lateralDrag"),read("verticalDrag")),
        "Подъём  "+f(read("planingLift"),0)+" Н",
        "Пик удара  "+f(read("slamN"),0)+" Н",
        "Импульс посадки  "+f(read("landingImpulse"),1)+" Н·с",
        "Тяга  "+f(read("thrust"),0)+" Н   КПД "+percent(read("jet")),
        "Сила XYZ, Н  "+vector("force"),
        "Момент XYZ, Н·м  "+vector("moment"),
        "Удар / посадка, Дж  "+f(read("impactJ"),0)+" / "+f(read("landingJ"),0),
        "Рассеяние  "+f(read("dissipation"),0)+" Вт",
        "От воды  "+f(read("waterPower"),0)+" Вт",
      ]);
      write("planing",()=>[
        "Режим  "+mode,
        "Давление  "+f(read("dynamicPressure")/1000,1)+" кПа",
        "Площадь  "+f(read("planingArea"),3)+" м²",
        "Коэффициент подъёма  "+f(read("liftCoefficient"),4),
        "Подъём  "+f(read("planingLift"),0)+" Н",
        "Сопротивление  "+f(read("planingDrag"),0)+" Н",
        "Поддержка веса  "+percent(read("dynamicSupport")),
        "Тангаж  "+f(read("pitch")*deg,1)+"°",
        "Устойчивость  "+percent(read("stability")),
      ]);
      write("cost",()=>[
        "Волны  "+read("waves")+" · в точке "+log.used,
        "Следы "+read("wakes")+"   Эхо "+read("echoes"),
        "Зоны турбулентности  "+read("turbulentZones"),
        "На шаг, мс",
        "Поле  "+timing("sampleMs"),
        "Плавучесть  "+timing("buoyancyMs"),
        "  в т. ч. удары  "+timing("impactMs"),
        "  глиссирование  "+timing("planingMs"),
        "Гидродинамика  "+timing("hydroMs"),
        "На кадр, мс",
        "Физика  "+timing("physicsFrameMs"),
        "CPU  "+timing("cpuFrameMs")+"   GPU  "+timing("gpuFrameMs"),
        ...(log.meter ? [
          "FPS  "+count("renderFPS"),
          "Время кадра  "+timing("frameMs"),
          "Вода на CPU  "+timing("waterRenderCpuMs"),
          "Вызовы отрисовки  "+count("drawCalls"),
          "Треугольники  "+count("triangles"),
          "Активные частицы  "+count("liveParticles"),
          "Размер кадра  "+count("renderWidth")+"×"+count("renderHeight"),
          "Узлы сетки воды  "+count("waterSamples")+" / "+count("waterNodes"),
        ] : []),
        "Память JS  "+(read("heapBytes")<0?"—":f(read("heapBytes")/1048576,1)+" МиБ"),
        "Буфер  "+f(log.values.byteLength/1048576,2)+" МиБ",
        "Сетка − расчёт, мм  "+(log.error===null?"—":f(log.error*1000,3)),
        "Прочерк означает, что замер недоступен.",
      ]);
      const points=this.el.querySelector(".points"), spectrum=this.el.querySelector(".spectrum");
      if(points.parentElement.open) points.textContent="Осадка, см · плавучесть / подъём / сопротивление, Н\n"+
        m.points.map((q,i)=>(pointNames[q.name]||i+1)+" · "+percent(q.fraction)+"\n"+
          [f(q.depth*100),f(q.buoyancy,1),f(q.lift,1),f(q.drag,1)].join("   ")).join("\n");
      if(spectrum.parentElement.open){
        const lines=["Тип   A м   H м   λ м   H/λ   T с   Гц   угол   м/с"];
        for(let i=0;i<log.used;i++){
          const row=log.spectrum[i];
          lines.push(waveInfo(row.component,row.amplitude));
        }
        if(field.locals.length)lines.push("Местные волны при возникновении");
        for(const v of field.locals)lines.push(waveInfo(v));
        spectrum.textContent=lines.join("\n");
      }
    }
  }
  return WaveView;
})();
