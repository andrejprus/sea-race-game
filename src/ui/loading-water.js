"use strict";

// Spray follows the bow and the two edges of the wake in cover coordinates.
// Independent of the race renderer. A warm start can skip it entirely.
(() => {
  const loader = document.getElementById("loading");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!loader || loader.hasAttribute("data-reduced") || reduced.matches) return;
  const canvas = loader.querySelector("canvas");
  if (!canvas) return;

  const random = SeaRace.math.random(318);
  const drops = [];
  function spray(count, x, y, width, rise, speed) {
    for (let i = 0; i < count; i++) {
      const along = random();
      const depth = .55 + random() * .8;
      drops.push({
        x: x + along * width,
        y: y - along * rise + (random() - .5) * 55,
        vx: (random() - .22) * speed,
        vy: 150 + random() * speed,
        depth, phase: random(),
        life: .42 + random() * .55,
        size: .45 + random() ** 3 * 1.65,
      });
    }
  }

  let ctx, last = -Infinity;
  function draw(time) {
    if (!loader.isConnected || loader.inert || reduced.matches) return;
    if (!ctx) {
      ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(canvas.width / 1672, canvas.height / 941);
      spray(170, 484, 767, 347, 305, 475);
      spray(260, 874, 929, 729, 319, 590);
      spray(95, 1550, 434, 143, 257, 505);
    }
    requestAnimationFrame(draw);
    if (time - last < 30) return;
    last = time;
    ctx.clearRect(0, 0, 1672, 941);
    ctx.fillStyle = "#eeffff";
    for (const drop of drops) {
      const age = (time * .001 / drop.life + drop.phase) % 1;
      const t = age * drop.life;
      const scale = 1 / (drop.depth + .32 * t);
      const x = drop.x + t * drop.vx * scale;
      const y = drop.y + t * (850 * t - drop.vy) * scale;
      const radius = drop.size * scale;
      ctx.globalAlpha = .86 * Math.sin(Math.PI * age);
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 1.6, Math.atan2(-drop.vx, 1700 * t - drop.vy), 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  requestAnimationFrame(draw);
})();
