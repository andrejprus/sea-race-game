(() => {
  "use strict";

  const race = globalThis.SeaRace;
  const { palette: p, sub, mul, mix } = race.craftTools;
  const { bright, metal, graphite, inset, carbon, rubber, darkGlass, hull, enamel } = p;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const tau = Math.PI * 2;
  const signs = [-1, 1];
  const sweep = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(tau * i / n, i));
  const radial = (x, y, a, r, h = r) => [x + r * Math.cos(a), y + h * Math.sin(a)];
  const steel = [.21, .29, .41, 4], nickel = [.7, .77, .83, 4];
  const frost = [.86, .98, 1, 5], honey = [1, .53, .045, 5];
  const aqua = [.03, .97, .87, 5], indigo = [.25, .15, .95, 5];

  // Low-level mesh tools can also be used standalone, before the shop
  // catalog loads. In game the fitted LEDs share the water shader's swatch.
  const swatches = [
    0, 0x06ebff, 0xff1588, 0x9eff1a, 0xff9100, 0x9847ff, 0xc5fdff,
    0xff3720, 0x00f5ac, 0x4166ff, 0xebff42, 0xff50c9, 0x22ebd0, 0x9687ff,
    0xffbd0a, 0xff1465, 0x0aff56, 0xff5d03, 0x009bff, 0xd436ff, 0xffde77,
    0x7153ff, 0xff8493, 0x52ffe1, 0xeb27b1, 0x76cfff, 0xff7858, 0x707fff, 0xff1435,
    0x12ffbd,
  ];
  function colors(level) {
    const n = swatches[level];
    const rgb = race.fleet?.neon[level] ? race.fleet.rgb(race.fleet.neon[level]) :
      [16, 8, 0].map(shift => ((n >> shift) & 255) / 255);
    return {
      light: [...rgb, 5],
      core: [...mix(rgb, frost, .58), 5],
      lens: [...mix(rgb, inset, .56), 5],
      anodized: [...mix(rgb, hull, .42), 4],
    };
  }

  // Draw in millimetres on the lens face. The axes are distance along the
  // mounting channel, height and outward relief. Wrap the complete casting
  // on the corresponding rail only once, before the normal family fit.
  function rail(mount) {
    if (mount.outerRail === mount.rail) return mount.rail.map(row => mul(row, 1000));
    // The pair of outer floats carries the lights on the trimaran. Follow
    // the outer chine up to the spray deflector below the forward crossbeam.
    const x = mount.outerRail[0][1] * 1000 - 63;
    return [
      [mount.stern * 1000 + 43, x + 80, 230],
      [-1209, x + 107, 220], [-805, x + 89, 180], [-226, x + 89, 166],
      [280, x + 92, 181], [692, x + 78, 216], [987, x + 58, 254],
      [1289, x - 3, 306], [1420, x - 45, 332],
    ];
  }
  function station(track, z) {
    let i = 1;
    while (i < track.length - 1 && track[i][0] < z) i++;
    const [a, u, v] = track[i - 1], [b, w, h] = track[i];
    const dx = (w - u) / (b - a), dy = (h - v) / (b - a);
    return [u + dx * (z - a), v + dy * (z - a), dx, dy];
  }

  race.craftTools.neonParts = ({ pair, turned, hose, gold, copper, cobalt, scarlet }) => {
    function optics(m, tint, anchor) {
      const { light, core, lens, anodized } = tint;
      function plate(outline, back, face, paint, edge = carbon) {
        m.extrude(outline.map(([x, y]) => [x, y, back]), [0, 0, face - back], paint, edge);
      }
      function beam(a, b, width, back, face, paint, edge) {
        const [x, y] = a, [u, v] = b;
        const t = width * .5 / Math.hypot(u - x, v - y);
        const dx = (v - y) * t, dy = (x - u) * t;
        plate([[x + dx, y + dy], [u + dx, v + dy], [u - dx, v - dy], [x - dx, y - dy]],
          back, face, paint, edge);
      }

      // Each row is a vertical cross section [position, low, high, depth
      // adjustment]. The independent strips give the diffuser two polished
      // bevels, crisp lips and a closed back even across a curved chine.
      function strip(rows, back, face, paint = light, bevel = lens, edge = carbon, cut = 4) {
        const sections = rows.map(([x, a, b, d = 0]) => {
          const r = Math.min(cut, (b - a) * .32, (face - back) * .6);
          return [[a, back], [a, face - r], [a + r, face], [b - r, face], [b, face - r], [b, back]]
            .map(([y, z]) => [x, y, z + d]);
        });
        const hints = [[0, -1, 0], [0, -1, 1], Z, [0, 1, 1], Y, [0, 0, -1]];
        [edge, bevel, paint, bevel, edge, edge].forEach((color, i) => {
          m.grid(sections.map(row => [row[i], row[(i + 1) % 6]]), color, hints[i]);
        });
        m.face(sections[0], edge, [-1, 0, 0]);
        m.face(sections.at(-1), edge, X);
      }

      // Curved acrylic light pipe. Both ends are ground and capped. Fit
      // the smaller hot filament a few millimetres proud of the coloured shell.
      function tube(points, size, color, sides = 8) {
        if (points.length === 2) return m.tube(points[0], points[1], size, color, sides);
        const start = m.vertices.length;
        hose(m, points, size, color, sides);
        for (const i of [0, points.length - 1]) {
          const cap = Array.from({ length: sides }, (_, j) => {
            const k = start + 10 * (i * sides + j);
            return m.vertices.slice(k, k + 3);
          });
          m.face(cap, color, sub(points[i], points[i ? i - 1 : 1]));
        }
      }
      function guide(points, radius, paint = light, highlight = core) {
        tube(points, radius, paint);
        tube(points.map(([x, y, d]) => [x, y, d + radius * .85]), radius * .29, highlight, 6);
      }
      function arc(x, y, d, r, a, b, width, color = light, n = 14, h = r) {
        const rows = sweep(n, t => {
          const theta = a + t * (b - a);
          return [[r - width, -width * .5], [r - width, 0], [r, 0], [r, -width * .5]]
            .map(([v, z]) => [...radial(x, y, theta, v, v * h / r), d + z]);
        });
        const forward = b > a ? rows : rows.reverse();
        for (let j = 0; j < 4; j++) {
          const bands = forward.map(row => [row[j], row[(j + 1) % 4]]);
          m.grid(bands, [lens, color, lens, carbon][j]);
        }
        if (Math.abs(b - a) < tau - .0001) {
          m.face(forward[0], lens, sub(forward[0][0], forward[1][0]));
          m.face(forward.at(-1), lens, sub(forward.at(-1)[0], forward.at(-2)[0]));
        }
      }
      function turn(x, y, d, profile, paints, n = 12) {
        const [z, r] = profile[0];
        m.face(ring(n, a => [...radial(x, y, a, r), d + z]), paints[0], [0, 0, -1]);
        turned(m, [x, y, d], Z, profile, paints, n);
      }
      function pin(x, y, d, r = 5, paint = bright) {
        m.tube([x, y, d - 3], [x, y, d + 2.4], r, paint, 6, r * .8);
        m.tube([x, y, d + 2], [x, y, d + 2.8], r * .39, inset, 6);
      }
      function eye(x, y, d, r, color = light, n = 12) {
        turn(x, y, d, [[-.5, .76], [-.36, 1], [-.09, 1], [0, .89], [0, .69], [-.15, .64],
          [-.14, .53], [.045, .42], [.113, .205]].map(([a, b]) => [a * r, b * r]),
          [steel, graphite, nickel, color, anodized, inset, color, core, frost], n);
      }

      // A saddle clamp closes over the rubber rub rail. Narrow through-bolts
      // carry the lamp on deeper offsets beside a fairing or an outrigger.
      function foot(x, y, d, size = 14, paint = steel) {
        const [u, h] = anchor(x), v = d - 6;
        const p = [x, h, u - 6], q = [x, y, v + 5];
        m.tube([x, h, u - 27], [x, h, u + 7], size * 1.07, rubber, 8, size * 1.25);
        m.tube(p, q, size * .72, paint, 8, size * .63);
        m.tube([x, y, v - 4], [x, y, d + 5], size, graphite, 8, size * .88);
        m.tube([x, y, d - 1], [x, y, d + 3], size * 1.04, nickel, 8);
      }
      return { m, ...tint, plate, strip, beam, tube, guide, arc, turn, pin, eye, foot };
    }

    // 01. A cold continuous light guide follows the forward chine. A
    // serrated metal return protects the inner edge against the spray.
    function ice({ strip, foot, pin, light, lens, core, anodized }) {
      for (const x of [-373, 45, 326]) foot(x, 6, 3, 12);
      strip([[-442, 3, 15], [-370, -14, 30], [-180, -17, 26], [27, -16, 20],
        [215, -8, 24], [335, 2, 34], [439, 25, 34]], -3, 14, inset, nickel, steel);
      strip([[-398, 2, 11], [-335, -7, 17], [-187, -8, 17], [40, -8, 10],
        [206, 1, 15], [334, 13, 26], [394, 24, 29]], 12, 24, light, core, lens);
      for (let i = 0; i < 5; i++) {
        const a = i * 47 - 340;
        strip([[a, 24 - i, 28 - i], [a + 9, 18 - i, 41 - i * 2],
          [a + 43, 18 - i, 29 - i]], 7, 21, i & 1 ? bright : core, metal, anodized, 2);
      }
      pin(-412, 9, 14, 4);
      pin(385, 30, 14, 3.5);
    }

    // 02. An open branch of round ruby projectors. Each glass pearl
    // has its own bezel and stem, with the feed hidden in the Y fork.
    function berry({ eye, tube, foot, guide, light, core }) {
      foot(-104, 0, 3, 16);
      foot(100, 8, 4, 17);
      tube([[-116, 0, 9], [-75, 4, 9], [-41, 27, 8], [46, 26, 8], [85, 8, 11],
        [113, 9, 11]], 13, graphite, 8);
      tube([[-43, 28, 8], [-15, 5, 15], [46, 26, 8]], 12, steel);
      guide([[-111, 1, 15], [-69, 9, 14], [-44, 30, 13]], 6, core);
      eye(-105, 0, 28, 18, light, 8);
      eye(-64, 16, 29, 21, light, 8);
      eye(-33, 54, 29, 25, light, 10);
      eye(-5, 5, 35, 29, light, 10);
      eye(28, 55, 33, 29, light, 10);
      eye(64, 12, 31, 26, light, 10);
      eye(108, 8, 28, 16, light, 8);
      tube([[-35, 54, 14], [-42, 30, 10]], 13, nickel);
      tube([[29, 55, 18], [36, 27, 9]], 14, nickel);
    }

    // 03. Swept fins carry the green light on their leading edges.
    // The aft fin is the longest; the final blade folds into a silver toe.
    function lime({ foot, strip, plate, pin, anodized, light, lens }) {
      for (const x of [-201, 188]) foot(x, 3, 4);
      strip([[-245, 0, 9], [-210, -13, 14], [138, -14, 13], [222, -6, 14], [254, 5, 10]],
        -4, 13, graphite, nickel, rubber);
      for (let i = 0; i < 4; i++) {
        const x = -139 + i * 102, y = 55 - 5 * i;
        plate([[x - 79, y], [x - 19, y - 7], [x + 29, 10], [x + 16, -14],
          [x - 4, -12]], 1, 20, anodized, carbon);
        strip([[x - 73, y - 1, y + 4], [x - 20, y - 30, y - 5],
          [x + 16, 1, 19], [x + 29, -7, 1]], 16, 27, [.24, .81, .02, 5], light, lens, 3);
        pin(x + 6, -6, 19, 5);
      }
      for (const x of [-212, 210]) pin(x, 2, 13, 6);
    }

    // 04. An amber storm lantern for the stern quarter. Two caged
    // fluted lenses sit on either side of a bolted brass junction box.
    function amber({ foot, tube, turn, plate, pin, light, core, lens }) {
      for (const s of signs) foot(s * 104, 14, 4, 16, copper);
      plate([[-118, 0], [118, 0], [102, 43], [-102, 43]], -3, 12, hull, graphite);
      turn(0, 21, 14, [[-7, 33], [8, 34], [13, 31], [13, 25], [9, 22], [15, 17]],
        [steel, copper, gold, carbon, light, gold], 8);
      pin(0, 21, 29, 8);
      for (const s of signs) {
        const end = s * 122;
        tube([[s * 24, 22, 23], [end, 22, 23]], 24, light, 12);
        for (let j = 0; j < 5; j++) {
          const x = s * (40 + 15 * j);
          tube([[x, 22, 23], [x + s * 5, 22, 23]], 25, j & 1 ? lens : core, 12);
        }
        tube([[s * 107, 22, 23], [s * 126, 22, 23]], 29, copper, 10);
        tube([[s * 117, 22, 23], [s * 123, 22, 23]], 30, gold, 10);
        for (const y of [-7, 52]) {
          tube([[s * 15, y, 22], [s * 116, y, 22]], 5, graphite, 7);
          tube([[s * 23, y, 27], [s * 116, y, 27]], 2, gold, 6);
        }
        for (const h of [6, 38]) tube([[s * 18, h, 36], [s * 121, h, 42]], 3.5, copper, 6);
      }
    }

    // 05. The UV emitters face down into a folded stainless reflector.
    // A black brow hides their upper edge behind the lip of the rail.
    function uv({ foot, strip, beam, pin, light, core, anodized }) {
      for (const x of [-292, 0, 282]) foot(x, 8, 4, 12);
      const offsets = [-328, -236, -132, 0, 132, 236, 328];
      const lane = (a, b) => offsets.map(x => [x, a, b, 5 * Math.abs(x) / 328]);
      strip(lane(-14, 35), -5, 8, inset, steel, carbon);
      strip(lane(-12, 5), 6, 15, light, indigo, light, 3);
      strip(lane(6, 21), 6, 26, light, core, light, 3);
      strip(lane(21, 40), 2, 36, graphite, nickel, anodized);
      for (let j = -4; j <= 4; j++) {
        const x = j * 67;
        beam([x - 19, -11], [x, 24], 9, 9, 28, steel, nickel);
        if (!(j % 2)) pin(x, 30, 36 + Math.abs(j) * 1.04, 4);
      }
    }

    // 06. A transverse north star at the tip of the bow. Short wing
    // mirrors are set back in three stages around a hexagonal centre.
    function pole({ strip, eye, foot, beam, pin, light, core }) {
      foot(0, -9, 6, 18);
      for (const s of signs) {
        foot(65 * s, -8, 3, 10);
        const blade = (rows, ...args) => strip(s > 0 ? rows : rows.reverse().map(([x, ...r]) => [-x, ...r]), ...args);
        blade([[16, -21, 14], [84, -25, 19], [175, -11, 14], [244, 0, 8]],
          0, 22, steel, bright, carbon);
        for (let k = 0; k < 3; k++) {
          const x = 33 + k * 60, h = 7 - k * 2;
          blade([[x, -12 + k * 5, h], [x + 49, -7 + k * 4, h + 5], [x + 67, 1 + k, h + 3]],
            18, 30 - k * 2, light, aqua, nickel, 2);
        }
        beam([16 * s, -10], [117 * s, -5], 5, 26, 32, core);
        pin(s * 85, -18, 22, 4);
      }
      eye(0, -9, 30, 35, light, 6);
      beam([0, -45], [0, 25], 7, 30, 36, aqua);
      beam([-25, -9], [25, -9], 7, 30, 37, core);
    }

    // 07. Three distinct tongues of light curl away from a hot collector.
    function fire({ foot, strip, eye, tube, light, lens, core, anodized }) {
      foot(-162, 18, 6);
      foot(87, 30, 5, 17);
      foot(236, 26, 2);
      tube([[-176, 12, 6], [-110, 30, 5], [8, 13, 6], [89, 30, 4], [242, 25, 6]], 10, steel);
      strip([[-278, 18, 24], [-233, 13, 33], [-158, 19, 63], [-114, 33, 68],
        [-73, 24, 57], [23, 8, 43], [102, 9, 78], [182, 0, 56], [262, 12, 43],
        [291, 29, 32]], 2, 19, light, honey, lens, 6);
      strip([[-146, 60, 65], [-85, 72, 83], [-26, 48, 69], [32, 35, 47],
        [112, 52, 69]], 4, 15, honey, light, anodized);
      strip([[-131, 0, 5], [-30, -10, 18], [60, 6, 30], [145, 7, 42],
        [225, 21, 30]], 13, 27, honey, light, lens);
      strip([[28, 11, 17], [143, 17, 53], [218, 26, 38]], 22, 32, core, honey, light);
      eye(172, 30, 41, 18);
    }

    // 08. Three separate wet-side scoops. The lower optical windows
    // are angled into the water rather than buried inside an opaque box.
    function aquamarine({ strip, foot, beam, pin, guide, light, lens, core }) {
      foot(-172, -3, 3);
      foot(126, -15, 5);
      strip([[-197, -7, 5], [-143, -25, 11], [-62, -44, -7],
        [63, -49, -17], [159, -24, 10], [198, -8, 7]], -1, 15, graphite, nickel, rubber);
      for (const [x, y, roll] of [[-126, -7, -22], [-19, -29, -4], [91, -28, 24]]) {
        const path = [[-53, 2, 21], [-25, -27, 18], [10, -36, 16], [37, -33, 12], [66, -17, 5]]
          .map(([u, h, d]) => [x + u, y + h + u * roll / 100, d]);
        guide(path, 10, light, core);
        beam([x - 12, y - 36], [x + 4, y - 7], 10, 8, 16, lens, metal);
        pin(x - 29, y - 2, 15, 5);
      }
    }

    // 09. A brilliant-cut sapphire in a pronged open shank. Alternating
    // emissive facets terminate at the same raised table.
    function sapphire({ m, foot, plate, beam, pin, light, lens, core, anodized }) {
      for (const s of signs) {
        foot(124 * s, 9, 3, 16);
        beam([s * 138, 2], [s * 31, 54], 25, -4, 22, steel, carbon);
        beam([s * 145, -3], [s * 46, 7], 13, 3, 28, light, anodized);
        pin(s * 125, 6, 28, 6);
      }
      const outline = [[-96, 46], [-48, 92], [46, 92], [96, 46], [0, -17]];
      plate(outline, 2, 25, inset, steel);
      const girdle = outline.map(([x, y]) => [x, y, 24]);
      const table = girdle.map(q => mix(q, [0, 42, 69], .58));
      m.face(table, core, Z);
      for (let j = 0; j < 5; j++) {
        const k = (j + 1) % 5;
        m.face([girdle[j], girdle[k], table[j]], j % 2 ? light : lens, Z);
        m.face([table[j], table[k], girdle[k]], j % 2 ? core : light, Z);
        const [x, y] = outline[j];
        m.tube([x, y, 4], [.95 * x, .95 * y + 2, 33], 7, nickel, 7, 5);
      }
    }

    // 10. Fan-shaped sectors divide the lemon lens into eight reflectors.
    // The matte outer visor defaults to black between the lit apertures.
    function citrus({ foot, turn, plate, arc, pin, light, lens, core }) {
      foot(0, 7, 5, 19);
      turn(0, 38, 21, [[-23, 29], [-16, 51], [-7, 57], [1, 53], [1, 43]],
        [steel, carbon, nickel, light, darkGlass], 16);
      for (let j = 0; j < 8; j++) {
        const a = j * tau / 8;
        plate([radial(0, 38, a + .39, 10), radial(0, 38, a + .09, 37),
          radial(0, 38, a + .39, 41), radial(0, 38, a + .69, 37)],
          19, 26, j & 1 ? light : core, lens);
      }
      arc(0, 38, 18, 68, -.42, 3.56, 9, light);
      for (const s of signs) {
        foot(103 * s, 9, 3, 10);
        plate([[30 * s, 0], [118 * s, 1], [100 * s, 19], [49 * s, 44]], -4, 17, steel, carbon);
        pin(s * 102, 9, 17, 5);
      }
      pin(0, 38, 22, 7, gold);
    }

    // 11. Parallel luminous shutters twist out of the side rail. A
    // continuous black return web seals the channels against spray.
    function fuchsia({ foot, m, beam, pin, light, lens, core, anodized }) {
      for (const x of [-146, 146]) foot(x, 2, 4, 12);
      beam([-165, 1], [165, 1], 17, 1, 14, graphite, steel);
      for (let i = 0; i < 7; i++) {
        const u = -144 + 47 * i, h = 52 - (i - 3) ** 2 * 3;
        const row = [[u - 3, -9, 8], [u + 21, -11, 33], [u + 31, h, 37], [u + 10, h - 9, 9]];
        m.extrude(row, [8, 0, -6], anodized, i & 1 ? light : core);
        m.tube([u + 21, -9, 33], [u + 31, h, 37], 4.5, i & 1 ? core : light, 6);
        m.tube([u + 13, -2, 24], [u + 21, h - 4, 25], 2.5, lens, 6);
        m.tube([u + 9, h - 9, 6], [u + 29, h, 34], 4, anodized, 6);
        m.tube([u + 4, -9, 11], [u + 14, h - 7, 10], 5, nickel, 7);
      }
      for (const x of [-158, 158]) pin(x, 2, 14, 6);
    }

    // 12. A crest suspends the turquoise return over a darker second wave.
    // The two arcs join at the foot of the forward curling breaker.
    function turquoise({ foot, guide, strip, tube, light, core, lens }) {
      for (const [x, h] of [[-325, 17], [-120, 26], [159, 6], [302, 47]]) foot(x, h, 2, 12);
      const crest = [[-377, 1, 7], [-302, 20, 7], [-251, 64, 6], [-196, 74, 6],
        [-147, 51, 6], [-98, 7, 6], [-35, 1, 7], [58, 20, 8], [118, 63, 8],
        [158, 85, 9], [210, 86, 11], [236, 73, 14], [246, 50, 15],
        [234, 28, 16], [210, 19, 17], [184, 28, 17], [178, 52, 17]];
      guide(crest, 12);
      tube(crest.slice(1, 8).map(([x, h]) => [x, h - 14, 4]), 5, nickel, 7);
      strip([[-214, 27, 31], [-160, 4, 24], [-87, -13, -1], [114, -10, 16],
        [180, -1, 27], [295, 30, 59], [350, 28, 50], [384, 19, 21]], -2, 13, light, core, lens);
    }

    // 13. A crescent and three separate star points sit inside a smoked
    // optical tray. The lower return carries a very slim violet filament.
    function night({ foot, strip, beam, arc, eye, guide, pin, light, lens, core }) {
      foot(-134, 13, 3, 13);
      foot(111, 32, 4, 15);
      strip([[-178, 11, 16], [-142, -4, 52], [-89, -12, 72], [56, -14, 87],
        [112, -15, 98], [146, 0, 92], [174, 33, 61]], -2, 16, darkGlass, nickel, carbon);
      arc(99, 41, 23, 47, .83, 5.39, 17, lens, 20);
      arc(106, 40, 25, 37, 1.18, 4.93, 7, light, 16);
      for (const [x, y, d] of [[-92, 26, 13], [-25, 45, 22], [28, 21, 9]]) {
        beam([x - d * 1.3, y], [x + d * 1.3, y], 4, 13, 23, light, lens);
        beam([x, y - d], [x, y + d], 5, 13, 24, core, lens);
        eye(x, y, 26, d * .49, light, 8);
      }
      guide([[-120, 3, 16], [-40, 0, 16], [20, 2, 16], [62, 10, 16]], 4, indigo);
      pin(151, 53, 16);
      pin(-150, 21, 16);
    }

    // 14. A flared sunburst under the forward tow rail. The lower vanes
    // sit below the chine; the shorter upper teeth clear the heat exchanger.
    function solaris({ foot, turn, pin, plate, light, core, anodized, lens }) {
      foot(0, -37, 4, 19, gold);
      turn(0, -39, 24, [[-29, 34], [-22, 51], [-13, 53], [-2, 50], [-2, 35],
        [5, 32], [8, 20]], [anodized, copper, gold, light, nickel, light, core], 16);
      for (let i = 0; i < 14; i++) {
        const a = i * tau / 14;
        const ray = (offset, t) => radial(0, -39, a + offset, 126 * t, (a < Math.PI ? 64 : 72) * t);
        const base = (da, r) => radial(0, -39, a + da, r);
        plate([base(-.2, 46), ray(.025, i % 2 ? .78 : 1), base(.18, 48)],
          -1, 17, i & 1 ? light : gold, lens);
      }
      pin(0, -39, 32, 8, gold);
    }

    // 15. Red tail arrows. A single axially opening carrier splits into
    // twin prongs, ending at a reverse-facing triangular glass point.
    function vesper({ foot, strip, beam, pin, light, lens, core }) {
      foot(-193, 15, 4, 15);
      foot(137, 13, 2, 13);
      strip([[-264, 17, 23], [-208, -13, 47], [-125, 3, 28], [165, 5, 24], [231, 15, 19]],
        -4, 16, inset, steel, carbon);
      for (const s of signs) {
        const stripe = [[-264, 19, 25], [-199, 36, 54], [-90, 29, 47], [34, 24, 34],
          [145, 17, 29], [232, 15, 19]];
        const rows = stripe.map(([x, a, b]) => [x, s > 0 ? a : 38 - b, s > 0 ? b : 38 - a]);
        strip(rows, 5, s < 0 ? 20 : 26, light, lens, steel);
        beam([-248, 20], [-196, 20 + 20 * s], 7, 14, 28, core, light);
      }
      pin(-182, 17, 16, 7);
      pin(71, 13, 16);
    }

    // 16. A segmented emerald spine with alternately raised leaf lenses.
    // Each opposed shell is cut with a fine contrasting centre vein.
    function viridian({ foot, plate, beam, tube, pin, light, lens, core, anodized }) {
      foot(-218, 1, 6);
      foot(-43, 41, 6, 12);
      foot(166, 35, 8, 12);
      tube([[-242, -3, 6], [-155, 20, 6], [-96, 35, 6], [35, 42, 6],
        [133, 34, 6], [209, 42, 6]], 10, nickel, 8);
      for (let i = 0; i < 7; i++) {
        const x = -188 + 55 * i, y = [14, 24, 36, 40, 41, 37, 35][i];
        const s = i & 1 ? -1 : 1, h = i === 1 ? 36 : 52;
        const points = [[-7, 0], [6, h * .62], [44, h], [87, h - 1], [64, h * .39], [19, 0]];
        plate(points.map(([u, j]) => [x + u, y + s * j]), 3, 19, i & 1 ? core : light, lens);
        beam([x + 4, y], [x + 71, y + s * h * .85], 5, 16, 23, anodized, nickel);
      }
      pin(-216, 5, 15);
      pin(198, 40, 15);
    }

    // 17. A bank of small orange pilot lights sits inside an armoured
    // furnace slot. Thick slotted lugs carry the end connections.
    function cinder({ foot, strip, plate, beam, pin, light, lens, core, anodized }) {
      for (const s of signs) {
        foot(132 * s, 13, 3, 15);
        plate([[s * 97, -12], [s * 141, -7], [s * 160, 18], [s * 129, 38], [s * 95, 31]],
          -4, 24, graphite, carbon);
        pin(133 * s, 14, 24, 8, copper);
        beam([s * 111, -4], [s * 116, 28], 7, 21, 29, anodized, steel);
      }
      strip([[-109, -11, 31], [-80, -17, 46], [67, -16, 49], [107, -9, 35]],
        -1, 18, inset, copper, steel, 8);
      for (let i = -3; i <= 3; i++) {
        const x = i * 27, h = 18 - Math.abs(i) * 2;
        plate([[x - 11, 11], [x - 5, 11 - h], [x + 6, 11 - h], [x + 11, 11],
          [x + 4, 11 + h], [x - 6, 11 + h]], 15, 26, light, lens);
        beam([x - 4, 11], [x + 4, 11], 6, 24, 29, core, light);
      }
      beam([-88, 36], [82, 39], 6, 17, 33, steel, copper);
    }

    // 18. A blue three-headed projector under the stem. The lamps share
    // a central wiring trunk. Exposed light pipes turn out to each side.
    function hydra({ foot, eye, turn, plate, guide, beam, pin, light, lens, core }) {
      foot(0, -11, -1, 19);
      turn(0, -12, 11, [[-20, 26], [-6, 35], [0, 37], [8, 34]], [steel, cobalt, nickel, hull], 12);
      eye(0, -12, 30, 31, light, 16);
      for (const s of signs) {
        foot(90 * s, -15, 1, 11);
        beam([13 * s, -17], [174 * s, -14], 16, -2, 15, graphite, steel);
        plate([[49 * s, 4], [73 * s, 15], [143 * s, 9], [131 * s, -37], [68 * s, -43]],
          2, 16, cobalt, carbon);
        eye(111 * s, -13, 27, 26);
        pin(66 * s, -15, 16, 6);
        guide([[30 * s, 2, 21], [66 * s, 16, 20], [131 * s, 16, 17],
          [179 * s, 3, 12], [210 * s, -19, 9]], 5, light, core);
        beam([s * 137, -29], [s * 218, -21], 7, 2, 14, light, lens);
      }
    }

    // 19. A tilted square signal tower. Successive open frames hang on
    // two posts with anodized cross bolts and a suspended crystal centre.
    function radian({ foot, beam, tube, eye, pin, light, core, lens }) {
      for (const s of signs) {
        foot(82 * s, 9, 3, 14);
        beam([s * 92, 0], [s * 45, 54], 16, -2, 15, graphite, steel);
        pin(s * 82, 10, 15, 6);
      }
      beam([-66, 38], [66, 38], 12, 4, 17, steel, carbon);
      for (const [x, y, w, h, z, ink] of [[0, 40, 74, 57, 14, light], [0, 40, 45, 34, 24, core]]) {
        const path = [[x - w, y, z], [x, y + h, z], [x + w, y, z], [x, y - h, z]];
        for (let j = 0; j < 4; j++) {
          const a = path[j], b = path[(j + 1) % 4];
          tube([a, b], 7, ink);
          tube([[a[0], a[1], z - 6], [a[0], a[1], z + 6]], 8, nickel, 8);
          tube([mix(a, b, .055), mix(a, b, .16)], 8, j & 1 ? lens : bright);
        }
      }
      eye(0, 40, 27, 21, light, 8);
    }

    // 20. The open upper arc reflects from a low golden horizon bar.
    // The asymmetric cut of each mirror fin catches a rim of cool light.
    function solstice({ foot, strip, plate, arc, turn, pin, light, core, lens }) {
      foot(0, -21, 1, 21, gold);
      turn(0, -29, 14, [[-19, 26], [-4, 31], [5, 23], [9, 11]], [copper, light, honey, core]);
      strip([[-221, -22, -9], [-136, -35, -11], [0, -35, -16],
        [136, -35, -11], [221, -22, -9]], -1, 18, steel, gold, carbon);
      arc(0, -35, 18, 185, .19, Math.PI - .19, 22, light, 24, 57);
      arc(0, -33, 18, 123, .21, Math.PI - .21, 15, core, 18, 38);
      for (const s of signs) {
        foot(95 * s, -21, 0, 11);
        plate([[172 * s, -32], [212 * s, 2], [246 * s, 5], [223 * s, -20]], 1, 19, light, lens);
        pin(s * 203, -15, 19);
      }
      strip([[-183, -29, -23], [-66, -41, -26], [66, -41, -26], [183, -29, -23]],
        14, 26, light, core, copper);
    }

    // 21. A dark planet, off-axis gimbal and two intersecting orbit rings.
    function cassini({ foot, m, tube, arc, turn, eye, light, core, lens, anodized }) {
      foot(0, 16, 3, 17);
      foot(-108, 6, 6, 10);
      foot(113, 42, 3, 10);
      turn(0, 30, 17, [[-20, 28], [-11, 42], [6, 45], [12, 36]], [carbon, anodized, bright, lens]);
      m.blob([0, 30, 28], [37, 37, 20], darkGlass, 12, 6);
      eye(0, 30, 47, 16, core, 10);
      arc(0, 30, 26, 51, 0, tau, 9, light, 20);
      const path = sweep(23, t => {
        const a = t * tau, x = 137 * Math.cos(a), s = Math.sin(a);
        return [x, 30 + .16 * x + 17 * s, 33 + 26 * s];
      });
      tube(path, 6, light, 6);
      tube(path.slice(1, 10).map(([x, h, d]) => [x, h + 8, d - 2]), 3, core, 6);
      for (const i of [1, 11, 18]) m.blob(path[i], [9, 9, 9], i === 1 ? frost : anodized, 8, 4);
      tube([[-108, 6, 6], [-109, 11, 30]], 7, nickel);
      tube([[113, 42, 6], [118, 45, 31]], 7, steel);
    }

    // 22. A salmon-coloured koi. The two tail lobes feed the spine, with
    // staggered polished scales, an upper fin and a dark glass pupil.
    function koi({ foot, strip, plate, arc, eye, pin, light, core, lens, anodized }) {
      const coral = [.82, .13, .19, 5];
      foot(-187, 29, 3);
      foot(37, 27, 5, 16);
      foot(186, 14, 6);
      for (const s of signs) {
        const tail = [[-257, 29 + s * 46], [-212, 29 + s * 41], [-115, 28 + s * 3],
          [-170, 29 - s * 5], [-223, 29 + s * 8]];
        plate(tail, -1, 18, coral, lens);
      }
      plate([[-109, 53], [-28, 91], [43, 82], [66, 50]], -1, 16, core, anodized);
      strip([[-181, 21, 36], [-103, 10, 49], [-7, -15, 65], [107, -12, 58],
        [173, -4, 42], [228, 15, 22]], 1, 23, coral, light, lens);
      for (let j = 0; j < 7; j++) {
        const x = -104 + 32 * j;
        arc(x, j % 2 ? 15 : 31, 24.5, 19, -1.32, 1.32, 6, j & 1 ? core : bright, 6);
      }
      eye(156, 23, 29, 16, core);
      pin(156, 23, 31, 7, steel);
      plate([[22, 14], [87, 22], [15, -12], [-47, -16]], 22, 31, anodized, steel);
    }

    // 23. A double-stranded woven optical cord. The strands actually
    // trade depth at every crossing and finish in crimped ferrules.
    function glimmer({ foot, tube, pin, light, core, anodized }) {
      for (const x of [-361, -120, 120, 361]) {
        foot(x, 12, 1, 13);
        tube([[x, -6, 5], [x, 36, 5]], 11, steel);
        tube([[x, 16, 3], [x, 16, 39]], 9, nickel);
        pin(x, 16, 39, 6);
      }
      for (const s of signs) {
        const path = sweep(26, t => {
          const a = t * tau * 3;
          return [724 * t - 362, 16 + 21 * s * Math.cos(a), 23 + s * 14 * Math.sin(a)];
        });
        tube(path, 9, s > 0 ? light : core, 6);
        for (const x of [-362, 362]) {
          const y = 16 + s * 21;
          tube([[x, y, 4], [x, y, 31]], 11, anodized, 8);
          pin(x, y, 31, 6);
        }
      }
    }

    // 24. A stepped PCB bus. Signal traces jump the gaps between four
    // potted nodes; plated terminal blocks grip the high-current feeds.
    function circuit({ foot, plate, tube, beam, pin, light, lens, core, anodized }) {
      const blocks = [[-364, 3, 29], [-99, 38, 42], [105, 11, 31], [363, 62, 33]];
      for (let j = 0; j < blocks.length; j++) {
        const [x, y, r] = blocks[j];
        foot(x, y, 3, 13);
        plate([[x - r, y - 16], [x + r, y - 16], [x + r, y + 6],
          [x + r - 11, y + 18], [x - r, y + 18]], 0, 23, steel, carbon);
        beam([x - r + 12, y], [x + r - 15, y], 19, 20, 28, light, lens);
        pin(x - r + 7, y, 23, 4);
        pin(x + r - 8, y - 3, 23, 4);
        if (!j) continue;
        const [u, v] = blocks[j - 1], span = (x + u) / 2;
        for (const s of signs) {
          const a = span + s * 16;
          const path = [[u + 17, v, 10], [a - 35, v, 10], [a + 11, y, 9], [x - 11, y, 9]];
          tube(path.map(([x, y, z]) => [x, y + 10 * s, z]), 8, anodized, 6);
          tube(path.map(([x, y, z]) => [x, y + 10 * s, z + 6]), 5, s < 0 ? core : light, 6);
        }
      }
    }

    // 25. An opalescent bow ribbon assembled from staggered triangular
    // prisms. The hanging centre medallion glows through a split collar.
    function opal({ m, foot, strip, eye, pin, light, core, lens }) {
      foot(0, -14, 4, 16);
      strip([[-204, -15, -8], [-161, -32, 8], [0, -36, 20],
        [161, -32, 8], [204, -15, -8]], -3, 14, graphite, nickel, carbon);
      for (const s of signs) {
        foot(s * 76, -6, 6, 11);
        for (let i = 0; i < 4; i++) {
          const x = 37 + i * 41, y = 22 - 4 * i;
          const pts = [[s * (x - 22), y - 9, 13], [s * x, y, 15], [s * (x + 25), y - 14, 13],
            [s * x, -47 + i * 6, 18]];
          for (let j = 0; j < 4; j++)
            m.face([pts[j], pts[(j + 1) % 4], [s * x, -6, 38 - i * 4]],
              [core, light, lens, cobalt][j], Z);
          m.face([pts[2], pts[3], pts[0]], steel, [0, -1, -1]);
        }
        pin(s * 188, -12, 14, 4);
      }
      eye(0, -21, 23, 33, light, 8);
    }

    // 26. A forward separation between the hot nucleus and its three
    // trailing filaments exposes the forged copper yoke under the lens.
    function comet({ foot, strip, guide, eye, arc, pin, light, core, lens }) {
      for (const x of [-369, -39, 344]) foot(x, 14, 3, 12, copper);
      strip([[-395, 10, 17], [-250, 6, 25], [-34, 7, 23], [140, 10, 19],
        [319, -4, 37], [384, 11, 25]], -2, 14, copper, gold, carbon);
      for (let i = -1; i <= 1; i++) {
        const y = 15 + i * 14;
        guide([[-427 + 93 * (i + 1), y - 9 * i, 11], [-180 + 15 * i, y, 16],
          [-36, y + i * 2, 18], [122, y - 5, 18], [251, y + i * 7, 16],
          [316, y + 12 * i, 18]], i ? 6 : 8, i === 1 ? honey : i === -1 ? lens : light, core);
      }
      arc(346, 16, 22, 42, 1.8, 4.51, 9, honey, 12, 32);
      eye(346, 16, 33, 33, light, 16);
      for (const x of [-372, -47]) pin(x, 15, 14);
    }

    // 27. A suspended constellation of star lenses on interlocking spars.
    // Tension wires carry the paired lower returns into each mounting shoe.
    function lyra({ foot, eye, tube, beam, light, core, lens }) {
      const points = [[-246, 21, 13], [-137, 71, 19], [-61, 1, 14], [56, 61, 24], [116, 5, 14],
        [239, 35, 22]];
      for (const j of [0, 2, 4]) foot(...points[j].slice(0, 2), 3, 13);
      for (const [i, j] of [[0, 2], [1, 3], [3, 5], [2, 4]])
        beam(points[i], points[j], 10, 0, 11, nickel, carbon);
      for (let i = 0; i < points.length; i++) {
        const [x, y, r] = points[i];
        if (i) {
          const [u, v] = points[i - 1];
          tube([[x, y, 9], [u, v, 9]], 8, steel);
          tube([[x, y, 16], [u, v, 16]], 4, i & 1 ? light : core, 6);
        }
        eye(x, y, 17 + r * .23, r, light, 8);
        if (i === 3 || i === 5) {
          beam([x, y - r - 9], [x, y + r + 10], 5, 17, 25, core, lens);
          beam([x - r - 15, y], [x + r + 15, y], 6, 16, 25, light, lens);
        }
      }
    }

    // 28. A raised dragon head closes around an open jaw. Exposed
    // ceramic teeth and paired brass horns stand out from the red guide.
    function dragon({ foot, strip, plate, beam, guide, eye, pin, light, lens, core, anodized }) {
      for (const [x, h] of [[-352, 19], [-117, 12], [127, 48], [289, 31]]) foot(x, h, 5, 14);
      strip([[-418, 3, 9], [-339, 11, 52], [-282, 19, 66], [-231, 15, 57],
        [-158, 0, 33], [-96, -8, 24], [-34, -1, 45], [42, 35, 78],
        [117, 29, 86], [216, 18, 74], [247, 43, 47]], -2, 18, anodized, nickel, carbon);
      guide([[-393, 11, 17], [-303, 51, 18], [-256, 48, 18], [-160, 12, 18],
        [-104, 3, 18], [-52, 16, 18], [34, 57, 18], [95, 64, 18], [184, 55, 18]], 10);
      for (let j = 0; j < 5; j++) {
        const x = -318 + j * 60, h = [26, 23, 8, 5, 10][j];
        plate([[x - 25, h + 11], [x + 8, h], [x + 44, h + 14], [x + 19, h - 9]],
          12, 24, light, lens);
      }
      for (let j = 0; j < 3; j++) {
        const x = j * 42;
        plate([[-26 + x, 98 - j * 6], [96 + x, 82 - j * 8], [143 + x, 65 - j * 10],
          [108 + x, 63 - j * 13]], 13, 30, j & 1 ? gold : light, copper);
      }
      strip([[81, 33, 67], [136, 8, 85], [238, 29, 75], [263, 29, 55],
        [345, 22, 47], [371, 34, 44]], 5, 31, light, core, lens);
      strip([[117, 11, 32], [171, -4, 17], [241, -7, 7], [314, 1, 14],
        [337, 9, 13]], 9, 21, scarlet, light, carbon);
      for (const x of [247, 279, 314]) plate([[x, 30], [x + 6, 11], [x + 14, 31]], 19, 27, enamel, gold);
      eye(183, 53, 38, 23, honey, 10);
      beam([138, 80], [222, 63], 9, 29, 41, inset, gold);
      pin(342, 34, 31, 7, steel);
    }

    // 29. Twin sonar pulses radiate from a recessed transducer. Separate
    // light pipes pick up the signal along the curved rub rail.
    function sonar({ foot, strip, guide, eye, arc, pin, light, lens, core, anodized }) {
      for (const x of [-309, -95, 95, 309]) foot(x, 12, 6, 13);
      strip([[-414, 6, 15], [-284, -9, 34], [-121, -35, 67], [0, -51, 84],
        [121, -35, 67], [284, -9, 34], [414, 6, 15]], -2, 14, inset, nickel, carbon);
      eye(0, 16, 39, 53, light, 20);
      for (const s of signs) {
        const a = s > 0 ? 0 : Math.PI;
        for (let j = 0; j < 3; j++) {
          const r = 83 + 34 * j, angle = .838 - .137 * j;
          arc(0, 16, 20, r, a - angle, a + angle, 16, j === 1 ? core : light, 10, 78);
        }
        guide([[s * 153, 4, 21], [s * 207, 11, 20], [s * 229, 41, 20],
          [s * 258, -12, 20], [s * 281, 12, 20], [s * 368, 12, 19]], 8, light, core);
        pin(s * 386, 11, 15, 6, anodized);
        const rim = [[s * 290, 22, 29], [s * 384, 17, 21]];
        strip(s > 0 ? rim : rim.reverse(), 12, 21, lens, nickel, carbon, 2);
      }
    }

    function bow(draw) {
      return (m, mount, level) => {
        const [tip, , y] = mount.rail.at(-1);
        const first = m.vertices.length;
        draw(optics(m, colors(level), x => [mount.model === 2 && Math.abs(x) > 70 ? -53 : -8, 0]));
        const v = m.vertices;
        for (let i = first; i < v.length; i += 10) {
          v[i] *= .001;
          v[i + 1] = y + v[i + 1] * .001;
          v[i + 2] = tip + .012 + v[i + 2] * .001;
        }
      };
    }

    // Side panels, float rails and guards differ by family. Each tuple
    // gives the four spacer widths at waist, shoulders, skirt and tail.
    // On the wide aft floats the entire assembly relocates to the outer rail.
    const sleeves = [
      [0, 0, 0, 0], [226, 0, 0, 0], [135, 135, 135, 0], [105, 75, 105, 105],
      [135, 105, 0, 0], [105, 0, 0, 0], [200, 0, 200, 0], [26, 26, 26, 26],
      [50, 50, 50, 50], [50, 0, 50, 0], [166, 0, 0, 0], [200, 232, 200, 226],
      [105, 135, 75, 50], [105, 105, 75, 0], [105, 50, 75, 50], [75, 50, 75, 0],
      [200, 0, 0, 0], [166, 135, 105, 0], [75, 50, 50, 0], [105, 50, 75, 0],
      [135, 135, 166, 0], [135, 166, 105, 0], [26, 52, 26, 26], [26, 26, 26, 26],
    ];
    function collar(id, center, level) {
      const row = sleeves[id < 24 ? Math.floor(id / 3) : id - 16] || sleeves[0];
      if (center > 1000) return id === 38 ? 52 : id === 39 || id >= 21 && id <= 23 ? 26 : 0;
      if (id === 36 && level === 21) return 166;
      if (level === 29 && (id === 12 || id === 16 || id === 37)) return row[0] + 26;
      if (center > 700) return row[1];
      if (center < -940) return row[3];
      if (center < -650 && id !== 27 && id !== 36 && id !== 37 && !(id >= 18 && id <= 20)) return row[3];
      if (center < -480) return row[2];
      return row[0];
    }

    // Move the entire optical assembly clear of the stanchions and cooler.
    // The saddle stays seated on the original rubber at each mounting point.
    function side(draw, center, base = 0) {
      return pair((m, mount, level, id) => {
        const track = rail(mount);
        const { vertices: v, indices: f } = m;
        const start = v.length, first = f.length;
        const shim = collar(id, center, level);
        // Raise the lower rim above the outboard shutter and wheel brakes.
        const shutter = shim > 100 && (level === 5 || level === 19 || level === 27);
        const wheel = (id === 19 && (level === 2 || level === 9 || level === 22)) ||
          ((id === 19 || id === 20 || id === 32) && level === 10);
        const rise = base + (id >= 3 && id <= 5 && shim ? 43 : wheel ? 23 : shutter ? 18 : 0);
        // A long casting spans several stations. Seat it beyond the
        // small chord between the curved rail and the straight lens back.
        const long = level === 1 || level === 3 || level === 11 || level === 15 ||
          level === 17 || level === 23 || level === 26 || level === 29;
        const offset = 14 + (shim || (long ? 15 : 0));
        draw(optics(m, colors(level), () => [-offset, -rise]));
        for (let i = start; i < v.length; i += 10) {
          const z = center + v[i];
          const [x, y, dx, dy] = station(track, z);
          const nx = v[i + 5], ny = v[i + 4];
          v[i] = (x + offset + v[i + 2]) * .001;
          v[i + 1] = (y + rise + v[i + 1]) * .001;
          v[i + 2] = z * .001;
          v[i + 5] = v[i + 3] - dx * nx - dy * ny;
          v[i + 3] = nx;
        }
        for (let j = first; j < f.length; j += 3) [f[j], f[j + 1]] = [f[j + 1], f[j]];
      });
    }

    const builds = [null,
      side(ice, 819), side(berry, -106), side(lime, -684), side(amber, -1224),
      side(uv, 25), bow(pole), side(fire, 253), side(aquamarine, 1128),
      side(sapphire, 165), side(citrus, 407), side(fuchsia, -589), side(turquoise, -18),
      side(night, -242), side(solaris, 1160, 8), side(vesper, -1052), side(viridian, 22),
      side(cinder, -966), bow(hydra), side(radian, 378), bow(solstice),
      side(cassini, -434), side(koi, 162), side(glimmer, -521), side(circuit, -126),
      bow(opal), side(comet, -897), side(lyra, 202), side(dragon, -24),
      side(sonar, 123, 32),
    ];
    return (mesh, mount, level, id) => builds[level](mesh, mount, level, id);
  };

  (race.partViews ??= {}).neon = [
    null,
    [-1.25, 2.1, 1.143, 0.943, 0.866, 0.431, -0.77],
    [1.764, 1.08, 0.942, 0.857, -0.073, 0.276, 0.802],
    [-1.723, 1.55, 1.019, 0.839, -0.666, 0.316, -0.795],
    [1.87, 1.51, 0.993, 0.881, -1.286, 0.269, 0.78],
    [-1.31, 1.72, 0.944, 0.861, -0.016, 0.36, -0.792],
    [0.148, 2, 1.226, 1.036, 1.88, 0.269, 0],
    [1.446, 1.51, 0.983, 0.878, 0.233, 0.366, 0.76],
    [-1.28, 1.8, 0.951, 0.93, 1.204, 0.283, -0.742],
    [-1.761, 1.105, 0.95, 0.875, 0.208, 0.294, -0.775],
    [1.469, 0.923, 0.95, 0.896, 0.383, 0.37, 0.78],
    [1.614, 1.204, 0.944, 0.83, -0.573, 0.289, 0.79],
    [-1.43, 1.976, 0.951, 0.885, -0.038, 0.351, -0.788],
    [1.746, 1.127, 0.933, 0.874, -0.208, 0.314, 0.795],
    [-1.215, 1.54, 0.934, 0.912, 1.249, 0.269, -0.733],
    [-1.855, 1.736, 1.073, 0.862, -1.102, 0.351, -0.756],
    [1.762, 1.375, 0.975, 0.867, 0.055, 0.334, 0.781],
    [1.662, 1.309, 0.994, 0.849, -0.989, 0.296, 0.779],
    [-0.186, 1.956, 1.135, 1.04, 1.88, 0.269, 0],
    [-1.379, 0.984, 0.955, 0.888, 0.343, 0.356, -0.78],
    [-0.078, 2.07, 1.261, 1.032, 1.89, 0.269, 0],
    [1.422, 1.135, 1.041, 0.851, -0.461, 0.269, 0.852],
    [-1.384, 1.39, 0.958, 0.876, 0.111, 0.335, -0.79],
    [-1.875, 2.1, 0.98, 0.838, -0.502, 0.341, -0.788],
    [1.321, 2.157, 1.052, 0.869, -0.157, 0.33, 0.788],
    [0.093, 1.808, 1.058, 1.039, 1.86, 0.269, 0],
    [-1.728, 2.088, 1.049, 0.848, -0.963, 0.403, -0.785],
    [1.713, 1.407, 0.969, 0.879, 0.239, 0.369, 0.781],
    [-1.515, 2.103, 0.942, 0.883, -0.055, 0.343, -0.784],
    [1.417, 1.968, 1.121, .888, .145, .358, .792],
  ];
})();
