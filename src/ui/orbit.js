"use strict";

SeaRace.Orbit = (() => {
  // Each camera mark targets the hardware it sells. Angles start at the bow
  // and a negative angle shows the side on the driver's right.
  const marks = {
    model: [-1.09, 4.8, 1.88, 1.02, 0],
    telemetry: [-1.182, 5.99, 2.04, 1.88, -4.43, 0.62, 8.28],
    equipmentWall: [-1.489, 4.632, 1.437, 1.345, -3.797, 0.707, 8.651],
    helmetBench: [-1.39, 2.951, 1.765, 1.411, -0.013, 0.718, 8.353],
    rescueStand: [-1.359, 4.808, 1.506, 1.298, -6.716, 0.71, 8.102],
    harbour: [-0.014, 4.724, 1.547, 1.877, -9.241, 0.766, 0],
    exhaust: [-2.7, 3.17, 1.43, 0.97, -1.44, 0.56],
    turbo: [-2.191, 2.21, 2.16, 1.297, -0.613, 0.437, -0.656],
    cooling: [-1.191, 2.06, 1.91, 1.161, -0.089, 0.402, -0.625],
    brakes: [-2.797, 2.24, 1.44, 0.744, -1.804, 0.492, -0.095],
    engine: [-1.02, 3.55, 2.24, 1.06, 0.59],
    pump: [-2.94, 3.77, 1.19, 0.78, -1.16],
    handling: [-1.93, 3.6, 1.11, 0.8, -0.25],
    boost: [-2.11, 3.55, 1.99, 1, -0.84],
    nose: [-0.56, 3.34, 2.19, 1.02, 1.15],
    spoiler: [-2.37, 3.69, 1.99, 0.99, -1.09],
    vinyl: [-1.37, 4.33, 1.37, 0.93, 0],
    neon: [-1.89, 4.43, 1.05, 0.72, 0],
    seat: [-2.12, 3.13, 3.3, 1.17, -0.41],
    grip: [-2.37, 2.87, 2.91, 1.65, 0.42],
    base: [-1.8, 4.24, 1.05, 0.8, 0],
    metal: [-2.69, 3.67, 1.37, 0.82, -1],
    suit: [-2.39, 2.56, 2.15, 1.86, 0.02],
    outfit: [-0.49, 2.91, 2.27, 1.92, 0.025, 0.54],
    jersey: [-2.66, 2.39, 2.13, 1.83, -0.32, 0.37],
    helmet: [-0.7, 2.24, 2.38, 2.19, 0.09, 0.323],
    visor: [-0.31, 2.22, 2.28, 2.18, 0.09, 0.273],
    gloves: [-1.86, 2.44, 2.2, 1.71, 0.37],
    boots: [-1.754, 1.07, 2.45, 0.977, -0.36, 0.31, -0.362],
    both: [-1.57, 4.22, 1.09, 0.84, 0],
    left: [1.57, 4.22, 1.09, 0.84, 0],
    right: [-1.57, 4.22, 1.09, 0.84, 0],
    top: [-Math.PI, 0.88, 3.71, 1.15, 1.19, 0.62],
    back: [Math.PI, 2.77, 1.32, 1.02, -1.48],
    rider: [-1.81, 5.25, 2.04, 1.4, 0],
    front: [-0.83, 5.4, 1.44, 0.78, 0.08, 0.724],
    chase: [-2.67, 5.55, 1.98, 0.73, -0.19, 0.735],
    profile: [1.63, 5.65, 1.11, 0.69, 0, 0.68],
    overhead: [Math.PI, 4.2, 9.3, 0.33, 1.2, 0.9],
    pilot: [-0.96, 3.52, 1.84, 1.18, 0.18, 0.52],
  };
  const { mix, deltaAngle, clamp, smooth } = SeaRace.math;
  const fadeDuration = 0.28;
  const tuningDistance = 4;
  class Orbit {
    static stations = {
      telemetry: "Серверная стойка",
      equipmentWall: "Шкаф экипировки",
      helmetBench: "Стол со шлемами",
      rescueStand: "Морской экзокостюм",
      harbour: "Вид на гавань",
    };
    get station() {
      return Object.hasOwn(Orbit.stations, this.key);
    }
    constructor() {
      this.mark("model");
      this.now = { ...this.goal };
      this.pointers = new Map();
    }
    mark(key, level) {
      // Only a specific upgrade has a distant fitting view. The stock
      // part, category overview and reset all use the original mark.
      const part = Number.isInteger(level) && level > 0 ? SeaRace.partViews?.[key]?.[level] : null;
      const [angle, distance, height, target, z, fov, x = 0] = part ?? marks[key] ?? marks.model;
      this.tuning = !!part;
      this.level = part ? level : 0;
      this.sideIndex = 0;
      const scale = this.tuning ? tuningDistance : 1;
      const close = ["helmet", "visor", "gloves"].includes(key);
      this.goal = {
        angle,
        distance: distance * scale,
        height: this.tuning ? target + (height - target) * scale : height,
        target,
        z,
        x,
        fov: fov ?? (close ? 0.395 : key === "suit" || key === "back" ? 0.52 : 0.72),
      };
      // Avoid flying the camera through the walls when switching bays.
      // The renderer dissolves from the old angle to the new one.
      if (Object.hasOwn(Orbit.stations, key) || this.station) {
        if (this.now && this.key !== key && this.crop) {
          if (!this.from || this.elapsed > fadeDuration / 2) this.from = this.view();
          this.elapsed = 0;
        }
        this.now = { ...this.goal };
      }
      this.key = key;
      this.spinning = false;
    }
    otherSide() {
      // A second circuit can sit higher up or further aft than its partner.
      // Keep optical zoom and the fitting radius even for a steep top view.
      const views = SeaRace.partSides?.[this.key]?.[this.level];
      const index = (this.sideIndex + 1) % (1 + (views?.length ?? 1));
      const fov = this.goal.fov;
      this.mark(this.key, this.level);
      const g = this.goal;
      g.fov = fov;
      this.sideIndex = index;
      if (!index) return;
      if (views) {
        const radius = Math.hypot(g.distance, g.height - g.target);
        const [x, target, z, angle, pitch] = views[index - 1];
        Object.assign(g, { x, target, z, angle });
        g.distance = radius * Math.cos(pitch);
        g.height = target + radius * Math.sin(pitch);
      } else {
        g.x = -g.x;
        g.angle = -g.angle;
        // A straight-on bow or stern view would be its own reflection.
        if (Math.abs(Math.sin(g.angle)) < 0.1) g.angle += 0.52;
      }
    }
    dissolve(dt, reduced) {
      if (!this.from) return null;
      // A slow frame after loading the next bay must not skip the blend.
      // Limit only the dissolve, leaving spin and input on the real clock.
      this.elapsed += Math.min(Math.max(0, dt), fadeDuration / 4);
      const u = this.elapsed / fadeDuration;
      if (u >= 1 || reduced) {
        this.from = null;
        return null;
      }
      return { from: this.from, weight: 1 - u * u * (3 - 2 * u) };
    }
    spin(active) {
      // Freeze at the actual displayed angle, including during interpolation.
      if (this.spinning && !active) this.goal.angle = this.now.angle;
      this.spinning = active;
    }
    zoom(factor) {
      const minFov = this.tuning ? 0.265 / tuningDistance : 0.265;
      this.goal.fov = clamp(this.goal.fov * factor, minFov, 1.14);
    }
    tilt(dy) {
      const g = this.goal;
      if (!this.tuning) {
        g.height = clamp(g.height + dy * 0.009, this.reel ? -2.35 : 0.8, this.reel ? 13 : 3.56);
        return;
      }
      // Keep the new radius while dragging, even over the top of the hull.
      const rise = g.height - g.target;
      const radius = Math.hypot(g.distance, rise);
      const pitch = clamp(Math.atan2(rise, g.distance) + dy * 0.0045,
        Math.asin((0.8 - g.target) / radius), Math.PI / 2 - 0.02);
      g.distance = radius * Math.cos(pitch);
      g.height = g.target + radius * Math.sin(pitch);
    }
    get settled() {
      if (this.spinning || this.pointers.size) return false;
      for (const key of Object.keys(this.goal)) {
        const error =
          key === "angle"
            ? deltaAngle(this.now.angle, this.goal.angle)
            : this.goal[key] - this.now[key];
        if (Math.abs(error) > 0.00003) return false;
      }
      return true;
    }
    attach(surface) {
      this.surface = surface;
      this.pointers.clear();
      const bounds = () => this.bounds(surface);
      this.observer?.disconnect();
      this.observer = new ResizeObserver(bounds);
      this.observer.observe(surface);
      bounds();
      const pinch = () => {
        if (this.pointers.size !== 2) return 0;
        const [a, b] = this.pointers.values();
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      surface.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button") || this.station) return;
        this.spin(false);
        this.onManual?.();
        surface.setPointerCapture(e.pointerId);
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      });
      surface.addEventListener("pointermove", (e) => {
        const old = this.pointers.get(e.pointerId);
        if (!old) return;
        const dist = pinch();
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (dist) {
          this.zoom(dist / Math.max(1, pinch()));
        } else {
          this.goal.angle -= (e.clientX - old.x) * 0.011;
          this.tilt(e.clientY - old.y);
        }
      });
      for (const type of ["pointercancel", "pointerup", "lostpointercapture"]) {
        surface.addEventListener(type, (e) => this.pointers.delete(e.pointerId));
      }
      surface.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          this.zoom(Math.exp(clamp(e.deltaY, -150, 150) * 0.0019));
        },
        { passive: false },
      );
    }
    bounds(el) {
      const r = el.getBoundingClientRect();
      this.shift = [(r.left + r.right) / innerWidth - 1, 1 - (r.top + r.bottom) / innerHeight];
      this.crop = Math.max(
        1,
        innerHeight / Math.max(1, r.height),
        (1.46 * innerHeight) / Math.max(1, r.width),
      );
      if (this.reel) {
        this.crop = Math.max(1, (1.25 * r.height) / Math.max(1, r.width));
        return;
      }
      const notice = document.getElementById("notice");
      const tools = el.querySelector(".orbit-tools").getBoundingClientRect();
      notice.style.setProperty("--orbit-x", (r.left + r.right) * 0.5 + "px");
      notice.style.setProperty("--orbit-w", Math.max(160, r.width - 24) + "px");
      notice.style.setProperty("--orbit-gap", innerHeight - tools.top + 10 + "px");
    }
    update(dt, reduced) {
      const weight = reduced ? 1 : smooth(this.pointers.size ? 23 : 9, dt);
      if (this.spinning) {
        // Advance the camera and its target equally, so smoothing and display
        // refresh rate have no effect on a full rotation (39.27 seconds).
        const turn = dt * 0.16;
        this.now.angle += turn;
        this.goal.angle += turn;
      }
      for (const k of Object.keys(this.goal)) {
        this.now[k] =
          k === "angle"
            ? this.now.angle + deltaAngle(this.now.angle, this.goal.angle) * weight
            : mix(this.now[k], this.goal[k], weight);
      }
      // A seek or a photo can draw a settled orbit again. Stop converging
      // at precisely the requested depth, even at the waterline.
      if (this.reel && this.goal.height < .4) {
        for (const k of Object.keys(this.goal)) {
          if (Math.abs(this.now[k] - this.goal[k]) <= .00003) this.now[k] = this.goal[k];
        }
      }
      return this.view();
    }
    view() {
      const view = { ...this.now, fov: 2 * Math.atan(Math.tan(this.now.fov * 0.5) * this.crop) };
      // Keep the eye inside the workshop, below the suspended lights.
      // Only the backdrop expands. The hull, lift and turntable keep
      // their real size, including while returning from a distant mark.
      if (!this.reel && !this.station) {
        const { distance, height, x, z } = view;
        // Allow a full turn without resizing the room as the eye moves.
        const radius = distance + Math.hypot(x, z);
        const size = Math.max(radius / 6.35, height / 4.5);
        if (size > 1) {
          view.room = new Float32Array([size, 0, 0, 0, 0, size, 0, 0, 0, 0, size, 0, 0, 0, 0, 1]);
        }
      }
      return view;
    }
    close() {
      this.observer?.disconnect();
      this.pointers.clear();
    }
  }
  return Orbit;
})();
