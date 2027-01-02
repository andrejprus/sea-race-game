#!/usr/bin/env node
// Produce equal-size, unlabelled evidence sheets. Rows and original frame
// names live only in the accompanying data file, not in the visible image.
import {contact} from "./contact.mjs";
import {existsSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {R,pilots,byRegion,root} from "./runtime.mjs";
const [tag,ids="pilots",slots="intro,grid,three",direction="forward",width="352",output,path="auto"]=process.argv.slice(2);
if(![tag,output??"grid",direction,path].every(x=>/^[\w-]+$/.test(x))||!Number.isInteger(+width)||width<64||width>2048)
  throw Error("Bad sheet options");
const folder=root+"tests/voyage/runs/"+tag+"/frames/";
const records=readFileSync(folder+"index.jsonl","utf8").trim().split("\n").map(x=>JSON.parse(x));
const labels=slots.split(",");
const groups=ids==="all"?R.venues.regions:[ids];
for(const group of groups) {
  const keys=group==="pilots"?pilots:R.venues.regions.includes(group)?byRegion(group):group.split(",");
  const names=[];
  for(const key of keys) {
    const row=records.find(o=>o.trackId===key&&o.path===path&&o.direction===direction);
    if(!row)throw Error("Missing row "+key+" / "+direction+" / "+path);
    for(const label of labels) {
      const {file,crop}=row.frames.find(f=>f.label===label)??{};
      if(!file||!existsSync(folder+file))throw Error("Missing frame "+key+" / "+label);
      names.push(crop?{file,crop}:file);
    }
  }
  mkdirSync(folder+"sheets",{recursive:true});
  const name=folder+"sheets/"+(output??group.replaceAll(",","-"))+"-"+direction+"-"+path;
  contact(names.map(n=>typeof n==="string"?folder+n:{file:folder+n.file,crop:n.crop}),width,labels.length,keys.length,name+".jpg");
  writeFileSync(name+".json",JSON.stringify({tag,keys,slots:labels,names}));
  console.log(name+".jpg");
}
