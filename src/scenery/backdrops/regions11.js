(() => {
  "use strict";
  // T11 — sandstone cliffs, salt ponds and desert observatories.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  const clay=0xb86038,limestone=0xe59a57;

  function gauge(m,h,w){
    m.box(0,(h-.8)*.5,0,w,h+.8,.21,0xffefbf,M.paint);
    for(const s of both){
      const f=m.at(0,0,.117*s,s<0?PI:0);
      const n=m.n(18,12,6);
      for(let i=0;i<n;i++){
        const d=i%3?.37:.79;
        f.panel((.43-d*.5)*w,(i+.47)*h/n,.012,w*d,h*.52/n,i%3?C.black:C.red);
      }
    }
  }

  record("canyon",[3.19,.88,4.14,-.27],{
    gauges(m){
      for(let j=0;j<3;j++){
        const h=9.19-2.37*j,f=m.at((j-1)*5.64,0,j-1,.21*j-.21);
        f.post(0,0,-.82,h,1.43,C.stone,M.rock,1.21);
        f.post(0,0,h-.23,h+.03,1.83,C.steel);
        f.at(0,h+.04,0).ring(1.63,1.63,.081,C.gold,M.metal,true);
        for(const s of both){
          gauge(f.at(0,0,1.41*s),h-.29,1.16);
          if(m.mid)f.at(0,h,1.34*s).rail(1.81,.93,3,C.orange);
        }
        if(m.near)f.at(1.39,0,0,PI*.5).ladder(0,.14,.01,h);
      }
    },
    hut(m){
      const p=m.at(-1.83,-.91,0,.21);
      p.hut(9.71,7.27,3.83,0x904730,0xc55d2e,.87);
      const d=m.at(4.44,0,-.68);
      d.post(0,0,-.84,10.47,.214,C.iron);
      d.at(0,9.43,0).flag(1.17,C.red);
      for(const s of both){
        d.rod([0,8.94,0],[.03,.21,4.21*s],.076,.084,C.steel,M.metal);
        d.post(0,4.21*s,-.79,.57,.23,C.stone,M.rock);
      }
      if(m.mid)d.at(0,6.17,0).disc(.74,.41,C.bone,M.metal);
    },
    grates(m){
      for(const s of both){
        const height=-1.47-.67*s;
        const q=m.at(2.81*s,height,.57*s,.18*s);
        // The two torn screens settle at different pitches. Meet each
        // corner with a separate cut end of the broken concrete frame.
        for(const z of [-4.42,4.42])q.box(0,-2.896-height,z,4.66,.18,.55,C.stone,M.rock);
        for(const x of [-2.17,2.17])for(const z of [-4.42,4.42]){
          const h=s*(x*sin(.11)*cos(.046)-z*sin(.046));
          q.post(x,z,-2.985-height,h-.06,.24,C.stone,M.rock);
        }
        q.lean(.046*s,.11*s,p=>{
          for(const j of both){
            p.box(j*2.17,0,0,.29,.26,9.67,C.rust,M.metal);
            p.box(0,0,j*4.74,4.61,.26,.23,C.rust,M.metal);
          }
          for(let j=-5;j<=5;j++){
            const z=.81*j;
            const y=j===s*2?.51:.07;
            const gap=j===s*2||j===s*3?.83:0;
            for(const e of both)p.rod([2.21*e,0,z],[gap*e,y,z+gap*e*.49],.094,.088,C.iron,M.metal,m.n(9,6,4));
          }
        });
      }
    },
    lift(m){
      const n=m.n(32,22,14),r=9.81;
      const p=(j,d,y)=>[d*sin(TAU*j/n),y,d*cos(TAU*j/n)];
      for(let i=0;i<n;i++){
        const c=i%4?0x9b8270:0xc08651;
        for(const [a,b] of [[r,r],[r-.67,r-.67]]){
          const h=5.81+1.53*cos(i*TAU/n+PI);
          const k=5.81+1.53*cos((i+1)*TAU/n+PI);
          m.quad(p(i,a,-.91),p(i+1,a,-.91),p(i+1,b,k),p(i,b,h),c,M.rock);
          if(a===r)m.quad(p(i,a,h),p(i+1,a,k),p(i+1,r-.67,k),p(i,r-.67,h),C.stone,M.rock);
        }
      }
      for(const s of both){
        const f=m.at(9.37*s,0,0,.42*s);
        f.quay(4.54,8.61,12.41,C.stone);
        gauge(f.at(0,0,4.41),11.91,2.27);
        gauge(f.at(0,0,-4.41),11.91,2.27);
        if(m.mid)f.at(0,12.41,3.79).rail(4.23,1.14,4,C.gold);
        if(m.near)f.at(-2.31*s,0,0,-s*PI*.5).ladder(0,.21,.03,12.43);
      }
      m.box(0,12.21,-.37,17.81,.98,1.81,C.rust,M.metal);
      m.at(0,13.07,-.37).wheel(2.2,1.49,9,C.gold,M.metal);
    },
    echo(m){
      const p=m.deck(9.76,6.63,1.06,3);
      p.at(-1.14,0,-.21).hut(5.43,4.56,2.86,0x86412d,clay);
      p.at(3.43,0,0).mast(5.17,C.iron,C.red);
    },
  });

  function camel(m){
    m.oval(0,1.46,0,.47,.59,1.27,C.oak,M.wood);
    m.oval(0,1.86,-.14,.42,.49,.67,C.oak,M.wood);
    m.line([[0,1.37,.79],[0,1.68,1.39],[0,2.43,1.61],[0,2.79,1.92]],.22,C.oak,M.wood,6);
    m.oval(0,2.74,2.08,.24,.21,.47,C.straw,M.wood);
    for(const s of both){
      for(const z of both)m.line([[.26*s,1.42,.84*z],[.31*s,.61,.97*z],[.35*s,0,.83*z]],.121,C.wood,M.wood);
      m.box(.46*s,1.46,-.26,.34,.86,1.03,C.rust,M.fabric);
      if(m.mid)m.bead(s*.19,2.84,2.04,.061,.061,.072,C.black);
    }
    m.line([[0,1.34,-1.11],[0,.67,-1.48]],.07,C.timber,M.wood);
  }

  record("dunes",[2.86,-.4,4.16,.2],{
    oasis(m){
      const p=m.bank(10.27,7.46,.86,C.sand);
      p.at(0,.013,.21).turn([[0,5.46,0x426756,0,0,.64],[.097,5.16,0x169799,0,0,.61]],m.n(19,12,8),M.glass);
      for(const [x,z,h] of [[-5.86,.19,7.46],[.13,-4.09,8.71],[5.49,1.31,6.57]]){
        p.at(x,0,z).palm(h,0x498c41,-x*.038);
        if(m.mid)p.at(x-.69,0,z+.31).grass(1.42,0x639546);
      }
    },
    caravan(m){
      const p=m.bank(11.57,6.39,2.61,0xe6b467);
      for(const [x,z,a] of [[-6.49,-.71,1.08],[-2.06,1.43,1.36],[2.43,1.88,1.67],[6.54,.21,1.93]])
        camel(p.at(x,0,z,a));
      for(const s of both){
        const f=p.at(4.62*s,0,-2.36);
        f.post(0,0,0,7.09,.104,C.timber,M.wood);
        for(let i=0;i<5;i++){
          const v=(j,k)=>[j*1.03,6.77-.31*sin(j*1.21)+k,.43*sin(j*2.17)];
          f.quad(v(i,-1.07),v(i,0),v(i+1,0),v(i+1,-1.07),s<0?0xaf3726:0x1e8c92,M.flag);
        }
      }
    },
    mosaic(m){
      m.silt(-1.83,7.77,7.84,0xac8245);
      const p=m.at(0,-1.77,0);
      p.rock(7.23,7.36,.71,C.sand,M.sand,.01);
      p.at(0,.71,0).mosaic(5.71,12,C.gold,0x9e3b24);
      p.post(0,0,.72,.91,1.79,0xffce58,M.metal);
      if(m.mid)p.at(0,.99,0).ring(1.58,1.58,.082,C.rust,M.rock,true);
    },
    obelisk(m){
      const p=m.bank(14.86,11.46,1.34,C.sand);
      p.at(0,0,2.84).stairs(4,6.26,1.31,2.38,0xc98b48);
      p.box(0,.67,-2.33,6.17,1.36,5.64,limestone,M.rock);
      const t=p.at(0,1.31,-2.33);
      t.turn([[0,2.81,0xd78e33],[11.68,1.76,0xf2ae35],[11.87,1.82,0xf9d86b],[14.58,.054,C.gold]],
        4,M.metal,false,true,.25*PI);
      for(let j=0;j<6;j++){
        const a=j*TAU/6+.42,x=9.66*sin(a),z=7.61*cos(a);
        p.at(x,0,z,a).palm(7.29+1.51*cos(j),0x6a8c35,.22);
      }
      if(m.mid)for(const s of both)for(let i=0;i<5;i++){
        const h=2.19+i*1.79;
        t.at(0,h,s*(2.03-h*.061),s<0?PI:0).star(.59,4,0x774927);
      }
    },
    echo(m){
      const p=m.bank(6.43,4.72,1.44,C.sand);
      camel(p.at(-1.53,0,.41,1.12));camel(p.at(2.31,0,-.43,1.58));
      p.at(-3.16,0,-.64).mast(4.92,C.wood,C.teal);
    },
  });

  const salt=0xf7cfca;
  function crystal(m,h,r,c=salt){
    m.turn([[-.21,r*.79,0xcf8aa4],[.24*h,r,c],[.73*h,r*.83,c,r*.37],[h,.061,C.bone,r*.54]],
      m.n(7,6,4),M.ice,false);
    if(m.mid)m.at(-.68*r,0,.31*r).turn([[0,r*.47,salt],[.37*h,r*.39,c,-.33*r],[.62*h,.061,C.white,-.46*r]],5,M.ice,false);
  }

  record("salt",[4.02,-.66,2.63,.76],{
    salt(m){
      const p=m.bank(10.38,6.31,1.29,0xf8ccc9,M.rock);
      for(const [x,z,h,r] of [[-5.41,-.43,4.57,1.81],[-.81,-.79,8.87,2.57],[4.39,.22,6.51,2.21],
        [-2.94,2.19,3.76,1.64],[1.56,2.71,2.91,1.41]])crystal(p.at(x,0,z,2.41*x),h,r,x<0?0xed9caf:C.white);
    },
    rake(m){
      const p=m.bank(10.53,6.34,.71,0xf2c4ac,M.sand);
      for(let i=-1;i<=1;i++){
        const d=p.at(5.16*i,0,-.17*i,.18*i);
        d.rod([0,.64,.31],[0,7.41,-1.47],.156,.128,C.wood,M.wood,m.n(9,7,5),true);
        d.box(0,.64,.38,4.74,.34,.29,C.timber,M.wood);
        for(let j=-4;j<=4;j++)d.box(.54*j,.26,.43,.139,.68,.177,C.iron,M.metal);
        if(m.mid)d.box(0,7.31,-1.46,1.33,.16,.17,C.straw,M.wood);
      }
      if(m.near)for(let j=-4;j<=4;j++)p.at(j*1.62,0,3.38).rock(.94,.83,.49+.23*cos(j),salt,M.ice);
    },
    crystals(m){
      m.silt(-2.16,7.37,7.54,0xc38781);
      for(let i=0;i<16;i++){
        const a=i*2.399,r=Math.sqrt(i)*1.44;
        crystal(m.at(sin(a)*r,-2.21,cos(a)*r,a),1.43+.58*sin(i*1.72),.91,i%3?salt:0xd7799c);
      }
    },
    silos(m){
      const p=m.quay(24.68,12.36,1.36,0xe4c6b6);
      for(let i=-1;i<=1;i++){
        const f=p.at(i*7.33,0,0);
        f.turn([[0,2.83,C.stone],[1.26,3.37,C.cream],[10.61,3.37,salt],[11.48,3.47,0xcd7964],[13.93,.84,C.bone]],
          m.n(16,12,8),M.metal);
        if(m.mid)f.at(0,4.61,3.39).disc(.84,.13,C.orange);
        if(m.near)f.ladder(-1.43,3.16,.05,10.47);
      }
      p.box(0,11.41,0,21.13,.53,1.46,C.iron,M.metal);
      for(const s of both)p.at(0,11.61,.72*s).rail(20.8,1.29,16,C.red);
    },
    echo(m){
      const p=m.bank(6.37,4.57,.96,salt,M.sand);
      for(const [x,h] of [[-3.27,3.28],[.61,4.31],[3.32,2.12]])crystal(p.at(x,0,.23*x,1.78),h,1.36,0xffabbc);
    },
  });

  function basket(m){
    m.turn([[0,.89,C.wood],[1.11,1.14,C.oak],[1.13,.96,C.straw],[.31,.84,C.timber]],m.n(12,9,6),M.wood);
    if(m.mid)m.at(0,1.1,0).ring(1.07,1.07,.095,C.wood,M.wood,true);
    if(m.near)for(let j=0;j<9;j++){
      const a=j*TAU/9;
      m.rod([.86*sin(a),.04,.86*cos(a)],[1.14*sin(a),1.1,1.14*cos(a)],.064,.067,C.straw,M.wood,4);
    }
  }

  function balloon(m,h,c){
    basket(m);
    for(const s of both)for(const z of both)
      m.rod([.73*s,1,.73*z],[.46*s,2.96,.46*z],.052,.051,C.straw,M.fabric,4);
    const n=m.n(16,12,8);
    const profile=[[0,.11],[.31,.33],[.56,.41],[.76,.39],[.94,.26],[1,.051]];
    const cells=profile.map(([v,r])=>Array.from({length:n},(_,i)=>{
      const a=TAU*i/n;
      return [h*r*sin(a),2.85+h*v,h*r*cos(a)];
    }));
    for(let i=0;i<n;i++){
      const u=(i+1)%n;
      for(let j=1;j<cells.length;j++){
        const a=cells[j-1],b=cells[j];
        m.quad(a[i],a[u],b[u],b[i],i%2?c:C.cream,M.fabric);
      }
    }
    m.post(0,0,2.81+h,2.96+h,.063*h,c,M.fabric);
    if(m.mid)m.oval(0,2.54,0,.24,.41,.24,C.orange,M.light);
  }

  record("fiesta",[2.39,.67,3.73,-.37],{
    tents(m){
      const p=m.bank(10.46,7.74,.98,clay,M.sand);
      p.at(-4.11,0,1.27,.33).tent(3.86,5.62,C.orange);
      p.at(3.71,0,-1.07,-.13).tent(4.06,6.31,C.teal);
      if(m.mid)for(const s of both)p.at(4.43*s,0,3.56).grass(1.39);
    },
    balloons(m){
      const p=m.bank(11.27,7.43,1.03,0xdd9553,M.sand);
      for(let i=-1;i<=1;i++)balloon(p.at(i*6.37,0,1.71-i*i*3.13),i===0?8.56:6.11,[0x008870,0xd33828,0xff9621][i+1]);
    },
    basket(m){
      m.silt(-2.28,7.64,6.31,clay);
      const p=m.at(0,-1.91,.37,.31);
      p.lean(.18,.27,d=>basket(d));
      for(const s of both){
        m.line([[s*.73,-1.11,.31],[s*2.36,-1.48,.61],[s*4.16,-2.32,1.42],[s*5.91,-2.06,.81]],
          .103,C.straw,M.fabric,m.n(8,6,4));
        m.at(2.61*s,-2.34,-2.63*s).rock(2.11,1.68,1.71,clay);
      }
    },
    arch(m){
      m.at(0,0,-1.38).arch(7.19,10.56,4.31,9.17,clay);
      for(const s of both){
        const f=m.at(9.86*s,0,1.74,.37*s);
        f.rock(5.34,6.21,7.13,0xb9683f);
        f.at(0,6.84,0).tent(2.43,3.51,s<0?C.orange:C.teal);
        if(m.mid)f.at(.31,0,4.44).grass(2.21);
      }
      if(m.mid)m.at(0,15.11,-1.34).mast(2.46,C.iron,C.red);
    },
    echo(m){
      const p=m.deck(9.18,6.56,.94,3);
      balloon(p,2.87,0x06a393);
      if(m.mid)p.at(-2.91,.77,1.07).reel(.77,1.2,C.orange);
    },
  });

  function portico(m,w,h,c){
    for(let j=-2;j<=2;j++)m.at(j*w*.23,0,0).column(h,w*.044,c);
    m.box(0,h+.26,0,w+.68,.57,1.56,tint(c,.86),M.rock);
    m.at(0,h+.48,0).wedge(w+.93,w*.19,1.66,c);
    for(const s of both)m.at(0,h+w*.103,s*.843,s<0?PI:0).star(w*.069,8,C.gold);
  }

  record("aqaba",[3.37,-.76,4.28,.51],{
    carving(m){
      const p=m.quay(17.37,8.26,1.13,0xc06c48);
      p.box(0,4.36,-1.81,15.84,8.72,4.31,clay,M.rock);
      portico(p.at(0,0,1.71),13.11,5.57,limestone);
      if(m.mid)for(const s of both)p.at(s*5.73,3.39,-4.04,PI).star(1.56,8,0xf6c086);
    },
    steps(m){
      const p=m.quay(15.87,14.18,.89,clay);
      p.at(0,0,6.71).stairs(23,9.41,7.61,11.78,limestone);
      p.box(0,3.81,-5.91,9.41,7.62,1.87,limestone,M.rock);
      for(const s of both){
        const q=p.at(5.36*s,0,.73);
        q.rod([0,.73,5.61],[0,8.31,-5.91],.24,.24,0xefbc7c,M.rock,5);
        for(let i=0;i<6;i++)q.at(0,0,5.63-i*2.31).column(.87+1.51*i,.33,clay);
      }
    },
    mosaic(m){
      m.silt(-1.09,7.76,7.31,0xc79050);
      const p=m.at(0,-.87,0,.11);
      p.mosaic(6.08,8,0x359d9d,0xe9a954);
      p.at(0,.11,0).lean(-PI*.5,0,q=>q.star(2.74,8,C.bone,M.rock));
      if(m.mid)p.at(0,.11,0).ring(5.01,5.01,.087,C.white,M.metal,true);
    },
    plaza(m){
      const p=m.quay(25.41,16.84,1.43,limestone);
      p.at(0,0,-5.47).arcade(6,23.14,6.46,2.41,clay);
      portico(p.at(0,6.77,-5.43),15.43,4.81,limestone);
      p.at(0,.036,2.14).mosaic(5.01,8,0x3e978f,0xebd2a8);
      p.at(0,.11,2.14).jet(.78,4.04);
      for(const s of both)p.at(9.71*s,0,1.54).palm(8.43,C.leaf,-.19*s);
    },
    echo(m){
      const p=m.quay(9.73,7.91,1.13,limestone);
      p.at(0,0,3.43).stairs(11,6.31,3.91,6.43,clay);
      for(const s of both)p.at(3.67*s,0,-2.86).column(4.93,.36,C.sand);
    },
  });
})();

