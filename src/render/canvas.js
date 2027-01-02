"use strict";

SeaRace.CanvasRenderer = (() => {
  const { clamp, multiply, perspective, view, TAU } = SeaRace.math;
  function ellipse(c, x, y, rx, ry, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fill();
  }
  class CanvasRenderer {
    constructor(canvas, wake) {
      this.name = "Canvas · упрощённый режим";
      this.canvas = canvas;
      this.wake = wake;
      this.c = canvas.getContext("2d", { alpha: false });
      this.camera = new SeaRace.Camera();
      this.boat = new SeaRace.SoftwareModel();
      this.raceWorld = new SeaRace.CanvasWorld();
      this.spray = new SeaRace.CanvasSpray();
    }
    reset() {
      this.camera.reset();
      this.boat.braid.reset();
    }
    project(x, y, z) {
      const m = this.matrix;
      const d = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (d < 0.32 || d > 320) return null;
      const px = this.w * 0.5 * (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) / d);
      const py = this.h * 0.5 * (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / d);
      return { x: px, y: py, s: this.focal / d, d };
    }
    render(frame, dt) {
      const { canvas: c } = this;
      const width = c.id === "game" ? innerWidth : c.clientWidth;
      const height = c.id === "game" ? innerHeight : c.clientHeight;
      const pixels = frame.capture ? 1920 * 1080 : frame.quality === "lite" && !frame.fixedResolution ? 420000 : 770000;
      const density = frame.capture ? Math.min(devicePixelRatio || 1, 2) : 1;
      const ratio = Math.min(density, Math.sqrt(pixels / Math.max(1, width * height)));
      this.w = Math.max(1, Math.round(width * ratio));
      this.h = Math.max(1, Math.round(height * ratio));
      if (c.width !== this.w) c.width = this.w;
      if (c.height !== this.h) c.height = this.h;
      if (frame.cut) {
        this.render({ ...frame, orbit: frame.cut.from, cut: null, swap: null }, 0);
        this.layer ??= document.createElement("canvas");
        if (this.layer.width !== this.w) this.layer.width = this.w;
        if (this.layer.height !== this.h) this.layer.height = this.h;
        this.layer.getContext("2d", { alpha: false }).drawImage(c, 0, 0);
      }
      if (frame.mode === "preview") this.raceWorld.setup(frame);
      const cam = (frame.previewCamera ?? this.camera).update(frame, dt, this.raceWorld.scene);
      if (frame.mode === "reel" && frame.orbit?.height < .4)
        SeaRace.Underwater.lower(frame, cam);
      this.boat.diving = cam.underwater;
      const projection = perspective(cam.fov, this.w / this.h, 0.08, frame.track?.plan ? 790 : 555);
      this.focal = projection[5] * this.h * 0.5;
      if (frame.shift) {
        projection[8] = -frame.shift[0];
        projection[9] = -frame.shift[1];
      }
      const basis = view(cam.eye, cam.aim, cam.roll);
      this.matrix = multiply(projection, basis.matrix);
      if (frame.mode === "garage") this.garage(frame);
      else {
        this.raceWorld.render(this.c, frame, cam, basis, projection, this.matrix, this.wake);
      }
      if (frame.mode === "garage" && frame.swap) {
        // Paint both boats over the same moving room. The old model must
        // also cover pixels where the new version has no geometry.
        this.outgoing ??= new SeaRace.SoftwareModel();
        this.layer ??= document.createElement("canvas");
        if (this.layer.width !== this.w) this.layer.width = this.w;
        if (this.layer.height !== this.h) this.layer.height = this.h;
        const old = this.layer.getContext("2d", { alpha: false });
        old.drawImage(this.canvas, 0, 0);
        this.outgoing.draw(old, { ...frame, ...frame.swap.from }, dt, this.matrix);
        this.boat.draw(this.c, frame, dt, this.matrix);
        this.c.save();
        this.c.globalAlpha = frame.swap.weight;
        this.c.drawImage(this.layer, 0, 0);
        this.c.restore();
      } else {
        if (frame.mode !== "garage") {
          this.outgoing = null;
          this.layer = null;
        }
        this.boat.draw(this.c, frame, dt, this.matrix);
      }
      if (frame.cut) {
        this.c.save();
        this.c.globalAlpha = frame.cut.weight;
        this.c.drawImage(this.layer, 0, 0);
        this.c.restore();
      }
      if (cam.dive) {
        SeaRace.Underwater.tint(this.c, frame, cam);
      } else if (frame.mode !== "garage") {
        this.droplets(frame);
        if (frame.quality !== "lite") {
          const lens = SeaRace.sunlight.project(frame, cam, projection, basis);
          SeaRace.sunlight.paint(this.c, lens, this.raceWorld.target, this.boat);
        }
      }
      return cam;
    }

    garage(frame) {
      const { w, h, c } = this;
      // Perspective-correct video walls and the same server room remain
      // visible when WebGL is unavailable. The rider keeps full resolution.
      if (!this.studio) {
        const { Surface, Raster } = SeaRace.Raster;
        this.studio = new Raster();
        this.room = SeaRace.createWorkshop().batches.map((mesh) => ({
          surface: new Surface(mesh, frame.weather),
          placement: mesh.placement,
        }));
        this.dashboards = new SeaRace.Telemetry();
      }
      const room = this.studio;
      this.dashboards.update(frame);
      this.dashboards.time = frame.t;
      room.start(w, h, this.matrix);
      room.pixels.fill(0xff251709);
      for (const { surface, placement } of this.room)
        room.draw(surface, placement(frame.t, frame.orbit?.room), null, false, this.dashboards);
      room.present(c);
      const floor = this.project(0, 0.15, 0);
      if (!floor) return;
      const { x, y, s } = floor;
      const ry = clamp(frame.orbit.height / frame.orbit.distance, 0.16, 0.9);
      if (frame.tuning.neon && frame.orbit.x === 0)
        ellipse(c, x, y - 6, s * 1.22, s * 0.32 * ry, SeaRace.fleet.neon[frame.tuning.neon] + "a6");
    }

    releaseCourse() {
      this.raceWorld.scene=null;
      this.raceWorld.water.limit=null;
      this.raceWorld.clouds=null;
    }

    droplets(frame) {
      this.spray.draw(this, frame);
    }
  }
  return CanvasRenderer;
})();
