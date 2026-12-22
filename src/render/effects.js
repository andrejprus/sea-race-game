"use strict";

SeaRace.Effects = (() => {
  const { random, clamp, TAU } = SeaRace.math;
  const mix = (a, b, t) => a + (b - a) * t;
  class Effects {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.rnd = random(9325);
      const r = this.rnd;
      this.bits = Array.from({ length: 350 }, () => ({
        x: r(),
        y: r(),
        phase: TAU * r(),
        speed: r(),
        radius: r(),
      }));
      this.drops = [];
    }
    clear() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.drops.length = 0;
      this.active = false;
    }
    spray(s, impact) {
      if (!impact || s.profile.settings.reduced) return;
      const r = this.rnd;
      for (let i = 0; i < impact * 18 && this.drops.length < 46; i++) {
        this.drops.push({
          x: r() < 0.5 ? r() * 0.38 : 1 - r() * 0.38,
          y: r() * 0.65 + 0.16,
          r: 0.0015 + r() ** 3 * 0.012,
          life: 0.45 + r() * 1.04,
          t: s.clock,
        });
      }
    }
    draw(frame, celebrate = 0) {
      const ctx = this.ctx,
        w = frame.weather,
        t = frame.t,
        motion = !frame.reduceMotion;
      const boost = frame.mode === "race" ? frame.racers[0].turbo : 0;
      if (
        frame.mode === "garage" ||
        !motion ||
        (!w.rain && !w.snow && boost < 0.17 && !this.drops.length && !celebrate)
      ) {
        if (this.active) this.clear();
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
      if (w.rain || w.snow) {
        const rain = !!w.rain;
        ctx.strokeStyle = w.night ? "#bde6ff59" : "#ddf5ff82";
        ctx.lineWidth = 1;
        ctx.lineCap = "round";
        ctx.fillStyle = "#f1fbffba";
        ctx.beginPath();
        for (const p of this.bits) {
          const speed = (0.45 + p.speed) * (rain ? 1.57 : 0.14);
          const x =
            ((((p.x + t * 0.009 * w.windX + 0.012 * Math.sin(p.phase + t * 0.87)) % 1) + 1) % 1) * W;
          const y = ((p.y + t * speed) % 1) * H;
          ctx.moveTo(x, y);
          if (rain) ctx.lineTo(x - w.windX * 0.48, y - 10 - 13 * p.radius);
          else ctx.arc(x, y, 0.4 + 2.35 * p.radius, 0, TAU);
        }
        if (rain) ctx.stroke();
        else ctx.fill();
      }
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
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i],
          age = t - d.t;
        if (age >= d.life || age < -0.09) {
          this.drops.splice(i, 1);
          continue;
        }
        const x = d.x * W,
          y = (d.y + 0.04 * age * age) * H,
          r = d.r * H;
        ctx.globalAlpha = clamp(1 - age / d.life);
        const g = ctx.createRadialGradient(x - 0.26 * r, y - 0.46 * r, 0.17 * r, x, y, r);
        g.addColorStop(0, "#ffffffce");
        g.addColorStop(0.26, "#dcfcff28");
        g.addColorStop(0.86, "#01223833");
        g.addColorStop(1, "#eaffff73");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y, r, 1.14 * r, 0, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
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
