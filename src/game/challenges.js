"use strict";

SeaRace.challenges = (() => {
  // One shared, one-time objective per track in single and career races.
  const labels = {
    gates: ["Турбоворота", ""],
    jumps: ["Прыжки", ""],
    topSpeed: ["Скорость", " км/ч"],
    drift: ["Занос", " с"],
    air: ["В воздухе", " с"],
    boostTime: ["На турбо", " с"],
    clean: ["Чистый круг", ""],
    podium: ["Финиш в тройке", ""],
    win: ["Победа", ""],
  };
  // Active stat and target, then the two retired stat keys accepted on load.
  // Indices match the permanent track order used in profile medal IDs.
  const objectives = [
    // 1–10
    ["podium", 1, "gates", "jumps"],
    ["boostTime", 3, "topSpeed", "clean"],
    ["jumps", 2, "drift", "gates"],
    ["gates", 3, "air", "win"],
    ["topSpeed", 115, "boostTime", "clean"],
    ["jumps", 3, "gates", "podium"],
    ["drift", 3, "air", "clean"],
    ["win", 1, "gates", "boostTime"],
    ["clean", 1, "air", "gates"],
    ["topSpeed", 119, "jumps", "podium"],
    // 11–20
    ["boostTime", 5, "gates", "win"],
    ["air", 1, "drift", "clean"],
    ["win", 1, "topSpeed", "boostTime"],
    ["gates", 4, "jumps", "clean"],
    ["podium", 1, "drift", "boostTime"],
    ["topSpeed", 120, "gates", "win"],
    ["jumps", 3, "topSpeed", "clean"],
    ["boostTime", 6, "gates", "podium"],
    ["air", 2, "drift", "podium"],
    ["drift", 3, "gates", "win"],
    // 21–30
    ["clean", 1, "boostTime", "topSpeed"],
    ["jumps", 2, "gates", "podium"],
    ["gates", 3, "drift", "clean"],
    ["win", 1, "air", "boostTime"],
    ["topSpeed", 120, "gates", "clean"],
    ["drift", 4, "boostTime", "podium"],
    ["air", 2, "jumps", "clean"],
    ["gates", 3, "boostTime", "win"],
    ["jumps", 3, "boostTime", "clean"],
    ["podium", 1, "gates", "drift"],
    // 31–40
    ["air", 2, "gates", "podium"],
    ["drift", 4, "jumps", "win"],
    ["clean", 1, "boostTime", "topSpeed"],
    ["jumps", 2, "drift", "podium"],
    ["boostTime", 5, "air", "clean"],
    ["win", 1, "drift", "gates"],
    ["topSpeed", 120, "jumps", "clean"],
    ["gates", 4, "boostTime", "podium"],
    ["air", 2, "drift", "podium"],
    ["jumps", 2, "boostTime", "win"],
    // 41–50
    ["clean", 1, "gates", "jumps"],
    ["drift", 3, "boostTime", "podium"],
    ["air", 2, "drift", "clean"],
    ["gates", 4, "jumps", "podium"],
    ["boostTime", 6, "drift", "win"],
    ["podium", 1, "gates", "topSpeed"],
    ["jumps", 2, "air", "clean"],
    ["clean", 1, "drift", "gates"],
    ["boostTime", 6, "jumps", "win"],
    ["win", 1, "gates", "drift"],
    // 51–60
    ["gates", 4, "boostTime", "podium"],
    ["jumps", 2, "air", "clean"],
    ["drift", 3, "gates", "podium"],
    ["topSpeed", 119, "boostTime", "clean"],
    ["win", 1, "jumps", "drift"],
    ["clean", 1, "drift", "gates"],
    ["air", 2, "jumps", "podium"],
    ["boostTime", 5, "gates", "clean"],
    ["podium", 1, "topSpeed", "drift"],
    ["gates", 3, "jumps", "win"],
    // 61–70
    ["jumps", 3, "boostTime", "podium"],
    ["topSpeed", 118, "gates", "clean"],
    ["drift", 4, "air", "podium"],
    ["boostTime", 5, "jumps", "clean"],
    ["win", 1, "air", "gates"],
    ["gates", 3, "topSpeed", "clean"],
    ["podium", 1, "drift", "jumps"],
    ["clean", 1, "air", "boostTime"],
    ["drift", 4, "gates", "podium"],
    ["topSpeed", 120, "boostTime", "win"],
    // 71–80
    ["jumps", 2, "gates", "podium"],
    ["air", 1, "topSpeed", "clean"],
    ["boostTime", 6, "drift", "podium"],
    ["gates", 4, "jumps", "clean"],
    ["win", 1, "drift", "air"],
    ["drift", 4, "boostTime", "clean"],
    ["podium", 1, "gates", "air"],
    ["jumps", 2, "topSpeed", "clean"],
    ["gates", 4, "boostTime", "podium"],
    ["topSpeed", 120, "drift", "win"],
    // 81–90
    ["podium", 1, "topSpeed", "gates"],
    ["boostTime", 5, "jumps", "clean"],
    ["clean", 1, "gates", "topSpeed"],
    ["drift", 3, "air", "podium"],
    ["win", 1, "jumps", "boostTime"],
    ["air", 2, "gates", "clean"],
    ["jumps", 3, "drift", "podium"],
    ["gates", 3, "boostTime", "clean"],
    ["drift", 3, "jumps", "podium"],
    ["win", 1, "gates", "air"],
    // 91–100
    ["clean", 1, "gates", "jumps"],
    ["topSpeed", 119, "boostTime", "podium"],
    ["gates", 4, "drift", "clean"],
    ["air", 1, "jumps", "podium"],
    ["boostTime", 5, "drift", "win"],
    ["podium", 1, "boostTime", "air"],
    ["drift", 4, "jumps", "clean"],
    ["topSpeed", 120, "gates", "podium"],
    ["clean", 1, "air", "boostTime"],
    ["win", 1, "gates", "jumps"],
    // 101–110
    ["gates", 3],
    ["air", 2],
    ["drift", 3],
    ["clean", 1],
    ["podium", 1],
    ["jumps", 3],
    ["boostTime", 5],
    ["topSpeed", 114],
    ["gates", 4],
    ["win", 1],
    // 111–120
    ["gates", 3],
    ["air", 2],
    ["drift", 3],
    ["jumps", 2],
    ["podium", 1],
    ["clean", 1],
    ["boostTime", 5],
    ["topSpeed", 115],
    ["gates", 4],
    ["win", 1],
    // 121–130
    ["jumps", 2],
    ["topSpeed", 117],
    ["gates", 3],
    ["clean", 1],
    ["podium", 1],
    ["drift", 3],
    ["air", 2],
    ["boostTime", 5],
    ["jumps", 3],
    ["win", 1],
    // 131–140
    ["topSpeed", 118],
    ["clean", 1],
    ["jumps", 2],
    ["gates", 4],
    ["podium", 1],
    ["boostTime", 5],
    ["gates", 3],
    ["air", 2],
    ["drift", 4],
    ["win", 1],
    // 141–150
    ["gates", 4],
    ["jumps", 3],
    ["drift", 3],
    ["clean", 1],
    ["podium", 1],
    ["air", 2],
    ["topSpeed", 116],
    ["boostTime", 5],
    ["gates", 3],
    ["win", 1],
  ];
  const aliases = new Map();
  const all = objectives.map(([key, target, ...retired], index) => {
    const id = index + "." + key;
    for (const stat of [key, ...retired]) aliases.set(index + "." + stat, id);
    const [label, unit] = labels[key];
    return {
      key, target, label, unit, id, reward: 2000,
      title: ["win", "podium", "clean"].includes(key) ? label : label + " · " + target + unit,
    };
  });
  const goals = all.map(goal => [goal]);
  function clean(values) {
    // Honour any former completion on the track, without crediting it again.
    const claimed = new Set((Array.isArray(values) ? values : []).map(id => aliases.get(id)));
    return all.map(g => g.id).filter(id => claimed.has(id));
  }
  function earned(index, stats, place, claimed) {
    const values = { ...stats, podium: Number(place <= 3), win: Number(place === 1) };
    return goals[index].filter((g) => !claimed.includes(g.id) && values[g.key] >= g.target);
  }

  const halfWidth = 3.1;
  function route(track, laps, start = 0) {
    const gates = [];
    for (let lap = start; lap < start + laps; lap++) {
      if (track.plan) {
        for(const g of track.plan.runtime.gates)
          gates.push({...g,distance:g.distance+lap*track.length,taken:null});
        continue;
      }
      for (const [i, t] of [0.135, 0.37, 0.617, 0.87].entries()) {
        const distance = (t + lap) * track.length;
        const side = [-0.19, 0.28, 0.04, -0.31][(i + track.index) % 4];
        const lane = side * track.width;
        const { x, z, yaw, rx, rz } = track.path(distance, lane);
        gates.push({ distance, lane, x, z, yaw, rx, rz, taken: null });
      }
    }
    return gates;
  }
  class Circuit {
    constructor(track, laps) {
      this.track = track;
      this.gates = route(track, laps);
      this.next = 0;
      this.clean = true;
    }
    advance(race, stats, dt, events) {
      const b = race.racers[0];
      if (b.boosting) stats.boostTime += dt;
      if (b.jump > 0.05) stats.air += dt;
      if (b.outside || race.events.some((e) => ["collision", "pushHit", "offcourse", "recover"].includes(e.type)))
        this.clean = false;
      const lap = race.events.find((e) => e.type === "lap");
      // A timed race has no final arch. Keep the next lap visible ahead,
      // and retain old gates for scrubbing a round in the replay camera.
      if (race.knockout && lap) this.gates.push(...route(this.track, 1, lap.lap));
      if (lap || (!race.knockout && race.events.some((e) => e.type === "finish"))) {
        if (this.clean) stats.clean++;
        this.clean = true;
      }
      // Consume crossings in order once per lap. Backtracking, recovery or a
      // second pass through the same gate cannot award the same boost twice.
      if (b.returnAt != null) return;
      while (this.next < this.gates.length && b.progress >= this.gates[this.next].distance) {
        const gate = this.gates[this.next++];
        if (Math.abs(b.lane - gate.lane) > halfWidth) continue;
        gate.taken = race.time;
        b.boost = Math.min(1, b.boost + 0.27);
        stats.gates++;
        events.push({ type: "charge", count: stats.gates });
      }
    }
  }
  return { Circuit, goals, all, clean, earned, halfWidth };
})();
