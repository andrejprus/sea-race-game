"use strict";

// Lists share one overflow indicator across race screens and dialogs. Watch
// each viewport independently so touch, keys and the arrow stay in sync.
SeaRace.SheetScroll = class SheetScroll {
  constructor(app) {
    this.app = app;
    this.refresh = () => this.updateScroll();
    // Showing the arrow can make a header taller and the list under it
    // shorter. Doing that inside the observer's own pass is a resize loop to
    // the browser, so answer a resize in the next frame.
    this.observer = new ResizeObserver(() => {
      cancelAnimationFrame(this.resized);
      this.resized = requestAnimationFrame(this.refresh);
    });
  }
  disconnect() {
    cancelAnimationFrame(this.resized);
    this.observer.disconnect();
    for (const region of this.regions || []) region.removeEventListener("scroll", this.refresh);
    this.regions = [];
    this.overflow = [];
    this.next = null;
  }
  watch(selector) {
    this.disconnect();
    this.regions = [...this.el.querySelectorAll(selector)];
    for (const region of this.regions) {
      this.observer.observe(region);
      region.addEventListener("scroll", this.refresh, { passive: true });
    }
    this.refresh();
  }
  updateScroll() {
    if (!this.regions?.length || !this.el.isConnected || this.el.open === false) return;
    const button = this.el.querySelector(".sheet-next");
    this.overflow = this.regions.filter(
      (el) =>
        el.clientHeight &&
        el.scrollHeight > el.clientHeight + 1 &&
        ["auto", "scroll"].includes(getComputedStyle(el).overflowY),
    );
    button.hidden = !this.overflow.length;
    this.next = null;
    for (const region of this.regions) {
      const more =
        this.overflow.includes(region) &&
        region.scrollHeight - region.scrollTop - region.clientHeight > 1;
      region.classList.toggle("more-below", more);
      if (more && !this.next) this.next = region;
    }
    const dir = this.next ? "down" : "up";
    if (button.dataset.direction === dir) return;
    button.dataset.direction = dir;
    button.setAttribute("aria-label", this.next ? "Показать ниже" : "Вернуться наверх");
    button.innerHTML = `<span>${this.next ? "Ещё" : "Наверх"}</span>${SeaRace.icon(dir, 17)}`;
  }
  pageContent() {
    this.refresh();
    const behavior = this.app.reduced ? "instant" : "smooth";
    if (this.next) {
      // Keep consecutive pages overlapping below a pinned heading.
      const heading = this.next.querySelector(".keyhead, .update-days");
      const available = this.next.clientHeight - (heading?.offsetHeight || 0);
      this.next.scrollBy({ top: Math.ceil(0.86 * available), behavior });
    } else for (const el of this.overflow) el.scrollTo({ top: 0, behavior });
  }
};

// Dialogs keep their own focus and actions without replacing the race screen.
SeaRace.WorkshopSheet = class WorkshopSheet extends SeaRace.SheetScroll {
  constructor(app, kind, anchor) {
    super(app);
    this.kind = kind;
    this.anchor = anchor;
  }

  open() {
    if (this.app.sheet) return;
    this.app.sheet = this;
    const d = document.createElement("dialog");
    this.el = d;
    d.className = "workshop-sheet " + this.kind;
    d.setAttribute("aria-labelledby", "workshop-title");
    this.anchor?.setAttribute("aria-expanded", "true");
    document.body.append(d);
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      this.back();
    });
    d.addEventListener("click", (e) => {
      const button = e.target.closest("button[data-cmd]");
      if (button && !button.disabled) {
        this.app.audio.play("select");
        if (button.dataset.cmd === "scroll") this.pageContent();
        else this.act(button.dataset.cmd, button.dataset.arg);
      } else if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          this.back();
      }
    });
    d.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !e.isComposing) {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) this.back();
      }
    });
    this.draw();
    d.showModal();
    this.refresh();
    this.focus();
  }

  header(title, subtitle) {
    return `<header class="workshop-title">
      <div><h2 id="workshop-title">${title}</h2><p>${subtitle}</p></div>
      <button class="sheet-next" data-cmd="scroll" hidden></button>
      <button class="tool" data-cmd="back" aria-label="Закрыть">${SeaRace.icon("close", 20)}</button>
    </header>`;
  }
  focus(selector = "[data-cmd=back]") {
    const target = this.el.querySelector(selector);
    if (target?.getClientRects().length && !target.disabled) target.focus({ preventScroll: true });
    else this.el.querySelector("[data-cmd=back]")?.focus({ preventScroll: true });
  }
  accept() {
    this.el.querySelector("button:focus")?.click();
  }
  back() {
    this.close();
  }
  close() {
    this.disconnect();
    this.el.close();
    this.el.remove();
    this.app.sheet = null;
    this.app.garage?.catchUp();
    if (this.anchor?.isConnected) {
      this.anchor.setAttribute("aria-expanded", "false");
      this.anchor.focus({ preventScroll: true });
    }
  }
};
