"use strict";

SeaRace.WebGLRenderer = (() => {
  const { Program, Mesh, Target, noise, coast, seaGrid } = SeaRace.device;
  const { scale, add, identity, multiply, view, perspective, clamp } = SeaRace.math;
  const { course, shaders } = SeaRace;
  const WAKE_EXTENT = 100;
  const qualityOptions = {
    low: { maxPixels: 880000, ratio: 1, grid: 162, reflect: 384, shadow: 768, wake: 512 },
    medium: { maxPixels: 1680000, ratio: 1.35, grid: 222, reflect: 640, shadow: 1280, wake: 768 },
    ultra: { maxPixels: 8294400, ratio: 2, grid: 352, reflect: 1440, shadow: 3072, wake: 1536 },
    high: { maxPixels: 3000000, ratio: 1.72, grid: 286, reflect: 960, shadow: 2048, wake: 1024 },
  };

  class WebGLRenderer {
    constructor(gl, wake) {
      this.gl = gl;
      this.canvas = gl.canvas;
      this.wake = wake;
      this.camera = new SeaRace.Camera();
      this.name = "WebGL 2";
      this.programs = {
        sky: new Program(gl, "sky", shaders.fullScreen, shaders.skyFragment),
        solid: new Program(gl, "surface", shaders.solidVertex, shaders.solidFragment),
        depth: new Program(gl, "shadows", shaders.depthVertex, shaders.depthFragment),
        ribbon: new Program(gl, "wake", shaders.ribbonVertex, shaders.ribbonFragment),
        sea: new Program(gl, "ocean", shaders.oceanVertex, shaders.oceanFragment),
        veil: new Program(gl, "water sheets", shaders.sheetsVertex, shaders.sheetsFragment),
        spray: new Program(gl, "spray", shaders.sprayVertex, shaders.sprayFragment),
      };
      this.noise = noise(gl);
      // An explicit triangle keeps attribute 0 active on desktop GL drivers.
      this.screen = new Mesh(gl, { vertices: new Float32Array([-1, -1, 3, -1, -1, 3]) }, [2]);
      this.glow = new SeaRace.Glow(gl, this.screen);
      this.sunFlare = new SeaRace.SunFlare(gl, this.screen);
      this.swap = new SeaRace.WorkshopBlend(gl, this.screen);
      this.sheets = new SeaRace.SpraySheets();
      this.veil = new Mesh(gl, this.sheets, [3, 2, 3], true);
      this.drops = new Mesh(gl, { vertices: wake.particles }, [4, 4, 4], true);
      this.ribbons = new Mesh(gl, { vertices: wake.ribbon }, [4, 4], true);
      this.buoy = new Mesh(gl, course.buoy());
      this.sign = new Mesh(gl, course.sign());
      this.ramp = new Mesh(gl, course.ramp());
      this.lamp = new Mesh(gl, course.lamp());
      this.chargePylon = new Mesh(gl, course.chargePylon());
      this.lightning = new Mesh(gl, course.lightning());
      this.passMarker = new Mesh(gl, course.passMarker());
      this.models = new SeaRace.Models(gl);
      this.scene = null;
    }

    quality(key) {
      const q = qualityOptions[key] || qualityOptions.medium;
      if (q === this.q) return;
      this.q = q;
      for (const mesh of [this.sheet, this.reflection, this.shadow, this.field]) mesh?.dispose();
      this.sheet = seaGrid(this.gl, q.grid);
      this.reflection = new Target(this.gl, 1, q.reflect, Math.round(q.reflect * 0.6));
      this.shadow = new Target(this.gl, 3, q.shadow, q.shadow);
      this.field = new Target(this.gl, 4, q.wake, q.wake, false);
    }

    resize(resolution = 1, capture = false) {
      const { canvas: c, q } = this;
      // Lift only the image budget for a still. Keep the existing water, shadows and textures.
      const pixels = capture ? Math.max(q.maxPixels, qualityOptions.high.maxPixels) : q.maxPixels;
      const ratio =
        resolution *
        Math.min(
          devicePixelRatio || 1,
          capture ? qualityOptions.ultra.ratio : q.ratio,
          Math.sqrt(pixels / Math.max(1, c.clientWidth * c.clientHeight)),
        );
      const w = Math.max(1, Math.round(c.clientWidth * ratio));
      const h = Math.max(1, Math.round(c.clientHeight * ratio));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    }

    loadTrack(track) {
      if (track.index === this.scene?.index && track.reverse === this.scene?.reverse) return;
      const { gl } = this;
      if (this.scene) {
        this.scene.batches.forEach((b) => b.mesh.dispose());
        this.scene.arch.dispose();
        gl.deleteTexture(this.scene.coast);
      }
      const world = SeaRace.createScenery(track);
      this.scene = {
        index: track.index,
        reverse: track.reverse,
        batches: world.batches.map((batch) => ({ mesh: new Mesh(gl, batch), matrix: batch.matrix })),
        coast: coast(gl, world.shores),
        markers: course.markers(track),
        arch: new Mesh(gl, course.gantry(track.width)),
        start: track.path(0),
      };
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
          matrix: b.matrix,
          harbour: b.harbour,
        }));
      }
      this.dashboards.update(readings);
      const craft = this.models.parts(frame.racers[0], frame.vehicle, frame.colors[0], frame);
      const list = this.shop.map(({ mesh, matrix, harbour }) => ({
        mesh,
        harbour,
        model: matrix ? matrix(frame.t) : identity,
      }));
      return { list: list.concat(craft), craft };
    }

    objects(frame, camera) {
      const { t, racers, vehicle, colors } = frame;
      const { batches } = this.scene;
      const list = batches.map((b) => ({ mesh: b.mesh, model: b.matrix ? b.matrix(t) : identity }));
      const near = (p, r) => (p.x - camera.eye[0]) ** 2 + (p.z - camera.eye[2]) ** 2 < r * r;
      course.place(frame, camera, this.scene, this, list);
      for (const b of racers) {
        if (!near(b, 152) || (b.id && b.finishTime !== null)) continue;
        list.push(...this.models.parts(b, b.id ? b.vehicle : vehicle, colors[b.id], frame));
      }
      return list;
    }

    drawBatch(program, objects, shadow = false) {
      let paint = null,
        region = -1;
      for (const item of objects) {
        if (item.transparent && shadow) continue;
        if (!shadow && region !== (item.region || 0)) {
          region = item.region || 0;
          program.int("region", region);
        }
        if (!shadow && item.paint && paint !== item.paint) {
          program.vec3("paint", item.paint);
          paint = item.paint;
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
        } else item.mesh.draw();
      }
    }

    drawWake(center, time) {
      const { gl, programs, field, wake } = this;
      field.bind();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!wake.count) return;
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      const p = programs.ribbon.use();
      p.vec3("wakeArea", center);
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
      this.drawBatch(program, objects, true);
    }

    environment(program, frame, eye) {
      const p = program.use();
      const { weather: w, t } = frame;
      const [horizon, zenith, cloud, light, deep, shallow] = w.palette;
      p.vec3("eye", eye);
      p.vec3("sun", w.sun);
      p.vec3("horizon", horizon);
      p.vec3("zenith", zenith);
      p.vec3("cloudColor", cloud);
      p.vec3("sunColor", light);
      p.vec3("deep", deep);
      p.vec3("shallow", shallow);
      p.vec4("climate", w.clouds, Number(w.night || 0), w.fog, frame.reduceMotion ? 0 : w.lightning);
      p.vec4("elements", w.rain || 0, w.snow || 0, Number(w.aurora || 0), w.wave);
      p.vec2("wind", w.windX, w.windZ);
      const path = w.front && SeaRace.forecast.drift(w, t);
      p.vec2("transport", path?.[0] ?? t * w.windX, path?.[1] ?? t * w.windZ);
      p.float("t", t);
      p.int("noiseMap", 0);
      p.int("shadowMap", 3);
      p.matrix("lightVP", this.lightVP);
      p.float("shadowTexel", 1 / this.shadow.width);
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
        eye[1] *= -1;
        aim[1] *= -1;
      }
      const basis = view(eye, aim, mirror ? -camera.roll : camera.roll);
      const vp = multiply(projection, basis.matrix);
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      if (frame.mode !== "garage") {
        const sky = this.environment(programs.sky, frame, eye);
        const offset = add(
          scale(basis.side, projection[8] / projection[0]),
          scale(basis.up, projection[9] / projection[5]),
        );
        sky.vec3("forward", add(basis.forward, offset));
        sky.vec3("side", scale(basis.side, 1 / projection[0]));
        sky.vec3("up", scale(basis.up, 1 / projection[5]));
        this.screen.draw();
      }
      gl.enable(gl.DEPTH_TEST);
      const solid = this.environment(programs.solid, frame, eye);
      solid.matrix("VP", vp);
      solid.int("mirror", mirror ? 1 : 0);
      solid.int("ghost", 0);
      this.models.uniforms(solid, frame);
      // In races the shared shader still requires a complete texture.
      solid.int("diagnostics", frame.mode === "garage" ? 11 : 0);
      solid.int("studio", frame.mode === "garage" ? 1 : 0);
      solid.int("floorMap", mirror ? 0 : 1);
      const usePort = !!this.harbourVP && !harbour && !mirror && frame.mode === "garage";
      solid.int("portPass", harbour ? 1 : 0);
      solid.int("portMap", usePort ? 15 : 0);
      solid.int("portLight", usePort ? 1 : 0);
      if (usePort) solid.matrix("portVP", this.harbourVP);
      if (!mirror && !harbour && frame.mode === "garage") solid.matrix("reflectionVP", this.mirrorVP);
      this.drawBatch(solid, objects);
      return vp;
    }

    drawGarage(frame, readings, camera, projection) {
      const { gl, canvas } = this;
      this.models.prepare(frame);
      const { list, craft } = this.workshop(frame, readings);
      this.drawShadow(craft, frame, frame.racers[0]);
      gl.clearColor(0.027, 0.053, 0.099, 1);
      this.harbourVP = null;
      // The room occludes the water on the far half of the orbit.
      if (camera.eye[2] > camera.aim[2] - 0.1) {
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
      this.quality(frame.quality);
      this.resize(frame.resolution, frame.capture);
      const garage = frame.mode === "garage";
      if (garage && frame.cut) {
        this.render({ ...frame, orbit: frame.cut.from, cut: null, swap: null }, 0);
        this.swap.store();
      }
      if (!garage) this.loadTrack(frame.track);
      frame.motionDt = dt;
      const { width: w, height: h } = canvas;
      const camera = this.camera.update(frame, dt);
      const projection = perspective(camera.fov, w / h, 0.085, 555);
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
      this.drawWake(center, frame.t);
      this.drawShadow(objects, frame, focus);
      this.reflection.bind();
      const reflected = this.drawScene(frame, objects, camera, projection, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      const vp = this.drawScene(frame, objects, camera, projection);
      const sea = this.environment(programs.sea, frame, camera.eye);
      sea.matrix("VP", vp);
      sea.matrix("reflected", reflected);
      sea.int("mirrored", 1);
      sea.int("coast", 2);
      sea.int("wakeMap", 4);
      sea.vec3("wakeArea", center);
      sea.float("wakeStep", 1 / this.field.width);
      sea.vec2("center", Math.round(focus.x * 5) / 5, Math.round(focus.z * 5) / 5);
      const shadows = frame.racers.filter((b) => b.jump < 0.55 && (!b.id || b.finishTime === null));
      sea.vec3("neon", player.jump < 0.55 ? this.models.glow : [0, 0, 0]);
      sea.int("hullCount", shadows.length);
      for (const b of shadows) {
        sea.vec4("hulls[" + shadows.indexOf(b) + "]", b.x, b.z, Math.sin(b.yaw), Math.cos(b.yaw));
      }
      this.sheet.draw();

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      if (frame.ghost) {
        const ship = frame.ghost;
        const ghost = this.models.parts(ship, ship.vehicle, [0.16, 0.85, 1], frame, true);
        const solid = programs.solid.use();
        solid.int("ghost", 1);
        gl.enable(gl.CULL_FACE);
        this.drawBatch(solid, ghost);
        gl.disable(gl.CULL_FACE);
      }
      if (wake.count) {
        const n = this.sheets.update(wake, frame.t, frame.weather);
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
        p.vec2("wind", frame.weather.windX, frame.weather.windZ);
        p.int("noiseMap", 0);
        wake.upload(this.drops);
        this.drops.draw(gl.POINTS, 0, wake.count);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      this.glow.run(frame);
      this.sunFlare.paint(frame, camera, projection, this.glow.frame);
      return camera;
    }
  }
  return WebGLRenderer;
})();
