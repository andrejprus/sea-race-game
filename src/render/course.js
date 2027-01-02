"use strict";

SeaRace.course = (() => {
  const { TAU, normalize, subtract, cross } = SeaRace.math;
  const dark = [0.035, 0.069, 0.11],
    white = [0.98, 1, 1],
    amber = [1, 0.264, 0.017],
    cyan = [0.03, 0.82, 0.96];

  const steel = [0.41, 0.53, 0.59],
    rubber = [0.058, 0.078, 0.096],
    reflector = [1, 0.68, 0.16];

  class Builder {
    vertices = [];
    indices = [];

    quad(a, b, c, d, color, material = 2) {
      const n = normalize(cross(subtract(b, a), subtract(d, a)));
      const start = this.vertices.length / 10;
      for (const p of [a, b, c, d]) this.vertices.push(...p, ...n, ...color, material);
      this.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }

    box(x, y, z, w, h, d, color, mat = 2) {
      const corners = [];
      for (let i = 0; i < 8; i++) {
        corners.push([
          x + (i & 1 ? 0.5 : -0.5) * w,
          y + (i & 2 ? 0.5 : -0.5) * h,
          z + (i & 4 ? 0.5 : -0.5) * d,
        ]);
      }
      this.faces(corners, color, mat);
    }

    beam(a, b, side, w, d, color, mat = 4) {
      const axis = subtract(b, a), z = normalize(cross(side, axis)), x = normalize(cross(axis, z));
      const corners = [];
      for (let i = 0; i < 8; i++) {
        const u = (i & 1 ? .5 : -.5) * w, v = (i & 4 ? .5 : -.5) * d;
        corners.push((i & 2 ? b : a).map((p, k) => p + u * x[k] + v * z[k]));
      }
      this.faces(corners, color, mat);
    }

    faces(corners, color, mat) {
      for (const face of [
        [0, 2, 3, 1],
        [4, 5, 7, 6],
        [1, 3, 7, 5],
        [0, 4, 6, 2],
        [2, 6, 7, 3],
        [0, 1, 5, 4],
      ]) {
        this.quad(...face.map((i) => corners[i]), color, mat);
      }
    }

    ring(y1, y2, r1, r2, color, material = 2, x = 0, slices = 24, z = 0) {
      const point = (i, r, y) => [
        x + Math.cos((i / slices) * TAU) * r,
        y,
        z + Math.sin((i / slices) * TAU) * r,
      ];
      for (let i = 0; i < slices; i++) {
        this.quad(
          point(i, r1, y1),
          point(i, r2, y2),
          point(i + 1, r2, y2),
          point(i + 1, r1, y1),
          color,
          material,
        );
      }
    }
    finish() {
      return { vertices: new Float32Array(this.vertices), indices: new Uint32Array(this.indices) };
    }
  }

  function buoy(far) {
    const m = new Builder();
    // A rounded rubber fender, a retroreflective belt and a guarded
    // fresnel lantern. The moulding stays inside the original hit radius.
    const bands = far ? [
      [-.63, .37], [.102, .735, rubber, 3], [.214, .663, rubber, 3],
      [.35, .675, amber], [.53, .606, white], [.56, .59, dark],
      [.945, .285, amber], [1.01, .16, dark], [1.19, .16, reflector, 5], [1.242, .001, dark],
    ] : [
      [-.63, .37], [-.08, .641, rubber, 3], [.011, .714, rubber, 3],
      [.06, .735, rubber, 3], [.073, .717, dark], [.098, .717, dark],
      [.112, .735, rubber, 3], [.18, .71, rubber, 3], [.214, .663, rubber, 3],
      [.217, .638, steel, 4], [.32, .67, amber],
      [.35, .675, dark], [.38, .67, white], [.53, .606, white],
      [.56, .59, dark], [.89, .325, amber], [.945, .285, reflector],
      [.966, .245, rubber, 3], [1.01, .237, steel, 4], [1.02, .157, dark],
      [1.175, .151, reflector, 5], [1.193, .184, steel, 4],
      [1.225, .17, dark], [1.242, .001, dark],
    ];
    for (let i = 1; i < bands.length; i++) {
      const [y0, r0] = bands[i - 1], [y, r, color, mat] = bands[i];
      m.ring(y0, y, r0, r, color, mat, 0, far ? 12 : 24);
    }
    for (let j = 0; j < 8; j++) {
      const a = TAU * j / 8;
      const at = (u, r, y) => [Math.cos(a + u) * r, y, Math.sin(a + u) * r];
      m.quad(at(-.078,.592,.575),at(-.078,.36,.867),
        at(.078,.36,.867),at(.078,.592,.575),j%2 ? white : dark);
      if (far) continue;
      m.box(.173*Math.cos(a),1.1,.173*Math.sin(a),.024,.185,.024,dark,4);
      m.box(.271*Math.cos(a),.953,.271*Math.sin(a),.046,.044,.046,steel,4);
      if (j % 2 === 0) {
        // Four lifting grips pitched out from the cone between the reflectors.
        const lug = u => at(.393 + u, .553, .746);
        const radial = [Math.cos(a+.393), 0, Math.sin(a+.393)];
        for (const s of [-1, 1]) {
          m.beam(at(.393 + s*.18, .46, .684), lug(s*.17), [0,1,0], .046, .044, steel);
        }
        m.beam(lug(-.196), lug(.196), radial, .049, .053, rubber, 3);
      }
    }
    if (!far) {
      for (const y of [1.067, 1.122]) m.ring(y, y+.009, .161, .161, dark, 4);
    }
    return m.finish();
  }

  // The gates are placed on the same distance samples used by the race judge.
  function markers(track) {
    if(track.plan) return track.plan.runtime.markers;
    const list = [];
    const pairs = Math.round(track.length / 16);
    for (let i = 1; i < pairs; i++) {
      const d = (track.length * i) / pairs;
      for (const side of [-1, 1]) {
        const p = track.path(d, side * track.width);
        const turn = track.path(d - 5).curvature;
        list.push({ ...p, d, side, sign: Math.abs(turn) > 0.0105 && side * turn < 0 && i % 2 === 0 });
      }
    }
    return list;
  }

  // Both renderers can reuse scenery across restarts, but never across layouts.
  function routeKey(track) {
    if(track.plan) return track.plan.verification.signature;
    return track.index + "/" + Number(track.reverse) + "/" + (track.hydro ? "lab" : track.difficulty);
  }

  // Bake the distance to navigable water once, in world space. Measuring
  // from the closest station cuts off loops where inward offsets fold over
  // on a hairpin. The other channels follow the arc of each bank, so the
  // arrow spacing stays uniform even where the two sides differ in length.
  const limitExtent = 512;
  function limitMap(track) {
    const maxWidth = track.waterWidth;
    const radius = maxWidth + 6;
    let extent = track.extent || 0;
    for(const p of track.branchTable??[])extent=Math.max(extent,Math.abs(p.x),Math.abs(p.z));
    // One texel per metre. The second pass adds the B channel to the same
    // image. At a shared mouth retain the larger signed distance to a bank.
    const size = Math.max(limitExtent, 64 * Math.ceil((extent + radius + 1) / 32));
    const distance = new Float32Array(size * size);
    const nearest = new Uint16Array(size * size);
    const data = new Uint8Array(size * size * 4);
    const frequency = arc => TAU * Math.round(arc / 4.6) / arc;
    const scout = {lane:1,edgeId:"M",committed:false,hull:{beam:track.beam}};
    function banks(s,edgeId) {
      if(!track.plan)return [maxWidth,maxWidth];
      const width=track.widthAt(s,edgeId);
      scout.edgeId=edgeId;
      scout.progress=s;
      scout.committed=s>=track.branch.split&&s<=track.branch.merge;
      scout.lane=1;
      const right=SeaRace.routes.waterLimit(track,scout,width);
      scout.lane=-1;
      return [SeaRace.routes.waterLimit(track,scout,width),right];
    }
    function bake(start,span,metres,branch) {
      const count = Math.ceil(metres / 2.4);
      const stations = [];
      const reach=branch?Math.ceil(track.width+9):radius;
      const r2=reach*reach;
      distance.fill(r2);
      let leftArc = 0, rightArc = 0, minZ=size,maxZ=0;
      for (let i = 0; i <= count; i++) {
        const s=start+i*span/count;
        const p=branch?track.routePath("B",s):track.path(s);
        const [leftM,rightM]=banks(s,branch?"B":"M");
        const x = p.x + size / 2 - 0.5;
        const z = p.z + size / 2 - 0.5;
        minZ=Math.min(minZ,z-reach);
        maxZ=Math.max(maxZ,z+reach);
        if(i) {
          const last = stations[i - 1];
          const dx=x-last.x, dz=z-last.z;
          leftArc+=Math.hypot(dx-leftM*p.rx+last.leftM*last.rx,dz-leftM*p.rz+last.leftM*last.rz);
          rightArc+=Math.hypot(dx+rightM*p.rx-last.rightM*last.rx,dz+rightM*p.rz-last.rightM*last.rz);
        }
        if(i===count&&!branch)break;
        stations.push({x,z,fx:p.fx,fz:p.fz,rx:p.rx,rz:p.rz,leftM,rightM,leftArc,rightArc});
        const left=Math.max(0,Math.ceil(x-reach)),right=Math.min(size-1,x+reach);
        const bottom=Math.min(size-1,z+reach);
        for(let j=Math.max(0,Math.ceil(z-reach));j<=bottom;j++){
          const dz2=(z-j)**2;
          for(let k=left,n=j*size+k;k<=right;k++,n++) {
            const d=(x-k)**2+dz2;
            if(d>=distance[n])continue;
            distance[n]=d;
            nearest[n]=i;
          }
        }
      }
      const leftHz=frequency(leftArc),rightHz=frequency(rightArc);
      const end=Math.min(size,Math.ceil(maxZ)+1)*size;
      for(let n=Math.max(0,Math.floor(minZ))*size;n<end;n++) {
        if(distance[n]>=r2)continue;
        const p=stations[nearest[n]],k=n*4;
        const dx=n%size-p.x,dz=Math.floor(n/size)-p.z;
        const left=dx*p.rx+dz*p.rz<0;
        const gap=(left?p.leftM:p.rightM)-Math.sqrt(distance[n]);
        const value=Math.min(255,Math.round((gap+6)*255/12));
        if(value<=data[k])continue;
        data[k]=value;
        if(gap>5)continue;
        const along=dx*p.fx+dz*p.fz;
        const angle=left?(p.leftArc+along)*leftHz:(p.rightArc+along)*rightHz;
        data[k+1]=Math.round(127.5+127.5*Math.cos(angle));
        data[k+2]=Math.round(127.5+127.5*Math.sin(angle));
        data[k+3]=255;
      }
    }
    bake(0,track.length,track.length,false);
    if(track.branch)bake(track.branch.split,track.branch.span,track.branch.length,true);
    return {data,size};
  }

  function limitStrength(track, boat) {
    if (!Number.isFinite(boat.lane)) return 0;
    const staged=track.plan&&Number.isFinite(boat.progress)&&boat.hull;
    const width=staged?track.widthAt(boat.progress,boat.edgeId):track.width;
    const edge=staged?SeaRace.routes.waterLimit(track,boat,width):track.waterWidth;
    const gap=edge-Math.abs(boat.lane);
    // Keep a clear view down the narrow branch, where the coping itself
    // marks the boundary. Highlight it only when the hull is leaving.
    const warn=Math.min(28,Math.max(3,edge-width-2));
    const amount = SeaRace.math.clamp((warn - gap) / Math.min(16,warn*.85));
    return amount * amount * (3 - 2 * amount);
  }

  function limitLight(frame) {
    const time = frame.reduceMotion ? 0 : frame.t;
    return [0.5 + 0.5 * Math.sin(4.2 * time), Math.cos(3 * time), Math.sin(3 * time)];
  }

  function gantry(width, track) {
    const m = new Builder();
    for (const s of [-1, 1]) {
      const x = width * s;
      m.box(x, 0, 0, 2.7, 2.3, 4, dark);
      m.box(x, 4.14, 0, 1.3, 8.05, 1.65, amber);
      m.box(x, 5.08, 0, 0.92, 6.17, 1.71, dark);
      m.box(x, 5.11, 0, 0.27, 5.92, 1.75, white, 5);
      m.box(x, 1.15, 0, 1.88, 0.32, 2.31, white);
      for (const z of [-1, 1]) {
        for (const k of [-1, 1]) {
          m.box(x + k * 1.08, .22, z * 2, .38, 1.71, .24, rubber, 3);
          m.box(x + k * .59, 4.34, z * .86, .087, 6.32, .095, steel, 4);
        }
        for (let j = 0; j < 6; j++)
          m.box(x, 1.82 + j * .97, z * .89, 1.33, .058, .07, steel, 4);
        m.box(x, .62, z * 2.035, 1.8, .26, .12, amber);
        m.box(x, .29, z * 2.035, 1.8, .102, .12, white);
      }
      m.box(x, 9.24, 0, 0.12, 3, 0.12, dark);
      m.box(x + s * 0.66, 10.03, 0, 1.36, 1.02, 0.08, amber, 14);
    }
    m.box(0, 8.21, 0, width * 2 + 1.6, 1.59, 1.6, dark);
    m.box(0, 8.98, 0, width * 2 + 1.6, 0.18, 1.7, amber, 5);
    m.box(0, 7.44, 0, width * 2 + 1.5, 0.14, 1.68, white, 5);
    for (let i = 0; i < 16; i++) {
      const w = width / 8;
      if (i > 5 && i < 10) continue;
      for (let j = 0; j < 4; j++) {
        const x = -width + (i + 0.5) * w;
        m.box(x, 7.72 + 0.328 * j, 0, w, 0.328, 1.65, (i + j) % 2 === 0 ? white : dark, 0);
      }
    }
    for (const s of [-1, 1]) {
      m.box(0, 7.3, s * .69, width * 2, .17, .18, steel, 4);
      for (let i = -7; i <= 7; i++) {
        const x = i * width / 8;
        m.box(x, 9.09, s * .65, .115, .45, .123, steel, 4);
        m.box(x, 9.34, s * .65, .24, .12, .18, i%2 ? amber : white, 5);
      }
    }
    m.box(0, 8.22, 0, width * 0.49, 1.33, 1.68, dark);
    const base = m.finish();
    return track && SeaRace.coasts ? SeaRace.coasts.gate(track, base, width) : base;
  }

  function lamp() {
    const m = new Builder();
    m.box(0, 0, 0, 1.36, .72, .19, steel, 4);
    m.box(0, 0, -.1, 1.28, .64, .1, rubber, 3);
    m.box(0, .34, -.19, 1.39, .061, .31, dark);
    for (const x of [-.4,0,.4]) m.box(x, 0, -.155, .36, .51, .053, [-1,0,0], 5);
    return m.finish();
  }

  const signFoot = .72;
  // Two successive 60/40 averages over half-steps keep the same response
  // delay while suppressing the double kick from a short passing wake.
  const signWeights = [.36, .48, .16];

  function sign() {
    const m = new Builder();
    // Twin floating feet and a through-bolted, double-sided sign. The
    // arrows remain high contrast in fog even with the lamps turned down.
    for (const s of [-1, 1]) {
      const x = s * signFoot;
      m.ring(-.49, .03, .23, .365, rubber, 3, x, 12);
      m.ring(.03, .24, .365, .35, amber, 2, x, 12);
      m.ring(.24, .315, .35, .317, white, 2, x, 12);
      m.ring(.315, .38, .317, .16, dark, 2, x, 12);
      m.box(x, .9, 0, .165, 1.24, .18, steel, 4);
      for (let i = 0; i < 3; i++)
        m.box(x, .59 + .29 * i, 0, .184, .14, .2, amber);
      m.box(x, 1.346, 0, .34, .18, .24, dark);
      m.box(2.218*s, 2.42, 0, .122, 1.97, .233, steel, 4);
      m.box(0, 2.42+s*.966, 0, 4.39, .116, .233, steel, 4);
      m.box(0, 2.42+s*.878, 0, 4.37, .052, .20, reflector, 5);
      for (const dy of [-.78, .78])
        m.box(2.208*s, 2.42+dy, 0, .082, .082, .258, white, 4);
      m.box(2.209*s, 2.42, 0, .13, .52, .254, amber, 5);
    }
    m.box(0, .39, 0, 1.78, .16, .238, rubber, 3);
    m.box(0, 2.42, 0, 4.37, 1.86, .164, dark, 3);
    for (const z of [-.104, .104]) {
      for (const x of [-1.34, 0, 1.34]) {
        for (const s of [-1, 1]) {
          const y = 2.42 + s * .765;
          const strip = (a, b, depth, color) => {
            const corners = [[x+a,y,depth],[x+b,y,depth],
              [x+b+.691,2.42,depth],[x+a+.691,2.42,depth]];
            if (s*z > 0) corners.reverse();
            m.quad(...corners, color, 5);
          };
          strip(-.705, .023, z, [1,.47,.012]);
          strip(.023, .109, z, white);
        }
      }
    }
    return m.finish();
  }
  // Twin turquoise pylons leave an unobstructed line through the opening.
  // The lightning vane is visible from both sides in a moving replay camera.
  function chargePylon() {
    const m = new Builder();
    const shell = [
      [-0.53, 0.2, dark],
      [0.02, 0.37, cyan],
      [0.12, 0.39, white],
      [0.23, 0.33, dark],
      [0.38, 0.22, cyan],
      [0.44, 0.19, white],
      [0.46, 0.079, dark],
    ];
    for (let i = 1; i < shell.length; i++) {
      const [y0, r0] = shell[i - 1],
        [y, r, c] = shell[i];
      m.ring(y0, y, r0, r, c, c === cyan ? 5 : 2);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4;
      m.box(Math.cos(a)*.133, .49, Math.sin(a)*.133, .066, .18, .066, steel, 4);
    }
    for (const y of [.65, 1.41, 2.24]) m.ring(y, y+.061, .092, .089, steel, 4);
    m.ring(0.46, 2.4, 0.064, 0.043, dark);
    m.ring(0.72, 2.21, 0.074, 0.064, [0.02, 0.94, 0.98], 5);
    m.ring(2.28, 2.46, 0.099, 0.063, white, 5);
    m.ring(2.46, 2.53, 0.063, 0.001, cyan, 5);
    return m.finish();
  }
  function lightning() {
    const m = new Builder();
    const gold = [1, 0.72, 0.045],
      aqua = [0.035, 0.85, 1];
    for (const z of [-0.018, 0.018]) {
      m.quad([0.05, 0.72, z], [0.39, 0.72, z], [-0.02, -0.102, z], [-0.41, -0.102, z], gold, 5);
      m.quad([-0.08, 0.102, z], [0.42, 0.102, z], [-0.23, -0.76, z], [-0.13, -0.23, z], gold, 5);
      for (const s of [-1, 1]) {
        const x = s * 0.86;
        m.quad(
          [x, 0.07, z],
          [x + s * 0.45, 0.45, z],
          [x + s * 0.23, 0.45, z],
          [x - s * 0.22, 0.07, z],
          aqua,
          5,
        );
        m.quad(
          [x, -0.07, z],
          [x + s * 0.45, -0.45, z],
          [x + s * 0.23, -0.45, z],
          [x - s * 0.22, -0.07, z],
          aqua,
          5,
        );
      }
    }
    return m.finish();
  }

  // A double pennant over the boat to pass. Use world geometry so land,
  // spray and the start gantry can actually occlude the marker.
  function passMarker() {
    const m = new Builder();
    for (const sign of [-1, 1]) {
      const arm = (w, h, width, y, z, color, mat) =>
        m.quad(
          [0, y, z],
          [sign * w, y + h, z],
          [sign * w, y + h + width, z],
          [0, y + width, z],
          color,
          mat,
        );
      arm(0.48, 0.255, 0.235, -0.04, 0, dark, 2);
      arm(0.42, 0.225, 0.134, 0.02, 0.018, [1, 0.042, 0.022], 5);
      arm(0.48, 0.255, 0.222, 0.21, 0, dark, 2);
      arm(0.42, 0.225, 0.1, 0.27, 0.018, white, 5);
    }
    return m.finish();
  }
  function placeSign(frame, p, mesh, sample) {
    const { side, yaw, rx, rz } = p;
    const angle = side === 1 ? yaw : yaw + Math.PI;
    const x = p.x + side * rx * 1.9, z = p.z + side * rz * 1.9;
    const c = Math.cos(angle), s = Math.sin(angle);
    const wave = frame.water ?? frame.weather.wave;
    let rise = 0, bank = 0, trim = 0;
    // Sample both feet together, oldest first. This reuses the wave field's
    // cached phase and leaves it at display time for the next course object.
    for (let i = frame.reduceMotion ? 0 : signWeights.length - 1; i >= 0; i--) {
      const t = frame.t - i * .09;
      for (let dir = -1; dir <= 1; dir += 2) {
        const u = x + dir * signFoot * c, v = z - dir * signFoot * s;
        SeaRace.water.defaultSample(u, v, t, wave, sample);
        if (i === 0) rise += sample.height * .5;
        if (frame.reduceMotion) continue;
        bank += dir * signWeights[i] * sample.height / (2 * signFoot);
        trim -= .5 * signWeights[i] * (sample.dx * s + sample.dz * c);
      }
    }
    // Amplify small differences between the two floats, but keep the
    // arrows legible even when a steep wake crosses just one foot.
    const roll = .32 * Math.tanh(5 * bank);
    const pitch = .25 * Math.tanh(5 * trim);
    return { mesh, waterline: rise, model: SeaRace.math.transform(x, rise, z, angle, roll, pitch) };
  }

  // Both renderers must display each gate at the same instant, on exactly the
  // same side of the channel. The meshes can live on a GPU or in CPU memory.
  function place(frame, camera, scene, props, list) {
    const { transform } = SeaRace.math;
    const waveHeight = SeaRace.weather.height;
    const { t, weather, racers, countdown } = frame;
    const w = frame.water ?? weather.wave;
    const sample = {};
    const { markers, arch, start } = scene;
    const near = (p, r) => (p.x - camera.eye[0]) ** 2 + (p.z - camera.eye[2]) ** 2 < r * r;
    // At a tight field of view, small objects stay legible from further away.
    // Keep full geometry for photographs and use the same choice in the mirror.
    const detail = frame.quality === "lite" ? 9 : frame.quality === "low" ? 12 :
      frame.quality === "medium" ? 15 : frame.quality === "ultra" ? 21 : 18;
    const range = detail / Math.max(.22, Math.tan((camera.fov || 1) * .5));
    const distant = (x, y, z, r) => !frame.capture &&
      (x-camera.eye[0])**2 + (y-camera.eye[1])**2 + (z-camera.eye[2])**2 > r*r;
    const target = racers[frame.passTarget];
    if (target && target.id && target.finishTime === null && near(target, 84)) {
      const dx = camera.eye[0] - target.x,
        dz = camera.eye[2] - target.z;
      const scale = Math.max(0.68, Math.hypot(dx, dz) * 0.039);
      const hull = SeaRace.weather.pose(target, t, w);
      const bob = frame.reduceMotion ? 0 : 0.055 * Math.sin(t * 5);
      const model = transform(target.x, hull.y + 2.35 + bob, target.z, Math.atan2(dx, dz));
      for (let j = 0; j < 12; j++) model[j] *= scale;
      list.push({ mesh: props.passMarker, model });
    }
    if (frame.track.sprint) {
      const finish=frame.track.path(frame.track.finishDistance);
      if(near(finish,230)) list.push({mesh:arch,model:transform(finish.x,0,finish.z,finish.yaw)});
    }
    if (near(start, 228)) {
      const { x, z, yaw, fx, fz, rx, rz } = start;
      list.push({ mesh: arch, model: transform(x, 0, z, yaw) });
      for (let i = 0; i < 3; i++) {
        const side = (i - 1) * 1.95;
        const paint =
          countdown <= 0
            ? [0.1, 1, 0.68]
            : countdown <= 3 - i
              ? [1, 0.045, 0.02]
              : [0.052, 0.07, 0.092];
        list.push({
          mesh: props.lamp,
          model: transform(x + side * rx - fx * 0.88, 8.2, z + side * rz - fz * 0.88, yaw),
          paint,
        });
      }
    }
    for (let i = 0; i < markers.length; ++i) {
      const p = markers[i];
      if (!near(p, 135)) continue;
      const buoy = frame.buoys?.[i];
      const { x, z } = buoy ?? p;
      const floating = buoy?.floating && Number.isFinite(buoy.hullY);
      if (!floating) {
        if (frame.water) frame.water.sample(x, z, t, sample);
        else SeaRace.water.defaultSample(x, z, t, w, sample);
      }
      const y = floating ? buoy.hullY : sample.height;
      list.push({
        mesh: props.buoyFar && distant(x, y+.5, z, range) ? props.buoyFar : props.buoy, waterline: y,
        model: transform(
          x,
          y - 0.05,
          z,
          0,
          floating ? buoy.bank : Math.atan(sample.dx),
          floating ? buoy.trim : -Math.atan(sample.dz),
        ),
      });
      if (p.sign) list.push(placeSign(frame, p, props.sign, sample));
    }
    const hazards = frame.track.hazards;
    if (hazards && hazards.path === frame.track.path) {
      for (const p of hazards.fixed) {
        // Gauge pylons and their sliding indicators have one scenery owner.
        if (p.kind!=="gauge"&&near(p, 200)) list.push({mesh:props[p.kind],model:transform(p.x,p.y??0,p.z,p.yaw)});
      }
      for (const q of frame.cargo ?? frame.water?.cargo ?? hazards.cargo) {
        if (!near(q,140)) continue;
        if (frame.water) frame.water.sample(q.x,q.z,t,sample);
        else SeaRace.water.defaultSample(q.x,q.z,t,w,sample);
        list.push({mesh:props.cargo,waterline:sample.height,model:transform(q.x,sample.height,q.z,0,
          Math.atan(sample.dx),-Math.atan(sample.dz))});
      }
    }
    for (const ramp of frame.water?.route?.decks ?? frame.track.ramps ?? []) {
      if (ramp.hidden || !near(ramp, 198)) continue;
      const y = SeaRace.ramps.seaLevel(ramp, t, w);
      const model = transform(ramp.x, y, ramp.z, ramp.yaw,
        SeaRace.ramps.roll(ramp, t, frame.water), SeaRace.ramps.pitch(ramp, t, frame.water));
      for (let k = 4; k < 7; k++) model[k] *= ramp.heightScale ?? 1;
      const mesh = props.rampFar && distant(ramp.x, y+1, ramp.z, range*2.65) ? props.rampFar : props.ramp;
      list.push({ mesh, waterline: y - SeaRace.ramps.defaults.freeboard, model });
    }
    for (const gate of frame.gates || []) {
      const ahead = gate.distance - racers[frame.follow ?? 0].progress;
      if (ahead < -9 || ahead > 185 || !near(gate, 140)) continue;
      const { x, z, rx, rz, yaw } = gate;
      for (const s of [-1, 1]) {
        const d = s * SeaRace.challenges.halfWidth;
        const gx = x + d * rx,
          gz = z + d * rz;
        if (frame.water) frame.water.sample(gx, gz, t, sample);
        else SeaRace.water.defaultSample(gx, gz, t, w, sample);
        const roll = Math.atan(-rx * sample.dx - rz * sample.dz);
        const pitch = -Math.atan(rz * sample.dx - rx * sample.dz);
        list.push({
          mesh: props.chargePylon, waterline: sample.height,
          model: transform(gx, sample.height, gz, yaw, roll, pitch),
        });
      }
      if (ahead > 1.3) {
        const y = 2.74 + waveHeight(x, z, t, w) * 0.35 + 0.12 * Math.sin(3 * t);
        list.push({
          mesh: props.lightning,
          model: transform(x, y, z, yaw + 0.21 * Math.sin(t * 2.7)),
        });
      }
    }
  }
  return {
    ...SeaRace.hazardMeshes,
    routeKey,
    limitExtent,
    limitMap,
    limitStrength,
    limitLight,
    ramp: () => SeaRace.buildRamp(Builder),
    rampFar: () => SeaRace.buildRamp(Builder, true),
    place,
    markers,
    buoy: () => buoy(false),
    buoyFar: () => buoy(true),
    gantry,
    lamp,
    sign,
    chargePylon,
    lightning,
    passMarker,
  };
})();
