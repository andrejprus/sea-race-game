"use strict";

// Resolve only the opaque depth here, once, before the water covers it.
SeaRace.SceneDepth = class SceneDepth {
  constructor(gl) {
    this.gl = gl;
    // A depth blit requires identical source and destination formats. Requesting
    // a stencil attachment makes D24S8 explicit even on opaque WebGL canvases.
    this.enabled = gl.getParameter(gl.DEPTH_BITS) === 24 && gl.getParameter(gl.STENCIL_BITS) === 8;
    this.unit = 18;
  }

  release() {
    if (this.fbo) this.gl.deleteFramebuffer(this.fbo);
    if (this.depth) this.gl.deleteTexture(this.depth);
    this.fbo = this.depth = null;
  }

  allocate(w, h) {
    const gl = this.gl;
    this.release();
    this.fbo = gl.createFramebuffer();
    this.depth = gl.createTexture();
    if (!this.fbo || !this.depth) return false;
    gl.activeTexture(gl.TEXTURE0 + this.unit);
    gl.bindTexture(gl.TEXTURE_2D, this.depth);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH24_STENCIL8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, this.depth, 0);
    gl.drawBuffers([gl.NONE]);
    this.w = w;
    this.h = h;
    return gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  }

  resolve(w, h, output = null) {
    if (!this.enabled) return this.release();
    const gl = this.gl;
    try {
      if (!this.fbo || this.w !== w || this.h !== h) {
        if (!this.allocate(w, h)) {
          this.enabled = false;
          this.release();
          return;
        }
      } else gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbo);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    } finally {
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, output);
    }
  }
};

// Keep the original sample count. A multisampled floating point scene
// needs 8 bytes of colour and 4 of depth/stencil per sample, plus the
// resolved colour. Never allocate this on a large photo just to downsample it.
SeaRace.SceneHDR = class SceneHDR {
  static samples(gl) {
    if (!gl.getExtension("EXT_color_buffer_float")) return -1;
    const n = gl.getParameter(gl.SAMPLES);
    for (const format of [gl.RGBA16F, gl.DEPTH24_STENCIL8]) {
      if (n && !gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES)?.includes(n)) return -1;
    }
    return n;
  }
  constructor(gl, samples) {
    this.gl = gl;
    this.samples = samples;
  }
  allocate(w, h) {
    const gl = this.gl;
    let ready = false;
    try {
      this.fbo = gl.createFramebuffer();
      this.target = gl.createFramebuffer();
      this.color = gl.createRenderbuffer();
      this.depth = gl.createRenderbuffer();
      this.texture = gl.createTexture();
      if (!this.fbo || !this.target || !this.color || !this.depth || !this.texture) return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      for (const [buffer, format, attachment] of [
        [this.color, gl.RGBA16F, gl.COLOR_ATTACHMENT0],
        [this.depth, gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL_ATTACHMENT],
      ]) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, format, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffer);
      }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
      for (const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
      for (const key of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.texture, 0);
      ready = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      return ready;
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
      if (!ready) this.dispose();
    }
  }
  resolve(w, h) {
    const gl = this.gl;
    // Allocating a bloom target can temporarily bind the canvas again.
    // A multisample resolve requires equal formats on both sides.
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.target);
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fbo);
  }
  dispose() {
    const gl = this.gl;
    if (this.fbo) gl.deleteFramebuffer(this.fbo);
    if (this.target) gl.deleteFramebuffer(this.target);
    if (this.color) gl.deleteRenderbuffer(this.color);
    if (this.depth) gl.deleteRenderbuffer(this.depth);
    if (this.texture) gl.deleteTexture(this.texture);
    this.fbo = this.target = this.color = this.depth = this.texture = null;
  }
};
