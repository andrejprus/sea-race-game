"use strict";

// Day/night and the forecast own the light, each basin owns the optical
// response. Never edit a shared weather preset or feed this into physics.
SeaRace.venueLight=(()=>{
  const {smooth}=SeaRace.channels;
  const unit=x=>Math.max(0,Math.min(1,x));
  const rgb=color=>[(color>>16)/255,(color>>8&255)/255,(color&255)/255];
  const combine=(a,b,factor)=>a.map((v,i)=>v+(b[i]-v)*factor);
  const cache=new WeakMap();
  function pigments(t) {
    let v=cache.get(t.plan);
    if(v)return v;
    const d=t.venue,m=t.plan.geography.water;
    const water=rgb(d.sea),shelf=rgb(m.shallow),depth=rgb(m.deep);
    // Give each shore a compass bearing to the sun. Keep the forecast's
    // elevation, shadows and reflection in the same frame of reference.
    const azimuth=d.side*(.94+.013*Math.abs(d.bend)+.0023*d.gap);
    const target=combine(water,shelf,.52);
    const frost=m.id==="arctic"?1:m.id==="glacier"?.68:0;
    // Fine material drifts with the world current, even on a reversed
    // course. Ice crystals scatter short wavelengths. Organic matter in
    // slow channels instead absorbs blue light well before the bed.
    // Flooded roads wash grey mineral dust into the flow. Between the
    // plumes a clear strip shows the submerged continuation of the street.
    // Stone canals and garden pools filter out much of the plant matter.
    const washed=d.terrain==="floodplain";
    const filtered=d.terrain==="canal"||d.terrain==="garden";
    const fines=washed?[1.17,.91,1.14,.47]:filtered?[.93,1.03,1.07,.23]:[1.33,1.05,.48,0];
    const humus=washed?unit(m.sediment*.86):m.growth*m.sediment*(filtered?.38:1);
    v={azimuth,deep:combine(depth,water,.18),shallow:target,spray:rgb(m.spray),ground:rgb(d.ground),
      drift:[m.x,m.z,frost,humus],fines,
      optics:[m.reflection,m.extinction,m.bed,d.water==="bio"?1:d.water==="neon"?.42:0],
      deposit:[m.sediment,m.film,m.growth,m.foam]};
    cache.set(t.plan,v);
    return v;
  }
  function frame(source) {
    const {track:t,weather:w,water,mode}=source;
    if(!t?.plan||!water?.basin||mode==="garage"||!w?.palette)return source;
    const b=source.racers[source.follow??0]||source.racers[0],route=water.route;
    const env=pigments(t);
    const datum=t.plan.geography.lock?water.sample(b.x,b.z,source.t).stillLevel:
      (water.config?.base_water_height??0)+t.stillLevel(b.progress);
    if(route)route.reduced=!!source.reduceMotion;
    const q=SeaRace.channels.mod(b.progress,t.length);
    const u=(q-t.branch.split)/t.branch.span;
    const shade=b.edgeId==="B"?smooth((u-.12)/.21)*smooth((.88-u)/.2):0;
    const c=t.plan.runtime.passage;
    const uB=t.reverse?1-u:u;
    const i=Math.round(uB*(c.rows.length-1));
    const gap=c.rows[i]?.window?.2:c.rows[i-2]?.window||c.rows[i+2]?.window?.65:1;
    const cover=shade*gap*(t.branch.clearance<=14?.36:c.overhead?.105:.042);
    const spray=b.surface?.mist??0;
    const night=+w.night||0;
    const cloud=w.clouds||0;
    const reduced=source.reduceMotion?.44:1;
    let dark=0,local=0,aurora=0;
    for(const a of route?.active??[]) {
      const fx=a.source.visualCue;
      if(fx==="blackout"||fx==="eclipse"||fx==="eruption")dark+=a.weight*.47*reduced;
      if(fx==="fogbank"||fx==="sandstorm"||fx==="shower")local+=a.weight;
      if(fx==="aurora")aurora+=a.weight;
    }
    const intensity=(1-.23*cloud-.51*night)*(1-cover-dark*.52);
    const palette=w.palette.slice();
    const grade=(tone,p)=>combine(palette[p],tone.map((c,j)=>unit(c*intensity*(.80+.20*w.palette[3][j]))),
      .88-.19*night);
    palette[4]=grade(env.deep,4);palette[5]=grade(env.shallow,5);
    const falloff=unit(dark+cover*.75);
    for(let i=0;i<4;i++) palette[i]=palette[i].map((c,k)=>
      (c*(1-(i===0?.12:.026))+env.ground[k]*intensity*(i===0?.12:.026))*(1-falloff*(i===0?.49:.72)));
    // Preserve a sight line from the grid through the atmospheric layer.
    // Evaluate across the start seam, including a negative staging position.
    const across=smooth(Math.max(0,Math.min(q,t.length-q)-53)/225);
    // At the grid the reverse landmark can be over 200 m away. Give the
    // forecast mist a minimum sight range here, easing back to full density
    // by 278 m. Spray, tunnels and local fog banks still obscure the route.
    const dense=smooth((w.fog-.0145)/(.031-.0145));
    const excess=dense*(.49*w.fog-.0055);
    const fog=w.fog*(.49+.42*across)-excess*(1-across)+.009*local+.012*spray*reduced+.0018*shade;
    const [x,y,z]=w.sun;
    const az=env.azimuth+(Math.atan2(x,z)-.43)*.165, horizontal=Math.hypot(x,z);
    const sun=[Math.sin(az)*horizontal,y,Math.cos(az)*horizontal];
    const lightning=source.reduceMotion?0:w.lightning;
    return {...source,datum,optics:env,flow:SeaRace.flow.prepare(water,b),
      weather:{...w,palette,fog,sun,lightning,aurora:Math.max(+w.aurora||0,aurora)}};
  }
  function immersion(frame,eye){
    // The manual lens computes the air side and underwater path separately.
    if(frame.mode==="reel"&&frame.orbit?.height<.4)return 0;
    if(!frame.optics||!eye||eye[1]>frame.datum+4)return 0;
    const h=frame.water.height(eye[0],eye[2],frame.t);
    return smooth((h-eye[1]+.045)/.28);
  }
  return Object.freeze({frame,pigments,immersion});
})();
