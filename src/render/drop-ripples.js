"use strict";

// Keep a small number of the visible drops in flight until they can
// return to the water. Read the actual particle buffer, including its
// wind response, without changing the race's wave field or random stream.
SeaRace.DropRipples = (() => {
  const { clamp } = SeaRace.math;
  const life = .58, capacity = 32;
  const corners = [-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1];

  class DropRipples {
    static quads = 20;

    constructor() {
      this.slots = Array.from({ length: capacity }, () => ({}));
      this.point = [0, 0, 0];
      this.clear();
    }

    clear() {
      this.count = this.next = 0;
      this.last = this.tick = -1;
    }

    track(wake, id, currentX, currentZ) {
      const drop = this.slots[this.next];
      this.next = (this.next + 1) % capacity;
      this.count = Math.min(capacity, this.count + 1);
      const p = wake.particles, i = (id % wake.capacity) * 12;
      // The short decorative spray normally fades before its descent.
      // Only extend these slots, before the next incremental GPU upload.
      p[i + 7] = Math.min(1.15, 2 * p[i + 5] / SeaRace.spray.gravity + .31);
      drop.id = id;
      drop.currentX = currentX || 0;
      drop.currentZ = currentZ || 0;
      drop.gap = 0;
      drop.hit = null;
    }

    fan(wake, first, p) {
      const step = Math.floor(p.t * 15 + 1e-6);
      if (step === this.last || p.power < .12) return;
      this.last = step;
      // Use one existing large-drop slot. A clock-based launch keeps a
      // seek independent of the random mist emitted before the pre-roll.
      const u = (step * .41421356237) % 1;
      if (u > wake.density) return;
      const data = wake.particles;
      for (let id = wake.emitted - 1; id >= Math.max(first, wake.emitted - wake.capacity); id--) {
        const i = (id % wake.capacity) * 12;
        if (data[i + 9] !== 0 || data[i + 8] < .015) continue;
        const side = (step * .61803398875) % 1 * (p.port.load + p.starboard.load) < p.starboard.load ? 1 : -1;
        const rail = side === 1 ? p.starboard : p.port;
        const along = p.arm * (.8 - 1.6 * u), across = side * (p.radius + .05);
        const strength = Math.sqrt(clamp(p.power * rail.load, .04, 1.8));
        const speed = side * strength * (4 + 3.2 * u);
        const up = Math.max(.65, (2.9 - 1.7 * u) * strength + .24 * p.rise);
        data[i] = p.x + p.fx * along - p.fz * across;
        data[i + 1] = SeaRace.math.mix(rail.bow, rail.stern, .1 + .8 * u) + .06;
        data[i + 2] = p.z + p.fz * along + p.fx * across;
        data[i + 3] = p.t;
        data[i + 4] = p.vx * .52 + p.currentX * .48 - p.fz * speed + p.nx * up;
        data[i + 5] = up;
        data[i + 6] = p.vz * .52 + p.currentZ * .48 + p.fx * speed + p.nz * up;
        data[i + 8] = .029 - .009 * u;
        this.track(wake, id, p.currentX, p.currentZ);
        return;
      }
    }

    burst(wake, first, hit) {
      let left = Math.ceil(6 * Math.min(1, wake.density));
      const data = wake.particles;
      const start = Math.max(first, wake.emitted - wake.capacity);
      for (let id = start; left && id < Math.min(start + 128, wake.emitted); id++) {
        const i = id % wake.capacity * 12;
        if (data[i + 9] || data[i + 8] < .02 || data[i + 5] > 4) continue;
        this.track(wake, id, hit.currentX, hit.currentZ);
        left--;
      }
    }

    update(wake, t, weather, water) {
      const tick = Math.floor(t * 30 + 1e-6);
      if (this.tick === tick) return;
      this.tick = tick;
      const p = wake.particles, pos = this.point;
      for (let j = 0; j < this.count; j++) {
        const d = this.slots[j];
        if (d.id < 0 || d.hit !== null) continue;
        const i = d.id % wake.capacity * 12;
        if (wake.emitted - d.id > wake.capacity || t >= p[i + 3] + p[i + 7]) {
          d.id = -1;
          continue;
        }
        const age = t - p[i + 3], vy = p[i + 5] - SeaRace.spray.gravity * age;
        if (age < 0 || vy > .4) continue;
        SeaRace.spray.position(p, i, t, weather.windX || 0, weather.windZ || 0, pos);
        const level = water?.height ? water.height(pos[0], pos[2], t)
          : SeaRace.weather.height(pos[0], pos[2], t, weather.wave);
        const gap = pos[1] - level;
        if (gap <= 0 && d.gap > 0 && vy < 0) {
          const ratio = d.gap / (d.gap - gap);
          d.hit = d.t + (t - d.t) * ratio;
          d.x += (pos[0] - d.x) * ratio;
          d.z += (pos[2] - d.z) * ratio;
          d.power = clamp(p[i + 8] * (13 - 5 * vy), .16, 1);
        } else {
          d.t = t;
          d.x = pos[0];
          d.z = pos[2];
          d.gap = gap;
        }
      }
    }

    rings(t, limit, add) {
      for (let j = 0; j < this.count && limit; j++) {
        const d = this.slots[(this.next + capacity - 1 - j) % capacity];
        const age = t - d.hit;
        if (d.hit === null || age < 0 || age >= life) continue;
        const radius = .045 + age * (.74 + .34 * d.power);
        const power = d.power * clamp(age / .045) * (1 - age / life) ** 1.35;
        add(d.x + d.currentX * age, d.z + d.currentZ * age, radius, power);
        limit--;
      }
    }

    write(data, count, t, detail) {
      this.rings(t, Math.round(DropRipples.quads * detail), (x, z, radius, power) => {
        if ((count + 6) * 8 > data.length) return;
        const half = radius + .26;
        for (let i = 0; i < corners.length; i += 2) {
          const a = corners[i] * half, b = corners[i + 1] * half;
          let k = count++ * 8;
          data[k++] = x + a;
          data[k++] = z + b;
          data[k++] = a;
          data[k++] = b;
          data[k++] = power;
          data[k++] = radius;
          data[k++] = 0;
          data[k] = -6;
        }
      });
      return count;
    }

    paintCPU(map, t) {
      this.rings(t, 6, (x, z, radius, power) => {
        const X = map.originX + x * 2.5, Z = map.originZ + z * 2.5;
        for (let i = Math.max(1, Math.ceil(Z - 3)); i <= Math.min(254, Z + 3); i++) {
          for (let j = Math.max(1, Math.ceil(X - 3)); j <= Math.min(254, X + 3); j++) {
            const gap = Math.sqrt((j - X) ** 2 + (i - Z) ** 2) * .4 - radius;
            const k = j + (i << 8);
            map.heat[k] = Math.max(map.heat[k], .54 * power * (1 - (gap / .28) ** 2));
          }
        }
      });
    }
  }
  return DropRipples;
})();
