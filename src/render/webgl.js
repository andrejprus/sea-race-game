"use strict";

SeaRace.WebGLRenderer = (() => {
  const { Program, Mesh, Target, noise, coast } = SeaRace.device;
  const { scale, add, identity, multiply, view, perspective } = SeaRace.math;
  const { course, shaders } = SeaRace;
  const WAKE_EXTENT = 100;
  const dryGear = [0, 0, 0, 0];
  const qualityOptions = {
    lite: { maxPixels: 780000, ratio: 1, detail: 0, reflect: 256, shadow: 384, wake: 384 },
    low: { maxPixels: 880000, ratio: 1, detail: .25, reflect: 384, shadow: 768, wake: 512 },
    medium: { maxPixels: 1680000, ratio: 1.35, detail: .5, reflect: 640, shadow: 1280, wake: 768 },
    ultra: { maxPixels: 8294400, ratio: 2, detail: 1, reflect: 1440, shadow: 3072, wake: 1536 },
    high: { maxPixels: 3000000, ratio: 1.72, detail: .75, reflect: 960, shadow: 2048, wake: 1024 },
  };

  function sceneQuality(setting, tier) {
    if (setting === "off") return null;
    if (setting === "low") return qualityOptions.low;
    if (setting === "high") return qualityOptions.ultra;
    return tier.detail ? tier : null;
  }

  class WebGLRenderer {
    constructor(gl, wake) {
      this.gl = gl;
      this.maxTarget = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
      this.canvas = gl.canvas;
      this.wake = wake;
      this.camera = new SeaRace.Camera();
      this.name = "WebGL 2";
      this.programs = Program.batch(gl, {
        cloud: ["cloud light", shaders.fullScreen, shaders.atmosphere + SeaRace.clouds.march],
        sky: ["sky", shaders.fullScreen, shaders.skyFragment],
        shore: ["shore height", shaders.shoreVertex, shaders.shoreFragment],
        probe: ["shore reflections", shaders.fullScreen, shaders.probeFragment],
        solid: ["surface", shaders.solidVertex, shaders.solidFragment],
        depth: ["shadows", shaders.depthVertex, shaders.depthFragment],
        ribbon: ["wake", shaders.ribbonVertex, shaders.ribbonFragment],
        sea: ["ocean", shaders.oceanVertex, shaders.oceanFragment],
        veil: ["water sheets", shaders.sheetsVertex, shaders.sheetsFragment],
        spray: ["spray", shaders.sprayVertex, shaders.sprayFragment],
        bubbles: ["bubbles", shaders.bubbleVertex, shaders.bubbleFragment],
      });
      this.noise = noise(gl);
      shaders.waterDetail?.initialize(gl, this.programs.sea);
      SeaRace.clouds.initialize(gl, this.programs);
      this.coastReady = SeaRace.coastMaterials.initialize(gl, this.programs.solid);
      this.sunMap = new SeaRace.SunMap(gl, this.programs);
      this.workshopLight = new SeaRace.finishes.Workshop(gl, this.programs.solid);
      this.shoreProbe = new SeaRace.ShoreProbe(gl);
      // An explicit triangle keeps attribute 0 active on desktop GL drivers.
      this.screen = new Mesh(gl, { vertices: new Float32Array([-1, -1, 3, -1, -1, 3]) }, [2]);
      this.glow = new SeaRace.Glow(gl, this.screen);
      this.sunFlare = new SeaRace.SunFlare(gl, this.screen);
      this.refraction = new SeaRace.Refraction(gl, this.glow);
      this.swap = new SeaRace.WorkshopBlend(gl, this.screen);
      this.sheets = new SeaRace.SpraySheets();
      this.veil = new Mesh(gl, this.sheets, [3, 2, 3], true);
      this.drops = new Mesh(gl, { vertices: wake.particles }, [4, 4, 4], true);
      this.ribbons = new Mesh(gl, { vertices: wake.ribbon }, [4, 4], true);
      this.rimData = new Float32Array((64 + SeaRace.FoamField.quads + SeaRace.DropRipples.quads) * 6 * 8);
      this.rims = new Mesh(gl, { vertices: this.rimData }, [4, 4], true);
      this.buoy = new Mesh(gl, course.buoy());
      this.buoyFar = new Mesh(gl, course.buoyFar());
      this.pier = new Mesh(gl, course.pier());
      this.cargo = new Mesh(gl, course.cargo());
      this.sign = new Mesh(gl, course.sign());
      this.ramp = new Mesh(gl, course.ramp());
      this.rampFar = new Mesh(gl, course.rampFar());
      this.lamp = new Mesh(gl, course.lamp());
      this.chargePylon = new Mesh(gl, course.chargePylon());
      this.lightning = new Mesh(gl, course.lightning());
      this.passMarker = new Mesh(gl, course.passMarker());
      this.models = new SeaRace.Models(gl);
      this.scene = null;
    }

    target(current, unit, width, height, depth = true) {
      if (current && current.width === width && current.height === height) return current;
      current?.dispose();
      return width ? new Target(this.gl, unit, width, height, depth) : null;
    }

    quality(key, waveDetail = key, settings, garage = false) {
      if (!this.waterGrid || this.waterGrid.quality !== waveDetail) {
        const grid = new SeaRace.WaterGrid(waveDetail);
        const sheet = new Mesh(this.gl, grid, [3, 2, 3], true);
        this.sheet?.dispose();
        this.waterGrid = grid;
        this.sheet = sheet;
      }
      const q = qualityOptions[key] || qualityOptions.medium;
      // Workshop floor and lighting are independent of race preferences.
      const probing = !garage && q === qualityOptions.low && (settings?.reflections ?? "auto") === "auto";
      const mirror = garage ? q : probing ? null : sceneQuality(settings?.reflections, q);
      const shadow = garage ? q : sceneQuality(settings?.shadows, q);
      if (q === this.q && mirror === this.mirrorTier && shadow === this.shadowTier && probing === this.probing) return;
      if (this.probing && !probing) this.shoreProbe.release();
      this.probing = probing;

      const width = Math.min(this.maxTarget, mirror?.reflect ?? 0);
      const size = Math.min(this.maxTarget, shadow?.shadow ?? 0);
      this.reflection = this.target(this.reflection, 1, width, Math.round(width * .6));
      this.shadow = this.target(this.shadow, 3, size, size);
      this.field = this.target(this.field, 4, q.wake, q.wake, false);
      if (!shadow?.detail) this.sunMap.resize(1);
      this.workshopLight.trim(q.detail);
      this.q = q;
      this.mirrorTier = mirror;
      this.shadowTier = shadow;
    }

    resize(resolution = 1, capture = false, fitting = false, fixed = false) {
      const c = this.canvas;
      // In Auto a tier can change both DPR and the pixel limit. Lock both
      // at the initial medium budget while other effects keep adapting.
      const q = fixed ? qualityOptions.medium : this.q;
      // The game fills the viewport. Reading clientWidth after updating
      // the HUD forces synchronous layout on every frame in Chromium.
      const width = c.id === "game" ? innerWidth : c.clientWidth;
      const height = c.id === "game" ? innerHeight : c.clientHeight;
      // Lift only the image budget for a still. Keep the existing water, shadows and textures.
      const pixels = capture ? Math.max(q.maxPixels, qualityOptions.high.maxPixels) : q.maxPixels;
      // The fitting view has fine edges much smaller than one CSS pixel.
      // Sample above native density on a desktop, within this tier's limit.
      const density = devicePixelRatio || 1;
      const extra = fitting && !capture ? .6 * q.detail : 0;
      const ratio =
        resolution *
        Math.min(
          extra ? Math.max(1 + extra, density) : density,
          capture ? qualityOptions.ultra.ratio : Math.min(qualityOptions.ultra.ratio, q.ratio + extra),
          Math.sqrt(pixels / Math.max(1, width * height)),
        );
      const w = Math.max(1, Math.round(width * ratio));
      const h = Math.max(1, Math.round(height * ratio));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    }

    releaseCourse() {
      const {gl,scene}=this;
      if(!scene)return;
      for(const b of scene.batches)b.mesh?.dispose();
      scene.arch.dispose();
      gl.deleteTexture(scene.coast);
      gl.deleteTexture(scene.limit);
      for(const kind of ["rock","shore","barrier"]){
        this[kind]?.dispose();
        this[kind]=null;
      }
      this.clouds=null;
      this.scene=null;
    }

    loadTrack(track) {
      const route = course.routeKey(track);
      if (route === this.scene?.route) return;
      const { gl } = this;
      this.releaseCourse();
      for (const kind of ["rock", "shore", "barrier"]) {
        this[kind] = new Mesh(gl, course[kind](track));
      }
      const world = SeaRace.courseCache.acquire(track);
      for (const {x,z,radius} of track.hazards?.fixed ?? [])
        world.shores.push({x, z, r:radius*.94});
      const { size, data } = world.limit;
      this.scene = {
        route,
        viewpoint: world.viewpoint,
        limitSize: size,
        batches: world.batches.map(batch=>{
          const tier=batch.visibility?.lod;
          const detail=tier===0||tier===1;
          return {mesh:detail?null:Mesh.scenery(gl,batch),geometry:detail?batch:null,
            bytes:batch.vertices.byteLength+batch.indices.byteLength,lastSeen:0,
            matrix:batch.matrix,visibility:batch.visibility,veil:batch.veil};
        }),
        frame:0,detailBytes:0,
        audit:world.audit,
        stats:world.stats,
        coast: coast(gl, world.shores,Math.max(640,size)),
        limit: SeaRace.device.texture(gl, 13, size, size, data),
        markers: world.markers,
        arch: new Mesh(gl, world.gantry),
        start: track.path(0),
      };
      // Unit two is shared with the sea pass. The terrain projection costs
      // one extra draw per track, with no camera-dependent texture rebuilds.
      this.shoreAtlas ??= new Target(gl, 2, 512, 512);
      this.shoreAtlas.bind();
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      this.programs.shore.use();
      // Stable coarse outlines are shared by all tiers of the shore atlas.
      for (const b of this.scene.batches)
        if (b.mesh&&!b.veil&&!b.matrix&&!b.visibility?.bed)b.mesh.draw();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.shoreAtlas.color);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    reset() {
      this.camera.reset();
      this.models.reset();
    }

    workshop(frame, readings) {
      if (!this.shop) {
        this.dashboards = new SeaRace.Telemetry(this.gl);
        this.shop = SeaRace.createWorkshop().batches.map((b) => ({
          mesh: new Mesh(this.gl, b),
          placement: b.placement,
          harbour: b.harbour,
        }));
      }
      this.dashboards.update(readings);
      const craft = this.models.parts(frame.racers[0], frame.vehicle, frame.colors[0], frame);
      const list = this.shop.map(({ mesh, placement, harbour }) => ({
        mesh,
        harbour,
        model: placement(frame.t, frame.orbit?.room),
      }));
      return { list: list.concat(craft), craft };
    }

    objects(frame, camera) {
      const { t, racers, vehicle, colors } = frame;
      const { batches } = this.scene;
      const sequence=++this.scene.frame;
      const budget=(frame.quality==="lite"?4:10)*1024*1024;
      frame.aspect=this.canvas.width/Math.max(1,this.canvas.height);
      const clouds=this.clouds??=[];
      clouds.length=0;
      const list = [];
      for (const batch of batches) {
        if(!SeaRace.staging.visible(batch.visibility,frame,camera,this.canvas.height)){
          if(batch.geometry&&batch.mesh&&sequence-batch.lastSeen>(this.scene.detailBytes>budget?45:360)){
            batch.mesh.dispose();
            this.scene.detailBytes-=batch.bytes;
            batch.mesh=null;
          }
          continue;
        }
        if(!batch.mesh){
          batch.mesh=Mesh.scenery(this.gl,batch.geometry);
          this.scene.detailBytes+=batch.bytes;
        }
        batch.lastSeen=sequence;
        const model = batch.matrix ? batch.matrix(t, frame.water) : identity;
        // Only animated scenery. Course markers and obstacles are placed below.
        if (!batch.visibility && batch.matrix && frame.quality === "lite" &&
            (model[12]-camera.eye[0])**2 + (model[14]-camera.eye[2])**2 > 110**2) continue;
        if(batch.veil)clouds.push({mesh:batch.mesh,model,range:SeaRace.staging.distance(batch.visibility,model,camera.eye)});
        else list.push({mesh: batch.mesh, model, bed:batch.visibility?.bed});
      }
      const near = (p, r) => (p.x - camera.eye[0]) ** 2 + (p.z - camera.eye[2]) ** 2 < r * r;
      course.place(frame, camera, this.scene, this, list);
      // With both secondary views off, discard boats fully behind
      // the camera. Test the entire range of the rider and hull together.
      const dx = camera.aim[0] - camera.eye[0], dy = camera.aim[1] - camera.eye[1];
      const dz = camera.aim[2] - camera.eye[2], back = -5 * Math.hypot(dx, dy, dz);
      const wetness = frame.mode === "preview" ? null : (this.wake?.playbackFoam || this.wake?.foamFilm)?.wetness;
      for (const b of racers) {
        if (!near(b, 152) || (b.id && b.finishTime !== null)) continue;
        if (!this.reflection && !this.shadow && b.id && !b.fallen && b.id !== frame.follow &&
            (b.x-camera.eye[0])*dx + (b.hullY-camera.eye[1])*dy + (b.z-camera.eye[2])*dz < back) continue;
        const parts = this.models.parts(b, b.id ? b.vehicle : vehicle, colors[b.id], frame);
        parts[0].wetness = wetness?.sample(b.id, t) || dryGear;
        if (this.reflection) {
          const level = SeaRace.weather.height(b.x, b.z, t, frame.water ?? frame.weather.wave);
          for (const part of parts) part.waterline = level;
        }
        list.push(...parts);
      }
      return list;
    }

    drawBatch(program, objects, shadow = false, mirrorLevel = null, vp = null) {
      let paint = null,
        plane,
        region = -1;
      for (const item of objects) {
        if (item.transparent && shadow) continue;
        if(item.bed&&(shadow||mirrorLevel!==null))continue;
        if (mirrorLevel !== null && plane !== (item.waterline ?? null)) {
          plane = item.waterline ?? null;
          // Shift only the mirrored projection. Lighting and clipping
          // still use the unmodified model at its physical position.
          if (plane === null) program.vec2("mirrorPlane", 0, mirrorLevel - .12);
          else program.vec2("mirrorPlane", 2 * (mirrorLevel - plane), plane - .025);
        }
        if (!shadow && item.wetness) {
          const w = item.wetness;
          program.vec4("gearWet", w[0], w[1], w[2], w[3]);
        }
        if (!shadow && region !== (item.region || 0)) {
          region = item.region || 0;
          program.int("region", region);
        }
        if (!shadow && item.paint && paint !== item.paint) {
          program.vec3("paint", item.paint);
          paint = item.paint;
        }
        if (vp && item.mesh.extent) {
          const rise = mirrorLevel !== null && plane !== null ? 2 * (mirrorLevel - plane) : 0;
          if (item.mesh.outside(vp, item.model, rise)) continue;
        }
        program.matrix("model", item.model);
        if (item.transparent) {
          const gl = this.gl;
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(false);
          item.mesh.draw();
          gl.depthMask(true);
          gl.disable(gl.BLEND);
        } else if (vp && item.mesh.bounds && item.model === identity) item.mesh.drawVisible(vp);
        else item.mesh.draw();
      }
    }

    // Stamp a narrow ring into the existing foam map at the actual position
    // of each float. No extra texture lookups in the ocean shader.
    floatRims(center, time, objects) {
      let i = 0;
      const data = this.rimData;
      const add = (x, z, radius) => {
        if (Math.abs(x-center[0]) > 52 || Math.abs(z-center[1]) > 52 || i >= 64 * 6 * 8) return;
        const phase = time*2.9 + x*.43 + z*.21;
        for (const corner of [0,1,2,2,1,3]) {
          const u = (corner&1)*2-1, v = (corner&2)-1;
          data[i++] = x+u*radius*1.9;
          data[i++] = z+v*radius*1.9;
          data[i++] = u;
          data[i++] = v;
          data[i++] = .79;
          data[i++] = radius;
          data[i++] = phase;
          data[i++] = -4;
        }
      };
      for (const {mesh,model:m} of objects) {
        if (mesh === this.buoy || mesh === this.buoyFar) add(m[12],m[14],.73);
        else if (mesh === this.cargo) add(m[12],m[14],.57);
        else if (mesh === this.chargePylon) add(m[12],m[14],.38);
        else if (mesh === this.sign) {
          add(m[12]-.72*m[0],m[14]-.72*m[2],.36);
          add(m[12]+.72*m[0],m[14]+.72*m[2],.36);
        }
      }
      return i/8;
    }

    drawWake(center, time, objects) {
      const { gl, programs, field, wake } = this;
      field.bind();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      let rims = this.floatRims(center, time, objects);
      const film = wake.playbackFoam || wake.foamFilm;
      if (film && this.q.detail) rims = film.write(this.rimData, rims, center, time, this.q.detail);
      if (wake.returns?.count && this.q?.detail) rims = wake.returns.write(this.rimData, rims, time, this.q.detail);
      if (!rims && !wake.impacts.hits.length && !wake.impacts.ripples.length &&
          !wake.eddyCount && !wake.bubbleCount && !wake.trails.some(trail => trail.samples.length)) return;
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      const p = programs.ribbon.use();
      p.vec3("wakeArea", center);
      p.float("foamLife", wake.foamLife);
      if (rims) {
        this.rims.update(this.rimData, rims);
        this.rims.draw(gl.TRIANGLES, 0, rims);
      }
      const ranges = [];
      const count = wake.ribbons(time, (first, n) => ranges.push([first, n]));
      this.ribbons.update(wake.ribbon, count);
      for (const [first, n] of ranges) this.ribbons.draw(gl.TRIANGLE_STRIP, first, n);
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }

    drawShadow(objects, frame, b) {
      const { gl, programs, shadow } = this;
      const garage = frame.mode === "garage";
      if (!garage) this.sunMap.update(this.scene, frame.weather.sun, this.shadowTier.detail);
      const span = garage ? 4 : 44;
      const center = garage
        ? [0, 0.65, 0]
        : [b.x + 10 * Math.sin(b.yaw), 0, b.z + 10 * Math.cos(b.yaw)];
      // The centre sits halfway between the near and far planes. Map the
      // light's view-space depths [0, -2 * reach] onto clip space [-1, 1].
      const reach = 112;
      const light = view(add(center, scale(frame.weather.sun, reach)), center);
      const projection = new Float32Array([
        1 / span,
        0,
        0,
        0,
        0,
        1 / span,
        0,
        0,
        0,
        0,
        -1 / reach,
        0,
        0,
        0,
        -1,
        1,
      ]);
      this.lightVP = multiply(projection, light.matrix);
      shadow.bind();
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      const program = programs.depth.use();
      program.matrix("VP", this.lightVP);
      this.drawBatch(program, objects, true, null, this.lightVP);
    }

    environment(program, frame, eye, reflected=false) {
      const p = program.use();
      const { weather: w, t } = frame;
      const [horizon, zenith, cloud, light, deep, shallow] = w.palette;
      p.vec3("eye", eye);
      p.float("immersion",reflected?0:SeaRace.venueLight.immersion(frame,eye));
      p.vec3("sun", w.sun);
      p.vec3("horizon", horizon);
      p.vec3("zenith", zenith);
      p.vec3("cloudColor", cloud);
      p.vec3("sunColor", light);
      p.vec3("deep", deep);
      p.vec3("shallow", shallow);
      p.vec4("climate", w.clouds, Number(w.night || 0), w.fog, frame.reduceMotion ? 0 : w.lightning);
      p.vec4("elements", w.rain || 0, w.snow || 0, Number(w.aurora || 0), w.wave);
      p.vec2("frontLight", w.strike || 0, w.heat || 0);
      p.vec2("wind", w.windX, w.windZ);
      const path = SeaRace.forecast.transport(w, t);
      p.vec2("transport", path[0], path[1]);
      p.float("t", t);
      p.int("noiseMap", 0);
      p.int("shadowMap", this.shadow ? 3 : 0);
      p.matrix("lightVP", this.lightVP);
      p.float("shadowTexel", this.shadow ? 1 / this.shadow.width : 0);
      return p;
    }

    drawScene(frame, objects, camera, projection, mirror = false, harbour = false) {
      const { gl, programs } = this;
      const eye = camera.eye.slice(),
        aim = camera.aim.slice();
      if (harbour) {
        // Water outside the window sits 17 cm above the workshop floor.
        eye[1] = 0.34 - eye[1];
        aim[1] = 0.34 - aim[1];
      }
      if (mirror) {
        const level = frame.datum ?? frame.water?.config.base_water_height ?? 0;
        eye[1] = 2 * level - eye[1];
        aim[1] = 2 * level - aim[1];
      }
      const basis = view(eye, aim, mirror ? -camera.roll : camera.roll);
      const vp = multiply(projection, basis.matrix);
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      if (camera.seabed && !this.glow.opaque.enabled) {
        // Without scene depth, the volume cannot distinguish distant land
        // above the waves from nearby fish. Use deep water as the backdrop.
        gl.clearBufferfv(gl.COLOR, 0, [...frame.weather.palette[4], 1]);
        return vp;
      }
      gl.disable(gl.DEPTH_TEST);
      if (frame.mode !== "garage") {
        const sky = this.environment(programs.sky, frame, eye, mirror);
        const offset = add(
          scale(basis.side, projection[8] / projection[0]),
          scale(basis.up, projection[9] / projection[5]),
        );
        const row = (mirror ? -1 : 1) / (1 + Math.abs(projection[9]));
        sky.vec2("cloudRows", row, row * projection[9]);
        sky.float("skySite", frame.track?.index || 0);
        sky.vec3("forward", add(basis.forward, offset));
        sky.vec3("side", scale(basis.side, 1 / projection[0]));
        sky.vec3("up", scale(basis.up, 1 / projection[5]));
        this.screen.draw();
      }
      gl.enable(gl.DEPTH_TEST);
      const solid = this.environment(programs.solid, frame, eye, mirror);
      solid.float("raceSite", frame.track?.index || 0);
      solid.matrix("VP", vp);
      const landscape = frame.mode !== "garage" && !mirror;
      const base=frame.water?.config.base_water_height??0;
      const tone=frame.track?.plan?.geography.water;
      const level=frame.datum??base;
      solid.float("seaLevel",level);
      solid.vec2("waterLoss",tone?.extinction??0,level);
      solid.float("detailTier", this.q.detail);
      solid.int("shoreMap", landscape ? 2 : 0);
      if (landscape) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, this.shoreAtlas.color);
      }
      solid.int("mirror", mirror ? 1 : 0);
      solid.int("ghost", 0);
      this.models.uniforms(solid, frame);
      // In races the shared shader still requires a complete texture.
      solid.int("diagnostics", frame.mode === "garage" ? 11 : 0);
      solid.int("studio", frame.mode === "garage" ? 1 : 0);
      solid.int("floorMap", mirror || !this.reflection ? 0 : 1);
      const usePort = !!this.harbourVP && !harbour && !mirror && frame.mode === "garage";
      solid.int("portPass", harbour ? 1 : 0);
      solid.int("portMap", usePort ? 15 : 0);
      solid.int("portLight", usePort ? 1 : 0);
      if (usePort) solid.matrix("portVP", this.harbourVP);
      if (!mirror && !harbour && !camera.probe && frame.mode === "garage")
        solid.matrix("reflectionVP", this.mirrorVP);
      this.drawBatch(solid, objects, false, mirror ? level : null, vp);
      return vp;
    }

    drawGarage(frame, readings, camera, projection) {
      const { gl, canvas } = this;
      this.models.prepare(frame);
      const { list, craft } = this.workshop(frame, readings);
      this.drawShadow(craft, frame, frame.racers[0]);
      gl.clearColor(0.027, 0.053, 0.099, 1);
      this.harbourVP = null;
      this.workshopLight.capture(this, frame, list, craft);
      // The room occludes the water on the far half of the orbit.
      if (frame.quality !== "lite" && camera.eye[2] > camera.aim[2] - 0.1) {
        this.harbourSurface ??= new Target(gl, 15, 640, 384);
        this.harbourSurface.bind();
        this.harbourVP = this.drawScene(
          frame,
          list.filter((item) => item.harbour),
          camera,
          projection,
          false,
          true,
        );
      }
      this.reflection.bind();
      this.mirrorVP = this.drawScene(frame, list, camera, projection, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      this.drawScene(frame, list, camera, projection);
    }
    render(frame, dt) {
      const { gl, canvas, programs, wake } = this;
      if (gl.isContextLost()) return;
      const garage = frame.mode === "garage";
      this.quality(frame.quality, SeaRace.WaterGrid.detail(frame), frame.lightSettings, garage);
      const fitting = garage && frame.rider;
      // Keep the governor's last race scale for the next start. A close
      // player replay and the fitting use the full budget of the current tier.
      const close = frame.mode === "reel" && !frame.follow && frame.orbit?.distance < 4;
      this.resize(fitting || close ? 1 : frame.resolution, frame.capture, fitting, frame.fixedResolution);
      if (garage && frame.cut) {
        this.render({ ...frame, orbit: frame.cut.from, cut: null, swap: null }, 0);
        this.swap.store();
      }
      if (!garage) this.loadTrack(frame.track);
      frame.motionDt = dt;
      const { width: w, height: h } = canvas;
      const aspect = w / h, near = .085;
      const camera = (frame.previewCamera ?? this.camera).update(frame, dt, this.scene);
      if (frame.mode === "reel" && frame.orbit?.height < .4)
        SeaRace.Underwater.lower(frame, camera, this.reef?.parcel, aspect, near);
      const simpleBed = frame.quality === "lite" || frame.quality === "low";
      if (this.reef && (!camera.seabed || this.reef.parcel.simple !== simpleBed)) {
        this.reef.dispose();
        this.reef = null;
      }
      if (camera.seabed) {
        this.reef ??= new SeaRace.Reef(gl, simpleBed);
        this.reef.prepare(frame, camera);
        SeaRace.Underwater.followBed(camera, this.reef.parcel);
      }
      if (this.dive && !camera.dive) {
        this.dive.release(frame.mode !== "reel");
        if (frame.mode !== "reel") this.dive = null;
      }
      const projection = perspective(camera.fov, aspect, near, frame.track?.plan ? 790 : 555);
      if (frame.shift) {
        projection[8] = -frame.shift[0];
        projection[9] = -frame.shift[1];
      }
      if (garage) {
        if (frame.swap) {
          this.drawGarage({ ...frame, ...frame.swap.from, motionDt: 0 }, frame, camera, projection);
          this.swap.store();
        }
        this.drawGarage(frame, frame, camera, projection);
        if (frame.swap) this.swap.paint(frame.swap.weight);
        if (frame.cut) this.swap.paint(frame.cut.weight);
        this.glow.run(frame);
        return camera;
      }
      this.swap.release();
      this.models.prepare(frame);
      const objects = this.objects(frame, camera);
      const player = frame.racers[0];
      const focus = frame.racers[frame.follow ?? 0];
      const center = [Math.round(focus.x * 10) / 10, Math.round(focus.z * 10) / 10, 1 / WAKE_EXTENT];
      this.drawWake(center, frame.t, objects);
      // Contact silhouettes live in the wake field. Neither of the
      // two optional passes is required to keep spray and foam visible.
      let reflected = identity;
      if (!this.shadow) this.lightVP = identity;
      else this.drawShadow(objects, frame, focus);
      SeaRace.clouds.draw(this, frame, camera, projection);
      if (this.probing && camera.dive !== 1) this.shoreProbe.update(this, frame, focus);
      if (this.reflection && camera.dive !== 1) {
        this.reflection.bind();
        reflected = this.drawScene(frame, objects, camera, projection, true);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.glow.begin(frame, camera);
      gl.viewport(0, 0, w, h);
      const vp = this.drawScene(frame, objects, camera, projection);
      if (camera.seabed) this.reef.draw(frame, camera, vp);
      const meter = SeaRace.device.meter;
      const surfaceStart = meter ? performance.now() : 0;
      const mesh = this.waterGrid.update(frame, vp);
      this.sheet.update(mesh.vertices, mesh.count);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const air = wake.air;
      const count = air?.count && air.prepare(frame);
      if (count) {
        this.bubbles ??= new Mesh(gl, air, [4, 1], true);
        const p = programs.bubbles.use();
        p.matrix("VP", vp);
        p.float("scale", projection[5] * h);
        p.float("night", Number(frame.weather.night || 0));
        this.bubbles.update(air.vertices, count);
        gl.depthMask(false);
        this.bubbles.draw(gl.POINTS, 0, count);
        gl.depthMask(true);
      }
      const sea = this.environment(programs.sea, frame, camera.eye);
      sea.matrix("VP", vp);
      sea.matrix("reflected", reflected);
      sea.int("mirrored", this.reflection ? 1 : 0);
      sea.float("mirrorDetail", this.mirrorTier?.detail ?? 0);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.scene.coast);
      sea.int("coast", 2);
      const strength = course.limitStrength(frame.track, focus);
      // Unit 13 belongs to the transition layer in the workshop only.
      if (strength > 0) {
        gl.activeTexture(gl.TEXTURE0 + 13);
        gl.bindTexture(gl.TEXTURE_2D, this.scene.limit);
        sea.vec3("limitLight", course.limitLight(frame));
      }
      sea.int("limitMap", strength > 0 ? 13 : 0);
      sea.vec4("limitInfo", strength, 1 / this.scene.limitSize, focus.x, focus.z);
      sea.int("wakeMap", 4);
      sea.vec3("wakeArea", center);
      sea.float("seaLevel", frame.datum ?? frame.water?.config.base_water_height ?? 0);
      const optical=frame.optics;
      const look = frame.waterLook || SeaRace.waterProfiles.neutral;
      sea.vec4("waterResponse", ...look.response);
      sea.vec3("bedAbsorption", look.absorption);
      sea.float("foamGain", look.foam * (frame.water?.config.wave_foam_intensity ?? 1) * (optical?.deposit[3] ?? 1));
      sea.vec4("optics",...(optical?.optics??[1,.17,.48,0]));
      sea.vec4("deposit",...(optical?.deposit??[0,0,0,1]));
      sea.vec4("basinDrift",...(optical?.drift??[0,0,0,0]));
      sea.vec4("bankFines",...(optical?.fines??[1,1,1,0]));
      sea.vec3("spindrift",optical?.spray??[1,1,1]);
      sea.float("coastScale",1/Math.max(640,this.scene.limitSize));
      SeaRace.flow.uniforms(sea,frame.flow);
      sea.float("detailTier", this.q.detail);
      const shadows = frame.racers.filter((b) => b.jump < 0.55 && (!b.id || b.finishTime === null));
      sea.vec3("neon", player.jump < 0.55 ? this.models.glow : [0, 0, 0]);
      sea.int("hullCount", shadows.length);
      for (const b of shadows) {
        sea.vec4("hulls[" + shadows.indexOf(b) + "]", b.x, b.z, Math.sin(b.yaw), Math.cos(b.yaw));
      }
      shaders.waterDetail?.prepare(sea, this.glow, this.q.detail, shadows, wake.trails, frame.lightSettings, projection, camera.dive);
      this.shoreProbe.bind(sea);
      if (camera.dive !== 1) this.sheet.draw();
      if (meter) meter.waterMs = performance.now() - surfaceStart;
      gl.depthMask(false);
      if(this.clouds.length) {
        this.clouds.sort((a,b)=>b.range-a.range);
        this.drawBatch(programs.solid.use(),this.clouds);
      }
      if (frame.ghost) {
        const ship = frame.ghost;
        const ghost = this.models.parts(ship, ship.vehicle, [0.16, 0.85, 1], frame, true);
        const solid = programs.solid.use();
        solid.int("ghost", 1);
        gl.enable(gl.CULL_FACE);
        this.drawBatch(solid, ghost);
        gl.disable(gl.CULL_FACE);
      }
      if (wake.count && camera.dive !== 1) {
        const n = frame.quality === "lite" ? 0 : this.sheets.update(wake, frame.t, frame.weather, frame.water);
        if (n) {
          const material = programs.veil.use();
          material.matrix("VP", vp);
          material.int("noiseMap", 0);
          material.vec3("shallow", frame.weather.palette[5]);
          material.vec3("skyLight", frame.weather.palette[3]);
          material.float("night", Number(frame.weather.night || 0));
          material.vec3("eye", camera.eye);
          this.veil.update(this.sheets.vertices, n);
          this.veil.draw(gl.TRIANGLES, 0, this.sheets.elements);
        }
        const p = programs.spray.use();
        p.matrix("VP", vp);
        p.float("t", frame.t);
        p.float("scale", projection[5] * h);
        p.float("night", Number(frame.weather.night || 0));
        p.vec3("skyLight", frame.weather.palette[3]);
        p.vec2("wind", frame.weather.windX, frame.weather.windZ);
        p.int("noiseMap", 0);
        wake.upload(this.drops);
        this.drops.draw(gl.POINTS, 0, wake.count);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      if (camera.dive) {
        this.dive ??= new SeaRace.Underwater(gl);
        this.dive.paint(this, frame, camera, projection, vp, center);
      }
      this.glow.run(frame);
      if (!camera.dive && frame.quality !== "lite") this.sunFlare.paint(frame, camera, projection, this.glow.resolved);
      return camera;
    }
  }
  return WebGLRenderer;
})();
