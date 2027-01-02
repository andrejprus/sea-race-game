"use strict";

// All emitters use metres and seconds. Droplets retain more speed than
// fine mist. Their horizontal velocity relaxes towards the local wind.
SeaRace.spray = (() => {
  const gravity = SeaRace.hydro?.g ?? 9.81;
  // Drops, spray, jets, then the much lighter windborne aerosol.
  const drag = [1.32, 3.65, 1.72, 5.2];
  const wind = [0.23, 0.74, 0.37, 0.95];
  const travel = (age, kind) => -Math.expm1(-drag[kind] * age) / drag[kind];
  const settling = gravity / drag[3];

  // Record the spreading front in metres for both ocean renderers.
  function width(sample, age) {
    const plume = sample.turboPressure ? .93 * sample.turboPressure * -Math.expm1(-5 * age) : 0;
    if (sample.waveSpeed > 0) return Math.abs(sample.radius) + age * sample.waveSpeed + sample.braking * .46 + plume;
    return 0.52 + (sample.braking || 0) * 0.46 + age * (2.68 + 1.88 * sample.power) +
      (0.2 + 0.65 * sample.power) * -Math.expm1(-4.6 * age) + plume;
  }
  function position(data, i, t, windX, windZ, out = []) {
    const age = t - data[i + 3];
    if (age < 0 || age >= data[i + 7]) return null;
    const kind = data[i + 9];
    const distance = travel(age, kind);
    const carry = (age - distance) * wind[kind];
    out[0] = data[i] + data[i + 4] * distance + windX * carry;
    out[1] = data[i + 1] + (kind === 3
      ? (data[i + 5] + settling) * distance - settling * age
      : data[i + 5] * age - 0.5 * gravity * age * age);
    out[2] = data[i + 2] + data[i + 6] * distance + windZ * carry;
    return out;
  }
  return { gravity, drag, wind, settling, travel, width, position };
})();

