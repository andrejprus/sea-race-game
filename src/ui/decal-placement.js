"use strict";

SeaRace.DecalPlacement = (() => {
  const { icon } = SeaRace;
  const { areas, shapes } = SeaRace.customize;
  const keys = ["area", "x", "y", "size", "angle"];
  const same = (a, b) => keys.every((key) => a[key] === b[key]);
  const position = ({ area, x, y, size, angle }) => ({ area, x, y, size, angle });
  const control = (key, title, min, max) => `
    <label class="place-range">${title}
      <output></output>
      <input type="range" min="${min}" max="${max}" data-placement="${key}" aria-label="${title}" />
    </label>`;
  const zones = { both: "Оба", left: "Левый", right: "Правый", top: "Капот", back: "Корма" };

  // At the normal viewing distance, project the atlas units back onto the
  // screen. The deck, side panels and number plate use different UV scales.
  function project({ area, x, y }, box, zoom) {
    const top = area === "top",
      back = area === "back";
    const camera = new SeaRace.Orbit();
    camera.mark(area);
    const orbit = camera.goal;
    const distance = top ? 2.67 : back ? 2.56 : 3.57;
    const scale =
      (zoom ? 2 : 1) *
      Math.max(
        1,
        Math.min(
          box.width / (top ? 1.52 : back ? 1.08 : 4.26),
          box.height / (top ? 1.48 : back ? 0.63 : 1.72),
        ),
      );
    // Magnification belongs to the camera. Centre it once, so subsequent
    // finger movements still visibly translate the graphic across the hull.
    if (zoom) {
      if (top) {
        orbit.x = -x * 0.004 * 1.12;
        orbit.z += y * 0.005;
      } else {
        if (back) orbit.x = (-x * 0.002) / 0.759;
        else orbit.z = (area === "left" ? -1 : 1) * x * 0.004 * 4.32;
        const lift = y * 0.0036 * (back ? 0.5 / 2.19 : 1 / 1.13);
        orbit.target += lift;
        orbit.height += lift;
      }
    }
    orbit.fov = 2 * Math.atan(innerHeight / (2 * scale * distance));
    return {
      area,
      orbit,
      shift: [(box.left + box.right) / innerWidth - 1, 1 - (box.top + box.bottom) / innerHeight],
      dx: scale * 0.004 * (top ? 1.12 : back ? 0.5 / 0.759 : 4.32),
      dy: scale * 0.0036 * (top ? 0.5 / 0.36 : back ? 0.5 / 2.19 : 1 / 1.13),
    };
  }

  return class DecalPlacement extends SeaRace.WorkshopSheet {
    constructor(garage) {
      super(garage.app, "decal-placement", garage.el.querySelector("[data-action=placeDecal]"));
      this.garage = garage;
      this.index = garage.designs.index;
      // Only the selected layer is editable here. Keep the existing design
      // (including an unpaid preset) unchanged until the user presses Done.
      this.layer = { ...garage.designs.active };
      const decals = garage.designs.look.decals.slice();
      decals[this.index] = this.layer;
      this.look = { ...garage.designs.look, decals };
      this.isolated = { ...this.look, decals: [this.layer] };
      this.zoom = false;
      this.solo = false;
      this.history = [position(this.layer)];
      this.cursor = 0;
    }
    draw() {
      const d = this.el;
      this.garage.placement = this;
      this.garage.motion.finish();
      d.className = "decal-placement";
      const apple = /Mac|iPad|iPhone/.test(navigator.platform);
      d.innerHTML = `<header>
        <button data-cmd="back" aria-label="Отменить размещение">${icon("back", 20)}<span>Отмена</span></button>
        <div class="place-caption"><span>Слой ${this.index + 1}</span><h2 id="workshop-title">${shapes[this.layer.type]}</h2></div>
        <nav aria-label="Расположение наклейки">${Object.entries(zones)
          .map(
            ([key, title]) =>
              `<button type="button" data-cmd="area" data-arg="${key}" aria-label="${areas[key]}">${title}${key === "both" && SeaRace.i18n.language === "ru" ? "<span>&nbsp;борта</span>" : ""}</button>`,
          )
          .join("")}</nav>
        <div class="place-history">
          <button data-cmd="undo" aria-label="Отменить действие" aria-keyshortcuts="Control+Z Meta+Z" data-hint="Отменить · ${apple ? "⌘Z" : "Ctrl+Z"}">${icon("undo", 21)}</button>
          <button data-cmd="redo" aria-label="Повторить действие" aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y Meta+Y" data-hint="Повторить действие · ${apple ? "⇧⌘Z" : "Ctrl+Shift+Z"}">${icon("redo", 21)}</button>
        </div>
      </header>
      <div class="place-surface" tabindex="0" role="group" aria-label="Перемещение наклейки" aria-describedby="place-help">
        <div class="place-status"><span>${icon("move", 17)}<span id="place-help"></span></span>
          <span class="place-point"></span></div>
      </div>
      <div class="place-view" data-hint-dock>
        <button data-cmd="solo" aria-label="Показать только выбранный слой" aria-pressed="false" ${this.look.decals.length > 1 ? "" : "hidden"}>
          ${icon("stacks", 18)}<span>Только слой</span>
        </button>
        <button data-cmd="zoom" aria-label="Приблизить камеру вдвое" aria-pressed="false">${icon("magnify", 18)}<span>2×</span></button>
      </div>
      <footer>
        ${control("size", "Масштаб", 10, 250)}
        ${control("angle", "Поворот", -180, 180)}
        <button data-cmd="fit">${icon("fit", 18)}Вписать</button>
        <button data-cmd="done">${icon("check", 18)}Готово</button>
      </footer>`;
      this.surface = d.querySelector(".place-surface");
      // Keep graphics notices readable without covering the moving decal.
      this.notice = document.getElementById("notice");
      this.returnBefore = this.notice.nextSibling;
      d.querySelector(".place-status").append(this.notice);
      this.point = d.querySelector(".place-point");
      this.buttons = [...d.querySelectorAll("[data-arg]")];
      this.undo = d.querySelector("[data-cmd=undo]");
      this.redo = d.querySelector("[data-cmd=redo]");
      this.ranges = [...d.querySelectorAll("input")];
      this.drag = new SeaRace.DecalDrag(this.surface, this);
      const touch = matchMedia("(pointer: coarse)").matches;
      d.querySelector("#place-help").textContent = touch
        ? "Тяни одним пальцем, вращай и меняй размер двумя"
        : "Тяни мышью или двигай стрелками. Колесо меняет размер";
      this.surface.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowDown ArrowUp");
      for (const range of this.ranges) {
        range.addEventListener("pointerdown", () => this.drag.finish());
        range.addEventListener("input", () =>
          this.preview({ [range.dataset.placement]: +range.value }),
        );
        range.addEventListener("change", () => this.commit());
      }
      d.addEventListener("keydown", (e) => {
        if ((!e.ctrlKey && !e.metaKey) || (e.code !== "KeyZ" && e.code !== "KeyY")) return;
        e.preventDefault();
        if (!e.repeat) this.act(e.shiftKey || e.code === "KeyY" ? "redo" : "undo");
      });
      this.observer.observe(this.surface);
      this.update();
    }
    focus() {
      this.surface.focus({ preventScroll: true });
    }
    updateScroll() {
      if (!this.el?.open) return;
      this.drag.finish();
      this.view = null;
      this.projection = project(this.layer, this.surface.getBoundingClientRect(), this.zoom);
    }
    reframe() {
      this.view = this.app.reduced ? null : this.projection.orbit;
      this.elapsed = 0;
      this.projection = project(this.layer, this.surface.getBoundingClientRect(), this.zoom);
    }
    frame(dt) {
      let cut = null;
      if (this.view) {
        this.elapsed += dt;
        const t = Math.min(1, this.elapsed / 0.24);
        if (t >= 1) this.view = null;
        else cut = { from: this.view, weight: 1 - t * t * (3 - 2 * t) };
      }
      const { orbit, shift } = this.projection;
      return {
        look: this.solo ? this.isolated : this.look,
        rider: false,
        orbit,
        shift,
        cut,
        swap: null,
      };
    }
    update() {
      const d = this.layer;
      if (this.projection && d.area !== this.projection.area) this.reframe();
      this.point.textContent = `X ${d.x}   Y ${d.y}`;
      for (const b of this.buttons) b.setAttribute("aria-pressed", b.dataset.arg === d.area);
      for (const range of this.ranges) {
        const k = range.dataset.placement;
        const label = d[k] + (k === "angle" ? "°" : "%");
        if (+range.value !== d[k]) range.value = d[k];
        range.setAttribute("aria-valuetext", label);
        range.previousElementSibling.textContent = label;
        SeaRace.Choices.range(range);
      }
      const dirty = !same(this.history[this.cursor], d);
      this.undo.disabled = this.cursor === 0 && !dirty;
      this.redo.disabled = this.cursor + 1 === this.history.length || dirty;
    }
    preview(change) {
      Object.assign(this.layer, change);
      this.update();
    }
    commit() {
      if (same(this.layer, this.history[this.cursor])) return;
      this.history.length = this.cursor + 1;
      this.history.push(position(this.layer));
      if (this.history.length > 61) this.history.shift();
      this.cursor = this.history.length - 1;
      this.update();
    }
    act(command, value) {
      this.drag.finish();
      if (command === "back" || command === "done") return this.close(command === "done");
      if (command === "solo" || command === "zoom") {
        this[command] = !this[command];
        this.el.querySelector(`[data-cmd=${command}]`).setAttribute("aria-pressed", this[command]);
        if (command === "zoom") this.reframe();
        return;
      }
      if (command === "undo" || command === "redo") {
        const next = this.cursor + (command === "undo" ? -1 : 1);
        if (!this.history[next]) return;
        this.cursor = next;
        this.preview(this.history[this.cursor]);
        if (document.activeElement?.disabled || document.activeElement === document.body) this.focus();
      } else {
        if (command === "fit") {
          this.preview(SeaRace.livery.fit(this.layer, this.garage.id));
          if (this.zoom) this.reframe();
        }
        if (command === "area" && Object.hasOwn(areas, value)) this.preview({ area: value });
        this.commit();
      }
    }
    accept() {
      const b = this.el.querySelector("button:focus");
      if (b) b.click();
      else this.close(true);
    }
    close(confirm = false) {
      const g = this.garage;
      this.drag.finish();
      const changed = confirm && !same(this.layer, g.designs.active);
      g.placement = null;
      document.body.insertBefore(this.notice, this.returnBefore);
      super.close();
      if (changed) {
        g.designs.look.decals[this.index] = this.layer;
        g.target();
        g.render(true);
        g.motion.finish();
      }
      const anchor = g.el.querySelector("[data-action=placeDecal]");
      anchor?.focus({ preventScroll: true });
      anchor?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  };
})();
