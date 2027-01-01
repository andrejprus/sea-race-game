"use strict";

SeaRace.SpeedView = (() => {
  const labels = [
    "Время, с", "Спидометр, км/ч", "Разгон, м/с²", "Тяга, Н", "Вода, Н", "Воздух, Н",
    "Мощность, кВт", "КПД водомёта, %", "Устойчивость, %", "Паспорт, км/ч", "Баланс сил ≈ км/ч",
    "Пик гонки, км/ч", "Рекорд, км/ч", "Полная, км/ч", "Вверх, м/с", "Вдоль, м/с", "Поперёк, м/с",
    "По воде, м/с", "По воздуху, м/с", "Мотор, об/мин", "Момент, Н·м", "Суммарная сила, Н",
    "Осадка, м", "Водозабор, м", "Глиссирование, %", "Энергия, Дж", "Импульс тела, Н·с", "Скольжение, °",
    "Газ, %", "Турбо, %", "Течение, м/с", "Ветер, м/с", "Защита",
  ];
  const order=[9,10,11,12,13,14,15,16,17,18,2,21,3,4,5,6,19,20,7,23,22,24,25,26,27,8,28,29,30,31,32];
  const colors=["","#52f4dd","#ffc45d","#51ead9","#80bdff","#c7dcff","#ffb456","#5de6ac","#ff91ad"];
  function plot(ctx,log,col) {
    const xcol=col<=2 ? 0 : 1, start=Math.max(0,log.count-360);
    let xmin=Infinity,xmax=-Infinity,ymin=0,ymax=.1;
    for(let i=start;i<log.count;i++){
      const x=log.at(i,xcol), y=log.at(i,col);
      xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);
      ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
    }
    ctx.clearRect(0,0,320,124);
    ctx.font="20px system-ui";ctx.fillStyle="#abc9de";
    ctx.fillText(SeaRace.i18n.decimal(xmin, 0),4,118);
    ctx.textAlign="right";
    ctx.fillText(SeaRace.i18n.decimal(xmax, 0)+SeaRace.i18n.t(xcol ? " км/ч" : " с"),316,118);
    ctx.textAlign="left";
    ctx.fillText(SeaRace.i18n.decimal(ymax, 1),4,20);
    const y=v=>90-63*(v-ymin)/(ymax-ymin);
    ctx.fillStyle="#4a6577";ctx.fillRect(0,y(0),320,1.5);
    ctx.lineWidth=3;ctx.strokeStyle=colors[col];ctx.beginPath();
    for(let i=start;i<log.count;i++){
      const x=4+311*(log.at(i,xcol)-xmin)/Math.max(xmax-xmin,.01);
      ctx.lineTo(x,y(log.at(i,col)));
    }
    ctx.stroke();
  }
  class SpeedView {
    constructor() {
      const el=this.el=document.getElementById("speedPanel");
      el.innerHTML='<header><b>Скорость</b><button type="button" class="view-mode">Графики</button>'+
        '<button type="button" class="save-log">CSV</button><button type="button" aria-label="Закрыть" class="hide-log">×</button></header>'+
        '<section><strong>0</strong> км/ч <span></span></section>'+
        '<dl>'+order.map(i=>'<div><dt>'+labels[i]+'</dt><dd>—</dd></div>').join("")+'</dl>'+
        '<div class="plots" hidden>'+colors.slice(1).map((_,i)=>'<figure><figcaption>'+labels[i+1]+
        '</figcaption><canvas width="320" height="124"></canvas></figure>').join("")+'</div><footer></footer>';
      this.values=el.querySelectorAll("dd");
      this.charts=Array.from(el.querySelectorAll("canvas"),c=>c.getContext("2d"));
      this.table=el.querySelector("dl");
      this.plots=el.querySelector(".plots");
      this.mode=el.querySelector(".view-mode");
      this.mode.onclick=()=>{
        this.plots.hidden=!this.plots.hidden;
        this.table.hidden=!this.plots.hidden;
        this.mode.textContent=this.plots.hidden?"Графики":"Данные";
        this.next=0;
        el.scrollTop=0;
      };
      el.querySelector(".hide-log").onclick=()=>this.session.profile.set("speedDebug",false);
      this.save=el.querySelector(".save-log");
      this.save.onclick=()=>{
        const b=this.session.player, log=b.velocity.log;
        if(!log?.count)return;
        const a=document.createElement("a");
        a.href=URL.createObjectURL(new Blob([log.csv()],{type:"text/csv;charset=utf-8"}));
        a.download="sea-speed-"+b.vehicle+".csv";
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      };
    }
    update(s) {
      const b=s.player, v=b.velocity, el=this.el;
      if(!s.profile.settings.speedDebug){
        if(!el.hidden)el.hidden=true;
        v.log=null;
        return;
      }
      const log=v.log??=new SeaRace.SpeedLog();
      if(!el.hidden && s===this.session && s.clock<this.next)return;
      this.session=s; el.hidden=false;
      this.next=s.clock+.1;
      this.save.disabled=!log.count;
      el.querySelector("strong").textContent=SeaRace.i18n.decimal(log.count ? log.at(log.count-1,1) : 0, 1);
      el.querySelector("section span").textContent=SeaRace.fleet.vehicles[b.vehicle].name;
      const last=v.incidents.at(-1);
      el.querySelector("footer").textContent=last ? SeaRace.i18n.decimal(last.time, 2)+" с · "+last.stage+" · "+last.reason :
        "Защита "+b.drive.emergency_velocity_limit+" м/с · "+v.alarms+" сраб.";
      const n=log.count-1;
      if(n<0){
        this.values.forEach(node=>node.textContent="—");
        this.charts.forEach(ctx=>ctx.clearRect(0,0,320,124));
      }else if(this.plots.hidden){
        order.forEach((col,j)=>{
          const val=log.at(n,col);
          this.values[j].textContent=col===10 && !val?"—":SeaRace.i18n.decimal(val, col===22||col===23?3:col===32||Math.abs(val)>=1000?0:1);
        });
      }else this.charts.forEach((ctx,i)=>plot(ctx,log,i+1));
    }
  }
  return SpeedView;
})();
