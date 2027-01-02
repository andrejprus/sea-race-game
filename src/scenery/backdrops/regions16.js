(() => {
  "use strict";
  // T16 — timber yards, weather instruments and the southern capes.
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  const lumber=0x9b5931,rope=0xc2914e;

  function logs(m,l,n,r){
    const sides=m.n(9,7,5);
    for(let j=0;j<n;j++)for(let k=0;k<n-j;k++){
      const d=m.at((2*k+1-n+j)*r,r*(1+1.74*j),.31*sin(k+j));
      const bark=(j+k)%2?C.wood:C.timber;
      const edge=(i,s,v=1)=>[r*v*cos(TAU*i/sides),r*v*sin(TAU*i/sides),s*l*.5];
      for(let i=0;i<sides;i++)
        d.quad(edge(i,-1),edge(i+1,-1),edge(i+1,1),edge(i,1),bark,M.wood);
      for(const s of both){
        for(let i=0;i<sides;i++){
          if(m.near)d.quad(edge(i,s),edge(i+s,s),edge(i+s,s,.79),edge(i,s,.79),bark,M.wood);
          const v=m.near?.79:1;
          d.tri(edge(i,s,v),edge(i+s,s,v),[0,0,l*.5*s],C.oak,M.wood);
        }
      }
    }
  }

  function cart(m,broken){
    const deck=m.at(0,.71,0);
    deck.box(0,.11,0,2.77,.27,4.14,C.oak,M.wood);
    for(const z of both){
      m.box(0,.67,1.36*z,3.54,.18,.23,C.iron,M.metal);
      for(const x of both){
        if(broken&&x===1&&z===1)continue;
        m.at(x*1.56,.67,1.36*z,x*PI*.5).wheel(.61,.24,7,C.iron,M.metal);
      }
    }
    if(broken){
      deck.post(0,0,.21,1.61,.14,C.iron);
      deck.at(0,1.61,0).lean(.26,0,q=>{
        q.box(0,0,0,.27,.16,3.63,C.iron,M.metal);
        for(const s of both)q.box(0,0,1.71*s,1.36,.19,.17,C.red,M.wood);
      });
    }else{
      for(const s of both)deck.box(1.31*s,.76,0,.17,1.03,4.13,lumber,M.wood);
      const columns=m.n(5,4,3),rows=m.n(4,3,2);
      for(let j=0;j<columns*rows;j++){
        const x=(j%columns/(columns-1)-.5)*1.84,y=.41+Math.floor(j/columns)*.73/(rows-1),r=m.n(.12,.163,.24);
        deck.rod([x,y,-2.61+.26*cos(j)],[x+.09,y,2.67+.27*sin(j)],r*.98,r,j%3?0xbdb14d:0x88aa44,M.wood,m.n(7,5,4),true);
      }
      if(m.mid)for(const z of both)deck.box(0,1.28,1.33*z,2.69,.13,.16,C.straw,M.fabric);
    }
  }

  record("pine",[4.06,.36,2.79,-.67],{
    logs(m){
      const p=m.deck(17.16,9.33,1.76,4);
      for(const s of both){
        logs(p.at(3.57*s,0,0),7.23,5,.64);
        for(const z of both)p.post(7.21*s,3.93*z,0,6.69,.21,C.timber,M.wood);
      }
      p.at(0,6.81,0).roof(16.34,9.67,1.93,0x6a8083,M.metal,.96);
      if(m.mid)for(let i=-5;i<=5;i++){
        const x=i*1.37,h=8.77-Math.abs(x)*.236;
        p.rod([x,h,-4.76],[x,h,4.76],.067,.064,C.steel,M.metal,4);
      }
    },
    cart(m){
      const p=m.at(0,0,0,1.11).deck(5.43,17.33,1.66,2);
      p.railBed(16.83,3.13,C.rust);
      p.at(.11,.38,.54).lean(.09,-.13,f=>cart(f,true));
      p.at(1.93,.36,4.73).lean(PI*.5,0,f=>f.wheel(.61,.24,7,C.iron,M.metal));
      if(m.mid)for(const s of both)p.at(2.51*s,0,0,PI*.5).rail(16.66,1.07,9,C.oak);
    },
    pier(m){
      for(const s of both){
        const height=-1.49+.54*s,p=m.at(2.51*s,height,0);
        for(let i=0;i<11;i++)p.box(0,-.16,(i-5)*.86,4.84,.32,.81,i%3?C.wood:C.timber,M.wood);
        for(const z of both)p.box(0,-2.886-height,z*4.01,4.38,.2,.55,C.timber,M.wood);
        for(const x of both)for(const z of both){
          p.post(x*1.93,z*4.01,-2.985-height,.67,.23,C.timber,M.wood);
          const f=p.at(x*1.93,.21,z*4.01);
          f.line([[-.21,0,.41],[-.21,.26,.41],[.23,.26,.41],[.23,0,.41]],.057,C.steel,M.metal,m.n(7,5,4));
        }
      }
    },
    sawmill(m){
      const p=m.at(0,0,-2.61).bank(14.86,7.83,1.39,0x6f9344,M.rock);
      p.at(0,0,.97).hut(9.37,7.89,6.76,0xaa5432,C.iron,.87);
      const wheel=m.at(0,4.36,6.73);
      wheel.rod([0,0,-5.61],[0,0,2.47],.36,.36,C.iron,M.metal);
      const q=wheel.moving(t=>[0,0,0,0,0,-.47*t]);
      q.wheel(4.21,3.14,12,lumber);
      for(let j=0;j<12;j++)q.lean(0,j*TAU/12,d=>d.box(0,4.19,0,1.23,.18,3.43,C.oak,M.wood));
      for(const s of both)for(let j=0;j<3;j++)
        p.at(s*(5.57+2.28*j),0,-3.12+2.74*j).pine(14.34-j*2.83,C.pine);
    },
    echo(m){
      const p=m.deck(6.31,11.71,1.26,3);
      p.railBed(11.13,3.13,C.rust);
      p.at(0,.43,0).lean(.04,-.09,d=>cart(d,true));
      if(m.mid)p.at(2.81,0,.41,PI*.5).rail(9.86,1.19,6,C.oak);
    },
  });

  function cedar(m,h){
    m.post(0,0,0,h*.93,h*.063,C.timber,M.wood,h*.023);
    for(let j=0;j<4;j++){
      const f=m.at(0,h*(.31+.173*j),0,j*.57),r=h*(.39-.063*j);
      f.turn([[0,r,0x204730],[h*.093,.83*r,0x376b43],[h*.17,r*.11,0x699143]],m.n(11,8,6),M.leaf,false);
      if(m.mid)for(let k=0;k<4;k++){
        const q=f.at(0,0,0,k*PI*.5);
        q.rod([0,-h*.13,0],[0,.04,r*.86],.092,.049,C.wood,M.wood,4);
        q.oval(0,.11,r*.86,r*.37,.56,r*.38,0x438346,M.leaf);
      }
    }
  }
  record("cedar",[4.13,-.37,3.44,.44],{
    cedar(m){
      const p=m.bank(10.47,7.21,1.19,0x697540,M.rock);
      for(const [x,z,h] of [[-5.31,-.34,6.84],[-.14,-2.13,9.37],[4.71,.56,7.09],[.43,3.56,4.33]])cedar(p.at(x,0,z,x),h);
      if(m.mid)for(const s of both)p.at(3.46*s,0,3.11).grass(1.41);
    },
    reels(m){
      const p=m.deck(19.34,8.74,2.13,5);
      for(let j=-1;j<=1;j++){
        const f=p.at(j*6.06,2.84,.63*cos(j*PI),j*.31);
        f.reel(2.81,3.84,j===0?0xb37032:C.iron);
        for(const s of both)f.box(0,-2.41,1.91*s,4.91,.91,.39,C.timber,M.wood);
      }
    },
    wire(m){
      m.silt(-2.26,7.79,5.83,0x806344);
      const n=m.n(43,27,17);
      const p=j=>{
        const u=j/n;
        return [10.41*(u-.5),-1.42+.81*sin(8*PI*u),2.13*cos(8*PI*u)];
      };
      for(let i=0;i<n;i++)m.rod(p(i),p(i+1),.14,.14,C.steel,M.metal,m.n(8,6,4));
      for(const s of both)m.at(5.29*s,-1.46,2.13).reel(.97,2.14,rope);
    },
    shed(m){
      const p=m.quay(23.41,13.43,1.67,C.stone);
      for(const s of both){
        const f=p.at(s*5.36,0,-.81);
        f.hut(9.71,9.41,7.11,s<0?lumber:0xb55a35,0x38503f,.91);
        f.at(0,1.17,4.81).reel(1.13,1.44,C.steel);
      }
      p.at(0,0,4.16).mast(12.81,C.wood,C.gold);
    },
    echo(m){
      const p=m.deck(10.93,6.36,1.43,3);
      p.at(-2.41,2.07,-.46,.36).reel(2.06,3.19,rope);
      p.at(2.27,1.77,.47,-.36).reel(1.76,2.64,C.iron);
    },
  });

  function bent(m,h){
    m.lean(.11,-.34,q=>q.tree(h,0x607a36,.18));
    if(m.mid)m.at(-.31,-.13,0).grass(1.31,0xb99245);
  }
  function blade(m,h){
    m.rod([0,.17,0],[.09,h*.21,.19],h*.041,h*.103,C.white,M.metal,m.n(9,7,5));
    m.rod([.09,h*.21,.19],[.31,h,0],h*.103,.056,C.bone,M.metal,m.n(9,7,5),true);
    if(m.mid)m.rod([.26,.81*h,.049],[.28,.88*h,.039],.129,.11,C.red,M.paint,6,true);
  }

  record("gust",[3.24,.39,4.16,-.58],{
    grove(m){
      const p=m.bank(10.27,7.19,1.03,0x758148,M.rock);
      for(const [x,z,h] of [[-6.37,0,7.72],[-2.47,-2.07,9.31],[2.67,-1.47,7.43],[3.41,2.14,6.13]])
        bent(p.at(x,0,z),h);
    },
    turbine(m){
      const p=m.bank(8.81,6.71,.93,C.stone,M.rock);
      p.post(0,0,0,7.21,.74,C.bone,M.metal,.39);
      p.box(0,7.13,-.43,1.67,1.61,3.21,C.steel,M.metal);
      const f=p.at(0,7.21,1.38).moving(t=>[0,0,0,0,0,t*1.29]);
      f.oval(0,0,0,.89,.86,.93,C.white,M.metal);
      for(let i=0;i<3;i++)f.lean(0,i*TAU/3,q=>blade(q,4.47));
      if(m.mid)p.at(-4.83,0,.74).mast(5.31,C.iron,C.orange);
    },
    blade(m){
      m.silt(-2.14,7.42,7.63,0x6a7055);
      const p=m.at(-3.11,-1.37,-3.86,.64);
      p.lean(PI*.5,.16,q=>blade(q,9.73));
      p.at(0,0,0).disc(.91,.67,C.steel,M.metal);
      if(m.mid)for(let i=-2;i<=2;i++)m.at(2.41*i,-2.39,-1.73*i).rock(1.27,1.38,1.14,C.stone);
    },
    dyke(m){
      for(const s of both){
        const f=m.at(8.81*s,0,-.23,-.27*s);
        f.quay(11.41,7.33,7.09,0x796c61);
        f.at(0,7.13,2.93).rail(10.74,1.23,9,C.bone);
        const rupture=f.at(-4.11*s,0,.36);
        rupture.rock(2.11,4.79,4.67,C.stone);
        f.at(-1.07*s,0,3.14).fall(8.41,7.01,2.11);
        bent(f.at(2.76*s,7.03,-.74),5.41);
      }
    },
    echo(m){
      const p=m.bank(5.84,4.79,1.11,0x7d8848,M.rock);
      bent(p.at(-2.71,0,-.77),5.47);
      bent(p.at(.79,0,1.29),4.47);
      if(m.mid)p.at(-3.41,0,1.27).grass(1.41,C.straw);
    },
  });

  function seal(m,l,c){
    m.oval(0,.18*l,0,.19*l,.19*l,.43*l,c,M.rock);
    m.rod([0,.24*l,.19*l],[0,.51*l,.34*l],.16*l,.139*l,c,M.rock,m.n(9,7,5));
    m.oval(0,.54*l,.36*l,.141*l,.141*l,.187*l,c,M.rock);
    m.oval(0,.508*l,.51*l,.107*l,.076*l,.126*l,C.trail,M.rock);
    m.bead(0,.543*l,.61*l,.049*l,.043*l,.044*l,C.black);
    for(const s of both){
      m.oval(.12*l*s,.156*l,-.41*l,.117*l,.063*l,.246*l,c,M.rock);
      m.rod([.13*l*s,.23*l,.17*l],[.34*l*s,.034*l,-.14*l],.081*l,.057*l,c,M.rock,m.n(8,6,4),true);
      m.bead(.101*l*s,.59*l,.436*l,.027*l,.029*l,.026*l,C.black);
      if(m.near)for(const a of [-.03,0,.03])
        m.rod([.081*l*s,.481*l,.519*l],[.22*l*s,(.479+a)*l,.54*l],.009*l,.004*l,C.cream,M.fabric,3);
    }
  }
  function whaleTail(m,h){
    m.rod([0,0,0],[0,.68*h,0],.28*h,.134*h,C.iron,M.rock,m.n(11,8,6));
    for(const s of both){
      m.rod([0,.63*h,0],[.39*h*s,.81*h,.04*h],.164*h,.18*h,C.iron,M.rock,m.n(10,8,5));
      m.rod([.39*h*s,.81*h,.04*h],[.81*h*s,h,.16*h],.18*h,.019*h,C.iron,M.rock,m.n(10,8,5));
    }
  }

  record("valdes",[4.16,-.71,2.67,.33],{
    seals(m){
      for(const [x,z,h,r,c,a] of [[-5.84,1.16,1.87,4.13,0x684d43,.84],[.16,-2.67,2.61,4.86,0x886354,-.19],
        [5.43,1.71,1.31,4.21,0x603e36,-.77],[-.44,4.71,.79,3.01,0x90725e,.37]]){
        const t=m.at(x,0,z,a);
        t.rock(r,.81*r,h,0x716359,M.rock,.04);
        seal(t.at(0,h-.06,.04),.94*r,c);
      }
    },
    lookout(m){
      const p=m.quay(18.14,10.94,1.61,0xbda991);
      p.at(-3.81,0,-.38).wheelhouse(9.16,7.64,4.63,0xe6dcc6);
      p.at(-3.81,4.71,-.38).dome(4.39,3.61,3.16,0x477f96,C.bone);
      whaleTail(p.at(4.68,0,.43,.29),5.13);
      if(m.mid)p.at(0,0,4.97).rail(17.71,1.19,11,C.bone);
    },
    anchor(m){
      m.silt(-1.61,7.49,7.36,0x94745a);
      const p=m.at(0,-1.39,-1.68,-.46);
      p.anchor(6.43,C.rust);
      p.at(0,0,3.77).lean(PI*.5,0,q=>q.chain(5,.43,C.rust));
      m.at(3.71,-1.61,1.23,1.11).lean(PI*.5,0,q=>q.chain(4,.41,C.iron));
      if(m.mid)for(const s of both)m.at(4.44*s,-2.13,-.13).rock(1.43,2.47,1.23,C.stone);
    },
    cape(m){
      for(const [x,z,r,h] of [[-6.68,-2.67,7.21,11.54],[.63,.43,6.73,9.61],[7.38,2.17,6.13,6.54],[10.27,5.81,3.63,3.41]])
        m.at(x,0,z).rock(r,1.09*r,h,0x493c3b,M.rock,-.13);
      for(let i=0;i<19;i++){
        const x=(i-9)*1.31,z=4.46+i*.31+.67*sin(i*1.21)+.53*cos(i*2.37);
        m.oval(x,.18,z,1.31+.46*cos(i*.83),.39+.26*sin(i),.93+.37*cos(i*1.47),C.white,M.spray);
        if(m.mid&&!(i%4))m.at(x,0,z).spray(2.14+.67*cos(i),C.snow,.66);
      }
    },
    echo(m){
      const p=m.bank(6.21,5.14,1.04,C.stone,M.rock);
      whaleTail(p.at(-.31,0,0,-.29),4.93);
      if(m.mid)p.at(0,0,2.81).rail(7.31,1.03,6,C.bone);
    },
  });

  const earth=[0xaa4324,0xd66f32,0xc98d46,0xca9e58,0xb17860,0x694558,0x874e53];
  function colours(m,w,d,h){
    const n=m.n(13,9,5);
    const p=(j,u)=>{
      const x=w*(u-.5);
      return [x,h*(.64+.24*cos(x*.43)+.19*sin(u*7.7+j*.44)),d*(j/7-.5)+.57*sin(7.43*u+j*.19)];
    };
    for(let j=0;j<7;j++){
      for(let i=0;i<n;i++){
        const a=i/n,b=(i+1)/n;
        m.quad(p(j,a),p(j+1,a),p(j+1,b),p(j,b),earth[j],M.sand);
        if(!j||j===6){
          const k=j===6?7:0,l=p(k,a),r=p(k,b);
          m.quad(l,r,[r[0],-.76,r[2]],[l[0],-.76,l[2]],earth[j],M.rock);
        }
      }
      for(const u of [0,1]){
        const a=p(j,u),b=p(j+1,u);
        m.quad(a,b,[b[0],-.74,b[2]],[a[0],-.74,a[2]],earth[j],M.rock);
      }
    }
  }
  function dodo(m,h){
    const c=0x78818b;
    m.oval(0,h*.39,0,h*.31,h*.29,h*.39,c,M.rock);
    m.oval(0,h*.71,.26*h,.186*h,.19*h,.17*h,c,M.rock);
    m.rod([0,.71*h,.37*h],[0,.68*h,.64*h],.086*h,.099*h,0xe49634,M.rock);
    m.rod([0,.68*h,.64*h],[0,.59*h,.72*h],.101*h,.03*h,C.black,M.rock,6,true);
    m.oval(0,h*.54,-.34*h,.173*h,.123*h,.19*h,C.cream,M.leaf);
    for(const s of both){
      m.rod([s*.14*h,.01,.14*h],[s*.14*h,h*.21,0],.043*h,.047*h,C.gold,M.rock,5);
      m.bead(.143*h*s,.766*h,.34*h,.031*h,.033*h,.033*h,C.black);
      m.oval(.27*h*s,.44*h,0,.081*h,.11*h,.22*h,C.stone,M.leaf);
    }
  }

  record("mauritius",[2.77,-.38,4.03,.22],{
    ochre(m){
      colours(m.at(0,0,0,-.84),17.12,12.41,4.28);
      for(const s of both)m.at(7.21*s,0,4.76).palm(5.97,C.leaf,-.31*s);
    },
    carts(m){
      const p=m.quay(16.19,10.83,1.27,0xd6ac6c);
      cart(p.at(-3.71,0,0,.74),false);
      cart(p.at(3.81,0,.47,-.74),false);
      for(const s of both)for(let j=0;j<5;j+=m.mid?1:2)p.at(s*(3.74+.54*j),0,-4.16+.21*sin(j)).grass(3.16+.71*cos(j),0x92ac46);
    },
    axle(m){
      m.silt(-2.36,6.99,7.27,0xd7bd93);
      const p=m.at(0,-1.41,0,.61);
      p.rod([0,0,-5.71],[0,0,5.71],.57,.51,C.rust,M.metal,m.n(12,9,6),true);
      for(const s of both){
        p.at(0,0,s*3.21).wheel(1.21,.74,8,C.rust,M.metal);
        p.at(1.81*s,-.79,.31).rock(2.71,2.93,.91,0xf2e5cf,M.rock);
      }
    },
    dodo(m){
      const p=m.quay(27.11,8.16,1.23,0xb09272);
      p.arcade(6,24.81,6.43,3.84,0xc7ab83);
      dodo(p.at(24.81*(4.5/6-.5),0,1.27,-.67),3.84);
      p.at(0,6.76,0).arcade(9,24.31,3.79,2.41,0xb38e6a);
      if(m.mid)for(let i=0;i<6;i++)if(i!==4)p.at(24.81*((i+.5)/6-.5),0,2.53).grass(1.03+.74*cos(i*2.4));
    },
    echo(m){
      colours(m,10.33,7.19,3.46);
      if(m.mid)m.at(-3.39,0,-2.57).grass(3.31,C.leaf);
    },
  });
})();

