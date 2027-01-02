"use strict";

SeaRace.SoftwareModel = (() => {
  // Small z-buffer for browsers which disable GPU access. Reuse the production
  // meshes, rider rig, wardrobe and tuning. The scenery and opponents are drawn
  // by CanvasWorld at a lower resolution, except the current replay subject.
  const { multiply, transform, clamp } = SeaRace.math;
  const { rgb } = SeaRace.fleet;
  const studioLight = { direction: [-0.49, 0.83, 0], tint: [1, 1, 1] };
  const pixels = (c) => c.map((x) => Math.round(x * 255));
  function inkOffset(x, y, z) {
    let u, v;
    if (z > 0.49 && y > 0.355 && Math.abs(x) < 0.53) {
      u = 0.25 - (0.5 * x) / 1.12;
      v = 0.75 - (z - 1.19) * 0.36;
      if (v < 0.503 || v > 0.997) return -1;
    } else {
      if (Math.abs(x) < 0.29 || Math.abs(z) > 2.12) return -1;
      u = 0.5 - (Math.sign(x) * z) / 4.32;
      v = 0.5 - (y - 0.165) * 1.13;
      if (v < 0.008 || v > 0.992) return -1;
      v = (v + (x < 0 ? 1 : 0)) * 0.25;
    }
    return 4 * (((u * 1024) | 0) + 1024 * ((v * 1024) | 0));
  }
  class SoftwareModel {
    constructor() {
      this.output = document.createElement("canvas");
      this.ctx = this.output.getContext("2d");
      this.braid = new SeaRace.Braid(true);
      this.fibers = SeaRace.riderMaterial();
      this.tmp = new Float32Array(0);
      this.waterline = new SeaRace.softwareDetail.Waterline();
    }
    prepare(frame) {
      const { vehicle, gear, tuning, look } = frame;
      const detached = SeaRace.createCraft.separateParts(frame.racers?.[0]);
      const riding = frame.mode !== "garage" || frame.rider;
      const board = look.decals.some((d) => d.area === "back");
      const fit =
        riding && gear ? (frame.helmetFit ?? SeaRace.wardrobe.factory(gear.helmet, gear.visor)) : null;
      this.fit = fit;
      const key = JSON.stringify([
        vehicle,
        gear,
        tuning,
        riding,
        detached,
        board,
        look.jersey,
        SeaRace.headgear.key(fit),
      ]);
      if (this.key !== key) {
        const { parts, pose, skin, head, eyelids } = SeaRace.createCraft.forDisplay(
          vehicle, riding, SeaRace.fleet.jerseyNumber(0, frame), gear, fit, detached,
        );
        this.skin = skin;
        this.head = head;
        this.eyelids = eyelids;
        if (fit) this.cloth = SeaRace.textiles.fabric(gear.suit);
        const extra = SeaRace.fittings(vehicle, tuning, board);
        this.parts = parts;
        this.pose = pose;
        this.addons = [extra, SeaRace.familyKit(vehicle)];
        this.key = key;
        this.braid.reset();
      }
      this.finish = look.finish;
      this.clearLens = this.head?.clear;
      this.palette = Object.fromEntries(
        Object.entries(look.colors).map(([k, v]) => [k, pixels(rgb(v))]),
      );
      if (gear?.visor) {
        const tint = pixels(rgb(SeaRace.wardrobe.shades[gear.visor]));
        this.palette.glass = this.palette.glass.map((c, i) => 0.26 * c + 0.74 * tint[i]);
      }
      this.palette.board = [11, 19, 30];
      const stamp = vehicle + ":" + JSON.stringify(look.decals);
      if (this.stamp !== stamp) {
        this.stamp = stamp;
        this.ink = null;
        if (look.decals.length) {
          if (!this.decalContext) {
            const c = document.createElement("canvas");
            c.width = c.height = 1024;
            this.decalContext = c.getContext("2d", { willReadFrequently: true });
          }
          const ctx = this.decalContext;
          SeaRace.livery.render(ctx, look.decals, vehicle);
          this.ink = ctx.getImageData(0, 0, 1024, 1024).data;
        }
      }
    }
    draw(ctx, frame, dt, vp) {
      const { width: w, height: h } = ctx.canvas;
      if (this.output.width !== w || this.output.height !== h || !this.depth) {
        this.output.width = w;
        this.output.height = h;
        this.image = this.ctx.createImageData(w, h);
        this.depth = new Float32Array(w * h);
        this.pixels = new Uint32Array(this.image.data.buffer);
        this.bounds = null;
      }
      this.prepare(frame);
      // The rider occupies only a small fraction of a chase frame. Clear
      // last frame's covered rows, including the depth used by spray, then
      // collect exact screen bounds while rasterizing the new triangles.
      const last = this.bounds;
      if (last) {
        if ((last.right - last.left) * (last.bottom - last.top) > w * h * 0.46) {
          this.depth.fill(0);
          this.pixels.fill(0);
        } else
          for (let row = last.top; row < last.bottom; row++) {
            const start = row * w + last.left,
              end = row * w + last.right;
            this.depth.fill(0, start, end);
            this.pixels.fill(0, start, end);
          }
      }
      this.bounds = { left: w, top: h, right: 0, bottom: 0 };
      const b = frame.racers[0];
      const studio = frame.mode === "garage";
      this.light = studio ? studioLight : SeaRace.Raster.daylight(frame);
      const { y, roll, pitch } = studio
        ? { y: 0.65, roll: 0, pitch: 0 }
        : SeaRace.weather.pose(b, frame.t, frame.water ?? frame.weather.wave);
      const model = studio ? transform(0, 0.65, 0) : transform(b.x, y, b.z, b.yaw, roll, pitch);
      this.wet = !studio && b.jump < 1 && !(b.deck > 1);
      if (this.wet) this.waterline.update(frame, b);
      this.swimmer(frame, b);
      const riderBase = SeaRace.createCraft.riderFrame(b, model);
      const poses = this.pose(b, frame.t);
      const skin = this.skin?.update(poses);
      for (let i = 0; i < poses.length; i++) {
        this.raster(this.parts[i], multiply(i < 2 ? model : riderBase, poses[i]), vp, i);
      }
      if (skin) this.raster(skin, riderBase, vp, 2);
      if (this.head) {
        const head = multiply(riderBase, poses[3]);
        const closed = frame.reduceMotion ? 0 : SeaRace.headgear.Eyelids.amount(frame.t);
        if (closed > 0) this.raster(this.eyelids.update(closed), head, vp, 3);
        const pose = SeaRace.headgear.matrices(head, this.fit);
        if (this.head.jaw) this.raster(this.head.jaw, pose.jaw, vp, 3);
        if (this.head.visor) this.raster(this.head.visor, pose.visor, vp, 3);
        if (this.head.lens) this.raster(this.head.lens, pose.visor, vp, 3);
      }
      for (const mesh of this.addons) this.raster(mesh, model, vp, 0);
      if (poses.length > 2) {
        const braid = frame.braid || this.braid;
        const data = b.braidState
          ? braid.sample(poses, frame.t, b.braidState)
          : braid.update(b, poses, dt, frame.t, frame.weather);
        this.raster(data, riderBase, vp, 12);
      }
      if (frame.follow) this.drawRival(frame, vp, frame.racers[frame.follow]);
      else if (frame.mode !== "reel") this.rival = null;
      const { left, top, right, bottom } = this.bounds;
      const width = right - left,
        height = bottom - top;
      if (width > 0 && height > 0) {
        this.ctx.putImageData(this.image, 0, 0, left, top, width, height);
        ctx.drawImage(this.output, left, top, width, height, left, top, width, height);
      }
    }

    // Share depth with the player and the spray. Keep just one detailed
    // opponent in memory and never apply the player's decals or visor to it.
    drawRival(frame, vp, b) {
      const id = b.vehicle || 0;
      const jersey = SeaRace.fleet.jerseyNumber(b.id, frame);
      const detached = SeaRace.createCraft.separateParts(b);
      if (this.rival?.id !== id || this.rival.jersey !== jersey || this.rival.detached !== detached) {
        const { parts, pose } = SeaRace.createCraft(id % 3, true, jersey, null, true, detached);
        if (id > 2) SeaRace.familyShape(id, parts[0]);
        this.rival = { id, jersey, detached, parts, pose, kit: id > 2 ? SeaRace.familyKit(id) : null };
      }
      const { y, roll, pitch } = SeaRace.weather.pose(b, frame.t, frame.water ?? frame.weather.wave);
      const base = transform(b.x, y, b.z, b.yaw, roll, pitch);
      this.wet = b.jump < 1 && !(b.deck > 1);
      if (this.wet) this.waterline.update(frame, b);
      const { parts, pose, kit } = this.rival;
      const poses = pose(b, frame.t);
      this.swimmer(frame, b);
      const riderBase = SeaRace.createCraft.riderFrame(b, base);
      const paint = pixels(frame.colors[b.id]);
      for (let i = 0; i < parts.length; i++)
        this.raster(parts[i], multiply(i < 2 ? base : riderBase, poses[i]), vp, i, paint);
      if (kit) this.raster(kit, base, vp, 0, paint);
    }

    swimmer(frame, b) {
      this.clipRider = SeaRace.pacing.hasSwimmer(b);
      if (!this.clipRider) return;
      this.swimmerLine ??= new SeaRace.softwareDetail.Waterline();
      this.swimmerLine.update(frame, {x:b.fallX, z:b.fallZ});
    }

    raster(mesh, m, vp, part, paint = null) {
      const { vertices: v, indices: f } = mesh;
      if (!f.length) return;
      const W = this.output.width,
        H = this.output.height;
      const len = (v.length / 10) * 6;
      if (len > this.tmp.length) this.tmp = new Float32Array(len);
      const q = this.tmp,
        M = multiply(vp, m);
      const p = this.palette;
      const { direction, tint } = this.light;
      // Rotate the directional light into the local basis once per part.
      const axis = (i) => m[i] * direction[0] + m[i + 1] * direction[1] + m[i + 2] * direction[2];
      const lx = axis(0),
        ly = axis(4),
        lz = axis(8);
      // The clip w row contains the camera's forward direction in model
      // space. Use it once per part, without sampling a cubemap per pixel.
      const invView = -1 / (Math.hypot(M[3], M[7], M[11]) || 1);
      const vx = M[3] * invView, vy = M[7] * invView, vz = M[11] * invView;
      const viewUp = m[1] * vx + m[5] * vy + m[9] * vz;
      const eyeSun = vx * lx + vy * ly + vz * lz;
      const studio = this.light === studioLight;
      const finish = paint ? 0 : this.finish;
      const wet = !this.diving && (part >= 2 ? this.clipRider : this.wet && part === 0);
      const sea = this.clipRider && part >= 2 ? this.swimmerLine : this.waterline;
      if (wet && sea.gaps.length < v.length / 10) {
        sea.gaps = new Float32Array(v.length / 10);
        sea.sides = new Uint8Array(v.length / 10);
      }
      const { gaps, sides } = sea;
      for (let i = 0, j = 0; i < v.length; i += 10, j += 6) {
        const x = v[i],
          y = v[i + 1],
          z = v[i + 2];
        const w = M[3] * x + M[7] * y + M[11] * z + M[15];
        const inv = w > 0.04 ? 1 / w : 0;
        q[j] = (1 + (M[0] * x + M[4] * y + M[8] * z + M[12]) * inv) * W * 0.5;
        q[j + 1] = (1 - (M[1] * x + M[5] * y + M[9] * z + M[13]) * inv) * H * 0.5;
        q[j + 2] = inv;
        if (wet) {
          const X = m[0] * x + m[4] * y + m[8] * z + m[12];
          const Y = m[1] * x + m[5] * y + m[9] * z + m[13];
          const Z = m[2] * x + m[6] * y + m[10] * z + m[14];
          const gap = sea.clearance(X, Y, Z);
          gaps[i / 10] = gap * inv;
          sides[i / 10] = gap < -.22 ? 0 : gap > 1 / 22 ? 2 : 1;
        }
        const kind = v[i + 9];
        const ny = m[1] * v[i + 3] + m[5] * v[i + 4] + m[9] * v[i + 5];
        const direct = lx * v[i + 3] + ly * v[i + 4] + lz * v[i + 5];
        if (kind === 17 || kind === 20 || kind === 28) {
          // Use the same broad terminator as skinLight. The photographed
          // area already has its own shading, easing into the ears and neck.
          const wrap = clamp((direct + 0.62) / 1.58);
          const soft = 0.663 + 0.072 * ny + 0.397 * wrap * wrap * (3 - 2 * wrap);
          if (kind === 17) {
            q[j + 3] = soft + (0.93 - soft) * 0.47 * v[i + 8];
          } else {
            const intensity = 255 * (kind === 28 ? soft * 0.53 + 0.437 : soft);
            q[j + 3] = v[i + 6] * intensity * 0.982;
            q[j + 4] = v[i + 7] * intensity;
            q[j + 5] = v[i + 8] * intensity * 1.034;
          }
          continue;
        }
        const light = 0.59 + 0.59 * Math.max(0, direct);
        // The textile and braid carry UV and a single intensity. They
        // never read any of the palette or finish channels below.
        if (kind === 22 || kind === 27) {
          const fiber = kind === 27 ? light * 0.49 + 0.589 : 1;
          const amount = kind === 27 ? light : light + 0.064;
          q[j + 3] = 255 * fiber * v[i + 8] * amount;
          continue;
        }
        let c = null;
        if (paint) {
          if (v[i + 6] < 0) c = paint;
        } else if (kind === 16) c = p.board;
        else if (v[i + 6] < 0) c = part === 3 ? p.helmet : part > 1 ? p.suit : p.body;
        else if (part === 0) {
          if (kind === 4) c = p.metal;
          else if (kind === 3 && y > 0.44 && z < 0.24 && Math.abs(x) < 0.27) c = p.seat;
          else if (kind === 2 && v[i + 6] > 0.93 && v[i + 7] > 0.93) c = p.trim;
          else if (kind === 2 && v[i + 6] < 0.18 && v[i + 7] < 0.27 && v[i + 8] < 0.36) c = p.base;
        } else if (part === 1 && kind === 3 && Math.abs(x) > 0.19) c = p.grip;
        else if (part === 3 && kind === 8) c = p.glass;
        const lacquer = kind === 2 && (part !== 0 || finish !== 1);
        const alloy = kind === 4 || (kind === 2 && part === 0 && finish === 5);
        let glint = 0, sky = 0, reflect = 0;
        if (lacquer || alloy || kind === 8 || kind === 3) {
          const facing = clamp(vx * v[i + 3] + vy * v[i + 4] + vz * v[i + 5]);
          const up = 2 * ny * facing - viewUp;
          const rim = 1 - facing;
          const power = alloy ? .51 : kind === 8 ? .39 : lacquer ? .127 : .022;
          reflect = power + rim * rim * rim * (kind === 3 ? .084 : .39);
          const sun = clamp((2 * direct * facing - eyeSun - .903) * 10.31);
          const box = studio ? Math.max(0, 1 - Math.abs(up - .72) * 9) : 0;
          glint = (sun * sun * 154 + box * 77) * Math.min(.95, power * 5);
          sky = reflect * (studio ? 31 + 87 * clamp(up) : 59 + 142 * clamp(.5 + 2.67 * up));
        }
        const opacity = kind === 21 ? light + 0.064 :
          kind === 5 ? 1.38 : (light + .098 * ny) * (1 - .73 * reflect) * (v[i + 6] === -0.5 ? 0.54 : 1);
        if (part === 0 && kind === 2 && finish) {
          for (let k = 0; k < 3; k++) {
            let base = c ? c[k] : 255 * v[i + 6 + k];
            if (finish === 3) base = base * 0.71 + 77 * Math.sin(2.4 * k + reflect * 9 + ny) ** 2;
            if (finish === 4) base *= 0.32 + 0.25 * Math.sin((x + y - z) * 65) ** 2;
            if (finish === 5) base = base * 0.54 + 74 * (0.6 + 0.5 * ny);
            if (finish === 2) base = base * 0.83 + 24;
            q[j + 3 + k] = base * opacity + glint + sky * (.68 + .18 * k);
          }
        } else {
          q[j + 3] = (c ? c[0] : 255 * v[i + 6]) * opacity + glint + sky * .68;
          q[j + 4] = (c ? c[1] : 255 * v[i + 7]) * opacity + glint + sky * .86;
          q[j + 5] = (c ? c[2] : 255 * v[i + 8]) * opacity + glint + sky * 1.04;
        }
      }

      const image = this.image.data,
        depth = this.depth,
        bounds = this.bounds;
      for (let i = 0; i < f.length; i += 3) {
        const a = 6 * f[i],
          b = 6 * f[i + 1],
          c = 6 * f[i + 2];
        if (!(q[a + 2] * q[b + 2] * q[c + 2])) continue;
        // A whole triangle on the submerged side of the water plane can
        // be rejected early. Interpolate only inside the transition band.
        const side = wet ? sides[f[i]] + sides[f[i + 1]] + sides[f[i + 2]] : 6;
        if (!side) continue;
        const ax = q[a],
          ay = q[a + 1],
          bx = q[b],
          by = q[b + 1],
          cx = q[c],
          cy = q[c + 1];
        const minX = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
          maxX = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx)));
        if (minX > maxX) continue;
        const minY = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
          maxY = Math.min(H - 1, Math.floor(Math.max(ay, by, cy)));
        if (minY > maxY) continue;
        const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
        if (Math.abs(det) < 0.001) continue;
        if (minX < bounds.left) bounds.left = minX;
        if (minY < bounds.top) bounds.top = minY;
        if (maxX >= bounds.right) bounds.right = maxX + 1;
        if (maxY >= bounds.bottom) bounds.bottom = maxY + 1;
        const va = f[i] * 10,
          vb = f[i + 1] * 10,
          vc = f[i + 2] * 10;
        const ink =
          !paint && !part && this.ink && v[va + 9] !== 5 && v[va + 9] !== 8 && v[va + 9] !== 21;
        const exposure = v[va + 9] === 5 ? studioLight.tint : tint;
        const face = v[va + 9] === 17;
        const hair = v[va + 9] === 27;
        const cloth = v[va + 9] === 22;
        const lens = !paint && part === 3 && this.clearLens && v[va + 9] === 8;
        // Edge functions vary linearly along a scan line. Increment the
        // barycentric coordinates rather than dividing at every pixel.
        const du = (by - cy) / det,
          dr = (cy - ay) / det;
        const rowU = (cx - bx) / det,
          rowR = (ax - cx) / det;
        const baseU = du * (minX - cx),
          baseR = dr * (minX - cx);
        const span = maxX - minX;
        const skip = SeaRace.Raster?.skip;
        for (let y = minY; y <= maxY; y++) {
          let u = baseU + rowU * (y - cy),
            r = baseR + rowR * (y - cy);
          let left = minX, right = maxX;
          if (span > 16 && skip) {
            const start = skip(u, r, du, dr);
            right -= skip(u + span * du, r + span * dr, -du, -dr);
            left += start;
            u += start * du;
            r += start * dr;
          }
          for (let x = left; x <= right; x++, u += du, r += dr) {
            if (u < 0) continue;
            const l = 1 - u - r;
            if (l < 0 || r < 0) continue;
            const z = q[a + 2] * u + q[b + 2] * r + q[c + 2] * l;
            const off = x + W * y;
            if (depth[off] >= z) continue;
            let wetEdge = 0, submerged = 0;
            if (side !== 6) {
              const gap = (gaps[f[i]] * u + gaps[f[i + 1]] * r + gaps[f[i + 2]] * l) / z;
              if (gap < -.22) continue;
              wetEdge = clamp(1 - gap * 22);
              submerged = clamp(-gap / .22);
            }
            depth[off] = z;
            if (hair) {
              const { data, width, height } = this.fibers;
              const s = (u * q[a + 2]) / z,
                t = (r * q[b + 2]) / z,
                h = (l * q[c + 2]) / z;
              const fx = v[va + 6] * s + v[vb + 6] * t + v[vc + 6] * h;
              const fy = v[va + 7] * s + v[vb + 7] * t + v[vc + 7] * h;
              const addr = 4 * ((((fx * width) | 0) % width) + (((fy * height) | 0) % height) * width);
              const amt = (q[a + 3] * u + q[b + 3] * r + q[c + 3] * l) / 255;
              image[4 * off] = (data[addr] * amt * 1.27 + 8) * tint[0];
              image[4 * off + 1] = data[addr + 1] * amt * 1.1 * tint[1];
              image[4 * off + 2] = data[addr + 2] * amt * 0.95 * tint[2];
              image[4 * off + 3] = 255;
              continue;
            }
            if (cloth) {
              const tex = this.cloth;
              const s = (u * q[a + 2]) / z,
                t = (r * q[b + 2]) / z,
                h = (l * q[c + 2]) / z;
              const fx = v[va + 6] * s + v[vb + 6] * t + v[vc + 6] * h;
              const fy = v[va + 7] * s + v[vb + 7] * t + v[vc + 7] * h;
              const offset = 4 * (Math.floor(fx * tex.width) + Math.floor(fy * tex.height) * tex.width);
              const amt = tex.data[offset + 3] / 255;
              const shade = (q[a + 3] * u + q[b + 3] * r + q[c + 3] * l) / 255;
              for (let k = 0; k < 3; k++) {
                image[4 * off + k] =
                  (p.suit[k] * (1 - amt) + amt * tex.data[offset + k]) * shade * tint[k];
              }
              image[4 * off + 3] = 255;
              continue;
            }
            if (face) {
              const tex = SeaRace.portrait;
              const s = (u * q[a + 2]) / z,
                t = (r * q[b + 2]) / z,
                k = (l * q[c + 2]) / z;
              const uvX = v[va + 6] * s + v[vb + 6] * t + v[vc + 6] * k;
              const uvY = v[va + 7] * s + v[vb + 7] * t + v[vc + 7] * k;
              const weight = tex ? v[va + 8] * s + v[vb + 8] * t + v[vc + 8] * k : 0;
              const addr = tex
                ? 4 * (((uvX * tex.width) | 0) + ((uvY * tex.height) | 0) * tex.width)
                : 0;
              const jaw = clamp((uvY - 0.54) / 0.37);
              const tone = 1 - 0.117 * jaw * jaw * (3 - 2 * jaw);
              const light = q[a + 3] * u + q[b + 3] * r + q[c + 3] * l;
              for (let ch = 0; ch < 3; ch++) {
                const base = (ch === 0 ? 219 : ch === 1 ? 153 : 122) * tone;
                image[4 * off + ch] =
                  (weight ? base + (tex.data[addr + ch] - base) * weight : base) * light * tint[ch];
              }
              image[4 * off + 3] = 255;
              continue;
            }
            if (!ink && !lens && side === 6) {
              image[off * 4] = (q[a + 3] * u + q[b + 3] * r + q[c + 3] * l) * exposure[0];
              image[off * 4 + 1] = (q[a + 4] * u + q[b + 4] * r + q[c + 4] * l) * exposure[1];
              image[off * 4 + 2] = (q[a + 5] * u + q[b + 5] * r + q[c + 5] * l) * exposure[2];
              image[off * 4 + 3] = 255;
              continue;
            }
            let stamp = -1;
            if (ink) {
              // Correct for the projection on oblique views of a large triangle.
              const s = (u * q[a + 2]) / z,
                t = (r * q[b + 2]) / z,
                k = (l * q[c + 2]) / z;
              if (v[va + 9] === 16) {
                const ix = (v[va + 6] * s + v[vb + 6] * t + v[vc + 6] * k) * 1024;
                const iy = (v[va + 7] * s + v[vb + 7] * t + v[vc + 7] * k) * 1024;
                stamp = 4 * ((ix | 0) + 1024 * (iy | 0));
              } else
                stamp = inkOffset(
                  v[va] * s + v[vb] * t + v[vc] * k,
                  v[va + 1] * s + v[vb + 1] * t + v[vc + 1] * k,
                  v[va + 2] * s + v[vb + 2] * t + v[vc + 2] * k,
                );
            }
            const alpha = stamp >= 0 ? this.ink[stamp + 3] / 255 : 0;
            for (let k = 0; k < 3; k++) {
              const light = q[a + 3 + k] * u + q[b + 3 + k] * r + q[c + 3 + k] * l;
              image[off * 4 + k] = lens
                ? 0.2 * light * tint[k] + 0.8 * image[off * 4 + k]
                : alpha
                  ? (light * (1 - alpha) + this.ink[stamp + k] * alpha) * exposure[k]
                  : light * exposure[k];
            }
            // A thin layer of the submerged hull shows through the sea.
            // Red light is absorbed first, then the silhouette fades out.
            if (submerged) {
              image[off * 4] *= 1 - .86 * submerged;
              image[off * 4 + 1] *= 1 - .31 * submerged;
            }
            image[off * 4 + 3] = wetEdge ? (255 - 151 * wetEdge) * (1 - submerged) : 255;
          }
        }
      }
    }
  }
  return SoftwareModel;
})();
