"use strict";

SeaRace.Effects = (() => {
  const { random, clamp, TAU } = SeaRace.math;
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => x * x * (3 - 2 * x);
  class Effects {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.rnd = random(9325);
      this.precipitation = new SeaRace.Precipitation();
      this.hullSplash = new SeaRace.HullSplash();
      this.canvasRefraction = new SeaRace.Refraction();
      const r = this.rnd;
      this.bits = Array.from({ length: 350 }, () => ({
        x: r(),
        y: r(),
        phase: TAU * r(),
        speed: r(),
        radius: r(),
      }));
      this.drops = [];
      this.pool = Array.from({ length: 46 }, () => ({}));
      this.nextSpray = 0;
    }
    clear() {
      this.hullSplash.reset();
      this.clearLens();
    }
    clearLens() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      while (this.drops.length) this.pool.push(this.drops.pop());
      this.nextSpray = 0;
      this.active = false;
    }
    spray(s, impact) {
      if (!(impact > 0) || s.profile.settings.reduced) return;
      const m = s.player?.body;
      const gain = s.race?.water?.config.wave_spray_intensity ?? 1;
      this.addDrops(s.clock, Math.sqrt(impact) * gain, (m?.starboardWet || 0) - (m?.portWet || 0));
    }
    addDrops(time, impact, side = 0, mist = false) {
      const r = this.rnd;
      // Keep space for a landing even during a long powerslide.
      const count = Math.min(Math.ceil(46 * impact), mist ? 18 - this.drops.length : this.pool.length);
      let x, y, direction;
      for (let i = 0; i < count; i++) {
        // A splash breaks into a heavy bead and a fan of finer droplets.
        const head = i % 4 === 0;
        if (head) {
          if (i === 4 && Math.abs(side) < .3) direction = -direction;
          else direction = r() < .5 - .36 * side ? -1 : 1;
          // A fan crosses the sightline as well as both sides of the lens.
          const center = mist ? r() < .4 : i % 12 === 8 || (count < 9 && i === 0);
          x = .5 + direction * (center ? r() * .145 : .15 + r() * .28);
          y = center ? .31 + r() * .23 : .16 + r() * .5;
        }
        const d = this.pool.pop();
        const weight = head ? .38 + .42 * clamp(impact) + .2 * r() : .32 * r() ** 2;
        d.r = .003 + .024 * weight;
        d.x = head ? x : x + (r() - .5) * .10;
        d.y = head ? y : y + (r() - .6) * .19;
        d.kick = direction * (.4 + r());
        d.hold = .32 + r() * .68;
        d.life = 2.8 + 1.65 * weight + 1.55 * r();
        d.slide = .06 + .2 * weight + .045 * r();
        d.bend = (r() - .5) * 1.5;
        d.t = time;
        this.drops.push(d);
      }
    }
    drawDrops(ctx, t, W, H) {
      const size = clamp(Math.min(H, W), 390, 1100);
      const compact = H < 520 && W > H;
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i],
          age = t - d.t;
        if (age >= d.life || age < -.09) {
          this.pool.push(d);
          this.drops[i] = this.drops[this.drops.length - 1];
          this.drops.pop();
          continue;
        }
        // Evaluate from race time so pauses and changes in FPS cannot move the film.
        const kick = clamp(1 - age / .16) ** 3;
        const run = clamp((age - d.hold) / (d.life - d.hold));
        const travel = run * run * (2 - run);
        const fade = smooth(clamp((1 - age / d.life) / .52));
        const radius = d.r * size * (.64 + .36 * fade);
        // On short landscape screens the map and speedometer occupy both edges.
        const u = compact ? mix(.5, d.x, .68) : d.x;
        const x = u * W + radius * (d.bend * travel - d.kick * kick);
        const y = (d.y + travel * d.slide) * H + kick * radius * 2;
        const stretch = 1 + .68 * kick + .42 * smooth(clamp(run * 5)) * fade;
        ctx.globalAlpha = clamp(age * 22) * fade;
        if (d.r > .01 && travel > 0) {
          const neck = radius * stretch * .83;
          const length = Math.min(travel * d.slide * H - neck, 5 * radius);
          this.precipitation.trail(ctx, x, y - neck, radius, length, d.bend);
        }
        this.precipitation.bead(ctx, x, y, radius, stretch);
      }
      ctx.globalAlpha = 1;
    }
    draw(frame, celebrate = 0, camera, scene, refraction = this.canvasRefraction) {
      const ctx = this.ctx,
        w = frame.weather,
        t = frame.t,
        motion = !frame.reduceMotion;
      const b = frame.mode === "race" ? frame.racers[0] : null;
      const fast = b ? clamp((b.speed - 18) / 24) : 0;
      const boost = b ? fast * (.28 + .72 * b.turbo) : 0;
      const blur = scene && motion ? fast * (frame.motionBlur || 0) : 0;
      const burst = this.hullSplash.sample(b, frame);
      if (burst > 0) {
        // A hard landing can fill the lens before the bow rises. Replace
        // only a few fine beads, keeping the large running drops intact.
        for (let i = this.drops.length - 1; i >= 0 && this.pool.length < 8; i--) {
          if (this.drops[i].r >= .01) continue;
          this.pool.push(this.drops[i]);
          this.drops[i] = this.drops[this.drops.length - 1];
          this.drops.pop();
        }
        this.addDrops(t - .05, burst, this.hullSplash.side);
        this.nextSpray = t + .65;
      } else if (motion && b && !b.jump && !b.deck && b.body?.depth > .03 && t >= this.nextSpray) {
        const m = b.body;
        const dip = clamp((m.noseWet || 0) - (m.sternWet || 0));
        const side = (m.starboardWet || 0) - (m.portWet || 0);
        const spray = clamp(((b.flowSpeed ?? b.speed) - 6) / 21);
        if (spray > .12 || dip > .38) {
          const gain = frame.water?.config.wave_spray_intensity ?? 1;
          this.addDrops(t, gain * (spray * (.07 + .1 * (b.drift || 0)) + .14 * dip), side, true);
          this.nextSpray = t + .78 - .38 * Math.max(spray, dip);
        }
      }
      if (
        frame.mode === "garage" ||
        !motion ||
        (!w.rain && !w.snow && boost < 0.17 && !blur && !this.drops.length && !celebrate)
      ) {
        if (this.active || this.drops.length) this.clearLens();
        return;
      }
      const c = this.canvas,
        W = innerWidth,
        H = innerHeight;
      if (c.width !== W || c.height !== H) {
        c.width = W;
        c.height = H;
      }
      if (this.active) ctx.clearRect(0, 0, W, H);
      this.active = true;
      if (blur > 0) {
        // Short radial exposure of the rendered scene along both edges.
        // Leave the central line, opponents ahead and the HUD untouched.
        ctx.save();
        ctx.beginPath();
        ctx.rect(0,0,W*.24,H);
        ctx.rect(W*.76,0,W*.24,H);
        ctx.clip();
        const n = frame.quality === "low" ? 1 : 3;
        ctx.globalAlpha = .46 * blur / n;
        for (let j = 1; j <= n; j++) {
          const a = .014 * blur * j / n;
          ctx.drawImage(scene,-W*a,-H*a,W*(1+2*a),H*(1+2*a));
        }
        ctx.restore();
      }
      this.canvasRefraction.scene = scene;
      this.precipitation.refraction = refraction;
      if (w.rain || w.snow) this.precipitation.draw(ctx, frame, camera);
      if (boost >= 0.17) {
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = `rgba(204,255,255,${0.23 * boost})`;
        ctx.beginPath();
        for (let i = 0; i < 58; i++) {
          const p = this.bits[i];
          const radius = 0.32 + ((t * (1 + p.speed) + p.x) % 1) * 0.34;
          const dx = Math.cos(p.phase) * W,
            dy = Math.sin(p.phase) * H;
          ctx.moveTo(0.5 * W + dx * radius, 0.5 * H + dy * radius);
          ctx.lineTo(
            0.5 * W + dx * (radius + 0.095 * p.speed),
            0.5 * H + dy * (radius + 0.095 * p.speed),
          );
        }
        ctx.stroke();
      }
      this.drawDrops(ctx, t, W, H);
      refraction.paint();
      if (celebrate > 0 && celebrate < 4) {
        const colors = ["#ffbc32", "#10ebde", "#ffffff", "#ff6409", "#4286ee"];
        ctx.globalAlpha = clamp(4 - celebrate);
        this.bits.forEach((v, i) => {
          const a = v.phase + celebrate * (4 + v.radius * 8);
          const x = v.x * W + Math.sin(a * 0.51) * 44;
          const y = H * (mix(-1.1, -0.01, v.y) + 0.11 * celebrate ** 2 * v.speed + 0.34 * celebrate);
          ctx.fillStyle = colors[i % 5];
          ctx.fillRect(x, y, Math.cos(a) * 11, Math.sin(a * 0.61) * 6);
        });
        ctx.globalAlpha = 1;
      }
    }
  }
  return Effects;
})();
