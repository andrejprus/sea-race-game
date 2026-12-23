"use strict";

// One attempt lasts from takeoff to first contact. The hull's signed angular
// integrals and the rider's actual grips are the only sources of progress.
SeaRace.tricks = (() => {
  const { TAU, clamp, deltaAngle } = SeaRace.math;
  const figures = {
    frontflip:   { name: "Frontflip", axis: "x", turns: 1, points: 250 },
    backflip:    { name: "Backflip", axis: "x", turns: -1, points: 250 },
    barrelRoll:  { name: "Barrel Roll", axis: "z", turns: 1, points: 200 },
    flatSpin180: { name: "Flat Spin 180°", axis: "y", turns: -.5, points: 150 },
    flatSpin360: { name: "Flat Spin 360°", axis: "y", turns: -1, points: 250 },
    flatSpin720: { name: "Flat Spin 720°", axis: "y", turns: -2, points: 500 },
    superman:    { name: "Superman", points: 150 },
    noHands:     { name: "No Hands", points: 125 },
    oneHand:     { name: "One Hand", points: 100 },
  };
  const keys = Object.keys(figures);
  const moment = { x: "pitch", y: "yaw", z: "roll" };
  const rate = { x: "pitchRate", y: "yawRate", z: "bankRate" };
  const extension = .8, hold = .085;
  const torque = m => Math.min(m.inertia_config.maximum_air_control_torque, m.trick_torque * m.air_control_strength);

  function launch(b) {
    if (b.id || b.skipCount || b.fallen) return;
    SeaRace.inertia.set(b.inertia.rotation, 0, 0, 0);
    b.stunt = {
      moves: [], active: [], turn: null, pose: null, blocked: null, held: new Set(),
      limit: 0, clean: false, collided: false,
    };
  }

  // Minimum time for a triangular/trapezoidal velocity profile, including
  // initial angular momentum. Reserve some clearance for the long bow.
  function duration(b, key, carried = 0) {
    const m = b.body, f = figures[key], a = f.axis;
    if (!a) return m.anchor_return_time + extension * (m.control_window + 1 / m.anchor_rate) + hold + .03;
    const accel = torque(m) / m.inertia_tensor[moment[a]], cap = b.stunt.limit;
    if (!accel || !cap || !m.inertia_config.spin_gain || !m.inertia_config.spin_braking_fraction)
      return Infinity;
    const dir = carried ? b.stunt.turn.dir : a !== "x" && b.steer < 0 ? -1 : 1;
    const sign = Math.sign(f.turns) * dir;
    const v = clamp(sign * b[rate[a]], -cap, cap);
    const angle = Math.max(0, TAU * Math.abs(f.turns) - carried);
    const peak = Math.min(cap, Math.sqrt(angle * accel + v*v/2));
    const cruise = Math.max(0, angle - (peak*peak - v*v/2) / accel);
    const margin = a === "x" ? .26 : a === "z" ? .18 : .065;
    return (2*peak - v) / accel + cruise / cap + margin;
  }

  function available(b, key, carried) {
    return b.body.flightTime >= duration(b, key, carried);
  }

  function start(b, key) {
    const s = b.stunt, f = figures[key];
    const move = { key, done: false, progress: 0 };
    if (f.axis) {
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
        if (available(b, key, travelled)) turn.key = key;
        else s.blocked = key;
        return turn;
      }
      return null;
    }
    if (available(b, key)) return start(b, key);
    s.blocked = key;
    return null;
  }

  function selectPose(b, key) {
    const s = b.stunt, pose = s.pose;
    if (pose?.key === key) return pose;
    if (s.moves.some(move => move.key === key)) return null;
    if (!available(b, key)) {
      s.blocked = key;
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
    const requested = m.inertia_config.spin_rate_limit * (.78 + .22*b.engine.input) * (1 - .6*b.brake.request);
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
      pose.progress = clamp((extent / b.body.anchor_rate + pose.time) / (extension / b.body.anchor_rate + hold));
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
  return { figures, keys, launch, available, torque, control, measure, contact, finish };
})();
