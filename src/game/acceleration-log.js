"use strict";

// Allocated on demand. Splits use every physics tick, the export and plots
// share a bounded 20 Hz ring. No samples or timers run during pause/countdown.
SeaRace.AccelerationLog = (() => {
  const hz = 20, capacity = hz * 360;
  const marks = [30, 50, 80, 100];
  const columns = [
    "time_s", "speed_kmh", "signed_accel_ms2", "rpm", "thrust_n", "drag_n",
    "throttle_requested", "throttle_actual", "requested_kw", "shaft_kw", "torque_nm",
    "speed_ms", "water_ms", "accel_ms2", "forward_ms2", "lateral_ms2", "vertical_ms2",
    "mass_kg", "power_kw_kg", "water_drag_n", "air_drag_n", "net_force_n", "intake_m",
    "efficiency", "planing", "kinetic_j", "t30_s", "t50_s", "t80_s", "t100_s", "distance_m",
    "peak_kmh", "water_peak_kmh", "ventilation", "cavitation", "load", "mass_flow_kg_s",
    "jet_delta_ms", "assist_n", "airborne", "on_ramp",
    "temperature_c", "overheated", "fuel_kg", "fuel_kg_s", "damage", "power_limit",
    "nitro_charge", "nitro_active", "nitro_output",
  ];
  const stride = columns.length;
  return class AccelerationLog {
    static columns = columns;
    static hz = hz;
    constructor() {
      this.data = new Float64Array(stride * capacity);
      this.times = new Float64Array(marks.length);
      this.count = this.head = this.elapsed = 0;
      this.peak = this.waterPeak = 0;
      this.reset();
    }
    reset() {
      this.times.fill(NaN);
      this.start = null;
      this.distance = 0;
      this.armed = true;
    }
    row(offset = 0) {
      return (capacity + this.head - 1 - offset) % capacity * stride;
    }
    sample(b, time, dt) {
      const k = b.inertia, e = b.engine, m = b.body;
      const before = Math.hypot(k.prevV.x, k.prevV.z);
      const speed = b.speed * 3.6;
      if (k.reset) this.reset();
      if (before < .2 && e.request <= b.drive.throttle_deadzone) this.armed = true;
      if (this.armed && before < .2 && e.request > b.drive.throttle_deadzone) {
        this.reset();
        this.start = time - dt;
        this.armed = false;
      }
      if (this.start != null && !this.armed) {
        this.distance += dt * (before + b.speed) * .5;
        for (let j = 0; j < marks.length; ++j) {
          if (Number.isNaN(this.times[j]) && speed >= marks[j] && before * 3.6 < marks[j])
            this.times[j] = time - this.start - dt * (speed - marks[j]) / (speed - before * 3.6);
        }
      }
      this.peak = Math.max(this.peak, speed);
      this.waterPeak = Math.max(this.waterPeak, b.velocity.water * 3.6);
      this.elapsed += dt;
      if (this.elapsed + 1e-10 < 1 / hz) return;
      this.elapsed -= 1 / hz;
      const a = k.acceleration, sin = Math.sin(b.yaw), cos = Math.cos(b.yaw);
      const net = Math.hypot(a.x, a.y, a.z);
      // The turning reaction redirects motion. Only drag dissipates energy.
      const water = Math.hypot(e.waterDrag, b.corner.sideDrag);
      const data = this.data;
      let i = this.head * stride;
      data[i++] = time;
      data[i++] = speed;
      data[i++] = b.acceleration;
      data[i++] = e.rpm;
      data[i++] = e.thrust;
      data[i++] = water + e.airDrag;
      data[i++] = e.input;
      data[i++] = b.jet;
      data[i++] = e.requestedPower;
      data[i++] = e.power;
      data[i++] = e.torque;
      data[i++] = b.speed;
      data[i++] = b.velocity.water;
      data[i++] = net;
      data[i++] = a.x * sin + a.z * cos;
      data[i++] = -a.x * cos + a.z * sin;
      data[i++] = a.y;
      data[i++] = m.total_mass_kg;
      data[i++] = m.power_to_weight_ratio;
      data[i++] = water;
      data[i++] = e.airDrag;
      data[i++] = net * m.total_mass_kg;
      data[i++] = e.depth;
      data[i++] = e.efficiency;
      data[i++] = b.planing;
      data[i++] = k.linear_energy;
      for (let j = 0; j < marks.length; ++j) data[i++] = this.times[j];
      data[i++] = this.distance;
      data[i++] = this.peak;
      data[i++] = this.waterPeak;
      data[i++] = e.ventilation;
      data[i++] = e.cavitation;
      data[i++] = e.load;
      data[i++] = e.massFlow;
      data[i++] = e.jetDelta;
      data[i++] = e.assist;
      data[i++] = Number(!!b.jump);
      data[i++] = Number(!!b.onRamp);
      data[i++] = e.temperature;
      data[i++] = Number(e.overheated);
      data[i++] = e.fuelKg;
      data[i++] = e.fuelRate;
      data[i++] = b.damage.engine;
      data[i++] = e.powerLimit;
      data[i++] = b.boost;
      data[i++] = Number(b.boosting);
      data[i++] = b.turbo;
      this.head = (this.head + 1) % capacity;
      this.count = Math.min(capacity, this.count + 1);
    }
    csv() {
      const rows = [columns.join(",")];
      for (let n = this.count - 1; n >= 0; --n) {
        const i = this.row(n);
        const row = [];
        for (let j = i; j < i + stride; ++j)
          row.push(Number.isFinite(this.data[j]) ? this.data[j].toFixed(6) : "");
        rows.push(row.join(","));
      }
      return rows.join("\r\n") + "\r\n";
    }
  };
})();
