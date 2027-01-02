"use strict";

SeaRace.Reef = (() => {
  const { Program, Mesh } = SeaRace.device;
  const { Parcel, unpack } = SeaRace.seabed;

  const vertex = `
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 pigment;
    layout(location=3) in vec4 base;
    layout(location=4) in vec4 phase;
    uniform mat4 VP;
    uniform float t, moving, level;
    uniform vec2 stream;
    uniform int kind;
    uniform vec4 hull[6];
    out vec3 world, n, colour;
    out float height;
    mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    void main() {
      n=normal;
      colour=pigment;
      world=point;
      height=0.;
      if(kind!=0){
        vec3 local=point*base.w;
        float heading=phase.x;
        vec3 centre=base.xyz;
        float seed=phase.y;
        colour*=phase.z;
        if(kind==2) {
          // A school swims around a shared centre. The caudal fin bends
          // progressively more than the head, also when the clip seeks.
          float orbit=heading+moving*t*(.46+.085*sin(seed))+phase.w*.32;
          float width=.78+.21*cos(seed);
          centre.xz+=width*vec2(cos(orbit),sin(orbit));
          centre.y+=.10*sin(t*1.6+seed+phase.w)*moving;
          centre.y=min(level-.23,centre.y);
          heading=orbit+1.570796;
          float beat=sin(t*12.+point.x*20.+seed+phase.w*4.)*moving;
          local.z+=beat*base.w*.061*smoothstep(-.05,.27,-point.x);
          n.x+=beat*.22*smoothstep(.04,.23,-point.x);
          heading+=moving*.08*sin(t*3.+seed);
        }
        local.xz=turn(heading)*local.xz;
        n.xz=turn(heading)*n.xz;
        if(kind==1){
          // Flexible tips respond to current and the six recorded hulls.
          // Fixed roots and a short trailing impulse avoid stateful springs.
          float bend=clamp(point.y,0.,1.2);
          vec2 sway=.068*stream+vec2(.085*sin(1.7*t+seed),.062*cos(1.4*t+seed));
          for(int i=0;i<6;i++) {
            vec2 d=centre.xz-hull[i].xy, v=hull[i].zw;
            float speed=length(v);
            vec2 dir=v/max(.1,speed);
            float trail=clamp(-dot(dir,d),0.,7.);
            vec2 lateral=d+dir*trail;
            float thrust=smoothstep(.2,14.,speed)*exp(-.12*trail-.38*dot(lateral,lateral));
            sway+=thrust*(.23*dir+.19*lateral);
          }
          vec2 shift=clamp(sway,vec2(-.64),vec2(.64))*bend*base.w*moving;
          local.xz+=shift*bend;
          local.y-=.31*bend*length(shift);
          n.y-=dot(n.xz,shift);
        }
        height=max(0.,local.y);
        world=centre+local;
      }
      gl_Position=VP*vec4(world,1.);
    }
  `;

  const fragment = `
    in vec3 world, n, colour;
    in float height;
    uniform vec3 eye, sun, daylight, water, tile;
    uniform float level, reach, caustics, t, moving;
    uniform int kind;
    uniform sampler2D grain, ripple, contact;
    out vec4 result;
    void main(){
      if(world.y>level-.105)discard;
      vec3 view=eye-world;
      float radius=length(view);
      if(kind!=0&&radius<.22)discard;
      view/=max(.01,radius);
      vec3 N=normalize(n);
      if(dot(N,view)<0.)N=-N;
      vec2 uv=world.xz;
      vec3 pigment=colour;
      float relief=1.;
      if(kind==0) {
        vec2 rough=texture(grain,uv*.062).rg;
        float rippleLine=dot(uv,vec2(4.,9.2))+rough.x*3.1+sin(uv.x*1.7+uv.y);
        float mask=1.-smoothstep(5.,14.,radius);
        float sand=texture(grain,uv*1.7).r;
        relief+=mask*(.10*sin(rippleLine)+.38*(sand-.5))+.16*(rough.y-.5);
        relief*=1.-texture(contact,(uv-tile.xy)*tile.z).r;
        N=normalize(N+mask*.135*cos(rippleLine)*vec3(.39,0.,.92));
      }else if(kind==3){
        float mottling=texture(grain,(uv+world.y*.31)*.42).b;
        relief=(.73+.46*mottling)*(.73+.27*smoothstep(0.,.34,height));
      }
      vec3 light=normalize(vec3(.71*sun.x,max(.62,sun.y),.71*sun.z));
      float diffuse=max(0.,dot(N,light));
      float rim=pow(1.-clamp(dot(view,N),0.,1.),3.);
      float stripe=texture(ripple,world.xz*.17+light.xz*world.y*.076+t*moving*vec2(.013,-.009)).a;
      float d=max(.05,level-world.y);
      float focus=caustics*exp(-.041*d)*(1.-smoothstep(.0,.32,stripe));
      vec3 lamp=vec3(.51,.68,.75)*max(.32,1.-radius*.09);
      lamp+=vec3(.36,.44,.47)*smoothstep(8.,34.,d)*(1.-smoothstep(3.,10.,radius));
      vec3 sunTint=daylight*(.24+.44*diffuse+focus*focus*.71);
      vec3 lit=pigment*relief*(lamp+sunTint+vec3(.03,.07,.07));
      if(kind==2)lit+=vec3(.16,.27,.25)*rim;
      else if(kind==1)lit+=vec3(.06,.12,.02)*max(.0,-dot(N,light));
      lit=mix(lit,water,smoothstep(reach*.56,reach,radius));
      result=vec4(lit,1.);
    }
  `;

  class Group {
    constructor(gl, name, simple) {
      this.kind = name === "kelp" || name === "eelgrass" ? 1 :
        name === "butterfly" || name === "perch" ? 2 : 3;
      this.mesh = new Mesh(gl, unpack(name, simple), [3,3,3]);
      this.buffer = gl.createBuffer();
      gl.bindVertexArray(this.mesh.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      for (let i = 3; i <= 4; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i-3)*16);
        gl.vertexAttribDivisor(i, 1);
      }
      gl.bindVertexArray(null);
    }
    load(rows) {
      const { gl } = this.mesh;
      this.count = rows.length/8;
      if (!this.count) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows), gl.DYNAMIC_DRAW);
    }
    draw(p) {
      if (!this.count) return;
      const { gl, vao, count, indexType } = this.mesh;
      p.int("kind", this.kind);
      gl.bindVertexArray(vao);
      SeaRace.device.meter?.draw(gl, gl.TRIANGLES, count * this.count);
      gl.drawElementsInstanced(gl.TRIANGLES, count, indexType, 0, this.count);
    }
    dispose() {
      this.mesh.gl.deleteBuffer(this.buffer);
      this.mesh.dispose();
    }
  }

  return class Reef {
    constructor(gl, simple) {
      this.program = new Program(gl, "seabed", vertex, fragment);
      this.parcel = new Parcel(simple);
      this.ground = new Mesh(gl, this.parcel, [3,3,3], true);
      this.contact = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + 26);
      gl.bindTexture(gl.TEXTURE_2D, this.contact);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, this.parcel.width, this.parcel.width);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.groups = new Map();
      this.boats = new Float32Array(24);
    }
    dispose() {
      this.program.gl.deleteTexture(this.contact);
      for (const group of this.groups.values()) group.dispose();
      this.ground.dispose();
      this.program.dispose();
    }
    prepare(frame, camera) {
      const { parcel, program } = this, { gl } = program;
      if (parcel.update(frame, camera.eye)) {
        this.ground.update(parcel.vertices, parcel.vertices.length/9);
        gl.activeTexture(gl.TEXTURE0 + 26);
        gl.bindTexture(gl.TEXTURE_2D, this.contact);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, parcel.width, parcel.width, gl.RED, gl.UNSIGNED_BYTE, parcel.occlusion);
        for (const [key, rows] of parcel.layers) {
          if (!this.groups.has(key)) this.groups.set(key, new Group(gl, key, parcel.simple));
          this.groups.get(key).load(rows);
        }
      }
    }
    draw(frame, camera, vp) {
      const { parcel, program, boats } = this, { gl } = program;
      const p = program.use(), sky = frame.weather;
      p.matrix("VP", vp);
      p.vec3("eye", camera.eye);
      p.vec3("sun", sky.sun);
      p.vec3("daylight", sky.palette[3]);
      p.vec3("water", sky.palette[4]);
      p.int("grain", 0);
      p.int("ripple", 16);
      p.int("contact", 26);
      p.vec3("tile", [parcel.x, parcel.z, 1/(2*parcel.rim)]);
      p.float("caustics", SeaRace.pacing.lightLevel(frame.lightSettings?.caustics, !parcel.simple, 1));
      p.float("level", camera.eye[1]-camera.waterGap);
      p.float("reach", parcel.rim-2);
      p.float("t", frame.t);
      p.float("moving", frame.reduceMotion ? 0 : 1);
      p.vec2("stream", camera.currentX, camera.currentZ);
      boats.fill(0);
      for (let i = 0; i < Math.min(frame.racers.length, 6); i++) {
        const b = frame.racers[i], j = i*4;
        if (b.finishTime != null || b.jump > .4) continue;
        boats[j] = b.x;
        boats[j+1] = b.z;
        boats[j+2] = b.vx ?? Math.sin(b.yaw)*b.speed;
        boats[j+3] = b.vz ?? Math.cos(b.yaw)*b.speed;
      }
      gl.uniform4fv(p.location("hull[0]"), boats);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      p.int("kind", 0);
      this.ground.draw();
      for (const group of this.groups.values()) group.draw(p);
    }
  };
})();
