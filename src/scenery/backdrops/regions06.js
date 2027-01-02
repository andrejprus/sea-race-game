(() => {
  "use strict";
  // T06 — remnants of submerged streets, the roofs and rides of a floodplain.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;

  function net(m,width,height){
    for(const s of both)m.post(s*width*.5,0,-.89,height+.31,.143,C.timber,M.wood,.102);
    const p=(u,v)=>[width*(u-.5),height*(1-.69*v)-.91*sin(PI*u),.49*sin(PI*v)+.14*sin(PI*u)];
    const nx=m.n(13,9,5),ny=m.n(7,4,3);
    for(let i=0;i<=nx;i++){
      const u=i/nx;
      m.line([p(u,0),p(u,.46),p(u,1)],.036,i===0||i===nx?C.wood:C.bone,M.fabric,3);
      if(i%2===0)m.oval(...p(u,0),.166,.218,.166,i%4?C.orange:C.straw);
    }
    for(let j=0;j<=ny;j++)
      m.line(Array.from({length:6},(_,i)=>p(i*.2,j/ny)),j===0?.071:.038,C.straw,M.fabric,3);
  }

  record("backwater",[3.83,.24,2.52,-.89],{
    nets(m){
      const p=m.at(-3.53,0,-1.23,.26);
      p.deck(7.76,6.17,1.53).hut(5.58,4.31,3.54,C.wood,C.rust);
      net(m.at(3.43,0,2.38,-.54),9.22,5.61);
      net(m.at(-4.89,0,4.88,.17),7.37,4.38);
      if(m.mid)for(let i=0;i<4;i++)m.at(7.31+i*.55,0,-1.68+.21*cos(i)).grass(1.63+i*.24);
    },
    rooftops(m){
      for(const [x,z,a,w,h,c] of [[-5.73,-1.37,.37,6.9,2.13,C.rust],[3.82,-2.61,-.16,9.3,1.22,C.teal],
        [-1.12,4.32,-.4,6.64,.35,0xae6035]]){
        const p=m.at(x,0,z,a);
        p.box(0,(h-.8)*.5,0,w,h+.8,6.21,0xcbb896,M.wood);
        p.at(0,h,0).roof(w+.46,6.78,3.61,c,M.metal,.87);
        p.box(w*.2,h+1.31,-.96,.97,4.13,1.09,C.rust,M.rock);
        if(m.mid){
          p.box(w*.2,h+3.44,-.96,1.19,.21,1.26,C.stone,M.rock);
          for(const s of both)p.at(0,-.47,3.11*s,s<0?PI:0).face(w,h+.4,3,1);
        }
      }
    },
    cobbles(m){
      m.footing(-1.814,10.05,10.05,0x645047);
      const n=m.n(10,6,4),step=10/n;
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const d=m.at((i+.5-n*.5)*step,-1.7+.079*sin(i*1.35+j),step*(j+.5-n*.5));
        d.box(0,0,0,step*.94,.48,step*.92,tint(0xa9937d,.76+.42*m.q()),M.rock);
        if(m.near&&i%3===0&&j%3===0)d.at(-step*.5,.16,-step*.5).grass(.42);
      }
      m.at(0,-.73,0,.62).school(13,0xeca65b,1.23);
    },
    square(m){
      for(let i=0;i<5;i++){
        const a=i*.76-1.52;
        const p=m.at(0,0,0,a).at(0,0,-10.07);
        p.at(0,-.76,0).house(6.97,5.48,5.66+.8*cos(i*3),[C.cream,0xe39c56,0xe7dcb9,C.straw,C.cream][i],C.rust,C.pine);
        if(m.mid)p.at(0,2.99,3.54).roof(5.13,1.77,.61,i%2?C.teal:C.red,M.fabric);
      }
      m.turn([[-.85,3.91,C.stone],[.76,3.91,C.bone],[.82,3.34,C.bone],[.86,3.27,C.teal]],m.n(20,14,9),M.rock);
      m.turn([[.79,1.27,C.stone],[1.16,.47,C.cream],[3.46,.31,C.cream],[3.85,1.84,C.bone]],m.n(14,9,6),M.rock);
      m.at(0,3.85,0).jet(.56,2.64);
      if(m.mid)for(const s of both)m.at(5.62*s,0,3.07,.23*s).deck(4.53,2.46,1.39,2).rail(3.61,.92,6,C.teal);
    },
    echo(m){
      net(m.at(-.85,0,.32,.14),9.29,4.54);
      m.at(4.34,0,1.8).deck(3.68,2.48,1.11,2).at(0,0,0).rail(3.16,1.17,3,C.teal);
      if(m.mid)m.at(-4.92,0,1.81).grass(2.27);
    },
  });

  function ticket(m,c,i){
    m.hut(4.31,3.71,3.34,c,0xffdb73,.09);
    for(const s of both){
      const f=m.at(0,0,1.9*s,s===1?0:PI);
      f.box(0,1.86,.13,3.49,1.69,.13,C.navy);
      f.box(0,1.11,.31,3.89,.18,.84,C.cream);
      if(m.mid){
        for(let j=-3;j<=3;j++)f.box(j*.53,2.98,.39,.53,.49,.95,j%2?C.white:c,M.fabric);
        f.at(0,4.18,-.22).disc(.67,.27,C.gold);
        if(m.near)for(let j=0;j<=i;j++)f.at((j-i*.5)*.24,4.18,.05).disc(.092,.04,C.red);
      }
    }
  }

  function horse(m,c){
    m.oval(0,0,0,.36,.38,.94,c);
    m.rod([0,.02,.57],[0,.84,.83],.31,.214,c,M.wood);
    m.oval(0,.82,1.04,.216,.23,.42,c);
    m.box(0,.32,-.14,.74,.19,.68,C.red,M.wood);
    for(const s of both){
      const x=s*.19;
      m.rod([x,-.12,.52],[x,-.46,.96],.12,.09,c,M.wood,5);
      m.rod([x,-.12,-.49],[x,-.76,-.88],.13,.071,c,M.wood,5);
      if(m.mid){
        m.rod([x,-.46,.96],[x,-.86,.83],.091,.066,c,M.wood,4);
        m.rod([s*.124,.92,.89],[s*.17,1.29,.87],.097,.019,C.rust,M.wood,4);
        if(m.near)m.oval(s*.21,.9,1.08,.044,.058,.049,C.navy);
      }
    }
    m.rod([0,.19,-.77],[0,-.44,-1.21],.081,.19,C.timber,M.wood,5,true);
  }

  record("carnival",[2.7,-.38,4.26,.56],{
    tickets(m){
      const q=m.quay(17.91,7.56,1.19,0xc9815e);
      for(let i=0;i<3;i++)ticket(q.at((i-1)*5.49,0,0),[0xe82048,C.teal,0xe82048][i],i);
      if(m.mid)for(const s of both)q.at(s*7.95,0,-2.41).mast(7.62,C.cream,C.pink);
    },
    booth(m){
      const p=m.deck(16.74,9.67,1.87,5);
      p.hut(13.71,6.61,4.79,0xd64663,0x934fac,.75);
      for(const s of both){
        const f=p.at(0,0,3.34*s,s<0?PI:0);
        f.box(0,2.43,.093,11.38,3.62,.17,C.navy);
        for(let i=-5;i<=5;i++){
          f.box(i,4.49,.61,1,.65,1.36,i%2?C.cream:C.red,M.fabric);
          if(m.mid)f.oval(i,4.24,1.21,.11,.14,.12,C.gold,M.light);
          const ball=f.at(i*1.01,2.16+.46*cos(2*i),.26);
          ball.disc(.41,.1,i%2?C.pink:C.teal);
          if(m.mid)ball.at(0,0,.11).disc(.26,.066,C.white);
          if(m.near)ball.at(0,0,.18).disc(.11,.03,C.red);
        }
        f.box(0,1.04,.59,12.41,.16,1.33,C.gold,M.wood);
      }
    },
    bleachers(m){
      m.silt(-2.78,7.61,6.43,0x695850);
      for(let i=0;i<6;i++){
        const y=-2.51+.36*i,z=3.82-1.41*i;
        m.box(0,y-.09,z,10.43,.18,1.38,C.timber,M.wood);
        m.box(0,y+.14,z-.23,9.76,.29,.43,i%2?C.red:C.cream,M.wood);
        for(const x of m.mid?[-4.62,0,4.62]:[-4.62,4.62])m.post(x,z,-2.94,y-.13,.124);
        if(m.near)for(let j=-4;j<=4;j++)m.box(j,y+.22,z-.38,.79,.34,.19,i%2?C.red:C.cream,M.wood);
      }
    },
    carousel(m){
      m.turn([[-.84,10.84,C.rust],[.78,10.84,C.red],[1.11,10.64,C.cream]],m.n(30,20,14),M.wood);
      const q=m.at(0,1.11,0).moving(t=>[0,0,0,t*.32]);
      const n=16;
      q.turn([[0,9.72,C.red],[.43,9.82,C.gold]],n,M.wood);
      q.post(0,0,.28,10.46,1.42,C.teal,M.wood);
      for(let i=0;i<n;i++){
        const a=i*TAU/n,b=(i+1)*TAU/n;
        const c=i%2?C.red:C.white;
        const p=(a,r,h)=>[r*sin(a),h,r*cos(a)];
        q.quad(p(a,10.36,6.41),p(b,10.36,6.41),p(b,.31,10.23),p(a,.31,10.23),c,M.fabric);
        q.quad(p(a,10.36,5.62),p(b,10.36,5.62),p(b,10.36,6.42),p(a,10.36,6.42),c,M.wood);
        if(m.mid)q.oval(...p(a,10.4,5.78),.144,.173,.15,C.gold,M.light);
        if(i%2===0)continue;
        q.post(sin(a)*7.39,cos(a)*7.39,.34,7.55,.098,C.gold);
        horse(q.at(0,0,0,a).at(0,2.04+.38*sin(2*a),7.39,PI*.5),[C.cream,C.teal,0xf89236,C.white][i>>1&3]);
      }
      q.at(0,10.16,0).mast(3.01,C.gold,C.red);
    },
    echo(m){
      const p=m.deck(8.86,5.76,1.01,3);
      ticket(p.at(-1.26,0,0),C.teal,2);
      p.post(3.41,0,0,4.07,.072);
      for(let i=-1;i<=1;i++)p.oval(3.41+i*.52,4.49+.44*cos(3*i),0,.46,.64,.41,i?C.pink:C.gold);
    },
  });

  function pipes(m,len,h){
    for(let j=0;j<3;j++){
      const t=len*.5-j*.94,y=h-.93*j,c=[0x984a34,C.steel,0xdd8c33][j];
      m.line([[-t,-.7,0],[-t,y-.88,0],[-t+.88,y,0],[t-.82,y,0],[t,y-.92,0],[t,-.8,0]],.36,c,M.metal,m.n(9,7,5));
      if(m.mid)for(const s of both)m.rod([s*len*.26-.16,y,0],[s*len*.26+.16,y,0],.49,.49,C.iron,M.metal,m.n(9,7,5),true);
    }
    if(m.near)for(const s of both)m.box(0,h-1,s*.35,.46,3.23,.11,C.steel,M.metal);
  }

  function valve(m,r){
    m.ring(r,r,.091*r,C.red);
    m.disc(.18*r,.24,C.steel,M.metal);
    for(let i=0;i<4;i++)m.rod([0,0,0],[r*cos(i*1.571),r*sin(i*1.571),0],.071*r,.072*r,C.red,M.metal,4);
  }

  record("ash",[4.02,-.76,3.02,.37],{
    pipes(m){
      for(let i=-1;i<=1;i++)pipes(m.at(0,0,i*3.1,-.06*i),13.11+i*2,6.48-i*1.6);
      if(m.mid)valve(m.at(0,4.06,3.55),1.23);
    },
    gantry(m){
      const q=m.quay(18.86,8.52,1.33,0x675e55);
      for(const s of both){
        q.box(s*6.98,5.21,0,1.01,10.43,1.15,C.rust,M.metal);
        for(const z of both)q.rod([s*6.98,0,z*3.91],[s*6.98,9.92,0],.42,.25,C.iron,M.metal);
        q.box(0,9.91,s*1.23,18.33,1.71,.56,C.orange,M.metal);
        if(m.mid)for(let i=-8;i<=8;i++)q.rod([i,9.09,s*1.53],[i+.76,10.67,s*1.53],.104,.104,C.iron,M.metal,4);
      }
      q.box(2.31,9.72,0,3.83,1.29,3.47,C.iron,M.metal);
      q.box(2.31,8.15,0,3.05,2.16,2.85,C.gold,M.metal);
      for(const s of both)q.at(2.31,7.21,1.43*s,s<0?PI:0).face(3.05,1.96,3,1);
      q.rod([2.31,7.12,0],[2.31,3.47,0],.079,.081,C.iron,M.metal);
      q.at(2.31,3.09,0).ring(.42,.54,.127,C.gold);
    },
    valves(m){
      m.silt(-2.49,7.27,5.84,0x714939);
      for(const [x,z,r,a] of [[-3.54,1.66,1.44,.37],[.32,-2.71,1.5,-.51],[3.91,.54,1.65,.43]]){
        const f=m.at(x,-.78,z,a);
        f.post(0,0,-2.07,0,.26,C.rust);
        f.rod([-1.61,-1.37,0],[1.61,-1.37,0],.56,.56,C.steel,M.metal,m.n(11,8,6),true);
        f.lean(-PI*.5,0,t=>valve(t,r));
      }
    },
    office(m){
      const p=m.quay(25.71,13.61,1.13,0x817163);
      p.box(0,6.76,0,21.46,13.52,9.62,0x78615a,M.rock);
      for(const s of both){
        const f=p.at(0,0,4.84*s,s<0?PI:0);
        f.face(21.46,13.52,11,5,C.navy,C.steel);
        p.at(s*10.73,0,0,s*PI*.5).face(9.62,13.52,6,5,C.glass);
        if(m.mid)for(let i=-4;i<=4;i++)f.panel(i*1.81,6.8+2.704*((i+9)%5-2),.086,.86,1.31,C.lamp,M.light);
      }
      p.box(0,13.63,0,22.07,.29,10.22,C.steel,M.metal);
      for(const x of [-6.81,4.93,7.94])p.box(x,14.48,-.41,2.36,1.53,3.16,C.iron,M.metal);
      if(m.near)p.at(0,13.81,4.82).rail(21.73,1.17,16,C.iron);
    },
    echo(m){
      pipes(m.at(0,0,-1.27),9.47,4.91);
      valve(m.at(0,4.07,-.74),1.08);
      m.at(-3.44,0,1.94).deck(6.51,3.87,1.25,2).rail(5.51,1.14,5,C.gold);
    },
  });

  const salt=0xefd6a5;
  function saltPillar(m,r,h){
    const n=m.n(9,7,5);
    m.turn([[-.85,r*.9,C.trail],[.27,r,salt],[h*.26,r*.79,0xd18558], [.31*h,r*.82,salt],
      [.56*h,r*.61,0xf5c17e,.13*r],[h*.61,r*.79,C.bone,.14*r],[h*.71,r*.75,salt,.16*r],
      [h*.94,r*.46,C.cream,.23*r],[h,r*.39,C.white,.24*r]],n,M.rock,false);
    if(m.near)for(let i=0;i<4;i++)m.at(r*.54*cos(i*1.7),.12,r*.7*sin(i*1.7),i).rock(r*.39,r*.42,h*.27,C.cream);
  }

  record("suez",[2.68,.78,3.97,.28],{
    cars(m){
      m.box(0,-.74,0,18.13,.34,7.16,0x474644,M.rock);
      for(const [x,z,a,c] of [[-6.46,-1.82,.33,C.red],[-1.88,-1.71,.02,C.cream],[3.03,-1.34,.1,C.teal],
        [5.93,1.77,-.17,C.gold],[1.31,1.67,-.08,C.red],[-4.31,1.12,.11,C.white]])
        m.at(x,-.61,z,a+PI*.5).lean(.073*sin(x),.086*cos(z),p=>p.car(c));
      if(m.mid)for(const s of both)m.at(0,-.7,3.52*s).rail(17.86,1.56,9,C.steel);
      m.at(6.83,0,-3.56).signal(5.61);
    },
    salt(m){
      saltPillar(m.at(-4.46,0,.83,-.44),4.08,11.16);
      saltPillar(m.at(4.51,0,-.76,2.21),4.33,8.62);
      m.at(0,0,.24).bank(11.13,4.74,.81,salt);
    },
    asphalt(m){
      m.footing(-.87,7.76,12.26,0x454954);
      m.box(-1.96,-.85,0,3.39,.063,12.1,0x924431,M.paint);
      for(const x of [-3.61,-.12,3.62])m.box(x,-.8,0,.12,.08,12.13,C.white,M.paint);
      const f=m.at(-1.87,-.79,0);
      // White bus stencil on the red lane.
      const stripe=(x,z,w,d)=>f.box(x,.021,z,w,.049,d,C.white,M.paint);
      stripe(0,-1.47,2.01,.71);stripe(0,.23,2.01,.19);stripe(0,1.71,2.03,.39);
      for(const s of both){
        stripe(s*.93,.22,.174,3.19);stripe(s*.66,-2.01,.39,.43);
        if(m.mid){stripe(s*.62,-.52,.38,.24);stripe(1.99,3.53*s,.19,1.53);}
      }
      if(m.near)for(let i=-2;i<=2;i++)m.at(3.74,-.86,1.71*i).grass(.63);
    },
    clockHalf(m){
      m.at(0,0,-5.27).deck(24.68,5.64,1.84,7).at(0,0,0,PI*.5).railBed(24.21,2.03);
      const q=m.at(0,.13,1.01);
      const r=6.16,n=m.n(22,16,10);
      const p=(i,d,z)=>[d*cos(i*PI/n),d*sin(i*PI/n),z];
      for(let i=0;i<n;i++) {
        q.quad(p(i,r,-.48),p(i+1,r,-.48),p(i+1,r,.48),p(i,r,.48),C.iron,M.metal);
        for(const s of both){
          q.tri([0,0,.45*s],p(i,r,.45*s),p(i+1,r,.45*s),salt,M.rock);
          q.rod(p(i,r,.48*s),p(i+1,r,.48*s),.223,.223,C.iron,M.metal,6);
        }
      }
      for(const s of both) {
        const f=q.at(0,0,.49*s,s<0?PI:0);
        for(let i=0;i<=6;i++)f.rod(p(i*n/6,4.81,0),p(i*n/6,5.6,0),.139,.14,C.navy,M.paint,5,true);
        f.rod([0,0,.06],[3.86,2.91,.06],.24,.131,C.iron,M.metal,4,true);
        f.rod([0,0,.06],[-1.39,3.06,.06],.31,.18,C.iron,M.metal,4,true);
        if(m.mid)f.disc(.61,.32,C.gold,M.metal);
      }
      m.box(0,-.13,1.01,12.72,.59,1.21,C.iron,M.metal);
    },
    echo(m){
      m.bank(6.51,5.13,1.01,salt);
      for(const [x,h] of [[-3.77,2.34],[-1.74,4.13],[1.36,3.68],[3.88,2.01]])saltPillar(m.at(x,0,.44*cos(x)),1.54,h);
    },
  });
})();

