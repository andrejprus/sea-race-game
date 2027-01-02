"use strict";

SeaRace.shaders = (() => {
  const fullScreen = `
    layout(location=0) in vec2 clip;
    out vec2 uv;
    void main() {
      uv=clip;
      gl_Position=vec4(uv,0.99999,1.);
    }
  `;
  const atmosphere = `
    uniform sampler2D noiseMap;
    uniform vec3 eye, sun, horizon, zenith, cloudColor, sunColor, deep, shallow;
    uniform float t, immersion;
    uniform vec2 transport, frontLight;
    uniform vec4 climate, elements;
    #define CLOUDS climate.x
    #define NIGHT climate.y
    #define FOG climate.z
    #define FLASH climate.w
    #define RAIN elements.x
    #define SNOW elements.y
    #define AURORA elements.z
    #define WAVE elements.w

    float noise2d(vec2 p) {return texture(noiseMap,p).r;}
    float sat(float x){return clamp(x,0.,1.);}
    float square(float x){return x*x;}

    vec3 haze(vec3 color, vec3 p) {
      float d=max(length(eye-p)-6.,0.);
      float falloff=mix(1.,.55,smoothstep(5.,68.,p.y));
      float a=1.-exp(-FOG*falloff*d*(.81+.37*smoothstep(55.,228.,d)));
      // Warm forward scattering at a low sun. Keep rain and the far
      // horizon neutral so marks are still readable against a dark coast.
      float beam=sat(dot(p-eye,sun)/max(.01,d+6.));
      float hazeSun=beam*beam*beam*beam*(1.-NIGHT)*(1.-.84*CLOUDS);
      color+=sunColor*vec3(.39,.187,.047)*hazeSun*a;
      color*=1.-a*.118*(1.-NIGHT);
      vec3 air=mix(color,horizon+FLASH*.66,a);
      return mix(air,mix(deep,shallow,.16),immersion*smoothstep(8.,56.,d));
    }

    vec3 skyGradient(vec3 d) {
      float h=max(.0,d.y);
      float alignment=max(dot(sun,d),0.);
      float day=(1.-NIGHT)*(1.-.83*CLOUDS);
      float lowSun=1.-smoothstep(.078,.265,sun.y);
      vec3 fade=mix(horizon,vec3(.873,.898,.933),day*.54*(1.-lowSun));
      vec3 high=mix(zenith,vec3(.122,.297,.522),day*.38*(1.-lowSun));
      float height=1.-exp(-(3.81-.72*lowSun)*h);
      vec3 base=mix(fade,high,height);
      vec3 dusk=vec3(.96,.489,.194)*lowSun*exp(-4.52*h)*day;
      float glow=.183*pow(alignment,5.)+.294*pow(alignment,25.);
      return base+dusk*.21+sunColor*glow*(1.-CLOUDS*.81)*(1.-NIGHT*.82);
    }

    // Sample one star per occupied cell, anchored to the sky rather than
    // the screen. The footprint keeps fine points visible through a turn.
    vec3 starlight(vec3 d) {
      vec2 uv=d.xz/(1.+max(d.y,0.))*102.;
      vec2 tile=floor(uv);
      float pick=textureLod(noiseMap,(tile+.5)/512.,0.).g;
      float radius=clamp(length(fwidth(uv))*.43,.051,.23);
      float hot=smoothstep(.991,1.,pick);
      vec2 middle=textureLod(noiseMap,(tile+129.5)/512.,0.).ba*.58+.21;
      float r=length(fract(uv)-middle);
      float point=1.-smoothstep(.0,.072+.058*hot+radius,r);
      float haze=exp(-r*9.)*.23*hot;
      return mix(vec3(.57,.74,1.),vec3(.99,.88,.64),middle.y)
        *step(.931,pick)*(.98+.19*sin(t*1.1+tile.x+tile.y))*(point+haze)
        *smoothstep(.015,.16,d.y);
    }

    // Drape two curtains along the horizon. Their edges fold slowly while
    // the narrow rays travel independently up the magnetic field.
    vec3 aurora(vec3 d) {
      vec2 r=d.xz/max(length(d.xz),.001);
      vec2 flow=vec2(t*.012,-t*.008);
      float fold=sin(dot(r,vec2(4.,-7.))+t*.11)+.54*cos(dot(r,vec2(15.,10.))-t*.13);
      float edge=.169+.042*fold+.012*sin(36.*r.y+fold*2.+t*.13);
      vec2 axis=r*(.91+.14*d.y)+vec2(d.y*.2,-d.y*.32);
      float silk=noise2d(axis*.82+flow);
      float stripes=noise2d(axis*4.8+flow*2.7+silk*.065);
      float band=d.y-edge+.017*(stripes-.5);
      float above=max(.0,band);
      float beams=(.31+.46*silk+.5*stripes)
          *smoothstep(-.032,.003,band)*exp(-above*(7.8+3.*stripes));
      float rim=exp(-abs(band)*57.);
      float veil=exp(-19.*abs(band-.07-.068*sin(fold*1.7+r.x*2.9)));
      vec3 color=mix(vec3(.04,.77,.53),vec3(.33,.19,.81),smoothstep(.03,.17,band));
      return (color*(.86*beams+.16*rim)+vec3(.12,.22,.46)*veil*silk)
          *smoothstep(.03,.116,d.y)*(.63+.65*silk);
    }

    // Bent, forked discharges sit in the sky dome, behind land and boats.
    // The azimuth is fixed for the duration of a flash, including on replay.
    float foldBolt(float x) {return abs(fract(x)-.5)-.25;}
    float discharge(vec3 d) {
      if(d.y<=0. || d.y>.72) return 0.;
      float sector=atan(d.x,d.z)*.7957747+frontLight.x;
      float i=mod(floor(sector+.5),5.)+frontLight.x;
      float y=d.y;
      float x=fract(sector+.5)-.5-.116*sin(i*7.);
      float trail=.125*foldBolt(y*5.+i)+.048*foldBolt(y*16.-i)
        +.022*foldBolt(y*39.+i)+.009*foldBolt(y*97.-i);
      float u=x-trail;
      float arm=max(.0,.32-y);
      float fork=abs(u-arm*(.41+.14*foldBolt(28.*y+i)));
      float fork2=abs(u+(.217-y)*(.57+.23*foldBolt(31.*y-i)));
      float twig=min(fork+.9*max(.0,y-.32),fork2+max(.0,y-.217));
      float channel=exp(-430.*abs(u))*4.2+exp(-74.*abs(u))*.93;
      channel+=exp(-640.*twig)*1.95*smoothstep(.03,.16,y);
      return (channel+.38*exp(-9.*abs(u)))*smoothstep(.0,.05,y)*(1.-smoothstep(.35,.72,y));
    }

  `;
  const skyFragment =
    atmosphere + SeaRace.clouds.fragment +
    `
    uniform vec3 forward, side, up;
    in vec2 uv;
    out vec4 result;
    void main(){
      vec3 ray=normalize(forward+uv.x*side+uv.y*up);
      vec3 sea=mix(deep,shallow,.12+.43*smoothstep(-.05,.81,ray.y));
      result=vec4(mix(sky(ray,uv),sea,immersion),1.);
    }
  `;

  const lighting = `
    uniform sampler2D shadowMap;
    uniform mat4 lightVP;
    uniform float shadowTexel;
    // At low sun the moving surface can leave through a depth plane first.
    float shadowEdge(vec3 q) {
      vec3 d=abs(q-.5);
      return max(max(d.x,d.y),d.z);
    }
    ${SeaRace.SunMap.fragment}
    float visibility(vec3 p,float bias) {
      vec3 q=(lightVP*vec4(p,1.)).xyz*.5+.5;
      float edge=shadowEdge(q);
      if(edge>.498)return 1.;
      float sum=0.;
      for(int i=0;i<4;i++) {
        vec2 offset=vec2(float(i%2)-.5,float(i/2)-.5);
        vec2 code=texture(shadowMap,q.xy+offset*shadowTexel*1.5).rg;
        sum+=smoothstep(-.00048,.00048,code.x+code.y/255.-q.z+bias);
      }
      return mix(sum*.25,1.,smoothstep(.38,.498,edge));
    }
  `;
  const depthVertex = `
    layout(location=0) in vec3 position;
    uniform mat4 VP,model;
    void main(){gl_Position=VP*model*vec4(position,1.);}
  `;
  const depthFragment = `
    out vec4 result;
    void main(){
      float z=gl_FragCoord.z*255.;
      result=vec4(floor(z)/255.,fract(z),0.,1.);
    }
  `;
  return { atmosphere, lighting, fullScreen, skyFragment, depthVertex, depthFragment };
})();
