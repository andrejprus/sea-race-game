"use strict";

SeaRace.ui = (() => {
  const { clamp, deltaAngle } = SeaRace.math;
  const { rivals } = SeaRace.profile;
  const two = (n) => String(n).padStart(2, "0");
  const seconds = (t) => {
    // All three fields must roll over together on a minute boundary.
    const ticks = Math.floor(t * 100 + 1e-6);
    return (
      two(Math.floor(ticks / 6000)) + ":" + two(Math.floor(ticks / 100) % 60) + "." + two(ticks % 100)
    );
  };
  const timeDelta = (ticks) =>
    (ticks < 0 ? "−" : ticks > 0 ? "+" : "") + SeaRace.i18n.decimal(Math.abs(ticks) / 100, 2) + " с";
  const number = (n) => Math.round(n).toLocaleString(SeaRace.i18n.locale());
  const text = SeaRace.i18n.write;
  const landings = { level: "Ровно", bow: "Носом", stern: "Кормой", side: "Бортом" };
  const swimmer = { rise: "Всплывает", swim: "Плывёт к борту", tread: "У борта" };
  const paint = (id, config) => (id ? rivals[id - 1] : config.look.colors.body);
  const byId = (id) => document.getElementById(id);
  function windHeading({ windX, windZ }, yaw, previous) {
    const speed = Math.hypot(windX, windZ);
    if (speed < 0.05) return "Штиль";
    const along = windX * Math.sin(yaw) + windZ * Math.cos(yaw);
    // A small deadband prevents flicker near a diagonal during a turn.
    const limit = previous == null ? Math.SQRT1_2 : previous === "Боковой" ? 0.74 : 0.68;
    if (Math.abs(along) < speed * limit) return "Боковой";
    return along > 0 ? "Попутный" : "Встречный";
  }
  const compass = [
    "вверх", "вверх вправо", "вправо", "вниз вправо",
    "вниз", "вниз влево", "влево", "вверх влево",
  ];
  // Map axes point left (+X) and up (+Z). Always use the actual vector,
  // since two strong winds can cancel during a change of weather.
  function vane(arrow, x, z, speed, label) {
    const direction = speed < 0.05 ? null : Math.atan2(-x, z);
    arrow.style.transform = `rotate(${direction ?? 0}rad)`;
    const sector = direction == null ? -1 : (Math.round((4 * direction) / Math.PI) + 8) % 8;
    if (sector === arrow.sector) return;
    arrow.sector = sector;
    arrow.style.opacity = sector < 0 ? 0 : 1;
    arrow.setAttribute("aria-label", sector < 0 ? "Штиль" : label + " " + compass[sector] + " по карте");
  }
  function map(track, canvas) {
    const w = canvas.width,
      h = canvas.height;
    const points = Array.from({ length: 250 }, (_, i) => track.path((i * track.length) / 250));
    const xs = points.map((p) => p.x),
      ys = points.map((p) => p.z);
    const x0 = Math.min(...xs),
      z0 = Math.min(...ys);
    const width = Math.max(...xs) - x0,
      height = Math.max(...ys) - z0;
    const margin = 2 * (track.waterWidth ?? track.width);
    const zoom = Math.min((w - 52) / (width + margin), (h - 52) / (height + margin));
    const pos = (p) => [w / 2 - (p.x - x0 - width / 2) * zoom, h / 2 - (p.z - z0 - height / 2) * zoom];
    const background = document.createElement("canvas");
    background.width = w;
    background.height = h;
    const ctx = background.getContext("2d");
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...pos(p));
    ctx.closePath();
    for (const [color, size] of [
      ["#02142a", 27],
      ["#96eaff", 18],
      ["#24789b", 12],
    ]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(...pos(points[0]));
    ctx.rotate(-points[0].yaw);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-14, -4, 28, 8);
    ctx.restore();
    for (const ramp of track.ramps || []) {
      ctx.save();
      ctx.translate(...pos(ramp));
      ctx.rotate(-ramp.yaw);
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(0, -11);
      ctx.lineTo(10, 6);
      ctx.lineTo(0, 2);
      ctx.closePath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#2b1425";
      ctx.stroke();
      ctx.fillStyle = "#ff9124";
      ctx.fill();
      ctx.restore();
    }
    const fg = canvas.getContext("2d");
    return function draw(racers = [], ghost, gates, target) {
      fg.clearRect(0, 0, w, h);
      fg.drawImage(background, 0, 0);
      if (gates) {
        for (const gate of gates) {
          const ahead = gate.distance - racers[0].progress;
          if (ahead < 0 || ahead >= track.length) continue;
          fg.save();
          fg.translate(...pos(gate));
          fg.rotate(Math.PI * 0.25);
          fg.fillStyle = "#002847";
          fg.fillRect(-8, -8, 16, 16);
          fg.fillStyle = "#48fff1";
          fg.fillRect(-5, -5, 10, 10);
          fg.restore();
        }
      }
      const rider = racers[0];
      if (rider && (rider.returnAt != null || rider.outside)) {
        const [tx, ty] = pos(track.path(rider.returnAt ?? rider.progress + 10));
        fg.save();
        fg.beginPath();
        fg.moveTo(...pos(rider));
        fg.lineTo(tx, ty);
        fg.setLineDash([6, 4]);
        fg.lineWidth = 4;
        fg.strokeStyle = "#ffcc7c";
        fg.stroke();
        fg.beginPath();
        fg.arc(tx, ty, 7, 0, Math.PI * 2);
        fg.fillStyle = "#ffab37";
        fg.fill();
        fg.restore();
      }
      for (let i = racers.length - 1; i >= 0; i--) {
        const r = racers[i];
        if (i && r.finishTime !== null) continue;
        fg.save();
        fg.translate(...pos(r));
        if (target === r.id) {
          fg.beginPath();
          fg.arc(0, 0, 15, 0, Math.PI * 2);
          fg.lineWidth = 8;
          fg.strokeStyle = "#3d0b1b";
          fg.stroke();
          fg.lineWidth = 5;
          fg.strokeStyle = "#ff856d";
          fg.stroke();
        }
        fg.rotate(-r.yaw);
        fg.lineWidth = i ? 3 : 5;
        fg.strokeStyle = "#041b2b";
        fg.fillStyle = i ? rivals[i - 1] : "#ff8e1d";
        fg.beginPath();
        if (i) fg.arc(0, 0, 8.5, 0, 2 * Math.PI);
        else {
          fg.moveTo(0, -23);
          fg.lineTo(15, 14);
          fg.lineTo(0, 9);
          fg.lineTo(-15, 14);
          fg.closePath();
        }
        fg.stroke();
        fg.fill();
        fg.restore();
      }
      if (ghost) {
        fg.beginPath();
        fg.arc(...pos(ghost), 10, 0, 2 * Math.PI);
        fg.lineWidth = 4;
        fg.strokeStyle = "#fff";
        fg.stroke();
      }
    };
  }
  class HUD {
    constructor() {
      this.contestView = new SeaRace.ContestView();
      // The map and both telemetry pages change size independently. Only
      // measure after layout changes, never in the per-frame HUD update.
      const box = byId("mapBox");
      const panels = [byId("accelerationPanel"), byId("brakingPanel")];
      const fit = new ResizeObserver(() => {
        const covered = panels.some((panel) => {
          if (panel.hidden) return false;
          const a = panel.getBoundingClientRect(), b = box.getBoundingClientRect();
          return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        });
        box.classList.toggle("under-instruments", covered);
      });
      for (const element of [byId("hud"), box, ...panels]) fit.observe(element);
      for (const id of [
        "hud",
        "massPanel",
        "positionBox",
        "lapLabel",
        "position",
        "lap",
        "timer",
        "timerLabel",
        "order",
        "record",
        "guidance",
        "distance",
        "map",
        "trackName",
        "windMeter",
        "windVane",
        "windSpeed",
        "windHeading",
        "gustMark",
        "currentMeter",
        "currentVane",
        "currentSpeed",
        "speedArc",
        "engineReadout",
        "hullDamage",
        "engineDamage",
        "speedReverse",
        "speedUnit",
        "speed",
        "boostBar",
        "touchBoost",
        "drift",
        "countdown",
        "toast",
        "recover",
        "objective",
      ])
        this[id] = byId(id);
    }
    init(s) {
      this.tricks = new SeaRace.TrickView();
      this.drawMap = map(s.track, this.map);
      this.trial = s.demo || s.config.mode === "trial";
      this.ko = s.race.knockout;
      this.hud.classList.toggle("ko", !!this.ko);
      this.hud.classList.remove("at-risk", "last-seconds");
      text(this.lapLabel, this.ko ? "Раунд" : "Круг");
      this.cutoffAt = -Infinity;
      this.goals = SeaRace.challenges.goals[s.config.index].filter(
        (g) => !s.profile.data.medals.includes(g.id),
      );
      this.objective.hidden = true;
      this.positionBox.hidden = this.trial;
      this.order.hidden = this.trial;
      this.record.hidden = !this.trial;
      text(
        this.record,
        s.demo
          ? s.record
            ? "Прошлый  " + seconds(s.record)
            : "Тест-драйв"
          : s.record
            ? "Рекорд  " + seconds(s.record)
            : "Первый заезд",
      );
      this.recordLabel = SeaRace.i18n.original(this.record);
      delete this.record.dataset.gap;
      this.sky = null;
      this.windMeter.hidden = false;
      this.currentMeter.hidden = true;
      this.heading = null;
      this.timerLabel.textContent = this.ko ? "Вылет" : this.trial ? "Секундомер" : "Время";
      this.trackName.innerHTML = SeaRace.atlas.inline(s.track);
      this.toast.textContent = "";
      this.waitingForGas = !s.demo;
      this.hud.classList.remove("awaiting-gas");
      this.lastOrder = "";
      this.countdown.textContent = "";
      this.massTime = -1;
      this.infoTime = -1;
      this.toastTime = 0;
      this.update(s);
    }
    wind(weather, rider) {
      const { windX, windZ, gust } = weather;
      const speed = Math.hypot(windX, windZ);
      text(this.windSpeed, SeaRace.i18n.decimal(speed, 1));
      vane(this.windVane, windX, windZ, speed, "Ветер дует");
      if (!rider) return;
      this.heading = windHeading(weather, rider.yaw, this.heading);
      text(this.windHeading, this.heading);
      const burst = gust > 0.32 && speed > 1;
      this.windMeter.classList.toggle("gust", burst);
      if (this.gustMark.hidden === burst) this.gustMark.hidden = !burst;

      // Ignore the short orbital velocity of individual wave crests.
      const { currentX, currentZ } = rider.surface;
      const current = Math.hypot(currentX, currentZ);
      const hidden = current < (this.currentMeter.hidden ? 1 : 0.85);
      if (this.currentMeter.hidden !== hidden) this.currentMeter.hidden = hidden;
      if (!this.currentMeter.hidden) {
        text(this.currentSpeed, SeaRace.i18n.decimal(current, 1));
        vane(this.currentVane, currentX, currentZ, current, "Течение");
      }
    }
    message(s, value, duration = 1.5) {
      text(this.toast, value);
      this.toastTime = s.clock + duration;
    }
    event(s, event) {
      const feedback = this.contestView.message(event);
      if (feedback && s.race.time >= .72) this.message(s,feedback,event.ejected ? 1.55 : .85);
      if (event.type === "trick") this.tricks.result(s, event);
      if (event.type === "recover") this.tricks.until = 0;
      if (this.ko) {
        if (event.type === "survived") {
          this.infoTime = -1;
          this.cutoffAt = s.clock;
          const name = SeaRace.profile.racers[event.mark.out];
          this.message(s, "Выбывает " + name, 1.9);
          return;
        }
        if (
          event.type === "lap" ||
          (s.clock - this.cutoffAt < 1.6 && ["charge", "land"].includes(event.type))
        )
          return;
      }
      if (event.type === "lap") this.message(s, `Круг ${s.laps.length} · ${seconds(s.laps.at(-1))}`);
      if (event.type === "fall") this.toastTime = 0;
      if (event.type === "recover") this.message(s, "Снова на трассе");
      if (event.type === "missed")
        this.message(s, event.arch ? "Пройди под аркой" : "Срезка · вернись к отметке", 2.2);
      if (event.type === "land" && !event.contact?.second && !s.player.fallen) {
        const hit = event.contact;
        const label = hit?.rebound ? "Отскок" : landings[hit?.kind] || "Прыжок";
        if (event.ramp != null)
          this.message(s, `${label} · ${SeaRace.i18n.decimal(event.distance, 1)} м  /  ${SeaRace.i18n.decimal(event.air, 2)} с`, 1.3);
        else if (hit) {
          const angle = hit.kind === "side" ? hit.roll : hit.pitch;
          this.message(s, `${label} · ${Math.round(Math.abs(angle) * 180 / Math.PI)}°`, 1.1);
        }
      }
      if (event.type === "charge") this.message(s, "Турбоворота · +27%", 0.85);
    }
    damageStatus(r) {
      const hull = Math.round(r.damage.hull*100);
      const engine = Math.round(r.damage.engine*100);
      const key = hull*101 + engine;
      if (this.wearKey === key && this.wearLang === SeaRace.i18n.language) return;
      this.wearKey = key;
      this.wearLang = SeaRace.i18n.language;
      this.engineReadout.hidden = !key;
      if (!key) return;
      for (const [el, label, amount] of [[this.hullDamage, "Корпус", hull],
                                          [this.engineDamage, "Двигатель", engine]]) {
        const row = el.parentElement;
        row.classList.toggle("warning", amount > 0);
        row.classList.toggle("critical", amount >= 50);
        el.textContent = (amount ? "−" : "") + amount + "%";
        row.setAttribute("aria-label", SeaRace.i18n.t(label) + " " + el.textContent);
      }
    }
    update(s, gamepad = false) {
      const r = s.player;
      if (s.track.hydro) {
        const station = r.surface?.zone;
        text(this.trackName,station && station!=="open" ? station : s.track.name);
      }
      if (s.profile.settings.physicsDebug) {
        if (this.massTime <= s.clock || this.massPanel.hidden) {
          SeaRace.massPanel(this.massPanel, r);
          this.massTime = s.clock + 0.1;
        }
      } else if (!this.massPanel.hidden) this.massPanel.hidden = true;
      const count = s.prestart > 0 ? Math.ceil(s.prestart - 1e-7) : s.race.time < 0.72 ? "Старт!" : "";
      if (this.countdown.textContent !== String(SeaRace.i18n.t(count))) {
        text(this.countdown, count);
        if (count && !s.profile.settings.reduced)
          this.countdown.animate?.(
            [
              { opacity: 0, transform: "scale(1.7)" },
              { opacity: 1, transform: "scale(1)", offset: 0.29 },
              { opacity: 1, transform: "scale(1)" },
              { opacity: 0, transform: "scale(1)" },
            ],
            { duration: count === "Старт!" ? 710 : 990, easing: "ease-out" },
          );
      }
      // The current can move an idle boat a little. Only help on the grid
      // and retire the hint permanently on the first throttle command.
      let hint = "";
      if (this.waitingForGas) {
        if (s.tickInput?.throttle > 0 || r.speed > 1.3 || s.stats.meters > 7 ||
            r.fallen || s.finished || s.race.time >= 12) this.waitingForGas = false;
        const show = this.waitingForGas && s.race.time >= 1.8 && s.clock >= this.toastTime;
        this.hud.classList.toggle("awaiting-gas", show);
        if (show) {
          this.pedals ??= matchMedia("(any-pointer: coarse), (max-width: 760px), (max-height: 510px)");
          hint = gamepad ? "Удерживай RT" : this.pedals.matches ? "Удерживай газ" : "Удерживай W или ↑";
        }
      }
      // While the rider is off the seat the camera and instruments follow
      // her. An empty craft can still be doing 40 km/h during a stroke.
      if (s.clock >= this.toastTime) {
        const phase = r.fallen && r.body.separated.doll?.phase;
        text(this.toast, r.fallen ? swimmer[phase] ?? "Падение" : hint);
      }
      this.tricks.update(s);
      this.contestView.update(s);
      const mph = s.profile.settings.mph || r.speedConfig.speedometer_unit === "mph";
      const dial = r.fallen ? Math.hypot(r.fallVX, r.fallVZ) : r.velocity.dial;
      text(this.speed, Math.round(dial * (mph ? 2.23693629 : 3.6)));
      text(this.speedUnit, mph ? "mph" : "км/ч");
      this.speedReverse.hidden = !!r.fallen || !!r.jump || !r.velocity.reverse;
      this.speedArc.style.strokeDashoffset = 100 - 100 * clamp(dial / 60);
      if (s.profile.settings.speedDebug || this.speedView) (this.speedView ??= new SeaRace.SpeedView()).update(s);
      this.boostBar.style.transform = `scaleX(${r.boost})`;
      const charge = Math.round(r.boost * 100);
      if (this.charge !== charge) {
        this.charge = charge;
        this.touchBoost.style.transform = `scaleX(${charge / 100})`;
      }
      this.boostBar.classList.toggle("on", r.turbo > 0.2);
      this.wind(s.weather, r);
      if (s.climate?.variable && this.sky !== s.weather.id) {
        this.sky = s.weather.id;
        this.timerLabel.innerHTML = `${this.trial ? "Секундомер" : "Время"} <i data-sky="${this.sky}" role="img" aria-label="${s.weather.name}">${SeaRace.Choices.weatherIcon(this.sky, 17)}</i>`;
      }
      if (this.ko) {
        const id = s.climate?.ids?.[this.ko.round - 1];
        if (id && id !== this.sky) {
          this.sky = id;
          const w = SeaRace.weather.presets[id];
          this.timerLabel.innerHTML = `Вылет <i data-sky="${id}" role="img" aria-label="${w.name}">${SeaRace.Choices.weatherIcon(id, 17)}</i>`;
          text(this.trackName, w.name);
        }
        const left = Math.max(0, this.ko.next - s.race.time);
        text(this.timer, SeaRace.i18n.decimal(Math.ceil(left * 10 - 1e-6) / 10, 1) + " с");
        text(this.lap, this.ko.round + "/5");
        this.hud.classList.toggle("last-seconds", left <= 5 + 1e-7);
        this.timer.style.setProperty("--time-left", left / this.ko.period);
      } else {
        text(this.timer, seconds(s.race.time));
        text(this.lap, Math.min(s.config.laps, r.lap) + "/" + s.config.laps);
      }
      this.damageStatus(r);
      text(
        this.drift,
        r.jump > 0.049
          ? `↑ ${SeaRace.i18n.decimal(r.jump, 1)} м`
          : r.reverse
            ? "Реверс"
            : r.drift > 0.46
              ? `Занос ${Math.round((Math.abs(deltaAngle(r.yaw, Math.atan2(r.vx, r.vz))) * 180) / Math.PI)}°`
              : r.turbo > 0.2
                ? "Турбо"
                : "",
      );
      if (this.infoTime > s.clock && this.pickup === !!r.fallen) return;
      this.pickup = !!r.fallen;
      this.infoTime = s.clock + 0.062;
      const order = s.race.order();
      if (this.ko && !s.finished) {
        order.length = this.ko.count;
        const { danger, rival, gap } = this.ko.standing(order);
        this.hud.classList.toggle("at-risk", danger);
        this.objective.hidden = s.prestart > 0;
        const meters = SeaRace.knockoutView.gapText(gap);
        text(
          this.objective,
          danger ? "Обгони " + rival.name + " · " + meters : "Запас " + meters + " · " + rival.name,
        );
        s.marker = danger ? rival.id : null;
      }
      this.drawMap(s.race.racers, s.ghost, s.circuit?.gates, s.marker);
      if (s.demo) this.sector(s);
      if (!this.trial && !this.ko) {
        const active = this.goals.find((g) => !(s.stats[g.key] >= g.target));
        this.objective.hidden = !active || s.prestart > 0;
        if (active) {
          const progress = s.stats[active.key];
          const amount =
            progress === undefined || active.key === "clean"
              ? ""
              : "  " + Math.floor(progress) + "/" + active.target + active.unit;
          text(this.objective, active.label + amount);
        }
      }
      if (!this.trial) {
        text(this.position, order.indexOf(r) + 1 + "/" + order.length);
        const key = order.map((o) => o.id).join("");
        if (key !== this.lastOrder) {
          this.lastOrder = key;
          this.order.innerHTML = order
            .map(
              (v, i) =>
                `<div class="${v.id ? "" : "leader"}"><span>${i + 1}</span><i style="background:${paint(v.id, s.config)}"></i>${v.id ? v.name : "Вы"}</div>`,
            )
            .join("");
        }
      }
      this.direct(s);
    }

    sector(s) {
      const step = SeaRace.DriveTrace.perSector;
      const n = s.trace.completed;
      if (!n || s.race.time - s.trace.times[n * step] > 4) {
        text(this.record, this.recordLabel);
        if (this.record.dataset.gap) delete this.record.dataset.gap;
        return;
      }
      const duration = s.trace.split(n - 1);
      const old = s.previous?.trace.split(n - 1);
      const gap = old == null ? 0 : duration - old;
      this.record.dataset.gap = gap < 0 ? "gain" : gap > 0 ? "loss" : "even";
      text(
        this.record,
        "Сектор " + n + " · " + (old == null ? seconds(duration / 100) : timeDelta(gap)),
      );
    }
    direct(s) {
      const { player: r, track } = s;
      // A stunt can turn the bow through 180° without reversing travel.
      const course = r.jump && r.speed > 1 ? Math.atan2(r.vx, r.vz) : r.yaw;
      const wrong = Math.abs(deltaAngle(course, track.path(r.progress).yaw)) > 2;
      const outside = Math.max(0, Math.abs(r.lane) - track.width);
      const missed = r.returnAt != null;
      const lost = missed || r.outside || wrong || Math.abs(r.lane) > track.width * 0.95;
      this.recover.hidden = !lost && !r.fallen;
      this.recover.disabled = s.race.time < r.nextRecover;
      // The race clock stops on pause. If every safe place is occupied,
      // keep the button available without promising a zero-second pickup.
      if (r.fallen) {
        const left = Math.ceil((r.remountAt - s.race.time) * 10 - 1e-6);
        const eta = left > 0 && Number.isFinite(left) ? SeaRace.i18n.decimal(left / 10, 1) + " с" : "…";
        this.recover.classList.add("pickup");
        text(this.recover, "На трассу · " + eta);
      } else if (this.recover.classList.contains("pickup")) {
        this.recover.classList.remove("pickup");
        text(this.recover, "На трассу");
      }
      const scale = clamp(r.speed, 12, 39);
      const step = scale * 0.36;
      let dir = 0,
        dist = 0;
      if (lost) {
        const ahead = track.path(r.returnAt ?? r.progress + 10);
        dir = -deltaAngle(course, Math.atan2(ahead.x - r.x, ahead.z - r.z));
      } else {
        for (let i = 0; i < 5; i++) {
          const d = r.progress + step * i;
          const turn = deltaAngle(track.path(d).yaw, track.path(d + step * 2.7).yaw);
          if (Math.abs(turn) > 0.43) {
            dir = -turn;
            dist = step * i;
            break;
          }
        }
      }
      this.guidance.hidden = !!r.fallen || (!dir && !lost) || s.prestart > 0;
      if (this.guidance.hidden) return;
      this.guidance.classList.toggle("left", dir < 0);
      this.guidance.classList.toggle("urgent", lost || Math.abs(dir) > 0.78);
      this.guidance.classList.toggle("limit", !missed && outside >= track.runoff - 7);
      this.guidance.classList.toggle("ahead", lost && Math.abs(dir) < 0.24);
      text(
        this.distance,
        missed
          ? "К отметке"
          : outside > 0
            ? "До буёв " + Math.ceil(outside - 0.0001) + " м"
            : lost
              ? wrong
                ? "Разворот"
                : "К трассе"
              : dist
                ? Math.round(dist) + " м"
                : "Поворот",
      );
    }
  }
  return { two, seconds, timeDelta, number, text, paint, map, byId, windHeading, HUD };
})();
