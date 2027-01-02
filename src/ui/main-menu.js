"use strict";

// Keep the real menu mounted. Opacity can reverse mid-fade, the old controls
// leave the tab order immediately, and no timer can close a newly opened page.
SeaRace.MainMenu = class MainMenu {
  // The host stamps the same version on the page and its photographs.
  // An open tab learns about a release from its normal photo requests.
  static observeRelease(response) {
    const version = response.ok && response.headers.get("X-Sea-Race-Version");
    if (!/^[0-9]{2}\.[0-9]{2}$/.test(version)) return null;
    MainMenu.siteVersion = version;
    MainMenu.checkedAt = Date.now();
    MainMenu.markRelease();
    return version;
  }

  static markRelease() {
    if (!MainMenu.siteVersion || !SeaRace.version) return;
    const link = document.querySelector("#home .game-version");
    const newer = MainMenu.siteVersion > SeaRace.version;
    if (newer === link.classList.contains("new-release")) return;
    link.classList.toggle("new-release", newer);
    link.dataset.hint = newer ? "Доступно обновление" : "Обновления";
    link.setAttribute("aria-label", link.dataset.hint);
  }

  // Other hosts opt in with a version header. Local and APK play stay offline.
  static canCheckRelease() {
    return location.origin === "https://searace.prus.dev" || !!MainMenu.siteVersion;
  }

  static checkRelease(force = false) {
    if (!MainMenu.canCheckRelease()) return null;
    if (MainMenu.versionRequest) return MainMenu.versionRequest;
    const now = Date.now();
    const age = now - MainMenu.checkedAt;
    if (!force && age >= 0 && age < 60000) return MainMenu.siteVersion;
    MainMenu.checkedAt = now;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    MainMenu.versionRequest = fetch("index.html", {
      method: "HEAD", cache: "no-store", signal: controller.signal,
    })
      .then(MainMenu.observeRelease)
      .catch(() => null)
      .finally(() => {
        clearTimeout(timeout);
        MainMenu.versionRequest = null;
      });
    return MainMenu.versionRequest;
  }

  static async decode(image) {
    if (image.decode) return image.decode();
    if (image.complete) return;
    await new Promise(resolve => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
    });
  }

  // Decode the next image away from the screen. One URL serves the loader,
  // the home screen and the APK preview, also on servers that send no-store.
  static async photograph(id, signal, priority) {
    const url = id ? "assets/art/covers/" + String(id).padStart(3, "0") + ".avif"
      : document.getElementById("coverArt").dataset.fallback;
    let blob;
    try {
      if (location.protocol === "https:" || location.protocol === "http:") {
        const response = await fetch(url, { signal, priority });
        if (!response.ok) return null;
        MainMenu.observeRelease(response);
        const bytes = await response.blob();
        // Some offline WebViews do not identify AVIF from the extension.
        const type = id ? "image/avif" : "image/webp";
        blob = URL.createObjectURL(bytes.type === type ? bytes : bytes.slice(0, bytes.size, type));
      }
      if (!signal.aborted) {
        const image = new Image();
        image.src = blob || url;
        // Aborting fetch alone cannot interrupt decode() or a file URL.
        const cancelled = new Promise(resolve => signal.addEventListener("abort", resolve, { once: true }));
        await Promise.race([MainMenu.decode(image), cancelled]);
        if (image.naturalWidth && !signal.aborted) return image;
      }
    } catch {
      // Keep the displayed frame when a transfer or a decode fails.
    }
    if (blob) URL.revokeObjectURL(blob);
    return null;
  }

  static showPhoto(id, image) {
    const cover = document.getElementById("coverArt");
    cover.src = image.src;
    cover.dataset.frame = String(id);
    const style = document.documentElement.style;
    style.setProperty("--hull-left", SeaRace.covers.wake[id][4]);
    style.setProperty("--cover-art", 'url("' + image.src + '")');
    document.getElementById("cover").classList.remove("no-photo");
  }

  // Give subsequent shots the same transfer budget as the first one.
  // The menu has its own, shorter deadline for unlocking the controls.
  static async loadPhoto(ids, controller, priority) {
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      for (const id of ids) {
        if (controller.signal.aborted) break;
        const image = await MainMenu.photograph(id, controller.signal, priority);
        if (image) return { id, image };
      }
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  static prepareArt() {
    const cover = document.getElementById("coverArt");
    const logo = document.querySelector(".wordmark img");
    const picture = MainMenu.loadPhoto([SeaRace.covers.pick(), 0], new AbortController(), "high").then(photo => {
      if (photo) MainMenu.showPhoto(photo.id, photo.image);
    });
    const ready = Promise.allSettled([picture, MainMenu.decode(logo)]);
    return { cover, logo, picture, ready };
  }

  motionAllowed() {
    return !this.reduced.matches && !document.body.classList.contains("reduced");
  }

  // Photos normally supply the version for free. When the menu is still,
  // check just the headers after a minute, without fetching another image.
  scheduleRelease() {
    clearTimeout(this.releaseTimer);
    if (this.loading || !MainMenu.canCheckRelease()) return;
    const now = Date.now();
    this.menuOpenedAt ??= now;
    if (document.hidden || this.offline || document.body.dataset.screen !== "home") return;
    const age = now - (MainMenu.checkedAt ?? this.menuOpenedAt);
    const due = age >= 60000 || age < 0;
    if (due) MainMenu.checkRelease();
    this.releaseTimer = setTimeout(() => this.scheduleRelease(), due ? 60000 : 60000 - age);
  }

  schedulePhoto(returning = false) {
    clearTimeout(this.photoTimer);
    this.photoRequest?.abort();
    this.photoRequest = null;
    this.scheduleRelease();
    if (this.loading || this.waitingForPhoto || document.body.dataset.screen !== "home" ||
        navigator.connection?.saveData || (!returning && !this.motionAllowed())) {
      this.photoDue = 0;
      return;
    }
    // Keep the deadline while away. On resume, catch up by one shot only.
    const now = Date.now();
    if (returning || !this.photoDue) this.photoDue = now + (returning ? 650 : 12000);
    if (document.hidden || this.offline) return;
    this.photoTimer = setTimeout(() => this.rotatePhoto(), Math.max(0, this.photoDue - now));
  }

  async rotatePhoto() {
    const request = new AbortController();
    this.photoRequest = request;
    const frame = document.getElementById("coverArt").dataset.frame;
    const id = this.pendingPhoto ??= SeaRace.covers.pick(frame === undefined ? undefined : Number(frame));
    const photo = await MainMenu.loadPhoto([id], request, "low");
    if (this.photoRequest !== request) {
      if (photo?.image.src.startsWith("blob:")) URL.revokeObjectURL(photo.image.src);
      return;
    }
    this.photoRequest = null;
    this.pendingPhoto = null;
    this.photoDue = 0;
    if (photo) this.replacePhoto(id, photo.image);
    this.schedulePhoto();
  }

  replacePhoto(id, image) {
    const cover = document.getElementById("cover");
    const previous = document.getElementById("coverArt").src;
    const release = () => {
      if (previous.startsWith("blob:")) URL.revokeObjectURL(previous);
    };
    if (previous && this.motionAllowed() && cover.animate) {
      // Keep the outgoing crop and halo together. Different hulls do not
      // occupy exactly the same part of their photographs.
      const old = document.createElement("div");
      old.className = "cover-prior";
      const halo = document.createElement("div");
      halo.className = "cover-halo";
      old.append(halo);
      const crop = getComputedStyle(cover, "::before");
      for (const key of ["width", "height", "top", "right"]) {
        old.style.setProperty("--frame-" + key, crop[key]);
      }
      for (const key of ["--cover-art", "--hull-left"]) {
        old.style.setProperty(key, document.documentElement.style.getPropertyValue(key));
      }
      cover.append(old);
      const fade = old.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 780, easing: "ease-in-out", fill: "forwards",
      });
      fade.onfinish = fade.oncancel = () => {
        old.remove();
        release();
      };
    } else release();
    MainMenu.showPhoto(id, image);
  }

  constructor(home, panel) {
    this.home = home;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => this.schedulePhoto();
    document.addEventListener("visibilitychange", reset);
    this.reduced.addEventListener?.("change", reset);
    if (location.protocol !== "file:" && location.hostname !== "appassets.androidplatform.net") {
      this.offline = !navigator.onLine;
      const network = () => {
        this.offline = !navigator.onLine;
        reset();
      };
      window.addEventListener("offline", network);
      window.addEventListener("online", network);
    }
    const connection = navigator.connection;
    let saving = connection?.saveData;
    connection?.addEventListener?.("change", () => {
      if (connection.saveData === saving) return;
      saving = connection.saveData;
      reset();
    });
    for (const button of home.querySelectorAll(".modes button")) {
      const surface = document.createElement("span");
      surface.className = "mode-surface";
      const arrow = document.createElement("span");
      arrow.dataset.icon = "next";
      surface.append(...button.children, arrow);
      button.replaceChildren(surface);
    }
    home.querySelector("#gameVersion").textContent = SeaRace.version;
    MainMenu.markRelease();
    this.panel = panel;
    this.toolbar = document.querySelector(".toolbar");
    this.loading = document.getElementById("loading");
    this.fade = null;
  }

  async reveal() {
    // Let the language observer finish updating the saved career label before
    // asking the browser which font subsets the final layout actually needs.
    await Promise.resolve();
    void this.home.offsetWidth;
    const { logo, cover, picture, ready: art } = SeaRace.MainMenu.art;
    const fonts = document.fonts?.ready;
    SeaRace.loading?.menu(art, fonts);
    const ready = Promise.allSettled([art, fonts]);
    let timer;
    // A stalled optional image or font must not lock the controls indefinitely.
    const timeout = new Promise(resolve => {
      timer = setTimeout(resolve, 5000);
    });
    await Promise.race([ready, timeout]);
    clearTimeout(timer);

    // Let the player use the controls while the selected shot is in flight.
    // Neither a quick return nor the slideshow may overtake that shot.
    if (!cover.dataset.frame) {
      document.getElementById("cover").classList.add("no-photo");
      this.waitingForPhoto = true;
      const resume = () => {
        this.waitingForPhoto = false;
        this.schedulePhoto();
      };
      picture.then(resume, resume);
    }
    if (!logo.naturalWidth) logo.replaceWith(logo.alt);
    if (document.fonts?.status === "loading") this.home.classList.add("system-font");
    SeaRace.MainMenu.art = null;
    if (SeaRace.loading?.finish() === false) return;
    const loader = this.loading;
    this.loading = null;
    this.schedulePhoto();
    this.home.inert = this.toolbar.inert = false;
    loader.inert = true;
    if (document.body.classList.contains("reduced") || matchMedia("(prefers-reduced-motion: reduce)").matches || !loader.animate || !loader.querySelector(".load-status")) {
      loader.remove();
      return;
    }
    // Keep exposure constant as the two screens share a single photograph.
    loader.querySelector(".load-status").animate(
      { opacity: [1, 0] },
      { duration: 105, fill: "forwards" },
    );
    const fade = loader.animate(
      { opacity: [1, 0] },
      { delay: 75, duration: 245, easing: "cubic-bezier(.32,.08,.19,1)", fill: "forwards" },
    );
    const remove = () => {
      clearTimeout(deadline);
      loader.remove();
    };
    const deadline = setTimeout(remove, 550);
    fade.onfinish = fade.oncancel = remove;
  }

  transition(from, to, reduced) {
    const { home, panel } = this;
    const back = to === "home";
    this.schedulePhoto(back && from !== to);
    home.inert = !back || !!this.loading;
    // At the start signal the course must be visible even if the browser
    // suspended the menu fade. Keep both layers out of the race entirely.
    home.hidden = to === "race";
    document.getElementById("cover").hidden = to === "race";
    panel.inert = back;
    this.toolbar.inert = !!this.loading || (!back && to !== "race");
    const opacity = this.fade ? getComputedStyle(panel).opacity : "1";
    this.fade?.cancel();
    this.fade = null;
    const retire = () => {
      panel.hidden = back || to === "race";
      panel.replaceChildren();
    };
    const soften = !reduced && typeof panel.animate === "function";
    if (back && !panel.hidden && soften) {
      // Preserve the actual outgoing sheet long enough to fade it away.
      const fade = panel.animate([{ opacity }, { opacity: 0 }], {
        duration: 190,
        easing: "cubic-bezier(.27,.1,.25,1)",
        fill: "forwards",
      });
      this.fade = fade;
      fade.onfinish = () => {
        if (this.fade !== fade) return;
        retire();
        fade.cancel();
        this.fade = null;
      };
      return;
    }
    retire();
    if (from === "home" && !panel.hidden && soften) {
      this.fade = panel.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 280,
        delay: 74,
        fill: "backwards",
        easing: "cubic-bezier(.32,.08,.19,1)",
      });
    }
  }
};

SeaRace.MainMenu.art = SeaRace.MainMenu.prepareArt();
