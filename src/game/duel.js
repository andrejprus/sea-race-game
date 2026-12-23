"use strict";

SeaRace.DuelRecorder = (() => {
  const { tick } = SeaRace.pacing;
  const seconds = 5;
  const size = Math.round(seconds / tick) + 1;

  // Positive means the eventual survivor is ahead. Keep the actual order
  // on ties, just as the live judge does. Never interpolate a recovery.
  class Duel {
    constructor(start, gaps, { safe, out }) {
      this.start = start;
      this.gaps = gaps;
      const ahead = (gap) => gap > 0 || (gap === 0 && safe < out);
      let closest = 0,
        change = 0;
      for (let i = 1; i < gaps.length; i++) {
        if (ahead(gaps[i]) !== ahead(gaps[i - 1])) change = i;
        if (Math.abs(gaps[i]) <= Math.abs(gaps[closest])) closest = i;
      }
      this.exchange = change > 0;
      this.instant = start + (change || closest) * tick;
    }
    at(time) {
      const index = Math.floor((time - this.start) / tick + 1e-6);
      return this.gaps[SeaRace.math.clamp(index, 0, this.gaps.length - 1)];
    }
  }

  // The final pair isn't known until the buzzer. Record only the last
  // five seconds of judged distances, then retain one difference per tick.
  return class DuelRecorder {
    static seconds = seconds;
    constructor(count) {
      this.count = count;
      this.distances = new Float64Array(count * size);
    }
    push(step, boats) {
      const offset = (step % size) * this.count;
      for (const boat of boats) this.distances[offset + boat.id] = SeaRace.Knockout.distance(boat);
    }
    capture(step, mark) {
      const first = Math.max(0, step - size + 1);
      const gaps = new Float64Array(step - first + 1);
      for (let i = 0; i < gaps.length; i++) {
        const offset = ((first + i) % size) * this.count;
        gaps[i] = this.distances[offset + mark.safe] - this.distances[offset + mark.out];
      }
      return new Duel(first * tick, gaps, mark);
    }
  };
})();
