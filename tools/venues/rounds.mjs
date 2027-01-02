// End-to-end sessions in the offline test document. The in-memory key store
// has no reference to browser storage. Preceding results are synthetic,
// allowing the same last-stage logic to run in either season.
export function raceRound(job) {
  const R=globalThis.SeaRace,dt=R.pacing.tick,start=performance.now();
  const fail=reason=>{throw Error(reason);};
  class Store extends Map {
    getItem(k){return this.get(k)??null;}
    setItem(k,v){this.set(k,''+v);}
    removeItem(k){this.delete(k);}
    get length(){return this.size;}
    key(n){return [...this.keys()][n]??null;}
  }
  const key="sea-stack-sprint.profile.v1";
  const storage=new Store();
  const {vehicle,seed,weather,direction,difficulty,trackId,mode,period,profile:quality}=job;
  const index=R.tracks.findIndex(t=>t.id===trackId);
  const reverse=direction==="reverse";
  const laps=mode==="career"?3:job.laps;
  const previous=mode==="career"?index:0;
  const seedData=new R.profile.Profile(storage).data;
  Object.assign(seedData.settings,{vehicle,difficulty});
  seedData.garage[vehicle]={};
  seedData.season=reverse?2:1;
  for(let i=0;i<previous;i++)seedData.results.push({order:[0,1,2,3,4,5],time:184});
  storage.setItem(key,JSON.stringify(seedData));
  const player=new R.profile.Profile(storage);
  const library=new R.replay.Library(storage);
  const c=player.configure({index,weather,variableWeather:false,mode,laps,period,
    season:seedData.season,seed,reverse,water:{wave_seed:seed},sprint:job.variant==="sprint"});
  if(c.vehicle!==vehicle||c.difficulty!==difficulty||player.data.results.length!==previous)
    fail("Test grid or career selection changed during profile load");
  const session=new R.Session(c,player,library,new R.WakeSystem(1024));
  const {race,track:t,player:r}=session;
  const log=race.route;
  if(!log||t.id!==trackId||t.sprint!==c.sprint||t.reverse!==reverse||r.vehicle!==vehicle)
    fail("Race differs from selection");
  const rigs=[new R.Camera(),new R.Camera(),new R.Camera()];
  const poseCounts=[0,0,0],masks=new Set(),crossings=[],contacts=[],branches=[],rank=[];
  const frame={track:t,water:race.water,weather:session.weather,racers:race.racers,mode:"race",quality,aspect:16/9,
    view:0,countdown:3,t:0,reduceMotion:job.reduced};
  const smallest={water:1e6,aim:1e6,roof:1e6,lane:1e6};
  let first=0,stuck=0,lastGain=-20,seenLap=0,frames=0,air=0,kick=0;
  const state={...job,ok:false,poseCounts,smallest,crossings,branches,contacts,rank};
  function rig() {
    frame.weather=session.weather;frame.t=session.clock;frame.countdown=session.prestart;
    for(let view=0;view<rigs.length;view++) {
      frame.view=view;
      const shot=rigs[view].update(frame,Math.max(dt,frame.t-first));
      const {eye,aim,roll,fov}=shot;
      if(![...eye,...aim,roll,fov].every(Number.isFinite)||!(fov>0))fail("camera "+view);
      const span=Math.hypot(eye[0]-aim[0],eye[1]-aim[1],eye[2]-aim[2]);
      if(span<.06)fail("zero camera span");
      smallest.aim=Math.min(smallest.aim,span);
      const level=race.water.height(eye[0],eye[2],frame.t);
      smallest.water=Math.min(smallest.water,eye[1]-level);
      if(r.edgeId==="B") {
        const a=t.plan.runtime.passage;
        const q=r.progress-(r.lap-1)*t.length;
        const s=(t.reverse?t.branch.merge-q:q-t.branch.split)*t.branch.ratio;
        if(a.overhead&&s>a.first+5&&s<a.last-5) {
          const gap=t.stillLevel(q)+a.clearance-eye[1];
          smallest.roof=Math.min(smallest.roof,gap);
          if(gap<-.02)fail("camera "+view+" hit ceiling by "+(-gap).toFixed(3));
        }
      }
      poseCounts[view]++;
    }
    frames++;first=frame.t;
  }
  const limit=race.knockout?5*period+3:t.finishDistance*c.laps/5+40;
  try {
    rig();
    let control={};
    for(let step=0;!session.finished&&race.time<limit;step++) {
      if(session.prestart<=0&&step%4===0)control=R.pilot(race,r,job.path==="auto"?undefined:job.path);
      const group=r.checkpoint,lap=r.lap;
      const sailing=r.edgeId==="B"&&r.committed&&r.progress-(lap-1)*t.length<t.branch.merge-1;
      session.advance(dt,control);
      if(step%6===5||race.events.length||session.finished)rig();
      if(session.prestart>0) continue;
      const k=log.tick;
      if(!Number.isFinite(r.x+r.z+r.hullY+r.speed+r.progress+r.physicalDistance)) fail("non-finite boat");
      if(r.progress>lastGain+.5){lastGain=r.progress;stuck=k;}
      if(!race.knockout&&k-stuck>dt**-1*32)fail("no progress for 32 seconds");
      if(r.lap!==seenLap){seenLap=r.lap;rank.push([k,race.order().findIndex(o=>!o.id)+1]);}
      if(sailing&&!log.open)fail("A passage closed on a committed rider");
      if(r.lastGateTick===k)crossings.push([k,lap,group,r.edgeId]);
      if(r.jump>air)air=r.jump;
      if(r.onRamp)kick++;
      if(k%12===0)masks.add(r.edgeKey);
      for(const e of race.events) {
        if(e.type==="branch")branches.push([r.lap,e.edgeId,k]);
        if(["recover","missed","collision","fall","offcourse","cutoff","lap","finish","eliminated"].includes(e.type))
          contacts.push([k,e.type,r.edgeId,Math.round(r.progress*10)/10]);
      }
    }
    smallest.lane=r.minMargin;
    if(!session.finished||!session.result)fail("Session did not produce a result");
    const result=session.result;
    if(!Number.isFinite(result.time)||result.place!==race.order().indexOf(r)+1)fail("Result order");
    const grid=race.racers.length;
    if(grid!==(mode==="trial"?1:6)||new Set(result.order).size!==grid)fail("Grid");
    const again=new R.profile.Profile(storage);
    if(again.data.results.length!==previous+(mode==="career"?1:0)||
      again.data.stats.races!==1||!again.data.garage[vehicle])fail("Career persistence");
    if(mode==="career"&&Math.abs(again.data.results[index].time-race.time)>1e-6)fail("Stage record");
    if(!race.knockout) {
      if(Math.abs(r.progress-race.finishDistance)>.001||r.checkpoint!==log.gates.length-1)
        fail("Finish without crossing the gates");
      if(Math.abs(again.record(c)-race.time)>1e-6)fail("Elapsed time record");
      if(!contacts.some(o=>o[1]==="finish"))fail("Missed finish event");
      for(let lap=1;lap<=c.laps;lap++) {
        const path=crossings.filter(row=>row[1]===lap);
        if(!path.length||path.at(-1)[2]!==log.gates.length-1)fail("Last group of lap "+lap);
        let last=lap>1?0:-1;
        for(const row of path){if(row[2]>last+1)fail("Skipped group");last=row[2];}
      }
      if(job.code.includes("/cycles/")){
        if(!log.changes.some(v=>!v.entryOpen&&v.lap===2)||!log.changes.some(v=>v.entryOpen&&v.lap===3))
          fail("No alternating access on laps two and three");
        let phase=1;
        for(const row of log.changes) {
          if(row.lap<phase||row.lap===2&&row.entryOpen)fail("Alternating signal reverted at tick "+row.tick);
          phase=row.lap;
        }
        if(branches.length!==3||branches[1][1]!=="M") fail("Unavailable second-lap branch");
      }
    }else{
      const rounds=race.knockout.rounds;
      if(rounds.length!==session.roundClips.length||!rounds.length||again.record(c)!==null)
        fail("Unexpected knockout record or missing cutoffs");
      for(let j=0;j<rounds.length;j++) {
        const {duel}=session.roundClips[j];
        if(!duel||!Number.isFinite(duel.at(duel.instant))||!Number.isFinite(duel.at(duel.start+5)))
          fail("Incomplete duel "+j);
      }
      state.duels=rounds.length;
    }
    if(mode==="trial") {
      const tape=new R.replay.Library(storage).get(c,again.record(c));
      if(!tape)fail("Missing stored ghost");
      state.ghostBytes=[...storage].filter(([k])=>k.startsWith("sea-stack-sprint.ghost."))
        .reduce((n,[k,v])=>n+v.length,0);
    }
    Object.assign(state,{ok:true,place:result.place,vehicles:race.racers.map(v=>v.vehicle),
      weather:session.config.weather,laps:c.laps,period:c.period,order:result.order});
  }catch(err){state.error=err.message;state.trace=err.stack?.slice(0,600);}
  for(const name in smallest) {
    const n=smallest[name];
    smallest[name]=Number.isFinite(n)&&n<1e6?+n.toFixed(5):null;
  }
  return {...state,tick:log.tick,clock:race.time,ms:Math.round(performance.now()-start),
    metres:r.physicalDistance,progress:r.progress,edge:r.edgeKey,s:r.edgeS,xyz:[r.x,r.hullY,r.z],
    changes:log.changes,resets:r.resets,air,deckticks:kick,frames,edges:[...masks],episodes:log.episodes.filter(e=>e.id.startsWith("FX")).length};
}
