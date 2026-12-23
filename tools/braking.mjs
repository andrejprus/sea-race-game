// Commissioning on the same straight used by the top-speed bench. No DOM,
// game save, velocity injection or private copy of the race integrator.
import { pathToFileURL } from "node:url";
import { straight, calm } from "./speed.mjs";

const S = globalThis.SeaRace;
const dt = S.pacing.tick;
const water = Object.freeze({
  water_surface_profile: "flat", wake_wave_enabled: false, impact_wave_enabled: false,
  wave_reflection_enabled: false, turbulence_strength: 0,
});
const gas = Object.freeze({ throttle: 1 });
const coast = Object.freeze({});
const targets = new Map([
  [20, [1, 2, 3, 6]], [40, [2, 3, 11, 17]], [60, [3, 4, 25, 33]],
  [80, [4, 5, 44, 56]], [100, [5, 6, 69, 83]], [120, [6, 7, 100, 117]],
]);
const aims = {
  Beginner: 31, Recreational: 29, Sport: 28.6, Racing: 27.5,
  Freestyle: 27.2, Heavy: 30, Supercharged: 27.7,
};

export function measure(id, kmh, level, { rating, sample } = {}) {
  if (!S.fleet.validId(id) || !targets.has(kmh) || !Number.isFinite(level) || level <= 0 || level > 1)
    throw Error("Invalid model, speed or lever position");
  const race = S.createRace(straight, {
    mode: "trial", vehicle: id, water, riderMass: S.mass.defaults.rider_mass_kg,
    physics: { maximum_braking_force: rating },
  });
  const b = race.racers[0], k = b.inertia, q = b.brake;
  const command = { brake: level };
  const row = { id, name: S.fleet.vehicles[id].name, profile: b.drive.name, kmh, level };
  S.motion.reset(b,3,calm.wave);
  let plateau = 0;
  while (b.speed*3.6 < kmh-.05 && race.time < 45 && plateau*dt < 2) {
    const previous = b.speed;
    race.step(dt, gas, calm);
    plateau = Math.abs(b.speed-previous) < 1e-6 ? plateau+1 : 0;
  }
  row.startKmh = b.speed*3.6;
  if (row.startKmh < kmh-.05) return { ...row, status: "unreachable" };
  const startEnergy = k.linear_energy + k.angular_energy;
  row.massKg = b.body.total_mass_kg;
  row.ratingN = b.brakeConfig.maximum_braking_force;
  let pitch = 0, roll = 0, ticks = 0, peakForce = 0, minStability = 1;
  while (!q.stopped && ticks*dt < 50) {
    race.step(dt,command,calm);
    ticks++;
    if (b.fallen || b.velocity.alarms || !Number.isFinite(q.distance+q.peak+b.speed))
      throw Error("Invalid physics during measurement for model " + id);
    peakForce = Math.max(peakForce,q.force);
    minStability = Math.min(minStability,b.body.stability);
    pitch = Math.max(pitch, Math.abs(b.trim));
    roll = Math.max(roll, Math.abs(b.bank));
    sample?.(q.elapsed, b.speed, q.deceleration, q.force, q.distance, b.body.stability);
  }
  if (!q.stopped) throw Error("Stop threshold not reached for model " + id);
  const energyLossJ = startEnergy - k.linear_energy - k.angular_energy;
  const end = race.time;
  let stable = 0;
  while (stable < .25 && race.time-end < 6) {
    race.step(dt,coast,calm);
    stable = b.body.stability > .97 && Math.abs(b.pitchRate)+Math.abs(b.bankRate) < .04 ? stable+dt : 0;
  }
  const [t0,t1,d0,d1] = targets.get(kmh);
  const tolerance = b.brakeConfig.braking_distance_tolerance;
  return { ...row, status: "measured", ticks, waterM: q.distance, worldM: q.worldDistance,
    peakForceN: peakForce, minStability, seconds: q.elapsed, peakMs2: q.peak, pitchDeg: pitch*180/Math.PI, rollDeg: roll*180/Math.PI,
    energyLossJ, recoveryS: stable >= .25 ? Math.max(0,race.time-end-stable) : null,
    inRange: level === 1 ? q.distance >= d0 && q.distance <= d1 && q.elapsed >= t0 && q.elapsed <= t1 : null,
    withinDistanceTolerance: level === 1 ? q.distance >= d0*(1-tolerance) && q.distance <= d1*(1+tolerance) : null,
  };
}

// A bounded fit of bucket rating only. Do not tune hull resistance, rider
// mass or pump power to chase a stopping distance. Never edit the sources.
export function calibrate(id) {
  const name = S.fleet.vehicles[id].accelerationProfile;
  const base = S.braking.families[name][0], target = aims[name];
  let factor = 1, row = measure(id,60,1,{rating:base});
  if (row.status !== "measured") return row;
  const before = row.waterM;
  for (let i=0; i<3 && Math.abs(row.waterM-target)>.22; i++) {
    const guess = factor*(row.waterM/target)**1.55;
    const next = +Math.max(.48,Math.min(1.25,guess)).toFixed(5);
    if (Math.abs(next-factor)<.001) break;
    const trial = measure(id,60,1,{rating:base*next});
    if (Math.abs(trial.waterM-target)>=Math.abs(row.waterM-target)) break;
    row = trial;
    factor = next;
  }
  return { id, name: row.name, target, before, after: row.waterM, factor };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const option = key => process.argv.find(arg=>arg.startsWith("--"+key+"="))?.split("=")[1];
  const model = option("model");
  const ids = model === undefined ? S.fleet.vehicles.map(v=>v.id) : [Number(model)];
  const rows = [];
  for (const id of ids) {
    if (!S.fleet.validId(id)) throw Error("Invalid model");
    if (process.argv.includes("--calibrate")) rows.push(calibrate(id));
    else for (const kmh of targets.keys()) {
      if (option("kmh") !== undefined && kmh !== Number(option("kmh"))) continue;
      for (const level of [.25,.5,.75,1]) {
        const row = measure(id,kmh,level);
        rows.push(row);
        if (row.status === "unreachable") break;
      }
    }
  }
  if (!rows.length) throw Error("Use 20, 40, 60, 80, 100 or 120 km/h");
  console.log(JSON.stringify(rows, null, 2));
}
