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
    (ticks < 0 ? "−" : ticks > 0 ? "+" : "") + (Math.abs(ticks) / 100).toFixed(2) + " с";
  const number = (n) => Math.round(n).toLocaleString("ru-RU");
  const text = (node, value) => {
    if (node.textContent !== String(value)) node.textContent = value;
  };
  const paint = (id, config) => (id ? rivals[id - 1] : config.look.colors.body);
  const byId = (id) => document.getElementById(id);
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
    return function draw(racers = [], ghost, gates) {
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
      for (const id of [
        "positionBox",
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
        "speedArc",
        "speed",
        "boostBar",
        "drift",
        "countdown",
        "toast",
        "recover",
        "objective",
      ])
        this[id] = byId(id);
    }
    init(s) {
      this.drawMap = map(s.track, this.map);
      this.trial = s.demo || s.config.mode === "trial";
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
      this.recordLabel = this.record.textContent;
      delete this.record.dataset.gap;
      text(this.timerLabel, this.trial ? "Секундомер" : "Время");
      text(this.trackName, s.track.name);
      this.toast.textContent = "";
      this.lastOrder = "";
      this.countdown.textContent = "";
      this.infoTime = -1;
      this.toastTime = 0;
      this.update(s);
    }
    message(s, value, duration = 1.5) {
      text(this.toast, value);
      this.toastTime = s.clock + duration;
    }
    event(s, event) {
      if (event.type === "lap") this.message(s, `Круг ${s.laps.length} · ${seconds(s.laps.at(-1))}`);
      if (event.type === "recover") this.message(s, "Снова на трассе");
      if (event.type === "missed")
        this.message(s, event.arch ? "Пройди под аркой" : "Срезка · вернись к отметке", 2.2);
      if (event.type === "land" && event.ramp != null)
        this.message(s, `Прыжок · ${event.distance.toFixed(1)} м  /  ${event.air.toFixed(2)} с`, 1.3);
      if (event.type === "charge") this.message(s, "Турбоворота · +27%", 0.85);
    }
    update(s) {
      const r = s.player;
      const count = s.prestart > 0 ? Math.ceil(s.prestart - 1e-7) : s.race.time < 0.72 ? "Старт!" : "";
      if (this.countdown.textContent !== String(count)) {
        text(this.countdown, count);
        if (count && !s.profile.settings.reduced)
          this.countdown.animate?.(
            [
              { opacity: 0, transform: "scale(1.7)" },
              { opacity: 1, transform: "scale(1)", offset: 0.29 },
              { opacity: 1 },
              { opacity: 0 },
            ],
            { duration: count === "Старт!" ? 710 : 990, easing: "ease-out" },
          );
      }
      if (s.clock >= this.toastTime) text(this.toast, "");
      text(this.speed, Math.round(r.speed * 3.6));
      this.speedArc.style.strokeDashoffset = 100 - 100 * clamp(r.speed / 49);
      this.boostBar.style.transform = `scaleX(${r.boost})`;
      this.boostBar.classList.toggle("on", r.turbo > 0.2);
      text(this.timer, seconds(s.race.time));
      text(this.lap, Math.min(s.config.laps, r.lap) + "/" + s.config.laps);
      text(
        this.drift,
        r.jump > 0.049
          ? `↑ ${r.jump.toFixed(1)} м`
          : r.reverse
            ? "Реверс"
            : r.drift > 0.46
              ? `Занос ${Math.round((Math.abs(deltaAngle(r.yaw, Math.atan2(r.vx, r.vz))) * 180) / Math.PI)}°`
              : r.turbo > 0.2
                ? "Турбо"
                : "",
      );
      if (this.infoTime > s.clock) return;
      this.infoTime = s.clock + 0.062;
      this.drawMap(s.race.racers, s.ghost, s.circuit?.gates);
      if (s.demo) this.sector(s);
      const order = s.race.order();
      if (!this.trial) {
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
        text(this.position, order.indexOf(r) + 1 + "/6");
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
      const wrong = Math.abs(deltaAngle(r.yaw, track.path(r.progress).yaw)) > 2;
      const outside = Math.max(0, Math.abs(r.lane) - track.width);
      const missed = r.returnAt != null;
      const lost = missed || r.outside || wrong || Math.abs(r.lane) > track.width * 0.95;
      this.recover.hidden = !lost;
      this.recover.disabled = s.race.time < r.nextRecover;
      const scale = clamp(r.speed, 12, 39);
      const step = scale * 0.36;
      let dir = 0,
        dist = 0;
      if (lost) {
        const ahead = track.path(r.returnAt ?? r.progress + 10);
        dir = -deltaAngle(r.yaw, Math.atan2(ahead.x - r.x, ahead.z - r.z));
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
      this.guidance.hidden = (!dir && !lost) || s.prestart > 0;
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
  return { two, seconds, timeDelta, number, paint, map, byId, HUD };
})();
