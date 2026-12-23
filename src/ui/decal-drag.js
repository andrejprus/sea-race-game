"use strict";

SeaRace.DecalDrag = (() => {
  const { clamp } = SeaRace.math;
  const round = (v, min, max) => clamp(Math.round(v), min, max);
  const angle = (v) => {
    const n = Math.round(v) % 360;
    return n > 180 ? n - 360 : n < -180 ? n + 360 : n;
  };
  const measure = (points) => {
    const [a, b] = points.values();
    if (!b) return { x: a.x, y: a.y, distance: 0, direction: 0 };
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      distance: Math.max(5, Math.hypot(b.x - a.x, b.y - a.y)),
      direction: Math.atan2(b.y - a.y, b.x - a.x),
    };
  };

  // Work from the start of a gesture, retaining fractional motion until the
  // final projection onto the integer sliders. Lifting a finger re-anchors the
  // drag without committing half a pinch as its own undo step.
  return class DecalDrag {
    constructor(surface, editor) {
      this.el = surface;
      this.editor = editor;
      this.points = new Map();
      surface.addEventListener("pointerdown", (e) => this.start(e));
      surface.addEventListener("pointermove", (e) => this.move(e));
      for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
        surface.addEventListener(name, (e) => this.end(e));
      }
      surface.addEventListener("wheel", (e) => this.wheel(e), { passive: false });
      surface.addEventListener("keydown", (e) => this.key(e));
      surface.addEventListener("keyup", () => editor.commit());
      surface.addEventListener("blur", () => this.finish());
    }
    start(e) {
      if (e.button !== 0 || this.points.size >= 2) return;
      e.preventDefault();
      if (!this.points.size) {
        this.editor.commit();
        this.el.focus({ preventScroll: true });
        this.el.classList.add("dragging");
      }
      this.el.setPointerCapture(e.pointerId);
      this.points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.anchor();
    }
    anchor() {
      this.base = { ...this.editor.layer, start: measure(this.points) };
    }
    move(e) {
      if (!this.points.has(e.pointerId)) return;
      this.points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = measure(this.points);
      const b = this.base;
      const { dx, dy } = this.editor.projection;
      const next = {
        x: round(b.x + (p.x - b.start.x) / dx, -100, 100),
        y: round(b.y - (p.y - b.start.y) / dy, -100, 100),
      };
      if (b.start.distance) {
        next.size = round((b.size * p.distance) / b.start.distance, 10, 250);
        next.angle = angle(b.angle + ((p.direction - b.start.direction) * 180) / Math.PI);
      }
      this.editor.preview(next);
    }
    end(e) {
      if (!this.points.has(e.pointerId)) return;
      if (e.type === "pointerup") this.move(e);
      this.points.delete(e.pointerId);
      if (this.points.size) this.anchor();
      else this.finish();
    }
    finish() {
      clearTimeout(this.timer);
      for (const id of this.points.keys()) {
        if (this.el.hasPointerCapture(id)) this.el.releasePointerCapture(id);
      }
      this.points.clear();
      this.el.classList.remove("dragging");
      this.editor.commit();
    }
    wheel(e) {
      e.preventDefault();
      if (this.points.size || !e.deltaY) return;
      const { size, angle: current } = this.editor.layer;
      const delta = clamp(-e.deltaY * (e.deltaMode ? 24 : 1), -160, 160);
      const step = Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / 10));
      this.editor.preview(
        e.shiftKey ? { angle: angle(current + step) } : { size: clamp(size + step, 10, 250) },
      );
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.editor.commit(), 240);
    }
    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || this.points.size) return;
      const { x, y, size, angle: current } = this.editor.layer;
      const step = e.shiftKey ? 5 : 1;
      const change = {
        ArrowLeft: { x: clamp(x - step, -100, 100) },
        ArrowRight: { x: clamp(x + step, -100, 100) },
        ArrowUp: { y: clamp(y + step, -100, 100) },
        ArrowDown: { y: clamp(y - step, -100, 100) },
        Equal: { size: clamp(size + step, 10, 250) },
        Minus: { size: clamp(size - step, 10, 250) },
        BracketRight: { angle: angle(current + step) },
        BracketLeft: { angle: angle(current - step) },
      }[e.code];
      if (!change) return;
      e.stopPropagation();
      e.preventDefault();
      if (!e.repeat) this.editor.commit();
      this.editor.preview(change);
    }
  };
})();
