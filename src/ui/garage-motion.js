"use strict";

SeaRace.GarageMotion = class GarageMotion {
  constructor() {
    this.progress = 1;
  }
  // The actual choice and its price change synchronously. A previous visual
  // loadout lives only until the two renders meet. Never defer a purchase.
  select(garage) {
    const { id: vehicle, tuning, gear, look, helmetFit, rider } = garage;
    const state = { vehicle, tuning, gear, look, helmetFit, rider };
    const key = JSON.stringify(state);
    if (this.current?.key === key) return;
    const ease =
      !garage.app.reduced && !garage.pickers.dialog && !["paint", "decals"].includes(garage.tab);
    const previous = this.current;
    const returning = this.outgoing?.key === key;
    // Keep an immutable visual description while sliders mutate the look.
    this.current = { key, view: { ...JSON.parse(key), colors: [SeaRace.fleet.rgb(look.colors.body)] } };
    if (!ease || !previous) return this.finish();
    if (returning) {
      this.outgoing = previous;
      this.progress = 1 - this.progress;
    } else {
      if (!this.outgoing || this.progress >= 0.5) this.outgoing = previous;
      this.progress = 0;
    }
  }
  finish() {
    this.progress = 1;
    this.outgoing = null;
  }
  sample(dt, reduced) {
    if (!this.outgoing) return null;
    this.progress = Math.min(1, this.progress + Math.max(0, dt) / 0.34);
    if (reduced || this.progress >= 1) {
      this.finish();
      return null;
    }
    const t = this.progress;
    return { from: this.outgoing.view, weight: 1 - t * t * (3 - 2 * t) };
  }
  // Garage controls are recreated after a choice. Animate the replacement
  // in place, keeping the hit area, layout and keyboard focus unchanged.
  feedback(el, action, value) {
    const match = [...el.querySelectorAll("button[data-action]")].find(
      (b) => b.dataset.action === action && (b.dataset.value ?? "") === String(value ?? ""),
    );
    if (!match?.animate) return;
    if (action === "tab") match.classList.add("just-chosen");
    match.animate(
      [
        {
          boxShadow: "inset 0 0 0 1px #b4fcff4f, inset 0 0 16px #75ebff19",
          filter: "brightness(1.02)",
        },
        {
          boxShadow: "inset 0 0 0 1px #b4fcff81, inset 0 0 22px #75ebff25",
          filter: "brightness(1.14)",
          offset: 0.25,
        },
        { boxShadow: getComputedStyle(match).boxShadow, filter: "brightness(1)" },
      ],
      { duration: 380, easing: "cubic-bezier(.27,.58,.2,1)" },
    );
  }
};
