"use strict";

SeaRace.CanvasWorld = (() => {
  const { multiply, transform, identity } = SeaRace.math;
  const { Raster, Surface } = SeaRace.Raster;
  const { course } = SeaRace;
  const budgets = { lite: 64000, low: 73000, medium: 119000, high: 179000, ultra: 288000 };

  class CanvasWorld {
    constructor() {
      this.target = new Raster();
      this.water = new SeaRace.CanvasSea();
      // The near-water reflection fades out at 65 m. Include a strip of
      // coastline behind it, without rasterizing the entire island twice.
      this.mirror = new Raster(84);
      this.mirrorVP = new Float32Array(16);
    }

    setup({ track, weather, mode }) {
      const preview = mode === "preview";
      const route = course.routeKey(track);
      const key = route + "/" + (weather.front?.plan.key ?? weather.id);
      const current = this.scene;
      if (current?.key === key && current.preview === preview) return;
      // Only a preview still owns all sky palettes. A race drops the
      // unused palettes, so switching weather must build a new surface.
      if (current?.preview && current.route === route && current.arch.skies) {
        for (const site of current.sites) site.select(weather, preview);
        current.arch.select(weather, preview);
        for (const prop of Object.values(current.props)) prop.select(weather, preview);
        current.key = key;
        current.preview = preview;
        return;
      }
      const world=SeaRace.courseCache.acquire(track);
      const {batches}=world;
      this.water.limit=world.limit;
      // Keep geometry and all five lighting palettes through every round,
      // including replay seeks to a different round on this course.
      this.scene = {
        key,
        route,
        viewpoint: world.viewpoint,
        preview,
        sites: batches.map((b) => new Surface(b, weather, !b.matrix&&!track.plan, preview, true)),
        start: track.path(0),
        arch: new Surface(world.gantry, weather, false, preview, true),
        markers: world.markers,
        stats: world.stats,
        audit: world.audit,
        props: Object.fromEntries(
          ["buoy", "buoyFar", "sign", "lamp", "ramp", "rampFar", "chargePylon", "lightning", "passMarker", ...Object.keys(SeaRace.hazardMeshes)].map((k) => [
            k,
            new Surface(course[k](track), weather, false, preview, true),
          ]),
        ),
        boats: new Map(),
      };
    }

    plane(height) {
      const vp=this.target.vp, reflected=this.mirrorVP;
      reflected.set(vp);
      for (let j=0; j<4; j++) {
        reflected[j+4]=-vp[j+4];
        reflected[j+12]+=2*height*vp[j+4];
      }
    }

    prepareReflection(frame) {
      const { mirror, mirrorVP, target } = this;
      mirror.start(Math.ceil(target.canvas.width * .6), Math.ceil(target.canvas.height * .6), mirrorVP);
      mirror.front = target.front;
      mirror.light = target.light;
      const base = frame.datum ?? frame.water?.config.base_water_height ?? 0;
      this.plane(base);
    }

    scenery(frame, cam) {
      const { target, mirror } = this;
      const base = frame.datum ?? frame.water?.config.base_water_height ?? 0;
      const clouds=this.clouds??=[];
      clouds.length=0;
      for (const site of this.scene.sites) {
        if(!SeaRace.staging.visible(site.visibility,frame,cam,target.canvas.height))continue;
        const m=site.matrix?.(frame.t, frame.water) || identity;
        if (!site.visibility && frame.quality === "lite" && site.matrix &&
            (m[12]-cam.eye[0])**2 + (m[14]-cam.eye[2])**2 > 110**2) continue;
        if(site.veil) {
          clouds.push({site,m,range:SeaRace.staging.distance(site.visibility,m,cam.eye)});
          continue;
        }
        target.draw(site,m);
        if (frame.quality === "lite"||site.visibility?.bed) continue;
        // The gantry can hide the shore in the direct view, but not in
        // its reflection. Test the coast and floating objects together.
        if (!site.matrix || (Math.abs(m[13]-base)<6 &&
            (m[12]-cam.eye[0])**2+(m[14]-cam.eye[2])**2 < 84**2)) mirror.draw(site,m);
      }
    }

    props(frame, cam) {
      const { target, mirror } = this;
      const base = frame.datum ?? frame.water?.config.base_water_height ?? 0;
      const markers = [];
      course.place(frame, cam, this.scene, this.scene.props, markers);
      for (const {mesh,model,paint,waterline} of markers) {
        target.draw(mesh,model,paint);
        if (frame.quality === "lite" || (model[12]-cam.eye[0])**2+(model[14]-cam.eye[2])**2 > 65**2) continue;
        this.plane(waterline ?? base);
        mirror.draw(mesh,model,paint);
      }
    }

    pack(frame, cam) {
      const { target, mirror } = this;
      const boats = this.scene.boats;
      for (const b of [...frame.racers, frame.ghost]) {
        if (!b || (b.id && b.finishTime != null)) continue;
        const distance = Math.hypot(b.x - cam.eye[0], b.z - cam.eye[2]);
        const ghost = b === frame.ghost;
        const reflect = frame.quality !== "lite" && !ghost && distance < 40;
        // The player and selected rival have a detailed separate pass.
        const draw = ghost || (b.id && b.id !== frame.follow);
        if (distance > 148 || (!draw && !reflect)) continue;
        const id = b.id || ghost ? b.vehicle || 0 : frame.vehicle;
        const jersey = SeaRace.fleet.jerseyNumber(b.id, frame);
        const key = ghost ? -1 : b.id;
        let model = boats.get(key);
        // Keep one prepared racing rig per rival, including the record ghost.
        const detached = SeaRace.createCraft.separateParts(b);
        if (model?.id !== id || model.jersey !== jersey || model.detached !== detached) {
          const craft = SeaRace.createCraft.forDisplay(id, true, jersey, null, null, detached,
            b.id && !ghost ? frame.gridModels?.[b.id] : null);
          model = {
            id,
            jersey,
            detached,
            pose: craft.pose,
            parts: craft.parts.map(
              (p) => new Surface(SeaRace.softwareDetail.coarse(p, 0.048), frame.weather),
            ),
            kit:
              id > 2
                ? new Surface(
                    SeaRace.softwareDetail.coarse(craft.kit ?? SeaRace.familyKit(id), 0.044),
                    frame.weather,
                  )
                : null,
          };
          boats.set(key, model);
        }
        const { y, roll, pitch, surface } = SeaRace.weather.pose(b, frame.t, frame.water ?? frame.weather.wave);
        if (reflect) this.plane(surface);
        const base = transform(b.x, y, b.z, b.yaw, roll, pitch);
        const riderBase = SeaRace.createCraft.riderFrame(b, base);
        const matrices = model.pose(b, frame.t);
        for (let i = 0; i < model.parts.length + Number(!!model.kit); i++) {
          const kit = i === model.parts.length;
          const mesh = kit ? model.kit : model.parts[i];
          const world = kit ? base : multiply(i < 2 ? base : riderBase, matrices[i]);
          if (draw) target.draw(mesh, world, frame.colors[b.id], ghost);
          if (reflect) mirror.draw(mesh, world, frame.colors[b.id]);
        }
      }
    }

    render(ctx, frame, cam, basis, projection, vp, wake) {
      this.setup(frame);
      const { width, height } = ctx.canvas;
      frame.aspect=width/Math.max(1,height);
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
      const {palette,sun,clouds,night}=frame.weather;
      const rgb = c => c.map(v=>255*v);
      this.target.sky={
        horizon:rgb(palette[0]),zenith:rgb(palette[1]),water:rgb(palette[5]),
        sun,power:night ? 12 : 103*(1-clouds*.69),forward:basis.forward,
        right:basis.side.map(x=>x/projection[0]),up:basis.up.map(x=>x/projection[5]),
      };
      const reflect = frame.quality !== "lite";
      if (reflect) this.prepareReflection(frame);
      this.scenery(frame, cam);
      this.props(frame, cam);
      this.pack(frame, cam);
      const meter = SeaRace.device.meter;
      const surfaceStart = meter ? performance.now() : 0;
      this.water.trails(wake, frame);
      this.water.paint(this.target, frame, cam, basis, projection, reflect ? this.mirror : null);
      if (wake.air?.count) this.water.bubbles(this.target, frame, projection, wake.air);
      if (meter) meter.waterMs = performance.now() - surfaceStart;
      if(this.clouds.length){
        this.clouds.sort((a,b)=>b.range-a.range);
        for(const {site,m} of this.clouds)this.target.draw(site,m,null,false,null,this.water.samples);
      }
      this.target.present(ctx);
    }
  }
  return CanvasWorld;
})();
