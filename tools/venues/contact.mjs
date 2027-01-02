// Feed complete frames from a regular file. A partial write to a pipe that
// ends with a large JPEG can otherwise stall the decoder waiting for EOI.
import {spawnSync} from "node:child_process";
import {appendFileSync,mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
export function contact(frames,width,columns,rows,destination) {
  if(columns*rows!==frames.length||!frames.length)throw Error("Incomplete contact sheet");
  const scratch=mkdtempSync(join(tmpdir(),"venue-contact-"));
  try {
    const input=join(scratch,"shots.mjpeg");
    for(const frame of frames){
      let data;
      if(typeof frame==="string")data=readFileSync(frame);
      else {
        const [x,y,w,h]=frame.crop;
        if(![x,y,w,h].every(n=>Number.isSafeInteger(n)&&n>=0)||!w||!h)throw Error("Invalid frame crop");
        const cut=spawnSync("ffmpeg",["-nostdin","-hide_banner","-loglevel","error","-threads","1",
          "-i",frame.file,"-vf","crop="+[w,h,x,y].join(":"),"-frames:v","1","-q:v","1","-f","mjpeg","pipe:1"],
          {maxBuffer:8<<20,timeout:30000,killSignal:"SIGKILL"});
        if(cut.status!==0)throw cut.error??Error(cut.stderr);
        data=cut.stdout;
      }
      if(data[0]!==255||data[1]!==216||data.at(-2)!==255||data.at(-1)!==217)throw Error("Incomplete JPEG "+frame);
      appendFileSync(input,data);
    }
    const args=["-nostdin","-hide_banner","-loglevel","error","-y","-threads","1","-f","mjpeg","-i",input,
      "-filter_threads","1","-vf","scale="+width+":-2,tile="+columns+"x"+rows+":padding=2:color=#101416",
      "-frames:v","1","-q:v","2",destination];
    const status=spawnSync("ffmpeg",args,{timeout:60000,killSignal:"SIGKILL"});
    if(status.status!==0)throw status.error??Error(status.stderr);
  } finally {rmSync(scratch,{recursive:true,force:true});}
}
