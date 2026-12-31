"use strict";

// Bend the resolved race image once, before the HUD. Coordinates within a
// bead start at its centre, positive Y down, in units of its two radii.
SeaRace.Refraction = (() => {
  const capacity = 72; // 46 wet contacts and 26 rain slots, 216 vertex uniforms.
  const vertex = `
    uniform vec4 drops[${capacity}], contours[${capacity}], lenses[${capacity}];
    out vec2 local;
    flat out vec4 box, form, lens;
    void main() {
      local = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.) * vec2(1.95, -1.14);
      box = drops[gl_InstanceID];
      form = contours[gl_InstanceID];
      lens = lenses[gl_InstanceID];
      gl_Position = vec4((box.xy + local * box.zw) * 2. - 1., 0., 1.);
    }
  `;
  const fragment = `
    uniform sampler2D scene;
    uniform vec4 light;
    in vec2 local;
    flat in vec4 box, form, lens;
    out vec4 result;
    void main() {
      // Inverse of the curved centre line and varying cross-section in rim().
      float y = local.y;
      float centre = form.x * y + form.y * (y*y - .34);
      float width = max(.26, 1. + form.z*y + form.w*(2.*y*y - .38));
      float x = (local.x-centre) / width;
      float r2 = x*x + y*y;
      float aa = clamp(.63 * fwidth(r2), .022, .36);
      float coverage = 1. - smoothstep(1.-aa, 1.+aa, r2);
      if (coverage <= .001) discard;
      float slope = form.x + 2.*form.y*y + x*(form.z + 4.*form.w*y);
      vec2 grad = vec2(x / width, (y - slope*x/width)*lens.z);
      float h = sqrt(max(.01, 1.-r2));
      vec3 normal = normalize(vec3(grad, (.48 + .42*lens.y)*h));
      vec2 uv = box.xy + local * box.zw;
      vec2 bend = normal.xy * (.23 + .41*lens.y) * h;
      bend.y += .14*(form.z-.25*lens.w)*h;
      vec3 color = texture(scene, uv - bend*box.zw).rgb;
      vec2 reflection = box.xy - normal.xy * box.zw * (1.35 + 2.4*lens.y);
      vec3 bounced = texture(scene, reflection).rgb;
      float fresnel = pow(max(0.,1.-normal.z), 3.);
      color = mix(color, bounced, .08 + .51*fresnel);
      vec2 key = normalize(vec2(light.x + .21*lens.w, -1.));
      float facing = dot(normal.xy, key);
      float rim = smoothstep(.5,.96,r2);
      color *= 1. - .31*max(0.,facing) - .33*rim;
      vec3 sky = vec3(.79, .93, 1.) * light.y;
      float glint = max(0., dot(normal,vec3(key*.78,.625)));
      float gleam = pow(glint,54.) + .3*pow(glint,11.);
      float focus = pow(max(0.,-facing),3.) * (1.-smoothstep(.64,1.,r2));
      float arc = smoothstep(.44,.8,r2) * (1.-smoothstep(.8,.96,r2));
      float fringe = arc * pow(max(0.,-facing), 7.);
      vec3 sun = mix(vec3(.79,.94,1.),vec3(1.,.75,.41),light.z);
      color += sky*(.13*fresnel + .25*smoothstep(.87,1.,r2));
      color += sun * (gleam*light.w + (.71*focus + .46*fringe)*light.y);
      result = vec4(color, coverage * lens.x);
    }
  `;

  const steps = 24;
  const circle = Float32Array.from({ length: 2 * steps }, (_, k) => {
    const theta = (k >> 1) * Math.PI * 2 / steps;
    return k % 2 ? Math.sin(theta) : Math.cos(theta);
  });

  function rim(ctx, d, radius) {
    ctx.beginPath();
    for (let k = 0; k < circle.length; k += 2) {
      const y = circle[k + 1] * radius;
      const centre = d.lean * y + d.bend * (y * y - .34);
      const width = Math.max(.26, 1 + d.pear * y + d.ridge * (2 * y * y - .38));
      ctx.lineTo(centre + circle[k] * radius * width, y);
    }
    ctx.closePath();
  }

  return class Refraction {
    constructor(gl, glow) {
      this.count = 0;
      if (!gl) return;
      this.gl = gl;
      this.glow = glow;
      this.program = new SeaRace.device.Program(gl, "water on lens", vertex, fragment);
      this.drops = new Float32Array(4 * capacity);
      this.contours = new Float32Array(4 * capacity);
      this.lenses = new Float32Array(4 * capacity);
    }

    light(sun, weather) {
      const { clamp } = SeaRace.math;
      const key = weather.palette?.[3];
      this.sun = sun;
      this.sky = clamp(.52 + .54 * (key?.[1] ?? .9) + (weather.lightning || 0), .54, 1.32);
      this.gold = key ? clamp((key[0] - key[2]) * 1.45) : 0;
      this.shine = this.sky * (1.16 - .46 * (weather.clouds || 0));
    }

    drop(ctx, x, y, d) {
      const { width, height } = ctx.canvas;
      if (this.gl) {
        if (this.count === capacity) return;
        const i = 4 * this.count++;
        this.drops[i] = x / width;
        this.drops[i + 1] = 1 - y / height;
        this.drops[i + 2] = d.w / width;
        this.drops[i + 3] = -d.h / height;
        this.contours[i] = d.lean;
        this.contours[i + 1] = d.bend;
        this.contours[i + 2] = d.pear;
        this.contours[i + 3] = d.ridge;
        this.lenses[i] = ctx.globalAlpha;
        this.lenses[i + 1] = d.focus;
        this.lenses[i + 2] = d.w / d.h;
        this.lenses[i + 3] = d.skew;
        return;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(d.w, d.h);
      const alpha = ctx.globalAlpha;
      rim(ctx, d, 1);
      ctx.strokeStyle = "rgba(2,20,36,.48)";
      ctx.lineWidth = Math.min(.38, 1.44 / d.w);
      ctx.stroke();
      ctx.clip();
      const scene = this.scene;
      if (scene?.width && scene.height) {
        // Nested apertures approximate changing magnification. Clip each
        // sample to the actual profile, including when it crosses an edge.
        const sx = scene.width / width, sy = scene.height / height;
        ctx.save();
        for (let k = 0; k < (d.w > 7 ? 2 : 1); k++) {
          const scale = (k ? .71 : .94) - .27 * d.focus;
          const rw = d.w * scale * 1.95, rh = d.h * scale;
          if (k) {
            rim(ctx, d, .72);
            ctx.clip();
            ctx.globalAlpha *= .75;
          }
          const cy = y - d.h * .14 * (d.pear - .25 * d.skew);
          ctx.drawImage(scene, (x - rw) * sx, (cy - rh) * sy, 2 * rw * sx, 2 * rh * sy, -1.95, -1, 3.9, 2);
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
      ctx.fillRect(-1.95, -1, 3.9, 2);
      const shine = this.sun + d.skew * .21, angle = Math.atan2(-1, shine);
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
      const resolved = this.glow.frame;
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
      p.vec4("light", this.sun, this.sky, this.gold, this.shine);
      gl.uniform4fv(p.location("drops[0]"), this.drops, 0, 4 * n);
      gl.uniform4fv(p.location("contours[0]"), this.contours, 0, 4 * n);
      gl.uniform4fv(p.location("lenses[0]"), this.lenses, 0, 4 * n);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(null);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
  };
})();
