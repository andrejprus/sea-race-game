"use strict";

SeaRace.Choices = (() => {
  const { icon } = SeaRace;
  const { clamp } = SeaRace.math;
  const labels = {
    language: "Язык",
    difficulty: "Сложность",
    helmCurve: "Отклик руля",
    stabilization: "Стабилизация",
    index: "Трасса",
    weather: "Погода",
    waveCourse: "Волновой стенд",
    waveProfile: "Вода",
    laps: "Круги",
    quality: "Графика",
    waveDetail: "Детализация волн",
    fpsLimit: "Лимит FPS",
    bloom: "Свечение",
    edgeFilter: "Сглаживание",
    refraction: "Преломление",
    caustics: "Блики на дне",
    reflections: "Отражения на воде",
    shadows: "Тени на трассе",
    camera: "Камера",
  };
  const lightNames = { auto: "Авто", off: "Выкл.", low: "Экономно", high: "Максимум" };
  const names = {
    ...Object.fromEntries(SeaRace.pacing.lightKeys.map(key => [key, lightNames])),
    get language() {
      return SeaRace.i18n.names;
    },
    index: SeaRace.tracks.map((t, i) => SeaRace.ui.two(i + 1) + "  " + t.name),
    waveCourse: SeaRace.waveLab.names,
    waveProfile: SeaRace.waveLab.profiles,
    weather: { dynamic: "Переменная", ...Object.fromEntries(Object.entries(SeaRace.weather.presets).map(([k, v]) => [k, v.name])) },
    difficulty: SeaRace.profile.difficulties,
    helmCurve: {model:"По модели",linear:"Линейный",exponential:"Степенной",s:"S-образный"},
    stabilization: { arcade: "Аркадный", balanced: "Сбалансированный", simulation: "Симуляция" },
    laps: { 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 7: "7" },
    quality: { auto: "Авто", lite: "Лёгкая", low: "Экономная", medium: "Средняя", high: "Высокая", ultra: "Ультра" },
    get waveDetail() { return this.quality; },
    fpsLimit: Object.fromEntries(SeaRace.pacing.frameRates.map(n => [n, n ? n + " FPS" : "Без лимита"])),
    camera: ["Обычная", "Ближняя", "Дальняя"],
  };
  const subtitles = {
    stabilization: {
      arcade: "Больше помощи на воде и в полёте",
      balanced: "Умеренная помощь при выравнивании",
      simulation: "Минимальное вмешательство",
    },
    difficulty: {
      sport: "Полный контроль",
      pro: "Быстрые соперники",
      legend: "Максимальный темп",
    },
    camera: ["За гидроциклом", "Ближе к гонщице", "Широкий обзор"],
    quality: {
      auto: "Подстраивается под частоту кадров",
      lite: "Минимальная нагрузка",
      low: "Упрощённые тени и отражения",
      medium: "Баланс качества и скорости",
      high: "Подробные тени и отражения",
      ultra: "Максимальная детализация",
    },
  };
  const info = (key, id, startYaw) => {
    if (key === "waveDetail") {
      if (id === "auto") return "По уровню графики";
      const step = SeaRace.WaterGrid.spacing(id) * 100;
      const distance = step.toLocaleString(SeaRace.i18n.locale(), { style: "unit", unit: "centimeter", maximumFractionDigits: 1 });
      return `<span>Шаг сетки у корпуса</span> <bdi class="wave-spacing">${distance}</bdi>`;
    }
    if(key==="waveCourse"&&+id===SeaRace.waveLab.circuit)return "Весь круг, девять трамплинов";
    if (key === "weather") {
      if (id === "dynamic") return "Ясно → Ливень → Гроза → Ясно";
      const w = SeaRace.weather.presets[id];
      const heading = SeaRace.ui.windHeading(SeaRace.weather.at(id, 0), startYaw);
      return `Старт · ${heading} · ${SeaRace.i18n.decimal(w.wind)} м/с`;
    }
    if (key === "laps") return "";
    return subtitles[key]?.[id] || "";
  };
  function difficultyRow(id, preview, helmAssist) {
    const level = SeaRace.difficulty.get(id);
    const sprint = preview?.track.sprint;
    const mode = preview?.config.mode;
    const portion = sprint ? preview.track.finishDistance / preview.track.length : 1;
    const distance = preview
      ? SeaRace.ui.number(SeaRace.lapLength(preview.track.index, id, mode === "demo") * portion) + " м"
      : level.lengthPercent + "%";
    const solo = mode === "trial" || mode === "demo";
    let note = solo ? subtitles.difficulty.sport : subtitles.difficulty[id];
    if (level.assist) {
      const duration = level.assistTime.toLocaleString(SeaRace.i18n.locale(), { style: "unit", unit: "second" });
      note = helmAssist === 0 ? "Подруливание выкл." : `Подруливание ${duration}`;
    }
    const prize = mode === "demo" ? "" :
      `<bdi dir="ltr">CR ×${(level.prizePercent / 100).toLocaleString(SeaRace.i18n.locale())}</bdi>`;
    return `<span><span class="difficulty-title">${level.name}<b>${sprint ? SeaRace.VenueUI.sprintTitle(preview.config) : "Круг"} · ${distance}</b></span>
      <small class="difficulty-note">${note}${prize}</small></span>`;
  }
  function lapRow(count, track) {
    const unit = count === 1 ? "круг" : count < 5 ? "круга" : "кругов";
    return `<span class="lap-choice">${count} ${unit}<b>${SeaRace.ui.number(track.length * count)} м</b></span>`;
  }
  // Keep the numeric course IDs stable for comparisons. The selector and
  // D-pad both use the same presentation order.
  function optionIds(key, mode) {
    const ids=Object.keys(names[key]);
    if (key === "weather" && mode !== "single" && mode !== "trial") return ids.filter(id => id !== "dynamic");
    if(key!=="waveCourse")return ids;
    const start=SeaRace.waveLab.circuit;
    return [ids[0],...ids.slice(start),...ids.slice(1,start)];
  }
  const weatherIcon = (id, size = 18) =>
    icon({ dynamic: "reverse", clear: "sun", breeze: "wave", rain: "cloud", storm: "bolt", night: "moon" }[id] ?? id, size);
  function glyph(key, id) {
    if (SeaRace.pacing.lightKeys.includes(key))
      return icon({ auto: "settings", off: "close", low: "wave", high: "sun" }[id], 18);
    if (key === "fpsLimit") return icon("clock", 18);
    if (key === "difficulty" || key === "quality" || key === "waveDetail") {
      const keys = Object.keys(names[key]);
      if (id === "auto") return icon("settings", 18);
      const n = key === "difficulty" ? keys.length : keys.length - 1;
      const active = keys.indexOf(id) + (key === "difficulty" ? 1 : 0);
      const step = 20 / n;
      return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">${Array.from({ length: n }, (_, i) =>
        `<path d="M${3 + i * step} 20v-${5 + 16 * i / n}h${step * 0.7}V20Z" opacity="${i < active ? 1 : 0.2}"/>`).join("")}</svg>`;
    }
    if (key === "waveCourse" || key==="waveProfile") return icon("wave",18);
    if (key === "weather") return weatherIcon(id);
    return icon({ helmCurve:"steer", stabilization: "wave", index: "pin", camera: "camera", laps: "flag" }[key], 18);
  }
  const chevron =
    '<svg class="chevron" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="m5 8 5 5 5-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const globe =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2.5 9h19M2.5 15h19"/></svg>';
  const languageName = (code) =>
    `<img class="language-flag" src="assets/flags/${SeaRace.i18n.flags[code]}.svg" alt="" width="28" height="21" draggable="false">
     <bdi translate="no" lang="${code}" dir="auto">${names.language[code]}</bdi>`;
  function content(key, value) {
    if (key === "language") return languageName(value) + chevron;
    if (key === "index") return SeaRace.atlas.name(SeaRace.tracks[value],true) + chevron;
    return `<i>${glyph(key, value)}</i><span>${names[key][value]}</span>${chevron}`;
  }
  const caption = (key,id) => key === "index" ? SeaRace.atlas.label(id) : names[key][id];
  // Let assistive technology read the same localized preset and wave height
  // as the visible control, even after an in-place language change.
  const linkedLabel = (key) => key === "language" || key === "waveCourse" || key === "waveDetail" || key === "fpsLimit"
    || SeaRace.pacing.lightKeys.includes(key);
  function trigger(key, value, label = null) {
    const aria =
      linkedLabel(key)
        ? `id="${key}-value" aria-labelledby="${key}-label ${key}-value"`
        : `aria-label="${labels[key]} · ${caption(key,value)}"`;
    const button = `<button type="button" class="setting-choice" value="${value}" data-option="${key}" data-action="choose" data-value="${key}"
       ${aria} aria-haspopup="dialog" aria-expanded="false">${content(key, String(value))}</button>`;
    if (key === "index") return button;
    if (linkedLabel(key)) label = `<span id="${key}-label">${labels[key]}</span>`;
    return `<div class="row">${label ?? `<span>${labels[key]}</span>`}${button}</div>`;
  }
  // On phones and Macs the native scrollbar normally disappears at rest.
  function showScrollPosition(list) {
    const height = list.clientHeight;
    if (list.offsetWidth !== list.clientWidth || list.scrollHeight <= height) {
      list.style.removeProperty("--thumb-size");
      return;
    }
    const scale = (height - 16) / list.scrollHeight;
    list.style.setProperty("--thumb-top", list.offsetTop + 8 + list.scrollTop * scale + "px");
    list.style.setProperty("--thumb-size", height * scale + "px");
  }
  function place(popup, anchor) {
    const r = anchor.getBoundingClientRect();
    const languages = popup.classList.contains("language-picker");
    const room = innerHeight - r.bottom - 16;
    if (languages) {
      // Keep the trigger in sight whenever there is room for the header and four rows.
      popup.style.maxHeight = room >= 250 ? Math.floor(room) + "px" : "";
    }
    const w = popup.offsetWidth,
      h = popup.offsetHeight;
    const x = languages
      ? anchor.parentElement.getBoundingClientRect().left + (anchor.parentElement.offsetWidth - w) / 2
      : r.right - w;
    const y =
      innerHeight - r.bottom > h + 14
        ? r.bottom + 6
        : r.top > h + 14
          ? r.top - h - 6
          : r.top - (h - r.height) / 2;
    popup.style.left = clamp(x, 8, Math.max(8, innerWidth - w - 8)) + "px";
    popup.style.top = clamp(y, 8, Math.max(8, innerHeight - h - 8)) + "px";
  }
  // Silhouettes come from the same spline used on the water. Cache just
  // the small vector paths, not a second copy of the course geometry.
  const routes = new Map();
  function silhouette(index, config, profile) {
    const venue = config && config.mode !== "demo" && SeaRace.venues.get(SeaRace.tracks[index].id);
    const sprint = !!(venue?.sprint && config.sprint);
    const show = venue && SeaRace.VenueUI.known(venue, profile);
    const legacy = config?.mode === "demo";
    const key = venue ? [config.reverse, config.difficulty, sprint, show].join("/") : legacy ? "demo" : "outline";
    if (routes.get(index)?.key === key) return routes.get(index).svg;
    const preview = venue && SeaRace.routePreview(index, config.reverse, config.difficulty, sprint);
    const main = preview ? preview.main : SeaRace.outline(index, legacy);
    const nodes = show ? main.concat(preview.branch) : main;
    const xs = nodes.map((n) => -n.x),
      zs = nodes.map((n) => -n.z);
    const bounds = (a) => [Math.min(...a), Math.max(...a)];
    const [x0, x1] = bounds(xs),
      [z0, z1] = bounds(zs);
    // The compact track picker has a nearly square icon slot. Use its whole
    // height so the space between the channels survives on narrow screens.
    const height = preview ? 72 : 52;
    const scale = Math.min(62 / (x1 - x0), (height - 12) / (z1 - z0));
    const xy = xs.map((x, i) => [
      (36 + (x - (x0 + x1) / 2) * scale).toFixed(1),
      (height / 2 + (zs[i] - (z0 + z1) / 2) * scale).toFixed(1),
    ]);
    const d = "M" + xy.slice(0, main.length).map((pair) => pair.join(" ")).join("L") + (sprint ? "" : "Z");
    const line = xy.slice(main.length).join(" ");
    const svg = `<svg class="ko-track" viewBox="0 0 72 ${height}" aria-hidden="true">
      <path d="${d}" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linejoin="round"/>
      ${line ? `<polyline points="${line}" stroke="#ffce76" stroke-width="2.3" fill="none"/>` : ""}
      ${sprint ? `<rect x="${xy[main.length - 1][0] - 3}" y="${xy[main.length - 1][1] - 3}" width="6" height="6" fill="white"/>` : ""}
      <circle cx="${xy[0][0]}" cy="${xy[0][1]}" r="3.8" fill="#ffb553" stroke="#092842" stroke-width="1.5"/></svg>`;
    routes.set(index, { key, svg });
    return svg;
  }
  class Choices {
    static silhouette = silhouette;
    static trigger = trigger;
    static weatherIcon = weatherIcon;
    static difficultyLabel(session) {
      if (session.track.hydro) return "";
      const { id, name } = SeaRace.difficulty.get(session.config.difficulty);
      return `<span class="race-difficulty">${glyph("difficulty", id)}${name}</span>`;
    }
    static range(el) {
      const ratio = clamp((Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min) || 1));
      el.style.setProperty("--fill", 100 * ratio + "%");
      const key = el.dataset.option;
      if (Object.hasOwn(SeaRace.cameraSettings.ranges, key)) {
        let value = el.value + (key === "cameraFov" ? "°" : "%");
        if (key === "cameraDistance" || key === "cameraHeight") {
          const view = Number(el.closest('[role="tabpanel"]').querySelector('[data-option="camera"]').value);
          const measure = key === "cameraDistance" ? SeaRace.cameraSettings.distance : SeaRace.cameraSettings.height;
          const metres = measure(view, Number(el.value)).toLocaleString(SeaRace.i18n.locale(), { maximumFractionDigits: 2 });
          value = metres + " " + SeaRace.i18n.t("м");
        }
        el.previousElementSibling.textContent = value;
        el.setAttribute("aria-valuetext", value);
        return;
      }
      if (el.dataset.option === "riderMass") el.previousElementSibling.textContent = el.value + " кг";
      if (key?.startsWith("helm") || key?.endsWith("Volume") || ["volume","motionBlur","turboBlur","waveShake","sprayDensity"].includes(key))
        el.previousElementSibling.textContent = el.value + "%";
    }
    constructor(app) {
      this.app = app;
      this.prizePlace = 1;
      this.place = () => {
        if (!this.dialog) return;
        if (!this.dialog.classList.contains("atlas")) place(this.dialog, this.anchor);
        this.dialog.querySelector("[data-choice]:focus")?.scrollIntoView({ block: "nearest" });
        if (this.dialog.classList.contains("language-picker"))
          showScrollPosition(this.dialog.querySelector(".choice-list"));
      };
      app.panel.addEventListener("keydown", (event) => {
        const el = event.target.closest(".setting-choice");
        if (!el) return;
        if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
          event.preventDefault();
          event.stopPropagation();
          this.cycle(el, event.key === "ArrowLeft" ? -1 : 1);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          event.stopPropagation();
          this.open(el.dataset.option);
        }
      });
      app.panel.addEventListener("cyclechoice", (e) => this.cycle(e.target, e.detail));
    }
    cycle(el, dir) {
      if (el.dataset.option === "index")
        return this.choose(el, "index", String(this.nextTrack(+el.value, dir)));
      const key = el.dataset.option,
        ids = optionIds(key, this.app.screen);
      this.choose(el, key, ids[(ids.indexOf(el.value) + dir + ids.length) % ids.length]);
    }
    nextTrack(index, dir) {
      const { tracks, venues } = SeaRace;
      if (this.app.screen !== "demo" && this.region && venues.get(tracks[index].id)?.region === this.region) {
        const group = tracks.filter((t) => venues.get(t.id)?.region === this.region);
        const current = group.indexOf(tracks[index]);
        return group[(current + dir + group.length) % group.length].index;
      }
      return (index + dir + tracks.length) % tracks.length;
    }
    choose(el, key, id) {
      if (el.value === id) return;
      el.value = id;
      el.innerHTML = content(key, id);
      if (!linkedLabel(key)) el.setAttribute("aria-label", labels[key] + " · " + caption(key,id));
      this.app.audio.play("select");
      this.app.option(key, id);
      if (key === "camera")
        this.app.panel.querySelectorAll('[data-option="cameraDistance"],[data-option="cameraHeight"]').forEach(Choices.range);
      if (key === "language")
        this.app.panel.querySelector("#language-value")?.focus({ preventScroll: true });
    }
    // Comparing places is local to the picker. Only choosing a row changes the race.
    comparePrizes(key, buttons) {
      const { config } = this.app.preview;
      const { profile } = this.app;
      const trial = config.mode === "trial";
      const quotes = buttons.map(button => {
        const id = button.dataset.choice;
        const candidate = { ...config, [key]: key === "laps" ? Number(id) : id };
        const amount = document.createElement("strong");
        amount.className = "choice-prize";
        amount.dir = "ltr";
        button.lastElementChild.before(amount);
        return { candidate, amount };
      });
      const update = () => {
        for (const { candidate, amount } of quotes) {
          const value = candidate.mode === "knockout"
            ? profile.knockoutPrize(candidate, this.prizePlace).total
            : profile.racePrize(candidate, trial ? 1 : this.prizePlace).reward;
          amount.textContent = SeaRace.ui.number(value) + " CR";
        }
      };
      update();
      const d = this.dialog;
      d.classList.add("prize-picker");
      if (trial) return;
      const places = SeaRace.profile.racers.map((_, i) =>
        `<label><input type="radio" name="prizePlace" value="${i+1}" aria-label="${i+1} место"
          ${i+1 === this.prizePlace ? "checked" : ""}><span>${i+1}</span></label>`
      );
      d.querySelector("header").insertAdjacentHTML("beforeend",
        `<div class="prize-places" role="radiogroup" aria-label="Призовые за место">Место ${places.join("")}</div>`);
      d.querySelector(".prize-places").onchange = e => {
        this.prizePlace = Number(e.target.value);
        update();
      };
    }
    open(key) {
      if (this.dialog || !Object.hasOwn(names, key)) return;
      const anchor = this.app.panel.querySelector(`[data-option="${key}"]`);
      if (!anchor) return;
      this.anchor = anchor;
      if (key === "index") return SeaRace.atlas.open(this,anchor);
      this.search = "";
      const d = document.createElement("dialog");
      this.dialog = d;
      d.className = "picker-popup race-options";
      if (key === "fpsLimit") d.classList.add("limit-picker");
      if (key === "difficulty") d.classList.add("difficulty-picker");
      d.id = "options";
      d.setAttribute("aria-labelledby", "option-title");
      const languages = key === "language";
      const startYaw = key === "weather" ? this.app.preview?.track.path(0).yaw ?? 0 : 0;
      const entries = optionIds(key, this.app.screen).map(id=>[id,names[key][id]]);
      const rows = entries.map(([value, name]) => {
        const note = info(key, value, startYaw);
        const symbol = languages ? "" : `<i>${glyph(key, value)}</i>`;
        const body = key === "difficulty" ? symbol + difficultyRow(value, this.app.preview, this.app.profile.settings.helmAssist)
          : key === "laps" ? symbol + lapRow(Number(value), this.app.preview.track) : languages
          ? languageName(value)
          : `${symbol}<span>${name}${note ? `<small>${note}</small>` : ""}</span>`;
        return `<button type="button" role="option" data-choice="${value}" aria-selected="${value === anchor.value}">${body}${icon("check", 18)}</button>`;
      });
      const title = languages
        ? `${globe}<h3 id="option-title">Выберите язык</h3>`
        : `<div><div class="eyebrow">${key === "camera" || key === "quality" || key === "waveDetail" || key === "fpsLimit" || SeaRace.pacing.lightKeys.includes(key) ? "Изображение" : "Параметры гонки"}</div><h3 id="option-title">${labels[key]}</h3></div>`;
      d.innerHTML = `<header>${title}
        <button type="button" aria-label="Закрыть" class="dismiss">${icon("close", 17)}</button></header>
        <div class="choice-list" role="listbox" aria-label="${labels[key]}">${rows.join("")}</div>`;
      const buttons = [...d.querySelectorAll("[data-choice]")];
      if ((key === "difficulty" || key === "laps") &&
          ["single", "career", "trial", "knockout"].includes(this.app.screen))
        this.comparePrizes(key, buttons);
      if (key === "waveCourse") {
        const {circuit,firstHeight}=SeaRace.waveLab;
        const links = [[circuit,"Полигон"],[circuit+20,"Следы"],[circuit+29,"Трамплины"],[1,"Волны"],[firstHeight,"Высота"]];
        d.classList.add("wave-picker");
        const jumps=document.createElement("nav");
        jumps.setAttribute("aria-label", "К разделу стенда");
        for(const [id,title] of links){
          const button=document.createElement("button");
          button.type="button"; button.textContent=title;
          button.onclick=()=>{
            const target=d.querySelector('[data-choice="'+id+'"]');
            target.focus({preventScroll:true});
            target.scrollIntoView({block:"start"});
          };
          jumps.append(button);
        }
        d.querySelector("header").after(jumps);
      }
      const half = Math.ceil(buttons.length / 2);
      if (languages) {
        d.classList.add("language-picker");
        d.style.setProperty("--language-rows", half);
        const list = d.querySelector(".choice-list");
        list.addEventListener("scroll", () => showScrollPosition(list));
        // The listbox is one tab stop. D-pad and keyboard both move actual focus.
        for (const button of buttons) button.tabIndex = -1;
        d.addEventListener("focusin", (e) => {
          if (!e.target.matches("[data-choice]")) return;
          for (const button of buttons) button.tabIndex = button === e.target ? 0 : -1;
        });
      }
      document.body.append(d);
      anchor.setAttribute("aria-expanded", "true");
      anchor.setAttribute("aria-controls", d.id);
      d.oncancel = (e) => {
        e.preventDefault();
        this.back();
      };
      d.addEventListener("click", (e) => {
        const rect = d.getBoundingClientRect();
        if (
          e.target.closest(".dismiss") ||
          (e.target === d &&
            (e.clientX < rect.left ||
              e.clientX > rect.right ||
              e.clientY < rect.top ||
              e.clientY > rect.bottom))
        ) {
          this.close();
          return;
        }
        const item = e.target.closest("[data-choice]");
        if (item) {
          this.close();
          this.choose(anchor, key, item.dataset.choice);
        }
      });
      d.onkeydown = (e) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          e.preventDefault();
          this.back();
          return;
        }
        if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.target.name === "prizePlace") return;
        const i = buttons.indexOf(document.activeElement);
        const next = {
          ArrowDown: i + 1,
          ArrowRight: i + 1,
          ArrowUp: i - 1,
          ArrowLeft: i - 1,
          Home: 0,
          End: buttons.length - 1,
          PageUp: Math.max(0, i - 5),
          PageDown: Math.min(buttons.length - 1, i + 5),
        };
        let cursor = next[e.key];
        if (languages && i >= 0 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          // On wide screens the list flows down the first column and then the second.
          if (buttons[half]?.offsetTop === buttons[0].offsetTop) cursor = i < half ? i + half : i - half;
        }
        if (e.key.length === 1 && e.key !== " ") {
          const now = performance.now();
          if (now - this.lastTyped > 700) this.search = "";
          this.search += e.key.toLowerCase();
          this.lastTyped = now;
          cursor = entries.findIndex(
            ([code, s]) =>
              (languages && code.startsWith(this.search)) ||
              (languages ? s : SeaRace.i18n.t(s))
                .toLowerCase()
                .split(/\s+/)
                .some((word) => word.startsWith(this.search)),
          );
          if (cursor === -1) return;
        }
        if (!Number.isInteger(cursor)) return;
        e.preventDefault();
        buttons[(cursor + buttons.length) % buttons.length].focus();
      };
      SeaRace.i18n.refresh(d);
      d.showModal();
      this.place();
      window.addEventListener("resize", this.place);
      const selected = d.querySelector('[aria-selected="true"]');
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: "nearest" });
    }
    back() {
      if (!this.filter?.cancel()) this.close();
    }
    close() {
      if (!this.dialog) return;
      window.removeEventListener("resize", this.place);
      this.dialog.close();
      this.dialog.remove();
      this.dialog = null;
      this.filter = null;
      this.anchor.setAttribute("aria-expanded", "false");
      this.anchor.removeAttribute("aria-controls");
      this.anchor.focus({ preventScroll: true });
      this.anchor = null;
    }
    accept() {
      const target =
        this.dialog?.querySelector("button:focus") ||
        this.dialog?.querySelector('[aria-selected="true"]');
      target?.click();
    }
  }
  return Choices;
})();
