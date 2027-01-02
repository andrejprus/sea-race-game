// Offline design tool. Output to stdout for review, never modifies race data.
// c++ -std=c++17 -O3 tools/venues/fit.cpp -o tests/voyage/design/fit
// node tools/venues/fit.mjs [delta ice ...] > tests/voyage/design/proposed.js
import { controls } from './controls.mjs';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
globalThis.SeaRace = {};
await import('../../src/venues/catalog.js');
await import('../../src/scenery/mesh.js');
await import('../../src/scenery/monuments.js');
const filter = new Set(process.argv.slice(2)), records = new Map();
const guides = new Map();
for (const line of readFileSync(new URL('bearings.txt', import.meta.url), 'utf8').split(/\n/)) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  const [id, length, weight, ...marks] = line.trim().split(/\s+/);
  const pts=marks.map(s=>s.split(',').map(p=>Number(p)*10));
  assert.ok(+weight>0 && +weight<12 && !guides.has(id) && pts.length>=10 && pts.length<=32,id);
  assert.ok(pts.every(p=>p.length===2 && p.every(Number.isFinite)),id);
  assert.deepEqual(pts[0],[0,0]);
  assert.ok(pts.at(-1)[0]===0 && pts[1][0]===0 && pts.at(-1)[1]<0 && pts[1][1]>0,id);
  guides.set(id,{length,weight,pts});
}
for (const line of readFileSync(new URL('sketches.txt', import.meta.url), 'utf8').split(/\n/)) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  const [id, seed, n, length, peak, skew, lean, wind, rhythm] = line.trim().split(/\s+/);
  const d = SeaRace.venues.get(id), {height, radius} = SeaRace.monuments.specs[id];
  assert.ok(d && !records.has(id) && /^[0-8]{8}$/.test(rhythm) && +n >= 10 && +n <= 20, id);
  const g=guides.get(id);
  const row = [seed,g?.pts.length??n,d.side,g?.length??length,d.r2/100,d.r3/100,d.split/100,d.merge/100,d.bend*d.side/100,
    d.gap,height,radius,peak,skew,lean,wind];
  assert.ok(row.every(s=>Number.isFinite(Number(s))), id);
  records.set(id,[id,...row,rhythm,g?.weight??0,...(g?g.pts.flat():[])].join(' '));
}
for(const id of guides.keys())assert.ok(records.has(id),id);
assert.deepEqual([...records.keys()], Object.keys(SeaRace.venues.all));
const input = [...records].filter(([id])=>!filter.size || filter.has(id)).map(([,s])=>s).join('\n');
const result = spawnSync(process.env.VENUE_FITTER || 'tests/voyage/design/fit', [process.env.VENUE_TRIALS||'0',process.env.VENUE_STEPS||'0'],
  {input,encoding:'utf8',stdio:['pipe','pipe','inherit']});
if (result.error) throw result.error;
assert.equal(result.status,0);
assert.equal(result.stdout.trim().split('\n').length,filter.size||records.size);
const proposed=Object.fromEntries(result.stdout.trim().split("\n").map(line=>{
  const [,id,data]=line.match(/^\s*([a-z]+): (.*),$/);
  return [id,JSON.parse(data)];
}));
if(process.env.VENUE_RAW)process.stdout.write(result.stdout);
else process.stdout.write(controls(proposed));
