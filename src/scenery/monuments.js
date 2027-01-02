(() => {
  "use strict";

  // H01: height above still water, horizontal reservation radius and
  // foundation / maximum dynamic draft (all metres). A trailing true
  // reserves a water pocket for hulls, piers or submerged apertures.
  // This is a placement contract, independent of render quality and direction.
  const dimensions = {
    karst: [42, 40, 4.5, true], coral: [19, 34, 3.5, true], harbor: [28, 44, 5, true], mangrove: [24, 35, 4.5, true],
    canyon: [68, 61, 6.5], dunes: [57, 68, 3.5], pine: [22, 38, 4, true], fjord: [74, 58, 5.5],
    ice: [59, 43, 9, true], whaling: [16, 23, 2, true], volcano: [126, 104, 11], aurora: [48, 34, 4.5],
    marina: [39, 36, 4.5], industrial: [56, 50, 3], neon: [64, 51, 4.5], stadium: [44, 58, 3.5, true],
    pearl: [25, 30, 4.5, true], spinnaker: [51, 37, 4.5, true], delta: [38, 52, 4.5, true], fan: [49, 49, 4.5],
    cedar: [31, 39, 5], copper: [52, 48, 5.5], backwater: [22, 34, 5, true], gust: [69, 61, 4.5, true],
    terraces: [32, 46, 3.5], salt: [38, 42, 8], beacons: [58, 46, 4.5], amber: [47, 42, 5.5],
    glacier: [62, 56, 7], bear: [51, 45, 6], breaker: [39, 51, 8, true], polaris: [46, 46, 6.5],
    bridges: [67, 65, 5, true], docklands: [34, 54, 4.5, true], carnival: [49, 38, 15.5, true], laser: [58, 44, 3.5],
    obsidian: [56, 45, 7.5], ash: [65, 48, 4.5, true], caldera: [82, 59, 8], thunder: [43, 42, 4.5],
    orchid: [39, 36, 9.5], roots: [43, 47, 4.5, true], gulls: [66, 45, 0.5], mills: [27, 44, 4.5, true],
    moon: [71, 44, 1.5], regatta: [45, 37, 4.5, true], fiesta: [81, 46, 3.5], watch: [35, 44, 13.5, true],
    express: [42, 46, 3.5], crown: [82, 49, 4.5, true], santorini: [61, 58, 5.5], naxos: [64, 38, 3.5],
    rhodes: [79, 45, 4.5], mykonos: [32, 45, 4.5], crete: [33, 45, 4, true], bergen: [37, 46, 4.5],
    geiranger: [92, 63, 6.5], tromso: [49, 52, 7, true], lofoten: [39, 47, 4.5, true], stavanger: [74, 50, 6.5, true],
    antigua: [39, 43, 4.5, true], barbados: [31, 41, 3.5, true], jamaica: [53, 48, 4.5], lucia: [85, 60, 3.5],
    curacao: [31, 44, 2.5, true], como: [44, 44, 4.5], lugano: [66, 57, 4.5], bled: [49, 38, 4.5],
    garda: [47, 43, 4.5, true], leman: [130, 38, 4.5, true], borabora: [23, 49, 3.5, true], tahiti: [36, 39, 2.5, true],
    fiji: [37, 34, 2, true], samoa: [43, 44, 4], vanuatu: [51, 43, 5.5], hakone: [39, 43, 3.5, true],
    okinawa: [38, 43, 4.5], kobe: [99, 44, 4.5], yokohama: [42, 49, 3], tokyo: [105, 54, 4.5],
    aqaba: [54, 49, 4.5], dahab: [44, 42, 1.5, true], hurghada: [57, 66, 6.5, true], jeddah: [154, 43, 6.5],
    suez: [42, 51, 4.5, true], bariloche: [69, 52, 4.5], valdes: [39, 41, 8.5, true], chiloe: [20, 33, 3.5, true],
    arenas: [31, 49, 3.5, true], ushuaia: [29, 43, 7], maldives: [17, 35, 7, true], zanzibar: [19, 31, 3.5, true],
    seychelles: [48, 49, 6.5, true], mauritius: [35, 38, 4.5], reunion: [53, 48, 7], lisbon: [44, 52, 4.5],
    stockholm: [71, 44, 4.5], singapore: [145, 66, 1.5], reykjavik: [67, 50, 4.5], monaco: [42, 47, 15, true],
  };
  const specs = Object.freeze(Object.fromEntries(Object.entries(dimensions).map(
    ([id, [height, radius, draft, waterSite = false]]) =>
      [id, Object.freeze({ height, radius, draft, waterSite })],
  )));
  const { Model, Batch, M, pose, TAU, tint, mix, stream } = SeaRace.sceneryKit;
  const { sin, cos, PI, hypot, sqrt, abs } = Math;
  const builders = Object.create(null);

  function register(group) {
    for (const [id, builder] of Object.entries(group)) {
      if (!Object.hasOwn(specs, id) || builders[id] || typeof builder !== "function") {
        throw new Error("Invalid H01 builder: " + id);
      }
      builders[id] = builder;
    }
  }

  function build(m, id, lod = 0, seed = 0, world) {
    if (!builders[id] || !Number.isInteger(lod) || lod < 0 || lod > 2 || !Number.isFinite(seed)) {
      throw new RangeError("Invalid H01 input: " + id + "/" + lod);
    }
    const root = new Studio(m.batch, m.x, m.y, m.z, m.yaw, { lod, seed, world });
    builders[id](root);
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const length = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const unit = (v) => {
    const k = 1 / hypot(...v);
    return [v[0] * k, v[1] * k, v[2] * k];
  };
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const along = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n, i));
  const span = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
  const circle = (n, fn) => range(n, (t, i) => fn(t * TAU, i));

  // Sample the fixed-step episode state, including replay seeks. There is
  // no elapsed-time accumulator in the mesh. The first parameter eases the
  // mechanism into position and returns on fade. The second runs a complete
  // cycle once. The last parameter includes the advance warning.
  const ease = t => t * t * (3 - 2 * t);
  function episode(slot, sample) {
    const motion = (t, water) => {
      const state = water?.route?.active?.[slot - 1];
      const progress = state?.state === "active" ? state.ratio : state?.state === "fade" ? 1 : 0;
      const weight = state?.weight ?? 0;
      const stroke = weight * ease(Math.min(progress * 2.4, 1));
      return sample(stroke, ease(progress), t, weight);
    };
    motion.slot = slot;
    return motion;
  }

  // Local +Z faces the channel. The modeller writes into the engine's existing
  // batch format. Detail may change cross-sections, never authored dimensions.
  class Studio extends Model {
    constructor(batch, x, y, z, yaw, state) {
      super(batch, x, y, z, yaw);
      this.state = state;
      this.lod = state.lod;
      this.near = !state.lod;
      this.mid = state.lod < 2;
    }

    at(x, y, z, yaw = 0) {
      return new Studio(this.batch, ...this.point(x, y, z), this.yaw + yaw, this.state);
    }

    n(near, mid, far) {
      return this.near ? near : this.mid ? mid : far;
    }

    random(tag) {
      return stream(this.state.seed ^ Math.imul(tag, 0x9e3779b1));
    }

    // Event attachments follow the same pivot as their support at every
    // distance. Only decorative idle motion may stop on a distant silhouette.
    pivot(x, y, z, motion, draw, deform) {
      if (!this.state.world?.parts || (!this.mid && !motion.slot)) {
        draw(this.at(x, y, z));
        return;
      }
      const [px, py, pz] = this.point(x, y, z);
      const yaw = this.yaw, c = this.c, s = this.s;
      const batch = new Batch((t, water) => {
        const [turn, pitch = 0, roll = 0, dx = 0, dy = 0, dz = 0, vertical = 1] = motion(t, water);
        const matrix = pose(px + c*dx + s*dz, py + dy, pz - s*dx + c*dz, yaw + turn, pitch, roll);
        // Local Y extension keeps hoist lines attached at both ends.
        if (deform) deform(matrix, vertical);
        else if (vertical !== 1) {
          matrix[4] *= vertical;
          matrix[5] *= vertical;
          matrix[6] *= vertical;
        }
        return matrix;
      });
      if (motion.slot) batch.motion.episode = motion.slot;
      this.state.world.parts.push(batch);
      draw(new Studio(batch, 0, 0, 0, 0, this.state));
    }

    // A fan of blossoms caught in the same gust. A half helix rises from
    // the flower bed, turns and falls back without a separate particle clock.
    petals(x,y,z,r,h,slot,colors) {
      if(!this.mid)return;
      this.pivot(x,y,z,episode(slot,(_,p)=>{
        const lift=sin(PI*p);
        return [p*TAU,0,0,0,h*.57*lift,r*.24*lift,.025+.94*lift];
      }),fan=>{
        const count=this.n(36,21);
        for(let i=0;i<count;i++){
          const a=i*2.39, d=r*(.23+.72*sin(i*.77)**2);
          const bud=fan.at(d*cos(a),h*.37*i/count,d*sin(a),a);
          const c=colors[i%colors.length];
          for(const s of [-1,1])bud.tri([0,.27,-.67],[0,.09,.63],[s*.38,.44,0],c,M.leaf);
        }
      });
    }

    // Elliptical sections, with tiny polar caps to avoid zero-area triangles.
    oval(x, y, z, rx, ry, rz, color, mat = M.paint, sides = this.n(12, 8, 6)) {
      const rows = span(this.n(8, 5, 3), (t) => {
        const a = PI * (t - .5), k = Math.max(.025, cos(a));
        return [y + ry * sin(a), rx * k, color, x, z, rz / rx];
      });
      this.turn(rows, sides, mat);
    }

    post(x, z, bottom, top, radius, color, mat = M.paint, tip = radius, sides = this.n(10, 7, 5)) {
      this.turn([[bottom, radius, color, x, z], [top, tip, color, x, z]], sides, mat, sides > 5);
    }

    // Broadside silhouette with a raised, raked bow at -X and flat stern.
    // Each waterline specifies [y, bowX, sternX, halfBeam, colour].
    hull(belts, deckColor, mat = M.paint) {
      const rows = belts.map(([y, bow, stern, beam, color]) => {
        const edge = [[1,.76],[.91,1],[.34,1],[.16,.71],[0,.04]];
        if (this.mid) edge.splice(4,0,[.074,.44]);
        const side = sign => edge.map(([t,z]) => [lerp(bow,stern,t),y,sign*z*beam,color]);
        return [...side(1),...side(-1).reverse()];
      });
      this.skin(rows,mat,false);
      const [y, x0, x1, , c] = belts[0];
      this.cap(rows[0], [(x0+x1)/2,y,0,c],mat,true);
      const [top, bow, stern] = belts.at(-1);
      this.cap(rows.at(-1).map(([x,y,z]) => [x,y,z,deckColor]),
        [(bow+stern)/2,top,0,deckColor],mat);
    }

    // The local X axis of each section follows a parallel-transport frame,
    // keeping wide beams flat across curves and organic tubes free of twists.
    sweep(path, shape, color, mat, smooth, up = [0, 1, 0], closed = true) {
      let left;
      const rows = path.map((p, i) => {
        const a = path[i - 1] || p, b = path[i + 1] || p;
        const axis = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
        if (left) up = cross(axis, left);
        let side = cross(up, axis);
        if (hypot(...side) < .001) side = cross(abs(axis[2]) < .9 ? [0, 0, 1] : [1, 0, 0], axis);
        left = unit(side);
        up = cross(axis, left);
        const width = p[3] ?? 1, height = p[4] ?? width;
        return shape.map(([u, v]) => [
          p[0] + left[0] * u * width + up[0] * v * height,
          p[1] + left[1] * u * width + up[1] * v * height,
          p[2] + left[2] * u * width + up[2] * v * height,
          p[5] ?? color,
        ]);
      });
      this.skin(rows, mat, smooth);
      if (closed) {
        const center = p => [p[0], p[1], p[2], p[5] ?? color];
        this.cap(rows[0], center(path[0]), mat, true);
        this.cap(rows.at(-1), center(path.at(-1)), mat);
      }
    }

    tube(path, radius, color, mat = M.paint, sides = this.n(8, 6, 4), up) {
      const points = path.map(p => [p[0], p[1], p[2], (p[3] ?? 1) * radius,
        (p[4] ?? p[3] ?? 1) * radius, p[5]]);
      this.sweep(points, circle(sides, a => [cos(a), -sin(a)]), color, mat, sides > 4, up);
    }

    girder(path, width, height, color, mat = M.metal, up) {
      const x = width / 2, y = height / 2;
      this.sweep(path, [[-x, y], [x, y], [x, -y], [-x, -y]], color, mat, false, up);
    }

    line(a, b, r, color, mat = M.metal, end = r) {
      this.rod(a, b, r, end, color, mat, this.n(6, 4, 3), true);
    }

    // Closed wheel / pipe ring with an open centre; horizontal when flat.
    ring(x, y, z, rx, ry, radius, color, mat = M.metal, flat = false, n = this.n(32, 20, 12)) {
      const path = span(n, t => flat
        ? [x + rx * cos(t * TAU), y, z + ry * sin(t * TAU)]
        : [x + rx * cos(t * TAU), y + ry * sin(t * TAU), z]);
      this.tube(path, radius, color, mat, this.n(7, 5, 4), flat ? [0, 1, 0] : [0, 0, 1]);
    }

    // Line of connected planar panels, e.g. cloth, crests and water curtains.
    sheet(edgeA, edgeB, color, mat = M.fabric) {
      for (let i = 1; i < edgeA.length; i++) {
        this.quad(edgeA[i - 1], edgeA[i], edgeB[i], edgeB[i - 1], color, mat);
      }
    }

    // A continuous spandrel over a genuinely hollow passage. Local origin is
    // the centre of its spring line. Width and rise are the clear opening.
    arch(width, rise, depth, crown, color, mat = M.rock) {
      const n = this.n(16, 10, 6), r = width / 2, h = rise + crown, d = depth / 2;
      for (let i = 0; i < n; i++) {
        const a = i * PI / n, b = (i + 1) * PI / n;
        const x = r*cos(a), y = rise*sin(a), u = r*cos(b), v = rise*sin(b);
        const shade = this.mid && (i&1) ? tint(color, .95) : color;
        this.quad([x, y, d], [x, h, d], [u, h, d], [u, v, d], shade, mat);
        this.quad([x, y, -d], [u, v, -d], [u, h, -d], [x, h, -d], shade, mat);
        this.quad([x, y, d], [u, v, d], [u, v, -d], [x, y, -d], tint(color, .72), mat);
      }
      this.quad([r, h, d], [r, h, -d], [-r, h, -d], [-r, h, d], color, mat);
    }

    // Hip / gable roof. Its ridge follows X. The fascia stays visible in
    // the two side views, even without the near roof tiling.
    roof(w, h, d, color, mat = M.paint, ridge = .85) {
      const x = w / 2, z = d / 2, b = ridge*x;
      const a = [-x, 0, -z], c = [x, 0, -z], u = [x, 0, z], v = [-x, 0, z];
      const cap = this.near ? Math.min(.25, h*.15) : 0;
      const l = [-b, h-cap, 0], r = [b, h-cap, 0];
      this.quad(v, u, r, l, color, mat);
      this.quad(c, a, l, r, color, mat);
      this.tri(a, v, l, tint(color, .85), mat);
      this.tri(u, c, r, tint(color, .85), mat);
      this.quad(a, c, u, v, tint(color, .63), mat);
      if (this.mid) this.box(0, -.12, 0, w, .29, d, tint(color, .67), mat);
      if (this.near) this.line(l, r, cap, tint(color, 1.2), mat);
    }

    pine(h, color = 0x285846) {
      this.post(0, 0, 0, h*.43, h*.044, 0x5e4930, M.wood, h*.027, 5);
      const shade = this.random(0x7d37+Math.round(h*29))(.92,1.08);
      const n = this.n(4, 3, 2);
      for (let i = 0; i < n; i++) {
        const t = i/(n-1);
        this.post(0, 0, (.19 + t*.43)*h, (.67 + .33*t)*h,
          (.234-.112*t)*h, tint(color,shade*(.88+.2*t)), M.leaf, .025*h, this.n(7, 5, 4));
      }
    }

    palm(h) {
      const trunk = [[0, 0, 0], [.05*h, .4*h, 0, .73], [0, .88*h, 0, .53]];
      this.tube(trunk, .046*h, 0x8c643e, M.wood, 5);
      const leaves = this.n(9, 7, 5);
      for (let i = 0; i < leaves; i++) {
        const crown = this.at(0, .87*h, 0, i*TAU/leaves);
        const a = [0, 0, 0], b = [0, h*(.11+.02*sin(i)), .23*h];
        const c = [0, h*(-.11+.1*sin(i*1.6)), .44*h];
        for (const sign of [-1, 1]) {
          const d = [sign*.08*h, 0, .25*h];
          crown.tri(a, b, d, i&1 ? 0x407939 : 0x768d38, M.leaf);
          crown.tri(d, b, c, i&1 ? 0x57933a : 0x9cad44, M.leaf);
        }
      }
    }

    // Vertical facade in local XY, positive Z out. The same template can
    // be used from either bank by turning the parent frame.
    panes(x, y, z, w, h, cols, rows, color = 0x284754, mat = M.glass) {
      const cw = w / cols, ch = h / rows;
      // Pane reflectance is secondary. Its local stream never advances
      // another facade's palette or changes the shape of the building.
      const shade = this.random(0x5ca1 + 137*cols + 11*rows + Math.round(99*(x+.16*y+.731*z)));
      for (let i = 0; i < rows; i++) {
        const b = y + (i + .16) * ch;
        for (let j = 0; j < cols; j++) {
          const a = x + (j + .1 - cols / 2) * cw;
          this.quad([a, b, z], [a + .8*cw, b, z],
            [a + .8*cw, b + .66*ch, z], [a, b + .66*ch, z], tint(color,shade(.82,1.09)), mat);
        }
      }
    }
  }

  // This temporary namespace, like sceneryKit, is retired after the last
  // local builder has been registered. No mesh is built when scripts load.
  SeaRace.monuments = { specs, build };
  SeaRace.monumentKit = {
    Studio, register, M, TAU, PI, sin, cos, sqrt, abs, hypot, mix, tint,
    range, span, circle, along, lerp, length, episode, builders,
  };
})();
