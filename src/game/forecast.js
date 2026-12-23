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
  function compile(config) {
    const ids = config.mode === "knockout" && clean(config.forecast);
    if (!ids || !SeaRace.Knockout.intervals.includes(config.period)) return config.weather;
    const period = config.period;
    const duration = transitionTime(period);
    // Mean advection of the rain and the sky is the integral of each leg,
    // including the ramp between two winds. Precompute only five offsets.
    const winds = ids.map((id) => {
      const w = presets[id];
      return [w.wind * Math.sin(w.angle), w.wind * Math.cos(w.angle), w.wind];
    });
    const starts = [[0, 0, 0]];
    for (let i = 0; i < 4; i++) {
      const before = winds[Math.max(0, i - 1)];
      starts.push(winds[i].map((v, k) => starts[i][k] + v * period + (before[k] - v) * duration * 0.5));
    }
    return { ids: Object.freeze(ids), key: ids.join("/"), period, duration, winds, starts };
  }

  function blend(first, second, k) {
    const interpolate = (a, b) => a.map((v, i) => mix(v, b[i], k));
    const w = { ...(k < 0.5 ? first : second) };
    for (const field of [
      "windX",
      "windZ",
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
    ])
      w[field] = mix(Number(first[field] || 0), Number(second[field] || 0), k);
    w.palette = first.palette.map((color, i) => interpolate(color, second.palette[i]));
    w.sun = normalize(interpolate(first.sun, second.sun));
    return w;
  }

  function at(plan, seconds) {
    if (!plan?.ids) return SeaRace.weather.at(plan, seconds);
    const { ids, period, duration, starts, winds } = plan;
    const t = Math.max(0, seconds);
    const to = Math.min(4, Math.floor(t / period));
    const from = Math.max(0, to - 1);
    const age = t - to * period;
    const u = clamp(age / duration);
    const k = u * u * (3 - 2 * u);
    const a = ids[from],
      b = ids[to];
    const w =
      a === b || k === 1 || k === 0
        ? SeaRace.weather.at(k === 0 ? a : b, t)
        : blend(SeaRace.weather.at(a, t), SeaRace.weather.at(b, t), k);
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
  return { patterns, clean, compile, at, drift, duration: transitionTime };
})();
