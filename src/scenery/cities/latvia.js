(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, forms: { radial, orb, ring } } = k;
  const { brick, tile, slate, ashlar, trim, both, hip, dial, face, ledge, arch, flag, windowBay, spire } = k.shore;
  const { add, crest, block, portico, turret, clocktower, ball, line, pennant, copper, gold, clay, ink } = k.quarters;

  function guild(m) {
    // Tall stepped gables, copper pinnacles and an astronomical clock.
    for (const side of both) {
      const f = m.at(side * 7.59, 0, side > 0 ? 1 : -1);
      const h = block(f, 14.91, 13, 3, 0xb2492e, slate, { arcade:true, pitch:0, mat:brick, bays:4 });
      const rise = side > 0 ? 11.46 : 13.3;
      f.tri([-7.42,h,6.53], [7.42,h,6.53], [0,h+rise,6.53], clay, brick);
      for (const s of both) {
        f.quad([s*7.42,h,6.51], [s*7.42,h,-6.5], [0,h+rise,-6.5], [0,h+rise,6.51], slate, tile);
        for (let j = 0; j < 5; j++) {
          const x = s*(6.88-1.42*j), y = h+rise*(.15+j*.195);
          ledge(f,x,(h+y)/2,6.55,1.52,y-h,.41,clay,brick);
          ledge(f,x,y,6.55,1.76,.36,.78,trim);
          line(f,[x,y,6.86],[x,y+1.6,6.86],.1,copper);
          ball(f,x,y+1.64,6.86,.258);
        }
        spire(f.at(7.21*s,0,6.8),h,.99,4.99,copper);
      }
      for (let i=-3; i<=3; i++) {
        const height = 6.2-Math.abs(i)*1.34;
        ledge(f,i*1.77,h+height*.5,7.01,.22,height,.17,trim);
      }
      if (side > 0) dial(f.at(0,h+4.27,7.23),2.27);
      else {
        for (let j=-1;j<=1;j++) arch(f,j*2.7,h+.32,7.1,1.2,3.8,trim,ink);
        ring(f,0,h+6.85,7.19,1.37,.19,gold);
      }
      spire(f.at(0,0,6.41),h+rise-.69,1.04,3.87,copper);
    }
    clocktower(m.at(-14.18,0,-6),6.2,25,0xd7b68b,copper,14.4);
    flag(m.at(13,13,1),6.12,5.13,[0x9c2037,0x9c2037,trim,0x9c2037,0x9c2037]);
  }

  function villas(m) {
    for(let i=-1;i<=1;i++) {
      const f=m.at(12.55*i,0,i===0?-.95:1,-i*.18);
      const wall=[0x60b5a9,0xfada87,0x8eafd9][i+1];
      block(f,11.31,9.3,2,wall,0x4b6269,{h:3.58,pitch:4.22,cut:.37,mat:M.wood});
      for(let j=-3;j<=3;j++) {
        f.box(j*1.64,2.13,7.16,.19,4.26,.19,trim,M.wood);
        for(const z of [4.91,7.18])f.box(j*1.64,5.41,z,.13,2.6,.16,trim,M.wood);
      }
      f.box(0,4.14,6,10.75,.28,3.22,trim,M.wood);
      for(let j=-18;j<=18;j++) f.box(j*.274,4.81,7.24,.104,1.23,.14,trim,M.wood);
      f.box(0,5.44,7.24,10.31,.137,.21,trim,M.wood);
      hip(f,0,6.69,6.2,11.24,3.28,1.36,1.7,slate);
      const tower=f.at(i<0?-3.3:3.3,0,-2.16);
      turret(tower,2.53,i===0?14.1:11.4,wall,0x435f66,6.48,M.wood);
    }
  }

  function palace(m) {
    const salmon = 0xd87960;
    block(m.at(0,0,-3),39,12,3,salmon,slate,{pilasters:true, bays:13, pitch:4.42});
    for(const s of both) block(m.at(s*15.3,0,1.69),9.46,12,3,salmon,copper,{pilasters:true,pitch:5.2});
    const p=m.at(0,0,3.15);
    block(p,12.76,6,3,salmon,slate,{pilasters:true,arcade:true});
    portico(p.at(0,0,2.91),12.71,12.01,6);
    for(let j=-3;j<=3;j++)ball(p,j*1.68,14.4+1.62*Math.cos(j*.46),3.7,.32,trim);
    flag(p.at(0,16.67,0),5.46,4.62,[0x981e32,0x981e32,trim,0x981e32,0x981e32]);
  }

  // The orange glass shell leans out over the paving. Each storey has its
  // own elliptical ring with diagonal braces between successive mullions.
  function amber(m) {
    const n=36,levels=7;
    const at=(i,j,extra=0)=>{
      const a=i*TAU/n, r=13+j*.55+extra;
      return [r*Math.cos(a)+.46*j-1.7, j*3.48, r*.694*Math.sin(a)];
    };
    const rows=Array.from({length:levels+1},(_,j)=>Array.from({length:n},(_,i)=>
      [...at(i,j),[0xe97a12,0xffac20,0xffb637,0xe36114][(i+j)%4]]));
    m.skin(rows,M.metal,false);
    m.cap(rows.at(-1),[1.52,24.36,0,0xde8b33],M.metal);
    for(let i=0;i<n;i++) {
      line(m,at(i,0,.051),at(i,levels,.051),.12,0xbd4812);
      for(let j=1;j<=levels;j++) {
        line(m,at(i,j,.09),at(i+1,j,.09),.123,0xffb83b);
        if((i+j)%2===0)line(m,at(i,j,.18),at(i+1,j-1,.18),.1,0x9c4218);
        if(i%3===0)line(m,at(i,j,.21),at(i,j-.72,.21),.09,0xff941c,M.light);
      }
    }
    m.box(-2,1.72,8.82,10.17,3.45,3.84,ink,M.glass);
    m.box(-2,3.57,9.27,12.7,.29,5.22,slate,M.metal);
  }

  function harbor(m,q,world) {
    for(const side of both) {
      const c=m.at(9.63*side,0,-2.31);
      const goldPaint=side>0?0xffbe38:0x28a6bd;
      for(const x of both)for(const z of both){
        line(c,[x*4.4,0,z*3.28],[x*2.38,11,z*2.52],.53,goldPaint);
        line(c,[x*4.4,0,z*3.28],[-x*2.38,11,z*2.52],.163,slate);
      }
      c.box(0,11,0,7.33,1.06,6.56,goldPaint,M.paint);
      const arm=world.move(c,t=>[0,11.52,0,side*(1.12+.32*Math.sin(t*.21))]);
      arm.box(0,1.2,-2.21,3.9,2.41,6.36,slate,M.metal);
      arm.box(0,1.6,-.64,4.14,.91,2.1,0xffd886,M.light);
      arm.box(0,.82,10.46,3.86,.19,2.82,0xffc763,M.light);
      for(const x of both) {
        const lamp=side>0?0xffab42:0x42ebff;
        line(c,[x*4.4,.51,3.28],[x*2.38,11,2.52],.168,lamp,M.light);
        line(arm,[x,3.24,0],[x,11.95,10.46],.145,lamp,M.light);
        arm.box(x,11.84,10.46,.6,.48,.61,trim,M.light);
        c.box(x*3,11.27,3.29,.74,.36,.19,lamp,M.light);
        for(let j=0;j<2;j++)line(arm,[x,1.52+j*1.61,0],[x,10.2+j*1.61,10.46],.21,goldPaint);
        for(let j=0;j<10;j++)line(arm,[x,1.52+.868*j+(j%2)*1.61,1.046*j],
          [x,2.388+.868*j+((j+1)%2)*1.61,1.046*j+1.046],.106,goldPaint);
        line(arm,[x,3,-4.26],[x,13,0],.13,ink);
        line(arm,[x,13,0],[x,11.81,10.46],.077,ink);
        line(arm,[x,10.26,10.46],[x,1.2,10.46],.063,ink);
      }
      arm.box(0,.35,10.46,3.7,1.74,2.61,side>0?clay:copper,M.paint);
    }
    // Painted cow on the harbour promenade.
    const cow=m.at(0,0,6.9);
    orb(cow,0,2.46,0,3.72,1.46,trim,M.paint,.39);
    for(const s of both)for(const z of both)line(cow,[s*2.1,0,z*.67],[s*2.1,2.33,z*.72],.36,ink);
    for(let i=0;i<5;i++)ball(cow,i-2,2.71+.38*Math.sin(i),1.08,.57,i%2?copper:clay);
    ball(cow,3.22,3.67,0,1.37,trim);
    for(const s of both)line(cow,[3.32,4.19,s*.7],[3.56,5.3,s*1.61],.146,gold);
    orb(cow,4.24,3.43,0,.74,.57,0xffab8e);
  }

  function bastion(m) {
    const ochre=0xc6a06b;
    for(const side of both) {
      const f=m.at(11.45*side,0,0,side*.27);
      f.box(0,4,0,16.1,8.25,8,0x985230,brick);
      f.box(0,8.19,0,16.6,.53,8.44,0x83a44c,M.leaf);
      for(let j=-2;j<=2;j++)arch(f,j*2.85,1.8,4.04,1.6,2.7,ochre,ink);
      turret(m.at(side*17,0,-5),3.76,10.6,0xb05b37,copper,0,brick);
    }
    m.box(0,5.6,3,11.62,11.2,8.74,ochre,ashlar);
    arch(m,0,.1,7.42,6.2,8.42,trim,ink,.68,.51,14);
    for(let j=0;j<3;j++)m.box(0,10.67+j*.73,3,12.73-j*1.43,.76,9.66-j*.62,trim);
    pennant(m.at(0,12.43,3),5.13,0xab2845);
  }
  function greenRoofs(m) {
    for(const side of both){
      const f=m.at(7.41*side,0,-1);
      const h=side<0?23:18;
      const row=(y,x,c)=>[[-4+x,y,4,c],[-4+x,y,-4,c],[4+x,y,-4,c],[4+x,y,4,c]];
      f.skin([row(0,0,0x979e99),row(h,side*3.6,0xd3be93)],ashlar,false);
      for(let j=0;j<6;j++)for(let i=-1;i<=1;i++) {
        const y=2.2+j*(h-4)/5;
        face(f,i*2.22+side*3.6*y/h,y,4.03,1.27,1.83,0x27464b,51);
      }
      for(let j=0;j<3;j++){
        const w=7.21-j*.68, low=j*1.52;
        const roof=f.at(0,low,5.18-j*.61,side*.16);
        roof.box(0,.81,.21,2*w-.33,1.64,6.67,0x346170,51);
        for(let i=-3;i<=3;i++)
          roof.box(i*w*.304,.81,3.59,.18,1.62,.24,trim,ashlar);
        roof.box(0,1.71,3.47,2*w,.23,.47,0x779b35,48);
        if(j===2){
          roof.quad([-w,1.75,3.7],[w,1.75,3.7],[w,5.42,-3.2],[-w,3.58,-3.2],0x769846,48);
          for(const s of both) {
            const h=s>0?5.42:3.58;
            roof.tri([s*w,1.75,3.7],[s*w,1.72,-3.2],[s*w,h,-3.2],slate,M.glass);
            line(roof,[s*w,1.75,3.7],[s*w,h,-3.2],.22,0x98b649,M.leaf);
          }
          roof.quad([-w,1.68,-3.2],[-w,3.58,-3.2],[w,5.42,-3.2],[w,1.68,-3.2],slate,ashlar);
        }
      }
      f.box(side*3.6,h+.09,0,8.39,.24,8.39,0x85ab48,48);
    }
  }
  function manor(m) {
    block(m.at(-4.52,0,-1.62),28,11,3,0xf1d6b1,clay,{h:3.71,arcade:true,pilasters:true});
    clocktower(m.at(9.71,0,3.64),7.86,21.68,0xefe1c9,0x65483c,7.3,"pyramid");
    for(let j=0;j<3;j++)arch(m,-13+j*3.17,.54,3.98,2.18,3.37,trim,0x4d3025);
  }
  function church(m) {
    const wall=0xe7d4bd;
    block(m.at(2,0,-1),24,12,2,wall,clay,{h:6.14,arcade:true,pitch:9.11,cut:.09});
    clocktower(m.at(-11,0,-.8),8.37,22.63,wall,copper,15.4);
    for(let i=0;i<5;i++) {
      const x=-4.41+i*3.92;
      ledge(m,x,5.6,5.08,.86,11.2,.74,0xcfbfa3,ashlar);
      if(i<4)arch(m,x+1.96,2.89,5.21,1.87,8.21,trim,ink);
    }
  }
  function rapids(m) {
    const stone=0xb45232;
    for(let j=-2;j<=2;j++) {
      const f=m.at(7.37*j,0,0);
      f.box(0,4.45,0,7.39,8.91,7,stone,brick);
      arch(f,0,.35,3.56,6.06,7.17,0xf3c591,ink,.39,.33,13);
      f.box(0,9.07,0,7.46,.32,7.7,trim);
      for(const s of both) {
        line(f,[-3.72,10.65,3.46*s],[3.72,10.65,3.46*s],.074,ink);
        for(let i=0;i<9;i++)line(f,[i*.84-3.36,9.17,3.46*s],[i*.84-3.36,10.66,3.46*s],.066,ink);
      }
    }
    for(let j=0;j<48;j++) {
      const x=(j-24)*.756,z=7.17+Math.sin(j*.47);
      m.quad([x,3.32,3.89],[x,3.32,z],[x+.76,3.32,z],[x+.76,3.32,3.89],0x2d99a2,M.glass);
      m.quad([x,.11,z+1],[x+.76,.11,z+1],[x+.76,3.32,z],[x,3.32,z],j%4?0x9fe0f0:trim,M.falls);
      orb(m,x,.39,z+1.1,.85,.39,0xe2fafa,M.spray,.91,6);
    }
  }
  function amberMark(m) {
    m.turn([[0,2.04,0xc96b1a],[3.13,3.84,0xf39312],[6.36,2.91,gold,.46],[8,.58,0xffda73,-.28]],7,M.paint,false);
  }

  function guildMark(m) {
    for(let i=-3;i<=3;i++) {
      const h=7.21-Math.abs(i)*1.21;
      m.box(i*1.14,h*.5,0,1.15,h,2.4,clay,M.paint);
      m.box(i*1.14,h,0,1.17,.23,2.68,trim);
    }
    dial(m.at(0,3.54,1.22),1.69);
    ball(m,0,7.74,0,.49);
  }

  function seaSun(m) {
    line(m,[0,2.38,-.24],[0,5.73,-.24],.21,ink);
    orb(m,0,5.86,0,1.67,1.67,gold,M.light,.5);
    for(let i=0;i<7;i++) {
      const a=i*TAU/12;
      const p=r=>[r*Math.cos(a),5.86+r*Math.sin(a),0];
      line(m,p(2.16),p(2.88),.17,gold);
    }
    crest("wave",2,0x11a5ce,trim)(m);
  }

  function cowMark(m) {
    m.turn([[0,1.9,copper],[1.31,1.52,copper],[1.61,1.69,gold]],12,M.metal);
    orb(m,0,3.86,0,2.72,3.07,trim,M.paint,.72);
    for(const s of both) {
      m.rod([s*1.58,5.02,0],[s*3.92,6.11,0],.89,.43,copper,M.paint);
      m.rod([s,5.24,.15],[s*2.67,7.77,.28],.74,.06,gold,M.paint);
      ball(m,s*1.01,4.59,1.78,.41,ink);
    }
    orb(m,0,2.44,1.19,2.03,1.34,0xff8677,M.paint,.69);
    for(const s of both)ball(m,s*.78,2.46,2.06,.22,ink);
    ball(m,-1.62,5.83,.91,.72,clay);
  }

  function greenMark(m) {
    for(const side of both) {
      const h=side<0?7.46:5.74;
      m.rod([side*1.28,0,0],[side*2.73,h,0],1.53,1.59,0x416684,M.paint,4,true);
      m.box(side*2.73,h,0,2.83,.64,2.46,0xb5e153,M.leaf);
      for(let j=1;j<=3;j++)m.box(side*(1.28+.36*j),h*j/4,1.33,.81,.62,.56,trim);
    }
    m.box(0,.63,0,7.08,1.26,3.42,0x85ae45,M.paint);
  }

  function fallsMark(m) {
    m.box(0,6.73,0,8.48,1.43,2.1,clay,M.paint);
    for(let i=-1;i<=1;i++)m.box(3.66*i,3,0,.88,6,2.14,clay,M.paint);
    for(const s of both) {
      ring(m,1.83*s,4.66,0,1.67,.43,clay,M.paint,0,TAU/2,8);
      for(let j=-1;j<=1;j++){
        const x=1.83*s+.71*j;
        line(m,[x,.14,1.29],[x,4.42,.51],.37,j?0x33b8ee:trim,M.falls);
      }
    }
  }

  add("riga", "city", "pillar", "shelf", [0xe31f40,0x455b61,0x90ad58], [2.07,3.7,.87], [19,-45,82],
    "market bandstand garden", guildMark, guild, { density:.95, view:{distance:106} });
  add("jurmala", "beach", "sail", "fan", [0xffae32,0x417c7d,0x94b05d], [2.23,3.24,.74], [-17,52,-86],
    "gazebo grove market", seaSun, villas, { density:.23, sky:.73, view:{distance:94} });
  add("jelgava", "city", "arena", "roots", [0xffc531,0x587064,0x7d9d41], [2.13,3.48,.78], [16,-50,-79],
    "garden grove gazebo", crest("crown",5,copper,gold), palace, { density:.52, sky:.42 });
  add("liepaja", "port", "pulse", "shards", [0xff9a22,0x9d3e1a,0xd9bf82], [2.02,3.35,.86], [-21,-43,84],
    "market beacon grove bandstand mill", amberMark, amber,
    { view:{distance:90,height:33,width:53}, port:["pine","harbor",[["sail",7],["lighthouse",-28],["wharf",46],["trawler",-64],["villas",86]]] });
  add("ventspils", "port", "dock", "basalt", [0x51dfe8,0xb74a26,0x788c52], [2.28,3.61,.91], [18,55,-81],
    "yard fort market beacon grove", cowMark, harbor,
    { view:{distance:89,width:56}, port:["harbor","industrial",[["trawler",-7],["terminal",32],["cargo",-47],["lighthouse",64],["sail",89]]] });
  add("daugavpils", "city", "mesa", "basalt", [0xff9b26,0x8d3b2b,0x97ad65], [2.29,3.14,.91], [-18,49,81],
    "grove yard fort", crest("crown",4,clay,trim), bastion, { density:.4, sky:.71 });
  add("rezekne", "park", "peak", "shards", [0xa7dd37,0x356071,0x85975e], [2.16,3.36,.98], [22,-44,85],
    "fort gazebo grove", greenMark, greenRoofs, { density:.23, at:.14 });
  add("jekabpils", "park", "timber", "roots", [0xf8c95b,0xab4832,0x799445], [2.04,3.46,.84], [-17,-52,82],
    "mill grove market", crest("wheel",8,clay), manor, { density:.33, sky:.54, view:{distance:68} });
  add("valmiera", "park", "grove", "fang", [0xfebb37,0xbc4b31,0x709646], [2.11,3.81,1.12], [20,47,-78],
    "grove mill gazebo", crest("crown",1,trim,copper), church, { density:.23, view:{distance:108} });
  add("kuldiga", "park", "pillar", "shelf", [0xf1be62,0xa44626,0x7a954d], [2.31,2.99,.92], [-22,51,-85],
    "market mill grove", fallsMark, rapids, { density:.4, sky:.69, view:{height:17} });
})();
