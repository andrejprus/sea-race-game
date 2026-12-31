"use strict";

SeaRace.Pickers = (() => {
  const { clamp } = SeaRace.math;
  const { areas, shapes, zones, layer } = SeaRace.customize;
  const { icon } = SeaRace;
  const entries = { type: shapes, area: areas };
  const titles = { area: "Расположение", type: "Рисунок", ink: "Цвет наклейки", color: "Свой цвет" };
  const strip = {
    both: "M11 13 6 22 7 31H12L10 22 14 12ZM25 13 30 22 29 31H24L26 22 22 12Z",
    left: "M11 13 6 22 7 31H12L10 22 14 12Z",
    right: "M25 13 30 22 29 31H24L26 22 22 12Z",
    top: "M13 14Q14 7 18 5Q22 7 23 14L18 17Z",
    back: "M8 28H28V32H8Z",
  };
  function glyph(key, id) {
    if (key === "type")
      return `<canvas data-mark="${id}" aria-hidden="true" width="136" height="66"></canvas>`;
    return `<svg aria-hidden="true" viewBox="0 0 36 36"><path d="M18 3Q10 7 6 21L7 32Q18 35 29 32L30 21Q26 7 18 3Z" fill="#163a56" stroke="#7193ac" stroke-width="1.5"/><path d="M15 17H21L23 26H13Z" fill="#6c8da9"/><path fill="currentColor" d="${strip[id]}"/></svg>`;
  }

  function hsv(hex) {
    const [r, g, b] = SeaRace.fleet.rgb(hex);
    const v = Math.max(r, g, b),
      delta = v - Math.min(r, g, b);
    let h = 0;
    if (delta) h = v === r ? (g - b) / delta : v === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    return { h: (h * 60 + 360) % 360, s: v ? delta / v : 0, v };
  }
  function hex({ h, s, v }) {
    const channel = (n) => {
      const k = (n + h / 60) % 6;
      const light = v - v * s * clamp(Math.min(k, 4 - k));
      return Math.round(light * 255)
        .toString(16)
        .padStart(2, "0");
    };
    return "#" + channel(5) + channel(3) + channel(1);
  }
  const parse = (text) => {
    const normalized = text.trim().toLowerCase().replace(/^#/, "");
    return /^[0-9a-f]{6}$/.test(normalized) ? "#" + normalized : null;
  };

  class Pickers {
    constructor(garage) {
      this.garage = garage;
      this.place = this.place.bind(this);
    }

    static trigger(key, value) {
      const choice = entries[key];
      const label = choice ? choice[value] : value.toUpperCase();
      const content = choice
        ? `<span>${titles[key]}</span><b>${label}</b>${icon("down", 16)}`
        : `<span>${titles[key]}</span><strong>${label}</strong><i style="--pigment:${value}">${icon("right", 15)}</i>`;
      return `<button type="button" class="${choice ? "design-select" : "custom-ink"}" data-action="picker" data-value="${key}" aria-label="${titles[key]} · ${label}" aria-haspopup="dialog" aria-expanded="false">${content}</button>`;
    }
    open(key) {
      if (this.dialog || !Object.hasOwn(titles, key)) return;
      const g = this.garage,
        d = g.designs;
      if (key !== "color" && !d.active) return;
      this.key = key;
      this.anchor = g.el.querySelector(`[data-action="picker"][data-value="${key}"]`);
      this.anchor.setAttribute("aria-expanded", "true");
      const dialog = document.createElement("dialog");
      this.dialog = dialog;
      this.original =
        key === "color" ? d.look.colors[d.zone] : key === "ink" ? d.active.color : d.active[key];
      const menu = entries[key];
      const title = key === "color" ? zones[d.zone] : titles[key];
      dialog.className = menu ? "picker-popup choice-popup" : "picker-popup color-popup";
      dialog.setAttribute("aria-labelledby", "pick-label");
      dialog.innerHTML = `<header><div><div class="eyebrow">${menu ? "Наклейки" : "Палитра"}</div><h3 id="pick-label">${title}</h3></div>
        <button aria-label="Закрыть" class="dismiss">×</button></header>${menu ? this.list(menu) : this.editor()}`;
      document.body.append(dialog);
      dialog.querySelector(".dismiss").onclick = () => this.close();
      dialog.oncancel = (event) => {
        event.preventDefault();
        this.close();
      };
      dialog.addEventListener("pointerdown", (e) => {
        if (e.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          this.close();
      });
      dialog.addEventListener("keydown", (event) => this.keyboard(event));
      dialog.showModal();
      if (menu) {
        d.icons(dialog);
        for (const el of dialog.querySelectorAll("[data-pick]")) {
          el.onclick = () => {
            d.look.decals[d.index] = layer({ ...d.active, [key]: el.dataset.pick });
            if (key === "area") g.target();
            this.close(true);
          };
        }
      } else this.bindColor();
      this.place();
      window.addEventListener("resize", this.place);
      const current =
        dialog.querySelector('[aria-selected="true"]') || dialog.querySelector(".sv-field");
      current.focus({ preventScroll: true });
      if (menu) current.scrollIntoView({ block: "nearest" });
    }
    list(options) {
      return `<div class="choice-list" role="listbox" aria-label="${titles[this.key]}">
        ${Object.entries(options)
          .filter(([v]) => v !== "champion" || this.garage.p.champion)
          .map(
            ([v, name]) =>
              `<button type="button" role="option" data-pick="${v}" aria-selected="${v === this.original}">${glyph(this.key, v)}<span>${name}</span>${icon("check", 18)}</button>`,
          )
          .join("")}</div>`;
    }
    place() {
      if (!this.dialog) return;
      const popup = this.dialog;
      const menu = !!entries[this.key];
      const rect = this.anchor.getBoundingClientRect();
      const panel = this.garage.el.querySelector(".counter").getBoundingClientRect();
      const w = popup.offsetWidth,
        h = popup.offsetHeight;
      const x = menu
        ? this.key === "area"
          ? rect.right - w
          : rect.left
        : panel.x + (panel.width - w) / 2;
      const below = innerHeight - rect.bottom - 8;
      const y = menu
        ? below >= h + 4
          ? rect.bottom + 5
          : rect.top > h + 12
            ? rect.top - h - 5
            : rect.y - h * 0.46
        : panel.top + (panel.height - h) / 2;
      popup.style.left = clamp(x, 8, Math.max(8, innerWidth - w - 8)) + "px";
      popup.style.top = clamp(y, 8, Math.max(8, innerHeight - h - 8)) + "px";
    }
    close(confirm = false) {
      if (!this.dialog) return;
      const { garage: g, key, dialog } = this;
      if (!entries[key] && !confirm) this.preview(this.original);
      window.removeEventListener("resize", this.place);
      this.dialog = null;
      dialog.close();
      dialog.remove();
      this.anchor.setAttribute("aria-expanded", "false");
      if (confirm) g.render(true);
      this.anchor = null;
      g.el.querySelector(`[data-action="picker"][data-value="${key}"]`)?.focus({ preventScroll: true });
      g.catchUp();
    }
    accept() {
      if (!this.dialog) return;
      if (entries[this.key]) {
        const active = this.dialog.querySelector("[data-pick]:focus");
        (active || this.dialog.querySelector('[aria-selected="true"]')).click();
      } else if (!this.dialog.querySelector(".confirm-ink").disabled) this.close(true);
    }
    keyboard(e) {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        this.close();
        return;
      }
      if (!entries[this.key]) {
        if (e.key === "Enter" && e.target.tagName !== "BUTTON") {
          e.preventDefault();
          this.accept();
        }
        return;
      }
      const buttons = [...this.dialog.querySelectorAll("[data-pick]")];
      const i = buttons.indexOf(document.activeElement);
      const next = {
        ArrowDown: i + 1,
        ArrowRight: i + 1,
        ArrowUp: i - 1,
        ArrowLeft: i - 1,
        Home: 0,
        End: buttons.length - 1,
      };
      if (!Object.hasOwn(next, e.key)) return;
      e.preventDefault();
      buttons[(next[e.key] + buttons.length) % buttons.length].focus();
    }
    editor() {
      return `<div class="ink-main">
        <div class="sv-field" tabindex="0" role="group" aria-label="Насыщенность и яркость. Управляйте стрелками"><i></i></div>
        <label class="spectrum"><span class="ink-hue">Тон</span><input aria-label="Цветовой тон" type="range" min="0" max="359" step="1"></label>
        <div class="ink-metrics">
         <label><span>HEX</span><input aria-label="HEX" type="text" spellcheck="false" maxlength="7" autocapitalize="characters" autocomplete="off"></label>
         <label>Насыщ.<input aria-label="Насыщенность" type="number" step="1" min="0" max="100"></label>
         <label>Яркость<input aria-label="Яркость" type="number" step="1" min="0" max="100"></label>
        </div>
        <div class="ink-compare"><button class="ink-reset"><i></i>Исходный</button>${icon("right", 18)}<span><i></i>Новый</span></div>
      </div>
      <footer><button class="ink-cancel">Отмена</button><button class="confirm-ink action primary">Выбрать ${icon("check", 17)}</button></footer>`;
    }

    preview(value) {
      const d = this.garage.designs;
      if (this.key === "color") d.color(value);
      else d.active.color = value;
      this.garage.sync();
    }
    bindColor() {
      const dlg = this.dialog;
      const query = (s) => dlg.querySelector(s);
      const pad = query(".sv-field");
      const [hue, code, sat, brightness] = dlg.querySelectorAll("input");
      let values = hsv(this.original);
      const invalid = (el) => {
        el.setAttribute("aria-invalid", "true");
        query(".confirm-ink").disabled = true;
      };
      const refresh = (el = null) => {
        const value = hex(values);
        for (const input of [code, sat, brightness]) input.removeAttribute("aria-invalid");
        query(".confirm-ink").disabled = false;
        if (el !== code) code.value = value.toUpperCase();
        if (el !== sat) sat.value = Math.round(values.s * 100);
        if (el !== brightness) brightness.value = Math.round(values.v * 100);
        hue.value = Math.round(values.h) % 360;
        query(".ink-hue").textContent = hue.value + "°";
        pad.style.setProperty("--hue", values.h);
        pad.style.setProperty("--tone", value);
        const point = pad.firstElementChild;
        point.style.left = values.s * 100 + "%";
        point.style.top = (1 - values.v) * 100 + "%";
        query(".ink-compare span i").style.background = value;
        this.preview(value);
      };
      const pick = (e) => {
        const r = pad.getBoundingClientRect();
        values.s = clamp((e.clientX - r.left) / r.width);
        values.v = 1 - clamp((e.clientY - r.top) / r.height);
        refresh();
      };
      pad.onpointerdown = (e) => {
        if (e.button !== 0) return;
        pad.setPointerCapture(e.pointerId);
        pad.focus({ preventScroll: true });
        pick(e);
      };
      pad.onpointermove = (e) => {
        if (pad.hasPointerCapture(e.pointerId)) pick(e);
      };
      pad.onkeydown = (e) => {
        const delta = e.shiftKey ? 0.1 : 0.01;
        if (!e.key.startsWith("Arrow")) return;
        e.preventDefault();
        if (e.key === "ArrowLeft") values.s = clamp(values.s - delta);
        if (e.key === "ArrowRight") values.s = clamp(values.s + delta);
        if (e.key === "ArrowUp") values.v = clamp(values.v + delta);
        if (e.key === "ArrowDown") values.v = clamp(values.v - delta);
        refresh();
      };
      hue.oninput = () => {
        values.h = Number(hue.value);
        refresh();
      };
      code.oninput = () => {
        const color = parse(code.value);
        if (!color) return invalid(code);
        values = hsv(color);
        refresh(code);
      };
      for (const field of [sat, brightness]) {
        field.oninput = () => {
          if (!field.value || !field.validity.valid) return invalid(field);
          values[field === sat ? "s" : "v"] = Number(field.value) * 0.01;
          refresh(field);
        };
      }
      query(".ink-reset i").style.background = this.original;
      query(".ink-reset").onclick = () => {
        values = hsv(this.original);
        refresh();
      };
      query(".ink-cancel").onclick = () => this.close();
      query(".confirm-ink").onclick = () => this.accept();
      refresh();
    }
  }
  return Pickers;
})();
