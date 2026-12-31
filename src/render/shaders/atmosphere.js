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
    uniform float t;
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
      float a=1.-exp(-FOG*falloff*d*(.93+.28*smoothstep(50.,180.,d)));
      return mix(color,horizon+FLASH*.66,a);
    }

    vec3 skyGradient(vec3 d) {
      float h=max(.0,d.y);
      float alignment=max(dot(sun,d),0.);
      float glow=.22*pow(alignment,8.)+.22*pow(alignment,42.);
      vec3 base=mix(horizon,zenith,1.-exp(-4.4*h));
      return base+sunColor*glow*(1.-CLOUDS*.83)*(1.-NIGHT*.82);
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

    vec3 sky(vec3 d) {
      float y=max(.001,d.y);
      float s=max(0.,dot(d,sun));
      vec3 base=skyGradient(d);
      vec2 uv=d.xz/(y+.15);
      vec2 q=uv*.076+vec2(.13,.41)-transport*.00025;
      mat2 m=mat2(1.38,1.56,-1.56,1.38);
      float w=noise2d(q)*.61+noise2d(m*q)*.24;
      q=m*m*q;
      w+=noise2d(q)*.115+noise2d(m*q)*.065+noise2d(m*m*q)*.031;
      float p=w+.51*(CLOUDS-.5);
      float cloud=smoothstep(.495,.613,p)*smoothstep(.0,.11,y);
      float rim=1.-smoothstep(.516,.624,p);
      vec3 light=mix(horizon*.71,cloudColor,smoothstep(.48,.765,p));
      light+=sunColor*rim*(.25+.32*pow(s,8.))*(1.-NIGHT);

      if(NIGHT>0.) {
        base+=NIGHT*starlight(d);
        if(AURORA>0.) base+=1.38*AURORA*aurora(d);
      }
      base=mix(base,light,cloud);
      // Roll off the bright sky before adding the disc. The outer halo
      // retains colour, even when the light shines into the camera.
      float disc=smoothstep(.99966-.00025*NIGHT,.999824-.00034*NIGHT,s);
      float transmission=(1.-.87*cloud)*(1.-.9*RAIN)*(1.-.78*SNOW);
      float glare=.31*pow(s,122.)+.54*pow(s,661.);
      vec3 warmth=mix(sunColor*vec3(1.,.89,.71),sunColor,NIGHT);
      vec3 halo=warmth*glare*(1.-NIGHT*.49);
      vec3 openSky=base+halo*(1.-.78*min(base,vec3(1.)));
      base=mix(base,openSky,transmission);
      base+=disc*vec3(1.,.98,.91)*transmission;
      // A low hot haze is brightest towards the sun. Clouds absorb
      // some long-range light on wet days, leaving a broken ceiling.
      base+=frontLight.y*vec3(.18,.115,.045)*exp(-6.*y)*(.5+s);
      base*=1.-RAIN*.19*smoothstep(.57,.84,p);
      if(FLASH>.001) base+=FLASH*(vec3(.38,.47,.66)*(.66+.44*w)
        +vec3(.71,.86,1.)*discharge(d));
      return base;
    }
  `;
  const skyFragment =
    atmosphere +
    `
    uniform vec3 forward, side, up;
    in vec2 uv;
    out vec4 result;
    void main(){
      vec3 ray=normalize(forward+uv.x*side+uv.y*up);
      result=vec4(sky(ray),1.);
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
