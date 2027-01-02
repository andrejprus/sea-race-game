// Use the same classic scripts, in the same order, as file:// and WebView.
// Loading app.js would start an animation loop and open the player's storage.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

export const root = fileURLToPath(new URL("../../", import.meta.url));
export const sources = [...readFileSync(root+"index.html","utf8")
  .matchAll(/<script\s+defer\s+src="((?:src|assets\/materials)\/[A-Za-z0-9_\-/]+\.js)"/g)]
  .map(m=>m[1]).filter(x=>x!=="src/app.js" && !x.includes("/ui/"));
const physics=createHash("sha256");
for(const path of sources) {
  if(/^src\/(core|race|venues)\/|^src\/game\/(session|water|wave|weather|fleet|difficulty|challenges)|^src\/render\/pacing/.test(path) ||
    /^src\/scenery\/(exhibits|monuments|vignettes)/.test(path))
    physics.update(path+"\n").update(readFileSync(root+path));
  await import("../../"+path);
}
export const R = globalThis.SeaRace;
// Later, separately commissioned cups may follow the original hundred.
// A missing or reordered card in the series is still a hard error.
export const series=Object.freeze(R.tracks.filter(t=>R.venues.get(t.id)));
if(!R?.pilot || !R.venues || series.length!==100 || series.some((t,i)=>t.index!==i || R.tracks[i]!==t) ||
   new Set(R.tracks.map(o=>o.id)).size!==R.tracks.length)
  throw Error("Incomplete venue script list or track catalogue");
// Only opt in from design tools. Proposals are numeric control cages,
// never executed. Their alternate shore placements must be recomputed.
if(process.env.VENUE_PROPOSALS) {
  const next={...R.axes};
  for(const path of process.env.VENUE_PROPOSALS.split(",")) {
    const seen=new Set();
    for(const line of readFileSync(path,"utf8").split("\n")){
      const m=/^\s*([a-z]+): (\[.*\]),$/.exec(line);
      if(!m)continue;
      if(seen.has(m[1]) || !Object.hasOwn(next,m[1]))throw Error("Invalid proposal for "+m[1]);
      const row=JSON.parse(m[2]);
      if(row.length!==4 || !row.flat(2).every(Number.isFinite))throw Error("Bad shape");
      next[m[1]]=row;
      seen.add(m[1]);
    }
    if(!seen.size)throw Error("Empty proposal "+path);
    physics.update(readFileSync(path));
  }
  R.axes=Object.freeze(next);
  R.berths={};
}
if(process.env.VENUE_PATCH) {
  if(process.env.VENUE_PROPOSALS)throw Error("Select one proposal source");
  await import("./edit.js");
  const raw=readFileSync(process.env.VENUE_PATCH,"utf8");
  if(raw.length>64000)throw Error("Venue proposal exceeds 64 kB");
  R.venueEdits.apply(JSON.parse(raw));
  physics.update(raw);
}
export const revision = physics.digest("hex").slice(0,20);
export const pilots = ["delta","ice","mangrove","industrial","caldera"];
export const byRegion = region=>series.filter(t=>R.venues.get(t.id).region===region).map(t=>t.id);
export const dt = R.pacing.tick;
export const round = (v,places=3)=>Number(v.toFixed(places));
// No storage and no browser defaults. This is the equipment issued by the
// in-game garage, including the actual helmet mass and all zero-level parts.
export function loadout(R,vehicle,difficulty) {
  const pilot=new R.profile.Profile(null);
  pilot.data.garage[vehicle]=R.customize.setup(vehicle);
  Object.assign(pilot.settings,{vehicle,difficulty});
  const {gear,helmetFit,tuning,riderMass,look}=pilot.configure({});
  return {gear,helmetFit,tuning,riderMass,look};
}

export function prepare(job) {
  const {trackId,difficulty,direction,vehicle,mode,seed,weather,laps,variant}=job;
  const index=R.tracks.findIndex(t=>t.id===trackId);
  if(index<0) throw Error("Unknown track "+trackId);
  const config={index,difficulty,reverse:direction==="reverse",sprint:variant==="sprint",
    vehicle,mode,weather,laps,seed,water:{wave_seed:seed}};
  if(job.equipped) Object.assign(config,loadout(R,vehicle,difficulty));
  const {track,race}=R.Session.prepare(config);
  if(track.sprint!==config.sprint || !race.route) throw Error("Variant unavailable on "+trackId);
  return {config,race,track,rider:race.racers[0]};
}
export function ready(race,weather) {
  for(let i=0;i<Math.round(3/dt);i++) {
    R.waveRace.update(race,race.track,i*dt,dt,R.weather.at(weather,i*dt));
    for(const boat of race.racers) R.motion.reset(boat,i*dt,race.sea.wave);
  }
}
