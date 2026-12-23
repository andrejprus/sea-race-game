"use strict";

SeaRace.Camera = (() => {
  const { mix, clamp, smooth, deltaAngle } = SeaRace.math;
  const { height } = SeaRace.weather;
  class Camera {
    constructor() {
      this.reset();
    }

    reset() {
      this.chase = null;
      this.dive = new SeaRace.Dive();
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
    }

    // A one-tick slam can change the instantaneous load very rapidly.
    // Move the eye and the aim together so filtering never tilts the horizon.
    followHeight(target, dt, config) {
      if (this.chaseY === undefined) {
        this.chaseRate = 0;
        this.chaseY = this.lastHeight = target;
      }
      if (!(dt > 0)) return this.chaseY;
      const k = config.camera_vertical_response;
      const max = config.camera_vertical_acceleration;
      const steps = Math.ceil(dt * Math.max(config.physics_tick_rate, 4 * k));
      const h = dt / steps;
      for (let i = 1; i <= steps; i++) {
        const error = mix(this.lastHeight, target, i / steps) - this.chaseY;
        // A dive changes the target by several metres. Start braking
        // within the stopping distance instead of overshooting the keel.
        const rate = this.dive.progress
          ? Math.sign(error) * Math.min(.5 * k * Math.abs(error), Math.sqrt(1.6 * max * Math.abs(error)))
          : .5 * k * error;
        const a = clamp(2 * k * (rate - this.chaseRate), -max, max);
        this.chaseY += (this.chaseRate + .5 * a * h) * h;
        this.chaseRate += a * h;
      }
      this.lastHeight = target;
      return this.chaseY;
    }

    update(frame, dt) {
      const { racers, t, weather, aspect, mode, view, countdown, reduceMotion } = frame;
      const b = racers[frame.follow ?? 0];
      // Keep the ejected rider in view even as an empty craft recoils and
      // spins away. Blend the focus by separation so the cut is seekable.
      const falling = b.fallen && b.jointPose;
      const focus = falling ? clamp(Math.hypot(b.x-b.fallX,b.z-b.fallZ)/4) : 0;
      const x = falling ? mix(b.x,b.fallX,focus) : b.x;
      const z = falling ? mix(b.z,b.fallZ,focus) : b.z;
      if (mode !== "race") this.dive.reset();
      if (mode === "reel") {
        const o = frame.orbit;
        const direction = b.yaw + o.angle;
        const motion = SeaRace.weather.pose(b, t, weather.wave);
        const target = falling ? mix(motion.y + o.target, b.fallY + .15, focus) : motion.y + o.target;
        const aim = [x + Math.sin(b.yaw) * o.z, target, z + Math.cos(b.yaw) * o.z];
        const ex = aim[0] + Math.sin(direction) * o.distance;
        const ez = aim[2] + Math.cos(direction) * o.distance;
        const ey = Math.max(height(ex, ez, t, frame.water ?? weather.wave) + 0.42, target - o.target + o.height);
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
        const h = height(b.x, b.z, t, frame.water ?? weather.wave);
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
        return {
          eye: [aim[0] + fwd[0] * dist, y + this.bob * 0.4, aim[2] + fwd[2] * dist],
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

      // Move from a low trackside start to an unobstructed chase view before GO.
      const sweep = clamp(((countdown || 0) - 1) / 2);
      const intro = motion * sweep * sweep * (3 - 2 * sweep);
      const yaw = chase.yaw + intro * 1.39;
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
        + 2.6 * narrow + intro * 1.3 + this.boom + chase.air + chase.recoil - pressure * brakes.camera_braking_distance;
      this.dive.update(frame, b, dt);
      const dryDistance = mix(trailing, Math.min(trailing,5.1+1.6*narrow), reduceMotion ? 0 : focus*.72);
      const distance = mix(dryDistance, Math.min(dryDistance, 4.65 + 1.6 * narrow), this.dive.weight);
      // Follow a single continuous height through the water, ramp and
      // flight. Keep a level horizon instead of shaking the whole image.
      const surface = b.restY ?? this.bob;
      const rise = (b.followY ?? surface + (b.jump || 0) + (b.deck || 0)) - surface;
      const bob = surface * (0.28 + 0.29 * motion);
      const clearance = (.096 * dive + .064 * plane) * motion;
      const y = chase.height + this.speed * 0.49 + rise * 0.64 + bob - intro * 0.87 + clearance;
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
      const rawHeight = eye[1];
      const level = frame.water?.height(eye[0],eye[2],t);
      const target = this.dive.hold ? clamp(this.dive.hull - 1.05, level - 2.8, level - .72) : rawHeight;
      eye[1] = this.followHeight(target, dt, config);
      if (frame.water && !this.dive.progress) eye[1] = Math.max(eye[1], level + .55);
      const ahead = mix(4.8 + this.speed * response, 1, intro)*(1-focus);
      const aim = [
        pivotX + forward[0] * ahead,
        0.49 + rise * (0.64 - 0.105 * motion) + bob * 0.89 + intro * 0.36 + eye[1] - rawHeight + clearance + chase.heave,
        pivotZ + forward[2] * ahead,
      ];
      if (falling) aim[1] = mix(aim[1],b.fallY+.17,focus);
      // Vertical acceleration is filtered above, but an abrupt loss of
      // planing lift also changes the eye-to-aim angle. Limit that angle
      // independently of camera distance, including at a clipped bank.
      const span = Math.hypot(eye[0]-aim[0], eye[2]-aim[2]);
      const baseFov = (settings.cameraFov ?? SeaRace.cameraSettings.defaults.cameraFov) * Math.PI / 180 + narrow * .43;
      // At short distances a high camera with a narrow lens can crop the
      // stern. Keep its resting waterline just inside the lower frame.
      const stern = Math.atan2(chase.height, dryDistance - 1.6) - .45 * baseFov;
      const pitch = Math.atan2(eye[1]-aim[1],span);
      const angle = intro || falling ? pitch : Math.max(pitch, stern);
      if (this.chasePitch == null || intro) this.chasePitch = angle;
      else {
        const step = (water?.wave_camera_pitch_rate ?? SeaRace.water.defaults.wave_camera_pitch_rate) * dt;
        this.chasePitch += clamp(angle - this.chasePitch, -step, step);
      }
      aim[1] = eye[1] - span * Math.tan(this.chasePitch);
      const fov = baseFov + SeaRace.speed.response(b, "camera_speed_fov_curve", this.speed * 41) * motion
        + .092 * (b.turbo || 0) * motion + drive.camera_fov_response * this.pull
        - motion * SeaRace.propulsion.curve(brakes.camera_braking_fov_curve, this.braking);
      const camera = { eye, aim, roll: chase.roll, fov: chase.fieldOfView(fov, dt) };
      this.dive.frame(camera, b, level, this.chasePitch);
      return camera;
    }
  }
  return Camera;
})();
