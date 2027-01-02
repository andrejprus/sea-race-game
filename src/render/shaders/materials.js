"use strict";

// Orthographic colour and height of the actual course. Bake once when
// the track changes, independent of the camera and today's weather.
SeaRace.shaders.shoreVertex = `
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec3 color;
  out vec4 terrain;
  void main() {
    float h = position.y / 160.;
    gl_Position=vec4(position.xz/384.,1.-2.*h,1.);
    terrain=vec4(color*(.72+.21*normal.y),h);
  }
`;
SeaRace.shaders.shoreFragment = `
  in vec4 terrain;
  out vec4 result;
  void main(){result=terrain;}
`;

SeaRace.shaders.solidVertex = `
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec3 color;
  layout(location=3) in float kind;
  layout(location=4) in vec3 rest;
  uniform mat4 VP,model;
  uniform bool mirror;
  uniform vec2 mirrorPlane;
  uniform vec3 paint;
  uniform float t;
  uniform vec2 wind;
  out vec3 p,n,albedo,local;
  uniform int region;
  uniform vec3 trimColor,baseColor,seatColor,metalColor,gripColor,suitColor,helmetColor,glassColor;
  // 0 is scenery and negative regions have factory colours. Classification
  // is done once per vertex in model space, before the rig is posed.
  vec3 customized(int m){
    vec3 surface=region==4?helmetColor:region==3?suitColor:paint;
    if(color.r<0.)return surface*(-color.r);
    if(region<=0)return color;
    if((region==4||region==6)&&m==8)return glassColor;
    if(region==1||region==5){
      if(m==2 && color.r>.93&&color.g>.93&&color.b>.91)return trimColor;
      if(m==4)return metalColor*(.5+.65*color.g);
      if(region==1&&m==3&&position.y>.44&&position.z<.24&&abs(position.x)<.27)
        return seatColor*(.86+.92*color.g);
      if(region==1&&m==2&&color.r<.18&&color.g<.27&&color.b<.36)return baseColor*(.69+2.6*color.g);
    }
    if(region==2&&m==3&&abs(position.x)>.19)return gripColor*(.78+1.4*color.g);
    return color;
  }
  flat out int material;
  out float shelter;
  uniform vec4 riderVolumes[24];

  // Estimate the fraction of the diffuse hemisphere occupied by nearby
  // body parts. A capsule below the tangent plane barely affects a point.
  // Evaluate this low-frequency term on the actual mesh, before projection.
  float occlusion(vec3 at, vec3 N){
    float blocked=0.;
    for(int i=0;i<24;i+=2){
      vec4 a=riderVolumes[i], b=riderVolumes[i+1];
      vec3 axis=b.xyz-a.xyz;
      float u=clamp(dot(at-a.xyz,axis)/max(dot(axis,axis),1.e-6),0.,1.);
      vec4 cap=mix(a,b,u);
      vec3 d=cap.xyz-at;
      float d2=dot(d,d);
      float inv=inversesqrt(max(d2,cap.w*cap.w));
      float radius=cap.w*inv;
      float facing=max(0.,dot(N,d)*inv+.24*radius);
      float reach=1.-smoothstep(.021,.164,d2);
      blocked+=radius*radius*facing*reach;
    }
    return blocked/(1.37+blocked);
  }
  void main() {
    p=(model*vec4(position,1.)).xyz;
    // Non-uniform opening sails and moving cylinders need inverse-
    // transpose normals. Static and rigid parts take the cheaper route.
    vec3 a=model[0].xyz,b=model[1].xyz,c=model[2].xyz;
    n=mat3(model)*normal;
    if(abs(dot(a,a)-dot(b,b))+abs(dot(b,b)-dot(c,c))>1.e-4){
      mat3 cof=mat3(cross(b,c),cross(c,a),cross(a,b));
      n=cof*normal*(dot(a,cof[0])<0.?-1.:1.);
    }
    material=int(kind+.5);
    albedo=customized(material);
    local=(material>=16&&material<=18)||material==22||material==27?color:position;
    if((material==20||material==21) && dot(rest,rest)>0.)local=rest;
    shelter=0.;
    bool rider=region==3||region==4||region==7;
    bool seat=region==1 && position.y>.34 && position.z<.27 && position.z>-.96;
    if(riderVolumes[0].w>0. && (rider || seat || region==2))
      shelter=occlusion(p,n*inversesqrt(max(dot(n,n),1.e-12)));
    float motion=sin(t*2.7+dot(p.xz,vec2(.6,.32))+p.y*1.13);
    if(material==6) p.xz+=wind*.0038*motion*smoothstep(0.,4.,p.y);
    if(material==14) p.xz+=wind*(.143/max(4.,length(wind)))*motion;
    gl_Position=VP*vec4(p.x,p.y+(mirror ? mirrorPlane.x : 0.),p.z,1.);
  }
`;

