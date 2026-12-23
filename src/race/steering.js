"use strict";

// All controllers supply a signed input. The rack, nozzle servo and rigid
// body have separate states. None of these mappings writes to yaw or speed.
SeaRace.steering = (() => {
  const {clamp}=SeaRace.math, {curve}=SeaRace.propulsion;
  const settings=Object.freeze({
    helmGain:100,helmLow:100,helmHigh:100,helmSmooth:100,helmDead:12,helmGyro:100,
    helmAssist:100,helmAir:100,helmLand:100,helmVibration:50,helmCamera:100,
    helmInvert:false,helmTilt:false,helmStick:false,helmCurve:"model",cornerDebug:false,
  });
  const ranges=Object.freeze({
    helmGain:[35,150],helmLow:[40,150],helmHigh:[35,150],helmSmooth:[40,200],helmDead:[0,35],
    helmGyro:[30,200],helmAssist:[0,100],helmAir:[0,100],helmLand:[0,100],helmVibration:[0,100],helmCamera:[0,150],
  });
  const curves=["model","linear","exponential","s"];
  function valid(key,v) {
    if(Object.hasOwn(ranges,key)){
      const range=ranges[key];
      return Number.isInteger(v)&&v>=range[0]&&v<=range[1];
    }
    return key==="helmCurve"?curves.includes(v):typeof v==="boolean";
  }
  const defaults={
    steering_sensitivity:1, steering_input_deadzone:.012, steering_input_curve:"model",
    steering_input_smoothing:.016, steering_return_speed:12, maximum_steering_rate:6.5,
    steering_angle_speed_curve:[1,1,1,.99,.98,.97,.955,.94,.92,.89,.86],
    steering_sensitivity_speed_curve:[1,1,1,.97,.94,.90,.86,.81,.76,.71,.65],
    steering_response_speed_curve:[1.15,1.12,1.08,1.04,1,.96],
    steering_return_speed_curve:[.92,1,1.08,1.14,1.16],
    steering_planing_curve:[1,1.03,1.025,1], steering_reverse_curve:[1,.94,.82,.72],
    steering_slip_angle_curve:[1,.99,.95,.8,.55],
    reverse_angle:.73, reverse_response:.75, steering_acceleration:120, steering_deceleration:175,
    high_speed_steering_threshold:.78,high_speed_steering_assist:.08,
    countersteering_maximum_torque:11900, overspeed_response:.67,
    rider_lean_speed_curve:[.84,.96,1,1.05,1.12],rider_lean_limit_curve:[.6,.89,1,1,1],
    roll_stabilization_curve:[1.1,1,1,1.06,1.14],yaw_stabilization_curve:[1,1,1.02,1.08,1.16],
    pitch_stabilization_curve:[1.06,1,1,1.04,1.1],
    air_pitch_control_strength:1,air_roll_control_strength:1,air_yaw_control_strength:1,
    landing_steering_recovery_curve:[.18,.5,.74,.92,1],collision_steering_recovery_curve:[.36,.74,.92,1],
    gyroscope_sensitivity:1,gyroscope_deadzone:2,gyroscope_smoothing:.078,
    steering_debug_enabled:false, controller_tilt_range:32,
    collision_velocity:7, maximum_input_exponent:1.75, return_slip_gain:.18, return_spin_gain:.08,
    stability_gain:.22, collision_lateral_gain:.42, landing_time_floor:.5,
    reference_grip:5.2, reference_length:3.515, agility_floor:.83, agility_ceiling:1.16,
    nozzle_fraction:.97, nozzle_agility:.16, input_exponent:1.14,
  };
  const profiles=Object.freeze({
    arcade:{response:1.16,fine:1.16,recover:1.25,exponent:.96},
    balanced:{response:1,fine:1,recover:1,exponent:1},
    simulation:{response:.96,fine:.89,recover:.86,exponent:1.09},
  });
  function derive(b,c,o) {
    const h=b.hull, p=b.body.inertia_config;
    const agility=clamp(Math.sqrt(h.grip/c.reference_grip*c.reference_length/h.length),Math.min(1,c.agility_floor),Math.max(1,c.agility_ceiling));
    c.maximum_steering_angle=Math.min(p.nozzle_travel,Number.isFinite(o.maximum_steering_angle)&&o.maximum_steering_angle>0?
      o.maximum_steering_angle:p.nozzle_travel*clamp(c.nozzle_fraction+c.nozzle_agility*(agility-1)));
    c.maximum_steering_rate*=agility;
    c.steering_input_curve=curves.includes(o.steering_input_curve)?o.steering_input_curve:"model";
    c.steering_input_deadzone=clamp(c.steering_input_deadzone,0,.4);
    c.high_speed_steering_threshold=clamp(c.high_speed_steering_threshold,0,.99);
    c.countersteering_response*=agility;
    c.landing_steering_recovery_time/=agility;
    c.modelExponent=c.input_exponent/agility;
    c.steering_sensitivity_speed_curve=Object.freeze(c.steering_sensitivity_speed_curve.map(v=>v**(1/agility)));
    c.steering_thrust_curve=Object.freeze(c.steering_thrust_curve.map(v=>v**(1/agility)));
    c.yaw_stabilization_curve=Object.freeze(c.yaw_stabilization_curve.map(v=>v/agility));
    c.lateral_slip_drag_curve=Object.freeze(c.lateral_slip_drag_curve.map(v=>v*agility));
    b.handling=settings;
  }
  function controls(b,raw,dt) {
    const a=b.corner,c=b.cornerConfig,p=profiles[b.body.profile], s=b.handling;
    const ratio=b.flowSpeed*3.6/b.speedConfig.nominal_top_speed_kmh;
    const speed=a.normalized=clamp(ratio);
    const excess=1/(1+c.overspeed_response*Math.max(0,ratio-1));
    const reverse=clamp(b.flowSpeed/b.brakeConfig.reverse_maximum_speed);
    const fine=b.reverse?curve(c.steering_reverse_curve,reverse):curve(c.steering_sensitivity_speed_curve,speed)*excess;
    a.request=Number.isFinite(raw)?clamp(raw,-1,1):0;
    const input=clamp((Math.abs(a.request)-c.steering_input_deadzone)/(1-c.steering_input_deadzone));
    const mode=s.helmCurve==="model"?c.steering_input_curve:s.helmCurve;
    const shaped=mode==="linear"?input:mode==="s"?input*input*(3-2*input):
      input**(mode==="exponential"?c.maximum_input_exponent:c.modelExponent*p.exponent);
    // Precision near neutral, with full physical travel at the end stops.
    const gain=c.steering_sensitivity*s.helmGain*(s.helmLow+(s.helmHigh-s.helmLow)*speed)/10000;
    a.sensitivity=clamp(fine*p.fine*gain,.12,2);
    // Keep the stick reading intact. A hard hit briefly prevents the
    // pilot from moving the nozzle, even if the pump is already primed.
    const shock=b.inertia.lastLanding?.shock || 0;
    const delay=b.body.inertia_config.landing_shock_time*shock;
    const grip=!b.jump && b.inertia.landingAge<delay ? 1-shock : 1;
    const goal=grip*Math.sign(a.request)*clamp(shaped*(a.sensitivity+(1-a.sensitivity)*shaped));
    a.filtered+=(goal-a.filtered)*-Math.expm1(-dt/c.steering_input_smoothing);
    const reversing=b.steer*a.filtered<0;
    const returning=Math.abs(a.filtered)<Math.abs(b.steer);
    const release=c.steering_return_speed*curve(c.steering_return_speed_curve,speed)*
      (1+c.return_slip_gain*b.drift+c.return_spin_gain*Math.abs(b.yawRate));
    const response=reversing?c.countersteering_response:returning?release:curve(c.steering_response_speed_curve,speed)/c.steering_response_time;
    b.steer+=(a.filtered-b.steer)*-Math.expm1(-dt*response*p.response*(b.reverse?c.reverse_response:1)*100/s.helmSmooth);
    a.helm=b.steer*c.steering_angle_limit;
    a.maxNozzle=Math.min(b.body.inertia_config.nozzle_travel,c.maximum_steering_angle*
      (b.reverse?c.reverse_angle:curve(c.steering_angle_speed_curve,speed)*Math.sqrt(excess)));
    const gap=b.steer*a.maxNozzle-b.nozzle;
    const cap=c.maximum_steering_rate;
    const desired=clamp(gap*-Math.expm1(-c.nozzle_response*dt)/dt,-cap,cap);
    const accel=(returning||desired*a.nozzleRate<0?c.steering_deceleration:c.steering_acceleration)*dt;
    const travel=(a.nozzleRate+clamp(desired-a.nozzleRate,-accel,accel))*dt;
    const delta=gap*travel>0&&Math.abs(travel)>Math.abs(gap)?gap:travel;
    const old=b.nozzle;
    b.nozzle=clamp(old+delta,-c.maximum_steering_angle,c.maximum_steering_angle);
    a.nozzleRate=(b.nozzle-old)/dt;
  }
  function recovery(b) {
    const k=b.inertia, a=b.corner,c=b.cornerConfig,m=b.body;
    const shock=k.lastLanding?.shock || 0;
    const delay=m.inertia_config.landing_shock_time*shock;
    const damage=1-m.stability+b.engine.landing+shock;
    const time=c.landing_steering_recovery_time*(c.landing_time_floor+damage)/profiles[m.profile].recover;
    const elapsed=k.landingAge-delay;
    a.landing=elapsed<0 ? (1-shock)*c.landing_steering_recovery_curve[0]
      : curve(c.landing_steering_recovery_curve,elapsed/time);
    let collision=1;
    if(k.collisionAge<m.collision_duration){
      const j=k.collision_impulse;
      const side=Math.abs(j.x*a.cos-j.z*a.sin);
      const lost=clamp((Math.hypot(j.x,j.z)+c.collision_lateral_gain*side)*m.inverse/c.collision_velocity);
      collision-=lost*(1-curve(c.collision_steering_recovery_curve,k.collisionAge/m.collision_duration));
    }
    a.collision=collision;
    return a.landing*collision*curve(c.steering_planing_curve,b.planing)*
      curve(c.steering_slip_angle_curve,Math.abs(a.side)/Math.max(c.min_speed,b.flowSpeed));
  }
  return {settings,ranges,valid,defaults,derive,controls,recovery};
})();
