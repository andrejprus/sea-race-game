"use strict";

SeaRace.CanvasSpray = (() => {
  const { clamp } = SeaRace.math;
  function drop(kind, dark) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 32;
    const c = tile.getContext("2d");
    c.translate(16, 16);
    c.scale(kind === 0 ? 0.37 : kind === 1 ? 0.79 : 0.61, 1);
    const light = dark ? "159,204,255" : "246,255,255";
    const mist = dark ? "71,173,252" : "162,228,246";
    const ramp = c.createRadialGradient(-1, -3, 1, 0, 0, 16);
    ramp.addColorStop(0, `rgba(${light},.99)`);
    ramp.addColorStop(0.31, `rgba(${light},${kind === 1 ? 0.53 : 0.91})`);
    ramp.addColorStop(0.64, `rgba(${kind === 0 ? light : mist},${kind === 1 ? 0.15 : 0.52})`);
    ramp.addColorStop(1, `rgba(${light},0)`);
    c.fillStyle = ramp;
    c.fillRect(-18, -18, 36, 36);
    return tile;
  }

  class Spray {
    constructor() {
      this.textures = Array.from({ length: 6 }, (_, i) => drop(i % 3, i >= 3));
      this.position = [0, 0, 0];
    }
    draw(renderer, frame) {
      const { c, wake, boat, w, h, matrix: m } = renderer;
      const data = wake.particles,
        night = Number(frame.weather.night || 0);
      const { windX, windZ, wave } = frame.weather;
      const { drag, wind, gravity, settling } = SeaRace.spray;
      c.save();
      // Draw half of the relatively sparse mist, a quarter of the drops.
      for (let i = 0; i < wake.count; i += 2) {
        const n = i * 12;
        if ((i & 2) && data[n + 9] !== 3) continue;
        const age = frame.t - data[n + 3];
        if (age < 0 || age >= data[n + 7]) continue;
        const pos = SeaRace.WakeSystem.position(data, n, frame.t, windX, windZ, this.position);
        const q = renderer.project(pos[0], pos[1], pos[2]);
        if (!q || q.d < 1.09 || q.y >= h || q.y < 0 || q.x < 0 || q.x >= w) continue;
        if (boat.depth[(q.x | 0) + (q.y | 0) * w] * q.d > 1.003) continue;
        // Reuse the rendered triangles close to the camera. Offscreen drops
        // have already been culled and never request an extra water sample.
        const water = frame.water;
        const gridY = water?.renderTime === frame.t ? water?.renderHeight?.(pos[0], pos[2]) : null;
        if (pos[1] < (gridY ?? SeaRace.weather.height(pos[0], pos[2], frame.t, water ?? wave))) continue;
        const u = age / data[n + 7],
          material = data[n + 9];
        const dust = material === 3;
        const tile = dust ? 1 : material;
        const growth = dust ? 1.15 + 3.69 * u : material === 0 ? 1.39 : 1.04 + 1.6 * u;
        const radius = clamp(q.s * data[n + 8] * growth, 1.31, dust ? 42 : 28);
        const decay = Math.exp(-drag[material] * age);
        const carry = (1 - decay) * wind[material];
        const vx = data[n + 4] * decay + windX * carry,
          vy = dust ? (data[n + 5] + settling) * decay - settling : data[n + 5] - gravity * age,
          vz = data[n + 6] * decay + windZ * carry;
        const x = m[0] * vx + m[4] * vy + m[8] * vz,
          y = m[1] * vx + m[5] * vy + m[9] * vz;
        const scale = radius / Math.sqrt(x * x + y * y + 0.001);
        c.setTransform(y * scale, x * scale, -x * scale, y * scale, q.x, q.y);
        const opacity = clamp(data[n + 10] * clamp((q.d - 1.09) * 0.59) * (1 - u * u) *
          (dust ? 1.7 * clamp(u / .13) : 1));
        if (night < 1) {
          c.globalAlpha = opacity * (1 - night);
          c.drawImage(this.textures[tile], -1, -1, 2, 2);
        }
        if (night) {
          c.globalAlpha = opacity * night;
          c.drawImage(this.textures[tile + 3], -1, -1, 2, 2);
        }
      }
      c.restore();
    }
  }
  return Spray;
})();
