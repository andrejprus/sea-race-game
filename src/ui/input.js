"use strict";

SeaRace.Input = (() => {
  const controls = {
    KeyW: "gas",
    ArrowUp: "gas",
    KeyS: "brake",
    ArrowDown: "brake",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
    Space: "jump",
    ShiftLeft: "boost",
    ShiftRight: "boost",
    KeyX: "recover",
    KeyQ: "recover",
  };
  const shortcuts = {
    Escape: "back",
    KeyP: "pause",
    KeyC: "camera",
    KeyH: "visor",
    KeyJ: "jaw",
    KeyR: "restart",
    KeyM: "sound",
    KeyF: "full",
    KeyV: "reel",
  };
  const edge = (name) => name === "jump" || name === "recover";
  const editable = (el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
  class Input {
    constructor(action, active, unlock) {
      this.action = action;
      this.active = active;
      this.unlock = unlock;
      this.keys = new Set();
      this.fingers = new Map();
      this.lastPad = [];
      this.reset();
      window.addEventListener("keydown", (event) => this.key(event, true));
      window.addEventListener("keyup", (event) => this.key(event, false));
      window.addEventListener("blur", () => this.reset());
      for (const button of document.querySelectorAll("[data-control]")) this.bind(button);
      window.addEventListener("gamepaddisconnected", () => {
        this.lastPad = [];
        this.reset();
      });
    }
    reset() {
      this.keys.clear();
      this.fingers.clear();
      this.edges = {};
      document
        .querySelectorAll("[data-control].pressed")
        .forEach((el) => el.classList.remove("pressed"));
    }
    key(e, down) {
      if (!down) {
        this.keys.delete(e.code);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (editable(e.target) && e.code !== "Escape") {
        // Toggles and sliders keep focus after a change. Leave typing fields
        // alone and preserve the native space/arrow keys on these controls.
        const toggle = e.target.type === "checkbox" || e.target.type === "range";
        if (!toggle || !["KeyM", "KeyF"].includes(e.code)) return;
      }
      if (e.repeat && shortcuts[e.code]) return;
      const isDriving = this.active(),
        binding = controls[e.code];
      if (isDriving && binding) {
        e.preventDefault();
        if (!e.repeat && edge(binding)) this.edges[binding] = true;
        this.keys.add(e.code);
        return;
      }
      const cmd = shortcuts[e.code];
      if (cmd && (isDriving || ["back", "sound", "full", "pause", "restart", "reel"].includes(cmd))) {
        e.preventDefault();
        this.unlock();
        this.action(cmd);
      } else if (
        !isDriving &&
        e.code === "Enter" &&
        !e.repeat &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        this.unlock();
        this.action("confirm");
      } else if (!isDriving && (e.code === "ArrowDown" || e.code === "ArrowUp")) {
        e.preventDefault();
        this.focus(e.code === "ArrowUp" ? -1 : 1);
      }
    }
    focus(step) {
      const scope = document.querySelector("dialog[open]") || document;
      if (scope.matches?.(".race-options")) {
        const choices = [...scope.querySelectorAll("[data-choice]")];
        const i = choices.indexOf(document.activeElement);
        choices[(i + choices.length + step) % choices.length]?.focus();
        return;
      }
      const items = [...scope.querySelectorAll("button:not(:disabled), input:not(:disabled)")].filter(
        (e) => !e.closest("[inert]") && e.getClientRects().length,
      );
      let i = items.indexOf(document.activeElement);
      if (i < 0) i = step > 0 ? -1 : 0;
      items[(i + items.length + step) % items.length]?.focus();
    }
    adjust(el, direction) {
      if (el?.matches(".setting-choice")) {
        el.dispatchEvent(new CustomEvent("cyclechoice", { bubbles: true, detail: direction }));
        return true;
      }
      if (el instanceof HTMLInputElement && el.type === "range") {
        if (direction < 0) el.stepDown();
        else el.stepUp();
      } else return false;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    bind(button) {
      const name = button.dataset.control;
      button.addEventListener("pointerdown", (e) => {
        if (!this.active() || e.button > 0) return;
        e.preventDefault();
        this.unlock();
        button.setPointerCapture(e.pointerId);
        this.fingers.set(e.pointerId, name);
        if (edge(name)) this.edges[name] = true;
        button.classList.add("pressed");
      });
      const up = (e) => {
        this.fingers.delete(e.pointerId);
        if (![...this.fingers.values()].includes(name)) button.classList.remove("pressed");
      };
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
        button.addEventListener(type, up);
      button.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    pad() {
      let pad;
      try {
        pad = navigator.getGamepads?.().find((p) => p?.connected && p.mapping === "standard");
      } catch {
        return null;
      }
      if (!pad) return null;
      const held = pad.buttons.map((b) => b.pressed);
      const hit = (i) => held[i] && !this.lastPad[i];
      if (hit(9)) this.action(this.active() ? "pause" : "confirm");
      else if (this.active()) {
        if (hit(0)) this.edges.jump = true;
        if (hit(2)) this.edges.recover = true;
        if (hit(3)) this.action("camera");
        if (hit(8)) this.action("restart");
        if (hit(1)) this.action("pause");
      } else {
        if (hit(1)) this.action("back");
        const el = document.activeElement;
        if (hit(12) || (hit(14) && !this.adjust(el, -1))) this.focus(-1);
        if (hit(13) || (hit(15) && !this.adjust(el, 1))) this.focus(1);
        if (hit(0)) {
          if (
            (el instanceof HTMLButtonElement ||
              (el instanceof HTMLInputElement && el.type === "checkbox")) &&
            el.getClientRects().length
          )
            el.click();
          else this.action("confirm");
        }
      }
      this.lastPad = held;
      return pad;
    }
    read() {
      const pad = this.pad();
      const p = pad?.buttons || [];
      const on = {};
      for (const key of this.keys) on[controls[key]] = true;
      for (const name of this.fingers.values()) on[name] = true;
      const axis = pad?.axes[0] || 0;
      const analog = (Math.sign(axis) * Math.max(0, Math.abs(axis) - 0.12)) / 0.88;
      const digital = Number(!!(on.right || p[15]?.pressed)) - Number(!!(on.left || p[14]?.pressed));
      const data = {
        throttle: on.gas ? 1 : p[7]?.value || 0,
        brake: on.brake ? 1 : p[6]?.value || 0,
        steer: digital || analog,
        jump: !!this.edges.jump,
        recover: !!this.edges.recover,
        boost: !!(on.boost || p[5]?.pressed),
      };
      this.edges = {};
      return data;
    }
  }
  return Input;
})();
