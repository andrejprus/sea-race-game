(() => {
  "use strict";
  const { Model, Batch, M, TAU, stream, tint, mix, emblems } = SeaRace.sceneryKit;
  const { sites } = SeaRace.places;
  const style = (gate, relief, reef, stone, foliage) => ({ gate, relief, reef, stone, foliage });

  // Architecture at the line, relief of the outer coast, rock formation,
  // exposed strata and foliage. No time, weather or player state in the key.
  // prettier-ignore
  const coasts = {
    karst:         style("temple", 1.24, "fang", 0xa4b08b, 0x469235),
    coral:         style("reef", .79, "fan", 0xffab9b, 0x4bbf76),
    harbor:        style("sail", .86, "shelf", 0xf7dfc3, 0x468471),
    mangrove:      style("grove", 1.42, "roots", 0x5e7043, 0x3baf60),
    canyon:        style("mesa", 1.15, "fang", 0xd7632e, 0xaac442),
    dunes:         style("pillar", .78, "shelf", 0xfbc45a, 0xb87b22),
    pine:          { ...style("timber", 1.22, "roots", 0x584438, 0x12603f), skyline: ["pine",[14,32]] },
    fjord:         style("peak", 1.13, "fang", 0x8195ae, 0x2d5851),
    ice:           style("crystal", 1.31, "shards", 0x8bdaff, 0xa4e9f9),
    whaling:       { ...style("timber", .77, "shards", 0xb1bad0, 0xc77f4b), skyline: ["tundra",[27,92]] },
    volcano:       style("mesa", 1.19, "basalt", 0x4b2435, 0x822729),
    aurora:        { ...style("crystal", 1.31, "shards", 0x8d94e0, 0x74f5d2), skyline: ["fjord",[15,48]] },
    marina:        style("sail", .79, "fan", 0xfbcf9d, 0x3ca651),
    industrial:    style("dock", 1.12, "basalt", 0x916653, 0xa08b43),
    neon:          style("pulse", 1.42, "fang", 0x433277, 0x9e44bf),
    stadium:       style("arena", 1.09, "shelf", 0x4980b3, 0x6ba721),
    pearl:         style("reef", .71, "shelf", 0xffddd2, 0x4aceb7),
    spinnaker:     style("sail", .89, "fang", 0xe0d9ba, 0x3d9d90),
    delta:         style("grove", 1.32, "fan", 0x4a8f69, 0x56b947),
    fan:           style("peak", 1.25, "shelf", 0xc4ac91, 0x8f9d41),
    cedar:         style("timber", 1.42, "fang", 0x795b4b, 0x177448),
    copper:        style("dock", 1.12, "shelf", 0xbd522c, 0x4d9082),
    backwater:     style("grove", .72, "roots", 0x757952, 0x99b345),
    gust:          style("sail", 1.34, "fang", 0xb77b47, 0x89a452),
    terraces:      style("pillar", .79, "shelf", 0xf3ece2, 0x34a7aa),
    salt:          style("crystal", 1.19, "shards", 0xf5b4cb, 0xbd6973),
    beacons:       style("dock", 1.32, "fang", 0xeae7c3, 0x5d8d27),
    amber:         style("mesa", 1.36, "fan", 0xf39b20, 0xb87e33),
    glacier:       style("peak", .94, "shards", 0x60bbec, 0xdbfeff),
    bear:          style("timber", 1.24, "shelf", 0xa1aec2, 0x6d8567),
    breaker:       style("dock", .84, "shards", 0x445478, 0x52baa5),
    polaris:       style("pulse", 1.52, "shards", 0x5775bc, 0x84ceff),
    bridges:       style("arena", 1.14, "fang", 0xc48d6b, 0x458d5a),
    docklands:     style("dock", .81, "shelf", 0x865038, 0x8a8636),
    carnival:      style("reef", 1.29, "fan", 0xec9e8c, 0xe0587b),
    laser:         style("pulse", 1.49, "basalt", 0x313d8b, 0x16d8d2),
    obsidian:      style("crystal", .91, "fang", 0x271e36, 0x8356ad),
    ash:           style("dock", 1.37, "basalt", 0x423e41, 0xad5535),
    caldera:       style("mesa", 1.27, "basalt", 0x6d302c, 0xd15b16),
    thunder:       style("peak", 1.4, "fang", 0x515a82, 0x256383),
    orchid:        style("grove", .91, "fan", 0xf4cca3, 0xea62ae),
    roots:         style("grove", 1.51, "roots", 0x475638, 0x398261),
    gulls:         style("peak", 1.24, "shelf", 0xd7dad5, 0x768566),
    mills:         style("timber", 1.17, "roots", 0xcfaf7c, 0xe0ab3e),
    moon:          style("pulse", 1.27, "shards", 0x756fb1, 0x78b9ad),
    regatta:       style("sail", .86, "shelf", 0xdacc95, 0xdf9b31),
    fiesta:        style("arena", .76, "fan", 0xdc6239, 0xd49a38),
    watch:         style("dock", 1.39, "shards", 0x5197b8, 0xdef9fa),
    express:       style("pulse", 1.15, "basalt", 0x354689, 0xfc8125),
    crown:         style("pillar", 1.45, "fang", 0xfff5ce, 0xe7bd39),
    santorini:     style("pillar", .82, "shelf", 0xe8eef4, 0x527dbb),
    naxos:         style("pillar", 1.17, "fang", 0xedbe8d, 0x8f9636),
    rhodes:        style("mesa", 1.34, "shelf", 0xefb164, 0x628347),
    mykonos:       style("sail", .81, "fan", 0xffefdd, 0x45b4b6),
    crete:         style("temple", 1.26, "fang", 0xc56d38, 0x829154),
    bergen:        style("timber", .96, "roots", 0x754837, 0x2c8350),
    geiranger:     style("peak", 1.46, "fang", 0x638687, 0x508948),
    tromso:        style("crystal", .91, "shelf", 0x66bacb, 0x509a9c),
    lofoten:       style("timber", 1.32, "shards", 0xacdaee, 0x8a433a),
    stavanger:     style("dock", 1.2, "basalt", 0x5b6065, 0x3c6454),
    antigua:       style("sail", 1.12, "fan", 0xf6bb89, 0x3dc780),
    barbados:      style("reef", .92, "shelf", 0xffccba, 0x3a9c70),
    jamaica:       style("grove", 1.44, "roots", 0x858441, 0x65c120),
    lucia:         style("peak", 1.45, "fang", 0x4f5142, 0x18a852),
    curacao:       style("arena", 1.23, "fan", 0xf6995a, 0x34b6aa),
    como:          style("sail", .91, "shelf", 0xdbcb9d, 0x297c52),
    lugano:        style("peak", 1.18, "roots", 0x71839a, 0x8da326),
    bled:          style("pillar", .82, "fan", 0x83a5aa, 0x318562),
    garda:         style("timber", .91, "fang", 0xe2ab77, 0xbdaa36),
    leman:         style("arena", 1.36, "shards", 0xabb9d3, 0x3a9183),
    borabora:      style("reef", 1.18, "fan", 0xf5b091, 0x4baf62),
    tahiti:        style("grove", 1.41, "basalt", 0x583642, 0xfa6346),
    fiji:          style("grove", .97, "roots", 0xa89061, 0xfaa447),
    samoa:         style("reef", 1.13, "shelf", 0xf6ccb6, 0x24967f),
    vanuatu:       style("timber", 1.46, "basalt", 0x343435, 0x91be35),
    hakone:        style("temple", 1.31, "shelf", 0x7c7f7d, 0xe25941),
    okinawa:       style("temple", .89, "fan", 0xfac9a1, 0x1cb697),
    kobe:          style("dock", 1.27, "fang", 0x55768c, 0x4c8276),
    yokohama:      style("arena", .9, "shelf", 0xeea981, 0x46a498),
    tokyo:         style("pulse", 1.5, "basalt", 0x532a68, 0xed5296),
    aqaba:         style("pillar", 1.12, "fang", 0xb75534, 0xd79242),
    dahab:         style("sail", .86, "shelf", 0xf3ab4a, 0xd2af66),
    hurghada:      style("reef", 1.27, "fan", 0xff9a82, 0x00cdd5),
    jeddah:        style("pulse", 1.42, "shards", 0x394b76, 0x2ca475),
    suez:          style("dock", .92, "shelf", 0xc18b4f, 0xa19575),
    bariloche:     style("peak", 1.46, "shards", 0xb4b9c9, 0x417036),
    valdes:        style("mesa", 1.08, "shelf", 0xb78a58, 0xa7a24f),
    chiloe:        style("timber", 1.38, "roots", 0x538372, 0x278a40),
    arenas:        style("peak", .86, "shards", 0x6d94c1, 0xb08991),
    ushuaia:       style("crystal", 1.37, "fang", 0x94cced, 0x9cc8a2),
    maldives:      style("reef", .64, "fan", 0xffe8bc, 0x00c783),
    zanzibar:      style("sail", 1.42, "roots", 0xb08251, 0x8cb32c),
    seychelles:    style("grove", 1.09, "shelf", 0xbdaaa2, 0x599342),
    mauritius:     style("pillar", 1.22, "fan", 0xdeb78a, 0x3fa894),
    reunion:       style("peak", 1.23, "basalt", 0x403339, 0xc93925),
    lisbon:        style("pillar", .92, "roots", 0xe4985c, 0x659060),
    stockholm:     style("timber", 1.18, "shelf", 0xb57b5c, 0x6d944a),
    singapore:     style("pulse", 1.38, "roots", 0x414774, 0x23b98e),
    reykjavik:     style("crystal", 1.12, "basalt", 0x61768d, 0x6fbfba),
    monaco:        style("arena", 1.32, "fang", 0xc9b59f, 0x368865),
  };
  const ivory = 0xfff0ce,
    black = 0x172738,
    brass = 0xffbd3d,
    white = 0xe6fcff;

  // Gate supports sit outside the racing line. The standard timing lights,
  // chequers and the height of the clear opening stay identical everywhere.
  function tower(m, side, p, colors) {
    const { accent, roof, ground } = colors,
      { gate, relief, stone, foliage } = p;
    const h = 9.4 + relief * 2.35;
    const beam = (x, y, u, v, r, c, end = r, mat = M.metal) =>
      m.rod([x * side, y, 0], [u * side, v, 0], r, end, c, mat, 7, true);
    const block = (x, y, w, d, c, mat = M.paint) => m.box(x * side, y, 0, w, d, 2.1, c, mat);
    const tip = (x, y, r, d, c) =>
      m.at(x * side, y, 0).turn(
        [
          [0, r, c],
          [d, 0.07, c],
        ],
        7,
        M.paint,
        false,
      );
    const deck =
      { sail: 4.7, peak: 6.25, pillar: 5.1, mesa: 5.94, dock: 4.53, arena: 4.09, pulse: 4.8, timber: 3.64 }[
        gate
      ] ?? 2.67;
    block(deck * 0.5, 0.02, deck, 2.14, black);
    block(deck * 0.5, 1.08, deck + 0.1, 0.15, accent, M.light);
    block(deck * 0.5, 0.73, deck + 0.14, 0.12, ivory);
    switch (gate) {
      case "temple":
        beam(1, 1, 1, h, 0.63, accent);
        for (let i = 0; i < 3; i++) {
          const y = h - 3.6 + 1.86 * i,
            r = 2.76 - i * 0.57;
          tip(1, y, r, 1.92, roof);
          block(1, y, 2 * r, 0.26, brass);
          for (const j of [-1, 1]) beam(1 + j * r, y, 1 + j * (r + 0.53), y + 0.51, 0.22, brass, 0.05);
        }
        break;
      case "reef":
        for (let j = 0; j < 4; j++) {
          const x = 1 + j * 0.82,
            y = h - j * 1.82;
          beam(1, 1, x, y, 0.53, j % 2 ? roof : accent, 0.22);
          beam(x, y, x + 0.72, y + 1.23, 0.33, ivory, 0.13);
          beam(x, y, x - 0.41, y + 1.56, 0.36, accent, 0.17);
          lantern(m, x * side, y + 1.54, 0, 0.36, white);
        }
        break;
      case "grove":
        beam(0.7, 1, 1.93, h, 0.65, 0x68422b, 0.32, M.wood);
        for (let i = 0; i < 9; i++) {
          const f = m.at(side * 1.93, h, 0, (TAU * i) / 9),
            c = i % 2 ? foliage : ground;
          f.quad([0, 0, 0], [-1.28, 0.6, 2.26], [0, -1.37, 4.76], [0.04, 1.34, 2], c, M.leaf);
          f.quad([0, 0, 0], [0.04, 1.34, 2], [0, -1.37, 4.76], [1.28, 0.6, 2.26], tint(c, 1.38), M.leaf);
        }
        for (const z of [-0.6, 0.6]) lantern(m, side * 1.92, h - 0.59, z, 0.67, accent);
        break;
      case "crystal":
        for (let j = 0; j < 4; j++) {
          const x = 0.3 + j * 1.37,
            y = h - Math.abs(j - 1) * 2.34,
            c = j % 2 ? 0x78cdff : stone;
          beam(1 + j * 0.16, 0.71, x, y - 2.67, 0.43, c, 1.16, M.ice);
          beam(x, y - 2.67, x + 0.56 * j, y + 1.2, 1.16, white, 0.04, M.ice);
        }
        break;
      case "peak":
        for (let j = 0; j < 3; j++) {
          const y = h - j * 1.91;
          tip(1 + j * 1.76, 0.86, 1.68, y, stone);
          tip(1 + j * 1.76, y * 0.63 + 0.86, 0.81, 0.39 * y, white);
        }
        break;
      case "timber":
        for (let j = 0; j < 3; j++) {
          const y = h - 1.6 * j;
          beam(0.75 + j, 0.47, 0.75 + j, y, 0.57, 0x874621, 0.48, M.wood);
          for (let k = 0; k < 4; k++)
            block(0.75 + j, y - k * 0.74, 0.98, 0.46, [ivory, accent, roof, brass][k]);
          tip(0.75 + j, y + 0.24, 0.73, 1.32, roof);
        }
        break;
      case "sail":
        for (let j = 0; j < 2; j++) {
          const y = h - 2 * j,
            x = 1.1 + 2.9 * j;
          beam(x, 1, x, y, 0.12, black);
          const f = m.at(x * side, 0, 0),
            c = j ? accent : ivory;
          f.tri([0, 2, 0], [side * 2.96, 3, 0.17], [side * 1.24, 6.2, -1.43], c, M.fabric);
          f.tri([0, 2, 0], [side * 1.24, 6.2, -1.43], [0, y, 0], c, M.fabric);
          f.tri([0, y, 0], [side * 1.24, 6.2, -1.43], [side * 2.96, 3, 0.17], tint(c, 0.87), M.fabric);
          beam(1, 1, x, 1, 0.28, black);
        }
        break;
      case "pillar":
        for (const x of [1, 3.54]) {
          beam(x, 0.64, x, h, 0.91, ivory, 0.69, M.rock);
          for (const y of [1.73, h - 0.72, h - 0.19]) block(x, y, 1.97, 0.41, brass);
        }
        block(2.27, h + 0.36, 6, 0.83, stone);
        tip(2.27, h + 0.78, 3.49, 2.43, roof);
        break;
      case "mesa":
        for (let j = 0; j < 3; j++) {
          const y = h - j * 2.26;
          m.at((0.95 + j * 1.69) * side, 0, 0).turn(
            [
              [0.65, 1.16, stone],
              [y * 0.43, 0.87, accent],
              [y * 0.71, 0.96, stone],
              [y - 0.71, 0.79, ivory],
              [y - 0.52, 1.22, stone],
              [y, 1.27, tint(stone, 1.23)],
            ],
            6,
            M.rock,
            false,
          );
        }
        break;
      case "dock":
        for (const x of [1, 3.59]) beam(x, 0.5, x, h, 0.27, roof);
        for (let j = 0; j < 4; j++) {
          const y = 1 + (j * (h - 1)) / 4;
          beam(j % 2 ? 1 : 3.59, y, j % 2 ? 3.59 : 1, y + (h - 1) / 4, 0.27, accent);
        }
        block(2.3, h, 4.62, 1.3, accent);
        beam(1, h, 6, h + 2.73, 0.34, brass);
        beam(6, h + 2.73, 6, h - 1.65, 0.085, black);
        block(6, h - 2, 1.31, 1.17, roof);
        break;
      case "pulse":
        for (let j = 0; j < 4; j++) {
          const y = h - j * 1.77;
          block(1 + j, y * 0.5 + 0.51, 0.88, y, roof);
          for (const z of [-1.12, 1.12])
            m.box(
              side * (1 + j),
              y * 0.5 + 0.56,
              z,
              0.27,
              y - 0.57,
              0.16,
              j % 2 ? 0x13ffff : 0xff267f,
              M.light,
            );
          block(1 + j, y + 0.76, 0.89, 0.35, white, M.light);
        }
        break;
      case "arena":
        for (let j = 0; j < 3; j++) {
          const x = 1.3 + j * 1.66,
            y = h - j * 1.5;
          beam(0.78 + j, 0.54, x, y, 0.61, roof, 0.42);
          beam(x, y, x + 0.42, y + 1.29, 0.51, j % 2 ? ivory : accent, 0.14, M.light);
          block(x, y, 1.48, 0.46, brass);
        }
        break;
    }
  }

  function lantern(m, x, y, z, r, c) {
    m.at(x, y, z).turn(
      [
        [-r, 0.14 * r, c],
        [0, r, c],
        [r, 0.12 * r, c],
      ],
      7,
      M.light,
    );
  }

  function gate(track, base, width) {
    const p = coasts[track.id],
      colors = sites[track.id];
    if (!p) return base;
    const batch = new Batch(),
      root = new Model(batch);
    for (const side of [-1, 1]) tower(root.at(width * side, 0, 0), side, p, colors);
    root.box(0, 9.52, 0, 6.1, 0.38, 1.88, colors.roof, M.metal);
    root.box(0, 9.84, 0, 4, 0.28, 1.44, colors.accent, M.light);
    emblems.install(root.at(0, 9.96, 0, Math.PI), track.id, 8.52, 7.53);
    // Keep a single draw and the standard gantry's local origin for both renderers.
    const extra = batch.finish(),
      n = base.vertices.length,
      k = base.indices.length;
    const vertices = new Float32Array(n + extra.vertices.length),
      indices = new Uint32Array(k + extra.indices.length);
    vertices.set(base.vertices);
    vertices.set(extra.vertices, n);
    indices.set(base.indices);
    for (let i = 0; i < extra.indices.length; i++) indices[k + i] = n / 10 + extra.indices[i];
    return { vertices, indices };
  }
  // Only generic banks receive the grade. Individually authored settlements,
  // navigational colours, obstacle lights and weather palettes stay intact.
  function grade(p, batch, start) {
    if (!p) return;
    const v = batch.verts;
    for (let i = start * 10; i < batch.count * 10; i += 10) {
      const mat = v[i + 9];
      const leaf = mat === M.leaf;
      if (!leaf && mat !== M.rock && mat !== M.sand && mat !== M.ice) continue;
      const paint = leaf ? p.foliage : p.stone;
      const amount = leaf ? 0.54 : mat === M.ice ? 0.28 : 0.39;
      const shade = ((0.25 + v[i + 6] * 0.25 + v[i + 7] * 0.45 + v[i + 8] * 0.3) * amount) / 255;
      v[i + 6] = Math.min(1, v[i + 6] * (1 - amount) + (paint >> 16) * shade);
      v[i + 7] = Math.min(1, v[i + 7] * (1 - amount) + ((paint >> 8) & 255) * shade);
      v[i + 8] = Math.min(1, v[i + 8] * (1 - amount) + (paint & 255) * shade);
    }
  }

  // The headland is beyond the usable water, even across a tight hairpin.
  // Search in forward coordinates, so a reverse race visits the same cape.
  function headland(world) {
    const { id, length } = world.track,
      p = coasts[id];
    if (!p) return;
    const { accent, roof, ground } = sites[id];
    function build(m, q) {
      world.circle(m, 13);
      const stone = p.stone;
      const sides = p.reef === "basalt" ? 6 : 11;
      m.turn(
        [
          [-4, 15, 0x243546],
          [0.41, 14.4, tint(stone, 0.65)],
          [2.5, 12.7, stone],
          [4, 11.86, mix(stone, ground, 0.46)],
        ],
        sides,
        M.rock,
        false,
      );
      for (let j = 0; j < 7; j++) {
        const f = m.at(0, 0, 0, (j - 3) * 0.59).at(0, 0, -10);
        const h = q(4.5, 9.3) * p.relief;
        f.turn(
          [
            [0, 2.77, tint(stone, 0.53)],
            [h * 0.7, 2.4, stone],
            [h, p.reef === "shelf" ? 2.44 : 0.51, ground],
          ],
          5,
          M.rock,
          false,
        );
      }
      m.turn(
        [
          [3.77, 9.31, roof],
          [5.3, 9.12, roof],
          [5.57, 9.31, accent],
          [5.91, 8.48, ivory],
        ],
        16,
        M.metal,
      );
      m.turn(
        [
          [5.82, 5.2, roof],
          [6.62, 4.6, roof],
          [6.98, 4.7, brass],
        ],
        12,
        M.metal,
      );
      emblems.install(m.at(0, 6.91, 0), id, 21, 24);
    }
    if(world.staged?.("E01",build)) return;
    const target = length * 0.56;
    // On the shortest laps the entire first strip can already be occupied.
    // Try the next strip offshore without relaxing any clearance checks.
    for (const margin of [7, 15, 23, 31, 39, 47]) {
      for (let j = 0; j < length / 6; j++) {
        const d = target + (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 6;
        for (const side of [world.outside, -world.outside])
          if (world.site(d, side, 16, build, { margin })) return;
      }
    }
  }

  // Radii and ceiling come from impacts.shapes. The base follows the collision
  // cylinder at the waterline, with a different formation growing above it.
  function reef(m, shape, track) {
    const p = coasts[track.id],
      { radius: r, top: h } = shape;
    if (!p) return false;
    const { stone, reef } = p;
    const q = stream(Math.imul(7079, track.index + 47));
    const mat = reef === "shards" ? M.ice : M.rock;
    const low = tint(stone, 0.48),
      high = tint(stone, 1.4);
    const n = reef === "shelf" ? 3 : reef === "basalt" ? 7 : 5;
    m.turn(
      [
        [-1, r, low],
        [0.06, r, low],
        [h * 0.22, 0.91 * r, stone],
        [h * 0.29, 0.83 * r, stone],
      ],
      14,
      mat,
      false,
    );
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n + q(-0.19, 0.19);
      const f = m.at(0, 0, 0, a);
      const y = i === 0 ? h : h * q(0.47, 0.89);
      const z = i === 0 ? 0 : q(0.34, 0.54) * r;
      const w = i === 0 ? r * 0.49 : r * q(0.19, 0.34);
      switch (reef) {
        case "shelf":
          f.at(0, 0, z).turn(
            [
              [0.24, w, low],
              [y * 0.6, w * 0.71, stone],
              [y * 0.79, w * 1.1, high],
              [y, w, stone],
            ],
            7,
            mat,
            false,
          );
          break;
        case "fan":
          for (const t of [-1, 0, 1]) {
            f.rod(
              [0, 0.31, z],
              [w * t, y * (1 - 0.22 * Math.abs(t)), z + 0.37 * Math.abs(t)],
              0.31,
              0.08,
              t ? sites[track.id].accent : high,
              mat,
              6,
              true,
            );
          }
          break;
        case "basalt":
          f.at(0, 0, z).turn(
            [
              [0.18, w, low],
              [y * 0.89, w * 0.88, stone],
              [y, w * 0.83, high],
            ],
            6,
            mat,
            false,
          );
          break;
        case "roots":
          f.rod([0, 0.16, z], [0, y, z], w * 0.68, w * 0.28, stone, M.wood, 6, true);
          for (const t of [-1, 1])
            f.rod(
              [w * 0.13, 0.57 * y, z],
              [w * t, y - 0.105, z + 0.36],
              0.19,
              0.105,
              p.foliage,
              M.wood,
              5,
              true,
            );
          break;
        case "fang":
        case "shards":
          f.at(0, 0, z).turn(
            [
              [0.1, w, low],
              [y * 0.68, w * 0.7, stone, w * 0.3],
              [y, w * 0.09, reef === "shards" ? white : high, w * 0.56],
            ],
            reef === "shards" ? 4 : 7,
            mat,
            false,
          );
          break;
      }
    }
    return true;
  }

  SeaRace.coasts = { styles: coasts, headland, gate, grade, reef };
})();
