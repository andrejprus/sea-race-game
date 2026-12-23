"use strict";

SeaRace.WakeSystem = (() => {
  const { clamp, mix, random, TAU } = SeaRace.math;
  const { height } = SeaRace.weather;
  const TRACK_LIFE = 3.2;
  const PARTICLE_FLOATS = 12;
  const RIBBON_FLOATS = 8;
  const MAX_SAMPLES = 180;

  // New water leaves the hull in world space. A heading change never rotates
  // previously emitted droplets or the channel of foam behind the boat.
  class WakeSystem {
    constructor(capacity = 16384) {
      this.capacity = capacity;
      this.particles = new Float32Array(capacity * PARTICLE_FLOATS);
      const slots = 6 * (MAX_SAMPLES + 1) * 2 + 4 * SeaRace.ImpactWaves.capacity;
      this.ribbon = new Float32Array(slots * RIBBON_FLOATS);
      this.impacts = new SeaRace.ImpactWaves();
      this.clear();
    }

    clear(focus = 0) {
      // Reassign the fine spray to the racer in close-up. The particle
      // budget stays bounded regardless of which camera is selected.
      this.focus = focus;
      this.emitted = 0;
      this.impacts.hits.length = 0;
      // A token changes even when a seek happens to emit the same number
      // of drops. It does not keep a finished replay's buffers alive.
      this.stream = {};
      this.random = random(301658);
      this.trails = Array.from({ length: 6 }, () => ({
        samples: [],
        carry: 0,
        wasFlying: false,
        segment: 0,
        head: null,
      }));
    }

    get count() {
      return Math.min(this.capacity, this.emitted);
    }

    // Positions at display time are evaluated in the vertex shader. Existing
    // particles never change on the CPU, so transfer only the new ring spans.
    upload(mesh) {
      const total = this.emitted;
      const start = mesh.stream === this.stream ? mesh.uploaded : 0;
      if (start === total) return;
      if (!start || total - start >= this.capacity) {
        mesh.update(this.particles, this.count);
      } else {
        const index = start % this.capacity;
        const first = Math.min(total - start, this.capacity - index);
        mesh.update(this.particles, first, index);
        if (first < total - start) mesh.update(this.particles, total - start - first);
      }
      mesh.stream = this.stream;
      mesh.uploaded = total;
    }

    spawn(x, y, z, t, vx, vy, vz, life, radius, mist, alpha, seed) {
      const index = this.emitted++ % this.capacity;
      let i = index * PARTICLE_FLOATS;
      const p = this.particles;
      p[i++] = x;
      p[i++] = y;
      p[i++] = z;
      p[i++] = t;
      p[i++] = vx;
      p[i++] = vy;
      p[i++] = vz;
      p[i++] = life;
      p[i++] = radius;
      p[i++] = mist;
      p[i++] = alpha;
      p[i] = seed ?? this.random();
    }

    update(racers, t, dt, weather) {
      this.impacts.trim(t);
      for (const b of racers) {
        const trail = this.trails[b.id];
        const list = trail.samples;
        while (list.length && t - list[0].t > TRACK_LIFE) list.shift();
        // Until contact, no foam can be emitted from the airborne keel.
        const airborne = b.jump > 0 || b.deck > 0.094;
        const landed = !airborne && trail.wasFlying && b.impact > 0.001;
        const power = clamp((b.speed - 1.6) / 25, 0, 1.3);
        const fx = Math.sin(b.yaw),
          fz = Math.cos(b.yaw);
        const previous = trail.head;
        if (previous && Math.hypot(previous.x - b.x, previous.z - b.z) > 5) trail.segment++;
        if (b.finishTime != null || airborne || (power === 0 && !landed)) {
          if (previous) trail.segment++;
          trail.head = null;
          // Rolling back down the deck or recovering mid-flight is not a splash.
          trail.wasFlying = b.jump > 0;
          continue;
        }
        trail.wasFlying = false;
        const slide = clamp(b.slip / 10, -1, 1);
        const strength = power + 0.38 * b.drift + 0.44 * b.impact;
        const surface = height(b.x, b.z, t, weather.wave);
        const point = {
          x: b.x + fx * 0.92,
          z: b.z + fz * 0.92,
          t,
          fx,
          fz,
          power: strength,
          slide,
          segment: trail.segment,
          surface,
          speed: b.speed,
        };
        trail.head = point;
        const prev = list[list.length - 1];
        if (!prev || point.segment !== prev.segment || t - prev.t >= 0.024) {
          if (list.length === MAX_SAMPLES) list.shift();
          list.push(point);
        }
        if (landed) this.burst(b, t, surface);
        const baseRate = b.id === this.focus ? 6300 : 960;
        trail.carry += baseRate * dt * strength;
        const n = Math.floor(trail.carry);
        trail.carry -= n;
        if (!n) continue;
        const id = b.vehicle || 0;
        const mount = (trail.mount ??= SeaRace.jetMount?.(id, b.pump) || {
          separation: id % 3 === 2 ? 0.094 : 0,
          y: 0.017,
          z: -1.715,
        });
        const { roll, pitch, y } = SeaRace.weather.pose(b, t, weather.wave);
        const nozzle = (point) => {
          const lift = point.y * Math.cos(pitch) - point.z * Math.sin(pitch);
          return {
            y: y + lift * Math.cos(roll),
            z: point.y * Math.sin(pitch) + point.z * Math.cos(pitch),
            x: lift * Math.sin(roll),
            separation: point.separation,
            bank: Math.sin(roll),
          };
        };
        const jet = nozzle(mount);
        if (mount.auxiliary) jet.auxiliary = nozzle(mount.auxiliary);
        for (let i = 0; i < n; i++) {
          const timeOffset = this.random() * dt;
          this.spray(b, t - timeOffset, surface, fx, fz, power, slide, timeOffset, jet);
        }
      }
    }

    spray(b, t, surface, fx, fz, power, slide, offset, jet) {
      const rnd = this.random;
      const side = rnd() < 0.5 + 0.28 * slide ? 1 : -1;
      const outside = Math.max(0, side * slide);
      const turbo = b.turbo || 0;
      if (rnd() < 0.15 + 0.09 * turbo) {
        // The jet remains narrow at the nozzle, aerates quickly downstream,
        // then breaks up. Twin impellers feed two separate outlets.
        if (jet.auxiliary && rnd() < 0.52) jet = jet.auxiliary;
        const twin = jet.separation > 0;
        const outlet = twin ? (rnd() < 0.5 ? -jet.separation : jet.separation) : 0;
        const lateral = jet.x + outlet + (rnd() - 0.5) * (twin ? 0.051 : 0.082);
        const distance = jet.z - rnd() * 0.085;
        const x = b.x + fx * distance - fz * lateral - b.vx * offset;
        const z = b.z + fz * distance + fx * lateral - b.vz * offset;
        const pressure = (b.jet ?? 1) * (1 - (b.bucket || 0));
        const deflect = b.nozzle ?? 0;
        const back = (6.7 + 5.6 * power + rnd() * 6.2 + 9.7 * turbo) * (0.17 + 0.83 * pressure);
        const plume = power * (0.81 + 0.35 * turbo);
        const outward = (rnd() - 0.5) * 3.2 * plume + outlet * 2.7 + Math.sin(deflect) * back;
        const up = 0.21 + rnd() * 1.97 * plume + 0.34 * turbo;
        this.spawn(
          x,
          jet.y - outlet * jet.bank + 0.018 + (rnd() - 0.5) * 0.081,
          z,
          t,
          -fx * back - fz * outward,
          up,
          -fz * back + fx * outward,
          0.111 + 0.045 * rnd() + 0.033 * turbo,
          (0.042 + rnd() * 0.057) * (twin ? 0.86 : 1),
          2,
          0.46 + 0.32 * turbo,
        );
        return;
      }
      const mist = rnd() < 0.29;
      const vigor = (0.45 + power * 0.64) * (1 + 0.58 * outside + 0.95 * b.impact);
      const distance = 0.65 - rnd() * 1.97;
      const lateral = side * (0.49 + rnd() * 0.16);
      const x = b.x + fx * distance - fz * lateral - b.vx * offset;
      const z = b.z + fz * distance + fx * lateral - b.vz * offset;
      // A dense fan of water is pushed to the outside of a slide.
      const outward = side * vigor * (2.3 + rnd() * 7.1);
      const forward = 0.37 * b.speed + rnd() * 0.43 * b.speed;
      const up = (1.2 + Math.pow(rnd(), 1.15) * 6.7) * vigor;
      const lifetime = Math.min(1.05, 0.12 + up * 0.124) * (0.58 + rnd() * 0.52);
      const radius = mist ? 0.041 + rnd() * 0.069 : 0.007 + rnd() ** 2 * 0.03;
      this.spawn(
        x,
        surface + 0.055 + 0.18 * rnd(),
        z,
        t,
        fx * forward - fz * outward,
        up,
        fz * forward + fx * outward,
        lifetime,
        radius,
        mist ? 1 : 0,
        mist ? 0.31 : 0.92,
      );
    }

    burst(b, t, surface) {
      const hit = this.impacts.record(b, t, surface);
      // Reconstruct the same individual crests and large drops after a seek,
      // regardless of the number of earlier samples in the replay buffer.
      const rnd = random((Math.round(t * 120) * 15191 + 914971 + b.id * 8153) >>> 0);
      const count = Math.floor((b.id === this.focus ? 4370 : 780) * (0.39 + 0.61 * b.impact));
      const fx = Math.sin(b.yaw),
        fz = Math.cos(b.yaw);
      for (let i = 0; i < count; i++) {
        const a = rnd() * TAU,
          dx = Math.sin(a),
          dz = Math.cos(a);
        // The hull displaces a dense, radial impact crown plus paired
        // diagonal plumes where the chines hit first.
        const spray = i % 3 !== 0;
        const outward = 2 + rnd() * (6 + b.impact * 6);
        const mist = rnd() < 0.375;
        const up = 0.9 + rnd() * (4.4 + b.impact * (spray ? 7.4 : 5.2));
        const side = (i % 2 ? -1 : 1) * (0.74 + 0.26 * rnd());
        const ahead = 2.68 * rnd() - 1.6;
        const load = 1 + hit.bias * side * 0.57;
        const stagger = 0.011 + rnd() ** 1.62 * 0.071;
        const delay = spray ? stagger : stagger * 0.42;
        const x = spray ? -fz * side : dx;
        const z = spray ? fx * side : dz;
        this.spawn(
          b.x + x * 0.61 + ahead * fx + b.vx * delay * 0.91,
          surface + 0.046,
          b.z + z * 0.61 + ahead * fz + b.vz * delay * 0.91,
          t + delay,
          b.vx * (spray ? 0.45 : 0.24) + x * outward * load + dx * 2.7,
          up * (0.79 + 0.18 * load),
          b.vz * (spray ? 0.45 : 0.24) + z * outward * load + dz * 2.7,
          0.213 + 0.075 * up,
          mist ? 0.053 + rnd() * 0.129 : 0.009 + rnd() ** 1.5 * 0.029,
          mist ? 1 : 0,
          mist ? 0.234 : 0.94,
          rnd(),
        );
      }
    }

    // One pair of vertices per recorded position. The GPU rasterizes each
    // ribbon into a local displacement + turbulence map for the sea surface.
    ribbons(t, emit) {
      let count = 0;
      for (const trail of this.trails) {
        let start = count,
          segment = -1;
        const samples = trail.samples;
        for (let i = 0; i <= samples.length; i++) {
          const sample = samples[i] || trail.head;
          if (!sample) break;
          if (segment !== sample.segment) {
            if (count - start >= 4) emit(start, count - start);
            start = count;
            segment = sample.segment;
          }
          const age = Math.max(0, t - sample.t);
          const half = 2.2 + age * (7.4 + sample.power * 3.1);
          for (const side of [-1, 1]) {
            const lateral = side * half;
            let at = count++ * RIBBON_FLOATS;
            this.ribbon[at++] = sample.x - lateral * sample.fz;
            this.ribbon[at++] = sample.z + lateral * sample.fx;
            this.ribbon[at++] = lateral;
            this.ribbon[at++] = age;
            this.ribbon[at++] = sample.power;
            this.ribbon[at++] = sample.slide;
            this.ribbon[at++] = sample.t;
            this.ribbon[at] = half;
          }
        }
        if (count - start >= 4) emit(start, count - start);
      }
      return this.impacts.paint(t, this.ribbon, count, emit);
    }

    // Canvas fallback and motion tests use the same ballistic model as GLSL.
    static position(data, i, t, windX, windZ) {
      const age = t - data[i + 3];
      if (age < 0 || age > data[i + 7]) return null;
      const drag = (1 - Math.exp(-1.72 * age)) / 1.72;
      return [
        data[i] + data[i + 4] * drag + windX * (age - drag) * 0.37,
        data[i + 1] + data[i + 5] * age - 4.903325 * age * age,
        data[i + 2] + data[i + 6] * drag + windZ * (age - drag) * 0.37,
      ];
    }
  }
  return WakeSystem;
})();