(() => {
  "use strict";
  // T17 — water park, caldera villages, parade pontoons and private boxes.
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  const aqua=0x1aaba2,blue=0x18559d,scarlet=0xe92c31,cream=0xffedd6;

  function umbrella(m,h,r,c){
    m.post(0,0,0,h,.067,C.oak,M.wood);
    const n=10,p=(i,d,k)=>[r*d*sin(i*TAU/n),h-k*r,r*d*cos(i*TAU/n)];
    for(let i=0;i<n;i++){
      const b=i%2?C.white:c;
      m.tri(p(0,0,0),p(i,1,.43),p(i+1,1,.43),b,M.fabric);
      m.quad(p(i,1,.43),p(i,1,.56),p(i+1,1,.56),p(i+1,1,.43),b,M.fabric);
      if(m.mid&&!(i%2))m.rod([0,h-.84,0],p(i,1,.43),.036,.031,C.cream,M.wood,4);
    }
    if(m.near)m.bead(0,h,0,.137,.16,.137,C.gold);
  }
  function lounger(m,c){
    m.box(0,.37,0,.99,.14,1.66,c,M.fabric);
    m.at(0,.4,-.79).lean(.81,0,d=>d.box(0,0,-.47,.99,.14,.96,c,M.fabric));
    for(const s of both)m.box(0,.21,.56*s,.86,.37,.11,C.bone,M.metal);
  }

  record("marina",[3.43,.34,2.77,-.54],{
    cabins(m){
      const p=m.bank(11.04,6.83,.91,C.sand);
      for(let j=-1;j<=1;j++){
        const f=p.at(3.47*j,0,1.09);
        f.hut(2.94,3.54,2.94,aqua,C.bone,.91);
      }
      for(const s of both){
        const q=p.at(6.36*s,0,-1.34,.14*s);
        q.post(0,0,0,5.03,.31,aqua,M.wood);
        q.box(0,4.84,0,3.61,.39,3.37,C.cream,M.wood);
        q.at(0,5.01,0).hut(2.71,2.71,2.54,aqua,C.white,.64);
        q.ladder(-.91,1.73,0,4.94);
        if(m.mid)q.at(0,5.01,1.52).rail(3.29,.89,3,C.white);
      }
    },
    umbrellas(m){
      const p=m.bank(11.84,8.94,.97,0xffe6af);
      p.at(0,0,-2.61).hut(8.69,4.37,3.56,C.cream,C.straw,.61);
      p.box(0,1.36,-.19,7.63,1.23,.99,C.oak,M.wood);
      for(let j=-2;j<=2;j++){
        const f=p.at(3.67*j,0,4.41-.56*j*j,.24*j);
        umbrella(f,3.78,1.74,j%2?aqua:C.red);
        if(m.mid)lounger(f.at(.93,0,.57),j%2?C.blue:scarlet);
      }
    },
    checks(m){
      m.at(0,0,0,-.13).footing(-1.82,9.86,9.79,0x236292);
      m.at(0,-1.53,0,-.13).tiles(10.47,10.36,12,12,0x0472b9,C.white);
      for(const s of both){
        const f=m.at(4.21*s,-1.545,.63*s,-.13);
        f.box(0,.16,0,.33,.31,8.71,C.bone,M.rock);
        if(m.mid)f.at(0,.31,3.17).grass(.87,C.moss);
      }
    },
    resort(m){
      const p=m.quay(25.71,14.18,1.27,0xd4c19e);
      for(const s of both)for(const z of both){
        const x=s*5.61;
        for(const e of both)p.rod([x,0,z*4.86],[x+4.16*e,5.06,z*4.86],.51,.64,C.bone,M.rock,m.n(9,7,5));
      }
      p.box(0,8.84,0,20.94,7.57,10.31,0x286a84,M.glass);
      for(let j=0;j<=3;j++)p.box(0,5.01+2.56*j,0,22.03,.34,11.31,C.white,M.rock);
      for(const s of both){
        p.at(0,5.07,5.17*s,s<0?PI:0).face(20.74,7.63,11,3,0x67cfe1,C.white);
        p.at(s*10.48,5.07,0,s*PI*.5).face(10.11,7.63,6,3,0x77bcd9,C.white);
        p.at(0,12.81,s*5.46).rail(21.83,1.09,14,C.bone);
      }
      p.box(.13,12.97,0,15.46,.24,7.61,aqua,M.glass);
      p.at(0,13.07,0).jet(.69,2.93,0x8ceafa);
      if(m.mid)for(const x of both)umbrella(p.at(x*8.74,12.89,0),2.87,1.73,aqua);
    },
    echo(m){
      const p=m.bank(6.91,5.14,.91,C.sand);
      for(const s of both){
        const f=p.at(s*2.83,0,0,.26*s);
        umbrella(f,3.76,2.56,s<0?aqua:C.red);
        lounger(f.at(-.84*s,0,.91),C.blue);
      }
    },
  });

  function calderaHome(m,w,h,d){
    m.house(w,d,h,C.white,null,blue);
    m.at(0,h+.16,0).dome(w*.46,d*.47,2.89,blue,null,M.paint);
    if(m.mid)m.at(-w*.26,h+.27,d*.51).rail(.49*w,.94,3,C.bone);
  }

  record("santorini",[2.63,-.44,3.81,.71],{
    ferry(m){
      const f=m.at(0,0,0,1.13),b=f.float(17.91,5.99,1.16);
      b.ferry(17.91,5.99,blue);
      f.cleat(b,-6.61,1.71,4.41);
      if(m.mid)b.at(0,1.51,-8.84).lean(.16,0,p=>p.box(0,1.42,0,3.97,2.87,.26,C.steel,M.metal));
    },
    domes(m){
      const p=m.quay(18.86,12.31,1.61,C.bone);
      calderaHome(p.at(-4.51,0,-1.66),8.36,6.94,7.63);
      calderaHome(p.at(3.77,0,.94),6.43,4.37,6.89);
      if(m.mid){
        p.at(-5.41,0,3.79).tree(4.06,0xde4183);
        p.at(7.43,0,-2.81).tree(5.41,0xd12c71);
      }
    },
    mosaic(m){
      m.silt(-.94,7.65,7.59,0x8e8477);
      const p=m.at(0,-.63,0);
      p.mosaic(6.19,9,C.white,blue);
      for(const s of both)p.at(3.17*s,.14,.43).ring(1.08,1.01,.13,blue,M.rock,true);
      if(m.mid)p.at(0,.29,0).ring(4.97,4.97,.127,C.gold,M.rock,true);
    },
    clock(m){
      const p=m.bank(14.86,10.73,1.54,C.white,M.rock);
      p.arcade(5,20.81,5.71,3.79,C.bone);
      p.box(0,7.76,0,5.76,4.37,3.76,C.white,M.rock);
      for(const s of both){
        p.at(0,7.84,s*1.93,s<0?PI:0).clock(1.84,C.bone,blue);
        p.at(8.16*s,0,2.94).tree(5.37,0xcb347a);
      }
      p.at(0,9.81,0).arch(2.03,4.16,.81,2.19,C.white);
      p.box(0,13.43,0,3.54,.24,.31,C.iron,M.metal);
      p.at(0,13.39,0).moving(t=>[0,0,0,0,0,.31*sin(1.61*t)]).at(0,-2.91,0).bell(2.83);
      p.at(0,14.34,0).dome(1.41,1.47,1.11,blue,null,M.paint);
    },
    echo(m){
      const p=m.quay(10.46,7.26,1.09,C.white);
      calderaHome(p,6.09,2.69,5.71);
      if(m.mid)p.at(-4.07,0,1.17).tree(3.14,0xcb347a);
    },
  });

  function drum(m,r,h,c){
    m.post(0,0,0,h,r,c,M.wood,r*.93);
    m.post(0,0,h-.11,h+.03,r,C.cream,M.fabric);
    const n=m.n(13,9,6);
    for(let i=0;i<n;i++){
      const b=(i+.5)*TAU/n;
      for(const s of both){
        const a=b+s*PI/n;
        m.rod([r*cos(b),.03,r*sin(b)],[r*cos(a),h-.05,r*sin(a)],.047,.048,s<0?C.straw:C.gold,M.fabric,4);
      }
    }
  }

  record("barbados",[3.71,.32,2.06,-.66],{
    umbrellas(m){
      const p=m.bank(10.79,7.37,1.11,C.sand);
      for(let i=0;i<6;i++){
        const q=p.at((i%3-1)*5.53,0,(i<3?-2.47:2.41),i*.74);
        umbrella(q,3.91,2.41,[C.red,C.gold,aqua][i%3]);
        if(m.mid)lounger(q.at(.88,0,.56),aqua);
      }
    },
    stage(m){
      const q=m.deck(17.01,10.91,2.21,5);
      q.at(0,0,-.47).tent(6.61,8.71,0xf66b26,0xffcc37,12);
      for(let i=-1;i<=1;i++)drum(q.at(3.56*i,0,2.11),1.31,2.91-.63*Math.abs(i),i%2?C.teal:scarlet);
      if(m.mid)for(const s of both)q.at(7.16*s,0,2.81).mast(6.91,C.wood,C.pink);
    },
    streamers(m){
      m.silt(-2.29,7.46,7.59,0x927c59);
      for(let j=-2;j<=2;j++){
        const p=t=>[2.17*j+.84*sin(t*8+j),-1.41+.84*cos(9.71*t+j),10.36*(t-.5)];
        const n=m.n(21,13,7);
        for(const t of [0,1]){
          const [x,y,z]=p(t);
          m.post(x+.17,z,-2.968,y+.019,.13,C.timber,M.wood);
        }
        for(let i=0;i<n;i++){
          const a=p(i/n),b=p((i+1)/n),c=[C.red,aqua,C.gold,C.pink,C.orange][j+2];
          const edge=([x,y,z])=>[x+.51,y+.11*sin(z),z];
          m.quad(a,b,edge(b),edge(a),c,M.fabric);
          if(m.mid)m.rod(a,b,.039,.037,C.bone,M.fabric,3);
        }
      }
    },
    beach(m){
      m.cove(11.21,4.73,1.43,C.sand,1.87);
      const palms=m.at(-3.76,0,-8.13,.14).bank(5.41,3.64,1.6,C.sand);
      palms.at(-1.35,0,.83).palm(11.5,0x317644,-.19);
      palms.at(1.66,0,-.79).palm(8.7,0x57a53d,.33);
      const pennant=palms.at(2.98,0,1.79,-.56);
      pennant.post(0,0,0,8.68,.17,C.oak,M.wood,.11);
      pennant.at(0,6.22,0).flag(2.62,scarlet,C.gold);
      for(let j=-2;j<=2;j++){
        const a=j*.59,p=m.at(11.37*sin(a),.84,5.49-11.37*cos(a),a);
        umbrella(p,4.73,2.84,[C.gold,C.teal,C.red,C.pink,C.orange][j+2]);
        for(const s of both)lounger(p.at(1.41*s,.37,1.31),s<0?C.cream:aqua);
        if(m.mid)p.at(.64,.41,-1.77).grass(3.21,0x5ca149);
      }
    },
    echo(m){
      const p=m.deck(9.63,6.91,1.14,3);
      umbrella(p,4.69,3.44,C.gold);
      for(const s of both)lounger(p.at(1.86*s,0,1.06,s*.3),scarlet);
    },
  });

  function mask(m,h){
    const c=0x843d25;
    m.turn([[-h*.46,.21*h,c,0,0,.61],[0,.32*h,C.oak,0,0,.57],[.46*h,.27*h,c,0,0,.64]],m.n(12,9,7),M.wood,false);
    for(const s of both){
      m.at(s*.124*h,.16*h,.168*h).disc(.091*h,.06*h,C.cream);
      m.at(s*.124*h,.16*h,.23*h).disc(.051*h,.031*h,C.black);
      if(m.mid)m.rod([s*.021*h,.19*h,.24*h],[s*.23*h,.31*h,.17*h],.034*h,.041*h,C.red,M.wood,4);
    }
    m.box(0,-.19*h,.17*h,.34*h,.121*h,.08*h,C.black,M.wood);
    m.rod([0,.09*h,.19*h],[0,-.081*h,.27*h],.042*h,.081*h,C.timber,M.wood,5);
    if(m.near)for(let i=-2;i<=2;i++)m.box(i*.061*h,-.17*h,.22*h,.044*h,.07*h,.023*h,C.cream);
  }

  record("tahiti",[2.86,-.66,4.13,.53],{
    cabins(m){
      const p=m.bank(10.21,6.73,.91,0x675243,M.sand);
      for(const s of both){
        p.at(4.27*s,0,-.73,.26*s).hut(6.31,5.17,3.51,s<0?C.wood:C.oak,C.straw);
        p.at(6.27*s,0,-.87).palm(7.33,C.leaf,-.26*s);
      }
      if(m.mid)mask(p.at(0,1.13,3.41),2.41);
    },
    huts(m){
      for(let i=-1;i<=1;i++){
        const q=m.at(6.41*i,0,3.31*cos(i*2.34),.27*i);
        const p=q.deck(6.23,7.21,1.63+i*.31,3);
        p.hut(5.37,5.03,3.27,0xb87943,C.straw,.67);
        mask(p.at(1.13,1.72,2.61),1.96);
      }
    },
    masks(m){
      m.silt(-1.92,7.52,6.44,0xc58a58);
      for(let j=-1;j<=1;j++){
        const q=m.at(3.63*j,-1.37,1.84*cos(j*2.14),.47*j);
        q.lean(-1.39,.24*j,f=>mask(f,3.77));
        if(m.mid)q.at(-1.27,-1.13,.21).grass(1.34,C.leaf);
      }
    },
    blackSand(m){
      m.cove(10.98,5.14,1.64,0x494046,1.93);
      for(let j=-2;j<=2;j++){
        const a=.64*j,f=m.at(11.19*sin(a),.91,5.39-11.19*cos(a),a);
        f.palm(9.41+1.66*cos(j*2.41),0x248250,-.16*j);
        if(m.mid)for(let i=-2;i<=2;i++){
          const p=f.at(.64*i,.39,1.28+.46*cos(i));
          p.grass(1.41,C.leaf);
          p.oval(.17,1.36,.01,.29,.26,.27,C.white,M.leaf);
        }
      }
    },
    echo(m){
      const p=m.bank(6.63,5.09,.94,0x675243,M.sand);
      p.hut(7.83,5.81,3.14,C.wood,C.straw);
      if(m.mid)mask(p.at(1.57,1.31,2.94),1.96);
    },
  });

  function yacht(m,l,b){
    const q=m.float(l,b,1.23);
    q.hull(l,b,1.94,C.white,1.37,0xc49863);
    for(let i=0;i<2;i++){
      const w=(.86-.21*i)*b,d=l*(.61-.23*i);
      const f=q.at(0,1.94+1.76*i,-l*(.09+.051*i));
      f.box(0,.88,0,w,1.81,d,C.bone,M.paint);
      f.box(0,.91,0,w+.12,1.11,d+.13,0x15344d,M.glass);
      f.box(0,1.74,0,w+.49,.18,d+.36,C.white,M.paint);
      if(m.mid)for(const s of both)f.at(w*.51*s,0,.17,s*PI*.5).rail(d*.93,.64,7,C.white);
    }
    q.at(0,5.51,-l*.19).mast(3.36,C.white,scarlet);
    for(const s of both)q.oval(.23*b*s,5.84,-l*.26,.56,.63,.54,C.white);
    return q;
  }
  function boxSeats(m,w,h,c){
    m.box(0,h*.5,0,w,h,4.63,C.white,M.rock);
    m.box(0,h+.17,0,w+.26,.33,6.26,c,M.fabric);
    for(const s of both){
      m.at(0,.41*h,2.33*s,s<0?PI:0).face(w,.56*h,4,1,0x214559,C.bone);
      m.at(0,.41*h,2.81*s).rail(w*.96,1.08,5,C.white);
      m.box(0,.41*h,2.56*s,w,.23,.74,cream,M.rock);
    }
  }

  record("monaco",[3.14,.54,4.18,-.34],{
    superyacht(m){
      const f=m.at(0,0,0,1.31),p=yacht(f,20.67,6.41);
      const q=p.at(0,2.14,6.04);
      q.post(0,0,-.26,.19,2.39,0x2d836c,M.paint);
      q.at(0,.22,0).ring(2.09,2.09,.09,C.white,M.paint,true);
      for(const s of both)q.box(.64*s,.26,0,.23,.079,2.47,C.white,M.paint);
      q.box(0,.26,0,1.39,.079,.26,C.white,M.paint);
      f.cleat(p,-8.41,2.16,-4.21);
    },
    grandstand(m){
      const p=m.quay(19.34,11.64,1.31,cream);
      p.at(0,0,-1.86).house(16.36,6.14,7.21,0xffd5a9,null,0x8d3c31);
      p.at(0,0,3.41).stairs(6,16.67,2.79,3.07,C.bone);
      for(const x of [1.01,5.87])p.post(x,3.79,0,2.93,.27,C.stone,M.rock);
      boxSeats(p.at(3.41,2.77,1.87),6.63,3.93,scarlet);
      for(const s of both)p.at(s*6.93,7.34,-1.79).mast(2.87,C.white,scarlet);
    },
    token(m){
      m.silt(-1.79,7.47,7.36,0x654e56);
      const d=m.at(0,-1.96,0);
      d.post(0,0,0,.51,2.94,0xf1ad37,M.metal);
      d.at(0,.51,0).ring(2.59,2.59,.131,C.bone,M.metal,true);
      d.at(0,.54,0).lean(-PI*.5,0,q=>q.star(2.16,8,C.cream,M.metal));
      for(const s of both){
        const chain=m.at(3.97*s,-1.54,-4.63,-.21*s);
        chain.lean(PI*.5,0,p=>p.chain(12,.61,C.steel));
      }
    },
    boxes(m){
      const p=m.bank(15.27,12.66,1.61,cream,M.rock);
      for(let i=-2;i<=2;i++){
        const q=p.at(0,0,0,.51*i).at(0,0,-8.03);
        boxSeats(q,3.94,5.67-.69*Math.abs(i),i%2?scarlet:C.red);
        if(m.mid)q.at(0,5.89-.69*Math.abs(i),0).mast(3.41,C.white,scarlet);
      }
      p.at(0,.07,0).mosaic(4.37,8,scarlet,C.bone);
      for(const s of both)p.at(s*8.17,0,4.51).palm(8.61,C.leaf,-.19*s);
    },
    echo(m){
      const f=m.at(0,0,0,-1.21),b=f.float(11.06,3.46,.64);
      b.hull(11.06,3.46,1.13,C.white,.81);
      b.at(0,1.16,-.71).wheelhouse(3.09,5.17,1.94,C.white);
      b.at(0,3.11,-.74).mast(2.33,C.white,C.red);
      f.cleat(b,-5.43,1.39,2.46);
    },
  });
})();

