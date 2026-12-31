"use strict";

SeaRace.forecast = (() => {
  const { mix, clamp, normalize } = SeaRace.math;
  const { presets } = SeaRace.weather;
  const patterns = [
    { name: "Шквал", icon: "storm", ids: ["breeze", "wind", "rain", "storm", "sunset"] },
    { name: "К закату", icon: "sunset", ids: ["heat", "clear", "breeze", "sunset", "night"] },
    { name: "На север", icon: "aurora", ids: ["wind", "fog", "snow", "night", "aurora"] },
    { name: "После грозы", icon: "clear", ids: ["storm", "rain", "fog", "breeze", "clear"] },
  ];
  const valid = (value) => typeof value === "string" && Object.hasOwn(presets, value);
  function clean(value) {
    if (!Array.isArray(value) || value.length !== 5) return;
    for (let i = 0; i < 5; i++) if (!valid(value[i])) return;
    return value.slice();
  }
  const transitionTime = (period) => Math.min(12, period * 0.4);
  const variable = (config) => config.variableWeather === true &&
    ["single", "trial", "career"].includes(config.mode);

  // Draw the whole forecast once. All racers, render frames and seeks
  // then sample the same timeline independently of the frame rate.
  function cycle(config, length) {
    const distance = (length ?? SeaRace.lapLength(config.index, config.difficulty)) * config.laps;
    const seed = config.mode === "trial"
      ? 7301 + config.index * 2 + Number(!!config.reverse)
      : config.weatherSeed ?? config.water?.wave_seed;
    const rng = SeaRace.math.random(Math.imul(seed, 0x9e3779b1));
    const range = (low, high) => mix(low, high, rng());
    // Budget for a fast rider, leaving time to settle on the home stretch.
    const count = Math.max(1, Math.round(distance / 2300));
    const span = distance / (count === 1 ? 26 : 30 * count);
    const calm = { ...presets.clear, wind: 2, wave: 0.55, clouds: 0.24 };
    const states = [calm], times = [0], durations = [0];
    for (let i = 0; i < count; i++) {
      const start = i * span;
      const rain = start + span * range(0.11, 0.18);
      const storm = start + span * range(0.34, 0.4);
      const end = start + span * range(0.57, 0.66);
      const rise = span * range(0.1, 0.14);
      times.push(rain, storm, end);
      durations.push(span * range(0.1, 0.14), rise, span * range(0.14, 0.185));
      // Keep the sun in place behind the clouds. Wind veers as the front passes.
      states.push(
        { ...presets.rain, sun: calm.sun, angle: range(-0.5, -0.15),
          wind: range(11.5, 14), rain: range(0.9, 0.98), wave: range(1.52, 1.71) },
        { ...presets.storm, sun: calm.sun, angle: range(-1.35, -0.8),
          wind: range(19.5, 23), wave: range(2, 2.28), current: range(2.95, 3.28),
          flashAt: range(storm + rise, end) },
        calm,
      );
    }
    return { ...timeline(states, times, durations), variable: true, seed };
  }

  function compile(config, length) {
    if (variable(config)) return cycle(config, length);
    // The free-race wave seed is retained on restart and in the replay.
    // Time trials and comparisons share the same weather on every run.
    if (config.mode === "single" && Number.isInteger(config.water?.wave_seed))
      return { id: config.weather, seed: config.water.wave_seed };
    const ids = config.mode === "knockout" && clean(config.forecast);
    if (!ids || (!(config.waveLab && config.period===8) && !SeaRace.Knockout.intervals.includes(config.period))) return config.weather;
    const period = config.period;
    const duration = transitionTime(period);
    const states = ids.map((id) => presets[id]);
    return { ...timeline(states, ids.map((_, i) => period * i), ids.map(() => duration)), period, duration };
  }

  function timeline(states, times, durations) {
    const ids = Object.freeze(states.map((state) => state.id));
    // Integrate mean advection through each ramp and the steady weather
    // that follows it, so rain and clouds never reset at a boundary.
    const winds = states.map((w) => [w.wind * Math.sin(w.angle), w.wind * Math.cos(w.angle), w.wind]);
    const starts = [[0, 0, 0]];
    for (let i = 0; i + 1 < states.length; i++) {
      const before = winds[Math.max(0, i - 1)];
      const dt = times[i + 1] - times[i];
      starts.push(winds[i].map((v, k) => starts[i][k] + v * dt + (before[k] - v) * durations[i] * 0.5));
    }
    return { ids, key: ids.join("/"), states, times, durations, winds, starts };
  }

  function blend(first, second, k) {
    const interpolate = (a, b) => a.map((v, i) => mix(v, b[i], k));
    const w = { ...(k < 0.5 ? first : second) };
    for (const field of [
      "windX",
      "windZ",
      "gust",
      "current",
      "streamX",
      "streamZ",
      "wind",
      "wave",
      "fog",
      "clouds",
      "rain",
      "snow",
      "night",
      "aurora",
      "storm",
      "lightning",
      "thunder",
      "heat",
    ])
      w[field] = mix(Number(first[field] || 0), Number(second[field] || 0), k);
    // Keep the bolt rooted to the dominant cell during a crossfade.
    w.strike = first.lightning * (1 - k) > second.lightning * k ? first.strike : second.strike;
    w.palette = first.palette.map((color, i) => interpolate(color, second.palette[i]));
    w.sun = normalize(interpolate(first.sun, second.sun));
    return w;
  }

  function at(plan, seconds) {
    if (!plan?.ids) return SeaRace.weather.at(plan?.id ?? plan, seconds, plan?.seed);
    const { states, times, durations, starts, winds, seed } = plan;
    const t = Math.max(0, seconds);
    let to = 0;
    while (to + 1 < times.length && t >= times[to + 1]) to++;
    const from = Math.max(0, to - 1);
    const age = t - times[to];
    const duration = durations[to];
    const u = duration ? clamp(age / duration) : 1;
    const k = u * u * (3 - 2 * u);
    const a = states[from],
      b = states[to];
    const w =
      a === b || k === 1 || k === 0
        ? SeaRace.weather.sample(k === 0 ? a : b, t, seed)
        : blend(SeaRace.weather.sample(a, t, seed), SeaRace.weather.sample(b, t, seed), k);
    // Integral of smoothstep is u³ − u⁴/2. Once a transition has passed,
    // each additional second contributes the new mean velocity.
    const elapsed = duration * u * u * u * (1 - u * 0.5) + Math.max(0, age - duration);
    const distance = (i) =>
      starts[to][i] + winds[from][i] * age + (winds[to][i] - winds[from][i]) * elapsed;
    const meanX = mix(winds[from][0], winds[to][0], k);
    const meanZ = mix(winds[from][1], winds[to][1], k);
    if (k > 0 && k < 1 && a !== b) w.angle = Math.atan2(meanX, meanZ);
    w.front = {
      plan,
      from,
      to,
      k,
      t,
      meanX,
      meanZ,
      x: distance(0),
      z: distance(1),
      length: distance(2),
    };
    return w;
  }

  // Rendering includes the countdown. Drift during that time at the initial
  // velocity; thereafter use the same path for a live frame and for a seek.
  function drift(w, t) {
    const f = w.front;
    if (!f) return null;
    const first = f.plan.winds[0];
    const before = clamp(t - f.t, 0, 3);
    return [f.x + before * first[0], f.z + before * first[1], f.length + before * first[2]];
  }
  // Use mean displacement for cloud and ripple textures. Multiplying
  // instantaneous gust velocity by a whole lap would jump the texture.
  function transport(w, t) {
    if (w.front) return drift(w, t);
    const distance = w.wind * t;
    return [distance * Math.sin(w.angle), distance * Math.cos(w.angle), distance];
  }
  return { patterns, clean, variable, compile, at, drift, transport, duration: transitionTime };
})();
