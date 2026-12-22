"use strict";

SeaRace.Designs = (() => {
  const { zones, finishes, shapes, areas, maxLayers, layer, appearance } = SeaRace.customize;
  const { paints } = SeaRace.profile;
  const { icon } = SeaRace;
  const hues = [
    "#f65014",
    "#f3f5ff",
    "#19212c",
    "#070a0f",
    "#889cac",
    "#fa3b47",
    "#f2108c",
    "#833fea",
    "#1159ff",
    "#00cbe9",
    "#19ee96",
    "#affe21",
    "#ffdf12",
    "#bc702a",
    "#652322",
    "#203246",
  ];
  const styleMarks = [
    "slashes",
    "star",
    "arrows",
    "wave",
    "flame",
    "fins",
    "wings",
    "checker",
    "bolt",
    "sun",
  ];
  const palette = (key, values, selected) =>
    `<div class="palette">${values.map((value) => `<button data-action="${key}" data-value="${value}" aria-label="Цвет ${value}" style="--swatch:${value}" class="swatch ${value === selected ? "chosen" : ""}">${value === selected ? icon("check", 16) : ""}</button>`).join("")}</div>`;
  const input = (key, label, min, max, value, unit = "") =>
    `<label class="adjust">${label}<input type="range" min="${min}" max="${max}" value="${value}" data-design="${key}"><output>${value}${unit}</output></label>`;
  const choose = (key, values, current) =>
    `<div class="chips">${Object.entries(values)
      .map(
        ([k, name]) =>
          `<button class="${String(current) === k ? "picked" : ""}" data-action="${key}" data-value="${k}">${name}</button>`,
      )
      .join("")}</div>`;

  // Paint is a working copy until explicitly applied. Model purchases, setting
  // changes or laps never modify a style on a different hull.
  class Designs {
    constructor(profile, orbit) {
      this.p = profile;
      this.orbit = orbit;
      this.zone = "body";
      this.index = 0;
      this.reset();
    }
    reset() {
      this.look = appearance(this.p.settings.vehicle, this.p.current.look);
      this.index = Math.max(0, this.look.decals.length - 1);
    }
    get active() {
      return this.look.decals[this.index];
    }
    get dirty() {
      return JSON.stringify(this.p.current.look) !== JSON.stringify(this.look);
    }
    get withRider() {
      return ["suit", "helmet", "glass"].includes(this.zone);
    }
    target(tab) {
      if (tab === "decals") return this.active?.area || "both";
      if (tab === "paint") return this.zone === "glass" ? "visor" : this.zone;
      return "model";
    }

    paint() {
      const selected = this.look.colors[this.zone];
      const number =
        this.zone === "suit"
          ? `<label class="row shirt-id">Номер на жилете<input type="text" autocomplete="off" spellcheck="false" inputmode="numeric" pattern="[0-9]{2}" maxlength="2" data-design="jersey" value="${SeaRace.ui.two(this.look.jersey)}"></label>`
          : "";
      return `<h3>Зона окраски</h3>${choose("zone", zones, this.zone)}
        ${number}
        ${SeaRace.Pickers.trigger("color", selected)}
        ${palette("color", hues, selected)}
        <h3>Покрытие корпуса</h3>${choose("finish", finishes, this.look.finish)}
        <button class="text-button quiet" data-action="factory">${icon("replay", 17)} Вернуть заводские цвета</button>`;
    }
    decals() {
      const layers = this.look.decals,
        d = this.active;
      const list = layers
        .map(
          (
            l,
            i,
          ) => `<button class="layer ${i === this.index ? "picked" : ""}" data-action="layer" data-value="${i}">
        <i style="background:${l.color}"></i>${i + 1} · ${shapes[l.type]}</button>`,
        )
        .join("");
      const full = layers.length >= maxLayers ? "disabled" : "";
      return `<div class="layerbar"><h3>Слои · ${layers.length} / ${maxLayers}</h3>
        <button class="add-layer" data-action="add" ${full}>+ Добавить</button></div>
        <div class="layers">${list}</div>
        ${
          d
            ? `<div class="layer-tools">
          <button data-action="move" data-value="-1" aria-label="Слой ниже" ${this.index ? "" : "disabled"}>${icon("down", 16)}</button>
          <button data-action="move" data-value="1" aria-label="Слой выше" ${this.index === layers.length - 1 ? "disabled" : ""}>${icon("up", 16)}</button>
          <button data-action="duplicate" ${full}>Копия</button><button data-action="delete">Удалить</button></div>
          <div class="split-row">${SeaRace.Pickers.trigger("type", d.type)}${SeaRace.Pickers.trigger("area", d.area)}</div>
          ${["text", "number"].includes(d.type) ? `<label class="row">${shapes[d.type]}<input aria-label="Текст наклейки" maxlength="${d.type === "text" ? 12 : 3}" data-design="text" type="text" autocomplete="off" spellcheck="false" value="${d.text}"></label>` : ""}
          ${SeaRace.Pickers.trigger("ink", d.color)}
          ${input("x", "По горизонтали", -100, 100, d.x)}
          ${input("y", "По вертикали", -100, 100, d.y)}
          ${input("size", "Масштаб", 10, 250, d.size, "%")}
          ${input("angle", "Поворот", -180, 180, d.angle, "°")}
          ${input("opacity", "Плотность", 5, 100, d.opacity, "%")}`
            : `<p class="small">Выбери первый рисунок. Каждый слой можно перенести, развернуть или перекрасить.</p>
          <div class="symbol-grid">${Object.entries(shapes)
            .map(
              ([key, title]) =>
                `<button data-action="add" data-value="${key}"><canvas data-mark="${key}" width="136" height="66"></canvas>${title}</button>`,
            )
            .join("")}</div>`
        }`;
    }
    icons(panel) {
      for (const canvas of panel.querySelectorAll("[data-mark]")) {
        const ctx = canvas.getContext("2d");
        ctx.translate(68, 33);
        ctx.scale(0.41, 0.41);
        SeaRace.livery.symbol(ctx, layer({ type: canvas.dataset.mark, color: "#abfcff" }));
      }
    }
    styles() {
      const presets = paints
        .map(({ name, hex, stages }, i) => {
          const locked = this.p.unlockedStages < stages;
          return `<button data-action="preset" data-value="${i}" ${locked ? "disabled" : ""}><i style="background:${hex}"></i>${name}${locked ? `<small>${icon("lock", 13)} ${stages}</small>` : ""}</button>`;
        })
        .join("");
      const slots = this.p.current.styles
        .map(
          (item, i) => `<div class="row saved-look"><b>${i + 1}</b>
       ${item ? `<i style="background:linear-gradient(115deg,${item.colors.body} 50%,${item.colors.trim} 50%)"></i><span>${item.decals.length} сл.</span>` : "<span>Пусто</span>"}
       <button data-action="store" data-value="${i}">${item ? "Заменить" : "Записать"}</button>
       <button data-action="load" data-value="${i}" ${item ? "" : "disabled"}>Примерить</button></div>`,
        )
        .join("");
      return `<h3>Готовые стили</h3><div class="presets">${presets}</div>
        <p class="small">Каждые четыре этапа карьеры открывают новый стиль.</p>
        <h3>Сохранённые варианты</h3>${slots}<p class="small">Вариант хранит цвета, покрытие и все наклейки этой модели.</p>`;
    }
    color(hex) {
      this.look.colors[this.zone] = hex;
    }
    set(key, value) {
      const i = +value,
        arr = this.look.decals;
      switch (key) {
        case "color":
          this.color(value);
          break;
        case "finish":
          this.look.finish = i;
          this.zone = "body";
          break;
        case "zone":
          this.zone = value;
          break;
        case "factory":
          this.look.colors = appearance(this.p.settings.vehicle).colors;
          break;
        case "layer":
          this.index = i;
          break;
        case "add":
          if (arr.length >= maxLayers) break;
          this.index = arr.length;
          arr.push(
            layer({
              type: value || "bolt",
              area: this.active?.area || arr.at(-1)?.area || "both",
              x: arr.length ? Math.max(-61, 42 - arr.length * 12) : 0,
              y: 0,
            }),
          );
          break;
        case "duplicate":
          if (this.active && arr.length < maxLayers) {
            arr.push(layer({ ...this.active, x: this.active.x - 16 }));
            this.index = arr.length - 1;
          }
          break;
        case "move": {
          const j = this.index + i;
          if (!arr[j]) break;
          [arr[this.index], arr[j]] = [arr[j], arr[this.index]];
          this.index = j;
          break;
        }
        case "delete":
          arr.splice(this.index, 1);
          this.index = Math.max(0, this.index - 1);
          break;
        case "store":
          this.p.storeStyle(i, this.look);
          break;
        case "load":
          this.look = appearance(this.p.settings.vehicle, this.p.current.styles[i]);
          this.index = 0;
          break;
        case "preset": {
          const preset = paints[i];
          if (!preset || this.p.unlockedStages < preset.stages) break;
          this.look = appearance(this.p.settings.vehicle);
          this.colorPreset(i, preset);
          break;
        }
        case "apply":
          this.p.paint(this.look);
          this.reset();
          break;
        case "cancel":
          this.reset();
          break;
        default:
          return false;
      }
      return true;
    }
    colorPreset(i, preset) {
      const { colors } = this.look;
      const bright = i % 3 !== 1;
      colors.body = preset.hex;
      colors.helmet = preset.hex;
      colors.trim = bright ? "#fff1c8" : "#151e35";
      colors.base = i % 2 ? "#162243" : "#16181d";
      colors.suit = i < 4 ? colors.body : colors.trim;
      colors.grip = i % 2 ? colors.body : "#212626";
      this.look.finish = [0, 2, 1, 3, 2, 4, 3, 5, 2, 3][i];
      if (i === 8)
        Object.assign(colors, {
          trim: "#ff8d24",
          base: "#180e18",
          seat: "#270e17",
          metal: "#d3a075",
          suit: "#bf202a",
          grip: "#ed6339",
          glass: "#ff9116",
        });
      if (i === 9)
        Object.assign(colors, {
          trim: "#50ffdf",
          base: "#0c0c31",
          seat: "#2e1759",
          metal: "#bacaff",
          suit: "#00bfac",
          grip: "#25eecf",
          glass: "#8451ff",
        });
      this.look.decals = [
        layer({ type: styleMarks[i], color: colors.trim, x: -14, y: 4, size: 152 }),
        layer({
          type: "number",
          text: String(10 + i * 7),
          area: "top",
          color: colors.trim,
          size: 141,
          angle: 0,
        }),
      ];
      this.index = 0;
    }
    update(el, final) {
      const k = el.dataset.design,
        value = el.value;
      if (k === "jersey") {
        const digits = value.replace(/[^0-9]/g, "").slice(0, 2);
        this.look.jersey = Number(digits);
        el.value = final ? SeaRace.ui.two(this.look.jersey) : digits;
        if (this.orbit.key !== "jersey") this.orbit.mark("jersey");
        return false;
      }
      const d = this.active;
      if (!d) return false;
      if (k === "text") {
        d.text = layer({ ...d, text: value }).text;
        if (final) el.value = d.text;
      } else {
        d[k] = +value;
        el.nextElementSibling.textContent =
          value + (k === "angle" ? "°" : ["size", "opacity"].includes(k) ? "%" : "");
      }
      return false;
    }
  }
  return Designs;
})();