(() => {
  "use strict";
  // T18 — villas and terraces of the Alpine lakes, Patagonian foothills.
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  const stone=0xb3a38b,ochre=0xe6b977,lemon=0x5b8c37,plum=0xc16e96;

  function fountain(m,h,r){
    m.turn([[0,r,stone],[.41,r,C.bone],[.47,r*.84,0x39b6c4]],m.n(18,12,8),M.rock);
    m.turn([[.36,.71,stone],[h*.32,.37,C.bone],[h*.37,.47*r,stone],[.4*h,.48*r,C.bone],
      [.44*h,.31,C.cream],[h*.71,.19,stone],[h*.79,.31*r,C.bone]],m.n(13,9,7),M.rock);
    m.at(0,.54,0).jet(.24*r,h*1.14);
  }

  function nozzle(m,r,c){
    m.post(0,0,0,.54,r,C.steel);
    m.post(0,0,.54,.67,r*.66,C.navy);
    m.at(0,.64,0).ring(.72*r,.72*r,.144,c,M.metal,true);
    if(m.near)for(let i=0;i<5;i++){
      const a=i*TAU/5;
      m.oval(.39*r*cos(a),.97+.16*i,.39*r*sin(a),.13,.14,.13,C.snow,M.spray);
    }
  }

  function lemons(m,h){
    m.tree(h,lemon,.03);
    for(let i=0;i<m.n(12,7,4);i++){
      const a=i*2.39;
      m.bead(h*.31*sin(a),h*(.54+.076*cos(i*.81)),h*.29*cos(a),.153,.211,.156,C.gold,M.leaf);
    }
    if(m.mid)m.at(-.39,0,.66).grass(1.47,plum);
  }

  record("como",[3.16,.41,2.77,-.36],{
    villa(m){
      const p=m.quay(17.37,10.36,1.21,stone);
      p.at(0,0,-1.34).house(13.71,6.42,5.91,ochre,null,C.pine);
      p.at(0,6.04,-1.26).dome(3.21,3.11,3.43,0x397365,C.cream,M.metal);
      p.at(0,0,3.34).arcade(4,11.31,3.73,1.36,C.cream);
      for(const s of both)lemons(p.at(s*7.16,0,2.01),4.93);
    },
    pool(m){
      const p=m.bank(11.62,8.36,1.17,0x799147,M.rock);
      fountain(p,5.73,5.19);
      for(const s of both){
        lemons(p.at(6.91*s,0,-.71),6.73);
        if(m.mid)p.at(5.41*s,0,3.44).grass(1.19,plum);
      }
    },
    nozzles(m){
      m.at(0,0,0,.11).footing(-2.41,8.48,9.71,0x637979);
      const p=m.at(0,-2.16,0,.11);
      p.tiles(8.86,9.97,7,8,C.bone,0x328c96);
      for(let j=0;j<5;j++)nozzle(p.at(2.94*cos(j*TAU/5),.01,2.94*sin(j*TAU/5)),.79,0x479c9e);
      nozzle(p,1.62,C.gold);
    },
    plaza(m){
      const p=m.quay(25.71,16.86,1.29,stone);
      p.at(0,0,-5.43).arcade(7,22.94,5.36,2.36,C.cream);
      p.at(0,5.67,-5.47).rail(22.67,1.12,19,C.bone);
      fountain(p.at(0,0,1.47),7.14,4.16);
      for(const s of both){
        for(let j=-1;j<=1;j++)lemons(p.at(s*8.46,0,j*3.86+1.17),5.87+1.34*cos(j*2.39));
        if(m.mid)p.at(7.31*s,0,7.61).rail(7.16,1.14,6,C.bone);
      }
    },
    echo(m){
      const p=m.quay(10.27,6.81,1.09,stone);
      p.house(8.41,5.31,3.41,ochre,C.rust,C.pine);
      if(m.mid)lemons(p.at(-3.31,0,2.91),3.66);
    },
  });

  function vineyard(m,w,n,fruit){
    const rows=n===4?4:3;
    for(let j=0;j<rows;j++){
      const h=1.69*(j+1);
      const q=m.at(0,0,(1.41-j)*3.11);
      const p=q.quay(w-2.31*j,3.19,h,stone);
      const r=w*.43-1.11*j;
      const posts=m.n(9,7,5);
      for(let i=0;i<posts;i++){
        const x=r*(2*i/(posts-1)-1),t=p.at(x,0,0);
        t.post(0,0,0,1.76,.083,C.timber,M.wood);
        t.oval(.13,1.14,0,.93,.84,.86,j%2?0x739336:0x649446,M.leaf);
        if(m.mid)for(const s of both)t.bead(.31*s,.76,.71,.24,.31,.23,fruit,M.leaf);
      }
      p.line([[-r,1.51,0],[r,1.51,0]],.064,C.wood,M.wood,4);
    }
  }

  record("lugano",[3.07,.23,4.33,-.36],{
    lodge(m){
      const p=m.bank(10.61,7.46,1.33,0x759347,M.rock);
      p.at(-.63,0,-.43).house(11.74,7.41,5.87,0xecc88e,0x8e452c,C.pine);
      p.at(-.47,0,3.46).rail(9.46,1.21,8,C.iron);
      for(const s of both)p.at(6.81*s,0,1.76).palm(6.71,0x578934,-.23*s);
    },
    station(m){
      const p=m.quay(18.86,9.71,1.34,stone);
      p.at(-3.19,0,-.31).house(10.41,7.31,5.36,C.cream,C.rust,C.red);
      const f=p.at(4.54,0,0,-PI*.5);
      f.at(0,2.62,0).lean(-.47,0,q=>q.railBed(10.47,2.61));
      f.at(0,2.81,-1.11).wheelhouse(3.17,3.81,2.41,C.red);
      for(const s of both)for(const z of [-3.34,.13,3.61])
        f.post(1.29*s,z,0,2.69+.51*z,.19,C.steel);
      if(m.mid)for(const s of both)f.rod([1.37*s,.37,-4.76],[1.37*s,5.41,5.23],.138,.136,C.iron,M.metal);
      p.at(-5.31,3.69,3.43).clock(1.21);
    },
    cabinCable(m){
      m.silt(-1.88,7.42,7.19,0x4a777b);
      for(const s of both){
        const p=m.at(3.81*s,-1.13,0,-.21*s);
        p.reel(.81,3.67,C.steel);
        p.post(-5.86*s,-5.33,-1.81,-.13,.14,C.iron);
        p.line([[0,.41,-1.39],[-2.63*s,.33,-2.64],[-4.67*s,-.94,-4.37],[-5.86*s,-.17,-5.33]],
          .124,C.iron,M.metal,m.n(9,7,5));
      }
    },
    vineyard(m){
      vineyard(m,23.41,3,0x874273);
      for(const s of both){
        const p=m.at(8.13*s,0,-7.11);
        p.bank(5.47,4.16,3.41,0x7d8f46,M.rock);
        p.at(0,3.41,0).palm(8.16,lemon,-.14*s);
      }
      if(m.mid)m.at(0,0,-7.34).quay(7.14,5.37,5.11,stone).hut(5.43,4.67,3.44,ochre,C.rust);
    },
    echo(m){
      const p=m.deck(9.46,6.83,1.24,3,C.oak);
      p.at(0,0,0,PI*.5).railBed(9.11,2.61);
      p.at(.71,.46,0,PI*.5).wheelhouse(3.31,4.43,2.39,C.red);
      p.at(0,0,-2.87).rail(8.94,.97,7,C.iron);
    },
  });

  function swallow(m,w,h,n){
    const d=w/n;
    m.box(0,h*.5,0,w,h,4.39,stone,M.rock);
    for(let j=0;j<n;j++){
      const p=m.at((j+.5)*d-.5*w,h,0);
      p.box(0,.31,0,d*.71,.69,4.21,C.trail,M.rock);
      for(const s of both){
        p.at(s*d*.22,.57,0).lean(0,-.29*s,q=>q.box(0,.39,0,.24*d,.86,4.18,C.trail,M.rock));
        if(m.mid)p.panel(0,-2.01,2.21*s,.17,1.17,C.black);
      }
    }
  }
  record("garda",[4.09,.31,3.16,-.51],{
    walls(m){
      const p=m.quay(18.38,9.13,1.34,stone);
      swallow(p.at(-1.16,0,-.47),14.91,5.48,7);
      swallow(p.at(5.86,0,1.24),5.11,7.87,3);
      if(m.mid)p.at(-2.87,2.48,1.89).arch(2.11,1.74,.44,.47,C.cream);
    },
    battlement(m){
      const p=m.quay(18.33,10.42,1.67,C.stone);
      for(const s of both)swallow(p.at(5.67*s,0,-.76),5.67,9.43,3);
      p.at(0,2.71,-.86).arch(2.87,3.69,1.06,3.61,stone);
      const gate=p.at(0,0,1.14);
      gate.lean(-.71,0,q=>q.box(0,0,2.67,5.29,.34,5.44,C.wood,M.wood));
      for(const s of both)gate.rod([2.46*s,3.61,3.97],[2.46*s,7.04,-.31],.084,.084,C.iron,M.metal);
      if(m.mid)p.at(0,6.94,-.77).rail(6.44,1.19,5,C.iron);
    },
    grate(m){
      const p=m.at(.11,-1.29,.21,.23);
      for(const z of [-3.61,3.61])p.box(0,-1.58,z,8.06,.22,.71,C.iron,M.metal);
      for (const x of [-3.76,3.76])for(const z of [-3.61,3.61]){
        const y=-x*sin(.09)*cos(.041)-z*sin(.041);
        p.post(x,z,-1.696,y-.081,.37,C.iron);
      }
      p.lean(.041,-.09,d=>{
        for(let j=-5;j<=5;j++){
          d.box(j*.94,0,0,.22,.33,9.27,C.iron,M.metal);
          d.rod([j*.94,0,-4.46],[j*.94,0,-5.31],.24,.037,C.rust,M.metal,5,true);
        }
        for(const z of [-3.61,0,3.61])d.box(0,.24,z,9.91,.27,.39,C.rust,M.metal);
        if(m.mid)for(const s of both)d.at(2.91*s,0,5.01).ring(.47,.47,.12,C.iron,M.metal,true);
      });
    },
    vineyard(m){
      vineyard(m,25.41,4,0x622758);
      for(const s of both)m.at(6.36*s,0,-9.41).quay(9.49,4.61,6.74,stone).at(0,0,0).house(7.13,3.97,4.19,ochre,C.rust,C.pine);
    },
    echo(m){
      const p=m.quay(9.81,7.17,1.17,stone);
      swallow(p,8.31,4.16,4);
    },
  });

  record("leman",[3.14,.46,2.31,-.27],{
    jetty(m){
      const p=m.deck(17.36,6.71,1.93,5);
      p.at(-4.84,0,-.13).hut(5.31,4.34,3.61,C.cream,0x4c715f);
      p.at(6.93,0,1.71).mast(6.87,C.white,C.red);
      for(const s of both)p.at(3.14,0,2.91*s).rail(8.19,1.13,8,C.bone);
      if(m.mid)p.ladder(5.43,3.39,-2.71,0);
    },
    pumps(m){
      const p=m.quay(18.67,10.43,1.24,C.stone);
      p.at(-3.41,0,-.86).house(9.86,6.69,5.16,C.cream,0x366954,C.pine);
      for(const s of both){
        const f=p.at(5.61,0,s*2.34);
        f.post(0,0,0,2.43,1.93,C.steel);
        f.post(0,0,2.43,2.67,2.01,C.iron);
        f.at(0,2.67,0).jet(.51,7.34);
        if(m.mid)f.at(0,1.19,1.94).clock(.79);
      }
      p.at(0,0,4.71).rail(15.47,1.11,13,C.bone);
    },
    nozzles(m){
      m.silt(-2.42,7.59,7.57,0x677e78);
      for(let i=-2;i<=2;i++){
        const p=m.at(2.39*i,-2.21,0);
        p.line([[0,0,-4.43],[0,0,4.61]],.36,C.steel,M.metal,m.n(11,7,5));
        for(const s of both)nozzle(p.at(0,.04,2.69*s),.71,C.blue);
      }
    },
    ferry(m){
      const f=m.orbit(6.16,38.17,-.41,18.19,5.68,1.21);
      f.ferry(18.19,5.68,C.red);
      f.wake(18.19,5.68,3.74);
      for(const s of both)f.at(2.86*s,1.68,-2.11,s*PI*.5)
        .moving(t=>[0,0,0,0,0,s*.61*t]).wheel(1.81,.61,10,C.red,M.metal);
      f.at(0,5.43,-4.36).mast(3.19,C.iron,C.red);
    },
    echo(m){
      const p=m.deck(10.91,4.73,1.24,3);
      p.at(-3.61,0,1.31).mast(4.97,C.iron,C.red);
      p.at(0,0,-1.91).rail(9.79,.93,6,C.white);
      if(m.mid)p.ladder(2.47,2.39,-1.93,0);
    },
  });

  function chalet(m,w,d,h){
    m.house(w,d,h,C.wood,C.iron,C.timber);
    const p=m.at(0,.34,d*.5+.97);
    p.box(0,-.19,0,w+.57,.43,2.03,C.oak,M.wood);
    p.at(0,0,.91).rail(w+.36,1.21,Math.floor(w),C.timber);
    for(const s of both){
      p.at(s*w*.49,0,0,PI*.5).rail(1.86,1.21,3,C.timber);
      if(m.mid)m.post(s*w*.31,0,h-.51,h+1.86,.41,C.stone,M.rock);
    }
  }
  record("bariloche",[2.96,.14,4.23,-.76],{
    chalet(m){
      const p=m.quay(16.87,11.61,1.09,C.stone);
      chalet(p.at(-.37,0,-.39),11.67,7.71,5.91);
      for(const s of both)p.at(6.94*s,0,-1.06).pine(7.67,C.pine,true);
    },
    skiPier(m){
      const p=m.deck(18.67,7.91,1.73,5);
      for(let i=-2;i<=2;i++){
        const q=p.at(3.66*i,0,-2.84);
        q.mast(6.11+.69*cos(i),C.bone,i%2?C.red:C.blue);
        if(m.mid)for(const s of both){
          q.at(0,0,1.73).lean(.16,.27*s,d=>d.box(0,1.69,0,.27,3.47,.17,s<0?C.red:C.blue,M.paint));
        }
      }
      p.at(0,0,3.41).rail(17.69,1.17,14,C.bone);
    },
    grooves(m){
      const p=m.at(0,-.79,0,-.17);
      m.at(0,0,0,-.17).footing(-.79,8.11,12.41,C.sand,M.sand);
      for(const s of both){
        p.box(1.21*s,.06,0,.41,.13,12.29,C.trail,M.sand);
        if(m.mid)for(const x of both)p.box(1.21*s+.28*x,.13,0,.13,.28,12.34,C.cream,M.sand);
        if(m.near)for(let j=-3;j<=3;j++)p.at(3.41*s,.03,j*1.56).rock(.37,.54,.43,C.stone);
      }
    },
    pines(m){
      const p=m.bank(15.77,4.91,1.09,C.stone,M.rock);
      p.at(-4.41,0,-.61).pine(14.86,0x216045,true);
      p.at(4.61,0,.39).pine(12.54,0x2a654e,true);
      for(const s of both)p.at(10.31*s,-.17,.71).rock(2.31,1.61,1.63,C.snow,M.snow);
      if(m.mid)m.at(-.61,.14,3.84).grass(1.54,C.moss);
    },
    echo(m){
      const p=m.quay(10.23,7.41,1.13,C.stone);
      chalet(p.at(0,0,-.99),7.21,4.47,3.84);
    },
  });
})();

