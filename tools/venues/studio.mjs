import {readFileSync,writeFileSync} from "node:fs";
import {R,root,series,sources} from "./runtime.mjs";
await import("./edit.js");

const path=root+"tools/venues/scripts.js";
const text='"use strict";\n\n// node tools/venues/studio.mjs --sync\n' +
  'for (const path of [\n'+sources.map(x=>'  "'+x+'",\n').join('')+
  ']) document.write(\'<script defer src="../../\'+path+\'"></script>\');\n';
if(process.argv.includes("--sync"))writeFileSync(path,text);
if(readFileSync(path,"utf8")!==text)throw Error("Update the studio loader with --sync");
for(const {id} of series)R.venueEdits.apply(R.venueEdits.load(id));
R.venueEdits.clear();
console.log(sources.length+" game scripts, "+series.length+" editable tracks");
