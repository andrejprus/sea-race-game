// Orthographic contact sheets from the same metres sampled by the race.
import {R,series} from "./runtime.mjs";
import {play} from "./browser.mjs";
import {writeFileSync,mkdirSync} from "node:fs";
import {dirname} from "node:path";
const [output="tests/voyage/design/atlas",difficulty="sport",...selection]=process.argv.slice(2);
const list=selection.length?selection:series.map(o=>o.id);
const cols=Math.min(10,list.length),rows=Math.ceil(list.length/cols);
const W=158,H=154,side=W*cols,depth=H*rows;
let body='<svg xmlns="http://www.w3.org/2000/svg" width="'+side+'" height="'+depth+'" style="background:#09212e;font:12px system-ui">';
for(const [i,id] of list.entries()){
 const index=R.tracks.findIndex(t=>t.id===id);
 if(index<0) throw Error("Unknown track "+id);
 const t=R.createTrack(index,false,difficulty),b=t.branch;
 const main=Array.from({length:241},(_,j)=>t.path(t.length*j/240));
 const arm=Array.from({length:85},(_,j)=>t.routePath("B",b.split+b.span*j/84));
 const x=main.map(p=>p.x),z=main.map(p=>p.z);
 const dx=(Math.min(...x)+Math.max(...x))*.5,dz=(Math.min(...z)+Math.max(...z))*.5;
 const scale=Math.min(122/(Math.max(...x)-Math.min(...x)),110/(Math.max(...z)-Math.min(...z)));
 const point=p=>[(W*.5+(p.x-dx)*scale).toFixed(1),(H*.41-(p.z-dz)*scale).toFixed(1)];
 const dot=(p,r,c)=>{const [cx,cy]=point(p);return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+c+'"/>';};
 body+='<g transform="translate('+i%cols*W+' '+Math.floor(i/cols)*H+')"><rect x="1" y="1" width="'+(W-2)+'" height="'+(H-2)+'" fill="#103344"/>';
 for(const [pts,color,w] of [[main,"#bee0e5",3],[arm,"#5bd9b2",2.5]])body+='<polyline stroke="'+color+'" stroke-width="'+w+'" fill="none" points="'+pts.map(point).join(" ")+'"/>';
 body+=dot(main[0],4,"#fff");
 for(const p of t.ramps)body+=dot(p,2.4,"#f4a641");
 for(const a of t.plan.anchors.filter(a=>a.stableId.endsWith("/H01")))body+=dot(a.pose,3.8,"#ff7b78");
 body+='<text x="79" y="144" fill="#b9dae1" text-anchor="middle">'+(index+1)+' · '+id+' · '+Math.round(t.length)+'</text></g>';
}
body+='</svg>';
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output+".svg",body);
const browser=await play();
try {
 const page=await browser.newPage({viewport:{width:side,height:depth}});
 await page.setContent('<style>body{margin:0}</style>'+body);
 await page.screenshot({path:output+".png"});
}finally{await browser.close();}
