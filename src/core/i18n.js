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
  let rtl = false;
  let dictionary = tables.get(language);
  const locale = () => locales[language] || language;
  // Reuse the active locale's formatters for live HUD readings. Leave
  // timestamps, file formats, simulation values and persistent IDs untouched.
  const formats = new Map();
  let rules;
  function decimal(value, digits) {
    if (!Number.isFinite(value)) return "—";
    if (!formats.has(digits)) {
      formats.set(digits, new Intl.NumberFormat(locale(), {
        useGrouping: false,
        minimumFractionDigits: digits ?? 0,
        maximumFractionDigits: digits ?? 3,
      }));
    }
    return formats.get(digits).format(value);
  }
  function plural(value) {
    rules ??= new Intl.PluralRules(locale());
    return rules.select(value);
  }
  const cyrillic = /[а-яё]/i;
  const fragments = new Map();
  const sentences = [];
  const slot = /\{([a-z]+)\}/g;
  // Only game-authored templates are compiled. Match the entire label so
  // a translated field can move without consuming neighboring HUD text.
  function sentence(source) {
    const parts = source.split(slot);
    const names = [], pattern = parts.map((part, i) => {
      if (!(i % 2)) return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      names.push(part);
      // Wave test presets keep their original, fixed-precision names in data.
      if (part === "height") return "(\\d+,\\d{2})";
      return "(.{1,128}?)";
    });
    sentences.push({ source, names, first: parts[0], last: parts.at(-1), match: new RegExp("^" + pattern.join("") + "$", "u") });
  }
  function fill(key, values) {
    return (dictionary.get(key) || key).replace(slot, (token, field) => values[field] ?? token);
  }
  function position(_, n, season) {
    const key = season ? "{place} место в сезоне" : "{place} место";
    let place = n;
    if (language === "en" || language === "pcm") place += ["", "st", "nd", "rd"][n] || "th";
    if (language === "fr") place += n === "1" ? (season ? "er" : "re") : "e";
    return fill(key, { place });
  }
  function translateSentence(key) {
    for (const form of sentences) {
      if (!key.startsWith(form.first) || !key.endsWith(form.last)) continue;
      const fields = form.match.exec(key);
      if (!fields) continue;
      const values = {};
      form.names.forEach((name, i) => {
        const field = fields[i + 1];
        values[name] = name === "height" ? decimal(Number(field.replace(",", ".")), 2) : t(field);
      });
      return fill(form.source, values);
    }
  }

  function add(codes, rows) {
    for (const [source, ...values] of rows) {
      codes.forEach((code, index) => tables.get(code).set(source, values[index]));
      if (source.includes("{")) {
        if (!source.startsWith("{place}") && !source.startsWith("{score}")) sentence(source);
        continue;
      }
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
    const translated = translateSentence(key);
    if (translated) return value.replace(value.trim(), () => translated);
    if (value.includes(" место")) value = value.replace(/\b([1-6]) место( в сезоне)?(?![а-яё])/g, position);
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
  // Keep the sign, digits and Latin unit together, including Arabic-Indic
  // decimals. A range like 0–80 also reads left to right before an Arabic unit.
  const quantity = /[+−-]?\p{Nd}+(?:[.,\u066b\u066c–]\p{Nd}+)* (?:CR|hp|kg|km\/h|m\/s²?)(?!\p{L})|\p{Nd}+–\p{Nd}+/gu;
  function localize(node, attr = "") {
    const current = attr ? node.getAttribute(attr) : node.data;
    if (!current) return;
    let fields = originals.get(node);
    const prev = fields?.[attr];
    const source = prev?.shown === current ? prev.source : current;
    if (!cyrillic.test(source) && !source.includes(" CR")) return;
    let shown = t(source);
    // Apply LRI/PDI to display text only. Source strings, names marked
    // translate="no" and accessible labels keep their original characters.
    if (rtl && !attr && node.parentElement?.dir !== "ltr")
      shown = shown.replace(quantity, "\u2066$&\u2069");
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
    rtl = ["ar", "arz", "ur"].includes(code);
    dictionary = tables.get(code);
    formats.clear();
    rules = undefined;
    if (typeof document === "undefined") return;
    observer?.disconnect();
    document.documentElement.lang = code;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    visit(document.querySelector("title"));
    visit(document.body);
    SeaRace.atlas?.refreshLanguage?.();
    if (code === "ru") return;
    // The game mounts sheets, tooltips and dialogs independently. Observe only
    // text and accessible labels, never animation or canvas style changes.
    observer ??= new MutationObserver(changed);
    observer.observe(document.body, {
      subtree: true, childList: true, characterData: true, attributeFilter: attrs,
    });
  }
  return { names, flags, valid, add, use, t, fill, locale, decimal, plural, write, original, refresh, get language() { return language; } };
})();
