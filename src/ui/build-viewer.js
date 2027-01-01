"use strict";

SeaRace.BuildViewer = class BuildViewer {
  constructor(garage) {
    this.g = garage;
    this.position = garage.viewPosition;
    this.originalOrbit = garage.orbit;
    this.keys = SeaRace.fleet.keys.filter((k) => Object.hasOwn(garage.trialParts, k));
    this.index = Math.max(0, this.keys.indexOf(garage.slot));
    this.side = "trial";
  }
  open() {
    const g = this.g;
    const { icon } = SeaRace;
    g.partsView?.disconnect();
    g.partsView = null;
    this.originalOrbit.close();
    g.orbit = new SeaRace.Orbit();
    g.orbit.onManual = () => g.rotationControl();
    const tool = (cmd, name, glyph, arg = "") =>
      `<button class="tool" aria-label="${name}" data-action="${cmd}" data-value="${arg}">${glyph}</button>`;
    g.el.innerHTML = `<div id="orbit" class="build-view" aria-label="Сравнение деталей">
      <div class="build-view-top">
        ${tool("back", "К сборкам", icon("back", 19))}
        <div class="view-sides">
          <button data-action="side" data-value="installed">Установлено</button>
          <button data-action="side" data-value="trial">Примерка</button>
        </div>
      </div>
      <div class="view-target">
        ${this.keys.length > 1 ? tool("detail", "Предыдущая замена", icon("left", 17), -1) : ""}
        <div aria-live="polite"></div>
        ${this.keys.length > 1 ? tool("detail", "Следующая замена", icon("right", 17), 1) : ""}
      </div>
      <div class="orbit-tools">
        ${tool("zoom", "Отдалить", "−", 1.14)}
        ${tool("zoom", "Приблизить", "+", 0.87)}
        ${tool("rotate", "Вращение", "")}
        ${tool("otherSide", "Другой борт", icon("otherSide", 21))}
        ${tool("orbitHome", "Исходный ракурс", icon("camera", 20))}
      </div>
    </div>`;
    g.orbit.attach(g.el.querySelector("#orbit"));
    this.aim();
    this.show("trial");
    g.el.querySelector("[data-action=side][aria-pressed=true]").focus({ preventScroll: true });
  }
  aim(overview = false) {
    // Keep the comparison angle fixed on the new part, including a return to stock.
    const key = this.keys[this.index];
    const level = this.g.trialParts[key] || this.g.installed[key];
    this.g.orbit.mark(key, overview ? undefined : level);
    this.g.rotationControl();
  }
  show(side) {
    this.side = side;
    const g = this.g;
    const key = this.keys[this.index];
    const part = SeaRace.fleet.catalog[key];
    // The viewer never changes installed or trial levels. A toggle updates
    // only the render description, leaving the camera exactly where it is.
    g.tuning = side === "trial" ? { ...g.installed, ...g.trialParts } : { ...g.installed };
    g.motion.select(g);
    const spec = SeaRace.fleet.spec(g.id, g.tuning);
    const detail = part.bonus
      ? `${part.stat} · ${SeaRace.i18n.decimal(100 + g.tuning[key] * part.bonus)}%`
      : `${spec.power} л. с. · ${SeaRace.i18n.decimal(spec.top * 3.6, 1)} км/ч`;
    g.el.querySelector(".view-target div").innerHTML =
      `<span>${part.name} · <bdi dir="ltr">${this.index + 1} / ${this.keys.length}</bdi></span>
       <b>${SeaRace.builds.partName(key, g.tuning[key])}</b><span>${detail}</span>`;
    for (const button of g.el.querySelectorAll("[data-action=side]"))
      button.setAttribute("aria-pressed", button.dataset.value === side);
  }
  act(action, value) {
    const g = this.g;
    switch (action) {
      case "back":
        return this.close();
      case "side":
        return this.show(value);
      case "detail":
        this.index = (this.index + Number(value) + this.keys.length) % this.keys.length;
        this.aim();
        this.show(this.side);
        return;
      case "zoom":
        return g.orbit.zoom(Number(value));
      case "rotate":
        g.orbit.spin(!g.orbit.spinning);
        return g.rotationControl();
      case "otherSide":
        g.orbit.otherSide();
        return g.rotationControl();
      case "orbitHome":
        return this.aim(true);
    }
  }
  close() {
    const g = this.g;
    g.orbit.close();
    g.orbit = this.originalOrbit;
    g.viewer = null;
    g.render(false, this.position);
    new SeaRace.BuildBook(g, "trial").open();
  }
};
