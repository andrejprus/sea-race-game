// Fixed-step race simulation. All positions, velocities and impulses are world
// coordinates. The spline measures progress and describes the channel.
(() => {
  "use strict";

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const unit = (x) => clamp(x, 0, 1);
  const approach = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
  const angle = (x) => Math.atan2(Math.sin(x), Math.cos(x));

  const hydro = globalThis.SeaRace.hydro;
  const { turnRate } = hydro;
  const hulls = [
    { top: 30, thrust: 13.8, grip: 5.2, power: 138, mass: 408, length: 3.515, beam: 1.33, extra: 9.5 },
    {
      top: 28.5,
      thrust: 16.4,
      grip: 6.4,
      power: 142,
      mass: 377,
      length: 3.333,
      beam: 1.386,
      extra: 9.5,
    },
    {
      top: 32.5,
      thrust: 12.2,
      grip: 4.25,
      power: 146,
      mass: 444,
      length: 3.67,
      beam: 1.262,
      extra: 9.5,
    },
  ];
  const levels = {
    rookie: { pace: 0.69, corner: 0.19, passing: 0.5 },
    sport: { pace: 0.87, corner: 0.15, passing: 0.8 },
    pro: { pace: 0.986, corner: 0.1, passing: 1 },
  };
  const names = ["ВЫ", "Maverick", "Coral", "Storm", "Reef", "Tide"];
  const grid = [
    [-12, 0],
    [-1, -6.3],
    [-1.4, 3.9],
    [-5, -8.9],
    [-5.4, 8.3],
    [-6.6, -2.9],
  ];

  function spawn(track, id, vehicle) {
    const [progress, lane] = grid[id];
    const { x, z, yaw } = track.path(progress, lane);
    return {
      id,
      name: names[id],
      vehicle,
      x,
      z,
      vx: 0,
      vz: 0,
      yaw,
      speed: 0,
      progress,
      lane,
      lean: 0,
      steer: 0,
      slip: 0,
      drift: 0,
      deck: 0,
      deckPitch: 0,
      onRamp: null,
      takeoff: null,
      kickUntil: -1,
      jump: 0,
      jumpVelocity: 0,
      impact: 0,
      boost: 1,
      turbo: 0,
      finishTime: null,
      hull: hulls[vehicle % 3],
      lap: 1,
      boosting: false,
      outside: false,
      returnAt: null,
      cut: 0,
      nextJump: 0,
      nextRecover: 0,
      nextContact: 0,
      nextDecision: 0,
      assistUntil: 0,
      input: {},
      phase: id * 4.31 + track.index * 1.77,
      form: Math.sin(2.51 * id + 1.42 * track.index + 0.35 * id * track.index),
    };
  }

  // Opponents have a line preference and a different rhythm on each map.
  // They see the course ahead but apply the same throttle, grip, yaw and
  // boost rules as the player. A passing move costs them real steering time.
  function navigate(r, race, track, level) {
    const v = r.speed;
    const target = track.path(r.progress + 2 + 0.48 * v);
    const bend = track.path(r.progress + 8 + 0.92 * v).curvature;
    const corner = unit(Math.max(Math.abs(target.curvature), Math.abs(bend)) * 35);
    const rhythm = Math.sin(r.progress * 0.032 + r.phase + race.time * 0.24);
    const pace = level.pace + 0.046 * r.form + 0.022 * rhythm - level.corner * corner ** 2;
    const desiredSpeed = r.hull.top * pace;
    const home = grid[r.id][1];
    const pack = unit((race.time - 2.4) * 0.8);
    let lane = home + pack * (rhythm * 1.5 + clamp(125 * bend, -3, 3) - 0.25 * home);

    for (const other of race.racers) {
      if (other === r || other.finishTime !== null || other.jump > 1.5) continue;
      const delta = other.progress - r.progress;
      const gap = delta - Math.round(delta / track.length) * track.length;
      const side = r.lane - other.lane;
      if (gap < -1 || gap > 17 || Math.abs(side) > 4) continue;
      const direction = Math.sign(side) || (r.id < other.id ? -1 : 1);
      const urgency = unit((17 - gap) / 10) * unit((4 - Math.abs(side)) * 0.5);
      lane += direction * 4.4 * urgency * level.passing;
    }

    lane = clamp(lane, -track.width * 0.76, track.width * 0.76);
    const desiredYaw = target.yaw - Math.atan2(lane - r.lane, 7 + 0.45 * v);
    const steer = clamp((angle(r.yaw - desiredYaw) * 3.9) / turnRate(v), -1, 1);
    const sprint = race.knockout?.sprint(race, r);
    const boost =
      (sprint || level.pace > 0.8) &&
      corner < 0.46 &&
      v > 18 &&
      Math.abs(steer) < 0.44 &&
      (r.boosting || r.boost > (sprint ? 0.22 : level.pace > 0.9 ? 0.38 : 0.7)) &&
      (sprint || r.form > -0.75);
    r.input = {
      steer,
      boost,
      throttle: boost ? 1 : unit(pace ** 2 + (desiredSpeed - v) * 0.23),
      brake: boost ? 0 : unit((v - desiredSpeed - 3.5) * 0.15),
      recover: r.returnAt != null || (r.outside && v < 3),
    };
    r.nextDecision = race.time + 0.05;
  }

  // Recovery cancels momentum, never awards distance, and faces along the
  // current tangent. Manual steering can also turn a stopped ski in place.
  function recover(r, race, track) {
    // Prefer the center. If the pack is crossing that point, choose a clear
    // berth on this same normal instead of materializing inside another hull.
    if (r.returnAt != null) r.progress = Math.min(r.progress, r.returnAt);
    let p, lane;
    for (const candidate of [0, -3.4, 3.4, -6.8, 6.8, -10.2, 10.2]) {
      p = track.path(r.progress, candidate);
      lane = candidate;
      const occupied = race.racers.some(
        (other) =>
          other !== r && other.finishTime === null && Math.hypot(other.x - p.x, other.z - p.z) < 3.3,
      );
      if (!occupied) break;
    }
    Object.assign(r, {
      x: p.x,
      z: p.z,
      yaw: r.yaw + angle(p.yaw - r.yaw),
      lane,
      vx: 0,
      vz: 0,
      speed: 0,
      lean: 0,
      steer: 0,
      slip: 0,
      drift: 0,
      deck: 0,
      deckPitch: 0,
      onRamp: null,
      takeoff: null,
      kickUntil: -1,
      jump: 0,
      jumpVelocity: 0,
      impact: 0,
      turbo: 0,
      boosting: false,
      outside: false,
      returnAt: null,
      cut: 0,
      assistUntil: 0,
      nextRecover: race.time + 1,
    });
    hydro.reset(r);
    if (!r.id) race.events.push({ type: "recover" });
  }

  function integrate(r, input, race, track, sea, dt, assisted) {
    if (input.recover && race.time >= r.nextRecover) {
      recover(r, race, track);
      globalThis.SeaRace.motion?.reset(r, race.time + 3, sea.wave);
      return;
    }
    const brake = unit(input.brake || 0);
    const throttle = unit(input.throttle || 0) * (1 - brake);
    const speed = r.speed;
    const plane = unit(speed / 12);
    let steer = clamp(input.steer || 0, -1, 1);

    // Rookie assistance can soften an overcorrection during or immediately
    // after a turn, but holding the throttle alone cannot pilot the boat.
    if (assisted && Math.abs(steer) > 0.05) r.assistUntil = race.time + 0.55;
    if (assisted && race.time < r.assistUntil) {
      const ahead = track.path(r.progress + 0.34 * speed);
      const error = angle(r.yaw - ahead.yaw) - (r.lane / track.width) * 0.6;
      const help = plane * unit((r.assistUntil - race.time) * 4);
      steer = clamp(steer + help * clamp(error * 0.68, -0.25, 0.25), -1, 1);
    }
    hydro.controls(r, throttle, brake, steer, dt);
    r.impact *= Math.exp(-7 * dt);
    if (input.jump && r.onRamp) r.kickUntil = race.time + 0.32;
    if (input.jump && !r.onRamp && !r.jump && speed > 5 && race.time >= r.nextJump) {
      r.jumpVelocity = Math.min(7.5, 3.85 + speed * 0.081 + clamp((r.heave || 0) * 0.32, -0.7, 1.25));
      r.jump = 0.001;
      globalThis.SeaRace.motion?.launch(r, r.hullY);
      r.nextJump = race.time + 1.65;
      if (!r.id) race.events.push({ type: "jump" });
    }

    const airborne = r.jump > 0;
    const boost =
      !!input.boost && !airborne && !r.onRamp && throttle > 0.35 && r.boost > (r.boosting ? 0 : 0.22);
    if (boost && !r.boosting && !r.id) race.events.push({ type: "boost" });
    r.boosting = boost;
    r.turbo = approach(r.turbo, boost ? 1 : 0, boost ? 10 : 6, dt);
    r.boost = unit(r.boost + dt * (boost ? -(r.hull.burn ?? 0.37) : 0.027 + 0.24 * r.drift));

    hydro.propel(r, sea, assisted, dt);
    r.x += r.vx * dt;
    r.z += r.vz * dt;
    if (airborne) {
      const dynamics = globalThis.SeaRace.motion;
      let landed;
      if (dynamics) {
        landed = dynamics.fly(r, race.time + 3, sea.wave, dt);
      } else {
        // Standalone flat-water physics for consumers without a wave field.
        r.jump += dt * (r.jumpVelocity - 0.5 * hydro.g * dt);
        r.jumpVelocity -= hydro.g * dt;
        landed = r.jump <= 0;
      }
      if (landed) {
        const contact = hydro.touchdown(r);
        r.jump = r.jumpVelocity = 0;
        const ramp = globalThis.SeaRace.ramps?.land(r, race);
        if (!r.id) race.events.push({ type: "land", impact: r.impact, contact, ...ramp });
      }
    }
  }

  // Three overlapping circles per craft approximate the long hull. Resolve only
  // the deepest contact for each pair, including lapped boats at the seam.
  function collide(a, b, race) {
    if (
      Math.abs(a.x - b.x) > 3.6 ||
      Math.abs(a.z - b.z) > 3.6 ||
      Math.abs(a.jump + a.deck - b.jump - b.deck) > 1.35
    )
      return;
    const ax = Math.sin(a.yaw) * 0.88,
      az = Math.cos(a.yaw) * 0.88;
    const bx = Math.sin(b.yaw) * 0.88,
      bz = Math.cos(b.yaw) * 0.88;
    let armA = 0,
      armB = 0;
    let depth = 0,
      nx = 0,
      nz = 0;
    for (let i = -1; i <= 1; ++i) {
      for (let j = -1; j <= 1; ++j) {
        const dx = a.x - b.x + i * ax - j * bx;
        const dz = a.z - b.z + i * az - j * bz;
        const distance = Math.hypot(dx, dz);
        if (1.51 - distance <= depth) continue;
        depth = 1.51 - distance;
        nx = distance > 0 ? dx / distance : 1;
        nz = distance > 0 ? dz / distance : 0;
        armA = i * (az * nx - ax * nz);
        armB = j * (bz * nx - bx * nz);
      }
    }
    if (!depth) return;
    // Equal and opposite impulses, including angular leverage at an
    // off-centre strike. Positional correction is mass weighted too.
    const ma = 1 / a.hull.mass,
      mb = 1 / b.hull.mass;
    const ia = (12 * ma) / (a.hull.length ** 2 + a.hull.beam ** 2);
    const ib = (12 * mb) / (b.hull.length ** 2 + b.hull.beam ** 2);
    const closing = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz + b.yawRate * armB - a.yawRate * armA;
    const impulse = Math.max(0, (1.18 * closing) / (ma + mb + ia * armA ** 2 + ib * armB ** 2));
    const offset = depth / (ma + mb);
    a.x += nx * offset * ma;
    a.z += nz * offset * ma;
    b.x -= nx * offset * mb;
    b.z -= nz * offset * mb;
    a.vx += nx * impulse * ma;
    a.vz += nz * impulse * ma;
    b.vx -= nx * impulse * mb;
    b.vz -= nz * impulse * mb;
    a.yawRate = clamp(a.yawRate + impulse * armA * ia, -2.8, 2.8);
    b.yawRate = clamp(b.yawRate - impulse * armB * ib, -2.8, 2.8);
    a.kickRoll = clamp(a.kickRoll - impulse * ma * nx * 0.035, -0.25, 0.25);
    b.kickRoll = clamp(b.kickRoll + impulse * mb * nx * 0.035, -0.25, 0.25);
    if (!a.id) {
      if (race.time >= b.nextContact) race.events.push({ type: "collision", other: b.id });
      b.nextContact = race.time + 0.65;
    }
  }

  // Inside tight bends the 30 m strip can extend past the local radius
  // of curvature. A normal may not be unique there. Search only this bend
  // for the nearest stable foot instead of locking to an inverted normal.
  function nearestBend(track, r, origin) {
    let best = Infinity,
      at = origin;
    for (let j = -72; j <= 72; j += 3) {
      const p = track.path(origin + j);
      const dist = (p.x - r.x) ** 2 + (p.z - r.z) ** 2;
      if (dist < best) {
        best = dist;
        at = origin + j;
      }
    }
    let low = at - 3,
      high = at + 3;
    for (let i = 0; i < 13; i++) {
      const mid = (low + high) * 0.5;
      const p = track.path(mid);
      if ((r.x - p.x) * p.fx + (r.z - p.z) * p.fz > 0) low = mid;
      else high = mid;
    }
    return (low + high) * 0.5;
  }

  // The buoy line is a timing line only. At the far edge absorb just
  // the outgoing component over the remaining stopping distance. A boat
  // driving along the edge or already turning in keeps its momentum.
  function outsideWater(r, race, track, dt, p, excess) {
    if (!r.outside && !r.id) race.events.push({ type: "offcourse" });
    r.outside = true;
    const sign = Math.sign(r.lane);
    const outward = sign * (r.vx * p.rx + r.vz * p.rz);
    const gap = (track.runoff ?? 30) - excess;
    if (gap < 10 && outward > 0) {
      const stop = gap > 0 ? Math.min(outward, (outward * outward * dt) / (2 * gap)) : outward;
      r.vx -= sign * stop * p.rx;
      r.vz -= sign * stop * p.rz;
    }
    if (gap < 0) {
      r.lane += sign * gap;
      r.x = p.x + r.lane * p.rx;
      r.z = p.z + r.lane * p.rz;
    }
  }

  // Count an ordinary wide turn. A rider cannot earn a lap beside the
  // arch or skip a bend by passing its centre of curvature. Compare actual
  // travel with the shortest legal arc, allowing one buoy spacing of error.
  function judge(r, race, track, prev, p, dt, excess) {
    if (r.returnAt != null) {
      if (r.progress <= r.returnAt && excess <= 0) r.returnAt = null;
      else return false;
    }
    if (excess <= 0) {
      r.cut = 0;
      return true;
    }
    const at = r.progress;
    const shortest = (at - prev) * Math.max(0.4, 1 - Math.abs(p.curvature) * track.width);
    r.cut = Math.max(0, r.cut + shortest - Math.hypot(r.vx, r.vz) * dt);
    const line = r.lap * track.length;
    if (at >= line || r.cut > 16) {
      r.returnAt = at >= line ? line - 10 : prev - r.cut - 6;
      if (!r.id) race.events.push({ type: "missed", arch: at >= line });
    }
    return false;
  }

  // Newton projection onto the local normal. Using only the previous station
  // prevents a switch to an adjacent stretch of track or a free lap in reverse.
  function project(r, race, track, dt) {
    const prev = r.progress;
    let d = prev;
    let p = track.path(d);
    for (let i = 0; i < 2; ++i) {
      const dx = r.x - p.x,
        dz = r.z - p.z;
      const lane = dx * p.rx + dz * p.rz;
      const scale = Math.max(0.4, 1 - p.curvature * lane);
      d += (dx * p.fx + dz * p.fz) / scale;
      d = clamp(d, prev - 3, prev + 3);
      p = track.path(d);
    }
    if (
      Math.abs((r.x - p.x) * p.fx + (r.z - p.z) * p.fz) > 0.008 ||
      p.curvature * ((r.x - p.x) * p.rx + (r.z - p.z) * p.rz) >= 0.92
    ) {
      d = nearestBend(track, r, prev);
      p = track.path(d);
    }
    r.progress = d;
    r.lane = (r.x - p.x) * p.rx + (r.z - p.z) * p.rz;
    const excess = Math.abs(r.lane) - track.width;
    if (excess > 0) outsideWater(r, race, track, dt, p, excess);
    else if (excess < -0.25) r.outside = false;

    r.speed = Math.hypot(r.vx, r.vz);
    r.slip = -r.vx * Math.cos(r.yaw) + r.vz * Math.sin(r.yaw);
    const slide = unit((Math.abs(r.slip) - 1.65) / 7) * unit((r.speed - 7) / 10);
    r.drift = approach(r.drift, r.jump ? 0 : slide, 8, dt);

    if (!judge(r, race, track, prev, p, dt, excess)) return;
    if (!race.knockout && r.progress >= race.laps * track.length) {
      const finish = race.laps * track.length;
      const fraction = unit((finish - prev) / (r.progress - prev));
      r.finishTime = race.time - dt * (1 - fraction);
      r.progress = finish;
      const crossing = track.path(finish, r.lane);
      r.x = crossing.x;
      r.z = crossing.z;
    } else if (r.progress >= r.lap * track.length) {
      ++r.lap;
      if (!r.id) race.events.push({ type: "lap", lap: r.lap });
    }
  }

  function compare(a, b) {
    if (a.finishTime !== null && b.finishTime !== null)
      return a.finishTime - b.finishTime || a.id - b.id;
    if (a.finishTime !== null) return -1;
    if (b.finishTime !== null) return 1;
    return (b.returnAt ?? b.progress) - (a.returnAt ?? a.progress) || a.id - b.id;
  }

  // The host owns the clock and feeds 1/120 s ticks; jump/recover are edges.
  // Finished riders stop participating. The result order freezes at the
  // player's crossing, including any rivals that crossed within the same tick.
  function createRace(
    track,
    { laps = 3, difficulty = "sport", mode = "single", vehicle = 0, tuning, season = 1, period } = {},
  ) {
    // Knockout races run for as long as 225 s. Give the field a tighter
    // cruising pace from the start, independent of the player's position.
    const level =
      mode === "knockout" && difficulty !== "pro"
        ? { ...levels[difficulty], pace: difficulty === "rookie" ? 0.785 : 0.938 }
        : levels[difficulty];
    const racers = [spawn(track, 0, vehicle)];
    racers[0].pump = tuning?.pump || 0;
    const fleet = globalThis.SeaRace.fleet;
    if (fleet) racers[0].hull = fleet.spec(vehicle, tuning);
    if (mode !== "trial") {
      for (let id = 1; id <= 5; ++id) {
        const model = fleet?.opponent(id, track.index, mode, season, difficulty, vehicle) ?? 0;
        const rival = spawn(track, id, model);
        if (fleet) rival.hull = fleet.spec(model);
        racers.push(rival);
      }
    }
    for (const r of racers) hydro.reset(r);
    const knockout = mode === "knockout" ? new SeaRace.Knockout(period) : null;
    const race = {
      knockout,
      racers,
      laps,
      time: 0,
      finished: false,
      events: [],
      order: () => (knockout ? knockout.order(racers) : racers.slice().sort(compare)),
      step(dt, input = {}, weather = {}) {
        race.events.length = 0;
        if (race.finished || dt <= 0) return;
        race.time += dt;
        const sea = {
          wave: weather.wave ?? 0.75,
          windX: weather.windX || 0,
          windZ: weather.windZ || 0,
        };
        for (const r of racers) {
          if (r.id && r.finishTime === null && race.time >= r.nextDecision)
            navigate(r, race, track, level);
        }
        for (const r of racers) {
          if (r.finishTime === null) {
            if (r.hullY == null) globalThis.SeaRace.motion?.reset(r, race.time + 3 - dt, sea.wave);
            integrate(
              r,
              r.id ? r.input : input,
              race,
              track,
              sea,
              dt,
              !r.id && difficulty === "rookie",
            );
          }
        }
        for (let i = 0; i < racers.length - 1; ++i) {
          if (racers[i].finishTime !== null) continue;
          for (let j = i + 1; j < racers.length; ++j) {
            if (racers[j].finishTime === null) collide(racers[i], racers[j], race);
          }
        }
        for (const r of racers) {
          if (r.finishTime === null) {
            project(r, race, track, dt);
            if (track.ramps) globalThis.SeaRace.ramps.contact(r, race, track, sea.wave, dt);
            globalThis.SeaRace.motion?.step(r, race.time + 3, sea.wave, dt);
          }
        }
        if (knockout) return knockout.step(race);
        if (racers[0].finishTime !== null) {
          race.finished = true;
          race.time = racers[0].finishTime;
          race.events.push({
            type: "finish",
            time: race.time,
            place: race.order().indexOf(racers[0]) + 1,
          });
        }
      },
    };
    return race;
  }

  globalThis.SeaRace.createRace = createRace;
})();