(() => {
  "use strict";
  // T07 — wet woodland, glass lilies and the spice coast.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;

  function foliage(m,h,c){
    m.post(0,0,-.48,h,.21,C.pine,M.leaf,.092);
    for(let i=0;i<6;i++)m.at(0,h*(.18+i*.102),0,i*2.39).leaf(h*.57,h*.21,h*(.41+.11*cos(i)),i%2?c:tint(c,1.22));
    m.at(0,h-.06,0).leaf(.84,h*.12,h*.31,0xb3d94b);
  }
  record("orchid",[2.06,-.57,3.54,.48],{
    lilies(m){
      for(const [x,z,r,c] of [[-5.67,1.27,3.42,C.pink],[1.27,3.17,3.01,C.white],[5.41,-2.61,3.72,C.pink],
        [-1.4,-3.18,2.52,0xff9153],[6.68,3.19,1.68,C.white],[-7.17,-4.41,1.95,C.cream],[-3.72,5.63,1.77,C.white]]){
        const q=m.at(x,0,z,x);
        q.lotus(r,c);
        if(m.mid)q.post(0,0,-.89,0,r*.12,C.pine,M.leaf);
      }
    },
    leaves(m){
      const p=m.bank(9.46,5.98,.93,0x537444,M.rock);
      for(const [x,z,h] of [[-4.47,-.76,6.93],[.27,-1.69,8.04],[4.32,.68,5.57],[-1.27,2.09,4.14]]){
        foliage(p.at(x,0,z,x),h,0x419859);
        if(m.mid)p.at(x,0,z+1.32).grass(1.47);
      }
    },
    stems(m){
      m.silt(-2.58,6.46,7.23,0x687453);
      for(let i=0;i<14;i++){
        const a=i*2.399, r=Math.sqrt(i)*1.37,p=m.at(r*sin(a),-2.59,r*cos(a),a);
        const h=1.77+.53*sin(i*1.78);
        p.line([[0,-.31,0],[.15,h*.37,.32],[-.34,h*.72,.61],[0,h,.95]],.073,0x789037,M.leaf,m.n(7,5,4));
        p.oval(0,h,.95,.77,.14,.56,0x62ad52,M.leaf);
        if(m.mid)p.at(.15,h*.37,.32).leaf(.71,.32,.34,0x438e38);
      }
    },
    greenhouse(m){
      const p=m.bank(14.86,12.58,1.06,0x719f50,M.rock);
      p.turn([[-.12,5.39,C.pine],[1.13,5.19,C.white],[4.74,5.29,0x2d99ad]],m.n(21,14,9),M.glass);
      p.at(0,4.71,0).dome(5.36,5.36,7.16,0x64ced5,0xffd66a);
      for(let i=0;i<6;i++){
        const f=p.at(0,0,0,i*TAU/6).at(0,0,6.41);
        f.at(0,0,0).dome(3.26,4.74,4.92,0xee72a8,C.white,M.glass,6);
        if(m.mid)f.at(0,.11,4.68).arch(1.1,2.56,.36,.91,C.white,M.metal);
        if(m.near)f.at(2.84,.04,1.14).grass(1.94,C.moss);
      }
    },
    echo(m){
      const p=m.bank(5.71,3.77,.67,0x45723b,M.rock);
      foliage(p.at(-1.81,0,.54),4.21,0x38874b);
      foliage(p.at(1.81,0,-.68,2.31),3.38,0x4ab35a);
      p.at(0,0,2.16).grass(1.21,C.leaf);
    },
  });

  function hammock(m,l,h,c){
    const n=m.n(13,8,5);
    const p=(u,v)=>[l*(u-.5),h-1.42*sin(PI*u)+.33*Math.abs(v)*sin(PI*u),.91*v*Math.pow(sin(PI*u),.71)];
    for(const s of both){
      for(let i=0;i<n;i++){
        const a=i/n,b=(i+1)/n;
        if(!i)m.tri(p(0,0),p(b,s),p(b,0),c,M.fabric);
        else if(i+1===n)m.tri(p(a,0),p(a,s),p(1,0),c,M.fabric);
        else m.quad(p(a,0),p(a,s),p(b,s),p(b,0),c,M.fabric);
        if(m.mid)m.rod(p(a,s),p(b,s),.046,.048,C.bone,M.fabric,4);
        if(m.near&&i>1&&i<n-1)m.rod(p(a,0),p(a,s),.024,.025,C.straw,M.fabric,3);
      }
    }
  }

  record("roots",[4.09,.12,3.76,-.28],{
    stumps(m){
      for(const [x,z,h,r] of [[-5.98,2.36,3.74,1.52],[-1.21,-2.06,6.94,1.98],[5.11,1.04,5.19,1.76],[2.43,5.41,2.22,1.23]]){
        const p=m.at(x,0,z,x);
        p.trunk(h,r);
        p.rod([0,h*.61,0],[r*1.28,h*.83,r*.65],.32*r,.198*r,C.timber,M.wood,m.n(9,7,5),true);
        if(m.mid)p.at(.33*r,h+.034,0).ring(r*.32,r*.32,.052,C.timber,M.wood,true);
        if(m.near)p.at(.43*r,h-.17,.13*r).grass(.87,C.moss);
      }
    },
    hammocks(m){
      for(const [x,z,h] of [[-8.04,-1.34,7.31],[0,2.11,9.33],[8.04,-1.34,8.04]]){
        const p=m.at(x,0,z);
        p.trunk(h,1.26,.06);
        p.at(0,h-.31,0).tree(3.11,0x528934);
      }
      for(const s of both)hammock(m.at(4.02*s,0,.385,s*.406),8.72,s<0?4.13:5.82,s<0?C.orange:C.red);
    },
    fry(m){
      m.silt(-2.33,7.57,6.91,0x514b2a);
      for(let i=-1;i<=1;i++){
        const p=m.at(2.83*i,0,1.39*i,.81*i+.18);
        p.line([[-2.53,-2.62,-1.77],[-2.27,-.82,-.34],[.44,-.38,.67],[1.67,-1.57,1.02],[2.06,-2.75,2.09]],
          .19,C.timber,M.wood,m.n(7,5,4));
        if(m.mid)p.at(-2.41,-2.28,-1.14).grass(1.37);
      }
      m.at(.13,-1.31,0,.72).school(24,0xffbe6a,.83);
    },
    huts(m){
      for(const s of both){
        const p=m.at(s*7.36,0,-.56,s*.26);
        p.trunk(6.7,2.07,.04);
        p.box(0,6.81,0,9.44,.54,8.31,C.timber,M.wood);
        p.at(0,7.04,-.69).hut(7.06,5.94,4.07,s<0?C.teal:0xd98638);
        for(const e of both){
          p.rod([0,2.57,0],[3.77*e,6.71,2.91],.32,.17,C.timber,M.wood);
          p.at(e*3.86,7,2.51).rail(1.63,1.12,3,C.straw);
        }
      }
      m.box(0,6.94,2.08,8.41,.2,1.64,C.oak,M.wood);
      for(const s of both)m.at(0,7.04,2.08+s*.78).rail(7.96,1.21,8,C.straw);
      if(m.mid)for(const x of [-4,0,4])m.at(x,0,6.95).grass(3.51);
    },
    echo(m){
      for(const s of both)m.at(s*4.18,0,0).trunk(s<0?5.39:4.84,1.05);
      hammock(m,8.41,3.74,C.orange);
      if(m.mid)m.at(-4.42,.09,1.16).grass(1.71);
    },
  });

  function breadfruit(m,h){
    m.tree(h,0x37804b,.07);
    for(let i=0;i<4;i++){
      const p=m.at(0,0,0,1.94*i);
      const x=h*.136;
      p.oval(x,h*.48,h*.14,.29,.36,.29,0xcbcc47,M.leaf);
      p.line([[x,h*.59,.12*h],[x,h*.32,.19*h],[x*.69,h*.26,.16*h],[x*.84,h*.17,.14*h]],.057,C.pine,M.leaf);
      if(m.mid)p.at(x,.37*h,.17*h).leaf(1.21,.46,-.31,0x569942);
    }
  }

  record("samoa",[3.94,.37,2.44,-.74],{
    grove(m){
      const p=m.bank(9.61,7.19,1.01,0x72954c,M.rock);
      for(const [x,z,h] of [[-5.11,.41,7.34],[-1.36,-2.41,8.46],[4.33,-.94,8.76],[1.56,2.64,5.31]])breadfruit(p.at(x,0,z,x),h);
      if(m.mid)for(let i=-2;i<=2;i++)p.at(i*2.28,0,3.27).grass(1.81);
    },
    drum(m){
      const p=m.bank(11.12,8.57,1.43,C.sand);
      for(let i=0;i<10;i++){
        const a=(i+.5)*TAU/10;
        p.post(7.33*sin(a),5.41*cos(a),0,5.32,.26,C.timber,M.wood);
      }
      p.at(0,5.16,0).dome(8.63,6.39,4.63,C.straw,C.timber,M.wood,10);
      const d=p.at(0,2.06,0);
      d.rod([-4.19,0,0],[4.19,0,0],1.29,1.29,C.wood,M.wood,m.n(13,9,6),true);
      for(const s of both){
        d.at(4.19*s,0,0,s*PI*.5).disc(1.12,.09,C.oak,M.wood);
        d.box(2.86*s,-1.65,0,.51,.83,3.17,C.timber,M.wood);
        if(m.mid)d.at(3.46*s,0,0,s*PI*.5).ring(1.31,1.3,.096,C.cream,M.fabric);
      }
      d.box(0,1.29,0,6.16,.06,.24,C.black,M.wood);
      if(m.near)for(const s of both)d.rod([s*.47,1.31,.1],[s*1.64,1.45,.65],.084,.11,C.straw,M.wood,6,true);
    },
    roots(m){
      m.silt(-2.51,7.79,7.71,0x805b30);
      for(let i=0;i<9;i++){
        const p=m.at(0,-2.41,0,i*.68),h=1.43+.61*sin(i);
        p.line([[0,-.36,0],[0,h,1.13],[.73,h-.17,3.81],[-.16,.33,5.04],[.23,-.27,6.41]],
          .22,C.timber,M.wood,m.n(8,6,4));
        if(m.mid)p.at(.39,h-.24,3.22).leaf(.88,.31,-.42,C.leaf);
      }
    },
    cascade(m){
      for(let i=-2;i<=2;i++){
        const x=i*5.09,h=10.76-1.8*Math.abs(i)+1.62*cos(i*3.17);
        const f=m.at(x,0,1.16*i*i-4,i*.18);
        f.rock(4.88,4.19,h,0x664a46,M.rock,.09);
        f.at(0,0,2.29).fall(4.23,h+.03,4.44,0x98dccf);
        if(m.mid)f.at(-.46,h-.09,-.37).grass(2.08);
      }
      for(const s of both)m.at(s*8.46,0,6.11).bank(4.71,3.83,1.07,0x615044,M.rock).palm(7.17,C.leaf,-.17*s);
    },
    echo(m){
      const p=m.bank(6.31,4.97,1.13,C.sand);
      breadfruit(p.at(-1.58,0,.64),4.93);
      p.at(2.56,0,-.63).grass(2.31);
    },
  });

  function cloves(m,h){
    m.tree(h,0x346d38,.015);
    for(let i=0;i<5;i++){
      const p=m.at(h*.23*cos(i*2.41),h*(.53+.05*(i%3)),h*.22*sin(i*2.41),i*2.41);
      for(const s of both){
        p.rod([0,0,0],[s*.21,.48,.12],.06,.091,0x8c412d,M.wood,4);
        p.bead(s*.21,.53,.12,.17,.22,.17,0xe54432,M.leaf);
        if(m.mid)p.at(0,0,0,.89*s).leaf(.79,.21,.34,0x619c41);
      }
    }
  }

  record("zanzibar",[2.81,.18,4.15,-.67],{
    cloves(m){
      const p=m.bank(9.67,6.84,1.22,0x8b9b44,M.rock);
      for(const [x,z,h] of [[-5.21,.55,6.61],[-2.02,-2.23,7.21],[1.89,-1.18,8.39],[5.46,1.13,6.11]])cloves(p.at(x,0,z,x),h);
      p.at(-.87,0,3.19).rock(2.27,1.82,.81,C.stone);
      p.at(-.77,.81,3.41,1.03).bird(2.08);
    },
    store(m){
      const p=m.quay(17.39,10.43,1.02,C.sand);
      p.house(13.54,7.47,7.23,0xeecea6,0xc55a41,C.teal);
      for(const s of both){
        const f=p.at(0,0,3.76*s,s===1?0:PI);
        f.box(0,3.71,.96,14.54,.31,2.16,0x653021,M.wood);
        f.at(0,3.83,1.89).rail(14.16,1.21,19,C.timber);
        f.at(0,3.86,1.74).arcade(5,13.43,2.97,.46,0x663121,M.wood);
        for(let i=-2;i<=2;i++){
          f.rod([i*2.68,.74,.02],[i*2.68,3.73,1.91],.14,.201,C.timber,M.wood);
          if(m.mid)f.at(i*2.68,4.41,1.99).ring(.42,.42,.094,0xd18d56,M.wood);
        }
      }
      if(m.near)for(let i=-5;i<=5;i++)p.box(i*1.16,.74,4.21,.86,1.46,1.06,i%2?C.oak:C.wood,M.wood);
    },
    fruit(m){
      m.silt(-2.22,7.19,7.22,0xc0a276);
      for(let i=0;i<3;i++){
        const a=i*TAU/3+.21,p=m.at(3.61*sin(a),-1.8,3.61*cos(a),a);
        p.turn([[-.52,1.37,C.wood],[0,2.29,C.straw],[0,2.06,C.oak],[-.36,1.48,C.oak]],m.n(17,11,7),M.wood);
        if(m.mid) p.ring(2.13,2.13,.098,C.timber,M.wood,true);
        if(m.near)for(let j=0;j<9;j++)p.at(0,0,0,j*TAU/9).rod([0,-.45,1.48],[0,0,2.28],.059,.064,C.straw,M.wood,4);
        for(let j=0;j<m.n(16,11,7);j++){
          const r=j<10?1.32:.57;
          p.oval(r*sin(j*2.4),j<10?.09:.52,r*cos(j*2.4),.37,.46,.39,[C.red,C.gold,0x80a837][i]);
        }
      }
    },
    lateen(m){
      const p=m.at(-5.96,0,-3.91,.73);
      p.bank(7.34,6.21,.99,0x5c5131,M.rock);
      for(const x of [-3.88,.18,3.61]){
        const t=p.at(x,0,.53*cos(x),x);
        t.trunk(5.74,1.31);
        t.at(0,4.1,0).tree(5.98,0x337736);
      }
      const f=m.at(4.13,0,4.62,1.23),b=f.float(13.61,3.69,.75);
      b.hull(13.61,3.69,1.42,C.timber,.83,C.oak);
      b.post(0,-.12,1.29,12.42,.16,C.timber,M.wood,.11);
      const a=[0,2.49,5.61],d=[0,13.48,-4.79],c=[.41,2.84,-5.51];
      b.rod(a,d,.124,.088,C.oak,M.wood,6,true);
      b.sail(a,d,c,0xffedc4,1.16);
      if(m.mid)b.line([[0,1.42,-5.92],d,[0,1.47,5.71]],.043,C.cream,M.fabric);
      f.cleat(b,-4.52,1.57,2.63);
    },
    echo(m){
      const p=m.bank(5.9,4.64,.96,0x859946,M.rock);
      cloves(p.at(-1.79,0,0),4.86);
      cloves(p.at(1.34,0,.43),3.67);
      p.at(.37,0,2.31,1.09).bird(1.19);
    },
  });
})();

