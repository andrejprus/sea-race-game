"use strict";

// Spray originates at the same two spots on the hull in the loader and menu.
// The image stays still. Particle positions are in the photo's coordinate system.
(() => {
  const loader = document.getElementById("loading");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!loader || loader.hasAttribute("data-reduced") || reduced.matches) return;
  const sea = loader.querySelector(".load-sea");
  if (!sea) return;
  const canvas = sea.querySelector("canvas");
  const cover = document.getElementById("cover");

  const { wake } = SeaRace.covers;

  function begin() {
    const id = Number(document.getElementById("coverArt").dataset.frame);
    if (!wake[id] || reduced.matches || document.body.classList.contains("reduced")) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const [sx, sy, bx, by] = wake[id];
    const dir = Math.sign(sx - bx);
    const random = SeaRace.math.random(318 + id * 1193);
    const course = SeaRace.covers.course(id) + 1;
    const storm = [8, 16, 31, 40, 60, 64, 75, 95].includes(course);
    const rain = storm || [4, 14, 19, 34, 42, 56, 63, 74, 88, 98, 103].includes(course);
    const snow = [9, 29, 59, 89, 108].includes(course);
    const drops = [];
    const width = 1672, height = 941;
    ctx.scale(canvas.width / width, canvas.height / height);

    function spray(count, x, y, speed, spread) {
      for (let i = 0; i < count; i++) {
        const distance = .6 + random() * .84;
        const vx = dir * (random() - .18) * speed;
        const vy = (140 + random() * speed) * (storm ? 1.18 : 1);
        drops.push({
          x: x * width / 100 + (random() - .5) * spread,
          y: y * height / 100 + (random() - .5) * 55,
          vx, vy, distance, phase: random(),
          life: .42 + random() * .55,
          size: .58 + random() ** 3 * 2.45,
        });
      }
    }
    spray(240, sx, sy, 665, 188);
    spray(140, bx, by, 390, 197);
    spray(90, (sx + bx) / 2, Math.max(sy, by) + 6, 235, 670);

    // The thin fan of foam under the hull breaks up into fine mist.
    // Paint the small droplets once and advect clusters of them with the wake.
    const mist = document.createElement("canvas");
    mist.width = 160;
    mist.height = 96;
    const specks = mist.getContext("2d");
    specks.fillStyle = "#ebfaff";
    for (let i = 0; i < 1160; i++) {
      const a = random() * Math.PI * 2;
      const r = Math.sqrt(random());
      const size = .5 + random() ** 3 * 2.45;
      specks.globalAlpha = .23 + (1 - r) * .67;
      specks.beginPath();
      specks.arc(80 + Math.cos(a) * r * 76, 48 + Math.sin(a) * r * 44, size, 0, 2 * Math.PI);
      specks.fill();
    }
    const foam = Array.from({ length: 28 }, (_, i) => {
      const rear = i < 16;
      return {
        x: (rear ? sx : bx) * width / 100 + (random() - .5) * 114,
        y: (rear ? sy : by) * height / 100 + (random() - .5) * 28,
        vx: dir * (rear ? 350 : 205) * (.8 + random()),
        vy: (rear ? 240 : 145) * (.7 + random()),
        life: .42 + random() * .28,
        offset: random(),
      };
    });

    const weather = Array.from({ length: snow ? 88 : rain ? 153 : 0 }, () => ({
      x: random() * width, y: random() * height, size: .6 + random() * 1.25,
    }));
    let last = -Infinity, end = Infinity;
    function draw(now) {
      if (reduced.matches || document.body.classList.contains("reduced") ||
          document.body.dataset.screen !== "home" || now >= end) {
        sea.remove();
        return;
      }
      if (loader.inert && end === Infinity) {
        // Keep a brief burst on fast starts without holding up the controls.
        cover.append(sea);
        end = now + 2400;
      }
      requestAnimationFrame(draw);
      if (now - last < 30) return;
      last = now;
      const seconds = now * .001;
      const opacity = Math.min(1, (end - now) / 900);
      ctx.clearRect(0, 0, width, height);
      for (const patch of foam) {
        const age = (seconds / patch.life + patch.offset) % 1;
        const t = age * patch.life;
        const w = 60 + t * 285, h = 20 + t * 160;
        ctx.globalAlpha = .44 * opacity * Math.sin(Math.PI * age) * (1 - age);
        ctx.drawImage(mist, patch.x + t * patch.vx - w / 2, patch.y + t * (650 * t - patch.vy) - h / 2, w, h);
      }
      ctx.fillStyle = "#efffff";
      for (const drop of drops) {
        const age = (seconds / drop.life + drop.phase) % 1;
        const t = age * drop.life;
        const scale = 1 / (drop.distance + .32 * t);
        const x = drop.x + t * drop.vx * scale;
        const y = drop.y + t * (850 * t - drop.vy) * scale;
        const radius = drop.size * scale;
        ctx.globalAlpha = .88 * opacity * Math.sin(Math.PI * age);
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 1.6, Math.atan2(-drop.vx, 1700 * t - drop.vy), 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = (snow ? .68 : .3) * opacity;
      ctx.strokeStyle = "#c5eaff";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (const flake of weather) {
        const t = seconds * flake.size;
        const x = (flake.x + t * (snow ? 43 : 244)) % width;
        const y = (flake.y + t * (snow ? 76 : 960)) % height;
        if (snow) ctx.fillRect(x + Math.sin(t) * 20, y, flake.size * 1.8, flake.size * 1.8);
        else {
          ctx.moveTo(x, y);
          ctx.lineTo(x + 4 * flake.size, y + 16 * flake.size);
        }
      }
      if (rain) ctx.stroke();
    }
    requestAnimationFrame(draw);
  }
  SeaRace.MainMenu.art.picture.then(begin);
})();
