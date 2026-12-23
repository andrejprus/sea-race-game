"use strict";

SeaRace.course = (() => {
  const { TAU, normalize, subtract, cross } = SeaRace.math;
  const dark = [0.035, 0.069, 0.11],
    white = [0.98, 1, 1],
    amber = [1, 0.264, 0.017],
    cyan = [0.03, 0.82, 0.96];

  class Builder {
    vertices = [];
    indices = [];

    quad(a, b, c, d, color, material = 2) {
      const n = normalize(cross(subtract(b, a), subtract(d, a)));
      const start = this.vertices.length / 10;
      for (const p of [a, b, c, d]) this.vertices.push(...p, ...n, ...color, material);
      this.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }

    box(x, y, z, w, h, d, color, mat = 2) {
      const corners = [];
      for (let i = 0; i < 8; i++) {
        corners.push([
          x + (i & 1 ? 0.5 : -0.5) * w,
          y + (i & 2 ? 0.5 : -0.5) * h,
          z + (i & 4 ? 0.5 : -0.5) * d,
        ]);
      }
      for (const face of [
        [0, 2, 3, 1],
        [4, 5, 7, 6],
        [1, 3, 7, 5],
        [0, 4, 6, 2],
        [2, 6, 7, 3],
        [0, 1, 5, 4],
      ]) {
        this.quad(...face.map((i) => corners[i]), color, mat);
      }
    }

    ring(y1, y2, r1, r2, color, material = 2) {
      const slices = 16;
      const point = (i, r, y) => [
        Math.cos((i / slices) * TAU) * r,
        y,
        Math.sin((i / slices) * TAU) * r,
      ];
      for (let i = 0; i < slices; i++) {
        this.quad(
          point(i, r1, y1),
          point(i, r2, y2),
          point(i + 1, r2, y2),
          point(i + 1, r1, y1),
          color,
          material,
        );
      }
    }
    finish() {
      return { vertices: new Float32Array(this.vertices), indices: new Uint32Array(this.indices) };
    }
  }

  function buoy() {
    const m = new Builder();
    const float = [
      [-0.63, 0.37, dark],
      [-0.04, 0.71, dark],
      [0.065, 0.735, amber],
      [0.32, 0.68, amber],
      [0.36, 0.68, white],
      [0.5, 0.614, white],
      [0.53, 0.61, amber],
      [0.9, 0.31, amber],
      [0.99, 0.21, dark],
      [1.06, 0.17, [1, 0.43, 0.01]],
      [1.16, 0.155, [1, 0.55, 0.09]],
      [1.19, 0.01, dark],
    ];
    for (let i = 1; i < float.length; i++) {
      const [y0, r0] = float[i - 1],
        [y, r, c] = float[i];
      m.ring(y0, y, r0, r, c, i === 9 || i === 10 ? 5 : 2);
    }
    return m.finish();
  }

  // The gates are placed on the same distance samples used by the race judge.
  function markers(track) {
    const list = [];
    const pairs = Math.round(track.length / 16);
    for (let i = 1; i < pairs; i++) {
      const d = (track.length * i) / pairs;
      for (const side of [-1, 1]) {
        const p = track.path(d, side * track.width);
        const turn = track.path(d - 5).curvature;
        list.push({ ...p, d, side, sign: Math.abs(turn) > 0.0105 && side * turn < 0 && i % 2 === 0 });
      }
    }
    return list;
  }

  function gantry(width) {
    const m = new Builder();
    for (const s of [-1, 1]) {
      const x = width * s;
      m.box(x, 0, 0, 2.7, 2.3, 4, dark);
      m.box(x, 4.14, 0, 1.3, 8.05, 1.65, amber);
      m.box(x, 5.08, 0, 0.92, 6.17, 1.71, dark);
      m.box(x, 5.11, 0, 0.27, 5.92, 1.75, white, 5);
      m.box(x, 1.15, 0, 1.88, 0.32, 2.31, white);
      m.box(x, 9.24, 0, 0.12, 3, 0.12, dark);
      m.box(x + s * 0.66, 10.03, 0, 1.36, 1.02, 0.08, amber, 14);
    }
    m.box(0, 8.21, 0, width * 2 + 1.6, 1.59, 1.6, dark);
    m.box(0, 8.98, 0, width * 2 + 1.6, 0.18, 1.7, amber, 5);
    m.box(0, 7.44, 0, width * 2 + 1.5, 0.14, 1.68, white, 5);
    for (let i = 0; i < 16; i++) {
      const w = width / 8;
      if (i > 5 && i < 10) continue;
      for (let j = 0; j < 4; j++) {
        const x = -width + (i + 0.5) * w;
        m.box(x, 7.72 + 0.328 * j, 0, w, 0.328, 1.65, (i + j) % 2 === 0 ? white : dark, 0);
      }
    }
    m.box(0, 8.22, 0, width * 0.49, 1.33, 1.68, dark);
    return m.finish();
  }

  function lamp() {
    const m = new Builder();
    m.box(0, 0, 0, 1.2, 0.53, 0.2, [-1, 0, 0], 5);
    return m.finish();
  }

  function sign() {
    const m = new Builder();
    m.box(0, 0.52, 0, 0.19, 2.98, 0.2, dark);
    m.box(0, 2.42, 0, 4.58, 2.05, 0.14, dark);
    for (let j = -1; j < 2; j++) {
      const x = j * 1.35;
      for (const s of [-1, 1]) {
        for (const z of [-0.08, 0.08]) {
          m.quad(
            [x - 0.72, 2.42 + s * 0.83, z],
            [x + 0.065, 2.42 + s * 0.83, z],
            [x + 0.76, 2.42, z],
            [x - 0.025, 2.42, z],
            [1, 0.54, 0.04],
            5,
          );
        }
      }
    }
    return m.finish();
  }
  // Twin turquoise pylons leave an unobstructed line through the opening.
  // The lightning vane is visible from both sides in a moving replay camera.
  function chargePylon() {
    const m = new Builder();
    const shell = [
      [-0.53, 0.2, dark],
      [0.02, 0.37, cyan],
      [0.12, 0.39, white],
      [0.23, 0.33, dark],
      [0.38, 0.22, cyan],
      [0.44, 0.19, white],
      [0.46, 0.079, dark],
    ];
    for (let i = 1; i < shell.length; i++) {
      const [y0, r0] = shell[i - 1],
        [y, r, c] = shell[i];
      m.ring(y0, y, r0, r, c, c === cyan ? 5 : 2);
    }
    m.ring(0.46, 2.4, 0.064, 0.043, dark);
    m.ring(0.72, 2.21, 0.074, 0.064, [0.02, 0.94, 0.98], 5);
    m.ring(2.28, 2.46, 0.099, 0.063, white, 5);
    m.ring(2.46, 2.53, 0.063, 0.001, cyan, 5);
    return m.finish();
  }
  function lightning() {
    const m = new Builder();
    const gold = [1, 0.72, 0.045],
      aqua = [0.035, 0.85, 1];
    for (const z of [-0.018, 0.018]) {
      m.quad([0.05, 0.72, z], [0.39, 0.72, z], [-0.02, -0.102, z], [-0.41, -0.102, z], gold, 5);
      m.quad([-0.08, 0.102, z], [0.42, 0.102, z], [-0.23, -0.76, z], [-0.13, -0.23, z], gold, 5);
      for (const s of [-1, 1]) {
        const x = s * 0.86;
        m.quad(
          [x, 0.07, z],
          [x + s * 0.45, 0.45, z],
          [x + s * 0.23, 0.45, z],
          [x - s * 0.22, 0.07, z],
          aqua,
          5,
        );
        m.quad(
          [x, -0.07, z],
          [x + s * 0.45, -0.45, z],
          [x + s * 0.23, -0.45, z],
          [x - s * 0.22, -0.07, z],
          aqua,
          5,
        );
      }
    }
    return m.finish();
  }

  // A double pennant over the boat to pass. Use world geometry so land,
  // spray and the start gantry can actually occlude the marker.
  function passMarker() {
    const m = new Builder();
    for (const sign of [-1, 1]) {
      const arm = (w, h, width, y, z, color, mat) =>
        m.quad(
          [0, y, z],
          [sign * w, y + h, z],
          [sign * w, y + h + width, z],
          [0, y + width, z],
          color,
          mat,
        );
      arm(0.48, 0.255, 0.235, -0.04, 0, dark, 2);
      arm(0.42, 0.225, 0.134, 0.02, 0.018, [1, 0.042, 0.022], 5);
      arm(0.48, 0.255, 0.222, 0.21, 0, dark, 2);
      arm(0.42, 0.225, 0.1, 0.27, 0.018, white, 5);
    }
    return m.finish();
  }
  // Both renderers must display each gate at the same instant, on exactly the
  // same side of the channel. The meshes can live on a GPU or in CPU memory.
  function place(frame, camera, scene, props, list) {
    const { transform } = SeaRace.math;
    const waveHeight = SeaRace.weather.height;
    const { t, weather, racers, countdown } = frame;
    const w = weather.wave;
    const { markers, arch, start } = scene;
    const near = (p, r) => (p.x - camera.eye[0]) ** 2 + (p.z - camera.eye[2]) ** 2 < r * r;
    const target = racers[frame.passTarget];
    if (target && target.id && target.finishTime === null && near(target, 84)) {
      const dx = camera.eye[0] - target.x,
        dz = camera.eye[2] - target.z;
      const scale = Math.max(0.68, Math.hypot(dx, dz) * 0.039);
      const hull = SeaRace.weather.pose(target, t, w);
      const bob = frame.reduceMotion ? 0 : 0.055 * Math.sin(t * 5);
      const model = transform(target.x, hull.y + 2.35 + bob, target.z, Math.atan2(dx, dz));
      for (let j = 0; j < 12; j++) model[j] *= scale;
      list.push({ mesh: props.passMarker, model });
    }
    if (near(start, 228)) {
      const { x, z, yaw, fx, fz, rx, rz } = start;
      list.push({ mesh: arch, model: transform(x, 0, z, yaw) });
      for (let i = 0; i < 3; i++) {
        const side = (i - 1) * 1.95;
        const paint =
          countdown <= 0
            ? [0.1, 1, 0.68]
            : countdown <= 3 - i
              ? [1, 0.045, 0.02]
              : [0.052, 0.07, 0.092];
        list.push({
          mesh: props.lamp,
          model: transform(x + side * rx - fx * 0.88, 8.2, z + side * rz - fz * 0.88, yaw),
          paint,
        });
      }
    }
    for (const p of markers) {
      if (!near(p, 135)) continue;
      const { x, z, side, yaw, rx, rz } = p;
      const y = waveHeight(x, z, t, w);
      list.push({
        mesh: props.buoy,
        model: transform(
          x,
          y - 0.05,
          z,
          0,
          0.135 * Math.sin(x + t * 2) * w,
          0.096 * Math.cos(t * 2 + z) * w,
        ),
      });
      if (p.sign) {
        const angle = side === 1 ? yaw : yaw + Math.PI;
        list.push({
          mesh: props.sign,
          model: transform(x + side * rx * 1.9, y * 0.31, z + side * rz * 1.9, angle),
        });
      }
    }
    for (const ramp of frame.track.ramps || []) {
      if (!near(ramp, 198)) continue;
      const y = SeaRace.ramps.seaLevel(ramp, t, w);
      list.push({ mesh: props.ramp, model: transform(ramp.x, y, ramp.z, ramp.yaw) });
    }
    for (const gate of frame.gates || []) {
      const ahead = gate.distance - racers[frame.follow ?? 0].progress;
      if (ahead < -9 || ahead > 185 || !near(gate, 140)) continue;
      const { x, z, rx, rz, yaw } = gate;
      for (const s of [-1, 1]) {
        const d = s * SeaRace.challenges.halfWidth;
        const gx = x + d * rx,
          gz = z + d * rz;
        const y = waveHeight(gx, gz, t, w);
        list.push({
          mesh: props.chargePylon,
          model: transform(gx, y, gz, yaw, 0.07 * Math.cos(3 * t + s)),
        });
      }
      if (ahead > 1.3) {
        const y = 2.74 + waveHeight(x, z, t, w) * 0.35 + 0.12 * Math.sin(3 * t);
        list.push({
          mesh: props.lightning,
          model: transform(x, y, z, yaw + 0.21 * Math.sin(t * 2.7)),
        });
      }
    }
  }
  return {
    ramp: () => SeaRace.buildRamp(Builder),
    place,
    markers,
    buoy,
    gantry,
    lamp,
    sign,
    chargePylon,
    lightning,
    passMarker,
  };
})();
