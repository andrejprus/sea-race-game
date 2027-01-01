"use strict";

SeaRace.Precipitation = (() => {
  const { random, view, clamp } = SeaRace.math;
  const wrap = (x, cell) => x - cell * Math.floor(x / cell + 0.5);
  const layers = 4;
  // Share the same near particles on every quality setting. Bands are
  // allocated once and batched into four strokes, including in software.
  const seeds = 15600;
  const budgets = { lite: 7400, low: 9300, medium: 12200 };
  const points = Float32Array.from({ length: seeds * 4 }, random(713281));

  // Wind translates all seeds together. Index horizontal positions before
  // translation. Each sorted list also works for a smaller graphics budget.
  const bins = 16;
  const columns = Array.from({ length: bins * bins }, () => []);
  for (let i = 0; i < seeds; i++) {
    const x = Math.floor(points[4 * i] * bins) % bins;
    const z = Math.floor(points[4 * i + 2] * bins) % bins;
    columns[z * bins + x].push(i);
  }
  for (let i = 0; i < columns.length; i++) columns[i] = Uint16Array.from(columns[i]);

  // Inward facing view planes. Expand each plane by the support of an
  // entire cell in X/Z, including the widest possible snow swirl.
  function plane(p, i, forward, axis, sign, slope, offset, hx, hz) {
    p[i] = slope * forward[0] + sign * axis[0];
    p[i + 1] = slope * forward[1] + sign * axis[1];
    p[i + 2] = slope * forward[2] + sign * axis[2];
    p[i + 3] = Math.abs(p[i]) * hx + Math.abs(p[i + 2]) * hz - offset + 1e-7;
  }

  function select(batch, count, cell, ox, oz, eye, t, rain, distant, hx, hz) {
    const { planes: p, selected, heights } = batch;
    const step = cell / bins;
    const limit = cell * .49;
    const startX = Math.floor((-limit - ox - hx) / step);
    const startZ = Math.floor((-limit - oz - hz) / step);
    const endX = Math.ceil((limit - ox + hx) / step);
    const endZ = Math.ceil((limit - oz + hz) / step);
    selected.fill(0);
    for (let row = startZ; row < endZ; row++) {
      const z = oz + (row + .5) * step;
      const dz = Math.max(0, Math.abs(z) - hz);
      for (let col = startX; col < endX; col++) {
        const x = ox + (col + .5) * step;
        const dx = Math.max(0, Math.abs(x) - hx);
        const remaining = limit * limit - dx * dx - dz * dz + 1e-6;
        if (remaining <= 0) continue;
        // Intersect the column's possible heights with the sphere,
        // the waterline and all five view planes before evaluating Y.
        let high = Math.sqrt(remaining), low = Math.max(-high, .04 - eye - 1e-7);
        for (let j = 0; j < p.length && low <= high; j += 4) {
          const d = x * p[j] + z * p[j + 2] + p[j + 3];
          const ny = p[j + 1];
          if (ny > 0) low = Math.max(low, -d / ny);
          else if (ny < 0) high = Math.min(high, -d / ny);
          else if (d < 0) low = Infinity;
        }
        if (low > high) continue;
        // A seam can visit a column twice. A bit per seed gives the
        // original drawing order, independent of wrapping and camera.
        const a = col & (bins - 1), b = row & (bins - 1);
        const list = columns[distant ? a * bins + b : b * bins + a];
        for (let j = 0; j < list.length; j++) {
          const id = list[j];
          if (id >= count) break;
          const i = 4 * id;
          const q = distant ? 1 - points[i + 3] : points[i + 3];
          const vy = rain ? 10.5 + q * 8.5 : 1.05 + q * 1.95;
          const y = wrap(cell * points[i + 1] - vy * t - eye, cell);
          if (y < low || y > high) continue;
          selected[id >>> 5] |= 1 << (id & 31);
          heights[2 * id] = y;
        }
      }
    }
  }

  // Advect a periodic volume in metres. Everything is a function of the pose
  // and clock, so a replay can seek back and forth without a particle cache.
  class Precipitation {
    constructor() {
      this.bands = Array.from({ length: layers }, () => new Float32Array(4 * seeds));
      this.counts = new Uint16Array(layers);
      this.planes = new Float64Array(20);
      this.selected = new Uint32Array(Math.ceil(seeds / 32));
      // Reuse a stroke's 16 bytes for one double until it is projected.
      // In ascending seed order the output never overtakes the input:
      // a seed can write at most one stroke after its height was read.
      this.heights = new Float64Array(this.bands[0].buffer);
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
      const { planes, selected, heights } = this;
      // A very light shower is cheaper to visit directly. Bypass the
      // spatial index for offsets too large for precise cell boundaries.
      const indexed = count >= 1024 && Math.abs(ox) + Math.abs(oz) < 1e8;
      if (indexed) {
        const half = cell / (2 * bins) + 1e-6;
        const hx = rain ? half : half + .49, hz = rain ? half : half + .245;
        plane(planes, 0, forward, forward, 0, 1, near, hx, hz);
        plane(planes, 4, forward, side, 1, (cx + 42) / focal, 0, hx, hz);
        plane(planes, 8, forward, side, -1, (W + 42 - cx) / focal, 0, hx, hz);
        plane(planes, 12, forward, up, 1, (H + 42 - cy) / focal, 0, hx, hz);
        plane(planes, 16, forward, up, -1, (cy + 42) / focal, 0, hx, hz);
        select(this, count, cell, ox, oz, camera.eye[1], t, rain, distant, hx, hz);
      }
      let word = -1, mask = 0;
      for (let id = 0; id < count; id++) {
        if (indexed) {
          // Skip rejected seeds by jumping to the next set bit.
          while (!mask && ++word < selected.length) mask = selected[word];
          if (!mask) break;
          id = word * 32 + 31 - Math.clz32(mask & -mask);
          mask &= mask - 1;
        }
        const i = id * 4;
        const q = distant ? 1 - points[i + 3] : points[i + 3];
        const vy = rain ? 10.5 + q * 8.5 : 1.05 + q * 1.95;
        const y = indexed ? heights[2 * id] : wrap(cell * points[i + 1] - vy * t - camera.eye[1], cell);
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
        // Fine drops leave a short, faint exposure. Let the closest heavy
        // streaks catch more light without turning the whole sky into lines.
        const shutter = rain ? (.008 + .0085 * q + .0013 * squall) * (.8 + .4 * points[i]) : .0046;
        const exposure = focal * shutter / d;
        const du = exposure * (side[0] * speedX + side[1] * sy + side[2] * speedZ - vz * u);
        const dv = exposure * (up[0] * speedX + up[1] * sy + up[2] * speedZ - vz * v);
        const scale = Math.min(1, ((rain ? .029 + .046 * q : .012) * H) / Math.sqrt(du * du + dv * dv + 0.001));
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
        ctx.globalAlpha = distant ? .135 + .045 * k : rain ? .18 + .082 * k + .04 * squall : .42 + .134 * k;
        ctx.lineWidth = size * (distant ? .78 : rain ? .8 + .31 * k : 1.87 + 1.1 * k);
        ctx.beginPath();
        for (let i = 0; i < end; i += 4) {
          ctx.moveTo(band[i], band[i + 1]);
          ctx.lineTo(band[i + 2], band[i + 3]);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  return Precipitation;
})();
