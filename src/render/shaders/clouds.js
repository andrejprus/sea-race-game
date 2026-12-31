"use strict";

SeaRace.clouds = (() => {
  // A small periodic density volume. One channel describes large wet air
  // masses, the second the rounded lobes on their edges. Both are sampled
  // in world space, including when rendering the reflected camera.
  const side = 64;
  function volume() {
    const random = SeaRace.math.random(516159);
    const count = side ** 3;
    const field = new Float32Array(count);
    const density = new Uint8Array(2 * count);
    const ease = new Float32Array(side);
    const cells = new Uint8Array(side);
    const next = new Uint8Array(side);
    for (let n = 4; n <= 32; n *= 2) {
      const lattice = Float32Array.from({ length: n ** 3 }, () => random() - .5);
      const gain = (4 / n) ** .68;
      for (let i = 0; i < side; ++i) {
        const v = i * n / side;
        cells[i] = v;
        next[i] = (cells[i] + 1) % n;
        const u = v - cells[i];
        ease[i] = u * u * (3 - 2 * u);
      }
      let k = 0;
      for (let z = 0; z < side; ++z) {
        const lower = cells[z] * n * n, upper = next[z] * n * n;
        for (let y = 0; y < side; ++y) {
          const a = lower + cells[y] * n, b = lower + next[y] * n;
          const c = upper + cells[y] * n, d = upper + next[y] * n;
          const v = ease[y], w = ease[z];
          for (let x = 0; x < side; ++x) {
            const l = cells[x], r = next[x], u = ease[x];
            const f = lattice[a + l] * (1 - u) + lattice[a + r] * u;
            const g = lattice[b + l] * (1 - u) + lattice[b + r] * u;
            const h = lattice[c + l] * (1 - u) + lattice[c + r] * u;
            const j = lattice[d + l] * (1 - u) + lattice[d + r] * u;
            field[k++] += gain * (((1 - v) * f + v * g) * (1 - w) + ((1 - v) * h + v * j) * w);
          }
        }
      }
    }
    for (let i = 0; i < count; ++i)
      density[i * 2] = Math.max(0, Math.min(255, 128 + field[i] * 207));

    // Splat only the neighbouring voxels of each lobe, wrapping all axes.
    for (let i = 0; i < 780; ++i) {
      const cx = random() * side, cy = random() * side, cz = random() * side;
      const radius = 4.5 + 2.5 * random();
      const f = 255 / (radius * radius);
      for (let z = Math.ceil(cz - radius); z < cz + radius; ++z) {
        for (let y = Math.ceil(cy - radius); y < cy + radius; ++y) {
          const s = 255 - f * ((z - cz) ** 2 + (y - cy) ** 2);
          if (s <= 0) continue;
          const row = ((z & 63) * side + (y & 63)) * side;
          for (let x = Math.ceil(cx - radius); x < cx + radius; ++x) {
            const k = 2 * (row + (x & 63)) + 1;
            density[k] = Math.max(density[k], s - f * (x - cx) ** 2);
          }
        }
      }
    }
    return density;
  }

  const lightUnit = 22;
  function initialize(gl, programs) {
    const unit = 18, target = gl.TEXTURE_3D;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, gl.createTexture());
    gl.texImage3D(target, 0, gl.RG8, side, side, side, 0, gl.RG, gl.UNSIGNED_BYTE, volume());
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(target);
    gl.activeTexture(gl.TEXTURE0);
    programs.cloud.use().int("vapour", unit);
    programs.sky.use().int("cloudLight", lightUnit);
  }

  // The reflected camera looks along the same rays with the screen
  // vertical and world Y reversed. Trace the upper hemisphere once for
  // both views, with room for an off-centre projection in a replay.
  function draw(renderer, frame, camera, projection) {
    const { gl, canvas, q, programs, cloudLight } = renderer;
    const { add, scale, view } = SeaRace.math;
    const ratio = q.detail === 1 ? .6 : q.detail >= .75 ? .44 : q.detail >= .5 ? .34 : .27;
    const budget = q.detail === 1 ? 1650000 : 455000;
    const factor = Math.min(ratio, Math.sqrt(budget / (canvas.width * canvas.height)));
    const w = Math.max(1, Math.round(canvas.width * factor));
    const h = Math.max(1, Math.round(canvas.height * factor));
    if (cloudLight?.width !== w || cloudLight.height !== h) {
      cloudLight?.dispose();
      renderer.cloudLight = new SeaRace.device.Target(gl, lightUnit, w, h, false);
      gl.activeTexture(gl.TEXTURE0);
    }
    renderer.cloudLight.bind();
    gl.disable(gl.DEPTH_TEST);
    const basis = view(camera.eye, camera.aim, camera.roll);
    const p = renderer.environment(programs.cloud, frame, camera.eye);
    p.float("skyDetail", q.detail);
    p.float("skySite", frame.track?.index || 0);
    p.vec3("forward", add(basis.forward, scale(basis.side, projection[8] / projection[0])));
    p.vec3("side", scale(basis.side, 1 / projection[0]));
    p.vec3("up", scale(basis.up, (1 + Math.abs(projection[9])) / projection[5]));
    renderer.screen.draw();
  }

  const march = `
    uniform highp sampler3D vapour;
    uniform float skyDetail, skySite;

    // Distances are in cloud-base heights. Curvature limits the path at
    // the horizon and keeps the lower edge continuous on a pitched camera.
    float shellDistance(float height, float y) {
      return 2.*height/(y+sqrt(y*y+.0091*height));
    }

    // Integrate light through the lower cloud deck, front to back.
    // A second sample towards the light estimates shadowing within a lobe.
    vec4 cumulus(vec3 d, float sunward) {
      float y=max(.001,d.y);
      float floorHeight=max(.08,1.-eye.y*.00052);
      // Below ten degrees of elevation the far side of the layer dissolves
      // in haze. Shorten this part of the ray instead of sampling a row of
      // thin, widely spaced slices across the horizon.
      float elevation=sqrt(y*y+.0196);
      float bottom=shellDistance(floorHeight,elevation);
      float top=shellDistance(floorHeight+.44+.19*CLOUDS,elevation);
      float span=top-bottom;
      float layers=skyDetail>.8 ? 12. : skyDetail>.55 ? 9. : skyDetail>.28 ? 6. : skyDetail>0. ? 4. : 3.;
      float stepSize=span/layers;
      float extinction=(2.7+3.1*CLOUDS)*min(.31,stepSize);
      vec3 origin=eye*.00052-vec3(transport.x,.0,transport.y)*.00044;
      vec3 offset=vec3(.614,.247,.397)+fract(skySite*vec3(.416083,.89277,.25861));
      vec3 stepDir=vec3(d.x,elevation,d.z);
      vec3 anchor=origin+bottom*stepDir;
      float humid=.51*(CLOUDS-.48)-.007-.032*NIGHT;
      float twilight=(1.-smoothstep(.06,.29,sun.y))*(1.-NIGHT);
      float forwardGlow=pow(sunward,14.)*.61+pow(sunward,112.)*.7;
      vec3 under=mix(zenith*.44+horizon*.42,cloudColor*.63,.49);
      under*=mix(vec3(.79,.85,.98),vec3(.78,.77,.89),twilight);
      vec3 rim=mix(cloudColor,sunColor,.31*(1.-NIGHT));
      rim+=vec3(.114,.077,.022)*twilight;
      vec3 scatter=vec3(0.);
      float through=1.;
      float lod=clamp(1.3-2.1*skyDetail+.245*(bottom-1.),0.,3.);
      float fineLod=clamp(log2(8.7*stepSize)+.31-.53*skyDetail,lod,3.8);
      // A world-anchored, continuous phase keeps the sun and its reflection
      // in sync without an animated screen-space dither when the game pauses.
      vec2 phase=textureLod(vapour,d*3.1+offset,0.).rg;
      float jitter=clamp((phase.r+phase.g-1.)*.61,-.39,.39)*smoothstep(.064,.283,stepSize);
      float remote=1.-smoothstep(.06,.32,y);
      for(int i=0;i<12;i++){
        if(float(i)>=layers||through<.018)break;
        float sampleAt=float(i)+.5+jitter;
        float z=sampleAt/layers;
        vec3 q=anchor+stepDir*(stepSize*sampleAt);
        vec3 uvw=offset+q*vec3(.159,.211,.159);
        vec2 wet=textureLod(vapour,uvw,lod).rg;
        float profile=smoothstep(.57,1.04,z)*.37+.156*(1.-smoothstep(0.,.26,z));
        float water=wet.r+humid-.465-profile;
        if(water<-.22)continue;
        vec3 fine=uvw.zxy*3.86+vec3(.0,t*.00053,.0);
        vec2 curl=textureLod(vapour,fine,fineLod).rg;
        water+=.217*(wet.g-.52)+.25*(curl.r-.48)+.161*(curl.g-.54);
        if(skyDetail>.28){
          vec2 tips=textureLod(vapour,fine.yzx*2.7+wet.g*.044,fineLod+.45).rg;
          water+=.134*(tips.r+tips.g-.99);
        }
        float weight=smoothstep(-.044*remote,.21+.033*remote,water);
        if(weight<.003)continue;
        vec3 shadeDir=sun*vec3(.037,.072,.037);
        vec2 shade=textureLod(vapour,uvw+shadeDir,lod+.42).rg;
        float facing=clamp(.39+2.7*(wet.r-shade.r)+.62*(wet.g-shade.g)+.24*z,.0,1.);
        float density=sat((shade.r+humid+.15*shade.g-.398)*3.3);
        float lit=sat(.055+.33*z+.57*facing+.37*(1.-density)-.35*RAIN);
        vec3 light=mix(under,rim,lit);
        float edge=(1.-density)*(.86-.42*weight);
        light+=sunColor*edge*(.23+forwardGlow)*(1.-.94*NIGHT)*(1.-.86*RAIN);
        float alpha=1.-exp(-extinction*weight);
        scatter+=through*alpha*light;
        through*=1.-alpha;
      }
      float air=smoothstep(.012,.153+.087*RAIN,y);
      return vec4(scatter*air,air*(1.-through));
    }

    uniform vec3 forward, side, up;
    in vec2 uv;
    out vec4 result;
    void main() {
      vec3 d=normalize(forward+uv.x*side+uv.y*up);
      d.y=abs(d.y);
      if(d.y<=.012){result=vec4(0.);return;}
      result=cumulus(d,sat(dot(d,sun)));
      result.rgb*=.625;
    }
  `;

  const fragment = `
    uniform sampler2D cloudLight;
    uniform vec2 cloudRows;
    uniform float skySite;
    vec3 sky(vec3 d,vec2 coord) {
      float y=max(.001,d.y);
      float s=sat(dot(d,sun));
      vec3 base=skyGradient(d);
      if(d.y<=0.)return base;
      if(NIGHT>0.) {
        base+=NIGHT*starlight(d);
        if(AURORA>0.) base+=1.38*AURORA*aurora(d);
      }
      // High streaks travel on a separate, faster wind layer.
      vec2 uv=d.xz/(y+.103);
      vec2 high=mat2(.043,.027,-.02,.105)*uv-transport*.00013+fract(skySite*vec2(.284,.943));
      float veil=textureLod(noiseMap,high,.42).r;
      float ice=textureLod(noiseMap,high*vec2(2.4,6.1)+.14*veil,.68).r;
      float cirrus=smoothstep(.48,.81,.72*veil+.28*ice)*smoothstep(.032,.25,y);
      base=mix(base,cloudColor,cirrus*(.18+.17*CLOUDS)*(1.-.8*NIGHT));
      vec2 at=vec2(coord.x,coord.y*cloudRows.x+cloudRows.y);
      vec4 cover=textureLod(cloudLight,at*.5+.5,0.);
      cover.rgb*=1.6;
      float diffuse=1.-.88*cover.a;
      float halo=.24*pow(s,38.)+.28*pow(s,277.)+.75*pow(s,1667.);
      float rim=1.-.75*RAIN-.17*SNOW;
      vec3 warmth=mix(sunColor*vec3(1.,.945,.84),sunColor,NIGHT);
      base+=warmth*halo*(1.-base*.76)*rim*(1.-.7*NIGHT);
      float disc=smoothstep(.999825-.00034*NIGHT,.99991-.00029*NIGHT,s);
      vec3 source=vec3(1.42,1.37,1.18);
      if(NIGHT>0.&&s>.9985){
        vec2 moon=vec2(dot(d-sun,normalize(vec3(sun.z,0.,-sun.x))),d.y-sun.y);
        float craters=textureLod(noiseMap,moon*14.+.61,.96).r+textureLod(noiseMap,moon*43.,1.62).r*.36;
        source=mix(source,vec3(.72,.83,1.)*(.63+.59*craters),NIGHT);
      }
      base+=disc*source*rim;
      base=base*(1.-cover.a)+cover.rgb;
      base+=frontLight.y*vec3(.18,.115,.045)*exp(-6.*y)*(.5+s);
      float dusk=(1.-smoothstep(.11,.29,sun.y))*(1.-NIGHT);
      base+=vec3(.25,.099,.034)*dusk*(.28+pow(s,5.))*exp(-y*2.)*diffuse;
      if(FLASH>.001)base+=FLASH*(vec3(.38,.47,.66)*(.66+.44*cover.a)
        +vec3(.71,.86,1.)*discharge(d));
      vec3 over=max(vec3(0.),base-.805);
      return min(base,vec3(.805))+over/(1.+4.1*over)+disc*.19*(1.-cover.a);
    }
  `;
  return { initialize, draw, march, fragment };
})();
