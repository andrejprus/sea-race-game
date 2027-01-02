"use strict";

// No App, browser profile, audio unlock, network or service worker. This
// is a consumer of the same compiler, race and renderers as the player.
(() => {
  const R=SeaRace, el=id=>document.getElementById(id);
  const mark=(text,error=false)=>{
    el("status").classList.toggle("error",error);
    el("status").textContent=text;
  };
  const error=e=>mark(String(e?.message??e),true);
  window.addEventListener("error",e=>error(e.error||e.message));
  const edits=R.venueEdits,profiles=new R.profile.Profile(null),wk=new R.WakeSystem(1024);
  const venueIds=R.tracks.filter(t=>R.venues.get(t.id));
  const format=(x,n=1)=>Number(x).toFixed(n);
  const round=x=>Number(format(x));
  const files=new Map(),history=new Map();
  let active,race,track,cfg,drag,rect,matrix,cam=new R.Camera(),running=false,job,token=0;
  let renders=0,scene=0,show="grid",clock=6;
  const display=new R.Display(wk,()=>{stop();mark("Графический контекст потерян",true);},
    ()=>{display.canvas.id="viewport";render();});
  display.canvas.id="viewport";
  const setOptions=(target,entries,selected)=>{
    const selector=el(target);
    selector.replaceChildren(...entries.map(([key,label])=>new Option(label,key)));
    if(selected!=null&&entries.some(([key])=>String(key)===String(selected)))selector.value=selected;
  };
  const val=k=>el(k).value;
  const clone=o=>structuredClone(o);
  const current=()=>files.get(active)??edits.load(active);
  const pick=()=>track.plan.anchors.find(a=>a.stableId===val("anchor"));
  const percent=()=>Number(val("progress"))/1e4;
  const driver=()=>race.racers[0];
  const text=(tag,value,group="")=>{
    const node=document.createElement(tag);node.textContent=value;node.className=group;return node;
  };
  function spinner(group,key,label,limits,step) {
    const field=document.createElement("input"),wrap=text("label",label);
    field.id=key;field.type="number";field.step=step;field.min=limits[0];field.max=limits[1];
    field.onchange=()=>{
      const next=clone(current());
      (group==="branch"?next:next.settings)[key]=field.valueAsNumber;
      commit(next);
    };
    wrap.append(field);el(group).append(wrap);
  }
  spinner("branch","offset","Вынос, м",[25,95],.5);
  spinner("branch","skew","Асимметрия",[-.86,.86],.01);
  spinner("branch","curl","Изгиб",[-.48,.48],.01);
  const captions={split:"Развилка, %",merge:"Слияние, %",gap:"Отступ H01, м",building:"Фасад, %",
    emblem:"Остров, ±%",r2:"M2, %",r3:"M3, %",cue:"Эпизод 2, %"};
  Object.entries(edits.ranges).forEach(([key,limits])=>spinner("locations",key,captions[key],limits,.1));
  setOptions("track",venueIds.map(t=>[t.id,String(t.index+1).padStart(2,"0")+" · "+t.name]),"delta");
  setOptions("weather",Object.entries(R.weather.presets).map(([id,w])=>[id,w.name]),"clear");
  setOptions("level",Object.entries(R.difficulty.names),"sport");
  function download(name,data) {
    const href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=href;a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(href),3000);
  }
  function stop() {
    cancelAnimationFrame(job);running=false;
    el("drive").textContent="Заезд";
  }
  function options() {
    const index=venueIds.find(t=>t.id===active).index,seed=el("seed").valueAsNumber;
    if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error("Seed ∉ [0, 4294967295]");
    return {...profiles.configure({index,mode:"trial"}),weather:val("weather"),seed,water:{wave_seed:seed},
      difficulty:val("level"),laps:1,sprint:val("variant")==="sprint",reverse:el("reverse").checked};
  }
  function fresh() {
    race=R.createRace(track,cfg);cam.reset();
    wk.reset?.();
  }
  function compile(next=current()) {
    stop();
    edits.apply(next);
    const c=options();
    const s=R.createTrack(c.index,c.reverse,c.difficulty,c);
    if(!(s.branch.length<s.branch.span&&s.branch.ratio>.75))throw Error("B · отклонение длины рукава");
    // Prevent any B-spline edits from aliasing a previously opened GPU cache.
    s.plan.verification.signature+="/studio/"+(++scene);
    track=s;cfg=c;fresh();
  }
  function showPoint() {
    const points=current().points;
    const i=el("point").selectedIndex;
    el("px").value=points[i][0];el("pz").value=points[i][1];
  }
  function fields() {
    const data=current();
    for(const k of Object.keys(edits.ranges))el(k).value=data.settings[k];
    for(const k of ["offset","skew","curl"])el(k).value=data[k];
    el("region").textContent=track.venue.region+" · "+active;
    setOptions("point",data.points.map((_,i)=>[i,"P"+String(i).padStart(2,"0")]),val("point"));
    el("undo").disabled=!history.get(active)?.length;
    el("reset").disabled=!files.has(active);
    showPoint();
    const t=track;
    const rows=[["Дистанция",t.finishDistance],["Рукав B",t.branch.length],["Разница M и B",t.branch.span-t.branch.length]];
    el("metrics").replaceChildren(...rows.map(([k,x])=>{
      const a=text("div",k);a.append(text("b",format(x)+" м"));return a;
    }));
    const keys=t.plan.anchors.map(a=>[a.stableId,a.stableId.slice(active.length+1)+" · "+a.meshId]);
    setOptions("anchor",keys,keys.some(([k])=>k===val("anchor"))?val("anchor"):active+"/H01");
    const shots=t.plan.verification.cameraPoses.map(p=>p.label==="FX2"?{...p,label:"sector"}:p);
    for(const e of t.plan.events)shots.push({label:e.id,progress:e.trigger,edgeId:e.edgeId});
    el("shots").replaceChildren(...shots.map(p=>{
      const names={grid:"Старт",bend:"Вираж",choice:"Знак",sector:"Сектор C",merge:"Слияние",exit:"Выход",finish:"Финиш"};
      const button=text("button",names[p.label]||p.label);
      button.id="shot-"+p.label;button.title=format(p.progress)+" м";
      button.onclick=()=>{
        stop();show=p.label;
        el("edge").value=p.edgeId==="B"?"B":"M";
        el("camera").value=p.label==="grid"?"opening":"chase";
        el("progress").value=Math.round(1e4*p.progress/t.finishDistance);
        const event=t.plan.events.find(e=>e.id===p.label);
        if(event)el("anchor").value=event.anchorId;
        still();
      };
      return button;
    }));
    details();
  }
  function details() {
    const a=pick(),p=a.pose;
    const pairs=[["Ребро",a.edgeId],["Станция",format(a.s)+" м"],["Позиция",format(a.p,2)+" %"],
      ["Азимут",format(p.yaw*180/Math.PI)+"°"],["X · Y · Z",[p.x,p.y,p.z].map(x=>format(x)).join("   ")+" м",true],
      ["Объём",a.bounds.max.map((x,i)=>format(x-a.bounds.min[i])).join(" × ")+" м",true],
      ["Перенос",a.reason?JSON.stringify(a.reason):"Нет",true]];
    el("readout").replaceChildren(...pairs.flatMap(([label,value,long])=>[text("dt",label),text("dd",value,long?"long":"")]));
  }
  function svg(tag,attrs) {
    const n=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    return n;
  }
  function map() {
    const s=el("map"),t=track,b=t.branch,points=current().points;
    const raw=points.map(([x,z])=>({x:t.scale*x,z:t.scale*z}));
    const hero=pick();
    const all=[...raw,hero.pose];
    const xs=all.map(p=>p.x),zs=all.map(p=>p.z);
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    const k=Math.min(495/(x1-x0),346/(z1-z0)),cx=275-(x0+x1)*.5*k,cy=200+(z0+z1)*.5*k;
    matrix={cx,cy,k};s.replaceChildren();
    const xy=p=>[cx+p.x*k,cy-p.z*k];
    function path(nodes,stroke,width,attrs={}) {
      s.append(svg("polyline",{points:nodes.map(p=>xy(p).map(round).join(",")).join(" "),
        fill:"none",stroke,"stroke-width":width,"stroke-linejoin":"round",...attrs}));
    }
    const route=(id,q,n,width)=>{
      const mid=[],left=[],right=[];
      for(let j=0;j<=n;j++) {
        const d=q+j*(id==="B"?b.span:t.finishDistance)/n;
        mid.push(t.routePath(id,d));
        left.push(t.routePath(id,d,-t.widthAt(d,id)));right.push(t.routePath(id,d,t.widthAt(d,id)));
      }
      path([...left,...right.reverse(),left[0]],width,.8,{fill:width,"fill-opacity":.13,opacity:.88});
      path(mid,width,1.8);
    };
    path([...raw,raw[0]],"#618398",1.3,{"stroke-dasharray":"4 4"});
    route("M",0,320,"#4dd8b8");route("B",b.split,128,"#ffaf61");
    for(const a of t.plan.anchors) {
      const [x,y]=xy(a.pose),is=a===hero,gate=a.layer==="gate";
      if(!is&&!gate&&!a.collider)continue;
      s.append(svg("circle",{cx:x,cy:y,r:is?Math.max(3,k*a.footprint.radius):gate?4:2.5,
        stroke:is?"#fff":gate?"#feaf61":"#dba089",fill:is?"#ffffff1d":"#10202a","stroke-width":is?2:1.5}));
    }
    for(const [i,p] of raw.entries()){
      const [x,y]=xy(p),on=i===el("point").selectedIndex;
      const n=svg("circle",{cx:x,cy:y,r:on?5.8:4.7,stroke:on?"#fff":"#b3c9d4","stroke-width":1.5,
        fill:on?"#138b7b":"#1c3442",class:"node","data-i":i});
      n.append(textSVG("title","P"+i));s.append(n);
    }
    s.append(svg("path",{id:"pin",d:"M0 -10 6 6 0 3 -6 6z",stroke:"#173038","stroke-width":1.5,fill:"#fff"}));
    pointer();
  }
  function textSVG(tag,value){const n=svg(tag,{});n.textContent=value;return n;}
  function pointer(){
    const b=driver(),{cx,cy,k}=matrix,n=el("pin");
    if(n)n.setAttribute("transform","translate("+(cx+b.x*k)+" "+(cy-b.z*k)+") rotate("+b.yaw*180/Math.PI+")");
  }
  function setPose() {
    const b=driver(),t=track,q=percent()*t.finishDistance;
    const edge=val("edge")==="B"&&q>t.branch.split&&q<t.branch.merge?"B":"M";
    const p=t.routePath(edge,q);
    Object.assign(b,{progress:q,edgeId:edge,x:p.x,z:p.z,yaw:p.yaw,lane:0,vx:0,vz:0});
    R.routes.station(b,t);
    clock=val("camera")==="opening"?0:6;
    const w=R.weather.at(cfg.weather,clock);
    R.waveRace.update(race,t,clock,0,w);
    R.motion.reset(b,clock,race.sea.wave);
    const events=t.plan.events.map(e=>({id:e.id,lap:1,tick:110,state:"active"})).filter(row=>row.id===show);
    R.episodes.restore(race.water,t,{episodes:events,changes:[]},Math.max(0,clock-3),race.racers);
  }
  function viewpoint() {
    const t=track,b=driver(),key=val("camera");
    const base=t.stillLevel(b.progress),target=pick();
    if(key==="aerial")return {eye:[b.x-24,b.hullY+88,b.z+14],aim:[b.x,b.hullY,b.z],roll:0,fov:1.13};
    if(key==="target") {
      const a=target,p=a.pose,n=a.footprint.radius,h=a.heightRange[1]-p.y;
      const v=t.routePath(a.edgeId==="B"?"B":"M",a.progress-1.6*n-28);
      const depth=a.layer==="bed"?p.y+1.6:Math.max(base+4.5,p.y+h*.48);
      return {eye:[v.x,depth,v.z],aim:[p.x,p.y+h*.44,p.z],roll:0,fov:1.02};
    }
    if(key==="dive") {
      const p=t.routePath(b.edgeId,b.progress-8);
      return {eye:[p.x,base-1.42,p.z],aim:[b.x,base-2.25,b.z],roll:0,fov:1.28,underwater:true};
    }
    return null;
  }
  function render(dt=0) {
    if(!track||display.loss)return;
    const weather=R.weather.at(cfg.weather,clock),custom=viewpoint(),b=driver();
    const frame={...cfg,t:clock,mode:"race",view:0,reduceMotion:false,countdown:Math.max(0,3-clock),
      track,water:race.water,weather,buoys:race.buoys,racers:race.racers,quality:val("quality"),
      previewCamera:custom?{update:()=>custom}:cam,aspect:16/9,motionBlur:0,cameraSettings:{...R.cameraSettings.defaults},resolution:1,
      colors:[R.fleet.rgb(cfg.look.colors.body),...R.profile.rivals.map(R.fleet.rgb)]};
    const camera=display.render(frame,dt);
    if(!camera||![...camera.eye,...camera.aim].every(Number.isFinite))throw Error("Камера");
    el("distance").textContent=format(Math.max(0,b.progress))+" м";
    el("badge").textContent=[b.edgeKey,format(b.edgeS)+" м",format(b.speed*3.6,0)+" км/ч"].join(" · ");
    el("clock").textContent=running?format(race.time,2)+" с":"Кадр "+(++renders);
    el("engine").textContent=[display.name,display.canvas.width+" × "+display.canvas.height,track.plan.verification.signature].join(" · ");
    pointer();
  }
  function still(){
    stop();fresh();cam.reset();setPose();details();map();
    for(const n of el("shots").children)n.setAttribute("aria-pressed",n.id==="shot-"+show);
    render();
  }
  function drive(){
    if(running) {stop();return;}
    fresh();clock=3;show="run";
    el("camera").value="chase";el("drive").textContent="Стоп";
    let last=performance.now(),elapsed=0;
    const dt=R.pacing.tick;
    for(let i=0;i<Math.round(3/dt);i++){
      R.waveRace.update(race,track,i*dt,dt,R.weather.at(cfg.weather,i*dt));
      R.motion.reset(driver(),i*dt,race.sea.wave);
    }
    running=true;
    const tick=now=>{
      if(!running)return;
      try{
        const time=Math.max(0,Math.min(.1,(now-last)/1000));
        last=now;elapsed+=time;
        while(elapsed>=dt&&!race.finished) {
          const input=R.pilot(race,driver(),val("edge"));
          race.step(dt,input,R.weather.at(cfg.weather,race.time+3));
          elapsed-=dt;
        }
        clock=race.time+3;
        el("progress").value=1e4*driver().progress/track.finishDistance;
        render(time);
        if(race.finished||race.time>600){
          stop();mark((race.finished?"Финиш":"Лимит времени")+" · "+format(race.time,3)+" с · "+driver().lapPath,!race.finished);
        }else job=requestAnimationFrame(tick);
      }catch(e){stop();error(e);}
    };
    job=requestAnimationFrame(tick);
  }
  function refresh() {
    show="grid";el("progress").value=0;
    fields();still();
    const moved=track.plan.anchors.filter(a=>a.reason).length;
    mark("План собран · объектов "+track.plan.anchors.length+" · переносов "+moved+" · "+
      "просвет B "+format(track.branch.clearance)+" м");
  }
  function commit(next,action="edit") {
    const prev=current();
    try {
      compile(next);
      if(!history.has(active))history.set(active,[]);
      const undo=history.get(active);
      if(action==="undo")undo.pop();
      else if(action!=="open") {
        undo.push(prev);
        if(undo.length>35)undo.shift();
      }
      if(action==="reset")files.delete(active);
      else if(action!=="open")files.set(active,next);
      refresh();
    } catch(e) {
      edits.apply(prev);
      if(track&&track.id===active){
        showPoint();fields();map();
      }
      error(e);
    }
  }
  function choose(id,data) {
    const prev=active;
    active=id;
    const original=edits.load(id);
    const sprint=R.venues.get(id).sprint;
    el("variant").options[1].disabled=!sprint;
    if(!sprint)el("variant").value="circuit";
    el("track").value=id;
    try {
      compile(data??files.get(id)??original);
      if(data) {
        if(!history.has(id))history.set(id,[]);
        history.get(id).push(current());files.set(id,data);
      }
      refresh();
    }catch(e){
      if(prev){
        active=prev;edits.apply(current());el("track").value=prev;
      }
      error(e);
    }
  }
  function move(i,x,z){
    const data=clone(current()),last=data.points.length-1;
    data.points[i]=[x,z];
    if(i===0||i===1||i===last)for(const j of [0,1,last])data.points[j][0]=x;
    commit(data);
  }
  el("map").onpointerdown=e=>{
    if(e.button!==0||!e.target.hasAttribute("data-i"))return;
    stop();
    drag={node:e.target,i:+e.target.getAttribute("data-i"),pointer:e.pointerId};
    rect=el("map").getScreenCTM().inverse();
    el("map").setPointerCapture(e.pointerId);
    el("point").value=drag.i;showPoint();
  };
  el("map").onpointermove=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(rect);
    const {cx,cy,k}=matrix;
    drag.node.setAttribute("cx",p.x);drag.node.setAttribute("cy",p.y);
    drag.x=round((p.x-cx)/(k*track.scale));drag.z=round((cy-p.y)/(k*track.scale));
    el("px").value=drag.x;el("pz").value=drag.z;
  };
  el("map").onpointerup=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const d=drag;drag=null;
    if(d.x!=null)move(d.i,d.x,d.z);
    else map();
  };
  el("map").onpointercancel=()=>{drag=null;showPoint();map();};
  for(const key of ["px","pz"])el(key).onchange=()=>move(+val("point"),el("px").valueAsNumber,el("pz").valueAsNumber);
  el("point").onchange=()=>{showPoint();map();};
  el("track").onchange=()=>choose(val("track"));
  for(const key of ["level","variant","reverse","seed","weather"])el(key).onchange=()=>commit(current(),"open");
  el("quality").onchange=()=>render();
  el("drive").onclick=drive;
  el("undo").onclick=()=>commit(history.get(active).at(-1),"undo");
  el("reset").onclick=()=>commit(edits.load(active),"reset");
  el("camera").onchange=()=>{
    if(val("camera")==="opening"){show="grid";el("progress").value=0;}
    still();
  };
  el("edge").onchange=()=>{if(!running)still();};
  el("progress").oninput=()=>{
    stop();show="cursor";
    if(val("camera")==="opening"||val("camera")==="target")el("camera").value="chase";
    cancelAnimationFrame(token);token=requestAnimationFrame(still);
  };
  el("anchor").onchange=()=>{details();map();if(val("camera")==="target")el("inspect").click();};
  el("inspect").onclick=()=>{
    const a=pick();
    el("edge").value=a.edgeId==="B"?"B":"M";
    el("camera").value="target";
    show=a.layer==="event"||a.animation!=="none"?a.stableId.split("/")[1]:"free";
    el("progress").value=a.progress*1e4/track.finishDistance;
    still();
  };
  el("save").onclick=()=>download(active+"-edit.json",current());
  el("report").onclick=()=>{
    const p=track.plan;
    download(active+"-placements.json",{identity:p.identity,units:R.planSchema.units,
      anchors:p.anchors,rejections:p.runtime.rejections,verification:p.verification});
  };
  el("open").onclick=()=>el("file").click();
  el("file").onchange=async e=>{
    const f=e.target.files[0];e.target.value="";
    if(!f)return;
    try{
      if(f.size>64000)throw Error("Файл больше 64 КБ");
      const d=JSON.parse(await f.text());
      edits.load(d.trackId);
      choose(d.trackId,d);
    }catch(e){error(e);}
  };
  window.addEventListener("resize",()=>{if(!running)render();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
  choose(val("track"));
})();
