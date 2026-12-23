"use strict";

// Compose the camera panel before the shared tab, slider and localization
// handlers run, including when settings are opened from a paused race.
SeaRace.Settings = ((base) => {
  const { icon } = SeaRace;
  function render(app, ...args) {
    const sheet = document.createElement("template");
    sheet.innerHTML = base.render(app, ...args);
    const root = sheet.content;
    const settings = app.profile.settings;
    function slider(key, label) {
      const [min, max, step] = SeaRace.cameraSettings.ranges[key];
      return `<label class="row range-setting" for="slider-${key}"><span>${label}</span><output></output>
        <input id="slider-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${settings[key]}" data-option="${key}"></label>`;
    }
    root.querySelector("#tab-general").insertAdjacentHTML("afterend",
      `<button role="tab" id="tab-camera" aria-controls="settings-camera">${icon("camera", 20)}<span>Камера</span></button>`);
    root.querySelector("#settings-general").insertAdjacentHTML("afterend",
      `<div class="sheet-main" role="tabpanel" id="settings-camera" aria-labelledby="tab-camera" hidden>
        <div class="settings-grid">
          <section class="settings-block camera-framing">
            <h3>${icon("camera", 21)}Ракурс
              <button type="button" class="camera-preview-button" data-action="cameraPreview">
                <span>${icon("full", 16)}Предпросмотр</span>
                <span>${icon("check", 16)}Готово</span>
              </button>
            </h3>
            ${slider("cameraDistance", "Расстояние")}
            ${slider("cameraHeight", "Высота")}
            ${slider("cameraFov", "Угол обзора")}
          </section>
          <section class="settings-block camera-motion">
            <h3>${icon("move", 21)}Движение камеры
              <button type="button" class="camera-preview-button" data-action="cameraMotion">
                <span>${icon("play", 16)}В движении</span>
                <span>${icon("check", 16)}Готово</span>
              </button>
            </h3>
            ${slider("cameraInertia", "Инерция")}
            <p class="small inertia-hint">Чем выше инерция, тем медленнее камера догоняет гидроцикл.</p>
            ${slider("cameraShake", "Сила тряски")}
            <p class="small reduced-camera-hint">В режиме «Меньше движения» тряска отключена.</p>
            <div class="camera-playback">
              <progress aria-label="Движение камеры" value="0"></progress>
              <div>
                <button type="button" data-action="cameraPlay">
                  <span>${icon("pause", 16)}Пауза</span>
                  <span hidden>${icon("play", 16)}Продолжить</span>
                  <span hidden>${icon("replay", 16)}Повторить</span>
                </button>
                <bdi dir="ltr"></bdi>
                <button type="button" data-action="cameraRestart" aria-label="Начать заново">${icon("replay", 18)}</button>
              </div>
            </div>
            <button class="text-button" data-action="cameraReset">${icon("undo", 18)}Сбросить настройки камеры</button>
          </section>
        </div>
      </div>`);
    root.querySelector("#settings-camera h3").after(root.querySelector('[data-option="camera"]').closest(".row"));
    return sheet.innerHTML;
  }
  function updateMotion(sheet, demo) {
    const controls = sheet.querySelector(".camera-playback");
    const progress = controls.querySelector("progress");
    if (progress.max !== demo.duration) progress.max = demo.duration;
    progress.value = demo.elapsed;
    const state = demo.ended ? 2 : demo.playing ? 0 : 1;
    if (controls.dataset.state !== String(state)) {
      controls.dataset.state = state;
      controls.querySelectorAll("span").forEach((label, index) => label.hidden = index !== state);
    }
    const seconds = Math.floor(demo.elapsed);
    const time = controls.querySelector("bdi");
    const label = "0:" + SeaRace.ui.two(seconds) + " / 0:" + SeaRace.ui.two(demo.duration);
    if (time.textContent !== label) time.textContent = label;
  }
  return { render, bind: base.bind, updateMotion };
})(SeaRace.Settings);
