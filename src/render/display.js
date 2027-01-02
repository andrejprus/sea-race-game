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
  // The drawing buffer can be healthy while the visible layer is stale.
  // Restore the canvas that owns the context, keeping the loaded scene.
  reveal() {
    const canvas = this.canvas;
    const current = document.getElementById("game");
    if (current && current !== canvas) current.replaceWith(canvas);
    if (canvas.parentNode !== document.body)
      document.body.insertBefore(canvas, document.getElementById("cover"));
    canvas.hidden = false;
    for (const effect of canvas.getAnimations?.() ?? []) effect.cancel();
    for (const key of ["visibility", "display", "opacity"]) canvas.style.removeProperty(key);
  }
  reset() {
    this.endCheck();
    this.backend.reset();
    if (this.backend.gl) this.gridCheck = { misses: 0, samples: 0, next: 0 };
  }
  endCheck() {
    const check = this.gridCheck;
    if (!check) return;
    const gl = this.backend.gl;
    if (check.sync) gl.deleteSync(check.sync);
    if (check.buffer) gl.deleteBuffer(check.buffer);
    this.gridCheck = null;
  }
  // The HUD and audio can keep running over an old preview or an empty
  // drawing buffer. Check a narrow column twice during the countdown.
  // Only collect completed GPU work. A slow or unavailable readback is
  // inconclusive and must not downgrade an otherwise working renderer.
  checkStart(frame) {
    if (frame.mode !== "race" || frame.capture || frame.previewCamera) return;
    if (!(frame.countdown > 0)) return this.endCheck();
    const { gl } = this.backend, check = this.gridCheck;
    // Let several frames pass before polling, even on a fast GPU.
    if (frame.t < (check.sync ? check.collect : check.next) || gl.isContextLost()) return;
    if (!gl.fenceSync || !gl.getBufferSubData) return this.endCheck();
    try {
      return this.sampleGrid(gl, check, frame.t);
    } catch {
      // Some privacy settings deny reads even for a local drawing buffer.
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      this.endCheck();
    }
  }
  sampleGrid(gl, check, time) {
    if (check.sync) {
      const state = gl.clientWaitSync(check.sync, 0, 0);
      if (state === gl.TIMEOUT_EXPIRED && ++check.polls < 12) {
        // A stalled preview may have no further draws to submit this fence.
        if (check.polls === 1) gl.flush();
        return;
      }
      if (state !== gl.ALREADY_SIGNALED && state !== gl.CONDITION_SATISFIED)
        return this.endCheck();
      gl.deleteSync(check.sync);
      check.sync = null;
      const pixels = new Uint32Array(check.size);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, check.buffer);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, pixels);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      // The game requests an opaque canvas. No bytes at all can mean
      // that the browser has refused pixel access.
      if (!pixels.some(Boolean)) return this.endCheck();
      check.samples++;
      const flat = pixels.every(v => v === pixels[0]);
      if (flat && check.flat) return false;
      if (!flat && check.previous) {
        if (check.previous.length !== pixels.length || pixels.some((v, i) => v !== check.previous[i]))
          return this.endCheck();
        if (check.samples >= 3) return false;
      }
      if (check.samples >= 3) return this.endCheck();
      check.flat = flat;
      check.previous = flat ? null : pixels;
      return;
    }
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    if (w < 16 || h < 32) return this.endCheck();
    check.buffer ??= gl.createBuffer();
    if (!check.buffer) return this.endCheck();
    check.size = Math.min(1024, Math.floor(h * .65));
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, check.buffer);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, check.size * 4, gl.STREAM_READ);
    gl.readPixels(w >> 1, (h - check.size) >> 1, 1, check.size, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    check.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!check.sync) return this.endCheck();
    check.polls = 0;
    check.collect = time + .08;
    check.next = time + .2;
  }
  bind(canvas) {
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (this.canvas !== canvas) return;
      this.endCheck();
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
    this.endCheck();
    let canvas = this.canvas;
    if (replace) {
      canvas = document.createElement("canvas");
      canvas.id = "game";
      canvas.setAttribute("aria-label", "Гоночная трасса");
    }
    const backend = new SeaRace.CanvasRenderer(canvas, this.wake);
    if (replace) {
      this.canvas.replaceWith(canvas);
      this.canvas = canvas;
    }
    this.loss = false;
    this.backend = backend;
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
    frame=SeaRace.venueLight.frame(frame);
    frame = SeaRace.waterProfiles.frame(frame);
    this.backend.wake = frame.replayWake || this.wake;
    try {
      // Collect the previous frame before submitting another scene, so
      // the driver never has to drain the current draw to return the data.
      if (this.gridCheck?.sync && this.checkStart(frame) === false)
        throw Error("No moving picture on the starting grid");
      const camera = this.timedRender(frame,dt,log);
      const check = this.gridCheck;
      if (check && frame.mode === "race" && !frame.capture && !frame.previewCamera) {
        check.misses = camera ? 0 : check.misses + 1;
        if (check.misses >= 3 && !this.backend.gl.isContextLost())
          throw Error("No camera on the starting grid");
        if (camera && !check.sync) this.checkStart(frame);
      }
      return camera;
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
