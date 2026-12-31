(() => {
  "use strict";

  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, mix } = k;
  const { atlas, both, ashlar, rubble, turf, brick, tile, face, ledge, adult } = k.shore;
  const { cos, sin, PI } = Math;
  const bark = 0x603e2b, log = 0x9f542d, honey = 0xdd944e, birch = 0xffe6ae, ink = 0x252f35;
  const lichen = 0x789244, fir = 0x25654b, red = 0xbb3324, jade = 0x239083;
  const ore = 0xb85b36, patina = 0x389378, iron = 0x35434b, steel = 0x72828a, amber = 0xf6a428;
  const rust = 0x9a3e26, brass = 0xe58941, safety = 0xffc545, rope = 0x243339;
  const rail = (m,a,b,r,c,mat=M.metal) => m.rod(a,b,r,r,c,mat,5);

  // The cut runs across the rock, so a vein can fork, pinch out or
  // reappear on the next exposed face. The upper shelf carries the mine.
  function bed(m,q,world,w,d,h,cut=false,phase=0) {
    const n=w>16?52:32, rays=[];
    for(let i=0;i<n;i++) {
      const a=i*TAU/n, f=cos(a), s=sin(a);
      const withSpur=w<16;
      const width=.946+(withSpur?.079:.045)*cos(3*a+phase)+.043*sin(5*a-phase)+q(-.033,.027);
      const ledge=sin(2*a+.2*phase)*.091+cos(5*a+phase)*.058+q(-.043,.05);
      const vein=Math.max(.006,.088+.098*sin(3*a-phase)+q(-.053,.054));
      rays.push({f,s,width,ledge,vein,light:q(.77,1.123),rough:q(-.026,.028)});
    }
    const row=(y,r,c,tilt=1,line=0,rough=1)=>rays.map(p=>{
      const scale=r+rough*(p.width-.946+p.rough*line);
      return [p.f*w*scale, y+h*(p.ledge*tilt+p.vein*line),p.s*d*scale,tint(c,p.light)];
    });
    const tide=row(0,.944,cut?0x63372a:0x575545,.15);
    const roof=row(h,.799,cut?0xb9744b:lichen,0,0,0);
    const rows=[row(-3.8,.924,0x303a38,0),row(-.41,.949,0x403f34,.14),tide];
    if(cut) {
      rows.push(row(h*.183,.926,0x935432,.52),row(h*.342,.884,ore),
        row(h*.368,.892,0xcf8451),row(h*.419,.893,0x285652),
        row(h*.425,.897,patina,1,.6),row(h*.435,.881,0x82c4a0,1,.82),
        row(h*.462,.878,0x884331,1,.86),row(h*.677,.866,ore,.58,.21),
        row(h*.703,.844,0x64382d,.58,.2),row(h*.734,.864,0xb05d3a,.58,.21),
        row(h*.913,.829,0xdb8a53,.32,0,.49));
    }else{
      rows.push(row(h*.228,.922,0x988362,.47),row(h*.376,.902,0xb6a578,.77),
        row(h*.48,.897,0x645f52,.92),row(h*.756,.864,0x858674,.69),
        row(h*.847,.843,0x667835,.35,0,.62));
    }
    m.skin(rows,cut?M.rock:rubble,false);
    m.skin([rows.at(-1),roof],cut?M.rock:turf,!cut);
    m.cap(roof,[0,h,0,cut?0xc68851:0x8c9649],cut?M.sand:turf);
    world.shoreline(m,tide,Math.min(w,d),1);
    // Talus extends slightly past the surf. The lake leaves bands of
    // exposed shingle between rushes, broken driftwood and granite.
    for(let i=0;i<n;i+=3) {
      const [x,,z]=tide[i], r=q(.41,.96), v=q(.36,.91)*Math.min(2.5,h);
      const c=cut?(i%4?ore:patina):0x928e79;
      const stone=m.at(x*.967,0,z*.966,q(0,TAU));
      stone.turn([[-1.7,r,ink],[v*.27,r,tint(c,.73)],[v,r*.58,c,r*.194,0,.74]],6,M.rock,false);
      if(!cut&&i%2) {
        for(let l=0;l<14;l++) {
          const u=q(-.78,.78), dz=q(-.74,.74), rise=q(.54,1.5);
          const tip=[u+q(-.32,.37),rise,dz+q(-.3,.42)];
          stone.tri([u-.125,-.29,dz],[u+.125,-.23,dz+.13],tip,l%2?0xa9ad3f:0x5e8033,M.leaf);
        }
      }
    }
    return m.at(0,h,0);
  }

  // A whorl has separated horizontal fans, with each ventral edge
  // drooping under a spray of lighter needles and each stem visible below.
  function cedar(m,q,h,w,old=false) {
    const b=w*.117, c=mix(fir,0x668032,q(.03,.56)), lean=q(-.12,.14)*w;
    m.turn([[-.44,b*1.83,bark],[.07*h,b*1.21,0x70472e],[.38*h,b*.89,bark,lean],
      [.73*h,b*.61,0x74452b,lean*.71],[h*.961,b*.12,bark,lean*1.47]],old?9:6,M.wood,false);
    for(let j=0;j<(old?7:4);j++) {
      const root=m.at(0,0,0,j*2.39);
      root.rod([0,h*.124,0],[b*q(1.7,3.8),-.122,.21],b*.65,.063,bark,M.wood,4);
    }
    const n=old?22:17, a0=q(0,TAU);
    for(let i=0;i<n;i++) {
      const u=i/(n-1), angle=a0+2.406*i+q(-.21,.2);
      const y=h*(.308+.608*u)+q(-.026,.026)*h;
      const length=w*q(.76,1.01)*(1-.59*u**3), x=length*.68;
      const a=m.at(lean*(.89+.31*u),y,0,angle);
      const rise=q(.019,.084)*h, top=rise+(.046+.019*u)*h;
      const col=tint(c,q(.77,1.14)+u*.28);
      a.rod([-.14*w,0,0],[x,rise*.55,0],b*.46,b*.137,bark,M.wood,5);
      const point=(j,r,y,gain)=>{
        const t=TAU*j/7;
        return [x+cos(t)*length*.529*r,y,sin(t)*length*.493*r,tint(col,gain)];
      };
      const rim=Array.from({length:7},(_,j)=>point(j,q(.81,1.11),rise+q(-.019,.011)*h,q(.72,.93)));
      const bud=Array.from({length:7},(_,j)=>point(j,q(.366,.73),top+q(-.02,.011)*h,q(1,1.26)));
      a.skin([rim,bud],50);
      a.cap(rim,[x,rise*.49,0,tint(col,.56)],50,true);
      a.cap(bud,[x*.91,top+.018*h,0,tint(col,1.15)],50);
      if(old)for(let j=0;j<7;j++) {
        const [rx,ry,rz]=rim[j], tip=point(j+.25,1.137,ry-h*.038,.87);
        a.tri(bud[j],tip,rim[(j+1)%7],tint(col,.963+j*.018),50);
        a.tri([rx,ry,rz],tip,bud[j],tint(col,.764),50);
      }
    }
  }

  function thicket(m,q,r) {
    m.turn([[-.41,r*.61,bark],[r*.14,r*.59,0x6a7160],[r*.419,r*.474,0x8e8a70,.18],
      [r*.466,r*.29,0x9ca846,.225]],6,M.rock,false);
    for(let i=0;i<15;i++) {
      const angle=2.394*i, l=r*q(.421,1.118), h=r*q(.243,.813);
      const a=m.at(cos(angle)*l*.69,0,sin(angle)*l*.69,-angle);
      const c=i%3?0x839d3e:0xb39f36;
      const start=[-.1,-.199,0], tip=[l*.413,h,0], bend=[l*.211,h*.717,0];
      for(const s of both) {
        const edge=[l*.143,h*.571,s*l*.196];
        a.tri(start,bend,edge,tint(c,.735),M.leaf);
        a.tri(edge,bend,tip,c,M.leaf);
      }
    }
  }

  function cabinWindow(m,x,y,z,w,h,panes) {
    ledge(m,x,y,z,w+.32,h+.29,.113,bark,M.wood);
    face(m,x,y,z+.124,w,h,0x386677,51);
    for(let j=0;j<panes;j++) {
      const u=x-w/2+w*(j+.5)/panes;
      face(m,u,y-.113*h,z+.139,w/panes-.112,h*.68,j%3?0xffbe66:0xf7df96,51);
      face(m,u,y+.332*h,z+.135,w/panes-.112,h*.204,0x77989c,M.glass);
    }
    for(const s of both) {
      ledge(m,x+s*(w*.5+.037),y,z+.111,.139,h+.25,.153,birch,M.wood);
      ledge(m,x,y+s*(h*.5+.036),z+.113,w+.45,.137,.201,birch,M.wood);
    }
    ledge(m,x,y+.226*h,z+.131,w,.109,.066,honey,M.wood);
    for(let i=1;i<panes;i++)ledge(m,x+w*(i/panes-.5),y,z+.134,.096,h,.085,honey,M.wood);
  }

  // Steep cedar shake roofs. Each course laps the lower one and has
  // its own drip edge. The log ends alternate at the saddle notches.
  function cottage(m,q,s) {
    const roof=s<0?0x2a6158:0x813a2a, wall=s<0?0xb36838:0xa9542b;
    m.box(0,.671,0,9.73,1.94,9.2,0x877968,rubble);
    m.box(0,4.114,0,9.4,5.13,9.1,bark,M.wood);
    for(let j=0;j<13;j++)for(const side of both) {
      const y=1.793+.4*j;
      const a=m.at(0,0,0,side>0?0:PI), l=j%2?.27:.087;
      const c=tint(wall,q(.854,1.14));
      a.rod([-4.94-l,y,4.55],[4.94+l,y,4.55],.236,.236,c,M.wood,8,true);
      a.rod([4.7,y,-4.88+l],[4.7,y,4.88-l],.234,.234,tint(c,.887),M.wood,8,true);
      a.rod([4.7,y,4.87-l],[4.7,y,4.921-l],.179,.179,honey,M.wood,8,true);
    }
    const eave=5.03, peak=16.09, span=6.429;
    for(const side of both) {
      const f=m.at(0,0,0,side>0?0:PI);
      f.tri([-4.79,6.53,4.637],[4.79,6.53,4.637],[0,peak,4.637],wall,M.wood);
      for(let j=0;j<=22;j++) {
        const x=(j-11)*.4, h=9.39-1.715*Math.abs(x);
        ledge(f,x,6.566+h/2,4.636,.383,h,.047,tint(wall,q(.936,1.27)),M.wood);
      }
      for(const dir of both) {
        cabinWindow(f,dir*2.739,3.918,4.817,2.38,2.536,2);
        // Struts and king post carry the large gable truss.
        rail(f,[dir*4.416,6.72,5.156],[dir*.099,13.91,5.156],.17,honey,M.wood);
        rail(f,[dir*2.249,10.895,5.139],[0,8.991,5.139],.105,birch,M.wood);
        rail(f,[dir*span,eave,6.61],[0,peak,6.61],.266,birch,M.wood);
        rail(f,[dir*span,4.89,6.34],[0,peak-.187,6.34],.282,bark,M.wood);
        if(side>0) {
          rail(f,[dir*4.25,1.21,6.49],[dir*4.25,8.76,6.49],.235,bark,M.wood);
          rail(f,[dir*4.25,4.869,6.49],[dir*2.948,6.299,6.49],.16,honey,M.wood);
        }
      }
      f.box(0,6.49,4.925,10.69,.404,.521,bark,M.wood);
      f.box(0,12.827,4.953,.27,5.82,.33,birch,M.wood);
      cabinWindow(f,0,8.742,4.701,4.657,3.154,4);
      // The centre fanlight is fitted to the shrinking gable.
      f.tri([-1.935,10.772,4.706],[1.935,10.772,4.706],[0,14.07,4.706],0xfac673,51);
      for(const dir of both)rail(f,[dir*1.987,10.741,4.783],[0,14.147,4.783],.11,birch,M.wood);
      ledge(f,0,3.253,4.82,1.982,3.461,.188,ink,M.wood);
      for(let j=-2;j<=2;j++)ledge(f,j*.31,3.237,4.998,.287,3.156,.069,j%2?jade:0x2a6a64,M.wood);
      face(f,0,4.041,5.077,1.191,.936,0xf5c479,51);
      ledge(f,-.527,3.112,5.08,.14,.167,.206,brass,M.metal);
      const wallFace=m.at(0,0,0,side*PI/2);
      for(const x of [-2.27,2.27])cabinWindow(wallFace,x,3.757,4.963,2.181,2.22,2);
      const edge=(u,z,v=0)=>[side*u*span,peak-u*(peak-eave)+v,z];
      for(let j=0;j<22;j++) {
        const lo=(j+1)/22,hi=j/22, col=tint(roof,q(.862,1.132));
        const points=[edge(lo,6.53,.168),edge(lo,-5.641,.168),edge(hi,-5.641),edge(hi,6.53)];
        m.quad(...(side<0?points.reverse():points),col,tile);
        m.quad(edge(lo,6.53,.168),edge(lo,-5.641,.168),edge(lo,-5.641),edge(lo,6.53),tint(roof,.654),tile);
      }
      rail(m,edge(1,6.618),edge(1,-5.722),.235,bark,M.wood);
      for(let z=-5.4;z<6.56;z+=1.17)rail(m,edge(.27,z,-.11),edge(1.023,z,-.11),.116,bark,M.wood);
    }
    rail(m,[0,peak+.166,-5.72],[0,peak+.166,6.694],.24,honey,M.wood);
    const hearth=m.at(s*2.93,0,-1.777);
    hearth.box(0,8.19,0,1.36,16.3,1.64,0x73554b,brick);
    for(let j=0;j<3;j++)hearth.box(0,15.683+.394*j,0,1.57,.176,1.813,j===1?rust:0xab8160,ashlar);
    hearth.box(0,16.744,0,1.136,.439,1.359,ink,M.metal);
    hearth.box(0,17.011,0,1.679,.156,1.773,steel,M.metal);
    // Veranda with open stair, spindles and side balustrades.
    m.box(0,1.317,6.08,10.68,.46,3.36,bark,M.wood);
    for(let j=0;j<11;j++)m.box(0,1.561,4.964+.258*j,10.645,.089,.242,tint(honey,q(.81,1.03)),M.wood);
    for(let i=0;i<8;i++)m.box(0,1.476-.19*i,7.903+.274*i,2.233,.235,.309,log,M.wood);
    for(const side of both) {
      for(let j=0;j<9;j++) {
        const x=side*(1.254+j*.493);
        m.box(x,2.154,7.458,.149,1.118,.137,birch,M.wood);
      }
      m.box(side*3.212,2.762,7.458,4.155,.162,.277,bark,M.wood);
      for(const x of [1.223,5.176])m.box(x*side,1.459,7.461,.271,3.051,.275,log,M.wood);
      rail(m,[side*1.205,2.661,7.478],[side*1.205,1.014,9.915],.093,bark,M.wood);
      m.box(side*1.211,.536,9.901,.18,1.093,.165,honey,M.wood);
    }
  }

  function roundel(m,x,y,z,r,c,depth=.104) {
    m.rod([x,y,z],[x,y,z+depth],r,r*.955,c,M.wood,12,true);
  }

  // Painted relief is cut into a solid cedar spar. The crest has a
  // projecting beak, stepped primaries and individual feather inlays.
  function crest(m) {
    const dark=0x39211d, cream=0xffedb6;
    m.turn([[-.62,1.94,dark],[.62,1.97,bark],[1,1.51,honey],[1.3,1.423,ink],
      [5.92,1.322,log],[6.687,1.483,dark],[7.2,1.302,red],
      [11.77,1.274,honey],[12.33,1.477,dark],[12.771,1.342,jade],
      [17.325,1.116,log],[18.54,1.417,bark],[20.26,1.46,red],
      [21.183,1.625,dark],[22.399,1.178,cream],[22.738,.917,honey]],12,M.wood,false);
    for(const yaw of [0,PI]) {
      const f=m.at(0,0,0,yaw);
      for(let j=0;j<3;j++) {
        const y=2.081+5.556*j, r=1-.06*j, col=[red,jade,red][j];
        const nose=f.at(0,y,1.27*r);
        nose.turn([[.13,1.336*r,dark,0,-.339,.614],[.269,1.428*r,col,0,-.267,.56],
          [1.01,1.527*r,col,0,-.217,.568],[1.224,1.342*r,dark,0,-.234,.514]],9,M.wood,false);
        for(let l=-3;l<=3;l++)face(nose,l*.248,.69,.693-.022*l*l,.193,.405,cream,M.wood);
        nose.turn([[1.004,.148,ink,0,1.036],[1.561,.489,honey,0,.691],
          [2.91,.307,birch,0,.276]],6,M.wood,false);
        for(const s of both) {
          const eye=f.at(.747*s*r,y+2.227,.97*r,s*.372);
          for(const [z,siz,c] of [[0,.917,dark],[.27,.721,col],[.411,.516,cream],[.514,.321,ink]])
            roundel(eye,0,0,z,siz*r,c,z?.155:.31);
          roundel(eye,-s*.098,.115,.677,.096,cream,.044);
          nose.rod([0,2.964,.37],[s*1.697,3.586,-.056],.261,.394,dark,M.wood,6,true);
          nose.rod([0,3.267,.374],[s*1.651,3.814,-.092],.135,.194,col,M.wood,6,true);
        }
      }
      for(const s of both) {
        roundel(f,.738*s,21.278,1.131,.758,ink,.264);
        roundel(f,.738*s,21.278,1.394,.564,cream);
        roundel(f,.681*s,21.264,1.502,.327,jade);
        roundel(f,.681*s,21.264,1.608,.182,ink);
        if(!yaw)f.rod([s*.339,22.367,0],[s*1.866,23.614,0],.676,.143,dark,M.wood,7,true);
      }
      const beak=f.at(0,19.079,1.157);
      beak.turn([[.19,.084,dark,0,1.539],[.581,.326,brass,0,1.564],
        [1.255,.811,amber,0,.754,1.435],[1.83,.412,honey,0,.376]],7,M.wood,false);
    }
    for(const s of both) {
      const p=m.at(0,0,0,s>0?0:PI);
      p.rod([.81,19.357,0],[7.873,21.513,0],.685,.341,dark,M.wood,7,true);
      for(let i=0;i<8;i++) {
        const x=1.357+i*.831, y=19.537+i*.264, end=y-3.68+.267*i;
        const quill=p.at(x,end,0);
        const h=y-end;
        quill.turn([[0,.111,dark,.624],[h*.267,.449,ink,.459,0,.694],
          [h*.578,.513,i%2?jade:red,.19,0,.654],[h,.448,cream,0,0,.819],
          [h+.272,.383,honey,0,0,.677]],6,M.wood,false);
        for(const side of both) {
          const fr=quill.at(0,0,0,side>0?0:PI);
          fr.rod([side*.42,h*.246,.285],[0,h-.19,.339],.059,.119,cream,M.wood,5);
          roundel(fr,side*.071,h-.47,.277,.253,dark);
          roundel(fr,side*.071,h-.47,.384,.128,jade);
        }
      }
    }
  }

  function jetty(m,q,len,h,width) {
    const n=Math.ceil(len/.33);
    for(let i=0;i<n;i++)m.box(0,h-.106,(i+.5)*len/n,width,.212,len/n-.018,tint(honey,q(.69,1)),M.wood);
    for(const s of both) {
      const x=s*(width*.5-.269);
      m.box(x,h-.324,len*.5,.293,.311,len,bark,M.wood);
      for(let j=0;j<4;j++) {
        const z=.31+j*(len-.62)/3;
        m.rod([x,-2,z],[x,h+.741,z],.234,.219,bark,M.wood,7,true);
        m.rod([x,h+.358,z],[x,h+.56,z],.252,.251,ink,M.metal,7);
      }
    }
  }

  function canoe(m,world,c) {
    const a=world.move(m,t=>[.115*sin(t*.71),0,.19*sin(t*.58),.036*cos(t*.64)],
      {length:8,beam:1.55,draft:.267}).at(0,0,0,PI/2);
    const n=24;
    const ring=(y,w,d,col)=>Array.from({length:n},(_,i)=>{
      const u=TAU*i/n, x=cos(u);
      return [x*w,y+.515*x**6,sin(u)*d*(1-.398*x*x),col];
    });
    const well=ring(.061,3.716,.536,bark);
    a.skin([ring(-.411,3.448,.23,ink),ring(-.123,3.856,.712,c),ring(.339,3.997,.841,c),
      ring(.406,4.039,.857,birch),ring(.546,4.112,.841,honey),ring(.564,4.055,.726,birch),
      ring(.49,3.968,.709,log),well],M.wood);
    a.cap(well,[0,.02,0,log],M.wood);
    for(let i=-3;i<=3;i++) {
      const x=.838*i;
      for(const s of both)rail(a,[x,.04,0],[x,.514,s*(.74-.031*i*i)],.052,honey,M.wood);
    }
    for(const s of both) {
      a.box(s*1.62,.451,0,.43,.089,1.237,honey,M.wood);
      a.rod([s*3.54,.599,0],[s*4.144,1.169,0],.187,.063,birch,M.wood,7,true);
    }
    rail(a,[-1.93,.634,.449],[1.961,.662,-.228],.069,bark,M.wood);
    a.at(1.626,.658,-.166,.177).box(0,0,0,1.087,.079,.322,honey,M.wood);
  }

  function lake(m,q,world) {
    const plot=bed(m,q,world,19.94,15.521,2.334,false,.364);
    for(const s of both) {
      cottage(plot.at(7.356*s,.011,-2.019,-.054*s),q,s);
      cedar(plot.at(14.532*s,0,2.941),q,s>0?19.9:17.125,4.247,true);
      cedar(plot.at(4.127*s,0,-9.867),q,s<0?23.36:19.214,5.156,true);
      cedar(plot.at(10.251*s,0,-8.893),q,s<0?16.76:21.362,3.613);
    }
    crest(plot.at(0,0,6.376,.057));
    jetty(m.at(1.47,0,9.948),q,9.286,1.386,3.124);
    for(let i=0;i<5;i++)plot.box(1.48,-.092-.189*i,12.373+.399*i,2.744,.219,.427,log,M.wood);
    for(const s of both) {
      for(let j=0;j<4;j++)thicket(plot.at(s*(4.223+j*2.35),-.063,9.029-.245*j*j),q,1.133+.34*sin(j));
      for(let j=0;j<6;j++)plot.at(s*(6.941-j*.91),.025,7.963+.598*j,j*.34)
        .turn([[-.164,.824,bark],[.029,.694,0xbcaa8b,0,0,.667]],6,M.rock,false);
    }
    adult(m.at(.862,1.389,17.386,-1.21),1.814,amber,ink,1);
    canoe(m.at(-5.372,0,17.434,PI/2+.107),world,red);
    for(const s of both) {
      const pivot=plot.at(7.356*s,6.412,4.317);
      const lantern=world.move(pivot,t=>[0,0,0,0,.118*sin(t*1.62+s),.264*sin(1.746*t+s)]);
      rail(lantern,[0,0,0],[0,-1.042,0],.031,ink);
      lantern.turn([[-2.172,.271,ink],[-2.024,.463,red],[-1.889,.468,amber],
        [-1.251,.363,0xffd979],[-1.149,.472,red],[-.971,.137,ink]],8,M.light,false);
      for(let j=0;j<6;j++) {
        const a=lantern.at(0,0,0,j*TAU/6);
        rail(a,[.458,-2.047,0],[.381,-1.233,0],.031,ink);
      }
    }
  }

  function lookout(m) {
    for(let j=0;j<4;j++) {
      const f=m.at(0,0,0,j*PI/2);
      rail(f,[2.33,-.184,2.33],[1.631,9.295,1.631],.226,bark,M.wood);
      for(let i=0;i<2;i++) {
        const r=2.306-.296*i, h=.439+3.943*i;
        for(const s of both)rail(f,[s*r,h,r],[-s*(r-.293),h+3.875,r-.292],.108,log,M.wood);
      }
      f.box(0,9.582,2.269,4.767,1.669,.291,log,M.wood);
      for(let i=-2;i<=2;i++)f.box(i*1.083,11.311,2.341,.158,2.236,.167,birch,M.wood);
      face(f,0,11.369,2.222,4.451,1.971,0x457484,M.glass);
      f.box(0,12.254,2.358,4.894,.283,.302,honey,M.wood);
      f.tri([-3.241,12.276,3.24],[3.241,12.276,3.24],[0,14.796,0],red,tile);
      rail(f,[-3.241,12.276,3.24],[3.241,12.276,3.24],.13,bark,M.wood);
      for(let i=-3;i<3;i++)f.box(i*.997,9.449,3,.091,1.296,.096,birch,M.wood);
      f.box(0,10.097,3,6.174,.165,.175,bark,M.wood);
    }
    m.box(0,8.589,0,6.399,.407,6.4,bark,M.wood);
    m.ladder(.142,3.319,.04,8.806);
    adult(m.at(-1.358,8.801,2.798),1.731,red);
  }

  function tent(m,c) {
    for(const s of both) {
      const f=m.at(0,0,0,s>0?0:PI);
      f.tri([-2.29,0,2.399],[2.29,0,2.399],[0,3.22,2.399],c,M.fabric);
      f.quad([2.33,0,2.536],[2.33,0,-2.536],[0,3.271,-2.536],[0,3.271,2.536],c,M.fabric);
      rail(f,[2.369,0,2.514],[0,3.317,2.514],.077,birch,M.fabric);
      for(const u of both)rail(f,[0,3.283,2.501],[3.131*u,0,3.196],.034,birch,M.fabric);
    }
    m.tri([-1.311,.018,2.426],[1.311,.018,2.426],[0,2.92,2.426],ink,M.fabric);
    for(const s of both)rail(m,[1.311*s,0,2.437],[0,2.92,2.437],.069,honey,M.fabric);
  }

  function lakeBank(m,q,i,world) {
    const height=[1.54,2.904,2.088,1.333,1.96][i];
    const g=bed(m,q,world,[13,12.6,13.13,13.62,12.91][i],[8.627,12.331,10.3,10.39,8.65][i],height,false,i*2.351);
    const trees=[
      [[-6,-1,12,4.68],[2,-3,9.63,3.38],[7.12,.3,13.72,3.69]],
      [[-5,-3,13.45,4.5],[3.19,.291,15.12,5.73],[6,-4,9.54,3.73]],
      [[-6,-.5,12,4.81],[6.3,-4.41,9.73,3.14]],
      [[-7,-3,10.6,4.21],[1,-5.37,14.41,5.314],[7,-2.97,11.54,3.814]],
      [[-6.46,-1.266,15.28,5.21],[5.41,-2.561,10.271,4.376]]
    ];
    trees[i].forEach(([x,z,h,w],j)=>cedar(g.at(x,0,z),q,h,w,(i===1&&j===1)||(i===4&&!j)));
    if(i===0) {
      jetty(m.at(-2,0,4.927),q,8.751,1.501,2.637);
      adult(m.at(-2.141,1.501,12.726,-.79),1.679,red,ink,-1);
      rail(m,[-2.196,2.69,12.834],[-4.293,4.453,14.174],.039,bark,M.wood);
      rail(m,[-4.293,4.453,14.174],[-5.149,.067,14.377],.015,birch);
      canoe(m.at(3.772,0,10.819,PI/2-.118),world,jade);
    }else if(i===1) {
      for(let j=0;j<7;j++) {
        const a=g.at(-7.451+j*1.69,0,3.118+.6*sin(j),j*1.757);
        const r=q(.72,1.596), h=q(1.197,3.777);
        a.turn([[-.64,r,ink],[h*.278,r*1.127,0x706e61],[h*.851,r*.876,0x99937a,.197],
          [h,r*.529,lichen,.271]],7,M.rock,false);
      }
      adult(g.at(6.408,0,4.135,-.721),1.716,amber);
      adult(g.at(5.398,0,4.844,.63),1.659,jade);
    }else if(i===2)lookout(g.at(1.65,0,1.437,.223));
    else if(i===3) {
      tent(g.at(-3.71,0,.988,.29),amber);
      tent(g.at(4.113,0,.266,-.19),red);
      const fire=g.at(0,0,5.317);
      for(let j=0;j<10;j++) {
        const a=fire.at(0,0,0,j*TAU/10);
        a.rod([1.13,-.147,0],[1.14,.381,0],.424,.276,0x847666,M.rock,5,true);
        if(j%2)a.rod([.904,.273,0],[.069,.807,0],.139,.173,bark,M.wood,6,true);
      }
      const blaze=world.move(fire,t=>[0,.076*cos(7*t),0,t*1.33,0,.069*cos(t*4.15)]);
      for(let j=0;j<6;j++)blaze.at(0,0,0,j*2.39).turn([[.267,.349,red,.271],
        [.814,.295,amber,.202],[q(1.171,1.835),.034,birch,.292]],5,M.light);
      adult(g.at(-2.666,0,5.339,1.623),1.893,jade);
    }else{
      // Recovery of a windfall on a skidding ramp.
      for(const s of both)rail(m,[s*3.115,2.781,2.59],[s*3.115,.037,11.861],.286,bark,M.wood);
      for(let j=0;j<8;j++) {
        const a=m.at(0,3.163-j*.312,2.976+j*1.052,q(-.058,.058)),r=q(.386,.533);
        a.rod([-4.466,0,0],[4.664,0,0],r,r*.856,bark,M.wood,8);
        for(const s of both)a.rod([s>0?4.649:-4.455,0,0],[s>0?4.713:-4.517,0,0],r*.83,r*.82,honey,M.wood,8,true);
      }
      const stump=g.at(-7.215,0,3.214);
      stump.turn([[-.4,1.59,bark],[.29,1.154,log],[1.42,.842,bark],[1.434,.774,honey]],9,M.wood,false);
      adult(g.at(6.347,0,3.423,-.81),1.719,red);
    }
    const cover=[
      [[-7,3.34],[-5,4.76],[4.3,4.07],[7.9,1.82],[8.39,-1.48]],
      [[-6.63,5.61],[.161,4.449],[3.457,4.554],[7.235,1.56],[8.294,.386]],
      [[-6.432,3.311],[-5.23,4.57],[-3.264,-3.891],[5.794,-1.168],[7.392,2.197],[6.423,4.374]],
      [[-7.916,1.169],[-7.654,2.427],[7.431,1.518],[8.311,-.229],[5.634,4.961]],
      [[-8.166,.874],[-6.278,1.813],[7.833,2.198],[8.125,.739],[4.102,-1.313]]
    ];
    for(const [x,z] of cover[i])thicket(g.at(x,-.073,z),q,q(1.077,1.633));
  }

  // Scales overlap in two opposing spirals, as on a mature cone.
  function cone(m,size,n) {
    m.rod([0,0,0],[0,size*.074,0],size*.095,size*.124,bark,M.wood,8);
    const a=m.at(0,size*.037,0);
    a.turn([[0,.12*size,bark],[.19*size,.227*size,log],[.54*size,.269*size,log],
      [.81*size,.192*size,bark],[.972*size,.037*size,honey]],9,M.wood);
    for(let i=0;i<n;i++) {
      const u=i/n, g=a.at(0,size*u*.917,0,i*2.4);
      const r=size*(.091+.179*sin(u*PI+.253));
      const c=tint(honey,.72+.24*sin(i*3.191)+.169*u);
      const p=[r*.37,.016*size,0], top=[r*1.381,.147*size,0], edge=[r*1.326,.083*size,0];
      const l=[r*1.214,.107*size,-r*.408], b=[r*1.214,.107*size,r*.408];
      g.tri(p,l,edge,c,M.wood); g.tri(p,edge,b,c,M.wood);
      g.tri(p,b,top,log,M.wood); g.tri(p,top,l,log,M.wood);
      g.tri(l,top,edge,birch,M.wood); g.tri(edge,top,b,birch,M.wood);
    }
  }

  function twig(m) {
    m.rod([-3.278,.121,0],[1.375,6.599,0],.349,.144,bark,M.wood,7,true);
    for(let j=0;j<6;j++) {
      const s=j%2?1:-1, x=-2.879+.768*j, y=.733+1.079*j;
      const end=x+s*(j<2?2.466:2.712), a=m.at(x,y,0);
      a.rod([0,0,0],[end-x,1.243,0],.157,.068,log,M.wood,6,true);
      for(let i=0;i<13;i++) {
        const u=(i+.28)/13, v=i%2?1:-1, z=sin(i*1.742)*.465;
        const base=[(end-x)*u,u*1.243,0], tip=[base[0]+s*(.812+.412*u),base[1]+.521+v*.621,z];
        const c=i%3?0x398657:0x86aa4c;
        a.rod(base,tip,.202,.026,c,M.leaf,4,true);
      }
    }
    m.rod([-.216,4.425,0],[.232,4.704,.843],.171,.249,bark,M.wood,6);
    cone(m.at(.232,4.704,.843),3.774,46);
  }

  atlas.add("cedar",{main:lake,shore:lakeBank,barrier:m=>cone(m,8.5,104),emblem:twig,
    view:{distance:57,x:1.86,height:26.8,angle:.14}});

  // Mineral veins run obliquely through individual fractured blocks.
  // Offset the upper facets to leave ledges of weathered orange sandstone.
  function lode(m,q,w,h,depth=1) {
    const n=9, phase=q(0,TAU), color=tint(ore,q(.82,1.21));
    const facets=Array.from({length:n},(_,i)=>{
      const t=TAU*i/n, r=w*q(.687,1.031);
      return [cos(t)*r,sin(t)*r*depth,q(-.09,.04),.162*sin(phase+t),q(.79,1.137),
        q(.012,.148)];
    });
    const row=(y,r,c,tilt=1,stratum=0,shift=0)=>facets.map(([x,z,d,a,v,vein])=>
      [x*r+w*shift,h*(y+d+a*tilt+vein*stratum),z*r,tint(c,v)]);
    const cap=row(.954,.607,0xe29b60,.014,0,-.106);
    m.skin([row(-.28,1,0x6d3c2d,0),row(.164,.994,color,.42),row(.223,.965,0xe18c52,.419),
      row(.287,1.021,color,.693),row(.438,.889,0x71412f),
      row(.467,.914,0x164f47),row(.474,.921,patina,1,.738),row(.487,.902,0x81d0a6,1,.94),
      row(.523,.873,0x284b3a,1,.952),row(.728,.88,color,.716,.266,-.047),
      row(.769,.824,0x9e4729,.619,.179,-.069),row(.795,.857,0xc9794b,.596,.184,-.071),
      cap],M.rock,false);
    m.cap(cap,[-w*.088,h,0,brass],M.rock);
  }

  // Machined flanges are revolved about local Z. Keeping the raceway
  // separate from the rim lets the cable sit between the two lips.
  function flange(m,r,z,width,depth,c,n=32) {
    const point=(i,r,z)=>[cos(TAU*i/n)*r,sin(TAU*i/n)*r,z];
    const a=z+depth/2,b=z-depth/2,inside=r-width;
    for(let i=0;i<n;i++) {
      const strip=(u,z,v,y,col)=>m.quad(point(i,u,z),point(i+1,u,z),
        point(i+1,v,y),point(i,v,y),col,M.metal);
      strip(r,a,inside,a,c); strip(inside,b,r,b,c);
      strip(r,b,r,a,tint(c,.87)); strip(inside,a,inside,b,tint(c,.621));
    }
  }

  function catwalk(m,length,width,front=true,back=true) {
    m.box(0,-.129,0,length,.258,width,iron,M.metal);
    const n=Math.ceil(length/1.704);
    for(const s of both) {
      const z=s*(width*.5-.088);
      m.box(0,-.349,z,length,.313,.178,steel,M.metal);
      m.box(0,.044,z,length,.133,.132,safety,M.paint);
      if(s>0?!front:!back)continue;
      for(let j=0;j<=n;j++)m.box(length*(j/n-.5),.596,z,.086,1.18,.088,amber,M.metal);
      for(const y of [.634,1.174])m.box(0,y,z,length+.106,.071,.091,safety,M.paint);
    }
    for(let j=0;j<n*4;j++)m.box(length*((j+.5)/(4*n)-.5),.017,0,.074,.052,width-.09,steel,M.metal);
  }

  function windingHouse(m) {
    m.box(0,4.629,0,8.314,9.542,9.194,0x9e4b31,brick);
    for(const y of [.522,4.788,9.136])m.box(0,y,0,8.722,y<1?1.214:.316,9.514,0xe2ad77,ashlar);
    for(const s of both) {
      const f=m.at(0,0,0,s===1?0:PI);
      f.tri([-4.181,9.328,4.597],[4.181,9.328,4.597],[0,11.917,4.597],0xaf6447,brick);
      f.box(0,9.421,4.646,8.601,.288,.241,iron,M.metal);
      for(let i=-1;i<=1;i++) {
        const x=i*2.554;
        if(!i) {
          ledge(f,0,2.127,4.619,2.276,4.293,.176,ink,M.metal);
          for(let l=0;l<14;l++)ledge(f,0,.213+l*.277,4.813,2.069,.23,.063,steel,M.metal);
          ledge(f,0,4.426,4.647,2.737,.223,.793,patina,M.metal);
        }else cabinWindow(f,x,2.942,4.64,1.479,2.257,2);
        cabinWindow(f,x,6.852,4.647,1.825,2.706,3);
      }
      roundel(f,0,10.367,4.628,.809,0xefaf76,.131);
      roundel(f,0,10.367,4.756,.656,iron,.12);
      for(let i=-2;i<=2;i++)ledge(f,0,10.369+i*.207,4.895,1.137-.102*Math.abs(i),.088,.026,steel,M.metal);
      for(const x of [-3.948,3.948])f.box(x,4.582,4.662,.46,9.178,.439,0xb55a35,brick);
      const side=m.at(0,0,0,s*PI/2);
      for(const x of [-3,0,3])for(const y of [2.91,6.844])cabinWindow(side,x,y,4.174,2.022,2.253,3);
      f.quad([4.681,9.192,5.183],[4.681,9.192,-5.183],[0,12.148,-5.183],[0,12.148,5.183],patina,M.metal);
      for(let j=-13;j<=13;j++)rail(f,[4.677,9.196,j*.391],[0,12.154,j*.391],.053,0x73ad8b);
      rail(f,[4.679,9.171,-5.223],[4.679,9.171,5.217],.133,iron);
      for(const z of [-5.157,5.157])rail(f,[4.697,9.148,z],[0,12.183,z],.167,iron);
    }
    m.box(0,12.167,0,.312,.227,10.647,0x749e86,M.metal);
    const chimney=m.at(-2.362,0,-1.811);
    chimney.turn([[-.75,1.422,bark],[10.4,1.306,rust],[11.3,1.357,0xdc965e],
      [11.729,1.236,ore],[19.621,.926,rust],[20.035,.989,honey],[20.368,1.041,rust],
      [20.713,1.087,honey],[20.893,.923,ink],[20.847,.694,ink]],13,brick,false);
    for(let j=0;j<4;j++) {
      const y=12.235+j*2.27,r=1.293-.078*j;
      chimney.turn([[y,r,iron],[y+.149,r,iron]],13,M.metal,false,false);
    }
    for(let j=0;j<3;j++) {
      const z=-2.726+j*.679;
      m.rod([4.274,.019,z],[4.274,8.464,z],.21,.21,j===1?brass:patina,M.metal,8);
      m.rod([4.274,8.46,z],[4.803,8.9,z],.211,.21,brass,M.metal,8,true);
    }
  }

  const lift=7.585, frequency=.468, sheave=5.682, axis=25.256;
  function pulley(m,world) {
    const wheel=world.move(m,t=>[0,0,0,0,0,lift*sin(frequency*t)/sheave]);
    flange(wheel,sheave-.072,0,.44,1.036,iron,44);
    flange(wheel,sheave-1.071,0,.239,.382,brass,36);
    wheel.rod([0,0,-.849],[0,0,.849],1.164,1.164,iron,M.metal,16,true);
    for(const s of both) {
      flange(wheel,sheave+.157,s*.507,.497,.232,amber,48);
      flange(wheel,sheave-.392,s*.552,.126,.159,rust,48);
      wheel.rod([0,0,s*.799],[0,0,s*.941],1.406,1.406,patina,M.metal,16,true);
      for(let j=0;j<12;j++) {
        const point=(angle,r,z)=>[cos(angle)*r,sin(angle)*r,z*s];
        const a=TAU*j/12,c=j%3===0?red:amber;
        rail(wheel,point(a-.114,1.09,.62),point(a,sheave-.382,.311),.192,c);
        rail(wheel,point(a+.114,1.08,.63),point(a,sheave-.403,.296),.118,c);
        rail(wheel,point(a,4.497,.197),point(a+.288,5.391,.387),.088,brass);
        const [x,y]=point(a,sheave-.113,.666);
        wheel.rod([x,y,.621*s],[x,y,.734*s],.105,.097,ink,M.metal,6,true);
      }
    }
    // A continuous rope travels in the groove and down the two guide
    // shafts. Each skip follows the signed rim displacement r * theta.
    const point=j=>[cos(j*PI/36)*sheave,sin(j*PI/36)*sheave,0];
    for(let j=0;j<36;j++)rail(m,point(j),point(j+1),.101,rope);
    m.rod([0,0,-2.681],[0,0,2.678],.516,.513,steel,M.metal,14,true);
    for(const s of both) {
      const x=s*sheave;
      rail(m,[x,-axis+.037,0],[x,0,0],.098,rope);
      const a=world.move(m.at(x,11.488-axis,0),t=>[0,s*lift*sin(frequency*t),0]);
      const color=s>0?amber:patina;
      a.box(0,-2.133,0,3.275,.423,2.182,iron,M.metal);
      a.box(0,1.637,0,3.304,.237,2.303,color,M.paint);
      a.box(0,1.832,0,2.721,.145,1.886,steel,M.metal);
      a.rod([0,1.832,0],[0,2.944,0],.377,.168,iron,M.metal,9,true);
      for(const sign of both) {
        const f=a.at(0,0,0,sign>0?0:PI);
        f.box(0,-.936,1.055,3.221,1.961,.166,color,M.paint);
        for(let j=-3;j<=3;j++)f.box(j*.426,-.929,1.171,.098,1.964,.111,tint(color,1.113),M.metal);
        for(const y of [-1.746,-.084])f.box(0,y,1.271,3.302,.122,.091,iron,M.metal);
        for(const d of both) {
          f.box(d*1.513,-.067,1.083,.177,3.872,.224,iron,M.metal);
          rail(f,[d*1.507,1.716,.896],[0,2.695,0],.099,steel);
        }
        f.box(1.494,-.936,0,.131,1.94,2.156,color,M.metal);
        for(let j=-1;j<=1;j++)f.box(j*.819,.739,1.031,.083,1.574,.104,iron,M.metal);
        rail(f,[-1.171,1.383,1.115],[1.171,1.383,1.115],.065,safety);
      }
      for(let j=-1;j<=1;j++)a.at(j*.836,-.576,0,j*.57).turn([[0,.714,rust],
        [.619,.794,ore],[.877+.129*cos(j),.433,s>0?0xbe7449:patina]],6,M.rock,false);
    }
  }

  function headframe(m,world) {
    pulley(m.at(0,axis,0),world);
    for(const s of both) {
      // Guide rails stand in a separate plane from the cross bracing.
      const x=s*sheave;
      m.box(x,.19,0,4.239,.648,3.664,0x817366,ashlar);
      m.box(x,.546,0,3.686,.087,3.09,ink,M.metal);
      // The top guides cantilever off the back truss, clear of the
      // winding rope even when the skips reverse at the upper stop.
      m.box(s*5.033,21.417,-2.116,5.391,.321,.428,rust,M.metal);
      rail(m,[s*3.247,19.818,-2.121],[s*7.274,21.417,-2.121],.122,brass);
      m.box(s*7.498,21.814,-2.119,.673,.488,.748,iron,M.metal);
      m.rod([s*7.498,22.047,-2.119],[s*7.498,22.497,-2.119],.236,.194,
        s===1?0xff492b:0x74f4a8,M.light,7,true);
      for(const dir of both) {
        const u=x+dir*1.816;
        m.box(u,10.78,0,.181,21.46,.332,steel,M.metal);
        m.box(u,10.78,-.173,.288,21.46,.102,iron,M.metal);
        for(let j=0;j<6;j++)m.box(u,1.198+3.743*j,-1.052,.128,.204,2.169,iron,M.metal);
        m.box(u,21.428,-.977,.254,.283,2.414,steel,M.metal);
      }
      const f=m.at(0,0,0,s>0?0:PI);
      f.box(0,axis-.774,2.065,4.472,.791,.759,iron,M.metal);
      f.box(0,axis-.194,2.062,1.963,.607,1.037,patina,M.metal);
      f.rod([0,axis,1.317],[0,axis,2.757],.827,.851,iron,M.metal,12,true);
      f.rod([0,axis,2.739],[0,axis,2.977],.54,.493,brass,M.metal,12,true);
      for(const dir of both) {
        const at=(t,bias=0)=>[dir*(9.385-7.964*t+bias),.633+(axis-1.146)*t,2.109];
        f.box(dir*9.382,.314,2.103,1.794,1.115,1.711,0xc08e69,ashlar);
        f.box(dir*9.382,.996,2.103,1.377,.296,1.518,iron,M.metal);
        rail(f,at(0),at(1),.436,rust);
        rail(f,at(0,-.538),at(1,-.536),.223,brass);
        for(let j=0;j<12;j++) {
          const u=j/12,v=(j+1)/12;
          rail(f,at(u,-.641),at(v),.103,iron);
          const [x,y,z]=at(u);
          f.box(x,y,z,1.013,.29,1.023,iron,M.metal);
          f.rod([x,y,2.59],[x,y,2.723],.117,.12,safety,M.metal,6,true);
        }
      }
      for(let j=0;j<=4;j++) {
        const t=j/5, w=9.385-7.964*t,y=.633+(axis-1.146)*t;
        f.box(0,y,2.112,w*2,.372,.482,iron,M.metal);
        if(s<0||j>2) {
          for(const d of both)rail(f,[d*w,y,2.081],[-d*(w-1.599),y+4.885,2.081],.161,steel);
        }
      }
      // An independently braced central shaft carries the service ladder.
      for(const d of both) {
        f.box(d*1.524,12.443,2.11,.381,24.576,.429,rust,M.metal);
        for(let j=0;j<7;j++) {
          const y=.526+3.413*j;
          rail(f,[d*1.52,y,2.11],[-d*1.52,y+3.413,2.11],.109,brass);
          rail(f,[d*1.52,y,2.112],[d*1.52,y+3.413,-2.11],.116,iron);
        }
      }
      f.box(0,23.317,2.114,4.471,.367,.523,brass,M.metal);
      catwalk(f.at(0,23.238,3.18),6.412,1.536,true,false);
      for(const d of both)rail(f,[d*1.46,21.076,2.036],[d*2.876,22.932,3.688],.132,iron);
    }
    m.ladder(0,2.529,.01,23.245,safety);
    for(let j=1;j<=3;j++) {
      const y=5.9*j;
      catwalk(m.at(0,y,2.993),4.734,1.148,true,false);
      for(const d of both)rail(m,[d*1.52,y-1.711,2.139],[d*2.14,y-.211,3.468],.101,rust);
    }
    for(const s of both) {
      rail(m,[s*1.466,24.531,-2.081],[s*7.339,.543,-11.241],.383,rust);
      m.box(s*7.339,.326,-11.241,1.613,1.061,1.524,0xaf805b,ashlar);
      for(let j=0;j<5;j++) {
        const a=j/5,b=(j+1)/5;
        const p=t=>[s*(7.339-5.873*t),.543+23.988*t,-11.241+9.16*t];
        const u=t=>[s*(9.385-7.964*t),.633+(axis-1.146)*t,-2.109];
        rail(m,p(a),u(a),.177,iron);
        rail(m,p(a),u(b),.148,brass);
        rail(m,u(a),p(b),.117,steel);
      }
    }
  }

  function oreCart(m,loaded) {
    for(const s of both) {
      for(const x of [-1.063,1.063]) {
        const f=m.at(x,.367,.788*s);
        f.rod([0,0,-.153*s],[0,0,.187*s],.373,.351,iron,M.metal,9,true);
        f.rod([0,0,.162*s],[0,0,.28*s],.176,.131,brass,M.metal,7,true);
      }
      m.box(0,.761,.839*s,3.817,.257,.293,iron,M.metal);
    }
    const row=(x,y,z,c)=>[[x,y,-z,c],[x,y,z,c],[-x,y,z,c],[-x,y,-z,c]];
    m.skin([row(1.191,.863,.672,rust),row(1.919,2.222,1.11,ore),row(1.991,2.416,1.171,amber),
      row(1.766,2.416,.977,iron),row(1.074,1.081,.523,bark)],M.metal,false);
    m.box(0,1.008,0,2.216,.194,1.194,iron,M.metal);
    for(const s of both)for(const x of [-1.496,0,1.496])
      rail(m,[x*.67,.789,.638*s],[x,2.338,1.179*s],.094,iron);
    if(loaded)for(let i=-1;i<=1;i++)m.at(1.03*i,.754,0,2.316*i).turn([[.794,.619,rust],
      [1.587,.81,ore],[1.949-.22*i*i,.578,i?brass:patina]],6,M.rock,false);
  }

  function oreRail(m,len) {
    const n=Math.ceil(len/.719);
    for(let i=0;i<n;i++)m.box(len*((i+.5)/n-.5),.107,0,.281,.216,2.551,bark,M.wood);
    for(const s of both) {
      m.box(0,.318,s*.791,len,.222,.171,iron,M.metal);
      m.box(0,.443,s*.791,len,.081,.237,steel,M.metal);
    }
  }

  function mine(m,q,world) {
    const g=bed(m,q,world,19.715,17.521,4.997,true,3.56);
    const tower=g.at(2.676,0,3.53);
    headframe(tower,world);
    g.box(-10.864,-1.62,-4.949,9.457,3.281,10.384,0x806454,rubble);
    windingHouse(g.at(-10.864,0,-4.949));
    catwalk(g.at(-3.87,4.96,.169),6.471,1.942,true,true);
    for(const x of [-6.671,-1.178])for(const z of [-.54,.839]) {
      g.box(x,2.281,z,.337,4.629,.36,iron,M.metal);
      g.box(x,.467,z,.73,1.064,.72,0x867869,ashlar);
    }
    g.ladder(-4.155,1.191,0,4.952);
    lode(g.at(11.963,0,-4.961,1.179),q,4.454,10.561,.88);
    lode(g.at(6.371,0,-10.318,1.49),q,3.813,7.596,1.136);
    lode(g.at(-.972,0,-10.335,.365),q,4.147,5.785,.89);
    lode(g.at(-12.259,0,3.819,.826),q,3.257,5.492,.834);
    const line=g.at(-.581,0,9.188);
    line.box(0,-.572,0,19.915,1.139,2.852,0x7d685b,rubble);
    oreRail(line,19.449);
    for(let j=0;j<3;j++)oreCart(line.at(-6.353+4.31*j,.484,0),j!==1);
    adult(line.at(6.383,.016,1.787,-.633),1.797,amber,ink,-1);
    for(let j=0;j<7;j++)lode(m.at(-8.072+j*2.716,.683,14.666+sin(j*.637),1.37*j),
      q,q(1.073,2.745),q(1.27,3.311),q(.586,.92));
  }

  function derrick(m,world) {
    m.turn([[-.7,2.208,iron],[.85,2.189,steel],[1.123,1.682,iron],[6.434,1.125,patina],
      [6.758,2.028,iron],[7.201,1.839,amber]],9,M.metal,false);
    const crane=world.move(m.at(0,7.201,0),t=>[0,0,0,-.49+.417*sin(t*.246)]);
    crane.box(-.643,.536,0,6.063,1.115,3.273,iron,M.metal);
    crane.box(-2.362,1.851,0,2.377,1.644,2.921,amber,M.metal);
    crane.box(.033,2.536,0,2.357,2.873,2.875,0x365966,M.glass);
    crane.box(.012,4.058,0,2.711,.352,3.043,brass,M.metal);
    for(const s of both) {
      for(const x of [-1.068,0,1.077])crane.box(x,2.574,s*1.436,.132,2.946,.156,amber,M.metal);
      const point=(t,y=0)=>[1.682+10.995*t,.73+5.669*t+y,s*(1.171-.776*t)];
      rail(crane,point(0),point(1),.169,amber);
      rail(crane,point(0,1.063),point(1,1.063),.147,amber);
      for(let j=0;j<10;j++)rail(crane,point(j/10,(j%2)*1.063),point((j+1)/10,(1-j%2)*1.063),.092,brass);
      rail(crane,[-2.597,2.479,1.09*s],[-1.42,8.298,s*.614],.131,rust);
      rail(crane,[-1.42,8.298,s*.614],point(1,1.063),.071,rope);
    }
    rail(crane,[12.628,7.047,-.533],[12.628,7.047,.534],.508,iron);
    rail(crane,[12.634,7.306,0],[12.634,-1.746,0],.066,rope);
    crane.at(12.633,-3.429,0).turn([[0,.616,iron],[1.131,1.138,rust],[1.339,1.14,amber],
      [1.628,.177,iron]],8,M.metal,false);
  }

  function hopper(m) {
    for(const s of both)for(const u of both) {
      const x=3.331*s,z=2.215*u;
      m.box(x,4.737,z,.437,9.767,.412,rust,M.metal);
      m.box(x,.324,z,.922,.852,.933,0xbda288,ashlar);
      for(let j=0;j<2;j++) {
        rail(m,[x,.872+j*4,z],[x,4.761+j*4,-z],.126,steel);
        rail(m,[x,.872+j*4,z],[-x,4.761+j*4,z],.086,iron);
      }
    }
    m.turn([[3.711,1.36,iron],[4.116,1.406,amber],[8.556,4.366,patina],[9.071,4.493,iron],
      [12.802,4.412,0x427e73],[13.194,4.577,amber],[13.222,4.129,iron]],12,M.metal,false);
    for(let j=0;j<12;j++) {
      const a=m.at(0,0,0,j*TAU/12);
      rail(a,[1.34,4.051,0],[4.417,8.881,0],.109,steel);
      rail(a,[4.414,8.845,0],[4.458,13.139,0],.083,iron);
      if(j%2)a.at(2.279,12.747,0).turn([[0,1.58,rust],[.991,1.113,ore],[1.432,.634,brass]],6,M.rock,false);
    }
    catwalk(m.at(0,9.027,5.194),8.453,1.497);
    for(const s of both)rail(m,[s*3.314,5.473,2.116],[s*3.29,8.667,5.467],.184,rust);
    m.ladder(-2.259,6.031,0,9.044,safety);
    m.box(0,3.124,0,1.762,1.229,1.664,iron,M.metal);
    for(const z of [-.644,.644])rail(m,[-1.171,2.547,z],[1.171,2.547,z],.146,amber);
    oreRail(m,8.172);
    oreCart(m.at(0,.484,0),false);
  }

  function adit(m) {
    const arch=(r,j,z)=>[r*cos(PI*j/12),3.618+r*sin(PI*j/12),z];
    for(let j=0;j<12;j++) {
      const c=j%2?0xb37855:0xd9a16e;
      m.tri([0,3.614,.213],arch(3.14,j,.217),arch(3.14,j+1,.217),0x241e1b,M.rock);
      m.quad(arch(3.132,j,1.341),arch(3.977,j,1.341),arch(3.977,j+1,1.341),arch(3.132,j+1,1.341),c,ashlar);
      m.quad(arch(3.13,j,0),arch(3.13,j,1.338),arch(3.13,j+1,1.338),arch(3.13,j+1,0),0x604133,ashlar);
      m.quad(arch(3.977,j,0),arch(3.977,j+1,0),arch(3.977,j+1,1.341),arch(3.977,j,1.341),c,ashlar);
    }
    m.box(0,1.797,0,6.453,3.653,.433,0x191c1b,M.rock);
    for(const s of both) {
      m.box(3.584*s,1.807,.663,.891,3.827,1.531,0xc58759,ashlar);
      for(let i=0;i<4;i++)m.box(3.574*s,.16+i*.99,.716,.996,.162,1.647,0xe3aa74,ashlar);
      m.box(2.784*s,2.195,.961,.373,4.443,.389,bark,M.wood);
      rail(m,[2.775*s,3.822,.918],[1.229*s,5.119,.918],.204,honey,M.wood);
      m.box(2.411*s,4.436,1.173,.414,.539,.387,amber,M.light);
    }
    m.box(0,5.221,.927,5.397,.342,.413,log,M.wood);
    const path=m.at(0,0,5.733,PI/2);
    oreRail(path,10.911);
    oreCart(path.at(.231,.484,0),true);
  }

  function gorge(m,q,i,world) {
    const h=[2.7,2.977,2.868,1.936,2.146][i];
    const g=bed(m,q,world,13.726,[12.337,11.114,13.517,10.338,12.694][i],h,true,1.427*i);
    const crags=[
      [[-6.561,-.711,4.62,9.14],[-1.614,-3.691,5.423,14.35],[5.383,-1.33,4.918,11.586],
        [-2.49,3.114,3.477,5.773],[5.811,4.728,2.65,7.074]],
      [[-5.214,-2.496,4.376,12.61],[-.544,-3.616,3.773,8.16],[5.382,-2.371,4.923,10.82]],
      [[-7.12,-.358,3.849,11.51],[6.633,1.279,3.973,8.086],[1.603,-6.788,3.759,5.752]],
      [[-6.839,-3.321,3.242,6.263],[-1.215,-4.125,3.881,6.257],[5.847,-3.984,3.319,5.996]],
      [[-7.917,-2.337,4.018,11.171],[.613,-6.129,6.243,15.419],[7.693,-2.139,4.032,8.495]]
    ];
    for(const [x,z,r,y] of crags[i])lode(g.at(x,0,z,q(0,TAU)),q,r,y,.897);
    if(i===0) {
      for(let j=0;j<7;j++)lode(m.at(-7.215+j*2.225,0,8.763+sin(j*.97),j*1.197),q,q(1.029,2.619),q(2.117,4.457));
    }else if(i===1) {
      const line=g.at(-.164,0,4.169,-.096);
      line.box(0,-.517,0,18.797,1.021,2.785,0x876f58,rubble);
      oreRail(line,18.369);
      const cars=world.move(line.at(0,.484,0),t=>[3.212*sin(t*.377),0,0]);
      for(const s of both)oreCart(cars.at(s*2.092,0,0),s>0);
      rail(cars,[-.726,.791,0],[.726,.791,0],.116,steel);
      adult(g.at(2.396,0,6.911,-2.577),1.724,safety);
    }else if(i===2)hopper(g.at(-.228,0,.733,-.23));
    else if(i===3) {
      derrick(g.at(-1.593,0,1.078),world);
      for(let j=0;j<2;j++)oreCart(g.at(-6.326,0,4.107-2.617*j),j!==1);
      for(const s of both)g.box(-6.326,.083,2.798+s*3.129,4.471,.214,.323,bark,M.wood);
    }else{
      g.box(0,3.771,-1.464,9.366,7.621,4.368,0xad6242,rubble);
      g.box(0,7.693,-1.467,9.693,.317,4.778,0xbd845c,ashlar);
      g.box(0,-.701,6.355,2.852,1.375,11.627,0x755a41,rubble);
      adit(g.at(0,0,.728));
    }
  }

  function spool(m) {
    const a=m.at(0,3.935,0,.432);
    a.rod([0,0,-2.31],[0,0,2.31],2.055,2.055,rust,M.metal,22);
    const coil=t=>[2.376*cos(t*TAU*9),2.376*sin(t*TAU*9),4.259*(t-.5)];
    for(let i=0;i<144;i++)rail(a,coil(i/144),coil((i+1)/144),.226,i%16<6?0xffa64c:brass);
    for(const s of both) {
      flange(a,3.68,2.518*s,.613,.479,patina,16);
      a.rod([0,0,s*2.03],[0,0,s*3.074],.986,.779,iron,M.metal,10,true);
      for(let j=0;j<8;j++) {
        const t=TAU*j/8;
        rail(a,[0,0,s*2.558],[3.32*cos(t),3.32*sin(t),s*2.558],.238,steel);
      }
    }
    for(const x of [-1.622,1.622])m.box(x,.231,0,1.213,.462,5.625,iron,M.metal);
  }

  function tools(m) {
    for(const s of both) {
      const at=(x,y,z=0)=>[s*(.725*x+.689*y),-.689*x+.725*y+4.169,.414*s+z];
      m.rod(at(0,-5.284),at(0,4.358),.361,.237,honey,M.wood,8,true);
      for(let j=0;j<7;j++)m.rod(at(0,-5.231+.267*j),at(0,-5.011+.267*j),.387,.383,
        j%2?ink:patina,M.fabric,8,true);
      m.rod(at(0,3.117),at(0,3.577),.41,.457,brass,M.metal,9,true);
      if(s>0) {
        for(const d of both)for(let j=0;j<7;j++) {
          const point=i=>at(i*d*.474,3.878-.026*i*i);
          m.rod(point(j),point(j+1),.538-j*.064,.538-(j+1)*.064,j<5?iron:steel,M.metal,7,j===6);
        }
      }else{
        m.rod(at(-2.188,3.899),at(2.176,3.899),.844,.846,iron,M.metal,8);
        for(const d of both)m.rod(at(d*1.854,3.899),at(d*2.461,3.899),.913,.873,steel,M.metal,8,true);
      }
    }
    roundel(m,0,4.211,.772,.649,brass,.341);
    roundel(m,0,4.211,1.109,.327,patina,.247);
  }

  atlas.add("copper",{main:mine,shore:gorge,barrier:spool,emblem:tools,
    view:{distance:68,x:3.817,height:36.7}});
})();
