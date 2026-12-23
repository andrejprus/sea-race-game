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
    }
    draw(renderer, frame) {
      const { c, wake, boat, w, h, matrix: m } = renderer;
      const data = wake.particles,
        night = Number(frame.weather.night || 0);
      const { windX, windZ } = frame.weather;
      c.save();
      for (let i = 0; i < wake.count; i += 4) {
        const n = i * 12;
        const age = frame.t - data[n + 3];
        if (age < 0 || age >= data[n + 7]) continue;
        const pos = SeaRace.WakeSystem.position(data, n, frame.t, windX, windZ);
        if (pos[1] < -0.21) continue;
        const q = renderer.project(pos[0], pos[1], pos[2]);
        if (!q || q.d < 1.09 || q.y >= h || q.y < 0 || q.x < 0 || q.x >= w) continue;
        if (boat.depth[(q.x | 0) + (q.y | 0) * w] * q.d > 1.003) continue;
        const u = age / data[n + 7],
          material = data[n + 9];
        const radius = clamp(q.s * data[n + 8] * (material === 0 ? 1.39 : 1.04 + 1.6 * u), 1.31, 28);
        const vx = data[n + 4],
          vy = data[n + 5] - 9.80665 * age,
          vz = data[n + 6];
        const x = m[0] * vx + m[4] * vy + m[8] * vz,
          y = m[1] * vx + m[5] * vy + m[9] * vz;
        const scale = radius / Math.sqrt(x * x + y * y + 0.001);
        c.setTransform(y * scale, x * scale, -x * scale, y * scale, q.x, q.y);
        const opacity = clamp(data[n + 10] * clamp((q.d - 1.09) * 0.59) * (1 - u * u));
        if (night < 1) {
          c.globalAlpha = opacity * (1 - night);
          c.drawImage(this.textures[material], -1, -1, 2, 2);
        }
        if (night) {
          c.globalAlpha = opacity * night;
          c.drawImage(this.textures[material + 3], -1, -1, 2, 2);
        }
      }
      c.restore();
    }
  }
  return Spray;
})();
