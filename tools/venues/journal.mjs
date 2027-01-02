// Single-writer ledgers for offline QA. The game and APK never import this.
// A temporarily full volume must not discard an overnight run. A partial
// write may have consumed an arbitrary number of bytes, even inside UTF-8.
import * as fs from "node:fs";
import assert from "node:assert/strict";
const waiting=new Int32Array(new SharedArrayBuffer(4));
export function journal(io=fs,delay=ms=>Atomics.wait(waiting,0,0,ms),retries=180) {
  function attempt(operation){
    for(let i=0;;i++){
      try{return operation();}
      catch(error) {
        if(error.code!=="ENOSPC"||i>=retries)throw error;
        if(!i&&process.stderr.isTTY)console.warn("Storage full. Waiting up to 15 min for space on the test volume.");
        delay(Math.min(5000,500*(i+1)));
      }
    }
  }
  function append(path,record){
    const data=Buffer.from(record);
    assert(data.length&&data.at(-1)===10,"A result must end at a line break");
    const fd=attempt(()=>io.openSync(path,"a"));
    try {
      let cursor=0;
      while(cursor<data.length){
        const n=attempt(()=>io.writeSync(fd,data,cursor,data.length-cursor));
        if(!n)throw Error("No write progress for "+path);
        cursor+=n;
      }
    } finally {io.closeSync(fd);}
  }
  // Always replace the report in its own directory. Keep the last complete
  // document readable until the rename, including during ENOSPC retries.
  function publish(path,data){
    const temp=path+".part";
    attempt(()=>io.writeFileSync(temp,data));
    attempt(()=>io.renameSync(temp,path));
  }
  function lines(path) {
    const bytes=io.readFileSync(path),end=bytes.lastIndexOf(10)+1;
    const complete=bytes.subarray(0,end).toString("utf8").split("\n").filter(Boolean);
    return {rows:complete.map(v=>JSON.parse(v)),trailing:bytes.length-end};
  }
  return {append,publish,lines};
}
export const {append,publish,lines}=journal();
