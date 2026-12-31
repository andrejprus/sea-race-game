"use strict";

SeaRace.CornerView = (() => {
  const values=[
    ["Скорость · км/ч","kmh"],["Вход / мин / выход · км/ч","entry_kmh min_kmh exit_kmh"],
    ["Потеря · км/ч / %","loss_kmh loss_pct"],["Манёвр / возврат · с","turn_s recovery_s"],
    ["Радиус · м","radius_m"],["Скольжение · °","slip_deg"],["Крен / пилот · °","roll_deg rider_deg"],
    ["Газ / тормоз","throttle brake"],["Вдоль / поперёк воды · м/с","forward_ms lateral_ms"],
    ["Вертикаль · м/с","vertical_ms"],["Линейное ускорение ∥ / ⊥ · м/с²","longitudinal_ms2 lateral_ms2"],
    ["Сопротивление ∥ / ⊥ · Н","drag_n side_drag_n"],["Мощность потерь борта · Вт","side_w"],
    ["Тяга / вперёд / вправо · Н","jet_n jet_forward_n jet_starboard_n"],
    ["Боковая сила для дуги · Н","required_n"],["Энергия / потеря · кДж","energy_kj loss_kj"],
    ["Глиссирование","plane"],["Устойчивость","stability"],["Центр масс · м","com_x com_y com_z",3],
  ];
  const handling=[
    ["Мир / вода · км/ч","kmh water_kmh"],["Полная скорость · м/с","speed_3d_ms"],["Доля номинала","normalized"],
    ["Запрос / руль","input processed"],["Чувствительность","sensitivity"],["Руль / сопло / предел · °","helm_deg nozzle_deg nozzle_limit_deg"],
    ["Привод · рад/с","nozzle_rad_s"],["Эффективность","efficiency"],["Рыскание · рад/с","yaw_rad_s"],
    ["Момент / помощь · Н·м","yaw_nm assist_nm"],["Дифферент / крен / курс · °","pitch_deg roll_deg yaw_deg"],
    ["Радиус / уст. оценка · м","radius_m stable_radius_m"],["Забор / полёт","intake air_control"],
    ["Посадка / столкновение","landing collision"],["Скольжение · °","slip_deg"],["Устойчивость","stability"],
    ["Течение X / Z · м/с","current_x current_z"],["Вдоль / поперёк мира · м/с","ground_forward_ms ground_lateral_ms"],
  ];
  const balance=[
    ["Контакт","grip_state"],["Дрифт","drift_state"],["Поведение","handling_state"],["Длительность дрифта · с","drift_s"],
    ["Устойчивость / риск переворота","stability capsize_risk"],
    ["Удержание / скольжение","grip slip_level"],
    ["Восстановление / руление","recovery_efficiency efficiency"],
    ["Угол сноса · °","slip_deg"],["Боковая нагрузка · g","lateral_g"],
    ["Радиус · м","radius_m"],["Кривизна · 1/м","curvature_inv_m",4],
    ["Нужно / доступно · Н","required_n available_n",0],["Использование силы","utilization"],
    ["Нос / центр / корма · Н","front_n middle_n rear_n",0],["Снос носа / кормы · м/с","front_ms rear_ms"],
    ["Момент носа / кормы · Н·м","front_yaw_nm rear_yaw_nm",0],["Помощь без газа · Н","off_throttle_n"],
    ["Возврат / опрокидывание · Н·м","restoring_nm overturning_nm",0],
    ["Крен / пилот · °","roll_deg rider_deg"],
    ["Центр масс · м","com_x com_y com_z",3],["Центр плавучести · м","cob_x cob_y cob_z",3],
    ["Инерция X / Y / Z · кг·м²","inertia_pitch inertia_yaw inertia_roll",1],
    ["Вращение X / Y / Z · рад/с","pitch_rad_s yaw_rad_s roll_rad_s"],
    ["Моменты X / Y / Z · Н·м","pitch_nm yaw_nm roll_nm",0],
  ];
  const names={
    StableContact:"Полный",ReducedHydrodynamicGrip:"Слабое удержание",LateralSlip:"Скольжение",
    GripLoss:"Срыв",PartialWaterContact:"Частичный",Airborne:"Полёт",GripRecovery:"Восстанавливается",
    RampContact:"Трамплин",Straight:"Нет",Slip:"Начало",Controlled:"Управляемый",Intense:"Сильный",
    Uncontrolled:"Потеря контроля",Recovery:"Восстанавливается",Neutral:"Нейтральное",
    Understeer:"Снос носа",Oversteer:"Занос кормы",ControlledOversteer:"Управляемый занос",
    UncontrolledOversteer:"Неуправляемый занос",Spinout:"Разворот",
  };
  // Only the selected group owns canvases. Time traces use the same ring
  // buffer as scatter plots and the CSV export.
  const trends=[
    ["Дрифт и остойчивость",["Крен корпуса · °","roll_deg"],["Наклон пилота · °","rider_deg"],["Скольжение · °","slip_deg"],
      ["Боковая нагрузка · g","lateral_g"],["Устойчивость","stability"],["Риск переворота","capsize_risk"]],
    ["Контакт с водой",["Удержание","grip"],["Скольжение","slip_level"],["Доступная сила · Н","available_n"],
      ["Необходимая сила · Н","required_n"],["Использование силы","utilization"],["Восстановление сцепления","recovery_efficiency"]],
    ["Нос и корма",["Снос носа · м/с","front_ms"],["Снос кормы · м/с","rear_ms"],["Нос · Н","front_n"],
      ["Центр · Н","middle_n"],["Корма · Н","rear_n"],["Момент носа · Н·м","front_yaw_nm"],["Момент кормы · Н·м","rear_yaw_nm"]],
    ["Снос и занос",["Снос носа","understeer"],["Занос кормы","oversteer"],["Длительность дрифта · с","drift_s"],
      ["Контрруление","counter"],["Кренящий момент · Н·м","lean_nm"],["Переворот","capsized"]],
    ["Моменты сил",["Восстанавливающий момент · Н·м","restoring_nm"],["Опрокидывание · Н·м","overturning_nm"],
      ["Тангаж · Н·м","pitch_nm"],["Рыскание · Н·м","yaw_nm"],["Крен · Н·м","roll_nm"]],
    ["Траектория",["Скорость · км/ч","kmh"],["Радиус · м","radius_m"],["Кривизна · 1/м","curvature_inv_m"],
      ["Дифферент · °","pitch_deg"],["Курсовой угол · °","yaw_deg"],["Крен · °","roll_deg"]],
    ["Скорость и ускорение",["Относительно воды · км/ч","water_kmh"],["Вдоль · м/с","forward_ms"],
      ["Поперёк · м/с","lateral_ms"],["Вертикаль · м/с","vertical_ms"],["Вдоль · м/с²","longitudinal_ms2"],["Поперёк · м/с²","lateral_ms2"]],
    ["Угловая скорость",["Тангаж · рад/с","pitch_rad_s"],["Рыскание · рад/с","yaw_rad_s"],["Крен · рад/с","roll_rad_s"]],
    ["Тяга и сопротивление",["Тяга · Н","jet_n"],["Тяга вперёд · Н","jet_forward_n"],["Тяга вправо · Н","jet_starboard_n"],
      ["Сопротивление вдоль · Н","drag_n"],["Сопротивление поперёк · Н","side_drag_n"]],
    ["Управление",["Газ","throttle"],["Тормоз","brake"],["Сопло · °","nozzle_deg"],["Контрруление","counter"],
      ["Эффективность","efficiency"],["Глиссирование","plane"]],
    ["Распределение массы",["Центр масс X · м","com_x"],["Центр масс Y · м","com_y"],["Центр масс Z · м","com_z"],
      ["Центр плавучести X · м","cob_x"],["Центр плавучести Y · м","cob_y"],["Центр плавучести Z · м","cob_z"]],
    ["Моменты инерции",["Тангаж · кг·м²","inertia_pitch"],["Рыскание · кг·м²","inertia_yaw"],["Крен · кг·м²","inertia_roll"]],
  ];
  const plots=[
    ["Скорость · км/ч","time_s","kmh","с"],["Скорость · км/ч","helm_deg","kmh","руль °"],
    ["Потеря · %","radius_m","loss_pct","радиус м"],["Потеря · %","slip_deg","loss_pct","занос °"],
    ["Сопротивление · Н","kmh","side_drag_n","км/ч"],["Крен · °","lateral_ms2","roll_deg","м/с²"],
    ["Энергия · кДж","time_s","energy_kj","с"],["Набор скорости · км/ч","recovery_s","kmh","с"],
    ["Чувствительность","water_kmh","sensitivity","км/ч"],["Предел сопла · °","water_kmh","nozzle_limit_deg","км/ч"],
    ["Радиус · м","kmh","radius_m","км/ч"],["Эффективность","jet_n","efficiency","тяга Н"],
    ["Рыскание · рад/с","processed","yaw_rad_s","руль"],["Линейное ускорение · м/с²","kmh","lateral_ms2","км/ч"],
    ["Занос · °","time_s","slip_deg","с"],["Устойчивость","kmh","stability","км/ч"],
    ["Возврат руля после посадки","time_s","landing","с"],
  ];
  const colors=["#54edd9","#ffbd6b","#96beff","#ff8c99"];
  const fmt=(n,d=2)=>Number.isFinite(n)?n.toFixed(Math.abs(n)>100?0:d):"—";
  function value(log,key,d){
    const n=log.value(0,key),states=SeaRace.CornerLog.states[key];
    if(states)return names[states[n]]??"—";
    if((!n&&(key.includes("radius")||key==="exit_kmh"&&log.value(0,"active")))||
      (key==="rider_deg"&&log.value(0,"detached"))||
      (key==="utilization"&&!log.value(0,"available_n"))||
      (key.startsWith("cob_")&&!log.value(0,"displaced_m3")))return "—";
    return fmt(n,d);
  }
  let traceX,traceY;
  function plot(ctx,log,[title,x,y,label],color){
    traceX??=new Float64Array(240);
    traceY??=new Float64Array(240);
    const keys=SeaRace.CornerLog.index, ix=keys[x],iy=keys[y];
    let lo=Infinity,hi=-Infinity,min=Infinity,max=-Infinity;
    const count=Math.min(log.count,traceX.length);
    for(let n=count-1;n>=0;n--){
      const i=log.row(n), u=log.data[i+ix],v=log.data[i+iy];
      traceX[n]=NaN;
      if(x==="time_s"){lo=Math.min(lo,u);hi=Math.max(hi,u)}
      if((x==="recovery_s"&&!log.value(n,"recovering"))||
         (y==="rider_deg"&&log.value(n,"detached"))||
         (y==="utilization"&&!log.value(n,"available_n"))||
         (y.startsWith("cob_")&&!log.value(n,"displaced_m3"))||
         (x==="radius_m"||y==="radius_m")&&(!log.value(n,"radius_m")||log.value(n,"radius_m")>400))continue;
      lo=Math.min(lo,u);hi=Math.max(hi,u);min=Math.min(min,v);max=Math.max(max,v);
      traceX[n]=u;traceY[n]=v;
    }
    ctx.font="600 12px system-ui";ctx.fillStyle=color;ctx.fillText(SeaRace.i18n.t(title),2,14,286);
    if(min===Infinity){ctx.fillStyle="#adc2d4";ctx.fillText(SeaRace.i18n.t("Ожидание манёвра"),2,56,286);return}
    ctx.fillStyle="#9fbbd2";ctx.font="11px system-ui";
    const digits=y==="curvature_inv_m"?4:Math.abs(max-min)<1?3:1;
    ctx.fillText(fmt(max,digits),2,35,41);ctx.fillText(fmt(min,digits),2,80,41);
    ctx.fillText(SeaRace.i18n.t(fmt(lo,1)+"  →  "+fmt(hi,1)+"  "+label),46,99,244);
    for(let y=28;y<85;y+=26)ctx.fillRect(46,y,244,.5);
    ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=1.6;
    ctx.beginPath();
    let pen=false;
    for(let n=count-1;n>=0;n--){
      const u=traceX[n],v=traceY[n];
      if(!Number.isFinite(u)){pen=false;continue}
      const X=46+242*(u-lo)/(hi-lo||1),Y=80-52*(v-min)/(max-min||1);
      if(x==="time_s"){
        if(pen)ctx.lineTo(X,Y);
        else{ctx.moveTo(X,Y);ctx.fillRect(X-1,Y-1,2,2);pen=true}
      }
      else ctx.fillRect(X-1,Y-1,2.4,2.4);
    }
    ctx.stroke();
  }
  // Integrate a constant *course* rate (world velocity, not hull yaw) for
  // the dotted guide. This is purely a HUD projection, never a steering aid.
  function forecast(vx,vz,rate,point){
    for(let i=1;i<=40;i++){
      const t=i/20, s=rate?Math.sin(rate*t)/rate:t, c=rate?(1-Math.cos(rate*t))/rate:0;
      point(vx*s+vz*c,vz*s-vx*c);
    }
  }
  // Don't connect two pieces of the trail across a manual track reset.
  function trail(log,point){
    let x=log.value(0,"x"),z=log.value(0,"z");
    for(let i=0;i<Math.min(log.count,140);i++){
      const nextX=log.value(i,"x"),nextZ=log.value(i,"z");
      if((x-nextX)**2+(z-nextZ)**2>25)break;
      x=nextX;z=nextZ;
      if(point(x,log.value(i,"hull_y"),z)===false)break;
    }
  }
  function map(ctx,log,compact){
    const v=k=>log.value(0,k),x=v("x"),z=v("z"),r=v("radius_m"),speed=v("kmh")/3.6;
    const yaw=v("yaw_deg")*Math.PI/180, nozzle=yaw+v("nozzle_deg")*Math.PI/180;
    const scale=110/Math.max(14,2*speed);
    const line=(x,y,color)=>{
      ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
    };
    ctx.save();
    if(compact)ctx.scale(.42,.42);
    ctx.beginPath();ctx.rect(2,2,288,259);ctx.clip();
    ctx.translate(146,132);ctx.scale(-1,1);
    ctx.strokeStyle="#acc7d7";ctx.lineWidth=2;ctx.beginPath();
    trail(log,(px,py,pz)=>ctx.lineTo((px-x)*scale,(z-pz)*scale));
    ctx.stroke();
    ctx.setLineDash([4,4]);
    const omega=r?v("course_rad_s"):0;
    ctx.beginPath();ctx.moveTo(0,0);
    forecast(v("vx"),v("vz"),omega,(dx,dz)=>ctx.lineTo(dx*scale,-dz*scale));
    ctx.stroke();
    if(omega)line(v("vz")*scale/omega,v("vx")*scale/omega,"#ffe797");
    ctx.setLineDash([]);
    line(Math.sin(yaw)*55,-Math.cos(yaw)*55,colors[0]);
    line(v("vx")*scale,-v("vz")*scale,colors[1]);
    if(v("jet_n")>0)line(-Math.sin(nozzle)*31,Math.cos(nozzle)*31,"#fff");
    for(const [key,color] of [["water",colors[2]],["thrust",colors[3]]]){
      const x=v(key+"_fx"),z=v(key+"_fz"),k=85/Math.max(5000,Math.hypot(x,z));
      line(x*k,-z*k,color);
    }
    const turn=v("yaw_nm")/3000, slip=v("slip_deg")*Math.PI/180;
    ctx.strokeStyle="#ffe797";ctx.lineWidth=3;ctx.beginPath();
    ctx.arc(0,0,43,yaw-Math.PI/2,yaw-Math.PI/2-slip,slip>0);ctx.stroke();
    ctx.strokeStyle="#e1abff";ctx.lineWidth=3;ctx.beginPath();
    ctx.arc(0,0,23,-Math.PI/2,-Math.PI/2+SeaRace.math.clamp(turn,-5,5),turn<0);ctx.stroke();
    ctx.restore();
    ctx.font="600 12px system-ui";
    ["Корпус","Скорость","Вода","Тяга","Струя","Момент"].forEach((label,i)=>{
      ctx.fillStyle=colors[i]||["#fff","#e1abff"][i-4];
      if(compact)ctx.fillText(SeaRace.i18n.t(label),130+i%2*83,14+Math.floor(i/2)*18,76);
      else ctx.fillText(SeaRace.i18n.t(label),8+i%3*98,282+Math.floor(i/3)*21,90);
    });
    if(compact){
      ctx.fillStyle="#ffe797";ctx.fillText(SeaRace.i18n.t("Радиус  "+value(log,"radius_m")+" м"),130,72,159);
      ctx.fillText(SeaRace.i18n.t("Снос  "+fmt(v("slip_deg"))+"°"),130,90,159);
      ctx.fillStyle="#acc7d7";ctx.fillText(SeaRace.i18n.t("Пунктир — прогноз на 2 с"),130,108,159);
      return;
    }
    ctx.fillStyle="#acc7d7";ctx.fillText(SeaRace.i18n.t("След на воде  ·  пунктир — прогноз на 2 с"),8,327,280);
    ctx.fillStyle="#ffe797";ctx.fillText(SeaRace.i18n.t("Радиус  "+value(log,"radius_m")+" м   ·   Снос  "+fmt(v("slip_deg"))+"°"),8,349,280);
    ctx.fillStyle="#acc7d7";ctx.fillText(SeaRace.i18n.t("Рыскание  "+fmt(v("yaw_nm"))+" Н·м"),8,371,280);
  }

  // Project force anchors using the interpolated hull pose. Hydrodynamic
  // pressure lives in the horizontal helm frame (+starboard, +forward),
  // torque lives in the body frame and thrust is already a world vector.
  function scene(ctx,camera,pose,b,log){
    const m=b.body,a=b.corner, w=ctx.canvas.width,h=ctx.canvas.height;
    const R=SeaRace.math.transform(pose.x,pose.hullY,pose.z,pose.yaw,pose.bank,pose.trim);
    const cam=SeaRace.math.view(camera.eye,camera.aim,camera.roll);
    const f=h/(2*Math.tan(camera.fov/2));
    function project(x,y,z){
      x-=camera.eye[0];y-=camera.eye[1];z-=camera.eye[2];
      const dot=v=>x*v[0]+y*v[1]+z*v[2],d=dot(cam.forward);
      if(d<.2)return null;
      return [w/2+dot(cam.side)*f/d,h/2-dot(cam.up)*f/d];
    }
    function world(p){
      return [pose.x+R[0]*p.x+R[4]*p.y+R[8]*p.z,pose.hullY+R[1]*p.x+R[5]*p.y+R[9]*p.z,
        pose.z+R[2]*p.x+R[6]*p.y+R[10]*p.z];
    }
    function stroke(color,width=2){
      ctx.lineWidth=width+2;ctx.strokeStyle="#062237b0";ctx.stroke();
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    function marker(p,color,r=3){
      if(!p)return;
      ctx.beginPath();ctx.arc(p[0],p[1],r,0,2*Math.PI);
      ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#021729";ctx.lineWidth=1.5;ctx.stroke();
    }
    function vector(p,x,y,z,color,ref,width=2){
      const mag=Math.hypot(x,y,z);
      if(!(mag>1e-4))return;
      const gain=ref?SeaRace.math.clamp(Math.log1p(mag/ref),.08,3.8)/mag:1;
      const start=project(...p),end=project(p[0]+x*gain,p[1]+y*gain,p[2]+z*gain);
      if(!start||!end)return;
      const angle=Math.atan2(end[1]-start[1],end[0]-start[0]);
      ctx.beginPath();ctx.moveTo(...start);ctx.lineTo(...end);
      for(const d of [-.5,.5]){
        ctx.moveTo(...end);ctx.lineTo(end[0]-7*Math.cos(angle+d),end[1]-7*Math.sin(angle+d));
      }
      stroke(color,width);
    }
    ctx.clearRect(0,0,w,h);
    ctx.lineJoin=ctx.lineCap="round";
    const origin=project(pose.x,pose.hullY,pose.z);
    if(!origin)return;
    ctx.beginPath();ctx.moveTo(...origin);
    trail(log,(x,y,z)=>{
      const p=project(x,y,z);
      if(!p)return false;
      ctx.lineTo(...p);
    });
    stroke("#e3edf6");
    ctx.setLineDash([6,5]);
    ctx.beginPath();ctx.moveTo(...origin);
    const rate=a.radius?a.courseRate:0;
    forecast(b.vx,b.vz,rate,(x,z)=>{
      const p=project(pose.x+x,pose.hullY,pose.z+z);
      if(p)ctx.lineTo(...p);
    });
    stroke("#e3edf6");
    if(rate){
      const scale=Math.min(1,8/a.radius)/rate;
      const p=project(pose.x+b.vz*scale,pose.hullY,pose.z-b.vx*scale);
      if(p){ctx.beginPath();ctx.moveTo(...origin);ctx.lineTo(...p);stroke("#ffe797",1.5)}
    }
    ctx.setLineDash([]);
    if(!b.jump&&!b.onRamp)for(let j=0;j<m.points.length;j++){
      const q=m.points[j];if(!q.depth)continue;
      const p=world(q),drag=q.dragForward,side=q.dragLateral;
      vector(p,a.sin*drag-a.cos*side,m.loads[j],a.cos*drag+a.sin*side,colors[2],550,1.3);
      marker(project(...p),colors[2],2.5);
    }
    const jet=b.inertia.jet,t=m.torque,v=b.inertia.linear_velocity,center=world(m.center);
    const nozzle=world({x:m.pump_mass_position.x,y:m.jet_height,z:a.jetZ});
    vector(nozzle,jet.x,jet.y,jet.z,colors[3],500);
    marker(project(...nozzle),colors[3]);
    vector(center,R[0]*t.x+R[4]*t.y+R[8]*t.z,R[1]*t.x+R[5]*t.y+R[9]*t.z,
      R[2]*t.x+R[6]*t.y+R[10]*t.z,"#e1abff",420);
    vector(center,R[8]*3.6,R[9]*3.6,R[10]*3.6,colors[0],0);
    vector(center,v.x,v.y,v.z,colors[1],1.2);
    if(m.displaced_water_volume>0&&!b.jump&&!b.onRamp)
      marker(project(...world(m.center_of_buoyancy)),"#77caff",5);
    const anchor=project(...center);
    marker(anchor,"#fff66f",5);
    if(!anchor)return;
    const text="R "+(a.radius?fmt(a.radius,1)+SeaRace.i18n.t(" м"):"—")+"   β "+fmt(a.angle*180/Math.PI,1)+"°";
    ctx.font="bold 12px system-ui";ctx.textAlign="center";
    const span=ctx.measureText(text).width+14;
    const x=SeaRace.math.clamp(anchor[0],span/2,w-span/2),y=SeaRace.math.clamp(anchor[1]+h*.13,20,h-9);
    ctx.fillStyle="#041b2be6";ctx.fillRect(x-span/2,y-15,span,21);
    ctx.fillStyle="#ffe797";ctx.fillText(text,x,y);
  }
  return class CornerView {
    constructor(){
      this.el=document.getElementById("cornerPanel");
      this.mode=this.group=0;
      this.el.onclick=e=>{
        const button=e.target.closest("button");if(!button)return;
        if(button.dataset.page!==undefined)this.show(+button.dataset.page);
        else if(button.dataset.series!==undefined){
          this.group=Number(button.dataset.series);
          this.show(6);
          this.el.querySelector("summary").focus({preventScroll:true});
        }
        else if(this.log?.count){
          const url=URL.createObjectURL(new Blob([this.log.csv()],{type:"text/csv;charset=utf-8"}));
          const link=document.createElement("a");link.href=url;link.download="sea-turns-"+this.id+".csv";link.click();
          setTimeout(()=>URL.revokeObjectURL(url),2000);
        }
      };
    }
    show(i){
      this.mode=i;this.next=0;
      const body=this.el.querySelector("main");
      this.el.querySelectorAll("[data-page]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.page===i)));
      const table=i===0?values:i===1?handling:i===5?balance:null;
      this.rows=table?.map(([label,keys,d])=>[label,keys.split(" "),d]);
      if(this.rows){
        body.innerHTML=this.rows.map(([label])=>`<div><span>${label}</span><b></b></div>`).join("");
        this.cells=body.querySelectorAll("b");
      }else{
        const series=i===6?`<details><summary>${trends[this.group][0]}</summary>
          <nav aria-label="Графики по времени">${trends.map(([label],j)=>
          `<button type="button" data-series="${j}" aria-pressed="${j===this.group}">${label}</button>`
          ).join("")}</nav></details>`:"";
        this.plots=i===2?plots.slice(0,8):i===3?plots.slice(8):i===6?
          trends[this.group].slice(1).map(([label,key])=>[label,"time_s",key,"с"]):[["Силы и траектория"]];
        body.innerHTML=series+this.plots.map(([label])=>
          `<canvas width="584" height="${i===4?780:214}" aria-label="${label}"></canvas>`).join("")+
          (i===4?'<p><span>● Центр масс</span><span>● Плавучесть</span></p>':'');
      }
      this.el.scrollTop=0;this.draw();
    }
    draw(){
      if(!this.log?.count)return;
      if(this.rows)this.rows.forEach(([,keys,d],i)=>{
        const text=keys.map(k=>SeaRace.i18n.t(value(this.log,k,d))).join(" / ");
        if(this.cells[i].textContent!==text)this.cells[i].textContent=text;
      });
      else this.el.querySelectorAll("canvas").forEach((el,i)=>{
        const compact=innerHeight<=560&&innerWidth>=innerHeight;
        if(this.mode===4&&el.height!==(compact?222:780))el.height=compact?222:780;
        const ctx=el.getContext("2d");ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,292,390);
        if(this.mode===4)map(ctx,this.log,compact);else plot(ctx,this.log,this.plots[i],colors[i%4]);
      });
    }
    drawScene(s,camera,pose,enabled=true){
      if(!enabled||this.mode!==4||!s?.player.corner.log?.count){
        if(this.scene&&!this.scene.hidden){
          this.scene.hidden=true;
          this.scene.width=this.scene.height=1;
        }
        return;
      }
      if(!this.scene){
        this.scene=document.createElement("canvas");
        this.scene.setAttribute("aria-hidden","true");
        this.scene.id="cornerScene";
        this.el.before(this.scene);
      }
      const el=this.scene;
      el.hidden=false;
      if(el.width!==innerWidth||el.height!==innerHeight){
        el.width=innerWidth;el.height=innerHeight;
      }
      scene(el.getContext("2d"),camera,pose,s.player,s.player.corner.log);
    }
    update(s){
      const log=s.player.corner.log;
      this.el.hidden=!log;
      if(!log){
        if(this.scene){this.scene.remove();this.scene=null}
        if(this.log)this.el.replaceChildren();
        this.log=this.cells=null;return;
      }
      if(this.log!==log){
        this.log=log;this.id=s.player.vehicle;
        this.el.innerHTML=`<header><div><strong>Повороты</strong><small></small><button aria-label="Скачать телеметрию CSV">CSV ↓</button></div><nav>${
          ["Данные","Руль","Потери","Отклик","Силы","Снос","Время"].map((n,i)=>`<button data-page="${i}">${n}</button>`).join("")}</nav></header><main></main>`;
        this.show(this.mode);
      }
      if(s.clock<this.next)return;
      this.next=s.clock+.1;
      const a=s.player.corner;
      this.el.querySelector("small").textContent=a.capsized?"Переворот":a.uncontrolled?"Срыв":a.drifting?"Дрифт":a.active?"Дуга":a.recovering?"Разгон":"Прямая";
      this.el.querySelector("header button").disabled=!log.count;
      this.draw();
    }
  };
})();
