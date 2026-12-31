"use strict";

// Close racing. All timing lives in the fixed physics step. The sign of a
// reach is local +X (the rider's left), independent of the camera or lap.
SeaRace.contest = (() => {
  const B = SeaRace.balance;
  const { clamp } = SeaRace.math;
  const smooth = x => (x = clamp(x)) * x * (3 - 2 * x);
  const channels = ["handPush", "footPush", "pushX", "pushY", "pushZ", "recoil"];
  const palm = { limb: "hand", windup: .142, hold: .075, recover: .26, delay: .73, power: 168 };
  const boot = { limb: "foot", windup: .225, hold: .092, recover: .35, delay: 1.16, power: 238 };

  function create(mode, racers, track) {
    if (racers.length < 2 || track.hydro || !["career","single","knockout"].includes(mode)) return null;
    return { active: null, next: 0, cooldown: 0, hint: 0, target: -1, side: 0, near: false };
  }
  function riding(b) {
    return b && b.finishTime === null && !b.fallen && !b.jump && !b.onRamp &&
      !b.stunt && !b.inertia.reset && !b.outside && Math.abs(b.bank) < 1.05;
  }
  // Score in the player's moving frame. A pass has a brief window, so take
  // account of the approaching shoulder but never move either hull to meet it.
  function find(race, seconds) {
    const a = race.racers[0], state = race.contest;
    state.target = -1;
    state.side = 0;
    state.near = false;
    if (!riding(a)) return;
    let score = Infinity;
    const c = Math.cos(a.yaw), s = Math.sin(a.yaw);
    for (let i = 1; i < race.racers.length; i++) {
      const b = race.racers[i], dx = b.x - a.x, dz = b.z - a.z;
      if (dx*dx + dz*dz > 12 || !riding(b) || Math.abs(b.hullY-a.hullY) > .71 ||
          Math.cos(a.yaw-b.yaw) < .7) continue;
      const side = c*dx - s*dz, along = s*dx + c*dz;
      const dvx = b.vx-a.vx, dvz = b.vz-a.vz;
      const lateral = Math.abs(side + seconds*(c*dvx - s*dvz));
      const ahead = Math.abs(along + seconds*(s*dvx + c*dvz));
      if (Math.abs(side) < .75 || Math.abs(side) > 2.45 || Math.abs(along) > 2.2 ||
          lateral > 2.08 || ahead > 1.34) continue;
      const distance = Math.max(1.2,lateral) + .75 * ahead;
      if (distance >= score) continue;
      score = distance;
      state.target = i;
      state.side = Math.sign(side);
      state.near = lateral < 1.62 && ahead < .63;
    }
  }

  // Aim at the outboard upper arm or thigh of this particular rider. Account
  // for both hulls' heave, pitch, roll, steering and individual seat positions.
  function aim(a, b, strike, now) {
    const {side, move} = strike;
    const pose = SeaRace.riding.pose(b,now);
    const joint = pose[(move === boot ? 8 : 4) + (side === 1 ? 2 : 0)];
    const p = B.world(b, {
      x: joint[12] + .115*joint[4], y: joint[13] + .115*joint[5], z: joint[14] + .115*joint[6],
    }, strike.point);
    const local = B.local(a,p,strike.local);
    const x = side*local.x;
    if (x < .50 || x > 1.86 || Math.abs(local.z) > 1.65) return false;
    // The IK target is the wrist / ankle. Leave room for the glove or shoe.
    a.pushX = side * Math.max(.60,x - (move === boot ? .164 : .107));
    a.pushY = move === boot ? clamp(local.y+.04,.44,1.08) : clamp(local.y, .9, 1.49);
    a.pushZ = clamp(local.z,-.6,.41);
    return true;
  }
  function connect(a, b, strike, race) {
    const {side,move,local} = strike;
    const index = (move === boot ? 9 : 5) + (side === 1 ? 0 : 2);
    const tip = SeaRace.riding.pose(a,race.time+3)[index];
    const distance = Math.hypot(tip[12]-local.x,tip[13]-local.y,tip[14]-local.z);
    // Closed interval on the actual rendered limb. Even a locked target can
    // outrun the wind-up. A miss cannot turn into a hit on the other side.
    if (!(distance <= (move === boot ? .292 : .213))) return false;
    const nx = side*Math.cos(a.yaw), nz = -side*Math.sin(a.yaw);
    const impulse = move.power * (1 + .21 * a.turbo);
    const push = {x:strike.point.x, y:(a.hullY+b.hullY)*.5+.55, z:strike.point.z};
    // Equal and opposite impulses, including angular response at the point
    // where the rider's load transfers to the footwell. Do not write poses.
    for (const body of [a,b]) {
      const contact = B.local(body,push,body.body.collision);
      B.response(body,contact,nx,0,nz);
      B.apply(body,body === a ? -impulse : impulse,nx,0,nz);
    }
    const ejected = a.speed >= 6 && (move === boot || a.turbo > .5 || b.shakenUntil > race.time);
    if (ejected) {
      // The rider and empty hull keep their total linear momentum. The
      // existing fall, swim, collision and remount systems own the rest.
      SeaRace.contacts.fall(b,race);
      const f = b.body.separated;
      const kick = move === boot ? 3.25 : 2.7;
      const ratio = f.mass * b.body.inverse;
      f.vx += kick*nx;
      f.vz += kick*nz;
      f.heave += .77;
      b.vx -= kick*nx*ratio;
      b.vz -= kick*nz*ratio;
      b.heave -= .77*ratio;
      b.shakenUntil = 0;
    } else {
      b.pushSide = side;
      b.pushedAt = race.time;
      b.shakenUntil = race.time + 2.5;
    }
    b.impact = Math.max(b.impact,.47);
    a.impact = Math.max(a.impact,.13);
    race.events.push({type:"pushHit", limb:move.limb, side, target:b.id, ejected, impact:impulse/290});
    return true;
  }

  function cancel(a,state) {
    state.active = null;
    a.handPush = a.footPush = a.pushX = a.pushY = a.pushZ = 0;
  }
  function update(race,input) {
    const state = race.contest;
    if (!state) return;
    const {time:now, racers} = race, a = racers[0];
    for (let i=1;i<racers.length;i++) {
      const b = racers[i];
      if (!b.pushSide) continue;
      const t = now - b.pushedAt;
      if (t > .68 || !riding(b)) {
        b.pushSide = b.recoil = 0;
        if (!riding(b)) b.shakenUntil = 0;
      } else {
        b.recoil = b.pushSide * smooth(t/.108) * (1 - smooth((t-.108)/.572));
      }
    }
    if (!riding(a) || input.jump || input.recover) {
      cancel(a,state);
      state.side = 0;
      state.target = -1;
      state.near = false;
      return;
    }
    if (!state.active) {
      const move = input.footPush ? boot : palm;
      find(race,move.windup);
      if ((!input.handPush && !input.footPush) || now < state.next) return;
      if (state.target < 0) {
        if (now >= state.hint) {
          state.hint = now + .75;
          race.events.push({type:"pushFar"});
        }
        return;
      }
      state.cooldown = move.delay;
      state.next = now + move.delay;
      const {side,target} = state;
      state.active = { move, start:now, side, target, resolved:false, local:B.vec(), point:B.vec() };
      a.pushX = side;
      a.pushY = move === boot ? .75 : 1.2;
      a.pushZ = -.1;
      race.events.push({type:"pushStart", limb:move.limb, target, side});
    }
    const strike = state.active, {move,start,side,target} = strike;
    const b = racers[target], t = now - start;
    const back = (t-move.windup-move.hold)/move.recover;
    if (back >= 1) return cancel(a,state);
    const extent = smooth(t/move.windup) * (1-smooth(back));
    if (move === palm) a.handPush = side * extent;
    else a.footPush = side * extent;
    if (strike.resolved) return;
    let valid = false;
    if (riding(b) && Math.cos(a.yaw-b.yaw) > .65 && Math.abs(a.hullY-b.hullY)<.73) {
      B.axes(a);
      B.axes(b);
      valid = aim(a,b,strike,now+3);
    }
    if (t + 1e-8 < move.windup) return;
    if (valid && connect(a,b,strike,race)) strike.resolved = true;
    else if (t >= move.windup + move.hold) {
      strike.resolved = true;
      race.events.push({type:"pushMiss",limb:move.limb,side});
    }
  }
  return {create,update,channels};
})();
