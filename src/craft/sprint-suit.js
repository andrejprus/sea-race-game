(() => {
  "use strict";
  const tools = globalThis.SeaRace.craftTools;
  const { Mesh, oval, number, palette: p } = tools;
  const skin = [0.88, 0.606, 0.465, 0];
  const lining = [0.035, 0.051, 0.07, 3];
  const elastic = [0.098, 0.124, 0.147, 3];
  const seam = [0.26, 0.29, 0.315, 3];

  // Cross sections in the torso's local space. The sculpted black top and the
  // open-sided life jacket share a surface so they stay aligned in every pose.
  // Last columns are shaping, neckline angle, and the edge of the life jacket.
  // prettier-ignore
  const rows=[
    [.069,.154,.123, .000, .0,   0,    .012],
    [.105,.149,.124, .000, .0,   0,    .021],
    [.168,.146,.119, .001, .0,   0,    .032],
    [.215,.151,.117, .003, .0,   0,    .086],
    [.264,.161,.131, .004, .0,   0,    .216],
    [.301,.175,.149, .005, .007, 0,    .417],
    [.332,.19, .165, .011, .028, 0,    .605],
    [.37, .2,  .176, .016, .043, .018, .698],
    [.395,.204,.172, .017, .046, .108, .745],
    [.428,.211,.16,  .014, .041, .226, .748],
    [.466,.217,.145, .01,  .023, .331, .704],
    [.488,.221,.132, .01,  .011, .38,  .662],
    [.512,.208,.12,  .012, .003, .438, .657],
    [.536,.17, .099, .016, .0,   .506, .731],
    [.551,.143,.087, .021, .0,   .564, .809],
    [.563,.11, .073, .027, .0,   .718, .983],
  ];

  function point(row, a, raise) {
    const [y, rx, rz, z, pad] = row;
    const [x, , depth] = oval([y, rx + raise, rz + raise, z], a, 0.92);
    const shaping = pad * Math.exp(-((Math.abs(x) - 0.086) ** 2) / 0.0039);
    // Ease the padded back under the separate race-number panel.
    const inset =
      raise === 0.015 && depth < -0.159
        ? Math.max(0, Math.min(1, (0.142 - Math.abs(x)) / 0.06, (y - 0.2) / 0.048, (0.46 - y) / 0.042))
        : 0;
    return [x, y, depth + (-0.159 - depth) * inset + shaping * Math.max(Math.cos(a), 0)];
  }
  function fabric(point, m, section, color, from, to, offset, n) {
    const rows = section.map((row) => {
      const a = from(row),
        b = to(row);
      return Array.from({ length: n + 1 }, (_, i) => point(row, a + ((b - a) * i) / n, offset));
    });
    m.grid(rows, color);
  }

  function buckle(m, y, z) {
    m.extrude(
      [
        [-0.05, y - 0.016, z],
        [0.05, y - 0.016, z],
        [0.05, y + 0.016, z],
        [-0.05, y + 0.016, z],
      ],
      [0, 0, 0.014],
      p.rubber,
      p.trim,
    );
    for (const x of [-0.031, -0.018, 0.018, 0.031]) {
      m.face(
        [
          [x - 0.003, y - 0.009, z + 0.015],
          [x + 0.003, y - 0.009, z + 0.015],
          [x + 0.003, y + 0.009, z + 0.015],
          [x - 0.003, y + 0.009, z + 0.015],
        ],
        p.graphite,
        [0, 0, 1],
      );
    }
    m.tube([0, y - 0.012, z + 0.016], [0, y + 0.012, z + 0.016], 0.0035, p.metal, 6);
  }

  // Shared adult fit for all garments, including the sleeveless sets.
  tools.sprintFit = { rows, point, skin };
  tools.sprintSuit = function sprintSuit(jersey, detail = false, fit) {
    const point = fit?.point ?? tools.sprintFit.point;
    const strip = (m, section, color, from, to, offset, n) => {
      const dense = fit && detail && offset < 0.01 ? fit.expand(section) : section;
      fabric(point, m, dense, color, from, to, offset, n);
    };
    const m = new Mesh();
    m.skin(
      [
        [-0.12, 0.1, 0.076, -0.02],
        [-0.088, 0.165, 0.124, -0.01],
        [-0.03, 0.181, 0.14],
        [0.048, 0.163, 0.128],
        [0.102, 0.15, 0.123],
      ],
      p.carbon,
      18,
      0.85,
    );
    m.skin(
      [
        [0.017, 0.18, 0.146],
        [0.075, 0.168, 0.141],
      ],
      p.rubber,
      20,
      0.89,
      false,
    );
    // Cut the neckline into the neoprene. Shared boundaries keep the inner
    // lining from showing through the chest in the compact racing mesh.
    const neck = (r) => Math.max(0.018, r[5]);
    const edge = 1.11,
      panelSteps = detail ? 10 : 7,
      collarSteps = detail ? 10 : 6;
    const collar = rows.slice(7);
    strip(
      m,
      rows,
      lining,
      () => -edge,
      (r) => -neck(r),
      0,
      panelSteps,
    );
    strip(m, rows, lining, neck, () => edge, 0, panelSteps);
    strip(m, rows.slice(0, 8), lining, (r) => -neck(r), neck, 0, collarSteps);
    strip(m, collar, skin, (r) => -neck(r), neck, 0, collarSteps);

    // Carry the shared front ring over the shoulders to the helmet socket.
    const top = rows.at(-1),
      cut = neck(top),
      angles = [];
    for (const [a, b, n] of [
      [-edge, -cut, panelSteps],
      [-cut, cut, collarSteps],
      [cut, edge, panelSteps],
      [edge, Math.PI * 2 - edge, detail ? 14 : 10],
    ]) {
      for (let i = 0; i < n; i++) angles.push(a + ((b - a) * i) / n);
    }
    const rings = [
      [0.575, 0.076, 0.068, 0.035],
      [0.598, 0.058, 0.066, 0.045],
      [0.629, 0.061, 0.071, 0.051],
      [0.65, 0.079, 0.075, 0.05],
    ].map((r) => angles.map((a) => oval(r, a)));
    m.grid([angles.map((a) => point(top, a, 0)), ...rings], skin, null, true);
    m.face(rings.at(-1), p.rubber, [0, 1, 0]);
    strip(
      m,
      rows,
      p.jacket,
      (r) => r[6],
      (r) => 2 * Math.PI - r[6],
      0.015,
      27,
    );
    // Convex rear panel supports the same editable number used on race suits.
    m.skin(
      [
        [0.201, 0.12, 0.021, -0.131],
        [0.243, 0.146, 0.029, -0.134],
        [0.309, 0.157, 0.034, -0.134],
        [0.396, 0.156, 0.036, -0.132],
        [0.451, 0.145, 0.029, -0.126],
        [0.465, 0.125, 0.023, -0.122],
      ],
      p.carbon,
      16,
      0.78,
    );
    number(m, Number.isInteger(jersey) && jersey >= 0 && jersey <= 99 ? jersey : 1);

    for (const s of [-1, 1]) {
      const arc = (section, color, left, right, offset, n = 4) =>
        strip(
          m,
          section,
          color,
          (r) => s * (s > 0 ? left : right)(r),
          (r) => s * (s > 0 ? right : left)(r),
          offset,
          n,
        );
      arc(
        collar,
        elastic,
        (r) => r[5],
        (r) => r[5] + 0.058,
        0.0056,
        3,
      );
      m.pipe(
        collar.map((r) => point(r, s * (r[5] + 0.048), 0.0062)),
        0.0016,
        seam,
        5,
      );
      arc(
        rows,
        p.rubber,
        (r) => r[6] - 0.007,
        (r) => r[6] + 0.044,
        0.02,
        3,
      );
      arc(
        rows,
        p.graphite,
        (r) => r[6] + 0.062,
        (r) => r[6] + 0.075,
        0.019,
        2,
      );
      m.pipe(
        rows.map((r) => point(r, s * r[6], 0.011)),
        0.008,
        p.rubber,
        5,
      );
      // Shoulder piping, safety reflectors, side lacing and release tabs.
      arc(
        rows.slice(11),
        p.rubber,
        (r) => r[6] + 0.146,
        (r) => r[6] + 0.331,
        0.019,
      );
      arc(
        rows.slice(12, 15),
        p.chalk,
        (r) => r[6] + 0.17,
        (r) => r[6] + 0.3,
        0.022,
      );
      arc(
        rows.slice(2, 13),
        p.carbon,
        () => 1.27,
        () => 1.96,
        0.018,
        5,
      );
      for (const row of rows.slice(3, 10)) {
        const start = point(row, s * 1.35, 0.022);
        const end = point(row, s * 1.81, 0.022);
        end[1] += 0.019;
        m.tube(start, end, 0.004, p.graphite, 6);
      }
      arc(
        rows.slice(4, 14),
        p.rubber,
        () => 2.1,
        () => 2.31,
        0.019,
        4,
      );
      arc(
        rows.slice(8, 13),
        p.chalk,
        () => 2.14,
        () => 2.24,
        0.023,
        3,
      );
      for (const y of [0.226, 0.448]) {
        const v = ([x, h, z]) => [s * x, h + y, z];
        m.face(
          [
            [0.006, 0.002, -0.16],
            [0.09, 0.025, -0.155],
            [0.097, 0.013, -0.156],
            [0.006, -0.013, -0.163],
          ].map(v),
          p.jacket,
          [0, 0, -1],
        );
      }
    }
    for (const [y, rx, rz] of [
      [0.139, 0.17, 0.142],
      [0.256, 0.183, 0.154],
    ]) {
      m.skin(
        [
          [y - 0.015, rx, rz],
          [y + 0.015, rx + 0.004, rz + 0.004],
        ],
        p.rubber,
        28,
        0.89,
        false,
      );
      buckle(m, y, rz + 0.005);
    }
    m.pipe(
      [
        [0, 0.074, 0.149],
        [0, 0.149, 0.151],
        [0, 0.206, 0.15],
        [0, 0.258, 0.167],
        [0, 0.302, 0.173],
        [0, 0.365, 0.202],
      ],
      0.0033,
      p.metal,
      6,
    );
    m.tube([-0.008, 0.359, 0.204], [0.008, 0.359, 0.204], 0.006, p.metal, 7);
    m.tube([0, 0.36, 0.205], [0, 0.328, 0.2], 0.0042, p.bright, 7);
    return m.finish();
  };
})();
