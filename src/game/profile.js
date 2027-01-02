"use strict";

SeaRace.profile = (() => {
  const { calendar } = SeaRace;
  const cups = calendar.map((entry) => entry.name);
  const points = [15, 12, 10, 8, 6, 4];
  const racers = ["Вы", "Maverick", "Coral", "Storm", "Reef", "Tide"];
  const rivals = ["#108aec", "#ff1f48", "#ffc30a", "#15ce86", "#9646ee"];
  const difficulties = SeaRace.difficulty.names;
  const { vehicles, validId, validOption, performanceKey, price } = SeaRace.fleet;
  const { setup, appearance } = SeaRace.customize;
  const prizePercent = (difficulty) => SeaRace.difficulty.get(difficulty).prizePercent;
  const initialCredits = 4800;
  const maxCredits = 999999999;
  const { paints } = SeaRace.styleCatalog;

  const storageKey = "sea-stack-sprint.profile.v1";
  const saveFormat = 2;
  const temporaryNotice = "Сохранение пока не читается. Временный режим: изменения не записываются.";
  const otherInstruments = ["waveDebug", "balanceDebug", "speedDebug", "inertiaDebug", "brakingDebug", "accelerationDebug"];
  const defaultSettings = {
    ...SeaRace.steering.settings,
    ...SeaRace.cameraSettings.defaults,
    language: "ru",
    difficulty: SeaRace.difficulty.get().id,
    careerCycle: true,
    sound: true,
    music: false,
    quality: "auto",
    waveDetail: "auto",
    fpsLimit: 0,
    camera: 0,
    reduced: false,
    autoOrbit: true,
    volume: 0.62,
    motorVolume: .88,
    waterVolume: .78,
    fxVolume: .93,
    musicVolume: .48,
    vehicle: 0,
    ghost: true,
    fps: false,
    riderMass: SeaRace.mass.defaults.rider_mass_kg,
    physicsDebug: false,
    speedDebug: false,
    waveDebug: false,
    waveMask: 0b11110000100101101,
    waveShake: 100,
    dynamicResolution: true,
    lensDrops: true,
    sprayDensity: 100,
    ...Object.fromEntries(SeaRace.pacing.lightKeys.map(key => [key, "auto"])),
    motionBlur: 0,
    turboBlur: 85,
    mph: false,
    inertiaDebug: false,
    brakingDebug: false,
    accelerationDebug: false,
    stabilization: "balanced",
    balanceDebug: false,
    balanceMask: (1 << 18) - 1,
  };

  function encodeKey(config) {
    const key = [
      config.mode,
      config.index,
      Number(config.reverse),
      SeaRace.forecast.variable(config) ? "dynamic" : config.weather,
      config.laps,
      SeaRace.difficulty.recordId(config.difficulty),
      config.vehicle,
      performanceKey(config.tuning),
    ].join(".");
    const version=config.layoutVersion??SeaRace.plans?.layoutVersion??1;
    if (version===1 || config.mode==="demo") return key;
    const physics=config.physicsVersion??SeaRace.plans.physicsVersion;
    return key+".L"+version+"P"+physics+(config.sprint?"S":"C");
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
    for (const key in SeaRace.cameraSettings.defaults)
      if (SeaRace.cameraSettings.valid(key, s[key])) settings[key] = s[key];
    for(const key in SeaRace.steering.settings) if(SeaRace.steering.valid(key,s[key])) settings[key]=s[key];
    if (SeaRace.i18n.valid(s.language)) settings.language = s.language;
    for (const key of ["careerCycle", "sound", "music", "reduced", "autoOrbit", "ghost", "fps", "inertiaDebug", "brakingDebug", "accelerationDebug", "physicsDebug"]) {
      if (typeof s[key] === "boolean") settings[key] = s[key];
    }
    settings.difficulty = SeaRace.difficulty.get(s.difficulty).id;
    for (const key of ["quality", "waveDetail"])
      if (SeaRace.pacing.presets.includes(s[key])) settings[key] = s[key];
    for (const key of SeaRace.pacing.lightKeys)
      if (SeaRace.pacing.lightModes.includes(s[key])) settings[key] = s[key];
    if (SeaRace.pacing.frameRates.includes(s.fpsLimit)) settings.fpsLimit = s.fpsLimit;
    if (SeaRace.mass.selectable(s.riderMass)) settings.riderMass = s.riderMass;
    if (typeof s.stabilization === "string" && Object.hasOwn(SeaRace.balanceControl.profiles, s.stabilization))
      settings.stabilization = s.stabilization;
    if (typeof s.balanceDebug === "boolean") settings.balanceDebug = s.balanceDebug;
    if (ordinal(s.balanceMask, 1 << 18)) settings.balanceMask = s.balanceMask;
    for (const key of ["speedDebug", "mph", "dynamicResolution", "lensDrops"]) if (typeof s[key] === "boolean") settings[key] = s[key];
    if (settings.physicsDebug) for (const key of otherInstruments) settings[key] = false;
    if (settings.accelerationDebug) {
      for (const key of otherInstruments) if (key !== "accelerationDebug") settings[key] = false;
      settings.cornerDebug = false;
    }
    if (ordinal(s.sprayDensity,101)) settings.sprayDensity=s.sprayDensity;
    if (ordinal(s.waveShake,101)) settings.waveShake=s.waveShake;
    if (ordinal(s.waveMask,1<<17)) settings.waveMask=s.waveMask;
    if (s.waveDebug===true) {
      for (const key in settings) if (key.endsWith("Debug")) settings[key]=key==="waveDebug";
    }
    if (ordinal(s.motionBlur, 101)) settings.motionBlur = s.motionBlur;
    if (ordinal(s.turboBlur, 101)) settings.turboBlur = s.turboBlur;
    if (ordinal(s.camera, 3)) settings.camera = s.camera;

    for (const key of ["volume","motorVolume","waterVolume","fxVolume","musicVolume"])
      if (Number.isFinite(s[key]) && s[key] >= 0 && s[key] <= 1) settings[key] = s[key];
    const season = Number.isSafeInteger(raw?.season) && raw.season > 0 ? raw.season : 1;
    const results = [];
    for (const result of Array.isArray(raw?.results) ? raw.results : []) {
      if (
        results.length >= SeaRace.tracks.length ||
        !orderValid(result?.order) ||
        !(Number.isFinite(result.time) && result.time > 0)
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
    const speedRecords = {};
    for (const { id } of vehicles) {
      const kmh = raw?.speedRecords?.[id];
      if (Number.isFinite(kmh) && kmh > 0 && kmh <= SeaRace.propulsion.defaults.emergency_velocity_limit * 3.6)
        speedRecords[id] = kmh;
    }
    const last = raw?.event;
    const index = ordinal(last?.index, SeaRace.tracks.length) ? last.index : 0;
    const event = {
      index,
      laps: [1, 2, 3, 4, 5, 7].includes(last?.laps) ? last.laps : 3,
      reverse: last?.reverse === true,
      sprint: last?.sprint === true && !!SeaRace.venues?.get(SeaRace.tracks[index].id)?.sprint,
      variableWeather: last?.variableWeather !== false,
      weather:
        typeof last?.weather === "string" && Object.hasOwn(SeaRace.weather.presets, last.weather)
          ? last.weather
          : SeaRace.tracks[index].weather,
    };
    const knockout = SeaRace.knockoutCup.clean(raw?.knockout);
    // A season won in the original game can continue at stage 17. Keep
    // the title already counted in statistics, even after another reload.
    const titleCredited = results.length >= 16 && stats.championships > 0 &&
      (raw?.titleCredited === true ||
        (raw?.knockout?.best?.length === 16 && results.length === 16 && getPlace(standings(results)) === 1));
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
      format:saveFormat,
      discoveries:Object.fromEntries(SeaRace.tracks.filter(t=>raw?.discoveries?.[t.id]===true).map(t=>[t.id,true])),
      season,
      results,
      titleCredited,
      stats,
      speedRecords,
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

  // Update the objects in place. The menu, input, audio engine and a running
  // session keep references to the settings, the route and the garage.
  function adopt(target, source) {
    for (const key of Object.keys(target)) if (!Object.hasOwn(source, key)) delete target[key];
    for (const [key, value] of Object.entries(source)) {
      const old = target[key];
      if (value && old && typeof value === "object" && typeof old === "object" &&
          Array.isArray(value) === Array.isArray(old) && !Object.isFrozen(old))
        adopt(old, value);
      else target[key] = value;
    }
    if (Array.isArray(target)) target.length = source.length;
  }

  const copy = (value) => JSON.parse(JSON.stringify(value));

  class Profile {
    constructor(storage) {
      this.storage = storage;
      this.persistent = !!storage;
      // The text last read from or written to storage. Undefined until a read
      // succeeds: a failed read says nothing about what has been saved.
      this.stored = undefined;
      // The last read failed. Nothing is written until one succeeds.
      this.temporary = false;
      // Changes not yet written, kept to repeat on a newer save.
      this.pending = [];
      this.replaying = false;
      this.data = clean(null);
      this.recent = new WeakSet();
      this.sync();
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
      return SeaRace.tracks[Math.min(this.data.results.length, SeaRace.tracks.length - 1)].cup;
    }
    get scores() {
      return standings(this.data.results);
    }
    cupScores(index = this.currentCup) {
      const { start, end } = calendar[index];
      return standings(this.data.results.slice(start, end));
    }
    // Another tab may have saved since our last look. Every change starts here,
    // so it applies to the newest progress and save() cannot undo it. The
    // "storage" event alone is not enough, a game opened from disk may miss it.
    sync() {
      if (!this.storage || this.replaying) return false;
      const before = { ...this.settings };
      let text, raw;
      try {
        text = this.storage.getItem(storageKey);
        // A parse error or a save from a newer game is a failed read.
        // Keep the last known good text for detecting recovery and never
        // let the temporary lap overwrite its saved ghost.
        if (text !== null && text !== this.stored) {
          raw = JSON.parse(text);
          if (!raw || typeof raw !== "object" || Array.isArray(raw) ||
              (raw.format !== undefined &&
               (!Number.isInteger(raw.format) || raw.format < 1 || raw.format > saveFormat)))
            throw new Error("Unsupported profile");
        }
      } catch {
        const entered = !this.temporary;
        this.temporary = true;
        this.persistent = false;
        if (entered) this.changed?.(before, false);
        return false;
      }
      const recovered = this.temporary;
      if (recovered) {
        this.temporary = false;
        this.persistent = true;
      }
      // The first save ever read wins over a game played without it.
      if (this.stored === undefined && text !== null) this.pending = [];
      const adopted = text !== this.stored && this.load(text, raw);
      if (adopted && this.pending.length) this.replay();
      // Write what was kept in memory while the save could not be read. Only
      // a write that works shows that saving does again.
      else if (recovered) this.save();
      if (recovered || adopted) this.changed?.(before, adopted);
      return adopted;
    }
    load(text, raw) {
      const first = this.stored === undefined;
      this.stored = text;
      this.migrating = false;
      // No save yet. What is in memory becomes the first one.
      if (text === null) return false;
      this.migrating = raw.format !== saveFormat;
      const data = clean(raw);
      // Once loaded, each tab keeps the route it is showing.
      if (!first) {
        data.event = this.data.event;
        data.knockout.options = this.data.knockout.options;
      }
      adopt(this.data, data);
      return true;
    }
    // redo makes the change again if this write fails and another tab saves
    // before the next one succeeds. A later change with the same key replaces it.
    // written runs once such a delayed change does reach storage.
    save(redo, key, written) {
      if (!this.storage || this.replaying) return false;
      if (!this.temporary && this.write()) {
        const made = this.pending;
        this.pending = [];
        for (const change of made) change.written?.();
        return true;
      }
      if (redo) {
        if (key) this.pending = this.pending.filter((change) => change.key !== key);
        this.pending.push({ redo, key, written });
      }
      return false;
    }
    write() {
      if (this.temporary) return false;
      const before=this.stored;
      let wrote=false, text;
      try {
        text = JSON.stringify(this.data);
        if (this.migrating) {
          // A single Web Storage set is atomic. Keep only the old save text
          // in memory, and reserve the growth first without touching a ghost.
          const growth=text.length-before.length;
          if(growth>0) {
            const trial=storageKey+".space";
            if(this.storage.getItem(trial)!==null)return (this.persistent=false);
            this.storage.setItem(trial," ".repeat(growth));
            this.storage.removeItem(trial);
          }
        }
        // An event from another tab may still be queued. Check even on
        // direct saves, just before writing, after any quota probe.
        if (this.storage.getItem(storageKey) !== this.stored) return (this.persistent = false);
        this.storage.setItem(storageKey, text);
        wrote=true;
        if(this.migrating&&this.storage.getItem(storageKey)!==text) throw Error("save readback");
        this.stored = text;
        this.migrating=false;
        return (this.persistent = true);
      } catch {
        if(wrote&&this.migrating) {
          try {
            if (this.storage.getItem(storageKey) === text) this.storage.setItem(storageKey,before);
          }
          catch { this.temporary=true; }
        }
        return (this.persistent = false);
      }
    }
    discover(id) {
      if (!SeaRace.venues?.get(id)?.secret) return false;
      this.sync();
      if(this.data.discoveries[id])return false;
      this.data.discoveries[id]=true;
      return this.save(()=>this.discover(id),"discover."+id);
    }
    // Each change checks prices, ownership and stages again, so nothing is
    // paid or awarded twice.
    replay() {
      this.replaying = true;
      try {
        for (const { redo } of this.pending) redo();
      } finally {
        this.replaying = false;
      }
      this.save();
    }
    set(key, value) {
      if (!Object.hasOwn(defaultSettings, key) || typeof value !== typeof defaultSettings[key])
        return false;
      this.sync();
      if(Object.hasOwn(SeaRace.steering.settings,key)&&!SeaRace.steering.valid(key,value))return false;
      if (Object.hasOwn(SeaRace.cameraSettings.ranges, key) && !SeaRace.cameraSettings.valid(key, value)) return false;
      if (key==="waveMask" && !ordinal(value,1<<17)) return false;
      if ((key==="waveShake" || key==="sprayDensity") && !ordinal(value,101)) return false;
      if (value && key.endsWith("Debug")) this.settings.waveDebug=false;
      if(value&&(key==="cornerDebug" || key==="waveDebug")){
        for(const other in this.settings)if(other.endsWith("Debug"))this.settings[other]=false;
      }else if(value&&key.endsWith("Debug"))this.settings.cornerDebug=false;
      if (key === "vehicle" && (!validId(value) || !this.data.garage[value])) return false;
      if (key === "language" && !SeaRace.i18n.valid(value)) return false;
      if (key === "difficulty" && !Object.hasOwn(difficulties, value)) return false;
      if ((key === "quality" || key === "waveDetail") && !SeaRace.pacing.presets.includes(value))
        return false;
      if (SeaRace.pacing.lightKeys.includes(key) && !SeaRace.pacing.lightModes.includes(value)) return false;
      if (key === "fpsLimit" && !SeaRace.pacing.frameRates.includes(value)) return false;
      if (key === "riderMass" && !SeaRace.mass.selectable(value)) return false;
      if ((key === "volume" || key.endsWith("Volume")) && !(value >= 0 && value <= 1)) return false;
      if (key === "balanceMask" && !ordinal(value, 1 << 18)) return false;
      if (key === "stabilization" && !Object.hasOwn(SeaRace.balanceControl.profiles, value)) return false;
      if ((key === "motionBlur" || key === "turboBlur") && !ordinal(value, 101)) return false;
      if (key === "camera" && !ordinal(value, 3)) return false;
      // These views share the same space. The last instrument the player
      // selects must also be the one visible on the water.
      if (value && key === "physicsDebug") {
        for (const other of otherInstruments) this.settings[other] = false;
      } else if (value && otherInstruments.includes(key)) {
        this.settings.physicsDebug = false;
        if (key === "inertiaDebug" || key === "accelerationDebug") {
          for (const other of otherInstruments) this.settings[other] = false;
        } else {
          this.settings.inertiaDebug = false;
          this.settings.accelerationDebug = false;
        }
      }
      this.settings[key] = value;
      this.save(() => this.set(key, value), "set." + key);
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
    // Quote before recording the finish. Without performance data only
    // objectives guaranteed by the finishing position can be earned.
    racePrize(config, place, performance = {}) {
      const { mode, index, laps, difficulty } = config;
      const trial = mode === "trial";
      const prize = trial ? 520 : 660 + points[place - 1] * 94;
      const factor = prizePercent(difficulty) / 100;
      const payment = {};
      let bonus = 0;
      if (mode === "career") {
        payment.cupFinished = index + 1 === calendar[SeaRace.tracks[index].cup].end;
        bonus = payment.cupFinished ? 2600 : 900;
        const unlock = paints.find((c) => c.stages === this.unlockedStages + 1);
        payment.unlock = unlock;
        if (unlock && this.data.ownedStyles.includes(paints.indexOf(unlock)))
          payment.rebate = Math.round(unlock.price * 0.2);
      }
      const base = Math.round(((prize * Math.sqrt(laps) + bonus) * factor) / 10) * 10;
      payment.earned = trial ? [] : SeaRace.challenges.earned(index, performance, place, this.data.medals);
      payment.skillReward = payment.earned.reduce((sum, g) => sum + g.reward, 0);
      const total = base + payment.skillReward + (payment.rebate || 0);
      payment.reward = Math.min(maxCredits - this.balance, total);
      payment.limited = payment.reward < total;
      return payment;
    }
    get balance() {
      return this.data.credits;
    }
    setBalance(credits) {
      if (!ordinal(credits, maxCredits + 1)) return false;
      this.sync();
      if (this.balance !== credits) {
        this.data.credits = credits;
        this.save(() => this.setBalance(credits), "credits");
      }
      return true;
    }
    // Previewing never calls these commands. A second click on an owned model
    // or part just selects it. Funds and equipment commit in one storage write.
    select(id) {
      if (!validId(id)) return false;
      this.sync();
      if (!this.data.garage[id]) {
        if (this.balance < vehicles[id].price) return false;
        this.data.garage[id] = setup(id);
        this.data.credits -= vehicles[id].price;
      }
      this.settings.vehicle = id;
      this.save(() => this.select(id));
      return true;
    }
    quote(key, level, vehicle = this.settings.vehicle) {
      if (!validOption(key, level)) return Infinity;
      return this.data.garage[vehicle].owned[key].includes(level) ? 0 : price(vehicle, key, level);
    }
    // The part belongs to the model on screen, even if another tab has
    // selected a different one in the meantime.
    equip(key, level, vehicle = this.settings.vehicle) {
      this.sync();
      const car = this.data.garage[vehicle];
      const cost = car ? this.quote(key, level, vehicle) : Infinity;
      if (this.balance < cost) return false;
      if (cost) car.owned[key].push(level);
      this.data.credits -= cost;
      car.tuning[key] = level;
      this.settings.vehicle = vehicle;
      this.save(() => this.equip(key, level, vehicle));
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
      this.sync();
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
      const kept = copy(fit);
      this.save(() => this.wearHelmet(id, kept));
      return true;
    }
    wear(key, item) {
      if (!SeaRace.wardrobe.valid(key, item)) return false;
      const id = this.data.wardrobe.equipped.helmet;
      this.sync();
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
      this.sync();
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
      const kept = copy(gear);
      this.save(() => this.fitGear(kept, outfit));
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
    // A draft names the model it was made on.
    paint(look, id = null, vehicle = this.settings.vehicle) {
      this.sync();
      const price = id === null ? 0 : this.stylePrice(id);
      if (!look || !Number.isFinite(price) || price > this.balance) return false;
      const final = appearance(vehicle, look);
      if (!this.canUseLook(final) || !this.data.garage[vehicle]) return false;
      if (price > 0) {
        this.data.ownedStyles.push(id);
        this.data.credits -= price;
      }
      // The save keeps and later rewrites the object it is given.
      const kept = copy(final);
      this.data.garage[vehicle].look = final;
      this.settings.vehicle = vehicle;
      this.save(() => this.paint(kept, id, vehicle));
      return true;
    }
    storeStyle(slot, look, vehicle = this.settings.vehicle) {
      if (!ordinal(slot, 3)) return false;
      this.sync();
      const final = appearance(vehicle, look);
      if (!this.canUseLook(final) || !this.data.garage[vehicle]) return false;
      const kept = copy(final);
      this.data.garage[vehicle].styles[slot] = final;
      this.settings.vehicle = vehicle;
      this.save(() => this.storeStyle(slot, kept, vehicle));
      return true;
    }
    configure(config) {
      const sprint=!!config.sprint && ["trial","single"].includes(config.mode) &&
        !!SeaRace.venues?.get(SeaRace.tracks[config.index]?.id)?.sprint;
      return {
        ...config,
        sprint,
        laps:sprint?1:config.laps,
        layoutVersion:config.layoutVersion??SeaRace.plans?.layoutVersion??1,
        physicsVersion:config.physicsVersion??SeaRace.plans?.physicsVersion??1,
        vehicle: this.settings.vehicle,
        riderMass: this.settings.riderMass,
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
        variableWeather: this.settings.careerCycle,
      });
    }
    nextSeason() {
      this.sync();
      if (!this.completed) return false;
      const season = this.data.season;
      this.data.season++;
      this.data.results = [];
      this.data.titleCredited = false;
      this.save(() => this.data.season === season && this.nextSeason());
      return true;
    }
    record(config) {
      return this.data.records[encodeKey(config)] || null;
    }

    finish(config, race, performance = {}) {
      if (!race.finished || this.recent.has(race) || config.mode === "demo") return null;
      if (config.layoutVersion===1 && SeaRace.plans || config.sprint && (
        !["trial","single"].includes(config.mode) || !SeaRace.venues.get(SeaRace.tracks[config.index]?.id)?.sprint ||
        config.laps!==1 || race.track&&!race.track.sprint)) return null;
      this.sync();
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
      if (knockout) {
        const payment = this.knockoutPrize(config, place);
        SeaRace.knockoutCup.award(this.data.knockout, config.index, result, payment);
      } else {
        Object.assign(result, this.racePrize(config, place, performance));
        this.data.medals.push(...result.earned.map((g) => g.id));
      }
      if (career) {
        results.push({ time: race.time, order });
        const cupIndex = SeaRace.tracks[config.index].cup;
        result.cupPlace = getPlace(this.cupScores(cupIndex));
        if (result.cupFinished && result.cupPlace === 1) stats.cups++;
        result.seasonFinished = this.completed;
        result.totalPlace = getPlace(this.scores);
        if (this.completed && result.totalPlace === 1 && !this.data.titleCredited) {
          stats.championships++;
          this.data.titleCredited = true;
        }
      }
      this.data.credits = Math.min(maxCredits, this.balance + result.reward);
      const done = {
        finished: true,
        time: race.time,
        knockout: race.knockout,
        order: () => order.map((id) => ({ id })),
      };
      const driven = { ...performance };
      this.save(
        () => this.finish(config, { ...done }, driven),
        undefined,
        // The session sets keepGhost when it could not store the ghost itself.
        // Only a lap that ended up as the saved record may replace the ghost.
        () => this.record(config) === done.time && result.keepGhost?.(),
      );
      return result;
    }
  }
  return {
    Profile,
    temporaryNotice,
    encodeKey,
    standings,
    cups,
    points,
    racers,
    rivals,
    difficulties,
    vehicles,
    paints,
  };
})();
