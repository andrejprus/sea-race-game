import {createRequire} from "node:module";
import {homedir} from "node:os";
import {join,resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {existsSync} from "node:fs";

// The browser is an optional dependency of the developer tools only.
export async function play() {
  const local=createRequire(import.meta.url);
  const preferred=process.env.VENUE_PLAYWRIGHT;
  const cached=join(homedir(),".cache/flappybirds-tools/node_modules/playwright");
  let pw;
  try {pw=local(preferred?resolve(preferred):"playwright");}
  catch (err) {
    if(preferred||!existsSync(cached))throw err;
    pw=local(cached);
  }
  return pw.chromium.launch({channel:"chromium",timeout:120000});
}
export async function game(browser,{canvas,width,height}) {
  const context=await browser.newContext({viewport:{width,height},offline:true,serviceWorkers:"block"});
  const page=await context.newPage(),issues=[];
  page.setDefaultTimeout(45000);
  page.on("pageerror",e=>issues.push(e.stack));
  page.on("console",m=>{if(m.type()==="error"||m.type()==="warning"&&/WebGL|Uncaught/.test(m.text()))issues.push(m.text());});
  page.on("requestfailed",r=>issues.push(r.url()+" "+r.failure()?.errorText));
  page.on("request",r=>{if(/^https?:/.test(r.url()))issues.push("Network access "+r.url());});
  if(canvas) await page.addInitScript(()=>{
    const real=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...args){return k==="webgl2"?null:real.call(this,k,...args);};
  });
  // Pin a real local cover without writing a history into the synthetic profile.
  await page.goto(pathToFileURL(resolve("index.html")).href+"?photo=1",{timeout:90000});
  await page.waitForFunction(()=>document.body.dataset.screen==="home");
  await page.evaluate(()=>{
    const render=SeaRace.Display.prototype.render;
    SeaRace.Display.prototype.render=function(frame,dt) {
      const cam=render.call(this,frame,dt);
      if(frame.mode==="preview") window.venueLab={frame,display:this,render:render.bind(this)};
      return cam;
    };
  });
  await page.locator('[data-action="trial"]:visible').first().click();
  await page.waitForFunction(()=>window.venueLab);
  const info=await page.evaluate(()=>{
    const d=venueLab.display,gl=d.backend.gl;
    const ext=gl?.getExtension("WEBGL_debug_renderer_info");
    d.render=()=>undefined;
    return {backend:d.name,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,
      agent:navigator.userAgent,screen:[innerWidth,innerHeight],dpi:devicePixelRatio};
  });
  const check=()=>{if(issues.length)throw Error(issues.slice(0,4).join("\n"));};
  check();
  if((info.backend==="WebGL 2")===canvas)throw Error("Wrong backend "+info.backend);
  return {page,context,info,check};
}
