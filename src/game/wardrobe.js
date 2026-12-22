"use strict";

SeaRace.wardrobe = (() => {
  // Permanent ids 0–9 belong to the original equipment. Each new row is
  // a coordinated kit. The cut controls articulation, the four textile
  // swatches, panels, trim and surface patterns are individual to each row.
  // prettier-ignore
  const lines = [
    // set, garment, helmet, lens, glove, boot, cut, shell, cuff, jaw, textile inks, tint
    ["Мини-бикини", "Мини-бикини", "Кай", "Рассвет", "Гибискус", "Лотос", 9, 0, 5, "open", "ff535a 3e1530 ffa888 fff1d6", "ffd1b3"],
    ["Северный ветер", "Айсберг", "Норд", "Кристалл", "Иней", "Глетчер", 1, 4, 9, "full", "e0f6ff 163a57 50bbfb f6fffe", "8ff9ff"],
    ["Чёрный жемчуг", "Оникс", "Стелс", "Дымка", "Графит", "Агат", 2, 8, 6, "modular", "525d7f 121524 d2b6f2 efe4ff", "574974"],
    ["Мандарин", "Цитрус", "Закат", "Мёд", "Огонь", "Искра", 6, 5, 8, "open", "ff7524 401e22 ffce34 fff5d7", "f68946"],
    ["Морской патруль", "Сигнал", "Берег", "Сапфир", "Поиск", "Дозор", 0, 1, 4, "full", "f52f45 142744 e4f3ff 37abff", "466aee"],
    ["Коралловый сад", "Актиния", "Атолл", "Опал", "Креветка", "Анемон", 7, 7, 7, "open", "00c2be 08353c ff885b ffe5aa", "7bf7df"],
    ["Лесной берег", "Тайга", "Беркут", "Хвоя", "Мох", "Кедр", 3, 6, 6, "modular", "749e5e 1b2e31 d7e97f ffb849", "506939"],
    ["Знак молнии", "Разряд", "Зенит", "Ультра", "Контакт", "Статика", 4, 2, 4, "full", "d3ff33 17202e 12d2fa e9f6fc", "c0fd4b"],
    ["Розовая пена", "Фуксия", "Лепесток", "Сакура", "Лак", "Пион", 8, 0, 5, "open", "fc339b 460e43 ff7185 f6d9fc", "ffa7d4"],
    ["Тихая ночь", "Индиго", "Сумрак", "Луна", "Призма", "Орион", 5, 3, 7, "modular", "6154e6 191537 8baaff e0f9ff", "b2b1ff"],
    ["Золото дюн", "Бархан", "Фараон", "Песок", "Мираж", "Кварц", 6, 9, 9, "open", "f1b03d 2c1f23 ffdf77 fffff4", "e7cf91"],
    ["Алая волна", "Рубин", "Факел", "Гранат", "Вулкан", "Кратер", 8, 8, 8, "full", "c50730 220e18 ff4e33 f0f4ff", "b82744"],
    ["Полярный день", "Туман", "Маяк", "Блики", "Мистраль", "Гребень", 7, 6, 9, "open", "edfaff 086775 09bea3 ffd966", "d1f6fc"],
    ["Орбита 24", "Пульсар", "Квазар", "Затмение", "Фотон", "Метеор", 2, 9, 7, "modular", "ad37f7 18122c 11f2c5 fae8ff", "3e175f"],
  ].map(([name,suit,helmet,visor,gloves,boots,cut,shell,cuff,jaw,color,tint]) => ({
    name, suit, helmet, visor, gloves, boots, cut, shell, cuff, jaw,
    palette:color.split(" ").map(hex=>"#"+hex),tint:"#"+tint
  }));
  const series = (id) => lines[id - 10];
  const cut = (id) => series(id)?.cut ?? id;
  const clearLens = (id) => [0, 1, 9, 10, 11, 15, 18, 19, 22].includes(id);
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
    boots: {
      name: "Гидроботы",
      items: [
        "База",
        "Волна",
        "Бриз",
        "Вега",
        "Бастион",
        "Солярис",
        "Тропик",
        "Акула",
        "Прилив",
        "Форсаж",
      ],
      prices: [0, 115, 165, 190, 235, 290, 320, 365, 405, 440],
    },
  };
  const costs = {
    suit: [1580, 1690, 1780, 1880, 1950, 2040, 2120, 2250, 2350, 2430, 2510, 2670, 2790, 3120],
    helmet: [1760, 1830, 1950, 2120, 2240, 2330, 2450, 2560, 2640, 2770, 2830, 2990, 3170, 3350],
    visor: [740, 800, 860, 920, 980, 1050, 1120, 1190, 1270, 1360, 1480, 1550, 1610, 1760],
    gloves: [740, 770, 810, 860, 940, 990, 1060, 1140, 1240, 1310, 1390, 1480, 1590, 1650],
    boots: [465, 505, 545, 580, 640, 690, 760, 820, 910, 995, 1070, 1180, 1270, 1490],
  };
  for (const [key, slot] of Object.entries(catalog)) {
    slot.items.push(...lines.map((line) => line[key]));
    slot.prices.push(...costs[key]);
  }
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
    ...lines.map((line) => line.tint),
  ];
  // A set uses the same inventory as all five individual selectors.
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
    gear: { suit, helmet, visor, gloves, boots: 0 },
  }));
  for (const [i, line] of lines.entries()) {
    const id = 10 + i;
    outfits.push({
      name: line.name,
      hue: line.palette[0],
      gear: { suit: id, helmet: id, visor: i === 0 ? 0 : id, gloves: id, boots: id },
    });
  }
  const matches = (a, b) => Object.keys(catalog).every((key) => a[key] === b[key]);
  const valid = (key, item) =>
    Object.hasOwn(catalog, key) &&
    Number.isInteger(item) &&
    item >= 0 &&
    item < catalog[key].items.length;
  // The workshop and race use the same hinge travel. Start at the actual
  // angle so a second command during the stroke never snaps to an endpoint.
  function hingePose(target, from, elapsed) {
    const ease = (start, end, duration) => {
      const t = Math.max(0, Math.min(1, elapsed / duration));
      return start + (end - start) * t * t * (3 - 2 * t);
    };
    return {
      ...target,
      lift: ease(from.lift ?? Number(from.position === "up"), Number(target.position === "up"), 0.3),
      opening: ease(from.opening ?? Number(from.flip), Number(target.flip), 0.45),
    };
  }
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
      return hingePose(
        { ...this.base, position: target.position, flip: target.flip },
        target,
        time - target.time,
      );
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
  const positions = { none: "Без визора", down: "Опущен", up: "Поднят" };
  // The stored optic is a per-helmet memory. It is never a selection while
  // the mount is empty. A raised chin bar physically lifts any mounted lens.
  const mounted = (fit) => (fit.position === "none" ? null : fit.optic);
  const position = (fit) => (mounted(fit) == null ? "none" : fit.flip ? "up" : fit.position);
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
      series(helmet)?.jaw ??
      (helmet === 5 || (helmet === 0 && !legacy) || helmet === 7
        ? "open"
        : helmet === 9
          ? "modular"
          : "full");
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
    cut,
    series,
    clearLens,
    shades,
    clean,
    valid,
    outfits,
    matches,
    factory,
    Hinges,
    hingePose,
    types,
    positions,
    mounted,
    position,
    upgrades,
    validFit,
  };
})();
