#!/usr/bin/env node
// Compare paired start captures at the same tick, using an unobstructed
// strip of near water on both sides of the hull. Measurements are in
// displayed sRGB units, after exposure, haze and JPEG compression.
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {play} from "./browser.mjs";
import {folder,read,local} from "./evidence.mjs";
import {lines} from "./journal.mjs";
import assert from "node:assert/strict";

const tags=process.argv.slice(2);
assert(tags.length>=2,"node tools/venues/pigments.mjs WEBGL CANVAS [REFERENCE]");
const keys=["eye","aim","fov","yaw","tick","time","xyz","jump","velocityY","group","open","events",
  "progress","edge","lane","speed","clearance","w","h"];
const states=new Map();
async function panel(tag,page) {
  const dir=join(folder(tag),"frames"),device=read(join(dir,"device.json"));
  assert.equal(device.shots,"start");
  const {rows,trailing}=lines(join(dir,"index.jsonl"));
  assert(!trailing&&rows.length);
  const values={};
  let checked=0;
  for(const row of rows){
    if(!["mangrove","ice","delta","industrial","caldera"].includes(row.trackId))continue;
    assert.equal(row.variant,"circuit");
    assert.equal(row.weather,"clear");
    assert.equal(row.mode,"trial");
    for(const frame of row.frames){
      const key=[row.trackId,row.direction,frame.label].join("/");
      const state=[row.seed,row.difficulty,row.vehicle,row.kit,...keys.map(k=>frame[k])];
      if(tag===tags[0]){
        assert(!states.has(key),"Duplicate "+key);
        states.set(key,state);
      }else assert.deepEqual(state,states.get(key),key+" pose or simulation mismatch");
      ++checked;
      if(frame.label!=="three")continue;
      assert(frame.tick===360&&frame.core>0&&local(dir,frame.file),key+" not visible");
      const data=readFileSync(join(dir,frame.file)).toString("base64");
      const sample=await page.evaluate(async data=>{
        const blob=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
        const img=await createImageBitmap(new Blob([blob],{type:"image/jpeg"}));
        const {width:w,height:h}=img,ctx=new OffscreenCanvas(w,h).getContext("2d");
        ctx.drawImage(img,0,0);
        img.close();
        const raw=ctx.getImageData(0,0,w,h).data;
        const values=[[],[],[]],luma=[];
        for(let y=Math.ceil(.76*h);y<.94*h;y++)for(let x=Math.ceil(.1*w);x<.9*w;x++) {
          if(x>.39*w&&x<.61*w)continue;
          const i=4*(y*w+x);
          for(let k=0;k<3;k++)values[k].push(raw[i+k]);
          luma.push((54*raw[i]+183*raw[i+1]+19*raw[i+2])/256);
        }
        const ordered=a=>a.sort((x,y)=>x-y),q=(a,p)=>a[Math.floor(p*a.length)];
        ordered(luma);
        return {rgb:values.map(a=>q(ordered(a),.5)),p90p10:q(luma,.9)-q(luma,.1),pixels:luma.length};
      },data);
      assert(sample.p90p10>4,key+" flat near water");
      const zones=values[row.direction]??={};
      assert(!zones[row.trackId]);
      zones[row.trackId]=sample;
    }
  }
  assert.equal(checked,40);
  return {tag,device,checked,values};
}
const browser=await play();
try {
  const page=await browser.newPage({offline:true,serviceWorkers:"block"});
  const panels=[];
  for(const tag of tags) panels.push(await panel(tag,page));
  for(const [i,p] of panels.entries()){
    if(i>1)continue;
    assert(p.device.backend.startsWith(i?"Canvas":"WebGL"));
    for(const direction of ["forward","reverse"]){
      const {ice,mangrove,delta}=p.values[direction];
      const b=ice.rgb[2]-ice.rgb[1],g=mangrove.rgb[1]-mangrove.rgb[2];
      const separation=delta.rgb[2]-delta.rgb[1]+g;
      assert(separation>=15,p.tag+" "+direction+" flooded road vs river, blue-green gap "+separation);
      assert(b>8&&g>8,p.tag+" "+direction+" ice/river "+JSON.stringify([ice,mangrove]));
    }
  }
  console.log(JSON.stringify({poseCount:states.size,panels},null,2));
}finally{await browser.close();}
