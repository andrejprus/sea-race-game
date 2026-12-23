"use strict";

// Allocate only when the panel is enabled. Keep two minutes at 20 Hz and
// the last 64 completed stops. Raw units are SI except degrees and km/h.
SeaRace.BrakingLog = (() => {
  const keys = ("s world_kmh deceleration_m_s2 brake_N energy_kJ efficiency pitch_deg stability request actual initial_water_kmh " +
    "forward_ms lateral_ms vertical_ms water_ms world_ms peak_ms2 requested_N thrust_N water_drag_N air_drag_N net_N momentum_Ns " +
    "kg bucket intake_m roll_deg slip_deg water_m world_m remaining_m elapsed_s reverse_N rpm flags contact").split(" ");
  const flags = ["Accelerating","Coasting","Braking","EmergencyBraking","Turning","Sliding","Planing","Neutral","Reversing","Recovering","Collision","Capsized"];
  const contact = ["Floating","RampContact","Airborne","Landing","Submerged"];
  const size = 2400, stride = keys.length, degrees = 180/Math.PI;
  class Log {
    constructor() {
      this.data = new Float64Array(size*stride);
      this.stops = new Float64Array(128);
      this.count = this.n = this.next = this.completed = 0;
    }
    stop(q) {
      const i = 2*(this.completed++ % 64);
      this.stops[i] = q.initial*3.6;
      this.stops[i+1] = q.distance;
      this.next = 0;
    }
    row(age = 0) { return ((this.n+size-1-age)%size)*stride; }
    sample(b,time) {
      if (time+1e-8 < this.next) return;
      this.next = time+.05;
      const a = this.data, q = b.brake, e = b.engine, k = b.inertia, v = b.velocity;
      const mass = b.body.total_mass_kg;
      let j = (this.n++ % size)*stride;
      this.count = Math.min(size,this.count+1);
      a[j++] = time;
      a[j++] = b.speed*3.6;
      a[j++] = q.deceleration;
      a[j++] = q.force;
      a[j++] = (k.linear_energy+k.angular_energy)/1000;
      a[j++] = e.efficiency;
      a[j++] = b.trim*degrees;
      a[j++] = b.body.stability;
      a[j++] = q.request;
      a[j++] = q.actual;
      a[j++] = q.initial*3.6;
      a[j++] = k.forward;
      a[j++] = k.lateral;
      a[j++] = v.vertical;
      a[j++] = v.water;
      a[j++] = b.speed;
      a[j++] = q.peak;
      a[j++] = q.requestedForce;
      a[j++] = e.thrust+e.assist;
      a[j++] = e.waterDrag;
      a[j++] = e.airDrag;
      a[j++] = mass*Math.hypot(k.acceleration.x,k.acceleration.y,k.acceleration.z);
      a[j++] = mass*v.total;
      a[j++] = mass;
      a[j++] = b.bucket;
      a[j++] = e.depth;
      a[j++] = b.bank*degrees;
      a[j++] = k.slip_angle*degrees;
      a[j++] = q.distance;
      a[j++] = q.worldDistance;
      a[j++] = q.predicted;
      a[j++] = q.elapsed;
      a[j++] = q.reverseForce;
      a[j++] = e.rpm;
      let state = 0;
      for (let i=0; i<flags.length; i++) if (k[flags[i]]) state |= 1<<i;
      a[j++] = state;
      a[j] = contact.indexOf(k.contact);
    }
    state(i) {
      return [contact[this.data[i+35]],...flags.filter((_,k)=>this.data[i+34] & (1<<k))].join(" · ");
    }
    csv() {
      const lines = [keys.slice(0,-2).join(",")+",states"];
      for (let age=this.count-1;age>=0;age--) {
        const i = this.row(age);
        lines.push(this.data.subarray(i,i+34).join(",")+","+this.state(i));
      }
      return lines.join("\r\n");
    }
  }
  return Log;
})();