(() => {
  "use strict";
  // T12 — crystals, caves and the mouths of underground waterways.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,cos,sin}=Math;
  const quartz=0x9bdacf,amber=0xee8727,slate=0x4e5053;

  function mineral(m,h,r,c){
    m.turn([[-.24,r*.83,tint(c,.57)],[.19*h,r,tint(c,.81)],[.74*h,.87*r,c,.14*r],
      [h,.14*r,tint(c,1.31),r*.47]],m.n(8,6,5),c===amber?M.paint:M.glass,false);
    if(m.mid)m.line([[0,.13*h,r],[.23*r,.51*h,.91*r],[.18*r,.73*h,.86*r],
      [.46*r,.94*h,.33*r]],.061,tint(c,1.51),M.light,4);
  }

  record("fan",[3.66,.47,2.54,-.54],{
    arch(m){
      m.at(0,0,.26).arch(5.76,6.82,2.49,6.36,0x645b51);
      for(let j=-3;j<=3;j++){
        const a=j*.39;
        const p=m.at(sin(a)*7.19,7.88*cos(a),3.49);
        p.lean(0,-a,d=>d.box(0,0,0,1.53,4.87,.76,j%2?quartz:C.stone,M.rock));
      }
      if(m.mid)for(const s of both)m.at(7.23*s,0,2.61).rock(2.93,2.62,3.54,C.stone);
    },
    mineral(m){
      const p=m.bank(10.69,7.79,1.34,slate,M.rock);
      for(let i=-3;i<=3;i++){
        const q=p.at(i*1.41,0,.13*i*i);
        q.lean(0,-.249*i,r=>mineral(r,10.17-.52*Math.abs(i),1.34,i%2?0x4d9eae:quartz));
      }
      if(m.mid)for(let i=-2;i<=2;i++)mineral(p.at(i*2.74,0,3.31),1.39+.74*cos(i*3),.87,0x76bab7);
    },
    threshold(m){
      m.silt(-2.52,7.36,7.89,0x617470);
      for(let i=-3;i<=3;i++){
        const p=m.at(0,0,0,.38*i).at(0,-2.36,4.11);
        p.rock(1.34,3.41,1.14+.68*cos(i*.49),0x6a726a,M.rock,.09);
        if(m.mid)p.at(0,.71,0).rock(.77,1.71,.91,quartz,M.glass);
      }
    },
    well(m){
      const n=m.n(21,14,9);
      const s=(y,r,c)=>Array.from({length:n},(_,i)=>[r*cos(i*TAU/n),y,r*sin(i*TAU/n),c]);
      m.skin([s(-.76,9.81,slate),s(2.68,9.27,0x696159),s(3.47,8.43,C.stone),s(3.47,6.39,C.cream),
        s(.03,6.16,quartz)],M.rock,false);
      m.turn([[-.79,6.51,0x275474],[.23,6.32,0x1f92a3]],n,M.glass);
      for(let i=-3;i<=3;i++){
        const q=m.at(0,0,0,.47*i).at(0,0,-10.07);
        q.rock(3.28,3.89,6.81+4.74*cos(.47*i),slate);
        mineral(q.at(0,3.13,2.57),6.69+5.33*cos(.47*i),1.61,quartz);
      }
      if(m.mid)for(let i=0;i<5;i++)m.at(0,.31,0).ring(1.21+i*.93,1.21+i*.93,.053,0x8fffea,M.light,true);
    },
    echo(m){
      m.arch(3.71,4.39,1.84,3.43,0x645b51);
      for(const s of both)mineral(m.at(4.39*s,0,1.94),3.44,1.38,quartz);
    },
  });

  function drop(m,h,r){
    m.turn([[-h,.091,0xfacd69],[-.83*h,r*.83,amber],[-.59*h,r,0xf69a23],
      [-.31*h,.46*r,0xf9be33],[0,r*.11,0xfce58a]],m.n(12,9,6),M.paint);
    if(m.mid)m.at(0,-.69*h,.91*r).oval(0,0,0,.16*r,.34*r,.12*r,C.cream,M.light);
  }

  record("amber",[3.85,-.54,2.86,.42],{
    mineral(m){
      const p=m.bank(10.37,6.34,1.22,C.basalt,M.rock);
      for(const [x,z,r,h] of [[-5.06,.43,2.37,5.63],[-.27,-1.69,3.19,8.67],[4.86,.73,1.78,4.11],[-1.28,2.49,1.73,3.49]])
        mineral(p.at(x,0,z,x),h,r,amber);
      if(m.mid)p.at(3.11,.07,2.41).rock(1.84,1.42,1.93,0x98633e);
    },
    arch(m){
      for(const s of both){
        const q=m.at(4.88*s,0,.68*s,.19*s);
        q.arch(3.64,8.16,1.58,5.71,0x9c5e33);
        drop(q.at(0,8.34,0),4.19,1.53);
        if(m.mid)for(const k of both)drop(q.at(2.13*k,7.04,1.69),1.81,.61);
      }
    },
    amber(m){
      m.silt(-2.28,7.44,7.38,0x825c40);
      for(let i=0;i<9;i++){
        const a=i*2.399,r=Math.sqrt(i)*1.88;
        const q=m.at(sin(a)*r,-2.14,cos(a)*r,a);
        q.rock(1.86,1.71,1.14,0x673f27);
        mineral(q.at(0,.64,.26),1.24+.17*cos(i),1.09,i%2?0xc67432:0xffae33);
      }
    },
    rift(m){
      for(const s of both)for(let j=-1;j<=1;j++){
        const d=m.at(s*(7.67-.63*j),0,6.48*j+.44*s,.17*j);
        d.rock(4.49,4.61,12.41-2.37*j+1.54*s,0x754028,M.rock,-s*.31);
        mineral(d.at(-4.46*s,.11,1.93),7.69+2.49*sin(j*2.41),1.49,amber);
      }
      if(m.mid)m.at(0,0,-8.13).arch(6.34,14.01,2.13,3.27,0x985032);
    },
    echo(m){
      const p=m.bank(6.17,4.98,1.31,0x723e2a,M.rock);
      for(let i=-1;i<=1;i++)mineral(p.at(i*2.17,0,.81*sin(i),i),5.24-1.11*Math.abs(i),1.41,amber);
    },
  });

  function coil(m,h,c){
    m.post(0,0,0,h,.71,C.iron);
    const n=m.n(7,5,4);
    for(let i=0;i<n;i++)m.at(0,1.03+(h-2.36)*i/(n-1),0).ring(1.43,1.43,.198,c,M.metal,true);
    m.oval(0,h,0,1.83,.91,1.83,C.steel,M.metal);
  }

  record("thunder",[3.12,.49,4.23,-.27],{
    pipes(m){
      const q=m.quay(17.91,8.79,1.23,C.basalt);
      for(let j=-3;j<=3;j++){
        const x=2.27*j,h=7.98-1.28*Math.abs(j);
        q.post(x,0,0,h,.87,0x485261);
        q.post(x,0,h-.51,h,.93,C.steel);
        q.post(x,0,h,h+.079,.72,C.black);
        q.line([[x,h*.59,.06],[x,h*.51,2.33],[x,.16,3.61]],.32,C.iron,M.metal,m.n(9,7,5));
        if(m.mid)q.post(x,0,1.21,1.49,.89,C.cyan,M.light);
      }
    },
    pumps(m){
      const p=m.deck(18.57,9.44,1.76,5,C.iron);
      for(const s of both){
        const q=p.at(5.14*s,0,0);
        coil(q,8.93,0xc96a32);
        q.box(0,.44,0,5.76,.86,6.36,C.steel,M.metal);
        q.at(0,.91,2.46).wheelhouse(3.67,1.63,2.37,C.iron);
        if(m.mid)q.at(0,2.17,3.48).clock(.74);
      }
      p.line([[-5.19,.84,0],[0,.44,0],[5.19,.84,0]],.34,C.rust);
    },
    cables(m){
      m.silt(-2.07,7.75,6.76,0x52646a);
      for(const s of both){
        const p=m.at(4.33*s,-1.16,0,PI*s*.5);
        p.reel(1.02,2.81,C.rust);
        for(let i=-1;i<=1;i++){
          const points=[];
          for(let j=0;j<=8;j++)points.push([i*2.11+1.39*sin(j*1.53),-.61+.37*sin(j*.64),.94*j-4.81]);
          p.line(points,.137,i?C.iron:0x99ddff,i?M.metal:M.light,m.n(7,5,4));
        }
      }
    },
    sluice(m){
      for(const s of both){
        const p=m.at(s*8.46,0,.43).quay(5.41,11.31,10.87,0x63666e);
        p.wheelhouse(4.56,6.21,3.69,C.iron);
        p.at(0,3.73,0).mast(2.69,C.iron,C.orange);
      }
      m.box(0,8.33,0,16.91,4.71,2.13,C.steel,M.metal);
      m.at(0,0,.44).fall(11.87,6.09,3.63);
      if(m.mid)for(let i=-3;i<=3;i++)m.box(i*1.73,8.34,1.31,.27,4.57,.54,C.iron,M.metal);
      m.at(0,10.69,0).rail(13.71,1.23,11,C.orange);
    },
    echo(m){
      const p=m.quay(10.44,6.81,1.29,C.basalt);
      for(let i=-1;i<=1;i++){
        p.post(i*2.74,0,0,4.61-.97*i,.94,0x485261);
        p.post(i*2.74,0,2.31,2.63,1.04,C.cyan,M.light);
        if(m.mid)p.at(i*2.74,1.36,.97).disc(.56,.28,C.gold);
      }
    },
  });

  function lantern(m,h){
    m.post(0,0,-h,0,.056,C.iron);
    m.turn([[-h-1.31,.47,C.wood],[-h-.31,.73,0xffbb39],[-h,.53,C.timber]],m.n(8,6,5),M.light,false);
    if(m.mid)for(let i=0;i<4;i++)m.post(.61*sin(i*PI*.5),.61*cos(i*PI*.5),-h-1.39,-h,.061,C.wood);
    m.post(0,0,-h-1.47,-h-1.23,.67,C.wood,M.wood);
  }

  function saddle(m,r,h,c){
    for(const s of both){
      const p=m.at(s*r*.76,0,s*.89);
      p.rock(.46*r,.67*r,h*(s>0?.89:1),c,M.rock,-s*.29);
      p.at(0,h*(s>0?.86:.97),0).rock(.27*r,.34*r,.16*h,0x4d913e,M.leaf,-s*.13);
    }
    m.box(0,h*.64,0,1.36*r,.41,1.26,C.oak,M.wood);
    if(m.mid)for(const s of both)m.at(0,h*.66,.53*s).rail(1.16*r,.84,9,C.wood);
    lantern(m.at(0,h*.64,0),h*.17);
  }

  record("lucia",[3.87,.48,2.96,-.66],{
    saddle(m){saddle(m,8.61,9.18,0x437144);},
    roots(m){
      for(const [x,z,h] of [[-6.49,-.41,7.37],[-2.34,2.07,8.16],[2.43,-1.46,6.91],[6.68,1.34,8.34]]){
        const t=m.at(x,0,z,x);
        t.trunk(h,1.77,.27);
        t.at(.47,h-.67,0).tree(4.43,0x266541);
        if(m.mid)t.line([[0,h,0],[2.97,h-.46,1.06],[3.68,h*.41,1.33],[3.01,.31,2.73]],.128,C.pine,M.leaf);
      }
    },
    stems(m){
      m.silt(-2.64,7.52,7.36,0x597142);
      for(let j=0;j<14;j++){
        const a=j*2.411,r=Math.sqrt(j)*1.51,f=m.at(r*sin(a),-2.67,r*cos(a),a);
        const h=1.64+.42*cos(a);
        f.rod([0,-.19,0],[0,h,.67],.089,.067,C.pine,M.leaf,m.n(7,5,4));
        f.at(0,h,.66).leaf(1.42,.51,-.47,0x549436);
        if(m.mid)f.at(0,h*.51,.32,1.19).leaf(1.17,.41,.13,C.moss);
      }
    },
    resort(m){
      for(const s of both){
        const p=m.at(s*8.49,0,0);
        p.quay(8.43,11.84,2.46,0xae835d).house(7.81,10.33,9.49,0xffdb9c,0xcf5732,C.teal);
        if(m.mid)p.at(0,2.71,5.87).rail(6.83,.97,7,C.bone);
      }
      m.box(0,7.79,0,8.92,.74,2.81,C.oak,M.wood);
      for(const s of both)m.at(0,8.11,1.23*s).rail(8.61,1.14,9,C.teal);
      lantern(m.at(0,7.48,0),2.71);
    },
    echo(m){
      for(const s of both){
        const p=m.at(s*3.79,0,0);
        p.rock(3.41,2.77,s<0?4.82:3.74,0x427643,M.rock,-s*.17);
        if(m.mid)p.at(0,s<0?4.71:3.57,0).grass(1.37);
      }
      m.line([[-3.4,4.52,0],[0,3.69,0],[3.4,3.61,0]],.097,C.oak,M.wood);
      lantern(m.at(0,3.72,0),.64);
    },
  });

  function thermal(m,r,h){
    const n=m.n(18,12,8),c=0x6dc2d9;
    m.turn([[-.81,r*.97,0x3c4656],[.26*h,r,0x626b78],[h,r*.89,0xcfd4d8],[h,r*.77,C.white],
      [.72*h,r*.74,c]],n,M.rock,false);
    m.turn([[h*.68,r*.75,c],[h*.76,r*.76,c]],n,M.glass);
    m.at(r*.27,h*.76,-r*.23).plume(4.71,C.white,.84);
    if(m.mid)for(let i=0;i<3;i++)m.at(0,h*.8,0).ring(r*(.16+.14*i),r*(.16+.14*i),.049,0xb7e6ea,M.falls,true);
  }

  record("reykjavik",[2.17,-.37,3.67,.67],{
    pool(m){
      thermal(m.at(-1.43,0,-.87),7.83,2.17);
      thermal(m.at(6.24,0,2.63),3.84,1.33);
      for(const s of both)m.at(-2.31+s*4.74,0,5.39).rock(2.79,2.37,2.13,C.snow,M.snow);
    },
    iceDoor(m){
      m.arch(6.18,8.43,3.86,6.71,0x66ccfa,M.ice);
      for(const s of both)m.at(7.26*s,0,2.37).floe(4.16,5.43,3.12);
      if(m.mid)for(let j=-4;j<=4;j++){
        const x=j*1.09,h=8.39-.13*x*x;
        m.rod([x,h+.29,3.11],[x,h-1.29-.81*cos(j*2.63),3.19],.479,.048,C.snow,M.ice,5,true);
      }
    },
    nozzles(m){
      const p=m.at(0,-2.41,0);
      p.turn([[-.57,4.74,0x113133],[-.29,7.01,0x153941],[.14,6.98,0x2277ac]],m.n(24,16,10),M.bed);
      for(let i=0;i<7;i++){
        const q=p.at(0,0,0,i*TAU/7).at(0,0,4.36);
        q.post(0,0,.11,.84,.83,C.steel);
        q.post(0,0,.86,.97,.56,C.black);
        if(m.mid)q.at(0,.93,0).ring(.72,.72,.13,0x60b6d2,M.metal,true);
        if(m.near)for(let j=0;j<3;j++)q.oval(.17*cos(j*3),1.16+j*.39,.27*sin(j),.13,.14,.13,C.ice,M.spray);
      }
    },
    snow(m){
      thermal(m,11.91,1.82);
      for(let i=-2;i<=2;i++){
        const p=m.at(5.49*i,0,-9.41+.84*i*i,.22*i);
        p.rock(4.38,3.83,4.31+2.19*cos(i*2.1),0x5f6063);
        p.at(0,3.96+2.19*cos(i*2.1),0).rock(4.16,3.49,1.13,C.snow,M.snow);
      }
      if(m.mid)m.at(2.27,1.37,3.61).plume(6.44,C.snow,1.81);
    },
    echo(m){
      m.arch(3.78,4.64,1.97,4.31,0x7accf3,M.ice);
      for(const s of both)m.at(4.56*s,0,1.83).floe(2.19,2.81,1.86);
    },
  });
})();

