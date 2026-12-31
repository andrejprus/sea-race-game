(() => {
  "use strict";

  // The ropes, loose hairs and tie are swept just once in a straight frame.
  // Each cross section is then carried by the moving chain in hull space.
  const links = 16,
    samples = 5,
    end = links * samples;
  const step = 0.0096,
    tau = Math.PI * 2;
  const { cos, sin, sqrt, atan2 } = Math;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = (x) => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const finite = (value) => (Number.isFinite(value) ? value : 0);
  const unit = (a) => {
    const r = 1 / Math.hypot(...a);
    return a.map((x) => x * r);
  };
  const diff = (a, b) => a.map((v, k) => v - b[k]);
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];

  const patterns = [];
  function weave(textured) {
    const vertices = [],
      indices = [],
      station = [];

    // Taking derivatives along the lock as well as around it captures the
    // ridges where it folds over its neighbours, including the tapered ends.
    function lock(from, to, sides, profile, shade, surface = textured ? 27 : 3) {
      const base = vertices.length / 10;
      // Share positions and normals across the seam, but sample both ends
      // of the fibre map there. A cosine projection stretches one stripe
      // across an entire side, especially when the plait turns edge on.
      const unwrap = surface === 27 && sides >= 8;
      const stride = unwrap ? sides + 1 : sides;
      const rings = [];
      for (let k = from; k <= to; k++) {
        const [x, y, rx, ry, spin = 0] = profile(k);
        const ring = [];
        for (let i = 0; i < sides; i++) {
          const a = (i * tau) / sides + spin;
          ring.push([x + rx * cos(a), y + ry * sin(a), k * step]);
        }
        rings.push(ring);
      }
      for (let p = 0; p < rings.length; p++) {
        const k = p + from,
          row = base + p * stride;
        const next = rings[Math.min(p + 1, rings.length - 1)];
        const prev = rings[Math.max(0, p - 1)];
        for (let s = 0; s < stride; s++) {
          const i = s % sides;
          const j = (i + 1) % sides;
          const rim = diff(rings[p][j], rings[p][(i + sides - 1) % sides]);
          const normal = unit(cross(rim, diff(next[i], prev[i])));
          const pigment = shade(k, i);
          if (surface === 27) {
            const u = unwrap ? s / sides : 0.49 + 0.46 * cos((tau * i) / sides + 0.33 * sin(k * 0.091 + base));
            const v = 0.026 + (0.943 * k) / end;
            vertices.push(...rings[p][i], ...normal, u, v, 0.24 + 0.76 * pigment[0], surface);
          } else vertices.push(...rings[p][i], ...normal, ...pigment, surface);
          station.push(k);
          if (p && s < sides) {
            const next = row + (unwrap ? i + 1 : j);
            indices.push(row + i - stride, next - stride, row + i, row + i, next - stride, next);
          }
        }
      }
    }

    // Three figure-eight paths offset by 120 degrees. At each crossing two
    // locks meet at the same width, with alternating near and far depth.
    function strand(n, k) {
      const t = k / 65;
      const a = tau * (n / 3 + t * (1.91 + 0.45 * t));
      const gather = smooth(k / 8) * (1 - smooth((k - 58) / 7));
      // The hidden first three rings pass through the helmet gasket. Their
      // narrower radius keeps the lower edge above a raised suit collar.
      const socket = 0.32 + 0.68 * smooth(k / 3);
      const size = socket * (0.91 + 0.14 * smooth(k / 8) - 0.42 * t ** 1.65);
      const width = (0.009 + 0.0184 * gather) * size;
      const tension = 1 + gather * (0.048 * cos(3 * a) + 0.077 * sin(2 * a + 0.4 * k));
      const thickness = (0.014 + 0.0069 * gather) * size * tension;
      return [
        width * sin(a),
        (0.006 + 0.008 * gather) * size * sin(a * 2),
        thickness,
        thickness * 0.89,
        0.27 * sin(a) + n * 0.54 + 0.11 * sin(0.39 * k + a),
      ];
    }
    // A mix of dark auburn cores, warm midtones and thin sunlit edges.
    function copper(brightness) {
      return [Math.min(1, 0.9 * brightness), 0.317 * brightness ** 1.7, 0.069 * brightness ** 2.4];
    }
    for (let n = 0; n < 3; n++) {
      const stripe = [
        0.89, 0.64, 1.27, 0.91, 1.43, 0.83, 1.09, 0.67, 0.92, 0.74, 1.13, 0.61, 0.98, 1.33,
      ];
      lock(
        0,
        65,
        stripe.length,
        (k) => strand(n, k),
        (k, i) => {
          const [x, y, rx, ry, spin] = strand(n, k);
          const a = (i * tau) / stripe.length + spin;
          const px = x + rx * cos(a),
            py = y + ry * sin(a);
          // Bake contact shading into the crossing locks. Small-scale changes
          // in pigment follow each lock all the way through the weave.
          let contact = 1;
          for (let j = 1; j <= 2; j++) {
            const [u, v] = strand(n + j, k);
            const gap = Math.hypot((px - u) / rx, (py - v) / ry);
            contact = Math.min(contact, 0.48 + 0.52 * smooth((gap - 0.7) / 0.86));
          }
          const tint = stripe[(i + 5 * n) % stripe.length];
          const shade = 0.96 + 9 * y + 0.067 * sin(k * 0.64 + n) - 0.14 * (1 - smooth(k / 8));
          return copper(tint * shade * contact);
        },
      );
    }

    // Tapering wisps along either side of the nape, in loose uneven arcs.
    for (let i = 0; i < 6; i++) {
      const length = 13 + i * 2,
        side = i % 2 ? 1 : -1;
      lock(
        0,
        length,
        3,
        (k) => {
          const t = k / length;
          const r = 0.0027 * (1 - 0.93 * t);
          const arc = sin(t * (2.37 + 0.15 * i));
          return [
            side * (0.009 + 0.052 * arc + 0.009 * sin(7 * t + i)),
            0.011 + (0.01 + 0.0021 * i) * sin(4 * t + 0.5 * i),
            r,
            r,
          ];
        },
        (k) => copper(0.84 + (0.4 * k) / length),
      );
    }

    // The flyaway brush emerges from the narrow elastic. A soft upward
    // curl gives the individual hairs a clear silhouette at the tip.
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        last = end - (i % 5);
      lock(
        65,
        last,
        4,
        (k) => {
          const t = (k - 65) / (last - 65);
          const fan = 0.007 + (0.014 + 0.0021 * i) * t ** 1.4;
          const radius = (i < 6 ? 0.0085 : 0.0046) * (1 - 0.966 * t ** 1.75);
          return [
            cos(a + 0.8 * t) * fan + 0.009 * sin(t * 3.8) - 0.019 * t * t,
            sin(a + 0.8 * t) * (0.79 * fan) + 0.044 * t * t,
            radius,
            radius * 0.85,
          ];
        },
        (k, j) => copper(0.68 + 0.061 * (i % 5) + 0.12 * (j % 2) + (0.3 * (k - 65)) / 15),
      );
    }
    if (textured) {
      // A few very fine hairs lift off each broad lock between crossings.
      // They use the same material frames as the main rope, so seeking a
      // recording gives exactly the same loose ends as in a live race.
      for (let j = 0; j < 31; j++) {
        const from = 2 + ((j * 17) % 47),
          length = 11 + (j % 5);
        const theta = 2.39 * j;
        lock(
          from,
          from + length,
          3,
          (k) => {
            const f = (k - from) / length;
            const [x, y, rx, ry] = strand(j % 3, k);
            const a = theta + 0.48 * sin(5.3 * f);
            const gap = 0.77 + (0.39 + 0.067 * (j % 6)) * sin(Math.PI * f);
            const r = 0.00019 + (0.00019 + 0.00005 * (j % 5)) * sin(f * Math.PI);
            return [x + rx * gap * cos(a), y + ry * gap * sin(a), r, r];
          },
          () => copper(0.82 + 0.044 * (j % 9)),
        );
      }
    }
    lock(
      62,
      68,
      14,
      (k) => {
        const r = [0.013, 0.0185, 0.0205, 0.019, 0.0205, 0.0185, 0.012][k - 62];
        return [0, 0, r, r];
      },
      (k) => (k === 65 ? [0.18, 0.16, 0.15] : [0.036, 0.029, 0.042]),
      3,
    );
    return {
      vertices: new Float32Array(vertices),
      indices: new Uint32Array(indices),
      station: new Uint8Array(station),
    };
  }

  // Particle positions are measured from the pin at the nape, but their
  // axes stay fixed in the world. Steering and tilting cannot rotate the
  // tail until the moving pin actually pulls it around.
  const h = 1 / 240;
  const linkLength = step * samples;
  const coordinates = (links + 1) * 3;
  // Inverse masses. The nape and exit tangent are fixed. The plait tapers
  // down toward the elastic, where it separates into a much lighter brush.
  const mobility = Float64Array.from({ length: links + 1 }, (_, i) =>
    i < 2 ? 0 : 1 + 1.65 * (i / links) ** 2 + 2.3 * smooth((i - 13) / 3),
  );

  // Keep the 240 Hz integrator independent of the display clock. All input
  // signals are sampled at a common instant, including the helmet socket.
  function read(out, racer, poses, weather) {
    const body = poses[2],
      head = poses[3];
    // Socket in hull space, then hull orientation in world space.
    for (let k = 0; k < 3; k++) out[k] = head[12 + k] + head[4 + k] * 0.029 - head[8 + k] * 0.132;
    const detached = racer.fallen && racer.jointPose;
    const yaw = finite(detached ? racer.fallYaw : racer.yaw),
      c = cos(yaw),
      s = sin(yaw);
    const speed = clamp(finite(racer.speed), 0, 65);
    const slip = clamp(finite(racer.slip), -14, 14);
    const forward = sqrt(Math.max(0, speed * speed - slip * slip));
    out[3] = yaw;
    out[4] = clamp(finite(racer.bank), -1.3, 1.3);
    out[5] = clamp(finite(racer.trim), -0.95, 0.95);
    if (detached) {
      out[4] = racer.fallAngle;
      out[5] = racer.fallTrim;
    }
    // World-space vehicle speed and wind. Use measured velocity when
    // available so a sideways skid does not act like a change of heading.
    out[6] = Number.isFinite(racer.vx) ? clamp(racer.vx, -70, 70) : s * forward - c * slip;
    out[7] = clamp(finite(racer.heave ?? racer.jumpVelocity), -16, 16);
    out[8] = Number.isFinite(racer.vz) ? clamp(racer.vz, -70, 70) : c * forward + s * slip;
    if (detached) {
      out[6] = finite(racer.fallVX);
      out[7] = finite(racer.fallVY);
      out[8] = finite(racer.fallVZ);
    }
    out[9] = clamp(finite(weather?.windX), -32, 32);
    out[10] = clamp(finite(weather?.windZ), -32, 32);
    // Lateral and elevation components of the backward normals.
    out[11] = -body[8];
    out[12] = atan2(-body[9], body[10]);
    out[13] = -head[8];
    out[14] = atan2(-head[9], head[10]);
    // The showroom has no ground track or measured heave. Here steering
    // curvature and the impact envelope supply the missing loads.
    out[15] = Number.isFinite(racer.yaw)
      ? 0
      : Math.min(1, speed / 25) *
        (finite(racer.steer) * 0.61 + finite(racer.lean) * 0.39) *
        (16 + 7 * finite(racer.drift));
    out[16] = Number.isFinite(racer.heave) ? 0 : clamp(finite(racer.impact), 0, 1);
    out[17] = clamp(finite(racer.turbo), 0, 1);
    out[18] =
      (body[12] - out[0]) * body[8] + (body[13] - out[1]) * body[9] + (body[14] - out[2]) * body[10];
  }

  function orientation(m, yaw, roll, pitch) {
    const c = cos(yaw),
      s = sin(yaw),
      r = cos(roll),
      u = sin(roll),
      q = cos(pitch),
      p = sin(pitch);
    m[0] = c * r;
    m[1] = u;
    m[2] = -s * r;
    m[3] = s * p - c * u * q;
    m[4] = r * q;
    m[5] = c * p + s * u * q;
    m[6] = s * q + c * u * p;
    m[7] = -r * p;
    m[8] = c * q - s * u * p;
  }

  class Braid {
    // One pair of tangent angles per link is enough to reconstruct the
    // whole braid. Its attachment comes from the independently sampled head.
    static size = links * 2;

    constructor(textured = false) {
      const pattern = (patterns[+textured] ??= weave(textured));
      this.pattern = pattern;
      this.mesh = { vertices: pattern.vertices.slice(), indices: pattern.indices };
      this.frames = new Float32Array((end + 1) * 12);
      this.state = new Float32Array(Braid.size);
      this.position = new Float64Array(coordinates);
      this.velocity = new Float64Array(coordinates);
      this.predicted = new Float64Array(coordinates);
      this.normal = new Float64Array(coordinates);
      this.strain = new Float64Array(links + 1);
      this.upper = new Float64Array(links + 1);
      this.axes = new Float64Array(9);
      this.pin = new Float64Array(3);
      this.socket = new Float64Array(3);
      this.drive = new Float64Array(3);
      this.load = new Float64Array(3);
      this.from = new Float64Array(19);
      this.to = new Float64Array(19);
      this.input = new Float64Array(19);
      this.reset();
    }

    reset() {
      this.active = false;
      this.remainder = 0;
      this.water = null;
      this.settle = 0;
      this.position.fill(0);
      this.velocity.fill(0);
      this.predicted.fill(0);
    }

    update(racer, poses, dt, time, weather) {
      if (this.active && !(finite(dt) > 0)) return this.mesh;
      return this.sample(poses, time, this.advance(racer, poses, dt, time, weather));
    }

    // Advance independently of mesh upload. The caller copies the 32 values
    // into the race history before the next simulation tick reuses them.
    advance(racer, poses, dt, time, weather) {
      dt = clamp(finite(dt), 0, 1 / 15);
      if (this.active && !dt) return this.state;
      const { from, to, input } = this;
      const clock = finite(time);
      read(to, racer, poses, weather);
      // Reuse the local wave plane at the neck. The chain is in world
      // axes relative to its moving pin, not relative to the empty craft.
      const doll = racer.fallen && racer.jointPose ? racer.body?.separated?.doll : null;
      const neck = doll?.n[5];
      this.water = neck?.water;
      this.socketHeight = this.water ? to[1] - poses[2][13] : 0;
      // The trailing length meets the surface with the jacket, often
      // before the head has come back up for the first stroke.
      this.settle = this.water ? Math.max(smooth(finite(doll.swimTime) / .24),
        smooth(doll.n[4].wet / .58), smooth(neck.wet / .65)) : 0;
      if (this.water) {
        const w = this.water;
        this.level = w.height - racer.fallY + finite(w.dx) * (racer.fallX - neck.x) +
          finite(w.dz) * (racer.fallZ - neck.z);
      }
      if (!this.active) {
        input.set(to);
        this.integrate(clock, true);
        this.active = true;
      } else {
        const delta = to[3] - from[3];
        from[3] = to[3] - atan2(sin(delta), cos(delta));
        let elapsed = h - this.remainder;
        for (; elapsed <= dt + 1e-10; elapsed += h) {
          const t = elapsed / dt;
          for (let k = 0; k < input.length; k++) input[k] = from[k] + (to[k] - from[k]) * t;
          this.integrate(clock - dt + elapsed, false);
        }
        this.remainder = Math.max(0, dt + h - elapsed);
      }
      from.set(to);
      return this.state;
    }

    sample(poses, time, state) {
      this.deform(poses[3], finite(time), state);
      return this.mesh;
    }

    depthAt(k) {
      const { water, position: p, pin } = this;
      return this.level - pin[1] - p[k + 1] +
        finite(water.dx) * (pin[0] + p[k]) + finite(water.dz) * (pin[2] + p[k + 2]);
    }

    // Linearizing all distance constraints yields a symmetric tridiagonal
    // system. A pull at either end propagates through the entire chain in a
    // single solve, without the stretch of independent segment springs.
    tension() {
      const q = this.predicted,
        n = this.normal,
        force = this.strain,
        upper = this.upper;
      let carry = 0;
      for (let i = 2; i <= links; i++) {
        const k = i * 3;
        const x = q[k] - q[k - 3],
          y = q[k + 1] - q[k - 2],
          z = q[k + 2] - q[k - 1];
        const d = sqrt(x * x + y * y + z * z);
        const inv = 1 / Math.max(1e-9, d);
        n[k] = x * inv;
        n[k + 1] = y * inv;
        n[k + 2] = z * inv;
        const a = -mobility[i - 1] * (n[k] * n[k - 3] + n[k + 1] * n[k - 2] + n[k + 2] * n[k - 1]);
        const pivot = 1 / (mobility[i - 1] + mobility[i] - a * a * carry);
        force[i] = (linkLength - d - a * force[i - 1]) * pivot;
        upper[i - 1] = a * carry;
        carry = pivot;
      }
      for (let i = links; i >= 2; i--) {
        const k = i * 3;
        if (i < links) force[i] -= upper[i] * force[i + 1];
        for (let j = k; j < k + 3; j++) {
          const impulse = force[i] * n[j];
          q[j] += mobility[i] * impulse;
          q[j - 3] -= mobility[i - 1] * impulse;
        }
      }
    }

    integrate(time, initial) {
      const {
        axes: m,
        position: p,
        velocity: v,
        predicted: q,
        input: b,
        pin,
        socket,
        drive,
        load,
      } = this;
      const yaw = b[3],
        bank = b[4],
        trim = b[5],
        windX = b[9],
        windZ = b[10];
      const vestSide = b[11],
        vestPitch = b[12],
        headSide = b[13],
        headPitch = b[14];
      const steerLoad = b[15],
        impact = b[16],
        turbo = b[17];
      orientation(m, yaw, bank, trim);
      for (let j = 0; j < 3; j++) {
        const x = m[j] * b[0] + m[3 + j] * b[1] + m[6 + j] * b[2];
        const motion = initial ? 0 : clamp((x - pin[j]) / h, -6.5, 6.5);
        pin[j] = x;
        if (initial) socket[j] = 0;
        socket[j] += (motion - socket[j]) * 0.064;
        const velocity = b[6 + j] + socket[j];
        if (initial) drive[j] = velocity;
        // A short compliant section beneath the helmet filters sharp jaw
        // motion before it reaches the first unconstrained mass.
        const impulse = clamp((velocity - drive[j]) * 0.235, -0.36, 0.36);
        drive[j] += impulse;
        load[j] = -impulse / h;
      }
      const ax = windX - drive[0],
        ay = -drive[1],
        az = windZ - drive[2];
      const flow = clamp(-ax * m[6] - ay * m[7] - az * m[8], 0, 48);
      const wind = flow * (0.84 + (0.16 * flow) / 30);
      const run = clamp(flow / 27, 0, 1);
      const gravity = -9.81 - 32 * impact;
      const rootSide = clamp(0.53 * vestSide + 0.47 * headSide, -0.77, 0.77);
      const rootPitch = clamp(0.76 * vestPitch + 0.24 * headPitch - 0.062, -0.32, 0.62);
      const ca = cos(rootSide),
        sx = sin(rootSide) * linkLength,
        sy = ca * sin(rootPitch) * linkLength,
        sz = -ca * cos(rootPitch) * linkLength;
      for (let j = 0; j < 3; j++) q[3 + j] = m[j] * sx + m[3 + j] * sy + m[6 + j] * sz;

      const tow = 1.07 + 3.1 * turbo;
      const water = this.water;
      for (let i = 2; i <= links; i++) {
        const k = i * 3,
          t = i / links;
        const tail = smooth((i - 12) / 4);
        // A broad eddy shed by the helmet reaches the brush late. Small
        // eddies act hardest on the lighter hairs beyond the elastic.
        const wake = wind * (0.24 + 0.19 * t + 0.32 * tail);
        const across =
          wake *
          (0.59 * sin(time * 5.12 - 2.8 * t) +
            0.31 * sin(time * 8.81 - 4.9 * t) +
            0.21 * tail * sin(time * 16.1 - 9 * t));
        const rise =
          wake * (0.17 + 0.29 * sin(time * 6.23 - 3.1 * t) + 0.24 * tail * cos(time * 11.41 - 6 * t));
        const ux = ax - v[k] + m[0] * across + m[3] * rise;
        const uy = ay * 1.14 - v[k + 1] + m[1] * across + m[4] * rise;
        const uz = az - v[k + 2] + m[2] * across + m[5] * rise;
        const drag = 0.0315 * sqrt(ux * ux + uy * uy + uz * uz) * (0.83 + 0.31 * t + 0.73 * tail);
        const fx = load[0] + drag * ux + m[0] * steerLoad - m[6] * tow;
        const fy = load[1] + drag * uy + gravity + m[1] * steerLoad - m[7] * tow;
        const fz = load[2] + drag * uz + m[2] * steerLoad - m[8] * tow;
        if (initial) {
          const r = linkLength / Math.max(0.01, sqrt(fx * fx + fy * fy + fz * fz));
          q[k] = q[k - 3] + fx * r;
          q[k + 1] = q[k - 2] + fy * r;
          q[k + 2] = q[k - 1] + fz * r;
          continue;
        }
        // When the stream dies away the braid rests against the suit.
        // Contact damps the lighter brush before it can build up a flutter.
        const dragLoss = 1 - (2.95 + (4.8 + 4 * tail) * (1 - run) ** 2) * h;
        q[k] = p[k] + h * (v[k] * dragLoss + h * fx);
        q[k + 1] = p[k + 1] + h * (v[k + 1] * dragLoss + h * fy);
        q[k + 2] = p[k + 2] + h * (v[k + 2] * dragLoss + h * fz);
        if (water) {
          const wet = smooth((this.depthAt(k) + 0.035) / 0.07);
          if (wet) {
            // Implicit drag at the local water velocity keeps a submerged
            // lock from whipping out of the water as the helmet rises.
            const damp = wet * h * (24 + 14 * t);
            const currentX = finite(water.vx) - drive[0];
            const currentY = finite(water.rate) - drive[1];
            const currentZ = finite(water.vz) - drive[2];
            q[k] += (damp * (p[k] + h * currentX - q[k]) - h * h * wet * drag * ux) / (1 + damp);
            q[k + 1] += (damp * (p[k + 1] + h * currentY - q[k + 1]) -
              h * h * wet * (drag * uy + 0.93 * gravity)) / (1 + damp);
            q[k + 2] += (damp * (p[k + 2] + h * currentZ - q[k + 2]) - h * h * wet * drag * uz) / (1 + damp);
          }
        }
        if (i < links) {
          // Bending resistance and local friction reduce high-frequency
          // ripples. The loose hair beyond the tie has lower stiffness.
          for (let j = k; j < k + 3; j++) {
            q[j] +=
              (p[j - 3] - 2 * p[j] + p[j + 3]) * (0.0018 - 0.001 * tail) +
              (v[j - 3] - 2 * v[j] + v[j + 3]) * h * 0.11;
          }
        }
      }
      if (!initial) {
        this.tension();
        this.tension();
      }
      this.finish(rootSide, rootPitch, initial);
    }

    finish(rootSide, rootPitch, initial) {
      const { axes: m, position: p, velocity: v, predicted: q, input: b, state } = this;
      let lastA = rootSide,
        lastB = rootPitch,
        height = this.socketHeight,
        depth = b[18];
      const tuck = b[12],
        aft = b[11],
        rear = sqrt(Math.max(0.01, 1 - aft * aft));
      // When the torso rolls upright, its rearward axis may still point
      // skyward. Let the emerging wet length sag toward the waterline.
      const settle = this.settle * smooth((m[4] + .57) / .5);
      const plunge = settle * smooth((-m[7] - .35) / .55);
      const slope = settle ? atan2(m[7], m[4]) - .28 : 0;
      for (let i = 1; i <= links; i++) {
        const k = 3 * i;
        // Resolve predicted tangents in the hull frame. Bound local bend
        // to keep a full-width lock from folding back through itself.
        const x = q[k] - p[k - 3],
          y = q[k + 1] - p[k - 2],
          z = q[k + 2] - p[k - 1];
        const dx = m[0] * x + m[1] * y + m[2] * z;
        const dy = m[3] * x + m[4] * y + m[5] * z;
        const dz = m[6] * x + m[7] * y + m[8] * z;
        let a0 = atan2(dx, sqrt(dy * dy + dz * dz));
        let b0 = atan2(dy, Math.max(0.0001, -dz));
        if (settle && i > 1 && b0 > slope) {
          const air = smooth((0.03 - this.depthAt(k)) / 0.14);
          b0 -= (b0 - slope) * settle * air * smooth((i - 2 + plunge) / 4) * (.14 + .14 * plunge);
        }
        if (!initial && i > 1) {
          const da = a0 - state[2 * i - 2],
            db = b0 - state[2 * i - 1];
          const limit = h * (5.65 + 4 * smooth((i - 12) / 4) + 8 * plunge);
          if (da * da + db * db > limit * limit) {
            const damp = limit / sqrt(da * da + db * db);
            a0 = state[2 * i - 2] + da * damp;
            b0 = state[2 * i - 1] + db * damp;
          }
        }
        let a = clamp(clamp(a0, lastA - 0.253, lastA + 0.253), -1.024, 1.024);
        let pitch = clamp(clamp(b0, lastB - .34 - .15 * plunge, lastB + .34), -1.49 - .34 * plunge, .68);
        // Require motion away from the back protector, initially almost
        // along its outward normal. The tail may hang freely behind it.
        // As the braid flattens against the wet jacket, share the
        // remaining clearance among the links before the shoulder blades.
        const cone = .989 * (1 - smooth((i - 1.41) / (5.3 - 1.7 * plunge)));
        const gap = .253 - .054 * plunge - depth;
        const clearance = i <= 6 ? Math.max(cone, plunge * clamp(gap / (linkLength * (8 - i)), 0, 1))
          : clamp(gap / (linkLength * 1.52), -1, 1);
        const cosine = sin(a) * aft + rear * cos(a) * cos(pitch - tuck);
        if (cosine < clearance) {
          // Project onto the admissible cone around the vest normal.
          // Tangential sliding remains free during a roll or landing.
          const slide = sqrt(Math.max(0, 1 - clearance ** 2) / Math.max(1e-8, 1 - cosine ** 2));
          const align = clearance - slide * cosine;
          const x = slide * sin(a) + align * aft;
          const y = slide * cos(a) * sin(pitch) + align * rear * sin(tuck);
          const z = slide * cos(a) * cos(pitch) + align * rear * cos(tuck);
          a = atan2(x, sqrt(y * y + z * z));
          pitch = atan2(y, z);
        }
        // The chin can tuck down on entry. Slide over the top of the
        // back pad before letting the soaked braid turn down its face.
        if (this.water && i <= 6 && depth < .195) {
          pitch = Math.max(pitch, -atan2(Math.max(0, height - .472), .207 - depth));
        }
        const ca = cos(a),
          sa = sin(a);
        depth += linkLength * (sa * aft + rear * ca * cos(pitch - tuck));
        lastA = state[2 * i - 2] = a;
        lastB = state[2 * i - 1] = pitch;
        const u = sa * linkLength,
          w = ca * sin(pitch) * linkLength,
          r = -ca * cos(pitch) * linkLength;
        height += w;
        let speed2 = 0,
          incident2 = 0;
        for (let j = 0; j < 3; j++) {
          const next = p[k + j - 3] + m[j] * u + m[3 + j] * w + m[6 + j] * r;
          const velocity = initial ? 0 : (next - p[k + j]) / h;
          speed2 += velocity * velocity;
          incident2 += ((q[k + j] - p[k + j]) / h) ** 2;
          v[k + j] = velocity;
          p[k + j] = next;
        }
        // Contact corrections change direction, but should never inject
        // kinetic energy into the free chain.
        const ceiling = Math.min(25, incident2);
        if (i > 1 && speed2 > ceiling) {
          const scale = sqrt(ceiling / speed2);
          for (let j = k; j < k + 3; j++) v[j] *= scale;
        }
      }
    }

    deform(head, time, state) {
      const basis = this.frames;
      let x = head[12] + head[4] * 0.029 - head[8] * 0.132;
      let y = head[13] + head[5] * 0.029 - head[9] * 0.132;
      let z = head[14] + head[6] * 0.029 - head[10] * 0.132;
      let lastX = 0,
        lastY = 0,
        lastZ = 0;
      for (let k = 0; k <= end; k++) {
        const link = clamp(k / samples - 0.5, 0, links - 1);
        const i = Math.floor(link),
          j = Math.min(i + 1, links - 1);
        const f = link - i;
        const a = state[2 * i] * (1 - f) + state[2 * j] * f;
        const b = state[2 * i + 1] * (1 - f) + state[2 * j + 1] * f;
        const ca = cos(a),
          sa = sin(a),
          cb = cos(b),
          sb = sin(b);
        const tx = sa,
          ty = ca * sb,
          tz = -ca * cb;
        if (k) {
          x += (tx + lastX) * step * 0.5;
          y += (ty + lastY) * step * 0.5;
          z += (tz + lastZ) * step * 0.5;
        }
        lastX = tx;
        lastY = ty;
        lastZ = tz;
        const twist = 0.14 * sin(k * 0.076 + time * 1.8) - 0.32 * sa;
        const cr = cos(twist),
          sr = sin(twist);
        const offset = k * 12;
        basis[offset] = x;
        basis[offset + 1] = y;
        basis[offset + 2] = z;
        basis[offset + 3] = -ca * cr;
        basis[offset + 4] = sa * sb * cr + cb * sr;
        basis[offset + 5] = -sa * cb * cr + sb * sr;
        basis[offset + 6] = ca * sr;
        basis[offset + 7] = -sa * sb * sr + cb * cr;
        basis[offset + 8] = sa * cb * sr + sb * cr;
        basis[offset + 9] = tx;
        basis[offset + 10] = ty;
        basis[offset + 11] = tz;
      }

      const pattern = this.pattern;
      const output = this.mesh.vertices,
        source = pattern.vertices;
      for (let i = 0, k = 0; i < output.length; i += 10, k++) {
        const o = pattern.station[k] * 12;
        const u = source[i],
          v = source[i + 1];
        const nx = source[i + 3],
          ny = source[i + 4],
          nz = source[i + 5];
        for (let j = 0; j < 3; j++) {
          const l = basis[o + 3 + j],
            m = basis[o + 6 + j];
          output[i + j] = basis[o + j] + l * u + m * v;
          output[i + j + 3] = nx * l + ny * m + nz * basis[o + j + 9];
        }
      }
    }
  }

  globalThis.SeaRace.Braid = Braid;
})();
