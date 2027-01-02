"use strict";

// Architectural sections of the short channels, independent of the
// landmark studio. Entries are centreline fractions, physical roof height
// in metres, spacing of longitudinal ribs in metres and the warning motif.
// An open reach has no roof. Its 24 m clearance is a free flight envelope.
SeaRace.passages=(()=>{
  const drawings={
    // Interchange, glacier, roots, crane berth and geothermal cavern.
    parking:   ["garage",.18,.71,12.5,12,"parking"],
    tube:      ["ice",.18,.84,8.6,7,"hole"],
    roots:     ["roots",.21,.81,10.4,11,"basket"],
    hoist:     ["crane",.25,.71,13.6,15,"chevron"],
    lava:      ["basalt",.15,.82,13.6,6,"slit"],
    // T01
    reef:      ["coral",.17,.77,24,11,"fan"],
    shell:     ["shell",.25,.74,15,12,"pearl"],
    bungalow:  ["stilts",.21,.64,11,14,"palm"],
    canoe:     ["canoes",.24,.79,24,15,"prow"],
    manta:     ["glass",.28,.73,10.4,9,"window"],
    // T02
    dishes:    ["dishes",.19,.76,24,18,"dish"],
    station:   ["ice",.21,.61,12,9,"light"],
    impact:    ["crystal",.16,.83,24,12,"crater"],
    snow:      ["snow",.15,.78,11.4,9,"door"],
    // T03
    vault:     ["basalt",.22,.65,13.4,8,"spike"],
    basalt:    ["palisade",.21,.75,24,8,"vents"],
    organ:     ["pipes",.24,.8,17,11,"pipe"],
    crust:     ["basalt",.29,.81,11.6,7,"slit"],
    // T04
    arcade:    ["market",.23,.81,11,9,"lamp"],
    wheel:     ["woodbridge",.31,.61,8.7,9,"paddle"],
    stucco:    ["arcade",.18,.77,14,10,"sail"],
    swing:     ["bridge",.2,.73,13,16,"wheel"],
    aqueduct:  ["aqueduct",.24,.72,9.3,11,"diamond"],
    // T05
    leaf:      ["bridge",.32,.68,15,12,"counterweight"],
    platform:  ["rail",.17,.8,12,10,"light"],
    spiral:    ["garage",.22,.71,14,9,"helix"],
    carDeck:   ["hulls",.23,.78,12.6,12,"door"],
    clock:     ["arcade",.19,.82,16,12,"clock"],
    // T06
    net:       ["roots",.23,.81,13,16,"net"],
    wheelHub:  ["wheel",.19,.76,17,18,"hub"],
    turbine:   ["wreck",.27,.77,11,11,"propeller"],
    drain:     ["sluice",.17,.69,12.4,13,"grid"],
    // T07
    lilies:    ["lilies",.17,.76,24,13,"lily"],
    hollow:    ["timber",.16,.73,14,7,"knot"],
    temple:    ["temple",.24,.76,16,11,"gong"],
    bazaar:    ["market",.21,.79,18,11,"ladle"],
    // T08
    dock:      ["dock",.26,.72,16,11,"bollard"],
    hangar:    ["hangar",.19,.76,13,10,"light"],
    yard:      ["dock",.25,.66,14,13,"anchor"],
    drydock:   ["dock",.18,.82,17,14,"corner"],
    wing:      ["wing",.32,.69,14,16,"cap"],
    // T09
    chute:     ["copper",.18,.78,24,12,"ladle"],
    breach:    ["wreck",.18,.72,14.4,8,"door"],
    warehouse: ["hangar",.24,.81,14,12,"crate"],
    rig:       ["rig",.19,.71,15,11,"drill"],
    // T10
    cascade:   ["falls",.21,.81,16,9,"lamp"],
    headland:  ["rocks",.21,.7,24,12,"beacon"],
    grotto:    ["cavern",.18,.74,9.4,8,"teeth"],
    veil:      ["falls",.15,.72,18,8,"windows"],
    prism:     ["prism",.21,.7,14,10,"glass"],
    // T11
    spillway:  ["sluice",.16,.78,18,14,"slash"],
    sphinx:    ["temple",.25,.69,13,9,"sphinx"],
    saltbar:   ["salt",.23,.76,24,10,"crystal"],
    ropes:     ["ropes",.16,.82,17,16,"knot"],
    cistern:   ["aqueduct",.18,.71,11,9,"tile"],
    // T12
    ledge:     ["cavern",.19,.81,8.6,6,"arch"],
    mineral:   ["crystal",.16,.86,13,6,"spike"],
    service:   ["pipes",.19,.72,12,9,"alarm"],
    cavern:    ["cavern",.17,.79,14,7,"torch"],
    pipes:     ["pipes",.21,.8,12,8,"pipe"],
    // T13
    moat:      ["fort",.21,.78,15,14,"shield"],
    labyrinth: ["ruins",.16,.78,11,8,"spiral"],
    cabin:     ["hulls",.18,.76,16,10,"porthole"],
    powder:    ["fort",.28,.73,13,11,"barrel"],
    lion:      ["temple",.2,.82,12,13,"lamp"],
    // T14
    paw:       ["slate",.19,.81,12.7,7,"fang"],
    bowls:     ["terrace",.2,.69,24,10,"disc"],
    courtyard: ["arcade",.24,.78,14,13,"bell"],
    torii:     ["torii",.16,.8,15,12,"knot"],
    stilts:    ["stilts",.23,.79,9,10,"basket"],
    // T15
    metro:     ["rail",.15,.82,11.8,8,"bracket"],
    display:   ["screens",.19,.78,15,16,"screen"],
    helix:     ["helix",.21,.83,16,8,"helix"],
    funnels:   ["trees",.22,.69,24,15,"halo"],
    // T16
    conveyor:  ["trestle",.16,.79,14,9,"ring"],
    drainage:  ["sluice",.27,.76,11,12,"spool"],
    tower:     ["rig",.23,.84,18,15,"propeller"],
    bones:     ["ribs",.19,.75,13.4,7,"rib"],
    gears:     ["trestle",.18,.81,11.8,12,"gear"],
    // T17
    slide:     ["chute",.17,.83,16,10,"stripe"],
    pool:      ["glass",.26,.69,13,10,"bell"],
    stage:     ["screens",.21,.74,14,12,"speaker"],
    mask:      ["canoes",.2,.84,24,14,"mask"],
    roulette:  ["roulette",.15,.81,12,9,"dots"],
    // T18
    fountains: ["jets",.19,.82,24,13,"drops"],
    cable:     ["cable",.24,.74,9.8,12,"cabin"],
    castle:    ["fort",.25,.73,14,11,"vine"],
    mist:      ["jets",.27,.84,24,16,"halo"],
    ski:       ["ski",.22,.72,19,12,"ski"],
    // T19
    ribs:      ["ribs",.17,.66,16,8,"bone"],
    arena:     ["arena",.15,.81,19,14,"number"],
    trimaran:  ["hulls",.18,.81,13,10,"ribbon"],
    lead:      ["sails",.19,.78,24,13,"flag"],
    lip:       ["rocks",.17,.81,24,12,"spiral"],
    // T20
    beak:      ["halo",.2,.78,17,11,"feather"],
    halo:      ["halo",.18,.79,16,13,"crescent"],
    marble:    ["ruins",.19,.82,17,11,"pillar"],
    throne:    ["temple",.25,.74,17,13,"crown"],
    shellTiles:["tiles",.21,.81,14,9,"hexagon"],
  };
  function section(t) {
    const row=drawings[t.venue.passage];
    if(!row)throw Error(t.id+" passage "+t.venue.passage);
    const [style,from,to,clearance,spacing,symbol]=row;
    return {style,from,to,clearance,spacing,symbol,overhead:clearance<24};
  }
  function compile(t) {
    const b=t.branch,d=t.venue,design=section(t),rows=[],endSample=t.branchTable.length-1;
    const steps=Math.ceil(b.length/3);
    const {from,to,clearance,spacing}=design;
    const ribs=Math.ceil(b.length*(to-from)/spacing);
    for(let i=0;i<=steps;i++) {
      const f=i/steps,q=SeaRace.reservations.branchAt(t,f);
      const p=t.routePath("B",q);
      const link=t.branchTable[Math.round(f*endSample)];
      const width=t.widthAt(q,"B");
      const y=t.stillLevel(q);
      const h=t.widthAt(t.toRace(link.parent),"M");
      const extent=Math.abs(link.offset);
      const channel=extent-width-h;
      const inside=channel>6.9;
      const left=width+3.45;
      const mid=t.canonical(link.parent,d.side*(h+Math.max(0,channel*.47)));
      const a={x:p.x,z:p.z,y,s:f*b.length,progress:q,
        yaw:Math.atan2(t.sign*p.fx,t.sign*p.fz),fx:t.sign*p.fx,fz:t.sign*p.fz,
        rx:t.sign*p.rx,rz:t.sign*p.rz,width,sill:left,
        core:inside,bar:mid,parent:link.parent,space:Math.max(0,channel),fraction:f};
      rows.push(a);
    }
    const spans=[];
    for(let i=0;i<=ribs;i++){
      const f=from+(to-from)*i/ribs;
      const j=Math.round(steps*f);
      if(rows[j].core)spans.push(j);
    }
    if(!spans.length)throw Error(t.id+" passage has no viable foundation");
    const walls=[];
    const continuous=["garage","ice","snow","basalt","timber","cavern","aqueduct","glass","sluice",
      "hulls","hangar","market","screens","slate","arena","roulette","fort","dock","tiles"].includes(design.style);
    const first=rows[spans[0]].s,last=rows[spans.at(-1)].s;
    const thickness=.55;
    // At the transverse sight line a cut between piers exposes the crest
    // of the landmark from both waterways. The shared floor is uninterrupted.
    const windows={harbor:32,watch:24,hurghada:38,bergen:24,ice:28,delta:43,caldera:35,
      chiloe:28,karst:28,suez:36,mauritius:25,lisbon:26,monaco:34,reunion:27,
      stadium:39,spinnaker:35,fan:28,cedar:27,breaker:26,roots:38,lofoten:30,antigua:33,
      barbados:32,jamaica:33,lucia:32,garda:30,yokohama:27,ushuaia:31,maldives:38,
      zanzibar:40,seychelles:36};
    if(windows[t.id]&&last-first>26) {
      let center=rows[spans[0]],lowest=Infinity;
      const along=(d.split+d.merge)*.005*t.length;
      for(const row of rows) {
        const d=Math.abs(row.parent-along);
        if(d<lowest){lowest=d;center=row;}
      }
      const radius=Math.min(windows[t.id]/2,(last-first)*.31);
      for(const r of rows)if(Math.abs(r.s-center.s)<radius&&r.s>first+1&&r.s<last-1) r.window=true;
      for(let j=spans.length-1;j>=0;j--)if(rows[spans[j]].window)spans.splice(j,1);
    }
    for(let j=1;j<=steps;j++) {
      const a=rows[j-1],z=rows[j];
      if(a.fraction<from||z.fraction>to)continue;
      for(const side of [d.side,-d.side]){
        if(side!==d.side&&(!a.core||!z.core))continue;
        const x1=a.x+a.rx*side*a.sill,z1=a.z+a.rz*side*a.sill;
        const x2=z.x+z.rx*side*z.sill,z2=z.z+z.rz*side*z.sill;
        const width=Math.min(a.sill,z.sill);
        const guard=continuous&&!a.window&&!z.window||spans.includes(j)||spans.includes(j-1);
        walls.push({id:"B.wall."+j+"."+side,row:j,side,edgeId:"B",x1,z1,x2,z2,
          lower:Math.min(a.y,z.y)-2.5,upper:Math.max(a.y,z.y)+(guard?clearance:1.04),
          halfWidth:width,thickness});
      }
    }
    t.plan.runtime.passage={...design,rows,spans,walls,continuous,first,last,thickness};
  }
  return Object.freeze({section,compile});
})();