(() => {
  "use strict";
  // T13 — island citadels and historic sailing craft.
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {PI,cos,sin}=Math;
  const fortress=0xcdac79,plaster=0xf5ddb7,pillar=0xb0321f;

  function galley(m,l,b,n){
    const q=m.float(l,b,.91);
    q.hull(l,b,1.56,0x793824,1.07,C.oak);
    for(const s of both){
      q.at(b*.39*s,1.57,-l*.07,s*PI*.5).rail(l*.59,.7,n,C.straw);
      q.line([[0,.74,l*.41*s],[0,2.01,l*.48*s],[0,2.86,l*.49*s],[0,3.54,l*.43*s]],
        .231,C.wood,M.wood,m.n(9,7,5));
      for(let j=0;j<n;j++){
        const z=l*(.61*j/(n-1)-.33);
        q.rod([s*b*.23,1.71,z],[s*b,0,z-1.11],.074,.12,C.oak,M.wood,5);
        q.rod([s*b*.91,.31,z-.93],[s*b*1.14,-.27,z-1.37],.21,.17,C.straw,M.wood,5,true);
        if(m.mid)q.at(s*b*.47,1.57,z,s*PI*.5).disc(.43,.14,j%2?C.red:C.gold,M.metal);
      }
    }
    const p=q.at(0,1.57,-l*.27);
    for(const x of both)for(const z of both)p.post(x*b*.29,z*l*.112,0,2.36,.097,C.oak,M.wood);
    p.at(0,2.37,0).roof(b*.74,l*.27,.73,pillar,M.fabric,.92);
    return q;
  }

  function amphora(m,h,c){
    m.turn([[0,.16*h,C.rust],[.23*h,.28*h,c],[.46*h,.31*h,c],[.56*h,.29*h,C.iron],
      [.67*h,.24*h,c],[.78*h,.117*h,c],[.94*h,.116*h,c],[h,.16*h,C.straw],[h,.11*h,C.iron],
      [.83*h,.094*h,C.black]],m.n(13,9,7),M.rock);
    for(const s of both)m.at(.223*h*s,.72*h,0).ring(.143*h,.191*h,.032*h,c,M.rock);
  }

  record("rhodes",[2.63,.32,4.21,-.54],{
    battlement(m){
      const p=m.quay(17.31,9.43,1.31,fortress);
      p.at(0,0,-1.37).battlement(15.91,4.31,6.21,7,fortress);
      for(const s of both){
        p.at(6.11*s,0,1.23).battlement(4.41,4.16,8.07,2,fortress);
        p.at(3.13*s,0,2.78).tree(4.81,0x657445);
      }
      p.at(0,2.34,.83).arch(1.71,1.73,.46,.39,C.sand);
      p.box(0,1.46,1.01,3.46,2.91,.37,C.timber,M.wood);
    },
    galley(m){
      const f=m.at(0,0,-.84,1.04),p=galley(f,19.81,4.61,11);
      p.post(0,1.29,1.41,10.74,.19,C.timber,M.wood,.107);
      const q=p.at(0,0,1.29,-.71);
      q.box(0,9.27,0,8.14,.21,.23,C.oak,M.wood);
      for(let i=0;i<5;i++){
        const x=i*1.52-3.8,c=i%2?pillar:C.cream;
        q.quad([x,9.26,0],[x+1.52,9.26,0],[x+1.52,6.51,.83],[x,6.51,.83],c,M.fabric);
        q.quad([x,6.51,.83],[x+1.52,6.51,.83],[x+1.52,3.76,0],[x,3.76,0],c,M.fabric);
      }
      q.at(0,10.13,0).flag(.78,C.red);
      if(m.mid)for(const s of both)p.rod([0,10.39,1.29],[0,2.71,9.34*s],.071,.058,C.straw,M.fabric,4);
      f.cleat(p,-8.41,1.72,5.51);
    },
    amphora(m){
      m.silt(-2.37,6.96,6.89,0xad875f);
      for(const [x,z,a,h] of [[-3.64,-2.36,.41,1.81],[.14,-3.22,-.46,2.17],[3.72,-.16,-.37,1.46],
        [1.71,2.81,.76,1.97],[-2.63,2.29,-.76,2.1],[-.61,-.04,.63,2.22]]){
        const p=m.at(x,-2.51,z,a);
        p.lean(.34*cos(x),a*.27,d=>amphora(d,h,x>0?0xc37942:0xe79858));
        if(m.mid)p.at(1.31,0,0).grass(1.16);
      }
    },
    fort(m){
      const p=m.quay(24.76,13.43,1.73,fortress);
      for(const s of both){
        const f=p.at(s*8.46,0,.68);
        f.battlement(7.11,9.64,10.27,3,fortress);
        f.at(0,10.24,0).mast(4.16,C.oak,C.red);
      }
      p.at(0,2.31,.61).arch(4.91,4.57,1.38,4.16,fortress);
      p.at(0,7.41,.63).battlement(10.43,4.21,1.33,5,fortress);
      if(m.mid)for(const s of both)p.at(7.46*s,0,-4.31).tree(7.69,0x567138);
    },
    echo(m){
      const f=m.at(0,0,.17,.97),p=galley(f,11.67,3.11,6);
      f.cleat(p,5.17,1.86,3.73);
    },
  });

  function palace(m,w,h,n){
    m.box(0,.27,0,w,.54,4.17,plaster,M.rock);
    for(let i=0;i<n;i++){
      const p=m.at(w*((i+.5)/n-.5),.54,0);
      p.post(0,0,0,h,.391,pillar,M.rock,.596);
      p.post(0,0,h-.31,h+.17,.67,C.navy,M.rock);
    }
    m.box(0,h+1.01,0,w+.36,.71,4.66,C.cream,M.rock);
    if(m.mid)for(const s of both)m.box(0,h+1.22,2.34*s,w,.29,.12,0x20898a,M.rock);
  }

  function bull(m){
    m.oval(0,5.73,0,4.41,4.46,4.07,0x714431,M.rock);
    m.oval(0,4.09,3.16,3.21,1.97,2.21,0xae754e,M.rock);
    for(const s of both){
      m.rod([3.17*s,7.09,0],[6.71*s,8.46,.63],1.22,.91,C.cream,M.rock,m.n(11,8,6));
      m.rod([6.71*s,8.46,.63],[7.54*s,12.41,.93],.93,.071,C.bone,M.rock,m.n(10,8,6),true);
      m.oval(1.86*s,6.76,3.34,.66,.54,.51,C.gold,M.metal);
      m.oval(.94*s,4.46,5.23,.47,.42,.23,C.black,M.rock);
      if(m.mid)m.bead(1.86*s,6.77,3.83,.24,.34,.19,C.navy);
    }
    m.at(0,3.36,5.16).ring(1.04,1.13,.14,C.gold);
    m.post(0,0,0,3.91,3.13,C.stone,M.rock);
  }

  record("crete",[3.03,-.53,4.18,.19],{
    arcades(m){
      const p=m.quay(18.47,9.33,1.07,fortress);
      palace(p.at(0,0,1.31),16.01,4.04,7);
      palace(p.at(0,5.36,.31),10.17,2.53,4);
      if(m.mid)p.at(0,5.34,3.06).rail(15.66,1.08,11,C.iron);
    },
    walls(m){
      const p=m.quay(19.72,12.81,1.36,C.stone);
      for(let j=-1;j<=1;j++){
        const q=p.at(3.11*j,0,j*3.94);
        q.battlement(11.44,1.67,5.63-.93*j,5,plaster);
        q.at(5.43,0,-1.61,PI*.5).battlement(4.27,1.49,5.84,2,plaster);
      }
      if(m.mid)p.at(-6.19,0,3.71).column(6.11,.61,pillar);
    },
    fresco(m){
      m.at(0,0,0,.17).footing(-1.14,9.86,8.85,0x77533c);
      const p=m.at(0,-.89,0,.17);
      p.tiles(10.31,9.27,10,9,0x257982,0x308e9a);
      const d=p.at(0,.09,0);
      d.oval(0,.046,0,2.33,.16,2.49,pillar,M.rock);
      d.oval(0,.17,1.66,1.83,.17,1.38,fortress,M.rock);
      for(const s of both){
        d.line([[1.46*s,.12,-.66],[3.31*s,.16,-1.57],[3.56*s,.16,-3.41]],.44,C.bone,M.rock,m.n(8,6,4));
        d.oval(.98*s,.29,-.33,.36,.15,.41,C.bone);
        if(m.mid)d.oval(.97*s,.41,-.33,.18,.12,.19,C.navy);
      }
    },
    minotaur(m){
      const p=m.bank(14.68,11.93,1.49,fortress,M.rock);
      p.box(0,.46,0,11.61,.91,9.54,C.stone,M.rock);
      bull(p.at(0,.91,-.37));
      for(const s of both)p.at(9.27*s,0,.37).column(9.73,1.04,pillar);
    },
    echo(m){
      const p=m.quay(10.41,7.64,1.09,C.stone);
      p.at(0,0,-1.21).battlement(8.81,2.76,4.31,4,plaster);
      for(const s of both)p.at(3.62*s,0,1.93).column(4.42,.51,pillar);
    },
  });

  function cannon(m){
    m.box(0,.64,-.91,2.34,.57,3.13,C.timber,M.wood);
    for(const s of both)for(const z of [-1.89,.21])m.at(s*1.13,.59,z,PI*.5*s).disc(.583,.39,C.oak,M.wood);
    const tube=m.at(0,1.26,-1.96);
    tube.lean(-.19,0,p=>{
      p.rod([0,0,0],[0,0,4.54],.76,.49,C.iron,M.metal,m.n(12,9,6),true);
      p.at(0,0,4.37).disc(.61,.31,C.iron,M.metal);
      p.at(0,0,4.69).disc(.41,.069,C.black,M.metal);
      p.oval(0,0,0,.75,.73,.81,C.iron,M.metal);
      if(m.mid)for(const z of [.56,1.34])p.at(0,0,z).ring(.71,.71,.084,0xc79441);
    });
  }

  function chest(m,c=C.timber){
    m.box(0,.46,0,2.37,.91,1.57,c,M.wood);
    m.at(0,1.16,-.68).lean(-.6,0,p=>p.box(0,0,-.17,2.44,1.19,.33,C.oak,M.wood));
    for(const s of both)m.box(.74*s,.47,0,.18,.98,1.66,C.gold,M.metal);
    m.box(0,.74,.87,.39,.41,.13,C.gold,M.metal);
    for(let i=0;i<m.n(16,9,5);i++){
      const x=.81*sin(i*2.39),z=.41*cos(i*.96);
      m.post(x,z,.9,1.03+.23*cos(i*2.15)**2,.18,C.gold,M.metal);
    }
  }

  function wreck(m,h){
    // Keel aground, transom down. Parted deck planks expose the broken
    // ribs and the mast foot through a hole on the port side.
    const p=m.at(0,-.37,0,1.31);
    p.lean(-.154,-.231,d=>{
      const ribs=[[-.95,.18,.2],[-.76,.27,.25],[-.54,.31,.16],[-.31,.31,.13],
        [-.11,.31,.21],[.09,.31,.19],[.32,.29,.2],[.54,.23,.22],[.74,.16,.28],[.94,.014,.32]];
      const foot=(i,s)=>[s*h*.028,-.81,ribs[i][0]*h*.93];
      const chine=(i,s)=>[s*h*ribs[i][1]*.82,.33,ribs[i][0]*h];
      const rim=(i,s)=>[s*h*ribs[i][1],h*ribs[i][2],h*ribs[i][0]];
      for(const s of both) for(let j=1;j<ribs.length;j++){
        const c=j%2?0x653420:0x754126;
        const split=j===(s<0?5:3);
        d.quad(foot(j-1,s),foot(j,s),chine(j,s),chine(j-1,s),c,M.wood);
        if(!split) d.quad(chine(j-1,s),chine(j,s),rim(j,s),rim(j-1,s),c,M.wood);
        if(m.mid){
          const end=rim(j,s).slice();
          if(j===3||j===6){end[1]+=h*.113;end[2]-=.11*h;}
          d.rod(chine(j,s),end,.12,.08,C.oak,M.wood,5,true);
          if(!split)d.rod(rim(j-1,s),rim(j,s),.093,.13,C.timber,M.wood,5,true);
        }
        if(m.near&&j>=3&&j<=6){
          const [x,y,z]=rim(j,s);
          d.rod([x,y,z],[x*.16,y-.43,z-.04*h],.17,.085,C.wood,M.wood,4,true);
        }
      }
      for(let j=1;j<ribs.length;j++){
        if(j>=3&&j<=6)continue;
        d.quad(rim(j-1,-1),rim(j-1,1),rim(j,1),rim(j,-1),j%2?C.oak:C.wood,M.wood);
      }
      for(const i of [0,ribs.length-1]){
        d.quad(rim(i,-1),rim(i,1),chine(i,1),chine(i,-1),C.timber,M.wood);
        d.quad(chine(i,-1),chine(i,1),foot(i,1),foot(i,-1),C.timber,M.wood);
      }
      d.post(0,.14*h,-.84,h,.19,C.wood,M.wood,.105);
      d.rod([0,-.61,-.41*h],[.17*h,.48*h,-.62*h],.21,.12,C.timber,M.wood,6,true);
      d.rod([-.34*h,.73*h,.14*h],[.28*h,.81*h,.14*h],.14,.11,C.timber,M.wood,6,true);
      const sail=(u,v)=>[h*(u-.5)*.57,h*(.77+.076*(u-.5)-v),h*(.14+.078*sin(7.7*v))];
      for(const [u,v,w] of [[0,.22,.21],[.22,.39,.45],[.52,.27,.71],[.71,.12,.91]])
        d.quad(sail(u,0),sail(w,0),sail(w-.04,v*.73),sail(u+.061,v),C.cream,M.fabric);
      if(m.mid){
        d.rod([0,.94*h,.14*h],rim(1,1),.044,.039,C.straw,M.fabric,4);
        d.line([[0,.94*h,.14*h],[-.31*h,.72*h,.14*h],[-.23*h,.39*h,.04*h],rim(4,-1)],.038,C.straw,M.fabric);
      }
    });
  }

  record("antigua",[4.17,.23,3.14,-.58],{
    cannons(m){
      const p=m.quay(17.84,8.44,2.61,fortress);
      p.at(0,0,-3.17).battlement(15.84,1.93,2.63,7,fortress);
      for(let i=-1;i<=1;i++)cannon(p.at(i*5.61,0,.71,i*.33));
      p.at(-7.23,0,1.17).mast(7.81,C.wood,C.red);
    },
    wreck(m){
      wreck(m,10.64);
      for(const s of both)m.at(4.83*s,0,-4.17).rock(4.51,3.91,2.17,C.stone);
    },
    treasure(m){
      m.silt(-2.53,7.19,7.36,0x9d8046);
      const p=m.at(0,-2.51,0,.37);
      p.rock(6.23,5.63,.33,C.sand,M.sand);
      chest(p.at(0,.31,0));
      for(let i=0;i<17;i++){
        const f=p.at(3.91*sin(i*2.39),.07,2.88*cos(i*1.13),i);
        f.post(0,0,.01,.49+.16*sin(i),.31,C.gold,M.metal);
        if(m.mid)f.at(0,.47,0).ring(.31,.31,.043,C.lamp,M.metal,true);
      }
      if(m.mid)for(const s of both)p.at(1.91*s,.26,-1.76).grass(1.43);
    },
    palms(m){
      m.cove(11.01,4.61,1.63,C.sand,1.91);
      for(let i=-3;i<=3;i++){
        const a=i*.47,f=m.at(11.01*sin(a),.66,5.39-11.01*cos(a),a);
        f.palm(9.01+2.01*cos(i*3),0x358442,.17);
        if(m.mid){
          f.at(0,.71,0).grass(1.94,C.leaf);
          for(let j=0;j<3;j++)f.oval(.49*sin(j*2.39),1.81+.27*cos(j),.51*cos(j*2.39),.27,.23,.27,C.pink,M.leaf);
        }
      }
    },
    echo(m){
      wreck(m,6.37);
      m.at(-1.43,0,-2.94).rock(3.11,2.71,1.53,C.stone);
    },
  });

  record("jamaica",[3.66,-.49,2.73,.37],{
    barrels(m){
      const p=m.deck(17.41,8.31,2.17,4);
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
        const n=1+(i+j+3)%3;
        for(let k=0;k<n;k++)p.at(i*2.91,k*2.09,2.61*j).barrel(1.19,2.08,(i+j+k)%2?C.oak:C.wood);
      }
      if(m.mid)for(const s of both)p.at(7.91*s,0,0,PI*.5).rail(7.61,1.16,6,C.bone);
    },
    cannons(m){
      const p=m.quay(19.34,10.71,1.63,C.stone);
      p.at(0,0,-.86).arcade(4,17.41,5.83,6.37,fortress);
      p.at(0,6.16,-.86).battlement(18.34,6.41,1.33,8,fortress);
      for(let i=0;i<4;i++)cannon(p.at((i-1.5)*4.37,0,1.97));
      p.at(5.47,7.47,-.39).mast(3.57,C.timber,C.gold);
    },
    chests(m){
      m.silt(-2.11,7.53,6.67,0x81713c);
      for(const [x,z,a,h] of [[-3.47,1.91,-.32,-2.21],[.54,-2.47,.74,-2.36],[3.43,2.41,.41,-1.93]]){
        const d=m.at(x,h,z,a);
        if(h>-2.11)d.at(0,-.31,0).rock(2.48,1.96,.34,0x8e744c);
        chest(d);
        d.at(1.51,0,-.19).grass(1.38,C.leaf);
      }
    },
    atoll(m){
      m.cove(10.39,4.36,1.56,C.sand,2.14);
      for(let j=-2;j<=2;j++){
        const a=.74*j,p=m.at(10.31*sin(a),.69,5.03-10.31*cos(a),a);
        p.post(0,0,0,3.47,.29,C.moss,M.leaf);
        for(let k=0;k<8;k++)p.at(0,2.94+k*.14,0,k*2.39).leaf(3.39,.86,1.67*cos(k),k%2?C.leaf:C.moss);
        if(m.mid)for(let k=0;k<5;k++)p.oval(.41,2.43-.16*k,0,.23,.18,.39,C.gold,M.leaf);
      }
    },
    echo(m){
      const p=m.quay(10.93,6.41,1.93,fortress);
      for(const s of both)cannon(p.at(2.26*s,0,0,s*.28));
      if(m.mid)p.at(0,0,-1.44).barrel(.74,1.39);
    },
  });

  function lion(m,h){
    const c=0xbb6a3d;
    m.oval(0,.32*h,0,.264*h,.31*h,.28*h,c,M.rock);
    m.oval(0,.71*h,.11*h,.337*h,.287*h,.273*h,c,M.rock);
    m.oval(0,.54*h,.32*h,.219*h,.137*h,.131*h,C.straw,M.rock);
    m.bead(0,.613*h,.43*h,.11*h,.071*h,.061*h,C.iron);
    for(const s of both){
      m.rod([s*.23*h,.83*h,.12*h],[s*.28*h,1.12*h,.08*h],.131*h,.019*h,C.wood,M.rock);
      m.oval(.141*h*s,.756*h,.346*h,.092*h,.081*h,.061*h,C.bone,M.rock);
      m.oval(.143*h*s,.759*h,.396*h,.041*h,.056*h,.033*h,C.black,M.rock);
      m.oval(.196*h*s,.107*h,.229*h,.128*h,.111*h,.231*h,C.straw,M.rock);
      if(m.mid)for(let j=0;j<3;j++)m.bead(.281*h*s,(.53+.17*j)*h,.11*h,.136*h,.139*h,.161*h,0xe68c47,M.rock);
    }
  }

  function firereef(m,h,r){
    m.rock(r,r*.87,h*.56,0xaf402d);
    for(let j=0;j<5;j++){
      const a=j*2.39,p=m.at(.49*r*cos(a),h*(.27+j*.12),.51*r*sin(a));
      const d=r*(.71-.071*j);
      p.turn([[-h*.16,.18*d,0xa8312c],[.17*h,.53*d,0xe74222],[.23*h,d,0xf67633],
        [.26*h,d*1.04,0xffccb9]],m.n(11,8,6),M.rock,false);
    }
  }

  record("okinawa",[2.46,.59,4.16,-.37],{
    temple(m){
      const p=m.quay(16.41,11.26,1.27,0x996c49);
      p.at(0,0,-1.16).house(11.81,6.94,4.31,0xbb3624,null,C.cream);
      p.at(0,4.47,-1.16).hipRoof(14.41,9.11,2.97,0xac341e);
      for(const s of both)lion(p.at(4.63*s,0,3.79,.16*s),2.56);
    },
    reef(m){
      for(const [x,z,h,r] of [[-6.47,1.58,4.31,3.67],[.13,-2.64,7.33,4.92],[6.34,1.37,5.61,3.83],[-.34,3.81,3.47,3.34]])
        firereef(m.at(x,0,z),h,r);
    },
    statue(m){
      m.silt(-2.43,7.19,7.12,0x905330);
      m.box(0,-2.47,0,3.77,.67,4.24,fortress,M.rock);
      lion(m.at(0,-2.19,0,.34),1.81);
      for(let i=0;i<8;i++){
        const a=i*TAU/8;
        m.at(4.37*sin(a),-2.27,4.37*cos(a),a).rock(1.21,1.49,1.19+.44*cos(3*a),0xbb633f);
      }
    },
    junk(m){
      const f=m.at(0,0,0,1.26),b=f.float(24.87,7.01,1.41);
      b.hull(24.87,7.01,2.41,C.timber,1.41,C.oak);
      b.at(0,2.71,-7.41).hut(4.97,5.61,2.56,C.wood,C.rust);
      for(const [z,h,w] of [[-5.19,13.11,5.83],[1.77,15.74,7.19],[8.49,10.73,4.39]]){
        const q=b.at(0,0,z,.13);
        q.post(0,0,2.34,h,.18,C.timber,M.wood,.118);
        const point=(i,s)=>{
          const u=i/5,d=w*(.91+.14*sin(PI*u)-.41*u**3);
          return [.36*sin(PI*u),h*(.49+.46*u)+s*.087*h*u,d*(.15-.91*s)];
        };
        for(let j=0;j<5;j++){
          q.quad(point(j,0),point(j,1),point(j+1,1),point(j+1,0),j%2?0xa13320:0xc95131,M.fabric);
          q.rod(point(j,0),point(j,1),.072,.081,C.wood,M.wood,4);
        }
        q.rod(point(5,0),point(5,1),.084,.081,C.wood,M.wood,4);
        if(m.mid)q.at(0,h-.68,0).flag(.66,C.gold,C.red);
      }
      if(m.mid)for(const s of both)b.at(s*3.16,2.46,-1.26,s*PI*.5).rail(13.71,.97,9,C.straw);
      f.cleat(b,-9.41,2.89,4.63);
    },
    echo(m){
      firereef(m.at(-2.41,0,-.43),5.31,3.87);
      firereef(m.at(2.94,0,.69),3.91,3.14);
    },
  });
})();

