(() => {
  "use strict";

  const X = SeaRace.sceneryKit.exhibits, define = X.library("seabed");
  const { TAU, M, C, mix, tint, both, moving, line, arc, oval, stone, cargo, car } = X;
  const { sin, cos, PI, atan2 } = Math;
  const kelp = 0x297460, reef = 0xda725d, silt = 0x706c5b, basalt = 0x40353a;

  // Height is measured from the patch datum to the *uppermost* visible
  // feature, including animation. The reserved water column is never filled.
  function bed(id, radius, height, paint, top = 2.6, animation = "static", offshore = false) {
    define(id,"bed",radius,height,animation,paint,{depth:height+top,offshore});
  }

  function apron(m, lod, r, color = C.sand, d = .76) {
    m.turn([[-4.5,r*.999,tint(color,.42),0,0,d],[-1.28,r*.953,tint(color,.61),0,0,d],
      [-.34,r*.87,color,0,0,d],[0,r*.78,color,0,0,d]],lod ? 7 : 12,M.sand,false);
    if (!lod) for (let i=0;i<8;i++) {
      const x=r*.71*cos(TAU*i/8), z=r*.71*d*sin(TAU*i/8);
      stone(m.at(x,-.12,z),r*.102,.18+.14*cos(i),r*.062,tint(color,.71+.14*sin(i)),5);
    }
  }

  // Compacted fill under drowned paved surfaces. The retaining blocks
  // follow the long axis and end in rough, sediment-stained joints. The
  // lower courses taper into the venue's raised bed under each anchor.
  function fill(m,lod,w,len) {
    const x=w*.5, z=len*.5;
    const ring=(u,h,shade)=>[
      [x+u,h,-z-u,shade],[x+u,h,z+u,shade],
      [-x-u,h,z+u,shade],[-x-u,h,-z-u,shade],
    ];
    m.skin([ring(.19,-4.47,0x293f47),ring(.16,-1.35,0x4b514c),
      ring(.025,-.37,0x717158),ring(0,-.116,0x81816a)],M.rock,false);
    m.quad([-x,-.116,-z],[-x,-.116,z],[x,-.116,z],[x,-.116,-z],0x81816a,M.sand);
    if(lod===2)return;
    for(const side of both) {
      const wall=m.at((x+.056)*side,-.69,0,side>0?PI*.5:-PI*.5);
      const n=lod?4:8;
      for(let j=0;j<n;j++){
        const d=len*(.9+.08*cos(j))/n, u=len*((j+.5)/n-.5);
        wall.box(u,.108*cos(j),0,d,.78+.33*sin(j),.158,
          j%3===0?0x515748:0x68706a,M.rock);
        if(!lod) wall.box(u,.127,.082,.14,.56,.056,C.rust,M.metal);
      }
    }
  }

  function avenue(m,lod,w,len,crossing=false) {
    m.box(0,-.16,0,w,.34,len,0x40525c,M.rock);
    for(const s of both) {
      m.box(s*(w*.5-.21),.068,0,.4,.15,len,0xb1b5a8,M.rock);
      m.box(s*(w*.5-.61),.02,0,.119,.024,len,C.gold,M.paint);
      if(!lod) for(let j=-2;j<=2;j++) {
        const z=j*len*.18;
        m.box(s*(w*.5-.21),.151,z,.38,.04,.57,C.iron,M.metal);
      }
    }
    const marks = Math.ceil(len/(lod===2 ? 5.6 : 3.5));
    for (let i=0;i<marks;i++) m.box(0,.026,len*((i+.5)/marks-.5),.166,.026,len*.51/marks,C.white,M.paint);
    if (crossing) for(let i=-4;i<=4;i++) m.box(w*i*.09,.047,0,w*.052,.035,1.98,C.white,M.paint);
  }

  function lights(m,lod,corroded) {
    const post=corroded?C.rust:C.iron;
    m.rod([0,0,0],[0,2.77,0],.073,.067,post,M.metal,5,true);
    m.box(0,2.32,0,.43,1.11,.29,C.dark,M.metal);
    for(let i=0;i<3;i++) {
      const color = [0x36745d,C.gold,C.red][i], y=1.987+i*.33;
      m.rod([0,y,.128],[0,y,.197],.122,.12,color,corroded?M.glass:M.light,lod?5:8,true);
      if (!lod) m.box(0,y+.142,.19,.32,.052,.23,post,M.metal);
    }
  }

  bed("sunken-cars",12,2.72,(m,{lod})=>{
    fill(m,lod,9.21,21.14);
    avenue(m,lod,8.94,21,true);
    car(m.at(-1.89,.015,-5.24,.19),lod,0xb95c42);
    car(m.at(1.37,.018,4.84,PI-.25),lod,0xb8a668);
    car(m.at(1.75,-.33,-6.57,-.27),lod,0x547688,"truck");
    if (lod<2) lights(m.at(-4.18,-.34,1.39),lod,true);
  });

  bed("sunken-road",14.7,.28,(m,{lod})=>{
    fill(m,lod,8.79,27.41);
    avenue(m,lod,8.66,27.4,true);
    for(const s of both) for(let j=-1;j<=1;j++) {
      m.box(4.09*s,.16,j*7.7,.42,.14,3.8,0x78896a,M.rock);
      if(!lod) m.box(4.09*s,.24,j*7.7,.36,.065,1.11,C.rust,M.metal);
    }
  },3.8);

  bed("sunken-traffic-lights",9,2.94,(m,{lod})=>{
    fill(m,lod,8.78,14.47);
    avenue(m,lod,8.4,14.2,true);
    for(const s of both) lights(m.at(3.91*s,0,2.3*s,s>0?PI:0),lod,true);
  });

  function bubbles(m, ctx, size, n, rise) {
    for(let i=0;i<(ctx.lod?1:2);i++) {
      const puff=moving(ctx.world,m,t=>[.17*sin(t*2.7+i),rise*(.42+.4*sin(t*1.77+i*3.1)),.13*cos(t*1.37),t*.36+i]);
      for(let j=0;j<n;j++) {
        const phase=2.3*j, r=size*(.81+.4*sin(phase));
        oval(puff,.53*cos(phase),.15*rise*j/n,.39*sin(phase),r,r,r,0x9fe5ee,M.glass,ctx.lod?4:6);
      }
    }
  }

  bed("underwater-geyser",5.5,3.82,(m,ctx)=>{
    apron(m,ctx.lod,5.1,basalt);
    for(let i=0;i<5;i++){
      const vent=m.at(cos(TAU*i/5)*1.32,-.09,sin(TAU*i/5)*1.32);
      vent.turn([[0,.87,basalt],[.71,.59,C.rust],[1.08,.46,C.orange],[1.16,.33,C.gold]],ctx.lod?5:8,M.rock,false);
      vent.rod([0,1.15,0],[0,1.17,0],.28,.27,0xff682b,M.lava,6,true);
      if(i<(ctx.lod===2 ? 1 : 2)) bubbles(vent.at(0,1.23,0),ctx,.126,ctx.lod?3:6,2.31);
    }
    if(!ctx.lod) for(let i=0;i<3;i++) line(m,[[.5,.034,1.44],[i-2,.036,2.05],[i-2.56,.017,2.48]],.07,C.orange,M.lava);
  },2.59,"eruption");

  Object.assign(X,{bed,apron,avenue,lights,bubbles});

  // Reef fish share a school transform. A nearby bow or wake deflects the
  // group away from the segment. Intentionally read-only and seekable.
  function fish(m, length, color, lod, variant="reef") {
    const dolphin=variant==="dolphin", big=dolphin||variant==="shark";
    const shape=big?.14:.221, size=length*shape;
    const sections=[[0,-.478,.12],[.03,-.198,.61],[.024,.09,1],[.005,.31,.815],[0,.49,dolphin?.162:.13]];
    const rows=sections.map(([y,z,r])=>{
      const n=[9,7,5][lod],points=[];
      for(let i=0;i<n;i++) {
        const a=TAU*i/n;
        points.push([cos(a)*r*size*.76,length*y-sin(a)*r*size,z*length,
          sin(a)>.285 ? mix(color,C.white,.67) : color]);
      }
      return points;
    });
    m.skin(rows,M.matte,true);
    m.cap(rows[0],[0,0,-.478*length,color],M.matte,true);
    m.cap(rows.at(-1),[0,0,.49*length,color],M.matte);
    const fin=(x,y,z)=>[x*length,y*length,z*length];
    for(const s of both) {
      m.tri(fin(.071*s,.01,.14),fin(.092*s,-.043,.08),fin((big?.339:.16)*s,-.09,-.137),color);
      m.tri(fin(0,0,-.33),fin(0,.034*s,-.46),
        fin(dolphin?.23*s:0,dolphin?.05:(s>0?.253:-.167),-.585),color);
      if(!lod) oval(m,s*size*.52,.04*length,.302*length,size*.117,size*.117,size*.117,C.dark,M.glass,5);
    }
    m.tri(fin(0,.098,.21),fin(0,.079,-.139),fin(0,big?.286:.256,-.088),tint(color,.8));
    if(dolphin) oval(m,0,.043*length,.303*length,.052*length,.081*length,.124*length,
      color,M.matte,lod?5:7);
  }

  function swimming(m,ctx,n,species,size,paint) {
    const {x:ox,z:oz,c,s}=m, phase=ctx.phase;
    const flock=moving(ctx.world,m,(t,water)=>{
      const a=phase+t*.43;
      let u=2.27*sin(a), w=1.98*cos(a), dive=0;
      const x=ox+c*u+s*w, z=oz-s*u+c*w;
      const packets=water?.locals;
      if(packets) for(const wake of packets) {
        const age=t-wake.t;
        if(!wake.segment||age<0||age>1.3) continue;
        const dx=x-wake.x,dz=z-wake.z,r2=dx*dx+dz*dz;
        if(r2>=36)continue;
        const amplitude=(1-r2/36)**2*(1-age/1.3);
        u+=amplitude*(c*dx-s*dz)*.29;
        w+=amplitude*(s*dx+c*dz)*.29;
        dive=Math.min(.86,dive+amplitude*.38);
      }
      const [dx,dy,dz]=species==="shark"||species==="dolphin"?SeaRace.vignettes.school(ctx.entry,water,t,x,z):[0,0,0];
      const swimY=species==="dolphin"?1.76+.08*sin(1.7*a):1.28+.31*sin(1.7*a);
      return [Math.max(-3.1,Math.min(3.1,u))+dx,swimY-dive+dy,
        Math.max(-2.81,Math.min(2.81,w))+dz,atan2(2.27*cos(a),-1.98*sin(a)),.11*cos(a),.12*sin(a)];
    });
    const count=Math.ceil(n*[1,.69,.38][ctx.lod]);
    for(let i=0;i<count;i++) {
      const col=i%3, row=Math.floor(i/3), x=(col-1)*Math.min(1.8,size*1.12);
      const f=flock.at(x,.19*sin(i*2.7),1.02-row*size*1.27-.44*Math.abs(x),.083*sin(i));
      fish(f,size*(1+.1*sin(i*2.7)),paint[i%paint.length],ctx.lod,species);
    }
  }

  bed("fish-schools",9.15,3.55,(m,c)=>swimming(m,c,16,"reef",.76,[C.gold,C.orange,C.cream]),2.43,"school");
  bed("sharks",8.8,3.37,(m,c)=>swimming(m,c,3,"shark",3.41,[0x476879,0x405e71]),2.57,"school");
  // This school can surface beyond the line of buoys, never on a racing line.
  define("dolphins","bed",8.6,7.01,"school",(m,c)=>swimming(m,c,3,"dolphin",2.84,[0x6a8fa2,0x3e8698]),
    {depth:5.60,surfaceExcursion:3.85});

  function branch(f, h, color, lod, forks, lean=.12) {
    const x=lean*h;
    f.rod([0,0,0],[x,h,0],h*.137,h*.085,color,M.rock,lod?4:6,true);
    if(forks) for(const sign of both)
      branch(f.at(x,h,0,sign*.297),h*.73,mix(color,0xffddb4,.21),lod,forks-1,lean+.48*sign);
  }

  bed("underwater-reefs",6.91,3.62,(m,{lod})=>{
    apron(m,lod,6.6,0xc0ad81);
    const n=[6,5,3][lod];
    for(let i=0;i<n;i++) {
      const a=i*TAU/n;
      const f=m.at(2.91*cos(a),-.09,2.13*sin(a),a*.86);
      branch(f,1.027+.15*cos(i),i%2?reef:0xc5484d,lod,lod===2?2:3);
      if(!lod) {
        for(let j=0;j<4;j++) f.turn([[j*.33,.379,0xca844b,.316*j,.46,.74],
          [j*.33+.14,.648,0xf5bd6a,.316*j,.46,.74]],7,M.rock);
      }
    }
  });

  bed("starfish",4.81,.53,(m,{lod})=>{
    apron(m,lod,4.59,0xeccf95);
    for(const sign of both) {
      const star=m.at(sign*1.45,.082,sign*.61,.26);
      const color=sign>0 ? C.orange : reef;
      for(let i=0;i<5;i++) {
        const arm=star.at(0,0,0,i*TAU/5);
        arm.rod([0,.146,0],[0,.036,1.12],.27,.063,color,M.rock,[7,5,4][lod],true);
        if(!lod) for(let j=0;j<4;j++) oval(arm,0,.325-.043*j,.237+.147*j,.038,.047,.044,C.cream,M.rock,4);
      }
    }
  });

  bed("sea-urchins",4.2,1.42,(m,{lod})=>{
    apron(m,lod,4.1,C.sand);
    for(const sign of both) {
      const f=m.at(1.48*sign,.347,.496*sign);
      oval(f,0,0,0,.45,.43,.45,0x443253,M.matte,lod?6:8);
      const n=[49,29,17][lod];
      for(let i=0;i<n;i++) {
        const a=i*2.39996,y=i/n,r=Math.sqrt(1-y*y);
        const dir=[r*cos(a),y,r*sin(a)];
        f.rod(dir.map(x=>x*.361),dir,.058,.012,i%3?C.navy:C.violet,M.rock,4);
      }
    }
  });

  bed("jellyfish",7.58,4.16,(m,{world,lod,phase,entry})=>{
    const cloud=moving(world,m,(t,water)=>{
      const [dx,dy,dz]=SeaRace.vignettes.school(entry,water);
      return [1.87*sin(t*.46)+dx,.33*sin(t*.96+phase)+dy,.62*cos(t*.46)+dz,.18*sin(t*.59)];
    });
    const n=[7,5,3][lod];
    for(let i=0;i<n;i++) {
      const f=cloud.at(3.6*cos(i*TAU/n),2.48+.42*sin(i*2.3),2.81*sin(i*TAU/n),i);
      const hue=i%2?0xa9d9fb:0xc2abe5;
      f.turn([[0,.74,hue],[.17,.71,hue],[.48,.46,mix(hue,C.white,.46)],[.58,.22,C.white]],lod?6:10,M.glass);
      for(let j=0;j<(lod?4:7);j++) {
        const g=f.at(0,0,0,TAU*j/(lod?4:7));
        const trail=[[.486,0,0],[.345,-.65,.086],[.577,-1.19,.06],[.456,-1.88-.16*cos(j),.13]];
        line(g,trail,lod?.043:.036,hue,M.light);
      }
    }
  },2.46,"drift");

  bed("underwater-floodlights",6.37,2.37,(m,{lod})=>{
    apron(m,lod,6.17,0x89847d);
    for(const sign of both) {
      const f=m.at(sign*2.87,.08,0,-.64*sign);
      f.turn([[0,1.09,C.steel],[.31,.86,C.navy],[.37,.28,C.gold],[1,.23,C.steel]],lod?5:8,M.metal);
      f.rod([0,.86,-.37],[0,1.52,.64],.47,.66,C.gold,M.paint,[13,9,6][lod],true);
      f.rod([0,1.52,.64],[0,1.61,.767],.54,.532,0x9fe0ff,M.light,[13,9,6][lod],true);
      if(!lod) line(f,[[0,.99,-.67],[0,.06,-1.09],[1.17,.06,-1.53],[1.99,.1,-.97]],.091,C.navy);
    }
  });
  Object.assign(X,{fish,swimming,branch});

  bed("underwater-volcano",11.37,5.84,(m,c)=>{
    const {lod}=c;
    apron(m,lod,11.02,0x554343);
    m.turn([[-.3,7.44,basalt,0,0,.81],[.91,5.48,0x362b31],[3.17,3.27,basalt,.21,0],
      [4.1,2.38,0x7d423a,.43,0],[4.02,1.98,C.rust,.43,0],[3.44,1.19,C.orange,.38,0]],
      [17,11,7][lod],M.rock,false,false);
    oval(m,.38,3.41,0,1.39,.12,1.39,C.orange,M.lava,lod?6:11);
    for(let i=0;i<5;i++) {
      const f=m.at(0,0,0,i*1.488);
      line(f,[[0,3.56,1.39],[.37,4.14,2.26],[0,2.64,4.01],[.67,1.73,4.89],[.17,.54,6.11]],
        i&1?.11:.154,0xff5d2b,M.lava);
      if(!lod)stone(f.at(.87,-.08,5.9),.77,1.32,.62,basalt,5);
    }
    bubbles(m.at(.37,3.62,.35),c,.138,lod===2?3:6,2.04);
  },2.63,"bubbles");

  bed("mineral-cave",9.7,6.06,(m,{lod})=>{
    apron(m,lod,9.52,0x5d6e74);
    X.vault(m,lod,3.9,8.4,6.37,1.29,0x596378,M.rock,C.aqua);
    for(const s of both) for(let j=0;j<[9,6,3][lod];j++) {
      const a=.27*j, x=s*(4.71+.62*cos(j*2.7)),z=4.5-2.6*a;
      const col=[0x86dfd1,C.violet,C.ice][j%3];
      m.rod([x,-.15,z],[x+.32*s,1.49+sin(j*3.67),z+.21],.48,.154,col,M.ice,5,true);
      if(lod<2) m.rod([x*.34,4.48,z*.61],[x*.33,3.64-.79*cos(a),z*.63],.29,.013,col,M.ice,5);
    }
  });

  bed("hot-springs",7.44,2.85,(m,c)=>{
    apron(m,c.lod,7.39,0x826455);
    for(let j=0;j<5;j++) {
      const a=TAU*j/5,f=m.at(3.43*cos(a),0,2.72*sin(a));
      const size=1.94+.34*cos(a*3);
      f.turn([[-.3,size,0x99533e],[.47,size*.96,C.rust],[.68,size*.87,C.cream],
        [.76,size*.7,0xd2c088],[.59,size*.64,C.aqua]], [12,8,6][c.lod],M.sand,false);
      if(j%2===0)bubbles(f.at(0,.71,0),c,.126,c.lod?3:7,1.86);
    }
  },2.59,"bubbles");

  bed("sunken-ship",11.92,7.37,(m,c)=>{
    apron(m,c.lod,11.67,silt);
    X.wreck(m,c.lod,19.41,4.09,"sunk");
    for(let i=-3;i<=3;i++)
      stone(m.at(i*1.73,0,2.5+.2*cos(i)),1.09,.75+.27*sin(i),.84,0x826455,5);
  });

  bed("sunken-blocks",15.6,6.7,(m,{lod})=>{
    fill(m.at(0,.116,0),lod,21.64,20.33);
    fill(m,lod,7.89,23.39);
    avenue(m,lod,7.81,23.36,true);
    for(const s of both)for(let i=-1;i<=1;i++) {
      const h=3.82+2.24*sin(s+i*1.37);
      const f=m.at(7.43*s,0,6.78*i,-PI*s*.5);
      X.tower(f,lod,6.42,h,0x284552,0x8c785f,lod===2 ?1:2);
      f.box(0,h+.25,.32,2.57,.53,1.23,C.iron,M.metal);
      if(!lod)f.box(-1.68,h+.22,-.92,.74,.56,.67,C.rust,M.metal);
    }
  });

  bed("sunken-rails",13.1,.94,(m,{lod})=>{
    const f=m.at(0,0,0,PI*.5);
    fill(f,lod,7.15,24.24);
    f.box(0,-.28,0,6.9,.61,24,0x5c6358,M.rock);
    for (const s of both) {
      f.box(s*.79,.28,0,.135,.38,23.54,C.rust,M.metal);
      if(lod<2) f.box(s*.79,.49,0,.19,.087,23.64,C.steel,M.metal);
      for(let j=-4;j<=4;j++) {
        const z=2.55*j;
        f.box(0,.085,z+.54*s,3.17,.15,.41,0x674129,M.wood);
        if(!lod) f.box(s*.81,.32,z+.54*s,.53,.193,.19,C.iron,M.metal);
      }
    }
    if(lod<2)for(let j=0;j<6;j++)
      stone(f.at(2.07*cos(j*2.79),0,j*3.29-8.51),.83,.87,.94,silt,5);
  });

  bed("underwater-piles",11.91,5.87,(m,{lod})=>{
    apron(m,lod,11.56,silt);
    for(const s of both) for(let j=-2;j<=2;j++){
      const x=3.64*j,z=s*2.78,h=4.25+.8*cos(j);
      const f=m.at(x,0,z);
      f.rod([0,-1,0],[0,h,0],.54,.48,C.timber,M.wood,lod?6:9,true);
      if(lod<2) f.rod([0,h-.51,0],[0,h-.27,0],.56,.54,C.rust,M.metal,7,true);
      if(j<2)f.rod([0,.27,0],[3.64,4,0],.154,.18,C.plank,M.wood,5);
      if(j===0)f.box(0,h+.11,0,10.41,.4,1.37,C.concrete,M.rock);
    }
  });

  bed("underwater-cables",10.35,2.84,(m,{lod})=>{
    fill(m.at(0,-.03,0,PI*.5),lod,7.19,18.33);
    const n=[18,11,7][lod];
    for(let k=-2;k<=2;k++) {
      const f=m.at(0,0,k*1.31);
      const pts=[];
      for(let j=0;j<=n;j++){
        const u=(j/n-.5)*2;
        pts.push([9.11*u,1.64*u*u+.34+.14*sin(k),.48*cos(u*3.7+k)]);
      }
      line(f,pts,.113,k===1?C.gold:0x232e3c,M.metal,lod?4:6);
    }
    for(const s of both) {
      m.box(9.12*s,.78,0,.89,2.1,7.84,C.rust,M.metal);
      if(!lod) for(let k=-2;k<=2;k++) m.box(9.06*s,1.99,k*1.31,1.31,.53,.54,C.steel,M.metal);
    }
  });

  bed("underwater-pipelines",12.21,3.94,(m,{lod})=>{
    apron(m,lod,11.73,silt);
    for(let j=-1;j<=1;j++){
      const f=m.at(0,.67,2.06*j,PI*.5);
      line(f,[[0,0,-10.11],[0,0,2.1],[0,1.62,3.88],[0,1.62,9.87]],.61,j?C.rust:C.gold,M.metal,[9,7,5][lod]);
      for(let i=-1;i<=1;i++) {
        const y=i===1?1.62:0;
        f.rod([0,y,6*i-.23],[0,y,6*i+.23],.81,.81,C.steel,M.metal,lod?6:9,true);
        if(!lod)for(const s of both) f.box(.67*s,y+.26,6*i,.136,.14,.67,C.dark,M.metal);
      }
    }
  });

  bed("anchor-chains",11.31,2.92,(m,{lod})=>{
    apron(m,lod,10.94,silt);
    for(let j=0;j<14;j++) {
      const f=m.at(j*1.18-7.31,.46+.03*j,1.32*sin(j*.44),-.41*cos(j*.44));
      arc(f,.84,.37,.11,C.rust,[12,8,6][lod],0,TAU,M.metal,!!(j&1));
    }
    m.box(-7.31,.72,0,2.58,1.91,3.41,C.concrete,M.rock);
    for(const s of both) m.box(-7.31+1.01*s,.66,0,.081,2.36,3.48,C.iron,M.metal);
  });

  function meadow(m,c,height,r,n) {
    const {world,lod,phase}=c;
    apron(m,lod,r,silt);
    for(const side of both) {
      const patch=moving(world,m,t=>[r*.34*side,0,0,0,.135*sin(t*.96+phase+side),.116*cos(t+phase+.57*side)]);
      for(let j=0;j<n;j++) {
        const a=2.4*j,x=r*.26*cos(a),z=r*.47*sin(a);
        const f=patch.at(x,0,z,a);
        const h=height*(.45+.49*(.5+.5*cos(j*2.81))), steps=[8,5,3][lod];
        const point=(k,s)=>{
          const u=k/steps;
          return [.16*s*(1+.33*sin(u*13))+.41*sin(4*u),h*u,.27*cos(7*u)];
        };
        for(let i=0;i<steps;i++){
          f.quad(point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),
            mix(kelp,0x8ead3b,(i+.38)/steps),M.leaf);
          if(height>4&&lod<2) f.tri(point(i,1),point(i+1,1),[.84*sin(i*2.31),h*(i+.64)/steps,.75],C.leaf,M.leaf);
        }
      }
    }
  }
  bed("seaweed",7.36,3.88,(m,c)=>meadow(m,c,2.93,6.85,13),2.52,"sway");
  bed("kelp-forest",10.29,7.73,(m,c)=>meadow(m,c,6.93,9.78,19),2.51,"sway");

  bed("sponges",6.4,2.74,(m,{lod})=>{
    apron(m,lod,6.31,0xc79966);
    for(let j=0;j< [13,9,7][lod];j++) {
      const a=j*2.31,h=1.64+.88*sin(4.12*j), shade=[C.orange,C.violet,C.pink][j%3];
      const f=m.at(3.38*cos(a),0,2.32*sin(a),a);
      f.turn([[0,.66,tint(shade,.61)],[h*.48,.44,shade,.17],[h,.61,shade,.36],
        [h+.04,.41,C.cream,.36],[h-.53,.23,tint(shade,.38),.22]],lod?6:9,M.matte,false);
      if(!lod)for(const s of both)oval(f,.21+s*.26,h*.71,.39,.066,.081,.069,C.rust,M.matte,4);
    }
  });

  bed("plankton",7.36,3.9,(m,{world,lod,phase})=>{
    for(let i=0;i<3;i++) {
      const cloud=moving(world,m,t=>[.5*sin(t),1.72+.57*cos(t*.94+i),.41*cos(t+phase),t*.139*(i-1.23)]);
      for(let j=0;j<[26,16,10][lod];j++){
        const a=2.38*j+i*.74,r=.051+.055*(.5+.5*cos(j*4.38));
        const x=4.42*cos(a),y=1.21*sin(j*.95+i),z=2.13*sin(a);
        cloud.rod([x,y-r,z],[x,y+r,z],r,.012,j%3?C.aqua:C.lamp,M.light,3,true);
      }
    }
  },2.53,"bloom");

  bed("sunken-aircraft",11.92,4.82,(m,{lod})=>{
    apron(m,lod,11.31,silt);
    X.plane(m.at(.37,1.24,.19,1.21),lod,null,false,true);
    for(let i=-2;i<=2;i++)stone(m.at(1.47*i,-.41,2.77),1.41,.84+.47*cos(i),1.13,silt,lod?5:7);
    if(!lod)line(m,[[-2,.7,-.82],[-2.81,.31,-2.61],[-3.61,.14,-2.94]],.057,C.rust);
  });

  function observatory(m,lod,r,paint) {
    m.turn([[-.17,r,0x596573],[.53,r*.85,C.steel],[.77,r*.83,paint],
      [2.41,r*.81,C.glass],[2.67,r*.83,paint],[2.83,r*.71,C.cream],
      [3.76,r*.42,C.aqua],[4.32,r*.12,C.glass]], [14,10,7][lod],M.metal);
    const n=[12,8,5][lod];
    for(let j=0;j<n;j++){
      const a=TAU*j/n;
      const f=m.at(0,0,0,a);
      f.rod([0,.53,r*.83],[0,2.68,r*.84],.089,.094,paint,M.metal,4);
      if(!lod)line(f,[[0,2.67,r*.84],[0,3.8,r*.41],[0,4.42,r*.04]],.049,C.cream,M.metal);
    }
  }

  bed("underwater-lab",10.88,5.25,(m,c)=>{
    apron(m,c.lod,10.64,silt);
    for(const s of both)observatory(m.at(s*4.68,0,0),c.lod,3.67,C.cream);
    m.rod([-4.48,1.49,0],[4.48,1.49,0],1.26,1.26,C.glass,M.glass,[10,7,5][c.lod],true);
    for(let j=-1;j<=1;j++)m.rod([j-.07,1.49,0],[j+.07,1.49,0],1.37,1.37,C.gold,M.metal,7,true);
    bubbles(m.at(3.12,.03,3.19),c,.166,5,4.28);
  },2.49,"bubbles");

  bed("transparent-tunnel",13.89,4.67,(m,{lod})=>{
    const f=m.at(0,0,0,PI*.5);
    fill(f,lod,8.36,25.08);
    f.box(0,-.21,0,7.86,.52,24.76,0x77848d,M.rock);
    for(const s of both) f.box(2.94*s,.28,0,.81,.41,24.87,C.gold,M.metal);
    const k=[16,12,8][lod], n=[8,6,4][lod];
    const point=(i,j)=>[3.56*cos(PI*i/k),4.15*sin(PI*i/k),23.56*(j/n-.5)];
    for(let i=0;i<k;i++) {
      // Narrow glass highlights leave a genuine clear aperture even when
      // the renderer has only the solid low-end pass.
      f.quad(point(i,0),point(i+.18,0),point(i+.18,n),point(i,n),i&1?C.ice:C.aqua,M.glass);
      for(let j=0;j<=n;j++)f.rod(point(i,j),point(i+1,j),.104,.106,C.white,M.metal,4);
    }
    if(!lod)for(const s of both)for(let j=0;j<=n;j++)f.box(s*2.36,.63,23.54*(j/n-.5),.22,.58,.23,C.lamp,M.light);
  });

  bed("decorative-mines",9.19,4.61,(m,{lod})=>{
    // Tethered in an off-course research enclosure. No trigger or contact.
    apron(m,lod,8.94,silt);
    for(let i=-1;i<=1;i++) {
      const f=m.at(4.09*i,0,1.94*cos(i*2.6),.61*i);
      f.box(0,.27,0,1.43,.57,1.41,C.concrete,M.rock);
      f.rod([0,.52,0],[0,2.47,0],.083,.084,C.rust,M.metal,4);
      oval(f,0,2.87,0,.93,.93,.93,0x354e53,M.metal,[9,7,5][lod]);
      // White caps, an orange survey stripe and the continuous barrier
      // distinguish these inert museum pieces from live course hazards.
      f.turn([[3.28,.84,C.orange],[3.46,.75,C.orange],[3.72,.41,C.white],
        [3.81,.16,C.cream]],lod===2?5:9,M.paint,true);
      for(let j=0;j<(lod===2?6:11);j++){
        const a=j*2.42;
        f.rod([0,2.87,0],[1.16*cos(a),2.87+.97*sin(4.29*j),1.16*sin(a)],.133,.096,C.rust,M.metal,4,true);
      }
    }
    for(const s of both) {
      m.box(6.78*s,2.06,4.41,.27,4.82,.31,C.gold,M.metal);
      if(!lod)m.box(6.78*s,2.26,4.41,.33,.41,.37,C.dark,M.metal);
    }
    m.rod([-6.78,4.29,4.41],[6.78,4.29,4.41],.11,.12,C.gold,M.metal,4);
  },2.44,"static",true);

  bed("research-station",9.12,6.53,(m,c)=>{
    apron(m,c.lod,8.88,0x71706e);
    observatory(m.at(0,0,-1.47),c.lod,4.51,C.gold);
    for(const s of both) {
      const f=m.at(s*4.87,0,1.21);
      f.rod([0,0,0],[0,4.26,0],.174,.149,C.steel,M.metal,6,true);
      f.rod([0,4.26,0],[0,5.17,.73],.21,1.05,C.white,M.metal,c.lod?6:9,true);
      f.rod([0,4.51,.35],[0,5.67,1.41],.071,.078,C.gold,M.metal,5,true);
      line(m,[[s*3.11,1.67,-1.7],[s*4.61,.79,.64],[s*4.87,.76,1.21]],.14,C.red);
      if(!c.lod)for(let j=0;j<4;j++)m.box(s*(2.84+.51*j),.51,2.44,.38,1.08,.87,C.blue,M.glass);
    }
  });

  bed("sunken-containers",11.87,5.52,(m,{lod})=>{
    apron(m,lod,11.14,silt);
    for(const [x,z,yaw,c] of [[-5.67,1.32,-.25,C.red],[-.93,2.16,1.64,C.gold],[4.17,.44,.47,C.pine],[0,-2.19,1.37,C.blue]])
      cargo(m.at(x,-.29,z,yaw),c,lod);
    cargo(m.at(-.25,2.31,-2.21,1.32),C.rust,lod);
    if(lod<2) for(let i=-2;i<=2;i++)stone(m.at(i*1.16,.04,4.29),.72,.57,.53,0xb6a17b,lod?4:6);
  });

  bed("pyramids",12.53,7.88,(m,{lod})=>{
    apron(m,lod,12.28,0xca9f67,.93);
    for (const [x,z,r,h] of [[-4,-1.47,5.1,7.51],[3.57,-1.64,4.41,5.4],[2.12,4.29,3.37,3.62]]) {
      const f=m.at(x,0,z,.68);
      const n=[9,5,3][lod];
      for(let j=0;j<n;j++){
        const w=r*(1-j/n), next=r*(1-(j+.88)/n);
        f.turn([[h*j/n,w,j&1?C.plank:C.sand],[h*(j+1)/n,next,C.sand]],4,M.rock,false);
      }
      f.box(0,.71,r*.654,.84,1.42,.32,C.timber,M.wood);
      if(!lod)for(const s of both) f.box(s*.59,.78,r*.647,.28,1.68,.67,C.cream,M.rock);
    }
  });

  bed("air-bubbles",5.27,5.89,(m,c)=>{
    apron(m,c.lod,5.14,0x506476,.91);
    for(let j=-1;j<=1;j++){
      const f=m.at(2.07*j,0,1.42*cos(2.81*j));
      stone(f,1.28,1.47,1.38,0x6a6b71,c.lod?5:7);
      bubbles(f.at(0,.84,0),c,.19,[7,5,3][c.lod],4.81);
    }
  },2.51,"bubbles");

  function column(m,lod,h,r,color=C.sand) {
    m.turn([[-.24,1.33*r,C.plank],[.34,1.33*r,color],[.52,r,C.cream],[h-.51,.81*r,color],
      [h-.32,1.29*r,C.cream],[h,1.32*r,color]],[12,8,6][lod],M.rock,false);
    if(!lod)for(let i=0;i<8;i++){
      const a=i*TAU/8;
      m.rod([.956*r*cos(a),.49,.956*r*sin(a)],[.81*r*cos(a),h-.48,.81*r*sin(a)],.074,.052,
        tint(color,.77),M.rock,4);
    }
  }

  bed("temple-ruins",12.72,7.98,(m,{lod})=>{
    apron(m,lod,12.14,0xb9a180,.97);
    for(let i=0;i<3;i++)m.box(0,.26*i,0,15.72-i*.62,.51,12.11-i*.41,i&1?C.sand:C.concrete,M.rock);
    for(const s of both)for(let j=-2;j<=2;j++) {
      const x=j*2.83;
      const h=s>0&&j>0?1.54+.41*j:4.71;
      column(m.at(x,.84,4.38*s),lod,h,.62);
    }
    m.box(0,5.83,-4.38,13.52,.62,1.72,C.cream,M.rock);
    m.tri([-6.72,6.13,-3.71],[6.72,6.13,-3.71],[0,7.87,-3.71],C.plank,M.rock);
    m.box(-3.04,5.83,4.38,7.72,.62,1.72,C.cream,M.rock);
    m.rod([3.62,.92,3.43],[6.41,1.41,-.43],.64,.57,C.sand,M.rock,lod?6:9,true);
  });

  bed("ruins",11.92,5.97,(m,{lod})=>{
    apron(m,lod,11.82,0xaf935e,.91);
    for(let i=-3;i<=3;i++) {
      const f=m.at(i*2.08,0,-2.39);
      const count=[4,5,3,2,2,3,5][i+3];
      for(let j=0;j<count;j++) f.box(.21*(j&1),.47+j*1.07,0,2.04,1.02,1.31,
        j&1?C.sand:0xb39f7a,M.rock);
      if(!lod)stone(f.at(.14*i,0,4.15+1.24*cos(i*2.48)),.97,1.18,1.34,C.plank,6);
    }
    for(const s of both)column(m.at(5.33*s,0,2.58),lod,s>0?4.71:2.41,.76,C.concrete);
  });

  bed("amphorae",6.13,3.11,(m,{lod})=>{
    apron(m,lod,5.77,C.sand);
    for(let j=-2;j<=2;j++) {
      const f=m.at(j*1.48,0,1.64*cos(j*2.3),j*.43);
      const r=.57+.08*cos(j*2.81);
      f.turn([[-.26,.24,C.timber],[.16,.21,C.rust],[.94,r,C.brick],[1.04,r,C.cream],
        [1.32,r,C.rust],[1.61,r*.51,C.brick],[2.16,.19,C.brick],[2.24,.26,C.plank],[2.27,.14,C.dark]],
        [10,7,5][lod],M.rock);
      for(const s of both) {
        const a=s===1?-.7*PI:.24*PI;
        arc(f.at(s*.32,1.72,0),.32,.37,.075,C.rust,lod?5:8,a,a+1.42*PI,M.rock);
      }
    }
  });

  function coin(m,lod,r) {
    m.turn([[0,r*.91,0x976331],[.049,r,C.gold],[.11,r,0xf5c863],[.14,.91*r,0xffdb73]],
      [9,7,5][lod],M.metal);
    if(!lod)m.box(0,.144,0,.08,.019,.29,C.cream,M.metal);
  }

  bed("coins",4.87,.91,(m,{lod})=>{
    apron(m,lod,4.79,0xc79962);
    for(let j=0;j<[24,17,11][lod];j++) {
      const s=j*.41+1.7,r=2.76-.107*j;
      const f=m.at(r*cos(j*2.41),0,r*.72*sin(j*2.41),s);
      coin(f,lod,.36);
      if(j%4===0)for(let k=1;k<5;k++)coin(f.at(0,k*.148,0),2,.34);
    }
  });

  bed("treasure-chests",6.53,2.78,(m,{lod})=>{
    apron(m,lod,6.48,C.sand);
    for(const s of both) {
      const f=m.at(s*1.87,.02,s*.67,.21*s);
      f.box(0,.63,0,2.84,1.31,1.83,C.timber,M.wood);
      if(s===1) f.rod([-1.42,1.27,0],[1.42,1.27,0],.91,.91,C.plank,M.wood,lod?7:11,true);
      else {
        f.box(0,1.77,-.88,2.83,1.37,.31,C.plank,M.wood);
        for(let i=-2;i<=2;i++)coin(f.at(.49*i,1.31,.38*cos(i)),lod,.34);
      }
      for(const d of both) {
        f.box(d*1.03,.73,0,.21,1.54,1.94,C.gold,M.metal);
        if(s===1) arc(f.at(d*1.06,1.31,0,PI*.5),.92,.93,.113,C.gold,lod?6:11,0,PI);
      }
      f.box(0,.94,.97,.51,.51,.14,C.gold,M.metal);
      if(!lod)f.box(0,.96,1.06,.124,.23,.041,C.dark,M.metal);
    }
  });
  Object.assign(X,{column,coin});

  bed("statues",8.44,6.76,(m,{lod})=>{
    apron(m,lod,8.28,0x84806b);
    for(const [x,z,c] of [[-3.23,.33,C.concrete],[3.07,-.73,0x989d8f]]) {
      const f=m.at(x,0,z,.17*x);
      f.turn([[0,2.02,0x77776c],[.61,1.94,c],[.89,1.62,C.cream],
        [2.91,1.13,c],[3.72,1.39,c],[4.02,.58,0xb0a882]],lod?7:11,M.rock,false);
      oval(f,0,4.84,0,.864,1.11,.847,c,M.rock,[9,7,5][lod]);
      oval(f,0,5.31,-.24,.961,1.02,.96,0x837f73,M.rock,lod?5:7);
      f.rod([0,5,.66],[0,4.68,1.08],.19,.13,c,M.rock,5,true);
      for(const s of both) {
        f.rod([s*1.04,3.54,0],[1.23*s,2.36,.97],.42,.34,c,M.rock,lod?5:7,true);
        f.rod([1.23*s,2.36,.97],[.22*s,2.49,1.29],.32,.27,c,M.rock,lod?5:7,true);
        if(lod<2) f.rod([s*.12,5,.79],[s*.67,4.95,.58],.079,.106,0x6a695f,M.rock,5);
      }
    }
  });

  bed("octopus",4.66,2.214,(m,{world,lod,phase})=>{
    apron(m,lod,4.62,0x876b61,.91);
    const color=0xceb06b,red=0xc14a44;
    const body=moving(world,m,t=>[0,.217,0,.07*sin(t*.71+phase),.093*sin(1.11*t+phase)]);
    oval(body,0,.957,-.194,.69,.903,.698,red,M.matte,[11,8,6][lod]);
    oval(body,0,.621,.28,.59,.56,.61,0xe47548,M.matte,[9,7,5][lod]);
    for(const s of both) {
      oval(body,s*.394,.92,.674,.184,.198,.162,color,M.matte,lod?5:7);
      oval(body,s*.413,.921,.816,.138,.059,.058,C.dark,M.glass,lod?4:6);
    }
    for(let i=0;i<8;i++){
      const side=i&1?1:-1,q=m.at(0,0,0,i*PI*.25);
      const n=[9,7,5][lod],r=.877+.095*sin(1.31*i);
      const at=t=>[side*r*.442*sin(6.11*t),.223+.353*(1-t)**2+.105*sin(6.28*t),r*(.39+2.69*t)];
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n;
        q.rod(at(a),at(b),.241-.122*a,.241-.122*b,j>n*.6?0xd4674b:red,M.matte,lod?5:6);
        if(!lod) {
          const [x,y,z]=at(a);
          oval(q,x+.136*side,y+.072,z,.052,.061,.061,color,M.matte,4);
        }
      }
      const [x,h,z]=at(1),end=moving(world,q,t=>[x,h,z,.239*side*sin(t*1.41+phase+i),-.27+.16*cos(t*1.62+i)]);
      end.rod([0,0,0],[.29*side,.02,.57],.124,.083,red,M.matte,5,true);
      end.rod([.29*side,.02,.57],[.11*side,.32,.71],.087,.031,red,M.matte,5,true);
    }
  },2.49,"scull");

  bed("seahorses",3.78,2.42,(m,{world,lod,phase})=>{
    apron(m,lod,3.71,0x8c955b);
    for(const s of both) {
      const f=moving(world,m,t=>[1.19*s+.239*cos(t*.81+phase),1.04+.143*sin(1.74*t+s),
        -.312*s,-s*1.296,.087*sin(t*1.19+s)]);
      const paint=s>0?C.orange:C.gold;
      const body=[[0,-.344,0,.075],[0,-.143,.255,.157],[0,.141,.217,.252],
        [0,.376,.038,.193],[0,.653,-.023,.133],[0,.788,.081,.166],[0,.742,.205,.157]];
      for(let i=1;i<body.length;i++) {
        const a=body[i-1],b=body[i];
        f.rod(a.slice(0,3),b.slice(0,3),a[3],b[3],paint,M.matte,lod?6:8);
        if(lod<2&&i>1)
          f.tri([0,a[1],a[2]-a[3]*.71],[0,b[1],b[2]-b[3]*.71],
            [0,b[1]+.137,b[2]-b[3]-.129],C.pink,M.matte);
      }
      oval(f,0,.791,.176,.163,.161,.181,paint,M.matte,[8,6,5][lod]);
      f.rod([0,.738,.227],[0,.649,.514],.086,.053,paint,M.matte,6,true);
      for(const d of both)oval(f,.146*d,.824,.24,.046,.048,.048,C.dark,M.glass,4);
      const n=[13,9,7][lod];
      const tail=t=>{
        const r=.281-.229*t,a=PI*(.836+2.26*t);
        return [0,-.468+r*cos(a),.267-r*sin(a)];
      };
      f.rod([0,-.346,0],tail(0),.089,.073,paint,M.matte,5);
      for(let i=0;i<n;i++)
        f.rod(tail(i/n),tail((i+1)/n),.071-.043*i/n,.071-.043*(i+1)/n,paint,M.matte,5);
    }
  },2.41,"drift");

  bed("anemones",4.84,2.57,(m,{world,lod,phase})=>{
    apron(m,lod,4.72,0xaf8558);
    for(let j=0;j<3;j++) {
      const g=m.at(2.16*(j-1),0,j===1?.93:-.62),color=[0xfa8668,0x976ddd,0x55dfaa][j];
      g.turn([[-.116,.72,kelp],[.318,.893,C.lime],[.541,.734,color]],lod?7:11,M.matte);
      const f=moving(world,g,t=>[0,.44,0,0,.216*sin(t*.96+phase+j),.27*cos(t*.81+j*1.21)]);
      const n=[16,10,7][lod];
      for(let i=0;i<n;i++) {
        const a=i*TAU/n,h=1.258+.371*sin(i*2.381);
        const tip=[.971*cos(a+.21),h,.869*sin(a+.21)];
        const p=[.463*cos(a-.18),.67*h,.462*sin(a-.18)];
        f.rod([.538*cos(a),-.19,.538*sin(a)],p,.152,.108,color,M.matte,lod?4:5);
        f.rod(p,tip,.11,.08,color,M.matte,lod?4:5);
        if(!lod||i%2===0)oval(f,...tip,.116,.129,.114,mix(color,C.cream,.48),M.matte,4);
      }
    }
  },2.49,"sway");

  // A rippled apron descends from coarse sand to basalt. Untinted shell
  // chips at different depths give a repeatable reference for water optics.
  // Actual extinction is still performed by the shared renderer.
  bed("seabed-rendering",8.84,2.38,(m,{lod})=>{
    const n=[22,14,9][lod],w=[17,11,7][lod];
    const edge=(i,j)=>{
      const x=2*i/n-1,z=2*j/w-1;
      const slope=1.91/(1+Math.exp(-5*x));
      const ripple=.163*sin(13*x+2.1*sin(6.29*z))+.126*cos(14.1*z+3.12*x);
      return [7.03*x,slope+ripple,4.81*z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<w;j++) {
      const paint=mix(0x546163,0xe8cda1,i/n);
      m.quad(edge(i,j),edge(i,j+1),edge(i+1,j+1),edge(i+1,j),paint,M.sand);
    }
    for(const i of [0,n])for(let j=0;j<w;j++) {
      const a=edge(i,j),b=edge(i,j+1);
      m.quad(a,b,[b[0],-3,b[2]],[a[0],-3,a[2]],silt,M.rock);
    }
    for(const j of [0,w])for(let i=0;i<n;i++){
      const a=edge(i,j),b=edge(i+1,j);
      m.quad(a,b,[b[0],-3,b[2]],[a[0],-3,a[2]],silt,M.rock);
    }
    for(let j=1;j<=6;j++){
      const [x,h,z]=edge(n*j/7,w*.52);
      oval(m,x,h+.065,z,.192,.128,.281,C.cream,M.rock,lod?5:7);
    }
  },2.44);

})();
