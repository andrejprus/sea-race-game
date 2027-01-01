"use strict";

SeaRace.HelmetStudio = (() => {
  const { types, positions, upgrades, catalog, mounted, position, clearLens } = SeaRace.wardrobe;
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
      this.mine = false;
      this.beforeTrial = null;
    }
    handle(action, key) {
      const f = this.fit;
      if (action === "shell" && Object.hasOwn(types, key)) {
        f.type = key;
        if (key !== "modular") f.flip = false;
      }
      if (action === "chin" && f.type === "modular") f.flip = key === "up";
      if (action === "lens" && this.lens !== null && Object.hasOwn(positions, key)) {
        f.position = key;
        if (key === "none") {
          f.optic = this.p.helmetFor(this.id).optic;
          this.beforeTrial = null;
        } else if (f.flip) f.flip = false;
      }
      if (action === "tier" && upgrades[Number(key)]) f.level = Number(key);
    }
    preview(slot, n) {
      if (slot === "helmet") {
        if (this.id !== n) this.load(n);
      } else {
        if (this.lens === n) return;
        const price = this.p.gearPrice("visor", n);
        if (!Number.isFinite(price) || (this.mine && price)) return;
        // Switching to owned lenses cancels just the unpaid glass, not a
        // change to this helmet or an intentional empty mount.
        if (!price) this.beforeTrial = null;
        else this.beforeTrial ??= { optic: this.fit.optic, position: this.fit.position };
        this.fit.optic = n;
        this.fit.position = "down";
      }
    }
    filter(value) {
      this.mine = value === "mine";
      if (this.mine && this.beforeTrial) {
        Object.assign(this.fit, this.beforeTrial);
        this.beforeTrial = null;
      }
    }
    get lens() {
      return mounted(this.fit);
    }
    get savedLens() {
      if (this.lens === null || this.id !== this.p.data.wardrobe.equipped.helmet) return null;
      return mounted(this.p.helmetFor());
    }
    get status() {
      return this.lens === null
        ? "Без визора"
        : catalog.visor.items[this.lens] + " · " + positions[position(this.fit)].toLowerCase();
    }
    get price() {
      return this.p.quoteHelmet(this.id, this.fit);
    }
    get active() {
      const saved = this.p.helmetFor();
      return (
        this.id === this.p.data.wardrobe.equipped.helmet &&
        this.lens === mounted(saved) &&
        ["type", "flip", "position", "level"].every((key) => this.fit[key] === saved[key])
      );
    }
    equip() {
      const ok = this.p.wearHelmet(this.id, this.fit);
      if (ok) {
        const mine = this.mine;
        this.load(this.id);
        this.mine = mine;
      }
      return ok;
    }
    get hint() {
      if (this.lens !== null && this.fit.flip)
        return "В гонке закрой дугу клавишей J. После этого клавиша H будет управлять визором.";
      const keys = [];
      if (this.lens !== null) keys.push("H — поднять или опустить визор");
      if (this.fit.type === "modular") keys.push("J — открыть или закрыть дугу");
      return keys.length
        ? "В гонке " + keys.join(", ") + "."
        : "Можно ехать без визора или установить стекло.";
    }
    action(visor) {
      if (this.active) return visor ? (this.lens == null ? "Без визора" : "Установлен") : "Выбрано";
      if (this.price) return "Купить";
      const changed = this.id !== this.p.data.wardrobe.equipped.helmet;
      if (!visor || changed) return "Надеть";
      const old = this.p.helmetFor();
      if (this.lens === null && mounted(old) !== null) return "Снять визор";
      if (this.lens !== null && this.lens !== mounted(old)) return "Установить";
      return "Применить";
    }
    quote() {
      const f = this.fit;
      const shell = this.p.gearPrice("helmet", this.id);
      const upgrade = Math.max(0, upgrades[f.level].cost - upgrades[f.unlocked].cost);
      const lens = this.lens === null ? 0 : this.p.gearPrice("visor", this.lens);
      const rows = [
        ["Шлем", shell],
        ["Улучшения", upgrade],
        ["Визор", lens],
      ].filter(([, n]) => n > 0);
      if (!shell && !upgrade) return "";
      return (
        '<div class="head-cost">' +
        rows.map(([k, n]) => `<span>${k} ${number(n)} CR</span>`).join("") +
        "</div>"
      );
    }
    controls(helmet = false) {
      if (this.lens === null) return "";
      const buttons = this.fit.flip
        ? helmet
          ? '<span class="locked-caption">Сначала закрой дугу</span>'
          : '<button data-action="chin" data-value="down" type="button">Закрыть дугу</button>'
        : choices("lens", { down: "Опущен", up: "Поднят" }, position(this.fit));
      return `<div class="chips lens-controls${this.fit.flip ? " locked" : ""}" role="group" aria-label="Управление визором">${buttons}
        <button type="button" class="unmount" data-action="lens" data-value="none" aria-label="Снять визор">Снять</button></div>`;
    }
    catalogHeader() {
      const size = catalog.visor.items.length;
      const owned = this.p.data.wardrobe.owned.visor.length;
      const title = this.lens == null ? "Визоры" : "Визор № " + String(this.lens + 1).padStart(2, "0");
      return `<div class="label-line lens-catalog"><h3>${title}</h3>
        <div role="group" aria-label="Фильтр визоров">
          <button type="button" data-action="lensList" data-value="all" aria-pressed="${!this.mine}">Все <b>${size}</b></button>
          <button type="button" data-action="lensList" data-value="mine" aria-pressed="${this.mine}">Мои <b>${owned}</b></button>
        </div></div>`;
    }
    glassPanel() {
      const f = this.fit,
        empty = this.lens === null;
      const state = position(f);
      const sub = empty
        ? this.id === this.p.data.wardrobe.equipped.helmet && mounted(this.p.helmetFor()) !== null
          ? "Подтверди снятие или отмени примерку."
          : "Выбери стекло ниже, чтобы примерить его."
        : (clearLens(this.lens) ? "Прозрачный" : "Тонированный") +
          " · " +
          (f.flip ? "Поднят вместе с дугой" : positions[state]);
      const name = empty ? "Без визора" : catalog.visor.items[this.lens];
      const active = this.active;
      return `<section class="head-studio visor-fit">
      <div class="lens-head">
        <b>${catalog.helmet.items[this.id]} <small>· ${types[f.type]}</small></b>
        ${active ? "<span>Сохранено</span>" : '<button data-action="undoHead" type="button">Отменить примерку</button>'}
      </div>
      <div class="lens-state" aria-live="polite" data-position="${state}">
        <div><strong>${name}</strong><p>${sub}</p></div>
      </div>
      </section>${this.controls()}`;
    }
    panel(visor) {
      if (visor) return this.glassPanel();
      const f = this.fit;
      const name = catalog.helmet.items[this.id];
      const levels = upgrades.map(({ name, cost }) => {
        const diff = cost - upgrades[f.unlocked].cost;
        return `${name}<small class="${diff > 0 ? "price" : ""}">${diff > 0 ? number(diff) + " CR" : "В наличии"}</small>`;
      });
      return `<section class="head-studio">
        <h3>${name} <span>Конструкция</span></h3>
        <div class="chips">${choices("shell", types, f.type)}</div>
        ${f.type === "modular" ? `<div class="chips hinge">${choices("chin", { down: "Дуга закрыта", up: "Дуга поднята" }, f.flip ? "up" : "down")}</div>` : ""}
        <h3>Визор <span>${this.lens === null ? "Снят" : this.status}</span></h3>
        <div class="chips lens-link"><button type="button" data-action="openVisors">${this.lens === null ? "Выбрать визор" : "Сменить визор"} ›</button></div>
        ${this.controls(true)}
        <h3>Улучшения <span><bdi dir="ltr">${f.level + 1} / ${levels.length}</bdi></span></h3>
        <div class="chips levels">${choices("tier", levels, f.level)}</div>
        <p>${upgrades[f.level].detail}</p>
        </section>`;
    }
  }
  return HelmetStudio;
})();
