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
    const rail = frame.track.path(b.progress);
    const limit = (frame.track.waterWidth ?? frame.track.width) + .6;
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
    return { eye, aim, roll: chase.roll * (1 - blend), fov: lens,
      waterGap: eye[1] - level, underwater: false, surfaced: false };
  }

  // Establish the venue while the race clock is stopped. Keep the crest
  // beside the countdown digits and finish the move before the last second.
  // The chase springs continue to settle independently behind the shot.
  function showStart(frame, eye, aim, lens) {
    const start = frame.track.path(0);
    const halfWidth = Math.tan(lens / 2) * frame.aspect;
    const distance = clamp((frame.track.width + 6) / (.68 * halfWidth), 28, 42);
    const offset = Math.min(10, .29 * halfWidth * distance);
    const x = start.x + start.rx * offset, z = start.z + start.rz * offset;
    const u = clamp((frame.countdown - 1) / 1.82);
    const blend = u * u * u * (10 + u * (6 * u - 15));
    const height = 6.8 + distance * Math.tan(minPitch);
    eye[0] = mix(eye[0], x - start.fx * distance, blend);
    eye[1] = mix(eye[1], height, blend);
    eye[2] = mix(eye[2], z - start.fz * distance, blend);
    aim[0] = mix(aim[0], x, blend);
    aim[1] = mix(aim[1], 6.8, blend);
    aim[2] = mix(aim[2], z, blend);
  }

  class Camera {
    constructor() {
      this.reset();
    }

    reset() {
      this.chase = null;
      this.bob = 0;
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
      const falling = b.fallen && b.jointPose;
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
        return { eye: [ex, ey, ez], aim, roll: 0, fov: o.fov };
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
      const distance = mix(trailing, Math.min(trailing,5.1+1.6*narrow), reduceMotion ? 0 : focus*.72);
      // Follow a single continuous height through the water, ramp and
      // flight. Keep a level horizon instead of shaking the whole image.
      const surface = b.restY ?? this.bob;
      const rise = (b.followY ?? surface + (b.jump || 0) + (b.deck || 0)) - surface;
      const bob = surface * (0.28 + 0.29 * motion);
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
      const rail = frame.track.path(b.progress - distance);
      const side = (eye[0] - rail.x) * rail.rx + (eye[2] - rail.z) * rail.rz;
      const limit = (frame.track.waterWidth ?? frame.track.width) + 3.45;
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
      // Extend the corrected boom through the pivot. Using the original
      // heading here can put the rider outside a portrait screen at a bank.
      // Keep the intentional lateral kick separate from the bank correction.
      const ahead = (4.8 + this.speed * response) * (1 - focus) / distance;
      const aim = [
        pivotX + (pivotX - eye[0] + lateral * forward[2]) * ahead,
        0.49 + rise * (0.64 - 0.105 * motion) + bob * 0.89 + eye[1] - rawHeight + clearance + chase.heave,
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
      const lens = chase.fieldOfView(fov, dt);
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
        showStart(frame, eye, aim, lens);
        level = waterLevel(frame, eye[0], eye[2]);
      }
      return { eye, aim, roll: chase.roll, fov: lens,
        waterGap: eye[1] - level, underwater: false, surfaced: false };
    }
  }
  return Camera;
})();
