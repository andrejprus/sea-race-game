(() => {
  "use strict";

  const { register, M, TAU, sin, cos, PI, span, along, episode } = SeaRace.monumentKit;
  const concrete = 0xb9ad97, concreteDark = 0x726f65, barrier = 0xdcd6c8;
  const iron = 0x474f50, ochre = 0xe89939, washed = 0x627974;

  function viaduct(m, evaluate, spans) {
    // All strips follow the same road, including the guard rails on bends.
    const n = m.n(7, 4, 2) * spans, points = span(n, evaluate);
    const strip = (across, rise) => points.map(([x, y, z], i) => {
      const a = points[i - 1] || points[i], b = points[i + 1] || points[i];
      const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
      return [x + cos(yaw) * across, y + rise, z - sin(yaw) * across];
    });
    m.girder(strip(0, -1.6), 7.4, 2.5, concreteDark, M.rock);
    m.girder(strip(0, -.45), 10.3, .9, concrete);
    if (m.mid) m.girder(strip(0, .04), 9, .13, 0x44484a, M.rock);
    for (const sign of [-1, 1]) {
      m.girder(strip(4.93 * sign, .52), .56, 1.07, barrier);
      if (m.near) m.girder(strip(sign * 4.12, .13), .17, .05, 0xffecbd);
    }
    if (m.near) {
      const marks = strip(0, .15);
      for (let i = 0; i < n; i += 2) m.girder([marks[i], marks[i + 1]], .23, .05, 0xffe6b2);
    }
    for (let i = 0; i <= spans; i++) {
      const u = i / spans, [x, h, z] = evaluate(u);
      const a = evaluate(u - .001), b = evaluate(u + .001);
      const p = m.at(x, 0, z, Math.atan2(b[0] - a[0], b[2] - a[2]));
      p.post(0, 0, -4, h - 2.6, 1.49, concrete, M.rock);
      p.box(0, h - 3.8, 0, 7.2, 2.1, 3.45, concrete, M.rock);
      p.post(0, 0, -3, 1.4, 1.78, washed, M.rock);
      if (m.mid) {
        for (const s of [-1, 1]) p.girder([[0, h - 7, 0], [s * 2.9, h - 4.15, 0]], 1.4, 2.3, concrete);
        p.post(0, 0, 1.4, 1.72, 1.57, 0x8e7560, M.rock);
      }
    }
  }

  function bus(p) {
    // A flooded express bus hung up on the broken nose of the ramp.
    const cab = [[-4.9, 2.9, 0], [5.8, -.75, 0]];
    const layer = (rise, h, w, color, mat) => p.girder(
      cab.map(([x, y, z]) => [x, y + rise, z]), w, h, color, mat,
    );
    layer(0, 1.47, 2.7, 0xd87033, M.paint);
    layer(1.11, 1.17, 2.66, 0x213c4a, M.glass);
    layer(1.93, .57, 2.9, 0xf3dbac, M.paint);
    if (!p.mid) return;
    layer(-.46, .22, 2.8, 0xf4d8ac, M.paint);
    for (const i of [0, .2, .4, .6, .8, 1]) {
      const [x, y] = along(...cab, i);
      p.box(x, y + 1.09, 0, .18, 1.26, 2.71, 0xedb173, M.paint);
    }
    for (const i of [.21, .82]) {
      const [x, y] = along(...cab, i);
      p.line([x, y - .68, -1.44], [x, y - .68, 1.44], .58, 0x292d31, M.matte);
      if (p.near) p.line([x, y - .68, -1.46], [x, y - .68, 1.46], .27, concreteDark);
    }
  }

  function delta(m) {
    const first = t => {
      const a = .72 + 3.28 * t;
      return [5 + 35 * cos(a), 5 + t * 9, 1 + sin(a) * 35];
    };
    const second = t => {
      const a = 1.1 + 4.71 * t;
      return [-12 + 25 * cos(a), 21 + t * 8, 3 + sin(a) * 25];
    };
    viaduct(m, first, 6);
    viaduct(m, second, 7);
    viaduct(m, t => [-41 + t * 78, 16 + t * 3, 13 - t * 16], 4);
    bus(m.at(38.1, 18.2, -3, .2));
    // The flyover disappears into a flooded hub with a cut-away lift shaft.
    const hub = m.at(28, 0, -18, -.35);
    hub.box(0, 14, 0, 17, 34, 13, concrete, M.rock);
    hub.box(-6, 17, 6, 4.6, 38, 6, 0x7d8c86, M.rock);
    hub.box(0, 30, 0, 18, 2.6, 13.9, washed, M.paint);
    hub.post(-6, 6, 36, 38, .36, 0x9b3c2b, M.paint);
    if (m.mid) {
      for (const side of [0, PI]) {
        const f = hub.at(0, 0, 0, side);
        f.panes(0, 2.3, 6.56, 16.5, 26, 5, 7);
        f.box(0, .16, 6.55, 17, 2.8, .22, washed, M.paint);
      }
      hub.panes(-6, 4, 9.05, 3, 31, 1, 9, 0x33474a);
      // On the crest of the upper ramp, visible above the lower decks.
      const gantry = m.at(...second(.255), -2.3);
      for (const s of [-1, 1]) gantry.post(s * 5, 0, 0, 7.7, .19, iron, M.metal);
      gantry.box(0, 7, 0, 11, 2, .46, 0x296863, M.paint);
      for (const x of [-3.6, 3.6]) {
        gantry.box(x, 4.2, 0, 1.78, 4.05, .89, iron, M.metal);
        for (const y of [2.91, 4.19, 5.47])
          gantry.rod([x,y,-.55],[x,y,.55],.57,.57,0x1e2c34,M.glass,7,true);
      }
      for (const s of [-1,1]) {
        gantry.pivot(0,0,0,episode(1,(u,p,t,w)=>[0,0,0,0,0,s*.65*w]),lamps=>{
          for (const x of [-3.6,3.6]) lamps.rod([x,2.91,-.08],[x,2.91,.08],.54,.54,0x38ff9f,M.light,7,true);
          for (const x of [-4.7,4.7]) lamps.box(x,7,0,1.49,.84,.16,0xff9635,M.light);
        });
      }
      if (m.near) for (const x of [-3, 0, 3]) {
        gantry.box(x, 7, .26, .21, 1.3, .09, barrier);
        gantry.tri([x, 7.78, .35], [x - .62, 7.07, .35], [x + .62, 7.07, .35], barrier);
      }
    }
  }

  const frost = 0xf2fbfd, blue = 0x3288b4, glacier = 0x84cfe4;
  function ice(m) {
    // Two unequal tilted masses carve a diagonal rift all the way through.
    // The lower skirts intersect the water even at the trough of a swell.
    const left = [
      [-7, 14, 0x19587c, -25, 1, 1.24], [6, 15, blue, -24, 1, 1.32],
      [19, 15, glacier, -21, -2, 1.14], [43, 15, 0xbce9f8, -14, 0, 1.02],
      [56, 13, 0xc3ebf2, -7, 1, .94], [59, 11, frost, -6, 1, .83],
    ];
    const right = [
      [-8, 16, 0x165578, 24, 0, 1.25], [11, 14, 0x55abcf, 25, 0, 1.33],
      [37, 12, 0xa2dbef, 27, 1, 1.17], [46, 10, 0xd1e8f4, 28, -2, 1.1],
      [47, 8, frost, 28, -2, 1.14],
    ];
    for (const [mass, phase] of [[left, .05], [right, -.1]]) {
      m.turn(mass.slice(0, -1), m.n(11, 9, 7), M.ice, false, true, phase);
      const [h, r, , x, z, depth] = mass.at(-1);
      m.turn([[h - 4.5, r + 2.4, 0xc4e4ec, x - 1, z, depth], [h, r, frost, x, z, depth]],
        m.n(11, 9, 7), M.snow, false, true, phase);
    }
    for (const sign of [-1, 1]) {
      // Strata frame the two faces without gluing a flat wall over the gap.
      const face = m.at(0, 0, 0, sign === 1 ? 0 : PI);
      const lip = [[-14, -2, 12], [-12, 12, 11], [-8, 26, 10], [-4, 39, 9], [1, 52, 6]]
        .map(([x, y, z]) => [x * sign, y, z]);
      face.tube(lip, 2.4, 0x50cbdc, M.ice);
      const lip2 = lip.slice(0, 4).map(([x, y, z]) => [x + 26*sign, y, z]);
      face.tube(lip2, 1.7, 0xa2ebef, M.ice);
      if (m.mid) {
        face.tube(lip.map(([x, y, z]) => [x, y, z + 2.27]), .37, 0xe3ffff, M.ice);
        const shelf = [[-22, 39, 3], [-14, 38, 12], [-6, 37, 13.7], [-.5, 37.2, 8.5]]
          .map(([x, y, z]) => [sign*x, y, z]);
        face.tube(shelf, 1.86, 0xc1ebf8, M.snow, 6);
        for (let j = 0; j < m.n(15, 7, 0); j++) {
          const t = 3 * j / m.n(15, 7, 1), a = .6 + .92 * sin(t * 19)**2;
          const [x, y, z] = along(shelf[Math.floor(t)], shelf[Math.floor(t)+1], t%1);
          face.post(x, z+.85, y-1-a*5, y, .09, 0x94d8ed, M.ice, a * .72, 5);
        }
      }
    }
    // A walk-through, scalloped blue window in front of the projecting keel.
    const ridge = span(m.n(14, 9, 6), t => [16*cos(PI*t), -3+21*sin(PI*t),
      17+1.6*cos(PI*t), .9+.25*cos(5*PI*t), 1.2]);
    m.tube(ridge, 4.8, 0x7bd3de, M.ice, m.n(7, 6, 4), [0, 0, 1]);
    const rear = ridge.map(([x,y,z]) => [x+1, y+1.4, z-33]);
    m.tube(rear, 4.1, glacier, M.ice, m.n(7,6,4), [0,0,1]);
    for (const sign of [-1,1]) {
      const facing = (t, z) => [sign*12*cos(t*PI*.5), 14.4*sin(t*PI*.5), z];
      m.sheet(span(6,t=>facing(t,17)), span(6,t=>facing(t,-16)), 0x5092b1, M.ice);
      const crown = (t,z) => [sign*17*cos(t*PI*.5), 21*sin(t*PI*.5), z];
      m.sheet(span(6,t=>crown(t,17)), span(6,t=>crown(t,-16)), 0x91cfde, M.ice);
    }
    if (m.near) {
      for (let i = 1; i < ridge.length - 1; i++) {
        const [x, y, z] = ridge[i];
        m.post(x, z + 3.5, y - 6 - 1.4*sin(i*3), y + 1, .05, 0xb4ffff, M.ice, .78, 5);
      }
    }
    if(m.mid){
      // The crack creeps up the face; the lower slab then calves clear of
      // the right-hand lip. Neither motion changes the collision opening.
      for (const s of [-1,1]) {
        m.pivot(0,0,0,episode(1,u=>[0,0,0,0,0,0,.05+.95*u]),fissure=>{
          fissure.tube([[17,0,17*s],[23,11,19*s],[20,15,18*s],[30,25,17*s],
            [24,31,16*s],[31,39,13*s]],.77,0x197eaf,M.ice,5);
        });
      }
      m.pivot(26,12,16,episode(2,(u,p)=>[.29*u,.36*u,.12*u,1.6*u,-12*u,5.1*u]),slab=>{
        slab.turn([[-5,4.6,blue],[0,6.19,glacier],[4,5.43,0xcfecf9,1],[5,4.7,frost,1]],7,M.ice,false);
      });
    }
  }

  function fern(p, r) {
    const leaves = p.n(9, 6, 4);
    for (let j = 0; j < leaves; j++) {
      const m = p.at(0, 0, 0, j * TAU / leaves);
      const h = r * (.41 + .24 * cos(j*2.7)), w = r * (p.near ? .15 : .24);
      const color = j % 2 ? 0x76a848 : 0x4a862f;
      const tip = [0, h * .62, r], center = [0, h, r * .47], foot = [0, 0, 0];
      for (const s of [-1, 1]) {
        const edge = [s * w, h*.81, r*.52];
        m.tri(foot, center, edge, color, M.leaf);
        m.tri(edge, center, tip, color, M.leaf);
        if (p.near) for (let i = 1; i < 5; i++) {
          const a = along(center, tip, (i - 1) / 5), b = along(center, tip, i / 5);
          m.tri(a, [s*w*(1.3-.14*i), a[1]-.1*r, b[2]+.12*r], b, 0x94bb4b, M.leaf);
        }
      }
    }
  }

  function mangrove(m) {
    for (let i = 0; i < 3; i++) {
      const cx = (i - 1)*12, rc = [16, 18, 14][i], h = [15, 21.3, 17][i];
      const knot = t => [
        cx + rc*cos(PI*t) + 1.6*sin(t*TAU),
        -3 + (h + 3)*sin(PI*t),
        2 + 5.8*cos(2*PI*t + i*2.1) + 2.8*sin(PI*t),
      ];
      const root = span(m.n(34, 21, 10), t => [...knot(t), 1 + .26*cos(4*PI*t + i)]);
      m.tube(root, 2.1, [0x603e26, 0x774827, 0x56391e][i], M.wood, m.n(9, 7, 5), [0, 0, 1]);
      if (m.mid) {
        const vine = span(m.n(35, 18, 10), t => {
          const [x, y, z] = knot(t);
          const scale = 2.03 + .49*cos(4*PI*t + i), a = 6*PI*t;
          return [x + scale*cos(PI*t)*sin(a), y + scale*sin(PI*t)*sin(a), z + scale*cos(a)];
        });
        m.tube(vine, .46, 0x8a682e, M.wood);
      }
      for (const t of [.22, .39, .62, .76]) {
        const [x, y, z] = knot(t);
        const size = i === 1 ? 3.9 : 5.2;
        fern(m.at(x, y + 1.31, z), size);
        if (m.mid) {
          const k = x*4, h1 = y * (.23 + .23 * cos(k));
          m.tube([[x, y, z], [x + .5, y*.7, z], [x + 1, h1 + 1, z, .5], [x + .45, h1, z, .25]],
            .38, 0x49652c, M.leaf);
          if (m.near) m.line([x + .45, h1, z], [x + .71, -.2, z], .075, 0xbcdcd7, M.falls, .035);
        }
      }
      for (const sign of [-1, 1]) {
        const [x, y, z] = knot(sign < 0 ? .83 : .17);
        for (const side of [-1, 1]) m.tube([[x, y, z], [x + 2*sign, 4.6, z + side * 4.2],
          [x + 1.7*sign, -2, z + side * 9, .65]], 1.17, 0x644428, M.wood, 5);
      }
    }
    // The highest foliage is a single notched crown above the middle span.
    const top = m.at(0, 22.8, 7.72);
    top.oval(0, .14, 0, 2.56, 1.06, 1.74, 0x4e862f, M.leaf);
    if(m.mid)for(const s of [-1,1]){
      m.tube([[19*s,-2,7],[17*s,6,9],[17*s-2,8.35,10],
        [17*s-.59,9.23,11.2],[17*s+.82,9.29,12.4],[17*s+2.23,8.49,13.6,.33]],.61,0x705238,M.wood);
      m.pivot(17*s,9,10,episode(1,u=>[s*u*.48,0,s*.17*u,s*5.9*u,11.1*u,6*u]),flock=>{
        for(let i=0;i<4;i++){
          const bird=flock.at(i*1.41-2,sin(i),1.2*i,.24*i);
          bird.oval(0,0,0,.39,.38,1.14,frost,M.paint,6);
          bird.line([0,.27,.87],[0,.24,1.74],.22,ochre,M.paint,.04);
          for(const d of [-1,1])bird.tri([0,.2,.3],[0,0,-.8],[d*1.76,.81,-.4],frost,M.fabric);
        }
      });
    }
  }

  function industrial(m) {
    const navy = 0x194665, blue = 0x356e93, yellow = 0xffa634;
    for (const sign of [-1, 1]) {
      const x = sign * 29;
      m.box(x, .12, 0, 10, 5.4, 28, 0x71777c, M.rock);
      m.box(x, 3.2, 0, 7, 1.21, 24, navy, M.metal);
      for (const s of [-1, 1]) {
        m.girder([[x, 3.7, s * 10], [sign * 24, 40, s * 3.7]], 3.6, 4.1, blue);
        m.girder([[x, 19, s * 7], [sign * 18, 40, s * 4.1]], 1.36, 1.75, navy);
        if (m.mid) {
          m.line([x, 4.7, s * 10], [sign * 24, 39.9, -s * 3.7], .38, 0x678094);
          m.box(x, 2.61, 11.6 * s, 9, .61, 2, yellow, M.paint);
        }
      }
      m.box(sign * 24, 46, 0, 3, 18, 10, blue, M.paint);
      for (const z of [-3.6, 3.6]) m.line([sign * 24, 54, z], [sign * 46, 44, z], .22, iron);
      m.post(sign * 24, 0, 55, 56, .42, 0xff7650, M.light);
    }
    for (const z of [-4, 4]) {
      for (const y of [39.6, 44]) m.box(0, y, z, 93, 1.42, 1.45, navy, M.paint);
      for (let i = 0; i < 20; i++) {
        m.girder([[-46 + i * 4.6, i % 2 ? 44 : 39.6, z],
          [-41.4 + i * 4.6, i % 2 ? 39.6 : 44, z]], .8, .79, blue);
      }
      if (m.near) {
        m.box(0, 45.7, z + .59, 92, .16, .16, 0xf6d368, M.paint);
        for (let i = -45; i <= 45; i += 3) m.box(i, 45, z + .59, .12, 1.41, .12, 0xf6d368);
      }
    }
    m.box(0, 40.1, 0, 91, .77, 8, 0x2d4661, M.metal);
    const cab = m.at(8, 0, 0);
    cab.box(0, 42.8, 0, 12, 5.8, 11, 0xe87724, M.paint);
    cab.box(0, 46.6, 0, 7.2, 2, 8.3, yellow, M.paint);
    cab.box(-4, 38.3, 4.8, 4, 4.38, 3.97, yellow, M.paint);
    cab.panes(-4, 37.4, 6.85, 3.81, 2.86, 2, 1);
    // This display hoist stays entirely in the bank reservation. The
    // separately controlled overhead gate owns access to the side channel.
    cab.pivot(0,40,0,episode(1,u=>[0,0,0,0,0,0,1-14*u/21]),lines=>{
      for(const x of [-3.4,3.4])for(const z of [-2,2])
        lines.line([x,0,z],[x,-21,z],.165,0x36393f);
    });
    cab.pivot(0,0,0,episode(1,u=>[0,0,0,0,14*u]),load=>{
      if(load.mid)for(const x of [-3.4,3.4])for(const z of [-2,2])
        load.post(x,z,18.5,20.1,.49,iron,M.metal);
      load.box(0,18.79,0,11.6,1,5.8,yellow,M.paint);
      load.box(0,15.62,0,11,5.4,5.04,0xc66338,M.paint);
      if(load.mid)for(const s of [-1,1]) {
        for(let i=-5;i<=5;i++)load.box(i,15.62,s*2.56,.26,4.9,.2,0x9f4d2d,M.paint);
        if(load.near)for(let i=-5;i<=5;i++)
          load.girder([[i-.41,18.35,s*2.93],[i+.28,19.24,s*2.93]],.39,.09,0x262d30);
      }
    });
  }

  function caldera(m) {
    const basalt = 0x40353a, ironstone = 0x251d24, lit = 0xe63c17;
    // A pointed nave of columnar basalt, lit in the joints from below.
    for (let j = 0; j < 5; j++) {
      const z = j * 10 - 19, width = 25 + j * 2.4, h = 75 - j * 6.5;
      m.turn([[h-7, 3.91, ironstone, 0, z], [h+2.9, 4.1, basalt, 0, z],
        [h+4.9, 2.8, basalt, 0, z]], 6, M.rock, false);
      for (const sign of [-1, 1]) {
        const foot = sign*width;
        const path = [[foot, -5, z, 1.23], [foot, 16, z], [foot*.94, h*.54, z],
          [foot*.76, h*.74, z, .84], [foot*.51, h*.87, z, .77], [0, h, z, .72]];
        m.tube(path, 5.8, j % 2 ? 0x55403a : basalt, M.rock, m.n(7, 6, 5), [0, 0, 1]);
        if (m.mid) {
          const vein = path.map(([x, y, k]) => [x * .88, y - 2.4, k + 3.1]);
          m.tube(vein, .46, lit, M.lava, 5);
          m.tube(path.map(([x, y, k]) => [x * 1.052, y, k + 4.1]), 1.6, ironstone, M.rock, 5);
        }
      }
    }
    for (const s of [-1, 1]) {
      const count = m.n(13, 8, 4);
      for (let j = 0; j <= count; j++) {
        const t = j / count, x = s * (37 + 8*cos(PI*t)), z = 23 - 48*t;
        const h = 17 + 27*t + 8*sin(t*16);
        const r = 3.2 + 8/count;
        m.post(x, z, -6, h, r, 0x443336, M.rock, r*.86, 5);
        if (m.near) m.post(x, z, h, h + .33, r*.83, lit, M.lava, r*.79, 5);
      }
      // Copper-red mineral flows flank the pool, never crossing the nave.
      const stream = [[s*32, 37, 17], [s*33, 29, 21], [s*31, 14, 25], [s*28, 3, 31],
        [s*22, 1.4, 33], [s*20, -.7, 36]];
      m.tube(stream, 3.55, 0x7b2c20, M.rock, 6);
      m.tube(stream.map(([x, y, z]) => [x, y + .74, z + 2.36]), 1.75, 0xf75d21, M.lava, 5);
      if(m.mid){
        m.pivot(s*22,0,34,episode(1,(u,p)=>[0,0,0,0,13*sin(PI*p)-4,0]),gas=>{
          gas.oval(0,0,0,3.36,3.47,3.23,0xff842c,M.lava);
          gas.oval(3,1,2,1.22,1.39,1.2,0xffcd6b,M.lava);
        });
        m.pivot(0,0,0,episode(2,u=>[0,0,0,0,0,3.5*u]),crust=>{
          crust.tube(stream.map(([x,y,z])=>[x,y+1,z+.61]),2.31,0x393033,M.rock,5);
        });
      }
    }
    m.post(0, -19, 69, 82, 5.2, 0x584247, M.rock, 2.9, 6);
    m.post(0, -19, 80.4, 81.38, 3.35, lit, M.lava, 3.1, 6);
    // The suspended rose sits within the rear rib, open to the sky beyond.
    const rose = m.at(0, 44, -15.6);
    rose.ring(0, 0, 0, 13.7, 13.7, 1.76, ironstone, M.rock);
    rose.ring(0, 0, .8, 12.5, 12.5, .61, lit, M.lava);
    if (m.mid) for (let i = 0; i < 8; i++) {
      const a = TAU * i / 8;
      rose.ring(6.6*cos(a), 6.6*sin(a), 0, 4.5, 4.5, .78, basalt, M.rock, false, 9);
      rose.line([11*cos(a), 11*sin(a), 0], [13.5*cos(a), 13.5*sin(a), 0], .83, ironstone, M.rock);
    }
    for (const s of [-1, 1]) rose.line([s*13, 0, 0], [s*22, 0, -3], 1.8, basalt, M.rock);
  }

  register({ delta, ice, mangrove, industrial, caldera });
})();
