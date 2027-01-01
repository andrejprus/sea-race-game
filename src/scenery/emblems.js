(() => {
  "use strict";
  // A small sculpture above the timing lights and a full-size version on the
  // coast share the same local coordinates. +Y is up, the front faces +Z.
  const kit = SeaRace.sceneryKit;
  const emblems = Object.create(null);

  // Measure only the new vertices. Centre the piece on the mounting point
  // and fit its true silhouette, including wings, sails and antennae.
  function install(m, id, span, height) {
    const { batch } = m;
    const start = batch.count * 10;
    emblems[id](m);
    const v = batch.verts,
      end = batch.count * 10;
    let r = 0,
      low = Infinity,
      high = -Infinity;
    for (let i = start; i < end; i += 10) {
      r = Math.max(r, Math.hypot(v[i] - m.x, v[i + 2] - m.z));
      low = Math.min(low, v[i + 1]);
      high = Math.max(high, v[i + 1]);
    }
    const scale = Math.min(span / (2 * r), height / (high - low));
    for (let i = start; i < end; i += 10) {
      v[i] = m.x + (v[i] - m.x) * scale;
      v[i + 1] = m.y + (v[i + 1] - low) * scale;
      v[i + 2] = m.z + (v[i + 2] - m.z) * scale;
    }
  }
  kit.emblems = { models: emblems, install };
})();
