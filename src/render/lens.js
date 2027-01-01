"use strict";

// LensFilm owns contacts and their history. Project once per frame, then hand
// the same deformed meniscus to the GPU or to the software renderer.
SeaRace.Lens = (() => {
  const { clamp, TAU, view, dot } = SeaRace.math;
  const smooth = x => x * x * (3 - 2 * x);

  function pin(ctx, x, y, r, slant, light, stretch = 1.13) {
    ctx.beginPath();
    ctx.ellipse(x, y, r / stretch, stretch * r, slant, 0, TAU);
    ctx.fillStyle = "rgba(1,21,34,.5)";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + r * light * .31, y - .33 * r, r * .63, r * .44, slant, 0, TAU);
    ctx.fillStyle = "rgba(240,253,255,.97)";
    ctx.fill();
  }

  // Resample the actual path on the glass. The top of each section is
  // measured from the current centre in radii, independent of resolution.
  // Rain is analytic so seeking a replay needs no history.
  function tracePath(d, size) {
    d.reach = 0;
    const rain = d.source === "rain";
    if (d.w <= 3.2 || (!rain && d.samples < 2)) return;
    const tail = d.trace, sx = size / d.w, sy = size / d.h;
    const limit = (4 + 5 * d.foot) * d.w / d.h;
    let length = rain ? d.dy * sy : 0;
    if (!rain) {
      for (let i = 1; i <= d.samples; i++) {
        const k = (d.head - i * 2 + tail.length) % tail.length;
        const back = (d.dy - tail[k + 1]) * sy;
        if (back < length - .19 || Math.abs(d.dx - tail[k]) * sx > 3) break;
        length = Math.max(length, back);
        if (length >= limit) break;
      }
    }
    length = Math.min(length, limit);
    if (length <= .94) return;
    const path = d.path;
    d.reach = length - .56;
    d.thread = (.165 + .16 * d.foot + .46 / d.w) * smooth(clamp((length - .94) * 1.8));
    d.beadPhase = d.phase + d.dy * 5.2 / (d.r + .007);
    d.beadRate = d.h * 5.2 / (size * (d.r + .007));
    path[0] = -.56 * d.lean - .0264 * d.bend;
    let j = 0, x0 = 0, y0 = 0, x1 = 0, y1 = 0;
    for (let i = 1; i < path.length; i++) {
      const back = .56 + d.reach * i / (path.length - 1);
      if (rain) {
        const dy = Math.max(0, d.dy - back / sy);
        const run = Math.sqrt(dy / d.gravity);
        path[i] = (dy * (d.wind + .128 * Math.sin(d.phase + 3.4 * run)) - d.dx) * sx;
      } else {
        while (y1 < back && j < d.samples) {
          const k = (d.head - 2 * ++j + tail.length) % tail.length;
          const y = (d.dy - tail[k + 1]) * sy;
          if (y <= y1) continue;
          x0 = x1;
          y0 = y1;
          x1 = (tail[k] - d.dx) * sx;
          y1 = y;
        }
        path[i] = x0 + (x1 - x0) * clamp((back - y0) / Math.max(.001, y1 - y0));
      }
    }
  }

  function project(d, age, size) {
    // Surface tension rebounds after a hit. The heavier, moving end swells
    // as the rear contact line sticks to the glass.
    const joinAge = d.joinRadius ? age - (d.joinTime - d.t) : 0;
    const launch = d.energy * Math.exp(-age * 9.4);
    const impact = launch + .47 * d.recoil;
    const bounce = launch * Math.cos(age * (27 + 16 * d.foot) + d.skew)
      + .42 * d.recoil * Math.sin(37 * joinAge);
    const flow = clamp(Math.max(0, d.vy) * 5.6) * clamp(age * 5);
    const rain = d.source === "rain";
    const fade = smooth(clamp((1 - age / d.life) / (rain ? .26 : .4)));
    const shape = clamp(1 + .21 * d.edge + flow * (.28 + .58 * d.foot) - .54 * bounce, .54, 2.1);
    const scale = size * (.64 + .36 * fade);
    const radius = d.radius * scale * (1 + .26 * launch);
    d.w = radius / Math.sqrt(shape);
    d.h = d.w * shape;
    d.lean = clamp(.24 * d.skew + 2.55 * d.vx + d.curl * bounce, -.61, .61);
    d.bend = .245 * d.curl + .15 * bounce;
    d.pear = clamp(.025 + .19 * d.edge + (.13 + .24 * d.foot) * flow + .22 * bounce, -.24, .47);
    d.ridge = Math.max((Math.abs(d.pear) - .59) * .58, .24 * d.skew * d.curl + .17 * impact - .055 * flow);
    d.focus = .36 + .42 * d.foot + .17 * flow;
    d.rough = .007 + .027 * d.foot + .071 * impact + .015 * flow;
    d.lobe = 0;
    if (d.joinRadius && joinAge < d.joinLife) {
      const progress = smooth(clamp(joinAge / d.joinLife));
      const close = (1 - progress) * scale;
      d.lobe = d.joinRadius * (1 - progress * progress) * scale;
      d.lobeX = d.joinX * close;
      d.lobeY = d.joinY * close;
    }
    tracePath(d, size);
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
      const axes = camera?.eye ? view(camera.eye, camera.aim, camera.roll) : null;
      const side = axes?.side;
      const sun = side && w.sun ? dot(side, w.sun) : -.48;
      const wind = side ? (side[0] * (w.windX || 0) + side[2] * (w.windZ || 0)) / 85 : 0;
      const drift = clamp(wind + (camera?.roll || 0) - .023 * (rider?.slip || 0), -.6, .6);
      const compact = height < 520 && width > height;
      const size = clamp(Math.min(width, height), 360, 1100);
      const film = this.film;
      film.update(t, width, height, size, compact, speed, drift);
      optics.light(sun, w, axes && w.sun ? dot(axes.up, w.sun) : .6);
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
      if (d.alpha * opacity < .012 || y > ctx.canvas.height + d.h * Math.max(4, 1 + d.reach)) return;
      ctx.globalAlpha = d.alpha * opacity;
      const light = optics.sun;
      if (d.w <= 1.9) {
        pin(ctx, x, y, Math.sqrt(d.w * d.h), d.lean, light, Math.sqrt(d.h / d.w));
        return;
      }
      optics.drop(ctx, x, y, d);
      if (lite || d.r < .005 || (d.source === "rain" && d.r < .009)) return;
      // Fragments fan out along the incoming jet. Each one sticks where
      // it landed, even after the parent drop starts running down.
      if (age > 2.7) return;
      const count = 1 + Math.floor(5 * d.energy);
      const axis = d.source === "rain" ? 1.57 : Math.atan2(d.launchY, d.launchX);
      const alpha = ctx.globalAlpha;
      for (let i = 0; i < count; i++) {
        const q = .5 + .5 * Math.sin(d.phase + 3.78 * i + d.curl);
        const a = axis + (1.6 + 1.5 * d.foot) * Math.sin(d.phase + i * (2.31 + d.edge));
        const u = clamp((age - .012 * i * q) / (.079 + .083 * q));
        const travel = 1 - (1 - u) ** 3;
        const alive = clamp((.69 + .85*d.foot + .94*q - age) * 2.3);
        if (!alive || !u) continue;
        const spread = d.r * size * (.85 + travel * (.77 + .64 * i + 1.28 * q));
        const radius = .59 + size * (.00052 + .00167 * q);
        ctx.globalAlpha = alpha * travel * alive * (.63 + .35 * q);
        pin(ctx, ox + spread * Math.cos(a), oy + spread * Math.sin(a),
          radius, a - 1.57, light, 1 + .27 * q + (1 - u) * d.energy);
      }
    }
  };
})();
