"use strict";

SeaRace.coastMaterials = (() => {
  // The same images feed the GPU array and the reduced software textures.
  // Decode once, including across a lost WebGL context. Never stall the menu.
  const neutral = [[128,123,114],[62,95,43],[129,119,105],[118,102,87],[164,158,149],[71,103,23],[53,72,29]];
  let ready;
  function layers() {
    return ready ??= Promise.all((SeaRace.shoreMaps || []).map(src => new Promise(resolve => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => resolve(image.naturalWidth === 512 && image.naturalHeight === 512 ? image : null);
      image.onerror = () => resolve(null);
      image.src = src;
    })));
  }

  function initialize(gl, program) {
    const unit = 19, target = gl.TEXTURE_2D_ARRAY, handle = gl.createTexture();
    const depth = neutral.length;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, handle);
    const placeholder = new Uint8Array(neutral.flatMap(c => [...c, 255]));
    gl.texImage3D(target, 0, gl.RGBA8, 1, 1, depth, 0, gl.RGBA, gl.UNSIGNED_BYTE, placeholder);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.activeTexture(gl.TEXTURE0);
    program.use().int("shoreLayers", unit);
    program.int("beachMap", 17);
    return layers().then(images => {
      if (!gl.isTexture(handle) || images.length !== depth || images.some(image => !image)) return false;
      const active = gl.getParameter(gl.ACTIVE_TEXTURE);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(target, handle);
      gl.texImage3D(target, 0, gl.RGBA8, 512, 512, depth, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (let i = 0; i < depth; ++i)
        gl.texSubImage3D(target, 0, 0, 0, i, 512, 512, 1, gl.RGBA, gl.UNSIGNED_BYTE, images[i]);
      gl.generateMipmap(target);
      gl.activeTexture(active);
      return true;
    });
  }

  // Two shared luminance levels (160 KiB total). Prefilter distant
  // shorelines so fine stone and leaves do not shimmer on small screens.
  const grain = [], distant = [];
  let reduced;
  function software() {
    return reduced ??= layers().then(async images => {
      const sand = SeaRace.sandMap;
      if (sand && !sand.complete) await sand.decode().catch(() => {});
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 128;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return false;
      ctx.imageSmoothingQuality = "high";
      const gains = [2.41, 1.83, 1.91, 1.54, 2.01, 1.41, 1.9, 1.54];
      for (const [i, image] of [...images, sand].entries()) {
        if (!image?.naturalWidth) continue;
        ctx.drawImage(image, 0, 0, 128, 128);
        const rgba = ctx.getImageData(0, 0, 128, 128).data;
        const middle = neutral[i]?.[1] ?? 165;
        const map = new Int8Array(128 * 128);
        for (let j = 0; j < map.length; ++j) {
          const value = (rgba[j * 4 + 1] - middle) * gains[i];
          map[j] = Math.max(-118, Math.min(93, value));
        }
        grain[i + 1] = map;
        const small = distant[i + 1] = new Int8Array(64 * 64);
        for (let j = 0; j < small.length; ++j) {
          const a = (j & 63) * 2 + (j >> 6) * 256;
          small[j] = (map[a] + map[a+1] + map[a+128] + map[a+129]) * .25;
        }
      }
      return grain.length === 9;
    }).catch(() => false);
  }

  const fragment = `
    uniform highp sampler2DArray shoreLayers;
    uniform sampler2D beachMap;
    uniform mat4 model;

    // Project in metres onto the three object axes. A steep face receives
    // the same texel density as flat ground. Animated objects keep their grain.
    vec3 outcrop(vec3 q, vec3 weight, float layer) {
      vec3 x=texture(shoreLayers,vec3(q.z,-q.y,layer)).rgb;
      vec3 y=texture(shoreLayers,vec3(q.x,q.z,layer)).rgb;
      vec3 z=texture(shoreLayers,vec3(q.x,-q.y,layer)).rgb;
      return x*weight.x+y*weight.y+z*weight.z;
    }

    vec3 relief(vec3 N, float displacement, float limit) {
      vec3 dx=dFdx(p),dy=dFdy(p);
      vec3 tangent=cross(dy,N),bitangent=cross(N,dx);
      float area=dot(dx,tangent);
      vec3 slope=tangent*dFdx(displacement)+bitangent*dFdy(displacement);
      slope*=sign(area)/max(abs(area),1.e-9);
      return normalize(N-slope*inversesqrt(1.+dot(slope,slope)/(limit*limit)));
    }

    vec2 facade(vec3 q,vec3 N) {
      if(abs(N.y)>.79)return q.xz;
      return vec2(abs(N.x)>abs(N.z)?q.z:q.x,-q.y);
    }

    void grass(inout vec3 c, inout vec3 N, float line) {
      vec2 uv=local.xz+local.y*vec2(.31,-.42);
      vec3 blades=texture(shoreLayers,vec3(uv*.182,5.)).rgb;
      float meadow=texture(shoreLayers,vec3(uv.yx*.049,5.)).g;
      float drift=noise2d(uv*.024);
      float seed=blades.g-.402;
      vec3 pasture=mix(blades,vec3(.269,.42,.143),.44)*vec3(.96,.97,1.3);
      float season=smoothstep(.03,.24,c.r-c.g);
      vec3 straw=mix(vec3(.74,1.,.51),vec3(1.,.73,.34),season);
      c=mix(pasture,straw*c,.34);
      c*=.81+.24*drift+.53*(meadow-.39)+.54*seed;
      c*=.69+.31*line;
      N=relief(N,.045*seed+.11*(meadow-.4),.214);
    }

    // Phase follows the incoming foam. A short rise and a longer drain leave
    // a film after the breaker recedes, including when seeking in a replay.
    float sandFilm(float dry,float grain,float bed) {
      float h=p.y-seaLevel;
      if(detailTier<=0. || h>=1.8 || h<-.2) return dry;
      vec3 delta=p-eye;
      float near=1.-smoothstep(2304.,12544.,dot(delta,delta));
      if(near<=0.) return dry;
      float pulse=t*1.72+dot(p.xz,vec2(.107,-.093))+.53*grain+.68*bed;
      float age=fract(pulse*.15915494+.18)-.18;
      float heat=(1.-NIGHT)*(1.-.77*CLOUDS)*(1.-RAIN);
      float wash=smoothstep(-.18,0.,age);
      float drain=smoothstep(0.,.82,age);
      float water=wash*(1.-mix(drain*drain,drain,heat));
      float reach=.36+.47*min(1.75,WAVE)+.17*bed-.09*grain;
      float film=(1.-smoothstep(reach-.21,reach+.28,h))*water;
      return dry*(1.-film*near);
    }

    // Spray reaches above the moving waterline. A vertical face catches
    // the crest higher but drains faster than a flat deck. Leave the bright
    // ramp arrows, vegetation, ice and the separate sand front alone.
    float hardFilm(float h,float slope,float grain) {
      if(detailTier<=0. || h<-.2 || h>2.25) return 0.;
      if(material!=0 && material!=1 && material!=3 && material!=10 &&
         material!=44 && material!=45 && material!=47 && material!=49) return 0.;
      vec3 delta=p-eye;
      float near=1.-smoothstep(1600.,9216.,dot(delta,delta));
      if(near<=0.) return 0.;
      float crest=.5+.68*min(1.75,WAVE)+.26*slope+.29*(grain-.5);
      float reach=1.-smoothstep(crest-.32,crest+.22,h);
      float phase=t*1.72+dot(p.xz,vec2(.107,-.093))+.53*(grain-.5);
      float age=fract(phase*.15915494+.18)-.18;
      float heat=(1.-NIGHT)*(1.-.77*CLOUDS)*(1.-RAIN);
      float air=min(1.,.04*length(wind));
      float dry=.81-.15*slope-.12*heat-.1*air+.14*RAIN;
      float wet=smoothstep(-.18,0.,age)*(1.-smoothstep(0.,dry,age));
      return near*smoothstep(-.2,.03,h)*reach*max(wet,.58*RAIN);
    }

    void terrain(inout vec3 c, inout vec3 N, inout float gloss, inout float exponent, inout float line) {
      vec3 weights=N*N;
      weights*=weights;
      weights/=max(.01,weights.x+weights.y+weights.z);
      float wet=max(.68*RAIN,1.-line);
      vec2 terrainUV=vec2(local.x+.57*local.z,.38*local.x-local.z+.93*local.y);
      float landscape=noise2d(terrainUV*.0134);
      if(material==1||material==7){
        // Horizontal bedding in the rock, interrupted by fractures along
        // another azimuth. Mix unequal scales to break up long repetitions.
        vec3 q=local;
        q.y+=q.x*.105-q.z*.062+(landscape-.49)*2.1;
        vec3 face=outcrop(q*.066,weights,0.);
        float vein=noise2d(vec2(terrainUV.x*.036,q.y*.181));
        float stratum=1.-smoothstep(.0,.13,abs(vein-.441));
        float fine=0.;
        if(detailTier>.0&&!mirror){
          vec3 split=outcrop((q+vec3(3.41,7.53,1.3))*.177,weights,0.);
          fine=split.g-.482;
        }
        float crevice=1.-smoothstep(.214,.469,face.g);
        float albedo=clamp(.94+2.42*(face.g-.482)+.88*fine+.42*(landscape-.48)-.125*stratum,.14,1.46);
        float displacement=.31*(face.g-.47)+.061*fine-.06*crevice-.032*stratum;
        N=relief(N,displacement,.48);
        if(material==1){
          vec3 pigment=mix(c,c*face*vec3(1.95,2.04,2.17),.3);
          c=pigment*albedo*(.96-.38*wet);
          float moss=smoothstep(.555,.74,landscape+.113*N.y-.17*wet+.08*vein);
          float green=smoothstep(.0,.067,c.g-c.b);
          c=mix(c,c*vec3(.69,1.16,.54),moss*green*.74);
          float garden=smoothstep(-.012,.094,c.g-c.r)*smoothstep(.21,.76,N.y);
          if(garden>.001) {
            vec3 copse=texture(shoreLayers,vec3(terrainUV*.026,6.)).rgb;
            c=mix(c,copse*(.68+.46*albedo),.82*garden);
            N=relief(N,garden*copse.g*.74,.37);
          }
          c*=1.-.24*crevice;
          gloss=.027+.34*wet;
          exponent=47.+62.*wet;
        }else{
          float depth=sat(.63-N.y*.51-.24*landscape);
          c=mix(c,vec3(.033,.322,.532),depth);
          c*=.81+.21*albedo;
          c+=vec3(.179,.275,.315)*(crevice+.41*stratum);
          gloss=.62;
          exponent=132.;
        }
      } else if(material==9||material==11||material==41){
        vec2 st=terrainUV*vec2(.144,.212);
        vec3 sand=texture(beachMap,st).rgb;
        float bed=texture(beachMap,local.zx*.056+landscape*.079).g;
        float grain=sand.g-.646;
        float collapse=bed-.646;
        float ridge=sin(terrainUV.x*3.47+terrainUV.y*5.87+landscape*11.);
        if(material==9 && albedo.g<=albedo.r+.02) {
          line=sandFilm(line,grain,collapse);
          wet=max(.68*RAIN,1.-line);
        }
        if(material==11){
          c*=.93+1.23*grain+.16*collapse+.08*landscape;
          c+=vec3(.04,.053,.069)*smoothstep(.12,.21,grain);
          gloss=.26;exponent=71.;
        }else{
          c=mix(c,c*sand*vec3(1.44,1.55,1.69),.63);
          c*=clamp(.95+1.52*grain+1.34*collapse+.13*landscape+.043*ridge,.46,1.23);
          c*=mix(vec3(1.),vec3(.58,.65,.71),wet);
          gloss=.052+.41*wet;
          exponent=31.+72.*wet;
        }
        N=relief(N,.033*grain+.116*collapse+.009*ridge,.178);
      }
    }

    void leaves(inout vec3 c, inout vec3 N, inout float gloss){
      vec2 uv=vec2(local.x-.68*local.z,local.y+.44*local.z+.22*local.x);
      vec3 group=texture(shoreLayers,vec3(uv*.112,1.)).rgb;
      vec3 twig=texture(shoreLayers,vec3(uv.yx*.347+.61,1.)).rgb;
      float life=group.g*.72+twig.g*.28;
      float cluster=life-.37;
      float grazing=1.-abs(dot(N,normalize(eye-p)));
      // Spatially filtered holes break up the silhouette in small clusters,
      // with the same coverage on the reflected and the direct view.
      vec2 branches=texture(noiseMap,uv*.47).rg;
      float split=.61*life+.21*branches.r+.18*branches.g;
      float dapple=smoothstep(.302,.572,split);
      // Avoid sealing gaps between clusters as their fine texture
      // approaches an averaged mip. Fade this cutout out in the distance.
      float edge=smoothstep(.27,.93,grazing);
      float near=1.-smoothstep(74.,167.,distance(p,eye));
      if(split<.313+.104*edge+near*(.017+.043*edge))discard;
      vec3 chlorophyll=clamp(group*vec3(3.04,2.48,4.52),.38,1.42);
      c*=mix(vec3(1.),chlorophyll,.54);
      c*=clamp(.96+1.68*cluster+.64*(twig.g-.37),.29,1.31);
      c=mix(c,group*vec3(.86,1.01,1.09)*(.58+.92*life),.26);
      c*=vec3(.93,.88,.92)*(.81+.37*dapple);
      float rim=sat(dot(-N,sun));
      c+=vec3(.091,.118,.016)*smoothstep(.33,.63,life)*(.41+rim)*(1.-NIGHT*.68);
      N=relief(N,.157*life+.037*twig.g+.028*dapple,.45);
      gloss=.065+.16*RAIN;
    }

    void finishCoast(inout vec3 c, inout vec3 N, inout float gloss, inout float exponent, float line) {
      float wet=max(RAIN*.61,1.-line);
      vec2 wall=facade(local,normalize(N*mat3(model)));
      if(material==0||material==2||material==44||material==47) {
        vec3 mortar=texture(shoreLayers,vec3(wall*.139,4.)).rgb;
        float stain=noise2d(wall*vec2(.105,.029));
        float pores=mortar.g-.621;
        float strength=material==2?.43:1.;
        c*=1.+strength*(1.9*pores+.29*(stain-.52)-.06);
        c*=mix(vec3(1.),vec3(.82,.83,.85),wet*strength);
        N=relief(N,.088*pores*strength,.24*strength);
        if(material==2)gloss=mix(.26,.64,wet);
      }else if(material==45||material==49){
        vec3 block=texture(shoreLayers,vec3(wall*.118,2.)).rgb;
        float joint=block.g-.467;
        c*=clamp(.96+1.71*joint,.46,1.44);
        N=relief(N,joint*.077,.265);
      }else if(material==48||(material==9&&albedo.g>albedo.r+.02)){
        grass(c,N,line);
      }else if(material==10) {
        vec3 board=texture(shoreLayers,vec3(wall*vec2(.21,.32),3.)).rgb;
        float grain=board.g-.4;
        c=mix(c,board*(.39+1.22*c),.43);
        c*=clamp(.97+1.65*grain,.32,1.39)*(1.-.29*wet);
        N=relief(N,.046*grain,.16);
        gloss=.086+.38*wet;
      }else if(material==4){
        vec3 patina=texture(shoreLayers,vec3(wall*.224,4.)).rgb;
        float oxide=smoothstep(.05,.174,.618-patina.g);
        c=mix(c,c*vec3(.99,.48,.21),oxide*.57);
        N=relief(N,.019*patina.g,.081);
        gloss*=1.-oxide*.62;
      }
    }

    vec3 outdoorLight(vec3 light,vec3 N,float visible,float line) {
      // The top-down shore atlas includes each roof and cliff overhang.
      // Compare height on two scales to soften contact under the eaves.
      float openness=1.;
      if(!mirror&&detailTier>.0){
        vec2 terrainUV=p.xz/768.+.5;
        float nearRoof=textureLod(shoreMap,terrainUV,.34).a*160.;
        float farRoof=textureLod(shoreMap,terrainUV,2.03).a*160.;
        float nearShade=smoothstep(.34,2.67,nearRoof-p.y);
        float farShade=smoothstep(1.32,7.83,farRoof-p.y);
        openness-=.244*nearShade+.19*farShade;
      }
      vec3 fill=mix(vec3(.37,.45,.56),vec3(.235,.325,.493),NIGHT);
      fill*=.94+.28*N.y;
      float key=.92-.54*RAIN-.35*SNOW-.43*NIGHT;
      float diffuse=max(0.,dot(N,sun));
      float sunlit=diffuse*key*(.06+.94*visible);
      float surface=sat(.76-.52*N.y)*(1.-line);
      fill+=mix(horizon,shallow,.77)*(.024+.134*surface);
      vec3 direct=mix(sunColor,vec3(1.,.945,.84),.13)*sunlit;
      vec3 natural=fill*openness+direct*(.74+.26*openness)+FLASH*.61;
      if(material==6||material==50||material==48)
        natural+=sunColor*vec3(.18,.24,.055)*sat(dot(-N,sun))*(1.-NIGHT)*visible;
      return mix(light,natural,material==5||material==13?.21:.83);
    }
  `;
  return { initialize, layers, fragment, software, grain, distant };
})();
