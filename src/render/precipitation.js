"use strict";

SeaRace.Precipitation = (() => {
  const { random, view, clamp, TAU } = SeaRace.math;
  const wrap = (x, cell) => x - cell * Math.floor(x / cell + 0.5);
  const layers = 4;
  // Share the same near particles on every quality setting. Bands are
  // allocated once and batched into four strokes, including in software.
  const seeds = 15600;
  const budgets = { lite: 7400, low: 9300, medium: 12200 };
  const points = Float32Array.from({ length: seeds * 4 }, random(713281));

  // Advect a periodic volume in metres. Everything is a function of the pose
  // and clock, so a replay can seek back and forth without a particle cache.
  class Precipitation {
    constructor() {
      this.bands = Array.from({ length: layers }, () => new Float32Array(4 * seeds));
      this.counts = new Uint16Array(layers);
    }

    draw(ctx, frame, camera) {
      if (!camera || frame.reduceMotion) return;
      if (frame.weather.rain) {
        this.pass(ctx, frame, camera, true, true);
        this.pass(ctx, frame, camera, true);
      }
      if (frame.weather.snow) this.pass(ctx, frame, camera, false);
    }

    pass(ctx, frame, camera, rain, distant = false) {
      // A second shell of finer, slower-looking rain fills the gap from
      // the near spray out to the bank. Both shells move in world metres.
      const cell = distant ? 54 : 24;
      const limit = cell * .49, near = distant ? 9 : 1.38;
      const radius2 = limit * limit;
      const { weather: w, t } = frame;
      const { width: W, height: H } = ctx.canvas;
      const { side, up, forward } = view(camera.eye, camera.aim, camera.roll);
      const b = frame.racers[frame.follow ?? 0],
        fac = frame.mode === "preview" ? 0 : 1;
      const path = SeaRace.forecast.transport(w, t);
      const wx = w.front?.meanX ?? w.wind * Math.sin(w.angle),
        wz = w.front?.meanZ ?? w.wind * Math.cos(w.angle);
      const drift = rain ? 0.79 : 0.62;
      // Use the mean wind for long displacement, with a bounded oscillation.
      // Multiplying a changing wind vector by the entire race time would
      // make rain accelerate at the end of a lap.
      const ox = drift * (path[0] + 0.4 * wz * Math.sin(t * 0.62)) - camera.eye[0];
      const oz = drift * (path[1] - 0.4 * wx * Math.sin(t * 0.62)) - camera.eye[2];
      const speedX = w.windX * drift - (b.vx || 0) * fac;
      const speedZ = w.windZ * drift - (b.vz || 0) * fac;
      const vertical = b.jump > 0 ? 0.62 * (b.jumpVelocity || 0) : 0;
      const focal = (0.5 * H) / Math.tan(camera.fov * 0.5);
      const cx = W * (0.5 + 0.5 * (frame.shift?.[0] || 0)),
        cy = H * (0.5 - 0.5 * (frame.shift?.[1] || 0));
      const budget = budgets[frame.quality] ?? seeds;
      const intensity = rain ? w.rain : w.snow;
      const squall = w.storm || 0;
      const count = Math.floor(budget * clamp(intensity) * (rain ? .91 + .09 * squall : .66));
      this.counts.fill(0);
      for (let i = 0; i < 4 * count; i += 4) {
        const q = distant ? 1 - points[i + 3] : points[i + 3];
        const vy = rain ? 10.5 + q * 8.5 : 1.05 + q * 1.95;
        const y = wrap(cell * points[i + 1] - vy * t - camera.eye[1], cell);
        if (y + camera.eye[1] < 0.04) continue;
        const swirl = rain ? 0 : 0.49 * Math.sin(t * 2.2 + q * 24);
        const x = wrap(ox + cell * points[i + (distant ? 2 : 0)] + swirl, cell),
          z = wrap(oz + cell * points[i + (distant ? 0 : 2)] - .5 * swirl, cell);
        const d = forward[0] * x + forward[1] * y + forward[2] * z;
        if (d < near || d > limit) continue;
        const r2 = x * x + y * y + z * z;
        if (r2 >= radius2) continue;
        const u = (side[0] * x + side[1] * y + side[2] * z) / d;
        const px = cx + u * focal;
        if (px < -42 || px > W + 42) continue;
        const v = (up[0] * x + up[1] * y + up[2] * z) / d;
        const py = cy - v * focal;
        if (py < -42 || py > H + 42) continue;
        const fade = clamp((1 - r2 / radius2) * 2.7) * clamp((d - near) * 1.1);
        const depth = clamp(1 - d / limit + 0.19 * q) * fade;
        const k = Math.min(layers - 1, (depth * layers) | 0);
        const band = this.bands[k],
          j = this.counts[k];
        this.counts[k] += 4;
        band[j] = px;
        band[j + 1] = py;
        const sy = -vy - vertical;
        const vz = forward[0] * speedX + forward[1] * sy + forward[2] * speedZ;
        const exposure = (focal * (rain ? .021 + .002 * squall : .0046)) / d;
        const du = exposure * (side[0] * speedX + side[1] * sy + side[2] * speedZ - vz * u);
        const dv = exposure * (up[0] * speedX + up[1] * sy + up[2] * speedZ - vz * v);
        const scale = Math.min(1, ((rain ? .091 : .012) * H) / Math.sqrt(du * du + dv * dv + 0.001));
        band[j + 2] = px - du * scale;
        band[j + 3] = py + dv * scale;
      }

      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = rain ? "#d2edff" : "#f6fcff";
      // The shortest dimension sets the snow size in portrait. Preserve
      // enough contrast when the storm overlay is downsampled on a phone.
      const size = clamp(Math.min(H, W * 1.48) / 800, .76, 1.35);
      for (let k = 0; k < layers; k++) {
        const band = this.bands[k],
          end = this.counts[k];
        if (!end) continue;
        ctx.globalAlpha = distant ? .215 + .05 * k : rain ? .28 + .086 * k + .042 * squall : .42 + .134 * k;
        ctx.lineWidth = size * (distant ? .89 : rain ? .98 + .29 * k : 1.87 + 1.1 * k);
        ctx.beginPath();
        for (let i = 0; i < end; i += 4) {
          ctx.moveTo(band[i], band[i + 1]);
          ctx.lineTo(band[i + 2], band[i + 3]);
        }
        ctx.stroke();
      }
      if (rain && !distant) this.lens(ctx, t, size, intensity);
      ctx.restore();
    }

    // Rain and spray share one translucent lens bead. Cache its meniscus,
    // reflected sky and lower caustic instead of building gradients per drop.
    bead(ctx, x, y, radius, stretch) {
      if (!this.beadImage) {
        const image = document.createElement("canvas");
        image.width = image.height = 64;
        const g = image.getContext("2d");
        g.beginPath();
        g.moveTo(29, 3);
        g.bezierCurveTo(47, 1, 60, 16, 61, 35);
        g.bezierCurveTo(62, 51, 49, 61, 31, 61);
        g.bezierCurveTo(14, 61, 1, 51, 3, 34);
        g.bezierCurveTo(5, 18, 12, 5, 29, 3);
        const tint = g.createLinearGradient(36, 3, 29, 61);
        tint.addColorStop(0, "#eaffffae");
        tint.addColorStop(.12, "#001a35ab");
        tint.addColorStop(.34, "#05284365");
        tint.addColorStop(.57, "#4eb4d623");
        tint.addColorStop(.83, "#b9fbff85");
        tint.addColorStop(1, "#002c5278");
        g.fillStyle = tint;
        g.fill();
        g.clip();
        const edge = g.createRadialGradient(29, 29, 15, 32, 32, 30);
        edge.addColorStop(0, "#04203800");
        edge.addColorStop(.75, "#04203846");
        edge.addColorStop(.91, "#02182b9c");
        edge.addColorStop(1, "#eaffffbc");
        g.fillStyle = edge;
        g.fillRect(0, 0, 64, 64);
        const light = g.createRadialGradient(38, 51, 1, 37, 51, 17);
        light.addColorStop(0, "#fffffff2");
        light.addColorStop(.5, "#d4ffff99");
        light.addColorStop(1, "#bcfaff00");
        g.fillStyle = light;
        g.fillRect(0, 0, 64, 64);
        g.fillStyle = "#ffffffed";
        g.beginPath();
        g.ellipse(21, 14, 8, 3.6, -.57, 0, TAU);
        g.fill();
        g.beginPath();
        g.ellipse(12, 23, 1.8, 2.4, .42, 0, TAU);
        g.fill();
        g.strokeStyle = "#edffffc9";
        g.lineWidth = 2.6;
        g.lineCap = "round";
        g.beginPath();
        g.arc(32, 32, 24, .46, 1.66);
        g.stroke();
        this.beadImage = image;
      }
      const h = radius * stretch;
      this.refraction?.drop(ctx, x, y, radius, h);
      ctx.drawImage(this.beadImage, x - radius, y - h, radius * 2, h * 2);
    }

    // Narrow film left behind a sliding drop. Fade the older, upper end.
    trail(ctx, x, y, radius, length, bend) {
      if (length <= 0) return;
      if (!this.trailImage) {
        const image = document.createElement("canvas");
        image.width = 32;
        image.height = 128;
        const g = image.getContext("2d");
        const film = g.createLinearGradient(0, 0, 0, 128);
        film.addColorStop(0, "#cffaff00");
        film.addColorStop(.55, "#bceaff39");
        film.addColorStop(1, "#c7f5ff80");
        g.fillStyle = film;
        g.beginPath();
        g.moveTo(10, 0);
        g.bezierCurveTo(3, 36, 19, 57, 10, 94);
        g.quadraticCurveTo(8, 110, 0, 128);
        g.lineTo(32, 128);
        g.bezierCurveTo(12, 85, 32, 67, 10, 0);
        g.fill();
        g.clip();
        const shade = g.createLinearGradient(0, 0, 0, 128);
        shade.addColorStop(0, "#04254000");
        shade.addColorStop(1, "#042540ac");
        g.strokeStyle = shade;
        g.lineWidth = 5;
        g.stroke();
        this.trailImage = image;
      }
      ctx.save();
      ctx.globalAlpha *= clamp(length / radius);
      ctx.translate(x, y);
      ctx.scale(bend < 0 ? -1 : 1, 1);
      ctx.drawImage(this.trailImage, -.52 * radius, -length, 1.04 * radius, length);
      ctx.restore();
    }

    // Keep the rain pattern deterministic as the race clock advances.
    lens(ctx, time, size, density) {
      const { width, height } = ctx.canvas;
      for (let n = 0; n < 26 * density; n++) {
        const i = n * 4;
        const z = points[i + 2];
        const phase = (time * (.2 + .22 * z) + points[i + 3]) % 1;
        const run = clamp((phase - .25) / .75);
        const x = width * (.02 + .96 * points[i]);
        const y = height * (points[i + 1] * 0.83 + run * run * 0.206);
        const r = size * (2.5 + 6.2 * z * z) * (0.72 + 0.5 * phase);
        ctx.globalAlpha = 0.55 * clamp(26 * density - n) * clamp(phase * 9) * clamp((1 - phase) * 4);
        if (run > .15 && z > .4)
          this.trail(ctx, x, y, r * .8, Math.min(7 * r, height * .14 * run * run), points[i] - .5);
        this.bead(ctx, x, y, r, 1.08 + run * .85);
      }
    }
  }
  return Precipitation;
})();
