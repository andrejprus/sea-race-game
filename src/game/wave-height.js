"use strict";

// Spectrum design and course calibration. Only water.js evaluates the surface.
SeaRace.waveHeight = (() => {
  const {clamp, random, mix} = SeaRace.math;
  const tau = 2*Math.PI;
  const ranges = Object.freeze([
    [.01,.05],[.05,.15],[.15,.30],[.30,.50],[.50,.80],[.80,1.20],
    [1.20,2],[2,3],[3,5],[5,8],
  ].map(Object.freeze));

  // Full target height in metres, characteristic wavelength, local heading
  // relative to the racing line, turbulence, priority, size, fade and response.
  const zones = {};
  for (const [id,min,mean,max,length,heading,turbulence,priority,radius,blend,response] of [
    ["start",.05,.12,.20,10,2.7,.015,8,32,14,2],
    ["straight",.1,.26,.4,14,2.3,.04,2,34,16,3],
    ["turn",.2,.41,.6,17,1.1,.08,2,36,17,4],
    ["tight",.3,.55,.8,17,2,.14,3,33,16,4],
    ["open",.5,.94,1.5,30,2.9,.13,1,44,21,5],
    ["jump",.8,1.31,1.95,21,3.04,.17,3,47,21,4],
    ["churn",.3,.83,1.2,15,-1.23,.42,3,35,16,3],
    ["approach",.1,.29,.5,16,2.8,.035,7,23,12,3],
    ["landing",.2,.47,.8,20,2.45,.07,6,25,14,3],
    ["storm",1.5,2.45,4,43,2.64,.34,4,56,25,6],
  ]) zones[id]=Object.freeze({min,mean,max,length,heading,turbulence,priority,radius,blend,response,shape:"circle"});
  Object.freeze(zones);

  const defaults = {
    wave_height_ranges:ranges, minimum_wave_height:0, maximum_wave_height:8,
    mean_wave_height:null, significant_wave_height:null,
    wave_height_distribution:[.48,.33,.16,.03], wave_height_variance:.16,
    wave_wavelength_range:[.35,500], wave_height_wavelength_curve:[0,.24,.46,.64,.82,1],
    maximum_wave_steepness:.20, wave_amplitude_change_rate:.42,
    wave_group_strength:.19, wave_group_duration:17, wave_group_spacing:162,
    wave_minimum_spacing:60, maximum_high_wave_zones:2, water_zone_height_profile:zones,
    shallow_water_height_curve:[.12,.64,.92,1.08,1.03,1], depth_breaking_ratio:.72,
    wind_wave_height_curve:[0,.055,.23,.49,.79,1], wind_fetch:120,
    wake_wave_maximum_height:.55, impact_wave_maximum_height:.76,
    wave_foam_steepness_curve:[0,.08,.28,.61,.92,1],
    wave_spray_intensity_curve:[0,.16,.43,.75,1],
    wave_audio_intensity_curve:[0,.15,.4,.7,1],
    wave_camera_response_curve:[0,.12,.41,.76,1],
  };

  function settings(c,o,track) {
    const {number}=SeaRace.water;
    const alias=(name,key)=>{if(o[name]!=null&&o[key]==null)c[key]=number(o[name],c[key],0,100)};
    alias("maximum_combined_steepness","maximum_combined_wave_steepness");
    alias("wave_height_transition_time","water_surface_transition_time");
    if(o.wave_height_debug_enabled!=null)c.wave_debug_enabled=!!o.wave_height_debug_enabled;
    c.wave_seed=number(o.seed??o.wave_spectrum_seed??o.wave_seed,c.wave_seed,-2147483648,2147483647)|0;
    c.wave_group_strength=clamp(c.wave_group_strength,0,.65);
    c.wave_group_duration=Math.max(2,c.wave_group_duration);
    c.wave_group_spacing=Math.max(8,c.wave_group_spacing);
    c.maximum_wave_steepness=Math.min(.25,c.maximum_wave_steepness);
    c.wave_height_variance=clamp(c.wave_height_variance);
    c.wave_amplitude_change_rate=Math.max(.0001,c.wave_amplitude_change_rate);
    c.maximum_high_wave_zones=Math.floor(c.maximum_high_wave_zones);
    c.depth_breaking_ratio=clamp(c.depth_breaking_ratio,.02,.85);
    for(const k of ["mean_wave_height","significant_wave_height"])
      c[k]=number(o[k],null,0,10);
    if(o.wind_fetch==null&&track.waterWidth)c.wind_fetch=clamp(track.waterWidth*2.7,30,240);
    const lo=number(o.wave_wavelength_range?.[0],.35,.35,500);
    c.wave_wavelength_range=Object.freeze([lo,number(o.wave_wavelength_range?.[1],500,lo,500)]);
    const amp=o.wave_amplitude_range;
    c.maximum_wave_height=Math.min(12,c.maximum_wave_height,number(2*amp?.[1],12,0,12));
    c.minimum_wave_height=Math.min(c.maximum_wave_height,Math.max(c.minimum_wave_height,number(2*amp?.[0],0,0,12)));
    c.wave_height_ranges=ranges;
    if(Array.isArray(o.wave_height_ranges)&&o.wave_height_ranges.length===ranges.length)
      c.wave_height_ranges=Object.freeze(ranges.map(([a,b],i)=>{
        const v=o.wave_height_ranges[i], low=number(v?.[0],a,0,12);
        return Object.freeze([low,number(v?.[1],Math.max(b,low),low,12)]);
      }));
    c.wave_height_band=Number.isInteger(o.wave_height_band)&&ranges[o.wave_height_band]?o.wave_height_band:null;
    if(c.wave_height_band!==null&&o.maximum_combined_wave_height==null)
      c.maximum_combined_wave_height=Math.max(c.maximum_combined_wave_height,1.25*c.wave_height_ranges[c.wave_height_band][1]);
    const custom={...o.water_zone_height_profile};
    if(o.ramp_approach_wave_height_profile)custom.approach=o.ramp_approach_wave_height_profile;
    if(o.ramp_landing_wave_height_profile)custom.landing=o.ramp_landing_wave_height_profile;
    const result={...zones};
    for(const id in zones)if(custom[id]) {
      const p={...zones[id]}, v=custom[id];
      for(const k in p)if(k!=="shape")p[k]=number(v[k],p[k],k==="heading"?-tau:0,1000);
      if(v.shape==="box")p.shape="box";
      p.max=Math.min(10,p.max);p.min=Math.min(p.max,p.min);
      p.mean=clamp(p.mean,p.min,p.max);
      result[id]=Object.freeze(p);
    }
    c.water_zone_height_profile=Object.freeze(result);
  }

  // Calibrate an isolated full height without conflating it with Hs.
  function band(c,direction) {
    if(c.wave_height_band===null)return null;
    const [lo,hi]=c.wave_height_ranges[c.wave_height_band], rng=random(c.wave_seed);
    const height=clamp(mix(lo,hi,rng()),c.minimum_wave_height,c.maximum_wave_height);
    return [{wave_height:height,wavelength:Math.max(3,12*height),direction,phase:tau*rng()}];
  }

  // Draw spectral energy once per race. A close pair produces travelling
  // beats. The remaining bands cross it, with independently skewed faces.
  const bands=[1,.52,.45,.245,.14,.08];
  const directions=[0,.075,2.05,-1.02,3.39,-2.06];
  const kinds=["swell","packet","crossing","wind","turbulent","ripple"];
  function spectrum(p,seed,direction=p.direction,spread=p.spread,c=SeaRace.water.defaults) {
    const rng=random(seed), curve=SeaRace.propulsion.curve;
    const probabilities=c.wave_height_distribution, total=probabilities.reduce((a,b)=>a+b,0);
    const height=p.local?p.height:c.significant_wave_height??p.height;
    const list=[];
    let energy=0,sum=0;
    // Keep phase streams independent of changes to the distribution.
    for(let i=0;i<bands.length;i++)list.push({phase:tau*rng()});
    const groupPhase=rng()*tau, strength=c.wave_group_strength;
    for(let i=0;i<list.length;i++){
      const v=list[i];
      let q=rng()*total, bin=0;
      while(bin<probabilities.length-1 && q>probabilities[bin])q-=probabilities[bin++];
      const percentile=(bin+rng())/probabilities.length;
      const scale=1+Math.sqrt(c.wave_height_variance)*(percentile-.4)*1.6;
      v.amplitude=bands[i]*scale*(i===1?strength/.19:1);
      energy+=v.amplitude*v.amplitude;sum+=v.amplitude;
      v.type=kinds[i]; v.direction=direction+(directions[i]+(rng()-.5)*(i===1?.06:.32))*spread;
      v.sharpness=p.sharpness*(.35+.65*rng());
      v.asymmetry=p.sharpness*(rng()-.5)*.8;
      v.group_strength=strength*(.5+.5*rng());
      v.group_duration=c.wave_group_duration*(.72+.65*rng());
      v.group_phase=i<2?groupPhase:rng()*tau;
    }
    const gain=p.id==="flat"&&!p.local ? 0 : !p.local&&c.mean_wave_height!=null&&c.significant_wave_height==null
      ? c.mean_wave_height*list.length/(2*sum) : height/Math.sqrt(8*energy);
    for(let i=0;i<list.length;i++){
      const v=list[i];
      const a=v.amplitude*gain;
      v.amplitude=a>0?clamp(a,c.minimum_wave_height/2,c.maximum_wave_height/2):0;
      const rel=curve(c.wave_height_wavelength_curve,Math.sqrt(bands[i]));
      const length=mix(p.min,p.max,rel*rel)*(.88+.21*rng());
      const primary=list[0].wavelength;
      const target=i===1 ? primary/(1+primary/c.wave_group_spacing) : length;
      v.wavelength=clamp(Math.max(target,2*v.amplitude/.125),p.min,p.max);
    }
    return list;
  }

  function course(track,c,list) {
    const profiles=c.water_zone_height_profile;
    const high=[];
    // Both sides of a ramp have fixed positions. Reserve their high waves
    // first so optional swells cannot displace an authored approach or landing.
    const ramps=[];
    function reserve(id,d,index) {
      const at=track.path(d);
      if(profiles[id].mean>1)high.push(at);
      ramps.push({id,at,index});
    }
    for(const ramp of track.ramps||[])if(ramp){
      reserve("approach",ramp.distance-13,ramp.index);
      reserve("landing",ramp.distance+22,ramp.index);
    }
    function place(id,at,suffix="") {
      const p=profiles[id];
      list.push({...p,kind:id,id:id==="start"?"mooring-0":id+suffix,x:at.x,z:at.z,angle:at.yaw,direction:at.yaw+p.heading,
        heightZone:true,halfLength:p.radius,halfWidth:Math.min(track.waterWidth,p.radius*.82)});
    }
    // A prevailing swell crosses the same strait with either start order.
    // Only the pontoon approach and landing follow the direction of travel.
    // Legacy profiles and wave-lab fixtures keep their original sampling.
    const site=track.plan ? d=>track.canonical(d) : d=>track.path(d);
    function add(id,d) {
      const at=site(d);
      if(profiles[id].mean>1){
        if(high.length>=c.maximum_high_wave_zones||high.some(q=>Math.hypot(at.x-q.x,at.z-q.z)<c.wave_minimum_spacing))return;
        high.push(at);
      }
      place(id,at);
    }
    add("start",-8); add("straight",85);
    const storm=track.weather==="storm"||track.weather==="wind";
    let tight=0, peak=0, mild=0, error=Infinity;
    for(let d=120;d<track.length-48;d+=12){
      const turn=Math.abs(site(d).curvature);
      if(turn>peak){peak=turn;tight=d}
      if(Math.abs(turn-.012)<error){error=Math.abs(turn-.012);mild=d}
    }
    add("turn",mild); add("tight",tight);
    add("open",.36*track.length);add("jump",.52*track.length);
    add("churn",.64*track.length);
    if(storm)add("storm",.85*track.length);
    // Preserve the original zone ordering and hence the per-zone seed.
    for(const ramp of ramps)place(ramp.id,ramp.at,"-"+ramp.index);
  }
  return {defaults,settings,band,spectrum,course};
})();
