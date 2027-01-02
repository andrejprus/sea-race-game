"use strict";

// Compile once before the grid. Distances are SI. 's' is always physical
// distance within an edge, 'progress' is the official station from the grid.
SeaRace.plans = (() => {
  const layoutVersion=2, physicsVersion=2, generatorVersion=2;
  function seedFor(id,seed,layer,object) {
    // Independent deterministic streams per layer and object. Rejection or
    // extra detail of an adjacent placement never consumes another stream.
    const key=[id,layoutVersion,generatorVersion,seed,layer,object].join("/");
    let n=2166136261;
    for(let i=0;i<key.length;i++) n=Math.imul(n^key.charCodeAt(i),16777619);
    return n>>>0;
  }
  function visibilityDistance(v,width,wet=6.9) {
    const reaction=.72, bandChange=Math.sqrt(2*width/7.6);
    return Math.ceil(v*(reaction+.52*bandChange)+Math.max(0,v*v-19*19)/(2*wet));
  }
  function edge(track,id,from,to,start,end,length,material,bed) {
    const B=id==="B", clearance=B?track.branch.clearance:36;
    const count=Math.ceil(length/4), sampleTable=[];
    let speedHint=44;
    for(let i=0;i<=count;i++) {
      const t=i/count,progress=start+t*(end-start),s=t*length;
      const p=track.routePath(id,progress),half=track.widthAt(progress,id);
      const y=SeaRace.basins.level(bed,track.toWorld(progress)/track.length);
      const safe=Math.min(B?33:47,Math.sqrt(12/Math.max(.0001,Math.abs(p.curvature))));
      speedHint=Math.min(speedHint,safe);
      sampleTable.push({s,progress,x:p.x,y,z:p.z,yaw:p.yaw,curvature:p.curvature,
        widthLeft:half,widthRight:half,clearance,speedHint:safe});
    }
    return {id,from,to,curve:B?"offset-spline":"cubic-b-spline",sampleTable,
      widthLeft:sampleTable.map(p=>p.widthLeft),widthRight:sampleTable.map(p=>p.widthRight),
      start,end,length,heightProfile:sampleTable.map(p=>p.y),clearance,material,
      routeMask:B?2:id==="M"?1:3,speedHint};
  }
  function graph(track,bed) {
    const {split,merge,length:bLen}=track.branch, end=track.finishDistance;
    const id=track.venue.water;
    const segments=[
      edge(track,"approach","grid","split",0,split,split,id,bed),
      edge(track,"M","split","merge",split,merge,merge-split,id,bed),
      edge(track,"B","split","merge",split,merge,bLen,id,bed),
      edge(track,"exit","merge","finish",merge,end,end-merge,id,bed),
    ];
    const nodes=["grid","split","merge","finish"].map((id,i)=>{
      const outgoing=segments.filter(e=>e.from===id), incoming=segments.filter(e=>e.to===id);
      const point=outgoing[0]?.sampleTable[0] ?? incoming[0].sampleTable.at(-1);
      const {x,y,z,yaw,progress}=point;
      return {id,x,y,z,yaw,progress,in:incoming.map(e=>e.id),out:outgoing.map(e=>e.id),
        rule:["forward","select","yield","cross"][i],checkpointGroup:i,
        next:(!track.sprint && i===3)?"grid":null};
    });
    return {nodes,edges:segments};
  }
  function compile(track,options={}) {
    const d=track.venue, L=track.length, id=track.id;
    const seed=options.seed??7301;
    if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff) throw Error(id+" invalid seed");
    const identity={trackId:id,originalIndex:track.index,layoutVersion,physicsVersion,generatorVersion,
      designRegionId:d.region,seed,themeKeys:[d.terrain,d.passage,d.sound],direction:track.sign,
      variant:track.sprint?"sprint":"circuit",difficulty:track.difficulty};
    const bed=SeaRace.basins.bedFor(id), water=SeaRace.basins.create(d);
    const {nodes,edges}=graph(track,bed);
    const {split,merge,span}=track.branch;
    const elevation=(distance)=>SeaRace.basins.level(bed,track.toWorld(distance)/L);
    const at=p=>track.toRace(L*p*.01);
    track.stillLevel=elevation;
    const main=edges[1], alt=edges[2];
    const hero=(d.split+d.merge)*.5;
    const checkpointEquivalence=[.25,.5,.75].map(t=>({
      progress:split+span*t,M:main.length*t,B:alt.length*t,
    }));
    const normal=edges[0].sampleTable.at(-1);
    const warning=visibilityDistance(Math.min(36,normal.speedHint),normal.widthLeft*.6);
    const approach=Math.max(15,Math.min(split-L*.06,split-warning));
    const risk=alt.clearance<10?.84:d.mechanic==="shoal"?.78:.56+Math.abs(SeaRace.axes[id][2]);
    const alternatives=[{...track.branch,id:"B",splitNode:"split",mergeNode:"merge",
      checkpointEquivalence,cueForward:d.passage,cueReverse:d.passage+"-return",warning,approach,
      risk,expectedTime:alt.length/(29-4*risk),mainTime:span/28,fallback:"M",
      alternating:d.alternating&&!track.sprint,secret:d.secret}];
    const names=track.reverse?[d.zones[2],d.zones[1],d.passage,d.zones[0]]:[d.zones[0],d.zones[1],d.passage,d.zones[2]];
    const zones=edges.map((e,i)=>({
      id:id+"/"+e.id,edgeId:e.id,startS:0,endS:e.length,name:names[i],transition:Math.min(24,e.length*.18),
      waterProfile:d.water,lightProfile:(e.clearance<14?"vault":d.terrain),
      audioProfile:d.sound,terrainPalette:[d.sea,d.ground,d.trim],
      localCurrent:[water.x,water.z],priority:i===2?2:1,depth:water.depth*(i===0?.73:i===2?.55:1),
    }));
    const events=d.events.map((effect,i)=>{
      const station=[d.split+3,d.cue,hero+3,Math.max(d.merge+3,74)][i];
      const position=track.reverse?Math.max(15,i===0?split+L*.03:at(station)-L*.043):at(station);
      const edge=position<split?"approach":position<merge?"M":"exit";
      const index="FX"+(i+1);
      return {id:index,trigger:position,station,edgeId:edge,clock:"tick",
        observer:d.secret&&i===0?"leader":"player",prewarn:Math.min(145,L*(i===0?.083:.064)),
        states:["idle","warning","active","fade","cooldown"],duration:Math.round((i===0?5.8:4.7)*120),
        fade:156,collisionPolicy:"outside",audioCue:effect,visualCue:effect,reset:"lap",
        replayKey:id+"/"+index,sweptBounds:null};
    });
    const layers=edges.map(e=>e.sampleTable);
    const min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity];
    for(const table of layers) for(const p of table) {
      min[0]=Math.min(min[0],p.x);min[1]=Math.min(min[1],p.y);min[2]=Math.min(min[2],p.z);
      max[0]=Math.max(max[0],p.x);max[1]=Math.max(max[1],p.y);max[2]=Math.max(max[2],p.z);
    }
    const lock=SeaRace.basins.lockFor(id,L);
    if(lock)max[1]+=lock.stroke;
    const geography={bounds:{min,max},water,lock,waterLevels:bed,bottom:bed.map(([t,h])=>[t,h-water.depth]),
      banks:d.terrain,horizon:d.region,panorama:SeaRace.vistas[id],runoff:track.runoff,sightLines:[],
      separation:{main:"M",alternate:"B",taper:.24,cutoff:5.4}};
    const runtime={sectorSize:64,sectors:[],resources:[],batches:[],lods:[0,1,2],memoryEstimate:0,
      disposalOwner:"course",rejections:[],markers:[],bridges:[],gates:[],solids:[],buckets:[]};
    const stations={hero,act:[at(hero-5),at(hero+5)].sort((a,b)=>a-b),bend:Math.abs(d.bend)};
    const cameraPoses=[["grid",0],["bend",stations.bend],["choice",d.split-6],["B25",25],["B55",55],
      ["H01",hero],["merge",d.merge],["FX2",d.cue],["C02",92]].map(([label,p])=>{
        const isB=label[0]==="B";
        const progress=isB?split+span*(track.reverse?1-p*.01:p*.01):label==="grid"?0:at(p);
        const edgeId=isB?"B":"M";
        return {label,edgeId,progress,...track.routePath(edgeId,progress)};
      });
    const verification={signature:[id,layoutVersion,physicsVersion,generatorVersion,track.difficulty,
      seed,track.sign,identity.variant].join("/"),cameraPoses,
      expectedVisibleIds:[id+(track.reverse?"/C02":"/H01"),id+"/G00"],
      requiredInteractions:[d.mechanic,d.passage,...d.events],metrics:{branchMetres:alt.length,mainMetres:span},
      pairToCompare:SeaRace.venuePairs[id],
      // A reference run is addressed by parameters. Compressed inputs stay in
      // the test output, independent of the installed game's replay library.
      sampleReplay:{trackId:id,seed,direction:track.reverse?"reverse":"forward",difficulty:track.difficulty,
        variant:identity.variant,weather:"clear",mode:"trial",vehicle:0,laps:1,path:"B",profile:"medium",
        tickRate:120,layoutVersion,physicsVersion}};
    track.plan={identity,geography,nodes,edges,zones,stations,anchors:[],alternatives,events,runtime,verification};
    track.currentX=water.x;track.currentZ=water.z;
    SeaRace.passages.compile(track);
    SeaRace.reservations.begin(track);
  }
  function finish(track) {
    SeaRace.platforms.compile(track);
    SeaRace.episodes.compile(track);
    SeaRace.reservations.finish(track);
    SeaRace.planSchema.validate(track);
  }
  return Object.freeze({compile,finish,seedFor,visibilityDistance,layoutVersion,physicsVersion,generatorVersion});
})();
