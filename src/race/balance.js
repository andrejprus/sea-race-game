"use strict";

// Same basis as math.transform: +X to port, +Y up, +Z bow. Columns of R
// are the hull axes in world space. Angular rates are body-space components,
// not Euler derivatives. Store the tensor and its inverse in SI units.
SeaRace.balance = (() => {
  const { clamp, deltaAngle } = SeaRace.math;
  const vec = () => ({ x: 0, y: 0, z: 0 });
  const point = (p, x, y, z) => {
    p.x = x;
    p.y = y;
    p.z = z;
    return p;
  };
  function axes(b) {
    const m = b.body,
      R = m.R;
    if (m.frameYaw === b.yaw && m.frameBank === b.bank && m.frameTrim === b.trim) return;
    m.frameYaw = b.yaw;
    m.frameBank = b.bank;
    m.frameTrim = b.trim;
    const c = Math.cos(b.yaw),
      s = Math.sin(b.yaw);
    const r = Math.cos(b.bank),
      u = Math.sin(b.bank);
    const q = Math.cos(b.trim),
      p = Math.sin(b.trim);
    R[0] = c * r;
    R[1] = u;
    R[2] = -s * r;
    R[3] = s * p - c * u * q;
    R[4] = r * q;
    R[5] = c * p + s * u * q;
    R[6] = s * q + c * u * p;
    R[7] = -r * p;
    R[8] = c * q - s * u * p;
  }
  function rotate(R, x, y, z, out) {
    return point(
      out,
      R[0] * x + R[3] * y + R[6] * z,
      R[1] * x + R[4] * y + R[7] * z,
      R[2] * x + R[5] * y + R[8] * z,
    );
  }
  function unrotate(R, x, y, z, out) {
    return point(
      out,
      R[0] * x + R[1] * y + R[2] * z,
      R[3] * x + R[4] * y + R[5] * z,
      R[6] * x + R[7] * y + R[8] * z,
    );
  }
  function world(b, p, out) {
    rotate(b.body.R, p.x, p.y, p.z, out);
    out.x += b.x;
    out.y += b.hullY;
    out.z += b.z;
    return out;
  }
  function local(b, p, out) {
    return unrotate(b.body.R, p.x - b.x, p.y - b.hullY, p.z - b.z, out);
  }
  function product(i, x, y, z, out) {
    return point(
      out,
      i.pitch * x + i.xy * y + i.xz * z,
      i.xy * x + i.yaw * y + i.yz * z,
      i.xz * x + i.yz * y + i.roll * z,
    );
  }
  function momentum(b, out) {
    const m = b.body;
    product(m.inertia_tensor, b.pitchRate, b.yawRate, b.bankRate, out);
    return rotate(m.R, out.x, out.y, out.z, out);
  }
  // Scale the whole body-space vector. Clipping components separately
  // changes the rotation axis and permits a faster diagonal spin.
  function spinScale(m, x, y, z) {
    const limit = m.maximum_angular_speed;
    if (!limit || x*x + y*y + z*z <= limit*limit) return 1;
    m.spinLimited = true;
    return limit / Math.hypot(x, y, z);
  }
  function limitSpin(b) {
    const scale = spinScale(b.body, b.pitchRate, b.yawRate, b.bankRate);
    if (scale === 1) return;
    b.pitchRate *= scale;
    b.yawRate *= scale;
    b.bankRate *= scale;
  }
  function rates(b, L) {
    const m = b.body,
      w = unrotate(m.R, L.x, L.y, L.z, m.tmp);
    product(m.invI, w.x, w.y, w.z, w);
    b.pitchRate = w.x;
    b.yawRate = w.y;
    b.bankRate = w.z;
    limitSpin(b);
  }
  function spinEnergy(b) {
    const m = b.body,
      L = product(m.inertia_tensor, b.pitchRate, b.yawRate, b.bankRate, m.tmp);
    return (L.x * b.pitchRate + L.y * b.yawRate + L.z * b.bankRate) * 0.5;
  }
  function impulse(b, x, y, z) {
    const w = product(b.body.invI, x, y, z, b.body.tmp);
    b.pitchRate += w.x;
    b.yawRate += w.y;
    b.bankRate += w.z;
    limitSpin(b);
  }

  // Shift only the hull frame. Internal movement leaves the centre's path
  // and external linear momentum intact, including while the rider tucks.
  function hold(b, p) {
    const now = world(b, b.body.center, b.body.tmp);
    b.x += p.x - now.x;
    b.z += p.z - now.z;
    b.hullY += p.y - now.y;
  }

  // Exponential map of the body spin. Advance the basis with a midpoint
  // evaluation of I^-1 R^T L, then recover the closest Y-Z-X representation.
  function rotateBasis(R, w, dt, out) {
    const speed = Math.hypot(w.x, w.y, w.z);
    const k = speed ? 1 / speed : 0;
    const x = w.x * k,
      y = w.y * k,
      z = w.z * k;
    const s = Math.sin(speed * dt),
      c = Math.cos(speed * dt),
      d = 1 - c;
    for (let j = 0; j < 3; j++) {
      const a = R[j],
        b = R[j + 3],
        e = R[j + 6],
        dot = d * (a * x + b * y + e * z);
      out[j] = a * c + dot * x + s * (b * z - e * y);
      out[j + 3] = b * c + dot * y + s * (e * x - a * z);
      out[j + 6] = e * c + dot * z + s * (a * y - b * x);
    }
  }
  function advance(b, dt) {
    limitSpin(b);
    const m = b.body,
      R = m.R,
      L = momentum(b, m.L),
      w = m.tmp;
    world(b, m.center, m.anchor);
    point(w, b.pitchRate, b.yawRate, b.bankRate);
    rotateBasis(R, w, dt * 0.5, m.mid);
    unrotate(m.mid, L.x, L.y, L.z, w);
    product(m.invI, w.x, w.y, w.z, w);
    rotateBasis(R, w, dt * spinScale(m, w.x, w.y, w.z), R);
    // After a roll, two Y-Z-X representations describe the same basis.
    // Once upright, keep yaw on the bow side so a completed roll cannot
    // reverse thrust. The basis, angular momentum and spin are unchanged.
    const sign = R[4] <= 0 && Math.cos(b.yaw) * R[0] - Math.sin(b.yaw) * R[2] < 0 ? -1 : 1;
    b.bank += deltaAngle(b.bank, Math.atan2(R[1], sign * Math.hypot(R[0], R[2])));
    b.yaw += deltaAngle(b.yaw, Math.atan2(-sign * R[2], sign * R[0]));
    b.trim += deltaAngle(b.trim, Math.atan2(-sign * R[7], sign * R[4]));
    m.frameYaw = b.yaw;
    m.frameBank = b.bank;
    m.frameTrim = b.trim;
    hold(b, m.anchor);
    rates(b, L);
  }

  // Each record is editable independently. Positions describe packaging
  // relative to the dry hull datum, not the mesh bounding-box centre.
  const layouts = SeaRace.mass.models.map(({ dry_mass_kg }, id) => {
    const family = Math.floor(id / 5),
      variant = id % 5;
    const trim = [0.02, 0.12, -0.09, 0.05, -0.04][variant] - family * 0.008;
    return {
      engine_mass_kg: Math.round(dry_mass_kg * (0.32 + variant * 0.009)),
      pump_mass_kg: 15 + family + variant,
      engine_mass_position: { x: 0, y: 0.105 + 0.006 * variant, z: 0.12 + trim },
      fuel_mass_position: { x: 0, y: 0.235, z: 0.52 + trim },
      pump_mass_position: { x: 0, y: 0.028, z: -1.17 - family * 0.013 },
      equipment_mass_position: { x: 0, y: 0.46 + family * 0.005, z: -0.22 },
      shellLength: 0.94 + family * 0.012,
      shellBeam: 0.94 + variant * 0.025,
    };
  });
  const dimensions = {
    shellHeight: 0.56,
    engine: [0.53, 0.43, 0.78],
    pump: [0.25, 0.22, 0.52],
    tank: [0.61, 0.33, 0.48],
    equipment: [0.48, 0.34, 0.73],
    rider: [0.49, 1.02, 0.54],
    tuckHeight: 0.31,
    tuckLength: 0.14,
  };
  const coordinate = (n, fallback) => (Number.isFinite(n) && Math.abs(n) <= 3 ? n : fallback);
  function component(name, mass, input, def, sx, sy, sz) {
    return {
      name,
      mass,
      x: coordinate(input?.x, def.x),
      y: coordinate(input?.y, def.y),
      z: coordinate(input?.z, def.z),
      sizex: sx,
      sizey: sy,
      sizez: sz,
    };
  }
  function setup(b, input) {
    const m = b.body,
      h = b.hull,
      d = layouts[b.vehicle];
    const dry = m.dry_mass_kg;
    const engine = Math.min(
      dry * 0.55,
      SeaRace.mass.valid(input.engine_mass_kg) ? input.engine_mass_kg : d.engine_mass_kg,
    );
    const pump = Math.min(
      dry * 0.16,
      SeaRace.mass.valid(input.pump_mass_kg) ? input.pump_mass_kg : d.pump_mass_kg,
    );
    const origin = m.center_of_mass_offset,
      def = SeaRace.mass.defaults.center_of_mass_offset;
    m.components = [
      component(
        "Корпус",
        dry - engine - pump,
        origin,
        def,
        h.beam * d.shellBeam,
        dimensions.shellHeight,
        h.length * d.shellLength,
      ),
      component(
        "Мотор",
        engine,
        input.engine_mass_position,
        d.engine_mass_position,
        ...dimensions.engine,
      ),
      component("Насос", pump, input.pump_mass_position, d.pump_mass_position, ...dimensions.pump),
      component(
        "Бак",
        m.fuel_mass_kg,
        input.fuel_mass_position,
        d.fuel_mass_position,
        ...dimensions.tank,
      ),
      component(
        "Оснастка",
        m.equipment_mass_kg,
        input.equipment_mass_position,
        d.equipment_mass_position,
        ...dimensions.equipment,
      ),
      component("Пилот", 0, m.seat, SeaRace.mass.defaults.rider_mass_position, ...dimensions.rider),
    ];
    m.engine_mass_position = m.components[1];
    m.pump_mass_position = m.components[2];
    m.fuel_mass_position = m.components[3];
    m.equipment_mass_position = m.components[4];
    m.rider_mass_position = m.components[5];
    point(m.seat, m.rider_mass_position.x, m.rider_mass_position.y, m.rider_mass_position.z);
    m.current_center_of_mass = m.center;
    m.base_center_of_mass = vec();
    m.center_of_buoyancy = vec();
    m.R = new Float64Array(9);
    m.mid = new Float64Array(9);
    m.invI = {};
    m.L = vec();
    m.anchor = vec();
    m.tmp = vec();
    m.contact = vec();
    m.collision = vec();
    m.torque = vec();
    m.jetForce = vec();
    m.dragForce = vec();
    m.separated = { angular_momentum: vec() };
    m.rebuilds = 0;
    m.postureWork = 0;
    m.points = [vec(), vec(), vec(), vec()];
    m.lod = false;
    SeaRace.balanceControl.setup(b, input);
    cache(m);
    // Optional measured curb CG. Solve for the shell's first moment without
    // displacing the pump, tank or engine. Reject impossible shell locations.
    const target = input.base_center_of_mass ?? d.base_center_of_mass;
    if (target) {
      const shell = m.components[0];
      for (const axis of ["x", "y", "z"]) {
        const delta = target[axis] - m.base_center_of_mass[axis];
        const position = shell[axis] + (delta * m.craft_mass_kg) / shell.mass;
        const limit = axis === "x" ? h.beam / 2 : axis === "y" ? dimensions.shellHeight : h.length / 2;
        if (Number.isFinite(target[axis]) && Math.abs(position) <= limit) shell[axis] = position;
      }
      cache(m);
    }
  }
  // Aggregate constant first and second moments once per loadout.
  function cache(m) {
    let x = 0,
      y = 0,
      z = 0,
      xx = 0,
      yy = 0,
      zz = 0,
      xy = 0,
      xz = 0,
      yz = 0;
    for (let j = 0; j < 5; j++) {
      const p = m.components[j],
        w = p.mass;
      x += w * p.x;
      y += w * p.y;
      z += w * p.z;
      xx += w * (p.x * p.x + p.sizex ** 2 / 12);
      yy += w * (p.y * p.y + p.sizey ** 2 / 12);
      zz += w * (p.z * p.z + p.sizez ** 2 / 12);
      xy += w * p.x * p.y;
      xz += w * p.x * p.z;
      yz += w * p.y * p.z;
    }
    const a = point(
      m.base_center_of_mass,
      x / m.craft_mass_kg,
      y / m.craft_mass_kg,
      z / m.craft_mass_kg,
    );
    m.hullPitch = yy + zz - y * a.y - z * a.z;
    m.hullYaw = xx + zz - x * a.x - z * a.z;
    m.hullRoll = xx + yy - x * a.x - y * a.y;
    m.hullXY = x * a.y - xy;
    m.hullXZ = x * a.z - xz;
    m.hullYZ = y * a.z - yz;
    m.dirty = true;
  }
  function distribute(b, x, y, z, tuck = 0, internal = true) {
    const m = b.body,
      p = m.rider_mass_position,
      i = m.inertia_tensor,
      a = m.base_center_of_mass;
    if (!m.dirty && x === p.x && y === p.y && z === p.z && tuck === m.tuck && p.mass === m.payload)
      return;
    const moving = internal && m.rebuilds > 0 && p.mass === m.payload && Number.isFinite(b.hullY);
    let work = 0;
    if (moving) {
      axes(b);
      momentum(b, m.L);
      world(b, m.center, m.anchor);
      work = spinEnergy(b);
    }
    m.rebuilds++;
    m.tuck = tuck;
    m.dirty = false;
    point(p, x, y, z);
    p.mass = m.payload;
    p.sizey = dimensions.rider[1] - dimensions.tuckHeight * tuck;
    p.sizez = dimensions.rider[2] + dimensions.tuckLength * tuck;
    const dx = x - a.x,
      dy = y - a.y,
      dz = z - a.z,
      k = m.reduced,
      s = m.share;
    const c = point(m.center, a.x + dx * s, a.y + dy * s, a.z + dz * s);
    m.center_of_mass_height = c.y;
    m.center_of_mass_forward_offset = c.z;
    m.center_of_mass_lateral_offset = c.x;
    m.mass_distribution_front = clamp(0.5 + c.z / (2 * m.arm));
    m.mass_distribution_rear = 1 - m.mass_distribution_front;
    i.pitch = m.pitch_inertia =
      m.hullPitch + k * (dy * dy + dz * dz) + (p.mass * (p.sizey ** 2 + p.sizez ** 2)) / 12;
    i.yaw = m.yaw_inertia =
      m.hullYaw + k * (dx * dx + dz * dz) + (p.mass * (p.sizex ** 2 + p.sizez ** 2)) / 12;
    i.roll = m.roll_inertia =
      m.hullRoll + k * (dx * dx + dy * dy) + (p.mass * (p.sizex ** 2 + p.sizey ** 2)) / 12;
    i.xy = m.hullXY - k * dx * dy;
    i.xz = m.hullXZ - k * dx * dz;
    i.yz = m.hullYZ - k * dy * dz;
    const q = m.invI;
    const D =
      i.pitch * i.yaw * i.roll +
      2 * i.xy * i.xz * i.yz -
      i.pitch * i.yz ** 2 -
      i.yaw * i.xz ** 2 -
      i.roll * i.xy ** 2;
    q.pitch = (i.yaw * i.roll - i.yz ** 2) / D;
    q.yaw = (i.pitch * i.roll - i.xz ** 2) / D;
    q.roll = (i.pitch * i.yaw - i.xy ** 2) / D;
    q.xy = (i.xz * i.yz - i.xy * i.roll) / D;
    q.xz = (i.xy * i.yz - i.xz * i.yaw) / D;
    q.yz = (i.xy * i.xz - i.pitch * i.yz) / D;
    if (moving) {
      rates(b, m.L);
      hold(b, m.anchor);
      m.postureWork += spinEnergy(b) - work;
    }
  }
  function fuel(b, value) {
    const m = b.body,
      p = m.rider_mass_position;
    if (!Number.isFinite(value) || value < 0 || value > m.fuelCapacity) return;
    if (b.engine) b.engine.fuelKg = value;
    if (value === m.fuel_mass_kg) return;
    const x = m.center.x,
      y = m.center.y,
      z = m.center.z;
    m.craft_mass_kg = m.dry_mass_kg + m.equipment_mass_kg + value;
    m.fuel_mass_kg = m.fuel_mass_position.mass = value;
    cache(m);
    SeaRace.mass.properties(m);
    // Departing mass carries the velocity of the fuel at its station.
    // The remaining rigid body retains its angular velocity and world pose.
    distribute(b, p.x, p.y, p.z, m.tuck, false);
    const dx = m.center.x - x,
      dy = m.center.y - y,
      dz = m.center.z - z;
    axes(b);
    const dv = rotate(
      m.R,
      b.yawRate * dz - b.bankRate * dy,
      b.bankRate * dx - b.pitchRate * dz,
      b.pitchRate * dy - b.yawRate * dx,
      m.tmp,
    );
    b.vx += dv.x;
    b.vz += dv.z;
    b.heave += dv.y;
    if (b.freeY != null) {
      b.jumpVelocity += dv.y;
      b.freeY = world(b, m.center, m.tmp).y;
    }
  }
  return {
    vec,
    point,
    axes,
    rotate,
    unrotate,
    world,
    local,
    product,
    momentum,
    rates,
    limitSpin,
    spinEnergy,
    impulse,
    advance,
    layouts,
    dimensions,
    setup,
    distribute,
    fuel,
  };
})();