(() => {
  "use strict";
  // T19 — survey flotilla, races and signal flags.
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  const navy=0x203153;
  const pennants=[C.red,C.white,C.blue,C.gold,C.teal];

  function sonar(m,l,c,radome=5.67){
    const p=m.float(l,3.54,.76);
    p.hull(l,3.54,1.21,c,.91,C.steel);
    p.at(0,1.19,.74).wheelhouse(3.14,3.26,2.14,C.cream);
    p.post(0,1.09,3.31,radome+.07,.116,C.iron);
    p.oval(0,radome,1.09,.61,.41,.61,C.bone);
    const dish=p.at(0,radome-.8,1.16).moving(t=>[0,0,0,t*1.41]);
    dish.box(0,0,0,2.31,.21,.23,C.steel,M.metal);
    for(const s of both)p.rod([1.13*s,1.33,-2.61],[.64*s,3.43,-4.41],.11,.104,C.orange,M.metal);
    p.box(0,3.39,-4.41,1.64,.21,.24,C.orange,M.metal);
    p.post(0,-4.41,2.14,3.43,.059,C.iron);
    p.oval(0,1.94,-4.41,.56,.47,.41,C.gold,M.paint);
    m.cleat(p,-4.2,1.41,2.31);
  }

  record("whaling",[2.46,.39,3.87,-.47],{
    research(m){
      sonar(m.at(-3.87,0,-1.31,-.71),11.23,C.red);
      sonar(m.at(3.47,0,1.16,-.44),12.46,0x356981);
    },
    museum(m){
      const f=m.at(0,0,0,.26),p=f.float(17.91,8.94,.97);
      for(const z of both){
        p.at(0,0,z*3.13,PI*.5).hull(19.77,2.11,1.03,navy,.86,C.steel);
        p.at(0,1.46,4.13*z).rail(17.33,1.19,13,C.bone);
      }
      p.box(0,1.23,0,18.43,.46,8.67,C.oak,M.wood);
      p.rod([-7.91,5.91,0],[7.81,5.61,0],.46,.17,C.bone,M.rock,m.n(9,7,5));
      for(const x of both)p.post(6.51*x,0,1.43,5.84,.147,C.iron);
      for(let j=-4;j<=4;j++){
        const d=p.at(j*1.51,5.76-.041*j,0,PI*.5),r=2.83-.109*j*j;
        d.lean(0,PI,q=>q.arch(r,3.16-.11*j*j,.24,.31,C.bone));
      }
      p.oval(-7.56,5.46,0,1.69,.99,1.54,C.bone,M.rock);
      if(m.mid)p.at(7.21,1.46,2.37).mast(6.68,C.iron,C.blue);
      f.cleat(p,-3.04,1.57,9.81);
    },
    shadow(m){
      m.silt(-2.31,7.49,7.08,0x52686a);
      const p=m.at(0,-2.21,0);
      p.rock(6.47,5.86,.71,0x8e816b,M.sand);
      for(let i=0;i<8;i++){
        const a=i*2.39,r=1.44*Math.sqrt(i);
        p.at(r*sin(a),.58,r*cos(a),a).shell(.93,i%2?C.cream:0xcc8679,false);
      }
      // A low travelling silhouette below the surface with paired flukes.
      const q=m.at(0,-.34,0,.16).moving(t=>[1.07*sin(t*.71),0,.41*cos(t*.81),.17*sin(t*.73)]);
      q.oval(.61,0,0,3.43,.12,1.31,0x132937,M.bed);
      q.rod([-1.61,0,0],[-4.34,0,0],.23,.11,0x132937,M.bed);
      for(const s of both){
        q.tri([-4.76,0,0],[-3.13,0,0],[-5.34,.039,2.16*s],0x102838,M.bed);
        q.tri([1.46,0,.46*s],[.74,0,1.14*s],[-.61,.011,2.36*s],0x102838,M.bed);
      }
    },
    mast(m){
      const p=m.bank(5.94,5.27,1.23,C.stone,M.rock);
      p.post(0,0,0,15.46,.54,C.timber,M.wood,.24);
      p.post(0,0,14.61,15.66,.35,C.iron);
      const yaw=p.yaw;
      // A weather vane points into the same wind that drives the swell.
      // Keep the pivot vertical, even in a squall.
      const vane=p.at(0,15.27,0).moving((t,w)=>{
        const x=w?.windX||0,z=w?.windZ||0;
        const heading=x||z?Math.atan2(z,-x)-yaw:.61+.47*sin(.34*t);
        return [0,0,0,heading+.067*sin(1.94*t)];
      });
      vane.box(0,0,0,7.69,.25,.29,C.iron,M.metal);
      // Folded metal arrow and split tail remain visible end-on. The
      // four fixed compass arms below the bearing point north, east, etc.
      const base=[[1.96,1.19,0],[1.96,0,.68],[1.96,-1.19,0],[1.96,0,-.68]];
      vane.quad(...base,C.rust,M.paint);
      for(let j=0;j<4;j++){
        vane.tri(base[j],base[(j+1)%4],[4.74,0,0],j%2?C.red:0xfa4028,M.paint);
        const arm=p.at(0,13.07,0,j*PI*.5-yaw);
        arm.box(0,0,1.52,.194,.22,3.04,C.gold,M.metal);
        arm.rod([0,0,2.77],[0,0,3.73],.38,.049,j===2?C.red:C.cream,M.paint,5,true);
        if(m.mid)arm.rod([0,-1.31,0],[0,0,1.93],.083,.062,C.iron,M.metal,4);
      }
      for(const s of both){
        vane.rod([1.96,1.19*s,0],[4.74,0,0],.084,.093,C.orange,M.paint,4);
        const tail=vane.at(-1.83,0,0,.46*s);
        tail.box(-1.16,0,0,2.34,1.94,.13,C.straw,M.wood);
        for(const y of both)tail.box(-1.16,.78*y,0,2.36,.134,.21,C.red,M.paint);
        if(m.mid)p.rod([3.44*s,0,-1.41],[0,12.37,0],.071,.084,C.straw,M.fabric,4);
      }
    },
    echo(m){
      const f=m.at(0,0,0,1.16);
      sonar(f,10.43,C.red,4.91);
    },
  });

  function bunting(m,w,h,n){
    const p=j=>[w*(j/n-.5),h-1.11*sin(j*PI/n),0];
    for(const s of both)m.post(s*w*.5,0,0,h+.31,.103,C.iron);
    for(let i=0;i<n;i++){
      const a=p(i),b=p(i+1),c=p(i+.5);
      m.tri(a,b,[c[0],c[1]-.81,.21],pennants[i%5],M.flag);
      if(m.mid)m.rod(a,b,.031,.034,C.straw,M.fabric,4);
    }
  }

  function people(m,w,n,active){
    const count=m.n(n,Math.ceil(n*.74),Math.ceil(n*.47));
    for(let j=0;j<count;j++){
      const x=(j/(count-1)-.5)*w,h=1.51+.29*sin(j*2.39);
      const coat=pennants[(j*3+1)%5],skin=[0x955c3c,0xf5c394,0xd78b56][j%3];
      const p=m.at(x,0,0);
      p.box(0,h*.57,0,.49,h*.51,.37,coat,M.fabric);
      p.bead(0,.84*h,0,.21,.269,.216,skin);
      if(m.mid){
        for(const s of both){
          p.rod([s*.14,.38*h,0],[s*.17,.01,.054*s],.108,.091,C.navy,M.fabric,4);
          const z=active&&j%3!==0?1.19:.47;
          p.rod([s*.13,h*.74,0],[s*.41,h*z,.17],.073,.066,skin,M.matte,4);
        }
      }else p.box(0,.27*h,0,.37,.53*h,.29,C.navy,M.fabric);
      if(m.near&&!(j%4))p.box(0,h*.981,.11,.44,.121,.46,coat,M.fabric);
    }
  }

  function stand(m,w,d,n,h){
    const q=m.quay(w,d,1.29,C.stone);
    for(let j=0;j<n;j++){
      const f=q.at(0,0,d*(.5-(j+.5)/n)),y=h*(j+1);
      f.box(0,y*.5,0,w-.11,y,d/n,j%2?C.white:C.red,M.rock);
      if(m.mid)for(let i=0;i<8;i++)f.box(w*((i+.5)/8-.5),y+.21,0,.71*w/8,.43,.57,C.blue,M.paint);
    }
    return q;
  }
  function jury(m,l,b){
    const q=m.float(l,b,.91);
    for(const s of both){
      q.at(b*.39*s,0,0).hull(l,b*.23,1.33,C.white,.81,C.steel);
      q.at(.46*b*s,1.64,.13,PI*.5).rail(l*.69,.87,9,C.white);
    }
    q.box(0,1.46,0,b*.97,.39,l*.81,C.bone,M.paint);
    q.at(0,1.66,0).wheelhouse(b*.81,l*.48,2.43,C.white);
    q.at(0,4.16,.41).mast(4.86,C.iron,C.red);
    if(m.mid)bunting(q.at(0,1.63,-.31*l),.77*b,4.29,6);
    m.cleat(q,-l*.41,1.61,b*.64);
    return q;
  }

  record("stadium",[2.37,-.81,3.13,.37],{
    stands(m){
      for(const s of both){
        const p=stand(m.at(5.04*s,0,0,-.21*s),9.07,7.36,4,.79);
        bunting(p.at(0,3.14,-2.84),8.56,3.21,11);
      }
    },
    jury(m){jury(m.at(0,0,0,1.01),17.81,7.14);},
    mooringChain(m){
      m.silt(-2.67,7.25,7.64,0x735953);
      for(const s of both){
        const p=m.at(s*2.67,-1.31,0,s*.14);
        for(const z of both){
          p.box(0,-.74,z*4.01,2.81,1.66,2.27,C.concrete,M.rock);
          p.at(0,.09,z*3.49).ring(.49,.53,.133,C.rust);
        }
        p.at(0,-.16,-3.47).lean(PI*.5,0,q=>q.chain(10,.57,C.iron));
      }
    },
    crowd(m){
      const p=m.quay(26.41,10.78,1.91,C.steel);
      for(let i=0;i<4;i++){
        const f=p.at(0,0,3.39-i*2.14),y=(i+1)*1.44;
        f.box(0,y*.5,0,25.79,y,2.14,i%2?C.red:C.bone,M.rock);
        people(f.at(0,y,0),24.11,26,true);
      }
      bunting(p.at(0,5.76,-4.14),25.41,4.17,21);
      p.at(0,1.49,4.47).rail(25.71,1.09,13,C.steel);
    },
    echo(m){
      const p=stand(m,10.86,5.81,3,.74);
      bunting(p.at(0,2.19,-1.91),10.34,2.91,11);
    },
  });

  function yacht(m,l,c,s){
    const b=l*.29,f=m.float(l,b,.76);
    f.hull(l,b,1.16,C.white,.91,C.oak);
    const h=l*.76;
    f.post(0,.09,1.13,h,.091,C.steel);
    f.sail([0,h-.19,.06],[0,1.93,.11],[s*.23*l,1.94,-.36*l],c,.74*s);
    f.sail([0,h*.89,.13],[0,1.24,.43*l],[s*.091*l,1.71,.064*l],C.white,.54*s);
    if(m.mid){
      f.at(0,h-.67,0).flag(.56,c);
      f.rod([0,1.84,.13],[s*.23*l,1.93,-.36*l],.083,.074,C.iron,M.metal);
    }
    m.cleat(f,-.41*l,1.36,-.21*l);
    return f;
  }

  function masts(m,count,h){
    const p=m.float(13.71,2.23,.61);
    p.hull(13.71,2.23,.57,C.teal,.69,C.oak);
    for(let j=0;j<count;j++){
      const z=9.81*(j/(count-1)-.5),q=p.at(0,.67,z);
      q.mast(h-.58*cos(j*2.39),C.bone,pennants[j%5]);
      if(m.mid)for(const s of both)q.rod([0,h-1.23,0],[.87*s,.11,.31*s],.037,.041,C.straw,M.fabric,3);
    }
    m.cleat(p,-6.14,.79,1.67);
  }

  record("spinnaker",[3.63,-.23,4.14,.73],{
    masts(m){
      for(let j=-1;j<=1;j++)masts(m.at(0,0,j*4.31,PI*.5),5,7.06-.46*j);
    },
    yachts(m){
      yacht(m.at(-5.41,0,-.36,-.47),13.61,C.red,1);
      yacht(m.at(5.21,0,1.44,.36),13.14,C.blue,-1);
    },
    sardines(m){
      m.silt(-2.53,7.14,7.58,0x326580);
      for(const s of both){
        const p=m.at(2.94*s,-1.91,0,.26*s);
        p.oval(0,0,0,1.01,.14,4.81,0x18283a,M.bed);
        p.box(0,.27,0,.37,.53,5.74,0x26374a,M.metal);
      }
      m.at(0,-.71,0,.27).school(24,C.ice,1.09);
    },
    rigging(m){
      const p=m.deck(23.61,11.86,1.96,6);
      p.box(0,2.17,-.37,21.67,4.36,8.41,C.bone,M.rock);
      for(const s of both)p.at(0,0,s*4.21-.37,s<0?PI:0).face(21.33,4.36,13,1,0x277b9d,C.bone);
      for(let j=-1;j<=1;j++){
        const f=p.at(j*7.14,4.24,-.34);
        const h=j?7.34:10.76,c=j?C.white:C.blue;
        f.post(-3.16,0,0,h,.13,C.steel);
        for(const s of both){
          f.sail([-3.16,h,0],[-3.16,.41,s*4.39],[3.46,.51,s*4.11],c,.27*s);
          f.rod([-3.16,h,0],[3.46,.51,s*4.11],.069,.069,C.straw,M.fabric,4);
        }
        f.sail([-3.16,h,0],[3.46,.51,4.11],[3.46,.51,-4.11],c,.27);
        if(m.mid)f.at(-3.16,h-.67,0).flag(.63,C.red);
      }
      const rope=p.at(0,2.04,4.71);
      for(const s of both)rope.at(.81*s,0,0,.26*s).ring(1.37,1.06,.21,C.straw,M.fabric);
      rope.line([[-3.71,.61,.01],[-1.28,.64,0],[.27,-.67,.24],[2.46,-.69,-.07],[3.41,-.41,.14]],.174,C.straw,M.fabric,6);
    },
    echo(m){masts(m.at(0,0,0,1.19),3,4.16);},
  });

  record("regatta",[2.66,-.19,3.37,.67],{
    yachts(m){
      yacht(m.at(-4.37,0,.29,.43),11.56,C.gold,1);
      yacht(m.at(4.69,0,-1.71,.61),10.96,C.teal,1);
    },
    jury(m){
      const f=m.at(0,0,0,-1.13),q=f.float(17.41,5.36,.91);
      q.tug(17.41,5.36,0x1e6087);
      bunting(q.at(0,1.67,-5.61),4.21,4.89,6);
      f.cleat(q,-8.41,1.77,3.69);
    },
    anchor(m){
      m.silt(-1.57,7.19,7.73,0xa1825f);
      const p=m.at(0,-1.27,-.41,.46);
      p.anchor(8.43,0xc38931);
      p.at(0,0,4.14).lean(PI*.5,0,q=>q.chain(4,.51,C.steel));
    },
    flags(m){
      const p=m.quay(22.67,11.63,1.47,0xbdc8c0);
      p.at(0,0,-1.64).house(15.86,6.97,6.79,C.bone,0x275783,C.red);
      bunting(p.at(0,0,4.76),20.31,10.63,18);
      for(const s of both)p.at(8.91*s,0,.37).mast(12.91,C.steel,s<0?C.gold:C.red);
      if(m.mid)p.at(0,7.34,1.97).clock(1.59);
    },
    echo(m){yacht(m.at(0,0,.11,1.11),7.21,C.gold,-1);},
  });

  function kite(m,r,c){
    const p=[0,.17*r,.31*r];
    for(const s of both){
      m.tri([0,r,0],[s*r*.81,.24*r,0],p,c,M.flag);
      m.tri([s*r*.81,.24*r,0],[0,-r,0],p,s<0?C.white:C.gold,M.flag);
      m.rod([s*r*.81,.24*r,0],p,.044,.036,C.timber,M.wood,4);
    }
    m.line([[0,r,0],p,[0,-r,0],[.46,-1.51*r,-.37],[-.23,-1.94*r,-.61]],.046,C.red,M.fabric);
  }

  record("dahab",[2.46,.41,3.74,-.29],{
    tents(m){
      const p=m.bank(10.47,7.11,.97,C.sand);
      for(const s of both){
        p.at(4.61*s,0,.43).tent(3.93,5.67,s<0?C.red:C.gold,C.cream);
        p.at(6.84*s,0,-2.31).palm(7.11,C.leaf,-.31*s);
      }
    },
    kites(m){
      const p=m.bank(8.46,5.03,.86,C.sand);
      for(let i=-1;i<=1;i++){
        const f=p.at(4.61*i,0,0);
        f.post(0,0,0,2.31,.11,C.timber,M.wood);
        const q=f.at(0,1.93,0).moving(t=>[.41*cos(t+i),5.91+.76*cos(t*.87+i),.81+.34*sin(t),.67*sin(t*.67+i)]);
        kite(q,2.31,pennants[i+2]);
        q.tie([0,0,.27],f,[0,1.93,0],.046,C.cream);
      }
    },
    sinkhole(m){
      const n=m.n(21,14,9);
      m.turn([[-2.98,7.47,C.sand],[-.37,6.94,0x83a075],[-.64,4.91,0x38869e],[-2.974,3.19,0x102348]],n,M.bed);
      if(m.mid)for(let j=0;j<7;j++){
        const a=j*TAU/7;
        m.at(5.31*sin(a),-.81,5.31*cos(a),a).rock(.93,1.11,.71,0x32819d);
      }
    },
    funnel(m){
      // The standing whirl lies at the water's edge. The taller funnel in
      // the distance belongs to the timed event. Two speeds convey shear
      // without changing the map's physical current or adding a collider.
      const n=m.n(29,17,10);
      m.turn([[-.95,13.69,0x68b4b1],[-.27,11.31,0x1e7a9e],[-.13,5.67,0x0b3869],
        [-.86,3.54,0x0a234c]],m.n(27,19,12),M.bed);
      for(const outer of [true,false]){
        const p=m.moving(t=>[0,.05*sin(2*t),0,t*(outer?.37:.89)]);
        for(let i=0;i<3;i++){
          const point=(u,w)=>{
            const a=(.98*u+i/3)*TAU+.091*sin(13*u+i);
            const r=(outer?7.46:2.33)+4.87*u+.39*sin(4*a+i)+w;
            const crest=(outer?1.06:.68)*(.59+.34*sin(3.21*a)+.14*cos(11*a));
            const y=.16+crest*sin(PI*u)-Math.abs(w)*.36;
            return [r*cos(a),y,r*sin(a)];
          };
          for(let j=0;j<n;j++){
            const a=j/n,b=(j+1)/n;
            const tint=outer?0x3eabc6:0x186c94;
            p.quad(point(a,-.88),point(a,0),point(b,0),point(b,-.88),tint,M.falls);
            p.quad(point(a,0),point(a,.79),point(b,.79),point(b,0),0xa9dbea,M.spray);
            if(m.mid&&j%3===0)p.rod(point(a,0),point(b,0),.24,.19,C.white,M.spray,4);
          }
        }
      }
      // Spray breaks on the sheltering reef and leaves an unobstructed
      // view of the spiral between the two volcanic outcrops.
      for(const s of both){
        const f=m.at(11.57*s,0,-6.73);
        f.rock(2.49,2.68,s<0?2.36:3.47,0x9f7156,M.rock,.09);
        f.at(-1.73*s,0,.53).spray(s<0?4.13:5.34,C.white,1.47);
      }
    },
    echo(m){
      const p=m.bank(6.66,4.74,.91,C.sand);
      p.tent(4.01,5.29,C.orange);
      if(m.mid)p.at(3.96,0,-1.26).grass(1.67);
    },
  });
})();

