"use strict";

// All offsets are in metres, all angles in radians. The rig reads interpolated
// poses and contact data, never the controls or the simulation's event queue.
SeaRace.ChaseMotion = (() => {
  const { clamp, deltaAngle, smooth } = SeaRace.math;

  function approach(value, goal, response, limit, dt) {
    const step = limit * dt;
    return value + clamp((goal - value) * smooth(response, dt), -step, step);
  }

  // Exact critically damped solution in the frame of a linearly moving
  // target. A change of velocity leaves the camera moving at its old speed.
  // Constant velocity produces zero steady-state tracking error.
  class Axis {
    constructor(position, velocity) {
      this.position = position;
      this.velocity = velocity;
    }

    follow(target, speed, k, dt) {
      if (dt > 0) {
        // Use the hull velocity, so contact separation is a position
        // correction and cannot be mistaken for an enormous speed.
        const error = this.position - (target - speed * dt);
        const slope = this.velocity - speed + k * error;
        const decay = Math.exp(-k * dt);
        this.position = target + (error + slope * dt) * decay;
        this.velocity = speed + (this.velocity - speed - k * slope * dt) * decay;
      }
      return this.position - target;
    }
  }

  const { distance, height, defaults } = SeaRace.cameraSettings;
  const pulse = (age, frequency, decay) =>
    age >= 0 && age < .9 ? Math.sin(age * frequency) * Math.exp(-age * decay) : 0;

  class ChaseMotion {
    constructor(b, view, settings = defaults) {
      this.x = new Axis(b.x, b.vx || 0);
      this.z = new Axis(b.z, b.vz || 0);
      this.distance = distance(view, settings.cameraDistance);
      this.height = height(view, settings.cameraHeight);
      this.yaw = b.yaw;
      this.turn = this.air = this.roll = 0;
      this.side = this.recoil = this.heave = 0;
    }

    follow(b, frame, dt, config, motion, targetYaw) {
      const { reduceMotion, view, cameraSettings = defaults } = frame;
      const inertia = (cameraSettings.cameraInertia ?? defaults.cameraInertia) / 100;
      const response = config.camera_position_smoothing;
      const k = clamp(2 * response, 8, 24);
      const dx = this.x.follow(b.x, b.vx || 0, k, dt);
      const dz = this.z.follow(b.z, b.vz || 0, k, dt);
      const gain = Math.min(motion * inertia, 1.15 / (Math.hypot(dx, dz) || 1));
      this.pivotX = b.x + dx * gain;
      this.pivotZ = b.z + dz * gain;

      // Brake before reaching the new heading. Treat +/- pi as neighbours.
      const steps = Math.max(1, Math.ceil(dt * 90));
      const h = dt / steps;
      const steering = config.camera_rotation_smoothing / Math.max(.35, inertia);
      for (let i = 0; i < steps; i++) {
        const error = deltaAngle(this.yaw, targetYaw);
        const turn = clamp(error * steering, -3.2, 3.2);
        this.turn = approach(this.turn, turn, 30, 18, h);
        this.yaw += this.turn * h;
      }
      const bank = reduceMotion ? 0 : clamp(-.036 * (b.lean || 0) * motion, -.035, .035);
      this.roll = approach(this.roll, bank, 4.8, .14, dt);
      this.distance = approach(this.distance, distance(view, cameraSettings.cameraDistance), 9, 7, dt);
      this.height = approach(this.height, height(view, cameraSettings.cameraHeight), 9, 2.45, dt);

      // Short hops stay close. A long jump opens the view early, then the
      // slower return keeps the landing visible through the spray.
      const jump = Math.max(0, b.jump || 0);
      const extension = (1.25 * clamp(jump / .65) + .95 * clamp(jump / 3)) * motion;
      this.air = approach(this.air, extension, extension > this.air ? 8 : 4.5, 6, dt);
    }

    shake(b, t, dt, speed, wet, waveGain, motion) {
      const m = b.body, state = b.inertia;
      const fast = clamp((speed - 18) / 16);
      const buzz = fast * fast * (3 - 2 * fast);
      let up = buzz * (.019 * Math.sin(41 * t) + .008 * Math.sin(57 * t));
      let side = buzz * .014 * Math.sin(48 * t);
      let recoil = 0;

      // The derivative of the sampled surface along the actual path also
      // accounts for crossing a crest sideways during a drift.
      if (wet) {
        const s = Math.sin(b.yaw), c = Math.cos(b.yaw);
        const encounter = (m.surfaceRate || 0) + (m.along || 0) * (s*b.vx + c*b.vz)
          + (m.cross || 0) * (s*b.vz - c*b.vx) - (b.heave || 0);
        up += wet * .066 * clamp(encounter / 2.4, -1, 1);
        side += wet * .034 * clamp((m.cross || 0) * speed / 2, -1, 1);
      }
      // Ages come from the physics clock. A hit spanning several rendered
      // frames excites one damped oscillation, even at low refresh rates.
      if (state?.landingAge < .9) {
        const force = clamp((m.landingImpulse || 0) * m.inverse / 3.5);
        up -= .21 * waveGain * force * pulse(state.landingAge, 23, 6.8);
      }
      if (state?.collisionAge < .9) {
        const j = state.collision_impulse;
        const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
        const kick = pulse(state.collisionAge, 19, 7.5);
        side -= .38 * kick * clamp((j.x*c - j.z*s) * m.inverse / 7, -1, 1);
        recoil = .42 * kick * clamp((j.x*s + j.z*c) * m.inverse / 7, -1, 1);
      }
      this.side = approach(this.side, side * motion, 55, 3.2, dt);
      this.recoil = approach(this.recoil, recoil * motion, 55, 3.2, dt);
      this.heave = clamp(up * motion, -.24, .24);
    }

    fieldOfView(target, dt) {
      target = clamp(target, .9, 1.85);
      this.fov = approach(this.fov ?? target, target, 11, .48, dt);
      return this.fov;
    }
  }
  return ChaseMotion;
})();