(() => {
  "use strict";
  // T08 — air stations, naval depots and serviced winter harbours.
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;

  // Blade sections twist on their way out from the spindle. A salvaged
  // blade uses the same profile as the complete breaker screw.
  function screw(m,r,n=4,count=n){
    const c=0xbd873d;
    m.post(0,0,-.17*r,.22*r,.15*r,c,M.metal,.114*r);
    const steps=m.n(8,5,3);
    for(let i=0;i<count;i++){
      const blade=m.at(0,0,0,i*TAU/n);
      const p=(j,s,t)=>{
        const u=j/steps,v=s*r*(.068+.197*sin(PI*u));
        return [v+.195*r*u*u,t*.026*r+v*(.76-.83*u),r*(.11+.87*u)];
      };
      for(let j=0;j<steps;j++)for(const s of both){
        blade.quad(p(j,s,s),p(j,-s,s),p(j+1,-s,s),p(j+1,s,s),c,M.metal);
        blade.quad(p(j,s,s),p(j,s,-s),p(j+1,s,-s),p(j+1,s,s),0xe2bb77,M.metal);
      }
      blade.quad(p(steps,-1,-1),p(steps,1,-1),p(steps,1,1),p(steps,-1,1),c,M.metal);
    }
  }

  function slip(m,w,d,h){
    for(const s of both){
      const f=m.at(s*w*.42,0,0,s*PI*.5);
      const p=f.quay(d,w*.16,h,0x738b98);
      if(m.mid)p.at(0,0,-w*.06).rail(d*.93,1.08,11,C.gold);
      if(m.near)for(let i=-3;i<=3;i++)f.at(d*.14*i,h-.64,-w*.084,PI).ring(.4,.42,.13,C.black);
      p.at(-d*.36*s,0,0).post(0,0,0,h*.93,.19,C.orange);
    }
    const p=m.at(0,0,-d*.366);
    p.box(0,(h-.8)*.5,0,w*.72,h+.8,1.48,C.steel,M.metal);
    p.at(0,h,0).rail(w*.69,.88,7,C.gold);
  }

  record("breaker",[3.16,.19,4.52,.62],{
    icebreaker(m){
      const f=m.at(.13,0,0,.98),p=f.float(19.72,6.52,1.25);
      p.hull(19.72,6.52,2.52,0x175da9,1.44,C.steel);
      p.box(0,3.54,.46,4.87,2.21,9.79,C.bone,M.metal);
      p.at(0,4.56,2.47).wheelhouse(5.47,4.49,2.13,C.orange);
      p.at(0,6.69,2.32).mast(2.62,C.iron);
      for(const s of both){
        p.at(s*2.445,2.66,.47,s*PI*.5).face(9.78,1.92,8,1);
        p.post(s*1.12,-2.61,4.51,6.66,.71,C.gold);
        p.post(s*1.12,-2.61,6.59,7.36,.74,C.iron);
        if(m.mid)p.at(s*2.81,2.57,-1.62,s*PI*.5).rail(11.62,.68,9);
      }
      f.cleat(p,-6.79,2.67,4.38);
    },
    dock(m){
      slip(m,16.76,16.79,4.09);
      m.at(-7.12,3.91,.54).box(0,1.91,0,2.51,3.82,5.51,C.orange,M.metal);
      m.at(-7.12,4.27,.54,PI*.5).at(0,0,1.27).face(5.46,3.47,5,2);
      if(m.mid)for(let i=-2;i<=2;i++)m.box(0,.14,i*2.21,10.63,.43,.84,C.timber,M.wood);
    },
    propeller(m){
      m.silt(-2.33,7.63,6.47,0x54818a);
      const p=m.at(0,-1.47,0,.71);
      p.lean(.11,0,d=>screw(d,5.47,5));
      for(const s of both)m.at(4.79*s,-2.41,.63).rock(2.34,1.79,1.18,C.ice,M.ice);
    },
    slip(m){
      slip(m,20.31,23.91,4.83);
      const p=m.at(0,2.17,-.41);
      p.hull(17.68,6.31,1.97,C.red,1.67,C.steel);
      p.at(0,4.08,1.16).wheelhouse(5.67,5.61,3.16);
      p.at(0,7.22,1.16).mast(4.66,C.iron);
      for(let i=-2;i<=2;i++)m.box(0,.13,i*3.23,14.01,.92,.89,C.wood,M.wood);
      if(m.mid)for(const s of both)p.at(s*2.91,2.01,-.63,s*PI*.5).rail(9.8,.87,9,C.gold);
    },
    echo(m){
      const p=m.quay(10.21,5.91,2.98,0x738b98);
      p.at(0,0,-1.53).rail(9.73,1.18,7,C.gold);
      p.at(-2.51,0,.18).wheelhouse(3.71,3.31,2.49,C.orange);
      if(m.mid)for(const x of [-3.61,-1.24,1.23,3.61])m.at(x,1.47,2.99).ring(.52,.56,.16,C.black);
    },
  });

  function radar(m,h,w){
    m.post(0,0,0,h,.42,C.steel,M.metal,.23);
    const d=m.at(0,h,0).moving(t=>[0,0,0,t*1.04]);
    d.box(0,0,0,w,1.13,.53,C.snow,M.metal);
    d.box(0,.63,0,w+.14,.12,.58,C.red,M.metal);
    if(m.mid)for(let i=-3;i<=3;i++)d.box(w*i*.14,0,.287,.098,1.13,.099,C.steel,M.metal);
    d.oval(0,.87,0,.19,.19,.19,C.red,M.light);
  }

  function sub(m,l,r,c){
    const f=m.float(l,r*2,r*1.13);
    const n=m.n(16,12,8),profile=[[-.5,.09],[-.41,.54],[-.29,.89],[.17,1],[.38,.93],[.47,.62],[.5,.16]];
    const rings=profile.map(([z,s])=>Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      return [r*s*sin(a),r*s*cos(a),z*l,c];
    }));
    f.skin(rings,M.paint);
    for(const s of both){
      f.cap(rings[s<0?0:profile.length-1],[0,0,l*.503*s,c],M.paint,s<0);
      f.box(s*1.2*r,.33*r,-l*.35,1.86*r,.22*r,.126*l,c,M.paint);
      if(m.mid)f.at(s*.46*r,r*1.08,0,s*PI*.5).face(l*.163,r*1.07,3,1,C.black,C.steel);
    }
    f.box(0,1.49*r,0,.92*r,1.4*r,.18*l,c,M.paint);
    f.box(0,.91*r,0,.69*r,.14*r,.63*l,c,M.paint);
    f.box(0,1.94*r,0,2.91*r,.14*r,.054*l,c,M.paint);
    f.post(0,0,2.13*r,2.96*r,.164,C.iron);
    f.rod([0,2.96*r,0],[0,2.96*r,.59*r],.191,.191,C.steel,M.metal,6,true);
    if(m.mid)f.post(0,-l*.058,2.12*r,3.57*r,.073,C.iron);
    return f;
  }

  record("watch",[4.37,-.36,2.72,.84],{
    radar(m){
      const q=m.quay(14.03,9.17,1.09,C.stone);
      for(const x of both)for(const z of both){
        q.rod([x*4.64,0,z*3.11],[x*3.29,4.71,z*2.53],.31,.27,C.steel,M.metal);
        q.rod([x*4.64,0,z*3.11],[-x*3.29,4.71,z*2.53],.148,.13,C.iron,M.metal);
      }
      q.at(0,4.51,0).wheelhouse(8.43,6.13,2.11,C.red);
      radar(q.at(0,6.71,0),1.83,6.34);
      q.at(-5.96,0,0).mast(7.86,C.bone,C.orange);
    },
    submarine(m){
      const f=m.at(0,0,.47,1.26),p=sub(f,21.7,2.17,0x304353);
      f.cleat(p,-6.28,1.96,3.48);
      f.cleat(p,5.81,2.18,3.48);
      m.at(-2.03,0,-6.59).floe(5.23,3.47,1.23);
    },
    cables(m){
      m.silt(-2.57,6.49,7.76,0x38556d);
      for(let i=-2;i<=2;i++){
        const f=m.at(i*1.57,-2.44,0);
        const p=j=>[1.16*sin(j*1.11+i*.32),1.46+.33*cos(j*.57+i*.38),j];
        const pts=Array.from({length:m.n(18,10,6)},(_,k)=>p(10.42*(k/(m.n(18,10,6)-1)-.5)));
        f.line(pts,.16,i===0?C.orange:C.iron,M.metal,m.n(9,6,4));
        for(const z of both){
          const x=p(z*5.21)[0];
          f.post(x,5.01*z,-.31,1.84,.41,C.steel);
        }
      }
    },
    rotor(m){
      const p=m.bank(14.94,12.41,1.44,0x606d74,M.metal);
      p.at(0,.041,0).ring(9.18,9.18,.21,C.gold,M.paint,true);
      for(const x of both)p.box(2.31*x,.081,0,.65,.13,7.86,C.white,M.paint);
      p.box(0,.081,0,4.71,.13,.62,C.white,M.paint);
      rescueRotor(p.at(0,0,-.27,.83));
    },
    echo(m){
      const p=m.floe(6.41,4.6,.81);
      p.wheelhouse(5.42,3.61,2.73,C.red);
      radar(p.at(0,2.83,0),1.87,4.26);
    },
  });

  function fishRack(m,l,h,n){
    const wood=0xb48552;
    for(const s of both)for(const e of both)
      m.rod([s*l*.48,0,e*2.27],[s*l*.48,h,.22*e],.156,.128,wood,M.wood);
    for(const s of both)m.box(0,h-.23,s*.28,l,.21,.22,C.timber,M.wood);
    for(let j=0;j<n;j++){
      const x=l*((j+.5)/n-.5);
      const f=m.at(x,h-.16,.19*sin(j));
      f.rod([0,0,0],[0,-.74,0],.035,.04,C.bone,M.fabric,3);
      f.at(0,-1.29,0,.66*sin(j)).lean(0,-PI*.5,p=>p.fish(2.53,j%2?0xa9aea2:0xcfa765));
      if(m.mid)f.at(0,-1.96,0,.27).box(0,0,0,.26,.23,.14,C.iron);
    }
  }

  record("lofoten",[2.38,.42,3.74,-.55],{
    huts(m){
      for(let j=-1;j<=1;j++){
        const q=m.at(6.01*j,0,1.53*j*j,.13*j);
        q.deck(5.82,8.39,2.03,3).house(5.27,6.61,4.93,0xb32d21,0x3c4652,C.white);
        if(m.mid)q.at(0,2.04,3.89).rail(4.99,.84,4,C.bone);
      }
    },
    nets(m){
      for(const s of both){
        const p=m.at(s*4.82,0,-1.79*s,s*.42).deck(8.34,6.92,1.49,3);
        fishRack(p,7.96,6.11,8);
        for(const e of both)p.at(1.94*e,.77,2.81).ring(.51,.68,.141,C.straw,M.fabric);
        if(m.mid)for(let i=-4;i<=4;i++)p.line([[.79*i,5.97,0],[.82*i,3.49,1.42],[.79*i,.17,2.71]],.027,C.straw,M.fabric,3);
      }
    },
    lights(m){
      m.silt(-2.43,7.26,5.44,0x375469);
      for(const s of both)for(let i=0;i<5;i++){
        const h=-1.11-.61*sin(.93*i);
        const d=m.at(2.06*(i-2),h,s*2.84);
        d.post(0,0,-2.68-h,0,.34,C.steel);
        d.oval(0,.09,0,.34,.29,.34,s<0?C.red:0x58ffbc,M.light);
        if(m.mid)d.at(0,-.12,0).ring(.55,.55,.084,C.iron,M.metal,true);
      }
    },
    naval(m){
      for(const s of both){
        const p=m.at(7.41*s,0,0).deck(6.59,19.94,2.11,4);
        p.at(0,0,-3.39).house(5.61,10.42,5.93,0x526755,0x3f4b4d,C.cream);
        p.at(0,0,6.37).mast(8.36,C.steel,s<0?C.red:C.blue);
        if(m.mid)p.at(-2.97*s,0,0,PI*.5).rail(18.14,1.02,13,C.gold);
      }
      m.at(0,0,-8.04).deck(9.44,3.17,2.11,3).rail(7.91,1.09,7,C.bone);
    },
    echo(m){
      const p=m.deck(9.43,6.26,1.54);
      fishRack(p,8.11,4.67,6);
      if(m.mid)for(const s of both)p.at(s*1.28,.39,-2.6).ring(.66,.65,.162,C.bone,M.fabric,true);
    },
  });

  record("hurghada",[3.76,-.77,2.41,.14],{
    patrol(m){
      m.at(0,0,-4.21).quay(16.74,3.45,1.49,C.sand).rail(15.81,1.36,9,C.teal);
      const f=m.at(.16,0,2.11,1.39),p=f.float(13.45,4.48,.78);
      p.hull(13.45,4.48,1.32,C.bone,.86,C.steel);
      p.at(0,1.28,-.43).wheelhouse(3.61,5.21,2.21);
      p.at(0,3.51,-.47).mast(3.87,C.iron,C.blue);
      for(const s of both){
        const q=p.at(2.11*s,0,-.41,s*PI*.5);
        q.panel(0,1.17,.096,6.67,.31,C.blue);
        if(m.mid)q.at(0,1.34,0).rail(7.08,.67,7,C.navy);
      }
      f.cleat(p,-3.42,1.41,3.93);
    },
    submarine(m){
      const p=m.at(0,0,-5.27).quay(18.79,6.72,1.34,C.sand);
      p.wheelhouse(14.36,4.81,3.21,0x25aca8);
      p.at(-3.92,3.36,.14).dome(2.69,2.49,2.24,0x69c7d7,C.white);
      const f=m.at(1.14,0,3.25,1.45),b=sub(f,13.19,1.92,0xffbd19);
      for(const s of both)for(let i=-2;i<=2;i++){
        const d=b.at(1.74*s,.49,i*1.57,s*PI*.5);
        d.disc(.41,.21,C.navy,M.glass);
        if(m.mid)d.at(0,0,.23).ring(.4,.41,.076,C.cream);
      }
      f.cleat(b,-4.18,1.73,3.26);
    },
    propeller(m){
      m.silt(-2.08,7.44,7.16,0xbdaa79);
      m.at(0,-2.01,.13,.43).rock(6.89,6.04,.61,C.sand,M.sand);
      const p=m.at(1.79,-1.29,-1.16,-.96);
      p.lean(.04,0,d=>screw(d,4.91,4,2));
      if(m.mid)for(let i=0;i<4;i++)m.at(-3.71,-1.48,1.14*i-1.76).grass(.91,0xad6a34);
    },
    rotor(m){
      const f=m.at(-1.61,0,0,-.49);
      // A low rescue hover above the far pontoon. The tail, searchlight
      // and skids share the same motion and stay outside the racing lanes.
      const q=m.at(2.34,10.48,-1.37,1.19).moving(t=>
        [1.32*sin(.41*t),.41*sin(.81*t),1.52*cos(.43*t),.22*sin(.37*t),.04*cos(.41*t),.045*sin(.43*t)]);
      rescueRotor(q);
      q.at(0,1.32,3.25).disc(.37,.31,C.lamp,M.light);
      for(const s of both) q.at(1.81*s,2.57,.14,s*PI*.5).panel(0,0,0,2.19,1.14,C.white,M.paint);
      const p=f.deck(7.36,23.57,1.31,3);
      // Two sealed floats carry the span between the anchoring piles.
      // The broad bands wrap down the sides, readable from water level.
      for(const s of both){
        f.rod([s*2.59,.18,-10.97],[s*2.59,.18,10.97],.83,.83,C.iron,M.metal,m.n(10,8,6),true);
        f.box(s*3.49,.63,0,.37,.79,22.94,0x782d2b,M.metal);
        const end=f.at(s*3.32,0,-10.48);
        end.post(0,0,1.29,4.36,.21,C.red,M.paint);
        end.post(0,0,2.47,3.54,.22,C.white,M.paint);
        end.post(0,0,4.36,4.81,.24,C.lamp,M.light);
        if(m.mid)end.post(0,0,4.79,4.96,.28,C.iron);
      }
      for(let i=-5;i<=5;i++){
        p.box(0,.054,i*2.09,7.21,.112,1.06,i%2?C.white:C.red,M.paint);
        for(const s of both)p.box(3.66*s,-.39,i*2.09,.097,1,1.06,i%2?C.white:C.red,M.paint);
        if(m.mid)for(const s of both)p.oval(3.53*s,.42,i*2.09,.21,.23,.22,C.gold,M.light);
      }
      for(const s of both)p.at(3.51*s,.13,0,PI*.5).rail(22.84,1.19,13,C.bone);
      p.at(0,.11,-8.49).mast(6.92,C.iron,C.red);
      for(let j=0;j<24;j++){
        const a=j*2.39,x=(4.51+1.93*sin(1.76*j))*sin(a),z=10.72+2.01*cos(a);
        f.oval(x,.17,z,1.11,.27,.87,0xacfaff,M.spray);
      }
    },
    echo(m){
      const p=m.at(0,0,.14,.97);
      const b=sub(p,9.46,1.42,0xffbb14);
      for(const s of both)for(const x of [-1.46,0,1.46])b.at(s*1.33,.36,x,s*PI*.5).disc(.27,.12,C.navy,M.glass);
      p.cleat(b,-3,1.4,2.56);
    },
  });

  function rescueRotor(q) {
    for(const s of both){
      q.rod([1.51*s,.27,-2.88],[1.51*s,.27,3.39],.133,.14,C.iron,M.metal);
      for(const z of both)q.rod([1.51*s,.27,1.48*z],[.91*s,1.82,z],.13,.131,C.iron,M.metal);
    }
    q.oval(0,2.61,.62,2.03,1.96,3.93,C.orange);
    q.oval(0,3.11,2.64,1.73,1.23,2.19,C.glass,M.glass);
    q.rod([0,2.31,-.34],[0,3.67,-9.41],1.21,.38,C.orange,M.paint,q.n(10,8,5),true);
    q.box(0,4.19,-9.16,.39,3.17,1.91,C.orange,M.paint);
    q.post(0,0,4.26,5.71,.24);
    const rotor=q.at(0,5.49,0).moving(t=>[0,0,0,7.79*t]);
    for(let i=0;i<4;i++)rotor.at(0,0,0,i*PI*.5).box(0,0,4.11,.41,.13,8.17,C.black,M.metal);
    if(q.mid)q.at(.27,4.42,-9.4,PI*.5).moving(t=>[0,0,0,0,0,-13*t]).box(0,0,0,2.96,.21,.11,C.black,M.metal);
  }

  function aeroplane(m,seaplane){
    const c=seaplane?C.gold:0xdd432c;
    const fuselage=m.at(0,seaplane?2.16:1.47,0);
    const span=seaplane?8.71:7.08,tail=seaplane?-7.24:-5.61;
    fuselage.lean(PI*.5,0,q=>{
      q.turn([[tail-.43,.084,c,0,-.52],[tail+.57,.43,C.bone,0,-.51],[tail*.47,.88,C.bone,0,-.14],
        [-1.57,1.18,C.white],[2.26,1.18,C.white],[4.19,.88,c],[5.23,.56,c],[5.57,.14,c]],m.n(13,9,6),M.paint);
    });
    fuselage.oval(0,.53,3.36,.98,.79,1.42,C.navy,M.glass);
    fuselage.box(0,.66,tail+.38,5.57,.21,1.59,c,M.paint);
    const profile=(x,y,z)=>[x,y,tail+z];
    fuselage.quad(profile(-.12,.51,-.26),profile(.12,.51,-.26),profile(.12,3.18,-.34),profile(-.12,3.18,-.34),C.white,M.paint);
    fuselage.quad(profile(-.12,.52,2.41),profile(.12,.52,2.41),profile(.12,3.18,.41),profile(-.12,3.18,.41),c,M.paint);
    fuselage.box(0,3.19,tail+.031,.32,.11,.82,C.white);
    for(const s of both){
      fuselage.quad(profile(.12*s,.52,2.41),profile(.12*s,.51,-.27),profile(.12*s,3.18,-.34),profile(.12*s,3.18,.41),c,M.paint);
      // The wings taper in chord and thickness and clear both nacelles.
      const wing=(u,y,v)=>[u*s*span,.84+.22*u+y*(.24-.12*u),.76-.34*u+v*(1.72-.88*u)];
      const left=m.mid?[.06,.82,.91,1]:[.06,1];
      for(let j=1;j<left.length;j++){
        const a=left[j-1],b=left[j],shade=j===2?C.white:c;
        for(const v of both){
          fuselage.quad(wing(a,v,-1),wing(a,v,1),wing(b,v,1),wing(b,v,-1),shade,M.paint);
          fuselage.quad(wing(a,-1,v),wing(a,1,v),wing(b,1,v),wing(b,-1,v),shade,M.paint);
        }
      }
      fuselage.quad(wing(1,-1,-1),wing(1,-1,1),wing(1,1,1),wing(1,1,-1),c,M.paint);
      fuselage.bead(s*span,1.07,.91,.11,.11,.16,s<0?C.red:0x42eb9f,M.light);
      const d=fuselage.at(s*3.11,.66,.99);
      d.oval(0,0,.12,.67,.67,1.89,C.iron,M.metal);
      d.at(0,0,1.81).disc(.39,.43,C.bone);
      const rotor=seaplane?d.at(0,0,2.08).moving(t=>[0,0,0,0,0,18*t]):d.at(0,0,2.08);
      rotor.box(0,0,0,.19,3.29,.11,C.black,M.metal);
      if(m.mid){
        for(const v of both) rotor.box(0,v*1.52,0,.21,.23,.14,C.lamp,M.paint);
        for(let i=-1;i<=1;i++)fuselage.at(s*1.11,.07,.07+1.26*i,s*PI*.5).disc(.39,.127,C.navy,M.glass);
      }
      if(seaplane){
        const f=m.at(s*1.81,0,.31);
        f.oval(0,.12,0,.61,.66,4.77,c);
        for(const i of both)f.rod([0,.41,i*2.43],[-s*.91,1.94,i*2.41],.113,.104,C.iron,M.metal);
        f.rod([0,.55,-.34],[3.32*s,2.97,-.11],.099,.098,C.steel,M.metal);
      }else{
        m.at(s*1.21,.367,.11,s*PI*.5).disc(.37,.32,C.black);
        m.rod([s*1.37,.31,.11],[s*.74,1.29,.29],.11,.118,C.steel,M.metal);
      }
    }
  }
  function tower(m,h){
    m.turn([[-.81,2.14,C.steel],[.62*h,1.56,0xaa8872],[.71*h,3.43,C.cream],[.95*h,3.63,C.glass],
      [h,3.81,C.red]],m.n(12,9,6),M.metal,false);
    if(m.mid)for(let i=0;i<10;i++){
      const a=i*TAU/10;
      m.rod([3.44*cos(a),.71*h,3.44*sin(a)],[3.71*cos(a),.96*h,3.71*sin(a)],.098,.097,C.steel,M.metal);
    }
    m.post(0,0,h,h+1.36,.099,C.iron);
    m.oval(0,h+1.41,0,.19,.16,.19,C.red,M.light);
  }

  record("arenas",[2.47,.13,3.72,-.63],{
    hangar(m){
      const p=m.quay(17.86,14.06,1.14,0x827974);
      p.at(0,0,-2.31).arch(7.74,7.41,.67,8.97,C.steel,M.metal);
      if(m.mid)for(const z of [-6.71,-2.36,2.13])p.at(0,0,z).arch(7.56,7.32,1.04,.41,C.iron,M.metal);
      aeroplane(p.at(0,.01,1.21),false);
    },
    control(m){
      const p=m.bank(8.74,6.21,.81,C.stone,M.rock);
      p.at(.71,0,0).lean(.16,-.23,q=>tower(q,9.43));
      p.at(-4.84,0,.42).rock(2.28,2.11,2.81,C.iron);
      if(m.mid)p.at(-3.17,0,-2.24).mast(6.39,C.iron,C.orange);
    },
    runway(m){
      m.footing(-1.35,7.84,12.43,C.iron);
      for(let i=-2;i<=2;i++){
        m.box(0,-1.29,i*2.42,.49,.14,1.49,C.white,M.paint);
        for(const s of both){
          const p=m.at(3.66*s,-1.32,i*2.42);
          p.post(0,0,0,.48,.176,C.gold);
          p.oval(0,.51,0,.24,.21,.21,s<0?C.red:C.cyan,M.light);
          if(m.near)p.at(0,.13,0).ring(.41,.41,.069,C.steel,M.metal,true);
        }
      }
    },
    seaplane(m){
      const f=m.orbit(6.51,15.2,.26,12.41,4.84,.58);
      aeroplane(f,true);
      for(const s of both){
        const p=f.at(s*1.81,0,.34);
        p.wake(8.82,1.18,7.19);
        if(m.mid) for(let j=0;j<m.n(6,3,0);j++){
          const x=s*(.62+.23*j);
          p.oval(x,.19,-2.14-1.11*j,.43,.33,.79,C.white,M.spray);
        }
      }
    },
    echo(m){
      m.quay(9.47,7.26,1.04,C.stone).at(0,0,-.48).lean(.04,.11,p=>tower(p,4.29));
    },
  });
})();

