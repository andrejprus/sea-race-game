"use strict";

SeaRace.shaders.waterDetail = (() => {
  // Raw RGBA8 keeps numerical slopes and foam gaps intact even in older
  // WebViews. Uploading an image can premultiply the slope by the foam mask.
  function spectrum() {
    const data = SeaRace.seaDetail;
    if (!data) return null;
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data);
    const binary = atob(data);
    const pixels = new Uint8Array(binary.length);
    for (let i = 0; i < pixels.length; ++i) pixels[i] = binary.charCodeAt(i);
    return pixels;
  }

  // Keep the sand fixed in the world. The waves change the point at
  // which a ray meets the bed, never the position of a shell or ridge.
  function sand(gl) {
    const image = SeaRace.sandMap;
    const target = gl.TEXTURE_2D;
    const texture = SeaRace.device.texture(gl, 17, 1, 1, new Uint8Array([184, 170, 147, 255]), true);
    if (!image) return;
    const upload = () => {
      if (!gl.isTexture(texture) || !image.naturalWidth) return;
      const active = gl.getParameter(gl.ACTIVE_TEXTURE);
      gl.activeTexture(gl.TEXTURE0 + 17);
      gl.bindTexture(target, texture);
      gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(target);
      gl.activeTexture(active);
    };
    if (image.complete) upload();
    else image.addEventListener("load", upload, { once: true });
  }

  function initialize(gl, sea) {
    // The first sixteen units are shared by the scene and workshop.
    // This immutable tile lives with the context, like the noise map.
    const unit = 16;
    const tile = spectrum();
    // A cached page can briefly lack the material script during an update.
    if (tile) SeaRace.device.texture(gl, unit, 256, 256, tile, true);
    else SeaRace.device.texture(gl, unit, 1, 1, new Uint8Array([128, 128, 128, 255]), true);
    // At low camera angles a texel can stretch far along the view ray.
    const filter = gl.getExtension("EXT_texture_filter_anisotropic");
    if (filter) gl.texParameterf(gl.TEXTURE_2D, filter.TEXTURE_MAX_ANISOTROPY_EXT, 2);
    sand(gl);
    gl.activeTexture(gl.TEXTURE0);
    sea.use().int("ripples", unit);
  }

  // Canvas lacks mipmaps. Prepack two different scales and bearings in
  // one texel so its innermost loop can read both with a single lookup.
  function canvasSpectrum() {
    const tile = spectrum();
    if (!tile) return null;
    const table = new Uint32Array(256 * 256);
    for (let z = 0; z < 256; z++) {
      for (let x = 0; x < 256; x++) {
        const k = x + z * 256;
        const u = (3 * x - 2 * z) & 255, v = (2 * x + 3 * z) & 255;
        const j = (u + v * 256) * 4;
        table[k] = tile[4 * k] | (tile[4 * k + 1] << 8) | (tile[j + 2] << 16) | (tile[j + 3] << 24);
      }
    }
    return table;
  }

  // The opaque scene is still in the back buffer. Reuse the RGB texture
  // owned by the glow pass, which resolves it again after the water.
  function prepare(sea, glow, tier, shadows, trails, settings, projection, dive) {
    // Reuse the last recorded wet contact. The two sides can carry very
    // different loads in a turn, including when seeking through a replay.
    for (let i = 0; i < shadows.length; i++) {
      const hull = shadows[i];
      const point = trails[hull.id]?.head;
      const key = "railLoad[" + i + "]";
      if (!point?.froth || hull.jump > 0) {
        sea.vec4(key, 0, 0, 0, 0);
      } else {
        const power = Math.min(1.4, 2 * point.froth);
        sea.vec4(key, power * point.port.load, power * point.starboard.load, point.arm, point.radius);
      }
    }
    const refraction = SeaRace.pacing.lightLevel(settings?.refraction, tier > .5);
    const caustics = SeaRace.pacing.lightLevel(settings?.caustics, tier > 0, 1);
    sea.vec2("waterFeatures", refraction, caustics);
    if (refraction || dive) {
      const gl = sea.gl, { width, height } = gl.canvas;
      const scene = glow.through(width, height, refraction > 1 || dive);
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D, scene);
      if (glow.hdr) glow.hdr.resolve(width,height);
      else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, width, height);
    }
    sea.int("throughWater", refraction ? 6 : 0);
    const depth = refraction && glow.opaque.depth;
    sea.int("sceneDepth", depth ? glow.opaque.unit : 0);
    sea.float("depthScale", depth ? -.5 * projection[14] : 0);
    sea.int("sediment", 17);
  }

  const uniforms = `
    uniform sampler2D ripples, throughWater, sediment;
    uniform highp sampler2D sceneDepth;
    uniform float depthScale;
    uniform mat4 VP;
    uniform vec4 railLoad[6];
    uniform vec2 waterFeatures;

    // Trace sunlight back to the surface from the actual receiving depth.
    // The light and viewing paths have different lengths and attenuation.
    float focusedSun(vec2 bank,float depth,vec2 warp,float absorption,float footprint,
                     vec3 sunlight,float phase) {
      float path=depth*inversesqrt(.4372+.5628*sunlight.y*sunlight.y);
      vec2 at=(bank+sunlight.xz*(.7502*path))*.151+warp;
      float lod=max(0.,log2(max(.001,footprint)*38.66));
      vec4 beams=textureLod(ripples,at,lod);
      float crest=1.-smoothstep(.0,.44,beams.a);
      float light=.54*crest*crest;
      if(waterFeatures.y>1.5) {
        vec2 crossWave=mat2(.8,.6,-.6,.8)*at*.64-beams.xy*.084+vec2(.013,-.012)*phase;
        float lens=textureLod(ripples,crossWave,max(0.,lod-.64)).a;
        float band=1.-smoothstep(.0,.38,lens);
        light+=.38*band*band;
      }
      return light*exp(-absorption*path)*smoothstep(.012,.19,depth);
    }

    // Depth is A - B / clip.w. Recover the distance beyond this water
    // fragment in metres, without canceling two large world positions.
    float waterPath(float z,float distanceToEye) {
      float dz=z-gl_FragCoord.z;
      float span=depthScale*gl_FragCoord.w;
      return min(1000.,distanceToEye*max(0.,dz)/max(.0000001,span-dz));
    }

    // The resolved colour sample is bilinear. It is unsafe to borrow that
    // colour if even one of its four source pixels is above the surface.
    float nearestOpaque(vec2 uv,ivec2 size) {
      ivec2 lo=ivec2(floor(uv*vec2(size)-.5));
      ivec2 hi=clamp(lo+1,ivec2(0),size-1);
      lo=clamp(lo,ivec2(0),size-1);
      vec2 a=vec2(texelFetch(sceneDepth,lo,0).r,texelFetch(sceneDepth,hi,0).r);
      vec2 b=vec2(texelFetch(sceneDepth,ivec2(lo.x,hi.y),0).r,texelFetch(sceneDepth,ivec2(hi.x,lo.y),0).r);
      return min(min(a.x,a.y),min(b.x,b.y));
    }

    // Trace short upward rays through the opaque frame. Project a direction,
    // not two distant world positions. Clip w varies linearly in metres.
    // The alpha tells the caller how much of the planar fallback to replace.
    vec4 screenMirror(vec3 ray,float distanceToEye,float roughness) {
      float weight=smoothstep(.04,.22,ray.y)*(1.-smoothstep(.15,.38,roughness))
                  *(1.-smoothstep(12.,38.,distanceToEye));
      if(weight<.01) return vec4(0.);
      vec4 dir=VP*vec4(ray,0.);
      if(dir.w<=.08) return vec4(0.);
      ivec2 size=textureSize(sceneDepth,0);
      vec2 start=gl_FragCoord.xy/vec2(size);
      vec2 slope=.5*dir.xy-(start-.5)*dir.w;
      float origin=1./gl_FragCoord.w;
      float span=depthScale*gl_FragCoord.w;
      float lo=0.,hi=.18;
      for(int i=0;i<10;i++) {
        float w=origin+dir.w*hi;
        vec2 uv=start+slope*(hi/w);
        if(max(abs(uv.x-.5),abs(uv.y-.5))>=.499) break;
        ivec2 pixel=ivec2(uv*vec2(size));
        float z=texelFetch(sceneDepth,pixel,0).r;
        float denom=span-(z-gl_FragCoord.z);
        if(w*denom>=depthScale) {
          // Keep the first crossing. A nearer occluder must mask the
          // reflection, even if a second object lies further down the ray.
          for(int j=0;j<3;j++) {
            float t=.5*(lo+hi);
            float testW=origin+dir.w*t;
            vec2 testUV=start+slope*(t/testW);
            ivec2 testPixel=ivec2(testUV*vec2(size));
            float d=texelFetch(sceneDepth,testPixel,0).r;
            float testDenom=span-(d-gl_FragCoord.z);
            if(testW*testDenom>=depthScale) {
              hi=t; w=testW; uv=testUV; pixel=testPixel; denom=testDenom;
            } else lo=t;
          }
          float excess=w-depthScale/denom;
          float tolerance=.082+.033*hi;
          float edge=max(abs(uv.x-.5),abs(uv.y-.5));
          weight*=1.-smoothstep(.43,.495,edge);
          weight*=1.-smoothstep(tolerance*.3,tolerance,excess);
          weight*=smoothstep(.03,.16,hi*ray.y)*(1.-smoothstep(7.,14.,hi));
          weight*=smoothstep(.08,.38,dir.w);
          // Fetch the same pixel as the accepted depth. Filtering across a
          // silhouette would pull the colour of the sky or seabed into it.
          return vec4(texelFetch(throughWater,pixel,0).rgb,.68*weight);
        }
        lo=hi;
        hi=hi*1.45+.16;
      }
      return vec4(0.);
    }
  `;
  const normals = `
      // Directional wavelets travel over the displaced surface at different
      // speeds. A narrow, steep crest and broad trough avoid a sine-wave look.
      const mat2 turn=mat2(.8,.6,-.6,.8);
      vec2 u=x-.14*transport+vec2(.21,-.57)*t;
      vec3 longWave=texture(ripples,u*.046).rgb-.5;
      // Follow each crest along the line of sight. Confine parallax to the
      // short layers so that the physical waterline stays on the mesh.
      vec2 incidence=V.xz/max(.24,V.y);
      vec2 facetsAt=x+incidence*(.056+.028*min(WAVE,2.))*longWave.z;
      vec2 v=facetsAt-.081*transport-vec2(.4,.13)*t+.19*longWave.xy;
      vec3 chop=texture(ripples,turn*v*.143).rgb-.5;
      chop.xy=chop.xy*turn;
      vec2 shortWave=vec2(0.);
      if(detailTier>0.) {
        facetsAt+=incidence*.033*chop.z;
        vec2 w=facetsAt-.039*transport+vec2(.14,.19)*t+.059*chop.xy;
        shortWave=texture(ripples,w.yx*.384).gr-.5;
        if(detailTier>.25)
          shortWave+=.73*(texture(ripples,turn*(facetsAt-.023*transport-.24*t)*.93).rg-.5)*turn;
      }
      vec2 facets=longWave.xy*(.26+.48*longWave.z)+chop.xy*(.29+.6*chop.z)+.281*shortWave;
      facets+=.43*breeze*dot(breeze,facets);
      float chopScale=(.47+.4*min(WAVE,1.7)+.09*RAIN+.66*wake.b+.21*seaState.z)*(.58+.84*a.r);
      ripple=ripple*.75+facets*chopScale;
      float pressure=0.;
  `;
  const contact = `
        // Thin bow lines curl out along each real hull before the persistent
        // wake takes over. A craft at rest or in the air leaves no such line.
        if(distance2<6. && railLoad[i].z>0.) {
          vec4 rail=railLoad[i];
          float stern=clamp(1.-along/rail.z,0.,4.);
          float foamLine=abs(side)+.16*chop.x+.2*longWave.z;
          float ram=1.-smoothstep(.04,.23+.08*stern,abs(foamLine-.58*rail.w-.26*stern));
          float jet=1.-smoothstep(.12,max(.2,.1+rail.w),foamLine);
          float sheet=ram*smoothstep(0.,.68,stern)+jet*smoothstep(2.,2.52,stern);
          float power=min(1.36,mix(rail.x,rail.y,smoothstep(-.2,.2,side)));
          pressure=max(pressure,sheet*power*(1.-smoothstep(2.6,3.8,stern)));
        }
  `;
  const mirror = `
      // Increase the angular reach of the reflected scenery behind steep
      // wave faces. Preserve as much of the hull's reflection as possible.
      mirrorUV+=tilt*vec2(.046,.127)*(.17+.83*close)*(1.-.87*calm);
      float spark=pow(sat(1.11-nv),3.)*sat(.47+1.61*dot(-ripple,ahead));
  `;
  const screen = `
      if(detailTier==1. && mirrorDetail==1. && depthScale>0.) {
        vec4 local=screenMirror(R,dist,micro);
        reflection=mix(reflection,local.rgb,local.a);
      }
  `;
  const body = `
      // Follow Snell's law into the water (air / water = 1 / 1.333).
      // Project light arriving from the sun through a second wave layer.
      vec3 ray=refract(-V,N,.7502);
      float run=min(5.,max(.01,seaState.x))/max(.35,-ray.y);
      float incident=waterResponse.z*lit*(1.-NIGHT)*(1.-.93*CLOUDS)
                    *smoothstep(.02,.34,sun.y)*(1.-sat(wake.b+.54*wake.g));
      vec2 beamWarp=longWave.xy*.043+N.xz*(.032+.01*min(2.,WAVE))-transport*.01661;
      float caustics=0.;
      if(waterFeatures.y>1.5 && shoal>0. && incident>.002)
        caustics=incident*focusedSun(x+ray.xz*run,-ray.y*run,beamWarp,bedAbsorption.g,footprint,sun,t);
      float lightFace=dot(N.xz,sun.xz)+.52*longWave.z+.37*chop.z;
      float waveShade=sat(.53+1.54*lightFace+.4*(crest-.5));
      sea*=mix(vec3(.48,.53,.62),vec3(1.,1.02,1.04),waveShade);
      // Less red light survives the longer path through a trough.
      float shade=sat(.89-waveShade+.44*occlusion+.26*(1.-lit))*(1.-.63*shoal);
      sea*=mix(vec3(1.),vec3(.6,.81,1.23),shade);
      sea+=vec3(.0,.003,.022)*shade*(1.-NIGHT*.64);
      sea+=lit*(1.-NIGHT)*(.23+.56*forwardScatter)*shallow*
        smoothstep(.11,.64,lightFace)*(.44+.58*crest);
      sea+=caustics*shoal*vec3(.11,.29,.21);
  `;
  const sun = `
      // Backlit facets catch a little sky around the direct solar highlight.
      float glare=max(dot(R,sun),0.);
      float polish=sat(spark*(.91+1.4*chop.z+1.23*shortWave.x)-.27);
      float pin=smoothstep(.56,.94,spark+.34*(b.g-.5)+.39*shortWave.y+.61*chop.z);
      vec3 catchLight=mix(horizon,sunColor,.12+.4*glare);
      col+=(.28*polish*polish+.21*pin*(.59+.87*a.g))*lit*close*catchLight*(1.-wake.b);
  `;
  const foam = `
      // Cellular foam in two scales. Vary their size, advection and breakup
      // so that quiet sides of the wake open into dark, clear-water pockets.
      vec2 eddy=facetsAt-.021*transport+longWave.xy*.28+chop.xy*.071+drift*.67;
      vec4 bubbles0=texture(ripples,eddy*.351+vec2(.028,-.013)*t);
      vec4 bubbles1=detailTier==0.?small:texture(ripples,turn*eddy*.931+vec2(.017,.046)*t);
      float lace=1.-smoothstep(.034,.32,bubbles0.a);
      float fizzing=1.-smoothstep(.016,.58,bubbles1.a);
      float lather=sat(.65*lace+.59*fizzing);
      float rush=sat(max(pressure, .89*wake.b+.36*wake.g));
      float breath=sat(max(froth,.93*foamGain*pressure)+foamGain*(.44*wake.b+.2*whiteCap));
      float breakup=.61*gaps+.76*(bubbles0.z-.5)+.56*(bubbles1.z-.5);
      float tips=smoothstep(.22,.89,breath+breakup+.31*(lather-.37));
      float cover=smoothstep(.055,.37,breath);
      foam=sat(.24*foam+cover*(.32*lather+.61*tips+.22*breath));
      float billow=.78+.21*bubbles1.z+.1*lace+.14*tips+.12*lightFace;
      whiteWater=min(vec3(.995,1.,1.),whiteWater*vec3(1.104,.982,.987)*billow);
      whiteWater+=.06*lit*sunColor*fizzing*sat(shortWave.x+chop.z+.27)*(1.-NIGHT);
      col+=foamGain*rush*vec3(.044,.109,.115)*(1.-.68*NIGHT);
  `;
  const through = `
      // Locate the bed along the refracted view ray. Bound the displacement
      // and reject foreground discontinuities when only screen colour exists.
      // Deep water can still be clear over the first few centimetres of
      // a hull. Only use this shorter path when depth confirms a hit.
      float surfaceView=min(.74,.58*waterResponse.y)*close*(1.-foam)*(1.-fresnel);
      if(waterFeatures.x>0. && (transmission>.005 || (depthScale>0. && surfaceView>.015))) {
        ivec2 size=textureSize(throughWater,0);
        vec2 at=gl_FragCoord.xy/vec2(size);
        float straight=1000.;
        if(depthScale>0.) straight=waterPath(texelFetch(sceneDepth,ivec2(gl_FragCoord.xy),0).r,dist);
        vec4 clip=VP*vec4(p+ray*min(min(2.8,run),straight),1.);
        vec2 offset=clip.xy/max(.01,clip.w)*.5+.5-at;
        offset=offset/(1.+10.*length(offset));
        offset*=smoothstep(.0,.105,min(at.x,1.-at.x))*smoothstep(.0,.105,min(at.y,1.-at.y));
        vec3 base=textureLod(throughWater,at,0.).rgb;
        vec3 sampleBed=textureLod(throughWater,at+offset,0.).rgb;
        vec3 delta=sampleBed-base;
        float valid=1.-smoothstep(.08,.52,dot(delta,delta));
        float submerged=0.,travel=run;
        if(depthScale>0.) {
          float bent=waterPath(nearestOpaque(at+offset,size),dist);
          valid*=smoothstep(.005,.12,min(straight,bent));
          // Keep the solid part of a hull, piling or shoal in front of the
          // procedural bed. Only absorb light over the submerged distance.
          float objectDistance=mix(straight,bent,valid);
          // The sand texture has a 5 m parallax limit. Real geometry
          // can lie deeper and must still lose light below that cutoff.
          float column=min(24.,max(.01,seaState.x))/max(.35,-ray.y);
          submerged=1.-smoothstep(.9,1.1,objectDistance/max(.04,column));
          travel=min(column,objectDistance);
        }
        vec3 behind=base+delta*valid;
        float visibility=transmission;
        if(submerged>.002) {
          float nearHit=smoothstep(.005,.07,travel)*(1.-smoothstep(.45,3.8,travel));
          visibility+=max(0.,surfaceView-visibility)*nearHit*submerged;
          vec3 loss=exp(-bedAbsorption*travel);
          vec3 receiver=behind;
          if(waterFeatures.y>0. && incident>.002 && travel>.012) {
            // A hull or piling intercepts the beam before it reaches the
            // sand. Keep the same depth and foreground guard as refraction.
            vec3 hit=mix(-V,ray,valid)*travel;
            float beam=focusedSun(x+hit.xz,max(0.,-hit.y),beamWarp,bedAbsorption.g,footprint,sun,t);
            // Concentrate the light on dark surfaces with a soft shoulder
            // for pale stone and paint that is already close to white.
            vec3 gain=3.*incident*beam*sunColor;
            receiver*=(1.+gain)/(1.+gain*receiver);
          }
          behind=mix(behind,mix(shallow,receiver,loss),submerged);
        }
        // The procedural banks do not always have a bottom mesh. Limit
        // sand to charted shallows, letting boats and opaque banks occlude it.
        float clearPath=shoal*(1.-occlusion)*(1.-wake.b)*(1.-.86*shore.b)*(1.-submerged);
        if(clearPath>.002) {
          vec2 bank=x+ray.xz*run;
          float lod=max(0.,log2(max(.001,footprint)*119.));
          vec3 grain=textureLod(sediment,turn*bank*.305,lod).rgb;
          float rippleBed=waterFeatures.x>1.5 ?
            textureLod(sediment,bank.yx*.106,max(0.,lod-1.5)).g : .5;
          grain=clamp(2.4*grain+vec3(rippleBed)-vec3(1.69,1.58,1.43),.12,1.);
          vec3 bed=grain*mix(vec3(.86,.95,1.),sunColor,.43);
          bed*=mix(vec3(1.),vec3(.21,.32,.54),NIGHT);
          bed*=mix(.48,1.,lit)*.83+.73*caustics;
          vec3 filterWater=exp(-bedAbsorption*run);
          behind=mix(behind,mix(shallow,bed,filterWater),clearPath*.85);
        }
        result=vec4(mix(haze(col,p),behind,visibility),1.);
        return;
      }
  `;
  const sheet = `
    // Break the raised film along the direction of travel. Small knots of
    // water reflect the sky until the sheet tears at the trailing edge.
    if(abs(source.z)<1.5) {
      vec4 beads=texture(noiseMap,p.xz*.31+vec2(source.y*.22,p.y*.73));
      vec4 tears=texture(noiseMap,st*vec2(5.1,1.75)+.04*beads.ba);
      vec4 drops=texture(noiseMap,vec2(p.x+p.z,p.y)*.129+st*.021);
      vec3 face=cross(dFdx(p),dFdy(p));
      float facing=abs(dot(face,eye-p))/max(.000001,near*length(face));
      float rim=1.-clamp(facing,0.,1.);
      float light=smoothstep(.25,.78,.47*trace.r+.53*beads.r+.48*(beads.g-.5)+.16*rim);
      float sprayEnergy=clamp(2.2*source.x-.21,0.,1.);
      float tear=.47*tears.r+.24*trace.r+.29*beads.r+.32*(drops.g-.5);
      float clots=smoothstep(.11+.83*uv.y,.47+.91*uv.y,tear);
      float knots=smoothstep(.63+.14*rise,.95,beads.g*.41+drops.g*.67);
      float veil=fall*edge*sprayEnergy*smoothstep(.8,2.4,near)*(1.-smoothstep(31.,65.,near));
      alpha=mix(alpha,veil*(clots*(.33+1.28*light)+.76*knots),.83);
      vec3 foamLight=mix(vec3(.57,.74,.79),vec3(.97,.994,1.),light)+.17*knots;
      surface=mix(surface,foamLight*mix(vec3(1.),skyLight,.15),.79);
    }
  `;
  return { initialize, prepare, canvasSpectrum, uniforms, normals, contact, mirror, screen, body, sun, foam, through, sheet };
})();
