// A stalled browser page can leave evaluate() pending even after all other
// pages have finished. Transfer only unrecorded work and only to a runner
// loaded at startup, so a newer checkout cannot enter a running matrix.
export function dispatch(runners,timeoutMs=360000,report=console.warn) {
  const active=new Set(runners);
  const timeout=Symbol("timeout");
  return async (tasks,execute,record)=>{
    let queue=tasks;
    while(queue.length) {
      if(!active.size)throw Error("No responsive test runner for "+queue.length+" outstanding races");
      let next=0;
      const retry=[];
      await Promise.all([...active].map(async runner=>{
        while(next<queue.length) {
          const job=queue[next++];
          let timer;
          try {
            const result=await Promise.race([
              execute(runner,job),
              new Promise(resolve=>{timer=setTimeout(resolve,timeoutMs,timeout);})
            ]);
            if(result===timeout){
              active.delete(runner);
              retry.push(job);
              report(new Date().toISOString(),"Unresponsive test runner",job.code??job,active.size,"remaining");
              return;
            }
            record(result,job);
          } finally {clearTimeout(timer);}
        }
      }));
      queue=retry;
    }
  };
}