(() => {
  "use strict";
  // T09 — from oxidised strata to the North Sea platforms.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  const ore=0xbc663a,oxide=0x5ca68c;

  function copper(m,r,h){
    const n=m.n(9,7,5);
    m.turn([[-.87,r*.84,0x552d2c],[.23*h,r,ore],[.44*h,r*.87,0x7d3b2b],[.49*h,r*.88,oxide],
      [.56*h,r*.89,oxide],[.62*h,r*.88,ore],[h,r*.49,0xe29b52,r*.09]],n,M.rock,false);
    if(m.mid)for(let i=-1;i<=1;i++){
      const p=m.at(0,0,0,.81*i+.37);
      p.line([[.26,.15*h,r*.94],[.17,.23*h,r],[.11,.42*h,r*.88],[-.12,.53*h,r*.89]],
        .087,oxide,M.rock,4);
    }
  }

  record("copper",[3.07,.62,4.27,-.49],{
    ore(m){
      copper(m.at(-3.64,0,-1.23),5.14,8.29);
      copper(m.at(3.21,0,.46,.91),5.61,6.42);
      copper(m.at(-.84,0,4.31,-.42),3.12,3.83);
      if(m.mid)for(const s of both)m.at(6.47*s,.1,3.36).grass(1.86,C.straw);
    },
    shed(m){
      const p=m.quay(17.64,11.37,1.21,C.stone);
      p.at(-3.41,0,-1.04).house(8.81,7.44,6.18,0x8c4d2c,0x5b3931,C.iron);
      for(const s of both){
        p.rod([1.51,0,3.42*s],[4.46,7.61,.87*s],.32,.23,C.iron,M.metal);
        p.rod([7.47,0,3.42*s],[4.46,7.61,.87*s],.32,.23,C.iron,M.metal);
        p.box(4.46,6.94,s*.79,4.06,.31,.51,C.rust,M.metal);
      }
      const q=p.at(4.41,7.68,0);
      q.moving(t=>[0,0,0,0,0,.54*t]).wheel(2.12,1.36,9,ore,M.metal);
      q.line([[-6.3,-1.4,0],[-1.42,1.61,0],[.64,2.1,0],[2.11,.04,0],[2.12,-6.27,0]],.081,C.black);
      p.at(6.53,.84,.19).reel(.84,1.21);
    },
    oreRail(m){
      m.footing(-1.704,9.81,11.99,0x854d38);
      for(const s of both){
        const q=m.at(2.23*s,-1.72,0,.13*s);
        q.railBed(11.04,2.33,C.rust);
        if(m.mid)for(let i=-2;i<=2;i++)
          q.at(1.52*s,.31,i*2.15).rock(.68,.76,.47+.23*cos(i*2.1),i%2?ore:oxide);
      }
    },
    tailings(m){
      for(let j=0;j<9;j++){
        const a=j*TAU/9,h=4.83+2.74*cos(3*a);
        copper(m.at(0,0,0,a).at(0,0,10.74),5.26,h);
      }
      const n=m.n(22,16,10);
      m.turn([[-.89,6.41,0x225649],[.06,6.61,0x38836e],[.16,6.51,0x86cdb7]],n,M.glass);
      m.line([[-9.14,-.38,-2.16],[-8.26,6.49,-2.07],[-5.71,7.81,-2.09],[-2.86,7.82,-2.13],
        [-2.86,4.63,-2.13]],.94,C.rust,M.metal,m.n(13,9,6));
      m.post(-2.86,-2.13,.01,4.7,.58,0x86d4bc,M.falls,.51);
      if(m.mid)m.at(-2.86,.19,-2.13).ring(1.19,1.07,.16,C.white,M.spray,true);
    },
    echo(m){
      copper(m.at(-1.77,0,.16,.28),4.09,4.62);
      copper(m.at(2.78,0,-.52),3.44,3.54);
      m.at(-.33,.12,3.94).grass(1.44,C.straw);
    },
  });

  function cargo(m,x,y,z,c){m.at(x,y,z).container(6.08,2.47,2.59,c);}
  record("docklands",[2.76,.36,3.66,-.81],{
    containers(m){
      const p=m.quay(19.44,9.12,1.38,C.stone);
      const palette=[0xbb392b,0x287a91,0xf2a331,0xc35726];
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const count=1+(i+1+j*j)%3;
        for(let k=0;k<count;k++)cargo(p,i*6.22,k*2.6,j*2.66,palette[(i+j*2+3+k)%4]);
      }
    },
    tug(m){
      const f=m.at(0,0,0,-1.14),p=f.float(17.41,6.09,1.14);
      p.tug(17.41,6.09,C.orange);
      p.at(0,1.54,-6.24).at(0,.62,0).reel(.62,2.21,C.red);
      f.cleat(p,-8.51,1.72,4.21);
    },
    boxes(m){
      m.silt(-2.66,7.51,7.68,0x4e6766);
      for(const [x,z,c,a] of [[-2.46,2.29,C.red,.34],[1.17,-2.91,C.teal,-.24],[3.77,1.31,C.gold,1.14]]){
        m.at(x,-2.74,z,a).container(5.47,2.28,2.46,c);
        if(m.mid)m.at(x-.41,-.36,z,a).grass(.29,C.moss);
      }
    },
    crane(m){
      const q=m.quay(25.71,13.43,1.42,C.concrete);
      for(const s of both){
        const x=s*8.46;
        for(const z of both)q.rod([x,0,4.76*z],[x,10.07,1.81*z],.63,.43,C.orange,M.metal,5,true);
        q.box(0,10.38,1.81*s,24.94,1.73,.79,C.orange,M.metal);
        q.box(x,11.84,0,1.12,5.63,1.24,C.rust,M.metal);
        q.line([[1.18*s,10.94,0],[x,14.61,0],[11.68*s,10.88,0]],.134,C.iron);
        if(m.mid)q.at(0,11.21,1.81*s).rail(24.37,.96,14,C.bone);
      }
      const d=q.at(-1.69,0,0);
      d.box(0,9.79,0,7.41,.84,4.51,C.navy,M.metal);
      d.at(0,7.51,1.79).wheelhouse(3.18,2.51,1.93,C.gold);
      for(const s of both)for(const z of both)d.post(2.93*s,1.06*z,5.36,9.41,.084,C.iron);
      d.box(0,5.09,0,6.69,.67,2.71,C.gold,M.metal);
      cargo(d,0,2.23,0,0xb33524);
      cargo(q,6.51,0,-2.91,C.blue);
      if(m.near)q.ladder(-8.42,1.01,0,10.59);
    },
    echo(m){
      const q=m.quay(9.86,7.13,1.23,C.stone);
      cargo(q,-1.27,0,-1.5,C.red);cargo(q,.34,0,1.23,C.gold);cargo(q,-.74,2.59,-1.44,C.blue);
    },
  });

  function bergenStore(m,c){
    m.box(0,3.09,0,5.62,6.18,7.46,c,M.wood);
    m.at(0,6.21,0).roof(5.93,8.02,2.71,C.iron,M.rock,.96);
    for(const s of both){
      const f=m.at(0,0,3.75*s,s<0?PI:0);
      f.at(0,6.16,0).wedge(5.47,2.58,.15,c);
      f.face(5.37,6.19,3,2,C.navy,C.bone);
      f.box(0,2.43,.13,1.46,4.89,.16,tint(c,.67),M.wood);
      f.box(0,7.48,.57,.21,.23,2.31,C.timber,M.wood);
      f.rod([0,7.45,1.59],[0,2.34,1.59],.046,.047,C.timber,M.fabric,4);
      if(m.mid){
        f.at(0,7.14,1.58).disc(.28,.164,C.iron,M.metal);
        f.at(0,2.14,1.62).ring(.23,.27,.078,C.gold);
      }
      m.at(2.81*s,0,0,s*PI*.5).face(7.43,6.18,4,2);
    }
  }

  record("bergen",[3.54,-.54,2.44,.14],{
    sheds(m){
      const p=m.deck(18.14,11.46,1.49,5);
      const colors=[C.straw,0xba3c29,0xf1dfbc];
      for(let i=-1;i<=1;i++)bergenStore(p.at(i*5.96,0,0),colors[i+1]);
      if(m.mid)p.at(0,0,5.59).rail(16.46,.86,13,C.bone);
    },
    tug(m){
      const f=m.at(-.41,0,.78,1.41),p=f.float(13.37,4.81,.87);
      p.tug(13.37,4.81,0x16736e);
      f.cleat(p,5.41,1.69,3.34);
      m.at(-3.81,0,-5.76).deck(9.48,4.36,1.83,3).at(0,0,0).mast(6.07,C.bone,C.red);
    },
    beams(m){
      m.silt(-2.62,7.82,7.21,0x425c54);
      for(const z of [-1,0,1])for(const x of both)m.post(4.86*x,3.26*z,-2.89,-.22,.41,C.timber,M.wood);
      for(let j=-1;j<=1;j++){
        const d=m.at(0,0,j*3.21);
        d.rod([-4.89,-2.09,0],[4.89,-.51,0],.26,.21,C.oak,M.wood,m.n(9,7,5));
        d.rod([-4.89,-.73,.51],[4.89,-2.04,.5],.26,.21,C.timber,M.wood,m.n(9,7,5));
        if(m.mid)for(const s of both)d.box(s*4.86,-1.34,.24,.43,1.94,.97,C.iron,M.metal);
      }
    },
    crane(m){
      const p=m.deck(23.77,13.16,1.97,6,C.oak);
      for(const z of both){
        const f=p.at(-3.67,0,1.32*z);
        for(const s of both)f.rod([3.67*s,0,0],[0,12.58,0],.39,.31,C.timber,M.wood);
        f.rod([-4.89,4.76,0],[12.88,10.17,0],.44,.29,C.oak,M.wood);
        f.line([[-4.89,4.76,0],[0,12.58,0],[12.88,10.17,0],[12.88,3.74,0]],.087,C.iron);
      }
      p.at(-3.67,12.49,0).wheel(1.31,2.61,7,C.oak);
      p.at(-6.48,1.41,0).reel(1.38,2.41,C.iron);
      for(let j=-1;j<=1;j++)p.rod([9.16+j*.62,3.31,-3.11],[9.16+j*.62,3.31,3.11],.36,.31,C.oak,M.wood,7,true);
      if(m.mid)for(const s of both)p.at(9.17,3.34,s*1.36).ring(1.06,.67,.092,C.iron);
    },
    echo(m){
      const f=m.at(0,0,.29,.88),p=f.float(10.73,3.74,.81);
      p.hull(10.73,3.74,1.23,0x16736e,.81);
      p.at(0,1.23,.41).wheelhouse(2.97,4.19,2.21);
      p.post(0,-2.43,1.27,4.61,.48,C.black);
      for(const s of both)for(let i=-1;i<=1;i++)p.at(1.79*s,.94,i*2.15,s*PI*.5).ring(.41,.43,.13,C.black);
      f.cleat(p,5.42,1.42,2.73);
    },
  });

  function pipeLoop(m,l,h,c){
    const x=l*.5;
    m.line([[-x,-.83,0],[-x,h-.82,0],[-x+.79,h,0],[x-.74,h,0],[x,h-.76,0],[x,-.83,0]],.52,c,M.metal,m.n(10,8,6));
    for(const s of both){
      m.post(x*s,0,1.18,1.57,.76,C.iron);
      if(m.mid)m.rod([s*.62*x-.17,h,0],[s*.62*x+.17,h,0],.64,.63,C.steel,M.metal,m.n(10,8,6),true);
      if(m.near)for(let i=0;i<6;i++)m.post(x*s+.66*sin(i*TAU/6),.66*cos(i*TAU/6),1.53,1.73,.067,C.steel);
    }
  }

  function pump(m,phase){
    for(const z of both)for(const s of both)m.rod([s*2.61,0,z*1.41],[0,5.51,.59*z],.24,.17,C.steel,M.metal);
    const jack=m.at(0,5.47,0).moving(t=>[0,0,0,0,0,.24*sin(1.63*t+phase)]);
    jack.box(0,0,0,10.49,.63,1.46,C.orange,M.metal);
    jack.box(5.11,-.41,0,1.48,3.71,1.77,C.rust,M.metal);
    jack.box(-4.37,-.67,0,1.81,1.73,2.67,C.iron,M.metal);
    m.post(4.99,0,0,2.96,.51,C.steel);
    // Polish rod slides inside the cylinder. Keep its lower endpoint
    // inside the wellhead through the entire stroke.
    const rod=m.moving(t=>{
      const a=.24*sin(1.63*t+phase);
      return [5.11*cos(a)+.98*sin(a),5.47+5.11*sin(a)-.98*cos(a),0];
    });
    rod.post(0,0,-3.01,.22,.11,C.steel);
  }

  record("stavanger",[3.41,.24,4.05,-.46],{
    pipes(m){
      for(let j=-1;j<=1;j++)pipeLoop(m.at(0,0,j*3.27,.13*j),14.71-j*1.21,6.27-j*2.02,[C.iron,C.steel,C.orange][j+1]);
      m.at(0,0,.36).deck(7.21,11.73,1.86,3).at(0,0,4.64).rail(6.67,1.06,5,C.gold);
    },
    pumps(m){
      const p=m.quay(18.56,13.71,1.52,C.iron);
      pump(p.at(-1.56,0,3.31,.11),0);
      pump(p.at(.86,0,-3.09,PI+.06),1.64);
      if(m.mid)for(const s of both)p.at(0,0,s*6.47).rail(17.49,1.19,14,C.gold);
    },
    riser(m){
      m.silt(-2.48,7.73,7.72,0x766c62);
      m.post(0,0,-2.92,-.54,1.54,C.rust);
      m.post(0,0,-1.08,-.37,2.48,C.steel);
      m.post(0,0,-.38,-.31,1.36,C.black);
      for(let i=0;i<6;i++){
        const f=m.at(0,0,0,i*TAU/6);
        f.post(0,2.07,-1.19,-.19,.18,C.iron);
        f.line([[0,-1.71,0],[0,-1.71,3.49],[1.07,-2.14,4.39],[1.36,-2.4,6.13]],.24,C.gold,M.metal,m.n(8,6,4));
        if(m.near)f.at(0,-.37,2.07).ring(.31,.31,.09,C.iron,M.metal,true);
      }
    },
    platform(m){
      const p=m.at(0,6.21,0);
      p.box(0,-.59,0,22.69,1.24,15.77,C.orange,M.metal);
      for(const s of both)for(const z of both){
        m.post(8.49*s,5.46*z,-.92,6.26,1.31,C.rust);
        m.rod([8.49*s,0,5.46*z],[-8.49*s,5.89,5.46*z],.26,.24,C.steel,M.metal);
      }
      p.at(-5.96,0,-1.06).wheelhouse(8.31,8.63,4.26,C.steel);
      p.at(-6.39,4.41,-1.37).mast(5.74,C.iron,C.red);
      for(const s of both){
        p.at(0,.02,7.37*s).rail(21.83,1.14,17,C.bone);
        p.post(5.81,2.47*s,0,7.34,2.14,C.bone,M.metal);
        p.post(5.81,2.47*s,6.99,7.59,2.19,C.orange);
      }
      if(m.mid)p.at(.53,1.72,-.56).reel(1.72,3.44,C.iron);
    },
    echo(m){
      pipeLoop(m.at(0,0,-1.37),9.62,4.81,C.steel);
      pipeLoop(m.at(0,0,1.49),8.09,3.12,C.orange);
    },
  });
})();

