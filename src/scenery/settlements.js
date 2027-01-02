(() => {
  "use strict";

  const game = globalThis.SeaRace;
  const { TAU, M, tint, mix, palm, pine } = game.sceneryKit;
  const cream = 0xfff3d9,
    slate = 0x263e50,
    iron = 0x3e5866,
    chrome = 0x9caeb2;
  const warm = 0xffcb76,
    red = 0xec5028,
    amber = 0xffae28,
    white = 0xf3fafb;
  const HALF = Math.PI / 2;

  // The regional roofline matters most from water level. Ochre masonry
  // follows the canyon, exposed timber the northern fjords and painted
  // plaster the warmer coasts. A separate colour is reserved for shutters.
  // [profile, cliff, ground, light wall, deep wall, roof, accent]
  // prettier-ignore
  const palettes = {
    karst:      ["eaves", 0x746e64,0x6f9344,0xfff0ce,0xe29b62,0x226967,0xd64422],
    coral:      ["porch", 0x907658,0x96a754,0xfff7dc,0xf29469,0xb64c2d,0x129d9d],
    harbor:     ["bell",  0x957666,0x7f9945,0xffefc6,0xe77d56,0xb54b31,0x1069a8],
    mangrove:   ["porch", 0x645546,0x61843d,0xf8d78e,0xbb7347,0x744237,0x009475],
    canyon:     ["adobe", 0xad502f,0xcd945d,0xffd69a,0xe67041,0x793f35,0x068995],
    dunes:      ["dome",  0xc07d48,0xe5bd71,0xffedb5,0xda9c60,0x128787,0x124d83],
    pine:       ["gable", 0x786f60,0x759442,0xeda66e,0x98472a,0x345658,0x568b70],
    fjord:      ["gable", 0x696b6c,0x688646,0xfbce6b,0xc8482b,0x384353,0x427b9d],
    ice:        ["polar", 0x5890ad,0xd7e9f2,0xecf7ff,0xd85a31,0x4a697b,0x1571ab],
    whaling:    ["gable", 0x665d54,0x788048,0xe2a844,0x9c3e30,0x343e4a,0xfff0c7],
    volcano:    ["bell",  0x514849,0x64733d,0xf0e3c9,0xc97f47,0x7b3934,0xdc5522],
    aurora:     ["polar", 0x475971,0xb8cdda,0x8ca6c4,0x4c7395,0x274771,0x40e9bb],
    marina:     ["hotel", 0x9d8160,0x8fa346,0xfff9df,0xe1b78a,0x385d85,0x16a8b7],
    industrial: ["works", 0x655a52,0x877b5c,0xd4ad87,0x974f38,0x51677b,0xf79719],
    neon:       ["night", 0x404c63,0x336578,0x7394b1,0x424761,0x293f69,0x29deff],
    stadium:    ["hotel", 0x706456,0x698e47,0xf7f5eb,0xe59a75,0x385475,0xe44829]
  };
  function region(biome) {
    const [style, stone, ground, wall, shade, roof, accent] = palettes[biome] || palettes.harbor;
    return {
      style,
      stone,
      ground,
      wall,
      shade,
      roof,
      accent,
      snow: style === "polar",
      north: style === "polar" || style === "gable",
      city: ["hotel", "night", "works"].includes(style),
      night: style === "night" || biome === "aurora",
    };
  }

  // A superellipse leaves room for a level street close to the cliff lip.
  // Stagger the weathered seams at each layer and shade under projecting
  // ledges. The cap itself stays exactly flat under the building footings.
  function bluff(m, s, q, rx, rz, base, top, cut = Infinity) {
    const count = 24,
      h = top - base,
      seed = q(0, TAU);
    const sections = [];
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count;
      const wave = Math.sin(a * 4 + seed) * 0.04 + Math.cos(a * 7 - seed * 0.52) * 0.025;
      const power = (x) => Math.sign(x) * Math.abs(x) ** 0.72;
      sections.push([
        power(Math.cos(a)) * rx,
        power(Math.sin(a)) * rz,
        1 + wave + q(-0.035, 0.035),
        q(0.79, 1.12),
        q(-0.054, 0.054),
      ]);
    }
    const profile = [
      [0, 1.049, 0.5],
      [0.22, 1.028, 0.77],
      [0.36, 0.977, 0.59],
      [0.48, 1.023, 0.88],
      [0.81, 0.965, 1.04],
      [0.87, 0.988, 0.83],
      [0.961, 0.969, 1.14],
    ];
    const rows = profile.map(([t, r, shade], k) =>
      sections.map(([x, z, ridge, c, tilt], i) => {
        const e = r * (ridge + 0.018 * Math.sin(k * 2 + i));
        const y = base + h * (t + tilt * 0.57);
        // Recess the seaward face behind the street's retaining wall.
        return [e * x, y, Math.min(cut + 0.11 * Math.sin(k), e * z), tint(s.stone, c * shade)];
      }),
    );
    m.skin(rows, s.snow ? M.ice : M.rock, false);
    const lip = sections.map(([x, z, ridge, c]) => [
      0.941 * ridge * x,
      top,
      Math.min(cut, 0.941 * ridge * z),
      tint(s.ground, c),
    ]);
    const below = rows.at(-1).map(([x, y, z]) => [x, y, z, tint(s.ground, 0.61)]);
    m.skin([below, lip], s.snow ? M.snow : M.matte, false);
    m.cap(lip, [0, top, 0, s.ground], s.snow ? M.snow : M.matte);
    if (base < 0) {
      m.batch.shoreline?.(m, rows[1], Math.min(rx, rz), 1);
    }
  }

  function shrub(m, s, q, size) {
    const color = s.snow ? 0x44797a : mix(0x235633, 0x7c9b36, q());
    m.turn(
      [
        [-0.17 * size, 0.71 * size, tint(color, 0.65)],
        [0.28 * size, size, color],
        [0.69 * size, 0.69 * size, tint(color, 1.13), 0.1 * size],
        [0.85 * size, 0.36 * size, s.snow ? 0xc1dbeb : tint(color, 1.23)],
      ],
      6,
      M.leaf,
    );
  }

  function tree(m, s, q, h) {
    if (s.north) pine(m, h, q, s.snow);
    else if (["bell", "adobe", "works"].includes(s.style)) {
      m.rod([0, -0.17, 0], [0, h * 0.36, 0], 0.115, 0.087, 0x76513b, M.wood, 5);
      m.turn(
        [
          [h * 0.18, h * 0.066, 0x234931],
          [h * 0.29, h * 0.123, 0x295339],
          [h * 0.68, h * 0.099, 0x497238],
          [h * 0.91, h * 0.051, 0x5d843b],
          [h, 0.057, 0x8fa23e],
        ],
        7,
        M.leaf,
      );
    } else palm(m, h, q);
  }

  // Flower boxes break up long ledges. At high latitudes the overhang
  // instead collects snow and a fringe of tapering icicles.
  function planter(m, s, q, size = 1) {
    const w = 2.31 * size;
    m.box(0, 0.068, -0.757, w + 0.122, 0.432, 1.719, s.north ? s.stone : 0xab5437, M.wood);
    shrub(m.at(-w * 0.207, 0.238, -0.463), s, q, 0.917 * size);
    shrub(m.at(w * 0.211, 0.238, -0.307), s, q, 1.011 * size);
    const color = s.snow ? 0xb3edff : mix(0x225932, 0x679536, q());
    const petals = q() < 0.59 ? 0xff6547 : 0xfbb0cb;
    for (let i = 0; i < 6; i++) {
      const x = w * ((i + 0.5) / 6 - 0.5);
      const tip = [x + q(-0.097, 0.097), -q(0.55, 2.61) * size, q(0.203, 0.437)];
      const tintTop = s.snow ? white : tint(color, q(0.923, 1.38));
      m.tri(
        [x - 0.236, 0.394, 0.174, tintTop],
        [...tip, tint(color, 0.719)],
        [x + 0.198, 0.425, 0.153, tintTop],
        null,
        s.snow ? M.ice : M.leaf,
      );
      if (s.north || i % 2 === 1) continue;
      for (let j = 0; j < 3; j++) {
        const h = q(0.17, 0.794),
          y = tip[1] * h;
        const b = x + q(-0.176, 0.192),
          z = tip[2] * h + 0.258;
        m.quad(
          [b - 0.156, y, z],
          [b, y - 0.109, z + 0.077],
          [b + 0.146, y, z],
          [b, y + 0.12, z + 0.062],
          petals,
          M.leaf,
        );
      }
    }
  }

  // One quad per pane keeps the side walls and narrow streets detailed even
  // on the far side of the island, without spending a box on each window.
  function pane(m, x, y, z, w, h, color, material = M.glass) {
    const l = x - w * 0.5,
      r = x + w * 0.5;
    m.quad([l, y, z], [r, y, z], [r, y + h, z], [l, y + h, z], color, material);
  }

  function windowGlass(m, s, q, x, y, z, w, h, street = true) {
    const lit = q() < (s.night ? 0.58 : s.north ? 0.28 : 0.119);
    const glass = lit ? mix(0xff9543, 0xffedaf, q()) : mix(0x123e54, 0x37758b, q());
    // Keep the blind on the street face. On the other three walls, put
    // its shadow and a strip of sky directly in the glass vertices.
    const left = x - w / 2, right = x + w / 2;
    const top = lit ? tint(glass, 0.81) : mix(glass, 0xa2d7ee, street ? 0.29 : 0.18);
    m.quad([left,y,z,glass], [right,y,z,glass], [right,y+h,z,top], [left,y+h,z,top],
      null, lit ? M.light : M.glass);
    if (w>1.8) pane(m,x,y+h*.76,z+.017,w,.054,iron,M.metal);
    if (w>1.8) pane(m,x,y-.054,z+.021,w+.13,.083,cream,M.paint);
    if (!street) return;
    // Short, independently lowered sun blinds. Derive their lengths from
    // the bay location so a lighting change never moves a window.
    const blind = .09 + .078*Math.cos(x*16+y+m.x);
    pane(m,x,y+h*(1-blind),z+.025,w,blind*h,tint(s.wall,.84),M.fabric);
  }

  function canopyStripe(m, w, d, color) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = w * (i / n - 0.5),
        b = w * ((i + 1) / n - 0.5),
        col = i % 2 ? cream : color;
      m.quad([a, 0, 0], [a, -0.41, d], [b, -0.41, d], [b, 0, 0], col, M.fabric);
      pane(m, (a + b) * 0.5, -0.633, d, b - a, 0.223, col, M.fabric);
    }
  }

  function roof(m, s, w, d, q) {
    const x = w * 0.5 + 0.34,
      z = d * 0.5 + 0.32;
    const tile = s.snow ? 0xd4e7f2 : tint(s.roof, q(0.76, 1.14));
    const material = s.snow ? M.snow : M.wood;
    if (s.north || s.style === "works") {
      const height = w * (s.north ? 0.442 : 0.234);
      for (const a of [m, m.at(0, 0, 0, Math.PI)]) {
        a.tri([-x, 0, z], [x, 0, z], [0, height, z], s.shade, M.wood);
        a.quad([-x, 0, -z], [-x, 0, z], [0, height, z], [0, height, -z], tile, material);
        for (const side of [-1, 1])
          a.rod([side * x, 0, z + 0.045], [0, height, z + 0.045], 0.105, 0.105, cream, M.paint, 4);
        pane(a, 0, height * 0.145, z + 0.03, 0.87, height * 0.336, 0x263e48);
      }
      m.box(-x * 0.61, height * 0.64, -0.36, 0.74, height * 0.83, 0.68, s.stone, M.rock);
      m.box(-x * 0.61, height * 1.065, -0.36, 0.9, 0.16, 0.84, iron);
    } else if (s.city || s.style === "adobe" || s.style === "dome") {
      m.box(0, 0.068, 0, 2 * x, 0.254, 2 * z, cream);
      m.box(-w * 0.27, 0.711, -d * 0.185, 0.344 * w, 1.23, 0.467 * d, s.shade);
      if (s.style === "dome" && q() < 0.36) {
        const crown = m.at(0.179 * w, 0.192, 0);
        const r = w * 0.196;
        crown.turn(
          [
            [0, r, s.accent],
            [0.36 * r, r, s.roof],
            [0.73 * r, 0.838 * r, s.roof],
            [1.079 * r, 0.372 * r, s.accent],
            [1.192 * r, 0.056, amber],
          ],
          11,
          M.paint,
        );
      } else {
        m.box(0, 0.38, z - 0.125, 2 * x, 0.493, 0.244, s.wall);
        if (s.style === "adobe")
          for (let i = -2; i <= 2; i++)
            m.box(w * i * 0.201, 0.716, z - 0.121, w * 0.096, 0.4, 0.369, s.shade);
      }
    } else {
      const h = w * (s.style === "porch" ? 0.34 : 0.237);
      const edge = s.style === "eaves" ? 0.386 : 0;
      const ridge = w * 0.23;
      for (const a of [m, m.at(0, 0, 0, Math.PI)]) {
        const left = [-x, edge, z],
          right = [x, edge, z];
        const back = [x, edge, -z],
          u = [-ridge, h, 0],
          v = [ridge, h, 0];
        if (edge) {
          const center = [0, 0, z];
          a.quad(left, center, [0, h, 0], u, tile, material);
          a.quad(center, right, v, [0, h, 0], tile, material);
          a.tri([-x, 0, z], center, left, s.roof, material);
          a.tri(center, [x, 0, z], right, s.roof, material);
          a.rod(right, v, 0.11, 0.08, amber, M.metal, 5);
        } else a.quad(left, right, v, u, tile, material);
        a.tri(right, back, v, tint(tile, 0.8), material);
      }
      m.box(0, h, 0, 2 * ridge + 0.36, 0.165, 0.22, tile, material);
      if (edge) m.box(0, edge * 0.48, 0, 2 * x - 0.36, edge, 2 * z - 0.35, s.roof, M.wood);
    }
  }

  function house(m, s, q, w, d, floors, shop = false) {
    const h = floors * 2.83 + 0.28;
    const wall = mix(s.wall, s.shade, q(0.018, 0.919));
    const trim = q() < 0.35 ? s.roof : s.accent;
    m.box(0, h / 2 - 0.16, 0, w, h + 0.32, d, wall, s.north ? M.wood : M.matte);
    m.box(0, h - 0.031, 0, w + 0.379, 0.215, d + 0.387, cream);
    m.box(0, 0.143, 0, w + 0.117, 0.287, d + 0.159, tint(s.stone, 0.82), M.rock);
    for (let i = 0; i < 4; i++) {
      const f = m.at(0, 0, 0, HALF * i);
      const span = i % 2 ? d : w,
        z = (i % 2 ? w : d) * 0.5 + 0.034;
      const bays = span > 5.85 ? 3 : 2;
      for (let j = 0; j < floors; j++) {
        const y = j * 2.83 + 0.76;
        for (let k = 0; k < bays; k++) {
          const x = ((k + 0.5) / bays - 0.5) * span,
            width = (span / bays) * 0.53;
          if (!i && !j && k === 1) {
            pane(f, x, 0, z, width * 1.17, 2.218, slate, M.wood);
            pane(f, x, 1.886, z + 0.019, width, 0.248, s.night ? s.accent : warm, M.light);
            continue;
          }
          const opening = shop && !i && !j;
          const size = opening ? width * 1.56 : width;
          pane(f, x, y - 0.152, z, size + 0.247, 1.711, cream, M.paint);
          windowGlass(f, s, q, x, y, z + 0.024, size, 1.427, i === 0);
          if (i) continue;
          if (s.north || j) pane(f, x, y, z + 0.05, 0.077, 1.459, cream, M.paint);
          if (!opening)
            for (const side of [-1, 1]) {
              pane(
                f,
                x + side * (width * 0.5 + 0.218),
                y - 0.032,
                z + 0.049,
                0.292,
                1.51,
                trim,
                M.wood,
              );
            }
        }
      }
      if (i) continue;
      if (shop) canopyStripe(f.at(0, 2.574, z), w * 0.968, 1.467, trim);
      if (floors > 1) {
        f.box(0, 2.93, z + 0.497, w * 0.923, 0.184, 1.13, cream);
        for (const height of [3.38, 3.892]) {
          pane(f, 0, height, z + 0.98, w * 0.896, 0.094, trim, M.metal);
        }
        for (let p = -4; p <= 4; p++)
          pane(f, p * 0.109 * w, 3.02, z + 0.967, 0.083, 0.941, trim, M.metal);
        for (let p = -1; p <= 1; p += 2) {
          f.box(p * w * 0.318, 3.199, z + 0.79, 0.977, 0.32, 0.475, 0x98482c, M.wood);
          pane(f, p * w * 0.318, 3.362, z + 0.967, 1.114, 0.226, 0x427232, M.leaf);
        }
      }
    }
    for (const sign of [-1,1]) {
      pane(m,sign*(w*.5-.13),0,d*.5+.108,.095,h,chrome,M.metal);
      pane(m,0,h-.29,sign*(d*.5+.078),w+.18,.135,slate,M.wood);
    }
    roof(m.at(0, h, 0), s, w, d, q);
  }

  function belfry(m, s, q) {
    const height = s.north ? 12.4 : 10.1;
    const wall = s.north ? 0xe9e3ce : s.wall;
    m.box(0, height * 0.5, 0, 4.27, height, 4.27, wall);
    m.box(0, height, 0, 4.828, 0.533, 4.828, s.shade);
    for (let i = 0; i < 4; i++) {
      const f = m.at(0, 0, 0, HALF * i);
      pane(f, 0, 1.17, 2.157, 0.542, 3.38, s.roof, M.wood);
      const dial = f.at(0, height - 2.586, 2.142);
      dial.rod([0, 0, 0], [0, 0, 0.127], 1.348, 1.348, s.roof, M.paint, 12, true);
      dial.rod([0, 0, 0.119], [0, 0, 0.173], 1.162, 1.162, cream, M.light, 12, true);
      dial.rod([0, 0, 0.209], [-0.461, 0.453, 0.209], 0.084, 0.061, slate, M.metal, 4);
      dial.rod([0, 0, 0.207], [0.826, 0.318, 0.207], 0.069, 0.058, slate, M.metal, 4);
    }
    const b = m.at(0, height + 0.24, 0);
    for (const x of [-1.6, 1.6])
      for (const z of [-1.6, 1.6]) b.box(x, 1.54, z, 0.603, 3.105, 0.603, wall);
    b.turn(
      [
        [0.684, 0.849, 0x94662a],
        [0.901, 0.801, amber],
        [1.121, 0.611, 0x987036],
        [2.046, 0.438, amber],
        [2.375, 0.199, 0xc3894c],
        [3, 0.156, 0x794622],
      ],
      8,
      M.metal,
    );
    b.box(0, 3.109, 0, 4.725, 0.328, 4.725, cream);
    const c = b.at(0, 3.253, 0);
    if (s.style === "eaves") {
      roof(c, s, 5.435, 5.435, q);
      c.box(0, 1.484, 0, 2.911, 1.426, 2.911, red, M.wood);
      roof(c.at(0, 2.154, 0), s, 3.683, 3.683, q);
    } else if (["bell", "dome", "polar"].includes(s.style)) {
      const tint = s.north ? 0x5baece : s.accent;
      c.turn(
        [
          [0, 1.92, s.roof],
          [0.42, 2.114, tint],
          [1.67, 1.842, tint],
          [2.42, 1.215, tint],
          [2.86, 0.467, tint],
          [3.086, 0.096, amber],
        ],
        14,
        s.north ? M.glass : M.paint,
      );
    } else {
      c.turn(
        [
          [0, 3.3, s.roof],
          [0.515, 2.763, s.roof],
          [4.61, 0.305, iron],
        ],
        4,
        M.metal,
        false,
        true,
        Math.PI / 4,
      );
    }
    c.rod([0, 2.681, 0], [0, 5.634, 0], 0.103, 0.054, amber, M.metal, 6);
    c.box(0, 5.59, 0, 0.263, 0.315, 0.263, warm, M.light);
  }

  // Rounded coastal hotels with staggered floor plates. The upper suites
  // step back into the hillside, ending in a glazed rooftop restaurant.
  function hotel(m, s, q, floors, wide = false) {
    const r = wide ? 5.23 : 4.15,
      band = s.night ? 0x37edff : cream;
    const glazing = s.night ? 0x1c3455 : mix(0x356981, 0x779ba8, q());
    const retreat = Math.floor(floors * 0.72);
    for (let i = 0; i < floors; i++) {
      const lip = m.at(0, i * 3.198, 0);
      const k = Math.max(0, i - retreat);
      const scale = 1 - 0.072 * k;
      const x = -0.318 * k;
      const glass = tint(glazing, q(0.73, 1.16));
      for (const j of [0,1,2,3,6,9,10,11]) {
        const wall=lip.at(x,0,0,j*TAU/12);
        pane(wall,0,.375,r*scale+.054,.126,2.825,chrome,M.metal);
        if ((i+j)%3===0) pane(wall,0,2.84,r*scale+.069,.79,.095,warm,M.light);
      }
      lip.turn(
        [
          [0, r * scale, glass, x],
          [3.239, r * scale, glass, x],
        ],
        12,
        M.glass,
        false,
        false,
      );
      lip.turn(
        [
          [0, r * scale + 0.57, band, x],
          [0.375, r * scale + 0.57, band, x],
        ],
        12,
        s.night && i % 3 === 0 ? M.light : M.matte,
        false,
        true,
      );
      for (const j of [0, 2, 4, 6, 8, 10]) {
        const b = lip.at(x, 0, 0, ((j + 0.5) * TAU) / 12);
        const z = r * scale * Math.cos(Math.PI / 12) + 0.035;
        if (q() < (s.night ? 0.76 : 0.17))
          pane(b, 0, 0.874, z, 1.599, 1.272, s.night && j === 4 ? 0xec5894 : warm, M.light);
        pane(b, r * scale * 0.194, 0.333, z + 0.014, 0.102, 2.823, s.shade, M.metal);
      }
    }
    const crown = m.at(-(floors - retreat - 1) * 0.318, floors * 3.198, 0);
    const top = r * (1 - 0.072 * (floors - retreat - 1));
    crown.turn(
      [
        [0, top + 0.486, band],
        [0.46, top + 0.486, band],
        [0.472, top * 0.791, slate],
        [2.32, top * 0.728, s.accent],
        [2.449, top * 0.959, band],
        [2.82, top * 0.954, band],
      ],
      12,
      M.metal,
    );
    crown.rod([0, 2.64, 0], [0, 6.53, 0], 0.134, 0.063, chrome, M.metal, 5);
    crown.box(0, 6.51, 0, 0.26, 0.31, 0.26, red, M.light);
  }

  // A single reserved site contains both the port and its ship. The ship's
  // +Z is along the waterfront. The landward side is its negative X.
  function findPort(world) {
    const { length } = world.track;
    const width = world.waterWidth;
    const bank = world.outside;
    const grid = world.frame(0);
    let best = -Infinity,
      position;
    // Prefer a broad front three-quarter view on the approach to a bend.
    // Avoid opportunities where the first glimpse would be directly astern.
    for (let d = 54; d < length; d += 6) {
      const m = world.frame(d).at(bank * (width + 54), 0, 0, -bank * HALF);
      if (!world.available(m, 47)) continue;
      const berth = m.at(0, 0, 29, -HALF);
      const view = (eye, sign) => {
        const dx = berth.x - eye.x,
          dz = berth.z - eye.z;
        return (sign * (dx * eye.s + dz * eye.c)) / Math.hypot(dx, dz);
      };
      const opening = Math.max(0, 1 - Math.abs(d - 111) / 116);
      const score =
        opening * (0.32 + Math.max(0, view(grid, 1))) +
        view(world.frame(d - 75), 1) +
        view(world.frame(d + 75), -1) + 10 * frontage(world, m.at(0, 0, 23), 32);
      if (score > best) {
        best = score;
        position = m;
      }
    }
    if (position) return position;

    // On an unusually congested course, move beyond the supporting line of
    // all earlier landmarks. No bend or bank can intersect that half-plane.
    const z = Math.max(
      ...world.samples.map((p) => p.z + width + 60),
      ...world.sites.map((p) => p.z + p.r + 51),
    );
    return world.base.at(world.center.x, 0, z, Math.PI);
  }

  function lamp(m, color) {
    m.rod([0, 0, 0], [0, 3.8, 0], 0.088, 0.057, slate, M.metal, 5);
    m.box(0, 0.29, 0, 0.25, 0.58, 0.25, iron, M.metal);
    m.box(0, 3.71, 0.271, 0.13, 0.12, 0.75, slate, M.metal);
    m.box(0, 3.57, 0.553, 0.354, 0.265, 0.421, color, M.light);
    m.box(0, 3.765, 0.553, 0.48, 0.12, 0.594, slate, M.metal);
  }

  function pier(world, m, berth) {
    // All coordinates below match the gangway and the four mooring lines
    // on the ocean liner. The passenger door lands at local Z = -4.
    m.box(0, -0.55, 17.4, 52.46, 3.26, 8.06, 0x596a70, M.rock);
    m.box(0, 1.238, 17.35, 52.8, 0.484, 8.7, 0xbbab93);
    m.box(0, 1.356, 21.587, 52.8, 0.248, 0.232, cream, M.paint);
    for (let i = -6; i <= 6; i++) {
      const x = i * 4;
      world.circle(m.at(x, 0, 18), 2.86);
      m.box(x, 0.146, 21.543, 0.49, 2.035, 0.407, slate, M.wood);
      m.box(x, 0.84, 21.76, 0.497, 0.2, 0.031, amber, M.paint);
      if (i < 6) {
        m.box(x + 2, 1.49, 20.149, 3.52, 0.022, 0.091, cream, M.paint);
        m.box(x + 2, 0.575, 21.46, 3.7, 0.26, 0.23, 0x344c56, M.wood);
      }
    }
    for (const x of [-22,-10,10,22]) {
      m.ladder(x,21.73,-.71,1.48);
      for (const offset of [-.78,.78])
        m.box(x+offset,1.356,21.72,.79,.18,.07,red,M.paint);
    }
    for (const z of [-20, -11, 11, 20]) {
      const b = berth.at(-7.8, 1.48, z);
      b.box(0, 0.041, 0, 0.54, 0.082, 0.64, iron, M.metal);
      b.rod([0, 0.076, 0], [0, 0.251, 0], 0.135, 0.129, slate, M.metal, 8);
      b.rod([0, 0.211, 0], [0, 0.311, 0], 0.194, 0.197, amber, M.paint, 8, true);
    }
    // Walkway between the pier and the first street.
    m.box(0, 0.69, 12.95, 39.6, 2.59, 6.287, 0x968577, M.rock);
    for (let i = 0; i < 4; i++) m.box(0, 1.418 + 0.131 * i, 16.98 - 0.34 * i, 12, 0.357, 0.35, cream);
    for (const x of [-24.8, -14.5, 14.5, 24.8]) lamp(m.at(x, 1.48, 18.19), warm);
    for (const side of [-1, 1]) {
      const walk = m.at(side * 15.3, 1.48, 16.83);
      for (let i = -4; i <= 4; i++) walk.box(i * 1.95, 0.524, 0, 0.085, 1.05, 0.085, iron, M.metal);
      for (const h of [0.45, 1.043]) walk.box(0, h, 0, 15.731, 0.064, 0.067, cream, M.paint);
      const bench = m.at(20 * side, 1.479, 18.26);
      for (const xx of [-1.005, 1.005]) bench.box(xx, 0.27, 0, 0.093, 0.54, 0.58, slate, M.metal);
      bench.box(0, 0.562, 0, 2.6, 0.083, 0.69, 0xb77b46, M.wood);
      bench.box(0, 0.86, -0.279, 2.6, 0.361, 0.094, 0x95623c, M.wood);
    }
  }

  function terrace(m, w, d) {
    m.box(0, -0.523, 0, w, 1.036, d, 0x897c6e, M.rock);
    m.box(0, -0.158, 0, w + 0.26, 0.319, d + 0.34, 0xd3c5a8);
    for (let i = 0; i < 5; i++) {
      const x = w * (i - 2) * 0.201;
      m.rod([x, -0.314, d * 0.43], [x, -3.84, -d * 0.144], 0.242, 0.326, iron, M.metal, 4);
      m.box(x, -2.14, -d * 0.177, 0.664, 4.23, 1.23, 0x887567, M.rock);
    }
  }

  function portTown(world, m, s, q) {
    const second = q(11.9, 14.6),
      summit = second + q(9.8, 13.1);
    bluff(m.at(0, 0, -4.7), s, q, 33.7, 21.5, -3, 2.1, 17.35);
    bluff(m.at(0, 0, -10.65), s, q, 27.7, 15.2, 0.3, second, 12.493);
    bluff(m.at(0, 0, -18.95), s, q, 21.9, 10.38, second - 4, summit);
    m.box(0, 0.061, 8.162, 49.34, 4.114, 7.99, tint(s.stone, 0.82), M.rock);
    m.box(0, 2.046, 8.73, 49.75, 0.191, 8.43, cream);
    for (const x of [-21.2, -13.6, -5.56, 5.56, 13.6, 21.2]) {
      const front = m.at(x, 2.137, q(8.09, 8.79), q(-0.044, 0.044));
      house(front, s, q, q(6.32, 7.04), q(5.43, 6.17), q() < 0.29 ? 1 : 2, true);
    }
    // Break the facade with a shaded square, a stair and roadside greenery.
    for (const x of [-2.64, 2.64])
      tree(m.at(x, 1.955, 13.436, x < 0 ? 2.45 : 0.42), s, q, q(5.8, 7.59));
    for (const x of [-19.071, -11, 11, 19.071]) {
      shrub(m.at(x, 1.946, 14.219), s, q, 1.02);
      lamp(m.at(x * 0.864, 1.957, 14.855), s.night ? s.accent : warm);
    }
    const lane = m.at(0, second, -2.47);
    terrace(lane, 40.5, 8.655);
    for (let i = -2; i <= 2; i++) {
      const width = q(5.935, 7.17);
      const cottage = lane.at(i * 7.755, 0, q(-0.469, 0.238), q(-0.12, 0.12));
      house(cottage, s, q, width, 5.89, i === 0 || q() > 0.55 ? 2 : 1);
      shrub(cottage.at(2.23, 0, 3.575), s, q, 0.873);
    }
    for (const side of [-1, 1]) {
      const corner = m.at(21.3 * side, second, -9.6, q(0, TAU));
      tree(corner, s, q, 7.556);
      tree(corner.at(1.47, 0, 2.637), s, q, 4.683);
      shrub(corner.at(-0.744, 0, 1.076), s, q, 1.386);
    }
    const high = m.at(0, summit, -18.947);
    if (s.city) {
      hotel(high.at(-11, 0, 0), s, q, 7);
      hotel(high.at(0, 0, -0.353), s, q, s.night ? 13 : 10, true);
      hotel(high.at(11.5, 0, 0.375), s, q, 5);
    } else {
      if (["porch", "bell"].includes(s.style)) hotel(high.at(-10, 0, -0.651), s, q, 5, true);
      else house(high.at(-10.2, 0, 0), s, q, 8.83, 6.83, 3);
      belfry(high.at(0.15, 0, -1.784), s, q);
      house(high.at(10.47, 0, -0.558), s, q, 8.567, 7.037, 2);
      for (const x of [-4.78, 4.615]) tree(high.at(x, 0, 2.048), s, q, q(5.1, 7.8));
    }
    // At low tide the dark piled wall still reaches below every wave trough.
    for (const sign of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const t = i * 0.695 + 0.429;
        const rock = m.at(sign * (27 + 2 * Math.cos(t)), 0, 6.3 - i * 2.7, t);
        rock.turn(
          [
            [-2, 4.028, tint(s.stone, 0.641)],
            [3.554, 2.881, s.stone],
            [q(4.44, 7.17), 2.139, tint(s.stone, 1.12)],
          ],
          7,
          M.rock,
          false,
        );
      }
    for (const x of [-18.18, -10.76, -4.41, 3.54, 10.824, 17.047]) {
      planter(lane.at(x, 0, 4.562), s, q, q(0.87, 1.22));
    }
    for (const x of [-15.03, -6.244, 7.562, 15.68]) {
      planter(high.at(x, 0, 8.376), s, q, q(1.136, 1.793));
    }
  }

  // Extra height between the carrier and its cabin accommodates the steep
  // section of the wire above the lower station.
  const hanger = 2.14;
  function tramStation(m, s, foot, side) {
    const y = foot + 3.21;
    const roof = y + hanger;
    // The stone towers double as lift shafts. The glazed observation deck
    // and stair bridge orientate the stations toward separate streets.
    m.box(0, y * 0.5 - 1.446, 0, 4.458, y + 1.6, 4.207, s.stone, M.rock);
    for (let i = 0; i < 4; i++) {
      const wall = m.at(0, 0, 0, i * HALF);
      const z = i % 2 ? 2.254 : 2.141;
      pane(wall, 0, 0.42, z, 2.879, y - 1.193, 0x243b4c, M.glass);
      for (let j = 2.15; j < y - 0.973; j += 2.751) {
        pane(wall, 0, j, z + 0.036, 2.993, 0.182, chrome, M.metal);
        pane(wall, 0.918, j - 0.488, z + 0.047, 0.054, 0.472, warm, M.light);
      }
    }
    for (const x of [-2.147, 2.147]) {
      for (const z of [-1.798, 1.798]) {
        m.rod([x, -2, z], [x, roof + 3.738, z], 0.234, 0.169, iron, M.metal, 5);
      }
      m.rod(
        [x, roof + 3.67, 1.798 * side],
        [x, roof + 3.67, 4.085 * side],
        0.131,
        0.131,
        chrome,
        M.metal,
        5,
      );
      m.rod(
        [x, roof + 1.469, 1.798 * side],
        [x, roof + 3.67, 4.085 * side],
        0.112,
        0.112,
        iron,
        M.metal,
        5,
      );
    }
    m.box(0, roof + 3.67, 4.085 * side, 4.478, 0.209, 0.274, iron, M.metal);
    for (const x of [-0.233, 0.233])
      m.box(x, roof + 3.507, 4.085 * side, 0.139, 0.356, 0.478, slate, M.metal);
    m.box(0, y - 0.358, 0, 5.04, 0.716, 4.544, cream);
    m.box(0, roof + 3.961, 0, 5.262, 0.447, 4.779, s.roof, M.metal);
    for (const side of [-1, 1]) {
      m.box(2.172 * side, y + 0.53, 0, 0.107, 1.073, 4.213, s.accent, M.paint);
      m.box(0, roof + 3.683, 2.196 * side, 4.814, 0.098, 0.119, warm, M.light);
    }
  }

  function cableCar(world, m, s, low, high, phase) {
    const x = -24.429,
      z = 13.013,
      dx = 8.04,
      dz = -25.8;
    const axis = Math.atan2(dx, dz),
      length = Math.hypot(dx, dz);
    const end = m.at(x, 0, z, axis);
    tramStation(end, s, low, 1);
    tramStation(end.at(0, 0, length), s, high, -1);
    // The suspension follows the same sagging wire as the trolley. A cosine
    // decelerates at both stations, including when a replay runs in reverse.
    // A straight run under the guide rollers lets the entire cabin clear
    // both the roof at departure and the floor on arrival.
    const height = (u) => {
      const a = Math.max(0, Math.min(1, (length * u - 4.085) / (length - 8.17)));
      return low + 6.489 + hanger + (high - low) * a - 3.77 * a * (1 - a);
    };
    const at = (u, side) => [side, height(u), length * u];
    for (const side of [-0.233, 0.233]) {
      const roller = 4.085 / length;
      let prev = at(0, side);
      for (let i = 0; i <= 12; i++) {
        const next = at(roller + ((1 - 2 * roller) * i) / 12, side);
        end.rod(prev, next, 0.047, 0.047, iron, M.metal, 4);
        prev = next;
      }
      end.rod(prev, at(1, side), 0.047, 0.047, iron, M.metal, 4);
    }
    const trolley = world.move(end, (t) => {
      const u = 0.5 - 0.498 * Math.cos(t * 0.432 + phase);
      return [0, height(u), length * u, 0, 0, 0.017 * Math.sin(t * 1.711)];
    });
    trolley.batch.motion.traffic="tram";
    trolley.box(0, -0.033, 0, 0.817, 0.253, 0.738, slate, M.metal);
    const car = trolley.at(0, -hanger, 0);
    for (const sign of [-1, 1]) {
      car.rod([0.334 * sign, hanger, 0], [0.71 * sign, -0.646, 0], 0.082, 0.082, chrome, M.metal, 5);
      car.rod([0.71 * sign, -0.646, -0.87], [0.563 * sign, 0.263, 0], 0.062, 0.062, iron, M.metal, 5);
      car.rod([0.71 * sign, -0.646, 0.87], [0.563 * sign, 0.263, 0], 0.062, 0.062, iron, M.metal, 5);
    }
    car.box(0, -0.713, 0, 2.796, 0.246, 2.973, cream);
    car.box(0, -1.456, 0, 2.458, 1.282, 2.694, 0x1d5469, M.glass);
    car.box(0, -2.389, 0, 2.657, 0.849, 2.826, red, M.paint);
    car.box(0, -2.861, 0, 2.413, 0.179, 2.548, iron, M.metal);
    for (const side of [-1, 1]) {
      for (const i of [-1, 0, 1]) car.box(side * 1.244, -1.481, i * 1.31, 0.123, 1.528, 0.121, cream);
      car.box(0,-.94,side*1.36,2.38,.093,.092,iron,M.metal);
      for (const offset of [-.93,.93])
        car.box(offset,-2.523,side*1.42,.28,.18,.055,cream,M.light);
      car.box(0, -2.188, side * 1.421, 2.267, 0.154, 0.072, warm, M.light);
      car.box(0, -1.46, side * 1.355, 0.118, 1.393, 0.087, cream);
    }
  }

  function tramSteps(m, s) {
    m.box(1.379, 2.93, 0, 3.114, 0.56, 2.686, cream);
    for (let i = 0; i < 13; i++) {
      const h = 3.21 * (1 - i / 13),
        x = 3.092 + i * 0.397;
      m.box(x, h * 0.5 - 0.151, 0, 0.41, h + 0.302, 2.506, s.stone, M.rock);
      m.box(x, h - 0.051, 0, 0.422, 0.106, 2.641, cream);
    }
    for (const z of [-1.203, 1.203]) {
      m.rod([2.986, 4.18, z], [8.156, 1.108, z], 0.081, 0.081, iron, M.metal, 5);
      for (let i = 0; i < 4; i++)
        m.box(3.121 + i * 1.589, 3.643 - 0.976 * i, z, 0.122, 1.104, 0.122, slate, M.metal);
    }
  }

  function hillTown(world, m, s, q) {
    const lo = q(6.63, 9.12),
      mid = lo + q(8.617, 12.474),
      high = mid + q(10.24, 13.248);
    bluff(m.at(1, 0, -1.86), s, q, 25.389, 20.843, -2.581, lo, 17.502);
    bluff(m.at(2.28, 0, -7.75), s, q, 18.729, 14.617, lo - 3.007, mid, 11.379);
    bluff(m.at(0.847, 0, -13.276), s, q, 12.682, 7.865, mid - 3.865, high);
    const low = m.at(1.427, lo, 11.488);
    terrace(low, 37.14, 8.081);
    for (const x of [-14.746, -7.352, 0.158, 7.301, 14.717]) {
      const site = low.at(x, 0, q(-0.484, 0.202), q(-0.104, 0.104));
      house(site, s, q, q(5.453, 6.948), 5.851, q() < 0.51 ? 1 : 2, true);
    }
    const second = m.at(2.444, mid, -0.886);
    terrace(second, 26.584, 8.881);
    for (const x of [-8.766, 0, 8.766])
      house(second.at(x, 0, 0, q(-0.076, 0.084)), s, q, 7.418, 6.453, 2);
    const top = m.at(0, high, -13.665);
    if (s.city) hotel(top.at(2.53, 0, 0), s, q, 6, true);
    else {
      belfry(top.at(-3.834, 0, 0), s, q);
      house(top.at(5.188, 0, 0), s, q, 7.746, 6.125, 2);
    }
    m.box(-18.883, lo * 0.5 - 0.393, 13.145, 5.206, lo + 1.046, 4.176, s.stone, M.rock);
    m.box(
      -10.671,
      (high + mid) * 0.5 - 0.46,
      -12.952,
      5.631,
      high - mid + 1.02,
      4.518,
      s.stone,
      M.rock,
    );
    tramSteps(m.at(-24.13, lo, 13.061), s);
    tramSteps(m.at(-16.063, high, -12.879), s);
    cableCar(world, m, s, lo, high, q(0, TAU));
    for (const x of [-15.823, 17.114]) {
      tree(m.at(x, lo, 6.874, q(0, TAU)), s, q, x < 0 ? 5.023 : 7.78);
      shrub(m.at(x, lo, 7.68), s, q, 1.532);
    }
    for (const x of [-11.4, 8.084]) {
      shrub(m.at(x, mid, 2.587), s, q, 0.947);
      shrub(m.at(x + 1.02, mid, 2.893), s, q, 0.657);
    }
    // A row of twin-colour bathhouse awnings below the old town.
    const arcade = m.at(0, 0, 18.943);
    arcade.box(0, 0.118, 0, 32.414, 2.59, 4.15, 0x907c67, M.rock);
    arcade.box(0, 1.492, 0, 32.784, 0.314, 4.55, cream);
    for (let i = -3; i <= 3; i++) {
      const hut = arcade.at(i * 4.284, 1.648, -0.579);
      const color = i % 2 ? s.accent : s.roof;
      hut.box(0, 1.284, 0, 3.537, 2.568, 2.306, cream, M.wood);
      pane(hut, 0, 0, 1.182, 2.43, 2.177, 0x233d46);
      for (const x of [-1.483, 1.483]) {
        hut.box(x, 1.187, 1.206, 0.207, 2.37, 0.22, color, M.paint);
        hut.box(x, 0.45, 1.227, 0.299, 0.89, 0.311, chrome, M.metal);
      }
      pane(hut, 0, 0.067, 1.27, 0.086, 2.019, chrome, M.metal);
      pane(hut, 0, 1.674, 1.265, 2.566, 0.113, s.night ? s.accent : warm, M.light);
      canopyStripe(hut.at(0, 2.5, 1.091), 3.798, 1.206, color);
      hut.box(0, 2.556, 0, 3.862, 0.188, 2.685, color, M.paint);
      if (s.north || s.style === "works") {
        const v = hut.at(0, 2.64, 0);
        for (const dir of [-1, 1]) {
          v.quad(
            [-1.935, 0, 1.414 * dir],
            [1.935, 0, 1.414 * dir],
            [1.935, 0.953, 0],
            [-1.935, 0.953, 0],
            s.snow ? white : color,
            s.snow ? M.snow : M.wood,
          );
          v.tri(
            [dir * 1.927, 0, 1.405],
            [dir * 1.927, 0, -1.405],
            [dir * 1.927, 0.95, 0],
            cream,
            M.wood,
          );
        }
      } else if (i % 2 !== 0) {
        shrub(hut.at(0.441, 2.597, -0.37), s, q, 0.903);
        shrub(hut.at(-0.913, 2.575, -0.38), s, q, 1.294);
      }
      world.circle(hut, 2.075);
    }
    for (const side of [-1, 1]) lamp(arcade.at(side * 15.65, 1.644, 1.521), warm);
    for (const x of [-15.746, -10.554, -3.435, 4.48, 11.227, 16.425]) {
      planter(low.at(x, 0, 4.446), s, q, q(0.82, 1.136));
    }
    for (const x of [-11.108, -4.975, 4.961, 11.336]) {
      planter(second.at(x, 0, 4.737), s, q, q(0.874, 1.27));
    }
    tree(m.at(20.475, lo, 6.717, -0.786), s, q, 7.121);
    shrub(m.at(19.675, lo, 7.21), s, q, 1.718);
    shrub(m.at(20.729, lo, 7.117), s, q, 0.909);
    tree(m.at(14.75, mid, -3.294, -0.97), s, q, 6.745);
    shrub(m.at(15.419, mid, -2.948), s, q, 1.273);
  }

  function parasol(m, color) {
    m.rod([0, 0, 0], [0, 2.614, 0], 0.052, 0.044, iron, M.metal, 6);
    for (let i = 0; i < 10; i++) {
      const shade = i % 2 ? white : color;
      const point = (j) => [1.69 * Math.cos((j * TAU) / 10), 1.987, 1.69 * Math.sin((j * TAU) / 10)];
      const a = point(i),
        b = point(i + 1);
      m.tri(a, [0, 2.6, 0], b, shade, M.fabric);
      m.quad([a[0], 1.807, a[2]], a, b, [b[0], 1.807, b[2]], tint(shade, 0.87), M.fabric);
    }
    for (const dir of [-1, 1]) {
      const seat = m.at(dir * 0.692, 0, 0.825, dir * 0.088);
      seat.box(0, 0.248, 0, 0.803, 0.184, 1.387, white);
      seat.quad(
        [-0.404, 0.339, -0.596],
        [0.404, 0.339, -0.596],
        [0.404, 0.971, -1.053],
        [-0.404, 0.971, -1.053],
        color,
        M.fabric,
      );
      for (const z of [-0.547, 0.532]) seat.box(0, 0.086, z, 0.667, 0.172, 0.139, iron, M.metal);
    }
  }

  function pool(m) {
    const rim = 0xe1e7d8;
    m.box(0, -0.196, 0, 12.479, 0.483, 5.9, rim);
    m.box(0, 0.285, 0, 11.967, 0.641, 5.612, 0x24baca, M.glass);
    for (const side of [-1, 1]) {
      m.box(side * 6.194, 0.367, 0, 0.467, 0.785, 5.941, rim);
      m.box(side * 6.162, 0.774, 0, 0.481, 0.072, 5.952, white);
    }
    m.box(0, 0.338, -2.899, 12.263, 0.746, 0.318, rim);
    // Raised infinity edge and a narrow overflow down to the sea. The
    // front face stays visible even from below the level of the pool.
    m.box(0, -0.367, 2.856, 12.417, 0.12, 0.204, 0x49e6eb, M.light);
    for (const side of [-1, 1]) {
      const x = side * 3.746;
      m.box(x, 0.193, 2.875, 4.492, 0.818, 0.122, 0x0e8498, M.glass);
      const sign = side * 0.128;
      m.quad(
        [x - 2.084, 0.109, 2.955],
        [x + 2.097, 0.109, 2.955],
        [x + 2.066, 0.318, 2.955],
        [x - 2.015 + sign, 0.231, 2.955],
        0x64ced5,
        M.glass,
      );
    }
    const surface = m.y;
    const levels = [
      [0.62, 2.843],
      [0.538, 3.126],
      [0.122, 3.514],
      [-surface * 0.479, 3.926],
      [-surface + 0.139, 4.216],
    ];
    for (let i = 0; i < levels.length - 1; i++) {
      const [y, z] = levels[i],
        [v, w] = levels[i + 1];
      const a = 1.408 + i * 0.054,
        b = a + 0.054;
      m.quad([-b, v, w], [b, v, w], [a, y, z], [-a, y, z], i < 2 ? 0x70e2fb : 0xc2ecec, M.falls);
    }
    for (let i = -1; i <= 1; i++)
      m.box(
        i * 0.962,
        0.153 - surface,
        4.208,
        0.983,
        0.074,
        0.827 + (i === 0 ? 0.85 : 0),
        0xd6f3eb,
        M.falls,
      );
  }

  function lodge(m, s, q, terraced) {
    // Floor-to-ceiling sea views framed by continuous white cantilevers.
    // A tall chimney on the inland elevation fixes the roof to the slope.
    const wall = s.north ? tint(s.shade, 0.926) : mix(s.wall, white, 0.539);
    for (let j = 0; j < 2; j++) {
      const w = j ? 11.8 : 15.846,
        d = j ? 6.49 : 7.502;
      const room = m.at(j ? (terraced ? -2.246 : 1.946) : 0, j * 3.384, j ? -0.288 : 0);
      room.box(0, 1.649, 0, w, 3.321, d, s.north ? 0x714c35 : wall, s.north ? M.wood : M.matte);
      const lip = room.at(0, 0, d * 0.5);
      room.box(0, 3.307, 0.433, w + 1.37, 0.32, d + 2.625, cream);
      for (const side of [-1, 1]) {
        const face = room.at(0, 0, 0, side * HALF);
        windowGlass(face, s, q, 0, 0.529, w * 0.5 + 0.036, d * 0.846, 2.193);
        for (let i = -1; i <= 1; i++)
          pane(face,i*d*.221,.152,w*.5+.124,.127,2.811,iron,M.metal);
        lip.box(side * w * 0.397, 1.537, 0.329, 0.653, 3.118, 0.731, s.stone, M.rock);
      }
      const lanes = j ? 4 : 6;
      for (let i = 0; i < lanes; i++) {
        const k = (i + 0.5) / lanes - 0.5;
        windowGlass(lip, s, q, k * w * 0.751, 0.152, 0.096, (w * 0.744) / lanes, 2.879);
        pane(lip,k*w*.751,2.72,.211,w*.666/lanes,.123,s.night ? s.accent : warm,M.light);
        pane(lip,(i/lanes-.5)*w*.751,-.066,.259,.116,3.244,iron,M.metal);
      }
      if (j) {
        for (let k=-3;k<=3;k++)
          pane(lip,k*w*.153,0,1.889,.076,1.095,chrome,M.metal);
        lip.box(0, 0.49, 1.812, w + 0.619, 0.978, 0.101, 0x679ea9, M.glass);
        lip.box(0, 1.052, 1.833, w + 0.763, 0.093, 0.119, white, M.paint);
        if (terraced || s.north) roof(room.at(0, 3.49, 0), s, w + 0.76, d + 1.226, q);
        else {
          const shade = room.at(0, 3.462, 0.779);
          for (let side of [-1, 1]) shade.box(side * 4.227, 0.961, 0, 0.208, 1.934, 4.946, wall);
          for (let i = 0; i < 9; i++)
            shade.box((i - 4) * 1.167, 1.998, 0, 0.479, 0.178, 5.546, 0xab713d, M.wood);
          shade.box(0, 1.874, 0, 9.057, 0.162, 0.26, slate, M.metal);
        }
      }
    }
    m.box(terraced ? 5.093 : -4.919, 3.897, -2.839, 1.371, 7.785, 1.878, s.stone, M.rock);
  }

  function villaIsland(world, m, s, q, terraced) {
    const low = terraced ? q(4.217, 5.156) : q(2.76, 3.494);
    const high = low + (terraced ? q(7.5, 9.6) : q(4.6, 5.83));
    bluff(m.at(0, 0, -1.82), s, q, 17.146, 14.074, -2.776, low);
    bluff(m.at(0, 0, -6.271), s, q, 13.376, 8.973, low - 1.339, high, 7.052);
    const street = m.at(0, high, -4.573);
    terrace(street, 20.393, 10.835);
    lodge(street.at(-0.894, 0, -0.642), s, q, terraced);
    const patio = m.at(-1.16, low, 7.844);
    terrace(patio, 20.971, 10.195);
    pool(patio.at(-1.869, 0, 2.281));
    parasol(patio.at(7.771, 0, 0.72), s.accent);
    tree(patio.at(-9.037, 0, -1.948, 2.17), s, q, 7.194);
    tree(m.at(12.387, low, -0.925, -0.876), s, q, q(6.364, 9.339));
    shrub(patio.at(6.227, 0, -3.466), s, q, 1.35);
    shrub(patio.at(3.177, 0, -3.921), s, q, 1.254);
    shrub(street.at(-9.101, 0, 3.267), s, q, 1.473);
    // Broad flights of steps descend to the pool deck, with a second
    // flight down to a small timber tender landing at the water's edge.
    for (let i = 0; i < 17; i++) {
      const y = low + ((high - low) * (i + 1)) / 17,
        z = 6.91 - 0.39 * i;
      m.box(8.484, y - 0.212, z, 2.209, 0.421, 0.419, cream);
      if (i % 3 === 0) m.box(8.518, y - 0.196, z + 0.222, 1.788, 0.09, 0.071, warm, M.light);
    }
    for (const x of [7.481, 9.487]) {
      m.rod([x, low - 0.251, 7.041], [x, high - 0.266, 0.334], 0.167, 0.167, iron, M.metal, 5);
      m.rod([x, low + 1.177, 7.041], [x, high + 0.906, 0.334], 0.054, 0.054, cream, M.paint, 6);
      for (let i = 0; i < 5; i++) {
        const t = i * 0.25,
          y = low + t * (high - low),
          z = 7.04 - 6.708 * t;
        m.box(x, y + 0.438, z, 0.067, 1.51, 0.067, iron, M.metal);
      }
    }
    const dock = m.at(6.5, 1.048, 15.224);
    dock.box(0, -0.196, 0, 9.421, 0.392, 2.784, 0x976440, M.wood);
    for (let i = -2; i <= 2; i++) {
      for (const z of [-1.167, 1.167])
        dock.rod([2.24 * i, -3, z], [2.24 * i, 0.41, z], 0.178, 0.15, slate, M.wood, 6, true);
    }
    for (let i = 0; i < 8; i++) {
      const h = ((low - dock.y) * (i + 1)) / 8;
      dock.box(1.283, h * 0.5, -0.658 - i * 0.328, 2.074, h, 0.34, 0xbf8656, M.wood);
    }
    lamp(dock.at(-3.672, 0, -0.736), warm);
    for (const x of [-8.512, -5.5, 2.875, 5.669]) {
      planter(street.at(x, 0, 5.766), s, q, q(0.912, 1.175));
    }
    world.circle(dock, 1.093);
  }

  // At a bend the street can face the camera only after it has left the
  // near field. Measure the length of the usable view along the spline,
  // independent of the direction selected for this race.
  function frontage(world, target, span = 45) {
    let near = 0, visible = 0, nearBack = 0, visibleBack = 0;
    const reach = 114 + (world.track.runoff || 0);
    for (const p of world.samples) {
      const x = target.x - p.x, z = target.z - p.z, r2 = x*x + z*z;
      if (r2 >= reach*reach) continue;
      const range = Math.sqrt(r2);
      const ahead = x*p.s + z*p.c;
      if (Math.abs(ahead) <= .712*range || x*target.s + z*target.c >= -.325*range) continue;
      if (ahead > 0) {
        visible += 1.5;
        if (range < 114) near += 1.5;
      } else {
        visibleBack += 1.5;
        if (range < 114) nearBack += 1.5;
      }
    }
    return Math.min(1, near / 13, nearBack / 13, visible / span, visibleBack / span);
  }

  function neighborhood(world, t, side, radius, margin, build) {
    // At a hairpin an island in the middle of the bend often stays entirely
    // behind the rider. Score both approaches from the chase camera and
    // favour a street facing the rider for several seconds in each direction.
    const { length } = world.track;
    const width = world.waterWidth;
    let best = -Infinity,
      reach,
      bank;
    for (let shift = -0.143; shift <= 0.144; shift += 0.011) {
      const d = (t + shift) * length;
      const p = world.frame(d);
      for (const sign of [side, -side]) {
        const m = p.at(sign * (width + radius + margin), 0, 0, -sign * HALF);
        if (!world.available(m, radius)) continue;
        const approach = (dir) => {
          let score = 0;
          for (const distance of [42, 68, 94]) {
            const eye = world.frame(d - dir * distance);
            const x = m.x - eye.x + 7 * dir * eye.s,
              z = m.z - eye.z + 7 * dir * eye.c;
            const range = Math.hypot(x, z);
            const ahead = ((x * eye.s + z * eye.c) * dir) / range;
            const facing = -(x * m.s + z * m.c) / range;
            score += Math.max(0, ahead - 0.65) * Math.max(0, facing);
          }
          return score;
        };
        const a = approach(1),
          b = approach(-1);
        const score = 0.62 * a + 0.38 * b + 0.58 * Math.min(a, b) - Math.abs(shift) * 2.12
          + 6 * frontage(world, m);
        if (score > best) {
          best = score;
          reach = d;
          bank = sign;
        }
      }
    }
    // If the local reach hides a facade in reverse, widen the search.
    // The full disk still has to clear the navigable water and other sites.
    if (best < 5.6) {
      let bestView = -Infinity;
      const inset = 6.05;
      for (let i=0; i<world.samples.length; i+=3) {
        const d = 1.5*i, delta = Math.abs(t-d/length);
        const separation = Math.min(delta, 1-delta);
        for (const sign of [side,-side]) {
          const m=world.samples[i].at(sign*(width+radius+inset),0,0,-sign*HALF);
          const score = frontage(world,m)-separation*.08;
          if (score <= bestView || !world.available(m,radius)) continue;
          bestView=score;
          reach=d;
          bank=sign;
          margin=inset;
        }
      }
    }
    if (reach !== undefined && world.site(reach, bank, radius, build, { margin, gap: 1 })) return;
    // Fallback for a route with little room near the preferred reach.
    for (const shift of [0, 0.071, -0.084, 0.171, -0.178, 0.276, -0.29, 0.369, -0.399, 0.484]) {
      const at = (t + shift) * world.track.length;
      if (world.site(at, side, radius, build, { margin, gap: 1, flexible: true })) return;
    }
  }

  game.settlements = (world) => {
    const terminal=!world.vista||world.vista.fleet.includes("P");
    const remote=world.vista&&!terminal&&["T02","T03","T06","T07","T12","T16","T19","T20"].includes(world.track.venue.region);
    if(remote)return;
    const s = region(world.track.biome);
    const place = game.places?.sites[world.track.id];
    if (place) {
      s.roof = place.roof;
      s.accent = place.accent;
      s.ground = mix(s.ground, place.ground, .65);
      s.shade = mix(s.shade, place.accent, .28);
    }
    if(terminal){
      const port=findPort(world);
      const q=world.occupy(port,47,1);
      const berth=port.at(0,0,29,-HALF);
      world.berths=[berth];
      pier(world,port,berth);
      portTown(world,port,s,q);
    }
    neighborhood(world, 0.521, -world.outside, 34, 8.4, (m, v) => hillTown(world, m, s, v));
    neighborhood(world, 0.315, world.outside, 22, 6.6, (m, v) => villaIsland(world, m, s, v, false));
    neighborhood(world, 0.804, -world.outside, 22, 6.4, (m, v) => villaIsland(world, m, s, v, true));
  };
})();
