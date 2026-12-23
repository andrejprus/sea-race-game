"use strict";

(() => {
  const { byId, HUD } = SeaRace.ui;
  const { Profile, rivals } = SeaRace.profile;
  const { rgb } = SeaRace.fleet;
  const { icon } = SeaRace;
  const storageNotice = "Изменения действуют до перезагрузки или закрытия страницы";
  const choose = ["career", "single", "trial", "demo", "knockout"];
  const colors = rivals.map(rgb);
  const localStore = () => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  };
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");

  class Game {
    constructor() {
      const storage = localStore();
      this.profile = new Profile(storage);
      SeaRace.i18n.use(this.profile.settings.language);
      this.library = new SeaRace.replay.Library(storage);
      this.wake = new SeaRace.WakeSystem();
      this.audio = new SeaRace.AudioEngine(this.profile.settings);
      this.governor = new SeaRace.pacing.Governor();
      this.effects = new SeaRace.Effects(byId("atmosphere"));
      this.garage = new SeaRace.Garage(this);
      this.hud = new HUD();
      this.panels = new SeaRace.Panels(this);
      this.panel = byId("panel");
      this.menu = new SeaRace.MainMenu(byId("home"), this.panel);
      this.choices = new SeaRace.Choices(this);
      this.input = new SeaRace.Input(
        (key) => this.action(key),
        () => this.screen === "race",
        () => this.audio.unlock(),
      );
      this.options = this.profile.data.event;
      this.time = 0;
      this.last = null;
      this.finishedTime = 0;
      this.dirty = true;
      this.bind();
      this.show("home");
      requestAnimationFrame((t) => this.tick(t));
    }

    get reduced() {
      return this.profile.settings.reduced || media.matches;
    }
    get graphics() {
      return document.body.dataset.background === "game";
    }

    bind() {
      for (const el of document.querySelectorAll("[data-icon]")) el.innerHTML = icon(el.dataset.icon);
      document.addEventListener("click", (event) => {
        const el = event.target.closest("[data-action]");
        if (!el || el.disabled) return;
        this.audio.unlock();
        this.action(el.dataset.action, el.dataset.value);
      });
      const update = (el, final) => {
        if (el.dataset.design) {
          this.garage.input(el, final);
          return;
        }
        const key = el.dataset.option;
        if (!key || (!final && key !== "volume")) return;
        const value = el.type === "checkbox" ? el.checked : el.value;
        this.option(key, value);
      };
      this.panel.addEventListener("change", (e) => update(e.target, true));
      this.panel.addEventListener("input", (e) => update(e.target, false));
      document.addEventListener("input", (e) => {
        if (e.target.type === "range") SeaRace.Choices.range(e.target);
      });
      const blur = () => {
        this.input.reset();
        if (this.screen === "race") this.pause();
        if (this.reel) this.reel.clip.playing = false;
        this.audio.suspend();
        this.last = null;
      };
      window.addEventListener("blur", blur);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) blur();
        else this.last = null;
      });
      window.addEventListener("resize", () => {
        this.align();
        this.dirty = true;
      });
      document.addEventListener("fullscreenchange", () => this.toolbar());
      media.addEventListener?.("change", () => this.toolbar());
      if (!document.fullscreenEnabled) byId("full").hidden = true;
    }
    initializeRenderer() {
      if (this.renderer) return;
      this.renderer = new SeaRace.Display(
        this.wake,
        () => {
          if (this.screen === "race") this.pause();
          if (this.reel) this.reel.clip.playing = false;
          this.notify("Восстанавливаем графику…", 4500);
        },
        (software) => {
          this.notify(software ? "Включён упрощённый режим" : "Графика восстановлена");
          this.dirty = true;
          this.last = null;
        },
      );
      if (this.renderer.backend instanceof SeaRace.CanvasRenderer)
        this.notify("Включён упрощённый режим");
    }

    notify(message, delay = 2300) {
      const el = byId("notice");
      el.textContent = message;
      el.hidden = false;
      clearTimeout(this.fade);
      this.fade = setTimeout(() => {
        el.hidden = true;
      }, delay);
    }
    toolbar() {
      const { sound } = this.profile.settings;
      byId("sound").innerHTML = icon(sound ? "audio" : "muted");
      byId("sound").setAttribute("aria-pressed", sound);
      byId("full").innerHTML = icon(document.fullscreenElement ? "exit" : "full");
      document.body.classList.toggle("reduced", this.reduced);
      if (this.reduced && this.menu.fade?.playState === "running") this.menu.fade.finish();
      byId("careerLabel").textContent = this.profile.completed
        ? "Итоги сезона"
        : this.profile.data.results.length
          ? "Продолжить"
          : "Карьера";
    }
    config() {
      if (this.screen === "career") return this.profile.stage();
      if (this.screen === "knockout")
        return this.profile.configure({ ...this.routeOptions, mode: "knockout" });
      if (this.screen === "demo") {
        const { id: vehicle, tuning, gear, look, helmetFit } = this.garage;
        return {
          ...this.driveOptions,
          vehicle,
          tuning,
          gear,
          helmetFit,
          look,
          difficulty: this.profile.settings.difficulty,
          mode: "demo",
          build: SeaRace.builds.identify(this.profile, vehicle, tuning),
          laps: 1,
        };
      }
      return this.profile.configure({
        ...this.options,
        mode: this.screen,
        laps: this.screen === "trial" ? 1 : this.options.laps,
      });
    }
    get routeOptions() {
      if (this.screen === "knockout") return this.profile.data.knockout.options;
      return this.screen === "demo" ? this.driveOptions : this.options;
    }
    route(index) {
      const options = this.routeOptions;
      options.index = (index + SeaRace.tracks.length) % SeaRace.tracks.length;
      options.weather = SeaRace.tracks[options.index].weather;
      if (this.screen !== "demo") this.profile.save();
    }

    testDrive() {
      this.drives ??= new SeaRace.TestDrives();
      this.driveOptions ??= { ...this.options };
      this.returnToBench = {
        session: this.session,
        time: this.finishedTime,
        position: this.garage.viewPosition,
      };
      this.garage.close();
      this.show("demo");
    }
    returnToGarage() {
      if (!this.returnToBench) return;
      const { session, time, position } = this.returnToBench;
      this.session = session;
      this.finishedTime = time;
      this.returnToBench = null;
      this.show("garage", position);
    }

    previewRace() {
      const config = this.config();
      if (!config) {
        this.preview = null;
        return;
      }
      const track = SeaRace.createTrack(config.index, config.reverse);
      const { racers } = SeaRace.createRace(track, { ...config, mode: "trial" });
      this.preview = { track, config, racers, t: 0 };
    }
    align() {
      this.shift = null;
      if (!this.preview && this.screen !== "result") return;
      const sheet = this.panel.querySelector(".sheet");
      const rect = sheet && {
        right: sheet.offsetLeft + sheet.offsetWidth,
        top: sheet.offsetTop,
        width: sheet.offsetWidth,
      };
      if (!rect) return;
      byId("notice").style.setProperty("--sheet-right", rect.right + "px");
      this.shift =
        rect.width > innerWidth * 0.7 ? [0, 1 - rect.top / innerHeight] : [rect.right / innerWidth, 0];
    }
    show(screen, benchPosition = null) {
      if (screen === "race" && this.renderer?.loss) return;
      this.choices.close();
      this.panels.pager.disconnect();
      const previous = this.screen;
      this.screen = screen;
      this.dirty = true;
      this.input.reset();
      this.preview = null;
      this.shift = null;
      this.effects.clear();
      if (["home", ...choose].includes(screen)) {
        this.session = null;
        if (screen === "demo") this.drives.wake.clear();
        else this.wake.clear();
      }
      if (choose.includes(screen)) this.previewRace();
      const visual = !!this.session || !!this.preview || screen === "garage";
      document.body.dataset.background = visual ? "game" : "art";
      document.body.dataset.screen = screen;
      this.menu.transition(previous, screen, this.reduced);
      this.toolbar();
      if (visual) {
        this.initializeRenderer();
        if (!this.session?.paused && screen !== "reel") this.renderer.reset();
      }
      if (screen === "garage" || screen === "knockout") {
        // These screens keep the storage warning visible next to the controls.
        const notice = byId("notice");
        if (notice.textContent === SeaRace.i18n.t(storageNotice)) notice.hidden = true;
      }
      if (screen === "garage") {
        if (benchPosition) this.garage.restore(benchPosition);
        else this.garage.open();
      } else if (screen === "reel") this.reel.open();
      else if (screen !== "home" && !this.panel.hidden) this.panels.render(screen);
      if (screen === "race") {
        document.activeElement?.blur();
        this.session.paused = false;
      }
      if (screen === "home" && !this.profile.persistent) this.notify(storageNotice, 4000);
      this.align();
      this.governor.reset();
      this.last = null;
    }
    home() {
      this.show("home");
    }
    pause() {
      if (this.screen !== "race" || this.session.finished) return;
      this.session.paused = true;
      this.show("pause");
    }
    start(config) {
      if (!config || this.renderer?.loss) return;
      const demo = config.mode === "demo";
      const updated = demo ? config : this.profile.configure(config);
      if (!demo && config.mode !== "career") this.profile.save();
      this.session = new SeaRace.Session(
        updated,
        this.profile,
        demo ? this.drives : this.library,
        demo ? this.drives.wake : this.wake,
      );
      this.finishedTime = 0;
      this.show("race");
      this.hud.init(this.session);
      this.audio.play("beep");
      this.last = null;
    }
    back() {
      if (this.screen === "race") {
        this.pause();
        return;
      }
      if (this.screen === "pause") {
        this.show("race");
        return;
      }
      if (this.screen === "garage") {
        this.garage.leave("back");
        return;
      }
      if (this.screen === "demo" || (this.screen === "result" && this.session.demo)) {
        this.returnToGarage();
        return;
      }
      if (["settings", "help"].includes(this.screen) && this.session?.paused) {
        this.show("pause");
        return;
      }
      if (this.screen === "standings") {
        this.show(this.tableFrom);
        return;
      }
      this.home();
    }
    exitGarage() {
      this.garage.close();
      this.show(this.garageFrom);
    }
    confirm() {
      if (this.garage.pickers.dialog) return this.garage.pickers.accept();
      const primary =
        this.screen === "home"
          ? byId("start")
          : this.panel.querySelector(
              ".save-dialog .primary,.counter:not([inert]) .primary,.sheet .primary",
            );
      if (primary) primary.click();
      else if (this.screen !== "race") this.back();
    }

    action(action, value) {
      if (this.sheet) {
        if (action === "back") this.sheet.back();
        if (action === "confirm") this.sheet.accept();
        return;
      }
      if (this.choices.dialog) {
        if (action === "back") this.choices.close();
        else if (action === "confirm") this.choices.accept();
        return;
      }
      if (action === "choose") {
        this.audio.play("select");
        this.choices.open(value);
        return;
      }
      if (this.reel && !["sound", "full"].includes(action)) {
        this.reel.handle(action, value);
        return;
      }
      if (action === "confirm") {
        this.confirm();
        return;
      }
      if (action === "full") {
        if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        else
          document.documentElement
            .requestFullscreen?.()
            .catch(() => this.notify("Полноэкранный режим недоступен"));
        return;
      }
      if (action === "sound") {
        this.option("sound", !this.profile.settings.sound);
        const box = this.panel.querySelector('[data-option="sound"]');
        if (box) box.checked = this.profile.settings.sound;
        return;
      }
      this.audio.play("select");
      if (this.screen === "garage") {
        this.garage.handle(action, value);
        if (this.screen === "garage" && !this.reduced)
          this.garage.motion.feedback(this.panel, action, value);
        return;
      }
      switch (action) {
        case "sheetPage":
          this.panels.pager.pageContent();
          break;
        case "forecast":
          if (this.screen === "knockout") new SeaRace.ForecastSheet(this).open();
          break;
        case "koPrizes":
          if (this.screen === "knockout") new SeaRace.knockoutView.Prizes(this).open();
          break;
        case "koMedals":
          new SeaRace.knockoutView.MedalTable(this).open();
          break;
        case "koPeriod": {
          const period = Number(value);
          if (
            this.screen !== "knockout" ||
            !SeaRace.Knockout.intervals.includes(period) ||
            this.routeOptions.period === period
          )
            break;
          this.routeOptions.period = period;
          this.profile.save();
          this.panels.refreshKnockout();
          this.panel
            .querySelector('[data-action="koPeriod"][aria-pressed=true]')
            .focus({ preventScroll: true });
          break;
        }
        case "driveReview":
          if (this.screen === "result" && this.session?.demo) new SeaRace.DriveReview(this).open();
          break;
        case "tasks": {
          const button = this.panel.querySelector('[data-action="tasks"]');
          const list = button.nextElementSibling;
          list.hidden = !list.hidden;
          button.setAttribute("aria-expanded", !list.hidden);
          if (!list.hidden) list.scrollIntoView({ block: "nearest" });
          break;
        }
        case "koReplay":
        case "reel":
          if (!["race", "pause", "result"].includes(this.screen) || this.renderer.loss) return;
          if (this.screen === "race") this.pause();
          if (action === "koReplay" && !this.session.roundClips?.[Number(value) - 1]) return;
          this.reel = new SeaRace.Reel(this, this.screen, action === "koReplay" ? Number(value) : 0);
          this.show("reel");
          break;
        case "home":
          this.home();
          break;
        case "bench":
          this.returnToGarage();
          break;
        case "back":
          this.back();
          break;
        case "season":
          if (this.profile.nextSeason()) this.show("career");
          break;
        case "champion":
        case "garage":
          this.garageFrom = this.screen;
          this.show("garage");
          if (action === "champion" && this.profile.champion) {
            this.garage.navigate("decals");
            const gift = this.panel.querySelector(".champion-layer");
            gift?.scrollIntoView({ block: "nearest", behavior: "instant" });
            if (gift && !gift.disabled) gift.focus({ preventScroll: true });
          }
          break;
        case "standings":
          this.tableFrom = this.screen;
          this.boardCup = -1;
          this.show("standings");
          break;
        case "cup":
          this.boardCup = Number(value);
          this.panels.render("standings");
          break;
        case "launch":
          if (choose.includes(this.screen)) this.start(this.config());
          break;
        case "restart":
          if (["race", "pause", "result"].includes(this.screen)) {
            if (this.session.finished && this.session.config.mode === "career") this.show("career");
            else this.start(this.session.config);
          }
          break;
        case "track":
          this.route(this.routeOptions.index + Number(value));
          this.show(this.screen);
          break;
        case "pause":
          if (this.screen === "pause") this.show("race");
          else this.pause();
          break;
        case "resume":
          this.show("race");
          break;
        case "visor":
        case "jaw": {
          if (!["race", "pause"].includes(this.screen)) break;
          const s = this.session;
          const at = s.renderTime;
          const updated = s.hinges.toggle(action, at, s.paused || this.reduced);
          const head = s.hinges.at(at);
          const label =
            action === "visor"
              ? head.position === "up"
                ? "Визор поднят"
                : "Визор опущен"
              : head.flip
                ? "Модуляр открыт"
                : "Модуляр закрыт";
          const need =
            action === "jaw"
              ? "Нужен шлем-модуляр"
              : head.position === "none"
                ? "Установи визор в гараже"
                : "Сначала закрой модуляр";
          this.dirty = true;
          if (s.paused) this.panels.render("pause");
          else this.hud.message(s, updated ? label : need);
          break;
        }
        case "camera":
          this.option("camera", (this.profile.settings.camera + 1) % 3);
          this.hud.message(
            this.session,
            ["Обычная камера", "Ближняя камера", "Дальняя камера"][this.profile.settings.camera],
          );
          break;
        case "single":
        case "knockout":
        case "trial":
        case "career":
        case "help":
        case "settings":
        case "updates":
        case "apk":
        case "stats":
          this.show(action);
          break;
      }
    }

    option(key, value) {
      if (key === "language") {
        if (!SeaRace.i18n.valid(value)) return;
        this.profile.set(key, value);
        SeaRace.i18n.use(value);
        this.panels.render("settings");
        this.dirty = true;
        return;
      }
      if (key === "index") this.route(Number(value));
      else if (key === "weather" || key === "reverse") this.routeOptions[key] = value;
      else if (key === "laps") this.options.laps = +value;
      else {
        const val = key === "volume" ? value / 100 : key === "camera" ? Number(value) : value;
        this.profile.set(key, val);
        if (["sound", "volume", "music"].includes(key)) {
          if (this.profile.settings.sound) this.audio.unlock();
          this.audio.apply();
        }
      }
      if (this.screen === "knockout" && (key === "difficulty" || key === "sound")) {
        this.panels.refreshKnockout();
        if (key === "difficulty") return;
      }
      if (this.screen !== "demo" && ["weather", "reverse", "laps"].includes(key)) this.profile.save();
      if (
        choose.includes(this.screen) &&
        ["index", "weather", "reverse", "laps", "difficulty", "ghost"].includes(key)
      ) {
        const scroll = this.panel.querySelector(".sheet-main").scrollTop;
        this.show(this.screen);
        this.panel.querySelector(".sheet-main").scrollTop = scroll;
        this.panel.querySelector(`[data-option="${key}"]`)?.focus({ preventScroll: true });
      } else this.toolbar();
      this.dirty = true;
    }
    update(dt, input) {
      const s = this.session;
      if (this.screen === "race" && !this.renderer.loss) {
        s.advance(dt, input);
        for (const e of s.events) {
          if (e.type === "recover") this.renderer.reset();
          if (e.type === "land") this.effects.spray(s, e.impact);
          this.hud.event(s, e);
          this.audio.play(e.type);
        }
        this.hud.update(s);
        if (s.finished) {
          this.finishedTime = 0;
          this.show("result");
        }
      }
      this.audio.update(s, input);
    }
    compose(dt) {
      if (this.reel) return this.reel.frame(dt);
      if (this.screen === "garage") return this.garage.frame(dt);
      const s = this.session || this.preview;
      const c = s.config;
      let t, mode, weather;
      if (this.preview) {
        mode = "preview";
        t = this.preview.t += dt;
        weather = SeaRace.weather.at(this.sheet?.previewWeather ?? c.forecast?.[0] ?? c.weather, t);
      } else {
        mode = s.finished ? "finish" : "race";
        if (s.finished) this.finishedTime += dt;
        t = s.renderTime + this.finishedTime;
        // Use the interpolated race clock here and on replay. The first
        // three seconds belong to the starting countdown.
        weather = s.climate?.ids
          ? SeaRace.forecast.at(s.climate, t - 3)
          : s.finished
            ? SeaRace.weather.at(c.weather, t)
            : s.weather;
      }
      return {
        ...c,
        helmetFit: s.hinges?.at(t) ?? c.helmetFit,
        t,
        mode,
        weather,
        track: s.track,
        racers: s.racers,
        shift: this.shift,
        gates: s.circuit?.gates,
        passTarget: mode === "race" ? s.marker : null,
        replayWake: c.mode === "demo" ? this.drives.wake : null,
        colors: [rgb(c.look.colors.body), ...colors],
        countdown: s.prestart || 0,
        ghost: s.ghost,
      };
    }
    draw(dt, capture = false) {
      const render = this.graphics && !this.renderer.loss;
      const settings = this.profile.settings;
      const paused = this.session?.paused && !this.reel && this.screen !== "garage";
      const fps = byId("fps");
      fps.hidden = !settings.fps || !render;
      if (!render || (!capture && !this.dirty && (paused || this.reel?.settled))) {
        if (!capture && !this.renderer?.loss) this.governor.noteCadence(dt, true);
        return;
      }
      // The next animation frame restores the normal size, even for an idle replay.
      this.dirty = capture;
      if (capture) this.last = null;
      else if (!paused) this.governor.sample(dt, settings.quality === "auto");
      const frame = this.compose(paused ? 0 : dt);
      Object.assign(frame, this.governor.read(settings.quality), {
        capture,
        reduceMotion: this.reduced,
        view: settings.camera,
        aspect: innerWidth / innerHeight,
      });
      if (capture) frame.resolution = 1;
      const camera = this.renderer.render(frame, paused ? 0 : (frame.motionDt ?? dt));
      if (!camera) return;
      const celebrate =
        this.screen === "result" && (!this.session.result?.knockout || this.session.result.place === 1);
      this.effects.draw(frame, celebrate ? this.finishedTime : 0, camera);
      if (capture) return this.renderer.canvas;
      if (!fps.hidden) {
        const label = `${this.governor.fps || "…"} FPS · ${this.renderer.canvas.width}×${this.renderer.canvas.height}`;
        if (fps.textContent !== label) fps.textContent = label;
      }
    }
    tick(t) {
      requestAnimationFrame((next) => this.tick(next));
      if (document.hidden) return;
      const dt = this.last === null ? 0 : Math.min(0.25, (t - this.last) * 0.001);
      this.last = t;
      const input = this.input.read();
      this.update(dt, input);
      this.draw(dt);
    }
  }

  new Game();
})();
