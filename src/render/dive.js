"use strict";

// Follow the hull through a wave. Lens droplets are independent of the
// camera height and require a real immersion followed by a recovery.
SeaRace.HullSplash = class HullSplash {
  constructor() {
    this.reset();
  }

  reset() {
    this.body = null;
    this.peak = this.side = 0;
    this.last = this.ready = -Infinity;
  }

  sample(b, frame) {
    const m = b?.body;
    const t = frame.t;
    if (!m || frame.reduceMotion || frame.countdown > 0 || frame.previewCamera ||
        b.onRamp || b.deck || b.jump || b.fallen || b.inertia?.reset || !(m.depth > 0)) {
      this.reset();
      return 0;
    }
    if (m !== this.body || t < this.last) this.reset();
    if (t === this.last) return 0;
    this.body = m;
    this.last = t;

    // Compare with the weighted water samples already taken by buoyancy.
    // The keel and a partially wet rail alone must not trigger a burst.
    const sink = m.surface - b.hullY;
    const bow = (m.noseWet || 0) - (m.sternWet || 0);
    const full = m.waterStates?.FullySubmerged;
    if (full || sink > .16 || (sink > .04 && m.noseWet > .78 && bow > .36)) {
      const load = full ? 1 : SeaRace.math.clamp(Math.max(sink * 2, bow));
      if (load > this.peak) {
        this.peak = load;
        this.side = (m.starboardWet || 0) - (m.portWet || 0);
      }
      return 0;
    }
    // A lower release threshold prevents spray chatter on a steep crest.
    if (!this.peak || sink > .035 || bow > .25) return 0;
    const peak = this.peak;
    this.peak = 0;
    if (t < this.ready) return 0;
    this.ready = t + .45;
    return (.18 + .34 * peak) * (frame.water?.config?.wave_spray_intensity ?? 1);
  }
};
