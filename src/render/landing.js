"use strict";

SeaRace.ImpactWaves = (() => {
  const { clamp } = SeaRace.math;
  const life = 2.94;
  // A landing stays fixed in world coordinates after contact. Each little
  // patch of water retains part of the hull's velocity, not its later yaw.
  class ImpactWaves {
    static capacity = 24;
    constructor() {
      this.hits = [];
      this.pool = [];
    }
    trim(t) {
      while (this.hits.length && t - this.hits[0].t > life) this.pool.push(this.hits.shift());
    }
    record(b, t, surface, spray = 1) {
      if (this.hits.length === ImpactWaves.capacity) this.pool.push(this.hits.shift());
      const fx = Math.sin(b.yaw),
        fz = Math.cos(b.yaw);
      const slide = clamp((-b.vx * fz + b.vz * fx) / 11, -1, 1);
      const roll = clamp((b.bank || 0) * 1.3, -0.56, 0.56);
      const m = b.body ?? b.railState;
      const rail = (m?.starboardWet || 0) - (m?.portWet || 0);
      const bias = clamp(.65 * slide + .49 * roll + .41 * rail, -.65, .65);
      const hit = this.pool.pop() ?? {};
      hit.x = b.entry?.x ?? b.x;
      hit.z = b.entry?.z ?? b.z;
      hit.t = t;
      hit.surface = surface;
      hit.spray = spray;
      hit.fx = fx;
      hit.fz = fz;
      hit.bias = bias;
      hit.vx = b.vx;
      hit.vz = b.vz;
      hit.force = clamp(b.impact);
      hit.nx = b.surface?.nx ?? 0;
      hit.nz = b.surface?.nz ?? 0;
      hit.currentX = b.surface?.currentX ?? 0;
      hit.currentZ = b.surface?.currentZ ?? 0;
      hit.speed = b.landingSpeed ?? 0;
      this.hits.push(hit);
      return hit;
    }
    // A turbulent oval initially follows the keel. Its expanding crests
    // become circular as the two tips of the original footprint dissipate.
    rings(t, draw) {
      for (const b of this.hits) {
        const age = t - b.t;
        if (age < 0 || age > life) continue;
        const carry = 0.11 * (1 - Math.exp(-4.1 * age));
        const radius = b.speed ? .35 + b.speed * age
          : .56 + (2.18 + 2.32 * b.force) * age + .64 * (1 - Math.exp(-7 * age));
        const length = 1 + 1.54 * Math.exp(-2.53 * age);
        const intensity = (0.23 + 0.98 * b.force) * (1 - age / life) ** 1.62 * clamp(age / 0.06);
        draw(b, b.x + b.vx * carry + b.currentX * age, b.z + b.vz * carry + b.currentZ * age,
          age, radius, length, intensity);
      }
    }
    paint(t, ribbon, count, emit) {
      this.rings(t, (hit, x, z, age, radius, length, intensity) => {
        const half = radius + 1.74 + 1.37 * age;
        const base = count;
        for (const y of [-half, half])
          for (const u of [-half, half]) {
            let k = count++ * 8;
            ribbon[k++] = x + hit.fx * y * length - hit.fz * u;
            ribbon[k++] = z + hit.fz * y * length + hit.fx * u;
            ribbon[k++] = u;
            ribbon[k++] = age;
            ribbon[k++] = intensity;
            ribbon[k++] = y;
            ribbon[k++] = radius;
            ribbon[k] = -1; // mark the impact rectangle in the ribbon pass
          }
        emit(base, 4);
      });
      return count;
    }
    paintCPU(t, map) {
      this.rings(t, (b, x, z, age, radius, length, intensity) => {
        const X = map.originX + x * 2.5,
          Z = map.originZ + z * 2.5;
        const outer = (radius + 1.11 + age) * length * 2.5;
        const x0 = Math.max(1, Math.floor(X - outer)),
          x1 = Math.min(254, Math.ceil(X + outer));
        const y0 = Math.max(1, Math.floor(Z - outer)),
          y1 = Math.min(254, Math.ceil(Z + outer));
        for (let l = y0; l <= y1; l++) {
          const v = (l - Z) * 0.4;
          for (let j = x0; j <= x1; j++) {
            const u = (j - X) * 0.4;
            const along = (u * b.fx + v * b.fz) / length,
              across = -u * b.fz + v * b.fx;
            const d = Math.sqrt(along * along + across * across);
            const gap = (d - radius) / (0.49 + 0.44 * age);
            const ridge = Math.max(0, 1 - gap * gap);
            const foam = 0.51 * Math.max(0, 1 - d / radius) + ridge;
            const i = j + (l << 8);
            map.heat[i] = Math.max(map.heat[i], foam * intensity);
          }
        }
      });
    }
    // Each column follows a separate trajectory, from a churning foot on
    // the local surface to the falling edge of a torn sheet. Two open fans
    // leave the view of the pilot and course clear down the centre.
    sheets(mesh, t, weather, rows, columns, capacity, water) {
      const vertices = mesh.vertices;
      for (let k = this.hits.length - 1; k >= 0 && mesh.count + 2 <= capacity; k--) {
        const hit = this.hits[k],
          age = t - hit.t;
        const duration = 0.396 + 0.307 * hit.force;
        if (!hit.spray || age <= 0.001 || age >= duration) continue;
        const drag = (1 - Math.exp(-1.72 * age)) / 1.72;
        const phase = age / duration;
        const alpha = hit.spray * clamp(age * 25) * clamp((1 - phase) * 2.29);
        const windX = weather.windX * (age - drag) * 0.37,
          windZ = weather.windZ * (age - drag) * 0.37;
        for (const side of [-1, 1]) {
          const start = mesh.count++ * (columns + 1) * (rows + 1) * 8;
          const strength = (0.31 + 0.69 * hit.force) * (1 + hit.bias * side * 0.57);
          const angle = side * 1.41 + hit.t * 5;
          for (let j = 0; j <= columns; j++) {
            const u = j / columns;
            const jitter =
              0.29 * Math.sin(u * 48 + angle) +
              0.36 * Math.cos(u * 23 - angle) +
              0.28 * Math.sin(55 * u + 2 * angle);
            const shape = Math.sin(u * Math.PI);
            const lift = strength * (2.186 + 5.58 * shape + 1.67 * jitter);
            const spread = (3.47 + 4.39 * shape + 0.79 * jitter) * strength * drag;
            const along = 1.94 - (3.83 + drag * 5.61) * u;
            const forward = (0.641 - 0.39 * u) * drag;
            const x = hit.x + hit.vx * forward + hit.fx * along + windX;
            const z = hit.z + hit.vz * forward + hit.fz * along + windZ;
            const rise = lift * age - 4.903325 * age * age;
            const root = 0.52 + spread * 0.64;
            const floor = SeaRace.weather.height(
              x - hit.fz * side * root,
              z + hit.fx * side * root,
              t,
              water ?? weather.wave,
            );
            for (let i = 0; i <= rows; i++) {
              const v = i / rows;
              const curl = v * (1 - v);
              const lateral = side * (root + spread * (0.424 * v - 0.38 * curl) + 0.11 * curl * jitter);
              const y = floor - 0.103 + v * (hit.surface - floor + 0.224 + rise) + 0.127 * curl;
              let ptr = start + (i * (columns + 1) + j) * 8;
              vertices[ptr++] = x - hit.fz * lateral;
              vertices[ptr++] = y;
              vertices[ptr++] = z + hit.fx * lateral;
              vertices[ptr++] = u;
              vertices[ptr++] = v;
              vertices[ptr++] = strength * alpha * clamp(0.37 + rise * 2.7);
              vertices[ptr++] = hit.t + 0.29 * age;
              vertices[ptr++] = side * 2;
            }
          }
        }
      }
    }
  }
  return ImpactWaves;
})();
