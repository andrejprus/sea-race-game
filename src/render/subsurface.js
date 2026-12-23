"use strict";

// Air trapped by a submerged rail follows the water even after the rider
// has turned away. Store birth conditions, never integrate on display frames.
SeaRace.Subsurface = (() => {
  const { clamp, random, TAU } = SeaRace.math;
  const capacity = 320;
  const stride = 5; // world x/y/z, radius, light
  class Subsurface {
    constructor() {
      this.pool = Array.from({ length: capacity }, () => ({}));
      this.vertices = new Float32Array(capacity * stride);
      this.clear();
    }
    clear() {
      this.start = this.count = 0;
      this.random = random(37089);
    }
    trim(t) {
      while (this.count && t - this.pool[this.start].t > 1.15) {
        this.start = (this.start + 1) % capacity;
        this.count--;
      }
    }
    emit(b, trail, t, dt, load, hit, density) {
      const rail = b.body ?? b.railState;
      const side = (rail.starboardWet || 0) - (rail.portWet || 0);
      const end = (rail.noseWet || 0) - (rail.sternWet || 0);
      const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
      const beam = b.body?.rail ?? b.patch?.rail ?? .5;
      const arm = b.body?.arm ?? b.patch?.arm ?? 1;
      const rnd = this.random;
      // The short entrainment pulse at touchdown is independent of dt.
      trail.air += density * (dt * (34 + 132 * load) * load + 54 * hit);
      while (trail.air >= 1) {
        trail.air--;
        const p = this.pool[(this.start + this.count) % capacity];
        if (this.count === capacity) this.start = (this.start + 1) % capacity;
        else this.count++;
        const sign = rnd() < clamp(.5 + .82 * side, .03, .97) ? 1 : -1;
        const across = sign * beam * (1.03 + .74 * rnd());
        const along = arm * clamp(end + 1.84 * rnd() - .92, -1.32, 1.32);
        p.t = t;
        p.x = b.x + fx * along - fz * across;
        p.z = b.z + fz * along + fx * across;
        p.cx = b.surface?.currentX ?? 0;
        p.cz = b.surface?.currentZ ?? 0;
        const outward = sign * (.65 + rnd() * (1.54 + 2.61 * hit));
        p.vx = .16 * (b.vx - p.cx) - fz * outward;
        p.vz = .16 * (b.vz - p.cz) + fx * outward;
        p.phase = rnd() * TAU;
        p.radius = .012 + .041 * rnd() ** 2;
        p.depth = .07 + (.1 + .26 * load + .14 * hit) * rnd();
        p.life = Math.min(1.15, p.depth / (.21 + 7 * p.radius));
      }
    }
    prepare(frame) {
      const { water, t } = frame;
      const focus = frame.racers[frame.follow ?? 0];
      const out = this.vertices;
      let at = 0;
      for (let i = 0; i < this.count; i++) {
        const p = this.pool[(this.start + i) % capacity];
        const age = t - p.t;
        if (age < 0 || age >= p.life) continue;
        const u = age / p.life;
        const drift = -Math.expm1(-4.3 * age) / 4.3;
        const angle = p.phase + 13 * age;
        const x = p.x + p.cx * age + p.vx * drift + .039 * Math.cos(angle);
        const z = p.z + p.cz * age + p.vz * drift + .039 * Math.sin(angle);
        const d2 = (x - focus.x) ** 2 + (z - focus.z) ** 2;
        if (d2 >= 24 ** 2) continue;
        const grid = water?.renderTime === t ? water.renderHeight?.(x, z) : null;
        const level = grid ?? SeaRace.weather.height(x, z, t, water ?? frame.weather.wave);
        const depth = p.depth * (1 - u);
        out[at++] = x;
        out[at++] = level - depth;
        out[at++] = z;
        out[at++] = p.radius * (.85 + .36 * u);
        out[at++] = clamp(age * 20) * clamp((1 - u) * 7) * (1 - 1.32 * depth) * clamp(2 - d2 / 288);
      }
      return at / stride;
    }
  }
  return Subsurface;
})();
