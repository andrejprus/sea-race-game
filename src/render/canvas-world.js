"use strict";

SeaRace.CanvasWorld = (() => {
  const { multiply, transform, identity } = SeaRace.math;
  const { Raster, Surface } = SeaRace.Raster;
  const { course } = SeaRace;
  const budgets = { low: 73000, medium: 119000, high: 179000, ultra: 288000 };

  class CanvasWorld {
    constructor() {
      this.target = new Raster();
      this.water = new SeaRace.CanvasSea();
    }

    setup({ track, weather, mode }) {
      const preview = mode === "preview";
      const route = track.index + "/" + Number(track.reverse);
      const key = route + "/" + (weather.front?.plan.key ?? weather.id);
      const current = this.scene;
      if (current?.key === key && current.preview === preview) return;
      if (current?.preview && current.route === route) {
        for (const site of current.sites) site.select(weather, preview);
        current.arch.select(weather, preview);
        for (const prop of Object.values(current.props)) prop.select(weather, preview);
        current.key = key;
        current.preview = preview;
        return;
      }
      const batches = SeaRace.createScenery(track).batches;
      // Keep geometry and all five lighting palettes through every round,
      // including replay seeks to a different round on this course.
      this.scene = {
        key,
        route,
        preview,
        sites: batches.map((b) => new Surface(b, weather, !b.matrix, preview)),
        start: track.path(0),
        arch: new Surface(course.gantry(track.width), weather, false, preview),
        markers: course.markers(track),
        props: Object.fromEntries(
          ["buoy", "sign", "lamp", "ramp", "chargePylon", "lightning", "passMarker"].map((k) => [
            k,
            new Surface(course[k](), weather, false, preview),
          ]),
        ),
        boats: new Map(),
      };
    }

    scenery(frame) {
      for (const site of this.scene.sites) this.target.draw(site, site.matrix?.(frame.t) || identity);
    }

    props(frame, cam) {
      const markers = [];
      course.place(frame, cam, this.scene, this.scene.props, markers);
      for (const m of markers) this.target.draw(m.mesh, m.model, m.paint);
    }

    pack(frame, cam) {
      const boats = this.scene.boats;
      for (const b of [...frame.racers.slice(1), frame.ghost]) {
        if (!b || b.finishTime !== null || Math.hypot(b.x - cam.eye[0], b.z - cam.eye[2]) > 148)
          continue;
        // The selected rival is composited at rider resolution in SoftwareModel.
        if (b.id && b.id === frame.follow) continue;
        const id = b.vehicle || 0;
        const jersey = SeaRace.fleet.jerseyNumber(b.id, frame);
        let model = boats.get(b.id);
        // Keep one prepared racing rig per rival, including the record ghost.
        if (model?.id !== id || model.jersey !== jersey) {
          const craft = SeaRace.createCraft(id % 3, true, jersey);
          if (id > 2) SeaRace.familyShape(id, craft.parts[0]);
          model = {
            id,
            jersey,
            pose: craft.pose,
            parts: craft.parts.map(
              (p) => new Surface(SeaRace.softwareDetail.coarse(p, 0.048), frame.weather),
            ),
            kit:
              id > 2
                ? new Surface(
                    SeaRace.softwareDetail.coarse(SeaRace.familyKit(id), 0.044),
                    frame.weather,
                  )
                : null,
          };
          boats.set(b.id, model);
        }
        const { y, roll, pitch } = SeaRace.weather.pose(b, frame.t, frame.weather.wave);
        const base = transform(b.x, y, b.z, b.yaw, roll, pitch);
        const matrices = model.pose(b, frame.t);
        for (let i = 0; i < model.parts.length; i++) {
          this.target.draw(model.parts[i], multiply(base, matrices[i]), frame.colors[b.id], !b.id);
        }
        if (model.kit) this.target.draw(model.kit, base, frame.colors[b.id], !b.id);
      }
    }

    render(ctx, frame, cam, basis, projection, vp, wake) {
      this.setup(frame);
      const { width, height } = ctx.canvas;
      const budget = (budgets[frame.quality] || budgets.high) * (frame.resolution || 1) ** 2;
      // Render water and scenery at the same density as the boat for stills.
      const ratio = frame.capture ? 1 : Math.min(1, Math.sqrt(budget / (width * height)));
      this.target.start(
        Math.max(1, Math.round(width * ratio)),
        Math.max(1, Math.round(height * ratio)),
        vp,
      );
      this.target.front = frame.weather.front;
      this.target.light = SeaRace.Raster.daylight(frame);
      this.scenery(frame);
      this.props(frame, cam);
      this.pack(frame, cam);
      this.water.trails(wake, frame);
      this.water.paint(this.target, frame, cam, basis, projection);
      this.target.present(ctx);
    }
  }
  return CanvasWorld;
})();
