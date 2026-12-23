"use strict";

// The rendered scene is still available here, before the HUD is composited.
SeaRace.Refraction = (() => {
  const capacity = 80; // 46 splash beads plus up to 26 rain beads.
  const vertex = `
    uniform vec4 drops[${capacity}];
    uniform float opacity[${capacity}];
    out vec2 local;
    flat out vec4 box;
    flat out float strength;
    void main() {
      local = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
      box = drops[gl_InstanceID];
      strength = opacity[gl_InstanceID];
      gl_Position = vec4((box.xy + local * box.zw) * 2. - 1., 0., 1.);
    }
  `;
  const fragment = `
    uniform sampler2D scene;
    in vec2 local;
    flat in vec4 box;
    flat in float strength;
    out vec4 result;
    void main() {
      float r2 = dot(local, local);
      if (r2 >= .81) discard;
      // The centre magnifies most. Bend back towards the unaltered image
      // along the rim, with a slight vertical bias from the hanging bead.
      vec2 p = local * (.63 + .34 * r2);
      p.y += .065 * (1. - r2);
      vec3 color = texture(scene, box.xy + p * box.zw).rgb;
      result = vec4(color, strength * (1. - smoothstep(.60, .81, r2)));
    }
  `;

  return class Refraction {
    constructor(gl, glow) {
      if (!gl) return;
      this.gl = gl;
      this.glow = glow;
      this.program = new SeaRace.device.Program(gl, "water on lens", vertex, fragment);
      this.drops = new Float32Array(4 * capacity);
      this.opacity = new Float32Array(capacity);
      this.count = 0;
    }

    drop(ctx, x, y, rx, ry) {
      if (rx < 1.6 || ctx.globalAlpha < .01) return;
      const { width, height } = ctx.canvas;
      if (this.gl) {
        if (this.count === capacity) return;
        const i = this.count++;
        this.drops[4 * i] = x / width;
        this.drops[4 * i + 1] = 1 - y / height;
        this.drops[4 * i + 2] = rx / width;
        this.drops[4 * i + 3] = ry / height;
        this.opacity[i] = ctx.globalAlpha;
        return;
      }

      // Canvas samples the same live image through nested apertures. The
      // source resolution can differ from the overlay on both axes.
      const scene = this.scene;
      if (!scene?.width || !scene.height) return;
      const sx = scene.width / width, sy = scene.height / height;
      ctx.save();
      for (let k = rx < 6 ? 1 : 2; k >= 0; k--) {
        const edge = k === 2 ? .89 : k === 1 ? .7 : .46;
        const scale = .63 + .34 * edge * edge;
        const a = rx * edge, b = ry * edge;
        const shift = .065 * ry * (1 - edge * edge);
        ctx.beginPath();
        ctx.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(scene, (x - a * scale) * sx, (y - shift - b * scale) * sy,
          2 * a * scale * sx, 2 * b * scale * sy, x - a, y - b, 2 * a, 2 * b);
      }
      ctx.restore();
    }

    paint() {
      const n = this.count;
      if (!n) return;
      this.count = 0;
      const { gl, program: p } = this;
      const { width, height } = gl.canvas;
      // Reuse the glow pass's resolved image. On lower presets resolve
      // once per wet frame, never once per drop or via a CPU readback.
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
      gl.uniform4fv(p.location("drops[0]"), this.drops, 0, 4 * n);
      gl.uniform1fv(p.location("opacity[0]"), this.opacity, 0, n);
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
