"use strict";

// Keep the real menu mounted. Opacity can reverse mid-fade, the old controls
// leave the tab order immediately, and no timer can close a newly opened page.
SeaRace.MainMenu = class MainMenu {
  constructor(home, panel) {
    this.home = home;
    home.querySelector("#gameVersion").textContent = SeaRace.version;
    this.panel = panel;
    this.toolbar = document.querySelector(".toolbar");
    this.fade = null;
  }

  transition(from, to, reduced) {
    const { home, panel } = this;
    const back = to === "home";
    home.inert = !back;
    panel.inert = back;
    this.toolbar.inert = !back && to !== "race";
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
