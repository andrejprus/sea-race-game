"use strict";

SeaRace.livery = (() => {
  // Four unwrapped projections share one atlas, sampled in hull coordinates so
  // graphics follow the model even through roll, pitch and reflected passes.
  const paths = {
    compass:
      "M0 -63L13 -15L52 -42L20 -6L93 0L20 6L52 42L13 15L0 63L-13 15L-52 42L-20 6L-93 0L-20 -6L-52 -42L-13 -15Z M0 -22L-19 0L0 21L19 0Z",
    octopus:
      "M-26 4Q-62 -61 -5 -56Q41 -58 30 1L48 7Q94 -55 126 -15Q93 -30 72 8Q46 41 16 22Q77 74 105 13Q106 72 47 52L6 32L4 57L-7 54L-15 25Q-89 78 -118 19Q-71 53 -39 16Q-96 29 -94 -28Q-89 10 -26 4Z M-21 -10L-7 3L-4 -5Z M20 -11L4 -4L8 3Z",
    trident:
      "M-93 -49L-49 -27L-65 -24L-28 -5L-9 -5L-9 -30L-25 -22L0 -61L25 -22L9 -30L9 -5L28 -5L65 -24L49 -27L93 -49L79 -6L75 -16L39 10L9 14L0 58L-9 14L-39 10L-75 -16L-79 -6Z",
    ray: "M-137 -50Q-78 -33 -28 -34L-6 -46L0 -30L17 -46L30 -34Q97 -39 137 -50Q87 -14 72 12Q23 50 7 28L-33 69L-6 28Q-42 45 -68 14Q-104 -36 -137 -50Z M-58 -19L-5 14L-28 -14Z M53 -19L27 -14L9 14Z",
    peaks:
      "M-153 41L-65 -34L-45 -16L9 -62L54 -23L79 -43L153 41H102L67 -10L51 7L42 -2L67 41H32L7 -15L-2 2L-10 -8L-57 41H-94L-61 1L-101 33Z",
    palm: "M-90 52Q-67 34 -24 45Q-25 6 -4 -24Q-43 -17 -57 7Q-57 -18 -33 -29Q-64 -33 -81 -15Q-69 -52 -11 -37Q15 -66 53 -43Q30 -46 15 -34Q60 -49 90 -11Q61 -27 36 -21Q61 -16 61 14Q37 -14 8 -22Q-7 11 -3 42Q37 39 85 52Z",
    pulse:
      "M-146 -3H-86L-57 -26L-47 13L-14 -64L-2 22L17 -12L40 9L62 -31L74 -4H158L74 10H60L57 -2L42 34L22 11L-12 64L-22 -15L-54 43L-65 -6L-78 7Z",
    orca: "M-148 20L-124 0L-138 -29L-89 -2Q-53 -27 -36 -26L-61 -63Q-17 -53 3 -32Q80 -51 131 -11Q151 18 105 22L74 16L26 31L3 57L-22 60L-1 25Q-58 24 -90 6Z M-70 3Q-6 -5 26 18L99 6Q72 16 40 14Q-10 -10 -70 3Z M64 -19L48 -7Q77 3 93 -14Z",
    comet:
      "M-145 -34L61 -23L83 -57L90 -19L141 -16L101 6L108 54L73 29L32 53L53 11L-44 1L43 -3Z M-134 15L38 19L-61 28Z M-90 43L28 30L-9 47Z",
    sail: "M-87 29Q23 39 100 8L72 38Q-18 59 -73 41Z M-4 -60L-20 21L-71 20Q-19 -30 -4 -60Z M5 -53Q15 -10 1 17L76 4Z",
    bolt: "M -34 -44 H 31 L 2 -12 H 45 L -30 47 L -9 7 H -48 Z",
    star: "M 0 -49 L 12 -16 L 46 -15 L 20 7 L 29 42 L 0 22 L -29 42 L -20 7 L -46 -15 L -12 -16 Z",
    fins: "M -100 28 Q -60 -26 -7 -28 Q -34 -9 -41 28 Z M -28 28 Q 8 -17 40 -21 Q 22 -6 18 28 Z M 27 28 Q 60 -10 102 -13 L 78 28 Z",
    arrows:
      "M -90 -38 L -42 -38 L -14 0 L -63 38 L -105 38 L -57 0 Z M -24 -38 L 20 -38 L 48 0 L 1 38 L -44 38 L 5 0 Z M 38 -38 L 77 -38 L 106 0 L 59 38 L 19 38 L 66 0 Z",
    slashes:
      "M -100 35 L -49 -35 H -10 L -61 35 Z M -47 35 L 4 -35 H 36 L -15 35 Z M -2 35 L 49 -35 H 70 L 19 35 Z M 32 35 L 83 -35 H 94 L 43 35 Z",
    flame:
      "M -140 8 Q -53 20 -99 -9 Q -52 -12 -42 6 Q -5 16 -17 0 Q -63 -24 -82 -21 Q -36 -46 15 -13 Q 59 8 37 -18 Q 26 -35 2 -36 Q 114 -30 125 15 Q 106 36 63 18 Q 57 42 -6 33 Q -50 12 -66 24 Q -102 26 -140 8Z",
    wave: "M -106 24 Q -58 38 -18 -18 C 9 -51 53 -42 58 -8 C 42 -30 17 -10 25 4 Q 34 31 104 3 Q 70 44 6 21 Q -45 8 -71 30 Z M -50 30 Q -20 17 10 32 T 90 23 Q 60 49 1 37 T -50 30Z",
    wings:
      "M 0 36 L -18 -6 H 18 Z M -8 -12 L -133 -37 Q -126 -24 -112 -20 L -39 -1 L -105 -13 L -90 2 L -33 10 L -79 8 L -61 23 L -16 29 Z M 8 -12 L 133 -37 Q 126 -24 112 -20 L 39 -1 L 105 -13 L 90 2 L 33 10 L 79 8 L 61 23 L 16 29 Z",
    shark:
      "M -107 -32 Q -12 -21 113 -38 L 76 -7 L 75 -19 L 43 6 L 39 -14 L 9 10 L 2 -10 L -28 10 L -36 -10 L -66 5 Z M -100 -14 L -65 27 L -49 13 L -30 36 L -11 15 L 4 35 L 29 15 L 33 32 L 94 -4 Q 12 75 -78 32 Z",
  };
  const shapes = {};
  // Composite the full winged race shield before applying layer opacity.
  // Cache a single ink color. The hull, thumbnails and prize use one design.
  let badge, badgeInk;
  function champion(ink = "#ffbf37") {
    if (badge && badgeInk === ink) return badge;
    badgeInk = ink;
    badge ??= document.createElement("canvas");
    badge.width = 816;
    badge.height = 408;
    const c = badge.getContext("2d");
    c.translate(408, 204);
    c.scale(3, 3);
    const dark = "#061527",
      white = "#fffdf1";
    const metal = c.createLinearGradient(0, -60, 0, 60);
    metal.addColorStop(0, white);
    metal.addColorStop(0.23, ink);
    metal.addColorStop(0.78, ink);
    metal.addColorStop(1, white);
    const fill = (path, color) => {
      c.fillStyle = color;
      c.fill(new Path2D(path), "evenodd");
    };
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      fill("M32-29L133-40 116-17H106L91 3H79L66 21 28 27Z", dark);
      fill("M38-24L123-34 114-22 38-15Z M38-10L99-16 89-2 38 1Z M38 6L73 3 63 16 38 20Z", metal);
      fill("M46-24L121-33 113-29 46-21Z", white);
      c.restore();
    }
    fill("M-54-42L0-56 54-42 46 20 0 64-46 20Z", dark);
    fill("M-48-38L0-50 48-38 41 18 0 57-41 18Z", metal);
    fill("M-42-34L0-44 42-34 36 15 0 49-36 15Z", dark);
    fill("M-30-62L-12-52 0-66 12-52 30-62 24-42H-24Z", dark);
    fill("M-23-54L-9-46 0-59 9-46 23-54 18-40H-18Z", metal);
    fill("M-27 21L0 28 27 21 0 42Z", metal);
    fill("M-15 25L0 28 15 25 0 32Z", dark);
    c.transform(1, 0, -0.12, 1, 0, 0);
    fill("M-28-14L-19-26H-8V16H-21V-14Z", white);
    fill("M-2-17L7-26H29V-16H10V-10H23L30-4V9L23 16H5L-2 9Z M10 0H18V7H10Z", white);
    return badge;
  }
  function symbol(ctx, d) {
    ctx.save();
    ctx.fillStyle = ctx.strokeStyle = d.color;
    ctx.globalAlpha = d.opacity / 100;
    if (d.type === "champion") {
      ctx.drawImage(champion(d.color), -136, -68, 272, 136);
    } else if (paths[d.type]) {
      shapes[d.type] ??= new Path2D(paths[d.type]);
      ctx.fill(shapes[d.type]);
    } else if (d.type === "number" || d.type === "text") {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "italic 1000 88px Arial, sans-serif";
      ctx.fillText(d.text, 0, 3, 300);
    } else if (d.type === "checker") {
      ctx.transform(1, 0, -0.34, 1, 0, 0);
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 10; x++)
          if ((x + y) % 2 === 0) ctx.fillRect(-100 + 20 * x, -40 + 20 * y, 20, 20);
    } else if (d.type === "sun") {
      ctx.beginPath();
      ctx.arc(0, 0, 45, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillRect(-50, -45, 100, 34);
      for (let j = 0; j < 6; j++) ctx.fillRect(-50, -8 + j * 10, 100, 8 - j);
    } else if (d.type === "rings") {
      ctx.lineWidth = 7;
      for (const r of [7, 24, 40]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  const size = 1024;
  const tiles = {
    left: [0, 0, 1024, 256],
    right: [0, 256, 1024, 256],
    top: [0, 512, 512, 512],
    back: [512, 512, 512, 512],
  };
  // Pixels per unit in the artwork. The wings span the entire width of
  // the award, so the two compact mounts need a smaller base projection.
  function scaleFor(area, type) {
    if (area === "top") return type === "champion" ? 0.76 : 1.95;
    if (area === "back") return type === "champion" ? 0.81 : 1.41;
    return 1.04;
  }

  // Match the centre of the exposed bonnet to the mould, then to the
  // family's actual bow stretch. One vertical slider step is 5 mm here.
  // Existing graphics keep their original UVs until the player chooses Fit.
  const offsets = new Map();
  function bonnet(vehicle) {
    if (!offsets.has(vehicle)) {
      const centre = [1.28, 1.24, 1.31][vehicle % 3];
      const vertices = [0, 0.5, centre, 0, 1, 0, 0, 0, 0, 0];
      SeaRace.familyShape(vehicle, { vertices });
      offsets.set(vehicle, Math.round((vertices[2] - 1.19) / 0.005));
    }
    return offsets.get(vehicle);
  }

  // This only runs on an explicit fit. Measure the rotated ink, including
  // lettering with variable width and shapes with an off-centre origin.
  let ruler;
  function fit(d, vehicle = 0) {
    const n = 384;
    if (!ruler) {
      const c = document.createElement("canvas");
      c.width = c.height = n;
      ruler = c.getContext("2d", { willReadFrequently: true });
    }
    ruler.clearRect(0, 0, n, n);
    ruler.save();
    ruler.translate(n / 2, n / 2);
    ruler.rotate((d.angle * Math.PI) / 180);
    symbol(ruler, { ...d, opacity: 100 });
    ruler.restore();
    const ink = ruler.getImageData(0, 0, n, n).data;
    let left = n,
      right = 0,
      top = n,
      bottom = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (ink[(y * n + x) * 4 + 3] < 4) continue;
        left = Math.min(x, left);
        right = Math.max(x + 1, right);
        top = Math.min(y, top);
        bottom = Math.max(y + 1, bottom);
      }
    }
    if (right <= left || bottom <= top) return { x: 0, y: 0, size: 100 };
    const area = d.area === "both" ? "left" : d.area;
    const [, , w, h] = tiles[area];
    // Leave room for the screws on the plate and for the taper of the bow.
    const [maxW, maxH] = area === "top" ? [250, 140] : area === "back" ? [430, 430] : [584, 160];
    const stretch = area === "back" ? 2.89 : 1;
    const unit = scaleFor(area, d.type);
    const zoom = Math.min(maxW / (right - left), maxH / ((bottom - top) * stretch));
    const size = Math.max(10, Math.min(250, Math.floor((100 * zoom) / unit)));
    const s = (size * unit) / 100;
    return {
      x: Math.round(((n - left - right) * 0.5 * s) / (0.004 * w)),
      y:
        Math.round(((top + bottom - n) * 0.5 * s * stretch) / (0.0036 * h)) +
        (area === "top" && d.type !== "champion" ? bonnet(vehicle) : 0),
      size,
    };
  }
  function render(ctx, layers, vehicle = 0) {
    ctx.clearRect(0, 0, size, size);
    for (const d of layers) {
      for (const [area, [x, y, w, h]] of Object.entries(tiles)) {
        if (area !== d.area && !(d.area === "both" && (area === "left" || area === "right"))) continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 2, y + 2, w - 4, h - 4);
        ctx.clip();
        const offset = area === "top" && d.type === "champion" ? bonnet(vehicle) : 0;
        ctx.translate(x + w * (0.5 + 0.004 * d.x), y + h * (0.5 - 0.0036 * (d.y + offset)));
        const s = d.size * 0.01 * scaleFor(area, d.type);
        ctx.scale(s, s * (area === "back" ? 2.89 : 1));
        ctx.rotate((Math.PI * d.angle) / 180);
        symbol(ctx, d);
        ctx.restore();
      }
    }
  }

  class Atlas {
    constructor(gl) {
      this.gl = gl;
      this.tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      // The transom compresses a square tile onto a nearly 3:1 plate.
      const ext = gl.getExtension("EXT_texture_filter_anisotropic");
      if (ext) {
        const limit = gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
        gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, limit));
      }
    }
    update(layers, vehicle) {
      if (!layers?.length) return;
      const hash = JSON.stringify(layers);
      if (this.last === hash && this.vehicle === vehicle) return;
      this.vehicle = vehicle;
      this.last = hash;
      if (!this.ctx) {
        const c = document.createElement("canvas");
        c.width = c.height = size;
        this.ctx = c.getContext("2d");
      }
      render(this.ctx, layers, vehicle);
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.ctx.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    dispose() {
      this.gl.deleteTexture(this.tex);
    }
  }
  return { Atlas, symbol, render, champion, fit };
})();
