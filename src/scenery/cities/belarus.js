(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, forms: { radial, orb, ring } } = k;
  const { both, trim, slate, brick, tile, ashlar, stucco, arch, face, ledge, hip,
    windowBay, spire, blooms } = k.shore;
  const { add, crest, block, portico, turret, dome, clocktower, ball, line, pennant,
    ink, clay, gold, copper } = k.quarters;

  // A rhombicuboctahedron has 18 square faces and 8 triangular corners.
  // Tessellate the square panels in their own plane for the illuminated facade.
  function diamond(m,scale,n) {
    const wide=1+Math.SQRT2;
    const point=(i,a,b,c)=>[a,b,c].map((_,j)=>scale*[a,b,c][(j+3-i)%3]);
    const colors=[0x31ecff,0xd18cff,0x5987ff,0x44f0ac,0xffbc48];
    function panel(a,b,c,d,hue) {
      const p=(u,v)=>a.map((x,j)=>x+(b[j]-x)*u/n+(d[j]-x)*v/n);
      m.quad(a,b,c,d,0x123959,M.glass);
      for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
        const f=(u,v)=>p(i+u,j+v).map(x=>x*1.004);
        const t=Math.abs(i+j-n+1);
        m.quad(f(.07,.07),f(.93,.07),f(.93,.93),f(.07,.93),colors[(t+hue)%5],M.light);
      }
      for(const [x,y] of [[a,b],[b,c],[c,d],[d,a]])line(m,x,y,scale*.039,ink);
    }
    for(let i=0;i<3;i++)for(const a of both) {
      const f=(b,c)=>point(i,a*wide,b,c);
      panel(f(-a,-1),f(a,-1),f(a,1),f(-a,1),i);
      for(const b of both) {
        const g=c=>point(i,a,b*wide,c);
        panel(f(b,-a*b),g(-a*b),g(a*b),f(b,a*b),i+2);
      }
    }
    for(const a of both)for(const b of both)for(const c of both) {
      const corners=[[wide*a,b,c],[a,wide*b,c],[a,b,wide*c]].map(v=>v.map(x=>x*scale));
      if(a*b*c<0)corners.reverse();
      m.tri(...corners,0xa9d9ff,M.metal);
    }
  }

  function library(m) {
    block(m,35,15,2,0x627287,0x263344,{pitch:0,h:3.37,bays:12});
    diamond(m.at(0,19.35,0,.49),4.97,10);
    for(let j=-4;j<=4;j++) {
      m.box(j*2.7,3.55,8.52,.23,7.11,.47,0x35d5ff,M.light);
      m.box(j*2.7,6.53,8.55,2.1,.37,.53,trim);
    }
    m.turn([[31.19,3.49,slate],[31.87,3.68,slate],[32.18,3.81,trim]],12,M.metal);
  }

  function stage(m) {
    for(let i=0;i<7;i++) {
      const f=m.at(0,0,-2.14+i*1.71);
      f.box(0,2.55-i*.35,0,33+1.01*i,5.13-i*.7,1.77,0xebd2a2,ashlar);
    }
    m.box(0,8.06,-6.43,29,9.78,4.52,0x274778,M.metal);
    for(let i=-6;i<=6;i++){
      const h=7.39-3.63*Math.abs(Math.sin(.86*i));
      m.box(i*2.12,5.2+h*.5,-4.04,.78,h,.42,i%2?0xffbe38:0x5bcfdb,M.light);
    }
    const p=(i,t)=>[20.34*Math.cos(i*Math.PI/28),1+19.27*Math.sin(i*Math.PI/28)+t*.13,-9+16*t];
    for(let i=0;i<28;i++) {
      m.quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),i%2?trim:0xc2dedf,M.fabric);
      line(m,p(i,0),p(i,1),.19,0x528594);
      for(const z of [0,.5,1])line(m,p(i,z),p(i+1,z),.38,trim);
    }
    for(const s of both) {
      line(m,[19.8*s,0,8],[6*s,22.17,3.52],.49,0x377296);
      for(let i=1;i<=6;i++)line(m,[6*s,22.17,3.52],p(s===1?i:28-i,1),.087,trim);
    }
  }

  function sophia(m) {
    const ivory=0xffecc9;
    block(m.at(0,0,-2),24.52,13,3,ivory,copper,{pitch:6.14,cut:.94,arcade:true});
    for(const s of both) {
      const a=m.at(9.54*s,0,4.07);
      for(const [y,w,h] of [[0,7.98,13.21],[13.2,6.67,6.3],[19.5,5.62,5.18]]) {
        const f=a.at(0,y,0);
        f.box(0,h*.5,0,w,h,w,ivory,stucco);
        f.box(0,h,0,w+.74,.46,w+.74,trim);
        radial(f,4,t=>{
          arch(t,0,.58,w/2+.03,w*.39,h-1.42,trim,ink,.23,.26);
          for(const j of both)ledge(t,j*w*.423,h*.5,w*.5,.53,h,.32,trim);
        });
      }
      spire(a,24.78,3.85,9.34,copper);
      ball(a,0,34.19,0,.42);
    }
    const door=m.at(0,0,5.02);
    portico(door,10,9.97,4);
    door.tri([-6,12.58,0],[6,12.58,0],[0,20.11,0],ivory,stucco);
    for(const s of both)line(door,[6*s,12.59,.05],[0,20.14,.05],.29,trim);
    ring(door,0,15.11,.085,1.29,.21,gold);
  }

  function watermill(m,q,world) {
    const wall=0xae4731;
    block(m.at(0,0,-2),34,13,3,wall,slate,{arcade:true,pilasters:true,mat:brick,bays:9,pitch:4.83,cut:.41});
    for(let i=-1;i<=1;i++) {
      const f=m.at(12*i,12.57,3.31);
      f.box(0,1.57,0,4.74,3.23,3.1,wall,brick);
      hip(f,0,3.14,0,5.31,3.6,2.92,.17,slate);
      arch(f,0,.12,1.57,1.76,2.52,trim,ink);
    }
    const wheel=world.move(m,t=>[0,6.98,7.17,0,0,t*.53]);
    for(const s of both) {
      ring(wheel,0,0,s*1.08,6.42,.36,0x522917,M.wood,0,TAU,32);
      for(let j=0;j<16;j++) {
        const a=j*TAU/16, x=6.37*Math.cos(a),y=6.37*Math.sin(a);
        line(wheel,[0,0,s*1.08],[x,y,s*1.08],.2,0x894122,M.wood);
        if(s>0)line(wheel,[x,y,-1.23],[x,y,1.23],.63,0xac693d,M.wood);
      }
    }
    m.rod([0,6.98,4.4],[0,6.98,9.37],1.29,.97,slate,M.metal,12,true);
    ball(m,0,6.98,9.43,.61);
  }

  function townHall(m) {
    block(m.at(0,0,-2.51),30.52,12.47,2,0xf5c777,clay,{arcade:true,bays:8,pilasters:true});
    const tower=m.at(0,0,3.35);
    clocktower(tower,8.31,24.42,0xffd891,copper,12.87);
    for(const s of both) {
      const a=m.at(s*11,0,5.01);
      portico(a,7.69,6.21,3);
      pennant(a.at(-1,11,0),4,0xd83436);
    }
    arch(tower,0,.12,4.28,3.41,6.14,trim,ink,.28,.26);
    for(let j=-3;j<=3;j++)ledge(tower,j,16.88,4.51,.13,1.07,.27,ink);
    ledge(tower,0,17.41,4.51,6.33,.16,.29,ink);
  }

  function palace(m,q) {
    const wall=0xffd07b;
    block(m.at(0,0,-1.2),24.27,13.47,3,wall,copper,{pilasters:true,bays:7});
    portico(m.at(0,0,5.51),14.11,11.31,6);
    dome(m.at(0,14.61,-1.87),6.02,4.84,copper);
    for(const s of both) {
      const t=m.at(15.34*s,0,-2.62);
      block(t,7.19,7.83,s===1?2:5,wall,copper,{pitch:0,pilasters:true});
      if(s>0)hip(t,0,8.94,0,7.82,8.27,3,2.1,copper);
      else {
        const f=t.at(0,20.87,0);
        radial(f,8,p=>line(p,[0,0,2.87],[0,4.7,2.87],.27,trim));
        f.turn([[4.51,3.8,trim],[4.92,3.8,trim]],12,ashlar);
        dome(f.at(0,4.87,0),3.7,3.32,copper);
      }
      blooms(m.at(s*14,0,6),q,2.16,0xfa5839);
    }
  }

  function beaver(m) {
    const bronze=0x875329, lapel=0x40655a, black=0x22242c;
    orb(m,0,3.13,0,2.34,2.91,lapel,M.metal);
    orb(m,0,5.96,.29,1.96,2.16,bronze,M.metal);
    orb(m,0,6.17,2.27,.52,.32,black,M.metal);
    for(const s of both) {
      ball(m,s*1.53,7.19,.25,.63,bronze);
      ball(m,s*.89,6.56,1.86,.27,black);
      ball(m,s*.71,5.69,1.84,.77,0xc3894e);
      m.box(s*.26,5.03,2.31,.44,.69,.19,trim);
      orb(m,s*1.27,.4,.6,.93,.41,bronze,M.metal,1.57);
      m.rod([s*1.92,3.72,.45],[s*1.34,2.68,1.94],.67,.43,bronze,M.metal);
      m.box(s*.61,4.34,2.17,1.14,.48,.56,clay,M.paint);
      ball(m,0,4.37,2.49,.33,gold);
    }
    m.turn([[7.51,2.38,black],[7.81,2.38,black],[7.89,1.56,clay],
      [8.44,1.59,clay],[8.46,1.59,black],[9.81,1.73,black]],14,M.metal);
  }

  function tower(m) {
    const f=m.at(-6,0,-1), red=0x9a3e27;
    f.turn([[0,7.17,slate],[1.76,7.17,red],[2.12,6.4,red],[15.81,6.4,red],
      [19.42,8.8,red],[24.49,8.8,red],[24.76,9.33,trim]],12,brick,false);
    radial(f,12,a=>{
      for(let j=0;j<3;j++)arch(a,0,3.17+j*4.25,6.38,1.11,2.93,trim,ink);
      arch(a,0,20.01,8.71,2.39,3.44,trim,ink);
    });
    f.turn([[24.73,9.77,copper],[30.71,.38,copper]],12,tile,false);
    pennant(f.at(0,30.4,0),4.3,gold);
    const plinth=m.at(8,0,4.52);
    plinth.turn([[0,4.03,slate],[.58,4.03,slate],[.91,3.33,slate],[2.27,3.33,slate]],12,ashlar);
    beaver(plinth.at(0,2.28,0));
  }

  function college(m,q) {
    const ochre=0xffd593;
    block(m.at(0,0,-1.64),34.11,13.2,3,ochre,clay,{pilasters:true,bays:11,pitch:6.43,cut:2.79});
    for(const s of both) {
      const t=m.at(s*14.77,0,3.57);
      block(t,7.29,9.28,4,ochre,clay,{arcade:true,pilasters:true,bays:2,pitch:6.41,cut:3.52});
      for(let i=0;i<2;i++) {
        const d=m.at((4.52+i*5.36)*s,12.41,3.27);
        d.box(0,1.39,0,2.96,2.82,3.3,ochre,stucco);
        hip(d,0,2.71,0,3.64,4,1.97,.34,clay);
        windowBay(d,0,1.39,1.71,1.36,1.64,trim,ink);
      }
      blooms(m.at(8*s,0,7.71),q,1.44,0xff483a);
    }
    arch(m,0,.24,5.42,4.57,6.36,trim,0x56391e,.32,.38);
  }

  function station(m) {
    const wall=0xe6ca96;
    block(m,38,12,2,wall,slate,{arcade:true,pilasters:true,h:4.67,bays:12});
    const f=m.at(0,0,1);
    block(f,14,13,3,wall,slate,{pitch:0,h:5.11,arcade:true,pilasters:true,bays:3});
    clocktower(f.at(0,15.87,0),7.65,11.32,wall,0x447880,14.71);
    for(let i=-1;i<=1;i++)arch(f,i*4.39,.81,6.92,3.12,10.45,trim,ink,.38,.27);
    for(const s of both) {
      const wing=m.at(s*13.47,0,7.64);
      wing.box(0,4.96,0,11.82,.38,4,0x377076,M.metal);
      for(let i=-2;i<=2;i++) {
        line(wing,[i*2.7,.1,1.67],[i*2.7,4.88,1.67],.13,copper);
        ball(wing,i*2.7,4.41,1.42,.21,0xffb345);
      }
    }
  }

  function castle(m) {
    const wall=0xf5c990;
    m.box(0,2.21,0,38.82,4.48,18.16,0x99795b,ashlar);
    const court=m.at(0,4.49,0);
    block(court.at(0,0,-2.97),31.74,11.31,3,wall,clay,{bays:9,pitch:5.31,pilasters:true});
    block(court.at(-12.72,0,2.3),9.38,11.61,4,0xffd89d,clay,{bays:2,pitch:6.47,cut:4.51});
    turret(court.at(13.71,0,4),5.18,13.16,wall,clay,9.51,stucco);
    for(let i=-2;i<=2;i++)arch(court,i*3.07+.24,.16,3.18,2.31,4.66,trim,ink,.35,.3);
    for(let i=0;i<10;i++)m.box(0,.224+i*.45,10.91-i*.29,8,.45,.36,trim,ashlar);
    pennant(court.at(-12.72,23.21,2.3),4.55,0xd73039);
  }

  function stageMark(m) {
    m.box(0,.51,0,8.71,1.02,2.93,0x24639a,M.paint);
    ring(m,0,2.01,0,3.98,.44,trim,M.metal,0,TAU/2);
    for(const s of both)line(m,[s*3.98,1,0],[s*3.98,2.03,0],.42,trim);
    for(let i=-2;i<=2;i++) {
      const h=3.88-.76*Math.abs(i);
      m.box(i,1+h*.5,0,.57,h,1.08,i%2?0x32ddf1:gold,M.light);
    }
  }

  function belfries(m) {
    for(const s of both) {
      const f=m.at(2.42*s,0,0);
      f.box(0,2.41,0,2.43,4.82,2.37,trim);
      arch(f,0,2.1,1.21,1.19,2.13,0xfbd284,ink,.17,.13,6);
      spire(f,4.82,1.67,3.48,copper);
    }
    ring(m,0,3.25,.04,1.36,.27,gold);
    m.box(0,.77,0,6.61,1.54,2.61,0xfad7a1);
  }

  function hallMark(m) {
    m.box(0,2.89,0,4.91,5.78,3.31,0xe7a74f,M.paint);
    hip(m,0,5.78,0,5.84,4.01,2.52,2.81,copper);
    k.shore.dial(m.at(0,3.31,1.67),1.81);
    ball(m,0,8.23,0,.43);
  }

  function riverboat(m) {
    m.turn([[.12,2.94,clay,0,0,.44],[1.88,4.44,clay,0,0,.44],
      [2.21,4.57,trim,0,0,.44]],12,M.paint);
    m.box(-.61,3.34,0,5.82,2.39,2.92,0xffcf6e,M.paint);
    for(let i=-2;i<=1;i++)face(m,i*1.31,3.51,1.48,.88,1.01,ink);
    m.box(-.51,4.57,0,6.43,.37,3.34,trim,M.metal);
    for(const x of [-2.46,.36]) {
      line(m,[x,4.67,0],[x-.58,7.41,0],.56,slate);
      ball(m,x-.58,7.41,0,.63,clay);
    }
  }

  function castleMark(m) {
    m.box(0,1.29,0,7.21,2.58,2.41,0xe6a24e,ashlar);
    m.box(-2.51,3.61,0,2.81,7.21,2.73,0xffd385,stucco);
    hip(m,-2.51,7.21,0,3.47,3.17,2.66,1.71,clay);
    turret(m.at(2.48,0,0),1.37,4.83,trim,clay,2.2);
    face(m,-2.51,5.29,1.39,.86,1.54,ink);
  }

  add("minsk", "city", "pulse", "shards", [0x43f3e5,0x294674,0x709448], [2.28,3.52,.88], [-18,52,84],
    "bandstand garden market", m=>diamond(m.at(0,3.86,0,.42),1.59,3), library, { density:.92 });
  add("vitebsk", "city", "arena", "shelf", [0x37b8e4,0x225d87,0x89ae54], [2.19,3.21,.86], [22,-44,-81],
    "gazebo mill garden", stageMark, stage, { density:.63, sky:.42, view:{distance:94} });
  add("polotsk", "park", "peak", "roots", [0xffc859,0x4a726a,0x82a54e], [2.11,3.89,.92], [-17,48,83],
    "grove fort gazebo", belfries, sophia, { density:.27, view:{distance:72} });
  add("orsha", "park", "timber", "basalt", [0xff803e,0x843923,0x849b4e], [2.3,3.18,.97], [19,-53,79],
    "market yard grove", crest("wheel",16,0xae4a24,0xf4bf8e), watermill, { density:.32 });
  add("mogilev", "city", "pillar", "shelf", [0xffd650,0x386458,0x70a143], [2.09,3.74,.84], [-20,45,-86],
    "bandstand fort garden", hallMark, townHall, { density:.87 });
  add("gomel", "park", "grove", "fan", [0xffb12c,0x3e7666,0x89ab47], [2.17,3.33,.79], [17,-49,82],
    "garden gazebo grove", crest("wheel",10,gold,copper), palace, { density:.36, sky:.61 });
  add("bobruisk", "city", "mesa", "basalt", [0xff9348,0xab4431,0x8caa5b], [2.25,3.48,1.08], [-21,-51,87],
    "fort yard mill", beaver, tower, { density:.51, view:{x:-2,angle:.12} });
  add("pinsk", "park", "sail", "roots", [0xfdea4d,0x953226,0x6f9345], [2.13,3.64,.81], [18,43,-78],
    "bandstand market gazebo", riverboat, college, { density:.43 });
  add("brest", "city", "dock", "shards", [0x47cdd5,0x316772,0x829e4f], [2.21,3.83,.96], [16,-50,-85],
    "market mill fort", crest("wheel",11,0x357577,gold), station, { density:.78, view:{distance:103} });
  add("grodno", "park", "pillar", "fang", [0xf29d38,0x9a3823,0x82a44d], [2.2,3.41,1.14], [-19,54,81],
    "grove garden fort", castleMark, castle, { density:.4, sky:.72 });
})();
