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
  const inertia = SeaRace.inertia;
  const { arcade } = SeaRace.mass;
  const { collide, drift } = SeaRace.contacts;
  const idle = Object.freeze({});
  const names = ["ВЫ", "Maverick", "Coral", "Storm", "Reef", "Tide"];
  const grid = [
    [-12, 0],
    [-1, -6.3],
    [-1.4, 3.9],
    [-5, -8.9],
    [-5.4, 8.3],
    [-6.6, -2.9],
  ];

  function spawn(track, id, vehicle, tuning) {
    const [progress, lane] = grid[id];
    const { x, z, yaw } = track.path(progress, lane);
    return {
      id,
      name: names[id],
      handPush: 0, footPush: 0, pushX: 0, pushY: 0, pushZ: 0,
      pushedAt: 0, shakenUntil: 0, pushSide: 0, recoil: 0,
      vehicle,
      // Use one stable layout for the player and opponents. Otherwise
      // the first wake, jump or landing changes it mid-race for each boat.
      pump: id ? undefined : tuning?.pump || 0,
      wavePlan: undefined, braidState: undefined,
      startYaw: yaw, startX: x, startZ: z, startY: undefined,
      waveEmitTime: undefined, waveEmitX: undefined, waveEmitZ: undefined,
      waveEmitCurrentX: undefined, waveEmitCurrentZ: undefined, wakeSpeed: undefined,
      launchY: undefined, apexY: undefined, landingSpeed: undefined, waveFlight: undefined,
      x,
      z,
      vx: 0,
      vz: 0,
      yaw,
      speed: 0,
      heave: 0, pitchRate: 0, bankRate: 0, deckVelocity: 0,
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
      hull: SeaRace.fleet.spec(vehicle, tuning),
      point: {},
      target: {},
      lap: 1,
      boosting: false,
      outside: false,
      returnAt: null,
      cut: 0,
      nextJump: 0,
      nextRecover: 0,
      nextDecision: 0,
      assistUntil: 0,
      // Seconds an opponent has spent going nowhere.
      stuck: 0,
      input: {},
      phase: id * 4.31 + track.index * 1.77,
      form: Math.sin(2.51 * id + 1.42 * track.index + 0.35 * id * track.index),
    };
  }

  // Opponents have a line preference and a different rhythm on each map.
  // They see the course ahead but apply the same throttle, grip, yaw and
  // boost rules as the player. A passing move costs them real steering time.
  function navigate(r, race, track, level, force) {
    if(race.route) SeaRace.routes.select(r,race,level,force);
    const v = r.speed;
    const target = SeaRace.routes.look(track,r,2+.48*v,0,r.target);
    const bend = SeaRace.routes.look(track,r,8+.92*v,0,r.point).curvature;
    const corner = unit(Math.max(Math.abs(target.curvature), Math.abs(bend)) * 35);
    const rhythm = Math.sin(r.progress * 0.032 + r.phase + race.time * 0.24);
    const pace = level.pace + 0.046 * r.form + 0.022 * rhythm - level.corner * corner ** 2;
    const sea=r.sea, c=r.corner, cfg=r.cornerConfig;
    const flow=sea.currentX*target.fx+sea.currentZ*target.fz;
    const cross=sea.currentX*target.rx+sea.currentZ*target.rz;
    // Predict sustainable speed from the same wet-rail pressure envelope.
    const m=r.body;
    const free=m.gravity*(cfg.pressure_rest+cfg.pressure_gain*r.hull.grip)*
      m.inertia_config.reference_mass*m.inverse;
    const available=c.available>0?Math.min(free,c.available*m.inverse):free;
    const margin=(.77+.2*level.passing+.03*r.form)*(.8+.2*m.stability)*
      (1-.15*r.skid)*(.9+.1*r.immersion)*(1-.24*c.capsizeRisk-.08*unit(c.oversteer))*
      (1-.08*unit(Math.abs(c.lateralG)/cfg.lean_load_g));
    const curvature=Math.max(Math.abs(target.curvature),Math.abs(bend));
    const safe=Math.sqrt(available*margin/Math.max(.001,curvature));
    let desiredSpeed=Math.max(4,Math.min(r.hull.top*pace,safe+flow));
    c.entryTarget=desiredSpeed;
    const error=(1-level.passing)*rhythm;
    const home = grid[r.id][1];
    const pack = unit((race.time - 2.4) * 0.8);
    let lane = home + pack * (rhythm * 1.5 + clamp(150*target.curvature-66*bend,-3,3) - cross*.42 + error - 0.25 * home);

    // Project the gap on the circuit, including across the lap line. Keep
    // the close-range avoidance response even at equal speeds.
    let blocked = false, passing = false;
    for (const other of race.racers) {
      if (other === r || other.finishTime !== null || other.jump > 1.5) continue;
      if(race.route&&r.edgeId!==other.edgeId&&Math.hypot(other.x-r.x,other.z-r.z)>19) continue;
      const delta = other.progress - r.progress;
      const gap = delta - Math.round(delta / track.length) * track.length;
      const side = r.lane - other.lane;
      const offset = Math.abs(side);
      if (gap < -1 || offset > 6) continue;
      const closing = clamp(v - other.speed, 0, 16);
      const predicted = gap - level.passLead * closing;
      if (predicted > 17) continue;
      // Check every boat before committing the boost. A second craft may
      // occupy the opening beside the one being overtaken.
      const clearance = (r.hull.beam + other.hull.beam) * 0.5 + 1.2;
      if (offset < clearance) {
        if (gap >= 0 && predicted < 12) blocked = true;
      } else if (gap <= 12 && closing > 0 && !other.fallen) passing = true;
      if (offset >= 4) continue;
      const direction = Math.sign(side) || (r.id < other.id ? -1 : 1);
      const urgency = unit((17 - predicted) / 10) * unit((4 - offset) * 0.5);
      lane += direction * 4.4 * urgency * level.passing;
    }

    if (r.wavePlan) {
      const plan = SeaRace.waveRace.navigate(r, track, lane, level.passing);
      lane += plan.offset;
      desiredSpeed *= 1 - plan.risk * level.passing * .28;
      c.entryTarget = desiredSpeed;
    }
    if(race.route) {
      const probe=SeaRace.routes.steer(r,race,lane,desiredSpeed,level);
      lane=probe.lane;
      c.entryTarget=desiredSpeed=probe.speed;
    } else lane = clamp(lane, -track.width * 0.76, track.width * 0.76);
    // A missed arch is revisited under power. Do not warp an opponent
    // through the flotilla via the player's manual rescue command.
    const returning=r.returnAt!=null;
    const gate=returning?(race.route?track.routePath(r.lapPath==="B"?"B":r.edgeId,r.returnAt-6,0,r.point):
      track.path(r.returnAt-6,0,r.point)):target;
    let desiredYaw=returning?Math.atan2(gate.x-r.x,gate.z-r.z):
      target.yaw-Math.atan2(lane-r.lane,7+.45*v)+error*.034;
    if(race.route&&!returning&&!r.waitForGate&&v<13&&race.sea.wave>1.15) {
      // A slow boat can travel obliquely to its bow for several seconds
      // in a swell. Steer into the measured set before leaving the marks,
      // easing the correction away once the boat is back on line.
      const here=track.routePath(r.edgeId,r.progress,0,r.point);
      const drift=here.rx*r.vx+here.rz*r.vz;
      const width=track.widthAt(r.progress,r.edgeId);
      const amount=unit((13-v)/4)*unit((Math.abs(r.lane)/width-.2)*2.8);
      const set=clamp(.65*cross+.8*drift,-4.5,4.5);
      if(r.lane*set>0&&Math.abs(r.lane)>.2*width)
        desiredYaw+=amount*clamp(Math.atan2(set,Math.max(4,v)),-.5,.5);
    }
    if (race.route && r.outside && !r.waitForGate && v < 12)
      desiredYaw = reentryHeading(r, race.solids, desiredYaw);
    const heading=angle(r.yaw-desiredYaw);
    const catchSlide=clamp(c.angle,-.7,.7)*r.drift*(1+level.passing*unit(c.oversteer));
    const rate=turnRate(r.flowSpeed,cfg);
    const response=clamp((heading*3.9+.32*r.yawRate+catchSlide)/rate,-1,1);
    // Invert the fine-control region without bypassing the actual servo.
    const steer=Math.sign(response)*Math.abs(response)**(1/cfg.modelExponent);
    const sprint = race.knockout?.sprint(race, r);
    const attack = passing && level.passReserve !== null;
    const reserve = sprint ? 0.22 : attack ? level.passReserve : level.pace > 0.9 ? 0.38 : 0.7;
    const boost =
      !blocked && !r.routeProbe?.saveBoost && (sprint || level.pace > 0.8) &&
      !returning && !(r.wavePlan?.risk>.32) && v<desiredSpeed+4 && corner < 0.46 &&
      v > 18 &&
      Math.abs(steer) < 0.44 &&
      (r.engine.boostArmed || r.boost > reserve) &&
      (sprint || attack || r.form > -0.75);
    r.input.steer = steer;
    r.input.boost = boost;
    const throttle=returning?.46:boost?1:unit(pace**2+(desiredSpeed-v)*.23);
    r.input.throttle=approach(r.input.throttle || 0,throttle,throttle>r.input.throttle?8:16,.05);
    r.input.brake = boost ? 0 : unit((v - desiredSpeed - 3.5) * 0.15);
    if(r.waitForGate&&!returning) {
      // Coast without the normal race throttle floor. Hold a steady brake
      // through zero, so a stopped craft cannot arm reverse inadvertently.
      r.input.boost=false;
      r.input.brake=unit((v-desiredSpeed)*.36);
      r.input.throttle=unit((desiredSpeed-v)*.18);
      if(desiredSpeed<=.01) r.input.brake=Math.max(.08,r.input.brake);
    }
    r.input.recover = false;
    r.nextDecision = race.time + 0.05;
  }

  // After a collision a rider can end up on the landward side of a rock.
  // Aim along the nearer tangent until the line back to the course clears
  // the hull. A head-on approach favours the side the bow is already on.
  function reentryHeading(r, solids, desired) {
    let heading = desired, nearest = Infinity;
    for (const q of solids) {
      const dx = q.x - r.x, dz = q.z - r.z;
      const radius = q.radius + .5 * r.hull.beam + .85;
      const d2 = dx * dx + dz * dz;
      if (d2 >= nearest || d2 > (radius + 8) ** 2) continue;
      const centre = Math.atan2(dx, dz);
      const delta = angle(desired - centre);
      const margin = Math.asin(Math.min(1, radius / Math.sqrt(d2)));
      if (Math.abs(delta) >= margin) continue;
      const side = Math.abs(delta) < .3 ? angle(r.yaw - centre) : delta;
      nearest = d2;
      heading = centre + (side < 0 ? -margin : margin);
    }
    return heading;
  }

  // Recovery cancels momentum, never awards distance, and faces along the
  // current tangent. Fallen rivals use the same search for open water.
  function recover(r, race, track) {
    // Prefer the center. If the pack is crossing that point, choose a clear
    // berth on this same normal instead of materializing inside another hull.
    const limit = Math.min(r.progress, r.returnAt ?? Infinity, r.lastClear ?? Infinity);
    let p, lane, berth;
    // If a launch deck and the pack block the whole section, search upstream.
    // The full length of a tidal reach and the approach to a launch
    // platform can share the same section at high water.
    const searchLength=race.route?116:40;
    search: for (let back = 0; back <= searchLength; back += 4) {
      for (const candidate of [0, -3.4, 3.4, -6.8, 6.8, -10.2, 10.2]) {
        const route=r.edgeId==="B"||r.lapPath==="B"?"B":"M";
        const width=race.route?track.widthAt(limit-back,route):track.width;
        if (Math.abs(candidate) + r.hull.length*.5 >= width) continue;
        p = race.route ? track.routePath(route,limit-back,candidate) : track.path(limit-back, candidate);
        lane = candidate;
        if (SeaRace.impacts.clear(r, race, p)) {
          berth = limit - back;
          break search;
        }
      }
    }
    if (berth == null) return false;
    Object.assign(r, {
      progress: berth,
      hullStation: null,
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
      stuck: 0,
      nextRecover: race.time + 1,
    });
    if(race.route) SeaRace.routes.recover(r,race,berth);
    SeaRace.mass.mount(r, true);
    r.body.hitTime = 0;
    hydro.reset(r);
    if (!r.id) race.events.push({ type: "recover" });
    return true;
  }

  // Only a steering input can start the short correction window. Let go
  // gradually, and never carry a water steering command into a jump.
  function assistTurn(r, steer, time, track, level, jump) {
    const strength = (r.handling?.helmAssist??0) / 100;
    if (!strength || jump || r.jump || r.onRamp || r.reverse) {
      r.assistUntil = 0;
      return steer;
    }
    if (Math.abs(steer) > 0.05) r.assistUntil = time + level.assistTime;
    if (time >= r.assistUntil) return steer;
    const ahead = SeaRace.routes.look(track,r,.34*r.speed,0,r.point);
    const error = angle(r.yaw - ahead.yaw) - (r.lane / track.width) * 0.6;
    const help = strength * unit(r.speed / 12) * unit((r.assistUntil - time) * 4);
    return clamp(steer + help * clamp(error * arcade.assistGain, -arcade.assistLimit, arcade.assistLimit), -1, 1);
  }

  // An opponent cannot reverse or press the return button. One held against
  // a barrier returns to open water like a thrown rider.
  const stuckSpeed = 1, stuckTime = 5;

  function integrate(r, input, race, track, sea, dt, level) {
    r.startYaw = r.yaw;
    r.startX = r.x;
    r.startZ = r.z;
    r.startY = r.hullY;
    const holding = r.waitForGate && race.route?.entryOpen === false &&
      input.throttle === 0 && input.brake >= .08;
    r.stuck = r.id && !r.fallen && !holding && r.speed < stuckSpeed ? r.stuck + dt : 0;
    const rescue = (!r.id && input.recover && race.time >= r.nextRecover) || r.stuck >= stuckTime ||
      // The sum of fixed ticks can land a few ulps below the deadline.
      (r.fallen && race.time + 1e-8 >= r.remountAt);
    if (rescue && recover(r, race, track)) {
      r.inertia.reset = true;
      r.waveFlight = false;
      r.inertia.collisionAge = r.inertia.landingAge = Infinity;
      SeaRace.motion.reset(r, race.time + 3, sea.wave);
      r.startX = r.x;
      r.startZ = r.z;
      r.startY = r.hullY;
      r.startYaw = r.yaw;
      return;
    }
    const assisted = !r.id && level.assist && !r.fallen;
    if (r.fallen) input = idle;
    if(race.route) SeaRace.episodes?.control(r,race,dt);
    const brake = Number.isFinite(input.brake) ? unit(input.brake) : 0;
    const throttle = Number.isFinite(input.throttle) ? unit(input.throttle) : 0;
    const speed = r.speed;
    let steer = Number.isFinite(input.steer) ? clamp(input.steer,-1,1) : 0;
    if (assisted) steer = assistTurn(r, steer, race.time, track, level, input.jump);
    // A shoved rider briefly loses the clean line, then regains the helm.
    if (r.id && r.recoil) steer = clamp(steer * (1 - Math.abs(r.recoil)) - .83*r.recoil,-1,1);
    r.body.trick = input.trick;
    const canBoost = hydro.controls(r, throttle, brake, steer, dt, sea);
    r.impact *= Math.exp(-7 * dt);
    const p = r.body.inertia_config;
    if (r.skip) {
      r.skip = 0;
      if (!r.fallen && !r.onRamp && r.heave > 0) {
        r.jumpVelocity = r.heave;
        r.jump = 0.001;
        SeaRace.motion.launch(r, r.hullY);
      }
    }
    // A crest may release the entire keel. The existing ballistic solver
    // inherits the vertical velocity, with no button impulse or score bonus.
    const clearance = r.hullY - r.body.surface - r.body.keel;
    if (!r.jump && !r.onRamp && !r.fallen && r.body.wetPoints === 0 &&
        r.body.minimumGap > 0 && r.inertia.landingAge > p.landing_time &&
        (r.heave > p.wave_launch_speed || clearance > p.wave_launch_gap)) {
      r.jumpVelocity = r.heave;
      r.jump = Math.max(.001, clearance);
      r.skipCount = 0;
      r.waveFlight = true;
      // A fast rising face can catch the hull within this same tick.
      r.waveJump.x = r.x;
      r.waveJump.z = r.z;
      r.waveJump.height = r.jump;
      r.waveJump.distance = 0;
      if (!r.id) race.events.push({type:"waveLeave", impact:unit(r.heave / arcade.jumpLimit)});
      SeaRace.motion.launch(r, r.hullY);
    }
    if (input.jump && r.onRamp && !(r.clearance<=9)) r.kickUntil = race.time + arcade.kickWindow;
    if (input.jump && !(r.clearance<=9) && !r.onRamp && !r.jump && speed > arcade.launchThreshold && race.time >= r.nextJump) {
      r.skipCount = 0;
      // Only a requested hop supplies extra work. At a given approach
      // speed each load gets the same energy budget relative to the wave.
      const work = 0.5 * p.reference_mass * (arcade.jumpSpeed + speed * arcade.jumpGain) ** 2;
      const assist = Math.sqrt(2 * work * r.body.inverse);
      const wave = clamp(r.heave*p.launch_heave_gain, p.launch_heave_min, p.launch_heave_max);
      const impulse = r.body.total_mass_kg * Math.max(0, Math.min(arcade.jumpLimit, assist + wave) - r.heave);
      r.jumpVelocity = r.heave + impulse * r.body.inverse;
      r.jump = 0.001;
      SeaRace.motion.launch(r, r.hullY);
      r.nextJump = race.time + arcade.jumpDelay;
      if (!r.id) race.events.push({ type: "jump" });
    }

    const airborne = r.jump > 0;
    const wasArmed = r.engine.boostArmed;
    r.engine.boostRequest = canBoost && !!input.boost && throttle > .35;
    hydro.propel(r, sea, assisted, dt);
    if (r.boosting && !wasArmed && !r.id) race.events.push({ type: "boost" });
    SeaRace.speed.guard(r, race.time, "propulsion");
    r.x += r.vx * dt;
    r.z += r.vz * dt;
    if (airborne && SeaRace.motion.fly(r, race.time + 3, sea.wave, dt)) {
      SeaRace.tricks.contact(r);
      const contact = hydro.touchdown(r);
      inertia.landing(r, contact);
      SeaRace.waveRace.land(r, race, contact);
      SeaRace.propulsion.landing(r, contact);
      r.jump = r.jumpVelocity = 0;
      const ramp = SeaRace.ramps.land(r, race);
      if (!r.id && !r.waveFlight) race.events.push({ type: "land", impact: r.impact, contact, ...ramp });
      r.waveFlight = false;
    }
  }

  // Inside tight bends the 30 m strip can extend past the local radius
  // of curvature. A normal may not be unique there. Search only this bend
  // for the nearest stable foot instead of locking to an inverted normal.
  function nearestBend(track, r, origin) {
    let best = Infinity,
      at = origin;
    for (let j = -72; j <= 72; j += 3) {
      const p = track.path(origin + j, 0, r.point);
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
      const p = track.path(mid, 0, r.point);
      if ((r.x - p.x) * p.fx + (r.z - p.z) * p.fz > 0) low = mid;
      else high = mid;
    }
    return (low + high) * 0.5;
  }

  // The buoy line remains open between markers. At the far edge absorb just
  // the outgoing component over the remaining stopping distance. A boat
  // driving along the edge or already turning in keeps its momentum.
  function outsideWater(r, race, track, dt, p, excess) {
    if (!r.outside && !r.id) race.events.push({ type: "offcourse" });
    r.outside = true;
    const sign = Math.sign(r.lane);
    const outward = sign * (r.vx * p.rx + r.vz * p.rz);
    const gap = race.route?SeaRace.routes.waterLimit(track,r,Math.abs(r.lane)-excess)-Math.abs(r.lane):
      (track.runoff ?? 30)-excess;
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
    const line = track.sprint?track.finishDistance:r.lap * track.length;
    if (at >= line || r.cut > 16) {
      r.returnAt = at >= line ? line - 10 : prev - r.cut - 6;
      if (!r.id) race.events.push({ type: "missed", arch: at >= line });
    }
    return false;
  }

  // Newton projection onto the local normal. Using only the previous station
  // prevents a switch to an adjacent stretch of track or a free lap in reverse.
  function project(r, race, track, dt) {
    // When the rider is in the water the bare hull may coast dozens of
    // metres. Track that hull on the local normal from its previous pose.
    // The race, checkpoints and recovery still use the last earned score.
    const earned = r.progress;
    if (r.fallen && r.hullStation != null) r.progress = r.hullStation;
    const prev = r.progress;
    let p;
    if(race.route) p=SeaRace.routes.projection(r,race);
    else {
      let d = prev;
      p = track.path(d, 0, r.point);
      for (let i = 0; i < 2; ++i) {
        const dx = r.x - p.x,
          dz = r.z - p.z;
        const lane = dx * p.rx + dz * p.rz;
        const scale = Math.max(0.4, 1 - p.curvature * lane);
        d += (dx * p.fx + dz * p.fz) / scale;
        d = clamp(d, prev - 3, prev + 3);
        p = track.path(d, 0, r.point);
      }
      // Inside a hairpin two different normals can reach the same patch
      // of water. Resolve the nearer one before the braking zone, so the
      // stop follows the visible outer envelope of the navigable channel.
      const lateral = (r.x - p.x) * p.rx + (r.z - p.z) * p.rz;
      const bend = p.curvature * lateral;
      if (
        Math.abs((r.x - p.x) * p.fx + (r.z - p.z) * p.fz) > 0.008 ||
        bend >= 0.92 ||
        (bend > 0.3 && Math.abs(lateral) > track.waterWidth - 10)
      ) {
        d = nearestBend(track, r, prev);
        p = track.path(d, 0, r.point);
      }
      r.progress = d;
      r.lane = (r.x - p.x) * p.rx + (r.z - p.z) * p.rz;
    }
    const width=race.route?track.widthAt(r.progress,r.edgeId):track.width;
    const excess = Math.abs(r.lane) - width;
    if (excess > 0) outsideWater(r, race, track, dt, p, excess);
    else if (excess < -0.25) r.outside = false;

    // A riderless hull still drifts and collides but can't earn a gate,
    // a knockout advantage or a finish while the pilot is in the water.
    if (r.fallen) {
      r.hullStation = r.progress;
      r.progress = Math.min(earned, r.hullStation);
      return;
    }
    r.hullStation = null;
    if(race.route) {
      if(!SeaRace.routes.checkpoint(r,race,prev,dt,width)) return;
      if(r.returnAt==null && excess<-.55 && !r.onRamp && !r.jump && !r.inHazard) r.lastClear=r.progress;
      r.minMargin=Math.min(r.minMargin,width-Math.abs(r.lane)-r.hull.beam*.5);
    }
    if (!judge(r, race, track, prev, p, dt, excess)) return;
    if(race.route) {
      const line=Math.min(r.lap*track.length,race.finishDistance);
      // The final group index also describes an approach to the line.
      // Award the lap only on the timed, legal forward crossing itself.
      if(r.progress>=line&&(prev>line||r.progress<=prev||
         r.lastGateTick!==race.route.tick||r.checkpoint!==race.route.gates.length-1)) return;
    }
    if (r.progress >= race.finishDistance) {
      const finish = race.finishDistance;
      const fraction = unit((finish - prev) / (r.progress - prev));
      r.finishTime = race.time - dt * (1 - fraction);
      r.progress = finish;
      const crossing = track.path(finish, r.lane);
      r.x = crossing.x;
      r.z = crossing.z;
    } else if (r.progress >= r.lap * track.length) {
      ++r.lap;
      if(race.route) SeaRace.routes.resetLap(r);
      if (!r.id) race.events.push({ type: "lap", lap: r.lap });
    }
  }

  function compare(a, b) {
    if (a.finishTime !== null && b.finishTime !== null)
      return a.finishTime - b.finishTime || a.id - b.id;
    if (a.finishTime !== null) return -1;
    if (b.finishTime !== null) return 1;
    return SeaRace.Knockout.ahead(a,b);
  }

  // The host owns the clock and feeds 1/120 s ticks; jump/recover are edges.
  // Finished riders stop participating. The result order freezes at the
  // player's crossing, including any rivals that crossed within the same tick.
  function createRace(
    track,
    { laps = 3, difficulty = track.difficulty, mode = "single", vehicle = 0, tuning, season = 1, period, gear, helmetFit, physics, riderMass, water } = {},
  ) {
    // Knockout races run for as long as 225 s. Give the field a tighter
    // cruising pace from the start, independent of the player's position.
    if(track.sprint) laps=1;
    const rules = SeaRace.difficulty.get(difficulty);
    const level = mode === "knockout" ? { ...rules, pace: rules.knockoutPace } : rules;
    const fleet = SeaRace.fleet;
    const racers = [spawn(track, 0, vehicle, tuning)];
    if (mode !== "trial") {
      for (let id = 1; id <= 5; ++id) {
        const model = fleet.opponent(id, track.index, mode, season, level.id, vehicle);
        racers.push(spawn(track, id, model));
      }
    }
    const options = { gear, helmetFit, ...physics };
    SeaRace.stability.configure(options);
    if (Number.isFinite(water?.water_gravity) && water.water_gravity>0)
      options.gravity = Math.min(100,water.water_gravity);
    if (Number.isFinite(water?.water_density) && water.water_density>0)
      options.water_density = Math.min(3000,water.water_density);
    if (riderMass != null) options.rider_mass_kg = riderMass;
    // The local wave field is common to the entire grid. Only environmental
    // overrides propagate to opponents, never the player's build or payload.
    const environment = {};
    if (options.gravity != null) environment.gravity = options.gravity;
    if (options.water_density != null) environment.water_density = options.water_density;
    for (const r of racers) {
      // One garage ID, one set of overrides across all solvers. Resolve
      // once per entrant so a player's setup never leaks to the grid.
      const setup = { ...SeaRace.mass.models[r.vehicle], ...(r.id ? environment : options) };
      SeaRace.mass.setup(r, track, setup);
      inertia.setup(r, setup);
      SeaRace.propulsion.setup(r, setup);
      SeaRace.speed.setup(r, setup);
      SeaRace.braking.setup(r, setup);
      SeaRace.cornering.setup(r, setup);
      SeaRace.immersion.setup(r, setup);
      hydro.reset(r);
      hydro.finalize(r);
    }
    const sea = {};
    const knockout = mode === "knockout" ? new SeaRace.Knockout(period) : null;
    const race = {
      contest: SeaRace.contest.create(mode,racers,track),
      knockout,
      track,
      sea,
      racers,
      buoys: SeaRace.buoys.create(track, racers[0].body.inertia_config),
      laps,
      finishDistance: knockout ? Infinity : track.sprint ? track.finishDistance : track.length * laps,
      time: 0,
      finished: false,
      events: [],
      order: () => (knockout ? knockout.order(racers) : racers.slice().sort(compare)),
      step(dt, input = idle, weather = idle) {
        race.events.length = 0;
        if (race.finished || !Number.isFinite(dt) || dt <= 0) return;
        race.time += dt;
        if(race.route) SeaRace.routes.tick(race,dt);
        SeaRace.waveRace.update(race,track,race.time+3,dt,weather);
        if(race.route)SeaRace.episodes.advance(race,dt);
        for (const r of racers) {
          if (r.finishTime !== null) continue;
          // A malformed velocity must never enter the first pressure sample.
          SeaRace.speed.guard(r, race.time, "input");
          if (r.hullY == null) SeaRace.motion.reset(r, race.time + 3 - dt, sea.wave);
          if (r.id) {
            // Choose before the AI decision. Separate thresholds prevent
            // chattering when two craft cruise at a nearly constant gap.
            const m = r.body;
            const range = race.water.config.wave_physics_lod_distance * (m.lod ? .85 : 1);
            const distance2 = (r.x - racers[0].x)**2 + (r.z - racers[0].z)**2;
            m.lod = distance2 > range*range && !SeaRace.motion.needsDetail(r);
          }
        }
        for (const r of racers) {
          if (r.id && !r.fallen && r.finishTime === null && race.time >= r.nextDecision) {
            navigate(r, race, track, level);
            SeaRace.braking.navigate(r, race, track, level.id);
          }
        }
        for (const r of racers) {
          if (r.finishTime === null) {
            const m = r.body;
            m.hitTime = Math.max(0, m.hitTime - dt);
            inertia.begin(r, dt);
            integrate(
              r,
              r.id ? r.input : input,
              race,
              track,
              r.sea,
              dt,
              level,
            );
          }
        }
        if (race.contest) SeaRace.contest.update(race,input);
        SeaRace.impacts.update(race, dt);
        SeaRace.buoys.update(race, dt);
        // All hulls and floats now have endpoints for this tick. A rider
        // must see the same path whether an opponent is processed first or last.
        for (const r of racers) {
          if (r.finishTime === null && r.fallen && r.body.separated.mass > 0)
            drift(r, race, r.sea.wave, dt, true);
        }
        for (const r of racers) {
          if (r.finishTime === null) SeaRace.buoys.check(r, race, dt);
        }
        for (let i = 0; i < racers.length - 1; ++i) {
          if (racers[i].finishTime !== null) continue;
          for (let j = i + 1; j < racers.length; ++j) {
            if (racers[j].finishTime === null) collide(racers[i], racers[j], race, dt);
          }
        }
        for (const r of racers) {
          if (r.finishTime === null) {
            SeaRace.impacts.check(r, race, dt);
            if (track.ramps) globalThis.SeaRace.ramps.contact(r, race, track, sea.wave, dt);
            SeaRace.motion.step(r, race.time + 3, sea.wave, dt);
            const capsized = SeaRace.stability.evaluate(r,dt);
            const thrown = r.inertia.landingAge === 0 && r.inertia.lastLanding.unsafe;
            if (!r.fallen && !r.jump && !r.onRamp && (capsized || thrown))
              SeaRace.contacts.fall(r, race);
            if (r.stunt && (!r.jump || r.fallen)) SeaRace.tricks.finish(r, race);
            // Rotating about the current CG shifts the deck origin. Judge
            // the gate and clamp the finish once the entire pose is final.
            project(r, race, track, dt);
            SeaRace.speed.guard(r, race.time, "contact");
            const local = r.sea;
            hydro.measure(r, dt, local);
            inertia.read(r, dt, local);
            SeaRace.immersion.state(r);
            SeaRace.speed.read(r, dt, local, race.time);
            SeaRace.braking.read(r, dt, local, race.time);
            SeaRace.cornering.read(r, dt, local, race.time);
          }
        }
        SeaRace.waveRace.emit(race);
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
    SeaRace.waveRace.setup(race, track, water);
    SeaRace.impacts.setup(race);
    if(track.plan) SeaRace.routes.setup(race);
    return race;
  }

  // The driving editor uses the actual steering and braking controllers.
  // Its line preference affects the target only, never position or scoring.
  globalThis.SeaRace.pilot = (race,r,preference) => {
    // Editors can request the first command before a countdown. Sample
    // at rest without consuming a tick or advancing any approaching wave.
    if(r.sea.currentX==null) SeaRace.waveRace.update(race,race.track,race.time+3,0,idle);
    const level=SeaRace.difficulty.get(race.track.difficulty);
    if(!r.fallen && race.time>=r.nextDecision) {
      navigate(r,race,race.track,level,preference);
      SeaRace.braking.navigate(r,race,race.track,level.id);
    }
    return r.input;
  };
  globalThis.SeaRace.createRace = createRace;
})();
