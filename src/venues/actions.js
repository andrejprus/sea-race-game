"use strict";

// The same local frames anchor the flume, its warning, the forcing term and
// the pilot's line. Width and reach are half-extents in metres, any offset
// is a fraction of the available lane. Side is canonical even in reverse.
// type, lateral offset, width, reach, strength, period (s), bearing (rad).
SeaRace.actionPlan = (() => {
  const layouts = {
    delta:      [["flow",-.37,7,28,3.8,5.1,.95],["flow",.13,7,29,4.4,6.6,-.51]],
    ice:        [["surge",.32,10,26,.42,4.8,1.3],["floe",-.44,4,12,1.5,9.3,.54]],
    mangrove:   [["flow",.35,11,38,3.4,7.3,-1.23],["flow",.16,7,41,4.6,6.4,.74]],
    industrial: [["wake",.42,12,41,.43,3.7,-.8],["foam",-.19,6,25,.52,3.9,.26]],
    caldera:    [["vent",-.34,3,6,6.3,4.3,.47],["vent",.28,3,4,4.7,3.2,-.37]],
    coral:      [["shelf",.47,6,16,.91,0,0],["shelf",-.23,6,31,1.14,0,0]],
    pearl:      [["tide",-.3,9,38,2.1,14,.32],["tide",.17,7,34,4.3,10,.25]],
    borabora:   [["swell",.33,10,35,.44,3.1,.12],["swell",-.14,6,38,.51,2.6,.76]],
    fiji:       [["chop",.24,10,29,.28,2.7,.64],["chop",-.15,6,19,.42,2.2,-.38]],
    maldives:   [["shelf",-.5,8,15,1.2,0,0],["shelf",.29,5,21,.89,0,0]],
    aurora:     [["swell",.19,15,41,.51,4.1,-.38],["wake",.15,7,39,.32,2.2,-.83]],
    glacier:    [["floe",.59,6,9,1.7,8,.35],["floe",-.52,4,7,1.54,8.2,.73]],
    polaris:    [["flow",-.43,8,25,2.7,5.5,1.24],["flow",.34,6,17,3.1,4.8,-1.19]],
    ushuaia:    [["gust",.27,11,27,5.6,8.6,-1.44],["gust",-.28,8,35,7.3,6.2,1.48]],
    volcano:    [["vent",.26,4,6,6.32,5.3,-.25],["mist",-.37,6,28,.76,4.8,.57]],
    obsidian:   [["swell",.39,14,32,.48,3.9,-.49],["swell",-.46,6,28,.36,3.5,.33]],
    vanuatu:    [["vent",-.24,3,5,5.7,3.9,.14],["vent",.38,4,7,6.2,5.2,.48]],
    reunion:    [["surge",.12,12,37,.63,6.1,1.57],["surge",.24,7,31,.49,5.4,-1.53]],
    harbor:     [["wake",-.23,11,37,.23,3.6,.88],["wake",.16,6,22,.24,2.8,-.25]],
    mills:      [["tide",.46,8,26,1.4,6,.47],["shelf",-.31,6,18,1.3,0,0]],
    mykonos:    [["gust",-.21,13,34,5.6,5.5,-1.44],["gust",.17,7,22,6.1,3.7,1.45]],
    curacao:    [["flow",.24,9,23,2.1,6.6,.85],["flow",.12,7,31,2.3,9.2,-.4]],
    lisbon:     [["flow",-.43,8,18,1.95,6,-.87],["flow",-.38,6,22,2.4,4.5,1.4]],
    bridges:    [["wake",.39,12,31,.34,4.2,-.63],["flow",.28,7,36,2.8,7.8,.26]],
    express:    [["jet",-.31,7,12,3.4,3.82,1.4],["jet",.29,5,10,3.86,3.4,-1.5]],
    kobe:       [["tide",-.38,8,27,2.6,9.3,1.1],["swirl",.24,7,16,3.73,7,.6]],
    yokohama:   [["flow",.29,12,42,3.1,5.2,.84],["flow",-.24,6,33,3.77,4.3,-.97]],
    stockholm:  [["flow",-.4,10,31,3.2,8.2,1.04],["flow",.29,6,29,3.38,7.6,-.94]],
    backwater:  [["weed",-.35,8,21,.94,0,0],["weed",.47,5,18,.74,0,0]],
    carnival:   [["foam",.43,8,27,.56,4.4,-.78],["chop",-.14,7,16,.24,2.7,.26]],
    ash:        [["oil",-.32,8,25,.8,0,0],["oil",.21,6,22,.69,0,0]],
    suez:       [["lock",.23,11,31,1.74,9,.21],["tide",.29,6,38,3.4,8,-.2]],
    orchid:     [["weed",-.41,9,29,.9,0,0],["weed",-.3,5,17,.83,0,0]],
    roots:      [["chop",-.1,12,27,.27,2.5,-.35],["flow",.28,7,28,2.5,5.3,-1.4]],
    samoa:      [["swirl",-.3,12,15,3.48,6.2,.7],["swirl",.28,7,11,3.56,6.7,-.81]],
    zanzibar:   [["foam",.29,8,21,.52,4.6,.18],["flow",-.18,7,21,2.24,4.8,1.6]],
    breaker:    [["swell",-.3,11,32,.32,3.2,.48],["swell",-.24,7,28,.34,3.3,-.52]],
    watch:      [["surge",.3,13,32,.43,4.9,.38],["wake",.17,7,26,.51,3.4,.7]],
    lofoten:    [["wake",.26,12,32,.32,3.8,-.7],["wake",-.14,7,25,.38,3.2,.51]],
    hurghada:   [["flow",.43,9,21,2.4,5.4,-1.1],["foam",.25,6,31,.53,5,.36]],
    arenas:     [["wake",-.23,13,37,.5,4.1,-.54],["surge",.23,6,28,.42,5.6,.8]],
    copper:     [["chop",.26,11,31,.33,2.6,-.48],["chop",.21,7,24,.24,2.1,.49]],
    docklands:  [["foam",.13,11,34,.5,6.2,.53],["flow",.24,7,24,2.1,7.44,-.7]],
    bergen:     [["wake",.32,9,27,.31,3.4,-.84],["wake",-.27,6,31,.43,4.1,.39]],
    stavanger:  [["jet",-.33,7,11,4.12,5.2,1.52],["jet",.23,6,8,3.8,6.8,-1.28]],
    fjord:      [["curtain",.28,11,9,2.4,5.2,-1.4],["curtain",-.32,8,7,2.7,5.5,1.25]],
    beacons:    [["mist",.18,13,35,.82,8.6,.15],["mist",.21,7,27,.69,8.4,.24]],
    geiranger:  [["curtain",-.12,13,8,2.1,6.8,1.16],["curtain",.23,8,12,2.85,5.34,-1.34]],
    tromso:     [["floe",-.58,6,14,1.8,9.1,-.44],["floe",.51,5,11,1.6,6.8,.4]],
    bear:       [["swell",.31,9,31,.37,4.74,.56],["swell",-.21,7,28,.45,3.4,-.34]],
    canyon:     [["lock",-.13,12,29,2.6,8,.29],["flow",.28,7,31,3.3,6.1,2.85]],
    dunes:      [["gust",.13,14,41,7.1,6.6,-1.53],["gust",-.29,7,37,6.1,7.7,1.48]],
    salt:       [["shelf",.38,8,28,1.32,0,0],["shelf",-.32,6,27,1.23,0,0]],
    fiesta:     [["gust",-.27,13,36,6.61,8.3,1.27],["gust",.23,7,24,7.7,5.8,-1.36]],
    aqaba:      [["flow",.23,12,29,3.23,8.4,-1.4],["flow",-.18,7,28,3.4,6.5,1.54]],
    fan:        [["shelf",.47,7,13,1.45,0,0],["flow",-.22,6,33,2.8,7.9,.18]],
    amber:      [["flow",-.27,11,19,3.1,4.7,-1.36],["flow",.32,6,21,2.4,4.1,1.32]],
    thunder:    [["surge",.24,14,36,.57,6.1,1.35],["wake",-.17,7,29,.39,3.7,-.51]],
    lucia:      [["chop",.19,13,32,.28,3.12,.8],["chop",.24,7,27,.37,2.85,-.37]],
    reykjavik:  [["mist",.22,10,28,.79,4.12,.35],["jet",-.21,6,14,3.36,5.3,1.54]],
    rhodes:     [["flow",.32,9,19,2.8,5.3,1.26],["flow",-.27,6,17,2.43,5.7,-1.4]],
    crete:      [["flow",-.2,12,35,2.81,7.7,.46],["tide",.28,7,26,3.4,7.6,-.67]],
    antigua:    [["swell",.32,10,23,.31,3.73,-.37],["foam",.13,7,26,.47,4.6,.28]],
    jamaica:    [["mist",-.27,12,34,.92,6.7,-.54],["mist",.34,7,29,.86,6.5,.23]],
    okinawa:    [["flow",.31,9,26,2.7,4.78,-1.24],["flow",.28,6,17,3.15,4.1,1.19]],
    karst:      [["flow",.26,11,27,4.1,5.25,-1.57],["flow",-.27,7,24,3.85,5.25,-1.4]],
    terraces:   [["lock",-.13,12,29,2.3,7.23,-.32],["flow",.21,7,26,3.5,6.7,.51]],
    bled:       [["weed",.42,8,22,.69,0,0],["weed",-.39,5,21,.85,0,0]],
    hakone:     [["mist",.32,11,31,.81,4.8,.7],["jet",-.21,5,10,3.76,4.73,1.4]],
    chiloe:     [["flow",-.32,9,19,2.65,5,1.33],["tide",.28,6,26,3.38,5.5,-.4]],
    neon:       [["jet",.31,10,13,3.74,4.3,-1.49],["jet",-.33,6,16,3.86,4.3,1.38]],
    laser:      [["swirl",.27,11,15,3.7,7.2,-.3],["swirl",-.31,7,11,3.25,7.1,.7]],
    tokyo:      [["wake",.28,9,33,.27,3.7,-.38],["foam",.26,7,22,.42,4,.27]],
    jeddah:     [["swirl",.23,12,16,3.2,6,.48],["swirl",-.28,7,9,3.47,5.5,-.51]],
    singapore:  [["swirl",-.23,11,14,3.73,7.8,-.56],["swirl",.16,7,9,3.98,7.2,.72]],
    pine:       [["foam",-.34,9,26,.52,5.8,.38],["flow",.27,7,33,2.84,4.7,-1.27]],
    cedar:      [["wave",-.31,10,27,.31,3.6,-.51],["flow",.18,7,29,2.75,6.5,.4]],
    gust:       [["gust",.26,11,31,6.6,6.6,1.43],["gust",-.16,6,28,7.24,5.5,-1.42]],
    valdes:     [["tide",.28,11,38,2.6,9.2,-.44],["tide",-.26,7,36,3.7,8.2,.56]],
    mauritius:  [["surge",-.16,12,32,.54,4.8,.45],["surge",.23,7,29,.46,4.3,-.21]],
    marina:     [["jet",.24,9,11,4.15,4.4,-1.42],["jet",-.23,7,12,3.95,4.7,1.44]],
    santorini:  [["flow",.13,9,31,3.2,5.1,-1.31],["flow",.18,7,31,3.6,5.76,1.32]],
    barbados:   [["swell",.26,11,36,.44,3.3,.35],["swell",.14,7,33,.49,3.1,-.57]],
    tahiti:     [["foam",.34,11,27,.6,5.3,.66],["shelf",-.37,6,18,1.37,0,0]],
    monaco:     [["flow",.26,10,19,2.61,6.2,1.31],["flow",-.28,7,17,3.08,4.32,-1.34]],
    como:       [["jet",.22,9,15,3.6,4.1,-1.27],["jet",-.21,6,12,3.91,3.8,1.34]],
    lugano:     [["tide",-.39,11,31,2.33,7.4,-.36],["flow",.21,7,24,2.7,6,.33]],
    garda:      [["flow",.31,11,31,3.3,7.8,-.57],["flow",-.16,7,27,3.7,6.3,.29]],
    leman:      [["mist",-.33,13,33,.72,8.7,.48],["jet",-.19,7,11,3.8,6.3,1.37]],
    bariloche:  [["swell",-.1,11,31,.42,3.7,.28],["foam",.16,7,17,.51,3.8,.22]],
    whaling:    [["surge",-.12,13,36,.59,6.94,-1.35],["surge",.26,7,37,.47,6.4,-1.24]],
    stadium:    [["swell",.18,14,43,.62,3.6,Math.PI],["swell",-.17,7,28,.27,2.3,Math.PI]],
    spinnaker:  [["wake",-.13,14,37,.46,3.5,.51],["wake",.24,7,29,.34,3.7,-.47]],
    regatta:    [["wake",.16,11,38,.4,4.1,-.74],["wake",.24,7,37,.39,3.7,.83]],
    dahab:      [["swirl",-.27,13,16,4.76,9.5,-1.3],["swirl",-.21,8,11,4.22,8.7,1.21]],
    gulls:      [["swell",-.18,11,33,.39,4.7,.35],["foam",.23,7,21,.47,5.4,.14]],
    moon:       [["surge",.24,9,31,.44,5.3,-.47],["swell",.13,7,24,.51,4.74,.33]],
    naxos:      [["chop",-.26,9,24,.34,2.5,-.34],["surge",.32,7,29,.36,5.1,.14]],
    crown:      [["surge",.21,11,29,.44,6.3,.63],["foam",-.16,7,29,.45,5.1,.47]],
    seychelles: [["wake",-.16,13,38,.51,4.3,-.87],["swell",.22,7,32,.5,4.1,.77]],
  };
  const kinds = new Set("flow tide jet swirl shelf lock vent mist curtain oil weed gust surge wake swell wave chop foam floe".split(" "));
  const signs = {bank:1,mid:2,tip:4,release:8};
  function cell(t,key,line,progress,edge,mask) {
    const [kind,position,w,reach,strength,period,angle]=line;
    if(!kinds.has(kind)||!line.slice(1).every(Number.isFinite)||Math.abs(position)>=1||
       w<=0||reach<=0||strength<=0||period<0) throw Error(t.id+" action "+key);
    const lane=position*t.widthAt(progress,edge)*t.sign;
    const point=t.routePath(edge,progress,lane);
    for(const dir of ["fx","fz","rx","rz"])point[dir]*=t.sign;
    point.yaw=Math.atan2(point.fx,point.fz);
    point.y=t.stillLevel(progress);
    const length=Math.min(reach,edge==="B"?.153*t.branch.length:.046*t.length);
    const id=t.id+"/"+key,frequency=period?Math.PI*2/period:0;
    const ux=Math.sin(angle)*point.rx+Math.cos(angle)*point.fx;
    const uz=Math.sin(angle)*point.rz+Math.cos(angle)*point.fz;
    const speed=Math.max(2.4,Math.min(7.5,period*1.56));
    const a=SeaRace.reservations.put(t,key,"action/"+t.venue.mechanic,point,progress,Math.hypot(w,length),
      kind==="vent"?8:kind==="curtain"?16:4,{edgeId:edge,layer:"trigger",animation:kind,priority:2});
    const frame={...point,id,key,kind,lane,width:w,length,progress,edgeId:edge,mask,strength,
      ux,uz,frequency,k:frequency/speed,period,angle,phase:t.venue.bend*.126,range:a.footprint.radius};
    t.plan.runtime.actions.push(frame);
    return frame;
  }
  function compile(t) {
    const d=t.venue, b=t.branch, layout=layouts[t.id];
    const q=(b.split+b.merge)*.5;
    t.plan.runtime.actions=[];
    cell(t,"ACT.M",layout[0],q,"M",signs.mid);
    cell(t,"ACT.B",layout[1],q,"B",signs.tip);
    // The first bend previews the material on the outside of its apex.
    // The return bend gives a reverse rider equivalent warning and a choice.
    const preview=(line,side)=> {
      const [type,,w,len,k,period,angle]=line;
      const derived=({vent:"mist",floe:"shelf",lock:"flow",foam:"chop",curtain:"flow",swirl:"tide"})[type]||type;
      const v=derived==="shelf"?1.5:derived==="mist"?.52:derived==="chop"?.235:k*.76;
      return [derived,side*.54,Math.min(w+1,7.2),Math.min(21,Math.max(14,len*.68)),v,period||4.3,angle];
    };
    const f=Math.min(d.split-4,Math.max(12,Math.abs(d.bend)));
    const back=d.merge+(100-d.merge)*.34;
    for(const [key,line,p,flag] of [
      ["ACT.A",preview(layout[0],-Math.sign(d.bend)),f,signs.bank],
      ["ACT.C",preview(layout[1],-d.side),back,signs.release],
    ]){
      const progress=t.toRace(t.length*p*.01);
      const edge=progress<b.split?"approach":"exit";
      cell(t,key,line,progress,edge,flag);
    }
    for(const z of t.plan.zones) z.actions=t.plan.runtime.actions.filter(a=>a.edgeId===z.edgeId).map(a=>a.id);
  }
  function signal(a,time) {
    return Math.sin(a.frequency*time+a.phase);
  }
  return Object.freeze({compile,signal,kinds});
})();
