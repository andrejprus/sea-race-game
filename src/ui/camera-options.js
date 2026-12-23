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
          <section class="settings-block">
            <h3>${icon("move", 21)}Движение камеры</h3>
            ${slider("cameraInertia", "Инерция")}
            <p class="small">Чем выше инерция, тем медленнее камера догоняет гидроцикл.</p>
            ${slider("cameraShake", "Сила тряски")}
            <p class="small reduced-camera-hint">В режиме «Меньше движения» тряска отключена.</p>
            <button class="text-button" data-action="cameraReset">${icon("undo", 18)}Сбросить настройки камеры</button>
          </section>
        </div>
      </div>`);
    root.querySelector("#settings-camera h3").after(root.querySelector('[data-option="camera"]').closest(".row"));
    return sheet.innerHTML;
  }
  return { render, bind: base.bind };
})(SeaRace.Settings);
