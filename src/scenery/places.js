(() => {
  "use strict";
  const game = globalThis.SeaRace;
  const kit = game.sceneryKit;
  const { TAU, M, tint, mix } = kit;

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

  // Keep the 3.6 m entrance datum across quays, tidal pools and hilltops.
  const decks = new Set([
    "bergen",
    "lofoten",
    "antigua",
    "fiji",
    "borabora",
    "samoa",
    "chiloe",
    "maldives",
    "mauritius",
    "yokohama",
    "vanuatu",
    "mangrove",
    "pine",
    "whaling",
    "spinnaker",
    "backwater",
    "cedar",
    "roots",
    "mills",
    "regatta",
  ]);
  const docks = new Set([
    "stavanger",
    "lugano",
    "suez",
    "kobe",
    "tokyo",
    "reunion",
    "lisbon",
    "stockholm",
    "singapore",
    "arenas",
    "industrial",
    "delta",
    "copper",
    "breaker",
    "bridges",
    "docklands",
    "ash",
    "caldera",
    "thunder",
    "express",
  ]);
  const gardens = new Set([
    "santorini",
    "mykonos",
    "barbados",
    "jamaica",
    "curacao",
    "como",
    "tahiti",
    "dahab",
    "hurghada",
    "okinawa",
    "zanzibar",
    "seychelles",
    "karst",
    "coral",
    "dunes",
    "marina",
    "pearl",
    "terraces",
    "orchid",
    "fiesta",
    "moon",
    "carnival",
  ]);
  const ridges = new Set([
    "naxos",
    "rhodes",
    "crete",
    "geiranger",
    "tromso",
    "lucia",
    "bled",
    "garda",
    "hakone",
    "aqaba",
    "bariloche",
    "valdes",
    "ushuaia",
    "reykjavik",
    "canyon",
    "fjord",
    "ice",
    "volcano",
    "fan",
    "amber",
    "glacier",
    "bear",
    "obsidian",
    "gulls",
    "watch",
  ]);
  // The garden and its steps stay inside the original island footprint.
  // A local stream keeps the neighbouring islands and their collisions fixed.
  function templeBank(m, ground) {
    const pick = kit.stream(265277), stone = kit.shore?.ashlar ?? M.rock;
    const salt = 0x756f5d, moss = 0x596143, ledge = 0xa39b8b;
    m.turn([[-4, 20.72, 0x394135], [.05, 20.38, 0x606151], [.91, 19.13, moss],
      [1.32, 18.3, salt]], 28, M.rock, false);
    m.turn([[.71, 18.79, 0x585644], [2.77, 17.45, ledge], [2.84, 17.63, salt],
      [3, 17.63, ledge]], 32, stone, false);
    m.turn([[2.97, 17.58, moss], [3.48, 16.75, ground], [3.6, 15.72, 0x758846]],
      32, kit.shore?.turf ?? M.sand);
    for (let j = 0; j < 17; j++) {
      const high = 3.64 - j * .207;
      m.box(0, high * .5, 16.77 + .244 * j, 4.81, high, .252,
        tint(ledge, pick(.84, 1.15)), stone);
    }
    for (const dir of [-1, 1]) {
      m.rod([dir * 2.54, 3.72, 16.66], [dir * 2.54, .23, 20.79],
        .334, .31, salt, stone, 4, true);
      for (let i = 0; i < 2; i++) {
        const lamp = m.at(dir * 2.89, 3.48 - i * 2.18, 14.41 + i * 4.27);
        lamp.turn([[-.87, .56, moss], [.22, .45, ledge], [.33, .29, salt],
          [1.41, .18, ledge], [1.61, .54, salt]], 6, stone, false);
        lamp.turn([[1.61, .36, 0xffc073], [2.18, .35, 0xffa140]], 4, M.light, false);
        lamp.turn([[2.18, .71, salt], [2.46, .22, moss], [2.66, .086, ledge]], 6, stone, false);
      }
    }
    for (let j = 0; j < 72; j++) {
      const heading = (j + pick(-.24, .24)) * TAU / 72;
      if (Math.cos(heading) > .979) continue;
      const edge = m.at(0, 0, 0, heading);
      const w = pick(.67, 1.71), h = pick(.61, 2.12);
      const b = edge.at(0, .04, 20.1 - w, pick(-.33, .51));
      b.turn([[-.76, .9 * w, 0x2d3d36], [.38 * h, w, salt],
        [.84 * h, .77 * w, tint(ledge, pick(.56, .93)), w * .17],
        [h, .48 * w, moss, w * .22]], 6, M.rock, false);
      if (!(j % 2)) {
        const size = pick(.63, 1.27);
        kit.canopy(edge.at(0, 3.34, 16.43), size, mix(0x28552e, ground, pick()), pick);
      }
      if (j % 3) continue;
      for (let i = 0; i < 9; i++) {
        const x = pick(-.79, .79), z = pick(18.5, 19.07), y = pick(1.37, 2.85);
        edge.tri([x, .73, z], [x + .109, .71, z - .02],
          [x + pick(-.46, .46), y, z + .18], mix(0x264f21, 0xb8ab42, pick()), M.leaf);
      }
    }
  }

  function landing(world, m, q, style) {
    const id = world.track.id;
    const { ground, roof, accent } = style;
    const stone = mix(ground, 0x403843, 0.52);
    if (decks.has(id) || docks.has(id)) {
      const pier = decks.has(id),
        c = pier ? 0x8c512e : 0x546578;
      world.quay(m, 21);
      if (!pier) m.box(0, -0.8, 0, 29, 6.6, 26, stone, M.rock);
      for (const x of [-14, -7, 0, 7, 14])
        for (const z of [-12, 0, 12]) {
          m.rod([x, -3, z], [x, 3.8, z], 0.88, 0.75, c, pier ? M.wood : M.metal, 7, true);
        }
      m.box(0, 2.76, 0, 31, 1.26, 27, c, pier ? M.wood : M.metal);
      for (let j = 0; j < 18; j++)
        m.box(
          0,
          3.47,
          12.75 - 1.5 * j,
          31,
          0.26,
          1.48,
          tint(pier ? 0xd89a5c : 0x97a4ad, q(0.86, 1.04)),
          pier ? M.wood : M.rock,
        );
      for (const x of [-14, -9, 9, 14]) {
        if (pier) ring(m, x, 2.1, 13.8, 1.36, 0.41, x > 0 ? accent : 0xe75627, M.fabric, 0, TAU, 10);
        else m.box(x, 2, 13.6, 2.7, 1.9, 0.45, 0xffbb27, M.paint);
      }
      m.ladder(-4, 13.65, -0.4, 4);
      return;
    }
    world.circle(m, 19);
    if (gardens.has(id)) {
      const sand = mix(ground, 0xffdd9d, 0.49);
      if (id === "karst") templeBank(m, ground);
      else m.turn(
        [
          [-4, 21, stone],
          [0.3, 21, sand],
          [2.6, 18.3, sand],
          [3.6, 15.8, ground],
        ],
        15,
        M.sand,
        false,
      );
      for (const side of [-1, 1]) {
        const f = m.at(side * 13, 1.5, 9);
        if (id === "fiesta" || id === "karst" || id === "carnival") {
          f.rod([0, 0, 0], [0, 9, 0], 0.57, 0.32, 0x5c342a, M.wood);
          kit.canopy(f.at(0, 9, 0), 4, ground, q);
        } else kit.palm(f, q(10, 14), q);
        for (let j = 0; j < 3; j++)
          kit.canopy(f.at(-side * j * 2, 2, j * 2), 2.75, j === 1 ? accent : 0x69972f, q);
      }
      return;
    }
    if (ridges.has(id)) {
      m.turn(
        [
          [-4, 21, stone],
          [1, 20, stone],
          [3.6, 17, ground],
        ],
        9,
        M.rock,
        false,
      );
      radial(m, 11, (f) => {
        const h = q(2, 7);
        f.at(0, 0, 16).turn(
          [
            [-1, 4, stone],
            [h * 0.76, 3.8, stone],
            [h, 2.7, ground],
          ],
          5,
          M.rock,
          false,
        );
      });
      return;
    }
    m.turn(
      [
        [-4, 21, stone],
        [0.8, 21, stone],
        [2, 19, ground],
        [2.5, 18.5, ground],
      ],
      13,
      M.rock,
      false,
    );
    m.turn(
      [
        [2.4, 16, roof],
        [3.3, 16, roof],
        [3.6, 15.7, 0xffedc7],
      ],
      16,
      M.paint,
      false,
    );
    for (let j = 0; j < 6; j++) m.box(0, 1.8 - j * 0.27, 15 + j, 7, 3.6 - j * 0.54, 1.3, 0xf5ddb7, M.rock);
    for (const x of [-4, 4]) {
      m.box(x, 2, 17, 0.6, 4, 0.6, roof);
      m.box(x, 4.3, 17, 0.65, 0.75, 0.65, accent, M.light);
    }
  }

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

  function islet(world, m, q, ground, stone) {
    const h = q(0.65, 3.8);
    const edge = Array.from({ length: 13 }, (_, j) => {
      const a = (TAU * j) / 13,
        r = q(12.1, 15.9);
      return [Math.sin(a) * r, Math.cos(a) * r, q(0.75, 1.14)];
    });
    const rows = [
      [-3, 1, stone],
      [0.12, 0.99, stone],
      [h, 0.82, ground],
      [h + 0.25, 0.69, ground],
    ].map(([y, k, c]) => edge.map(([z, x, t]) => [x * k, y, z * k, tint(c, t)]));
    m.skin(rows, M.rock, false);
    m.cap(rows[3], [0, h + 0.25, 0, ground], M.rock);
    world.shoreline(m, rows[1], 14, 1);
    for (let i = 0; i < edge.length; i += 2) {
      const [z, x] = edge[i],
        a = m.at(x * 0.85, 0, z * 0.85);
      const r = q(1.3, 2.38);
      a.turn(
        [
          [-0.8, r, stone],
          [h * 0.52, r, stone],
          [h * q(0.77, 1.4), r * 0.59, ground],
        ],
        5,
        M.rock,
        false,
      );
    }
    return h;
  }
  function build(world) {
    const { id, length } = world.track;
    const style = sites[id];
    if (!style) return;
    const atlas = kit.shore?.atlas;
    const scene = atlas?.get(id);
    if (scene) atlas.backdrop(world);
    if (scene) atlas.dress(world);
    const { ground, stations } = style;
    const stone = mix(ground, 0x403843, 0.52);
    reserve(world, Math.min(length * 0.16, 156), world.outside, 22, (m, q) => {
      // A ship, pier or open span stands in the water itself.
      if (!scene && style.waterLevel == null) landing(world, m, q, style);
      const first = m.batch.count, moving = world.parts.length;
      if (scene) scene.main(m, q, world, style);
      else kit.architecture[id](m.at(0, style.waterLevel ?? 3.6, 0), style, world, q);
      game.scenicView?.landmark(world, m, first, moving);
      if (scene) atlas.compose(world, m, scene.view);
    });
    const patches = [0.075, 0.27, 0.46, 0.68, 0.88];
    patches.forEach((f, i) => {
      const side = i % 2 ? -world.outside : world.outside;
      const offset = ((Math.abs(stations[i % 3]) % 7) - 3) * 0.008;
      reserve(world, (f + offset) * length, side, 16, (m, q) => {
        if (scene) return scene.shore(atlas.waterline(world, m), q, world.track.plan ? i + 3 : i, world, style);
        const h = islet(world, m, q, ground, stone);
        kit.reserves[id](m.at(0, h, 0, q(-0.48, 0.48)), style, q, i);
      });
    });
  }
  game.places = { sites, build };
})();
