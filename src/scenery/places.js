(() => {
  "use strict";
  const game = globalThis.SeaRace;
  const kit = game.sceneryKit;
  const { TAU, M } = kit;

  // Signed percentages refer to the same bank in both directions. The first
  // three colours also tie the harbour district to its local landmark.
  const site = (accent, roof, ground, radius, top, ...stations) => ({
    accent,
    roof,
    ground,
    radius,
    top,
    stations,
  });
  // prettier-ignore
  const sites = {
    karst:      site(0xe83e22,0x10675b,0x7ca440, 2.12,3.8,  18,-47, 81),
    coral:      site(0xff605c,0x1596ac,0xffdb9c, 2.46,2.7, -21, 51,-79),
    harbor:     site(0x2981cd,0xb34632,0xc0ad68, 1.94,3.2,  16, 44,-84),
    mangrove:   site(0xff9f28,0x7e452b,0x58903d, 2.28,3.1, -18,-55, 82),
    canyon:     site(0x17a99e,0x99432e,0xcd643b, 2.53,3.4,  20,-43,-78),
    dunes:      site(0x00bda3,0x1e6177,0xf6c568, 2.04,3.5, -16, 46, 80),
    pine:       site(0xe64a2d,0x1a524b,0x73a250, 2.34,2.8,  22,-52, 83),
    fjord:      site(0xfaa42a,0x573233,0x889675, 2.17,3.6, -19, 42,-77),
    ice:        site(0x40dbff,0x316ca7,0xc4eaff, 2.38,4.1,  17, 54,-81),
    whaling:    site(0xeeeecc,0x2b5266,0xc4ad61, 2.43,3.3, -20,-46, 83),
    volcano:    site(0xff7426,0x5d353b,0x534245, 2.55,3.9,  16,-49, 79),
    aurora:     site(0x32f2b1,0x535199,0x8bacd9, 1.98,4.3, -22, 53,-82),
    marina:     site(0x14cdc3,0x1d526e,0xf8d789, 2.26,3.8,  19, 45,-77),
    industrial: site(0xffb028,0x3e5367,0x967f6b, 2.34,3.6, -17,-51, 84),
    neon:       site(0xff419b,0x253460,0x61518f, 2.14,4.0,  21,-55,-80),
    stadium:    site(0x4085ff,0xd13631,0x72a379, 2.31,3.2, -18, 43, 78),
    pearl:      site(0xff9297,0x40969b,0xffe6c6, 2.36,3.1,  20,-46, 82),
    spinnaker:  site(0xff5634,0x184d93,0xe7be68, 1.92,4.4, -16, 50,-83),
    delta:      site(0xf3da46,0x167164,0x39a566, 2.45,2.9,  17, 52,-78),
    fan:        site(0xdd7a43,0x396776,0x94915c, 2.21,3.7, -21,-44, 80),
    cedar:      site(0xc03f22,0x3b5846,0x74a13d, 2.19,3.1,  18,-54,-83),
    copper:     site(0x49c7af,0x813428,0xd37642, 2.41,3.6, -19, 47, 77),
    backwater:  site(0xffc442,0x9b5631,0x8ba746, 2.28,2.6,  21,-42, 81),
    gust:       site(0xfc5420,0x326b98,0xb9ae53, 2.05,4.1, -17, 55,-80),
    terraces:   site(0x1f76df,0x1d5298,0xeae3bc, 2.32,3.5,  22, 48,-79),
    salt:       site(0xf5718a,0x80547a,0xffdec6, 2.37,3.2, -20,-53, 78),
    beacons:    site(0xe3372f,0x25445d,0x83995e, 1.98,4.6,  16,-51,-82),
    amber:      site(0xffb21c,0x9f4f28,0xe89c4a, 2.22,3.3, -18, 45, 84),
    glacier:    site(0xff6d21,0x11608a,0xa9dce8, 2.52,3.8,  19,-53, 78),
    bear:       site(0xecac42,0x633e31,0x95ac66, 2.42,3.0, -22, 49,-81),
    breaker:    site(0xff472b,0x163655,0x8fbcd8, 2.26,3.9,  18, 41,-80),
    polaris:    site(0x78baff,0x393c84,0x98b1e6, 2.16,4.1, -16,-54, 79),
    bridges:    site(0xc33d27,0x537881,0xb6b27e, 2.35,3.1,  21,-47,-84),
    docklands:  site(0x46c9cc,0xa33b2d,0x947d61, 2.54,2.8, -20, 52, 81),
    carnival:   site(0xff466f,0x802887,0xd4b755, 2.23,3.9,  17,-44, 83),
    laser:      site(0x25fcf4,0x571e90,0x463675, 2.03,4.2, -19, 54,-78),
    obsidian:   site(0xb78dff,0x29233e,0x353544, 2.29,3.8,  22, 50,-81),
    ash:        site(0xeda031,0x564f52,0x817874, 2.27,3.5, -18,-48, 77),
    caldera:    site(0xff5019,0x4e2231,0x75392e, 2.49,3.3,  20,-52,-83),
    thunder:    site(0xd0eeff,0x4e6796,0x526576, 2.13,4.5, -17, 42, 82),
    orchid:     site(0xff54b1,0x37856b,0x61b943, 2.38,3.4,  16,-55, 78),
    roots:      site(0xee9a32,0x71412c,0x527448, 2.43,3.7, -21, 46,-84),
    gulls:      site(0xffde33,0x307b9c,0x9bb68d, 2.24,2.9,  19, 51,-83),
    mills:      site(0xe64334,0x286d76,0xb4bd56, 2.11,4.0, -22,-43, 81),
    moon:       site(0x9d96ff,0x2a508f,0x809bcc, 2.32,4.2,  17,-48,-80),
    regatta:    site(0xfcc034,0x154796,0xe7ca85, 2.12,3.6, -16, 53, 82),
    fiesta:     site(0xff3858,0x7e3881,0xd9883e, 2.04,4.4,  21,-50, 79),
    watch:      site(0xe35b32,0x223957,0xbed9ea, 2.14,3.7, -20, 41,-82),
    express:    site(0xff9542,0x263e62,0x444364, 2.21,4.2,  18, 53,-77),
    crown:      site(0xffcd38,0x61368d,0x639773, 2.48,4.3, -17,-47, 83),
  };

  // Reusable primitives for small, static sets. Shapes point towards +Z.
  function radial(m, n, draw, phase = 0) {
    for (let i = 0; i < n; i++) draw(m.at(0, 0, 0, phase + (TAU * i) / n), i);
  }
  function orb(m, x, y, z, r, h, c, mat = M.paint, depth = 1, sides = 10) {
    m.at(x, y, z).turn(
      [
        [-h, 0.08 * r, c],
        [-0.66 * h, 0.77 * r, c],
        [0, r, c],
        [0.66 * h, 0.77 * r, c],
        [h, 0.08 * r, c],
      ].map((row) => [...row, 0, 0, depth]),
      sides,
      mat,
    );
  }
  function ring(m, x, y, z, r, b, c, mat = M.metal, start = 0, end = TAU, n = 16) {
    const p = (t) => [x + r * Math.cos(t), y + r * Math.sin(t), z];
    for (let i = 0; i < n; i++)
      m.rod(p(start + ((end - start) * i) / n), p(start + ((end - start) * (i + 1)) / n), b, b, c, mat, 6);
  }
  function ray(m, x, y, z, r, tip, c, mat = M.light, n = 5) {
    const p = (i, d) => [x + d * Math.sin((i * Math.PI) / n), y + d * Math.cos((i * Math.PI) / n), z];
    for (let i = 0; i < 2 * n; i++)
      m.tri([x, y, z + tip * 0.45], p(i, i % 2 ? tip : r), p(i + 1, i % 2 ? r : tip), c, mat);
  }
  kit.forms = { radial, orb, ring, ray };

  // Prefer sites visible down the approach. Reserve the entire footprint,
  // including overhangs, before the ordinary banks fill in around it.
  function reserve(world, target, side, radius, build) {
    const { length } = world.track;
    for (let i = 0; i < length / 6; i++) {
      const d = target + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 6;
      for (const sign of [side, -side]) {
        if (world.site(d, sign, radius, build, { margin: 6.5 })) return true;
      }
    }
    return false;
  }

  function build(world) {
    const { id, length } = world.track;
    const style = sites[id];
    if (!style) return;
    const atlas = kit.shore.atlas;
    const scene = atlas.get(id);
    if (!scene) throw Error("Missing port " + id);
    atlas.backdrop(world);
    atlas.dress(world);
    const { stations } = style;
    const buildLanding=(m, q) => {
      const first = m.batch.count, moving = world.parts.length;
      scene.main(m, q, world, style);
      game.scenicView?.landmark(world, m, first, moving);
      atlas.compose(world, m, scene.view);
    };
    if (!world.staged?.("A02",buildLanding))
      reserve(world,Math.min(length*.16,156),world.outside,22,buildLanding);
    if(world.track.plan) {
      for(let i=0;i<3;i++) world.staged("A03."+i,(m,q)=>{
        scene.shore(m, q, i, world, style);
      });
    }
    const patches = world.track.plan ? [.73,.86] : [0.075, 0.27, 0.46, 0.68, 0.88];
    patches.forEach((f, i) => {
      const side = i % 2 ? -world.outside : world.outside;
      const offset = ((Math.abs(stations[i % 3]) % 7) - 3) * 0.008;
      reserve(world, (f + offset) * length, side, 16, (m, q) => {
        scene.shore(atlas.waterline(world, m), q, world.track.plan ? i + 3 : i, world, style);
      });
    });
  }
  game.places = { sites, build };
})();