SeaRace.WakeSystem = (() => {
  const { clamp, mix, random, TAU } = SeaRace.math;
  const { spray } = SeaRace;
  const TRACK_LIFE = 3.2;
  const PARTICLE_FLOATS = 12;
  const RIBBON_FLOATS = 8;
  const MAX_SAMPLES = 180;
  const MAX_EDDIES = 8;
  const MAX_HULLS = 6;

  // Keep the visual cues on the same recorded, local wet fractions after
  // a backwards seek. Do not write to the buoyancy probes or the wave field.
  function loading(b, p, water, slam, collision) {
    const m = b.body ?? b.railState;
    const s = b.surface;
    const plane = clamp(m?.dynamicSupport || 0);
    const forward = clamp((m?.noseWet || 0) - (m?.sternWet || 0), -1, 1);
    const lateral = clamp((m?.starboardWet || 0) - (m?.portWet || 0), -1, 1);
    const dx = s?.dx || 0, dz = s?.dz || 0;
    // dH/dt along the actual track includes the horizontal crossing of
    // the slope. A descending chine sheds a lower fan into the trough.
    const rise = (s?.rate || 0) + b.vx * dx + b.vz * dz;
    const face = clamp(rise / 4, -1, 1);
    p.currentX = s?.currentX ?? 0;
    p.currentZ = s?.currentZ ?? 0;
    p.nx = s?.nx ?? 0;
    p.nz = s?.nz ?? 0;
    p.rise = clamp(rise, -3, 3);
    p.waveSpeed = b.wakeSpeed ?? 0;
    p.churn = .45 * collision + .52 * slam + .24 * (s?.turbulence || 0) + .32 * (s?.aeration || 0);
    p.spray = clamp((s?.spray ?? 1) * (water?.wave_spray_intensity ?? 1)
      * (1 + .19 * Math.abs(face) + .12 * plane + .15 * Math.abs(forward)), 0, 2.5);
    p.port.load *= 1 - .72 * lateral;
    p.starboard.load *= 1 + .72 * lateral;
    // At turn-in angular velocity loads the outside rail before the
    // centre of mass develops enough sideslip to sustain the fan.
    const speed = b.flowSpeed ?? b.speed;
    const turn = clamp((b.yawRate || 0) * speed / 32, -1, 1);
    p.slide = clamp(p.slide + .32 * turn, -1, 1);
    p.port.load += .58 * Math.max(0, -turn);
    p.starboard.load += .58 * Math.max(0, turn);
    const fast = clamp((speed - 15) / 14);
    p.aerosol = fast * fast * (3 - 2 * fast) * (1 - .64 * p.braking);
    // Positive bias shifts the origin and pressure towards the bow.
    // On plane, most spray comes off the aft half of the rails.
    p.bias = clamp(.84 * forward + .26 * face - .19 * plane + .45 * p.braking, -.85, .85);
    p.churn += .35 * p.braking;
    if (collision || slam) p.power += .46 * (collision + slam);
  }

  // New water leaves the hull in world space. A heading change never rotates
  // previously emitted droplets or the channel of foam behind the boat.
  class WakeSystem {
    static position = spray.position;

    constructor(capacity = 16384) {
      this.capacity = capacity;
      this.density = 1;
      this.particles = new Float32Array(capacity * PARTICLE_FLOATS);
      this.eddies = Array.from({ length: MAX_EDDIES }, () => ({}));
      this.bubbles = Array.from({ length: 2 * MAX_HULLS }, () => ({}));
      const slots = MAX_HULLS * (MAX_SAMPLES + 1) * 2
        + 4 * (2 * SeaRace.ImpactWaves.capacity + MAX_EDDIES + this.bubbles.length);
      this.ribbon = new Float32Array(slots * RIBBON_FLOATS);
      this.impacts = new SeaRace.ImpactWaves();
      this.returns = new SeaRace.DropRipples();
      this.trails = Array.from({ length: MAX_HULLS }, () => ({
        samples: [], free: [], jet: {}, auxiliary: {}, head: null,
      }));
      this.clear();
    }

    clear(focus = 0, preserveHeads = false) {
      // Reassign the fine spray to the racer in close-up. The particle
      // budget stays bounded regardless of which camera is selected.
      this.focus = focus;
      this.emitted = 0;
      this.effectStream = null;
      this.returns.clear();
      this.foamFilm = null;
      if (!preserveHeads) this.playbackFoam = null;
      this.nextEffect = 0;
      this.air?.clear();
      this.eddyCount = this.bubbleCount = 0;
      this.foamLife = TRACK_LIFE;
      const { hits, ripples, pool } = this.impacts;
      while (hits.length) pool.push(hits.pop());
      while (ripples.length) pool.push(ripples.pop());
      // A token changes even when a seek happens to emit the same number
      // of drops. It does not keep a finished replay's buffers alive.
      this.stream = {};
      this.random = random(301658);
      // A replay seek or restart keeps the allocated samples. A head can
      // also be the last retained sample, so return each slot exactly once.
      for (const trail of this.trails) {
        const { samples, free, head } = trail;
        // A paused replay can still expose its last contact to a viewer.
        // Keep only that object out of the scratch pool across a seek.
        if (preserveHeads && head === samples[samples.length - 1]) samples.pop();
        if (!preserveHeads && head && head !== samples[samples.length - 1]) free.push(head);
        while (samples.length) free.push(samples.pop());
        trail.head = trail.mount = null;
        trail.air = trail.carry = trail.segment = 0;
        trail.wasFlying = false;
      }
    }

    setDensity(density) {
      if (!density && this.density) {
        // Keep contact, wake history and impact rings. Only airborne drops
        // and entrained bubbles disappear when the slider reaches zero.
        this.emitted = 0;
        this.returns.clear();
        this.stream = {};
        this.air?.clear();
        for (const trail of this.trails) trail.air = trail.carry = 0;
      }
      this.density = density;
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

    // These are foam decals in the existing atlas, never additional waves.
    // They remain visible while the craft is drifting with the current.
    currents(water, focus) {
      this.eddyCount = this.bubbleCount = 0;
      if (!water?.zones || !focus) return;
      for (const zone of water.zones) {
        if (!zone.vortex || !(zone.radius > 0)) continue;
        const dx = zone.x - focus.x, dz = zone.z - focus.z;
        const radius = Math.min(zone.radius, zone.halfWidth || Infinity, zone.halfLength || Infinity);
        if (dx * dx + dz * dz > (radius + 68) ** 2) continue;
        const a = this.eddies[this.eddyCount++];
        a.x = zone.x;
        a.z = zone.z;
        a.radius = radius;
        a.strength = .84 * clamp(Math.abs(zone.vortex) / 4);
        // The middle spiral follows the angular speed at the vortex core.
        a.speed = zone.vortex / (zone.core || radius * .33);
        if (this.eddyCount === MAX_EDDIES) break;
      }
    }

    submersion(b, trail, t, dt, hit) {
      const m = b.body ?? b.railState;
      if (!m) return;
      const nose = m.noseWet || 0, stern = m.sternWet || 0;
      const port = m.portWet || 0, starboard = m.starboardWet || 0;
      const depth = Math.max(hit, clamp((Math.max(nose, stern, port, starboard) - .36) / .64));
      if (!depth || this.bubbleCount >= this.bubbles.length) return;
      const a = this.bubbles[this.bubbleCount++];
      const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
      const along = (nose - stern) * (b.body?.arm ?? b.patch?.arm ?? 1);
      const across = (starboard - port) * (b.body?.rail ?? b.patch?.rail ?? .5);
      a.x = b.x + fx * along - fz * across;
      a.z = b.z + fz * along + fx * across;
      a.radius = 1.31 + 1.12 * depth;
      a.strength = depth * (.62 + .38 * (b.surface?.aeration || 0));
      // Vary the strength with depth but keep the phase continuous, even
      // when the bow resurfaces several minutes into a race or replay.
      a.speed = 5.3 + .24 * b.id;
      const density = this.density * (b.id === this.focus ? 1 : .24);
      this.air ??= new SeaRace.Subsurface();
      this.air.emit(b, trail, t, dt, depth, hit, density);
    }

    // The thin layer of aerated water stays with the immersed torso.
    // Read only recorded coordinates so it also follows a backwards seek.
    swimmer(b, t, weather) {
      if (this.bubbleCount >= this.bubbles.length) return;
      const level = SeaRace.weather.height(b.fallX, b.fallZ, t, b.water ?? weather.wave);
      const wet = clamp((level - b.fallY + .15) / .32);
      if (!wet) return;
      const a = this.bubbles[this.bubbleCount++];
      a.x = b.fallX;
      a.z = b.fallZ;
      a.radius = .65 + .45 * wet;
      a.strength = .62 * wet;
      a.speed = 5.6 + .27 * b.id;
    }

    waterEffects(stream, t) {
      if (this.effectStream !== stream) {
        this.effectStream = stream;
        this.nextEffect = 0;
      }
      this.nextEffect = Math.max(this.nextEffect, stream.first);
      while (this.nextEffect < stream.count) {
        const event = stream.at(this.nextEffect);
        if (event.t > t + .00003) break;
        this.nextEffect++;
        if (t - event.t > 1.4) continue;
        if (event.kind === "splash") this.riderBurst(event, -1, event.t);
        else this.impacts.ripple(event, event.t);
      }
    }

    update(racers, t, dt, weather) {
      const config = racers[0]?.water?.config;
      const deposit = this.foamFilm?.begin(t);
      const wetness = this.foamFilm?.wetness;
      const sample = wetness?.begin(t, weather);
      this.currents(racers[0]?.water, racers[this.focus]);
      this.foamLife = clamp(config?.wave_foam_lifetime ?? TRACK_LIFE, .001, TRACK_LIFE * 4);
      this.impacts.trim(t);
      this.air?.trim(t);
      const effects = racers[0]?.water?.effects;
      if (effects) this.waterEffects(effects, t);
      for (const b of racers) {
        const trail = this.trails[b.id];
        if (SeaRace.pacing.hasSwimmer(b)) this.swimmer(b, t, weather);
        if (b.riderSplash) this.riderBurst(b.riderSplash, b.id, t);
        const list = trail.samples;
        // Old samples become free slots. The current head can be newer
        // than the last retained trail sample and has its own slot.
        const previous = trail.head;
        const retained = previous && list[list.length - 1] === previous;
        while (list.length && t - list[0].t > this.foamLife) {
          const old = list.shift();
          if (old !== previous) trail.free.push(old);
        }
        // Until contact, no foam can be emitted from the airborne keel.
        const airborne = b.jump > 0 || !!b.onRamp || b.deck > 0.094;
        const landed = !airborne && trail.wasFlying && b.impact > 0.001;
        const cut = previous && Math.hypot(previous.x - b.x, previous.z - b.z) > 5;
        const wet = b.body?.depth !== 0 || landed;
        const collision = b.body?.hitTime > 0 ? clamp(b.body.collisionImpulse * b.body.inverse * .12) : 0;
        const slam = b.body?.slamForce > 0 ? clamp(b.body.slamForce * b.body.inverse / b.body.gravity)
          : b.railState?.slam ?? 0;
        if (wet && !airborne && b.finishTime == null)
          this.submersion(b, trail, t, dt, landed ? clamp(b.impact) : 0);
        else trail.air = 0;
        const active = b.finishTime == null && !airborne && wet &&
          ((b.flowSpeed ?? b.speed) > 1.6 || b.jetOutput > .1 || b.brakeSpray > .02 || landed || collision || slam);
        const point = active && SeaRace.weather.contact(b, t, b.water ?? weather.wave, cut ? null : previous,
          trail.free.pop() ?? { pose: {}, port: {}, starboard: {} });
        if (previous && (!retained || !list.length)) trail.free.push(previous);
        if (point) {
          loading(b, point, config, slam, collision);
          point.froth = point.power * (point.wake + .46 * point.braking) * (1 + point.churn);
          point.turboPressure = SeaRace.turboSpray?.load(b, point) ?? 0;
          if (landed) this.burst(b, t, b.entry?.y ?? point.pose.surface, point.spray);
        }
        if (wetness && (landed || b.riderSplash))
          wetness.splash(b.id, landed ? clamp(b.impact) : 0, !!b.riderSplash);
        if (sample) wetness.record(b, point, wet && !airborne);
        trail.wasFlying = b.jump > 0;
        if (!point || !point.power) {
          if (point) trail.free.push(point);
          if (previous) trail.segment++;
          trail.head = null;
          trail.carry = 0;
          continue;
        }
        if (cut) trail.segment++;
        point.segment = trail.segment;
        if (deposit) this.foamFilm.record(b, point, weather);
        trail.head = point;
        const prev = list[list.length - 1];
        if (!prev || point.segment !== prev.segment || t - prev.t >= Math.max(.024, this.foamLife / (MAX_SAMPLES - 1))) {
          if (list.length === MAX_SAMPLES) trail.free.push(list.shift());
          list.push(point);
        }
        const baseRate = b.id === this.focus ? 6300 : 960;
        const rate = clamp(point.spray * (1 + point.churn), 0, 2.5);
        trail.carry += baseRate * this.density * rate * dt * point.power * (1 + .28 * Math.abs(point.slide));
        const n = Math.floor(trail.carry);
        trail.carry -= n;
        if (!n) continue;
        const jet = this.outlets(trail, b, point.pose);
        const first = this.emitted;
        for (let i = 0; i < n; i++) {
          const timeOffset = this.random() * dt;
          if (point.braking && this.random() < .52 * point.braking)
            this.redirect(b, point, timeOffset, jet);
          else if (this.random() < (0.16 + 0.1 * (b.turbo || 0)) * point.drive)
            this.jet(b, point, timeOffset, jet);
          // Split the current budget. The particle rate and ring stay fixed.
          else if (point.turboPressure && this.random() < .68 * point.turboPressure)
            SeaRace.turboSpray.emit(this, point, timeOffset, weather);
          else this.fan(point, timeOffset);
        }
        if (b.id === this.focus) this.returns.fan(this, first, point);
      }
      if (this.returns.count) this.returns.update(this, t, weather, racers[0]?.water);
    }

    outlets(trail, b, pose) {
      const id = b.vehicle || 0;
      const mount = (trail.mount ??= SeaRace.jetMount?.(id, b.pump) || {
        separation: id % 3 === 2 ? 0.094 : 0,
        y: 0.017,
        z: -1.715,
      });
      const { roll, pitch, y } = pose;
      const nozzle = (point, output) => {
        const lift = point.y * Math.cos(pitch) - point.z * Math.sin(pitch);
        output.y = y + lift * Math.cos(roll);
        output.z = point.y * Math.sin(pitch) + point.z * Math.cos(pitch);
        output.x = lift * Math.sin(roll);
        output.separation = point.separation;
        output.bank = Math.sin(roll);
        return output;
      };
      const jet = nozzle(mount, trail.jet);
      jet.auxiliary = mount.auxiliary ? nozzle(mount.auxiliary, trail.auxiliary) : null;
      return jet;
    }

    // The bucket splits the stream into two forward, outboard jets.
    // Bow spray follows rail immersion and leaves with the moving hull.
    redirect(b, p, offset, jet) {
      const rnd = this.random, { fx, fz, braking } = p;
      const side = rnd() < .5 ? -1 : 1;
      const bow = rnd() < .46 * (b.brakeBow || 0);
      const rail = side === 1 ? p.starboard : p.port;
      const z = bow ? p.arm * (.78 + rnd()*.38) : jet.z + rnd()*.14;
      const x = side * (bow ? p.radius : .16 + rnd()*.22);
      const out = side*(2.1 + 4.7*rnd())*braking - (b.nozzle || 0)*2;
      const along = bow ? 1.8*rnd() : (4 + 8*rnd())*braking;
      const up = (.63 + rnd()*(bow ? 4.9 : 2.8))*Math.sqrt(braking);
      this.spawn(p.x + fx*z - fz*x - p.vx*offset, (bow ? rail.bow : rail.stern) + .05,
        p.z + fz*z + fx*x - p.vz*offset, p.t-offset,
        .8*p.vx + fx*along - fz*out, up, .8*p.vz + fz*along + fx*out,
        .11 + .105*up, .026 + .054*rnd(), bow ? 0 : 2, .4 + .31*braking);
    }

    jet(b, point, offset, jet) {
      const rnd = this.random;
      const { fx, fz, power, drive } = point;
      const t = point.t - offset;
      const turbo = b.turbo || 0;
      // The jet remains narrow at the nozzle, aerates quickly downstream,
      // then breaks up. Twin impellers feed two separate outlets.
      if (jet.auxiliary && rnd() < 0.52) jet = jet.auxiliary;
      const twin = jet.separation > 0;
      const outlet = twin ? (rnd() < 0.5 ? -jet.separation : jet.separation) : 0;
      const lateral = jet.x + outlet + (rnd() - 0.5) * (twin ? 0.051 : 0.082);
      const distance = jet.z - rnd() * 0.085;
      const x = b.x + fx * distance - fz * lateral - b.vx * offset;
      const z = b.z + fz * distance + fx * lateral - b.vz * offset;
      const deflect = b.nozzle ?? 0;
      const back = (6.7 + 5.6 * power + rnd() * 6.2 + 9.7 * turbo) * (0.17 + 0.83 * drive);
      const plume = power * (0.81 + 0.35 * turbo);
      const outward = (rnd() - 0.5) * 5.3 * plume + outlet * 2.7 + Math.sin(deflect) * back;
      const up = 0.21 + rnd() * 1.97 * plume + 0.34 * turbo;
      this.spawn(
        x,
        jet.y - outlet * jet.bank + 0.018 + (rnd() - 0.5) * 0.081,
        z,
        t,
        -fx * back - fz * outward,
        up,
        -fz * back + fx * outward,
        0.062 + 0.048 * rnd() + 0.024 * turbo,
        (0.042 + rnd() * 0.057) * (twin ? 0.86 : 1),
        2,
        0.32 + 0.26 * turbo,
      );
    }

    fan(p, offset) {
      const rnd = this.random;
      const { fx, fz, slide, port, starboard } = p;
      const side = rnd() * (port.load + starboard.load) < starboard.load ? 1 : -1;
      const rail = side === 1 ? starboard : port;
      const outside = Math.max(0, side * slide);
      // Divert a fraction of the existing budget to the fine plume. It
      // separates along the stern edges and decelerates into the wind.
      if (p.aerosol && rnd() < .105 * p.aerosol) {
        const along = -p.arm * (.55 + .72 * rnd());
        const across = side * (p.radius + .21 * rnd());
        const spread = side * (3.4 + 5.6 * rnd() + 2.8 * outside);
        const carry = .26 + .32 * rnd();
        this.spawn(
          p.x + fx * along - fz * across - p.vx * offset, rail.stern + .06,
          p.z + fz * along + fx * across - p.vz * offset, p.t - offset,
          mix(p.currentX, p.vx, carry) - fz * spread, 3.3 + 4.7 * rnd() + .38 * p.rise,
          mix(p.currentZ, p.vz, carry) + fx * spread, .54 + .46 * rnd(),
          .087 + .102 * rnd(), 3, .075 + .056 * rnd(),
        );
        return;
      }
      const fraction = rnd();
      const u = fraction - p.bias * fraction * (1 - fraction);
      const along = p.arm * (1 - 2 * u);
      const across = side * (p.radius + 0.088 * rnd());
      const x = p.x + fx * along - fz * across - p.vx * offset;
      const z = p.z + fz * along + fx * across - p.vz * offset;
      const surface = mix(rail.bow, rail.stern, u);
      const mist = rnd() < 0.28 + outside * 0.07;
      const pressure = Math.sqrt(p.power * rail.load * (1 + p.churn) * (1 + (1 - 2 * u) * p.bias));
      const jet = (0.65 + 0.35 * Math.sin(Math.PI * u)) * pressure;
      // The outer fan carries more transverse momentum than the mist
      // streaming aft. It must clear the hull even while sliding sideways.
      const outward = side * ((2.2 + rnd() * 5.3 + outside * 3.6) * jet + 2.7 * outside);
      const forward = 0.62 - 0.24 * u + 0.17 * rnd();
      const up = (0.74 + rnd() ** 1.54 * 5.3 + outside * 1.98) * jet;
      const lifetime = Math.min(0.95, 2 * up / spray.gravity) * (0.51 + 0.49 * rnd());
      const radius = mist ? 0.039 + rnd() * 0.065 : 0.006 + rnd() ** 2 * 0.024;
      this.spawn(
        x, surface + 0.024 + 0.066 * rnd(), z, p.t - offset,
        p.vx * forward + p.currentX * (1 - forward) - fz * outward + p.nx * up,
        Math.max(.1, up + .48 * p.rise),
        p.vz * forward + p.currentZ * (1 - forward) + fx * outward + p.nz * up,
        lifetime, radius, mist ? 1 : 0, mist ? 0.22 : 0.86,
      );
    }

    // The rider can hit water several metres from the craft. The event is
    // recorded at the entering joint, independently of the hull's wake.
    riderBurst(hit, id, t) {
      const rnd = random((Math.round(t * 120) * 15191 + id * 8153 + 37) >>> 0);
      const stroke = hit.kind === "stroke", surface = hit.kind === "surface";
      const gain = hit.gain;
      const count = stroke ? 155 : surface ? 240 : 750;
      const plume = stroke || surface ? gain : Math.sqrt(gain);
      const n = Math.round(count * this.density * plume * (id === this.focus ? 1 : .26));
      const speed = Math.hypot(hit.vx, hit.vz);
      const fx = speed ? hit.vx / speed : 0, fz = speed ? hit.vz / speed : 1;
      const travel = clamp(speed / 11);
      const lift = clamp((hit.normal ?? 0) / 7);
      this.impacts.ripple(hit, t);
      for (let i = 0; i < n; i++) {
        // A low fan follows a glancing strike. A steeper entry raises a
        // broken crown of drops with fine spray just above its rim.
        const mist = !stroke && !surface && rnd() < .38 * plume;
        const angle = TAU * rnd(), x = Math.sin(angle), z = Math.cos(angle);
        const fan = 1 + travel * Math.abs(x) * .76;
        const radial = (.42 + 2.45 * rnd()) * plume;
        const across = radial * x * fan;
        const along = radial * z + speed * (.1 + .21 * rnd());
        const up = stroke ? .37 + 1.18 * rnd() : surface ? .56 + 1.66 * rnd()
          : .58 + (2.1 + 3.42 * lift) * plume * (.22 + .78 * rnd());
        const width = stroke ? .055 : .09 + .14 * gain;
        const radius = (.009 + .026 * rnd()) * (mist ? 3.35 : stroke ? .62 : 1);
        this.spawn(hit.x + width * (x * fz + z * fx), hit.y + .034,
          hit.z + width * (z * fz - x * fx), t + rnd() * (stroke ? .018 : .056),
          (hit.currentX ?? 0) + fz * across + fx * along, up,
          (hit.currentZ ?? 0) + fz * along - fx * across,
          .12 + .114 * up, radius, mist ? 1 : 0, mist ? .28 : .84, rnd());
      }
    }

    burst(b, t, surface, gain = 1) {
      const hit = this.impacts.record(b, t, surface, gain);
      const first = this.emitted;
      // Reconstruct the same individual crests and large drops after a seek,
      // regardless of the number of earlier samples in the replay buffer.
      const rnd = random((Math.round(t * 120) * 15191 + 914971 + b.id * 8153) >>> 0);
      const count = Math.floor((b.id === this.focus ? 4370 : 780) * (0.39 + 0.61 * b.impact) *
        this.density * clamp(gain, 0, 1.5));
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
          hit.x + x * 0.61 + ahead * fx + b.vx * delay * 0.91,
          surface + 0.046,
          hit.z + z * 0.61 + ahead * fz + b.vz * delay * 0.91,
          t + delay,
          b.vx * (spray ? 0.45 : 0.24) + x * outward * load + dx * 2.7 + hit.nx * up,
          up * (0.79 + 0.18 * load),
          b.vz * (spray ? 0.45 : 0.24) + z * outward * load + dz * 2.7 + hit.nz * up,
          0.213 + 0.075 * up,
          mist ? 0.053 + rnd() * 0.129 : 0.009 + rnd() ** 1.5 * 0.029,
          mist ? 1 : 0,
          mist ? 0.234 : 0.94,
          rnd(),
        );
      }
      if (b.id === this.focus) this.returns.burst(this, first, hit);
    }

    // One pair of vertices per recorded position. The GPU rasterizes each
    // ribbon into a local foam + turbulence map for the sea surface.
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
          const width = spray.width(sample, age);
          const half = width + 1.85 + 2.36 * age;
          const x = sample.x + sample.currentX * age - sample.fx * .52;
          const z = sample.z + sample.currentZ * age - sample.fz * .52;
          for (const side of [-1, 1]) {
            const lateral = side * half;
            let at = count++ * RIBBON_FLOATS;
            this.ribbon[at++] = x - lateral * sample.tz;
            this.ribbon[at++] = z + lateral * sample.tx;
            this.ribbon[at++] = lateral;
            this.ribbon[at++] = age;
            this.ribbon[at++] = sample.froth;
            this.ribbon[at++] = sample.slide;
            this.ribbon[at++] = sample.t;
            this.ribbon[at] = width;
          }
        }
        if (count - start >= 4) emit(start, count - start);
      }
      count = this.impacts.paint(t, this.ribbon, count, emit);
      for (let j = 0; j < this.eddyCount + this.bubbleCount; j++) {
        const swirl = j < this.eddyCount;
        const a = swirl ? this.eddies[j] : this.bubbles[j - this.eddyCount];
        const base = count;
        for (let v = -1; v <= 1; v += 2) for (let u = -1; u <= 1; u += 2) {
          let k = count++ * RIBBON_FLOATS;
          this.ribbon[k++] = a.x + u * a.radius;
          this.ribbon[k++] = a.z + v * a.radius;
          this.ribbon[k++] = u;
          this.ribbon[k++] = v;
          this.ribbon[k++] = a.strength;
          this.ribbon[k++] = Math.sign(a.speed);
          this.ribbon[k++] = a.speed * t;
          this.ribbon[k] = swirl ? -2 : -3;
        }
        emit(base, 4);
      }
      return count;
    }
  }
  return WakeSystem;
})();
