"use strict";

SeaRace.CanvasSea = (() => {
  const { clamp, mix, random } = SeaRace.math;
  const { pack } = SeaRace.Raster;

  const f0 = ((1.333 - 1) / (1.333 + 1)) ** 2;
  function waterFresnel(cosine) {
    const g = 1 - cosine, g2 = g * g;
    return f0 + (1 - f0) * g2 * g2 * g;
  }

  // Use dot products already available in the software rasterizer. The
  // half-vector length is sqrt(2+2 V.L), so no temporary vector is needed.
  function sunGGX(nv, nl, len, sum2, micro, foam, d) {
    const nh2 = Math.min(1, sum2 / len);
    const r = micro + foam * (.62 - micro);
    const a2 = r*r*r*r + .00052 + .00165 * Math.min(1, d * .015);
    const denom = 1 - nh2 + a2 * nh2;
    const shadow = nl * Math.sqrt(a2 + (1-a2)*nv*nv) + nv * Math.sqrt(a2 + (1-a2)*nl*nl);
    // Fold distribution, visibility and the highlight shoulder into one division.
    const energy = nl * a2 * waterFresnel(.5 * Math.sqrt(len));
    return 4 * energy / (8 * Math.PI * denom * denom * shadow + energy);
  }

  // Match the angular channel used in the GPU sky. Depth-tested land is
  // composited independently, so a fork never draws over the course.
  const foldBolt = x => Math.abs(x - Math.floor(x) - .5) - .25;
  function discharge(rx, y, rz, strike) {
    if (y <= 0 || y > .72) return 0;
    const sector = Math.atan2(rx, rz) * .7957747 + strike;
    const cell = Math.floor(sector + .5);
    const i = (cell + 5) % 5 + strike;
    const x = sector - cell - .116 * Math.sin(i * 7);
    if (Math.abs(x) > .3) return 0;
    const u = x - .125 * foldBolt(y * 5 + i) - .048 * foldBolt(y * 16 - i)
      - .022 * foldBolt(y * 39 + i) - .009 * foldBolt(y * 97 - i);
    const arm = Math.max(0, .32 - y);
    const fork = Math.abs(u - arm * (.41 + .14 * foldBolt(28 * y + i)));
    const other = Math.abs(u + (.217 - y) * (.57 + .23 * foldBolt(31 * y - i)));
    const twig = Math.min(fork + .9 * Math.max(0, y - .32), other + Math.max(0, y - .217));
    const core = 4.2 * Math.exp(-430 * Math.abs(u)) + .93 * Math.exp(-74 * Math.abs(u));
    return (core + .38 * Math.exp(-9 * Math.abs(u)) + 1.95 * Math.exp(-640 * twig) * clamp((y - .03) / .13))
      * clamp(y / .05) * clamp((.72 - y) / .37);
  }

  // Software water uses the same expanding rings, hashed on the metre
  // grid to avoid a texture lookup for each sample of the low-res pass.
  function rainRings(x, z, t) {
    const u = Math.floor(x), v = Math.floor(z);
    let h = Math.imul(u, 0x9e3779b1) ^ Math.imul(v, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    const a = (h & 255) / 255, b = ((h >>> 8) & 255) / 255;
    const age = (t * (2.45 + .91 * a) + (h >>> 16) / 65536) % 1;
    const rx = x - u - .5 - (a - .5) * .51, rz = z - v - .5 - (b - .5) * .51;
    const r = Math.sqrt(rx * rx + rz * rz);
    return (1 - age) * clamp(1 - 20 * Math.abs(r - (.018 + .222 * age))) +
      clamp(1 - 13 * r) * clamp(1 - 4.35 * age);
  }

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

  // Sample the same bank coordinates as the ocean shader. Interpolate the
  // circular phase before unwrapping it to keep the chevron tips intact.
  function limitColor(limit, x, z, pixel) {
    const { data, size, focus, strength, pulse, cos, sin } = limit;
    const r2 = (x - focus.x) ** 2 + (z - focus.z) ** 2;
    if (r2 > 52 ** 2) return pixel;
    const u = x + size / 2 - 0.5;
    const v = z + size / 2 - 0.5;
    if (u < 0 || v < 0 || u >= size - 1 || v >= size - 1) return pixel;
    const k = ((u | 0) + (v | 0) * size) * 4;
    const a = u - (u | 0), b = v - (v | 0);
    const read = (i) =>
      (data[i] * (1 - a) + data[i + 4] * a) * (1 - b) +
      (data[i + size * 4] * (1 - a) + data[i + size * 4 + 4] * a) * b;
    const gap = read(k) * 12 / 255 - 6;
    if (gap < -1.6 || gap > 3.5) return pixel;
    const dx = read(k + 1) / 127.5 - 1, dz = read(k + 2) / 127.5 - 1;
    const along = Math.abs(Math.atan2(dz, dx)) * 0.732;
    const wave = 0.5 + 0.5 * (dx * cos + dz * sin);
    const rail = clamp((0.26 - Math.abs(gap)) * 7);
    const core = clamp((0.105 - Math.abs(gap)) * 12);
    const band = clamp((gap + 0.47) * 5) * clamp((2.52 - gap) * 4);
    const tip = gap + 0.74 * along - 1.74 - 0.38 * pulse;
    const arrow = clamp((0.25 - Math.abs(tip)) * 7) * clamp((1.56 - along) * 7);
    const ticks = clamp((0.15 - Math.abs(gap - 2.28)) * 9) * clamp((along - 0.66) * 7);
    const fade = strength * clamp((52 - Math.sqrt(r2)) / 25);
    const glow = (0.21 + 0.18 * wave) * Math.exp(-2.3 * Math.abs(gap));
    const color = (base, dark, amber, white, ice, cyan) => {
      let c = mix(base, dark, band * 0.67) + amber * glow;
      c = mix(mix(c, amber, rail), white, core);
      c = mix(c, mix(amber, ice, 0.24 + 0.76 * pulse), arrow);
      return mix(base, mix(c, cyan, ticks * (0.48 + 0.52 * wave)), fade);
    };
    return pack(
      color(pixel & 255, 5, 255, 255, 194, 20),
      color((pixel >> 8) & 255, 16, 87 + 54 * wave, 237, 255, 230),
      color((pixel >> 16) & 255, 29, 9, 163, 255, 255),
    );
  }

  class CanvasSea {
    constructor() {
      this.field = spectrum();
      this.ripples = SeaRace.shaders?.waterDetail?.canvasSpectrum();
      this.fog = new Float32Array(512);
      this.heat = new Float32Array(256 * 256);
    }
    // Same local coordinates, winding and falloff as the GPU foam pass.
    // Limit each stamp to the visible texels of the 102 m atlas.
    patch(a, t, swirl) {
      const x = this.originX + 2.5 * a.x, z = this.originZ + 2.5 * a.z;
      const radius = 2.5 * a.radius, inv = 1 / radius, phase = a.speed * t;
      const xmin = Math.max(1, Math.ceil(x - radius)), xmax = Math.min(254, Math.floor(x + radius));
      const zmin = Math.max(1, Math.ceil(z - radius)), zmax = Math.min(254, Math.floor(z + radius));
      const sign = Math.sign(a.speed);
      for (let j = zmin; j <= zmax; j++) {
        const v = (j - z) * inv;
        for (let i = xmin; i <= xmax; i++) {
          const u = (i - x) * inv, r2 = u * u + v * v;
          if (r2 >= 1) continue;
          const r = Math.sqrt(r2);
          let density;
          if (swirl) {
            const spiral = .5 + .5 * Math.cos(3 * (Math.atan2(v, u + .00001) - phase) + 14 * sign * r);
            density = (.08 + .72 * spiral * spiral * spiral) * clamp(r * 8);
          } else {
            const rings = Math.cos(17 * r - phase + Math.sin(7 * u + 5 * v));
            density = (.39 + .29 * rings) * (1 - .55 * r);
          }
          const k = i + (j << 8);
          this.heat[k] = Math.max(this.heat[k], a.strength * clamp((1 - r) * 3) * density);
        }
      }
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
      if (wake.returns?.count) wake.returns.paintCPU(this, frame.t);
      for (let i = 0; i < wake.eddyCount; i++) this.patch(wake.eddies[i], frame.t, true);
      for (let i = 0; i < wake.bubbleCount; i++) this.patch(wake.bubbles[i], frame.t, false);
      for (const trail of wake.trails) {
        for (const a of trail.samples) {
          const age = frame.t - a.t;
          if (age < 0 || age > wake.foamLife) continue;
          const power = Math.min(1.6, a.froth) * (1 - age / wake.foamLife);
          const width = SeaRace.spray.width(a, age);
          for (let side = -1; side <= 1; side++) {
            const bias = side * a.slide;
            const lateral = side * (width + age * 1.44 * bias);
            const length = side ? 0.52 : 1.46;
            const x = this.originX + 2.5 * (a.x + a.currentX * age - a.fx * length - a.tz * lateral);
            const z = this.originZ + 2.5 * (a.z + a.currentZ * age - a.fz * length + a.tx * lateral);
            const r = (side ? 1.46 : 2.12) + age * (side ? 0.96 : 2.46) + power * 0.46,
              inv = 1 / (r * r);
            const alpha = power * (side ? 0.85 + bias * 0.38 : 0.49 + 0.34 * a.drive);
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

    // Rasterize the same indexed surface used by WebGL. Perspective-correct
    // interpolation supplies depth and normals once per visible pixel. The
    // skyline reflection below then costs no per-pixel spectrum evaluations.
    surface(target, frame) {
      const { width: W, height: H } = target.image;
      const detail = SeaRace.WaterGrid.detail(frame);
      if (!this.grid || this.grid.quality !== detail) {
        this.grid = new SeaRace.WaterGrid(detail);
        this.projected = new Float32Array(this.grid.count * 3);
      }
      const m = target.vp;
      const { vertices: v, indices: f } = this.grid.update(frame, m);
      if (this.samples?.length !== 5 * W * H) this.samples = new Float32Array(5 * W * H);
      const q = this.projected, out = this.samples;
      out.fill(0);
      let first = H;
      for (let i = 0, j = 0; i < v.length; i += 8, j += 3) {
        const x = v[i], y = v[i + 1], z = v[i + 2];
        const d = m[3] * x + m[7] * y + m[11] * z + m[15];
        const inv = d > .065 ? 1 / d : 0;
        q[j] = (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) * inv) * W * .5 - .5;
        q[j + 1] = (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * inv) * H * .5 - .5;
        q[j + 2] = inv;
      }
      for (let i = 0; i < f.length; i += 3) {
        const a = 3 * f[i], b = 3 * f[i + 1], c = 3 * f[i + 2];
        const za = q[a + 2], zb = q[b + 2], zc = q[c + 2];
        if (!za || !zb || !zc) continue;
        const ax = q[a], ay = q[a + 1], bx = q[b], by = q[b + 1], cx = q[c], cy = q[c + 1];
        const xmin = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
        const xmax = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx)));
        if (xmin > xmax) continue;
        const ymin = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
        const ymax = Math.min(H - 1, Math.floor(Math.max(ay, by, cy)));
        if (ymin > ymax) continue;
        const area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
        if (Math.abs(area) < .001) continue;
        first = Math.min(first, ymin);
        const ux = (by - cy) / area, uy = (cx - bx) / area;
        const vx = (cy - ay) / area, vy = (ax - cx) / area;
        const A = f[i] * 8 + 3, B = f[i + 1] * 8 + 3, C = f[i + 2] * 8 + 3;
        for (let y = ymin; y <= ymax; y++) {
          let u = (xmin - cx) * ux + (y - cy) * uy;
          let w = (xmin - cx) * vx + (y - cy) * vy;
          for (let x = xmin, j = y * W + x; x <= xmax; x++, j++, u += ux, w += vx) {
            if (u < -1e-6 || w < -1e-6 || u + w > 1.000001) continue;
            const inv = zc + u * (za - zc) + w * (zb - zc);
            const k = 5 * j;
            if (inv <= target.depth[j] || inv <= out[k]) continue;
            out[k] = inv;
            const p = za * u / inv, r = zb * w / inv, s = 1 - p - r;
            out[k+1] = v[A] * p + v[B] * r + v[C] * s;
            out[k+2] = v[A+1] * p + v[B+1] * r + v[C+1] * s;
            out[k+3] = v[A+2] * p + v[B+2] * r + v[C+2] * s;
            out[k+4] = v[A+3] * p + v[B+3] * r + v[C+3] * s;
          }
        }
      }
      return first;
    }

    // Mirror the projected skyline about the horizon, then perturb the lookup
    // using wind and ripples. Shore depth still occludes the sea surface.
    paint(target, frame, camera, basis, projection, mirror) {
      const { field, fog } = this;
      const { image, pixels, depth } = target,
        { width: W, height: H } = image;
      const mw = mirror?.image.width, mh = mirror?.image.height;
      const { t, weather: w } = frame;
      const focus = frame.racers[frame.follow ?? 0];
      const strength = SeaRace.course.limitStrength(frame.track, focus);
      let limit;
      if (strength > 0) {
        const [pulse, cos, sin] = SeaRace.course.limitLight(frame);
        limit = { ...this.limit, focus, strength, pulse, cos, sin };
      }
      const { side, up, forward } = basis;
      const [x0, h0, z0] = camera.eye;
      const eye = Math.max(0.31, h0-(frame.datum??0));
      const [horizon, zenith, cloud, sun, deep, shallow] = w.palette.map((v) => v.map((n) => 255 * n));
      const [sx, sy, sz] = w.sun;
      const dx = 2 / (W * projection[0]),
        dy = 2 / (H * projection[5]);
      const firstX = (1 / W - 1 + projection[8]) / projection[0];
      const firstY = (1 - 1 / H + projection[9]) / projection[5];
      const flash = frame.reduceMotion ? 0 : 137 * w.lightning;
      for (let i = 0; i < 512; i++) fog[i] = 1 - Math.exp(-w.fog * Math.max(0, i - 12) * 0.83);
      const path = SeaRace.forecast.transport(w, t);
      const drift = t * 1.9 + path[2] * 0.19;
      const location = frame.track.index || 0;
      const cloudX = (location * 107) % 256 + .029 * x0 - .061 * path[0];
      const cloudZ = (location * 67) % 256 + .029 * z0 - .061 * path[1];
      const day = 1 - 0.87 * (w.night || 0);
      const look = frame.waterLook || SeaRace.waterProfiles.neutral;
      const [roughness, , causticGain, reflectionGain] = look.response;
      const micro = roughness * Math.min(.25, .035 + .12 * clamp(Math.hypot(w.windX || 0, w.windZ || 0)*.055)
        + .078 * clamp(w.wave*.61) + .055 * (w.rain || 0));
      const daylight = .27 + .77 * day, cloudLight = 1 - w.clouds * .76;
      const frothR = 83 + 139 * day, frothG = 131 + 120 * day, frothB = 171 + 84 * day;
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
          const k = alt * 4.12 / (1 + alt * 3.12);
          const align = Math.max(0, rx * sx + alt * sy + rz * sz);
          const cube = align * align * align,
            sixth = cube * cube;
          const glint =
            (sixth * sixth * 0.21 + Math.max(0, align - 0.988) * 15 + (align > 0.99959 ? 1.1 : 0)) *
            transmission;
          // Project two decks onto the dome. The light-facing edge stays
          // on the same side of each bank as the camera turns.
          const reach = 39 / (.123 + alt);
          const cx = cloudX + reach * rx, cz = cloudZ + reach * rz;
          const mass = sample(field, cx, cz);
          const curl = sample(field, cx * 2.73, cz * 2.73 + t * .07);
          const density = clamp(.81 * mass + .38 * curl + 1.59 * w.clouds - .55);
          const cover = density * density * (3 - 2 * density) * Math.min(1, alt * 7.3);
          const edge = cover > 0 ? sample(field, cx + sx * 5, cz + sz * 5) : 0;
          const sunlight = clamp(.54 + .87 * (mass - edge) + .43 * (1 - density));
          const clouds = cover * (.48 + .49 * sunlight + .17 * sixth);
          const a = (1 - cover) * (1 - k), b = (1 - cover) * k;
          const shine = glint * (1 - .85 * cover);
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
                1.38 * w.aurora *
                Math.exp(-Math.max(0, d) * 6.8) *
                clamp((d + 0.044) * 20) *
                (0.75 + 0.25 * Math.sin(rx * 119 + rz * 81 + t * 0.9));
            stars =
              field[((rx * 570) & 255) + (((rz * 472 + alt * 235) & 255) << 8)] > 1.68
                ? 195 * w.night
                : 0;
          }
          const bolt = flash > .14 ? 1.86 * flash * discharge(rx, alt, rz, w.strike || 0) : 0;
          const heat = w.heat ? w.heat * Math.exp(-6 * alt) * (.5 + align) : 0;
          pixels[j] = pack(
            horizon[0] * a +
              zenith[0] * b +
              cloud[0] * clouds +
              sun[0] * shine +
              glow * 21 +
              flash + bolt * .71 + heat * 46 +
              stars,
            horizon[1] * a +
              zenith[1] * b +
              cloud[1] * clouds +
              sun[1] * shine +
              glow * 169 +
              flash + bolt * .86 + heat * 29 +
              stars,
            horizon[2] * a +
              zenith[2] * b +
              cloud[2] * clouds +
              sun[2] * shine +
              glow * 113 +
              flash + bolt * 1 + heat * 11 +
              stars,
          );
        }
      }
      const ux = path[0] * 0.37, uz = path[1] * 0.37;
      const tile = this.ripples;
      const shiftU = t * 3 - path[0] * 1.1;
      const shiftV = t * 5 - path[1] * 1.1;
      const hInv = 1 / Math.max(0.001, up[1] * dy);
      const top = this.surface(target, frame);
      const gain = look.foam * (frame.water?.config.wave_foam_intensity ?? 1) * (frame.optics?.deposit[3] ?? 1);
      const bounce=frame.optics?.optics[0]??1;
      const flow=frame.flow,flowLight=1-.46*(w.night||0);
      const buf = this.samples;
      const optics=frame.optics?.optics;
      const clarity=optics?.[2]??0,extinction=optics?.[1]??1;
      const current=frame.optics?.drift;
      const wetFilm=frame.optics?.deposit[1]??0;
      const fines=frame.optics?.fines??[1,1,1,0];
      const ice=current?.[2]??0,organic=current?.[3]??0;
      const scaleUV=current?1/Math.max(.001,Math.hypot(current[0],current[1])):0;
      const fx=(current?.[0]??0)*scaleUV, fz=(current?.[1]??0)*scaleUV;
      const offsetX=(current?.[0]??0)*t, offsetZ=(current?.[1]??0)*t;
      const wetEye=SeaRace.venueLight.immersion(frame,camera.eye);
      for (let row = Math.min(top, firstWater); row < H; row++) {
        const y = firstY - row * dy;
        const vx = forward[0] + up[0] * y,
          vy = forward[1] + up[1] * y,
          vz = forward[2] + up[2] * y;
        for (let col = 0, j = row * W; col < W; col++, j++) {
          const x = firstX + col * dx;
          const ny = vy + side[1] * x;
          const k = j * 5;
          // Fallback sky line beyond the last ring or clipped near edge.
          const near = buf[k] || -ny / eye;
          if (near <= 0 || (!buf[k] && depth[j])) continue;
          const d = Math.min(500, 1 / near);
          const rx = vx + x * side[0],
            rz = vz + x * side[2];
          const wx = x0 + rx * d,
            wz = z0 + rz * d;
          const scale = w.wave / (1 + 0.012 * d);
          const ridge = sample(field, wx * 3.9 - ux, wz * 4.05 - uz + t * 4);
          let ripple = 0, facet = 0, nearDetail = 0, lace = 0;
          if (!tile) {
            ripple = sample(field, wx * 14 + wz * 7 + t * 11, wz * 15 - wx * 5 - drift * 2);
          } else if (d < 26) {
            // Fade out the smaller scales before they become subpixel.
            const u = Math.floor(wx * 23 + wz * 7 + shiftU + ridge * 5);
            const v = Math.floor(wz * 28 - wx * 8 + shiftV - ridge * 6);
            const texel = tile[(u & 255) + ((v & 255) << 8)];
            nearDetail = Math.min(1, (26 - d) * .054);
            ripple = (((texel >> 16) & 255) - 128) * nearDetail / 141;
            facet = (((texel & 255) - 128) * rx + (((texel >> 8) & 255) - 128) * rz) * nearDetail / 191;
            lace = 1 - (texel >>> 24) / 255;
          }
          const slopeX = buf[k + 1], slopeZ = buf[k + 2];
          const n = .43 * facet + (ridge * 0.68 + ripple * 0.31) * scale + 2 * (slopeX * rx + slopeZ * rz);
          const b = (ridge - ripple) * scale + 2 * (slopeX * rz - slopeZ * rx);
          const horizonY = row + ny * hInv;
          const shiftX = clamp((col + b * W * 0.018) | 0, 0, W - 1);
          const shiftY = clamp(
            (2 * horizonY - row + n * H * 0.113) | 0,
            0,
            Math.max(0, (horizonY - 1) | 0),
          );
          let ref = horizonY > 0 ? pixels[shiftX + shiftY * W] : 0xffc69065;
          const inv = 1 / Math.sqrt(1 + x * x + y * y);
          const nx = slopeX + .072 * ripple, nz = slopeZ - .092 * facet;
          const invN = 1 / Math.sqrt(1 + nx*nx + nz*nz);
          const nv = clamp((-ny + nx * rx + nz * rz) * inv * invN);
          const grazing = 1 - nv;
          let reflection = waterFresnel(nv);
          if (mirror && d < 65 && buf[k]) {
            const u = Math.floor(((col + .5) / W + b * .009) * mw);
            const v = Math.floor(((row + .5) / H + n * .032) * mh);
            const at = v * mw + u;
            if (u >= 0 && u < mw && v >= 0 && v < mh &&
                mirror.depth[at] > 0 && mirror.depth[at] < near * 1.025) {
              const strength = clamp((65 - d) / 25);
              ref = mirror.pixels[at];
              reflection += .22 * strength * (1 - reflection);
            }
          }
          const visibility = 1 - fog[Math.min(511, d | 0)] * 0.72;
          const shoal = buf[k] ? clamp(1 - buf[k + 3] * .125) : 0;
          const water = clamp(0.54 - .28 * nearDetail + n * 0.28 + 0.058 * b + 0.25 * grazing + .29 * shoal, 0.14, 0.97);
          const foamX = this.originX + 2.5 * wx + 1.25 * b,
            foamZ = this.originZ + 2.5 * wz + 1.52 * n;
          const wake =
            foamX >= 0 && foamX < 255 && foamZ >= 0 && foamZ < 255
              ? sample(this.heat, foamX, foamZ)
              : 0;
          const rings = w.rain && d < 22
            ? w.rain * .39 * clamp((22 - d) / 10) * rainRings(wx * 1.54, wz * 1.54, t) : 0;
          const whitecap = buf[k + 4] + rings;
          // Break up the bright centre of a braking wake without extra
          // wave samples. The pores stay in world space as the camera moves.
          const pores = clamp(1.38 * Math.abs(ripple - .47 * ridge));
          let foam = clamp((gain * wake + whitecap) * (0.72 + 0.57 * ripple + 0.33 * n + 0.39 * Math.abs(b)))
            * (.72 + .28 * pores);
          if (nearDetail > 0) {
            const foamPower = Math.min(1, 4.61 * gain * wake);
            foam = clamp(foam + nearDetail * foamPower * (.29 + .34 * lace + .29 * facet + .31 * ripple));
            const glint = clamp(facet + .58 * ripple + .21 * ridge - .18);
            reflection += (1 - reflection) * nearDetail * glint * (.39 + .47 * glint);
          }
          const sparkle = clamp((b + 0.41 * n - 1.42) * 2) * day * 0.42;
          const caustic = causticGain * clamp(1 - 9 * Math.abs(ridge - ripple)) * shoal *
            clamp(2 - d / 12) * day * (1 - foam);
          const nl = (sy - nx*sx - nz*sz) * invN;
          const vl = -(rx*sx + ny*sy + rz*sz) * inv;
          // Skip the half-vector division and GGX tail outside the solar lobe.
          const len = 2 + 2 * vl, sum2 = (nv + nl) * (nv + nl);
          const spec = nl > 0 && nv > 0 && len >= 1e-8 && sum2 >= .7 * len
            ? sunGGX(nv, nl, len, sum2, micro, foam, d) : 0;
          const bright = (spec + sparkle) * daylight * cloudLight;
          reflection*=.36+.64*bounce;
          // Use the CPU spectrum in the same world direction as the GPU
          // noise. There is no new layer or second pass over the framebuffer.
          let silt=0,flake=0,film=0,band=.5,opening=0;
          if(current) {
            const close=clamp((92-d)/66)*(1-clamp(wake));
            if(close>0) {
              const a=wx-offsetX,h=wz-offsetZ;
              const strand=sample(field,(a*fx+h*fz)*.62+ridge*.19,(a*fz-h*fx)*4.2+ridge*.24);
              band=clamp(.5+.76*strand);
              flake=ice*close*(.032+clamp(1-5*Math.abs(strand))*clamp(1-d/33)*.14);
              film=wetFilm*close*clamp(1.38*strand-.29);
            }
            opening=fines[3]*close*clamp((.41-band)/.35);
            silt=Math.min(.71,organic*(.56+.69*close*band)*(1-opening));
            reflection=clamp(reflection*(1-.45*silt+.13*film));
            band=.49+.53*(band-.5)*close;
          }
          const wet = visibility * (1 - foam);
          const l = (1 - reflection) * wet * (1 - .17 * nearDetail + .22 * facet);
          // A depth-tested surface sample is in front of this solid pixel.
          // Attenuate the already drawn bottom and submerged landmarks by
          // the length of the immersed ray. No second colour buffer needed.
          let through=0;
          const substrate=pixels[j];
          if(clarity && depth[j]>0 && buf[k] && d<92 && wetEye<1) {
            // The depth buffer follows the unrefracted viewing ray. Use its
            // vertical component and Snell's law (air to water, n = 4/3)
            // for the distance travelled under the surface. The soft cap
            // on grazing rays keeps the opposite shore behind the horizon.
            const cosine=Math.abs(ny)*inv;
            const thickness=Math.max(0,1/depth[j]-d)*Math.max(.16/inv,Math.abs(ny));
            const metres=thickness/Math.sqrt(.4375+.5625*cosine*cosine);
            const falloff=metres*extinction*(1-opening);
            if(falloff<6.4) {
              through=l*Math.min(.94,.38+.53*clarity+opening)*(1-wetEye)*Math.exp(-falloff);
            }
          }
          const a = (1 - water) * (l-through)*(1-silt),
            f = water * (l-through)*(1-silt),
            mass=silt*(l-through), glaze=(.23+.77*day)*l,
            c = reflection * wet * (1 + (reflectionGain - 1) * nv),
            haze = 1 - visibility;
          pixels[j] = pack(
            (substrate&255) * through + deep[0] * a +
              mass*fines[0]*mix(deep[0],shallow[0],band)+glaze*(flake*213+film*19*ridge) +
              shallow[0] * f +
              (ref & 255) * c +
              foam * frothR +
              sun[0] * bright + 19 * caustic +
              horizon[0] * haze +
              flash,
            (substrate>>8&255) * through + deep[1] * a +
              mass*fines[1]*mix(deep[1],shallow[1],band)+glaze*(flake*238-film*15*facet) +
              shallow[1] * f +
              ((ref >> 8) & 255) * c +
              foam * frothG +
              sun[1] * bright + 41 * caustic +
              horizon[1] * haze +
              flash,
            (substrate>>16&255) * through + deep[2] * a +
              mass*fines[2]*mix(deep[2],shallow[2],band)+glaze*(flake*255-film*17*ridge) +
              shallow[2] * f +
              ((ref >> 16) & 255) * c +
              foam * frothB +
              sun[2] * bright + 34 * caustic +
              horizon[2] * haze +
              flash,
          );
          if(flow&&d<155)pixels[j]=SeaRace.flow.color(flow,wx,wz,pixels[j],
            clamp((155-d)*.02)*visibility,flowLight,ridge+ripple);
          if (limit) pixels[j] = limitColor(limit, wx, wz, pixels[j]);
        }
      }
      if(wetEye>0) {
        const loss=frame.optics.optics[1]*.45;
        for(let j=0;j<W*H;j++){
          const r=pixels[j]&255,g=pixels[j]>>8&255,b=pixels[j]>>16&255;
          const weight=wetEye*(1-Math.exp(-loss/(depth[j]+.001)));
          pixels[j]=pack(mix(r,deep[0],weight),mix(g,deep[1],weight*.92),mix(b,deep[2],weight*.82));
        }
      }
    }
    // Test against both the actual surface and the nearby solid geometry.
    // Fade below the interface and leave the detailed rider pass in front.
    bubbles(target, frame, projection, air) {
      const count = air.prepare(frame), p = air.vertices;
      const { pixels, depth, vp: m, image: { width: w, height: h } } = target;
      const light = 1 - .44 * (frame.weather.night || 0);
      for (let k = 0; k < count * 5; k += 5) {
        const x = p[k], y = p[k + 1], z = p[k + 2];
        const d = m[3] * x + m[7] * y + m[11] * z + m[15];
        if (d < .32) continue;
        const cx = (1 + (m[0]*x + m[4]*y + m[8]*z + m[12]) / d) * w * .5;
        const cy = (1 - (m[1]*x + m[5]*y + m[9]*z + m[13]) / d) * h * .5;
        const r = clamp(p[k + 3] * h * projection[5] * .5 / d, 1.1, 16);
        for (let j = Math.max(0, Math.floor(cy-r)); j < Math.min(h, cy+r); j++) {
          for (let i = Math.max(0, Math.floor(cx-r)); i < Math.min(w, cx+r); i++) {
            const at = i + w * j;
            if (depth[at] * d > 1 || this.samples[at * 5] * d < .99) continue;
            const u = (i + .5 - cx) / r, v = (j + .5 - cy) / r;
            const rr = u*u + v*v;
            if (rr >= 1) continue;
            const glow = light * clamp(.29 + rr + .53 * clamp(1 - 5*((u+.3)**2 + (v+.3)**2)) - v*.22);
            const a = .45 * p[k + 4] * clamp((1 - rr) * 3);
            const col = pixels[at];
            pixels[at] = pack(mix(col & 255, 202 * glow, a),
              mix((col >> 8) & 255, 51 + 204 * glow, a), mix((col >> 16) & 255, 78 + 177 * glow, a));
          }
        }
      }
    }
  }
  return CanvasSea;
})();