(() => {
  "use strict";
  // T10 — northern soundings, oak ships and lookout points.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;

  function shield(m,r,c){
    m.disc(r,.11,c,M.wood);
    m.at(0,0,.098).disc(r*.28,.14,C.gold,M.metal);
    if(m.mid)m.at(0,0,.129).ring(r,r,.069*r,C.straw,M.metal);
    if(m.near)for(const s of both)m.box(0,s*.58*r,.118,.112*r,.64*r,.044,C.straw,M.wood);
  }
  function prow(m,h,c){
    const p=(u,v)=>[0,h*u,h*v];
    m.line([p(0,0),p(.18,.37),p(.56,.59),p(.83,.54),p(.93,.68),p(.85,.89)],.086*h,c,M.wood,m.n(9,7,5));
    m.rod(p(.89,.59),p(1.11,.41),.083*h,.017*h,C.straw,M.wood,5);
    for(const s of both){
      m.oval(.076*h*s,.94*h,.68*h,.035*h,.036*h,.051*h,C.gold);
      if(m.mid)m.bead(.101*h*s,.941*h,.68*h,.014*h,.022*h,.027*h,C.black);
    }
    if(m.near)m.rod(p(.78,.69),p(.73,.88),.041*h,.019*h,C.oak,M.wood,4);
  }

  function longship(m,l,b,h,n,rig){
    const boat=m.float(l,b,.76),count=m.n(18,14,9);
    const sections=[];
    for(const [y,w,c] of [[-.78,.39,C.timber],[.13,.91,0x964e2e],[h*.83,1,C.timber],[h,1,C.oak]]){
      const row=[];
      for(const s of both)for(let i=0;i<count;i++){
        const u=(i/(count-1)*2-1)*s;
        row.push([s*w*b*(.052+.454*(1-u*u)),y+.62*h*u**4,u*l*.5,c]);
      }
      sections.push(row);
    }
    boat.skin(sections,M.wood);
    boat.cap(sections[0],[0,-.78,0,C.timber],M.wood,true);
    boat.cap(sections.at(-1),[0,h,0,C.oak],M.wood);
    for(const s of both){
      const f=boat.at(0,h*1.35,s*l*.419,s===1?0:PI);
      prow(f,s>0?h*2.39:1.88*h,C.oak);
      for(let j=0;j<n;j++){
        const u=(j/(n-1)-.5)*1.13;
        const q=boat.at(s*b*(.519-.452*u*u),h+.62*h*u**4,u*l*.5,s*PI*.5-.211*u*s);
        shield(q,.33*l/n,j%2?C.straw:0xbe3724);
      }
    }
    if(rig){
      boat.post(0,0,h,8.64,.144,C.timber,M.wood,.098);
      boat.at(0,7.99,0).flag(.76,0xdc2a24);
      const canvas=boat.at(0,0,0,-.81);
      canvas.box(0,7.43,0,7.66,.19,.22,C.wood,M.wood);
      for(let i=0;i<7;i++){
        const c=i%2?C.cream:0xc9382b,x=i-3.5;
        const p=(j,y)=>[x+j,7.41-4.81*y,1.42*sin(y*PI)];
        const steps=m.n(7,4,2);
        for(let j=0;j<steps;j++){
          const a=j/steps,b=(j+1)/steps;
          canvas.quad(p(0,a),p(0,b),p(1,b),p(1,a),c,M.fabric);
        }
      }
      if(m.mid)for(const s of both)boat.rod([0,8.23,0],[0,2.14,s*l*.46],.049,.056,C.bone,M.fabric,4);
    }
    return boat;
  }

  record("fjord",[4.21,.46,3.15,-.67],{
    longship(m){
      const f=m.at(0,0,0,1.23),b=longship(f,16.18,4.23,1.53,9,true);
      f.cleat(b,-6.57,1.93,3.18);
    },
    lodge(m){
      const p=m.bank(12.32,8.81,1.29,0x6a7645,M.rock);
      const t=p.at(0,0,0,PI*.5);
      t.hut(8.27,16.81,4.74,0x9b2c21,0x648330,.96);
      for(const s of both){
        const f=t.at(4.136*s,0,0,s*PI*.5);
        for(let i=-3;i<=3;i++){
          shield(f.at(i*2.19,3.64,.068),.74,i%2?C.straw:0x9d3031);
          f.box(i*2.18,1.61,.086,.23,3.22,.19,C.timber,M.wood);
        }
        f.box(0,1.63,.19,2.07,3.26,.24,0x5c3122,M.wood);
      }
      p.post(4.11,0,5.63,9.34,.53,C.stone,M.rock);
    },
    runes(m){
      m.footing(-1.16,10.63,10.52,0x645e51);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const q=m.at(i*3.59,-.41,j*3.51,.049*sin(i+j));
        q.box(0,-.41,0,3.38,.81,3.31,tint(0x929486,1+.11*cos(i*3+j)),M.rock);
        const c=0xe6dcb1;
        q.line([[0,.036,-1.14],[0,.036,1.13]],.116,c,M.rock,m.n(8,6,4));
        q.line([[-.76,.036,.71], [0,.036,(i+j)%2?-.11:1.13],[.79,.036,i===j?-.78:.73]],.092,c,M.rock,4);
        if(m.mid)q.line([[-.76,.036,-.96],[0,.036,i*.76],[.81,.036,-.93]],.094,c,M.rock,4);
      }
    },
    shipyard(m){
      const row=m.at(0,0,-3.61);
      for(let j=0;j<5;j++){
        const q=row.at((j-2)*6.13,0,0);
        q.deck(1.69,12.41,2.12,3);
        q.post(0,5.36,0,7.54,.34,C.timber,M.wood);
        q.at(0,6.51,5.61).disc(.53,.13,C.gold);
        if(!j)continue;
        q.box(-3.065,7.13,5.36,6.19,.42,.51,C.timber,M.wood);
        const f=q.at(-3.065,0,3.83,.046*cos(j));
        const b=f.float(11.18,3.69,.67);
        b.hull(11.18,3.69,1.33,C.wood,.87,C.oak);
        prow(b.at(0,1.4,4.84),3.61,C.timber);
        if(m.mid)for(const s of both)shield(b.at(1.74*s,1.28,1.63,s*PI*.5),.44,j%2?C.red:C.straw);
        b.tie([1.62,1.39,1.16],q,[0,2.27,5.36]);
      }
    },
    echo(m){
      const f=m.at(-.31,0,0,1.17),b=longship(f,10.17,3.41,1.09,5,false);
      f.cleat(b,4.92,1.54,2.48);
    },
  });

  function horn(m,h,c){
    m.post(0,0,0,h,.28,C.iron);
    m.rod([0,h,-1.73],[0,h,.54],.46,.56,c,M.metal,m.n(12,9,6),true);
    m.rod([0,h,.52],[0,h,2.61],.59,1.8,c,M.metal,m.n(16,12,8),true);
    m.at(0,h,2.61).disc(1.59,.033,C.iron,M.metal);
    if(m.mid)m.at(0,h,2.66).ring(1.74,1.74,.116,C.gold);
    if(m.near)m.at(0,h,2.69).disc(.49,.16,C.black);
  }

  record("beacons",[3.77,.16,4.34,-.48],{
    beacon(m){
      const p=m.bank(8.51,7.24,1.13,0x747175,M.rock);
      p.lighthouse(9.27,2.71,0xe54228);
      for(const s of both)p.at(4.43*s,-.23,-1.16).rock(2.61,2.51,2.67,C.stone);
      if(m.mid)p.at(0,0,3.93).rail(6.31,1.01,6,C.bone);
    },
    horn(m){
      const p=m.quay(16.19,10.46,1.49,C.stone);
      horn(p.at(-3.83,0,.42,-.49),5.69,C.red);
      horn(p.at(3.83,0,.42,.49),7.11,0xce5329);
      p.at(0,0,-2.61).wheelhouse(9.67,4.03,3.17,C.bone);
      p.at(0,3.27,-2.67).mast(6.76,C.steel,C.orange);
      if(m.mid)p.at(0,0,4.91).rail(14.86,1.06,9,C.red);
    },
    anchors(m){
      m.silt(-1.33,7.41,7.65,0xa58361);
      for(const s of both){
        const f=m.at(3.12*s,-1.18,s*.74,s*.21);
        f.anchor(6.11,s<0?C.iron:C.rust);
        f.at(0,0,3.36).lean(PI*.5,0,q=>q.chain(m.n(5,4,3),.36));
      }
    },
    lighthouse(m){
      const p=m.bank(14.83,11.44,2.71,0x33343a,M.rock);
      p.at(-2.66,0,-.32).lighthouse(14.74,3.91,C.black);
      p.at(4.01,0,-1.3).house(5.96,5.82,3.76,C.cream,C.red);
      p.at(5.1,0,4.69).mast(6.31,C.bone,C.red);
      if(m.mid)for(const s of both)p.at(s*8.46,-.28,1.36).rock(2.84,2.71,2.16,C.basalt);
    },
    echo(m){
      const p=m.deck(9.12,6.89,1.49,3);
      horn(p,3.49,C.red);
      p.at(0,0,-2.93).rail(8.66,.96,8,C.red);
    },
  });

  record("geiranger",[3.46,.27,4.17,-.37],{
    balcony(m){
      const p=m.bank(9.88,7.19,4.49,C.stone,M.rock);
      const q=p.at(0,.27,3.78);
      q.box(0,-.19,0,10.19,.49,7.59,C.steel,M.metal);
      q.at(0,0,3.57).rail(10.03,1.19,9,C.bone);
      for(const s of both)q.at(s*4.86,0,0,PI*.5).rail(7.13,1.19,7,C.bone);
      q.post(0,0,0,2.96,.29,C.iron);
      const d=q.at(0,2.96,0).moving(t=>[0,0,0,1.16*sin(t*.71),-.13]);
      d.rod([0,0,-1.54],[0,0,2.97],.42,.82,C.gold,M.metal,m.n(13,9,6),true);
      d.at(0,0,2.94).disc(.64,.13,C.glass,M.glass);
      for(const s of both)p.at(4.51*s,0,-2.24).pine(5.43);
    },
    cascade(m){
      const p=m.bank(11.36,6.91,7.18,0x595c5d,M.rock);
      for(let j=-3;j<=3;j++){
        const f=m.at(j*2.43,0,5.61-.056*j*j*3.21);
        f.fall(1.37,7.27,2.78,0xb4e3e7);
        if(m.mid||j%2===0)p.at(2.36*j,-.01,-1.73).pine(3.96+.93*cos(j));
      }
    },
    talus(m){
      m.silt(-2.34,7.12,7.26,0x667574);
      for(let i=0;i<23;i++){
        const a=i*2.39,d=Math.sqrt(i)*1.3;
        const p=m.at(sin(a)*d,-2.27,cos(a)*d,a);
        p.rock(1.52-.031*i,1.71-.034*i,1.38+.63*cos(i*1.72),tint(0x949087,1+.21*sin(i)));
        if(m.mid&&!(i%4))p.at(.73,0,-.33).grass(1.31);
      }
    },
    ferry(m){
      const f=m.orbit(6.51,36.57,1.37,16.68,5.13,.8);
      f.ferry(16.68,5.13,0x268e98);
      f.wake(16.68,5.13,3.61);
      if(m.mid)for(const s of both)f.at(2.33*s,3.61,-2.56,s*PI*.5).rail(6.54,.74,7,C.blue);
    },
    echo(m){
      const p=m.bank(6.71,4.24,3.04,0x616362,M.rock);
      for(let i=-1;i<=1;i++)m.at(2.74*i,0,3.41-.37*i*i).fall(1.86,3.08,1.91);
      for(const s of both)p.at(2.94*s,0,-.41).pine(3.74);
    },
  });

  function iceflower(m,h){
    const n=m.n(9,7,5);
    for(let i=0;i<n;i++){
      const p=m.at(0,0,0,i*TAU/n),r=h*(.41+.19*cos(i*3.4));
      p.rod([0,0,0],[0,.51*h,r],.17*h,.022*h,C.ice,M.ice,5,true);
      if(m.mid)p.rod([0,.27*h,r*.51],[0,.69*h,r*.48],.094*h,.013*h,C.snow,M.ice,4);
    }
    m.post(0,0,0,h,.18*h,C.white,M.ice,.031*h);
  }

  record("tromso",[3.11,-.39,2.63,.81],{
    floes(m){
      for(const [x,z,r,h] of [[-4.98,2.21,4.27,1.37],[1.39,-2.05,5.13,1.67],[6.36,3.67,3.24,.61]]){
        const p=m.at(x,0,z,x).floe(r,r*.8,h);
        iceflower(p,4.06+h*1.14);
        if(m.mid)iceflower(p.at(r*.41,0,r*.31),2.62);
      }
    },
    dome(m){
      const p=m.floe(11.03,8.84,1.63);
      p.dome(8.71,6.16,7.83,0x246ca6,C.ice,M.glass,12);
      p.at(0,0,2.01).arch(8.71,8.21,.32,.49,0x63ffe4,M.light);
      if(m.mid)p.at(0,0,-1.56).arch(8.71,8.21,.33,.51,0xaba9ff,M.light);
    },
    keel(m){
      m.at(0,0,0,1.29).keel(0x81e2d3);
      if(m.mid)for(const s of both)m.at(4.31*s,-2.31,3.86*s).rock(1.48,2.11,1.86,C.ice,M.ice);
    },
    mirror(m){
      m.turn([[-.81,13.62,0x12223b],[.23,13.46,0x354968],[.33,12.61,0x326c89]],m.n(27,18,12),M.glass);
      for(let i=0;i<5;i++){
        const f=m.at(0,.29,-7.41+3.46*i);
        f.arch(9.11,9.62+1.24*i,.31,.41,[0x57f9eb,0x67d3e2,0xa7cdec,0x80e4f5,0x79ffd6][i],M.light);
        if(m.mid)for(const s of both)f.box(9.23*s,.32,0,.89,.76,.93,C.ice,M.ice);
      }
      if(m.mid)for(const s of both)m.at(10.21*s,.31,0,PI*.5).rail(13.71,.89,8,C.snow);
      if(m.mid)for(const s of both)m.at(10.44*s,0,1.04).floe(3.81,4.29,1.18);
    },
    echo(m){
      const p=m.floe(6.31,4.63,.96);
      iceflower(p.at(-1.14,0,.36),4.47);
      iceflower(p.at(2.38,0,-.16),2.54);
    },
  });

  function carving(m,h){
    m.post(0,0,0,h*.56,h*.23,C.timber,M.wood,h*.19);
    m.oval(0,h*.68,0,h*.31,h*.29,h*.31,C.wood,M.wood);
    m.oval(0,h*.59,.239*h,h*.184,h*.14,h*.17,C.oak,M.wood);
    m.oval(0,h*.64,.381*h,.081*h,.065*h,.053*h,C.black);
    for(const s of both){
      m.oval(.22*h*s,.898*h,0,.097*h,.109*h,.083*h,C.timber,M.wood);
      m.oval(.13*h*s,h*.76,h*.27,.043*h,.048*h,.03*h,C.black);
    }
  }

  record("bear",[2.17,.54,3.84,-.19],{
    lodge(m){
      const p=m.bank(10.84,7.84,1.19,C.snow,M.snow);
      p.at(0,0,-1.17).hut(11.64,6.91,4.73,C.timber,C.snow,.96);
      for(const s of both){
        carving(p.at(s*4.22,0,3.64,.23*s),3.57);
        if(m.mid)p.at(7.19*s,0,-.66).pine(6.63,C.pine,true);
      }
      p.at(0,0,4.71).stairs(5,3.87,1.11,2.13,C.oak,M.wood);
    },
    cedar(m){
      const p=m.bank(10.81,9.36,1.31,C.snow,M.snow);
      for(const [x,z,h] of [[-5.31,-.23,7.93],[-3.14,-3.83,9.07],[.46,-1.42,10.93],[4.67,.51,9.17],[.91,3.41,5.46]])
        p.at(x,0,z).pine(h,0x23604a,true);
      if(m.mid)for(const s of both)p.at(s*4.14,0,3.79).rock(2.23,1.91,1.24,C.snow,M.snow);
    },
    cobbles(m){
      m.silt(-2.27,7.59,7.48,0x738596);
      for(let j=0;j<19;j++){
        const a=j*2.399,r=Math.sqrt(j)*1.43;
        m.at(sin(a)*r,-2.21,cos(a)*r,a).rock(1.32,1.43,1.17+.73*cos(j*1.37),j%3?C.stone:C.steel);
      }
      m.at(0,-.77,1.41,.63).school(7,0xda6345,1.37);
    },
    cascade(m){
      m.at(0,0,-2.61).arch(6.21,9.61,3.47,6.34,0x554f4e,M.rock);
      m.box(0,9.41,-2.61,14.61,1.79,6.36,0x554f4e,M.rock);
      m.at(0,0,.51).fall(11.61,10.33,3.64);
      for(const s of both){
        const p=m.at(9.94*s,0,.23).floe(5.77,6.43,1.21);
        p.pine(9.49,C.pine,true);
        p.at(-2.31*s,0,2.54).pine(7.49,C.pine,true);
        if(m.mid)carving(p.at(-.31*s,0,4.18,-.21*s),3.82);
      }
    },
    echo(m){
      const p=m.deck(10.31,6.49,1.29,3);
      p.at(-.89,0,-.34).hut(6.07,4.43,2.96,C.timber,C.snow);
      carving(p.at(3.66,0,.89,.16),3.34);
    },
  });
})();
