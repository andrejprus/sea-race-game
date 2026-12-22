(() => {
  "use strict";

  // The workshop fixtures are built once. Displays and indicator lamps
  // share this batch with the metalwork and are animated by the shader.
  const tools = globalThis.SeaRace.workshopTools;
  const { Fixture, color: c, rgb, walls, corners, caster, TAU, front } = tools;
  const sides = [-1, 1];
  const alloy = rgb(0x697b87, 4),
    charcoal = rgb(0x101c28, 2),
    recess = rgb(0x040a11);
  const turquoise = rgb(0x28a9c5, 3),
    amber = rgb(0xe17223, 3);
  const pulse = [rgb(0x69edc1, 19), rgb(0x50cffa, 19), rgb(0xffaf52, 19)];
  const trayY = 3.536,
    trayZ = 0.798;
  const computer = { x: -5.54, z: 1.666, yaw: 0.351 };

  // Front faces look towards the room. Starting at bottom left and winding
  // counterclockwise keeps the texture upright from every wall, including
  // the two angled return walls. V=0 is the top edge of the source image.
  function display(m, w, h, channel) {
    const corners = [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ].map(([u, v]) => m.vertex([(u - 0.5) * w, (0.5 - v) * h, 0], [u, v, channel, 18]));
    m.triangle(corners[0], corners[1], corners[2], front);
    m.triangle(corners[0], corners[2], corners[3], front);
  }

  // Twin wall brackets and a recessed, anodised surround. Only the small
  // nameplate has bronze corner clips and a slim two-colour edge light.
  function bezel(m, w, h, channel, depth) {
    const sign = channel === 3;
    const edge = sign ? c.bronze : alloy;
    const cut = sign ? 0.053 : 0.034;
    for (const s of sides) {
      const x = s * w * 0.29;
      m.block(x, 0, -depth * 0.5 - 0.044, 0.087, h * 0.72, depth - 0.086, c.zinc);
      m.block(x, 0, -0.124, 0.118, h * 0.82, 0.2, c.trim);
      m.beam([x, -h * 0.31, -0.457], [x, h * 0.26, -0.113], 0.063, 0.061, c.iron);
    }
    m.casing(0, 0, -0.119, w + 0.072, h + 0.068, 0.142, cut, c.steel, c.trim);
    m.casing(0, 0, -0.061, w + 0.151, h + 0.145, 0.066, cut, c.trim, edge);
    m.casing(0, 0, -0.018, w + 0.114, h + 0.105, 0.03, cut * 0.72, recess, charcoal);
    m.panel(0, 0, -0.0017, w + 0.022, h + 0.019, c.black);
    display(m, w, h, channel);
    for (const s of sides) {
      for (const d of sides) {
        // Isolated corner fasteners sit slightly above the glass rim.
        m.panel(s * (w / 2 + 0.037), d * (h / 2 - 0.022), -0.002, 0.014, 0.014, alloy);
        m.panel(s * (w / 2 + 0.037), d * (h / 2 - 0.022), -0.001, 0.008, 0.003, recess);
        if (sign) {
          m.block(s * (w / 2 - 0.073), d * (h / 2 + 0.049), -0.008, 0.151, 0.023, 0.024, c.bronze);
          m.block(s * (w / 2 + 0.05), d * (h / 2 - 0.059), -0.008, 0.023, 0.121, 0.024, c.bronze);
        }
      }
      if (sign) {
        const tint = s > 0 ? rgb(0x904769, 5) : rgb(0x176276, 5);
        m.panel(s * (w / 2 + 0.043), 0, -0.001, 0.008, h * 0.55, tint);
        m.panel(s * (w / 2 - 0.327), -h / 2 - 0.035, -0.002, 0.289, 0.007, tint);
      } else {
        m.panel(0, s * (h / 2 + 0.055), -0.017, w - 0.141, 0.008, c.zinc);
        m.block(s * (w / 2 - 0.064), -h / 2 - 0.037, -0.004, 0.132, 0.013, 0.024, c.iron);
      }
    }
    if (!sign) {
      // Three narrow channel marks and the receiver window are outside
      // the active image. Leave the canvas completely clear of decorative ink.
      for (let j = 0; j < 3; j++)
        m.panel(
          -0.102 + j * 0.037,
          -h / 2 - 0.029,
          -0.001,
          0.028,
          0.012,
          j === channel ? c.ice : c.stripe,
        );
      m.panel(0.081, -h / 2 - 0.029, -0.001, 0.079, 0.014, c.glass);
      m.panel(0.112, -h / 2 - 0.029, 0.0002, 0.012, 0.008, c.signal);
    }
  }

  // Continuous octagonal raceway. A 22.5° mitre on each end joins the two
  // lengths over a corner without a diagonal cable crossing the open floor.
  function trunk(m, corner, crest = false) {
    const end = (corner ? 1.5 * Math.SQRT2 : 6.5) - trayZ * Math.tan(Math.PI / 8);
    if (crest) {
      // Take the lines over the wave emblem. Both risers stay outside the
      // aluminium frame, leaving the full silhouette clear from the floor.
      const top = 4.873;
      m.block(0, top, trayZ - 0.033, 2 * end, 0.131, 0.069, charcoal, c.zinc);
      for (const s of sides) {
        const x = s * end;
        m.block(x, (top + trayY) * 0.5, trayZ - 0.033, 0.127, top - trayY, 0.069, charcoal, c.zinc);
        for (const y of [trayY, 4.234, top]) {
          m.block(x, y, trayZ, 0.137, 0.109, 0.106, c.steel);
          m.panel(x, y, trayZ + 0.054, 0.029, 0.061, c.stripe);
        }
        const u = end - 0.029 * s;
        const y = top - 0.029 * s,
          z = trayZ + 0.017;
        m.hose(
          [
            [-u, trayY, z],
            [-u, y - 0.106, z],
            [-u + 0.02, y - 0.042, z],
            [-u + 0.075, y, z],
            [u - 0.075, y, z],
            [u - 0.02, y - 0.042, z],
            [u, y - 0.106, z],
            [u, trayY, z],
          ],
          0.017,
          s > 0 ? turquoise : amber,
          6,
        );
      }
      return;
    }
    m.block(0, trayY, trayZ - 0.033, 2 * end, 0.131, 0.069, charcoal, c.zinc);
    m.panel(0, trayY, trayZ + 0.004, 2 * end, 0.105, c.black);
    for (const s of sides) {
      m.tube(
        [-end, trayY + s * 0.029, trayZ + 0.02],
        [end, trayY + s * 0.029, trayZ + 0.02],
        0.017,
        s > 0 ? turquoise : amber,
        6,
      );
      m.block(s * (end - 0.015), trayY, trayZ, 0.091, 0.149, 0.106, c.steel);
      m.panel(s * (end - 0.015), trayY, trayZ + 0.054, 0.029, 0.099, c.stripe);
    }
    const count = corner ? 1 : 4;
    for (let i = -count; i <= count; i++) {
      const x = i * (corner ? 1.223 : 1.352);
      m.block(x, trayY, trayZ * 0.5, 0.046, 0.069, trayZ, c.steel);
      m.block(x, trayY, trayZ + 0.023, 0.058, 0.157, 0.069, alloy);
      m.panel(x, trayY, trayZ + 0.058, 0.023, 0.054, c.trim);
    }
  }

  // A rear breakout joins the common duct to a recessed side port on
  // every display. The thicker lead follows the outside bend of the pair.
  function feed(m, x, y, z, w, side, channel) {
    const edge = x + side * (w / 2 + 0.073);
    const outer = edge + side * 0.208;
    const high = y > 2.9;
    const drop = y + (high ? -0.152 : 0.112);
    m.block(outer, trayY, trayZ, 0.203, 0.196, 0.137, c.trim, c.black);
    m.panel(outer, trayY, trayZ + 0.07, 0.159, 0.124, c.steel);
    m.panel(outer - side * 0.028, trayY, trayZ + 0.071, 0.061, 0.039, c.black);
    m.panel(
      outer + side * 0.043,
      trayY,
      trayZ + 0.072,
      0.034,
      0.023,
      channel === 3 ? c.data : c.signal,
    );
    m.block(edge, drop, z - 0.102, 0.095, 0.191, 0.11, c.zinc, c.trim);
    for (const n of [0, 1]) {
      const u = outer + side * (n - 0.5) * 0.064;
      const v = drop + (n ? -0.035 : 0.035);
      const depth = z - 0.102 + n * 0.009;
      const cable = high ? c.black : n ? turquoise : amber;
      m.hose(
        [
          [u, trayY - 0.068, trayZ + 0.02],
          [u, trayY - 0.145, trayZ + 0.021],
          [u, v + 0.187, depth],
          [u, v + 0.087, depth],
          [u - side * 0.014, v + 0.046, depth],
          [u - side * 0.047, v + 0.014, depth],
          [u - side * 0.085, v, depth],
          [edge, v, depth],
        ],
        n ? 0.019 : 0.014,
        cable,
      );
      m.tube(
        [edge + side * 0.029, v, depth],
        [edge + side * 0.092, v, depth],
        0.026,
        c.rubber,
        6,
        0.022,
      );
      if (!high) {
        const halfY = (trayY - 0.145 + v + 0.187) * 0.5;
        const halfZ = (trayZ + 0.021 + depth) * 0.5;
        m.block(u, halfY, halfZ, 0.052, 0.044, 0.061, c.iron);
      }
    }
  }

  function panel(m, x, y, z, w, channel, side) {
    const h = w / (channel === 3 ? 4 : 2);
    m.at(x, y, z, 0, () => bezel(m, w, h, channel, z));
    feed(m, x, y, z, w, side, channel);
  }

  // A seven-blade impeller behind concentric safety rings. These are
  // static air grilles, independent of the workshop's two large extractors.
  function blower(m, x, y, z, r) {
    m.panel(x, y, z, 2.14 * r, 2.14 * r, recess);
    m.rim(x, y, z + 0.004, r, r * 0.876, c.zinc, 16);
    m.rim(x, y, z + 0.007, r * 0.874, r * 0.83, turquoise, 16);
    const point = (a, k, h) => [x + r * k * Math.cos(a), y + r * k * Math.sin(a), z + h];
    for (let j = 0; j < 7; j++) {
      const a = (j * TAU) / 7;
      m.face(
        [
          point(a, 0.167, 0.008),
          point(a + 0.174, 0.167, 0.008),
          point(a + 0.82, 0.819, 0.01),
          point(a + 0.412, 0.819, 0.006),
        ],
        j % 2 ? c.steel : c.trim,
        front,
      );
    }
    m.rim(x, y, z + 0.014, r * 0.659, r * 0.614, c.iron, 16);
    m.rim(x, y, z + 0.014, r * 0.439, r * 0.397, c.iron, 16);
    for (let j = 0; j < 3; j++) {
      const a = (j * TAU) / 3;
      m.beam(point(a, 0.149, 0.013), point(a, 0.916, 0.013), 0.009, 0.008, c.trim);
    }
    m.tube([x, y, z + 0.005], [x, y, z + 0.022], r * 0.229, c.iron, 10);
    m.panel(x, y, z + 0.023, r * 0.121, r * 0.19, c.trim);
  }

  function chassis(m, y, h, paint) {
    m.block(0, y, 0.392, 0.627, h, 0.168, paint, c.trim);
    m.panel(0, y, 0.478, 0.553, h - 0.015, charcoal);
    for (const s of sides) {
      m.panel(s * 0.286, y, 0.478, 0.041, h - 0.012, paint);
      m.panel(s * 0.292, y, 0.479, 0.016, 0.016, c.iron);
      m.panel(s * 0.292, y, 0.48, 0.012, 0.003, recess);
    }
  }

  // Six removable compute sleds. Each has four drive carriers, individual
  // release catches, a grille and a pair of request/activity lamps.
  function server(m, y, index) {
    const metal = index % 2 ? c.steel : alloy;
    chassis(m, y, 0.148, metal);
    for (let j = 0; j < 4; j++) {
      const x = -0.222 + j * 0.093;
      m.block(x, y, 0.487, 0.087, 0.108, 0.019, c.zinc, c.black);
      m.panel(x, y, 0.498, 0.078, 0.099, c.black);
      m.panel(x, y - 0.027, 0.499, 0.064, 0.03, metal);
      m.panel(x, y + 0.018, 0.499, 0.054, 0.034, c.tread);
      m.panel(x - 0.009, y - 0.028, 0.5, 0.035, 0.01, recess);
      m.panel(x + 0.026, y + 0.038, 0.501, 0.015, 0.016, pulse[(j + index) % 2]);
      m.panel(x - 0.021, y + 0.039, 0.501, 0.033, 0.006, c.stripe);
    }
    m.panel(0.14, y, 0.48, 0.147, 0.117, recess);
    for (let i = 0; i < 6; i++) m.panel(0.14, y + i * 0.016 - 0.04, 0.482, 0.132, 0.005, c.zinc);
    m.block(0.228, y, 0.498, 0.022, 0.097, 0.04, metal);
    m.panel(0.255, y + 0.034, 0.48, 0.014, 0.033, pulse[1]);
    m.panel(0.255, y, 0.48, 0.014, 0.014, pulse[index % 3]);
    m.panel(0.255, y - 0.035, 0.48, 0.014, 0.034, c.black);
  }

  function switchUnit(m, y, bank) {
    chassis(m, y, 0.127, c.steel);
    for (let j = 0; j < 12; j++) {
      const x = (j - 5.5) * 0.043;
      m.panel(x, y - 0.009, 0.48, 0.037, 0.046, alloy);
      m.panel(x, y - 0.01, 0.481, 0.028, 0.034, recess);
      m.panel(x, y - 0.023, 0.483, 0.021, 0.005, c.bronze);
      m.panel(x, y + 0.029, 0.481, 0.017, 0.009, pulse[(j + bank) % 3]);
      m.panel(x + 0.013, y + 0.029, 0.481, 0.004, 0.009, c.stripe);
    }
    m.panel(0, y - 0.045, 0.481, 0.517, 0.007, bank ? turquoise : amber);
  }

  function patch(m) {
    switchUnit(m, 1.719, 0);
    switchUnit(m, 2.013, 1);
    m.block(0, 1.866, 0.442, 0.592, 0.089, 0.056, c.black);
    for (const x of [-0.235, -0.119, 0, 0.119, 0.235]) {
      m.block(x, 1.866, 0.485, 0.057, 0.083, 0.061, c.zinc);
      m.panel(x, 1.866, 0.517, 0.046, 0.021, c.trim);
    }
    for (const j of [0, 1, 2, 4, 5, 6, 8, 9, 10, 11]) {
      // An ordered crossover within each four-port group. Stagger depth
      // and sag to keep the separate cable jackets visible in profile.
      const x = (j - 5.5) * 0.043;
      const u = x + (j % 4 === 0 ? 0.043 : j % 4 === 1 ? -0.043 : 0);
      const slack = 0.038 * (j % 3);
      const cable = [turquoise, c.orange, c.cyan, c.stencil][j % 4];
      for (const [a, y] of [
        [x, 1.71],
        [u, 2.004],
      ]) {
        m.block(a, y, 0.514, 0.027, 0.029, 0.063, c.rubber);
        m.block(a, y, 0.548, 0.02, 0.02, 0.013, cable);
      }
      m.hose(
        [
          [x, 1.71, 0.542],
          [x, 1.71, 0.581 + slack],
          [x, 1.723, 0.611 + slack],
          [x, 1.758, 0.632 + slack],
          [(x + u) / 2, 1.84, 0.635 + slack],
          [u, 1.946, 0.61 + slack],
          [u, 1.988, 0.589 + slack],
          [u, 2.004, 0.568 + slack],
          [u, 2.004, 0.542],
        ],
        0.009,
        cable,
        5,
      );
    }
  }

  function sideDoor(m) {
    m.casing(0, 1.306, 0, 0.852, 1.984, 0.032, 0.048, charcoal, c.zinc);
    m.casing(0, 1.347, 0.022, 0.725, 1.684, 0.019, 0.027, c.trim, alloy);
    for (const y of [0.686, 2.033])
      for (let i = 0; i < 6; i++) m.panel(0, y - 0.098 + i * 0.037, 0.035, 0.561, 0.017, recess);
    blower(m, 0, 1.097, 0.034, 0.211);
    blower(m, 0, 1.621, 0.034, 0.211);
    for (const side of sides) {
      m.block(side * 0.374, 1.302, 0.026, 0.018, 1.783, 0.046, c.zinc);
      for (const y of [0.57, 1.315, 2.054])
        m.block(side * 0.374, y, 0.056, 0.031, 0.083, 0.012, c.iron);
    }
    m.panel(0, 0.468, 0.017, 0.435, 0.047, c.ochre);
    for (let i = 0; i < 4; i++) m.panel(0.055 + i * 0.039, 0.468, 0.018, 0.022, 0.031, c.caution);
  }

  function enclosure(m) {
    // Isolated castors and a raised sill keep the cabinet off the wet floor.
    for (const s of sides) for (const d of sides) caster(m, s * 0.323, d * 0.373);
    m.block(0, 0.213, 0, 0.867, 0.091, 1.049, c.zinc, c.trim);
    m.block(0, 1.31, -0.095, 0.774, 2.108, 0.818, c.trim, c.black);
    m.block(0, 1.309, 0.329, 0.747, 2.063, 0.041, recess);
    m.block(0, 2.372, 0, 0.861, 0.078, 1.032, c.steel, c.zinc);
    for (const s of sides) {
      m.at(s * 0.398, 0, 0, (s * Math.PI) / 2, () => sideDoor(m));
      m.block(s * 0.388, 1.303, 0.462, 0.066, 2.119, 0.099, c.steel, c.zinc);
      m.block(s * 0.382, 1.302, 0.519, 0.038, 2.072, 0.026, c.trim);
      m.panel(s * 0.381, 1.306, 0.534, 0.017, 1.988, s > 0 ? c.data : c.ice);
      m.block(s * 0.334, 1.311, 0.439, 0.037, 2.071, 0.074, alloy);
      for (let j = 0; j < 39; j++) m.panel(s * 0.333, 0.33 + j * 0.051, 0.478, 0.014, 0.026, recess);
      for (const y of [0.38, 1.293, 2.221]) {
        m.block(s * 0.387, y, 0.543, 0.061, 0.084, 0.032, c.iron);
        m.panel(s * 0.387, y, 0.56, 0.035, 0.039, c.black);
        m.panel(s * 0.387, y, 0.561, 0.01, 0.025, c.orange);
      }
    }
    // Battery backup and independent rear-air extraction.
    chassis(m, 0.425, 0.305, c.zinc);
    for (const s of sides) blower(m, s * 0.137, 0.425, 0.479, 0.119);
    m.panel(0, 0.273, 0.507, 0.563, 0.013, c.data);
    for (let j = 0; j < 6; j++) server(m, 0.664 + j * 0.162, j);
    m.block(0, 1.595, 0.437, 0.623, 0.069, 0.083, c.zinc, c.trim);
    m.panel(0, 1.595, 0.48, 0.528, 0.042, c.black);
    for (let i = 0; i < 18; i++)
      m.panel(-0.24 + i * 0.028, 1.595, 0.482, 0.017, 0.016, i < 14 ? pulse[i % 2] : c.tread);
    patch(m);

    chassis(m, 2.206, 0.217, c.steel);
    m.casing(-0.066, 2.206, 0.49, 0.318, 0.138, 0.027, 0.02, c.black, c.steel);
    m.panel(-0.066, 2.206, 0.507, 0.272, 0.104, c.glass);
    m.panel(-0.112, 2.241, 0.51, 0.159, 0.008, c.cool);
    for (let i = 0; i < 13; i++) {
      const h = 0.025 + 0.024 * (1 + Math.sin(0.688 * i));
      m.panel(-0.177 + i * 0.019, 2.159 + h * 0.5, 0.51, 0.012, h, i < 9 ? c.data : c.warm);
    }
    m.tube([0.189, 2.207, 0.472], [0.189, 2.207, 0.51], 0.054, c.iron, 12);
    m.tube([0.189, 2.207, 0.51], [0.189, 2.207, 0.525], 0.042, c.black, 12);
    m.rim(0.189, 2.207, 0.527, 0.03, 0.021, pulse[0], 14);
    m.panel(0.189, 2.22, 0.529, 0.009, 0.022, c.signal);
    for (const s of sides) {
      m.block(s * 0.329, 2.426, 0, 0.057, 0.032, 0.478, c.black);
      m.panel(s * 0.329, 2.43, 0.24, 0.048, 0.012, c.orange);
    }
  }

  function umbilical(m) {
    // All coordinates here are local to the bench wall. Compute each
    // plug position from the angled cabinet so no jumper hangs in the air.
    const { x, z, yaw } = computer;
    const c0 = Math.cos(yaw),
      s0 = Math.sin(yaw);
    const plug = (u, y, v) => [x + c0 * u + s0 * v, y, z - s0 * u + c0 * v];
    m.casing(-6.035, trayY, 0.834, 0.369, 0.202, 0.176, 0.027, c.steel, c.trim);
    m.panel(-6.035, trayY, 0.924, 0.271, 0.068, c.black);
    m.panel(-6.035, trayY, 0.925, 0.133, 0.026, pulse[0]);
    for (let i = 0; i < 3; i++) {
      const a = plug(-0.24 + 0.092 * i, 2.406, -0.291);
      const b = -6.16 + i * 0.081;
      const paint = [c.black, turquoise, amber][i];
      m.tube(a, [a[0], 2.485, a[2]], 0.044, c.zinc, 8, 0.041);
      const path = Array.from({ length: 11 }, (_, j) => {
        const t = j / 10,
          k = t * t * (3 - 2 * t);
        return [a[0] + (b - a[0]) * k, 2.48 + 0.965 * t, a[2] + (0.852 - a[2]) * k];
      });
      m.hose(path, 0.026, paint, 7);
      m.tube([b, 3.388, 0.852], [b, 3.456, 0.852], 0.039, c.zinc, 8);
    }
    m.block(-6.023, 3.173, 0.968, 0.312, 0.061, 0.134, c.zinc);
    m.panel(-6.023, 3.173, 1.036, 0.248, 0.041, c.trim);
  }

  tools.rack = function rack() {
    const m = new Fixture();
    walls.forEach(([x, z, yaw], i) => {
      m.at(x, 0, z, yaw, () => {
        trunk(m, false);
        if (i === 0) {
          m.at(computer.x, 0, computer.z, computer.yaw, () => enclosure(m));
          umbilical(m);
          panel(m, -4.47, 2.98, 0.98, 2.78, 3, 1);
          panel(m, -0.25, 1.898, 0.718, 2.362, 0, 1);
          panel(m, 4.48, 3.249, 0.968, 2.823, 2, -1);
        } else if (i === 1) {
          panel(m, 4.495, 2.191, 0.758, 2.391, 1, -1);
        } else if (i === 2) {
          // Keep the large turbine rotors visible between the two screens.
          panel(m, -4.536, 3.318, 0.972, 2.62, 0, 1);
          panel(m, 4.516, 3.235, 0.966, 2.804, 1, -1);
        } else {
          panel(m, -4.429, 2.191, 0.758, 2.391, 0, 1);
          panel(m, 4.681, 2.271, 0.763, 2.415, 2, -1);
        }
      });
    });
    corners.forEach(([x, z, yaw], i) => {
      m.at(x, 0, z, yaw, () => {
        trunk(m, true, i === 0);
        if (i === 1 || i === 3) panel(m, -0.706, 1.946, 0.91, 2.043, i === 3 ? 1 : 2, 1);
      });
    });
    return m.finish();
  };
})();
