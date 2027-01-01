(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, forms: { radial, orb, ring } } = k;
  const { brick, rubble, tile, slate, ashlar, trim, both, hip, face, ledge, arch, windowBay, flag, pick, coat, adult } = k.shore;
  const { add, crest, block, portico, turret, clocktower, ball, line, pennant, copper, gold, clay, ink } = k.quarters;

  function oldTown(m) {
    const limestone=0xb9ac91;
    block(m.at(-3.5,0,-6.47),19.6,8.94,3,0xf5ebca,clay,{h:4.71,pitch:8.81,cut:.22});
    clocktower(m.at(9.26,0,-5.61),6.12,23.41,0xe8c99a,copper,11.31);
    for(const s of both) {
      const wall=m.at(13*s,0,2.4,s*.24);
      wall.box(0,4.6,0,11.3,9.2,3.8,limestone,rubble);
      for(let j=-3;j<=3;j++)wall.box(j*1.65,10,0,.81,1.66,3.69,limestone,rubble);
      for(let j=-1;j<=1;j++)arch(wall,j*2.99,1.8,1.93,1.36,3.86,trim,ink);
      const f=m.at(7.23*s,0,4.81);
      turret(f,4.77,14.7,limestone,clay,9.38);
      radial(f,12,a=>a.box(0,13.33,4.69,.75,.93,.91,0x928571,ashlar));
      for(let i=0;i<4;i++)f.rod([0,15+i*1.84,0],[0,15.18+i*1.84,0],
        6.16-i*1.19,6.12-i*1.19,0xc65832,tile,16);
    }
    m.box(0,4.71,2.32,7.88,9.42,3.42,limestone,rubble);
    arch(m,0,.08,4.07,5.46,7.56,trim,0x553320,.31,.34,12);
    flag(m.at(0,9.4,2.46),5.41,4.36,[0x0072ce,0x12171e,0xffffff]);
  }

  function resort(m,q) {
    const white=0xfffaeb, ocean=0x237e9b;
    block(m.at(-6,0,-1),24.5,11,3,white,ocean,{h:3.71,pitch:0,bays:7});
    const bow=m.at(6.6,0,-1.07);
    for(let i=0;i<4;i++){
      const y=i*3.97;
      bow.turn([[y,8.12,white],[y+.66,8.12,white],[y+.71,6.56,ocean],[y+3.68,6.56,ocean],
        [y+3.72,8.14,white],[y+3.97,8.14,white]],32,M.paint);
      radial(bow,25,f=>{
        line(f,[0,y+.61,6.57],[0,y+3.71,6.57],.116,white);
        line(f,[0,y+.42,7.86],[0,y+1.69,7.86],.061,slate);
      });
      bow.rod([0,y+1.51,0],[0,y+1.63,0],7.96,7.96,white,M.paint,32);
    }
    bow.box(0,16.91,0,6.92,2.4,6.3,white);
    pennant(bow.at(0,18,0),6.82,ocean);
    for(let j=0;j<4;j++) {
      const f=m.at(-15+j*6.4,0,7.3);
      line(f,[0,0,0],[0,3.35,0],.089,slate);
      radial(f,10,(a,i)=>a.tri([0,3.44,0],[0,2.69,2.51],[1.475,2.69,2.03],i%2?white:0xff6a37,M.fabric));
      adult(f.at(.71,0,.35),1.71,pick(q,coat));
    }
  }

  function station(m,q,world) {
    const wall=0xecc78d;
    block(m.at(0,0,-4),36,10,2,wall,0x45504e,{mat:M.wood,bays:11,h:3.7});
    block(m.at(-6,0,-3.77),10.18,11.46,3,0xebe2c6,slate,{mat:M.wood,pitch:5.74,cut:.1});
    for(let j=-6;j<=6;j++) {
      const p=m.at(j*3,0,4.05);
      p.box(0,2.57,0,.32,5.17,.32,0x487365,M.wood);
      for(const s of both)line(p,[0,3.42,0],[s*1.4,5.19,0],.143,0x487365,M.wood);
      if(j%2)adult(p.at(.59,0,-.8),1.75,pick(q,coat));
    }
    hip(m,0,5.11,2.68,39,6.85,1.19,.25,0x516358,M.metal);
    for(const s of both)m.box(0,.15,7.71+s*.9,39,.32,.13,ink,M.metal);
    const engine=world.move(m,t=>[11.41*Math.sin(t*.23),.32,7.71,0]);
    engine.box(-3,2.13,0,3.51,3.51,2.75,0x234a40,M.metal);
    engine.box(-3,2.97,0,2.63,1.12,2.78,0xc2ecf6,M.glass);
    engine.box(-3,4,0,4.18,.27,3.28,ink,M.metal);
    engine.rod([-1.81,2.31,0],[4.51,2.31,0],1.25,1.25,ink,M.metal,14,true);
    engine.box(0,.98,0,10.05,.44,2.98,clay,M.paint);
    engine.rod([3,3.31,0],[3,4.84,0],.44,.68,ink,M.metal,10,true);
    for(const s of both)for(let i=-2;i<=2;i++)
      engine.rod([i*1.94,.76,s*.78],[i*1.94,.76,s*1.49],.77,.77,0x343338,M.metal,12,true);
    ball(engine,4.53,2.33,0,.36);
  }

  function bishop(m) {
    const sand=0xcabda4;
    block(m.at(0,0,-2.36),28.3,15.2,3,sand,clay,{mat:ashlar,h:5.43,pitch:7.87,cut:1.04});
    for(const s of both){
      const f=m.at(12.4*s,0,3.93),h=s<0?23.21:18.47;
      f.box(0,h*.5,0,8.61,h,8.61,sand,rubble);
      for(let i=-1;i<=1;i++)arch(f,i*2.12,h-5.31,4.33,1.12,3,trim,ink);
      hip(f,0,h,0,9.36,9.36,8.39,4.37,clay);
      pennant(f.at(0,h+8.31,0),3.7,0x317abb);
      for(let i=0;i<3;i++)face(f,0,4+i*4.21,4.33,.81,1.68,ink);
    }
    m.box(0,4.76,6.17,7.94,9.52,4.33,sand,ashlar);
    arch(m,0,.17,8.37,5.18,7.23,trim,0x5c3923,.45,.37);
    for(let j=-2;j<=2;j++)m.box(1.71*j,10.3,6.2,.92,1.76,4.31,sand,ashlar);
  }

  function lighthouse(m,q,world) {
    const brickRed=0xc33220;
    m.turn([[-.21,6.21,slate],[1.1,6.21,slate],[1.5,5.32,brickRed],[26.8,3.38,brickRed],
      [27.07,3.92,ink],[27.49,4.01,ink],[28.51,5.14,ink],[28.84,5.14,ink]],24,brick);
    for(let i=0;i<6;i++) {
      const f=m.at(0,0,0,.31*i-.81);
      const y=2.3+i*3.92, radius=5.32-(y-1.5)*1.94/25.3;
      arch(f,0,y,radius+.013,1.01,2.03,trim,ink);
    }
    m.turn([[28.85,2.86,trim],[30.13,2.86,trim],[30.16,2.52,0xc0e2e7],[33.73,2.52,0xc0e2e7],
      [33.78,3.17,ink],[34.36,3.17,ink],[36.61,.71,ink]],16,M.metal);
    radial(m,16,f=>{
      line(f,[0,28.76,4.83],[0,30.18,4.83],.062,ink);
      line(f,[0,30.12,4.83],[1.85,30.12,4.46],.093,ink);
      line(f,[0,30,2.55],[0,34,2.55],.091,ink);
    });
    const lamp=world.move(m,t=>[0,31.82,0,t*1.17]);
    lamp.rod([0,0,2.36],[0,0,2.84],1.26,1.37,0xffe083,M.light,16,true);
    ball(m,0,36.64,0,.39,gold);
    block(m.at(-10.03,0,1.93),8.35,7.21,1,trim,slate,{h:4.23});
  }
  function hall(m) {
    const pink=0xf5b19d;
    block(m.at(0,0,-1.6),35,13.7,3,pink,clay,{arcade:true,pilasters:true,bays:11,pitch:5.9});
    const f=m.at(0,0,-.21);
    clocktower(f,6.09,21.69,pink,0x516967,9.28);
    portico(m.at(0,0,5.27),12.07,11.59,4);
    for(const s of both)for(let j=1;j<=4;j++){
      const x=s*(2.62+j*3.02);
      m.box(x,14.31,4.23,1.52,1.91,1.42,pink);
      windowBay(m,x,14.34,4.96,.79,1.01,trim,ink);
      hip(m,x,15.29,4.23,2,2.16,.93,.16,clay);
    }
  }

  function suspension(m,q) {
    for(const side of both) {
      const f=m.at(15.7*side,0,0);
      turret(f.at(-2.6*side,0,-5.63),4.61,side>0?16:11.2,0xa47b66,clay,0);
      for(const z of both) f.box(0,7,2*z,.86,14,.91,0xbc4d35,M.metal);
      f.box(0,13.24,0,.76,.83,4.27,0xae4322,M.metal);
      f.box(0,2,0,5.67,4.23,5.71,0x8e8072,rubble);
    }
    for(let i=-16;i<16;i++) {
      const x=i*.98;
      m.box(x+.49,4.22,0,.95,.27,4.39,0x91633f,M.wood);
      for(const z of both) {
        const a=[x,7.06+i*i*.0266,z*2.12],b=[x+.98,7.06+(i+1)**2*.0266,z*2.12];
        line(m,a,b,.141,slate);
        line(m,a,[x,4.22,z*2.12],.052,ink);
        line(m,[x,5.58,z*2.12],[x+.98,5.58,z*2.12],.083,clay);
      }
      if(i%5===1)adult(m.at(x,4.36,q(-1.32,1.31),1.5),1.71,pick(q,coat));
    }
  }

  function sails(m) {
    for(let i=-1; i<=1; i++){
      const pole=m.at(i*11,0,0,i*.22),h=i===0?19:14.5;
      for(const s of both) {
        line(pole,[4.27*s,0,-4],[4.27*s,h*.32,-4],.16,slate);
        line(pole,[4.27*s,0,4],[4.27*s,h*.32,4],.16,slate);
      }
      line(pole,[0,0,0],[0,h,0],.22,slate);
      const point=(x,z)=>[x*5.36,h*(.276+.7*(1-Math.max(Math.abs(x),Math.abs(z)))**1.61),z*5.13];
      for(let a=-7;a<7;a++)for(let b=-7;b<7;b++)
        pole.quad(point(a/7,b/7),point(a/7,(b+1)/7),point((a+1)/7,(b+1)/7),point((a+1)/7,b/7),
          a===-7||b===6?0x2a88a1:trim,M.fabric);
      pole.box(0,.63,0,9.41,1.26,8.73,0x806344,M.wood);
    }
  }

  function aurochs(m) {
    const hide=0x704734;
    for(let i=-2;i<=2;i++) {
      const h=7+(i+2)%3*2.4;
      m.box(i*6.89,h*.5,-6,6.94,h,5.92,0xb5a180,rubble);
      for(let j=-1;j<=1;j++)m.box(i*6.89+j*2.4,h+.74,-6,1.41,1.56,5.92,0x9b8064,rubble);
    }
    turret(m.at(-13,0,-4),4.44,17.4,0xa0886b,copper,0);
    const a=m.at(3,0,4.74,.23);
    a.box(0,1.22,0,19.65,2.51,7.68,0x6a726e,ashlar);
    orb(a,-.42,8.8,0,6.81,3.11,hide,M.metal,.37,16);
    orb(a,3.42,9.84,0,3.13,3.53,0x593a30,M.metal,.83);
    orb(a,6.54,8.71,0,2.89,2.14,hide,M.metal,.66);
    orb(a,8.59,7.8,0,1.29,1.09,ink,M.metal,.91);
    for(const z of both){
      for(const x of [-4.26,3.75]){
        a.rod([x,7,z*1.24],[x-.58,4.4,z*1.49],1.09,.57,hide,M.metal,8);
        a.rod([x-.58,4.4,z*1.49],[x+.07,2.43,z*1.69],.54,.46,hide,M.metal,8);
      }
      a.rod([6.7,10,z*1.18],[6.41,10.24,z*3.56],.68,.47,gold,M.metal,8);
      a.rod([6.41,10.24,z*3.56],[7.81,12.61,z*4.14],.48,.055,gold,M.metal,8);
    }
  }

  function hermann(m) {
    const limestone=0xd6c6a9;
    block(m.at(4,0,-3),26.21,12.38,3,limestone,clay,{pitch:5.83,h:4,mat:rubble});
    const t=m.at(-8.6,0,.21);
    t.box(0,14.5,0,12.8,29,12.8,0xe2d6c1,rubble);
    for(const y of [2.28,11.67,24.28,28.81]) t.box(0,y,0,13.54,.37,13.54,0x8d7e69,ashlar);
    radial(t,4,f=>{
      for(let j=-1;j<=1;j++){
        arch(f,j*3.56,25.32,6.44,1.34,2.71,trim,ink);
        for(let i=0;i<3;i++)face(f,j*3.52,5.8+i*6.41,6.45,.62,1.63,ink);
      }
    });
    hip(t,0,29,0,14.51,14.51,9.08,4.03,clay);
    flag(t.at(0,38.04,0),5.48,5,[0x0072ce,0x080c14,0xffffff]);
    m.box(5,3.24,5.5,24.31,6.48,4.48,limestone,ashlar);
    arch(m,10,.21,7.79,4.51,5.41,trim,ink,.28,.37);
  }

  function horns(m) {
    m.turn([[0,1.97,slate],[.41,1.97,slate],[1.6,1.22,0x684636]],12,M.metal);
    orb(m,0,3.43,0,2.07,2.43,0x684636,M.metal,.77);
    for (const s of both) {
      m.rod([s,4.57,0],[s*3.6,5.1,0],.75,.48,gold,M.metal);
      m.rod([s*3.6,5.1,0],[s*3.83,7.43,0],.5,.07,gold,M.metal);
      ball(m,.84*s,3.61,1.34,.31,trim);
    }
    ball(m,0,2,1.13,1.16,ink);
  }

  function lighthouseMark(m) {
    m.turn([[0,2.19,clay],[5.41,1.26,clay],[5.78,1.91,ink],[6.17,1.91,ink],
      [6.18,1.04,trim],[7.43,1.04,trim],[7.51,1.51,ink],[8.46,.17,ink]],12,M.paint);
    for(const s of both)
      m.tri([s*1,6.82,0],[s*4.29,5.82,.17],[s*4.29,7.82,.17],gold,M.light);
  }

  function bridgeMark(m) {
    m.box(0,2.71,0,8.17,.72,2.37,clay,M.wood);
    for(const s of both)m.box(3.38*s,3.71,0,1.14,7.42,1.76,0xd78b53,rubble);
    const p=x=>[x,4.17+.265*x*x,1.14];
    for(let i=-3;i<=3;i++) {
      line(m,[i,3,1.14],p(i),.124,gold);
      if(i<3)line(m,p(i),p(i+1),.23,clay);
    }
  }

  function hermannMark(m) {
    m.box(0,2.53,0,5.54,5.06,4.88,0xe5cc9d,rubble);
    for(let i=-1;i<=1;i++)face(m,i*1.49,3.17,2.45,.64,1.72,ink);
    hip(m,0,5.06,0,6.32,5.61,2.46,2.04,clay);
    flag(m.at(0,7.5,0),2.59,3.71,[0x0072ce,0x080c14,trim]);
  }

  add("tallinn", "city", "peak", "basalt", [0x53c7ef,0xad462d,0x809342], [2.14,3.63,.93], [18,-47,84],
    "fort market beacon", crest("crown",2,0xd4bf91,clay), oldTown, { density:.92, view:{distance:99} });
  add("parnu", "beach", "arena", "shelf", [0x2fadc7,0x345f89,0x97b965], [2.31,3.08,.7], [-22,54,81],
    "bandstand gazebo garden", crest("wave",2,0xffbe38,0x258dbb), resort, { density:.32, sky:.64 });
  add("haapsalu", "park", "timber", "roots", [0xffc33b,0x377070,0x88aa52], [2.2,3.22,.75], [17,43,-78],
    "market fort gazebo", crest("wheel",12,0x275144,0xffcb70), station, { at:.18, density:.43 });
  add("kuressaare", "port", "pillar", "shards", [0xe46b36,0x9e462b,0x7d994d], [2.22,3.47,.85], [-19,-51,87],
    "grove beacon mill bandstand garden", crest("crown",3,0xc4a687,clay), bishop,
    { view:{distance:66}, port:["pine","pine",[["sail",8],["lodge",-30],["mill",46],["wharf",-61],["lighthouse",89]]] });
  add("paldiski", "port", "dock", "fang", [0xffbf45,0xb73822,0x8e9f64], [2.08,3.91,1.15], [21,-46,79],
    "yard mill grove market gazebo", lighthouseMark, lighthouse,
    { port:["industrial","harbor",[["trawler",-9],["wharf",26],["cargo",-47],["terminal",71],["sail",-82]]] });
  add("tartu", "city", "pillar", "shelf", [0xfc8b6a,0x3c7c75,0x769744], [2.01,3.72,.84], [-18,52,-83],
    "garden bandstand market", crest("wheel",6,copper,gold), hall, { density:.9, sky:.64 });
  add("viljandi", "park", "timber", "roots", [0xeb6037,0x773c2a,0x719643], [2.26,3.03,1.23], [20,48,-82],
    "fort grove gazebo", bridgeMark, suspension, { density:.31, at:.143 });
  add("voru", "beach", "sail", "shards", [0x3cb9de,0x317691,0x80a76d], [2.12,3.44,.82], [-16,-49,86],
    "grove market mill", crest("sail",2,0x16849e,0x6edef8), sails, { density:.17, sky:.59 });
  add("rakvere", "park", "mesa", "basalt", [0xffad29,0x7a4737,0x91aa52], [2.34,3.19,1.16], [19,-54,-78],
    "mill fort grove", horns, aurochs, { density:.44, view:{distance:88} });
  add("narva", "city", "peak", "basalt", [0xffcf70,0xa63829,0x77905a], [2.17,3.82,1.04], [-21,48,85],
    "yard garden fort", hermannMark, hermann, { density:.5, view:{distance:109} });
})();
