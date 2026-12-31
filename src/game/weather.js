"use strict";

SeaRace.weather = (() => {
  const { normalize, mix, clamp, random } = SeaRace.math;
  // The same conditions drive sky colour, swells, wind force, particles and engine audio.
  // Palettes are in display space, in horizon/zenith/cloud/sunlight/deep/shallow order.
  const day = ["94e4ff", "0654b5", "fffbf1", "fff1cd", "01376b", "00d4be"];
  const cloudy = ["7e9cad", "243d5b", "7889a1", "c1d7f0", "062944", "1e808e"];
  const night = ["28395d", "020421", "313d67", "8cb8fc", "030b22", "10547e"];
  const presets = {
    clear: {
      name: "Ясно",
      wave: 0.94,
      wind: 4,
      angle: 0.45,
      sun: [0.46, 0.245, 1],
      clouds: 0.22,
      fog: 0.0024,
      palette: day,
    },
    breeze: {
      name: "Бриз",
      wave: 1.22,
      wind: 8,
      angle: 1.12,
      sun: [-0.8, 0.73, 0.38],
      clouds: 0.52,
      fog: 0.0035,
      palette: ["9deaff", "0074bf", "fffdf9", "fff8e4", "054878", "0ce4cd"],
    },
    sunset: {
      name: "Закат",
      wave: 1.04,
      wind: 6,
      angle: -1,
      sun: [-0.36, 0.122, 1],
      clouds: 0.47,
      fog: 0.0056,
      palette: ["ff8c53", "3c347c", "ffa069", "ff9c42", "241d50", "597e9d"],
    },
    rain: {
      name: "Ливень",
      current: 1.72,
      wave: 1.62,
      wind: 13,
      angle: 2.6,
      sun: [0.52, 0.45, -1],
      rain: 0.96,
      clouds: 0.97,
      fog: 0.0115,
      palette: cloudy,
    },
    heat: {
      name: "Зной",
      heat: 1,
      wave: 0.73,
      wind: 3,
      angle: -0.8,
      sun: [0.11, 1, 0.52],
      clouds: 0.12,
      fog: 0.0076,
      palette: ["ffdb94", "177eb6", "fff5de", "ffd67d", "123853", "38c2a8"],
    },
    wind: {
      name: "Сильный ветер",
      current: 2.4,
      wave: 1.88,
      wind: 19,
      angle: 1.8,
      sun: [0.78, 0.45, 0.2],
      clouds: 0.74,
      fog: 0.007,
      palette: ["c2d5d4", "235484", "f8f5de", "ffd5ab", "073450", "37a696"],
    },
    fog: {
      name: "Туман",
      wave: 0.76,
      wind: 3.5,
      angle: 0.14,
      sun: [-0.59, 0.36, 0.8],
      clouds: 0.95,
      fog: 0.031,
      palette: ["c6d6d7", "859eaf", "e0eeef", "e3eff0", "153d50", "598e97"],
    },
    storm: {
      name: "Гроза",
      current: 3.18,
      wave: 2.12,
      wind: 22,
      angle: -1.07,
      sun: [-1, 0.42, 0.54],
      rain: 1,
      clouds: 1,
      fog: 0.0145,
      storm: true,
      palette: ["596f8a", "101b38", "53617a", "9ab0d4", "051832", "166576"],
    },
    snow: {
      name: "Снег",
      wave: 1.43,
      wind: 11,
      angle: 1.13,
      sun: [0.45, 0.42, -1],
      snow: 1,
      clouds: 0.88,
      fog: 0.0135,
      palette: ["d8edfc", "5077aa", "f0f7ff", "e1f4ff", "09274f", "39aec0"],
    },
    aurora: {
      name: "Полярная ночь",
      wave: 0.93,
      wind: 5,
      angle: -2.1,
      sun: [-0.62, 0.44, 1],
      clouds: 0.12,
      fog: 0.0032,
      night: true,
      aurora: true,
      palette: ["10516e", "030424", "12355b", "80e2ff", "06071f", "057371"],
    },
    night: {
      name: "Ночь",
      wave: 1.12,
      wind: 7,
      angle: 0.61,
      sun: [0.52, 0.58, -1],
      clouds: 0.21,
      fog: 0.0052,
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

  // One discharge per cell. Address it by time rather than scheduling timers:
  // a seek, a pause and a skipped frame all preserve the gap between light
  // and sound. A variable front can place its own peak inside the squall.
  function electrical(p, t, seed) {
    const storm = !!p.storm;
    const period = storm ? 6.4 : 9.2;
    const cell = Math.floor(t / period);
    const randomCell = random(seed ^ Math.imul(cell + 1, 0x65ab829d));
    const at = p.flashAt ?? cell * period + 1.15 + randomCell() * (storm ? 0.95 : 1.45);
    const age = t - at;
    const strike = randomCell();
    const delay = (storm ? 0.32 : 0.63) + 0.55 * randomCell();
    const peak = storm ? 0.5 : 0.38;
    // A single, broad pulse, followed by slow cloud illumination.
    const lightning = age < -0.26 || age > 1.05 ? 0
      : peak * Math.exp(age < 0 ? -((age / 0.1) ** 2) : -age * 5.2);
    const a = age - delay;
    let thunder = 0;
    if (a > 0 && a < 3.5) {
      const body = Math.exp(-1.3 * a) * (0.78 + 0.22 * Math.cos(13 * a));
      const echo = Math.exp(-(((a - 0.68) / 0.32) ** 2)) * 0.38
        + Math.exp(-(((a - 1.55) / 0.6) ** 2)) * 0.22;
      thunder = (storm ? 1 : 0.79) * clamp(a * 31) * (body + echo) * clamp((3.5 - a) * 2);
    }
    return { strike, lightning, thunder };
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
    const electric = p.rain ? electrical(p, t, seed) : null;
    return {
      ...p,
      lightning: electric?.lightning ?? 0,
      strike: electric?.strike ?? 0,
      thunder: electric?.thunder ?? 0,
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
