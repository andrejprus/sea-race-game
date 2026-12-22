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
    constructor(app, from) {
      this.app = app;
      this.from = from;
      this.session = app.session;
      this.clip = new SeaRace.highlights.Playback(this.session);
      this.orbit = new SeaRace.Orbit();
      this.orbit.reel = true;
      this.orbit.mark("front");
      this.orbit.now = { ...this.orbit.goal };
      this.controller = new AbortController();
      this.colors = [rgb(this.session.config.look.colors.body), ...SeaRace.profile.rivals.map(rgb)];
    }
    open() {
      const el = this.app.panel;
      el.className = "cinema";
      el.innerHTML = `<div id="viewfinder" aria-label="Вращение камеры"></div>
        <header class="reel-header">
          ${tool("back", "Назад", icon("back", 20))}
          <div><span class="eyebrow">Повтор</span><h2 id="heading">${this.session.track.name}</h2></div>
          <button data-action="photo" class="action primary">${icon("camera", 20)} Снимок</button>
        </header>
        <footer class="reel-controls">
          <div class="reel-angles">
            <nav aria-label="Камера">${Object.entries(shots)
              .map(
                ([id, title]) =>
                  `<button data-action="shot" data-value="${id}" aria-pressed="${id === "front"}">${title}</button>`,
              )
              .join("")}</nav>
            <div class="reel-zoom">${tool("zoom", "Отдалить", "−", 1.14)}${tool("zoom", "Приблизить", "+", 0.87)}</div>
          </div>
          <div class="timeline">
            ${tool("playback", "Воспроизвести", icon("play", 19))}
            <input id="seek" aria-label="Момент заезда" type="range" min="0" max="2000" step="1" value="2000">
            <output id="timecode" for="seek"></output>
            ${tool("rate", "Изменить скорость", "0,5×")}
          </div>
        </footer>`;
      this.orbit.attach(byId("viewfinder"));
      this.slider = byId("seek");
      this.play = el.querySelector('[data-action="playback"]');
      this.speed = el.querySelector('[data-action="rate"]');
      this.label = byId("timecode");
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
        case "shot":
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
          this.speed.textContent = String(this.clip.rate).replace(".", ",") + "×";
          break;
        case "photo":
          this.photo();
          break;
      }
    }
    update() {
      const { time, start, end, playing } = this.clip;
      this.slider.value = end === start ? 0 : Math.round((2000 * (time - start)) / (end - start));
      SeaRace.Choices.range(this.slider);
      this.label.textContent = seconds(time);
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
      const sampled = this.clip.at(dt);
      this.update();
      return {
        ...this.session.config,
        ...sampled,
        helmetFit: this.session.hinges.at(sampled.t),
        track: this.session.track,
        gates: this.session.circuit?.gates,
        colors: this.colors,
        orbit: this.orbit.update(dt, this.app.reduced),
      };
    }
    photo() {
      if (this.app.renderer.loss || this.saving) return;
      this.saving = true;
      this.clip.playing = false;
      // WebGL releases the back buffer on presentation. Draw and encode during
      // the same event, without permanently enabling preserveDrawingBuffer.
      const screen = this.app.renderer.canvas;
      const frame = document.createElement("canvas");
      this.app.dirty = true;
      this.app.draw(0);
      frame.width = screen.width;
      frame.height = screen.height;
      const ctx = frame.getContext("2d", { alpha: false });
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
        ctx.drawImage(screen, 0, 0);
        if (this.app.effects.active)
          ctx.drawImage(this.app.effects.canvas, 0, 0, frame.width, frame.height);
        frame.toBlob((blob) => {
          if (!blob) {
            fail();
            return;
          }
          const a = document.createElement("a");
          a.download = name;
          a.href = URL.createObjectURL(blob);
          document.body.append(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          this.saving = false;
        }, "image/png");
      } catch {
        fail();
      }
    }
  }
  return Reel;
})();
