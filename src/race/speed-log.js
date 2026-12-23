"use strict";

// Allocated on demand, 20 Hz on the race clock. Keep the last five minutes.
SeaRace.SpeedLog = (() => {
  const keys = ("seconds horizontal_kmh accel_ms2 jet_N water_N air_N shaft_kW efficiency_pct stability_pct " +
    "nominal_kmh available_kmh peak_kmh record_kmh total_kmh vertical_ms forward_ms lateral_ms water_ms air_ms " +
    "rpm torque_Nm net_N depth_m intake_m planing_pct energy_J momentum_Ns slip_deg throttle_pct boost_pct " +
    "current_ms wind_ms alarms currentX_ms currentZ_ms windX_ms windZ_ms area_m2 netX_N netY_N netZ_N " +
    "propulsive_kW vx_ms vz_ms mass_kg wave_N").split(" ");
  const limit = 6000, stride = keys.length;
  class SpeedLog {
    static keys = keys;
    constructor() {
      this.data = new Float64Array(limit * stride);
      this.head = this.count = this.next = 0;
    }
    sample(b, sea, time) {
      if (time + 1e-8 < this.next) return;
      this.next = time + .05;
      const s=b.velocity, k=b.inertia, e=b.engine, m=b.body;
      const mass=m.total_mass_kg, a=k.acceleration, f=k.jet;
      const d=this.data;
      let i=this.head*stride;
      d[i++]=time; d[i++]=s.horizontal*3.6;
      d[i++]=s.horizontal>.01 ? (a.x*b.vx+a.z*b.vz)/s.horizontal : 0;
      d[i++]=Math.hypot(f.x,f.y,f.z);
      d[i++]=e.waterDrag; d[i++]=e.airDrag; d[i++]=e.power;
      d[i++]=100*e.efficiency; d[i++]=100*m.stability;
      d[i++]=b.speedConfig.nominal_top_speed_kmh; d[i++]=s.available*3.6;
      d[i++]=s.peak*3.6; d[i++]=s.record*3.6; d[i++]=s.total*3.6;
      d[i++]=s.vertical; d[i++]=s.forward; d[i++]=s.lateral; d[i++]=s.water; d[i++]=s.air;
      d[i++]=e.rpm; d[i++]=e.torque; d[i++]=mass*Math.hypot(a.x,a.y,a.z);
      d[i++]=m.depth; d[i++]=e.depth; d[i++]=100*b.planing;
      d[i++]=k.linear_energy; d[i++]=mass*s.total; d[i++]=k.slip_angle*180/Math.PI;
      d[i++]=100*b.jet; d[i++]=100*b.boost;
      d[i++]=Math.hypot(sea.currentX,sea.currentZ); d[i++]=Math.hypot(sea.windX,sea.windZ);
      d[i++]=s.alarms;
      d[i++]=sea.currentX; d[i++]=sea.currentZ; d[i++]=sea.windX; d[i++]=sea.windZ;
      d[i++]=s.wetArea; d[i++]=mass*a.x; d[i++]=mass*a.y; d[i++]=mass*a.z;
      d[i++]=(f.x*b.vx+f.y*s.vertical+f.z*b.vz)*.001;
      d[i++]=b.vx; d[i++]=b.vz; d[i++]=mass; d[i++]=e.waveForce;
      this.head=(this.head+1)%limit;
      this.count=Math.min(limit,this.count+1);
    }
    at(row, column) {
      return this.data[((this.head+limit-this.count+row)%limit)*stride+column];
    }
    csv() {
      const rows=[keys.join(",")];
      for(let j=0;j<this.count;j++) {
        const row=keys.map((_,i)=>this.at(j,i).toFixed(5));
        rows.push(row.join(","));
      }
      return rows.join("\r\n")+"\r\n";
    }
  }
  return SpeedLog;
})();
