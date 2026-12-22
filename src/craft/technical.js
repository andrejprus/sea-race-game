(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const { Mesh, sprintFit, number, palette: p, cross, sub, unit } = race.craftTools;
  const pi = Math.PI;
  const sat = (x) => Math.max(0, Math.min(1, x));
  const ease = (a, b, x) => {
    const t = sat((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const bell = (x, c, w) => Math.exp(-((x - c) ** 2) / (w * w));
  const rgb = (hex, kind = 3) => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, kind];
  const black = rgb(0x0b121d),
    web = rgb(0x161f2b),
    selvedge = rgb(0x354557);
  const clip = rgb(0x192331, 2),
    edge = rgb(0x4c5d6e, 2);
  // Flotation fabric, lining, number panel, reflector, ink and piping.
  // The negative red channel of jacket is the existing team-dye sentinel.
  // prettier-ignore
  const uniforms=[
    [p.jacket, p.suit, p.carbon, rgb(0xffc545),p.chalk,rgb(0xffb335,5)],
    [rgb(0xf4f8fa),rgb(0xb9cddd),rgb(0x244475),rgb(0x55ccfb),p.chalk,rgb(0x67d9ff,5)],
    [rgb(0x27323b),rgb(0x13181d),rgb(0x393e42),rgb(0xe5a25e),rgb(0xffdfad),rgb(0xf49941,5)],
    [rgb(0x11aace),rgb(0x113673),rgb(0x14275d),rgb(0x59ffed),p.chalk,rgb(0x4cfaef,5)],
    [rgb(0xcbfa32),rgb(0x1b2b23),rgb(0x36472a),rgb(0xe7f7d8),rgb(0xe5ff6e),rgb(0xdfff64,5)],
    [rgb(0xd5193e),rgb(0xa21832),rgb(0xededeb),rgb(0xfff8ef),rgb(0x1f2734),rgb(0xff462d,5)]
  ];

  // The waist and chest share the adult sprint suit's anatomical landmarks.
  // Extra stations carry the closed neoprene liner to the hips and the neck.
  // Cubic interpolation with monotone tangents keeps the armholes round and
  // prevents overshoot where the shoulder rolls into the standing collar.
  // prettier-ignore
  const form=[
    [-.129,.034,.027,-.022,0],[-.124,.083,.061,-.021,0],
    [-.106,.137,.103,-.015,0],[-.075,.169,.13,-.008,0],
    [-.034,.181,.14,-.003,0],[.009,.177,.138,-.001,0],
    [.041,.164,.13,-.001,0], ...sprintFit.rows,
    [.573,.087,.07,.031,0],[.583,.079,.068,.035,0],
    [.597,.073,.069,.042,0],[.615,.068,.068,.047,0],
    [.634,.069,.07,.051,0],[.654,.078,.075,.052,0]
  ];
  function slope(i, k) {
    const secant = (j) => (form[j + 1][k] - form[j][k]) / (form[j + 1][0] - form[j][0]);
    if (i === 0) return secant(0);
    if (i === form.length - 1) return secant(i - 1);
    const a = secant(i - 1),
      b = secant(i);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }
  const tangents = form.map((_, i) => [0, ...[1, 2, 3, 4].map((k) => slope(i, k))]);
  function fit(y) {
    let i = 0;
    while (i < form.length - 2 && form[i + 1][0] < y) i++;
    const a = form[i],
      b = form[i + 1];
    const h = b[0] - a[0],
      t = sat((y - a[0]) / h);
    return [1, 2, 3, 4].map(
      (k) =>
        lerp(a[k], b[k], t * t * (3 - 2 * t)) +
        h * t * (1 - t) * ((1 - t) * tangents[i][k] - t * tangents[i + 1][k]),
    );
  }

  // At each level eight functional parts of the vest share one connected
  // surface. The two sides of every colour seam use precisely the same edge.
  // The strip widths move over the bust, not straight through the padding.
  function pattern(style, y) {
    const shoulder = ease(0.366, 0.568, y);
    const waist = bell(y, 0.174, 0.134);
    const sweeping = style === 3 ? 0.129 * Math.sin(y * 14.23 - 1.6) : 0;
    const seam = 0.128 + shoulder * [0.418, 0.346, 0.209, 0.266, 0.327, 0.278][style] + 0.044 * waist;
    const arm =
      0.882 +
      0.177 * waist -
      0.118 * bell(y, 0.445, 0.11) +
      0.24 * shoulder +
      sweeping +
      [0.032, 0.087, -0.062, 0.037, -0.041, 0.076][style];
    const aft = 2.246 + 0.267 * waist + 0.097 * shoulder - 0.083 * bell(y, 0.313, 0.107);
    const flank = Math.min(
      aft - 0.163,
      Math.max(
        arm + 0.394,
        1.806 + 0.214 * waist - 0.158 * shoulder + 0.163 * bell(y, 0.291, 0.1) - sweeping * 0.6,
      ),
    );
    return [
      0,
      0.054,
      seam,
      seam + 0.042,
      arm - 0.176,
      arm - 0.123,
      arm + 0.045,
      arm + 0.143,
      flank - 0.165,
      flank - 0.07,
      flank + 0.014,
      aft - 0.096,
      aft - 0.049,
      aft,
      pi,
    ];
  }

  // Change the height along a seam to cut a chevron or shoulder yoke without
  // layering separate decals. All displacements vanish at the joint anchors.
  function rise(style, y, a) {
    const aft = ease(1.744, 2.849, a);
    const shoulder = bell(y, 0.459, 0.067);
    const lower = bell(y, 0.223, 0.071);
    const mid = bell(y, 0.341, 0.104);
    const slope = 1 - a / pi;
    const arc = Math.sin(a);
    const lapel = shoulder * arc * [0.024, 0.029, -0.016, 0.031, -0.018, 0.02][style];
    const tail = lower * (1 - aft) * [0.016, 0.028, 0.009, 0.038, 0.024, -0.017][style];
    const twist = mid * arc * (slope - 0.32) * [0.014, 0.004, -0.027, 0.058, -0.023, 0.073][style];
    const atZip = ease(0.06, 0.68, a);
    return (lapel + tail + twist) * atZip * ease(0.074, 0.116, y) * (1 - ease(0.501, 0.548, y));
  }

  // The back protector also defines the race-number printing surface.
  const back = (x, y) => -0.1714 + 0.992 * x * x + 0.534 * (y - 0.341) ** 2;
  const power = (x) => x * (0.005 + x * x) ** -0.036;
  const hasHarness = (s) => s === 0 || s === 2 || s === 4;
  function shape(style, raw, angle, contour) {
    const a = Math.abs(angle);
    const y = raw + rise(style, raw, a);
    const [rx, rz, z, pad] = fit(y);
    const ca = Math.cos(angle),
      sa = Math.sin(angle);
    const top = 1 - ease(0.469, 0.585, y);
    const shell = ease(0.059, 0.09, y) * top;
    const thick = shell * [0.014, 0.018, 0.016, 0.012, 0.017, 0.013][style];
    const collar = ease(0.533, 0.566, y) * (1 - ease(0.578, 0.596, y));
    const hem = ease(0.005, 0.017, y) * (1 - ease(0.054, 0.066, y));
    const strap = ease(0.106, 0.121, raw) * (1 - ease(0.153, 0.166, raw));
    const rib = hasHarness(style)
      ? ease(0.236, 0.247, raw) * (1 - ease(0.269, 0.28, raw)) * (1 - ease(1.81, 2.093, a))
      : 0;
    const fold =
      style === 1
        ? 0.0032 *
          (0.5 + 0.5 * Math.cos((raw - 0.206) * 123)) *
          shell *
          ease(0.32, 0.888, a) *
          (1 - ease(1.976, 2.216, a))
        : 0;
    const bridge = bell(y, 0.399, 0.093);
    const relief = 0.0057 * strap + 0.0063 * rib + 0.0049 * collar + 0.0061 * hem + fold;
    const add = thick + relief + 0.003 * shell * Math.max(0, ca);
    const x = (rx + add) * power(sa);
    // A broad, continuous bridge of foam softens the transition between
    // left and right panels without adding a crease on the zipper axis.
    const swell = (bell(x, 0.085, 0.071) + bell(x, -0.085, 0.071)) * 0.799 + 0.201;
    const support = pad * swell * Math.max(ca, 0);
    const front = 0.005 * bridge * bell(angle, 0, 0.4);
    let depth = z + (rz + add) * power(ca) + (contour ? contour(x, y, ca, true) : support + front);
    const plate = ease(1.961, 2.311, a) * ease(0.156, 0.249, y) * (1 - ease(0.433, 0.51, y));
    depth = lerp(depth, back(x, y), plate);
    return [x, y, depth];
  }

  // Stations on the inside and outside edges of webbing and woven stripes
  // are retained even on the compact model.
  // prettier-ignore
  const essential=[-.129,-.124,-.106,-.075,-.034,.005,.017,.05,.06,.073,.085,.096,
    .106,.114,.121,.153,.16,.166,.183,.199,.214,.229,.236,.247,.269,.28,.301,.332,.37,.395,
    .411,.423,.433,.445,.463,.479,.497,.518,.536,.551,.563,.573,.58,.592,.613,.637,.654];
  // prettier-ignore
  const extra=[-.116,-.091,-.055,-.014,.011,.033,.055,.067,.08,.102,.136,.174,.191,.206,
    .222,.242,.257,.274,.29,.315,.345,.357,.382,.403,.417,.439,.454,.471,.488,.505,.527,
    .544,.557,.568,.585,.602,.626];
  const fine = [1, 1, 1, 5, 1, 2, 1, 5, 1, 1, 2, 1, 1, 8];
  const coarse = [1, 1, 1, 3, 1, 1, 1, 3, 1, 1, 1, 1, 1, 5];
  function swatch(style, band, y, side, cell) {
    const [main, lining, armor, tape, , glow] = uniforms[style];
    if (y < 0.005) return band >= 11 || band === 7 ? p.carbon : lining;
    if (y < 0.073) return y > 0.05 && y < 0.06 ? selvedge : y < 0.017 || y > 0.06 ? black : web;
    if (y > 0.58) return y < 0.592 ? web : black;
    if (y > 0.551) return y > 0.563 && y < 0.573 ? lining : black;
    if (y < 0.096) return y > 0.085 ? p.jacket : black;
    if (y > 0.106 && y < 0.166) {
      if (y < 0.114 || y > 0.16) return black;
      if (y < 0.121 || y > 0.153) return selvedge;
      return band === 5 || band === 10 ? black : web;
    }
    if (hasHarness(style) && y > 0.236 && y < 0.28 && band < 10) {
      return y > 0.247 && y < 0.269 ? web : black;
    }
    if (band === 0) return black;
    if (band === 1) return style === 1 ? armor : style === 5 ? lining : web;
    if (band === 2) return y > 0.423 ? glow : style === 0 ? p.graphite : tape;
    if (band === 3) return main;
    if (band === 4) return style === 2 ? black : style === 4 ? lining : tape;
    if (band === 5) {
      if (y > 0.433 && y < 0.497) return y < 0.445 || y > 0.479 ? web : style === 1 ? armor : p.chalk;
      if (style === 5 && side === 1) return p.chalk;
      return style === 0 ? lining : style === 4 ? tape : p.jacket;
    }
    if (band === 6 || band === 8) return y > 0.423 && y < 0.518 ? tape : black;
    if (band === 7) return y > 0.479 ? lining : style === 3 ? armor : lining;
    if (band === 9) return style === 0 || style === 1 ? main : p.jacket;
    if (band === 10) return y > 0.445 ? lining : main;
    if (band === 11) return y > 0.411 ? glow : tape;
    if (band === 12) return y > 0.445 ? lining : black;
    if (y > 0.497) return main;
    if (y > 0.463) return style === 1 ? armor : lining;
    if (y > 0.445) return style === 0 || style === 2 || style === 3 ? tape : main;
    if (y > 0.433 || (y < 0.236 && y > 0.214)) return style === 5 ? black : style === 1 ? main : lining;
    if (y > 0.229) return armor;
    if (style === 5 && y > 0.166) return (cell + Number(y > 0.183)) % 2 ? p.chalk : p.carbon;
    if (style === 3) return y > 0.199 ? tape : y > 0.183 ? main : armor;
    return y > 0.199 ? tape : main;
  }

  function garment(m, style, detail, contour) {
    const cuts = detail ? fine : coarse;
    const stations = detail ? [...essential, ...extra].sort((a, b) => a - b) : essential;
    const cells = [];
    for (const s of [1, -1])
      for (let i = 0; i < cuts.length; i++) {
        const band = s > 0 ? i : cuts.length - i - 1;
        for (let k = 0; k < cuts[band]; k++) {
          const t = k / cuts[band];
          cells.push({ s, band, k, t: s > 0 ? t : 1 - t });
        }
      }
    const count = cells.length;
    const angles = stations.map((y) => {
      const cuts = pattern(style, y);
      return cells.map(({ s, band, t }) => s * lerp(cuts[band], cuts[band + 1], t));
    });
    const rings = angles.map((row, i) => row.map((a) => shape(style, stations[i], a, contour)));
    // Share positions AND smooth normals across colour seams. Duplicating
    // only the attribute records means a printed stripe cannot lift or sink.
    const normals = rings.map((row, i) =>
      row.map((v, j) => {
        const lo = row[(j + count - 1) % count],
          hi = row[(j + 1) % count];
        const prev = rings[Math.max(0, i - 1)][j],
          next = rings[Math.min(rings.length - 1, i + 1)][j];
        return unit(cross(sub(hi, lo), sub(next, prev)));
      }),
    );
    const ids = rings.map((row, i) =>
      row.map((v, j) => {
        const normal = normals[i][j];
        const colors = new Map();
        return (color) => {
          if (colors.has(color)) return colors.get(color);
          const id = m.vertex(v, color);
          for (let k = 0; k < 3; k++) m.vertices[id * 10 + 3 + k] = normal[k];
          colors.set(color, id);
          return id;
        };
      }),
    );
    for (let i = 1; i < rings.length; i++)
      for (let j = 0; j < count; j++) {
        const { band, s, k } = cells[j];
        const y = (stations[i - 1] + stations[i]) * 0.5;
        const color = swatch(style, band, y, s, k);
        const h = (j + 1) % count;
        const a = ids[i - 1][j](color),
          b = ids[i - 1][h](color),
          c = ids[i][j](color),
          d = ids[i][h](color);
        m.indices.push(a, b, c, c, b, d);
      }
    m.face(rings[0], uniforms[style][1], [0, -1, 0]);
    m.face(rings.at(-1), black, [0, 1, 0]);
    // Locate the exact underlying triangle before offsetting a fitting.
    // This also works for the compact tessellation, where projecting back
    // onto the analytic body could leave a gap between the two surfaces.
    return (angle, y, lift = 0) => {
      const target = angle < 0 ? angle + pi * 2 : angle;
      let i = 0;
      while (i < stations.length - 2 && stations[i + 1] < y) i++;
      const v = sat((y - stations[i]) / (stations[i + 1] - stations[i]));
      let j = 0,
        lo = 0,
        hi;
      for (; j < count; j++) {
        hi = j === count - 1 ? 2 * pi : lerp(angles[i][j + 1], angles[i + 1][j + 1], v);
        if (hi < 0) hi += pi * 2;
        if (hi >= target) break;
        lo = hi;
      }
      const u = sat((target - lo) / (hi - lo)),
        k = (j + 1) % count;
      const interp = (data, axis) => {
        const a = data[i][j][axis],
          b = data[i][k][axis];
        const c = data[i + 1][j][axis],
          d = data[i + 1][k][axis];
        return u + v <= 1
          ? a * (1 - u - v) + b * u + c * v
          : b * (1 - v) + c * (1 - u) + d * (u + v - 1);
      };
      return [0, 1, 2].map((n) => interp(rings, n) + lift * interp(normals, n));
    };
  }

  // A rounded patch with a turned-in edge. The outer row tucks into the
  // underlying textile. Return the same parametrisation for its stitching,
  // fasteners and markings, including the raised crown of the patch.
  const facets = [-1, -0.899, -0.702, -0.348, 0, 0.348, 0.702, 0.899, 1];
  const basic = [-1, -0.804, -0.393, 0, 0.393, 0.804, 1];
  function pad(m, detail, mount, color, height, round = 0.079, span = 1) {
    const surface = (u, v, lift = 0) => {
      const x = u * (1 - round * v ** 4);
      const y = v * (1 - round * u ** 4);
      const edge = (1 - u ** 10) * (1 - v ** 10);
      const depth = lerp(-0.00071, height * (1 - 0.056 * (u * u + v * v)), edge);
      return mount(x, y, depth + lift);
    };
    const a = detail ? facets : basic;
    const b = span > 1 ? [-1, -0.9, -0.67, -0.39, -0.18, 0, 0.18, 0.39, 0.67, 0.9, 1] : a;
    m.grid(
      a.map((v) => b.map((u) => surface(u, v))),
      color,
    );
    return surface;
  }

  function square(at, a, y, w, h, tilt = 0) {
    return (u, v, d) => at(a + w * u, y + h * v + tilt * u, d);
  }

  function line(m, at, paint, x, y, w, h, slope = 0, n = 2, offset = 0.00121) {
    const row = (z) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = (2 * i) / n - 1;
        return at(x + w * t, y + z * h + t * slope, offset);
      });
    const steps = Math.max(1, Math.ceil(h / 0.243));
    m.grid(
      Array.from({ length: steps + 1 }, (_, i) => row((2 * i) / steps - 1)),
      paint,
    );
  }

  // Segmented centre closure and sealed metal pull. The runner follows
  // the foam bridge between the two buoyancy panels all the way up.
  function zip(m, at, style, detail) {
    const end = 0.491;
    const ends = [[0.164, hasHarness(style) ? 0.241 : end]];
    if (hasHarness(style)) ends.push([0.277, end]);
    for (const [a, b] of ends) {
      const steps = Math.ceil((b - a) / (detail ? 0.009 : 0.016));
      const track = Array.from({ length: steps + 1 }, (_, i) => {
        const y = lerp(a, b, i / steps);
        return [
          at(-0.033, y, -0.0005),
          at(-0.025, y, 0.0028),
          at(0, y, 0.0036),
          at(0.025, y, 0.0028),
          at(0.033, y, -0.0005),
        ];
      });
      m.grid(track, selvedge);
      if (detail)
        for (let y = a + 0.006; y < b - 0.003; y += 0.006) {
          for (const s of [-1, 1]) {
            line(m, at, p.metal, s * 0.009, y + 0.00147 * s, 0.009, 0.00144, 0.00057, 1, 0.00437);
          }
        }
    }
    const stop = pad(m, detail, square(at, 0, 0.496, 0.047, 0.013), edge, 0.007);
    line(m, stop, p.bright, 0, 0.352, 0.706, 0.087);
    const pull = pad(
      m,
      detail,
      (u, v, d) => at(0.032 * u + 0.031 * (1 - v), 0.475 + 0.016 * v, d + 0.0044),
      clip,
      0.008,
    );
    line(m, pull, uniforms[style][3], 0, -0.394, 0.546, 0.116);
    line(m, pull, p.metal, 0, 0.33, 0.585, 0.103);
  }

  function clasp(m, at, style, detail, y) {
    const small = y > 0.2;
    const w = small ? 0.208 : 0.244,
      h = small ? 0.0151 : 0.0213;
    const body = pad(m, detail, square(at, 0, y, w, h), clip, 0.0112, 0.054, 2);
    // Keep the side releases separated by a narrow groove.
    for (const s of [-1, 1]) {
      line(m, body, edge, s * 0.592, 0, 0.099, 0.612);
      line(m, body, black, s * 0.57, 0, 0.059, 0.438, 0, 1, 0.002);
      line(m, body, p.metal, s * 0.403, 0, 0.024, 0.636);
      if (detail) {
        line(m, body, selvedge, s * 0.223, 0.324, 0.129, 0.072, s * 0.046);
        line(m, body, selvedge, s * 0.223, -0.324, 0.129, 0.072, -s * 0.046);
      }
      const loop = pad(m, detail, square(at, s * 0.447, y, 0.069, h * 0.987), web, 0.0056);
      line(m, loop, p.graphite, s * 0.32, 0, 0.097, 0.54);
      line(m, loop, style === 0 ? uniforms[style][3] : p.jacket, -s * 0.27, 0, 0.166, 0.621);
      if (detail)
        for (let j = 0; j < 7; j++) {
          for (const dir of [-1, 1])
            line(
              m,
              at,
              selvedge,
              s * (0.555 + j * 0.054),
              y + h * 0.486 * dir,
              0.017,
              0.00084,
              0,
              1,
              0.00118,
            );
        }
    }
    line(m, body, black, 0, 0, 0.045, 0.71);
    line(m, body, uniforms[style][3], 0, 0, 0.226, 0.069);
  }

  function kidney(m, at, style, detail, s) {
    const [main, lining, armor, tape, , glow] = uniforms[style];
    const n = [3, 4, 3, 3, 2, 3][style];
    const step = 0.131 / n;
    for (let i = 0; i < n; i++) {
      const center = s * (1.404 + 0.042 * bell(i / n, 0.18, 0.26));
      const color = style === 3 ? lining : style === 5 ? web : style === 1 ? main : armor;
      const patch = pad(
        m,
        detail,
        square(
          at,
          center,
          0.286 + step * (i + 0.5),
          0.227,
          step * 0.419,
          s * [0.011, -0.006, 0.002, 0.021, -0.011, 0.005][style],
        ),
        color,
        style === 2 ? 0.013 : 0.0096,
      );
      if (style !== 1)
        line(m, patch, style === 3 ? glow : tape, -s * 0.501, 0, 0.064, 0.47, 0.12, 2, 0.00167);
      if (detail && style === 2)
        for (const y of [-0.32, 0, 0.32]) line(m, patch, black, 0.093 * s, y, 0.294, 0.047, 0.052, 3);
    }
    const strap = pad(m, detail, square(at, pi + s * 0.647, 0.136, 0.111, 0.025), black, 0.0061);
    line(m, strap, edge, 0, 0, 0.397, 0.675);
    line(m, strap, web, 0, 0, 0.229, 0.576, 0, 1, 0.0021);
  }

  function shoulder(m, at, style, detail, s) {
    const [main, , armor, tape, , glow] = uniforms[style];
    const harness = (u, v, d) => {
      const y = 0.462 + 0.045 * v;
      const a = pattern(style, y)[5] + 0.078;
      return at(s * a + 0.123 * u, y, d);
    };
    const patch = pad(
      m,
      detail,
      harness,
      style === 1 ? armor : black,
      style === 4 ? 0.0093 : 0.0058,
      0.04,
    );
    const stripes = style === 4 ? 4 : style === 2 ? 3 : 2;
    for (let i = 0; i < stripes; i++) {
      const v = lerp(-0.536, 0.548, i / (stripes - 1));
      const paint = style === 4 && i % 2 === 0 ? glow : i === 0 ? tape : style === 1 ? p.chalk : main;
      line(m, patch, paint, 0, v, 0.538, stripes === 4 ? 0.117 : 0.146, s * 0.087, 4, 0.00159);
    }
    if (detail)
      for (const edge of [-1, 1])
        for (let i = -3; i <= 3; i++)
          line(m, patch, selvedge, 0.699 * edge, 0.205 * i, 0.029, 0.052, 0, 1, 0.00146);

    // Load-bearing tabs where the shoulder straps meet the rear protector.
    const catchPlate = pad(
      m,
      detail,
      square(at, s * 2.013, 0.435, 0.099, 0.049, -s * 0.012),
      black,
      0.0058,
    );
    for (const dir of [-1, 1]) {
      line(m, catchPlate, dir > 0 ? tape : main, 0, dir * 0.433, 0.539, 0.106, 0.0, 3, 0.00163);
    }
    line(m, catchPlate, p.metal, 0, 0, 0.595, 0.116, 0.0, 3, 0.00188);
    line(m, catchPlate, web, 0, 0, 0.386, 0.033, 0.0, 3, 0.00256);
  }

  function rescue(m, at, style, detail, s) {
    const [, lining, , tape, , glow] = uniforms[style];
    const patch = pad(
      m,
      detail,
      square(at, 0.409 * s, 0.396, 0.145, 0.028, 0.007 * s),
      lining,
      0.0049,
      0.116,
    );
    if (s === 1) {
      // Alternating reflective quarters embroidered around a life ring.
      for (let j = 0; j < 8; j++) {
        const row = (r) =>
          Array.from({ length: 5 }, (_, k) => {
            const a = ((j + k / 4) * pi) / 4 + pi / 8;
            return patch(0.619 * r * Math.cos(a), 0.653 * r * Math.sin(a), 0.00169);
          });
        m.grid([row(1), row(0.512)], j % 2 ? p.chalk : tape);
      }
    } else {
      for (let i = -1; i <= 1; i++)
        line(
          m,
          patch,
          i === 1 ? glow : p.chalk,
          0.117 * i,
          0.405 * i,
          0.427 - 0.084 * i,
          0.102,
          0.107,
          3,
        );
    }
    const pocket = pad(
      m,
      detail,
      square(at, 0.597 * s, 0.316, 0.257, 0.027, s * 0.0057),
      p.jacket,
      0.0066,
      0.044,
      2,
    );
    line(m, pocket, web, 0, 0.313, 0.719, 0.072, 0.077 * s, 7, 0.00158);
    line(m, pocket, clip, s * 0.559, 0.205, 0.065, 0.228, 0.037 * s, 2, 0.0027);
    line(m, pocket, tape, s * 0.572, 0.142, 0.03, 0.108, 0, 2, 0.00333);
  }

  function arctic(m, at, style, detail, s) {
    const [main, , armor, tape] = uniforms[style];
    // Broad insulated baffles taper upwards towards the flanks.
    for (let i = 0; i < 3; i++) {
      const ridge = pad(
        m,
        detail,
        square(at, s * 0.601, 0.189 + 0.042 * i, 0.382, 0.0189, 0.013 * s),
        main,
        0.0097,
        0.086,
        2,
      );
      if (i === 2) line(m, ridge, tape, 0, 0.236, 0.713, 0.081, 0, 7, 0.00157);
    }
    const badge = pad(
      m,
      true,
      square(at, s * 0.381, 0.39, 0.148, 0.029, 0.003 * s),
      armor,
      0.0056,
      0.14,
    );
    if (s < 0) {
      for (let i = -1; i <= 1; i++) {
        line(m, badge, i === 0 ? tape : p.chalk, 0.139 * i, 0.413 * i, 0.404, 0.119, -0.042, 3);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const turn = (i * pi) / 3 + pi / 6;
        const spoke = (u, v) =>
          badge(
            v * Math.cos(turn) + u * Math.sin(turn),
            v * Math.sin(turn) - u * Math.cos(turn),
            0.0016,
          );
        m.grid(
          [[-0.073, 0.073].map((u) => spoke(u, 0.115)), [-0.162, 0.162].map((u) => spoke(u, 0.668))],
          i % 2 ? tape : p.chalk,
        );
      }
    }
  }

  function basalt(m, at, style, detail, s) {
    const [, , armor, tape] = uniforms[style];
    for (let j = 0; j < 3; j++) {
      const slab = pad(
        m,
        detail,
        square(at, s * 0.43, 0.302 + j * 0.048, 0.226 - 0.029 * j, 0.02, 0.004 * s),
        j === 2 ? web : armor,
        0.009,
        0.103,
        2,
      );
      for (let i = -1; i <= 1; i++) {
        line(
          m,
          slab,
          j === 2 && i === 1 ? tape : black,
          i * 0.232,
          0.034 * i,
          0.051,
          0.445,
          0.069 * s,
          1,
          0.00164,
        );
      }
    }
  }

  function surf(m, at, style, detail, s) {
    const [, lining, , tape, , glow] = uniforms[style];
    // Three tapered wave crests graduate from the abdomen to the rib edge.
    for (let i = 0; i < 3; i++) {
      const rows = [-1, 1].map((side) =>
        Array.from({ length: detail ? 22 : 14 }, (_, j) => {
          const t = j / (detail ? 21 : 13);
          const u = s > 0 ? t : 1 - t;
          const a = 0.227 + 0.039 * i + (0.689 - i * 0.064) * u;
          const y = 0.185 + 0.027 * i + 0.058 * u - 0.017 * Math.sin(u * pi);
          return at(s * a, y + side * (0.003 + 0.007 * (1 - u)), 0.00142);
        }),
      );
      m.grid(rows, [lining, tape, lining][i]);
    }
    const wave = pad(
      m,
      detail,
      square(at, s * 0.407, 0.365, 0.155, 0.029, 0.012 * s),
      lining,
      0.0049,
      0.17,
    );
    for (let i = -1; i <= 1; i++) {
      const rows = [-1, 1].map((side) =>
        Array.from({ length: 11 }, (_, j) => {
          const u = (j / 10 - 0.5) * 1.24;
          return wave(u, 0.373 * i + 0.133 * Math.sin(u * 5) + side * 0.077, 0.00145);
        }),
      );
      m.grid(rows, i === 0 ? glow : p.chalk);
    }
  }

  function lime(m, at, style, detail, s) {
    const [main, , , tape, , glow] = uniforms[style];
    // Tall rigid retainers for a paired emergency strobe.
    const base = pad(
      m,
      true,
      square(at, s * 0.388, 0.353, 0.131, 0.045, s * 0.004),
      black,
      0.0091,
      0.122,
    );
    const light = pad(
      m,
      detail,
      (u, v, d) => base(0.607 * u, 0.73 * v, d + 0.00175),
      edge,
      0.0038,
      0.11,
    );
    for (let i = -2; i <= 2; i++) {
      line(m, light, i % 2 === 0 ? glow : tape, 0, i * 0.321, 0.542, 0.092, 0, 3, 0.00164);
    }
    const webbing = pad(
      m,
      detail,
      square(at, s * 0.722, 0.205, 0.347, 0.022, -0.011 * s),
      black,
      0.0061,
      0.06,
      2,
    );
    for (let i = -2; i <= 2; i++)
      line(m, webbing, i === 0 ? tape : main, 0.282 * i, 0.033 * i, 0.063, 0.527, 0.133, 2);
  }

  function carmine(m, at, style, detail, s) {
    const [, lining, , tape] = uniforms[style];
    const patch = pad(
      m,
      detail,
      square(at, s * 0.443, 0.348, 0.211, 0.024, 0.021 * s),
      lining,
      0.0047,
      0.056,
      2,
    );
    if (s > 0) {
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 2; j++) {
          line(
            m,
            patch,
            (i + j) % 2 === 0 ? tape : black,
            (i - 2.5) * 0.242,
            (j - 0.5) * 0.638,
            0.121,
            0.319,
            0,
            2,
            0.00172,
          );
        }
    } else {
      for (let i = -2; i <= 2; i++) {
        line(m, patch, i === -2 ? p.jacket : p.chalk, 0.251 * i, 0, 0.071, 0.54, 0.11, 2, 0.00144);
      }
    }
    const weave = pad(
      m,
      detail,
      square(at, s * 0.611, 0.207, 0.396, 0.022, 0.009 * s),
      black,
      0.0047,
      0.042,
      2,
    );
    for (let i = -3; i <= 3; i++)
      line(m, weave, i === 0 ? tape : lining, i * 0.195, 0.032 * i, 0.053, 0.489, 0.083, 2, 0.00146);
  }

  function tether(m, at, style, detail) {
    // A forged D-ring retained by the doubled web on the lumbar strap. Its
    // upper bar runs through the tab instead of hanging behind the rider.
    const root = pad(m, detail, square(at, pi, 0.137, 0.118, 0.023), black, 0.0115, 0.082);
    for (let i = -1; i <= 1; i++)
      line(m, root, i === 0 ? uniforms[style][3] : selvedge, 0, i * 0.315, 0.586, 0.06);
    const z = at(pi, 0.124, 0.0069)[2];
    const count = detail ? 24 : 12,
      sides = detail ? 8 : 6;
    const path = Array.from({ length: count }, (_, i) => {
      const t = (2 * pi * i) / count,
        b = Math.min(0.382, Math.cos(t));
      return [0.024 * Math.sin(t), 0.124 + 0.022 * (b - 0.382), z + 0.0034 * (b - 0.382)];
    });
    const section = path.map((c, i) => {
      const tangent = unit(sub(path[(i + 1) % count], path[(i + count - 1) % count]));
      const y = unit(cross(tangent, [0, 0, -1])),
        x = cross(y, tangent);
      return Array.from({ length: sides }, (_, j) => {
        const t = (2 * pi * j) / sides;
        return c.map((v, k) => v + 0.00372 * (Math.cos(t) * x[k] + Math.sin(t) * y[k]));
      });
    });
    m.grid([...section, section[0]], p.metal, null, true);
  }

  function print(m, style, jersey, detail) {
    const ink = uniforms[style][4];
    // Preserve the player's italic race digits. Tessellate each stroke onto
    // the same convex surface as the protector, with close-set screen ink.
    const emit = ([x, y]) => {
      const i = m.vertex([x, y, back(x, y) - 0.0018], ink);
      const normal = unit([1.984 * x, 1.068 * (y - 0.341), -1]);
      for (let j = 0; j < 3; j++) m.vertices[i * 10 + 3 + j] = normal[j];
      return i;
    };
    number(
      {
        face(points) {
          for (let i = 2; i < points.length; i++) {
            const a = points[0],
              b = points[i - 1],
              c = points[i];
            const flip = (b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0]);
            const steps = detail ? 3 : 2;
            let prev;
            for (let j = 0; j <= steps; j++) {
              const row = [];
              for (let k = 0; k <= j; k++) {
                const t = j / steps,
                  v = k / steps;
                row.push(
                  emit([
                    a[0] * (1 - t) + b[0] * (t - v) + c[0] * v,
                    a[1] * (1 - t) + b[1] * (t - v) + c[1] * v,
                  ]),
                );
              }
              for (let k = 0; k < j; k++) {
                const tri = (a, b, c) => (flip ? m.indices.push(a, c, b) : m.indices.push(a, b, c));
                tri(prev[k], row[k], row[k + 1]);
                if (k) tri(prev[k - 1], row[k], prev[k]);
              }
              prev = row;
            }
          }
        },
      },
      jersey,
    );
  }

  race.technicalSuit = (suit, jersey, detail = true, contour) => {
    const style = Number.isInteger(suit) && suit >= 0 && suit < 6 ? suit : 0;
    const bib = Number.isInteger(jersey) && jersey >= 0 && jersey <= 99 ? jersey : 1;
    const m = new Mesh();
    const at = garment(m, style, detail, contour);
    zip(m, at, style, detail);
    clasp(m, at, style, detail, 0.137);
    if (hasHarness(style)) clasp(m, at, style, detail, 0.258);
    tether(m, at, style, detail);
    const insignia = [rescue, arctic, basalt, surf, lime, carmine][style];
    for (const s of [-1, 1]) {
      kidney(m, at, style, detail, s);
      shoulder(m, at, style, detail, s);
      insignia(m, at, style, detail, s);
    }
    print(m, style, bib, detail);
    return m.finish();
  };
})();
