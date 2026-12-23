"use strict";

SeaRace.Telemetry = (() => {
  // A single, shared atlas drives every display. The test bench simulates a
  // repeating load cycle using the selected model's actual fitted specification.
  const w = 512,
    h = 256;
  const { sin, cos, PI } = Math;
  const colors = ["#51e9ec", "#ffb065", "#b39aff"];
  const ink = "#dff6ff",
    muted = "#85a6bd";
  function label(c, text, x, y, size, color = ink, weight = 670, align = "left") {
    c.font = `${weight} ${size}px Golos,sans-serif`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(SeaRace.i18n.t(text), x, y);
  }
  function line(c, x, y, x2, y2, color, width = 2) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
  }
  function panel(c, id, title, vehicle, t) {
    c.setTransform(1, 0, 0, 1, 0, id * h);
    c.fillStyle = "#041222";
    c.fillRect(0, 0, w, h);
    const color = colors[id];
    c.fillStyle = color;
    c.fillRect(18, 16, 6, 24);
    label(c, title, 36, 37, 22, color, 730);
    label(c, vehicle.name.toUpperCase(), 466, 37, 19, ink, 740, "right");
    c.beginPath();
    c.arc(486, 29, 6, 0, 2 * PI);
    c.fillStyle = sin(t * 3) > 0.3 ? "#8dffc4" : "#3dc1a2";
    c.fill();
    line(c, 16, 54, 496, 54, "#24435d");
  }
  function grid(c, x, y, W, H) {
    for (let i = 0; i <= 12; i++) line(c, x + (i * W) / 12, y, x + (i * W) / 12, y + H, "#16334c", 1);
    for (let i = 0; i <= 5; i++) line(c, x, y + (i * H) / 5, x + W, y + (i * H) / 5, "#254259", 1);
  }
  function trace(c, x, y, W, H, color, sample) {
    c.lineWidth = 3.25;
    c.strokeStyle = color;
    c.beginPath();
    for (let i = 0; i <= 140; i++) {
      const u = i / 140;
      const v = sample(u);
      c.lineTo(x + W * u, y + (1 - v) * H);
    }
    c.stroke();
    c.lineTo(x + W, y + H);
    c.lineTo(x, y + H);
    c.closePath();
    const g = c.createLinearGradient(0, y, 0, y + H);
    g.addColorStop(0, color + "6e");
    g.addColorStop(1, color + "08");
    c.fillStyle = g;
    c.fill();
  }
  const load = (t) => 0.48 + 0.38 * sin(t * 1.53) + 0.07 * sin(3.06 * t + 0.4) + 0.034 * sin(t * 10);
  function engine(c, model, s, t) {
    panel(c, 0, "МОЩНОСТЬ", model, t);
    label(c, s.power, 16, 119, 63, ink, 800);
    label(c, "л. с.", 148, 117, 23, muted);
    label(c, Math.round(1400 + load(t) * 6880) + " об/мин", 488, 109, 32, colors[0], 720, "right");
    grid(c, 20, 137, 472, 98);
    trace(c, 20, 137, 472, 98, colors[0], (u) => load(t - 8 + 8 * u));
    trace(
      c,
      20,
      137,
      472,
      98,
      colors[1],
      (u) => 0.18 + load(t - 8.3 + 8 * u) * 0.43 + 0.06 * sin(53 * u + t * 4),
    );
  }
  function jet(c, model, s, t) {
    panel(c, 1, "ВОДОМЁТ", model, t);
    const v = load(t - 0.3);
    const x = 111,
      y = 158;
    for (let i = 0; i < 36; i++) {
      const a = 0.74 * PI + (i * 1.52 * PI) / 35,
        dx = cos(a),
        dy = sin(a);
      line(
        c,
        x + dx * 71,
        y + dy * 71,
        x + dx * 87,
        y + dy * 87,
        i < 36 * v ? (i > 29 ? "#ff686e" : colors[1]) : "#27475d",
        7,
      );
    }
    label(c, (v * s.thrust).toFixed(1), x, y + 8, 40, ink, 760, "center");
    label(c, "м/с²", x, y + 34, 19, muted, 610, "center");
    label(c, "ТЯГА", x, 238, 18, colors[1], 760, "center");
    for (let i = 0; i < 3; i++) {
      const f = [s.grip / 10.5, 1 / (10 * s.burn), s.thrust / 40][i];
      label(c, ["СЦЕПЛЕНИЕ", "ТУРБО", "РАЗГОН"][i], 238, 91 + i * 56, 18, muted, 690);
      for (let j = 0; j < 20; j++) {
        c.fillStyle =
          j < Math.round(20 * f * (0.72 + 0.28 * load(t + i))) ? colors[(i + 1) % 3] : "#1a344a";
        c.fillRect(238 + j * 12.9, 103 + i * 56, 10, 16);
      }
    }
  }
  function dyno(c, model, s, t) {
    panel(c, 2, "СТЕНД", model, t);
    label(c, "СКОРОСТЬ", 21, 91, 20, muted);
    label(c, Math.round(s.top * 3.6), 18, 156, 62, ink, 800);
    label(c, "км/ч", 150, 154, 21, colors[2]);
    label(c, "С ТУРБО", 24, 209, 17, muted);
    label(c, Math.round((s.top + s.extra) * 3.6), 199, 211, 28, colors[1], 730, "right");
    grid(c, 226, 76, 260, 150);
    trace(
      c,
      226,
      76,
      260,
      150,
      colors[2],
      (u) => 0.46 + 0.33 * sin(12 * u + 2 * t) * sin(7 * u + t) + 0.1 * sin(33 * u + 3 * t),
    );
    const mark = ((t * 0.21) % 1) * 260;
    line(c, 226 + mark, 76, 226 + mark, 226, colors[0], 2.5);
    for (let i = 0; i < 4; i++) {
      const y = 208 - i * 34;
      c.fillStyle = "#59d3ffce";
      c.fillRect(233 + i * 61, y, 5 + 31 * (0.5 + 0.5 * cos(t * 2 + i)), 4);
    }
  }

  function signature(c, t) {
    // A deliberately modest wall plaque with softly changing light, always
    // rendered in the same Cyrillic fonts as the rest of the workshop.
    c.setTransform(0.5, 0, 0, 1, 0, h * 3);
    c.fillStyle = "#091428";
    c.fillRect(0, 0, 1024, 256);
    const hue = sin(t * 0.42);
    const g = c.createLinearGradient(55, 0, 970, 0);
    g.addColorStop(0, "#62e3ed");
    g.addColorStop(0.4 + 0.12 * hue, "#a4bcff");
    g.addColorStop(0.72 + 0.09 * hue, "#ec96da");
    g.addColorStop(1, "#ffbf90");
    c.save();
    c.textAlign = "center";
    c.fillStyle = g;
    c.shadowBlur = 15;
    c.shadowColor = "#8eaeffbd";
    c.font = "690 64px Golos,sans-serif";
    c.fillText(SeaRace.i18n.t("Разработчик"), 512, 80);
    line(c, 86, 59, 255, 59, "#62dbea", 4);
    line(c, 769, 59, 938, 59, "#ffbf90", 4);
    c.transform(1, 0, -0.116, 1, 17, 0);
    c.font = "134px Russo,sans-serif";
    c.shadowBlur = 22;
    c.shadowColor = "#ae7eda96";
    c.fillText(SeaRace.i18n.t("Андрей Прус"), 512, 212, 930);
    c.restore();
    c.resetTransform();
  }

  return class Telemetry {
    constructor(gl) {
      this.gl = gl;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = 4 * h;
      this.ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: !gl });
      if (gl) this.texture = SeaRace.device.texture(gl, 11, w, h * 4, null);
    }
    update(frame) {
      const t = frame.t;
      const step = Math.floor(t * (frame.reduceMotion ? 5 : 18));
      const key = frame.vehicle + "." + SeaRace.fleet.performanceKey(frame.tuning);
      if (key === this.key && step === this.step) return;
      this.key = key;
      this.step = step;
      const spec = SeaRace.fleet.spec(frame.vehicle, frame.tuning);
      const model = SeaRace.fleet.vehicles[frame.vehicle];
      const c = this.ctx;
      engine(c, model, spec, t);
      jet(c, model, spec, t);
      dyno(c, model, spec, t);
      signature(c, frame.reduceMotion ? 0 : t);
      const gl = this.gl;
      if (gl) {
        gl.activeTexture(gl.TEXTURE0 + 11);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      } else {
        this.pixels = new Uint32Array(c.getImageData(0, 0, w, 4 * h).data.buffer);
      }
    }
  };
})();
