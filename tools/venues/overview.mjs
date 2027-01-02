#!/usr/bin/env node
// Tile a fixed moment without captions for anonymous side-by-side reviews.
// One row per theme pair by default. Write the key separately for the reviewer.
import {contact} from "./contact.mjs";
import {existsSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {R,byRegion,root,series} from "./runtime.mjs";
const [tag,direction="forward",label="intro",size="192",path="auto",order="region"]=process.argv.slice(2);
if(![tag,label,direction,path].every(s=>/^[\w-]+$/.test(s))||!Number.isInteger(+size)||size<64||size>512)
  throw Error("Bad overview arguments");
const dir=root+"tests/voyage/runs/"+tag+"/frames/";
const rows=readFileSync(dir+"index.jsonl","utf8").trim().split("\n").map(x=>JSON.parse(x));
const keys=order==="region"?R.venues.regions.flatMap(byRegion):series.map(o=>o.id);
const jobs=keys.map(key=>{
  const row=rows.find(o=>o.trackId===key&&o.path===path&&o.direction===direction);
  const name=row?.frames.find(f=>f.label===label)?.file;
  if(!name||!existsSync(dir+name))throw Error("Missing "+key+"/"+label);
  return name;
});
mkdirSync(dir+"sheets",{recursive:true});
const result=dir+"sheets/"+["atlas",direction,label,size,path].join("-");
contact(jobs.map(n=>dir+n),size,10,10,result+".jpg");
writeFileSync(result+".json",JSON.stringify({tag,keys,label,jobs}));
console.log(result+".jpg");
