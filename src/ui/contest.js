"use strict";

// Mounted once before Input binds the touch surfaces. On the water the two
// pushes share the same thumb area as the three aerial poses in flight.
SeaRace.ContestView = (() => {
  const signs = {
    handPush: '<path d="M7 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7c0 6-3 8-7 8-3 0-5-2-6-4l-3-6q1-3 4 0z"/>',
    footPush: '<path d="M4 3h7v5l3 4 6 2q2 1 2 4H4zM4 21h17M4 8h7m0 4 3-2m-1 5 3-2M2 5h2"/>',
    superman: '<circle cx="18" cy="8" r="2"/><path d="M2 14l7-1 6-2 6 5M9 13l-6-2"/>',
    noHands: '<circle cx="12" cy="5" r="2"/><path d="M3 5l5 4h8l5-4M12 9v6l-5 5M12 15l5 5"/>',
    oneHand: '<circle cx="12" cy="5" r="2"/><path d="M3 5l5 4h8l4 4M12 9v6l-5 5M12 15l5 5"/>',
  };
  const button = (action,name,key="") => `<button data-control="${action}" aria-label="${name}">
    ${key}<svg viewBox="0 0 24 24" aria-hidden="true">${signs[action]}</svg></button>`;
  const labels = ["Толчок рукой","Удар ногой"];
  const feedback = {
    pushFar: "Поравняйся с соперником",
    pushMiss: "Промах",
  };
  function message(e) {
    if (e.type !== "pushHit") return feedback[e.type];
    return e.ejected ? "Соперник за бортом!" : labels[+(e.limb === "foot")];
  }
  return class ContestView {
    constructor() {
      const byId = id => document.getElementById(id);
      this.air = byId("airPoses");
      this.air.innerHTML = button("superman","Superman",7) + button("noHands","No Hands",8) + button("oneHand","One Hand",9);
      this.pad = byId("pushActions");
      this.pad.innerHTML = button("handPush",labels[0]) + button("footPush",labels[1]);
      this.keys = byId("pushPrompt");
      this.keys.innerHTML = `<span><kbd>E</kbd>${labels[0]}</span><span><kbd>Z</kbd>${labels[1]}</span>`;
    }
    static controller(pad) {
      const labels = pad ? ["LB","R3"] : ["E","Z"];
      document.querySelectorAll("#pushPrompt kbd").forEach((el,i) => el.textContent = labels[i]);
    }
    message(e) { return message(e); }
    update(s) {
      const state = s.race.contest, a = s.player;
      const racing = !!state && !s.demo;
      if (racing !== this.racing) {
        this.racing = racing;
        this.pad.classList.toggle("racing",racing);
      }
      const hidden = !racing || a.fallen || a.jump || !this.air.hidden || s.prestart > 0;
      if (this.pad.hidden !== !!hidden) this.pad.hidden = !!hidden;
      const available = !hidden && s.race.time >= state.next && state.side !== 0;
      if (this.keys.hidden === !!available) this.keys.hidden = !available;
      if (hidden) return;
      const cooling = Math.max(0,state.next - s.race.time);
      const step = cooling ? Math.ceil(30 * cooling / state.cooldown) : 0;
      if (this.step !== step) {
        this.step = step;
        this.pad.style.setProperty("--ready",1-step/30);
        this.pad.classList.toggle("cooling",step > 0);
      }
      const side = available ? state.side > 0 ? "left" : "right" : "";
      const near = available && state.near;
      if (this.side === side && this.near === near) return;
      this.side = side;
      this.near = near;
      for (const el of [this.pad,this.keys]) {
        el.dataset.side = side;
        el.classList.toggle("near",near);
      }
    }
  };
})();
