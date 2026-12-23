"use strict";

// Geometry around a common waterline datum. Course.place supplies the same
// world position to WebGL and the software rasterizer.
SeaRace.hazardMeshes = (() => {
  const { Model, Batch, M, TAU, tint, stream } = SeaRace.sceneryKit;
  const { shapes } = SeaRace.impacts;
  function build(kind, draw) {
    return (track = {}) => {
      const batch = new Batch();
      draw(new Model(batch), shapes[kind], track.biome, track);
      return batch.finish();
    };
  }
  const cold = b => ["ice","aurora","whaling"].includes(b);
  function crag(m, radius, height, q, coast, biome) {
    const slices = coast ? 32 : 13;
    const ridges = Array.from({length:slices}, () => q(.82,1.08));
    const strata = coast
      ? [[-1.6,1.03,0x554634],[0,1,0x9b7752],[.14,.984,0xc9a56e],[.34,.88,0xecd399],
        [.43,.76,0xb7a06c],[.71,.66,0x79745b],[.9,.46,0x777e56],[.98,.24,0x909467]]
      : [[-.85,1.06,0x222f3a],[0,1,0x39464d],[.12,.98,0x474e51],
        [.32,.92,0x635d57],[.71,.72,0x716b6a],[.94,.37,0x979093]];
    const snow = cold(biome);
    const palette = snow
      ? [0x193546,0x297596,0x60b5d1,0x93d5ea,0xbbebf1,0xb7d2e0,0xecfdff,0xd7e8ef]
      : biome === "volcano"
      ? [0x171d24,0x2a292c,0x44444a,0x5e5551,0x684d41,0x443d3f,0x6d5246,0x824133]
      : null;
    if (palette) strata.forEach((row,i) => row[2]=palette[Math.round(i*7/(strata.length-1))]);
    const rings = strata.map(([y,r,color]) => ridges.map((k,i) => {
      const a=i*TAU/slices;
      const scale=radius*r*(1+(k-1)*Math.min(1,.17+Math.abs(y))) * q(.99,1.01);
      return [Math.cos(a)*scale+y*radius*.11, height*Math.min(1,y*(y>0?k:1)),
        Math.sin(a)*scale, tint(color,q(.86,1.14))];
    }));
    m.skin(rings,snow ? M.ice : coast && !palette ? M.sand : M.rock,false);
    m.cap(rings.at(-1),[0,height,0,strata.at(-1)[2]],snow ? M.snow : M.rock);
  }
  const rock = build("rock",(m,p,biome,track) => {
    if (SeaRace.coasts?.reef(m, p, track)) return;
    const q=stream(762);
    crag(m,p.radius,p.top,q,false,biome);
    for(let i=0;i<9;i++){
      const a=i*TAU/9, k=q(.27,.58);
      m.at(Math.cos(a)*1.71,0,Math.sin(a)*1.71,a).turn([
        [-.89,k,0x152636],[.19,k*.89,0x44494c],
        [q(.43,1.29),k*.49,0x81796a,-.17],[1.32,k*.18,0xb7af94,-.44]
      ],5,M.rock,false);
    }
  });
  const shore = build("shore",(m,p,biome,track) => {
    const coast = SeaRace.coasts?.styles[track.id];
    const q=stream(136 + (coast ? track.index * 137 : 0));
    crag(m,p.radius,p.top,q,true,biome);
    // Keep the summit below the collision ceiling. Broken fins of stone
    // and wind-combed tussocks break up the bare sand near the rider.
    const grass=stream(414 + (coast ? track.index * 311 : 0));
    const barren=cold(biome) || biome==="volcano";
    const dry=biome==="dunes" || biome==="canyon";
    for (let j=0;j<(barren ? 0 : 20);j++) {
      const a=j*2.4, r=grass(.41,.68)*p.radius;
      const site=m.at(r*Math.sin(a),1.2,r*Math.cos(a),a);
      const leaf = dry ? 0xbe8739 : 0x3e843b;
      for (let i=0;i<3;i++) {
        const h=grass(1.39,1.98), size=grass(.54,1.17);
        site.at(0,0,0,i*2.13).at(.7,0,0).turn([[0,size*.68,0x394627],
          [h*.68,size,tint(leaf,.77)],[h,size*.36,tint(leaf,grass(1.12,1.48)),.23]],6,M.leaf,false);
      }
      for (let i=0;i<9;i++) {
        const tuft=site.at(0,0,0,i*2.4);
        tuft.tri([-.19,0,0],[.19,0,0],[.11,grass(1.41,1.96),grass(.36,1.21)],
          i%2 ? leaf : dry ? 0xffde77 : 0xb9d951,M.leaf);
      }
    }
    for (let i=0;i<18;i++) {
      const a=i*2.4, r=q(.55,.88)*p.radius;
      crag(m.at(r*Math.sin(a),.28,r*Math.cos(a),a),q(.45,1.56),q(.82,2.4),q,false,biome);
    }
    SeaRace.coasts?.grade(coast, m.batch, 0);
  });
  const pier = build("pier",(m,p) => {
    const r=p.radius;
    m.turn([[-3,r,0x293d4b],[.42,r,0x344656],[.56,r,0x162632],
      [1.32,r,0x192331],[1.5,r-.15,0x819398],[1.6,1.35,0xced1ca],
      [12.4,1.35,0xa9bac0],[13.2,1.63,0x5c717d]],20,M.rock);
    for (const y of [1.7,2.38,11.8]) {
      m.turn([[y,1.38,0xc13e1d],[y+.43,1.38,0xff6821]],20,M.paint,true,false);
    }
    for (const side of [-1,1]) {
      m.box(0,3.8,side*1.35,.67,1.02,.08,0x192631);
      m.box(0,3.8,side*1.41,.4,.76,.08,0xffb439,M.light);
    }
    for(let i=0;i<12;i++){
      const face=m.at(0,0,0,i*TAU/12);
      face.box(0,.35,1.66,.214,2.04,.17,0x101f2a,M.fabric);
      face.box(0,1.1,1.67,.222,.21,.18,0xffb636,M.paint);
      face.rod([0,10.69,1.24],[0,13.14,1.98],.137,.19,0x445667,M.metal);
    }
    // Interrupted mineral streaks on the concrete below the bearings.
    const stain=stream(912);
    for(let i=0;i<20;i++){
      const side=m.at(0,0,0,TAU*(i+.5)/20);
      const x=stain(-.14,.11), h=stain(7.7,11.31);
      side.quad([x,h,1.337],[x+.041,h+.35,1.337],[x+.09,11.79,1.337],
        [x-.055,11.79,1.337],i%3 ? 0x9dabaf : 0xbac7c7,M.rock);
    }
    m.at(0,0,0,Math.PI*.5).ladder(0,1.46,1.43,12.53);
    for (const s of [-1,1]) {
      m.box(0,13.66,s*3.42,3.85,.61,.09,0x1e2c36,M.paint);
      for(let j=-2;j<=2;j++){
        const x=j*.68;
        m.quad([x-.29,13.37,s*3.49],[x+.05,13.37,s*3.49],
          [x+.29,13.95,s*3.49],[x-.05,13.95,s*3.49],0xffba39,M.light);
      }
    }
    m.box(0,13.65,0,4.2,1.09,6.8,0x5c6e7c,M.rock);
  });
  const cargo = build("cargo",(m,p) => {
    const blue=0x11608a, band=0x182b39, yellow=0xffbc22, r=p.radius;
    m.turn([[-.62,.49,band],[-.48,.57,blue],[.16,.57,blue],[.18,r,band],
      [.25,r,band],[.27,.57,yellow],[.51,.57,yellow],[.54,r,band],[.6,r,band],
      [.62,.57,blue],[.74,.56,blue],[.8,.52,band],[.8,.48,0x3086ab]],18,M.paint);
    for(const y of [.15,.59,.757])
      m.turn([[y,.586,0x4d6373],[y+.029,.59,0x9ca5aa]],18,M.metal,true,false);
    m.at(-.24,0,.09).turn([[.8,.072,band],[.834,.068,0xaecee0]],8,M.metal);
    m.at(.22,0,0).turn([[.8,.1,band],[p.top,.1,0xf5c53a]],8,M.metal);
    for(let i=0;i<8;i++)m.at(0,0,0,i*TAU/8).box(0,.39,.567,.125,.18,.018,band);
  });
  return { rock, shore, pier, cargo };
})();
