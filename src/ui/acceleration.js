"use strict";

SeaRace.AccelerationView = (() => {
  const traces = [
    ["Скорость", "Speed", "km/h", "#56ede4"],
    ["Разгон", "Acceleration", "m/s²", "#ffba62"],
    ["Обороты", "Engine", "rpm", "#b8ceff"],
    ["Тяга", "Thrust", "N", "#68ed9e"],
    ["Сопротивление", "Drag", "N", "#ff8e86"],
  ];
  // Column groups share the exact same readings as the CSV.
  const metrics = [
    ["Газ · запрос / факт", "Throttle · req / actual", [6,7], "%", 0, 100],
    ["Мощность · запрос / вал", "Power · req / shaft", [8,9], "kW", 1],
    ["Обороты", "Engine", [3], "rpm", 0],
    ["Момент", "Torque", [10], "N·m", 1],
    ["Тяга", "Jet thrust", [4], "N", 0],
    ["Температура", "Temperature", [41], "°C", 1],
    ["Повреждение", "Damage", [45], "%", 1, 100],
    ["Лимит мощности", "Power limit", [46], "%", 0, 100],
    ["Топливо", "Fuel", [43], "kg", 3],
    ["Расход", "Fuel flow", [44], "g/s", 2, 1000],
    ["Нитро · запас / подача", "Nitro · charge / output", [47,49], "%", 0, 100],
    ["Скорость", "Speed", [1], "km/h", 1],
    ["Земля / вода", "Ground / water", [11,12], "m/s", 2],
    ["Ускорение", "Acceleration", [13], "m/s²", 2],
    ["Вдоль / поперёк", "Forward / lateral", [14,15], "m/s²", 2],
    ["Вертикаль", "Vertical", [16], "m/s²", 2],
    ["Масса", "Mass", [17], "kg", 1],
    ["Мощность / масса", "Rated power / mass", [18], "W/kg", 1, 1000],
    ["Вода / воздух", "Water / air drag", [19,20], "N", 0],
    ["Суммарная сила", "Net force", [21], "N", 0],
    ["Погружение забора", "Intake depth", [22], "cm", 1, 100],
    ["КПД водомёта", "Jet efficiency", [23], "%", 1, 100],
    ["Глиссирование", "Planing", [24], "%", 0, 100],
    ["Вентиляция / кавитация", "Ventilation / cavitation", [33,34], "%", 0, 100],
    ["Кинетическая энергия", "Linear kinetic energy", [25], "kJ", 1, .001],
    ["0–30 / 50 km/h", "0–30 / 50 km/h", [26,27], "s", 2],
    ["0–80 / 100 km/h", "0–80 / 100 km/h", [28,29], "s", 2],
    ["Дистанция", "Distance", [30], "m", 1],
    ["Макс. · земля / вода", "Peak · ground / water", [31,32], "km/h", 1],
  ];
  function download(log, id) {
    const url = URL.createObjectURL(new Blob([log.csv()], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.download = "sea-acceleration-" + id + ".csv";
    anchor.href = url;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function plot(canvas, log, lang) {
    const ctx = canvas.getContext("2d");
    const span = 10 * SeaRace.AccelerationLog.hz;
    const steps = Math.min(span, log.count - 1);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 304, 355);
    ctx.font = "600 12px system-ui";
    for (let j = 0; j < traces.length; j++) {
      const row = traces[j], top = j * 67;
      const value = n => log.data[log.row(n) + j + 1];
      let lo = 0, hi = 1;
      for (let n = 0; n <= steps; n++) {
        lo = Math.min(lo, value(n));
        hi = Math.max(hi, value(n));
      }
      const y = v => top + 60 - 37 * (v - lo) / (hi - lo);
      ctx.fillStyle = row[3];
      ctx.textAlign = "left";
      ctx.fillText(row[lang], 0, top + 14);
      ctx.textAlign = "right";
      ctx.fillText(value(0).toFixed(j < 2 ? 1 : 0) + " " + row[2], 303, top + 14);
      ctx.fillStyle = "#bfe8ff33";
      ctx.fillRect(0, y(0), 304, 1);
      for (let i = 0; i <= 5; i++) ctx.fillRect(i * 60.5, top + 21, .5, 40);
      ctx.strokeStyle = row[3];
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      for (let n = 0; n <= steps; n++) ctx.lineTo(303 - 302 * n / span, y(value(n)));
      ctx.stroke();
    }
    ctx.fillStyle = "#bdd6e9";
    ctx.fillText(lang ? "now" : "сейчас", 303, 350);
    ctx.textAlign = "left";
    ctx.fillText(lang ? "−10 s" : "−10 с", 0, 350);
  }
  return class AccelerationView {
    constructor() {
      this.panel = document.getElementById("accelerationPanel");
      this.next = 0;
      this.graphs = false;
    }
    build(lang) {
      this.lang = lang;
      const el = this.panel;
      el.innerHTML = `<header><strong>${lang ? "Acceleration" : "Разгон"}</strong>
        <span></span><button type="button" class="acc-mode"></button>
        <button type="button" class="acc-file" aria-label="${lang ? "Save readings" : "Сохранить показания"}">CSV ↓</button>
        <button type="button" aria-label="${lang ? "Close" : "Закрыть"}" data-action="acceleration">×</button></header>
        <div class="acc-readings">${metrics.map(row => `<div><span>${row[lang]}</span><b>—</b></div>`).join("")}</div>
        <canvas width="608" height="710" aria-label="${lang ? "Last ten seconds" : "Последние десять секунд"}"></canvas>`;
      this.outputs = el.querySelectorAll("b");
      this.chart = el.querySelector("canvas");
      this.name = el.querySelector("header span");
      this.save = el.querySelector(".acc-file");
      this.save.onclick = () => download(this.log, this.vehicle);
      this.mode = el.querySelector(".acc-mode");
      this.mode.onclick = () => {
        this.graphs = !this.graphs;
        this.switch();
        this.next = 0;
      };
      this.switch();
    }
    switch() {
      this.mode.textContent = this.graphs ? (this.lang ? "Data" : "Данные") : (this.lang ? "Plots" : "Графики");
      this.chart.hidden = !this.graphs;
      this.panel.querySelector(".acc-readings").hidden = this.graphs;
      this.panel.scrollTop = 0;
    }
    update(s) {
      const log = s?.accelerationLog;
      this.panel.hidden = !log;
      if (!log) {
        this.log = null;
        return;
      }
      const lang = SeaRace.i18n.language === "ru" ? 0 : 1;
      if (this.log !== log || lang !== this.lang) {
        this.build(lang);
        this.vehicle = s.player.vehicle;
        this.name.textContent = s.player.drive.name;
        this.log = log;
        this.next = 0;
      }
      this.save.disabled = !log.count;
      if (!log.count || s.clock < this.next) return;
      this.next = s.clock + .095;
      if (this.graphs) return plot(this.chart, log, lang);
      const i = log.row();
      for (let j = 0; j < metrics.length; j++) {
        const [,,indices,unit,digits,scale = 1] = metrics[j];
        const str = indices.map(n => {
          const v = log.data[i+n] * scale;
          return Number.isFinite(v) ? v.toFixed(digits) : "—";
        }).join(" / ") + " " + unit;
        if (this.outputs[j].textContent !== str) this.outputs[j].textContent = str;
      }
    }
  };
})();
