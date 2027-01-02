#!/usr/bin/env node
// Assemble a catalogue from independent, versioned test ledgers. Incomplete
// ledgers are useful for resuming, but --strict never accepts a missing run.
import assert from "node:assert/strict";
import {existsSync,mkdirSync,writeFileSync,renameSync,readFileSync} from "node:fs";
import {join,relative} from "node:path";
import {parseArgs} from "node:util";
import {execFileSync} from "node:child_process";
import {R,root,series,revision,pilots} from "./runtime.mjs";
import {captions} from "./landmarks.mjs";
import {compare} from "./timing.mjs";
import * as E from "./evidence.mjs";
import {auditFiles} from './placement-check.mjs';

const {values:arg}=parseArgs({options:{
  ...Object.fromEntries(["tag","data","drives","series","pilots","variants","replays","start","webgl",
    "canvas","performance","android","seed"].map(k=>[k,{type:"string"}])),
  strict:{type:"boolean"},help:{type:"boolean"},equipped:{type:"boolean",default:true}
}});
if(arg.help){
  console.log(`node tools/venues/report.mjs --tag progress --data audit --drives matrix
  --pilots fleet --series series --variants switches --replays clips
  --start intro --webgl reel --canvas fallback --performance bench --android droid
  --seed 7301 --strict
Tags name local folders below tests/voyage/runs. The intro folder also needs
pairs.json. Use --strict to require a complete automated catalogue and all variants.
A report without --strict lists missing data without treating it as a pass.`);
  process.exit();
}
process.chdir(root);
const tag=E.safe(arg.tag??"status");
const dir=E.folder(tag);
const tags={data:"audit",drives:"matrix",series:"series",pilots:"fleet",variants:"switches",replays:"clips",
  start:"intro",webgl:"reel",canvas:"fallback",performance:"bench",android:"droid"};
for(const k in tags)tags[k]=E.safe(arg[k]??tags[k]);
assert(!Object.values(tags).includes(tag),"Write to a separate report folder");
const options={seed:Number(arg.seed??7301),equipped:arg.equipped,levels:Object.keys(R.difficulty.names),
  weather:Object.keys(R.weather.presets),vehicles:R.fleet.vehicles.map((_,i)=>i),pilots,
  seasonal:series.map(t=>t.id).filter(k=>!pilots.includes(k))};
assert(Number.isSafeInteger(options.seed)&&options.seed>0&&options.seed<=2147483647);
const ids=series.map(t=>t.id);
assert.deepEqual([...captions.keys()],ids,"Design captions do not match the calendar");
const manifests={},data={};
const sources={data:["inspections","inspections"],drives:["drives","progress"],replays:["replays","replays"],
  series:["rounds","rounds"],pilots:["rounds","rounds"],variants:["rounds","rounds"],
  start:["frames/index","frames/device"],webgl:["frames/index","frames/device"],canvas:["frames/index","frames/device"]};
