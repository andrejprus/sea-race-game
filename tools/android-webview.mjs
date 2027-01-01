// Build only the scripts that need syntax lowering. The modern APK and web
// pages continue to use every original file byte for byte.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { homedir } from "node:os";

const require = createRequire(import.meta.url);
const version = "0.25.12";
const prefix = join(homedir(), ".codex/sea-race-game/build-tools");
const location = process.env.SEA_ESBUILD || join(prefix, "node_modules/esbuild");
const compiler = require(location);
if (compiler.version !== version) throw Error("The APK compiler requires esbuild " + version);

const { scripts: input, styles } = JSON.parse(readFileSync(0, "utf8"));
const paths = Object.keys(input);
const transformed = new Map();
let next = 0;
async function worker() {
  while (next < paths.length) {
    const path = paths[next++], source = input[path];
    const convert = target => compiler.transform(source, {
      target, sourcefile: path, charset: "utf8", legalComments: "inline", minifyWhitespace: true, treeShaking: false
    });
    const [old, current] = await Promise.all([convert("chrome58"), convert("esnext")]);
    if (old.code !== current.code) transformed.set(path, old.code);
  }
}
await Promise.all([worker(), worker()]);
const scripts = {};
for (const path of paths) if (transformed.has(path)) scripts[path] = transformed.get(path);
// The stylesheet still lives one directory below the entry point, so all
// relative font, icon and background URLs keep their original meaning.
const loweredStyles = await compiler.transform(styles, {
  loader: "css", target: "chrome58", charset: "utf8", legalComments: "inline"
});
const css = loweredStyles.code
  .replace(/(\d)[dls]vh\b/g, "$1vh")
  .replace(/:is\(/g, ":-webkit-any(")
  .replace(/^(\s*)gap: (.*);/gm, "$1grid-gap: $2;\n$&");
process.stdout.write(JSON.stringify({ scripts, css }));
