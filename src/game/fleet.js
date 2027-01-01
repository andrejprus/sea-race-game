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
        "Boxer B14", "Cyclone C15", "Meridian M16",
        "Deltic D17", "Magnetar M18", "Viper V19",
        "Anvil A20", "Helios H21", "Typhoon T22",
        "Pulsar P23", "Sentinel S24", "Talon T25",
        "Eclipse E26", "Kestrel K27", "Leviathan L28", "Tempest T29",
      ],
      prices: [
        0, 680, 1480, 3190, 4650, 6200, 8190, 10400, 13200, 16800,
        19900, 23400, 27900, 32800, 37000, 41500, 46250, 51350, 56650, 62300,
        68200, 74350, 80850, 87600, 94600, 101900, 109500, 117400, 125550, 134000,
      ],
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
        "Harpoon H14", "Hammer H15", "Nautilus N16",
        "Ray R17", "Lantern L18", "Jackal J19",
        "Siphon S20", "Matrix M21", "Anvil A22",
        "Pincer P23", "Gyro G24", "Kestrel K25",
        "Delta D26", "Leviathan L27", "Crown C28", "Triplex T29",
      ],
      prices: [
        0, 760, 1620, 3180, 4550, 5980, 7870, 9880, 12500, 15900,
        18800, 22200, 26400, 31500, 35550, 39850, 44450, 49300, 54400, 59800,
        65500, 71400, 77650, 84100, 90850, 97900, 105150, 112750, 120550, 128650,
      ],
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
        "Dagger D14", "Halo H15", "Needle N16",
        "Gimbal G17", "Gecko G18", "Ripple R19",
        "Torsion T20", "Stingray S21", "Rudder R22",
        "Spiral S23", "Glider G24", "Sailfish S25",
        "Compass C26", "Typhoon T27", "Peregrine P28", "Orca O29",
      ],
      prices: [
        0, 590, 1290, 2680, 3980, 5380, 6750, 8840, 10900, 13650,
        16100, 19300, 22700, 26900, 30350, 34050, 37950, 42100, 46450, 51100,
        55900, 61000, 66300, 71800, 77600, 83600, 89800, 96250, 102950, 109900,
      ],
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
        "Flux F14", "Vulcan V15", "Cinch C16",
        "Lance L17", "Ampere A18", "Copperhead C19",
        "Maglev M20", "Gauss G21", "Scarab S22",
        "Vector V23", "Fulgur F24", "Calibre C25",
        "Lattice L26", "Nexus N27", "Zenith Z28", "Gemini G29",
      ],
      prices: [
        0, 620, 1390, 2750, 4020, 5720, 7250, 9390, 11750, 14500,
        17200, 20500, 24300, 29100, 32850, 36800, 41050, 45550, 50250, 55250,
        60500, 66000, 71700, 77700, 83950, 90400, 97150, 104150, 111400, 118850,
      ],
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
        "Katana K14", "Ibis I15", "Aperture A16",
        "Sirocco S17", "Warden W18", "Albatross A19",
        "Sawfish S20", "Fathom F21", "Vela V22",
        "Chicane C23", "Shutter S24", "Aegis A25",
        "Cormorant C26", "Sundial S27", "Valkyrie V28", "Mariner M29",
      ],
      prices: [
        0, 430, 650, 870, 1240, 1680, 2190, 2680, 3380, 4180,
        4930, 5890, 7020, 8450, 9550, 10700, 11900, 13200, 14600, 16050,
        17550, 19150, 20800, 22550, 24350, 26250, 28200, 30250, 32350, 34500,
      ],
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
        "Mako M14", "Manta M15", "Lyre L16",
        "Fennec F17", "Osprey O18", "Dorsal D19",
        "Stratus S20", "Kite K21", "Chord C22",
        "Mantis M23", "Pelican P24", "Fjord F25",
        "Harp H26", "Scorpion S27", "Seraph S28", "Alcyon A29",
      ],
      prices: [
        0, 420, 810, 1190, 1620, 2180, 2880, 3560, 4480, 5540,
        6640, 7920, 9490, 11300, 12750, 14300, 15950, 17700, 19500, 21450,
        23500, 25600, 27850, 30150, 32600, 35100, 37750, 40450, 43250, 46150,
      ],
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
        "Barracuda B14", "Sunset S15", "Rally R16",
        "Koi K17", "Phoenix P18", "Atoll A19",
        "Northstar N20", "Lotus L21", "Falcon F22",
        "Rocket R23", "Kraken K24", "Vortex V25",
        "Onyx O26", "Arcade A27", "Imperial I28", "Ray R29",
      ],
      prices: [
        0, 210, 310, 410, 560, 750, 920, 1150, 1440, 1840,
        2170, 2590, 3110, 3770, 4250, 4750, 5300, 5900, 6500, 7150,
        7850, 8550, 9300, 10050, 10850, 11700, 12600, 13500, 14450, 15400,
      ],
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
        "Solaris S14", "Vesper V15", "Viridian V16",
        "Cinder C17", "Hydra H18", "Radian R19",
        "Solstice S20", "Cassini C21", "Koi K22",
        "Glimmer G23", "Circuit C24", "Opal O25",
        "Comet C26", "Lyra L27", "Dragon D28", "Sonar S29",
      ],
      prices: [
        0, 570, 570, 570, 570, 570, 820, 1040, 1320, 1650,
        1980, 2330, 2830, 3450, 3900, 4350, 4850, 5400, 5950, 6550,
        7150, 7800, 8500, 9200, 9950, 10700, 11500, 12350, 13200, 14100,
      ],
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
        "Aerie A14", "Ribbon R15", "Cinder C16",
        "Tusk T17", "Furnace F18", "Dart D19",
        "Boa B20", "Rosette R21", "Recurve R22",
        "Sickle S23", "Bellows B24", "Torpedo T25",
        "Cathedral C26", "Phoenix P27", "Requiem R28", "Siren S29",
      ],
      prices: [
        0, 480, 890, 1640, 2450, 3690, 4920, 6410, 8180, 10380,
        12300, 14650, 17500, 20750, 23400, 26250, 29250, 32450, 35850, 39400,
        43150, 47050, 51150, 55400, 59850, 64450, 69300, 74250, 79400, 84750,
      ],
    },
    turbo: {
      name: "Турбо",
      stat: "Тяга турбо",
      bonus: 5,
      items: [
        "Стандарт",
        "Pulse P1", "Pulse P2", "Pulse P3",
        "Vortex V4", "Vortex V5", "Vortex V6",
        "Apex A7", "Apex A8", "Apex A9",
        "Twin T10", "Twin T11", "Twin T12",
        "Cascade C13", "Cascade C14",
        "Harrier H15", "Stinger S16", "Dynamo D17",
        "Trident T18", "Marlin M19", "Caldera C20",
        "Helix H21", "Quasar Q22", "Fork V23",
        "Orbital O24", "Cobra S25", "Crosswind X26",
        "Corsair R27", "Regent R28", "Binary B29",
      ],
      prices: [
        0, 850, 1830, 3410, 4890, 6530, 8520, 10750, 13400, 16200,
        19500, 23100, 27000, 31400, 36400, 41050, 46050, 51350, 56950, 62900,
        69100, 75650, 82550, 89700, 97200, 105000, 113100, 121550, 130250, 139300,
      ],
    },
    cooling: {
      name: "Охлаждение",
      stat: "Восстановление",
      bonus: 6,
      items: [
        "Стандарт",
        "Flux F1", "Flux F2", "Flux F3",
        "Chill C4", "Chill C5", "Chill C6",
        "Polar P7", "Polar P8", "Polar P9",
        "Cryo C10", "Cryo C11", "Cryo C12",
        "Frost F13", "Frost F14",
        "Rift R15", "Sleet S16", "Boreal B17",
        "Tundra T18", "Brine B19", "Narwhal N20",
        "Mistral M21", "Blizzard B22", "Petal P23",
        "Drift D24", "Aurora A25", "Rime R26",
        "Yukon Y27", "Absolute Z28", "Glacier G29",
      ],
      prices: [
        0, 540, 1160, 2180, 3200, 4380, 5820, 7460, 9250, 11350,
        13600, 16100, 18900, 22000, 25400, 28650, 32150, 35850, 39750, 43900,
        48250, 52800, 57600, 62600, 67800, 73250, 78900, 84800, 90900, 97200,
      ],
    },
    brakes: {
      name: "Тормоза",
      stat: "Торможение",
      bonus: 2.5,
      items: [
        "Стандарт",
        "Fin F1", "Fin F2", "Fin F3",
        "Reef R4", "Reef R5", "Reef R6",
        "Claw C7", "Claw C8", "Claw C9",
        "Grip G10", "Grip G11", "Grip G12",
        "Anchor A13", "Anchor A14",
        "Orca O15", "Kelp K16", "Gyre G17",
        "Buckler B18", "Tidal T19", "Scythe S20",
        "Hive H21", "Prism P22", "Apex A23",
        "Fold F24", "Tempest T25", "Harrow H26",
        "Helix H27", "Atlas A28", "Diver D29",
      ],
      prices: [
        0, 500, 1080, 2020, 2970, 4150, 5460, 7070, 8910, 10900,
        13200, 15700, 18500, 21500, 24900, 28100, 31500, 35150, 38950, 43000,
        47300, 51750, 56450, 61350, 66500, 71800, 77350, 83150, 89100, 95300,
      ],
    },
  };
  const performance = ["engine", "pump", "handling", "boost", "exhaust", "turbo", "cooling", "brakes"];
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
    "#ffbd0a",
    "#ff1465",
    "#0aff56",
    "#ff5d03",
    "#009bff",
    "#d436ff",
    "#ffde77",
    "#7153ff",
    "#ff8493",
    "#52ffe1",
    "#eb27b1",
    "#76cfff",
    "#ff7858",
    "#707fff",
    "#ff1435",
    "#12ffbd",
  ];
  const stock = Object.fromEntries(keys.map((k) => [k, 0]));
  const validOption = (key, level) =>
    Object.hasOwn(catalog, key) &&
    Number.isInteger(level) &&
    level >= 0 &&
    level < catalog[key].items.length;
  const installed = (tuning, key) => validOption(key, tuning?.[key]) ? tuning[key] : 0;
  // The garage displays the same percentage per level that the solver uses.
  const gain = (tuning, key) => (100 + catalog[key].bonus * installed(tuning, key)) / 100;

  // The first six settings stay compatible. Competition and factory
  // hardware have diminishing returns at the top end of the range.
  function rating(level) {
    if (level <= 5) return level;
    if (level <= 9) return 5 + (level - 5) * 0.625;
    if (level <= 13) return 7.5 + (level - 9) * 0.39;
    return 9.06 + (level - 13) * .16;
  }

  function spec(id, tuning = stock) {
    const { series, type } = vehicles[id] || vehicles[0];
    tuning ??= stock;
    const engine = rating(tuning.engine ?? 0);
    const pump = rating(tuning.pump ?? 0);
    const handling = rating(tuning.handling ?? 0);
    const boost = rating(tuning.boost ?? 0);
    const exhaust = rating(tuning.exhaust ?? 0);
    const turboGain = gain(tuning, "turbo");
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
    // The turbo multiplies only the additional thrust. The reservoir
    // retains its original contribution and determines the burn time.
    const extra = (9.5 + boost * 1.35 + (type === 4 ? 1.65 : 0)) * turboGain;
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
      turboPower: installed(tuning, "turbo") / (catalog.turbo.items.length - 1),
      turboGain,
      // Extra load on the trim tab above the original powertrain range.
      trimLoad: (Math.max(0, engine - 9.06) + Math.max(0, pump - 9.06) +
        2 * Math.max(0, boost - 9.06) + Math.max(0, exhaust - 9.06)) / 12,
      coolingGain: gain(tuning, "cooling"),
      brakeGain: gain(tuning, "brakes"),
      power: Math.round((id === 24 ? 74 : 138) + series * 28 + engine * 24 + pump * 6 + type * 4 + exhaust * 5),
    };
  }

  // One base-36 digit per part. Existing levels keep their digits, 29 is t.
  // Keep old record and ghost keys at four or five digits. Once a new
  // part is installed all eight positions are explicit, even a stock exhaust.
  function performanceKey(tuning) {
    const code = performance.map((key) => installed(tuning, key).toString(36)).join("");
    if (!code.endsWith("000")) return code;
    return code.slice(0, code[4] === "0" ? 4 : 5);
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const validId = (id) => Number.isInteger(id) && id >= 0 && id < vehicles.length;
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
