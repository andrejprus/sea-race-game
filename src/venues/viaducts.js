"use strict";

// Paired abutments of the old non-branch crossings. The target stations
// are on the revised centreline. A narrow reach may need the shorter span.
// H01, its two approach views and both launch fans are already reserved.
SeaRace.viaducts=(()=>{
  const sites={
    karst:     ["karst",33],
    dunes:     ["dunes",14,61],
    ice:       ["ice",29],
    stadium:   ["suspension",16],
    fan:       ["karst",23,72],
    copper:    ["dunes",30],
    amber:     ["dunes",17,33,69],
    glacier:   ["ice",28],
    polaris:   ["ice",19],
    bridges:   ["suspension",18,82],
    orchid:    ["karst",30],
    moon:      ["karst",26],
    fiesta:    ["dunes",22],
    watch:     ["ice",18],
    express:   ["fan",69],
    crown:     ["arch",32],
    rhodes:    ["karst",21],
    crete:     ["karst",29],
    lofoten:   ["ice",71],
    stavanger: ["suspension",24],
    leman:     ["arch",27],
    samoa:     ["karst",69],
    okinawa:   ["karst",23],
    kobe:      ["fan",20],
    tokyo:     ["suspension",27],
    aqaba:     ["dunes",20],
    suez:      ["arch",69],
    arenas:    ["ice",27],
    ushuaia:   ["ice",24],
    seychelles:["karst",35],
    lisbon:    ["arch",25],
    monaco:    ["fan",31]
  };
  const names=["karst","dunes","ice","suspension","fan","arch"];
  const square=n=>n*n;
  function section(span) {
    return Array.from({length:39},(_,i)=>{
      const f=i/19-1;
      return {x:f*span,base:Math.max(10.5,18.7-12.7*Math.abs(f)**1.78+.62*Math.sin(3.1*f)-1.2*Math.abs(Math.sin(5*i))),
        h:22.8+1.55*Math.sin(f*4)+f*f*2.7+.83*Math.sin(7.7*i),z:1.35*Math.sin(3.1*f),
        r:5+5*f*f+.55*Math.sin(2.3*i)};
    });
  }
  function roof(c,x,z,radius=0) {
    const across=(x-c.x)*c.fz-(z-c.z)*c.fx;
    const along=(x-c.x)*c.fx+(z-c.z)*c.fz;
    if(Math.abs(along)>c.margin+radius||Math.abs(across)>c.span+radius)return Infinity;
    if(c.road)return c.level+c.clearance;
    const u=Math.max(0,Math.min(38,(across/c.span+1)*19)),i=Math.min(37,Math.floor(u));
    const a=c.profile[i],b=c.profile[i+1],f=u-i;
    if(Math.abs(along-a.z-(b.z-a.z)*f)>a.r+(b.r-a.r)*f+radius)return Infinity;
    return c.level+a.base+(b.base-a.base)*f;
  }
  function compile(t,reject,discs) {
    const rt=t.plan.runtime, crossings=rt.crossings=[];
    if(!sites[t.id])return;
    const [style,...targets]=sites[t.id],L=t.length;
    const split=t.venue.split*L/100,merge=t.venue.merge*L/100;
    const road=names.indexOf(style)>=3;
    const viaducts=road?[[11,24],[9,17],[8.6,12]]:[[18,0],[15,0],[12,0]];
    const views=t.plan.geography.sightLines;
    function conflict(s,p,span,margin,second) {
      if(s<106||s>L-105)return "start";
      if(s>split-37&&s<merge+35)return "junction";
      if(t.sprint&&(s<t.venue.span[0]*L+106||s>t.venue.span[1]*L-105))return "finish";
      if(crossings.some(v=>Math.abs(v.station-s)<(second===2?43:76)))return "other span";
      for(const r of rt.runouts) {
        const x=p.x-r.x,z=p.z-r.z;
        const along=x*r.fx+z*r.fz;
        const lateral=x*r.rx+z*r.rz;
        if(along>-margin-14&&along<margin+(second===2?45:54)&&Math.abs(lateral)<span+5)return "landing";
      }
      for(const g of rt.gates)if(square(p.x-g.x)+square(p.z-g.z)<square(11+margin))return "charge";
      // Test the superstructure too, not only its two land parcels.
      for(const ray of views) {
        const dz=(p.x-ray.x)*p.fx+(p.z-ray.z)*p.fz;
        const rate=ray.fx*p.fx+ray.fz*p.fz;
        if(Math.abs(rate)<.0001)continue;
        const v=dz/rate;
        if(v<0||v>ray.length)continue;
        const cross=(ray.x+v*ray.fx-p.x)*p.rx+(ray.z+v*ray.fz-p.z)*p.rz;
        if(Math.abs(cross)>=span+ray.spread*v/ray.length)continue;
        if(!second)return "view";
        // When the eye and the feature line up through the opening, the
        // obstruction is the lintel above them, never a solid rectangle.
        const h=ray.targetHeight*v/ray.length+3.1*(1-v/ray.length);
        if(second>=2&&Math.abs(cross)<t.waterWidth-1)continue;
        const low=road?14.16:10.5;
        if(h>low-1.6&&h<(road?47:38))return "view";
      }
      return null;
    }
    function choose(target,index) {
      const proposed=target*L/100;
      const key="SPAN."+(index+1);
      const margin=road?4.25:12.9;
      let first,last,count=0;
      const failed=cause=>{first??=cause;last=cause;count++;};
      for(const second of [0,1,2,3]) for(let j=0;j<=Math.ceil((L-200)/3)*2;j++) {
        const s=proposed+(j%2?1:-1)*Math.ceil(j/2)*3;
        if(s<106||s>L-105){failed("start");continue;}
        const p=t.canonical(s);
        for(const [radius,approach] of second?(road?[[10,0],[8.6,0]]:[[11,0],[8,0],[5.3,0]]):viaducts) {
          const span=t.waterWidth+radius+(second===3?19:second?3.5:7.5);
          const deck=approach?span+radius+approach+1:span;
          const bad=conflict(s,p,deck,margin,second);
          if(bad){failed(bad);continue;}
          const pair=[];
          for(const side of [-1,1]) {
            const a=t.canonical(s,side*span);
            pair.push({x:a.x,z:a.z,r:radius,side,key});
            if(approach) {
              const b=t.canonical(s,side*(deck+4));
              pair.push({x:b.x,z:b.z,r:approach,side,key});
            }
          }
          let hit=null;
          for(const e of pair) {
            hit=reject(e,e.r+.65,second<2);
            if(!hit&&second>=2&&views.some(ray=>SeaRace.reservations.blocks({...ray,spread:1},e,e.r*.64)))hit="view";
            if(hit)break;
          }
          if(hit){failed(hit);continue;}
          discs.push(...pair);
          const kind=t.id==="bridges"&&index===1?"arch":style;
          const q=t.toRace(s),level=t.stillLevel(q);
          const clearance=road?14.16:10.5,model="span/"+kind;
          const reason=count?{conflict:first,shiftMetres:s-proposed}:null;
          const anchor=SeaRace.reservations.put(t,key,model,p,q,Math.hypot(approach?deck+4+approach:span+radius,margin),road?48:47,
            {priority:1,layer:"passage",clearance,reason});
          if(count)rt.rejections.push({id:key,first,last,count,station:target});
          return {id:anchor.stableId,meshId:model,kind,target,station:s,progress:q,level,margin,compact:!!second,
            x:p.x,z:p.z,fx:p.fx,fz:p.fz,profile:road?null:section(span),
            road,clearance,span,deck,radius,approach,parcels:pair,edgeId:anchor.edgeId};
        }
      }
      throw Error(t.id+"/"+key+" blocked by "+first+" / "+last);
    }
    for(const [index,target] of targets.entries())crossings.push(choose(target,index));
    rt.bridges=crossings.filter(v=>v.road).map(v=>v.station);
  }
  return Object.freeze({compile,roof,names:Object.freeze(names),count:id=>(sites[id]?.length??1)-1});
})();
