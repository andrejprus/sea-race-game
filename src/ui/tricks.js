"use strict";

SeaRace.TrickView = (() => {
  const { figures, keys, available } = SeaRace.tricks;
  const { write } = SeaRace.i18n;
  const byId = id => document.getElementById(id);
  const title = key => figures[key].name;
  const signed = n => (n > 0 ? "+" : "") + n;
  const status = {
    clean: "Чистая посадка",
    rough: "Жёсткая посадка",
    incomplete: "Трюк не завершён",
  };

  function line(moves) {
    if (moves.length <= 2) return moves.map(title).join(" + ");
    return "×" + moves.length + "  ·  " + title(moves.at(-1));
  }

  return class TrickView {
    constructor() {
      this.panel = byId("airTrick");
      this.poses = byId("airPoses");
      this.name = byId("trickName");
      this.value = byId("trickValue");
      this.detail = byId("trickDetail");
      this.bar = this.panel.querySelector("i");
      this.buttons = byId("trickKeys");
      this.keys = keys.map((key, j) => {
        const node = document.createElement("span");
        node.textContent = j + 1;
        node.title = title(key);
        return node;
      });
      this.buttons.replaceChildren(...this.keys);
      this.until = 0;
      this.panel.hidden = this.poses.hidden = true;
    }

    result(s, event) {
      this.until = s.clock + 1.8;
      this.panel.hidden = false;
      this.panel.dataset.phase = event.outcome;
      this.buttons.hidden = true;
      write(this.name, line(event.tricks));
      write(this.value, signed(event.points));
      const delta = Math.round(event.boost * 100);
      write(this.detail, status[event.outcome] + (delta ? "  ·  Турбо " + signed(delta) + "%" : ""));
      this.bar.style.transform = "scaleX(1)";
    }

    update(s) {
      const b = s.player, flight = b.stunt, time = b.body.flightTime;
      // Keep short wave skips quiet, including the rebound after a trick.
      if (!flight || (!flight.moves.length && !flight.blocked && (b.skipCount || b.airTime + time < .6))) {
        if (!this.poses.hidden) this.poses.hidden = true;
        if (!this.panel.hidden && s.clock >= this.until) this.panel.hidden = true;
        return;
      }
      this.until = 0;
      const { turn, pose, moves, blocked } = flight;
      this.panel.hidden = false;
      this.poses.hidden = !pose && !available(b, "oneHand");
      this.buttons.hidden = moves.length > 0;
      this.panel.dataset.phase = blocked ? "late" : "air";
      let any = false;
      for (let i = this.buttons.hidden ? 6 : 0; i < keys.length; i++) {
        const key = keys[i];
        const ready = available(b, key);
        any ||= ready;
        if (!this.buttons.hidden) this.keys[i].classList.toggle("ready", ready);
        if (!figures[key].axis) {
          const button = this.poses.children[i-6];
          button.classList.toggle("dim", !ready && pose?.key !== key);
        }
      }
      write(this.value, SeaRace.i18n.decimal(time, 1) + " с");
      const action = turn && !turn.done ? turn : pose && !pose.done ? pose : null;
      const progress = action ? action.progress : moves.length ? 1 : time / (time + b.airTime);
      this.bar.style.transform = "scaleX(" + progress + ")";
      if (blocked) {
        write(this.name, title(blocked));
        write(this.detail, "Мало времени");
      } else if (moves.length) {
        write(this.name, line(moves.map(move => move.key)));
        if (action) {
          const speed = Math.hypot(b.pitchRate, b.yawRate, b.bankRate);
          const hint = action === turn && flight.active.includes(turn.key)
            ? Math.round(speed * 180 / Math.PI) + "°/с" : "Удерживай";
          write(this.detail, Math.min(99, Math.round(100*progress)) + "%  ·  " + hint);
        } else {
          // A pose is credited at full reach, well before both hands or
          // boots are back. Only result() can announce an actual landing.
          const extended = pose && Math.max(b.freeFeet, b.freeLeft, b.freeRight) > .001;
          const cue = !extended ? "К посадке" : pose.returning ? "Возврат" : "Можно отпустить";
          write(this.detail, "✓  " + cue);
        }
      } else {
        write(this.name, any ? "Трюки" : "Посадка");
        write(this.detail, "");
      }
    }
  };
})();
