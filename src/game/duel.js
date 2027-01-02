"use strict";

SeaRace.DuelRecorder = (() => {
  const { tick } = SeaRace.pacing;
  const seconds = 5;
  const size = Math.round(seconds / tick) + 1;

  // Positive means the eventual survivor is ahead. Keep the actual order
  // on ties, just as the live judge does. Never interpolate a recovery.
  class Duel {
    constructor(start, gaps, { safe, out }, leaders) {
      this.start = start;
      this.gaps = gaps;
      const ahead = (i) => leaders?leaders[i]:gaps[i]>0||(gaps[i]===0&&safe<out);
      let closest = 0,
        change = 0;
      for (let i = 1; i < gaps.length; i++) {
        if (ahead(i) !== ahead(i-1)) change = i;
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
      // Two drivers can be level in metres but have different valid
      // checkpoint groups. Save the same ordering as the live cutoff.
      const judge=SeaRace.Knockout;
      if(boats[0].checkpoint!=null)this.ranks??=new Uint8Array(this.distances.length);
      for(const boat of boats) {
        const j=offset+boat.id;
        this.distances[j]=judge.distance(boat);
        if(this.ranks) {
          let ahead=0;
          for(const other of boats)if(judge.ahead(other,boat)<0)ahead++;
          this.ranks[j]=ahead;
        }
      }
    }
    capture(step, mark) {
      const first = Math.max(0, step - size + 1);
      const gaps = new Float64Array(step - first + 1);
      const leaders=this.ranks?new Uint8Array(gaps.length):null;
      for (let i = 0; i < gaps.length; i++) {
        const offset = ((first + i) % size) * this.count;
        const a=offset+mark.safe,b=offset+mark.out;
        const gap=this.distances[a]-this.distances[b];
        if(leaders)leaders[i]=Number(this.ranks[a]<this.ranks[b]);
        gaps[i]=!leaders||!gap?gap:leaders[i]?Math.abs(gap):-Math.abs(gap);
      }
      return new Duel(first * tick,gaps,mark,leaders);
    }
  };
})();
