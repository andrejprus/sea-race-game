"use strict";

SeaRace.sunlight = (() => {
  const { dot, view, clamp } = SeaRace.math;
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

  // Return the projected direction, in bottom-left UV coordinates, and the
  // angular radius of a sample inside the sun disc. Translation must have no
  // effect on a source at infinity, even during a jump or replay orbit.
  function project(frame, camera, projection, basis) {
    const w = frame.weather;
    if (frame.mode === "garage" || frame.reduceMotion) return null;
    const visibility =
      (1 - (w.night || 0)) *
      (1 - smooth(Math.max((w.rain || 0) / 0.85, w.snow || 0))) *
      (1 - smooth((w.fog - 0.007) / 0.005));
    if (visibility <= 0) return null;
    const { forward, side, up } = basis || view(camera.eye, camera.aim, camera.roll);
    const facing = dot(forward, w.sun);
    if (facing <= 0.15) return null;
    const u = 0.5 + 0.5 * ((dot(side, w.sun) * projection[0]) / facing - projection[8]);
    const v = 0.5 + 0.5 * ((dot(up, w.sun) * projection[5]) / facing - projection[9]);
    const border = Math.min(u, v, 1 - u, 1 - v);
    if (border <= 0) return null;
    const strength =
      visibility *
      smooth(border / 0.065) *
      (0.5 + 0.5 * facing) *
      (1 - smooth((w.clouds - 0.43) / 0.4) * 0.88);
    const radius = (0.0074 * projection[5]) / facing;
    return { u, v, radius, strength, aspect: projection[5] / projection[0] };
  }

  // Each camera ghost travels on the line joining the optical axis and the sun.
  // (position along this line, radius in screen heights, colour, opacity).
  const ghosts = [
    [0.59, 0.026, "#ffbf6a", 0.13],
    [0.34, 0.012, "#91ffe9", 0.22],
    [-0.22, 0.043, "#78d8fe", 0.092],
    [-0.49, 0.018, "#ffb362", 0.14],
    [-0.86, 0.098, "#58e2ca", 0.085],
    [-1.34, 0.168, "#e27750", 0.063],
  ];
  function openFraction(lens, world, boat, width, height) {
    const { u, v, radius, aspect } = lens;
    const { width: w, height: h } = world.image;
    let visible = 0;
    for (let i = 0; i < 21; i++) {
      const a = i * 2.39996323,
        r = radius * Math.sqrt(i / 21);
      const x = u + (Math.cos(a) * r) / aspect,
        y = 1 - v - Math.sin(a) * r;
      if (x < 0 || x >= 1 || y < 0 || y >= 1) continue;
      if (
        world.depth[((y * h) | 0) * w + ((x * w) | 0)] ||
        boat.depth[((y * height) | 0) * width + ((x * width) | 0)]
      )
        continue;
      visible++;
    }
    return visible / 21;
  }
  function paint(ctx, lens, world, boat) {
    if (!lens) return;
    const { width: w, height: h } = ctx.canvas;
    const gain = lens.strength * openFraction(lens, world, boat, w, h);
    if (gain <= 0) return;
    const dx = (lens.u - 0.5) * w,
      dy = (0.5 - lens.v) * h;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.translate(0.5 * w, 0.5 * h);
    function flare(x, y, r, colour, power, ring) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (ring) {
        grad.addColorStop(0, colour + "28");
        grad.addColorStop(0.7, colour + "79");
        grad.addColorStop(0.88, colour);
      } else {
        grad.addColorStop(0, colour);
        grad.addColorStop(0.105, colour + "9c");
        grad.addColorStop(0.39, colour + "2d");
      }
      grad.addColorStop(1, colour + "00");
      ctx.globalAlpha = gain * power;
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (const [k, r, colour, power] of ghosts) flare(dx * k, dy * k, h * r, colour, power, true);
    flare(dx, dy, h * 0.48, "#ffbd6a", 0.68, false);
    ctx.translate(dx, dy);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.scale(1, i === 0 ? 0.033 : 0.046);
      flare(0, 0, (i === 0 ? 0.38 : 0.19) * h, "#fff2cd", 0.84, false);
      ctx.restore();
    }
    ctx.restore();
  }
  return { project, ghosts, openFraction, paint };
})();
