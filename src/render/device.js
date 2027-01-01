"use strict";

SeaRace.device = (() => {
  const { clamp, mix, random } = SeaRace.math;
  const header = "#version 300 es\nprecision highp float;\nprecision highp int;\n";

  class Program {
    // Let the driver start all the compilations before the first blocking
    // status query. Standalone effects still validate on construction.
    static batch(gl, sources) {
      const checks = [], programs = {};
      try {
        for (const [key, args] of Object.entries(sources))
          programs[key] = new Program(gl, ...args, checks);
        for (const check of checks) check();
        return programs;
      } catch (error) {
        // A failed deferred check invalidates the entire batch.
        for (const program of Object.values(programs)) program.dispose();
        throw error;
      }
    }
    constructor(gl, name, vertex, fragment, checks = null) {
      this.gl = gl;
      this.locations = new Map();
      const p = gl.createProgram();
      if (!p) throw Error(name + " program allocation failed");
      try {
        for (const [type, source] of [
          [gl.VERTEX_SHADER, vertex],
          [gl.FRAGMENT_SHADER, fragment],
        ]) {
          const shader = gl.createShader(type);
          if (!shader) throw Error(name + " shader allocation failed");
          try {
            gl.shaderSource(shader, header + source);
            gl.compileShader(shader);
            gl.attachShader(p, shader);
          } finally {
            gl.deleteShader(shader);
          }
        }
        gl.linkProgram(p);
        const check = () => {
          if (gl.getProgramParameter(p, gl.LINK_STATUS)) return;
          const logs = [gl.getProgramInfoLog(p)];
          for (const shader of gl.getAttachedShaders(p) || [])
            logs.push(gl.getShaderInfoLog(shader));
          throw Error(name + " shader link " + logs.filter(Boolean).join("\n"));
        };
        if (checks) checks.push(check);
        else check();
        this.program = p;
      } catch (error) {
        gl.deleteProgram(p);
        throw error;
      }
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

  // Keep the original index order. Neighbouring scenery faces usually
  // occupy the same part of the coast, even in a single large terrain mesh.
  const blockSize = 3 * 1024;
  function sceneryBounds(vertices, indices) {
    const boxes = new Float32Array(6 * Math.ceil(indices.length / blockSize));
    for (let first = 0, i = 0; first < indices.length; first += blockSize, i += 6) {
      let x0 = Infinity, y0 = Infinity, z0 = Infinity;
      let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      const end = Math.min(indices.length, first + blockSize);
      for (let j = first; j < end; j++) {
        const k = indices[j] * 10;
        const x = vertices[k], y = vertices[k + 1], z = vertices[k + 2];
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      }
      // Include the sway of flags and vegetation in the vertex shader.
      boxes[i] = x0 - .5; boxes[i + 3] = x1 + .5;
      boxes[i + 1] = y0 - .5; boxes[i + 4] = y1 + .5;
      boxes[i + 2] = z0 - .5; boxes[i + 5] = z1 + .5;
    }
    return boxes;
  }

  function outside(vp, boxes, i) {
    // Clip planes are row w +/- row x, y or z. Only reject a block when
    // its most favourable corner is strictly outside the same plane.
    for (let axis = 0; axis < 3; axis++) {
      for (let sign = -1; sign <= 1; sign += 2) {
        const a = vp[3] + sign * vp[axis];
        const b = vp[7] + sign * vp[axis + 4];
        const c = vp[11] + sign * vp[axis + 8];
        const d = vp[15] + sign * vp[axis + 12];
        if (a * boxes[i + (a < 0 ? 0 : 3)] + b * boxes[i + (b < 0 ? 1 : 4)] +
            c * boxes[i + (c < 0 ? 2 : 5)] + d < -.001) return true;
      }
    }
    return false;
  }

  // A boat part or a moving landmark can be used with several different
  // transforms in one pass. Keep just the local centre and half extents.
  function rigidBounds(vertices) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity;
    let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < vertices.length; i += 10) {
      const x = vertices[i], y = vertices[i + 1], z = vertices[i + 2];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      z0 = Math.min(z0, z); z1 = Math.max(z1, z);
    }
    return [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2];
  }
  const worldBox = new Float64Array(6);

  class Mesh {
    static scenery(gl, data) {
      const tiled = !data.matrix && !data.veil && data.indices?.length >= 1200;
      const mesh = new Mesh(gl, data, undefined, false, !tiled && !data.veil);
      if (tiled) {
        mesh.bounds = sceneryBounds(data.vertices, data.indices);
        const blocks = mesh.bounds.length / 6;
        if (blocks > 2) {
          mesh.multi = gl.getExtension("WEBGL_multi_draw");
          if (mesh.multi) {
            // Alternating visible and hidden blocks give the most ranges.
            const capacity = Math.ceil(blocks / 2);
            mesh.sizes = new Int32Array(capacity);
            mesh.offsets = new Int32Array(capacity);
          }
        }
      }
      return mesh;
    }
    constructor(gl, { vertices, indices, rest }, layout = [3, 3, 3, 1], dynamic = false, rigid = true) {
      this.gl = gl;
      this.vao = gl.createVertexArray();
      this.buffer = gl.createBuffer();
      this.stride = layout.reduce((a, b) => a + b, 0);
      if (rigid && !dynamic && !rest && this.stride === 10 && indices?.length && vertices.length)
        this.extent = rigidBounds(vertices);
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
      if (this.extent) this.extent = null;
      if (this.bounds) this.bounds = null;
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
    outside(vp, model, rise = 0) {
      const e = this.extent;
      // Transform with absolute axes for reflections and non-uniform scale.
      // Wind displacement happens in world space, after the model matrix.
      for (let j = 0; j < 3; j++) {
        const x = model[j], y = model[j + 4], z = model[j + 8];
        const c = model[j + 12] + x * e[0] + y * e[1] + z * e[2] + (j === 1 ? rise : 0);
        const r = Math.abs(x) * e[3] + Math.abs(y) * e[4] + Math.abs(z) * e[5] + .5;
        worldBox[j] = c - r;
        worldBox[j + 3] = c + r;
      }
      return outside(vp, worldBox, 0);
    }
    drawVisible(vp) {
      const { bounds, gl, count, multi, offsets, sizes } = this;
      let start = 0, ranges = 0;
      for (let i = 0, first = 0; i <= bounds.length; i += 6, first += blockSize) {
        if (i < bounds.length && !outside(vp, bounds, i)) continue;
        // Submit neighbouring visible blocks as one range in the same VAO.
        const length = Math.min(first, count) - start;
        if (length > 0) {
          if (multi) {
            sizes[ranges] = length;
            offsets[ranges++] = start * this.indexBytes;
          } else this.draw(gl.TRIANGLES, start, length);
        }
        start = first + blockSize;
      }
      if (ranges) {
        gl.bindVertexArray(this.vao);
        SeaRace.device.meter?.multi(gl, sizes, ranges);
        if (ranges === 1) gl.drawElements(gl.TRIANGLES, sizes[0], this.indexType, offsets[0]);
        else multi.multiDrawElementsWEBGL(gl.TRIANGLES, sizes, 0, this.indexType, offsets, 0, ranges);
      }
    }
    draw(mode = this.gl.TRIANGLES, start = 0, count = this.count) {
      const gl = this.gl;
      gl.bindVertexArray(this.vao);
      SeaRace.device.meter?.draw(gl, mode, count);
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
    if (!handle) throw Error("Texture allocation failed");
    try {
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
    } catch (error) {
      gl.deleteTexture(handle);
      throw error;
    }
  }

  class Target {
    constructor(gl, unit, width, height, depth = true, alpha = true) {
      this.gl = gl;
      this.width = width;
      this.height = height;
      this.color = texture(gl, unit, width, height, null, false, alpha);
      try {
        this.fbo = gl.createFramebuffer();
        if (!this.fbo) throw Error("Framebuffer allocation failed");
        // Attachments can be allocated between opaque surfaces and water,
        // including after rotation or an adaptive resolution change. Only
        // bind() for a draw may shrink the caller's full-frame viewport.
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.color, 0);
        if (depth) {
          this.depth = gl.createRenderbuffer();
          if (!this.depth) throw Error("Depth buffer allocation failed");
          gl.bindRenderbuffer(gl.RENDERBUFFER, this.depth);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depth);
        }
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
          throw Error("Incomplete render target");
      } catch (error) {
        this.dispose();
        throw error;
      } finally {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
    }
    bind() {
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.fbo);
      this.gl.viewport(0, 0, this.width, this.height);
    }
    dispose() {
      this.gl.deleteTexture(this.color);
      if (this.fbo) this.gl.deleteFramebuffer(this.fbo);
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

  function coast(gl, shores, extent = 640) {
    const size = 1024,
      k = size / extent;
    const rgba = new Uint8Array(size * size * 4);
    for (const { x, z, r } of shores) {
      // Sample at texel centres, as in the shader. Keep the signed distance
      // to the nearest bank in the unused alpha channel (±6 metres).
      const cx = x * k + (size - 1) / 2,
        cz = z * k + (size - 1) / 2;
      const margin = (r + 14) * k;
      for (let j = Math.max(0, Math.floor(cz - margin)); j < Math.min(size, cz + margin); j++) {
        const dz = j - cz, zz = dz * dz;
        for (let i = Math.max(0, Math.floor(cx - margin)); i < Math.min(size, cx + margin); i++) {
          const dx = i - cx;
          const d = Math.sqrt(dx * dx + zz) / k - r;
          if (d >= 14) continue;
          const index = (j * size + i) * 4;
          rgba[index] = Math.max(rgba[index], clamp(1 - d / 14) * 255);
          rgba[index + 1] = Math.max(rgba[index + 1], clamp(1 - d / 3.5) * 255);
          rgba[index + 2] = Math.max(rgba[index + 2], clamp(1 - d / 1.1) * 255);
          rgba[index + 3] = Math.max(rgba[index + 3], Math.round(clamp(.5 - d / 12) * 255));
        }
      }
    }
    return texture(gl, 2, size, size, rgba);
  }

  return { Program, Mesh, Target, texture, noise, coast, meter: null };
})();
