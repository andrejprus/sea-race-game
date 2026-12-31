"use strict";

// Diagnostic overlay only reads completed physics ticks. Graphs are sampled
// on the simulation clock, never at the monitor's refresh rate.
SeaRace.InertiaView = (() => {
  const { view, dot, clamp } = SeaRace.math;
  const { sampleCount, channels } = SeaRace.inertia;
  const labels = ["v  м/с", "p  кН·с", "E  кДж", "ω  рад/с"];
  const colors = ["#59ecd4", "#7bbaff", "#ffc165", "#fe8db0"];
  const weightColor = "#ff946a", buoyancyColor = "#b5f579";
  const contactLabel = {
    Floating: "На воде",
    Airborne: "В полёте",
    RampContact: "Трамплин",
    Landing: "Посадка",
    Submerged: "Погружение",
  };
  const modeLabel = { arcade: "Аркадный", balanced: "Сбалансированный", simulation: "Симуляция" };
  const acts = [
    ["Accelerating", "Газ"],
    ["Gliding", "Глиссирование"],
    ["Coasting", "Накат"],
    ["Braking", "Тормоз"],
    ["Turning", "Поворот"],
    ["Sliding", "Занос"],
    ["Collision", "Удар"],
    ["RiderDetached", "Падение"],
    ["Capsized", "Переворот"],
    ["Recovering", "Восстанавливается"],
  ];
  const number = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : "—");
  const triple = (v, d) => number(v.x, d) + "  " + number(v.y, d) + "  " + number(v.z, d);
  const deg = (a) => number((Math.atan2(Math.sin(a), Math.cos(a)) * 180) / Math.PI) + "°";
  function rows(b, k, race) {
    const m = b.body,
      i = m.inertia_tensor,
      hit = k.lastLanding;
    return [
      ["v   м/с", triple(k.linear_velocity)],
      ["Вдоль / поперёк / ↑", [k.forward, k.lateral, k.linear_velocity.y].map((v) => number(v)).join("  ")],
      ["ω ≤ " + number(m.maximum_angular_speed, 2) + " рад/с", triple(k.angular_velocity, 2),
        m.spinLimited ? colors[3] : null],
      ["p   Н·с", triple(k.linear_momentum, 0)],
      ["L   Н·м·с", triple(k.angular_momentum, 0)],
      ["E / E вращ.  Дж", number(k.linear_energy, 0) + "  /  " + number(k.angular_energy, 0)],
      ["a   м/с²", triple(k.acceleration)],
      ["α   рад/с²", triple(k.angular_acceleration)],
      ["Нос / курс / снос", [b.yaw, k.direction, k.slip_angle].map(deg).join("  ")],
      ["Тяга  Н", triple(k.jet, 0), colors[0]],
      ["Вода  Н", triple(k.water, 0), colors[1]],
      ["Воздух  Н", triple(k.air, 0), colors[2]],
      ["Тормоз  Н", triple(k.brake, 0)],
      ["Удар  Н", triple(k.collision_force, 0), colors[3]],
      ["Удар  Н·с", triple(k.collision_impulse, 0)],
      ["Потери  Дж", number(k.landing_loss, 0) + " посадка   " + number(k.collision_loss, 0) + " удар"],
      ["Спуск / угол / крен", hit ? number(hit.drop, 2) + " м  " + deg(hit.pitch) + "  " + deg(hit.roll) : "—"],
      ["Посадка  кН / м/с", hit ? number(hit.force / 1000) + "  /  " + number(hit.speedLoss, 2) : "—"],
      ["Центр масс  м", triple(m.center, 3)],
      ["I   кг·м²", [i.pitch, i.yaw, i.roll].map((v) => number(v)).join("  ")],
      ["Ixy / Ixz / Iyz", [i.xy, i.xz, i.yz].map((v) => number(v, 2)).join("  ")],
      ["Затухание ω", [k.pitchDamping, k.yawDamping, k.rollDamping].map((v) => number(v, 0)).join("  ")],
      ["По вертикали  Н·с/м", number(k.verticalDamping, 0)],
      ["Масса кг / вес Н", number(m.total_mass_kg, 2) + "  /  " + number(m.total_mass_kg * m.gravity, 0), weightColor],
      ["Плавучесть  Н", number(m.buoyancy, 0), buoyancyColor],
      ["Точки в воде", m.wetPoints + " / " + m.points.length + "   ·   LOD " +
        race.racers.filter(r => r.finishTime == null && r.body.lodMix === 1).length],
    ];
  }
  function chart(ctx, k, j, y, h) {
    const a = k.history,
      first = k.head + sampleCount - k.count;
    let peak = 0;
    for (let i = 0; i < k.count; i++) peak = Math.max(peak, a[((first + i) % sampleCount) * channels + j]);
    ctx.fillStyle = "#153448";
    ctx.fillRect(100, y, 219, h);
    ctx.strokeStyle = ctx.fillStyle = colors[j];
    ctx.lineWidth = 1.6;
    ctx.fillText(SeaRace.i18n.t(labels[j]), 12, y + 11, 85);
    const divisor = j === 1 || j === 2 ? 1000 : 1;
    ctx.fillText(
      number(a[((k.head + sampleCount - 1) % sampleCount) * channels + j] / divisor, 2),
      12,
      y + h - 3,
    );
    ctx.beginPath();
    for (let i = 0; i < k.count; i++) {
      const ratio = a[((first + i) % sampleCount) * channels + j] / (peak || 1);
      const x = 318 - ((k.count - i - 1) * 216) / sampleCount;
      ctx.lineTo(x, y + h - 2 - ratio * (h - 5));
    }
    ctx.stroke();
  }
  function vectors(ctx, cam, b, k, W, H) {
    const { side, up, forward } = view(cam.eye, cam.aim, cam.roll);
    const center = SeaRace.balance.world(b, b.body.center, {});
    const p = [center.x - cam.eye[0], center.y - cam.eye[1], center.z - cam.eye[2]];
    const z = dot(p, forward),
      f = H / (2 * Math.tan(cam.fov / 2));
    if (z < 0.2) return;
    const x0 = W / 2 + (dot(p, side) * f) / z,
      y0 = H / 2 - (dot(p, up) * f) / z;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    function arrow(v, color, origin = p) {
      const n = Math.hypot(v.x, v.y, v.z);
      if (n < 0.01) return;
      const depth = dot(origin, forward);
      if (depth < .15) return;
      const startX = W / 2 + dot(origin, side) * f / depth;
      const startY = H / 2 - dot(origin, up) * f / depth;
      const scale = clamp(Math.log1p(n / 50) * 0.84, 0.5, 4) / n;
      const end = [origin[0] + v.x * scale, origin[1] + v.y * scale, origin[2] + v.z * scale];
      const d = dot(end, forward);
      if (d < 0.15) return;
      // Keep the tip visible on short phone screens and close cameras.
      // Shorten the projected line along its axis to preserve direction.
      const dx = W / 2 + (dot(end, side) * f) / d - startX;
      const dy = H / 2 - (dot(end, up) * f) / d - startY;
      const fraction = Math.min(1,
        dx ? ((dx > 0 ? W - 14 : 14) - startX) / dx : 1,
        dy ? ((dy > 0 ? H - 14 : 14) - startY) / dy : 1);
      if (fraction <= 0) return;
      const x = startX + dx * fraction, y = startY + dy * fraction;
      const theta = Math.atan2(dy, dx);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(x, y);
      for (const a of [-0.5, 0.5]) {
        ctx.moveTo(x, y);
        ctx.lineTo(x - 9 * Math.cos(theta + a), y - 9 * Math.sin(theta + a));
      }
      ctx.strokeStyle = "#032131";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    const m = b.body;
    const buoy = SeaRace.balance.world(b, m.center_of_buoyancy, {});
    arrow({ x: 0, y: -m.total_mass_kg * m.gravity, z: 0 }, weightColor);
    arrow({ x: 0, y: m.buoyancy, z: 0 }, buoyancyColor,
      [buoy.x - cam.eye[0], buoy.y - cam.eye[1], buoy.z - cam.eye[2]]);
    arrow(k.jet, colors[0]);
    arrow(k.water, colors[1]);
    arrow(k.air, colors[2]);
    arrow(k.brake, "#fff");
    if (k.Collision) arrow(k.collision_force, colors[3]);
    ctx.fillStyle = "#fdfeff";
    ctx.beginPath();
    ctx.arc(x0, y0, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  return class InertiaView {
    constructor() {
      this.scene = document.getElementById("inertiaScene");
      this.button = document.getElementById("inertiaPanel");
      this.panel = this.button.firstElementChild;
      this.page = 0;
      this.button.addEventListener("click", () => (this.page = (this.page + 1) % 4));
    }
    draw(session, cam, b, enabled) {
      this.button.hidden = this.scene.hidden = !enabled;
      if (!enabled) return;
      const W = innerWidth,
        H = innerHeight,
        k = session.player.inertia;
      if (this.scene.width !== W || this.scene.height !== H) {
        this.scene.width = W;
        this.scene.height = H;
      }
      const overlay = this.scene.getContext("2d");
      overlay.clearRect(0, 0, W, H);
      vectors(overlay, cam, b, k, W, H);
      const compact = W < 1000 || H < 720;
      const height = compact ? 186 : 580;
      if (this.panel.height !== height * 2) this.panel.height = height * 2;
      const c = this.panel.getContext("2d");
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, 330, height);
      c.fillStyle = "#73f2dd";
      c.font = "bold 13px system-ui";
      c.fillText(SeaRace.i18n.t("Инерция / " + contactLabel[k.contact]), 12, 20, compact ? 225 : 183);
      c.fillStyle = "#fff";
      c.textAlign = "right";
      c.fillText(compact ? this.page + 1 + " / 4   ›" : SeaRace.i18n.t(modeLabel[b.body.profile]), 318, 20, 118);
      c.textAlign = "left";
      c.font = "12px system-ui";
      c.fillStyle = "#c7e4f1";
      c.fillText(
        acts
          .filter(([key]) => k[key])
          .map(([, s]) => SeaRace.i18n.t(s))
          .join(" · ") || SeaRace.i18n.t("Спокойный ход"),
        12,
        38,
        305,
      );
      c.font = "12px monospace";
      if (!compact || this.page < 3) {
        const all = rows(b, k, session.race),
          from = compact ? this.page * 9 : 0;
        const to = compact ? Math.min(all.length, from + 9) : all.length;
        for (let i = from; i < to; i++) {
          const [name, value, color] = all[i],
            y = 57 + (i - from) * (compact ? 15 : 14.3);
          c.fillStyle = color || "#b5ccdc";
          c.fillText(SeaRace.i18n.t(name), 12, y, 127);
          c.textAlign = "right";
          c.fillStyle = "#fff";
          c.fillText(SeaRace.i18n.t(value), 318, y, 177);
          c.textAlign = "left";
        }
      }
      if (!compact || this.page === 3)
        for (let j = 0; j < 4; j++) chart(c, k, j, (compact ? 47 : 427) + j * (compact ? 34 : 37), 30);
    }
  };
})();
