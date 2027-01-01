"use strict";

// Only loaded by the APK on older system WebViews. Keep the primary page,
// language data, game state and APIs unchanged on current engines.
if (!window.globalThis) window.globalThis = window;
(() => {
  function add(owner, name, value) {
    if (!(name in owner)) Object.defineProperty(owner, name, {
      value, writable: true, configurable: true
    });
  }
  function at(i) {
    i = Math.trunc(Number(i)) || 0;
    return this[i < 0 ? this.length + i : i];
  }
  for (const prototype of [Array.prototype, String.prototype, Object.getPrototypeOf(Uint8Array.prototype)]) {
    add(prototype, "at", at);
  }
  add(Object, "hasOwn", (o, k) => Object.prototype.hasOwnProperty.call(o, k));
  add(Object, "fromEntries", entries => {
    const out = {};
    for (const [k, value] of entries) {
      Object.defineProperty(out, k, { value, writable: true, enumerable: true, configurable: true });
    }
    return out;
  });
  add(Array.prototype, "flat", function (depth = 1) {
    const out = [];
    function visit(array, level) {
      array.forEach(x => {
        if (level > 0 && Array.isArray(x)) visit(x, level - 1);
        else out.push(x);
      });
    }
    visit(this, Math.trunc(depth));
    return out;
  });
  add(Array.prototype, "flatMap", function (callback, receiver) {
    return this.map(callback, receiver).flat();
  });
  add(Array.prototype, "findLast", function (callback, receiver) {
    for (let i = this.length - 1; i >= 0; i--) {
      const item = this[i];
      if (callback.call(receiver, item, i, this)) return item;
    }
  });
  add(Promise, "allSettled", items => Promise.all(Array.from(items, item =>
    Promise.resolve(item).then(value => ({ status: "fulfilled", value }), reason => ({ status: "rejected", reason }))
  )));
  add(window, "queueMicrotask", fn => Promise.resolve().then(fn));
  add(Element.prototype, "toggleAttribute", function (key, force) {
    const on = arguments.length < 2 ? !this.hasAttribute(key) : !!force;
    if (on && !this.hasAttribute(key)) this.setAttribute(key, "");
    if (!on) this.removeAttribute(key);
    return on;
  });
  add(Element.prototype, "replaceChildren", function (...nodes) {
    const children = document.createDocumentFragment();
    children.append(...nodes);
    this.textContent = "";
    this.appendChild(children);
  });
  if (!("inert" in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, "inert", {
      configurable: true,
      get() { return this.hasAttribute("inert"); },
      set(on) { this.toggleAttribute("inert", on); }
    });
  }
  // Early Android 8 builds can predate ResizeObserver. The workshop
  // needs an initial measurement and a refresh after window rotation.
  if (!window.ResizeObserver) {
    window.ResizeObserver = class {
      constructor(refresh) {
        this.schedule = () => {
          cancelAnimationFrame(this.frame);
          this.frame = requestAnimationFrame(() => refresh([], this));
        };
      }
      observe() {
        window.addEventListener("resize", this.schedule);
        this.schedule();
      }
      disconnect() {
        window.removeEventListener("resize", this.schedule);
        cancelAnimationFrame(this.frame);
      }
    };
  }
  if (!window.AbortController) {
    window.AbortController = class {
      constructor() {
        this.signal = document.createDocumentFragment();
        this.signal.aborted = false;
      }
      abort() {
        if (this.signal.aborted) return;
        this.signal.aborted = true;
        this.signal.dispatchEvent(new Event("abort"));
      }
    };
  }
})();
