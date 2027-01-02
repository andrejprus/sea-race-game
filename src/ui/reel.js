"use strict";

SeaRace.Reel = (() => {
  const { byId, seconds } = SeaRace.ui;
  const { icon, rgb } = { icon: SeaRace.icon, rgb: SeaRace.fleet.rgb };
  const shots = {
    front: "Спереди",
    chase: "Погоня",
    profile: "Сбоку",
    overhead: "Сверху",
    pilot: "Гонщица",
  };
  const rates = [1, 0.5, 0.25];
  const tool = (name, title, content, value = "") =>
    `<button class="tool" aria-label="${title}" data-hint="${title}" data-action="${name}" data-value="${value}">${content}</button>`;

  class Reel {
    constructor(app, from, round = 0) {
      this.app = app;
      this.from = from;
      this.session = app.session;
      this.mark = this.session.race.knockout?.rounds[round - 1];
      if (this.mark) {
        this.returnScroll = app.panel.querySelector(".ko-result .sheet-main")?.scrollTop ?? 0;
      }
      this.follow = this.mark?.out ?? 0;
      this.clip = this.session.archive ?? (!round && this.session.journey
        ? new SeaRace.archive.Showcase(this.session,this.session.journey,this.session.history.end)
        : new SeaRace.highlights.Playback(this.session, this.session.roundClips?.[round - 1]));
      this.duel = this.clip.history.duel;
      this.orbit = new SeaRace.Orbit();
      this.orbit.reel = true;
      this.orbit.mark(this.mark ? "chase" : "front");
      this.orbit.now = { ...this.orbit.goal };
      this.controller = new AbortController();
      this.colors = [rgb(this.session.config.look.colors.body), ...SeaRace.profile.rivals.map(rgb)];
    }
    subjects() {
      const m = this.mark;
      if (!m) return "";
      const ids = [...new Set([m.out, m.safe, 0])];
      const choices = ids.map((id) => {
        const color = SeaRace.ui.paint(id, this.session.config);
        const label = id === m.out ? "Вылет" : id === m.safe ? "Проход" : "Мой заезд";
        return `<button data-action="follow" data-value="${id}" aria-label="${label} · ${SeaRace.profile.racers[id]}"
            aria-pressed="${id === this.follow}"><i style="background:${color}"></i>${SeaRace.profile.racers[id]}</button>`;
      });
      return `<nav class="ko-follow" aria-label="За кем следит камера">${choices.join("")}</nav>`;
    }
    decision() {
      if (!this.duel) return "";
      const { exchange, instant } = this.duel;
      const title = exchange ? "К смене мест" : "К сближению";
      const tip = (exchange ? "Последняя смена мест" : "Минимальный разрыв") + " · " + seconds(instant);
      return `<button type="button" class="ko-decision" data-action="duel" aria-label="${tip}" aria-describedby="ko-lead" data-hint="${tip}">
        ${icon("trace", 21)}
        <span id="ko-lead"></span>
        <span>${title} ${icon("right", 14)}</span>
      </button>`;
    }
    showLead(time) {
      const gap = this.duel.at(time);
      const id = gap > 0 ? this.mark.safe : this.mark.out;
      const value = Math.abs(gap);
      let amount;
      if (value < 0.001) amount = "< 1 мм";
      else if (value < 0.01) amount = "+" + Math.round(value * 1000) + " мм";
      else if (value < 1) amount = "+" + Math.round(value * 100) + " см";
      else amount = "+" + SeaRace.knockoutView.gapText(value);
      const name = SeaRace.profile.racers[id];
      SeaRace.ui.text(this.lead, gap === 0 ? "Вровень" : name + " " + amount);
    }
    open() {
      const el = this.app.panel;
      el.className = this.mark ? "cinema ko-cinema" : "cinema";
      const title = this.mark
        ? "Раунд " + this.mark.number + " · " + SeaRace.knockoutView.gapText(this.mark.gap)
        : SeaRace.atlas.inline(this.session.track);
      const caption = !this.mark
        ? "Повтор"
        : this.mark.out === 0
          ? "Ваш вылет"
          : "Выбывает " + SeaRace.profile.racers[this.mark.out];
      el.innerHTML = `<div id="viewfinder" aria-label="Вращение камеры"></div>
        <header class="reel-header">
          ${tool("back", "Назад", icon("back", 20))}
          <div><span class="eyebrow">${caption}${this.mark ? " · " + SeaRace.atlas.inline(this.session.track) : ""}</span><h2 id="heading">${title}</h2></div>
          <button data-action="photo" aria-label="Снимок" class="action primary">${icon("camera", 20)} Снимок</button>
        </header>
        ${this.subjects()}
        <footer class="reel-controls">
          <button class="reel-bed" data-action="seabed" hidden aria-pressed="false" aria-label="Камера у дна">Дно</button>
          <div class="reel-angles">
            ${this.decision()}
            <nav aria-label="Камера">${Object.entries(shots)
              .map(
                ([id, title]) =>
                  `<button data-action="shot" data-value="${id}" aria-pressed="${id === this.orbit.key}">${this.mark && id === "pilot" ? "Пилот" : title}</button>`,
              )
              .join("")}</nav>
            <div class="reel-zoom">${tool("zoom", "Отдалить", "−", 1.14)}${tool("zoom", "Приблизить", "+", 0.87)}</div>
          </div>
          <div class="timeline">
            ${tool("playback", "Воспроизвести", icon("play", 19))}
            <input id="seek" aria-label="Момент заезда" type="range" min="0" max="2000" step="1" value="2000">
            <output id="timecode" for="seek"></output>
            ${tool("rate", "Изменить скорость", SeaRace.i18n.decimal(this.clip.rate) + "×")}
          </div>
        </footer>`;
      this.orbit.attach(byId("viewfinder"));
      this.bed = el.querySelector('[data-action="seabed"]');
      this.showBed = false;
      this.slider = byId("seek");
      this.play = el.querySelector('[data-action="playback"]');
      this.speed = el.querySelector('[data-action="rate"]');
      this.label = byId("timecode");
      if (this.duel) {
        this.lead = byId("ko-lead");
        const track = document.createElement("div");
        track.className = "ko-seek";
        const ratio = (this.duel.instant - this.clip.start) / (this.clip.end - this.clip.start);
        track.style.setProperty("--instant", ratio);
        this.slider.replaceWith(track);
        track.append(this.slider);
      }
      this.play.disabled = this.slider.disabled = this.clip.end === 0;
      this.slider.addEventListener("input", () => {
        const c = this.clip;
        c.seek(c.start + (Number(this.slider.value) / 2000) * (c.end - c.start));
      });
      window.addEventListener(
        "keydown",
        (event) => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.target === this.slider) return;
          if (event.code === "Space" && !event.repeat && !(event.target instanceof HTMLButtonElement)) {
            event.preventDefault();
            this.clip.toggle();
          }
          if (["ArrowLeft", "ArrowRight"].includes(event.code)) {
            event.preventDefault();
            this.clip.seek(this.clip.time + (event.code === "ArrowRight" ? 0.25 : -0.25));
          }
        },
        { signal: this.controller.signal },
      );
      if (this.from === "result" && !this.app.reduced) this.clip.toggle();
      this.update();
    }
    close() {
      this.orbit.close();
      this.controller.abort();
      this.app.reel = null;
      this.app.show(this.from);
      if (this.mark) {
        const trigger = this.app.panel.querySelector(
          `[data-action=koReplay][data-value="${this.mark.number}"]`,
        );
        const rows = trigger?.closest(".sheet-main");
        if (rows) rows.scrollTop = this.returnScroll;
        trigger?.focus({ preventScroll: true });
        // Keep the previous page, even if the player entered from its end.
        // On rotation, reveal the original round if it no longer fits.
        trigger?.scrollIntoView({ block: "nearest", behavior: "instant" });
        this.app.panels.pager.refresh();
      }
    }
    handle(action, value) {
      switch (action) {
        case "reel":
        case "back":
          this.close();
          return;
        case "pause":
        case "confirm":
        case "playback":
          this.clip.toggle();
          break;
        case "duel":
          if (this.duel) {
            this.clip.seek(this.duel.instant);
            this.app.dirty = true;
          }
          break;
        case "follow":
          if (this.follow === Number(value)) break;
          this.follow = Number(value);
          if (!this.app.reduced)
            this.app.renderer.canvas.animate?.([{ opacity: 0.65 }, { opacity: 1 }], {
              duration: 180,
              easing: "ease-out",
            });
          for (const button of this.app.panel.querySelectorAll("[data-action=follow]"))
            button.setAttribute("aria-pressed", button.dataset.value === value);
          this.app.dirty = true;
          break;
        case "seabed":
          if (!this.bed.hidden) {
            this.showBed = !this.showBed;
            this.app.dirty = true;
          }
          break;
        case "shot":
          this.showBed = false;
          this.orbit.mark(value);
          this.app.panel
            .querySelectorAll('[data-action="shot"]')
            .forEach((el) => el.setAttribute("aria-pressed", el.dataset.value === value));
          break;
        case "zoom":
          this.orbit.zoom(Number(value));
          break;
        case "rate":
          this.clip.rate = rates[(rates.indexOf(this.clip.rate) + 1) % rates.length];
          this.speed.textContent = SeaRace.i18n.decimal(this.clip.rate) + "×";
          break;
        case "photo":
          this.photo();
          break;
      }
    }
    update() {
      const { time, start, end, playing } = this.clip;
      const hideBed = this.orbit.goal.height >= -.12 || this.app.renderer.name !== "WebGL 2";
      if (hideBed) this.showBed = false;
      if (hideBed !== this.bed.hidden) this.bed.hidden = hideBed;
      if (String(this.showBed) !== this.bed.getAttribute("aria-pressed"))
        this.bed.setAttribute("aria-pressed", String(this.showBed));
      this.slider.value = end === start ? 0 : Math.round((2000 * (time - start)) / (end - start));
      SeaRace.Choices.range(this.slider);
      this.label.textContent = seconds(time);
      if (this.duel) this.showLead(time);
      this.slider.setAttribute("aria-valuetext", this.label.textContent);
      if (playing !== this.lastPlaying) {
        this.lastPlaying = playing;
        this.play.innerHTML = icon(playing ? "pause" : "play", 19);
        this.play.dataset.hint = playing ? "Пауза" : "Воспроизвести";
        this.play.setAttribute("aria-label", this.play.dataset.hint);
      }
    }
    get settled() {
      return (
        !this.clip.playing &&
        !this.lastPlaying &&
        this.clip.time === this.clip.previous &&
        this.orbit.settled
      );
    }
    frame(dt) {
      const sampled = this.clip.at(dt, this.follow);
      // Hold the final duel on screen right at the buzzer. All previous
      // eliminations retain their real finish flags in the sampled history.
      if (this.mark) sampled.racers[this.mark.out].finishTime = null;
      this.update();
      const orbit = this.orbit.update(dt, this.app.reduced);
      if (this.showBed) orbit.seabed = true;
      return {
        ...this.session.config,
        ...sampled,
        follow: this.follow,
        helmetFit: this.session.hinges.at(sampled.t),
        track: this.session.track,
        gates: this.session.circuit?.gates,
        colors: this.colors,
        orbit,
      };
    }
    photo() {
      if (this.app.renderer.loss || this.saving) return;
      this.saving = true;
      this.clip.playing = false;
      // WebGL releases the back buffer on presentation. Draw and encode during
      // the same event, without permanently enabling preserveDrawingBuffer.
      const name =
        "Sea-Stack-Sprint-" +
        String(this.session.track.index + 1).padStart(2, "0") +
        "-" +
        Math.round(this.clip.time * 1000) +
        ".png";
      const fail = () => {
        this.saving = false;
        this.app.notify("Не удалось сохранить снимок");
      };
      try {
        const screen = this.app.draw(0, true);
        if (!screen) return fail();
        const frame = document.createElement("canvas");
        frame.width = screen.width;
        frame.height = screen.height;
        const ctx = frame.getContext("2d", { alpha: false });
        ctx.drawImage(screen, 0, 0);
        if (this.app.effects.active)
          ctx.drawImage(this.app.effects.canvas, 0, 0, frame.width, frame.height);
        frame.toBlob((blob) => {
          if (!blob) {
            fail();
            return;
          }
          const a = document.createElement("a");
          try {
            a.download = name;
            a.href = URL.createObjectURL(blob);
            document.body.append(a);
            a.click();
            this.saving = false;
          } catch {
            fail();
          } finally {
            a.remove();
            if (a.href) setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          }
        }, "image/png");
      } catch {
        fail();
      }
    }
  }
  return Reel;
})();
