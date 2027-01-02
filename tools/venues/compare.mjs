#!/usr/bin/env node
// Compare whole laps, with the same multi-view observations used by the
// unlabelled contact sheets. Similarity prioritises manual inspection.
import {R,root,round,series} from "./runtime.mjs";
import {existsSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {parseArgs} from "node:util";
import {fileURLToPath} from "node:url";
import {resolve,join} from "node:path";
const n=160;
const cap=x=>Math.min(1,Math.max(0,x));
const rms=(a,b)=>Math.sqrt(a.reduce((q,x,i)=>q+(x-b[i])**2,0)/a.length);

export function normalize(points) {
  const size=points.length;
  const x=new Float64Array(2*size),z=new Float64Array(2*size);
  let u=0,v=0,inertia=0;
  for(const p of points){u+=p.x;v+=p.z;}
  for(let i=0;i<size;i++){
    const p=points[i];
    x[i]=p.x-u/size;z[i]=p.z-v/size;
    inertia+=x[i]**2+z[i]**2;
  }
  if(!(inertia>1e-10))throw Error("Invalid outline");
  const scale=1/Math.sqrt(inertia);
  for(let i=0;i<size;i++){
    x[i+size]=x[i]*=scale;z[i+size]=z[i]*=scale;
  }
  return {x,z,size};
}
// Complex cross correlation gives the optimal rotation in closed form.
// Test every start and both directions, interpolating the final sub-sample
// in the neighbourhood of the maximum. Keep the mirror score separate.
export function align(a,b) {
  const {size:m,x,z}=a;
  if(m!==b.size)throw Error("Sample count mismatch");
  let best=-1,reflection=-1,offset=0,sign=1,angle=0;
  for(let dir=1;dir>=-1;dir-=2)for(let k=0;k<m;k++){
    let xx=0,xz=0,zx=0,zz=0;
    for(let i=0,j=k+(dir<0?m:0);i<m;i++,j+=dir) {
      const u=b.x[j],v=b.z[j];
      xx+=x[i]*u;zz+=z[i]*v;xz+=x[i]*v;zx+=z[i]*u;
    }
    const real=xx+zz,im=zx-xz;
    const match=Math.hypot(real,im);
    if(match>best){best=match;offset=k;sign=dir;angle=Math.atan2(im,real);}
    reflection=Math.max(reflection,Math.hypot(xx-zz,zx+xz));
  }
  const refine=shift=>{
    const f=shift-Math.floor(shift);
    const k=(m+Math.floor(shift))%m;
    let real=0,im=0,len=0;
    for(let i=0;i<m;i++) {
      const j=(k+i*sign+m)%m;
      const bx=b.x[j]*(1-f)+b.x[j+1]*f,bz=b.z[j]*(1-f)+b.z[j+1]*f;
      real+=x[i]*bx+z[i]*bz;im+=z[i]*bx-x[i]*bz;len+=bx*bx+bz*bz;
    }
    return [Math.hypot(real,im)/Math.sqrt(len),Math.atan2(im,real)];
  };
  let fine=offset;
  for(let h=.5;h>.006;h*=.5) {
    const center=fine;
    for(const trial of [center-h,center+h]) {
      const [match,yaw]=refine(trial);
      if(match>best){fine=trial;best=match;angle=yaw;}
    }
  }
  return {contour:Math.sqrt(Math.max(0,2-2*best)),mirrored:Math.sqrt(Math.max(0,2-2*reflection)),
    angle,sign,shift:(fine+m)%m/m,index:offset};
}

function descriptor(index,pixels) {
  const t=R.createTrack(index,false,"sport"),b=t.branch,p=t.plan,L=t.length;
  const a=p.alternatives[0],pass=p.runtime.passage;
  const route=Array.from({length:n},(_,i)=>t.path(i*L/n));
  const k=route.map(p=>p.curvature*L),w=route.map((_,i)=>t.widthAt(i*L/n)),y=route.map((_,i)=>t.stillLevel(i*L/n));
  const form=Array.from({length:48},(_,i)=>{
    const q=b.split+i*b.span/47,main=t.path(q),alt=t.routePath("B",q);
    return [Math.hypot(alt.x-main.x,alt.z-main.z)/L,alt.curvature*b.length/30,t.widthAt(q,"B")/15];
  }).flat();
  const geometry=[b.split/L,b.merge/L,b.length/L,b.span/L,b.length/b.span,
    b.side*.12,b.clearance*.008,pass.from,pass.to,+a.alternating*.27,+a.secret*.3,
    +t.venue.sprint*.12,pass.overhead?.2:0];
  const events=[];
  function add(at,kind,side=0){events.push({f:at/L,kind,side:Math.sign(side)});}
  add(a.approach,"sign",b.side);
  add(b.split,"choose",b.side);add(b.merge,"merge",b.side);
  for(const hit of p.anchors) {
    if(hit.layer==="trigger")add(hit.progress,hit.animation,hit.side);
    if(hit.stableId.includes("/HAZ."))add(hit.progress,"avoid",hit.side);
    if(hit.stableId.includes("/B.RMP."))add(hit.progress,"launch",hit.side);
    if(hit.stableId.includes("/RMP."))add(hit.progress,"jump",hit.side);
    if(hit.layer==="traffic")add(hit.progress,hit.animation,hit.side);
  }
  for(const e of p.events)add(e.trigger,"scene");
  events.sort((a,b)=>a.f-b.f||a.kind.localeCompare(b.kind));
  const cover=pass.rows.reduce((q,r)=>q+Number(pass.overhead&&r.core&&!r.window&&r.fraction>=pass.from&&r.fraction<=pass.to),0);
  const ceilingSeconds=cover/pass.rows.length*b.length/22;
  return {id:t.id,normalized:normalize(route),k,w,y,L,form,geometry,events,ceilingSeconds,
    mechanic:t.venue.mechanic,style:pass.style,water:t.venue.water,pixels};
}
function rhythm(a,b) {
  // Edit distance between the ordered riding decisions, retaining the cost
  // of a shared move at a different station or on the other side.
  let line=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=0;i<a.length;i++){
    const next=[i+1];
    for(let j=0;j<b.length;j++){
      const cost=Math.min(1.7,Math.abs(a[i].f-b[j].f)*4.7+Number(a[i].kind!==b[j].kind)*.82+
        Number(a[i].side!==b[j].side)*.32);
      next.push(Math.min(line[j+1]+1,next[j]+1,line[j]+cost));
    }
    line=next;
  }
  return cap(line.at(-1)/Math.max(a.length,b.length));
}

