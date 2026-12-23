// Offline sea trial. The course is open water: gates are changes in GPS
// bearing, so the hull can miss a gate or slide past it. No path constraints.
import {straight, calm, measure} from "./speed.mjs";
import {pathToFileURL} from "node:url";
const S=globalThis.SeaRace;
const basin={profile:"flat",zones:[],obstacles:[],wake_wave_enabled:false,impact_wave_enabled:false};
const dt=S.pacing.tick, deg=180/Math.PI;
const gas={throttle:1}, toKmh=v=>v*3.6;
export const speeds=[20,40,60,80,100,120];
export const zones=[
  ["straight",0,0], ["15",15,.19], ["30",30,.28], ["45",45,.36],
  ["60",60,.43], ["90",90,.53], ["120",120,.58], ["180",180,.61],
  ["circle",360,.43], ["wide",90,.29], ["tight",90,.79],
  ["S",[50,-50],.54], ["slalom",[24,-24,24,-24],.64],
  ["drift",90,1], ["emergency",60,.69], ["waves",60,.45],
  ["current",60,.45], ["beforeRamp",15,.23], ["afterLanding",45,.48],
];
export function rig(vehicle,kmh,physics={},step=dt,water=basin) {
  const track={...straight};
  const race=S.createRace(track,{mode:"trial",vehicle,physics,water});
  const b=race.racers[0], speed=kmh/3.6;
  S.motion.reset(b,3,0);
  // A fixed-speed dynamometer selects a holding throttle before the
  // timing gate. Its external load is disconnected for the entire trial.
  let throttle=.55;
  const input={throttle};
  for(let n=0;n<Math.round(4/step);n++){
    b.vz=b.speed=speed;
    race.step(step,input,calm);
    throttle=S.math.clamp(throttle-.85*(b.speed-speed));
    input.throttle=throttle;
  }
  b.vz=b.speed=speed;
  return {race,b,track,throttle,step};
}
export function timed(vehicle,kmh,steer,seconds=1.5,physics={},step=dt) {
  const {race,b,throttle}=rig(vehicle,kmh,physics,step);
  const input={steer,throttle};
  let min=b.speed,peak=0;
  for(let n=0;n<Math.round(seconds/step);n++){
    race.step(step,input,calm);
    min=Math.min(min,b.speed);
    peak=Math.max(peak,Math.abs(b.inertia.slip_angle)*deg);
  }
  return {throttle,exit:toKmh(b.speed),loss:100*(1-toKmh(b.speed)/kmh),min:toKmh(min),peak,yaw:b.yaw*deg,heading:Math.atan2(b.vx,b.vz)*deg};
}
export function performanceRun() {
  const groups=[];
  for(const size of [1,6,36]){
    const races=Array.from({length:Math.ceil(size/6)},()=>S.createRace(straight,{mode:size===1?"trial":"single"}));
    const input={throttle:1,steer:0},samples=[],cpu=[];
    for(let n=0;n<8;n++){
      const threads=process.cpuUsage(),start=performance.now();
      for(let j=0;j<600;j++){
        input.steer=.41*Math.sin((j+600*n)*dt*2);
        for(const race of races)race.step(dt,input,calm);
      }
      if(n){
        samples.push((performance.now()-start)/600);
        const {user,system}=process.cpuUsage(threads);
        cpu.push((user+system)/600000);
      }
    }
    for(const race of races)for(const b of race.racers)if(!Number.isFinite(b.speed)||b.velocity.alarms)throw Error("invalid velocity");
    groups.push({size,ms:samples.slice().sort((a,b)=>a-b)[3],samples,cpuMs:cpu.slice().sort((a,b)=>a-b)[3],cpu});
  }
  return groups;
}
export function compare(){
  const perf=performanceRun();
  const fleet=S.fleet.vehicles.map(({name},id)=>{
    const kmh=id===24?60:80;
    const runs=[0,.08,.28,.48,.68,.85,1].map(helm=>timed(id,kmh,helm));
    return {id,name,kmh,runs};
  });
  return {perf,fleet};
}
export function response(id,kmh,steer=.68) {
  const {race,b,throttle}=rig(id,kmh);
  const input={steer,throttle};
  let onset=null,reaction=null,min=1,peak=0,roll=0,angle=0,distance=0,prev=0;
  for(let n=0;n<180;n++){
    race.step(dt,input,calm);
    if(!onset&&Math.abs(b.yawRate)>.01)onset=(n+1)*dt;
    if(!reaction&&Math.abs(b.yawRate)>.1)reaction=(n+1)*dt;
    const heading=Math.atan2(b.vx,b.vz);
    distance+=b.speed*dt;
    angle+=S.math.deltaAngle(prev,heading);
    prev=heading;
    min=Math.min(min,b.body.stability);
    peak=Math.max(peak,Math.abs(b.yawRate));
    roll=Math.max(roll,Math.abs(b.bank));
  }
  return {id,kmh,onset,reaction,radius:distance/Math.abs(angle),minimumStability:min,peak,roll:roll*deg,exit:toKmh(b.speed),nozzle:b.nozzle*deg};
}
zones.push(["accelerate",0,0],["harbour",30,.9],["narrow",[15,-15],.74],
  ["fast",45,.34],["counter",[35,-35],1],["swell",45,.53],["lowRamp",30,.53],["highRamp",30,.53]);
