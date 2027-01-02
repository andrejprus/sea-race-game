import {spawn,execFile,execFileSync} from "node:child_process";
import {promisify} from "node:util";
import {existsSync,writeFileSync,mkdirSync,readFileSync,mkdtempSync,openSync,closeSync,rmSync} from "node:fs";
import {once} from "node:events";
import {resolve,join} from "node:path";
import {tmpdir,homedir} from "node:os";
import {setTimeout as delay} from "node:timers/promises";
import {randomBytes} from "node:crypto";
import {instrument} from "./android-drive.mjs";

const sdk=process.env.ANDROID_HOME || join(homedir(),"Library/Android/sdk");
const adb=join(sdk,"platform-tools","adb");
const qa="dev.prus.searace.qa",activity=qa+"/dev.prus.searace.GameActivity";
const execute=promisify(execFile);
const env={...process.env,ANDROID_HOME:sdk,ANDROID_SDK_ROOT:sdk};
const jdk=join(homedir(),"brew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home");
if (!env.JAVA_HOME && existsSync(jdk)) env.JAVA_HOME=jdk;
const command=async(binary,args,timeout=45000,encoding="utf8")=>{
  const {stdout}=await execute(binary,args,{encoding,env,timeout,maxBuffer:16000000});
  return encoding?stdout.trim():stdout;
};
async function waitFor(fn,timeout=60000) {
  const end=Date.now()+timeout;
  let error;
  while(Date.now()<end) {
    try {const value=await fn();if(value)return value;}
    catch(e){if(e.fatal)throw e;error=e;}
    await delay(400);
  }
  throw Error("Timeout in "+String(fn).slice(0,170)+(error?": "+error.message:""));
}

// A throwaway private AVD. Do not boot, reset or snapshot a user's existing AVD.
async function emulator(dir,services,device) {
  const image=process.env.VENUE_ANDROID_IMAGE??"system-images;android-35;google_apis;arm64-v8a";
  const name="venue"+randomBytes(5).toString("hex");
  const home=mkdtempSync(join(tmpdir(),"sea-qa-"));
  const local={...env,ANDROID_AVD_HOME:home};
  services.push(()=>rmSync(home,{recursive:true,force:true}));
  const android=join(sdk,"cmdline-tools/latest/bin/avdmanager");
  const log=openSync(join(dir,"emulator.log"),"w");
  try{
    execFileSync(android,["create","avd","-n",name,"-k",image,"--device","pixel_4"],
      {input:"no\n",env:local,timeout:60000,stdio:["pipe",log,log]});
    const config=join(home,name+".avd/config.ini");
    const replace={"hw.lcd.height":1280,"hw.lcd.width":720,"hw.lcd.density":320,
      "hw.cpu.ncore":4,"hw.ramSize":2560,"hw.keyboard":"yes","hw.gpu.enabled":"yes",
      "hw.camera.back":"none","hw.camera.front":"none","hw.audioInput":"no",
      "disk.dataPartition.size":"2048M","showDeviceFrame":"no"};
    const keep=readFileSync(config,"utf8").split("\n").filter(l=>!(l.split("=")[0].trim() in replace));
    writeFileSync(config,[...keep,...Object.entries(replace).map(([k,v])=>k+"="+v),""].join("\n"));
    let port=5572;
    while(device.devices.includes("emulator-"+port))port+=2;
    if(port>5678)throw Error("No free emulator port");
    const gpu=process.env.VENUE_ANDROID_GPU||"host";
    const processAvd=spawn(join(sdk,"emulator/emulator"),
      ["-avd",name,"-port",String(port),"-no-window","-no-boot-anim","-no-snapshot","-gpu",gpu,
        "-no-metrics","-no-audio","-no-sim","-no-location-ui","-no-passive-gps"],
      {stdio:["ignore",log,log],env:local});
    const stop=once(processAvd,"exit");
    services.push(async()=>{
      if(processAvd.exitCode==null)processAvd.kill("SIGTERM");
      if(!await Promise.race([stop.then(()=>true),delay(20000,false,{ref:false})])) {
        processAvd.kill("SIGKILL");await stop;
      }
    });
    device.kind="emulator";device.image=image;device.gpu=gpu;
    device.serial="emulator-"+port;
    const run=(...args)=>command(adb,["-s",device.serial,...args],8000);
    await waitFor(async()=>{
      if(processAvd.exitCode!=null)throw Object.assign(Error("Emulator exited. See "+dir+"/emulator.log"),{fatal:true});
      if(!/^1/.test(await run("shell","getprop","sys.boot_completed")))return false;
      if((await run("emu","avd","name")).split(/\r?\n/)[0]!==name)
        throw Object.assign(Error("Unexpected AVD identity"),{fatal:true});
      return true;
    },220000);
    await run("shell","input","keyevent","KEYCODE_WAKEUP");
    await run("shell","wm","dismiss-keyguard");
    // Suppress the system's first-use overlay in the disposable AVD only.
    await run("shell","settings","put","secure","immersive_mode_confirmations","confirmed");
  } finally { closeSync(log); }
}

