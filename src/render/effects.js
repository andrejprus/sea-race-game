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
      this.lens = new SeaRace.Lens();
      this.drops = this.lens.film.drops;
      this.pool = this.lens.film.pool;
      this.resetSpray();
    }
    resetSpray() {
      this.nextSpray = this.nextFan = 0;
      this.turnSide = 0;
      this.braking = false;
    }
    clear() {
      this.hullSplash.reset();
      this.clearLens();
    }
    clearLens() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.lens.film.reset();
      this.resetSpray();
      this.active = false;
    }
    spray(s, impact) {
      if (!(impact > 0) || s.profile.settings.reduced || s.profile.settings.lensDrops === false) return;
      if (s.config) this.lens.film.course(s.config);
      const m = s.player?.body;
      const gain = s.race?.water?.config.wave_spray_intensity ?? 1;
      this.addDrops(s.clock, Math.sqrt(impact) * gain, (m?.starboardWet || 0) - (m?.portWet || 0));
    }
    addDrops(time, impact, side, source) {
      this.lens.film.emit(time, impact, side, source);
    }
    contactSpray(b, frame) {
      const m = b?.body, t = frame.t;
      if (!m || frame.reduceMotion || frame.previewCamera || frame.countdown > 0 ||
          b.fallen || b.jump || b.onRamp || b.deck || !(m.depth > .03)) {
        this.turnSide = 0;
        this.braking = false;
        return;
      }
      const gain = frame.water?.config?.wave_spray_intensity ?? 1;
      const speed = b.flowSpeed ?? b.speed;
      const spray = clamp((speed - 6) / 21);
      // Match the wake's signed slide and yaw contribution, including
      // countersteering. The brake bucket throws water to both sides.
      const turn = clamp((b.yawRate || 0) * speed / 32, -1, 1);
      const slide = clamp((b.slip || 0) / 10, -1, 1) + .32 * turn;
      const flow = clamp((speed - 4) / 8);
      const corner = flow * (b.cornerSpray || 0);
      const brake = flow * clamp((b.brakeSpray || 0) + .2 * (b.brakeBow || 0));
      // Trigger on entry, then wait for the load to ease or change sides.
      if (corner < .14 || Math.abs(slide) < .1) this.turnSide = 0;
      if (brake < .18) this.braking = false;
      if (t >= this.nextFan && brake > .4 && !this.braking) {
        this.braking = true;
        this.addDrops(t, gain * (.12 + .1 * brake), 0, "brake");
        this.nextFan = this.nextSpray = t + .45;
      } else if (t >= this.nextFan && !this.braking && corner > .3 && Math.abs(slide) > .25 &&
                 this.turnSide !== Math.sign(slide)) {
        this.turnSide = Math.sign(slide);
        this.addDrops(t, gain * (.09 + .08 * corner), this.turnSide, "turn");
        this.nextFan = this.nextSpray = t + .35;
      } else if (t >= this.nextSpray) {
        const dip = clamp((m.noseWet || 0) - (m.sternWet || 0));
        if (spray > .12 || dip > .38) {
          const side = (m.starboardWet || 0) - (m.portWet || 0);
          this.addDrops(t, gain * (spray * (.07 + .1 * (b.drift || 0)) + .14 * dip), side, "mist");
          this.nextSpray = t + .78 - .38 * Math.max(spray, dip);
        }
      }
    }
    // One transfer from the game surface. Successive doubling blends an
    // exposure of 16–64 radial samples in four to six passes. Accumulate
    // before applying the mask so the HUD and racing line stay sharp.
    sideBlur(scene, width, height, strength, quality) {
      const small = quality === "lite" || quality === "low";
      const ratio = Math.min(1, Math.sqrt((small ? 160000 : 480000) / (width * height)));
      const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
      const layer = this.exposure ??= document.createElement("canvas");
      if (layer.width !== w || layer.height !== h || !this.edgeMask) {
        layer.width = w;
        layer.height = h;
        const mask = this.edgeMask = layer.getContext("2d").createLinearGradient(0, 0, w, 0);
        for (const [x, a] of [[0, 1], [.075, .98], [.17, .78], [.25, .26], [.33, 0]]) {
          mask.addColorStop(x, "rgba(0,0,0," + a + ")");
          mask.addColorStop(1 - x, "rgba(0,0,0," + a + ")");
        }
      }
      const g = layer.getContext("2d");
      g.globalCompositeOperation = "copy";
      g.drawImage(scene, 0, 0, w, h);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = .5;
      const passes = small ? 4 : quality === "medium" ? 5 : 6;
      let scale = (1 + .31 * strength) ** (1 / ((1 << passes) - 1));
      for (let i = 0; i < passes; i++) {
        const dx = (1 - scale) * w * .5, dy = (1 - scale) * h * .44;
        g.drawImage(layer, dx, dy, w * scale, h * scale);
        scale *= scale;
      }
      g.globalCompositeOperation = "destination-in";
      g.globalAlpha = smooth(clamp(strength * 1.48));
      g.fillStyle = this.edgeMask;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
      this.ctx.drawImage(layer, 0, 0, width, height);
    }
    draw(frame, celebrate = 0, camera, scene, refraction = this.canvasRefraction) {
      if (camera?.underwater) {
        if (this.active || this.drops.length) this.clearLens();
        return;
      }
      const ctx = this.ctx,
        w = frame.weather,
        t = frame.t,
        motion = !frame.reduceMotion;
      const b = frame.mode === "race" ? frame.racers[0] : null;
      const glass = motion && frame.lensDrops !== false;
      if (glass && (b || w.rain)) this.lens.film.course(frame);
      const fast = b ? clamp((b.speed - 18) / 24) : 0;
      const boost = b ? fast * (.28 + .72 * b.turbo) : 0;
      const rider = b || (frame.mode === "reel" ? frame.racers[frame.follow ?? 0] : null);
      const thrust = rider && !rider.fallen ? (rider.turbo || 0) * (.35 + .65 * clamp(rider.speed / 19)) : 0;
      const blur = scene && motion ? Math.max(fast * .42 * (frame.motionBlur || 0),
        thrust * (frame.turboBlur ?? .85)) : 0;
      const burst = this.hullSplash.sample(b, frame);
      if (!glass) {
        if (this.drops.length) this.clearLens();
      } else if (burst > 0) {
        this.addDrops(t - .05, burst, this.hullSplash.side);
        this.nextFan = t + .18;
        this.nextSpray = t + .65;
      } else this.contactSpray(b, frame);
      if (
        frame.mode === "garage" ||
        !motion ||
        (!w.rain && !w.snow && boost < 0.17 && !blur && !this.drops.length && !celebrate)
      ) {
        if (this.active || this.drops.length) this.clearLens();
        return;
      }
      // Keep the HUD at native resolution. Only the translucent weather
      // layer shrinks, and its droplets need no second copy of the scene.
      const lite = frame.quality === "lite";
      const ratio = lite ? Math.min(1, Math.sqrt(320000 / (innerWidth * innerHeight))) : 1;
      const c = this.canvas,
        W = Math.max(1, Math.round(innerWidth * ratio)),
        H = Math.max(1, Math.round(innerHeight * ratio));
      if (c.width !== W || c.height !== H) {
        c.width = W;
        c.height = H;
      }
      if (this.active) ctx.clearRect(0, 0, W, H);
      this.active = true;
      if (blur > .003) this.sideBlur(scene, W, H, blur, frame.quality);
      this.canvasRefraction.scene = lite ? null : scene;
      if (w.rain || w.snow) this.precipitation.draw(ctx, frame, camera);
      if (boost >= 0.17) {
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = `rgba(204,255,255,${0.23 * boost})`;
        ctx.beginPath();
        for (let i = 0; i < 58; i++) {
          const p = this.bits[i];
          const radius = 0.32 + ((t * (1 + p.speed) + p.x) % 1) * 0.34;
          if (Math.abs(Math.cos(p.phase)) * radius < .22) continue;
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
      if (glass && (this.drops.length || w.rain)) this.lens.paint(ctx, frame, camera, lite ? this.canvasRefraction : refraction);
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
