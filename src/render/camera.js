"use strict";

SeaRace.Camera = (() => {
  const { mix, clamp, smooth, deltaAngle } = SeaRace.math;
  const { height } = SeaRace.weather;
  class Camera {
    reset() {
      this.yaw = undefined;
      this.bob = 0;
      this.roll = 0;
      this.speed = 0;
    }

    update(frame, dt) {
      const { racers, t, weather, aspect, mode, view, countdown, reduceMotion } = frame;
      const b = racers[frame.follow ?? 0];
      if (mode === "reel") {
        const o = frame.orbit;
        const direction = b.yaw + o.angle;
        const motion = SeaRace.weather.pose(b, t, weather.wave);
        const aim = [b.x + Math.sin(b.yaw) * o.z, motion.y + o.target, b.z + Math.cos(b.yaw) * o.z];
        const ex = aim[0] + Math.sin(direction) * o.distance;
        const ez = aim[2] + Math.cos(direction) * o.distance;
        const ey = Math.max(height(ex, ez, t, weather.wave) + 0.42, motion.y + o.height);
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
      if (this.yaw === undefined) {
        this.reset();
        this.yaw = b.yaw;
      }
      const motion = reduceMotion ? 0.15 : 1;
      const velYaw = b.speed > 1.5 ? Math.atan2(b.vx, b.vz) : b.yaw;
      const targetYaw = b.yaw + deltaAngle(b.yaw, velYaw) * 0.35;
      this.yaw += deltaAngle(this.yaw, targetYaw) * smooth(8.7, dt);
      const h = height(b.x, b.z, t, weather.wave);
      this.bob = mix(this.bob, h, smooth(4.5, dt));
      this.speed = mix(this.speed, clamp(b.speed / 41), smooth(5, dt));
      this.roll = mix(this.roll, -b.lean * 0.042 * motion, smooth(4.8, dt));
      const narrow = clamp(1 - aspect, 0, 0.6);
      if (mode === "preview" || mode === "finish") {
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
      // Move from a low trackside start to an unobstructed chase view before GO.
      const sweep = clamp((countdown - 1) / 2);
      const intro = motion * sweep * sweep * (3 - 2 * sweep);
      const yaw = this.yaw + intro * 1.39;
      const forward = [Math.sin(yaw), 0, Math.cos(yaw)];
      const zoom = view === 1 ? -1.26 : view === 2 ? 2.45 : 0;
      const distance = 6.9 + zoom + this.speed * 0.84 + 2.6 * narrow + intro * 1.3;
      // Follow a single continuous height through the water, ramp and
      // flight. Keep a level horizon instead of shaking the whole image.
      const surface = b.restY ?? this.bob;
      const rise = (b.followY ?? surface + b.jump + (b.deck || 0)) - surface;
      const bob = surface * (0.28 + 0.29 * motion);
      const y = 2.68 + zoom * 0.35 + this.speed * 0.49 + rise * 0.64 + bob - intro * 0.87;
      const eye = [b.x - forward[0] * distance, y, b.z - forward[2] * distance];
      // Keep the chase camera clear of jetties and low overhanging branches
      // at the outside of a turn, even during sideways recovery.
      const rail = frame.track.path(b.progress - distance);
      const side = (eye[0] - rail.x) * rail.rx + (eye[2] - rail.z) * rail.rz;
      const limit = (frame.track.waterWidth ?? frame.track.width) + 3.45;
      const correction = clamp(side, -limit, limit) - side;
      eye[0] += correction * rail.rx;
      eye[2] += correction * rail.rz;
      const ahead = mix(4.8, 1, intro);
      const aim = [
        b.x + forward[0] * ahead,
        0.49 + rise * (0.64 - 0.105 * motion) + bob * 0.89 + intro * 0.36,
        b.z + forward[2] * ahead,
      ];
      const fov = 1.122 + narrow * 0.43 + 0.042 * this.speed + 0.092 * b.turbo * motion;
      return { eye, aim, roll: this.roll, fov };
    }
  }
  return Camera;
})();
