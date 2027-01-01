"use strict";

SeaRace.DriveReview = (() => {
  const { seconds, number, timeDelta } = SeaRace.ui;
  const { fleet, icon } = SeaRace;
  const { intervals: N, perSector: step } = SeaRace.DriveTrace;
  const sign = (diff) => (diff < 0 ? "gain" : diff > 0 ? "loss" : "even");
  const nameOf = (run) => fleet.vehicles[run.vehicle].name +
    (run.build ? ` · <bdi translate="no">${run.build}</bdi>` : "");
  const sequence = (fn) => Array.from({ length: 3 }, (_, i) => fn(i)).join("");
  const points = (pairs) => pairs.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join(" ");

  function sectors(session, buttons) {
    const { trace, previous } = session;
    return sequence((i) => {
      const ticks = trace.split(i);
      const delta = previous ? ticks - previous.trace.split(i) : null;
      const label =
        `<span>Сектор ${i + 1}</span><b>${seconds(ticks / 100)}</b>` +
        (previous
          ? `<span class="time-delta" data-gap="${sign(delta)}">${timeDelta(delta)}</span>`
          : "");
      return buttons
        ? `<button data-cmd="sector" data-arg="${i}">${label}</button>`
        : `<span>${label}</span>`;
    });
  }

  function jumps(trace) {
    if (!trace.flights.length) return "";
    const rows = trace.flights
      .map(
        ({ ramp, air, distance, start, land }, i) =>
          `<button type="button" class="flight" data-cmd="landing" data-arg="${i}" aria-pressed="false">
         <span>Трамплин ${ramp + 1}</span>
         <b>${SeaRace.i18n.decimal(distance, 1)} м · ${SeaRace.i18n.decimal(air, 2)} с</b>
         <span>${number(start.speed)} ${icon("right", 15)} ${number(land.speed)} км/ч</span>
       </button>`,
      )
      .join("");
    return `<button class="lap-flights" data-cmd="flights" aria-expanded="false" aria-controls="lap-air">
        <i></i>Прыжки · ${trace.flights.length}${icon("down", 16)}</button>
       <div id="lap-air" hidden>
         <p>Длина и время полёта, скорость при отрыве и касании воды</p>
         ${rows}
       </div>`;
  }

  function chart(trace, prev) {
    const now = trace.samples,
      old = prev?.samples;
    const peak = (rows) => Math.max(...rows.map((p) => p.speed));
    const ceiling = Math.ceil(Math.max(peak(now), old ? peak(old) : 0, 1) / 20) * 20;
    const line = (rows) =>
      points(rows.map(({ speed, i }) => [(720 * i) / N, 160 * (1 - speed / ceiling)]));
    const current = line(now);
    const pins = trace.flights
      .map(
        ({ ramp, land }, i) =>
          `<button type="button" class="landing-pin" data-cmd="landing" data-arg="${i}"
         aria-label="Приземление с трамплина ${ramp + 1}" aria-controls="lap-air"
         style="left:${(100 * land.i) / N}%;top:${100 * (1 - land.speed / ceiling)}%"><i></i></button>`,
      )
      .join("");
    return `<div class="speed-plot" style="--max-speed:${ceiling}">
        <div class="axis-label"><span>${ceiling}</span><span>${ceiling / 2}</span><span>0</span></div>
        <div class="speed-curve">
          <svg viewBox="0 0 720 160" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="speed-fill" x1="0" x2="0" y1="0" y2="1">
              <stop stop-color="#4ef4ef" stop-opacity=".30"/><stop offset="1" stop-color="#4ef4ef" stop-opacity=".015"/>
            </linearGradient></defs>
            <rect class="sector-shade" width="240" height="160" fill="#6ba6ee" opacity=".12"/>
            <path d="M0 0H720M0 80H720M0 160H720M240 0V160M480 0V160" stroke="#90c2e74a" vector-effect="non-scaling-stroke" />
            <polygon points="0,160 ${current} 720,160" fill="url(#speed-fill)"/>
            <polyline class="speed-now" points="${current}" />
            ${prev ? `<polyline class="speed-old" points="${line(old)}"/>` : ""}
          </svg>
          ${pins}
          <div class="plot-cursor"><i></i>${prev ? "<i></i>" : ""}</div>
        </div>
      </div>
      <input class="plot-seek" type="range" min="0" max="${N}" step="1" aria-label="Положение на трассе">
      <div class="plot-ends"><span>Старт</span><span>Финиш</span></div>`;
  }

  function equipment(run, prev) {
    if (!prev)
      return `<p class="lap-hint">Пройди ещё один тест на этой трассе с той же погодой, направлением и сложностью. На графике появится второй заезд.</p>`;
    const changes = fleet.keys.filter((k) => run.tuning[k] !== prev.tuning[k]);
    if (run.vehicle === prev.vehicle && !changes.length)
      return '<p class="lap-hint">В обоих заездах стояли одинаковые детали на одной модели.</p>';
    const rows = changes.map((k) => {
      const { name } = fleet.catalog[k];
      return `<div><span>${name}</span><span>${SeaRace.builds.partName(k, prev.tuning[k])}</span>${icon("right", 15)}<span>${SeaRace.builds.partName(k, run.tuning[k])}</span></div>`;
    });
    if (run.vehicle !== prev.vehicle)
      rows.unshift(
        `<div><span>Модель</span><span>${fleet.vehicles[prev.vehicle].name}</span>${icon("right", 15)}<span>${fleet.vehicles[run.vehicle].name}</span></div>`,
      );
    return `<button class="lap-details" aria-expanded="false" aria-controls="lap-equipment" data-cmd="changes">
       ${icon("stacks", 17)}<span>Отличия сборок</span><b>Отличия</b> · ${rows.length}${icon("down", 16)}</button>
       <div id="lap-equipment" hidden>${rows.join("")}</div>`;
  }

  class DriveReview extends SeaRace.WorkshopSheet {
    static nameOf = nameOf;
    static trigger(session) {
      const { trace, previous } = session;
      const diff = previous ? trace.hundredths(N) - previous.trace.hundredths(N) : 0;
      const gap = previous
        ? `<span class="time-delta lap-gap" data-gap="${sign(diff)}">${timeDelta(diff)}</span>`
        : "";
      return `<button class="lap-trigger" data-action="driveReview" aria-haspopup="dialog" aria-expanded="false">
        <span>${icon("trace", 19)} Разбор круга ${gap}${icon("right", 18)}</span>
        <span class="lap-sectors">${sectors(session, false)}</span></button>`;
    }
    constructor(app) {
      super(app, "drive-review", app.panel.querySelector('[data-action="driveReview"]'));
      this.s = app.session;
      this.map = new SeaRace.LapMap(this.s);
    }
    draw() {
      const { track, trace, previous: prev, result: r, config: c } = this.s;
      const laps = (run, label, css) => {
        const spec = fleet.spec(run.vehicle, run.tuning);
        return `<div class="run-legend ${css}">
          <span>${label} · ${spec.power} л. с.</span><b>${nameOf(run)}</b><strong>${seconds(run.time)}</strong>
        </div>`;
      };
      const title =
        track.name + " · " + SeaRace.weather.presets[c.weather].name + (c.reverse ? " · Реверс" : "");
      this.el.innerHTML =
        this.header("Разбор круга", title) +
        `<div class="lap-body">
          <div class="run-pair">
            ${laps(r, "Сейчас", "run-now")}
            ${prev ? laps(prev, "Ранее", "run-old") : ""}
          </div>
          <div class="lap-sectors" role="group" aria-label="Участки трассы">${sectors(this.s, true)}</div>
          <div class="lap-inspector">
            <div class="course-window">
              ${this.map.draw()}
              <div><b class="station"></b><span class="segment-name"></span></div>
            </div>
            <div class="lap-speed">
              <div class="speed-key"><span>Скорость, км/ч</span><b class="now-speed"></b>${prev ? '<b class="old-speed"></b>' : ""}</div>
              ${chart(trace, prev?.trace)}
            </div>
          </div>
          <div class="lap-clock">
            <span>Время от старта</span>
            <b class="elapsed"></b>
            ${prev ? '<b class="old-time"></b><span class="time-delta"></span>' : ""}
          </div>
          <div class="lap-extras">${jumps(trace)}${equipment(r, prev)}</div>
        </div>`;
      this.bar = this.el.querySelector(".plot-seek");
      this.bar.oninput = () => this.select(Number(this.bar.value));
      const plot = this.el.querySelector(".speed-curve");
      const map = this.el.querySelector(".lap-route");
      const seek = (e) => {
        const rect = plot.getBoundingClientRect();
        this.select(Math.round(N * SeaRace.math.clamp((e.clientX - rect.x) / rect.width)));
      };
      const locate = (e) => {
        const hit = this.map.locate(e, map);
        if (!hit) return;
        if (hit.pin != null) this.landing(hit.pin, false);
        else this.select(hit.index);
      };
      for (const [el, fn] of [
        [plot, seek],
        [map, locate],
      ]) {
        // A press on a landing can also be the start of a scrub. Give
        // the chart capture as soon as the gesture moves off the pin.
        let press = null;
        el.onpointerdown = (e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          const pin = e.target.closest(".landing-pin");
          if (pin) {
            press = { x: e.clientX, y: e.clientY, id: e.pointerId };
            pin.setPointerCapture(e.pointerId);
          } else {
            el.setPointerCapture(e.pointerId);
            fn(e);
          }
        };
        el.onpointermove = (e) => {
          if (press?.id === e.pointerId) {
            if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) return;
            press = null;
            el.setPointerCapture(e.pointerId);
          }
          if (el.hasPointerCapture(e.pointerId)) fn(e);
        };
        el.onpointercancel = () => {
          press = null;
        };
        el.onpointerup = () => {
          press = null;
          if (el === map && this.pin >= 0) this.details("flights", true);
        };
      }
      this.select(step / 2);
      this.watch(".lap-body");
    }
    landing(pin, reveal = true) {
      const { land } = this.s.trace.flights[pin];
      this.select(land.i, pin);
      if (reveal) this.details("flights", true);
    }
    details(which, show) {
      for (const [name, id] of [
        ["flights", "lap-air"],
        ["changes", "lap-equipment"],
      ]) {
        const list = this.el.querySelector("#" + id);
        if (!list) continue;
        list.hidden = which !== name || !(show ?? list.hidden);
        this.el.querySelector(`[data-cmd=${name}]`).setAttribute("aria-expanded", !list.hidden);
      }
      this.refresh();
      const expanded = this.el.querySelector(".lap-extras > div:not([hidden])");
      if (expanded) {
        const body = this.el.querySelector(".lap-body");
        if (expanded.offsetHeight <= body.clientHeight - 42) body.scrollTop = body.scrollHeight;
        else expanded.scrollIntoView({ block: "start" });
      }
      this.refresh();
    }
    select(i, pin = -1) {
      const { trace, previous } = this.s;
      const sector = Math.min(2, Math.floor(i / step));
      const q = (selector) => this.el.querySelector(selector);
      const distance = number(trace.at(i) - trace.start) + " м";
      const sample = pin < 0 ? trace.reading(i) : trace.flights[pin].land;
      const speed = number(sample.speed);
      const elapsed = seconds(sample.time);
      const svg = q(".lap-route");
      const point = svg.querySelector(".course-point");
      const [x, y] = this.map.project(sample);
      point.setAttribute("cx", x);
      point.setAttribute("cy", y);
      if (pin !== this.pin) {
        this.pin = pin;
        this.el
          .querySelectorAll(".flight")
          .forEach((el, j) => el.setAttribute("aria-pressed", j === pin));
        this.el
          .querySelectorAll(".landing-pin")
          .forEach((el, j) => el.setAttribute("aria-pressed", j === pin));
      }
      q(".station").textContent = distance;
      q(".segment-name").textContent = "Сектор " + (sector + 1);
      const plot = q(".speed-plot");
      const max = Number(plot.style.getPropertyValue("--max-speed"));
      plot.style.setProperty("--point", (100 * i) / N + "%");
      plot.style.setProperty("--point-y", 100 * (1 - sample.speed / max) + "%");
      q(".elapsed").textContent = elapsed;
      q(".now-speed").textContent = speed;
      let gap = "";
      if (previous) {
        const old = previous.trace.reading(i);
        plot.style.setProperty("--old-y", 100 * (1 - old.speed / max) + "%");
        q(".old-speed").textContent = number(old.speed);
        q(".old-time").textContent = seconds(old.time);
        const diff = Math.floor(sample.time * 100 + 1e-6) - Math.floor(old.time * 100 + 1e-6);
        const delta = q(".lap-clock .time-delta");
        delta.dataset.gap = sign(diff);
        delta.textContent = gap = timeDelta(diff);
      }
      this.bar.value = String(i);
      this.bar.setAttribute("aria-valuetext", `${distance}, ${speed} км/ч, ${elapsed} ${gap}`);
      SeaRace.Choices.range(this.bar);
      if (this.activeSector === sector) return;
      this.activeSector = sector;
      q(".sector-shade").setAttribute("x", 240 * sector);
      svg
        .querySelectorAll(".course-piece")
        .forEach((el, j) => el.classList.toggle("active", j === sector));
      this.el
        .querySelectorAll('[data-cmd="sector"]')
        .forEach((b, j) => b.setAttribute("aria-pressed", j === sector));
    }
    act(command, arg) {
      if (command === "back") return this.back();
      if (command === "sector") return this.select((Number(arg) + 0.5) * step);
      if (command === "landing") return this.landing(Number(arg));
      if (command === "changes" || command === "flights") return this.details(command);
    }
  }
  return DriveReview;
})();
