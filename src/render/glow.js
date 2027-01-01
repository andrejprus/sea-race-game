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
    uniform float intensity, edgeFilter, gradeColor;
    in vec2 uv;
    out vec4 result;
    float brightness(vec3 c){
      return dot(c,vec3(.243,.634,.123));
    }

    // The browser resolves polygon edges. There is still a second set of
    // edges inside the image (the horizon in a reflection, a stripe, the
    // rim of a drop). Filter only along high-contrast, coherent diagonals.
    vec3 smoothEdges(vec2 p){
      vec3 center=texture(scene,p).rgb;
      vec2 px=1./vec2(textureSize(scene,0)),d=px*.72;
      float a=brightness(texture(scene,p-d).rgb);
      float b=brightness(texture(scene,p+vec2(d.x,-d.y)).rgb);
      float c=brightness(texture(scene,p+vec2(-d.x,d.y)).rgb);
      float e=brightness(texture(scene,p+d).rgb);
      float hi=max(max(a,b),max(c,e)),lo=min(min(a,b),min(c,e));
      float span=hi-lo;
      if(span<max(.063,.178*hi))return center;
      vec2 dir=vec2(c+e-a-b,a+c-b-e);
      float major=max(abs(dir.x),abs(dir.y));
      if(major<.62*span)return center;
      float slope=min(abs(dir.x),abs(dir.y))/major;
      vec2 along=(dir/major)*px;
      vec3 pair=(texture(scene,p+.65*along).rgb+texture(scene,p-.65*along).rgb)*.5;
      if(edgeFilter<1.5)return mix(center,pair,.5*smoothstep(.023,.22,slope));
      vec3 wide=pair*.59+.205*(texture(scene,p+1.57*along).rgb+texture(scene,p-1.57*along).rgb);
      float value=brightness(wide);
      float signal=abs(a+e-b-c)/span;
      float weight=smoothstep(.023,.22,slope)*(.56-.23*smoothstep(.58,1.23,signal));
      return mix(center,value>=lo && value<=hi?wide:pair,weight);
    }
    void main(){
      vec2 p=uv*.5+.5;
      vec3 color=edgeFilter>0.?smoothEdges(p):texture(scene,p).rgb;
      vec3 near=vec3(0.), far=vec3(0.);
      if(intensity>0.) {
        near=texture(halo,p).rgb;
        far=texture(spread,p).rgb;
      }
      // Light diffuses into nearby water and mist. Screen blending keeps
      // existing whites intact, including snow and the bright crest of a wave.
      vec3 glow=(.43*near+.57*far)*intensity;
      // Apply contrast to luminance rather than clipping the individual
      // paint channels. Retain the hue of bright red and yellow signs.
      if(gradeColor<.5){
        result=vec4(color+glow*(1.-color)*(.84-.52*color),1.);
        return;
      }
      float luma=dot(color,vec3(.2126,.7152,.0722));
      float contrast=.19*(1.-luma)*(2.*luma-1.);
      vec3 c=color*(1.+contrast);
      float peak=max(c.r,max(c.g,c.b));
      c/=max(1.,peak);
      vec3 warmth=mix(vec3(.71,.91,1.08),light*vec3(1.11,1.03,.96),luma);
      c+=color*(warmth-.88)*(1.-color)*.26;
      // Warmth can push one channel just over white before the vignette.
      // Diffusion is additive and must not darken that channel at the rim.
      c+=glow*max(vec3(0.),1.-c)*(.84-.52*c);
      c*=1.-.058*dot(uv,uv)*smoothstep(.0,.85,luma);
      result=vec4(c,1.);
    }
  `;

  class Glow {
    constructor(gl, screen) {
      this.gl = gl;
      this.screen = screen;
      this.opaque = new SeaRace.SceneDepth(gl);
      Object.assign(this, Program.batch(gl, {
        collect: ["glints", fullScreen, collect],
        blur: ["lens diffusion", fullScreen, gaussian],
        grade: ["composite", fullScreen, grade],
      }));
    }
    trim(level) {
      if (level < 2 && this.far) {
        this.far.dispose();
        this.far = null;
      }
      if (!level && this.spark) {
        this.spark.dispose();
        this.near.dispose();
        this.spark = this.near = null;
      }
    }
    release() {
      this.trim(0);
      this.opaque.release();
      if (this.frame) this.gl.deleteTexture(this.frame);
      this.frame = this.resolved = null;
      this.underwater = false;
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
    }
    // The pre-water texture can share storage with the finished frame.
    // It must never be shown as the source of a lens droplet or sun flare.
    through(w, h, depth) {
      this.allocate(w, h);
      if (depth) this.opaque.resolve(w, h);
      else this.opaque.release();
      this.underwater = true;
      this.resolved = null;
      return this.frame;
    }
    run(frame) {
      const grade = frame.quality === "high" || frame.quality === "ultra";
      const bloom = SeaRace.pacing.lightLevel(frame.lightSettings?.bloom, grade);
      const edges = SeaRace.pacing.lightLevel(frame.lightSettings?.edgeFilter, grade);
      const shared = this.underwater;
      this.underwater = false;
      if (!shared) this.opaque.release();
      this.trim(bloom);
      if (!grade && !bloom && !edges) {
        if (!shared) this.release();
        return;
      }
      const { gl, screen } = this;
      const { width: w, height: h } = gl.canvas;
      this.allocate(w, h);
      if (bloom && !this.spark) {
        this.spark = new Target(gl, 7, Math.ceil(w / 4), Math.ceil(h / 4), false);
        this.near = new Target(gl, 8, this.spark.width, this.spark.height, false);
      }
      if (bloom > 1 && !this.far)
        this.far = new Target(gl, 9, Math.ceil(w / 8), Math.ceil(h / 8), false);
      const studio = frame.mode === "garage";
      const dark = studio ? 1 : Number(frame.weather.night || 0);
      gl.disable(gl.DEPTH_TEST);
      gl.activeTexture(gl.TEXTURE0 + 6);
      gl.bindTexture(gl.TEXTURE_2D, this.frame);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);

      this.resolved = this.frame;
      if (bloom) {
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
        if (bloom > 1) {
          this.far.bind();
          this.blur.int("image", 8);
          this.blur.vec2("stepSize", 3.42 / this.near.width, 3.42 / this.near.height);
          screen.draw();
        }
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      this.grade.use();
      this.grade.int("scene", 6);
      this.grade.int("halo", bloom ? 8 : 6);
      this.grade.int("spread", bloom > 1 ? 9 : bloom ? 8 : 6);
      this.grade.float("edgeFilter", edges);
      this.grade.float("gradeColor", grade ? 1 : 0);
      this.grade.vec3("light", frame.weather.palette[3]);
      const day = 0.31 + 0.07 * Math.min(1, (frame.weather.rain || 0) / 0.85);
      this.grade.float("intensity", !bloom ? 0 : studio ? 0.48 : SeaRace.math.mix(day, 0.73, dark));
      screen.draw();
      gl.enable(gl.DEPTH_TEST);
    }
  }
  return Glow;
})();