(() => {
  "use strict";
  // T20 — nesting ledges, lunar lagoons and island shrines.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  const marble=0xe6e1d4,indigo=0x323d70,opal=0x52ead3;

  function nest(m,r){
    m.turn([[0,r*.63,C.timber],[.18*r,r,C.oak],[.41*r,r*.91,C.straw],[.38*r,r*.76,C.timber],[.14*r,.54*r,C.wood]],
      m.n(13,9,7),M.wood,false);
    for(let i=0;i<m.n(16,11,7);i++){
      const a=i*TAU/m.n(16,11,7),q=m.at(0,0,0,a);
      q.rod([-.57*r,.13*r,.84*r],[.56*r,.43*r,.84*r],.041*r,.031*r,i%2?C.straw:C.oak,M.wood,4);
    }
    for(let j=0;j<3;j++){
      const a=j*TAU/3,f=m.at(r*.31*sin(a),.41*r,.31*r*cos(a));
      f.oval(0,0,0,.227*r,.347*r,.23*r,0xffefd0,M.rock);
      if(m.mid)for(let k=0;k<4;k++){
        const d=1.71*k;
        f.bead(.19*r*cos(d),r*(.129+.061*cos(k)),.19*r*sin(d),.041*r,.051*r,.041*r,C.timber,M.rock);
      }
    }
  }

  record("gulls",[3.94,.39,2.77,-.61],{
    eggs(m){
      const p=m.bank(10.49,7.63,1.66,marble,M.rock);
      nest(p.at(-2.31,0,.19),4.63);
      p.at(4.17,0,-.71,-.89).bird(3.21);
      if(m.mid)for(const x of [-6.91,2.71,5.63])p.at(x,0,2.73).grass(1.48,0xb1a55f);
    },
    nests(m){
      for(const [x,z,r,h] of [[-5.73,-1.27,5.36,8.69],[2.67,-3.11,4.76,6.37],[3.91,3.54,4.56,3.86]]){
        const f=m.at(x,0,z);
        f.rock(r,r*.91,h,marble,M.rock,.09);
        nest(f.at(.14*r,h-.03,.11*r),r*.48);
        if(m.mid)f.at(-.31*r,h-.01,.24*r,-.37).bird(1.31);
      }
    },
    feathers(m){
      m.silt(-2.35,7.16,7.07,0x3e5368);
      for(let j=0;j<7;j++){
        const a=j*2.39,d=Math.sqrt(j)*1.76;
        const f=m.at(d*cos(a),-1.08+.31*sin(j),d*sin(a),a);
        const n=m.n(13,8,4);
        const p=(u,v)=>[.28*sin(u*PI)+v*(v<0?.39:.57)*sin(u*PI),.21*sin(TAU*u)+.07*v*sin(u*PI),
          3.31*(u-.5)+.2*Math.abs(v)*sin(u*PI)];
        f.rod([-.05,-.13,-2.14],p(0,0),.063,.043,C.bone,M.wood,5);
        for(let i=0;i<n;i++){
          const a=i/n,b=(i+1)/n;
          f.rod(p(a,0),p(b,0),.043,.038,C.straw,M.wood,4);
          for(const s of both){
            const c=i>n*.71?0x38485a:i%2?C.bone:C.white;
            if(!i)f.tri(p(a,0),p(b,0),p(b,s),c,M.fabric);
            else if(i+1===n||m.near&&i===5&&s<0)f.tri(p(a,0),p(b,0),p(a,s),c,M.fabric);
            else f.quad(p(a,0),p(b,0),p(b,s),p(a,s),c,M.fabric);
          }
        }
      }
    },
    spires(m){
      for(const [x,z,h] of [[-10.81,1.37,8.14],[-5.46,-3.23,12.37],[.61,-4.73,15.87],[6.71,-2.61,11.31],[9.46,4.13,5.81]]){
        const f=m.at(x,0,z,.23*x);
        f.rock(4.71,4.31,h,marble,M.rock,-.14);
        f.at(-1.11,h-.04,.61,.41*x).bird(2.07);
        if(m.mid)f.at(.17,h-.19,.43).grass(1.71,C.moss);
      }
    },
    echo(m){
      const p=m.bank(6.11,4.81,1.33,C.bone,M.rock);
      nest(p.at(1.49,0,.31),2.64);
      p.at(-2.71,0,.13,.91).bird(2.87);
    },
  });

  function mushroom(m,h,c){
    m.turn([[-.16,h*.16,0x236278],[.31*h,h*.11,0x55adb7,.11*h],[.73*h,h*.061,C.ice,.17*h]],m.n(9,7,5),M.rock);
    const q=m.at(.17*h,.66*h,0);
    q.turn([[-.04*h,.07*h,C.ice],[.06*h,.37*h,c],[.14*h,.31*h,c],[.28*h,.19*h,c],[.32*h,.031*h,C.white]],
      m.n(14,9,6),M.glass);
    q.at(0,.06*h,0).ring(.357*h,.357*h,.031*h,c,M.light,true);
    if(m.mid)for(let j=0;j<5;j++){
      const a=j*TAU/5;
      q.oval(.17*h*cos(a),.281*h,.17*h*sin(a),.043*h,.036*h,.043*h,C.ice,M.light);
    }
  }
  function moonSpire(m,h){
    m.turn([[-.87,1.83,indigo],[h*.39,1.13,0x30506b],[h*.73,1.33,0x4f8199],[h,.071,C.cyan]],m.n(7,6,5),M.glass,false);
    m.at(0,h*.71,0).ring(1.33,1.33,.12,opal,M.light,true);
    if(m.mid)m.at(0,h*.63,0).ring(1.34,1.34,.073,C.ice,M.light,true);
  }

  record("moon",[3.17,-.37,4.19,.67],{
    mushrooms(m){
      const p=m.bank(9.61,6.66,1.14,indigo,M.rock);
      for(const [x,z,h,c] of [[-5.67,1.43,5.41,opal],[-2.16,-1.69,8.91,0x7896ff],[3.71,-.89,6.93,0xe275f3],
        [1.01,2.71,4.19,opal],[5.41,2.41,3.01,0xd547e4]])mushroom(p.at(x,0,z),h,c);
    },
    spires(m){
      const p=m.bank(11.13,4.79,1.16,indigo,M.rock);
      for(let j=-2;j<=2;j++)moonSpire(p.at(4.07*j,0,1.34*cos(j*2.41)),10.91-2.31*Math.abs(j));
    },
    plankton(m){
      m.silt(-2.66,7.54,7.33,0x16496c);
      const n=m.n(51,29,17);
      const q=m.moving(t=>[0,.13*sin(t),0,t*.16]);
      for(let i=0;i<n;i++){
        const a=i*TAU*2.71/n,r=1.34+i*4.54/n;
        const d=q.at(sin(a)*r,-1.43+.64*sin(3*a),cos(a)*r,a);
        d.bead(0,0,0,.23,.17,.29,i%3?opal:C.ice,M.light);
        if(m.mid)d.bead(.44,-.21,.26,.121,.09,.13,0xbb68ff,M.light);
        if(m.near)d.bead(-.29,.19,-.31,.119,.13,.11,C.cyan,M.light);
      }
    },
    mirror(m){
      const p=m.bank(14.86,12.81,1.03,indigo,M.rock);
      p.turn([[-.11,9.04,0x1d2b63],[.071,9.27,0x335692],[.14,8.86,0x467cbd]],m.n(22,16,10),M.glass);
      p.at(0,.16,0).ring(9.11,9.11,.16,opal,M.light,true);
      for(let j=-3;j<=3;j++){
        const f=p.at(0,0,0,j*.57).at(0,0,-10.07);
        f.column(6.31,.58,C.snow);
        f.at(0,6.36,0).star(1.46,6,C.lamp,M.light);
      }
      const q=p.at(0,6.71,-1.91);
      q.ring(4.61,4.61,.36,0xa7ddff,M.light);
      q.at(0,0,.41).star(2.49,7,C.white,M.light);
    },
    echo(m){
      const p=m.bank(6.57,4.16,.94,indigo,M.rock);
      moonSpire(p.at(-2.16,0,.27),5.71);
      moonSpire(p.at(2.19,0,-.49),4.33);
    },
  });

  function statue(m,h,c){
    m.post(0,0,0,h*.17,h*.21,C.stone,M.rock);
    m.turn([[.17*h,.169*h,c],[h*.43,.117*h,c],[.67*h,.146*h,tint(c,.87)],[.76*h,.13*h,c],[.81*h,.047*h,c]],
      m.n(10,8,6),M.rock,false);
    m.oval(0,.91*h,.017*h,.079*h,.113*h,.094*h,c,M.rock);
    m.rod([0,.91*h,.091*h],[0,.87*h,.121*h],h*.024,h*.017,c,M.rock,5);
    for(const s of both){
      m.rod([s*.127*h,h*.71,0],[s*.19*h,h*.52,.067*h],.056*h,.046*h,c,M.rock);
      m.rod([s*.19*h,h*.52,.067*h],[s*.121*h,h*.49,.14*h],.046*h,.041*h,c,M.rock);
      if(m.mid)m.bead(s*.032*h,.93*h,.101*h,h*.016,h*.011,h*.013,C.stone,M.rock);
    }
    if(m.near)for(let i=0;i<8;i++){
      const a=i*TAU/8;
      m.rod([sin(a)*.161*h,.19*h,cos(a)*.161*h],[sin(a)*.114*h,.43*h,cos(a)*.114*h],
        .019*h,.011*h,tint(c,.79),M.rock,4);
    }
  }
  function sun(m,r){
    m.at(0,0,-.41).disc(r,.81,C.gold,M.metal);
    for(const s of both)m.at(0,0,.44*s,s<0?PI:0).ring(.81*r,.81*r,.091*r,C.lamp,M.light);
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      m.lean(0,a,p=>p.rod([0,r*.91,0],[0,r*1.49,0],.168*r,.023*r,C.gold,M.metal,m.n(7,5,4),true));
    }
  }

  record("naxos",[3.21,.36,4.11,-.37],{
    columns(m){
      const p=m.quay(17.31,8.37,1.21,marble);
      for(let j=-2;j<=2;j++){
        const q=p.at(3.31*j,0,-.69);
        q.column(8.11-1.71*(j===1),.83,marble);
        if(m.mid)q.at(-.89,0,2.41).grass(2.31,0x9f6794);
      }
    },
    rubble(m){
      const p=m.bank(10.81,7.81,1.47,marble,M.rock);
      p.at(-4.37,0,-2.07).column(6.33,1.13,marble);
      p.at(4.86,0,.61).column(3.21,1.46,marble);
      p.at(.91,1.41,-2.87,-.37).lean(PI*.5,0,q=>q.column(7.46,1.07,marble));
      if(m.mid)for(const s of both)p.at(5.41*s,.03,2.34).rock(2.17,2.49,1.47,C.cream);
    },
    statue(m){
      m.silt(-2.56,7.33,7.37,0x79968d);
      const p=m.at(3.01,-1.39,-.79,1.81);
      m.at(0,-2.71,0).rock(5.42,4.71,.42,0x74928c,M.bed);
      p.lean(-PI*.5,0,q=>{
        statue(q,6.21,C.bone);
        q.at(0,1.01,0).ring(1.31,1.31,.063,C.cyan,M.light,true);
        q.at(0,4.11,0).ring(.91,.91,.051,C.gold,M.metal,true);
      });
      for(const s of both){
        p.at(3.54*s,-.93,-3.11+s*.58).rock(1.39,1.74,1.07,C.stone);
        if(m.mid)p.at(2.41*s,-.87,-2.34).grass(.91,0x66aba6,7);
      }
    },
    disk(m){
      const p=m.quay(23.41,8.61,1.46,marble);
      for(const s of both)p.at(8.46*s,0,0).column(12.81,1.27,marble);
      p.box(0,13.43,0,21.03,1.36,4.26,marble,M.rock);
      sun(p.at(0,6.94,0),4.17);
      for(const s of both)p.post(0,0,s<0?.01:11.09,s<0?2.91:12.98,.17,C.stone,M.rock);
    },
    echo(m){
      const p=m.bank(6.46,4.83,1.16,marble,M.rock);
      p.at(-2.71,0,-.74).column(5.16,.91,marble);
      p.at(2.51,0,.46).column(3.74,.94,marble);
      if(m.mid)p.at(0,.01,1.41).grass(1.93,0x9f6794);
    },
  });

  record("crown",[4.09,.34,2.77,-.36],{
    statues(m){
      const p=m.quay(16.34,8.93,1.21,C.bone);
      for(const s of both){
        const q=p.at(4.09*s,0,0,-.29*s);
        statue(q,8.79,marble);
        q.post(s*1.41,1.29,0,8.33,.124,C.gold);
        q.at(s*1.41,8.41,1.31).star(.91,5,0xffbc2c);
        if(m.mid)q.at(0,8.71,.19).ring(.61,.51,.127,C.gold,M.metal,true);
      }
    },
    fountains(m){
      const p=m.quay(18.64,10.31,1.16,C.cream);
      for(let j=-1;j<=1;j++){
        const f=p.at(j*5.61,0,.61*j*j);
        f.post(0,0,0,1.21,2.51,C.stone,M.rock);
        f.post(0,0,1.21,1.47,2.61,C.gold,M.metal);
        f.post(0,0,1.47,1.58,2.36,C.ice,M.glass);
        f.at(0,1.58,0).jet(.56,j===0?9.27:5.86);
      }
    },
    disks(m){
      for(let j=-1;j<=1;j++){
        const p=m.at(4.31*j,-1.37+.31*j,1.64*sin(j*2.39),.37*j);
        p.post(0,0,-1.61-.31*j,-.39,2.13,C.stone,M.rock);
        p.mosaic(2.41,6,C.gold,0x8e2334);
        p.at(0,.19,0).lean(-PI*.5,0,q=>q.star(1.76,5,C.white));
      }
    },
    crown(m){
      const p=m.bank(13.71,10.36,1.46,marble,M.rock);
      p.turn([[0,6.71,0xb77a21],[2.71,7.61,C.gold],[3.27,7.71,0xffca5c],[3.27,6.94,C.gold],[1.41,6.41,0x96253b]],m.n(20,12,10),M.metal);
      for(let i=0;i<8;i++){
        const q=p.at(0,0,0,i*TAU/8).at(0,0,7.16);
        const h=i%2?8.41:10.41;
        q.rod([0,2.27,0],[0,h,.71],1.61,.23,C.gold,M.metal,m.n(9,7,5));
        q.oval(0,h,.71,.83,1.13,.91,0xeb2441,M.paint);
        q.at(0,1.53,.27).disc(.84,.24,i%2?0x0ddacf:0xff3467,M.glass);
        if(m.mid)q.at(0,1.53,.53).ring(.91,.91,.086,C.cream,M.metal);
      }
      for(const s of both)p.at(10.44*s,0,.19).palm(9.43,0xd99a2e,-.13*s);
    },
    echo(m){
      const p=m.quay(9.46,6.34,1.16,C.cream);
      statue(p,5.41,marble);
      for(const s of both)p.at(s*2.84,0,.23).column(3.87,.67,C.bone);
    },
  });

  function granite(m,r,h){
    m.rock(r,.81*r,h,0x9f8b81,M.rock,.14);
    for(let j=-2;j<=2;j++){
      const x=j*.21*r;
      const line=[[x+.21*r,.97*h,.3*r],[x+.11*r,.81*h,.61*r],[x,.44*h,.76*r],[x,.21*h,.81*r]];
      m.line(line,.116,0x705f58,M.rock,m.n(7,5,4));
      if(j%2){
        m.line(line.map(([x,y,z])=>[x-.31,y+.16,z+.13]),.104,C.pine,M.leaf,m.n(6,5,4));
        for(const [x,y,z] of line)m.at(x-.31,y,z+.13,.67*j).leaf(1.17,.49,-.41,C.leaf);
      }
    }
  }

  record("seychelles",[3.11,.43,4.06,-.67],{
    vineRock(m){
      granite(m.at(-3.47,0,.56),5.63,9.37);
      granite(m.at(4.31,0,-1.34,-.81),4.74,6.61);
      if(m.mid)for(const s of both)m.at(5.34*s,.11,3.31).grass(1.41);
    },
    pavilion(m){
      const p=m.quay(18.86,12.11,1.34,C.sand);
      p.box(0,1.97,0,13.71,3.93,9.01,0x319c7f,M.paint);
      for(const s of both){
        p.at(0,0,4.53*s,s<0?PI:0).face(13.66,3.76,7,1,0x215969,C.cream);
        p.at(6.87*s,0,0,PI*.5*s).face(8.96,3.76,4,1,0x215969,C.cream);
      }
      p.at(0,3.91,.03).dome(8.61,6.84,4.79,0x699746,0x335f36,M.rock,9);
      if(m.mid)for(const [y,r] of [[5.47,.94],[7.09,.76],[8.03,.51]])p.at(0,y,0).ring(8.61*r,6.83*r,.103,0x2d5239,M.rock,true);
      p.at(0,2.13,4.64).disc(.87,.16,C.cream);
      p.oval(0,2.09,4.89,.57,.41,.13,C.pine,M.rock);
    },
    shadows(m){
      m.silt(-2.49,7.58,7.19,0x80966e);
      for(const [x,z,a] of [[-3.61,-.94,.39],[.57,2.46,.86],[2.79,-2.11,-.24]]){
        const q=m.at(x,-.78,z,a).moving(t=>[.16*sin(t*.71+x),.11*sin(t*.43+z),.76*cos(t*.27+z),.16*sin(t*.54+z)]);
        q.oval(0,0,0,.91,.11,1.17,0x134148,M.bed);
        q.oval(0,.01,1.21,.34,.11,.44,0x133c46,M.bed);
        for(const s of both){
          q.oval(.73*s,0,-.71,.41,.087,.43,0x163537,M.bed);
          q.tri([.41*s,.01,.77],[1.84*s,0,.47],[.46*s,.01,-.16],0x14343a,M.bed);
        }
      }
    },
    atoll(m){
      m.cove(11.46,4.91,1.71,C.sand,1.99);
      for(const s of both)granite(m.at(10.13*s,0,3.41,s*.21),4.14,6.69);
      const wash=m.moving(t=>[0,.06*cos(1.26*t),1.43*sin(1.26*t)]);
      const p=(i,w)=>{
        const a=i*.091;
        return [9.47*sin(a),.21+.29*w,5.61-(8.73-1.69*w)*cos(a)];
      };
      for(let i=-16;i<16;i++){
        wash.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),0x92eef6,M.falls);
        wash.rod(p(i,1),p(i+1,1),.21,.24,C.white,M.spray,m.n(8,6,4));
      }
      for(const s of both)m.at(6.11*s,.91,-4.31).palm(9.41,C.leaf,-.19*s);
    },
    echo(m){
      const p=m.deck(9.71,6.66,1.41,3);
      p.wheelhouse(7.39,4.61,2.89,0x319c7f);
      p.at(0,3.01,0).dome(4.51,3.36,2.33,0x699746,C.pine,M.rock,7);
    },
  });
})();
