"use strict";

SeaRace.profile = (() => {
  const TRACKS_PER_CUP = 4;
  const cups = ["Лагуны", "Горизонт", "Полярный круг", "Огни океана"];
  const points = [15, 12, 10, 8, 6, 4];
  const racers = ["Вы", "Maverick", "Coral", "Storm", "Reef", "Tide"];
  const rivals = ["#108aec", "#ff1f48", "#ffc30a", "#15ce86", "#9646ee"];
  const difficulties = { rookie: "Любитель", sport: "Спорт", pro: "Профи" };
  const { vehicles, validId, validOption, performanceKey, price } = SeaRace.fleet;
  const { setup, appearance } = SeaRace.customize;
  const prizePercent = (difficulty) => ({ rookie: 100, sport: 115, pro: 135 })[difficulty] || 100;
  const initialCredits = 4800;
  const maxCredits = 999999999;
  const { paints } = SeaRace.styleCatalog;

  const storageKey = "sea-stack-sprint.profile.v1";
  const defaultSettings = {
    language: "ru",
    difficulty: "sport",
    sound: true,
    music: false,
    quality: "auto",
    camera: 0,
    reduced: false,
    autoOrbit: true,
    volume: 0.62,
    vehicle: 0,
    ghost: true,
    fps: false,
  };

  function encodeKey(config) {
    return [
      config.mode,
      config.index,
      Number(config.reverse),
      config.weather,
      config.laps,
      config.difficulty,
      config.vehicle,
      performanceKey(config.tuning),
    ].join(".");
  }

  function orderValid(order) {
    return (
      Array.isArray(order) &&
      order.length === 6 &&
      order.every((id) => Number.isInteger(id) && id >= 0 && id < 6) &&
      new Set(order).size === 6
    );
  }

  // Points decide the classification. Equal scores are broken by wins,
  // then second places and so on, then the most recent finishing order.
  function standings(results) {
    const rows = racers.map((name, id) => ({
      id,
      name,
      score: 0,
      places: [0, 0, 0, 0, 0, 0],
      last: id,
    }));
    for (const result of results) {
      result.order.forEach((id, rank) => {
        rows[id].score += points[rank];
        rows[id].places[rank]++;
        rows[id].last = rank;
      });
    }
    return rows.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      for (let i = 0; i < 6; i++) if (b.places[i] !== a.places[i]) return b.places[i] - a.places[i];
      return a.last - b.last;
    });
  }

  const getPlace = (rows) => rows.findIndex((r) => r.id === 0) + 1;
  const ordinal = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
  function clean(raw) {
    const s = raw?.settings || {};
    const settings = { ...defaultSettings };
    if (SeaRace.i18n.valid(s.language)) settings.language = s.language;
    for (const key of ["sound", "music", "reduced", "autoOrbit", "ghost", "fps"]) {
      if (typeof s[key] === "boolean") settings[key] = s[key];
    }
    if (typeof s.difficulty === "string" && Object.hasOwn(difficulties, s.difficulty))
      settings.difficulty = s.difficulty;
    if (["auto", "low", "medium", "high", "ultra"].includes(s.quality)) settings.quality = s.quality;
    if (ordinal(s.camera, 3)) settings.camera = s.camera;

    if (Number.isFinite(s.volume) && s.volume >= 0 && s.volume <= 1) settings.volume = s.volume;
    const season = Number.isSafeInteger(raw?.season) && raw.season > 0 ? raw.season : 1;
    const results = [];
    for (const result of Array.isArray(raw?.results) ? raw.results : []) {
      if (
        results.length >= SeaRace.tracks.length ||
        !orderValid(result?.order) ||
        !(result.time > 0 && Number.isFinite(result.time))
      )
        break;
      results.push({ time: result.time, order: result.order });
    }
    const garage = { 0: setup(0, raw?.garage?.[0]) };
    for (const { id } of vehicles.slice(1)) {
      if (raw?.garage?.[id] && typeof raw.garage[id] === "object")
        garage[id] = setup(id, raw.garage[id]);
    }
    if (validId(s.vehicle) && garage[s.vehicle]) settings.vehicle = s.vehicle;
    const credits = ordinal(raw?.credits, maxCredits + 1) ? raw.credits : initialCredits;
    const records = Object.create(null);
    for (const [key, value] of Object.entries(raw?.records || {})) {
      if (Number.isFinite(value) && value > 0 && value < 86400) records[key] = value;
    }
    const stats = {
      races: 0,
      wins: 0,
      podiums: 0,
      cups: 0,
      championships: 0,
      meters: 0,
      drift: 0,
      jumps: 0,
      topSpeed: 0,
    };
    for (const name of Object.keys(stats)) {
      const value = raw?.stats?.[name];
      if (Number.isFinite(value) && value >= 0) stats[name] = value;
    }
    const last = raw?.event;
    const index = ordinal(last?.index, SeaRace.tracks.length) ? last.index : 0;
    const event = {
      index,
      laps: [1, 2, 3, 4, 5, 7].includes(last?.laps) ? last.laps : 3,
      reverse: last?.reverse === true,
      weather:
        typeof last?.weather === "string" && Object.hasOwn(SeaRace.weather.presets, last.weather)
          ? last.weather
          : SeaRace.tracks[index].weather,
    };
    const knockout = SeaRace.knockoutCup.clean(raw?.knockout);
    // Entitlement follows track results, never a separate, stale unlock flag.
    if (!SeaRace.knockoutCup.champion(knockout)) {
      for (const model of Object.values(garage)) {
        for (const look of [model.look, ...model.styles]) {
          if (look) look.decals = look.decals.filter((layer) => layer.type !== "champion");
        }
      }
    }
    const medals = SeaRace.challenges.clean(raw?.medals);
    const ownedStyles = [
      ...new Set(
        Array.isArray(raw?.ownedStyles)
          ? raw.ownedStyles.filter((id) => ordinal(id, paints.length))
          : [],
      ),
    ];
    if (raw?.garage && !Object.hasOwn(raw, "ownedStyles")) {
      // Saves made before pricing keep their installed or stored presets.
      for (const [key, model] of Object.entries(garage)) {
        for (const look of [model.look, ...model.styles]) {
          if (!look) continue;
          const i = SeaRace.styleCatalog.identify(+key, look);
          if (i !== null && i < 10 && !ownedStyles.includes(i)) ownedStyles.push(i);
        }
      }
    }
    return {
      season,
      results,
      stats,
      settings,
      records,
      garage,
      builds: SeaRace.builds.clean(raw?.builds),
      credits,
      event,
      knockout,
      medals,
      ownedStyles,
      wardrobe: SeaRace.wardrobe.clean(raw?.wardrobe),
    };
  }

  class Profile {
    constructor(storage) {
      this.storage = storage;
      this.persistent = !!storage;
      let raw;
      try {
        raw = JSON.parse(storage?.getItem(storageKey) || "null");
      } catch {
        this.persistent = false;
      }
      this.data = clean(raw);
      this.recent = new WeakSet();
    }
    get settings() {
      return this.data.settings;
    }
    get completed() {
      return this.data.results.length === SeaRace.tracks.length;
    }
    get unlockedStages() {
      return (this.data.season - 1) * SeaRace.tracks.length + this.data.results.length;
    }
    get currentCup() {
      return Math.floor(Math.min(this.data.results.length, SeaRace.tracks.length - 1) / TRACKS_PER_CUP);
    }
    get scores() {
      return standings(this.data.results);
    }
    cupScores(index = this.currentCup) {
      return standings(this.data.results.slice(index * TRACKS_PER_CUP, (index + 1) * TRACKS_PER_CUP));
    }
    save() {
      if (!this.storage) return false;
      try {
        this.storage.setItem(storageKey, JSON.stringify(this.data));
        this.persistent = true;
      } catch {
        this.persistent = false;
      }
      return this.persistent;
    }
    set(key, value) {
      if (!Object.hasOwn(defaultSettings, key) || typeof value !== typeof defaultSettings[key])
        return false;
      if (key === "vehicle" && (!validId(value) || !this.data.garage[value])) return false;
      if (key === "language" && !SeaRace.i18n.valid(value)) return false;
      if (key === "difficulty" && !Object.hasOwn(difficulties, value)) return false;
      if (key === "quality" && !["auto", "low", "medium", "high", "ultra"].includes(value))
        return false;
      if (key === "volume" && !(value >= 0 && value <= 1)) return false;
      if (key === "camera" && !ordinal(value, 3)) return false;
      this.settings[key] = value;
      this.save();
    }
    get current() {
      return this.data.garage[this.settings.vehicle];
    }
    get champion() {
      return SeaRace.knockoutCup.champion(this.data.knockout);
    }
    canUseLook(look) {
      return this.champion || !look.decals.some((layer) => layer.type === "champion");
    }
    knockoutPrize(config, place) {
      return SeaRace.knockoutCup.prize(
        this.data.knockout,
        config,
        place,
        prizePercent(config.difficulty),
        maxCredits - this.balance,
      );
    }
    get balance() {
      return this.data.credits;
    }
    // Previewing never calls these commands. A second click on an owned model
    // or part just selects it. Funds and equipment commit in one storage write.
    select(id) {
      if (!validId(id)) return false;
      if (!this.data.garage[id]) {
        if (this.balance < vehicles[id].price) return false;
        this.data.garage[id] = setup(id);
        this.data.credits -= vehicles[id].price;
      }
      this.settings.vehicle = id;
      this.save();
      return true;
    }
    quote(key, level) {
      if (!validOption(key, level)) return Infinity;
      return this.current.owned[key].includes(level) ? 0 : price(this.settings.vehicle, key, level);
    }
    equip(key, level) {
      const cost = this.quote(key, level);
      if (this.balance < cost) return false;
      if (cost) this.current.owned[key].push(level);
      this.data.credits -= cost;
      this.current.tuning[key] = level;
      this.save();
      return true;
    }
    gearPrice(key, item) {
      const { valid, catalog } = SeaRace.wardrobe;
      if (!valid(key, item)) return Infinity;
      return this.data.wardrobe.owned[key].includes(item) ? 0 : catalog[key].prices[item];
    }
    helmetFor(id = this.data.wardrobe.equipped.helmet) {
      return { ...(this.data.wardrobe.heads[id] || SeaRace.wardrobe.factory(id)) };
    }
    quoteHelmet(id, fit) {
      const { valid, validFit, upgrades } = SeaRace.wardrobe;
      if (!valid("helmet", id) || !validFit(fit)) return Infinity;
      const owned = this.helmetFor(id).unlocked;
      const upgrade = Math.max(0, upgrades[fit.level].cost - upgrades[owned].cost);
      const glass = fit.position === "none" ? 0 : this.gearPrice("visor", fit.optic);
      return this.gearPrice("helmet", id) + upgrade + glass;
    }
    wearHelmet(id, fit) {
      const cost = this.quoteHelmet(id, fit);
      if (!Number.isFinite(cost) || cost > this.balance) return false;
      const { heads, owned, equipped } = this.data.wardrobe;
      const current = this.helmetFor(id);
      // Removed optics never incur a charge or unlock an unpaid lens.
      const optic = fit.position === "none" ? current.optic : fit.optic;
      if (!owned.helmet.includes(id)) owned.helmet.push(id);
      if (!owned.visor.includes(optic)) owned.visor.push(optic);
      heads[id] = {
        type: fit.type,
        position: fit.position,
        flip: fit.flip,
        level: fit.level,
        optic,
        unlocked: Math.max(current.unlocked, fit.level),
      };
      equipped.helmet = id;
      equipped.visor = optic;
      this.data.credits -= cost;
      this.save();
      return true;
    }
    wear(key, item) {
      if (!SeaRace.wardrobe.valid(key, item)) return false;
      const id = this.data.wardrobe.equipped.helmet;
      if (key === "helmet") return this.wearHelmet(item, this.helmetFor(item));
      if (key === "visor")
        return this.wearHelmet(id, { ...this.helmetFor(id), position: "down", optic: item });
      return this.fitGear({ ...this.data.wardrobe.equipped, [key]: item }, false);
    }
    gearTotal(gear) {
      return Object.keys(SeaRace.wardrobe.catalog).reduce(
        (sum, key) =>
          sum + this.gearPrice(key, key === "boots" && gear?.boots === undefined ? 0 : gear?.[key]),
        0,
      );
    }
    fitGear(gear, outfit = true) {
      // Check the whole selection before changing either ownership or funds.
      // Switching a complete outfit commits once, even on limited storage.
      const price = this.gearTotal(gear);
      if (!Number.isFinite(price) || this.balance < price) return false;
      const { owned, equipped } = this.data.wardrobe;
      for (const key of Object.keys(SeaRace.wardrobe.catalog)) {
        const id = gear[key] ?? 0;
        if (!owned[key].includes(id)) owned[key].push(id);
        equipped[key] = id;
      }
      if (outfit) {
        this.data.wardrobe.heads[gear.helmet] = this.outfitHelmet(gear);
      }
      this.data.credits -= price;
      this.save();
      return true;
    }
    outfitHelmet(gear) {
      const prev = this.helmetFor(gear.helmet);
      // A coordinated outfit specifies shell type and lens, never discards
      // upgrades purchased for that shell.
      return {
        ...SeaRace.wardrobe.factory(gear.helmet, gear.visor),
        unlocked: prev.unlocked,
        level: prev.level,
      };
    }
    stylePrice(id) {
      if (!ordinal(id, paints.length)) return Infinity;
      if (this.data.ownedStyles.includes(id)) return 0;
      const { price, stages } = paints[id];
      return stages && this.unlockedStages >= stages ? Math.round(price * 0.8) : price;
    }
    paint(look, id = null) {
      const price = id === null ? 0 : this.stylePrice(id);
      if (!look || !Number.isFinite(price) || price > this.balance) return false;
      const final = appearance(this.settings.vehicle, look);
      if (!this.canUseLook(final)) return false;
      if (price > 0) {
        this.data.ownedStyles.push(id);
        this.data.credits -= price;
      }
      this.current.look = final;
      this.save();
      return true;
    }
    storeStyle(slot, look) {
      if (!ordinal(slot, 3)) return false;
      const final = appearance(this.settings.vehicle, look);
      if (!this.canUseLook(final)) return false;
      this.current.styles[slot] = final;
      this.save();
      return true;
    }
    configure(config) {
      return {
        ...config,
        vehicle: this.settings.vehicle,
        difficulty: this.settings.difficulty,
        gear: { ...this.data.wardrobe.equipped },
        helmetFit: this.helmetFor(),
        tuning: { ...this.current.tuning },
        look: appearance(this.settings.vehicle, this.current.look),
      };
    }
    stage(index = this.data.results.length) {
      const track = SeaRace.tracks[index];
      if (!track) return null;
      const { season } = this.data;
      return this.configure({
        mode: "career",
        season,
        index,
        laps: 3,
        reverse: season % 2 === 0,
        weather: SeaRace.weather.seasonal(track, season),
      });
    }
    nextSeason() {
      if (!this.completed) return false;
      this.data.season++;
      this.data.results = [];
      this.save();
      return true;
    }
    record(config) {
      return this.data.records[encodeKey(config)] || null;
    }

    finish(config, race, performance = {}) {
      if (!race.finished || this.recent.has(race) || config.mode === "demo") return null;
      const career = config.mode === "career",
        trial = config.mode === "trial",
        knockout = config.mode === "knockout";
      if (
        career &&
        (config.season !== this.data.season ||
          config.index !== this.data.results.length ||
          this.completed)
      )
        return null;
      const order = race.order().map((b) => b.id);
      if (trial ? order.length !== 1 || order[0] !== 0 : !orderValid(order)) return null;
      if (!Number.isFinite(race.time) || race.time <= 0) return null;
      if (knockout ? !SeaRace.knockoutCup.valid(config, race, order) : race.knockout) return null;
      this.recent.add(race);
      const { stats, results, records } = this.data;
      const place = order.indexOf(0) + 1;
      const previous = knockout ? null : this.record(config);
      const best = !knockout && (!previous || race.time < previous);
      if (best) records[encodeKey(config)] = race.time;
      stats.races++;
      if (!trial) {
        stats.wins += Number(place === 1);
        stats.podiums += Number(place <= 3);
      }
      stats.meters += performance.meters || 0;
      stats.jumps += performance.jumps || 0;
      stats.drift += performance.drift || 0;
      stats.topSpeed = Math.max(stats.topSpeed, performance.topSpeed || 0);
      const result = {
        place,
        order,
        previous,
        best,
        time: race.time,
        points: career ? points[place - 1] : 0,
      };
      if (career) {
        results.push({ time: race.time, order });
        const cupIndex = Math.floor(config.index / TRACKS_PER_CUP);
        result.cupFinished = results.length % TRACKS_PER_CUP === 0;
        result.cupPlace = getPlace(this.cupScores(cupIndex));
        if (result.cupFinished && result.cupPlace === 1) stats.cups++;
        result.seasonFinished = this.completed;
        result.totalPlace = getPlace(this.scores);
        if (this.completed && result.totalPlace === 1) stats.championships++;
        result.unlock = paints.find((c) => c.stages === this.unlockedStages);
        if (result.unlock && this.data.ownedStyles.includes(paints.indexOf(result.unlock)))
          result.rebate = Math.round(result.unlock.price * 0.2);
      }
      if (knockout) {
        const payment = this.knockoutPrize(config, place);
        SeaRace.knockoutCup.award(this.data.knockout, config.index, result, payment);
      } else {
        const factor = prizePercent(config.difficulty) / 100;
        const prize = trial ? 520 : 660 + points[place - 1] * 94;
        const bonus = career ? (result.cupFinished ? 2600 : 900) : 0;
        result.earned = trial
          ? []
          : SeaRace.challenges.earned(config.index, performance, place, this.data.medals);
        this.data.medals.push(...result.earned.map((g) => g.id));
        result.skillReward = result.earned.reduce((sum, g) => sum + g.reward, 0);
        result.reward =
          Math.round(((prize * Math.sqrt(config.laps) + bonus) * factor) / 10) * 10 +
          result.skillReward +
          (result.rebate || 0);
      }
      this.data.credits = Math.min(maxCredits, this.balance + result.reward);
      this.save();
      return result;
    }
  }
  return {
    Profile,
    encodeKey,
    standings,
    cups,
    points,
    racers,
    rivals,
    difficulties,
    vehicles,
    paints,
    TRACKS_PER_CUP,
  };
})();
