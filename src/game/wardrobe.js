"use strict";

SeaRace.wardrobe = (() => {
  const catalog = {
    suit: {
      name: "Костюм",
      items: [
        "Спасатель",
        "Арктика",
        "Базальт",
        "Прибой",
        "Лайм",
        "Кармин",
        "Лагуна",
        "Сияние",
        "Тайфун",
        "Феникс",
      ],
      prices: [0, 520, 720, 860, 980, 1180, 1240, 1330, 1450, 1540],
    },
    helmet: {
      name: "Шлем",
      items: [
        "Спринт",
        "Кросс",
        "Аэро",
        "Техно",
        "Полюс",
        "Патруль",
        "Сокол",
        "Орбита",
        "Вихрь",
        "Комета",
      ],
      prices: [0, 480, 630, 950, 1090, 1180, 1250, 1390, 1520, 1710],
    },
    visor: {
      name: "Визор",
      items: [
        "Классика",
        "Панорама",
        "Маска",
        "Двойной",
        "Грань",
        "Горизонт",
        "Гелиос",
        "Роза",
        "Лазурь",
        "Полярис",
      ],
      prices: [0, 270, 340, 360, 430, 480, 520, 590, 650, 720],
    },
    gloves: {
      name: "Перчатки",
      items: [
        "Старт",
        "Снег",
        "Карбон",
        "Импульс",
        "Шторм",
        "Вольт",
        "Риф",
        "Спектр",
        "Магма",
        "Титан",
      ],
      prices: [0, 180, 270, 410, 450, 490, 530, 580, 640, 710],
    },
  };
  const shades = [
    "#1177b6",
    "#c0d3dd",
    "#ff9900",
    "#182638",
    "#b35aff",
    "#04ffad",
    "#f7bf5a",
    "#ff4072",
    "#2cbeff",
    "#6995de",
  ];
  // Looks reference the same garments as the four individual selectors.
  // A look never owns or overrides the player's personal paint or number.
  const outfits = [
    ["С обложки", "#ff6418", 6, 5, 0, 0],
    ["Полярная звезда", "#d8f6ff", 1, 4, 1, 1],
    ["Ночной рейс", "#9279ff", 2, 3, 4, 2],
    ["Морская волна", "#11d1dd", 3, 2, 1, 2],
    ["Линия тока", "#aff642", 4, 1, 5, 3],
    ["Красный прилив", "#f53452", 5, 2, 2, 3],
    ["Солнечный бриз", "#ffcf49", 7, 6, 6, 5],
    ["Большая волна", "#17beff", 8, 8, 8, 6],
    ["Огненный риф", "#ff5350", 9, 9, 7, 8],
    ["Стартовый", "#ffad47", 0, 0, 0, 0],
  ].map(([name, hue, suit, helmet, visor, gloves]) => ({
    name,
    hue,
    gear: { suit, helmet, visor, gloves },
  }));
  const matches = (a, b) => Object.keys(catalog).every((key) => a[key] === b[key]);
  const valid = (key, item) =>
    Object.hasOwn(catalog, key) &&
    Number.isInteger(item) &&
    item >= 0 &&
    item < catalog[key].items.length;
  // Only keep hinge changes in the highlight window. An entry records
  // the current angle as well as the target, so reversing mid-lift is smooth.
  class Hinges {
    constructor(base) {
      this.base = base || factory(0);
      this.history = [];
    }
    at(time) {
      const target = this.history.findLast((change) => change.time <= time);
      if (!target) return this.base;
      const dt = Math.max(0, time - target.time);
      const ease = (from, to, duration) => {
        const u = Math.min(1, dt / duration);
        return from + (to - from) * u * u * (3 - 2 * u);
      };
      return {
        ...this.base,
        position: target.position,
        flip: target.flip,
        lift: ease(target.lift, Number(target.position === "up"), 0.3),
        opening: ease(target.opening, Number(target.flip), 0.45),
      };
    }
    toggle(key, time, instant = false) {
      const prev = this.at(time);
      const glass = key === "visor";
      if (glass && (prev.position === "none" || prev.flip)) return false;
      if (!glass && (prev.type !== "modular" || key !== "jaw")) return false;
      const flip = glass ? prev.flip : !prev.flip;
      const position = glass ? (prev.position === "down" ? "up" : "down") : prev.position;
      const opening = instant ? Number(flip) : (prev.opening ?? Number(prev.flip));
      const lift = instant ? Number(position === "up") : (prev.lift ?? Number(prev.position === "up"));
      this.history.push({ time, position, flip, opening, lift });
      while (this.history.length > 1 && this.history[1].time < time - 26) this.history.shift();
      return true;
    }
  }
  const types = { open: "Открытый", full: "Закрытый", modular: "Модуляр" };
  const positions = { down: "Опущен", up: "Поднят", none: "Без визора" };
  // Each higher level includes the hardware in the levels below it.
  const upgrades = [
    { name: "База", cost: 0, detail: "Заводская комплектация" },
    { name: "Связь", cost: 260, detail: "Гарнитура и боковые приёмники" },
    { name: "Аэро", cost: 650, detail: "Связь, спойлер и ходовые огни" },
    { name: "Камера", cost: 1240, detail: "Связь, аэродинамика и экшен-камера" },
  ];
  const validTier = (n) => Number.isInteger(n) && n >= 0 && n < upgrades.length;
  const validFit = (fit) =>
    !!fit &&
    typeof fit.type === "string" &&
    Object.hasOwn(types, fit.type) &&
    typeof fit.position === "string" &&
    Object.hasOwn(positions, fit.position) &&
    typeof fit.flip === "boolean" &&
    (!fit.flip || fit.type === "modular") &&
    validTier(fit.level) &&
    valid("visor", fit.optic);
  function factory(helmet, optic = 0, legacy = false) {
    const type =
      helmet === 5 || (helmet === 0 && !legacy) || helmet === 7
        ? "open"
        : helmet === 9
          ? "modular"
          : "full";
    return {
      type,
      position: type === "open" && !optic ? "none" : "down",
      flip: false,
      level: 0,
      optic,
      unlocked: 0,
    };
  }
  function clean(raw) {
    const equipped = {},
      owned = {};
    for (const key of Object.keys(catalog)) {
      const choices = raw?.owned?.[key];
      const list = Array.isArray(choices) ? choices.filter((n) => valid(key, n)) : [];
      owned[key] = [...new Set([0, ...list])];
      const level = raw?.equipped?.[key];
      equipped[key] = owned[key].includes(level) ? level : 0;
    }
    // Profiles created before independent shell setups only stored the
    // currently mounted lens. Keep it with that helmet during migration.
    const heads = {};
    for (const id of owned.helmet) {
      const current = id === equipped.helmet;
      const defaultFit = factory(id, current ? equipped.visor : 0, !!raw && !raw.heads);
      const old = raw?.heads?.[id];
      const unlocked = validTier(old?.unlocked) ? old.unlocked : 0;
      const fit = validFit(old) ? old : defaultFit;
      heads[id] = {
        type: fit.type,
        position: fit.position,
        flip: fit.flip,
        level: Math.min(fit.level, unlocked),
        optic: owned.visor.includes(fit.optic) ? fit.optic : 0,
        unlocked,
      };
    }
    equipped.visor = heads[equipped.helmet].optic;
    return { owned, equipped, heads };
  }
  return {
    catalog,
    shades,
    clean,
    valid,
    outfits,
    matches,
    factory,
    Hinges,
    types,
    positions,
    upgrades,
    validFit,
  };
})();
