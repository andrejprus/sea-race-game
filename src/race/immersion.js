"use strict";

// Geometry and pressure law for the existing motion and cornering solvers.
// Local +X is port, +Z is forward. Signed drag components use the existing
// helm convention (+starboard, +forward). No positions are integrated here.
SeaRace.immersion = (() => {
  const B = SeaRace.balance, {clamp} = SeaRace.math, {curve} = SeaRace.propulsion;
  const defaults = {
    // Section narrows towards the keel. Integral of the linearly varying
    // section width is u*(1-taper+taper*u). Full volume is conserved.
    nose_taper:.28, stern_taper:.08, rail_taper:.18, keel_taper:.06,
    wetted_area_curve:[0,.27,.46,.59,.7,.79,.86,.92,.96,.985,1],
    submersion_drag_curve:[0,.068,.142,.222,.31,.408,.52,.65,.78,.9,1],
    planing_effective_area_curve:[0,.12,.24,.35,.45,.55,.65,.75,.84,.93,1],
    planing_lift_coefficient_curve:[.78,.98,1,.95,.89],
    planing_drag_coefficient_curve:[1,1.02,1.06,1.14,1.22],
    planing_trim_angle_curve:[.60,.87,1,1.08,.94],
    planing_pressure_relief:22, planing_gain:8.5, bow_lift_gain:.105, planing_area_scale:.52,
    planing_support:.44, planing_hysteresis:.08, planing_transition:.08,
    planing_pitch_damping:.22, planing_roll_damping:.14,
    planing_ventilation:.34, maximum_planing_lift:3.5,
    water_impact_duration:.085, impact_energy_transfer_ratio:.65,
    impact_area_curve:[0,.28,.67,.95,1], impact_growth_depth:.072,
    impact_yield:.1, impact_rearm_speed:.4,
    vertical_form_drag:.15, drag_reference_fraction:.28, patch_yaw_share:.22,
    surface_motion_threshold:.09, aeration_loss:.72,
  };
  for (const v of Object.values(defaults)) if(Array.isArray(v))Object.freeze(v);
  Object.freeze(defaults);

  // The same five immutable tables are read for every hull patch. Retain
  // every knot and the exact binary64 subtraction used by propulsion.curve.
  // A custom hull may have a different number of knots in each table.
  const interpolators = new WeakMap();
  function interpolate(table) {
    let sample = interpolators.get(table);
    if (sample) return sample;
    const last = table.length - 1;
    const y = new Float64Array(table), delta = new Float64Array(last);
    for (let i=0; i<last; ++i) delta[i] = y[i+1] - y[i];
    sample = x => {
      const index = clamp(x) * last, i = Math.min(index | 0, last-1);
      return y[i] + delta[i] * (index-i);
    };
    interpolators.set(table,sample);
    return sample;
  }
  const kernels = new WeakMap();
  function curves(c) {
    let samples = kernels.get(c);
    if (!samples) {
      samples = Object.freeze({
        wet: interpolate(c.wetted_area_curve),
        drag: interpolate(c.submersion_drag_curve),
        trim: interpolate(c.planing_trim_angle_curve),
        area: interpolate(c.planing_effective_area_curve),
        lift: interpolate(c.planing_lift_coefficient_curve),
      });
      kernels.set(c,samples);
    }
    return samples;
  }

  function setup(b, options={}) {
    const m=b.body, c={...defaults};
    for (const key in c) {
      const v=options?.[key], d=c[key];
      if (Array.isArray(d)) {
        const area=key.includes("area")||key==="submersion_drag_curve";
        if (Array.isArray(v) && v.length>=2 && v.length<=64 &&
          (!area || (v[0]===0 && v.at(-1)===1)) && Array.from(v).every((n,i)=>
            Number.isFinite(n) && n>=0 && n<=2 && (!area || !i || n>=v[i-1])))
          c[key]=Object.freeze(v.slice());
      } else if (Number.isFinite(v) && v>=0 && v<=4*d &&
        (v>=.1*d || /taper|loss|damping|drag|share|ratio|gain/.test(key))) c[key]=v;
    }
    for (const key of ["impact_energy_transfer_ratio","aeration_loss","patch_yaw_share",
      "planing_ventilation","planing_support","drag_reference_fraction"]) c[key]=clamp(c[key]);
    c.planing_hysteresis=Math.min(c.planing_hysteresis,c.planing_support*.5);
    c.planing_transition=Math.min(c.planing_transition,c.planing_support-c.planing_hysteresis);
    c.drag_reference_fraction=clamp(c.drag_reference_fraction,.01,.99);
    if(curve(c.submersion_drag_curve,c.drag_reference_fraction)<1e-4)
      c.submersion_drag_curve=defaults.submersion_drag_curve;
    m.immersionConfig=Object.freeze(c);
    curves(c);
    m.waterStates={};
    m.sections=options?.buoyancy_sample_points;
    m.keelCos=Math.cos(b.speedConfig.deadrise_deg*Math.PI/180);
    m.dragReference=curve(c.submersion_drag_curve,c.drag_reference_fraction);
    m.dragYaw=0;
    clear(m);
  }

  const names=["frontPort","frontStarboard","aftPort","aftStarboard",
    "bow","stern","port","starboard","bottom","intake","center","innerStarboard"];
  function geometry(b) {
    const m=b.body, c=m.immersionConfig, points=m.points;
    // The fleet lift coefficients are quoted at one reference footprint.
    // Changing the requested area must not renormalize the coefficient too.
    const reference=defaults.planing_area_scale;
    m.planingAreaGain=(m.max_depth/reference)*(c.planing_area_scale/reference);
    const custom=m.sections;
    const valid=Array.isArray(custom)&&custom.length===points.length&&
      Array.from(custom).every(q=>q && Number.isFinite(q.x)&&Number.isFinite(q.z)&&Number.isFinite(q.volume) &&
        Math.abs(q.x)<=b.hull.beam*.5 && Math.abs(q.z)<=b.hull.length*.5 &&
        q.volume>=1e-6 && q.volume<=m.area*m.max_depth);
    if(!valid)m.sections=null;
    let total=0;
    for(let i=0;i<points.length;i++){
      const q=points[i], v=valid?custom[i]:null;
      q.name=i===8&&points.length===9?"center":i===10&&points.length===12?"innerPort":names[i];
      if(v){q.x=v.x;q.z=v.z;}
      const taper=q.z>0?c.nose_taper:q.z<0?c.stern_taper:q.x?c.rail_taper:c.keel_taper;
      q.taper=clamp(Number.isFinite(v?.taper)?v.taper:taper,0,.8);
      q.height=Number.isFinite(v?.height)?clamp(v.height,m.max_depth*.5,m.max_depth*1.5):m.max_depth;
      q.maxVolume=v?v.volume:m.area*q.weight*q.height;
      q.area=q.maxVolume/q.height;
      total+=q.area;
      q.dragForward=q.dragLateral=q.dragYaw=q.slam=q.lift=q.wettedArea=q.projectedArea=0;
      q.impactTime=0;q.armed=true;
    }
    m.maximumDisplacedVolume=0;
    for(const q of points){
      q.weight=q.area/total;
      m.maximumDisplacedVolume+=q.maxVolume;
    }
  }

  function clear(m) {
    m.dynamicPressure=m.planingArea=m.liftCoefficient=m.planingLift=m.planingDrag=0;
    m.dragDissipation=m.flowWork=0;
    m.dynamicSupport=m.forwardDrag=m.lateralDrag=m.verticalDrag=m.dragYaw=0;
    m.wettedArea=m.projectedArea=m.waterPower=m.dissipation=0;
    m.noseWet=m.sternWet=m.portWet=m.starboardWet=0;
    m.impactMs=m.planingMs=m.buoyancyMs=m.hydroMs=0;
    m.waterMode="air";
  }

  function section(q,m,tables=curves(m.immersionConfig)) {
    const w=q.water, f=q.fraction=clamp((w.height-q.world.y)/q.height);
    q.depth=f*q.height;
    const n=q.taper*f, base=1-q.taper;
    q.volume=q.maxVolume*f*(base+n);
    // Exact first moment of the tapered column.
    const centroid=q.depth*(.5*base+2*n/3)/(base+n);
    q.y=centroid-m.keel+(q.height-2*centroid)*clamp(-m.R[4]);
    q.wettedArea=q.area*tables.wet(f)*(base+n)/m.keelCos;
    q.projectedArea=q.area*tables.drag(f)*(base+n);
    q.buoyancy=q.volume*w.density*m.gravity;
    return q.y;
  }

  // Local dynamic pressure acts on the wet bottom only. Relief models
  // decreasing wetted length at high Froude number. Losing contact or
  // inverting the bottom removes all planing support, even at full speed.
  function lift(b,m,q,s,co,tables=curves(m.immersionConfig)) {
    const w=q.water, c=m.immersionConfig, d=b.drive, v=q.relative;
    const forward=Math.max(0,v.x*s+v.z*co);
    const speed2=forward*forward;
    q.dynamicPressure=.5*w.density*speed2;
    const normal=clamp(m.R[3]*w.nx+m.R[4]*w.ny+m.R[5]*w.nz);
    const incidence=-(m.R[6]*w.nx+m.R[7]*w.ny+m.R[8]*w.nz);
    const trim=tables.trim(.5-incidence/(2*d.trim_limit));
    const area=q.planingArea=Math.min(q.wettedArea,q.area*tables.area(q.fraction)*
      m.planingAreaGain*normal*normal*(1-q.fraction**4));
    const shape=tables.lift(forward/b.speedConfig.curve_speed);
    const release=1+speed2/(c.planing_pressure_relief*c.planing_pressure_relief);
    const coeff=m.planing_lift*c.planing_gain*defaults.planing_area_scale*shape*trim*(1+c.bow_lift_gain*q.z/m.arm)*
      (1-m.lift_loss*b.plunge)*(1-c.planing_ventilation*(w.aeration||0))/release;
    q.lift=Math.min(q.dynamicPressure*coeff*area,m.total_mass_kg*m.gravity*q.weight*c.maximum_planing_lift);
    m.planingArea+=area;
    m.dynamicPressure+=q.dynamicPressure*area;
    m.planingLift+=q.lift;
  }

  // A finite pressure pulse on newly wetted area, armed again by a dry
  // interval or by unloading. Touchdown already owns the first contact.
  function impact(b,m,q,prior,closing,dt,cfg) {
    const c=m.immersionConfig;
    if(q.depth===0 || closing < -c.impact_rearm_speed) {q.armed=true;q.impactTime=0;}
    const growing=dt>0 && b.inertia.landingAge>m.inertia_config.landing_time &&
      closing>cfg.wave_slam_speed && q.depth>prior;
    if(growing&&q.armed){q.armed=false;q.impactTime=c.water_impact_duration;}
    const remaining=q.impactTime;
    q.impactTime=Math.max(0,remaining-dt);
    if(!growing || !remaining)return q.slam=0;
    const growth=clamp((q.depth-prior)/(dt*closing));
    const area=q.area*m.keelCos*growth*curve(c.impact_area_curve,q.depth/c.impact_growth_depth);
    const head=closing-cfg.wave_slam_speed;
    const pressure=.5*q.water.density*cfg.wave_slam_coefficient*head*head;
    const cap=m.total_mass_kg*q.weight*Math.min(m.gravity*cfg.wave_slam_limit,closing/dt);
    q.slam=Math.min(pressure*area*(1-q.fraction)*remaining/c.water_impact_duration,cap);
    m.slamEnergy+=q.slam*closing*dt*c.impact_energy_transfer_ratio;
    if(q.slam>m.peakPatchForce){
      m.peakPatchForce=q.slam;
      B.point(m.slamPoint,q.world.x,q.water.height,q.world.z);
    }
    return q.slam;
  }

  // Integrate over the previous wet footprint, using current linear and
  // angular velocity. Resolve each patch against its own water velocity.
  // The flow samples are the preceding step's endpoint, just as the hull
  // pose is. This avoids sampling the same footprint twice per step.
  function pressure(b) {
    const m=b.body, a=b.corner, h=m.immersionConfig, d=b.drive;
    const c=a.cos, s=a.sin, p=m.inertia_config;
    m.patchSide=m.sideArea=m.dragQ=m.patchForward=0;
    for(const q of m.points) {
      q.dragForward=q.dragLateral=q.dragYaw=q.share=0;
      if(!q.depth)continue;
      const x=q.x-m.center.x,y=q.y-m.center.y,z=q.z-m.center.z;
      const spin=B.rotate(m.R,b.yawRate*z-b.bankRate*y,b.bankRate*x-b.pitchRate*z,
        b.pitchRate*y-b.yawRate*x,m.tmp);
      const w=q.water, vx=b.vx+spin.x-w.vx,vz=b.vz+spin.z-w.vz;
      const side=q.sideSpeed=vz*s-vx*c, f=q.forwardSpeed=vx*s+vz*c;
      // Frontal and lateral pressure areas differ. Residual skin friction
      // follows the wet bottom even when only a thin film covers the keel.
      const relative=q.projectedArea/(q.area*m.dragReference);
      const wet=clamp(q.depth/p.wetted_depth);
      const area=q.weight*((1-d.wetted_gain)*wet+d.wetted_gain*relative);
      const sideArea=a.railLength*q.weight*p.reference_draft*relative;
      const k=.5*w.density;
      q.share=q.wettedArea/(m.wettedArea||1);
      // One pressure sum, redistributed as the stern unloads.
      const rail=q.z>0?a.frontScale:q.z<0?a.rearScale:1;
      q.dragLateral=-k*sideArea*side*Math.abs(side)*rail;
      if(q.z>0){a.frontSlip+=side*q.share;a.frontWeight+=q.share;}
      if(q.z<0){a.rearSlip+=side*q.share;a.rearWeight+=q.share;}
      q.dragForward=-k*area*f*Math.abs(f);
      m.dragQ+=k*area;
      m.sideArea+=sideArea;
      m.patchSide+=q.dragLateral;
      m.patchForward+=q.dragForward;
    }
  }

  // Turn and skin drag share the existing force limits. Scale the section
  // contributions by the same factors as their sums. The aggregate pitch
  // and roll arms already live in motion.afloat, so add only residual yaw.
  function distribute(b,scale,fixed,limit) {
    const a=b.corner,m=b.body,c=m.immersionConfig;
    let yaw=0,work=0,heat=0,lateralHeat=0;
    for(const q of m.points) {
      if(!q.depth)continue;
      const f=q.dragForward=(q.dragForward*scale+fixed*q.share)*limit;
      const l=q.dragLateral=q.dragLateral*a.sideScale;
      const w=q.water;
      const moment=q.dragYaw=-((q.z-m.center.z)*l+(q.x-m.center.x)*f)*c.patch_yaw_share;
      yaw+=moment;
      if(q.z>0){a.frontForce+=l;a.frontTorque+=moment;}
      else if(q.z<0){a.rearForce+=l;a.rearTorque+=moment;}
      else {a.midForce+=l;a.midTorque+=moment;}
      heat-=f*q.forwardSpeed;
      lateralHeat-=l*q.sideSpeed;
      work+=f*(a.sin*w.vx+a.cos*w.vz)+l*(a.sin*w.vz-a.cos*w.vx);
    }
    m.dragYaw=yaw;
    if(a.frontWeight)a.frontSlip/=a.frontWeight;
    if(a.rearWeight)a.rearSlip/=a.rearWeight;
    m.flowWork=work;
    // Local crossflow can transfer spin to translation even at zero
    // centre speed. Only the patch-wise relative work is dissipated.
    a.sidePower=lateralHeat;
    m.dragDissipation=Math.max(0,heat+lateralHeat);
    m.forwardDrag=a.forwardDrag;
    m.lateralDrag=a.sideDrag;
  }

  function state(b) {
    const m=b.body,c=m.immersionConfig,k=b.inertia,a=m.waterStates;
    const wet=!!m.wetPoints && !b.jump && !b.onRamp;
    const rate=m.surfaceRate+m.along*(b.vx*Math.sin(b.yaw)+b.vz*Math.cos(b.yaw))+
      m.cross*(-b.vx*Math.cos(b.yaw)+b.vz*Math.sin(b.yaw));
    a.RampContact=!!b.onRamp;
    a.Airborne=!wet&&!b.onRamp;
    a.RiderDetached=!!b.fallen;
    a.Capsized=k.Capsized;
    a.WaveClimbing=wet&&rate>c.surface_motion_threshold;
    a.WaveDescending=wet&&rate<-c.surface_motion_threshold;
    a.FullySubmerged=wet&&m.displaced_water_volume>=m.maximumDisplacedVolume*(1-1e-8);
    a.PartiallySubmerged=wet&&!a.FullySubmerged;
    a.Sliding=k.Sliding;
    a.WaterImpact=wet&&(m.slamForce>0||k.landingAge===0);
    a.Landing=wet&&k.landingAge<m.inertia_config.landing_time;
    a.Recovering=k.Recovering;
    a.Planing=wet && b.planing>(a.Planing ? .5 : .65) &&
      m.dynamicSupport>c.planing_support-(a.Planing?c.planing_hysteresis:0);
    a.PlaningTransition=wet&&!a.Planing&&(m.dynamicSupport>c.planing_transition||b.planing>.2);
    a.Displacement=wet&&!a.Planing&&!a.PlaningTransition;
    a.Floating=a.Displacement&&b.flowSpeed<m.inertia_config.idle_speed;
    m.waterMode=a.Airborne?"air":a.RampContact?"ramp":a.Planing?"planing":
      a.PlaningTransition?"transition":a.Floating?"floating":"displacement";
    k.Gliding=a.Planing;
  }
  return {defaults,setup,curves,geometry,section,lift,impact,clear,pressure,distribute,state};
})();
