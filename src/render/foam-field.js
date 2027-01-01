"use strict";

// A sparse field in world space. Keep the sources, not a series of images.
// Reprojecting them into the wake texture works when a replay jumps, the
// camera follows another boat or the renderer changes resolution.
SeaRace.FoamField = (() => {
  const hz = 5, lifetime = 30, width = 10;
  const corners = [0,1,2,2,1,3];
  const unit = x => Math.max(0, Math.min(1, x));
  const ease = x => x*x*(3 - 2*x);
  const step = t => Math.floor(t*hz + 1e-6);
  class FoamField {
    static quads = 240;

    constructor(boats, history = 20) {
      this.boats = boats;
      this.stride = boats*width;
      this.rows = Math.ceil((lifetime + history)*hz) + 2;
      this.data = new Float32Array(this.rows*this.stride);
      this.last = -1;
      this.wetness = history > 0 ? new SeaRace.Wetness(boats, history) : null;
    }

    begin(time) {
      const row = step(time);
      if (row <= this.last) return false;
      this.last = row;
      return true;
    }

    // One sample per 20 cm at walking speed, or about four metres at
    // racing speed. Tie a strip to the wet segment, never across a jump.
    record(b, p, weather) {
      if (b.id < 0 || b.id >= this.boats || this.last < 0) return;
      const compression = unit((b.surface?.compression || 0)*4);
      const pressure = unit((p.port.load + p.starboard.load)*.5);
      const load = unit(1.08*p.froth + .24*p.churn + p.power*(
        .16*pressure + .14*compression + .1*Math.abs(p.slide) + .13*p.drive));
      if (load < .12) return;
      const d = this.data, i = (this.last % this.rows)*this.stride + b.id*width;
      d[i] = this.last + 1;
      d[i+1] = p.x;
      d[i+2] = p.z;
      // Surface drift at emission. Only a small fraction of the wind
      // reaches the film. Stronger wind and rain break it up sooner.
      d[i+3] = p.currentX + .012*(weather.windX || 0);
      d[i+4] = p.currentZ + .012*(weather.windZ || 0);
      d[i+5] = load;
      d[i+6] = .45 + .62*load + .23*Math.abs(p.slide);
      d[i+7] = p.segment;
      const loss = .16*(weather.rain || 0) + .13*(+weather.storm || 0);
      d[i+8] = (5 + (lifetime-5)*load)*(1 - unit(loss));
      d[i+9] = p.slide;
    }

    clip(start, end) {
      const view = new FoamField(this.boats, end-start);
      if (view.wetness) this.wetness?.copyTo(view.wetness, start, end);
      view.last = Math.min(this.last, step(end));
      const first = Math.max(0, this.last-this.rows+1, view.last-view.rows+1);
      for (let row=first; row<=view.last; row++) {
        const i = (row % this.rows)*this.stride;
        view.data.set(this.data.subarray(i, i+this.stride), (row % view.rows)*this.stride);
      }
      return view;
    }

    // Append triangles after the float rims. No extra texture, pass or
    // draw call. Recent sources have priority if many boats turn together.
    write(output, vertices, center, time, detail) {
      if (!(detail > 0) || this.last < 0) return vertices;
      const d = this.data, stride = this.stride, rows = this.rows;
      let at = vertices*8;
      const stop = Math.min(output.length, at + 48*Math.floor(FoamField.quads*detail));
      const first = Math.max(0, this.last-rows+1, step(time-lifetime));
      const extent = .5/center[2];
      for (let row=Math.min(this.last, step(time-1.6)); row>=first; row--) {
        const base = (row % rows)*stride, before = ((row+rows-1) % rows)*stride;
        const age = time - row/hz;
        for (let j=0; j<stride; j+=width) {
          const i = base+j;
          if (d[i] !== row+1 || age >= d[i+8]) continue;
          const x = d[i+1] + d[i+3]*age, z = d[i+2] + d[i+4]*age;
          if (Math.abs(x-center[0]) > extent+16 || Math.abs(z-center[1]) > extent+16) continue;
          const k = before+j;
          let dx=0, dz=0;
          if (row > 0 && d[k] === row && d[k+7] === d[i+7]) {
            dx = x - d[k+1] - d[k+3]*(age+1/hz);
            dz = z - d[k+2] - d[k+4]*(age+1/hz);
            // Reject discontinuities after a reset or on opposite sides
            // of a strong current. Leave two patches instead of a bridge.
            if (dx*dx + dz*dz > 144) dx=dz=0;
          }
          const length = Math.sqrt(dx*dx+dz*dz);
          const fx = length > .01 ? dx/length : 0;
          const fz = length > .01 ? dz/length : 1;
          const radius = d[i+6] + .09*age;
          const offset = d[i+9]*radius*.48;
          const cx = x - dx*.5 + fz*offset, cz = z - dz*.5 - fx*offset;
          const half = length*.5 + radius;
          if (Math.abs(cx-center[0]) > extent+half || Math.abs(cz-center[1]) > extent+half) continue;
          const fall = unit((age/d[i+8]-.45)/.55);
          const decay = 1 - fall*fall;
          const power = d[i+5]*ease(unit((age-1.6)/1.4))*decay/(1+.049*age);
          if (power < .004) continue;
          if (at+48 > stop) return at/8;
          const phase = row*.57 + j*1.17 + age*.49;
          for (let n=0; n<6; n++) {
            const u = (corners[n]&1)*2-1, v = (corners[n]&2)-1;
            output[at++] = cx + u*radius*fz + v*half*fx;
            output[at++] = cz - u*radius*fx + v*half*fz;
            output[at++] = u;
            output[at++] = v;
            output[at++] = power;
            output[at++] = half/radius;
            output[at++] = phase;
            output[at++] = -5;
          }
        }
      }
      return at/8;
    }
  }
  return FoamField;
})();
