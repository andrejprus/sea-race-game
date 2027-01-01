(() => {
  "use strict";
  const { Model, Batch, M, forms: { radial } } = SeaRace.sceneryKit;
  const steel = 0x354858;
  const barriers = Object.create(null);
  SeaRace.sceneryKit.fittings = { barriers };
  SeaRace.hazardMeshes.barrier = (track = {}) => {
    const { sites } = SeaRace.places;
    const style = sites[track.id] ?? sites.karst;
    const id = barriers[track.id] ? track.id : "karst";
    const { radius, top } = track.id ? style : SeaRace.impacts.shapes.barrier;
    const batch = new Batch(),
      m = new Model(batch);
    m.turn(
      [
        [-4, 4.6, steel],
        [-0.4, 5, steel],
        [0.87, 5, steel],
        [1, 4.55, style.roof],
      ],
      16,
      M.metal,
    );
    radial(m, 8, (f) => f.box(0, 0.52, 4.88, 1.46, 0.46, 0.11, 0xffb01d, M.light));
    const upper = batch.count * 10;
    barriers[id](m.at(0, 1, 0), style);
    const mesh = batch.finish(),
      v = mesh.vertices;
    let height = 0,
      reach = 5;
    for (let i = upper; i < v.length; i += 10) {
      height = Math.max(height, v[i + 1]);
      reach = Math.max(reach, Math.hypot(v[i], v[i + 2]));
    }
    const y = top / height;
    // Scale normals with the inverse transpose for the variable aspect ratio.
    for (let i = 0; i < v.length; i += 10) {
      const k = radius / (i < upper ? 5 : reach);
      v[i] *= k;
      v[i + 1] *= y;
      v[i + 2] *= k;
      const x = v[i + 3] / k,
        b = v[i + 4] / y,
        z = v[i + 5] / k,
        length = Math.hypot(x, b, z);
      v[i + 3] = x / length;
      v[i + 4] = b / length;
      v[i + 5] = z / length;
    }
    return mesh;
  };
})();
