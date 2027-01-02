"use strict";

(() => {
  const shaders = SeaRace.shaders;
  // The atlas stores only aeration and froth left by contacts. It never
  // displaces the mesh. Wake elevation already belongs to the provider.
  shaders.ribbonVertex = `
    layout(location=0) in vec4 positionAge;
    layout(location=1) in vec4 pulse;
    uniform vec3 wakeArea;
    out vec4 wake;
    out vec2 stamp;
    void main() {
      gl_Position=vec4((positionAge.xy-wakeArea.xy)*2.*wakeArea.z,0.,1.);
      wake=vec4(positionAge.zw,pulse.xy);
      stamp=pulse.zw;
    }
  `;
  shaders.ribbonFragment = `
    uniform float foamLife;
    in vec4 wake;
    in vec2 stamp;
    out vec4 result;
    void main(){
      float lateral=wake.x, age=wake.y, power=wake.z;
      if(stamp.y < -5.5) {
        // Returning drops use the previously empty alpha channel. Foam
        // and turbulence from a landing can coexist with these rings.
        float gap=length(wake.xy)-wake.w;
        float ridge=power*(1.-smoothstep(.01,.14,abs(gap)));
        result=vec4(0.,.17*ridge,.08*ridge,ridge);
        return;
      }
      if(stamp.y < -4.5) {
        // A film survives after the jet has subsided. Only write the
        // foam channel, so this cannot leave a permanent trough.
        vec2 uv=wake.xy;
        float end=max(0.,1.-(1.-abs(uv.y))*wake.w);
        float roll=sin(uv.y*4.*wake.w+stamp.x)+.43*sin(uv.y*11.-stamp.x);
        float edge=length(vec2(uv.x+.14*roll,end));
        float holes=.72+.18*cos(uv.x*9.+roll)+.1*sin(uv.y*17.+stamp.x);
        float film=(1.-smoothstep(.19,.99,edge))*holes;
        result=vec4(0.,power*film,0.,0.);
        return;
      }
      if(stamp.y < -1.5){
        // Local foam only. The physical surface, including its normal,
        // has already been sampled on the ocean grid.
        float r=length(wake.xy);
        if(stamp.y < -3.5) {
          float ripple=sin(9.*wake.x+6.*wake.y+stamp.x)+.6*cos(14.*wake.y-stamp.x);
          float d=(r-.55-.031*ripple)*wake.w;
          float foam=power*(.77+.22*ripple)*(1.-smoothstep(.012,.103,abs(d)));
          result=vec4(0.,foam,.64*foam,0.);
          return;
        }
        float edge=clamp((1.-r)*3.,0.,1.);
        float density;
        if(stamp.y < -2.5) {
          // Small pockets of entrained air rise around the immersed end.
          float rings=cos(17.*r-stamp.x+sin(7.*wake.x+5.*wake.y));
          density=(.39+.29*rings)*(1.-.55*r);
        }else{
          float angle=atan(wake.y,wake.x+.00001);
          float spiral=.5+.5*cos(3.*(angle-stamp.x)+14.*wake.w*r);
          density=(.08+.72*spiral*spiral*spiral)*clamp(r*8.,0.,1.);
        }
        float foam=power*edge*max(0.,density);
        result=vec4(stamp.y < -2.5 ? power*edge : 0.,foam,.64*foam,0.);
        return;
      }
      if(stamp.y<0.){
        // Energy from a landing spreads across the water as two uneven,
        // concentric foam fronts. The mesh contains the actual impact wave.
        float d=length(wake.xw);
        float scatter=.74*sin(wake.x*3.1+wake.w*1.7+age*7.)+.43*sin(wake.w*5.4-wake.x*3.5);
        float signedGap=d-stamp.x+.199*scatter;
        float g=signedGap/(.329+.32*age);
        float lead=exp(-g*g);
        float behind=(signedGap+.519+1.173*age)/(.32+.49*age);
        float second=exp(-behind*behind);
        float centre=1.-smoothstep(.09,stamp.x+.12,d);
        float foam=(.92*lead+.61*second+.689*centre)*(.919+.239*scatter);
        result=vec4(0.,foam,.73*centre+.82*lead+.67*second,0.)*power;
        return;
      }
      // Metres across the actual track of the hull. The outer wake
      // travels faster and carries the energy shed in the slide.
      float bias=sign(lateral)*wake.w;
      float offset=abs(lateral);
      float jitter=sin(stamp.x*31.+lateral*1.6)+.52*sin(stamp.x*57.-lateral*3.1);
      float center=stamp.y+1.44*age*bias+jitter*min(.13,age*.51);
      float width=.265+age*(.58+.105*jitter);
      float gap=(offset-center)/width;
      float lead=exp(-gap*gap);
      float hollow=exp(-.85*(gap+1.58)*(gap+1.58));
      float ripple=exp(-.71*(gap+3.1)*(gap+3.1));
      float shaft=offset/(.47+age*1.44);
      float trail=exp(-shaft*shaft);
      float decay=power*(1.-smoothstep(.0,foamLife,age))*smoothstep(0.,.068,age);
      float load=1.+bias*.46;
      float curl=exp(-6.*(gap+.84)*(gap+.84));
      float churn=decay*(load*(.84*lead+.36*curl+.22*ripple)+trail*(.95+.23*jitter));
      float rim=1.-smoothstep(stamp.y+1.06+1.72*age,stamp.y+1.85+2.36*age,offset);
      result=vec4(0.,churn,decay*(.74*trail+lead+.54*hollow),0.)*rim;
    }
  `;

  const wakeSampling = `
    uniform sampler2D wakeMap;
    uniform vec3 wakeArea;
    vec2 wakeUV(vec2 p) {return (p-wakeArea.xy)*wakeArea.z+.5;}
    float bound(vec2 uv) {return 1.-smoothstep(.39,.5,max(abs(uv.x-.5),abs(uv.y-.5)));}
  `;
  shaders.oceanVertex = `
    layout(location=0) in vec3 position;
    layout(location=1) in vec2 gradient;
    layout(location=2) in vec3 medium;
    uniform mat4 VP;
    out vec3 p;
    out vec2 slope;
    out vec3 seaState;
    void main() {
      p=position;
      slope=gradient;
      seaState=medium;
      gl_Position=VP*vec4(p,1.);
    }
  `;

  shaders.oceanFragment =
    shaders.atmosphere +
    shaders.lighting +
    wakeSampling +
    `
    ${shaders.waterDetail?.uniforms ?? ""}
    uniform sampler2D mirrored,coast;
    uniform float mirrorDetail;
    uniform highp samplerCube bankA,bankB;
    uniform vec4 bankOrigins;
    uniform float bankBlend;

    vec3 bankLight(vec3 sky,vec3 ray,vec2 point,float rough) {
      if (bankBlend<0.) return sky;
      // Approximate parallax for the two nearby shoreline captures.
      // Filter the same reflection cone at both ends of a segment.
      vec4 delta=point.xyxy-bankOrigins;
      vec3 aim=ray*76.;
      float lod=.18+rough*4.;
      vec4 a=textureLod(bankA,aim+vec3(delta.x,0.,delta.y),lod);
      vec4 b=textureLod(bankB,aim+vec3(delta.z,0.,delta.w),lod);
      vec4 land=mix(a,b,smoothstep(0.,1.,bankBlend));
      float fade=1.-smoothstep(32.,96.,length(mix(delta.xy,delta.zw,bankBlend)));
      land*=fade*smoothstep(-.09,-.01,ray.y)*exp(-FOG*60.);
      vec3 light=mix(vec3(.79,.88,.97),sunColor,.31)*(1.-.6*NIGHT);
      return sky*(1.-land.a)+land.rgb*light;
    }
    uniform sampler2D limitMap;
    uniform vec4 limitInfo;
    uniform vec3 limitLight;
    uniform mat4 reflected;
    uniform float foamGain, seaLevel, detailTier;
    // Surface roughness, clarity, caustic gain and reflection brightness.
    uniform vec4 waterResponse;
    uniform vec3 bedAbsorption;
    uniform vec4 optics, deposit, basinDrift, bankFines;
    uniform vec3 spindrift;
    uniform float coastScale;
    uniform int fieldCount;
    uniform vec4 fieldOrigin[4],fieldShape[4],fieldVector[4];
    uniform vec2 wind;
    uniform vec4 hulls[6];
    uniform vec3 neon;
    uniform int hullCount;
    in vec3 p;
    in vec2 slope;
    in vec3 seaState;
    out vec4 result;

    // Visualise forces in world coordinates before the player reaches the
    // cell. Each sign moves at the phase and bearing used by hydrograph.
    vec3 surfaceCue(vec3 col,vec3 froth,vec2 x,float dist,float grain,float rough,float footprint) {
      if(fieldCount==0 || dist>=155.)return col;
      float farFade=1.-smoothstep(105.,155.,dist);
      float filterGain=1.-smoothstep(.26,1.35,footprint);
      for(int i=0;i<4;i++) {
        if(i>=fieldCount)break;
        vec4 a=fieldOrigin[i], s=fieldShape[i], v=fieldVector[i];
        vec2 delta=x-a.xy;
        vec2 p=vec2(dot(delta,a.zw),dot(delta,vec2(a.w,-a.z)))*s.xy;
        float d=dot(p,p);
        if(d>=1.)continue;
        float w=smoothstep(0.,1.,(1.-d)*1.65)*s.w*farFade;
        float l=dot(delta,v.xy);
        float h=dot(delta,vec2(-v.y,v.x));
        int kind=int(s.z+.5);
        vec3 dye=froth;
        float gain=.23;
        if(kind==0) {
          float plume=sin(h*4.+grain*.92+sin((l-v.w)*.34)*.41);
          float vane=cos(1.26*(l-v.w)+h*1.65+rough);
          gain=.095+.61*filterGain*smoothstep(.1,.77,plume)*smoothstep(.1,.6,vane);
        } else if(kind==1||kind==2) {
          vec3 sand=kind==1?vec3(.71,.88,.54):vec3(.74,.93,.99);
          dye=mix(.78*sand,sand,grain+.44)*mix(vec3(1.),vec3(.5,.71,.83),NIGHT);
          float edge=smoothstep(.53,.87,d);
          gain=.45+.21*edge;
          dye=mix(dye,froth,.5*edge);
        } else if(kind==3) {
          float hue=sin(grain*3.+l*.94+h*.42);
          dye=vec3(.19,.18,.36)+hue*vec3(.13,-.10,.09);
          gain=.71;
        } else if(kind==4) {
          dye=mix(vec3(.09,.17,.07),vec3(.36,.51,.12),sat(.42+rough));
          gain=.58+.42*grain;
        } else if(kind==5) {
          float phase=16.*sqrt(d)+3.*(atan(delta.x,delta.y+.00001)*v.z-v.w);
          gain=.13+.63*filterGain*smoothstep(.1,.72,cos(phase+grain));
        } else if(kind==6) {
          gain=.31+.38*grain+.22*sin(d*15.-v.w*2.);
        } else {
          float crest=sin(l*v.z-v.w);
          if(kind==8)crest+=sin(h*v.z*1.17+v.w*.91);
          gain=.06+.48*smoothstep(.4,.88,crest+.38*rough);
        }
        col=mix(col,dye,sat(w*gain));
      }
      return col;
    }

    // Paint directly on the displaced sea, after reflections and foam.
    // A solid rail marks the stop. Arrows travel towards open water.
    vec3 courseLimit(vec3 sea, vec2 x) {
      float aa=min(.21,.26*length(fwidth(x)));
      float fade=limitInfo.x*(1.-smoothstep(27.,52.,distance(x,limitInfo.zw)));
      if(fade<=0.) return sea;
      vec3 field=textureLod(limitMap,x*limitInfo.y+.5,0.).rgb;
      float gap=field.r*12.-6.;
      if(gap < -1.6 || gap > 3.5) return sea;
      vec2 phase=field.gb*2.-1.;
      float along=abs(atan(phase.y,phase.x))*.732;
      float wave=.5+.5*dot(phase,limitLight.yz);
      float pulse=limitLight.x;
      float rail=1.-smoothstep(.12-aa*.5,.22+aa,abs(gap));
      float core=1.-smoothstep(.025-aa*.5,.079+aa*.5,abs(gap));
      float band=smoothstep(-.47,-.28,gap)*(1.-smoothstep(2.27,2.52,gap));
      float arrow=1.-smoothstep(.13-aa*.5,.21+aa,abs(gap+.74*along-1.74-.38*pulse));
      arrow*=1.-smoothstep(1.42,1.56,along);
      float ticks=(1.-smoothstep(.045,.108,abs(gap-2.28)))*smoothstep(.66,.8,along);
      vec3 amber=vec3(1.,.34+.21*wave,.034);
      vec3 ice=vec3(.76,1.,1.);
      vec3 ink=mix(sea,vec3(.018,.064,.113),band*.67);
      ink+=amber*(.21+.18*wave)*exp(-2.3*abs(gap));
      ink=mix(ink,amber,rail);
      ink=mix(ink,vec3(1.,.93,.64),core);
      ink=mix(ink,mix(amber,ice,.24+.76*pulse),arrow);
      ink=mix(ink,vec3(.08,.9,1.),ticks*(.48+.52*wave));
      return mix(sea,ink,fade);
    }

    // Rings live on the water surface. Offset the centre and the clock of
    // every impact, and stop resolving fine edges below the pixel footprint.
    float rainRings(vec2 p,float width){
      vec2 tile=floor(p);
      vec3 seed=textureLod(noiseMap,(tile+.5)/512.,0.).gba;
      float age=fract(t*(2.45+.91*seed.x)+seed.z);
      float r=length(fract(p)-.5-(seed.xy-.5)*.51);
      float band=abs(r-(.018+.222*age));
      float size=.017+min(.055,width*.83);
      float ring=(1.-smoothstep(.0,size,band))*.017/size;
      float bead=(1.-smoothstep(.0,.076,r))*(1.-smoothstep(.0,.23,age));
      return ((1.-age)*ring+bead)*(1.-smoothstep(.043,.16,width));
    }

    // At grazing angles a hard shoreline shadow can cut right across the
    // channel. Average the sun's footprint over the moving surface, with a
    // larger penumbra at dusk and a tighter one in full daylight.
    // Unpolarized light at an air/water interface. The half vector is
    // used for sunlight, the local normal for the wider environment.
    float waterFresnel(float cosine) {
      const float ratio=(1.333-1.)/(1.333+1.);
      const float f0=ratio*ratio;
      float g=1.-sat(cosine);
      return f0+(1.-f0)*g*g*g*g*g;
    }

    float waterRoughness(float speed,float waves,float turbulence,float rain,float bubbles) {
      float water=clamp(.035+.12*sat(speed*.055)+.078*sat(waves*.61)
        +.055*rain+.063*turbulence,.02,.25);
      float aerated=.3+.23*turbulence+.27*bubbles;
      return mix(water,aerated,smoothstep(.04,.71,bubbles));
    }

    float sunGGX(vec3 N,vec3 V,vec3 L,float nv,float roughness,float resolved) {
      // Height-correlated Smith visibility. Add the unresolved slope
      // variance to alpha squared so distant glints spread instead of flashing.
      float nl=sat(dot(N,L));
      if(nl<=0. || nv<=0.) return 0.;
      vec3 h=L+V;
      h*=inversesqrt(max(dot(h,h),1.e-8));
      float nh=sat(dot(N,h));
      float a2=square(square(roughness))+.000085+.00165*square(1.-resolved);
      float denom=(1.-nh*nh)+a2*nh*nh;
      float distribution=a2/(3.14159265*denom*denom);
      float visibility=.5/max(1.e-6,nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl));
      float energy=nl*visibility*distribution*waterFresnel(dot(h,V));
      return 4.*energy/(4.+energy);
    }

    float waterLight(vec3 position,vec2 distort){
      vec3 q=(lightVP*vec4(position,1.)).xyz*.5+.5;
      float edge=shadowEdge(q);
      float farLight=edge>.36 ? coastlineSun(position,vec3(0.,1.,0.),1.81) : 1.;
      if(edge>.497)return farLight;
      float grazing=1.-smoothstep(.15,.43,sun.y);
      float radius=max(shadowTexel*1.35,.0026+.011*grazing);
      float sum=0.;
      vec2 dir=normalize(vec2(.95,.12)+distort);
      const mat2 spiral=mat2(-.73737,.67549,-.67549,-.73737);
      for(int i=0;i<10;i++){
        dir=spiral*dir;
        vec2 offset=(dir*sqrt((float(i)+.5)*.1)+.21*distort)*radius;
        vec2 code=textureLod(shadowMap,q.xy+offset,0.).rg;
        sum+=smoothstep(-.00065,.00065,code.x+code.y/255.-q.z+.00038);
      }
      float illumination=sum*.1;
      return mix(illumination,farLight,smoothstep(.36,.497,edge));
    }

    // Shore distance is positive seaward. Let a broken band arrive from
    // open water, fold over the edge and thin out as the wash recedes.
    float swash(vec4 bank,vec2 x,vec2 grains,float shoal,float swell,
                float nearWater,float footprint) {
      float wash=bank.g*(.75+.17*grains.y);
      if(detailTier<=0. || bank.a<=.01 || nearWater<=0. || footprint>=.46)
        return wash;
      float metres=6.-12.*bank.a+.85*(grains.y-.5);
      float phase=t*1.72+dot(x,vec2(.107,-.093))+.91*(grains.x-.5)+.46*swell;
      float surge=.5+.5*cos(phase);
      float incoming=.5+.5*sin(phase);
      float strength=min(1.7,WAVE);
      float reach=(1.68+.86*shoal)*(.74+.34*strength);
      float front=surge*reach-.27-.3*swell;
      float gap=metres-front;
      float crest=1.-smoothstep(.03,.46+.32*incoming+footprint,abs(gap));
      float washback=(1.-smoothstep(.0,1.9,-gap))*smoothstep(-.15,.12,-gap);
      float edge=(.24+.52*incoming)*crest+.46*(1.-incoming)*washback;
      float spent=bank.g*(.27+.29*(1.-surge)+.18*grains.x);
      float near=nearWater*(1.-smoothstep(.12,.46,footprint));
      float zone=smoothstep(-1.6,-.25,metres)*(1.-smoothstep(4.4,5.3,metres));
      return mix(wash,spent+edge*(.68+.24*strength),near*zone);
    }

    void main() {
      vec2 x=p.xz;
      vec3 V=eye-p;
      float dist=length(V);
      V/=dist;
      vec2 breeze=wind/max(length(wind),.01);
      vec2 flow=vec2(.008,-.006)*t-transport*.0018;
      vec4 a=texture(noiseMap,x*.031+flow);
      vec4 b=texture(noiseMap,x.yx*.067-flow.yx*1.14+vec2(.0,.19));
      vec4 d=texture(noiseMap,x*.165-flow*1.47+(a.r-.5)*.045);
      vec4 small=texture(noiseMap,x.yx*.385+flow*2.24);
      vec2 drift=(vec2(b.r,d.r)-.5)*.39+(small.ba-.5)*.093;
      vec2 uv=wakeUV(x+drift*.67);
      float fade=bound(uv);
      vec4 field=texture(wakeMap,uv)*fade;
      vec3 wake=field.rgb;
      // Long wind waves, cat's paws, capillary ripples and the receding wake.
      float close=1.-smoothstep(15.,70.,dist);
      float shoal=1.-smoothstep(.65,8.,seaState.x);
      float seaEnergy=smoothstep(.0,.14,seaState.z+length(slope));
      float rough=.05+(.088+.091*WAVE)*seaEnergy+.26*wake.b+.09*RAIN+.11*seaState.z;
      vec2 fine=(a.ba-.5)+(b.ab-.5)*.71+(d.ba-.5)*.41+(small.ab-.5)*.26;
      // Stretched capillary waves break up the reflection in the wind
      // direction. The footprint filter suppresses sparkle at the horizon.
      vec2 capillary=texture(noiseMap,x*.34-transport*.012+(a.r-.5)*.11).ba-.5;
      vec2 catspaw=capillary+breeze*dot(capillary,breeze)*1.6;
      float footprint=length(fwidth(x));
      float detail=1.-smoothstep(.026,.15+.14*detailTier,footprint);
      vec2 ripple=(fine*(.65+.37*close)+.43*catspaw*detail)*rough;
      if (field.a>.001) {
        vec2 left=vec2(textureLodOffset(wakeMap,uv,0.,ivec2(-1,0)).a,
                       textureLodOffset(wakeMap,uv,0.,ivec2(0,-1)).a);
        vec2 right=vec2(textureLodOffset(wakeMap,uv,0.,ivec2(1,0)).a,
                        textureLodOffset(wakeMap,uv,0.,ivec2(0,1)).a);
        ripple+=(left-right)*(.13*close*smoothstep(0.,.08,field.a));
      }
      ${shaders.waterDetail?.normals ?? ""}
      vec3 N=normalize(vec3(-slope.x+ripple.x,1.,-slope.y+ripple.y));
      float nv=sat(dot(N,V));
      float fresnel=waterFresnel(nv);
      float churn=sat(.51*seaState.z+.75*wake.b+.34*wake.r);
      float bubblesAtSurface=sat(seaState.y+.78*wake.g+.34*wake.b);
      float micro=waterRoughness(length(wind),WAVE,churn,RAIN,bubblesAtSurface);
      micro*=mix(waterResponse.x,1.,bubblesAtSurface);
      vec3 R=reflect(-V,N);
      float occlusion=0., hullWater=0.;
      for(int i=0;i<6;i++) {
        if(i>=hullCount) break;
        vec2 delta=x-hulls[i].xy;
        float along=dot(delta,hulls[i].zw);
        float side=dot(delta,vec2(-hulls[i].w,hulls[i].z));
        float distance2=side*side+.26*along*along;
        occlusion=max(occlusion,1.-smoothstep(.15,2.4,distance2));
        hullWater=max(hullWater,1.-smoothstep(1.,9.,distance2));
        ${shaders.waterDetail?.contact ?? ""}
      }
      vec4 rp=reflected*vec4(p.x,seaLevel,p.z,1.);
      vec2 projected=rp.xy/max(.01,rp.w)*.5+.5;
      // Resolve slope along camera right and depth. Using world XZ as
      // screen XY made the distortion turn sideways through a hairpin.
      vec2 ahead=V.xz/max(length(V.xz),.001);
      vec2 tilt=vec2(dot(N.xz,vec2(ahead.y,-ahead.x)),dot(N.xz,ahead));
      vec2 smear=tilt*vec2(.071,.139)*(.28+.71*close);
      float calm=hullWater*(1.-wake.b)*close;
      vec2 mirrorUV=projected+smear*(1.-.67*calm);
      ${shaders.waterDetail?.mirror ?? ""}
      vec3 reflection=bankLight(skyGradient(R),R,p.xz,micro);
      // Fade to the sky before even the widest blur tap reaches the
      // border. Stretching a clamped texel creates streaks in tight turns.
      float edge=max(abs(mirrorUV.x-.5),abs(mirrorUV.y-.5));
      if(mirrorDetail>0. && edge<.484) {
        vec3 plane=textureLod(mirrored,mirrorUV,0.).rgb;
        if(mirrorDetail>.25) {
          vec2 spread=vec2(.00067,.0029)*(.39+micro*4.+wake.b);
          vec3 blur=textureLod(mirrored,mirrorUV+spread,0.).rgb+
                    textureLod(mirrored,mirrorUV-spread,0.).rgb;
          plane=mix(plane,.5*blur,.24+.34*micro);
        }
        reflection=mix(plane,reflection,smoothstep(.432,.484,edge));
      }
      ${shaders.waterDetail?.screen ?? ""}
      reflection*=mix(1.,waterResponse.w,nv);
      vec2 coastUV=x*coastScale;
      vec4 shore=texture(coast,coastUV+.5);
      // The texture clamps at its edge. Do not extend an island out to sea.
      float chart=1.-smoothstep(.495,.5,max(abs(coastUV.x),abs(coastUV.y)));
      shore.rgb*=chart;

      float lit=shadowTexel==0. ? 1. : waterLight(p,d.ab-.5);
      float swell=(p.y-seaLevel)/max(.4,WAVE);
      float crest=smoothstep(-.82,.77,swell+N.x*.37+N.z*.47);
      float fleck=(a.r+b.r-.97)*.22;
      float forwardScatter=pow(max(0.,dot(-V,sun)),2.);
      float depth=sat(.058+crest*.39+fleck+shore.r*.49+.45*shoal);
      vec3 sea=mix(deep,shallow,depth);
      sea+=mix(shallow,vec3(.015,.154,.157),.65)*.56*pow(crest,2.)*(.76+forwardScatter)*(1.-NIGHT*.76);
      sea+=vec3(.028,.13,.115)*wake.b;
      sea*=mix(.69,1.,lit)*(1.-.26*shore.b);
      // Refracted bands cross in the shallows. Smooth them out at a
      // distance and in the aerated core of the wake.
      if(waterFeatures.y>0.) {
        float band=abs(d.r-small.g+.22*(b.r-.5));
        float caustic=(1.-smoothstep(.008,.066,band))*detail*lit*shoal;
        sea+=vec3(.09,.19,.16)*caustic*waterResponse.z*(1.-NIGHT)*(1.-wake.b)
             *smoothstep(.02,.34,sun.y)*(1.-.93*CLOUDS);
      }
      sea+=vec3(.018,.138,.121)*wake.r*(.64+.36*small.g);
      ${shaders.waterDetail?.body ?? ""}
      // Silt collects in streamers parallel to the local flow. Suspended
      // sediment kills the fine caustics before it obscures the shoreline.
      float streak=smoothstep(.35,.8,a.r*.6+d.g*.25+b.r*.15);
      sea=mix(sea,sea*vec3(1.43,1.02,.58),deposit.x*streak*.73);
      sea+=wake.g*optics.w*vec3(.055,.54,.42)*(.55+.45*small.b);
      float silk=fresnel;
      // The material response sits below the sun glint, froth and all
      // navigational cues. Never tint the screen or affect surface height.
      // Stretch the existing noise into drifting streaks in current space.
      // No extra layers, textures or time integrators are required.
      float clearStream=0.;
      if(basinDrift.z+basinDrift.w+deposit.y>.0){
        vec2 axis=basinDrift.xy/max(.001,length(basinDrift.xy));
        vec2 local=x-basinDrift.xy*t;
        vec2 siltUV=vec2(dot(local,axis),dot(local,vec2(axis.y,-axis.x)))*vec2(.014,.092);
        float ribbon=texture(noiseMap,siltUV+.046*(a.rg-.5)).r;
        float banding=smoothstep(.33,.72,ribbon+.18*(b.g-.5));
        float nearFlow=(1.-smoothstep(26.,95.,dist))*(1.-wake.b);
        float humus=basinDrift.w;
        clearStream=bankFines.w*nearFlow*(1.-smoothstep(.06,.41,banding));
        float floc=humus*(.56+.69*nearFlow*banding)*(1.-clearStream);
        vec3 silt=mix(deep,shallow,.49+.53*(banding-.5)*nearFlow);
        sea=mix(sea,silt*bankFines.rgb,min(.71,floc));
        // A sparse line of milky crystals breaks up the ice reflection.
        // Filter out unresolved streaks instead of sparkling in the distance.
        float vein=(1.-smoothstep(.015,.092,abs(ribbon-.54+.15*(a.r-.5))))*detail;
        sea+=basinDrift.z*nearFlow*lit*(.032+vein*(.055+.20*b.r))*spindrift*(1.-.77*NIGHT);
        float film=deposit.y*nearFlow*smoothstep(.49,.8,ribbon+.17*(d.r-.5));
        float phase=fract(3.2*ribbon+nv*1.1+.2*a.g);
        vec3 fringe=abs(fract(vec3(.03,.36,.69)+phase)-.5)-.25;
        sea+=fringe*film*.36*(1.-NIGHT*.8);
        silk*=1.-.45*floc+.13*film;
      }
      vec3 col=mix(sea,reflection,sat(silk*(.36+.64*optics.x)));

      float glints=sunGGX(N,V,sun,nv,micro,detail*(.55+.45*detailTier));
      ${shaders.waterDetail?.sun ?? ""}
      col+=sunColor*glints*lit*.77*(1.-.84*RAIN)*(1.-.8*SNOW)*(1.-.6*NIGHT)*(1.-smoothstep(.007,.021,FOG));
      if(RAIN>.0 && dist<30. && footprint<.11){
        float rings=rainRings(x*1.54,footprint*1.54);
        col+=vec3(.39,.52,.62)*rings*RAIN*(1.-smoothstep(14.,30.,dist));
      }
      col+=FLASH*.51;
      col*=1.-.54*occlusion;

      // Foam ramps have a ragged perimeter and a lace-like network of holes.
      float cells=.64*a.r+.47*b.r+.44*d.r+.26*small.r;
      float pores=abs(d.r-.5)+.46*abs(small.r-.5);
      float froth=wake.g*.875+swash(shore,x,vec2(a.r,.64*b.r+.36*d.r),
                                    shoal,swell,close*chart,footprint);
      float steep=smoothstep(.085,.23,length(slope)+.034*(d.r-.5));
      float breaking=smoothstep(.29,.64,swell)*steep*sat((WAVE-.61)*1.08);
      float whiteCap=breaking*smoothstep(.29,.74,b.r+.32*(small.r-.5));
      froth=foamGain*(froth+whiteCap*.48)+seaState.y*(.72+.43*small.r);
      float fizz=texture(noiseMap,x*.64+flow).r;
      float web=smoothstep(.38,.77,pores*1.8+abs(fizz-.45));
      float gaps=(cells-.87)*1.48+(fizz-.5)*.57+(small.r-.5)*.66;
      float bubbles=smoothstep(.24,1.09,froth+gaps+.23*web)*sat(froth*2.7);
      float foam=sat(bubbles*.78+foamGain*(.11*wake.g+.16*whiteCap+.14*web*wake.b));
      foam*=1.-.24*occlusion;
      vec3 whiteWater=mix(vec3(.48,.78,.85),vec3(.96,1.,1.),sat(.32+pores+.33*d.g));
      whiteWater*=(.8+.2*lit)*(.78+.18*d.r+.2*small.r)*(1.-occlusion*.28);
      whiteWater*=mix(vec3(1.),spindrift,.65);
      whiteWater*=mix(vec3(1.),sunColor,.13*(1.-NIGHT));
      whiteWater*=mix(vec3(1.),vec3(.49,.69,.88),NIGHT);
      ${shaders.waterDetail?.foam ?? ""}
      col=mix(col,whiteWater,foam);
      col=surfaceCue(col,whiteWater,x,dist,a.r+b.r-1.,2.*d.g-1.,footprint);
      if(hullCount>0){
        vec2 d=x-hulls[0].xy;
        float z=dot(d,hulls[0].zw);
        col+=neon*(.26+.54*NIGHT)*exp(-1.28*dot(d,d)+.84*z*z)*(.71+.38*a.r);
      }
      if(limitInfo.x>0.) col=courseLimit(col,x);
      // Transmission is strongest in clear shallows at normal incidence.
      float transmission=(.018+.19*shoal+.12*occlusion+.28*wake.r+.09*wake.b)
        *(1.-foam)*(1.-fresnel)*close*waterResponse.y;
      float loss=exp(-optics.y*max(.1,seaState.x)*.46*(1.-clearStream));
      transmission=clamp(transmission+(.52*optics.z+clearStream)*loss*close*(1.-foam)*(1.-fresnel),0.,.77);
      ${shaders.waterDetail?.through ?? ""}
      result=vec4(haze(col,p),1.-transmission);
    }
  `;
})();
