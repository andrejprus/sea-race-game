(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint}=k;
  const {atlas,adult,face,ledge,windowBay,relief,arch,hip,crown,both,brick,ashlar,stucco,rubble}=k.shore;
  const {PI,cos,sin,abs}=Math;
  const snow=0xf5fcff,white=0xfff6df,cream=0xffdfae,stone=0xb6b8ae,chalk=0xe7e6d9,ash=0x9ca5a6;
  const granite=0x645f5b,slate=0x41494b,iron=0x304353,black=0x151d27,ink=0x101825,glass=0x21384a;
  const bronze=0x926036,brass=0xc58b42,gold=0xfbd05c;
  const blue=0x2450a1,sea=0x248694,lagoon=0x3fd1d3,pool=0x77deed,sky=0xb9edff;
  const pine=0x355d41,grass=0x8eac45,leaf=0x387639,leafDark=0x124d33,patina=0x388571;
  const teak=0xb5793e,oak=0x804027,bark=0x482d25,wine=0x771b2a,red=0xc12727,rose=0xef233e;
  const terra=0xba4529,peach=0xe89c57,amber=0xfda524;
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const beam=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.metal,n=5)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  const disk=(m,x,y,z,r,d,c,n=12,mat=M.metal)=>m.rod([x,y,z],[x,y,z+d],r,r,c,mat,n,true);
  function pebble(m,x,y,z,w,h,d,c,mat=M.rock,n=6){
    const row=(t,f,l)=>ring(n,a=>[x+f*w*cos(a),y+t*h,z+f*d*sin(a),tint(c,l+.042*sin(a*3))]);
    const rows=[row(-.773,.598,.672),row(-.341,.951,.889),row(.283,.953,.972),row(.816,.567,1.077)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,c],mat,true);
    m.cap(rows.at(-1),[x,y+h,z,c],mat);
  }
  function guard(m,w,n,c=ash){
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,.562,0,.074,1.124,.097,c,M.metal);
    for(const y of [.23,.61,1.096])m.box(0,y,0,w+.09,.071,.092,c,M.metal);
  }

  // The straight pipes follow the stepped wings of Hallgrímskirkja.
  // Their upper ends are hollow, with a bright lip above each mouth.
  function pipes(m){
    m.turn([[.041,4.264,oak],[.393,4.631,bark],[.678,4.471,brass],[.93,4.112,teak]],12,M.wood);
    m.box(0,1.152,0,8.631,.713,2.38,bark,M.wood);
    for(let j=-5;j<=5;j++){
      const h=7.971-abs(j)*.944,x=j*.737;
      const f=m.at(x,0,0);
      f.turn([[1.418,.139,iron],[1.769,.299,brass],[1.971,.327,white],[2.248,.327,stone],
        [h-.199,.328,snow],[h,.39,brass],[h+.087,.324,gold],[h+.083,.231,iron],[h-.233,.182,black]],
        7,M.metal);
      for(const d of both){
        const g=f.at(0,0,0,d===1?0:PI);
        face(g,0,2.253,.336,.389,.262,ink);
        ledge(g,0,2.086,.329,.407,.067,.117,brass,M.metal);
      }
    }
    for(const d of both){
      const f=m.at(0,0,0,d===1?0:PI);
      ledge(f,0,1.183,1.194,7.372,.579,.38,white,M.paint);
      for(let j=-12;j<=12;j++)face(f,j*.29,1.183,1.589,.043,.561,black);
      for(let j=-11;j<=11;j++)if(j%3)ledge(f,j*.29,1.281,1.594,.159,.356,.108,ink);
      f.box(0,2.703,.337,8.028,.137,.17,brass,M.metal);
    }
  }
  function geyser(m){
    m.turn([[.027,3.813,slate],[.32,4.396,granite],[.598,4.117,sky],
      [.874,3.849,lagoon],[1.167,1.475,pool],[1.569,.835,snow]],15,M.ice);
    for(let j=0;j<7;j++){
      const f=m.at(0,0,0,j*2.39996);
      const h=8.324-.577*j,d=.113+j*.413;
      f.turn([[1.139,.739,lagoon],[h*.421,.572,pool,d*.192],[h*.677,.373,sky,d*.539],
        [h*.889,.218,pool,d*.755],[h,.081,snow,d]],7,M.falls);
      pebble(f,d+.126,h+.311,0,.171,.264,.17,white,M.ice);
      pebble(f,d+.612,h-.669,.391,.114,.216,.119,sky,M.ice);
    }
  }
  function dial(m,world){
    disk(m,0,0,0,1.943,.174,granite,36);
    disk(m,0,0,.171,1.791,.137,white,36,M.paint);
    disk(m,0,0,.303,1.637,.083,chalk,36,M.paint);
    for(let j=0;j<60;j++){
      const a=j*TAU/60,major=j%5===0;
      const p=r=>[sin(a)*r,cos(a)*r,.407];
      beam(m,p(major?1.194:1.482),p(1.611),major?.071:.023,black,M.paint,4);
    }
    // Accelerated clock. The hands stay in the 12:1 ratio even when
    // the preview seeks directly to a different instant of the race.
    const hand=(period,offset,length,z,width)=>{
      const h=world.move(m.at(0,0,z),t=>[0,0,0,0,0,-TAU*(offset+t/period)]);
      const p=y=>[0,y,0];
      h.rod(p(-length*.167),p(length*.941),width,width*.52,black,M.metal,6,true);
      h.rod(p(length*.736),p(length),width*.829,width*.27,black,M.metal,5,true);
    };
    hand(1440,10.15/12,.983,.513,.106);
    hand(120,.15,1.493,.658,.087);
    disk(m,0,0,.381,.139,.429,brass);
  }

  function spire(m,world){
    m.box(0,14.116,0,6.311,28.391,5.234,chalk,stucco);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2),z=i%2?3.171:2.646;
      for(const s of both){
        const x=i%2?2.368:2.821;
        const rib=f.at(s*x,0,z);
        rib.turn([[-.074,.527,ash],[1.419,.533,stone],[20.391,.441,chalk],
          [27.987,.413,snow],[29.113,.124,chalk]],6,stucco,false);
        for(let j=0;j<3;j++){
          const a=(x-.461-.333*j)*s,y=8.644+j*.393;
          ledge(f,a,(21.968+y)/2,z,.129,21.968-y,.119,ash,stucco);
        }
      }
      // Narrow vertical glazing and real projecting mullions lead the
      // eye from the doors up to the open slots of the bell stage.
      const count=i%2?3:5;
      for(let j=0;j<count;j++){
        const x=(j-(count-1)*.5)*.711;
        const y=5.631+.698*abs(j-(count-1)*.5),top=21.516-.62*abs(j-(count-1)*.5);
        ledge(f,x,(y+top)/2,z,.626,top-y,.077,glass,M.glass);
        for(let l=0;l<9;l++)face(f,x,y+.337+l*(top-y-.741)/8,z+.091,.574,.091,bronze);
        ledge(f,x-.306,(y+top)/2,z+.079,.09,top-y+.177,.162,white,stucco);
      }
      for(let j=-3;j<=3;j++){
        const x=j*.572;
        face(f,x,27.283,z+.052,.389,1.711,iron,M.glass);
        for(let l=0;l<4;l++)ledge(f,x,26.669+l*.412,z+.053,.423,.092,.146,slate,M.metal);
      }
      if(i===0||i===2)dial(f.at(0,24.054,z+.058),world);
      else{
        disk(f,0,24.054,z+.052,1.856,.094,granite,20);
        for(let j=0;j<16;j++){
          const a=j*PI/8;
          beam(f,[.321*cos(a),24.054+.321*sin(a),z+.168],
            [1.761*cos(a),24.054+1.761*sin(a),z+.168],.071,chalk,M.matte,4);
        }
      }
    }
    for(const [w,h,c] of [[6.523,28.382,ash],[6.278,28.783,stone],[5.789,29.172,white]]){
      m.box(0,h,0,w,.411,w-.663,c,stucco);
    }
    const row=(y,w,d,c)=>[[w,y,-d,c],[w,y,d,c],[-w,y,d,c],[-w,y,-d,c]];
    m.skin([row(29.344,2.914,2.561,ash),row(30.737,2.292,1.819,stone),
      row(32.654,.612,.386,chalk),row(33.033,.181,.126,granite)],stucco,false);
    for(const s of both){
      for(const d of both)beam(m,[s*2.716,29.298,d*2.429],[s*.27,32.844,d*.241],.123,white,M.matte,5);
      beam(m,[0,29.262,s*2.438],[0,32.843,s*.189],.129,white,M.matte);
    }
    m.box(0,34.443,0,.183,2.941,.193,slate,M.metal);
    m.box(0,34.796,0,1.937,.194,.191,slate,M.metal);
    const entrance=m.at(0,0,2.699);
    arch(entrance,0,.018,.039,4.141,5.534,stone,bark,.371,.453,17);
    for(let j=-5;j<=5;j++){
      const x=j*.367,h=3.181-.064*abs(j);
      ledge(entrance,x,h/2,.081,.343,h,.127,j%2?teak:oak,M.wood);
      if(j%2)ledge(entrance,x,1.648,.207,.064,2.337,.081,bronze,M.metal);
    }
    for(const s of both)post(entrance,s*.237,.338,1.312,2.271,.071,brass);
    ledge(entrance,0,4.316,.099,.131,1.614,.121,brass,M.metal);
    ledge(entrance,0,4.631,.099,1.119,.126,.118,brass,M.metal);
  }
  function buttresses(m){
    for(const s of both){
      for(let j=0;j<13;j++){
        const u=j/12,x=(3.513+j*.943)*s,h=5.579+18.612*(1-u)**2.143;
        const f=m.at(x,0,1.549-1.339*u);
        // Polygonal columns continue through the roofline as individual
        // stepped fingers. A slit of sky separates their projecting caps.
        f.box(0,h*.5-.279,-1.967,.982,h-.427,4.114,stone,stucco);
        f.turn([[-.077,.539,ash],[.542,.577,stone],[h-.388,.533,chalk],
          [h,.486,white],[h+.138,.329,snow]],6,stucco,false);
        f.box(0,h-.677,-1.886,.893,.353,3.737,white,stucco);
        f.turn([[h-.623,.187,ash,0,-3.844],[h-.301,.166,snow,0,-3.844]],6,stucco);
        for(const z of [.154,-4.052]){
          const rear=z<0,a=f.at(.431*s,0,z,rear?PI:0);
          const base=1.439,top=h*.879;
          ledge(a,0,(top+base)*.5,0,.219,top-base,.081,glass,M.glass);
          for(let l=0;l<3;l++)face(a,0,base+(top-base)*(.227+.273*l),.087,.199,.085,brass);
        }
      }
      const b=m.at(15.119*s,0,-.496,s*PI/2);
      b.box(0,2.149,0,4.439,4.497,1.212,chalk,stucco);
      for(let j=-1;j<=1;j++)windowBay(b,j*1.381,2.47,.624,.717,2.476,white,glass);
      b.box(0,4.451,0,4.668,.231,1.365,ash,ashlar);
    }
  }
  function nave(m){
    const end=m.at(0,0,-11.871);
    end.turn([[-.436,4.701,ash],[.89,4.67,stone],[8.733,4.552,chalk],
      [8.994,4.866,ash],[11.672,1.871,chalk],[12.414,.052,ash]],16,stucco,false);
    for(let i=0;i<9;i++){
      const a=end.at(0,0,0,PI/2+i*PI/8);
      arch(a,2.026*.41,1.592,4.519,.839,6.11,white,glass,.136,.096,6);
      ledge(a,0,4.361,4.451,.417,8.743,.363,chalk,stucco);
    }
    m.box(0,5.641,-7.322,10.647,11.38,10.264,chalk,stucco);
    const roof=(x,y)=>[x,y,-2.116];
    for(const s of both){
      const a=m.at(5.346*s,0,-7.334,s*PI/2);
      a.box(0,1.633,.551,10.168,3.471,1.206,stone,stucco);
      for(let j=-2;j<=2;j++){
        const x=j*1.946;
        arch(a,x,4.227,.034,1.027,6.249,snow,glass,.154,.139,7);
        for(let l=0;l<4;l++)face(a,x,5.331+l*1.37,.074,.951,.074,bronze);
        ledge(a,x-.772,5.671,0,.378,11.357,1.668,white,stucco);
        ledge(a,x-.772,2.931,1.55,.411,5.941,.607,stone,stucco);
      }
      const p=roof(s*5.641,11.143),top=roof(0,15.786);
      const q=[s*5.641,11.143,-12.732],ridge=[0,15.786,-12.732];
      const points=[p,q,ridge,top];
      if(s<0)points.reverse();
      m.quad(...points,stone,M.metal);
      for(let j=0;j<12;j++){
        const z=-2.443-.911*j;
        beam(m,[5.641*s,11.212,z],[0,15.822,z],.085,chalk);
      }
    }
    m.tri([-5.587,11.14,-12.701],[0,15.79,-12.701],[5.587,11.14,-12.701],chalk,stucco);
    beam(m,[0,15.873,-12.679],[0,15.873,-2.39],.133,ash);
  }

  // Corrugated metal cladding, painted window trim and steep gables
  // give the small houses along the approach individual silhouettes.
  function tinHouse(m,w,h,d,wall,roof,full=true){
    const rise=.541*w;
    m.box(0,h/2-.121,0,w,h+.263,d,wall,M.paint);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI),z=d/2+.033;
      f.tri([-w/2,h,z],[w/2,h,z],[0,h+rise,z],wall,M.paint);
      if(full)for(let j=-11;j<=11;j++){
        const x=w*j/23;
        const height=h+rise*(.944-abs(j)/11);
        ledge(f,x,height/2,z,.046,height,.043,tint(wall,.811),M.paint);
      }
      windowBay(f,0,h+rise*.379,z+.055,w*.189,rise*.52,white,glass);
      for(const d of both){
        beam(f,[w*.564*d,h-.08,z+.171],[0,h+rise+.152,z+.171],.111,white);
        ledge(f,d*w*.472,h*.5,z,.211,h+.103,.146,white,M.wood);
      }
      for(let l=0;l<(full?2:1);l++){
        const y=(l+.52)*h/(full?2:1);
        for(let j=-1;j<=1;j++){
          const x=j*w*.302;
          if(!j&&!l){
            ledge(f,x,1.301,z+.053,1.172,2.639,.143,white);
            face(f,x,1.269,z+.209,.989,2.501,oak,M.wood);
            face(f,0,1.957,z+.228,.658,.724,glass,M.glass);
            disk(f,.323,1.103,z+.229,.065,.088,brass,5);
          }else windowBay(f,x,y,z+.064,.191*w,1.431,white,glass);
        }
      }
      const side=m.at(0,0,0,s*PI/2);
      for(const t of both)windowBay(side,d*.216*t,h*.566,w/2+.025,1.224,1.598,white,glass);
      const edges=[[w*.562*s,h-.073,z+.159],[w*.562*s,h-.071,-z-.159],
        [0,h+rise+.148,-z-.159],[0,h+rise+.148,z+.159]];
      if(s<0)edges.reverse();
      m.quad(...edges,roof,M.metal);
    }
    m.box(-w*.283,h+rise*.471,-.862,.642,rise*1.23,.774,granite,ashlar);
    m.box(-w*.283,h+rise*1.107,-.862,.819,.169,.957,slate,M.metal);
  }

  function hallgrim(m,q,world){
    const g=atlas.pad(m,q,world,{r:21.221,h:1.739,ratio:.926,kind:"quay",color:granite,top:0xa7a296});
    const church=g.at(0,.964,1.827);
    g.box(0,.398,.487,32.427,1.126,8.86,granite,ashlar);
    g.box(0,.421,-8.461,12.784,1.053,10.387,granite,ashlar);
    church.at(0,0,-11.871).turn([[-1.171,5.183,granite],[.18,5.087,stone]],16,ashlar);
    nave(church);
    buttresses(church);
    spire(church,world);
    for(let j=0;j<6;j++){
      const y=.962-j*.159;
      g.box(0,y*.5,5.014+j*.423,9.239+.367*j,y,.453,stone,ashlar);
    }
    for(const s of both){
      const x=s*11.922;
      tinHouse(g.at(s>0?13.312:x,0,s>0?6.618:8.22,-s*.119),5.41,5.852,5.161,s>0?terra:blue,s>0?patina:red);
      tinHouse(g.at(x,0,-7.315,.266*s),6.282,6.341,5.812,s>0?amber:patina,slate);
      for(let j=0;j<3;j++){
        const f=g.at((4.961+j*1.788)*s,0,9.296+.371*j);
        f.turn([[-.086,.301,slate],[.539,.229,iron],[.663,.262,ash],
          [3.771,.273,slate],[3.937,.393,cream],[4.377,.398,snow],[4.482,.461,iron]],7,M.metal);
      }
      for(let j=0;j<3;j++)adult(g.at(s*(1.66+.89*j),.964-j*.159,5.034+j*.424,s*1.246),
        q(1.636,1.841),j%2?amber:blue,iron,j-1);
      const alcove=s>0?g.at(-4.463,0,13.296,.087):g.at(-10.49,0,12.952,.599);
      alcove.box(0,.287,0,4.513,.647,1.682,granite,ashlar);
      for(let j=-1;j<=1;j++)crown(alcove,q,1.366*j,.896,0,.922,1.271,pine,5);
    }
    const sign=g.at(8.651,0,12.562,.381);
    for(const s of both){
      post(sign,s*5.774,0,-.116,5.804,.157,iron);
      sign.box(s*5.774,.376,0,.626,.814,.621,granite,ashlar);
      beam(sign,[s*5.774,2.411,0],[s*4.449,3.813,0],.103,iron);
      pebble(sign,s*5.774,6.077,0,.199,.261,.191,cream,M.light);
    }
    sign.box(0,4.729,0,12.874,2.512,.47,iron,M.paint);
    for(const y of [3.553,5.888])sign.box(0,y,.183,13.021,.151,.277,patina,M.metal);
    relief(sign.at(.181,3.851,.247),"REYKJAVIK",1.389,white,M.paint,.877);
    beam(sign,[3.741,5.414,.346],[4.086,5.696,.346],.097,white,M.paint,6);
    for(const s of both)guard(g.at(s*5.619,0,16.399),4.561,6,ash);
  }
  function vapour(m,q,world,h,phase){
    const cloud=world.move(m,t=>[.264*sin(1.122*t+phase),.147*cos(1.633*t+phase),.111*sin(t+phase),
      .156*cos(t*.716+phase),.052*sin(t),-.094-.152*cos(t*.917+phase)]);
    for(let i=0;i<3;i++){
      const centre=cloud.at(1.276*cos(i*2.399),0,1.116*sin(i*2.399));
      const height=h*q(.586,1.031),r=q(.516,1.043);
      const slice=(u,w,c)=>ring(9,a=>{
        const d=w*r*(1+.217*sin(3*a+u*5.13)+.067*cos(4*a-2*u));
        return [cos(a)*d+height*.28*u*u,u*height+.117*sin(3*a)*w,
          d*sin(a)*.734+.238*sin(5.43*u),tint(c,.938+.051*sin(a*2+u*7))];
      });
      const row=[[-.181,.27,sky],[.139,.406,0xb6ccd4],[.382,.788,0xd4e7ed],[.491,.606,snow],
        [.617,.954,0xc0d9df],[.817,1.111,0xeaf0f3],[.917,.663,snow],[.98,.271,snow]];
      const layers=row.map(v=>slice(...v));
      centre.skin(layers,M.falls);
      centre.cap(layers.at(-1),[height*.297,height,-.091,snow],M.falls);
      for(let j=0;j<3;j++){
        const u=.473+.198*j;
        pebble(centre,height*.281*u*u+.537*cos(j+1),height*u,.372*sin(3.44*j+1),
          .563*r,.149*height,.587*r,snow,M.falls,5);
      }
    }
  }
  function spring(m,q,w,d){
    const outline=ring(24,a=>[w*cos(a),d*sin(a),q(.97,1.059)]);
    const row=(y,f,c)=>outline.map(([x,z,r])=>[x*f*r,y,z*f*r,c]);
    m.skin([row(-.396,1.068,slate),row(.486,1.047,granite),row(.923,.979,ash),
      row(1.039,.946,stone),row(1.041,.846,snow),row(.713,.813,lagoon)],rubble,false);
    const rim=row(.816,.851,pool),well=row(.817,.602,lagoon);
    m.skin([rim,well],M.falls);
    m.cap(well,[0,.818,0,sea],M.falls);
    for(let i=0;i<24;i+=3){
      const [x,z,r]=outline[i];
      pebble(m,x*.982,.439,z*.982,r*.788,r*.816,r*.796,i%2?granite:slate,M.rock);
    }
    for(const s of both){
      const f=m.at(s*1.173,0,d*.864);
      post(f,0,-.911,.413,1.897,.084,stone);
      post(f,0,.142,.829,1.877,.084,stone);
      beam(f,[0,1.766,.142],[0,2.218,-.389],.087,ash);
      beam(f,[0,2.218,-.389],[0,1.766,-.911],.087,ash);
    }
  }
  function basaltOrgan(m,q,h,r,n){
    for(let j=0;j<n;j++){
      const a=j*2.39996,u=Math.sqrt(j/n),w=r*q(.268,.443);
      const f=m.at(cos(a)*u*r,0,sin(a)*u*r*.717,a);
      const y=q(.78,1.127)*h*(1.124-.686*u),c=tint(slate,q(.799,1.36));
      f.turn([[-.74,w,slate],[.177*y,w,c],[.89*y,w*.866,c,.23],[y*.986,w*.817,ash,.286],
        [y,w*.778,snow,.298]],6,rubble,false);
    }
  }
  function baths(m,q,i,world){
    const g=atlas.pad(m,q,world,{r:14.344,h:1.824,color:slate,top:i===2?stone:0x9ca76a});
    const s=i%2===0?1:-1;
    const poolside=g.at(1.531*s,0,3.719,.176*s);
    spring(poolside,q,5.671,3.891);
    vapour(poolside.at(.112,.748,-.756),q,world,4.594+i*.918,i*.771);
    if(i===0){
      const cabin=g.at(-3.615,0,-4.573,.311);
      tinHouse(cabin,7.284,3.331,4.787,oak,red,false);
      for(const d of both)cabin.box(3.494*d,1.673,2.414,.253,3.372,.309,teak,M.wood);
      cabin.box(0,.222,3.003,7.382,.468,1.472,teak,M.wood);
      adult(cabin.at(2.224,.457,3.192,-.613),1.799,snow);
      basaltOrgan(g.at(5.738,0,-4.764),q,8.314,3.282,13);
    }else if(i===1){
      basaltOrgan(g.at(-3.961,0,-5.692),q,11.642,4.022,16);
      spring(g.at(5.939,0,-3.819,.344),q,3.411,3.362);
      const jet=world.move(g.at(5.719,0,-3.841),t=>[0,.134+3.711*cos(1.587*t),0,.323*t]);
      jet.turn([[-4.461,.791,sea],[.971,.631,lagoon],[2.538,.463,pool],
        [4.261,.718,sky],[5.356,.291,snow]],8,M.falls);
      for(let j=0;j<7;j++){
        const f=jet.at(0,0,0,j*2.39996);
        pebble(f,.712+j*.119,4.238+.927*sin(j),0,.158,.337,.181,sky,M.falls,5);
      }
    }else if(i===2){
      const f=g.at(-4.491,0,-3.099,.279);
      for(const d of both){
        const a=f.at(d*2.086,0,0);
        a.turn([[-.112,1.727,slate],[.343,1.831,ash],[.62,1.744,sea],
          [5.176,1.721,stone],[5.781,1.247,chalk],[6.084,.51,ash]],11,M.metal);
        for(let l=0;l<4;l++)a.turn([[1.214+l*1.117,1.764,ash],
          [1.341+l*1.117,1.764,slate]],11,M.metal,false,false);
        a.ladder(0,1.802,0,5.63,amber);
        post(a,0,0,5.972,8.376,.318,ash);
      }
      beam(f,[-2.389,8.173,0],[2.381,8.173,0],.321,stone);
      for(const y of [2.651,3.371])beam(f,[3.109,y,0],[6.684,y,0],.198,amber);
      tinHouse(g.at(4.847,0,-4.861,-.413),5.694,3.14,4.183,sea,slate,false);
    }else if(i===3){
      const f=g.at(2.765,0,-4.783,-.148);
      for(let j=0;j<4;j++){
        const y=j*1.611;
        f.box(0,y+.758,1.721-.944*j,8.621-.811*j,1.667,3.251,slate,rubble);
        f.box(0,y+1.611,1.721-.944*j,6.108-.744*j,.099,3.237,pool,M.falls);
        face(f,0,y+.809,3.371-.944*j,4.221-.48*j,1.733,sky,M.falls);
        for(const d of both)pebble(f,d*(3.677-.379*j),y+1.632,2.576-.944*j,1.187,.748,.746,ash);
      }
      basaltOrgan(g.at(-5.641,0,-4.677),q,9.573,3.75,11);
      basaltOrgan(g.at(7.459,0,-1.318),q,6.976,2.311,8);
    }else{
      const f=g.at(-4.213,0,-3.793,.211);
      for(const d of both)for(const x of [-3.634,-1.224,1.224,3.634])post(f,x,d*1.766,-.192,4.584,.127,oak,M.wood);
      f.box(0,2.079,-1.774,7.331,4.317,.225,blue,M.paint);
      hip(f,0,4.522,0,8.622,5.144,2.132,1.018,red,M.metal);
      f.box(0,.193,0,8.011,.471,4.417,teak,M.wood);
      for(let j=-1;j<=1;j++){
        const x=2.461*j;
        ledge(f,x,1.832,-1.65,1.936,2.633,.102,white,M.wood);
        face(f,x,1.828,-1.521,1.713,2.499,j===0?amber:patina,M.wood);
        disk(f,x+.576,1.724,-1.476,.094,.113,bronze);
      }
      guard(f.at(2.346,.436,2.133),2.749,4,white);
      adult(f.at(-2.328,.433,1.556),1.733,white);
      basaltOrgan(g.at(4.719,0,-5.117),q,10.741,4.117,17);
    }
  }
  atlas.add("reykjavik",{main:hallgrim,shore:baths,barrier:pipes,emblem:geyser,
    view:{distance:74,height:40.147,x:1.29,angle:.595}});
  // A decorative wheel mounted upright in the square. The numbered
  // rotor and the bead move independently inside a fixed mahogany rim.
  const numbers=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,
    16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const glyphs=["012345","12","01643","01623","5612","05623","054326","012","0123456","012356"];
  const segments=[[-1,1.72,1,1.72],[1,1.72,1,0],[1,0,1,-1.72],[-1,-1.72,1,-1.72],
    [-1,0,-1,-1.72],[-1,1.72,-1,0],[-1,0,1,0]];
  function pocketNumber(m,j,r,z,u){
    const digits=String(numbers[j]),a=TAU*j/numbers.length;
    const point=(x,y)=>[(r+y*u)*sin(a)+u*x*cos(a),(r+y*u)*cos(a)-u*x*sin(a),z];
    for(let i=0;i<digits.length;i++)for(const id of glyphs[digits[i]]){
      const offset=(i+.5-.5*digits.length)*2.864;
      const [x,y,t,v]=segments[id],w=x===t?.218:0,h=y===v?.217:0;
      const l=Math.min(x,t)+offset-w-.034,b=Math.min(y,v)-h-.034;
      const right=Math.max(x,t)+offset+w+.034,top=Math.max(y,v)+h+.034;
      m.quad(point(l,b),point(right,b),point(right,top),point(l,top),white,M.paint);
    }
  }
  function wheel(m,r,world){
    const n=numbers.length;
    const p=(j,w,z,c)=>[sin(TAU*j/n)*w*r,cos(TAU*j/n)*w*r,z*r,c];
    const loop=(w,z,c)=>Array.from({length:n},(_,j)=>p(j,w,z,c));
    const rim=[loop(.822,-.132,bark),loop(.955,-.106,oak),loop(1,-.027,bronze),
      loop(.997,.114,brass),loop(.963,.159,gold),loop(.909,.137,oak),
      loop(.897,.049,bark),loop(.829,.049,teak),loop(.818,.099,brass)];
    m.skin(rim,M.metal);
    m.cap(rim[0],[0,0,-.132*r,bark],M.wood,true);
    const rotor=world?world.move(m,t=>[0,0,0,0,0,-t*.776]):m;
    const body=[loop(.821,-.109,oak),loop(.816,.081,bronze),
      loop(.373,.106,oak),loop(.131,.214,teak),loop(.066,.24,brass)];
    rotor.skin(body,M.wood);
    for(let j=0;j<n;j++){
      const c=!j?0x008446:j%2?rose:black;
      const a=j-.493,b=j+.493;
      rotor.quad(p(a,.59,.117),p(b,.59,.117),p(b,.809,.117),p(a,.809,.117),c,M.paint);
      rotor.quad(p(a,.424,.134),p(b,.424,.134),p(b,.572,.134),p(a,.572,.134),tint(c,.671),M.metal);
      if(world){
        pocketNumber(rotor,j,.701*r,.12*r,.0169*r);
        beam(rotor,p(a,.412,.141),p(a,.585,.141),r*.008,brass,M.metal,4);
        beam(rotor,p(a,.584,.131),p(b,.584,.131),r*.01,gold,M.metal,4);
        const point=p(j,.94,.151);
        disk(m,point[0],point[1],point[2],.013*r,.014*r,white,6);
      }
    }
    const ball=world?world.move(m,t=>[0,0,0,0,0,1.546*t+.212*sin(t)]):m;
    pebble(ball,0,.852*r,.121*r,.049*r,.049*r,.049*r,snow,M.light,8);
    disk(rotor,0,0,.181*r,.118*r,.201*r,brass,12);
    disk(rotor,0,0,.341*r,.135*r,.082*r,gold,10);
    for(let j=0;j<4;j++){
      const a=PI*.5*j+.593,u=[r*.287*cos(a),r*.287*sin(a),r*.323];
      beam(rotor,[0,0,r*.329],u,.026*r,brass);
      pebble(rotor,...u,.061*r,.061*r,.051*r,gold,M.metal,5);
    }
  }
  function wheelMark(m){
    m.turn([[.041,3.994,slate],[.42,4.282,ink],[.683,4.103,brass]],12,M.metal);
    for(const s of both)beam(m,[2.123*s,.513,0],[1.571*s,2.127,0],.321,bronze);
    wheel(m.at(0,4.838,0),4.217,null);
    // The player can approach a buoy from either side. Give its rear
    // a separate inlaid wheel, with a shallower hub for the mounting.
    const back=m.at(0,4.838,0,PI),n=numbers.length;
    const p=(j,r,z)=>[sin(j*TAU/n)*r,cos(j*TAU/n)*r,z];
    disk(back,0,0,.531,3.988,.163,brass,24);
    disk(back,0,0,.689,3.734,.093,black,24);
    for(let j=0;j<n;j++){
      const c=!j?0x00ab6e:j%2?rose:black;
      back.quad(p(j-.491,1.987,.8),p(j+.491,1.987,.8),
        p(j+.491,3.518,.8),p(j-.491,3.518,.8),c,M.paint);
      beam(back,p(j+.5,1.987,.826),p(j+.5,3.524,.826),.036,white,M.metal,4);
    }
    disk(back,0,0,.784,1.971,.14,teak,12);
    disk(back,0,0,.901,.512,.457,brass,9);
    for(const a of [0,PI/2]){
      const x=1.437*cos(a),y=1.437*sin(a);
      beam(back,[-x,-y,1.132],[x,y,1.132],.131,gold);
    }
  }
  function voiture(m){
    m.turn([[.014,4.679,black],[.273,4.814,slate],[.59,4.491,white]],12,M.metal);
    const f=m.at(0,.587,0,-.712);
    // Closed sections along the spine join the monocoque to its nose.
    const row=(z,y,w,h,c)=>ring(8,a=>[w*cos(a),y-h*sin(a),z,tint(c,.902-.127*sin(a))]);
    const body=[row(-3.71,.89,.73,.339,wine),row(-2.328,1.12,.836,.593,red),
      row(-1.368,1.437,.963,.851,rose),row(.021,1.239,.766,.518,red),
      row(1.539,1.21,.599,.384,rose),row(3.622,.772,.314,.268,red),row(3.984,.657,.196,.181,white)];
    f.skin(body,M.paint);
    f.cap(body.at(-1),[0,.591,4.09,red],M.paint);
    f.box(0,.518,-.443,3.134,.31,3.362,ink,M.metal);
    for(const s of both){
      const pod=f.at(1.039*s,0,0);
      pod.skin([row(-2.361,.853,.339,.291,wine),row(-.439,.998,.631,.539,rose),
        row(.899,.932,.722,.438,red),row(1.078,.943,.548,.316,ink)],M.paint);
      pod.rod([0,.913,.962],[0,.913,1.123],.299,.299,ink,M.metal,7,true);
      for(const d of both){
        const z=2.654*d,r=d===1?.754:.86;
        const tire=f.at(s*1.854,r,z,s*PI/2);
        disk(tire,0,0,-.448,r,.914,ink,14);
        disk(tire,0,0,.462,r*.789,.044,black,14);
        disk(tire,0,0,.499,r*.582,.053,ash,10);
        disk(tire,0,0,.553,r*.293,.067,black,8);
        for(const y of [.68,1.102])for(const x of both)
          beam(f,[s*.354,y,z+x*.651],[s*1.692,r,z],.081,iron,M.metal,4);
      }
      f.box(s*1.974,.451,3.861,.148,.657,1.235,red,M.paint);
      f.box(s*1.661,1.708,-3.591,.139,1.361,1.172,red,M.paint);
      f.box(s*.594,1.566,-3.477,.116,1.387,.274,iron,M.metal);
      beam(f,[s*.646,1.551,-.499],[s*.414,2.278,-.381],.079,ink);
      beam(f,[s*.414,2.278,-.381],[0,2.134,.812],.084,ink);
    }
    f.box(0,.272,3.883,3.947,.184,1.083,black,M.metal);
    f.box(0,.517,3.763,4.044,.118,.47,white,M.paint);
    f.box(0,2.173,-3.532,3.348,.264,1.03,white,M.paint);
    f.box(0,1.828,-3.312,3.327,.171,.563,red,M.paint);
    pebble(f,0,1.647,.163,.527,.459,.76,ink,M.glass,8);
    beam(f,[0,1.536,.866],[0,2.143,.814],.087,iron);
  }

  function battlement(m,w,h,d){
    const ochre=0xe1b688,quoin=0xd6c6aa;
    m.box(0,h/2-.133,0,w,h+.332,d,ochre,ashlar);
    for(const [y,v,t,c] of [[.727,1.533,.36,quoin],[1.669,.212,.511,stone],[h-3.98,.291,.214,cream],
      [h-.923,.339,.486,quoin],[h-.714,.219,.791,white],[h-.327,.582,.661,ochre],
      [h+.012,.213,.821,cream]])m.box(0,y,0,w+t,v,d+t,c,ashlar);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      const width=i%2?d:w,z=(i%2?w:d)*.5;
      for(let j=0;j<5;j++){
        const x=(j-2.27)*width/5;
        f.box(x,h+.749,z+.094,width*.126,1.484,.568,ochre,ashlar);
        f.box(x,h+1.489,z+.098,width*.143,.168,.696,cream,ashlar);
        const a=x+.143;
        for(const x0 of [a,a+.444])ledge(f,x0,h-1.355,z,.266,.626,.213,cream,ashlar);
      }
      for(const s of both){
        arch(f,s*width*.222,h-3.462,z+.039,.812,1.671,white,glass,.133,.138,6);
        for(let l=0;l<3;l++){
          const y=3.615+l*(h-9.83)/2;
          const x=s*width*.217;
          windowBay(f,x,y,z+.031,.788,1.631,cream,glass);
          for(const d of both)ledge(f,x+d*.571,y,z+.016,.347,1.723,.094,leafDark,M.wood);
          ledge(f,x,y+.961,z,.974,.176,.144,white,ashlar);
        }
      }
      for(let j=0;j<12;j++){
        const x=-width*.49,y=1.909+(h-3.323)*(j+.5)/12;
        ledge(f,x,y,z,.281+.183*(j%2),.949*(h-3.323)/12,.114,quoin,ashlar);
      }
    }
  }
  function shield(m){
    const p=(u,v)=>[u*(.911-.29*Math.max(0,-v)),v+.384*abs(u)*Math.max(0,-v),.104];
    ledge(m,0,.097,0,2.081,2.213,.068,white,ashlar);
    const n=6;
    for(let j=0;j<n;j++)for(let l=0;l<n;l++){
      const x=-1+(2*j+1)/n,y=-1+(2*l+1)/n;
      m.quad(p(x-1/n,y),p(x,y-1/n),p(x+1/n,y),p(x,y+1/n),red,M.paint);
    }
    for(const s of both)beam(m,[0,-1.087,.119],[s*.989,-.511,.119],.086,brass);
    m.box(0,1.141,.089,2.279,.207,.356,brass,M.metal);
    for(let j=-2;j<=2;j++){
      const y=1.986-.102*abs(j);
      m.rod([j*.403,1.151,.121],[j*.491,y,.164],.251,.048,gold,M.metal,6,true);
      pebble(m,j*.491,y,.164,.119,.133,.122,white,M.light);
    }
  }
  function palaceDoor(m){
    const marble=0xeae3d5;
    m.box(0,5.351,0,7.521,10.899,1.253,cream,stucco);
    arch(m,0,.12,.646,4.412,6.464,white,bark,.383,.467,15);
    for(let j=-5;j<=5;j++){
      const x=j*.379;
      ledge(m,x,2.236,.679,.332,4.193,.153,j%2?oak:bark,M.wood);
      for(let k=0;k<4;k++)disk(m,x,.744+1.035*k,.837,.06,.062,brass,5);
    }
    for(const s of both){
      const f=m.at(s*3.153,0,1.436);
      f.box(0,.718,0,1.523,1.473,1.782,marble,ashlar);
      f.turn([[1.418,.779,stone],[1.641,.763,white],[1.873,.527,marble],
        [6.127,.481,white],[6.316,.614,marble],[6.629,.764,white]],12,ashlar);
      for(let l=0;l<10;l++){
        const a=l*PI/5;
        beam(f,[.533*cos(a),1.864,.533*sin(a)],[.472*cos(a),6.129,.472*sin(a)],.065,cream,M.matte,4);
      }
      f.box(0,6.734,0,1.764,.36,1.723,marble,ashlar);
      for(let j=-1;j<=1;j++)f.box(j*.483,7.064,.126,.31,.369,1.661,stone,ashlar);
      beam(m,[s*4.344,7.272,2.051],[0,9.744,2.051],.183,white,M.matte);
      const turret=m.at(5.068*s,0,3.588);
      turret.box(0,.188,0,1.763,.393,1.911,stone,ashlar);
      turret.box(0,1.747,-.534,1.331,2.997,.188,white,M.wood);
      for(const d of both)turret.box(d*.673,1.774,.011,.133,2.977,1.308,red,M.wood);
      hip(turret,0,3.153,0,1.862,1.883,.996,.418,red,M.metal);
      adult(turret.at(0,.38,.362),1.942,white,ink);
      turret.box(0,2.327,.342,.374,.168,.458,black,M.fabric);
      post(turret,s*.448,.474,.421,2.586,.039,bronze);
    }
    m.box(0,7.322,.763,8.751,.44,2.825,white,ashlar);
    m.tri([-4.187,7.474,1.913],[4.187,7.474,1.913],[0,9.879,1.913],stone,ashlar);
    shield(m.at(0,8.437,2.096));
    m.box(0,11.632,1.812,10.359,2.353,1.114,wine,M.paint);
    relief(m.at(.191,10.942,2.401),"MONACO",1.388,white,M.paint,1.128);
    for(const y of [10.516,12.741])m.box(0,y,1.838,10.689,.131,1.311,brass,M.metal);
  }
  function residence(m){
    const w=30.718,d=11.681,h=14.796;
    m.box(0,h*.5-.061,0,w,h+.137,d,0xf0b77d,stucco);
    for(const y of [.647,5.288,10.219,14.499]){
      const t=y<1?1.371:.254;
      m.box(0,y,0,w+.491,t,d+.551,cream,ashlar);
      m.box(0,y+t*.542,0,w+.729,.134,d+.861,white,ashlar);
    }
    hip(m,0,14.714,0,w+.591,d+.688,2.437,4.976,terra);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2),n=i%2?4:11;
      const span=i%2?d:w,z=(i%2?w:d)/2+.027;
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*span/n;
        if(!i&&x>1&&x<8)continue;
        for(let l=0;l<3;l++){
          const y=3.057+l*4.564;
          const col=(j+l)%4?glass:0x50788d;
          if(!l&&(j%3===0))arch(f,x,.091,z,1.411,4.397,cream,oak,.185,.181,8);
          else{
            windowBay(f,x,y,z,1.204,2.364,white,col);
            ledge(f,x,y+1.403,z,1.874,.181,.207,white,ashlar);
            for(const s of both){
              ledge(f,x+s*.718,y,z+.023,.151,2.611,.122,cream,ashlar);
              if(l===1)ledge(f,x+s*1.004,y,z+.034,.419,2.529,.103,pine,M.wood);
            }
          }
        }
        if(!i){
          ledge(f,x,6.063,z,2.484,.319,.814,white,ashlar);
          guard(f.at(x,6.224,z+.743),2.277,6,iron);
        }
      }
      for(let j=0;j<n*3;j++)ledge(f,span*((j+.5)/(3*n)-.5),14.127,z,.246,.521,.309,cream,ashlar);
    }
    palaceDoor(m.at(4.127,0,d*.5+.231));
    for(const s of both){
      battlement(m.at(12.619*s,0,s===1?3.467:2.917),5.783,s===1?21.194:18.318,5.956);
      m.box(6.148*s,16.257,-3.491,.664,2.736,.921,cream,brick);
      m.box(6.148*s,17.716,-3.491,.897,.243,1.136,white,ashlar);
    }
    k.shore.flag(m.at(12.619,21.262,3.467),5.253,3.73,[red,white]);
  }

  function blossom(m,q,r,c){
    // Offset two whorls of cupped petals around a rolled bud. Bending
    // each tip away from the core keeps the flower open in profile.
    for(let i=0;i<9;i++){
      const f=m.at(0,0,0,i*2.39996);
      const d=(i<5?.811:.514)*r,y=q(.894,1.116)*r*(i<5?.73:1.021),col=tint(c,q(.758,1.181));
      const l=[-d*.795,y,d*.61],p=[0,-.076*r,0],v=[d*.795,y,d*.61];
      const b=[0,.372*y,.921*d],t=[0,1.326*y,.868*d];
      f.quad(l,p,b,t,tint(col,.831),M.matte);
      f.quad(t,b,p,v,col,M.matte);
    }
    pebble(m,0,.979*r,0,.33*r,.481*r,.33*r,c,M.matte,5);
  }
  function roses(m,q,w,count,reverse=false){
    m.box(0,.239,0,w,.567,1.657,0xe1b789,ashlar);
    m.box(0,.527,0,w+.123,.157,1.794,white,ashlar);
    m.box(0,.625,0,w-.239,.103,1.431,leafDark,48);
    for(let j=0;j<count;j++){
      const x=w*((j+.5)/count-.5),h=q(1.206,1.718);
      crown(m,q,x,h*.661,0,.724,.678,leaf,5);
      const a=m.at(x,h,0,q(-.881,.881));
      post(a,0,0,-.991,.067,.062,leafDark,M.wood,4);
      blossom(a,q,.461,(j%2===1)!==reverse?rose:white);
      for(const s of both){
        a.tri([0,-.362,0],[.524*s,.023,.276],[.344*s,-.534,.418],grass,50);
        a.tri([0,-.323,0],[.367*s,-.123,-.451],[.241*s,.031,-.091],leafDark,50);
      }
    }
  }
  function cypress(m,q,h,r){
    post(m,0,0,-.167,h*.83,r*.193,bark,M.wood);
    const row=(v,w,c)=>ring(8,a=>[r*w*cos(a)*q(.871,1.166),v*h,
      r*w*sin(a)*q(.932,1.134),tint(c,q(.821,1.221))]);
    const rows=[row(.113,.41,leafDark),row(.212,.881,pine),row(.463,1.027,leaf),
      row(.764,.679,leaf),row(.934,.314,pine),row(.994,.119,grass)];
    m.skin(rows,50);
    m.cap(rows.at(-1),[0,1.039*h,0,grass],50);
  }
  function ornamentalLamp(m){
    m.turn([[-.069,.368,iron],[.226,.413,iron],[.699,.173,bronze],[3.924,.081,iron],
      [4.127,.223,brass]],7,M.metal);
    for(const s of both){
      beam(m,[0,3.376,0],[s*.681,4.087,0],.083,iron);
      post(m,s*.678,0,4.041,4.325,.109,bronze);
      pebble(m,s*.668,4.656,0,.316,.422,.31,cream,M.light,7);
    }
    post(m,0,0,4.116,5.156,.098,brass);
    pebble(m,0,5.319,0,.389,.476,.384,white,M.light,7);
  }
  function principality(m,q,world){
    const g=atlas.pad(m,q,world,{r:21.326,h:2.631,ratio:.941,kind:"quay",color:0xb19782,top:0xddc4a4});
    residence(g.at(0,0,-3.771));
    const gallery=g.at(-6.697,0,6.413,.076);
    gallery.box(0,.421,0,10.713,.899,3.713,stone,ashlar);
    gallery.box(0,.947,0,10.928,.223,3.946,white,ashlar);
    for(const s of both){
      gallery.box(3.479*s,1.619,0,2.139,1.271,2.962,cream,ashlar);
      post(gallery,s*3.481,0,1.883,3.473,.446,brass,M.metal,8);
      beam(gallery,[s*4.771,.94,-1.288],[s*1.737,7.743,-1.446],.269,iron);
      beam(gallery,[s*2.176,7.714,-1.446],[0,7.714,-.642],.373,iron);
    }
    wheel(gallery.at(0,7.741,0),6.182,world);
    for(const s of both){
      cypress(g.at(16.683*s,0,3.47),q,9.847,1.313);
      cypress(g.at(15.109*s,0,6.53),q,7.371,1.137);
      roses(g.at(s*10.397,0,11.027,-.528*s),q,7.821,7,s===1);
      if(s>0)ornamentalLamp(g.at(6.92,0,12.774));
      ornamentalLamp(g.at(s*13.462,0,7.177));
      for(let j=0;j<3;j++){
        const f=g.at((2.431+j*1.378)*s,0,10.729-1.071*j,s*1.47-.108*j);
        adult(f,q(1.61,1.887),[red,blue,white][j],iron,j-1);
      }
    }
    const steps=g.at(0,0,16.541);
    for(let j=0;j<9;j++){
      const y=.171+j*.316;
      steps.box(0,-y-.487,.43*j,9.586,1.036,.531,stone,ashlar);
    }
    for(const s of both){
      const f=g.at(6.142*s,0,15.383);
      f.box(0,.361,0,1.723,.827,1.673,cream,ashlar);
      pebble(f,0,1.407,0,.682,.681,.685,white,M.matte,9);
      guard(f.at(2.711*s,0,-.737,-.442*s),4.272,6,iron);
    }
  }
  function arcade(m,q){
    for(const s of both){
      const f=m.at(s*4.059,0,0);
      f.turn([[-.336,.836,stone],[.345,.831,white],[.807,.697,cream],
        [6.089,.526,white],[6.369,.779,white]],9,ashlar);
      f.box(0,6.452,0,1.778,.328,1.712,white,ashlar);
    }
    const p=(a,z)=>[4.012*cos(a),6.643+4.012*sin(a),z];
    for(let i=0;i<12;i++){
      const a=i*PI/12,b=a+PI/12;
      for(const s of both)beam(m,p(a,.627*s),p(b,.627*s),.133,leafDark);
      beam(m,p(a,-.716),p(a,.716),.086,pine);
      const [x,y,z]=p(a+.126,.231);
      crown(m,q,x,y,z,.827,.931,i%2?pine:leaf,5);
      blossom(m.at(x,y+.422,.812),q,.446,i%2?red:white);
    }
    beam(m,p(PI,-.716),p(PI,.716),.086,pine);
    adult(m.at(-.442,0,.912,.742),1.79,blue);
    adult(m.at(.526,0,1.117,-.456),1.707,white,iron,-1);
  }
  function fontvieille(m,q,i,world){
    const g=atlas.pad(m,q,world,{r:14.66,h:2.112,ratio:.934,kind:"quay",color:0xbc9d84,top:0x9ca554});
    const s=i%2===0?1:-1;
    const garden=g.at(0,0,0,.127*i-.216);
    garden.box(0,.046,4.113,3.097,.107,13.821,cream,ashlar);
    for(const d of both){
      roses(garden.at(5.444*d,0,5.946,-.332*d),q,6.312,5,d===s);
      cypress(garden.at(8.167*d,0,-3.273),q,q(8.836,12.226),1.342);
      cypress(garden.at(9.371*d,0,-.694),q,q(7.796,10.129),1.212);
    }
    if(i===0){
      arcade(garden.at(0,0,-.524),q);
    }else if(i===1){
      const f=garden.at(0,0,-1.118);
      f.turn([[-.261,4.92,stone],[.754,4.837,cream],[1.113,5.147,white],[1.242,5.037,white],
        [1.046,4.339,lagoon]],16,ashlar);
      f.turn([[.981,1.41,ash],[2.45,.477,white],[3.73,.586,cream],[4.099,2.354,white],
        [4.373,2.649,stone],[4.558,2.493,pool],[4.448,.582,lagoon]],14,ashlar);
      const jets=world.move(f.at(0,4.262,0),t=>[0,.162*sin(1.844*t),0,t*.329]);
      for(let j=0;j<9;j++){
        const a=jets.at(0,0,0,TAU*j/9);
        const p=u=>[.976*u*u,6.417*u-6.618*u*u,1.633*u];
        for(let l=0;l<6;l++)beam(a,p(l/6),p((l+1)/6),.071,pool,M.falls,4);
        const outlet=f.at(0,0,0,TAU*j/9);
        beam(outlet,[0,4.466,2.56],[0,1.057,3.444],.112,sky,M.falls,4);
      }
      f.turn([[4.212,.642,white],[5.789,.446,brass],[6.614,.622,white]],9,M.metal);
      blossom(f.at(0,6.587,0),q,1.146,red);
      ornamentalLamp(f.at(6.37,0,1.141));
    }else if(i===2){
      const f=garden.at(0,0,-2.047);
      f.turn([[-.177,4.977,stone],[.276,4.846,white],[.536,4.253,cream]],12,ashlar);
      for(let j=0;j<8;j++){
        const a=f.at(0,0,0,(j+.5)*PI/4);
        post(a,0,3.829,.472,6.34,.234,white,M.matte,7);
        if(j!==0)guard(a.at(1.347,.55,3.251,.394),2.697,6,white);
      }
      f.turn([[6.183,4.618,white],[6.432,4.667,cream],[6.719,4.921,terra],
        [8.764,2.041,red],[9.376,1.782,white],[10.61,.269,terra]],8,M.metal,false,true,PI/8);
      post(f,0,0,10.339,11.666,.098,brass);
      pebble(f,0,11.766,0,.261,.287,.262,gold,M.light);
      adult(f.at(-1.733,.543,2.093),1.768,blue);
      adult(f.at(-.89,.543,1.872),1.673,red);
      roses(garden.at(0,0,-7.816),q,8.231,6);
    }else if(i===3){
      const f=garden.at(0,0,-2.341);
      f.box(0,3.536,0,11.581,7.143,5.183,peach,stucco);
      hip(f,0,7.112,0,12.112,5.922,2.432,1.324,terra);
      for(let j=-2;j<=2;j++){
        arch(f,j*2.211,.148,2.621,1.388,3.212,cream,j?glass:oak,.211,.157,7);
        windowBay(f,j*2.211,5.499,2.621,1.298,1.726,white,glass);
        f.box(j*2.211,3.792,3.183,2.027,.158,1.351,stone,ashlar);
        guard(f.at(j*2.211,3.862,3.764),1.932,5,iron);
      }
      for(const d of both){
        const a=garden.at(4.484*d,0,2.746);
        post(a,0,0,0,3.614,.076,oak,M.wood);
        a.turn([[3.149,1.789,red],[3.387,1.647,white],[3.902,.156,red]],8,M.fabric,false);
        a.turn([[1.024,.731,white],[1.13,.731,white]],8,M.metal);
      }
    }else{
      const f=garden.at(0,0,-1.019,.314);
      f.turn([[0,5.627,stone],[.431,5.517,white],[.736,5.21,black]],16,ashlar);
      const display=world.move(f.at(0,.769,0),t=>[0,0,0,t*.332]);
      voiture(display);
      for(const s of both)k.shore.flag(garden.at(4.224*s,0,-4.862),9.274,2.697,[red,white]);
      ornamentalLamp(garden.at(-6.919,0,1.957));
      ornamentalLamp(garden.at(6.919,0,1.957));
    }
  }
  atlas.add("monaco",{main:principality,shore:fontvieille,barrier:wheelMark,emblem:voiture,
    view:{distance:68,x:1.075}});
})();
