"use strict";

// No velocity controller. Hull parameters are resolved once per build. All
// diagnostics below observe the same impulses that advance the race.
SeaRace.speed = (() => {
  const { clamp } = SeaRace.math;
  const defaults = {
    speedometer_smoothing: .042, speedometer_unit: "km/h",
    high_speed_steering_curve: [1, 1, 1, .97, .91, .84],
    high_speed_stabilization_strength: .22, high_speed_pitch_damping: .24,
    high_speed_roll_damping: .32, high_speed_yaw_damping: .08,
    camera_speed_fov_curve: [0, .009, .026, .056, .092, .118],
    camera_speed_distance_curve: [0, .17, .42, .78, 1.12, 1.38],
    water_spray_speed_curve: [0, .34, .78, 1.06, 1.28, 1.43],
    wake_intensity_curve: [0, .42, .8, 1, 1.12, 1.22],
    engine_audio_rpm_curve: [0, .16, .37, .57, .81, 1],
    wind_audio_speed_curve: [0, .008, .034, .078, .125, .169],
    wake_amplitude: .047,
    curve_speed: 50, calibration_tolerance: .02,
  };
  for (const v of Object.values(defaults)) if (Array.isArray(v)) Object.freeze(v);
  Object.freeze(defaults);
  // Garage IDs, not class order. Dimensionless residual Cd corrections from
  // tools/speed.mjs. They stay constant when payload, environment or power change.
  const factors = Object.freeze([
    0.9710815, 0.8453933, 0.7121474, 0.88126, 0.884025,
    0.7612753, 1.367625, 1.0045725, 0.779119, 1.0728588,
    0.9432587, 0.8319363, 1.4236482, 1.0235823, 0.8291928,
    1.4683926, 0.9433795, 1.0206107, 1.4958791, 1.3720912,
    0.8634929, 1.4404036, 1.3419927, 0.9988073, 0.9664639,
    0.8300941, 0.7598248, 1.0223086, 0.6875299, 1.0743427,
    0.8882776, 0.9309499, 1.2145485, 1.3724473, 1.1505209,
    1.5152389, 1.2041926, 1.348727, 1.2416292, 1.3645449,
  ]);
  const valid = (v, lo, hi, fallback) => Number.isFinite(v) && v >= lo && v <= hi ? v : fallback;
  function setup(b, o = {}) {
    const m = b.body, h = b.hull, type = SeaRace.fleet.vehicles[b.vehicle].type;
    const c = { ...defaults };
    for (const key in defaults) {
      const v = o[key], base = defaults[key];
      if (Array.isArray(base)) {
        if (Array.isArray(v) && v.length >= 2 && v.length <= 64 &&
            Array.from(v).every(n => Number.isFinite(n) && n >= 0 && n <= 2))
          c[key] = Object.freeze(v.slice());
      } else if (typeof base === "number") c[key] = valid(v, 0, 3 * base, base);
    }
    c.curve_speed = valid(o.curve_speed, 20, 90, defaults.curve_speed);
    c.nominal_top_speed_kmh = valid(o.nominal_top_speed_kmh, 1, 300, h.top * 3.6);
    c.speedometer_unit = o.speedometer_unit === "mph" ? "mph" : defaults.speedometer_unit;
    c.bow_fineness = valid(o.bow_fineness, .5, 1.6, [1, .93, 1.09, 1.03, .96][type]);
    c.transom_ratio = valid(o.transom_ratio, .5, 1, [.79, .84, .74, .82, .88][type]);
    c.deadrise_deg = valid(o.deadrise_deg, 0, 40, [19, 16, 23, 21, 14][type]);
    c.bottom_factor = valid(o.bottom_factor, .65, 1.5, [1, 1.04, .97, .98, 1.03][type]);
    c.drag_factor = valid(o.drag_factor, .4, 2.5, factors[b.vehicle] ?? 1);
    c.frontal_area = valid(o.frontal_area, 0, 3, m.air_drag_area * (.52 + .48 * h.beam / 1.33));
    c.submerged_area = valid(o.submerged_area, .1, 8, m.area);
    c.boost_duration = valid(o.boost_duration, .1, 20, 1 / h.burn);
    c.boost_force = valid(o.boost_force, 0, 20000, m.pull * SeaRace.mass.arcade.boostGain * h.extra / h.thrust);
    // Effective CdA at reference immersion. Finer bows and a narrower
    // transom reduce wave making. Deadrise increases wetted bottom length.
    const bottom = Math.cos(c.deadrise_deg * Math.PI / 180);
    const geometry = c.bottom_factor * (.68 + .32 / c.bow_fineness) *
      (.8 + .25 * c.transom_ratio) * Math.sqrt(2.64 * h.beam / h.length) * .946 / bottom;
    m.dragArea *= geometry * c.drag_factor * c.submerged_area / m.area;
    m.planing_lift = b.drive.planing_lift_coefficient * bottom / .946 * (.8 + .25 * c.transom_ratio);
    b.speedConfig = Object.freeze(c);
    b.velocity = {
      total: 0, horizontal: 0, vertical: 0, forward: 0, lateral: 0, water: 0, air: 0,
      available: 0, peak: 0, record: 0, dial: 0, reverse: false, alarms: 0, incidents: [],
      fast: 0, wake: 0, wetArea: 0,
      estimateIn: 0, log: null, fault: false,
    };
  }
  function response(b, name, ms) {
    const c = b.speedConfig || defaults;
    return SeaRace.propulsion.curve(c[name], ms / c.curve_speed);
  }
  function frontal(b) {
    // Separate exposed hull and rider. The same area applies to wind,
    // free flight and the component of the flow along a ramp.
    return b.speedConfig.frontal_area * (.48 + .12 * Math.abs(Math.sin(b.bank)) +
      (b.fallen ? 0 : .52 * (1 - .24 * b.massTuck - .61 * b.massForward + .35 * b.massRise)));
  }

  const fields = ["vx","vz","speed","heave","jumpVelocity","deckVelocity","pitchRate","bankRate","yawRate"];
  function guard(b, time, stage) {
    const s = b.velocity, max = b.drive.emergency_velocity_limit;
    if (stage === "input") {
      s.fault = false;
      b.body.spinLimited = false;
    }
    let reason = "";
    for (let i=0; i<fields.length; i++) {
      const key = fields[i], v = b[key];
      if (!Number.isFinite(v)) {
        reason += key + "=" + String(v) + " ";
        b[key] = 0;
      }
    }
    SeaRace.balance.limitSpin(b);
    const vy = b.jump ? b.jumpVelocity : b.onRamp ? b.deckVelocity : b.heave;
    const norm = Math.hypot(b.vx, b.vz, vy);
    if (norm > max * (1 + 1e-12)) {
      reason += "3D > " + max + " m/s";
      const f = max / norm;
      b.vx *= f; b.vz *= f;
      b.heave = vy*f;
      if (b.jump) b.jumpVelocity = b.heave;
      if (b.onRamp) b.deckVelocity = b.heave;
    }
    if (!reason && stage === "input" && (b.speed < 0 || b.speed > max))
      reason = "invalid horizontal reading " + b.speed;
    if (!reason) return;
    s.incidents.push({ time, stage, reason, magnitude: norm, contact: b.inertia.contact });
    b.engine.emergency = ++s.alarms;
    b.speed = Math.hypot(b.vx,b.vz);
    s.fault = true;
  }

  // Local force balance at the present throttle, wetting and posture.
  // Freeze pump mass flow and wetted CdA between samples. No second step,
  // no feedback to navigation or the actual force integrator.
  function estimate(b, sea) {
    const e=b.engine, s=b.velocity;
    if (b.jump || b.onRamp || b.fallen || b.reverse || !e.massFlow || !e.thrust) return 0;
    const sn=Math.sin(b.yaw), cs=Math.cos(b.yaw);
    const flow=sea.currentX*sn+sea.currentZ*cs;
    const wind=sea.windX*sn+sea.windZ*cs;
    const drift=sea.currentX*cs-sea.currentZ*sn;
    const side=sea.windX*cs-sea.windZ*sn-drift;
    const air=.5*b.body.air_density*frontal(b)*b.body.inertia_config.air_drag_coefficient;
    const watts=e.thrust*(b.flowSpeed+.5*e.jetDelta), jet=Math.cos(b.nozzle);
    const q=s.dragQ, fixed=e.waterDrag-e.waveForce-q*b.flowSpeed**2;
    let lo=0, hi=b.drive.emergency_velocity_limit;
    for(let i=0;i<15;i++){
      const v=(lo+hi)*.5, w=v+flow-wind;
      const thrust=SeaRace.propulsion.pull(v,e.massFlow,watts,e.maxPull)*jet;
      if(thrust>fixed+q*v*v+air*w*Math.hypot(w,side))lo=v;
      else hi=v;
    }
    return Math.hypot(flow+.5*(lo+hi),drift);
  }

  function read(b, dt, sea, time) {
    const s=b.velocity, k=b.inertia, v=k.linear_velocity;
    s.total=Math.sqrt(2*k.linear_energy/k.mass_kg);
    s.horizontal=Math.hypot(v.x,v.z);
    s.vertical=v.y; s.forward=k.forward; s.lateral=k.lateral;
    s.water=Math.hypot(v.x-sea.currentX,v.z-sea.currentZ);
    s.air=Math.hypot(v.x-sea.windX,v.z-sea.windZ,v.y);
    s.reverse=s.forward<-.15 || (b.reverse && s.forward<.15);
    if (!s.fault) s.peak=Math.max(s.peak,s.horizontal);
    if (s.peak>b.body.inertia_config.idle_speed) s.record=Math.max(s.record,s.peak);
    const tau=b.speedConfig.speedometer_smoothing;
    s.dial=k.reset || !tau ? s.horizontal : s.dial+(s.horizontal-s.dial)*-Math.expm1(-dt/tau);
    s.estimateIn-=dt;
    if (b.jump || b.onRamp || k.reset) s.available=s.estimateIn=0;
    else if (s.estimateIn<=0) {
      s.available=estimate(b,sea);
      s.estimateIn=b.body.lod ? .5 : .1;
    }
    if (s.log) s.log.sample(b,sea,time);
  }
  return { defaults, factors, setup, response, frontal, guard, read };
})();
