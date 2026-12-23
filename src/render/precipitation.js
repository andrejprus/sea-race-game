"use strict";

SeaRace.Precipitation = (() => {
  const { random, view, clamp, TAU } = SeaRace.math;
  const cell = 24;
  const wrap = (x) => x - cell * Math.floor(x / cell + 0.5);
  const layers = 4;
  const seeds = 4400;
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
      if (frame.weather.rain) this.pass(ctx, frame, camera, true);
      if (frame.weather.snow) this.pass(ctx, frame, camera, false);
    }

    pass(ctx, frame, camera, rain) {
      const { weather: w, t } = frame;
      const { width: W, height: H } = ctx.canvas;
      const { side, up, forward } = view(camera.eye, camera.aim, camera.roll);
      const b = frame.racers[frame.follow ?? 0],
        fac = frame.mode === "preview" ? 0 : 1;
      const path = w.front && SeaRace.forecast.drift(w, t);
      const wx = w.front?.meanX ?? w.wind * Math.sin(w.angle),
        wz = w.front?.meanZ ?? w.wind * Math.cos(w.angle);
      const drift = rain ? 0.73 : 0.45;
      // Use the mean wind for long displacement, with a bounded oscillation.
      // Multiplying a changing wind vector by the entire race time would
      // make rain accelerate at the end of a lap.
      const ox = drift * ((path?.[0] ?? t * wx) + 0.4 * wz * Math.sin(t * 0.62)) - camera.eye[0];
      const oz = drift * ((path?.[1] ?? t * wz) - 0.4 * wx * Math.sin(t * 0.62)) - camera.eye[2];
      const speedX = w.windX * drift - (b.vx || 0) * fac;
      const speedZ = w.windZ * drift - (b.vz || 0) * fac;
      const vertical = b.jump > 0 ? 0.62 * (b.jumpVelocity || 0) : 0;
      const focal = (0.5 * H) / Math.tan(camera.fov * 0.5);
      const cx = W * (0.5 + 0.5 * (frame.shift?.[0] || 0)),
        cy = H * (0.5 - 0.5 * (frame.shift?.[1] || 0));
      const count = Math.floor(seeds * (rain ? w.rain : 0.87 * w.snow));
      this.counts.fill(0);
      for (let i = 0; i < 4 * count; i += 4) {
        const q = points[i + 3];
        const vy = rain ? 8 + q * 7 : 0.68 + q * 1.35;
        const y = wrap(cell * points[i + 1] - vy * t - camera.eye[1]);
        if (y + camera.eye[1] < 0.04) continue;
        const swirl = rain ? 0 : 0.31 * Math.sin(t * 1.7 + q * 24);
        const x = wrap(ox + cell * points[i] + swirl),
          z = wrap(oz + cell * points[i + 2] - 0.5 * swirl);
        const d = forward[0] * x + forward[1] * y + forward[2] * z;
        if (d < 1.38 || d > 11.8) continue;
        const r2 = x * x + y * y + z * z;
        if (r2 >= 139) continue;
        const u = (side[0] * x + side[1] * y + side[2] * z) / d;
        const px = cx + u * focal;
        if (px < -42 || px > W + 42) continue;
        const v = (up[0] * x + up[1] * y + up[2] * z) / d;
        const py = cy - v * focal;
        if (py < -42 || py > H + 42) continue;
        const fade = clamp((139 - r2) / 51) * clamp((d - 1.38) * 1.1);
        const depth = clamp((11.8 - d) * 0.086 + 0.19 * q) * fade;
        const k = Math.min(layers - 1, (depth * layers) | 0);
        const band = this.bands[k],
          j = this.counts[k];
        this.counts[k] += 4;
        band[j] = px;
        band[j + 1] = py;
        const sy = -vy - vertical;
        const vz = forward[0] * speedX + forward[1] * sy + forward[2] * speedZ;
        const exposure = (focal * (rain ? 0.011 : 0.0035)) / d;
        const du = exposure * (side[0] * speedX + side[1] * sy + side[2] * speedZ - vz * u);
        const dv = exposure * (up[0] * speedX + up[1] * sy + up[2] * speedZ - vz * v);
        const scale = Math.min(1, ((rain ? 0.05 : 0.009) * H) / Math.sqrt(du * du + dv * dv + 0.001));
        band[j + 2] = px - du * scale;
        band[j + 3] = py + dv * scale;
      }

      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = rain ? "#d2edff" : "#f6fcff";
      const size = clamp(H / 800, 0.68, 1.35);
      for (let k = 0; k < layers; k++) {
        const band = this.bands[k],
          end = this.counts[k];
        if (!end) continue;
        ctx.globalAlpha = rain ? 0.135 + 0.083 * k : 0.32 + 0.135 * k;
        ctx.lineWidth = size * (rain ? 0.79 + 0.27 * k : 1.55 + 1.01 * k);
        ctx.beginPath();
        for (let i = 0; i < end; i += 4) {
          ctx.moveTo(band[i], band[i + 1]);
          ctx.lineTo(band[i + 2], band[i + 3]);
        }
        ctx.stroke();
      }
      if (rain) this.lens(ctx, t, size, w.rain);
      ctx.restore();
    }

    // A few stationary droplets collect and run down the edge of the lens.
    // Avoid the rider, course indicators and the middle of the horizon.
    lens(ctx, time, size, density) {
      const { width, height } = ctx.canvas;
      for (let n = 0; n < 26 * density; n++) {
        const i = n * 4;
        const z = points[i + 2];
        const phase = (time * (0.37 + 0.65 * z) + points[i + 3]) % 1;
        const run = clamp((phase - 0.48) * 2);
        const x = width * (n % 2 ? 1 - 0.275 * points[i] : 0.275 * points[i]);
        const y = height * (points[i + 1] * 0.83 + run * run * 0.206);
        const r = size * (1.9 + 5 * z * z) * (0.72 + 0.5 * phase);
        ctx.globalAlpha = 0.55 * clamp(26 * density - n) * clamp(phase * 9) * clamp((1 - phase) * 4);
        const water = ctx.createRadialGradient(x - 0.32 * r, y - 0.27 * r, 0.1 * r, x, y, r);
        water.addColorStop(0, "#ffffffb6");
        water.addColorStop(0.21, "#bbe9ff1a");
        water.addColorStop(0.73, "#00213c53");
        water.addColorStop(1, "#e1faff98");
        ctx.fillStyle = water;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * (1.08 + run * 0.85), 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  return Precipitation;
})();
