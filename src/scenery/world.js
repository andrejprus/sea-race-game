(() => {
  "use strict";
  const game = globalThis.SeaRace;
  const {
    shore,
    destinations: expeditions,
    skyline,
    forest,
    TAU,
    M,
    stream,
    pose,
    Batch,
    Model,
    terrain,
    canopy,
    arch,
    hamlet,
    lighthouse,
    mill,
    observatory,
    waterfront,
    terminal,
    ferris,
    bleachers,
    bridge,
    bridgeEnd,
    vessel,
    whale,
    gull,
    flock,
    balloon,
    plane,
    airTaxi,
  } = game.sceneryKit;
  delete game.sceneryKit;

  // Per-course design ranges in metres. Near, middle and skyline layers use
  // different silhouettes so the distant shore reads through sea-level haze.
  // [near terrain, radius, height, middle terrain, skyline terrain, skyline height]
  // prettier-ignore
  const biomes = {
    karst:      ["karst",    [11,25],[8,43], "karst",  "karst",  [29,76]],
    coral:      ["coral",    [12,25],[2,4],  "coral",  "karst",  [17,52]],
    harbor:     ["coast",    [10,22],[3,12], "coast",  "karst",  [24,57]],
    mangrove:   ["mangrove", [8,17], [1,2.1],"pine",   "pine",   [12,32]],
    canyon:     ["canyon",   [12,26],[14,45],"canyon", "canyon", [51,92]],
    dunes:      ["dunes",    [16,34],[3,12], "dunes",  "dunes",  [12,34]],
    pine:       ["pine",     [11,23],[3,13], "pine",   "fjord",  [44,94]],
    fjord:      ["fjord",    [16,34],[15,63],"fjord",  "fjord",  [43,104]],
    ice:        ["ice",      [9,20], [7,32], "ice",    "ice",    [26,54]],
    whaling:    ["tundra",   [12,23],[3,15], "fjord",  "fjord",  [42,88]],
    volcano:    ["basalt",   [10,24],[7,29], "basalt", "basalt", [31,76]],
    aurora:     ["floe",     [10,28],[1,3],  "tundra", "fjord",  [29,83]],
    marina:     ["coral",    [12,20],[2,4],  "coast",  "coast",  [19,38]],
    industrial: ["coast",    [14,23],[3,8],  "coast",  "fjord",  [14,36]],
    neon:       ["coast",    [11,20],[2,4],  "coast",  "fjord",  [36,69]],
    stadium:    ["coast",    [13,23],[2,5],  "coast",  "coast",  [24,39]]
  };

  // The regional style sets the outer shore and architecture. Design the
  // infield, skyline and sight lines separately. Distances are percentages
  // of the forward lap, negative on the inside bank.
  // prettier-ignore
  const destinations = {
    ...expeditions,
    pearl:     ["karst", "coral", [["hut",5],["sail",-12],["lighthouse",34],["hut",-56],["junk",79]]],
    spinnaker: ["coral","harbor", [["sail",5],["sail",-8],["yacht",19],["villas",-38],["sail",53],["sail",58],["lighthouse",84]]],
    delta:     ["karst","pine", [["hut",-6],["trawler",11],["wharf",28],["junk",-43],["hut",76]]],
    fan:       ["mangrove","karst", [["karst",8],["karst",56],["junk",-18],["junk",32],["hut",81]]],
    cedar:     ["pine","pine", [["lodge",5],["plane",9],["wharf",-23],["sail",-41],["lodge",78]]],
    copper:    ["dunes","canyon", [["dunes",9],["mill",-18],["balloon",39],["mill",63],["wharf",-87]]],
    backwater: ["mangrove","pine", [["wharf",7],["lodge",-16],["trawler",32],["lodge",67],["hut",-89]]],
    gust:      ["pine","canyon", [["mill",4],["mill",-8],["mill",16],["balloon",29],["balloon",-48],["mill",74]]],
    terraces:  ["coral","dunes", [["villas",5],["villas",-11],["yacht",25],["lighthouse",50],["villas",-77]]],
    salt:      ["coral","canyon", [["sail",-5],["mill",10],["wharf",36],["hut",-59],["lighthouse",87]]],
    beacons:   ["karst","fjord", [["lighthouse",6],["lighthouse",-12],["sail",31],["lighthouse",58],["villas",-74]]],
    amber:     ["canyon","dunes", [["dunes",7],["dunes",40],["dunes",76],["junk",-21],["mill",54],["villas",89]]],
    glacier:   ["pine","ice", [["ice",7],["lodge",28],["observatory",-49],["lodge",82]]],
    bear:      ["ice","fjord", [["whale",7],["wharf",-10],["trawler",24],["whale",-55],["lighthouse",73]]],
    breaker:   ["ice","ice", [["icebreaker",6],["terminal",-12],["icebreaker",-31],["cargo",55],["wharf",83]]],
    polaris:   ["ice","aurora", [["observatory",4],["ice",17],["observatory",-42],["icebreaker",64],["whale",-86]]],
    bridges:   ["harbor","stadium", [["stadium",6],["stadium",55],["villas",-23],["sail",37],["ferris",80]]],
    docklands: ["industrial","neon", [["cargo",5],["terminal",-8],["terminal",32],["cargo",39],["trawler",-62],["terminal",87]]],
    carnival:  ["stadium","marina", [["ferris",6],["balloon",16],["ferris",-37],["yacht",55],["balloon",-69],["bleachers",81]]],
    laser:     ["neon","neon", [["halo",5],["neon",-8],["taxi",14],["halo",-33],["taxi",-45],["neon",58],["halo",73],["taxi",87]]],
    obsidian:  ["coral","volcano", [["volcano",13],["hut",-6],["sail",30],["hut",-48],["yacht",63],["hut",85]]],
    ash:       ["volcano","volcano", [["terminal",5],["cargo",-10],["volcano",24],["trawler",-44],["terminal",73]]],
    caldera:   ["volcano","volcano", [["volcano",8],["volcano",53],["jet",16],["lighthouse",-27],["wharf",78]]],
    thunder:   ["volcano","fjord", [["lighthouse",6],["trawler",-11],["volcano",36],["whale",66],["lodge",-88]]],
    orchid:    ["mangrove","karst", [["hut",6],["junk",-8],["karst",29],["hut",-55],["sail",73],["hut",85]]],
    roots:     ["pine","mangrove", [["wharf",5],["hut",-13],["trawler",25],["lodge",46],["junk",-73],["wharf",92]]],
    gulls:     ["whaling","fjord", [["lighthouse",4],["plane",11],["whale",-19],["wharf",44],["trawler",-72]]],
    mills:     ["dunes","harbor", [["mill",6],["mill",-11],["villas",29],["mill",-44],["mill",56],["sail",79]]],
    moon:      ["coral","karst", [["karst",8],["halo",-18],["junk",32],["lighthouse",-56],["halo",77]]],
    regatta:   ["harbor","coral", [["yacht",4],["sail",-9],["sail",15],["bleachers",30],["yacht",-51],["sail",74],["yacht",91]]],
    fiesta:    ["dunes","canyon", [["dunes",8],["balloon",6],["balloon",-12],["balloon",20],["balloon",-40],["balloon",57],["balloon",-81],["mill",72]]],
    watch:     ["aurora","ice", [["ice",9],["observatory",17],["icebreaker",-23],["halo",45],["whale",57],["observatory",-77]]],
    express:   ["industrial","neon", [["stadium",8],["taxi",-6],["taxi",16],["halo",25],["neon",-42],["taxi",53],["neon",71],["taxi",-86]]],
    crown:     ["neon","stadium", [["stadium",7],["bleachers",18],["halo",-25],["ferris",37],["jet",48],["bleachers",-57],["halo",72],["bleachers",89]]],
  };
  const landmarkRadii = {
    hut: 16, lodge: 18, wharf: 17, villas: 19, lighthouse: 15, mill: 14, observatory: 17,
    yacht: 12, junk: 10, sail: 11, trawler: 12, icebreaker: 13, cargo: 24, whale: 18,
    terminal: 20, ferris: 21, bleachers: 19, neon: 19, halo: 14, volcano: 53,
  };

  // A pair of lit hoops on a stepped caisson. The inner spokes turn
  // independently of the fixed rim so their lights can be followed at night.
  function halo(world, m) {
    world.quay(m, 14);
    m.turn([[-3, 12, 0x183553], [2, 12, 0x374963], [3, 10, 0x15293c]], 24, M.metal);
    for (const x of [-7, 7]) m.box(x, 6, 0, 1.8, 8, 3.2, 0x284278, M.metal);
    for (let j=0; j<16; j++) {
      const base = m.at(0,0,0,j*TAU/16);
      base.box(0,1,11.94,.39,2.54,.23,0x273b4d,M.metal);
      base.box(0,1.48,12.08,.22,1.16,.14,j%2 ? 0x26ddff : 0xfb3b89,M.light);
    }
    const center = m.at(0, 17, 0);
    const wheel = world.move(center, (t) => [0, 0, 0, 0, 0, t * 0.32]);
    for (const [part, radius, color] of [[center, 11, 0x28f5ff], [wheel, 8.7, 0xff478f]]) {
      const point = (i) => [radius * Math.cos(i * TAU / 32), radius * Math.sin(i * TAU / 32), 0];
      for (let i = 0; i < 32; ++i) {
        part.rod(point(i), point(i + 1), 0.42, 0.42, color, M.light, 6);
        if (part === wheel && i % 4 === 0)
          part.rod([0, 0, 0], point(i), 0.38, 0.13, 0xffc356, M.light, 5);
      }
    }
  }

  // Distant craft are kinematic in plan. Use a damped heave response
  // integrated over the waterplane. Sampling a short history analytically
  // lets a replay seek backwards without advancing the live simulation.
  function vesselPose(water, x, y, z, yaw, t, spec, pitch = 0, roll = 0) {
    const {length,beam,draft} = spec;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const density = water.config.water_density, gravity = water.config.water_gravity;
    const area = length*beam*.64;
    const mass = density*area*draft, stiffness = density*area*gravity;
    const delay = Math.sqrt(mass/stiffness);
    const arm = .31*length, rail = .34*beam;
    let rise=0, mx=0, mz=0;
    for (let i=0;i<4;i++) {
      const along=i<2?arm:-arm, across=i&1?rail:-rail;
      const X=x+s*along+c*across, Z=z+c*along-s*across;
      const h=water.height(X,Z,t-delay*.5)*.62+water.height(X,Z,t-delay*2)*.38;
      const load=stiffness*h*.25;
      rise+=load;
      mx-=along*load;
      mz+=across*load;
    }
    const omega2 = gravity/length;
    const inertiaX = mass*(length*length+draft*draft)/12;
    const inertiaZ = mass*(beam*beam+draft*draft)/12;
    return pose(x,y+rise/stiffness,z,yaw,pitch+Math.atan(mx/(stiffness*arm*arm+omega2*inertiaX)),
      roll+Math.atan(mz/(stiffness*rail*rail+omega2*inertiaZ)));
  }

  function move(origin, sample, spec) {
    // Capture only the local transform. Retaining a construction model here
    // would also keep its expandable CPU-side geometry buffers alive.
    const { x, y, z, c, s, yaw } = origin;
    const batch = new Batch((t, water) => {
      const [u, v, w, a = 0, pitch, roll] = sample(t,water);
      const X=x+c*u+s*w, Z=z-s*u+c*w;
      // Geometry-only consumers can load the scenery without a water
      // module. In that case preserve the supplied pose and datum.
      if (spec && (water || game.water)) {
        // Standalone scenery previews have no race clock or live provider.
        water ??= previewWater ??= game.water.create({}, { profile:"light" }).update(0,0);
        if (spec.foam) return pose(X,y+water.height(X,Z,t),Z,yaw+a);
        return vesselPose(water,X,y+v,Z,yaw+a,t,spec,pitch,roll);
      }
      return pose(X, y + v, Z, yaw + a, pitch, roll);
    });
    this.parts.push(batch);
    return new Model(batch);
  }

  let previewWater;
  function volcano(world, island, radius, height, q) {
    const vent = terrain(island, "volcano", radius, height, q, 1);
    // Lob a handful of red-hot fragments above the rim. Each parabola
    // begins and ends below the crater, so a new burst never pops in midair.
    for (let i = 0; i < 5; i++) {
      const speed = q(11.8, 16.3),
        delay = i * 0.86;
      const dx = q(-2.6, 2.6),
        dz = q(-2.1, 2.1);
      const debris = world.move(vent, (t) => {
        const age = (t + delay) % 4.3;
        return [dx * age, speed * age - 4.91 * age * age - 3.1, dz * age, age * 2, age * 4, age * 1.6];
      });
      for (let j = 0; j < 4; j++) {
        const d = j === 0 ? 0.54 : q(0.09, 0.31);
        const piece = debris.at(q(-1.27, 1.27), q(-1.48, 1.48), q(-1.1, 1.1));
        piece.turn(
          [
            [-d, 0.47 * d, 0xff6214],
            [0, d, 0xffc12e],
            [d, 0.36 * d, 0xff521c],
          ],
          4,
          M.lava,
          false,
        );
      }
    }
  }

  class World {
    constructor(track) {
      this.track = track;
      this.vista = track.plan?.geography.panorama;
      this.destination = destinations[track.id];
      this.waterWidth = track.waterWidth ?? track.width;
      this.seed = track.plan ? game.plans.seedFor(track.id,track.plan.identity.seed,"world","coast") :
        Math.imul(track.index + 17, 3193291);
      this.q = stream(this.seed);
      this.parts = [new Batch()];
      this.audit=[];
      this.base = new Model(this.parts[0]);
      this.shores = [];
      this.parts[0].shoreline = this.shoreline.bind(this);
      this.sites = [];
      this.move = move;
      this.samples = [];
      let cx = 0,
        cz = 0,
        winding = 0;
      for (let d = 0; d < track.length; d += 1.5) {
        const f = this.frame(d);
        this.samples.push(f);
        winding += f.x * f.c - f.z * f.s;
        cx += f.x;
        cz += f.z;
      }
      this.center = this.base.at(cx / this.samples.length, 0, cz / this.samples.length);
      this.outside = winding > 0 ? 1 : -1;
      if (track.plan) {
        this.stations=new Map();
        for(const a of track.plan.anchors) {
          this.stations.set(a.stableId,a);
          if(a.layer==="shore"||a.layer==="water") {
            this.sites.push({x:a.pose.x,z:a.pose.z,r:a.footprint.radius,gap:1});
          }
        }
        // The entire alternate bank must be excluded from generic terrain
        // and vessel paths even while taking the wider route.
        for(let i=0;i<track.branchTable.length;i+=3) {
          const p=track.branchTable[i];
          this.samples.push(this.base.at(p.x,0,p.z,Math.atan2(p.fx,p.fz)));
        }
      }
    }

    staged(key, draw) {
      const a=this.stations?.get(this.track.id+"/"+key);
      if(!a) return false;
      const {x,y,z,yaw}=a.pose, start=this.base.batch.length;
      draw(this.base.at(x,y,z,yaw),stream(a.seed));
      this.audit?.push({stableId:a.stableId,meshId:a.meshId,triangles:(this.base.batch.length-start)/3});
      return true;
    }

    frame(d) {
      if(this.track.plan) {
        const p=this.track.canonical(d);
        return this.base.at(p.x,this.track.stillLevel(this.track.toRace(d)),p.z,p.yaw);
      }
      const dir = this.track.reverse ? -1 : 1;
      const p = this.track.path(d * dir);
      return this.base.at(p.x, 0, p.z, Math.atan2(p.fx * dir, p.fz * dir));
    }

    // Reject a disk against the *entire* course. A check against the local
    // tangent alone misses opposite banks at hairpins and narrow isthmuses.
    clearance(x, z) {
      let d2 = Infinity;
      for (const p of this.samples) {
        const v = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (v < d2) d2 = v;
      }
      return Math.sqrt(d2) - this.waterWidth;
    }

    available(m, r, separation = 1) {
      if (this.clearance(m.x, m.z) < r + 5.9) return false;
      if(this.track.plan && r>5 && this.track.plan.geography.sightLines.some(
        ray=>game.reservations.blocks(ray,m,r))) return false;
      for (const p of this.sites) {
        if ((p.x - m.x) ** 2 + (p.z - m.z) ** 2 < (p.r + r) ** 2 * Math.max(p.gap, separation) ** 2) {
          return false;
        }
      }
      return true;
    }

    occupy(m, r, gap) {
      this.sites.push({ x: m.x, z: m.z, r, gap });
      return stream(this.seed + Math.imul(146371, this.sites.length));
    }

    circle(m, r) {
      this.shores.push({ x: m.x, z: m.z, r });
    }

    shoreline(m, ring, r, lod) {
      if (!lod || r < 8) {
        this.circle(m, r * 0.79);
        return;
      }
      this.circle(m, r * 0.58);
      // Fit overlapping discs inside the irregular waterline. The renderer
      // uses these footprints for shallow water, breaking waves and foam.
      for (let i = 0; i < ring.length; i += 2) {
        const [x, , z] = ring[i];
        const radius = r * 0.31;
        const k = 1 - radius / Math.hypot(x, z);
        this.circle(m.at(x * k, 0, z * k), radius);
      }
    }

    quay(m, r) {
      this.circle(m, r * 0.64);
      for (const x of [-0.47, 0.47]) {
        for (const z of [-0.41, 0.41]) this.circle(m.at(x * r, 0, z * r), r * 0.21);
      }
    }

    site(d, side, r, build, { margin = 7, gap = 1, flexible = false, key } = {}) {
      const shifts = flexible ? [0, -9, 9, 21, -21, 38, -38, 56, -56, 78] : [0];
      const banks = flexible ? [side, -side] : [side];
      for (const bank of banks) {
        for (const offset of shifts) {
          const m = this.frame(d + offset).at(
            bank * (r + this.waterWidth + margin),
            0,
            0,
            (-bank * Math.PI) / 2,
          );
          if (!this.available(m, r, gap)) continue;
          const random=this.occupy(m,r,gap);
          build(m, this.vista&&key?skyline.unit(this,key,"details"):random);
          return true;
        }
      }
      return false;
    }

    crossing(target, kind, locateOnly = false) {
      const stadium = kind === "stadium";
      if(this.track.plan)return; // compiled and rendered by spanScene
      // Short laps can bring a second bend alongside a bridge approach.
      // Keep the crossing, shortening only its viaduct and end islands.
      for (const r of stadium ? [11, 8, 7] : [18, 15, 12]) {
        const span = this.waterWidth + r + 7.5;
        for (let i = 0; i < 35; i++) {
          const station = target + (i % 2 ? -1 : 1) * i * 2;
          const m = this.frame(station);
          const ends = [m.at(-span, 0, 0), m.at(span, 0, 0, Math.PI)];
          if (!ends.every((e) => this.available(e, r, 0.88))) continue;
          if (stadium) {
            const compact = r === 7;
            const deck = compact ? span + 17 : span * 1.63;
            const radius = compact ? 12 : 24;
            const approaches = [-1, 1].map((side) =>
              m.at(side * (deck + 4), 0, 0, (-side * Math.PI) / 2),
            );
            if (!approaches.every((e) => this.available(e, radius, 0.89))) continue;
            if (locateOnly) {
              for (const e of approaches) this.occupy(e,radius,.89);
              for (const e of ends) this.occupy(e,r,.88);
              return station;
            }
            const design = this.track.id === "express" ? "fan"
              : this.track.id === "crown" || target > this.track.length / 2 ? "arch" : "suspension";
            bridge(m, span, design, deck);
            for (const e of approaches) bridgeEnd(e, this.occupy(e, radius, 0.89), radius);
          } else arch(m, span, stream(this.seed + 37 + target), kind);
          for (const e of ends) {
            const q = this.occupy(e, r, 0.88);
            if (stadium) {
              this.circle(e, 5.6);
              // At a hairpin the rock shelf behind the footing can approach
              // the next bend. Keep its full footprint clear of both legs.
              let shelf = e;
              for (const shift of [0.74, 0.5, 0.25]) {
                const site = e.at(0, 0, -r * shift);
                if (this.clearance(site.x, site.z) >= r + 5.9) {
                  shelf = site;
                  break;
                }
              }
              terrain(shelf, "coast", r, 5.9, q, 0);
            } else {
              const type = kind === "dunes" ? "canyon" : kind;
              terrain(e, type, r, q(29, 38), q, 2);
            }
          }
          return;
        }
      }
    }

    landmark(d, side, radius, type) {
      return this.site(
        d,
        side,
        radius,
        (m, q) => {
          switch (type) {
            case "volcano":
              volcano(this, m, radius, 66, q);
              break;
            case "halo":
              halo(this, m);
              break;
            case "lighthouse":
              lighthouse(this, m, q, radius);
              break;
            case "mill":
              mill(this, m, q, radius);
              break;
            case "observatory":
              observatory(this, m, q, radius);
              break;
            case "whale":
              whale(this, m.at(0, 0, 0, Math.PI / 2), q);
              break;
            case "wharf":
            case "villas":
            case "lodge":
            case "hut":
              if (!shore?.atlas?.village?.(this, m, type, radius, q)) hamlet(m, type, radius, q);
              break;
            case "terminal":
            case "ferris":
            case "bleachers":
            case "neon":
              this.quay(m, radius);
              if (type === "terminal") terminal(this, m, radius, q, true);
              if (type === "ferris") ferris(this, m, radius);
              if (type === "bleachers") bleachers(m, radius, q);
              if (type === "neon") waterfront(m, radius, q, true, 2);
              break;
            case "junk":
            case "sail":
            case "yacht":
            case "cargo":
            case "trawler":
            case "icebreaker":
              vessel(this, m.at(0, 0, 0, q(0.87, 1.96)), type, q);
              break;
            default:
              throw new Error("Unknown scenery feature " + type);
          }
        },
        { flexible: true },
      );
    }

    landmarks() {
      const { biome, length } = this.track;
      const outer = this.outside,
        inner = -outer;
      const place = (...args) => this.landmark(...args);
      if (this.destination) {
        for (const [kind, percent] of this.destination[2]) {
          const d = Math.abs(percent) * length / 100;
          const side = percent > 0 ? outer : inner;
          if (kind === "jet" || kind === "plane") plane(this, this.frame(d), kind === "jet");
          else if (kind === "taxi") airTaxi(this, d, side * 8, side > 0 ? 0x36caff : 0xec2779);
          else if (kind === "balloon") {
            const colors = [0xed471c, 0x119391, 0xffaf21, 0xc92261];
            balloon(this, this.frame(d).at(side * 14, 0, 0), colors[Math.abs(percent) % 4], d / 100);
          } else if (Object.hasOwn(landmarkRadii, kind)) place(d, side, landmarkRadii[kind], kind);
          else this.crossing(d, kind);
        }
        return;
      }
      switch (biome) {
        case "karst":
          this.crossing(74, "karst");
          this.site(23, outer, 17, (m, q) => terrain(m, "karst", 17, 31, q, 2), { gap: 0.91 });
          this.site(19, inner, 13, (m, q) => terrain(m, "karst", 13, 9.3, q, 2), { gap: 0.9 });
          place(118, outer, 10, "junk");
          place(0.62 * length, inner, 10, "junk");
          break;
        case "coral":
          place(43, outer, 16, "hut");
          place(74, inner, 11, "sail");
          place(0.48 * length, inner, 15, "hut");
          place(0.74 * length, outer, 12, "yacht");
          break;
        case "harbor":
          place(58, outer, 15, "lighthouse");
          place(24, inner, 19, "villas");
          place(103, inner, 11, "trawler");
          place(0.48 * length, outer, 20, "villas");
          place(0.73 * length, outer, 10, "sail");
          break;
        case "mangrove":
          place(72, outer, 15, "hut");
          place(0.58 * length, inner, 17, "hut");
          place(0.82 * length, outer, 10, "trawler");
          break;
        case "canyon":
          for (let i = 0; i < 4; i++) {
            const color = [0xec3e16, 0x098991, 0xe57912, 0xec3e57][i];
            balloon(this, this.frame((i * length) / 4 + 103).at(i % 2 ? -15 : 10, 0, 0), color, i);
          }
          break;
        case "dunes":
          this.crossing(78, "dunes");
          this.crossing(0.57 * length, "dunes");
          place(11, inner, 14, "mill");
          place(0.36 * length, outer, 13, "mill");
          place(0.76 * length, inner, 10, "junk");
          break;
        case "pine":
          place(44, outer, 18, "lodge");
          place(0.49 * length, inner, 18, "lodge");
          place(0.72 * length, inner, 11, "trawler");
          plane(this, this.frame(87), false);
          break;
        case "fjord":
          place(0.35 * length, inner, 11, "trawler");
          place(0.78 * length, outer, 17, "lodge");
          break;
        case "ice":
          this.crossing(74, "ice");
          place(0.41 * length, outer, 13, "icebreaker");
          place(0.72 * length, inner, 18, "whale");
          break;
        case "whaling":
          place(41, outer, 18, "wharf");
          place(77, inner, 18, "whale");
          place(106, outer, 13, "icebreaker");
          place(0.48 * length, outer, 15, "wharf");
          place(0.63 * length, inner, 12, "trawler");
          place(0.82 * length, outer, 18, "whale");
          break;
        case "volcano": {
          if(this.track.plan) {
            // The crater, lava and cinder shelf now belong to H01. A second
            // volcano here would eclipse its flank from the starting camera.
            plane(this, this.frame(146), true);
            break;
          }
          const r = Math.min(87, this.clearance(this.center.x, this.center.z) - 9);
          if (r > 22) {
            volcano(this, this.center, r, Math.min(119, r * 1.35), this.occupy(this.center, r, 0.82));
          }
          this.site(123, outer, 66, (m, q) => volcano(this, m, 66, 41, q), {
            flexible: true,
            margin: 20,
            gap: 0.86,
          });
          plane(this, this.frame(146), true);
          break;
        }
        case "aurora":
          place(63, outer, 17, "observatory");
          place(0.43 * length, inner, 18, "observatory");
          place(0.77 * length, outer, 12, "icebreaker");
          break;
        case "marina":
          place(58, outer, 21, "ferris");
          place(32, inner, 12, "yacht");
          place(98, inner, 11, "sail");
          place(0.4 * length, inner, 12, "yacht");
          place(0.63 * length, outer, 10, "sail");
          place(0.67 * length, outer, 10, "sail");
          place(0.77 * length, inner, 12, "yacht");
          break;
        case "industrial":
          place(58, outer, 19, "terminal");
          place(41, inner, 23, "cargo");
          place(0.32 * length, outer, 20, "terminal");
          place(0.48 * length, inner, 12, "trawler");
          place(0.64 * length, outer, 24, "cargo");
          place(0.82 * length, inner, 20, "terminal");
          break;
        case "neon":
          place(44, outer, 19, "neon");
          place(39, inner, 15, "neon");
          place(0.29 * length, outer, 18, "neon");
          place(0.56 * length, inner, 12, "yacht");
          place(0.74 * length, inner, 18, "neon");
          for (let i = 0; i < 6; i++) {
            airTaxi(this, 148 + (i * length) / 6, i % 2 ? -8 : 8, i % 2 ? 0x36caff : 0xec2779);
          }
          break;
        case "stadium":
          this.crossing(79, "stadium");
          place(19, outer, 19, "bleachers");
          place(21, inner, 18, "bleachers");
          place(0.31 * length, outer, 17, "bleachers");
          place(0.55 * length, inner, 19, "bleachers");
          place(0.76 * length, outer, 20, "ferris");
          plane(this, this.frame(97), true);
          break;
      }
    }

    bankStyle(biome) {
      const [type, radii, heights, middle] = biomes[biome];
      const urban = ["marina", "neon", "industrial", "stadium"].includes(biome);
      const bay = biome === "karst";
      const step = urban ? 32 : biome === "mangrove" ? 22 : bay ? 39 : 29;
      return { biome, type, radii, heights, middle, urban, bay, count: Math.ceil(this.track.length / step) };
    }

    banks() {
      const { length } = this.track;
      const q = stream(this.seed + 4);
      const banks=this.vista?.banks;
      const coast = this.bankStyle(banks?.[0]??this.track.biome);
      const island = banks?this.bankStyle(banks[1]):this.destination ? this.bankStyle(this.destination[0]) : coast;
      const last = banks?this.bankStyle(banks[2]):null;
      for (const side of [this.outside, -this.outside]) {
        const style = side === this.outside ? coast : island, count=style.count;
        for (let i = 0; i < count; i++) {
          const key="edge/"+side+"/"+i;
          const local=this.vista?skyline.unit(this,key,"bank"):q;
          const d = ((i + local(-0.19, 0.19)) * length) / count;
          const late=last&&d>this.track.venue.merge*.01*length;
          const {biome,type,radii,heights,urban,bay}=late?last:style;
          const radius = local(...radii);
          const lod = i < 4 || i >= count - 2 || i % 6 === 0 ? 2 : 1;
          // The canopy extends several metres beyond the limestone foot.
          const margin = local(7, 12) + (type === "fjord" ? 4 : type === "mangrove" ? 5 : bay ? 2.5 : 0);
          const build = (m, local) => {
            if (this.backdrop?.quay(m,radius,local,biome,i,lod)) return;
            if (urban && (biome !== "marina" || i % 4)) {
              this.quay(m, radius);
              if (biome === "industrial") terminal(this, m, radius, local, false);
              else if (biome === "stadium" && i % 4 === 1) bleachers(m, radius, local);
              else waterfront(m, radius, local, biome === "neon", lod);
            } else if (biome === "harbor" && radius > 13 && i % 2) {
              hamlet(m, "villas", radius, local);
            } else if ((biome === "ice" || biome === "whaling") && i % 3 === 1) {
              terrain(m, "floe", radius, local(1, 2.5), local, lod);
            } else if (bay) {
              const h = i % 4 === 1 ? local(5.2, 9.6) : local(...heights);
              // A low skerry has too little space for a forest of full
              // trees. Keep its rock profile, with one continuous thicket
              // rooted in the broad shelf at 60% height.
              if(h<=10 || radius<14) {
                terrain(m,type,radius,h,local,0);
                const leaf=stream(this.seed+Math.imul(i+1,17431)+side);
                for(const lateral of [-.25,.04,.32]) {
                  const size=Math.min(.31*radius,.38*h);
                  canopy(m.at(lateral*radius,h*.64,leaf(.08,.27)*radius),
                    size*leaf(.82,1.08),leaf()>.5?0x4c762b:0x688d42,leaf);
                }
              } else terrain(m, type, radius, h, local, lod);
            } else if (biome === "volcano" && d > 42 && d < 145) {
              terrain(m, type, radius, local(4.5, 8.5), local, lod);
            } else {
              terrain(m, type, radius, local(...heights), local, lod);
            }
          };
          this.site(d, side, radius, build, { margin, key, gap: urban ? 0.99 : bay ? 0.9 : 0.69 });
        }
      }
      // A second pass fills coves without placing a regular fence of islands.
      const { biome, type, heights, middle, urban, bay, count } = coast;
      for (let i = 0; i < count * (bay ? 1 : 2); i++) {
        const d = q(0, length),
          r = q(4, 10);
        this.site(
          d,
          q() < 0.5 ? 1 : -1,
          r,
          (m, v) => {
            const shape = biome === "ice" || biome === "aurora" ? "floe" : type;
            terrain(m, shape, r, Math.min(r * (bay ? 0.55 : 1.68), v(...heights) * 0.48), v, 0);
          },
          { margin: q(7, 17), gap: 0.87 },
        );
      }
      for (let d = 7; d < length; d += 26) {
        for (const side of [this.outside, -this.outside]) {
          if (bay && q() < 0.52) continue;
          const r = bay ? q(13, 31) : q(21, 42);
          this.site(
            d,
            side,
            r,
            (m, v) => {
              if (this.backdrop?.middle(m,r,v,d)) return;
              if (this.vista&&skyline.middle(this,m,r,v,d))return;
              if (urban && (biome === "neon" || d % 4 < 2)) {
                this.quay(m, r);
                waterfront(m, r, v, biome === "neon", 0);
              } else {
                const h = biome === "aurora" ? v(8, 21) : v(...heights) * (bay ? 0.88 : 1.59);
                terrain(m, middle, r, h, v, 0);
              }
            },
            { margin: q(38, 59), gap: urban ? 0.95 : 0.7 },
          );
        }
      }
    }

    horizon() {
      if (this.backdrop?.horizon()) return;
      if(this.vista)return skyline.horizon(this);
      const biome = this.destination?.[1] ?? this.track.biome;
      const horizonStyle = game.coasts?.styles[this.track.id]?.skyline;
      const [shape, heights] = horizonStyle ?? biomes[biome].slice(4);
      const q = stream(this.seed + 97);
      const open = ["karst", "marina", "coral", "dunes", "aurora", "ice", "stadium"].includes(biome);
      for (let i = 0; i < 34; i++) {
        if (open && q() < 0.45) continue;
        const a = (TAU * (i + q(-0.21, 0.21))) / 34;
        const x = Math.sin(a),
          z = Math.cos(a);
        // A support plane of the complete route puts even the widest distant
        // mountains safely outside concave race courses.
        let edge = 0;
        for (const f of this.samples) {
          edge = Math.max(edge, (f.x - this.center.x) * x + (f.z - this.center.z) * z);
        }
        const radius = biome === "karst" ? q(22, 51) : q(39, 77);
        const d = edge + radius + (this.track.runoff || 0) + q(83, 122);
        const m = this.center.at(x * d, 0, z * d, a + Math.PI);
        const relief = game.coasts?.styles[this.track.id]?.relief ?? 1;
        terrain(m, shape, radius, q(...heights) * relief, stream(this.seed + 819 * i), 0);
      }
    }

    *steps() {
      if(this.track.plan)yield* game.staging.steps(this);
      const city = shore?.cities[this.track.id];
      if (city) {
        city(this);
        yield .68;
      } else {
        this.landmarks();
        yield .41;
        game.settlements?.(this);
        yield .46;
        game.traffic?.(this);
        yield .50;
        game.places?.build(this);
        yield .54;
        const coast = game.coasts?.styles[this.track.id];
        game.coasts?.headland(this);
        const start = this.base.batch.count;
        if(this.track.plan)forest(this);
        this.banks();
        yield .61;
        this.horizon();
        yield .68;
        game.coasts?.grade(coast, this.base.batch, start);
      }
      const { biome, length } = this.track;
      const tropical = biome === "mangrove" || biome === "coral";
      if (tropical || ["karst", "harbor", "fjord", "pine", "whaling", "marina"].includes(biome)) {
        gull(this, this.frame(44), 0, tropical);
        gull(this, this.frame(length * 0.47), 1.2, tropical);
      }
      if (biome !== "neon") {
        const crossing = ["karst", "ice", "stadium", "dunes"].includes(biome);
        for (const t of [crossing ? 0.16 : 0.079, 0.35, 0.62, 0.91]) {
          flock(this, this.frame(t * length), this.q, tropical);
        }
      }
      const batches=[];
      for(let i=0;i<this.parts.length;i++) {
        const batch=this.parts[i];
        if(batch.length)batches.push(batch.finish());
        if(i%20===0)yield .68+.06*(i+1)/this.parts.length;
      }
      return {batches,shores:this.shores,audit:this.audit,viewpoint:this.viewpoint,forest:this.forest};
    }
  }

  // Input is the public track record. Both directions share identical static
  // geography. Only matrix(time in seconds) needs evaluation during a frame.
  // Bridge sites are reserved before the smaller landmarks. Run the same
  // clearance search in order, without allocating terrain or rendering it.
  game.bridgeStations = (track) => {
    if(track.plan) return track.plan.runtime.bridges;
    // Custom cities replace landmarks(), including the bridges in the generic plan.
    if (shore?.cities[track.id]) return [];
    const plan = destinations[track.id];
    const targets = plan ? plan[2].filter(([kind]) => kind === "stadium")
      .map(([,percent]) => Math.abs(percent)*track.length/100)
      : track.biome === "stadium" ? [79] : [];
    if (!targets.length) return [];
    const world = new World(track);
    return targets.map(d => world.crossing(d,"stadium",true)).filter(Number.isFinite);
  };
  game.scenerySteps = track => new World(track).steps();
  game.createScenery = track => {
    const build=game.scenerySteps(track);
    let next;
    do {next=build.next();} while(!next.done);
    return next.value;
  };
})();
