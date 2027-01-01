"use strict";

SeaRace.SpraySheets = (() => {
  const { mix, clamp } = SeaRace.math;
  const { spray } = SeaRace;
  const rows = 30,
    columns = 28,
    stride = 8;
  const span = (rows + 1) * (columns + 1);
  const maxSheets = 24;
  const width = new Float64Array(columns + 1);
  const height = new Float64Array(columns + 1);
  for (let j = 0; j <= columns; j++) {
    const u = j / columns, profile = Math.sin(u * Math.PI);
    width[j] = 2.65 + 2.71 * u + 1.52 * profile;
    height[j] = .74 + 3.18 * profile;
  }

  // A ruled surface between packets of water thrown off the chine. Each row
  // starts at the actual hull orientation at emission time. This prevents a
  // sheet from swinging sideways with the nose in the middle of a drift.
  class SpraySheets {
    constructor() {
      this.vertices = new Float32Array(maxSheets * span * stride);
      this.variation = new Float64Array(2 * span);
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

    update(wake, t, weather, water) {
      this.count = 0;
      for (const trail of wake.trails) {
        const { head, samples } = trail;
        if (!head || !head.spray || samples.length < 2) continue;
        for (const side of [-1, 1]) {
          let pointer = samples.length - 1;
          let pos = this.count * span * stride;
          // All craft use the same emission times and column positions.
          // Evaluate the time-dependent ripple once per side and frame.
          const first = this.count < 2;
          let phase = side === 1 ? span : 0;
          const rail = side === 1 ? "starboard" : "port";
          // Fixed emission times keep the edge of a previous fan from
          // contracting when the rider suddenly reverses the steering.
          const life = 0.41;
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
            const power = mix(a.power * a.spray, b.power * b.spray, blend);
            const earlier = a[rail], later = b[rail];
            const pressure = power * mix(earlier.load, later.load, blend);
            const bias = mix(a.bias, b.bias, blend);
            const launch = .48 * mix(a.rise, b.rise, blend);
            const currentX = mix(a.currentX, b.currentX, blend);
            const currentZ = mix(a.currentZ, b.currentZ, blend);
            const bow = mix(earlier.bow, later.bow, blend);
            const stern = mix(earlier.stern, later.stern, blend);
            const radius = mix(a.radius, b.radius, blend);
            const vx = mix(a.vx, b.vx, blend), vz = mix(a.vz, b.vz, blend);
            const drag = spray.travel(age, 0);
            const wind = (age - drag) * spray.wind[0];
            for (let j = 0; j <= columns; j++) {
              const u = j / columns;
              const intensity = Math.sqrt(pressure * (1 + bias * (1 - 2 * u)));
              if (first) this.variation[phase] =
                Math.sin(18 * u + born * 26 + side * 7) * 0.56 + Math.cos(u * 34 - born * 51) * 0.32;
              const jitter = this.variation[phase++];
              const spread = (width[j] + 0.62 * jitter + 2.57 * slide) * intensity + 2.7 * slide;
              const lift = Math.max(.1, (height[j] + 1.56 * slide + 0.83 * jitter) * intensity + launch);
              const along = a.arm * (1 - 2 * u);
              const carry = drag * (0.73 - 0.24 * u);
              const lateral = side * (radius + drag * spread);
              const rise = lift * age - 0.5 * spray.gravity * age * age;
              this.vertices[pos++] = x + fx * along - fz * lateral + vx * carry + currentX * (drag - carry) + weather.windX * wind;
              this.vertices[pos++] = mix(bow, stern, u) + 0.024 + rise;
              this.vertices[pos++] = z + fz * along + fx * lateral + vz * carry + currentZ * (drag - carry) + weather.windZ * wind;
              this.vertices[pos++] = u;
              this.vertices[pos++] = i / rows;
              this.vertices[pos++] = valid ? intensity * clamp(1 + rise * 7) : 0;
              this.vertices[pos++] = born;
              this.vertices[pos++] = side;
            }
          }
          this.count++;
        }
      }
      wake.impacts.sheets(this, t, weather, rows, columns, maxSheets, water);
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
    float rise=smoothstep(.02,.53,uv.y);
    float fall=(1.-smoothstep(.37,.95,uv.y+1.2*(density-.48)))*(1.-smoothstep(.63,1.,uv.y));
    float edge=smoothstep(.0,.21,min(uv.x,1.-uv.x));
    float bubbles=smoothstep(.18,.67,density+.35*(trace.g-.5));
    float filaments=smoothstep(.15,.83,threads*.62+trace.g*.42+spray.b*.22);
    if(abs(source.z)>1.5){
      float rip=1.-smoothstep(.263,.93,uv.y+1.36*(density-.447));
      float tear=smoothstep(.047,.69,.45*spray.g+.55*trace.r+.36*(threads-.48));
      fall=rip*(.32+.51*tear)*smoothstep(.04,.31,uv.y)*(1.-smoothstep(.67,1.,uv.y));
    }
    float holes=smoothstep(.18,.61,trace.r+.36*(spray.g-.5)+.22*(threads-.5));
    float alpha=fall*edge*clamp(source.x,0.,1.)*(.05+.71*bubbles+.29*filaments);
    if(abs(source.z)<1.5){
      // A stretched film breaks into streaks and finally disconnected drops.
      vec2 cracks=texture(noiseMap,p.xz*.87+vec2(source.y*.44,p.y*.53)).rg;
      float lace=smoothstep(.21,.64,trace.r+.25*threads+.44*(cracks.r-.5)-.27*rise);
      float torn=smoothstep(.12,.59,cracks.r+.23*(cracks.g-.5)+.28*holes-.23*rise);
      alpha*=mix(1.13,lace*torn,rise)*(.52+.89*torn);
    }
    alpha*=mix(.43,1.32,holes)*(.39+.91*trace.g);
    float near=length(eye-p);
    alpha*=smoothstep(.8,2.4,near)*(1.-smoothstep(42.,86.,near));
    float froth=clamp(.09+rise*.34+.58*bubbles,0.,1.);
    vec3 surface=mix(mix(vec3(.03,.54,.67),shallow,.56),vec3(.93,.994,1.),froth);
    surface*=mix(vec3(1.),skyLight,.19);
    ${SeaRace.shaders.waterDetail?.sheet ?? ""}
    result=vec4(surface*mix(vec3(1.),vec3(.47,.68,.91),night),clamp(alpha*.82,.0,.88));
  }
`;