(() => {
  "use strict";
  // T14 — ritual stairs, forest shrines and planted terraces.
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,cos,sin}=Math;
  const red=0xc72d22,roof=0x284747,trunk=0x75452c;

  function lamp(m,h){
    m.post(0,0,0,h,.083,trunk,M.wood);
    m.oval(0,h,0,.33,.41,.33,0xff5322,M.light);
    m.post(0,0,h+.37,h+.49,.36,roof,M.metal);
    if(m.mid)m.post(0,0,h-.51,h-.38,.29,C.gold,M.metal);
  }

  function raft(m,l){
    const f=m.float(l,1.96,.28);
    const n=m.n(8,6,4);
    for(let i=0;i<n;i++){
      const x=1.96*((i+.5)/n-.5),r=.95/n;
      f.rod([x,.11,-l*.5],[x,.11,l*.5],r,r,i%2?0xa2af49:0xd9bf61,M.wood,m.n(9,7,5),true);
      if(m.near)for(const s of both)f.rod([x,.11,s*l*.17-.06],[x,.11,s*l*.17+.06],r+.013,r+.013,0x89793c,M.wood,6,true);
    }
    for(const s of both){
      const z=s*l*.31;
      f.box(0,.29,z,2.14,.161,.21,trunk,M.wood);
      for(const x of both){
        f.box(x*.86,.19,z,.22,.59,.31,red,M.fabric);
        f.oval(x*.86,.51,z,.173,.16,.169,red,M.fabric);
      }
    }
    return f;
  }

  function carved(m,r,c,n){
    m.post(0,0,0,.19,r,c,M.rock);
    m.at(0,.2,0).ring(.83*r,.83*r,.051,C.straw,M.rock,true);
    for(let i=0;i<n;i++){
      const f=m.at(0,.21,0,i*TAU/n);
      f.line([[0,.03,.26*r],[.18*r,0,.54*r],[0,0,.71*r]],.068,C.timber,M.rock,4);
    }
    if(m.mid)m.post(0,0,.16,.29,.21*r,C.gold,M.metal);
  }

  function teahouse(m,w,h,c){
    m.box(0,1.81,-.37,w*.64,3.67,w*.49,c,M.wood);
    m.at(0,3.69,-.27).hipRoof(w,w*.77,h,roof);
    for(const s of both){
      const f=m.at(0,0,-.37+w*.245*s,s<0?PI:0);
      f.face(w*.63,3.66,5,1,0xe3bd80,trunk);
      for(const e of both){
        m.post(w*.39*e,w*.286*s,0,3.91,.191,red,M.wood);
        if(m.mid)m.at(w*.31*e,0,w*.294*s).oval(0,3.29,0,.39,.61,.39,0xff5729,M.light);
      }
      if(m.mid)m.at(w*.37*s,0,0,PI*.5).rail(w*.57,1.13,7,red);
    }
  }

  record("karst",[3.63,-.52,4.27,.31],{
    rafts(m){
      for(let j=0;j<7;j++){
        const x=(j-3)*2.71,f=m.at(x,0,1.76*cos(j*1.03),.039*(j-3)),b=raft(f,7.36+.79*cos(j));
        f.post(-.68,-4.28,-.73,.91,.12,trunk,M.wood);
        b.tie([-.76,.37,-2.36],f,[-.68,.78,-4.28],.036,red);
        if(m.mid&&!(j%2))b.rod([.49,.33,-2.37],[.61,.39,2.81],.084,.069,C.oak,M.wood);
      }
    },
    pavilion(m){
      // Three load-bearing pairs rise to the tea deck.
      const p=m.deck(15.91,10.43,3.46,3,0xae6b41);
      teahouse(p,13.43,3.71,red);
      for(const s of both)p.at(4.91*s,0,4.84).rail(4.97,1.01,5,red);
      p.at(0,-2.19,7.01).stairs(6,4.11,2.19,2.19,trunk,M.wood);
    },
    disks(m){
      for(let j=-1;j<=1;j++){
        const p=m.at(3.76*j,-1.34+.63*j,0,j*.06);
        m.at(3.76*j,0,0,j*.06).footing(-1.34+.63*j,3.64,6.43,0x88816a);
        carved(p,1.53,0xb7af8d,5+j);
        if(m.mid)p.at(0,-.09,-2.31).grass(.67);
      }
    },
    stairs(m){
      const h=10.14,d=19.68,run=d/48;
      const p=m.quay(15.64,25.39,.81,0x8e8477);
      const q=p.at(0,0,11.84);
      // The stair remains countable when viewed from the far bank.
      for(let j=0;j<48;j++){
        const y=h*(j+1)/48;
        q.box(0,y*.5,-run*(j+.5),9.24,y,run+.009,j%2?0xb8a587:0xe6d7ae,M.rock);
        if(m.mid)q.box(0,y-.029,-run*j,9.26,.081,.078,C.cream,M.rock);
        if(j%4===0)for(const s of both)lamp(q.at(4.26*s,y,-run*(j+.53)),1.54);
      }
      const top=q.at(0,h,-d-2.27);
      top.box(0,-h*.5,0,11.36,h,4.54,C.stone,M.rock);
      for(const s of both)top.post(3.13*s,0,0,5.67,.31,red,M.wood);
      top.box(0,5.49,0,7.91,.51,.51,red,M.wood);
      top.at(0,2.84,-.23).disc(2.31,.51,0xb17b37,M.metal);
      for(const s of both){
        const f=top.at(0,2.84,.26*s,s<0?PI:0);
        f.disc(.79,.24,0xf5bd48,M.metal);
        if(m.mid)f.ring(2.17,2.17,.174,C.gold);
        if(m.near)f.ring(1.13,1.13,.098,C.timber);
      }
      if(m.mid)for(const s of both)top.post(1.06*s,0,4.76,5.36,.071,C.black,M.fabric);
    },
    echo(m){
      const p=m.deck(10.43,6.91,1.13,3);
      teahouse(p,8.94,1.91,red);
    },
  });

  function spring(m,r,h){
    const n=m.n(16,12,8);
    m.turn([[-.84,r*.91,0xafa790],[h*.71,r,C.bone],[h,r*.97,C.white],[h,r*.86,C.bone],
      [h-.26,.83*r,0x69dfd6]],n,M.rock);
    m.turn([[h-.31,.84*r,0x288b99],[h-.19,.84*r,0x2cc9c1]],n,M.glass);
    if(m.mid)m.at(0,h-.17,0).ring(.47*r,.47*r,.063,C.ice,M.falls,true);
  }

  record("terraces",[3.49,.41,2.47,-.56],{
    lilies(m){
      const q=m.at(0,0,-3.11).bank(8.81,4.42,.84,C.bone,M.rock);
      q.at(-3.71,0,-.49).tree(6.76,0x327b54);
      q.at(3.68,0,.14).tree(4.89,0x629a4a);
      for(let i=0;i<9;i++){
        const x=1.91*(i-4),z=3.12+1.31*cos(i*3);
        m.at(x,.071,z,i).lotus(1.61,i%2?C.pink:C.cream);
      }
    },
    springs(m){
      for(const [x,z,r,h] of [[-.74,-4.11,5.18,7.47],[-4.73,.68,4.68,4.87],[4.36,.48,5.19,3.78],[.37,5.48,4.26,1.79]]){
        spring(m.at(x,0,z),r,h);
        m.at(x,0,z+r*.96).fall(.61*r,h,.94);
      }
    },
    tiles(m){
      m.at(0,0,0,-.21).footing(-.64,9.82,9.89,0x789592);
      const p=m.at(0,-.39,0,-.21);
      p.tiles(10.36,10.42,12,12,0x1d7fbd,C.white);
      p.at(0,.047,0).mosaic(3.14,8,0x39afa2,C.sand);
    },
    aqueduct(m){
      const p=m.quay(27.43,8.64,1.43,C.bone);
      p.arcade(6,25.29,7.16,4.71,C.cream);
      p.at(0,7.46,0).arcade(9,25.64,4.31,3.69,C.bone);
      for(const s of both)p.at(0,12.11,1.63*s).rail(26.47,1.21,17,C.blue);
      if(m.mid)for(const s of both)p.at(11.98*s,0,2.76).palm(7.84,C.leaf,-.23*s);
    },
    echo(m){
      spring(m.at(-1.91,0,-1.11),4.34,3.87);
      spring(m.at(2.31,0,1.16),3.61,1.67);
      m.at(-1.97,0,3.03).fall(2.01,3.93,1.23);
    },
  });

  function swan(m){
    m.oval(0,.36,0,.61,.49,1.11,C.white,M.paint);
    for(const s of both)m.oval(.43*s,.53,-.11,.29,.36,.83,C.bone,M.paint);
    m.line([[0,.64,.68],[0,1.06,1.23],[0,1.61,1.04],[0,1.97,1.19]],.173,C.bone,M.paint,m.n(8,6,4));
    m.oval(0,1.97,1.31,.21,.23,.33,C.white);
    m.rod([0,1.9,1.56],[0,1.82,1.92],.133,.063,C.orange,M.paint,5,true);
    if(m.mid)for(const s of both)m.bead(s*.19,2.04,1.39,.056,.053,.044,C.black);
  }
  record("bled",[3.41,-.49,2.68,.51],{
    lotus(m){
      for(let i=0;i<12;i++){
        const a=i*2.39,r=3.44+4.21*(i%2);
        m.at(r*cos(a),.04,.76*r*sin(a),a).lotus(1.61+.36*cos(i*3.1),i%3?C.pink:C.white);
      }
      swan(m.at(.37,0,.07,1.11));
    },
    church(m){
      const p=m.bank(11.26,7.34,1.24,0x78984c,M.rock);
      p.at(-2.39,0,0,PI*.5).house(7.41,9.46,4.76,C.bone,C.rust,0x754735);
      const t=p.at(4.54,0,0);
      t.box(0,3.79,0,4.29,7.61,4.29,0xf4e4bc,M.rock);
      for(let i=0;i<4;i++)t.at(0,0,0,i*PI*.5).at(0,5.74,2.18).clock(1.16);
      t.at(0,7.69,0).roof(4.84,4.81,2.43,C.iron,M.metal,.04);
      t.post(0,0,9.97,11.41,.094,C.iron);
      t.box(0,10.97,0,1.04,.13,.14,C.iron,M.metal);
    },
    cobbles(m){
      m.silt(-2.47,7.51,7.33,0x677764);
      const p=m.at(.13,-2.46,0);
      p.rock(6.64,6.74,.61,0x817566);
      for(let j=0;j<19;j++){
        const r=Math.sqrt(j)*1.31,a=j*2.4;
        p.at(r*sin(a),.29,r*cos(a),a).rock(1.04,1.36,.62+.29*cos(j),tint(C.stone,.86+.18*cos(j)));
      }
      if(m.mid)p.at(0,1.41,.34).school(7,0xfbb445,.83);
    },
    reeds(m){
      for(let i=0;i<24;i++){
        const a=3.87*(i/23-.5),r=10.61+1.13*cos(i*2.1);
        m.at(r*sin(a),0,1.91-r*cos(a),a).grass(3.91+1.57*cos(i*2.71),i%3?C.moss:C.straw,9);
      }
      for(const [x,z,a] of [[-3.49,.17,.97],[2.68,2.49,-.91],[4.14,-1.84,-1.27]])
        swan(m.at(x,.08,z,a));
    },
    echo(m){
      for(const [x,z,r] of [[-3.17,-1,2.56],[1.23,1.63,2.28],[2.47,-2.74,1.52]])m.at(x,.04,z).lotus(r,C.pink);
      m.at(-4.81,0,1.36).grass(2.41,C.moss);
    },
  });

  function cherry(m,h){
    m.tree(h,0xf5a4ad,-.047);
    if(m.mid)for(let i=0;i<m.n(24,12,0);i++){
      const a=i*2.39;
      m.bead(.31*h*cos(a),h*(.69+.14*sin(i*.93)),.29*h*sin(a),.27,.31,.29,i%2?C.white:0xf997c3,M.leaf);
    }
  }
  record("hakone",[3.18,.66,4.46,-.37],{
    cherry(m){
      const p=m.bank(10.68,6.81,1.23,0x779343,M.rock);
      for(const [x,z,h] of [[-5.67,-.17,7.71],[-1.21,-1.91,8.64],[4.11,-.31,7.01],[.81,2.94,4.11]])
        cherry(p.at(x,0,z,x),h);
      if(m.mid)p.at(-2.61,.06,2.21).rock(2.11,1.19,1.74,C.stone);
    },
    pavilion(m){
      const p=m.deck(16.76,10.61,2.21,4);
      // The tea room opens onto two timber galleries under a low band of
      // tiles. Keep the sliding screens and the ridge visible both ways.
      p.box(0,.23,0,13.42,.46,8.48,C.timber,M.wood);
      p.box(0,2.16,0,10.81,3.54,5.61,0x542b20,M.wood);
      for(const s of both){
        const face=p.at(0,.34,2.82*s,s<0?PI:0);
        for(const k of [-2,-1,1,2]){
          const x=2.12*k;
          face.panel(x,1.53,.036,1.96,2.83,k===1?0xffbe6a:C.bone,k===1?M.light:M.fabric);
          if(m.mid){
            for(let i=1;i<=5;i++)face.panel(x,.13+i*.46,.055,2.01,.054,trunk);
            for(let i=-1;i<=1;i++)face.panel(x+i*.49,1.54,.067,.048,2.84,trunk);
          }
        }
        for(let i=-2;i<=2;i++)
          face.panel(i*.38,2.62,.21,.35,.98,0x344c6e,M.fabric);
        face.box(0,3.14,.16,10.91,.26,.38,red,M.wood);
        for(const e of both){
          const side=p.at(6.08*e,0,3.66*s);
          side.post(0,0,.33,4.36,.194,red,M.wood);
          p.at(4.67*e,0,4.78*s).rail(4.81,1.06,5,red);
          lamp(p.at(2.41*e,0,4.61*s),2.64);
        }
        p.at(5.43*s,.33,0,PI*s*.5).face(5.44,3.21,5,1,C.cream,trunk);
      }
      p.box(0,4.09,0,13.23,.33,8.38,trunk,M.wood);
      p.at(0,4.16,0).hipRoof(15.71,10.14,1.88,0x334049);
      p.at(0,6.11,0,PI*.5).roof(4.24,10.71,1.74,0x445661,M.rock,.89);
      p.box(0,7.88,0,10.21,.27,.39,trunk,M.wood);
      if(m.mid)for(const e of both)p.at(5.07*e,7.97,0).oval(0,0,0,.24,.31,.29,C.bone,M.rock);
    },
    disks(m){
      m.silt(-2.06,7.41,5.63,0x4c5a4f);
      const p=m.at(0,-2.16,0,.33);
      for(let j=-2;j<=2;j++){
        const q=p.at(2.39*j,.71+.54*cos(j),1.31*sin(j*2.39),j);
        q.post(0,0,-1.19,0,1.53,C.stone,M.rock);
        carved(q,1.41,0x405353,8);
        if(m.mid)q.at(-.86,-.41,.41).grass(.91);
      }
    },
    springs(m){
      spring(m.at(-2.01,0,-.78),9.74,1.43);
      m.at(-1.39,1.34,-.14).plume(5.41,C.white,1.74);
      for(const s of both){
        const f=m.at(10.71*s,0,-2.74);
        f.bank(4.81,5.34,2.71,C.stone,M.rock);
        cherry(f.at(0,2.71,0),7.11);
      }
      m.at(.76,0,8.01).deck(13.14,3.74,1.87,4);
      for(const s of both)lamp(m.at(.76+s*5.61,1.84,8.31),2.87);
    },
    echo(m){
      const p=m.bank(6.19,4.48,1.23,0x718743,M.rock);
      cherry(p.at(-1.71,0,-.16),5.41);
      for(const s of both)lamp(p.at(2.91,0,s*1.47),2.47);
    },
  });

  function fern(m,h){
    m.post(0,0,0,h*.71,.18,C.timber,M.wood,.117);
    for(let j=0;j<8;j++){
      const p=m.at(0,.68*h,0,j*TAU/8);
      p.leaf(.44*h,.071*h,h*(.18*cos(j*2.14)-.08),j%2?0x479547:0x238151);
      if(j%2){
        p.rod([0,0,0],[0,.17*h,.23*h],.073,.1,C.pine,M.leaf);
        p.rod([0,.17*h,.23*h],[0,h*.39,h*.31],.191,.069,0xfd3422,M.leaf,m.n(8,6,4),true);
      }
    }
  }

  record("chiloe",[4.02,-.31,2.76,.74],{
    ferns(m){
      const p=m.quay(15.41,10.64,1.01,0x847669);
      p.at(0,0,4.73).stairs(14,5.97,4.69,8.97,C.stone);
      for(const s of both)for(let j=0;j<3;j++){
        const d=p.at(4.67*s,0,3.21-j*3.34);
        d.rock(2.64,2.71,.96+j*1.41,0x605447);
        fern(d.at(0,.89+j*1.41,0),4.21+.53*cos(j));
      }
    },
    greenBoat(m){
      const p=m.at(-1.94,0,-3.31);
      p.deck(14.03,7.16,3.37,4).hut(9.71,5.43,4.21,0xc3362a,0x496780,.87);
      const f=m.at(1.83,0,3.41,1.31),b=f.float(11.64,3.66,.61);
      b.hull(11.64,3.66,1.21,0x138749,.71,C.oak);
      for(let j=-1;j<=1;j++)b.box(0,1.33,j*2.13,3.06,.17,.64,C.wood,M.wood);
      b.at(0,1.36,2.81).mast(3.61,C.wood,C.gold);
      f.cleat(b,-4.81,1.37,2.49);
    },
    pebbles(m){
      m.silt(-2.24,7.28,7.41,0x617276);
      for(let j=0;j<23;j++){
        const a=j*2.39,r=Math.sqrt(j)*1.19;
        m.oval(r*sin(a),-1.81+.14*sin(3*j),r*cos(a),1.23,.67,1.19,tint(C.stone,1+.21*sin(j)),M.rock);
      }
      for(const s of both)for(const x of [-3.16,0,3.16]){
        m.post(x,s*2.91,-2.84,-.36,.32,C.timber,M.wood);
        m.oval(x+.56,-1.16,s*2.91+.43,1.11,.08,.54,0x344442,M.bed);
      }
    },
    cascade(m){
      const p=m.quay(22.19,18.42,1.01,0x645346);
      for(let i=0;i<6;i++){
        const q=p.at(0,0,7.41-i*2.91);
        const h=1.41*(i+1);
        q.box(0,h*.5,0,11.67,h,2.91,C.stone,M.rock);
        q.box(0,h+.03,0,5.61,.14,3.01,0x85c7db,M.falls);
        q.at(0,h-1.41,1.43).fall(5.61,1.49,.81);
        if(i%2===0)for(const s of both)fern(q.at(s*4.27,h,0),3.71);
      }
      for(const s of both)p.at(8.34*s,0,-2.17).tree(7.43,0x478144);
    },
    echo(m){
      const p=m.bank(5.97,4.68,1.14,C.stone,M.rock);
      for(const x of [-2.27,.43,2.51])fern(p.at(x,0,.67*cos(x)),x>0?4.71:3.86);
    },
  });
})();

