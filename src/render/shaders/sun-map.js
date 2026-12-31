"use strict";

// The local shadow follows the rider and includes moving objects. Alongside
// it keep a depth-only projection of the whole shoreline, refreshed only on
// a course, sun direction or quality change. It also lights the mirror pass.
SeaRace.SunMap = class {
  constructor(gl, programs) {
    this.gl = gl;
    this.targets = [programs.solid, programs.sea];
    this.depth = programs.depth;
    this.fbo = gl.createFramebuffer();
    this.map = gl.createTexture();
    this.resize(1);
    for (const program of this.targets) program.use().int("sunMap", 20);
  }

  resize(size) {
    if (this.size === size) return;
    this.size = size;
    this.coast = null;
    const gl = this.gl, target = gl.TEXTURE_2D;
    gl.activeTexture(gl.TEXTURE0 + 20);
    gl.bindTexture(target, this.map);
    gl.texImage2D(target, 0, gl.DEPTH_COMPONENT16, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_SHORT, null);
    gl.texParameteri(target, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(target, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    // Interpolate comparison results in the shader. Linear depth compares
    // are implementation-dependent on mobile hardware and in Firefox.
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, target, this.map, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    this.ready = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    if (this.ready && size === 1) gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    for (const program of this.targets) program.use().float("sunTexel", 0);
  }

  update(scene, sun, detail) {
    const size = detail > .8 ? 2048 : detail > .6 ? 1536 : detail > .3 ? 1024 : 768;
    this.resize(size);
    // Interpolated forecasts also normalise identical directions. Quantise
    // the drift to less than one texel of shadow travel on a 100 m cliff.
    const threshold = 2.4 / size;
    // The texture handle identifies the current course without keeping all
    // of its high-detail geometry alive after the course has been released.
    if (!this.ready || (this.coast === scene.coast &&
        sun.every((x, i) => Math.abs(x - this.sun[i]) < threshold))) return;
    this.coast = scene.coast;
    this.sun = sun.slice();
    const { add, scale, identity, multiply, view } = SeaRace.math;
    const gl = this.gl;
    const center = [0, 21, 0], far = 455, span = 316;
    const light = view(add(center, scale(sun, far)), center);
    const projection = new Float32Array([
      1 / span, 0, 0, 0,
      0, 1 / span, 0, 0,
      0, 0, -1 / far, 0,
      0, 0, -1, 1,
    ]);
    const vp = multiply(projection, light.matrix);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.viewport(0, 0, size, size);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const program = this.depth.use();
    program.matrix("VP", vp);
    program.matrix("model", identity);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.05, 2);
    for (const batch of scene.batches) {
      // Skip animated vessels, spray, and camera-dependent detail meshes.
      if (batch.mesh && !batch.matrix && !batch.geometry && !batch.veil && !batch.visibility?.bed)
        batch.mesh.draw();
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (const target of this.targets) {
      target.use().matrix("sunVP", vp);
      target.float("sunTexel", 1 / size);
    }
  }

  static fragment = `
    uniform highp sampler2DShadow sunMap;
    uniform mat4 sunVP;
    uniform float sunTexel;

    float coastlineSun(vec3 point, vec3 N, float width) {
      if(sunTexel<=0.)return 1.;
      float grazing=1.-clamp(dot(N,sun),0.,1.);
      vec3 at=point+N*((.26+.73*grazing)*632.*sunTexel);
      vec3 q=(sunVP*vec4(at,1.)).xyz*.5+.5;
      float edge=shadowEdge(q);
      if(edge>.497)return 1.;
      q.z-=.000114+sunTexel*.137;
      vec2 cell=q.xy/sunTexel-.5;
      // On the smaller maps a single texel already spans a large part
      // of the penumbra. Interpolate the four neighbouring comparisons.
      if(sunTexel>=1./1024.) {
        vec2 st=fract(cell);
        vec3 corner=vec3((floor(cell)+.5)*sunTexel,q.z);
        vec3 dx=vec3(sunTexel,0.,0.),dy=dx.yxz;
        float a=mix(texture(sunMap,corner),texture(sunMap,corner+dx),st.x);
        float b=mix(texture(sunMap,corner+dy),texture(sunMap,corner+dx+dy),st.x);
        return mix(mix(a,b,st.y),1.,smoothstep(.451,.497,edge));
      }
      vec2 mid=floor(cell+.5);
      vec2 phase=cell-mid;
      // Three shifted tent weights in each direction. Their sum is 1
      // even as the nearest texel changes under a moving wave.
      vec2 s=.5-phase,t=.5+phase;
      vec2 soft=.5*s*t*clamp(width-1.,0.,1.);
      vec2 lo=.5*s*s+soft,hi=.5*t*t+soft;
      vec2 center=1.-lo-hi;
      vec2 pos=(mid+.5)*sunTexel;
      float light=0.;
      for(int y=-1;y<=1;++y){
        float weight=y==0?center.y:y<0?lo.y:hi.y;
        vec3 uv=vec3(pos+vec2(0.,float(y)*sunTexel),q.z);
        vec3 stepX=vec3(sunTexel,0.,0.);
        light+=weight*(lo.x*texture(sunMap,uv-stepX)+center.x*texture(sunMap,uv)+hi.x*texture(sunMap,uv+stepX));
      }
      return mix(light,1.,smoothstep(.451,.497,edge));
    }
  `;
};
