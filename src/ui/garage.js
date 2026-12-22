"use strict";

SeaRace.Garage = (() => {
  const { byId, two, number } = SeaRace.ui;
  const { icon, fleet, wardrobe, customize } = SeaRace;
  const { vehicles, spec } = fleet;
  const tabs = {
    models: "Салон",
    parts: "Тюнинг",
    paint: "Краска",
    decals: "Наклейки",
    styles: "Стили",
    gear: "Экипировка",
  };
  const idle = {
    id: 0,
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    yaw: 0,
    lean: 0,
    steer: 0,
    speed: 0,
    jump: 0,
    jumpVelocity: 0,
    slip: 0,
    drift: 0,
    turbo: 0,
    impact: 0,
    finishTime: null,
  };
  const credits = (value) => `<span class="credits">${number(value)} <span>CR</span></span>`;
  const chevron = (left, act) =>
    `<button class="tool" aria-label="${left ? "Предыдущая модель" : "Следующая модель"}" data-action="${act}" data-value="${left ? -1 : 1}">${icon(left ? "left" : "right", 19)}</button>`;
  function button(key, label, price = 0, disabled = false) {
    return `<button data-action="${key}" class="action primary" ${disabled ? "disabled" : ""}>${label}${price ? credits(price) : icon("next", 19)}</button>`;
  }
  function bars(after, before) {
    const labels = [
      ["Мощность", (s) => s.power, " л. с.", 680],
      ["Скорость", (s) => s.top * 3.6, " км/ч", 180],
      ["Тяга", (s) => s.thrust, " м/с²", 40],
      ["Сцепление", (s) => s.grip * 12, "", 126],
      ["Турбо", (s) => 1 / s.burn, " с", 10],
    ];
    return `<ul class="bars" aria-label="Сравнение с установленными деталями">${labels
      .map(([label, read, unit, limit]) => {
        const current = read(before),
          proposed = read(after);
        const start = (100 * Math.min(current, proposed)) / limit;
        const change = (100 * Math.abs(proposed - current)) / limit;
        const direction = proposed > current ? "gain" : "loss";
        let precision = unit === " с" || unit === " м/с²" || unit === " км/ч" ? 1 : 0;
        // An exhaust swap may only add a few tenths of a km/h. A mixed
        // preview can be even closer. Keep the signed number and strip in sync.
        while (
          precision < 3 &&
          current !== proposed &&
          current.toFixed(precision) === proposed.toFixed(precision)
        )
          precision++;
        const value = Number(proposed.toFixed(precision));
        const old = Number(current.toFixed(precision));
        const diff = Number((value - old).toFixed(precision));
        const delta =
          change > 1e-8
            ? `<i class="delta ${direction}" style="left:${start}%;width:${change}%"></i>`
            : "";
        return `<li aria-label="${label}. Установлено ${old}${unit}${delta ? `. После замены ${value}${unit}` : ""}">
          <div><span>${label}</span>
          ${delta ? `<em class="${direction}">${diff > 0 ? "+" : ""}${diff}</em>` : ""}<b>${value}${unit}</b></div>
          <span class="bar" aria-hidden="true"><i class="base" style="width:${start}%"></i>${delta}</span></li>`;
      })
      .join("")}</ul>`;
  }

  class Garage {
    constructor(app) {
      this.app = app;
      this.p = app.profile;
      this.pickers = new SeaRace.Pickers(this);
      this.el = byId("panel");
    }
    open() {
      this.motion = new SeaRace.GarageMotion();
      this.tab = "models";
      this.id = this.p.settings.vehicle;
      this.slot = "engine";
      this.trialParts = {};
      this.item = "outfit";
      this.studio = new SeaRace.HelmetStudio(this.p);
      this.outfit = 0;
      this.showRider = false;
      this.orbit = new SeaRace.Orbit();
      this.orbit.onManual = () => this.rotationControl();
      this.orbit.spin(this.p.settings.autoOrbit && !this.app.reduced);
      this.designs = new SeaRace.Designs(this.p, this.orbit);
      this.time = 0;
      this.confirm = null;
      this.weather = {
        ...SeaRace.weather.at("clear", 0),
        sun: SeaRace.math.normalize([-0.33, 1, 0.25]),
        windX: 0.5,
        windZ: 0.4,
        wave: 0,
      };
      this.restore();
    }
    restore() {
      this.el.className = "workshop";
      this.render();
    }
    close() {
      this.motion.finish();
      this.pickers.close();
      this.orbit.close();
    }
    rotationControl() {
      const button = this.el.querySelector('[data-action="rotate"]');
      if (!button) return;
      const active = this.orbit.spinning;
      button.dataset.hint = active ? "Остановить вращение" : "Включить вращение";
      button.setAttribute("aria-pressed", active);
      button.innerHTML = icon(active ? "pause" : "replay", 18) + "<span>Вращение</span>";
    }
    get list() {
      const parts = this.el.querySelector(".parts-list");
      return parts && parts.scrollHeight > parts.clientHeight ? parts : this.el.querySelector(".bench");
    }
    get designing() {
      return ["paint", "decals", "styles"].includes(this.tab);
    }
    get equipped() {
      return this.p.data.wardrobe.equipped;
    }
    // Garment previews always need their model. Keep the optional showroom
    // preference separate so fitting never hides the object being edited.
    get requiresRider() {
      return this.tab === "gear" || (this.tab === "paint" && this.designs.withRider);
    }
    get rider() {
      return this.requiresRider || this.showRider;
    }
    get fitting() {
      return this.tab === "gear" && this.item === "outfit";
    }
    get fittingHead() {
      return this.tab === "gear" && ["helmet", "visor"].includes(this.item);
    }
    get garmentName() {
      if (this.fittingHead && this.item === "visor" && this.studio.fit.position === "none")
        return "Без визора";
      return this.fitting
        ? wardrobe.outfits[this.outfit].name
        : wardrobe.catalog[this.item].items[this.level];
    }
    get vehicle() {
      return vehicles[this.id];
    }
    get installed() {
      return this.p.data.garage[this.id]?.tuning || fleet.stock;
    }
    partCost(key, level) {
      return this.id === this.p.settings.vehicle
        ? this.p.quote(key, level)
        : fleet.price(this.id, key, level);
    }

    frame(dt) {
      this.time += dt;
      const fitting = this.orbit.key === "jersey" || this.orbit.key === "suit";
      const weather = fitting ? { ...this.weather, windX: 13.8 } : this.weather;
      return {
        vehicle: this.id,
        racers: [idle],
        look: this.look,
        tuning: this.tuning,
        gear: this.gear,
        helmetFit: this.helmetFit,
        colors: [fleet.rgb(this.look.colors.body)],
        rider: this.rider,
        mode: "garage",
        swap: this.motion.sample(dt, this.app.reduced),
        shift: this.orbit.shift,
        orbit: this.orbit.update(dt, this.app.reduced),
        t: this.time,
        weather,
      };
    }
    sync() {
      const car = this.p.data.garage[this.id] || customize.setup(this.id);
      this.tuning = { ...car.tuning };
      this.gear = { ...this.equipped };
      if (this.tab === "parts") Object.assign(this.tuning, this.trialParts);
      this.helmetFit = this.p.helmetFor();
      if (this.fitting) {
        this.gear = { ...wardrobe.outfits[this.outfit].gear };
        this.helmetFit = this.p.outfitHelmet(this.gear);
      } else if (this.fittingHead) {
        this.gear.helmet = this.studio.id;
        this.gear.visor = this.studio.fit.optic;
        this.helmetFit = { ...this.studio.fit };
        this.level = this.gear[this.item];
      } else if (this.tab === "gear") this.gear[this.item] = this.level;
      if (this.tab === "paint" && this.designs.zone === "glass") {
        // The tint must be visible even when the owner rides with the
        // face shield removed. This is only the working preview.
        this.helmetFit = { ...this.helmetFit, position: "down", flip: false };
      }
      this.look = this.designing ? this.designs.look : car.look;
    }
    target() {
      let aim = "model";
      if (this.tab === "parts") aim = this.slot;
      if (this.tab === "gear") aim = this.item === "suit" && this.level >= 6 ? "outfit" : this.item;
      if (this.designing) aim = this.designs.target(this.tab);
      this.orbit.mark(aim);
    }
    navigate(tab) {
      // Keep individual selections on a trial until leaving the parts bench.
      // A test drive temporarily suspends the bench, preserving these choices.
      if (this.tab !== tab) this.trialParts = {};
      if (this.tab === "models" && tab !== "models" && this.id !== this.p.settings.vehicle) {
        if (this.p.data.garage[this.id]) {
          this.p.select(this.id);
          this.designs.reset();
        } else if (tab !== "parts")
          this.app.notify("Для настройки выбран " + vehicles[this.p.settings.vehicle].name);
      }
      this.tab = tab;
      if (tab !== "parts" && tab !== "models") this.id = this.p.settings.vehicle;
      if (tab === "parts") this.level = this.trialParts[this.slot] ?? this.installed[this.slot];
      if (tab === "gear") {
        this.level = this.equipped[this.item];
        this.studio.load(this.equipped.helmet);
      }
      this.target();
      if (tab === "models") this.orbit.spin(this.p.settings.autoOrbit && !this.app.reduced);
      this.render();
    }
    leave(next) {
      if (this.pickers.dialog) return this.pickers.close();
      if (this.designing && this.designs.dirty && !["paint", "decals", "styles"].includes(next)) {
        this.confirm = next;
        this.render(true);
        return;
      }
      if (next === "back") this.app.exitGarage();
      else this.navigate(next);
    }

    handle(action, value) {
      const n = Number(value);
      if (this.confirm) {
        if (action === "back") action = "stay";
        if (!["keep", "discard", "stay"].includes(action)) return;
        if (action === "keep" && !this.designs.set("apply")) return;
        if (action === "discard") this.designs.reset();
        const dest = this.confirm;
        this.confirm = null;
        if (action === "stay") this.render(true);
        else this.leave(dest);
        return;
      }
      switch (action) {
        case "picker":
          this.pickers.open(value);
          return;
        case "back":
          this.leave("back");
          return;
        case "testDrive":
          this.app.testDrive();
          return;
        case "tab":
          this.leave(value);
          return;
        case "cycle":
          this.id = fleet.order[(this.vehicle.number - 1 + n + vehicles.length) % vehicles.length];
          break;
        case "series":
          this.id = fleet.idFor(n, this.vehicle.type);
          break;
        case "selectModel":
          this.id = n;
          break;
        case "own":
          if (this.p.select(this.id)) {
            this.designs.reset();
            this.app.notify(this.vehicle.name + " выбрана");
            this.navigate("parts");
          }
          return;
        case "part":
          this.slot = value;
          this.level = this.trialParts[this.slot] ?? this.installed[this.slot];
          this.target();
          break;
        case "resetParts":
          this.trialParts = {};
          this.level = this.installed[this.slot];
          this.target();
          break;
        case "shell":
        case "lens":
        case "chin":
        case "tier":
          if (this.fittingHead) this.studio.handle(action, value);
          break;
        case "gearSlot":
          if (!this.fittingHead) this.studio.load(this.equipped.helmet);
          this.item = value;
          if (value === "visor" && this.studio.fit.position === "none")
            this.studio.handle("lens", "down");
          this.level = this.equipped[this.item];
          this.target();
          this.render();
          return;
        case "outfit":
          this.outfit = n;
          if (this.orbit.key !== "outfit") this.target();
          break;
        case "wearSet":
          if (this.fitting && this.p.fitGear(this.gear))
            this.app.notify("Надет комплект «" + this.garmentName + "»");
          break;
        case "try":
          if (this.tab === "parts") {
            if (!fleet.validOption(this.slot, n)) return;
            if (this.installed[this.slot] === n) delete this.trialParts[this.slot];
            else this.trialParts[this.slot] = n;
          }
          if (this.fittingHead) {
            this.studio.preview(this.item, n);
            if (this.orbit.key !== this.item) this.target();
            break;
          }
          if (this.tab === "gear" && this.item === "suit" && (this.level >= 6 || n >= 6)) {
            this.level = n;
            this.target();
            break;
          }
          this.level = n;
          if (this.orbit.key !== (this.tab === "gear" ? this.item : this.slot)) this.target();
          break;
        case "equip":
          if (
            this.tab === "parts" &&
            this.p.settings.vehicle === this.id &&
            this.p.equip(this.slot, this.level)
          ) {
            delete this.trialParts[this.slot];
            this.app.notify("Установлено · " + fleet.catalog[this.slot].items[this.level]);
          }
          break;
        case "wear":
          if (this.fittingHead ? this.studio.equip() : this.p.wear(this.item, this.level))
            this.app.notify("Выбрано · " + wardrobe.catalog[this.item].items[this.level]);
          break;
        case "zoom":
          this.orbit.zoom(n);
          return;
        case "telemetry":
          if (this.orbit.key === "telemetry") this.target();
          else this.orbit.mark("telemetry");
          break;
        case "rotate": {
          const station = this.orbit.key === "telemetry";
          if (station) this.target();
          this.orbit.spin(!this.orbit.spinning);
          this.p.set("autoOrbit", this.orbit.spinning);
          this.rotationControl();
          if (station) this.render(true);
          return;
        }
        case "orbitHome":
          this.target();
          break;
        case "rider":
          if (this.requiresRider) return;
          this.showRider = !this.showRider;
          this.orbit.mark(this.rider ? "rider" : "model");
          break;
        default:
          const price = this.designs.cost;
          if (!this.designing || !this.designs.set(action, value)) return;
          if (action === "store") this.app.notify("Вариант " + (n + 1) + " записан");
          if (action === "apply")
            this.app.notify(
              price ? `Стиль куплен за ${number(price)} CR и применён` : "Стиль применён",
            );
          if (["zone", "finish", "add", "layer", "load", "delete", "preset", "cancel"].includes(action))
            this.target();
      }
      this.render(
        !["cycle", "series", "selectModel", "styleGroup", "part", "gearSlot"].includes(action),
      );
    }

    input(el, final) {
      if (!this.designing || !el.dataset.design) return;
      if (this.designs.update(el, final)) {
        if (el.dataset.design === "area") this.target();
        this.render(true);
      } else this.sync();
    }
    models() {
      const selected = this.vehicle,
        owned = this.p.data.garage;
      const classes = fleet.classes
        .map(
          (name, i) =>
            `<button class="${i === selected.series ? "picked" : ""}" data-action="series" data-value="${i}" data-hint="${name}" aria-label="${two(i + 1)} · ${name}">${two(i + 1)}</button>`,
        )
        .join("");
      const rows = vehicles
        .filter((v) => v.series === selected.series)
        .map(
          (
            v,
          ) => `<button class="product ${v.id === this.id ? "picked" : ""}" data-action="selectModel" data-value="${v.id}">
         <i style="background:${owned[v.id]?.look.colors.body || v.paint}"></i>
         <div><b>${v.name}</b><small>${v.tag}</small></div>
         ${this.p.settings.vehicle === v.id ? icon("check", 19) : owned[v.id] ? "<small>В гараже</small>" : credits(v.price)}
         </button>`,
        )
        .join("");
      return `<div class="label-line"><h3>${selected.family}</h3><span>Класс ${selected.series + 1} / 8</span></div>
        <div class="series">${classes}</div>${rows}
        <p class="small">${selected.description}</p>
        ${bars(spec(this.id, this.tuning), spec(this.p.settings.vehicle, this.p.current.tuning))}`;
    }
    outfits() {
      const { gear } = this;
      const entries = wardrobe.outfits
        .map((outfit, i) => {
          const price = this.p.gearTotal(outfit.gear);
          const equipped = wardrobe.matches(this.equipped, outfit.gear);
          return `<button class="product ${i === this.outfit ? "picked" : ""}" data-action="outfit" data-value="${i}" aria-pressed="${i === this.outfit}">
          <i style="background:${outfit.hue}"></i>
          <b>${outfit.name}</b>
          ${equipped ? icon("check", 19) : price ? credits(price) : "<small>Куплено</small>"}
        </button>`;
        })
        .join("");
      const details = Object.entries(wardrobe.catalog)
        .map(([key, part]) => `<span>${part.name} <strong>${part.items[gear[key]]}</strong></span>`)
        .join("");
      return `<div class="outfit-pieces">${details}</div>${entries}
        <p class="small">В цену входят только те вещи, которых ещё нет в гардеробе. Номер и цвета сохранятся.</p>`;
    }
    parts(gear) {
      const data = gear ? wardrobe.catalog : fleet.catalog;
      const key = gear ? this.item : this.slot;
      const selected = gear ? this.equipped[key] : this.installed[key];
      const slots = gear ? { outfit: { name: "Комплекты" }, ...data } : data;
      const nav = Object.entries(slots)
        .map(
          ([k, v]) =>
            `<button data-action="${gear ? "gearSlot" : "part"}" data-value="${k}" class="${k === key ? "picked" : ""}">${v.name}${!gear && Object.hasOwn(this.trialParts, k) ? '<i class="part-dot" aria-label="На примерке"></i>' : ""}</button>`,
        )
        .join("");
      if (this.fitting) return `<div class="chips">${nav}</div>${this.outfits()}`;
      const items = data[key].items
        .map((name, i) => {
          const price = gear ? this.p.gearPrice(key, i) : this.partCost(key, i);
          const hue = key === "visor" ? wardrobe.shades[i] : key === "neon" ? fleet.neon[i] : null;
          return `<button class="product ${i === this.level ? "picked" : ""}" data-action="try" data-value="${i}">
         <span class="item-number">${two(i + 1)}</span>${hue ? `<i style="background:${hue}"></i>` : ""}
         <b>${name}</b>
         ${i === selected ? icon("check", 19) : price ? credits(price) : "<small>Куплено</small>"}</button>`;
        })
        .join("");
      const count = Object.keys(this.trialParts).length;
      const clear =
        !gear && count
          ? `<button class="clear-parts" data-action="resetParts">${icon("replay", 14)} Снять примерку · ${count}</button>`
          : "";
      if (!gear) {
        const compare =
          data[key].stat || fleet.performance.some((k) => Object.hasOwn(this.trialParts, k));
        return `<div class="parts-list"><div class="chips part-groups">${nav}</div>
          <div class="label-line"><h3>${data[key].name}</h3>${clear}</div>
          <div class="parts-grid">${items}</div></div>
          ${compare ? bars(spec(this.id, this.tuning), spec(this.id, this.installed)) : ""}`;
      }
      return `<div class="chips">${nav}</div>
        ${this.fittingHead ? this.studio.panel(key === "visor") : ""}
        <div class="label-line"><h3>${data[key].name}</h3></div>${items}
        <p class="small">${this.fittingHead ? "Прозрачные визоры — «Классика», «Панорама» и «Полярис». В гонке нажми H для визора или J для модуляра." : "Купленная экипировка доступна на всех моделях."}</p>`;
    }
    bottom() {
      let price = 0,
        main = "";
      if (this.tab === "models" || (this.tab === "parts" && !this.p.data.garage[this.id])) {
        price = this.p.data.garage[this.id] ? 0 : this.vehicle.price;
        const chosen = this.id === this.p.settings.vehicle;
        main = button(
          "own",
          chosen ? "К тюнингу" : price ? "Купить модель" : "Выбрать",
          price,
          price > this.p.balance,
        );
      } else if (this.fittingHead) {
        price = this.studio.price;
        const chosen = this.studio.active;
        main = button(
          "wear",
          chosen ? "Выбрано" : price ? "Купить" : "Надеть",
          price,
          chosen || price > this.p.balance,
        );
      } else if (this.fitting) {
        price = this.p.gearTotal(this.gear);
        const wearing =
          wardrobe.matches(this.equipped, this.gear) &&
          ["type", "flip", "position"].every((k) => this.p.helmetFor()[k] === this.helmetFit[k]);
        main = button(
          "wearSet",
          wearing ? "Выбрано" : price ? "Купить комплект" : "Надеть комплект",
          price,
          wearing || price > this.p.balance,
        );
      } else if (this.designing) {
        price = this.designs.cost;
        const installed =
          this.tab === "styles" && this.designs.selectedStyle !== null && !this.designs.dirty;
        main =
          `<button aria-label="Отменить изменения" data-action="cancel" class="tool">${icon("replay", 20)}</button>` +
          button(
            "apply",
            price ? "Купить" : installed ? "Применён" : "Применить",
            price,
            installed || price > this.p.balance,
          );
      } else {
        const gear = this.tab === "gear",
          selected = gear ? this.equipped[this.item] : this.installed[this.slot];
        price = gear ? this.p.gearPrice(this.item, this.level) : this.partCost(this.slot, this.level);
        const label =
          selected === this.level
            ? gear
              ? "Выбрано"
              : "Установлено"
            : price
              ? "Купить"
              : gear
                ? "Надеть"
                : "Установить";
        main = button(
          gear ? "wear" : "equip",
          label,
          price,
          selected === this.level || price > this.p.balance,
        );
      }
      const warning =
        price > this.p.balance
          ? "Не хватает " +
            number(price - this.p.balance) +
            ' CR.<span class="earn-note"> Заработай в гонках.</span>'
          : !this.p.persistent
            ? "Прогресс сохранится только до закрытия страницы."
            : "";
      const drive = `<button class="drive" data-action="testDrive" aria-label="Тест-драйв" data-hint="Бесплатный тест-драйв">${icon("flag", 18)}Тест-драйв</button>`;
      return (
        (warning ? `<p class="warning">${warning}</p>` : "") +
        `<div class="buybar">${drive}${main}</div>`
      );
    }
    render(keep = false) {
      this.sync();
      this.motion.select(this);
      const focus = document.activeElement;
      const refocus = this.el.contains(focus) && focus.matches(":focus-visible");
      const p = this.p,
        m = this.vehicle;
      const scroll = keep ? this.list?.scrollTop || 0 : 0;
      const nav = Object.entries(tabs)
        .map(
          ([key, title]) =>
            `<button class="${this.tab === key ? "picked" : ""}" data-action="tab" data-value="${key}">${title}</button>`,
        )
        .join("");
      const content =
        this.tab === "models"
          ? this.models()
          : this.designing
            ? this.designs[this.tab]()
            : this.parts(this.tab === "gear");
      const open = this.tab === "models";
      const controller = (act, name, symbol, value = "") =>
        `<button class="tool" aria-label="${name}" data-hint="${name}" data-action="${act}" data-value="${value}">${symbol}</button>`;
      this.el.innerHTML = `<aside class="counter" ${this.confirm ? "inert" : ""}>
        <header><button class="tool" aria-label="Назад" data-action="back">${icon("back", 19)}</button>
          <div><div class="eyebrow">Мой гараж · ${Object.keys(p.data.garage).length} / ${vehicles.length}</div><h2 id="heading">${m.name}</h2></div>
          ${credits(p.balance)}</header>
        <nav class="tabs">${nav}</nav>
        <div class="bench${this.tab === "parts" ? " tuning-bench" : ""}">${content}</div>
        <footer>${this.bottom()}</footer>
      </aside>
      <div id="orbit" aria-label="Осмотр модели" ${this.confirm ? "inert" : ""}>
        <div class="view-label">
          ${open ? chevron(true, "cycle") : ""}
          <div><span>${open ? two(m.number) + " / " + vehicles.length + "  ·  " + m.family : tabs[this.tab]}</span>
          <b>${open ? m.name : this.tab === "parts" ? fleet.catalog[this.slot].items[this.level] : this.tab === "gear" ? this.garmentName : this.tab === "paint" ? customize.zones[this.designs.zone] : this.tab === "styles" && this.designs.selectedStyle !== null ? SeaRace.profile.paints[this.designs.selectedStyle].name : m.name}</b></div>
          ${open ? chevron(false, "cycle") : ""}
        </div>
        <div class="orbit-tools">
          ${this.requiresRider ? "" : controller("rider", this.rider ? "Скрыть гонщицу" : "Показать гонщицу", this.rider ? "Без пилота" : "С пилотом")}
          ${controller("zoom", "Отдалить", "−", 1.14)}
          ${controller("zoom", "Приблизить", "+", 0.87)}
          ${controller("rotate", "Автоматическое вращение", "")}
          ${open ? controller("telemetry", "Серверная стойка", icon("screen", 20)) : ""}
          ${controller("orbitHome", "Исходный ракурс", icon("camera", 20))}
        </div>
      </div>
      ${
        this.confirm
          ? `<div class="save-dialog"><section role="dialog" aria-modal="true" aria-label="Сохранение стиля">
        <h3>${this.designs.cost ? "Купить стиль?" : "Применить новый стиль?"}</h3>
        <p>${this.designs.cost ? `«${SeaRace.profile.paints[this.designs.previewId].name}» для всех моделей. ${this.designs.cost > p.balance ? `Не хватает ${number(this.designs.cost - p.balance)} CR.` : ""}` : "На модели есть изменения."}</p>
        ${button("keep", this.designs.cost ? "Купить и применить" : "Применить", this.designs.cost, this.designs.cost > p.balance)}<button class="action" data-action="discard">Не сохранять</button><button class="text-button" data-action="stay">К редактору</button>
        </section></div>`
          : ""
      }`;
      // Restore the scroll offset only once every preview has its final size.
      this.designs.icons(this.el);
      const bench = this.list;
      bench.scrollTop = scroll;
      if (["styles", "parts"].includes(this.tab) && !this.confirm) {
        const picked = bench.querySelector(
          this.tab === "styles" ? ".style-card.picked" : ".product.picked",
        );
        if (picked) {
          const box = picked.getBoundingClientRect(),
            view = bench.getBoundingClientRect();
          if (box.bottom > view.bottom) bench.scrollTop += box.bottom - view.bottom + 5;
          else if (box.top < view.top) bench.scrollTop -= view.top - box.top + 5;
        }
      }
      this.orbit.attach(byId("orbit"));
      this.rotationControl();
      this.el
        .querySelector('[data-action="telemetry"]')
        ?.setAttribute("aria-pressed", this.orbit.key === "telemetry");
      this.el.querySelectorAll('input[type="range"]').forEach(SeaRace.Choices.range);
      if (this.confirm) {
        this.el
          .querySelector(".save-dialog .primary:enabled, .save-dialog [data-action=stay]")
          .focus({ preventScroll: true });
      } else if (refocus) {
        const { action, value, design } = focus.dataset;
        const next = [...this.el.querySelectorAll("[data-action],[data-design]")].find(
          (el) =>
            el.dataset.action === action && el.dataset.value === value && el.dataset.design === design,
        );
        const fallback = this.el.querySelector(".tabs .picked");
        (next && !next.disabled ? next : fallback)?.focus({ preventScroll: true });
      }
    }
  }
  return Garage;
})();
