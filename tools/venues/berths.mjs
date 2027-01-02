#!/usr/bin/env node
// Offline placement editor for compressed or expanded courses. Derive alternate
// sight lines from the real launch tangent. Parameters stored with the art
// are angle (deg), range (m), offset from H01 (% of the complete circuit).
import {R as S,byRegion} from "./runtime.mjs";
import {writeFileSync} from "node:fs";
const out=process.argv[2]||"tests/voyage/design/berths.js";
// Inspect the primary placement, including when rebuilding an existing set.
S.berths={};
const keys=Object.keys(S.difficulty.names);
function fallback(t,spec) {
  const d=t.venue,k=d.side,origin=t.canonical(0),L=t.length;
  const r=spec.radius, at=(d.split+d.merge)*.005*L;
  const envelope=[];
  const point=(p,s)=>envelope.push([p.x,p.z,(s+r+.5)**2]);
  for(let i=0;i<L;i+=2)point(t.canonical(i),t.waterWidth);
  for(let i=0;i<t.branchTable.length;i+=4) {
    const q=t.branch.split+t.branch.span*i/(t.branchTable.length-1);
    point(t.branchTable[i],Math.max(39,t.widthAt(q,"B")+30));
  }
  const bank=[];
  for(let i=-12;i<=12;i++) {
    const q=at+L*i*.0025;
    const u=(q-d.split*L*.01)/t.branch.span;
    const a=t.branchTable[Math.round(u*(t.branchTable.length-1))];
    bank.push({...t.canonical(q),offset:i*.25,edge:Math.abs(a.offset)+39+r+d.gap});
  }
  const delta=t.sprint?null:d.span&&t.canonical(d.span[0]*t.length);
  const mid=t.canonical(at);
  const h=t.plan.anchors.find(x=>x.stableId===d.id+"/H01");
  const sign=(h.pose.x-origin.x)*origin.rx+(h.pose.z-origin.z)*origin.rz;
  function angle(start) {
    const dx=h.pose.x-start.x,dz=h.pose.z-start.z;
    return k*Math.atan2(dx*start.rx+dz*start.rz,dx*start.fx+dz*start.fz)*180/Math.PI;
  }
  if(sign*k>0&&angle(origin)<=40.25&&(!delta||angle(delta)<41.5)&&(!h.reason||h.reason.extraMetres<50))return null;
  let best=null, cost=Infinity;
  for(let deg=14;deg<=39;deg+=1) {
    const rad=deg*Math.PI/180, s=k*Math.sin(rad),f=Math.cos(rad);
    const rx=origin.rx*s+origin.fx*f,rz=origin.rz*s+origin.fz*f;
    for(let dist=125;dist<=640;dist+=1) {
      const x=origin.x+rx*dist,z=origin.z+rz*dist;
      if(envelope.some(e=>(e[0]-x)**2+(e[1]-z)**2<e[2])) continue;
      const diff=Math.hypot(x-mid.x,z-mid.z);
      let view=0;
      if(delta) {
        const dx=x-delta.x,dz=z-delta.z;
        const alpha=Math.atan2(k*(dx*delta.rx+dz*delta.rz),dx*delta.fx+dz*delta.fz)*180/Math.PI;
        view=Math.abs(alpha-27)*1.5+Math.max(0,Math.abs(alpha)-36)*5;
      }
      const move=Math.hypot(x-h.pose.x,z-h.pose.z);
      const price=Math.abs(deg-29)*3.1+diff*.2+view+
        (angle(origin)>0&&angle(origin)<=54 && !h.reason?move:0)+
        .21*dist+Math.max(0,dist-385)*1.15;
      if(price>=cost) continue;
      for(const p of bank) {
        const side=((x-p.x)*p.rx+(z-p.z)*p.rz)*k;
        const along=Math.abs((x-p.x)*p.fx+(z-p.z)*p.fz);
        const score=price+Math.abs(p.offset)*7+along*.36+Math.max(0,p.edge-side)*.82+
          (side<0?140:0);
        if(score>=cost)continue;
        best=[deg,dist,p.offset];cost=score;
      }
    }
  }
  if(!best)throw Error("No viable secondary site for "+t.id);
  return best;
}
const entries=[];
let count=0,max=0;
for(const region of S.venues.regions)for(const id of byRegion(region)) {
  const v=keys.map(l=>fallback(S.createTrack(S.tracks.findIndex(t=>t.id===id),false,l),S.monuments.specs[id]));
  if(!v.some(Boolean))continue;
  for(const a of v)if(a){count++;max=Math.max(max,a[1]);}
  const byName=Object.fromEntries(keys.map((k,i)=>[k,v[i]]).filter(x=>x[1]));
  entries.push("  "+(id+":").padEnd(14)+JSON.stringify(byName)+",");
}
writeFileSync(out,'"use strict";\n\n// Additional H01 sites on another bearing when the normal intersects\n'+
  '// the other shore or misses the starting field of view. Each site is bearing\n'+
  '// towards the branch (deg), distance from the grid (m), H01 shift (%).\n'+
  'SeaRace.berths=Object.freeze({\n'+entries.join("\n")+'\n});\n');
console.log(entries.length,"rows",count,"stations",max,"m");
