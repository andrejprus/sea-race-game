import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Worker } from "node:worker_threads";
import { play } from "./browser.mjs";
import { driver } from "./driving.mjs";
import { sources } from "./runtime.mjs";

// A UI-free document uses the same deferred classic scripts as the editor.
// Reuse this page for the whole run: loading a later revision half way
// through a matrix would make a replay or a comparison impossible to audit.
async function createPage(browser) {
  const page=await browser.newPage({offline:true,serviceWorkers:"block"});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  page.on("requestfailed",r=>errors.push(r.url()));
  await page.goto(new URL("probe.html",import.meta.url).href,{timeout:120000});
  const loaded=await page.evaluate(()=>[...document.scripts].filter(s=>s.defer).map(s=>s.getAttribute("src").slice(6)));
  assert.deepEqual(loaded,sources,"Run node tools/venues/studio.mjs --sync");
  if(process.env.VENUE_PATCH) {
    await page.addScriptTag({url:new URL("edit.js",import.meta.url).href});
    await page.evaluate(p=>SeaRace.venueEdits.apply(p),JSON.parse(readFileSync(process.env.VENUE_PATCH,"utf8")));
  }
  await page.addScriptTag({content:driver()});
  return async job=>{
    if(errors.length)throw Error(errors.join("\n"));
    return page.evaluate(job=>{
      try { return runVenue(job); }
      catch(e) { return {...job,ok:false,reason:e.stack}; }
    },job);
  };
}
export async function crew(size,chromium) {
  if(chromium){
    assert(!process.env.VENUE_PROPOSALS,"Use the node runner for raw cage proposals");
    const browser=await play();
    try {
      const runners=await Promise.all(Array.from({length:size},()=>createPage(browser)));
      return {backend:"Chromium "+browser.version(),runners,close:()=>browser.close()};
    }catch(error){await browser.close();throw error;}
  }
  const workers=Array.from({length:size},()=>new Worker(new URL("./driving.mjs",import.meta.url)));
  const runners=workers.map(w=>job=>new Promise((resolve,reject)=>{
    const failed=err=>{w.removeListener("message",success);reject(err);};
    const success=row=>{w.removeListener("error",failed);resolve(row);};
    w.once("error",failed);w.once("message",success);w.postMessage(job);
  }));
  return {backend:"Node "+process.version,runners,close:()=>Promise.all(workers.map(w=>w.terminate()))};
}
