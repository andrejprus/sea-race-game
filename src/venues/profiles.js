"use strict";

// Material is independent of the selected forecast. Colours are sRGB,
// extinction per metre, height in metres, frequency Hz, direction radians,
// current m/s in world XZ. The remaining fields are unitless weights.
SeaRace.basins = (() => {
  const values = {
    // shelf    depth    spray    loss foam wave Hz   dir    X     Z   refl bed  chop weed silt film
    tropical:[0x66e9d1,0x106883,0xd1ffff,.092,.78,.28,.21, .53, .16,-.08,.44,1,.20,.75,.03,0],
    ocean:   [0x278eaa,0x122965,0xc0e9ff,.25,.95,.66,.11,-1.7,-.31, .21,.82,.22,.59,.15,.15,0],
    arctic:  [0x94dffa,0x0e4479,0xeaffff,.18,.79,.22,.19,2.4,.15,.08,.71,.62,.27,.04,.22,0],
    river:   [0x74a777,0x123f38,0xc6ffdd,.31,.89,.24,.31, .15,.54,-.22,.54,.35,.74,.87,.57,.02],
    swamp:   [0x7d9958,0x263e2f,0xb6deb3,.49,.59,.14,.27,.47,.23,.06,.65,.26,.24,1,.83,.03],
    alpine:  [0x49b8b2,0x133b70,0xd0ffff,.102,.72,.28,.17,2.87,-.09,.12,.87,.86,.27,.3,.06,0],
    volcanic:[0x3e666f,0x171e31,0xc9d8db,.24,.85,.39,.29,-.25,.04,-.19,.9,.42,.71,.1,.51,.11],
    industrial:[0x507d86,0x233d51,0xd4e7ef,.39,.94,.33,.31,1.33,.16,.18,.93,.29,.76,.19,.68,.54],
    desert:  [0x69d7c1,0x235f75,0xfbfff4,.19,.66,.31,.25,-.6,.02,.4,.68,.78,.39,.13,.36,0],
    cave:    [0x266671,0x091b30,0x96edec,.2,.66,.15,.36,2.5,-.11,.03,.87,.54,.3,.04,.2,0],
    bio:     [0x38efd4,0x192f63,0x99fffa,.12,.89,.29,.18,.7,.09,.13,.68,.87,.34,.92,.17,0],
    neon:    [0x433885,0x0c1742,0xaedffe,.29,.72,.22,.34,1.8,.11,.08,.96,.29,.34,.18,.25,.06],
    salt:    [0xffafac,0x8f4e76,0xffedf1,.17,.98,.18,.29,1.25,-.06,.08,.89,.74,.24,.03,.23,0],
    storm:   [0x568698,0x223653,0xf5ffff,.32,1,.74,.16,-1.24,.19,-.24,.7,.25,.96,.13,.48,.02],
    glacier: [0xbce7ed,0x2d8198,0xffffff,.34,.87,.31,.21,.34,.17,.24,.57,.35,.37,.09,.74,0],
    city:    [0x417290,0x102e52,0xc6eaff,.27,.71,.16,.35,1.22,-.13,.14,1,.33,.34,.15,.43,.21],
  };
  const names="shallow deep spray extinction foam amplitude frequency direction x z reflection bed turbulence growth sediment film".split(" ");
  const materials={};
  for(const key of SeaRace.venues.waterIds) {
    const row=values[key];
    if(row.length!==names.length||!row.every(Number.isFinite)) throw Error("Water material "+key);
    materials[key]=Object.freeze(Object.fromEntries(names.map((field,i)=>[field,row[i]])));
  }
  // Fraction of offshore storm growth that reaches a sheltered basin.
  // Eight horizon samples limit the fetch still further where a channel
  // has high banks. Glassy, windy and open basins share one weather clock.
  const exposed={
    tropical:.53,ocean:1,arctic:.42,river:.04,swamp:.025,alpine:.38,
    volcanic:.29,industrial:.075,desert:.27,cave:.01,bio:.26,neon:.08,
    salt:.49,storm:1,glacier:.34,city:.055,
  };
  function growth(d) {
    const rims=SeaRace.vistas[d.id].heights;
    const sky=rims.reduce((s,h)=>s+30/(30+h),0)/rims.length;
    return exposed[d.water]*(.58+.42*sky);
  }
  function create(d) {
    const base=materials[d.water], [peak,skew,lean]=SeaRace.axes[d.id];
    const tilt=(d.bend*.01+lean*.57)*Math.PI;
    const c=Math.cos(tilt),s=Math.sin(tilt);
    // The sheltered bamboo pool barely drifts. The flow at the mouth
    // of the dragon is produced locally by its visible outfall.
    const drift=d.id==="karst"?.16:1;
    return {...base,id:d.water,exposure:growth(d),tone:d.sea,accent:d.trim,direction:base.direction+tilt,
      x:drift*(base.x*c-base.z*s),z:drift*(base.z*c+base.x*s),
      frequency:base.frequency*(1+skew*.25),amplitude:base.amplitude*peak/50,
      depth:7+peak*.15+(d.merge-d.split)*.13,extinction:base.extinction*(1+lean*.47)};
  }
  // Piecewise Hermite reaches. Both ends of every drop and lift have zero
  // grade. A reverse boat traverses the same levels in the opposite order.
  const beds={
    canyon:[[0,0],[.345,0],[.386,-1.45],[.398,-1.45],[.455,-3.6],[.872,-3.6],[.942,0],[1,0]],
    suez:[[0,0],[.312,0],[.384,2.4],[.492,2.4],[.605,0],[1,0]],
    jeddah:[[0,0],[.317,0],[.472,4.2],[.627,0],[1,0]],
    geiranger:[[0,0],[.308,0],[.535,-2.8],[.687,-2.8],[.851,0],[1,0]],
    terraces:[[0,0],[.318,0],[.382,-1.2],[.43,-1.2],[.536,-2.6],[.755,0],[1,0]],
    fan:[[0,0],[.26,0],[.43,1.5],[.5,1.5],[.64,0],[1,0]],
  };
  const bedFor=id=>beds[id]||[[0,0],[1,0]];
  // Stations are always measured along the geographical M axis. The spill
  // cycle does not follow a particular rider, gate, lap or camera. Boats in
  // the return direction meet the same rising or falling pool.
  const chambers={
    // inlet  first    last  outlet  stroke  cycle  transfer  gauge bank
    canyon:[.860,.898,.912,.944,1.18,10.8,3.8, 1],
    suez:  [.334,.369,.403,.439,1.27,13.2,4.6,-1],
  };
  function lockFor(id,length) {
    if(!Object.hasOwn(chambers,id))return null;
    const [a,b,c,d,stroke,period,transfer,bank]=chambers[id];
    return {start:a*length,first:b*length,last:c*length,end:d*length,
      stroke,period,transfer,bank};
  }
  function strokeAt(lock,t,out) {
    const half=lock.period*.5,phase=SeaRace.channels.mod(t,lock.period);
    const up=phase<half,elapsed=up?phase:phase-half;
    const u=Math.min(1,elapsed/lock.transfer);
    const portion=u*u*(3-2*u);
    out.lockRise=lock.stroke*(up?portion:1-portion);
    out.lockRate=(up?1:-1)*lock.stroke*6*u*(1-u)/lock.transfer;
    return out;
  }
  function level(bed,p) {
    if (bed.length===2) return 0;
    for(let i=1;i<bed.length;i++) if(p<=bed[i][0]){
      const [a,y]=bed[i-1], [b,h]=bed[i];
      return y+(h-y)*SeaRace.channels.smooth((p-a)/(b-a));
    }
    return 0;
  }
  return Object.freeze({materials:Object.freeze(materials),create,level,bedFor,lockFor,strokeAt});
})();
