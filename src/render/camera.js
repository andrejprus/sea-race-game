"use strict";

SeaRace.Camera = (() => {
  const { mix, clamp, smooth, deltaAngle } = SeaRace.math;
  const { height } = SeaRace.weather;
  const minPitch = 8 * Math.PI / 180;
  const minClearance = 1.25;
  const maxYawLag = .9;

  function waterLevel(frame, x, z) {
    return frame.water?.height?.(x, z, frame.t) ?? height(x, z, frame.t, frame.water ?? frame.weather.wave);
  }

  // A low chase camera can pass through the lip after skirting a ramp.
  // Use the rendered deck pose, including its roll, pitch and four lamps.
  // Quadratic shoulders start the lift before the lens reaches the mesh.
  function deckFloor(frame, eye, floor, rider) {
    const decks = frame.water?.route?.decks ?? frame.track.ramps;
    if (!decks?.length) return floor;
    const ramp = SeaRace.ramps, water = frame.water ?? frame.weather.wave;
    for (let i = 0; i < decks.length; i++) {
      const d = decks[i];
      if (d.hidden) continue;
      const dx = eye[0]-d.x, dz = eye[2]-d.z;
      if (dx*dx + dz*dz > 400) continue;
      const x = dx*d.fz - dz*d.fx, z = dx*d.fx + dz*d.fz;
      const level = ramp.seaLevel(d,frame.t,water), scale = d.heightScale ?? 1;
      const pitch = ramp.pitch(d,frame.t,water), roll = ramp.roll(d,frame.t,water);
      const a = Math.sin(pitch), b = Math.cos(pitch), c = Math.sin(roll), e = Math.cos(roll);
      // Give the vertical spring time to rise when approaching at speed.
      // Look ahead in the deck's frame, not along the rider's steering angle.
      const vx = (rider.vx||0)-(d.vx||0), vz = (rider.vz||0)-(d.vz||0);
      const lateral = vx*d.fz-vz*d.fx, forward = vx*d.fx+vz*d.fz;
      const speed2 = lateral*lateral+forward*forward;
      const horizon = speed2 > .01 ? Math.min(.38,10/Math.sqrt(speed2)) : 0;
      for (let j = 0; j <= (horizon ? 3 : 0); j++) {
        const px = x+lateral*horizon*j/3, pz = z+forward*horizon*j/3;
        const side = clamp(px,-ramp.half,ramp.half);
        const u = clamp(.5+(pz+.6)/ramp.length);
        const top = ramp.height(u)*scale*b - (u-.5)*ramp.length*a;
        const off = Math.max(0,Math.abs(pz)-ramp.length*.5);
        const deck = level+c*side+e*top+.38-.09*((px-side)**2+off*off);
        if (!j && Math.abs(px-side)<.7 && off<.7) floor = Math.max(floor,deck-.13);
        eye[1] = Math.max(eye[1],deck+.16);
      }
      // When the bow has passed the high edge, the stern camera may still
      // be behind it. Clear the line to the rider as well as the lens.
      // Cap the sight angle at 30 degrees. This is a soft target for the
      // spring, unlike contact with the actual deck and its lamps.
      const lip = ramp.height(1)*scale, lipZ = lip*a + .5*ramp.length*b;
      const rx = rider.x-d.x, rz = rider.z-d.z;
      const front = rx*d.fx+rz*d.fz, cross = rx*d.fz-rz*d.fx;
      const riderY = (rider.hullY ?? rider.restY ?? 0)+.86;
      const reach2 = (z-front)**2+(x-cross)**2;
      if (z < lipZ && front > lipZ-1 && front-z > .1 && !rider.fallen) {
        const k = clamp((front-lipZ)/(front-z));
        const along = mix(cross,x,k);
        const across = (along+(lip*b-.5*ramp.length*a)*c)/e;
        const outside = Math.max(0,Math.abs(across)-ramp.half);
        const rim = level + e*(lip*b-.5*ramp.length*a) + across*c + .16 - .28*outside*outside;
        const lift = clamp((rim-riderY)/Math.max(k,.05),0,Math.min(7.6,.577*(front-z)+.64));
        if (lift > 0) eye[1] = Math.max(eye[1],riderY+lift*clamp(front-lipZ+1));
      }
      // Local x is opposite the course lane axis. Use the same rotation
      // order as math.transform so a tilted beacon clears its full radius.
      for (let end = 0; end < 2; end++) {
        const v = end ? .989 : .035;
        const h = (ramp.height(v)+1.129)*scale, l = (v-.5)*ramp.length;
        const y = h*b-l*a, along = z-h*a-l*b;
        for (let sign = -1; sign <= 1; sign += 2) {
          const sx = sign*(ramp.half-.22), across = x-sx*e+y*c;
          const light = level+sx*c+y*e+.26;
          if (across*across+along*along < .4) floor = Math.max(floor,light-.06);
          const lead = horizon && clamp(-(across*lateral+along*forward)/speed2,0,horizon);
          eye[1] = Math.max(eye[1],light+.16-.14*((across+lead*lateral)**2+(along+lead*forward)**2));
          // A lamp between the rider and a long portrait boom can still
          // hide the helmet even when the camera is clear of the post.
          if (light > riderY && reach2 > 1 && !rider.fallen) {
            const u = (across*(x-cross)+along*(z-front))/reach2;
            if (u>0 && u<1) {
              const miss2 = (across-u*(x-cross))**2+(along-u*(z-front))**2;
              const lift = (light-riderY-1.6*miss2)/Math.max(1-u,.1);
              eye[1] = Math.max(eye[1],riderY+Math.min(lift,.577*Math.sqrt(reach2)+.64,7.6));
            }
          }
        }
      }
    }
    return floor;
  }

  // How much of the sight line from the rider to the lens is blocked?
  // Use the same three hull discs and nearby solids as the contact solver.
  function obstruction(x, z, ux, uz, range, body) {
    const dx = body.x - x, dz = body.z - z;
    const radius = body.radius ?? body.hull.beam * .5;
    const half = body.radius ? 0 : (body.hull.length - body.hull.beam) * .5;
    const ax = half ? Math.sin(body.yaw) * half : 0;
    const az = half ? Math.cos(body.yaw) * half : 0;
    let score = 0;
    for (let i = half ? -1 : 0; i <= (half ? 1 : 0); i++) {
      const a = dx + i * ax, c = dz + i * az;
      const along = a * ux + c * uz;
      if (along <= 0 || along > range + radius) continue;
      const miss = Math.abs(a * uz - c * ux);
      score = Math.max(score, radius + .22 - miss);
    }
    return score;
  }

  // Clip a finite boom against the same shell, traffic, piers and soffit
  // used by contacts. Work in the actor's tangent plane. A nearest-centre
  // query can miss a long ferry or a rib lying between the two endpoints.
  function clip(frame,b,x,headY,z,ex,ey0,ez,reach,progress) {
    const t=frame.track,rt=t.plan.runtime;
    const onSide=b.edgeId==="B";
    const p=rt.passage;
    let h=Infinity,u=1;
    if(onSide&&p.overhead) {
      // The centre of the helmet can clear the last bar while the rear
      // camera is still below the ceiling, in either direction of travel.
      const distance=(t.reverse?t.branch.merge-progress:progress-t.branch.split)*t.branch.ratio;
      if(distance>=p.first-reach-3&&distance<=p.last+reach+3) {
        const ys=t.stillLevel(progress);
        const rail=t.routePath("B",progress);
        const dq=(ex*rail.fx+ez*rail.fz)/t.branch.ratio;
        h=Math.min(ys,t.stillLevel(progress+dq)) + p.clearance-.72;
      }
    }
    if(!onSide) for(const c of rt.crossings) {
      if(Math.abs(progress-c.progress)>c.margin+reach+40)continue;
      const n=Math.max(2,Math.ceil(reach/1.35));
      for(let j=1;j<=n;j++) {
        const f=j/n,roof=SeaRace.viaducts.roof(c,x+ex*f,z+ez*f,.93);
        if(Number.isFinite(roof))h=Math.min(h,headY+(roof-.68-headY)/f);
      }
    }
    const ey=Math.min(ey0,h-headY);
    const squared=ex*ex+ez*ez;
    // The projected capsule consists of a strip and its two round ends.
    // Intersect depth ranges first so the camera can look over a low sill.
    function capsule(dx,dz,fx,fz,half,r,low,high) {
      if(dx*dx+dz*dz>(reach+r+half)**2)return;
      let first=0,last=u;
      if(Math.abs(ey)>.0001) {
        const a=(low-headY)/ey,b=(high-headY)/ey;
        first=Math.max(first,Math.min(a,b));last=Math.min(last,Math.max(a,b));
      }else if(headY<low||headY>high)return;
      if(last<=first)return;
      if(half>0) {
        const across=dx*fz-dz*fx,along=dx*fx+dz*fz;
        const wx=ex*fz-ez*fx,wz=ex*fx+ez*fz;
        let lo=first,hi=last;
        if(Math.abs(wx)>.00001) {
          const a=(across-r)/wx,b=(across+r)/wx;
          lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
        }else if(Math.abs(across)>r)hi=-1;
        if(Math.abs(wz)>.00001) {
          const a=(along-half)/wz,b=(along+half)/wz;
          lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
        }else if(Math.abs(along)>half)hi=-1;
        if(hi>lo&&lo>0)u=Math.min(u,lo);
      }
      for(let sign=half>0?-1:1;sign<=1;sign+=2) {
        const cx=dx+sign*fx*half,cz=dz+sign*fz*half;
        const dot=cx*ex+cz*ez;
        const discriminant=dot*dot-squared*(cx*cx+cz*cz-r*r);
        if(discriminant<=0)continue;
        const d=Math.sqrt(discriminant),near=Math.max(first,(dot-d)/squared);
        if(near>0&&near<last&&near<(dot+d)/squared)u=Math.min(u,near);
      }
    }
    const arm=t.branch;
    if(progress>arm.split-reach&&progress<arm.merge+reach) {
      for(const c of p.walls) {
        const dx=c.x1-x,dz=c.z1-z;
        if(dx*dx+dz*dz>(reach+9)**2)continue;
        const vx=c.x2-c.x1,vz=c.z2-c.z1,l=Math.hypot(vx,vz)||1;
        capsule(dx+vx*.5,dz+vz*.5,vx/l,vz/l,l*.5,c.thickness+.56,c.lower-.45,c.upper+.58);
      }
    }
    for(const c of t.hazards?.fixed??[]) {
      capsule(c.x-x,c.z-z,0,1,0,c.radius+.48,c.y-.56,c.y+c.top+.46);
    }
    for(const c of frame.water?.route?.motion??[]) {
      if(c.hidden||c.edgeId!==b.edgeId)continue;
      const half=(c.hull.length-c.hull.beam)*.5;
      capsule(c.x-x,c.z-z,Math.sin(c.yaw),Math.cos(c.yaw),half,c.hull.beam*.5+.52,
        c.hullY+c.bottom-.48,c.hullY+c.top+.48);
    }
    return {u,h};
  }
  function constrain(frame,b,x,headY,z,eye,rig,dt) {
    const t=frame.track;
    if(!t?.plan)return Infinity;
    const dx=eye[0]-x,dz=eye[2]-z,reach=Math.hypot(dx,dz);
    if(!(reach>.004))return Infinity;
    const progress=SeaRace.channels.mod(b.progress,t.length);
    const dy=eye[1]-headY;
    let {u,h}=clip(frame,b,x,headY,z,dx,dy,dz,reach,progress);
    let ex=dx,ez=dz;
    if(rig) {
      // A post beside the take-off can sit inside the normal return path.
      // Swing round its inboard side before shortening the lens past the
      // stern. Retain the angular offset while the arm is obstructed.
      const last=rig.deflection;
      let delta=0;
      const room=Math.min(reach,5.2);
      const cost=(a,v)=>Math.max(0,room-v*reach)*2+Math.abs(a)+Math.abs(a-last)*1.3;
      let score=cost(0,u);
      if(u*reach<room||Math.abs(last)>.001) {
        const preferred=last?Math.sign(last):Math.sign(b.lane||0)||1;
        const wanted=last*(1-smooth(5,dt));
        const count=u*reach<room?11:1;
        for(let i=0;i<count;i++) {
          const a=i?preferred*(i%2?-1:1)*.205*Math.ceil(i/2):wanted;
          if(!a)continue;
          const c=Math.cos(a),s=Math.sin(a),vx=dx*c+dz*s,vz=dz*c-dx*s;
          const hit=clip(frame,b,x,headY,z,vx,dy,vz,reach,progress);
          const loss=cost(a,hit.u);
          if(loss<score) {
            score=loss;delta=a;u=hit.u;h=hit.h;ex=vx;ez=vz;
            if(!i&&u*reach>=room)break;
          }
        }
      }
      rig.deflection=delta;
      // Preserve a stable target when a collision starts directly under
      // the rider and no full-length arc is physically available.
      u=Math.max(u,Math.min(1,1.92/reach));
      u=rig.obstruction=u<rig.obstruction||!dt?u:mix(rig.obstruction,u,smooth(2.6,dt));
    }else u=Math.max(u,Math.min(1,.45/reach));
    eye[0]=x+ex*u;eye[2]=z+ez*u;
    eye[1]=Math.min(h,headY+dy*u);
    return h;
  }

  function followRider(frame, b, chase, eye, aim, lens, dt) {
    const d = b.body?.separated?.doll;
    const age = d?.age ?? 1;
    const quiet = frame.reduceMotion;
    const narrow = clamp(1 - frame.aspect);
    // The portrait chase starts farther back and needs a longer move.
    const u = clamp((age - .02) / ((quiet ? 1.16 : 1) + .29 * narrow));
    const blend = u * u * (3 - 2 * u);
    const range = (quiet ? 3.55 : 2.55) + .58 * narrow;
    // Work in the interpolated jacket frame. Do not follow the spinning
    // hull's pitch, or aim through the surface when the head goes under.
    const pose = b.jointPose;
    const basis = SeaRace.math.transform(0, 0, 0, b.fallYaw, b.fallAngle, b.fallTrim);
    const offset = k => pose[18] * basis[k] + pose[19] * basis[k+4] + pose[20] * basis[k+8];
    const x = b.fallX + .53 * offset(0), z = b.fallZ + .53 * offset(2);
    const water = waterLevel(frame, x, z);
    const y = Math.max(water + .075, b.fallY + .57 * offset(1));
    const yaw = chase.yaw;
    const arm=b.edgeId==="B"&&frame.track.branch;
    const rail = arm?frame.track.routePath("B",b.progress):frame.track.path(b.progress);
    const limit = (arm?frame.track.widthAt(b.progress,"B"):frame.track.waterWidth ?? frame.track.width) + .6;
    if (!chase.rescue || age < chase.rescue.age) {
      const dx = x - b.x + .14 * ((b.fallVX ?? 0) - b.vx);
      const dz = z - b.z + .14 * ((b.fallVZ ?? 0) - b.vz);
      const side = Math.sign(dx * Math.cos(yaw) - dz * Math.sin(yaw)) || 1;
      chase.rescue = { side, angle: 0 };
    }
    const rig = chase.rescue;
    // The pilot can emerge on either side while the chase still follows
    // the initial roll. Leave a slight angle to see past the shoulder.
    // Keep the angle through release and let obstacle avoidance override it.
    if (!quiet && d?.grip?.tip && rig.railAngle == null) {
      const R = b.body.R, side = Math.sign(d.grip.rail.x);
      const normal = deltaAngle(0, yaw + Math.atan2(side * R[0], -side * R[2]));
      rig.railAngle = Math.sign(normal) * clamp(Math.abs(normal) - .35, 0, 1.35);
    }
    const wanted = quiet ? rig.side * .12 : rig.railAngle ?? rig.side * .66;
    let best = Infinity, chosen = wanted;
    for (let i = -5; i <= 5; i++) {
      const angle = i === 0 ? wanted : i * .32;
      const ux = Math.sin(angle - yaw), uz = -Math.cos(angle - yaw);
      const side = (x + ux * range - rail.x) * rail.rx + (z + uz * range - rail.z) * rail.rz;
      let blocked = Math.max(0, Math.abs(side) - limit, obstruction(x, z, ux, uz, range, b));
      for (const q of d?.nearby ?? []) {
        const body = q.sweptBody ?? q;
        if (body.body === b.body || !body.radius && !body.hull) continue;
        blocked = Math.max(blocked, obstruction(x, z, ux, uz, range, body));
      }
      const score = 8 * blocked + Math.abs(angle - wanted) + .78 * Math.abs(angle - rig.angle);
      if (score < best) {
        best = score;
        chosen = angle;
      }
    }
    const step = (quiet ? 1.8 : 2.45) * dt;
    if (rig.age == null) rig.angle = chosen;
    else rig.angle += clamp((chosen - rig.angle) * smooth(9, dt), -step, step);
    rig.age = age;
    const direction = rig.angle - yaw;
    eye[0] = mix(eye[0], x + Math.sin(direction) * range, blend);
    eye[2] = mix(eye[2], z - Math.cos(direction) * range, blend);
    const level = waterLevel(frame, eye[0], eye[2]);
    const crest = Math.max(level, waterLevel(frame, mix(x, eye[0], .5), mix(z, eye[2], .5)));
    eye[1] = Math.max(crest + minClearance, mix(eye[1], Math.max(water + 1.7, y + 1.24), blend));
    aim[0] = mix(aim[0], x, blend);
    aim[1] = mix(aim[1], y, blend);
    aim[2] = mix(aim[2], z, blend);
    const roof=constrain(frame,b,x,y,z,eye);
    const local=waterLevel(frame,eye[0],eye[2]);
    eye[1]=Math.min(roof,Math.max(local+.37,eye[1]));
    return { eye, aim, roll: chase.roll * (1 - blend), fov: lens,
      waterGap: eye[1] - local, underwater: false, surfaced: false };
  }

  // Establish the venue while the race clock is stopped. Keep the crest
  // beside the countdown digits and finish the move before the last second.
  // The chase springs continue to settle independently behind the shot.
  function showStart(frame, eye, aim, lens) {
    const t=frame.track, start = t.path(0);
    // Keep the frame of the gate on the far side of the sight line.
    // Narrow the lens as the boom retreats so the skyline can be read
    // through the opening, including on the return approach.
    const establishing = t.plan && frame.aspect>1.1;
    let wide=lens,side=1,bearing=0,limit=42,silhouette;
    if(establishing) {
      const key=t.plan.verification.establishing;
      const subject=t.plan.anchors.find(a=>a.stableId===key);
      const dx=subject.pose.x-start.x,dz=subject.pose.z-start.z;
      const lateral=dx*start.rx+dz*start.rz;
      const forward=dx*start.fx+dz*start.fz;
      const extent=Math.max(subject.footprint.radius,subject.heightRange[1]*.8);
      const size=extent/Math.max(32,Math.hypot(dx,dz));
      side=Math.sign(lateral)||1;
      bearing=Math.atan2(lateral-side*6,forward+61);
      silhouette={forward,lateral,top:subject.heightRange[1],radius:subject.footprint.radius};
      // A low skeleton or a shell needs a longer lens than a volcano.
      // Widen for a close side view and fit the whole grid in the other half.
      wide=Math.min(lens,clamp(.454+size*.84+Math.max(0,Math.abs(bearing)-.42)*.78,.53,.85)
        +Math.max(0,1.7-frame.aspect)*.41);
      limit=81;
    }
    const halfWidth = Math.tan(wide / 2) * frame.aspect;
    let distance = clamp((t.width + 6) / (.64 * halfWidth), establishing?47:28,limit);
    if(establishing) {
      // Allow the skyline to clear the upper safe area without cropping the
      // rear row of riders. The final chase camera retains its normal pitch.
      const grade=(silhouette.top-14)/Math.max(50,silhouette.forward+distance);
      distance=mix(distance,limit,clamp((grade-.17)*3.3));
    }
    const offset = side*(establishing?Math.min(6,.12*halfWidth*distance):Math.min(10,.29*halfWidth*distance));
    const x = start.x + start.rx * offset, z = start.z + start.rz * offset;
    const pan=clamp(Math.abs(bearing)*.35,.04,halfWidth*.30);
    const turn = establishing ? side*distance*pan : 0;
    const u = clamp((frame.countdown - 1) / 1.82);
    const blend = u * u * u * (10 + u * (6 * u - 15));
    const height = 6.8 + distance * Math.tan(minPitch);
    let centre=6.8;
    if(establishing) {
      const wall=silhouette;
      const along=wall.forward+distance,across=wall.lateral-offset;
      const reach=Math.hypot(distance,turn);
      const depth=Math.max(42,(along*distance+across*turn)/reach-.2*wall.radius);
      const top=Math.atan2(wall.top-height+1,depth);
      const bottom=Math.atan2(height+1,Math.max(20,distance-18));
      const padding=.043;
      const pitch=Math.max(-minPitch,top-wide*.5+padding);
      if(pitch> -minPitch) {
        wide=Math.min(1.16,Math.max(wide,top+bottom+padding*2));
        centre=height+reach*Math.tan(Math.max(-minPitch,top-wide*.5+padding));
      }
    }
    eye[0] = mix(eye[0], x - start.fx * distance, blend);
    eye[1] = mix(eye[1], height, blend);
    eye[2] = mix(eye[2], z - start.fz * distance, blend);
    aim[0] = mix(aim[0], x + start.rx*turn, blend);
    aim[1] = mix(aim[1], centre, blend);
    aim[2] = mix(aim[2], z + start.rz*turn, blend);
    return mix(lens,wide,blend);
  }

  class Camera {
    constructor() {
      this.reset();
    }

    reset() {
      this.chase = null;
      this.bob = 0;
      this.inside=0;
      this.obstruction=1;
      this.deflection=0;
      this.speed = 0;
      this.boom = 0;
      this.pull = 0;
      this.braking = 0;
      this.cross = 0;
      this.shock = 0;
      this.chaseY = undefined;
      this.chasePitch = undefined;
      this.chaseRate = 0;
      this.clearingDeck = false;
    }

    // A one-tick slam can change the instantaneous load very rapidly.
    // Move the eye and the aim together so filtering never tilts the horizon.
    followHeight(target, dt, config, floor) {
      if (this.chaseY === undefined) {
        this.chaseRate = 0;
        this.chaseY = this.lastHeight = target;
      }
      if (!(dt > 0)) return Math.max(this.chaseY, floor);
      const k = config.camera_vertical_response;
      const max = config.camera_vertical_acceleration;
      const steps = Math.ceil(dt * Math.max(config.physics_tick_rate, 4 * k));
      const h = dt / steps;
      for (let i = 1; i <= steps; i++) {
        const error = mix(this.lastHeight, target, i / steps) - this.chaseY;
        // Brake within the available distance on both sides of a deck.
        // Otherwise a long descent overshoots the target and hits the sea.
        const rate = this.clearingDeck ?
          Math.sign(error)*Math.min(.5*k*Math.abs(error),Math.sqrt(1.5*max*Math.abs(error))) :
          .5 * k * error;
        const a = clamp(2 * k * (rate - this.chaseRate), -max, max);
        this.chaseY += (this.chaseRate + .5 * a * h) * h;
        this.chaseRate += a * h;
      }
      // A crest can rise faster than the damped rig. Lift immediately,
      // then let the spring settle from the new height as the wave passes.
      if (this.chaseY < floor) {
        this.chaseY = floor;
        this.chaseRate = Math.max(0, this.chaseRate);
      }
      this.lastHeight = target;
      return this.chaseY;
    }

    update(frame, dt, scene) {
      const { racers, t, weather, aspect, mode, view, reduceMotion } = frame;
      if (mode === "preview" && scene?.viewpoint) {
        const shot = SeaRace.scenicView?.camera(frame, scene);
        if (shot) return shot;
      }
      const b = racers[frame.follow ?? 0];
      // Keep the ejected rider in view even as an empty craft recoils and
      // spins away. Blend the focus by separation so the cut is seekable.
      const falling = mode === "reel" ? SeaRace.pacing.hasSwimmer(b) : b.fallen && b.jointPose;
      const focus = falling ? mode === "reel" ? 1 : clamp(Math.hypot(b.x-b.fallX,b.z-b.fallZ)/4) : 0;
      const x = falling ? mix(b.x,b.fallX,focus) : b.x;
      const z = falling ? mix(b.z,b.fallZ,focus) : b.z;
      if (mode === "reel") {
        const o = frame.orbit;
        const direction = b.yaw + o.angle;
        const motion = SeaRace.weather.pose(b, t, weather.wave);
        const target = falling ? mix(motion.y + o.target, b.fallY + .15, focus) : motion.y + o.target;
        const aim = [x + Math.sin(b.yaw) * o.z, target, z + Math.cos(b.yaw) * o.z];
        const ex = aim[0] + Math.sin(direction) * o.distance;
        const ez = aim[2] + Math.cos(direction) * o.distance;
        const ey = Math.max(waterLevel(frame, ex, ez) + 0.42, target - o.target + o.height);
        const eye=[ex,ey,ez];
        const roof=constrain(frame,b,x,target,z,eye);
        eye[1]=Math.min(roof,Math.max(waterLevel(frame,eye[0],eye[2])+.42,eye[1]));
        return { eye, aim, roll: 0, fov: o.fov };
      }
      if (mode === "garage") {
        const {
          angle = -2.3,
          distance = 4.75,
          height = 1.65,
          target = 0.97,
          z = 0,
          x = 0,
          fov = 0.7,
        } = frame.orbit || {};
        return {
          eye: [x + Math.sin(angle) * distance, height, z + Math.cos(angle) * distance],
          aim: [x, target, z],
          roll: 0,
          fov,
        };
      }
      dt = Number.isFinite(dt) ? clamp(dt, 0, .25) : 0;
      const narrow = clamp(1 - aspect, 0, 0.6);
      if (mode === "preview" || mode === "finish" || b.restY == null) {
        const h = waterLevel(frame, b.x, b.z);
        this.bob = mix(this.bob, h, smooth(4.5, dt));
      }
      if (mode === "preview" || mode === "finish") {
        this.chase = null;
        this.chaseY = undefined;
        this.chasePitch = undefined;
        const angle = (mode === "finish" ? 2.13 : -1.25) + (reduceMotion ? 0 : t * 0.122);
        const slotHeight = Math.max(0.12, 1 - (frame.shift?.[1] || 0));
        const dist = (mode === "finish" ? 6.2 : 5.86) + clamp((0.36 - slotHeight) * 24, 0, 6);
        const y = mode === "finish" ? 2.02 : 1.75;
        const fwd = [Math.sin(b.yaw + angle), 0, Math.cos(b.yaw + angle)];
        const aim = [b.x, 0.83 + this.bob * 0.57, b.z];
        const ex = aim[0] + fwd[0] * dist, ez = aim[2] + fwd[2] * dist;
        return {
          eye: [ex, Math.max(y + this.bob * 0.4, waterLevel(frame, ex, ez) + minClearance), ez],
          aim,
          roll: 0,
          fov: 0.83 + narrow * 0.98,
        };
      }
      const config = b.body?.inertia_config ?? SeaRace.inertia.defaults;
      const motion = (reduceMotion ? .15 : 1) * config.camera_inertia_strength;
      const settings = frame.cameraSettings ?? SeaRace.cameraSettings.defaults;
      const shakeGain = reduceMotion ? 0 : (settings.cameraShake ?? 100) / 100;
      const response = clamp((b.handling?.helmCamera ?? 100) / 100 *
        (b.cornerConfig?.cornering_camera_response ?? 1), 0, 1.5);
      const surge = clamp(b.cornerSpray || 0);
      // Favour the trajectory during a spin. In reverse stay behind the
      // hull even when the velocity angle crosses the +/- pi boundary.
      const moving = b.speed > 1.5 && (b.jump || !b.velocity?.reverse);
      const velYaw = moving ? Math.atan2(b.vx, b.vz) : b.yaw;
      // Near a capsize, favour the direction of travel while the deck
      // rolls underneath the camera. Keep the existing damped yaw servo.
      const instability = b.corner?.capsized ? 1 :
        clamp((b.corner?.capsizeRisk || 0) + .4 * (b.corner?.oversteer || 0));
      const trail = clamp(.35 + (.21 * surge + .25 * instability) * response);
      const targetYaw = b.yaw + deltaAngle(b.yaw, velYaw) * mix(trail, 1, clamp((b.jump || 0) * 2));
      const chase = this.chase ??= new SeaRace.ChaseMotion(b, view, settings);
      chase.follow(b, frame, dt, config, motion, falling ? chase.yaw : targetYaw);
      const pivotX = x + (chase.pivotX-b.x)*(1-focus);
      const pivotZ = z + (chase.pivotZ-b.z)*(1-focus);
      this.speed = mix(this.speed, clamp(b.speed / 41, 0, 1.5), smooth(5, dt));

      // Stay behind the rider even when the yaw spring lags a tight turn.
      // In flight the craft can spin independently of the flight path.
      const heading = falling ? chase.yaw : b.jump ? velYaw : b.yaw;
      const lagAngle = deltaAngle(heading, chase.yaw);
      if (Math.abs(lagAngle) > maxYawLag) chase.yaw = heading + Math.sign(lagAngle) * maxYawLag;
      const yaw = chase.yaw;
      const forward = [Math.sin(yaw), 0, Math.cos(yaw)];
      const lag = smooth(config.camera_position_smoothing, dt);
      const drive = b.drive ?? SeaRace.propulsion.defaults;
      const acceleration = clamp((b.acceleration || 0) / drive.acceleration_scale, -1, 1);
      const pull = Math.max(0, acceleration) * motion;
      this.pull = mix(this.pull, pull, smooth(drive.camera_filter, dt));
      const brakes = b.brakeConfig || SeaRace.braking.defaults;
      this.braking = mix(this.braking, b.brakeLoad || 0, smooth(1 / brakes.camera_braking_response, dt));
      const pressure = this.braking * motion;
      const shake = Math.sin(t*35)*pressure*this.braking*brakes.camera_braking_vibration;
      const vibration = (b.motorShake || 0) * drive.camera_load_vibration * motion;
      const water = frame.water?.config;
      const waveGain = reduceMotion ? 0 : clamp((water?.wave_camera_response ?? 1) * (frame.waveShake ?? 1), 0, 2);
      const slap = b.body?.slamForce ? clamp(b.body.slamForce*b.body.inverse/(3*b.body.gravity)) : 0;
      const impact = clamp((b.impact || 0) + slap);
      const shock = water?.wave_camera_response_curve
        ? SeaRace.propulsion.curve(water.wave_camera_response_curve, impact) : impact;
      this.shock = mix(this.shock, clamp(shock * waveGain) * motion * shakeGain, lag);
      // The boom opens on plane and lags behind a loaded rail. Feed both
      // cues through the normal chase filters without banking the horizon.
      const m = b.body;
      const wet = !b.jump && !b.onRamp && !b.deck && m?.depth > 0 ? waveGain * clamp(m.depth / .045) : 0;
      chase.shake(b, t, dt, this.speed * 41, wet, waveGain, motion * shakeGain);
      const plane = wet * clamp(m?.dynamicSupport || 0);
      const railLoad = wet * ((m?.starboardWet || 0) - (m?.portWet || 0));
      const dive = wet * clamp((m?.noseWet || 0) - (m?.sternWet || 0));
      const push = drive.camera_acceleration_response * (acceleration + this.braking * Math.max(0, -acceleration));
      this.boom = mix(this.boom, (push + .22 * plane) * motion - .2 * this.shock, lag);
      const sideLag = clamp((b.slip || 0) / 16 + (b.yawRate || 0) * 0.12, -1, 1);
      this.cross = mix(this.cross, (.44 * sideLag * response + .078 * railLoad) * motion, lag);
      const trailing = chase.distance + SeaRace.speed.response(b, "camera_speed_distance_curve", this.speed * 41)
        + 2.6 * narrow + this.boom + chase.air + chase.recoil - pressure * brakes.camera_braking_distance;
      const tRoute=frame.track;
      const arm=tRoute.branch, onSide=arm && b.edgeId==="B";
      const progress=tRoute.plan ? SeaRace.channels.mod(b.progress,tRoute.length):b.progress;
      const tunnel=onSide ? SeaRace.channels.smooth((progress-arm.split+8)/42)*
        SeaRace.channels.smooth((arm.merge+8-progress)/42):0;
      const spans=tRoute.plan?.runtime.crossings;
      let targetInside=tunnel*(arm?.clearance<14?1:.32);
      if(!onSide&&spans?.length) for(const c of spans) {
        const d=Math.abs(progress-c.progress)-c.margin;
        targetInside=Math.max(targetInside,.38*SeaRace.channels.smooth((28-d)/24));
      }
      this.inside=dt>0?mix(this.inside,targetInside,smooth(this.inside<targetInside?8:3.5,dt)):targetInside;
      const covered=mix(trailing,Math.min(trailing,5.9+1.25*narrow),this.inside);
      const distance = mix(covered, Math.min(covered,5.1+1.6*narrow), reduceMotion ? 0 : focus*.72);
      // Follow a single continuous height through the water, ramp and
      // flight. Keep a level horizon instead of shaking the whole image.
      const surface = b.restY ?? this.bob;
      const rise = (b.followY ?? surface + (b.jump || 0) + (b.deck || 0)) - surface;
      const datum=tRoute.plan?(tRoute.plan.geography.lock&&frame.water?.basin?
        frame.datum??frame.water.sample(x,z,t).stillLevel:tRoute.stillLevel(b.progress)):0;
      const bob = datum+(surface-datum) * (0.28 + 0.29 * motion);
      const clearance = (.096 * dive + .064 * plane) * motion;
      const y = chase.height + this.speed * 0.49 + rise * 0.64 + bob + clearance;
      const lateral = this.cross + chase.side;
      const chatter = .009 * response * surge**3 * Math.sin(t*46);
      const eye = [
        pivotX - forward[0] * distance + lateral * forward[2],
        y - this.shock * .09 + (chatter + vibration + shake) * shakeGain + chase.heave + pressure * clamp(b.trim || 0,-.12,.12),
        pivotZ - forward[2] * distance - lateral * forward[0],
      ];
      // Keep the chase camera clear of jetties and low overhanging branches
      // at the outside of a turn, even during sideways recovery.
      const behindQ=b.progress-distance/(onSide?arm.ratio:1);
      const rail = onSide?tRoute.routePath("B",behindQ):tRoute.path(behindQ);
      const side = (eye[0] - rail.x) * rail.rx + (eye[2] - rail.z) * rail.rz;
      const limit = onSide?tRoute.widthAt(behindQ,"B")+.55:(frame.track.waterWidth ?? frame.track.width) + 3.45;
      const correction = clamp(side, -limit, limit) - side;
      eye[0] += correction * rail.rx;
      eye[2] += correction * rail.rz;
      // Bank clipping, collision recoil and pivot lag also affect the final
      // eye position. Keep a rear offset after all three have been applied.
      const fx = Math.sin(heading), fz = Math.cos(heading);
      const behind = (x - eye[0]) * fx + (z - eye[2]) * fz;
      const retreat = Math.max(0, Math.min(2.5, distance * .5) - behind);
      eye[0] -= retreat * fx;
      eye[2] -= retreat * fz;

      const headroom=constrain(frame,b,x,(b.hullY??surface)+1.5,z,eye,this,dt);
      const rawHeight = eye[1];
      let level = waterLevel(frame, eye[0], eye[2]);
      // Short crests can pass between the eye and the middle of the boom.
      // Check the actual sight line after the bank and recoil corrections.
      let crest = level;
      for (let i = 1; i <= 3; i++) {
        crest = Math.max(crest, waterLevel(frame, mix(eye[0], x, i / 4), mix(eye[2], z, i / 4)));
      }
      const floor = deckFloor(frame, eye, crest + minClearance, b);
      if (eye[1] > rawHeight) this.clearingDeck = true;
      else if (this.clearingDeck && Math.abs(this.chaseY-rawHeight)<.08 && Math.abs(this.chaseRate)<1)
        this.clearingDeck = false;
      eye[1] = this.followHeight(Math.max(eye[1], floor), dt, config, floor);
      eye[1]=Math.min(eye[1],Math.max(floor,headroom));
      // Extend the corrected boom through the pivot. Using the original
      // heading here can put the rider outside a portrait screen at a bank.
      // Keep the intentional lateral kick separate from the bank correction.
      const ahead = (4.8 + this.speed * response) * (1 - focus) / distance;
      const aim = [
        pivotX + (pivotX - eye[0] + lateral * forward[2]) * ahead,
        0.49 + rise * (0.64 - 0.105 * motion) + bob * 0.89 + .11*datum + eye[1] - rawHeight + clearance + chase.heave,
        pivotZ + (pivotZ - eye[2] - lateral * forward[0]) * ahead,
      ];
      if (falling) aim[1] = mix(aim[1],b.fallY+.17,focus);
      // Vertical acceleration is filtered above, but an abrupt loss of
      // planing lift also changes the eye-to-aim angle. Limit that angle
      // independently of camera distance, including at a clipped bank.
      const span = Math.hypot(eye[0]-aim[0], eye[2]-aim[2]);
      const baseFov = (settings.cameraFov ?? SeaRace.cameraSettings.defaults.cameraFov) * Math.PI / 180 + narrow * .43;
      // At short distances a high camera with a narrow lens can crop the
      // stern. Keep its resting waterline just inside the lower frame.
      const range = Math.hypot(x - eye[0], z - eye[2]);
      const stern = Math.atan2(chase.height, range - 1.6) - .45 * baseFov;
      const pitch = Math.atan2(eye[1]-aim[1],span);
      const focusPitch = this.clearingDeck && !falling ?
        Math.atan2(eye[1]-(b.hullY ?? surface)-1.25, range) : 0;
      const angle = Math.max(minPitch, pitch, falling ? 0 : stern, focusPitch);
      if (this.chasePitch == null) this.chasePitch = angle;
      else {
        const step = (water?.wave_camera_pitch_rate ?? SeaRace.water.defaults.wave_camera_pitch_rate) * dt;
        this.chasePitch += clamp(angle - this.chasePitch, -step, step);
      }
      const fov = baseFov + SeaRace.speed.response(b, "camera_speed_fov_curve", this.speed * 41) * motion
        + .092 * (b.turbo || 0) * motion + drive.camera_fov_response * this.pull
        - motion * SeaRace.propulsion.curve(brakes.camera_braking_fov_curve, this.braking);
      let lens = chase.fieldOfView(fov, dt);
      // When the bank shortens the boom, the water can also lift either
      // end independently. Keep the seat and helmet inside the actual lens.
      if (!falling && !b.jump && b.hullY != null) {
        const above = eye[1] - b.hullY;
        const low = Math.atan2(above - .45, range) - .4 * lens;
        const high = Math.atan2(above - 1.8, range) + .4 * lens;
        this.chasePitch = Math.max(minPitch, clamp(this.chasePitch, low, high));
      }
      aim[1] = eye[1] - span * Math.tan(this.chasePitch);
      if (falling) return followRider(frame, b, chase, eye, aim, lens, dt);
      if (mode === "race" && view === 0 && !reduceMotion && frame.countdown > 1 &&
          !frame.replayWake && SeaRace.coasts?.styles[frame.track.id]) {
        lens=showStart(frame, eye, aim, lens);
        level = waterLevel(frame, eye[0], eye[2]);
        // The opening move can cross a crest away from the chase position.
        eye[1] = Math.max(eye[1], level + minClearance);
      }
      return { eye, aim, roll: chase.roll, fov: lens,
        waterGap: eye[1] - level, underwater: false, surfaced: false };
    }
  }
  return Camera;
})();
