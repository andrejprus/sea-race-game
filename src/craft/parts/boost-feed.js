(() => {
  "use strict";

  const tools = SeaRace.craftTools;
  const { unit, palette: p } = tools;
  const { hull, trim, bright, metal, carbon, graphite, inset, rubber, enamel } = p;
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const sides = [-1, 1];

  // Auxiliary circuits for the 29 boost systems. Rigid hardware in mm.
  // Leave the inboard edge of the footwell and the aft latch accessible.
  tools.boostFeeds = ({
    rack, saddle, slab, panel, plate, line, cell, lathe, coil, gauge, pin, hose,
    alloy, gold, copper, ice, cobalt, cyan, pink, violet, teal, amber, scarlet, mint, orange,
  }) => {
    // Tall equipment sits on an outrigger. Short equipment sits down inside
    // the sloping deck behind the heel. The two feet follow the actual rack.
    function stand(draw, color, side, x = 552, z = -1114) {
      const install = rack(m => {
        saddle(m, 71, 58, color);
        slab(m, 0, -13, 0, 115, 27, 154, alloy, graphite, 18);
        draw(m);
      }, x, 596, z, 0, side);
      install.views = [[x * side / 1000, 1.36, z / 1000, side * 1.78, 1.01]];
      return install;
    }
    function bay(draw, color, side, x = 387, y = 384, z = -912, pitch = .4) {
      const install = rack(m => {
        for (const d of sides) slab(m, -5, -104, d * 59, 98, 107, 30, trim, graphite, 8);
        slab(m, 0, -7, 0, 126, 16, 179, color, alloy, 18);
        draw(m);
      }, x, y, z, pitch, side);
      install.views = [[x * side / 1000, .74 + y / 1000, z / 1000, side * 1.44, 1.32]];
      return install;
    }

    function wheel(m, x, y, z, r, color) {
      const o = [x, y, z];
      m.tube([x, y - 25, z], o, 7, bright, 8);
      const points = Array.from({ length: 10 }, (_, j) => {
        const a = j * Math.PI / 5;
        return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
      });
      for (const [j, q] of points.entries()) {
        m.tube(q, points[(j + 1) % 10], 5, color, 6);
        if (!(j % 2)) m.tube(o, q, 4, color, 6);
      }
      pin(m, o, Y, 10, gold);
    }

    function vanes(m, x, h, z, n, color, width = 93) {
      for (let i = 0; i < n; i++)
        slab(m, x, h + 13 * i, z, width, 6, 90 - i * 4, color, metal, 9);
    }

    // 1. Brass pressure reducer with an outboard dial and a red handwheel.
    function regulator(m) {
      lathe(m, [0, 8, 0], Y, [[0, 45], [26, 51], [40, 30], [79, 30],
        [97, 52], [111, 52], [152, 28], [184, 21]], [teal, metal, gold, copper, bright, gold, trim, metal]);
      m.tube([11, 109, 0], [52, 109, 0], 24, alloy, 10);
      gauge(m, [53, 109, 0], X, 46, scarlet);
      wheel(m, 0, 203, 0, 43, scarlet);
      line(m, [[0, 67, 24], [0, 67, 70], [0, 12, 70]], 10, copper);
    }

    // 2. A vertical reserve with a shut-off tap and a curved bypass.
    function reserve(m) {
      cell(m, [0, 7, -15], [0, 205, -15], 46, cobalt, gold);
      wheel(m, 0, 225, -15, 25, orange);
      line(m, [[0, 194, -15], [0, 194, 53], [0, 18, 53], [0, 12, 24]], 9, bright, gold);
      for (const y of [65, 155]) m.tube([0, y, 39], [0, y, 69], 16, trim, 8);
    }

    // 3. Two longitudinal bottles complete the V pair across the deck.
    function returnBottles(m) {
      for (const s of sides) {
        const x = s * 34;
        cell(m, [x, 36, -94], [x, 36, 96], 30, s > 0 ? scarlet : copper, trim);
        line(m, [[x, 36, 92], [x, 36, 113], [x, 12, 113], [x, 9, 76]], 4, bright);
      }
      slab(m, 0, 57, -22, 107, 16, 32, graphite, gold);
      for (const x of [-35, 35]) pin(m, [x, 73, -22], Y);
    }

    // 4. A finned cold head with two protected sight tubes.
    function evaporator(m) {
      m.tube([0, 9, 0], [0, 181, 0], 34, cobalt, 10, 25);
      vanes(m, 0, 23, 0, 10, ice);
      for (const s of sides) {
        const z = s * 57;
        line(m, [[0, 16, z], [0, 175, z], [0, 175, 0]], 10, cyan, cobalt);
        m.tube([0, 46, z], [0, 136, z], 14, p.visor, 10);
      }
      gauge(m, [0, 185, 0], Y, 35, cobalt);
    }

    // 5. Three upright vessels on a stepped common distributor.
    function distributor(m) {
      for (const i of [-1, 0, 1]) {
        const z = 55 * i, h = 166 - 36 * i;
        cell(m, [-11, 8, z], [-11, h, z], 24, i ? violet : gold, bright, 10);
        line(m, [[-11, h - 4, z], [32, h - 4, z], [32, 27, z]], 7, copper);
      }
      m.tube([32, 29, -70], [32, 29, 70], 17, trim, 8);
      pin(m, [32, 29, 70], Z, 12, gold);
    }

    // 6. Low reed valve with separate inlet and delivery gauges.
    function reed(m) {
      slab(m, 0, 5, 0, 96, 38, 163, graphite, teal, 19);
      for (const s of sides) gauge(m, [0, 50, 44 * s], Y, 38, s < 0 ? scarlet : mint);
      line(m, [[41, 28, -56], [63, 28, -56], [63, 28, 56], [41, 28, 56]], 7, gold);
      wheel(m, -42, 60, 0, 21, orange);
    }

    // 7. A helical defroster around a six-sided ceramic well.
    function defroster(m) {
      lathe(m, [0, 5, 0], Y, [[0, 57], [29, 54], [44, 32], [185, 32],
        [191, 55], [213, 49], [220, 18]], [cobalt, metal, ice, metal, cobalt, bright, cyan], 6);
      coil(m, [0, 36, 0], [0, 193, 0], 39, 7, 6, copper);
      for (const z of [-55, 55]) m.tube([0, 8, z], [0, 190, .8 * z], 7, alloy);
    }

    // 8. Forked lightning gap, with ribbed ceramic insulators.
    function arrestor(m) {
      for (const s of sides) {
        const z = 46 * s;
        m.tube([0, 13, z], [0, 150, z], 17, enamel);
        for (let i = 0; i < 5; i++)
          m.tube([0, 28 + i * 22, z], [0, 39 + i * 22, z], 33, cobalt, 10, 23);
        line(m, [[0, 140, z], [0, 173, z], [0, 202, 15 * s]], 11, gold);
        m.tube([0, 202, 15 * s], [0, 202, 7 * s], 9, bright, 8, 4);
      }
      for (const x of [-37, 37]) {
        m.tube([x, 11, -56], [x, 125, 0], 6, trim);
        m.tube([x, 11, 56], [x, 125, 0], 6, trim);
      }
    }

    // 9. Low field cage with a luminous core visible through open hoops.
    function cage(m) {
      for (const z of [-68, 0, 68]) {
        slab(m, 0, 4, z, 87, 30, 18, alloy, graphite);
        m.tube([0, 46, z - 7], [0, 46, z + 7], 47, violet, 10);
      }
      m.tube([0, 46, -94], [0, 46, 94], 27, pink, 12);
      for (const s of sides) {
        m.tube([s * 39, 63, -87], [s * 39, 63, 87], 6, bright);
        pin(m, [0, 46, s * 95], Z, 15, cyan);
      }
    }

    // 10. Circular governor under a cross-shaped web.
    function governor(m) {
      lathe(m, [0, 3, 0], Y, [[0, 52], [18, 64], [44, 59],
        [49, 39], [71, 36]], [scarlet, metal, gold, graphite, orange], 16);
      for (const s of sides) {
        const z = .87 * s;
        m.tube([-43, 61, z * 53], [43, 61, -z * 53], 7, bright);
        for (const a of [-1, 1]) m.tube([43 * a, 7, -z * 53 * a], [43 * a, 61, -z * 53 * a], 9, trim);
      }
      wheel(m, 0, 93, 0, 29, scarlet);
    }

    // 11. Two offset cooling stages joined by an exposed gooseneck.
    function cascade(m) {
      for (const s of sides) {
        const z = 41 * s, h = 149 + 41 * s;
        const axis = [0, 7, z];
        lathe(m, axis, Y, [[0, 28], [20, 33], [40, 25], [h - 22, 25],
          [h - 16, 38], [h, 33]], [trim, cobalt, cyan, bright, ice, metal], 8);
        for (let y = 55; y < h - 26; y += 21)
          m.tube([0, y, z], [0, y + 6, z], 31, enamel, 8);
      }
      line(m, [[0, 111, -41], [0, 159, -41], [0, 159, 26]], 13, copper, gold);
      pin(m, [0, 199, 41], Y, 17, cobalt);
    }

    // 12. Mechanical pulse pump. Two push rods drive a common balance arm.
    function rocker(m) {
      for (const s of sides) {
        const z = s * 51, top = 171 + s * 33;
        m.tube([0, 6, z], [0, 98, z], 20, scarlet, 10, 25);
        m.tube([0, 91, z], [0, 108, z], 28, trim, 10);
        m.tube([0, 105, z], [0, top, z], 12, bright);
      }
      for (const s of sides) {
        const x = 26 * s;
        panel(m, x - 6, [[-69, 7], [69, 7], [7, 177], [-7, 177]], 12, graphite, metal);
        panel(m, x * .65 - 6, [[-66, 117], [66, 201], [66, 224], [-66, 141]], 12, scarlet);
      }
      for (const i of [-1, 0, 1]) {
        const z = 51 * i, y = 171 + 33 * i;
        m.tube([-38, y, z], [38, y, z], 15, bright, 8);
        pin(m, [38, y, z], X, 10, gold);
      }
    }

    // 13. Staggered prismatic charge cells under a clearly visible busbar.
    function prismatic(m) {
      for (let i = 0; i < 4; i++) {
        const z = 39 * i - 59, h = 191 - i * 22;
        slab(m, 0, 9, z, 90, h, 32, graphite, i % 2 ? trim : cobalt, 9);
        slab(m, 0, h, z, 97, 17, 35, cobalt, alloy, 7);
        m.tube([46, 34, z], [46, h - 26, z], 5, mint, 6);
        for (const x of [-21, 21]) pin(m, [x, h + 18, z], Y, 9, gold);
      }
      for (const x of [-21, 21]) m.tube([x, 212, -60], [x, 146, 60], 7, copper, 6);
    }

    // 14. Laminated C-shaped field return with round pole shoes.
    function field(m) {
      for (const s of sides) {
        const z = 53 * s;
        slab(m, 0, 6, z, 67, 151, 34, metal, graphite);
        slab(m, 0, 146, .75 * z, 83, 40, 60, alloy, s < 0 ? scarlet : cobalt, 9);
        m.tube([0, 162, z * .5], [0, 162, z * .13], 20, bright, 10);
        for (let k = 0; k < 5; k++) slab(m, 0, 34 + k * 18, z, 85, 10, 50, gold, copper);
      }
    }

    // 15. Bell-shaped expansion chamber. The opening faces outboard.
    function bell(m) {
      panel(m, -28, [[-70, 5], [70, 5], [40, 132], [-35, 136]], 39, graphite, alloy);
      lathe(m, [-49, 137, 0], X, [[-6, 31], [5, 37], [25, 30], [63, 52], [92, 75],
        [109, 77], [109, 65], [90, 60], [53, 26]], [trim, metal, copper, scarlet, gold, bright, graphite, carbon, inset], 18);
      pin(m, [7, 137, 0], X, 16, amber);
      line(m, [[-48, 132, 0], [-60, 132, 0], [-60, 23, 0], [-24, 23, 0]], 9, copper);
    }

    // 16. Two cantilevered ratchet jaws and a horizontal locking drum.
    function lock(m) {
      slab(m, 0, 8, 0, 64, 46, 140, graphite, metal);
      for (const s of sides) {
        const x = 43 * s;
        panel(m, x - 13, [[-79, 14], [-65, 87], [-24, 108], [42, 63], [79, 59], [69, 12]], 26, cobalt);
        pin(m, [x, 65, 43], Y, 10);
      }
      m.tube([-65, 59, -25], [65, 59, -25], 25, copper, 12);
      for (const x of [-18, 18]) m.tube([x - 6, 59, -25], [x + 6, 59, -25], 34, gold, 10);
      pin(m, [66, 59, -25], X, 14, trim);
    }

    // 17. Tapered needle in a lattice of inclined supporting rods.
    function needle(m) {
      lathe(m, [0, 9, 0], Y, [[0, 37], [23, 45], [92, 32], [110, 31], [192, 18],
        [200, 21], [237, 5]], [trim, alloy, cobalt, bright, gold, copper, amber], 10);
      for (const s of sides) {
        m.tube([0, 8, 63 * s], [0, 183, 15 * s], 9, graphite);
        m.tube([0, 83, 42 * s], [43, 41, 0], 7, cyan);
      }
    }

    // 18. Shunt board and ceramic fuses.
    function shunt(m) {
      slab(m, 0, 5, 0, 111, 32, 162, carbon, metal);
      for (const s of sides) slab(m, 0, 32, s * 56, 114, 39, 20, gold, copper);
      for (const i of [-1, 0, 1]) {
        const x = i * 36;
        m.tube([x, 61, -70], [x, 61, 70], 15, i === 0 ? mint : enamel);
        for (const s of sides) pin(m, [x, 75, s * 56], Y);
      }
      line(m, [[-36, 61, -68], [-36, 61, -92], [36, 61, -92], [36, 61, -68]], 7, cobalt);
    }

    // 19. Copper oil cooler bent around a central spine.
    function serpentine(m) {
      slab(m, 0, 6, 0, 34, 178, 107, graphite, alloy, 12);
      for (const x of [-25, 25]) {
        const points = [[x, 25, 45]];
        for (let i = 0; i < 5; i++) {
          const s = i % 2 ? 1 : -1;
          for (let k = 0; k <= 6; k++) {
            const a = k * Math.PI / 6;
            points.push([x, 39.5 + i * 29 - 14.5 * Math.cos(a), s * (44 + 14.5 * Math.sin(a))]);
          }
        }
        points.push([x, 170, 45]);
        hose(m, points, 8, copper, 8);
        for (const h of [25, 170]) m.tube([x, h, 43], [0, h, 43], 12, gold, 8);
      }
      slab(m, 0, 173, 0, 73, 24, 138, gold, metal, 15);
      gauge(m, [0, 205, 0], Y, 29, amber);
    }

    // 20. Three open suspension forks with long capped rails.
    function suspension(m) {
      for (const z of [-55, 0, 55]) {
        slab(m, 0, 8, z, 99, 31, 26, alloy, trim);
        for (const s of sides) {
          const x = s * 36;
          slab(m, x, 34, z, 26, 108 + (z ? 0 : 44), 27, cobalt, graphite);
          m.tube([x, 119, z], [x, 161, z], 21, cyan, 8);
        }
      }
      for (const x of [-36, 36]) m.tube([x, 147, -88], [x, 147, 88], 12, bright);
      m.tube([-37, 173, 0], [37, 173, 0], 16, gold);
    }

    // 21. A moving-core solenoid in a cutaway cradle.
    function armature(m) {
      for (const z of [-77, 77]) slab(m, 0, 5, z, 90, 68, 15, bright, graphite, 5);
      m.tube([0, 56, -100], [0, 56, 100], 22, metal, 10);
      coil(m, [0, 56, -68], [0, 56, 68], 34, 7, 7, copper);
      for (const s of sides) {
        const z = s * 90;
        m.tube([0, 56, z], [0, 56, s * 108], 29, teal, 10);
        pin(m, [0, 56, s * 108], Z, 15, gold);
      }
    }

    // 22. Faceted split shell with a bank of illuminated louvers.
    function shell(m) {
      plate(m, 6, [[-58, -42], [-31, -88], [22, -88], [57, -39],
        [49, 48], [0, 91], [-49, 48]], 42, graphite, gold);
      for (let i = -2; i <= 2; i++) {
        const width = 87 - Math.abs(i) * 13, z = 27 * i;
        slab(m, 0, 45, z, width, 34 - Math.abs(i) * 10, 22, teal, alloy, 8);
        m.tube([0, 46, z], [0, 82 - Math.abs(i) * 10, z], 8, mint, 6);
      }
    }

    // 23. Tapered vector vanes beside a triangular distributor.
    function splitter(m) {
      panel(m, -24, [[-72, 10], [72, 10], [-52, 209], [-67, 196]], 48, graphite, scarlet);
      for (const s of sides) {
        const x = s * 32;
        panel(m, x - 8, [[-71, 33], [50, 37], [71, 18], [-33, 176]], 16, orange, alloy);
        line(m, [[x, 22, 29], [x, 51, 29], [x, 154, -45], [x, 71, -45]], 6, bright);
      }
      m.tube([-51, 51, -38], [51, 51, -38], 17, gold, 8);
      pin(m, [51, 51, -38], X, 10, scarlet);
    }

    // 24. Low-voltage inverter with a slotted heat sink.
    function inverter(m) {
      slab(m, -14, 8, -16, 84, 49, 137, alloy, carbon, 15);
      for (let i = 0; i < 7; i++) {
        const z = -73 + 18 * i;
        slab(m, -14, 53, z, 73, 34 - i * 3, 10, violet, metal, 4);
      }
      for (const s of sides) m.tube([38, 20, s * 63], [38, 70, s * 63], 14, bright, 8);
      m.tube([38, 61, -70], [38, 61, 70], 13, amber, 10);
      line(m, [[38, 61, 68], [38, 61, 89], [-12, 61, 89], [-12, 18, 89], [-12, 18, 50]], 7, copper);
    }

    // 25. Three drilled feed blocks, canted to expose each open bore.
    function metering(m) {
      slab(m, 0, 6, 0, 85, 24, 136, graphite, trim, 11);
      for (let i = -1; i <= 1; i++) {
        const o = [-39, 39, i * 45];
        lathe(m, o, unit([1, .41, 0]), [[0, 17], [18, 20], [78, 20], [93, 22],
          [104, 22], [104, 15], [88, 12]], [metal, gold, copper, graphite, bright, carbon, inset], 10);
      }
      line(m, [[-37, 39, -45], [-57, 39, -45], [-57, 39, 45], [-37, 39, 45]], 9, alloy);
    }

    // 26. An open truss around an offset piston.
    function truss(m) {
      for (const s of sides) {
        for (const t of sides) {
          m.tube([50 * t, 6, s * 55], [25 * t, 192, s * 31], 7, graphite);
          m.tube([50 * t, 6, s * 55], [25 * t, 192, -s * 31], 6, gold);
        }
      }
      slab(m, 0, 185, 0, 78, 19, 97, teal, metal, 14);
      m.tube([0, 5, 0], [0, 120, 0], 26, cobalt, 10);
      m.tube([0, 116, 0], [0, 194, 0], 15, bright, 10);
      gauge(m, [0, 211, 0], Y, 32, mint);
    }

    // 27. Branch junction with three capped take-offs and a bypass tube.
    function junction(m) {
      slab(m, 0, 7, 0, 72, 35, 91, carbon, metal);
      for (const [x, z] of [[-33, -61], [42, 0], [-33, 61]]) {
        m.tube([0, 38, 0], [x, 38, z], 18, copper, 10);
        lathe(m, [x, 5, z], Y, [[0, 16], [19, 21], [46, 22], [56, 17], [68, 22]],
          [metal, teal, alloy, gold, graphite], 8);
        pin(m, [x, 73, z], Y, 10, mint);
      }
      line(m, [[-33, 37, 61], [-50, 71, 61], [-50, 71, -61], [-33, 37, -61]], 7, bright);
    }

    // 28. Circumferential magnetic brake around a ceramic flywheel.
    function rotor(m) {
      lathe(m, [0, 1, 0], Y, [[0, 37], [27, 44], [29, 59], [44, 60],
        [52, 48], [47, 29], [66, 22]], [graphite, bright, cobalt, ice, alloy, carbon, gold], 18);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
        m.tube([8 * c, 61, 8 * s], [51 * c, 48, 51 * s], 5, cyan, 6);
      }
      for (const s of sides) {
        slab(m, 0, 8, s * 70, 63, 55, 24, graphite, cobalt, 8);
        m.tube([-19, 63, 70 * s], [19, 63, 70 * s], 6, amber);
      }
    }

    // 29. One horizontal pump per cylinder, with a balance pipe.
    function synchronizer(m) {
      for (const s of sides) {
        const z = s * 43;
        lathe(m, [-57, 44, z], X, [[0, 16], [11, 19], [20, 33], [72, 37],
          [76, 40], [96, 38], [107, 31]], [metal, gold, teal, alloy, graphite, bright, trim], 12);
        pin(m, [51, 44, z], X, 18, gold);
        slab(m, 0, 7, z, 83, 17, 47, carbon, metal, 12);
      }
      line(m, [[-32, 63, -43], [-32, 96, -43], [-32, 96, 43], [-32, 63, 43]], 8, copper);
      m.tube([22, 69, -43], [22, 69, 43], 8, mint);
    }

    // The five centre-latch systems keep their original pressure unit and
    // use two remote controls. Each control has its own support on the hull.
    function bridge(left, right) {
      const install = (...args) => { left(...args); right(...args); };
      install.views = [...left.views, ...right.views];
      return install;
    }
    function checkValve(m) {
      for (const z of [-50, 50]) {
        m.tube([0, 8, z], [0, 41, z], 30, copper, 10);
        wheel(m, 0, 60, z, 31, teal);
      }
      m.tube([0, 26, -48], [0, 26, 48], 16, metal);
    }
    function master(m) {
      m.tube([0, 7, 0], [0, 109, 0], 42, trim, 10, 28);
      for (const z of [-50, 50]) {
        line(m, [[0, 15, z], [0, 89, z], [0, 89, 0]], 11, gold);
        pin(m, [0, 91, z], Y, 12, bright);
      }
      gauge(m, [0, 116, 0], Y, 52, amber);
    }
    function tank(m) {
      cell(m, [0, 45, 93], [0, 45, -105], 42, copper, graphite);
      wheel(m, 0, 77, -78, 22, cobalt);
    }
    function pilot(m) {
      slab(m, 0, 9, 0, 72, 143, 102, gold, graphite, 21);
      vanes(m, 0, 39, 0, 5, teal);
      gauge(m, [0, 157, 0], Y, 34, scarlet);
      line(m, [[0, 118, 33], [0, 118, 68], [0, 7, 68]], 10, gold);
    }
    function capstan(m) {
      lathe(m, [0, 6, 0], Y, [[0, 53], [22, 51], [34, 34], [146, 34],
        [147, 53], [172, 49]], [alloy, metal, trim, copper, gold, graphite]);
      coil(m, [0, 36, 0], [0, 144, 0], 40, 6, 5, cyan);
      wheel(m, 0, 188, 0, 37, teal);
    }

    const feeds = [
      null,
      stand(regulator, teal, -1), stand(reserve, cobalt, 1, 540, -1099),
      bay(returnBottles, scarlet, -1, 379, 357, -846, .36), stand(evaporator, ice, 1),
      stand(distributor, violet, -1, 546, -1110), bay(reed, teal, 1, 398, 404, -961),
      stand(defroster, cobalt, -1), stand(arrestor, cobalt, 1, 541, -1120),
      bay(cage, violet, -1, 379, 368, -863), bay(governor, scarlet, 1, 402, 412, -998, .32),
      stand(cascade, ice, 1), stand(rocker, scarlet, -1), stand(prismatic, cobalt, 1, 538, -1103),
      bridge(stand(field, cobalt, -1), bay(checkValve, teal, 1)),
      stand(bell, scarlet, -1, 547, -1105), bridge(bay(lock, cobalt, -1), stand(master, gold, 1)),
      stand(needle, gold, -1), bay(shunt, gold, 1, 379, 354, -837, .365),
      bridge(bay(tank, copper, -1), stand(serpentine, copper, 1)),
      stand(suspension, cobalt, -1), bay(armature, teal, 1, 391, 405, -944),
      bridge(stand(pilot, gold, -1), bay(shell, gold, 1, 401, 409, -987, .32)),
      stand(splitter, orange, -1, 550, -1095), bay(inverter, violet, -1),
      bay(metering, gold, -1, 382, 358, -844, .36), stand(truss, teal, 1),
      bridge(bay(junction, teal, -1, 392, 394, -934), stand(capstan, teal, 1)),
      bay(rotor, cobalt, -1, 395, 409, -976, .36), bay(synchronizer, teal, 1, 379, 366, -851, .38),
    ];
    (SeaRace.partSides ??= {}).boost = feeds.map(feed => feed?.views);
    return feeds;
  };
})();