speeds.unshift(5,10);
function water(zone,t) {
  if(zone==="waves")return {...calm,wave:.55};
  if(zone==="swell")return {...calm,wave:1.9,windX:4};
  if(zone==="current")return {...calm,currentX:1.8*Math.sin(t*1.6),currentZ:.9*Math.cos(t)};
  return calm;
}
function placeRamp(x,scale) {
  const b=x.b, heading=Math.atan2(b.vx,b.vz), fx=Math.sin(heading),fz=Math.cos(heading);
  const ahead=6+Math.max(0,12-b.speed)*2.5;
  x.track.ramps=[{x:b.x+fx*ahead,z:b.z+fz*ahead,fx,fz,rx:-fz,rz:fx,index:0,heightScale:scale}];
}
export function trial(id,kmh,[zone,course,command]) {
  const profile=zone==="waves"?"light":zone==="swell"?"heavy":"flat";
  const x=rig(id,kmh), ctrl=rig(id,kmh);
  if(profile!=="flat"){
    x.race.water.setProfile(profile,.35);
    ctrl.race.water.setProfile(profile,.35);
  }
  const {race,b,throttle}=x;
  const gates=Array.isArray(course)?course:[course];
  const ramp=["lowRamp","highRamp","afterLanding"].includes(zone), before=zone==="beforeRamp";
  if(ramp){placeRamp(x,zone==="lowRamp"?.6:zone==="highRamp"?1.45:1);placeRamp(ctrl,x.track.ramps[0].heightScale)}
  const initial=.5*b.body.total_mass_kg*b.speed**2;
  let heading=0,prev=0,travel=0,arc=0,g=0,target=gates[0],roll=0,rate=0,acc=0,slip=0,error=0,peakOffset=0;
  let min=kmh, reaction=null, stable=1, active=0, time=0, launch=false,land=false,done=false,gateTime=null;
  const input={steer:0,throttle,brake:0}, control={...input};
  for(let n=0;n<210/dt;n++){
    const sea=water(zone,time), braking=zone==="emergency"&&time<.25;
    const runup=(ramp&&!land)||gateTime!==null;
    const helm=runup||braking?0:command*Math.sign(gates[g]||0);
    input.steer=helm;
    input.brake=control.brake=braking?1:0;
    input.throttle=control.throttle=braking?0:runup||zone==="accelerate"?1:throttle;
    const old=b.jump;
    race.step(dt,input,sea);ctrl.race.step(dt,control,sea);
    if(b.jump&&b.takeoff)launch=true;
    if(old&&!b.jump&&launch)land=true;
    time+=dt;
    const next=Math.atan2(b.vx,b.vz), delta=S.math.deltaAngle(next,prev);
    prev=next;
    heading+=delta*deg;
    if(helm) {
      active+=dt;
      travel+=b.speed*dt;
      arc+=Math.sign(helm)*delta;
      if(reaction===null&&Math.abs(b.yawRate)>.01)reaction=active;
    }
    const a=b.corner;
    rate=Math.max(rate,Math.abs(b.yawRate));roll=Math.max(roll,Math.abs(b.bank)*deg);
    acc=Math.max(acc,Math.abs(a.across));slip=Math.max(slip,Math.abs(b.inertia.slip_angle)*deg);
    min=Math.min(min,toKmh(b.speed));stable=Math.min(stable,b.body.stability);
    peakOffset=Math.max(peakOffset,Math.abs(b.x));
    if(!Number.isFinite(b.speed+heading+ctrl.b.speed+a.across)||b.velocity.alarms)throw Error([id,kmh,zone,n]);
    if(!course&&time>=2 || before&&launch){done=true;break}
    if(!helm||Math.sign(helm)*(heading-target)<0)continue;
    error=Math.max(error,Math.abs(heading-target));
    if(++g===gates.length){
      if(!before){done=true;break}
      gateTime=time;
      placeRamp(x,.85);placeRamp(ctrl,.85);
    }else target+=gates[g];
  }
  const exit=toKmh(b.speed),straightExit=toKmh(ctrl.b.speed);
  const row={id,kmh,zone,completed:done,entry:kmh,exit,min,seconds:time,loss:kmh-exit,lossPct:100*(1-exit/kmh),
    straightExit,delta:straightExit-exit,throttle,energyLoss:initial-.5*b.body.total_mass_kg*b.speed**2,
    reaction,radius:arc>1e-6?travel/arc:null,peakRate:rate,peakLateral:acc,maxSlip:slip,maxRoll:roll,
    minimumStability:stable,gateError:done?error:Math.abs(target-heading),peakOffset,launch,land,heading,
    speedRecovery:null,stabilityRecovery:null};
  let good=0;
  for(let n=0;n<20/dt;n++){
    if(row.speedRecovery===null&&toKmh(b.speed)>=kmh*.99)row.speedRecovery=n*dt;
    good=!b.jump&&!b.onRamp&&b.body.stability>.9&&Math.abs(b.yawRate)<.1&&Math.abs(b.slip)<.5?good+1:0;
    if(good>=24&&row.stabilityRecovery===null)row.stabilityRecovery=(n-23)*dt;
    if(row.stabilityRecovery!==null&&row.speedRecovery!==null)break;
    race.step(dt,gas,calm);
  }
  return row;
}
export function fleet(id,detailed=false){
  const max=measure(id);
  const trials=[],responses=[];
  const series=speeds.filter(v=>v<=max.kmh);
  series.push(Math.floor(max.kmh*100)/100);
  for(const speed of new Set(series)){
    responses.push(response(id,speed));
    const set=detailed?zones:zones.filter(([z])=>z==="90");
    for(const zone of set)trials.push(trial(id,speed,zone));
  }
  return {id,max,series,responses,trials};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const arg=process.argv.slice(2).find(v=>v!=="--full");
  const id=arg===undefined?null:Number(arg);
  if(id!==null&&!S.fleet.validId(id))throw Error("Expected garage ID 0–39");
  for(const v of S.fleet.vehicles)if(id===null||v.id===id)
    console.log(JSON.stringify(fleet(v.id,process.argv.includes("--full")||v.id===0||v.id===23)));
}
