"use strict";

SeaRace.challenges = (() => {
  // Each track has three optional objectives shared between single and
  // championship races. Trial times remain independent of boosts on course.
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
  const sets = [
    [
      ["gates", 2],
      ["jumps", 1],
      ["podium", 1],
    ],
    [
      ["boostTime", 3],
      ["topSpeed", 110],
      ["clean", 1],
    ],
    [
      ["jumps", 2],
      ["drift", 2],
      ["gates", 4],
    ],
    [
      ["air", 2],
      ["gates", 3],
      ["win", 1],
    ],
    [
      ["topSpeed", 115],
      ["boostTime", 5],
      ["clean", 1],
    ],
    [
      ["jumps", 3],
      ["gates", 5],
      ["podium", 1],
    ],
    [
      ["drift", 3],
      ["air", 2],
      ["clean", 1],
    ],
    [
      ["gates", 4],
      ["boostTime", 6],
      ["win", 1],
    ],
    [
      ["air", 3],
      ["gates", 6],
      ["clean", 1],
    ],
    [
      ["jumps", 4],
      ["topSpeed", 119],
      ["podium", 1],
    ],
    [
      ["boostTime", 7],
      ["gates", 7],
      ["win", 1],
    ],
    [
      ["drift", 4],
      ["air", 3],
      ["clean", 1],
    ],
    [
      ["topSpeed", 123],
      ["boostTime", 8],
      ["win", 1],
    ],
    [
      ["gates", 6],
      ["jumps", 5],
      ["clean", 1],
    ],
    [
      ["drift", 5],
      ["boostTime", 9],
      ["podium", 1],
    ],
    [
      ["gates", 8],
      ["topSpeed", 126],
      ["win", 1],
    ],
    // Пассаты
    [["jumps", 3], ["topSpeed", 115], ["clean", 1]],
    [["boostTime", 6], ["gates", 5], ["podium", 1]],
    [["drift", 4], ["air", 2], ["podium", 1]],
    [["gates", 6], ["drift", 3], ["win", 1]],
    // Речные долины
    [["boostTime", 7], ["topSpeed", 122], ["clean", 1]],
    [["jumps", 4], ["gates", 5], ["podium", 1]],
    [["drift", 4], ["gates", 6], ["clean", 1]],
    [["air", 3], ["boostTime", 6], ["win", 1]],
    // Тёплые моря
    [["gates", 5], ["topSpeed", 122], ["clean", 1]],
    [["drift", 4], ["boostTime", 7], ["podium", 1]],
    [["jumps", 4], ["air", 3], ["clean", 1]],
    [["boostTime", 8], ["gates", 7], ["win", 1]],
    // Край льдов
    [["jumps", 3], ["boostTime", 7], ["clean", 1]],
    [["gates", 6], ["drift", 4], ["podium", 1]],
    [["air", 3], ["gates", 7], ["podium", 1]],
    [["drift", 4], ["jumps", 4], ["win", 1]],
    // Мегаполисы
    [["boostTime", 8], ["topSpeed", 125], ["clean", 1]],
    [["jumps", 4], ["drift", 5], ["podium", 1]],
    [["air", 3], ["boostTime", 8], ["clean", 1]],
    [["drift", 5], ["gates", 7], ["win", 1]],
    // Вулканы
    [["jumps", 4], ["topSpeed", 125], ["clean", 1]],
    [["boostTime", 8], ["gates", 7], ["podium", 1]],
    [["drift", 5], ["air", 3], ["podium", 1]],
    [["jumps", 5], ["boostTime", 8], ["win", 1]],
    // Дальние острова
    [["gates", 6], ["jumps", 4], ["clean", 1]],
    [["drift", 5], ["boostTime", 8], ["podium", 1]],
    [["air", 3], ["drift", 5], ["clean", 1]],
    [["jumps", 5], ["gates", 7], ["podium", 1]],
    [["boostTime", 9], ["drift", 5], ["win", 1]],
    // Мировая серия
    [["gates", 7], ["topSpeed", 126], ["podium", 1]],
    [["jumps", 5], ["air", 3], ["clean", 1]],
    [["drift", 5], ["gates", 8], ["clean", 1]],
    [["boostTime", 9], ["jumps", 5], ["win", 1]],
    [["gates", 8], ["drift", 6], ["win", 1]],
    // Эгейское море
    [["gates", 6], ["boostTime", 6], ["podium", 1]],
    [["jumps", 4], ["air", 3], ["clean", 1]],
    [["drift", 5], ["gates", 7], ["podium", 1]],
    [["boostTime", 8], ["topSpeed", 119], ["clean", 1]],
    [["jumps", 5], ["drift", 5], ["win", 1]],
    // Фьорды
    [["drift", 4], ["gates", 6], ["clean", 1]],
    [["air", 3], ["jumps", 5], ["podium", 1]],
    [["gates", 7], ["boostTime", 9], ["clean", 1]],
    [["topSpeed", 123], ["drift", 5], ["podium", 1]],
    [["gates", 8], ["jumps", 5], ["win", 1]],
    // Карибы
    [["jumps", 3], ["boostTime", 7], ["podium", 1]],
    [["topSpeed", 118], ["gates", 7], ["clean", 1]],
    [["drift", 5], ["air", 3], ["podium", 1]],
    [["boostTime", 9], ["jumps", 5], ["clean", 1]],
    [["air", 4], ["gates", 8], ["win", 1]],
    // Альпийские озёра
    [["gates", 6], ["topSpeed", 115], ["clean", 1]],
    [["drift", 4], ["jumps", 4], ["podium", 1]],
    [["air", 3], ["boostTime", 8], ["clean", 1]],
    [["gates", 7], ["drift", 6], ["podium", 1]],
    [["boostTime", 10], ["topSpeed", 124], ["win", 1]],
    // Океания
    [["jumps", 4], ["gates", 6], ["podium", 1]],
    [["air", 3], ["topSpeed", 118], ["clean", 1]],
    [["boostTime", 8], ["drift", 5], ["podium", 1]],
    [["jumps", 5], ["gates", 8], ["clean", 1]],
    [["drift", 6], ["air", 4], ["win", 1]],
    // Япония
    [["drift", 4], ["boostTime", 7], ["clean", 1]],
    [["gates", 7], ["air", 3], ["podium", 1]],
    [["topSpeed", 120], ["jumps", 5], ["clean", 1]],
    [["gates", 8], ["boostTime", 9], ["podium", 1]],
    [["drift", 6], ["topSpeed", 126], ["win", 1]],
    // Красное море
    [["topSpeed", 116], ["gates", 6], ["podium", 1]],
    [["boostTime", 7], ["jumps", 4], ["clean", 1]],
    [["gates", 7], ["topSpeed", 122], ["clean", 1]],
    [["air", 4], ["drift", 5], ["podium", 1]],
    [["jumps", 6], ["boostTime", 9], ["win", 1]],
    // Патагония
    [["air", 3], ["gates", 6], ["clean", 1]],
    [["jumps", 4], ["drift", 5], ["podium", 1]],
    [["boostTime", 8], ["gates", 7], ["clean", 1]],
    [["drift", 6], ["jumps", 5], ["podium", 1]],
    [["gates", 8], ["air", 4], ["win", 1]],
    // Индийский океан
    [["gates", 6], ["jumps", 4], ["clean", 1]],
    [["topSpeed", 119], ["boostTime", 8], ["podium", 1]],
    [["drift", 5], ["gates", 8], ["clean", 1]],
    [["jumps", 5], ["air", 4], ["podium", 1]],
    [["boostTime", 10], ["drift", 6], ["win", 1]],
    // Кубок столиц
    [["boostTime", 8], ["air", 3], ["podium", 1]],
    [["jumps", 5], ["drift", 5], ["clean", 1]],
    [["gates", 8], ["topSpeed", 124], ["podium", 1]],
    [["air", 4], ["boostTime", 9], ["clean", 1]],
    [["gates", 9], ["jumps", 6], ["win", 1]],
  ];
  const goals = sets.map((list, index) =>
    list.map(([key, target], slot) => {
      const [label, unit] = labels[key];
      return {
        key,
        target,
        label,
        unit,
        id: index + "." + key,
        reward: [420, 650, 930][slot],
        title: ["win", "podium", "clean"].includes(key) ? label : label + " · " + target + unit,
      };
    }),
  );
  const all = goals.flat();
  function clean(values) {
    const ids = new Set(Array.isArray(values) ? values : []);
    return all.map((g) => g.id).filter((key) => ids.has(key));
  }
  function earned(index, stats, place, claimed) {
    const values = { ...stats, podium: Number(place <= 3), win: Number(place === 1) };
    return goals[index].filter((g) => !claimed.includes(g.id) && values[g.key] >= g.target);
  }

  const halfWidth = 3.1;
  function route(track, laps, start = 0) {
    const gates = [];
    for (let lap = start; lap < start + laps; lap++) {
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
      if (b.outside || race.events.some((e) => ["collision", "offcourse", "recover"].includes(e.type)))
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
      // second pass through the same gate cannot refill the tank a second time.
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
