"use strict";

SeaRace.Dive = (() => {
  const { clamp, mix, smooth, view, TAU } = SeaRace.math;
  class Dive {
    constructor() {
      this.reset();
    }
    reset() {
      this.progress = this.hold = 0;
      this.hull = undefined;
      this.underwater = false;
    }

    update(frame, b, dt) {
      const { water, t } = frame;
      if (frame.mode !== "race" || frame.countdown > 0 || !water || frame.reduceMotion) {
        this.reset();
        return;
      }
      const m = b.body ?? b.railState;
      const contact = !b.jump && !b.deck && !b.onRamp && !(b.fallen && b.jointPose) && m?.depth > 0;
      // The keel is wet even at rest. Check the hull datum against the
      // local wave, with a separate threshold for a forceful re-entry.
      const sink = contact ? water.height(b.x, b.z, t) - b.hullY : 0;
      const landing = b.inertia?.landingAge < .32 && m?.entrySpeed > 4.5 && sink > 0 && m.depth > .14;
      const deep = m?.waterStates?.FullySubmerged || sink > .16 ||
        (m?.noseWet > .78 && m.noseWet - m.sternWet > .36 && sink > .04);
      if (dt > 0) {
        // Keep short plunges visible even if the hull rebounds in a few
        // physics ticks. Release only once the hull has risen clear.
        if (contact && (deep || landing)) this.hold = .88;
        else if (!contact) this.hold = 0;
        else if (sink <= .08) this.hold = Math.max(0, this.hold - dt);
        this.progress = clamp(this.progress + (this.hold ? dt / .8 : -dt / .98));
      }
      const target = b.hullY ?? b.restY ?? 0;
      this.hull = this.progress ? mix(this.hull ?? target, target, smooth(10, dt)) : undefined;
    }

    get weight() {
      return this.progress ** 2 * (3 - 2 * this.progress);
    }

    frame(camera, b, surface, pitch) {
      if (this.progress) {
        const { eye } = camera;
        camera.waterGap = eye[1] - surface;
        // Move the optical centre as the camera passes the keel. This
        // keeps the rider in frame without pitching the horizon abruptly.
        const span = Math.hypot(b.x - eye[0], b.z - eye[2]);
        const elevation = Math.atan2(this.hull + .24 - eye[1], span);
        camera.lensRise = this.weight * Math.tan(clamp(elevation + pitch, -.68, .68));
      }
      camera.underwater = camera.waterGap < 0;
      camera.surfaced = this.underwater && !camera.underwater;
      this.underwater = camera.underwater;
    }

    // Shafts diverge from the sun's bearing. Soften their edges with a
    // gradient across each beam and let the light die away in deeper water.
    static rays(ctx, frame, camera, W, H) {
      const { sun, clouds, night = 0 } = frame.weather;
      const light = (1 - night) * (1 - .82 * clouds);
      if (!(light > 0)) return;
      const { side } = view(camera.eye, camera.aim, camera.roll);
      const bearing = side[0] * sun[0] + side[1] * sun[1] + side[2] * sun[2];
      const x = W * (.5 + .52 * bearing), y = -.24 * H;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(H, H);
      const halo = ctx.createRadialGradient(0, 0, .19, 0, 0, 1.02);
      halo.addColorStop(0, "rgba(224,255,248,.58)");
      halo.addColorStop(.34, "rgba(109,240,240,.21)");
      halo.addColorStop(1, "rgba(39,184,255,0)");
      ctx.globalAlpha = light;
      ctx.fillStyle = halo;
      ctx.fillRect(-1.03, 0, 2.06, 1.03);
      const beam = ctx.createLinearGradient(0, .24, 0, 1.23);
      beam.addColorStop(0, "#e5fff9");
      beam.addColorStop(.55, "rgba(157,243,250,.57)");
      beam.addColorStop(1, "rgba(85,199,251,0)");
      ctx.fillStyle = beam;
      for (let i = 0; i < 17; i++) {
        const phase = i * 31.7 + frame.t * .88;
        const offset = (i - 8) * .083 + .031 * Math.cos(phase);
        const slope = offset * 1.2 - bearing * .42;
        const width = .019 + .044 * (.5 + .5 * Math.sin(i * 5.3 + frame.t));
        // Several nested wedges approximate the penumbra without a blur pass.
        ctx.globalAlpha = light * (.049 + .043 * Math.sin(phase * 1.7));
        for (let n = 1; n <= 5; n++) {
          const r = n * width * .28;
          ctx.beginPath();
          ctx.moveTo(offset - r * .38, 0);
          ctx.lineTo(offset + r * .38, 0);
          ctx.lineTo(offset + 1.23 * slope + r * 2, 1.23);
          ctx.lineTo(offset + 1.23 * slope - r * 2, 1.23);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    static paint(ctx, frame, camera, bits) {
      const { width: W, height: H } = ctx.canvas;
      const { t, weather } = frame;
      const day = 1 - .64 * (weather.night || 0);
      const veil = ctx.createLinearGradient(0, 0, 0, H);
      veil.addColorStop(0, "rgba(36,179,187,.12)");
      veil.addColorStop(.47, "rgba(2,106,141,.26)");
      veil.addColorStop(1, "rgba(0,25,61,.64)");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
      Dive.rays(ctx, frame, camera, W, H);
      // A thin layer of air entrained close to the lens complements the
      // world-space bubbles around the hull. All motion uses the race clock.
      const size = Math.min(W, H);
      for (let i = 0; i < 94; i++) {
        const p = bits[i];
        const rise = (p.y + t * (.16 + .53 * p.speed)) % 1;
        const x = W * (.5 + (p.x - .5) * (1 + rise * .28)) + size * .009 * Math.sin(p.phase + t * 5);
        const y = H * (1.04 - 1.1 * rise);
        const r = Math.max(.8, size * (.0013 + .013 * p.radius ** 4) * (.64 + rise));
        ctx.globalAlpha = day * (.38 + .47 * p.speed) * clamp(Math.min(rise, 1 - rise) * 9);
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * .92, 0, 0, TAU);
        ctx.fillStyle = "rgba(10,83,115,.32)";
        ctx.fill();
        ctx.lineWidth = Math.max(.7, r * .14);
        ctx.strokeStyle = "rgba(175,249,255,.82)";
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, .69 * r, 3.78, 4.93);
        ctx.lineWidth = Math.max(.9, r * .28);
        ctx.strokeStyle = "#f4ffff";
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  return Dive;
})();
