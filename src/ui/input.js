"use strict";

SeaRace.Input = (() => {
  const controls = {
    Digit1: "frontflip",
    Digit2: "backflip",
    Digit3: "barrelRoll",
    Digit4: "flatSpin180",
    Digit5: "flatSpin360",
    Digit6: "flatSpin720",
    Digit7: "superman",
    Digit8: "noHands",
    Digit9: "oneHand",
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
    KeyE: "handPush",
    KeyZ: "footPush",
    KeyX: "recover",
    KeyQ: "recover",
  };
  const trickKeys = Object.keys(controls).filter(key => key.startsWith("Digit"));
  // Keep the pedals free for sliding between boost, brake and throttle.
  // Down-left points away from the pedals. Reach selects the released limb.
  const stuntLabel = {
    frontflip: "↟", backflip: "↗", barrelRoll: "↶", flatSpin180: "180°", flatSpin360: "360°", flatSpin720: "720°",
    superman: "7", noHands: "8", oneHand: "9",
  };
  function gesture(dx, dy, span) {
    if (dx < -span * .9 && dy > -dx * .5)
      return dx < -span * 2.4 ? "oneHand" : dx < -span * 1.65 ? "noHands" : "superman";
    if (dy < -span * .55 && -dy > Math.abs(dx) * .5)
      return Math.abs(dx) < -dy * .5 ? "frontflip" : dx < 0 ? "barrelRoll" : "backflip";
    if (dx > -span * .8 || Math.abs(dy) > -dx * .5) return null;
    return dx < -span * 2.4 ? "flatSpin720" : dx < -span * 1.55 ? "flatSpin360" : "flatSpin180";
  }
  const shortcuts = {
    Escape: "back",
    KeyU: "cornerDebug",
    KeyY: "waveDebug",
    KeyP: "pause",
    KeyT: "braking",
    KeyK: "speedDebug",
    KeyG: "acceleration",
    KeyI: "inertia",
    KeyB: "balance",
    KeyC: "camera",
    KeyL: "restorePicture",
    KeyH: "visor",
    KeyJ: "jaw",
    KeyR: "restart",
    KeyM: "sound",
    KeyF: "full",
    KeyV: "reel",
  };
  const edge = (name) => name === "jump" || name === "recover" ||
    name === "handPush" || name === "footPush";
  const editable = (el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
  class Input {
    constructor(action, active, unlock, settings) {
      this.helm=new SeaRace.Helm(settings);
      this.action = action;
      this.active = active;
      this.unlock = unlock;
      this.keys = new Set();
      this.fingers = new Map();
      this.pedals = new Map();
      this.gestures = new Map();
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
      this.helm.reset();
      this.keys.clear();
      this.fingers.clear();
      this.pedals.clear();
      for (const swipe of this.gestures.values()) delete swipe.button.dataset.stunt;
      this.gestures.clear();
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
      if (cmd && (isDriving || ["back", "sound", "full", "pause", "restart", "reel", "restorePicture"].includes(cmd))) {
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
        const choices = [...scope.querySelectorAll("[data-region-filter], [data-choice]:not([hidden])")].filter(el=>el.getClientRects().length);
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
    touch(id, button, y, x) {
      const previous = this.fingers.get(id);
      if (previous === button) return;
      this.fingers.delete(id);
      this.pedals.delete(id);
      if (this.gestures.delete(id)) delete previous.dataset.stunt;
      if (previous && ![...this.fingers.values()].includes(previous))
        previous.classList.remove("pressed");
      if (!button) return;
      this.fingers.set(id, button);
      button.classList.add("pressed");
      const name = button.dataset.control;
      if (edge(name)) this.edges[name] = true;
      if (name === "jump") {
        const span = button.getBoundingClientRect().height;
        this.gestures.set(id, { button, x, y, span, name: null });
      }
      if (name === "gas" || name === "brake") {
        const travel = Math.max(24, button.getBoundingClientRect().height * .38);
        this.pedals.set(id, { y, travel, value: 1 });
        button.style.setProperty("--pedal-fill", "100%");
      }
    }
    bind(button) {
      const group = button.parentElement;
      button.addEventListener("pointerdown", (e) => {
        if (!this.active() || e.button > 0) return;
        e.preventDefault();
        this.unlock();
        button.setPointerCapture(e.pointerId);
        if(this.helm.start(e,group))return;
        this.touch(e.pointerId, button, e.clientY, e.clientX);
      });
      // Capture stays on the first button. Slide only within the same hand,
      // keeping the last command across the narrow seams between keys.
      if (group.parentElement?.id === "touch")
        button.addEventListener("pointermove", (e) => {
          if(this.helm.move(e))return;
          const held = this.fingers.get(e.pointerId);
          if (!held) return;
          const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-control]");
          const swipe = this.gestures.get(e.pointerId);
          if (swipe) {
            // On narrow screens the long 720° swipe crosses the other hand.
            const name = hit?.parentElement === group ? null : gesture(e.clientX - swipe.x, e.clientY - swipe.y, swipe.span);
            if (name !== swipe.name) {
              swipe.name = name;
              if (name) held.dataset.stunt = stuntLabel[name];
              else delete held.dataset.stunt;
            }
          }
          // A normal press still requests full power. Pull down to feather
          // either lever while retaining capture and the independent helm.
          const pedal = this.pedals.get(e.pointerId);
          if (pedal && (hit === held || !hit)) {
            pedal.value = SeaRace.math.clamp(1 - (e.clientY - pedal.y - 4) / pedal.travel);
            held.style.setProperty("--pedal-fill", Math.round(pedal.value * 100) + "%");
          }
          if (hit === held || hit?.parentElement !== group) return;
          // A little travel into the new key prevents jitter at a boundary
          // from reversing the steering or triggering a jump twice.
          const r = hit.getBoundingClientRect();
          if (Math.min(e.clientX - r.left, r.right - e.clientX, e.clientY - r.top, r.bottom - e.clientY) >= 4)
            this.touch(e.pointerId, hit, e.clientY, e.clientX);
        });
      const up = (e) => {this.helm.end(e);this.touch(e.pointerId,null)};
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
        if (hit(4)) this.edges.handPush = true;
        if (hit(11)) this.edges.footPush = true;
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
      if (this.hasPad !== !!pad) {
        this.hasPad = !!pad;
        SeaRace.ContestView?.controller(this.hasPad);
      }
      const p = pad?.buttons || [];
      const on = {};
      // The right thumb can move up to turbo without a third finger on gas.
      let touchGas = 0, touchBrake = 0;
      for (const [id, button] of this.fingers) {
        const name = button.dataset.control;
        if (name === "gas") touchGas = Math.max(touchGas, this.pedals.get(id)?.value ?? 1);
        else if (name === "brake") touchBrake = Math.max(touchBrake, this.pedals.get(id)?.value ?? 1);
        else on[name] = true;
        if (name === "boost") on.gas = true;
      }
      for (const swipe of this.gestures.values()) if (swipe.name) on[swipe.name] = true;
      for (const key of this.keys) on[controls[key]] = true;
      const digital = Number(!!(on.right || p[15]?.pressed)) - Number(!!(on.left || p[14]?.pressed));
      const data = {
        throttle: on.gas ? 1 : Math.max(touchGas, p[7]?.value || 0),
        brake: on.brake ? 1 : Math.max(touchBrake, p[6]?.value || 0),
        steer: this.helm.read(pad,digital),
        jump: !!this.edges.jump,
        recover: !!this.edges.recover,
        handPush: !!this.edges.handPush,
        footPush: !!this.edges.footPush,
        boost: !!(on.boost || p[5]?.pressed),
      };
      for (const digit of trickKeys) {
        const name = controls[digit];
        if (!on[name]) continue;
        if (!data.trick) data.trick = name;
        else if (Array.isArray(data.trick)) data.trick.push(name);
        else data.trick = [data.trick, name];
      }
      this.edges = {};
      return data;
    }
  }
  return Input;
})();
