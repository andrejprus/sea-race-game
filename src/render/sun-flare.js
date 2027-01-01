"use strict";

SeaRace.SunFlare = (() => {
  const { Program, texture } = SeaRace.device;
  const { ghosts } = SeaRace.sunlight;
  const n = ghosts.length + 1;
  const sizes = [1, 0.48, ...ghosts.flatMap(([k, r]) => [k, r])];
  const colours = [
    1,
    1,
    1,
    ...ghosts.flatMap(([, , colour, power]) =>
      [1, 3, 5].map((k) => (power * parseInt(colour.slice(k, k + 2), 16)) / 255),
    ),
  ];
  const constants = (s) => s.map((v) => v.toFixed(5)).join(",");

  // The three vertices sample the already resolved sun disc. This avoids
  // a GPU readback, query latency and stale brightness on a backward seek.
  const vertex = `
    layout(location=0) in vec2 clip;
    uniform sampler2D source;
    uniform vec4 aperture, sampleBox;
    out vec2 local;
    flat out vec3 tint;
    flat out int kind;
    const float sizes[${2 * n}]=float[](${constants(sizes)});
    const float colours[${3 * n}]=float[](${constants(colours)});
    float visible(){
      float sum=0.;
      for(int i=0;i<21;i++){
        float a=float(i)*2.39996323;
        vec2 p=vec2(cos(a),sin(a))*sqrt(float(i)/21.);
        vec3 c=textureLod(source,sampleBox.xy+p*sampleBox.zw,0.).rgb;
        // The direct sun disc is white even at sunset. Matte surfaces,
        // backlit hills and dark clouds block the flare progressively.
        sum+=smoothstep(.927,.995,min(c.r,min(c.g,c.b)));
      }
      return sum/21.;
    }
    void main(){
      int i=gl_InstanceID;
      float brightness=aperture.z*visible();
      vec2 center=aperture.xy*sizes[i*2];
      vec2 radius=vec2(aperture.w,1.)*sizes[i*2+1]*2.;
      gl_Position=vec4(center+clip*radius,0.,1.);
      if(brightness<=.00001)gl_Position=vec4(3.,3.,1.,1.);
      local=clip;
      tint=brightness*vec3(colours[i*3],colours[i*3+1],colours[i*3+2]);
      kind=i;
    }
  `;
  const fragment = `
    in vec2 local;
    flat in vec3 tint;
    flat in int kind;
    uniform vec3 light;
    out vec4 result;
    void main(){
      float r2=dot(local,local);
      if(r2>=1.)discard;
      vec2 q=abs(local);
      float r=sqrt(r2);
      vec3 shine;
      if(kind==0){
        float falloff=1.-smoothstep(.02,1.,r);
        float halo=.49/(1.+r2*62.)+.17/(1.+r2*6.);
        float axis=.67/(1.+q.x*q.x*22.+q.y*q.y*19600.);
        float ray=min(q.x,abs(q.x-q.y)*.707);
        float spokes=.39/(1.+r2*79.+ray*ray*22650.);
        float iris=.092*(1.-smoothstep(0.,.016,abs(r-.224)));
        shine=falloff*(halo*light*vec3(1.,.79,.48)+(axis+spokes)*vec3(1.,.89,.65)+iris*light);
      }else{
        float d=max(.976*q.x+.217*q.y,.976*q.y+.217*q.x);
        d=max(d,.7071*(q.x+q.y));
        float rim=smoothstep(.57,.87,d)*(1.-smoothstep(.87,.968,d));
        float base=(.29+.12*r)*(1.-smoothstep(.84,.966,d));
        shine=vec3(base)+.66*rim*vec3(.8,1.,.93);
      }
      result=vec4(tint*shine,1.);
    }
  `;
  class SunFlare {
    constructor(gl, screen) {
      this.gl = gl;
      this.screen = screen;
      this.program = new Program(gl, "sun flare", vertex, fragment);
    }
    paint(frame, camera, projection, resolved) {
      const lens = SeaRace.sunlight.project(frame, camera, projection);
      if (!lens) return;
      const { u, v, aspect, radius, strength } = lens;
      const { gl, program: p } = this;
      const { width: w, height: h } = gl.canvas;
      gl.activeTexture(gl.TEXTURE0 + 6);
      p.use();
      if (resolved) {
        gl.bindTexture(gl.TEXTURE_2D, resolved);
        p.vec4("sampleBox", u, v, radius / aspect, radius);
      } else {
        // Lower settings skip full-frame bloom. Copy only a tiny patch on
        // frames where the light actually falls inside the field of view.
        const side = 64;
        this.patch ??= texture(gl, 6, side, side, null, false, false);
        gl.bindTexture(gl.TEXTURE_2D, this.patch);
        const x = SeaRace.math.clamp(Math.floor(u * w) - 32, 0, Math.max(0, w - side));
        const y = SeaRace.math.clamp(Math.floor(v * h) - 32, 0, Math.max(0, h - side));
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, x, y, Math.min(w, side), Math.min(h, side));
        const r = Math.min(31, radius * h) / side;
        p.vec4("sampleBox", (u * w - x) / side, (v * h - y) / side, r, r);
      }
      p.int("source", 6);
      p.vec4("aperture", 2 * u - 1, 2 * v - 1, strength, 1 / aspect);
      p.vec3("light", frame.weather.palette[3]);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      gl.bindVertexArray(this.screen.vao);
      SeaRace.device.meter?.draw(gl, gl.TRIANGLES, 3, n);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, n);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
  }
  return SunFlare;
})();
