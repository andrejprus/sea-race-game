"use strict";

SeaRace.ramps = (() => {
  // The deck, waterline and trajectory are shared by physics, both renderers
  // and previews. Dimensions in metres, origin at the centre, bow along +Z.
  const length = 9.6,
    half = 3.35;
  const { clamp } = SeaRace.math;
  const height = (u) => -0.135 + 0.815 * u + 1.12 * u * u;
  const slope = (u) => Math.atan((0.815 + 2.24 * u) / length);
  function seaLevel(p, t, w) {
    const sample = SeaRace.weather.height;
    const dx = p.fx * 3.4,
      dz = p.fz * 3.4;
    return (
      0.122 +
      0.24 * sample(p.x, p.z, t, w) +
      0.23 * (sample(p.x - dx, p.z - dz, t, w) + sample(p.x + dx, p.z + dz, t, w))
    );
  }
  function position(track, target, index) {
    // Look for a sustainable runout in this sector. Score the entire
    // corridor a fast hull will need, not just curvature under the kicker.
    let choice = null,
      best = Infinity;
    for (let d = -52; d <= 52; d += 4) {
      if (index === 0 && d !== 0) continue;
      const distance = target + d;
      if (distance < 24 || track.length - distance < 79) continue;
      if ([0.135, 0.37, 0.617, 0.87].some((f) => Math.abs(f * track.length - distance) < 20)) continue;
      const turn = track.path(distance + 22).curvature;
      const inner = Math.abs(turn) < 0.002 ? ((track.index + index) % 2 ? 1 : -1) : Math.sign(turn);
      let lane = inner * Math.min(track.width * 0.39, 7.2);
      if (index === 0) {
        // Follow the actual tangent from the starting slot, in either
        // direction. The lane moves, the rider receives no steering input.
        const start = track.path(-12);
        const mid = track.path(distance);
        const ahead = (mid.x - start.x) * mid.fx + (mid.z - start.z) * mid.fz;
        const toCentre = ahead / Math.max(0.7, start.fx * mid.fx + start.fz * mid.fz);
        const cross =
          (start.x + start.fx * toCentre - mid.x) * mid.rx +
          (start.z + start.fz * toCentre - mid.z) * mid.rz;
        lane = clamp(cross, -1.45, 1.45);
      }
      const point = track.path(distance, lane);
      let risk = Math.abs(d) * 0.036;
      for (const s of [-7, 6, 16, 30, 44, 55]) {
        const land = track.path(distance + s);
        const x = point.x + s * point.fx - land.x;
        const z = point.z + s * point.fz - land.z;
        const spread = Math.abs(x * land.rx + z * land.rz);
        risk += Math.max(0, spread - track.width * 0.56) ** 2 + Math.abs(land.curvature) * 6;
      }
      if (risk < best) {
        best = risk;
        choice = { ...point, distance, lane, index };
      }
    }
    return choice;
  }
  function layout(track) {
    const first = 31 + (track.index % 5);
    return [first, track.length * 0.284, track.length * 0.726].map((target, i) =>
      position(track, target, i),
    );
  }

  function dismount(b) {
    b.deck = 0;
    b.deckPitch = 0;
    b.onRamp = null;
  }
  function detach(b, race, bump, edge) {
    const p = b.onRamp;
    const through = b.vx * p.fx + b.vz * p.fz;
    const angle = slope(1);
    // Convert motion along the deck to a ballistic world velocity.
    // The lateral component is unaffected by the incline.
    const up = edge ? 0 : Math.max(0.4, through * Math.sin(angle)) + (bump ? 1.05 : 0);
    const loss = edge ? 0 : through * (1 - Math.cos(angle));
    b.vx -= p.fx * loss;
    b.vz -= p.fz * loss;
    b.speed = Math.hypot(b.vx, b.vz);
    b.jump = Math.max(0.012, b.deck);
    b.jumpVelocity = up;
    globalThis.SeaRace.motion?.launch(b, b.launchY);
    b.nextJump = race.time + 1.36;
    b.takeoff = { x: b.x, z: b.z, time: race.time, ramp: p.index, launch: !edge && through > 6 };
    dismount(b);
    if (!b.id && b.takeoff.launch) race.events.push({ type: "jump", ramp: p.index });
  }

  function contact(b, race, track, wave, dt) {
    if (b.jump > 0 || b.finishTime !== null) return;
    for (const p of track.ramps) {
      const dx = b.x - p.x,
        dz = b.z - p.z;
      const along = dx * p.fx + dz * p.fz;
      const cross = dx * p.rx + dz * p.rz;
      const u = along / length + 0.5;
      const speed = b.vx * p.fx + b.vz * p.fz;
      if (!b.onRamp) {
        if (
          u < 0 ||
          u > 0.124 ||
          Math.abs(cross) > half - 0.14 ||
          speed < 0.6 ||
          speed < b.speed * 0.68
        )
          continue;
        b.onRamp = p;
      }
      if (b.onRamp !== p) continue;
      if (u < 0) {
        dismount(b);
        return;
      }
      if (Math.abs(cross) > half - 0.02) {
        detach(b, race, false, true);
        return;
      }
      const t = race.time + 3;
      const motion = SeaRace.weather.waterline(b, t, wave);
      const load = clamp(u * 4.3);
      const deck = seaLevel(p, t, wave) + height(clamp(u)) + 0.229;
      b.deck = Math.max(0, deck - motion.surface - 0.015 - 0.078 * clamp(b.speed / 33)) * load;
      b.deckPitch = -slope(clamp(u)) * load;
      b.launchY = motion.surface + motion.lift + b.deck;
      // Preserve the fraction of a tick after crossing the end of the ramp.
      if (u > 1) b.launchY += (u - 1) * length * Math.tan(slope(1));
      if (u >= 1) {
        detach(b, race, b.kickUntil >= race.time, false);
        return;
      }
      const drag = (SeaRace.hydro.g * Math.sin(slope(u)) + 0.58 * Math.sign(speed)) * dt;
      b.vx -= drag * p.fx;
      b.vz -= drag * p.fz;
      // Let the ski roll back down a ramp after the throttle is released.
      if (speed < 0.42 && b.speed < 1.6) {
        const back = Math.max(-1.6, speed - 4 * dt);
        b.vx = p.fx * back;
        b.vz = p.fz * back;
      }
      return;
    }
  }
  function land(b, race) {
    if (!b.takeoff) return null;
    const { x, z, time, ramp, launch } = b.takeoff;
    b.takeoff = null;
    if (!launch) return null;
    const distance = Math.hypot(b.x - x, b.z - z);
    return { ramp, air: race.time - time, distance };
  }

  return { layout, length, half, height, slope, seaLevel, contact, land, dismount };
})();
