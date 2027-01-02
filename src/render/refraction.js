"use strict";

// Bend the resolved race image once, before the HUD. Coordinates within a
// bead start at its centre, positive Y down, in units of its two radii.
SeaRace.Refraction = (() => {
  // One fixed buffer for all contacts. A block fits in the minimum WebGL 2
  // uniform block size and leaves the vertex uniform budget independent of
  // the number of path samples. Y increases down the glass.
  const capacity = 72, stride = 32;
  const defaultHorizon = [.62, .86, 1];
  const vertex = `
    layout(location = 0) in vec2 corner;
    struct Contact {
      vec4 box, form, lens, lobe, thread, first, last, bounds;
    };
    layout(std140) uniform Film { Contact drops[${capacity}]; };
    out vec2 local;
    flat out vec4 box, form, lens, lobe, thread, first, last;
    void main() {
      Contact d = drops[gl_InstanceID];
      box = d.box;
      form = d.form;
      lens = d.lens;
      lobe = d.lobe;
      thread = d.thread;
      first = d.first;
      last = d.last;
      local = mix(d.bounds.xy, d.bounds.zw, corner);
      gl_Position = vec4((box.xy + local * box.zw) * 2. - 1., 0., 1.);
    }
  `;
  const fragment = `
    ${SeaRace.Glow.response}
    uniform sampler2D scene;
    uniform vec4 light;
    uniform vec4 sky;
    in vec2 local;
    flat in vec4 box, form, lens, lobe, thread, first, last;
    out vec4 result;

    // Join the two round sections with a continuous normal at the neck.
    // The local radius also controls the optical power of a thin film.
    void joinFilm(inout vec3 water, inout vec2 slope, vec3 next, vec2 gradient, float neck) {
      float t = clamp(.5 + .5 * (next.x - water.x) / neck, 0., 1.);
      water = mix(water, next, t);
      water.x += t * (1.-t) * neck;
      slope = mix(slope, gradient, t);
    }
    float knot(int i) {
      return i < 4 ? first[max(i,0)] : last[min(2,i-4)];
    }
    vec2 centreLine(float u) {
      float p = 6. * u;
      int i = min(5, int(p));
      float a = knot(i-1), b = knot(i), c = knot(i+1), d = knot(i+2);
      float t = p - float(i);
      float m = c-a, p2 = 2.*a-5.*b+4.*c-d, p3 = 3.*(b-c)+d-a;
      return vec2(b + .5*t*(m + t*(p2 + t*p3)), 3.*(m + t*(2.*p2 + 3.*t*p3)));
    }

    void main() {
      // The pinned edge undulates as the water recoils. Keep the same
      // local profile in the Canvas path and the optical surface.
      float y = clamp(local.y, -1.1, 1.1);
      float frequency = 3.65 + 1.1*lens.w;
      float wave = y * frequency + 4.*form.y;
      float centre = form.x*y + form.y*(y*y-.34) + last.w*sin(wave);
      float width = max(.26, 1. + form.z*y + form.w*(2.*y*y-.38) + last.w*cos(1.37*wave));
      float x = (local.x-centre) / width;
      // Analytic derivatives avoid two-pixel blocks in the refracted view,
      // particularly on the steep side of a moving bead.
      float radius = length(vec2(x, local.y));
      float dx = form.x + 2.*form.y*y + frequency*last.w*cos(wave);
      float dw = form.z + 4.*form.w*y - 1.37*frequency*last.w*sin(1.37*wave);
      vec2 slope = vec2(x/width, (y-(dx+dw*x)*x/width)*lens.z) / max(.001, radius);
      vec3 water = vec3(1.-radius, 1., 1.);
      if (lobe.z > 0.) {
        vec2 delta = (local-lobe.xy)/lobe.zw;
        float distance = length(delta);
        float side = (1.-distance)*lobe.z;
        joinFilm(water, slope, vec3(side, lobe.z, 1.), delta / max(.001,distance), min(.32, lobe.z*.64));
      }
      if (thread.x > 0.) {
        float u = clamp((-local.y-.56) / thread.x, 0., 1.);
        vec2 line = centreLine(u);
        float phase = thread.z + thread.w*local.y;
        float wavelet = sin(phase);
        float pulse = .82 + .33*wavelet, taper = 1.-.68*u;
        float neck = thread.y*pulse*taper;
        vec2 q = vec2(local.x-line.x, (local.y+.56+u*thread.x)/lens.z);
        float depth = length(q);
        vec2 grad = q / max(.001,depth);
        if (u > 0. && u < 1.) {
          float widening = .33*thread.w*cos(phase)*taper + .68*pulse/thread.x;
          grad.y = lens.z*(grad.x*line.y/thread.x - thread.y*widening);
        }
        float gaps = smoothstep(.34,.84,u) * (1. - smoothstep(-.78,.44,wavelet));
        float fade = (1.-smoothstep(.78,1.,u))*(.93-.22*u)*(1.-.92*gaps);
        joinFilm(water, slope, vec3(neck-depth, max(.012, neck), fade), grad, .11);
      }

      float aa = clamp(.64*fwidth(water.x), .011, .19);
      float coverage = smoothstep(-aa,aa,water.x)*water.z;
      if (coverage <= .001) discard;
      float r = clamp(1.-water.x / water.y, 0., 1.);
      float r2 = r*r, h = sqrt(max(.01, 1.-r2));
      vec3 normal = normalize(vec3(slope*r, (.44 + .42*lens.y)*h));
      vec2 uv = box.xy + local*box.zw;
      float path = 1.-smoothstep(.24,.74,water.y);
      vec2 scale = box.zw * (water.y + .22*path);
      vec2 bend = normal.xy * (.28 + .51*lens.y + .25*path) * h;
      bend.y += .14*(form.z-.25*lens.w)*h;
      vec3 color = texture(scene, uv-bend*scale).rgb;
      vec2 centreUV = mix(box.xy, uv, path);
      vec3 bounced = texture(scene, centreUV - normal.xy*scale*(1.55+2.25*lens.y)).rgb;

      float fresnel = pow(max(0.,1.-normal.z),3.);
      vec2 view = vec2(.5-box.x, box.y-.5);
      vec2 key = normalize(vec2(light.x + .08*lens.w, -sky.w) + view*vec2(.72,.37));
      float facing = dot(normal.xy, key);
      float rim = smoothstep(.5,.96,r2);
      color = displayResponse(mix(color, bounced, .09 + .47*fresnel));
      color *= 1. - .32*max(0.,facing) - .32*rim;
      float filmLine = path * pow(abs(normal.x), 5.) * (.11 + .16 * max(0., facing));
      color += sky.rgb * light.y * (.18*fresnel + .25*smoothstep(.87,1.,r2) + filmLine);
      float glint = max(0., dot(normal,vec3(key*.78,.625)));
      float gleam = pow(glint,38.+58.*lens.y) + .28*pow(glint,11.);
      float focus = pow(max(0.,-facing),3.) * (1.-smoothstep(.64,1.,r2));
      float arc = smoothstep(.44,.8,r2) * (1.-smoothstep(.8,.96,r2));
      float fringe = arc * pow(max(0.,-facing), 7.);
      vec3 sun = mix(vec3(.79,.94,1.),vec3(1.,.75,.41),light.z);
      color += sun * (gleam*light.w + (.71*focus + .46*fringe)*light.y);
      result = vec4(color, coverage * lens.x);
    }
  `;

  const steps = 32;
  const circle = Float32Array.from({ length: 2 * steps }, (_, k) => {
    const theta = (k >> 1) * Math.PI * 2 / steps;
    return k % 2 ? Math.sin(theta) : Math.cos(theta);
  });

  function rim(ctx, d, radius) {
    ctx.beginPath();
    const step = d.w < 6 && d.h < 6 && !d.lobe ? 4 : 2;
    for (let k = 0; k < circle.length; k += step) {
      let y = circle[k + 1] * radius;
      const wave = y * (3.65 + 1.1 * d.skew) + 4 * d.bend;
      const centre = d.lean * y + d.bend * (y * y - .34) + (d.rough || 0) * Math.sin(wave);
      const width = Math.max(.26, 1 + d.pear * y + d.ridge * (2 * y * y - .38)
        + (d.rough || 0) * Math.cos(1.37 * wave));
      let x = centre + circle[k] * radius * width;
      if (d.lobe > .45) {
        // Extend just the arc facing the absorbed bead. There is only
        // one outline even when the new contact is still nearly round.
        const u = x * d.w, v = y * d.h;
        const length = Math.max(.01, Math.hypot(u, v));
        const along = (u*d.lobeX + v*d.lobeY) / length;
        const away = Math.abs(u*d.lobeY - v*d.lobeX) / length;
        if (along > 0 && away < 1.42 * d.lobe) {
          const arc = Math.sqrt(Math.max(0, d.lobe * d.lobe - away * away));
          const fade = Math.min(1, (1.42 - away / d.lobe) * 2);
          const stretch = 1 + fade * Math.max(0, radius * (along + arc) / length - 1);
          x *= stretch;
          y *= stretch;
        }
      }
      ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  // The software path follows the same seven control points as the shader.
  // Build two banks once per trail so the clip and the reflected edge agree.
  const edge = new Float32Array(2 * 19);
  function runnel(ctx, d, x, y, scene, light) {
    const p = d.path, height = d.reach * d.h;
    const trailSteps = height < 16 ? 6 : height < 36 ? 12 : 18;
    const start = -.56 * d.h;
    const alpha = ctx.globalAlpha, half = d.thread * d.w;
    let left = Infinity, right = -Infinity;
    for (let i = 0; i <= trailSteps; i++) {
      const u = i / trailSteps, k = Math.min(5, Math.floor(6 * u)), v = 6 * u - k;
      const a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], e = p[Math.min(6, k + 2)];
      const mid = (b + .5 * v * (c - a + v * (2*a - 5*b + 4*c - e + v * (3*(b-c) + e-a)))) * d.w;
      const pulse = Math.sin(d.beadPhase - (.56 + d.reach * u) * d.beadRate);
      const width = half * (.82 + .33 * pulse) * (1 - .68 * u) * Math.min(1, (1 - u) * 4);
      edge[i * 2] = mid - width;
      edge[i * 2 + 1] = mid + width;
      left = Math.min(left, mid - width);
      right = Math.max(right, mid + width);
    }

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= trailSteps; i++) ctx.lineTo(edge[2*i], start - height * i / trailSteps);
    for (let i = trailSteps; i >= 0; i--) ctx.lineTo(edge[2*i+1], start - height * i / trailSteps);
    ctx.closePath();
    ctx.strokeStyle = "rgba(2,20,36,.29)";
    ctx.lineWidth = Math.min(.95, half);
    ctx.stroke();
    ctx.clip();
    if (scene?.width && scene.height) {
      const sx = scene.width / ctx.canvas.width, sy = scene.height / ctx.canvas.height;
      // Refract across the local tangent. Adjacent strips magnify about
      // the same point at the seam. A short trickle needs only one strip.
      const step = height < 16 ? 6 : height < 36 ? 3 : height < 84 ? 2 : 1;
      const span = height * step / 6, pad = half + 1;
      const width = right - left + 2 * pad, zoom = 1.51 + .83 * d.focus;
      ctx.globalAlpha = alpha * .86;
      for (let i = 0; i < 6; i += step) {
        const top = start - height * (i + step) / 6;
        const slope = (p[i] - p[i + step]) * d.w / span;
        const offset = p[i + step] * d.w - top * slope;
        ctx.save();
        ctx.transform(zoom, 0, (1 - zoom) * slope, 1, (1 - zoom) * offset, 0);
        ctx.drawImage(scene, (x + left - pad) * sx, (y + top - half * .19) * sy,
          width * sx, span * sy, left - pad, top, width, span);
        ctx.restore();
      }
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(1,24,46,.14)";
    ctx.fill();
    ctx.beginPath();
    const side = light > 0 ? 1 : 0;
    for (let i = 0; i <= trailSteps; i++) ctx.lineTo(edge[2*i+side], start - height * i / trailSteps);
    ctx.strokeStyle = "rgba(228,248,255,.45)";
    ctx.lineWidth = Math.min(2.4, half * 1.3);
    ctx.stroke();
    // Narrow caustics on the opposite bank only where water has pooled.
    ctx.beginPath();
    for (let i = 0; i < trailSteps; i++) {
      if (edge[2*i+1] - edge[2*i] < 1.34 * half) continue;
      ctx.moveTo(edge[2*i+1-side], start - height * i / trailSteps);
      ctx.lineTo(edge[2*i+3-side], start - height * (i+1) / trailSteps);
    }
    ctx.strokeStyle = "rgba(239,252,255,.7)";
    ctx.lineWidth = Math.min(1.38, half * .8);
    ctx.stroke();
    ctx.restore();
  }

  return class Refraction {
    constructor(gl, glow) {
      this.count = 0;
      if (!gl) return;
      this.gl = gl;
      this.glow = glow;
      this.program = new SeaRace.device.Program(gl, "water on lens", vertex, fragment);
      // Share four corners across all drops. With no source at location 0,
      // Firefox has to emulate a vertex array for every instanced draw.
      this.quad = new SeaRace.device.Mesh(gl, {
        vertices: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      }, [2]);
      this.contacts = new Float32Array(stride * capacity);
      this.buffer = gl.createBuffer();
      const p = this.program.program;
      gl.uniformBlockBinding(p, gl.getUniformBlockIndex(p, "Film"), 0);
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.buffer);
      gl.bufferData(gl.UNIFORM_BUFFER, this.contacts.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.UNIFORM_BUFFER, null);
    }

    light(sun, weather, height = .6) {
      const { clamp } = SeaRace.math;
      const key = weather.palette?.[3];
      this.sun = sun;
      this.altitude = clamp(.31 + .95 * height, .26, 1.21);
      this.horizon = weather.palette?.[0] || defaultHorizon;
      this.sky = clamp(.52 + .54 * (key?.[1] ?? .9) + (weather.lightning || 0), .54, 1.32);
      this.gold = key ? clamp((key[0] - key[2]) * 1.45) : 0;
      this.shine = this.sky * (1.16 - .46 * (weather.clouds || 0));
    }

    // Pack exactly eight vec4s per instance, in Contact order.
    queue(ctx, x, y, d) {
      const { width, height } = ctx.canvas;
      if (this.count === capacity) return;
      const i = stride * this.count++, v = this.contacts;
      v[i] = x / width;
      v[i + 1] = 1 - y / height;
      v[i + 2] = d.w / width;
      v[i + 3] = -d.h / height;
      v[i + 4] = d.lean;
      v[i + 5] = d.bend;
      v[i + 6] = d.pear;
      v[i + 7] = d.ridge;
      v[i + 8] = ctx.globalAlpha;
      v[i + 9] = d.focus;
      v[i + 10] = d.w / d.h;
      v[i + 11] = d.skew;
      let left = -2, right = 2, top = -1.19, bottom = 1.19;
      if (d.lobe > .45) {
        const cx = v[i + 12] = d.lobeX / d.w, cy = v[i + 13] = d.lobeY / d.h;
        const rx = v[i + 14] = d.lobe / d.w, ry = v[i + 15] = d.lobe / d.h;
        left = Math.min(left, cx - rx - .23);
        right = Math.max(right, cx + rx + .23);
        top = Math.min(top, cy - ry - .23);
        bottom = Math.max(bottom, cy + ry + .23);
      } else v[i + 14] = 0;
      if (d.reach > 0 && d.thread > .008) {
        v[i + 16] = d.reach;
        v[i + 17] = d.thread;
        v[i + 18] = d.beadPhase;
        v[i + 19] = d.beadRate;
        top = Math.min(top, -.7 - d.reach);
        for (let j = 0; j < d.path.length; j++) {
          const u = v[i + 20 + j] = d.path[j];
          left = Math.min(left, u - .63);
          right = Math.max(right, u + .63);
        }
      } else v[i + 16] = 0;
      v[i + 27] = d.rough || 0;
      v[i + 28] = left;
      v[i + 29] = bottom;
      v[i + 30] = right;
      v[i + 31] = top;
    }

    drop(ctx, x, y, d) {
      if (this.gl) return this.queue(ctx, x, y, d);
      const { width, height } = ctx.canvas;

      ctx.save();
      ctx.translate(x, y);
      if (d.reach > 0 && d.thread > .008) runnel(ctx, d, x, y, this.scene, this.sun);
      ctx.scale(d.w, d.h);
      const alpha = ctx.globalAlpha;
      rim(ctx, d, 1);
      ctx.strokeStyle = "rgba(2,20,36,.48)";
      ctx.lineWidth = Math.min(.38, 1.44 / d.w);
      ctx.stroke();
      ctx.clip();
      const scene = this.scene;
      const ex = d.lobe > .45 ? Math.max(2, (Math.abs(d.lobeX) + d.lobe) / d.w) : 2;
      const ey = d.lobe > .45 ? Math.max(1, (Math.abs(d.lobeY) + d.lobe) / d.h) : 1;
      if (scene?.width && scene.height) {
        // Nested apertures approximate changing magnification. Clip each
        // sample to the actual profile, including when it crosses an edge.
        const sx = scene.width / width, sy = scene.height / height;
        ctx.save();
        for (let k = 0; k < (d.w > 7 ? 2 : 1); k++) {
          const scale = (k ? .71 : .94) - .27 * d.focus;
          const rw = d.w * scale * ex, rh = d.h * scale * ey;
          if (k) {
            rim(ctx, d, .72);
            ctx.clip();
            ctx.globalAlpha *= .75;
          }
          const cy = y - d.h * .14 * (d.pear - .25 * d.skew);
          ctx.drawImage(scene, (x - rw) * sx, (cy - rh) * sy, 2 * rw * sx, 2 * rh * sy, -ex, -ey, 2 * ex, 2 * ey);
        }
        ctx.restore();
      }

      if (!this.shade) {
        const g = this.shade = ctx.createLinearGradient(0, -1, 0, 1);
        if (!g) { ctx.restore(); return; }
        g.addColorStop(0, "#e1faff96");
        g.addColorStop(.11, "#0112269d");
        g.addColorStop(.51, "#0625401a");
        g.addColorStop(.79, "#d0f9ff53");
        g.addColorStop(1, "#0b28488a");
      }
      ctx.fillStyle = this.shade;
      ctx.fillRect(-ex, -ey, 2 * ex, 2 * ey);
      const shine = this.sun + d.skew * .08 + (.5 - x / width) * .72;
      const angle = Math.atan2(-this.altitude + (.5 - y / height) * .37, shine);
      const shift = .65 * Math.cos(angle) - .53 * d.lean;
      ctx.globalAlpha = Math.min(1, alpha * this.shine);
      ctx.fillStyle = this.gold > .52 ? "#fff6ce" : "#f1fbff";
      ctx.beginPath();
      ctx.ellipse(shift, .62 * Math.sin(angle), .13 + .15 * d.foot, .09, angle + 1.57, 0, 2 * Math.PI);
      ctx.fill();
      ctx.globalAlpha = alpha * .73;
      ctx.strokeStyle = this.gold > .52 ? "#ffda8b" : "#dcfaff";
      ctx.lineWidth = .12;
      ctx.beginPath();
      ctx.arc(.31 * d.lean, .035, .73, angle + 2.38, angle + 3.3 + .49 * d.edge);
      ctx.stroke();
      ctx.restore();
    }

    paint() {
      const n = this.count;
      if (!n) return;
      this.count = 0;
      const { gl, program: p } = this;
      const { width, height } = gl.canvas;
      // Reuse the glow resolve when available. Never read pixels on the CPU.
      const resolved = this.glow.resolved;
      gl.activeTexture(gl.TEXTURE0 + 6);
      if (this.image && (resolved || this.width !== width || this.height !== height)) {
        gl.deleteTexture(this.image);
        this.image = null;
      }
      if (!resolved && !this.image) {
        this.width = width;
        this.height = height;
        this.image = SeaRace.device.texture(gl, 6, width, height, null, false, false);
      }
      gl.bindTexture(gl.TEXTURE_2D, resolved || this.image);
      if (!resolved) gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, width, height);
      p.use();
      p.int("scene", 6);
      p.float("exposure", this.glow.hdr ? this.glow.exposure : 0);
      p.vec4("light", this.sun, this.sky, this.gold, this.shine);
      const sky = this.horizon;
      p.vec4("sky", .47 + .53*sky[0], .47 + .53*sky[1], .47 + .53*sky[2], this.altitude);
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.buffer);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, this.contacts, 0, stride * n);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(this.quad.vao);
      SeaRace.device.meter?.draw(gl, gl.TRIANGLE_STRIP, this.quad.count, n);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, this.quad.count, n);
      gl.bindVertexArray(null);
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, null);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
  };
})();
