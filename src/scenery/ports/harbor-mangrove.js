(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, mix, forms:{ orb, ring } } = k;
  const { atlas, both, ashlar, turf, tile, stucco, face, ledge, arch, windowBay, hip,
    crown, sprays, adult, pick, relief, moor, reeds, seat } = k.shore;
  const { sin, cos, PI } = Math;
  const ivory = 0xffefd0, limestone = 0xe7d2a9, iron = 0x263645, brass = 0xefaf48;
  const blue = 0x13456a, sea = 0x178886, rust = 0xc54328, wood = 0x835134, bark = 0x593521;
  const cable = (m,a,b,r=.04,c=iron,mat=M.metal) => m.rod(a,b,r,r,c,mat,4);
  const post = (m,x,z,y,h,r,c=wood,mat=M.wood) => m.rod([x,y,z],[x,h,z],r,r,c,mat,6,true);

  // The waterfront of the mairie. The lower courses follow the waterline
  // even where the stepped apron cuts back past the trees.
  function esplanade(m,world) {
    const corners = [[18.5,-7],[18.5,6],[12.5,12.7],[-12.5,12.7],[-18.5,6],
      [-18.5,-7],[-12,-13.7],[12,-13.7]];
    const slab = (s,y,c) => corners.map(([x,z])=>[x*s,y,z*s,c]);
    const edge = slab(1,2.1,0xd4bea0);
    m.skin([slab(.99,-4,0x443d35),slab(.99,.48,0x555140),slab(.98,.77,0x917563),
      slab(.98,1.76,0xb1987e),slab(1,1.87,limestone),edge],ashlar,false);
    m.cap(edge,[0,2.1,0,limestone],ashlar);
    world.circle(m,12.3);
    for(const s of both) {
      world.circle(m.at(s*10.47,0,0),7.8);
      for(const z of [-8,7.4])world.circle(m.at(s*10.2,0,z),4.8);
      for(const x of [3.1,7.8,11.9]){
        const f=m.at(s*x,2.1,12.1);
        f.box(0,-1.31,.47,.54,2.09,.32,0x554435,M.wood);
        f.turn([[0,.32,iron],[.16,.33,iron],[.2,.18,iron],[.53,.21,iron],[.62,.31,0xb68642]],8,M.metal);
      }
    }
    m.ladder(.64,12.84,-.86,2.1,iron);
    for(let i=0;i<20;i++)m.box(i*1.25-11.875,1.97,12.66,1.215,.24,.21,i%4?limestone:ivory,ashlar);
    return m.at(0,2.1,0);
  }

  function cypress(m,q,h) {
    const w=h*q(.074,.115),leaf=pick(q,[0x315738,0x2d553f,0x427046,0x496138]);
    const bend=q(-.42,.42);
    m.rod([0,-.17,0],[bend,.71*h,0],.024*h,.012*h,wood,M.wood);
    const section = (v,r,light)=>Array.from({length:8},(_,i)=>{
      const a=i*TAU/8, radius=r*w*q(.8,1.13);
      return [cos(a)*radius+bend*v,(v+q(-.02,.02))*h,sin(a)*radius,tint(leaf,q(.86,1.13)*light)];
    });
    m.skin([section(.11,.18,.53),section(.21,.89,.76),section(.48,1,.95),section(.78,.69,1.12),
      section(.94,.33,1.24),section(1,.048,1.36)],50);
    for(let i=0;i<25;i++) {
      const t=q(.18,.95),a=i*2.39,b=w*(1-.79*t*t);
      k.bough(m,b*sin(a)+t*bend,t*h,b*cos(a),b*.53,h*q(.049,.116),a,tint(leaf,.77+t*.51),50);
    }
    sprays(m,bend*.58,h*.55,0,w,h*.43,leaf,17);
  }

  function roses(m,q,w) {
    m.box(0,.29,0,w,.6,1.32,0xb1714e,stucco);
    m.box(0,.58,0,w+.09,.15,1.41,limestone,ashlar);
    const n=Math.ceil(w/1.26);
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),h=q(.43,.88),r=w*.64/n;
      crown(m,q,x,.61+h*.57,0,r,h,0x628137,5);
      const color=pick(q,[0xe14c76,0xec7698,0xf62973,0xde4260]);
      for(let j=0;j<7;j++){
        const a=j*2.4,f=q(.24,.91),y=.61+h*(.56+Math.sqrt(1-f*f));
        const flower=m.at(x+r*sin(a)*f,y,r*cos(a)*f+.077,q(0,TAU));
        flower.turn([[-.131,.072,tint(color,.53)],[.044,.195,color],[.136,.129,mix(color,ivory,.49)]],4,M.leaf);
      }
    }
  }

  function lamp(m,h) {
    const c=0x284243;
    m.turn([[-.18,.27,c],[.18,.24,c],[.72,.16,c],[.91,.094,c],[h-.45,.063,c],
      [h-.32,.17,c],[h-.23,.22,c]],7,M.metal);
    m.turn([[h-.23,.21,0xffbb60],[h+.37,.32,0xffe6a1]],6,M.light);
    m.turn([[h+.36,.39,c],[h+.62,.106,c],[h+.77,.041,brass]],6,M.metal);
    for(let i=0;i<6;i++)cable(m,[.21*cos(i*TAU/6),h-.23,.21*sin(i*TAU/6)],
      [.32*cos(i*TAU/6),h+.37,.32*sin(i*TAU/6)],.026,c);
  }

  function balustrade(m,w,n) {
    for(const y of [.113,.97])m.box(0,y,0,w+.13,.184,.33,ivory,ashlar);
    for(let i=0;i<=n;i++) {
      const x=(i/n-.5)*w;
      if(i%5===0||i===n)m.box(x,.51,0,.33,.92,.35,limestone,ashlar);
      else m.at(x,0,0).turn([[.16,.105,limestone],[.36,.135,ivory],[.61,.062,limestone],
        [.91,.102,ivory]],5,ashlar,true,false);
    }
  }

  // An enamel chapter ring and gold ticks sit proud of the four tower
  // faces. The second hands share one timebase, including in replays.
  function dial(m,world) {
    const rim=0x935a2a;
    const disk=(z,r,col,mat=M.metal)=>m.rod([0,0,z-.15],[0,0,z],r,r,col,mat,32,true);
    disk(.136,2.91,rim);
    disk(.257,2.78,brass);
    disk(.324,2.55,0x143555,M.paint);
    disk(.351,1.93,ivory,M.paint);
    const point=(t,r,z,u=0)=>[sin(t)*r+cos(t)*u,cos(t)*r-sin(t)*u,z];
    for(let i=0;i<60;i++){
      const t=i*TAU/60, major=i%5===0,w=major?.088:.026,r=major?2.009:2.33;
      m.quad(point(t,r,.344,-w),point(t,r,.344,w),point(t,2.46,.344,w),point(t,2.46,.344,-w),
        major?0xffdc83:limestone,M.paint);
    }
    for(const [a,r,w,z] of [[-1.024,1.32,.19,.413],[1.047,1.81,.128,.496]]){
      const shape=[point(a,-.42,z),point(a,r*.68,z,-w),point(a,r,z),point(a,r*.68,z,w)];
      for(let i=0;i<4;i++)m.tri(shape[i],shape[(i+1)%4],[0,0,z+.065],iron,M.paint);
    }
    const s=world.move(m.at(0,0,.61),t=>[0,0,0,0,0,-TAU*(t/60+.43)]);
    s.box(0,.66,0,.082,2.85,.068,0xc43221,M.paint);
    s.rod([0,0,-.29],[0,0,.09],.194,.153,brass,M.metal,10,true);
  }

  function cupola(m,world) {
    const patina=0x40877b, bronze=0xad723c;
    for(const x of both)for(const z of both){
      const f=m.at(x*2.52,0,z*2.52);
      f.box(0,.29,0,.98,.58,.98,limestone,ashlar);
      f.turn([[.51,.49,limestone],[.91,.37,ivory],[3.77,.302,ivory],[4.13,.53,limestone]],8,ashlar);
      f.box(0,4.27,0,1.03,.32,1.03,ivory,ashlar);
      f.turn([[4.62,.313,bronze],[5.16,.26,brass],[5.54,.047,brass]],8,M.metal);
    }
    m.box(0,3.98,0,5.48,.36,.51,bark,M.wood);
    const bell=world.move(m.at(0,3.76,0),t=>[0,0,0,0,.45*sin(2.23*t),0]);
    bell.turn([[-2.52,1.22,0x754529],[-2.39,1.28,brass],[-2.22,1.08,bronze],
      [-1.77,.83,bronze],[-.83,.677,brass],[-.47,.52,bronze],[-.27,.184,bronze],[.18,.153,bronze]],16,M.metal);
    orb(bell,0,-2.62,0,.24,.28,iron,M.metal,1,7);
    m.box(0,4.48,0,6.65,.33,6.65,limestone,ashlar);
    const roof=[[4.59,3.27],[4.88,3.1],[5.14,2.82],[6.36,2.49],[7.27,1.88],[7.9,.87],[8.46,.58]];
    m.turn(roof.map(([h,r])=>[h,r,patina]),16,M.metal);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      const at=([y,r])=>[r*cos(a),y,r*sin(a)];
      for(let j=1;j<roof.length;j++)cable(m,at(roof[j-1]),at(roof[j]),.074,0x286357);
    }
    m.turn([[8.41,.648,bronze],[8.6,.65,brass],[8.78,.347,brass],[9.67,.074,brass]],10,M.metal);
    orb(m,0,9.87,0,.32,.38,brass,M.metal);
    post(m,0,0,9.9,11.84,.06);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=i*4+j,c=[0x1742a0,0xfff8ee,0xe53a3a][i];
      const p=(u,v)=>[u*.216,11.76-1.46*v-.017*u,.23*sin(.887*u+.41*v)];
      m.quad(p(x,1),p(x+1,1),p(x+1,0),p(x,0),c,M.flag);
    }
  }

  function belfry(m,world) {
    const plaster=0xe99165;
    m.box(0,11.91,0,7.82,23.82,7.82,plaster,stucco);
    for(const [y,h,r,c] of [[.42,.84,.34,limestone],[5.15,.42,.26,ivory],[11.91,.28,.18,limestone],
      [15.28,.56,.27,limestone],[15.74,.22,.46,ivory],[22.73,.26,.23,limestone],
      [23.07,.42,.41,ivory],[23.53,.53,.26,limestone],[23.94,.26,.54,ivory]])
      m.box(0,y,0,7.82+2*r,h,7.82+2*r,c,ashlar);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*TAU/4).at(0,0,3.914);
      dial(f.at(0,19.21,0),world);
      for(const s of both){
        f.box(3.43*s,19.13,.113,.62,6.77,.33,limestone,ashlar);
        f.box(3.43*s,22.17,.23,.89,.41,.53,ivory,ashlar);
        for(let j=0;j<4;j++)f.box(s*3.455,16.31+j*.54,.326,.77,.431,.11,ivory,ashlar);
      }
      if(i===1||i===3){
        const x=i===1?-2.41:2.41;
        for(const y of [2.83,7.23,11.67]){
          windowBay(f,x,y,.032,1.12,2.06,ivory,blue);
          ledge(f,x,y+1.24,0,1.76,.25,.23,limestone,ashlar);
        }
      }
      if(i>0)continue;
      for(const s of both){
        f.box(s*3.41,7.94,.086,.78,15.14,.28,limestone,ashlar);
        const column=f.at(2.81*s,0,1.82);
        column.box(0,.47,0,1.07,.96,1.02,limestone,ashlar);
        column.turn([[.89,.525,limestone],[1.18,.432,ivory],[4.19,.33,ivory],[4.62,.55,limestone]],10,ashlar);
        column.box(0,4.72,0,1.11,.32,1.04,ivory,ashlar);
        f.box(s*2.89,8.48,.207,.43,6.68,.46,ivory,ashlar);
        f.box(s*2.89,11.67,.32,.78,.46,.74,ivory,ashlar);
      }
      arch(f,0,.09,.028,3.36,4.16,limestone,0x553321,.23,.267);
      for(let j=-4;j<=4;j++)face(f,j*.334,1.403,.073,.293,2.46,j%2?wood:0x73432a,M.wood);
      face(f,0,1.46,.103,.08,2.73,brass,M.metal);
      for(const s of both)orb(f,s*.21,1.41,.156,.086,.086,brass,M.metal,1,5);
      f.box(0,5.02,1.17,7.46,.4,2.77,ivory,ashlar);
      balustrade(f.at(0,5.21,2.34),6.55,15);
      for(const s of both)balustrade(f.at(s*3.26,5.21,1.23,s*PI/2),2.13,5);
      arch(f,0,5.23,.019,3.49,5.2,ivory,0x254655,.3,.31);
      for(let j=-1;j<=1;j++)face(f,1.06*j,7.37,.078,.099,4.13,ivory);
      for(let j=0;j<3;j++)face(f,0,6.46+1.04*j,.079,3.15,.083,ivory);
      ledge(f,0,11.36,0,5.34,.99,.24,blue,M.paint);
      relief(f.at(.08,11.027,.262),"MAIRIE",.66,ivory,M.paint,1.13);
      f.tri([-3.61,12.04,.132],[3.61,12.04,.132],[0,14.73,.132],0xe8c5a4,stucco);
      for(const s of both)f.rod([s*3.72,12,.21],[0,14.77,.21],.21,.21,ivory,ashlar,5);
      f.rod([0,13.07,.12],[0,13.07,.42],.709,.673,brass,M.metal,16,true);
      k.forms.ray(f,0,13.07,.431,.31,.527,blue,M.paint);
    }
    cupola(m.at(0,24.07,0),world);
  }

  function shutters(m,x,y,h,c) {
    for(const s of both){
      const f=m.at(x+s*.94,y,.047,.18*s);
      f.box(0,0,0,.49,h,.12,c,M.wood);
      for(let j=1;j<=7;j++)face(f,0,h*(j/8-.5),.084,.39,.066,tint(c,.67),M.wood);
    }
  }

  function civicHall(m,q,world) {
    const plaza=esplanade(m,world),f=plaza.at(0,0,-2.61),cream=0xffd9a3;
    f.box(0,6,0,26.8,12,10.4,cream,stucco);
    for(const [h,w,d,y,c] of [[1.14,27.14,10.75,.576,limestone],[.21,27.13,10.84,4.46,ivory],
      [.33,27.26,10.89,8.94,limestone],[.22,27,10.64,11.4,limestone],[.4,27.7,11.31,11.91,ivory]])
      f.box(0,y,0,w,h,d,c,ashlar);
    hip(f,0,12.11,0,28.01,11.64,3.8,3.05,rust);
    cable(f,[-11.01,15.92,0],[11.01,15.92,0],.158,0x96422d,tile);
    for(const s of both){
      const x=s*10.48;
      f.box(x,15.67,-1.62,1.04,2.77,1.19,cream,stucco);
      f.box(x,17.14,-1.62,1.28,.22,1.33,ivory,ashlar);
      for(const dx of both)post(f,x+.234*dx,-1.62,17.16,17.63,.179,rust,tile);
    }
    for(let i=0;i<4;i++){
      const side=i%2,n=side?3:9,z=side?13.42:5.22;
      const wall=f.at(0,0,0,i*PI/2).at(0,0,z);
      for(let j=0;j<n;j++){
        const x=3.012*(j-(n-1)/2);
        if(!i && Math.abs(x)<4)continue;
        const window=tint(0x254557,q(.84,1.36));
        if(i!==2){
          arch(wall,x,.48,.015,2.016,3.54,limestone,window,.197,.16,8);
          face(wall,x,1.93,.041,.092,2.89,ivory);
          face(wall,x,2.89,.046,1.87,.12,limestone);
          ledge(wall,x,4.07,0,.34,.399,.251,ivory);
          windowBay(wall,x,6.6,.01,1.47,2.96,ivory,window);
          shutters(wall,x,6.6,2.97,i===1?0x296870:0x317980);
          ledge(wall,x,4.99,0,2.51,.19,.717,limestone);
          wall.box(x,6.07,.65,2.36,.097,.097,iron,M.metal);
          for(let l=-4;l<=4;l++)cable(wall,[x+l*.278,5,.65],[x+l*.278,6.05,.65],.033);
          for(const s of both)cable(wall,[x+s*1.135,6.07,0],[x+s*1.135,6.07,.65],.058);
        }else for(const y of [2.41,6.65])windowBay(wall,x,y,.027,1.55,2.74,ivory,window,false);
        windowBay(wall,x,10.26,.013,1.29,1.43,ivory,window,i!==2);
      }
    }
    belfry(plaza.at(0,0,1.28),world);
    for(const s of both){
      for(const [x,z,h] of [[15.63,-6.49,14.7],[16.19,-1.28,11.21],[14.79,4.43,9.52]]){
        cypress(plaza.at(x*s,0,z),q,h+q(-1,1));
      }
      roses(plaza.at(8.99*s,0,6.09),q,7.17);
      roses(plaza.at(14.55*s,0,7.74,.77*s),q,3.83);
      seat(plaza.at(10.27*s,0,7.47));
      lamp(plaza.at(4.44*s,0,9.04),3.49);
      lamp(plaza.at(12.05*s,0,10.56),3.16);
      for(let i=0;i<13;i++)plaza.box((2.19+i*.32)*s,.032,8.73,.266,.055,6.36,0xb9987e,ashlar);
      for(const x of [7.47,11.49]){
        const planter=plaza.at(s*x,0,9.96);
        planter.turn([[0,.39,rust],[.68,.56,0xcc7443],[.731,.62,0x964f37],[.85,.61,limestone]],8,stucco);
        fronds(planter.at(0,.82,0),q,1.147,9);
      }
      adult(plaza.at(s*5.61,0,8.74,s*.81),1.77,s>0?rust:sea,iron,s);
      adult(plaza.at(s*6.44,0,9.07,-s*1.31),1.59,ivory,blue);
    }
    // A harbour launch lies alongside the lower ladder.
    const launch=world.move(m.at(-4.37,0,15.48,1.52),t=>[.078*sin(t*.71),0,.29*cos(.47*t),.021*cos(t*.37)],
      {length:8.5,beam:2.79,draft:.54});
    riverboat(launch,blue,true);
  }

  function awning(m,w,d,color) {
    const n=Math.ceil(w/.412);
    for(let i=0;i<n;i++){
      const c=i%2?ivory:color,a=w*(i/n-.5),b=a+w/n;
      m.quad([a,-.66,d],[b,-.66,d],[b,0,0],[a,0,0],c,M.fabric);
      face(m,(a+b)*.5,-.773,d,w/n,.228,c,M.fabric);
      m.tri([a,-.884,d],[b,-.884,d],[(a+b)/2,-1.01,d],c,M.fabric);
    }
    for(const s of both)cable(m,[s*w*.49,-.66,d],[s*w*.49,-1.63,0],.046);
  }

  function villa(m,q) {
    m.box(0,4.94,0,12.3,9.88,7,0xf5ae72,stucco);
    for(const h of [.28,3.54,6.67,9.81])m.box(0,h,0,12.61,.3,7.5,ivory,ashlar);
    hip(m,0,9.96,0,13,7.81,2.7,2.85,0xc74e24);
    for(let i=0;i<4;i++){
      const w=m.at(0,0,0,i*PI/2).at(0,0,i%2?6.18:3.54);
      for(let j=-1;j<=1;j++){
        if(i%2&&j===0)continue;
        const x=(i%2?.212:.285)*(i%2?7:12.3)*j;
        for(let l=0;l<3;l++) {
          const y=1.86+l*3.13;
          if(!i&&!l){
            arch(w,x,.023,.013,2.11,2.8,ivory,blue);
            awning(w.at(x,3.21,0),3.05,1.65,sea);
          }else{
            windowBay(w,x,y,.012,1.23,1.88,ivory,tint(blue,q(.57,.98)),!i);
            if(!i)shutters(w,x,y,1.85,0x1767a9);
          }
        }
      }
    }
    // Café tables along the sunny side of the villa.
    for(const s of both){
      const f=m.at(3.14*s,0,7.55);
      post(f,0,0,0,3.073,.056,wood);
      post(f,0,0,.82,.914,.786,ivory,M.paint);
      for(let i=0;i<12;i++){
        const p=t=>[1.952*sin(t*TAU/12),2.29,1.952*cos(t*TAU/12)];
        const a=p(i),b=p(i+1),c=i%2?ivory:0x0d7388;
        f.tri(a,b,[0,3.06,0],c,M.fabric);
        f.quad(a,b,[b[0],2.08,b[2]],[a[0],2.08,a[2]],c,M.fabric);
      }
      for(let j=0;j<3;j++){
        const chair=f.at(0,0,0,j*TAU/3+.51).at(0,0,1.149);
        chair.box(0,.49,0,.63,.089,.568,wood,M.wood);
        chair.box(0,.948,.217,.63,.387,.08,sea,M.wood);
        for(const x of both){
          cable(chair,[x*.25,0,-.183],[x*.25,.49,-.19]);
          cable(chair,[x*.25,0,.184],[x*.25,1.12,.229]);
        }
      }
    }
  }

  function market(m,q) {
    const plinth=m.at(0,0,-1);
    hip(plinth,0,5.11,0,16.9,8.76,3.63,2.72,0xb0442b);
    plinth.box(0,4.96,0,16.53,.39,8.22,ivory,ashlar);
    for(const s of both){
      for(let i=-2;i<=2;i++){
        const a=plinth.at(i*3.78,0,s*3.75);
        a.turn([[0,.43,limestone],[.51,.36,limestone],[1,.24,ivory],[4.33,.217,ivory],[4.79,.416,limestone]],7,ashlar);
      }
      for(let i=0;i<4;i++)awning(plinth.at((i-1.5)*3.78,4.07,s*3.75,s<0?PI:0),3.31,1.66,i<2?rust:0xd98615);
    }
    for(let j=0;j<4;j++){
      const f=m.at((j-1.5)*3.67,0,2.34);
      f.box(0,.54,0,3.19,1.08,1.4,wood,M.wood);
      for(let l=0;l<3;l++)face(f,0,.194+l*.357,.713,3.15,.048,0x50342b);
      for(let i=-1;i<=1;i++){
        const c=pick(q,[0x97be43,0xc93521,0xffbc30,0xff8041]);
        f.box(i,1.144,0,.96,.29,1.33,0xc78e49,M.wood);
        for(let r=0;r<4;r++)f.at(i+(r%2-.5)*.381,1.36,r<2?.272:-.236).turn(
          [[-.139,.21,c],[.063,.245,c],[.222,.084,tint(c,1.2)]],4,M.paint);
      }
      adult(f.at(0,0,-1.26),1.71,j%2?sea:ivory);
    }
  }

  function beacon(m,world) {
    m.turn([[-.24,3.63,0x8c7261],[.49,3.59,limestone],[.73,2.86,ivory],[10.78,2.13,ivory],
      [11.11,2.74,limestone],[11.52,2.73,ivory]],16,ashlar);
    m.turn([[7.01,2.44,rust],[10.68,2.17,rust]],16,M.paint);
    arch(m,0,.01,2.891,1.61,3.16,limestone,blue,.12,.17,7);
    for(let i=0;i<16;i++){
      const f=m.at(0,0,0,i*TAU/16);
      post(f,0,2.58,11.5,12.61,.046,iron,M.metal);
      cable(f,[0,12.56,2.58],[2.58*sin(TAU/16),12.56,2.58*cos(TAU/16)],.073);
      if(i%2===0)post(f,0,1.37,11.5,14.5,.111,blue,M.metal);
      if(i%4===0)windowBay(f,0,5.07,2.59,.78,1.49,ivory,iron);
    }
    const optics=world.move(m.at(0,13.04,0),t=>[0,0,0,t*1.23]);
    optics.rod([0,0,-.8],[0,0,.74],.21,1,brass,M.metal,10,true);
    optics.rod([0,0,.69],[0,0,.97],.93,.77,0xffd967,M.light,14,true);
    m.turn([[14.41,1.78,blue],[14.57,1.79,blue],[15.59,.33,sea],[16.42,.09,brass]],12,M.metal);
  }

  // Open stone arcade. Paired soffits and a full-depth intrados let the
  // trees and the sea beyond show between the piers from either direction.
  function belvedere(m,q) {
    for(const z of both)for(let j=-2;j<=2;j++){
      const f=m.at(j*4.18,0,z*2.15);
      f.box(0,.61,0,1.09,1.27,1.26,limestone,ashlar);
      f.turn([[1.18,.52,limestone],[1.51,.38,ivory],[4.43,.327,ivory],[4.87,.56,limestone]],7,ashlar);
      f.box(0,5.03,0,1.1,.36,1.24,ivory,ashlar);
      if(j===2)continue;
      const p=(i,t,r=1.606)=>[2.09+r*cos(i*PI/12),5.18+r*sin(i*PI/12),t*.518];
      for(let i=0;i<12;i++){
        f.quad(p(i,1),p(i,-1),p(i+1,-1),p(i+1,1),tint(limestone,.73),ashlar);
        for(const s of both){
          const a=p(i,s),b=p(i+1,s);
          f.quad(a,b,[b[0],7.28,b[2]],[a[0],7.28,a[2]],i%2?ivory:limestone,ashlar);
        }
      }
    }
    m.box(0,7.53,0,18.3,.51,5.92,ivory,ashlar);
    balustrade(m.at(0,7.78,2.69),17.66,25);
    const railing=(a,w,n)=>{
      for(let j=0;j<=n;j++)cable(a,[w*(j/n-.5),0,0],[w*(j/n-.5),1,0],.06);
      a.box(0,1,0,w,.141,.182,ivory,ashlar);
      a.box(0,.51,0,w,.058,.081,iron,M.metal);
    };
    railing(m.at(-1.83,7.78,-2.69),13.97,16);
    for(const s of both)railing(m.at(s*8.83,7.78,0,PI/2),5.41,7);
    // A diagonal stair behind the arches reaches a return landing.
    const tail=m.at(0,0,-5.61);
    tail.box(6.96,7.51,.919,3.77,.54,3.58,limestone,ashlar);
    for(const x of [5.82,8.27])tail.box(x,3.63,-.223,.77,7.32,.81,limestone,ashlar);
    const n=42;
    for(let j=0;j<n;j++){
      const h=7.78*(j+1)/n,x=-8.726+13.81*(j+.5)/n;
      tail.box(x,h-.202,0,13.81/n,.404,1.82,j%2?limestone:ivory,ashlar);
    }
    for(const s of both){
      const p=(u,y)=>[-8.73+13.81*u,7.78*u+y,s*.813];
      for(let j=0;j<9;j++)cable(tail,p(j/9,-.122),p(j/9,1.11),.056);
      cable(tail,p(0,1.118),p(1,1.118),.081,wood,M.wood);
      cable(tail,p(0,-.27),p(1,-.27),.184,limestone,ashlar);
      for(const u of [.381,.727])
        post(tail,-8.73+13.81*u,s*.677,0,7.78*u-.32,.192,limestone,ashlar);
    }
    railing(tail.at(6.96,7.78,-.808),3.77,5);
    railing(tail.at(8.83,7.78,.973,PI/2),3.54,5);
    for(let j=-1;j<=1;j++)adult(m.at(j*2.6,7.79,q(-1.9,1.9),j),1.76,j===0?rust:blue);
  }

  function riviera(m,q,i,world) {
    const park=i===2||i===3;
    const f=atlas.pad(m,q,world,{r:14.81,h:park?1.84:1.55,ratio:i===4?.65:.91,
      kind:park?"rock":"quay",top:park?0x839043:0xd5b894});
    if(i===0)villa(f.at(0,0,-2,.14),q);
    if(i===1)market(f,q);
    if(i===2)beacon(f.at(-2.41,0,-.95,.36),world);
    if(i===3)belvedere(f.at(0,0,-1.51,-.14),q);
    if(i===4){
      const shed=f.at(-3.37,0,-.94);
      shed.box(0,2.03,0,8.7,4.17,5.91,0xeeae64,stucco);
      hip(shed,0,4.09,0,9.31,6.43,2.49,.18,0xc5522d);
      for(const x of both){
        arch(shed,x*2,0,2.99,2.75,3.66,ivory,blue);
        for(let j=-3;j<=3;j++)face(shed,x*2+j*.337,1.28,3.024,.28,2.39,sea,M.wood);
      }
      lamp(f.at(5,0,.21),3.92);
      moor(world,m.at(1.34,0,11.51,1.49),q,0xe54432,blue);
    }
    for(const s of both){
      const x=i===4?9.65:10.18,z=i===2?s*3:-.93;
      cypress(f.at(s*x,0,z),q,q(7,12.6));
      if(i===2||i===0)cypress(f.at(s*(x-1.59),0,z-2.67),q,q(9.7,14.6));
      const roseZ=[4.42,6.39,3.14,6.57,4.67][i];
      if(i!==3)roses(f.at(s*(i===0?8.21:6.55),0,roseZ,s*(i===2?.91:.46)),q,i===0?3.46:i===1?2.36:4.31);
      else{
        const shrub=f.at(s*6.79,0,roseZ);
        crown(shrub,q,0,.72,0,1.72,.87,0x597c32,7);
        sprays(shrub,0,.94,0,1.48,.65,0xee6590,21);
      }
      if(i!==4)adult(f.at(s*(i===0?1.13:2.32),0,q(5.36,7.26),s),1.73,s===1?ivory:sea,iron,s);
      if(i===0||i===1){
        lamp(f.at(s*9.39,0,6.68),3.69);
        const edge=f.at(0,0,0,s*.468).at(0,0,12.41);
        edge.box(0,-.64,0,.531,1.32,.417,bark,M.wood);
        post(edge,0,0,0,.507,.178,iron,M.metal);
      }
      if(i===2){
        const bay=f.at(s*5.41,0,7.02,s*.534);
        seat(bay);
        lamp(bay.at(1.63*s,0,.031),3.94);
      }
    }
  }

  // Curved arms are forged from a sequence of tapered, elliptical sections.
  // The gilt gate crest carries a fouled rope. Its shorter iron counterpart
  // has a broad timber stock and faceted, rusted palms at the waterline.
  function anchor(m,crest) {
    const body=crest?0x11548b:0x344653,metal=crest?brass:0xcc7b38;
    const eye=crest?8.2:7.18,y=crest?5.83:5.11;
    m.turn([[.09,.301,body],[.43,.611,body],[1.84,.53,body],[y,.413,body],[eye-.75,.328,body]],8,M.metal);
    for(const dy of [-.49,.47])post(m,0,0,y+dy-.117,y+dy+.117,.56,metal,M.metal);
    if(crest){
      m.rod([-3.12,y,0],[3.12,y,0],.313,.313,metal,M.metal,8);
      for(const s of both)orb(m,s*3.1,y,0,.411,.421,metal,M.metal,1,7);
    }else{
      m.box(0,y,0,6.83,.77,1.04,0xa9642e,M.wood);
      for(const x of [-2.97,-.89,.89,2.97])m.box(x,y,0,.224,.861,1.121,body,M.metal);
    }
    ring(m,0,eye,0,1.104,.314,metal,M.metal,0,TAU,18);
    for(const s of both){
      const arc=Array.from({length:10},(_,i)=>{
        const t=i*.143,r=.58-i*.019;
        return Array.from({length:8},(_,j)=>{
          const a=j*TAU/8,d=r*cos(a);
          return [s*sin(t)*(3.76+d),.69+3.46*(1-cos(t))-d*cos(t),sin(a)*r,body];
        });
      });
      m.skin(arc,M.metal);
      const points=[[2.116,3.012],[4.15,crest?5.33:4.78],[4.78,2.46],[3.64,1.989]];
      const p=i=>[s*points[i][0],points[i][1],0];
      for(const t of both)for(let i=0;i<4;i++)
        m.tri(p(i),p((i+1)%4),[s*3.49,3.14,.67*t],tint(metal,.72+.112*i),M.metal);
    }
    if(!crest)return;
    const rope=t=>[.788*cos(t*TAU*1.72),6.79-t*5.65,.789*sin(t*TAU*1.72)];
    for(let i=0;i<28;i++)m.rod(rope(i/28),rope((i+1)/28),.164,.164,ivory,M.fabric,6);
    m.rod(rope(0),[0,7.22,0],.164,.164,ivory,M.fabric,6);
    m.rod(rope(1),[.618,.734,0],.164,.164,ivory,M.fabric,6);
    for(const s of both)orb(m,0,y,s*.512,.561,.564,body,M.metal,.304,8);
  }

  // Stations, flare, a rubbing strake, and a continuous return to the
  // cockpit sole. The river canoe and harbour launch share the same keel.
  function riverboat(m,color,canopy) {
    const stations=[[-4,.81,.61],[-3,1.09,.577],[-1.42,1.29,.57],
      [.81,1.28,.61],[2.67,.831,.78],[3.91,.261,1.01],[4.34,.043,1.24]];
    const hull=stations.map(([z,w,y])=>[[0,-.52,z,iron],[-w*.78,-.236,z,iron],
      [-w,y-.17,z,color],[-w,y,z,ivory],[-w*.9,y+.076,z,ivory],[-w*.68,.138,z,wood],
      [w*.68,.138,z,wood],[w*.9,y+.076,z,ivory],[w,y,z,ivory],[w,y-.17,z,color],[w*.78,-.236,z,iron]]);
    m.skin(hull,M.paint,false);
    for(const end of [0,6]){
      const row=hull[end];
      m.cap(row,[0,.134,stations[end][0],color],M.wood,!end);
    }
    for(const s of both)for(let i=1;i<stations.length;i++){
      const p=([z,w,y])=>[s*w,y-.168,z];
      cable(m,p(stations[i-1]),p(stations[i]),.061,0xffcf53,M.paint);
    }
    for(const z of [-2.6,-.84,.59,1.91])m.box(0,.5,z,1.728,.123,.36,wood,M.wood);
    m.box(0,.44,-4.095,.59,.63,.52,iron,M.metal);
    m.box(0,.62,-4.095,.6,.126,.53,rust,M.paint);
    if(canopy){
      for(const s of both)for(const z of [-2.78,1.77])post(m,s*.91,z,.383,2.54,.063,ivory,M.metal);
      for(let j=0;j<12;j++){
        const a=i=>[(i/12-.5)*2.49,2.49+sin(i*PI/12)*.357];
        const [x,y]=a(j),[u,v]=a(j+1);
        m.quad([x,y,1.944],[u,v,1.944],[u,v,-3.01],[x,y,-3.01],j%4===0?color:ivory,M.fabric);
      }
    }
    if(canopy){
      post(m,0,1.71,2.52,3.37,.041,iron,M.metal);
      k.pennant(m.at(0,3.02,1.71,-1.2),rust,.403);
    }else{
      m.rod([-.531,1.268,-1.61],[-1.56,-.1,-.28],.059,.063,wood,M.wood,6,true);
      m.rod([-1.26,.28,-.664],[-1.64,-.198,-.181],.103,.126,0xffcb71,M.wood,6,true);
      for(const z of [.99,1.38])m.at(.177,0,z).turn([[.12,.279,bark],[.62,.327,0xd18c45],
        [.713,.281,brass]],9,M.wood);
    }
    adult(m.at(-.46,.154,-1.62,.24),1.69,0xf5ab33,blue);
    m.box(.437,.439,-1.66,.714,.54,1.014,0xb57738,M.wood);
    m.box(.437,.76,-1.66,.769,.109,1.031,sea,M.wood);
  }

  atlas.add("harbor", {
    main:civicHall, shore:riviera, view:{distance:72,x:0},
    barrier:m=>anchor(m,false), emblem:m=>anchor(m,true)
  });

  // Red mangrove. A dark tideline divides the buried feet and sediment
  // from arching prop roots. Each branch has an offset crown, aerial roots,
  // and a second fork lower down the trunk.
  function rootFan(m,q,r,n) {
    for(let i=0;i<n;i++){
      const a=i*TAU/n+q(-.18,.18),f=m.at(0,0,0,a);
      const h=q(.72,1.3)*r,w=q(.72,1.21)*r,d=r*q(.06,.099),c=pick(q,[bark,0x71412a,0x896046]);
      f.turn([[-1.42,d*.64,0x383626,0,w*1.12],[.36,d*.49,0x4b3b26,-.036*w,w],
        [h*.52,d*.76,c,.011*w,.89*w],[h*.76,d*.86,c,.074*w,.592*w],
        [h*.82,d*.93,c,.047*w,.33*w],[h,d*1.21,c,0,0]],5,M.wood,true,false);
      for(const s of i%3===0?both:[i%2?1:-1]){
        const x=s*w*q(.163,.472);
        f.rod([x,-.73,w*.723],[x*.69,h*.429,w*.698],d*.42,d*.395,c,M.wood,4);
        f.rod([x*.69,h*.429,w*.698],[.071*w,h*.759,w*.587],d*.4,d*.69,c,M.wood,4);
      }
    }
  }

  function liana(m,q,h) {
    const n=7,lean=q(-.62,.62);
    const p=t=>[t*lean+.151*sin(8*t),-t*h,.115*sin(11*t)];
    for(let j=0;j<n;j++){
      const a=p(j/n),b=p((j+1)/n),s=j%2?1:-1;
      cable(m,a,b,.043,0x65623a,M.wood);
      if(j%3!==1)k.bough(m,a[0]+s*.094,a[1]-.17,a[2],.18,.311,j*.89,0x759533,M.leaf);
    }
  }

  function mangrove(m,q,world,h,r,detail=false) {
    const d=Math.min(3.55,.68*r),b=h*.036,tilt=q(-1.08,1.08);
    world.circle(m,d*.83);
    rootFan(m,q,d,detail?9:6);
    m.turn([[-1.79,b*1.17,0x453123],[.42,b*1.21,0x645036],[.24*h,b*1.08,0x75472b],
      [.338*h,b*.86,wood,tilt*.247,.319],[.43*h,b*.88,bark,tilt],
      [.62*h,b*.67,wood,tilt*.38,-.24],[.92*h,b*.23,bark,tilt*.61,.27]],7,M.wood);
    const shade=pick(q,[0x447f39,0x579041,0x7f9e3f,0x409550,0x47692d]);
    const n=detail?7:5;
    for(let j=0;j<n;j++){
      const a=j*2.399,dx=sin(a)*r*.642,dz=cos(a)*r*.642,y=h*q(.61,.852);
      const c=tint(shade,q(.84,1.32)),width=r*q(.329,.501),rise=width*q(.54,.91);
      const node=[dx*.58+tilt*.32,y*.86,dz*.65];
      m.rod([tilt*.95,h*.424,0],node,b*.59,b*.32,bark,M.wood,5);
      m.rod(node,[dx,y,dz],b*.341,b*.145,wood,M.wood,5);
      crown(m,q,dx,y,dz,width,rise,c,6);
      sprays(m,dx,y,dz,width,rise,c,detail?11:6);
      if(j%2===0)liana(m.at(dx*.782,y-rise*.24,dz*.871),q,q(.21,.5)*h);
    }
    const w=r*.65,y=.866*h;
    crown(m,q,tilt*.61,y,.27,w,h*.148,shade,7);
    sprays(m,tilt*.61,y,.27,w,h*.14,shade,detail?26:14);
  }

  // Silt accumulates on the lee side of a stand, with a damp brown
  // margin, pneumatophores and broad leaf undergrowth along the crest.
  function mudflat(m,q,world,w,d) {
    const edges=Array.from({length:15},(_,j)=>{
      const a=j*TAU/15,t=q(.819,1.062);
      return [cos(a)*w*t,sin(a)*d*t];
    });
    const row=(y,s,c)=>edges.map(([x,z])=>[x*s,y,z*s,tint(c,q(.78,1.18))]);
    const rim=row(.324,.87,0x81633a),cap=row(.727,.641,0x627839);
    m.skin([row(-2.41,1.07,0x433927),row(.128,1,0x6a512e),rim],M.sand);
    m.skin([rim,cap],turf);
    m.cap(cap,[0,1.02,0,0x7d913e],turf);
    world.circle(m,Math.min(w,d)*.78);
    for(let i=0;i<5;i++){
      const [x,z]=edges[3*i];
      const shade=q()>.5?0x99b339:0x508245;
      k.bough(m,x*.48,1.02,z*.48,.823,q(.739,1.32),i,shade,50);
      for(let j=0;j<5;j++){
        const a=x*.86+q(-.639,.639),b=z*.82+q(-.44,.44);
        m.tri([a-.063,.062,b],[a+.08,.086,b],[a+.07,q(.571,1.13),b+.14],bark,M.wood);
      }
    }
  }

  // Split blades bend under their own weight, different on each rachis.
  function fronds(m,q,r,n) {
    for(let i=0;i<n;i++){
      const a=i*2.399,f=m.at(0,0,0,a),d=r*q(.66,1.047),up=i%3===0?.85:.564;
      const col=pick(q,[0x73a339,0x367342,0x699037,0x538542,0x8dbb45]);
      const p=t=>[.068*d*sin(t*4.8),d*t*(up-t*.86),d*t];
      const edge=(t,s)=>{
        const w=.143*d*sin(t*PI);
        const [x,y,z]=p(t);
        return [x+s*w,y-w*.63,z+w*.56];
      };
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7;
        for(const s of both){
          const c=tint(col,.839+.036*j+(s>0?.159:0));
          if(!j)f.tri(p(a),edge(b,s),p(b),c,M.leaf);
          else if(j===6)f.tri(p(a),edge(a,s),p(b),c,M.leaf);
          else {
            const leaf=edge(b,s);
            leaf[2]-=d*.047;
            f.quad(p(a),edge(a,s),leaf,p(b),c,M.leaf);
          }
        }
      }
    }
  }

  function palm(m,q,h,r) {
    const bend=q(-1.41,1.41),point=t=>[bend*t*t,h*t,t*.38];
    for(let j=0;j<11;j++){
      const b=h*(.022-j*.00067);
      m.rod(point(j/11),point((j+1)/11),b*1.064,b*.93,j%3?wood:0x73543c,M.wood,6);
    }
    for(let j=0;j<5;j++)orb(m,bend+.35*sin(j*1.26),h-.29,.38+.35*cos(j*1.26),.201,.27,0xb99341,M.leaf,1,5);
    fronds(m.at(...point(1)),q,r,17);
  }

  function palmCanopy(m,q,width,length,rise,thatch) {
    const reed=0xc28237,red=0xc74722;
    const w=width/2,d=length/2,n=thatch?10:4;
    for(const s of both){
      const p=(u,z)=>[s*u*w,rise*(1-u),z];
      for(let j=0;j<n;j++){
        const t=j/n,b=(j+1)/n,c=tint(thatch?reed:red,q(.861,1.079));
        m.quad(p(b,-d),p(b,d),p(t,d),p(t,-d),c,thatch?M.wood:tile);
        if(!thatch)continue;
        // Overhanging courses of thatch cast a dark scalloped line at
        // every lap, with the largest fringe along the bottom edge.
        for(let l=0;l<15;l++){
          const z=d*(2*l/15-1),u=z+2*d/15,v=q(.07,.22)+(j===n-1?.26:0);
          m.quad(p(b,z),p(b,u),[s*w*b,rise*(1-b)-v,u],[s*w*b,rise*(1-b)-v*.67,z],tint(c,.73),M.wood);
        }
      }
      for(const z of both)cable(m,p(0,z*d),p(1,z*d),.139,thatch?0x8d5629:ivory,M.wood);
      cable(m,p(1,-d),p(1,d),.132,thatch?wood:ivory,M.wood);
      if(!thatch)for(let l=-20;l<=20;l++){
        const z=l*d*.049;
        cable(m,p(.01,z),p(1,z),.063,0xa9341a,tile);
      }
    }
    m.rod([0,rise,-d-.31],[0,rise,d+.31],.188,.192,thatch?wood:rust,M.wood,7,true);
  }

  function piles(m,q,world,w,d,h,n) {
    m.box(0,h-.232,0,w,.336,d,0x60351f,M.wood);
    const steps=Math.ceil(w/.33);
    for(let i=0;i<steps;i++){
      const x=w*((i+.5)/steps-.5),b=w*.477/steps,c=tint(0xbc7c42,q(.82,1.16));
      m.quad([x-b,h,d*.5],[x+b,h,d*.5],[x+b,h,-d*.5],[x-b,h,-d*.5],c,M.wood);
      for(const s of both)face(m,x,h-.049,s*d*.5,2*b,.098,tint(c,.73),M.wood);
    }
    for(const s of both)m.box(s*w*.5,h-.068,0,.099,.149,d,wood,M.wood);
    for(const s of both){
      const z=s*(d*.5-.338),t=w-1;
      for(let j=0;j<=n;j++){
        const x=(j/n-.5)*t;
        if(j===0||j===n)world.circle(m.at(x,0,z),.272);
        m.at(x,0,z).turn([[-2.65,.248,0x342c21],[.21,.23,0x504327],
          [.78,.212,0x5c4832],[h-.169,.201,wood]],7,M.wood);
        if(h<3||j===n)continue;
        for(const u of both){
          const start=x+(u>0?0:t/n),end=x+(u>0?t/n:0),c=tint(wood,u===1?1.1:.82);
          m.rod([start,1.04,z+.121*u],[end,h-.417,z+.121*u],.125,.132,c,M.wood,5);
        }
      }
      m.box(0,h-.462,z,w,.241,.282,0x64371f,M.wood);
    }
    return m.at(0,h,0);
  }

  function rails(m,w,n,c) {
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5);
      m.box(x,.57,0,.147,1.16,.154,c,M.wood);
      if(j<n)for(const s of both)cable(m,[x,.574-s*.38,0],[x+w/n,.574+s*.38,0],.053,ivory,M.wood);
    }
    m.box(0,1.08,0,w+.18,.139,.188,ivory,M.wood);
    m.box(0,.18,0,w+.1,.102,.11,c,M.wood);
  }

  function cabin(m,q,world,s) {
    const high=s<0,h=high?6.75:5.36,n=high?2:1,wall=high?0xffbf55:0x30c6b5;
    const accent=high?0x0e9382:0xff6935,faceColor=tint(wall,.71),roof=n*3.59+.42;
    const f=piles(m,q,world,10.43,10.11,h,3);
    f.box(0,roof*.5,-.88,8.65,roof,7.17,faceColor,M.wood);
    for(let i=0;i<4;i++){
      const side=i%2,depth=side?4.331:3.595,w=side?7.167:8.66;
      const a=f.at(0,0,-.88,i*PI/2).at(0,0,depth);
      const slats=Math.ceil(w/.378);
      for(let j=0;j<slats;j++) {
        const c=tint(wall,q(.91,1.09)),x=w*((j+.5)/slats-.5);
        face(a,x,roof*.5,.032,w*.973/slats,roof,c,M.wood);
      }
      if(!side){
        const rise=high?3.66:5.07,edge=roof+rise-(rise+.61)*4.33/5.355;
        face(a,0,(edge+roof)*.5,0,8.66,edge-roof,wall,M.wood);
        a.tri([-4.33,edge,0],[4.33,edge,0],[0,roof+rise,0],wall,M.wood);
        for(let j=0;j<10;j++)face(a,0,roof+.419+j*.219,.042,3.8-.29*j,.084,bark);
        for(const x of both)cable(a,[x*4.29,edge-.266,.09],[0,roof+rise-.266,.09],.139,ivory,M.wood);
      }
      for(const x of both)a.box(x*(w/2-.063),roof*.5,.062,.157,roof,.153,ivory,M.wood);
      for(let j=0;j<n;j++){
        const y=j*3.59;
        a.box(0,y+.178,.105,w,.28,.18,accent,M.wood);
        a.box(0,y+3.48,.104,w,.174,.181,ivory,M.wood);
        for(const t of [-1,0,1]){
          const x=w*.308*t;
          if(t===0){
            if(i!==0)continue;
            ledge(a,0,y+1.36,.06,1.75,2.77,.111,ivory,M.wood);
            face(a,0,y+1.28,.201,1.48,2.58,bark,M.wood);
            for(let u=-2;u<=2;u++)face(a,u*.29,y+1.251,.233,.267,2.47,accent,M.wood);
            orb(a,.53,y+1.27,.263,.077,.081,brass,M.metal,1,5);
            continue;
          }
          windowBay(a,x,y+1.88,.064,1.341,1.715,ivory,0x233d44,true);
          if(i!==2)shutters(a.at(x,0,.14),0,y+1.88,1.77,accent);
        }
      }
    }
    const eave=roof-.61;
    palmCanopy(f.at(0,eave,-.824),q,10.71,10.84,high?4.27:5.68,!high);
    for(let i=0;i<n;i++){
      const porch=f.at(0,i*3.59,3.86);
      if(i)porch.box(0,-.14,-.27,9.98,.241,2.52,wood,M.wood);
      for(let j=-2;j<=2;j++){
        if(!j)continue;
        const x=j*2.289;
        post(porch,x,.531,0,3.47,.112,accent);
        for(const t of both)if(Math.abs(j+t*.45)<2.06)
          cable(porch,[x,2.31,.53],[x+t*.791,3.241,.53],.089,ivory,M.wood);
      }
      porch.box(0,3.31,.524,9.81,.22,.21,ivory,M.wood);
      if(i===n-1){
        const rise=(high?4.27:5.68)+.12;
        for(const u of both){
          cable(porch,[u*4.61,3.28,.521],[0,3.28+rise,.521],.132,accent,M.wood);
          cable(porch,[u*2.152,3.31,.531],[0,4.79,.537],.081,ivory,M.wood);
        }
        post(porch,0,.521,3.31,3.28+rise,.096,accent);
      }
      if(i)rails(porch.at(0,0,.759),9.19,8,accent);
      else {
        for(const u of both)rails(porch.at(u*3.007,0,.841),3.127,3,accent);
        adult(porch.at(s*2.89,0,-.27,s*.68),1.69,high?sea:0xffaf20);
      }
      for(const u of both){
        const r=porch.at(u*1.22,3.23,.54);
        post(r,0,0,-.44,0,.04,bark);
        r.turn([[-1.18,.102,0xff8c32],[-.93,.246,0xffb225],[-.56,.23,0xff8126],[-.441,.086,rust]],8,M.light);
      }
    }
    for(const z of [-3.88,-1.34,.73]){
      post(m,0,z,-1.23,h-.23,.211,bark);
    }
    for(let i=0;i<n;i++)for(const u of both){
      const canopy=f.at(3.017*u,i*3.59+3.36,4.502);
      for(let j=0;j<7;j++){
        const x=(j-3)*.417,drop=.333+.196*sin(PI*j/6),c=j%2?ivory:wall;
        face(canopy,x,-drop*.5,0,.417,drop,c,M.fabric);
        canopy.tri([x-.208,-drop,0],[x+.208,-drop,0],[x,-drop-.143,0],c,M.fabric);
      }
    }
  }

  function footbridge(m,q,world) {
    // All boards, side ropes, stays and their tie-offs sample the same
    // sagging line between decks at two different levels.
    const n=28,x=10.33-.5*10.43;
    const at=(u,dy=0,z=0)=>[(2*u-1)*x,6.75-1.39*u-2.67*u*(1-u)+dy,3.911+z];
    for(let i=0;i<n;i++){
      const p=at((i+.5)/n,-.086);
      m.box(...p,2*x*.956/n,.172,q(1.69,1.88),tint(0xbe7e49,q(.79,1.24)),M.wood);
      if(i%2!==0)continue;
      for(const s of both){
        const z=s*.757,t=i/n;
        for(const y of [-.133,1.21,.659]){
          cable(m,at(t,y,z),at(t+2/n,y,z),y===.659?.033:.073,y<0?bark:0xe6bc72,M.wood);
        }
        cable(m,at(t,-.129,z),at(t,1.23,z),.052,0xe6bc72,M.wood);
      }
    }
    for(const i of [0,1])for(const s of both) {
      const [x,y,z]=at(i,0,s*.757);
      post(m,x,z,y-.464,y+3.24,.148,wood);
      post(m,x,z,y+3.15,y+3.42,.173,ivory,M.paint);
      post(m,x,z,y+3.42,y+3.71,.123,0xffab25,M.light);
    }
    // Small hand-dyed pennants follow the upper cable, leaving headroom.
    const c=u=>at(u,3.16-1.71*u*(1-u),.756);
    for(let i=0;i<16;i++){
      const a=i/16,b=(i+1)/16;
      cable(m,c(a),c(b),.036,bark,M.wood);
      const point=c((a+b)*.5);
      point[1]-=q(.36,.571);
      m.tri(c(a),c(b),point,[rust,ivory,0xffae24,sea][i%4],M.flag);
    }
    const lamp=world.move(m.at(...c(.5)),t=>[0,0,0,0,.074*cos(t*1.73),.16*sin(t*2.7)]);
    post(lamp,0,0,-.418,0,.028);
    lamp.turn([[-.969,.179,bark],[-.898,.227,0xff9730],[-.471,.29,0xffe682],[-.414,.171,bark]],8,M.light);
    adult(m.at(...at(.257),1.46),1.64,ivory,blue,1);
  }

  function dock(m,q,world,h) {
    const deck=piles(m.at(0,0,6.637),q,6.18,3.19,1.38,2);
    for(const s of both){
      post(deck,2.52*s,.991,-.45,.78,.203,bark);
      post(deck,2.52*s,.991,.69,.86,.216,ivory);
      const x=.543*s;
      m.rod([x,1.34,6.79],[x,h+.29,4.93],.088,.083,wood,M.wood);
    }
    const n=Math.ceil((h-1.38)/.306);
    for(let i=1;i<=n;i++){
      const t=i/n;
      m.box(0,1.38+(h-1.38)*t,6.79-1.79*t,1.18,.108,.207,tint(wood,q(.83,1.23)),M.wood);
    }
    for(let i=0;i<3;i++){
      const x=i===2?-1.721:1.381+i*.67;
      deck.at(x,0,.116).turn([[0,.32,bark],[.18,.372,wood],[.817,.372,0xc79452],[.878,.318,bark]],10,M.wood);
      for(const y of [.14,.629])post(deck,x,.116,y,y+.061,.393,iron,M.metal);
    }
  }

  function channels(m,q,world) {
    for(const s of both){
      const f=m.at(s*10.33,0,0);
      cabin(f,q,world,s);
      dock(f,q,world,s<0?6.75:5.36);
    }
    footbridge(m,q,world);
    for(const [x,z,h,r] of [[-8.52,-10.81,21.3,4.91],[.54,-8.53,18.05,5.17],
      [8.93,-10.32,16.75,4.24],[-17.01,1.37,11.41,3.25],[16.4,6.33,9.34,2.82]]){
      const f=m.at(x,0,z);
      mangrove(f,q,world,h,r,true);
      if(z>0)fronds(f.at(.227,1.661,.061),q,2.741,13);
    }
    for(const [x,z,w,d] of [[-9.17,-10.35,6.14,4.2],[1.067,-8.03,7.53,4.02],
      [10.14,-9.61,5.02,4.61],[-16.21,1.04,3.41,4.19],[16.16,5.78,2.71,3.48]])
      mudflat(m.at(x,0,z),q,world,w,d);
    palm(m.at(-13.1,0,-8.5,.15),q,20.44,4.18);
    palm(m.at(13.16,0,-8.66,-.42),q,21.46,3.91);
    palm(m.at(4.11,0,-9.83,.41),q,16.74,4.65);
    const canoe=world.move(m.at(0,0,11.31,1.494),t=>[.32*sin(.56*t),0,8.52*sin(.14*t),.073*cos(.21*t)],
      {length:8.1,beam:2.43,draft:.354});
    riverboat(canoe,0xbe3421,false);
  }

  // A pair of slender herons. Crooked necks and long ochre bills are
  // distinct even in silhouette above a low root or a mooring pile.
  function heron(m,s) {
    const white=0xfffaeb;
    for(const u of both)cable(m,[u*.096,0,0],[u*.076,.644,.11],.024,iron);
    m.turn([[.47,.05,white],[.687,.19,ivory,0,-.093,2.21],[.873,.164,white,0,-.09,2.41],[.919,.06,white]],7,M.matte);
    m.turn([[.749,.13,white,0,.221],[.998,.08,white,0,.272],[1.195,.065,white,0,.04],
      [1.451,.057,white,0,.098],[1.51,.072,white,0,.252]],6,M.matte);
    orb(m,0,1.514,.281,.124,.119,white,M.matte,1.33,7);
    m.rod([0,1.521,.353],[0,1.469,.846],.059,.007,brass,M.paint);
    for(const u of both)orb(m,u*.113,1.54,.331,.023,.023,iron,M.paint,1,4);
    m.tri([0,.647,-.361],[s*.17,.808,-.39],[0,.677,-.736],ivory,M.matte);
  }

  function lookout(m,q,world) {
    const f=piles(m,q,world,5.66,5.47,7.63,2);
    for(const s of both){
      for(const z of both)post(f,s*2.421,z*2.224,0,3.23,.13,bark);
      rails(f.at(s*2.437,0,0,s*PI/2),4.61,4,0x317973);
      f.box(0,2.87,s*2.24,5.13,.185,.21,wood,M.wood);
    }
    m.ladder(.295,2.861,.35,7.63,wood);
    hip(f,0,3.11,0,7.44,7.14,3.68,3.27,0xd18c46,M.wood);
    for(const s of both){
      f.box(s*2.39,2.929,0,.241,.413,5.15,ivory,M.wood);
      rails(f.at(s*1.463,0,2.48),1.85,2,0x317973);
    }
    adult(f.at(-1.39,0,.849),1.66,0xe96a24);
    k.pennant(f.at(0,7.31,0),0xffbd36,.828);
    post(f,0,0,6.61,8.19,.084,bark);
  }

  function castNet(m,q,world) {
    const deck=piles(m,q,world,9.21,4.15,1.37,3);
    const pivot=deck.at(0,1.97,1.54);
    for(const s of both){
      post(deck,s*.41,1.54,0,2.14,.146,bark);
      post(deck,s*3.93,-1.56,0,.91,.187,bark);
    }
    pivot.rod([-.64,0,0],[.64,0,0],.088,.088,iron,M.metal,6,true);
    adult(deck.at(1.044,0,1.093),1.72,0xffc42b);
    // Keep the counterweight above the floor as the basket clears the
    // water. At the opposite limit the centre dips 0.6 m below the datum.
    const angle=t=>.49+.191*sin(.637*t);
    const arm=world.move(pivot,t=>[0,0,0,0,-angle(t),0]);
    arm.rod([0,0,-2.36],[0,0,5.92],.127,.084,wood,M.wood);
    arm.box(0,0,-2.13,.47,.56,.63,bark,M.wood);
    const net=world.move(pivot,t=>{
      const a=angle(t);
      return [0,5.92*sin(a),5.92*cos(a)];
    });
    const grid=(u,v)=>[u*2.91,-5.69+.61*(u*u+v*v),v*2.91];
    for(const s of both)for(const d of both){
      cable(net,[0,0,0],grid(s,d),.062,0xe1b971,M.wood);
    }
    for(let i=-5;i<=5;i++)for(let j=-4;j<4;j++){
      const u=i/5,v=j/4,w=(j+1)/4,r=Math.abs(i)===5?.063:.022;
      cable(net,grid(u,v),grid(u,w),r,0xbfb790,M.fabric);
      cable(net,grid(v,u),grid(w,u),r,0xbfb790,M.fabric);
    }
  }

  function delta(m,q,i,world) {
    if(i===0){
      for(const [x,z,h] of [[-6.46,-3,12.41],[2.12,-4.42,16.03],[6.68,3.09,10.62]])
        mangrove(m.at(x,0,z),q,world,h,4.51);
      mudflat(m.at(-1.78,0,-3.414),q,world,8.124,4.62);
      mudflat(m.at(6.654,0,1.97),q,world,3.147,5.879);
      for(const s of both){
        const x=-2.69+s*1.47;
        post(m,x,5.16,-2.41,1.71,.219,bark);
        heron(m.at(x,1.71,5.16,s*1.06),s);
      }
      reeds(m.at(-3,0,4.73),q,20,1.71);
    }
    if(i===1){
      mangrove(m.at(-6.48,0,-4),q,world,13.8,4.7);
      palm(m.at(6.76,0,-4.92),q,13.51,4.33);
      dock(m.at(0,0,-3.69),q,world,2.36);
      const pier=piles(m.at(0,0,-1.16),q,world,5.58,5.1,2.36,2);
      adult(pier.at(-1.736,0,1.063),1.721,sea);
      mudflat(m.at(1.11,0,-5),q,world,10.31,4.29);
      for(const s of both)post(pier,s*2.39,-1.874,0,3.34,.102,bark);
      cable(pier,[-2.39,3.07,-1.874],[2.39,3.07,-1.874],.047,ivory,M.wood);
      for(let j=-4;j<=4;j++){
        const f=pier.at(.489*j,2.689,-1.874,.472*j);
        f.turn([[-.451,.021,iron],[-.172,.163,0xa9bbc0,0,0,.436],[.194,.058,0x778484]],6,M.paint);
        f.tri([0,.137,0],[-.177,.412,0],[.177,.412,0],0x819398,M.metal);
      }
      riverboat(world.move(m.at(-1.71,0,7.31,-1.33),t=>[.13*cos(t),0,.14*sin(.7*t),.033*sin(t)],
        {length:8,beam:2.4,draft:.383}),0x0d8071,true);
    }
    if(i===2){
      lookout(m.at(.17,0,.452,-.19),q,world);
      mangrove(m.at(-6.53,0,-1.66),q,world,11.95,4.56);
      mangrove(m.at(5.89,0,-2.41),q,world,10.94,3.84);
      mudflat(m.at(-6.41,0,-3.16),q,world,4.689,3.722);
      mudflat(m.at(6.342,0,-2.74),q,world,3.921,3.434);
      fronds(m.at(6.41,.84,-1.34),q,2.578,8);
    }
    if(i===3){
      const f=atlas.pad(m,q,world,{kind:"sand",r:10.35,h:1.11,ratio:.729,top:0x899143});
      mangrove(m.at(-6.61,0,4.81),q,world,13.12,3.89,true);
      palm(f.at(4.41,0,-2.29),q,12.19,3.74);
      for(let j=0;j<4;j++)fronds(f.at(2.4*j-3.54,.02,-1.18),q,3.19,9);
      f.rod([-4.59,.23,1.29],[6.82,1.127,3.78],.712,.379,bark,M.wood,7,true);
      for(let j=0;j<4;j++){
        const x=1.77*j,z=2.239+j*.402;
        f.rod([x,.58+j*.182,z],[x+.48,1.78+j*.442,z+.118],.186,.097,wood,M.wood,5,true);
        if(j%2)heron(f.at(x+.48,1.78+j*.442,z+.118,j),1);
      }
      reeds(m.at(2.18,0,7.16),q,32,1.74);
    }
    if(i===4){
      castNet(m.at(0,0,-.8),q,world);
      mangrove(m.at(-7.19,0,-1.51),q,world,12.54,4.54);
      palm(m.at(6.64,0,-3.12),q,13.87,4.26);
      mudflat(m.at(4.29,0,-3.896),q,world,6.17,4.231);
      mudflat(m.at(-7.08,0,-3.112),q,world,3.56,6.39);
      fronds(m.at(6.127,.89,-3.38),q,2.44,11);
      reeds(m.at(7.84,0,1.35),q,37,2.62);
    }
  }

  function fishTrap(m) {
    // The horizontal split cane alternately crosses over and under each
    // upright. There is a second, inverted cone inside the throat.
    const n=20,cane=0xd88e35;
    const profile=[[0,3.33],[1.84,3.69],[4.12,3.24],[5.87,1.56],[6.62,1.41]];
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      for(let j=1;j<profile.length;j++){
        const p=([h,r])=>[r*cos(a),h,r*sin(a)];
        m.rod(p(profile[j-1]),p(profile[j]),.127,.127,i%2?cane:wood,M.wood,4);
      }
    }
    for(let j=0;j<15;j++){
      const t=j/14*3.999,l=Math.floor(t),u=t-l;
      const y=profile[l][0]*(1-u)+profile[l+1][0]*u;
      const r=profile[l][1]*(1-u)+profile[l+1][1]*u;
      const band=(k)=>Array.from({length:n},(_,i)=>{
        const a=i*TAU/n,d=r+((i+j)%2?.176:-.176);
        return [d*cos(a),y+k,d*sin(a),j%4?cane:0x9b4825];
      });
      m.skin([band(.012),band(j%4?.168:.276)],M.wood);
    }
    m.turn([[3.28,.383,wood],[6.57,1.411,cane]],12,M.wood,false,false);
    for(const [h,r] of [[0,3.412],[1.86,3.75],[4.18,3.34],[6.51,1.52]]){
      m.turn([[h,r,wood],[h+.105,r+.126,brass],[h+.271,r,wood]],16,M.wood,true,false);
    }
    ring(m,0,6.42,0,1.53,.168,bark,M.wood,0,PI,12);
  }

  function kingfisher(m) {
    const teal=0x079abe,navy=0x194677,belly=0xf07317,dark=0x142730;
    m.rod([-3.39,.38,0],[3.29,1.281,0],.436,.252,bark,M.wood,7,true);
    m.rod([1.54,1.024,0],[2.72,1.42,1.11],.19,.079,wood,M.wood,6,true);
    for(const s of both){
      const z=s*.571;
      m.rod([.08,1.059,z],[.36,2.411,z],.112,.168,belly,M.paint,6);
      for(const dx of [-.31,.17])m.rod([.146,1.281,z],[dx,.87,z*.27],.089,.059,rust,M.paint,5,true);
      m.rod([1.319,3.774,z],[3.848,1.542,z*1.71],.57,.196,navy,M.paint,6,true);
    }
    m.turn([[1.697,.571,belly,.466],[2.59,1.588,belly,.494],[4.12,1.949,belly,.211],
      [5.4,1.621,belly,-.521],[6.122,1.1,ivory,-.733]],12,M.paint);
    orb(m,-1.067,6.536,0,1.93,1.68,teal,M.paint,.86,12);
    m.rod([-2.47,6.66,0],[-6.159,5.97,0],.49,.027,dark,M.paint,7,true);
    m.rod([-2.386,6.369,0],[-5.957,5.973,0],.227,.023,0xd78c36,M.paint,5);
    for(const s of both){
      const side=s*1.379;
      orb(m,-.779,6.31,side,1.461,.642,navy,M.paint,.192,9);
      orb(m,-1.68,6.657,side+s*.141,.378,.359,dark,M.glass,.619,8);
      orb(m,-1.786,6.776,side+s*.347,.093,.092,ivory,M.light,1,5);
      orb(m,-2.066,6.136,s*1.239,.551,.32,belly,M.paint,.39,6);
      orb(m,-.276,5.929,s*1.454,.724,.273,ivory,M.paint,.337,7);
      const wing=m.at(.829,3.999,s*1.243);
      wing.turn([[-1.794,.23,navy,1.467,0,.451],[-.733,1.19,navy,.644,0,.43],
        [.617,1.487,teal,.096,0,.47],[1.43,.814,teal,-.411,0,.77]],8,M.paint);
      for(let j=0;j<5;j++){
        const x=j*.39-.541,z=s*(.466+.169*sin(j*.727));
        wing.rod([x,.736,z],[x+.886,-.69+.108*j,z-.047*s],.221,.084,j%2?teal:0x2373aa,M.paint,5);
        orb(wing,x+.19,.769,z+.173*s,.118,.089,0x68e4ed,M.paint,.52,4);
      }
    }
  }

  atlas.add("mangrove", {
    main:channels, shore:delta, view:{distance:61,x:2.68},
    barrier:fishTrap, emblem:kingfisher
  });
})();
