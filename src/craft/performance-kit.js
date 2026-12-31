(() => {
  "use strict";

  // Shared turned parts and plumbing are installed before the final
  // family transform. All fittings use the same local chassis axes.
  const tools = SeaRace.craftTools;
  const { palette: p, add, sub, mul, unit, dot, cross } = tools;
  const up = [0, 1, 0], fore = [0, 0, 1];
  const tau = 2 * Math.PI;
  const gold = [0.95, 0.63, 0.18, 2];
  const copper = [0.84, 0.32, 0.097, 2];
  const ice = [0.65, 0.94, 1, 5];
  const alloy = [0.35, 0.43, 0.52, 4];
  const cobalt = [0.045, 0.18, 0.63, 2];
  const cyan = [0.025, 0.81, 0.94, 2];
  const pink = [0.99, 0.075, 0.49, 2];
  const violet = [0.46, 0.107, 0.89, 2];
  const teal = [0.019, 0.82, 0.58, 2];
  const amber = [1, 0.46, 0.062, 5];

  function circle(origin, a, b, radius, sides) {
    return Array.from({ length: sides }, (_, i) => {
      const t = (i * tau) / sides;
      return add(origin, add(mul(a, radius * Math.cos(t)), mul(b, radius * Math.sin(t))));
    });
  }

  // Revolve a turned profile about any unit axis. A step at equal depth
  // makes a radial ledge and a backwards step cuts a recess into a nozzle.
  function turned(mesh, origin, axis, profile, colors, segments = 12) {
    const u = unit(cross(axis, Math.abs(axis[1]) < 0.9 ? up : fore));
    const v = cross(axis, u);
    const rings = profile.map(([depth, r]) => circle(add(origin, mul(axis, depth)), u, v, r, segments));
    for (let i = 1; i < rings.length; i++) {
      mesh.grid([rings[i - 1], rings[i]], colors[i - 1], null, true);
    }
    mesh.face(rings.at(-1), colors.at(-1), axis);
  }

  // Transport the section along the hose so it stays circular through bends.
  // Open ends always terminate in a socket, clamp or manifold.
  function hose(mesh, path, radius, color, sides = 8) {
    let v;
    const rings = path.map((point, i) => {
      const direction = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const reference =
        v && Math.abs(dot(v, direction)) < 0.97 ? v : Math.abs(direction[1]) < 0.9 ? up : fore;
      const u = unit(cross(reference, direction));
      v = cross(direction, u);
      return circle(point, u, v, radius, sides);
    });
    mesh.grid(rings, color, null, true);
  }

  function bolt(mesh, p0, axis, r = 0.012) {
    mesh.tube(add(p0, mul(axis, -0.005)), add(p0, mul(axis, 0.005)), r, p.metal, 6, r * 0.8);
  }

  tools.hardware = {
    turned,
    hose,
    bolt,
    alloy,
    gold,
    copper,
    ice,
    cobalt,
    cyan,
    pink,
    violet,
    teal,
    amber,
  };
})();
