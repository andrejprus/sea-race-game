"use strict";

SeaRace.knockoutView = (() => {
  const { icon, knockoutCup: cup, tracks } = SeaRace;
  const { racers } = SeaRace.profile;
  const { seconds, number, two, text } = SeaRace.ui;
  const medal = (place) =>
    place && place <= 3
      ? `<span class="ko-medal" data-place="${place}">${icon("medal", 18)}${cup.medals[place]}</span>`
      : `<span class="ko-pending">${place ? place + " место" : "Нет заезда"}</span>`;
  const totals = (data) =>
    [1, 2, 3]
      .map(
        (p) =>
          `<span class="ko-medal" data-place="${p}" aria-label="${cup.medals[p]} · ${cup.total(data, p)}">${icon("medal", 17)}${cup.total(data, p)}</span>`,
      )
      .join("");
  const recordButton = (
    p,
  ) => `<button class="ko-medals-link" data-action="koMedals" aria-expanded="false" aria-haspopup="dialog">
      Зачёт трасс<span>${totals(p.data.knockout)}</span>${icon("right", 17)}</button>`;

  // Silhouettes come from the same spline used on the water. Cache just
  // the small vector paths, not a second copy of the course geometry.
  const routes = new Map();
  function silhouette(index) {
    if (routes.has(index)) return routes.get(index);
    const track = SeaRace.createTrack(index);
    const nodes = Array.from({ length: 96 }, (_, i) => track.path((i * track.length) / 96));
    const xs = nodes.map((n) => -n.x),
      zs = nodes.map((n) => -n.z);
    const bounds = (a) => [Math.min(...a), Math.max(...a)];
    const [x0, x1] = bounds(xs),
      [z0, z1] = bounds(zs);
    const scale = Math.min(62 / (x1 - x0), 40 / (z1 - z0));
    const xy = xs.map((x, i) => [
      (36 + (x - (x0 + x1) / 2) * scale).toFixed(1),
      (26 + (zs[i] - (z0 + z1) / 2) * scale).toFixed(1),
    ]);
    const d = "M" + xy.map((pair) => pair.join(" ")).join("L") + "Z";
    const svg = `<svg class="ko-track" viewBox="0 0 72 52" aria-hidden="true">
      <path d="${d}" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linejoin="round"/>
      <circle cx="${xy[0][0]}" cy="${xy[0][1]}" r="3.8" fill="#ffb553" stroke="#092842" stroke-width="1.5"/></svg>`;
    routes.set(index, svg);
    return svg;
  }
  class MedalTable extends SeaRace.WorkshopSheet {
    constructor(app) {
      super(app, "ko-cup", app.panel.querySelector("[data-action=koMedals]"));
      this.cup = app.profile.data.knockout;
      this.remaining = false;
    }
    draw() {
      const data = this.cup;
      const left = tracks.length - cup.total(data, 1);
      const received = data.best.reduce((sum, n) => sum + cup.value(n), 0);
      const cards = tracks
        .filter((t) => !this.remaining || data.best[t.index] !== 1)
        .map((t) => {
          const i = t.index,
            place = data.best[i];
          return `<button data-cmd="route" data-arg="${i}" ${i === data.options.index ? 'aria-current="true"' : ""}>
          ${silhouette(i)}
          <span><b>${t.name}</b>${medal(place)}</span>${icon("right", 16)}</button>`;
        });
      this.el.innerHTML =
        this.header("Зачёт трасс", "На вылет · " + number(received) + " CR за медали") +
        `<div class="ko-tabs" role="group" aria-label="Показать трассы">
         <button data-cmd="all" aria-pressed="${!this.remaining}">Все · ${tracks.length}</button>
         <button data-cmd="pending" aria-pressed="${this.remaining}" ${left ? "" : "disabled"}>Без золота · ${left}</button>
       </div>
       <div class="ko-list">
        <p>${left ? "За золото на всех трассах откроется наклейка «Чемпион». За улучшение медали получишь разницу между наградами." : "Золото на всех трассах! Наклейка «Чемпион» доступна в гараже для любой модели."}</p>
        <div class="ko-prizes">${[1, 2, 3].map((place) => `<div>${medal(place)}<b>${number(cup.value(place))} CR</b></div>`).join("")}</div>
        <div class="ko-tracks">${cards.join("")}</div>
       </div>`;
      this.watch(".ko-list");
    }
    act(command, arg) {
      if (command === "back") return this.back();
      if (command === "route") {
        this.close();
        const i = Number(arg),
          opts = this.cup.options;
        if (i !== opts.index) {
          opts.index = i;
          opts.weather = tracks[i].weather;
          this.app.profile.save();
        }
        this.app.show("knockout");
        this.app.panel.querySelector("[data-option=index]").focus({ preventScroll: true });
        return;
      }
      this.remaining = command === "pending";
      this.draw();
      this.focus("[data-cmd=" + command + "]");
    }
  }

  class Prizes extends SeaRace.WorkshopSheet {
    constructor(app) {
      super(app, "ko-prize-sheet", app.panel.querySelector("[data-action=koPrizes]"));
    }
    draw() {
      const c = this.app.config();
      const p = this.app.profile;
      const payments = racers.map((_, i) => p.knockoutPrize(c, i + 1));
      const first = payments[0];
      const best = first.before;
      const caption =
        best && best <= 3
          ? "На трассе уже есть " +
            cup.medals[best].toLowerCase() +
            ". " +
            (best === 1
              ? "Повторная победа принесёт приз за заезд."
              : "За улучшение медали начисляется разница.")
          : "Медаль за попадание в тройку оплачивается один раз на каждой трассе.";
      const rows = payments.map(
        ({ base, bonus, total }, i) => `<tr>
          <th scope="row"><span class="ko-medal" data-place="${i + 1}">${i + 1}${i < 3 ? icon("medal", 17) : ""}</span></th>
          <td>${number(base)}</td><td>${bonus ? "+" + number(bonus) : "—"}</td><td>${number(total)}</td>
        </tr>`,
      );
      this.el.innerHTML =
        this.header("Призовые", tracks[c.index].name) +
        `<div class="ko-prize-body">
        <p>${SeaRace.profile.difficulties[c.difficulty]} · 5 раундов по ${c.period} с</p>
        <table aria-label="Призовые за место в кредитах">
        <thead><tr><th scope="col">Место</th><th scope="col">Заезд</th><th scope="col">Медаль</th><th scope="col">Итого</th></tr></thead>
        <tbody>${rows.join("")}</tbody>
        </table>
        <p>Все суммы в CR. ${caption}</p>
        ${first.limited ? '<p class="warning">Итог ограничен максимальным балансом.</p>' : ""}
       </div>
       <footer><button class="book-primary" data-cmd="back">К заезду</button></footer>`;
      this.watch(".ko-prize-body");
    }
    act(command) {
      if (command === "back") this.back();
    }
  }

  function clock(t) {
    return Math.floor(t / 60) + ":" + two(t % 60);
  }
  const firstPrize = (p, c) => number(p.knockoutPrize(c, 1).total) + " CR";
  function refreshRules(panel, p, c) {
    // A rules change never replaces the running course preview or moves
    // the scroll position. Update just the selected tab and the figures.
    for (const button of panel.querySelectorAll("[data-action=koPeriod]"))
      button.setAttribute("aria-pressed", Number(button.dataset.value) === c.period);
    text(panel.querySelector(".ko-duration"), clock(c.period * 5));
    text(panel.querySelector(".ko-seconds"), c.period);
    text(panel.querySelector(".ko-quote b"), firstPrize(p, c));
  }
  function settings(p, c) {
    const periods = SeaRace.Knockout.intervals.map(
      (t) =>
        `<button data-action="koPeriod" data-value="${t}" aria-pressed="${c.period === t}">${t} с</button>`,
    );
    const weather = SeaRace.weather.presets[c.forecast?.[0] ?? c.weather];
    return `<div class="location">
      <div>
        <div class="ko-best"><span>Лучший результат</span>${medal(p.data.knockout.best[c.index])}</div>
        <p class="small">${c.forecast ? "Старт · " : ""}${weather.name} · ${String(weather.wind).replace(".", ",")} м/с${c.reverse ? " · Реверс" : ""}</p>
        <p class="small">Круг · <span id="routeLength"></span></p>
        <button class="ko-quote" data-action="koPrizes" aria-expanded="false" aria-haspopup="dialog">
          За победу <b aria-live="polite">${firstPrize(p, c)}</b>${icon("right", 17)}
        </button>
      </div>
      <canvas id="route" width="310" height="236" aria-label="Маршрут"></canvas>
    </div>
    <section class="ko-rules">
     <div><h3>Время раунда</h3><span>5 раундов · <span class="ko-duration">${clock(c.period * 5)}</span></span></div>
     <div class="ko-periods" role="group" aria-label="Время раунда">${periods.join("")}</div>
     <p>Каждые <span class="ko-seconds">${c.period}</span> секунд последний выбывает. В финале останутся двое. Обойди соперника до сигнала.</p>
    </section>`;
  }
  function stats(p) {
    const results = p.data.knockout.finishes;
    return `<h3>На вылет</h3><div class="row"><span>Победы / заезды</span><b>${results[0]} / ${results.reduce((a, b) => a + b, 0)}</b></div>${recordButton(p)}`;
  }
  function pause(s) {
    const k = s.race.knockout;
    const id = s.climate?.ids?.[k.round - 1];
    const sky = id ? " · " + SeaRace.weather.presets[id].name : "";
    return `На вылет · Раунд ${k.round} из 5${sky} · До вылета ${Math.ceil(k.next - s.race.time)} с`;
  }
  function gapText(gap) {
    if (gap === 0) return "0 м";
    if (gap < 0.1) return "< 0,1 м";
    return (gap < 10 ? gap.toFixed(1).replace(".", ",") : number(gap)) + " м";
  }
  function finish(s, credits) {
    const { knockout: k } = s.race;
    const { place, reward, knockout: pay } = s.result;
    const rows = k.rounds
      .map((m) => {
        const id = s.climate?.ids?.[m.number - 1];
        const weather = id ? SeaRace.weather.presets[id].name : "";
        const sky = id
          ? `<span class="ko-sky" data-sky="${id}">${SeaRace.Choices.weatherIcon(id, 17)}${weather}</span>`
          : "";
        const out = m.out === 0 ? "Вы выбыли" : "Выбывает " + racers[m.out];
        const rival = m.safe === 0 ? "вами" : racers[m.safe];
        const title = `Раунд ${m.number}${weather ? " · " + weather : ""}. ${out}. Разрыв с ${rival} · ${gapText(m.gap)}`;
        const pair = `Раунд ${m.number} · ${racers[m.out]} и ${racers[m.safe]} · Разрыв ${gapText(m.gap)}`;
        return `<button data-action="koReplay" data-value="${m.number}" aria-label="Повтор. ${title}" data-hint="${pair}">
       <span class="ko-play">${icon("play", 15)}</span><span>${m.number} · ${clock(m.time)}</span>
       <b>${racers[m.out]}</b><span class="ko-gap">${gapText(m.gap)}</span>${sky}</button>`;
      })
      .join("");
    const rescue = k.rounds.at(-1);
    const gap = rescue.gap < 0.1 ? "меньше 10 см" : gapText(rescue.gap);
    const note =
      place === 1
        ? `Отрыв от ${racers[rescue.out]} · ${gap}`
        : `Раунд ${rescue.number}. До ${racers[rescue.safe]} не хватило ${gap}.`;
    const unlocked = place === 1 && pay.before !== 1 && s.profile.champion;
    const gift = unlocked
      ? `<button type="button" class="champion-layer ko-gift" data-action="champion">
      <canvas width="272" height="136" aria-hidden="true"></canvas>
      <span><b>Наклейка «Чемпион»</b>Золото ${tracks.length}/${tracks.length} · В гараж</span>
      ${icon("right", 18)}</button>`
      : "";
    return `${gift}<div class="ko-award">
       <div>${place <= 3 ? medal(place) : "<span>Выбывание</span>"}<b>${seconds(s.race.time)}</b></div>
       <p>${rescue.gap === 0 ? "При равной дистанции преимущество у игрока." : note}</p>
       <div><span>За заезд</span>${credits(pay.base)}</div>
       ${pay.bonus ? `<div class="ko-extra"><span>За медаль</span>${credits(pay.bonus)}</div>` : ""}
       ${pay.limited ? "<p>Итог ограничен максимальным балансом.</p>" : ""}
       <div><span>Всего</span>${credits(reward)}</div>
    </div>
    <section class="ko-eliminations">
      <div class="ko-columns"><h3>Повторы</h3><span>Выбыл</span><span>Разрыв</span></div>
      ${rows}
    </section>`;
  }
  return { MedalTable, Prizes, settings, refreshRules, recordButton, stats, pause, finish, gapText };
})();
