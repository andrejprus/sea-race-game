"use strict";

// Point impulses use the same local inverse tensor as the continuous solver.
// Direction n is a world-space unit vector. The scalar response is the
// inverse effective mass along n, including the contact point's spin.
(() => {
  const B = SeaRace.balance;
  // Still cancel the closing velocity when two surfaces rest against
  // each other. Only the first hard strike may return rebound energy.
  function restitution(m, other, closing, coefficient) {
    const repeated = m.hitTime > 0 && m.lastContact === other;
    m.lastContact = other;
    return repeated || closing < m.minimum_bounce_speed ? 0 : coefficient;
  }
  function response(b, p, nx, ny, nz) {
    const m = b.body,
      c = m.center,
      n = B.unrotate(m.R, nx, ny, nz, m.tmp);
    const x = p.x - c.x,
      y = p.y - c.y,
      z = p.z - c.z;
    const rx = y * n.z - z * n.y,
      ry = z * n.x - x * n.z,
      rz = x * n.y - y * n.x;
    const q = B.product(m.invI, rx, ry, rz, m.tmp);
    m.rx = rx;
    m.ry = ry;
    m.rz = rz;
    m.spinNormal = rx * b.pitchRate + ry * b.yawRate + rz * b.bankRate;
    return m.inverse + rx * q.x + ry * q.y + rz * q.z;
  }
  function apply(b, j, nx, ny, nz) {
    const m = b.body,
      dv = j * m.inverse;
    b.vx += nx * dv;
    b.vz += nz * dv;
    if (b.jump) b.jumpVelocity += ny * dv;
    else b.heave += ny * dv;
    B.impulse(b, j * m.rx, j * m.ry, j * m.rz);
  }
  function collide(a, b, nx, nz, x, y, z, dt = 1 / 120) {
    const ma = a.body,
      mb = b.body;
    B.axes(a);
    B.axes(b);
    const hit = B.point(ma.tmp, x, y, z);
    B.local(a, hit, ma.collision);
    B.local(b, hit, mb.collision);
    const inv = response(a, ma.collision, nx, 0, nz) + response(b, mb.collision, nx, 0, nz);
    const closing = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz + mb.spinNormal - ma.spinNormal;
    if (closing <= 0) return 0;
    const e = Math.min(
      restitution(ma, b.id, closing, ma.restitution),
      restitution(mb, a.id, closing, mb.restitution),
    );
    const j = ((1 + e) * closing) / inv;
    apply(a, j, nx, 0, nz);
    apply(b, -j, nx, 0, nz);
    // Re-evaluate the relative speed after the normal impulse. A clamped
    // Coulomb impulse cannot reverse the sliding component.
    const tx = -nz,
      tz = nx;
    const invT = response(a, ma.collision, tx, 0, tz) + response(b, mb.collision, tx, 0, tz);
    const slide = (b.vx - a.vx) * tx + (b.vz - a.vz) * tz + mb.spinNormal - ma.spinNormal;
    const cap =
      j *
      Math.min(ma.inertia_config?.collision_friction ?? 0, mb.inertia_config?.collision_friction ?? 0);
    const t = SeaRace.math.clamp(slide / invT, -cap, cap);
    apply(a, t, tx, 0, tz);
    apply(b, -t, tx, 0, tz);
    ma.collisionImpulse = mb.collisionImpulse = Math.hypot(j, t);
    ma.hitTime = ma.collision_duration;
    mb.hitTime = mb.collision_duration;
    ma.hitSide = ma.collision.x;
    mb.hitSide = mb.collision.x;
    if (a.inertia && b.inertia) {
      const loss = (j * (closing - 0.5 * j * inv) + t * (slide - 0.5 * t * invT)) * 0.5;
      ma.contactLoss = mb.contactLoss = loss;
      SeaRace.inertia.collision(a, j * nx + t * tx, 0, j * nz + t * tz, loss, dt);
      SeaRace.inertia.collision(b, -j * nx - t * tx, 0, -j * nz - t * tz, loss, dt);
    }
    return j;
  }
  // Point contact against a translating object. Zero inverse mass selects
  // a fixed support, while the rider and hull retain their full tensor.
  function obstacle(b, q, nx, nz, x, y, z, dt) {
    const m = b.body,
      p = m.inertia_config,
      other = q.body.inverse;
    B.axes(b);
    B.local(b, B.point(m.tmp, x, y, z), m.collision);
    const inv = B.response(b, m.collision, nx, 0, nz) + other;
    const ux=q.spin?q.spin*(z-q.z):0,uz=q.spin?-q.spin*(x-q.x):0;
    const speed = (q.vx+ux - b.vx) * nx + (q.vz+uz - b.vz) * nz - m.spinNormal;
    if (speed <= 0) return 0;
    const bounce = restitution(m, q, speed, q.rebound ?? m.restitution);
    const j = ((1 + bounce) * speed) / inv;
    B.apply(b, j, nx, 0, nz);
    q.vx -= nx * j * other;
    q.vz -= nz * j * other;
    const invT = B.response(b, m.collision, -nz, 0, nx) + other;
    const slide = (q.vz+uz - b.vz) * nx - (q.vx+ux - b.vx) * nz - m.spinNormal;
    const cap = (q.friction ?? p.collision_friction) * j,
      t = SeaRace.math.clamp(slide / invT, -cap, cap);
    B.apply(b, t, -nz, 0, nx);
    q.vx += nz * t * other;
    q.vz -= nx * t * other;
    const jx = j * nx - t * nz,
      jz = j * nz + t * nx;
    const loss = j * (speed - 0.5 * j * inv) + t * (slide - 0.5 * t * invT);
    m.contactLoss = loss;
    SeaRace.inertia.collision(b, jx, 0, jz, loss, dt);
    m.collisionImpulse = Math.hypot(j, t);
    m.hitTime = m.collision_duration;
    m.hitSide = m.collision.x;
    return j;
  }
  function separate(b) {
    if (b.fallen) return;
    const m = b.body,
      p = m.rider_mass_position,
      c = m.center,
      f = m.separated;
    B.axes(b);
    const x = p.x - c.x,
      y = p.y - c.y,
      z = p.z - c.z;
    const wx = b.pitchRate,
      wy = b.yawRate,
      wz = b.bankRate;
    const d = B.rotate(m.R, wy * z - wz * y, wz * x - wx * z, wx * y - wy * x, m.tmp);
    const ratio = m.payload / m.craft_mass_kg,
      vy = b.jump ? b.jumpVelocity : b.heave;
    f.mass = m.payload;
    f.vx = b.fallVX = b.vx + d.x;
    f.vz = b.fallVZ = b.vz + d.z;
    f.heave = b.fallVY = vy + d.y;
    b.vx -= ratio * d.x;
    b.vz -= ratio * d.z;
    b.heave = vy - ratio * d.y;
    if (b.jump) b.jumpVelocity = b.heave;
    B.world(b, p, f);
    f.wx = wx;
    f.wy = wy;
    f.wz = wz;
    const lx = (f.mass * (p.sizey ** 2 + p.sizez ** 2) * wx) / 12;
    const ly = (f.mass * (p.sizex ** 2 + p.sizez ** 2) * wy) / 12;
    const lz = (f.mass * (p.sizex ** 2 + p.sizey ** 2) * wz) / 12;
    B.rotate(m.R, lx, ly, lz, f.angular_momentum);
    f.energy = 0.5 * (f.mass * (f.vx ** 2 + f.vz ** 2 + f.heave ** 2) + wx * lx + wy * ly + wz * lz);
    SeaRace.mass.mount(b, false);
  }
  Object.assign(B, { response, apply, collide, obstacle, separate });
})();
