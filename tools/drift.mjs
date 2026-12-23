// Open-water extension of the garage turning bench. Each station starts an
// independent race. Gates measure course over ground, never constrain it.
// node tools/drift.mjs [vehicle] [arcade|balanced|simulation] [1..35|all]
import { pathToFileURL } from "node:url";
import { rig } from "./cornering.mjs";
import { calm, straight } from "./speed.mjs";

const S = globalThis.SeaRace;
const dt = S.pacing.tick, deg = 180 / Math.PI;
const gate = (name, angles, helm, speed = 65) => ({name, angles, helm, speed, seconds: 40});
const run = (name, helm, seconds = 2, speed = 80, extra = {}) => ({name, helm, seconds, speed, ...extra});
const wave = direction => [{type:"scripted", wavelength:16, amplitude:.42, direction, wave_start:7, attack:.35}];
export const zones = [
  run("straight", 0),
  gate("harbour", [60], .95, 10),
  ...[15,30,45,60,90,120,180,360].map(angle => gate(angle===360?"circle":"turn"+angle,[angle],.52)),
  gate("radii", [60,60], [.34,.68]),
  gate("slalom", [25,-25,25,-25], .64),
  gate("sBend", [70,-70], .56),
  run("controlled", .8, 2, 95),
  run("uncontrolled", 1, 2.4, 95),
  run("counter", 1, 2.2, 85),
  run("stern", 1, 2, 95),
  // A prescribed external roll impulse (N·m·s) is the independent variable.
  // In the capsize station the side load persists for 0.2 s, so the spin
  // limiter need not clip a large single-tick impact. No attitude override.
  run("extremeLean", 0, 2, 60, {impulse:1350}),
  run("instability", .45, 1.5, 60, {impulse:920}),
  run("capsize", 0, 1.5, 60, {impulse:2300,pulse:.2}),
  run("recovery", 0, 3, 60, {impulse:760}),
  ...[0,.5,1].map(throttle=>run("gas"+100*throttle,.62,1.6,80,{throttle})),
  run("beamSea", .52, 2, 65, {components:wave(Math.PI/2)}),
  run("headSea", .52, 2, 65, {components:wave(Math.PI)}),
  run("crossCurrent", .52, 2, 65, {current:2.5}),
  run("eddy", .52, 2, 65, {eddy:true}),
  run("crossWake", .65, 2, 65, {traffic:true}),
  run("beforeRamp", .48, 4, 70, {ramp:true}),
  run("oblique", 0, 4, 70, {ramp:true, angle:.22}),
  run("bankedEntry", 0, 4, 70, {ramp:true}),
  run("slipEntry", 0, 4, 70, {ramp:true}),
  run("contact", .28, 1.5, 44, {traffic:true}),
  run("stress", 1, 8, 65, {traffic:true}),
];

function prepare(z,vehicle,profile) {
  const physics = {stabilization:profile};
  const kmh = Math.min(z.speed, S.fleet.spec(vehicle).top*3.6);
  if (!z.traffic) {
    // At 4 s the holding jig has fully disengaged. Scripted waves start
    // then (field time includes the 3 s countdown). The eddy sits ahead.
    const areas = z.eddy?[{x:0,z:kmh/3.6*4+12,radius:18,blend:4,turbulence:.85,vortex:1.5}]:[];
    const x = rig(vehicle,kmh,physics,dt,{
      profile:"flat",components:z.components,zones:areas,obstacles:[],
      wake_wave_enabled:false,impact_wave_enabled:false
    });
    if (z.ramp) {
      const fx=Math.sin(z.angle||0), fz=Math.cos(z.angle||0);
      x.track.ramps=[{...straight.path(x.b.z+14),fx,fz,rx:-fz,rz:fx,index:0}];
    }
    return x;
  }

  const track = {...straight};
  const stress = z.name==="stress";
  const water = {profile:stress?"weather":"flat",zones:[],obstacles:[]};
  const race = S.createRace(track,{mode:"single",vehicle,physics,water,difficulty:"pro"});
  const [b,leader] = race.racers;
  // Rolling start. Use the same AI and swept hull contacts as race mode.
  for(const r of race.racers) {
    S.motion.reset(r,3,0);
    r.vz=r.speed=kmh/3.6;
  }
  if (!stress) {
    leader.x=leader.lane=0;
    if(z.name==="contact") {
      leader.z=leader.progress=b.z+4.5;
      leader.vz=leader.speed=2;
    }
  }
  return {race,b};
}

