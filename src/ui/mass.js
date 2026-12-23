"use strict";

// No sampling, formatting or layout in normal play. Reuse the same nodes
// when the settings sheet is opened and closed during a race.
SeaRace.massPanel = (() => {
  const ru = [
    "Гидроцикл", "Пилот + защита", "Всего", "Мощность", "ЦТ · x/y/z", "Нос / корма",
    "I · x/y/z", "Скорость", "Ускорение", "Кин. энергия", "Работа мотора",
    "Удар / посадка", "Плавучесть", "Осадка", "Нос · Л / П", "Корма · Л / П",
  ];
  const en = [
    "Craft", "Rider + gear", "Total", "Power", "CG · x/y/z", "Bow / aft",
    "I · x/y/z", "Speed", "Acceleration", "Kinetic energy", "Engine work",
    "Hit / landing", "Buoyancy", "Draft", "Bow · L / R", "Aft · L / R",
  ];
  const symbols = [
    "m₀", "mᵣ", "Σ m", "P", "CG", "F / R", "I", "v",
    "a", "Eₖ", "W", "J", "Fᵦ", "h", "F · L/R", "R · L/R",
  ];
  const n = Math.round;
  function show(el, r) {
    const labels = SeaRace.i18n.language === "ru" ? ru : en;
    const m = r.body, i = m.inertia_tensor, p = m.center, f = m.loads;
    if (el.labels !== labels || el.loadCount !== f.length) {
      const rows = labels.slice();
      for (let j = 4; j < f.length; j += 4) {
        const range = j + 1 === f.length ? String(j + 1) : (j + 1) + "–" + Math.min(f.length, j + 4);
        rows.push(range);
      }
      el.innerHTML = rows.map((label, j) =>
        `<div><span>${label}</span><small aria-hidden="true">${symbols[j] ?? label}</small><b></b></div>`
      ).join("");
      el.labels = labels;
      el.loadCount = f.length;
      el.outputs = el.querySelectorAll("b");
    }
    const values = [
      m.craft_mass_kg.toFixed(1) + " kg",
      r.fallen ? "—" : m.rider_mass_kg + " + " + m.rider_equipment_mass_kg.toFixed(1) + " kg",
      m.total_mass_kg.toFixed(1) + " kg",
      n(m.engine_power_kw) + " kW · " + n(m.power_to_weight_ratio * 1000) + " W/kg",
      [p.x, p.y, p.z].map(v => (100 * v).toFixed(1)).join(" / ") + " cm",
      n(m.mass_distribution_front * 100) + " / " + n(m.mass_distribution_rear * 100) + " %",
      [i.pitch, i.yaw, i.roll].map(n).join(" / ") + " kg·m²",
      r.speed.toFixed(2) + " m/s",
      r.acceleration.toFixed(2) + " m/s²",
      (SeaRace.mass.kinetic(r) / 1000).toFixed(2) + " kJ",
      (m.work / 1000).toFixed(1) + " kJ",
      n(m.collisionImpulse) + " / " + n(m.landingImpulse) + " N·s",
      n(m.buoyancy) + " N",
      (m.depth * 100).toFixed(1) + " cm",
      n(f[0]) + " / " + n(f[1]) + " N",
      n(f[2]) + " / " + n(f[3]) + " N",
    ];
    for (let j = 4; j < f.length; j += 4) {
      let row = String(n(f[j]));
      for (let k = j + 1; k < Math.min(f.length, j + 4); k++) row += " / " + n(f[k]);
      values.push(row + " N");
    }
    for (let j = 0; j < values.length; j++) {
      if (el.outputs[j].textContent !== values[j]) el.outputs[j].textContent = values[j];
    }
    el.hidden = false;
  }
  return show;
})();
