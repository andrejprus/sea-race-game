"use strict";

SeaRace.CanvasSea = (() => {
  const { clamp, random } = SeaRace.math;
  const { pack } = SeaRace.Raster;

  // Periodic height field, shared by the sky and water. Sampling two moving
  // copies in metres keeps ripples fixed in the world when the camera turns.
  function spectrum() {
    const rng = random(0x5ea);
    const grid = Float32Array.from({ length: 65536 }, () => rng() - 0.5);
    const field = new Float32Array(65536);
    function at(x, y) {
      return grid[(x & 255) + ((y & 255) << 8)];
    }
    for (let k = 1; k <= 32; k *= 2) {
      const amplitude = 0.28 * Math.sqrt(k);
      for (let y = 0; y < 256; y++)
        for (let x = 0; x < 256; x++) {
          const a = x - (x % k),
            b = y - (y % k);
          let u = (x % k) / k,
            v = (y % k) / k;
          u = u * u * (3 - 2 * u);
          v = v * v * (3 - 2 * v);
          field[x + 256 * y] +=
            amplitude *
            ((1 - v) * (at(a, b) * (1 - u) + at(a + k, b) * u) +
              v * (at(a, b + k) * (1 - u) + at(a + k, b + k) * u));
        }
    }
    return field;
  }

  function sample(field, x, z) {
    const ix = Math.floor(x),
      iz = Math.floor(z);
    const a = ix & 255,
      b = (ix + 1) & 255,
      c = (iz & 255) << 8,
      d = ((iz + 1) & 255) << 8;
    const u = x - ix,
      v = z - iz;
    return (
      (field[a + c] * (1 - u) + field[b + c] * u) * (1 - v) +
      (field[a + d] * (1 - u) + field[b + d] * u) * v
    );
  }

  class CanvasSea {
    constructor() {
      this.field = spectrum();
      this.fog = new Float32Array(512);
      this.heat = new Float32Array(256 * 256);
    }
    // Both renderers use the same timed recordings of each hull. Accumulate
    // three breaking crests in a 102 m square, including the churn at the stern.
    // Snap to a world-aligned texel to avoid jitter when the camera pitches.
    trails(wake, frame) {
      this.heat.fill(0);
      const boat = frame.racers[frame.follow ?? 0];
      this.originX = 128 - Math.round(boat.x * 2.5);
      this.originZ = 128 - Math.round(boat.z * 2.5);
      wake.impacts.paintCPU(frame.t, this);
      for (const trail of wake.trails) {
        for (const a of trail.samples) {
          const age = frame.t - a.t;
          if (age < 0 || age > 3.1) continue;
          const power = Math.min(1.3, a.power) * (1 - age / 3.1);
          const width = 0.43 + age * (2.5 + 0.68 * a.power);
          const slide = age * a.slide * 1.35;
          for (let side = -1; side <= 1; side++) {
            const lateral = width * side + slide;
            const length = side ? 0 : 2.45;
            const x = this.originX + 2.5 * (a.x - a.fx * length - a.fz * lateral);
            const z = this.originZ + 2.5 * (a.z - a.fz * length + a.fx * lateral);
            const r = 1.6 + age * 1.22 + power * 0.65,
              inv = 1 / (r * r);
            const alpha = power * (side ? 0.83 + side * a.slide * 0.22 : 0.77);
            const xmin = Math.max(1, Math.ceil(x - r)),
              xmax = Math.min(254, Math.floor(x + r));
            const zmin = Math.max(1, Math.ceil(z - r)),
              zmax = Math.min(254, Math.floor(z + r));
            for (let j = zmin; j <= zmax; j++) {
              const rz = (j - z) * (j - z);
              for (let i = xmin; i <= xmax; i++) {
                const v = (1 - (rz + (i - x) * (i - x)) * inv) * alpha;
                const k = i + (j << 8);
                if (v > this.heat[k]) this.heat[k] = v;
              }
            }
          }
        }
      }
    }

    // Mirror the projected skyline about the horizon, then perturb the lookup
    // using wind and ripples. Shore depth still occludes the sea surface.
    paint(target, frame, camera, basis, projection) {
      const { field, fog } = this;
      const { image, pixels, depth } = target,
        { width: W, height: H } = image;
      const { t, weather: w } = frame;
      const { side, up, forward } = basis;
      const [x0, h0, z0] = camera.eye;
      const eye = Math.max(0.31, h0);
      const [horizon, zenith, cloud, sun, deep, shallow] = w.palette.map((v) => v.map((n) => 255 * n));
      const [sx, sy, sz] = w.sun;
      const dx = 2 / (W * projection[0]),
        dy = 2 / (H * projection[5]);
      const firstX = (1 / W - 1 + projection[8]) / projection[0];
      const firstY = (1 - 1 / H + projection[9]) / projection[5];
      const flash = frame.reduceMotion ? 0 : 137 * w.lightning;
      for (let i = 0; i < 512; i++) fog[i] = 1 - Math.exp(-w.fog * Math.max(0, i - 12) * 0.83);
      const path = w.front && SeaRace.forecast.drift(w, t);
      const drift = t * 1.9 + (path?.[2] ?? t * w.wind) * 0.19;
      const day = 1 - 0.87 * (w.night || 0);
      const obscured = Math.max((w.rain || 0) / 0.85, w.snow || 0, (w.fog - 0.007) / 0.005);
      const transmission = 1 - 0.91 * clamp(obscured);
      const tilt = Math.abs(side[1]) * (Math.abs(firstX) + dx * W);
      const firstWater = Math.max(
        0,
        Math.floor((forward[1] + firstY * up[1] - tilt) / (Math.max(0.00001, up[1]) * dy)),
      );
      const lastSky = Math.min(
        H,
        Math.ceil((forward[1] + firstY * up[1] + tilt) / (Math.max(0.00001, up[1]) * dy)),
      );
      for (let row = 0; row < H; row++) {
        const y = firstY - row * dy;
        const underwater = row >= lastSky;
        const vx = forward[0] + up[0] * y,
          vy = forward[1] + up[1] * y,
          vz = forward[2] + up[2] * y;
        for (let col = 0, j = row * W; col < W; col++, j++) {
          if (depth[j]) {
            const a = fog[Math.min(511, (1 / depth[j]) | 0)];
            const b = 1 - a,
              c = pixels[j];
            pixels[j] = pack(
              (c & 255) * b + a * horizon[0] + flash,
              ((c >> 8) & 255) * b + a * horizon[1] + flash,
              ((c >> 16) & 255) * b + a * horizon[2] + flash,
            );
            continue;
          }
          if (underwater) continue;
          const x = firstX + col * dx;
          const ry = vy + x * side[1];
          if (ry < 0) continue;
          const inv = 1 / Math.sqrt(1 + x * x + y * y),
            rx = (vx + x * side[0]) * inv,
            rz = (vz + x * side[2]) * inv;
          const alt = ry * inv;
          const k = Math.min(1, alt * 1.14);
          const align = Math.max(0, rx * sx + alt * sy + rz * sz);
          const cube = align * align * align,
            sixth = cube * cube;
          const glint =
            (sixth * sixth * 0.21 + Math.max(0, align - 0.988) * 15 + (align > 0.99959 ? 1.1 : 0)) *
            transmission;
          const n = sample(field, rx * 133 + drift, rz * 89 + alt * 163 - drift * 0.4);
          const clouds = clamp((n * 0.45 + w.clouds - 0.33) * 1.45) * Math.min(1, alt * 6);
          const a = (1 - clouds) * (1 - k),
            b = (1 - clouds) * k;
          let glow = 0,
            stars = 0;
          if (w.night) {
            const ridge =
              0.215 +
              0.134 * Math.sin(rx * 5.5 + t * 0.21) +
              0.051 * Math.sin(rz * 21 + rx * 14 - t * 0.26);
            const d = alt - ridge;
            if (w.aurora && d > -0.044)
              glow =
                w.aurora *
                Math.exp(-Math.max(0, d) * 6.8) *
                clamp((d + 0.044) * 20) *
                (0.75 + 0.25 * Math.sin(rx * 119 + rz * 81 + t * 0.9));
            stars =
              field[((rx * 570) & 255) + (((rz * 472 + alt * 235) & 255) << 8)] > 1.8
                ? 158 * w.night
                : 0;
          }
          pixels[j] = pack(
            horizon[0] * a +
              zenith[0] * b +
              cloud[0] * clouds +
              sun[0] * glint +
              glow * 21 +
              flash +
              stars,
            horizon[1] * a +
              zenith[1] * b +
              cloud[1] * clouds +
              sun[1] * glint +
              glow * 169 +
              flash +
              stars,
            horizon[2] * a +
              zenith[2] * b +
              cloud[2] * clouds +
              sun[2] * glint +
              glow * 113 +
              flash +
              stars,
          );
        }
      }
      const ux = (path?.[0] ?? t * w.windX) * 0.37,
        uz = (path?.[1] ?? t * w.windZ) * 0.37;
      const hInv = 1 / Math.max(0.001, up[1] * dy);
      for (let row = firstWater; row < H; row++) {
        const y = firstY - row * dy;
        const vx = forward[0] + up[0] * y,
          vy = forward[1] + up[1] * y,
          vz = forward[2] + up[2] * y;
        if (vy >= tilt) continue;
        for (let col = 0, j = row * W; col < W; col++, j++) {
          const x = firstX + col * dx;
          const ny = vy + side[1] * x;
          if (ny >= 0) continue;
          const near = -ny / eye;
          if (depth[j] > near) continue;
          const d = Math.min(500, 1 / near);
          const rx = vx + x * side[0],
            rz = vz + x * side[2];
          const wx = x0 + rx * d,
            wz = z0 + rz * d;
          const scale = w.wave / (1 + 0.012 * d);
          const ridge = sample(field, wx * 3.9 - ux, wz * 4.05 - uz + t * 4);
          const ripple = sample(field, wx * 14 + wz * 7 + t * 11, wz * 15 - wx * 5 - drift * 2);
          const n = (ridge * 0.68 + ripple * 0.31) * scale;
          const b = (ridge - ripple) * scale;
          const horizonY = row + ny * hInv;
          const shiftX = clamp((col + b * W * 0.018) | 0, 0, W - 1);
          const shiftY = clamp(
            (2 * horizonY - row + n * H * 0.113) | 0,
            0,
            Math.max(0, (horizonY - 1) | 0),
          );
          const ref = horizonY > 0 ? pixels[shiftX + shiftY * W] : 0xffc69065;
          const grazing = 1 - Math.min(1, -ny);
          const reflection = clamp(0.17 + 0.49 * grazing * grazing + 0.12 * n, 0.055, 0.92);
          const visibility = 1 - fog[Math.min(511, d | 0)] * 0.72;
          const water = clamp(0.54 + n * 0.28 + 0.058 * b + 0.25 * grazing, 0.14, 0.97);
          const inv = 1 / Math.sqrt(1 + x * x + y * y);
          const incidence = (rx * sx + rz * sz - ny * sy) * inv;
          const spec = Math.max(0, (incidence - 0.955) * 20 + n * 0.25 + b * 0.14);
          const foamX = this.originX + 2.5 * wx + 1.25 * b,
            foamZ = this.originZ + 2.5 * wz + 1.52 * n;
          const wake =
            foamX >= 0 && foamX < 255 && foamZ >= 0 && foamZ < 255
              ? sample(this.heat, foamX, foamZ)
              : 0;
          const foam = clamp(wake * (0.71 + 0.52 * ripple + 0.33 * n + 0.51 * Math.abs(b)));
          const sparkle = clamp((b + 0.41 * n - 1.42) * 2) * day * 0.42;
          const bright =
            (spec * spec * spec * spec + 0.23 * spec + sparkle) *
            (0.27 + 0.77 * day) *
            (1 - w.clouds * 0.76);
          const wet = visibility * (1 - foam);
          const l = (1 - reflection) * wet;
          const a = (1 - water) * l,
            f = water * l,
            c = reflection * wet,
            haze = 1 - visibility;
          pixels[j] = pack(
            deep[0] * a +
              shallow[0] * f +
              (ref & 255) * c +
              foam * (83 + 139 * day) +
              sun[0] * bright +
              horizon[0] * haze +
              flash,
            deep[1] * a +
              shallow[1] * f +
              ((ref >> 8) & 255) * c +
              foam * (131 + 120 * day) +
              sun[1] * bright +
              horizon[1] * haze +
              flash,
            deep[2] * a +
              shallow[2] * f +
              ((ref >> 16) & 255) * c +
              foam * (171 + 84 * day) +
              sun[2] * bright +
              horizon[2] * haze +
              flash,
          );
        }
      }
    }
  }
  return CanvasSea;
})();