function input(z,r,t,b) {
  const n=r.gates.length;
  const helm=Array.isArray(z.helm)?z.helm[n]:z.helm;
  let steer=z.angles?helm*Math.sign(z.angles[n]):helm;
  let throttle=z.throttle??1, brake=0;
  if (z.name==="harbour") throttle=.16;
  if (z.name==="controlled") {
    // The test rider eases the nozzle when a slide develops. No velocity
    // feedback to the integrator, only a bounded analogue rudder command.
    const slip=Math.abs(b.corner.angle);
    steer=S.math.clamp(.79+.9*(.34-slip),.25,.95);
  }
  if(z.name==="counter"&&t>=.85) steer=-1;
  if(z.name==="stern"&&t>=.65&&t<1) {brake=.85;throttle=0;}
  if(z.name==="crossWake"&&t<.62) steer=0;
  if(z.ramp&&r.deck) steer=b.jump&&z.name==="bankedEntry"?1:0;
  // Release the helm before touchdown. Horizontal momentum and yaw rate
  // remain, while roll damping gives a shallower bank than in station 32.
  if(z.name==="slipEntry"&&b.jump&&b.airTime<.63) steer=-1;
  if(z.name==="stress") {
    steer=.85*Math.sin(2.4*t);
    if(t>5&&t<5.4) {brake=.65;throttle=0;}
  }
  return {steer,throttle,brake};
}

function weather(z,t) {
  if(z.name==="stress")return {
    wave:1.2+.65*Math.sin(t),windX:4,windZ:-6,
    currentX:1.8*Math.sin(1.7*t),currentZ:1.2*Math.cos(t),
  };
  return z.current?{...calm,currentX:z.current}:calm;
}

function read(r,b,race) {
  const a=b.corner,m=b.body,s=b.surface,k=b.inertia;
  r.distanceM+=dt*b.speed;
  r.peakRollDeg=Math.max(r.peakRollDeg,Math.abs(S.math.deltaAngle(0,b.bank))*deg);
  r.peakTiltDeg=Math.max(r.peakTiltDeg,Math.acos(S.math.clamp(m.R[4],-1,1))*deg);
  r.peakSlipDeg=Math.max(r.peakSlipDeg,Math.abs(a.angle)*deg);
  r.peakG=Math.max(r.peakG,Math.abs(a.across)/m.gravity);
  r.minStability=Math.min(r.minStability,m.stability);
  r.negativeYaw ||= b.yawRate<-.08;
  r.positiveYaw ||= b.yawRate>.08;
  if(a.drifting) {
    if(a.uncontrolled) r.uncontrolledS+=dt;
    else r.controlledS+=dt;
  }
  if(a.counter>.05)r.counterS+=dt;
  r.brakePeak=Math.max(r.brakePeak,b.brake.actual);
  r.endJetN=b.engine.thrust;
  r.fallen ||= !!b.fallen;
  r.capsized ||= a.capsized;
  r.risk=Math.max(r.risk,a.capsizeRisk);
  r.gripStates[a.gripState]??=r.seconds;
  r.handlingStates[a.handlingState]??=r.seconds;
  r.driftStates[a.driftState]??=r.seconds;
  r.maxSlopeX=Math.max(r.maxSlopeX,Math.abs(s.dx));
  r.maxSlopeZ=Math.max(r.maxSlopeZ,Math.abs(s.dz));
  r.maxCurrentX=Math.max(r.maxCurrentX,Math.abs(s.currentX));
  r.maxTurbulence=Math.max(r.maxTurbulence,s.turbulence);
  r.maxWake=Math.max(r.maxWake,Math.abs(s.wake));
  if(a.frontWeight>0&&a.rearWeight>0) {
    // Compare the wet footprints. A dry bow is not a stationary bow.
    r.rearExcessMs=Math.max(r.rearExcessMs,Math.abs(a.rearSlip)-Math.abs(a.frontSlip));
    r.frontForceN=Math.max(r.frontForceN,Math.abs(a.frontForce));
    r.rearForceN=Math.max(r.rearForceN,Math.abs(a.rearForce));
  }
  if(!r.deck&&b.onRamp) {
    r.deck=true;
    r.entryYawRate=Math.abs(b.yawRate);
    r.deckCrossMs=Math.abs(b.vx*b.onRamp.rx+b.vz*b.onRamp.rz);
  }
  if(b.takeoff?.launch)r.launch=true;
  for(const e of race.events) {
    if(e.type==="land"&&!r.landing)r.landing={
      rollDeg:e.contact.roll*deg,sideMs:e.contact.side,lossJ:e.contact.loss,
      impulseNs:e.contact.impulse
    };
  }
  if(k.collisionAge===0) {
    const j=k.collision_impulse;
    r.collisionNs=Math.max(r.collisionNs,Math.hypot(j.x,j.y,j.z));
  }
  for(const rider of race.racers) {
    if(!Number.isFinite(rider.speed+rider.bank+rider.slip+rider.body.stability))
      throw Error("Invalid motion at station "+r.zone);
    r.alarms=Math.max(r.alarms,rider.velocity.alarms);
  }
}

