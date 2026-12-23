"use strict";

// Keep the real menu mounted. Opacity can reverse mid-fade, the old controls
// leave the tab order immediately, and no timer can close a newly opened page.
SeaRace.MainMenu = class MainMenu {
  // Start decoding as soon as the document is parsed, while the rest of the game loads.
  static prepareArt() {
    const cover = new Image();
    cover.src = document.getElementById("coverArt").href;
    const logo = document.querySelector(".wordmark img");
    const decode = async (image) => {
      if (image.decode) return image.decode();
      if (image.complete) return;
      await new Promise(resolve => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    };
    return { cover, logo, ready: Promise.allSettled([decode(cover), decode(logo)]) };
  }

  constructor(home, panel) {
    this.home = home;
    for (const button of home.querySelectorAll(".modes button")) {
      const surface = document.createElement("span");
      surface.className = "mode-surface";
      const arrow = document.createElement("span");
      arrow.dataset.icon = "next";
      surface.append(...button.children, arrow);
      button.replaceChildren(surface);
    }
    home.querySelector("#gameVersion").textContent = SeaRace.version;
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
    const { cover, logo, ready: art } = SeaRace.MainMenu.art;
    const fonts = document.fonts?.ready;
    SeaRace.loading?.menu(art, fonts);
    const ready = Promise.all([art, fonts]);
    let timer;
    // A stalled optional image or font must not lock the controls indefinitely.
    const timeout = new Promise(resolve => {
      timer = setTimeout(resolve, 5000);
    });
    await Promise.race([ready, timeout]);
    clearTimeout(timer);

    // Keep the first view stable even if a timed-out resource arrives later.
    if (!cover.naturalWidth) document.getElementById("cover").classList.add("no-photo");
    if (!logo.naturalWidth) logo.replaceWith(logo.alt);
    if (document.fonts?.status === "loading") this.home.classList.add("system-font");
    SeaRace.MainMenu.art = null;
    SeaRace.loading?.finish();
    const loader = this.loading;
    this.loading = null;
    this.home.inert = this.toolbar.inert = false;
    loader.inert = true;
    if (document.body.classList.contains("reduced") || !loader.animate) {
      loader.remove();
      return;
    }
    // Dim the outgoing title first so the two wordmarks don't compete mid-fade.
    const fade = loader.animate(
      [
        { opacity: 1, filter: "brightness(1)" },
        { opacity: 0.96, filter: "brightness(.15)", offset: 0.32 },
        { opacity: 0, filter: "brightness(.15)" },
      ],
      { duration: 320, easing: "cubic-bezier(.32,.08,.19,1)", fill: "forwards" },
    );
    fade.onfinish = fade.oncancel = () => loader.remove();
  }

  transition(from, to, reduced) {
    const { home, panel } = this;
    const back = to === "home";
    home.inert = !back || !!this.loading;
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
