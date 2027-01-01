(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,both,face,ledge,arch,relief,rubble,ashlar,brick,turf,adult,crown}=k.shore;
  const {sin,cos,PI,abs}=Math;
  const snow=0xfff7dc,ivory=0xffe6af,brass=0xc2833d,steel=0x456470,iron=0x20323b;
  const oak=0xae6835,bark=0x66371f,tar=0x372b2c,rope=0xd4b47f;
  const blue=0x165ca1,red=0xc03529,sun=0xffb52b,jade=0x198c83,glass=0x244455;
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const beam=(m,a,b,r,c,mat=M.wood,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.wood,n=6)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  function bulb(m,x,y,z,w,h,d,c,mat=M.matte,n=6){
    const row=(t,s,g)=>ring(n,a=>[x+w*s*cos(a),y+t*h,z+d*s*sin(a),tint(c,g)]);
    const rows=[row(-.89,.44,.67),row(-.39,.92,.84),row(.28,.96,1),row(.84,.53,1.08)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,tint(c,.6)],mat,true);
    m.cap(rows[3],[x,y+h,z,c],mat);
  }
  function guard(m,w,c,stanchions,metal=false){
    const mat=metal?M.metal:M.wood;
    for(let i=0;i<=stanchions;i++)m.box((i/stanchions-.5)*w,.55,0,.103,1.13,.128,c,mat);
    for(const y of [.24,.65,1.11])m.box(0,y,0,w+.15,y>1?.13:.065,.115,c,mat);
  }

  // The Atlantic shelves expose beds of ochre and chalk. Across the
  // mountains, dark peat forms scalloped forest banks above wet shingle.
  function bank(m,q,world,w,d,h,green=false,bow=0,power=1){
    const n=w>15?56:32,phase=q(0,TAU);
    const curve=x=>Math.sign(x)*abs(x)**power;
    const points=ring(n,a=>{
      const r=.95+.029*cos(a*3+phase)+.021*sin(a*7)+q(-.019,.02);
      const x=curve(cos(a)),z=curve(sin(a));
      return [x*r*w,(z*r+bow*x*x)*d,q(-.058,.064),q(.79,1.15),q(-.038,.029)];
    });
    const row=(f,y,c,ruffle=1)=>points.map(([x,z,l,g,u])=>[
      x*(f+u*ruffle),y+h*l*ruffle,z*(f+u*ruffle),tint(c,1+(g-1)*(.48+.52*ruffle))
    ]);
    const crownColor=green?0x718c3a:0xdfb57b;
    const foot=row(1,.05,green?0x424235:0x716055);
    const high=row(.857,h*.949,green?0x4e692e:0xd19c63,.72);
    m.skin([row(.964,-3.9,0x353837),row(.992,-.52,0x474746),foot,
      row(.937,.22*h,green?0x555140:0xa87e57),row(.934,.31*h,green?0x6a6858:0xe9bc89),
      row(.894,.374*h,green?0x484534:0x935b36),row(.878,.63*h,green?0x685141:0xc0854f),
      row(.907,.692*h,green?0x72804b:0xe6b77c),row(.89,.821*h,green?0x3e4b25:0xeed0a4),high],rubble,false);
    const crest=row(.818,h,crownColor,0);
    const cap=green?turf:M.sand;
    m.skin([high,crest],cap);
    m.cap(crest,[0,h,0,crownColor],cap);
    for(let i=0;i<n;i+=2){
      const [x,,z]=foot[i],r=q(.28,.7),b=m.at(.95*x,-.23,.95*z,i*.85);
      const t=q(.36,.8)*h,c=green?0x645847:0xb58455;
      world.circle(m.at(x*.82,0,z*.8),Math.min(w*.16,d*.344));
      b.turn([[-2,r,0x363735],[.43,r,0x68513f],[t*.9+.19,r*.86,c,-.19],
        [t+.3,r*.6,tint(c,1.31),-.14]],5,rubble,false);
    }
    return m.at(0,h,0);
  }

  // A stiff breeze parts the tussocks and exposes their dry straw bases.
  function steppe(m,q,size){
    for(let j=0;j<14;j++){
      const a=j*2.39996,u=size*q(.45,.95),x=.46*u*cos(a),z=.53*u*sin(a);
      const tip=[x+.62*u,u*(1+.34*sin(a*4)),z*1.9],c=tint(j%3?0xb8a043:0x808237,q(.71,1.23));
      const base=[x*.5,-.05,z*.5],rib=[x*1.1+.19*u,u*.76,z*1.14];
      for(const s of both)m.tri(base,[rib[0]+s*u*.133*sin(a),rib[1],rib[2]+s*u*.14*cos(a)],tip,c,50);
    }
  }

  // Sea lions brace on long foreflippers. The pivot at the ruff leaves
  // the shoulders planted while a lookout turns its muzzle into the wind.
  function lion(m,r,c,world=null,detail=false,rest=false){
    const dark=tint(c,.54),mane=mix(c,0xd78e50,.3),pale=mix(mane,0xffddb4,.47);
    const n=detail?11:7,u=rest?.63:1;
    const profile=[
      [-.04,.45,dark,0,-.19,2.1],[.22,.58,c,0,-.26,1.93],[.51,.59,c,0,-.13,1.53],
      [.86,.552,mane,0,.18,1.04],[1.27,.447,mane,0,.374,1.04],[1.52,.332,c,0,.49,1.15]
    ];
    m.turn(profile.map(([y,w,g,x,z,d])=>[r*y*u,r*w,g,x,r*z,d]),n,M.matte);
    for(const s of both){
      const f=m.at(s*r*.45,0,r*.3,-s*.44);
      f.turn([[.02*r,.137*r,dark,s*.457*r,-.34*r,3.8],[.16*r,.17*r,dark,s*.32*r,-.17*r,2.3],
        [.45*r,.18*r,c,s*.072*r,0,1.52],[.75*r*u,.112*r,c,-s*.05*r,.032*r]],6,M.matte);
      const fluke=m.at(s*.245*r,0,-1.34*r,-s*.42);
      bulb(fluke,0,.106*r,0,.227*r,.12*r,.58*r,dark,M.matte,5);
    }
    const base=m.at(0,1.44*r*u,.49*r);
    const b=world?world.move(base,t=>[0,0,0,.57*sin(1.13*t),-.14+.098*sin(1.97*t)]):base;
    bulb(b,0,.197*r,.105*r,.38*r,.399*r,.433*r,mane,M.matte,n);
    bulb(b,0,.177*r,.489*r,.278*r,.21*r,.253*r,pale,M.matte,n);
    bulb(b,0,.259*r,.673*r,.143*r,.096*r,.11*r,0x161316,M.matte,6);
    for(const s of both){
      bulb(b,s*.253*r,.321*r,.388*r,.061*r,.059*r,.071*r,0x1b1416,M.matte,5);
      if(!detail)continue;
      bulb(b,s*.348*r,.21*r,-.06*r,.051*r,.108*r,.062*r,c);
      bulb(b,s*.274*r,.34*r,.438*r,.019*r,.019*r,.02*r,snow,M.light,5);
      for(let j=-1;j<2;j++){
        b.rod([s*.143*r,(.152+j*.027)*r,.613*r],[s*.59*r,(.131+j*.086)*r,.561*r],
          .015*r,.004*r,ivory,M.matte,4);
        m.rod([s*(.24+j*.073)*r,.089*r,-1.57*r],
          [s*(.42+j*.105)*r,.1*r,(-1.91+.038*j)*r],.057*r,.03*r,dark,M.matte,4);
      }
    }
  }

  function seaLionMark(m){
    m.turn([[0,3.82,iron],[.38,4,brass],[.65,3.75,ivory]],12,M.metal,false);
    lion(m.at(1.25,.65,.25,-1.14),3.29,0x724334,null,true);
    const ball=m.at(-2.22,7.56,1.85);
    ball.turn([[-1.03,.22,red],[-.65,.83,red],[-.2,1.04,sun],[.18,1.04,snow],
      [.72,.76,red],[1.04,.17,red]],12,M.paint);
  }
  function seaLionBuoy(m){
    m.turn([[0,3.39,steel],[.74,3.76,sun],[1.04,3.5,red],[1.23,3.4,ivory]],14,M.metal,false);
    lion(m.at(0,1.24,0,.16),3.26,0x9e613e,null,true);
    for(let i=0;i<10;i++){
      const a=m.at(0,0,0,i*TAU/10);
      a.box(0,.82,3.59,.66,.29,.12,snow,M.paint);
    }
  }

  // A bronze southern right whale, from a rolled, forked fluke to the
  // bowed jaw. The white patches above the eyes and on the bonnet are
  // individual callosities, distinct from the pale ventral markings.
  function franca(m,q){
    const back=0x213a50,slate=0x436d80,belly=0xb7d4ca;
    const spine=[[-11,1.24,.71,.64],[-10,1.21,.97,.81],[-9,.78,1.25,1.04],
      [-7,.42,1.54,1.22],[-5,.47,1.95,1.63],[-3,.47,2.44,2.14],
      [-1,.41,2.93,2.79],[1,.54,3.24,3.15],[3,.78,3.41,3.39],
      [4.5,1.03,3.24,3.17],[5.35,1.31,2.89,2.88],[6.76,1.72,2.68,2.76],
      [8.35,2.19,2.55,2.45],[9.77,2.81,2.19,2.07],[10.78,3.15,1.91,1.62],
      [11.77,3.61,1.38,1.14],[12.32,3.84,.77,.71],[12.52,3.95,.19,.16]];
    const rings=spine.map(([x,y,h,w])=>ring(30,a=>{
      const f=cos(a),under=.699+.057*sin(1.41*x+sin(a));
      const c=f< -under&&x>-7?belly:mix(back,slate,.24+.26*f+.11*sin(a*3));
      return [x,y+h*f,-w*sin(a),tint(c,(x< -6?.89:1)+.09*f)];
    }));
    m.skin(rings,M.metal);
    m.cap(rings.at(-1),[12.56,3.97,0,back],M.metal);
    for(const s of both){
      const fluke=[[0,1.22,-11.44,1.49,.33],[1.44,1.48,-11.75,1.87,.42],
        [2.91,1.91,-12.1,1.77,.44],[4.12,2.17,-12.87,1.24,.3],
        [5.34,2.65,-13.93,.48,.14],[5.87,2.93,-14.45,.052,.04]];
      m.skin(fluke.map(([span,y,x,w,d])=>ring(12,a=>{
        const b=cos(a),t=s*sin(a)*d;
        return [x+w*b,y+.805*span*s-.59*t,span*s*.59+.805*t,mix(back,slate,.43+b*.37)];
      })),M.metal);
      const side=[[2.42,.82,.16,.98,.44],[3.3,.62,-.11,1.31,.45],[4.43,-.29,-1.04,1.47,.42],
        [5.57,-1.25,-2.16,1.33,.36],[6.1,-2.09,-2.91,.73,.23],[6.24,-2.42,-3.43,.06,.04]];
      m.skin(side.map(([z,x,y,w,d])=>ring(13,a=>[x+w*cos(a),y-s*d*sin(a),z*s,
        mix(back,slate,.5+.36*cos(a))])),M.metal);
      const jaw=[[5.1,.22,2.91],[6.76,1.46,2.76],[8.35,2.92,2.36],[9.77,4.2,1.62],
        [10.78,4.65,1.01],[11.77,4.75,.72],[12.37,4.39,.44],[12.51,4.08,0]];
      for(let i=1;i<jaw.length;i++){
        const point=([x,y,z])=>[x,y,s*z];
        beam(m,point(jaw[i-1]),point(jaw[i]),.109,0x141c26,M.metal,7);
      }
      bulb(m,4.69,.13,s*2.99,.43,.33,.23,brass,M.metal,10);
      bulb(m,4.72,.13,s*3.1,.3,.257,.16,0x06161f,M.glass,10);
      bulb(m,4.82,.21,s*3.21,.07,.07,.069,snow,M.light,5);
      for(const [x,y,z]of [[4.83,1.19,3.04],[6.25,2.31,2.63],[8.74,4.42,.94],[11.2,4.91,.45]]){
        for(let j=0;j<5;j++){
          const r=q(.14,.37);
          bulb(m,x+q(-.28,.39),y+q(-.12,.17),s*(z+q(-.19,.15)),r*1.25,r*.87,r,
            j%2?0xa9a48d:0xe2d6af,M.rock,5);
        }
      }
      bulb(m,5.9,4.14,.36*s,.58,.21,.23,iron,M.metal,7);
    }
  }

  // An open camera platform projects over the wall. The two barrels
  // yaw as a unit about the vertical spindle, never leaving their joint.
  function scope(m,world,phase){
    m.turn([[-.03,.47,iron],[.14,.42,brass],[.31,.2,iron],[1.22,.136,steel],
      [1.32,.29,brass],[1.43,.284,iron]],9,M.metal);
    const head=world.move(m.at(0,1.42,0),t=>[0,0,0,.76*sin(.73*t+phase),.064*cos(1.37*t)]);
    head.box(0,.15,0,.68,.36,.34,steel,M.metal);
    for(const s of both){
      const x=s*.223;
      const lens=(a,b,r,v,c)=>head.rod([x,.22,a],[x,.22,b],r,v,c,M.metal,10,true);
      lens(-.61,-.3,.118,.112,iron);
      lens(-.32,.32,.153,.213,brass);
      lens(.31,.47,.242,.243,iron);
      lens(.461,.51,.19,.19,0x68cfdf);
    }
  }

  // At both landings the sides are clinker planked and the bow is
  // upswept. The open whale launch has an orange safety rail and canopy.
  function launch(m,world,c,tour){
    const b=world.move(m,t=>[.07*sin(t),.063*sin(1.84*t),.12*cos(.82*t),
      .04*sin(.79*t),.024*sin(1.1*t),.039*cos(1.43*t)],{length:7.7,beam:2.41,draft:.4});
    const section=(w,y,v,g)=>ring(24,a=>{
      const z=cos(a),x=-sin(a);
      return [x*w*(1-.46*z),y+.49*z**4,z*v,tint(g,1+.08*x)];
    });
    const deck=section(.895,.327,3.44,oak);
    b.skin([section(.52,-.72,2.52,iron),section(.77,-.32,3.04,iron),
      section(.827,-.07,3.17,c),section(1.06,.448,3.71,c),section(1.09,.51,3.74,snow),
      section(1.11,.63,3.77,snow),section(1.15,.66,3.8,tar),section(1.15,.74,3.8,tar),
      section(1.01,.774,3.66,rope),deck],M.paint,false);
    b.cap(deck,[0,.318,0,oak],M.wood);
    for(let i=0;i<4;i++)b.box(0,.601,i*1.17-1.6,1.72-.11*i,.124,.335,oak,M.wood);
    b.box(0,.64,-3.69,.55,.92,.35,iron,M.metal);
    b.box(0,1.04,-3.66,.61,.41,.69,tour?red:steel,M.paint);
    if(tour){
      for(const s of both){
        for(const z of [-2.32,1.58])beam(b,[s*.76,.55,z],[s*.86,2.52,z],.05,steel,M.metal);
        beam(b,[s*1.16,.94,-2.36],[s*.77,.94,1.79],.06,sun,M.paint);
        for(let i=0;i<3;i++)adult(b.at(s*.46,.68,i*1.19-1.57,.96*s),1.46,i===2?sun:0xfa5422);
      }
      b.box(0,2.55,-.39,2.15,.173,4.12,sun,M.fabric);
      b.box(0,2.69,-.39,1.3,.13,4.1,snow,M.fabric);
    }else{
      for(const s of both){
        beam(b,[s*.54,.76,-2.28],[s*.88,.87,2.7],.047,rope);
        bulb(b,s*.62,.786,-2.13,.14,.08,.51,sun,M.wood);
        bulb(b,s*.91,.72,-.65,.21,.23,.211,red,M.paint);
      }
    }
  }

  function valdes(m,q,world){
    const island=bank(m.at(0,0,-2.4),q,world,20.15,13.03,3.85,false,.119,.84);
    const gallery=island.at(0,0,-1);
    const outline=(f,y,c)=>ring(36,a=>[12.64*f*cos(a),y,6.64*f*sin(a),c]);
    const concrete=0xbaa381;
    const floor=outline(1.13,.51,concrete),roof=outline(1.12,6.52,0xc0ad8e);
    gallery.skin([outline(1.05,-.51,0x736252),outline(1.15,.28,0x967f68),floor],ashlar,false);
    gallery.cap(floor,[0,.51,0,concrete],ashlar);
    gallery.skin([outline(.974,.51,bark),outline(1,.92,oak),outline(1.018,5.22,oak),
      outline(1.09,5.26,iron),outline(1.13,5.49,brass),outline(1.13,6.27,0x9b4427),
      roof],M.wood,false);
    gallery.cap(roof,[0,6.52,0,concrete],ashlar);
    for(let i=0;i<36;i++){
      const a=i*TAU/36,b=a+TAU/36;
      const at=(t,f,y)=>[12.64*f*cos(t),y,6.64*f*sin(t)];
      const p=at(a,1.026,.65),u=at(b,1.026,.65);
      const color=i%11===5?0xd5934a:i%3===0?0x41697b:0x195066;
      const jamb=(t,y)=>at(t,.983+.00866*y,y);
      const top=jamb(a,5.23);
      gallery.quad(jamb(a,.99),top,jamb(b,5.23),jamb(b,.99),color,i%7?51:M.glass);
      beam(gallery,at(a,.98,.53),top,.131,iron,M.metal);
      beam(gallery,at(a,1.012,4.28),at(b,1.012,4.28),.059,snow,M.metal);
      beam(gallery,[p[0],.54,p[2]],at(a,1.046,5.37),.14,i%3?oak:bark);
      beam(gallery,p,u,.092,brass,M.metal);
      beam(gallery,at(a,1.108,6.46),at(a,1.108,7.61),.065,iron,M.metal);
      for(const y of [6.8,7.12,7.57])beam(gallery,at(a,1.108,y),at(b,1.108,y),
        y>7.5?.083:.034,y>7.5?oak:steel,M.metal);
      for(let j=1;j<4;j++){
        const t=a+j*TAU/144;
        beam(gallery,at(t,1.03,5.24),at(t,1.119,5.51),.056,brass,M.wood,4);
      }
    }
    const deck=gallery.at(0,0,7.66);
    deck.box(0,.3,0,11.3,.56,4.36,0xcaaa7e,ashlar);
    deck.box(0,2.24,-.58,4.53,3.56,2.24,iron,M.metal);
    deck.box(0,4.73,.32,10.96,1.99,2.1,0x155368,M.paint);
    deck.box(0,5.76,.36,11.24,.19,2.19,brass,M.metal);
    relief(deck.at(.16,4.11,1.38),"VALDÉS",1.17,snow,M.paint,1.17);
    for(const s of both){
      const d=deck.at(s*1,0,.56);
      ledge(d,0,2.12,0,1.89,3.06,.14,0x396776,51);
      d.box(s*.84,2.12,.17,.12,3.14,.17,ivory,M.metal);
      d.box(-s*.732,1.93,.19,.075,.82,.16,sun,M.metal);
      for(const z of [-.79,1.12])post(deck,4.82*s,z,.54,3.84,.119,iron,M.metal);
      guard(deck.at(s*3.91,.54,2.11),3.29,oak,4);
      guard(deck.at(s*5.56,.54,.5,s*PI/2),3.22,oak,4);
      const g=gallery.at(10.36*s,6.52,1.43,s*.89);
      scope(g,world,2.51*s);
      adult(g.at(-.84,0,-.7,.55),1.83,s>0?red:blue);
      adult(gallery.at(s*5.89,6.52,5.26,-s*.85),1.68,s>0?sun:jade);
    }
    const steps=deck.at(0,0,2.1);
    for(let j=0;j<20;j++){
      const y=.58-.234*j,z=.321*j;
      steps.box(0,y-.12,z,4.22,.25,.35,oak,M.wood);
      if(j%4===0)for(const s of both)post(steps,s*2,z,-5,y+1,.091,bark);
    }
    for(const s of both){
      for(const y of [.98,-.28])beam(steps,[s*2,.58+y,0],[s*2,-3.87+y,6.1],.106,bark);
    }
    adult(deck.at(3.2,.58,1.13),1.74,blue);
    adult(deck.at(-3,.58,.6),1.62,red);

    // Forked supports put the whale in silhouette clear of the roof.
    const plinth=gallery.at(0,6.52,0);
    for(const x of [-5.47,4.07]){
      plinth.box(x,.24,0,2.54,.48,4.36,0x965239,ashlar);
      for(const s of both){
        const p=[x,.45,1.67*s],u=[x,.92,.78*s],v=[x+(x>0?.48:-1),6.29,s*.45];
        plinth.rod(p,u,.49,.42,brass,M.metal,8);
        plinth.rod(u,v,.44,.215,steel,M.metal,8);
        beam(plinth,[x,1.18,.74*s],[x+(x>0?-2.01:1.75),5.72,.73*s],.19,brass,M.metal,6);
      }
    }
    franca(plinth.at(.62,7.37,0,-.08),q);
    for(const s of both){
      for(let j=0;j<20;j++){
        const t=j/20*PI;
        steppe(island.at(s*(14.9*cos(t)),0,-8.23*sin(t)-1.4),q,q(.35,1));
      }
      for(let j=0;j<7;j++)steppe(island.at(s*(6.22+j*1.07),0,8.52-j*.32),q,q(.36,.88));
    }
    launch(m.at(-6.34,0,14.4,1.18),world,0xed5527,true);
    const rookery=bank(m.at(10.74,0,12.44,.27),q,world,5.6,3.53,1.39);
    lion(rookery.at(-1.49,0,0,-.62),1.52,0x785038,world,true);
    lion(rookery.at(1.24,0,.78,1.33),1,0xa87547,null,false,true);
  }

  function beacon(m){
    const tower=0xae3324;
    m.turn([[-.25,2.38,0x865747],[.7,2.37,0xf1dfb8],[.91,1.76,tower],[9.71,1.28,tower],
      [10.26,1.31,red],[10.68,1.95,iron],[10.93,2.04,snow]],16,M.metal);
    const door=m.at(0,0,1.77);
    arch(door,0,0,.03,1.21,2.72,snow,0x28363d);
    for(let i=1;i<6;i++)door.box(0,.15*i,-.05+i*-.27,2.21,.17,2,0xa78369,ashlar);
    for(let i=0;i<5;i++){
      const side=m.at(0,0,0,2.49*i);
      const y=2.24+i*1.52;
      if(i)side.rod([0,y,1.04],[0,y,1.96-.052*y],.34,.31,ivory,M.metal,9,true);
      if(i)side.rod([0,y,1.07],[0,y,2-.052*y],.26,.243,iron,M.glass,9,true);
      side.turn([[y+.44,1.83-y*.053,0x92251b],[y+.56,1.826-y*.053,0xdb4b31]],14,M.metal,false,false);
    }
    const lamp=m.at(0,10.92,0);
    lamp.turn([[0,1.16,iron],[.86,1.16,iron],[.91,1.12,ivory],[2.65,1.12,0xffd995],
      [2.77,1.37,iron],[3.23,.89,iron],[3.55,.29,steel],[3.94,.09,brass]],12,M.metal,false);
    for(let j=0;j<12;j++){
      const p=lamp.at(0,0,0,j*PI/6);
      post(p,0,1.92,0,1.12,.049,iron,M.metal,4);
      post(p,0,1.13,.87,2.7,.065,iron,M.metal,4);
      face(p,0,1.77,1.114,.43,1.59,0xffde86,M.light);
      for(const y of [.44,1.11])beam(p,[0,y,1.92],[.96,y,1.663],.046,iron,M.metal,4);
    }
  }

  function piramide(m,q,w,h,d){
    const r=ring(13,a=>[w*cos(a)*q(.84,1.03),d*sin(a)*q(.89,1.04),q(.79,1.17),q(-.05,.06)]);
    const layers=[[-.1,1,0x93724e],[.16,.94,0x925332],[.2,.89,0xe6b477],[.28,.86,0xe6b176],
      [.32,.75,0x9d6136],[.51,.67,0xd99051],[.56,.64,0xf1d190],[.6,.64,0xaf7753],
      [.83,.41,0xe6b87f],[.89,.38,0xf4dfa9],[.95,.32,0xc58b53],[1,.23,0xeecc98]];
    const rows=layers.map(([t,f,c])=>r.map(([x,z,l,j])=>[x*f+t*w*.19,h*(t+j),f*z,tint(c,l)]));
    m.skin(rows,rubble,false);
    m.cap(rows.at(-1),[w*.19,h,0,0xefcb94],M.sand);
  }

  function gull(m,size){
    const p=(x,y,z)=>[x*size,y*size,z*size];
    bulb(m,0,0,0,.094*size,.11*size,.45*size,snow,M.matte,5);
    m.rod(p(0,.055,.34),p(0,.023,.55),.051*size,.014*size,sun,M.matte,4);
    for(const s of both){
      const a=p(0,0,.12),b=p(.51*s,.33,.15),c=p(.91*s,.23,-.04),u=p(.5*s,.28,-.17);
      m.quad(p(0,0,-.17),a,b,u,snow,M.matte);
      m.tri(u,b,c,0xb7bdbe,M.matte);
      m.tri(u,c,p(s*1.15,.034,-.24),iron,M.matte);
      m.tri(p(0,0,-.12),p(.21*s,.056,-.59),p(0,.069,-.62),snow,M.matte);
    }
  }

  function colony(m,q,i,world){
    const [x,z,w,d,h,bow,yaw]=[
      [-.44,0,13.4,9.3,1.74,.19,.09],[.19,-1.7,13,10.15,3.54,-.22,-.13],
      [-1,0,12.41,8.52,2.32,.37,-.31],[.6,-1.9,13.28,8.92,1.29,-.15,.2],
      [1,-.28,12.64,9.12,2.68,.22,.21]
    ][i];
    const g=bank(m.at(x,0,z,yaw),q,world,w,d,h,false,bow);
    const seal=(x,z,a,r,c,rest=false,watch=false)=>lion(g.at(x,0,z,a),r,c,watch?world:null,false,rest);
    if(i===0){
      // Punta Pirámides, on the strata below the pale, tapered outcrop.
      piramide(g.at(-3,0,-1),q,7.23,13.38,5.29);
      piramide(g.at(4,0,-1.21),q,4.27,5.16,3.53);
      seal(-4.52,4.51,-1,1.6,0x59392c,false,true);
      seal(-1.32,4.58,.65,1.1,0x956746,true);
      seal(3.21,3.71,-.24,1.3,0x835134);
      seal(6.65,2.46,1.11,1.46,0x593928,true);
    }else if(i===1){
      // Punta Delgada with the white keeper's house to leeward.
      beacon(g.at(-3.85,0,-1.62,.12));
      const house=g.at(3.14,0,-1.01,-.21);
      house.box(0,1.84,0,6.54,3.71,5.34,snow,brick);
      k.shore.hip(house,0,3.63,0,7.32,6,1.88,1.62,red,M.metal);
      house.box(1.38,4.7,0,.76,2.46,.75,0x955337,brick);
      for(const s of both){
        k.shore.windowBay(house,1.83*s,1.94,2.71,1.18,1.66,steel,glass);
        k.shore.windowBay(house.at(0,0,0,s*PI/2),0,1.94,3.29,1.42,1.56,steel,glass);
      }
      ledge(house,0,1.34,2.69,1.3,2.68,.16,0x38594b,M.wood);
      guard(g.at(0,0,3.75),14.7,snow,9);
      seal(2.94,6.14,1.69,1.15,0x925332,true);
      seal(-4.59,5.36,-.87,1.26,0x694430);
    }else if(i===2){
      // An elevated hide beyond the low colony, with telescopes and a
      // winding timber stair separated from the animals by the bluff.
      const hide=g.at(-1,0,-1.37);
      for(const x of [-4.7,0,4.7])for(const s of both){
        post(hide,x,2*s,-.6,5.26,.188,bark);
        beam(hide,[x,.61,-s*2],[x,4.47,s*2],.109,oak);
      }
      for(let j=0;j<17;j++)hide.box(.1,5, (j-8)*.31,10.46,.24,.307,j%3?oak:0x924e2e,M.wood);
      const deck=hide.at(0,5.12,0);
      guard(deck.at(0,0,2.59),10.32,bark,9);
      guard(deck.at(0,0,-2.59),10.32,bark,9);
      guard(deck.at(-5.16,0,0,PI/2),5.19,bark,4);
      for(const x of [-4.29,1])for(const s of both)post(deck,x,s*2,0,3.48,.117,bark);
      k.shore.hip(deck,-1.63,3.42,0,6.51,5.42,1.4,1.03,0x884433,M.wood);
      adult(deck.at(-2.2,0,1),1.71,red);
      scope(deck.at(-1.22,0,1.61),world,2.14);
      scope(deck.at(3.27,0,1.63),world,-1.19);
      for(let j=0;j<19;j++)hide.box(6.12,5-j*.273,j*.316-2.42,1.86,.19,.346,oak,M.wood);
      for(const x of [5.26,7.01]){
        for(let j=0;j<19;j+=3)post(hide,x,j*.316-2.42,-.01,6.09-j*.273,.073,bark);
        beam(hide,[x,6.09,-2.42],[x,1.17,3.27],.086,oak);
      }
      seal(-5.21,3.63,.65,1.35,0x956442);
      seal(-1.71,4.73,-.84,1.13,0x774130,true);
      seal(1.37,3.64,-.22,1.67,0x543529);
    }else if(i===3){
      // A low shelf exposes the group at the water's edge. A pup rises
      // and settles just seaward of the haul-out.
      for(let j=0;j<6;j++){
        const a=j*2.39;
        seal(-7+j*2.69,1.2+sin(a)*2.65,a,q(1.14,1.61),j%2?0x97633f:0x5d3925,j%3!==0);
      }
      const pup=world.move(m.at(1.68,0,10.3,1.41),t=>[.42*sin(t),-.85+.47*sin(1.24*t),1.5*cos(.75*t),.46*sin(.75*t),.29]);
      lion(pup,1.21,0x603928);
      piramide(g.at(-4,0,-3.58),q,4.85,6.68,2.49);
    }else{
      // The wind over Isla de los Pájaros carries the flock in a circuit.
      piramide(g.at(2,0,-1.4),q,6.2,8.41,4.26);
      piramide(g.at(-4,0,-.86),q,4.1,4.44,3.2);
      const flight=world.move(m,t=>[0,.69*sin(t),0,.41*t]);
      for(let j=0;j<7;j++){
        const b=flight.at(0,0,0,j*.252);
        gull(b.at(q(6.81,10.77),12+q(0,3.6),0,-.14),q(.72,1.28));
      }
      seal(-4.43,3.34,-1.6,1.51,0x83573d,true);
      seal(1.36,4.16,.23,1.73,0x54362d);
      seal(5.43,3.31,1.84,1.18,0x9b6a45);
    }
    for(let j=0;j<14;j++){
      const t=PI*j/13;
      steppe(g.at(8.97*cos(t),0,-5.24*sin(t)+bow*d*.63),q,q(.36,1.11));
    }
  }
  atlas.add("valdes",{main:valdes,shore:colony,emblem:seaLionMark,barrier:seaLionBuoy,
    view:{distance:61,x:2}});

  // Castro. The houses stand clear of the water even at the rear of
  // their galleries. The posts keep a dark tidal mark under the bracing.
  const violet=0x663877,orchid=0xa473a5,corn=0xffc72b;
  function pilings(m,w,d,h,world,full){
    const rows=full?4:2;
    for(let i=0;i<rows;i++){
      const x=w*.447*(i/(rows-1)*2-1);
      for(const z of [-d*.435,0,d*.435]){
        const f=m.at(x,0,z);
        const r=full?.198:.134;
        f.turn([[-2.8,r*1.14,tar],[.39,r*1.13,tar],[.73,r*1.07,0x645445],
          [h-.19,r,i%2?oak:bark]],6,M.wood,false);
        if(full){
          f.turn([[h-.87,r*1.11,iron],[h-.68,r*1.12,steel]],6,M.metal,false,false);
          if(z>0)world.circle(f,.39);
        }
      }
      m.box(x,h-.41,0,.32,.38,d*.986,bark,M.wood);
      if(!i||i===rows-1){
        for(const s of both)beam(m,[x,.28,0],[x,h-.43,s*d*.436],.102,oak);
      }else beam(m,[x,.41,d*.437],[x+Math.sign(x)*w*.303,h-.48,d*.437],.114,bark);
    }
    m.box(0,h-.134,0,w,.27,d,oak,M.wood);
    for(const s of both)m.box(0,h-.19,s*d*.498,w+.11,.214,.12,snow,M.paint);
  }

  // Folded zinc roofs. The two gables close at the ridge while the
  // standing seams run down to slightly extended bargeboards.
  function gable(m,w,d,r,wall,roof,trim,full=false){
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI),z=d/2;
      f.tri([-w/2,-.01,z],[w/2,-.01,z],[0,r,z],wall,M.wood);
      const verge=full?.28:.12,end=w/2+verge,drop=2*r*verge/w,l=z+verge;
      f.quad([0,r,-l],[0,r,l],[end,-drop,l],[end,-drop,-l],roof,M.metal);
      f.box(w/2+verge*.84,-drop-.056,0,verge,.16,2*l,trim,M.wood);
      for(const t of both)beam(f,[0,r,l],[t*end,-drop,l],full?.12:.08,trim,M.wood,4);
      if(full){
        for(let i=0;i<14;i++){
          const a=(i/14-.5)*d;
          beam(f,[.024,r,a],[end,-drop,a],.039,tint(roof,1.28),M.metal,4);
        }
        f.box(0,.098,z+.029,w+.12,.166,.193,trim,M.wood);
      }
    }
    beam(m,[0,r,-d*.5-.25],[0,r,d*.5+.25],full?.144:.09,tint(roof,1.31),M.metal,6);
  }

  function sash(m,x,y,w,h,trim,glow=false){
    ledge(m,x,y,.006,w+.14,h+.21,.093,trim,M.wood);
    face(m,x,y,.109,w-.105,h-.097,glow?0xffba57:glass,glow?M.light:51);
    face(m,x,y,.128,.063,h,trim,M.wood);
    face(m,x,y+.12*h,.131,w,.076,trim,M.wood);
    ledge(m,x,y-.5*h-.08,.012,w+.39,.125,.211,trim,M.wood);
  }

  // Courses of split wooden shingles alternate a half pitch. Faceted
  // lower ends catch the light independently on a low approach.
  function tejuela(m,q,w,h,c){
    const n=Math.floor(w/.44),pitch=w/n;
    for(let j=0;j<Math.floor(h/.387);j++){
      const y=.386*j+.15;
      for(let i=0;i<n-j%2;i++){
        const x=(i+.5+(j%2)*.5)*pitch-w/2;
        const col=tint(c,q(.77,1.14)),z=.048;
        m.quad([x-pitch*.5,y,z],[x+pitch*.5,y,z],[x+pitch*.5,y+.365,.012],
          [x-pitch*.5,y+.365,.012],col,M.wood);
        m.tri([x-pitch*.5,y,z],[x,y-.134,z+.014],[x+pitch*.5,y,z],col,M.wood);
      }
    }
  }

  function palafito(m,q,world,w,d,piles,stories,c,roof,variant){
    const h=3.19*stories+.32;
    const g=m.at(0,piles,0),t=variant===1?corn:snow;
    pilings(m.at(0,0,.92),w+.18,d+1.94,piles,world,true);
    g.box(0,h*.5,0,w,h,d,c,M.wood);
    gable(g.at(0,h,0),w,d,w*.451,c,roof,t,true);
    const front=g.at(0,0,d/2);
    tejuela(front,q,w,h,c);
    sash(front,0,h+1.24,1.31,1.43,t,variant===2);
    const back=g.at(0,0,-d/2,PI);
    for(let i=0;i<stories;i++){
      for(const x of [-w*.31,0,w*.31])sash(back,x,1.72+i*3.19,1.22,1.61,t);
    }
    back.box(0,h+.053,0,w+.18,.155,.25,t,M.wood);
    for(const s of both){
      const flank=g.at(s*w*.5,0,0,s*PI/2);
      for(let j=0;j<stories;j++){
        for(const x of [-.32*d,0,.32*d])sash(flank,x,1.72+3.19*j,1.34,1.6,t);
        for(let i=0;i<7;i++)face(flank,0,3.19*j+.23+.46*i,.008,d,.044,tint(c,.73),M.wood);
      }
      g.box(w*.49*s,h/2,.501*d,.172,h,.231,t,M.wood);
      guard(front.at(s*(w/2-.078),0,.983,PI/2),1.85,t,4);
      beam(front,[s*w*.42,-1.62,.121],[s*w*.42,-.22,1.75],.096,oak);
      sash(front,s*w*.31,1.68,1.41,1.68,t,variant===3&&s===1);
    }
    const door=front.at(0,0,.084);
    ledge(door,0,1.28,0,1.73,2.56,.156,t,M.wood);
    ledge(door,0,1.18,.16,1.429,2.37,.094,variant%2?red:jade,M.wood);
    face(door,0,1.66,.26,1.1,1.01,glass,51);
    bulb(door,.521,1.075,.271,.075,.08,.096,brass,M.metal,5);
    if(variant===2){
      for(const s of both){
        const edge=s*(w/2-.05),opening=1.19+s*1.12;
        guard(front.at((edge+opening)*.5,0,1.838),abs(edge-opening),t,s===1?3:7);
      }
    }else guard(front.at(0,0,1.838),w-.07,t,13);
    if(stories===2){
      if(variant%2){
        // A projecting glass mirador under its own shallow roof.
        const bay=front.at(0,3.19,.636);
        bay.box(0,1.42,0,w-.44,2.91,1.37,c,M.wood);
        for(let j=-2;j<=2;j++)sash(bay.at(0,0,.699),j*w*.178,1.52,w*.153,2.25,t);
        k.shore.hip(bay,0,2.82,-.099,w+.15,1.86,.47,.69,roof,M.metal);
        for(const s of both)post(bay,w*.44*s, .44,-3.22,.095,.086,t);
      }else{
        for(let i=-1;i<2;i++)sash(front,i*w*.293,4.92,1.68,2.04,t);
        front.box(0,3.19,.717,w+.21,.218,1.6,t,M.wood);
        guard(front.at(0,3.29,1.43),w,t,14);
        for(const s of both){
          guard(front.at(s*w*.49,3.29,.732,PI/2),1.37,t,3);
          post(front,s*w*.43,1.39,0,3.19,.097,t);
        }
      }
    }
    const stack=g.at(-w*.26,h,-d*.24);
    stack.turn([[.58,.234,tar],[w*.49,.191,steel],[w*.49+.17,.291,iron],
      [w*.49+.39,.147,steel]],8,M.metal);
    const box=front.at(-w*.33,1.02,1.963);
    box.box(0,0,0,2.03,.319,.43,0x86412d,M.wood);
    for(let j=0;j<7;j++){
      const x=j*.268-.81;
      bulb(box,x,.232,0,.184,.174,.196,0x56722c,50,5);
      bulb(box,x,.377,.071,.122,.103,.12,j%3?0xff5230:snow,M.matte,4);
    }
    if(variant===1){
      const board=front.at(0,-.52,1.984);
      board.box(0,0,0,7.12,1.274,.18,0x104445,M.paint);
      relief(board.at(.112,-.376,.093),"CHILOÉ",.723,snow,M.paint,1.14);
    }else{
      adult(front.at(.66,0,.907,-.48),1.71,variant%2?red:sun);
      if(variant===0){
        const ropeAnchor=front.at(0,2.71,1.28);
        for(const s of both)post(ropeAnchor,s*3,0,-2.71,.19,.048,bark);
        beam(ropeAnchor,[-3,0,0],[3,0,0],.024,rope);
        const wash=world.move(ropeAnchor,t=>[0,0,0,0,.29+.24*sin(t*2.39)]);
        for(let j=-2;j<=2;j++){
          const x=j*1.141,h=1.37+.29*cos(j*3),c=[snow,jade,sun,snow,blue][j+2];
          wash.quad([x-.47,-h,.261],[x+.42,-h,.057],[x+.478,0,0],[x-.478,0,0],c,M.fabric);
          wash.box(x,0,0,.983,.071,.057,tint(c,.79),M.fabric);
        }
      }
    }
  }

  // A compressed skyline of Iglesia San Francisco de Castro. Yellow
  // clapboard towers, violet finials, a tracery wheel and a steep gable.
  function francisco(m){
    const gold=0xffc12d,plum=0x542953;
    const nave=m.at(0,0,-.54);
    nave.box(0,5.75,0,12.61,11.67,10.43,gold,M.wood);
    gable(nave.at(0,11.51,0),12.65,10.53,5.75,gold,violet,plum,true);
    const front=nave.at(0,0,5.36);
    // On the return leg the apse comes into view first. Its faceted
    // stone foundation follows the drop at the back of the bluff.
    const back=nave.at(0,0,-5.24,PI);
    const apse=back.at(0,0,-.92);
    const drum=(y,r,c)=>ring(10,a=>[r*cos(a),y,r*sin(a),c]);
    apse.skin([drum(-7.93,3.98,0x646257),drum(-.4,3.91,0x928473),
      drum(.33,3.99,0xb7a58d)],ashlar,false);
    apse.turn([[.32,3.97,plum],[.63,3.74,gold],[8.88,3.74,gold],
      [9.07,3.98,orchid],[9.29,4.08,plum],[12.35,.143,violet]],10,M.wood,false);
    for(let i=-2;i<=2;i++){
      const bay=apse.at(0,0,0,i*TAU/10);
      arch(bay,0,2.52,3.573,1.23,5.71,plum,glass,.159,.147,7);
      face(bay,0,4.94,3.66,.089,4.82,ivory);
      for(const y of [3.84,5.46,7.23])face(bay,0,y,3.673,1.221,.082,ivory);
      bay.box(1.073,4.69,3.591,.146,8.48,.254,orchid,M.wood);
      beam(bay,[1.25,9.28,3.86],[0,12.34,0],.078,orchid,M.metal);
    }
    back.box(0,10.05,.061,12.73,.29,.221,plum,M.wood);
    for(const s of both){
      for(const y of [3.95,8.11])sash(back,s*4.97,y,1.44,2.73,violet);
      back.box(s*6.047,5.61,.086,.173,11.28,.22,plum,M.wood);
      beam(back,[0,16.91,.132],[s*5.98,11.47,.132],.131,plum);
      const belfry=back.at(s*3.79,11.91,.084);
      for(const t of both)face(belfry,t*.381,.374,.019,.269,1.28,violet,M.wood);
    }
    const wheel=back.at(0,13.43,.166);
    wheel.rod([0,0,-.25],[0,0,.03],1.81,1.86,violet,M.wood,20,true);
    wheel.rod([0,0,.031],[0,0,.16],1.57,1.58,glass,M.glass,20,true);
    for(let i=0;i<10;i++){
      const a=i*TAU/10;
      beam(wheel,[0,0,.171],[1.57*cos(a),1.57*sin(a),.171],.081,ivory,M.wood,4);
    }
    const lantern=nave.at(0,0,-2.36);
    lantern.turn([[14.71,2.04,plum],[17.36,2.12,orchid],[17.54,1.89,gold],
      [18.74,1.89,gold],[18.89,2.06,plum],[19.79,1.74,violet],
      [20.58,.73,orchid],[20.86,.42,plum],[21.69,.062,brass]],10,M.metal,false);
    for(let i=0;i<10;i++){
      const f=lantern.at(0,0,0,i*TAU/10);
      face(f,0,18.19,1.817,.76,.898,glass,51);
    }
    for(const s of both){
      const wing=nave.at(6.31*s,0,0,s*PI/2);
      for(const x of [-3.61,-1.17,1.23,3.65]){
        arch(wing,x,4.25,.04,1.41,5.49,plum,glass,.17,.13,7);
        face(wing,x,6.51,.169,.069,4.4,corn);
      }
      const tower=front.at(5.58*s,0,-1.1);
      tower.box(0,8.63,0,3.87,17.33,3.96,gold,M.wood);
      for(const y of [5.66,11.38,16.98]){
        tower.box(0,y-.213,0,4,.19,4,orchid,M.wood);
        tower.box(0,y,0,4.31,.29,4.39,plum,M.wood);
        tower.box(0,y+.183,0,4.17,.094,4.26,ivory,M.wood);
      }
      for(let j=0;j<4;j++){
        const wall=tower.at(0,0,0,j*PI/2).at(0,0,2.006);
        if(j!==2)for(const x of [-.67,.67]){
          arch(wall,x,12.04,.015,.96,4.08,plum,glass,.132,.107,6);
          for(let l=0;l<9;l++)face(wall,x,12.33+.36*l,.061,.958,.119,orchid,M.wood);
        }
        if(!j)arch(wall,0,6.41,.039,1.92,4.27,plum,glass,.21,.17,9);
        for(const sign of both){
          wall.box(1.69*sign,11.54,.013,.141,10.86,.168,ivory,M.wood);
          wall.box(1.54*sign,15.46,.035,.08,2.91,.191,plum,M.wood);
        }
      }
      tower.turn([[17.16,2.69,violet],[17.71,2.2,orchid],[18.54,1.913,plum],
        [18.78,1.99,orchid],[24.33,.291,violet],[24.83,.078,plum]],8,M.metal,false,true,PI/8);
      for(let j=0;j<8;j++){
        const e=tower.at(0,0,0,PI/8+j*PI/4);
        beam(e,[0,18.79,1.994],[0,24.51,.14],.053,orchid,M.metal,4);
        if(j%2===0)e.at(0,17.31,2.38).turn([[-.39,.33,plum],[.78,.24,orchid],[1.68,.04,plum]],5,M.wood);
      }
      for(const [x,w,h] of [[0,.153,2.17],[.181,1.31,.15]])
        tower.box(0,25.09+x,0,w,h,.176,ivory,M.metal);
      beam(front,[0,17.54,.126],[3.82*s,14.01,.126],.198,plum);
    }
    front.box(0,10.21,.04,8,.28,.31,violet,M.wood);
    for(const x of [-2.57,0,2.57]){
      arch(front,x,.025,.095,1.94,5.13,violet,bark,.171,.175,8);
      arch(front,x,6.23,.093,1.72,3.12,violet,glass,.174,.153,8);
    }
    const rose=front.at(0,13.07,.15);
    rose.rod([0,0,-.15],[0,0,.15],2.41,2.43,violet,M.wood,24,true);
    rose.rod([0,0,.14],[0,0,.226],2.08,2.08,glass,M.glass,24,true);
    for(let j=0;j<12;j++){
      const p=a=>[1.99*cos(a*PI/6),1.99*sin(a*PI/6),.245];
      beam(rose,[0,0,.238],p(j),.078,ivory,M.wood,4);
      beam(rose,p(j),p(j+1),.061,corn,M.wood,4);
    }
    bulb(rose,0,0,.321,.48,.48,.149,corn,M.metal,9);
  }

  // Tree ferns spread twice-divided fronds; red hanging sprays of
  // chilco among the roots give each forest bank a splash of colour.
  function fern(m,q,h,w,full=true){
    const r=h*.045;
    m.turn([[-.38,r*1.6,tar],[h*.19,r,bark],[h*.74,r*.84,0x5e4930,r*.98],
      [h*.89,r*1.02,0x653a2b,r*1.66],[h,r*1.59,0x606a29,r*2]],7,M.wood,false);
    const size=full?10:7,g=m.at(r*2,h,0);
    for(let j=0;j<size;j++){
      const limb=g.at(0,0,0,j*2.39996),l=w*q(.79,1.26),tilt=q(-.73,.63);
      const c=tint(j%2?0x628928:0x39864a,q(.81,1.15));
      const p=(u,x=0)=>[x*l,l*(1.46*u-1.6*u*u+u*tilt-abs(x)*.25),l*u];
      const n=full?7:4;
      for(let i=0;i<n;i++){
        const u=i/n,v=(i+1)/n,b=.217*sin(PI*(u+.086));
        for(const s of both){
          const tip=p(v+.035,s*b),rib=p(u+.035,s*b*.56);
          limb.tri(p(u),tip,p(v),tint(c,.76+i*.074),50);
          limb.tri(p(u),rib,tip,tint(c,1+i*.047),50);
        }
      }
    }
    for(const s of both){
      const len=q(1.4,2.3);
      beam(g,[0,-.26,0],[s*1.21,-.57,.14],.046,0x36552e);
      beam(g,[s*1.21,-.57,.14],[s*1.44,-len,.384],.041,0x36552e);
      for(let i=0;i<5;i++){
        const u=i*.223;
        const a=[s*(1.21+u*.23),-.57-u*(len-.57),.14+u*.244];
        const e=[a[0]+s*(i%2?.28:-.24),a[1]-.473,a[2]+.16];
        g.rod(a,e,.043,.15,0xe72434,M.leaf,5,true);
        g.rod(e,[e[0],e[1]-.14,e[2]],.115,.043,0xbf2868,M.leaf,5);
      }
    }
  }
  function castro(m,q,world){
    const green=bank(m.at(0,0,-8.78),q,world,17.3,9.54,4.32,true,.034,.89);
    francisco(green.at(.23,0,-.41,.038));
    for(const s of both){
      fern(green.at(s*10.86,0,-.37,s*.48),q,9.64,3.47);
      fern(green.at(s*12.95,0,2.64,-.42*s),q,5.82,2.61,false);
      for(let j=0;j<3;j++)
        crown(green,q,s*(9+j*1.7),1.34,2.51-.69*j,2.09,2.04,0x587539,7);
    }
    const row=[
      [-13.12,2.18,.082,7.22,7.69,3.84,2,0xe95831,0x334453],
      [-4.47,2.69,.019,7.64,8.62,4.56,1,0x1571ae,0x8e382d],
      [4.32,1.97,-.057,7.83,8.34,3.94,1,0xffb12c,0x32565a],
      [12.69,2.34,-.103,6.87,7.99,4.43,2,0x0d9986,0xb84329]
    ];
    row.forEach(([x,z,a,w,d,h,n,c,roof],i)=>palafito(m.at(x,0,z,a),q,world,w,d,h,n,c,roof,i));
    const steps=m.at(5.2,0,8.01);
    for(let i=0;i<16;i++){
      const h=3.85-i*.207,z=.291*i;
      steps.box(0,h,z,2.19,.17,.318,tint(oak,i%2?.93:1.04),M.wood);
      if(i%5===0)for(const s of both)post(steps,s*1.02,z,-3,h+1.11,.102,bark);
    }
    for(const s of both){
      for(const y of [1.01,-.14])beam(steps,[s*1.02,3.85+y,0],[s*1.02,.745+y,4.365],.089,snow);
      post(steps,s*1.06,5.81,-2.6,1.41,.147,tar);
    }
    steps.box(0,.63,5.23,3.3,.28,1.73,oak,M.wood);
    launch(m.at(-5.18,0,13.89,1.2),world,0x1664ab,false);
    launch(m.at(10.47,0,12.83,-.91),world,red,false);
    const flock=world.move(m,t=>[0,.62*sin(1.83*t),0,.293*t]);
    for(let j=0;j<3;j++){
      const f=flock.at(0,0,0,j*.18);
      gull(f.at(16.8+j*.9,17.14+j*.96,0,PI),1.03);
    }
  }

  function walkway(m,w,d,h,world){
    pilings(m,w,d,h,world,false);
    for(const s of both)guard(m.at(s*(w/2-.14),h,0,PI/2),d-.17,snow,6);
    for(let i=0;i<18;i++)m.box(0,h+.016,d*((i+.5)/18-.5),w,.045,d/18-.019,i%2?oak:0xc9864b,M.wood);
    return m.at(0,h+.041,0);
  }

  // Ribs of a boat under construction in a Chilote shipyard. The
  // exposed portion above the last strake is still awaiting its planks.
  function yard(m){
    for(const z of [-3.6,0,3.6]){
      m.box(0,.27,z,5.36,.51,.43,tar,M.wood);
      for(const s of both)beam(m,[2.4*s,.19,z],[1.23*s,1.97,z],.17,bark);
    }
    const p=(u,v)=>[v*2.15*(1-.937*u*u),.47+1.97*v*v+.569*u*u,6.6*u];
    for(let j=0;j<17;j++){
      const u=j/8-1;
      for(let i=-4;i<4;i++)beam(m,p(u,i*.25),p(u,(i+1)*.25),.11,oak,M.wood,4);
      if(j===16)continue;
      beam(m,p(u,0),p(u+.125,0),.161,bark,M.wood,5);
      for(const s of both){
        beam(m,p(u,s),p(u+.125,s),.14,0xd39858,M.wood,5);
        for(let l=0;l<4;l++){
          const a=(l*.173)*s,b=a+.168*s;
          m.quad(p(u,a),p(u+.125,a),p(u+.125,b),p(u,b),l%2?oak:0xd08b4c,M.wood);
        }
      }
    }
    for(const u of [-1,1])beam(m,p(u,0),[0,3.48,u*6.87],.16,bark);
    adult(m.at(2.42,0,-1.92,-1.29),1.69,red);
  }

  // Different forms of coastal life punctuate the same wet forest.
  function islands(m,q,i,world){
    const [w,d,h,z,bow]=[
      [12.9,8.5,2.4,-1.6,.24],[12.2,8.73,2.94,-2.16,-.16],
      [13.1,9.26,1.87,-.36,.21],[12.6,8.44,2.12,-1.4,.15],
      [12.14,9.34,2.81,-.24,-.09]
    ][i];
    const g=bank(m.at(0,0,z),q,world,w,d,h,true,bow);
    const tree=(x,z,a,l,r,full=false)=>fern(g.at(x,0,z,a),q,l,r,full);
    if(i===0){
      tree(-6,-1,.86,10.38,4.24,true);
      tree(.59,-2.77,-.4,8.95,3.47,true);
      tree(6.43,.34,1.99,7.43,3.68);
      tree(-7.86,2.5,-1.63,6.44,2.88);
      const jetty=walkway(m.at(.12,0,7.47),3.29,8,h+.11,world);
      adult(jetty.at(.61,0,2.13),1.66,red);
      adult(jetty.at(-.34,0,1.43,.9),1.81,sun);
      launch(m.at(4.14,0,10.25,.04),world,0x138175,false);
    }else if(i===1){
      // A chapel with one octagonal bell tower and a timber porch.
      tree(-6.07,-1,.9,9.95,3.33,true);
      tree(6.92,-1.8,-1.71,7.7,3.29);
      const chapel=g.at(.34,0,-1.27,-.12);
      chapel.box(0,2.53,0,6.35,5.14,8.86,0xe4c196,M.wood);
      gable(chapel.at(0,5.05,0),6.49,8.98,2.98,0xe5ae65,0x994234,snow,true);
      const portico=chapel.at(0,0,4.46);
      for(const s of both){
        const wing=chapel.at(s*3.18,0,0,s*PI/2);
        for(const x of [-2.84,0,2.84])sash(wing,x,2.63,1.28,2.58,bark);
      }
      for(const x of [-2.04,0,2.04])arch(portico,x,.06,.053,1.57,3.85,snow,bark,.774,.17,7);
      const tower=portico.at(0,0,-1.1);
      tower.box(0,7,0,2.43,4.73,2.51,jade,M.wood);
      tower.turn([[9.31,1.83,bark],[9.55,1.61,snow],[11.3,1.56,0xcf984d],
        [11.49,1.89,snow],[11.78,1.45,red],[14.68,.125,0x663739]],8,M.metal,false,true,PI/8);
      for(let j=0;j<8;j++){
        const f=tower.at(0,0,0,j*PI/4);
        face(f,0,10.44,1.49,.71,1.33,tar);
        face(f,0,10.34,1.52,.066,1.51,snow);
      }
      tower.box(0,14.95,0,.097,1.45,.12,brass,M.metal);
      tower.box(0,15.14,0,.81,.098,.12,brass,M.metal);
      adult(portico.at(.62,0,1.28,-.38),1.62,blue);
      const flight=world.move(m,t=>[0,.694*sin(t*1.14),0,.498*t]);
      for(let j=0;j<3;j++)gull(flight.at(10.88,12.31+j*.726,j*2.83,PI),1.1);
    }else if(i===2){
      tree(-6.97,-2.95,.49,9.24,3.26,true);
      tree(4.3,-4.12,-.67,7.62,4.15);
      yard(g.at(-.69,0,1.89,1.18));
      const d=g.at(8,0,-.81);
      for(let j=0;j<6;j++)d.box(0,.169+j*.223,.068*sin(j),1.87,.202,4.57,j%2?oak:bark,M.wood);
      launch(m.at(-.38,0,11.67,-1.42),world,0xffa32e,false);
    }else if(i===3){
      tree(-7,-.4,1.34,9.92,3.14,true);
      tree(5.83,-2.27,-1.82,7.41,3.77);
      const hall=g.at(-1,.03,-.58,.219);
      hall.box(0,1.89,0,6.48,3.89,6.83,0x883528,M.wood);
      gable(hall.at(0,3.78,0),6.63,6.94,3.31,red,iron,snow,true);
      hall.box(1.48,5.45,0,.69,3.88,.75,bark,brick);
      for(const s of both)sash(hall.at(s*1.98,0,3.427),0,1.93,1.34,1.73,snow);
      ledge(hall,0,1.357,3.42,1.72,2.74,.117,jade,M.wood);
      const rack=g.at(5,0,3.21,-.51);
      for(const s of both)post(rack,3.22*s,0,0,3.29,.113,bark);
      beam(rack,[-3.29,3.03,0],[3.29,3.03,0],.133,oak);
      const lines=world.move(rack.at(0,3,0),t=>[0,0,0,0,.257*sin(1.91*t)]);
      for(let j=0;j<9;j++){
        const f=lines.at((j-4)*.637,0,0,q(-.3,.3));
        post(f,0,0,-.57,0,.021,rope);
        f.turn([[-1.85,.052,iron],[-1.49,.279,steel,0,0,.62],
          [-1.12,.28,0xb6b8af,0,0,.42],[-.65,.093,steel],[-.54,.199,iron]],6,M.metal);
      }
      adult(g.at(-4.84,0,2.52),1.73,sun);
    }else{
      // The fern grove continues behind the raised walkway and its
      // sheltered landing. The square sail rocks with the small hull.
      tree(-6.99,-2.28,1.46,10.46,3.54,true);
      tree(.2,-3.3,1.04,9.63,3.46);
      tree(5.86,-1.67,-.8,7.67,3.05);
      const walk=walkway(m.at(-4.1,0,6.23,.04),4.6,7.25,h+.11,world);
      for(const s of both)for(const t of both)post(walk,s*1.96,t*1.34,0,3.22,.108,bark);
      gable(walk.at(0,3.14,0),4.98,3.35,1.73,blue,0xa63c26,snow);
      adult(walk.at(.37,0,.998),1.77,red);
      const boat=world.move(m.at(3.21,0,10.85,1.39),t=>[0,.07*sin(1.58*t),.17*sin(.78*t),
        .091*sin(.58*t),0,.062*cos(1.41*t)],{length:8.6,beam:2.79,draft:.55});
      boat.turn([[-.83,.91,tar,0,0,3.4],[.093,1.27,0xd34428,0,0,3.18],
        [.76,1.38,jade,0,0,3.21],[.93,1.39,snow,0,0,3.24],[.981,1.28,oak,0,0,3.41]],18,M.wood);
      post(boat,0,.51,.945,8.87,.12,bark);
      beam(boat,[0,1.01,4.28],[0,8.62,.51],.037,rope);
      beam(boat,[0,1,-4.21],[0,8.62,.51],.037,rope);
      beam(boat,[0,2.01,-3.68],[0,2.01,.5],.109,oak);
      for(let j=0;j<12;j++){
        const p=(u,v)=>[.072+.52*sin(v*PI)*sin(u*PI),2.08+v*6.24,.5-u*4.17*(1-v)];
        const a=j/12,b=a+1/12;
        if(j===11)boat.tri(p(0,a),p(1,a),p(0,1),snow,M.fabric);
        else boat.quad(p(0,a),p(1,a),p(1,b),p(0,b),j===3?red:ivory,M.fabric);
      }
    }
    for(let j=0;j<7;j++){
      const t=PI*j/6;
      crown(g,q,8.76*cos(t),.67,-5.12*sin(t),1.46,1.21,j%2?0x527731:0x708931,6);
    }
  }

  function houseEmblem(m){
    pilings(m,6.31,5.32,2.77,null,false);
    const g=m.at(0,2.77,-.73);
    g.box(0,1.99,0,6.09,4,3.66,jade,M.wood);
    gable(g.at(0,3.93,0),6.24,4,2.85,0xf58133,red,snow,true);
    for(const s of both){
      sash(g.at(0,0,1.849),s*1.89,2.11,1.29,1.84,snow,true);
      sash(g.at(s*3.057,0,0,s*PI/2),0,2.11,1.72,1.93,snow);
    }
    const back=g.at(0,0,-1.844,PI);
    for(let i=0;i<4;i++)face(back,0,1.09+i*.65,0,6.1,.079,ivory,M.wood);
    ledge(g,0,1.46,1.855,1.33,2.9,.13,sun,M.paint);
    sash(g.at(0,0,2.017),0,4.89,.94,.85,snow);
    guard(m.at(0,2.77,2.54),6.13,snow,9);
    g.box(-1.83,5.04,-.42,.65,3,.68,iron,M.metal);
  }
  function threeHouses(m){
    for(const j of [-1,0,1]){
      const f=m.at(3.14*j,0,j*.57,-.077*j),h=1.86+.84*(j+1);
      pilings(f,2.87,3.64,h,null,false);
      const g=f.at(0,h,0);
      g.box(0,1.49,0,2.75,3,3.38,[red,sun,blue][j+1],M.wood);
      gable(g.at(0,2.97,0),2.8,3.44,1.56,snow,j?jade:red,snow);
      for(const a of [0,PI]){
        const v=g.at(0,0,0,a);
        sash(v.at(0,0,1.707),0,1.71,1.48,1.65,snow);
        v.rod([0,3.5,1.67],[0,3.5,1.77],.267,.267,bark,M.wood,9,true);
      }
    }
  }
  atlas.add("chiloe",{main:castro,shore:islands,barrier:threeHouses,emblem:houseEmblem,
    view:{distance:69,x:1}});
})();
