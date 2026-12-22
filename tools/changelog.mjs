import { readFile, writeFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const feed = new URL("../src/game/updates.js", import.meta.url);
const file = new URL("../CHANGELOG.md", import.meta.url);
const [mode, title, ...changes] = process.argv.slice(2);
if (mode && !["--add", "--check"].includes(mode)) throw Error("Используйте --add или --check");
const feedText = await readFile(feed, "utf8");
const ctx = { SeaRace: {} };
runInNewContext(feedText, ctx, { timeout: 1000 });
const entries = ctx.SeaRace.updates;
const valid = (s) => typeof s === "string" && /[а-яё]{2}/i.test(s) && !/[<>\r\n]/u.test(s);
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Vilnius" }).format(new Date());
if (mode === "--add") entries.unshift({ date: today, title, changes });
if (!entries?.length) throw Error("Пустая история");
for (const [i, item] of entries.entries()) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(item.date) ||
    item.date > today ||
    (i && item.date > entries[i - 1].date)
  )
    throw Error("Проверьте даты обновлений");
  if (
    !valid(item.title) ||
    !Array.isArray(item.changes) ||
    !item.changes.length ||
    !item.changes.every(valid)
  )
    throw Error("Укажите заголовок и изменения на русском языке");
  if (entries.slice(0, i).some((e) => e.date === item.date && e.title === item.title))
    throw Error("Запись с таким заголовком уже есть");
}
const md = [
  "# История обновлений Sea Stack Sprint",
  "",
  "Эта же история доступна в главном меню игры в разделе «Обновления».",
  "",
];
for (const e of entries)
  md.push(`## ${e.date} · ${e.title}`, "", ...e.changes.map((s) => "- " + s), "");
const content = md.join("\n");
if (mode === "--check") {
  if ((await readFile(file, "utf8")) !== content)
    throw Error("История в файле расходится с игрой. Запустите node tools/changelog.mjs");
  const instructions = await readFile(new URL("../AGENTS.md", import.meta.url), "utf8");
  if (!instructions.includes("node tools/changelog.mjs --check"))
    throw Error("Проверьте правило обновления истории");
} else {
  if (mode === "--add") {
    const marker = "SeaRace.updates = [";
    if (!feedText.includes(marker)) throw Error("Не найден список изменений");
    const e = entries[0];
    const message = [
      "  {",
      "    date: " + JSON.stringify(e.date) + ",",
      "    title: " + JSON.stringify(title) + ",",
      "    changes: [",
      ...changes.map((c) => "      " + JSON.stringify(c) + ","),
      "    ],",
      "  },",
    ];
    await writeFile(
      feed,
      feedText.replace(marker, () => marker + "\n" + message.join("\n")),
    );
  }
  await writeFile(file, content);
}
console.log("changelog synchronized ·", entries.length, "записей ·", entries[0].title);
