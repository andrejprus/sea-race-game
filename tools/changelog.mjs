import { readFile, writeFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { addRelease, dayOf, markdown, script, validate } from "./release-days.mjs";

const feed = new URL("../src/game/updates.js", import.meta.url);
const file = new URL("../CHANGELOG.md", import.meta.url);
const [mode, title, ...changes] = process.argv.slice(2);
if (mode && !["--add", "--check"].includes(mode)) throw Error("Используйте --add или --check");
const ctx = { SeaRace: {} };
const source = await readFile(feed, "utf8");
runInNewContext(source, ctx, { timeout: 1000 });
const days = ctx.SeaRace.updates;
const today = dayOf();
validate(days, today);
if (mode === "--add") {
  addRelease(days, today, title, changes);
  validate(days, today);
}
const content = markdown(days);
const version = days[0].sections[0].versions[0];
if (mode === "--check") {
  if (ctx.SeaRace.version !== version) throw Error("Версия в меню расходится с историей");
  if ((await readFile(file, "utf8")) !== content)
    throw Error("История в файле расходится с игрой. Запустите node tools/changelog.mjs");
  const instructions = await readFile(new URL("../AGENTS.md", import.meta.url), "utf8");
  if (
    !instructions.includes("node tools/changelog.mjs --check") ||
    !instructions.includes("Одна дата — один раздел") ||
    !instructions.includes("Постоянное исключение")
  )
    throw Error("Проверьте правило обновления истории");
} else {
  const updated = script(days);
  if (source !== updated) await writeFile(feed, updated);
  await writeFile(file, content);
}
console.log(
  "changelog synchronized · версия", version, "· дат",
  days.length,
  "· тем",
  days.reduce((n, day) => n + day.sections.length, 0),
  "·",
  days[0].sections[0].title,
);
