"use strict";

SeaRace.Panels = (() => {
  const { seconds, number, two, map, byId, paint } = SeaRace.ui;
  const { cups, racers, points, vehicles } = SeaRace.profile;
  const { icon, knockoutView: ko } = SeaRace;
  const actions = (key, label, glyph, primary = false, value = "") =>
    `<button class="action ${primary ? "primary" : ""}" data-action="${key}" data-value="${value}">${glyph ? icon(glyph) : ""}${label}${primary ? icon("next") : ""}</button>`;
  const sub = (key, label, glyph, value = "") =>
    `<button class="text-button" data-action="${key}" data-value="${value}">${icon(glyph, 19)}${label}</button>`;
  const pick = SeaRace.Choices.trigger;
  const check = (key, label, on) =>
    `<label class="row"><span>${label}</span><input type="checkbox" class="switch" data-option="${key}" ${on ? "checked" : ""}></label>`;
  const credits = (amount) => `<span class="credits">${number(amount)} <span>CR</span></span>`;
  // Keep the sign, digits and any ratio in one run, also inside an RTL sentence.
  const quantity = (text) => `<bdi dir="ltr">${text}</bdi>`;
  const signed = (n, plus) => quantity((n < 0 ? "-" : plus ? "+" : "") + number(Math.abs(n)));
  const bonusCredits = (amount) => quantity("+" + number(amount) + " CR");
  function pointsLabel(value, bonus = false) {
    const form = SeaRace.i18n.plural(value);
    const key = form === "one" ? "{score} очко" : form === "few" ? "{score} очка" : "{score} очков";
    return SeaRace.i18n.fill(key, { score: signed(value, bonus) });
  }
  function stuntResult({ stats }) {
    if (!stats?.trickAttempts) return "";
    const combo = stats.bestCombo > 1 ? ` · Комбо ${quantity("×" + stats.bestCombo)}` : "";
    return `<p class="build-caption">Трюки · ${pointsLabel(stats.trickPoints)}${combo}</p>`;
  }
  function board(rows, config, order = false) {
    return `<ol class="board">${rows
      .map((entry, i) => {
        const id = order ? entry : entry.id;
        const place = order ? points[i] : entry.score;
        return `<li class="${id ? "" : "me"}"><small>${i + 1}</small><i style="background:${paint(id, config)}"></i><b>${racers[id]}</b><span>${quantity((order ? "+" : "") + place)}</span></li>`;
      })
      .join("")}</ol>`;
  }
  function frame(title, body, subheading = "", buttons = "", type = "") {
    return `<div class="sheet ${type}"><header><button class="tool" aria-label="Назад" data-action="back">${icon("back")}</button>
      <div>${subheading ? `<div class="eyebrow">${subheading}</div>` : ""}<h2 id="heading">${title}</h2></div>
      </header>
      <div class="sheet-main">${body}</div>
      ${buttons ? `<footer>${buttons}</footer>` : ""}</div>`;
  }
  const storageWarning = (p) => p.temporary
    ? SeaRace.profile.temporaryNotice
    : "Хранилище недоступно. Изменения действуют до перезагрузки или закрытия страницы.";
  function notice(p, live = false) {
    if (p.persistent && !live) return "";
    return `<p class="warning" data-storage${p.persistent ? " hidden" : ""}>${storageWarning(p)}</p>`;
  }
  const knockoutStatus = (p) => (p.persistent ? "Шесть гонщиков" : "Без сохранения");
  const stat = (label, value) =>
    `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`;
  const statGrid = (items) =>
    `<div class="stat-grid">${items.map(([a, b]) => stat(a, b)).join("")}</div>`;
  const level = (p) => pick("difficulty", p.settings.difficulty);
  function details(config, profile) {
    const tr = SeaRace.tracks[config.index];
    const hydro=config.mode==="demo"&&SeaRace.waveLab.isHydro(config.waveCourse);
    const front=hydro&&[0,38,40].includes(+config.waveCourse-SeaRace.waveLab.circuit);
    const w = SeaRace.weather.presets[front?"fog":config.weather];
    const conditions = SeaRace.forecast.variable(config)
      ? ["clear", "rain", "storm", "clear"].map(id =>
        `<i data-sky="${id}" role="img" aria-label="${SeaRace.weather.presets[id].name}">${SeaRace.Choices.weatherIcon(id, 17)}</i>`
      ).join(' <span class="sky-arrow" aria-hidden="true">→</span> ')
      : `${w.name} · ${SeaRace.i18n.decimal(w.wind)} м/с`;
    const career = config.mode === "career";
    return `<div class="location course-chart">
      <div><span class="eyebrow">${hydro ? "Полигон · 40 зон" : career
        ? quantity(two(config.index + 1) + " / " + SeaRace.tracks.length) : cups[tr.cup]}</span>
      ${hydro ? "<h3>Гидрополигон</h3>" : career ? `<h3>${SeaRace.atlas.name(tr)}</h3>`
        : `<h3>${SeaRace.forecast.variable(config) ? "" : SeaRace.Choices.weatherIcon(config.weather,18)} ${conditions}${config.reverse ? " · Реверс" : ""}</h3>`}
      ${hydro || career ? `<p class="small">${conditions}${config.reverse ? " · Реверс" : ""}</p>` : ""}
      <p class="small route-distance">${config.sprint ? SeaRace.VenueUI.sprintTitle?.(config)??"Спринт A–B" : "Круг"} · <b id="routeLength"></b></p>
      ${config.laps > 1 ? `<p class="small route-distance">${config.laps} ${config.laps > 4 ? "кругов" : "круга"} · <b id="raceDistance"></b></p>` : ""}</div>
      <canvas id="route" width="310" height="236" aria-label="Маршрут"></canvas></div>${SeaRace.VenueUI.card(config,profile)}`;
  }
  function experiment(c) {
    const n=+c.waveCourse-SeaRace.waveLab.circuit;
    if(n===0)return "Проедь все 40 зон за круг. На прямой после второго поворота разгоняйся, затем держи курс на девять трамплинов.";
    if(n===16||n===17||n===18)return "Следи за осадкой и плавучестью с начала обратного отсчёта. Дай корпусу выровняться без газа.";
    if(n===19)return "После сигнала гидроцикл упадёт в воду с высоты 2,3 м. Сравни силу удара и время восстановления.";
    if(n===27)return "Старт с хода. Отпусти газ и проследи за переходом от глиссирования к плаванию.";
    if(n>=29&&n<=37)return "Для контрольного прыжка держи полный газ от старта без турбо. Скорость и модель меняют место посадки.";
    if(n===38)return "Каждые восемь секунд погода меняется от тумана до шторма и обратно.";
    if(n===40)return "Пять соперников, смена погоды, течение и пересекающиеся следы. Следи за временем расчёта физики.";
    return "На стартовой прямой работает выбранная зона. Остальной круг можно использовать для сравнения.";
  }
  function equipment(p) {
    return `<button class="row vehicle" data-action="garage">${icon("garage", 21)}
      <b>${vehicles[p.settings.vehicle].name}</b>${credits(p.balance)}${icon("right", 18)}</button>`;
  }
  function prizes(p, c) {
    const first = p.racePrize(c, 1);
    const limit = first.limited ? '<p class="warning">Итог ограничен максимальным балансом.</p>' : "";
    if (c.mode === "trial")
      return `<div class="row trial-prize"><span>Призовые</span>${credits(first.reward)}</div>${limit}`;
    const places = racers.map((_, i) => {
      const { reward } = i ? p.racePrize(c, i + 1) : first;
      const amount = number(reward);
      return `<li aria-label="${i + 1} место · ${amount} CR"><span>${i + 1}</span><bdi dir="ltr">${amount}</bdi></li>`;
    });
    const included = first.earned.map(g => `${g.title} ${bonusCredits(g.reward)}`);
    if (first.rebate) included.push(`Возврат ${bonusCredits(first.rebate)}`);
    const note = included.length ? `<p class="small">Уже учтено · ${included.join(" · ")}</p>` : "";
    return `<section class="race-prizes">
      <h3>${icon("trophy", 17)}Призовые за место <bdi dir="ltr">CR</bdi></h3>
      <ol aria-label="Призовые за место в кредитах">${places.join("")}</ol>
      ${limit || note}
    </section>`;
  }
  function tasks(p, c, session) {
    if (c.mode === "trial" || c.mode === "demo" || c.mode === "knockout") return "";
    const goals = SeaRace.challenges.goals[c.index];
    const awards = p.data.medals;
    const count = goals.filter((g) => awards.includes(g.id)).length;
    const earned = session?.result?.earned;
    const label = earned?.length
      ? "Задание трассы · " + bonusCredits(session.result.skillReward)
      : "Задание трассы";
    const rows = goals.map((g) => {
      const done = awards.includes(g.id);
      const value = session?.stats[g.key];
      const read =
        value === undefined || done || g.key === "clean"
          ? g.title
          : g.label + " · " + quantity(
              SeaRace.i18n.decimal(Math.min(g.target, Math.floor(value * 10) / 10)) + "/" + SeaRace.i18n.decimal(g.target)
            ) + g.unit;
      return `<li class="row ${done ? "done" : ""}"><b>${read}</b>${done ? icon("check", 17) : credits(g.reward)}</li>`;
    });
    return `<section class="tasks"><button class="row" data-action="tasks" aria-expanded="false">
      ${icon("trophy", 17)}<b>${label}</b><bdi dir="ltr">${count} / ${goals.length}</bdi>${icon("down", 15)}
      </button><div hidden><ul>${rows.join("")}</ul><p class="small">На каждой трассе одно задание. Награду можно получить один раз на финише.</p></div></section>`;
  }

  class Panels {
    constructor(app) {
      this.app = app;
      this.panel = byId("panel");
      this.p = app.profile;
      this.pager = new SeaRace.SheetScroll(app);
      this.pager.el = this.panel;
    }
    render(screen, settingsTab) {
      const showcase = ["single", "trial", "career", "result", "demo", "knockout"].includes(screen);
      this.panel.className = screen === "pause" ? "pause-panel" : showcase ? "showcase" : "centered";
      this.panel.innerHTML = this[screen]();
      if (["settings", "updates", "help"].includes(screen)) this.panel.classList.add("fullscreen-panel");
      if (screen === "settings") SeaRace.Settings.bind(this.panel, settingsTab);
      if (screen === "apk") SeaRace.apk.bind(this.panel);
      // Localize before measuring the sheet.
      SeaRace.i18n.refresh(this.panel);
      const gift = this.panel.querySelector(".ko-gift canvas");
      if (gift)
        gift.getContext("2d").drawImage(SeaRace.livery.champion(), 0, 0, gift.width, gift.height);
      const sheet = this.panel.querySelector(".sheet");
      if (screen === "pause") sheet.focus({ preventScroll: true });
      if (["updates", "stats", "help"].includes(screen) || sheet?.matches(".ko-setup, .ko-result")) {
        sheet.classList.add("paged");
        sheet
          .querySelector("header")
          .insertAdjacentHTML(
            "beforeend",
            '<button class="sheet-next" data-action="sheetPage" hidden></button>',
          );
        this.pager.watch(".sheet-main");
        if (screen === "updates") this.bindUpdateDays(sheet);
      }
      this.panel.querySelectorAll('input[type="range"]').forEach(SeaRace.Choices.range);
      this.drawRoute();
    }
    drawRoute() {
      const route = byId("route");
      if (!route || !this.app.preview) return;
      const tr = this.app.preview.track;
      map(tr, route, this.p)();
      byId("routeLength").textContent = number(tr.finishDistance ?? tr.length) + " м";
      const total = byId("raceDistance");
      if (total) total.textContent = number(this.app.preview.race.finishDistance) + " м";
    }
    career() {
      const p = this.p,
        { season, results } = p.data;
      if (p.completed) return this.season();
      const index = results.length,
        cup = p.currentCup;
      const { start, end } = SeaRace.calendar[cup];
      const stages = SeaRace.tracks.slice(start, end);
      const tabs = cups
        .map(
          (name, i) =>
            `<span class="${i === cup ? "active" : i < cup ? "done" : ""}">${i < cup ? icon("check", 13) : two(i + 1)}<b>${name}</b></span>`,
        )
        .join("");
      const rows = stages
        .map((s, i) => {
          const result = results[s.index],
            active = index === s.index;
          return `<li class="row ${active ? "current" : ""}"><small>${two(i + 1)}</small>${SeaRace.atlas.name(s)}
          ${result ? `<span>${result.order.indexOf(0) + 1} место</span>` : active ? icon("flag", 19) : icon("lock", 17)}</li>`;
        })
        .join("");
      const stage = this.app.preview.config;
      const body = `<div class="cup-tabs">${tabs}</div>${details(stage,p)}${level(p)}${prizes(p, stage)}
       ${check("careerCycle", "Переменная погода", p.settings.careerCycle)}<ol class="stages">${rows}</ol>
       ${tasks(p, stage)}${equipment(p)}${notice(p)}`;
      return frame(
        cups[cup],
        body,
        `Сезон ${season} · Кубок ${cup + 1} из ${cups.length}`,
        actions("launch", "На старт", "flag", true) + sub("standings", "Таблица сезона", "stats"),
      );
    }
    season() {
      const p = this.p;
      const place = p.scores.findIndex((row) => row.id === 0) + 1;
      return frame(
        `${place} место в сезоне`,
        board(p.scores, p.configure({})) +
          `<p>В следующем сезоне все ${SeaRace.tracks.length} трасс меняют направление и погоду. Гараж и рекорды сохраняются.</p>`,
        `Сезон ${p.data.season} завершён`,
        actions("season", "Новый сезон", "trophy", true) + sub("home", "В меню", "back"),
      );
    }
    standings() {
      const p = this.p;
      const cup = this.app.boardCup;
      const scores = cup === -1 ? p.scores : p.cupScores(cup);
      const nav = `<div class="pager cup-picker">${[-1, ...cups.keys()].map((i) =>
        `<button class="${cup === i ? "picked" : ""}" data-action="cup" data-value="${i}"
          aria-pressed="${cup === i}" aria-label="${i === -1 ? "Сезон" : two(i + 1) + " · " + cups[i]}">${i === -1 ? "Сезон" : two(i + 1)}</button>`
      ).join("")}</div>`;
      const { start, end } = SeaRace.calendar[cup] ?? { start: 0, end: SeaRace.tracks.length };
      const history = p.data.results.slice(start, end).map(
        (r, i) => {
          const track = SeaRace.tracks[start + i];
          return `<li class="row">${SeaRace.atlas.name(track,true)}${seconds(r.time)} · ${r.order.indexOf(0) + 1} место</li>`;
        },
      );
      return frame(
        cup === -1 ? "Общий зачёт" : cups[cup],
        nav +
          board(scores, p.configure({})) +
          `<p class="small">За места с первого по шестое начисляются 15, 12, 10, 8, 6 и 4 очка.</p>` +
          (history.length ? `<ol class="stages">${history.join("")}</ol>` : ""),
        `Сезон ${p.data.season} · ${p.data.results.length} из ${SeaRace.tracks.length}`,
        actions("back", "Продолжить", "next", true),
      );
    }
    refreshKnockout() {
      const c = this.app.preview.config;
      c.period = this.p.data.knockout.options.period;
      ko.refreshRules(this.panel, this.p, c);
      this.drawRoute();
      const warning = this.panel.querySelector(".ko-setup .warning");
      if (warning.hidden !== this.p.persistent) {
        warning.hidden = this.p.persistent;
        if (!this.p.persistent) SeaRace.ui.text(warning, storageWarning(this.p));
        SeaRace.ui.text(this.panel.querySelector(".ko-status"), knockoutStatus(this.p));
      }
      this.pager.refresh();
      this.app.align();
    }
    knockout() {
      return this.setup(false);
    }
    single() {
      return this.setup(false);
    }
    demo() {
      return this.setup(true);
    }
    archive() {
      const list=this.app.archiveRows=this.app.library.archive();
      const items=list.map(({config:c,legacy,playable,time},i)=>{
        const title=SeaRace.tracks[c.index] ? SeaRace.atlas.inline(SeaRace.tracks[c.index]) : "№ "+two(c.index+1);
        const vehicle=vehicles[c.vehicle]?.name ?? "№ "+two(c.vehicle+1);
        const race=c.sprint ? SeaRace.VenueUI.sprintTitle(c) : "Круг";
        const detail=!playable?"Несовместимый повтор можно сохранить в файл.":
          legacy?"Эту запись можно открыть на прежней трассе.":"";
        return '<article class="stored-run"><div class="row"><b>'+title+
          (c.reverse?" · Реверс":"")+'</b><strong>'+(time?seconds(time):"")+'</strong></div>'+
          '<p class="small">'+vehicle+' · '+race+'</p>'+
          (detail?'<p class="small">'+detail+'</p>':"")+
          '<div class="link-row">'+(playable?sub("playSaved","Воспроизвести","play",i):"")+
          sub("exportSaved","Экспорт повтора","download",i)+'</div></article>';
      });
      return frame("Архив заездов",items.join(""),"На время",sub("trial","Назад к заездам","back"));
    }
    trial() {
      return this.setup(true);
    }
    setup(trial) {
      const p = this.p,
        c = this.app.preview.config;
      const record = c.mode === "knockout" ? null : p.record(c);
      const selector = `<div class="pager route-picker"><button data-action="track" data-value="-1" aria-label="Предыдущая трасса">${icon("left")}</button>
        ${pick("index", c.index)}
        <button data-action="track" data-value="1" aria-label="Следующая трасса">${icon("right")}</button></div>`;
      if (c.mode === "knockout") {
        const body =
          selector +
          SeaRace.VenueUI.card(c,p) +
          level(p) +
          ko.settings(p, c) +
          SeaRace.ForecastSheet.trigger(c) +
          check("reverse", "Обратный маршрут", c.reverse) +
          equipment(p) +
          notice(p, true);
        return frame(
          "На вылет",
          body,
          `<span class="ko-status" role="status">${knockoutStatus(p)}</span>`,
          actions("launch", "На старт", "flag", true) + ko.recordButton(p),
          "ko-setup",
        );
      }
      const hydro=c.mode==="demo"&&SeaRace.waveLab.isHydro(c.waveCourse);
      const course =
        selector +
        details(c,p) +
        (hydro ? "" : level(p)) +
        (c.mode === "single" && !c.sprint ? pick("laps", c.laps) : "") +
        (c.mode === "demo" ? "" : prizes(p, c)) +
        (hydro&&[0,38,40].includes(+c.waveCourse-SeaRace.waveLab.circuit)
          ? '<p class="small">Переменная погода · интервал 8 с</p>' : pick("weather", SeaRace.forecast.variable(c) ? "dynamic" : c.weather)) +
        check("reverse", "Обратный маршрут", c.reverse);
      if (c.mode === "demo") {
        const prev = this.app.drives.get(c);
        const spec = SeaRace.fleet.spec(c.vehicle, c.tuning);
        const compare = prev
          ? `<p class="build-caption">Прошлый тест · ${SeaRace.DriveReview.nameOf(prev)} · ${seconds(prev.time)}</p>`
          : "";
        const build = c.build ? `Сборка «<bdi translate="no">${c.build}</bdi>». ` : "";
        const info = `<p class="small build-caption">${build}Бесплатный круг с замерами по секторам. Без покупок и призовых.</p>`;
        return frame(
          "Тест-драйв",
          pick("waveCourse",c.waveCourse || "0") +
          (hydro ? '<p class="small">'+experiment(c)+'</p>'+check("waveDebug","Телеметрия и JSON (Y)",p.settings.waveDebug)
            : +c.waveCourse ?  '<p class="small">'+
            (+c.waveCourse===SeaRace.waveLab.firstHeight+SeaRace.waveLab.heights.length
              ?"За круг высота волн вырастет от 0 до 5 м.":"Тестовый участок на стартовой прямой.")+
            " Графики открываются клавишей Y или в настройках.</p>"
            : pick("waveProfile",c.waveProfile || "weather")) + course + compare + info,
          vehicles[c.vehicle].name + " · " + number(spec.power) + " л. с.",
          actions("launch", "На старт", "flag", true),
        );
      }
      const body =
        course +
        (trial ? check("ghost", "Призрак рекорда", p.settings.ghost) : "") +
        (trial && this.app.library.hasEntries() ? sub("archive","Архив заездов","replay") : "") +
        tasks(p, c) +
        equipment(p) +
        `<p class="small">${record ? "Личный рекорд · " + seconds(record) : c.sprint ? SeaRace.VenueUI.sprintTitle?.(c)??"Спринт A–B" : trial ? "Один круг без соперников. Побей своё лучшее время." : "Бирюзовые ворота пополняют турбо. Награды за задания входят в призовые."}</p>` +
        notice(p);
      return frame(
        trial ? "На время" : "Быстрая гонка",
        body,
        "Свободный заезд",
        actions("launch", "На старт", "flag", true),
      );
    }

    driveResult(s) {
      const { result: r, previous: prev } = s;
      const stats = statGrid([
        ["Время круга", seconds(r.time)],
        ["Макс. скорость", number(r.speed) + " км/ч"],
        ["0–80 км/ч", r.split ? seconds(r.split) : "—"],
        ["В заносе", SeaRace.i18n.decimal(r.drift, 1) + " с"],
      ]);
      let note =
        "<p>Смени сборку и пройди ту же трассу. Результаты можно сравнить до закрытия игры.</p>";
      if (prev) {
        const end = SeaRace.DriveTrace.intervals;
        const lapDiff = Math.abs(r.trace.hundredths(end) - prev.trace.hundredths(end)) / 100,
          speed = Math.round(r.speed) - Math.round(prev.speed);
        const title =
          lapDiff < 0.01
            ? "То же время"
            : SeaRace.i18n.fill(r.time < prev.time ? "Быстрее на {time} с" : "Медленнее на {time} с", {
                time: SeaRace.i18n.decimal(lapDiff, 2),
              });
        note = `<div class="summary"><p>${title}</p><p class="build-caption">Прошлый тест · ${SeaRace.DriveReview.nameOf(prev)} · ${seconds(prev.time)}</p>
        <p>Разница в скорости · ${signed(speed, speed > 0)} км/ч</p></div>`;
      }
      return frame(
        vehicles[r.vehicle].name,
        (r.build ? `<p class="build-caption">Сборка «<bdi translate="no">${r.build}</bdi>»</p>` : "") +
          stats + stuntResult(s) +
          SeaRace.DriveReview.trigger(s) +
          note +
          "<p class='small'>Пробный круг. Баланс и прогресс сохранены.</p>",
        "Тест-драйв · " + SeaRace.atlas.inline(s.track) + SeaRace.Choices.difficultyLabel(s),
        actions("bench", "В гараж", "garage", true) +
          `<div class="link-row">${sub("restart", "Ещё круг", "replay")}${sub("reel", "Повтор", "camera")}</div>`,
        "drive-result",
      );
    }

    result() {
      const s = this.app.session,
        p = this.p,
        { config: c, result: r } = s;
      if (s.demo) return this.driveResult(s);
      const difficulty = SeaRace.Choices.difficultyLabel(s);
      if (!r)
        return frame(
          "Гонка завершена",
          "<p>Этот этап уже учтён.</p>",
          difficulty,
          actions("home", "В меню", "back", true),
        );
      if (r.knockout) {
        const main = actions("restart", "Ещё заезд", "replay", true);
        return frame(
          r.place === 1 ? "Победа!" : r.place + " место",
          ko.finish(s, credits) + stuntResult(s) + ko.recordButton(p) + equipment(p) + notice(p),
          '<span class="ko-prefix">На вылет · </span>' + SeaRace.atlas.inline(s.track) + difficulty,
          main +
            `<div class="link-row">${sub("knockout", "Трасса", "pin")}${sub("reel", "Повтор", "camera")}${sub("home", "В меню", "back")}</div>`,
          "ko-result",
        );
      }
      const career = c.mode === "career",
        trial = c.mode === "trial";
      const label = trial
        ? r.best
          ? "Новый рекорд"
          : "Финиш"
        : r.place === 1
          ? "Победа!"
          : r.place + " место";
      let body = statGrid([
        ["Время", seconds(r.time)],
        ["Призовые", credits(r.reward)],
        c.sprint ? [SeaRace.VenueUI.sprintTitle?.(c)??"Спринт A–B", number(s.track.finishDistance) + " м"] : ["Лучший круг", seconds(Math.min(...s.laps))],
        ["Макс. скорость", number(s.stats.topSpeed) + " км/ч"],
      ]);
      body += stuntResult(s) + tasks(p, c, s);
      if (career) {
        const lines =
          `<p>${pointsLabel(r.points, true)} · ${r.totalPlace} место в сезоне</p>` +
          (r.cupFinished
            ? `<p>Кубок «${cups[SeaRace.tracks[c.index].cup]}» · ${r.cupPlace} место</p>`
            : "") +
          (r.unlock
            ? `<p>${r.rebate ? `Возврат ${number(r.rebate)} CR за` : "Скидка 20% на"} стиль «${r.unlock.name}»</p>`
            : "");
        body += `<div class="summary">${lines}</div>` + board(r.order, c, true);
      } else if (!trial) {
        body += `<ol class="board">${s.race
          .order()
          .map(
            (b, i) =>
              `<li class="${b.id ? "" : "me"}"><small>${i + 1}</small><i style="background:${paint(b.id, c)}"></i><b>${b.id ? b.name : "Вы"}</b><span>${b.finishTime ? seconds(b.finishTime) : quantity("−" + number(s.race.finishDistance - (b.returnAt ?? b.progress))) + " м"}</span></li>`,
          )
          .join("")}</ol>`;
      } else {
        const hint = r.previous
          ? `Предыдущий рекорд · ${seconds(r.previous)}`
          : "Первый результат в этой конфигурации";
        let next = c.sprint ? "Повтори спринт, чтобы увидеть призрак лучшего заезда." : "Повтори заезд с теми же настройками, чтобы увидеть призрак лучшего круга.";
        if (!p.settings.ghost) next = "Призрак выключен в настройках.";
        else if (r.best && !s.recording.complete(s.race.time)) {
          const limit = s.recording.limitSeconds;
          if (s.race.time > limit && limit === 600)
            next = "Призрак записывается для заездов до десяти минут.";
          else if (s.race.time > limit && limit === 300)
            next = "Призрак записывается для кругов длиной до пяти минут.";
          else next = "Призрак не сохранён. Запись заезда неполная.";
        }
        else if (r.best && !s.ghostStored) next = "Призрак доступен только в текущей сессии.";
        else if (!r.best && !s.bestTape)
          next = c.sprint ? "Для этого спринта нет записи. Установи новый рекорд." : "Записи этого круга нет. Установи новый рекорд, чтобы записать призрак.";
        body += `<p>${hint}</p><p class="small">${next}</p>`;
      }
      body += equipment(p) + notice(p);
      const main = career
        ? actions("career", r.seasonFinished ? "Итоги сезона" : "Следующий этап", "trophy", true)
        : actions("restart", "Повторить заезд", "replay", true);
      return frame(
        label,
        body,
        `${SeaRace.atlas.inline(s.track)} · ${SeaRace.forecast.variable(c) ? "Переменная погода" : SeaRace.weather.presets[c.weather].name}${difficulty}`,
        main +
          `<div class="link-row">${career ? sub("standings", "Зачёт", "stats") : sub(c.mode, "Маршрут", "pin")}${sub("reel", "Повтор", "camera")}${sub("home", "В меню", "back")}</div>`,
      );
    }

    pause() {
      const s = this.app.session;
      return SeaRace.pauseView.render(s, tasks(this.p, s.config, s), this.app.offerLite);
    }
    settings() {
      return SeaRace.Settings.render(this.app, check, pick, notice(this.p));
    }
    help() {
      const keys = [
        ["Газ", "W / ↑", "RT"],
        ["Тормоз и задний ход", "S / ↓", "LT"],
        ["Руль", "A D / ← →", "Стик"],
        ["Прыжок", "Пробел", "A"],
        ["Турбо", "Shift", "RB"],
        ["Толчок рукой", "E", "LB"],
        ["Удар ногой", "Z", "R3"],
        ["Трюки в воздухе", "1–9", ""],
        ["Вернуться", "X / Q", "X"],
        ["Камера", "C", "Y"],
        ["Визор", "H", ""],
        ["Модуляр", "J", "Пауза"],
        ["Рестарт", "R", "View"],
        ["Пауза", "Esc / P", "Start"],
        ["Повтор и фото", "V", ""],
        ["Звук", "M", ""],
        ["Полный экран", "F", ""],
        ["Скорость и графики", "K", ""],
        ["Телеметрия разгона", "G", ""],
        ["Торможение и телеметрия", "T", ""],
        ["Руль и повороты", "U", ""],
        ["Инерция и силы", "I", ""],
        ["Волны и плавучесть", "Y", ""],
        ["Центр масс", "B", ""],
      ];
      const rows = keys
        .map(
          ([label, key, pad]) =>
            `<li class="row" role="row"><b role="rowheader">${label}</b><kbd role="cell">${key}</kbd><span role="cell">${pad}</span></li>`,
        )
        .join("");
      const tips = `<div class="help-tips">
        <div class="touch-help">
          <h3>Управление двумя пальцами</h3>
          <p>Слева — руль, справа — газ и тормоз. Над ними — прыжок и турбо с индикатором заряда.</p>
          <p>Нажми на газ для полного разгона. Чтобы уменьшить тягу, потяни палец вниз. Верни его вверх, чтобы прибавить газ.</p>
          <p>Для мягкого торможения потяни палец вниз от тормоза. При одновременном нажатии газа и тормоза действует тормоз.</p>
          <p>Веди палец между стрелками, чтобы менять направление. Проведи с газа на молнию и удерживай для турбо. Газ останется нажатым.</p>
        </div>
        <h3>Борьба на воде</h3>
        <p>Поравняйся с соперником. Стрелка укажет сторону. На телефоне нажми ладонь или ботинок. Рука сбивает с курса. На скорости удар ногой, толчок на турбо или два толчка подряд могут выбить соперника из седла.</p>
        <h3>В гонке</h3>
        <p>Держи газ и проходи между оранжевыми буями. Начинай поворот до стрелки. Чтобы сорвать корму, поверни и коротко нажми тормоз. Выравнивай курс встречным рулём.</p>
        <p>Под тягой водомёт быстрее разворачивает нос. После остановки отпусти тормоз и нажми снова, чтобы сдать назад. Угол заноса показан над спидометром.</p>
        <p>На трамплин заходи прямо. В полёте струя не толкает корпус. Перед касанием выровняй нос по направлению движения, чтобы сохранить скорость.</p>
        <p>В полёте газ поднимает нос, тормоз опускает его, руль меняет крен и курс. «Стабилизация» в настройках меняет силу помощи. Для ручной проверки развесовки включи «Центр масс» и выбери показания.</p>
        <h3>Трюки</h3>
        <p>В полёте удерживай 1 для сальто вперёд, 2 для сальто назад, 3 для бочки. Клавиши 4, 5 и 6 задают поворот на 180°, 360° и 720°. Чем больше оборотов, тем выше нужен прыжок.</p>
        <p>На телефоне веди палец от прыжка вверх для сальто вперёд, по диагонали вправо вверх для сальто назад или влево вверх для бочки. Потяни влево до отметки 180°, 360° или 720° и удерживай.</p>
        <p>7 — Superman, 8 — No Hands, 9 — One Hand. Веди палец от прыжка влево вниз или зажми позу над рулём вторым пальцем. Для комбо добавь позу к вращению или удерживай две цифры вращения. Гидроцикл выполнит обороты по очереди.</p>
        <p>Подсвеченные цифры показывают, что ещё успеешь начать. Удерживай команду до галочки. Газ ускоряет вращение, тормоз замедляет. После отпускания корпус крутится по инерции. Пилот сам возвращает руки и ноги перед водой.</p>
        <p>Выровняй корпус по волне и курсу. После 180° заходи кормой вперёд. Чистая посадка даёт очки и 8% турбо, каждый следующий трюк в комбо добавляет 4% до 24%. За незавершённый трюк теряешь 100 очков и 8% турбо. Поздняя команда без старта не штрафуется.</p>
        <h3>Трасса</h3>
        <p>Занос заряжает турбо. На прямой удерживай газ вместе с ускорителем. Для прыжка разгонись до 19 км/ч.</p>
        <p>За оранжевыми буями есть ещё 30 м воды с каждой стороны. Вернись по стрелке или нажми «На трассу». Круг засчитывается под аркой. Если срезать поворот далеко изнутри, вернись к отмеченной точке.</p>
        <p>Проходи между бирюзовыми стойками с молнией, чтобы пополнить турбо на 27%. Чистый круг засчитывается без контактов, выезда за буи и возврата на трассу. В заезде на время ворот нет. Трюки пополняют турбо во всех режимах.</p>
        <p>Стрелка под мини-картой показывает, куда дует ветер. При порыве она становится золотой. Голубая стрелка показывает сильное течение. Оно сносит гидроцикл даже без газа.</p>
        <h3>Повтор и фото</h3>
        <p>Нажми V, чтобы остановиться и посмотреть последние 20 секунд. Вращай камеру мышью или пальцем. «Снимок» сохраняет PNG без интерфейса.</p>
      </div>
      <div class="help-tips">
        <h3>На вылет</h3>
        <p>В гонке «На вылет» последний выбывает по сигналу таймера. Если ты на последнем месте, обгони отмеченного соперника. «Запас» показывает расстояние до последнего. Для победы продержись пять раундов.</p>
        <p>В таблице повторов видны выбывший гонщик и разрыв между двумя последними на момент сигнала. Нажми на строку раунда, чтобы увидеть его последние пять секунд. Выбери камеру по имени гонщика. Кнопка с текущим отрывом остановит запись на последней смене мест двух последних гонщиков. Если они не менялись местами, увидишь момент с наименьшим разрывом.</p>
        <h3>Гараж</h3>
        <p>В тюнинге открой «Сборки». Сохрани примерку под своим названием или сравни её с установленными деталями. За примерку и тест-драйв кредиты не списываются.</p>
        <p>В «Наклейках» выбери слой и нажми «Разместить на корпусе». Двигай рисунок одним пальцем, меняй размер и угол двумя. Стрелки на клавиатуре и колесо мыши тоже работают. Для сохранения нажми «Готово», затем «Применить».</p>
        <p>После тест-драйва выбери «Разбор круга» и проведи по графику скорости. Чтобы сравнить два заезда, повтори тест на том же маршруте с прежними погодой и сложностью.</p>
      </div>`;
      const commands = `<div class="help-keys">
        <div role="table" aria-labelledby="heading">
          <div class="row keyhead" role="row">
            <b role="columnheader">Действие</b>
            <span role="columnheader">Клавиши</span>
            <span role="columnheader">Геймпад</span>
          </div>
          <ul class="controls" role="rowgroup">${rows}</ul>
        </div>
        <p class="small">На сенсорном экране используй кнопки по краям. За пределами трассы появится кнопка возврата.</p>
      </div>`;
      return frame(
        "Управление",
        `<div class="help-grid">${tips}${commands}</div>
        ${actions("back", "Понятно", "check", true)}`,
        "Школа пилота",
        "",
        "help",
      );
    }
    apk() {
      return SeaRace.apk.sheet(frame, actions);
    }
    stats() {
      const p = this.p,
        { stats: s, season } = p.data;
      const grid = statGrid([
        ["Финиши", s.races],
        ["Победы", s.wins],
        ["Подиумы", s.podiums],
        ["Кубки", s.cups],
        ["Чемпионства", s.championships],
        ["Дистанция", SeaRace.i18n.decimal(s.meters / 1000, 1) + " км"],
        ["В заносе", number(s.drift) + " с"],
        ["Прыжки", s.jumps],
        ["Макс. скорость", number(s.topSpeed) + " км/ч"],
        ["Коллекция", quantity(Object.keys(p.data.garage).length + " / " + vehicles.length)],
      ]);
      return frame(
        "Статистика",
        grid +
          `<div class="row">Выполнено заданий<b><bdi dir="ltr">${p.data.medals.length} / ${SeaRace.challenges.all.length}</bdi></b></div><div class="row">На счету${credits(p.balance)}</div>${ko.stats(p)}${notice(p)}`,
        `Сезон ${season}`,
        sub("standings", "Зачёт сезона", "trophy"),
      );
    }
    async offerWebUpdate(first) {
      const { MainMenu } = SeaRace;
      if (SeaRace.apk.installed) {
        const check = document.createElement("button");
        check.className = "refresh-site";
        check.innerHTML = `${icon("updates", 20)}<span>Проверить обновления</span>`;
        first.prepend(check);
        SeaRace.i18n.refresh(check);
        check.addEventListener("click", SeaRace.apk.check);
        return;
      }
      // Show a known update immediately. Otherwise the player is asking
      // for fresh information even if a photo was fetched a moment ago.
      const request = MainMenu.siteVersion > SeaRace.version
        ? MainMenu.siteVersion
        : MainMenu.checkRelease(true);
      if (!request) return; // Local file or a host without version headers.
      const row = document.createElement("div");
      row.className = "web-release";
      row.innerHTML = `<span role="status"></span>
        <button type="button">${icon("replay", 18)}<span></span><bdi dir="ltr"></bdi></button>`;
      const status = row.firstElementChild;
      const button = row.lastElementChild;
      const label = button.querySelector("span");
      const number = button.querySelector("bdi");
      let canReload = false;
      const show = (version, retryUpdate = false) => {
        const pending = version === undefined;
        const available = version > SeaRace.version;
        canReload = available || (retryUpdate && version === null);
        row.dataset.state = pending ? "pending" : !version ? "error" : available ? "available" : "current";
        button.disabled = pending;
        button.className = canReload ? "refresh-site" : "check-site";
        status.textContent = SeaRace.i18n.t(pending ? "Проверяем обновления…"
          : !version ? "Не удалось проверить обновления. Попробуем позже."
          : available ? "Доступно обновление" : "Установлена последняя версия");
        label.textContent = SeaRace.i18n.t(available ? "Обновить игру"
          : version === null ? "Повторить" : "Проверить обновления");
        number.hidden = !available;
        number.textContent = available ? version : "";
      };
      first.prepend(row);
      show();
      const version = await request;
      if (!row.isConnected) return;
      show(version);
      button.addEventListener("click", async () => {
        // A manual check may reveal a release, but only an explicit update
        // can reload the game. Keep temporary profiles and hidden tabs safe.
        const install = canReload;
        if (install && !this.p.persistent) return this.app.notify(storageWarning(this.p));
        show();
        const current = await MainMenu.checkRelease(true);
        if (!row.isConnected) return;
        show(current, install);
        if (!install || !(current > SeaRace.version) || document.hidden || this.app.screen !== "updates") return;
        if (!this.p.persistent) return this.app.notify(storageWarning(this.p));
        location.reload();
      });
    }
    bindUpdateDays(sheet) {
      const list = sheet.querySelector(".sheet-main");
      const nav = sheet.querySelector(".update-days");
      const days = [...nav.querySelectorAll("button")];
      const entries = [...sheet.querySelectorAll(".changes article")];
      this.offerWebUpdate(entries[0]);
      const top = (i) => entries[i].offsetTop - entries[0].offsetTop;
      let current = 0;
      function select(i) {
        if (i === current) return;
        days[current].removeAttribute("aria-current");
        days[i].setAttribute("aria-current", "location");
        // scrollIntoView also scrolls the enclosing sheet and cancels its
        // animated return to the newest entry at the first day boundary.
        const start = days[i].offsetTop;
        const end = start + days[i].offsetHeight;
        if (!i) nav.scrollTop = 0;
        else if (start < nav.scrollTop) nav.scrollTop = start;
        else if (end > nav.scrollTop + nav.clientHeight) nav.scrollTop = end - nav.clientHeight;
        current = i;
      }
      days.forEach((day, i) => {
        day.addEventListener("click", () => {
          list.scrollTop = top(i);
          select(i);
        });
      });
      list.addEventListener("scroll", () => {
        // The last group can be shorter than the viewport.
        const y = list.scrollTop + 1;
        if (y + list.clientHeight >= list.scrollHeight) return select(entries.length - 1);
        let i = current;
        while (i > 0 && top(i) > y) i--;
        while (i + 1 < entries.length && top(i + 1) <= y) i++;
        select(i);
      }, { passive: true });
    }
    // A profile update in another tab can change language while a sheet
    // stays open. Date, file size and points were formatted before insertion.
    refreshLanguage(screen) {
      if (screen === "apk") return SeaRace.apk.refreshLanguage(this.panel);
      if (screen === "updates") {
        const dates = this.updateDates();
        for (const time of this.panel.querySelectorAll(".update-days time"))
          time.textContent = dates.format(new Date(time.dateTime + "T12:00:00Z"));
        return;
      }
      if (screen !== "result" && screen !== "settings") return;
      const tab = this.panel.querySelector('[role="tab"][aria-selected="true"]')?.id.slice(4);
      const content = ".sheet-main:not([hidden])";
      const top = this.panel.querySelector(content)?.scrollTop || 0;
      const active = this.panel.querySelector(":focus");
      const expanded = this.panel.querySelector('.tasks [aria-expanded="true"]');
      const layout = this.panel.className;
      this.render(screen, tab);
      // A settings preview can still be active while another tab writes.
      this.panel.className = layout;
      const tasks = expanded && this.panel.querySelector('[data-action="tasks"]');
      if (tasks) {
        tasks.setAttribute("aria-expanded", "true");
        tasks.nextElementSibling.hidden = false;
      }
      const list = this.panel.querySelector(content);
      if (list) list.scrollTop = top;
      if (active) {
        const controls = this.panel.querySelectorAll("button, input");
        const match = [...controls].find((el) => active.id ? el.id === active.id
          : active.dataset.option ? el.dataset.option === active.dataset.option
          : active.dataset.action && el.dataset.action === active.dataset.action && el.dataset.value === active.dataset.value);
        match?.focus({ preventScroll: true });
      }
    }
    updateDates() {
      return new Intl.DateTimeFormat(SeaRace.i18n.locale(), {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
    }
    updates() {
      const dates = this.updateDates();
      const days = SeaRace.updates
        .map(({ date }, i) => {
          const when = dates.format(new Date(date + "T12:00:00Z"));
          return `<button id="day-${date}" aria-controls="changes-${date}"${i ? "" : ' aria-current="location"'}>
            <time datetime="${date}">${when}</time></button>`;
        })
        .join("");
      const entries = SeaRace.updates
        .map(({ date, sections }) => {
          const topics = sections
            .map(
              ({ title, changes, versions }) => `<section>
              <h3>${title}</h3>
              <ul>${changes.map((change, j) => `<li><bdi dir="ltr">${versions[j]}</bdi><span>${change}</span></li>`).join("")}</ul>
            </section>`,
            )
            .join("");
          return `<article id="changes-${date}" aria-labelledby="day-${date}">${topics}</article>`;
        })
        .join("");
      return frame(
        "Обновления",
        `<div class="changes">
          <nav class="update-days" aria-labelledby="heading">${days}</nav>
          <div class="update-list">${entries}</div>
        </div>`,
        `<span>Версия игры</span> <bdi dir="ltr">${SeaRace.version}</bdi>`,
        "",
        "updates",
      );
    }
  }
  return Panels;
})();
