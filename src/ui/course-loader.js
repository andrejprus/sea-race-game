"use strict";

SeaRace.loading?.register();

// The selector stays usable while constructing a route. A different choice
// cancels the iterator rather than delivering its geometry to the new race.
SeaRace.CourseLoader=class CourseLoader {
  constructor() {
    this.element=document.createElement("div");
    this.element.className="course-loader";
    this.element.hidden=true;
    this.element.setAttribute("role","status");
    this.name=document.createElement("span");
    this.stage=document.createElement("small");
    this.stage.dir="auto";
    this.meter=document.createElement("progress");
    this.meter.max=100;
    this.retry=document.createElement("button");
    this.retry.type="button";
    this.retry.addEventListener("click",()=>{
      this.error=null;
      this.retry.hidden=true;
      this.target=null;
    });
    this.element.append(this.name,this.stage,this.meter,this.retry);
    document.body.appendChild(this.element);
  }
  // Keep the real progress and Retry action if the course is still loading.
  // A prepared course only needs a short indication until the camera draws.
  startGrid(track, slow) {
    this.starting=true;
    this.hold=slow;
    document.getElementById("hud").hidden=true;
    this.element.classList.add("on-grid");
    if(!this.element.hidden)return;
    this.name.textContent=SeaRace.i18n.t(track.name);
    this.stage.textContent=SeaRace.i18n.t("Подготовка трассы");
    this.meter.setAttribute("aria-label",this.name.textContent);
    this.meter.removeAttribute("value");
    this.meter.hidden=false;
    this.retry.hidden=true;
    this.element.hidden=false;
  }
  finishGrid() {
    if(!this.starting)return;
    this.starting=this.hold=false;
    document.getElementById("hud").hidden=false;
    this.element.classList.remove("on-grid");
    if(!document.body.classList.contains("course-busy"))this.element.hidden=true;
  }
  clear() {
    this.error=null;
    this.target=null;
    this.done=null;
    this.element.hidden=true;
    document.body.classList.remove("course-busy");
    SeaRace.courseCache.abort();
  }
  wait(track) {
    if(!track?.plan) {
      if(this.target)this.clear();
      return false;
    }
    const key=track.plan.verification.signature;
    if(this.done===key)return false;
    if(this.target!==key){
      this.target=key;
      this.error=null;
      this.done=null;
      this.retry.hidden=true;
      this.meter.hidden=false;
      this.name.innerHTML=SeaRace.atlas.inline(track);
      SeaRace.i18n.refresh(this.name);
      this.meter.setAttribute("aria-label",this.name.textContent);
    }
    if(this.error)return true;
    try {
      const t=SeaRace.courseCache.advance(track,11);
      if(t>=1){
        this.element.hidden=true;
        document.body.classList.remove("course-busy");
        this.done=key;
        return false;
      }
      const stage=t<.36?"Ориентиры и проходы":t<.68?"Берега и горизонт":t<.88?"Секторы трассы":"Границы и разметка";
      const label=SeaRace.i18n.t(stage);
      if(this.stage.textContent!==label)this.stage.textContent=label;
      this.meter.value=Math.max(1,Math.floor(t*100));
    } catch (error) {
      console.error("Course",key,error);
      this.error=error;
      this.meter.hidden=true;
      this.retry.hidden=false;
      SeaRace.courseCache.abort();
      this.stage.textContent=SeaRace.i18n.t("Загрузка прервана");
      this.retry.textContent=SeaRace.i18n.t("Загрузить снова");
    }
    this.element.hidden=false;
    document.body.classList.add("course-busy");
    return true;
  }
};
