"use strict";

(() => {
  // One overlay avoids native browser tooltips, including buttons inside
  // a horizontally scrolling equipment rail and next to the window edge.
  const tip = document.createElement("div");
  // Old system WebViews throw on :focus-visible. Keep touch focus from
  // opening a keyboard hint over the next button on these engines.
  const nativeFocus = globalThis.CSS?.supports?.("selector(:focus-visible)");
  let keyboard = false;
  if (!nativeFocus) {
    document.addEventListener("keydown", () => { keyboard = true; }, true);
    document.addEventListener("pointerdown", () => { keyboard = false; }, true);
  }
  SeaRace.focusVisible = node => nativeFocus ? node.matches(":focus-visible") :
    keyboard && node === document.activeElement;
  tip.className = "hint";
  tip.setAttribute("aria-hidden", "true");
  tip.hidden = true;
  document.body.append(tip);
  let timer, owner, fromKeyboard;
  function hide() {
    clearTimeout(timer);
    owner = null;
    fromKeyboard = false;
    tip.hidden = true;
    if (tip.parentNode !== document.body) document.body.append(tip);
  }
  function show(button, keyboard = false) {
    if (!button || (owner === button && keyboard === fromKeyboard)) return;
    hide();
    owner = button;
    fromKeyboard = keyboard;
    timer = setTimeout(() => {
      if (!owner?.isConnected || !owner.getClientRects().length) return hide();
      const pos = owner.getBoundingClientRect();
      // Tab may have scrolled the row into view. A later manual scroll can
      // leave focus on the same row even though it's behind the footer.
      if (
        !owner.matches(":hover") &&
        !owner.contains(document.elementFromPoint(pos.left + pos.width / 2, pos.top + pos.height / 2))
      )
        return hide();
      // In the top layer a modal obscures even a fixed, high-z-index hint.
      const dialog = owner.closest("dialog[open]");
      const dock = dialog?.querySelector("[data-hint-dock]");
      if (dialog) (dock || dialog).append(tip);
      tip.textContent = owner.dataset.hint;
      tip.hidden = false;
      if (dock) return;
      const left = (pos.left + pos.right - tip.offsetWidth) * 0.5;
      const top = pos.top - tip.offsetHeight - 9;
      tip.style.left = SeaRace.math.clamp(left, 8, innerWidth - tip.offsetWidth - 8) + "px";
      tip.style.top = (top < 8 ? pos.bottom + 9 : top) + "px";
    }, 480);
  }
  document.addEventListener("pointerover", (e) => {
    if (!fromKeyboard && e.pointerType === "mouse") show(e.target.closest("[data-hint]"));
  });
  // When the list moves under a stationary cursor, browsers can report
  // pointerover on a different row. Switch back only on actual mouse movement.
  document.addEventListener("pointermove", (e) => {
    if (!fromKeyboard || e.pointerType !== "mouse" || (!e.movementX && !e.movementY)) return;
    fromKeyboard = false;
    const button = e.target.closest("[data-hint]");
    if (owner !== button) {
      hide();
      show(button);
    }
  });
  document.addEventListener("pointerout", (e) => {
    if (!fromKeyboard && owner && !owner.contains(e.relatedTarget)) hide();
  });
  document.addEventListener("focusin", (e) => {
    if (!e.target.hasAttribute("data-hint") || !SeaRace.focusVisible(e.target)) return;
    show(e.target, true);
    e.target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  });
  // Native scrolling can finish after focusin or pointerover. Keep only
  // pending hints for the current button and let them use its final position.
  document.addEventListener(
    "scroll",
    () => {
      if (owner && (!tip.hidden || (!owner.matches(":hover") && !SeaRace.focusVisible(owner)))) hide();
    },
    true,
  );
  for (const name of ["pointerdown", "click", "keydown", "focusout"])
    document.addEventListener(name, hide, true);
  window.addEventListener("blur", hide);
  window.addEventListener("resize", hide);
})();