function measure(a,b) {
  const m=align(a.normalized,b.normalized);
  let curv=0,width=0,elevation=0;
  for(let i=0;i<n;i++) {
    const j=(m.index+i*m.sign+n)%n;
    curv+=(a.k[i]-b.k[j]*m.sign)**2;
    width+=(a.w[i]-b.w[j])**2;
    elevation+=(a.y[i]-b.y[j])**2;
  }
  delete m.index;
  m.curvature=Math.sqrt(curv/n);m.widthM=Math.sqrt(width/n);
  m.elevationM=Math.sqrt(elevation/n);
  m.coverSeconds=Math.abs(a.ceilingSeconds-b.ceilingSeconds);
  m.branch=rms(a.form,b.form);m.graph=rms(a.geometry,b.geometry);
  m.decisions=rhythm(a.events,b.events);
  m.sameMechanic=a.mechanic===b.mechanic;m.samePassage=a.style===b.style;
  m.scale=Math.abs(a.L-b.L)/Math.max(a.L,b.L);
  // Expose individual distances alongside the prioritisation score.
  m.driving=.26*cap(m.contour/.31)+.17*cap(m.curvature/14)+.16*cap(m.graph/.22)+
    .08*cap(m.widthM/5)+.10*cap(m.branch/.21)+.12*m.decisions+.06*!m.sameMechanic+
    .025*cap(m.elevationM/2)+.025*cap(m.coverSeconds/7);
  m.distance=m.driving;
  if(a.pixels&&b.pixels){
    const scenes=a.pixels.map((p,i)=>imageDifference(p,b.pixels[i]));
    for(const key of ["silhouette","luma","horizon"])m[key]=scenes.reduce((s,w)=>s+w[key],0)/scenes.length;
    m.distance=m.driving*.52+m.silhouette*.26+m.luma*.13+m.horizon*.09;
  }
  const warn=m.contour<.021&&m.decisions<.15;
  return {a:a.id,b:b.id,...Object.fromEntries(Object.entries(m).map(([k,v])=>[k,typeof v==="number"?round(v,6):v])),warn};
}

