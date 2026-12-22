const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Vilnius" });
export const dayOf = (time = new Date()) => calendar.format(time);
const valid = (s) => typeof s === "string" && /[а-яё]{2}/i.test(s) && !/[<>\r\n]/u.test(s);
const key = (s) => s.trim().replace(/\s+/gu, " ").toLocaleLowerCase("ru");

export function validate(days, today = dayOf()) {
  if (!Array.isArray(days) || !days.length) throw Error("Пустая история");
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
    for (const { title, changes } of sections) {
      if (!valid(title) || !Array.isArray(changes) || !changes.length || !changes.every(valid))
        throw Error("Укажите заголовок и изменения на русском языке");
      if (names.has(key(title))) throw Error("Объедините одноимённые темы дня");
      if (new Set(changes.map(key)).size !== changes.length) throw Error("Повтор изменения");
      names.add(key(title));
    }
  }
}

export function addRelease(days, date, title, changes) {
  validate([{ date, sections: [{ title, changes }] }], date);
  let day = days[0];
  if (!day || day.date !== date) {
    if (day && day.date > date) throw Error("Проверьте порядок дат");
    day = { date, sections: [] };
    days.unshift(day);
  }
  const i = day.sections.findIndex((s) => key(s.title) === key(title));
  if (i < 0) day.sections.unshift({ title: title.trim(), changes: changes.map((s) => s.trim()) });
  else {
    const section = day.sections[i];
    const seen = new Set(section.changes.map(key));
    const extra = changes.filter((s) => !seen.has(key(s)));
    if (!extra.length) return;
    section.changes.unshift(...extra);
    day.sections.splice(i, 1);
    day.sections.unshift(section);
  }
}
export function markdown(days) {
  const md = [
    "# История обновлений Sea Stack Sprint",
    "",
    "Эта же история доступна в главном меню игры в разделе «Обновления».",
    "",
  ];
  for (const day of days) {
    md.push(`## ${day.date}`, "");
    for (const entry of day.sections)
      md.push(`### ${entry.title}`, "", ...entry.changes.map((s) => "- " + s), "");
  }
  return md.join("\n");
}

export function script(days) {
  const rows = [
    '"use strict";',
    "",
    '// Обновляйте через node tools/changelog.mjs --add "Тема" "Изменение".',
    "// Одна дата на календарный день. Последнее изменение находится в начале дня.",
    "SeaRace.updates = [",
  ];
  for (const { date, sections } of days) {
    rows.push("  {", "    date: " + JSON.stringify(date) + ",", "    sections: [");
    for (const { title, changes } of sections)
      rows.push(
        "      {",
        "        title: " + JSON.stringify(title) + ",",
        "        changes: [",
        ...changes.map((c) => "          " + JSON.stringify(c) + ","),
        "        ],",
        "      },",
      );
    rows.push("    ],", "  },");
  }
  return [...rows, "];", ""].join("\n");
}
