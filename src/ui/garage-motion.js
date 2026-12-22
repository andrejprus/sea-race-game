"use strict";

SeaRace.GarageMotion = class GarageMotion {
  constructor() {
    this.progress = 1;
  }
  // The actual choice and its price change synchronously. A previous visual
  // loadout lives only until the two renders meet. Never defer a purchase.
  select(garage) {
    const { id: vehicle, tuning, gear, look, previewFit: helmetFit, rider } = garage;
    // Only a geometry or material change requires a second render. The lens
    // and chin bar pivot on the existing shell, even during a new purchase.
    const key = JSON.stringify({
      vehicle,
      tuning,
      gear,
      look,
      rider,
      helmetFit: SeaRace.headgear.key(helmetFit),
    });
    const ease =
      !garage.app.reduced && !garage.pickers.dialog && !["paint", "decals"].includes(garage.tab);
    const previous = this.current;
    if (previous?.key === key) {
      const old = previous.view.helmetFit;
      if (!ease || !garage.fittingHead) this.hinge = null;
      else if (old.flip !== helmetFit.flip || old.position !== helmetFit.position) {
        this.hinge = { from: this.head(old, garage.time), start: garage.time };
      }
      previous.view.helmetFit = { ...helmetFit };
      return;
    }
    if (this.hinge) {
      previous.view.helmetFit = this.head(previous.view.helmetFit, garage.time);
      this.hinge = null;
    }
    const returning = this.outgoing?.key === key;
    // Keep an immutable visual description while sliders mutate the look.
    const view = JSON.parse(key);
    view.helmetFit = { ...helmetFit };
    view.colors = [SeaRace.fleet.rgb(look.colors.body)];
    this.current = { key, view };
    if (!ease || !previous) return this.finish();
    if (returning) {
      if (garage.fittingHead) {
        this.hinge = { from: this.outgoing.view.helmetFit, start: garage.time };
      }
      this.outgoing = previous;
      this.progress = 1 - this.progress;
    } else {
      if (!this.outgoing || this.progress >= 0.5) this.outgoing = previous;
      this.progress = 0;
    }
  }
  head(fit, time, reduced = false) {
    if (!this.hinge) return fit;
    const age = time - this.hinge.start;
    if (reduced || age >= 0.45) {
      this.hinge = null;
      return fit;
    }
    return SeaRace.wardrobe.hingePose(fit, this.hinge.from, age);
  }
  finish(stopHinge = false) {
    if (stopHinge) this.hinge = null;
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
