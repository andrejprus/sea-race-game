"use strict";

// Responses for the existing hull solver. x points to port, positive helm
// and lateral speed point to starboard. SI, angles in radians.
SeaRace.cornering = (() => {
  const {clamp} = SeaRace.math;
  const {curve} = SeaRace.propulsion;
  const {arcade, water} = SeaRace.mass;
  const limit = (v, max) => Math.min(max, Math.max(-max, v));
  const relax = (v, goal, rate, dt) => v + (goal - v) * -Math.expm1(-rate * dt);
  const smooth = v => clamp(v) ** 2 * (3 - 2 * clamp(v));
  // Speed tables use speedConfig.curve_speed. Radii describe the helm's
  // unloaded envelope, never a constraint applied to position or velocity.
  const defaults = {
    ...SeaRace.steering.defaults, ...SeaRace.stability.defaults,
    steering_angle_limit:.72, steering_response_time:1/12, nozzle_response:29,
    steering_speed_curve:[1,1,1,1,.97,.94], steering_thrust_curve:[.26,.62,.80,.93,1],
    minimum_turn_radius_curve:[0,4,11,21,34,52],
    lateral_slip_drag_curve:[1.6,1.24,.89,.73,.68], cornering_drag_curve:[0,.38,1.3,2.4,3.8],
    slip_angle_threshold:.055, drift_activation_threshold:.25, drift_recovery_threshold:.115,
    drift_recovery_strength:3.2, countersteering_response:16, counter_recovery:8.6,
    cornering_roll_limit:1.04, cornering_roll_response:1, rider_cornering_lean_strength:1,
    cornering_stabilization_strength:1, cornering_stabilization_max_torque:500,
    high_speed_stability_curve:[1,1,1.04,1.15,1.32,1.43],
    cornering_water_contact_curve:[0,.25,.5,.75,1], landing_steering_recovery_time:.38,
    cornering_camera_response:1, cornering_spray_intensity_curve:[0,.22,.55,.83,1],
    cornering_audio_intensity_curve:[0,.32,.6,.87,1], cornering_debug_enabled:false,
    lateral_area_fraction:.84, rail_efficiency:.95, bank_mismatch:1.35,
    pressure_gain:.34, pressure_rest:.46, pressure_relief:.39, side_unload:.38,
    coast_unload:.23, rough_unload:.14, chine_unload:.34, counter_load:1.04,
    drift_entry_rate:8, load_rise:14, load_fall:4.6, slide_speed:7,
    wave_steer:.22, nozzle_arm:.47, flow_reference:.58, jet_share:.22,
    roll_target:.34, turn_release_time:.23, signal_rate:9,
    min_speed:1, min_rate:.001, counter_angle:.36, counter_speed:3,
    control_limit:.68, drift_range:.3, drift_speed:6, drift_transition:10,
    idle_speed_scale:8, fast_start:12, fast_span:19,
    entry_gate:.07, yaw_load:.27, yaw_span:1.18, full_slide:.62,
    helm_gain:.11, brake_flow:.39, crossflow_fade:.79, nozzle_load:.31,
    spray_speed:12, spray_g:2.1, recovery_fraction:.99,
    planing_load_start:.65, planing_load_span:1.3, transient_rate:.48, transient_span:.9,
    transient_load:.78, side_release:.4, coast_release:.21, brake_release:.44,
    lean_idle:.24, lean_planing:.48, lean_rate:.17, lean_slip:.14, lean_cross_speed:9,
    drift_damping_bias:.62, crossflow_span:.32, draft_damping:.26,
    bank_grip:.08, draft_grip:.22, control_stability:.39,
    lock_grip_gain:1.53, lock_displacement_gain:.6, counter_settle_time:.34,
    counter_settle_damping:6.8, counter_capture_angle:.28,
  };
  for (const x of Object.values(defaults)) if (Array.isArray(x)) Object.freeze(x);
  Object.freeze(defaults);
  function setup(b, options={}) {
    const c={...defaults};
    for (const key in c) {
      const v=options[key], d=c[key];
      if (Array.isArray(d)) {
        const max=key==="minimum_turn_radius_curve"?400:6;
        if(Array.isArray(v)&&v.length>=2&&v.length<=128&&Array.from(v).every(x=>Number.isFinite(x)&&x>=0&&x<=max))
          c[key]=Object.freeze(v.slice());
      } else if (typeof d==="boolean") c[key]=v===true;
      else if(Number.isFinite(v)&&v>=0&&v<=5*d && (v>0 || /strength|torque|camera|response$|efficiency/.test(key))) c[key]=v;
    }
    c.cornering_roll_limit=clamp(c.cornering_roll_limit,.05,Math.PI/2);
    c.slip_recovery_threshold=Math.min(c.slip_angle_threshold,c.slip_recovery_threshold);
    c.capsize_recovery_threshold=clamp(c.capsize_recovery_threshold);
    c.drift_intense_angle=clamp(c.drift_intense_angle,c.drift_activation_threshold,Math.max(c.drift_activation_threshold,c.control_limit));
    c.nozzle_load=Math.min(.99,c.nozzle_load);
    for (const key of ["jet_share","drift_damping_bias","draft_damping","draft_grip","side_release","crossflow_fade","control_stability"])
      c[key]=clamp(c[key]);
    c.drift_recovery_threshold=Math.min(c.drift_recovery_threshold,c.drift_activation_threshold);
    c.recovery_fraction=clamp(c.recovery_fraction);
    SeaRace.steering.derive(b,c,options);
    // Geometry is immutable. Payload, depth and the pressure centre are live.
    b.cornerConfig=Object.freeze(c);
    b.corner={
      railLength:b.hull.length*c.lateral_area_fraction*b.speedConfig.bottom_factor*
        Math.cos(b.speedConfig.deadrise_deg*Math.PI/180),
      jetZ:-b.hull.length*c.nozzle_arm,
      log:!b.id&&(c.cornering_telemetry_enabled||c.cornering_debug_enabled||c.steering_debug_enabled)?new SeaRace.CornerLog():null,
    };
  }
  function reset(b) {
    Object.assign(b.corner,{
      sin:0,cos:1,targetBank:0,request:0,filtered:0,normalized:0,efficiency:0,landing:1,collision:1,nozzleRate:0,maxNozzle:0,sensitivity:1,mismatch:0,forward:0,side:0,angle:0,helm:0,radius:0,stableRadius:0,courseRate:0,
      across:0,along:0,required:0,entry:0,exit:0,minimum:0,loss:0,percent:0,
      energy:0,initialEnergy:0,lostEnergy:0,duration:0,recovery:0,quiet:0,
      active:false,recovering:false,drifting:false,uncontrolled:false,
      forwardDrag:0,sideDrag:0,sideArea:0,sidePower:0,lift:0,jetTorque:0,
      counter:0,capture:0,wet:0,bankLoad:0,assist:0,rollCommand:0,exitWash:0,
    });
    SeaRace.stability.reset(b.corner);
    b.cornerSpray=b.cornerAudio=0;
  }
  const turnRate=(v,c=defaults)=>arcade.idleHelm+arcade.slowHelm*clamp(v/c.idle_speed_scale)-
    arcade.fastReduction*clamp((v-c.fast_start)/c.fast_span);
  function load(b, target, wide, drive, dt) {
    const m=b.body, a=b.corner, c=b.cornerConfig, v=b.flowSpeed, side=Math.abs(a.side);
    const capacity=m.gravity*(c.pressure_rest+c.pressure_gain*b.hull.grip)*m.inertia_config.reference_mass*m.inverse;
    const demand=v*Math.abs(b.yawRate)/capacity;
    const plane=smooth((v/m.planingSpeed-c.planing_load_start)/c.planing_load_span);
    const snap=smooth((Math.abs(target-b.yawRate)-c.transient_rate)/c.transient_span)*wide;
    const level=plane*Math.max(snap*c.transient_load,smooth((demand-c.yaw_load)/c.yaw_span));
    b.turnLoad=relax(b.turnLoad,level,level>b.turnLoad?c.load_rise:c.load_fall,dt);
    const release=b.turnLoad*(1-c.side_release*(1-smooth(side/c.slide_speed)))+
      smooth(side/c.idle_speed_scale)*(c.coast_release*(1-drive)+(c.brake_release+b.brakeConfig.emergency_slip*b.brake.active)*b.brake.lever);
    const skid=clamp(release)*(1-a.counter);
    b.skid=relax(b.skid,skid,c.drift_recovery_strength+c.counter_recovery*a.counter+(skid>b.skid?c.drift_entry_rate:0),dt);
  }
  function turn(b,sea,plane,drive,dt) {
    const m=b.body, p=m.inertia_config, a=b.corner, c=b.cornerConfig;
    const helm=b.nozzle/p.nozzle_travel, bank=Math.abs(helm)*plane, v=b.flowSpeed;
    const side=Math.abs(a.side), speed=v/b.speedConfig.curve_speed;
    const lock=Math.abs(helm);
    const cross=side/Math.max(c.min_speed,v);
    const correcting=helm*a.side>0;
    a.counter=correcting?smooth(lock/c.counter_angle)*smooth(side/c.counter_speed):0;
    const lean=clamp(b.jetOutput+v/c.idle_speed_scale+(b.jump?1:0))*b.steer*
      (c.lean_idle+c.lean_planing*plane)-plane*(c.lean_rate*b.yawRate+c.lean_slip*limit(a.side/c.lean_cross_speed,1));
    b.lean=relax(b.lean,limit(lean*c.rider_cornering_lean_strength,curve(c.rider_lean_limit_curve,a.normalized)),
      p.rider_lean_response*curve(c.rider_lean_speed_curve,a.normalized),dt);
    SeaRace.mass.posture(b,dt);
    a.targetBank=a.efficiency=a.landing=m.steeringTorque=a.jetTorque=a.rollCommand=a.assist=a.wet=0;
    a.sideDrag=a.forwardDrag=a.sideArea=a.sidePower=a.lift=0;
    const wet=a.wet=b.jump||b.onRamp||!m.wetPoints?0:clamp(curve(c.cornering_water_contact_curve,m.depth/p.wetted_depth));
    const primed=wet?SeaRace.steering.recovery(b):0;
    SeaRace.stability.prepare(b,dt);
    if(!wet){a.capture=0;return;}
    const feed=clamp(b.jetOutput/c.flow_reference);
    const flow=curve(c.steering_thrust_curve,feed)+c.brake_flow*b.brake.lever;
    const gliding=clamp(v/c.idle_speed_scale);
    const authority=primed*a.control*(plane*flow+(1-plane)*clamp(gliding*flow+feed));
    a.efficiency=authority*wet;
    const wide=smooth((bank-c.nozzle_load)/(1-c.nozzle_load));
    const radius=curve(c.minimum_turn_radius_curve,speed);
    const rate=turnRate(v,c)*curve(c.steering_speed_curve,speed)*curve(b.speedConfig.high_speed_steering_curve,speed);
    const response=radius>0?Math.min(rate,v/radius):rate;
    // At large nozzle angles a grippy hull loads the bow before the
    // stern releases. Fade the extra steering couple as crossflow grows.
    const bite=smooth(b.hull.grip-c.reference_grip);
    const loadGain=(bite*bite*c.lock_grip_gain+c.lock_displacement_gain*(1-plane))*
      smooth((lock-.58)/.32)*(1-smooth(cross/c.full_slide))*(1-a.counter);
    const target=-helm*response*authority*(1+c.helm_gain*wide+loadGain*(1-a.capture)+b.brake.lever*
      (curve(b.brakeConfig.braking_steering_curve,v/b.hull.top)-1));
    load(b,target,wide,drive,dt);
    const loss=p.drift_damping_loss*b.skid;
    const coupling=(1-loss)*(1-c.drift_damping_bias*loss*(1-wide)*(1-a.counter));
    // The reattached stern carries pressure through zero slip. Retain
    // damping briefly to avoid snapping into a second drift at crossover.
    const caught=correcting?smooth(lock/c.counter_angle)*smooth(cross/c.counter_capture_angle):0;
    a.capture=Math.max(caught,a.capture*Math.exp(-dt/c.counter_settle_time));
    const settle=a.capture*(1-smooth(cross/c.counter_capture_angle));
    const damping=(p.yaw_damping*(1+c.counter_settle_damping*settle)+p.counter_damping*a.counter)*
      coupling*p.water_angular_damping*wet;
    const sideways=smooth((side/Math.max(c.min_speed,v)-c.full_slide)/c.crossflow_span);
    const spin=1-c.crossflow_fade*sideways*(1-a.counter);
    const leverage=(1+m.center.z/m.arm)*(b.fallen?0:1);
    // One steering budget. The actual jet moment occupies part of it.
    // Remaining torque models the pressure couple on immersed chines.
    const jet=m.jetForce;
    a.jetTorque=(a.jetZ-m.center.z)*jet.x+m.center.x*jet.z;
    const hull=(SeaRace.inertia.defaults.yaw_damping+p.counter_damping*a.counter)*
      target*(b.reverse?-1:1)*leverage*coupling*(1-c.jet_share*feed)*wet;
    const cap=p.maximum_steering_torque;
    const moment=limit((hull+a.jetTorque)*spin,cap-a.counter*Math.max(0,cap-c.countersteering_maximum_torque));
    const wave=plane*sea.wave*Math.sin(b.bank)*c.wave_steer;
    const resistance=damping*(1+b.velocity.fast*b.speedConfig.high_speed_yaw_damping)*
      (1+c.draft_damping*(m.draft/p.reference_draft-1));
    b.inertia.yawDamping=resistance;
    const inertia=m.inertia_tensor.yaw;
    const k=resistance?-Math.expm1(-resistance*dt/inertia)/resistance:dt/inertia;
    m.steeringTorque=(moment+p.yaw_damping*wave*wet-resistance*b.yawRate)*k*inertia/dt;
    SeaRace.balance.impulse(b,0,m.steeringTorque*dt,0);
    // Replaces the old stabilization yaw term in motion.afloat.
    const fast=clamp((a.normalized-c.high_speed_steering_threshold)/(1-c.high_speed_steering_threshold));
    const gain=c.cornering_stabilization_strength*(1+fast*c.high_speed_steering_assist)*curve(c.yaw_stabilization_curve,a.normalized)*curve(c.high_speed_stability_curve,speed)*
      (1+a.counter+b.impact+Math.abs(m.cross))*(1-b.drift*(1-a.counter));
    a.assist=-m.assisted_yaw_drag*b.yawRate*gain;
    const expected=limit((a.across-v*b.yawRate)/(2*m.gravity*c.spray_g),1)*c.roll_target;
    a.targetBank=expected; a.bankLoad=clamp(Math.abs(expected)/c.roll_target);

    a.mismatch=clamp(Math.abs(SeaRace.math.deltaAngle(expected,b.bank))/c.cornering_roll_limit);
  }

  // The rail has one pressure budget. Crossflow dissipates energy first.
  // The rest redirects the flow by a perpendicular (zero-work) impulse.
  // Solve the chord exactly so a large dt cannot add Euler energy.
  function redirect(a,forward,side,change) {
    const after=side-change;
    a.u=Math.sign(forward)*Math.sqrt(Math.max(0,forward*forward+change*(side+after)));
    a.w=after;
  }
  function rail(b,rough,assisted,coast,dt) {
    const m=b.body, p=m.inertia_config, c=b.cornerConfig, a=b.corner, h=b.hull;
    const side=a.side, abs=Math.abs(side);
    SeaRace.immersion.pressure(b);
    const contact=a.wet*p.water_drag_coefficient*p.lateral_drag_coefficient;
    const rho=m.localDensity||m.water_density;
    const pressure=contact*(1+b.brake.active*(b.brakeConfig.braking_lateral_drag-1))*
      (1+c.bank_grip*Math.sin(b.bank)*b.lean);
    const response=p.reference_mass*m.inverse*(rho/water.sea)*
      (1+c.draft_grip*(m.draft/p.reference_draft-1))*pressure;
    const bite=clamp(1-c.rough_unload*rough)*(assisted?arcade.assistGrip:1)*
      (1+arcade.counterGrip*a.counter)*clamp(1-c.side_unload*a.bankLoad)*
      (1-arcade.skidRelease*b.skid)*clamp(1-c.coast_unload*coast);
    const capacity=Math.min(c.hydrodynamic_force_limit*m.gravity,Math.sqrt(a.grip)*response*m.gravity*(c.pressure_rest+c.pressure_gain*h.grip+c.counter_load*a.counter)*
      clamp(1-c.pressure_relief*b.skid)*clamp(1-c.rough_unload*rough*a.bankLoad)*clamp(1-c.chine_unload*b.chine));
    a.available=capacity*m.total_mass_kg;
    a.sideArea=m.sideArea;
    const angle=abs/Math.max(c.min_speed,b.flowSpeed);
    const cd=pressure*curve(c.lateral_slip_drag_curve,angle)*(1+c.bank_mismatch*a.mismatch**2);
    const drag=-m.patchSide*cd;
    const budget=Math.min(abs,capacity*dt);
    const dv=limit(drag*dt*m.inverse,capacity*dt);
    a.sideScale=drag?cd*dv/(drag*dt*m.inverse):cd;
    const desired=side*-Math.expm1(-response*h.grip*bite*dt);
    // A rotating hull can transfer lateral speed through zero. Only
    // redirect the residual crossflow if it still faces the same rail.
    const lift=a.forward>0 && side*(side-dv)>0?Math.sign(side)*
      Math.max(0,Math.min(budget,Math.abs(desired))-Math.abs(dv))*clamp(c.rail_efficiency):0;
    a.sideDrag=-dv*m.total_mass_kg/dt;
    a.lift=-lift*m.total_mass_kg/dt;
    redirect(a,a.forward,side-dv,lift);
    SeaRace.stability.bank(b);
  }
  function instability(b) {
    if (b.jump || b.onRamp || !b.skid) return 0;
    const c=b.cornerConfig, a=b.corner;
    const crossflow=Math.abs(a.side)/Math.max(c.min_speed,b.flowSpeed);
    return c.stability_gain*b.skid*smooth(crossflow/c.control_limit)*(1+b.brake.active);
  }
  // Course curvature from consecutive world velocities. During a slide the
  // angular velocity of the hull is not the angular velocity of the course.
  function read(b,dt,sea,time) {
    const k=b.inertia, a=b.corner, c=b.cornerConfig, m=b.body, speed=b.speed;
    const prev=k.prevV, v=k.linear_velocity;
    const moving=!k.reset&&speed>c.min_speed;
    const wet=!b.jump&&!b.onRamp&&m.depth>0;
    const cross=prev.z*v.x-prev.x*v.z, dot=prev.x*v.x+prev.z*v.z;
    a.courseRate=moving&&dot>0?Math.atan2(cross,dot)/dt:0;
    a.radius=Math.abs(a.courseRate)>c.min_rate?speed/Math.abs(a.courseRate):0;
    a.stableRadius=moving&&Math.abs(b.yawRate)>c.min_rate&&Math.abs(b.yawRate-a.courseRate)<c.entry_gate?
      speed/Math.abs(b.yawRate):0;
    a.required=m.total_mass_kg*speed*Math.abs(a.courseRate);
    a.across=moving?(k.acceleration.z*v.x-k.acceleration.x*v.z)/speed:0;
    a.along=moving?(k.acceleration.x*v.x+k.acceleration.z*v.z)/speed:0;
    a.energy=.5*m.total_mass_kg*speed*speed;
    // Use the final world velocity after contact impulses and spin.
    const forward=k.forward-sea.currentX*Math.sin(b.yaw)-sea.currentZ*Math.cos(b.yaw);
    a.angle=b.flowSpeed>c.min_rate?Math.atan2(b.slip,forward):0;
    const angle=Math.abs(a.angle);
    const movingWet=wet&&forward>0&&b.flowSpeed>c.drift_speed&&Math.abs(b.slip)>c.lateral_velocity_threshold;
    a.drifting=movingWet&&angle>(a.drifting?c.drift_recovery_threshold:c.drift_activation_threshold);
    a.uncontrolled=a.drifting&&(angle>c.control_limit||m.stability<c.control_stability);
    const slide=movingWet?clamp((angle-c.slip_angle_threshold)/c.drift_range)*smooth((b.flowSpeed-c.drift_speed)/c.drift_transition):0;
    b.drift=relax(b.drift,slide,c.drift_transition,dt);
    SeaRace.stability.observe(b,dt,wet);
    const signal=wet?clamp((Math.abs(a.sideDrag+a.lift)*m.inverse+Math.abs(a.across))/(2*m.gravity*c.spray_g)*
      (1+a.counter+b.brake.active)+(Math.abs(a.side)/c.spray_speed)*(1-m.stability)
      +c.stern_spray_gain*clamp(a.oversteer+a.capsizeRisk+a.recoveryPulse)):0;
    b.cornerSpray=relax(b.cornerSpray,curve(c.cornering_spray_intensity_curve,signal),c.signal_rate,dt);
    b.cornerAudio=relax(b.cornerAudio,clamp(curve(c.cornering_audio_intensity_curve,signal)*c.cornering_audio_response),c.signal_rate,dt);
    a.exitWash=relax(a.exitWash,b.cornerAudio,c.drift_recovery_strength,dt);
    if(b.id)return;
    const turning=wet&&moving&&(Math.abs(b.steer)>c.entry_gate||k.Turning||a.drifting);
    if (turning&&!a.active) {
      a.entry=a.minimum=Math.hypot(prev.x,prev.z);
      a.initialEnergy=.5*m.total_mass_kg*a.entry*a.entry;
      a.duration=a.exit=a.recovery=a.quiet=0;
      a.active=true; a.recovering=false;
    }
    if (a.active) {
      a.duration+=dt;
      a.quiet=turning||!wet?0:a.quiet+dt;
      a.minimum=Math.min(a.minimum,speed);
      a.loss=a.entry-speed;
      a.percent=a.entry>c.min_rate?100*a.loss/a.entry:0;
      a.lostEnergy=a.initialEnergy-a.energy;
      if(a.quiet>=c.turn_release_time||b.finishTime!==null||b.fallen){
        a.exit=speed;
        a.active=false;
        a.recovering=speed<a.entry*c.recovery_fraction;
      }
    } else if(a.recovering){
      a.recovery+=dt;
      if(speed>=a.entry*c.recovery_fraction)a.recovering=false;
    }
    a.log?.sample(b,time,dt,sea);
  }
  return {read,instability,defaults,setup,reset,turnRate,turn,rail,redirect};
})();
