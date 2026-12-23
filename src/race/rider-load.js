"use strict";

// Relative motion on the deck. Apply each contact to the rider's suspension
// once. The hull already received the impulse in the contact solver.
SeaRace.riderLoad = (() => {
  const { clamp } = SeaRace.math;
  const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t));

  function reset(m) {
    m.priorRider = null;
    m.legCompression = m.legRate = m.balanceLoss = 0;
    m.swayX = m.swayZ = m.swayRateX = m.swayRateZ = 0;
  }

  // Keep the controls and seat offsets from the start of this tick. Build
  // the extra skeleton only on ejection, never per racer on a normal tick.
  function remember(b, dt) {
    if (b.fallen || !b.body.payload) return;
    const p = b.body.priorRider ??= {};
    p.dt = dt;
    p.steer = b.steer;
    p.lean = b.lean;
    p.slip = b.slip;
    p.speed = b.speed;
    p.drift = b.drift;
    p.turbo = b.turbo;
    p.jump = b.jump;
    p.jumpVelocity = b.jumpVelocity;
    p.bucket = b.bucket;
    p.massSide = b.massSide;
    p.massRise = b.massRise;
    p.massForward = b.massForward;
    p.massTuck = b.massTuck;
    p.freeLeft = b.freeLeft;
    p.freeRight = b.freeRight;
    p.freeFeet = b.freeFeet;
  }

  function release(b, time) {
    const p = b.body.priorRider;
    const result = {
      left: 1 - b.freeLeft, right: 1 - b.freeRight, feet: 1 - b.freeFeet,
      lean: b.massSide / (b.body.rider_lean_side_limit || 1),
    };
    if (!(p?.dt > 0)) return result;
    const previous = { ...p, id: b.id, seat: b.body.seat };
    // The upper body is integrated after contact. Reconstruct the start
    // of its motion from the live springs, independently of display FPS.
    if (b.rise != null) {
      previous.rise = p.massRise;
      for (const key of SeaRace.riding.fields) {
        if (key !== "rise") previous[key] = b[key] - p.dt * b[key + "Rate"];
      }
    }
    result.previous = SeaRace.riding.pose(previous, time - p.dt);
    result.dt = p.dt;
    return result;
  }

  function collision(b, jx, jy, jz) {
    const m = b.body;
    if (b.fallen || !m.payload) return;
    // The pilot initially carries on in the old direction. Resolve the
    // full impulse in deck coordinates, including a blow to the bow/stern.
    const j = SeaRace.balance.unrotate(m.R, jx, jy, jz, m.tmp);
    const gain = m.inverse / m.shock_velocity;
    const severity = clamp(Math.hypot(j.x, j.z) * gain);
    m.balanceLoss = clamp(m.balanceLoss + severity * severity);
    const rate = m.rider_shock * 11;
    m.swayRateX = clamp(m.swayRateX - rate * j.x * gain, -rate, rate);
    m.swayRateZ = clamp(m.swayRateZ - rate * j.z * gain, -rate, rate);
  }

  function land(b, deltaV, alignment) {
    const m = b.body;
    if (b.fallen || deltaV <= 0) return;
    // Only the component normal to the platform closes the knee joint.
    const load = clamp(deltaV * alignment / m.rider_heave_scale);
    m.legRate = Math.min(3.2, m.legRate + 72 * m.rider_squat * load);
    m.balanceLoss = clamp(m.balanceLoss + load * m.landingRisk);
  }

  function step(b, dt, load) {
    const m = b.body, air = b.freeY != null;
    const { spring } = SeaRace.motion;
    // A fast roll with little remaining support can also break balance.
    // Keep an intentional roll in flight independent of the water response.
    const risk = air || b.onRamp ? 0 : b.corner.capsizeRisk;
    const loss = risk * clamp(1 - m.stability);
    m.balanceLoss += (loss - m.balanceLoss) * -Math.expm1(-dt * (loss > m.balanceLoss ? 9 : 3.6));
    if (m.balanceLoss < 1e-5) m.balanceLoss = 0;
    const counter = m.rider_lean_side_limit * Math.sin(b.bank) * loss;
    spring(m, "swayX", "swayRateX", counter, 11, .48, 65, dt);
    spring(m, "swayZ", "swayRateZ", 0, 11, .58, 65, dt);
    spring(m, "legCompression", "legRate", air ? 0 : m.rider_squat * load, 17, .74, 100, dt);
    if (m.legCompression < 0 || m.legCompression > .105) {
      m.legCompression = clamp(m.legCompression, 0, .105);
      m.legRate = 0;
    }
    // Extend off the lip and again before entry. A short skip does not
    // leave enough time to group. The flight estimate follows the waves.
    return air ? smooth(b.airTime / .25) * smooth(m.flightTime / m.control_window) : 0;
  }
  return { reset, remember, release, collision, land, step };
})();
