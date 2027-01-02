"use strict";

SeaRace.Models = (() => {
  const { Mesh } = SeaRace.device;
  const { multiply, transform } = SeaRace.math;
  const { rgb, neon } = SeaRace.fleet;
  const regions = [1, 2, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3];
  const aux = ["jaw", "visor", "lens"];
  // Two centres and radii per capsule, in metres. The transforms used
  // for the drawn parts already include steering, suspension and falls.
  function centre(out, i, m, x, y, z, radius) {
    const k = 4 * i;
    for (let j = 0; j < 3; j++) out[k + j] = m[12 + j] + m[j] * x + m[4 + j] * y + m[8 + j] * z;
    out[k + 3] = radius;
  }
  function poseShadows(out, parts) {
    const body = parts[2].model, head = parts[3].model;
    centre(out, 0, head, 0, .046, .059, .075);
    centre(out, 1, head, 0, .165, .014, .123);
    centre(out, 2, body, 0, .264, .002, .121);
    centre(out, 3, body, 0, .449, .024, .142);
    centre(out, 4, body, 0, .014, -.013, .147);
    centre(out, 5, body, 0, .214, 0, .119);
    centre(out, 6, body, -.157, .445, .003, .088);
    centre(out, 7, body, .157, .445, .003, .088);
    for (let side = 0; side < 2; side++) {
      const arm = 4 + 2 * side, leg = arm + 4, a = 8 + 8 * side;
      // The local +Y axes run up each bone. Trim the ends inside the
      // joints so the bend catches shade without a band around the limb.
      centre(out, a, parts[arm].model, 0, .023, 0, .049);
      centre(out, a + 1, parts[arm].model, 0, .303, -.005, .068);
      centre(out, a + 2, parts[arm + 1].model, 0, .012, 0, .041);
      centre(out, a + 3, parts[arm + 1].model, 0, .302, 0, .054);
      centre(out, a + 4, parts[leg].model, 0, .026, 0, .072);
      centre(out, a + 5, parts[leg].model, 0, .373, 0, .101);
      centre(out, a + 6, parts[leg + 1].model, 0, .05, 0, .047);
      centre(out, a + 7, parts[leg + 1].model, 0, .362, 0, .066);
    }
  }
  // Keep the entire turntable, interactive viewer and race on the same asset
  // pipeline. Color edits update uniforms, decal edits update only the atlas,
  // fitting changes rebuild one extra mesh. Bound the hull cache on long visits.
  class Models {
    constructor(gl) {
      this.gl = gl;
      this.cache = new Map();
      this.limit = 5;
      this.atlas = new SeaRace.livery.Atlas(gl);
      // Units 0…5 serve the scene, 6…9 the bloom passes, 10 the face,
      // 11 the garage displays and 12 the stretch fabric.
      this.face = SeaRace.device.texture(gl, 10, 1, 1, new Uint8Array([219, 149, 112, 255]));
      this.cloth = SeaRace.device.texture(gl, 12, 1, 1, new Uint8Array([0, 0, 0, 255]));
      const fibers = SeaRace.riderMaterial();
      this.fibers = SeaRace.device.texture(gl, 14, fibers.width, fibers.height, fibers.data, true);
      this.portraitReady = false;
      this.braid = SeaRace.Braid ? new SeaRace.Braid(true) : null;
      this.glow = [0, 0, 0];
      this.riderVolumes = new Float32Array(24 * 4);
    }
    reset() {
      this.braid?.reset();
    }
    load(id, rider, gear, jersey, fit, detached, prepared) {
      const key =
        (detached ? "fall-" : "") +
        [id, Number(rider), gear?.suit, gear?.helmet, gear?.visor, gear?.gloves, gear?.boots ?? 0].join(
          "-",
        ) +
        (rider && jersey !== id + 1 ? "-" + jersey : "") +
        (fit ? "@" + SeaRace.headgear.key(fit) : "");
      let model = this.cache.get(key);
      if (model) {
        this.cache.delete(key);
        this.cache.set(key, model);
        return model;
      }
      const { parts, pose, skin, head, eyelids, kit: readyKit } = SeaRace.createCraft.forDisplay(
        id, rider, jersey, gear, fit, detached, prepared,
      );
      const kit = id > 2 ? readyKit ?? SeaRace.familyKit(id) : null;
      model = {
        pose,
        skin,
        clear: head?.clear,
        eyelids,
        meshes: parts.map((p) => new Mesh(this.gl, p, undefined, !!p.rest)),
        kit: kit?.indices.length ? new Mesh(this.gl, kit) : null,
      };
      for (const name of aux) if (head?.[name]) model[name] = new Mesh(this.gl, head[name]);
      this.trim(this.limit - 1);
      this.cache.set(key, model);
      return model;
    }
    trim(maxModels) {
      while (this.cache.size > maxModels) {
        const [old, discard] = this.cache.entries().next().value;
        discard.meshes.forEach((mesh) => mesh.dispose());
        discard.kit?.dispose();
        discard.skinMesh?.dispose();
        for (const name of aux) discard[name]?.dispose();
        this.cache.delete(old);
      }
    }

    prepare(frame) {
      this.riderVolumes[3] = 0;
      const { vehicle, tuning, look } = frame;
      const image = SeaRace.portrait;
      if (!this.portraitReady && image) {
        const gl = this.gl;
        gl.deleteTexture(this.face);
        this.face = SeaRace.device.texture(gl, 10, image.width, image.height, image.data);
        this.portraitReady = true;
      }
      // Only two material sets are ever needed during a fitting. Reuse
      // their GPU handles while rendering both sides of the transition.
      const gl = this.gl;
      if (!frame.swap) {
        if (this.alternateCloth) gl.deleteTexture(this.alternateCloth.tex);
        this.alternateCloth = null;
        this.alternateAtlas?.dispose();
        this.alternateAtlas = null;
        this.alternateParts?.mesh?.dispose();
        this.alternateParts = null;
      }
      const suit = frame.gear?.suit;
      if (suit != null && this.suit !== suit && (frame.rider || frame.mode !== "garage")) {
        const last = { tex: this.cloth, id: this.suit };
        if (this.alternateCloth?.id === suit) {
          this.cloth = this.alternateCloth.tex;
          gl.activeTexture(gl.TEXTURE0 + 12);
          gl.bindTexture(gl.TEXTURE_2D, this.cloth);
        } else {
          if (this.alternateCloth) gl.deleteTexture(this.alternateCloth.tex);
          const { width, height, data } = SeaRace.textiles.fabric(suit);
          this.cloth = SeaRace.device.texture(gl, 12, width, height, data);
        }
        if (frame.swap) this.alternateCloth = last;
        else gl.deleteTexture(last.tex);
        this.suit = suit;
      }
      this.limit = frame.racers.length > 1 ? 7 : 5;
      this.trim(this.limit);
      if (look) {
        if (
          frame.swap &&
          look.decals.length &&
          (this.atlas.vehicle !== vehicle || this.atlas.last !== JSON.stringify(look.decals))
        ) {
          this.alternateAtlas ??= new SeaRace.livery.Atlas(gl);
          [this.atlas, this.alternateAtlas] = [this.alternateAtlas, this.atlas];
          gl.activeTexture(gl.TEXTURE5);
          gl.bindTexture(gl.TEXTURE_2D, this.atlas.tex);
        }
        this.atlas.update(look.decals, vehicle);
        this.colors = Object.fromEntries(Object.entries(look.colors).map(([k, hex]) => [k, rgb(hex)]));
        if (frame.gear?.visor) {
          const tint = rgb(SeaRace.wardrobe.shades[frame.gear.visor]);
          this.colors.glass = this.colors.glass.map((c, i) => 0.26 * c + 0.74 * tint[i]);
        }
      }
      const board = look?.decals.some((d) => d.area === "back");
      const key = [vehicle, Number(board), ...SeaRace.fleet.keys.map((k) => tuning?.[k] || 0)].join(
        ".",
      );
      if (key === this.current) return;
      const last = { mesh: this.extras, key: this.current };
      this.current = key;
      this.glow = rgb(neon[tuning?.neon || 0]);
      if (this.alternateParts?.key === key) this.extras = this.alternateParts.mesh;
      else {
        this.alternateParts?.mesh?.dispose();
        const extra = SeaRace.fittings(vehicle, tuning, board);
        this.extras = extra.indices.length ? new Mesh(gl, extra) : null;
      }
      if (frame.swap) this.alternateParts = last;
      else last.mesh?.dispose();
    }

    uniforms(program, frame) {
      this.gl.uniform4fv(program.location("riderVolumes[0]"), this.riderVolumes);
      program.int("designs", 5);
      program.int("faceMap", 10);
      program.int("clothMap", 12);
      program.int("riderMap", 14);
      program.int("graphics", frame.look?.decals.length ? 1 : 0);
      program.int("finish", frame.look?.finish || 0);
      program.vec3("neon", this.glow);
      if (frame.look) {
        for (const [key, c] of Object.entries(this.colors)) {
          if (key !== "body") program.vec3(key + "Color", c);
        }
      }
    }

    parts(b, id, paint, frame, ghost = false) {
      const garage = frame.mode === "garage";
      const rider = !garage || !!frame.rider;
      const own = !b.id && !ghost;
      const custom = own && frame.look;
      const number = SeaRace.fleet.jerseyNumber(b.id, frame);
      const gear = own && rider ? frame.gear : null;
      const fit = gear ? (frame.helmetFit ?? SeaRace.wardrobe.factory(gear.helmet, gear.visor)) : null;
      const model = this.load(id, rider, gear, number, fit, SeaRace.createCraft.separateParts(b),
        b.id && !ghost ? frame.gridModels?.[b.id] : null);
      const { y, roll, pitch } = garage
        ? { y: 0.65, roll: 0, pitch: 0 }
        : SeaRace.weather.pose(b, frame.t, frame.water ?? frame.weather.wave);
      const base = garage ? transform(0, y, 0) : transform(b.x, y, b.z, b.yaw, roll, pitch);
      const riderBase = SeaRace.createCraft.riderFrame(b, base);
      const poses = model.pose(b, frame.t);
      // Negative regions use factory paint on rivals and the ghost. They
      // still need the same response to sun and spray as the player's hull.
      const owner = custom ? 1 : -1;
      const list = model.meshes.map((mesh, i) => ({
        mesh,
        model: multiply(i < 2 ? base : riderBase, poses[i]),
        paint,
        region: owner * (regions[i] ?? 3),
      }));
      if (own && model.skin) poseShadows(this.riderVolumes, list);
      for (const mesh of [model.kit, own && this.extras]) {
        if (mesh) list.push({ mesh, model: base, paint, region: owner * 5 });
      }
      if (model.skin) {
        const data = model.skin.update(poses);
        const torso = model.skin.spine.mesh.vertices;
        model.meshes[2].update(torso, torso.length / 10);
        if (!model.skinMesh) model.skinMesh = new Mesh(this.gl, data, undefined, true);
        else model.skinMesh.update(data.vertices, data.vertices.length / 10);
        list.push({ mesh: model.skinMesh, model: riderBase, paint, region: 3 });
      }
      if (own && rider && this.braid) {
        const braid = frame.braid || this.braid;
        const data = b.braidState
          ? braid.sample(poses, frame.t, b.braidState)
          : braid.update(b, poses, frame.motionDt, frame.t, frame.weather);
        if (!this.strands) this.strands = new Mesh(this.gl, data, undefined, true);
        else this.strands.update(data.vertices, data.vertices.length / 10);
        list.push({ mesh: this.strands, model: riderBase, region: 7 });
      }
      if (fit && !frame.reduceMotion) {
        const amount = SeaRace.headgear.Eyelids.amount(frame.t);
        if (amount > 0) {
          const data = model.eyelids.update(amount);
          if (!this.lids) this.lids = new Mesh(this.gl, data, undefined, true);
          else this.lids.update(data.vertices, data.vertices.length / 10);
          list.push({ mesh: this.lids, model: list[3].model, paint, region: 4 });
        }
      }
      if (model.jaw || model.visor) {
        const pose = SeaRace.headgear.matrices(list[3].model, fit);
        for (const key of aux) {
          if (!model[key]) continue;
          const transparent = key === "lens" && model.clear;
          list.push({
            mesh: model[key],
            model: key === "jaw" ? pose.jaw : pose.visor,
            paint,
            region: transparent ? 6 : 4,
            transparent,
          });
        }
      }
      return list;
    }
  }
  return Models;
})();
