const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Vilnius" });
export const dayOf = (time = new Date()) => calendar.format(time);
const valid = (s) => typeof s === "string" && /[а-яё]{2}/i.test(s) && !/[<>\r\n]/u.test(s);
const key = (s) => s.trim().replace(/\s+/gu, " ").toLocaleLowerCase("ru");

// The same publication rule applies to old entries and newly merged lines.
// Normalize typographic variants before testing whole words and word stems.
const privateTopic =
  /(?:^|[^\p{L}])(?:груд(?:ь|и|е|н|я|ь?ю|$)|бюст|декольте|вырез|(?:мини[\s\p{Pd}]*)?бикини|breasts?\b|bust\b|neckline|cleavage|(?:mini[\s\p{Pd}]*)?bikini|grud['’]?(?:i|ju)?\b)/iu;
function publicNote(line) {
  if (privateTopic.test(line.normalize("NFKC").replace(/\p{Cf}/gu, "")))
    throw Error("Тема исключена из публикации по просьбе пользователя");
}

// A release number is an integer count of hundredths. Never round a float.
function nextVersions(current, count) {
  const last = current ? Number(current.replace(".", "")) : 99;
  if (last + count > 9999) throw Error("Достигнут предел формата XX.XX");
  return Array.from({ length: count }, (_, i) => {
    const digits = String(last + count - i).padStart(4, "0");
    return digits.slice(0, 2) + "." + digits.slice(2);
  });
}

// On the first publication, number the original list from the bottom up.
// Subsequent additions keep their own numbers even if a topic moves to the top.
function numberHistory(days) {
  if (days[0].sections[0].versions) return;
  let current;
  for (const section of days.flatMap(day => day.sections).reverse()) {
    section.versions = nextVersions(current, section.changes.length);
    current = section.versions[0];
  }
}

export function validate(days, today = dayOf()) {
  if (!Array.isArray(days) || !days.length) throw Error("Пустая история");
  const numbered = days[0]?.sections?.[0]?.versions !== undefined;
  const seen = new Set();
  let ceiling = "99.99";
  let previous;
  for (const { date, sections } of days) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      date > today
    )
      throw Error("Некорректная дата обновления");
    if (previous && date >= previous)
      throw Error("Каждую дату указывайте один раз, начиная с последней");
    previous = date;
    if (!Array.isArray(sections) || !sections.length) throw Error("Укажите темы дня");
    const names = new Set();
    let newest = ceiling;
    let oldest = ceiling;
    for (const { title, changes, versions } of sections) {
      if (!valid(title) || !Array.isArray(changes) || !changes.length || !changes.every(valid))
        throw Error("Укажите заголовок и изменения на русском языке");
      publicNote(title);
      changes.forEach(publicNote);
      if (names.has(key(title))) throw Error("Объедините одноимённые темы дня");
      if (new Set(changes.map(key)).size !== changes.length) throw Error("Повтор изменения");
      names.add(key(title));
      if (!numbered && versions === undefined) continue;
      if (!numbered || !Array.isArray(versions) || versions.length !== changes.length)
        throw Error("У каждого изменения должна быть версия");
      if (versions[0] > newest) throw Error("Сначала укажите самую свежую тему");
      newest = versions[0];
      for (const [i, version] of versions.entries()) {
        if (typeof version !== "string" || !/^\d{2}\.\d{2}$/.test(version) || version < "01.00")
          throw Error("Нужна версия в формате XX.XX");
        if (seen.has(version) || version > ceiling || (i && version > versions[i - 1]))
          throw Error("Повтор или неверный порядок версий");
        seen.add(version);
        if (version < oldest) oldest = version;
      }
    }
    ceiling = oldest;
  }
}

export function addRelease(days, date, title, changes) {
  validate([{ date, sections: [{ title, changes }] }], date);
  const current = days[0]?.sections[0].versions?.[0];
  let day = days[0];
  if (!day || day.date !== date) {
    if (day && day.date > date) throw Error("Проверьте порядок дат");
    day = { date, sections: [] };
    days.unshift(day);
  }
  const i = day.sections.findIndex((s) => key(s.title) === key(title));
  const section = day.sections[i] ?? { title: title.trim(), changes: [] };
  const seen = new Set(section.changes.map(key));
  const extra = changes.map(s => s.trim()).filter(s => !seen.has(key(s)));
  if (!extra.length) return;
  if (current) section.versions = [...nextVersions(current, extra.length), ...(section.versions ?? [])];
  section.changes.unshift(...extra);
  if (i >= 0) day.sections.splice(i, 1);
  day.sections.unshift(section);
}

export function markdown(days) {
  validate(days, days[0]?.date);
  numberHistory(days);
  const md = [
    "# История обновлений Sea Stack Sprint",
    "",
    `**Текущая версия ${days[0].sections[0].versions[0]}**`,
    "",
    "Чтобы открыть историю в игре, нажмите на номер версии в правом нижнем углу главного меню. Для перехода к прошлым выпускам выберите дату над списком.",
    "",
  ];
  for (const day of days) {
    md.push(`## ${day.date}`, "");
    for (const entry of day.sections)
      md.push(`### ${entry.title}`, "", ...entry.changes.map((s, i) => `- **${entry.versions[i]}** · ${s}`), "");
  }
  return md.join("\n");
}

// Wrap long paragraphs only in the generated JS. Keep every space in
// the original string so the game, translations and Markdown stay in sync.
function changeLine(text) {
  const parts = [];
  while (JSON.stringify(text).length > 203) {
    const space = text.lastIndexOf(" ", 160);
    if (space < 1) break;
    parts.push(JSON.stringify(text.slice(0, space + 1)));
    text = text.slice(space + 1);
  }
  parts.push(JSON.stringify(text));
  return "          " + parts.join(" +\n            ") + ",";
}

export function script(days) {
  validate(days, days[0]?.date);
  numberHistory(days);
  const rows = [
    '"use strict";',
    "",
    '// Обновляйте через node tools/changelog.mjs --add "Тема" "Изменение".',
    "// Одна дата на календарный день. Последнее изменение находится в начале дня.",
    "SeaRace.updates = [",
  ];
  for (const { date, sections } of days) {
    rows.push("  {", "    date: " + JSON.stringify(date) + ",", "    sections: [");
    for (const { title, changes, versions } of sections)
      rows.push(
        "      {",
        "        title: " + JSON.stringify(title) + ",",
        "        changes: [",
        ...changes.map(changeLine),
        "        ],",
        "        versions: [" + versions.map(v => JSON.stringify(v)).join(", ") + "],",
        "      },",
      );
    rows.push("    ],", "  },");
  }
  return [...rows, "];", "SeaRace.version = SeaRace.updates[0].sections[0].versions[0];", ""].join("\n");
}
