"use strict";

SeaRace.customize = (() => {
  const { vehicles, keys, validOption, stock } = SeaRace.fleet;
  const zones = {
    body: "Корпус",
    trim: "Вставки",
    base: "Днище",
    seat: "Седло",
    grip: "Руль",
    metal: "Металл",
    suit: "Жилет",
    helmet: "Шлем",
    glass: "Визор",
  };
  const finishes = ["Глянец", "Матовый", "Металлик", "Перламутр", "Карбон", "Хром"];
  const shapes = {
    bolt: "Молния",
    flame: "Огонь",
    wave: "Волна",
    rings: "Мишень",
    star: "Звезда",
    checker: "Шашки",
    slashes: "Полосы",
    arrows: "Стрелы",
    fins: "Плавники",
    wings: "Крылья",
    shark: "Зубы",
    sun: "Закат",
    compass: "Компас",
    octopus: "Кракен",
    trident: "Трезубец",
    ray: "Скат",
    peaks: "Вершины",
    palm: "Пальма",
    pulse: "Пульс",
    orca: "Косатка",
    comet: "Комета",
    sail: "Парус",
    number: "Номер",
    text: "Надпись",
    champion: "Чемпион",
  };
  const areas = {
    both: "Оба борта",
    left: "Левый борт",
    right: "Правый борт",
    top: "Капот",
    back: "Корма",
  };
  const maxLayers = 10;
  const color = (s, backup) => (typeof s === "string" && /^#[a-f0-9]{6}$/i.test(s) ? s : backup);
  const range = (n, min, max, fallback) =>
    Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  const choice = (v, options, fallback) =>
    typeof v === "string" && Object.hasOwn(options, v) ? v : fallback;

  function layer(d = {}) {
    const type = choice(d?.type, shapes, "bolt");
    const text =
      typeof d?.text === "string"
        ? d.text
            .toUpperCase()
            .replace(/[^A-ZА-ЯЁ0-9 ._+\-]/gu, "")
            .slice(0, 12)
        : "";
    return {
      type,
      area: choice(d?.area, areas, "both"),
      x: range(d?.x, -100, 100, 10),
      y: range(d?.y, -100, 100, 0),
      size: range(d?.size, 10, 250, 100),
      angle: range(d?.angle, -180, 180, 0),
      opacity: range(d?.opacity, 5, 100, 100),
      color: color(d?.color, type === "champion" ? "#ffbf37" : "#ffffff"),
      text: type === "number" ? text.replace(/\D/g, "").slice(0, 3) || "01" : text || "SPRINT",
    };
  }
  function appearance(id, data) {
    const paint = vehicles[id].paint;
    const defaults = {
      body: paint,
      trim: "#f4f8fc",
      base: "#101825",
      seat: "#192233",
      metal: "#a5adb7",
      grip: "#111b2b",
      suit: "#ff5815",
      helmet: "#ff6017",
      glass: "#1177b6",
    };
    const colors = {};
    for (const [key, value] of Object.entries(defaults))
      colors[key] = color(data?.colors?.[key], value);
    const jersey =
      Number.isInteger(data?.jersey) && data.jersey >= 0 && data.jersey <= 99 ? data.jersey : id + 1;
    return {
      colors,
      jersey,
      finish: Number.isInteger(data?.finish) && finishes[data.finish] ? data.finish : 0,
      decals: Array.isArray(data?.decals) ? data.decals.slice(0, maxLayers).map(layer) : [],
    };
  }
  // An unrecognized level and any unpurchased equipped level revert to stock.
  // Restoring styles is separate from changing paid equipment.
  function setup(id, data) {
    const tuning = { ...stock },
      owned = {};
    for (const key of keys) {
      const levels = Array.isArray(data?.owned?.[key]) ? data.owned[key] : [];
      owned[key] = [...new Set([0, ...levels.filter((n) => validOption(key, n))])];
      const level = data?.tuning?.[key];
      if (owned[key].includes(level)) tuning[key] = level;
    }
    const styles = Array.from({ length: 3 }, (_, i) =>
      data?.styles?.[i] ? appearance(id, data.styles[i]) : null,
    );
    return { tuning, owned, look: appearance(id, data?.look), styles };
  }

  return { zones, finishes, shapes, areas, maxLayers, layer, appearance, setup };
})();
