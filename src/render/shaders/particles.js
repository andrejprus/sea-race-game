"use strict";

SeaRace.shaders.sprayVertex = `
  layout(location=0) in vec4 birth;
  layout(location=1) in vec4 velocity;
  layout(location=2) in vec4 shape;
  uniform mat4 VP;
  uniform vec2 wind;
  uniform float t,scale;
  out vec4 params;
  out vec2 heading;
  void main(){
    float age=t-birth.w;
    float u=age/velocity.w;
    if(u<0.||u>=1.){
      gl_PointSize=1.;
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    int kind=int(shape.y);
    float coefficient=vec4(${SeaRace.spray.drag.join(",")})[kind];
    vec2 air=wind*vec4(${SeaRace.spray.wind.join(",")})[kind];
    float gravity=${SeaRace.spray.gravity};
    float decay=exp(-coefficient*age);
    float travel=(1.-decay)/coefficient;
    vec2 xz=birth.xz+velocity.xz*travel+air*(age-travel);
    float settle=${SeaRace.spray.settling};
    float y=birth.y+(kind==3 ? (velocity.y+settle)*travel-settle*age
                             : age*velocity.y-.5*gravity*age*age);
    gl_Position=VP*vec4(xz.x,y,xz.y,1.);
    vec2 v=mix(air,velocity.xz,decay);
    float vy=kind==3 ? (velocity.y+settle)*decay-settle : velocity.y-gravity*age;
    vec3 speed=vec3(v.x,vy,v.y);
    vec4 delta=VP*vec4(speed,.0);
    vec2 motion=delta.xy-gl_Position.xy/max(.01,gl_Position.w)*delta.w;
    heading=normalize(vec2(motion.x,-motion.y)+vec2(.0001));
    float radius=shape.x*(1.15+u*shape.y*1.23);
    gl_PointSize=clamp(scale*radius/max(gl_Position.w,.8),1.25,85.);
    float alpha=shape.z*(1.-smoothstep(.27,1.,u))*smoothstep(1.34,3.8,gl_Position.w);
    params=vec4(alpha,shape.y,shape.w,u);
  }
`;

SeaRace.shaders.sprayFragment = `
  uniform sampler2D noiseMap;
  uniform float night;
  uniform vec3 skyLight;
  in vec4 params;
  in vec2 heading;
  out vec4 result;
  void main(){
    vec2 q=gl_PointCoord-.5;
    vec2 oriented=vec2(dot(q,heading),dot(q,vec2(-heading.y,heading.x)));
    float dist=length(oriented*vec2(1.,1.43));
    vec4 grainData=texture(noiseMap,oriented*vec2(.24,.62)+params.z);
    float grain=grainData.r;
    float haze=(1.-smoothstep(.01,.47,dist+.46*(grain-.46)))*(.35+grainData.g);
    float speck=1.-smoothstep(.09,.45,length(oriented*vec2(1.,2.65)));
    float dust=step(2.5,params.y);
    float jet=step(1.5,params.y)-dust;
    float air=1.-smoothstep(.12,.49,dist+.26*(grain-.49));
    float body=mix(speck,haze,min(1.,params.y));
    float a=mix(body,air*(.37+.91*grainData.g),jet)*params.x;
    a*=mix(1.,smoothstep(.0,.13,params.w),dust);
    a*=1.-smoothstep(.39,.5,length(q));
    vec3 water=mix(vec3(.67,.89,.97),vec3(1.),min(1.,.51+grain));
    water=mix(water,mix(vec3(.32,.78,.89),vec3(.99,1.,1.),clamp(.24+grain+params.w*.34,0.,1.)),jet);
    float glint=smoothstep(.71,.95,params.z)*(1.-params.w);
    water*=mix(vec3(1.),skyLight,.35+.42*glint);
    water*=mix(vec3(1.),vec3(.57,.77,.96),night);
    water+=.23*glint*(1.-night);
    result=vec4(water,a);
  }
`;

// Draw below the ocean. The opaque hull tests against the same depth,
// then the surface attenuates these glints by foam and viewing angle.
SeaRace.shaders.bubbleVertex = `
  layout(location=0) in vec4 bubble;
  layout(location=1) in float light;
  uniform mat4 VP;
  uniform float scale;
  out float visibility;
  void main(){
    gl_Position=VP*vec4(bubble.xyz,1.);
    float size=scale*bubble.w/max(.1,gl_Position.w);
    gl_PointSize=clamp(size,2.4,32.);
    visibility=light*min(1.,size*.75);
  }
`;

SeaRace.shaders.bubbleFragment = `
  in float visibility;
  uniform float night;
  out vec4 result;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=length(p);
    float rim=smoothstep(.35,.76,r);
    float spark=1.-smoothstep(.07,.46,length(p+vec2(.33,.32)));
    float light=clamp(.19+.58*rim+.8*spark-.22*p.y,0.,1.);
    vec3 col=mix(vec3(.006,.17,.26),vec3(.86,1.,1.),light);
    col*=mix(vec3(1.),vec3(.42,.77,.94),night);
    result=vec4(col,visibility*(1.-smoothstep(.76,1.,r)));
  }
`;
