(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, stream } = k;
  const { atlas, both, ashlar, rubble, tile, stucco, adult, face, arch, windowBay, hip, relief } = k.shore;
  const { sin, cos, abs, PI, hypot } = Math;
  const cream=0xffefcb, gold=0xffbc2c, brass=0xc48231, walnut=0x61321f, cane=0xc67c3c;
  const red=0xd42a24, rose=0xe92e68, teal=0x009d9b, navy=0x143457, midnight=0x112131;
  const tuff=0xe9a869, apricot=0xffcf8d, russet=0x9c492f, chalk=0xffe6b5;
  const snow=0xf5ffff, frost=0xace3fa, glacier=0x5ba3c7, slate=0x435467;
  const zinc=0xa7bbc4, black=0x232839, signal=0xe4411b, lamp=0xffda73;
  const around=(n,f)=>Array.from({ length:n },(_,i)=>f(i*TAU/n,i));
  const beam=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);

  // The rock bedding follows the contour of the waterline. The compression
  // of the ledges and an offset spit give each end of the island a different
  // slope. Only the inhabited part of the plateau has been levelled.
  function shelf(m,q,world,r,d,h,cold=false) {
    const n=r>16?48:30, phase=q(0,TAU);
    const rim=around(n,a=>{
      const b=a+q(-.19,.19)*TAU/n;
      const wave=sin(3*b+phase)*.047+cos(5*b-phase)*.036+sin(7*b)*.018;
      const fall=.063+.28*(.5+.5*cos(b*2+phase))+.093*(.5+.5*sin(b*5-phase));
      return [cos(b),sin(b),wave+q(-.04,.04),q(-.06,.06),q(.82,1.08),fall];
    });
    const layers=cold?[
      [-3,.983,0x243d56],[0,1,0x324760],[.19,.981,0x5d6e7c],[.38,.954,slate],
      [.64,.917,0x798c9b],[.71,.937,0x476986],[.81,.917,frost],[.93,.89,snow],[1,.837,snow]
    ]:[
      [-3,.966,0x703633],[0,1,0x95402e],[.16,.986,russet],[.216,.948,0xe48549],
      [.31,.949,apricot],[.375,.931,0xcb6436],[.698,.893,tuff],[.74,.911,0xb85f3e],
      [.88,.912,apricot],[1,.854,0xf2bd80]
    ];
    const rows=layers.map(([y,w,color])=>rim.map(([x,z,a,b,shade,fall])=>{
      const reach=w+(a*(1-Math.max(0,y)*.68)+q(-.013,.013))*(y<=0?.94:1);
      const v=Math.min(reach,(n===48?20.86:15.16)/hypot(x*r,z*d));
      const dip=y<=0?0:(1-y)*h*(.081*x+.05*z+b);
      return [r*v*x, (y<=0?y:h*y*(y===1?1:1-fall))+dip, d*v*z,tint(color,shade)];
    }));
    const end=rows.at(-1), cap=cold?M.snow:M.sand;
    m.skin(rows.slice(0,-2),cold?M.rock:rubble,false);
    m.skin(rows.slice(-3),cap);
    m.cap(end,[0,h,0,layers.at(-1)[2]],cap);
    world.shoreline(m,rows[1],(r+d)*.47,1);
    const stone=stream(phase*1e8);
    for(let i=0;i<n;i+=2) {
      const [x,,z]=rows[1][i],angle=q(-1.3,1.3),size=q(.52,1.36),rise=h*q(.23,.66);
      if(n===48&&z>0&&abs(x)<5.74)continue;
      const prominence=sin(3*TAU*i/n-phase);
      const breadth=Math.min(size*(1.59+.42*prominence),(n===48?20.6:15.87)-.91*hypot(x,z));
      const b=m.at(x*.91,0,z*.91,angle);
      const high=rise*(1.58+.52*prominence);
      b.turn([[-1.71,breadth,cold?slate:russet],[high*.69,breadth,cold?0x758797:0xc46b39,0,0,.81],
        [high*.94,breadth*.79,cold?frost:tuff,.16,0,.74],[high,breadth*.64,cold?snow:apricot,.22,0,.67]],5,cold?M.rock:rubble,false);
      if(prominence<-.4)continue;
      const [u,,v]=end[i];
      const edge=m.at(u*.953,h,v*.953,angle);
      const w=stone(.667,1.37),height=stone(.49,1.08);
      if(cold) {
        edge.turn([[-.72,w*1.14,glacier,0,0,.67],[height*.17,w,frost,0,0,.72],
          [height*.72,w*.46,snow,.24,0,.631]],7,M.snow);
      }else {
        for(let l=0;l<9;l++){
          const d=edge.at(0,0,0,l*2.399),y=height*stone(.46,1.18),r=w*stone(.33,.86);
          d.tri([-.053,-.12,0],[.016,y,r],[.119,.174,r*.397],l%2?0xa2a748:0xab8826,M.matte);
        }
      }
    }
    return m.at(0,h,0);
  }

  // 47 · Balloon field. Radius and slope at the load tapes define a
  // pear-shaped envelope. The centre of each gore protrudes slightly
  // beyond its seams. Panel edges match exactly across colour changes.
  const profile=[
    [0,.148],[.053,.201],[.112,.314],[.196,.507],[.276,.681],
    [.335,.775],[.375,.834],[.427,.895],[.486,.947],[.546,.982],
    [.602,1],[.657,1],[.717,.979],[.777,.93],[.821,.87],
    [.878,.768],[.923,.638],[.96,.471],[.983,.317],[.997,.15]
  ];
  function silk(design,g,j){
    if(design===0){
      // A stepped lozenge border with a turquoise eye.
      const a=abs(g%6-2.5), b=abs(j-9.5);
      if(j===0||j===18)return navy;
      if(j===5||j===14)return gold;
      if(j>5&&j<14) {
        if(b>2.5)return navy;
        if(a+b<2)return teal;
        if(a+b<3)return cream;
        return a+b>4?gold:red;
      }
      return [0xe63220,0xff6826,gold,0xff6826,0xe53220,0xb82330][g%6];
    }
    if(design===1) {
      if(j===0||j===17)return gold;
      return [navy,teal,0x19c9ce,cream,gold,teal][(g+Math.floor(j/2))%6];
    }
    if(j===0||j===18)return gold;
    if(j>5&&j<13) {
      const t=abs(j-9)+abs(g%4-2);
      return [0xffc42c,cream,rose,0x661656,cream,0xe34464][t];
    }
    return [0x691752,0xae215f,0xf42e68,0xff7639][g%4];
  }

  function envelope(m,r,design,small=false){
    const panels=design===2?16:18, cuts=small?2:4;
    const steps=small?[0,2,4,6,8,10,12,14,16,17,19]:profile.map((_,j)=>j);
    const h=r*(design===1?2.45:design===2?2.72:2.56);
    const points=steps.map(j=>{
      const [y,w]=profile[j], [u,v]=profile[Math.max(0,j-1)], [x,z]=profile[Math.min(19,j+1)];
      const grad=(v-z)*r/((x-u)*h);
      return around(panels*cuts,(a,i)=>{
        const rib=sin(PI*(i%cuts)/cuts);
        const radius=w*r*(.975+.025*rib);
        const yaw=a-(i%cuts===1&&cuts===4?.112:i%cuts===3?-.112:0);
        const f=1/hypot(1,grad);
        return [[radius*cos(a),h*y,radius*sin(a)],[f*cos(yaw),grad*f,f*sin(yaw)],.82+.18*rib];
      });
    });
    for(let j=0;j<steps.length-1;j++){
      for(let i=0;i<panels*cuts;i++) {
        const color=silk(design,Math.floor(i/cuts),steps[j]);
        const add=(a,b)=>{
          const [p,n,gain]=points[a][b%(panels*cuts)];
          return m.vertex(p,n,tint(color,gain),M.fabric);
        };
        const v=add(j,i);
        add(j+1,i); add(j+1,i+1); add(j,i+1);
        m.batch.face(v,v+1,v+2);
        m.batch.face(v,v+2,v+3);
      }
    }
    const crown=points.at(-1).map(([v])=>[...v,design===1?navy:red]);
    m.cap(crown,[0,h,0,gold],M.fabric);
    // Black Nomex throat and hot inner liner, open below the burner.
    m.turn([[-r*.041,r*.148,midnight],[r*.01,r*.155,navy],[r*.047,r*.2,design===1?gold:red]],
      panels,M.fabric,false,false);
    m.turn([[-r*.039,r*.146,midnight],[.073*r,r*.142,0xfc6b17]],panels,M.fabric);
  }

  function wicker(m,w,gap,r,mini=false) {
    const h=w*.87;
    const row=(y,r,c)=>[[r,y,-r*.51,c],[.8*r,y,-r*.7,c],[-.8*r,y,-r*.7,c],
      [-r,y,-r*.51,c],[-r,y,r*.51,c],[-.8*r,y,r*.7,c],[.8*r,y,r*.7,c],[r,y,r*.51,c]].reverse();
    const bottom=row(0,w*.84,walnut);
    m.cap(bottom,[0,0,0,walnut],M.wood,true);
    const wall=[bottom,row(.13*h,w*.91,brass)];
    const count=mini?2:8;
    for(let j=0;j<count;j++){
      wall.push(row(h*(.16+.68*(j+1)/count),w*(.91+.087*(j+1)/count),j%2?cane:0xeeb15a));
    }
    wall.push(row(h*.89,w*1.04,walnut),row(h,w*1.04,0x79391c),row(h,w*.9,walnut),row(.27*h,w*.79,0x563325));
    m.skin(wall,M.wood,false);
    m.cap(wall.at(-1),[0,.27*h,0,walnut],M.wood);
    for(const s of both){
      if(!mini)for(let i=-2;i<3;i++) {
        beam(m,[i*.31*w,.08*h,s*w*.62],[i*.33*w,h*.94,s*w*.706],.036,walnut,M.wood);
      }
      for(const d of both){
        const p=[s*.79*w,gap*.64,d*.526*w];
        beam(m,[s*.77*w,.14*h,d*.55*w],p,mini?.055:.067,black);
        // End at the load ring, inside the skirt even on the short badges.
        beam(m,p,[s*r*.131,gap+.05*r,d*.082*r],mini?.048:.027,zinc,M.metal,4);
        if(!mini)beam(m,p,[s*.064*r,gap+.05*r,d*.141*r],.024,zinc,M.metal,4);
      }
      beam(m,[s*.79*w,gap*.64,-.56*w],[s*.79*w,gap*.64,.56*w],.064,zinc);
      beam(m,[-.79*w,gap*.64,s*.53*w],[.79*w,gap*.64,s*.53*w],.061,zinc);
    }
    m.turn([[gap*.56,w*.21,black],[gap*.68,w*.23,zinc],[gap*.71,w*.21,brass]],8,M.metal,false);
    m.turn([[gap*.71,w*.124,lamp],[gap*.844,w*.191,0xff8a15],[gap*.977,w*.039,red]],7,M.light);
    if(!mini)for(const s of both)adult(m.at(s*w*.34,h*.25,0,-.25*s),1.69,s<0?rose:navy);
  }

  function flight(m,world,x,y,z,id,r) {
    const phase=id*2.35, gap=r*.59;
    const basket=world.move(m.at(x,y,z),t=>{
      const a=phase+t*(.24+.03*id);
      return [.33*sin(a*.57),.88*sin(a),.28*cos(a*.73),.16*sin(a*.41)+phase,.009*cos(a),.013*sin(a*.71)];
    });
    envelope(basket.at(0,gap,0),r,id);
    wicker(basket,r*.185,gap,r);
  }

  function balloonSign(m,design){
    const r=design===1?3.27:3.47, y=2.31;
    envelope(m.at(0,y,0),r,design,true);
    wicker(m,1.091,y,r,true);
    if(design===0)for(const s of both){
      // Satin streamers on the ceremonial basket fold at the tips.
      const p=(j,offset)=>[s*(.94+.37*j),.718+.12*j+offset+.236*sin(j*.92),.512*cos(j*.66)];
      for(let j=0;j<7;j++){
        m.quad(p(j,-.169),p(j+1,-.169),p(j+1,.148),p(j,.148),teal,M.fabric);
        m.quad(p(j,.148),p(j+1,.148),p(j+1,.249),p(j,.249),gold,M.fabric);
      }
      m.tri(p(7,-.169),p(8,-.211),p(7,.052),teal,M.fabric);
      m.tri(p(7,.052),p(8,.238),p(7,.249),gold,M.fabric);
    }
  }

  // Prickly pear clumps, with flat jointed pads leaning in separate planes.
  // Blossoms sit on the outer edge of the pad, with a folded corolla and
  // a cup of saffron-coloured stamens.
  function bloom(m,r,c) {
    for(let j=0;j<6;j++){
      const b=m.at(0,0,0,j*TAU/6);
      const t=[0,r*(j%2?.91:1.13),r*.82], u=[0,r*.31,r*.49], o=[0,0,0];
      for(const s of both){
        const e=[s*.39*r,.72*r,.69*r];
        b.tri(o,e,u,tint(c,.91),M.fabric);
        b.tri(u,e,t,tint(c,1.16),M.fabric);
      }
    }
    m.turn([[-.06,.28*r,red],[.74*r,.32*r,gold],[.87*r,.13*r,0xffec6c]],5,M.paint);
  }
  function pear(m,q,h,rich=false) {
    const pals=[0x4f7b3b,0x346648,0x759845,0x468349];
    const pad=(b,n,lean,flower)=>{
      const base=pals[Math.floor(q(0,4))],r=n*.326;
      b.turn([[-n*.13,r*.32,tint(base,.53),0,0,.39],[n*.32,r*.91,base,lean*.32,0,.43],
        [n*.65,r,tint(base,1.14),lean*.65,0,.43],[n*.91,r*.69,tint(base,1.29),lean*.91,0,.34],
        [n,r*.22,tint(base,1.51),lean,0,.29]],rich?8:6,M.matte);
      if(rich)for(let j=0;j<7;j++){
        const d=q(.24,.83),x=q(-.62,.62)*r;
        const z=r*(.411-.09*abs(.51-d)-.22*(x/r)**2);
        b.tri([x+lean*d,n*d,z],[x+lean*d+r*.123,n*d+.01,z],
          [x+lean*d,n*d+r*.12,z+r*.152],apricot);
      }
      if(flower)bloom(b.at(lean,n*.955,0),n*q(.318,.463),q()<.34?0xff7822:rose);
      return b.at(lean*.811,n*.814,0,q(-.59,.59));
    };
    const joint=pad(m,h*.48,h*q(-.09,.09),false);
    for(const s of both){
      const b=pad(joint,h*q(.38,.47),s*h*q(.17,.28),true);
      pad(b,h*q(.216,.337),s*h*q(.04,.18),true);
      if(rich)pad(b.at(0,0,0,s*.982),h*.24,-s*h*.098,true);
    }
  }

  // An eroded chimney with a harder cap and a gallery of carved rooms.
  function chimney(m,q,r,h,rooms=false) {
    const n=rooms?13:9, lean=q(-.27,.34);
    const plan=around(n,a=>[cos(a)*q(.91,1.08),sin(a)*q(.8,.94),q(-.031,.02)]);
    const courses=[[-.29,1.17,russet],[.14,.91,tuff],[.21,.86,apricot],[.26,.802,0xd18c58],
      [.43,.697,apricot],[.72,.504,chalk],[.749,.469,0xc07750],[.753,.669,russet],
      [.813,.672,0xb56942],[.848,.52,0xc28361],[.983,.173,0xdc9c69]];
    const stack=courses.map(([e,w,c])=>plan.map(([x,z,dy])=>
      [r*(x*w+e*lean),h*(e+dy),r*z*w,tint(c,q(.88,1.1))]));
    m.skin(stack,rubble,false);
    m.cap(stack.at(-1),[lean*r,h,0,apricot],rubble);
    if(!rooms)return;
    for(let i=0;i<3;i++){
      const x=(i-1)*r*.276+lean*r*.455;
      const b=m.at(x,h*.477,r*(i===1?.602:.547),(i-1)*.43);
      arch(b,0,0,0,r*.16,h*.103,tuff,0x442026,.15,.13,6);
      b.box(0,-.14,-.24,r*.336,.23,1.03,apricot,ashlar);
    }
  }

  // Open pointed arches are joined by real barrel vaults. Springers and the
  // inner course remain visible when approaching the station from either end.
  function arcade(m,n,w,d) {
    const left=-n*w/2,r=w*.424;
    for(let i=0;i<=n;i++){
      const b=m.at(left+i*w,0,0);
      b.box(0,1.258,0,w*.152,2.52,d,tuff,ashlar);
      for(const [y,width,h,c] of [[.18,.231,.36,russet],[.44,.191,.19,apricot],[2.37,.204,.21,chalk]]) {
        b.box(0,y,0,w*width,h,d+.213,c,ashlar);
      }
    }
    for(let i=0;i<n;i++) {
      const f=m.at(left+(i+.5)*w,0,0);
      const p=(a,z,u=0)=>[cos(a)*(r+u),2.52+(r+u)*(sin(a)+.246*(1-abs(cos(a)))),z];
      for(let j=0;j<14;j++){
        const a=PI*j/14,b=PI*(j+1)/14;
        f.quad(p(a,d*.5),p(b,d*.5),p(b,-d*.5),p(a,-d*.5),0xab653c,ashlar);
        for(const s of both) {
          const z=s*d*.5, t=z+.122*s;
          f.quad(p(a,z),p(b,z),p(b,t),p(a,t),tuff,ashlar);
          f.quad(p(a,t),p(b,t),p(b,t,.219),p(a,t,.219),j%2?chalk:apricot,ashlar);
          f.quad(p(a,z),p(b,z),[r*cos(b),5,z],[r*cos(a),5,z],tuff,ashlar);
        }
      }
      f.box(0,4.963,0,w,.192,d,apricot,ashlar);
    }
    m.box(0,5.146,0,n*w+.92,.265,d+.51,chalk,ashlar);
    for(const s of both) {
      const b=m.at(0,5.28,s*d*.5,s<0?PI:0);
      b.box(0,.387,0,n*w+.54,.801,.263,teal,tile);
      for(let i=0;i<n*4;i++){
        const x=left+(i+.5)*w/4;
        b.quad([x-.396,.403,.148],[x,.063,.148],[x+.396,.403,.148],[x,.751,.148],i%2?navy:cream,tile);
        b.quad([x-.17,.403,.157],[x,.223,.157],[x+.17,.403,.157],[x,.583,.157],gold,tile);
      }
      b.box(0,.846,0,n*w+.87,.176,.43,chalk,ashlar);
    }
  }

  function kiosk(m,roof) {
    m.box(0,2.64,0,6.18,5.28,5.94,apricot,stucco);
    m.box(0,.38,0,6.42,.78,6.12,0xbd6e41,ashlar);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2).at(0,0,i%2?3.1:2.981);
      for(const x of [-1.76,0,1.76]){
        const door=x===0&&i!==2;
        arch(f,x,door?.12:1.29,0,door?1.31:1,door?3.84:2.56,chalk,door?walnut:navy,.18,.166,8);
        if(door){
          for(let j=-2;j<3;j++)face(f,j*.228,1.58,.024,.047,2.96,0x9e5733,M.wood);
          f.box(x,1.68,.112,.12,.19,.15,gold,M.metal);
        } else {
          face(f,x,2.39,.022,.088,2.19,teal,M.paint);
          face(f,x,2.62,.023,1,.084,teal,M.paint);
        }
      }
      f.box(0,4.64,.076,6.24,.42,.25,roof,tile);
      for(let j=-4;j<=4;j++) f.box(j*.676,4.97,.112,.26,.38,.38,walnut,M.wood);
    }
    m.box(0,5.26,0,7.25,.25,7.06,walnut,M.wood);
    hip(m,0,5.387,0,7.37,7.17,1.74,3.54,roof);
    for(const s of both)for(const d of both)
      beam(m,[s*3.67,5.398,d*3.55],[s*.12,7.15,0],.106,brass,M.metal,7);
    m.turn([[7.07,.36,brass],[7.38,.19,brass],[7.56,.311,gold],[8.167,.036,brass]],10,M.metal);
  }

  function streamer(m,world,h) {
    beam(m,[0,0,0],[0,h,0],.084,zinc);
    m.turn([[0,.32,slate],[.56,.24,zinc],[.73,.11,navy]],8,M.metal);
    const flag=world.move(m.at(0,h,0),t=>[0,0,0,.358*sin(t*.73),0,.053*sin(t*2.4)]);
    const rings=Array.from({length:7},(_,i)=>
      around(10,a=>[.83+.58*i,.04*sin(i*1.26)-i*i*.02+(.582-.058*i)*cos(a),
        (.582-.058*i)*sin(a),i%2?cream:signal]));
    for(let j=0;j<6;j++){
      const color=j%2?cream:signal;
      flag.skin(rings.slice(j,j+2).map(row=>row.map(([x,y,z])=>[x,y,z,color])),M.fabric);
    }
    for(let j=0;j<10;j+=2)beam(flag,[0,0,0],rings[0][j],.026,midnight,M.metal,4);
  }

  function landing(m,y) {
    m.box(0,.62,0,6.31,1.46,6.4,0x744634,M.wood);
    for(let i=0;i<16;i++)m.box(0,1.383,i*.391-2.96,6.72,.174,.379,i%2?cane:0xac6c3e,M.wood);
    for(const s of both)for(const z of [-2.84,.12,2.88]) {
      const b=m.at(s*3.12,0,z);
      b.turn([[-2,.247,0x443335],[1.76,.231,walnut],[1.84,.257,zinc],[1.99,.243,walnut]],8,M.wood);
      b.turn([[1.51,.252,black],[1.65,.262,black]],8,M.metal,false,false);
    }
    k.shore.stairs(m.at(0,1.47,-1.23),4.21,y-1.47,2.87);
    m.ladder(1.71,3.31,-.58,1.48);
  }

  // The colonnade is high enough to look over the dune on the opposite
  // bank. Its central stair cuts through two staggered retaining walls.
  function apron(m) {
    const h=2.406;
    m.box(0,.633,2.831,28.739,3.462,8.084,tuff,ashlar);
    m.box(0,2.355,2.831,28.972,.101,8.247,chalk,ashlar);
    for(const s of both){
      const b=m.at(7.434*s,0,6.884);
      b.box(0,.869,.551,10.837,2.607,1.347,0xc68049,ashlar);
      b.box(0,2.257,.648,11.31,.298,1.461,chalk,ashlar);
      for(let j=-2;j<3;j++){
        const f=b.at(j*2.091,0,1.219);
        arch(f,0,.351,.029,1.16,1.411,apricot,0x592d24,.139,.108,6);
        for(const x of [-.282,0,.282])face(f,x,.976,.049,.043,1.164,walnut,M.wood);
      }
      const corner=m.at(13.661*s,0,6.07);
      corner.turn([[-1.42,1.796,russet],[.393,1.596,russet],[1.943,1.517,tuff],
        [2.28,1.697,apricot],[h,1.623,chalk]],9,ashlar,false);
    }
    k.shore.stairs(m.at(0,0,10.986),4.193,h,4.117);
    return m.at(0,h,0);
  }

  function station(m,q,world){
    const beach=shelf(m,q,world,19.41,15.21,2.89);
    const deck=apron(beach);
    flight(m,world,-12.97,13.512,-4.36,1,5.71);
    flight(m,world,.32,14.67,4.87,0,7.14);
    flight(m,world,13.42,14.131,-1.47,2,5.81);
    arcade(deck.at(-.34,0,4.12),4,4.073,3.98);
    kiosk(deck.at(-11.39,0,2.86,-.155),0x0e7e88);
    kiosk(deck.at(10.73,0,3.29,.21),0xbb4e2f);
    const sign=deck.at(-.34,4.816,6.275);
    sign.box(0,.45,.147,8.72,1.48,.239,navy,M.paint);
    relief(sign.at(0,0,.27),"BALON",.932,lamp,M.paint,1.32);
    for(const s of both) {
      const f=sign.at(s*3.872,.45,.32);
      f.quad([-.379,0,0],[0,-.59,0],[.379,0,0],[0,.59,0],gold,M.paint);
      f.box(0,0,.037,.234,.231,.078,teal,M.paint);
    }
    for(const [x,z,r,h] of [[-6.73,-5.24,3.75,9.43],[2.89,-7.12,4.26,11.86],
      [7.88,-5.17,3.14,8.45],[-2.63,-8.84,2.72,6.41]])
      chimney(beach.at(x,0,z),q,r,h,r>4);
    streamer(deck.at(-7.15,5.298,4.3),world,5.921);
    landing(m.at(0,0,15.81),2.89);
    world.circle(m.at(0,0,15.84),3.29);
    for(const s of both){
      for(const [x,z,h] of [[6.37,9.34,3.15],[9.03,8.95,2.24],[4.02,10.73,1.68],[14.67,-2.27,2.99]])
        pear(beach.at(s*x,0,z,s*.26),q,h,h>3);
      for(const [x,z,h] of [[2.3,7.61,1.78],[3.4,7.09,1.67],[1.06,11.46,1.82]]) {
        adult((z>8?beach:deck).at(x*s,0,z,q(-1.8,1.8)),h,x>3?teal:s>0?red:cream,navy,s);
      }
      adult(deck.at(s*3.35,5.3,5.09,.28*s),1.72,s>0?navy:red);
    }
  }

  function shop(m,c) {
    for(const s of both) {
      beam(m,[s*2.9,0,1.98],[s*2.9,3.54,1.98],.124,walnut,M.wood);
      beam(m,[s*2.9,0,-1.98],[s*2.9,4.14,-1.98],.124,walnut,M.wood);
      beam(m,[s*2.9,3.54,1.98],[s*2.9,4.14,-1.98],.111,cane,M.wood);
    }
    beam(m,[-2.9,3.54,1.98],[2.9,3.54,1.98],.122,walnut,M.wood);
    m.box(0,.61,1.22,5.87,1.23,1.04,cane,M.wood);
    for(let i=0;i<9;i++){
      const x=-3.24+i*.72,col=i%2?cream:c;
      m.quad([x,3.54,2.1],[x+.72,3.54,2.1],[x+.72,4.18,-2.16],[x,4.18,-2.16],col,M.fabric);
      m.quad([x,3.26,2.12],[x+.72,3.26,2.12],[x+.72,3.54,2.1],[x,3.54,2.1],col,M.fabric);
      m.tri([x,3.26,2.12],[x+.36,2.96,2.14],[x+.72,3.26,2.12],col,M.fabric);
      const jar=m.at((i-4)*.617,1.22,1.28);
      jar.turn([[0,.18,russet],[.32,.314,col],[.51,.154,col],[.63,.179,apricot]],7,stucco);
    }
    adult(m.at(-.51,0,.32),1.81,cream,navy);
  }

  function caveField(m,q,i,world) {
    const b=shelf(m.at(0,0,0,[.18,-.21,.06,-.34,.11][i]),q,world,
      [13.58,13.69,13.44,12.81,13.37][i],[10.61,8.72,12.22,9.34,11.86][i],
      [1.73,2.82,1.34,3.18,2.31][i]);
    const stacks=[
      [[-4,-1,4.26,13.82],[2,-3,3.28,10.32],[6,1,2.52,6.42]],
      [[-6.02,0,3.61,9.24],[6.02,-.31,3.8,11.3]],
      [[-3.68,-4.41,3.48,10.86],[2.06,-4.71,2.74,7.44]],
      [[5.74,-2.43,3.72,13.08]],
      [[-6.43,-1.12,2.63,9.41],[6.73,-1.91,2.86,7.64]]
    ][i];
    for(const [x,z,r,h] of stacks)chimney(b.at(x,0,z),q,r,h,r>3.32);
    if(i===1){
      arcade(b,2,3.835,2.41);
      adult(b.at(-1.04,5.298,.42),1.71,red);
    }else if(i===2){
      shop(b.at(-4.11,0,1.67,-.23),teal);
      shop(b.at(3.28,0,1.87,.29),red);
      adult(b.at(.26,0,5.28,-2.62),1.66,navy,walnut,1);
    }else if(i===3){
      // Low circular cistern and a lofted canvas roof at a second launch site.
      const c=b.at(-2.31,0,-.17);
      c.turn([[-.32,3.64,russet],[.83,3.61,apricot],[1.16,3.82,chalk],[1.31,3.29,tuff]],16,ashlar,false,false);
      c.turn([[.89,3.56,teal],[1.02,3.58,teal]],16,M.glass);
      for(let j=0;j<10;j++){
        const d=c.at(0,0,0,j*TAU/10);
        beam(d,[0,1.14,3.411],[0,4.94,3.411],.146,walnut,M.wood);
        d.tri([-1.33,4.81,4.055],[1.33,4.81,4.055],[0,7.25,0],j%2?cream:red,M.fabric);
      }
      streamer(b.at(-7.12,0,-3.11),world,9.13);
    }else if(i===4){
      kiosk(b.at(0,0,-.94,.053),teal);
      adult(b.at(.96,0,3.87,.853),1.78,rose);
    }
    const garden=[
      [[-7,3,3.81],[-3,4.37,2.1],[2,3.72,5.86],[6.96,4.52,3.39]],
      [[-8.21,3.06,2.52],[-5,4.1,3.72],[6.08,4.1,4.55]],
      [[-8.52,-.9,4.61],[7.89,-1.93,5.67],[5.23,5.44,2.47],[-4.7,5.9,1.63]],
      [[3.89,3.11,5.43],[7.02,2.14,3.65],[-7,3.1,3.12]],
      [[-6.34,3.11,4.81],[6.81,3.6,4.09],[-2.71,5.13,2.59],[3.57,6.26,2.14]]
    ][i];
    for(const [x,z,h] of garden)pear(b.at(x,0,z,q(-.6,.6)),q,h,h>4.5);
  }

  atlas.add("fiesta",{
    main:station,shore:caveField,barrier:m=>balloonSign(m,1),emblem:m=>balloonSign(m,0),
    view:{distance:77,x:6.28,angle:-.255}
  });

  // 48 · Northern watch. Split vertical joints run through all the bands of
  // a column. The shaded faces of the ice meet under a cornice of blown snow.
  function pinnacle(m,q,h,r,lean) {
    const n=10, axis=q(0,TAU);
    const plan=around(n,(a,j)=>{
      const b=a+q(-.082,.082), depth=q(.82,1.109);
      return [cos(b)*depth,sin(b)*depth*.788,q(-.058,.061),q(.69,1.16),cos(axis+a)*.108];
    });
    const layers=[[-.17,1.14,0x296383],[.093,1.03,0x368aaa],[.182,.864,glacier],
      [.216,.887,0xa1e3fa],[.491,.796,0x4ab1cd],[.691,.704,0x8dd3ec],
      [.73,.741,0xc0eeee],[.87,.637,glacier],[.936,.58,frost],[.947,.699,snow],[1,.486,snow]];
    const rows=layers.map(([y,w,c])=>plan.map(([x,z,dip,light,tilt])=>{
      const shift=lean*y*r, v=r*w*q(.931,1.07);
      return [shift+x*v,h*(y+tilt*y+dip*.42),z*v,tint(c,light)];
    }));
    m.skin(rows.slice(0,9),M.ice,false);
    m.skin(rows.slice(8),M.snow);
    m.cap(rows.at(-1),[lean*r,h*1.013,0,snow],M.snow);
    // Small spalls on the exposed vertical arrises, under the snow lip.
    for(let i=0;i<n;i++) {
      const [x,y,z]=rows[9][i],w=q(.041,.109)*r;
      m.rod([x,y,z],[x+.026,y-h*q(.047,.214),z],w,.015,frost,M.ice,4);
      const a=rows[3][i],b=rows[7][i],c=rows[5][i];
      m.tri(a,b,[c[0]+.084*plan[i][0],c[1],c[2]+.086*plan[i][1]],i%2?frost:0x409cbe,M.ice);
    }
  }

  function spruce(m,q,h){
    m.rod([0,-.63,0],[.083,h*.97,0],h*.041,h*.017,walnut,M.wood,6);
    for(let j=0;j<5;j++) {
      const y=h*(.187+j*.156),r=h*(.228-j*.029);
      const rim=around(12,(a,i)=>{
        const v=i%2?q(.39,.73):q(.82,1.16);
        return [r*v*cos(a),h*(i%2?.052:q(-.064,.02)),r*v*sin(a)];
      });
      const row=(size,rise,c)=>rim.map(([x,offset,z])=>
        [x*size,y+offset*size+rise*r,z*size,c]);
      m.skin([row(.36,.22,0x163833),row(1,0,0x184137),row(.87,.187,0x2d594e)],M.leaf,false);
      const layer=[row(.96,.186,0x92bccb),row(.81,.476,snow),row(.136,1.26,snow)];
      m.skin(layer,M.snow);
      m.cap(layer.at(-1),[0,y+r*1.496,0,snow],M.snow);
    }
  }

  // Tilt a shallow paraboloid about the horizontal trunnions. Both faces
  // share a lip. External ribs continue back to the central slewing hub.
  function dish(m,w,mini=false) {
    const n=mini?18:32, count=mini?4:8, tilt=.318;
    const project=(x,y,z)=>[x*w,(y*cos(tilt)+z*sin(tilt))*w,(z*cos(tilt)-y*sin(tilt))*w];
    const p=(j,s,dz=0)=>{
      const a=TAU*j/n;
      return project(cos(a)*s,sin(a)*s*.635,.287*s*s+dz);
    };
    for(let j=0;j<n;j++){
      const front=j%2?0xb7d0de:0xd9edf3;
      const back=j%4<2?0x546a82:0x465b6e;
      for(const s of both) {
        const dz=s*.022;
        m.tri(project(0,0,dz),p(s>0?j:j+1,.99/count,dz),p(s>0?j+1:j,.99/count,dz),s<0?back:front,M.metal);
        for(let i=1;i<count;i++){
          const a=.99*i/count,b=.99*(i+1)/count;
          const c=i===count-1?(j%4<2?signal:snow):s<0?back:tint(front,1-.28*b);
          const ends=[p(j,a,dz),p(j,b,dz),p(j+1,b,dz),p(j+1,a,dz)];
          if(s<0)ends.reverse();
          m.quad(...ends,c,M.paint);
        }
      }
      m.quad(p(j,.99,-.022),p(j,.99,.022),p(j+1,.99,.022),p(j+1,.99,-.022),j%4<2?red:snow,M.metal);
      if(!mini) {
        if(j%(n/2)===0) {
          const light=p(j,.99);
          const marker=m.at(...light);
          marker.turn([[-.177,.172,red],[.145,.208,signal],[.279,.104,red]],8,M.light);
        }
        beam(m,p(j,.97,-.044),p(j+1,.97,-.044),w*.016,zinc);
        if(j%2===0) {
          beam(m,project(0,0,-.294),p(j,.96,-.046),.098,slate);
          beam(m,p(j,.96,-.046),p(j+2,.533,-.121),.074,zinc);
          beam(m,p(j,.533,-.121),p(j,.533,-.021),.085,slate);
          for(let t=0;t<4;t++)
            beam(m,p(j,.15+.21*t,.022),p(j,.36+.21*t,.022),.038,0x55738b,M.metal,4);
        }
      }
    }
    for(let i=0;i<4;i++){
      const from=p(n*(i+.5)/4,.951,.024), to=project(0,0,.737);
      beam(m,from,to,w*.0145,mini?navy:slate,M.metal,6);
    }
    for(const [z1,z2,r1,r2,c] of [[-.306,-.002,.155,.205,navy],[.626,.724,.139,.081,red],
      [.724,.821,.076,.068,black],[.817,.856,.068,.054,gold]]) {
      m.rod(project(0,0,z1),project(0,0,z2),r1*w,r2*w,c,M.metal,mini?9:18,true);
    }
    for(const s of both) {
      beam(m,[s*w*.178,-w*.714,0],[s*w*.178,-w*.038,-w*.124],w*.061,signal,M.paint,8);
      m.rod([s*.081*w,-w*.04,-w*.142],[s*.246*w,-w*.04,-w*.142],w*.111,w*.109,zinc,M.metal,10,true);
    }
    m.turn([[-w*.765,w*.319,navy],[-w*.723,w*.315,slate],[-w*.688,w*.275,signal]],12,M.metal,false);
  }

  function guard(m,w,c=snow,h=1.044) {
    const n=Math.ceil(w/1.82);
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,h*.5,0,.074,h,.077,c,M.metal);
    for(const y of [.48*h,h])m.box(0,y,0,w+.074,.076,.073,c,M.metal);
  }

  // Alternating stair flights, galvanised landings and a vertical service
  // riser sit inside four converging red and white lattice bents.
  function frame(m) {
    const levels=4, height=3.791;
    for(const s of both)for(const d of both) {
      const f=m.at(s*4.74,0,d*4.74);
      f.box(0,.29,0,1.5,1.06,1.5,slate,ashlar);
      f.box(0,.826,0,1.71,.19,1.71,snow,M.snow);
      f.box(0,.98,0,1.03,.15,1.03,black,M.metal);
      for(const a of both)for(const b of both)
        f.box(a*.388,1.077,b*.388,.114,.141,.114,zinc,M.metal);
    }
    for(let i=0;i<levels;i++) {
      const y=i*height,u=4.875-i*.457,v=u-.457;
      const c=i%2?signal:0xfff3dd;
      for(let j=0;j<4;j++) {
        const b=m.at(0,y,0,j*PI/2);
        b.rod([u,0,u],[v,height,v],.419,.387,c,M.paint,8);
        b.rod([v+.049,height-.396,v+.049],[v,height,v],.458,.453,slate,M.metal,8);
        for(const s of both) {
          beam(b,[s*u,.061,u+s*.129],[-s*v,height,v+s*.129],.138,c,M.paint,6);
          beam(b,[s*u,.12,u],[s*v,height,v],.06,slate);
          const shoe=b.at(s*v,height,v,s*.07);
          shoe.box(0,-.044,0,1.128,.558,.822,c,M.paint);
          for(const d of both)shoe.box(d*.322,.052,.432,.111,.111,.082,black,M.metal);
        }
        b.box(0,height-.02,v,v*2,.358,.412,c,M.paint);
        b.box(0,height+.189,v,v*2,.114,.48,snow,M.snow);
      }
      const f=m.at(0,y,0,i%2?PI:0);
      // The stair below finishes on the left of the next return.
      for(let j=0;j<19;j++) {
        const x=-2.08+(j+.5)*4.16/19, rise=(j+1)*height/19;
        f.box(x,rise-.079,1.38,.236,.153,1.093,zinc,M.metal);
        if(j%3===0)f.box(x,rise+.474,1.924,.062,1,.062,gold,M.paint);
      }
      for(const z of [.828,1.924])beam(f,[-2.08,-.08,z],[2.08,height-.08,z],.081,slate);
      beam(f,[-2.08,1.04,1.924],[2.08,height+1.04,1.924],.061,gold,M.paint);
      f.box(2.567,height-.144,0,1.061,.288,4.14,slate,M.metal);
      guard(f.at(3.091,height,0,PI/2),4.09,gold);
      f.box(2.62,height-.152,0,.196,.253,2*v,slate,M.metal);
      if(i===2)adult(f.at(2.47,height,-.43),1.81,signal,navy);
    }
    m.turn([[.14,.696,black],[15.3,.659,slate]],10,M.metal);
    for(let j=0;j<19;j++) {
      const y=.86+j*.762;
      m.turn([[y,.722,zinc],[y+.088,.723,zinc]],8,M.metal,false,false);
    }
  }

  function crossFlag(m,h,w) {
    m.rod([0,0,0],[0,h+.183,0],.109,.061,zinc,M.metal,7,true);
    const p=(i,j)=>[w*i/16,h-w*j/16-i*.017+.064*sin(i*.39),
      w*i*.00266*sin(i*.59+j*.16)];
    for(const [a,b] of [[0,4],[4,6],[6,10]])for(let i=0;i<16;i++)
      m.quad(p(i,b),p(i+1,b),p(i+1,a),p(i,a),a===4||i===5||i===6?0xffd21d:0x005899,M.flag);
  }

  function lookout(m,world) {
    frame(m);
    const cab=m.at(0,15.294,0);
    const tower=(rows,mat=M.paint)=>cab.turn(rows,12,mat,false,true,PI/12);
    tower([[-1.01,4.14,navy],[-.293,6.476,slate],[0,6.71,midnight],[.29,6.6,signal],[.46,6.541,snow]]);
    tower([[.46,4.317,navy],[.91,4.67,slate],[2.297,4.739,red],[2.472,4.849,signal]]);
    tower([[2.437,4.747,navy],[5.23,5.291,0x488194]],M.glass);
    tower([[5.147,5.47,navy],[5.296,5.939,slate],[5.67,5.932,signal],[5.862,5.82,snow],[6.79,3.748,snow]],M.snow);
    for(let i=0;i<12;i++){
      const f=cab.at(0,0,0,i*PI/6);
      guard(f.at(0,.442,6.198),3.297,snow);
      for(const s of both) {
        beam(f,[s*1.221,2.351,4.583],[s*1.381,5.22,5.133],.107,snow,M.paint);
        beam(f,[s*1.17,2.568,4.596],[s*1.328,5.114,5.111],.052,slate);
      }
      f.box(0,2.439,4.609,2.527,.143,.236,snow,M.paint);
      f.box(0,4.69,5.021,2.714,.091,.143,snow,M.paint);
      f.box(0,4.926,5.078,2.62,.279,.145,i%3?0x9ec9da:lamp,i%3?M.glass:M.light);
      if(i%3===0)relief(f.at(.027,1.137,4.563),"48",1.022,snow,M.paint,1.021);
      else {
        for(let j=-1;j<2;j++) {
          f.box(j*.57,1.71,4.557,.362,.436,.154,slate,M.metal);
          face(f,j*.57,1.716,4.643,.214,.271,0x233d55,M.glass);
        }
      }
      beam(f,[0,-2.14,2.78],[0,-.16,6.027],.137,signal,M.paint,6);
      if(i%2===0) {
        const light=f.at(0,.48,6.23);
        light.turn([[0,.087,slate],[1.247,.101,slate],[1.332,.176,black]],7,M.metal);
        light.turn([[1.33,.142,lamp],[1.632,.136,lamp],[1.701,.101,lamp]],7,M.light);
      }
    }
    cab.ladder(-.767,-4.841,.475,5.74);
    crossFlag(cab.at(-5.27,.45,2.758,PI-.266),5.978,4.721);
    adult(cab.at(2.372,.48,4.748,.634),1.798,signal,navy,1);
    adult(cab.at(3.532,.48,4.02,-.35),1.72,gold,navy);
    tower([[6.63,3.302,navy],[7.002,3.281,signal],[7.312,2.654,red],[7.441,2.543,zinc],[7.575,2.352,black]],M.metal);
    const radar=world.move(cab.at(0,13.43,0),t=>[0,0,0,-.79+t*.594]);
    dish(radar,7.867);
  }

  function antenna(m,world,h) {
    m.turn([[-.31,.538,slate],[.67,.421,zinc],[.743,.267,black]],8,M.metal);
    for(let j=0;j<6;j++){
      const y=h*j/6;
      m.rod([0,y,0],[0,y+h/6,0],.246-j*.023,.223-j*.023,j%2?signal:snow,M.paint,7,true);
    }
    for(const x of both){
      beam(m,[x*3.23,0,0],[0,h*.692,0],.039,zinc,M.metal,4);
      m.box(x*3.23,.164,0,.66,.42,.71,slate,M.metal);
      beam(m,[0,h*.77,0],[2.52*x,h*.77,0],.091,slate);
      for(const d of [1.32,2.37])beam(m,[x*d,h*.726,0],[x*d,h*.89,0],.063,snow,M.paint);
    }
    const a=world.move(m.at(0,h,0),t=>[0,0,0,t*2.36]);
    for(let i=0;i<3;i++){
      const b=a.at(0,0,0,i*TAU/3);
      beam(b,[0,0,0],[1.246,0,0],.062,black);
      b.rod([1.252,0,-.231],[1.252,0,.058],.132,.367,signal,M.paint,9);
      b.rod([1.252,0,.057],[1.252,0,.168],.367,.414,snow,M.paint,9,true);
    }
    a.turn([[-.056,.164,black],[.31,.198,signal],[.476,.127,red]],8,M.light);
  }

  function hut(m,c) {
    m.box(0,.27,0,5.942,.791,7.311,slate,rubble);
    m.box(0,2.141,0,5.842,3.09,7.215,c,M.wood);
    for(const s of both) {
      const f=m.at(0,0,3.613*s,s>0?0:PI);
      f.tri([-2.92,3.67,0],[2.92,3.67,0],[0,5.74,0],c,M.wood);
      for(let j=-7;j<=7;j++){
        const rise=4.784-.246*abs(j);
        f.box(j*.364,.65+rise/2,.016,.058,rise,.056,tint(c,.772),M.wood);
      }
      f.box(-1.06,1.917,.081,1.396,2.68,.125,snow,M.wood);
      f.box(-1.06,1.854,.154,1.108,2.531,.069,navy,M.wood);
      face(f,-1.06,2.517,.195,.774,.65,lamp,M.light);
      windowBay(f,1.081,2.251,.072,1.263,1.425,snow,0xffcb71);
      windowBay(f,0,4.282,.069,.778,.693,snow,navy,false);
      const g=m.at(s*2.937,0,0,s*PI/2);
      for(const x of [-2.161,0,2.161])windowBay(g,x,2.298,.036,1.382,1.356,snow,0xffbb60);
      g.box(0,3.624,.135,7.985,.324,.545,navy,M.wood);
      m.quad([3.339*s,3.622,4.024*s],[3.339*s,3.622,-4.024*s],[0,5.943,-4.024*s],[0,5.943,4.024*s],snow,M.snow);
      for(const d of both){
        beam(f,[d*3.38,3.586,.414],[0,5.938,.414],.147,snow,M.wood,5);
        f.box(d*2.871,2.13,.027,.194,3.22,.177,snow,M.wood);
      }
    }
    m.box(1.448,5.648,-1.43,.809,2.41,.917,slate,ashlar);
    m.box(1.448,6.846,-1.43,1.1,.221,1.203,snow,M.snow);
    for(let j=0;j<4;j++)m.box(-1.06,j*.157+.082,4.504-.21*j,1.719,.172,.252,snow,M.snow);
  }

  function base(m,q,world){
    const deck=shelf(m.at(0,0,-1.11),q,world,19.012,14.48,3.147,true);
    lookout(deck.at(-1.91,0,.029,-.141),world);
    antenna(deck.at(10.03,0,-4.613),world,15.815);
    hut(deck.at(9.262,0,2.713,.318),0x982e27);
    landing(m.at(-1.29,0,13.847),3.147);
    world.circle(m.at(-1.29,0,14.65),3.19);
    for(const [x,z,r,h] of [[-12.14,-4.61,3.58,12.41],[-13.73,.14,2.71,7.41],[-10.719,3.93,2.768,5.121],
      [3.71,-8.686,2.871,9.21],[13.93,-.62,2.671,6.083],[-8.26,7.586,2.241,4.278]])
      pinnacle(deck.at(x,0,z,q(-.43,.53)),q,h,r,q(-.43,.22));
    for(const [x,z,h] of [[-10.87,-.779,8.52],[-8.784,1.962,7.416],[-11.46,6.24,5.671],
      [6.97,-3.873,6.46],[2.66,8.41,3.85],[12.863,4.74,5.71],[-6.644,-7.219,6.714],[.746,-7.42,8.697]])
      spruce(deck.at(x,0,z),q,h);
    for(const s of both){
      const f=deck.at(-1.29+3.99*s,0,8.683);
      guard(f,3.26,slate);
      adult(f.at(0,0,-.643,-.21*s),1.81,s<0?signal:gold,navy,s);
    }
  }

  function iceBridge(m,q){
    // Sweep a cracked, snow-capped lintel between the two grounded pillars.
    const rows=Array.from({length:18},(_,i)=>{
      const x=-6.48+i*.764, base=8.536-.112*x*x+q(-.29,.226);
      const t=10.724+q(-.26,.53)-x*.11, d=q(1.411,2.273);
      return [[x,base,-.83*d,glacier],[x,base,.86*d,0x337597],
        [x,base+.741,d,0x70cced],[x,t-.21,d*.761,frost],
        [x,t,d*.921,snow],[x,t+.737,d*.414,snow],
        [x,t+.531,-d*.61,snow],[x,t-.245,-d*.986,glacier]];
    });
    m.skin(rows,M.ice,false);
    for(const rim of [rows[0],rows.at(-1)]) {
      const center=[rim[0][0],(rim[0][1]+rim[5][1])*.5,0];
      for(let i=0;i<rim.length;i++)m.tri(rim[i],rim[(i+1)%rim.length],center,glacier,M.ice);
    }
    for(const row of rows){
      const [x,y,z]=row[2];
      m.rod([x,y,z-.146],[x+.038,y-q(.69,2.141),z-.086],q(.11,.34),.018,frost,M.ice,5);
    }
  }

  function seal(m,s) {
    // Whiskered head raised above the chest, the rear flippers splayed.
    const coat=0x5b625e;
    m.turn([[-.064,.647,slate,0,0,.717],[.341,1.22,coat,0,0,.412],
      [.57,.76,0x8c938f,.416,0,.579],[.786,.283,zinc,.743]],9,M.matte);
    const head=m.at(.993,.717,.012,.347*s);
    head.turn([[-.411,.161,coat],[-.064,.385,coat],[.251,.31,0xa0a798],[.342,.17,zinc]],8,M.matte);
    for(const d of both) {
      head.box(.223,.092,.218*d,.074,.071,.089,midnight,M.glass);
      m.rod([.51,.316,d*.231],[.071,.041,d*.765],.209,.09,coat,M.matte,6,true);
      m.rod([-.93,.24,.086*d],[-1.463,.176,.269*d],.123,.191,slate,M.matte,6,true);
    }
    beam(head,[.19,-.017,0],[.419,-.013,0],.109,slate,M.matte,7);
    head.box(.411,.062,0,.086,.091,.131,black);
  }

  function iceCoast(m,q,i,world){
    const deck=shelf(m.at(0,0,0,[-.1,.28,-.43,.097,.225][i]),q,world,
      [13.48,12.67,13.43,13.58,12.53][i],[8.93,11.67,9.52,10.45,12.86][i],
      [2.41,1.72,2.37,1.08,3.575][i],true);
    const crags=[
      [[-6.948,0,3.832,13.741],[6,0,3.229,11.726],[-8.26,2.54,2.047,7.412],[8,1.23,1.675,5.62]],
      [[-5.73,-3.15,3.462,11.46],[-6.56,.127,2.16,7.253],[5.342,-4.333,2.671,8.35]],
      [[3,-2.61,4.417,14.31],[8.45,-1.61,2.603,10.138],[6.26,3.41,2.293,6.127]],
      [[-5.41,-2.233,4.13,13.981],[.436,-4.521,3.726,11.745],[5.418,-3,3.21,8.957],
        [-8.71,.96,2.418,6.877],[7.79,1.378,2.325,7.131]],
      [[-4.652,-3.161,4.485,11.873],[-7.172,-.781,2.675,7.713],[3.484,-6.544,2.731,8.914]]
    ][i];
    for(const [x,z,r,h] of crags)pinnacle(deck.at(x,0,z,q(-.48,.35)),q,h,r,q(-.268,.294));
    if(i===0)iceBridge(deck,q);
    if(i===1){
      hut(deck.at(.78,0,.407,-.18),0xb33222);
      crossFlag(deck.at(4.861,0,1.64,.42),10.294,3.666);
    }
    if(i===2){
      antenna(deck.at(-3.728,0,.171),world,14.722);
      const d=deck.at(-4.36,0,3.477);
      d.box(0,1.17,0,5.42,2.43,2.62,signal,M.paint);
      d.box(0,2.432,0,5.571,.25,2.78,snow,M.snow);
      for(let j=0;j<12;j++)face(d,.22+.181*j,1.21,1.313,.083,1.862,navy);
      windowBay(d,-1.47,1.21,1.329,1.224,1.721,snow,midnight);
      adult(d.at(3.627,0,1.11,-.994),1.81,gold);
    }
    if(i===3){
      for(const [x,z,a] of [[-5.227,1.541,-.542],[-2.473,3.312,.378],
        [4.23,2.571,2.937],[.723,4.822,-1.258],[2.645,1.174,-.426]])
        seal(deck.at(x,0,z,a),x<0?-1:1);
    }
    if(i===4){
      const light=deck.at(1.217,0,.913);
      light.turn([[0,2.143,slate],[1.618,1.831,0x75889d],[1.896,1.878,zinc],[2.121,1.53,red],
        [4.744,1.34,red],[4.776,1.34,snow],[7.07,1.153,snow],[7.104,1.153,red],
        [8.037,1.079,red],[8.314,1.916,slate],[8.521,1.93,snow]],12,M.paint,false);
      light.turn([[8.52,.953,navy],[8.711,.945,navy],[10.187,.945,navy],[10.343,1.24,black],[10.972,.174,signal]],10,M.metal,false);
      for(let j=0;j<10;j++){
        const f=light.at(0,0,0,TAU*j/10+PI/10);
        guard(f.at(0,8.532,1.736),1.126,navy);
        face(f,0,9.452,.923,.496,1.402,lamp,M.light);
      }
      light.ladder(0,1.947,.218,8.54);
    }
    const trees=[[[8.67,-2.62,6.937],[-5.19,3.74,5.183]],[[6.51,-.293,9.084],[7.154,3.26,6.651],[-4.916,4.3,5.398]],
      [[-7.721,-1.569,5.779],[.154,-1.25,8.783]],[],[[-3.156,3.418,5.684],[5.328,2.73,6.992],[6.592,-2.432,9.618]]][i];
    for(const [x,z,h] of trees)spruce(deck.at(x,0,z),q,h);
  }

  function radarMark(m) {
    for(let i=0;i<4;i++){
      const b=m.at(0,0,0,i*PI/2);
      b.rod([1.943,0,1.943],[1.068,3.068,1.068],.263,.188,signal,M.paint,6);
      b.box(1.943,.18,1.943,.756,.394,.781,navy,M.metal);
      beam(b,[-1.835,.219,1.835],[1.071,3.044,1.071],.113,zinc);
      beam(b,[1.835,.219,1.835],[-1.071,3.044,1.071],.113,zinc);
      b.box(0,2.92,1.083,2.411,.27,.273,snow,M.paint);
    }
    m.turn([[2.876,1.843,navy],[3.151,1.741,red],[3.472,1.478,navy]],10,M.metal);
    dish(m.at(0,6.67,0,-.191),4.247,true);
  }

  // A sextant with a divided limb, sliding index arm, telescope, smoked
  // sunshades, horizon mirror and a fine adjustment screw.
  function sextant(m) {
    const limb=(j,r,z)=>[r*sin(j*.036),9.14-r*cos(j*.036),z];
    for(let i=-16;i<16;i++){
      const row=(j)=>[limb(j,8.192,.299),limb(j,8.216,-.299),limb(j,9.023,-.299),limb(j,9.023,.299)];
      const a=row(i),b=row(i+1);
      for(let j=0;j<4;j++)m.quad(a[j],b[j],b[(j+1)%4],a[(j+1)%4],j%2?brass:gold,M.metal);
      if(i===-16)m.quad(...a,brass,M.metal);
      if(i===15)m.quad(...b,brass,M.metal);
      beam(m,limb(i,6.823,0),limb(i+1,6.823,0),.154,brass,M.metal,5);
      for(const s of both){
        beam(m,limb(i,8.331,s*.324),limb(i,i%4?8.575:8.937,s*.324),.037,black,M.paint,4);
      }
    }
    for(const s of both){
      beam(m,[0,9.142,0],limb(15*s,8.876,0),.342,gold,M.metal,8);
      beam(m,[0,9.052,0],limb(8*s,6.932,0),.171,brass,M.metal,6);
      beam(m,limb(5*s,4.131,0),limb(13*s,6.869,0),.141,gold,M.metal,6);
      m.rod([0,9.144,0],[0,9.144,.511*s],.854,.771,brass,M.metal,14,true);
      m.rod([0,9.144,.504*s],[0,9.144,.674*s],.438,.342,gold,M.metal,10,true);
    }
    beam(m,[-.267,9.146,.413],limb(-6,9.03,.451),.212,navy,M.metal,8);
    m.box(-1.921,.644,.423,1.436,.811,.726,brass,M.metal);
    m.rod([-1.442,.721,.51],[-.367,.721,.51],.248,.242,black,M.metal,8,true);
    for(const x of [-.863,-.624])beam(m,[x,.721,.51],[x+.107,.721,.51],.31,gold,M.metal,8);
    m.box(2.127,6.142,.113,1.077,1.26,.907,brass,M.metal);
    for(const x of [.611,1.084,1.557])m.box(x,6.393,.017,.19,1.219,.881,teal,M.glass);
    for(const [x,r,c,d] of [[-4.917,.384,black,.47],[-4.435,.504,brass,.243],[-4.19,.462,navy,3.467],[-.714,.57,gold,.36],[-.35,.482,0x45afd6,.052]])
      m.rod([x,6.541,0],[x+d,6.541,0],r,r,c,c===navy?M.paint:M.metal,10,true);
  }

  atlas.add("watch",{
    main:base,shore:iceCoast,barrier:radarMark,emblem:sextant,
    view:{distance:69,x:1.55,angle:-.783}
  });
})();
