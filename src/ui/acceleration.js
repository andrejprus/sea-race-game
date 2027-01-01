"use strict";

SeaRace.AccelerationView = (() => {
  const profiles = {
    Beginner: "Новичок", Recreational: "Прогулочный", Sport: "Спорт", Racing: "Гонка",
    Freestyle: "Фристайл", Heavy: "Тяжёлый", Supercharged: "С нагнетателем",
  };
  const traces = [
    ["Скорость", "km/h", "#56ede4"],
    ["Разгон", "m/s²", "#ffba62"],
    ["Обороты", "rpm", "#b8ceff"],
    ["Тяга", "N", "#68ed9e"],
    ["Сопротивление", "N", "#ff8e86"],
  ];
  // Column groups share the exact same readings as the CSV.
  const metrics = [
    ["Газ · запрос / факт", [6,7], "%", 0, 100],
    ["Мощность · запрос / вал", [8,9], "kW", 1],
    ["Обороты", [3], "rpm", 0],
    ["Момент", [10], "N·m", 1],
    ["Тяга", [4], "N", 0],
    ["Повреждение", [41], "%", 1, 100],
    ["Лимит мощности", [42], "%", 0, 100],
    ["Турбо · запас / подача", [43,45], "%", 0, 100],
    ["Скорость", [1], "km/h", 1],
    ["Земля / вода", [11,12], "m/s", 2],
    ["Линейное ускорение", [13], "m/s²", 2],
    ["Вдоль / поперёк", [14,15], "m/s²", 2],
    ["Вертикаль", [16], "m/s²", 2],
    ["Масса", [17], "kg", 1],
    ["Мощность / масса", [18], "W/kg", 1, 1000],
    ["Вода / воздух", [19,20], "N", 0],
    ["Суммарная сила", [21], "N", 0],
    ["Погружение забора", [22], "cm", 1, 100],
    ["КПД водомёта", [23], "%", 1, 100],
    ["Глиссирование", [24], "%", 0, 100],
    ["Вентиляция / кавитация", [33,34], "%", 0, 100],
    ["Кинетическая энергия", [25], "kJ", 1, .001],
    ["0–30 / 50 km/h", [26,27], "s", 2],
    ["0–80 / 100 km/h", [28,29], "s", 2],
    ["Дистанция", [30], "m", 1],
    ["Макс. · земля / вода", [31,32], "km/h", 1],
  ];
  function download(log, id) {
    const url = URL.createObjectURL(new Blob([log.csv()], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.download = "sea-acceleration-" + id + ".csv";
    anchor.href = url;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function plot(canvas, log) {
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
      ctx.fillStyle = row[2];
      ctx.textAlign = "left";
      ctx.fillText(SeaRace.i18n.t(row[0]), 0, top + 14, 205);
      ctx.textAlign = "right";
      ctx.fillText(SeaRace.i18n.decimal(value(0), j < 2 ? 1 : 0) + " " + row[1], 303, top + 14);
      ctx.fillStyle = "#bfe8ff33";
      ctx.fillRect(0, y(0), 304, 1);
      for (let i = 0; i <= 5; i++) ctx.fillRect(i * 60.5, top + 21, .5, 40);
      ctx.strokeStyle = row[2];
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      for (let n = 0; n <= steps; n++) ctx.lineTo(303 - 302 * n / span, y(value(n)));
      ctx.stroke();
    }
    ctx.fillStyle = "#bdd6e9";
    ctx.fillText(SeaRace.i18n.t("Сейчас"), 303, 350);
    ctx.textAlign = "left";
    ctx.fillText(SeaRace.i18n.t("−10 с"), 0, 350);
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
      el.innerHTML = `<header><strong>Разгон</strong>
        <span></span><button type="button" class="acc-mode"></button>
        <button type="button" class="acc-file" aria-label="Сохранить показания">CSV ↓</button>
        <button type="button" aria-label="Закрыть" data-action="acceleration">×</button></header>
        <div class="acc-readings">${metrics.map(row => `<div><span>${row[0]}</span><b>—</b></div>`).join("")}</div>
        <canvas width="608" height="710" aria-label="Последние десять секунд"></canvas>`;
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
      this.mode.textContent = this.graphs ? "Данные" : "Графики";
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
      const lang = SeaRace.i18n.language;
      if (this.log !== log || lang !== this.lang) {
        this.build(lang);
        this.vehicle = s.player.vehicle;
        this.name.textContent = profiles[s.player.drive.name] || s.player.drive.name;
        this.log = log;
        this.next = 0;
      }
      this.save.disabled = !log.count;
      if (!log.count || s.clock < this.next) return;
      this.next = s.clock + .095;
      if (this.graphs) return plot(this.chart, log);
      const i = log.row();
      for (let j = 0; j < metrics.length; j++) {
        const [,indices,unit,digits,scale = 1] = metrics[j];
        const str = indices.map(n => {
          const v = log.data[i+n] * scale;
          return SeaRace.i18n.decimal(v, digits);
        }).join(" / ") + " " + unit;
        if (this.outputs[j].textContent !== str) this.outputs[j].textContent = str;
      }
    }
  };
})();
