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
    float drag=(1.-exp(-1.72*age))/1.72;
    vec2 xz=birth.xz+velocity.xz*drag+wind*(age-drag)*.37;
    float y=birth.y+age*velocity.y-4.903325*age*age;
    gl_Position=VP*vec4(xz.x,y,xz.y,1.);
    vec3 speed=vec3(velocity.x*exp(-1.72*age),velocity.y-9.80665*age,velocity.z*exp(-1.72*age));
    vec4 delta=VP*vec4(speed,.0);
    vec2 motion=delta.xy-gl_Position.xy/gl_Position.w*delta.w;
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
    float jet=step(1.5,params.y);
    float air=1.-smoothstep(.12,.49,dist+.26*(grain-.49));
    float body=mix(speck,haze,min(1.,params.y));
    float a=mix(body,air*(.37+.91*grainData.g),jet)*params.x;
    a*=1.-smoothstep(.39,.5,length(q));
    vec3 water=mix(vec3(.67,.89,.97),vec3(1.),min(1.,.51+grain));
    water=mix(water,mix(vec3(.32,.78,.89),vec3(.99,1.,1.),clamp(.24+grain+params.w*.34,0.,1.)),jet);
    water*=mix(vec3(1.),vec3(.51,.76,.98),night);
    result=vec4(water,a);
  }
`;
