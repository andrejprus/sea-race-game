"use strict";

(() => {
  // One overlay avoids native browser tooltips, including buttons inside
  // a horizontally scrolling equipment rail and next to the window edge.
  const tip = document.createElement("div");
  tip.className = "hint";
  tip.setAttribute("aria-hidden", "true");
  tip.hidden = true;
  document.body.append(tip);
  let timer, owner;
  function hide() {
    clearTimeout(timer);
    owner = null;
    tip.hidden = true;
  }
  function show(button) {
    if (!button || owner === button) return;
    hide();
    owner = button;
    timer = setTimeout(() => {
      if (!owner?.isConnected || !owner.getClientRects().length) return hide();
      tip.textContent = owner.dataset.hint;
      tip.hidden = false;
      const pos = owner.getBoundingClientRect();
      const left = (pos.left + pos.right - tip.offsetWidth) * 0.5;
      const top = pos.top - tip.offsetHeight - 9;
      tip.style.left = SeaRace.math.clamp(left, 8, innerWidth - tip.offsetWidth - 8) + "px";
      tip.style.top = (top < 8 ? pos.bottom + 9 : top) + "px";
    }, 480);
  }
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "mouse") show(e.target.closest("[data-hint]"));
  });
  document.addEventListener("pointerout", (e) => {
    if (owner && !owner.contains(e.relatedTarget)) hide();
  });
  document.addEventListener("focusin", (e) => {
    if (e.target.matches("[data-hint]:focus-visible")) show(e.target);
  });
  for (const name of ["pointerdown", "click", "keydown", "focusout", "scroll"])
    document.addEventListener(name, hide, true);
  window.addEventListener("blur", hide);
  window.addEventListener("resize", hide);
})();
