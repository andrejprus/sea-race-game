"use strict";

// The low tier lights the water from two neighbouring points on the
// course. The cube stores unlit, premultiplied land only. Sky, weather
// and the wave normals still follow the live frame.
SeaRace.shaders.probeFragment = `
  in vec2 uv;
  out vec4 result;
  uniform sampler2D terrain;
  uniform int face;
  uniform vec3 origin;

  vec3 direction() {
    if (face==0) return vec3(1.,-uv.y,-uv.x);
    if (face==1) return vec3(-1.,-uv.y,uv.x);
    if (face==2) return vec3(uv.x,1.,uv.y);
    if (face==3) return vec3(uv.x,-1.,-uv.y);
    if (face==4) return vec3(uv.x,-uv.y,1.);
    return vec3(-uv.x,-uv.y,-1.);
  }
  void main() {
    vec3 ray=normalize(direction());
    result=vec4(0.);
    if (ray.y<-.12) return;
    float d=5.;
    for (int i=0;i<15;i++) {
      vec3 point=origin+ray*d;
      vec2 at=point.xz/768.;
      vec4 land=textureLod(terrain,at+.5,min(2.,.006*d));
      float height=land.a*160.;
      float hit=smoothstep(.35,2.,height)*smoothstep(-2.,3.,height-point.y);
      hit*=1.-smoothstep(.48,.50,max(abs(at.x),abs(at.y)));
      float weight=hit*(1.-result.a)*(1.-smoothstep(130.,340.,d));
      result+=vec4(land.rgb,1.)*weight;
      if (result.a>.99) break;
      d*=1.34;
    }
  }
`;

SeaRace.ShoreProbe = (() => {
  const size = 32;

  class ShoreProbe {
    constructor(gl) {
      this.gl = gl;
      this.slots = [];
    }

    release() {
      for (const slot of this.slots) this.gl.deleteTexture(slot.texture);
      this.slots.length = 0;
      if (this.fbo) this.gl.deleteFramebuffer(this.fbo);
      this.fbo = null;
      this.failed = false;
    }

    allocate() {
      const gl = this.gl, target = gl.TEXTURE_CUBE_MAP;
      this.fbo = gl.createFramebuffer();
      if (!this.fbo) return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      for (const unit of [23, 24]) {
        const texture = gl.createTexture();
        if (!texture) return false;
        this.slots.push({ unit, texture });
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(target, texture);
        gl.texStorage2D(target, 1 + Math.log2(size), gl.RGBA8, size, size);
        gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R])
          gl.texParameteri(target, axis, gl.CLAMP_TO_EDGE);
        // Immutable storage gives all six faces the same size and format.
        // Check each cube before drawing either one, without synchronizing
        // the GPU between successive face draws.
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_CUBE_MAP_POSITIVE_X, texture, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return true;
    }

    fill(renderer, frame, slot, distance, branch) {
      const { track } = frame;
      const side = !!branch && distance > branch.split && distance < branch.merge;
      if (slot.coast === renderer.scene.coast && slot.distance === distance && slot.side === side) return;
      const p = side ? track.routePath("B", distance) : track.path(distance);
      const y = track.stillLevel?.(distance) ?? frame.water?.config.base_water_height ?? 0;
      const gl = this.gl, program = renderer.programs.probe.use();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      gl.viewport(0, 0, size, size);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, renderer.shoreAtlas.color);
      program.int("terrain", 2);
      program.vec3("origin", [p.x, y, p.z]);
      for (let face = 0; face < 6; face++) {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, slot.texture, 0);
        program.int("face", face);
        renderer.screen.draw();
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0 + slot.unit);
      gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
      gl.activeTexture(gl.TEXTURE0);
      Object.assign(slot, { coast: renderer.scene.coast, distance, side, x: p.x, z: p.z });
    }

    update(renderer, frame, focus) {
      if (this.failed) return;
      // Both paths share a station at the fork, merge and finish. Even
      // counts keep it in the same slot from either side of each join.
      const { length, branch } = frame.track;
      const q = (((focus.progress || 0) % length) + length) % length;
      let start = 0, end = length, scale = 1;
      if (branch) {
        if (q < branch.split) end = branch.split;
        else if (q >= branch.merge) start = branch.merge;
        else {
          start = branch.split;
          end = branch.merge;
          scale = Math.max(1, branch.ratio);
        }
      }
      const count = 2 * Math.ceil((end - start) * scale / 48);
      const step = (end - start) / count;
      const along = (q - start) / step;
      const base = Math.min(count - 1, Math.floor(along)), i = base & 1;
      const a = start + base * step;
      const b = base + 1 === count ? end % length : start + (base + 1) * step;
      const side = focus.edgeId === "B" && branch;
      if (!this.fbo && !this.allocate()) {
        this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
        this.gl.activeTexture(this.gl.TEXTURE0);
        this.release();
        this.failed = true;
        return;
      }
      this.fill(renderer, frame, this.slots[i], a, side);
      this.fill(renderer, frame, this.slots[1 - i], b, side);
      this.blend = i ? 1 - (along - base) : along - base;
    }

    bind(sea) {
      const [a, b] = this.slots;
      // Inactive cube samplers use the complete workshop cube. They
      // cannot share the default texture unit with the 2D noise map.
      sea.int("bankA", a?.unit ?? 21);
      sea.int("bankB", b?.unit ?? 21);
      sea.float("bankBlend", a ? this.blend : -1);
      if (a) sea.vec4("bankOrigins", a.x, a.z, b.x, b.z);
    }
  }
  return ShoreProbe;
})();
