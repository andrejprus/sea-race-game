"use strict";

SeaRace.ForecastSheet = (() => {
  const { patterns } = SeaRace.forecast;
  const { presets } = SeaRace.weather;
  const { weatherIcon } = SeaRace.Choices;
  const symbol = (id, size = 21) => `<i data-sky="${id}">${weatherIcon(id, size)}</i>`;
  const time = (t) => Math.floor(t / 60) + ":" + SeaRace.ui.two(t % 60);
  const title = "Погода по раундам";
  const anchor = "[data-action=forecast]";
  const names = (ids) => ids.map((id) => presets[id].name).join(", ");
  const tiles = [
    "clear",
    "heat",
    "sunset",
    "breeze",
    "wind",
    "fog",
    "rain",
    "storm",
    "snow",
    "night",
    "aurora",
  ];

  class ForecastSheet extends SeaRace.WorkshopSheet {
    static trigger(c) {
      const strip = c.forecast?.map((id) => symbol(id, 18)).join("");
      const label = strip ? title + " · " + names(c.forecast) : title;
      const button = `<button type="button" class="sky-link" data-action="forecast"
        aria-label="${label}" aria-expanded="false" aria-haspopup="dialog">
        <span>${title}</span>${strip ? `<span class="sky-strip">${strip}</span>` : ""}
        ${SeaRace.icon("right", 16)}</button>`;
      return strip
        ? `<div class="row sky-active">${button}</div>`
        : SeaRace.Choices.trigger("weather", c.weather, button);
    }
    constructor(app) {
      super(app, "forecast", app.panel.querySelector(anchor));
      this.slot = 0;
      this.ids = (app.routeOptions.forecast || patterns[0].ids).slice();
      this.period = app.routeOptions.period;
    }
    get previewWeather() {
      return this.ids[this.slot];
    }
    draw() {
      const steps = this.ids.map(
        (_, i) => `<button data-cmd="round" data-arg="${i + 1}"><b>${i + 1}</b><span></span></button>`,
      );
      const choices = tiles.map(
        (id) =>
          `<button data-cmd="sky" data-arg="${id}">${symbol(id)}<span>${presets[id].name}</span></button>`,
      );
      const list = patterns.map(
        ({ name, icon, ids }, i) =>
          `<button data-cmd="pattern" data-arg="${i + 1}" aria-label="${name} · ${names(ids)}">
           ${symbol(icon, 19)}<span>${name}</span>
         </button>`,
      );
      this.el.innerHTML =
        this.header(title, "Выбери раунд и погоду для него") +
        `<div class="sky-schedule">
          <div class="sky-timeline" role="group" aria-label="Раунды">${steps.join("")}</div>
          <div class="sky-now" role="status" aria-atomic="true"></div>
        </div>
        <div class="sky-scroll">
          <div class="sky-choices" role="group" aria-label="Погода">${choices.join("")}</div>
          <h3>Готовые сценарии</h3>
          <div class="sky-patterns" role="group" aria-label="Сценарии на пять раундов">${list.join("")}</div>
          <p>В начале следующего раунда погода плавно меняется за ${SeaRace.forecast.duration(this.period)} с.</p>
        </div>
        <footer>
          <button data-cmd="fixed" aria-label="Одна погода · ${presets[this.app.routeOptions.weather].name}">Одна погода</button>
          <button class="book-primary" data-cmd="apply">Применить ${SeaRace.icon("check", 18)}</button>
        </footer>`;
      this.el.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        e.stopPropagation();
        this.slot = (this.slot + (e.key === "ArrowRight" ? 1 : 4)) % 5;
        this.update();
        this.focus("[data-cmd=round][aria-pressed=true]");
      });
      this.update();
      this.watch(".sky-scroll");
    }
    update() {
      const w = presets[this.previewWeather];
      const start = this.slot * this.period;
      this.el.querySelector(".sky-now").innerHTML =
        `<strong>${w.name}</strong><span>${String(w.wind).replace(".", ",")} м/с</span>
         <span>${time(start)} – ${time(start + this.period)}</span>`;
      for (const button of this.el.querySelectorAll("[data-arg]")) {
        const { cmd, arg } = button.dataset;
        let active;
        if (cmd === "round") {
          const i = Number(arg) - 1;
          const id = this.ids[i];
          button.querySelector("span").innerHTML = symbol(id, 24);
          button.setAttribute("aria-label", `Раунд ${arg} · ${presets[id].name}`);
          active = i === this.slot;
        } else if (cmd === "sky") active = arg === w.id;
        else active = patterns[Number(arg) - 1].ids.every((id, i) => id === this.ids[i]);
        button.setAttribute("aria-pressed", active);
      }
    }
    focus(selector = "[data-cmd=round][aria-pressed=true]") {
      super.focus(selector);
    }
    act(command, arg) {
      if (command === "back") return this.back();
      if (command === "apply" || command === "fixed") return this.save(command === "apply");
      if (command === "round") this.slot = Number(arg) - 1;
      else if (command === "sky") this.ids[this.slot] = arg;
      else if (command === "pattern") this.ids = patterns[Number(arg) - 1].ids.slice();
      this.update();
    }
    save(enabled) {
      const app = this.app;
      const scroll = app.panel.querySelector(".sheet-main").scrollTop;
      app.profile.sync();
      if (enabled) app.routeOptions.forecast = this.ids.slice();
      else delete app.routeOptions.forecast;
      app.profile.save();
      this.close();
      app.preview.config = app.config();
      app.panels.render("knockout");
      app.panel.querySelector(".sheet-main").scrollTop = scroll;
      const button = app.panel.querySelector(anchor);
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: "nearest", behavior: "instant" });
      app.panels.pager.refresh();
      app.align();
    }
  }
  return ForecastSheet;
})();
