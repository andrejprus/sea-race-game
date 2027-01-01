"use strict";

// Positions are a point on the glass plus a displacement in short-side units.
// Keeping the two separate lets the same runnel survive a phone rotation.
SeaRace.LensFilm = (() => {
  const { clamp, random, TAU } = SeaRace.math;
  const capacity = 46, sprayLimit = 18, rate = 60;
  const blank = () => ({ trace: new Float32Array(32), path: new Float32Array(7), cycle: NaN });
  const stamp = t => Math.floor(t * rate + 1e-7);

  function wet(d, t, x, y, radius, source, r) {
    d.source = source;
    d.t = t;
    d.x = x;
    d.y = y;
    d.dx = d.dy = d.vx = d.vy = 0;
    d.pullX = d.pullY = d.recoil = 0;
    d.joinRadius = d.lobe = d.reach = 0;
    d.r = d.radius = radius;
    d.area = radius * radius;
    d.phase = r() * TAU;
    d.skew = r() * 2 - 1;
    d.curl = r() * 2 - 1;
    d.foot = r();
    d.edge = r() * 2 - 1;
    d.spent = false;
    d.head = d.samples = 0;
  }

  // Capillary pinning and release depend on the weight of the bead. A
  // second pulse can loosen an attached drop without moving the others.
  function slide(d, tick, age, speed, drift) {
    const dt = 1 / rate;
    const run = clamp((age - d.hold) * (2 + 5 * d.foot));
    const pulse = d.phase + age * d.frequency;
    const pin = clamp(.58 + .53 * Math.sin(pulse) + .21 * Math.sin(2.6 * pulse));
    const flow = run * (.09 + .91 * pin) * (.78 + .48 * speed);
    const fall = flow * d.gravity * Math.min(1.7, d.radius / d.r);
    const yaw = drift + .29 * Math.sin(pulse * .92) + .19 * Math.cos(2.2 * pulse) + .14 * d.curl;
    const relax = .14 + .3 * Math.max(0, 1 - age * 5);
    d.vx += (yaw * fall - d.vx) * relax;
    d.vy += (fall - d.vy) * relax;
    // Keep the outside contact line pinned while the centre of mass moves
    // towards it. Carry both ends with the flow of the larger drop.
    if (d.joinRadius) {
      d.joinX -= d.pullX * .24;
      d.joinY -= d.pullY * .24;
    }
    d.dx += dt * d.vx + d.pullX * .24;
    d.dy += dt * d.vy + d.pullY * .24;
    d.pullX *= .76;
    d.pullY *= .76;
    d.recoil *= .87;
    d.radius += (Math.sqrt(d.area) - d.radius) * .27;

    // Sample travelled positions, including pauses. The dry end recedes
    // naturally when the drop stops instead of following it like a ribbon.
    if (run > 0 && d.radius > .004 && tick % 4 === 0) {
      d.trace[d.head] = d.dx;
      d.trace[d.head + 1] = d.dy;
      d.head = (d.head + 2) % d.trace.length;
      d.samples = Math.min(d.samples + 1, d.trace.length / 2);
    }
  }

  function absorb(a, b, x, y, t) {
    const share = b.area / (a.area + b.area);
    // Transfer the entire wet area once. Render the smaller footprint as
    // part of its new owner for a fraction of a second. If a cloud of
    // mist hits at once, keep the largest remaining contact.
    if (!a.joinRadius || b.radius > a.joinRadius * (1 - (t - a.joinTime) / a.joinLife)) {
      a.joinTime = t;
      a.joinLife = .095 + Math.min(.145, 7 * b.radius);
      a.joinX = x;
      a.joinY = y;
      a.joinRadius = b.radius;
    }
    a.area += b.area;
    a.pullX += x * share;
    a.pullY += y * share;
    a.vx += (b.vx - a.vx) * share;
    a.vy += (b.vy - a.vy) * share;
    a.recoil = Math.sqrt(share);
    a.hold = Math.min(a.hold, t - a.t + .035);
    a.gravity = Math.max(a.gravity, Math.min(.13, 4.8 * Math.sqrt(a.area)));
    b.spent = true;
  }

  return class LensFilm {
    constructor() {
      this.pool = Array.from({ length: capacity }, blank);
      this.drops = [];
      this.rain = Array.from({ length: 26 }, blank);
      this.rnd = random(432951);
      this.pattern = 0;
      this.clock = null;
    }
    // The race and its replay share a course, direction and weather seed.
    // Keep lens randomness independent of the water and racing simulation.
    course(frame) {
      const index = frame.track?.index ?? frame.index;
      if (index == null) return;
      const seed = Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(frame.weatherSeed ?? frame.seed ?? 0, 0x85ebca6b)
        ^ (frame.reverse ? 0x27d4eb2d : 0);
      if (this.pattern === seed) return;
      this.pattern = seed;
      this.rnd = random(seed ^ 432951);
    }
    reset() {
      while (this.drops.length) this.pool.push(this.drops.pop());
      this.clock = null;
    }
    release(i) {
      const drops = this.drops;
      this.pool.push(drops[i]);
      drops[i] = drops[drops.length - 1];
      drops.pop();
    }
    emit(time, impact, side = 0, source = "impact") {
      if (!(impact > 0)) return;
      const r = this.rnd, drops = this.drops;
      const mist = source === "mist", turn = source === "turn", brake = source === "brake";
      const limit = source === "impact" ? capacity : Math.max(sprayLimit, drops.length);
      const wanted = Math.ceil(capacity * impact), reserve = mist ? 0 : Math.min(wanted, 8);
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        if (time >= d.t + d.life || (d.spent && time - d.t > .3 && d.r < .01) || (limit - drops.length < reserve &&
          d.r < .01 && d.radius < .01 && time - d.t > .08)) this.release(i);
      }
      const count = Math.min(wanted, limit - drops.length);
      const power = clamp(impact), split = Math.ceil(count / 2);
      let x, y, dir, span, left = 0;
      for (let i = 0; i < count; i++) {
        const main = left === 0;
        if (main) {
          left = brake ? split : mist ? 1 + (r() * 3 | 0) : 2 + (r() * 6 | 0);
          dir = turn ? Math.sign(side) : brake ? (i ? 1 : -1) : r() < .5 - .36 * side ? -1 : 1;
          const middle = !brake && !turn && (mist ? r() < .26 : !i || r() < .16);
          x = .5 + dir * (middle ? .035 + .11 * r() : .164 + r() * .274);
          y = middle ? .24 + r() * .24 : .13 + r() * .6;
          span = .048 + r() * (turn || brake ? .15 : .09);
        }
        left--;
        const distance = main ? 0 : span * r();
        const u = clamp(x + dir * distance * (r() - .56), .016, .984);
        const v = clamp(y - distance * (r() * 1.5 - .58), .035, .91);
        const weight = main ? .27 + .73 * r() : r() ** 2 * .32;
        const size = mist ? .0077 : turn ? .019 : brake ? .022 : .017 + .014 * power;
        const d = this.pool.pop();
        wet(d, time, u, v, .00165 + weight * size, source, r);
        const heavy = clamp(d.r * 43);
        d.energy = (.38 + .62 * power) * (.53 + .47 * r());
        d.vx = d.launchX = dir * (turn ? -.63 : .78 * r() - .45) * d.energy;
        d.vy = d.launchY = d.energy * (.29 - .97 * r());
        d.hold = d.delay = .14 + (1 - heavy) * .75 + (1.86 - 1.37 * heavy) * r();
        d.life = (mist ? 1.22 : 2.92) + 1.43 * heavy + 1.58 * r();
        d.gravity = d.weight = (.004 + .197 * heavy ** 1.6) * (.52 + .67 * r());
        d.frequency = 2.25 + 4.7 * r();
        drops.push(d);
      }
    }

    // Only the active splash pool participates in coalescence. The falling
    // rain layer below is sampled by absolute time, including replay seeks.
    update(t, width, height, size, compact, speed, drift) {
      const drops = this.drops;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        if (t >= d.t + d.life || t < d.t - .18) this.release(i);
      }
      const end = stamp(t);
      let start = this.clock;
      if (start > end) {
        for (const d of drops) {
          d.vx = d.launchX;
          d.vy = d.launchY;
          d.hold = d.delay;
          d.gravity = d.weight;
          d.radius = d.r;
          d.area = d.r * d.r;
          d.spent = false;
          d.joinRadius = d.lobe = d.reach = 0;
          d.head = d.samples = d.dx = d.dy = d.pullX = d.pullY = d.recoil = 0;
        }
      }
      if (start === null || start > end || end - start > rate * 6) {
        start = end;
        for (const d of drops) start = Math.min(start, stamp(d.t));
      }
      this.clock = end;
      if (!drops.length) return;
      const sx = width * (compact ? .68 : 1) / size, sy = height / size;
      for (let tick = start + 1; tick <= end; tick++) {
        const time = tick / rate;
        for (const d of drops) {
          if (!d.spent && time > d.t) slide(d, tick, time - d.t, speed, drift);
        }
        for (let i = 0; i < drops.length; i++) {
          const a = drops[i];
          if (a.spent || time - a.t < .085) continue;
          for (let j = i + 1; j < drops.length; j++) {
            const b = drops[j];
            if (b.spent || time - b.t < .085) continue;
            const x = (b.x - a.x) * sx + b.dx - a.dx;
            const range = (a.radius + b.radius) * .86;
            if (Math.abs(x) > range) continue;
            const y = (b.y - a.y) * sy + b.dy - a.dy;
            if (x * x + y * y > range * range) continue;
            if (a.area + b.area > .044 ** 2) continue;
            if (a.area >= b.area) absorb(a, b, x, y, time);
            else { absorb(b, a, -x, -y, time); break; }
          }
        }
      }
    }

    shower(i, t, wind) {
      const d = this.rain[i];
      if (d.pattern !== this.pattern) {
        d.pattern = this.pattern;
        d.cycle = NaN;
        const r = random(this.pattern ^ Math.imul(i + 1, 0x7feb352d));
        d.period = 2.21 + 2.66 * r();
        d.offset = r();
      }
      const period = d.period;
      const phase = t / period + d.offset, cycle = Math.floor(phase);
      const age = phase - cycle;
      if (cycle !== d.cycle) {
        const r = random(this.pattern ^ Math.imul(19471 + cycle, 1597334677) ^ Math.imul(i + 1, 3812015801));
        const mass = r() ** 2;
        wet(d, (cycle - d.offset) * period, .027 + .946 * r(), .03 + .77 * r(), .002 + .0145 * mass, "rain", r);
        d.cycle = cycle;
        d.life = period;
        d.energy = .27 + .47 * r();
        d.hold = .08 + .56 * r();
        d.gravity = .011 + (.13 + .24 * r()) * mass;
      }
      const run = clamp((age - d.hold) / (1 - d.hold));
      d.dy = run * run * d.gravity;
      d.wind = .18 * d.skew + wind;
      const slope = d.wind + .128 * Math.sin(d.phase + 3.4 * run);
      d.dx = d.dy * slope;
      d.vy = 2 * run * d.gravity / (period * (1 - d.hold));
      d.vx = d.vy * (slope + .2176 * run * Math.cos(d.phase + 3.4 * run));
      return d;
    }
  };
})();
