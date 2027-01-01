"use strict";

SeaRace.finishes = (() => {
  // Capture the empty workshop once from the centre of the stand. All
  // models, accessories and paint changes share the same six faces. In
  // races the material instead samples the actual shore, sky and sea.
  const sides = [
    [1, 0, 0], [-1, 0, 0], [0, 1, -.000001],
    [0, -1, -.000001], [0, 0, 1], [0, 0, -1],
  ];

  class Workshop {
    constructor(gl, program) {
      this.gl = gl;
      this.program = program;
      this.cube = this.allocate(1);
      this.size = 1;
      program.use().int("workshopMap", 21);
      program.int("raceVapour", 18);
    }

    allocate(size) {
      const gl = this.gl;
      const cube = gl.createTexture(), target = gl.TEXTURE_CUBE_MAP;
      gl.activeTexture(gl.TEXTURE0 + 21);
      gl.bindTexture(target, cube);
      gl.texStorage2D(target, 1 + Math.log2(size), gl.RGBA8, size, size);
      if (size === 1) {
        const pixel = new Uint8Array([0, 0, 0, 255]);
        for (let i = 0; i < 6; ++i) {
          gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, 0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        }
      }
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.activeTexture(gl.TEXTURE0);
      return cube;
    }

    trim(detail) {
      if (this.size === 1 || detail >= .5) return;
      this.gl.deleteTexture(this.cube);
      this.cube = this.allocate(1);
      this.size = 1;
      this.program.use().float("workshopSize", 0);
    }

    capture(renderer, frame, list, craft) {
      const size = renderer.q.detail >= .75 ? 256 : renderer.q.detail >= .5 ? 128 : 1;
      if (size === this.size) return;
      const gl = this.gl;
      const texture = this.allocate(size);
      const program = this.program.use();
      program.float("workshopSize", 0);
      if (size > 1) {
        // Sample only the old map while filling the new one. The rider and
        // craft never illuminate themselves or the following selection.
        gl.activeTexture(gl.TEXTURE0 + 21);
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.cube);
        gl.activeTexture(gl.TEXTURE0);
        const fbo = gl.createFramebuffer(), depth = gl.createRenderbuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
        const projection = SeaRace.math.perspective(Math.PI / 2, 1, .075, 145);
        const eye = [0, 1.31, 0];
        const room = list.slice(0, list.length - craft.length);
        gl.viewport(0, 0, size, size);
        program.int("workshopCapture", 1);
        for (let i = 0; i < sides.length; ++i) {
          const axis = sides[i];
          const aim = SeaRace.math.add(eye, axis);
          const roll = axis[1] ? 0 : Math.PI;
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
            gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, texture, 0);
          renderer.drawScene(frame, room, { eye, aim, roll, probe: true }, projection);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.deleteFramebuffer(fbo);
        gl.deleteRenderbuffer(depth);
        gl.activeTexture(gl.TEXTURE0 + 21);
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
        gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
        gl.activeTexture(gl.TEXTURE0);
        program.use().int("workshopCapture", 0);
        program.float("workshopSize", size);
      }
      gl.deleteTexture(this.cube);
      this.size = size;
      this.cube = texture;
    }
  }

  const fragment = `
    uniform highp samplerCube workshopMap;
    uniform highp sampler3D raceVapour;
    uniform float workshopSize, raceSite;
    uniform bool workshopCapture;
    uniform vec4 gearWet;

    float soaked(int part) {
      if(studio)return 0.;
      if(ghost)return .47+.43*RAIN;
      if(part==4||part==6)return gearWet.w;
      if(part==3||part==7)return gearWet.z;
      if(part==1 && material==3 && local.y>.44 && local.z<.24 && abs(local.x)<.27)
        return gearWet.y;
      return gearWet.x;
    }

    // Project the reflected ray onto the real room dimensions before
    // sampling the probe. The bow is more than two metres from its centre.
    vec3 inWorkshop(vec3 R,float roughness) {
      vec3 studioBase=studioLight(R);
      if(workshopSize<2.)return studioBase;
      vec3 wall=mix(vec3(-9.5,0.,-9.5),vec3(9.5,6.69,9.5),step(vec3(0.),R));
      vec3 crossing=(wall-p)*sign(R+vec3(1.e-7))/max(abs(R),vec3(.000001));
      float dist=max(.01,min(min(crossing.x,crossing.y),crossing.z));
      vec3 sampleAt=p+R*dist-vec3(0.,1.31,0.);
      float lod=roughness*4.8+.11;
      vec3 room=textureLod(workshopMap,sampleAt,lod).rgb;
      float hot=smoothstep(.48,.97,max(room.r,max(room.g,room.b)));
      room*=1.28+hot*.92;
      // The octagonal ceiling lamp is narrower than a low mip texel.
      vec2 at=p.xz+(4.822-p.y)*R.xz/max(.001,R.y);
      vec2 a=abs(at);
      float r=max(max(a.x,a.y),.7071068*(a.x+a.y));
      float width=.092+roughness*.67;
      float lamp=1.-smoothstep(width*.71,width*1.52,abs(r-3.36));
      room+=vec3(.82,.93,1.)*lamp*smoothstep(.035,.38,R.y)/(1.+roughness*2.7);
      return room*.91+.32*studioBase;
    }

    vec3 onCourse(vec3 R,vec3 N,float roughness) {
      // When the whole craft is small, a shoreline reflected in a panel
      // falls below a pixel. Fade to the local sky and water irradiance.
      float distant=mirror||detailTier==0. ? 1. : smoothstep(13.,24.,distance(p,eye));
      vec3 average=mix(shallow*.55,skyGradient(R),smoothstep(-.19,.12,R.y));
      if(distant>=1.)return average;
      vec3 environment=coastalLight(R,N,roughness);
      if(detailTier>=.5&&R.y>.035){
        float y=sqrt(R.y*R.y+.0196);
        float distanceToBase=2.4/(y+sqrt(y*y+.011));
        vec3 offset=vec3(.614,.247,.397)+fract(raceSite*vec3(.416083,.89277,.25861));
        vec3 cloud=p*.00052-vec3(transport.x,.0,transport.y)*.00044+vec3(R.x,y,R.z)*distanceToBase;
        vec2 wet=textureLod(raceVapour,offset+cloud*vec3(.159,.211,.159),roughness*2.6).rg;
        float cover=smoothstep(.52,.855,wet.r+.158*wet.g+.52*(CLOUDS-.48));
        vec3 shade=mix(horizon,cloudColor,.74)*(1.-.4*NIGHT);
        environment=mix(environment,shade,cover*smoothstep(.02,.23,R.y)*.88);
      }
      return mix(environment,average,distant);
    }

    // Droplets are sampled in metres, fixed to each part. An irregular
    // footprint, pinning and surface slope change the glint. Blend away
    // whole cells below their projected size instead of sparkling at a distance.
    float beadLayer(vec2 at,float scale,float density,float stretch) {
      vec2 uv=at*vec2(scale,scale*stretch);
      uv+=vec2(.127*uv.y,-.241*uv.x);
      vec2 footprint=fwidth(uv);
      float visible=1.-smoothstep(.117,.45,max(footprint.x,footprint.y));
      if(visible<=0.)return 0.;
      ivec2 cell=ivec2(floor(uv));
      vec4 seed=texelFetch(noiseMap,cell&ivec2(511),0);
      // Only green is white noise. The red field and its derivatives
      // move together across many cells, leaving rows on flat panels.
      vec2 jitter=vec2(texelFetch(noiseMap,(cell+ivec2(135,91))&ivec2(511),0).g,
        texelFetch(noiseMap,(cell+ivec2(217,317))&ivec2(511),0).g);
      float radius=.058+.168*seed.g*seed.g;
      vec2 q=fract(uv)-.5-(jitter-.5)*(.91-2.*radius);
      q.x+=q.y*(seed.b-.5)*.61;
      q.x*=1.+q.y*.63;
      float r2=dot(q,q)/(radius*radius);
      float pin=fract(31.52*jitter.y+7.13*seed.g);
      return visible*smoothstep(.0,.118,pin+density+.39*(seed.r-.5)-1.)*sqrt(sat(1.-r2))
        *smoothstep(.0,.16,density);
    }

    // On steep panels a few beads join and run down, leaving a thinning
    // streak. The clock comes from the pose, including on a replay seek.
    float runoff(vec2 uv,float wet,float slope) {
      vec2 at=uv*vec2(28.,5.);
      vec2 px=fwidth(at);
      float fade=1.-smoothstep(.08,.24,max(px.x,px.y));
      float flow=smoothstep(.51,.91,wet)*smoothstep(.27,.76,slope);
      if(fade*flow<=0.)return 0.;
      float seed=texelFetch(noiseMap,ivec2(int(floor(at.x))&511,185),0).g;
      float phase=fract(at.y+seed*37.-t*(.29+.48*seed))-.53;
      float x=fract(at.x)-.24-.52*seed+.032*sin(11.*at.y+32.*seed);
      float bead=sat(1.-dot(vec2(x,phase*5.),vec2(x,phase*5.))*123.);
      float path=(1.-smoothstep(.0,.052,abs(x)))*smoothstep(-.46,0.,phase)*(1.-step(0.,phase));
      return fade*flow*(bead+.29*path);
    }

    // Sea spray adheres to the posed surface. Map it in the face chart
    // or the unposed body, so head turns and elbow flexion carry the beads.
    vec3 sprayLight(vec3 skin,vec3 N,vec3 V,float eyes) {
      if(studio||mirror||detailTier<=.25||material==28)return skin;
      vec2 uv=material==17 ? local.xy*vec2(.31,.245) :
        vec2(local.x+.57*local.z,local.y-.41*local.z);
      float film=soaked(abs(region));
      float drop=beadLayer(uv,87.,film,.77)*(1.-eyes);
      vec3 glint=relief(N,.00075*drop,.57);
      vec3 R=reflect(-V,glint);
      float edge=pow(1.-sat(dot(V,glint)),3.);
      float key=pow(sat(dot(R,sun)),63.)*(1.-NIGHT)*(1.-.75*RAIN);
      vec3 sky=mix(horizon,zenith,sat(R.y));
      vec3 sea=mix(deep,shallow,.59);
      vec3 reflected=mix(sea,sky,smoothstep(-.16,.19,R.y));
      vec3 light=sunColor*key+mix(reflected,horizon,.23)*(.32+.68*edge);
      float coat=(.16+.42*edge)*film+drop*(.61+.28*edge);
      return skin*(1.-.103*drop-.045*film)+light*coat*(1.-shelter);
    }

    // Two alternating tows pass over one another. Keep the broad
    // directional sheen after the individual fibres fall below a pixel.
    vec2 weave(vec2 uv) {
      vec2 u=vec2(uv.x+uv.y,uv.x-uv.y)*83.;
      vec2 width=fwidth(u);
      float resolved=1.-smoothstep(.19,.77,max(width.x,width.y));
      vec2 pattern=fract(u);
      vec2 twill=sin(pattern*3.141593);
      float along=step(2.,mod(floor(u.x)+floor(u.y),4.));
      float ridge=mix(twill.x,twill.y,along);
      float filaments=cos(37.6991*mix(pattern.x,pattern.y,along));
      return vec2((ridge-.64+.13*filaments)*resolved,(along-.5)*resolved);
    }

    vec3 copperHair(vec3 N,vec3 V){
      // Tangent and two offset specular lobes follow the knotted locks
      // as they turn. UVs, unlike the posed position, are constant in time.
      vec2 uv=local.xy;
      float u=uv.x*6.2831853;
      uv.x+=.011*sin(7.*u+uv.y*14.)+.0062*sin(12.*u+uv.y*44.);
      vec3 fiber=texture(riderMap,uv,-.37).rgb;
      float threads=texture(riderMap,uv*vec2(2.,1.14)+vec2(.197,.099),-.45).r-.45;
      float bundles=texture(noiseMap,vec2(uv.x,uv.y*.019)).g-.5;
      float wet=studio?.03:soaked(abs(region));
      float lift=threads+.47*bundles+.49*(fiber.g-.24);
      N=microNormal(N,.000113*lift);
      vec3 T=dFdx(p)*dFdy(uv.x)-dFdy(p)*dFdx(uv.x);
      T*=inversesqrt(max(dot(T,T),1.e-20));
      T*=dot(T,dFdx(p)*dFdx(uv.y)+dFdy(p)*dFdy(uv.y))<0.?-1.:1.;
      vec3 H=normalize(V+sun);
      float facing=sat(dot(N,V));
      float wrap=smoothstep(-.47,.94,dot(N,sun));
      float rim=pow(1.-facing,2.52);
      float lit=shadowTexel==0. && !studio?1.:visibility(p,.00086);
      float along=dot(T,H)+.29*lift;
      float primary=along+.058-.06*wet,secondary=along-.251;
      float silk=pow(sat(1.-primary*primary),42.+wet*38.);
      float bounce=pow(sat(1.-secondary*secondary),22.);
      float broad=smoothstep(-.17,.92,dot(N,H));
      float exposure=(1.-.52*RAIN-.43*SNOW-.61*NIGHT)*(.28+.72*lit);
      vec3 tone=vec3(1.17,.963,.907)*fiber*local.z;
      tone*=1.-.142*wet+.51*threads+.24*bundles;
      vec3 key=mix(sunColor,vec3(1.,.924,.763),studio?.9:.32);
      vec3 hair=tone*(.51+.63*wrap*exposure+.079*N.y);
      hair*=mix(vec3(1.),vec3(.62,.68,.89),NIGHT);
      hair+=exposure*broad*(key*vec3(.173,.122,.088)*silk*(.79+.86*lift+.37*wet)
        +tone*vec3(.314,.207,.142)*bounce);
      // Sky light and the two banks of workshop lights are broader than
      // the direct highlight. Emphasise individual hairs at grazing angles.
      vec3 fill=studio?mix(vec3(.21,.089,.036),vec3(.063,.114,.162),.5+.5*N.x)
        :mix(vec3(.19,.084,.026),horizon*.173,wet);
      hair+=fill*rim*(.87+.28*N.y+.65*lift)*(1.-.48*NIGHT);
      return hair*(1.-.79*shelter);
    }

    // Lacquered panels, visors, machined aluminium and vulcanised rubber
    // keep the same material response on the stand, in a race and in replays.
    void finishPart(inout vec3 c,inout vec3 N,vec3 V,int part,int style,
      out float rough,inout float beads) {
      bool paint=material==2, metal=material==4, glass=material==8;
      vec3 localN=normalize(N*mat3(model));
      vec2 uv=facade(local,localN);
      vec2 detail=vec2(local.z+.73*local.x,local.y+.3*local.z-.52*local.x);
      vec4 speck=texture(noiseMap,detail*1.72);
      float grain=speck.g-.5;
      float wear=texture(noiseMap,detail*vec2(.51,7.61)).r-.5;
      float wet=soaked(part);
      float bump=.000038*wear;
      if(paint){
        rough=.173;
        // A very shallow crown between rails catches a moving horizon
        // across the broad fairing, without changing its outline or decals.
        if(part==1) {
          float side=smoothstep(.24,.62,abs(local.x));
          float line=.241-.104*local.z-.086*local.z*local.z;
          float sidewall=side*smoothstep(.32,.89,abs(localN.x));
          float hood=smoothstep(.19,.91,local.z)*smoothstep(.3,.85,localN.y);
          vec3 slope=vec3(local.x*.21*hood,clamp((local.y-line)*.83,-.18,.172)*sidewall,
            (.116*local.z+.035)*sidewall);
          N=normalize(N+mat3(model)*slope);
        }
        float fresnel=1.-sat(dot(N,V));
        if(style==1){
          rough=.71;
          c*=.93+.156*grain;
          bump+=.000114*grain;
        }else if(style==2){
          rough=.238+.036*wear;
          float flakes=smoothstep(.15,.43,grain);
          c*=.943+.32*grain;
          c+=vec3(.118,.132,.157)*flakes;
          bump+=.000061*grain;
        }else if(style==3){
          vec3 pearl=.5+.5*cos(vec3(.79,3.27,5.63)+6.52*fresnel+.13*wear);
          c=mix(c,pearl,.19+.52*smoothstep(.06,.91,fresnel));
          rough=.155;
        }else if(style==4){
          vec2 cloth=weave(uv);
          c=mix(vec3(.082,.117,.164),c,.32)*(.95+.49*cloth.x+.34*cloth.y);
          bump+=.00037*cloth.x;
          rough=.254-.125*cloth.y;
        }else if(style==5) {
          rough=.077+.023*wear;
        }
      }else if(metal) {
        float cut=texture(noiseMap,uv*vec2(.15,9.5)).g-.5;
        c*=.94+.23*cut+.084*wear;
        rough=.205-.115*c.g+.137*abs(wear);
        bump=.000054*cut;
      }else if(glass){
        rough=.062;
        bump*=.34;
      }else{
        // Grip rubber and oxidised black inserts have broad highlights.
        vec2 tread=weave(uv*1.58);
        float ridge=tread.x*.31;
        c*=.961+.19*grain+.146*wear+ridge;
        rough=(part==4?.43:.6)+.041*grain;
        bump+=.00047*ridge+.00012*grain;
      }
      c*=1.-wet*(metal||paint||glass?.061:.185);
      bump*=1.-.33*wet;
      if(!studio && !mirror && detailTier>.25 && (metal||paint||glass)){
        float slope=1.-abs(localN.y);
        beads=beadLayer(uv,45.,wet,1.-.24*slope);
        if(detailTier>.55)
          beads+=.64*beadLayer(detail+.15,104.,wet*1.14,.97-.13*slope)+runoff(uv,wet,slope);
        c*=1.-.27*beads;
        rough=mix(rough,.048,min(.74,beads));
        bump+=.00194*beads;
      }
      N=relief(N,bump,.093+.48*beads);
      rough=clamp(rough*(1.-wet*.35),.052,.83);
    }

    // Evaluate a wider lobe below the lacquer and a sharp top coat. Keep
    // enough low-angle reflected light for black and metallic colourways.
    vec3 coated(vec3 base,vec3 N,vec3 V,int style,float rough,float beads,float visible) {
      bool paint=material==2, metal=material==4, glass=material==8;
      bool chrome=paint && style==5;
      float facing=sat(dot(N,V));
      float ndl=dot(N,sun);
      float key=sat(ndl);
      float reflection=pow(1.-facing,4.52);
      float ao=1.-shelter;
      float power=(1.-.48*RAIN-.35*SNOW-.43*NIGHT);
      vec3 R=reflect(-V,N);
      vec3 env=studio?inWorkshop(R,rough):onCourse(R,N,rough);
      vec3 source=mix(sunColor,vec3(1.,.959,.887),studio?.9:.061);
      vec3 fill=mix(vec3(.409,.471,.591),vec3(.184,.223,.384),NIGHT);
      fill*=.94+.34*N.y;
      vec3 light=fill+source*power*(.054+.934*visible)*key+FLASH*.64;
      float rim=1.-facing;
      if(studio){
        vec3 left=vec3(.93,.467,.23)*sat(-N.x);
        vec3 right=vec3(.123,.666,1.)*sat(N.x);
        light=vec3(.54,.547,.585)*(.935+.33*N.y)+(left+right)*(.245+.18*rim);
        light+=source*key*(.21+.665*visible);
        if(p.y<.46)
          light*=mix(.67,1.,smoothstep(.13,.46,p.y));
      }else{
        vec3 bounce=mix(shallow,vec3(.33,.86,.98),.32)*(1.-.78*NIGHT);
        float distanceToSea=max(.0,p.y-seaLevel);
        float caustic=noise2d(p.xz*.82+vec2(.014,-.029)*t);
        float glimmer=1.-smoothstep(.009,.134,abs(.52-caustic));
        light+=bounce*(.11+.23*glimmer)*exp(-1.32*distanceToSea)*(.61-.56*N.y);
        light+=vec3(.065,.092,.127)*(1.-key)*sat(dot(V,N))*(1.-NIGHT);
      }
      float F0=glass?.364:metal?.581:chrome?.726:paint?(style==1?.044:style==2?.235:.183):.042;
      float f=mix(F0,.93,reflection)*(1.-.73*rough);
      f+=soaked(abs(region))*(1.-f)*(.043+.053*rim);
      if(glass){
        float film=pow(rim,2.);
        env=mix(env,env*(.76+base*.82),.5+.42*film);
      }
      if(metal||chrome)env*=.58+.61*base;
      float direct=sat(dot(normalize(sun+V),N));
      float broad=pow(direct,9.+83.*(1.-rough));
      float sharp=pow(direct,min(1670.,9.2/(.0007+rough*rough)));
      float hot=visible*power*(studio?.78:1.13)*(.34+.66*key);
      vec3 shine=source*hot*(sharp*(1.-rough)+broad*(.094+.17*(1.-rough)));
      vec3 body=base*light*(1.-.17*reflection);
      if(paint&&style==2)body+=source*broad*base*.22*hot;
      vec3 color=mix(body,env,f)+shine;
      color+=beads*(env*(.39+.32*rim)+source*hot*(.082+.33*key));
      color*=ao*(.97+.052*facing);
      if(studio){
        float edge=pow(rim,2.6);
        color+=edge*mix(vec3(.387,.18,.074),vec3(.057,.332,.57),smoothstep(-.26,.26,N.x));
        color+=neon*.54*exp(-2.*abs(p.x)-.5*p.z*p.z)*(1.-smoothstep(.17,.61,p.y));
      }
      vec3 high=max(vec3(.0),color-.782);
      return min(color,vec3(.782))+high/(1.+3.33*high);
    }
  `;
  return { Workshop, fragment };
})();
