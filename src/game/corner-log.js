"use strict";

// Thirty seconds of samples, only while the instrument is on. The UI and
// export share one schema. A zero radius means no resolved curvature.
SeaRace.CornerLog = (() => {
  const columns = ("time_s kmh water_kmh entry_kmh min_kmh exit_kmh loss_kmh loss_pct forward_ms lateral_ms vertical_ms "+
    "helm_deg nozzle_deg slip_deg radius_m yaw_rad_s lateral_ms2 longitudinal_ms2 drag_n side_drag_n jet_n jet_forward_n jet_starboard_n "+
    "energy_kj loss_kj roll_deg rider_deg com_x com_y com_z stability plane throttle brake recovery_s turn_s "+
    "normalized input processed sensitivity nozzle_limit_deg nozzle_rad_s efficiency yaw_nm pitch_deg yaw_deg assist_nm intake air_control landing "+
    "x z vx vz water_fx water_fz thrust_fx thrust_fz required_n lift_n side_w current_x current_z collision stable_radius_m "+
    "active recovering drift uncontrolled assist_pitch_nm assist_roll_nm jet_yaw_nm speed_3d_ms bank_target_deg ground_forward_ms ground_lateral_ms "+
    "curvature_inv_m lateral_g available_n utilization grip grip_state drift_state handling_state slip_level "+
    "front_n middle_n rear_n front_ms rear_ms front_yaw_nm rear_yaw_nm restoring_nm overturning_nm "+
    "capsize_risk capsized recovery_efficiency cob_x cob_y cob_z pitch_rad_s roll_rad_s "+
    "inertia_pitch inertia_yaw inertia_roll pitch_nm roll_nm hull_y displaced_m3 counter course_rad_s "+
    "oversteer understeer drift_s lean_nm middle_yaw_nm off_throttle_n detached").split(" ");
  const index=Object.freeze(Object.fromEntries(columns.map((key,i)=>[key,i])));
  // The recorder stores small indices. CSV carries the unambiguous solver
  // names and the HUD translates them for the driver.
  const states={
    grip_state:["StableContact","ReducedHydrodynamicGrip","LateralSlip","GripLoss","PartialWaterContact","Airborne","GripRecovery","RampContact"],
    drift_state:["Straight","Slip","Controlled","Intense","Uncontrolled","Recovery"],
    handling_state:["Neutral","Understeer","Oversteer","ControlledOversteer","UncontrolledOversteer","Spinout","Recovery"],
  };
  const categorical=Object.keys(states);
  const hz=20, capacity=hz*30, stride=columns.length, deg=180/Math.PI;
  class CornerLog {
    static columns=Object.freeze(columns);
    static index=index;
    static states=states;
    constructor(){
      this.data=new Float64Array(stride*capacity);
      this.count=this.head=this.elapsed=0;
    }
    row(age=0){return (this.head+capacity-1-age)%capacity*stride}
    value(age,key){return this.data[this.row(age)+index[key]]}
    sample(b,time,dt,sea){
      this.elapsed+=dt;
      if(this.elapsed+1e-10<1/hz)return;
      this.elapsed-=1/hz;
      const a=b.corner,m=b.body,c=m.center,k=b.inertia,p=m.reaction,d=this.data;
      let i=this.head*stride;
      d[i++]=time;d[i++]=b.speed*3.6;d[i++]=b.velocity.water*3.6;
      d[i++]=a.entry*3.6;d[i++]=a.minimum*3.6;d[i++]=a.exit*3.6;
      d[i++]=a.loss*3.6;d[i++]=a.percent;
      // Match the post-contact velocity that produced the slip angle. The
      // force solver's a.forward/a.side are from the start of this tick.
      d[i++]=k.forward-sea.currentX*Math.sin(b.yaw)-sea.currentZ*Math.cos(b.yaw);
      d[i++]=b.slip;d[i++]=b.velocity.vertical;
      d[i++]=a.helm*deg;d[i++]=b.nozzle*deg;d[i++]=a.angle*deg;d[i++]=a.radius;
      d[i++]=b.yawRate;d[i++]=a.across;d[i++]=a.along;d[i++]=a.forwardDrag;d[i++]=a.sideDrag;
      d[i++]=Math.hypot(k.jet.x,k.jet.y,k.jet.z);d[i++]=k.jet.x*a.sin+k.jet.z*a.cos;
      d[i++]=k.jet.z*a.sin-k.jet.x*a.cos;
      d[i++]=a.energy/1000;d[i++]=a.lostEnergy/1000;d[i++]=b.bank*deg;
      d[i++]=b.fallen?0:Math.atan2(-b.massSide,m.rider_mass_position.y-m.center.y)*deg;
      d[i++]=c.x;d[i++]=c.y;d[i++]=c.z;d[i++]=m.stability;d[i++]=b.planing;
      d[i++]=b.jet;d[i++]=b.brake.actual;d[i++]=a.recovery;d[i++]=a.duration;
      d[i++]=a.normalized;d[i++]=a.request;d[i++]=b.steer;d[i++]=a.sensitivity;
      d[i++]=a.maxNozzle*deg;d[i++]=a.nozzleRate;d[i++]=a.efficiency;d[i++]=m.torque.y;
      d[i++]=b.trim*deg;d[i++]=b.yaw*deg;d[i++]=Math.hypot(p.x,p.y,p.z);
      d[i++]=b.immersion;d[i++]=b.jump?m.air_control_strength*b.handling.helmAir/100*(1-m.trickBlend):0;
      d[i++]=a.landing;d[i++]=b.x;d[i++]=b.z;d[i++]=b.vx;d[i++]=b.vz;
      d[i++]=k.water.x;d[i++]=k.water.z;d[i++]=k.jet.x;d[i++]=k.jet.z;
      d[i++]=a.required;d[i++]=a.lift;d[i++]=a.sidePower;d[i++]=sea.currentX;d[i++]=sea.currentZ;
      d[i++]=a.collision;d[i++]=a.stableRadius;d[i++]=+a.active;d[i++]=+a.recovering;
      d[i++]=+a.drifting;d[i++]=+a.uncontrolled;d[i++]=p.x;d[i++]=p.z;
      d[i++]=a.jetTorque;d[i++]=b.velocity.total;d[i++]=a.targetBank*deg;
      d[i++]=k.forward;d[i++]=k.lateral;
      d[i++]=a.curvature??0;d[i++]=a.lateralG??0;d[i++]=a.available??0;
      d[i++]=Number.isFinite(a.utilization)?a.utilization:0;d[i++]=a.grip??0;
      d[i++]=states.grip_state.indexOf(a.gripState);
      d[i++]=states.drift_state.indexOf(a.driftState);
      d[i++]=states.handling_state.indexOf(a.handlingState);
      d[i++]=b.drift;
      d[i++]=a.frontForce??0;d[i++]=a.midForce??0;d[i++]=a.rearForce??0;
      d[i++]=a.frontSlip??0;d[i++]=a.rearSlip??0;
      d[i++]=a.frontTorque??0;d[i++]=a.rearTorque??0;
      d[i++]=a.restoring??0;d[i++]=a.overturning??0;
      d[i++]=a.capsizeRisk??0;d[i++]=Number(!!a.capsized);d[i++]=a.recoveryEfficiency??0;
      const cb=m.center_of_buoyancy,tensor=m.inertia_tensor;
      d[i++]=cb.x;d[i++]=cb.y;d[i++]=cb.z;d[i++]=b.pitchRate;d[i++]=b.bankRate;
      d[i++]=tensor.pitch;d[i++]=tensor.yaw;d[i++]=tensor.roll;
      d[i++]=m.torque.x;d[i++]=m.torque.z;d[i++]=b.hullY;d[i++]=m.displaced_water_volume;d[i++]=a.counter;
      d[i++]=a.courseRate;
      d[i++]=a.oversteer;d[i++]=a.understeer;d[i++]=a.driftTime;d[i++]=a.leanMoment;
      d[i++]=a.midTorque;d[i++]=a.offThrottle;d[i++]=Number(!!b.fallen);
      this.head=(this.head+1)%capacity;
      this.count=Math.min(this.count+1,capacity);
    }
    csv(){
      const rows=[columns.join(",")];
      for(let n=this.count-1;n>=0;n--){
        const start=this.row(n), row=Array.from(this.data.subarray(start,start+stride));
        for(const key of categorical)row[index[key]]=states[key][row[index[key]]]??"Unknown";
        rows.push(row.join(","));
      }
      return rows.join("\r\n");
    }
  }
  return CornerLog;
})();
