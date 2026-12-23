"use strict";

// Pressure distribution, roll couple and stability observations for the
// existing cornering solver. No integration of velocities or pose here.
SeaRace.stability = (() => {
  const {clamp} = SeaRace.math, {curve} = SeaRace.propulsion;
  const defaults = {
    lean_speed_curve:[.08,.54,.91,1,1.05], lean_acceleration_curve:[0,.27,.54,.8,1],
    lean_response_curve:[0,.39,.66,.85,1], lean_load_g:1.55,
    lean_pressure_arm:.48, lean_damping:245, lean_recovery_strength:1,
    maximum_lean_torque:3400, rider_balance_strength:.22, rider_weight_transfer_strength:1,
    slip_recovery_threshold:.033, lateral_velocity_threshold:.48,
    hydrodynamic_grip_curve:[.72,.88,.99,1,1], hydrodynamic_force_limit:3.6,
    grip_recovery_curve:[.11,.5,.79,.94,1], grip_recovery_time:.39,
    planing_lateral_force_curve:[1,1.06,1.04,1], aeration_effect_curve:[1,.94,.81,.65,.46],
    drift_lateral_force_curve:[1,1,.97,.94,.9], drift_control_curve:[1,.99,.96,.85,.67],
    front_lateral_force_curve:[1,1.02,1.05,1.09,1.12], rear_lateral_force_curve:[1,.97,.87,.7,.56],
    oversteer_response:8, understeer_response:6, oversteer_recovery_strength:5,
    stern_slip_speed:2.4, stern_release:.36, stern_spin_angle:1.27, stern_pressure_bias:.22,
    drift_intense_angle:.51, stern_spray_gain:.22,
    partial_contact:.56, reduced_grip:.76, grip_loss:.35, grip_blend_time:.18,
    capsize_warning_angle:.88, capsize_angular_velocity_threshold:1.25,
    capsize_stability_threshold:.27, capsize_recovery_threshold:.5,
    capsize_detection_duration:.09, capsize_load_arm:.65,
    minimum_steering_thrust:.04, off_throttle_steering_enabled:false,
    off_throttle_assist_strength:.7, off_throttle_assist_force_limit:185,
    off_throttle_assist_torque_limit:105, cornering_telemetry_enabled:false,
    cornering_audio_response:1, cornering_haptic_response:1,
  };
  // Accept the public setup vocabulary at the race boundary. Keep one
  // validated value in the module that owns the actual coefficient.
  const aliases=Object.freeze({
    maximum_lean_angle:"cornering_roll_limit",
    rider_lateral_mass_offset:"rider_lean_side_limit", rider_forward_mass_offset:"rider_lean_forward_limit",
    rider_recovery_speed:"rider_return_speed", lateral_slip_curve:"lateral_slip_drag_curve",
    slip_contact_curve:"cornering_water_contact_curve", water_contact_curve:"cornering_water_contact_curve",
    drift_activation_angle:"drift_activation_threshold", drift_recovery_angle:"drift_recovery_threshold",
    drift_minimum_speed:"drift_speed", drift_stabilization_strength:"drift_recovery_strength",
    drift_countersteering_response:"countersteering_response", minimum_turn_radius_reference_curve:"minimum_turn_radius_curve",
    rider_detachment_threshold:"risk_threshold", roll_recovery_stiffness:"assisted_roll_spring",
    roll_recovery_damping:"assisted_roll_drag", pitch_recovery_stiffness:"assisted_pitch_spring",
    pitch_recovery_damping:"assisted_pitch_drag", yaw_recovery_damping:"assisted_yaw_drag",
    maximum_recovery_torque:"stabilization_max_torque", landing_stability_recovery_curve:"landing_steering_recovery_curve",
  });
  function configure(options) {
    for(const key in aliases){
      if(Object.hasOwn(options,key)){
        const owner=aliases[key];
        if(!Object.hasOwn(options,owner))options[owner]=options[key];
        delete options[key];
      }
    }
    const limit=options.rider_lean_limit;
    if(Number.isFinite(limit)&&limit>=0&&limit<=1&&!options.rider_lean_limit_curve)
      options.rider_lean_limit_curve=SeaRace.steering.defaults.rider_lean_limit_curve.map(v=>Math.min(v,limit));
    delete options.rider_lean_limit;
  }

  function reset(a) {
    Object.assign(a,{
      gripState:"StableContact",handlingState:"Neutral",driftState:"Straight",
      frontForce:0,midForce:0,rearForce:0,frontTorque:0,rearTorque:0,midTorque:0,
      frontSlip:0,rearSlip:0,frontWeight:0,rearWeight:0,frontScale:1,rearScale:1,
      available:0,utilization:0,grip:1,contactTime:1,curvature:0,lateralG:0,
      supportPitch:0,supportRoll:0,restoring:0,overturning:0,recoveryEfficiency:1,capsizeRisk:0,capsized:false,
      tiltTime:0,oversteer:0,understeer:0,sliding:false,offThrottle:0,leanMoment:0,
      release:0,recoveryPulse:0,driftTime:0,contact:1,control:1
    });
  }

  // Request extra shaft power on the existing pump. The delivery stage
  // accounts for fuel, heat and torque once, including this supplement.
  function assist(b,kw,available,dt) {
    const a=b.corner,c=b.cornerConfig,m=b.body,e=b.engine;
    a.offThrottle=0;
    if(!c.off_throttle_steering_enabled || e.request || b.jump || b.onRamp || b.fallen ||
        b.braking || b.bucket || !e.massFlow || !e.efficiency || !e.fuelKg || e.overheated || a.forward<=0)return kw;
    const watts=Math.min(available*1000,e.fuelKg*m.fuel_energy_per_kg/dt)-kw*1000;
    if(watts<=0)return kw;
    const base=SeaRace.propulsion.pull(b.flowSpeed,e.massFlow,kw*1000*e.efficiency,e.maxPull);
    const arm=Math.abs((a.jetZ-m.center.z)*Math.sin(b.nozzle)+m.center.x*Math.cos(b.nozzle));
    const max=Math.min(c.off_throttle_assist_force_limit,arm?c.off_throttle_assist_torque_limit/arm:Infinity,
      m.pull*c.minimum_steering_thrust,Math.max(0,Math.min(e.maxPull,-a.forwardDrag)-base));
    const gain=clamp(c.off_throttle_assist_strength*Math.abs(b.steer)*b.immersion*m.stability*
      clamp(a.forward/c.idle_speed_scale));
    // For the same mass flow, dP = dF * (v + (F + dF/2) / flow).
    const inlet=b.flowSpeed+base/e.massFlow;
    a.offThrottle=SeaRace.propulsion.pull(inlet,e.massFlow,watts*e.efficiency,max*gain);
    return kw+a.offThrottle*(inlet+a.offThrottle/(2*e.massFlow))/(1000*e.efficiency);
  }

  // Hydrodynamic contact is lost immediately. Rewetting has memory. Wet
  // surface and aeration come from the same samples as vertical support.
  function prepare(b,dt) {
    const a=b.corner,c=b.cornerConfig,m=b.body,e=b.engine;
    a.frontForce=a.midForce=a.rearForce=a.frontTorque=a.midTorque=a.rearTorque=0;
    a.frontSlip=a.rearSlip=a.frontWeight=a.rearWeight=a.available=0;
    a.leanMoment=0;
    if(b.jump||b.onRamp||!m.wetPoints){
      a.contact=a.contactTime=a.grip=a.control=0;
      return;
    }
    let ratio=0;
    for(const q of m.points)ratio+=q.weight*clamp(q.depth/m.inertia_config.wetted_depth);
    const contact=clamp(a.wet*ratio);
    a.contact=contact;
    a.contactTime=Math.min(c.grip_recovery_time,a.contactTime+dt*contact);
    const recovery=curve(c.grip_recovery_curve,a.contactTime/c.grip_recovery_time);
    const air=Math.max(m.intakeWater?.aeration||0,e.cavitation,e.ventilation);
    const loss=curve(c.aeration_effect_curve,air);
    const edge=clamp(Math.abs(Math.sin(b.bank))*b.skid);
    const service=curve(c.planing_lateral_force_curve,b.planing)*curve(c.hydrodynamic_grip_curve,a.normalized);
    a.control=clamp(recovery*loss*curve(c.drift_control_curve,b.skid*(1-a.counter)));
    a.grip=clamp(service*a.control*curve(c.drift_lateral_force_curve,edge)*Math.sqrt(contact)*
      Math.min(a.landing,a.collision));
    const release=clamp(b.skid*(1-a.counter)+c.stern_pressure_bias*
      (b.brake.active+b.chine+air+Math.max(0,m.noseWet-m.sternWet)));
    a.release+=(release-a.release)*-Math.expm1(-dt*(release>a.release?c.oversteer_response:c.oversteer_recovery_strength));
    a.frontScale=curve(c.front_lateral_force_curve,a.release);
    a.rearScale=curve(c.rear_lateral_force_curve,a.release);
  }

  // A pair of opposite vertical pressures on the two rails. The available
  // moment is bounded by the dynamic load and relative flow. It vanishes
  // at rest. The mass shift already changes the hydrostatic lever arms.
  function bank(b) {
    const m=b.body,a=b.corner,c=b.cornerConfig;
    const load=clamp(Math.abs(a.across)/(m.gravity*c.lean_load_g));
    const pressure=Math.abs(a.sideDrag+a.lift)*c.lean_pressure_arm;
    const support=curve(c.lean_acceleration_curve,load);
    const demand=curve(c.lean_response_curve,Math.abs(b.lean))*Math.sign(b.lean);
    const margin=clamp(1-Math.max(0,Math.sign(demand)*Math.sin(b.bank))/Math.sin(c.cornering_roll_limit));
    const speed=curve(c.lean_speed_curve,a.normalized);
    const moment=b.fallen?0:demand*(m.rail_moment+pressure*support)*speed*margin*c.cornering_roll_response*
      clamp(1-m.slide_moment_loss*b.skid*Math.abs(Math.sin(b.bank)));
    a.leanMoment=clamp(moment,-c.maximum_lean_torque,c.maximum_lean_torque);
    a.rollCommand=m.rail_moment?a.leanMoment/m.rail_moment:0;
  }

  // Project torques onto the steepest direction of tilt of the local up
  // axis. No Euler subtraction, even while an airborne roll crosses pi.
  function evaluate(b,dt) {
    const m=b.body,a=b.corner,c=b.cornerConfig,R=m.R;
    const tilt=Math.acos(clamp(R[4],-1,1));
    const norm=Math.hypot(R[7],R[1]);
    const pitch=norm?-R[7]/norm:0,roll=norm?R[1]/norm:0;
    const rate=pitch*b.pitchRate+roll*b.bankRate;
    const torque=pitch*m.torque.x+roll*m.torque.z;
    const rest=b.jump||b.onRamp?0:pitch*a.supportPitch+roll*a.supportRoll;
    a.restoring=Math.max(0,-rest)+Math.max(0,rest-torque);
    a.overturning=Math.max(0,rest)+Math.max(0,torque-rest);
    const wet=!b.jump&&!b.onRamp&&m.wetPoints>0;
    const inertia=m.inertia_tensor;
    const outward=Math.max(0,rate);
    const energy=.5*outward*outward*(pitch*pitch*inertia.pitch+roll*roll*inertia.roll+2*pitch*roll*inertia.xz);
    const reserve=Math.max(0,m.capsize_angle_threshold-tilt);
    const support=m.buoyancy*m.rail*c.capsize_load_arm;
    const barrier=reserve*(Math.max(0,-torque)+support*clamp(R[4]));
    const warning=clamp((tilt-c.capsize_warning_angle)/Math.max(c.min_rate,m.capsize_angle_threshold-c.capsize_warning_angle));
    const spin=clamp(outward/c.capsize_angular_velocity_threshold);
    const load=clamp((energy+Math.max(0,torque)*reserve)/(barrier+support*c.capsize_stability_threshold+1));
    a.capsizeRisk=wet?clamp(warning+(1-warning)*spin*load):0;
    m.stability=clamp(1-tilt/m.capsize_angle_threshold-m.rate_penalty*Math.abs(b.bankRate)
      -m.slip_penalty*b.skid-SeaRace.cornering.instability(b));
    const inverted=tilt>m.capsize_angle_threshold;
    const losing=wet && inverted && rate>=-c.capsize_angular_velocity_threshold &&
      (torque>0 || energy>barrier || (R[4]<0 && m.buoyancy>0 && m.stability<c.capsize_stability_threshold));
    a.tiltTime=losing?a.tiltTime+dt:0;
    // A grazing rail is not a loaded deck. Require a substantial share
    // of the weight to be carried by water before bypassing the timer.
    const submerged=R[4]<-c.capsize_recovery_threshold && m.displaced_water_volume>0 &&
      m.buoyancy>=m.total_mass_kg*m.gravity*c.capsize_recovery_threshold;
    // Once the deck has gone under on landing the pilot has already
    // lost support, even if the remaining spin is righting the craft.
    const deckStrike=wet && inverted && submerged && b.inertia.landingAge<m.inertia_config.recovery_time;
    if(deckStrike || (losing && (a.tiltTime>=c.capsize_detection_duration || submerged)))a.capsized=true;
    if(!b.fallen && wet && tilt<c.capsize_warning_angle && m.stability>c.capsize_recovery_threshold)a.capsized=false;
    a.recoveryEfficiency=wet?clamp(a.grip*m.stability/(1+outward)):0;
    return a.capsized;
  }

  function observe(b,dt,wet) {
    const a=b.corner,c=b.cornerConfig,m=b.body,prev=a.handlingState;
    if(!wet)a.available=a.grip=0;
    a.curvature=a.radius?Math.sign(a.courseRate)/a.radius:0;
    a.lateralG=a.across/m.gravity;
    a.utilization=a.available>0?a.required/a.available:0;
    const angle=Math.abs(a.angle);
    const afloat=wet&&!b.reverse&&b.flowSpeed>c.min_speed;
    a.sliding=afloat&&angle>(a.sliding?c.slip_recovery_threshold:c.slip_angle_threshold)&&Math.abs(b.slip)>c.lateral_velocity_threshold;
    const diff=Math.abs(a.rearSlip)-Math.abs(a.frontSlip);
    const over=afloat?clamp(diff/c.stern_slip_speed)*(a.release+clamp(a.utilization))*clamp(angle/c.drift_activation_threshold):0;
    const under=afloat?clamp(-diff/c.stern_slip_speed+Math.max(0,a.utilization-1))*Math.abs(b.steer):0;
    a.oversteer+=(clamp(over)-a.oversteer)*-Math.expm1(-dt*(over>a.oversteer?c.oversteer_response:c.oversteer_recovery_strength));
    a.understeer+=(under-a.understeer)*-Math.expm1(-dt*c.understeer_response);
    const rear=a.oversteer>c.stern_release;
    const spin=afloat&&angle>c.stern_spin_angle&&Math.abs(b.yawRate)>c.yaw_load&&b.flowSpeed>c.drift_speed;
    a.handlingState=!afloat?"Neutral":spin?"Spinout":
      rear&&a.uncontrolled?"UncontrolledOversteer":rear&&a.drifting?"ControlledOversteer":rear?"Oversteer":
      a.understeer>c.stern_release?"Understeer":prev!=="Neutral"&&(a.sliding||a.release>c.entry_gate)?"Recovery":"Neutral";
    const releasing=a.driftState!=="Straight"&&(a.sliding||a.release>c.entry_gate);
    a.driftState=!afloat?"Straight":a.uncontrolled?"Uncontrolled":a.drifting?
      (angle>c.drift_intense_angle?"Intense":"Controlled"):
      releasing&&a.driftState!=="Slip"?"Recovery":a.sliding?"Slip":"Straight";
    a.driftTime=a.drifting?a.driftTime+dt:0;
    a.gripState=b.onRamp?"RampContact":!wet?"Airborne":a.contactTime<c.grip_recovery_time?"GripRecovery":
      a.contact<c.partial_contact?"PartialWaterContact":a.grip<c.grip_loss||a.uncontrolled?"GripLoss":
      a.sliding?"LateralSlip":a.grip<c.reduced_grip||a.utilization>1?"ReducedHydrodynamicGrip":"StableContact";
    a.recoveryPulse=Math.max(a.recoveryPulse*Math.exp(-dt/c.grip_blend_time),prev!=="Recovery"&&a.handlingState==="Recovery"?1:0);
  }
  return {defaults,aliases,configure,reset,assist,prepare,bank,evaluate,observe};
})();
