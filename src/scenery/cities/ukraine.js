(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, forms: { radial, orb, ring } } = k;
  const { both, trim, slate, stucco, ashlar, arch, face, ledge, hip, flag, blooms } = k.shore;
  const { add, crest, block, portico, turret, dome, towerGlass, ball, line, gold, clay, copper, ink } = k.quarters;
  const sun = 0xffd433, blue = 0x156bbd;

  function cathedral(m) {
    const green = 0x2a8676, ivory = 0xfff0cc;
    block(m.at(0,0,-1), 26, 13, 2, ivory, green, { arcade:true, pilasters:true, bays:7 });
    for (const s of both) {
      block(m.at(s*14.31,0,1.56), 6.32, 11.6, 2, ivory, green, { bays:2, arcade:true });
      arch(m, s*14.3, .18, 7.4, 3.38, 6.77, trim, 0x574133, .45, .29);
    }
    function drum(f,r,base,h,c) {
      f.turn([[base,1.08*r,ivory],[base+.61,r,ivory],[base+h-.48,r,ivory],
        [base+h-.43,1.15*r,trim],[base+h,1.17*r,trim]], 12, stucco, false);
      radial(f, 6, a => arch(a,0,base+1,r+.018,r*.39,h-1.76,trim,ink));
      dome(f.at(0,base+h,0),1.34*r,2.14*r,c,true);
    }
    drum(m,4.52,10,9.61,gold);
    for (const s of both) {
      drum(m.at(8.34*s,0,-4),2.7,9,7.65,green);
      drum(m.at(14.31*s,0,1.88),2.28,10,5.91,gold);
      drum(m.at(5.11*s,0,4.13),1.81,10,5.32,gold);
    }
    const door=m.at(0,0,6.34);
    block(door,7.87,4,2,ivory,green,{pitch:2.33});
    arch(door,0,.33,2.43,4.19,7.13,gold,0x542a1b,.27,.25);
    for (const s of both) ledge(door,s*1.03,2.13,2.48,1.74,3.54,.18,0x884a23,M.wood);
    flag(m.at(16.42,0,8.52),9.2,5.1,[blue,sun]);
  }

  function blueHouse(m) {
    const azure=0x488dc1, lagoon=0x244468;
    block(m,29,12,3,azure,lagoon,{bays:8,pilasters:true,arcade:true});
    for (const s of both) {
      const t=m.at(12.55*s,0,4.38);
      turret(t,4.18,15.72,azure,lagoon,10.03,stucco);
      radial(t,8,f=>{
        arch(f,0,10.61,4.17,1.52,3.47,trim,ink);
        f.box(0,9.89,4.08,3.52,.38,.76,trim);
      });
      const g=m.at(5.46*s,0,6.12);
      g.tri([-3.45,12.76,0],[3.45,12.76,0],[0,19.01,0],azure,stucco);
      for(const j of both) {
        line(g,[j*3.47,12.83,.08],[0,19.15,.08],.23,trim);
        g.quad([j*3.45,12.76,0],[0,19,0],[0,19,-6],[j*3.45,12.76,-6],lagoon,M.metal);
      }
      arch(g,0,13,.1,1.63,3.17,trim,ink);
    }
    m.box(0,5.45,7.51,8,.56,3.77,trim);
    for(let i=-2;i<=2;i++) m.box(i*1.86,6.14,9.12,.22,1.28,.22,trim);
    m.box(0,6.76,9.12,8,.16,.28,trim);
  }

  function railBridge(m,q,world) {
    const steel=0x39607a;
    for(const s of both) {
      const a=m.at(s*16,0,0);
      a.turn([[0,4.09,slate],[1.3,4,slate],[1.83,3.27,trim],[8,2.66,trim],[8.65,3.63,trim]],8,ashlar,false);
      for(const z of both) {
        const f=a.at(0,0,z*2.88);
        f.box(0,11.31,0,1.59,14.73,1.55,steel,M.metal);
        f.box(0,18.64,0,1.71,.31,1.73,gold,M.light);
      }
    }
    for(const y of [8.52,16.26]) m.box(0,y,0,41,.93,6.2,slate,ashlar);
    for(const s of both) {
      const f=m.at(0,0,s*2.97);
      for(let j=0;j<10;j++) {
        const x=-20+4*j;
        line(f,[x,8.55,0],[x,16.34,0],.26,steel);
        line(f,[x,j%2?8.62:16.2,0],[x+4,j%2?16.2:8.62,0],.19,steel);
        line(f,[x,17.74,0],[x,16.73,0],.07,trim);
      }
      line(f,[20,8.55,0],[20,16.34,0],.26,steel);
      line(f,[-20,17.74,0],[20,17.74,0],.09,trim);
    }
    const train=world.move(m,t=>[8.91*Math.sin(t*.38),9.43,0]);
    for(let i=-1;i<=1;i++) {
      const f=train.at(i*7.23,0,0);
      f.box(0,1.63,0,7.08,3.28,3.46,blue,M.paint);
      f.box(0,.62,0,7.12,.39,3.54,sun,M.paint);
      f.box(0,3.34,0,7.13,.37,3.54,trim,M.metal);
      for(let j=-1;j<=1;j++)face(f,j*2.27,2.18,1.749,1.87,1.24,0xffcb74,M.light);
    }
  }

  function towers(m) {
    for(const s of both) {
      const f=m.at(s*9.51,0,-1,s*.14);
      const h=towerGlass(f,11.8,11,13,0x3884a0,0xcedace);
      for(const end of both) {
        f.box(end*5.49,h*.51,0,.96,h*1.02,12,trim,ashlar);
        f.box(end*5.47,h+1.06,0,.22,2.15,10.51,gold,M.metal);
      }
    }
    const a=m.at(0,0,6.1);
    a.turn([[0,6.14,slate],[1,6.14,slate],[1.71,4.03,copper],[2.12,3.51,copper]],16,ashlar);
    orb(a,0,5.82,0,4.32,4.32,0xc0dce4,M.metal,1,18);
    radial(a,8,f=>ring(f,0,5.82,0,4.33,.092,gold));
  }

  function dam(m) {
    const concrete=0xa3937d;
    for(let i=-5;i<=5;i++) {
      const f=m.at(i*3.34,0,2-.22*i*i,i*.121);
      f.box(0,7.61,0,3.66,15.22,5.55,concrete,ashlar);
      f.box(0,14.58,0,3.72,.23,6.3,0xffb042,M.light);
      f.box(0,10.94,0,3.78,.74,6.39,trim,ashlar);
      f.box(1.61,5.42,3.02,.58,10.76,1.42,trim,ashlar);
      arch(f,0,11.41,2.81,1.9,2.56,trim,ink);
      f.quad([-1.45,.21,5.93],[1.45,.21,5.93],[1.32,9.53,2.81],[-1.32,9.53,2.81],0x41c7ec,M.falls);
      for(let j=-1;j<=1;j++)
        orb(f,j,.57,5.81,.94,.64,0xc6f4ff,M.spray);
      if(!(i%2)){
        line(f,[0,15,2],[0,18.6,2],.1,slate);
        ball(f,0,18.61,2,.49,0xffbd62);
      }
    }
    block(m.at(-9,0,-6),19,6,5,0xa4482a,slate,{h:3.98,pitch:0,bays:7});
  }

  function offices(m) {
    const concrete=0xd4cebc, pane=0x406173;
    for(const s of both) {
      for(let i=0;i<3;i++) {
        const f=m.at(s*(4.56+6.05*i),0,3.31*i-5.22);
        const h=towerGlass(f,6.02,9.51,11-i*3,pane,concrete);
        f.box(2.42*s,h*.5,4.64,.73,h,1.26,concrete,ashlar);
        if(i===0) {
          line(f,[0,h,1],[0,h+7,1],.13,slate);
          f.box(0,h+6.22,1,.28,1.73,.28,0xee5835,M.light);
        }
      }
      const pier=m.at(14.07*s,0,6.68);
      towerGlass(pier,10.63,4.43,3,pane,concrete);
    }
    for(const y of [9.71,19,25.81]) {
      const a=m.at(0,y,y>20?-1.27:1.04);
      a.box(0,0,0,15.72,3.4,3.6,concrete,ashlar);
      for(let j=-5;j<=5;j++) face(a,j*1.32,0,1.82,1,2.03,ink,51);
    }
  }

  function opera(m) {
    const wall=0xecc88d;
    block(m.at(0,0,-2.13),33.7,15.43,4,wall,copper,{pitch:2.19,pilasters:true,arcade:true,bays:10});
    dome(m.at(0,17.16,-2.31),8.35,6.11,copper);
    portico(m.at(0,0,5.73),19.33,15.11,6);
    for(const x of [-15,0,15]) {
      const f=m.at(x,x===0?19.61:16.84,5.44);
      f.box(0,.39,0,2.36,.78,2.34,trim);
      f.rod([0,.69,0],[0,3.81,0],1.08,.54,copper,M.metal,9);
      ball(f,0,4.35,0,.62,copper);
      for(const s of both) {
        line(f,[0,3.42,.41],[s*1.66,5.71,.7],.19,copper);
        for(let i=0;i<4;i++)f.rod([s*.53,2.41+i*.23,-.33],[s*(3.25-.35*i),4.09+.78*i,-.98],.62,.06,copper,M.metal);
      }
      if(!x)ring(f,0,6.12,.85,1.42,.21,gold);
    }
  }

  function fountains(m,q,world) {
    const colors=[0xff388c,0x3adcff,0xa06fff,0xffb11e,0x3affae];
    for(const s of both) {
      const f=m.at(0,0,s*4.7);
      f.box(0,.5,0,38,1,8.67,slate,ashlar);
      f.box(0,1,0,37.46,.17,8.17,0x114878,M.glass);
      f.box(0,.88,4.39,37.6,.18,.17,colors[s+1],M.light);
    }
    for(let j=-4;j<=4;j++) {
      const color=colors[Math.abs(j)], x=j*4.1, height=26-j*j*1.06;
      // A slow fan of water, each arc anchored at a nozzle in the basin.
      const fan=world.move(m,t=>[x,1.04,0,Math.sin(t*1.6+j*.61)*.28]);
      for(const s of both) {
        const point=t=>[s*t*2.72,4*t*(1-t)*height,6.42*t];
        for(let i=0;i<14;i++)line(fan,point(i/14),point((i+1)/14),.182,color,M.light);
        for(let i=0;i<16;i++){
          const [a,b,c]=point(q(.22,.91));
          orb(fan,a+q(-.47,.47),b+q(-1.1,1.1),c,.096,.23,color,M.light,.76,5);
        }
      }
      fan.rod([0,0,-1.82],[0,height*.78,-1.82],.54,.13,trim,M.falls,8);
    }
  }

  function slipway(m) {
    const orange=0xf66b26;
    for(const s of both) {
      const pier=m.at(s*14.33,0,0);
      for(const z of both) {
        const x=s*2.64;
        line(pier,[x,.4,z*5],[0,23,z*3.22],.81,orange);
        line(pier,[0,.4,z*5],[0,23,z*3.22],.46,orange);
        pier.box(x*.5,.92,z*5,5.17,1.83,2.19,ink,M.metal);
      }
    }
    m.box(0,23.58,0,38.61,3.82,8.03,orange,M.paint);
    for(const z of both) m.box(0,23.63,z*4.04,38.66,.84,.14,trim);
    m.box(-6.48,20,0,3.81,4.12,4,slate,M.metal);
    for(const x of [-7,-6])line(m,[x,18,0],[x,12,0],.105,ink);
    ring(m,-6.5,11.27,0,.96,.26,gold);
    const f=m.at(0,0,2.39);
    for(let x=-8;x<=8;x+=4) f.box(x,1,0,.91,2,5.33,slate);
    f.turn([[1.51,7.34,clay,0,0,.18],[3.83,10.1,clay,0,0,.28],
      [3.91,10.2,blue,0,0,.28],[7.52,12.43,0x153e63,.61,0,.33],
      [7.89,12.49,trim,.61,0,.33]],18,M.paint,false);
    block(f.at(.81,7.82,0),7.51,5,1,trim,slate,{pitch:0,h:2.8,bays:4});
    flag(f.at(5.81,8,0),5,3.66,[blue,sun]);
  }

  function steps(m,q) {
    const stone=0xffe6bc;
    for(let i=0;i<24;i++) {
      const h=.29*(i+1), w=22-.29*i;
      m.box(0,h*.5,11.28-.77*i,w,h,.78,stone,ashlar);
      for(const s of both) {
        m.box(s*w*.5,h*.5+.71,11.28-.77*i,.9,h+1.42,.81,trim,ashlar);
        if(!(i%6))ball(m,s*w*.5,h+1.62,11.28-.77*i,.37);
      }
    }
    m.box(0,3.48,-9.41,24,7,5.62,stone,ashlar);
    for(let i=-5;i<=5;i++){
      const f=m.at(i*2.74,7,-8.6+.126*i*i,-.09*i);
      f.turn([[-.21,1.05,stone],[.56,1,trim],[.75,.65,trim],[8.5,.51,trim],
        [8.81,.93,trim],[9.24,1.06,trim]],14,stucco);
      f.box(0,9.41,0,2.99,1.37,2.45,trim,ashlar);
      f.box(0,10.13,0,3.18,.34,2.72,stone,ashlar);
      if(Math.abs(i)>3)f.box(0,-3.48,0,3,7,4.25,stone,ashlar);
    }
    for(const s of both)blooms(m.at(14.3*s,.12,3),q,2.97,0xe85261);
  }

  function cupolas(m) {
    for(let i=-1;i<=1;i++) {
      const f=m.at(i*2.93,0,0), h=i?2.63:4.29;
      f.box(0,h*.5,0,2.56,h,2.5,trim);
      f.box(0,h*.54,1.27,.85,h*.54,.17,blue);
      dome(f.at(0,h,0),1.45,2.39,gold,true);
    }
  }

  function spray(m) {
    for(let j=-2;j<=2;j++) {
      const p=t=>[t*j*1.84,(7.2-.84*Math.abs(j))*(2*t-t*t),0];
      for(let i=0;i<6;i++)line(m,p(i/6),p((i+1)/6),.24,j%2?0x37eeff:0xff539b,M.light);
      ball(m,...p(1),.43,trim);
    }
  }

  function blueMark(m) {
    crest("crown",2,blue,trim)(m);
    m.box(0,1.96,1.22,5.51,3.55,1.13,0x569bd3,M.paint);
    arch(m,0,.16,1.8,2.01,2.87,trim,ink,.21,.23,7);
    for(const s of both)line(m,[s*2.88,3.57,1.82],[0,5.44,1.82],.28,trim);
    m.tri([-2.77,3.59,1.79],[2.77,3.59,1.79],[0,5.39,1.79],blue,M.paint);
  }

  function twinMark(m) {
    for(const s of both) {
      m.box(s*2.61,3.83,0,2.27,7.66,2.81,0x2887a3,M.glass);
      for(let j=1;j<=6;j++)m.box(s*2.61,j*1.14,0,2.42,.19,2.94,trim);
    }
    ball(m,0,2.36,1.27,1.97,gold);
  }

  function officeMark(m) {
    for(const s of both) {
      m.box(1.47*s,3.93,0,1.69,7.86,2.32,0xc0c6b8,ashlar);
      m.box(3.12*s,2.24,0,1.69,4.48,2.32,0x738a98,ashlar);
      for(let j=0;j<4;j++)face(m,1.47*s,1.1+1.76*j,1.18,.81,1.03,ink);
    }
    for(const y of [2.41,5.17])m.box(0,y,1.07,5.03,.86,.98,gold,M.metal);
  }

  function lyre(m) {
    m.box(0,.44,0,5.6,.88,2.14,copper,M.paint);
    for(let i=-2;i<=2;i++)line(m,[i,.84,0],[i,6.45,0],.115,gold);
    line(m,[-3.14,6.36,0],[3.14,6.36,0],.26,gold);
    for(const s of both) {
      const curve=[[0,.84],[1.56,1.08],[2.78,1.91],[3.29,3.48],[2.91,5.21],[3.28,6.98],[4.02,7.77]];
      for(let i=1;i<curve.length;i++) {
        const p=([x,y])=>[s*x,y,0];
        line(m,p(curve[i-1]),p(curve[i]),.48,copper);
      }
      ball(m,s*4,7.71,0,.54);
    }
  }

  function hook(m) {
    for(const s of both) {
      line(m,[s*1.21,5.17,0],[s*2.73,8.17,0],.21,ink);
      m.box(s*1.15,5.21,0,2.36,1.6,2,s<0?gold:0xe75d18,M.paint);
    }
    line(m,[-3.64,8.1,0],[3.64,8.1,0],.49,0xf9801f);
    line(m,[0,4.44,0],[0,3.59,0],.56,ink);
    ring(m,0,2.11,0,1.53,.59,ink,M.metal,TAU/4,TAU,14);
  }

  add("kyiv", "city", "pillar", "shelf", [0xffc333,0x378375,0x89ab41], [2.26,3.82,.81], [-19,51,-84],
    "garden market gazebo", cupolas, cathedral, { density:.83, sky:.78 });
  add("cherkasy", "park", "grove", "roots", [0x73c4ed,0x414563,0x779944], [2.23,3.3,.96], [17,-46,79],
    "gazebo grove bandstand", blueMark, blueHouse, { density:.38 });
  add("kremenchuk", "city", "dock", "basalt", [0xffc125,0x356883,0x7b974d], [2.17,3.49,.89], [-21,-52,82],
    "yard mill market", crest("wheel",7,blue,sun), railBridge, { density:.44, view:{distance:98} });
  add("dnipro", "city", "pulse", "shards", [0x59ddea,0x397d89,0x81a84a], [2.12,3.88,.84], [18,-49,-86],
    "garden bandstand yard", twinMark, towers, { density:.96, sky:.57 });
  add("zaporizhzhia", "city", "arena", "shelf", [0xff7937,0x8c392b,0x83a44e], [2.3,3.31,.91], [22,44,-81],
    "mill yard beacon", crest("wave",3,0x21ceff,0xffac20), dam, { density:.31, view:{distance:91} });
  add("kharkiv", "city", "peak", "shards", [0xeed03b,0x42626b,0x799448], [2.11,3.52,.95], [-17,54,79],
    "market yard grove", officeMark, offices, { density:.85 });
  add("lviv", "city", "pillar", "roots", [0xff9331,0x37786f,0x8da14a], [2.07,3.63,1.02], [19,-47,84],
    "garden market fort", lyre, opera, { density:.87, view:{distance:70} });
  add("vinnytsia", "park", "pulse", "fan", [0xfa4f8e,0x2d8195,0x719f51], [2.22,3.27,.78], [-16,-53,83],
    "bandstand mill grove", spray, fountains, { density:.57, sky:.72, view:{distance:96} });
  add("mykolaiv", "city", "dock", "basalt", [0xff8037,0x345983,0x93a95b], [2.24,3.66,.93], [21,48,-78],
    "yard beacon market", hook, slipway, { density:.48 });
  add("odesa", "port", "sail", "fan", [0x16bbdf,0x338491,0x9cae5c], [2.18,3.16,.85], [-20,45,87],
    "market gazebo beacon garden bandstand", crest("sail",3,blue,sun), steps,
    { port:["harbor","harbor",[["sail",9],["yacht",-29],["terminal",48],["cargo",-62],["lighthouse",87]]] });
})();
