"use strict";

SeaRace.Panels = (() => {
  const { seconds, number, two, map, byId, paint } = SeaRace.ui;
  const { cups, racers, points, vehicles, standings } = SeaRace.profile;
  const { icon, knockoutView: ko } = SeaRace;
  const actions = (key, label, glyph, primary = false, value = "") =>
    `<button class="action ${primary ? "primary" : ""}" data-action="${key}" data-value="${value}">${glyph ? icon(glyph) : ""}${label}${primary ? icon("next") : ""}</button>`;
  const sub = (key, label, glyph, value = "") =>
    `<button class="text-button" data-action="${key}" data-value="${value}">${icon(glyph, 19)}${label}</button>`;
  const pick = SeaRace.Choices.trigger;
  const check = (key, label, on) =>
    `<label class="row"><span>${label}</span><input type="checkbox" class="switch" data-option="${key}" ${on ? "checked" : ""}></label>`;
  const credits = (amount) => `<span class="credits">${number(amount)} <span>CR</span></span>`;
  function board(rows, config, order = false) {
    return `<ol class="board">${rows
      .map((entry, i) => {
        const id = order ? entry : entry.id;
        const place = order ? points[i] : entry.score;
        return `<li class="${id ? "" : "me"}"><small>${i + 1}</small><i style="background:${paint(id, config)}"></i><b>${racers[id]}</b><span>${order ? "+" : ""}${place}</span></li>`;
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
  function notice(p, live = false) {
    if (p.persistent && !live) return "";
    return `<p class="warning"${p.persistent ? " hidden" : ""}>Хранилище недоступно. Изменения действуют до перезагрузки или закрытия страницы.</p>`;
  }
  const knockoutStatus = (p) => (p.persistent ? "Шесть гонщиков" : "Без сохранения");
  const stat = (label, value) =>
    `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`;
  const statGrid = (items) =>
    `<div class="stat-grid">${items.map(([a, b]) => stat(a, b)).join("")}</div>`;
  const level = (p) => pick("difficulty", p.settings.difficulty);
  function details(config) {
    const tr = SeaRace.tracks[config.index];
    const w = SeaRace.weather.presets[config.weather];
    return `<div class="location">
      <div><span class="eyebrow">${two(config.index + 1)} / 16</span>
      <h3>${tr.name}</h3>
      <p class="small">${w.name} · ${Math.round(w.wind)} м/с${config.reverse ? " · Реверс" : ""}</p>
      <p class="small"><span id="routeLength"></span> · ${config.laps} ${config.laps === 1 ? "круг" : config.laps > 4 ? "кругов" : "круга"}</p></div>
      <canvas id="route" width="310" height="236" aria-label="Маршрут"></canvas></div>`;
  }
  function equipment(p) {
    return `<button class="row vehicle" data-action="garage">${icon("garage", 21)}
      <b>${vehicles[p.settings.vehicle].name}</b>${credits(p.balance)}${icon("right", 18)}</button>`;
  }
  function tasks(p, c, session) {
    if (c.mode === "trial" || c.mode === "demo" || c.mode === "knockout") return "";
    const goals = SeaRace.challenges.goals[c.index];
    const awards = p.data.medals;
    const count = goals.filter((g) => awards.includes(g.id)).length;
    const earned = session?.result?.earned;
    const label = earned?.length
      ? "Задания · +" + number(session.result.skillReward) + " CR"
      : "Задания трассы";
    const rows = goals.map((g) => {
      const done = awards.includes(g.id);
      const value = session?.stats[g.key];
      const read =
        value === undefined || done || g.key === "clean"
          ? g.title
          : g.label + " · " + Math.min(g.target, Math.floor(value * 10) / 10) + "/" + g.target + g.unit;
      return `<li class="row ${done ? "done" : ""}"><b>${read}</b>${done ? icon("check", 17) : credits(g.reward)}</li>`;
    });
    return `<section class="tasks"><button class="row" data-action="tasks" aria-expanded="false">
      ${icon("trophy", 17)}<b>${label}</b>${count} / ${goals.length} ${icon("down", 15)}
      </button><div hidden><ul>${rows.join("")}</ul><p class="small">Награда за каждое задание выдаётся один раз на финише. При попытке в другой гонке можно выполнить оставшиеся.</p></div></section>`;
  }

  class Panels {
    constructor(app) {
      this.app = app;
      this.panel = byId("panel");
      this.p = app.profile;
      this.pager = new SeaRace.SheetScroll(app);
      this.pager.el = this.panel;
    }
    render(screen) {
      this.panel.className = ["single", "trial", "career", "result", "demo", "knockout"].includes(
        screen,
      )
        ? "showcase"
        : "centered";
      this.panel.innerHTML = this[screen]();
      if (screen === "apk") SeaRace.apk.bind(this.panel);
      // Localize before measuring the sheet or indexing update text for search.
      SeaRace.i18n.refresh(this.panel);
      const gift = this.panel.querySelector(".ko-gift canvas");
      if (gift)
        gift.getContext("2d").drawImage(SeaRace.livery.champion(), 0, 0, gift.width, gift.height);
      const sheet = this.panel.querySelector(".sheet");
      if (["updates", "stats", "help"].includes(screen) || sheet?.matches(".ko-setup, .ko-result")) {
        sheet.classList.add("paged");
        sheet
          .querySelector("header")
          .insertAdjacentHTML(
            "beforeend",
            '<button class="sheet-next" data-action="sheetPage" hidden></button>',
          );
        this.pager.watch(".sheet-main");
        if (screen === "updates") SeaRace.updateSearch(sheet, this.pager);
      }
      this.panel.querySelectorAll('input[type="range"]').forEach(SeaRace.Choices.range);
      const route = byId("route");
      if (route && this.app.preview) {
        const tr = this.app.preview.track;
        map(tr, route)();
        byId("routeLength").textContent = number(tr.length) + " м";
      }
    }
    career() {
      const p = this.p,
        { season, results } = p.data;
      if (p.completed) return this.season();
      const index = results.length,
        cup = p.currentCup;
      const stages = SeaRace.tracks.slice(4 * cup, 4 * cup + 4);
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
          return `<li class="row ${active ? "current" : ""}"><small>${two(i + 1)}</small><b>${s.name}</b>
          ${result ? `<span>${result.order.indexOf(0) + 1} место</span>` : active ? icon("flag", 19) : icon("lock", 17)}</li>`;
        })
        .join("");
      const body = `<div class="cup-tabs">${tabs}</div>${details(p.stage())}<ol class="stages">${rows}</ol>
       ${tasks(p, p.stage())}${level(p)}${equipment(p)}${notice(p)}`;
      return frame(
        cups[cup],
        body,
        `Сезон ${season} · Кубок ${cup + 1} из 4`,
        actions("launch", "На старт", "flag", true) + sub("standings", "Таблица сезона", "stats"),
      );
    }
    season() {
      const p = this.p;
      const place = p.scores.findIndex((row) => row.id === 0) + 1;
      return frame(
        `${place} место в сезоне`,
        board(p.scores, p.configure({})) +
          `<p>В следующем сезоне все 16 трасс меняют направление и погоду. Гараж и рекорды сохраняются.</p>`,
        `Сезон ${p.data.season} завершён`,
        actions("season", "Новый сезон", "trophy", true) + sub("home", "В меню", "back"),
      );
    }
    standings() {
      const p = this.p;
      const cup = this.app.boardCup;
      const scores = cup === -1 ? p.scores : p.cupScores(cup);
      const nav = `<div class="pager">${[-1, 0, 1, 2, 3].map((i) => `<button class="${cup === i ? "picked" : ""}" data-action="cup" data-value="${i}">${i === -1 ? "Сезон" : two(i + 1)}</button>`).join("")}</div>`;
      const history = (cup === -1 ? p.data.results : p.data.results.slice(cup * 4, cup * 4 + 4)).map(
        (r, i) => {
          const track = SeaRace.tracks[(cup === -1 ? 0 : 4 * cup) + i];
          return `<li class="row"><b>${track.name}</b>${seconds(r.time)} · ${r.order.indexOf(0) + 1} место</li>`;
        },
      );
      return frame(
        cup === -1 ? "Общий зачёт" : cups[cup],
        nav +
          board(scores, p.configure({})) +
          `<p class="small">За места с первого по шестое начисляются 15, 12, 10, 8, 6 и 4 очка.</p>` +
          (history.length ? `<ol class="stages">${history.join("")}</ol>` : ""),
        `Сезон ${p.data.season} · ${p.data.results.length} из 16`,
        actions("back", "Продолжить", "next", true),
      );
    }
    refreshKnockout() {
      const c = this.app.preview.config;
      c.period = this.p.data.knockout.options.period;
      c.difficulty = this.p.settings.difficulty;
      ko.refreshRules(this.panel, this.p, c);
      const warning = this.panel.querySelector(".ko-setup .warning");
      if (warning.hidden === this.p.persistent) return;
      warning.hidden = this.p.persistent;
      SeaRace.ui.text(this.panel.querySelector(".ko-status"), knockoutStatus(this.p));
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
    trial() {
      return this.setup(true);
    }
    setup(trial) {
      const p = this.p,
        c = this.app.config();
      const record = c.mode === "knockout" ? null : p.record(c);
      const selector = `<div class="pager route-picker"><button data-action="track" data-value="-1" aria-label="Предыдущая трасса">${icon("left")}</button>
        ${pick("index", c.index)}
        <button data-action="track" data-value="1" aria-label="Следующая трасса">${icon("right")}</button></div>`;
      if (c.mode === "knockout") {
        const body =
          selector +
          ko.settings(p, c) +
          SeaRace.ForecastSheet.trigger(c) +
          check("reverse", "Обратный маршрут", c.reverse) +
          level(p) +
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
      const course =
        selector +
        details(c) +
        pick("weather", c.weather) +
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
          course + compare + info,
          vehicles[c.vehicle].name + " · " + number(spec.power) + " л. с.",
          actions("launch", "На старт", "flag", true),
        );
      }
      const body =
        course +
        (trial ? check("ghost", "Призрак рекорда", p.settings.ghost) : pick("laps", c.laps)) +
        level(p) +
        tasks(p, c) +
        equipment(p) +
        `<p class="small">${record ? "Личный рекорд · " + seconds(record) : trial ? "Один круг без соперников. Побей своё лучшее время." : "Бирюзовые ворота пополняют турбо. Награды за задания входят в призовые."}</p>` +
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
        ["В заносе", r.drift.toFixed(1) + " с"],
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
            : (r.time < prev.time ? "Быстрее" : "Медленнее") + " на " + lapDiff.toFixed(2) + " с";
        note = `<div class="summary"><p>${title}</p><p class="build-caption">Прошлый тест · ${SeaRace.DriveReview.nameOf(prev)} · ${seconds(prev.time)}</p>
        <p>Разница в скорости · ${Math.round(speed) > 0 ? "+" : ""}${number(speed)} км/ч</p></div>`;
      }
      return frame(
        vehicles[r.vehicle].name,
        (r.build ? `<p class="build-caption">Сборка «<bdi translate="no">${r.build}</bdi>»</p>` : "") +
          stats +
          SeaRace.DriveReview.trigger(s) +
          note +
          "<p class='small'>Пробный круг. Баланс и прогресс сохранены.</p>",
        "Тест-драйв · " + s.track.name,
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
      if (!r)
        return frame(
          "Гонка завершена",
          "<p>Этот этап уже учтён.</p>",
          "",
          actions("home", "В меню", "back", true),
        );
      if (r.knockout) {
        const main = actions("restart", "Ещё заезд", "replay", true);
        return frame(
          r.place === 1 ? "Победа!" : r.place + " место",
          ko.finish(s, credits) + ko.recordButton(p) + equipment(p) + notice(p),
          '<span class="ko-prefix">На вылет · </span>' + s.track.name,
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
        ["Лучший круг", seconds(Math.min(...s.laps))],
        ["Макс. скорость", number(s.stats.topSpeed) + " км/ч"],
      ]);
      body += tasks(p, c, s);
      if (career) {
        const lines =
          `<p>+${r.points} очков · ${r.totalPlace} место в сезоне</p>` +
          (r.cupFinished
            ? `<p>Кубок «${cups[Math.floor(c.index / 4)]}» · ${r.cupPlace} место</p>`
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
              `<li class="${b.id ? "" : "me"}"><small>${i + 1}</small><i style="background:${paint(b.id, c)}"></i><b>${b.id ? b.name : "Вы"}</b><span>${b.finishTime ? seconds(b.finishTime) : "−" + number(c.laps * s.track.length - (b.returnAt ?? b.progress)) + " м"}</span></li>`,
          )
          .join("")}</ol>`;
      } else {
        const hint = r.previous
          ? `Предыдущий рекорд · ${seconds(r.previous)}`
          : "Первый результат в этой конфигурации";
        let next = "Повтори заезд с теми же настройками, чтобы увидеть призрак лучшего круга.";
        if (!p.settings.ghost) next = "Призрак выключен в настройках.";
        else if (r.best && !s.recording.complete(s.race.time))
          next = "Призрак записывается для кругов длиной до пяти минут.";
        else if (r.best && !s.ghostStored) next = "Призрак доступен только в текущей сессии.";
        else if (!r.best && !s.bestTape)
          next = "Записи этого круга нет. Установи новый рекорд, чтобы записать призрак.";
        body += `<p>${hint}</p><p class="small">${next}</p>`;
      }
      body += equipment(p) + notice(p);
      const main = career
        ? actions("career", r.seasonFinished ? "Итоги сезона" : "Следующий этап", "trophy", true)
        : actions("restart", "Повторить", "replay", true);
      return frame(
        label,
        body,
        `${s.track.name} · ${SeaRace.weather.presets[c.weather].name}`,
        main +
          `<div class="link-row">${career ? sub("standings", "Зачёт", "stats") : sub(c.mode, "Маршрут", "pin")}${sub("reel", "Повтор", "camera")}${sub("home", "В меню", "back")}</div>`,
      );
    }

    pause() {
      const s = this.app.session;
      const head = s.hinges.at(s.renderTime);
      const glass =
        head.position !== "none" && !head.flip
          ? sub("visor", head.position === "up" ? "Опустить визор" : "Поднять визор", "helmet")
          : "";
      const chin =
        head.type === "modular"
          ? sub("jaw", head.flip ? "Закрыть модуляр" : "Открыть модуляр", "helmet")
          : "";
      return frame(
        "Пауза",
        `<p class="small">${s.race.knockout ? ko.pause(s) : `Круг ${s.player.lap} из ${s.config.laps} · ${seconds(s.race.time)}`}</p>${tasks(this.p, s.config, s)}
      ${glass || chin ? `<div class="link-row">${glass}${chin}</div>` : ""}
      <div class="actions">${actions("resume", "Продолжить", "play", true)}${actions("reel", "Повтор и фото", "camera")}${actions("restart", "Начать заново", "replay")}
      ${actions("settings", "Настройки", "settings")}${actions("help", "Управление", "keys")}${s.demo ? actions("bench", "В гараж", "garage") : actions("home", "В меню", "back")}</div>`,
        s.track.name,
        "",
        "compact",
      );
    }
    settings() {
      const p = this.p,
        s = p.settings;
      const body = `${pick("language", s.language)}
        <h3>Изображение</h3>${pick("quality", s.quality)}
        ${pick("camera", s.camera)}
        ${check("reduced", "Меньше движения", s.reduced)}${check("fps", "Показывать FPS", s.fps)}
        <h3>Звук</h3>${check("sound", "Звуки игры", s.sound)}${check("music", "Музыка", s.music)}
        <label class="row loudness"><span>Громкость</span><output>${Math.round(100 * s.volume)}%</output><input type="range" min="0" max="100" step="1" value="${Math.round(100 * s.volume)}" data-option="volume"></label>
        <h3>Гонка</h3>${!this.app.session ? level(p) : ""}${check("ghost", "Призрак рекорда", s.ghost)}
        <p class="small">${this.app.renderer?.name || "Режим графики выбирается при первом заезде"}</p>${notice(p)}`;
      return frame("Настройки", body, "", actions("back", "Готово", "check", true));
    }
    help() {
      const keys = [
        ["Газ", "W / ↑", "RT"],
        ["Тормоз и задний ход", "S / ↓", "LT"],
        ["Руль", "A D / ← →", "Стик"],
        ["Прыжок", "Пробел", "A"],
        ["Турбо", "Shift", "RB"],
        ["Вернуться", "X / Q", "X"],
        ["Камера", "C", "Y"],
        ["Визор", "H", "Пауза"],
        ["Модуляр", "J", "Пауза"],
        ["Рестарт", "R", "View"],
        ["Пауза", "Esc / P", "Start"],
        ["Повтор и фото", "V", ""],
        ["Звук", "M", ""],
        ["Полный экран", "F", ""],
      ];
      const rows = keys
        .map(
          ([label, key, pad]) =>
            `<li class="row"><b>${label}</b><kbd>${key}</kbd><span>${pad}</span></li>`,
        )
        .join("");
      return frame(
        "Управление",
        `<p>Держи газ и проходи между оранжевыми буями. Начинай поворот до стрелки. Чтобы сорвать корму, поверни и коротко нажми тормоз. Выравнивай курс встречным рулём.</p>
        <p>Под тягой водомёт быстрее разворачивает нос. После остановки отпусти тормоз и нажми снова, чтобы сдать назад. Угол заноса показан над спидометром.</p>
        <p>На трамплин заходи прямо. В полёте струя не толкает корпус. Перед касанием выровняй нос по направлению движения, чтобы сохранить скорость.</p>
        <p>Занос заряжает турбо. На прямой удерживай газ вместе с ускорителем. Для прыжка разгонись до 19 км/ч.</p>
        <p>За оранжевыми буями есть ещё 30 м воды с каждой стороны. Вернись по стрелке или нажми «На трассу». Круг засчитывается под аркой. Если срезать поворот далеко изнутри, вернись к отмеченной точке.</p>
        <p>Проходи между бирюзовыми стойками с молнией, чтобы пополнить турбо на 27%. Чистый круг засчитывается без контактов, выезда за буи и возврата на трассу. В заезде на время действует только обычная зарядка.</p>
        <p>Нажми V, чтобы остановиться и посмотреть последние 20 секунд. Вращай камеру мышью или пальцем. «Снимок» сохраняет PNG без интерфейса.</p>
        <p>В гонке «На вылет» последний выбывает по сигналу таймера. Если ты на последнем месте, обгони отмеченного соперника. «Запас» показывает расстояние до последнего. Для победы продержись пять раундов.</p>
        <p>Под мини-картой в гонке на вылет видна скорость ветра. Бирюзовая стрелка показывает, куда он дует на карте. Порывы ветра могут сносить гидроцикл в сторону.</p>
        <p>В таблице повторов видны выбывший гонщик и разрыв между двумя последними на момент сигнала. Нажми на строку раунда, чтобы увидеть его последние пять секунд. Выбери камеру по имени гонщика. Кнопка с текущим отрывом остановит запись на последней смене мест двух последних гонщиков. Если они не менялись местами, увидишь момент с наименьшим разрывом.</p>
        <p>В тюнинге открой «Сборки». Сохрани примерку под своим названием или сравни её с установленными деталями. За примерку и тест-драйв кредиты не списываются.</p>
        <p>В «Наклейках» выбери слой и нажми «Разместить на корпусе». Двигай рисунок одним пальцем, меняй размер и угол двумя. Стрелки на клавиатуре и колесо мыши тоже работают. Для сохранения нажми «Готово», затем «Применить».</p>
        <p>После тест-драйва выбери «Разбор круга» и проведи по графику скорости. Чтобы сравнить два заезда, повтори тест на том же маршруте с прежними погодой и сложностью.</p>
        <div class="row keyhead"><b>Действие</b><span>Клавиши</span><span>Геймпад</span></div>
        <ul class="controls">${rows}</ul><p class="small">На сенсорном экране используй кнопки по краям. За пределами трассы появится кнопка возврата.</p>`,
        "Школа пилота",
        actions("back", "Понятно", "check", true),
        "wide",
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
        ["Дистанция", (s.meters / 1000).toFixed(1) + " км"],
        ["В заносе", number(s.drift) + " с"],
        ["Прыжки", s.jumps],
        ["Макс. скорость", number(s.topSpeed) + " км/ч"],
        ["Коллекция", Object.keys(p.data.garage).length + " / " + vehicles.length],
      ]);
      return frame(
        "Статистика",
        grid +
          `<div class="row">Выполнено заданий<b>${p.data.medals.length} / ${SeaRace.challenges.all.length}</b></div><div class="row">На счету${credits(p.balance)}</div>${ko.stats(p)}${notice(p)}`,
        `Сезон ${season}`,
        sub("standings", "Зачёт сезона", "trophy"),
      );
    }
    updates() {
      const entries = SeaRace.updates
        .map(({ date, sections }, i) => {
          const when = new Date(date + "T12:00:00Z").toLocaleDateString(SeaRace.i18n.locale(), {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          });
          const topics = sections
            .map(
              ({ title, changes }) => `<section>
              <h3>${title}</h3>
              <ul>${changes.map((change) => `<li>${change}</li>`).join("")}</ul>
            </section>`,
            )
            .join("");
          return `<article aria-labelledby="day-${date}"><div class="update-meta" id="day-${date}"><time datetime="${date}">${when}</time>${i === 0 ? "<b>Новое</b>" : ""}</div>
            ${topics}</article>`;
        })
        .join("");
      return frame(
        "Обновления",
        `<div class="changes">${entries}</div>`,
        "История игры",
        actions("back", "В меню", "back", true),
        "wide updates",
      );
    }
  }
  return Panels;
})();
