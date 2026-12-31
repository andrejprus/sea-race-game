"use strict";

// The same constructed landmark is used by the race and the course selector.
// Its final placement can change when a bridge, branch or harbour needs room.
SeaRace.scenicView = (() => {
  const { clamp } = SeaRace.math;
  const shots = new WeakMap();

  function landmark(world, m, first, moving) {
    const { verts, count } = m.batch;
    let top = 0, left = Infinity, right = -Infinity;
    const include = (x, y, z) => {
      const along = (x - m.x) * m.c - (z - m.z) * m.s;
      left = Math.min(left, along);
      right = Math.max(right, along);
      top = Math.max(top, y - m.y);
    };
    for (let i = first * 10; i < count * 10; i += 10)
      include(verts[i], verts[i + 1], verts[i + 2]);
    // Ships, suspended cars and rotating wheels have independent local frames.
    for (let j = moving; j < world.parts.length; j++) {
      const part = world.parts[j], a = part.motion?.(0);
      if (!a) continue;
      const v = part.verts;
      for (let i = 0; i < part.count * 10; i += 10) {
        const x = v[i], y = v[i + 1], z = v[i + 2];
        include(a[0]*x + a[4]*y + a[8]*z + a[12],
          a[1]*x + a[5]*y + a[9]*z + a[13], a[2]*x + a[6]*y + a[10]*z + a[14]);
      }
    }
    if (!Number.isFinite(left)) return;
    const [x, y, z] = m.point((left + right) * .5, 0, 0);
    world.viewpoint = { x, y, z, yaw: m.yaw, height: top, width: right - left };
  }

  // Search actual navigable water on this route. Keep the whole camera move,
  // the hull, and the line of sight to the landmark clear of course furniture.
  function berth(track, site, markers) {
    const { length, width, waterWidth = width } = track;
    const nx = Math.sin(site.yaw), nz = Math.cos(site.yaw);
    const obstacles = [];
    const add = (p, r) => obstacles.push({ x: p.x, z: p.z, r });
    add(track.path(0), width + 4);
    for (const p of markers) add(p, p.sign ? 2.4 : 1.3);
    for (const p of track.ramps) if (!p.hidden) add(p, 8.5);
    for (const p of track.hazards?.fixed ?? []) add(p, (p.radius || 2.5) + 1);
    for (const p of track.hazards?.cargo ?? []) add(p, 3.2);
    const preferred = site.distance ?? clamp(Math.max(site.height * 2.56, site.width * 1.8) - 7, 39, 93);
    const along = track.reverse ? -.19 : .19;
    let best = Infinity, shot;
    for (let step = 0; step < length; step += 3) {
      const p = track.path(step);
      const dx = site.x - p.x, dz = site.z - p.z;
      if (dx * dx + dz * dz > 155 ** 2) continue;
      const side = dx * p.rx + dz * p.rz > 0 ? 1 : -1;
      for (const offset of [0, width - 7, width + 10, waterWidth - 8, 7 - width]) {
        if (offset > waterWidth - 5) continue;
        const lane = offset * side;
        const x = p.x + p.rx * lane, z = p.z + p.rz * lane;
        const d = Math.hypot(x - site.x, z - site.z);
        if (d < 26) continue;
        const ux = (x - site.x) / d, uz = (z - site.z) / d;
        const front = ux * nx + uz * nz;
        const angle = ux * nz - uz * nx;
        let cost = Math.abs(d - preferred) + 58 * (1 - front) + 13 * Math.abs(angle - along);
        if (cost >= best) continue;
        for (const prop of obstacles) {
          const a = prop.x - x, b = prop.z - z;
          const depth = a * ux + b * uz;
          if (depth < -d || depth > 12 + prop.r) continue;
          const gap = Math.abs(a * uz - b * ux) - prop.r;
          if (gap < 3.6 && depth > -5 - prop.r) cost += 160 + 15 * (3.6 - gap);
          else if (gap < 2.8 && prop.r > 2) cost += 28;
          else if (gap < 1.5) cost += 4;
          if (cost >= best) break;
        }
        if (cost < best) {
          best = cost;
          shot = { x, z, lane, progress: step, bearing: Math.atan2(ux, uz), distance: d };
        }
      }
    }
    return shot;
  }

  function camera(frame, scene) {
    const site = scene?.viewpoint;
    const { track, water, t, reduceMotion } = frame;
    if (!site || track.hydro) return;
    let shot = shots.get(site);
    if (!shot) {
      shot = berth(track, site, scene.markers);
      if (!shot) return;
      shots.set(site, shot);
    }

    // Work in the space the sheet leaves visible, including the shallow
    // horizontal strip above it on a phone. Keep headroom above the spire.
    const [side, bottom] = frame.shift ?? [0, 0];
    const visible = Math.max(.1, 1 - bottom);
    const aspect = Math.max(.44, frame.aspect * (1 - side) / visible);
    const span = Math.max(5.04, 5.18 / aspect);
    const depth = shot.distance + 7;
    const lens = clamp(Math.max((site.height - 1) / depth,
      site.width / (1.63 * aspect * depth)), .283, .56);
    const distance = span / (2 * lens);
    const arc = reduceMotion ? 0 : .098 * Math.sin(t * .185);
    const bearing = shot.bearing + .24 * lens * Math.min(aspect, 1.6) + arc;
    const { x, z, progress, lane } = shot;
    // The preview is a render pose only. Never move a simulation body or
    // change the start transform used by a race or camera calibration.
    const craft = { ...frame.racers[0], x, z, progress, lane, yaw: shot.bearing + 1.21 };
    frame.racers = [craft];
    const h = SeaRace.weather.pose(craft, t, water ?? frame.weather.wave).y;
    const ex = x + Math.sin(bearing) * distance, ez = z + Math.cos(bearing) * distance;
    const crest = water?.height?.(ex, ez, t) ?? h;
    const level = site.y + (h - site.y) * .84;
    const rise = Math.max(0, crest + .76 - level - 1.33);
    return {
      eye: [ex, level + 1.33 + rise, ez],
      aim: [x, level + .98 + .151 * span + rise * .49, z],
      roll: 0,
      fov: 2 * Math.atan(lens / visible),
    };
  }
  return { landmark, camera };
})();
