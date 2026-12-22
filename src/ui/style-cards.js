"use strict";
SeaRace.StyleCards = (() => {
  const { paints, preview } = SeaRace.styleCatalog;
  const { icon } = SeaRace;
  const { number } = SeaRace.ui;
  // All cards use the actual paint and the right-side layers in the hull
  // atlas. Reuse thumbnails while paging through the catalog and editing.
  const images = new Map();
  function silhouette(id, custom) {
    if (!custom && images.has(id)) return images.get(id);
    const c = document.createElement("canvas");
    c.width = 368;
    c.height = 100;
    c.setAttribute("aria-hidden", "true");
    const ctx = c.getContext("2d");
    const { colors: p, decals } = custom || preview(id, 0);
    const draw = (d, color) => {
      const a = new Path2D(d);
      ctx.fillStyle = color;
      ctx.fill(a);
      return a;
    };
    ctx.translate(4, -2);
    draw("M18 88Q180 80 325 84Q312 94 174 95Q25 95 18 88", "#000919a6");
    draw("M62 65L101 26Q139 19 165 35L208 32L232 50Z", p.seat);
    draw("M74 54L109 32Q131 27 154 40L189 42L203 49Z", p.trim);
    draw("M180 48L222 27L212 18L226 14L252 41L271 54Z", p.body);
    draw("M227 24L200 16L197 19L194 11L209 9L236 18Z", p.metal);
    draw("M235 38L257 21L268 21L280 43Z", p.glass);
    draw("M19 54L282 36L347 50L301 74L248 87H44Z", p.base);
    const hull = draw("M13 57L77 44L148 45L240 34Q299 24 347 50L316 64L245 76H40Z", p.body);
    ctx.save();
    ctx.clip(hull);
    ctx.translate(177, 58);
    for (const d of decals) {
      if (!["both", "right"].includes(d.area)) continue;
      ctx.save();
      ctx.translate(d.x * 1.14, -d.y * 0.21);
      ctx.rotate((d.angle * Math.PI) / 180);
      ctx.scale(d.size * 0.00285, d.size * 0.00223);
      SeaRace.livery.symbol(ctx, d);
      ctx.restore();
    }
    ctx.restore();
    const gloss = ctx.createLinearGradient(0, 29, 0, 79);
    gloss.addColorStop(0, "#ffffffb0");
    gloss.addColorStop(0.52, "#f7ffff00");
    gloss.addColorStop(1, "#040e2038");
    ctx.fillStyle = gloss;
    ctx.fill(hull);
    draw("M9 55L89 40L195 40L243 32Q310 21 349 47L286 37L74 47L22 59Z", p.trim);
    draw("M48 76H243L326 59L278 75L239 81H50Z", p.trim);
    draw("M15 66H79L122 72H28Z", p.base);
    draw("M329 45L345 49L321 53Z", "#f7fdff");
    if (!custom) images.set(id, c);
    return c;
  }
  function tabs(profile, section) {
    const counts = {
      all: paints.length,
      owned: profile.data.ownedStyles.length,
      saved: profile.current.styles.filter(Boolean).length,
    };
    const labels = { all: "Все", owned: "Куплено", saved: "Свои" };
    return `<div class="style-tabs" role="group" aria-label="Готовые стили и сохранённые варианты">${Object.keys(
      labels,
    )
      .map(
        (key) =>
          `<button data-action="styleGroup" data-value="${key}" aria-pressed="${key === section}" class="${key === section ? "picked" : ""}">${labels[key]}<b>${counts[key]}${key === "saved" ? "/3" : ""}</b></button>`,
      )
      .join("")}</div>`;
  }
  function cards(profile, selected, owned) {
    if (owned && !profile.data.ownedStyles.length)
      return `<p class="small">Здесь появятся купленные стили. Любой из них можно применять на всех моделях.</p><button class="text-button quiet" data-action="styleGroup" data-value="all">Ко всем стилям ${icon("next", 16)}</button>`;
    const items = paints
      .map(({ name, price }, i) => {
        const cost = profile.stylePrice(i),
          picked = selected === i;
        if (owned && cost) return "";
        let label = cost ? `${number(cost)} CR` : `${icon("check", 13)} Куплено`;
        if (cost && cost < price) label = `<del>${number(price)}</del> ${label}`;
        return `<button type="button" class="style-card ${picked ? "picked" : ""}" data-action="preset" data-value="${i}" aria-pressed="${picked}" aria-label="${name} · ${cost ? number(cost) + " CR" : "куплено"}">
      <span data-sample="${i}"></span><b>${name}</b>
      <small class="${cost ? (cost < price ? "deal" : "") : "paid"}">${label}</small>
    </button>`;
      })
      .join("");
    return `<p class="style-tip">${owned ? "Применяй на любой модели бесплатно." : "Примерка бесплатна. Покупка для всех моделей."}</p>
     <div class="presets">${items}</div>`;
  }
  function mount(panel, saved) {
    for (const node of panel.querySelectorAll("[data-saved]"))
      node.replaceChildren(silhouette(null, saved[+node.dataset.saved]));
    for (const node of panel.querySelectorAll("[data-sample]"))
      node.replaceChildren(silhouette(+node.dataset.sample));
  }
  return { tabs, cards, mount };
})();
