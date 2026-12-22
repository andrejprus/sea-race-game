"use strict";

SeaRace.weather = (() => {
  const { normalize, mix } = SeaRace.math;
  // The same conditions drive sky colour, swells, wind force, particles and engine audio.
  // Palettes are in display space, in horizon/zenith/cloud/sunlight/deep/shallow order.
  const day = ["b3e4fc", "0b64be", "fffaf0", "fff0d6", "01366a", "05cdbe"];
  const cloudy = ["b7d4da", "497491", "d6e0e5", "e1efff", "0b3651", "30aaa8"];
  const night = ["35466d", "050d2d", "455178", "7eb4ff", "050f2b", "14608a"];
  const presets = {
    clear: {
      name: "Ясно",
      wave: 0.83,
      wind: 3,
      angle: 0.45,
      sun: [0.58, 0.63, 0.55],
      clouds: 0.4,
      fog: 0.0031,
      palette: day,
    },
    breeze: {
      name: "Бриз",
      wave: 1.04,
      wind: 6,
      angle: 1.12,
      sun: [-0.8, 0.73, 0.38],
      clouds: 0.51,
      fog: 0.003,
      palette: ["b7edff", "007acd", "fffaf2", "fff5dd", "054371", "14e5c4"],
    },
    sunset: {
      name: "Закат",
      wave: 0.86,
      wind: 4,
      angle: -1,
      sun: [-0.36, 0.165, 1],
      clouds: 0.55,
      fog: 0.0045,
      palette: ["ffb175", "545194", "ffdfaa", "ffbc75", "11264d", "5096ae"],
    },
    rain: {
      name: "Ливень",
      wave: 1.31,
      wind: 9,
      angle: 2.6,
      sun: [0.52, 0.45, -1],
      rain: 0.85,
      clouds: 0.93,
      fog: 0.008,
      palette: cloudy,
    },
    heat: {
      name: "Зной",
      wave: 0.62,
      wind: 2,
      angle: -0.8,
      sun: [0.11, 1, 0.52],
      clouds: 0.18,
      fog: 0.0046,
      palette: ["ffe7bd", "2584ba", "fff5ee", "ffde9f", "123e60", "27b6ae"],
    },
    wind: {
      name: "Сильный ветер",
      wave: 1.53,
      wind: 15,
      angle: 1.8,
      sun: [0.78, 0.45, 0.2],
      clouds: 0.68,
      fog: 0.0058,
      palette: ["e4e6d4", "316f9d", "fff5ec", "ffdeb5", "0b4054", "48bfac"],
    },
    fog: {
      name: "Туман",
      wave: 0.55,
      wind: 1.9,
      angle: 0.14,
      sun: [-0.59, 0.36, 0.8],
      clouds: 0.84,
      fog: 0.019,
      palette: ["c7dade", "8db7ce", "e8fafa", "edfbff", "1d4958", "70b3ba"],
    },
    storm: {
      name: "Гроза",
      wave: 1.75,
      wind: 16,
      angle: -1.07,
      sun: [-1, 0.42, 0.54],
      rain: 1,
      clouds: 1,
      fog: 0.011,
      storm: true,
      palette: ["8eaebb", "1e334e", "a0afc4", "93afd6", "071b38", "298387"],
    },
    snow: {
      name: "Снег",
      wave: 1.17,
      wind: 7,
      angle: 1.13,
      sun: [0.45, 0.42, -1],
      snow: 1,
      clouds: 0.78,
      fog: 0.009,
      palette: ["cef0ff", "7093c4", "fbfeff", "e4faff", "073567", "45c4ce"],
    },
    aurora: {
      name: "Полярная ночь",
      wave: 0.73,
      wind: 3,
      angle: -2.1,
      sun: [-0.62, 0.44, 1],
      clouds: 0.21,
      fog: 0.004,
      night: true,
      aurora: true,
      palette: ["16617a", "070733", "194266", "80dcff", "08092a", "035f7e"],
    },
    night: {
      name: "Ночь",
      wave: 0.91,
      wind: 4,
      angle: 0.61,
      sun: [0.52, 0.58, -1],
      clouds: 0.33,
      fog: 0.0045,
      night: true,
      palette: night,
    },
  };

  function color(hex) {
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  }
  for (const [key, preset] of Object.entries(presets)) {
    preset.id = key;
    preset.sun = normalize(preset.sun);
    preset.palette = preset.palette.map(color);
  }

  function at(id, seconds) {
    const p = presets[id] || presets.clear;
    const wind = p.wind * (0.92 + 0.12 * Math.sin(seconds * 0.52) + 0.085 * Math.cos(seconds * 1.07));
    const angle = p.angle + 0.17 * Math.sin(seconds * 0.19);
    const flashTime = (seconds + 3.1) % 12.7;
    // Low-frequency, soft flashes keep the course readable in storms.
    const lightning = p.storm ? Math.exp(-flashTime * 4.8) * 0.45 : 0;
    return {
      ...p,
      lightning,
      windX: Math.sin(angle) * wind,
      windZ: Math.cos(angle) * wind,
      wave: p.wave * (1 + 0.043 * Math.sin(seconds * 0.33)),
    };
  }

  const rotation = [
    "clear",
    "rain",
    "breeze",
    "fog",
    "night",
    "sunset",
    "wind",
    "snow",
    "storm",
    "heat",
    "aurora",
  ];
  function seasonal(track, season) {
    const i = rotation.indexOf(track.weather);
    return rotation[(i + (season - 1) * 3) % rotation.length];
  }

  // Shared wave spectrum: spatial frequencies, angular speed and amplitude.
  // The vertex shader is built from this table, so buoys and hulls follow its surface.
  const swell = [
    [0.217, 0.121, 1.52, 0.31],
    [-0.086, 0.337, -1.82, 0.212],
    [0.5, -0.226, 2.25, 0.115],
    [0.72, 0.39, -2.86, 0.062],
    [-0.56, 1.42, 3.8, 0.036],
    [1.73, 1.08, -4.39, 0.022],
  ];
  function height(x, z, t, wave) {
    let h = 0;
    for (const [kx, kz, speed, amplitude] of swell) {
      const s = Math.sin(kx * x + kz * z + speed * t);
      h += amplitude * (s + 0.19 * (s * s - 0.5));
    }
    return h * wave;
  }

  // Average the surface under the keel so that short ripples don't shake the rider.
  function waterline(b, t, wave) {
    const fx = Math.sin(b.yaw),
      fz = Math.cos(b.yaw);
    const sample = (along, across) =>
      height(b.x + fx * along - fz * across, b.z + fz * along + fx * across, t, wave);
    const front = sample(1.22, 0),
      rear = sample(-1.22, 0);
    const surface = mix(sample(0, 0), (front + rear) / 2, 0.54);
    const speed = Math.min(1, b.speed / 33);
    const lift = speed * 0.078 + 0.015 - b.impact * 0.07;
    const slope = Math.atan2(rear - front, 2.44);
    const along = (front - rear) / 2.44;
    const cross = (sample(0, 0.68) - sample(0, -0.68)) / 1.36;
    const bank = -Math.atan(cross);
    const pitch =
      b.jump > 0 ? -0.07 - 0.029 * b.jumpVelocity : slope * 0.76 - 0.051 * speed + 0.08 * b.impact;
    const blend = Math.min(1, (b.deck || 0) * 2.5);
    const free = Math.min(1, b.jump * 1.6);
    return {
      surface,
      along,
      cross,
      dx: along * fx - cross * fz,
      dz: along * fz + cross * fx,
      lift,
      y: surface + lift + b.jump + (b.deck || 0),
      pitch: mix(pitch, 0, blend) + (b.deckPitch || 0),
      roll: bank * 0.64 * (1 - blend) * (1 - free) + b.lean * 0.44,
    };
  }
  function pose(b, t, wave) {
    if (b.hullY == null) return waterline(b, t, wave);
    return { y: b.hullY, pitch: b.trim, roll: b.bank, surface: height(b.x, b.z, t, wave) };
  }
  return { presets, at, seasonal, swell, height, waterline, pose };
})();
