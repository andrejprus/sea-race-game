"use strict";

// Mandatory reservations. All sites and dynamic sweeps are made against
// BOTH reaches, including the river beyond the timed part of a sprint.
SeaRace.reservations = (() => {
  const {mod}=SeaRace.channels;
  const floating=new Set(("tug tanker sloop fishing canoes gondolas dinghy liner ferry lateen icebreaker "+
    "submarine patrol seaplane longship shipyard galley wreck junk rafts greenBoat superyacht "+
    "research museum jury masts yachts airboat").split(" "));
  // A thin facade read edge-on from the grid can shrink to a single
  // column. The angle is the largest permissible slant of the frontal
  // plane in that view (degrees), considering either face of the object.
  const fronts = {
    karst:49, coral:54, harbor:56, mangrove:47, canyon:53, pine:52, fjord:56, whaling:42,
    aurora:50, industrial:55, neon:47, stadium:54, spinnaker:50, delta:51, fan:42,
    gust:48, terraces:55, backwater:56, bridges:46, docklands:47, carnival:46, ash:51,
    mills:42, moon:53, tokyo:50, salt:54, hakone:43, antigua:50, bergen:44, fiji:47,
    stockholm:53, kobe:50, leman:56, valdes:48, lisbon:48, singapore:48, monaco:48,
  };
  // The door leaves of the Lofoten hangar must also be visible from the
  // second approach. Angles here face the grid, with an offset in radians.
  const hangarView = {lofoten:.14};
  function faceApproaches(track,hero) {
    const limit=fronts[track.id];
    // Short editions of the patrol course must show the surfacing boat
    // on either approach rather than looking straight along the conning tower.
    const offset=track.id==="watch"&&track.length<1400?-.32:hangarView[track.id];
    if(!limit&&offset==null)return;
    const o=track.canonical(track.sprint?track.venue.span[0]*track.length:0);
    const p=hero.pose;
    const direction=Math.atan2(o.x-p.x,o.z-p.z);
    const diff=Math.atan(Math.tan(direction-p.yaw));
    const turn=offset!=null?SeaRace.math.deltaAngle(p.yaw,direction+offset)
      :Math.sign(diff)*Math.min(.84,Math.max(0,Math.abs(diff)-limit*Math.PI/180));
    if(!turn)return;
    hero.orientation={reason:"start-silhouette",proposedYaw:p.yaw,turn};
    p.yaw+=turn;
  }
  const sq=x=>x*x;
  const near=(a,b,r)=>sq(a.x-b.x)+sq(a.z-b.z)<r*r;
  const section=(t,q)=>q<t.branch.split?"approach":q<t.branch.merge?"M":"exit";
  const branchAt=(t,f)=>t.branch.split+t.branch.span*(t.reverse?1-f:f);
  const local=(t,edge,q)=>edge==="B"?(q-t.branch.split)*t.branch.ratio:
    q-(edge==="exit"?t.branch.merge:edge==="M"?t.branch.split:0);
  function put(track,key,model,point,q,r,h,params={}) {
    const plan=track.plan, id=track.id+"/"+key, edge=params.edgeId??section(track,q);
    const y=point.y??track.stillLevel(q);
    const pose={x:point.x,y,z:point.z,yaw:point.yaw};
    const minY=y-(params.draft??1), maxY=y+h;
    const a={stableId:id,meshId:model,pose,footprint:{radius:r},heightRange:[minY,maxY],
      lods:params.lods??[0,1,2],collider:params.collider??null,clearance:params.clearance??0,
      animation:params.animation??"none",shadow:params.shadow??"contact",sector:Math.floor(q/64),
      priority:params.priority??3,edgeId:edge,s:local(track,edge,q),progress:q,
      p:100*track.toWorld(q)/track.length,side:params.side??0,layer:params.layer??"shore",
      bounds:{min:[pose.x-r,minY,pose.z-r],max:[pose.x+r,maxY,pose.z+r]},
      seed:SeaRace.plans.seedFor(track.id,plan.identity.seed,params.layer??"shore",key),
      reason:params.reason??null};
    plan.anchors.push(a);
    return a;
  }

  function envelope(t) {
    const samples=[];
    for(let d=0;d<t.length;d+=2) {
      const p=t.canonical(d);samples.push({x:p.x,z:p.z,r:t.waterWidth});
    }
    for(let i=0;i<t.branchTable.length;i+=4) {
      const p=t.branchTable[i];
      samples.push({x:p.x,z:p.z,r:Math.max(39,t.widthAt(branchAt(t,i/(t.branchTable.length-1)),"B")+30)});
    }
    return samples;
  }
  function blocks(a,p,r) {
    const dx=p.x-a.x,dz=p.z-a.z;
    const along=dx*a.fx+dz*a.fz;
    return along>6 && along<a.length-r &&
      Math.abs(dx*a.fz-dz*a.fx)<r+a.spread*along/a.length;
  }
  function reserve(t) {
    const samples=envelope(t), discs=[], rays=t.plan.geography.sightLines;
    const L=t.length,d=t.venue;
    // Preserve reason and last rejected site even if a fallback is selected.
    const rejections=t.plan.runtime.rejections;
    function conflict(p,r,guard=true) {
      for(const o of samples) if(near(p,o,r+o.r+.04)) return "water";
      for(const o of discs) if(near(p,o,r+o.r+2)) return o.key;
      if(guard) for(const ray of rays) if(blocks(ray,p,r*.75)) return "sight";
      return null;
    }
    function sight(eye,point,spread,targetHeight=7) {
      const x=point.x-eye.x,z=point.z-eye.z,length=Math.hypot(x,z);
      rays.push({x:eye.x,z:eye.z,fx:x/length,fz:z/length,length,spread,targetHeight});
    }
    // A tangent is not a land parcel. Check the entire disk for both
    // normal offsets and the neighbouring stretches before accepting.
    function shore(key,mesh,p,side,r,h,gap,options={}) {
      if(mesh.startsWith("prop/")&&floating.has(mesh.slice(5)))
        options={...options,layer:"water",draft:4,animation:mesh==="prop/wreck"?"none":"moored"};
      const origin=L*p*.01;
      let first=null,last=null,attempts=0;
      const important=key==="H01";
      const guard=h>5 && !important;
      const berth=important&&SeaRace.berths?.[d.id]?.[t.difficulty];
      const depth=options.layer==="water"?Math.max(4,options.draft??0):1;
      if(berth) {
        const [degrees,range,delta]=berth;
        const rad=side*degrees*Math.PI/180;
        const q=t.toRace(origin+L*delta*.01),start=t.canonical(0), eye=t.canonical(L*options.face*.01);
        const point={x:start.x+range*(start.fx*Math.cos(rad)+start.rx*Math.sin(rad)),
          z:start.z+range*(start.fz*Math.cos(rad)+start.rz*Math.sin(rad))};
        point.yaw=Math.atan2(eye.x-point.x,eye.z-point.z);
        const reject=conflict(point,r,false);
        if(reject)throw Error(t.id+"/"+key+" alternate blocked by "+reject);
        const center=t.canonical(origin);
        const extra=Math.hypot(point.x-center.x,point.z-center.z);
        const reason={conflict:"water",site:"panorama",range,bearing:degrees*side,
          shiftMetres:delta*.01*L,extraMetres:extra};
        const anchor=put(t,key,mesh,point,q,r,h,{side,reason,draft:depth,...options});
        discs.push({x:point.x,z:point.z,r,key});
        rejections.push({id:key,first:"water",last:"water",count:1,station:p});
        return anchor;
      }
      // Look back at the last group from the reverse approach. Compressed
      // bends can send the bank normal behind the start, even at station 91.
      const sightStart=key==="C02"?t.canonical(t.sprint?d.span[1]*L:0):null;
      const outsideView=point=>{
        if(!sightStart)return false;
        const x=point.x-sightStart.x,z=point.z-sightStart.z;
        const forward=8-(x*sightStart.fx+z*sightStart.fz);
        const lateral=(x*sightStart.rx+z*sightStart.rz)*side;
        // Reduced motion holds the chase view. Keep the centre inside
        // the edge of the gate as seen from 21 m behind its plane.
        const pier=21*lateral/(forward+13);
        return lateral<2 || lateral>forward*.83 || forward<54 || forward>245 || pier>t.width-1.6;
      };
      // The outside of a hairpin can be the opposite side of the harbour.
      // Before receding into the background, look along the vacant arc of
      // the same bank. The whole base must clear both main and branch axes.
      function bay(wide) {
        const a=t.canonical(origin),focus=t.canonical(L*(options.face??p)*.01);
        const limit=wide?211:154,base=t.waterWidth+r+gap;
        const arc=[.18,.37,.56,.73,.92,1.08,1.23,1.36];
        const from=key==="R01"?-1:1;
        for(let distance=base;distance<=limit;distance+=8)for(const angle of arc) {
          const across=distance*Math.cos(angle);
          if(across<t.width+r*.4)continue;
          for(const direction of [from,-from]) {
            const offset=direction*distance*Math.sin(angle);
            const x=a.x+a.rx*side*across+a.fx*offset;
            const z=a.z+a.rz*side*across+a.fz*offset;
            const reject=conflict({x,z},r+Math.min(gap,wide?1.5:3),guard&&!wide);
            attempts++;
            if(reject){last=reject;continue;}
            if(wide&&guard&&rays.some(ray=>blocks({...ray,spread:1}, {x,z},r*.65)))continue;
            const yaw=Math.atan2(focus.x-x,focus.z-z);
            const reason={conflict:first,site:"bay",shiftMetres:0,extraMetres:distance-base,
              alongMetres:offset,bearing:direction*angle*180/Math.PI};
            const anchor=put(t,key,mesh,{x,z,yaw},t.toRace(origin),r,h,{side,reason,draft:depth,...options});
            discs.push({x,z,r,key});
            rejections.push({id:key,first,last,count:attempts-1,station:p});
            return anchor;
          }
        }
        return null;
      }
      const maxShift=Math.min(48,.03*L);
      const shifts=[0];
      for(let m=6;m<maxShift;m+=6) shifts.push(m,-m);
      const trials=[0,5,12,22,36,55,78,112,164,235,330,440,620,850,1120];
      for(const away of trials) for(const amount of shifts) {
        if(!important&&!sightStart&&!key.startsWith("FX")&&!amount&&(away===78||away===164)){
          const alternate=bay(away===164);
          if(alternate)return alternate;
        }
        const station=mod(origin+amount,L),q=t.toRace(station);
        let edge=t.waterWidth;
        const f=(station/L-d.split*.01)/((d.merge-d.split)*.01);
        if(side===d.side&&f>=0&&f<=1) {
          const i=Math.round(f*(t.branchTable.length-1));
          const alt=t.branchTable[i];
          edge=Math.max(edge,Math.abs(alt.offset)+39);
        }
        const lane=side*(edge+r+gap+away);
        const point=t.canonical(station,lane);
        const reject=outsideView(point)?"reverse-sight":conflict(point,r,guard && away<164);
        attempts++;
        if(reject) { first??=reject; last=reject; continue; }
        point.yaw+=side*Math.PI/2;
        if(options.face!=null){
          const eye=t.canonical(L*options.face*.01);
          point.yaw=Math.atan2(eye.x-point.x,eye.z-point.z);
        }
        const reason=first && {conflict:first,shiftMetres:amount,extraMetres:away};
        const anchor=put(t,key,mesh,point,q,r,h,{side,reason,draft:depth,...options});
        discs.push({x:point.x,z:point.z,r,key});
        if(first) rejections.push({id:key,first,last,count:attempts-1,station:p});
        return anchor;
      }
      if(sightStart) {
        // Second authored axis: a clear shelf along the return straight.
        // Keep the entire footprint behind the combined water envelope.
        const q=t.toRace(origin),focus=t.canonical(L*options.face*.01);
        for(let distance=85;distance<=510;distance+=4)for(const deg of [29,25,33,20,36,16,12,8]) {
          const u=deg*Math.PI/180;
          const across=side*Math.sin(u)*distance;
          const along=Math.cos(u)*distance;
          const point={x:sightStart.x+sightStart.rx*across-sightStart.fx*along,
            z:sightStart.z+sightStart.rz*across-sightStart.fz*along};
          point.yaw=Math.atan2(focus.x-point.x,focus.z-point.z);
          last=conflict(point,r);attempts++;
          if(last)continue;
          const reason={conflict:first,site:"return",range:distance,bearing:-deg*side,
            shiftMetres:0,extraMetres:Math.hypot(point.x-focus.x,point.z-focus.z)};
          const anchor=put(t,key,mesh,point,q,r,h,{side,reason,draft:depth,...options});
          discs.push({x:point.x,z:point.z,r,key});
          rejections.push({id:key,first,last:"reverse-sight",count:attempts-1,station:p});
          return anchor;
        }
      }
      throw Error(t.id+"/"+key+" blocked by "+last);
    }
    const spec=SeaRace.monuments.specs[d.id];
    const {hero}=t.plan.stations;
    const H=shore("H01","landmark/"+d.id,hero,d.side,spec.radius,spec.height,d.gap,
      {priority:1,face:d.id==="watch"?hero:d.split-4,animation:"landmark",draft:spec.draft??1,
        layer:spec.waterSite?"water":"shore"});
    faceApproaches(t,H);
    for(const station of [t.sprint?d.span[0]*100:0,d.split-4,d.merge+4]) sight(t.canonical(station*L*.01),H.pose,Math.min(18,spec.radius*.48),spec.height*.59);
    // The crane starts well behind the line. An unobstructed view from
    // the rider is insufficient on an oblique approach to a cliff.
    function boom(station,side,sign,target,spread) {
      const o=t.canonical(station,side*5);
      sight({x:o.x-sign*o.fx*72,z:o.z-sign*o.fz*72},target,spread,target===H.pose?spec.height*.59:7);
    }
    boom(t.sprint?d.span[0]*L:0,d.side,1,H.pose,Math.min(18,spec.radius*.48));
    const a=-Math.sign(d.bend);
    const w=t.width;
    const [left,right,floor,last]=d.props;
    const reverseView=shore("C02","prop/"+last,91,-a,17,18,Math.round(w*.7),
      d.id==="stockholm"?{face:83,layer:"water",draft:4,animation:"ferry"}:{face:83});
    sight(t.canonical(t.sprint?d.span[1]*L:0),reverseView.pose,9);
    boom(t.sprint?d.span[1]*L:0,-a,-1,reverseView.pose,9);
    SeaRace.viaducts.compile(t,conflict,discs);
    shore("A02","architecture/"+d.id,d.building,a,22,39,Math.round(w*.64),{face:d.building-6});
    shore("E01","emblem/"+d.id,Math.abs(d.emblem),Math.sign(d.emblem),16,32,Math.abs(d.emblem)>0?Math.round(w+8):24);
    shore("L01","prop/"+left,3,-1,12,11,Math.floor(w*.5),{face:0});
    shore("R01","prop/"+right,6,1,13,13,Math.round(w*.77),{face:1});
    t.plan.verification.establishing=t.reverse?reverseView.stableId:H.stableId;
    const depth=["T01","T04","T14","T17"].includes(d.region)?2.4:4.5;
    const q=t.toRace((hero-4)*L/100), bed=t.canonical((hero-4)*L/100,-d.side*t.width*.38);
    bed.y=t.stillLevel(q)-depth;
    put(t,"D01","bed/"+floor,bed,q,8,0,{layer:"bed",draft:3,side:-d.side});
    for(let i=0;i<3;i++) {
      const station=Math.abs(d.bend)-3+[0,3.2,7][i];
      shore("A03."+i,"nature/"+d.id,station,-a,16,19,5);
    }
    for(let i=0;i<2;i++) shore("C01."+i,"reef/"+d.id,d.merge+3+5*i,-d.side,11,5,7);
    shore("C03","prop/"+(a>0?left:right),97,-a,8,7,9,{face:94});
    // Optional catalogue entries are still mandatory renderable instances.
    // Flying volumes do not take a parcel from the bank below.
    for(const obj of SeaRace.exhibits?.forTrack(d.id)??[]) {
      const name="collection/"+obj.canonicalAssetId,
        opt={layer:obj.layer,draft:obj.draft??(obj.layer==="bed"?4.5:4),side:obj.side,animation:obj.animation,lods:obj.lods,priority:5};
      const d0=obj.p*L, q=t.toRace(d0);
      if(obj.actionKind) {
        const act=t.plan.runtime.actions.find(a=>a.edgeId==="M"&&a.kind===obj.actionKind);
        if(!act)throw Error(t.id+"/"+name+" action "+obj.actionKind);
        put(t,name,name,act,act.progress,obj.radius,obj.height,opt);
      } else if(obj.layer==="air" || obj.layer==="bed"&&!obj.offshore) {
        const air=obj.layer==="air";
        const point=t.canonical(d0,obj.side*(air?t.waterWidth+obj.radius+8:
          obj.surfaceExcursion?t.width+obj.radius+1.4:t.width*.45));
        point.y=t.stillLevel(q)-(air?0:obj.depth);
        point.yaw+=obj.side*Math.PI/2;
        put(t,name,name,point,q,obj.radius,obj.height,opt);
      } else {
        const a=shore(name,name,100*obj.p,obj.side,obj.radius,obj.height,9,opt);
        if(obj.layer==="bed") {
          a.pose.y-=obj.depth;
          a.bounds.min[1]=a.heightRange[0]-=obj.depth;
          a.bounds.max[1]=a.heightRange[1]-=obj.depth;
        }
      }
    }
    // Episodes bound to a local landmark reuse its physical support.
    // Sky lanes have an overhead exclusion instead of claiming the ground.
    // Trigger positions are directional. Placement and wind are canonical.
    for(const e of t.plan.events) {
      const fx=SeaRace.vignettes.spec(t,e);
      if(!fx)throw Error(t.id+"/"+e.id+" missing event "+e.visualCue);
      const {layer,radius,height,draft,side,station,attach}=fx;
      const meta={layer,side,draft,animation:e.visualCue,priority:3},name="event/"+e.visualCue;
      let a;
      if(attach) {
        const support=t.plan.anchors.find(o=>o.stableId===d.id+"/"+attach);
        if(!support)throw Error(d.id+"/"+e.id+" missing "+attach);
        a=put(t,e.id,name,support.pose,support.progress,radius,height,{...meta,side:support.side,layer:"event"});
        e.attachedTo=support.stableId;
      } else if(layer==="air"||layer==="bed") {
        const p=t.canonical(station*.01*L,side*(layer==="air"?t.waterWidth+4:.47*t.width));
        p.yaw+=side*Math.PI/2;
        a=put(t,e.id,name,p,t.toRace(station*.01*L),radius,height,meta);
      } else a=shore(e.id,name,station,side,radius,height,6,meta);
      e.sweptBounds=a.bounds;
      e.anchorId=a.stableId;
      const spectator=SeaRace.vignettes.trigger(t,e,a);
      e.plannedTrigger=e.trigger;
      e.trigger=spectator;
      e.edgeId=section(t,spectator);
      e.prewarn=Math.min(e.prewarn,spectator-10);
    }
  }

  function begin(t) {
    const {branch:b,plan,venue:d,length:L}=t;
    const at=p=>t.toRace(p*.01*L);
    put(t,"G00","start/"+d.id,t.path(0),0,t.width+2,18,{layer:"gate",clearance:8,priority:0});
    if(t.sprint) put(t,"G01","finish/"+d.id,t.path(t.finishDistance),t.finishDistance,t.width+2,18,
      {layer:"gate",clearance:8,priority:0});
    const alt=plan.alternatives[0];
    const signs=[
      ["A04",alt.approach],["A04.1",b.split-.01*L],["F01",b.split],["F03",b.merge],
    ];
    for(const [key,q] of signs) {
      const side=b.side;
      const p=t.path(q,side*(key==="A04"?t.waterWidth+4.5:t.widthAt(q)+4.8));
      put(t,key,"sign/"+d.passage,p,q,2.44,key==="A04"?7.85:6.96,
        {side:d.side,layer:"cue",priority:2,animation:"admission"});
    }
    // Each side of the entrance has the same emblem, facing both ways.
    for(const [i,f] of [.15,.25,.45,.55,.75,.85].entries()) {
      const q=branchAt(t,f);
      const p=t.routePath("B",q);
      const extent=Math.hypot((i===0||i===5?.15:.1)*b.length,t.widthAt(q,"B")+4);
      put(t,"F02."+i,"passage/"+d.passage,p,q,extent,b.clearance+(d.passage==="hoist"?15:10),
        {edgeId:"B",clearance:b.clearance,layer:"passage",priority:1});
    }
    SeaRace.actionPlan.compile(t);
    // Four paired charging stations shared by both directions, on common
    // reaches with enough room to avoid a decision while airborne.
    const range=d.split, back=100-d.merge;
    const fractions=[Math.min(13.5,range*.43),range*.79,d.merge+.28*back,d.merge+.68*back];
    for(const [i,p] of fractions.entries()) {
      const q=at(p), lane=t.sign*[-.19,.28,.04,-.31][i]*t.widthAt(q);
      const charge={...t.path(q,lane),lane,distance:q,station:i};
      plan.runtime.gates.push(charge);
      put(t,"TURBO."+i,"charge",charge,q,3.1,3.2,{layer:"trigger",priority:2});
    }
    plan.runtime.gates.sort((a,b)=>a.distance-b.distance);
  }

  function finish(t) {
    const {plan,venue:d}=t, {runtime}=plan;
    for(const p of t.ramps||[]) {
      if(!p) throw Error(d.id+" no safe ramp");
      p.y=t.stillLevel(p.distance);
      put(t,"RMP."+(p.index+1),"ramp",p,p.distance,5.9,2.4,{layer:"floating",animation:"moored",
        priority:2,reason:p.reason,collider:{type:"deck",x:p.x,z:p.z,yaw:p.yaw,halfWidth:3.35,length:9.6}});
    }
    let barrier=0,gauge=0;
    for(const [i,p] of [...(t.hazards?.fixed??[]),...(t.hazards?.cargo??[])].entries()) {
      const key=p.kind==="barrier"?"HAZ."+(++barrier):p.kind==="gauge"?"GAUGE."+(++gauge):"SUP."+i;
      // Remember the same identity in physics as in the placement plan.
      p.id=put(t,key,p.kind==="barrier"?"barrier/"+d.id:p.kind,p,p.distance,p.radius,p.top,{
        layer:p.mass?"floating":"hardware",priority:2,side:p.side,reason:p.reason,
        draft:p.kind==="gauge"?4:1,animation:p.kind==="gauge"?"float":undefined,
        collider:{type:p.mass?"buoyant":"static",x:p.x,z:p.z,radius:p.radius,top:p.top}}).stableId;
    }
    const sectors=Array.from({length:Math.ceil(t.length/64)},(_,i)=>({id:i,anchors:[],edges:[],solids:[]}));
    const ids=new Map();
    for(const a of plan.anchors) {
      const sector=sectors[Math.min(a.sector,sectors.length-1)];
      sector.anchors.push(a.stableId);
      if(a.collider) sector.solids.push(a.stableId);
      if(!ids.has(a.meshId)) ids.set(a.meshId,[]);
      ids.get(a.meshId).push(a.stableId);
    }
    for(const e of plan.edges) for(const sector of sectors)
      if(e.start<(sector.id+1)*64&&e.end>=sector.id*64) sector.edges.push(e.id);
    runtime.sectors=sectors;
    runtime.resources=[...ids.keys()];
    runtime.batches=[...ids.entries()].map(([meshId,instances])=>({meshId,instances}));
    runtime.memoryEstimate=t.branchTable.length*96+plan.anchors.length*640+
      plan.edges.reduce((n,e)=>n+e.sampleTable.length*144,0)+runtime.markers.length*128;
    const hero=plan.anchors.find(a=>a.stableId===d.id+"/H01");
    plan.verification.metrics.sightlineMetres=plan.geography.sightLines[0].length;
    plan.verification.metrics.rejected=runtime.rejections.length;
    plan.verification.metrics.heroHeight=hero.heightRange[1]-hero.pose.y;
  }
  return Object.freeze({begin,reserve,finish,put,blocks,branchAt});
})();