(() => {
  "use strict";
  // T15 — lightbox streets, raised rail lines and gardens in glass.
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {PI,cos,sin}=Math;
  const ink=0x172b4c,mint=0x22ffd8,fuchsia=0xff4cad,violet=0x9056ff;

  function sign(m,w,h,c,mark){
    m.box(0,.5*h,0,w,h,.77,ink,M.metal);
    for(const s of both){
      const f=m.at(0,h*.5,.39*s,s<0?PI:0);
      for(const e of both){
        f.box(w*.47*e,0,0,.131,h,.091,c,M.light);
        f.box(0,h*.49*e,0,w,.121,.11,c,M.light);
      }
      if(mark==="ray"){
        const p=(x,y)=>[x*w,y*w,.073];
        f.line([p(0,.32),p(-.36,.06),p(-.16,.01),p(0,-.31),p(.16,.01),p(.36,.06),p(0,.32)],.11,c,M.light);
        if(m.mid)f.line([p(0,-.31),p(.06,-.53),p(-.09,-.78)],.079,c,M.light);
      }else if(mark==="bars"){
        const n=m.n(13,9,6);
        for(let i=0;i<n;i++){
          const a=h*(.26+.53*cos(i*2.39)**2);
          f.panel(w*.84*((i+.5)/n-.5),-.41*h+a*.5,.071,w*.61/n,a,i%2?c:C.gold,M.light);
        }
      }else{
        const r=w*.31;
        for(let i=0;i<3;i++)f.line([[0,r+.76*r*i-r,.08],[r,r*.76*i-r,.08],[0,-r+r*.76*i-r,.08],[-r,.76*r*i-r,.08],[0,.76*r*i,.08]],.073,c,M.light,4);
      }
      if(m.near)for(const e of both)f.panel(0,e*.39*h,.083,.46*w,.12,C.white,M.light);
    }
  }

  function capsule(m,c){
    m.oval(0,.78,0,1.56,.84,3.51,c,M.metal);
    m.oval(0,1.27,.26,1.27,.8,2.4,0x469aba,M.glass);
    for(const s of both){
      m.box(1.33*s,.65,.13,.26,.26,4.24,c,M.light);
      m.at(.66*s,.74,-2.91,PI).disc(.39,.73,ink,M.metal);
      if(m.mid)m.at(.66*s,.74,-3.66,PI).disc(.27,.071,mint,M.light);
      m.oval(.71*s,.81,2.88,.28,.211,.31,C.lamp,M.light);
    }
  }

  function taxi(m,h,n){
    const p=m.deck(5.17*n,9.37,h,4,C.iron);
    p.box(0,-.31,0,5.17*n+.33,.42,9.53,ink,M.metal);
    for(let i=0;i<n;i++){
      const d=p.at((i-.5*(n-1))*5.04,0,0);
      const c=[mint,fuchsia,violet][i];
      d.at(0,.09,0).ring(2.03,3.89,.093,c,M.light,true);
      capsule(d.moving(t=>[0,.87+.19*sin(1.23*t+i*2.41),0,.14*cos(.31*t+i)]),c);
    }
    for(const s of both){
      p.at(0,0,4.61*s).rail(4.97*n,1.19,n*4,C.steel);
      p.box(0,-.33,4.81*s,5.17*n,.17,.13,mint,M.light);
    }
  }

  function whale(m,w){
    m.oval(0,0,0,.37*w,.16*w,.18*w,0x327db1,M.glass);
    m.rod([-.21*w,.03*w,0],[-.52*w,.139*w,0],w*.124,w*.047,0x349eaa,M.glass,m.n(9,7,5));
    for(const s of both){
      m.tri([-.47*w,.13*w,0],[-.63*w,.23*w,s*.24*w],[-.39*w,.13*w,.16*w*s],mint,M.light);
      m.rod([.04*w,0,0],[-.04*w,-.19*w,.28*w*s],.084*w,.031*w,mint,M.light,6);
      m.oval(.22*w,.027*w,s*.14*w,.022*w,.029*w,.028*w,C.cyan,M.light);
      if(m.mid)m.line([[-.47*w,.13*w,0],[-.13*w,.147*w,.07*w*s],[.23*w,.094*w,.11*w*s],[.344*w,.009*w,.07*w*s]],.077,C.cyan,M.light);
    }
  }

  record("neon",[3.81,-.37,2.71,.54],{
    screens(m){
      const p=m.quay(15.81,6.83,1.19,ink);
      sign(p.at(-3.31,0,.46,.27),4.34,9.57,mint,"ray");
      sign(p.at(3.21,0,-.74,-.31),3.97,8.07,fuchsia,"ray");
      if(m.mid)for(const s of both)p.at(7.13*s,0,1.24).mast(6.51,C.steel,s<0?mint:fuchsia);
    },
    taxi(m){
      taxi(m,4.19,3);
      m.at(0,0,-4.31).box(0,5.21,0,1.37,11.39,.86,ink,M.metal);
      sign(m.at(0,9.19,-4.29),6.31,2.71,mint,"bars");
    },
    lightguide(m){
      m.silt(-2.62,7.19,6.39,0x365568);
      for(let j=-1;j<=1;j++){
        const n=m.n(23,14,8);
        const point=i=>{
          const u=i/n;
          return [5.36*(2*u-1),-1.44+.63*cos(u*PI*3+j),j*1.41+2.63*sin(TAU*u-.41)];
        };
        m.line(Array.from({length:n+1},(_,i)=>point(i)),.19,[fuchsia,mint,violet][j+1],M.light,m.n(7,5,4));
        for(const i of [0,n]){
          const [x,y,z]=point(i);
          m.post(x,z,-2.84,y+.21,.58,C.iron);
        }
      }
    },
    mirror(m){
      const p=m.quay(23.86,17.74,1.09,ink);
      p.box(0,.09,0,23.41,.19,17.29,0x30678d,M.glass);
      for(const s of both){
        p.box(0,.21,8.41*s,23.11,.17,.21,fuchsia,M.light);
        p.box(11.51*s,.21,0,.19,.17,16.96,mint,M.light);
        if(m.mid)p.at(9.74*s,.39,-6.43).jet(.44,5.49,0x89eae3);
      }
      const q=p.at(0,7.36,0).moving(t=>[1.21*sin(t*.4),.51*cos(.94*t),.83*sin(.94*t),.19*sin(t*.7),.15*cos(t*.81),.17*sin(t*.71)]);
      whale(q,14.61);
      for(let j=1;j<=3;j++)p.at(0,.23,0).ring(j*2.14,j*1.41,.069,j%2?mint:fuchsia,M.light,true);
    },
    echo(m){
      taxi(m,2.03,1);
      m.at(-3.31,0,-1.23).post(0,0,-.8,5.96,.21,C.steel);
      m.oval(-3.31,5.96,-1.23,.29,.26,.29,mint,M.light);
    },
  });

  function prism(m,h,r){
    m.turn([[-h*.51,.17,r>2?mint:fuchsia],[0,r,0x55cabc],[h*.51,.17,0xa5eefc]],3,M.glass,false);
    for(let i=0;i<3;i++){
      const a=i*TAU/3;
      m.line([[.17*cos(a),-h*.51,.17*sin(a)],[r*cos(a),0,r*sin(a)],[.17*cos(a),h*.51,.17*sin(a)]],
        .114,[mint,fuchsia,violet][i],M.light,4);
    }
  }

  record("laser",[2.63,.32,4.06,-.86],{
    screens(m){
      const p=m.quay(17.91,7.16,1.37,ink);
      for(let j=-1;j<=1;j++){
        const f=p.at(5.43*j,0,1.37*j*j,-.39*j);
        sign(f,4.91,j===0?9.27:7.54,j===0?mint:violet,"diamond");
      }
    },
    prism(m){
      const p=m.bank(10.43,7.64,1.31,ink,M.metal);
      for(const s of both){
        p.box(6.36*s,4.91,0,1.41,9.83,2.49,C.iron,M.metal);
        p.box(6.36*s,4.91,1.27,.39,9.77,.16,s<0?mint:fuchsia,M.light);
        p.rod([6.36*s,5.17,0],[0,5.17,0],.091,.091,s<0?mint:fuchsia,M.light,5);
      }
      prism(p.at(0,5.13,0).moving(t=>[0,.21*cos(t),0,t*1.21]),8.13,4.11);
      if(m.mid)p.at(0,.09,0).ring(4.33,4.33,.16,mint,M.light,true);
    },
    cable(m){
      m.silt(-2.33,7.58,7.62,0x353663);
      m.at(0,-1.39,0).reel(1.11,4.21,fuchsia);
      for(const s of both){
        const p=m.at(s*3.47,-1.49,0);
        const n=m.n(29,19,10);
        const points=Array.from({length:n+1},(_,i)=>{
          const a=3*TAU*i/n;
          return [1.01*cos(a),.84*sin(a),10.57*(i/n-.5)];
        });
        p.line(points,.149,s<0?mint:fuchsia,M.light,m.n(6,5,4));
      }
    },
    helix(m){
      const p=m.quay(15.74,25.61,1.06,ink);
      const n=m.n(42,27,17);
      for(let j=0;j<3;j++){
        const point=i=>{
          const t=i/n,a=t*TAU*1.93+j*TAU/3;
          return [6.46*sin(a),7.51+6.46*cos(a),22.64*(t-.5)];
        };
        p.line(Array.from({length:n+1},(_,i)=>point(i)),.36,[mint,fuchsia,violet][j],M.light,m.n(9,6,4));
      }
      for(const z of [-11.31,0,11.31]){
        const f=p.at(0,7.49,z);
        f.ring(6.84,6.84,.58,0x344256,M.metal);
        if(m.mid)f.ring(6.23,6.23,.13,C.white,M.light);
        for(const s of both)p.post(4.71*s,z,0,2.81,.49,C.steel);
      }
    },
    echo(m){
      const p=m.quay(10.16,5.31,1.03,ink);
      for(const s of both)sign(p.at(2.26*s,0,0,.31*s),3.61,5.63,s<0?mint:violet,"diamond");
    },
  });

  record("tokyo",[3.43,-.23,4.21,.46],{
    taxi(m){
      taxi(m,3.37,2);
      sign(m.at(0,6.81,-4.48),9.47,2.61,fuchsia,"bars");
      for(const s of both)m.post(4.31*s,-4.49,3.31,7.41,.149,C.iron);
    },
    screens(m){
      const p=m.quay(19.61,9.13,1.47,ink);
      for(const [x,z,c,a,w,h] of [[-5.31,-.34,fuchsia,.11,6.71,10.81],[3.57,-1.31,mint,-.16,8.73,7.33],[1.73,2.61,violet,.11,7.36,4.13]])
        sign(p.at(x,0,z,a),w,h,c,"bars");
    },
    matrix(m){
      m.footing(-1.205,10.49,10.47,ink,M.glass);
      const n=m.n(11,7,5);
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const u=(i+.5)/n,v=(j+.5)/n;
        const c=sin(21*u)*cos(16*v)>.21?fuchsia:sin(14*v)+cos(7*u)>.64?mint:0x245069;
        const h=.29+.58*cos(9*u+7*v)**2;
        m.box(10.27*(u-.5),-1.24+h*.5,10.27*(v-.5),8.56/n,h,8.56/n,c,c===mint||c===fuchsia?M.light:M.glass);
      }
    },
    maglev(m){
      m.box(0,7.36,0,29.61,1.21,4.86,C.iron,M.metal);
      for(const s of both){
        m.post(10.63*s,0,-.91,7.16,1.31,C.steel);
        m.box(0,7.61,2.47*s,29.49,.28,.141,mint,M.light);
        if(m.mid)m.at(0,7.91,2.32*s).rail(29.27,.84,17,C.steel);
      }
      const q=m.at(0,8.61,0).moving(t=>[4.84*sin(.71*t),.041*cos(1.37*t),0]);
      q.box(0,1.42,0,14.16,2.84,3.04,C.bone,M.metal);
      for(const s of both){
        q.oval(7.01*s,1.19,0,3.07,1.52,1.54,C.bone,M.paint);
        q.at(0,.47,1.54*s,s<0?PI:0).face(14.03,2.19,9,1,ink,C.white);
        q.box(0,.46,1.58*s,15.11,.26,.119,fuchsia,M.light);
        q.oval(8.46*s,1.86,0,1.376,.61,1.17,C.glass,M.glass);
      }
    },
    echo(m){
      const p=m.quay(9.91,7.31,1.38,ink);
      p.at(0,.17,0).ring(4.07,2.53,.129,fuchsia,M.light,true);
      capsule(p.at(0,.43,0,PI*.5),fuchsia);
      if(m.mid)p.at(0,0,-3.29).rail(9.41,1.21,8,C.steel);
    },
  });

  function sphere(m,r,c){
    m.oval(0,r*.39,0,r,r,r,0x35b9bc,M.glass);
    m.at(0,r*.41,0).ring(r,r,.106,c,M.light,true);
    if(m.mid)for(const a of [0,PI*.5])m.at(0,r*.39,0,a).ring(r,r,.079,C.bone,M.metal);
  }

  record("jeddah",[2.72,-.31,4.19,.53],{
    spheres(m){
      for(const [x,z,r,c] of [[-5.13,1.43,3.04,mint],[.19,-2.67,4.18,fuchsia],[5.16,2.06,3.41,C.gold]]){
        const d=m.at(x,r*.38,z);
        sphere(d,r,c);
        if(m.mid)m.at(x,.061,z).ring(r*.81,r*.81,.116,C.cream,M.falls,true);
      }
    },
    cascade(m){
      const p=m.quay(18.47,11.61,1.31,0xb28b6e);
      p.box(0,2.74,-1.47,17.54,5.48,7.46,0xb89773,M.rock);
      for(let i=-2;i<=2;i++){
        const d=p.at(3.29*i,0,0);
        d.at(0,0,2.19).fall(2.43,5.56,2.43);
        if(i%2)d.at(0,5.41,-1.36).tree(5.51,0x378d58);
        else d.at(0,5.43,-1.51).grass(2.19,C.leaf);
      }
      for(const s of both)p.at(7.31*s,0,3.53).palm(7.41,C.leaf,-.28*s);
    },
    sponges(m){
      m.silt(-2.38,7.44,7.47,0x2a5251);
      for(let i=0;i<13;i++){
        const a=i*2.39,r=Math.sqrt(i)*1.46;
        const f=m.at(r*sin(a),-2.47,r*cos(a),a);
        const h=1.36+.34*sin(i*1.42),c=i%3?mint:fuchsia;
        f.turn([[0,.53,C.pine],[h*.71,.81,c],[h,.89,0xffcf67],[h,.61,c],[h*.51,.41,ink]],
          m.n(11,8,6),M.rock,false);
        f.at(0,h-.09,0).ring(.76,.76,.14,c,M.light,true);
      }
      for(const s of both){
        m.box(0,-.38,3.56*s,10.47,.16,.13,C.steel,M.metal);
        m.box(0,-.29,4.23*s,10.42,.09,1.31,0x2d8197,M.glass);
        for(let i=-2;i<=2;i+=m.mid?1:4){
          if(m.mid)m.box(i*2.54,-.22,4.21*s,.093,.149,1.46,mint,M.light);
          m.post(i*2.54,4.71*s,-2.81,-.31,.11,C.steel);
        }
      }
    },
    spiral(m){
      const p=m.bank(13.71,12.86,1.19,0xd7b784,M.rock);
      p.post(0,0,0,12.37,2.96,0x45748a,M.glass);
      p.at(0,12.34,0).dome(3.51,3.51,3.14,0x5abdc4,C.gold);
      const n=24;
      for(let i=0;i<n;i++){
        const f=p.at(0,i*.47,0,i*TAU/13).at(0,0,5.36);
        f.box(0,.31,0,3.14,.68,5.19,0xf2deb1,M.rock);
        f.box(0,.53,2.61,3.14,.18,.13,mint,M.light);
        if(i%2===0)f.at(0,.67,1.26).grass(1.41,C.leaf);
        if(m.mid&&!(i%3))f.at(0,.68,1.14).tree(2.94,0x59a650);
      }
      for(const s of both)p.at(9.67*s,0,-1.41).palm(8.63,C.leaf,-.17*s);
    },
    echo(m){
      sphere(m.at(-2.31,1.16,.43),2.51,C.gold);
      sphere(m.at(2.46,.79,-.67),2.06,mint);
    },
  });

  function funnel(m,h,r,c){
    m.turn([[0,r*.47,0x435441],[h*.39,r*.27,0x375432],[h*.76,r*.57,0x729344],
      [.94*h,r,0x8db93e],[h,.91*r,0x548532]],m.n(13,9,6),M.leaf,false);
    const n=m.n(10,7,4);
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      const p=(u,v)=>[u*r*sin(a),h*v,u*r*cos(a)];
      m.line([p(.49,0),p(.29,.39),p(.59,.76),p(1,.94)],.104,i%2?c:C.iron,i%2?M.light:M.metal,4);
    }
    m.at(0,.951*h,0).ring(r,r,.119,c,M.light,true);
  }

  record("singapore",[3.48,.15,4.07,-.73],{
    funnels(m){
      const p=m.bank(10.53,6.14,1.12,0x54814c,M.rock);
      for(const [x,z,h,c] of [[-5.76,.14,6.73,mint],[.21,-1.24,9.41,fuchsia],[5.33,.74,7.17,violet]])
        funnel(p.at(x,0,z),h,3.21,c);
    },
    domes(m){
      const p=m.bank(11.71,8.31,1.06,0x729d43,M.rock);
      p.at(-4.83,0,1.41,-.26).dome(5.81,4.86,6.16,0x2fa9ad,C.white,M.glass,12);
      p.at(4.76,0,-.94,.37).dome(5.97,6.17,9.36,0x3394b5,C.bone,M.glass,14);
      if(m.mid)for(let i=-3;i<=3;i++)p.at(2.3*i,0,4.87).grass(2.16);
    },
    matrix(m){
      m.silt(-2.31,7.66,7.62,0x253d49);
      const p=m.at(0,-2.19,0);
      p.rock(7.23,7.36,.61,0x244643,M.bed,.01);
      for(let i=0;i<9;i++){
        const f=p.at(0,0,0,i*TAU/9);
        f.at(0,.63,1.07).leaf(4.64,.94,.06,0x47b379);
        f.line([[0,.83,1.07],[0,1.71,3.39],[0,.85,5.63]],.093,i%2?mint:0xb6f34c,M.light,m.n(7,5,4));
      }
    },
    airship(m){
      m.cove(11.19,4.41,1.47,0x8baf61,1.79);
      for(let j=-1;j<=1;j++){
        const a=j*.69,p=m.at(10.91*sin(a),0,5.47-10.91*cos(a));
        p.box(0,5.11,0,3.21,10.57,3.86,0x18546c,M.glass);
        for(const s of both)p.at(0,1.42,1.94*s,s<0?PI:0).face(3.16,8.94,2,5,0x399ca6,C.white);
      }
      const sky=m.at(0,10.18,-4.57,PI*.5);
      sky.hull(22.39,8.27,1.51,C.bone,.54,0x699e41);
      for(let j=-3;j<=3;j++)sky.at(1.09*cos(j),1.81,2.86*j).tree(3.54,0x3e983f);
      const f=m.at(0,0,6.27,1.36).moving(t=>[.46*sin(t*.41),15.43+.36*cos(t*.63),8.36*sin(t*.28),.13*cos(t*.74)]);
      f.oval(0,0,0,1.41,1.41,4.27,0xffd385);
      f.box(0,-1.33,.39,1.24,.63,2.11,C.iron,M.metal);
      f.box(0,0,-3.36,.17,3.83,1.36,C.red,M.paint);
      f.box(0,.16,-3.34,3.91,.16,1.39,C.red,M.paint);
    },
    echo(m){
      const p=m.bank(6.31,4.93,1.07,0x568b49,M.rock);
      funnel(p.at(-1.91,0,.41),5.41,2.26,mint);
      funnel(p.at(2.43,0,-.46),3.93,1.91,violet);
    },
  });
})();
