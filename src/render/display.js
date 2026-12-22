"use strict";

// If the graphics driver is reset, the canvas keeps its identity but all
// GPU resources become invalid. Recreate them without restarting the race.
SeaRace.Display = class Display {
  constructor(wake, onLost, onReady) {
    this.wake = wake;
    this.onLost = onLost;
    this.onReady = onReady;
    this.canvas = document.getElementById("game");
    this.loss = false;
    this.bind(this.canvas);
    this.init();
  }
  get name() {
    return this.backend.name;
  }
  reset() {
    this.backend.reset();
  }
  bind(canvas) {
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (this.canvas !== canvas) return;
      this.loss = true;
      this.onLost();
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        if (this.loss && this.canvas === canvas) {
          this.fallback(true);
          this.onReady(true);
        }
      }, 4500);
    });
    canvas.addEventListener("webglcontextrestored", () => {
      if (this.canvas !== canvas || !this.loss) return;
      clearTimeout(this.timeout);
      this.loss = false;
      this.init();
      this.onReady(this.backend instanceof SeaRace.CanvasRenderer);
    });
  }
  init() {
    let gl;
    try {
      gl = this.canvas.getContext("webgl2", {
        alpha: false,
        antialias: true,
        powerPreference: "high-performance",
      });
      if (gl) {
        this.backend = new SeaRace.WebGLRenderer(gl, this.wake);
        return;
      }
    } catch (error) {
      console.warn("WebGL 2", error);
    }
    this.fallback(!!gl);
  }
  fallback(replace) {
    if (replace) {
      const canvas = document.createElement("canvas");
      canvas.id = "game";
      canvas.setAttribute("aria-label", "Гоночная трасса");
      this.canvas.replaceWith(canvas);
      this.canvas = canvas;
    }
    this.loss = false;
    this.backend = new SeaRace.CanvasRenderer(this.canvas, this.wake);
  }
  render(frame, dt) {
    if (this.loss) return;
    this.backend.wake = frame.replayWake || this.wake;
    try {
      return this.backend.render(frame, dt);
    } catch (error) {
      if (this.backend instanceof SeaRace.CanvasRenderer) throw error;
      console.warn("WebGL 2", error);
      this.fallback(true);
      this.onReady(true);
      this.backend.wake = frame.replayWake || this.wake;
      return this.backend.render(frame, dt);
    }
  }
};
