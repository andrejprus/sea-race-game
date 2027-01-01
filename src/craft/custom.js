(() => {
  "use strict";

  // All fittings are authored in metres around the same datums as hull.js.
  // Build once on an equipment change, draw in one pass on the hull matrix.
  const race = globalThis.SeaRace;
  const { Mesh, palette: p, panelKit, hardware, turboKit } = race.craftTools;
  const sides = [-1, 1], aft = [0, 0, -1];
  const fittings = Object.entries(turboKit?.({ ...hardware, ...panelKit }) ?? {});

  // Accessory mounting rails. Stations run from stern to bow and follow
  // the *outside* of the bumper on each of the three chassis.
  const mounts = [
    {
      rail: [
        [-1.57, 0.487, 0.179],
        [-1.4, 0.583, 0.18],
        [-1.08, 0.632, 0.176],
        [-0.65, 0.656, 0.17],
        [-0.17, 0.662, 0.178],
        [0.21, 0.66, 0.189],
        [0.56, 0.646, 0.217],
        [0.91, 0.611, 0.245],
        [1.23, 0.516, 0.285],
        [1.51, 0.38, 0.334],
        [1.711, 0.216, 0.383],
        [1.8, 0.07, 0.409],
      ],
      engineX: 0.524,
      engineY: 0.615,
      rackY: 0.494,
      canopyY: 0.975,
      tipY: 0.487,
      roof: [0.737, 0.627, 0.541, 0.502],
      pump: [0],
      pumpScale: 1,
    },
    {
      rail: [
        [-1.52, 0.541, 0.185],
        [-1.39, 0.616, 0.179],
        [-1.08, 0.667, 0.174],
        [-0.65, 0.679, 0.17],
        [-0.17, 0.685, 0.178],
        [0.21, 0.677, 0.189],
        [0.56, 0.662, 0.214],
        [0.91, 0.643, 0.246],
        [1.21, 0.58, 0.304],
        [1.432, 0.488, 0.356],
        [1.581, 0.334, 0.406],
        [1.668, 0.138, 0.423],
      ],
      engineX: 0.558,
      engineY: 0.633,
      rackY: 0.527,
      canopyY: 1.02,
      tipY: 0.533,
      roof: [0.795, 0.678, 0.613, 0.561],
      pump: [0],
      pumpScale: 1,
    },
    {
      rail: [
        [-1.61, 0.414, 0.197],
        [-1.4, 0.53, 0.184],
        [-1.08, 0.584, 0.176],
        [-0.65, 0.61, 0.17],
        [-0.17, 0.62, 0.178],
        [0.21, 0.628, 0.189],
        [0.56, 0.625, 0.204],
        [0.91, 0.58, 0.225],
        [1.284, 0.462, 0.262],
        [1.587, 0.316, 0.307],
        [1.807, 0.165, 0.351],
        [1.92, 0.049, 0.375],
      ],
      engineX: 0.476,
      engineY: 0.595,
      rackY: 0.451,
      canopyY: 0.936,
      tipY: 0.446,
      roof: [0.716, 0.593, 0.515, 0.478],
      pump: [-0.094, 0.094],
      pumpScale: 0.77,
    },
  ];

  // The trimaran has a second pair of running surfaces outside the main
  // hull. Steering fins bolt onto the outer chines of those two floats.
  function trimaranRails(mount, model) {
    const center = [0.865, 0.885, 0.839][model];
    const edge = [0.063, 0.103, 0.106, 0.091, 0.085, 0.09, 0.08, 0.063, 0.033];
    const rise = [0, 0.063, 0.039, 0.019, 0.013, 0.017, 0.03, 0.044, 0.038];
    return {
      rail: mount.rail.map(([z, w, y], i) =>
        i < edge.length ? [z, center + edge[i], y + rise[i]] : [z, w, y],
      ),
    };
  }

  // A transom number board sits above the jet instead of painting through
  // tubes and the tow ring. Its UVs are baked before the family reshaping
  // pass so lettering stays centered even on the longest hulls.
  function numberBoard(mesh, mount) {
    const stern = mount.rail[0][0];
    const point = (x, h, d = 0) => [x, 0.369 + h, stern - 0.105 + 0.16 * h - d];
    function outline(w, h, d) {
      const r = 0.024;
      return [
        [-w + r, -h],
        [w - r, -h],
        [w, -h + r],
        [w, h - r],
        [w - r, h],
        [-w + r, h],
        [-w, h - r],
        [-w, -h + r],
      ].map(([x, y]) => point(x, y, d));
    }
    for (const s of sides) {
      mesh.tube([s * 0.214, 0.25, stern + 0.067], point(s * 0.214, -0.054, -0.031), 0.022, p.metal, 8);
      mesh.tube(
        [s * 0.198, 0.293, stern + 0.088],
        point(s * 0.214, 0.049, -0.031),
        0.018,
        p.graphite,
        8,
      );
    }
    mesh.extrude(outline(0.337, 0.127, -0.043), [0, 0, -0.041], p.graphite, p.rubber);
    mesh.extrude(outline(0.327, 0.117, 0), [0, 0, -0.004], p.bright, p.rubber);
    const first = mesh.vertices.length;
    mesh.face(outline(0.321, 0.111, 0.005), [0, 0, 0, 16], aft);
    for (let i = first; i < mesh.vertices.length; i += 10) {
      mesh.vertices[i + 6] = 0.75 - mesh.vertices[i] * 0.759;
      mesh.vertices[i + 7] = 0.75 - (mesh.vertices[i + 1] - 0.369) * 2.19;
    }
    for (const s of sides) {
      for (const row of [-1, 1]) {
        const h = row * 0.078,
          x = s * 0.297;
        mesh.tube(point(x, h, 0.006), point(x, h, 0.011), 0.009, p.metal, 6);
      }
      mesh.tube(point(s * 0.108, -0.119, 0.002), point(s * 0.23, -0.119, 0.002), 0.004, p.red, 6);
    }
  }

  // A stock selection has no extra draw call. Treat unknown saved tiers as
  // stock so that restoring an obsolete profile cannot emit broken geometry.
  race.createExtras = function createExtras(
    vehicle = 0,
    tuning = {},
    modelId = vehicle,
    board = false,
  ) {
    const model = Number.isInteger(vehicle) && mounts[vehicle] ? vehicle : 0;
    const mount = mounts[model];
    const mesh = new Mesh();
    const trimaran = (modelId >= 21 && modelId <= 23) || modelId === 38 || modelId === 39;
    const rail = trimaran ? trimaranRails(mount, model).rail : mount.rail;
    const base = { ...mount, model, stern: mount.rail[0][0], outerRail: rail, nose: tuning?.nose };
    for (const [slot, build] of fittings) {
      const level = tuning?.[slot];
      const count = race.fleet?.catalog[slot].items.length ?? race.partViews[slot].length;
      if (Number.isInteger(level) && level > 0 && level < count) build(mesh, base, level, modelId);
    }
    if (board) numberBoard(mesh, mount);
    return mesh.finish();
  };
  race.fittings = (id, tuning, board) => {
    const mesh = race.createExtras(id % 3, tuning, id, board);
    return id > 2 && mesh.indices.length ? race.familyShape(id, mesh) : mesh;
  };
})();