function observed(z,r) {
  if(r.alarms)return false;
  if(z.angles)return r.gates.length===z.angles.length&&r.gates.every(g=>g.radiusM>0)&&
    (z.name!=="radii"||r.gates[0].radiusM>r.gates[1].radiusM);
  if(z.ramp)return r.deck&&r.launch&&!!r.landing&&(
    z.name==="beforeRamp"?r.entryYawRate>.01:
    z.name==="oblique"?r.deckCrossMs>1:
    z.name==="bankedEntry"?Math.abs(r.landing.rollDeg)>5:Math.abs(r.landing.sideMs)>1);
  switch(z.name) {
    case "straight":return Math.abs(r.headingDeg)<.1;
    case "controlled":return r.controlledS>.12&&!r.uncontrolledS;
    case "uncontrolled":return r.uncontrolledS>.05;
    case "counter":return r.counterS>0&&r.positiveYaw&&r.negativeYaw;
    case "stern":return r.rearExcessMs>.1&&r.brakePeak>0;
    case "extremeLean":return r.peakRollDeg>40&&!r.fallen;
    case "instability":return r.minStability<.4;
    case "capsize":return !r.spinLimited&&r.capsized&&r.peakTiltDeg>90;
    case "recovery":return r.peakRollDeg>12&&r.recoveryS>0&&r.exitRollDeg<5&&!r.fallen;
    case "beamSea":return r.maxSlopeX>.05;
    case "headSea":return r.maxSlopeZ>.05;
    case "crossCurrent":return r.maxCurrentX>1;
    case "eddy":return r.maxTurbulence>.4;
    case "crossWake":return r.maxWake>0;
    case "contact":return r.collisionNs>0;
    case "stress":return r.racers===6&&r.maxTurbulence>.1&&r.distanceM>80&&r.seconds>=z.seconds;
    default:return z.throttle!==undefined&&r.headingDeg>1;
  }
}

export function runZone(zone,vehicle=0,profile="balanced") {
  const z=zones[zone-1];
  if(!Number.isInteger(zone)||!z||!S.fleet.validId(vehicle)||!Object.hasOwn(S.balanceControl.profiles,profile))
    throw new RangeError("Expected zone 1–35, vehicle 0–39 and arcade, balanced or simulation");
  const {race,b}=prepare(z,vehicle,profile);
  const r={zone,name:z.name,vehicle,profile:b.body.profile,racers:race.racers.length,seconds:0,
    entryKmh:b.speed*3.6,impulseNms:0,pulseS:0,spinLimited:false,distanceM:0,headingDeg:0,gates:[],
    peakRollDeg:0,peakTiltDeg:0,peakSlipDeg:0,peakG:0,minStability:1,
    negativeYaw:false,positiveYaw:false,controlledS:0,uncontrolledS:0,counterS:0,
    brakePeak:0,endJetN:0,fallen:false,capsized:false,maxSlopeX:0,maxSlopeZ:0,maxCurrentX:0,
    maxTurbulence:0,maxWake:0,rearExcessMs:0,deck:false,entryYawRate:0,deckCrossMs:0,launch:false,
    landing:null,collisionNs:0,alarms:0,recoveryS:null,risk:0,gripStates:{},
    handlingStates:{},driftStates:{},frontForceN:0,rearForceN:0};
  let bearing=Math.atan2(b.vx,b.vz), arc=0, distance=0, stable=0;
  const pulseSteps=Math.round((z.pulse||dt)/dt);
  for(let n=0;n<Math.round(z.seconds/dt);n++) {
    const t=n*dt;
    if(z.impulse&&n<pulseSteps) {
      S.balance.impulse(b,0,0,z.impulse/pulseSteps);
      r.impulseNms=z.impulse*(n+1)/pulseSteps;
      r.pulseS=(n+1)*dt;
      r.spinLimited ||= !!b.body.spinLimited;
    }
    race.step(dt,input(z,r,t,b),weather(z,t));
    r.seconds=(n+1)*dt;
    const next=Math.atan2(b.vx,b.vz);
    const change=S.math.deltaAngle(next,bearing);
    bearing=next;
    r.headingDeg+=deg*change;
    read(r,b,race);
    if(z.angles) {
      const target=z.angles[r.gates.length];
      arc+=change;
      if(Math.sign(target)*(arc*deg-target)>=0) {
        r.gates.push({target,angleDeg:arc*deg,radiusM:(r.distanceM-distance)/Math.abs(arc)});
        if(r.gates.length===z.angles.length)break;
        distance=r.distanceM;
        arc=0;
      }
    }
    if(z.name==="recovery") {
      stable=b.body.stability>.9&&Math.abs(b.bank)*deg<5&&Math.abs(b.bankRate)<.1&&
        Math.abs(b.yawRate)<.1&&Math.abs(b.slip)<.5&&!b.jump&&!b.fallen?stable+1:0;
      if(stable*dt>=.2&&r.recoveryS===null)r.recoveryS=r.seconds-(stable-1)*dt;
    }
    if(r.fallen&&z.name!=="capsize" || z.ramp&&r.landing)break;
  }
  r.radiusM=r.gates.length===1?r.gates[0].radiusM:null;
  r.exitRollDeg=Math.abs(S.math.deltaAngle(0,b.bank))*deg;
  r.exitKmh=b.speed*3.6;
  r.met=observed(z,r);
  return r;
}

export const course=(vehicle,profile)=>zones.map((_,i)=>runZone(i+1,vehicle,profile));

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url) {
  const [id="0",profile="balanced",zone="all"]=process.argv.slice(2);
  console.log(JSON.stringify(zone==="all"?course(Number(id),profile):runZone(Number(zone),Number(id),profile)));
}
