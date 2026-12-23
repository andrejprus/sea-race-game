"use strict";

SeaRace.Glow = (() => {
  const { Target, Program, texture } = SeaRace.device;
  const { fullScreen } = SeaRace.shaders;
  // Resolve the browser's antialiased color buffer once. Extract tiny glints
  // before averaging so they survive the two downsampled blur radii.
  const collect = `
    uniform sampler2D image;
    uniform vec2 stepSize;
    uniform float night;
    in vec2 uv;
    out vec4 result;
    vec3 shine(vec2 p){
      vec3 c=texture(image,p).rgb;
      float peak=max(c.r,max(c.g,c.b));
      float luma=dot(c,vec3(.248,.62,.132));
      float gate=smoothstep(.71-.1*night,.975,.58*peak+.42*luma);
      return c*c*gate;
    }
    void main(){
      vec2 p=uv*.5+.5, q=stepSize;
      vec3 bright=shine(p+q)+shine(p-q)+shine(p+vec2(q.x,-q.y))+shine(p+vec2(-q.x,q.y));
      result=vec4(bright*.25,1.);
    }
  `;
  const gaussian = `
    uniform sampler2D image;
    uniform vec2 stepSize;
    in vec2 uv;
    out vec4 result;
    void main(){
      vec2 p=uv*.5+.5;
      vec3 sum=texture(image,p).rgb*.2;
      for(int i=0;i<8;i++){
        float a=float(i)*.78539816;
        vec2 d=vec2(cos(a),sin(a))*stepSize;
        sum+=texture(image,p+d*1.14).rgb*.072;
        sum+=texture(image,p+d*2.6).rgb*.028;
      }
      result=vec4(sum,1.);
    }
  `;
  const grade = `
    uniform sampler2D scene,halo,spread;
    uniform vec3 light;
    uniform float intensity;
    in vec2 uv;
    out vec4 result;
    void main(){
      vec2 p=uv*.5+.5;
      vec3 color=texture(scene,p).rgb;
      vec3 near=texture(halo,p).rgb;
      vec3 far=texture(spread,p).rgb;
      // Light diffuses into nearby water and mist. Screen blending keeps
      // existing whites intact, including snow and the bright crest of a wave.
      vec3 glow=(.43*near+.57*far)*intensity;
      vec3 c=mix(color,color*color*(3.-2.*color),.068);
      c+=color*light*(1.-color)*.043;
      c+=glow*(1.-c)*(.98-.46*c);
      result=vec4(c,1.);
    }
  `;

  class Glow {
    constructor(gl, screen) {
      this.gl = gl;
      this.screen = screen;
      this.collect = new Program(gl, "glints", fullScreen, collect);
      this.blur = new Program(gl, "lens diffusion", fullScreen, gaussian);
      this.grade = new Program(gl, "composite", fullScreen, grade);
    }
    release() {
      if (!this.frame) return;
      this.gl.deleteTexture(this.frame);
      this.spark.dispose();
      this.near.dispose();
      this.far.dispose();
      this.frame = null;
    }
    allocate(w, h) {
      if (this.frame && this.w === w && this.h === h) return;
      this.release();
      this.w = w;
      this.h = h;
      const gl = this.gl;
      // Firefox may keep an opaque multisampled canvas in RGBA8 while
      // Chromium and WebKit use RGB8. Copying RGB is valid for both formats.
      this.frame = texture(gl, 6, w, h, null, false, false);
      this.spark = new Target(gl, 7, Math.ceil(w / 4), Math.ceil(h / 4), false);
      this.near = new Target(gl, 8, this.spark.width, this.spark.height, false);
      this.far = new Target(gl, 9, Math.ceil(w / 8), Math.ceil(h / 8), false);
    }
    run(frame) {
      if (!["high", "ultra"].includes(frame.quality)) {
        this.release();
        return;
      }
      const { gl, screen } = this;
      const { width: w, height: h } = gl.canvas;
      this.allocate(w, h);
      const studio = frame.mode === "garage";
      const dark = studio ? 1 : Number(frame.weather.night || 0);
      gl.disable(gl.DEPTH_TEST);
      gl.activeTexture(gl.TEXTURE0 + 6);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);

      this.spark.bind();
      this.collect.use();
      this.collect.int("image", 6);
      this.collect.vec2("stepSize", 1 / w, 1 / h);
      this.collect.float("night", dark);
      screen.draw();

      this.near.bind();
      this.blur.use();
      this.blur.int("image", 7);
      this.blur.vec2("stepSize", 1.17 / this.spark.width, 1.17 / this.spark.height);
      screen.draw();
      this.far.bind();
      this.blur.int("image", 8);
      this.blur.vec2("stepSize", 3.42 / this.near.width, 3.42 / this.near.height);
      screen.draw();

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      this.grade.use();
      this.grade.int("scene", 6);
      this.grade.int("halo", 8);
      this.grade.int("spread", 9);
      this.grade.vec3("light", frame.weather.palette[3]);
      const day = 0.31 + 0.07 * Math.min(1, (frame.weather.rain || 0) / 0.85);
      this.grade.float("intensity", studio ? 0.48 : SeaRace.math.mix(day, 0.73, dark));
      screen.draw();
      gl.enable(gl.DEPTH_TEST);
    }
  }
  return Glow;
})();
