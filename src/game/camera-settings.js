"use strict";

SeaRace.cameraSettings = (() => {
  const defaults = {
    cameraDistance: 100,
    cameraHeight: 100,
    cameraFov: 64,
    cameraInertia: 100,
    cameraShake: 100,
  };
  const ranges = {
    cameraDistance: [80, 150, 5],
    cameraHeight: [70, 160, 5],
    cameraFov: [56, 80, 1],
    cameraInertia: [0, 150, 5],
    cameraShake: [0, 150, 5],
  };
  function valid(key, value) {
    const [min, max, step] = ranges[key];
    return Number.isInteger(value) && value >= min && value <= max && (value - min) % step === 0;
  }

  // Keep the player's adjustments when switching between chase presets.
  // The UI and both renderers use the same resting dimensions in metres.
  const offset = view => view === 1 ? -1.26 : view === 2 ? 2.45 : 0;
  const distance = (view, percent = 100) => (6.9 + offset(view)) * (percent / 100);
  const height = (view, percent = 100) => (2.68 + offset(view) * .35) * (percent / 100);
  return { defaults, ranges, valid, distance, height };
})();
