(() => {
  "use strict";

  // Construction tools only. The final catalogue keeps the recipes, never the
  // expanded meshes, original World instance or a shared random-number cursor.
  const kit = SeaRace.sceneryKit;
  const { Batch, Model, M, pose, tint, mix, TAU } = kit;
  const { cos, sin, PI, hypot } = Math;
  const both = [-1, 1];
  const C = Object.freeze({
    cream: 0xfff0cc, white: 0xf0f6ee, navy: 0x16293d, dark: 0x182130, sea: 0x508fa8, glass: 0x2a6074,
    concrete: 0x99948a, steel: 0x778893, iron: 0x384554, rust: 0x974930, brick: 0xb5553f,
    timber: 0x894832, plank: 0xd49d62, pine: 0x234f47, leaf: 0x50833e, lime: 0x98b64e,
    sand: 0xe9cc91, gold: 0xffbf3a, orange: 0xf47724, red: 0xc83429, blue: 0x1775a6, aqua: 0x2adad2,
    ice: 0xa2deec, snow: 0xecf7ff, violet: 0x684ea4, pink: 0xe46084, lamp: 0xffeda1,
  });
  const recipes = Object.create(null);
  const sounds = Object.create(null);

  // The audio thread only needs the source centre. Keep its analytic path
  // alongside the moving mesh and compile it without retaining a World.
  function voice(id,kind,range,makePath) {
    if (!recipes[id] || sounds[id] || !kind || !(range > 0 && range <= 500)
        || typeof makePath !== "function") throw Error("Invalid exhibit emitter " + id);
    sounds[id] = Object.freeze({kind,range,makePath});
  }

  // Draft of a moving hull is distinct from the depth reserved for its
  // whole assembly, including piles, foundations, the keel through a roll,
  // and a submarine at the lower end of its dive. Values in metres.
  const foundations = {
    "half-sunk-skyscraper": 11.6, "ice-tunnel": 5.9, "ice-calving": 5.7,
    "snow-cliff": 5.9, "geyser": 6.7, "giant-submarine": 12.5,
    "cliffs": 8.7, "natural-bridge": 6.2, "cascade": 5.9, "rockfall": 8.7,
    "underground-river": 5.7, "skull-rock": 6.3, "cable-car": 6.8,
    "wreck-rusty": 5.6, "wreck-half-sunk": 7.5,
  };
  const marine = new Set(["flight","breach","moored","dive","cruise","tow","board","pedal","paddle","scull"]);
  const library = name => (id, layer, radius, height, animation, builder, extra = {}) => {
    if (recipes[id]) throw new Error("Repeated asset " + id);
    const heave = layer === "water" && marine.has(animation) ? 2 : 0;
    const draft = Math.max(foundations[id] ?? 0, (extra.draft ?? 0) + heave,
      layer === "bed" ? 4.5 : layer === "air" ? 0 : layer === "shore" ? 5.4 : 5);
    recipes[id] = Object.freeze({
      layer, radius, height: height + heave, depth: 0, animation, physics: "decor",
      builder, builderPath: "src/scenery/exhibits/" + name + ".js#" + id, ...extra,
      draft, ...(extra.length ? {hullDraft: extra.draft} : {}),
    });
  };

  // Every moving subassembly has an analytic world transform, so revisiting a
  // sector, switching quality or seeking a replay needs no integration step.
  function compose(a, b, out) {
    for (let i = 0; i < 16; i += 4) {
      for (let k = 0; k < 3; k++) {
        out[i + k] = a[k] * b[i] + a[k + 4] * b[i + 1] + a[k + 8] * b[i + 2] + (i === 12 ? a[k + 12] : 0);
      }
    }
    out[15] = 1;
    return out;
  }

  function moving(world, frame, sample, vessel) {
    if (!world?.parts) {
      const [x, y, z, yaw = 0] = sample(0);
      return frame.at(x, y, z, yaw);
    }
    // Surface vessels inherit the same four water-plane probes as race traffic.
    if (vessel && world.move) {
      // Water.height() already includes the venue level. Keep the physical
      // datum for the pier, but only sample it once for hulls and stern foam.
      return world.move(frame.y ? frame.at(0,-frame.y,0) : frame, sample, vessel);
    }
    const { x, y, z, yaw, s, c } = frame;
    const parent = frame.batch.motion;
    const matrix = new Float32Array(16);
    const part = new Batch((time, water) => {
      const [u, v, w, a = 0, pitch = 0, roll = 0, scale = 1] = sample(time, water);
      const local = pose(x + c * u + s * w, y + v, z - s * u + c * w, yaw + a, pitch, roll);
      if (scale !== 1) for (let k=0;k<12;k++) local[k]*=scale;
      return parent ? compose(parent(time, water), local, matrix) : local;
    });
    world.parts.push(part);
    return new Model(part);
  }

  function surfaceAt(frame) {
    const {x,y,z,s,c}=frame;
    return (u,w,t,water)=>water?.height ? water.height(x+c*u+s*w,z-s*u+c*w,t)-y : 0;
  }

  // A line between two moving cleats must sample both parent transforms. In
  // particular the bollard stays put while the deck rises with the swell.
  function rig(world, first, a, second, b, radius, color) {
    function endpoint(frame,p) {
      const {x,y,z}=frame.at(...p), model=frame.batch.motion;
      if(!model)return () => [x,y,z];
      return (t,water)=>{
        const m=model(t,water);
        return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
      };
    }
    const p=endpoint(first,a),q=endpoint(second,b);
    if(!world?.parts){
      const f=new Model(first.batch);
      f.rod(p(0),q(0),radius,radius,color,M.fabric,4);
      return;
    }
    const batch=new Batch((t,water)=>{
      const [x,y,z]=p(t,water),v=q(t,water),u=v[0]-x,h=v[1]-y,w=v[2]-z;
      const m=pose(x,y,z,Math.atan2(u,w),-Math.atan2(h,hypot(u,w)));
      m[8]=u;m[9]=h;m[10]=w;
      return m;
    });
    world.parts.push(batch);
    new Model(batch).rod([0,0,0],[0,0,1],radius,radius,color,M.fabric,4);
  }

  // Open and closed tubes are distinct. Never collapse a row to the axis:
  // Model.skin requires a nonzero normal even at the tip of a mast.
  function line(m, points, r, color, mat = M.metal, sides = 4) {
    for (let i = 1; i < points.length; i++) m.rod(points[i - 1], points[i], r, r, color, mat, sides);
  }

  function arc(m, rx, ry, thickness, color, n, from = 0, to = TAU, mat = M.metal, flat = false) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = from + (to - from) * i / n;
      pts.push(flat ? [rx * cos(a), 0, ry * sin(a)] : [rx * cos(a), ry * sin(a), 0]);
    }
    line(m, pts, thickness, color, mat);
  }

  function oval(m, x, y, z, rx, ry, rz, color, mat = M.paint, sides = 7) {
    const rows = sides >= 9 ? [[-.99,.13],[-.71,.71],[-.36,.93],[0,1],[.36,.93],[.71,.71],[.99,.13]]
      : sides >= 6 ? [[-.98,.16],[-.52,.85],[.18,.98],[.77,.64],[.98,.16]]
      : [[-.96,.21],[0,1],[.96,.21]];
    m.turn(rows.map(([h,r]) => [y+ry*h, rx*r, color, x, z, rz/rx]), sides, mat);
  }

  function plinth(m, w, d, h = .95, shade = C.concrete, mat = M.rock, sides = 8) {
    m.turn([
      [-3.6, w, tint(shade,.55), 0, 0, d/w],
      [0, w*.995, tint(shade,.66), 0, 0, d/w],
      [h*.89, w*.945, tint(shade,.87), 0, 0, d/w],
      [h, w*.925, shade, 0, 0, d/w],
    ], sides, mat, false);
    return m.at(0,h,0);
  }

  function stone(m, w, h, d, color, sides, mat = M.rock, lean = .16) {
    m.turn([
      [-h*.3,.86*w,tint(color,.47),0,0,d/w],
      [.09*h,w,tint(color,.69),0,0,d/w],
      [.64*h,.83*w,color,w*lean,.09*d,d/w],
      [h,.42*w,tint(color,1.14),w*lean*1.65,.21*d,d/w],
    ], sides, mat, false);
  }

  function truss(m, a, b, depth, width, count, r, color, mat = M.metal) {
    const left = [a[0], a[1] + depth, a[2] + width], right = [b[0], b[1] + depth, b[2] + width];
    m.rod(a, b, r, r, color, mat, 5);
    m.rod(left, right, r, r, color, mat, 5);
    let last = a;
    for (let i = 1; i <= count; i++) {
      const p = i & 1 ? left : a, q = i & 1 ? right : b;
      const next = p.map((v, k) => v + (q[k] - v) * i/count);
      m.rod(last, next, r*.62, r*.62, color, mat, 4);
      last = next;
    }
  }

  // The baseline is the supporting surface at the soles. Targets, when
  // specified, are the actual handgrips on a paddle, line, rail or handlebar.
  function person(m, lod, shirt = C.red, options = {}) {
    const { lean = 0, crouch = 0, spread = .16, reach = .19, stride = 0, hands } = options;
    const skin = options.skin ?? 0xb47652, pants = options.pants ?? C.navy;
    const hip = .87 - crouch, shoulder = hip + .52 - Math.abs(lean)*.25;
    for (const sign of both) {
      const foot = options.feet?.[sign<0?0:1] ?? [spread*sign, .075, sign*stride];
      const knee = [sign*spread, hip*.52+foot[1]*.45, foot[2]*.63+crouch*.85];
      const joint = [sign*.105, hip, 0];
      if (!options.articulatedLegs && lod < 2) {
        m.box(...foot,.128,.145,.264,options.shoes ?? C.white);
        m.rod(foot,knee,.065,.09,pants,M.fabric,4);
        m.rod(knee,joint,.094,.121,pants,M.fabric,5);
      } else if(!options.articulatedLegs) m.rod([foot[0],0,foot[2]],joint,.09,.13,pants,M.fabric,4);
      if(options.articulatedArms)continue;
      const upper = [sign*.2, shoulder, lean];
      const palm = hands?.[sign < 0 ? 0 : 1] ?? [sign*.27, hip+.04, lean+reach];
      if (lod < 2) {
        const elbow = [sign*.29, .5*(palm[1]+shoulder)-.09, .5*(palm[2]+lean)-.1];
        m.rod(upper,elbow,.085,.064,shirt,M.fabric,4);
        m.rod(elbow,palm,.064,.045,skin,M.matte,4,true);
      } else m.rod(upper,palm,.08,.05,shirt,M.fabric,4);
    }
    m.rod([0,hip-.06,0],[0,shoulder+.06,lean],.187,.227,shirt,M.fabric,lod ? 5 : 7,true);
    oval(m,0,shoulder+.239,lean+.045,.143,.173,.147,skin,M.matte,lod ? 4 : 6);
    if (!lod || options.cap) {
      const cap = options.cap ?? 0x442f2b;
      m.rod([0,shoulder+.30,lean+.03],[0,shoulder+.427,lean+.03],.164,.106,cap,M.fabric,6,true);
      if (options.cap) m.box(0,shoulder+.329,lean+.192,.24,.028,.147,cap,M.fabric);
    }
  }

  function windows(m, w, h, n, rows, glass = C.glass, frame = C.cream, lod = 0) {
    if (lod === 2) {
      m.box(0,h*.53,.015,w*.9,h*.67,.03,glass,M.glass);
      return;
    }
    for (let j = 0; j < rows; j++) {
      const y = h*(j+.55)/rows;
      m.box(0,y,.014,w*.94,h*.61/rows,.035,glass,M.glass);
      if (!lod) for (let i = 1; i < n; i++)
        m.box(w*(i/n-.5),y,.038,.071,h*.632/rows,.052,frame,M.metal);
    }
  }

  function pennant(m, color, size = 1) {
    m.quad([0,0,0],[1.2*size,.08*size,.21*size],[1.2*size,.83*size,.21*size],[0,.8*size,0],color,M.flag);
    m.tri([1.2*size,.08*size,.21*size],[2*size,.34*size,0],[1.2*size,.83*size,.21*size],C.cream,M.flag);
  }

  function cargo(m, color, lod, len = 6.1) {
    m.box(0,1.29,0,2.44,2.58,len,color,M.paint);
    if (lod === 2) return;
    for (const sign of both) {
      const face = m.at(0,0,sign*(len*.5+.016),sign<0?PI:0);
      for (const x of [-.86,0,.86]) face.box(x,1.29,0,.09,2.53,.036,tint(color,.65),M.metal);
      face.box(.55,1.99,.027,.65,.38,.034,C.white,M.paint);
      if (!lod) for (let i = -4; i <= 4; i++)
        m.box(sign*1.223,1.29,i*len*.103,.04,2.26,.136,tint(color,.75),M.metal);
    }
  }

  function car(m, lod, color = C.red, type = "car") {
    const bus = type === "bus", truck = type === "truck";
    const l = bus ? 9.5 : truck ? 7 : 4.2, w = bus || truck ? 2.45 : 1.91;
    m.box(0,.64,0,w,.74,l,color,M.paint);
    if (truck) {
      m.box(0,1.85,-1,w,1.94,l-2,C.steel,M.paint);
      m.box(0,1.75,2.52,w*.935,1.75,1.92,color,M.paint);
      m.box(0,2,2.59,w*.94,.75,1.82,C.navy,M.glass);
    } else {
      m.box(0,1.11+(bus?.48:0),-.15,w*.89,bus?1.81:.73,l*(bus?.965:.62),C.glass,M.glass);
      m.box(0,bus?2.54:1.49,-.15,w*.91,.15,l*(bus?.97:.63),color,M.paint);
    }
    for (const sign of both) {
      if (!lod && !truck) for (let i = -1; i <= 1; i++)
        m.box(sign*w*.442,bus?1.79:1.19,i*l*.212-.15,.064,bus?1.52:.58,.079,color,M.paint);
      m.box(sign*w*.32,.63,l*.5+.019,.32,.16,.05,C.lamp,M.light);
      for (const end of both) {
        const z = end*l*.313;
        m.rod([sign*w*.37,.34,z],[sign*w*.52,.34,z],.342,.342,C.dark,M.matte,lod ? 5 : 8,true);
        if (!lod) m.rod([sign*w*.52,.34,z],[sign*w*.53,.34,z],.174,.174,C.steel,M.metal,7,true);
      }
    }
  }

  kit.exhibits = {
    TAU, M, C, mix, tint, both, recipes, sounds, voice, library, moving, surfaceAt, rig, line, arc, oval, stone, plinth,
    truss, person, windows, pennant, cargo, car,
  };
})();
