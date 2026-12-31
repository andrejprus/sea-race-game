"use strict";

// One attempt lasts from takeoff to first contact. The hull's signed angular
// integrals and the rider's actual grips are the only sources of progress.
SeaRace.tricks = (() => {
  const { TAU, clamp, deltaAngle } = SeaRace.math;
  const figures = {
    frontflip:   { name: "Frontflip", axis: "x", turns: 1, pace: 8.6, points: 250 },
    backflip:    { name: "Backflip", axis: "x", turns: -1, pace: 8.6, points: 250 },
    barrelRoll:  { name: "Barrel Roll", axis: "z", turns: 1, pace: 8.2, points: 200 },
    flatSpin180: { name: "Flat Spin 180°", axis: "y", turns: -.5, pace: 6, points: 150 },
    flatSpin360: { name: "Flat Spin 360°", axis: "y", turns: -1, pace: 8.4, points: 250 },
    flatSpin720: { name: "Flat Spin 720°", axis: "y", turns: -2, pace: 11.6, points: 500 },
    superman:    { name: "Superman", reach: 1.94, points: 150 },
    noHands:     { name: "No Hands", reach: 1.72, points: 125 },
    oneHand:     { name: "One Hand", reach: 1.55, points: 100 },
  };
  const keys = Object.keys(figures);
  const moment = { x: "pitch", y: "yaw", z: "roll" };
  const rate = { x: "pitchRate", y: "yawRate", z: "bankRate" };
  const damping = { x: "pitch_air_drag", y: "yaw_air_drag", z: "roll_air_drag" };
  const extension = .8, hold = .10;
  const returnTravel = 1.5;
  const smooth = t => t * t * (3 - 2 * t);
  const torque = m => Math.min(m.inertia_config.maximum_air_control_torque, m.trick_torque * m.air_control_strength);

  function launch(b) {
    if (b.id || b.skipCount || b.fallen) return;
    SeaRace.inertia.set(b.inertia.rotation, 0, 0, 0);
    b.stunt = {
      moves: [], active: [], turn: null, pose: null, blocked: null, held: new Set(),
      limit: 0, clean: false, collided: false,
      supports: { feet: 0, left: 0, right: 0 },
    };
  }

  // Use the slowest comfortable rotation that still leaves a landing window.
  // For a trapezoid at speed u, the motion takes A*u + D/u - v/a seconds.
  // Its lower root is the least feasible speed. A negative discriminant
  // means even a triangular profile cannot finish before contact.
  function turnPace(b, key, carried = 0) {
    const m = b.body, f = figures[key], a = f.axis;
    const config = m.inertia_config, cap = b.stunt.limit;
    const max = torque(m), accel = max / m.inertia_tensor[moment[a]];
    if (!accel || !cap || !config.spin_gain || !config.spin_braking_fraction) return 0;
    const dir = carried ? b.stunt.turn.dir : a !== "x" && b.steer < 0 ? -1 : 1;
    const sign = Math.sign(f.turns) * dir;
    const v = clamp(sign * b[rate[a]], -cap, cap);
    const angle = TAU * Math.abs(f.turns) - carried;
    const braking = Math.min(1, config.spin_braking_fraction);
    if (angle < Math.max(0, v) ** 2 / (2 * accel) - .08) return 0;
    // Let the first patch of the inclined hull touch down after the spin
    // has settled. The bow can reach the surface before the deck origin.
    const drop = Math.sqrt(b.jumpVelocity ** 2 + 2 * m.gravity * b.jump);
    const bow = Math.abs(Math.sin(b.trim)) * m.arm / Math.max(2, drop);
    const drag = .5 * m.air_density * m.air_drag_area * config.air_drag_coefficient *
      (b.speed ** 2 + b.jumpVelocity ** 2) * config.air_angular_damping;
    const settling = a === "y"
      ? .02 + Math.min(.13, drag * config.yaw_air_drag * cap / max)
      : a === "x" ? .19 : .16;
    const margin = settling + bow + config.angular_response_time * (carried ? .5 : 1.25);
    const time = m.flightTime - margin + v / accel;
    const A = (1 + 1 / braking) / (2 * accel);
    const D = Math.max(0, angle) + v * v / (2 * accel);
    const disc = time * time - 4 * A * D;
    if (time <= 0 || disc < 0) return 0;
    const needed = 2 * D / (time + Math.sqrt(disc));
    // At terminal spin the whole torque budget just balances air drag.
    // A light hull in Simulation can accelerate quickly but still never
    // sustain the required pitch rate for a flip.
    if (needed > cap || needed * drag * config[damping[a]] >= max) return 0;
    return Math.min(cap, Math.max(f.pace * b.stunt.throttle, needed * 1.05));
  }

  // Releasing and resuming the current pose is one move. Once the rider
  // has moved on, a credited pose cannot be added to this jump again.
  function previousPose(s, key) {
    return s.pose?.key !== key && s.moves.some(move => move.key === key);
  }

  function available(b, key, carried = 0) {
    if (figures[key].axis) return turnPace(b, key, carried) > 0;
    if (previousPose(b.stunt, key)) return false;
    const m = b.body, p = b.stunt.supports;
    const transfer = key === "superman" ? Math.max(p.left, p.right) : p.feet;
    const travel = figures[key].reach + (1 + transfer) * returnTravel;
    return m.flightTime >= m.anchor_return_time + travel / m.anchor_rate + hold + .025;
  }

  // The channels in the recording are eased extensions, not command flags.
  // Returning the other pair first keeps the rider attached on a fast swipe
  // between the feet and hands sectors, even in the middle of a rotation.
  function supports(b, dt) {
    const s = b.stunt, m = b.body, p = s.supports;
    const key = s.pose?.key;
    const requested = key && s.active.includes(key);
    const feet = key === "superman";
    const settle = returnTravel / m.anchor_rate;
    const room = clamp((m.flightTime - m.anchor_return_time) / settle);
    if (s.pose) s.pose.returning = !requested || room < 1;
    const release = requested ? dt * m.anchor_rate / figures[key].reach : 0;
    const close = dt / settle;
    const liftFeet = requested && feet && Math.max(p.left, p.right) <= .08;
    const liftHands = requested && !feet && p.feet <= .08;
    const advance = (value, lift) => value + clamp((lift ? room : 0) - value, -close, release);
    p.feet = advance(p.feet, liftFeet);
    p.left = advance(p.left, liftHands);
    p.right = advance(p.right, liftHands && key === "noHands");
    b.freeFeet = smooth(p.feet);
    b.freeLeft = smooth(p.left);
    b.freeRight = smooth(p.right);
  }

  function start(b, key, pace) {
    const s = b.stunt, f = figures[key];
    const move = { key, done: false, progress: 0 };
    if (f.axis) {
      move.pace = pace / s.throttle;
      move.dir = f.axis !== "x" && b.steer < 0 ? -1 : 1;
      b.inertia.rotation[f.axis] = 0;
      s.turn = move;
    } else {
      move.time = 0;
      s.pose = move;
    }
    s.moves.push(move);
    return move;
  }

  function selectTurn(b, key) {
    const s = b.stunt, turn = s.turn;
    if (turn && !turn.done) {
      if (turn.key === key) return turn;
      // Sliding through the spin sectors changes one target. Never pay
      // separately for the 180 and 360 passed en route to a 720.
      if (figures[key].axis === "y" && figures[turn.key].axis === "y") {
        const travelled = -turn.dir * b.inertia.rotation.y;
        const pace = turnPace(b, key, travelled);
        if (pace) {
          turn.pace = pace / s.throttle;
          turn.key = key;
        } else s.blocked = key;
        return turn;
      }
      return null;
    }
    const pace = turnPace(b, key);
    if (pace) return start(b, key, pace);
    s.blocked = key;
    return null;
  }

  function selectPose(b, key) {
    const s = b.stunt, pose = s.pose;
    if (pose?.key === key) return pose;
    if (!available(b, key)) {
      if (!previousPose(s, key)) s.blocked = key;
      return null;
    }
    // A thumb passes intermediate sectors on its way to the outer one.
    if (pose && !pose.done) {
      pose.key = key;
      pose.time = 0;
      return pose;
    }
    return start(b, key);
  }

  function control(b) {
    const s = b.stunt, m = b.body, k = b.inertia;
    const input = m.trick === "flatSpin" ? "flatSpin360" : m.trick;
    s.active.length = 0;
    s.blocked = null;
    s.collided ||= k.collisionAge <= b.airTime && b.airTime > 0;
    // Gas and brake adjust the desired speed. The solver still has to
    // provide every change in momentum, including a reversal or stop.
    s.throttle = (.78 + .22*b.engine.input) * (1 - .6*b.brake.request);
    const requested = m.inertia_config.spin_rate_limit * s.throttle;
    s.limit = Math.min(requested, m.maximum_angular_speed);
    let pivot, pose;
    const many = Array.isArray(input);
    for (const key of s.held)
      if (many ? !input.includes(key) && !(key === "flatSpin360" && input.includes("flatSpin"))
               : key !== input) s.held.delete(key);
    for (let j = 0; j < (many ? input.length : 1); j++) {
      const raw = many ? input[j] : input;
      const key = raw === "flatSpin" ? "flatSpin360" : raw;
      if (!Object.hasOwn(figures, key)) continue;
      if (!figures[key].axis) pose ??= key;
      else if (!s.held.has(key)) {
        if (!pivot || key === s.turn?.key ||
            (figures[key].axis === "y" && figures[pivot].axis === "y" &&
              Math.abs(figures[key].turns) > Math.abs(figures[pivot].turns))) pivot = key;
      }
    }
    // Finite rotations about different moving axes do not commute. Link
    // held turns as each settles, while a pose can overlap any rotation.
    let turn = pivot && selectTurn(b, pivot);
    // Keep braking an attained target while held. Dropping torque at the
    // tolerance boundary leaves enough residual spin to ruin a long jump.
    if (!turn && s.turn?.done && (s.held.has(s.turn.key) || b.airTime < s.turn.brakeUntil))
      turn = s.turn;
    if (turn) {
      const f = figures[turn.key];
      m.trickAxis[f.axis] = turn.dir * f.turns;
      k.target[f.axis] = TAU * m.trickAxis[f.axis];
      s.active.push(turn.key);
    }
    if (pose && selectPose(b, pose)) s.active.push(pose);
    return s.active;
  }

  function measure(b, dt) {
    const s = b.stunt, turn = s.turn, pose = s.pose;
    if (turn && !turn.done) {
      const f = figures[turn.key], angle = b.inertia.rotation[f.axis];
      const goal = turn.dir * f.turns * TAU;
      turn.progress = clamp(angle / goal);
      if (Math.abs(goal - angle) < .18 && Math.abs(b[rate[f.axis]]) < 1.65) {
        turn.done = true;
        turn.brakeUntil = b.airTime + .2;
        s.held.add(turn.key);
      }
    }
    if (pose && !pose.done) {
      const extent = pose.key === "superman" ? b.freeFeet :
        pose.key === "noHands" ? Math.min(b.freeLeft, b.freeRight) : Math.min(b.freeLeft, 1-b.freeRight);
      pose.time = extent >= extension && s.active.includes(pose.key) ? pose.time + dt : 0;
      const travel = figures[pose.key].reach / b.body.anchor_rate;
      pose.progress = clamp((Math.min(1, extent / extension) * travel + pose.time) / (travel + hold));
      pose.done = pose.time >= hold;
    }
  }

  // Read the approach BEFORE the water impulse alters velocity and spin.
  // A single half-turn deliberately lands stern first.
  function contact(b) {
    const s = b.stunt;
    if (!s?.moves.length) return;
    const water = b.body.points[b.body.entryIndex].water;
    const course = Math.atan2(b.vx - water.vx, b.vz - water.vz);
    const halves = s.moves.filter(move => move.key === "flatSpin180").length;
    s.clean = Math.abs(deltaAngle(course + halves * Math.PI, b.yaw)) < .48 &&
      Math.abs(b.entry.pitch) < .4 && Math.abs(b.entry.roll) < .32 &&
      Math.hypot(b.pitchRate, b.bankRate, b.yawRate) < 2.2 &&
      Math.max(b.freeFeet, b.freeLeft, b.freeRight) < .12;
  }

  function finish(b, race) {
    const s = b.stunt;
    b.stunt = null;
    if (!s?.moves.length) return;
    const count = s.moves.length;
    const complete = s.moves.every(move => move.done);
    const clean = complete && s.clean && !s.collided && !b.fallen && b.inertia.collisionAge > 0;
    const outcome = !complete ? "incomplete" : clean ? "clean" : "rough";
    const base = s.moves.reduce((sum, move) => sum + figures[move.key].points, 0);
    const points = clean ? Math.round(base * (1 + .5*(count-1))) : complete ? 0 : -100;
    const before = b.boost;
    b.boost = clamp(before + (clean ? Math.min(.24, .04*(count+1)) : complete ? 0 : -.08));
    race.events.push({
      type: "trick", outcome, points, boost: b.boost - before,
      tricks: s.moves.map(move => move.key),
    });
  }
  return { figures, keys, launch, available, torque, control, supports, measure, contact, finish };
})();
