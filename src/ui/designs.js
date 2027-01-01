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
      this.styleGroup = "all";
      this.index = 0;
      this.reset();
    }
    reset() {
      this.previewId = null;
      // The draft belongs to this model, whatever another tab selects next.
      this.vehicle = this.p.settings.vehicle;
      this.look = appearance(this.vehicle, this.car.look);
      this.index = Math.max(0, this.look.decals.length - 1);
      this.base = JSON.stringify(this.look);
    }
    get car() {
      return this.p.data.garage[this.vehicle] || SeaRace.customize.setup(this.vehicle);
    }
    get untouched() {
      return this.previewId === null && JSON.stringify(this.look) === this.base;
    }
    get active() {
      return this.look.decals[this.index];
    }
    get selectedStyle() {
      if (this.previewId !== null) return this.previewId;
      return SeaRace.styleCatalog.identify(this.vehicle, this.look);
    }
    get cost() {
      return this.previewId === null ? 0 : this.p.stylePrice(this.previewId);
    }
    get dirty() {
      return this.cost > 0 || JSON.stringify(this.car.look) !== JSON.stringify(this.look);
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
      const position = this.zone === "glass" ? SeaRace.wardrobe.position(this.p.helmetFor()) : null;
      const glassHint =
        position === "none"
          ? "Визор снят. Цвет показан на образце. Установить стекло можно в экипировке."
          : position === "up"
            ? "Стекло опущено для примерки. В гонке визор останется поднятым."
            : "";
      const number =
        this.zone === "suit"
          ? `<label class="row shirt-id">Номер на жилете<input type="text" autocomplete="off" spellcheck="false" inputmode="numeric" pattern="[0-9]{2}" maxlength="2" data-design="jersey" value="${SeaRace.ui.two(this.look.jersey)}"></label>`
          : "";
      return `<h3>Зона окраски</h3>${choose("zone", zones, this.zone)}
        ${number}
        ${glassHint ? `<p class="small">${glassHint}</p>` : ""}
        ${SeaRace.Pickers.trigger("color", selected)}
        ${palette("color", hues, selected)}
        <h3>Покрытие корпуса</h3>${choose("finish", finishes, this.look.finish)}
        <button class="text-button quiet" data-action="factory">${icon("replay", 17)} Вернуть заводские цвета</button>`;
    }
    championLayer(full) {
      const owned = this.p.champion;
      const count = SeaRace.knockoutCup.total(this.p.data.knockout, 1);
      const slot = this.look.decals.findIndex((d) => d.type === "champion") + 1;
      const note = !owned
        ? `«На вылет» · Золото ${count}/${SeaRace.knockoutCup.championTarget}`
        : slot
          ? `Уже добавлена · слой ${slot}`
          : full
            ? "Освободи один слой"
            : "Добавить на оба борта";
      return `<button type="button" class="champion-layer" data-action="add" data-value="champion" ${owned && !slot && !full ? "" : "disabled"}>
        <canvas data-mark="champion" width="136" height="66" aria-hidden="true"></canvas>
        <span><b>Чемпион</b>${note}</span>${icon(!owned ? "lock" : slot ? "check" : full ? "medal" : "plus", 18)}
      </button>`;
    }
    layerBar() {
      const n = this.look.decals.length;
      return `<div class="layerbar">
        <h3>Слои · ${n}/${maxLayers}</h3>
        <button class="add-layer" data-action="add" ${n >= maxLayers ? "disabled" : ""}>+ Добавить</button>
        <button class="sheet-next" data-action="decalsPage" hidden></button>
      </div>`;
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
      return `${this.championLayer(full)}
        <div class="layers">${list}</div>
        ${
          d
            ? `<div class="layer-tools">
          <button data-action="move" data-value="-1" aria-label="Слой ниже" ${this.index ? "" : "disabled"}>${icon("down", 16)}</button>
          <button data-action="move" data-value="1" aria-label="Слой выше" ${this.index === layers.length - 1 ? "disabled" : ""}>${icon("up", 16)}</button>
          <button data-action="duplicate" ${full}>Копия</button><button data-action="delete">Удалить</button></div>
          <div class="split-row">${SeaRace.Pickers.trigger("type", d.type)}${SeaRace.Pickers.trigger("area", d.area)}</div>
          ${["text", "number"].includes(d.type) ? `<label class="row">${shapes[d.type]}<input aria-label="Текст наклейки" maxlength="${d.type === "text" ? 12 : 3}" data-design="text" type="text" autocomplete="off" spellcheck="false" value="${d.text}"></label>` : ""}
          <button type="button" class="place-launch" data-action="placeDecal" aria-haspopup="dialog" aria-expanded="false">
            ${icon("move", 18)} Разместить на корпусе ${icon("right", 17)}
          </button>
          ${SeaRace.Pickers.trigger("ink", d.color)}
          ${input("x", "По горизонтали", -100, 100, d.x)}
          ${input("y", "По вертикали", -100, 100, d.y)}
          ${input("size", "Масштаб", 10, 250, d.size, "%")}
          ${input("angle", "Поворот", -180, 180, d.angle, "°")}
          ${input("opacity", "Плотность", 5, 100, d.opacity, "%")}`
            : `<p class="small">Выбери первый рисунок. Каждый слой можно перенести, развернуть или перекрасить.</p>
          <div class="symbol-grid">${Object.entries(shapes)
            .filter(([key]) => key !== "champion")
            .map(
              ([key, title]) =>
                `<button data-action="add" data-value="${key}"><canvas data-mark="${key}" width="136" height="66"></canvas>${title}</button>`,
            )
            .join("")}</div>`
        }`;
    }
    icons(panel) {
      SeaRace.StyleCards.mount(panel, this.car.styles);
      for (const canvas of panel.querySelectorAll("[data-mark]")) {
        const ctx = canvas.getContext("2d");
        ctx.translate(68, 33);
        ctx.scale(0.41, 0.41);
        const type = canvas.dataset.mark;
        SeaRace.livery.symbol(ctx, layer({ type, color: type === "champion" ? undefined : "#abfcff" }));
      }
    }
    styles() {
      const header = SeaRace.StyleCards.tabs(this.p, this.styleGroup, this.car.styles);
      if (this.styleGroup !== "saved") {
        const owned = this.styleGroup === "owned";
        const presets = SeaRace.StyleCards.cards(this.p, this.selectedStyle, owned);
        return (
          header +
          presets +
          (owned
            ? ""
            : `<p class="small">После 4, 8, 12 и 16 этапов карьеры ты получаешь скидку 20% на очередной стиль. Если он уже куплен, сумма скидки добавится к призовым.</p>`)
        );
      }
      const slots = this.car.styles
        .map(
          (item, i) => `<div class="row saved-look"><b>${i + 1}</b>
       ${item ? `<span data-saved="${i}" aria-label="Слоёв наклеек — ${item.decals.length}"></span>` : "<span>Пусто</span>"}
       <button data-action="store" data-value="${i}" ${this.cost ? "disabled" : ""}>${item ? "Заменить" : "Записать"}</button>
       <button data-action="load" data-value="${i}" ${item ? "" : "disabled"}>Примерить</button></div>`,
        )
        .join("");
      return `${header}<h3>Сохранённые варианты</h3>${slots}<p class="small">${this.cost ? "Купи стиль, чтобы сохранить свой вариант." : "Вариант хранит цвета, покрытие и все наклейки этой модели."}</p>`;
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
          this.look.colors = appearance(this.vehicle).colors;
          break;
        case "layer":
          this.index = i;
          break;
        case "add":
          if (arr.length >= maxLayers || (value === "champion" && !this.p.champion)) return false;
          this.index = arr.length;
          arr.push(
            layer({
              type: value || "bolt",
              area: this.active?.area || arr.at(-1)?.area || "both",
              x: arr.length ? Math.max(-61, 42 - arr.length * 12) : 0,
              y: 0,
              ...(value === "champion" && { area: "both", x: 0, size: 145 }),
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
          if (this.cost || !this.p.storeStyle(i, this.look, this.vehicle)) return false;
          break;
        case "load":
          if (!this.car.styles[i]) return false;
          this.previewId = null;
          this.look = appearance(this.vehicle, this.car.styles[i]);
          this.index = 0;
          break;
        case "styleGroup":
          if (!["all", "owned", "saved"].includes(value)) return false;
          this.styleGroup = value;
          break;
        case "preset": {
          if (!Number.isInteger(i) || !paints[i]) return false;
          this.previewId = i;
          this.look = SeaRace.styleCatalog.preview(i, this.vehicle, this.look.jersey);
          this.index = 0;
          break;
        }
        case "apply":
          if (!this.p.paint(this.look, this.previewId, this.vehicle)) return false;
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
