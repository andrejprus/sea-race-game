"use strict";

SeaRace.device = (() => {
  const { clamp, mix, random } = SeaRace.math;
  const header = "#version 300 es\nprecision highp float;\nprecision highp int;\n";

  class Program {
    // Let the driver start all the compilations before the first blocking
    // status query. Standalone effects still validate on construction.
    static batch(gl, sources) {
      const checks = [], programs = {};
      for (const [key, args] of Object.entries(sources))
        programs[key] = new Program(gl, ...args, checks);
      for (const check of checks) check();
      return programs;
    }
    constructor(gl, name, vertex, fragment, checks = null) {
      this.gl = gl;
      this.locations = new Map();
      const p = gl.createProgram();
      for (const [type, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, header + source);
        gl.compileShader(shader);
        gl.attachShader(p, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      const check = () => {
        if (gl.getProgramParameter(p, gl.LINK_STATUS)) return;
        const logs = [gl.getProgramInfoLog(p)];
        for (const shader of gl.getAttachedShaders(p) || [])
          logs.push(gl.getShaderInfoLog(shader));
        gl.deleteProgram(p);
        throw Error(name + " shader link " + logs.filter(Boolean).join("\n"));
      };
      if (checks) checks.push(check);
      else check();
      this.program = p;
    }
    use() {
      this.gl.useProgram(this.program);
      return this;
    }
    location(key) {
      if (!this.locations.has(key))
        this.locations.set(key, this.gl.getUniformLocation(this.program, key));
      return this.locations.get(key);
    }
    int(key, n) {
      this.gl.uniform1i(this.location(key), n);
    }
    float(key, n) {
      this.gl.uniform1f(this.location(key), n);
    }
    vec2(key, x, y) {
      this.gl.uniform2f(this.location(key), x, y);
    }
    vec3(key, v) {
      this.gl.uniform3fv(this.location(key), v);
    }
    vec4(key, x, y, z, w) {
      this.gl.uniform4f(this.location(key), x, y, z, w);
    }
    matrix(key, m) {
      this.gl.uniformMatrix4fv(this.location(key), false, m);
    }
    dispose() {
      this.gl.deleteProgram(this.program);
    }
  }

  class Mesh {
    constructor(gl, { vertices, indices, rest }, layout = [3, 3, 3, 1], dynamic = false) {
      this.gl = gl;
      this.vao = gl.createVertexArray();
      this.buffer = gl.createBuffer();
      this.stride = layout.reduce((a, b) => a + b, 0);
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      let offset = 0;
      layout.forEach((size, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, this.stride * 4, offset * 4);
        offset += size;
      });
      if (rest) {
        // Attribute 4 stays fixed when update() replaces the posed vertices.
        this.restBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.restBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(4);
        gl.vertexAttribPointer(4, 3, gl.FLOAT, false, 0, 0);
      }
      if (indices) {
        // The largest usable unsigned short index in WebGL 2 is 65534.
        // Leave the CPU mesh intact for Canvas, collision and replay users.
        const compact = vertices.length <= 65535 * this.stride;
        const Type = compact ? Uint16Array : Uint32Array;
        this.indexType = compact ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
        this.indexBytes = Type.BYTES_PER_ELEMENT;
        this.indexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices instanceof Type ? indices : new Type(indices), gl.STATIC_DRAW);
        this.count = indices.length;
      } else {
        this.count = vertices.length / this.stride;
      }
      gl.bindVertexArray(null);
    }
    update(vertices, n, first = 0) {
      if (!n) return;
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      const start = first * this.stride;
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        start * vertices.BYTES_PER_ELEMENT,
        vertices,
        start,
        n * this.stride,
      );
    }
    draw(mode = this.gl.TRIANGLES, start = 0, count = this.count) {
      const gl = this.gl;
      gl.bindVertexArray(this.vao);
      if (this.indexBuffer) gl.drawElements(mode, count, this.indexType, start * this.indexBytes);
      else gl.drawArrays(mode, start, count);
    }
    dispose() {
      const gl = this.gl;
      gl.deleteVertexArray(this.vao);
      gl.deleteBuffer(this.buffer);
      if (this.restBuffer) gl.deleteBuffer(this.restBuffer);
      if (this.indexBuffer) gl.deleteBuffer(this.indexBuffer);
    }
  }

  function texture(gl, unit, width, height, bytes, repeat = false, alpha = true) {
    const handle = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      alpha ? gl.RGBA8 : gl.RGB8,
      width,
      height,
      0,
      alpha ? gl.RGBA : gl.RGB,
      gl.UNSIGNED_BYTE,
      bytes,
    );
    for (const dir of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D, dir, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, bytes ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (bytes) gl.generateMipmap(gl.TEXTURE_2D);
    return handle;
  }

  class Target {
    constructor(gl, unit, width, height, depth = true, alpha = true) {
      this.gl = gl;
      this.width = width;
      this.height = height;
      this.color = texture(gl, unit, width, height, null, false, alpha);
      this.fbo = gl.createFramebuffer();
      // Attachments can be allocated between opaque surfaces and water,
      // including after rotation or an adaptive resolution change. Only
      // bind() for a draw may shrink the caller's full-frame viewport.
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.color, 0);
      if (depth) {
        this.depth = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.depth);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depth);
      }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error("Incomplete render target");
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    bind() {
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.fbo);
      this.gl.viewport(0, 0, this.width, this.height);
    }
    dispose() {
      this.gl.deleteTexture(this.color);
      this.gl.deleteFramebuffer(this.fbo);
      if (this.depth) this.gl.deleteRenderbuffer(this.depth);
    }
  }

  // Periodic fBm, unsmoothed grain and its two finite differences share one texture.
  function noise(gl) {
    const size = 512;
    const field = new Float32Array(size * size);
    const pixels = new Uint8Array(size * size * 4);
    const rnd = random(103934);
    for (let n = 4; n <= size; n *= 2) {
      const values = Float32Array.from({ length: n * n }, () => rnd() - 0.5);
      const weight = (4 / n) ** 0.63;
      for (let y = 0; y < size; y++) {
        const fy = (y * n) / size,
          j = fy | 0,
          k = (j + 1) % n;
        let v = fy - j;
        v = v * v * (3 - 2 * v);
        for (let x = 0; x < size; x++) {
          const fx = (x * n) / size,
            i = fx | 0,
            l = (i + 1) % n;
          let u = fx - i;
          u = u * u * (3 - 2 * u);
          field[x + y * size] +=
            weight *
            mix(
              mix(values[i + j * n], values[l + j * n], u),
              mix(values[i + k * n], values[l + k * n], u),
              v,
            );
        }
      }
    }
    for (let i = 0; i < field.length; i++) {
      const x = i % size,
        y = Math.floor(i / size);
      const dx = field[((x + 1) % size) + y * size] - field[((x + size - 1) % size) + y * size];
      const dz = field[x + ((y + 1) % size) * size] - field[x + ((y + size - 1) % size) * size];
      pixels[i * 4] = clamp(128 + field[i] * 183, 0, 255);
      pixels[i * 4 + 1] = rnd() * 255;
      pixels[i * 4 + 2] = clamp(128 + dx * 1040, 0, 255);
      pixels[i * 4 + 3] = clamp(128 + dz * 1040, 0, 255);
    }
    return texture(gl, 0, size, size, pixels, true);
  }

  function coast(gl, shores) {
    const size = 1024,
      extent = 640,
      k = size / extent;
    const rgba = new Uint8Array(size * size * 4);
    for (const { x, z, r } of shores) {
      const cx = x * k + size / 2,
        cz = z * k + size / 2;
      const margin = (r + 14) * k;
      for (let j = Math.max(0, Math.floor(cz - margin)); j < Math.min(size, cz + margin); j++) {
        for (let i = Math.max(0, Math.floor(cx - margin)); i < Math.min(size, cx + margin); i++) {
          const d = Math.hypot(i - cx, j - cz) / k - r;
          const index = (j * size + i) * 4;
          rgba[index] = Math.max(rgba[index], clamp(1 - d / 14) * 255);
          rgba[index + 1] = Math.max(rgba[index + 1], clamp(1 - d / 3.5) * 255);
          rgba[index + 2] = Math.max(rgba[index + 2], clamp(1 - d / 1.1) * 255);
        }
      }
    }
    return texture(gl, 2, size, size, rgba);
  }

  return { Program, Mesh, Target, texture, noise, coast };
})();
