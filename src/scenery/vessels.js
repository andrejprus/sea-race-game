(() => {
  "use strict";
  const kit = globalThis.SeaRace.sceneryKit;
  const { TAU, M, mix, tint } = kit;
  const white = 0xfff7dc,
    navy = 0x203649,
    rail = 0xc3d1c9;

  function pennant(m, color, size = 1) {
    m.quad(
      [0, 0, 0],
      [size * 1.6, -size * 0.21, 0.19],
      [size * 1.63, size * 0.59, 0.12],
      [0, size * 0.75, 0],
      color,
      M.flag,
    );
    m.tri(
      [size * 1.6, -size * 0.21, 0.19],
      [size * 2.7, size * 0.06, 0.05],
      [size * 1.63, size * 0.59, 0.12],
      white,
      M.flag,
    );
  }

  function container(m, color, length = 6.1) {
    const w = 2.44,
      h = 2.58;
    m.box(0, h / 2, 0, w, h, length, color, M.paint);
    for (const dir of [-1, 1]) {
      const wall = m.at(0, 0, 0, dir < 0 ? Math.PI : 0);
      const rib = tint(color, 0.72);
      const door=length*.5+.064;
      for(const x of [-.84,.84]) {
        wall.quad([x-.056,.12,door],[x+.056,.12,door],[x+.056,h-.13,door],
          [x-.056,h-.13,door],rail,M.metal);
        wall.quad([x-.176,.53,door+.01],[x+.176,.53,door+.01],[x+.176,.68,door+.01],
          [x-.176,.68,door+.01],navy,M.metal);
      }
      wall.quad([.24,h-.75,door],[.62,h-.75,door],[.62,h-.29,door],[.24,h-.29,door],white,M.paint);
      wall.box(0, h / 2, length * 0.5 + 0.02, 0.08, h, 0.06, rib, M.metal);
      for (let i = 0; i < 10; i++) {
        const z = length * (0.45 - i / 10);
        wall.quad(
          [1.23, 0.1, z],
          [1.23, h - 0.1, z],
          [1.23, h - 0.1, z + 0.13],
          [1.23, 0.1, z + 0.13],
          rib,
          M.paint,
        );
      }
    }
  }

  function hull(m, w, l, h, color) {
    // Gunwale outline progressing stern to bow down the starboard side.
    const shell = [
      [-0.88, -1],
      [0.88, -1],
      [0.98, -0.78],
      [1, -0.28],
      [0.95, 0.32],
      [0.64, 0.77],
      [0.08, 1],
      [-0.08, 1],
      [-0.64, 0.77],
      [-0.95, 0.32],
      [-1, -0.28],
      [-0.98, -0.78],
    ];
    const sections = [
      [-1, 0.66, 0.85, 0x552536],
      [0.03, 0.82, 0.91, 0x972d25],
      [0.13, 0.84, 0.92, 0xffd996],
      [0.16, 0.86, 0.93, color],
      [0.85, 1, 0.99, color],
      [0.9, 1, 1, navy],
      [1, 0.99, 1, white],
    ].map(([y, s, t, c]) =>
      shell.map(([x, z]) => [
        w * 0.5 * x * s,
        h * (y + 0.17 * z * z * Math.max(0, y)),
        l * 0.5 * z * t,
        c,
      ]),
    );
    m.skin(sections, M.paint);
    for (const sign of [-1,1]) {
      const railings = m.at(0,0,0,sign*Math.PI*.5);
      const scale = Math.min(1,h*.56);
      for (let i=-2; i<=2; i++) {
        const win = railings.at(i*l*.088,.61*h,w*.478);
        win.rod([0,0,-.17],[0,0,.03],.196*scale,.188*scale,rail,M.metal,10,true);
        win.rod([0,0,.031],[0,0,.041],.132*scale,.132*scale,navy,M.glass,10,true);
      }
      m.box(sign*w*.417,h*1.08,-l*.4,.26,.23,.49,navy,M.metal);
      m.box(sign*w*.417,h*1.18,-l*.4,.31,.095,.57,sign>0 ? 0xf13919 : 0x43f8b6,M.light);
    }
    const deck = sections.at(-1);
    m.cap(deck, [0, h, 0, 0xb49269], M.wood);
    for (let i = 0; i < deck.length; i++) {
      const a = deck[i].slice(0, 3),
        b = deck[(i + 1) % deck.length].slice(0, 3);
      const high = (p) => [p[0], p[1] + 0.55, p[2]];
      m.rod(a, high(a), 0.04, 0.04, rail, M.metal, 4);
      m.rod(high(a), high(b), 0.036, 0.036, rail, M.metal, 4);
    }
  }

  function sail(m, h, color, junk) {
    const mast = h * 1.05;
    m.rod([0, 0, 0], [0, mast, 0], 0.106, 0.054, navy, M.wood, 7, true);
    pennant(m.at(0, h * 0.965, 0), 0xff4821, 0.73);
    for (const i of [-1, 1]) {
      m.rod([i * h * 0.125, -0.3, h * 0.04], [0, h, 0], 0.024, 0.018, navy, M.metal, 3);
    }
    const width = (junk ? 0.47 : 0.53) * h;
    const steps = junk ? 8 : 10;
    const p = (t, u) => {
      const cut = junk ? 0.79 + 0.28 * Math.sin(t * 3.1) : 1 - 0.97 * t;
      const wind = Math.sin(Math.PI * u) * (0.4 + 0.9 * Math.sin(t * 2.8));
      return [
        u * width * cut,
        t * h * 0.78 + h * 0.12 + (junk ? t * u * h * 0.12 : 0),
        width * (0.175 * wind + 0.18 * u),
      ];
    };
    for (let i = 0; i < steps; i++) {
      const a = i / steps,
        b = (i + 1) / steps;
      const c = junk ? mix(color, 0xff863b, a * 0.58) : i === 3 || i === 4 ? color : white;
      for (let j = 0; j < 5; j++) {
        const u = j / 5,
          v = (j + 1) / 5;
        m.quad(p(a, u), p(a, v), p(b, v), p(b, u), c, M.fabric);
        if (junk || i === 0) m.rod(p(a, u), p(a, v), 0.045, 0.04, navy, M.wood, 4);
      }
    }
    m.rod(p(1, 0), p(1, 1), 0.061, 0.05, navy, M.wood, 4);
    if (!junk) {
      m.tri(
        [-0.09, h * 0.91, 0],
        [-width * 0.71, h * 0.11, -0.5],
        [-0.06, h * 0.13, 0.47],
        color,
        M.fabric,
      );
    }
  }

  function vessel(world, site, kind, q) {
    const beat = q(0, TAU);
    const drift = q(0.6, 1.1);
    const m = world.move(site, t => [0.15*Math.sin(t*.58),0,.23*Math.sin(t*drift),
      .04*Math.sin(t*.38+beat)],{length:15,beam:4.4,draft:kind==="junk"?1.5:1.05});
    if (kind === "junk" || kind === "sail") {
      const junk = kind === "junk";
      const hue = junk ? 0xb52718 : q() < 0.5 ? 0x128cc4 : 0xff601f;
      hull(m, 4.4, 15, 1.34, junk ? 0x693127 : 0xe9f0e2);
      m.box(0, 1.69, -1.7, 2.95, 0.79, 5.4, white, M.paint);
      m.box(0, 2.1, -1.7, 2.7, 0.3, 4.1, navy, M.glass);
      sail(m.at(0, 1.6, 1.1, 1.22), junk ? 11 : 15, hue, junk);
      if (junk) sail(m.at(0, 1.6, -3.6, 1.17), 7.4, 0xab1b15, true);
      return;
    }
    const freighter = kind === "cargo",
      pleasure = kind === "yacht";
    const length = freighter ? 40 : pleasure ? 21 : 18;
    const w = freighter ? 9 : pleasure ? 5.3 : 6;
    const height = freighter ? 3.9 : 2;
    const color = freighter
      ? 0x25394b
      : pleasure
        ? 0xf2f5ee
        : kind === "icebreaker"
          ? 0xff5d20
          : 0x1d5260;
    hull(m, w, length, height, color);
    if (freighter) {
      for (let i = -1; i <= 1; i++) {
        for (let j = 0; j < 4; j++) {
          const n = Math.floor(q(1, 4));
          for (let k = 0; k < n; k++) {
            const c = [0x166c80, 0xc04b2b, 0xc99631, 0x286195][Math.floor(q(0, 4))];
            container(m.at(i * 2.48, height + k * 2.61, -6.5 + j * 6.2), c);
          }
        }
      }
    }
    const deck = m.at(0, height, -length * (freighter ? 0.33 : 0.07));
    const cabinHeight = freighter ? 6.1 : 1.57;
    deck.box(0, cabinHeight * 0.48, 0, w * 0.8, cabinHeight, 6.6, white, M.paint);
    const cab = deck.at(0, cabinHeight, 0);
    cab.box(0, 0.68, 0, w * 0.75, 1.43, 4.5, navy, M.glass);
    cab.box(0, 1.47, 0, w * 0.87, 0.24, 5.02, white, M.paint);
    for (let i = -2; i <= 2; i++) {
      cab.box(i * w * 0.17, 0.7, 2.27, 0.092, 1.5, 0.1, white, M.paint);
      for (const s of [-1, 1]) {
        deck.box(s * w * 0.404, cabinHeight * 0.62, i * 1.1, 0.07, 0.45, 0.72, navy, M.glass);
      }
    }
    cab.rod([0, 1.5, 0], [0, 5.45, 0], 0.12, 0.075, white, M.metal);
    cab.box(0, 4, 0, 2.5, 0.14, 0.13, white, M.metal);
    cab.box(0, 5.52, 0, 0.26, 0.22, 0.26, 0xff3f18, M.light);
    pennant(cab.at(0, 4.55, 0, 0.3), 0xf34321);
    if (pleasure) {
      cab.turn(
        [
          [1.58, 0.65, 0xe3e6dc],
          [2.12, 0.68, 0xeeeeee],
          [2.53, 0.32, white],
        ],
        10,
        M.paint,
      );
    } else {
      cab.at(0, 0, -2.61).turn(
        [
          [0, 0.77, 0x87291a],
          [2.2, 0.77, 0xef5b28],
          [2.28, 0.78, navy],
          [2.9, 0.78, navy],
        ],
        9,
        M.metal,
      );
    }
  }

  function whale(world, site, q) {
    const phase = q(-2.28, -1.59);
    const m = world.move(site, (t) => {
      const a = t * 0.63 + phase;
      return [0, -5.7 + 6.85 * Math.cos(a), 8.4 * Math.sin(a), 0, 0.87 * Math.sin(a), -0.13];
    });
    const body = [
      [-8, 0.32, -0.64],
      [-6, 0.44, -0.33],
      [-3, 1.15, 0.06],
      [-1, 1.44, 0.27],
      [2, 1.54, 0.12],
      [4.3, 1.39, -0.06],
      [5.65, 1.03, -0.31],
      [6.36, 0.16, -0.48],
    ].map(([z, r, y]) =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (TAU * i) / 16;
        return [
          r * Math.cos(a),
          y - r * Math.sin(a),
          z,
          Math.sin(a) > 0.58 ? 0xabb7bb : Math.sin(a) > 0.33 ? 0x51616a : 0x223342,
        ];
      }),
    );
    m.skin(body, M.paint);
    for (const side of [-1,1]) {
      m.rod([side*1.19,-.12,3.98],[side*1.46,-.12,3.98],.137,.103,0x0d1a24,M.glass,8,true);
      m.rod([side*1.4,-.23,4],[side*1.04,-.43,5.65],.044,.023,0x152634,M.matte,5);
    }
    for (const s of [-1, 1]) {
      m.quad(
        [0, -0.64, -8.6],
        [s * 3, -0.64, -9.6],
        [s * 2.37, -0.61, -8.51],
        [0, -0.44, -7.12],
        0x293d49,
        M.paint,
      );
      m.tri([s * 1.2, 0.12, 2.6], [s * 3.67, -1, -1.9], [s * 1.2, 0, 0.2], 0x394251, M.paint);
    }
    m.tri([0, 1.3, -1.4], [0, 2.14, -3], [0, 0.84, -3.5], 0x314759, M.paint);
    // Breathing is synchronised with the top of the dive. Between breaths
    // the small fountain recedes below sea level with the animal.
    const breath = world.move(site, (t) => {
      const a = t * 0.63 + phase;
      const pulse = Math.max(0, Math.cos(a + 0.13)) ** 9;
      return [0, -5.7 + 7.13 * pulse, 3.8 + 8.4 * Math.sin(a), 0, 0, 0.14 * Math.sin(t)];
    });
    for (let i = 0; i < 21; i++) {
      const x = q(-0.72, 0.72),
        z = q(-0.24, 0.24),
        y = q(2.4, 4.2);
      breath.tri([-0.06, 0, 0], [0.06, 0, 0], [x, y, z], 0xc5e9f9, M.falls);
      breath.tri([x, y, z], [x + 0.08, y + 0.03, z + 0.04], [x * 1.52, y - 0.61, z], white, M.falls);
    }
  }

  // Keep the frame callbacks independent of the world construction context.
  function flight(phase, side) {
    return (t) => {
      const a = t * 0.61 + phase;
      const beat = Math.sin(t * 7.7 + phase) * Math.min(1, Math.max(0, 0.63 + Math.sin(a * 2)));
      return [
        12 * Math.sin(a),
        13.1 + 0.63 * Math.cos(2 * a),
        9 * Math.cos(a),
        Math.atan2(12 * Math.cos(a), -9 * Math.sin(a)),
        0.11 * Math.sin(2 * a),
        -0.21 + side * 0.61 * beat,
      ];
    };
  }

  function gull(world, site, phase, tropical) {
    const cream = tropical ? 0xf74e25 : 0xf4f3e5;
    const dark = tropical ? 0x156999 : 0x253745;
    // Each wing pivots around the same shoulder line as the body. Roll the
    // wings oppositely with a short glide between groups of wing beats.
    const body = world.move(site, flight(phase, 0));
    body.rod([0, 0, -0.61], [0, 0.08, 0.23], 0.038, 0.144, cream, M.fabric, 7);
    body.rod([0, 0.08, 0.22], [0, 0.12, 0.44], 0.139, 0.094, cream, M.fabric, 7);
    body.rod([0, 0.12, 0.44], [0, 0.09, 0.63], 0.06, 0.014, 0xfda128, M.matte, 4);
    body.tri([-0.22, 0.08, -0.64], [0, 0, -0.24], [0.22, 0.08, -0.64], cream, M.fabric);
    for (const dir of [-1, 1]) {
      body.box(dir*.109,.136,.364,.038,.046,.054,0x122334,M.glass);
      const wing = world.move(site, flight(phase, dir));
      for (let j=0; j<5; j++) {
        const x=dir*(.7+j*.091);
        wing.tri([x,.29-j*.03,-.084],[x+dir*.12,.25-j*.03,-.05],
          [x+dir*.14,.16-j*.027,-.224-j*.023],j<3?cream:dark,M.fabric);
      }
      wing.quad(
        [0, 0, -0.26],
        [0, 0.09, 0.19],
        [dir * 0.67, 0.33, 0.27],
        [dir * 0.69, 0.28, -0.11],
        cream,
        M.fabric,
      );
      wing.quad(
        [dir * 0.69, 0.28, -0.11],
        [dir * 0.67, 0.33, 0.27],
        [dir * 1.19, 0.25, 0.04],
        [dir * 1.13, 0.14, -0.24],
        cream,
        M.fabric,
      );
      wing.tri(
        [dir * 1.13, 0.14, -0.24],
        [dir * 1.19, 0.25, 0.04],
        [dir * 1.55, -0.03, -0.43],
        dark,
        M.fabric,
      );
    }
  }

  function flock(world, site, q, tropical = false) {
    const radius = q(9, Math.min(world.track.width, 15)),
      rate = q(0.41, 0.57);
    const altitude = q(16.5, 20);
    const birds = world.move(site, (t) => {
      const a = rate * t;
      return [
        Math.sin(a) * radius,
        altitude + 1.6 * Math.sin(a * 2.5),
        Math.cos(a) * radius,
        a + Math.PI * 0.5,
        0.07 * Math.cos(a * 2.5),
        -0.05 + 0.16 * Math.sin(a),
      ];
    });
    const n = Math.floor(q(4, 8));
    for (let i = 0; i < n; i++) {
      const b = birds.at(
        (i % 2 ? -1 : 1) * i * 1.13,
        q(-0.77, 0.77),
        -i * 1.2 + q(-1, 1),
        q(-0.23, 0.23),
      );
      const body = tropical ? 0xff5033 : 0xfff5e1;
      const tip = tropical ? 0x116bb1 : 0x213340;
      b.rod([0, 0, -0.44], [0, 0.06, 0.42], 0.03, 0.099, body, M.fabric, 6, true);
      b.tri([-.064,.045,.41],[.064,.045,.41],[0,.044,.618],0xff932d,M.paint);
      b.tri([-0.12, 0.06, -0.57], [0, 0.05, 0.22], [0.12, 0.06, -0.57], body, M.fabric);
      for (const dir of [-1, 1]) {
        const rise = q(0.04, 0.44);
        b.quad(
          [0, 0, -0.15],
          [0, 0.06, 0.28],
          [dir * 0.66, rise, 0.23],
          [dir * 0.59, rise, -0.08],
          body,
          M.fabric,
        );
        b.tri(
          [dir * 0.59, rise, -0.08],
          [dir * 0.66, rise, 0.23],
          [dir * 1.3, rise - 0.19, -0.22],
          tip,
          M.fabric,
        );
      }
    }
  }

  function balloon(world, site, color, phase) {
    const m = world.move(site, (t) => [
      6 * Math.sin(t * 0.09 + phase),
      17.6 + 1.6 * Math.sin(t * 0.26 + phase),
      0,
      t * 0.07,
    ]);
    const n = 24;
    const rows = [
      [0, 1.26],
      [1.6, 1.64],
      [5.65, 4.66],
      [8, 5.16],
      [10, 4.93],
      [12, 3.83],
      [13, 2.2],
      [13.46, 0.63],
    ].map(([y, r]) =>
      Array.from({ length: n }, (_, i) => {
        const t = (TAU * i) / n;
        const l = r * (i % 2 ? 1 : 0.97);
        return [l * Math.cos(t), y, l * Math.sin(t), i % 4 < 2 ? color : white];
      }),
    );
    m.skin(rows, M.fabric);
    m.cap(rows.at(-1), [0, 13.55, 0, color], M.fabric);
    for (const x of [-0.7, 0.7]) {
      for (const z of [-0.7, 0.7])
        m.rod([x, -2, z], [x * 1.3, 0.24, z * 1.3], 0.042, 0.042, navy, M.metal, 4);
    }
    for (const y of [-3.08,-2.36,-1.98])
      m.box(0,y,0,1.77,.091,1.73,navy,M.fabric);
    m.box(0, -2.54, 0, 1.68, 1.21, 1.65, 0x865330, M.wood);
    m.box(0, -0.28, 0, 0.48, 0.67, 0.54, 0xffac20, M.light);
  }

  function plane(world, site, jet) {
    const altitude = jet ? 57 : 34;
    const m = world.move(site, (t) => {
      const a = t * 0.37;
      return [
        69 * Math.sin(a),
        altitude + 4.4 * Math.cos(2 * a),
        69 * Math.cos(a),
        a + Math.PI * 0.5,
        0.12 * Math.sin(2 * a),
        -0.37,
      ];
    });
    const color = jet ? 0xe6ecff : 0xffb21c;
    const hull = [
      [-6, 0.24, 0.62],
      [-2, 0.66, 0.12],
      [0.2, 0.85, 0],
      [2.1, 0.69, 0.1],
      [3.1, 0.21, 0.18],
    ].map(([z, r, y]) =>
      Array.from({ length: 10 }, (_, i) => {
        const t = (TAU * i) / 10;
        return [Math.cos(t) * r, y - Math.sin(t) * r, z, i < 5 ? white : color];
      }),
    );
    m.skin(hull, M.paint);
    m.box(0, 0.85, 0.61, 1.21, 0.74, 2.13, 0x24465f, M.glass);
    for (const s of [-1, 1]) {
      const y = jet ? 0.2 : 1.28;
      m.rod([s*.47,1.23,-.33],[s*.61,.51,1.32],.061,.055,white,M.paint);
      m.box(s*.62,.84,.59,.056,.78,.086,navy,M.metal);
      if (jet) {
        m.rod([s*2.7,.04,-1.99],[s*2.7,0,.31],.32,.42,navy,M.metal,10,true);
        m.rod([s*2.7,0,.28],[s*2.7,0,.4],.44,.39,rail,M.metal,10);
      }
      m.quad(
        [0, y, 1.86],
        [s * 6.81, y + 0.32, jet ? -2.54 : 1.1],
        [s * 6.74, y + 0.32, jet ? -3.2 : -0.38],
        [0, y, -0.55],
        color,
        M.paint,
      );
      m.box(
        s * 6.75,
        y + 0.32,
        jet ? -2.82 : 0.47,
        0.27,
        0.15,
        0.46,
        s < 0 ? 0xff2518 : 0x33ffff,
        M.light,
      );
      if (!jet) {
        m.rod([s * 0.47, 0, 0], [s * 4, 1.54, 0.27], 0.065, 0.065, navy, M.metal);
        m.rod([s * 0.45, 0, 0.84], [s * 1.47, -1.23, 1], 0.081, 0.081, navy, M.metal);
        m.rod([s * 1.47, -1.25, -2], [s * 1.47, -1.24, 2.7], 0.18, 0.27, white, M.metal, 8, true);
      } else {
        m.rod([s * 0.65, 0.18, -3.1], [s * 0.65, 0.18, -5.5], 0.26, 0.072, 0x42dfff, M.light);
      }
    }
    m.box(0, 0.77, -5, 4.1, 0.13, 1.1, color, M.paint);
    m.tri([0, 0.6, -6.4], [0, 2.63, -5.91], [0, 0.59, -3.8], color, M.paint);
  }

  function airTaxi(world, start, lane, color) {
    const track = world.track;
    const sign = track.reverse ? -1 : 1;
    const flow = Math.sign(lane);
    const m = world.move(world.base, (t) => {
      const d = start + flow * t * 16.8;
      const p = track.path(d * sign, lane * sign);
      return [
        p.x,
        14.4 + flow * 1.74 + 0.37 * Math.sin(t * 2),
        p.z,
        Math.atan2(p.fx * sign * flow, p.fz * sign * flow),
        0,
        0.05 * Math.cos(t * 2),
      ];
    });
    m.turn(
      [
        [-0.47, 1.26, 0x263552, 0, 0, 2.1],
        [-0.27, 1.58, 0x3484bf, 0, 0, 2.1],
        [0.11, 1.56, 0x2d3f60, 0, 0, 2.1],
        [0.22, 1.38, 0x152440, 0, 0, 1.95],
        [0.97, 0.88, 0x4991a2, 0, -0.47, 1.8],
      ],
      10,
      M.glass,
    );
    for (const dir of [-1, 1]) {
      for (let j=-1;j<=1;j++)
        m.rod([dir*1.43,.14,j*1.06],[dir*.78,.99,j*1.06-.22],.047,.042,rail,M.metal,5);
      m.box(dir * 1.42, -0.07, 0, 0.27, 0.15, 4.84, color, M.light);
      m.box(dir * 0.85, -0.03, 2.46, 0.65, 0.23, 0.62, 0x74edff, M.light);
      m.rod([dir * 1.21, 0.06, -1.25], [dir * 1.21, 0.06, -3.35], 0.38, 0.29, 0x4d5575, M.metal);
      m.rod([dir * 1.21, 0.06, -3.28], [dir * 1.21, 0.06, -3.62], 0.22, 0.19, color, M.light, 8, true);
    }
  }

  Object.assign(kit, { pennant, container, vessel, whale, gull, flock, balloon, plane, airTaxi });
})();
