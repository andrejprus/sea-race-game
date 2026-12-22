"use strict";

// Five handling archetypes per frame family. The shop and the simulation read
// the very same numbers. An upgrade is specific to the craft that bought it.
SeaRace.fleet = (() => {
  const classes = [
    "Sport",
    "Rally",
    "Endurance GT",
    "Hydro",
    "Turbine",
    "Streamline",
    "Stealth",
    "Trimaran",
  ];
  const names = [
    "Surge 01",
    "Vector 02",
    "Apex 03",
    "Kestrel R",
    "Surfer GT",
    "Flash 90",
    "Riptide",
    "Mako RX",
    "Tracer S",
    "Tempest",
    "Nimble RS",
    "Tornado X",
    "Boreal",
    "Tundra LT",
    "Polar V",
    "Spectre 8",
    "Viper Neo",
    "Ghost 500",
    "Zen Turbo",
    "Arrow Pro",
    "Blaze ZR",
    "Eclipse",
    "Falcon Evo",
    "Nova X1",
    "Kite S",
    "Rocket R",
    "Puma RX",
    "Raptor 7",
    "Sidewind",
    "Helix V6",
    "Typhoon",
    "Reactor V",
    "Ember GR",
    "Ignition",
    "Cyclone",
    "Impulse GT",
    "Onyx DR",
    "Firefly RS",
    "Orca XR",
    "Quasar Z",
  ];
  const colorways = [
    "#ff550d",
    "#0dcabe",
    "#2b78fa",
    "#f43a4f",
    "#def330",
    "#13a1ff",
    "#f8f2de",
    "#e0359c",
    "#fa8e00",
    "#34df9b",
    "#ffd43c",
    "#d83a20",
    "#e1fbff",
    "#52cffd",
    "#3760d4",
    "#9349e7",
    "#f1317a",
    "#00f8ca",
    "#ff6d2d",
    "#173dfe",
    "#ffff23",
    "#cfd6dd",
    "#00ef8a",
    "#ffbd25",
    "#ed3174",
    "#00baed",
    "#ff8037",
    "#665dff",
    "#22daa7",
    "#ff435b",
    "#9f3aff",
    "#ffb822",
    "#cd4323",
    "#84db24",
    "#0ca4d7",
    "#e542bf",
    "#a072ff",
    "#dc3e23",
    "#11b8ac",
    "#f6f5f1",
  ];
  const types = ["Баланс", "Манёвренность", "Скорость", "Дрифт", "Разгон"];
  const descriptions = [
    "Устойчив на волне. Легко удержать в управляемом заносе.",
    "Быстрый старт и цепкий корпус для узких проливов.",
    "Сильнее на прямой. Корма срывается легче, входи в поворот заранее.",
    "Мягко уходит в длинный занос. На выходе из виража пригодится увеличенный запас турбо.",
    "Резкий разгон и мощный импульс турбо. Быстро набирает скорость после торможения.",
  ];
  const costs = [0, 4200, 7100, 10800, 14900, 20200, 27700, 36000];
  // IDs 0–23 are permanent save identifiers, also used in ghost records.
  // Show five adjoining entries per class without renumbering existing purchases.
  const idFor = (series, type) => (type < 3 ? series * 3 + type : 24 + series * 2 + type - 3);
  const order = classes.flatMap((_, series) => types.map((_, type) => idFor(series, type)));
  const vehicles = names.map((name, id) => {
    const type = id < 24 ? id % 3 : 3 + ((id - 24) % 2),
      series = id < 24 ? Math.floor(id / 3) : Math.floor((id - 24) / 2);
    return {
      id,
      name,
      number: order.indexOf(id) + 1,
      series,
      type,
      tag: types[type],
      family: classes[series],
      description: descriptions[type],
      price: series
        ? costs[series] + type * (400 + series * 100)
        : type < 3
          ? type * 1450
          : 2950 + (type - 2) * 560,
      paint: colorways[id],
    };
  });
  const catalog = {
    engine: {
      name: "Двигатель",
      stat: "Тяга",
      items: ["Заводской", "Впуск", "Прямоток", "Турбина", "Компрессор", "Битурбо"],
      prices: [0, 680, 1480, 3190, 4650, 6200],
    },
    pump: {
      name: "Водомёт",
      stat: "Скорость",
      items: ["Стандарт", "Спорт", "Двойное сопло", "Диффузор", "Вектор тяги", "Кавитатор"],
      prices: [0, 760, 1620, 3180, 4550, 5980],
    },
    handling: {
      name: "Управление",
      stat: "Сцепление",
      items: ["Стандарт", "Спонсоны", "Крылышки", "Гидрокрылья", "Кили", "Тандем"],
      prices: [0, 590, 1290, 2680, 3980, 5380],
    },
    boost: {
      name: "Ускоритель",
      stat: "Запас",
      items: ["Стандарт", "Капсулы", "Два баллона", "Четыре баллона", "Криоблок", "Шесть баллонов"],
      prices: [0, 620, 1390, 2750, 4020, 5720],
    },
    nose: {
      name: "Обтекатель",
      items: ["Заводской", "Карбон", "Белый щит", "Двойные фары", "Световая дуга", "Акула"],
      prices: [0, 430, 650, 870, 1240, 1680],
    },
    spoiler: {
      name: "Спойлер",
      items: ["Снять", "Короткий", "Высокий", "Двойной", "Ласточкин хвост", "Трёхъярусный"],
      prices: [0, 420, 810, 1190, 1620, 2180],
    },
    vinyl: {
      name: "Винил",
      items: ["Чистый", "Сплошные", "Разряды", "Финиш", "Шевроны", "Спектр"],
      prices: [0, 210, 310, 410, 560, 750],
    },
    neon: {
      name: "Подсветка",
      items: ["Выкл.", "Ледяная", "Малина", "Лайм", "Янтарь", "Ультрафиолет"],
      prices: [0, 570, 570, 570, 570, 570],
    },
    exhaust: {
      name: "Выхлоп",
      stat: "Мощность",
      items: ["Штатный", "Хром", "Овал", "Сдвоенный", "Титан", "Триада"],
      prices: [0, 480, 890, 1640, 2450, 3690],
    },
  };
  const performance = ["engine", "pump", "handling", "boost", "exhaust"];
  const keys = Object.keys(catalog);
  const neon = ["#000000", "#06ebff", "#ff1588", "#9eff1a", "#ff9100", "#9847ff"];
  const stock = Object.fromEntries(keys.map((k) => [k, 0]));

  function spec(id, tuning = stock) {
    const { series, type } = vehicles[id] || vehicles[0];
    const { engine, pump, handling, boost, exhaust } = { ...stock, ...tuning };
    const top =
      [30, 28.5, 32.5, 30.65, 29.4][type] +
      0.86 * series +
      0.22 * engine +
      0.68 * pump +
      exhaust * 0.13;
    const thrust =
      [13.8, 16.4, 12.2, 14.25, 17.4][type] +
      0.87 * series +
      1.24 * engine +
      0.18 * pump +
      0.27 * exhaust;
    const grip = [5.2, 6.4, 4.25, 3.8, 5.74][type] + series * 0.094 + handling * 0.36;
    const extra = 9.5 + boost * 1.35 + (type === 4 ? 1.65 : 0);
    const burn = 0.37 - boost * 0.035 - (type === 3 ? 0.029 : 0);
    return {
      // Loaded dimensions include the rider and a typical racing fuel load.
      mass: [408, 377, 444, 391, 404][type] + series * 5 + engine * 2 + pump - exhaust,
      length: [3.515, 3.333, 3.67][id % 3],
      beam: [1.33, 1.386, 1.262][id % 3],
      top,
      thrust,
      grip,
      extra,
      burn,
      power: Math.round(138 + series * 28 + engine * 24 + pump * 6 + type * 4 + exhaust * 5),
    };
  }

  // Keep the old 4-digit performance key for a standard exhaust.
  const performanceKey = (tuning) =>
    performance
      .map((key) => (key === "exhaust" && !tuning?.exhaust ? "" : tuning?.[key] || 0))
      .join("");
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const validId = (id) => Number.isInteger(id) && id >= 0 && id < vehicles.length;
  const validOption = (key, level) =>
    Object.hasOwn(catalog, key) &&
    Number.isInteger(level) &&
    level >= 0 &&
    level < catalog[key].items.length;
  const price = (id, key, level) =>
    Math.round((catalog[key].prices[level] * (1 + vehicles[id].series * 0.09)) / 10) * 10;

  // Rival engines follow a fixed entry list. No mid-race teleporting or
  // hidden speed correction for a player in the lead.
  function opponent(id, index, mode, season, difficulty, vehicle) {
    const cup = Math.floor(index / 4);
    const rotation = (id + index) % 5;
    const debut = difficulty === "rookie" ? 0 : difficulty === "pro" ? 2 : 1;
    const campaign = [0, 1, 3, 5][cup] + Math.min(2, season - 1);
    const base = mode === "career" ? campaign : vehicles[vehicle].series;
    const offset =
      (rotation === 0 ? 1 : rotation === 1 ? -1 : 0) + (debut === 2 ? 2 : debut === 0 ? -2 : 0);
    const series = Math.min(7, Math.max(0, base + offset));
    const type = [1, 0, 2, 3, 4][rotation];
    return idFor(series, type);
  }
  return {
    vehicles,
    classes,
    types,
    idFor,
    order,
    keys,
    catalog,
    performance,
    stock,
    neon,
    rgb,
    validId,
    validOption,
    price,
    spec,
    performanceKey,
    opponent,
  };
})();
