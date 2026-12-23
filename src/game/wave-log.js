"use strict";

// Diagnostic capture is opt-in. Use simulation time, never the number of
// rendered frames. Store 2 minutes at 12 Hz in a fixed-size ring.
SeaRace.WaveLog = class WaveLog {
  static modes = ["floating","displacement","transition","planing","air","ramp"];
  static states = ["WaveClimbing","WaveDescending","PartiallySubmerged","FullySubmerged",
    "WaterImpact","Landing","Recovering","Sliding","Capsized","RiderDetached"];
  static columns = [
    "t", "height", "rate", "buoyancy", "drag", "pitch", "roll", "yaw",
    "vx", "vz", "currentX", "currentZ", "depth", "density", "turbulence",
    "nx", "ny", "nz", "slope", "azimuth", "jet", "intake", "accelY",
    "pitchRate", "bankRate", "yawRate", "slamN", "wake", "foam",
    "wakes", "impacts", "echoes", "sampleMs", "buoyancyMs", "hydroMs",
    "waterVy","draft","waveMin","waveMean","waveMax","sumAmplitude","spectralHs","zoneIndex",
    "jumpHeight","jumpDistance","impactJ","landingJ","gridErrorM","gridMeasured","hullVy",
    "waveHz","wavePeriod","wavelength","amplitude","encounterHz","intrinsicHz","phase","headingAngle","travelAngle",
    "currentSpeed","currentAngle","aeration","turbulentX","turbulentZ","jetX","jetZ",
    "mass","cgX","cgY","cgZ","cbX","cbY","cbZ","volume","wettedArea","projectedArea",
    "noseWet","sternWet","portWet","starboardWet","hullVx","hullVz","hullX","hullY","hullZ","progress",
    "forwardDrag","lateralDrag","verticalDrag","thrust","forceX","forceY","forceZ",
    "momentX","momentY","momentZ","dissipation","waterPower","waterMode","stateMask","landingImpulse",
    "dynamicPressure","planingArea","liftCoefficient","planingLift","planingDrag","dynamicSupport","stability",
    "waves","turbulentZones","planingMs","impactMs","heapBytes","cpuFrameMs","gpuFrameMs","physicsFrameMs",
  ];
  constructor(player) {
    this.columns = SeaRace.WaveLog.columns.slice();
    this.frameColumn=this.columns.indexOf("physicsFrameMs");
    for (let i=0;i<player.body.points.length;i++)
      this.columns.push("draft"+i,"buoyancy"+i,"drag"+i,"fraction"+i,"volume"+i,
        "wettedArea"+i,"projectedArea"+i,"lift"+i,"dragForward"+i,"dragLateral"+i,"slam"+i);
    this.capacity = 1440;
    this.values = new Float32Array(this.capacity*this.columns.length);
    this.count = 0;
    this.next = 0;
    this.peakSlam = 0;
    this.landingImpulse=0;
    this.error = null;
    this.surface={weights:new Float64Array(player.water.zones.length+2)};
    this.encounter={};
    this.spectrum=[];
    this.used=0;
    this.physicsFrameMs=0;
    this.cpuFrameMs=this.gpuFrameMs=-1;
    this.lastHeave=player.heave;
    this.momentum=SeaRace.balance.momentum(player,{});
    this.startMomentum={};
    this.moment={x:0,y:0,z:0};
  }
  sample(b,t) {
    const m=b.body, k=b.inertia, w=b.water, a=this.values;
    this.peakSlam=Math.max(this.peakSlam,m.slamForce||0);
    if(k.landingAge===0)this.landingImpulse+=m.landingImpulse||0;
    // Measure the resultant moment about the moving CG in world axes,
    // including the impulses which the local pressure torque omits.
    const l=t<=3?SeaRace.balance.momentum(b,this.startMomentum):k.angular_momentum;
    const last=this.momentum, torque=this.moment;
    const rate=k.reset?0:1/SeaRace.pacing.tick;
    torque.x=(l.x-last.x)*rate; torque.y=(l.y-last.y)*rate; torque.z=(l.z-last.z)*rate;
    last.x=l.x; last.y=l.y; last.z=l.z;
    const vertical=b.jump?b.jumpVelocity:b.heave;
    const accelY=t<=3?(vertical-this.lastHeave)*rate:k.acceleration.y;
    this.lastHeave=vertical;
    if (t+1e-8<this.next) return;
    this.next=t+1/12;
    const s=w.sample(b.x,b.z,t,this.surface);
    const encounter=w.encounter(s,b,this.encounter);
    // Use the provider's actual blend weights, even on overlapping edges.
    // These are incoming component heights, before final crest saturation.
    let low=Infinity, high=0, sum=0, squares=0, used=0;
    for(let n=0;n<s.weights.length;n++){
      const weight=s.weights[n];
      if(weight<=0)continue;
      const field=n===0?w.field:n===1?w.target:w.zones[n-2].field??w.field;
      for(const component of field.components){
        const amplitude=component.amplitude*weight;
        if(!amplitude)continue;
        const row=this.spectrum[used++]??={};
        row.component=component;row.amplitude=amplitude;
        low=Math.min(low,2*amplitude);high=Math.max(high,2*amplitude);
        sum+=amplitude;squares+=amplitude*amplitude;
      }
    }
    this.used=used;
    this.min=used?low:0;this.max=high;this.mean=used?2*sum/used:0;
    this.sum=sum;this.significant=Math.sqrt(8*squares);
    let i=(this.count++%this.capacity)*this.columns.length;
    a[i++]=t;
    a[i++]=s.height;
    a[i++]=s.rate;
    a[i++]=m.buoyancy;
    a[i++]=Math.hypot(k.water.x,k.water.y,k.water.z);
    a[i++]=b.trim; a[i++]=b.bank; a[i++]=b.yaw;
    a[i++]=s.vx; a[i++]=s.vz;
    a[i++]=s.currentX; a[i++]=s.currentZ;
    a[i++]=s.depth; a[i++]=s.density; a[i++]=s.turbulence;
    a[i++]=s.nx; a[i++]=s.ny; a[i++]=s.nz;
    a[i++]=s.steepness; a[i++]=Math.atan2(s.dirX,s.dirZ);
    a[i++]=b.engine.efficiency; a[i++]=m.intakeDepth || 0; a[i++]=accelY;
    a[i++]=b.pitchRate; a[i++]=b.bankRate; a[i++]=b.yawRate;
    a[i++]=this.peakSlam;
    this.peakSlam=0;
    a[i++]=s.wake; a[i++]=s.foam;
    a[i++]=w.stats.wakes; a[i++]=w.stats.impacts; a[i++]=w.stats.reflections;
    a[i++]=m.waterMs || 0; a[i++]=m.buoyancyMs || 0; a[i++]=m.hydroMs || 0;
    a[i++]=s.vy; a[i++]=m.depth;
    a[i++]=this.min; a[i++]=this.mean; a[i++]=high;
    a[i++]=sum; a[i++]=this.significant; a[i++]=s.zoneIndex;
    a[i++]=b.waveJump.height; a[i++]=b.waveJump.distance;
    a[i++]=b.waveJump.impact; a[i++]=b.waveJump.landing;
    a[i++]=this.error??0; a[i++]=+(this.error!==null); a[i++]=vertical;
    const tau=2*Math.PI, waveNumber=Math.hypot(s.kx,s.kz), hz=Math.abs(s.omega)/tau;
    a[i++]=hz; a[i++]=hz?1/hz:0; a[i++]=waveNumber?tau/waveNumber:0; a[i++]=s.amplitude;
    a[i++]=encounter.frequency;
    a[i++]=Math.abs(s.intrinsicOmega)/tau; a[i++]=s.phase%tau;
    a[i++]=encounter.headingAngle; a[i++]=encounter.travelAngle;
    a[i++]=Math.hypot(s.currentX,s.currentZ); a[i++]=Math.atan2(s.currentX,s.currentZ);
    a[i++]=s.aeration; a[i++]=s.turbulentX; a[i++]=s.turbulentZ; a[i++]=s.jetX; a[i++]=s.jetZ;
    const mass=m.total_mass_kg, cg=m.center, cb=m.center_of_buoyancy;
    a[i++]=mass;
    a[i++]=cg.x; a[i++]=cg.y; a[i++]=cg.z; a[i++]=cb.x; a[i++]=cb.y; a[i++]=cb.z;
    a[i++]=m.displaced_water_volume; a[i++]=m.wettedArea; a[i++]=m.projectedArea;
    a[i++]=m.noseWet; a[i++]=m.sternWet; a[i++]=m.portWet; a[i++]=m.starboardWet;
    a[i++]=b.vx; a[i++]=b.vz; a[i++]=b.x; a[i++]=b.hullY; a[i++]=b.z; a[i++]=b.progress;
    a[i++]=m.forwardDrag; a[i++]=m.lateralDrag; a[i++]=m.verticalDrag; a[i++]=b.engine.thrust;
    a[i++]=mass*k.acceleration.x; a[i++]=mass*accelY; a[i++]=mass*k.acceleration.z;
    a[i++]=torque.x; a[i++]=torque.y; a[i++]=torque.z;
    a[i++]=m.dissipation; a[i++]=m.waterPower;
    a[i++]=SeaRace.WaveLog.modes.indexOf(m.waterMode);
    const states=SeaRace.WaveLog.states;
    let mask=0;
    for(let j=0;j<states.length;j++)if(m.waterStates?.[states[j]])mask|=1<<j;
    a[i++]=mask;
    a[i++]=this.landingImpulse;
    this.landingImpulse=0;
    a[i++]=m.dynamicPressure; a[i++]=m.planingArea; a[i++]=m.liftCoefficient;
    a[i++]=m.planingLift; a[i++]=m.planingDrag; a[i++]=m.dynamicSupport; a[i++]=m.stability;
    let active=w.locals.length+w.local.ambient;
    const count=field=>{
      if(field)for(const component of field.components)if(component.amplitude>0)active++;
    };
    count(w.field);count(w.target);
    for(const z of w.zones){count(z.field);count(z.target)}
    a[i++]=active; a[i++]=w.stats.turbulence;
    a[i++]=m.planingMs; a[i++]=m.impactMs;
    a[i++]=performance.memory?.usedJSHeapSize??-1;
    a[i++]=this.cpuFrameMs??-1; a[i++]=this.gpuFrameMs??-1; a[i++]=this.physicsFrameMs;
    for (const q of m.points) {
      a[i++]=q.depth; a[i++]=q.buoyancy; a[i++]=q.drag;
      a[i++]=q.fraction; a[i++]=q.volume; a[i++]=q.wettedArea; a[i++]=q.projectedArea;
      a[i++]=q.lift; a[i++]=q.dragForward; a[i++]=q.dragLateral; a[i++]=q.slam;
    }
  }
  endFrame(first) {
    // A catch-up frame may have more than one sample. All belong to
    // the same completed physics frame, not just its first few ticks.
    for(let j=first;j<this.count;j++)
      this.values[(j%this.capacity)*this.columns.length+this.frameColumn]=this.physicsFrameMs;
  }
  value(j,column) {
    return this.values[(j%this.capacity)*this.columns.length+column];
  }
  export(session) {
    const water=session.race.water, rows=[];
    for (let j=Math.max(0,this.count-this.capacity);j<this.count;j++) {
      const start=(j%this.capacity)*this.columns.length;
      rows.push(Array.from(this.values.subarray(start,start+this.columns.length)));
    }
    return {
      track:session.track.name, reverse:session.track.reverse, vehicle:session.player.vehicle,
      waveCourse:+session.config.waveCourse||0, weather:session.climate,
      points:session.player.body.points.map(q=>q.name), immersionConfig:session.player.body.immersionConfig,
      waterModes:SeaRace.WaveLog.modes, stateBits:SeaRace.WaveLog.states,
      unavailablePerformanceValue:-1,
      axes:"World XYZ for vectors, hull XYZ for CG and CB, azimuth from +Z towards +X. Signed headingAngle and travelAngle in radians. Stationary travel angle, dry CB and absent wavelengths or periods use zero.",
      timings:"Player samples in ms. Planing and impact included in buoyancy. Full physics frame, previous CPU frame and last available GPU query in ms. Heap is estimated JS heap in bytes.",
      profile:water.profile, config:water.config, components:water.components, local:water.locals,
      zones:water.zones, renderedErrorM:this.error,
      units:"m, s, kg, rad, N, N·m, Pa, W, J, N·s for landingImpulse, ms for timings", columns:this.columns, rows,
    };
  }
};
