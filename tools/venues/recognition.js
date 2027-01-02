"use strict";

// Human recognition protocol. Generate all five clips before showing the
// first question, so a long shader compile cannot give away the answer.
// Neither the game profile nor the acceptance ledger is used by this page.
(() => {
  const R=SeaRace, el=id=>document.getElementById(id);
  const profiles=R.profile, venues=R.tracks.filter(t=>R.venues.get(t.id));
  const pilots=["delta","ice","mangrove","industrial","caldera"];
  const groups=new Map([["pilots",pilots]]);
  el("group").add(new Option("Пилотные трассы","pilots"));
  for(const name of R.venues.regions) {
    const members=venues.filter(t=>R.venues.get(t.id).region===name);
    if(members.length!==5)throw new Error(name+" · требуется пять трасс");
    groups.set(name,members.map(t=>t.id));
    el("group").add(new Option(name+" · "+members[0].name+" и другие",name));
  }
  for(const [key,value] of Object.entries(R.weather.presets))el("sky").add(new Option(value.name,key));
  el("sky").value="clear";
  const title=id=>venues.find(t=>t.id===id).name;
  const draw=el("screen").getContext("2d",{alpha:false});
  const wake=new R.WakeSystem(1024);
  const fps=15, count=fps*3, duration=3000;
  let token=0,display,clips,study,index,shown,outcome,task,raf,phase;
  let frames=[];
  function release(){
    cancelAnimationFrame(raf);
    for(const frame of frames)frame.close();
    frames=[];
    draw.clearRect(0,0,640,360);
  }
  function screen(id) {
    document.body.classList.remove("show");
    el("trial").classList.remove("choosing");
    for(const section of document.querySelectorAll("main section"))section.hidden=section.id!==id;
    el("restart").hidden=id==="setup";
    el("issue").textContent="";
  }
  function reset(){
    token++;task=null;release();clips?.clear();
    phase="setup";study=null;screen(phase);
    el("curtain").hidden=false;
    el("answers").replaceChildren();
    el("results").replaceChildren();
  }
  function fail(error){
    reset();
    el("issue").textContent="Показ прерван. "+error.message;
  }
  el("restart").onclick=reset;
  const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  // Independent of the physical seed and all scenery random streams. Draw
  // with replacement. Seeing four different subjects reveals no fifth answer.
  function pick(n) {
    const a=new Uint32Array(1);
    do crypto.getRandomValues(a);while(a[0]>=4294967296-4294967296%n);
    return a[0]%n;
  }
  function shuffle(list){
    const result=list.slice();
    for(let i=result.length-1;i>0;i--) {
      const j=pick(i+1);
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function profile() {
    const storage={getItem:()=>null,setItem(){},removeItem(){},length:0};
    const model=new profiles.Profile(storage);
    model.set("difficulty","sport");
    return [model,new R.replay.Library(storage)];
  }
  // Fixed camera cadence, equipment, physical seed and weather for everyone.
  // Render the actual countdown even for the racing view so its first pose
  // has precisely the same history a player has on the line.
  async function capture(id,n,current){
    const [model,library]=profile();
    const c=model.configure({index:venues.find(t=>t.id===id).index,reverse:study.reverse,mode:"trial",
      seed:study.seed,water:{wave_seed:study.seed},weather:study.sky,variableWeather:false,laps:1});
    wake.clear();
    const s=new R.Session(c,model,library,wake);
    if(s.track.id!==id||s.track.reverse!==study.reverse||s.track.difficulty!=="sport")
      throw new Error("Параметры старта изменились.");
    display.reset();
    const scratch=document.createElement("canvas");
    scratch.width=640;scratch.height=360;
    const context=scratch.getContext("2d",{alpha:false});
    const values={...c,view:0,reduceMotion:false,mode:"race",quality:"medium",motionBlur:0,resolution:1,
      aspect:16/9,track:s.track,water:s.race.water,buoys:s.race.buoys,ghost:null,shift:null,
      cameraSettings:{...R.cameraSettings.defaults},colors:[R.fleet.rgb(c.look.colors.body),...profiles.rivals.map(R.fleet.rgb)]};
    const result=[],dt=R.pacing.tick,step=Math.round(1/(fps*dt));
    const first=study.view==="ride"?count:0;
    for(let i=0;i<first+count;i++) {
      if(current!==token)return;
      if(i)for(let k=0;k<step;k++) {
        const command=s.prestart>0?{}:R.pilot(s.race,s.player);
        s.advance(dt,command);
      }
      const frame={...values,t:s.renderTime,weather:s.weather,countdown:s.prestart,racers:s.racers,
        helmetFit:s.hinges.at(s.renderTime)};
      const camera=display.render(frame,1/fps);
      if(current!==token)return;
      if(!camera||display.loss||display.name!==study.backend||![...camera.eye,...camera.aim].every(Number.isFinite))
        throw new Error("Изменились условия отрисовки. Подготовьте серию заново.");
      if(i<first) {
        if(i%5===0)await nextFrame();
        continue;
      }
      context.drawImage(display.canvas,0,0,640,360);
      const blob=await new Promise(resolve=>scratch.toBlob(resolve,"image/jpeg",.91));
      if(current!==token)return;
      if(!blob?.size)throw new Error("Кадр не сохранился.");
      result.push(blob);
      document.querySelector("progress").value=n*count+result.length;
    }
    if(result.length!==count||Math.abs(s.clock-(first+count-1)/fps)>dt)
      throw new Error("Длительность заезда изменилась.");
    clips.set(id,result);
    study.traces.push({id,signature:s.track.plan.verification.signature,frames:result.length,
      ticks:(first+count-1)*step,endS:s.player.progress,buffer:[display.canvas.width,display.canvas.height]});
  }
  el("settings").onsubmit=async e=>{
    e.preventDefault();
    const current=++token;
    screen("prepare");phase="prepare";
    document.querySelector("progress").value=0;
    try {
      display??=new R.Display(wake,()=>fail(new Error("Графический контекст потерян.")),
        ()=>{display.canvas.id="offscreen";});
      display.canvas.id="offscreen";
      const group=el("group").value,ids=groups.get(group);
      study={format:1,group,ids,reverse:el("direction").value==="reverse",view:el("view").value,
        sky:el("sky").value,seed:7301,grayscale:el("colour").value==="gray",backend:display.name,
        count:Number(el("count").value),fps,durationMs:duration,traces:[],attempts:[],answers:[]};
      el("screen").style.filter=study.grayscale?"grayscale(100%)":"none";
      clips=new Map();
      for(const [i,id] of ids.entries()) {
        el("stage").textContent="Трасса "+(i+1)+" из "+ids.length;
        await nextFrame();
        if(current!==token)return;
        await capture(id,i,current);
        if(current!==token)return;
      }
      index=0;phase="training";
      await prepare();
    }catch(error){if(current===token)fail(error);}
  };
  async function prepare(){
    const current=token;
    try {
      release();screen("trial");
      const sample=phase==="training",ids=study.ids;
      shown=sample?ids[index]:ids[pick(ids.length)];
      el("phase").textContent=sample?"Знакомство":"Задание";
      el("number").textContent=(index+1)+" / "+(sample?ids.length:study.count);
      el("answers").replaceChildren();
      el("next").hidden=true;
      el("prompt").textContent=sample?title(shown):"Определите трассу по старту";
      el("curtain").hidden=false;
      el("play").disabled=true;
      el("play").textContent="Подготовка";
      // Decode a single clip before the timer starts. Close it before
      // decoding the next. No collection of 225 decoded images is retained.
      for(const image of clips.get(shown)){
        const frame=await createImageBitmap(image);
        if(current!==token){frame.close();return;}
        frames.push(frame);
      }
      el("play").textContent=sample?"Посмотреть":"Показать 3 секунды";
      el("play").disabled=false;
      el("play").focus();
    }catch(error){if(current===token)fail(error);}
  }
  function interrupt(reason){
    if(!task)return;
    cancelAnimationFrame(raf);
    study.attempts.push({phase,index,actual:shown,valid:false,reason,displayed:task.painted??0});
    task=null;el("curtain").hidden=false;
    document.body.classList.remove("show");
    el("issue").textContent="Показ прервался. Этот просмотр не войдёт в результат.";
    if(phase==="training")el("play").disabled=false;
    else {
      // The subject has now seen part of this clip. Draw a new independent
      // one and log the excluded reading so no answer is silently dropped.
      el("play").disabled=false;
      el("play").textContent="Поменять заезд";
      phase="interrupted";
    }
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden)interrupt("hidden");});
  el("play").onclick=()=>{
    if(phase==="interrupted"){phase="question";prepare();return;}
    if(frames.length!==count||document.hidden||task)return;
    el("issue").textContent="";
    el("play").disabled=true;
    task={begin:null,displayed:0,maxGapMs:0};
    document.body.classList.add("show");
    el("screen").scrollIntoView({block:"center"});
    raf=requestAnimationFrame(show);
  };
  function show(){
    if(!task)return;
    if(document.hidden){interrupt("hidden");return;}
    const now=performance.now();
    if(task.begin==null){task.begin=now;task.last=now;el("curtain").hidden=true;}
    const elapsed=now-task.begin;
    const k=Math.floor(elapsed*fps/1000);
    if(k>=task.displayed){
      task.maxGapMs=Math.max(task.maxGapMs,now-task.last);
      task.last=now;
      if(k<count){
        draw.drawImage(frames[k],0,0);
        task.displayed=k+1;
        task.painted=(task.painted??0)+1;
      }
    }
    if(elapsed<duration){raf=requestAnimationFrame(show);return;}
    const displayed=task.painted??0;
    if(elapsed>duration+90||displayed<count-2||task.maxGapMs>155){interrupt("slow");return;}
    const valid={phase,index,actual:shown,valid:true,displayed,durationMs:Math.round(elapsed),maxGapMs:Math.round(task.maxGapMs)};
    task=null;
    study.attempts.push(valid);
    document.body.classList.remove("show");
    if(phase==="training"){
      el("next").hidden=false;
      el("next").textContent=index===4?"Начать проверку":"Далее";
      el("next").focus();
      return;
    }
    release();
    outcome={index,actual:shown,options:shuffle(study.ids),attempt:study.attempts.length-1};
    phase="answer";
    el("trial").classList.add("choosing");
    el("prompt").textContent="Какую трассу вы узнали?";
    el("answers").replaceChildren(...outcome.options.map(id=>{
      const button=document.createElement("button");
      button.textContent=title(id);
      button.onclick=()=>answer(id);
      return button;
    }));
    el("prompt").focus();
    outcome.started=performance.now();
  }
  el("next").onclick=()=>{
    if(phase!=="training"||el("next").hidden)return;
    if(++index===5){index=0;phase="question";}
    prepare();
  };
  function answer(id){
    if(phase!=="answer")return;
    const {started,...record}=outcome;
    study.answers.push({...record,selected:id,correct:id===shown,responseMs:Math.round(performance.now()-started)});
    if(++index<study.count){phase="question";prepare();return;}
    phase="done";screen(phase);clips.clear();
    const total=study.answers.filter(r=>r.correct).length;
    const excluded=study.attempts.filter(r=>!r.valid).length;
    el("score").textContent=total+" из "+study.count+" правильных ответов";
    el("summary").textContent="Случайный выбор даёт в среднем 20 %. Прерванных показов — "+excluded+".";
    for(const key of study.ids){
      const answers=study.answers.filter(r=>r.actual===key);
      const line=document.createElement("div"),score=document.createElement("b");
      score.textContent=answers.length?answers.filter(r=>r.correct).length+" / "+answers.length:"—";
      line.append(title(key),score);el("results").append(line);
    }
  }
  el("export").onclick=()=>{
    const a=document.createElement("a");
    a.download="recognition-"+study.group+".json";
    a.href=URL.createObjectURL(new Blob([JSON.stringify(study,null,2)],{type:"application/json"}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
})();
