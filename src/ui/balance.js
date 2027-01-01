"use strict";

// HUD projection is deliberately outside the solver. No contexts, strings,
// point lists or matrices are built for the overlay until it is enabled.
SeaRace.BalanceView = (() => {
  const { clamp, view, transform } = SeaRace.math;
  const labels = [
    "Базовый центр масс",
    "Текущий центр масс",
    "Центр плавучести",
    "Геометрический центр",
    "Компоненты",
    "Участки плавучести",
    "Сила тяжести",
    "Выталкивающие силы",
    "Тяга",
    "Сопротивление воды",
    "Момент сил",
    "Точка удара",
    "Скорость",
    "Угловая скорость",
    "Тангаж, крен и курс",
    "Тензор инерции",
    "Смещение пилота",
    "Остойчивость",
  ];
  const colors = [
    "#ffa658",
    "#fff66f",
    "#41f9ff",
    "#ffffff",
    "#ffb5d8",
    "#8fbfff",
    "#ff7d75",
    "#4dedbc",
    "#ffa94e",
    "#83cafc",
    "#e4a0ff",
    "#ff5967",
    "#aaf974",
    "#f7ace9",
    "#ffffff",
    "#c7dcff",
    "#ffc181",
    "#8debd0",
  ];
  const f = (v, digits = 1) => SeaRace.i18n.decimal(v, digits);
  const angle = (n) => f((Math.atan2(Math.sin(n), Math.cos(n)) * 180) / Math.PI) + "°";
  const triple = (p, k = 1) => [p.x, p.y, p.z].map((v) => f(v * k)).join("  ");
  function options(s, check) {
    return (
      '<details class="balance-options"><summary>Показания центра масс</summary>' +
      labels.map((name, i) => check("balanceBit" + i, name, !!(s.balanceMask & (1 << i)))).join("") +
      "</details>"
    );
  }
  function draw(canvas, camera, b, player, mask) {
    const w = innerWidth,
      h = innerHeight,
      compact = w < 850 || h < 540;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const m = player.body,
      k = player.inertia,
      i = m.inertia_tensor;
    const enabled = (n) => mask & (1 << n);
    const R = transform(b.x, b.hullY, b.z, b.yaw, b.bank, b.trim);
    const cam = view(camera.eye, camera.aim, camera.roll);
    const focal = h / (2 * Math.tan(camera.fov / 2));
    function project(p, dx = 0, dy = 0, dz = 0) {
      const x = R[0] * p.x + R[4] * p.y + R[8] * p.z + b.x + dx - camera.eye[0];
      const y = R[1] * p.x + R[5] * p.y + R[9] * p.z + b.hullY + dy - camera.eye[1];
      const z = R[2] * p.x + R[6] * p.y + R[10] * p.z + b.z + dz - camera.eye[2];
      const dot = (v) => x * v[0] + y * v[1] + z * v[2];
      const d = focal / Math.max(0.1, dot(cam.forward));
      return [w / 2 + d * dot(cam.side), h / 2 - d * dot(cam.up)];
    }
    const rows = [],
      pins = [[], []];
    const center = project(m.center);
    function pin(n, p, text, side) {
      if (!enabled(n)) return;
      const xy = project(p);
      pins[side ?? Number(xy[0] > center[0])].push({ n, xy, text: SeaRace.i18n.t(text) });
    }
    function line(x, y, X, Y, color, width) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(X, Y);
      ctx.lineWidth = width + 2;
      ctx.strokeStyle = "#041525cc";
      ctx.stroke();
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    function arrow(n, p, v, scale, local = false) {
      if (!enabled(n)) return;
      const norm = Math.hypot(v.x, v.y, v.z);
      if (norm < 1e-6) return;
      const a = clamp(Math.log1p(norm / scale), 0.25, 2.1) / norm;
      const [x, y] = project(p);
      const [X, Y] = local
        ? project({ x: p.x + v.x * a, y: p.y + v.y * a, z: p.z + v.z * a })
        : project(p, v.x * a, v.y * a, v.z * a);
      const head = Math.atan2(Y - y, X - x);
      line(x, y, X, Y, colors[n], 2);
      for (const d of [-0.5, 0.5])
        line(X, Y, X - 8 * Math.cos(head + d), Y - 8 * Math.sin(head + d), colors[n], 2);
    }
    pin(0, m.base_center_of_mass, "Базовый ЦМ", 0);
    pin(1, m.center, "Центр масс", 1);
    if (m.displaced_water_volume > 0) pin(2, m.center_of_buoyancy, "Плавучесть", 0);
    pin(3, SeaRace.createCraft.hullCenters[player.vehicle % 3], "Геометрия", 1);
    if (enabled(4))
      for (let j = 0; j < m.components.length; j++) {
        const p = m.components[j];
        if (p.mass) pin(4, p, p.name + " " + f(p.mass, 0) + " кг", j % 2);
      }
    for (let j = 0; j < m.points.length; j++) {
      const p = m.points[j];
      pin(5, p, j >= 4 ? "№ " + (j + 1) : (j < 2 ? "Нос " : "Корма ") + (j % 2 ? "П" : "Л"), j % 2);
      if (enabled(7)) arrow(7, p, { x: 0, y: m.loads[j], z: 0 }, 650);
    }
    if (enabled(6)) arrow(6, m.center, { x: 0, y: -m.total_mass_kg * m.gravity, z: 0 }, 1050);
    arrow(8, { x: m.pump_mass_position.x, y: m.jet_height, z: player.corner.jetZ }, k.jet, 1300);
    arrow(9, m.center_of_buoyancy, k.water, 1300);
    arrow(10, m.center, m.torque, 320, true);
    if (m.hitTime > 0) pin(11, m.collision, "Удар", 1);
    if (player.onRamp || k.landingAge < 0.42) pin(11, m.contact, "Контакт", 0);
    arrow(12, m.center, k.linear_velocity, 8);
    arrow(13, m.center, k.angular_velocity, 0.4, true);
    ctx.font = (compact ? "bold 10px" : "bold 12px") + " system-ui";
    ctx.textBaseline = "middle";
    const step = compact ? 15 : 19;
    for (let side = 0; side < 2; side++) {
      const list = pins[side].sort((a, b) => a.xy[1] - b.xy[1]);
      const dir = side ? 1 : -1;
      const x = clamp(center[0] + dir * Math.min(w * 0.18, h * 0.22), 96, w - 96);
      const y = clamp(center[1] - 0.5 * list.length * step, 42, h - list.length * step - 14);
      ctx.textAlign = side ? "left" : "right";
      for (let j = 0; j < list.length; j++) {
        const {
            n,
            xy: [X, Y],
            text,
          } = list[j],
          color = colors[n];
        const py = y + j * step,
          width = Math.min(ctx.measureText(text).width + 10, side ? w - x : x);
        line(X, Y, x, py, color, 1);
        ctx.fillStyle = "#041728eb";
        ctx.fillRect(x + (side ? 0 : -width), py - step / 2 + 1, width, step - 1);
        ctx.fillStyle = color;
        ctx.fillText(text, x + dir * 5, py, width - 10);
        ctx.beginPath();
        ctx.arc(X, Y, n === 1 ? 5 : 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#04202f";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    const row = (n, text) => {
      if (enabled(n)) rows.push([text, colors[n]]);
    };
    row(1, "ЦМ · см     " + triple(m.center, 100));
    row(6, "Вес         " + f(m.total_mass_kg * m.gravity, 0) + " Н");
    row(7, "Опора       " + f(m.support, 0) + " Н");
    row(8, "Тяга        " + f(Math.hypot(k.jet.x, k.jet.y, k.jet.z), 0) + " Н");
    row(9, "Вода        " + f(Math.hypot(k.water.x, k.water.z), 0) + " Н");
    row(10,  "M · Н·м     " + triple(m.torque));
    row(12, "V · м/с     " + triple(k.linear_velocity));
    row(13, "ω · рад/с   " + triple(k.angular_velocity));
    row(14, "P / R / Y   " + [player.trim, player.bank, player.yaw].map(angle).join(" "));
    if (enabled(15)) {
      for (const [a, d, e] of [
        [i.pitch, i.xy, i.xz],
        [i.xy, i.yaw, i.yz],
        [i.xz, i.yz, i.roll],
      ])
        row(
          15,
          (a === i.pitch ? "I · кг·м²   " : "            ") +
            [a, d, e].map((n) => f(n).padStart(6)).join(" "),
        );
    }
    row(16, "Пилот · см  " + triple({ x: b.massSide, y: b.massRise, z: b.massForward }, 100));
    row(17, "Баланс      " + f(100 * m.stability, 0) + " %");
    if (!rows.length) return;
    const pitch = compact ? 12 : 16,
      size = compact ? 10 : 12,
      pad = 8;
    const columns = w < 550 ? 2 : 1,
      count = Math.ceil(rows.length / columns);
    const width = Math.min(w - pad * 2, columns === 2 ? w : compact ? 222 : 282);
    const top = columns === 2 ? 64 : Math.max(60, Math.min(107, h - count * pitch - 98));
    ctx.fillStyle = "#041728e8";
    ctx.fillRect(pad, top, width, count * pitch + 12);
    ctx.font = size + "px ui-monospace,Menlo,monospace";
    ctx.textAlign = "left";
    for (let j = 0; j < rows.length; j++) {
      ctx.fillStyle = rows[j][1];
      ctx.fillText(
        SeaRace.i18n.t(rows[j][0]),
        pad + 7 + (Math.floor(j / count) * width) / columns,
        top + 6 + pitch * (0.5 + (j % count)),
        width / columns - 12,
      );
    }
  }
  return { options, draw, labels };
})();