SeaRace.shaders.solidFragment =
  SeaRace.shaders.atmosphere +
  SeaRace.shaders.lighting +
  `
  in vec3 p,n,albedo,local;
  flat in int material;
  in float shelter;
  uniform bool mirror,ghost,studio,graphics;
  uniform vec2 mirrorPlane;
  uniform int region,finish;
  uniform sampler2D designs,floorMap,faceMap,diagnostics,clothMap,riderMap;
  uniform vec3 suitColor;
  uniform vec2 wind;
  uniform mat4 reflectionVP,portVP;
  uniform sampler2D portMap, shoreMap;
  uniform float seaLevel, detailTier;
  uniform vec2 waterLoss;
  uniform bool portPass,portLight;
  uniform vec3 neon;
  vec3 decal(vec3 rgb) {
    // At the two sides the reader always sees lettering the right way round.
    vec2 uv;
    if(material==16){
      uv=local.xy;
    }else if(local.z>.49&&local.y>.355&&abs(local.x)<.53){
      uv=vec2(.25-.5*local.x/1.12,.75-(local.z-1.19)*.36);
      if(uv.y<.503||uv.y>.997)return rgb;
    }else {
      if(abs(local.x)<.29||local.z>2.12||local.z< -2.12)return rgb;
      float v=.5-(local.y-.165)*1.13;
      if(v<.008||v>.992)return rgb;
      uv=vec2(.5-sign(local.x)*local.z/4.32,(v+step(local.x,0.))*.25);
    }
    vec4 ink=texture(designs,uv);
    return mix(rgb,ink.rgb,ink.a);
  }
  vec3 studioLight(vec3 R) {
    vec3 env=mix(vec3(.026,.05,.101),vec3(.31,.43,.52),smoothstep(-.06,.9,R.y));
    env+=vec3(.65,.91,1.)*smoothstep(.85,.89,R.y);
    float band=1.-smoothstep(.006,.055,abs(R.y-.31));
    env+=band*mix(vec3(1.,.51,.18),vec3(.12,.79,1.),smoothstep(-.2,.2,R.x));
    env+=vec3(.43,.62,.75)*smoothstep(.82,.93,abs(R.z))*(1.-smoothstep(.07,.09,abs(R.x)));
    return env;
  }
  // Sample a reflected ray at increasing distances in the height field.
  // Narrow silhouettes soften with distance. The planar water pass still
  // includes moving geometry and is never read back into its own target.
  vec3 coastalLight(vec3 R, vec3 N, float rough) {
    vec3 sky=skyGradient(R);
    vec2 ray=p.xz+R.xz*clamp((p.y-seaLevel)/max(.07,-R.y),0.,78.);
    vec2 drift=vec2(.015,-.009)*t-.002*transport;
    vec4 waves=textureLod(noiseMap,ray*.044+drift,rough*3.);
    vec3 water=mix(deep,shallow,.17+.56*waves.r);
    water+=sunColor*(.052+.25*pow(sat(dot(R,sun*vec3(1,-1,1))),12.))*
           smoothstep(.49,.81,waves.b)*(1.-NIGHT);
    float horizonWidth=.041+.16*rough;
    vec3 environment=mix(water,sky,smoothstep(-horizonWidth,horizonWidth,R.y));
    if (R.y > -.42 && R.y < .8) {
      float d=9.;
      float total=0.;
      vec3 land=vec3(0.);
      for(int i=0;i<6;i++) {
        vec3 probe=p+N*1.35+R*d;
        vec2 uv=probe.xz/768.+.5;
        vec4 sampleLand=textureLod(shoreMap,uv,rough*1.6+d*.006);
        float edge=max(abs(uv.x-.5),abs(uv.y-.5));
        float height=sampleLand.a*160.;
        float hit=smoothstep(.15,1.8,height)*smoothstep(-2.,3.,height-probe.y);
        hit*=smoothstep(-.4,.15,probe.y-seaLevel)*(1.-smoothstep(.48,.5,edge));
        float weight=hit*(1.-total)*exp(-FOG*d);
        land+=sampleLand.rgb*weight;
        total+=weight;
        d*=1.83;
      }
      vec3 light=mix(vec3(.79,.88,.97),sunColor,.31)*(1.-.6*NIGHT);
      environment=environment*(1.-total)+land*light;
    }
    return environment;
  }

  // Key, sky fill and water bounce are shared by the portrait, lids,
  // ears, neck and moving skin. Only the photographed part of the face
  // needs less directional contrast because it already contains shading.
  vec3 skinLight(vec3 pigment,vec3 N,vec3 V,float portrait,float iris,float roughness){
    float nl=dot(N,sun);
    float vis=studio ? 1.-shelter : shadowTexel==0. ? 1.:visibility(p,.00063+.00048*(1.-sat(nl)));
    float power=1.-.44*RAIN-.32*SNOW-.51*NIGHT;
    float wrap=smoothstep(-.62,.96,nl);
    float up=.5+.5*N.y;
    vec3 fill=mix(vec3(.478,.395,.371),vec3(.684,.709,.784),up);
    fill*=mix(vec3(1.),vec3(.595,.687,.83),NIGHT);
    fill+=studio?vec3(.032,.026,.023):shallow*.075*(1.-up);
    vec3 key=mix(sunColor,vec3(1.,.945,.862),studio?.66:.24);
    // The softboxes in the garage illuminate a wide area around a
    // shadow. The much smaller sun outdoors casts a stronger shadow.
    float incidence=studio ? .319+.089*vis : .247+.219*vis;
    vec3 light=fill+key*power*wrap*incidence;
    // Warmth around the terminator is broad, the surface highlight is not.
    float soft=1.-smoothstep(.08,.81,abs(nl+.13));
    light+=vec3(.044,.014,.006)*soft*power;
    vec3 bounce=mix(vec3(.93,.917,.905),vec3(.56,.626,.743),NIGHT);
    light=mix(light,bounce,.43*portrait);
    // Broad, coloured side lights are visible in the workshop. The
    // warm side and cool side turn across the limbs as the camera moves.
    if(studio){
      float warm=smoothstep(.04,1.,dot(N,vec3(-.801,.092,.591)));
      float cool=smoothstep(.1,1.,dot(N,vec3(.783,.174,-.597)));
      light+=(vec3(.117,.067,.041)*warm+vec3(.034,.089,.147)*cool)*(1.-.52*portrait);
    }
    float rim=pow(1.-sat(dot(V,N)),3.);
    vec3 edge=mix(vec3(.089,.043,.018),vec3(.042,.087,.116),smoothstep(-.64,.72,N.x));
    float spec=sat(dot(N,normalize(V+sun)));
    float sheen=pow(spec,14.+roughness*8.)*.039+pow(spec,51.+roughness*24.)*(.045+.063*RAIN);
    sheen*=1.-.57*portrait;
    sheen+=pow(spec,38.)*iris*.132;
    vec3 scatter=1.-shelter*vec3(.71,.81,.86);
    vec3 specular=key*power*sheen*(.58+.42*vis)+edge*rim*(1.-.48*NIGHT);
    return pigment*(light+.43*FLASH)*scatter+specular*(1.-shelter);
  }

  // Blend orthogonal projections using the original, unposed surface.
  // The derivatives follow the actual folds, even at the inside of a bend.
  vec2 skinGrain(vec3 anchor){
    vec3 dx=dFdx(anchor),dy=dFdy(anchor);
    vec3 normal=cross(dx,dy);
    vec3 w=normal*normal;
    w/=max(1.e-24,w.x+w.y+w.z);
    vec3 at=anchor*3.43;
    vec3 grain=vec3(texture(riderMap,at.yz).a,texture(riderMap,at.zx).a,texture(riderMap,at.xy).a);
    vec2 pigmentUV=vec2(anchor.x+.61*anchor.y,anchor.z-.47*anchor.y);
    float warmth=texture(riderMap,pigmentUV*.33).a-.5;
    return vec2(dot(grain-.5,w),warmth);
  }

  // Surface gradient of a small height signal in metres. The projected
  // derivatives carry the actual tangent frame, including mirrored UVs.
  vec3 microNormal(vec3 N, float height){
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 tx=cross(dy,N),ty=cross(N,dx);
    float det=dot(dx,tx);
    vec3 slope=tx*dFdx(height)+ty*dFdy(height);
    slope*=sign(det)/max(1.e-11,abs(det));
    // Bound a texel straddling a seam or a grazing silhouette.
    return normalize(N-slope*inversesqrt(1.+130.*dot(slope,slope)));
  }

  ${SeaRace.coastMaterials.fragment}
  ${SeaRace.finishes.fragment}

  out vec4 result;

  void main() {
    if(mirror && (p.y<mirrorPlane.y || material==15)) discard;
    vec3 N=normalize(n), V=normalize(eye-p), c=albedo;
    float gloss=.105, exponent=32., ambient=1., emission=0.;
    bool scenery=!studio && region==0;
    float height=p.y-seaLevel;
    float waveLine=smoothstep(.0,1.12,height);
    float sprayFilm=0.;
    if(scenery && height<(detailTier>0. ? 2.25 : 1.6)) {
      float surge=noise2d(p.xz*.08+vec2(.018,-.012)*t);
      if(height<1.6)waveLine=smoothstep(-.18,1.06,height-(surge-.5)*(.37+.62*WAVE));
      sprayFilm=hardFilm(height,1.-abs(N.y),surge);
      waveLine*=1.-sprayFilm;
    }
    
    if(material>=23 && material<=25) {
      // The glass is stationary in world space. Project the ceiling tubes
      // and the coloured edge of the seal onto the ray crossing its pane.
      if(portPass && (material==25||p.y<.171))discard;
      vec2 pane=(eye-V*((eye.z+9.49)/max(.001,V.z))).xy;
      vec3 day=vec3(.99,.88,.69);
      if(material==24){
        float h=sat(-V.y);
        vec2 uv=vec2(-V.x*2.35,h*4.32)+vec2(.013*t,0.);
        float cloud=noise2d(uv)*.57+noise2d(uv*2.67)*.31+noise2d(uv*6.)*.12;
        float mist=1.-smoothstep(.0,.13,h);
        c=mix(vec3(.48,.81,.94),vec3(.066,.36,.78),smoothstep(.025,.43,h));
        c=mix(c,day,.52*mist);
        c=mix(c,vec3(1.,.945,.84),.78*smoothstep(.525,.693,cloud));
      }else if(material==25){
        vec2 uv=p.xz*vec2(.035,.118)+vec2(.016*t,.017*t);
        vec4 a=texture(noiseMap,uv);
        vec4 b=texture(noiseMap,uv.yx*1.67-vec2(.031,.01)*t);
        vec4 f=texture(noiseMap,uv*2.53+vec2(.032,.023)*t);
        vec2 disturb=a.ba-.5+.76*(b.ab-.5)+.46*(f.ba-.5);
        vec3 normal=normalize(vec3(.26*disturb.x,1.,.254*disturb.y));
        vec3 ray=reflect(-V,normal);
        vec3 water=mix(vec3(.013,.24,.347),vec3(.039,.601,.627),sat(.37+.016*(p.z+24.)+.44*(a.r+b.r-.884)));
        vec3 reflected=mix(vec3(.393,.634,.723),vec3(.875,.947,.976),sat(ray.y*3.));
        if(portLight){
          vec4 mirrorCoord=portVP*vec4(p.x,.17,p.z,1.);
          vec2 pos=.5+.5*mirrorCoord.xy/mirrorCoord.w+vec2(.029,.069)*disturb;
          reflected=texture(portMap,clamp(pos,.002,.998)).rgb;
        }
        float weight=.038+.69*pow(1.-sat(dot(V,normal)),3.53);
        float glint=pow(sat(dot(ray,normalize(vec3(-.232,.244,-.97)))),275.);
        c=mix(water+c*.093,reflected,weight)+day*glint*.93;
      }else{
        vec2 uv=vec2(p.x+.63*p.z,p.y+.181*p.z);
        vec3 grit=texture(noiseMap,uv*1.82).rgb-.48;
        float band=noise2d(uv*vec2(.087,.52)+.051*grit.yz);
        float mottling=noise2d(uv*vec2(.12,.068)+.042*grit.yx);
        float far=smoothstep(42.,65.,length(eye-p));
        // A little colour variation on the painted hulls, stucco and cliffs.
        c*=.879+.132*mottling+.105*band+.143*grit.y;
        float shore=1.-smoothstep(.17,.5,p.y);
        c*=1.-.33*shore;
        c+=vec3(.071,.117,.114)*shore;
        c*=1.-.34*far*(1.-mottling);
        N=normalize(N+(.12+.26*far)*grit);
        float diffuse=.697+.523*sat(dot(N,normalize(vec3(-.69,.55,.49))));
        c=mix(c*diffuse,vec3(.659,.832,.936),.31*smoothstep(12.,74.,length(eye-p)));
      }
      float tube=1.-smoothstep(.012,.06,abs(pane.y-2.89+.065*pane.x));
      vec2 lamp=vec2(-10.339,8.021);
      vec3 flash=normalize(vec3(lamp,-37.022)-eye);
      float glare=pow(sat(dot(-V,flash)),3300.);
      c+=vec3(1.,.839,.494)*glare*pow(sat(.5+.5*cos(t*1.17)),24.)*.84;
      float wash=.031+.093*smoothstep(.3,.72,abs(V.x));
      float gleam=smoothstep(.974,1.,cos(pane.x*1.9-pane.y+4.*V.x));
      c=mix(c,vec3(.767,.916,1.),wash+.184*tube+.051*gleam);
      result=vec4(c,1.);
      return;
    }
    if(material==29){
      // A silvered shield picks up the strips on the workshop ceiling.
      vec3 R=reflect(-V,N);
      float rim=pow(1.-sat(dot(V,N)),3.);
      vec3 metal=c*mix(.17,1.04,smoothstep(-.85,.29,R.y))+.21*rim;
      result=vec4(metal+studioLight(R)*(.49+.28*rim),1.);
      return;
    }
    if(material==26||material==30){
      // Warm key from the open bay and cold work lights along the locker.
      vec3 L=normalize(vec3(-.69,.67,-.28));
      float side=dot(N,normalize(vec3(.29,.12,.97)));
      float diff=.387+.501*sat(dot(L,N))+.164*sat(N.y)+.132*sat(dot(N,V));
      float sheen=pow(1.-sat(dot(V,N)),3.);
      vec3 rim=vec3(.118,.45,.52)*max(0.,side)+vec3(.38,.178,.105)*max(0.,-side);
      vec3 shade=vec3(.95,.986,1.08)*diff+.59*rim;
      if(material==30) {
        vec2 uv=vec2(p.z+.51*p.x,p.y-.27*p.x);
        vec2 stitches=vec2(uv.x+uv.y,uv.y-uv.x)*809.;
        float res=1.-smoothstep(1.7,4.2,max(fwidth(stitches.x),fwidth(stitches.y)));
        float weave=res*sin(stitches.x)*sin(stitches.y);
        float fibre=texture(noiseMap,uv*2.7).g-.45;
        shade*=.964+.16*fibre+.086*weave+.145*sat(p.y-1.08);
        c=c*shade+vec3(.112,.136,.181)*sheen;
      }else{
        vec3 R=reflect(-V,N);
        float spec=pow(sat(dot(normalize(L+V),N)),58.);
        float roughness=texture(noiseMap,p.yz*2.6).g;
        c*=shade;
        c+=vec3(.21,.32,.38)*spec;
        c+=studioLight(R)*(.068+.22*sheen)*(.8+.42*roughness);
      }
      result=vec4(c,1.);
      return;
    }
    if(material==18) {
      vec2 uv=vec2(.007+.986*local.x,(floor(local.z+.5)+.01+.98*local.y)*.25);
      vec3 image=texture(diagnostics,uv).rgb;
      float edge=pow(1.-sat(dot(V,N)),3.);
      result=vec4(image*(local.z>2.5?.92:.91)+vec3(.039,.075,.117)*edge,1.);
      return;
    }
    if(material==19){
      float blink=sin(t*5.7+dot(p,vec3(83.,33.,74.)))+sin(t*8.6+p.z*101.);
      result=vec4(c*(.32+.81*smoothstep(-.4,.28,blink)),1.);
      return;
    }
    if(material==17 || material==28 || material==20) {
      float portrait=0.,eyes=0.,roughness=.5;
      if(material==17) {
        vec2 uv=local.xy;
        vec2 eyeCenter=vec2(uv.x>.502?.652:.356,.435);
        vec2 delta=(uv-eyeCenter)/vec2(.079,.029);
        portrait=local.z;
        eyes=(1.-smoothstep(.72,1.,dot(delta,delta)))*portrait;
        float iris=1.-smoothstep(.019,.032,length(uv-eyeCenter));
        float jaw=1.-.117*smoothstep(.54,.91,uv.y);
        vec3 photo=texture(faceMap,uv).rgb;
        c=mix(vec3(.859,.602,.48)*jaw,photo,portrait);
        c+=iris*eyes*vec3(.023,.037,.019);
        // A broad shadow from the rim of the open helmet fades before
        // the eyes. It follows the forehead even when the head turns.
        c*=1.-.235*(1.-smoothstep(.241,.411,uv.y))*portrait;
      }else if(material==28) {
        portrait=1.;
      }else{
        vec2 grain=skinGrain(local);
        c*=vec3(.965,.986,1.016)+vec3(.216,.318,.366)*grain.x+vec3(.114,.205,.251)*grain.y;
        N=microNormal(N,.000139*grain.x);
        roughness=sat(.5+2.*grain.x);
      }
      vec3 skin=skinLight(c,N,V,portrait,eyes,roughness);
      skin=sprayLight(skin,N,V,eyes);
      result=vec4(studio?skin:haze(skin,p),1.);
      return;
    }
    if(material==27){
      vec3 hair=copperHair(N,V);
      result=vec4(studio?hair:haze(hair,p),1.);
      return;
    }
    if(material==21||material==22) {
      vec2 uv=vec2(local.x+.47*local.z,local.y+.64*local.z);
      if(material==22) {
        vec4 panel=texture(clothMap,local.xy);
        c=mix(suitColor,panel.rgb,panel.a)*local.z;
        uv=local.xy;
      }
      // The weave disappears below its projected sampling limit. Cloth is
      // rough under glancing light, even when the spray makes it glisten.
      vec2 thread=vec2(uv.x+uv.y,uv.y-uv.x)*vec2(1640.,1900.);
      float visible=1.-smoothstep(.84,2.72,max(fwidth(thread.x),fwidth(thread.y)));
      vec3 pile=texture(noiseMap,uv*2.39).rgb-.5;
      vec2 twill=sin(thread+.48*pile.xy);
      float textile=visible*(twill.x*twill.y+.26*twill.y);
      float soak=sat(soaked(abs(region))*(1.+.36*pile.r));
      vec2 knit=weave(uv*1.41);
      float drop=studio||mirror||detailTier<=.5 ? 0. : beadLayer(uv,73.,soak,.92);
      c*=.988+.094*textile+.17*pile.g+.149*knit.x+.053*knit.y-.137*soak-.19*drop;
      N=microNormal(N,(.000057*textile+.000133*pile.r+.000136*knit.x)*(1.-.29*soak)+.00061*drop);
      gloss=.048+.095*soak+.361*drop;
      exponent=17.+38.*soak+54.*drop;
    }else if(material==16) {
      c=vec3(.044,.075,.119);
      emission=.3;
    }else if(material==1||material==7||material==9||material==11) {
      terrain(c,N,gloss,exponent,waveLine);
    } else if(material==2) {
      gloss=.61; exponent=144.;
    } else if(material==3) {
      c*=.94+.12*texture(noiseMap,p.xy*1.2).g;
      // The rubber deck uses its own finish. Painted arrows and the other
      // coast materials keep their existing response to the waterline.
      c*=1.-.21*sprayFilm;
      gloss=.085+.46*sprayFilm;
      exponent=23.+98.*sprayFilm;
    } else if(material==4 || material==8) {
      gloss=material==8?.85:.98; exponent=215.;
    } else if(material==5) {
      emission=.71+.9*NIGHT;
    } else if(material==6) {
      leaves(c,N,gloss);
    } else if(material==10) {
      c*=.79+.44*noise2d(vec2(dot(p.xz,vec2(.05,.073)),p.y*.87));
      gloss=.1+.15*RAIN;
    } else if(material==41) {
      vec2 uv=p.xz*vec2(.079,.103);
      float sand=noise2d(uv*7.7);
      float ridge=.5+.5*sin(p.z*2.7+p.x*1.6+noise2d(uv)*9.);
      c*=.81+ridge*.16+sand*.17;
      gloss=.084;
    } else if(material==64) {
      // Structural frame, caustic glass and the recessed room below it.
      // Keep the sill fixed to the surveyed step as the eye moves past.
      vec2 uv=p.xz*vec2(.25,.4);
      uv.x+=.5*mod(floor(uv.y),2.);
      vec2 cell=fract(uv)-.5;
      vec2 gap=(.5-abs(cell))*vec2(4.,2.5);
      float bar=1.-smoothstep(.043,.092,min(gap.x,gap.y));
      float cabin=.5+.5*cos(dot(floor(uv),vec2(1.59,2.83)));
      vec2 inside=cell-.24*V.xz;
      float lamp=1.-smoothstep(.065,.13,length(inside-vec2(.18,-.21)));
      float border=smoothstep(.35,.47,max(abs(inside.x),abs(inside.y)));
      c=mix(vec3(.047,.285,.35),vec3(.21,.76,.79),cabin);
      c=mix(c,vec3(.023,.132,.178),.67*border);
      c=mix(c,vec3(1.,.79,.47),lamp*.83);
      c=mix(c,vec3(.87,.86,.74),bar);
      gloss=.83;
      emission=.1+.34*lamp+.12*cabin;
    } else if(material==61 || material==62) {
      // Continuous fault field across the world-space walls and the crown.
      // Distort a broad seam by progressively smaller mineral filaments.
      // The core is filtered at its projected pixel width to prevent sparks.
      vec2 uv=vec2(dot(p.xz,vec2(.659,.752))+.146*p.y,
                   dot(p.xz,vec2(-.43,.377))+.893*p.y);
      // Only red carries the mipmapped fractal field. Green is independent
      // dither, unsuitable as a displacement at grazing angles.
      vec2 offset=vec2(noise2d(uv*.0283),noise2d(uv.yx*.035+.43))-.5;
      vec2 fine=vec2(noise2d(uv*.134+offset*.041),noise2d(uv.yx*.12-.27))-.5;
      vec2 fault=uv+offset*1.74+fine*.363;
      float fissure=sin(.436*fault.x+.43*sin(fault.y*.741)+.114*fault.y);
      float crag=sin(dot(fault,vec2(.523,-.774))+.76*sin(fault.x*.27));
      float dist=min(abs(fissure),abs(crag)*1.8);
      float grad=clamp(fwidth(dist),.012,.18);
      float grain=texture(noiseMap,uv*.011+offset*.057).r;
      float raw=clamp(1.-dist/(.025+grad),0.,1.)*.041/(.041+grad);
      float band=1.-smoothstep(.0,.24+grad,dist);
      float smear=pow(band,2.)*.72+raw;
      if(material==61) {
        float hot=smoothstep(.34,.667,grain+.16*fine.g);
        // All large-scale cracks are stationary. A slow variation of
        // brightness moves through the incandescent vein.
        float pulse=.93+.07*sin(p.y*.82+.83*t);
        float heat=hot*pulse*smear;
        c*=.81+.69*fine.r+.56*offset.y;
        c+=vec3(.17,.032,.006)*band*hot;
        c=mix(c,vec3(.89,.134,.03),sat(heat*1.4));
        c+=vec3(.43,.58,.047)*hot*raw;
        emission=heat*1.44;
        gloss=.024+.26*(1.-waveLine);
        exponent=46.;
      } else {
        float frost=smoothstep(.23,.71,grain+.18*fine.g);
        vec3 blue=mix(vec3(.067,.284,.51),vec3(.224,.623,.75),frost);
        float flake=smoothstep(.63,.783,texture(noiseMap,uv*.426).r);
        c=mix(blue,c,.34);
        c*=.93+.27*offset.y+.08*fine.x;
        c+=vec3(.075,.131,.148)*(smear+flake*.16);
        c=mix(c,vec3(.824,.966,1.),raw*frost);
        gloss=.32+.16*frost;
        exponent=78.;
        emission=.086+frost*(band*.18+raw*.16);
      }
    } else if(material==42) {
      float veil=noise2d(p.xz*2.1+vec2(.37,p.y*.73-t*2.8));
      if(veil<.44)discard;
      c=mix(c,vec3(.92,.98,1.),veil);
      emission=.31;
    } else if(material==63) {
      // One layer of structural glass. Reflection increases towards
      // grazing incidence. The open bay stays visible from either end.
      vec3 ray=reflect(-V,N);
      float rim=pow(1.-abs(dot(N,V)),3.);
      float glint=pow(max(0.,dot(ray,normalize(vec3(.32,.43,.84)))),48.);
      vec3 tint=mix(c,vec3(.64,.91,.99),smoothstep(-.32,.82,ray.y));
      tint=tint*(.94-.65*NIGHT)+vec3(.92,.9,.72)*(.32-.23*NIGHT)*glint;
      result=vec4(haze(tint,p),.19+.45*rim+.17*glint);
      return;
    } else if(material==43) {
      // Translucent air is drawn back to front after the water. Use a
      // second octave to dissolve the edge without a screen-space grid.
      vec2 uv=vec2(local.x+.6*local.z,local.y+.23*local.z);
      float body=noise2d(uv*.138+vec2(.045,-.104)*t);
      float billow=noise2d(uv*.47+vec2(.14,-.27)*t);
      float soft=smoothstep(.22,.86,body*.72+billow*.28);
      float alpha=(.038+.314*soft)*smoothstep(.0,.44,abs(dot(N,V)));
      c*=.81+.38*billow;
      c*=.07+mix(.89,.46,NIGHT);
      result=vec4(haze(c,p),alpha);
      return;
    } else if(material==51) {
      // Recessed residential glazing. Lights in occupied rooms come on
      // gradually after dark and the reflections respond to the view.
      vec2 axis=normalize(vec2(N.z,-N.x));
      vec2 bay=vec2(dot(p.xz,axis),p.y);
      float room=noise2d(floor(bay*vec2(.085,.18))*.741);
      float blinds=smoothstep(.42,.51,room);
      float indoor=smoothstep(.36,.6,room)*NIGHT;
      c=mix(c,vec3(.99,.713,.394),indoor);
      emission=indoor*(.46+.47*blinds);
      gloss=.37;
      exponent=87.;
    } else if(material==50) {
      leaves(c,N,gloss);
    } else if(material>=44 && material<=49) {
      // Masonry and roofing follow the face, so courses meet on sloping
      // eaves and octagonal towers. Filter narrow seams before they shimmer.
      vec2 axis=length(N.xz)>.07 ? normalize(vec2(N.z,-N.x)) : vec2(1.,0.);
      vec2 uv=vec2(dot(p.xz,axis),abs(N.y)>.94?p.z:p.y/max(.31,length(N.xz)));
      vec4 grain=texture(noiseMap,uv*.19);
      float stain=noise2d(uv*.117+grain.r*.11);
      float chalk=smoothstep(.57,.84,stain);
      float wet=1.-waveLine;
      if(material==48) {
        vec4 blades=texture(noiseMap,p.xz*.54);
        float swath=noise2d(p.xz*vec2(.042,.27)+grain.r*.07);
        c*=.64+.35*blades.r+.32*swath+.12*grain.b;
        c+=vec3(.078,.06,.008)*smoothstep(.52,.79,swath);
        c*=.62+.38*waveLine;
        N=normalize(N+.19*(blades.rgb-.5));
      } else if(material==47) {
        // Lime plaster, rainfall traces under sills and oxidised trim.
        float run=noise2d(uv*vec2(.93,.05));
        c*=.91+.073*grain.g+.105*stain-.163*smoothstep(.64,.82,run);
      } else {
        bool tile=material==46;
        vec2 size=material==44?vec2(.46,.20):tile?vec2(.43,.39):
          material==49?vec2(1.48,.76):vec2(.78,.44);
        vec2 block=uv/size;
        vec2 px=min(fwidth(block),vec2(2.));
        if(material==45)block+=.24*(grain.br-.5);
        float row=floor(block.y);
        block.x+=tile?0.:.5*mod(row,2.);
        vec2 k=fract(block);
        vec2 edge=min(k,1.-k);
        vec2 inset=vec2(.032,.065);
        vec2 coverage=smoothstep(inset-.55*px,inset+.55*px+.003,edge);
        float detail=1.-smoothstep(.32,.94,max(px.x,px.y));
        float joint=(1.-coverage.x*coverage.y)*detail;
        float unitTone=fract(52.982*fract(dot(floor(block),vec2(.06711056,.00583715))))-.5;
        float tone=.84+.19*grain.g+.14*stain+.32*unitTone*detail;
        if(tile){
          float ridge=cos(6.283185*k.x);
          tone+=detail*(.106*ridge-.23*(1.-k.y)*(1.-k.y));
          N=normalize(N+detail*vec3(axis.x,0.,axis.y)*.19*sin(6.283185*k.x));
          tone-=.23*joint;
        }else if(material==44) {
          c=mix(c,vec3(.88,.717,.57),joint*.55);
          tone+=.15*chalk;
        }else{
          tone-=joint*.34;
          tone+=.07*chalk;
        }
        c*=tone*(1.-.33*wet);
        if(material==44) c*=vec3(1.14,1.016,.93);
        // Warm masonry reflects a fraction of the open sky even on
        // the shaded side of the hill. Narrow upward lights ring the base.
        float upLight=smoothstep(.4,.68,noise2d(vec2(uv.x*.096,0.)));
        emission=.19*(1.-max(0.,dot(N,sun)))*(1.-NIGHT)
          +.55*NIGHT*upLight*(1.-smoothstep(20.,51.,p.y));
      }
      gloss=.052+.25*wet+.16*RAIN;
      exponent=38.;
    } else if(material==12) {
      float spray=noise2d(vec2(dot(p.xz,vec2(.35,.68)),(p.y+t*12.)*.045));
      c=mix(c,vec3(.88,.985,1.),smoothstep(.32,.68,spray));
      emission=.19;
    } else if(material==13) {
      emission=.52+.7*noise2d(p.xz*.17+p.y*.055+t*.09);
    }

    if(scenery && (material==0 || material==2 || material==4 || material==8 || material==10)){
      // Anchor grain to the model. Only the wet line and reflected light
      // use world coordinates, so moving ships carry their own finish.
      vec2 uv=vec2(local.x+.73*local.z,local.y+.23*local.z);
      vec4 speck=texture(noiseMap,uv*.23);
      float wet=max(RAIN,1.-waveLine);
      if(material==0) {
        c*=.93+.105*speck.r+.056*speck.g;
        gloss=.055+.32*wet;
      } else if(material==4) {
        float brush=noise2d(uv*vec2(.059,1.16));
        c*=.84+.26*brush;
        gloss=.74+.21*wet;
        exponent=86.+99.*wet;
      } else if(material==8) {
        N=normalize(N+.019*vec3(speck.b-.5,speck.a-.5,speck.r-.5));
        gloss=.9;
      } else if(material==10) {
        float fibre=noise2d(uv*vec2(.041,.81)+.013*speck.ba);
        c*=.81+.35*fibre;
        gloss=.08+.43*wet;
      } else {
        gloss=.52+.28*wet;
        c*=.97+.052*speck.g;
      }
      c*=1.-.17*(1.-waveLine);
    }
    if(scenery && material==9) {
      float ripples=dot(p.xz,vec2(4.7,7.3))+4.*noise2d(p.xz*.037);
      c*=1.+.069*cos(ripples)*(1.-smoothstep(.4,2.,fwidth(ripples)));
    }
    if(scenery)finishCoast(c,N,gloss,exponent,waveLine);
    int part=abs(region);
    int style=region==1||region==5 ? finish : 0;
    bool hard=(part==1||part==2||part==4||part==5) &&
      (material==2||material==3||material==4||material==8||material==0);
    float roughness=.35,beads=0.;
    if(hard)finishPart(c,N,V,part,style,roughness,beads);
    float facing=sat(dot(N,V));
    if(graphics&&(region==1||region==5)&&material!=5&&material!=8&&material!=21)c=decal(c);

    float lambert=max(0.,dot(N,sun));
    float spec=max(0.,dot(N,normalize(sun+V)));
    float visible=shadowTexel==0. && !studio ? 1. : visibility(p,.00038+.00068*(1.-lambert));
    if(!studio && shadowTexel>0.){
      float edge=shadowEdge((lightVP*vec4(p,1.)).xyz*.5+.5);
      if(edge>.38)visible-=smoothstep(.38,.498,edge)*(1.-coastlineSun(p,N,1.));
    }
    if(hard){
      vec3 finishColor=coated(c,N,V,style,roughness,beads,visible);
      if(ghost)finishColor=mix(finishColor,vec3(.34,.97,1.),.66);
      result=vec4(studio?finishColor:haze(finishColor,p),1.);
      return;
    }
    float sunStrength=1.-.5*RAIN-.35*SNOW-.43*NIGHT;
    vec3 diffuse=mix(vec3(.53,.635,.743),vec3(.34,.44,.67),NIGHT);
    diffuse*=.92+.19*N.y;
    diffuse+=sunColor*lambert*(.17+.72*visible)*sunStrength;
    diffuse+=vec3(.014,.092,.116)*max(-N.y,0.)+FLASH*.64;
    vec3 R=reflect(-V,N);
    vec3 reflected=mix(shallow*.54,skyGradient(R),smoothstep(-.18,.08,R.y));
    if(scenery) {
      diffuse=outdoorLight(diffuse,N,visible,waveLine);
      float wet=1.-waveLine;
      if(!mirror && (material==8 || material==4 || material==7 || material==62 ||
          (gloss>.28 && detailTier>.25 && distance(eye,p)<88.))) {
        float rough=material==8 ? .12 : material==4 ? .35 : .64;
        reflected=coastalLight(R,N,rough);
        if(material==4) reflected*=.69+.38*c;
      }
      if(height<5. && material!=5 && material!=13) {
        vec2 uv=vec2(p.x*.64+p.z*.47,height*1.47);
        float light=noise2d(uv*.12+vec2(.009,-.032)*t);
        float arc=1.-smoothstep(.012,.11,abs(light-.53));
        diffuse+=shallow*(.14+.32*arc)*exp(-max(0.,height)*.63)
          *(1.-.7*NIGHT)*(.48+.52*visible)*(1.-max(0.,N.y));
        gloss=max(gloss,.39*wet);
      }
    }
    if(studio){
      reflected=studioLight(R);
      float onStand=1.-smoothstep(2.2,5.1,length(p.xz));
      vec3 rim=vec3(.06,.64,1.)*max(N.x,0.)+vec3(1.,.34,.08)*max(-N.x,0.);
      diffuse=vec3(.33,.41,.53)*(.75+.25*N.y)+rim*.34+vec3(1.,.975,.91)*lambert*visible*.83;
      diffuse*=.54+.53*onStand;
      if(material==15&&!workshopCapture){
        vec4 v=reflectionVP*vec4(p,1.);
        vec2 uv=.5+.5*v.xy/v.w;
        vec4 grain=texture(noiseMap,p.xz*.126);
        uv+=(grain.ba-.5)*.032;
        vec3 image=texture(floorMap,uv).rgb;
        c+=image*(.37+.65*(1.-facing))*(.54+grain.r);
        gloss=.16;
      }
      if(p.y<.24){
        float contact=exp(-2.2*p.x*p.x-.52*p.z*p.z);
        diffuse*=1.-.78*contact;
        diffuse+=vec3(.085,.45,.57)*exp(-9.*abs(length(p.xz)-2.15));
        emission+=.15;
      }
    }
    if(material==21||material==22){
      float wrap=smoothstep(-.48,.93,dot(N,sun));
      vec3 fill=mix(vec3(.434,.47,.544),vec3(.337,.389,.567),NIGHT);
      fill*=1.+.232*N.y;
      vec3 key=mix(sunColor,vec3(1.,.962,.913),studio?.65:.12);
      float incidence=studio ? .51+.074*visible : .205+.428*visible;
      vec3 cloth=fill+key*wrap*sunStrength*incidence+.53*FLASH;
      diffuse=mix(diffuse,cloth,studio?.88:.76)+vec3(.058,.055,.054);
    }
    diffuse*=1.-shelter*vec3(.82,.84,.86);
    gloss*=1.-shelter;
    float fresnel=pow(1.-facing,3.8);
    float baseReflect=material==4?.61:(material==8?.42:.038);
    if(scenery) {
      if(material==8) baseReflect=.58;
      else if(material==51) baseReflect=.26*(1.-NIGHT);
      else if(material==7||material==62) baseReflect=.21;
      else if(material!=4) baseReflect+=.103*(1.-waveLine)+.049*RAIN;
    }
    vec3 color=mix(c*diffuse,reflected,gloss*(baseReflect+(1.-baseReflect)*fresnel));
    color+=sunColor*pow(spec,exponent)*gloss*visible*sunStrength*1.2;
    color+=c*emission;
    if(material==21||material==22) {
      float velvet=pow(1.-facing,2.4);
      color+=vec3(.089,.105,.129)*velvet*(.71+.29*N.y)*(1.-shelter);
    }
    if(region==4&&material==0){
      // Soft warm bounce on the face even when the helmet shades it.
      color+=c*vec3(.29,.215,.158)*(.8+.2*N.y);
    }
    if(region==7&&material==3){
      color+=c*vec3(.29,.24,.14)+vec3(.3,.102,.018)*fresnel;
    }
    if(region==6){
      float glint=pow(spec,178.)*visible;
      float drop=studio||mirror||detailTier<=.5 ? 0. : beadLayer(local.xy,67.,soaked(6),.82);
      float film=.16+.55*fresnel+.55*glint+.31*drop;
      color+=drop*(.31*horizon+.42*glint);
      result=vec4(studio?color:haze(color,p),min(.91,film));
      return;
    }
    if(material==2||material==8||material==3) {
      // Soft wrap from the bright water around the rider and a narrow rim.
      color+=c*.105+vec3(.49,.81,1.)*pow(1.-facing,4.)*.135;
    }
    if(studio){
      if(material==5)color+=c*.53;
      if(region>0&&region<=5){
        color+=(material>=20?.17:1.)*pow(1.-facing,3.)*mix(vec3(.52,.23,.09),vec3(.08,.51,.73),smoothstep(-.26,.26,N.x));
        if(material==2||material==4||material==8)color+=reflected*gloss*.155;
      }
      if(p.y<.56){
        float pool=exp(-2.*abs(p.x)-.5*p.z*p.z);
        color+=neon*.43*pool*(1.-smoothstep(.17,.56,p.y));
      }
      result=vec4(color,1.);
      return;
    }
    if(ghost) color=mix(color,vec3(.34,.97,1.),.66);
    if(scenery&&waterLoss.x>0.&&p.y<waterLoss.y){
      float depth=waterLoss.y-p.y;
      float wetPath=length(eye-p)*min(1.,depth/max(.125,eye.y-p.y));
      float extinction=waterLoss.x;
      // Warm wavelengths disappear first. The water pass projects light
      // at the resolved depth, respecting shadows and the player's setting.
      vec3 trans=exp(-vec3(1.37,.79,.55)*extinction*min(66.,wetPath)*.45);
      vec3 scatter=mix(deep,shallow,.32*exp(-extinction*depth));
      color=color*trans+scatter*(1.-trans);
    }
    result=vec4(haze(color,p),ghost?.4:1.);
  }
`;
