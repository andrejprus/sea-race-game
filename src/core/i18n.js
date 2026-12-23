"use strict";

// Local dictionaries use the Russian UI copy as the key. Neither display strings
// nor translated item names are used as IDs in saves, races or loadouts.
SeaRace.i18n = (() => {
  const names = Object.freeze({
    en: "English",
    zh: "简体中文",
    hi: "हिन्दी",
    es: "Español",
    ar: "العربية",
    fr: "Français",
    bn: "বাংলা",
    pt: "Português",
    id: "Bahasa Indonesia",
    ur: "اردو",
    ru: "Русский",
    de: "Deutsch",
    ja: "日本語",
    pcm: "Naijá",
    arz: "مصري",
    mr: "मराठी",
    vi: "Tiếng Việt",
    te: "తెలుగు",
    sw: "Kiswahili",
    ha: "Hausa",
  });
  const valid = (code) => typeof code === "string" && Object.hasOwn(names, code);
  // Flags are visual cues only. A country can have more than one language.
  const flags = Object.freeze({
    en: "gb", zh: "cn", hi: "in", es: "es", ar: "sa",
    fr: "fr", bn: "bd", pt: "br", id: "id", ur: "pk",
    ru: "ru", de: "de", ja: "jp", pcm: "ng", arz: "eg",
    mr: "in", vi: "vn", te: "in", sw: "tz", ha: "ng",
  });
  const locales = { zh: "zh-Hans", pt: "pt-BR", arz: "ar-EG", pcm: "en-NG" };
  const tables = new Map(Object.keys(names).map((code) => [code, new Map()]));
  let language = "ru";
  let dictionary = tables.get(language);
  const locale = () => locales[language] || language;
  const cyrillic = /[а-яё]/i;
  const fragments = new Map();

  function add(codes, rows) {
    for (const [source, ...values] of rows) {
      codes.forEach((code, index) => tables.get(code).set(source, values[index]));
      // Short phrases can also be used next to a changing lap, name or time.
      if (source.length > 100) continue;
      const first = source[0].toLowerCase();
      if (!fragments.has(first)) fragments.set(first, []);
      fragments.get(first).push({ source, lower: source.toLowerCase() });
    }
    for (const parts of fragments.values()) parts.sort((a, b) => b.source.length - a.source.length);
  }

  function t(value) {
    if (language === "ru" || typeof value !== "string" || !cyrillic.test(value)) return value;
    const exact = dictionary.get(value);
    if (exact) return exact;
    const key = value.trim().replace(/\s+/gu, " ");
    if (dictionary.has(key)) return value.replace(value.trim(), () => dictionary.get(key));
    // Composite labels keep their punctuation, scores, key bindings and names.
    if (language === "en" || language === "pcm")
      value = value.replace(/\b([1-6]) место/g, (_, n) => n + (["", "st", "nd", "rd"][n] || "th") + " место");
    const lower = value.toLowerCase();
    let result = "";
    for (let i = 0; i < value.length; ) {
      const candidates = fragments.get(lower[i]);
      const boundary = !cyrillic.test(lower[i]) || !cyrillic.test(lower[i - 1] || "");
      const match = candidates && boundary && candidates.find(({ lower: phrase }) =>
        lower.startsWith(phrase, i) &&
        (!cyrillic.test(phrase.at(-1)) || !cyrillic.test(lower[i + phrase.length] || "")),
      );
      if (match) {
        result += dictionary.get(value.slice(i, i + match.source.length)) || dictionary.get(match.source);
        i += match.source.length;
      } else result += value[i++];
    }
    return result;
  }

  // Keep the original text only for live nodes. This lets the persistent menu
  // and a paused race switch several times without translating a translation.
  const originals = new WeakMap();
  const attrs = ["aria-label", "aria-description", "aria-valuetext", "data-hint", "placeholder", "title"];
  function localize(node, attr = "") {
    const current = attr ? node.getAttribute(attr) : node.data;
    if (!current) return;
    let fields = originals.get(node);
    const prev = fields?.[attr];
    const source = prev?.shown === current ? prev.source : current;
    if (!cyrillic.test(source)) return;
    const shown = t(source);
    if (current === shown) return;
    if (!fields) originals.set(node, (fields = {}));
    fields[attr] = { source, shown };
    if (attr) node.setAttribute(attr, shown);
    else node.data = shown;
  }
  function visit(node) {
    if (node.nodeType === 3) return localize(node);
    if (node.nodeType !== 1 || node.translate === false || node.matches("script,style,noscript")) return;
    for (const name of attrs) if (node.hasAttribute(name)) localize(node, name);
    for (let child = node.firstChild; child; child = child.nextSibling) visit(child);
  }
  function refresh(node) {
    if (language !== "ru") visit(node);
  }
  function changed(records) {
    for (const record of records) {
      const el = record.target.nodeType === 3 ? record.target.parentElement : record.target;
      if (!el?.isConnected || el.closest('[translate="no"]')) continue;
      if (record.type === "attributes") localize(el, record.attributeName);
      else if (record.type === "characterData") localize(record.target);
      else for (const added of record.addedNodes) if (added.isConnected) visit(added);
    }
  }

  // The HUD can emit the same label every frame. Avoid both a DOM write and
  // another lookup when the source has not changed.
  function write(el, value) {
    const source = String(value);
    const text = el.firstChild;
    const prev = text && originals.get(text)?.[""];
    if (prev?.source === source && prev.shown === el.textContent) return;
    if (el.textContent === source) return;
    el.textContent = source;
    if (language !== "ru" && el.firstChild) localize(el.firstChild);
  }
  const original = (el) => originals.get(el.firstChild)?.[""]?.source ?? el.textContent;
  let observer;
  function use(code) {
    code = valid(code) ? code : "ru";
    if (code === language) return;
    language = code;
    dictionary = tables.get(code);
    if (typeof document === "undefined") return;
    observer?.disconnect();
    document.documentElement.lang = code;
    document.documentElement.dir = ["ar", "arz", "ur"].includes(code) ? "rtl" : "ltr";
    visit(document.querySelector("title"));
    visit(document.body);
    if (code === "ru") return;
    // The game mounts sheets, tooltips and dialogs independently. Observe only
    // text and accessible labels, never animation or canvas style changes.
    observer ??= new MutationObserver(changed);
    observer.observe(document.body, {
      subtree: true, childList: true, characterData: true, attributeFilter: attrs,
    });
  }
  return { names, flags, valid, add, use, t, locale, write, original, refresh, get language() { return language; } };
})();