export async function run(options) {
  const dir=resolve(options.out,"android");mkdirSync(dir,{recursive:true});
  const device={kind:"unverified",built:false,installed:false,launched:false,verified:false};
  const services=[];
  const log=()=>writeFileSync(join(dir,"status.json"),JSON.stringify(device,null,2));
  try {
    let path=options.apkFile;
    if(!path) {
      const file=openSync(join(dir,"build.log"),"w");
      try {execFileSync("python3",["tools/android.py","--debug","--debug-dir",dir,"1"],{
        env,timeout:240000,stdio:["ignore",file,file]});}
      finally {closeSync(file);}
      path=readFileSync(join(dir,"build.log"),"utf8").trim().split("\n").at(-1);
    }
    const apk=resolve(path);
    if(!apk.endsWith("-debug.apk")||!apk.startsWith(resolve("tests")+"/"))throw Error("Isolated debug APK required");
    const badging=await command(join(sdk,"build-tools/36.0.0/aapt2"),["dump","badging",apk]);
    if(!badging.includes("name='"+qa+"'")||!badging.includes("application-debuggable")||
      badging.includes("android.permission.")||!badging.includes("dev.prus.searace.GameActivity"))
      throw Error("This is not the offline QA package");
    device.apk=path;device.built=true;log();
    device.devices=(await command(adb,["devices","-l"])).split("\n").slice(1).map(l=>l.split(/\s/)[0]).filter(Boolean);
    console.log("QA APK built and audited",apk,"connected",device.devices.length);
    if(options.emulator)await emulator(dir,services,device);
    else if(options.device) {
      if(!device.devices.includes(options.device))throw Error("Requested test device absent");
      device.serial=options.device;device.kind=device.serial.startsWith("emulator-")?"emulator":"device";
    } else {
      device.blocker="Build only. Use --emulator or specify an attached test device with --device SERIAL.";
      console.log(device.blocker);return;
    }
    const run=(...args)=>command(adb,["-s",device.serial,...args],90000);
    const shell=(...args)=>run("shell",...args);
    for(const key of ["ro.product.model","ro.soc.model","ro.hardware","ro.board.platform","ro.build.version.sdk"])
      device[key]=await shell("getprop",key);
    device.wm=await shell("wm","size");
    device.webView=(await shell("dumpsys","webviewupdate")).split("\n").find(l=>/Current WebView package/.test(l))?.trim();
    if((await shell("pm","list","packages",qa)).split("\n").includes("package:"+qa))
      throw Error("QA package already exists, leaving that installation intact");
    if(!(await run("install","-t",apk)).includes("Success"))throw Error("Install failed");
    device.installed=true;log();
    device.launch=await shell("am","start","-W","-n",activity);
    device.launched=device.launch.includes("Status: ok");log();
    console.log(device.webView,device.wm,device.launch);
    const pid=await waitFor(()=>shell("pidof",qa));
    if(!/^\d+$/.test(pid))throw Error("Invalid app PID");
    const port=await run("forward","tcp:0","localabstract:webview_devtools_remote_"+pid);
    if(!/^\d+$/.test(port))throw Error("Invalid WebView debug port");
    services.push(()=>run("forward","--remove","tcp:"+port));
    const page=await waitFor(async()=>{
      const list=await (await fetch("http://127.0.0.1:"+port+"/json/list",{signal:AbortSignal.timeout(5000)})).json();
      return list.find(item=>item.url==="https://appassets.androidplatform.net/index.html?debug=1" &&
        item.title && item.title!==item.url);
    });
    const websocket=new URL(page.webSocketDebuggerUrl);
    const ws=new WebSocket("ws://127.0.0.1:"+port+websocket.pathname);
    services.push(()=>ws.close());
    await once(ws,"open");
    let id=0;
    const pending=new Map(),errors=device.errors=[];
    ws.onclose=()=>{
      for(const complete of [...pending.values()])complete({error:{message:"QA WebView disconnected"}});
    };
    ws.onmessage=e=>{
      const packet=JSON.parse(e.data);
      if(packet.id)pending.get(packet.id)?.(packet);
      if(packet.method==="Runtime.exceptionThrown")errors.push(packet.params.exceptionDetails.exception?.description??packet.params.exceptionDetails.text);
      if(packet.method==="Network.requestWillBeSent"){
        const url=packet.params.request.url;
        if(/^https?:/.test(url)&&!url.startsWith("https://appassets.androidplatform.net/"))errors.push("Network access "+url);
      }
    };
    const call=(method,params={})=>new Promise((resolve,reject)=>{
      const key=++id;
      const timer=setTimeout(()=>{pending.delete(key);reject(Error(method+" timeout"));},80000);
      pending.set(key,packet=>{
        clearTimeout(timer);pending.delete(key);
        if(packet.error)return reject(Error(packet.error.message));resolve(packet.result);
      });
      ws.send(JSON.stringify({id:key,method,params}));
    });
    const evaluate=async(expression)=>{
      const response=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
      if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description||response.exceptionDetails.text);
      return response.result?.value;
    };
    try {
      for(const api of ["Runtime","Network"])await call(api+".enable");
    } catch(error) {
      // Limit diagnostics to the isolated QA activity, even on a test phone.
      device.startupLog=(await shell("logcat","--pid="+pid,"-d","-t","20").catch(()=>"")).split("\n");
      throw error;
    }
    const capture=async name=>{
      const data=await command(adb,["-s",device.serial,"exec-out","screencap","-p"],30000,null);
      writeFileSync(join(dir,name+".png"),data);
    };
    try {
      device.measurements=await instrument({evaluate,capture,waitFor,call,shell,dir,activity,options,log,device});
    } finally {
      // Only our QA process. Never capture other apps or the user's profile.
      device.anr=(await shell("logcat","-d","-s","ActivityManager:E","ActivityManager:W","ActivityTaskManager:W")
        .catch(()=>"" )).split("\n").filter(l=>l.includes(qa)&&/ANR|unresponsive|not responding|input dispatching timed out/i.test(l));
      if(device.anr.length)errors.push("Android ANR");
    }
    if(errors.length)throw Error(errors.join("\n"));
    device.verified=true;
    console.log("WebView offline drive verified");
  } catch(e) {
    device.blocker=e.message;throw e;
  } finally {
    log();
    for(const close of services.reverse())try {await close();}catch(e){console.error(e.message);}
  }
}
