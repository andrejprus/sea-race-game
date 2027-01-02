"use strict";

// Everyone uses the same course coordinate, including on successive laps.
// Passing the gate outside the buoys cannot buy a place at the cutoff.
SeaRace.Knockout = (() => {
  const distance = (boat) => Math.min(boat.progress, boat.returnAt ?? Infinity);
  const ahead = (a, b) => (a.checkpoint==null?0:b.lap-a.lap||b.checkpoint-a.checkpoint) ||
    distance(b) - distance(a) || a.id - b.id;
  const intervals = [20, 30, 45];

  class Knockout {
    static intervals = intervals;
    static distance = distance;
    static ahead = ahead;

    constructor(period) {
      this.period = intervals.includes(period) ? period : 30;
      this.next = this.period;
      this.rounds = [];
      this.warning = 3;
    }
    get count() {
      return 6 - this.rounds.length;
    }
    get round() {
      return Math.min(5, this.rounds.length + 1);
    }
    order(racers) {
      const live = racers.filter((b) => b.finishTime === null).sort(ahead);
      for (let i = this.rounds.length - 1; i >= 0; i--) live.push(racers[this.rounds[i].out]);
      return live;
    }
    // Read the same order for timing, the minimap and the distance strip.
    standing(order) {
      const last = order[this.count - 1];
      const danger = last.id === 0;
      const rival = danger ? order[this.count - 2] : last;
      const place = order.findIndex((b) => b.id === 0) + 1;
      const gap = Math.abs(distance(order[place - 1]) - distance(rival));
      return { place, danger, rival, gap };
    }
    // Only the two at the back spend their remaining boost defending a place.
    // Thrust and turn limits stay the same as in an ordinary race.
    sprint(race, boat) {
      if (this.next - race.time > 4.5) return false;
      let behind = 0;
      for (const b of race.racers) {
        if (b.finishTime === null && ahead(boat, b) < 0 && ++behind >= 2) return false;
      }
      return true;
    }
    step(race) {
      const remaining = this.next - race.time;
      if (remaining > 1e-7) {
        if (this.warning && remaining <= this.warning + 1e-7) {
          race.events.push({ type: "warning", seconds: this.warning-- });
        }
        return;
      }
      const order = this.order(race.racers);
      const last = order[this.count - 1],
        safe = order[this.count - 2];
      const mark = {
        number: this.round,
        time: this.next,
        out: last.id,
        safe: safe.id,
        gap: Math.abs(distance(safe) - distance(last)),
        place: order.findIndex((b) => !b.id) + 1,
      };
      this.rounds.push(mark);
      last.finishTime = this.next;
      if (Math.abs(remaining) < 1e-7) race.time = this.next;
      race.events.push({ type: "cutoff", mark });
      if (!last.id || this.count === 1) {
        race.finished = true;
        race.events.push({
          type: last.id ? "finish" : "eliminated",
          place: mark.place,
          time: this.next,
        });
      } else {
        this.next += this.period;
        this.warning = 3;
        race.events.push({ type: "survived", mark });
      }
    }
  }
  return Knockout;
})();
