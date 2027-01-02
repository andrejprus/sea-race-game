"use strict";

(() => {
  const { byId, HUD } = SeaRace.ui;
  const { Profile, rivals, temporaryNotice } = SeaRace.profile;
  const { rgb } = SeaRace.fleet;
  const { icon } = SeaRace;
  const storageNotice = "Изменения действуют до перезагрузки или закрытия страницы";
  const choose = ["career", "single", "trial", "demo", "knockout"];
  const colors = rivals.map(rgb);
  const animationTimeout = 450;
  const localStore = () => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  };
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");

  function applyLocalCredits(profile) {
    if (location.hostname !== "sea-race-game.test" || !location.search) return;
    const url = new URL(location.href);
    const amounts = url.searchParams.getAll("cr");
    if (amounts.length !== 1 || !/^\d+$/.test(amounts[0])) return;
    // Never overwrite an unreadable save on opening a link.
    if (profile.storage && !profile.persistent) return;
    if (!profile.setBalance(Number(amounts[0]))) return;

    // Reloading after a purchase must keep the remaining balance.
    url.searchParams.delete("cr");
    try {
      history.replaceState(history.state, "", url);
    } catch {
      // Some embedded browsers disallow changing the address.
    }
  }

  class Game {
    constructor() {
      const storage = localStore();
      this.profile = new Profile(storage);
      applyLocalCredits(this.profile);
      SeaRace.i18n.use(this.profile.settings.language);
      this.library = new SeaRace.replay.Library(storage);
      this.wake = new SeaRace.WakeSystem();
      this.audio = new SeaRace.AudioEngine(this.profile.settings);
      this.governor = new SeaRace.pacing.Governor(storage);
      this.frameLimit = new SeaRace.pacing.FrameLimit();
      if (location.hostname === "appassets.androidplatform.net" && globalThis.SeaArchive) {
        window.addEventListener("seathermal", e => this.governor.setPressure(e.detail));
      }
      this.courseLoader = new SeaRace.CourseLoader();
      this.effects = new SeaRace.Effects(byId("atmosphere"));
      this.garage = new SeaRace.Garage(this);
      this.hud = new HUD();
      window.addEventListener("pagehide", () => {
        this.session?.saveSpeed();
        this.weatherAudio?.stop();
        this.audio.suspend();
      });
      window.addEventListener("seaexporterror", () => this.notify(SeaRace.i18n.t("Сохранение недоступно")));
      this.cornerView = new SeaRace.CornerView();
      this.inertiaView = new SeaRace.InertiaView();
      this.brakingView = new SeaRace.BrakingView();
      this.accelerationView = new SeaRace.AccelerationView();
      this.balanceScene = byId("balanceScene");
      this.panels = new SeaRace.Panels(this);
      this.panel = byId("panel");
      this.menu = new SeaRace.MainMenu(byId("home"), this.panel);
      this.choices = new SeaRace.Choices(this);
      this.input = new SeaRace.Input(
        (key) => this.action(key),
        () => this.screen === "race",
        () => this.optional(this.audio, "unlock"),
        this.profile.settings,
      );
      this.options = this.profile.data.event;
      this.time = 0;
      this.last = null;
      this.finishedTime = 0;
      this.dirty = true;
      this.bind();
      this.watchProfile();
      this.show("home");
      this.menu.reveal();
      this.nextFrame();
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
        this.optional(this.audio, "unlock");
        this.action(el.dataset.action, el.dataset.value);
      });
      const update = (el, final) => {
        if (el.dataset.design) {
          this.garage.input(el, final);
          return;
        }
        const key = el.dataset.option;
        if (this.cameraPreview && Object.hasOwn(SeaRace.cameraSettings.ranges, key)) {
          // Show every drag position. Only the normal change event saves it.
          this.cameraPreview[key] = el.valueAsNumber;
          this.dirty = true;
        }
        if (!key || (!final && key !== "volume" && !key.endsWith("Volume"))) return;
        const value = el.type === "checkbox" ? el.checked : el.value;
        this.option(key, value);
        if (final && key.endsWith("Volume")) this.audio.studio?.audition(key);
      };
      this.panel.addEventListener("change", (e) => update(e.target, true));
      this.panel.addEventListener("input", (e) => update(e.target, false));
      document.addEventListener("input", (e) => {
        if (e.target.type === "range") SeaRace.Choices.range(e.target);
      });
      const blur = () => {
        this.clearPendingStart();
        this.input.reset();
        if (this.screen === "race") this.pause();
        if (this.cameraDemo) {
          this.cameraDemo.playing = false;
          this.dirty = true;
        }
        if (this.reel) this.reel.clip.playing = false;
        this.weatherAudio?.stop();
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
    // Another tab saves to the same profile. Every change re-reads it, these
    // events only bring the screen up to date sooner.
    watchProfile() {
      let temporary = this.profile.temporary;
      this.profile.changed = (before, adopted) => {
        if (temporary !== this.profile.temporary) {
          temporary = this.profile.temporary;
          // After the message of the action that found this out.
          queueMicrotask(() => this.storageStatus());
        }
        if (!adopted) return;
        const settings = this.profile.settings;
        const languageChanged = settings.language !== before.language;
        if (languageChanged) SeaRace.i18n.use(settings.language);
        if (settings.helmTilt !== before.helmTilt || settings.helmStick !== before.helmStick)
          this.input.helm.configure(false);
        if (this.session && settings.stabilization !== before.stabilization)
          SeaRace.balanceControl.profile(this.session.player, settings.stabilization);
        this.audio.apply();
        this.dirty = true;
        // Let the action that noticed the change finish first.
        queueMicrotask(() => this.redraw(before.vehicle, languageChanged));
      };
      window.addEventListener("storage", () => this.profile.sync());
      window.addEventListener("focus", () => this.profile.sync());
    }
    storageStatus() {
      const { temporary, persistent } = this.profile;
      const problem = temporary ? temporaryNotice : persistent ? "" : storageNotice;
      this.notify(problem || "Сохранение снова доступно.", 4000);
      if (this.screen === "knockout") this.panels.refreshKnockout();
      // The bench has no warning to show or hide until it is drawn again.
      else if (this.screen === "garage" && !this.garage.viewer && !this.garage.pickers.dialog && !this.sheet)
        this.garage.render(true);
      else for (const warning of this.panel.querySelectorAll(".warning[data-storage]")) {
        warning.hidden = persistent;
        if (problem) SeaRace.ui.text(warning, problem);
      }
    }
    redraw(vehicle, languageChanged) {
      this.toolbar();
      const busy = this.menu.loading || this.choices.dialog || this.sheet;
      // The bench catches up once its window closes or it is restored.
      if (busy || this.screen !== "garage") this.garage.missed ??= vehicle;
      if (busy) return;
      if (this.screen === "garage") this.garage.follow(vehicle);
      else if (choose.includes(this.screen)) this.show(this.screen);
      else if (this.screen === "stats" || this.screen === "standings") this.panels.render(this.screen);
      else if (languageChanged) this.panels.refreshLanguage(this.screen);
    }

    initializeRenderer() {
      if (this.renderer) return;
      this.renderer = new SeaRace.Display(
        this.wake,
        () => {
          this.clearPendingStart();
          if (this.screen === "race") this.pause();
          if (this.reel) {
            this.reel.clip.playing = false;
            this.audio.leave();
          }
          this.notify("Восстанавливаем графику…", 4500);
        },
        (software) => {
          this.notify(software ? "Включён упрощённый режим" : "Графика восстановлена");
          this.dirty = true;
          this.last = null;
          const pending = this.pendingStart;
          if (!pending) return;
          if (pending.action === "resume" && this.screen === "pause" && !pending.counter) {
            // A moving rider needs time to see the restored view. A second
            // press can skip the countdown, just like an ordinary resume.
            pending.icon = pending.button.querySelector(".icon");
            pending.counter = document.createElement("b");
            pending.counter.className = "icon";
            pending.counter.setAttribute("role", "timer");
            pending.icon.replaceWith(pending.counter);
            pending.seconds = 3;
          }
          this.applyPendingStart(0);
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
          sprint: false,
          vehicle,
          tuning,
          gear,
          helmetFit,
          look,
          difficulty: this.profile.settings.difficulty,
          riderMass: this.profile.settings.riderMass,
          mode: "demo",
          build: SeaRace.builds.identify(this.profile, vehicle, tuning),
          laps: 1,
        };
      }
      return this.profile.configure({
        ...this.options,
        mode: this.screen,
        laps: this.screen === "trial" || this.options.sprint ? 1 : this.options.laps,
      });
    }
    get routeOptions() {
      if (this.screen === "knockout") return this.profile.data.knockout.options;
      return this.screen === "demo" ? this.driveOptions : this.options;
    }
    route(index) {
      this.profile.sync();
      const options = this.routeOptions;
      options.index = (index + SeaRace.tracks.length) % SeaRace.tracks.length;
      options.weather = SeaRace.tracks[options.index].weather;
      if (options.sprint && !SeaRace.venues.get(SeaRace.tracks[options.index].id)?.sprint)
        options.sprint = false;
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

    previewRace(config = this.config()) {
      if (!config) {
        this.preview = null;
        return;
      }
      const { track, race } = SeaRace.Session.prepare(config, true);
      this.preview = { track, race, config, racers: race.racers, t: 0 };
      if (!this.gridReady && !this.gridPending && window.requestIdleCallback) {
        this.gridPending = window.requestIdleCallback(() => {
          this.gridPending = 0;
          if (!document.hidden && this.preview) this.prepareGrid(this.preview.config);
        });
      }
    }

    // Prepare at most one opponent between preview frames. Keep only raw
    // geometry here. Lighting, palettes and GPU uploads belong to the race.
    prepareRival(preview) {
      const { config: c } = preview;
      if (this.rivalPending || this.gridSeen || this.sheet || this.choices.dialog ||
          c.mode === "demo" || c.mode === "trial" || preview.nextRival > 5) return;
      const build = () => {
        this.rivalPending = 0;
        if (document.hidden || this.preview !== preview || this.renderer.loss ||
            this.cameraPreview || this.pendingStart || this.sheet || this.choices.dialog) return;
        const slot = preview.nextRival ?? 1;
        preview.nextRival = slot + 1;
        const id = SeaRace.fleet.opponent(slot, c.index, c.mode, c.season ?? 1, c.difficulty, c.vehicle);
        const jersey = SeaRace.fleet.jerseyNumber(slot, c);
        const craft = SeaRace.createCraft.forDisplay(id, true, jersey, null, null, false);
        if (id > 2) craft.kit = SeaRace.familyKit(id);
        (preview.models ??= [])[slot] = { id, jersey, craft };
      };
      this.rivalPending = window.requestIdleCallback
        ? window.requestIdleCallback(build, { timeout: 240 })
        : setTimeout(build, 240);
    }

    // The first powered tick compiles the response of the hull and the
    // opponent controls. Run it once in the selection screen's idle time
    // or, on a quick launch, before the countdown. This temporary grid
    // owns its water and ramps. Never step the preview or the live race.
    prepareGrid(config) {
      if (this.gridReady || config.mode === "trial" || config.mode === "demo") return;
      const { race } = SeaRace.Session.prepare(config);
      const weather = SeaRace.weather.at(config.weather, 0);
      const input = { throttle: 1, brake: 0, steer: 0 };
      for (let i = 0; i < 4; i++) race.step(SeaRace.pacing.tick, input, weather);
      this.gridReady = true;
    }
    toggleCameraPreview(moving = false) {
      const open = !this.cameraPreview;
      const motion = open ? moving : !!this.cameraDemo;
      if (open) {
        if (motion)
          this.cameraDemo = new SeaRace.CameraDemo(this.session?.config ?? this.profile.configure({}));
        else if (!this.session)
          this.previewRace(this.profile.configure({ ...this.options, mode: "trial", laps: 1 }));
        this.initializeRenderer();
        this.cameraPreview = { ...this.profile.settings };
        this.effects.clear();
      } else {
        this.cameraDemo = null;
        this.cameraPreview = null;
        this.preview = null;
        if (!this.session) this.courseLoader.clear();
      }
      document.body.dataset.background = open || this.session ? "game" : "art";
      this.panel.classList.toggle("camera-preview", open);
      this.panel.classList.toggle("camera-motion-preview", open && motion);
      this.panel.querySelector("#settings-camera").scrollTop = 0;
      this.panel.querySelector(motion ? '[data-action="cameraMotion"]' : '[data-action="cameraPreview"]')
        .focus({ preventScroll: true });
      this.last = null;
      this.dirty = true;
    }
    align() {
      this.shift = null;
      if (this.cameraPreview) return;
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
      this.clearPendingStart();
      this.courseLoader.finishGrid();
      clearTimeout(this.frameGuard);
      if (this.screen) this.profile.sync();
      this.choices.close();
      this.panels.pager.disconnect();
      const previous = this.screen;
      globalThis.SeaArchive?.inRace?.(
        screen === "race" || screen === "reel" || screen === "pause" ||
        (["settings", "help"].includes(screen) && !!this.session?.paused),
      );
      if (previous === "race" || previous === "reel") this.audio.leave();
      this.screen = screen;
      if (screen !== "pause") this.offerLite = false;
      this.dirty = true;
      this.input.reset();
      this.preview = null;
      this.cameraPreview = null;
      this.cameraDemo = null;
      this.panel.classList.remove("camera-preview", "camera-motion-preview");
      this.shift = null;
      this.effects.clear();
      if (["home", "archive", ...choose].includes(screen)) {
        this.session?.saveSpeed();
        this.session = null;
        this.hud.release();
        if (this.waveView) this.waveView.session=null;
        this.accelerationView.update(null);
        if (screen === "demo") this.drives.wake.clear();
        else this.wake.clear();
      }
      if (choose.includes(screen)) this.previewRace();
      const visual = !!this.session || !!this.preview || screen === "garage";
      if (!visual && this.renderer?.backend.glow?.hdr) this.renderer.backend.glow.release();
      document.body.dataset.background = visual ? "game" : "art";
      document.body.dataset.screen = screen;
      this.menu.transition(previous, screen, this.reduced);
      this.toolbar();
      if (!visual || screen === "garage") {
        this.courseLoader.clear();
        this.renderer?.backend.releaseCourse?.();
        if (screen==="garage") SeaRace.courseCache.clear();
      }
      if (visual) {
        this.initializeRenderer();
        if (!this.session?.paused && screen !== "reel") this.renderer.reset();
      }
      if (screen === "garage" || screen === "knockout") {
        // These screens keep the storage warning visible next to the controls.
        const notice = byId("notice");
        const warnings = [storageNotice, temporaryNotice].map(SeaRace.i18n.t);
        if (warnings.includes(notice.textContent)) notice.hidden = true;
      }
      if (screen === "garage") {
        if (benchPosition) this.garage.restore(benchPosition);
        else this.garage.open();
      } else if (screen === "reel") this.reel.open();
      else if (screen !== "home" && !this.panel.hidden) this.panels.render(screen);
      if (screen === "race") {
        document.activeElement?.blur();
        this.session.paused = false;
        this.renderer.reveal();
        this.lastAnimation = performance.now();
        this.lastFramePair = this.lastAnimation;
        this.frameGuard = setTimeout(() => this.checkAnimation(), 500);
      }
      if (screen === "home" && !this.profile.persistent)
        this.notify(this.profile.temporary ? temporaryNotice : storageNotice, this.profile.temporary ? 10000 : 4000);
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
      if (!this.offeredLite && this.profile.settings.quality === "auto" &&
          this.governor.struggling >= 3 && !this.renderer.loss) {
        this.offeredLite = this.offerLite = true;
      }
      this.show("pause");
    }
    start(config) {
      if (!config || this.renderer?.loss) return;
      const began = performance.now();
      this.profile.sync();
      const { data } = this.profile;
      if (config.mode === "career" &&
          (config.season !== data.season || config.index !== data.results.length)) {
        this.show("career");
        this.notify("Этот этап уже учтён.");
        return;
      }
      const demo = config.mode === "demo";
      const updated = demo ? config : this.profile.configure(config);
      // A new free race draws a seed once. A restart, comparison, timed
      // ghost or laboratory run must keep its original sea.
      if(updated.mode==="single"&&!updated.water)
        updated.water={wave_seed:Math.floor(Math.random()*2147483647)};
      if (!demo && config.mode !== "career") this.profile.save();
      this.session?.saveSpeed();
      this.prepareGrid(updated);
      this.session = new SeaRace.Session(
        updated,
        this.profile,
        demo ? this.drives : this.library,
        demo ? this.drives.wake : this.wake,
      );
      this.session.gridModels = this.preview?.models;
      this.governor.struggling = 0;
      SeaRace.pacing.stalls.length = 0;
      this.finishedTime = 0;
      // Starting a race retries an interrupted preview once. Keep completed
      // geometry and in-flight work, and leave persistent failures to Retry.
      if (this.courseLoader.error) this.courseLoader.clear();
      this.show("race");
      this.unavailable = null;
      this.optional(this.hud, "init", this.session);
      this.courseLoader.startGrid(this.session.track, performance.now() - began > 40);
      this.last = null;
    }
    back() {
      if (this.cameraPreview) return this.toggleCameraPreview();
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
      if (this.screen === "archive") {
        this.show("trial");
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

    clearPendingStart() {
      const request = this.pendingStart;
      if (request) {
        this.pendingStart = null;
        request.button.removeAttribute("aria-busy");
        request.counter?.replaceWith(request.icon);
      }
    }

    applyPendingStart(dt) {
      const request = this.pendingStart;
      if (document.hidden || request.screen !== this.screen || !request.button.isConnected ||
          request.button.disabled || this.sheet || this.choices.dialog)
        return this.clearPendingStart();
      if (request.counter) {
        // Do not count the first frame spent rebuilding the scene.
        if (request.visible) request.seconds -= dt;
        request.visible = !this.dirty;
        if (request.seconds > 0) {
          const label = String(Math.ceil(request.seconds));
          if (request.counter.textContent !== label) request.counter.textContent = label;
          return;
        }
      }
      this.clearPendingStart();
      this.action(request.action);
    }

    action(action, value) {
      if (this.menu.loading) return;
      if (this.pendingStart && action !== "sound" && action !== "full") this.clearPendingStart();
      if (this.sheet) {
        if (action === "back") this.sheet.back();
        if (action === "confirm") this.sheet.accept();
        return;
      }
      if (this.choices.dialog) {
        if (action === "back") this.choices.back();
        else if (action === "confirm") this.choices.accept();
        return;
      }
      if (action === "choose") {
        this.optional(this.audio, "play", "select", {action});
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
      // The graphics device may be rebuilding while the setup or pause
      // menu is still usable. Hold one request for this exact button.
      // Never run the race clock behind a missing canvas.
      if (this.renderer?.loss && (action === "launch" || action === "resume" || action === "restart")) {
        const button = this.panel.querySelector('[data-action="' + action + '"]');
        if (button && !button.disabled && !document.hidden) {
          this.pendingStart = { action, button, screen: this.screen };
          button.setAttribute("aria-busy", "true");
          this.notify("Восстанавливаем графику…", 4500);
        }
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
      this.optional(this.audio, "play", "select", {action});
      if (this.screen === "garage") {
        this.garage.handle(action, value);
        if (this.screen === "garage" && !this.reduced)
          this.garage.motion.feedback(this.panel, action, value);
        return;
      }
      switch (action) {
        case "lite":
          if (this.screen === "pause" && this.offerLite) {
            this.option("quality", "lite");
            this.offerLite = false;
            const button = this.panel.querySelector('[data-action="lite"]');
            button.disabled = true;
            button.querySelector("span").textContent = SeaRace.i18n.t("Графика · Лёгкая");
            this.panel.querySelector('[data-action="resume"]').focus({ preventScroll: true });
          }
          break;
        case "waveDebug":
          this.option("waveDebug",!this.profile.settings.waveDebug);
          break;
        case "cornerDebug":
          this.option("cornerDebug",!this.profile.settings.cornerDebug);
          break;
        case "helmNeutral":
          this.profile.set("helmTilt",true);
          this.panel.querySelector('[data-option="helmTilt"]').checked=true;
          this.input.helm.configure(true);
          break;
        case "cameraPreview":
          this.toggleCameraPreview();
          break;
        case "cameraMotion":
          this.toggleCameraPreview(true);
          break;
        case "cameraPlay":
        case "cameraRestart":
          if (!this.cameraDemo) break;
          if (action === "cameraRestart" || this.cameraDemo.ended) this.cameraDemo.restart();
          else this.cameraDemo.playing = !this.cameraDemo.playing;
          this.last = null;
          this.dirty = true;
          break;
        case "cameraReset": {
          this.profile.sync();
          const reset = () => {
            Object.assign(this.profile.settings, SeaRace.cameraSettings.defaults, { camera: 0 });
            this.profile.save(reset);
          };
          reset();
          this.panels.render("settings", "camera");
          this.panel.querySelector('[data-action="cameraReset"]').focus();
          this.dirty = true;
          break;
        }
        case "helmReset": {
          this.profile.sync();
          const s=this.profile.settings;
          const reset = () => {
            for(const [key,value] of Object.entries(SeaRace.steering.settings))if(key.startsWith("helm"))s[key]=value;
            s.stabilization="balanced";
            this.profile.save(reset);
          };
          reset();
          if(this.session)SeaRace.balanceControl.profile(this.session.player,s.stabilization);
          this.panels.render("settings", "controls");
          this.panel.querySelector('[data-action="helmReset"]').focus();
          this.input.helm.configure(false);
          break;
        }
        case "balance":
          this.option("balanceDebug", !this.profile.settings.balanceDebug);
          break;
        case "braking":
          this.profile.set("brakingDebug", !this.profile.settings.brakingDebug);
          break;
        case "acceleration":
          this.profile.set("accelerationDebug", !this.profile.settings.accelerationDebug);
          break;
        case "speedDebug":
          this.option("speedDebug", !this.profile.settings.speedDebug);
          break;
        case "inertia":
          this.profile.set("inertiaDebug", !this.profile.settings.inertiaDebug);
          break;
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
          this.profile.sync();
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
        case "archive":
          if (this.screen==="trial") this.show("archive");
          break;
        case "playSaved":
          if(this.screen!=="archive")return;
          if(!SeaRace.archive.open(this,this.archiveRows[Number(value)])) {
            this.show("archive");
            return;
          }
          this.reel=new SeaRace.Reel(this,"archive");
          this.show("reel");
          break;
        case "exportSaved":
          if(this.screen==="archive"&&!SeaRace.archive.download(this,this.archiveRows[Number(value)]))
            this.notify(SeaRace.i18n.t("Сохранение недоступно"));
          break;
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
        case "restorePicture":
          if (!["race", "pause"].includes(this.screen) || this.renderer.loss) return;
          // A compositor can display an old frame even when GPU readback
          // looks fine. Give the player a fresh surface for this tab.
          this.renderer.reveal();
          this.renderer.fallback(true);
          this.renderer.onReady(true);
          this.governor.reset();
          this.last = null;
          this.dirty = true;
          break;
        case "launch":
          if (choose.includes(this.screen)) this.start(this.config());
          break;
        case "restart":
          if (["race", "pause", "result"].includes(this.screen)) {
            if (this.session.finished && this.session.config.mode === "career") this.show("career");
            else this.start({ ...this.session.config, riderMass: this.profile.settings.riderMass });
          }
          break;
        case "sprint":
          if ((this.screen === "single" || this.screen === "trial") &&
              SeaRace.venues.get(SeaRace.tracks[this.options.index].id)?.sprint) {
            this.options.sprint = !this.options.sprint;
            this.profile.save();
            this.show(this.screen);
            this.panel.querySelector('[data-action="sprint"]')?.focus({preventScroll:true});
          }
          break;
        case "track":
          this.route(this.choices.nextTrack(this.routeOptions.index, Number(value)));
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
          if (s.paused) SeaRace.pauseView.updateHelmet(this.panel, s, action);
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
      this.profile.sync();
      if (key.startsWith("waveBit")) {
        const bit=1<<Number(key.slice(7)), mask=this.profile.settings.waveMask;
        this.profile.set("waveMask",value ? mask|bit : mask&~bit);
        return;
      }
      if (key.startsWith("balanceBit")) {
        const bit = 1 << Number(key.slice(10));
        const mask = this.profile.settings.balanceMask;
        this.profile.set("balanceMask", value ? mask | bit : mask & ~bit);
        return;
      }
      if (key === "stabilization" && this.session)
        SeaRace.balanceControl.profile(this.session.player, value);
      if (key === "language") {
        if (!SeaRace.i18n.valid(value)) return;
        this.profile.set(key, value);
        SeaRace.i18n.use(value);
        this.panels.render("settings");
        this.dirty = true;
        return;
      }
      if (key === "index") this.route(Number(value));
      else if (this.screen==="demo" && (key==="waveCourse" || key==="waveProfile")) this.driveOptions[key]=value;
      else if (key === "weather" && (this.screen === "single" || this.screen === "trial")) {
        this.options.variableWeather = value === "dynamic";
        if (!this.options.variableWeather) this.options.weather = value;
      }
      else if (key === "weather" || key === "reverse") this.routeOptions[key] = value;
      else if (key === "laps") this.options.laps = +value;
      else {
        const numeric = Object.hasOwn(SeaRace.steering.ranges, key) || Object.hasOwn(SeaRace.cameraSettings.ranges, key)
          || ["waveShake", "sprayDensity", "motionBlur", "turboBlur", "camera", "riderMass", "fpsLimit"].includes(key);
        const volume = key === "volume" || key.endsWith("Volume");
        const val = volume ? value / 100 : numeric ? Number(value) : value;
        this.profile.set(key, val);
        if (key === "quality" || key === "waveDetail" || key === "fpsLimit" || key === "dynamicResolution") {
          this.governor.reset();
          this.governor.struggling = 0;
          this.dirty = true;
        }
        if (SeaRace.pacing.lightKeys.includes(key)) this.dirty = true;
        if (key === "lensDrops" || key === "sprayDensity") {
          if (key === "lensDrops" && !val) this.effects.clearLens();
          this.dirty = true;
        }
        if(key==="helmTilt"||key==="helmStick")this.input.helm.configure(key==="helmTilt");
        if (val && key.endsWith("Debug") && this.screen === "settings") {
          for (const box of this.panel.querySelectorAll('input[type="checkbox"][data-option$="Debug"]'))
            box.checked = this.profile.settings[box.dataset.option];
        }
        if (volume || key === "sound" || key === "music") {
          if (this.profile.settings.sound) this.audio.unlock();
          this.audio.apply();
        }
      }
      if (this.screen === "knockout" && key === "sound") this.panels.refreshKnockout();
      if (this.screen === "knockout" && key === "difficulty") {
        // The level changes the course length and the prizes. Keep the open
        // sheet, so it does not replay its entrance, and the camera's clock.
        const { t } = this.preview;
        this.previewRace();
        this.preview.t = t;
        this.renderer.reset();
        this.panels.refreshKnockout();
        this.toolbar();
        this.dirty = true;
        return;
      }
      if (this.screen !== "demo" && ["weather", "reverse", "laps"].includes(key)) this.profile.save();
      if (
        choose.includes(this.screen) &&
        ["index", "weather", "careerCycle", "reverse", "laps", "difficulty", "ghost", "waveCourse", "waveProfile"].includes(key)
      ) {
        const scroll = this.panel.querySelector(".sheet-main").scrollTop;
        this.show(this.screen);
        this.panel.querySelector(".sheet-main").scrollTop = scroll;
        this.panel.querySelector(`[data-option="${key}"]`)?.focus({ preventScroll: true });
      } else this.toolbar();
      this.dirty = true;
    }
    // Effects and diagnostic instruments must not interrupt the path from
    // simulation to camera. Report each failed operation once per race.
    optional(target, method, a, b, c) {
      if (this.unavailable?.get(target)?.has(method)) return;
      try {
        target[method](a, b, c);
      } catch (error) {
        const failed = this.unavailable ??= new Map();
        if (!failed.has(target)) failed.set(target, new Set());
        failed.get(target).add(method);
        console.warn("Race", target.constructor.name, method, error);
      }
    }
    update(dt, input) {
      const s = this.session;
      if (this.pendingStart?.counter) this.applyPendingStart(dt);
      if (this.screen === "race" && !this.renderer.loss) {
        s.advance(s.frameTime(dt), input);
        for (const e of s.events) {
          if (e.type === "recover") this.renderer.reset();
          if (e.type === "land" || e.type === "waveLand" || e.type === "waveHit") this.effects.spray(s, e.impact);
          this.optional(this.hud, "event", s, e);
          if (e.type === "fall" && e.capsize) this.effects.spray(s, .55 + .45 * e.impact);
          this.optional(this.audio, "play", e.type, e, s.race.water.config.wave_audio_intensity);
        }
        this.optional(this.hud, "update", s, this.input.hasPad);
        this.optional(this.accelerationView, "update", s);
        this.optional(this.brakingView, "update", s);
        this.optional(this.cornerView, "update", s);
        this.optional(this.input.helm, "feedback", s);
        if (s.finished) {
          this.finishedTime = 0;
          this.show("result");
        }
      }
      if (this.courseLoader.starting) return;
      if (!this.reel) this.optional(this.audio, "update", s);
      else if (!this.reel.clip.playing && this.audio.world) this.audio.leave();
    }
    compose(dt) {
      if (this.reel) return this.reel.frame(dt);
      if (this.screen === "garage") return this.garage.frame(dt);
      const s = this.cameraDemo || this.session || this.preview;
      const c = s.config;
      let t, mode, weather;
      if (this.cameraDemo) {
        mode = "race";
        t = s.renderTime;
        weather = s.weather;
      } else if (this.preview) {
        mode = "preview";
        t = this.preview.t += dt;
        const sky = SeaRace.forecast.variable(c) ? "clear" : this.sheet?.previewWeather ?? c.forecast?.[0] ?? c.weather;
        weather = SeaRace.weather.at(sky, t);
        SeaRace.waveRace.update(s.race,s.track,t,dt,weather);
      } else {
        mode = s.finished ? "finish" : "race";
        if (s.finished) this.finishedTime += dt;
        t = s.renderTime + this.finishedTime;
        // Use the interpolated race clock here and on replay. The first
        // three seconds belong to the starting countdown.
        weather = s.climate?.ids || s.finished
          ? SeaRace.forecast.at(s.climate, t - 3)
          : s.weather;
      }
      return {
        ...c,
        helmetFit: s.hinges?.at(t) ?? c.helmetFit,
        t,
        mode,
        weather,
        track: s.track,
        water: s.race.water,
        buoys: s.race?.buoys,
        racers: s.racers,
        shift: this.shift,
        gates: s.circuit?.gates,
        passTarget: mode === "race" ? s.marker : null,
        replayWake: this.cameraDemo?.wake ?? (c.mode === "demo" ? this.drives.wake : null),
        colors: [rgb(c.look.colors.body), ...colors],
        countdown: s.prestart || 0,
        ghost: s.ghost,
      };
    }
    draw(dt, capture = false, elapsed = dt, pulse = dt) {
      const render = this.graphics && !this.renderer.loss;
      const settings = this.profile.settings;
      const paused = !!this.cameraPreview || (this.session?.paused && !this.reel && this.screen !== "garage");
      const fps = byId("fps");
      const audible = render && !paused && !this.cameraPreview && (this.reel
        ? this.reel.clip.playing
        : this.screen === "race" || !!this.preview);
      if (!capture && !audible) this.weatherAudio?.stop();
      fps.hidden = !settings.fps || !render || !!this.cameraPreview;
      if (!render || (!capture && !this.dirty && !this.cameraDemo?.playing && (paused || this.reel?.settled))) {
        if (!capture && !this.renderer?.loss) this.governor.noteCadence(dt, true);
        return;
      }
      // The next animation frame restores the normal size, even for an idle replay.
      this.dirty = capture;
      const automatic = settings.quality === "auto";
      if (automatic && !capture)
        this.governor.configure(this.renderer.name, innerWidth, innerHeight, devicePixelRatio || 1);
      if (capture) this.last = null;
      else if (!paused)
        this.governor.sample(dt, automatic, this.screen === "race" && !this.session.prestart, elapsed, pulse, this.governor.limit(settings));
      const demoDt = this.cameraDemo?.advance(dt) ?? 0;
      const frame = this.compose(paused ? 0 : dt);
      if (this.screen === "race" && this.session.gridModels) frame.gridModels = this.session.gridModels;
      if (!capture && audible) {
        this.weatherAudio ??= new SeaRace.WeatherAudio(this.audio);
        this.optional(this.weatherAudio, "update", frame.weather, frame.mode === "preview");
      }
      Object.assign(frame, this.governor.read(settings.quality), {
        capture,
        reduceMotion: this.reduced,
        cameraSettings: settings,
        waveDetail: settings.waveDetail,
        waveShake: settings.waveShake/100,
        lensDrops: settings.lensDrops,
        lightSettings: settings,
        fixedResolution: automatic && settings.dynamicResolution === false && !capture && frame.mode !== "garage",
        motionBlur: settings.motionBlur / 100,
        turboBlur: settings.turboBlur / 100,
        view: settings.camera,
        aspect: innerWidth / innerHeight,
      });
      if (capture || frame.fixedResolution) frame.resolution = 1;
      const spray = (settings.sprayDensity ?? 100) / 100;
      if (frame.replayWake) frame.replayWake.setDensity(spray);
      if (this.cameraPreview) {
        // The stationary view needs the exact lens position for each drag.
        // Only the moving view carries the same springs between frames.
        frame.mode = "race";
        frame.countdown = 0;
        frame.cameraSettings = this.cameraPreview;
        frame.previewCamera = this.cameraDemo?.camera ?? new SeaRace.Camera();
        frame.motionBlur = frame.turboBlur = 0;
        if (this.cameraDemo) SeaRace.Settings.updateMotion(this.panel, this.cameraDemo);
        this.renderer.render(frame, demoDt);
        return;
      }
      if (frame.mode === "race" && !frame.replayWake) {
        const density = frame.quality === "lite" ? .28 : frame.quality === "low" ? .48 :
          frame.quality === "medium" ? .74 : frame.quality === "ultra" ? 1 : .9;
        this.wake.setDensity(density * spray);
      }
      const diagnostics=this.screen==="race" && !capture ? this.session?.waveLog : null;
      const meter = diagnostics?.meter;
      meter?.begin(this.renderer.backend);
      let camera, complete = false;
      try {
        camera = this.renderer.render(frame, paused ? 0 : (frame.motionDt ?? dt),diagnostics);
        if (this.reel && !capture) this.audio.playback(frame, this.reel.clip, camera, this.profile);
        if (this.reel && !capture) this.audio.studio?.playback(frame,this.reel.clip,camera);
        if (!camera) return;
        if (!capture && this.preview && frame.mode === "preview") this.prepareRival(this.preview);
        if (!capture && this.screen === "race" && this.session.gridModels)
          this.session.gridModels = null;
        if (this.courseLoader.starting && !capture && this.screen === "race") {
          if (frame.racers.length > 1) this.gridSeen = true;
          this.courseLoader.finishGrid();
          this.last = null;
          this.optional(this.audio, "play", "beep");
        }
        const celebrate =
          this.screen === "result" && (!this.session.result?.knockout || this.session.result.place === 1);
        this.effects.draw(frame, celebrate ? this.finishedTime : 0, camera, this.renderer.canvas,
          this.renderer.backend.refraction);
        complete = true;
      } finally {
        meter?.finish(diagnostics, this.renderer.backend, frame, elapsed, this.governor.fps, complete);
      }
      this.cornerView.drawScene?.(this.session,camera,frame.racers[0],this.screen==="race"&&!capture);
      if (this.screen === "race" && !capture)
        this.inertiaView.draw(this.session, camera, frame.racers[0], settings.inertiaDebug);
      if (this.screen === "race" && !capture) {
        if (this.waveView || settings.waveDebug || this.session.race.water.debug)
          (this.waveView ??= new SeaRace.WaveView()).update(this.session,camera,frame);
        if (settings.balanceDebug) {
          this.balanceScene.hidden = false;
          SeaRace.BalanceView.draw(this.balanceScene, camera, frame.racers[0], this.session.player, settings.balanceMask);
        } else if (!this.balanceScene.hidden) this.balanceScene.hidden = true;
      }
      if (capture) return this.renderer.canvas;
      if (!fps.hidden) {
        const label = `${this.governor.fps || "…"} FPS · ${this.renderer.canvas.width}×${this.renderer.canvas.height}`;
        if (fps.textContent !== label) fps.textContent = label;
      }
    }
    nextFrame() {
      const id = requestAnimationFrame(t => {
        if (this.frameRequest === id) this.tick(t);
      });
      this.frameRequest = id;
    }
    // A visible tab can stop receiving animation callbacks while the
    // speedometer and sound are already on screen. Replace only the
    // outstanding request until regular callbacks take over.
    checkAnimation() {
      if (document.hidden || this.screen !== "race") return;
      const now = performance.now();
      const idle = now - this.lastFramePair;
      const late = idle >= animationTimeout;
      this.frameGuard = setTimeout(() => this.checkAnimation(), late ? 33 : 500 - idle);
      if (late) {
        cancelAnimationFrame(this.frameRequest);
        this.tick(now, true);
      }
    }
    tick(t, rescue = false) {
      this.nextFrame();
      if (document.hidden) return;
      if (this.screen === "race") {
        // A callback can repeat a timestamp or predate the last timer
        // frame. Keep the clock and pending input intact, and let the
        // timer take over if callbacks keep arriving without progress.
        if (!Number.isFinite(t) || (this.last !== null && t <= this.last)) return;
        if (!rescue) {
          // One isolated frame shouldn't interrupt timer-driven motion.
          const now = performance.now();
          if (now - this.lastAnimation < animationTimeout) this.lastFramePair = now;
          this.lastAnimation = now;
        }
      }
      if (this.courseLoader.starting) {
        this.last = null;
        if (this.courseLoader.hold) {
          this.courseLoader.hold = false;
          return;
        }
      }
      const waiting=this.graphics && !this.renderer.loss && this.screen!=="garage" && !this.reel
        && this.courseLoader.wait((this.cameraDemo || this.session || this.preview)?.track);
      if(waiting) {
        this.last=null;
        return;
      }
      if (this.screen === "race" && this.courseLoader.starting)
        document.body.classList.remove("course-busy");
      const elapsed = this.last === null ? 0 : Math.max(0, (t - this.last) * 0.001);
      const dt = Math.min(0.25, elapsed);
      this.last = t;
      const log=this.screen==="race" && this.session?.waveLog;
      const measure = this.screen === "race" && this.profile.settings.fps;
      const grid = this.screen === "race" && this.session.prestart > 0 && this.session.prestart < 2.5 &&
        this.profile.settings.quality === "auto" && this.session.race.racers.length > 1 &&
        this.graphics && !this.renderer.loss;
      const start = log || measure || grid ? performance.now() : 0;
      const input = this.input.read();
      // The gamepad can start a different race during read().
      if (this.courseLoader.starting && this.last === null) return;
      this.update(dt, input);
      if (this.audio.studio && !this.courseLoader.starting) this.optional(this.audio.studio, "frame", this);
      const updated = measure ? performance.now() : 0;
      const gate = this.frameLimit;
      const limit = this.governor.limit(this.profile.settings);
      if (limit || gate.rate) {
        const idle = !this.graphics || this.renderer.loss || this.cameraPreview ||
          (this.session?.paused && !this.reel && this.screen !== "garage") || this.reel?.settled;
        if (!gate.due(elapsed, idle ? 0 : limit, this.dirty)) return;
        this.draw(Math.min(.25, gate.elapsed), false, gate.elapsed, Math.min(.25, gate.pulse));
      } else this.draw(dt, false, elapsed);
      if (log || measure || grid) {
        const end = performance.now();
        if (log) log.cpuFrameMs = end - start;
        if (measure) SeaRace.pacing.recordFrame(start, updated, end, dt > 0);
        if (grid && this.screen === "race" && this.session.prestart > 0) this.governor.gridLoad(end - start);
      }
    }
  }

  new Game();
})();
