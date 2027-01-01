"use strict";

// Keep the browser's multisampled colour and depth buffers as the main target.
// Only the opaque depth is resolved here, once, before the water covers it.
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

  resolve(w, h) {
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
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    }
  }
};
