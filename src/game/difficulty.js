"use strict";

// Stable profile IDs. Distances are percentages of each venue's original lap.
// Prize rates and rival settings are independent of the player's vehicle.
SeaRace.difficulty = (() => {
  // assistTime is the steering correction window in seconds after release.
  // sprayPace is an opponent's cruising target in m/s in heavy spray.
  // passLead is the time in seconds to anticipate a slower craft.
  // passReserve is the charge needed for an extra burst alongside it.
  const levels = {
    novice: {
      name: "Новичок", lengthPercent: 70, prizePercent: 85, assistTime: 0.85, seriesOffset: -3,
      pace: 0.55, sprayPace: 11.5, knockoutPace: 0.55, corner: 0.22, passing: 0.35,
      passLead: 0, passReserve: null,
      braking: { margin: 1.36, bend: .58, ramp: .54, reaction: .8 },
    },
    rookie: {
      name: "Любитель", lengthPercent: 80, prizePercent: 100, assistTime: 0.55, seriesOffset: -2,
      pace: 0.60, sprayPace: 12.7, knockoutPace: 0.60, corner: 0.19, passing: 0.5,
      passLead: 0.25, passReserve: null,
      braking: { margin: 1.24, bend: .67, ramp: .65, reaction: .65 },
    },
    sport: {
      name: "Спорт", lengthPercent: 100, prizePercent: 115, assistTime: 0, seriesOffset: 0,
      pace: 0.87, sprayPace: 18.55, knockoutPace: 0.938, corner: 0.15, passing: 0.8,
      passLead: 0.5, passReserve: 0.55,
      braking: { margin: 1.09, bend: .76, ramp: .79, reaction: .49 },
    },
    pro: {
      name: "Профи", lengthPercent: 130, prizePercent: 135, assistTime: 0, seriesOffset: 2,
      pace: 0.986, sprayPace: 21.2, knockoutPace: 0.986, corner: 0.1, passing: 1,
      passLead: 0.85, passReserve: 0.32,
      braking: { margin: 1, bend: .84, ramp: .90, reaction: .36 },
    },
    legend: {
      name: "Легенда", lengthPercent: 150, prizePercent: 155, assistTime: 0, seriesOffset: 3,
      pace: 1.05, sprayPace: 24.5, knockoutPace: 1.05, corner: 0.06, passing: 1,
      passLead: 1.25, passReserve: 0.22,
      braking: { margin: .95, bend: .91, ramp: .96, reaction: .26 },
    },
  };
  const names = {};
  for (const [id, level] of Object.entries(levels)) {
    level.id = id;
    level.assist = level.assistTime > 0;
    level.scale = level.lengthPercent / 100;
    names[id] = level.name;
    Object.freeze(level.braking);
    Object.freeze(level);
  }
  const get = (id) => typeof id === "string" && Object.hasOwn(levels, id) ? levels[id] : levels.sport;

  // Keep the original key on full-length courses. Older times on a different
  // layout stay in the profile, but are never compared or played on this one.
  function recordId(id) {
    const level = get(id);
    return level.scale === 1 ? level.id : level.id + "-" + level.lengthPercent;
  }
  return Object.freeze({ names: Object.freeze(names), get, recordId });
})();
