"use strict";

// Distances in m, times in s, headings in radians clockwise from +Z towards +X.
// H is a target significant height (4 sigma), not an amplitude.
SeaRace.water = (() => {
  const tau = 2 * Math.PI, { clamp } = SeaRace.math;
  const { defaults: mass, water } = SeaRace.mass;
  // Amplitude ratios at normal incidence. Residual absorption is a fraction
  // of reflected *energy*, hence the square root in the face builder.
  const materials=Object.freeze({
    sand:.13, rock:.29, wood:.34, pier:.38, stone:.62, concrete:.84,
    bridge:.57, platform:.36, ramp:.17, float:.22,
  });
  const defaults = {
    ...SeaRace.waveHeight.defaults,
    base_water_height: 0, water_density: water.sea, water_depth: 42, water_gravity: mass.gravity,
    wave_seed: 7301, water_surface_profile: "weather", maximum_combined_wave_height: 6,
    maximum_combined_wave_steepness: .8, water_surface_transition_time: 5, water_zone_blend_distance: 14,
    wind_speed: 0, wind_direction: 0, wind_wave_response_time: 4, wind_gain: .48,
    wind_swell_response: .42, wind_reference_speed: 15, wind_chop_response: .115,
    foam_crest_threshold: .15, foam_crest_gain: 3, foam_height_gain: .42, foam_surf_gain: .35,
    current_transition_time: .8, current_zone_blend_distance: 14, maximum_current_speed: 8,
    obstacle_flow_range:3, shore_vortex_speed:.33,
    turbulence_strength: 1, turbulence_decay: 1.15, turbulence_radius: 1.58,
    turbulence_lifetime: 2.8, turbulence_velocity_limit: 1.7, turbulence_speed: .58,
    turbulence_rotation: 2.4, turbulence_scale: 2.7, turbulence_shear: .06,
    maximum_active_turbulence_zones: 360, vortex_core_ratio: .33,
    crest_aeration: .38, wake_aeration: .65, impact_aeration: .54,
    wake_wave_enabled: true, wake_wave_amplitude_curve: [0,.5,1,1.35,1.55,1.68],
    wake_wave_wavelength_curve: [1.4,1.9,2.4,2.9,3.3,3.6],
    wake_width_curve: [.72,.85,.96,1,1.08,1.14],
    wake_steer_gain:.26, wake_slip_gain:.42, wake_trim_gain:.45,
    wake_acceleration_gain:.08, wake_brake_gain:.16, wake_reference_acceleration:7,
    wake_jet_velocity:1.55, wake_stern_ratio:.16, wake_wet_gain:.22,
    wake_width_gain:.19, wake_brake_decay:.48, wake_acceleration_decay:.12,
    wake_wave_emission_interval: .13, wake_wave_emission_distance: 2.8,
    wake_wave_lifetime: 3.2, wake_wave_decay: .54, maximum_active_wake_segments: 360,
    wake_bow_lifetime: .82, wake_bow_length: .78, wake_displacement: .65,
    wake_planing_gain: .28, wake_jet_gain: .22, wake_hull_gain: .4, wake_overlap: 1.36,
    wake_churn: 4, impact_churn: 2.5, impact_bias: .23, impact_length_min: 1.8, impact_length_max: 5.2,
    wake_bow_ratio: .52, wake_reference_mass: 415, wake_min_speed: 3.8, wake_min_depth: .048,
    impact_wave_enabled: true, impact_wave_energy_curve: [0,.15,.23,.31,.36],
    impact_wave_reference_energy: 46000, impact_wave_decay: .68, impact_wave_lifetime: 3.6,
    maximum_active_impact_waves: 48, maximum_local_height: .5, local_attack: .13, local_width: .84,
    wave_reflection_enabled: true, wave_reflection_coefficient: .42, wave_absorption_coefficient: .18,
    wave_reflection_materials: materials, reflected_wave_lifetime: 2.6, maximum_active_reflections: 32,
    minimum_reflected_wave_amplitude:.003, reflection_roughness:.36, reflection_flow_gain:.13,
    maximum_wave_reflections: 1, minimum_wave_amplitude: .003, water_contact_hysteresis: .012,
    wave_physics_sample_count: 11, wave_physics_substeps: 1, wave_physics_lod_distance: SeaRace.balanceControl.parameters.lod_distance,
    wave_render_lod_distance: 55, wave_foam_lifetime: 3.16, wave_foam_intensity: 1,
    wave_spray_intensity: 1, wave_audio_intensity: 1, wave_camera_response: 1, wave_debug_enabled: false,
    wave_camera_pitch_rate: .12,
    wave_entry_pitch_damping: .65,
    wave_slam_coefficient: .14, wave_slam_speed: 2.4, wave_slam_cooldown: .26, wave_slam_limit: 3,
    wave_pressure_side: .23, wave_intake_response: 16, wave_intake_recovery: 6,
  };
  const profiles = {};
  // id, H, maximum H, shortest and longest wavelengths, heading, spread,
  // crest sharpening, turbulence, white water, spray, weather response time.
  for (const [id,height,maximum,min,max,direction,spread,sharpness,turbulence,foam,spray,response] of [
    ["flat",0,0,2,16,0,0,0,0,.2,.6,3],
    ["calm",.088,.15,1.6,18,-2.08,.51,.02,.01,.3,.7,3],
    ["light",.235,.40,1.8,21,-2.08,.62,.06,.03,.5,.82,3.5],
    ["moderate",.55,.8,2,24,-2.08,.78,.1,.07,.8,.93,4],
    ["rough",1.01,1.50,2.6,30,-2.08,.92,.16,.13,1,1,5],
    ["heavy",1.75,2.50,3.1,38,-2.08,1.05,.18,.21,1.2,1.1,6],
    ["storm",2.84,4,4.6,51,-2.08,1.16,.22,.33,1.42,1.3,7],
    ["extreme",4.1,6,6.8,68,-2.08,1.33,.25,.49,1.56,1.5,8],
  ]) profiles[id] = Object.freeze({id,height,maximum,min,max,direction,spread,sharpness,turbulence,foam,spray,response});
  Object.freeze(profiles);
  const number = (x, fallback = 0, min = -1e6, max = 1e6) =>
    Number.isFinite(x) ? clamp(x,min,max) : fallback;
  const integer = (x, low, high) => Math.round(clamp(x,low,high));
  for (const v of Object.values(defaults)) if (Array.isArray(v)) Object.freeze(v);
  Object.freeze(defaults);

  function settings(track, options) {
    const c = { ...defaults };
    for (const k in defaults) {
      const v = options[k] ?? (k.startsWith("wake_wave_") ? options[k.replace("wake_wave_","wake_")] : undefined), d = defaults[k];
      if (typeof d === "boolean" && typeof v === "boolean") c[k] = v;
      else if (typeof d === "number") c[k] = number(v,d,k==="base_water_height"||k==="wind_direction" ? -100 : 0);
      else if (Array.isArray(d) && Array.isArray(v) && v.length>=2 && v.length<=64 &&
          v.every(x=>Number.isFinite(x)&&x>=0&&x<=10)) c[k] = Object.freeze(v.slice());
    }
    SeaRace.waveHeight.settings(c,options,track);
    if(track.plan) {
      if(options.water_depth==null)c.water_depth=track.plan.geography.water.depth;
      if(options.wave_seed==null)c.wave_seed=track.plan.identity.seed;
    }
    c.wind_wave_response_time=number(options.wave_direction_transition_time,c.wind_wave_response_time,.01,120);
    const reflect={...materials};
    for(const k in reflect)reflect[k]=number(options.wave_reflection_materials?.[k],reflect[k],0,1);
    c.wave_reflection_materials=Object.freeze(reflect);
    for(const [alias,key] of [["wake_wave_height_curve","wake_wave_amplitude_curve"],["impact_wave_height_curve","impact_wave_energy_curve"]]) {
      const curve=options[alias];
      if(Array.isArray(curve)&&curve.length>=2&&curve.length<=64&&curve.every(x=>Number.isFinite(x)&&x>=0&&x<=10))
        c[key]=Object.freeze(curve.map(x=>x/2));
    }
    for (const k of ["water_gravity","water_depth","water_density","local_attack","wake_reference_mass",
      "wake_min_depth","impact_wave_reference_energy","maximum_local_height","wake_wave_lifetime",
      "impact_wave_lifetime","wind_wave_response_time","water_surface_transition_time","wind_reference_speed",
      "local_width","wake_bow_lifetime","turbulence_radius","turbulence_scale","wake_reference_acceleration"]) {
      if (c[k] < .001) c[k] = defaults[k];
    }
    if (!options.water_density && track.fresh) c.water_density = water.fresh;
    c.maximum_active_wake_segments = integer(c.maximum_active_wake_segments,0,1024);
    c.maximum_active_impact_waves = integer(c.maximum_active_impact_waves,0,256);
    c.maximum_active_turbulence_zones=integer(c.maximum_active_turbulence_zones,0,1280);
    c.maximum_active_reflections=integer(c.maximum_active_reflections,0,256);
    c.maximum_wave_reflections=integer(c.maximum_wave_reflections,0,1);
    c.reflected_wave_lifetime=Math.min(12,c.reflected_wave_lifetime);
    c.turbulence_lifetime=Math.min(12,c.turbulence_lifetime);
    c.turbulence_radius=clamp(c.turbulence_radius,.2,8);
    c.turbulence_velocity_limit=Math.min(8,c.turbulence_velocity_limit);
    c.obstacle_flow_range=clamp(c.obstacle_flow_range,.1,20);
    c.reflection_flow_gain=clamp(c.reflection_flow_gain);
    c.vortex_core_ratio=clamp(c.vortex_core_ratio,.05,1);
    c.maximum_current_speed=Math.min(20,c.maximum_current_speed);
    c.wave_physics_sample_count = integer(c.wave_physics_sample_count,8,12);
    c.wave_physics_substeps = integer(c.wave_physics_substeps,1,4);
    c.maximum_combined_wave_steepness = Math.min(.9,c.maximum_combined_wave_steepness);
    c.wind_gain = clamp(c.wind_gain);
    c.wind_swell_response = clamp(c.wind_swell_response);
    c.impact_bias = Math.min(.5,c.impact_bias);
    c.maximum_combined_wave_height = Math.min(12,c.maximum_combined_wave_height);
    c.local_width = clamp(c.local_width,.2,2);
    c.water_depth = Math.max(.2,c.water_depth);
    c.maximum_local_height = Math.min(c.maximum_local_height,2);
    c.impact_wave_lifetime = Math.min(c.impact_wave_lifetime,12);
    c.wake_wave_lifetime = Math.min(c.wake_wave_lifetime,12);
    c.water_gravity = Math.min(c.water_gravity,100);
    c.water_density = Math.min(c.water_density,3000);
    c.water_surface_profile = options.profile ?? options.water_surface_profile ?? defaults.water_surface_profile;
    // A flat reference run or a test bench must not inherit the natural
    // river current. Explicit flows still take precedence in either case.
    const calm=track.plan&&(c.water_surface_profile==="flat"||options.venueEffects===false);
    const strength=number(options.current_strength,null,0,20), heading=number(options.current_direction);
    const x=number(options.current_velocity?.x,strength===null?(calm?0:number(track.currentX,0,-20,20)):strength*Math.sin(heading),-20,20);
    const z=number(options.current_velocity?.z,strength===null?(calm?0:number(track.currentZ,0,-20,20)):strength*Math.cos(heading),-20,20);
    const gain=Math.min(1,c.maximum_current_speed/(Math.sqrt(x*x+z*z)||1));
    c.current_velocity = Object.freeze({x:x*gain,z:z*gain});
    return Object.freeze(c);
  }

  // Wavelength is primary. A supplied period alone is inverted by bisection,
  // so period, frequency, c and k can never disagree, including in shallows.
  function component(input, config=defaults, depth=config.water_depth, out={}) {
    const v=input||{}, g=config.water_gravity;
    depth=number(depth,defaults.water_depth,.001,1e6);
    let length = v.wavelength ?? v.wave_wavelength;
    // Invert the phase speed only if no primary spatial/temporal scale was supplied.
    const period=v.wave_period??(1/v.wave_frequency);
    if (length==null && !(Number.isFinite(period)&&period>0) && Number.isFinite(v.wave_speed) && v.wave_speed>0) {
      let a=.35,b=500;
      for(let i=0;i<36;i++){
        const mid=(a+b)*.5, k=tau/mid;
        if(Math.sqrt(g*Math.tanh(depth*k)/k)<v.wave_speed) a=mid; else b=mid;
      }
      length=(a+b)*.5;
    }
    if (length==null && Number.isFinite(period) && period>0) {
      let a=.35,b=500;
      for(let i=0;i<36;i++){
        const mid=(a+b)*.5;
        if(Math.sqrt(g*tau/mid*Math.tanh(depth*tau/mid))>tau/period) a=mid; else b=mid;
      }
      length=(a+b)*.5;
    }
    length = clamp(number(length,12,.35,500),config.wave_wavelength_range[0],config.wave_wavelength_range[1]);
    const k=tau/length, w=Math.sqrt(g*k*Math.tanh(depth*k)), dir=number(v.direction??v.wave_direction);
    const ceiling=Math.min(config.maximum_combined_wave_height,config.maximum_wave_height,
      length*config.maximum_wave_steepness,depth*config.depth_breaking_ratio);
    const a=number(v.amplitude??v.wave_amplitude??(v.wave_height/2),0,0,ceiling*.5);
    out.ceiling=ceiling*.5;
    out.relative_steepness=2*a/length;
    out.amplitude=a;
    out.wavelength=length;
    out.wave_height=2*a;
    out.wave_period=tau/w;
    out.wave_frequency=w/tau;
    out.wave_number=k;
    out.angular_frequency=w;
    out.wave_direction=dir;
    out.wave_speed=w/k;
    out.wave_phase=number(v.phase??v.wave_phase);
    out.wave_steepness=a*k;
    out.wave_energy=.5*config.water_density*g*a*a;
    out.wave_decay=number(v.wave_decay,0,0,100);
    // Zero means unbounded only for travelling components. Every packet
    // entering the local pool is assigned a strictly positive lifetime.
    out.wave_lifetime=number(v.wave_lifetime,0,0,1e5);
    out.wave_origin=v.wave_origin??null;
    out.wave_radius=number(v.wave_radius,0,0,1e5);
    out.wave_type=v.type??v.wave_type??"sine";
    out.scripted=out.wave_type==="scripted";
    if(out.scripted) {
      out.start=number(v.wave_start);
      out.x=number(v.wave_origin?.x); out.z=number(v.wave_origin?.z);
      out.attack=number(v.attack,config.local_attack,.01,1e3);
    }
    out.sharpness=number(v.sharpness,0,0,.35);
    out.asymmetry=number(v.asymmetry,0,-.17,.17);
    out.group=out.scripted?0:number(v.group_strength,0,0,.65);
    out.groupPhase=number(v.group_phase);
    out.groupRate=tau/number(v.group_duration,config.wave_group_duration,2,1e4);
    out.slopeCost=k*(1+2*out.sharpness+1.5*Math.abs(out.asymmetry))*(1+out.group);
    out.q=out.wave_type==="gerstner" ? number(v.steepness??v.wave_steepness,1,0,1) : 0;
    out.fx=Math.sin(dir); out.fz=Math.cos(dir);
    out.kx=k*out.fx; out.kz=k*out.fz;
    out.orbital=w/Math.tanh(k*depth);
    out.base=a;
    return out;
  }

  const spectrum=SeaRace.waveHeight.spectrum;

  // Course features use the same zone and obstacle format as the laboratory.
  function course(track,weather,c=defaults) {
    if(!track.waterWidth || !track.path) return {zones:[],obstacles:[]};
    const zones=[], obstacles=[];
    // Previous layouts retain their original two reaches and sounding zones.
    // The new layouts use the continuous shore and sediment field.
    if(!track.plan) {
    const inlet=track.path(track.length*.41), strait=track.path(track.length*.64);
    zones.push({id:"inlet",x:inlet.x,z:inlet.z,radius:36,scale:.48,turbulence:.025});
    zones.push({id:"strait",x:strait.x,z:strait.z,radius:32,scale:1.13,turbulence:.25,
      currentX:strait.rx*.52+(number(track.currentX,0,-20,20)),currentZ:strait.rz*.52+(number(track.currentZ,0,-20,20))});
    for (let i=0;i<6;i++) {
      const side=i%2?1:-1;
      const p=track.path(track.length*(i+.48)/6,side*track.waterWidth);
      zones.push({id:"shoal-"+i,x:p.x,z:p.z,radius:32,depth:1.35,turbulence:.43,angle:p.yaw,
        vortex:weather?side*c.shore_vortex_speed:0});
      obstacles.push({x:p.x,z:p.z,nx:-side*p.rx,nz:-side*p.rz,radius:18,
        material:track.biome==="canyon"?"rock":"sand"});
    }
    } else {
      for(const seal of track.plan.anchors) {
        if(seal.layer!=="shore"||seal.footprint.radius<10)continue;
        obstacles.push({x:seal.pose.x,z:seal.pose.z,nx:Math.sin(seal.pose.yaw),nz:Math.cos(seal.pose.yaw),
          radius:seal.footprint.radius,material:track.venue.water==="industrial"?"concrete":"rock"});
      }
    }
    // Moorings and the sheltered start basin absorb part of the incoming
    // swell. Local crossing wakes and impacts still propagate at full gain.
    for(const p of track.ramps||[]) if (p) {
      obstacles.push({x:p.x,z:p.z,nx:-p.fx,nz:-p.fz,radius:SeaRace.ramps.half,material:"ramp"});
    }
    if(Array.isArray(track.waterObstacles))obstacles.push(...track.waterObstacles);
    if(weather) SeaRace.waveHeight.course(track,c,zones);
    return {zones,obstacles};
  }
  return {tau,number,defaults,profiles,settings,component,spectrum,course};
})();
