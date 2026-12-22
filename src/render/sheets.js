"use strict";

SeaRace.SpraySheets = (() => {
  const { mix, clamp } = SeaRace.math;
  const rows = 30,
    columns = 28,
    stride = 8;
  const span = (rows + 1) * (columns + 1);
  const maxSheets = 24;

  // A ruled surface between packets of water thrown off the chine. Each row
  // starts at the actual hull orientation at emission time. This prevents a
  // sheet from swinging sideways with the nose in the middle of a drift.
  class SpraySheets {
    constructor() {
      this.vertices = new Float32Array(maxSheets * span * stride);
      const indices = [];
      for (let sheet = 0; sheet < maxSheets; sheet++) {
        for (let i = 0; i < rows; i++) {
          for (let j = 0; j < columns; j++) {
            const start = sheet * span + i * (columns + 1) + j,
              next = start + columns + 1;
            indices.push(start, next, start + 1, start + 1, next, next + 1);
          }
        }
      }
      this.indices = new Uint32Array(indices);
      this.count = 0;
    }

    update(wake, t, weather) {
      this.count = 0;
      for (const trail of wake.trails) {
        const { head, samples } = trail;
        if (!head || samples.length < 2) continue;
        for (const side of [-1, 1]) {
          let pointer = samples.length - 1;
          let pos = this.count * span * stride;
          const life = 0.232 + head.power * 0.046 + Math.max(0, side * head.slide) * 0.089;
          for (let i = 0; i <= rows; i++) {
            const age = (life * i) / rows,
              born = t - age;
            while (pointer > 0 && samples[pointer].t > born) pointer--;
            const b = samples[pointer + 1] || head;
            // Clamp faded rows after a recovery or jump to the first point
            // of the current run. Never interpolate geometry across a gap.
            const a =
              samples[pointer].segment === head.segment
                ? samples[pointer]
                : b.segment === head.segment
                  ? b
                  : head;
            const valid = born >= a.t - 0.001;
            const blend = clamp((born - a.t) / Math.max(0.0001, b.t - a.t));
            const x = mix(a.x, b.x, blend),
              z = mix(a.z, b.z, blend);
            const fx = mix(a.fx, b.fx, blend),
              fz = mix(a.fz, b.fz, blend);
            const slide = Math.max(0, side * mix(a.slide, b.slide, blend));
            const power = mix(a.power, b.power, blend);
            const intensity = clamp(power * 0.83 + 0.42 * slide, 0, 1.52);
            const speed = mix(a.speed, b.speed, blend);
            const surface = mix(a.surface, b.surface, blend);
            const drag = (1 - Math.exp(-1.72 * age)) / 1.72;
            for (let j = 0; j <= columns; j++) {
              const u = j / columns;
              const profile = Math.sin(u * Math.PI);
              const jitter =
                Math.sin(18 * u + born * 26 + side * 7) * 0.56 + Math.cos(u * 34 - born * 51) * 0.32;
              const spread =
                (3.34 + 3.65 * u + 1.82 * profile + 0.75 * jitter + 2.54 * slide) *
                Math.min(intensity, 1.3);
              const lift = (1.45 + 3.75 * profile + 1.26 * slide + jitter) * intensity;
              const along = -0.15 - 1.82 * u + speed * drag * (0.71 - 0.23 * u);
              const lateral = side * (0.52 + drag * spread);
              this.vertices[pos++] = x + fx * along - fz * lateral + weather.windX * age * age * 0.24;
              this.vertices[pos++] = surface + 0.025 + lift * age - 7.9 * age * age;
              this.vertices[pos++] = z + fz * along + fx * lateral + weather.windZ * age * age * 0.24;
              this.vertices[pos++] = u;
              this.vertices[pos++] = i / rows;
              this.vertices[pos++] = valid ? intensity : 0;
              this.vertices[pos++] = born;
              this.vertices[pos++] = side;
            }
          }
          this.count++;
        }
      }
      wake.impacts.sheets(this, t, weather, rows, columns, maxSheets);
      return this.count * span;
    }
    get elements() {
      return this.count * rows * columns * 6;
    }
  }
  return SpraySheets;
})();

SeaRace.shaders.sheetsVertex = `
  layout(location=0) in vec3 position;
  layout(location=1) in vec2 st;
  layout(location=2) in vec3 force;
  uniform mat4 VP;
  out vec2 uv;
  out vec3 source;
  out vec3 p;
  void main(){
    gl_Position=VP*vec4(position,1.);
    uv=st;
    p=position;
    source=force;
  }
`;
SeaRace.shaders.sheetsFragment = `
  in vec2 uv;
  in vec3 p,source;
  uniform sampler2D noiseMap;
  uniform vec3 eye;
  uniform vec3 shallow,skyLight;
  uniform float night;
  out vec4 result;
  void main(){
    vec2 st=vec2(uv.x,uv.y*.34)+vec2(source.z*.26,source.y*.67);
    vec4 spray=texture(noiseMap,st*vec2(.55,.41));
    vec4 trace=texture(noiseMap,st*vec2(1.65,1.06)+spray.ba*.05);
    float threads=texture(noiseMap,st*vec2(3.65,.39)).r;
    float density=.49*spray.r+.24*trace.r+.27*threads;
    float rise=smoothstep(.04,.44,uv.y);
    float fall=(1.-smoothstep(.37,.95,uv.y+1.2*(density-.48)))*(1.-smoothstep(.63,1.,uv.y));
    float edge=smoothstep(.0,.21,min(uv.x,1.-uv.x));
    float bubbles=smoothstep(.18,.67,density+.35*(trace.g-.5));
    float filaments=smoothstep(.15,.83,threads*.62+trace.g*.42+spray.b*.22);
    if(abs(source.z)>1.5){
      float rip=1.-smoothstep(.263,.93,uv.y+1.36*(density-.447));
      float tear=smoothstep(.047,.69,.45*spray.g+.55*trace.r+.36*(threads-.48));
      fall=rip*(.32+.51*tear)*smoothstep(.04,.31,uv.y)*(1.-smoothstep(.67,1.,uv.y));
    }
    float alpha=fall*edge*clamp(source.x,0.,1.)*(.06+.77*bubbles+.22*filaments);
    float holes=smoothstep(.18,.61,trace.r+.36*(spray.g-.5)+.22*(threads-.5));
    alpha*=mix(.43,1.32,holes)*(.39+.91*trace.g);
    float near=length(eye-p);
    alpha*=smoothstep(.8,2.4,near)*(1.-smoothstep(42.,86.,near));
    float froth=clamp(.19+rise*.42+.54*bubbles,0.,1.);
    vec3 surface=mix(mix(vec3(.03,.54,.67),shallow,.56),vec3(.93,.994,1.),froth);
    surface*=mix(vec3(1.),skyLight,.19);
    result=vec4(surface*mix(vec3(1.),vec3(.47,.68,.91),night),clamp(alpha*.82,.0,.88));
  }
`;
