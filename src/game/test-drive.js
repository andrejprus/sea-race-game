"use strict";

SeaRace.TestDrives = (() => {
  const keyOf = (c) => [c.index, c.weather, c.reverse, c.difficulty, c.waveCourse || "0", c.waveProfile || "weather"].join(".");
  // Test times only compare identical courses. Hardware is allowed to change.
  // Keep the last complete pass per course in memory, separate from records.
  class TestDrives {
    constructor() {
      this.last = new Map();
      this.wake = new SeaRace.WakeSystem();
    }
    get(config) {
      return this.last.get(keyOf(config));
    }
    finish(session) {
      const { config: c, stats, race, recording } = session;
      const result = {
        time: race.time,
        trace: session.trace,
        build: c.build,
        speed: stats.topSpeed,
        split: session.split,
        vehicle: c.vehicle,
        tuning: { ...c.tuning },
        drift: stats.drift,
      };
      const key = keyOf(c);
      this.last.delete(key);
      this.last.set(key, { ...result, tape: recording.complete(race.time) ? recording : null });
      if (this.last.size > 8) this.last.delete(this.last.keys().next().value);
      return result;
    }
  }
  return TestDrives;
})();
