"use strict";

SeaRace.Settings = (() => {
  const { icon } = SeaRace;
  const tabs = [
    ["general", "Основные", "settings"],
    ["controls", "Управление", "keys"],
    ["telemetry", "Телеметрия", "trace"],
  ];

  function block(title, glyph, content) {
    return `<section class="settings-block"><h3>${icon(glyph, 21)}${title}</h3>${content}</section>`;
  }

  function range(key, label, value, min = 0, max = 100, step = 1) {
    return `<label class="row range-setting"><span>${label}</span><output></output>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-option="${key}"></label>`;
  }

  function render(app, check, pick, warning) {
    const s = app.profile.settings;
    const toggle = (key, label) => check(key, label, s[key]);
    const { min, max } = SeaRace.mass.riderRange;
    const panels = {
      general: [
        block("Интерфейс", "screen",
          pick("language", s.language) +
          toggle("fps", "Показывать FPS") +
          toggle("mph", "Спидометр в милях в час") +
          toggle("reduced", "Меньше движения")),
        block("Изображение", "camera",
          pick("quality", s.quality) +
          toggle("dynamicResolution", "Динамическое разрешение") +
          pick("waveDetail", s.waveDetail) +
          pick("fpsLimit", s.fpsLimit) +
          pick("camera", s.camera) +
          toggle("lensDrops", "Капли на камере") +
          range("sprayDensity", "Частицы брызг", s.sprayDensity, 0, 100, 5) +
          range("motionBlur", "Размытие в движении", s.motionBlur, 0, 100, 5) +
          range("turboBlur", "Размытие на турбо", s.turboBlur, 0, 100, 5) +
          range("waveShake", "Тряска на волнах", s.waveShake, 0, 100, 5) +
          `<p class="small">${app.renderer?.name || "Режим графики выбирается при первом заезде"}</p>`),
        block("Гонка", "flag",
          (app.session ? "" : pick("difficulty", s.difficulty)) +
          pick("stabilization", s.stabilization) +
          range("riderMass", "Масса пилота", s.riderMass, min, max) +
          (app.session ? '<p class="small">Масса изменится при следующем старте.</p>' : "") +
          toggle("ghost", "Призрак рекорда")),
        block("Звук", "audio",
          toggle("sound", "Звуки игры") + toggle("music", "Музыка") +
          range("volume", "Общая громкость", Math.round(100 * s.volume)) +
          range("motorVolume", "Моторы", Math.round(100 * s.motorVolume)) +
          range("waterVolume", "Вода и погода", Math.round(100 * s.waterVolume)) +
          range("fxVolume", "Сигналы и эффекты", Math.round(100 * s.fxVolume)) +
          range("musicVolume", "Громкость музыки", Math.round(100 * s.musicVolume))),
        !app.renderer || app.renderer.backend?.gl
          ? block("WebGL 2", "wave", SeaRace.pacing.lightKeys.map(key => pick(key, s[key])).join(""))
          : "",
      ],
      controls: SeaRace.Helm.options(s, toggle, pick, block, range),
      telemetry: [
        block("Скорость", "trace",
          toggle("speedDebug", "Скорость и графики (K)") +
          toggle("accelerationDebug", "Разгон и телеметрия (G)") +
          toggle("brakingDebug", "Торможение и телеметрия (T)")),
        block("Гидроцикл", "turn",
          toggle("cornerDebug", "Руль и повороты (U)") +
          toggle("inertiaDebug", "Инерция и силы (I)") +
          toggle("physicsDebug", "Масса и плавучесть")),
        block("Волны", "wave",
          toggle("waveDebug", "Волны и плавучесть (Y)") + SeaRace.WaveView.options(s, check)),
        block("Центр масс", "move",
          toggle("balanceDebug", "Центр масс (B)") + SeaRace.BalanceView.options(s, check)),
      ],
    };

    return `<div class="sheet settings-sheet">
      <header>
        <button class="tool" aria-label="Назад" data-action="back">${icon("back")}</button>
        <h2 id="heading">Настройки</h2>
        <button class="action primary" data-action="back">${icon("check", 20)}Готово</button>
      </header>
      <div class="settings-tabs" role="tablist" aria-labelledby="heading">
        ${tabs.map(([id, label, glyph]) => `<button role="tab" id="tab-${id}" aria-controls="settings-${id}">
          ${icon(glyph, 20)}<span>${label}</span></button>`).join("")}
      </div>
      ${warning}
      ${tabs.map(([id]) => `<div class="sheet-main" role="tabpanel" id="settings-${id}" aria-labelledby="tab-${id}" hidden>
        <div class="settings-grid">${panels[id].join("")}</div></div>`).join("")}
    </div>`;
  }

  function bind(sheet, initial = "general") {
    const buttons = [...sheet.querySelectorAll('[role="tab"]')];
    function select(active) {
      for (const button of buttons) {
        const selected = button === active;
        button.setAttribute("aria-selected", selected);
        button.tabIndex = selected ? 0 : -1;
        document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
      }
    }
    select(sheet.querySelector("#tab-" + initial));
    for (const [i, button] of buttons.entries()) {
      button.addEventListener("click", () => select(button));
      button.addEventListener("keydown", event => {
        const dir = document.documentElement.dir === "rtl" ? -1 : 1;
        const next = { ArrowRight: i + dir, ArrowLeft: i - dir, Home: 0, End: buttons.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const target = buttons[(next + buttons.length) % buttons.length];
        select(target);
        target.focus();
      });
    }
  }

  return { render, bind };
})();
