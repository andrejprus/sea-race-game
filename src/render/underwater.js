"use strict";

// Only a manual orbit in a replay can cross the surface. The driving
// cameras, race state and the recorded sea retain their own coordinates.
SeaRace.Underwater = (() => {
  const { clamp, mix, view } = SeaRace.math;
  const unit = 25;
  const step = v => { const x = clamp(v); return x * x * (3 - 2 * x); };

  function lower(frame, camera, parcel, aspect = 16/9, near = .085) {
    // Work on the already constrained horizontal orbit, including the
    // shortened arm under bridges. Approach the crest continuously even
    // when the subject is jumping. Leave a small clearance above the bed.
    const height = frame.orbit.height, eye = camera.eye;
    const dx = eye[0] - camera.aim[0], dz = eye[2] - camera.aim[2];
    const radius = Math.hypot(dx, dz);
    // At a normal chase distance the hull disappears behind the critical
    // angle. Ease in along the free part of the arm as the lens descends.
    const approach = step(-height / 2.3) * Math.max(0, 1 - 2.67 / Math.max(.01, radius));
    eye[0] -= dx * approach;
    eye[2] -= dz * approach;
    const sea = frame.water.sample(eye[0], eye[2], frame.t);
    const column = sea.waterColumn ?? (sea.depth + sea.height - frame.water.config.base_water_height);
    // At a shelf the physical depth can exceed the space above the
    // visible mesh. Keep room for the lens on both sides of the water.
    const bedGap = -Math.max(.18, column - 1.26);
    let gap = Math.max(Math.min(.42, .16 - column),
      mix(eye[1] - sea.height, height + .02, step((.4 - height) / .4)));
    camera.seabed = false;
    if (frame.orbit.seabed && column >= .55) {
      const grid = SeaRace.seabed.beneath(frame, eye, parcel);
      const x = eye[0], z = eye[2], floor = grid.at(x, z);
      if (sea.height - floor >= .34) {
        camera.seabed = true;
        camera.fov = Math.min(1.63, camera.fov * 1.15);
        // Cover the corners of the near plane as well as the lens.
        const r = Math.min(.49, near * Math.hypot(1, Math.tan(camera.fov / 2) * Math.hypot(aspect, 1)));
        const edge = Math.max(grid.at(x-r, z-r), grid.at(x-r, z+r), grid.at(x+r, z-r), grid.at(x+r, z+r));
        const low = Math.max(floor + 1, edge + .18);
        gap = Math.max(bedGap, Math.min(-.18, low - sea.height));
      }
    }
    eye[1] = sea.height + gap;
    camera.waterGap = gap;
    camera.underwater = gap < 0;
    camera.dive = step((.105 - gap) / .21);
    const span = radius * (1 - approach);
    if (camera.seabed) {
      camera.currentX = sea.currentX || 0;
      camera.currentZ = sea.currentZ || 0;
      // Keep the original subject in view when lifted above a ledge.
      camera.aim[1] = eye[1] - .12 * span - Math.min(gap - bedGap, span * .65);
      return;
    }
    // Look up towards the window through which the rider can be seen.
    camera.aim[1] = mix(camera.aim[1], Math.max(camera.aim[1], eye[1] + 1.11 * span), step((.05 - gap) / 1.02));
  }

  function tint(ctx, frame, camera) {
    const { width, height } = ctx.canvas;
    const [deep, shoal] = frame.weather.palette.slice(4, 6);
    const ink = (tone, alpha) => 'rgba(' + tone.map(x => Math.round(255 * clamp(x))).join(',') + ',' + alpha + ')';
    const fog = ctx.createLinearGradient(0, 0, 0, height);
    fog.addColorStop(0, ink(shoal, .34));
    fog.addColorStop(.58, ink(deep, .49));
    fog.addColorStop(1, ink(deep, .84));
    ctx.save();
    ctx.globalAlpha = camera.dive;
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // The actual wave mesh, seen from below. Inverse range lets the ray
  // through the lens distinguish a hull in front of the surface from a
  // rider on the air side. Clear texels have zero range code.
  const underside = `
    in vec3 p;
    in vec2 slope;
    uniform vec3 eye;
    out vec4 result;
    void main() {
      vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
      // Split the reciprocal into two interpolable bytes. Eight bits of
      // distance alone produce visible bands on the refracted sky.
      float d=255./(1.+.11*length(p-eye));
      result=vec4(.5+.5*n.xz,floor(d)/255.,fract(d));
    }
  `;

  const volume = `
    in vec2 uv;
    uniform sampler2D boundary, colour, ripples, noiseMap, wakeMap;
    uniform vec3 wakeArea;
    uniform float span;
    uniform highp sampler2D solids;
    uniform vec3 eye, forward, right, up, deep, shoal, sun, daylight, extinction, horizon, zenith;
    uniform vec2 zRange, drift;
    uniform vec4 lens;
    uniform float t, gap, detail, light, caustics, refractLight, motion, bedView;
    out vec4 result;
    float sat(float x){return clamp(x,0.,1.);}
    float square(float x){return x*x;}
    vec2 project(vec3 ray) {
      return .5+.5*(lens.xy*vec2(dot(ray,right),dot(ray,up))/max(.05,dot(ray,forward))-lens.zw);
    }
    float weight(vec2 at) {
      return 1.-smoothstep(.42,.50,max(abs(at.x-.5),abs(at.y-.5)));
    }
    float depthAt(vec2 at) {
      float z=texture(solids,at).x;
      return zRange.x/max(.00001,zRange.y-z);
    }
    // Project the same drifting field onto successive water columns.
    // The light ray in water bends towards vertical. It only illuminates
    // the portion of a view ray in front of the first opaque surface.
    float shafts(vec3 ray, float reach, vec3 beam) {
      float sum=0.;
      for (int i=0;i<5;i++) {
        vec3 p=eye+ray*(float(i)+.5)*(.2*reach);
        float rise=max(0.,eye.y-gap-p.y);
        vec2 st=(p.xz+beam.xz*rise/max(.1,beam.y))*.042;
        float a=textureLod(ripples,st+vec2(.0031,-.0027)*t,1.35).a;
        float b=textureLod(noiseMap,st*.83-.002*t,1.).r;
        sum+=square(1.-smoothstep(.02,.55,a))*(.16+.84*b)*exp(-.26*rise);
      }
      return sum*(.24+.36*pow(sat(dot(beam,ray)),4.))*(1.-exp(-.4*reach));
    }
    // Jittered layers in world space keep suspended matter stationary
    // on pause and put the same bubbles at the same place after a seek.
    vec3 flecks(vec3 ray, float reach) {
      vec3 sum=vec3(0.);
      for(int i=0;i<4;i++) {
        float k=float(i);
        float d=1.15+1.24*k;
        vec3 p=eye+ray*d;
        vec2 st=vec2(dot(p.xz,vec2(.81,.59)),p.y)*mix(4.,2.,step(1.5,k));
        st.x+=.55*dot(p.xz,vec2(-.59,.81))-.15*(drift.x+drift.y)*t;
        st.y-=(i<2?.089:.55)*t;
        vec3 seed=textureLod(noiseMap,(floor(st)+.5+51.*k)/512.,0.).gba;
        vec2 offset=fract(st)-.17-.66*seed.xy;
        float radius=length(offset);
        float fade=smoothstep(d,d+.32,reach)*smoothstep(.08,.38,eye.y-gap-p.y);
        float dust=1.-smoothstep(.0,.032,radius);
        float rim=1.-smoothstep(.004,.016,abs(radius-.036));
        float spark=1.-smoothstep(.0,.020,length(offset-vec2(-.018,.024)));
        float alpha=i<2?.42*dust:(.32*rim+.58*spark)*smoothstep(.57,.76,seed.z);
        sum+=vec3(.69,.94,1.)*fade*alpha*(.53+.47*seed.z);
      }
      return sum;
    }
    void main(){
      vec2 at=.5+.5*uv;
      vec2 slope=(uv+lens.zw)/lens.xy;
      vec3 raw=forward+right*slope.x+up*slope.y;
      vec3 ray=normalize(raw);
      vec4 field=texture(boundary,at);
      float inv=field.b+field.a/255.;
      float reach=inv>.005?min(80.,(1./inv-1.)/.11):80.;
      vec2 normal=field.rg*2.-1.;
      vec3 p=eye+ray*reach;
      vec2 stamp=(p.xz-wakeArea.xy)*wakeArea.z+.5;
      vec3 wake=texture(wakeMap,stamp).rgb;
      float froth=sat(dot(wake,vec3(.18,.65,.56)))*weight(stamp);
      if(detail>.1&&field.b>.005) {
        vec2 st=p.xz*.054+t*vec2(.010,-.019);
        float lod=clamp(.15*reach,.0,4.);
        vec3 swell=textureLod(ripples,st,lod).rgb-.5;
        vec3 chop=textureLod(ripples,st.yx*2.9+.08*swell.xy+.033*t,lod+.4).grb-.5;
        normal+=(.092+.048*froth)*(swell.xy*(1.+.72*swell.z)+chop.xy);
        froth*=.16+.38*textureLod(noiseMap,p.xz*.137-.10*swell.xy,lod).r;
      }
      vec3 n=normalize(vec3(normal.x,sqrt(max(.002,1.-dot(normal,normal))),normal.y));
      float facing=sat(dot(n,ray));
      float found=smoothstep(.002,.045,inv);
      vec3 direct=texture(colour,at).rgb;
      float object=zRange.x>0.?depthAt(at)*length(raw):span/max(.12,length(ray.xz));
      // The spray rail meets a thin, aerated surface. Resolve this join
      // on the near side so a grazing view does not split the hull.
      float inside=zRange.x>0.?1.-smoothstep(reach-.025,reach+.23,object):
        bedView*(1.-smoothstep(.0,.48,ray.y));
      float lengthWet=min(reach,object);
      // Snell's window. Outside the critical angle air is invisible.
      // At the rim use the refracted direction only where it projects
      // back into our opaque frame. Missing sky comes from the forecast.
      const float eta=1.333;
      const float critical=.661226;
      float air=smoothstep(critical-.012,critical+.024,facing);
      vec3 exitRay=refract(ray,-n,eta);
      vec3 beam=-refract(-sun,vec3(0.,1.,0.),1./eta);
      vec3 below=mix(deep*.63,shoal,.15+.46*sat(ray.y+.14));
      vec3 reflected=reflect(ray,n);
      vec3 bounce=mix(deep*.42,shoal,.15+.43*sat(1.+reflected.y));
      vec2 mirror=project(ray*reach+reflected*min(4.,reach));
      if(zRange.x>0.&&weight(mirror)>0.) {
        float hit=depthAt(mirror);
        float y=gap+hit*(forward.y+dot((2.*mirror-1.+lens.zw)/lens.xy,vec2(right.y,up.y)));
        float solid=(1.-smoothstep(4.,12.,hit))*(1.-smoothstep(-.30,-.04,y));
        bounce=mix(bounce,texture(colour,mirror).rgb,.45*solid*weight(mirror));
      }
      // Trace to the vertical plane through the subject. Changing that
      // distance with the background depth would split the silhouette.
      vec2 heading=normalize(forward.xz);
      float remaining=max(0.,span-dot(ray.xz,heading)*reach);
      float inAir=remaining/max(.05,dot(exitRay.xz,heading));
      vec2 sampleAt=project(ray*reach+exitRay*min(14.,inAir));
      if(zRange.x>0.&&air>.0) {
        // A ray to the other side of a rider may land on the submerged
        // keel instead. Shorten it to the first opaque intersection so
        // the submerged area is never sampled again through the window.
        float distanceZ=dot(ray*reach,forward);
        float normalZ=max(.1,dot(exitRay,forward));
        float z=min(depthAt(sampleAt),object/length(raw));
        float lengthAir=clamp((z-distanceZ)/normalZ,0.,min(14.,inAir));
        sampleAt=project(ray*reach+exitRay*lengthAir);
      }
      vec3 sky=mix(horizon,zenith,smoothstep(.0,.71,exitRay.y));
      vec3 airScene=mix(sky,texture(colour,sampleAt).rgb,weight(sampleAt));
      float glint=pow(sat(dot(beam,ray)),92.)*light;
      airScene=mix(direct,airScene,refractLight)+daylight*glint*.56;
      float fresnel=.022+.978*pow(1.-facing,5.);
      vec3 boundaryLight=mix(bounce,airScene,air*(1.-fresnel));
      boundaryLight=mix(boundaryLight,daylight*vec3(.69,.85,.92),.78*sat(froth));
      vec3 source=mix(below,boundaryLight,found);
      source=mix(source,direct,inside);
      vec3 wet=eye+ray*lengthWet;
      float travel=max(0.,lengthWet);
      // The bottom camera has its own short-range light. Attenuate the
      // return path to the lens even far below the sunlit layer.
      float column=bedView>.5?min(5.,max(0.,-gap)):max(0.,-gap);
      vec3 transmittance=exp(-extinction*(travel+.25*column));
      vec3 tint=mix(deep*.56,shoal,.1+.36*sat(.45+ray.y))*exp(-.14*column);
      vec3 water=mix(tint,source,transmittance);
      if(detail>.1) {
        if(light>.001) {
          float d=min(travel,11.);
          water+=daylight*shafts(ray,d,beam)*light;
          if(inside>.03&&caustics>.0) {
            vec2 st=wet.xz*.111+wet.y*beam.xz*.08+t*vec2(.009,-.007);
            float stripe=textureLod(ripples,st,.7).a;
            water+=inside*light*daylight*transmittance*.24*caustics*square(1.-smoothstep(.0,.38,stripe));
          }
        }
        if(motion>.5)water+=flecks(ray,travel)*(.31+.69*light);
      }
      // The top of the lens leaves the water first. The meniscus is
      // measured in metres and does not depend on frame time.
      float edge=gap+uv.y*.077;
      edge+=motion*.007*sin(8.*uv.x+2.6*t+.7*sin(12.*uv.x-t));
      float cover=1.-smoothstep(-.020,.020,edge);
      float glimmer=(1.-smoothstep(.0,.009,abs(edge)))*motion;
      result=vec4(water+vec3(.21,.30,.32)*glimmer,max(cover,glimmer));
    }
  `;

  class Underwater {
    static lower = lower;
    static tint = tint;
    // At a drop-off the lens may be clear of the ground but looking
    // entirely into open water. Keep the bed 3.5 m ahead within the
    // lower part of the picture, using the same triangles we draw.
    static followBed(camera, parcel) {
      const { eye, aim } = camera;
      const dx = aim[0] - eye[0], dz = aim[2] - eye[2];
      const span = Math.hypot(dx, dz);
      if (span < .001) return;
      const reach = 3.5, scale = reach / span;
      const drop = eye[1] - parcel.at(eye[0] + dx * scale, eye[2] + dz * scale);
      if (drop <= 0) return;
      // Tangent of the angle to the bed minus the allowed screen offset.
      const offset = .55 * Math.tan(camera.fov * .5);
      const pitch = (drop - reach * offset) / (reach + drop * offset);
      aim[1] = Math.min(aim[1], eye[1] - span * pitch);
    }
    constructor(gl) {
      this.gl = gl;
      this.programs = SeaRace.device.Program.batch(gl, {
        layer: ["wave underside", SeaRace.shaders.oceanVertex, underside],
        light: ["underwater lens", SeaRace.shaders.fullScreen, volume],
      });
    }
    release(done) {
      this.surface?.dispose();
      this.surface = null;
      if (done) for (const p of Object.values(this.programs)) p.dispose();
    }
    paint(renderer, frame, camera, projection, vp, center) {
      const { gl, programs } = this;
      const { width, height } = gl.canvas;
      const lite = frame.quality === "lite";
      const scale = Math.min(lite ? .4 : .75, Math.sqrt(720000 / (width * height)));
      const w = Math.max(1, Math.floor(width * scale)), h = Math.max(1, Math.floor(height * scale));
      if (this.surface?.width !== w || this.surface.height !== h) {
        this.release(false);
        this.surface = new SeaRace.device.Target(gl, unit, w, h);
      }
      this.surface.bind();
      gl.clearColor(.5, .5, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const layer = programs.layer.use();
      layer.vec3("eye", camera.eye);
      layer.matrix("VP", vp);
      renderer.sheet.draw();
      gl.bindFramebuffer(gl.FRAMEBUFFER, renderer.glow.hdr?.fbo ?? null);
      gl.viewport(0, 0, width, height);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const p = programs.light.use();
      const { opaque } = renderer.glow;
      p.vec3("wakeArea", center);
      p.int("wakeMap", 4);
      p.float("span", Math.hypot(camera.eye[0] - camera.aim[0], camera.eye[2] - camera.aim[2]));
      p.int("boundary", unit);
      p.int("colour", 6);
      p.int("noiseMap", 0);
      p.int("ripples", 16);
      p.int("solids", opaque.depth ? opaque.unit : 0);
      p.vec2("zRange", opaque.depth ? -.5 * projection[14] : 0, .5 - .5 * projection[10]);
      const basis = view(camera.eye, camera.aim, camera.roll);
      p.vec3("eye", camera.eye);
      p.vec3("forward", basis.forward);
      p.vec3("right", basis.side);
      p.vec3("up", basis.up);
      p.vec4("lens", projection[0], projection[5], projection[8], projection[9]);
      p.float("gap", camera.waterGap);
      p.float("bedView", camera.seabed ? 1 : 0);
      p.float("t", camera.seabed && frame.reduceMotion ? 0 : frame.t);
      const a = frame.weather;
      p.vec2("drift", a.streamX || 0, a.streamZ || 0);
      p.vec3("deep", a.palette[4]);
      p.vec3("shoal", a.palette[5]);
      p.vec3("sun", a.sun);
      p.vec3("daylight", a.palette[3]);
      p.vec3("horizon", a.palette[0]);
      p.vec3("zenith", a.palette[1]);
      const loss = (frame.waterLook || SeaRace.waterProfiles.neutral).absorption;
      const scatter = .032 + 1.6 * a.fog + .028 * (a.rain || 0);
      p.vec3("extinction", loss.map(k => scatter + .27 * k));
      p.float("light", (1 - (a.night || 0)) * (1 - .85 * (a.clouds || 0)) * clamp(a.sun[1] * 1.5));
      p.float("detail", lite ? 0 : 1);
      p.float("motion", frame.reduceMotion ? 0 : 1);
      p.float("caustics", SeaRace.pacing.lightLevel(frame.lightSettings?.caustics, !lite, 1));
      p.float("refractLight", frame.lightSettings?.refraction === "off" ? 0 : 1);
      renderer.screen.draw();
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
  }
  return Underwater;
})();
