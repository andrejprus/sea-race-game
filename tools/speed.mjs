// Offline commissioning bench. Import the shipped script list, without DOM,
// test dependencies, storage or a separate model of the engine.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
for (const [,file] of html.matchAll(/<script defer src="(src\/[\w/-]+\.js)"/g)) {
  if (!file.includes("/ui/") && file !== "src/app.js") await import("../"+file);
}
const S = globalThis.SeaRace;
export const straight = {
  index: 0, length: 20000, width: 10000,
  path(d, lane = 0, p = {}) {
    p.x = -lane; p.z = d;
    p.fx = p.rz = p.yaw = p.curvature = 0;
    p.fz = 1; p.rx = -1;
    return p;
  },
};
export const calm = Object.freeze({wave:0, windX:0, windZ:0, currentX:0, currentZ:0});
const full = Object.freeze({throttle:1});
const dt = S.pacing.tick;
export function measure(id, {factor, tolerance = S.speed.defaults.calibration_tolerance, sample} = {}) {
  if (!S.fleet.validId(id) || !(tolerance > 0 && tolerance <= .1)) throw Error("Invalid bench settings");
  const race = S.createRace(straight, {
    mode:"trial", vehicle:id, riderMass:S.mass.defaults.rider_mass_kg, physics:{drag_factor:factor},
    water:{profile:"flat",zones:[],obstacles:[],wake_wave_enabled:false,impact_wave_enabled:false},
  });
  const b = race.racers[0], nominal = b.speedConfig.nominal_top_speed_kmh;
  let v1, v3, t95, d95, stable = false, window = 0, distance = 0, steps = 0;
  let net, water, jet, air;
  while (steps * dt < 60) {
    const before = b.speed;
    race.step(dt, full, calm);
    steps++;
    const seconds = steps*dt, kmh = b.speed*3.6;
    if (!Number.isFinite(kmh)) throw Error("Nonfinite velocity for model "+id);
    distance += b.speed*dt;
    if (steps === Math.round(1/dt)) v1 = kmh;
    if (steps === Math.round(3/dt)) v3 = kmh;
    if (!t95 && kmh >= nominal * .95) { t95 = seconds; d95 = distance; }
    const k = b.inertia;
    water = -k.water.z; air = -k.air.z; jet = k.jet.z;
    net = jet - water - air + k.brake.z;
    sample?.(b,seconds,distance);
    if (seconds > 4 && Math.abs(net) < 3 && Math.abs(b.speed-before)/dt < .0075 && b.speed>1)
      window++;
    else window = 0;
    if (window * dt >= 2) { stable = true; break; }
  }
  const kmh = b.speed * 3.6, deviation = 100 * (kmh/nominal-1), alarms = b.velocity.alarms;
  return { id, name:S.fleet.vehicles[id].name, nominal, kmh, deviation, v1, v3, t95, d95,
    seconds:steps*dt, distance, steps, stable, alarms, net, jet, water, air,
    factor:b.speedConfig.drag_factor, accepted:stable && !alarms && Math.abs(deviation)<=tolerance*100 };
}
export function calibrate(id, options = {}) {
  let factor = options.factor, low = .4, high = 2.5;
  for (let iterations=1; ; iterations++) {
    const r = measure(id, {...options, factor});
    if (r.accepted || !r.stable || r.alarms || iterations >= 12) return {...r,iterations};
    // First try the local logarithmic slope of a power-limited jet vs.
    // quadratic drag. If it leaves the bracket, bisect the bracket.
    if (r.kmh>r.nominal) low=r.factor;
    else high=r.factor;
    const guess = r.factor * (r.kmh/r.nominal)**3;
    factor = guess>low && guess<high ? guess : (low+high)*.5;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const solve = process.argv.includes("--calibrate");
  const tolerance = Number(process.argv.find(a=>a.startsWith("--tolerance="))?.split("=")[1] ??
    (solve ? .001 : S.speed.defaults.calibration_tolerance));
  const rows = S.fleet.vehicles.map(({id}) => (solve ? calibrate : measure)(id,{tolerance}));
  console.log(JSON.stringify(rows, null, 2));
  if (rows.some(r=>!r.accepted)) process.exitCode = 1;
}
