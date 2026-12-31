(() => {
  "use strict";

  // These assemblies are rigid. Build one side of each machine in the
  // original hull coordinates, then reflect it before the family fit.
  const tools = SeaRace.craftTools;
  const { palette: p, add, mul, unit, cross, mix } = tools;
  const up = [0, 1, 0],
    side = [1, 0, 0];
  const tau = 2 * Math.PI;
  const samples = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const scarlet = [0.92, 0.058, 0.026, 2];
  const orange = [1, 0.27, 0.036, 2];
  const mint = [0.22, 1, 0.78, 5];
  const family = (level) => Math.floor((level - 1) / 3);
  const grade = (level) => (level - 1) % 3;

  function pair(build) {
    return (mesh, mount, level) => {
      const { vertices: v, indices: f } = mesh;
      const start = v.length, first = f.length;
      build(mesh, mount, level);
      const stop = v.length, last = f.length, offset = (stop - start) / 10;
      for (let i = start; i < stop; i += 10) {
        v.push(-v[i], v[i + 1], v[i + 2], -v[i + 3], v[i + 4], v[i + 5],
          v[i + 6], v[i + 7], v[i + 8], v[i + 9]);
      }
      for (let j = first; j < last; j += 3)
        f.push(f[j] + offset, f[j + 2] + offset, f[j + 1] + offset);
    };
  }

  tools.turboKit = ({ turned, hose, bolt, alloy, gold, copper, ice, cobalt, cyan, violet, teal, amber }) => {
    // Swept vanes have a pitched pressure face and a polished leading edge.
    // The backs of the blades disappear into the shadow well inside the lip.
    function impeller(m, center, axis, r, count, trim) {
      const u = unit(cross(axis, up)), v = cross(u, axis);
      const point = (angle, distance, depth) =>
        add(center, add(mul(axis, depth * r), add(mul(u, r * distance * Math.cos(angle)),
          mul(v, r * distance * Math.sin(angle)))));
      const pitch = tau / count;
      for (let j = 0; j < count; j++) {
        const blade = [
          [0.19, 0, 0.28],
          [0.48, 0.14, 0.22],
          [0.76, 0.42, 0.151],
          [0.972, 0.79, 0.097],
        ].map(([distance, sweep, depth]) => {
          const a = pitch * (j + sweep);
          return [
            point(a, distance, 0),
            point(a + 0.38 * pitch, distance, depth),
            point(a + 0.51 * pitch, distance, depth * 0.86),
          ];
        });
        m.grid(blade.map((row) => row.slice(0, 2)), p.metal, axis);
        m.grid(blade.map((row) => row.slice(1)), p.bright, axis);
      }
      const axle = (d) => add(center, mul(axis, d * r));
      m.tube(axle(-0.075), axle(0.25), 0.277 * r, trim, 10, 0.205 * r);
      m.tube(axle(0.249), axle(0.335), 0.154 * r, p.bright, 6, 0.13 * r);
    }

    // A six-sided clamp grips the raised running board outside the rider's
    // boot. Its two caps remain accessible even with the bottle rack fitted.
    function clamp(m, width, z, length, paint) {
      const outline = [
        [-0.093, -1], [0.01, -1], [0.045, -0.73],
        [0.045, 0.73], [0.01, 1], [-0.093, 1],
      ].map(([x, t]) => [width + x, 0.314, z + t * length]);
      m.extrude(outline, [0, 0.091, 0], p.graphite, p.hull);
      for (const sign of [-1, 1]) {
        bolt(m, [width - 0.058, 0.406, z + sign * (length - 0.025)], up, 0.013);
        const point = (t) => [width + 0.047, 0.384, z + sign * length * t];
        m.tube(point(0.13), point(0.62), 0.007, paint, 6);
      }
    }

    // The scroll gains cross-section all the way to its tangential outlet.
    // The final section bends back into the charge pipe below the compressor.
    function compressor(m, center, axis, r, paint, trim, light, count, bank, step) {
      const out = unit(cross(axis, up)), high = cross(out, axis);
      const at = (x, y, d) => add(center, add(mul(out, x * r), add(mul(high, y * r), mul(axis, d * r))));
      const ring = (a, size, depth) => at(size * Math.cos(a), size * Math.sin(a), depth);
      const scroll = samples(24, (t) => {
        const a = tau * (0.926 * t - 0.176);
        const section = 0.143 + t * 0.122;
        return Array.from({ length: 10 }, (_, j) => {
          const b = tau * j / 10;
          return ring(a, 0.762 + section * Math.cos(b), section * Math.sin(b));
        });
      });
      m.grid(scroll, paint, null, true);
      m.face(scroll[0], paint, mul(out, -1));
      const pipe = [
        at(0, -0.762, 0), at(0.4, -0.762, 0), at(0.658, -0.734, -0.15),
        at(0.738, -0.658, -0.42), at(0.69, -0.586, -0.74),
        at(0.453, -0.476, -0.947), at(0, -0.32, -0.967),
      ];
      hose(m, pipe, r * 0.26, trim, 10);
      m.tube(pipe[0], mix(pipe[0], pipe[1], 0.81), r * 0.281, paint, 10);
      m.tube(mix(pipe[0], pipe[1], 0.72), pipe[1], r * 0.302, p.bright, 10);
      // Cast radial ribs on Pulse, swept vanes on Vortex and a pinned
      // split flange on the large compressors. Keep the inlet unobstructed.
      const ribs = [3, 5, 6, 4, 6][bank] + step;
      for (let i = 0; i < ribs; i++) {
        const a = (i + 0.5) * tau / ribs;
        if (bank < 2) {
          const rake = bank ? 0.311 : 0;
          m.tube(ring(a, 0.642, 0.207), ring(a + rake, 0.861, 0.178 + 0.073 * i / ribs),
            r * 0.04, trim, 6, r * 0.023);
        } else {
          m.tube(ring(a, 0.68, 0.411), ring(a, 0.68, 0.438), r * 0.035, p.hull, 6, r * 0.029);
        }
      }

      // Stepped snout, luminous gasket, recessed bore and cast rear barrel.
      const segments = 20;
      const profile = [
        [-1.12, 0.374], [-0.91, 0.507], [-0.728, 0.532], [-0.668, 0.637],
        [-0.363, 0.645], [-0.302, 0.72], [-0.177, 0.72], [0.162, 0.673],
        [0.218, 0.688], [0.297, 0.688], [0.35, 0.731], [0.414, 0.72],
        [0.414, 0.639], [0.387, 0.605], [0.365, 0.584], [0.112, 0.565],
      ];
      m.face(Array.from({ length: segments }, (_, i) => ring(tau * i / segments, 0.374, -1.12)),
        alloy, mul(axis, -1));
      turned(m, center, axis, profile.map(([d, w]) => [d * r, w * r]), [
        p.hull, trim, p.bright, p.carbon, alloy, trim, alloy, p.hull, paint, p.metal,
        p.bright, trim, light, p.bright, p.graphite, p.inset,
      ], segments);
      impeller(m, at(0, 0, 0.115), axis, r * 0.562, count, trim);
      return at(0, 0, -0.908);
    }

    function turbo(m, mount, level) {
      const bank = family(level), step = grade(level);
      const width = mount.rail[3][1];
      const paint = [
        p.team, copper, cobalt, teal, cobalt, cyan, scarlet, violet, gold,
        cobalt, scarlet, violet, teal, scarlet,
      ][level - 1];
      const trim = [p.bright, gold, p.bright, copper, gold][bank];
      const light = [ice, mint, amber, ice, amber][bank];
      const multi = bank >= 3;
      const r = [0.126, 0.159, 0.187, 0.119, 0.169][bank] + step * 0.01;
      const axis = unit([0.49, 0.32, -0.84]);
      const out = unit(cross(axis, up)), high = cross(out, axis);
      // Cant the inlets out past the seat and above the tall rear fairings.
      const height = multi ? 0.548 + r * 0.95 : 0.788 + r * 0.23;
      const center = [width + (multi ? 0.033 : 0.057) + r * 0.78, height, -0.676];
      const foot = [width - 0.014, 0.396, -0.558];
      clamp(m, width, -0.568, 0.119, paint);
      const hub = compressor(m, center, axis, r, paint, trim, light, 6 + step + bank, bank, step);

      // Triangulated cradle with a flanged, rubber-isolated pressure riser.
      m.tube(foot, hub, 0.069, p.trim, 10, Math.max(0.054, r * 0.37));
      m.tube(mix(foot, hub, 0.13), mix(foot, hub, 0.36), 0.072, paint, 10);
      m.tube(mix(foot, hub, 0.34), mix(foot, hub, 0.4), 0.074, p.bright, 10);
      const pin = add(center, mul(axis, -r * 0.469));
      for (const k of [-1, 1]) {
        const base = add(foot, [0.036, 0, k * 0.079]);
        m.tube(base, pin, 0.019, alloy, 8, 0.027);
        bolt(m, add(base, [0.024, -0.007, 0]), side, 0.014);
      }
      if (!multi) {
        const collar = (t) => mix(foot, hub, t);
        m.tube(collar(0.484), collar(0.793), 0.073, p.carbon, 10, 0.07);
        for (let i = 0; i < 3; i++) {
          const t = 0.507 + i * 0.097;
          m.tube(collar(t), collar(t + 0.037), 0.076, i === 1 ? paint : alloy, 10);
        }
        return;
      }

      // Twin uses two equal parallel impellers. Cascade puts a smaller
      // high-pressure stage above the main scroll, with a crossover duct.
      const other = bank === 3 ? r : 0.1 + step * 0.012;
      const separation = r + other + 0.012;
      const angle = bank === 4 ? 1.02 - 0.27 * step : 0.52 + step * 0.219;
      const top = add(center, add(mul(out, Math.cos(angle) * separation),
        mul(high, Math.sin(angle) * separation)));
      const second = compressor(m, top, axis, other, bank === 4 ? gold : paint, trim,
        bank === 4 ? ice : light, bank === 4 ? 8 : 9 + step, bank, step);
      const bridge = mix(hub, second, 0.5);
      m.tube(hub, second, 0.052, p.graphite, 10);
      m.tube(mix(hub, bridge, 0.54), mix(bridge, second, 0.52), 0.056, trim, 10);
      m.tube(add(foot, [0.018, 0.009, 0.051]), second, 0.026, p.metal, 8);
      const feed = add(mix(foot, hub, 0.47), mul(out, 0.023));
      const port = add(second, mul(high, -0.035));
      const bypass = [
        feed, add(feed, mul(out, 0.129)), add(feed, mul(out, 0.201)),
        add(port, mul(high, -0.127)), add(port, mul(high, -0.049)), port,
      ];
      hose(m, bypass, 0.023, paint, 8);
    }

    function cooling(m, mount, level) {
      const bank = family(level), step = grade(level);
      const paint = [cyan, cobalt, teal, violet, p.bright][bank];
      const tankTrim = [alloy, p.bright, gold, p.bright, cobalt][bank];
      const signal = [p.blue, ice, mint, p.blue, ice][bank];
      const width = mount.rail[4][1];
      const length = 0.153 + 0.0052 * level;
      const height = 0.081 + 0.0032 * level;
      const center = [width + 0.037, 0.438 + height, -0.08];
      const axis = unit([1, 0.21, 0]), high = unit([-0.21, 1, 0]);
      const at = (x, y, z) => add(center, add(mul(axis, x), add(mul(high, y), [0, 0, z])));
      const shell = (x, h, z) => [
        at(x, -h, -z + 0.026), at(x, h - 0.035, -z), at(x, h, -z + 0.028),
        at(x, h, z - 0.064), at(x, h - 0.037, z), at(x, -h, z - 0.013),
      ];
      clamp(m, width, -0.08, length * 0.76, paint);
      m.extrude(shell(-0.109, height, length), mul(axis, 0.132), p.metal, p.hull);
      m.extrude(shell(0.023, height - 0.012, length - 0.012), mul(axis, 0.008), p.inset, alloy);

      // Open louvres between insulated end tanks. Guard the exchanger
      // with the return bends, keeping them clear of the turbine behind.
      for (const k of [-1, 1]) {
        const z = k * (length - 0.052);
        m.tube(at(-0.056, -height * 0.35, z), [width - 0.031, 0.369, -0.08 + z],
          0.034, alloy, 8, 0.046);
        const line = (y, t) => at(0.028, y * height, k * (length + t));
        const bend = [
          line(-0.69, -0.052), line(-0.69, -0.012), line(-0.59, 0.017), line(-0.34, 0.028),
          line(0.31, 0.028), line(0.55, 0.015), line(0.67, -0.013), line(0.67, -0.052),
        ];
        hose(m, bend, 0.014, tankTrim, 8);
        m.tube(line(-0.22, 0.028), line(0.19, 0.028), 0.018, paint, 8);
        const x = k > 0 ? 0.006 : 0;
        const tank = [
          at(-0.027, -height + 0.004, z + k * 0.031),
          at(-0.027, height - 0.011, z + k * (0.012 - x)),
          at(-0.027, height - 0.011, z - k * 0.019),
          at(-0.027, -height + 0.004, z - k * 0.008),
        ];
        m.extrude(tank, mul(axis, 0.086), paint, alloy);
        for (const y of [-height + 0.027, height - 0.031]) bolt(m, at(0.059, y, z - k * 0.004), axis, 0.009);
      }
      const span = length - 0.068;
      const slats = 4 + bank + step;
      for (let i = 0; i < slats; i++) {
        const y = (2 * i + 1 - slats) * (height - 0.018) / slats;
        const bias = bank === 1 ? 0.009 : 0;
        const fin = (x, h) => [at(x, y + h - bias, -span), at(x, y + h + bias, span)];
        m.grid([fin(0.028, 0.007), fin(0.05, 0.001)], i % 3 === 0 ? signal : p.bright, up);
        m.grid([fin(0.05, 0.001), fin(0.05, -0.006)], alloy, axis);
      }
      m.tube(at(-0.018, height, -length + 0.044), at(-0.018, height, length - 0.055), 0.014, paint, 8);
      if (bank < 2) return;
      const fans = bank === 2 ? [0] : bank === 3 ? [-0.5, 0.5] : [-0.666, 0, 0.666];
      const r = Math.min(height - 0.012, span / fans.length) * 0.923;
      for (const offset of fans) {
        const point = at(0.05, 0, offset * span);
        turned(m, point, axis, [
          [-0.011, r], [0.022, r], [0.027, r * 0.91], [0.027, r * 0.845], [0.003, r * 0.819],
        ], [p.trim, p.bright, signal, paint, p.inset], 14);
        impeller(m, add(point, mul(axis, 0.004)), axis, r * 0.817, 5 + step, paint);
      }
    }

    function brakes(m, mount, level) {
      const bank = family(level), step = grade(level);
      const paint = [p.team, cyan, orange, gold, scarlet][bank];
      const stern = mount.rail[0][0];
      const span = 0.143 + 0.0058 * level;
      const reach = 0.178 + 0.009 * level;
      const at = (x, y, d) => [x, y, stern - d];
      const hinge = at(0.479, 0.096, 0.139);
      const blade = (t, u, lift = 0) =>
        add(hinge, [span * t, lift - (0.067 + 0.004 * level) * u, -reach * u]);

      // Cast transom yoke, split pivot and replaceable brake tabs. The
      // centre of the transom stays clear for either water-jet layout.
      const foot = [
        at(0.356, 0.086, -0.117), at(0.521, 0.086, -0.111), at(0.557, 0.086, -0.037),
        at(0.452, 0.086, -0.013), at(0.356, 0.086, -0.058),
      ];
      m.extrude(foot, [0, 0.04, 0], p.graphite, p.hull);
      const yoke = [
        at(0.474, 0.082, -0.083), at(0.532, 0.082, -0.078), at(0.617, 0.082, 0.046),
        at(0.613, 0.082, 0.14), at(0.482, 0.082, 0.14),
      ];
      m.extrude(yoke, [0, 0.049, 0], alloy, p.hull);
      m.tube(blade(-0.01, 0), blade(1.02, 0), 0.03, p.metal, 10);
      const count = [1, 2, 3, 2, 1][bank];
      for (let i = 0; i < count; i++) {
        const a = i / count, b = (i + 1) / count;
        const end = bank === 2 && i === 1 ? 1.12 : 1;
        const cut = (b - a) * (0.085 + 0.039 * step);
        const panel = [
          blade(a, 0), blade(b - 0.015, 0), blade(b - 0.015, end - 0.14),
          blade(b - cut, end), blade(a + cut, end - 0.046), blade(a, end - 0.191),
        ];
        m.extrude(panel, [0, -0.023, 0], p.carbon, paint);
        m.tube(panel[3], panel[4], 0.011, p.red, 6);
        m.tube(blade(a + 0.012, 0), blade(b - 0.027, 0), 0.033, paint, 10);
        for (const edge of [a, b - 0.039]) {
          const fence = [
            blade(edge, 0.071), blade(edge, 0.079, 0.044),
            blade(edge, end - 0.22, 0.074 + 0.012 * step), blade(edge, end - 0.19),
          ];
          m.extrude(fence, [0.009, 0, 0], paint, alloy);
          m.tube(fence[1], fence[2], 0.006, p.bright, 6);
        }
      }

      // Pressure-relief ribs across the trailing surface, then hydraulic
      // actuators with a chromed rod running through each coloured sleeve.
      for (let i = 0; i < 2 + step; i++) {
        const u = 0.785 - i * 0.119;
        for (let j = 0; j < count; j++) {
          const low = (j + 0.086) / count, high = (j + 0.913) / count;
          m.tube(blade(low, u, 0.003), blade(high, u, 0.003), 0.007, alloy, 6);
        }
      }
      for (const t of bank === 1 || bank >= 3 ? [0.275, 0.702] : [0.5]) {
        const pin = blade(t, 0.643, 0.036), root = blade(t * 0.73, -0.218, 0.033);
        m.tube(root, pin, 0.014, p.bright);
        m.tube(root, mix(root, pin, 0.487), 0.023, paint);
        m.tube(mix(root, pin, 0.44), mix(root, pin, 0.517), 0.026, p.metal);
        for (const end of [root, pin]) {
          const lo = add(end, [-0.021, 0, 0]), hi = add(end, [0.021, 0, 0]);
          m.tube(lo, hi, 0.026, p.hull, 8);
          m.tube(add(lo, [-0.003, 0, 0]), add(hi, [0.003, 0, 0]), 0.012, p.bright, 6);
          m.tube(end, add(end, [0, -0.05, 0]), 0.019, alloy, 6);
        }
      }
      if (bank === 4) {
        const flap = [blade(0.043, 0.78), blade(0.943, 0.78),
          blade(0.931, 0.881, 0.097), blade(0.051, 0.881, 0.097)];
        m.extrude(flap, [0, 0, -0.018], scarlet, p.hull);
        for (let i = 0; i < 4; i++) {
          const start = add(mix(flap[0], flap[1], 0.1 + i * 0.213), [0, 0, -0.022]);
          m.tube(start, add(start, [0, 0.09, -0.025]), 0.01, gold, 6);
        }
        m.tube(flap[2], flap[3], 0.011, p.red, 6);
      }
    }

    return { turbo: pair(turbo), cooling: pair(cooling), brakes: pair(brakes) };
  };
})();
