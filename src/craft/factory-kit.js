(() => {
  "use strict";

  const tools = SeaRace.craftTools;
  const { buildHull, add, sub, mul, unit, cross } = tools;

  // Project cut vinyl onto the actual hull triangles. Only eligible exterior
  // panels are retained. The vents, glass, running lights and seat crest stay
  // clear of the film, even on the slalom hull's wider shoulders.
  const surfaces = new Map();
  function paintSurfaces(vehicle) {
    if (surfaces.has(vehicle)) return surfaces.get(vehicle);
    const { vertices: data, indices } = buildHull(vehicle).finish();
    const panels = [];
    for (let i = 0; i < indices.length; i += 3) {
      const first = indices[i] * 10;
      const material = data[first + 9];
      if (material !== 2 && material !== 3) continue;
      const points = [0, 1, 2].map((j) => {
        const k = indices[i + j] * 10;
        return [data[k], data[k + 1], data[k + 2]];
      });
      const center = mul(points.reduce(add), 1 / 3);
      const x = Math.abs(center[0]),
        [, y, z] = center;
      const normal = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
      const s = Math.sign(center[0]);
      const lateral = s * normal[0];
      if (normal[1] < -0.25 || lateral < -0.29) continue;
      const hood =
        material === 2 &&
        z > 0.655 &&
        y > 0.48 &&
        x < 0.466 &&
        (z > 1.075 || x > 0.218) &&
        (x < 0.254 || y < 0.76);
      const skirt = material === 2 && x > 0.48 && y > 0.19 && y < 0.45 && z < 1.27 && lateral > 0.45;
      const pod = material === 2 && x > 0.252 && x < 0.48 && y > 0.27 && z < -0.96 && normal[1] > 0.2;
      const pad =
        material === 3 &&
        x > 0.106 &&
        x < 0.231 &&
        z > -1.25 &&
        z < -0.731 &&
        y > 0.58 &&
        normal[1] > 0.5;
      if (!(hood || skirt || pod || pad)) continue;
      const zone = hood ? "hood" : skirt ? "skirt" : pod ? "pod" : "pad";
      const lift = skirt ? [s * 0.017, 0.004, 0] : [s * 0.004, 0.011, 0.002];
      const corners = points.map((position) => {
        const v = skirt ? position[1] : Math.abs(position[0]);
        return [...add(position, lift), position[2], v];
      });
      panels.push({ corners, normal, zone });
    }
    surfaces.set(vehicle, panels);
    return panels;
  }

  // Clip the 3D surface polygon with half-planes in its two decal coordinates.
  // Interpolation keeps the edges on the underlying panel in every view.
  function clip(poly, distance) {
    const next = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      const da = distance(a),
        db = distance(b);
      if (da >= 0) next.push(a);
      if (da * db < 0) {
        const t = da / (da - db);
        next.push(a.map((value, k) => value + (b[k] - value) * t));
      }
    }
    return next;
  }

  function band(poly, position, min, max) {
    return clip(
      clip(poly, (v) => position(v) - min),
      (v) => max - position(v),
    );
  }

  tools.panelKit = { band, clip, paintSurfaces };
})();
