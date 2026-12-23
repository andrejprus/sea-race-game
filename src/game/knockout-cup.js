"use strict";

SeaRace.knockoutCup = (() => {
  // Each route has a single ladder. Winning outright also pays the bronze
  // and silver steps. Changing the weather cannot reset that total.
  const medals = ["", "Золото", "Серебро", "Бронза"];
  const prizes = [0, 2000, 1000, 400];
  const value = (place) => prizes[place] || 0;
  const validRoute = (i) => Number.isInteger(i) && i >= 0 && i < SeaRace.tracks.length;
  const validPlace = (n) => Number.isInteger(n) && n >= 1 && n <= 6;
  const total = (cup, place) => cup.best.filter((n) => n === place).length;
  // Keep the 16-gold shield earned in the original championship.
  const championTarget = 16;
  const champion = (cup) => total(cup, 1) >= championTarget;
  function clean(raw) {
    const options = raw?.options;
    const index = validRoute(options?.index) ? options.index : 0;
    const weather = options?.weather;
    const forecast = SeaRace.forecast.clean(options?.forecast);
    const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
    return {
      options: {
        index,
        reverse: options?.reverse === true,
        weather:
          typeof weather === "string" && Object.hasOwn(SeaRace.weather.presets, weather)
            ? weather
            : SeaRace.tracks[index].weather,
        period: SeaRace.Knockout.intervals.includes(options?.period) ? options.period : 30,
        ...(forecast && { forecast }),
      },
      best: SeaRace.tracks.map((_, i) =>
        Array.isArray(raw?.best) && validPlace(raw.best[i]) ? raw.best[i] : 0,
      ),
      finishes: Array.from({ length: 6 }, (_, i) =>
        Array.isArray(raw?.finishes) ? count(raw.finishes[i]) : 0,
      ),
    };
  }
  function valid(config, race, order) {
    const k = race.knockout;
    if (!(k instanceof SeaRace.Knockout) || !validRoute(config.index) || config.period !== k.period)
      return false;
    const final = k.rounds.at(-1),
      place = order.indexOf(0) + 1;
    return (
      final?.time === race.time &&
      final.place === place &&
      k.rounds.length === Math.min(5, 7 - place) &&
      k.rounds.every((round, i) => round.out === order[5 - i] && round.time === (i + 1) * k.period)
    );
  }
  // Preview and settlement use the exact same rounding and medal ladder.
  function prize(cup, c, place, percent, room) {
    const { index, period } = c;
    const before = cup.best[index];
    const best = !before || place < before ? place : before;
    // The full race can take 100, 150 or 225 seconds. A first-round
    // withdrawal earns nothing, even on the longest setting.
    const prize = [3700, 2600, 1700, 980, 450, 0][place - 1];
    // Whole percentages keep half-tens exact (1700 × 115% = 1955).
    const base = Math.round((prize * percent * period) / 30000) * 10;
    const bonus = value(best) - value(before);
    const total = Math.min(room, base + bonus);
    return { before, best, base, bonus, total, limited: total < base + bonus };
  }
  function award(cup, index, result, payment) {
    cup.best[index] = payment.best;
    cup.finishes[result.place - 1]++;
    result.knockout = payment;
    result.reward = payment.total;
  }
  return { clean, valid, prize, award, value, medals, total, champion, championTarget };
})();
