"use strict";

SeaRace.Choices = (() => {
  const { icon } = SeaRace;
  const { clamp } = SeaRace.math;
  const labels = {
    difficulty: "Сложность",
    index: "Трасса",
    weather: "Погода",
    laps: "Круги",
    quality: "Графика",
    camera: "Камера",
  };
  const names = {
    index: SeaRace.tracks.map((t, i) => SeaRace.ui.two(i + 1) + "  " + t.name),
    weather: Object.fromEntries(Object.entries(SeaRace.weather.presets).map(([k, v]) => [k, v.name])),
    difficulty: SeaRace.profile.difficulties,
    laps: { 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 7: "7" },
    quality: { auto: "Авто", low: "Экономная", medium: "Средняя", high: "Высокая", ultra: "Ультра" },
    camera: ["Обычная", "Ближняя", "Дальняя"],
  };
  const subtitles = {
    difficulty: { rookie: "Помощь в поворотах", sport: "Полный контроль", pro: "Быстрые соперники" },
    camera: ["За гидроциклом", "Ближе к гонщице", "Широкий обзор"],
    quality: {
      auto: "Подстраивается под частоту кадров",
      low: "Минимальная нагрузка",
      medium: "Баланс качества и скорости",
      high: "Подробные тени и отражения",
      ultra: "Максимальная детализация",
    },
  };
  const info = (key, id) => {
    if (key === "weather") {
      const w = SeaRace.weather.presets[id];
      return `Ветер ${String(w.wind).replace(".", ",")} м/с`;
    }
    if (key === "index") return SeaRace.weather.presets[SeaRace.tracks[id].weather].name;
    if (key === "laps") return "";
    return subtitles[key]?.[id] || "";
  };
  function glyph(key, id) {
    if (key === "difficulty" || key === "quality") {
      const keys = Object.keys(names[key]);
      if (id === "auto") return icon("settings", 18);
      const n = key === "difficulty" ? 3 : 4;
      const active = keys.indexOf(id) + (key === "difficulty" ? 1 : 0);
      return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">${Array.from({ length: n }, (_, i) => `<path d="M${3 + i * 5} 20v-${5 + 4 * i}h3.5V20Z" opacity="${i < active ? 1 : 0.2}"/>`).join("")}</svg>`;
    }
    if (key === "weather") {
      const w = SeaRace.weather.presets[id];
      if (w.night)
        return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/></svg>';
      return icon(
        w.storm
          ? "bolt"
          : w.rain || w.snow || w.id === "fog"
            ? "cloud"
            : w.clouds < 0.5 || id === "sunset"
              ? "sun"
              : "wave",
        18,
      );
    }
    return icon({ index: "pin", camera: "camera", laps: "flag" }[key], 18);
  }
  const chevron =
    '<svg class="chevron" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="m5 8 5 5 5-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const content = (k, v) => `<i>${glyph(k, v)}</i><span>${names[k][v]}</span>${chevron}`;
  function trigger(key, value) {
    const button = `<button type="button" class="setting-choice" value="${value}" data-option="${key}" data-action="choose" data-value="${key}"
       aria-label="${labels[key]} · ${names[key][value]}" aria-haspopup="dialog" aria-expanded="false">${content(key, String(value))}</button>`;
    if (key === "index") return button;
    return `<div class="row"><span>${labels[key]}</span>${button}</div>`;
  }
  function place(popup, anchor) {
    const r = anchor.getBoundingClientRect();
    const w = popup.offsetWidth,
      h = popup.offsetHeight;
    const x = r.right - w;
    const y =
      innerHeight - r.bottom > h + 14
        ? r.bottom + 6
        : r.top > h + 14
          ? r.top - h - 6
          : r.top - (h - r.height) / 2;
    popup.style.left = clamp(x, 8, Math.max(8, innerWidth - w - 8)) + "px";
    popup.style.top = clamp(y, 8, Math.max(8, innerHeight - h - 8)) + "px";
  }
  class Choices {
    static trigger = trigger;
    static range(el) {
      const ratio = clamp((Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min) || 1));
      el.style.setProperty("--fill", 100 * ratio + "%");
      if (el.dataset.option === "volume") el.previousElementSibling.textContent = el.value + "%";
    }
    constructor(app) {
      this.app = app;
      this.place = () => {
        if (this.dialog) place(this.dialog, this.anchor);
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
      const key = el.dataset.option,
        ids = Object.keys(names[key]);
      this.choose(el, key, ids[(ids.indexOf(el.value) + dir + ids.length) % ids.length]);
    }
    choose(el, key, id) {
      if (el.value === id) return;
      el.value = id;
      el.innerHTML = content(key, id);
      el.setAttribute("aria-label", labels[key] + " · " + names[key][id]);
      this.app.audio.play("select");
      this.app.option(key, id);
    }
    open(key) {
      if (this.dialog || !Object.hasOwn(names, key)) return;
      const anchor = this.app.panel.querySelector(`[data-option="${key}"]`);
      if (!anchor) return;
      this.anchor = anchor;
      this.search = "";
      const d = document.createElement("dialog");
      this.dialog = d;
      d.className = "picker-popup race-options";
      d.id = "options";
      d.setAttribute("aria-labelledby", "option-title");
      const entries = Object.entries(names[key]);
      const rows = entries.map(([value, name]) => {
        const note = info(key, value);
        return `<button type="button" role="option" data-choice="${value}" aria-selected="${value === anchor.value}">
          <i>${glyph(key, value)}</i><span>${name}${note ? `<small>${note}</small>` : ""}</span>${icon("check", 18)}</button>`;
      });
      d.innerHTML = `<header><div><div class="eyebrow">${key === "camera" || key === "quality" ? "Изображение" : "Параметры гонки"}</div><h3 id="option-title">${labels[key]}</h3></div>
        <button type="button" aria-label="Закрыть" class="dismiss">${icon("close", 17)}</button></header>
        <div class="choice-list" role="listbox" aria-label="${labels[key]}">${rows.join("")}</div>`;
      document.body.append(d);
      anchor.setAttribute("aria-expanded", "true");
      anchor.setAttribute("aria-controls", d.id);
      d.oncancel = (e) => {
        e.preventDefault();
        this.close();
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
          this.close();
          return;
        }
        if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
        const buttons = [...d.querySelectorAll("[data-choice]")];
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
        if (e.key.length === 1 && e.key !== " ") {
          const now = performance.now();
          if (now - this.lastTyped > 700) this.search = "";
          this.search += e.key.toLowerCase();
          this.lastTyped = now;
          cursor = entries.findIndex(([, s]) =>
            s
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
      d.showModal();
      this.place();
      window.addEventListener("resize", this.place);
      const selected = d.querySelector('[aria-selected="true"]');
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: "nearest" });
    }
    close() {
      if (!this.dialog) return;
      window.removeEventListener("resize", this.place);
      this.dialog.close();
      this.dialog.remove();
      this.dialog = null;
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
