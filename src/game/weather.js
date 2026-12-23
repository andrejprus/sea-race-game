"use strict";

SeaRace.weather = (() => {
  const { normalize, mix, clamp, random } = SeaRace.math;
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
      sun: [0.46, 0.245, 1],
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
      current: 1.15,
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
      current: 1.95,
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
      current: 2.65,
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

  // Address each gust by race time. Seeking or dropping a render frame
  // must never advance a random stream shared with the physics solver.
  function at(id, seconds, seed) {
    return sample(presets[id] || presets.clear, seconds, seed);
  }
  function sample(p, seconds, seed = 7301) {
    const t = Math.max(0, seconds);
    const slot = Math.floor(t / 8);
    const rng = random(seed ^ Math.imul(slot + 1, 0x9e3779b1));
    const duration = 1.8 + 1.65 * rng();
    const start = 0.6 + (7 - duration) * rng();
    const age = clamp((t - slot * 8 - start) / duration);
    const pulse = 4 * age * (1 - age);
    const gust = pulse * pulse * (0.48 + 0.52 * rng());
    const swell = Math.sin(t * 0.23) * 0.65 + Math.sin(t * 0.41) * 0.35;
    const mean = p.angle + 0.26 * Math.sin(t * 0.19) + 0.12 * Math.sin(t * 0.37);
    const angle = mean + gust * (rng() - 0.5) * 0.78;
    const wind = p.wind * (0.94 + 0.12 * Math.sin(t * 0.52) + 0.065 * Math.cos(t * 1.07) + 0.52 * gust);
    // Sustained winds set up a slower surface stream. Ease it in after
    // the start so the grid stays moored throughout the countdown.
    const u = clamp(t / 7);
    const flow = (p.current || 0) * (1 + 0.19 * swell) * u * u * (3 - 2 * u);
    const shower = clamp(0.87 + 0.16 * swell + 0.16 * gust, 0, 1);
    const flashTime = (seconds + 3.1) % 12.7;
    // Low-frequency, soft flashes keep the course readable in storms.
    const lightning = p.flashAt != null
      ? 0.4 * Math.exp(-(((t - p.flashAt) / 0.18) ** 2))
      : p.storm ? Math.exp(-flashTime * 4.8) * 0.45 : 0;
    return {
      ...p,
      lightning,
      gust,
      windX: Math.sin(angle) * wind,
      windZ: Math.cos(angle) * wind,
      streamX: Math.sin(mean) * flow,
      streamZ: Math.cos(mean) * flow,
      rain: (p.rain || 0) * shower,
      fog: p.rain ? p.fog * (0.6 + 0.4 * shower) : p.fog,
      wave: p.wave * (1 + 0.13 * swell + 0.14 * gust),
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

  // Menus and legacy ghosts pass a numeric sea state. Live geometry
  // passes its race provider, including local packets and shallow zones.
  const scratch = {};
  function height(x,z,t,wave) {
    return SeaRace.water.defaultSample(x,z,t,wave,scratch).height;
  }

  // Average the surface under the keel so that short ripples don't shake the rider.
  function waterline(b, t, wave) {
    if (b.water?.ready) wave = b.water;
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
  function pose(b, t, wave, out = {}) {
    if (b.water?.ready) wave = b.water;
    if (b.hullY == null) return waterline(b, t, wave);
    const vibration = (b.motorShake || 0) * (b.drive?.hull_vibration ?? 0);
    out.y = b.hullY + vibration;
    out.pitch = b.trim;
    out.roll = b.bank;
    out.surface = height(b.x,b.z,t,wave);
    return out;
  }

  function sprayRise(b) {
    return b.sprayRise ?? clamp((b.acceleration || 0) / (b.drive?.acceleration_scale ?? 7));
  }

  // Sample the water at the two chines. A short wave that meets the bow
  // before the stern lifts the spray locally, even with a level rider.
  function contact(b, t, wave, previous, out = {}) {
    if (b.water?.ready) wave = b.water;
    const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
    const poseNow = pose(b, t, wave, out.pose);
    const spray = b.cornerSpray || 0;
    const slide = clamp(b.slip / 10, -1, 1);
    const patch = b.body ?? b.patch;
    const arm = patch?.arm ?? 1.04;
    const rail = patch?.rail ?? 0.5;
    const keel = patch?.keel ?? 0.19;
    // Same vertical projection as motion.afloat. Motor vibration only
    // moves the model and must not pump water out of a dry hull.
    const roll = Math.sin(poseNow.roll), upright = Math.cos(poseNow.roll);
    const pitch = upright * Math.sin(poseNow.pitch);
    const bottom = (b.hullY ?? poseNow.y) - keel * upright * Math.cos(poseNow.pitch);
    const radius = 1.13 * rail * upright;
    const levels = patch?.levels ?? b.waterLevels;
    const elapsed = previous ? t - previous.t : 0;
    function chine(side, last, result = {}) {
      // Reuse buoyancy samples, including the wake of nearby racers.
      const k = side < 0 ? 0 : 1;
      const x = b.x - fz * side * rail, z = b.z + fx * side * rail;
      const bow = levels?.[k] ?? height(x + fx * arm, z + fz * arm, t, wave);
      const stern = levels?.[k + 2] ?? height(x - fx * arm, z - fz * arm, t, wave);
      const base = side * rail * roll - bottom;
      const depth = 0.5 * (Math.max(0, bow + base + arm * pitch) +
        Math.max(0, stern + base - arm * pitch));
      const closing = elapsed > 0 && elapsed < 0.05 ? (depth - last.depth) / elapsed : 0;
      const impact = clamp(closing / 4, -0.5, 1);
      const wet = clamp(0.58 + depth * 3.8 + 0.31 * impact, 0.22, 1.42);
      // Crossflow is caught by the outer rail even when the rider banks
      // towards the inside. Keep that source separate from static immersion.
      const outward = Math.max(0, side * slide);
      const load = wet * (1 - 0.54 * Math.max(0, -side * slide)) + (0.94 + .38 * spray) * outward;
      result.bow = bow;
      result.stern = stern;
      result.depth = depth;
      result.load = load;
      return result;
    }
    const port = chine(-1, previous?.port, out.port);
    const starboard = chine(1, previous?.starboard, out.starboard);
    const speed = b.flowSpeed ?? b.speed;
    // A wave can leave the entire hull dry for a few ticks without a
    // jump event. Fade the sources through the last 2 cm of immersion.
    const wet = clamp((port.depth + starboard.depth) / 0.04);
    const flow = Math.max(0, speed - 1.6);
    const power = wet * (SeaRace.speed?.response(b, "water_spray_speed_curve", flow) ?? Math.min(1.3, flow / 25));
    const wake = SeaRace.speed?.response(b, "wake_intensity_curve", speed) ?? 1;
    const drive = b.fallen ? 0 : b.jetOutput ?? (b.jet ?? 1) * (1 - (b.bucket || 0));
    const rise = sprayRise(b);
    const plane = b.planing || 0;
    const braking = wet * (b.brakeSpray || 0);
    const surge = wet * drive * (.08 + .18 * rise + .36 * plane * (1 - plane));
    const direction = Math.hypot(b.vx, b.vz);
    out.t = t;
    out.x = b.x;
    out.z = b.z;
    out.fx = fx;
    out.fz = fz;
    out.arm = arm;
    out.radius = radius;
    out.port = port;
    out.starboard = starboard;
    out.slide = slide;
    out.drive = drive;
    out.wake = wake;
    out.braking = braking;
    out.vx = b.vx;
    out.vz = b.vz;
    out.pose = poseNow;
    out.tx = direction > .1 ? b.vx / direction : fx;
    out.tz = direction > .1 ? b.vz / direction : fz;
    out.power = power * (.56 + .23 * spray + .22 * (port.load + starboard.load)) +
      wet * (.33 * b.impact + .22 * (b.brakeBow || 0)) + surge + .28 * braking;
    return out;
  }
  return { presets, at, sample, seasonal, height, waterline, pose, sprayRise, contact };
})();
