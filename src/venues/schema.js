"use strict";

// Validation runs before a race as well as in the stand-alone editor.
// The validator accepts a detached test plan for fault-injection tests.
SeaRace.planSchema = (() => {
  const units=Object.freeze({
    x:"m",y:"m",z:"m",s:"m",progress:"m",length:"m",width:"m",clearance:"m",radius:"m",
    yaw:"rad",curvature:"1/m",speedHint:"m/s",current:"m/s",prewarn:"m",duration:"ticks@120Hz",
    fade:"ticks@120Hz",p:"% of forward circuit",color:"sRGB24",memoryEstimate:"bytes",
    widthLeft:"m",widthRight:"m",heightProfile:"m",heightRange:"m",side:"sign",seed:"u32",
    startS:"m",endS:"m",start:"m",end:"m",span:"m",split:"m",merge:"m",depth:"m",
    transition:"m",localCurrent:"m/s",waterLevels:"fraction, m",bottom:"fraction, m",
    "lock.first":"m","lock.last":"m","lock.transfer":"s","lock.bank":"sign",
    bounds:"m",sweptBounds:"m",amplitude:"m",direction:"rad",extinction:"1/m",period:"s",
    "water.exposure":"ratio","water.frequency":"Hz","actions.frequency":"rad/s","actions.k":"rad/m",
    "water.x":"m/s","water.z":"m/s",stroke:"m",phase:"rad",angle:"rad",beam:"m",lane:"m",
    expectedTime:"s",mainTime:"s",risk:"factor",ratio:"factor",warning:"m",approach:"m",
    trigger:"m",station:"% of forward circuit",sectorSize:"m",sector:"index",routeMask:"bits",
    shiftMetres:"m",extraMetres:"m",alongMetres:"m",range:"m",bearing:"deg",
    requestedFraction:"fraction of forward B",placedFraction:"fraction of forward B",
  });
  const baseMeshes=new Set(["ramp","charge","pier","rock","shore","cargo","platform","traffic","gauge"]);
  function validate(track,plan=track.plan) {
    const {id,index,length:L,venue:d,finishDistance:end}=track;
    function check(ok,code,key="") {
      if(!ok) throw Error(id+" ["+code+"] "+key);
    }
    const same=(a,b,tolerance=1e-6)=>Math.abs(a-b)<=tolerance;
    const matches=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((v,k)=>a[k]===v);
    const bounded=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
    function distinct(records,field="id") {
      const keys=new Set();
      for(const row of records) {
        const name=row[field];
        check(typeof name==="string"&&name.length>0&&!keys.has(name),"duplicate",name);
        keys.add(name);
      }
      return keys;
    }
    const {identity:i,geography:g,nodes,edges,zones,events,anchors,alternatives,runtime:r}=plan;
    check(i.variant===(track.sprint?"sprint":"circuit")&&
      matches(i.themeKeys,[d.terrain,d.passage,d.sound]),"identity","variant");
    check(i.trackId===id&&i.originalIndex===index&&SeaRace.tracks[index].id===id&&
      i.designRegionId===d.region&&i.layoutVersion===SeaRace.plans.layoutVersion&&
      i.physicsVersion===SeaRace.plans.physicsVersion&&i.generatorVersion===SeaRace.plans.generatorVersion&&
      i.direction===track.sign&&i.difficulty===track.difficulty&&Number.isInteger(i.seed)&&bounded(i.seed,0,4294967295),
      "identity");
    check(g.runoff===30&&g.water.id===d.water&&g.waterLevels[0][1]===g.waterLevels.at(-1)[1],"water");
    const master=SeaRace.basins.lockFor(id,L);
    check(!!g.lock===!!master,"lock","missing");
    if(g.lock) {
      const {start,first,last,end,stroke,period,transfer,bank}=g.lock;
      check(start>0&&first-start>30&&last>first&&end-last>30&&end<L&&
        bounded(stroke,.2,2)&&bounded(period,6,40)&&bounded(transfer,2,period/2)&&
        Math.abs(bank)===1&&Object.keys(master).every(k=>same(g.lock[k],master[k])),"lock","cycle");
    }
    const water=g.water;
    for(const k of ["tone","accent","shallow","deep","spray"])
      check(Number.isInteger(water[k])&&bounded(water[k],0,0xffffff),"palette",k);
    for(const k of ["foam","reflection","bed","turbulence","growth","sediment","film","exposure"])
      check(bounded(water[k],0,1),"water",k);
    check(bounded(water.amplitude,0,2)&&bounded(water.extinction,.01,2)&&bounded(water.frequency,.01,2)&&
      bounded(water.direction,-10,10)&&bounded(water.depth,5,45)&&Math.hypot(water.x,water.z)<3,"spectrum",water.id);
    check(g.waterLevels[0][0]===0&&g.waterLevels.at(-1)[0]===1&&g.bottom.length===g.waterLevels.length,
      "level","extent");
    for(const [j,[at,height]] of g.waterLevels.entries()) check(bounded(height,-10,10)&&
      (!j||at>g.waterLevels[j-1][0])&&g.bottom[j][0]===at&&same(g.bottom[j][1],height-water.depth),"level",j);
    check(g.panorama&&g.banks===d.terrain&&g.horizon===d.region&&g.sightLines.length>=4&&
      g.sightLines.every(ray=>same(Math.hypot(ray.fx,ray.fz),1)&&bounded(ray.length,1,3000)&&ray.spread>0),"geography");
    check(bounded(L,620,3400)&&bounded(end,500,L+.01),"length");
    const vertices=distinct(nodes),arcs=distinct(edges);
    const route=["grid","split","merge","finish"];
    check(nodes.length===4 && edges.length===4,"graph");
    for(const [j,n] of nodes.entries()) {
      check(n.id===route[j]&&n.checkpointGroup===j&&bounded(n.progress,0,end),"checkpoint",n.id);
      check(n.rule===["forward","select","yield","cross"][j]&&
        n.next===(!track.sprint&&j===3?"grid":null)&&new Set(n.in).size===n.in.length&&
        new Set(n.out).size===n.out.length&&bounded(n.yaw,-3.142,3.142),"navigation",n.id);
      for(const e of n.in) check(edges.some(v=>v.id===e&&v.to===n.id),"inlet",e);
      for(const e of n.out) check(edges.some(v=>v.id===e&&v.from===n.id),"outlet",e);
    }
    const branches={approach:["grid","split",3],M:["split","merge",1],B:["split","merge",2],exit:["merge","finish",3]};
    for(const e of edges) {
      const expected=branches[e.id];
      check(expected&&e.from===expected[0]&&e.to===expected[1]&&e.routeMask===expected[2]&&
        e.material===d.water&&bounded(e.speedHint,5,50),"edge",e.id);
      check(vertices.has(e.from)&&vertices.has(e.to)&&nodes.find(n=>n.id===e.from).out.includes(e.id)&&
        nodes.find(n=>n.id===e.to).in.includes(e.id),"reference",e.id);
      const table=e.sampleTable,from=nodes.find(n=>n.id===e.from),to=nodes.find(n=>n.id===e.to);
      check(from.progress===e.start&&to.progress===e.end&&e.end>e.start&&table.length>8,"checkpoint",e.id);
      check(table[0].s===0&&Math.abs(table.at(-1).s-e.length)<1e-6&&e.clearance>=8,"exit",e.id);
      for(const [p,n] of [[table[0],from],[table.at(-1),to]]) check(
        Math.hypot(n.x-p.x,n.y-p.y,n.z-p.z)<.025,"seam",e.id);
      check(e.heightProfile.length===table.length&&e.widthLeft.length===table.length&&
        e.widthRight.length===table.length&&bounded(e.clearance,8,90),"profile",e.id);
      let prev=-1;
      for(let j=0;j<table.length;j++) {
        const p=table[j];
        check(p.s>prev && p.s-prev<=4.001&&bounded(p.curvature,-.06,.06)&&
          bounded(p.y,-10,10)&&bounded(p.speedHint,5,50)&&bounded(p.yaw,-3.142,3.142)&&
          bounded(p.x,-3000,3000)&&bounded(p.z,-3000,3000)&&
          Math.abs(e.start+(e.end-e.start)*p.s/e.length-p.progress)<1e-5,"table",e.id);
        const min=e.id==="B"?5:10;
        check(bounded(p.widthLeft,min,24)&&bounded(p.widthRight,min,24)&&p.clearance>=8&&
          p.widthLeft===e.widthLeft[j]&&p.widthRight===e.widthRight[j]&&p.y===e.heightProfile[j],"exit",e.id);
        check(p.clearance===e.clearance,"exit",e.id);
        if(j) {
          const q=table[j-1],len=Math.hypot(p.x-q.x,p.z-q.z);
          check(same(len,p.s-prev,.028)&&Math.abs(p.y-q.y)<len*.62,"discontinuity",e.id+"/"+j);
        }
        prev=p.s;
      }
    }
    check(!!arcs.has("B")&&alternatives.length===1&&alternatives[0].fallback==="M"&&
      alternatives[0].splitNode==="split"&&alternatives[0].mergeNode==="merge"&&
      alternatives[0].length<alternatives[0].span,"branch");
    const fork=alternatives[0],branch=edges.find(e=>e.id==="B");
    check(same(fork.split,branch.start)&&same(fork.merge,branch.end)&&same(fork.length,branch.length)&&
      same(fork.ratio,fork.length/fork.span)&&same(fork.span,fork.merge-fork.split)&&
      fork.side===d.side*track.sign&&fork.cueForward===d.passage&&fork.cueReverse===d.passage+"-return"&&
      fork.warning>0&&fork.approach>=0&&fork.approach+fork.warning<=fork.split+1e-6&&
      bounded(fork.risk,0,2)&&bounded(fork.expectedTime,1,120)&&bounded(fork.mainTime,1,120),"branch","cue");
    check(fork.checkpointEquivalence.length===3&&fork.checkpointEquivalence.every((v,j)=>{
      const part=(j+1)/4;
      return same(v.M,part*fork.span)&&same(v.B,part*branch.length)&&same(v.progress,fork.split+v.M);
    }),"checkpoint","parallel");
    const c=r.passage, section=SeaRace.passages.section(track);
    check(c&&c.clearance===section.clearance&&c.style===section.style&&c.spans.length>0&&
      c.walls.length>0&&c.from===section.from&&c.to===section.to,"exit","B");
    distinct(c.walls);
    for(const j of c.spans)check(c.rows[j]?.core&&c.rows[j].space>6.9,"opening",j);
    for(const w of c.walls) {
      const a=c.rows[w.row-1],z=c.rows[w.row];
      check(w.edgeId==="B"&&a&&z&&w.lower<w.upper&&bounded(w.thickness,.35,.8)&&
        w.halfWidth===Math.min(a.sill,z.sill)&&Math.abs(w.side)===1&&
        Math.abs(w.x1-a.x-w.side*a.rx*a.sill)+Math.abs(w.z1-a.z-w.side*a.rz*a.sill)+
        Math.abs(w.x2-z.x-w.side*z.rx*z.sill)+Math.abs(w.z2-z.z-w.side*z.rz*z.sill)<1e-6,
        "wall",w.id);
    }
    distinct(zones);distinct(events);
    check(zones.length===edges.length&&new Set(zones.map(z=>z.edgeId)).size===arcs.size,"zones");
    for(const [j,z] of zones.entries()) {
      const e=edges.find(e=>e.id===z.edgeId);
      const actions=r.actions.filter(action=>action.edgeId===z.edgeId).map(action=>action.id);
      check(actions.length>0&&matches(z.actions,actions),"zone",z.id);
      check(e&&z.startS>=0&&z.endS>z.startS&&z.endS<=e.length&&
        z.id===id+"/"+e.id&&z.edgeId===edges[j].id&&z.startS===0&&same(z.endS,e.length)&&
        z.waterProfile===d.water&&z.audioProfile===d.sound&&z.priority>0&&bounded(z.depth,1,50)&&
        z.name===(j===2?d.passage:j===1?d.zones[1]:d.zones[track.reverse===(j===0)?2:0])&&
        matches(z.terrainPalette,[d.sea,d.ground,d.trim])&&matches(z.localCurrent,[water.x,water.z])&&
        bounded(z.transition,0,e.length*.5)&&z.lightProfile===(e.clearance<14?"vault":d.terrain),"zone",z.id);
    }
    check(events.length===d.events.length,"events");
    const indexOf=new Map(anchors.map(a=>[a.stableId,a]));
    for(const [j,e] of events.entries()) {
      const a=indexOf.get(e.anchorId),edge=edges.find(x=>x.id===e.edgeId);
      check(e.id==="FX"+(j+1)&&edge&&bounded(e.trigger,edge.start,edge.end)&&
        e.prewarn>0&&e.prewarn<=e.trigger&&Number.isInteger(e.duration)&&bounded(e.duration,1,4800)&&
        Number.isInteger(e.fade)&&bounded(e.fade,1,e.duration)&&e.clock==="tick"&&e.reset==="lap"&&
        e.replayKey===id+"/"+e.id&&e.anchorId===e.replayKey&&d.events[j]===e.visualCue&&
        e.audioCue===e.visualCue&&a?.meshId==="event/"+e.visualCue&&
        matches(e.states,["idle","warning","active","fade","cooldown"]),"event",e.id);
      check(e.sweptBounds&&matches(e.sweptBounds.min,a.bounds.min)&&matches(e.sweptBounds.max,a.bounds.max)&&
        (!e.attachedTo||indexOf.has(e.attachedTo)),"sweep",e.id);
    }
    const keys=distinct(anchors,"stableId");
    const refs=new Set([..."start finish architecture emblem nature reef landmark barrier".split(" ").map(s=>s+"/"+id),
      "action/"+d.mechanic,"passage/"+d.passage,"sign/"+d.passage,
      ...SeaRace.viaducts.names.map(key=>"span/"+key),
      ...d.props.map((s,j)=>(j===2?"bed/":"prop/")+s), ...events.map(e=>"event/"+e.visualCue),
      ...(SeaRace.exhibits?.forTrack(id)??[]).map(o=>"collection/"+o.canonicalAssetId)]);
    const expectedMeshes={
      G00:"start/"+id,G01:"finish/"+id,H01:"landmark/"+id,E01:"emblem/"+id,A02:"architecture/"+id,
      L01:"prop/"+d.props[0],R01:"prop/"+d.props[1],D01:"bed/"+d.props[2],C02:"prop/"+d.props[3],
      HAZ:"barrier/"+id,RMP:"ramp",TURBO:"charge",F01:"sign/"+d.passage,F03:"sign/"+d.passage,
      F02:"passage/"+d.passage,ACT:"action/"+d.mechanic,A03:"nature/"+id,C01:"reef/"+id,
      A04:"sign/"+d.passage,MOVE:"traffic",B:"platform",GAUGE:"gauge",
    };
    const gauges=anchors.filter(a=>a.meshId==="gauge");
    check(gauges.length===(g.lock?2:0)&&gauges.every(a=>a.side===g.lock.bank&&a.collider&&
      bounded(a.p*.01*L,g.lock.first-6,g.lock.last+6)),"lock","gauge");
    for(const a of anchors) {
      const code=a.stableId.slice(id.length+1),expected=expectedMeshes[code.split(".")[0]];
      check(a.stableId.startsWith(id+"/")&&(!expected||expected===a.meshId),"missingMesh",a.stableId);
      check(baseMeshes.has(a.meshId)||refs.has(a.meshId),"missingMesh",a.stableId);
      const {x,y,z,yaw}=a.pose,rad=a.footprint.radius,c=a.collider;
      check(arcs.has(a.edgeId)&&bounded(a.progress,0,L+1e-6)&&bounded(a.p,0,100)&&
        bounded(x,-3500,3500)&&bounded(y,-90,180)&&bounded(z,-3500,3500)&&
        bounded(yaw,-7,7)&&bounded(rad,.05,160)&&a.lods.length===3,"anchor",a.stableId);
      check(matches(a.lods,[0,1,2]),"lod",a.stableId);
      if(a.reason!=null) {
        const shift=a.reason;
        check(typeof shift.conflict==="string"&&shift.conflict.trim().length>0&&
          bounded(shift.shiftMetres,-L,L),"relocation",a.stableId);
        if(code.startsWith("B.RMP.")) {
          const length=track.branch.span*track.branch.ratio;
          check(bounded(shift.requestedFraction,0,1)&&bounded(shift.placedFraction,0,1)&&
            same((shift.placedFraction-shift.requestedFraction)*length,shift.shiftMetres)&&
            same(a.s,(track.reverse?1-shift.placedFraction:shift.placedFraction)*length),
            "deckShift",a.stableId);
        }
      }
      const e=edges.find(v=>v.id===a.edgeId);
      const extension=track.sprint&&a.progress>end&&e.id==="exit";
      const scaled=(a.progress-e.start)*e.length/(e.end-e.start);
      check(same(a.s,scaled)&&a.s>=-1e-6&&(extension||a.s<=e.length+1e-6)&&
        same(a.p,100*track.toWorld(a.progress)/track.length)&&a.sector===Math.floor(a.progress/r.sectorSize)&&
        a.seed===SeaRace.plans.seedFor(id,i.seed,a.layer,code),"station",a.stableId);
      check(a.heightRange[1]>=a.heightRange[0]&&matches(a.bounds.min,[x-rad,a.heightRange[0],z-rad])&&
        matches(a.bounds.max,[x+rad,a.heightRange[1],z+rad]),"bounds",a.stableId);
      const solid=["traffic","floating","hardware"].includes(a.layer);
      check(solid===!!c&&(!c||["deck","buoyant","static","kinematic"].includes(c.type)),"collider",a.stableId);
      if(c)check(Math.abs(x-c.x)+Math.abs(z-c.z)<.001&&(c.type==="deck"?
        c.yaw===yaw&&c.length===9.6&&c.halfWidth===3.35:c.radius===rad&&Math.abs(c.top+y-a.heightRange[1])<1e-6),
        "collider",a.stableId);
      if(a.layer==="passage") check(a.clearance>=8,"exit",a.stableId);
    }
    for(const code of ["G00","A02","L01","R01","C02","E01","H01","D01","ACT.B","ACT.M","F01","F02.0","F03","FX1","FX2",
      "RMP.1","RMP.2","RMP.3","HAZ.1","HAZ.2","HAZ.3"]) check(keys.has(id+"/"+code),"required",code);
    for(const key of ["A03.0","A03.1","A03.2","A04","A04.1","C01.0","C01.1","C03","ACT.A","ACT.C",
      "F02.1","F02.2","F02.3","F02.4","F02.5","TURBO.0","TURBO.1","TURBO.2","TURBO.3"])
      check(keys.has(id+"/"+key),"required",key);
    for(const entry of SeaRace.exhibits?.forTrack(id)??[]) {
      const a=indexOf.get(entry.stableId);
      check(a&&a.stableId===id+"/"+a.meshId&&a.layer===entry.layer&&a.side===entry.side&&
        same(a.footprint.radius,entry.radius)&&same(a.heightRange[1],a.pose.y+entry.height)&&
        same(a.heightRange[0],a.pose.y-entry.draft),"collection",entry.stableId);
      if(!entry.surfaceExcursion)continue;
      // Validate the full surfacing group against both racing strips. Use
      // the distance to the segment, not the nearest sample at each end.
      for(const {sampleTable} of edges)for(let i=1;i<sampleTable.length;i++) {
        const p=sampleTable[i-1],q=sampleTable[i];
        const dx=q.x-p.x,dz=q.z-p.z,ux=a.pose.x-p.x,uz=a.pose.z-p.z;
        const u=Math.max(0,Math.min(1,(ux*dx+uz*dz)/(dx*dx+dz*dz)));
        const free=Math.hypot(ux-u*dx,uz-u*dz)-entry.radius-Math.max(p.widthLeft,p.widthRight,q.widthLeft,q.widthRight);
        check(free>=2.4,"surface",entry.stableId);
      }
    }
    check(keys.has(id+"/G01")===!!track.sprint,"finish","G01");
    check(r.crossings.length===SeaRace.viaducts.count(id),"crossings",id);
    check(matches(r.bridges,r.crossings.filter(b=>b.road).map(b=>b.station)),"bridges",id);
    for(const c of r.crossings) {
      const a=indexOf.get(c.id);
      check(a&&a.meshId==="span/"+c.kind&&c.meshId===a.meshId&&a.edgeId===c.edgeId&&
        same(c.station,track.toWorld(a.progress))&&same(a.progress,c.progress)&&
        c.clearance===a.clearance&&same(c.level,a.pose.y)&&c.parcels.length===(c.approach?4:2)&&
        bounded(c.margin,4,14)&&c.span>track.waterWidth+c.radius,"crossing",c.id);
      const axis=track.canonical(c.station);
      check(same(c.x,axis.x)&&same(c.z,axis.z)&&same(c.fx,axis.fx)&&same(c.fz,axis.fz)&&
        (c.road?c.clearance===14.16:c.profile?.length===39&&c.profile.every((row,j)=>
          same(row.x,c.span*(j/19-1))&&row.base>=10.5&&row.base<=row.h&&row.r>=4&&row.r<=11)),"soffit",c.id);
      for(const p of c.parcels) {
        const support=track.canonical(c.station,p.side*(p.r===c.radius?c.span:c.deck+4));
        check(same(p.x,support.x)&&same(p.z,support.z)&&p.r>0,"support",c.id);
      }
    }
    check(r.gates.length===4&&r.markers.length>50&&r.actions.length===4,"course");
    for(const [n,g] of r.gates.entries()) {
      const a=indexOf.get(id+"/TURBO."+g.station);
      check(a&&same(a.pose.x,g.x)&&same(a.pose.z,g.z)&&same(a.progress,g.distance)&&
        g.distance>0&&g.distance<end&&(!n||g.distance>r.gates[n-1].distance),"charge",n);
    }
    distinct([...r.motion,...r.actions,...r.platforms]);
    for(const m of [...r.motion,...r.actions,...r.platforms]) {
      const a=indexOf.get(m.id);
      check(a&&a.edgeId===m.edgeId&&a.animation===m.kind&&same(a.pose.x,m.x)&&same(a.pose.z,m.z)&&
        same(a.progress,m.progress??m.distance)&&bounded(m.period,0,60)&&
        (!m.sweep||m.sweep===a.footprint.radius),"volume",m.id);
    }
    // Only the water field can be static. Both obstacle and deck motion
    // divide by their period, and must agree with the physical footprint.
    for (const m of r.motion) {
      const a=indexOf.get(m.id), c=a.collider;
      check(m.period>0 && c?.type==="kinematic" && m.length>0 && m.beam>0 &&
        c.length===m.length && c.beam===m.beam && m.top>0 && m.stroke>=0 &&
        same(m.sweep,m.length*.5+m.stroke+.65) && same(m.sweep,a.footprint.radius) &&
        [m.top,m.arc,m.phase,m.shift,m.yaw].every(Number.isFinite) &&
        same(Math.hypot(m.rx,m.rz),1),"traffic",m.id);
    }
    for (const m of r.platforms) {
      const a=indexOf.get(m.id);
      check(m.period>0 && a.collider?.type==="deck" && m.throwM>=0 && m.heightScale>0 &&
        m.sweep===a.footprint.radius && [m.throwM,m.heightScale,m.bank,m.turn,m.phase,m.drift,
          m.lane,m.level,m.yaw].every(Number.isFinite),"platform",m.id);
    }
    let masks=0;
    for (const m of r.actions) {
      const a=indexOf.get(m.id);
      const frequency=m.period?Math.PI*2/m.period:0;
      check(SeaRace.actionPlan.kinds.has(m.kind) && a.layer==="trigger" &&
        [1,2,4,8].includes(m.mask) && !(masks&m.mask) && m.width>0 && m.length>0 &&
        m.strength>0 && [m.width,m.length,m.strength,m.lane,m.angle,m.phase].every(Number.isFinite) &&
        same(m.frequency,frequency) && same(m.k,frequency/Math.max(2.4,Math.min(7.5,m.period*1.56))) &&
        same(m.range,Math.hypot(m.width,m.length)) && m.range===a.footprint.radius &&
        same(Math.hypot(m.fx,m.fz),1) && same(Math.hypot(m.rx,m.rz),1) &&
        same(m.fx*m.rx+m.fz*m.rz,0) &&
        same(m.ux,Math.sin(m.angle)*m.rx+Math.cos(m.angle)*m.fx) &&
        same(m.uz,Math.sin(m.angle)*m.rz+Math.cos(m.angle)*m.fz),"action",m.id);
      masks|=m.mask;
    }
    const seen=new Set(),drawn=new Set();
    for(const [n,s] of r.sectors.entries()) {
      check(s.id===n&&s.edges.every(k=>arcs.has(k)),"sector",n);
      for(const key of s.anchors) {
        const a=indexOf.get(key);
        check(a&&a.sector===n&&!seen.has(key)&&s.solids.includes(key)===!!a.collider,"sector",key);
        seen.add(key);
      }
      check(s.solids.every(k=>s.anchors.includes(k)),"sector","collider");
    }
    check(seen.size===keys.size&&r.sectorSize===64,"sector","coverage");
    check(new Set(r.resources).size===r.resources.length&&r.resources.length===r.batches.length&&
      r.disposalOwner==="course"&&r.memoryEstimate>0,"resource","ownership");
    for(const group of r.batches)for(const key of group.instances) {
      check(indexOf.get(key)?.meshId===group.meshId&&r.resources.includes(group.meshId)&&!drawn.has(key),"resource",key);
      drawn.add(key);
    }
    check(drawn.size===keys.size,"resource","coverage");
    const v=plan.verification,run=v.sampleReplay;
    check(v.establishing===v.expectedVisibleIds[0]&&v.expectedVisibleIds.every(k=>keys.has(k))&&
      v.pairToCompare===SeaRace.venuePairs[id]&&v.pairToCompare!==id&&SeaRace.venues.get(v.pairToCompare)&&
      run.trackId===id&&run.seed===i.seed&&run.direction===(track.reverse?"reverse":"forward")&&
      run.variant===i.variant&&run.difficulty===i.difficulty&&run.tickRate===120&&
      run.layoutVersion===i.layoutVersion&&run.physicsVersion===i.physicsVersion&&
      run.path==="B"&&run.mode==="trial"&&run.weather==="clear","verification",id);
    check(v.cameraPoses.length===9&&distinct(v.cameraPoses,"label").size===9,"camera","poses");
    for(const o of v.cameraPoses) {
      const expected=track.routePath(o.edgeId,o.progress);
      check((o.edgeId==="B"||o.edgeId==="M")&&same(o.x,expected.x)&&same(o.z,expected.z)&&
        same(o.yaw,expected.yaw)&&bounded(o.progress,0,end),"camera",o.label);
    }
    // Catch non-finite auxiliary values too, including a bad optional hint.
    function scan(obj) {
      for(const key in obj) {
        const v=obj[key], type=typeof v;
        if(type==="number") check(Number.isFinite(v),"nonfinite",key);
        else if(v&&type==="object") scan(v);
      }
    }
    scan(plan);
    return plan;
  }
  return Object.freeze({validate,units});
})();
