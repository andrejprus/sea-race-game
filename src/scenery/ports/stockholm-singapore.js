(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,adult,face,ledge,windowBay,relief,arch,hip,crown,both,brick,ashlar,stucco,rubble}=k.shore;
  const {PI,cos,sin,abs}=Math;
  const white=0xfff8dd,ivory=0xffdfa0,gold=0xffc225,bronze=0xb0762c,brass=0xc99741;
  const crimson=0xaf3127,clay=0x9c4833,iron=0x273b42,slate=0x3f5150,patina=0x378573,verdigris=0x6bb297;
  const glass=0x1f3849,indigo=0x183a62,royal=0x115eab,azure=0x278ed1,ink=0x142434;
  const pearl=0xc8d7ce,steel=0x85969c,basalt=0x665b57,bark=0x4e3727,oak=0x8e552b,teak=0xb27645;
  const grass=0x83a543,leaf=0x477938,spruce=0x215643,coral=0xf15f32,magenta=0xd73795,plum=0x762372;
  const aqua=0x32d4d7,teal=0x0c7589,violet=0x6853bb,pink=0xff84e5,orchid=0xffcdc6;
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const beam=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.metal,n=5)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  function bulb(m,x,y,z,w,h,d,c,mat=M.metal,n=7){
    const row=(t,f,l)=>ring(n,a=>[x+f*w*cos(a),y+t*h,z+f*d*sin(a),tint(c,l+.046*sin(a))]);
    const rows=[row(-.81,.577,.673),row(-.331,.938,.878),row(.266,.97,1),row(.811,.579,1.083)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,c],mat,true);
    m.cap(rows.at(-1),[x,y+h,z,c],mat);
  }
  function guard(m,w,n,c=pearl){
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,.527,0,.076,1.054,.086,c,M.metal);
    for(const y of [.23,.62,1.034])m.box(0,y,0,w+.079,.073,.093,c,M.metal);
  }

  // The Swedish steam launch has an enclosed upper wheelhouse and slim
  // counter stern. A Singapore river boat carries an open passenger deck
  // under a canopy and sits lower on a fuller, flatter transom.
  function launch(m,world,south=false){
    const length=south?9.53:10.91,beamWidth=south?3.29:2.86;
    const g=world.move(m,t=>[.116*sin(t*.4),.087*cos(t*1.27),.231*sin(t*1.151),
      .04*sin(t*.623),.026*sin(t*1.62),.031*cos(t*.92)],{length,beam:beamWidth,draft:south?.473:.612});
    const depth=length/2,width=beamWidth/2,c=south?oak:ink;
    const shape=(y,w,d,c)=>ring(24,a=>{
      const v=sin(a),cut=south?1-.217*v-.209*v*v:1-.244*v*v;
      const sheer=(south?.443:.211)*v**4+.096*v;
      return [cos(a)*width*w*cut,y+sheer,d*depth*v,c];
    });
    const deck=shape(.976,.901,.949,south?teak:pearl);
    g.skin([shape(-.874,.641,.711,crimson),shape(-.271,.894,.892,crimson),
      shape(.131,.977,.969,c),shape(.674,1,.995,c),shape(.729,1.027,1,south?crimson:white),
      shape(.901,1.008,1,south?coral:white),shape(1.047,.995,.99,oak),deck],M.paint);
    g.cap(deck,[0,.974,0,teak],M.wood);
    for(const s of both){
      const f=g.at(0,0,0,s*PI/2);
      for(let j=-2;j<=2;j++){
        const w=width*(1-.073*j*j);
        if(!south)f.rod([1.62*j,.474,w-.217],[1.62*j,.474,w+.03],.113,.113,pearl,M.metal,7,true);
        else f.rod([1.343*j,.667,w-.147],[1.343*j,.667,w+.143],.277,.277,ink,M.metal,9,true);
      }
      post(g,.642*s,3.682,.943,1.567,.086,iron);
      beam(g,[.642*s,1.481,3.407],[.642*s,1.481,3.916],.111,iron);
    }
    if(south){
      g.box(0,1.2,-.391,2.673,.471,5.866,oak,M.wood);
      for(let i=-2;i<=2;i++){
        const z=1.227*i-.339;
        g.box(0,1.551,z,2.006,.156,.433,teak,M.wood);
        for(const s of both)post(g,s*1.128,z,1.333,3.272,.079,crimson,M.wood);
        if(i!==0)adult(g.at(.533*cos(i*2),1.582,z,1.196),1.424,i<0?white:azure,indigo);
      }
      hip(g,0,3.134,-.343,3.078,6.167,.518,.763,coral,M.fabric);
      for(const s of both)g.box(s*1.448,3.127,-.343,.206,.177,6.066,crimson,M.wood);
      g.box(0,1.557,2.747,1.431,1.017,.811,teal,M.paint);
      adult(g.at(0,1.027,2.162),1.822,crimson);
      return;
    }
    g.box(0,1.984,-.431,2.259,2.067,6.739,white,M.paint);
    g.box(0,3.047,-.431,2.611,.191,7.199,iron,M.metal);
    g.box(0,3.872,1.42,2.206,1.484,2.311,white,M.paint);
    g.box(0,4.657,1.42,2.413,.193,2.534,iron,M.metal);
    for(const s of both){
      const f=g.at(0,0,-.431,s*PI/2);
      for(let j=-3;j<=3;j++)windowBay(f,j*.893,2.26,1.153,.628,1.023,white,glass,false);
      guard(f.at(0,.971,1.238),5.867,8,white);
      const b=g.at(0,0,1.42,s*PI/2);
      for(const d of both)face(b,d*.517,3.974,1.129,.806,.81,glass,M.glass);
      face(g,s*.507,3.964,2.594,.933,.837,glass,M.glass);
      g.rod([s*.826,3.417,-2.636],[s*.826,3.417,-1.62],.236,.236,crimson,M.paint,7,true);
    }
    const pipe=g.at(0,3.141,-.741);
    pipe.turn([[0,.511,iron],[.273,.462,bronze],[1.674,.431,gold,0,-.096],
      [1.737,.472,crimson,0,-.112],[2.013,.443,iron,0,-.14],[2.382,.469,ink,0,-.164]],10,M.metal);
    post(g,0,2.121,4.683,6.842,.077,steel);
    beam(g,[-.744,5.821,2.121],[.744,5.821,2.121],.071,pearl);
    bulb(g,0,6.818,2.121,.133,.127,.133,white,M.light);
    for(const s of both)beam(g,[0,6.222,2.121],[s*.958,1.874,3.142],.026,steel);
  }

  function diadem(m,r,detail){
    const n=detail?16:12;
    m.turn([[.057*r,.76*r,bronze],[.146*r,.892*r,gold],[.239*r,.871*r,ivory],
      [.476*r,.942*r,gold],[.514*r,.966*r,bronze]],n,M.paint);
    const layer=(w,y,c,tip)=>ring(n,(a,j)=>{
      const h=tip&&j%2;
      return [r*(w+(h?.123:0))*cos(a),r*(y+(h?.446:0)),r*(w+(h?.123:0))*sin(a),c];
    });
    m.skin([layer(.953,.476,gold,false),layer(.984,.67,gold,true),
      layer(.793,.645,gold,true),layer(.719,.394,bronze,false)],M.light,false);
    if(detail)for(let j=1;j<n;j+=2){
      const a=j*TAU/n;
      bulb(m,r*1.093*cos(a),1.093*r,r*1.093*sin(a),.101*r,.11*r,.101*r,gold,M.light,5);
    }
  }
  function crownsMark(m){
    m.turn([[.043,4.181,indigo],[.361,4.611,royal],[.66,4.218,gold],[.917,3.831,indigo]],12,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI);
      const p=[[-4.312,7.42],[-4.112,3.691],[-3.126,2.118],[0,.57],
        [3.126,2.118],[4.112,3.691],[4.312,7.42]];
      p.forEach((v,j)=>{
        const u=p[(j+1)%p.length];
        f.tri([...v,.577],[...u,.577],[0,4.709,1.264],j%2?royal:indigo,M.paint);
        f.quad([...v,0],[...u,0],[...u,.577],[...v,.577],bronze,M.metal);
        beam(f,[...v,.577],[...u,.577],.151,gold);
      });
      for(const [x,y] of [[-1.837,4.812],[1.837,4.812],[0,2.021]])diadem(f.at(x,y,1.284),1.273,false);
    }
  }
  function crownsGate(m){
    m.turn([[.02,4.285,slate],[.282,4.54,patina],[.701,4.085,royal],[1.132,3.572,gold],
      [1.57,2.192,indigo],[1.941,1.713,royal],[2.15,1.631,gold]],16,M.metal);
    for(const s of both){
      const a=[0,.736,0],b=[s*3.756,2.195,0],c=[s*3.736,4.927,0],d=[s*2.293,5.284,0];
      beam(m,a,b,.327,patina);
      beam(m,b,c,.237,gold);
      beam(m,c,d,.196,bronze);
      beam(m,[-s*.119,1.73,0],d,.193,gold);
      diadem(m.at(s*2.327,5.131,0),1.733,true);
    }
    diadem(m.at(0,2.009,0),1.831,true);
  }

  function belfry(m,world){
    m.box(0,10.761,0,6.677,21.88,6.627,clay,brick);
    for(const [h,w,d,c] of [[.694,7.191,1.546,basalt],[1.637,7.043,.362,pearl],
      [19.446,6.853,.276,0x762f25],[21.232,6.943,.186,basalt],[21.641,7.238,.467,clay],
      [21.937,7.48,.173,patina],[22.197,6.876,.398,iron]]){
      m.box(0,h,0,w,d,w-.036,c,c===clay?brick:ashlar);
    }
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      if(i===0||i===1){
        arch(f,0,.115,3.376,3.387,5.361,brass,bark,.239,.237,12);
        for(let l=-4;l<=4;l++)ledge(f,l*.346,1.98,3.398,.312,3.727,.112,oak,M.wood);
        for(const y of [.949,2.638,3.672])ledge(f,0,y,3.511,3.143,.161,.081,iron,M.metal);
        for(const s of both)f.rod([s*.304,2.031,3.592],[s*.304,2.031,3.698],.12,.12,gold,M.metal,7,true);
      }
      for(let j=0;j<4;j++)for(const d of both){
        const x=d*(j%2?1.565:.669);
        windowBay(f,x,8.322+j*2.983,3.369,.378,1.181,basalt,ink,j===3);
      }
      for(let j=-4;j<=4;j++){
        const x=.71*j;
        arch(f,x,19.715,3.366,.433,1.137,0x973623,glass,.066,.094,5);
        ledge(f,x,21.023,3.39,.318,.24,.209,clay,brick);
      }
      // A paired timber guard, copper-clad pier and open bell bay
      // occupy each side of the square crown of the brick tower.
      guard(f.at(0,22.352,3.141),6.294,10,iron);
      for(const s of both){
        if(i%2===0)f.box(s*2.321,24.379,2.311,.511,4.418,.486,patina,M.metal);
        beam(f,[s*2.386,24.443,2.311],[s*1.418,26.109,2.318],.161,verdigris);
        post(f,s*2.318,2.597,22.386,26.318,.074,bronze);
      }
      f.box(0,26.181,2.339,4.882,.318,.311,verdigris,M.metal);
    }
    // Bells pivot about their bearings. Stagger the strokes for the
    // large front bell and the two smaller bells behind it.
    function peal(x,z,w,h,delay){
      if(x>=0)beam(m,[-2.331,25.987,z],[2.331,25.987,z],.109,iron);
      post(m,x,z,25.937,26.414,.104,bronze);
      const bell=world.move(m.at(x,25.981,z),t=>[0,0,0,0,.311*sin(t*2.73+delay),.173*cos(t*2.73+delay)]);
      bell.turn([[-h,w,bronze],[-.929*h,.941*w,gold],[-.783*h,.712*w,bronze],
        [-.294*h,.501*w,brass],[-.206*h,.46*w,gold],[-.174*h,.212*w,bronze],[0,.149*w,iron]],12,M.metal);
      bulb(bell,0,-h*1.016,0,.216*w,.303*w,.216*w,iron,M.metal);
    }
    peal(0,1.296,.968,2.312,.417);
    for(const s of both)peal(s*1.036,-1.067,.719,1.871,s*1.83);
    m.box(0,26.497,0,5.974,.481,5.956,patina,M.metal);
    m.turn([[26.618,4.337,verdigris],[27.071,3.473,patina],[27.435,2.841,0x28594f]],
      4,M.metal,false,true,PI/4);
    m.turn([[27.368,2.033,patina],[27.681,2.332,verdigris],[28.153,2.011,patina],
      [28.881,1.574,patina],[29.481,1.432,verdigris],[29.989,1.717,patina],
      [30.892,.642,verdigris],[31.489,.284,brass]],8,M.metal,false,true,PI/8);
    for(let j=0;j<8;j++){
      const a=m.at(0,0,0,j*PI/4);
      beam(a,[0,27.59,2.111],[0,29.418,1.336],.092,verdigris);
      beam(a,[0,29.439,1.339],[0,30.898,.634],.061,brass);
    }
    post(m,0,0,31.25,34.34,.138,brass);
    bulb(m,0,31.516,0,.304,.319,.304,gold,M.light);
    beam(m,[-1.631,34.118,0],[1.631,34.118,0],.112,gold);
    for(const s of both)diadem(m.at(s*1.573,33.963,0),1.136,true);
    diadem(m.at(0,31.916,0),1.172,true);
  }

  function lakeside(m){
    m.box(0,6.665,-1.727,24.763,13.436,9.493,clay,brick);
    m.box(0,8.943,4.441,24.763,8.884,2.967,clay,brick);
    for(const y of [4.539,13.312]){
      m.box(0,y,-.267,25.177,.412,12.915,0x672b24,brick);
      m.box(0,y+.254,-.267,25.423,.109,13.166,patina,M.metal);
    }
    hip(m,0,13.591,-.267,25.891,13.813,3.948,4.19,patina,M.metal);
    beam(m,[-8.923,17.533,-.267],[8.923,17.533,-.267],.127,bronze);
    for(let j=-5;j<=5;j++){
      const x=j*2.362;
      beam(m,[x,13.647,6.591],[x*.647,17.543,-.267],.047,verdigris);
      m.at(x,0,5.208).turn([[-.172,.475,basalt],[.217,.463,pearl],[.371,.341,basalt],
        [4.026,.281,pearl],[4.116,.412,basalt],[4.437,.492,pearl]],8,ashlar);
      for(let k=0;k<4;k++)ledge(m,x+k*.552-.832,13.003,5.964,.212,.301,.212,0x90301e,brick);
    }
    for(let j=0;j<10;j++){
      const x=(j-4.5)*2.362,z=5.948;
      arch(m,x,.187,3.067,1.442,3.701,0x8c412e,ink,.129,.126,7);
      arch(m,x,6.051,z,1.459,4.186,0x773226,glass,.161,.184,9);
      for(let i=-1;i<=1;i++)face(m,x+i*.39,7.926,z+.044,.063,3.248,teak);
      for(let i=0;i<5;i++)face(m,x,6.458+i*.646,z+.058,1.271,.056,teak);
      ledge(m,x,6.027,z+.02,2.076,.233,.21,pearl,ashlar);
      if(j%3===0){
        m.box(x,14.438,4.657,1.021,1.744,2.627,clay,brick);
        hip(m,x,15.312,4.657,1.309,2.893,.744,.246,patina,M.metal);
        face(m,x,14.728,5.991,.686,.834,glass);
      }
    }
    ledge(m,0,11.771,5.952,19.987,1.941,.257,0x652a21,brick);
    relief(m.at(.289,11.024,6.226),"STOCKHOLM",1.388,ivory,M.paint,1.263);
    for(const [angle,d,w,count] of [[PI,6.491,24.581,11],[-PI/2,12.411,9.293,4]]){
      const f=m.at(0,0,angle===PI?0:-1.761,angle);
      for(let j=0;j<count;j++){
        const x=(j+.5-count*.5)*w/count;
        for(let l=0;l<4;l++){
          if(l===0&&j%3===0)arch(f,x,.316,d,1.321,2.923,0x803429,iron,.13,.103,6);
          else windowBay(f,x,1.927+l*3.014,d,.941,1.723,teak,ink,l===2);
        }
      }
    }
    const cap=m.at(-8.04,0,-1.912);
    cap.turn([[15.787,1.352,patina],[17.449,1.173,iron],[18.913,1.154,patina],
      [19.283,1.439,verdigris],[20.56,.674,patina],[22.731,.126,brass]],8,M.metal,false);
    for(let j=0;j<8;j++)post(cap,1.12*cos(j*PI/4),1.12*sin(j*PI/4),17.277,18.994,.076,verdigris);
    bulb(cap,0,22.864,0,.344,.344,.344,gold,M.light);
    for(const s of both)guard(m.at(s*6.489,.01,7.119),9.927,8,iron);
    for(const s of both){
      adult(m.at(s*4.429,0,6.322,-s*.271),1.809,teal);
      adult(m.at(s*5.146,0,6.19,-s*1.2),1.718,crimson,iron,1);
    }
  }
  function stadshus(m,q,world){
    const g=atlas.pad(m,q,world,{r:21.434,h:1.757,ratio:.729,kind:"quay",color:basalt,top:0xc2b6a2});
    lakeside(g.at(-3.623,0,.749));
    belfry(g.at(11.781,0,3.493),world);
    for(const s of both){
      const tree=g.at(9.964*s,0,-9.326);
      post(tree,0,0,-.071,6.486,.314,bark,M.wood);
      crown(tree,q,0,6.87,0,2.418,4.261,leaf,8);
      for(let j=0;j<5;j++){
        const x=s*(4.138+1.216*j),z=11.833-.236*j;
        g.box(x,.312,z,1.317,.731,1.684,0x94523d,brick);
        crown(g,q,x,.95,z,.884,.687,grass,5);
      }
      for(let j=0;j<2;j++){
        const f=g.at((2.663+10.133*j)*s,0,j?8.255:11.967);
        f.turn([[0,.29,iron],[.273,.266,iron],[.761,.192,iron],[3.897,.112,slate],
          [4.041,.286,iron],[4.191,.278,ivory],[4.918,.372,white],[5.071,.447,iron],[5.483,.086,iron]],7,M.metal);
      }
    }
    for(let j=0;j<5;j++)g.box(0,.117,8.371+.571*j,4.697,.273,.479,basalt,ashlar);
    adult(g.at(1.612,0,11.761,1.811),1.814,royal);
    adult(g.at(-1.419,0,12.193,-1.49),1.724,gold);
    launch(m.at(5.842,0,17.192,PI/2),world);
  }

  function pine(m,q,h,r){
    m.turn([[-.318,.354,bark],[h*.217,.283,oak,.161],[h*.573,.192,bark,.074],
      [h*.96,.094,oak,-.212]],7,M.wood,false);
    for(let i=0;i<5;i++){
      const y=h*(.393+i*.121),w=r*(1-.165*i),c=tint(spruce,.817+.096*i);
      const n=10,a=q(0,TAU);
      const row=(v,f,l)=>ring(n,(t,j)=>{
        const lift=j%2===0?.033:-.047,dist=w*f*(j%2?.99:.65)*q(.91,1.14);
        return [cos(a+t)*dist,h*(v+lift*f)+y,sin(a+t)*dist,tint(c,l*q(.81,1.19))];
      });
      const base=row(-.046,.39,.61),middle=row(0,1,.913),peak=row(.108,.376,1.232);
      m.skin([base,middle,peak],50,false);
      m.cap(peak,[0,y+h*.161,0,leaf],50);
      if(i<3)for(let j=1;j<n;j+=2)beam(m,[0,y-.061*h,0],middle[j],.061,bark,M.wood,4);
    }
  }

  // The bull's dewlap hangs below a long nose. Shoulder and hips stay
  // planted as the shorter neck turns. Flattened antler paddles split
  // into individual tines at the margins, away from the head and ears.
  function antler(m,s,h){
    const p=(x,y,z)=>[x*h*s,y*h,z*h];
    const a=p(.069,.159,.217),b=p(.257,.227,.14),c=p(.478,.312,.027);
    m.rod(a,b,.036*h,.051*h,teak,M.wood,6);
    m.rod(b,c,.051*h,.039*h,ivory,M.wood,6);
    const palm=m.at(.459*h*s,.332*h,.049*h,.796*s);
    palm.turn([[-.089*h,.157*h,teak,0,0,.257],[.042*h,.219*h,ivory,.043*h*s,0,.202],
      [.117*h,.158*h,ivory,.128*h*s,0,.219]],7,M.wood);
    for(let j=0;j<6;j++){
      const x=.031+j*.067,y=.148+.072*sin(j*.64),t=(.059+j*.043)*s;
      palm.rod([(x-.091)*h*s,.028*h,0],[t*h,y*h,-.052*h],.031*h,.006*h,ivory,M.wood,5,true);
    }
    m.rod(b,p(.271,.358,.271),.027*h,.007*h,ivory,M.wood,5,true);
  }
  function moose(m,world,h,phase,bull=true){
    const p=(x,y,z)=>[x*h,y*h,z*h];
    const coat=bull?0x54382a:0x98603f,hide=0x86593c,hoof=0x282020;
    for(const s of both)for(const d of both){
      const offset=s*(d===1?.049:-.086),x=.114*s,z=.356*d+offset;
      const hip=p(x*.924,.633,z-.036*d-offset),knee=p(x,.347,d===1?z+.031:z-.074);
      const foot=p(x,.076,z+.054);
      m.rod(hip,knee,.081*h,.043*h,coat,M.matte,6);
      m.rod(knee,foot,.047*h,.031*h,0xbb9871,M.matte,5);
      m.at(...foot).turn([[-.076*h,.047*h,hoof,0,.023*h,1.83],[.012*h,.044*h,hoof,0,0,1.466],
        [.057*h,.027*h,hide]],5,M.matte,false);
    }
    const body=[[-.513,.071,.11,.662],[-.456,.161,.211,.675],[-.272,.197,.235,.667],
      [.048,.178,.234,.633],[.264,.207,.282,.711],[.387,.18,.244,.747],[.513,.091,.143,.771]];
    const rings=body.map(([z,w,v,y])=>ring(10,a=>[...p(w*cos(a),y-v*sin(a),z),tint(coat,.877-.177*sin(a))]));
    m.skin(rings,M.matte);
    m.cap(rings[0],[...p(0,.691,-.558),coat],M.matte,true);
    m.cap(rings.at(-1),[...p(0,.778,.562),coat],M.matte);
    m.rod(p(0,.751,-.493),p(0,.677,-.607),.047*h,.018*h,hide,M.matte,5,true);
    const stem=m.at(...p(0,.819,.358));
    const f=world?world.move(stem,t=>[0,0,0,.318*sin(.719*t+phase),.153+.198*sin(.91*t+phase),
      .04*cos(1.116*t+phase)]):stem;
    f.rod(p(0,-.076,0),p(0,.131,.205),h*.171,h*.108,coat,M.matte,8);
    f.turn([[-.087*h,.074*h,coat,0,.348*h,1.161],[-.017*h,.107*h,hide,0,.312*h,1.794],
      [.126*h,.124*h,coat,0,.239*h,1.43],[.192*h,.078*h,coat,0,.221*h]],8,M.matte);
    bulb(f,...p(0,-.027,.466),.091*h,.082*h,.104*h,hide,M.matte);
    f.rod(p(0,-.067,.257),p(0,-.23,.227),.056*h,.019*h,hoof,M.matte,6,true);
    for(const s of both){
      bulb(f,...p(.108*s,.114,.302),h*.016,h*.018,h*.022,hoof,M.glass,5);
      bulb(f,...p(.051*s,-.033,.554),.018*h,.022*h,.012*h,hoof,M.matte,5);
      f.rod(p(.066*s,.137,.188),p(.211*s,.257,.152),h*.054,h*.006,hide,M.matte,6,true);
      if(bull)antler(f,s,h);
    }
  }
  function skerry(m,q,i,world){
    const s=i%2?-1:1;
    const g=atlas.pad(m,q,world,{r:14.591,h:1.877+i*.216,ratio:.926,color:basalt,top:i===2?0x839263:0x799147});
    pine(g.at(7.071*s,0,-1.641),q,11.816+i*.46,3.226);
    pine(g.at(4.321*s,0,-5.736),q,8.514+i*.731,2.733);
    pine(g.at(9.162*s,0,2.447),q,7.44+i*.674,2.267);
    moose(g.at(2.893*s,0,4.173,i*.126-.9*s),world,2.904+i*.132,i*1.713);
    for(let j=0;j<4;j++){
      const a=i*.751+j*1.384,r=q(.973,1.624),w=q(.737,1.532);
      const f=g.at(9.093*cos(a),0,8.691*sin(a),a);
      f.turn([[-.527,r,slate],[w*.371,r*1.121,basalt],[w*.868,r*.937,steel],
        [w,r*.512,pearl]],6,rubble,false);
    }
    if(i===0){
      const f=g.at(-4.128,0,-1.692,.357);
      f.box(0,2.067,0,6.912,4.292,5.873,crimson,M.wood);
      hip(f,0,4.182,0,7.627,6.781,2.689,.102,iron,M.metal);
      for(const d of both){
        f.tri([d*3.458,4.151,-2.962],[d*3.458,4.151,2.962],[d*3.458,6.818,0],crimson,M.wood);
        f.box(d*3.388,2.076,2.918,.247,4.193,.276,white,M.wood);
        windowBay(f,d*2.091,2.281,2.964,1.467,1.683,white,glass);
        f.box(d*.841,1.476,2.971,.137,2.973,.142,white,M.wood);
      }
      ledge(f,0,1.478,2.96,1.587,2.963,.093,oak,M.wood);
      f.box(-1.986,6.052,-.816,.691,2.889,.937,clay,brick);
      f.box(-1.986,7.479,-.816,.841,.289,1.151,iron,M.metal);
      adult(f.at(2.118,0,3.953,.639),1.826,royal);
    }else if(i===1){
      moose(g.at(2.649,0,.881,1.177),null,2.489,.112,false);
      moose(g.at(5.632,0,4.242,-.466),null,1.416,.96,false);
    }else if(i===2){
      const f=g.at(-5.641,0,-2.383);
      for(let j=0;j<9;j++){
        const a=j*2.39996,u=Math.sqrt(j/9),h=7.696-u*5.823,r=q(1.353,2.187);
        f.at(3.417*u*cos(a),0,3.713*u*sin(a),a).turn([[-.634,r,basalt],
          [h*.456,r*1.083,slate],[h*.864,r*.976,steel,.376],[h,r*.75,pearl,.44]],6,rubble,false);
      }
      pine(g.at(-4.116,0,3.643),q,8.863,2.689);
      crown(g,q,-5.477,.977,5.291,2.227,1.424,leaf,6);
    }else if(i===3){
      const f=g.at(4.934,0,-1.176,-.352);
      for(const d of both){
        for(const v of both){
          post(f,v*1.871,d*1.72,-.219,9.038,.169,oak,M.wood);
          beam(f,[v*1.871,.074,d*1.72],[-v*1.871,6.11,d*1.72],.116,teak,M.wood);
        }
        guard(f.at(1.978*d,6.269,0,PI/2),3.833,6,teak);
        guard(f.at(0,6.269,d*1.944),4.05,6,teak);
      }
      f.box(0,6.14,0,4.453,.271,4.132,oak,M.wood);
      hip(f,0,8.977,0,4.986,4.519,1.836,.068,crimson,M.metal);
      adult(f.at(.572,6.288,1.216,-.78),1.818,coral);
      f.ladder(-1.219,2.165,0,6.286,teak);
      for(let j=0;j<5;j++)crown(g,q,3.218+j,1.14,-4.341,1.346,1.526,spruce,5);
    }else{
      const f=g.at(-5.632,0,-2.917);
      f.turn([[-.114,2.541,basalt],[.471,2.618,pearl],[.717,2.292,crimson],
        [3.983,1.936,crimson],[4.216,1.918,white],[8.729,1.342,white],[9.248,1.761,iron]],11,stucco);
      f.turn([[9.238,1.272,slate],[9.463,1.281,iron],[9.682,1.191,gold],
        [11.314,1.178,white],[11.502,1.456,iron],[12.677,.093,crimson]],8,M.metal,false);
      for(let j=0;j<8;j++){
        const a=f.at(0,0,0,j*PI/4);
        post(a,0,1.216,9.371,11.51,.069,iron);
        if(j%2)face(a,0,6.723,1.615,.484,1.324,glass);
      }
      arch(f,0,.294,2.246,1.173,2.737,white,oak,.146,.119,7);
      moose(g.at(-4.931,0,4.518,1.31),null,1.837,.76,false);
    }
  }
  atlas.add("stockholm",{main:stadshus,shore:skerry,barrier:crownsMark,emblem:crownsGate,
    view:{distance:69,height:39.63,x:2.926,angle:.31}});
  // Each tower is assembled from two splayed leaves. Independent strips
  // follow the bowed glazing, and the taper closes the gap above the lobby.
  function hotel(m,world,index){
    const floor=1.493,n=15;
    for(const d of both){
      const f=m.at(0,0,0,d===1?0:PI),w=3.461;
      const shape=v=>{
        const z=3.082+(d===1?1.196:2.76)*(1-v)**3+.153*cos(v*3.23);
        const x=d*(.419*index+.143)-d*.584*sin(v*1.828);
        const inside=Math.max(-.13,1.674-4.348*v);
        return [x,v*n*floor,z,inside];
      };
      for(let j=0;j<n;j++){
        const [x,y,z,a]=shape(j/n),[u,h,b,e]=shape((j+1)/n);
        const c=j%3?indigo:teal;
        for(const s of both){
          const lo=x+w*s,hi=u+w*s;
          const side=[[lo,y,a],[lo,y,z],[hi,h,b],[hi,h,e]];
          if(s===1)side.reverse();
          f.quad(...side,0x45768b,M.glass);
          f.quad([lo,y,z],[hi,h,b],[hi,h,b-.347],[lo,y,z-.347],white,M.metal);
          beam(f,[lo,y,z],[hi,h,b],.139,white,M.paint,5);
          beam(f,[lo,y,z-.352],[hi,h,b-.352],.07,aqua,M.light,4);
          beam(f,[lo,y,a],[hi,h,e],.089,white,M.metal,4);
          f.quad([lo,y+.132,a],[lo,y+.132,z],[lo,y,z],[lo,y,a],pearl,M.metal);
        }
        f.quad([x-w,y,z],[x+w,y,z],[u+w,h,b],[u-w,h,b],c,M.glass);
        f.quad([x+w,y,a],[x-w,y,a],[u-w,h,e],[u+w,h,e],glass,M.glass);
        for(let l=0;l<6;l++){
          const r=w*(2*l/6-.983),s=r+1.062;
          const dark=(l+2*j+index+3)%5===0;
          const pane=dark?glass:mix(0x155176,0x77bbca,(cos(.673*j+.92*l)+1)*.41);
          f.quad([x+r,y,z+.041],[x+s,y,z+.041],[u+s,h,b+.041],[u+r,h,b+.041],pane,51);
          f.quad([x+r,y,z+.056],[x+r+.056,y,z+.056],
            [u+r+.056,h,b+.056],[u+r,h,b+.056],steel,M.metal);
        }
        if(d>0){
          if(j%3===0)ledge(f,x,y+.212,z-.034,w*2.091,.139,.437,white,M.metal);
          ledge(f,x,y+.056,z-.075,w*2,.183,.263,pearl,M.metal);
          face(f,x,y+.169,z+.197,w*2,.053,j%3===0?aqua:white,M.light);
        }else ledge(f,x,y+.068,z-.135,w*2,.137,.247,white,M.metal);
      }
    }
    m.box(0,22.047,0,6.451,.481,4.383,iron,M.metal);
    const x=1.697*(index||1),z=5.455;
    for(const s of both){
      post(m,x+.74*s,z,.041,22.331,.077,steel);
      for(let j=0;j<8;j++){
        const y=.35+j*3.013;
        beam(m,[x+.74*s,y,2.77],[x+.74*s,y,z],.086,pearl);
      }
    }
    const lift=world.move(m.at(x,0,z),t=>[0,11.685+9.242*sin(.353*t+index*2.821),0]);
    lift.turn([[-1.167,.836,iron],[-1.036,.947,aqua],[-.818,.946,white],
      [.773,.877,indigo],[.839,.974,aqua],[1.091,.936,pearl],[1.294,.317,white]],9,M.metal,false);
    for(let j=0;j<6;j++)post(lift,.901*cos(j*PI/3),.901*sin(j*PI/3),-.911,.912,.046,white);
    for(const y of [-.97,.934])lift.turn([[y,.959,aqua],[y+.149,.966,aqua]],10,M.light,false,false);
    for(const s of both)post(m,s*2.578,0,.137,8.184,.289,pearl);
  }

  // Rounded port end, projecting bow and a gently rising sheer line.
  // The park, pool and observation rails sit on a single upper deck.
  function skypark(m,q){
    const shape=(y,w,d,c,rise)=>ring(56,a=>{
      const v=cos(a),u=sin(a),f=Math.sign(u)*Math.sqrt(abs(u));
      return [v*w,y+rise*v**6*(v>0?1:.271),d*f*(1-.123*v),c];
    });
    const deck=shape(3.518,19.881,4.773,0x73a655,.56);
    m.skin([shape(-.18,15.982,2.567,slate,.234),shape(.396,18.14,3.789,pearl,.762),
      shape(.781,19.24,4.511,teal,1.112),shape(1.047,19.642,4.896,white,1.127),
      shape(2.873,20.281,5.073,white,.817),shape(3.032,20.318,5.117,aqua,.714),
      shape(3.316,20.237,5.13,white,.668),deck],M.metal);
    m.cap(deck,[0,3.518,0,grass],48);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI);
      const z=5.143;
      f.box(0,1.954,z,17.711,2.184,.482,indigo,M.paint);
      relief(f.at(.207,1.223,z+.254),"SINGAPORE",1.381,white,M.paint,1.181);
      for(const y of [.839,3.021])f.box(0,y,z+.181,17.857,.095,.193,aqua,M.light);
      for(let j=-4;j<=4;j++){
        post(f,j*2.018,z-.209,2.648,3.771,.061,white);
        beam(f,[j*2.018,2.987,z-.228],[j*2.018,3.383,4.059],.096,pearl);
      }
    }
    for(let j=0;j<deck.length;j++){
      const [x,y,z]=deck[j],[u,v,w]=deck[(j+1)%deck.length];
      post(m,x,z,y-.147,y+.912,.056,pearl);
      beam(m,[x,y+.887,z],[u,v+.887,w],.071,pearl);
      beam(m,[x,y+.347,z],[u,v+.347,w],.043,steel,M.metal,4);
    }
    m.box(-2.282,3.636,1.899,22.557,.248,3.364,white,M.paint);
    m.box(-2.282,3.782,1.899,22.109,.087,3.044,aqua,M.falls);
    for(let j=0;j<9;j++){
      const x=-13.817+j*3.541,z=-1.172-.88*(j%2);
      palm(m.at(x,3.473,z,j*1.173),q,q(5.246,7.912),2.289);
      crown(m,q,x-.998,4.331,z+.391,1.193,.933,j%2?grass:magenta,5);
    }
    for(let i=0;i<5;i++){
      const x=i*.919+11.467;
      m.box(x,3.849,1.62,.731,.164,2.335,white,M.paint);
      m.box(x,4.081,.581,.731,.471,.276,teal,M.fabric);
    }
    for(const s of both)adult(m.at(16.481+s*.621,3.799,s*.718,s*1.66),1.673,s===1?coral:white);
    const top=m.at(-15.641,3.671,.167);
    top.turn([[0,1.457,iron],[.273,1.482,white],[1.667,1.34,teal],
      [1.907,1.772,white],[2.512,.566,pearl]],12,M.metal);
    post(top,0,0,2.411,4.561,.11,steel);
    bulb(top,0,4.581,0,.137,.137,.137,crimson,M.light);
  }
  function palm(m,q,h,r){
    m.turn([[-.169,.249,bark],[h*.328,.183,teak],[h*.824,.161,oak,.268],[h,.244,grass,.233]],6,M.wood,false);
    for(let j=0;j<9;j++){
      const f=m.at(.223,h,0,j*2.39996);
      const w=q(.713,1.082)*r,v=q(-.424,.434),c=tint(leaf,q(.831,1.259));
      const p=(u,a)=>[w*u*.186*sin(a*2.938),w*(.238*sin(a*PI)+v*a-.387*a*a-.081*abs(u)),w*a];
      for(let i=0;i<4;i++)for(const s of both){
        const a=i/4,b=a+.249;
        f.quad(p(0,a),p(s,a+.116),p(s,b+.046),p(0,b),s===1?c:tint(c,1.204),50);
      }
    }
  }
  function lotus(m,q,w,h){
    m.turn([[0,.437*w,slate],[.138*h,.401*w,white],[.387*h,.178*w,pearl],
      [.443*h,.291*w,teal]],14,M.metal);
    for(let j=0;j<10;j++){
      const f=m.at(0,0,0,j*PI/5),l=q(.869,1.097),rise=q(.726,1.012);
      // Petals are shell sections with a thick rolled edge and dark
      // skylight recessed into the open end of each sculpted finger.
      const slice=(a,d,v,r,c)=>ring(8,t=>[w*d*cos(t),h*(v+sin(t)*r),w*l*a,c]);
      const rows=[slice(.139,.063,.323,.082,steel),slice(.347,.142,.399,.148,pearl),
        slice(.618,.189,.58*rise,.166,white),slice(.871,.151,.819*rise,.121,white),
        slice(.983,.146,.947*rise,.071,white)];
      f.skin(rows.slice().reverse(),M.metal);
      f.cap(rows.at(-1),[0,h*.942*rise,w*l*.982,teal],M.glass,true);
      beam(f,[0,.332*h,.176*w],[0,.16*h,.497*w],.094,pearl);
    }
  }
  function helix(m){
    const p=(j,t)=>[j*.437,1.827+1.461*cos(j*.391+t),1.243*sin(j*.391+t)];
    m.box(0,.381,0,10.597,.241,1.516,steel,M.metal);
    for(const s of both){
      for(const x of [-4.718,0,4.718])post(m,x,.553*s,-.313,.396,.13,pearl);
      for(let j=0;j<3;j++)m.box((5.403+j*.289)*s,.191-.068*j,0,.323,.431-.139*j,1.601,pearl,ashlar);
      guard(m.at(0,.508,.725*s),10.476,9,steel);
      for(let j=-12;j<12;j++){
        const t=s*PI/2;
        beam(m,p(j,t),p(j+1,t),.095,s===1?pink:aqua,M.light);
        if(!(j%4))for(let k=0;k<6;k++){
          beam(m,p(j,t+k*PI/6),p(j,t+(k+1)*PI/6),.061,pearl);
        }
      }
    }
  }
  function marina(m,q,world){
    const g=atlas.pad(m,q,world,{r:21.238,h:1.858,ratio:.729,kind:"quay",color:steel,top:pearl});
    const centre=g.at(0,0,-1.681);
    for(let i=-1;i<=1;i++)hotel(centre.at(i*10.367,0,0,i*.071),world,i);
    skypark(centre.at(0,22.124,0),q);
    lotus(g.at(-10.631,0,7.212),q,4.237,7.361);
    helix(g.at(.264,0,8.118,-.124));
    for(let j=0;j<4;j++)palm(g.at(7.494+j*2.024,0,8.981-.917*j,j*.463),q,3.814+j*.786,2.128);
    for(let j=0;j<5;j++)adult(g.at(-3.473+j*1.751,.507,7.707+j*.213,-.918),1.689,j%2?white:crimson);
    for(let j=0;j<10;j++){
      const a=j*PI/9;
      crown(g,q,13.119*cos(a),.764,-10.932*sin(a),1.255,1.542,j%2?leaf:grass,5);
    }
    launch(m.at(4.197,0,17.16,-PI/2),world,true);
  }

  function shipsMark(m){
    m.turn([[.019,4.04,indigo],[.323,4.616,teal],[.71,4.052,aqua]],12,M.metal);
    for(let i=-1;i<=1;i++){
      const f=m.at(2.741*i,0,0,.129*i);
      f.turn([[.577,1.372,indigo,0,0,.843],[1.224,1.236,teal,.082,0,.92],
        [3.371,1.037,azure,.186,0,1.084],[5.973,1.194,teal,0,0,1.044]],4,M.glass,false,true,PI/4);
      for(const s of both){
        const d=f.at(0,0,0,s===1?0:PI);
        for(let l=0;l<7;l++)ledge(d,.061,1.341+l*.658,.817,1.693,.168,.146,l%2?white:aqua,M.metal);
        for(const t of both)beam(d,[.894*t,.517,.826],[.826*t,5.861,.781],.069,white);
      }
    }
    m.turn([[5.691,3.669,slate,0,0,.352],[6.423,4.647,white,0,0,.421],
      [6.541,4.764,aqua,0,0,.409],[7.121,4.978,white,.233,0,.416],[7.289,4.766,teal,.236,0,.423]],
      16,M.metal);
    for(const s of both)guard(m.at(0,7.246,1.364*s),6.326,8,white);
    for(let j=-1;j<=1;j++){
      post(m,j*2.392,0,7.162,8.124,.137,oak);
      bulb(m,j*2.392,8.288,0,.893,.744,.871,leaf,50,6);
    }
  }
  function gardenMark(m){
    m.turn([[.027,3.681,indigo],[.572,4.113,plum],[.878,3.76,pink],
      [2.767,1.163,teal],[4.687,1.293,magenta],[5.862,2.726,plum],
      [6.627,4.563,orchid],[6.917,4.896,magenta],[7.219,4.273,leaf]],12,M.metal);
    for(let i=0;i<12;i++){
      const f=m.at(0,0,0,i*PI/6);
      const points=[[0,.793,3.871],[.421,2.861,1.357],[.592,4.731,1.386],
        [.882,5.784,2.818],[1.444,6.898,4.712]];
      for(let j=1;j<points.length;j++)beam(f,points[j-1],points[j],.116,i%2?aqua:pink,M.light,5);
      if(i%2){
        post(f,0,2.472,7.088,8.227,.146,bark,M.wood);
        bulb(f,0,8.643,2.472,1.119,1.116,1.177,grass,50,5);
      }
    }
    bulb(m,0,8.467,0,1.137,1.929,1.237,leaf,50,6);
  }

  // The ribs fork above the living core. Each outer arm follows the same
  // surface as the lattice rings and its own rim lights. An observation
  // cabin revolves on the central spindle above the flared canopy.
  function supertree(m,q,h,r,c,world){
    m.turn([[-.423,r*.616,slate],[h*.116,r*.419,spruce],[h*.311,r*.176,leaf],
      [h*.592,r*.161,grass],[h*.667,r*.216,leaf],[h*.797,r*.357,spruce],
      [h*.833,r*.31,plum]],11,50,false);
    const cols=12,glow=c===plum?pink:aqua;
    const at=(a,f,y)=>[cos(a)*r*f,h*y,sin(a)*r*f];
    for(let i=0;i<cols;i++){
      const a=i*TAU/cols;
      const p=[at(a,.683,.016),at(a+.227,.277,.244),at(a+.343,.21,.418),
        at(a+.548,.253,.611),at(a+.724,.374,.743),at(a+.854,.617,.859),at(a+.951,.991,.978)];
      for(let j=1;j<p.length;j++){
        const lit=j>4&&i%3===0;
        beam(m,p[j-1],p[j],r*(.031-.0027*j),lit?glow:c,lit?M.light:M.metal,4);
      }
      beam(m,p[4],at(a+.374,.701,.916),.066,c);
      const tip=at(a+.524,.937,1.018+.046*cos(a*4));
      beam(m,at(a+.374,.701,.916),tip,.062,glow,M.light,4);
      beam(m,p[5],tip,.054,c,M.metal,4);
      beam(m,p[6],at(a+.951+TAU/cols,.991,.978),.051,glow,M.light,4);
      beam(m,p[4],at(a+.724+TAU/cols,.374,.743),.099,plum,M.metal,4);
      if(i%2===0){
        const [x,y,z]=at(a,.178,.376+.15*sin(3.43*a));
        crown(m,q,x,y,z,.707,1.49,i%4?leaf:magenta,5);
      }
    }
    m.turn([[.791*h,.371*r,plum],[.819*h,.414*r,c],[.851*h,.413*r,glow],
      [.867*h,.337*r,plum]],12,M.metal,false);
    if(!world)return;
    const f=world.move(m.at(0,h*.869,0),t=>[0,0,0,t*.467]);
    f.turn([[0,r*.317,indigo],[h*.069,r*.311,teal],[h*.097,r*.376,white],
      [h*.125,r*.258,indigo]],10,M.metal,false);
    for(let j=0;j<8;j++){
      const a=f.at(0,0,0,j*PI/4);
      post(a,0,r*.318,-.003,h*.089,.064,white);
      if(j%2)face(a,0,.041*h,.314*r,.374*r,.039*h,glow,M.light);
    }
  }

  function glasshouse(m){
    for(let j=0;j<10;j++){
      const a=j/10,b=(j+1)/10;
      const p=(u,v)=>{
        const h=7.682+2.32*sin(u*PI)-1.928*u;
        const w=2.975+1.219*u;
        return [w*cos(v*PI)+2.377*sin(v*PI)*u,h*sin(v*PI),u*8.331-4.194];
      };
      for(let i=0;i<8;i++){
        const u=i/8,v=(i+1)/8;
        m.quad(p(a,u),p(a,v),p(b,v),p(b,u),j%3?teal:0x418fa3,M.glass);
        beam(m,p(a,u),p(a,v),.078,white,M.metal,4);
        if(!j||j===9){
          const end=j===9?1:0;
          m.tri(p(end,u),p(end,v),[0,1.753,8.331*end-4.194],glass,M.glass);
          if(j===9)beam(m,p(1,u),p(1,v),.113,pearl);
        }
      }
    }
    arch(m,0,.071,4.211,2.247,3.174,white,indigo,.366,.16);
  }
  function gardens(m,q,i,world){
    const g=atlas.pad(m,q,world,{r:14.791,h:1.591,ratio:.909,kind:"quay",color:steel,top:0x619c64});
    const s=i%2?1:-1;
    const tree=g.at(5.634*s,0,-1.585);
    supertree(tree,q,13.665+.436*i,5.293,i%2?plum:violet,world);
    if(i===0){
      supertree(g.at(6.179,0,-1.218),q,10.786,4.312,plum,null);
      const p=(j,d,y)=>[j*.932,8.34-.421*sin((j+6)*PI/12)+y,1.827+.597*cos(j*PI/12)+d];
      for(let j=-6;j<6;j++){
        g.quad(p(j,-.659,0),p(j,.659,0),p(j+1,.659,0),p(j+1,-.659,0),gold,M.paint);
        for(const s of both){
          beam(g,p(j,s*.671,0),p(j,s*.671,1.07),.053,pearl,M.metal,4);
          beam(g,p(j,s*.671,1.07),p(j+1,s*.671,1.07),.051,white,M.metal,4);
        }
      }
      for(const s of both)beam(g,p(s*6,0,0),[s*5.87,8.77,-1.437],.265,gold);
    }else if(i===1){
      glasshouse(g.at(-5.116,0,-.013,.406));
      palm(g.at(-1.227,0,6.741),q,5.311,2.414);
      adult(g.at(-3.612,0,5.424,-.131),1.738,orchid);
    }else if(i===2){
      lotus(g.at(4.361,0,1.078),q,5.223,8.127);
      for(let j=0;j<4;j++)palm(g.at(1.547+j*2.231,0,-5.871),q,5.653+j,1.79);
    }else if(i===3){
      const f=g.at(-5.611,0,-.923,.327);
      for(let j=0;j<5;j++){
        const y=1.416*j;
        f.box(0,y+.668,-j*.671,7.421-j*.739,1.413,6.834-j*1.114,pearl,ashlar);
        f.box(0,y+1.402,-j*.671,7.617-j*.739,.146,7.011-j*1.114,teal,M.paint);
        f.box(0,y+1.457,2.683-j*1.229,3.559,.064,1.609,aqua,M.falls);
        face(f,0,y+.709,3.527-j*1.229,3.584,1.464,0x82e0f9,M.falls);
        for(const s of both)crown(f,q,s*(2.99-.239*j),y+1.562,1.18-j*.956,.798,1.154,leaf,5);
      }
      lotus(f.at(0,7.267,-2.61),q,2.767,3.118);
    }else{
      helix(g.at(.013,0,6.217,.312));
      for(let j=0;j<3;j++){
        const f=g.at(j*3.497+1.953,0,-3.853+.56*j);
        const h=6.346+2.341*cos(2.793*j);
        post(f,0,0,.027,h,.212,iron);
        f.turn([[h-.741,.259,teal],[h,1.938,white],[h+.223,2.051,indigo]],8,M.glass,false);
        for(let k=0;k<8;k++)beam(f,[0,h+.264,0],[1.956*cos(k*PI/4),h+.24,1.956*sin(k*PI/4)],.047,aqua);
      }
      palm(g.at(8.522,0,1.667),q,6.987,2.481);
      palm(g.at(4.573,0,.424),q,8.583,2.174);
    }
    for(let j=0;j<3;j++)crown(g,q,6.281*s+j*.311,.871,3.023+j*1.628,1.302,1.568,j?grass:magenta,5);
  }
  atlas.add("singapore",{main:marina,shore:gardens,barrier:shipsMark,emblem:gardenMark,
    view:{distance:82,x:3.74,angle:-.681,height:37.815}});
})();
