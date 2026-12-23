"use strict";

SeaRace.Helm = (() => {
  const {clamp} = SeaRace.math;
  const {settings, ranges, defaults} = SeaRace.steering;
  const names={
    helmGain:"Чувствительность",helmLow:"На малой скорости",helmHigh:"На высокой скорости",
    helmSmooth:"Плавность",helmDead:"Мёртвая зона стика",helmGyro:"Чувствительность наклона",
    helmAssist:"Помощь на воде",helmAir:"Помощь в воздухе",helmLand:"Помощь при посадке",
    helmVibration:"Вибрация",helmCamera:"Движение камеры",
  };
  function options(s, toggle, pick, block, range) {
    const sliders = (...keys) => keys.map(key => range(key, names[key], s[key], ...ranges[key])).join("");
    return [
      block("Руль", "steer",
        pick("helmCurve", s.helmCurve) + sliders("helmGain", "helmLow", "helmHigh", "helmSmooth")),
      block("Стабилизация", "wave",
        sliders("helmAssist", "helmAir", "helmLand") + toggle("helmInvert", "Инверсия руля в воздухе") +
        `<button class="text-button" data-action="helmReset">${SeaRace.icon("undo", 18)}Сбросить настройки управления</button>`),
      block("Стик", "move",
        toggle("helmStick", "Стик вместо стрелок") + sliders("helmDead", "helmVibration", "helmCamera")),
      block("Наклон телефона", "screen",
        toggle("helmTilt", "Рулить наклоном телефона") + sliders("helmGyro") +
        `<p class="small">Держите телефон в удобном положении. Для калибровки не наклоняйте его в сторону.</p>
         <button class="text-button" data-action="helmNeutral">${SeaRace.icon("fit", 18)}Запомнить нейтраль</button>
         <p class="small" id="helmStatus" role="status"></p>`),
    ];
  }
  class Helm {
    static options=options;
    constructor(s=settings) {
      this.settings=s;
      this.element=document.querySelector("#touch .steering");
      this.sensor=e=>this.orientation(e);
      this.neutral=null;
      this.nextPulse=0;
      this.reset();
      this.configure(false);
    }
    reset(){
      this.id=null;
      this.axis=this.tilt=0;
      this.element?.style.removeProperty("--stick");
    }
    status(text){
      const el=document.getElementById("helmStatus");
      if(el)el.textContent=text;
    }
    async configure(request) {
      this.reset();
      this.element?.classList.toggle("analog",this.settings.helmStick);
      window.removeEventListener("deviceorientation",this.sensor);
      clearTimeout(this.timer);
      this.neutral=null;
      if(!this.settings.helmTilt){this.status("");return}
      const source=window.DeviceOrientationEvent;
      const fallback="Датчик недоступен. Используйте экранный руль или геймпад.";
      try{
        if(source?.requestPermission && (!request || await source.requestPermission()!=="granted")){
          this.status(request?fallback:"Нажмите «Запомнить нейтраль» для доступа к датчику.");
          return;
        }
        if(!this.settings.helmTilt)return;
        this.status("Ожидание датчика…");
        window.addEventListener("deviceorientation",this.sensor);
        this.timer=setTimeout(()=>this.status(fallback),2200);
      }catch{this.status(fallback)}
    }
    orientation(e){
      if(!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
      const angle=screen.orientation?.angle ?? window.orientation ?? 0;
      const tilt=angle===90?e.beta:angle===270||angle===-90?-e.beta:angle===180?-e.gamma:e.gamma;
      if(this.neutral===null || this.rotation!==angle){
        this.neutral=tilt;this.rotation=angle;this.tilt=0;
        clearTimeout(this.timer);this.status("Нейтраль сохранена");
      }
      const c=this.config||defaults, d=(tilt-this.neutral+540)%360-180;
      const delta=clamp((e.timeStamp-(this.last??e.timeStamp))/1000,0,.1);
      const target=clamp(Math.sign(d)*Math.max(0,Math.abs(d)-c.gyroscope_deadzone)*
        this.settings.helmGyro*c.gyroscope_sensitivity/(100*c.controller_tilt_range),-1,1);
      this.tilt+=(target-this.tilt)*-Math.expm1(-delta/c.gyroscope_smoothing);
      this.last=e.timeStamp;
    }
    start(e,group) {
      if(!this.settings.helmStick || group!==this.element)return false;
      const r=group.getBoundingClientRect();
      this.id=e.pointerId;this.center=r.left+r.width/2;this.travel=r.width*.37;
      return this.move(e);
    }
    move(e) {
      if(this.id!==e.pointerId)return false;
      this.axis=clamp((e.clientX-this.center)/this.travel,-1,1);
      this.element.style.setProperty("--stick",this.axis*37+"%");
      return true;
    }
    end(e) {
      if(this.id!==e.pointerId)return;
      this.axis=0;this.id=null;this.element.style.removeProperty("--stick");
    }
    read(pad,digital){
      this.pad=pad;
      const x=this.id===null?pad?.axes?.[0]||0:this.axis;
      const dead=this.settings.helmDead/100;
      const analog=Number.isFinite(x)?Math.sign(x)*clamp((Math.abs(x)-dead)/(1-dead)):0;
      return digital||analog||(this.settings.helmTilt?this.tilt:0);
    }
    feedback(s){
      this.config=s.player.cornerConfig;
      const t=performance.now(),b=s.player,gain=this.settings.helmVibration/100;
      if(!gain||t<this.nextPulse||s.finished||s.paused)return;
      let impact=b.inertia.Collision?clamp(b.body.collisionImpulse*b.body.inverse/6):b.impact;
      for(const event of s.events||[]) if(event.type==="waveHit")impact=Math.max(impact,event.impact);
      const a=b.corner;
      const slipping=a.sliding&&!this.slipping;
      const dry=a.gripState==="Airborne"||a.gripState==="PartialWaterContact";
      const leave=dry&&!this.dry;
      const capsize=a.capsized&&!this.inverted;
      this.slipping=a.sliding;
      this.dry=dry;
      this.inverted=a.capsized;
      const rail=b.jump?0:b.cornerSpray*(b.drift*(1-b.body.stability+.45)+.28*a.oversteer);
      const drive=clamp(Math.max(impact,rail,slipping?.28:0,leave?.36:0,capsize?1:0,a.capsizeRisk*.8));
      if(drive<.25)return;
      this.nextPulse=t+170;
      const power=clamp(gain*drive*this.config.cornering_haptic_response);
      if(!power)return;
      const motor=this.pad?.vibrationActuator;
      try{
        if(motor?.playEffect)motor.playEffect("dual-rumble",{duration:90,strongMagnitude:power,weakMagnitude:power*.6})?.catch(()=>{});
        else if(navigator.maxTouchPoints)navigator.vibrate?.(Math.round(32*power));
      }catch{/* Haptics are optional, including on an offline file URL. */}
    }
  }
  return Helm;
})();
