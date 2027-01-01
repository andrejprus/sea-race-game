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
      const options = { alpha: false, antialias: true, powerPreference: "high-performance" };
      gl = this.canvas.getContext("webgl2", { ...options, stencil: true }) ||
        this.canvas.getContext("webgl2", options);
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
  // At most one asynchronous diagnostic query. Never fence the GPU or
  // attribute a software renderer's wall time to a graphics device.
  timedRender(frame, dt, log) {
    const backend=this.backend, gl=backend.gl;
    if(!gl || !gl.createQuery) return backend.render(frame,dt);
    if(backend.timerQuery && backend.timerLog!==log){
      gl.deleteQuery(backend.timerQuery);
      backend.timerQuery=backend.timerLog=null;
    }
    if(!log) return backend.render(frame,dt);
    if(backend.timerExt===undefined)
      backend.timerExt=gl.getExtension("EXT_disjoint_timer_query_webgl2");
    const ext=backend.timerExt;
    if(!ext) return backend.render(frame,dt);
    let query=backend.timerQuery;
    if(query && gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
      const valid=!gl.getParameter(ext.GPU_DISJOINT_EXT) && backend.timerLog===log;
      log.gpuFrameMs=valid?gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6:null;
      gl.deleteQuery(query);
      backend.timerLog=null;
      backend.timerQuery=query=null;
    }
    if(query || gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))
      return backend.render(frame,dt);
    query=gl.createQuery();
    if(!query)return backend.render(frame,dt);
    backend.timerQuery=query;
    backend.timerLog=log;
    gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
    try {return backend.render(frame,dt);}
    finally {gl.endQuery(ext.TIME_ELAPSED_EXT);}
  }
  render(frame, dt, log) {
    if (this.loss) return;
    frame = SeaRace.waterProfiles.frame(frame);
    this.backend.wake = frame.replayWake || this.wake;
    try {
      return this.timedRender(frame,dt,log);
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
