"use strict";

// Blend two live renders using exactly the same camera, simulation time,
// lights and resolution. A saved screen image would swim when orbiting.
SeaRace.WorkshopBlend = class WorkshopBlend {
  constructor(gl, screen) {
    this.gl = gl;
    this.screen = screen;
    this.program = new SeaRace.device.Program(
      gl,
      "part change",
      SeaRace.shaders.fullScreen,
      `
      in vec2 uv;
      uniform sampler2D previous;
      uniform float weight;
      out vec4 result;
      void main(){
        result=vec4(texture(previous,uv*.5+.5).rgb,weight);
      }
    `,
    );
  }
  store() {
    const gl = this.gl;
    const { width: w, height: h } = gl.canvas;
    if (!this.view || this.width !== w || this.height !== h) {
      this.release();
      this.view = SeaRace.device.texture(gl, 13, w, h, null, false, false);
      this.width = w;
      this.height = h;
    }
    gl.activeTexture(gl.TEXTURE0 + 13);
    gl.bindTexture(gl.TEXTURE_2D, this.view);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
  }
  paint(amount) {
    const gl = this.gl;
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.program.use();
    this.program.int("previous", 13);
    this.program.float("weight", amount);
    this.screen.draw();
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
  }
  release() {
    if (!this.view) return;
    this.gl.deleteTexture(this.view);
    this.view = null;
  }
};
