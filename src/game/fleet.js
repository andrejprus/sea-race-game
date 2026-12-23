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
  // Indexed by permanent garage ID. Pump trim and installed upgrades
  // distinguish models that share a family of power curves.
  const accelerationProfiles = [
    "Sport", "Freestyle", "Heavy", "Recreational", "Freestyle", "Heavy",
    "Racing", "Sport", "Heavy", "Sport", "Freestyle", "Heavy",
    "Racing", "Sport", "Heavy", "Racing", "Freestyle", "Supercharged",
    "Supercharged", "Racing", "Heavy", "Supercharged", "Racing", "Supercharged",
    "Beginner", "Freestyle", "Recreational", "Sport", "Recreational", "Sport",
    "Racing", "Freestyle", "Racing", "Racing", "Racing", "Supercharged",
    "Racing", "Supercharged", "Supercharged", "Supercharged",
  ];
  const vehicles = names.map((name, id) => {
    const type = id < 24 ? id % 3 : 3 + ((id - 24) % 2),
      series = id < 24 ? Math.floor(id / 3) : Math.floor((id - 24) / 2);
    return {
      id,
      name,
      accelerationProfile: accelerationProfiles[id],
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
      items: [
        "Заводской",
        "Впуск",
        "Прямоток",
        "Турбина",
        "Компрессор",
        "Битурбо",
        "Роторный",
        "Каскад",
        "V8 Морской",
        "Гибрид RS",
        "Аксиальный",
        "Тритурбо",
        "Нагнетатель",
        "V12 Океан",
      ],
      prices: [0, 680, 1480, 3190, 4650, 6200, 8190, 10400, 13200, 16800, 19900, 23400, 27900, 32800],
    },
    pump: {
      name: "Водомёт",
      stat: "Скорость",
      items: [
        "Стандарт",
        "Спорт",
        "Двойное сопло",
        "Диффузор",
        "Вектор тяги",
        "Кавитатор",
        "Турбоджет",
        "Гребень",
        "Кольцевой",
        "Гидроимпульс",
        "Тоннельный",
        "Вихрь",
        "Крестовина",
        "Квадроджет",
      ],
      prices: [0, 760, 1620, 3180, 4550, 5980, 7870, 9880, 12500, 15900, 18800, 22200, 26400, 31500],
    },
    handling: {
      name: "Управление",
      stat: "Сцепление",
      items: [
        "Стандарт",
        "Спонсоны",
        "Крылышки",
        "Гидрокрылья",
        "Кили",
        "Тандем",
        "Триммеры",
        "Рейл",
        "Фойлы",
        "Боковые рули",
        "Слалом",
        "Гребёнка",
        "Тандем-фойл",
        "Активные перья",
      ],
      prices: [0, 590, 1290, 2680, 3980, 5380, 6750, 8840, 10900, 13650, 16100, 19300, 22700, 26900],
    },
    boost: {
      name: "Ускоритель",
      stat: "Запас",
      items: [
        "Стандарт",
        "Капсулы",
        "Два баллона",
        "Четыре баллона",
        "Криоблок",
        "Шесть баллонов",
        "Ресивер",
        "Криоячейки",
        "Шторм",
        "Плазма",
        "Сфера",
        "Криокаскад",
        "Импульс",
        "Суперячейки",
      ],
      prices: [0, 620, 1390, 2750, 4020, 5720, 7250, 9390, 11750, 14500, 17200, 20500, 24300, 29100],
    },
    nose: {
      name: "Обтекатель",
      items: [
        "Заводской",
        "Карбон",
        "Белый щит",
        "Двойные фары",
        "Световая дуга",
        "Акула",
        "Кобра",
        "Три луча",
        "Скат",
        "Молот",
        "Парус",
        "Луч",
        "Мантийный",
        "Стелс",
      ],
      prices: [0, 430, 650, 870, 1240, 1680, 2190, 2680, 3380, 4180, 4930, 5890, 7020, 8450],
    },
    spoiler: {
      name: "Спойлер",
      items: [
        "Снять",
        "Короткий",
        "Высокий",
        "Двойной",
        "Ласточкин хвост",
        "Трёхъярусный",
        "Чайка",
        "Биплан",
        "Стрела",
        "Кольцо",
        "Арка",
        "Икс",
        "Бумеранг",
        "Орбита",
      ],
      prices: [0, 420, 810, 1190, 1620, 2180, 2880, 3560, 4480, 5540, 6640, 7920, 9490, 11300],
    },
    vinyl: {
      name: "Винил",
      items: [
        "Чистый",
        "Сплошные",
        "Разряды",
        "Финиш",
        "Шевроны",
        "Спектр",
        "Арлекин",
        "Зебра",
        "Волна",
        "Турбо-сетка",
        "Грани",
        "Прилив",
        "Клетка",
        "Трассер",
      ],
      prices: [0, 210, 310, 410, 560, 750, 920, 1150, 1440, 1840, 2170, 2590, 3110, 3770],
    },
    neon: {
      name: "Подсветка",
      items: [
        "Выкл.",
        "Ледяная",
        "Малина",
        "Лайм",
        "Янтарь",
        "Ультрафиолет",
        "Полюс",
        "Пламя",
        "Аквамарин",
        "Сапфир",
        "Цитрус",
        "Фуксия",
        "Бирюза",
        "Полярная ночь",
      ],
      prices: [0, 570, 570, 570, 570, 570, 820, 1040, 1320, 1650, 1980, 2330, 2830, 3450],
    },
    exhaust: {
      name: "Выхлоп",
      stat: "Мощность",
      items: [
        "Штатный",
        "Хром",
        "Овал",
        "Сдвоенный",
        "Титан",
        "Триада",
        "Соты",
        "Диффузор",
        "Ракета",
        "Квартет",
        "Пента",
        "Щелевой",
        "Турбинный",
        "Октава",
      ],
      prices: [0, 480, 890, 1640, 2450, 3690, 4920, 6410, 8180, 10380, 12300, 14650, 17500, 20750],
    },
  };
  const performance = ["engine", "pump", "handling", "boost", "exhaust"];
  const keys = Object.keys(catalog);
  const neon = [
    "#000000",
    "#06ebff",
    "#ff1588",
    "#9eff1a",
    "#ff9100",
    "#9847ff",
    "#c5fdff",
    "#ff3720",
    "#00f5ac",
    "#4166ff",
    "#ebff42",
    "#ff50c9",
    "#22ebd0",
    "#9687ff",
  ];
  const stock = Object.fromEntries(keys.map((k) => [k, 0]));

  // The first six settings stay compatible. Competition and factory
  // hardware have diminishing returns at the top end of the range.
  function rating(level) {
    if (level <= 5) return level;
    if (level <= 9) return 5 + (level - 5) * 0.625;
    return 7.5 + (level - 9) * 0.39;
  }

  function spec(id, tuning = stock) {
    const { series, type } = vehicles[id] || vehicles[0];
    tuning ??= stock;
    const engine = rating(tuning.engine ?? 0);
    const pump = rating(tuning.pump ?? 0);
    const handling = rating(tuning.handling ?? 0);
    const boost = rating(tuning.boost ?? 0);
    const exhaust = rating(tuning.exhaust ?? 0);
    const top =
      (id === 24 ? 18.06 : [27.8, 28.5, 32.5, 30.65, 29.4][type]) +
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
    const burn =
      0.37 - (boost <= 5 ? boost * 0.035 : 0.175 + (boost - 5) * 0.015) - (type === 3 ? 0.029 : 0);
    return {
      // Typhoon has a smaller impeller and broad drift rails.
      pumpMatch: id === 30 ? .73 : 1,
      dragScale: (id === 30 ? 1.108 : 1) * (1 + .014 * series + .009 * type) / (1 + .028 * pump),
      hardware: 1.6 * engine + 0.84 * pump + 0.38 * handling + 0.72 * boost + 0.24 * exhaust,
      length: [3.515, 3.333, 3.67][id % 3],
      beam: [1.33, 1.386, 1.262][id % 3],
      top,
      thrust,
      grip,
      extra,
      burn,
      power: Math.round((id === 24 ? 74 : 138) + series * 28 + engine * 24 + pump * 6 + type * 4 + exhaust * 5),
    };
  }

  // One digit per mechanical component, including a–d for levels 11–14.
  // Leave the final digit out for a stock exhaust to retain older records.
  const performanceKey = (tuning) =>
    performance
      .map((key) => (key === "exhaust" && !tuning?.exhaust ? "" : (tuning?.[key] || 0).toString(16)))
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
    const rotation = (id + index) % 5;
    const { seriesOffset } = SeaRace.difficulty.get(difficulty);
    const base = mode === "career"
      ? SeaRace.calendar[SeaRace.tracks[index].cup].series + Math.min(2, season - 1)
      : vehicles[vehicle].series;
    const offset = (rotation === 0 ? 1 : rotation === 1 ? -1 : 0) + seriesOffset;
    const series = Math.min(7, Math.max(0, base + offset));
    const type = [1, 0, 2, 3, 4][rotation];
    return idFor(series, type);
  }
  // Match race numbers across the race and replay cameras in
  // both renderers, including a custom number chosen in the garage.
  const numbers = [0, 7, 21, 34, 58, 86];
  function jerseyNumber(id, frame) {
    const player = frame.look?.jersey ?? frame.vehicle + 1;
    return id ? numbers[id] + Number(numbers[id] === player) : player;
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
    jerseyNumber,
  };
})();
