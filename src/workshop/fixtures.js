(() => {
  "use strict";

  // Build once, in metres. Locally a wall faces +Z, its width runs along X,
  // and a fitting attached to the wall projects towards the camera.
  const race = globalThis.SeaRace;
  const { Mesh, add, sub, mul, cross, unit } = race.craftTools;
  const TAU = Math.PI * 2;
  const up = [0, 1, 0],
    front = [0, 0, 1];
  const rgb = (hex, material = 0) => [
    (hex >> 16) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255,
    material,
  ];
  const color = {
    floor: rgb(0x152539, 15),
    shadow: rgb(0x050a13),
    seam: rgb(0x0b1623),
    ceiling: rgb(0x121e2c),
    wall: rgb(0x223447),
    wallLight: rgb(0x314457),
    steel: rgb(0x465b6c, 2),
    blue: rgb(0x193449, 2),
    trim: rgb(0x182634, 2),
    night: rgb(0x08131e, 8),
    glass: rgb(0x103044, 8),
    glassLight: rgb(0x235065, 8),
    black: rgb(0x080f18, 3),
    rubber: rgb(0x141c25, 3),
    tread: rgb(0x27323d, 3),
    zinc: rgb(0x3c5060, 4),
    chrome: rgb(0xa6b7c8, 4),
    iron: rgb(0x657785, 4),
    white: rgb(0xc9d6d7, 2),
    stencil: rgb(0x9caebb),
    stripe: rgb(0x667f90),
    bronze: rgb(0xad6541, 4),
    orange: rgb(0xe06321, 2),
    caution: rgb(0xf7b04f),
    ochre: rgb(0x8b442b, 2),
    red: rgb(0xb72d20, 2),
    cyan: rgb(0x106482, 2),
    ice: rgb(0x44dffc, 5),
    cool: rgb(0xacf6ff, 5),
    warm: rgb(0xff9a42, 5),
    lamp: rgb(0xfff0d7, 5),
    status: rgb(0xff3926, 5),
    signal: rgb(0x88ffb6, 5),
    data: rgb(0x228298, 5),
    sky: rgb(0x183950),
  };

  function frame(x, y, z, yaw = 0, roll = 0, pitch = 0) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    const a = Math.cos(roll),
      b = Math.sin(roll);
    const u = Math.cos(pitch),
      v = Math.sin(pitch);
    return new Float32Array([
      c * a,
      b,
      -s * a,
      0,
      s * v - c * b * u,
      a * u,
      c * v + s * b * u,
      0,
      s * u + c * b * v,
      -a * v,
      c * u - s * b * v,
      0,
      x,
      y,
      z,
      1,
    ]);
  }

  // Closed cylinder, chamfer, concentric trim and deck seams all use the same
  // angular convention as the craft, increasing from +Z towards +X.
  const polar = (radius, y, angle) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];

  class Fixture extends Mesh {
    // Bake a local placement directly into the shared mesh. This keeps hundreds
    // of small items in a handful of batches without runtime scene traversal.
    at(x, y, z, yaw, build, roll = 0, pitch = 0) {
      const first = this.vertices.length;
      build(this);
      const m = frame(x, y, z, yaw, roll, pitch);
      const data = this.vertices;
      for (let i = first; i < data.length; i += 10) {
        for (const k of [i, i + 3]) {
          const a = data[k],
            b = data[k + 1],
            c = data[k + 2];
          data[k] = m[0] * a + m[4] * b + m[8] * c;
          data[k + 1] = m[1] * a + m[5] * b + m[9] * c;
          data[k + 2] = m[2] * a + m[6] * b + m[10] * c;
        }
        data[i] += x;
        data[i + 1] += y;
        data[i + 2] += z;
      }
    }

    block(x, y, z, w, h, d, paint, edge = paint) {
      const l = x - w / 2,
        r = x + w / 2,
        bottom = y - h / 2;
      const back = z - d / 2,
        face = z + d / 2;
      this.extrude(
        [
          [l, bottom, back],
          [r, bottom, back],
          [r, bottom, face],
          [l, bottom, face],
        ],
        [0, h, 0],
        paint,
        edge,
      );
    }

    // Tangentially cut corners give tool cabinets, lenses and instrument
    // bezels an actual stepped reveal when viewed at an oblique angle.
    casing(x, y, z, w, h, d, cut, paint, edge = paint) {
      const a = x - w / 2,
        b = x + w / 2,
        low = y - h / 2,
        high = y + h / 2;
      const outline = [
        [a + cut, low],
        [b - cut, low],
        [b, low + cut],
        [b, high - cut],
        [b - cut, high],
        [a + cut, high],
        [a, high - cut],
        [a, low + cut],
      ];
      this.extrude(
        outline.map(([u, v]) => [u, v, z - d / 2]),
        [0, 0, d],
        paint,
        edge,
      );
    }

    panel(x, y, z, w, h, paint) {
      this.face(
        [
          [x - w / 2, y - h / 2, z],
          [x + w / 2, y - h / 2, z],
          [x + w / 2, y + h / 2, z],
          [x - w / 2, y + h / 2, z],
        ],
        paint,
        front,
      );
    }

    plate(x, y, z, w, d, paint) {
      this.face(
        [
          [x - w / 2, y, z - d / 2],
          [x + w / 2, y, z - d / 2],
          [x + w / 2, y, z + d / 2],
          [x - w / 2, y, z + d / 2],
        ],
        paint,
        up,
      );
    }

    // Extrude a rectangular section along a pair of arbitrary anchors.
    beam(a, b, w, d, paint) {
      const axis = unit(sub(b, a));
      const across = unit(cross(axis, Math.abs(axis[2]) < 0.9 ? front : up));
      const normal = cross(across, axis);
      const corner = (s, t) => add(add(a, mul(across, (s * w) / 2)), mul(normal, (t * d) / 2));
      this.extrude([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], sub(b, a), paint);
    }

    // A band follows a radial profile [radius, height]. Trace its outer wall
    // from bottom to top and its horizontal deck from outside to inside.
    band(profile, paint, segments = 96, start = 0, arc = TAU) {
      const wrap = arc === TAU;
      const rows = profile.map(([r, y]) =>
        Array.from({ length: segments + (wrap ? 0 : 1) }, (_, i) =>
          polar(r, y, start + (arc * i) / segments),
        ),
      );
      this.grid(rows, paint, null, wrap);
    }

    rim(x, y, z, outer, inner, paint, count = 24) {
      const loop = (r) =>
        Array.from({ length: count }, (_, i) => [
          x + r * Math.cos((i * TAU) / count),
          y + r * Math.sin((i * TAU) / count),
          z,
        ]);
      this.grid([loop(outer), loop(inner)], paint, front, true);
    }

    // A swept tube keeps the profile continuous round hose bends. Transport
    // the local section through the curve to avoid twists on vertical runs.
    hose(path, radius, paint, sides = 6) {
      let binormal = [0, 0, 1];
      const rings = path.map((p, i) => {
        const axis = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
        let v = cross(binormal, axis);
        if (Math.hypot(...v) < 0.01) v = cross([0, 1, 0], axis);
        const across = unit(v);
        binormal = cross(axis, across);
        return Array.from({ length: sides }, (_, j) => {
          const t = (TAU * j) / sides;
          return add(add(p, mul(across, radius * Math.cos(t))), mul(binormal, radius * Math.sin(t)));
        });
      });
      this.grid(rings, paint, null, true);
    }
  }

  race.workshopTools = { Fixture, color, rgb, frame, polar, TAU, up, front };
})();
