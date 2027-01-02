"use strict";

// The seabed view is a small, camera-local window into a fixed world grid.
// Seeds, bottom heights and schools belong to the course, not to the frame.
// No geometry is built until a player asks for this view in a replay.
SeaRace.seabed = (() => {
  const { clamp, random } = SeaRace.math;
  const cell = 4;
  const shadows = { stone: .74, pier: 1.36, eelgrass: .34, kelp: .45, shell: .14, sponge: .4, antler: .46 };
  const sandy = [ .76, .68, .51 ], gravel = [ .43, .47, .44 ], silt = [ .48, .43, .29 ];

  function habitat(track) {
    const kind = SeaRace.waterProfiles.profiles[track.id]?.kind;
    const reef = ["tropical", "lagoon"].includes(kind);
    const cold = ["glacial", "northern", "baltic", "alpine"].includes(kind);
    const dock = ["port", "canal"].includes(kind);
    const fresh = ["alpine", "forest", "marsh", "rapids", "muddy"].includes(kind);
    const rock = ["glacial", "volcanic", "rapids", "northern"].includes(kind);
    const sand = rock ? gravel : fresh || dock ? silt : sandy;
    return { reef, cold, dock, fresh, rock, sand };
  }

  function unpack(key, simple) {
    const [count, text] = SeaRace.reefShapes[key][simple ? 1 : 0];
    const raw = atob(text), bytes = new Uint8Array(raw.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i);
    const view = new DataView(bytes.buffer);
    const vertices = new Float32Array(count * 9);
    const indices = new Uint16Array((bytes.length - count * 12) / 2);
    for (let i = 0; i < count; i++) {
      for (let d = 0; d < 3; d++) {
        vertices[i * 9 + d] = view.getInt16(i * 12 + d * 2, true) * .001;
        vertices[i * 9 + 3 + d] = view.getInt8(i * 12 + 6 + d) / 127;
        vertices[i * 9 + 6 + d] = bytes[i * 12 + 9 + d] / 255;
      }
    }
    for (let i = 0; i < indices.length; i++) indices[i] = view.getUint16(count * 12 + 2 * i, true);
    return { vertices, indices };
  }

  function floorAt(water, x, z, out) {
    const base = water.config.base_water_height;
    // On surveyed routes use the same shoals as the hull and the base mesh.
    if (water.basin) return base + SeaRace.hydrograph.survey(water.basin, x, z, out).floor;
    return base - water.sample(x, z, 0, out, "level").depth;
  }

  const relief = (x, z) => .087 + .03*Math.sin(x*1.1 + z*.57) + .053*Math.cos(z*1.7 - x*.34);
  const elevation = (water, x, z, out) => floorAt(water, x, z, out) + relief(x, z);

  class Grid {
    constructor(size) {
      this.size = size;
      this.vertices = new Float32Array(size * size * 9);
    }
    // Sample exactly the two triangles we draw, including at a shelf edge.
    at(x, z) {
      const n = this.size, v = this.vertices;
      const u = clamp(x-this.x, 0, n-1), w = clamp(z-this.z, 0, n-1);
      const i = Math.min(n-2, Math.floor(u)), j = Math.min(n-2, Math.floor(w));
      const s = u-i, t = w-j, r = (i+n*j)*9+1;
      return s+t <= 1 ? v[r]*(1-s-t) + v[r+9]*s + v[r+n*9]*t :
        v[r+(n+1)*9]*(s+t-1) + v[r+9]*(1-t) + v[r+n*9]*(1-s);
    }
  }

  // The lens needs the drawn triangles before the view matrix is built.
  // Reuse the current patch. Only probe a two-metre window on entry or
  // after seeking beyond it. Both paths use the same float heights.
  function beneath(frame, eye, parcel) {
    const x = Math.round(eye[0]) - 1, z = Math.round(eye[2]) - 1;
    if (parcel && parcel.track === frame.track &&
      x >= parcel.x && x+2 < parcel.x+parcel.size &&
      z >= parcel.z && z+2 < parcel.z+parcel.size) return parcel;
    const grid = new Grid(3), out = {};
    grid.x = x;
    grid.z = z;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
      grid.vertices[(i*3+j)*9+1] = elevation(frame.water, x+j, z+i, out);
    return grid;
  }

  class Parcel extends Grid {
    constructor(simple) {
      const radius = simple ? 3 : 4;
      super(2 * cell * radius + 1);
      this.simple = simple;
      this.radius = radius;
      this.rim = cell * radius;
      this.scale = simple ? 4 : 8;
      this.width = this.rim * 2 * this.scale;
      this.occlusion = new Uint8Array(this.width * this.width);
      const n = this.size;
      this.indices = new Uint16Array((n-1)*(n-1)*6);
      let ptr = 0;
      for (let i = 0; i < n-1; i++) for (let j = 0; j < n-1; j++) {
        const a = i*n+j;
        this.indices.set([a, a+n, a+1, a+1, a+n, a+n+1], ptr);
        ptr += 6;
      }
      this.layers = new Map();
    }
    terrain(frame) {
      const n = this.size, v = this.vertices, output = {};
      const {sand} = this.site;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = this.x + j, z = this.z + i;
        const row = (i*n+j)*9;
        const c = .93 + .07*Math.sin(x*2.37-z*2.68) + .08*Math.cos(x*1.2+z*.8);
        v[row] = x;
        v[row+1] = elevation(frame.water, x, z, output);
        v[row+2] = z;
        for (let k = 0; k < 3; k++) v[row+6+k] = sand[k] * c;
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const r = (i*n+j)*9;
        v[r+3] = j && j < n-1 ? v[r-8]-v[r+10] : 0;
        v[r+4] = 2;
        v[r+5] = i && i < n-1 ? v[r+1-n*9]-v[r+1+n*9] : 0;
      }
    }
    add(key, x, z, lift, scale, angle, seed, tint, offset = 0) {
      let layer = this.layers.get(key);
      if (!layer) this.layers.set(key, layer = []);
      layer.push(x, this.at(x,z) + lift, z, scale, angle, seed, tint, offset);
      if (shadows[key]) this.shade(x,z,shadows[key]*scale);
    }
    // Bake contact shadows together with the bed. The fish move freely
    // above it and must never leave a dark spot behind after a seek.
    shade(x, z, radius) {
      const {scale, width, occlusion} = this;
      const u = (x-this.x)*scale-.5, v = (z-this.z)*scale-.5;
      const r = Math.max(1.35, radius*scale);
      const x0 = Math.max(0, Math.ceil(u-r)), x1 = Math.min(width-1, Math.floor(u+r));
      const y0 = Math.max(0, Math.ceil(v-r)), y1 = Math.min(width-1, Math.floor(v+r));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const k = Math.max(0, 1-((u-i)*(u-i)+(v-j)*(v-j))/(r*r));
        const slot = j*width+i;
        occlusion[slot] = Math.max(occlusion[slot], 168*k*k);
      }
    }
    plant(i, j, track) {
      const {reef, cold, dock, fresh, rock} = this.site;
      const seed = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(track.index+1, 83492791);
      const rand = random(seed), x = i*cell, z = j*cell;
      const theta = rand()*6.283, q = rand();
      const cx = x+.8+rand()*2.4, cz = z+.8+rand()*2.4;
      const scale = .42+rand()*(rock ? 2 : 1.03);
      if (q < (dock ? .19 : fresh ? .05 : .018))
        this.add("pier",cx,cz,-.09,.69+rand()*.45,theta,0,.95);
      if (q > .27) this.add("stone",cx,cz,-.10,scale,theta,0,.7+rand()*.31);
      // The stones and shells sit in clusters, leaving channels of open sand.
      const count = this.simple ? 3 : 7;
      const grass = cold && !fresh ? "kelp" : "eelgrass";
      for (let k = 0; k < count; k++) {
        const a = theta + k*2.39996, d = .38+rand()*.99;
        const px = cx+Math.cos(a)*d, pz = cz+Math.sin(a)*d;
        const h = rand(), pigment = .7+rand()*.45;
        if (k === 0 || h < .18)
          this.add("stone",px,pz,-.01,.07+.36*rand(),a,0,pigment);
        else if (h < .34) this.add("shell",px,pz,.008,.78+rand()*.74,a,0,pigment);
        else if (reef && h > .66)
          this.add(k%2 ? "antler" : "sponge",px,pz,0,.56+rand()*.93,a,0,pigment);
        else if (q < (rock ? .34 : .83))
          this.add(grass,px,pz,-.012,.47+rand()*1.04,a,rand()*6.283,pigment);
      }
      if (q < .47 || dock && q < .7) return;
      const wave = rand()*6.283;
      const fish = reef && rand() > .2 ? "butterfly" : "perch";
      const size = .66+rand()*.83;
      const height = .54+rand()*.89;
      for (let k = 0; k < (this.simple ? 3 : 5); k++) {
        const u = x+1+rand()*2, v = z+1+rand()*2;
        this.add(fish,u,v,height+rand()*.43,size*(1-k*.06),theta,wave,.78+rand()*.3,k*.34);
      }
    }
    update(frame, eye) {
      const a = Math.round(eye[0]/cell), b = Math.round(eye[2]/cell);
      if (this.track === frame.track && this.a === a && this.b === b) return false;
      this.track = frame.track;
      this.site = habitat(this.track);
      this.a = a;
      this.b = b;
      this.x = a*cell - this.rim;
      this.z = b*cell - this.rim;
      this.terrain(frame);
      this.occlusion.fill(0);
      for (const layer of this.layers.values()) layer.length = 0;
      for (let i = a-this.radius; i < a+this.radius; i++)
        for (let j = b-this.radius; j < b+this.radius; j++) this.plant(i,j,this.track);
      return true;
    }
  }
  return { Parcel, unpack, beneath };
})();