const assetPath=name=>join(E.folder(tags[name]),sources[name][0]+".jsonl");
for(const [name,[log,manifest]] of Object.entries(sources)){
  data[name]=E.ledger(tags[name],log,ids);
  const book=E.read(join(E.folder(tags[name]),manifest+".json"));
  const file=assetPath(name);
  if(name==="series")options.survey=book?.scope==="survey";
  manifests[name]={folder:tags[name],path:relative(root,file),available:existsSync(file),
    revision:book?.revision??book?.stamp??null,images:book?.images,head:book?.head,
    finished:book?.finished,backend:book?.backend??book?.browser};
}
// A stamp mismatch means the data has to be attributed to the recorded
// run. Never label prior measurements with the current source hash.
function same(name,rows){
  const stamp=manifests[name].revision;
  return !!stamp&&rows.every(r=>(r.revision??r.stamp)===stamp);
}
function withStamp(name,rows,result){
  if(rows.length&&!same(name,rows)){
    result.errors.push({id:name,error:"source stamp mismatch"});
    result.ok=false;
  }
  return result;
}
const timings=manifests.drives.available?compare(tags.drives,{partial:true}):null;
const pairs=E.read(join(E.folder(tags.start),"pairs.json"));
const inventory=E.read(join(E.qa,"exhibits/inventory.json"));
const heat=E.read(join(E.folder(tags.performance),"performance.json"));
const android=E.read(join(E.folder(tags.android),"android/status.json"));
const allPairs=new Set();
for(const p of pairs?.pairs??[]) {
  assert(p.a!==p.b&&ids.includes(p.a)&&ids.includes(p.b)&&Number.isFinite(p.contour));
  const key=[p.a,p.b].sort().join("/");
  assert(!allPairs.has(key),"Duplicate comparison "+key);
  allPairs.add(key);
}
const compared=allPairs.size===4950&&!pairs.geometry&&pairs.violations?.length===0;
const record=[];
const links={};
const errors=[];
const placementTotals={plans:0,poses:0,stations:0,colliders:0,moved:0,conflicts:0,attempts:0};
for(const t of series) {
  const d=R.venues.get(t.id),id=t.id,caption=captions.get(id);
  const read=k=>data[k].get(id);
  const rounds=pilots.includes(id)?"pilots":"series";
  const checks={
    data:withStamp("data",read("data"),E.inspect(read("data"),tags.data,d,options)),
    drives:withStamp("drives",read("drives"),E.races(read("drives"),d,options)),
    archive:withStamp("replays",read("replays"),E.replays(read("replays"),d,options)),
    sessions:withStamp(rounds,read(rounds),E.rounds(read(rounds),d,options)),
    variants:withStamp("variants",read("variants"),E.variantsRun(read("variants"),d,options)),
    start:E.images(read("start"),tags.start,d,"start"),
    webgl:E.images(read("webgl"),tags.webgl,d,"webgl"),
    canvas:E.images(read("canvas"),tags.canvas,d,"canvas"),
  };
  const placementStatistics=auditFiles(read("data"),tags.data,t,d);
  if(placementStatistics.errors.length) {
    checks.data.ok=false;
    checks.data.passed=Math.min(checks.data.passed,placementStatistics.plans);
    checks.data.errors.push(...placementStatistics.errors);
  }
  for(const key in placementTotals)placementTotals[key]+=placementStatistics[key];
  const assets=inventory?.models?.filter(m=>m.sites.some(a=>a.trackId===id))??[];
  const byId=timings?.byId[id];
  const nearest=pairs?.nearest?.[id]??null;
  const pending=Object.keys(checks).filter(k=>!checks[k].ok);
  if(!compared||!nearest?.distance||!nearest.silhouette)pending.push("pairs");
  if(!assets.length||inventory?.counts.issues||inventory?.counts.cases<1000)pending.push("inventory");
  if(!byId?.trial.runs||!(byId.trial.medianReachSaving>0))pending.push("measured choice");
  const duplicate=timings?.instability?.filter(v=>JSON.stringify(v).includes(id+"/"))??[];
  if(duplicate.length)pending.push("repeatability");
  const events=d.events.map((cue,i)=>({key:"FX"+(i+1),cue}));
  const base=read("data").find(r=>r.pass&&r.job.direction==="forward"&&
      r.job.difficulty==="sport"&&r.job.variant==="circuit");
  const details=base?.data;
  const faults=Object.entries(checks).flatMap(([suite,g])=>g.errors.map(error=>({suite,...error})));
  for(const problem of faults)errors.push({trackId:id,...problem});
  const epochs=read("drives").filter(r=>r.ok&&r.difficulty==="sport"&&r.variant==="circuit"&&
    r.mode==="trial"&&!r.block.includes("-")).map(r=>({line:r.path,direction:r.direction,
      seconds:r.seconds,tick:r.observations[0].tick,edge:r.observations[0].edge,speed:r.observations[0].speed,
      room:r.observations[0].room,minMargin:r.clearance,resets:r.resets}));
  const ledger={trackId:id,originalIndex:t.index,name:t.name,designRegionId:d.region,
    headliner:caption.monument,mesh:id+"/H01",heightM:details?.heroHeight,
    zones:caption.zones.map((label,i)=>({id:d.zones[i],label})),water:d.water,mechanic:d.mechanic,
    alternative:{description:caption.branch,splitPct:d.split,mergePct:d.merge,side:d.side,
      passage:d.passage,alternating:d.alternating,secret:d.secret},sprint:d.sprint,events,
    fromExtendedPlan:t.index<19||t.index>=82,lengthM:details?.length,branchM:details?.detourMetres,
    layout:read("drives").find(r=>r.signature)?.signature?.split("/").slice(1,4).map(Number),
    nearest,placements:base?relative(root,join(E.folder(tags.data),base.placements)):null,
    placementStatistics,catalogue:assets.map(m=>m.canonicalAssetId),checks,measured:byId,epochs,
    errors:faults,pending,automated:pending.length===0?"passed":"pending"};
  record.push(ledger);
  const paths=["start","webgl","canvas"].map(name=>{
    const f=checks[name].shots.find(img=>E.local(join(E.folder(tags[name]),"frames"),img.first));
    return f&&"["+name+"](../"+tags[name]+"/frames/"+f.first+")";
  });
  links[id]=paths.filter(Boolean).join(" ");
}
const tally=k=>record.reduce((sum,r)=>sum+r.checks[k].passed,0);
const completed=record.filter(r=>!r.pending.length);
const regions=R.venues.regions.filter(id=>completed.filter(t=>t.designRegionId===id).length===5);
const status={
  created:new Date().toISOString(),head:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),
  revision,seed:options.seed,sourceTags:tags,manifests,tracks:record.length,automated:completed.length,regions,
  passed:Object.fromEntries(Object.keys(record[0].checks).map(k=>[k,tally(k)])),
  placementTotals,evidenceErrors:errors.length,comparisonPairs:allPairs.size,comparisonsAccepted:compared,
  timed:timings&&{complete:timings.complete,paired:timings.paired,trial:timings.trial,grid:timings.grid,
    failed:timings.failed.length,missing:timings.missing.length,repeatErrors:timings.instability.length},
  inventory:inventory?.counts,performance:heat&&{device:heat.host,profile:heat.settings,summary:heat.summary},
  android:android&&{kind:android.kind,built:android.built,launched:android.launched,verified:android.verified,
    webView:android.webView,model:android["ro.product.model"],measurements:android.measurements},
  fieldTest:{humanRecognition:null,phoneThermal:null},
};
const total=record.length;
const lines=[
  "# Проверка "+total+" исходных трасс",
  "",
  "Дата формирования "+status.created+". Состояние рабочей копии определяется по журналу каждого прогона в [summary.json](summary.json).",
  "",
  "Полный комплект автоматических доказательств есть для "+completed.length+" из "+total+" карт и "+regions.length+" из 20 тем. "+
    "Отдельный тест узнаваемости с людьми и температурные измерения на реальном телефоне этим отчётом не подтверждаются.",
  "",
  "F и R показывают число успешных прямых и обратных заездов, без повторных контрольных проездов предыдущей темы. "+
    "Время сэкономлено на участке от развилки до слияния в заезде на время. Приведена медиана в секундах. Сосед вычислен по суммарному расстоянию между признаками. "+
    "В [status.jsonl](status.jsonl) есть отдельные оценки геометрии, темпа и силуэта. Проценты даны от прямого старта.",
  "",
  "| № | ID и тема | Ориентир | Смена зон | Рукав | Эпизоды | F / R | Выигрыш B, с | Повторы | Сессии | Сосед | Кадры | Не завершено |",
  "|---:|---|---|---|---|---|---:|---:|---:|---:|---|---|---|",
];
for(const r of record){
  const pair=r.nearest?.distance;
  const c=r.checks,a=r.alternative;
  const ratio=x=>x.passed+"/"+x.expected;
  lines.push("| "+[r.originalIndex+1,r.trackId+" · "+r.designRegionId,r.headliner,r.zones.map(z=>z.label).join(" → "),
    a.description+" "+a.splitPct+"–"+a.mergePct+"%",r.events.map(e=>e.cue).join(", "),
    c.drives.forward+" / "+c.drives.reverse,r.measured?.trial.medianReachSaving?.toFixed(2)??"—",
    ratio(c.archive),ratio(c.sessions),pair?pair.id+" ("+pair.score.toFixed(3)+")":"—",links[r.trackId]||"—",
    r.pending.join(", ")||"—"].join(" | ")+" |");
}
mkdirSync(dir,{recursive:true});
function save(name,text) {
  const dest=join(dir,name);
  writeFileSync(dest+".part",text);
  renameSync(dest+".part",dest);
}
save("CATALOG.md",lines.join("\n")+"\n");
save("status.jsonl",record.map(row=>JSON.stringify(row)+"\n").join(""));
save("issues.json",JSON.stringify(errors,null,2)+"\n");
save("summary.json",JSON.stringify(status,null,2)+"\n");
console.log({catalogue:relative(root,dir),tracks:total,regions:regions.length,automatic:completed.length,
  passed:status.passed,errors:errors.length,pairs:allPairs.size,first:errors.slice(0,4)});
if(arg.strict&&(!timings?.complete||!compared||completed.length!==100||regions.length!==20))process.exitCode=1;
