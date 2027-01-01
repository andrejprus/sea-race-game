"use strict";

// Classic scripts share only this namespace. They work with both file:// and HTTP.
globalThis.SeaRace ??= {};

SeaRace.math = (() => {
  const TAU = Math.PI * 2;
  const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const deltaAngle = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const smooth = (rate, dt) => 1 - Math.exp(-rate * dt);

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const normalize = (a) => scale(a, 1 / (Math.hypot(...a) || 1));
  const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

  // Column-major matrices. World +Y is up. A model's bow points along local +Z.
  function multiply(a, b) {
    const out = new Float32Array(16);
    for (let col = 0; col < 16; col += 4) {
      for (let row = 0; row < 4; row++) {
        out[col + row] =
          a[row] * b[col] +
          a[row + 4] * b[col + 1] +
          a[row + 8] * b[col + 2] +
          a[row + 12] * b[col + 3];
      }
    }
    return out;
  }

  function perspective(fov, aspect, near, far) {
    const k = 1 / Math.tan(fov / 2);
    return new Float32Array([
      k / aspect,
      0,
      0,
      0,
      0,
      k,
      0,
      0,
      0,
      0,
      (far + near) / (near - far),
      -1,
      0,
      0,
      (2 * near * far) / (near - far),
      0,
    ]);
  }

  function view(eye, target, roll = 0) {
    const back = normalize(subtract(eye, target));
    const level = normalize(cross([0, 1, 0], back));
    const side = add(scale(level, Math.cos(roll)), scale(cross(back, level), Math.sin(roll)));
    const up = cross(back, side);
    const matrix = new Float32Array([
      side[0],
      up[0],
      back[0],
      0,
      side[1],
      up[1],
      back[1],
      0,
      side[2],
      up[2],
      back[2],
      0,
      -dot(side, eye),
      -dot(up, eye),
      -dot(back, eye),
      1,
    ]);
    return { matrix, side, up, forward: scale(back, -1) };
  }

  function transform(x = 0, y = 0, z = 0, yaw = 0, roll = 0, pitch = 0) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    const r = Math.cos(roll),
      u = Math.sin(roll);
    const q = Math.cos(pitch),
      p = Math.sin(pitch);
    return new Float32Array([
      c * r,
      u,
      -s * r,
      0,
      s * p - c * u * q,
      r * q,
      c * p + s * u * q,
      0,
      s * q + c * u * p,
      -r * p,
      c * q - s * u * p,
      0,
      x,
      y,
      z,
      1,
    ]);
  }

  const identity = transform();
  return {
    TAU,
    clamp,
    mix,
    deltaAngle,
    smooth,
    random,
    scale,
    add,
    subtract,
    dot,
    cross,
    normalize,
    lerp3,
    multiply,
    perspective,
    view,
    transform,
    identity,
  };
})();
