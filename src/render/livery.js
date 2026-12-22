"use strict";

SeaRace.livery = (() => {
  // Four unwrapped projections share one atlas, sampled in hull coordinates so
  // graphics follow the model even through roll, pitch and reflected passes.
  const paths = {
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
  function symbol(ctx, d) {
    ctx.save();
    ctx.fillStyle = ctx.strokeStyle = d.color;
    ctx.globalAlpha = d.opacity / 100;
    if (paths[d.type]) {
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
  function render(ctx, layers) {
    ctx.clearRect(0, 0, size, size);
    for (const d of layers) {
      for (const [area, [x, y, w, h]] of Object.entries(tiles)) {
        if (area !== d.area && !(d.area === "both" && (area === "left" || area === "right"))) continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 2, y + 2, w - 4, h - 4);
        ctx.clip();
        ctx.translate(x + w * (0.5 + 0.004 * d.x), y + h * (0.5 - 0.0036 * d.y));
        const s = d.size * 0.01 * (area === "top" ? 1.95 : area === "back" ? 1.41 : 1.04);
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
    }
    update(layers) {
      if (!layers?.length) return;
      const hash = JSON.stringify(layers);
      if (this.last === hash) return;
      this.last = hash;
      if (!this.ctx) {
        const c = document.createElement("canvas");
        c.width = c.height = size;
        this.ctx = c.getContext("2d");
      }
      render(this.ctx, layers);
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
  return { Atlas, symbol, render };
})();
