"use strict";

// Both renderers read the same pressure, water levels and world-space drops.
// The pump has to be delivering water. Neither the fitted kit nor a charged
// boost meter, by itself, can keep throwing spray after a jump or a fall.
SeaRace.turboSpray = (() => {
  const { clamp, mix } = SeaRace.math;

  function load(b, p) {
    const level = b.hull?.turboPower ?? b.turboPower ?? 0;
    // Stop sampling once the valve decays below half a recorded dose.
    if (!(level > 0 && b.turbo >= .5 / 255 && p.drive > 0 && p.spray > 0)) return 0;
    const wet = clamp((p.port.depth + p.starboard.depth) / .04);
    const speed = clamp((b.flowSpeed ?? b.speed) / 22);
    const head = (.18 + .82 * clamp(level)) * clamp(b.turbo) * clamp(p.drive) *
      wet * (.34 + .66 * speed) * (1 - clamp(p.braking));
    // Load the existing ruled sheets instead of drawing another pair.
    // The inside rail can clear the water completely on a banked turn.
    p.port.load += 1.9 * head * clamp(p.port.depth / .035);
    p.starboard.load += 1.9 * head * clamp(p.starboard.depth / .035);
    p.froth *= 1 + .56 * head;
    return head;
  }

  // Two layers separate at the aft end of the hull. The short dense core
  // breaks aft from under the keel. The upper, wider fans carry some of
  // the hull's velocity and peel off into glints, torn foam and aerosol.
  function emit(wake, p, offset, weather) {
    const { fx, fz, port, starboard, turboPressure } = p;
    const rnd = wake.random;
    const left = port.load * clamp(port.depth / .035);
    const right = starboard.load * clamp(starboard.depth / .035);
    const side = rnd() * (left + right) < right ? 1 : -1;
    const rail = side === 1 ? starboard : port;
    const core = rnd() < .39;
    const u = rnd();
    const along = -p.arm * (core ? .93 + .48 * u : .04 + .86 * u);
    const beam = side * (core ? .13 + .48 * rnd() : .81 + .26 * rnd());
    const across = beam * p.radius;
    const surface = core ? mix(port.stern, starboard.stern, .5 + .5 * beam)
      : mix(rail.bow, rail.stern, .52 + .43 * u);
    const t = p.t - offset;
    const pulse = .9 + .1 * Math.sin(31 * t + side * 2.5 + 3.2 * u);
    const thrust = (.46 + .54 * turboPressure) * pulse;
    const outside = Math.max(0, side * p.slide);
    const edge = rnd();
    const spread = side * (thrust * (core ? 5.8 + 5.6 * edge : 7.5 + 5.6 * edge) + 2.7 * outside);
    const lift = core ? 5.1 + 4.6 * edge : (5.8 + 6.4 * edge + 1.3 * outside) * (1.13 - .28 * u);
    const up = Math.max(.25, thrust * lift + .4 * p.rise);
    const forward = core ? -(3 + 9 * rnd()) * thrust : 0;
    const carry = core ? 0 : .46 + .22 * rnd();
    const drop = rnd();
    const sparse = 1 - clamp(wake.density);
    const kind = drop < .36 - .16 * sparse ? 0 : drop < .44 ? 3 : core || edge < .42 ? 2 : 1;
    let life = kind === 3 ? .49 + .34 * rnd() : core ? .17 + .13 * rnd() : .24 + .22 * rnd();
    // Strong wind disperses a fine puff before it can blow back across
    // the rider. The heavier water keeps its full ballistic trajectory.
    if (kind === 3) {
      const wind = Math.hypot(weather?.windX ?? 0, weather?.windZ ?? 0);
      life *= 1 - .42 * clamp((wind - 9) / 14);
    }
    // At low quality the same volume of water is represented by fewer
    // patches of foam. Enlarge the patches, leaving the glints sharp.
    const width = 1 + 1.38 * sparse * sparse;
    const radius = kind === 0 ? .016 + .027 * rnd() : (.09 + .085 * rnd()) * width;
    const alpha = kind === 0 ? .94 : (kind === 3 ? .17 : core ? .71 : .58) * (1 + .36 * sparse);
    wake.spawn(
      p.x + fx * along - fz * across - p.vx * offset, surface + .024 + .042 * rnd(),
      p.z + fz * along + fx * across - p.vz * offset, t,
      mix(p.currentX, p.vx, carry) + fx * forward - fz * spread + p.nx * up,
      up,
      mix(p.currentZ, p.vz, carry) + fz * forward + fx * spread + p.nz * up,
      life, radius, kind, alpha,
    );
  }

  return { load, emit };
})();
