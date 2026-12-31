"use strict";

SeaRace.pauseView = (() => {
  const { icon } = SeaRace;
  const { seconds } = SeaRace.ui;
  const modes = {
    career: ["trophy", "Карьера"],
    single: ["flag", "Быстрая гонка"],
    knockout: ["knockout", "На вылет"],
    trial: ["clock", "На время"],
    demo: ["garage", "Тест-драйв"],
  };

  // Same orientation as the HUD. Fit the actual boats as well as the spline
  // so even a rider outside the buoys keeps their position on the chart.
  function chart({ track, race, player }) {
    const path = Array.from({ length: 240 }, (_, i) => track.path(track.length * i / 240));
    const boats = race.racers.filter((r) => r.finishTime === null);
    const points = path.concat(boats);
    const xs = points.map((p) => p.x);
    const zs = points.map((p) => p.z);
    const left = Math.max(...xs), top = Math.max(...zs);
    const width = left - Math.min(...xs), height = top - Math.min(...zs);
    const scale = Math.min(380 / width, 224 / height);
    const coord = (p) => [((left - p.x) * scale).toFixed(2), ((top - p.z) * scale).toFixed(2)];
    const pose = (p) => `translate(${coord(p)}) rotate(${-p.yaw * 180 / Math.PI})`;
    const line = path.map(coord).join(" ");
    const credited = Math.min(player.progress, player.returnAt ?? Infinity);
    const lap = race.knockout ? Math.max(0, Math.floor(credited / track.length)) : player.lap - 1;
    const percent = 100 * SeaRace.math.clamp(credited / track.length - lap);
    const rivals = boats.filter((b) => b !== player).map((b) =>
      `<circle transform="translate(${coord(b)})" r="5" fill="${SeaRace.profile.rivals[b.id - 1]}" stroke="#052037" stroke-width="2"/>`
    );
    const arrows = [0.19, 0.47, 0.76].map((t) =>
      `<path transform="${pose(track.path(track.length * t))}" d="M-5 3 0-3 5 3"/>`
    );
    const side = path[0].x > left - width / 2 ? -1 : 1;
    return `<svg class="pause-route" role="img" aria-label="Маршрут"
        viewBox="-35 -28 ${width * scale + 70} ${height * scale + 56}">
      <polygon id="pause-course" points="${line}" pathLength="100" fill="none"/>
      <g fill="none" stroke-linejoin="round">
        <use href="#pause-course" stroke="#041729" stroke-width="19" opacity=".55"/>
        <use href="#pause-course" stroke="#1eedfa" stroke-width="13" opacity=".24"/>
        <use href="#pause-course" stroke="#5bf5fa" stroke-width="7"/>
        <use href="#pause-course" stroke="white" stroke-width="7" stroke-dasharray="${percent} 100"/>
      </g>
      <g fill="none" stroke="#085069" stroke-width="3" stroke-linejoin="round">${arrows.join("")}</g>
      <g transform="translate(${coord(path[0])}) scale(${side} 1)">
        <path d="M0 0 15-15V-35" stroke="#fff" stroke-width="2" fill="none"/>
        <path d="M15-35h18v12H15z" fill="#fff"/>
        <path d="M15-35h6v6h-6zM27-35h6v6h-6zM21-29h6v6h-6z" fill="#092135"/>
      </g>
      ${rivals.join("")}
      <g class="pause-pilot" transform="${pose(player)}">
        <circle r="23" fill="#ff952938" stroke="#ffb365" stroke-width="1.5"/>
        <circle r="17" fill="#062039" stroke="white" stroke-width="2"/>
        <path d="M0-11 9 10 0 6-9 10Z" fill="#ff9126" stroke="#ffb44d" stroke-linejoin="round" stroke-width="2"/>
      </g>
    </svg>`;
  }

  function metrics(s, knockout) {
    const { race, player, config } = s;
    const fraction = (n, total) => `<bdi dir="ltr">${n}<small> / ${total}</small></bdi>`;
    const order = race.order();
    let first;
    if (order.length > 1) {
      first = ["Место", fraction(order.indexOf(player) + 1, race.knockout?.count ?? order.length)];
    } else {
      const mph = s.profile.settings.mph || player.speedConfig.speedometer_unit === "mph";
      const speed = Math.round(player.velocity.dial * (mph ? 2.23693629 : 3.6));
      first = ["Скорость", `${speed} <small>${mph ? "mph" : "км/ч"}</small>`];
    }
    const second = knockout
      ? ["До вылета", knockout.remaining]
      : ["Круг", fraction(Math.min(player.lap, config.laps), config.laps)];
    return [first, second, ["Время", seconds(race.time)]].map(([label, value]) =>
      `<div><dt>${label}</dt><dd>${value}</dd></div>`
    ).join("");
  }

  function helmet(s) {
    const head = s.hinges.at(s.renderTime);
    const visor = head.position !== "none" && !head.flip
      ? `<button data-action="visor">${icon("helmet", 18)}${head.position === "up" ? "Опустить визор" : "Поднять визор"}</button>`
      : "";
    const jaw = head.type === "modular"
      ? `<button data-action="jaw">${icon("helmet", 18)}${head.flip ? "Закрыть модуляр" : "Открыть модуляр"}</button>`
      : "";
    return visor + jaw;
  }

  // Leave the map, expanded goals and their scroll position in place.
  function updateHelmet(panel, s, action) {
    const row = panel.querySelector(".pause-helmet");
    row.innerHTML = helmet(s);
    SeaRace.i18n.refresh(row);
    row.querySelector(`[data-action="${action}"]`)?.focus({ preventScroll: true });
  }

  function command(key, label, glyph, shortcut) {
    const hint = shortcut ? `<kbd aria-hidden="true">${shortcut}</kbd>` : "";
    const keys = shortcut ? ` aria-keyshortcuts="${key === "resume" ? "Escape P" : shortcut}"` : "";
    const next = key === "settings" || key === "help" ? icon("right", 17) : "";
    return `<button class="pause-command${key === "resume" ? " primary" : ""}" data-action="${key}"${keys}>
      ${icon(glyph, 22)}<span>${label}</span>${hint}${next}</button>`;
  }

  function render(s, goals, offerLite) {
    const [glyph, mode] = modes[s.config.mode];
    const knockout = s.race.knockout && SeaRace.knockoutView.pause(s);
    const sky = knockout?.sky ?? s.weather.id;
    const reverse = s.track.reverse ? `<span>${icon("reverse", 16)}Реверс</span>` : "";
    return `<div class="sheet pause-sheet" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="heading">
      <div class="pause-start">
        <h2 id="heading">Пауза</h2>
        ${command("resume", "Продолжить", "play", "Esc")}
      </div>
      <div class="pause-commands">
        ${command("reel", "Повтор и фото", "camera", "V")}
        ${command("restart", "Начать заново", "replay", "R")}
        ${command("settings", "Настройки", "settings")}
        ${command("help", "Управление", "keys")}
        ${s.demo ? command("bench", "В гараж", "garage") : command("home", "В меню", "back")}
      </div>
      <section class="pause-info" aria-labelledby="pause-location">
        ${offerLite ? `<button class="pause-lite" data-action="lite">
          ${icon("settings", 18)}<span>Оставить лёгкую графику</span>
        </button>` : ""}
        <div class="pause-location">
          <div class="pause-mode">
            <span>${icon(glyph, 18)}${knockout?.label ?? mode}</span>${reverse}
            ${SeaRace.Choices.difficultyLabel(s)}
            <span>${SeaRace.Choices.weatherIcon(sky, 18)}${SeaRace.weather.presets[sky].name}</span>
          </div>
          <h3 id="pause-location">${SeaRace.atlas.inline(s.track)}</h3>
        </div>
        <div class="pause-chart">${chart(s)}</div>
        <dl class="pause-metrics">${metrics(s, knockout)}</dl>
        ${goals}
        <div class="pause-helmet">${helmet(s)}</div>
      </section>
    </div>`;
  }
  return { render, updateHelmet };
})();
