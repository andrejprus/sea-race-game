(() => {
  "use strict";

  // These assemblies are rigid. Build one side of each machine in the
  // original hull coordinates, then reflect it before the family fit.
  const tools = SeaRace.craftTools;
  const { palette: p, add, mul, unit, cross, mix } = tools;
  const up = [0, 1, 0];
  const tau = 2 * Math.PI;
  const samples = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const scarlet = [0.92, 0.058, 0.026, 2];
  const orange = [1, 0.27, 0.036, 2];
  const mint = [0.22, 1, 0.78, 5];
  function pair(build) {
    return (mesh, mount, level, modelId) => {
      const { vertices: v, indices: f } = mesh;
      const start = v.length, first = f.length;
      build(mesh, mount, level, modelId);
      const stop = v.length, last = f.length, offset = (stop - start) / 10;
      for (let i = start; i < stop; i += 10) {
        v.push(-v[i], v[i + 1], v[i + 2], -v[i + 3], v[i + 4], v[i + 5],
          v[i + 6], v[i + 7], v[i + 8], v[i + 9]);
      }
      for (let j = first; j < last; j += 3)
        f.push(f[j] + offset, f[j + 2] + offset, f[j + 1] + offset);
    };
  }

  // Reflect just the geometry made by one builder. Distinct left and
  // right mechanisms share the rail coordinates, never the moving parts.
  function mirror(build) {
    return (mesh, mount, level, id) => {
      const { vertices: v, indices: f } = mesh;
      const start = v.length, first = f.length;
      build(mesh, mount, level, id);
      for (let i = start; i < v.length; i += 10) {
        v[i] = -v[i];
        v[i + 3] = -v[i + 3];
      }
      for (let i = first; i < f.length; i += 3)
        [f[i + 1], f[i + 2]] = [f[i + 2], f[i + 1]];
    };
  }

  tools.turboKit = (kit) => {
    const { turned, hose, bolt, alloy } = kit;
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

    const common = { ...kit, pair, mirror, clamp, impeller, compressor, scarlet, mint, orange };
    const fittings = {};
    for (const key of ["engine", "pump", "handling", "boost", "nose", "spoiler",
        "vinyl", "neon", "exhaust", "turbo", "cooling", "brakes"]) {
      const build = tools[key + "Parts"];
      if (build) fittings[key] = build(common);
    }
    return fittings;
  };
})();