function imageDifference(a,b){
  const n=a.length/2.5;
  if(n!==72*48||b.length!==a.length)throw Error("Invalid luma dimensions");
  let union=0,overlap=0,tone=0,horizon=0;
  for(let i=0;i<n;i++) {
    union+=Math.max(a[i],b[i]);overlap+=Math.min(a[i],b[i]);
    tone+=Math.abs(a[n+i]-b[n+i]);
  }
  for(let i=2*n;i<a.length;i++)horizon+=(a[i]-b[i])**2;
  if(!union)throw Error("Empty silhouette");
  return {silhouette:1-overlap/union,luma:tone/union,horizon:Math.sqrt(horizon/(n/2))/255};
}
function frames(folder) {
  const rows=readFileSync(join(folder,"index.jsonl"),"utf8").trim().split("\n").map(s=>JSON.parse(s));
  const result={};
  let condition="";
  for(const row of rows) {
    if(row.direction!=="forward"||row.variant!=="circuit"||row.difficulty!=="sport")continue;
    const key=[row.weather,row.mode,row.vehicle,row.seed,row.profile,row.canvas,row.reduced,row.shots].join("/");
    if(condition&&condition!==key)throw Error("Inconsistent start captures");
    condition=key;
    if(result[row.trackId])throw Error("Duplicate view "+row.trackId);
    result[row.trackId]=["intro","grid","lead","three"].map(label=>{
      const view=row.frames.find(f=>f.label===label);
      if(!view?.gray||view.target!==row.trackId+"/H01"||!view.core)throw Error("Missing "+row.trackId+"/"+label);
      return readFileSync(join(folder,view.gray.file));
    });
  }
  if(Object.keys(result).length!==100)throw Error("Need all 100 forward start views");
  return result;
}
// The in-game route inspector can highlight the most similar *driving*
// assignment offline even on machines without a graphics context.
function writePeers(nearest) {
  const lines=series.map(({id})=>"  "+(id+":").padEnd(14)+JSON.stringify(nearest[id].driving.id)+",");
  writeFileSync(join(root,"src/venues/peers.js"),[
    '"use strict";',"",
    "// Review the nearest course by driving profile. Refresh with",
    "// node tools/venues/compare.mjs --geometry --peers after editing a layout.",
    "SeaRace.venuePairs=Object.freeze({", ...lines, "});","",
  ].join("\n"));
}
function suite(tag,geometry,peers) {
  if(!/^[a-zA-Z0-9_-]+$/.test(tag))throw Error("Invalid tag");
  const dir=root+"tests/voyage/runs/"+tag;
  const pixels=geometry?null:frames(dir+"/frames");
  const vector=series.map(({id},index)=>descriptor(index,pixels?.[id]));
  const pairs=[];
  for(const [i,x] of vector.entries())for(let j=i+1;j<vector.length;j++)pairs.push(measure(x,vector[j]));
  const keys=geometry?["distance","contour","decisions","mirrored","graph","driving"]:
    ["distance","contour","decisions","mirrored","graph","driving","silhouette","luma","horizon"];
  const nearest={},worst={};
  for(const x of vector)nearest[x.id]={};
  for(const key of keys){
    pairs.sort((a,b)=>a[key]-b[key]);
    worst[key]=pairs.slice(0,12).map(p=>[p.a,p.b,p[key]]);
    for(const row of pairs)for(const [a,b] of [[row.a,row.b],[row.b,row.a]])
      nearest[a][key]??={id:b,score:row[key]};
  }
  const violations=pairs.filter(r=>r.warn);
  if(pairs.length!==4950)throw Error("Incomplete comparison matrix");
  mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,"pairs.json"),JSON.stringify({tag,geometry,nearest,worst,violations,pairs}));
  for(const k of keys)console.log(k,worst[k].slice(0,3).map(p=>p.join("/")).join(", "));
  console.log(pairs.length,"pairs",violations.length,"possible duplicates");
  if(violations.length)process.exitCode=1;
  else if(peers)writePeers(nearest);
}
if(resolve(process.argv[1]??"")===fileURLToPath(import.meta.url)){
  const {values}=parseArgs({options:{tag:{type:"string"},geometry:{type:"boolean"},peers:{type:"boolean"}}});
  suite(values.tag??"preview",!!values.geometry,!!values.peers);
}
