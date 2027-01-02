"use strict";

SeaRace.Raster = (() => {
  const { identity, multiply, clamp, mix } = SeaRace.math;
  const pack = (r, g, b) =>
    0xff000000 | clamp(r | 0, 0, 255) | (clamp(g | 0, 0, 255) << 8) | (clamp(b | 0, 0, 255) << 16);

  // The scenery builder emits faces in geographic order. Cull neighbouring
  // groups with a sphere before projecting any of their vertices. Bake the
  // directional light once per course. Moving objects keep their own matrix.
  const groupSize = 192 * 3;
  // A boat or a window frame can have several face normals at one point.
  // Project coincident positions once, retaining the original face colours,
  // index order and texture coordinates. Each group fits one scratch buffer.
  function packGroups(surface, xyz, faces) {
    const bits = new Int32Array(xyz.buffer);
    const slots = new Uint16Array(2048);
    const compact = new Float32Array(faces.length * 3);
    const offsets = (surface.offsets = new Uint16Array(faces.length));
    let cursor = 0;
    surface.groups = [];
    for (let start = 0; start < faces.length; start += groupSize) {
      const end = Math.min(start + groupSize, faces.length),
        first = cursor;
      let x0 = Infinity,
        x1 = -Infinity,
        y0 = Infinity,
        y1 = -Infinity,
        z0 = Infinity,
        z1 = -Infinity;
      slots.fill(0);
      for (let i = start; i < end; i++) {
        const j = faces[i] * 3,
          x = xyz[j],
          y = xyz[j + 1],
          z = xyz[j + 2];
        const hash =
          Math.imul(bits[j], 73856093) ^
          Math.imul(bits[j + 1], 19349663) ^
          Math.imul(bits[j + 2], 83492791);
        let slot = (hash ^ (hash >>> 16)) & 2047;
        while (slots[slot]) {
          const at = first + slots[slot] - 1;
          if (compact[at] === x && compact[at + 1] === y && compact[at + 2] === z) break;
          slot = (slot + 1) & 2047;
        }
        if (!slots[slot]) {
          slots[slot] = cursor - first + 1;
          compact[cursor++] = x;
          compact[cursor++] = y;
          compact[cursor++] = z;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
          if (z < z0) z0 = z;
          if (z > z1) z1 = z;
        }
        offsets[i] = slots[slot] - 1;
      }
      surface.groups.push({
        start,
        end,
        first,
        last: cursor,
        x: (x0 + x1) / 2,
        y: (y0 + y1) / 2,
        z: (z0 + z1) / 2,
        r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 0.5,
      });
    }
    surface.positions = compact.slice(0, cursor);
    return compact;
  }

  // Group neighbouring colours and normals before writing the eleven skies.
  // The bin affects order only. All shading still uses the original floats.
  const spread = Uint16Array.from({ length: 16 }, (_, i) =>
    (i & 1) | ((i & 2) << 2) | ((i & 4) << 4) | ((i & 8) << 6));
  const bins = new Uint32Array(4096);
  const bin = (x) => spread[Math.min(15, Math.max(0, x | 0))];
  function shadeOrder(v, slots, index, scratch) {
    if (slots.length < 512) return slots;
    const n = slots.length;
    const order = new Uint32Array(n);
    const code = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = slots[i] * 10;
      const normal = bin(8 + v[k + 3] * 8) | (bin(8 + v[k + 4] * 8) << 1) |
        (bin(8 + v[k + 5] * 8) << 2);
      const rgb = bin(v[k + 6] * 16) | (bin(v[k + 7] * 16) << 1) | (bin(v[k + 8] * 16) << 2);
      code[i] = (rgb << 12) | normal;
      order[i] = i;
    }
    // Two stable counting passes. Reuse the hash table as temporary space.
    for (let shift = 0; shift <= 12; shift += 12) {
      const from = shift ? scratch : order, to = shift ? order : scratch;
      bins.fill(0);
      for (let i = 0; i < n; i++) bins[(code[i] >>> shift) & 4095]++;
      for (let i = 1; i < bins.length; i++) bins[i] += bins[i - 1];
      for (let i = n - 1; i >= 0; i--) {
        const key = from[i];
        to[--bins[(code[key] >>> shift) & 4095]] = key;
      }
    }
    for (let i = 0; i < n; i++) {
      scratch[order[i]] = i;
      order[i] = slots[order[i]];
    }
    for (let i = 0; i < index.length; i++) index[i] = scratch[index[i]];
    return order;
  }

  // Flat triangles with identical normal, RGB and material always receive
  // the same light. Share their palette slot across all weather presets.
  // Positions, UVs and reflection normals remain indexed by the original face.
  function shadeSlots(surface, v, faces, multiple) {
    const count = faces.length / 3;
    if (count < 96 || !(v instanceof Float32Array)) return null;
    const bits = new Uint32Array(v.buffer, v.byteOffset, v.length);
    const limit = multiple ? Math.floor(count * .85) : Math.min(65536, Math.floor(count / 2));
    const keys = new Uint32Array(limit);
    const table = new Uint32Array(2 ** Math.ceil(Math.log2(2 * limit)));
    const mask = table.length - 1;
    const index = limit <= 256 ? new Uint8Array(count) :
      limit <= 65536 ? new Uint16Array(count) : new Uint32Array(count);
    let size = 0;
    for (let i = 0; i < count; i++) {
      const vertex = faces[i * 3], k = vertex * 10;
      let hash = 0;
      for (let j = 3; j < 10; j++) hash = Math.imul(hash ^ bits[k + j], 16777619);
      let slot = (hash ^ (hash >>> 16)) & mask;
      while (table[slot]) {
        const other = keys[table[slot] - 1] * 10;
        let j = 3;
        while (j < 10 && bits[k + j] === bits[other + j]) j++;
        if (j === 10) break;
        slot = (slot + 1) & mask;
      }
      if (!table[slot]) {
        // A single sky cannot amortize a wide index over several palettes.
        if (size === limit) return null;
        keys[size++] = vertex;
        table[slot] = size;
      }
      index[i] = table[slot] - 1;
    }
    const slots = keys.subarray(0, size);
    const result = multiple ? shadeOrder(v, slots, index, table) : slots;
    surface.shadeIndex = size <= 256 && index.BYTES_PER_ELEMENT > 1 ? new Uint8Array(index) :
      size <= 65536 && index.BYTES_PER_ELEMENT > 2 ? new Uint16Array(index) : index;
    return result;
  }

  // Preview only. Most neighbours differ mainly in brightness. Store the
  // green delta and the differences relative to it, or fall back to RGB.
  // Keep the paint sentinel (zero) distinct from opaque black (0xff000000).
  function packSky(colours) {
    if (colours.length < 32) return colours;
    const bytes = new Uint8Array(colours.byteLength);
    let p = 0, last = 0xff000000;
    for (let i = 0; i < colours.length; i++) {
      const rgb = colours[i];
      if (rgb === last) {
        let more = 0;
        while (more < 61 && colours[i + 1] === last) { i++; more++; }
        bytes[p++] = 192 + more;
      } else if (!rgb) {
        bytes[p++] = 254;
      } else {
        const g = ((rgb >>> 8) & 255) - ((last >>> 8) & 255);
        const r = (rgb & 255) - (last & 255) - g;
        const b = ((rgb >>> 16) & 255) - ((last >>> 16) & 255) - g;
        if (g >= -4 && g < 4 && r >= -2 && r < 2 && b >= -2 && b < 2) {
          bytes[p++] = ((g + 4) << 4) | ((r + 2) << 2) | (b + 2);
        } else if (g >= -32 && g < 32 && r >= -8 && r < 8 && b >= -8 && b < 8) {
          bytes[p++] = 160 + g;
          bytes[p++] = ((r + 8) << 4) | (b + 8);
        } else {
          bytes[p++] = 255;
          bytes[p++] = rgb;
          bytes[p++] = rgb >>> 8;
          bytes[p++] = rgb >>> 16;
        }
        last = rgb;
      }
    }
    return p < bytes.length ? bytes.slice(0, p) : colours;
  }

  function expandSky(bytes, result) {
    let i = 0, last = 0xff000000;
    for (let p = 0; p < bytes.length;) {
      const code = bytes[p++];
      if (code < 128) {
        last += ((code >> 4) - 4) * 0x010101 + ((code >> 2) & 3) - 2 + ((code & 3) - 2) * 65536;
      } else if (code < 192) {
        const pair = bytes[p++];
        last += (code - 160) * 0x010101 + (pair >> 4) - 8 + ((pair & 15) - 8) * 65536;
      } else if (code < 254) {
        const end = i + code - 191;
        while (i < end) result[i++] = last;
        continue;
      } else if (code === 254) {
        result[i++] = 0;
        continue;
      } else {
        last = 0xff000000 + bytes[p++] + bytes[p++] * 256 + bytes[p++] * 65536;
      }
      result[i++] = last;
    }
    return result;
  }

  function lighting(v, faces, weather, slots) {
    const colours = new Uint32Array(slots ? slots.length : faces.length / 3);
    const sun = weather.sun;
    const light = weather.palette[3];
    const dim = weather.night ? 0.24 : 1 - weather.clouds * 0.28;
    for (let i = 0; i < colours.length; i++) {
      const k = faces ? (slots ? slots[i] : faces[i * 3]) * 10 + 3 : i * 7;
      const mat = v[k + 6];
      const incidence = Math.max(0, v[k] * sun[0] + v[k + 1] * sun[1] + v[k + 2] * sun[2]);
      const ambient = (0.52 + 0.17 * v[k + 1]) * (weather.night ? 0.47 : 1);
      const key = incidence * 0.74 * dim;
      const glow = mat === 5 || mat === 13;
      if (mat === 29) {
        const slope = v[k + 1];
        const sheen = 80 * Math.max(0, 1 - Math.abs(slope - 0.16) * 11);
        const shade = clamp(0.61 + slope * 1.6, 0.24, 1.1) * 255;
        colours[i] = pack(
          v[k + 3] * shade + sheen * 0.73,
          v[k + 4] * shade + sheen * 0.9,
          v[k + 5] * shade + sheen,
        );
        continue;
      }
      if ((mat >= 23 && mat <= 26) || mat === 30) {
        const key = mat === 23 ? 0.8 + 0.35 * incidence : mat >= 26 ? 0.71 + 0.51 * incidence : 1;
        colours[i] = pack(v[k + 3] * 255 * key, v[k + 4] * 255 * key, v[k + 5] * 255 * key);
        continue;
      }
      const r = glow ? 1.46 : ambient * 0.92 + light[0] * key;
      const g = glow ? 1.32 : ambient + light[1] * key;
      const b = glow ? 1.24 : ambient * 1.14 + light[2] * key;
      // A zero denotes a paint zone to be filled at draw time.
      colours[i] = v[k + 3] < 0 ? 0 : pack(v[k + 3] * 255 * r, v[k + 4] * 255 * g, v[k + 5] * 255 * b);
    }
    return colours;
  }

  // Match the hue of the key light and preserve enough fill to read
  // numbers against dark water. The studio uses its own fixed lighting.
  function daylight({ weather: w, reduceMotion }) {
    const night = Number(w.night || 0);
    const flash = reduceMotion ? 0 : w.lightning || 0;
    // Storm cover diffuses the key even when the new sun direction faces
    // the hull. The forecast blends storm strength throughout the transition.
    const gain = 1 - 0.18 * w.clouds ** 2 - 0.10 * (w.storm || 0) - 0.25 * night + 0.38 * flash;
    const [r, g, b] = w.palette[3];
    return {
      tint: [
        gain * (0.56 + 0.44 * r) * (1 - 0.2 * night),
        gain * (0.56 + 0.44 * g) * (1 - 0.09 * night),
        gain * (0.56 + 0.44 * b) * (1 + 0.12 * night),
      ],
      direction: SeaRace.math.normalize([w.sun[0], w.sun[1] + 0.82, w.sun[2]]),
    };
  }
  const white = [1, 1, 1];

  // Positive finish codes describe reflections, negative ones select
  // a material. Reuse the same four bytes per face in software rendering.
  const layer = new Int8Array(52);
  layer[1] = -1;
  layer[6] = layer[50] = -2;
  layer[44] = layer[45] = layer[49] = -3;
  layer[10] = -4;
  layer[0] = layer[46] = layer[47] = -5;
  layer[48] = -6;
  layer[9] = layer[11] = layer[41] = -8;
  const pitch = [0, 9.1, 21, 14, 23, 16, 20, 4, 17];

  // Skip the empty part of a scanline before entering all three edges.
  // Keep the boundary pixel for the same coverage test as narrow faces.
  function skip(u, v, du, dv) {
    let advance = 0;
    if (u < 0 && du > 0) advance = -u / du;
    if (v < 0 && dv > 0) advance = Math.max(advance, -v / dv);
    if (u + v > 1 && du + dv < 0) advance = Math.max(advance, (1 - u - v) / (du + dv));
    return Math.max(0, Math.floor(advance) - 1);
  }

  class Surface {
    constructor(mesh, weather, coast = false, preview = false, marine = false) {
      const { vertices: v, indices: f } = mesh;
      const n = v.length / 10;
      const xyz = new Float32Array(n * 3);
      for (let i = 0, k = 0; i < n; i++, k += 10) {
        const mat = v[k + 9];
        if (mat === 18 || mat === 19) this.monitors = v;
        xyz[i * 3] = v[k];
        xyz[i * 3 + 1] = coast ? Math.max(-0.04, v[k + 1]) : v[k + 1];
        xyz[i * 3 + 2] = v[k + 2];
      }
      const scratch = packGroups(this, xyz, f);
      const ids = preview ? Object.keys(SeaRace.weather.presets) : weather.front?.plan.ids;
      const slots = shadeSlots(this, v, f, !!ids);
      if (ids) {
        this.shadeCount = slots ? slots.length : f.length / 3;
        // The group buffer has room for nine floats per face. Reuse it for
        // seven lighting inputs per slot so eleven skies can read linearly.
        const linear = preview && slots && slots.length >= 512;
        if (linear) {
          for (let i = 0; i < slots.length; i++) {
            const start = slots[i] * 10 + 3;
            for (let j = 0; j < 7; j++) scratch[i * 7 + j] = v[start + j];
          }
        }
        this.skies = new Map();
        for (const id of new Set(ids)) {
          const sky = SeaRace.weather.presets[id];
          const colours = linear ? lighting(scratch, null, sky, slots) : lighting(v, f, sky, slots);
          this.skies.set(id, preview ? packSky(colours) : colours);
        }
        this.select(weather, preview);
      } else this.shades = lighting(v, f, weather, slots);
      // Four bytes per face, only for the race environment. Keep normals
      // separate from the shared palettes so the reflected sky can move.
      if (marine) {
        const normals = this.finish = new Int8Array(f.length/3*4);
        for (let i=0, j=0; i<f.length; i+=3, j+=4) {
          const k=f[i]*10, type=v[k+9];
          if (type===42 || type===43 || type===63) { normals[j+3]=type; continue; }
          if (type!==8 && type!==4 && type!==7 && type!==2) {
            const green = v[k+7] > v[k+6] + .033;
            normals[j+3] = green && type===9 ? -6 : green && type===1 ? -7 : layer[type] || 0;
            continue;
          }
          normals[j]=Math.round(127*v[k+3]);
          normals[j+1]=Math.round(127*v[k+4]);
          normals[j+2]=Math.round(127*v[k+5]);
          normals[j+3]=type;
        }
      }
      this.matrix = mesh.matrix;
      this.visibility=mesh.visibility;
      this.veil=mesh.veil;
      if (this.monitors) this.indices = f;
    }
    // Decode at selection time only. A preview reuses one scratch palette.
    // The race keeps just the distinct, ready-to-draw skies in its forecast.
    select(weather, preview) {
      const read = (id) => {
        const sky = this.skies.get(id);
        if (!(sky instanceof Uint8Array)) return sky;
        const colours = expandSky(sky, this.previewBuffer ?? new Uint32Array(this.shadeCount));
        if (preview && !weather.front) this.previewBuffer = colours;
        else {
          this.previewBuffer = null;
          if (!preview) this.skies.set(id, colours);
        }
        return colours;
      };
      this.palettes = weather.front?.plan.ids.map(read);
      this.shades = this.palettes?.[0] ?? read(weather.id);
      if (!preview) this.skies = this.previewBuffer = null;
    }
  }

  class Raster {
    constructor(far = 790) {
      this.far = far;
      this.canvas = document.createElement("canvas");
      this.ctx = this.canvas.getContext("2d", { alpha: false });
      this.projected = new Float32Array(groupSize * 3);
      SeaRace.coastMaterials?.software();
    }
    start(width, height, vp) {
      if (this.canvas.width !== width || this.canvas.height !== height || !this.image) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.image = this.ctx.createImageData(width, height);
        this.pixels = new Uint32Array(this.image.data.buffer);
        this.depth = new Float32Array(width * height);
      }
      this.vp = vp;
      this.depth.fill(0);
    }
    draw(surface, model = identity, paint = null, ghost = false, screens = null, water = null) {
      const { positions: p, offsets, indices: f, palettes, groups, shadeIndex } = surface;
      const front = palettes && this.front;
      const shades = front ? palettes[front.k === 1 ? front.to : front.from] : surface.shades;
      const next = front && front.k > 0 && front.k < 1 && palettes[front.to];
      const M = model === identity ? this.vp : multiply(this.vp, model);
      const { width: W, height: H } = this.canvas;
      const depth = this.depth,
        pixels = this.pixels;
      const q = this.projected;
      const map = screens && surface.monitors;
      const finish = this.sky && surface.finish;
      const grain = finish && SeaRace.coastMaterials?.grain;
      const sky = this.sky;
      const rx = 1 + Math.hypot(M[0], M[4], M[8]);
      const ry = 1 + Math.hypot(M[1], M[5], M[9]);
      const light = this.light?.tint || white;
      const tint = paint
        ? pack(paint[0] * 255 * light[0], paint[1] * 255 * light[1], paint[2] * 255 * light[2])
        : 0xffd0d0d0;
      for (const group of groups) {
        const { x, y, z, r, start, end, first, last } = group;
        const d = M[3] * x + M[7] * y + M[11] * z + M[15];
        if (d + r < 0.08 || d - r > this.far) continue;
        if (Math.abs(M[0] * x + M[4] * y + M[8] * z + M[12]) > d + rx * r) continue;
        if (Math.abs(M[1] * x + M[5] * y + M[9] * z + M[13]) > d + ry * r) continue;
        for (let i = first, j = 0; i < last; i += 3, j += 3) {
          const px = p[i],
            py = p[i + 1],
            pz = p[i + 2];
          const w = M[3] * px + M[7] * py + M[11] * pz + M[15];
          const inv = w > 0.065 ? 1 / w : 0;
          q[j] = (1 + (M[0] * px + M[4] * py + M[8] * pz + M[12]) * inv) * W * 0.5;
          q[j + 1] = (1 - (M[1] * px + M[5] * py + M[9] * pz + M[13]) * inv) * H * 0.5;
          q[j + 2] = inv;
        }
        for (let i = start; i < end; i += 3) {
          const a = offsets[i],
            b = offsets[i + 1],
            c = offsets[i + 2];
          const az = q[a + 2],
            bz = q[b + 2],
            cz = q[c + 2];
          if (!az || !bz || !cz) continue;
          const ax = q[a],
            ay = q[a + 1],
            bx = q[b],
            by = q[b + 1],
            cx = q[c],
            cy = q[c + 1];
          const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
          const x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx)));
          if (x0 > x1) continue;
          const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
          const y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy)));
          if (y0 > y1) continue;
          const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
          if (Math.abs(det) < 0.01) continue;
          const dxA = (by - cy) / det,
            dyA = (cx - bx) / det,
            dxB = (cy - ay) / det,
            dyB = (ax - cx) / det;
          const shade = shadeIndex ? shadeIndex[i / 3] : i / 3;
          let rgb = shades[shade] || tint;
          if (next && next !== shades) {
            const to = next[shade] || tint;
            if (rgb !== to)
              rgb = pack(
                mix(rgb & 255, to & 255, front.k) + 0.5,
                mix((rgb >>> 8) & 255, (to >>> 8) & 255, front.k) + 0.5,
                mix((rgb >>> 16) & 255, (to >>> 16) & 255, front.k) + 0.5,
              );
          }
          // One reflection direction per visible triangle. The depth
          // gradients above already give a projected view of each face.
          const k = i/3*4;
          const veil=finish && finish[k+3]>=42;
          if (!veil && finish && finish[k+3]>0 && Math.abs(det)>.8) {
            const nx=finish[k], ny=finish[k+1], nz=finish[k+2];
            const x=(model[0]*nx+model[4]*ny+model[8]*nz)/127;
            const y=(model[1]*nx+model[5]*ny+model[9]*nz)/127;
            const z=(model[2]*nx+model[6]*ny+model[10]*nz)/127;
            const a=(ax+bx+cx)*2/(3*W)-1, b=1-(ay+by+cy)*2/(3*H);
            const u=sky.forward[0]+sky.right[0]*a+sky.up[0]*b;
            const v=sky.forward[1]+sky.right[1]*a+sky.up[1]*b;
            const w=sky.forward[2]+sky.right[2]*a+sky.up[2]*b;
            const inv=1/Math.sqrt(u*u+v*v+w*w);
            const dot=u*x+v*y+w*z;
            const ry=(v-2*y*dot)*inv;
            const rim=1-clamp(Math.abs(dot)*inv);
            const type=finish[k+3];
            const env=ry<-.07 ? sky.water : ry>.24 ? sky.zenith : sky.horizon;
            const power=type===8 ? .41 : type===4 ? .33 : type===7 ? .17 : .047;
            const gain=power+.32*rim*rim*rim;
            const glint=clamp(22*((u-2*dot*x)*sky.sun[0]*inv+ry*sky.sun[1]+
              (w-2*dot*z)*sky.sun[2]*inv-.955));
            const spec=glint*glint*sky.power;
            rgb=pack(mix(rgb&255,env[0],gain)+spec,
              mix(rgb>>>8&255,env[1],gain)+spec,mix(rgb>>>16&255,env[2],gain)+spec);
          }
          const key = grain && -finish[k+3];
          const sample = key > 0 && Math.abs(det) > 1.6 && grain[key];
          const density = sample ? az + bz + cz : 0;
          const coarse = sample && density < .084;
          const tex = coarse ? SeaRace.coastMaterials.distant[key] : sample;
          const weight = tex ? clamp(16 * density - .142) / 255 : 0;
          const mask = coarse ? 63 : 127;
          // Project the two material axes at the corners once. Interpolate
          // the depth-weighted coordinates across the face in the same
          // way as a perspective-correct texture on the GPU.
          let u0 = 0, v0 = 0, ux = 0, uy = 0, vx = 0, vy = 0;
          if (weight) {
            const scale = pitch[key] * (coarse ? .5 : 1);
            const l = first + a, m = first + b, n = first + c;
            u0 = (p[n] + .63 * p[n+2]) * scale * cz;
            v0 = (.76 * p[n+2] - p[n+1] - .11 * p[n]) * scale * cz;
            ux = (p[l] + .63 * p[l+2]) * scale * az - u0;
            vx = (.76 * p[l+2] - p[l+1] - .11 * p[l]) * scale * az - v0;
            uy = (p[m] + .63 * p[m+2]) * scale * bz - u0;
            vy = (.76 * p[m+2] - p[m+1] - .11 * p[m]) * scale * bz - v0;
          }
          const va = map ? f[i] * 10 : 0;
          const panel = map && map[va + 9] === 18;
          if (map && map[va + 9] === 19) {
            const glow =
              Math.sin(5.7 * screens.time + 83 * map[va] + 33 * map[va + 1] + 74 * map[va + 2]) > 0
                ? 310
                : 88;
            rgb = pack(glow * map[va + 6], glow * map[va + 7], glow * map[va + 8]);
          }
          const span = x1 - x0;
          for (let row = y0; row <= y1; row++) {
            let u = dxA * (x0 - cx) + dyA * (row - cy),
              v = dxB * (x0 - cx) + dyB * (row - cy);
            let left = x0, right = x1;
            if (span > 16) {
              const start = skip(u, v, dxA, dxB);
              right -= skip(u + span * dxA, v + span * dxB, -dxA, -dxB);
              left += start;
              u += start * dxA;
              v += start * dxB;
            }
            for (let col = left, j = row * W + left; col <= right; col++, j++, u += dxA, v += dxB) {
              if (u < 0 || v < 0 || u + v > 1) continue;
              const inv = cz + (az - cz) * u + (bz - cz) * v;
              if (inv <= depth[j]) continue;
              if (ghost && (col + row) & 1) continue;
              if (water) {
                if(inv<=water[5*j])continue;
                const prev=pixels[j];
                const alpha=finish[k+3]===63?.28:.135+.052*Math.sin(row*.09+col*.127);
                pixels[j]=pack(mix(prev&255,rgb&255,alpha),mix(prev>>8&255,rgb>>8&255,alpha),
                  mix(prev>>16&255,rgb>>16&255,alpha));
                continue;
              }
              if (veil && ((col*37+row*19+3*col*row)&15)>9) continue;
              depth[j] = inv;
              if (panel) {
                const vb = f[i + 1] * 10,
                  vc = f[i + 2] * 10;
                const s = (u * az) / inv,
                  t = (v * bz) / inv;
                const x = map[va + 6] * s + map[vb + 6] * t + map[vc + 6] * (1 - s - t);
                const y = map[va + 7] * s + map[vb + 7] * t + map[vc + 7] * (1 - s - t);
                pixels[j] =
                  screens.pixels[((x * 511) | 0) + (map[va + 8] * 256 + ((y * 255) | 0)) * 512];
              } else if (weight && !ghost) {
                const tx = Math.floor((u0 + ux * u + uy * v) / inv) & mask;
                const ty = Math.floor((v0 + vx * u + vy * v) / inv) & mask;
                const shade = 1 + weight * tex[tx + ty * (mask + 1)];
                pixels[j] = pack((rgb & 255) * shade, (rgb >>> 8 & 255) * shade, (rgb >>> 16 & 255) * shade);
              } else pixels[j] = ghost ? 0xffffe467 : rgb;
            }
          }
        }
      }
    }
    present(ctx) {
      this.ctx.putImageData(this.image, 0, 0);
      ctx.drawImage(this.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }
  return { Raster, Surface, pack, daylight, skip };
})();
