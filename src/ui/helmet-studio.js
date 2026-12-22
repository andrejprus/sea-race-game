"use strict";

SeaRace.HelmetStudio = (() => {
  const { types, positions, upgrades, catalog } = SeaRace.wardrobe;
  const { number } = SeaRace.ui;
  function choices(group, items, current) {
    return Object.entries(items)
      .map(
        ([key, title]) =>
          `<button type="button" class="${key === String(current) ? "picked" : ""}" data-action="${group}" data-value="${key}" aria-pressed="${key === String(current)}">${title}</button>`,
      )
      .join("");
  }
  class HelmetStudio {
    constructor(profile) {
      this.p = profile;
      this.load(profile.data.wardrobe.equipped.helmet);
    }
    load(id) {
      this.id = id;
      this.fit = this.p.helmetFor(id);
    }
    handle(action, key) {
      const f = this.fit;
      if (action === "shell" && Object.hasOwn(types, key)) {
        f.type = key;
        if (key !== "modular") f.flip = false;
      }
      if (action === "chin" && f.type === "modular") f.flip = key === "up";
      if (action === "lens" && Object.hasOwn(positions, key)) {
        f.position = key;
        if (key === "none") f.optic = this.p.helmetFor(this.id).optic;
        else f.flip = false;
      }
      if (action === "tier" && upgrades[Number(key)]) f.level = Number(key);
    }
    preview(slot, n) {
      if (slot === "helmet") {
        if (this.id !== n) this.load(n);
      } else {
        this.fit.optic = n;
        this.fit.position = "down";
        this.fit.flip = false;
      }
    }
    get price() {
      return this.p.quoteHelmet(this.id, this.fit);
    }
    get active() {
      const saved = this.p.helmetFor();
      return (
        this.id === this.p.data.wardrobe.equipped.helmet &&
        ["type", "flip", "position", "optic", "level"].every((key) => this.fit[key] === saved[key])
      );
    }
    equip() {
      const ok = this.p.wearHelmet(this.id, this.fit);
      if (ok) this.load(this.id);
      return ok;
    }
    panel(visor) {
      const f = this.fit;
      const name = catalog.helmet.items[this.id];
      const levels = upgrades.map(({ name, cost }) => {
        const diff = cost - upgrades[f.unlocked].cost;
        return `${name}<small>${diff > 0 ? number(diff) + " CR" : "В наличии"}</small>`;
      });
      return `<section class="head-studio">
        <h3>${name} <span>Конструкция</span></h3>
        <div class="chips">${choices("shell", types, f.type)}</div>
        ${f.type === "modular" ? `<div class="chips hinge">${choices("chin", { down: "Дуга закрыта", up: "Дуга поднята" }, f.flip ? "up" : "down")}</div>` : ""}
        <h3>Визор <span>${f.position === "none" ? "Снят" : catalog.visor.items[f.optic]}</span></h3>
        <div class="chips">${choices("lens", positions, f.position)}</div>
        ${
          visor
            ? ""
            : `<h3>Улучшения <span>${f.level + 1} / ${levels.length}</span></h3>
        <div class="chips levels">${choices("tier", levels, f.level)}</div>
        <p>${upgrades[f.level].detail}</p>`
        }
        </section>`;
    }
  }
  return HelmetStudio;
})();
