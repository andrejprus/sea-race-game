"use strict";

SeaRace.builds = (() => {
  const { keys, validOption, validId, stock, vehicles, price } = SeaRace.fleet;
  const count = 3;
  const validSlot = (i) => Number.isInteger(i) && i >= 0 && i < count;
  // Names appear in the workshop and test reports. Keep a single text line
  // with no markup, control characters or directional overrides.
  const title = (text) =>
    typeof text === "string"
      ? [
          ...text
            .normalize("NFC")
            .replace(/[^\p{L}\p{M}\p{N} .,!+_()#–—-]+/gu, " ")
            .trim()
            .replace(/\s+/g, " "),
        ]
          .slice(0, 24)
          .join("")
          .trim()
      : "";

  // A saved plan predating the three extra systems has all three at stock.
  // Do not turn a partially damaged plan into a valid one.
  const additions = ["turbo", "cooling", "brakes"];
  function read(name, tuning) {
    const label = title(name);
    if (tuning && additions.every((key) => !Object.hasOwn(tuning, key)))
      tuning = { ...tuning, turbo: 0, cooling: 0, brakes: 0 };
    if (!label || !keys.every((k) => validOption(k, tuning?.[k]))) return null;
    return { name: label, tuning: Object.fromEntries(keys.map((k) => [k, tuning[k]])) };
  }
  function clean(raw) {
    const result = {};
    for (const { id } of vehicles) {
      const row = raw?.[id];
      if (!Array.isArray(row)) continue;
      const slots = Array.from({ length: count }, (_, i) => read(row[i]?.name, row[i]?.tuning));
      if (slots.some(Boolean)) result[id] = slots;
    }
    return result;
  }

  function slots(profile, id) {
    return profile.data.builds[id] || Array(count).fill(null);
  }
  function save(profile, id, index, name, tuning) {
    if (!validId(id) || !validSlot(index)) return false;
    const plan = read(name, tuning);
    if (!plan) return false;
    profile.sync();
    const row = slots(profile, id);
    const before = JSON.stringify(row[index]);
    const kept = { ...plan.tuning };
    row[index] = plan;
    profile.data.builds[id] = row;
    // Not over a build another tab has put there since.
    profile.save(() => {
      if (JSON.stringify(slots(profile, id)[index]) === before) save(profile, id, index, name, kept);
    });
    return true;
  }
  function remove(profile, id, index) {
    if (!validId(id) || !validSlot(index)) return false;
    profile.sync();
    const row = slots(profile, id);
    if (!row[index]) return false;
    const before = JSON.stringify(row[index]);
    row[index] = null;
    if (!row.some(Boolean)) delete profile.data.builds[id];
    profile.save(() => {
      if (JSON.stringify(slots(profile, id)[index]) === before) remove(profile, id, index);
    });
    return true;
  }
  // Catalogue actions such as «Снять» describe a button, not an installed part.
  const partName = (key, level) =>
    key === "spoiler" && level === 0 ? "Нет" : SeaRace.fleet.catalog[key].items[level];
  const matches = (a, b) => keys.every((k) => a[k] === b[k]);
  function identify(profile, id, tuning) {
    return slots(profile, id).find((plan) => plan && matches(plan.tuning, tuning))?.name;
  }
  const difference = (target, installed) =>
    Object.fromEntries(keys.filter((k) => installed[k] !== target[k]).map((k) => [k, target[k]]));

  function quote(profile, id, tuning) {
    const car = profile.data.garage[id];
    const installed = car?.tuning || stock;
    const changes = Object.entries(difference(tuning, installed)).map(([key, level]) => ({
      key,
      previous: installed[key],
      level,
      cost: car?.owned[key].includes(level) ? 0 : price(id, key, level),
    }));
    const model = car ? 0 : vehicles[id].price;
    const parts = changes.reduce((sum, c) => sum + c.cost, 0);
    const total = model + parts;
    return { changes, model, parts, total, missing: Math.max(0, total - profile.balance) };
  }
  return { count, title, clean, slots, save, remove, matches, identify, difference, quote, partName };
})();
