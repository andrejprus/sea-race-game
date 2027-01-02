"use strict";

// Placement and contact use the same poses. Canonical support stations are
// independent of race direction. Only the faces of the decks turn round.
SeaRace.furniture = (() => {
  const close=(a,b,r)=>(a.x-b.x)**2+(a.z-b.z)**2 < r*r;
  const {mod}=SeaRace.channels;
  function oneWay(t,position) {
    const {length:L,venue:d,branch:b}=t;
    const kick=t.openingRamp?.distance??30;
    const first=position(t,kick,0);
    if(!first) throw Error(t.id+" missing start deck");
    const result=[first];
    const nominal=(t.reverse?[d.r3,d.r2]:[d.r2,d.r3]).map(p=>t.toRace(p*.01*L));
    const charged=t.plan.runtime.gates;
    for(const [i,target] of nominal.entries()) {
      // The design station is the lip, not the midpoint of the deck.
      let best=Infinity, winner=null;
      for(let j=0;j<=92;j++) {
        const shift=(j%2?1:-1)*Math.ceil(j/2)*3;
        const distance=target-4.8+shift;
        if(distance<88 || distance>t.finishDistance-66) continue;
        if(i===0?distance>b.split-87:distance<b.merge+36) continue;
        if(charged.some(g=>Math.abs(g.distance-distance)<15)) continue;
        const bend=t.path(distance+25).curvature;
        const lane=(Math.abs(bend)<.002?b.side:Math.sign(bend))*Math.min(5.5,t.widthAt(distance)*.35);
        const point=t.path(distance,lane);
        let risk=Math.abs(shift)*.05;
        for(const s of [-12,0,9,24,39,55]) {
          const land=t.path(distance+s);
          const deviation=Math.abs((point.x+s*point.fx-land.x)*land.rx+
            (point.z+s*point.fz-land.z)*land.rz);
          risk+=Math.max(0,deviation-.6*t.widthAt(distance+s))**2+Math.abs(land.curvature)*8;
        }
        if(risk<best) {
          best=risk;winner={...point,index:i+1,distance,lane,shift,lip:distance+4.8,edgeId:"M"};
        }
      }
      if(!winner) throw Error(t.id+" no safe deck "+(i+2));
      if(winner.shift) winner.reason={conflict:"runout",shiftMetres:winner.shift};
      result.push(winner);
    }
    return result;
  }

  function ramps(t,position) {
    // Reserve room for both launch directions before placing a single buoy.
    // The second view uses the very same curve and physical sprint endpoints.
    const flip=q=>mod(t.finishDistance-q,t.length), sign=-t.sign;
    const opposite={...t,reverse:!t.reverse,sign,
      branch:{split:flip(t.branch.merge),merge:flip(t.branch.split),side:-t.branch.side},
      widthAt:q=>t.widthAt(flip(q)),toRace:q=>flip(t.toRace(q)),
      plan:{runtime:{gates:t.plan.runtime.gates.map(g=>({distance:flip(g.distance)}))}},
      openingRamp:t.id==="stadium"?t.reverse?{distance:31,lane:2.4}:{distance:26,lane:.35}:null,
      path(q,lane=0) {
        const a=t.path(flip(q),-lane);
        a.fx=-a.fx;a.fz=-a.fz;a.rx=-a.rx;a.rz=-a.rz;
        a.yaw=Math.atan2(a.fx,a.fz);a.curvature=-a.curvature;
        return a;
      },
    };
    const result=oneWay(t,position);
    t.plan.runtime.runouts=result.map(p=>({...p})).concat(oneWay(opposite,position));
    return result;
  }

  function markers(t) {
    const {branch:b,plan:{runtime:rt}}=t;
    if(rt.markers.length) return rt.markers;
    let ordinal=0;
    function put(q,side,edge) {
      const width=t.widthAt(q,edge);
      const p=t.routePath(edge,q,side*width);
      const inward=side===(edge==="B"?-b.side:b.side);
      const gap=t.dividerAt(q,edge);
      if(inward && q>=b.split-15 && q<=b.merge+15 && !Number.isFinite(gap)) return;
      if(edge==="B" && !inward && !Number.isFinite(gap)) return;
      if(rt.runouts.some(r=>close(p,r,5.3))) return;
      if(rt.markers.some(m=>close(p,m,3.8))) return;
      const turn=t.routePath(edge,q-5).curvature;
      rt.markers.push({...p,d:q,side,edgeId:edge,ordinal:ordinal++,
        sign:Math.abs(turn)>.0105 && side*turn<0 && Math.round(q/16)%2===0});
    }
    const pairs=Math.round(t.length/16);
    for(let i=1;i<pairs;i++){
      const q=t.toRace(t.length*i/pairs);
      if(t.sprint&&(q<18 || q>t.finishDistance-18)) continue;
      for(const s of [-1,1]) put(q,s*t.sign,"M");
    }
    const count=Math.ceil(b.length/13.5);
    for(let i=1;i<count;i++){
      const q=SeaRace.reservations.branchAt(t,i/count);
      for(const s of [-1,1]) put(q,s*t.sign,"B");
    }
    rt.markers.sort((a,b)=>a.d-b.d||a.side-b.side);
    return rt.markers;
  }
  function hazardLayout(t,shapes) {
    const {venue:d,length:L,plan:{runtime:rt}}=t;
    const fixed=[],cargo=[],buoys=markers(t),positions=SeaRace.places?.sites[t.id];
    const ramps=rt.runouts;
    const {radius,top}=positions??shapes.barrier;
    const water=[];
    for(let i=0;i<L;i+=3) water.push(t.canonical(i));
    const branch=t.branchTable.filter((_,i)=>!(i%5));
    const bridges=SeaRace.bridgeStations?.(t)??[];
    rt.bridges=bridges;
    function at(distance,lane,kind) {
      const p=t.canonical(distance,lane), q=t.toRace(distance);
      return {x:p.x,z:p.z,y:t.stillLevel(q),yaw:p.yaw,distance:q,side:Math.sign(lane),
        kind,edgeId:"M",...shapes[kind]};
    }
    for(const s of bridges) for(const side of [-1,1])
      fixed.push(at(s,side*(t.width+9),"pier"));
    function mount(kind,station,side,offset,required=false) {
      const gauge=kind==="gauge";
      let reason=null;
      for(let j=0;j<125;j++) {
        const shift=(j%2?1:-1)*Math.ceil(j/2)*2.5;
        const u=mod(station*.01*L+shift,L),q=t.toRace(u);
        if(gauge) {
          const c=t.plan.geography.lock;
          if(u<c.first-6||u>c.last+6)continue;
        }else if(u<74 || u>L-74 || (t.sprint&&(q<56||q>t.finishDistance-56))) continue;
        const lane=required?Math.max(9.25+radius,t.widthAt(q)-.7):t.widthAt(q)+offset;
        const a=at(u,side*lane,kind);
        if(required) Object.assign(a,{radius,top});
        const r=a.radius;
        const collision=water.some(p=>close(a,p,Math.min(lane-.1,8.75+r)))?"other reach":
          branch.some(p=>close(a,p,10.6+r))?"bypass":
          ramps.some(p=>close(a,p,11+r))?"deck":
          rt.gates.some(p=>close(a,p,5+r))?"charge":
          buoys.some(p=>close(a,p,r+1.9))?"buoy":
          kind==="shore" && t.plan.anchors.some(o=>(o.layer==="shore"||o.layer==="water") &&
            close(a,o.pose,r+o.footprint.radius+2))?"reservation":
          fixed.some(p=>close(a,p,r+p.radius+2))?"support":
          cargo.some(p=>close(a,p,r+p.radius+4))?"cargo":null;
        if(collision){reason??=collision;continue;}
        if(shift) {
          a.reason={conflict:reason??"grid",shiftMetres:shift};
          rt.rejections.push({id:kind+"@"+station,first:reason??"grid",count:j,station});
        }
        (kind==="cargo"?cargo:fixed).push(a);
        return;
      }
      if(required||gauge) throw Error(t.id+" blocked "+kind+"@"+station+" "+reason);
    }
    for(const [i,station] of [11,t.plan.stations.hero+3,91].entries())
      mount("barrier",station,d.sides[i]==="R"?1:-1,0,true);
    const lock=t.plan.geography.lock;
    if(lock)for(const station of [lock.first,lock.last])mount("gauge",station*100/L,lock.bank,4.2);
    for(const side of [-1,1]) {
      const station=side===d.side?d.building:d.merge+12;
      mount("shore",station,side,31);
      mount("rock",station+4.5,side,8);
      mount("rock",station+12.5,-side,5);
      mount("cargo",station+7,side,2);
    }
    return {fixed,cargo,bridges,path:t.path};
  }
  return Object.freeze({ramps,markers,hazardLayout});
})();
