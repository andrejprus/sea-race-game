(() => {
  "use strict";

  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms:{orb} }=k;
  const { cities, both, ashlar, rubble, slate, trim, face, ledge, hip, windowBay,
    adult, coat, pick, light, stairs, seat, relief, spot, lakeside, woodland, blooms,
    birch, gazebo, fountain, spruce, pines }=k.shore;
  const gold=0xf5c354, ink=0x202830, wire=0x222a31, zinc=0x97a4ad, steel=0x53616b;
  const pane=0x284552, ice=0xe6eefa, cloud=0xf8faf5, level=3.12;

  // Rounded, chamfered cabin panels. The two gondolas on each rope share
  // a speed but their rolling grips follow the local height independently.
  function cabin(m,trimColor) {
    const row=(y,x,z,c)=>[
      [x,y,z-.53,c],[x-.58,y,z,c],[.58-x,y,z,c],[-x,y,z-.53,c],
      [-x,y,.53-z,c],[.58-x,y,-z,c],[x-.58,y,-z,c],[x,y,.53-z,c],
    ];
    m.skin([row(-6.34,2.38,1.81,zinc),row(-6.18,2.57,2,ink),row(-5.42,2.84,2.07,ink),
      row(-5.24,2.91,2.11,trimColor)],M.metal,false);
    m.box(0,-6.28,0,4.68,.17,3.54,wire,M.metal);
    m.skin([row(-5.24,2.91,2.11,pane),row(-4.09,2.98,2.14,0x446680),
      row(-2.27,2.66,1.94,pane)],51,false);
    m.skin([row(-2.27,2.66,1.94,ink),row(-2.06,2.66,1.94,trimColor),
      row(-1.88,2.41,1.71,steel)],M.metal,false);
    m.box(0,-1.92,0,4.62,.17,3.28,ink,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      for(const x of [-1,0,1]){
        const a=[x*2.35,-5.27,2.122],b=[x*2.42,-4.06,2.164],c=[x*2.1,-2.16,1.94];
        f.rod(a,b,.071,.074,ink,M.metal,5);
        f.rod(b,c,.074,.071,ink,M.metal,5);
        f.rod([x*2.87,-5.24,1.62],[x*3.01,-4.07,1.63],.064,.067,zinc,M.metal,4);
        f.rod([x*3.01,-4.07,1.63],[x*2.68,-2.23,1.42],.067,.064,zinc,M.metal,4);
      }
      f.box(0,-6.18,2.12,3.82,.095,.34,zinc,M.metal);
      f.box(0,-5.34,2.14,4.67,.149,.08,trimColor,M.light);
      f.box(0,-5.12,2.163,.42,.49,.032,0x2397bc,M.paint);
      f.box(0,-4.14,2.17,.23,.086,.04,trim,M.light);
      relief(f.at(.08,-5.931,2.091),"DRUSKININKAI",.333,gold,M.light);
      f.box(0,-1.76,.81,4.47,.156,.211,zinc,M.metal);
      f.box(0,-1.76,.83,2.38,.26,.41,slate,M.metal);
      for(let j=0;j<4;j++)f.box(j*.51-.76,-2.196,1.975,.27,.112,.03,slate);
    }
    const p=[[0,-1.74,0],[.38,-1.42,.84],[.53,-.42,.84],[.53,0,0]];
    for(let i=0;i<3;i++)m.rod(p[i],p[i+1],.153,.144,steel,M.metal,8);
    m.box(0,-.071,0,1.41,.29,.71,0xab3124,M.metal);
    for(const x of [-.49,.49])m.rod([x,.11,-.44],[x,.11,.44],.192,.191,ink,M.metal,9,true);
  }

  const span=69.7;
  function height(x) {
    if(x<=span)return 23.18+6.22*(x/span)**2;
    const t=Math.min(1,(x-span)/18);
    return 29.4-9.97*t*t*(3-2*t);
  }

  const lateral=4.62;
  function pylon(m) {
    m.turn([[-1.42,3.8,zinc],[level+.88,3.7,steel],[level+1.29,2.17,zinc]],10,ashlar,false,true);
    m.turn([[level+1.26,1.36,steel],[level+1.68,1.41,ink],[level+1.75,1.28,zinc],[29.48,.9,steel],
      [30.16,1.13,steel],[31.88,1.18,ink]],12,M.metal);
    m.ladder(0,1.35,level+1.19,31.35,steel);
    for(let y=5;y<30;y+=2.63){
      m.rod([0,y,0],[0,y+.151,0],1.46-.0141*y,1.46-.0141*y,steel,M.metal,12,true);
      m.rod([0,y,.76],[0,y,1.39],.062,.062,steel,M.metal,5);
    }
    m.box(0,31.67,0,5.46,.27,13.43,zinc,M.metal);
    m.box(0,31.12,0,2.19,1.2,12.58,slate,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      f.rod([0,24.69,0],[0,31.36,2.41],.41,.33,zinc,M.metal,8);
      for(let j=-4;j<=4;j++){
        f.box(j*.63,32.42,6.58,.052,1.15,.048,steel,M.metal);
        const x=j*.71,y=height(span+x)+.622;
        f.rod([x,y,lateral-.28],[x,y,lateral+.28],.599,.599,wire,M.metal,10,true);
        f.rod([x,y,lateral-.35],[x,y,lateral+.35],.441,.441,zinc,M.metal,8,true);
        f.rod([x,y,lateral-.41],[x,y,lateral+.41],.108,.108,ink,M.metal,7,true);
        f.box(x,y+.67,lateral-.44,.17,1.51,.115,zinc,M.metal);
      }
      f.box(0,32.98,6.58,5.34,.075,.075,steel,M.metal);
      f.box(0,31.16,lateral,6.41,.72,.36,zinc,M.metal);
      f.box(0,32.43,5.98,.241,.782,1.1,ink,M.metal);
      f.box(0,32.79,6.31,.326,.208,.37,0xf34c29,M.light);
      for(let j=-4;j<=4;j++)f.box(2.64,32.37,j*1.63,.081,1.06,.08,steel,M.metal);
      f.box(2.64,32.88,0,.086,.093,13.26,zinc,M.metal);
    }
  }

  function ropeway(world,m) {
    for(const s of both){
      pylon(m.at(span*s,0,0));
      for(const [a,b,n]of [[-104,-span,16],[-span,span,64],[span,104,16]]){
        const p=j=>{
          const x=a+(b-a)*j/n;
          return [x,height(Math.abs(x)),s*lateral];
        };
        for(let i=0;i<n;i++)m.rod(p(i),p(i+1),.104,.104,wire,M.metal,5);
      }
      for(const side of both){
        const car=world.move(m,t=>{
          const phase=.056*t+.164,x=91.4*s*Math.sin(phase)+side*3.34;
          return [x,height(Math.abs(x)),s*lateral,0,.016*Math.sin(.85*t+s),.029*Math.cos(phase*4)];
        });
        cabin(car,side*s===1?0x9aca48:0xe9b32d);
      }
    }
  }

  // The return station has an open throat above the glazed lift lobby.
  // Cabins can come to rest level with the platform without hitting a wall.
  function terminal(m,q,color) {
    m.box(0,5.98,0,20.78,12.76,21.27,0x939394,ashlar);
    m.box(0,12.57,0,22.64,.76,22.37,ice,M.metal);
    m.box(0,13.07,0,22.51,.18,22.37,0x808689,ashlar);
    m.box(0,13.24,0,4,.24,21,0xcacccd,M.metal);
    m.box(0,16.98,-10.51,21.41,8.05,.74,slate,M.metal);
    m.box(0,21.74,0,23.4,1.29,23.26,color,M.metal);
    m.box(0,22.39,0,23.6,.24,23.54,zinc,M.metal);
    m.box(0,22.89,0,19.1,.96,20.1,steel,M.metal);
    m.box(0,23.39,0,17.4,.51,19.8,ice,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s*TAU/4);
      face(f,0,8.18,10.43,20.77,8.14,pane,51);
      face(f,0,17.07,10.43,20.8,7.88,pane,51);
      for(let j=-5;j<=5;j++){
        f.box(j*2.08,12.62,10.52,.11,17,.19,cloud,M.metal);
        f.box(j*2.08,6.27,10.81,.38,12.51,.53,zinc,M.metal);
        f.box(j*2.08,21.47,11.67,.11,.15,.052,0xf6efab,M.light);
      }
      for(const y of [6.43,9.43,15.77,18.42])face(f,0,y,10.57,20.91,.094,steel,M.metal);
      m.box(s*9.39,17.16,10.49,1.56,8.36,.91,zinc,M.metal);
      m.box(s*9.39,17.17,10.99,.53,8.16,.33,color,M.paint);
      m.box(s*8.46,13.16,.11,2.93,.36,20.5,0xc4c5c6,M.metal);
      m.box(s*7.14,13.39,.11,.25,.051,20.5,gold,M.light);
      m.box(s*4.62,19.88,.18,.38,.71,20.64,ink,M.metal);
      for(let j=0;j<7;j++){
        adult(m.at(s*q(7.43,8.93),13.38,q(-8,9),-s*1.29),q(1.46,1.83),pick(q,coat));
      }
      m.box(s*1.38,17.19,7.97,.34,8.29,.34,steel,M.metal);
    }
    m.box(0,11.17,10.77,21.39,1.91,.53,ink,M.metal);
    relief(m.at(0,10.51,11.09),"LYNŲ KELIAS",1.24,cloud,M.light);
    for(let i=-4;i<=4;i++)windowBay(m,2.17*i,7.01,10.683,1.89,5.92,zinc,pane);
    m.box(0,4.23,11.85,21.84,.76,3.54,0xaea49a,ashlar);
    stairs(m.at(0,level,16.72),12.78,4.61-level,3.21);
  }

  function snowArena(m) {
    // Tall wedge, narrow glazed ribs and a space frame supporting the
    // raised end of the indoor ski slope over a grove of pines.
    const rib=(x,top,z)=>[x,21.2+.276*(x+62)+top,z];
    for(let i=0;i<31;i++){
      const a=i*4-62,b=a+4;
      m.quad(rib(a,0,17),rib(b,0,17),rib(b,0,-17),rib(a,0,-17),cloud,M.metal);
      m.quad(rib(a,-16,-17),rib(b,-16,-17),rib(b,-16,17),rib(a,-16,17),steel,M.metal);
      m.rod(rib(a,.18,17.29),rib(a,.18,-17.29),.093,.096,zinc,M.metal,4);
      for(const s of both){
        const z=17*s;
        m.quad(rib(a,-16,z),rib(b,-16,z),rib(b,0,z),rib(a,0,z),i%4?ice:zinc,M.metal);
        for(const y of [-14,-9,-5,-.4]){
          m.rod(rib(a,y,z*1.003),rib(b,y,z*1.003),.12,.12,0x9ca9ae,M.metal,4);
        }
        m.rod(rib(a,-16,z),rib(a,0,z),.14,.14,zinc,M.metal,5);
        if(i%4===0){
          const foot=[a,-2,13*s];
          m.rod(foot,rib(a,-15,13*s),1.01,.92,0xb6b8b2,ashlar,8);
          if(i>10){
            m.rod(foot,rib(a-16,-15.86,13*s),.27,.26,steel,M.metal,5);
            m.rod(foot,rib(a,-15.89,-13*s),.36,.33,steel,M.metal,5);
          }
        }
      }
    }
    for(const s of both){
      const a=s*62;
      m.quad(rib(a,-16,-17),rib(a,-16,17),rib(a,0,17),rib(a,0,-17),ice,M.metal);
    }
    m.box(-31,8.17,.41,52,17.21,44,pane,51);
    for(let i=0;i<=26;i++)m.box(-57+2*i,8.17,22.47,.128,17.21,.21,zinc,M.metal);
    for(let h=3;h<16;h+=3)m.box(-31,h,22.47,52,.16,.29,zinc,M.metal);
    m.box(-31,11.91,22.7,34,5.61,.34,ink,M.metal);
    relief(m.at(-30.61,10.42,22.92),"SNOW ARENA",3.17,cloud,M.light);
    for(let i=0;i<8;i++)windowBay(m,-40+i*2.64,2.66,22.72,2.41,5.28,ice,pane);
    m.box(-31,6.63,24.27,25.24,.43,4.76,zinc,M.metal);
  }

  function cross(m,y,h) {
    m.rod([0,y,0],[0,y+h,0],h*.024,h*.018,gold,M.metal,6);
    for(const [a,b] of [[.33,.162],[.618,.247],[.828,.133]]){
      const r=h*b,d=a<.5?.046*h:0;
      m.rod([-r,y+h*a+d,0],[r,y+h*a-d,0],h*.021,h*.021,gold,M.metal,6);
    }
  }

  function cupola(m,h,r,steeple=false) {
    const blue=0x4288cc;
    m.turn([[h-.71,1.43*r,cloud],[h,1.43*r,ice],[h+.43,1.25*r,blue],
      [h+2.86*r,1.25*r,blue],[h+2.99*r,1.32*r,ice],[h+3.16*r,1.37*r,trim]],8,M.wood,false,true,TAU/16);
    for(let j=0;j<8;j++){
      const b=m.at(0,h,0,j*TAU/8);
      const z=1.173*r;
      windowBay(b,0,2.15*r,z,.67*r,1.07*r,cloud,steeple?ink:0x68a6e2);
      b.box(.473*r,1.68*r,z,.097*r,2.89*r,.101*r,cloud,M.wood);
      for(const s of both)b.rod([s*.45*r,.67*r,z],[0,1.29*r,z],.086*r,.079*r,cloud,M.wood,5);
    }
    const y=h+3.14*r;
    if(steeple){
      m.turn([[y,1.43*r,ink],[y+.21*r,1.39*r,ink],[y+3.47*r,.31*r,slate],
        [y+3.59*r,.41*r,ice],[y+4.24*r,.33*r,ink],[y+4.39*r,.46*r,zinc],
        [y+4.57*r,.421*r,steel],[y+5.33*r,.06*r,ink]],8,M.metal,false,true,TAU/16);
      cross(m,y+5.18*r,1.71*r);
    }else{
      m.turn([[y,.86*r,ink],[y+.47*r,1.19*r,ink],[y+1.02*r,1.31*r,ink],[y+1.61*r,1.13*r,slate],
        [y+2.31*r,.45*r,ink],[y+2.97*r,.08*r,ink]],16,M.metal,true,true);
      orb(m,0,y+3*r,0,.159*r,.187*r,gold,M.metal);
      cross(m,y+3.12*r,1.73*r);
    }
  }

  // Timber chapel with corner domes, an octagonal bell tower and white
  // carved surrounds on the blue weatherboards.
  function chapel(m) {
    const blue=0x4597d2;
    m.box(0,.61,0,20.72,2.52,20.74,0x897566,rubble);
    m.box(0,7.93,0,19.84,12.68,19.8,blue,M.wood);
    m.box(0,14.01,0,20.58,.81,20.63,cloud,M.wood);
    hip(m,0,14.41,0,21.14,21.14,5.7,9.98,ink,M.metal);
    for(let i=0;i<4;i++){
      const side=m.at(0,0,0,i*TAU/4);
      for(let j=0;j<52;j++){
        const y=1.94+j*.221;
        face(side,0,y,9.952,19.77,.028,0x336a9e);
      }
      side.box(0,7.94,10.38,6.53,12.75,2.6,blue,M.wood);
      for(let j=0;j<47;j++)face(side,0,1.94+j*.245,11.704,6.41,.03,0x336a9e);
      side.box(0,14.28,10.57,7.73,.72,3.54,trim,M.wood);
      windowBay(side,0,11.27,11.74,3.88,2.08,cloud,pane);
      for(let j=-2;j<=2;j++)face(side,.73*j,11.39,11.84,.102,2.72,cloud);
      side.tri([-3.6,14.4,11.98],[3.6,14.4,11.98],[0,17.92,11.98],blue,M.wood);
      side.tri([-1.89,14.68,12.05],[1.89,14.68,12.05],[0,16.7,12.05],0x925228,M.wood);
      orb(side,0,15.46,12.13,.53,.637,gold,M.metal,.27,12);
      side.box(0,5.56,11.81,3.74,7.46,.221,trim,M.wood);
      side.box(0,5.51,11.94,2.94,6.91,.132,0x704734,M.wood);
      side.box(0,5.46,12.05,.17,6.82,.137,trim);
      cross(side.at(0,0,12.2),3.12,4.81);
      for(const s of both){
        side.quad([s*4.12,14.01,12.47],[0,18.16,12.47],[0,18.16,4.47],[s*4.12,14.01,4.47],ink,M.metal);
        side.rod([s*4.13,13.89,12.42],[0,18.09,12.42],.219,.229,cloud,M.wood,5);
        for(const x of [3.19,4.67,8.35,9.73]){
          const z=x<4?11.78:10.08;
          side.box(x*s,7.87,z,.547,12.16,.41,cloud,M.wood);
          for(const y of [2.26,12.59,13.01])side.box(x*s,y,z,.848,.297,.63,ice,M.wood);
        }
        const f=side.at(6.56*s,0,10.09);
        windowBay(f,0,7.52,.11,1.89,5.98,trim,ink);
        for(let l=-1;l<=1;l++)face(f,l*.59,7.52,.19,.076,5.98,cloud);
        for(let j=0;j<8;j++)face(f,0,4.76+.74*j,.188,2,.084,cloud);
        for(const d of both){
          f.box(d*1.08,7.51,.18,.231,6.24,.23,cloud);
          f.rod([d*1.28,10.31,.298],[0,12.51,.298],.131,.134,cloud,M.wood,5);
          f.rod([d*2.18,13.74,.243],[0,16.14,.243],.179,.183,cloud,M.wood,5);
        }
      }
      stairs(side.at(0,0,15.47),5.41,1.89,3.38);
      cupola(side.at(6.51,0,6.51),14.66,1.73);
    }
    cupola(m.at(0,0,8.29),16.01,2.34,true);
    cupola(m.at(0,0,-1.62),17.02,2.77);
  }

  function villa(m,q,color) {
    const roof=0x4f5c59;
    m.box(0,.45,0,22.58,1.86,13.11,0x998474,rubble);
    m.box(0,5.94,0,22.02,9.64,12.61,color,M.wood);
    hip(m,0,10.66,0,23.91,14.46,4.47,4.61,roof);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      const end=m.at(0,0,0,s*TAU/4);
      for(let j=0;j<36;j++)face(end,0,1.38+j*.257,11.027,12.58,.042,tint(color,.74));
      for(const x of [-4.04,0,4.04])for(const y of [3.62,8.51])
        windowBay(end,x,y,11.05,2.03,2.73,cloud,pane);
      for(const y of [1.32,6.04,10.64])end.box(0,y,11.079,12.88,.27,.39,trim,M.wood);
      for(const x of [-6.19,6.19])end.box(x,6.06,11.03,.21,9.41,.29,trim,M.wood);
      for(let j=0;j<36;j++)face(f,0,1.38+j*.257,6.333,21.93,.041,tint(color,.74));
      for(let i=-3;i<=3;i++)for(const y of [3.62,8.51])
        windowBay(f,3.06*i,y,6.371,1.93,2.76,trim,pane);
      for(const y of [1.32,6.04,10.83])f.box(0,y,6.97,22.84,.31,2.86,trim,M.wood);
      for(let j=-7;j<=7;j++){
        const x=1.51*j;
        f.box(x,6.05,8.29,.19,9.74,.164,cloud,M.wood);
        for(const y of [5.82,10.63]){
          f.rod([x-.673,y,8.29],[x,y-.69,8.29],.092,.089,trim,M.wood,4);
          f.rod([x+.673,y,8.29],[x,y-.69,8.29],.092,.089,trim,M.wood,4);
        }
        if(j<7){
          f.box(x+.76,7.28,8.27,1.52,.129,.15,trim,M.wood);
          for(const t of [.5,1.02])f.box(x+t,6.61,8.27,.086,1.23,.116,trim,M.wood);
        }
      }
      f.tri([-4.67,10.74,8.51],[4.67,10.74,8.51],[0,15.48,8.51],color,M.wood);
      for(const u of both){
        f.quad([4.94*u,10.42,8.84],[0,15.58,8.84],[0,15.58,.18],[4.94*u,10.42,.18],roof,M.metal);
        f.rod([4.91*u,10.47,8.81],[0,15.61,8.81],.184,.176,trim,M.wood,6);
      }
      windowBay(f,0,12.53,8.59,1.84,2.26,trim,ink);
      stairs(f.at(0,0,11.47),5.24,1.41,3.12);
      blooms(f.at(7.26,1.41,8.799),q,2.04,0xc34029,28);
    }
    gazebo(m.at(15.73,0,-.8,.4),q,3.43);
  }

  function marker(m){
    m.turn([[-1,3.38,steel],[.51,3.37,slate],[.91,2.93,zinc]],12,M.metal,false,true);
    cabin(m.at(0,7.17,0),0xc8d531);
    m.rod([-4.78,7.31,0],[4.83,7.31,0],.212,.212,steel,M.metal,6,true);
  }

  cities.druskininkai=world=>{
    const q=stream(world.seed+1357),m=world.frame(112);
    const church=spot(world,.382,82,.08), villas=[spot(world,.456,76,-.21),
      spot(world,.512,79,.16),spot(world,.576,76,-.13)];
    const park=spot(world,.733,74),arena=spot(world,.202,146,.023);
    const spa=spot(world,.163,83,-.59);
    const reserved=[[church,32],[park,23],[arena,67],[spa,27],...villas.map(v=>[v,21])];
    for(const [f,r]of reserved)world.occupy(f,r,1);
    const block=loc=>{
      const dx=loc.x-m.x,dz=loc.z-m.z;
      const z=dx*m.s+dz*m.c, x=dx*m.c-dz*m.s;
      const ax=(loc.x-arena.x)*arena.c-(loc.z-arena.z)*arena.s;
      const az=(loc.x-arena.x)*arena.s+(loc.z-arena.z)*arena.c;
      return (ax> -59&&ax<6&&az>=21&&az<109)||(Math.abs(x)<138&&Math.abs(z)<18)||
        reserved.some(([f,r])=>Math.hypot(f.x-loc.x,f.z-loc.z)<r);
    };
    lakeside(world,{level,trees:.69,town:.035,evergreen:.71,grass:0x608338,
      rocksAt:.18,skip:(water,here)=>block(here)});
    woodland(world,{count:19,near:133,high:13,trees:15,evergreen:.883,skip:block});
    const first=m.batch.count,moving=world.parts.length;
    ropeway(world,m);
    SeaRace.scenicView?.landmark(world,m.at(0,0,0,Math.PI),first,moving);
    if(world.viewpoint){
      const v=world.viewpoint;
      v.distance=76;
      v.width=59;
      v.height=35.1;
      v.x-=m.c*7;
      v.z+=m.s*7;
    }
    for(const s of both)terminal(m.at(s*97.59,0,0,-s*TAU/4),q,s===1?0x4a9bbb:0x8db542);
    snowArena(arena.at(0,level-.18,0));
    for(let i=0;i<34;i++){
      const f=arena.at(q(-4,74),level-.61,q(19,43));
      spruce(f,q,q(11,28),q(2.42,5.63),pick(q,pines));
    }
    villa(spa.at(0,level,0),q,0xefaf4b);
    const belvedere=spa.at(-9.13,level,3.8);
    belvedere.turn([[0,3.77,slate],[1.61,3.82,trim],[2.12,3.65,0xe3aa44],
      [15.72,3.65,0xf5c76f],[16.32,3.91,cloud]],8,M.wood,false,true,TAU/16);
    for(let i=0;i<8;i++){
      const f=belvedere.at(0,0,0,i*TAU/8);
      for(const y of [4.52,9.57,14.01])windowBay(f,0,y,3.412,2.17,2.99,trim,pane);
      f.box(1.33,9.01,3.42,.16,13.85,.17,cloud,M.wood);
    }
    belvedere.turn([[16.27,4.21,ink],[16.89,4.23,steel],[23.43,.48,steel],
      [23.67,.57,gold],[24.51,.21,slate]],8,M.metal,false,true,TAU/16);
    belvedere.rod([0,24.26,0],[0,26.01,0],.075,.062,slate,M.metal,6);
    chapel(church.at(0,level,0));
    for(let j=0;j<villas.length;j++)
      villa(villas[j].at(0,level,0),q,[0xe7b963,0x6da790,0xbf6d49][j]);
    fountain(world,spot(world,.73,51.58),q);
    for(const s of both){
      const f=park.at(s*10.83,level,0,-s*.43);
      gazebo(f,q,4.49);
      for(let i=0;i<4;i++){
        const h=church.at((-15.9-i*3.71)*s,level,5.3+i*.327);
        if(i%2)spruce(h,q,q(10,17),q(2.16,3.93),pick(q,pines));
        else birch(h,q,11.27);
        const t=park.at(s*(4.93+4.62*i),level,.24+i*.76);
        blooms(t.at(0,0,5.41),q,2.34,i%2?0xead44a:0xdf4883,29);
        if(i%2)light(t.at(0,0,6.19),4.59);
        else seat(t.at(0,0,3.96));
      }
    }
    relief(park.at(.21,level+.48,4.28),"DRUSKININKAI",2.63,cloud,M.paint);
    park.box(0,level-.04,4.28,33.91,.94,1.46,slate,ashlar);
  };
  Object.assign(k.shore,{ropeway,gondola:marker,spaVilla:villa});
})();
