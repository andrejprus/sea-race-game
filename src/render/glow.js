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
      vec3 c=clamp(texture(image,p).rgb,0.,1.);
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
  // The scene and lens drops sample the same highlights. The material
  // shaders already produce display-referred midtones. Roll off only the
  // highlights, preserving each colour's channel proportions.
  const response = `
    uniform float exposure;
    vec3 displayResponse(vec3 color){
      if(exposure<=0.)return color;
      color=clamp(color,0.,32.)*exposure;
      float top=max(color.r,max(color.g,color.b));
      float over=max(0.,top-.80);
      return color*(1.-over*over/((over+.20)*max(.80,top)));
    }
  `;
  const grade = `
    ${response}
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
      color=displayResponse(color);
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
    static response = response;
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
      if (this.hdr) this.hdr.dispose();
      else if (this.frame) this.gl.deleteTexture(this.frame);
      this.hdr = null;
      this.exposure = 0;
      this.frame = this.resolved = null;
      this.underwater = false;
    }
    // Called with the canvas bound, before drawing the opaque scene.
    // Auto keeps the lightweight path even when it reaches High.
    begin(frame, camera) {
      const { gl } = this, { width:w, height:h } = gl.canvas;
      const choice = frame.lightSettings?.quality;
      const requested = (choice === "ultra" || choice === "high") &&
        (frame.quality === "ultra" || frame.quality === "high") && this.opaque.enabled;
      if (requested && this.samples == null) {
        try { this.samples = SeaRace.SceneHDR.samples(gl); }
        catch { this.samples = -1; }
      }
      const enabled = requested && this.samples >= 0 &&
        w*h*(12*Math.max(1,this.samples)+8) <= 128*1024*1024;
      if (this.hdr && (!enabled || this.w !== w || this.h !== h)) this.release();
      if (!enabled) return;
      if (!this.hdr) {
        this.release();
        const scene = new SeaRace.SceneHDR(gl,this.samples);
        let ready;
        try { ready = scene.allocate(w,h); }
        catch { ready = false; }
        if (!ready) {
          this.samples = -1;
          return;
        }
        this.hdr = scene;
        this.frame = scene.texture;
        this.w = w;
        this.h = h;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.hdr.fbo);
      // Use the visible sun and cloud cover as a light meter. Recording
      // and seeking a replay must never depend on the previously seen shot.
      const { sun, night, rain, fog } = frame.weather;
      const { aim, eye } = camera;
      const x = aim[0]-eye[0], y = aim[1]-eye[1], z = aim[2]-eye[2];
      const facing = Math.max(0,(x*sun[0]+y*sun[1]+z*sun[2])/Math.max(.01,Math.hypot(x,y,z)));
      const shade = Math.min(1,(rain||0)+Math.max(0,(fog||0)-.007)*62);
      const target = 1+.06*(night||0)+.025*shade-.045*facing**4*(1-shade)*(1-(night||0));
      const adapt = this.exposure && frame.mode === "race" && !frame.capture && !frame.reduceMotion;
      this.exposure = adapt ? SeaRace.math.mix(this.exposure,target,1-Math.exp(-1.7*frame.motionDt)) : target;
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
      if (depth) this.opaque.resolve(w, h, this.hdr?.fbo);
      else this.opaque.release();
      this.underwater = true;
      this.resolved = null;
      return this.frame;
    }
    run(frame) {
      if (frame.mode === "garage" && this.hdr) this.release();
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
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D, this.frame);
      if (this.hdr) this.hdr.resolve(w,h);
      else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);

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
      this.grade.float("exposure", this.hdr ? this.exposure : 0);
      this.grade.vec3("light", frame.weather.palette[3]);
      const day = 0.31 + 0.07 * Math.min(1, (frame.weather.rain || 0) / 0.85);
      this.grade.float("intensity", !bloom ? 0 : studio ? 0.48 : SeaRace.math.mix(day, 0.73, dark));
      screen.draw();
      gl.enable(gl.DEPTH_TEST);
    }
  }
  return Glow;
})();
