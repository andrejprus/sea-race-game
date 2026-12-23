"use strict";

SeaRace.BrakingView = (() => {
  const states = {
    Floating:"На воде", RampContact:"Трамплин", Airborne:"Полёт", Landing:"Посадка",
    Submerged:"Погружение", Accelerating:"Разгон", Coasting:"Накат", Braking:"Торможение",
    EmergencyBraking:"Экстренное торможение", Turning:"Поворот", Sliding:"Занос",
    Planing:"Глиссирование", Neutral:"Нейтраль", Reversing:"Задний ход",
    Recovering:"Восстановление", Collision:"Столкновение", Capsized:"Опрокидывание",
  };
  const rows = [
    ["Команда / отклик","Request / response",[8,9],"%",0,100],
    ["Заслонка / КПД","Bucket / efficiency",[24,5],"%",0,100],
    ["Тормоз · запрос / факт","Brake · req / actual",[17,3],"N",0],
    ["Тяга / реверс","Thrust / reverse",[18,32],"N",0],
    ["Скорость / старт у воды","Speed / start in water",[1,10],"km/h"],
    ["Вдоль / бок / вверх","Long / side / up",[11,12,13],"m/s"],
    ["Вода / мир","Water / ground",[14,15],"m/s"],
    ["Замедление / пик","Decel / peak",[2,16],"m/s²",2],
    ["Путь · вода / мир","Path · water / ground",[28,29],"m",2],
    ["До остановки ≈","Remaining ≈",[30],"m"],
    ["Время замера","Stop timer",[31],"s",2],
    ["Вода / воздух","Water / air drag",[19,20],"N",0],
    ["Суммарная сила","Net force",[21],"N",0],
    ["Импульс","Momentum",[22],"N·s",0],
    ["Энергия","Kinetic energy",[4],"kJ"],
    ["Масса","Mass",[23],"kg"],
    ["Глубина забора","Intake depth",[25],"cm",1,100],
    ["Обороты","Engine",[33],"rpm",0],
    ["Тангаж / крен / снос","Pitch / roll / slip",[6,26,27],"°"],
    ["Устойчивость","Stability",[7],"%",1,100],
  ];
  const plots = [
    ["Скорость","Speed","km/h"],["Замедление","Deceleration","m/s²"],
    ["Тормоз","Brake","N"],["Энергия","Energy","kJ"],
    ["КПД водомёта","Jet efficiency","%"],["Тангаж","Pitch","°"],
    ["Устойчивость","Stability","%"],["Путь от начальной скорости","Distance vs initial speed","m"],
  ];
  function draw(canvas,log,lang) {
    const g=canvas.getContext("2d"), a=log.data;
    const steps=Math.min(log.count-1,240);
    g.setTransform(2,0,0,2,0,0);
    g.clearRect(0,0,300,620);
    g.font="600 12px system-ui";
    for (let j=1;j<=8;j++) {
      const top=(j-1)*76, meta=plots[j-1];
      const color=["#64ecde","#ffbd77","#fc998b","#a9bffc"][(j-1)%4];
      const scatter=j===8, n=scatter?Math.min(64,log.completed):steps+1;
      const scale=j===5||j===7?100:1;
      const value=i=>scatter?log.stops[i*2+1]:a[log.row(i)+j]*scale;
      let low=0, high=1, maxSpeed=120;
      for (let i=0;i<n;i++) {
        low=Math.min(low,value(i));
        high=Math.max(high,value(i));
        if(scatter)maxSpeed=Math.max(maxSpeed,log.stops[i*2]);
      }
      const y=v=>top+61-38*(v-low)/(high-low);
      g.fillStyle=color;
      g.textAlign="left";
      g.fillText(meta[lang],0,top+14);
      g.textAlign="right";
      g.fillText((scatter?high:value(0)).toFixed(1)+" "+meta[2],298,top+14);
      g.fillStyle="#bfe8ff38";
      g.fillRect(0,y(0),298,1);
      for(let i=0;i<=6;i++)g.fillRect(i*49.5,top+21,.6,42);
      g.strokeStyle=g.fillStyle=color;
      g.lineWidth=1.6;
      g.beginPath();
      for(let i=0;i<n;i++) {
        if(scatter)g.fillRect(295*log.stops[i*2]/maxSpeed,y(value(i))-2,4,4);
        else g.lineTo(298-297*i/240,y(value(i)));
      }
      g.stroke();
      if(scatter) {
        g.fillText(Math.ceil(maxSpeed)+" km/h",298,top+76);
        g.textAlign="left";
        g.fillText(n?"0":lang?"Complete a stop":"Завершите остановку",0,top+76);
      }
    }
  }
  return class BrakingView {
    constructor() {
      this.panel=document.getElementById("brakingPanel");
      this.graphs=false;
    }
    build(lang) {
      const el=this.panel;
      this.lang=lang;
      el.innerHTML=`<header><strong>${lang?"Braking":"Торможение"}</strong><span>12 s</span>
        <button type="button" class="br-mode"></button>
        <button type="button" class="br-file">CSV ↓</button>
        <button type="button" aria-label="${lang?"Close":"Закрыть"}" data-action="braking">×</button></header>
        <div class="acc-readings"><output></output>${rows.map(r=>`<div><span>${r[lang]}</span><b>—</b></div>`).join("")}</div>
        <canvas width="600" height="1240" aria-label="${lang?"Braking graphs":"Графики торможения"}"></canvas>`;
      this.outputs=el.querySelectorAll("b");
      this.status=el.querySelector("output");
      this.chart=el.querySelector("canvas");
      this.save=el.querySelector(".br-file");
      this.save.onclick=()=>{
        const a=document.createElement("a");
        a.href=URL.createObjectURL(new Blob([this.log.csv()],{type:"text/csv;charset=utf-8"}));
        a.download="sea-braking-"+this.vehicle+".csv";
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      };
      const mode=el.querySelector(".br-mode");
      const show=()=>{
        mode.textContent=this.graphs?(lang?"Data":"Данные"):(lang?"Plots":"Графики");
        this.chart.hidden=!this.graphs;
        el.querySelector(".acc-readings").hidden=this.graphs;
        el.querySelector("header span").hidden=!this.graphs;
        el.scrollTop=this.next=0;
      };
      mode.onclick=()=>{this.graphs=!this.graphs;show();};
      show();
    }
    update(s) {
      const log=s.player.brake.log;
      this.panel.hidden=!log;
      if(!log){this.log=null;return;}
      const lang=SeaRace.i18n.language==="ru"?0:1;
      if(log!==this.log || this.lang!==lang) {
        this.log=log;
        this.vehicle=s.player.vehicle;
        this.build(lang);
      }
      this.save.disabled=!log.count;
      if(!log.count||s.clock<this.next)return;
      this.next=s.clock+.095;
      if(this.graphs)return draw(this.chart,log,lang);
      const i=log.row();
      const state=log.state(i);
      this.status.textContent=lang?state:state.replace(/[A-Za-z]+/g, key=>states[key] || key);
      rows.forEach(([,,indices,unit,digits=1,scale=1],j)=>{
        const value=indices.map(k=>(log.data[i+k]*scale).toFixed(digits)).join(" / ")+" "+unit;
        if(this.outputs[j].textContent!==value)this.outputs[j].textContent=value;
      });
    }
  };
})();
