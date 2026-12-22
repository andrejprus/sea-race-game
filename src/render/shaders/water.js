"use strict";

(() => {
  const shaders = SeaRace.shaders;
  const oceanWaves = SeaRace.weather.swell
    .map(
      ([kx, kz, speed, a]) =>
        `    total += component(point, vec2(${kx.toFixed(5)}, ${kz.toFixed(5)}), ${speed.toFixed(5)}, ${a.toFixed(5)});`,
    )
    .join("\n");

  // A local, top-down texture stores height, white water and turbulence.
  // Irregular, spreading fronts survive changes of heading and loss of contact.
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
    in vec4 wake;
    in vec2 stamp;
    out vec4 result;
    void main(){
      float lateral=wake.x, age=wake.y, power=wake.z;
      if(stamp.y<0.){
        // Energy from a landing spreads across the water as two uneven,
        // concentric waves. The red channel also displaces the sea grid.
        float d=length(wake.xw);
        float scatter=.74*sin(wake.x*3.1+wake.w*1.7+age*7.)+.43*sin(wake.w*5.4-wake.x*3.5);
        float signedGap=d-stamp.x+.199*scatter;
        float g=signedGap/(.329+.32*age);
        float lead=exp(-g*g);
        float behind=(signedGap+.519+1.173*age)/(.32+.49*age);
        float second=exp(-behind*behind);
        float centre=1.-smoothstep(.09,stamp.x+.12,d);
        float foam=(.92*lead+.61*second+.689*centre)*(.919+.239*scatter);
        float height=(.386*lead+.158*second)/(1.+age*1.47);
        result=vec4(height,foam,.73*centre+.82*lead+.67*second,0.)*power;
        return;
      }
      float outside=max(sign(lateral)*wake.w,0.);
      float offset=abs(lateral);
      float jitter=sin(stamp.x*37.+lateral*1.6)+.52*sin(stamp.x*61.-lateral*3.1);
      float center=.52+age*(4.4+1.6*power+1.9*outside)+jitter*min(.136,age*.59);
      float gap=offset-center;
      float width=.36+age*(.99+.17*jitter);
      float ridge=exp(-pow(abs(gap)/width,1.53));
      float ripple=exp(-abs(gap+.69+age)*1.6);
      float trail=exp(-offset/(.48+age*2.35));
      float decay=power*(1.-smoothstep(.0,3.16,age))*smoothstep(.0,.075,age);
      float lift=decay*(.525+outside*.19)*exp(-age*1.42);
      float rim=1.-smoothstep(stamp.y*.8,stamp.y,offset);
      float crest=lift*(ridge+.24*ripple);
      float churn=decay*(.76*ridge+trail*(.95+.37*jitter)+.16*ripple);
      result=vec4(crest,churn,decay*(.58*trail+ridge+.41*ripple),0.)*rim;
    }
  `;

  const wakeSampling = `
    uniform sampler2D wakeMap;
    uniform vec3 wakeArea;
    vec2 wakeUV(vec2 p) {return (p-wakeArea.xy)*wakeArea.z+.5;}
    float bound(vec2 uv) {return 1.-smoothstep(.39,.5,max(abs(uv.x-.5),abs(uv.y-.5)));}
  `;
  shaders.oceanVertex =
    wakeSampling +
    `
    layout(location=0) in vec2 grid;
    uniform mat4 VP;
    uniform float t;
    uniform vec4 elements;
    uniform vec2 center;
    out vec3 p;
    out vec2 slope;
    out float height;
    vec3 component(vec2 point,vec2 k,float w,float a) {
      float psi=dot(point,k)+w*t;
      float s=sin(psi);
      return a*vec3(s+.19*(s*s-.5),k*cos(psi)*(1.+.38*s));
    }
    void main() {
      vec2 point=grid+center;
      vec3 total=vec3(0.);
${oceanWaves}
      total*=elements.w;
      vec2 uv=wakeUV(point);
      float crest=textureLod(wakeMap,uv,0.).r*bound(uv);
      height=total.x;
      slope=total.yz;
      p=vec3(point.x,total.x+crest*.79,point.y);
      gl_Position=VP*vec4(p,1.);
    }
  `;

  shaders.oceanFragment =
    shaders.atmosphere +
    shaders.lighting +
    wakeSampling +
    `
    uniform sampler2D mirrored,coast;
    uniform mat4 reflected;
    uniform float wakeStep;
    uniform vec4 hulls[6];
    uniform vec3 neon;
    uniform int hullCount;
    in vec3 p;
    in vec2 slope;
    in float height;
    out vec4 result;

    // At grazing angles a hard shoreline shadow can cut right across the
    // channel. Average the sun's footprint over the moving surface, with a
    // larger penumbra at dusk and a tighter one in full daylight.
    float waterLight(vec3 position,vec2 distort){
      vec3 q=(lightVP*vec4(position,1.)).xyz*.5+.5;
      float edge=max(abs(q.x-.5),abs(q.y-.5));
      if(edge>.497||q.z>1.||q.z<0.)return 1.;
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
      return mix(illumination,1.,smoothstep(.36,.497,edge));
    }

    void main() {
      vec2 x=p.xz;
      vec3 V=eye-p;
      float dist=length(V);
      V/=dist;
      vec2 flow=vec2(.014,-.011)*t+wind*(t*.0009);
      vec4 a=texture(noiseMap,x*.031+flow);
      vec4 b=texture(noiseMap,x.yx*.067-flow.yx*1.14+vec2(.0,.19));
      vec4 d=texture(noiseMap,x*.165-flow*1.47+(a.r-.5)*.045);
      vec4 small=texture(noiseMap,x.yx*.385+flow*2.24);
      vec2 drift=(vec2(b.r,d.r)-.5)*.39+(small.ba-.5)*.093;
      vec2 uv=wakeUV(x+drift);
      float fade=bound(uv);
      vec3 wake=texture(wakeMap,uv).rgb*fade;
      vec2 grad=vec2(0.);
      if(fade>0.){
        vec2 e=vec2(wakeStep,0.);
        grad=vec2(
          texture(wakeMap,uv+e).r-texture(wakeMap,uv-e).r,
          texture(wakeMap,uv+e.yx).r-texture(wakeMap,uv-e.yx).r
        )*(.395*wakeArea.z/wakeStep)*fade;
      }

      // Long wind waves, cat's paws, capillary ripples and the receding wake.
      float close=1.-smoothstep(15.,70.,dist);
      float rough=.197+.098*WAVE+.38*wake.b+.11*RAIN;
      vec2 fine=(a.ba-.5)+(b.ab-.5)*.71+(d.ba-.5)*.41+(small.ab-.5)*.26;
      vec2 ripple=fine*rough*(.69+.38*close);
      vec3 N=normalize(vec3(-slope.x-grad.x+ripple.x,1.,-slope.y-grad.y+ripple.y));
      float nv=max(dot(N,V),0.);
      float fresnel=.043+.905*pow(1.-nv,3.85);
      vec3 R=reflect(-V,N);
      vec4 rp=reflected*vec4(p.x,0.,p.z,1.);
      vec2 projected=rp.xy/max(.01,rp.w)*.5+.5;
      vec2 smear=N.xz*vec2(.115,.185)*(.35+.79*close);
      vec2 mirrorUV=projected+smear;
      vec3 reflection=texture(mirrored,clamp(mirrorUV,.002,.998)).rgb;
      float edge=max(abs(mirrorUV.x-.5),abs(mirrorUV.y-.5));
      reflection=mix(reflection,skyGradient(R),smoothstep(.477,.55,edge));
      vec3 shore=texture(coast,x/640.+.5+(a.r-.5)*.004).rgb;

      float lit=waterLight(p,d.ab-.5);
      float swell=height/max(.001,WAVE);
      float crest=smoothstep(-.82,.77,swell+N.x*.37+N.z*.47);
      float fleck=(a.r+b.r-.97)*.22;
      float forwardScatter=pow(max(0.,dot(-V,sun)),2.);
      float depth=sat(.023+crest*.53+fleck+shore.r*.35);
      vec3 sea=mix(deep,shallow,depth);
      sea+=vec3(.015,.154,.157)*pow(crest,2.)*(.76+forwardScatter)*(1.-NIGHT*.76);
      sea+=vec3(.028,.13,.115)*wake.b;
      sea*=mix(.69,1.,lit)*(1.-.26*shore.b);
      float occlusion=0.;
      for(int i=0;i<6;i++) {
        if(i>=hullCount) break;
        vec2 delta=x-hulls[i].xy;
        float along=dot(delta,hulls[i].zw);
        float side=dot(delta,vec2(-hulls[i].w,hulls[i].z));
        float distance2=side*side+.26*along*along;
        occlusion=max(occlusion,1.-smoothstep(.15,2.4,distance2));
      }
      vec3 col=mix(sea,reflection,clamp(fresnel,.035,.94));

      float glare=max(dot(R,sun),0.);
      float glints=.22*pow(glare,31.)+.88*pow(glare,247.)+3.75*pow(glare,1120.);
      col+=sunColor*glints*lit*(1.-.84*RAIN)*(1.-.8*SNOW)*(1.-.6*NIGHT)*(1.-smoothstep(.007,.021,FOG));
      col+=FLASH*.51;
      col*=1.-.54*occlusion;

      // Foam ramps have a ragged perimeter and a lace-like network of holes.
      float cells=.64*a.r+.47*b.r+.44*d.r+.26*small.r;
      float pores=abs(d.r-.5)+.46*abs(small.r-.5);
      float froth=wake.g*.875+shore.g*(.85+.28*sin(t*1.84+a.r*9.));
      float whiteCap=smoothstep(.48,.82,swell)*smoothstep(.43,.75,b.r)*WAVE;
      froth+=whiteCap*.91;
      float fizz=texture(noiseMap,x*.64+flow).r;
      float web=smoothstep(.38,.77,pores*1.8+abs(fizz-.45));
      float gaps=(cells-.87)*1.48+(fizz-.5)*.57+(small.r-.5)*.66;
      float bubbles=smoothstep(.24,1.09,froth+gaps+.23*web)*sat(froth*2.7+.05);
      float foam=sat(bubbles*.83+.16*wake.g+.12*whiteCap+.09*web*wake.b);
      vec3 whiteWater=mix(vec3(.48,.78,.85),vec3(.96,1.,1.),sat(.32+pores+.33*d.g));
      whiteWater*=(.8+.2*lit)*(.78+.18*d.r+.2*small.r)*(1.-occlusion*.28);
      whiteWater*=mix(vec3(1.),sunColor,.13*(1.-NIGHT));
      whiteWater*=mix(vec3(1.),vec3(.49,.69,.88),NIGHT);
      col=mix(col,whiteWater,foam);
      if(hullCount>0){
        vec2 d=x-hulls[0].xy;
        float z=dot(d,hulls[0].zw);
        col+=neon*(.26+.54*NIGHT)*exp(-1.28*dot(d,d)+.84*z*z)*(.71+.38*a.r);
      }
      result=vec4(haze(col,p),1.);
    }
  `;
})();
