"use strict";

// LensFilm owns contacts and their history. Project once per frame, then hand
// the same deformed meniscus to the GPU or to the software renderer.
SeaRace.Lens = (() => {
  const { clamp, TAU, view, dot } = SeaRace.math;
  const smooth = x => x * x * (3 - 2 * x);

  function pin(ctx, x, y, r, slant, light) {
    ctx.beginPath();
    ctx.ellipse(x, y, .87 * r, 1.13 * r, slant, 0, TAU);
    ctx.fillStyle = "rgba(1,21,34,.5)";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + r * light * .33, y - .39 * r, r * .63, r * .44, slant, 0, TAU);
    ctx.fillStyle = "rgba(240,253,255,.97)";
    ctx.fill();
  }

  function runnel(ctx, d, x, y, scale, light) {
    const rain = d.source === "rain";
    const max = rain ? 9 : d.samples;
    if (max < 2 || d.dy * scale < d.h) return;
    const alpha = ctx.globalAlpha, limit = d.w * (4 + 5 * d.foot);
    let px = x, py = y, length = 0;
    ctx.lineCap = "round";
    for (let i = 1; i <= max; i++) {
      const k = (d.head - i * 2 + d.trace.length) % d.trace.length;
      const back = rain ? Math.min(limit, d.dy * scale) * i / max : 0;
      const qx = rain ? x - back * (d.dx / d.dy + .045 * Math.sin(i * .6 + d.phase))
        : x + (d.trace[k] - d.dx) * scale;
      const qy = rain ? y - back : y + (d.trace[k + 1] - d.dy) * scale;
      const len = Math.hypot(px - qx, py - qy);
      if (len < .27) continue;
      length += len;
      if (length > limit || qy > y) break;
      const fade = (1 - length / limit) * (1 - .86 * (i - 1) / max);
      if (y - qy > .79 * d.h) {
        const cut = clamp((py - y + .79 * d.h) / Math.max(.001, py - qy));
        px += cut * (qx - px);
        py += cut * (qy - py);
        const pool = Math.sin(d.phase + (qy - y + d.dy * scale) * .19);
        const half = .58 + d.w * fade * (.21 + .085 * pool);
        ctx.globalAlpha = alpha * fade * (.78 + .22 * pool);
        ctx.strokeStyle = "rgba(11,43,61,.19)";
        ctx.lineWidth = 2 * half;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(qx, qy);
        ctx.stroke();
        ctx.strokeStyle = "rgba(226,249,255,.47)";
        ctx.lineWidth = Math.max(.74, 1.15 * half);
        ctx.beginPath();
        ctx.moveTo(px + half * light, py);
        ctx.lineTo(qx + half * light, qy);
        ctx.stroke();
        if (d.foot > .31 && pool > .72) pin(ctx, qx, qy, half * .86, d.skew, light);
      }
      px = qx;
      py = qy;
    }
    ctx.globalAlpha = alpha;
  }

  function project(d, age, size) {
    // Surface tension rebounds after a hit. The heavier, moving end swells
    // as the rear contact line sticks to the glass.
    const impact = d.energy * Math.exp(-age * 9.4) + d.recoil;
    const bounce = impact * Math.cos(age * (27 + 16 * d.foot) + d.skew);
    const flow = clamp(Math.max(0, d.vy) * 5.6) * clamp(age * 5);
    const rain = d.source === "rain";
    const fade = smooth(clamp((1 - age / d.life) / (rain ? .26 : .4)));
    const shape = clamp(1 + .21 * d.edge + flow * (.28 + .58 * d.foot) - .54 * bounce, .54, 2.1);
    const radius = d.radius * size * (.64 + .36 * fade) * (1 + .26 * impact);
    d.w = radius / Math.sqrt(shape);
    d.h = d.w * shape;
    d.lean = clamp(.24 * d.skew + 2.55 * d.vx + d.curl * bounce, -.61, .61);
    d.bend = .245 * d.curl + .15 * bounce;
    d.pear = clamp(.025 + .19 * d.edge + (.13 + .24 * d.foot) * flow + .22 * bounce, -.24, .47);
    d.ridge = Math.max((Math.abs(d.pear) - .59) * .58, .24 * d.skew * d.curl + .17 * impact - .055 * flow);
    d.focus = .36 + .42 * d.foot + .17 * flow;
    d.alpha = clamp(age * 26) * fade * (rain ? .86 : d.source === "mist" ? .79 : .96);
  }

  return class Lens {
    constructor() {
      this.film = new SeaRace.LensFilm();
    }
    paint(ctx, frame, camera, optics) {
      const { width, height } = ctx.canvas;
      const { t, weather: w } = frame;
      const lite = frame.quality === "lite";
      const rider = frame.mode === "race" ? frame.racers[0] : null;
      const speed = clamp((rider?.flowSpeed ?? rider?.speed ?? 0) / 35);
      const side = camera?.eye ? view(camera.eye, camera.aim, camera.roll).side : null;
      const sun = side && w.sun ? dot(side, w.sun) : -.48;
      const wind = side ? (side[0] * (w.windX || 0) + side[2] * (w.windZ || 0)) / 85 : 0;
      const drift = clamp(wind + (camera?.roll || 0) - .023 * (rider?.slip || 0), -.6, .6);
      const compact = height < 520 && width > height;
      const size = clamp(Math.min(width, height), 360, 1100);
      const film = this.film;
      film.update(t, width, height, size, compact, speed, drift);
      optics.light(sun, w);
      ctx.save();
      const rain = camera ? clamp(w.rain || 0) * film.rain.length : 0;
      for (let i = 0; i < rain; i++) {
        const d = film.shower(i, t, wind);
        this.draw(ctx, optics, d, t - d.t, d.x * width, d.y * height, size, clamp(rain - i), lite);
      }
      for (const d of film.drops) {
        if (d.spent || d.t >= t) continue;
        const x = compact ? .5 + (d.x - .5) * .68 : d.x;
        this.draw(ctx, optics, d, t - d.t, x * width, d.y * height, size, 1, lite);
      }
      ctx.restore();
      optics.paint();
    }
    draw(ctx, optics, d, age, ox, oy, size, opacity, lite) {
      project(d, age, size);
      const x = ox + d.dx * size, y = oy + d.dy * size;
      if (d.alpha * opacity < .012 || y > ctx.canvas.height + d.h * 8) return;
      ctx.globalAlpha = d.alpha * opacity;
      const light = optics.sun;
      if (d.w <= 1.9) {
        pin(ctx, x, y, d.w, d.lean, light);
        return;
      }
      if (d.w > 3.2) runnel(ctx, d, x, y, size, light);
      optics.drop(ctx, x, y, d);
      if (lite || d.r < .005 || (d.source === "rain" && d.r < .009)) return;
      // Residual spray sticks near the initial contact, not to the sliding bead.
      const flash = clamp((1.68 + d.edge * .82 - age) * 1.67);
      if (flash > 0) {
        ctx.globalAlpha *= flash;
        const count = 1 + Math.floor(4 * d.energy);
        for (let i = 0; i < count; i++) {
          const a = d.phase + i * (1.42 + d.edge);
          const spread = d.r * size * (1.27 + .92 * i + .62 * clamp(age * 9));
          const radius = .72 + size * (.0007 + .0013 * (.5 + .5 * Math.sin(a + 5.3)));
          pin(ctx, ox + spread * Math.cos(a), oy + spread * Math.sin(a), radius, d.skew, light);
        }
      }
    }
  };
})();
