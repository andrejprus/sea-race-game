(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {TAU,M,tint,mix}=k;
  const {atlas,both,ashlar,brick,turf,rubble,tile,stucco,face,ledge,windowBay,arch,hip,
    flag,crown,sprays,seat,adult,blooms}=k.shore;
  const {sin,cos,PI}=Math;
  const iron=0x203347,ink=0x14202b,bronze=0xad611f,gold=0xf5ab25,lemon=0xffde74;
  const pearl=0xfff0cf,amber=0xffb351,teal=0x267d80,red=0xae2e20,oak=0x79422b;
  const marble=0xffebce,pink=0xeaa77a,ruby=0xc90835,lapis=0x153f6a;

  function spokes(m,n,draw,phase=0){
    for(let i=0;i<n;i++)draw(m.at(0,0,0,phase+TAU*i/n),i);
  }
  function boss(m,x,y,z,r,d,col,mat=M.metal,n=12){
    m.rod([x,y,z],[x,y,z+d],r,r,col,mat,n,true);
  }
  function ball(m,y,r,c,mat=M.metal,n=8){
    m.turn([[y-r,.22*r,tint(c,.73)],[y-.43*r,.88*r,c],[y+.21*r,r,c],
      [y+.79*r,r*.64,tint(c,1.14)],[y+r,r*.19,c]],n,mat);
  }

  // The perimeter, layers of talus and crest share a promontory, but the
  // slope varies at each station. Flat land is reserved inside 72% radius.
  function bank(m,q,world,r,d,h,stone,top,beach=false){
    const n=r>17?46:28,phase=q(0,TAU),wet=mix(stone,0x1d343d,.59);
    const edge=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n,w=.053*sin(3*a+phase)+.036*cos(5*a-phase)+q(-.026,.018);
      return {x:r*cos(a),z:d*sin(a),w,c:q(.81,1.09),v:q(-.064,.074)};
    });
    const row=(y,f,c,amp=1,rough=1)=>edge.map(b=>{
      const s=f+amp*b.w;
      return [b.x*s,y+h*b.v*rough,b.z*s,tint(c,b.c)];
    });
    const line=row(.08,.883,mix(wet,stone,.34),1,.38);
    const ledge=row(.79*h,.794,mix(stone,top,.49),.745,1.94);
    const crest=row(h,.765,top,.338,0);
    const rock=beach?M.sand:rubble,soil=beach?M.sand:turf;
    m.skin([row(-3.2,.845,wet,.81),line,row(.24*h,.857,stone,.83),
      row(.39*h,.823,tint(stone,.91),.88),row(.49*h,.861,stone,.91),ledge],rock,beach);
    m.skin([ledge,crest],soil);
    m.cap(crest,[0,h,0,top],soil);
    for(let i=1;i<n;i+=beach?9:5){
      const [x,,z]=line[i],b=m.at(.961*x,0,.961*z,q(0,PI));
      const w=q(.073,.123)*Math.min(d,r),u=h*q(.32,.91),color=tint(stone,q(.81,1.12));
      b.turn([[-1,w*.94,wet],[u*.45,w,color,0,0,.74],[u,w*.62,tint(color,1.13),w*.23,0,.82]],6,rock,false);
    }
    world.shoreline(m,line,Math.min(r,d),1);
    return m.at(0,h,0);
  }

  // Exposed edges break into joints. Taller slabs support the windblown
  // scrub, smaller pieces step down into the surf on either side of them.
  function outcrop(m,q,x,z,r,h,c){
    const b=m.at(x,0,z,q(-.42,.42));
    for(let i=0;i<5;i++){
      const u=(i-2)*.37,w=r*q(.273,.525),top=h*q(.46,1.249)*(1-u*u*.52);
      const f=b.at(u*r*1.35,-.2*h,r*q(-.46,.27),q(-.62,.51));
      const col=tint(c,q(.736,1.148));
      f.turn([[-h-1.947,w*.923,tint(c,.73)],[top*.32,w,col,w*.21,0,.802],
        [top,w*.632,tint(col,1.066),w*.38,0,.742]],5,M.rock,false);
      if(i%2===0)k.bough(f,.11*w,top-.168,.028,w*.832,w*.636,i*.841,0x54772f,50);
    }
  }

  // A cut stair projects into the water with solid cheek walls.
  function steps(m,width,rise,run,c){
    const n=Math.ceil(rise/.207),landing=.873,base=rise+1.02,tread=(run-landing)/n;
    m.box(0,(.081-base)*.5,.5*landing,width,base+.081,landing,c,ashlar);
    for(let j=0;j<n;j++){
      const drop=rise*j/n,z=landing+(j+.5)*tread;
      m.box(0,-(drop+base)*.5,z,width,base-drop,tread,tint(c,j%2?.978:1.04),ashlar);
    }
    for(const s of both){
      const x=s*width*.5,edge=(u,t,y)=>[x+u,y+.387-t*rise,landing+t*(run-landing)];
      m.box(x,-.073,landing*.5,.314,.92,landing,pearl,ashlar);
      m.quad(edge(-.157,0,0),edge(-.157,1,0),edge(.157,1,0),edge(.157,0,0),pearl,ashlar);
      for(const d of both){
        const u=.157*d;
        m.quad(edge(u,0,0),edge(u,1,0),edge(u,1,-1.02),edge(u,0,-rise-1.02),c,ashlar);
      }
    }
  }

  // 49. The last train round the harbour
  const patina=0x206264,clinker=0xac4229,ivory=0xffe6b7,verm=0xe43517;
  function maple(m,q,h,leaf,full=true){
    const bark=0x4b2e26,n=full?7:4,lean=q(-.059,.066)*h;
    m.turn([[-.31,.048*h,bark],[.11*h,.034*h,bark],[.37*h,.022*h,oak,lean],
      [.73*h,.007*h,bark,.16*lean,.021*h]],6,M.wood,false,false);
    for(let j=0;j<n;j++){
      const a=j*2.39,y=h*(.51+.39*j/n),span=h*(.28-.142*j/n);
      const x=span*cos(a),z=span*sin(a),size=span*q(.71,.91),shade=tint(leaf,q(.79,1.18));
      const p=[.67*x+lean*.49,y-.151*h,z*.66],end=[x,y,z];
      m.rod([lean,h*.346,0],p,h*.017,h*.009,bark,M.wood,5);
      m.rod(p,end,h*.009,h*.005,oak,M.wood,4);
      crown(m,q,x,y,z,size,h*.143,shade,5);
      sprays(m,x,y,z,size,h*.14,shade,full?8:4);
      // Isolated yellow-orange sprays catch the light beyond the foliage.
      for(let i=0;i<6;i++){
        const t=a+2.344*i,r=size*(.87+.09*sin(i+j));
        const v=m.at(x+r*cos(t),y+h*.082*cos(2*t),z+r*sin(t),-t);
        const w=size*.22,c=mix(shade,0xff6611,.373+.26*cos(t));
        v.tri([-.81*w,.121*w,0],[.75*w,.391*w,-.47*w],[1.24*w,.654*w,.277*w],c,M.paint);
        v.tri([-.33*w,0,.073*w],[.66*w,-.214*w,-.32*w],[w,-.174*w,w*.61],tint(c,1.21),M.paint);
      }
    }
    crown(m,q,0,h*.895,0,h*.197,h*.126,tint(leaf,1.21),6);
    sprays(m,0,h*.89,0,h*.216,h*.13,leaf,9);
  }
  function lantern(m,light=0xff7022){
    m.turn([[-.62,.21,ink],[-.51,.22,iron],[-.45,.341,light],[-.11,.41,light],
      [.31,.39,light],[.46,.292,light],[.52,.185,ink]],8,M.light);
    for(const y of [-.54,-.27,.23,.47])m.rod([0,y,0],[0,y+.056,0],
      Math.abs(y)>.43?.286:.412,Math.abs(y)>.43?.286:.412,ink,M.metal,8);
  }

  // Upturned eaves and radiating copper ribs around a square lantern.
  function roof(m,w,height,c,detail){
    const point=(u,t)=>{
      const f=1-.78*t;
      return [u*w*f,height*(t*t*.61+t*.39+.158*u*u*f*f),w*f];
    };
    spokes(m,4,f=>{
      const n=detail?10:4;
      for(let j=0;j<n;j++){
        const a=2*j/n-1,b=2*(j+1)/n-1;
        const p=point(a,0),v=point(b,0);
        f.quad([p[0],p[1]-.19,w],[v[0],v[1]-.19,w],v,p,detail?gold:verm,M.paint);
        f.tri([p[0],p[1]-.19,w],[0,-.24,0],[v[0],v[1]-.19,w],oak,M.wood);
        for(let l=0;l<3;l++){
          const left=point(a,l/3),up=point(a,(l+1)/3);
          f.quad(left,point(b,l/3),point(b,(l+1)/3),up,tint(c,j%2?.95:1.04),tile);
          if(!j||detail&&j%2===0)f.rod(left,up,j?.042:.103,j?.043:.089,
            j?tint(c,1.26):bronze,M.metal,4);
        }
      }
      f.tri(point(-1,1),point(1,1),[0,height*1.14,0],c,tile);
      if(detail)for(let j=-3;j<=3;j++)f.box(j*w*.205,-.29,w*.835,.19,.28,.24*w,oak,M.wood);
    });
  }

  // Radial graduation marks and gilt hands stand out from the opal glass.
  function dial(m,world){
    boss(m,0,0,0,3.55,.29,iron,M.metal,36);
    boss(m,0,0,.28,3.34,.16,gold,M.metal,36);
    boss(m,0,0,.43,3.18,.12,ink,M.paint,36);
    boss(m,0,0,.54,3.01,.076,0xffd698,M.light,36);
    for(let i=0;i<60;i++){
      const a=i*TAU/60,at=(r,w)=>[r*sin(a)+w*cos(a),r*cos(a)-w*sin(a),.633];
      const major=i%5===0,w=major?.088:.031,r=major?2.36:2.79;
      m.quad(at(r,-w),at(r,w),at(2.94,w),at(2.94,-w),iron,M.paint);
      if(major)boss(m,2.139*sin(a),2.139*cos(a),.633,.072,.036,bronze,M.metal,6);
    }
    // The three hands read the same race clock, including after a seek.
    const start=10*3600+10*60+25;
    const spin=period=>t=>[0,0,0,0,0,-TAU*(start+t)/period];
    function hand(z,len,w,period){
      const h=world.move(m.at(0,0,z),spin(period));
      h.rod([0,-.39,0],[0,len*.76,0],w*.68,w,iron,M.paint,5);
      h.rod([0,len*.76,0],[0,len,0],w,.031,ink,M.paint,5,true);
      h.box(0,len*.413,w*.879,w*.51,len*.407,.04,gold,M.metal);
    }
    hand(.82,1.77,.172,43200);
    hand(1.09,2.41,.121,3600);
    const second=world.move(m.at(0,0,1.25),spin(60));
    second.box(0,.96,0,.069,3.46,.069,ruby,M.paint);
    boss(second,0,-.65,0,.157,.046,red,M.paint,10);
    boss(m,0,0,1.25,.211,.116,bronze);
  }

  function terminal(m,q,world){
    const stone=0xe4c89e,top=0x366c6d;
    // The baggage halls have deep recesses and keystones, with a second
    // gallery of paired arches high enough to be seen over the train.
    for(const side of both){
      const wing=m.at(8.76*side,0,-.53,side*.091);
      wing.box(0,6.195,0,8.48,12.41,9.79,clinker,brick);
      for(const [y,h] of [[.33,.68],[4.51,.31],[5.01,.18],[8.46,.43],[12.16,.41]])
        wing.box(0,y,0,8.77,h,10.05,stone,ashlar);
      for(const dir of [0,PI,side*PI/2]){
        const end=dir===side*PI/2,b=wing.at(0,0,0,dir),z=end?4.264:4.916;
        for(const t of both){
          b.box(t*(end?4.585:3.917),6,z,.43,11.86,.37,ivory,stucco);
          for(let j=0;j<12;j++)b.box(t*(end?4.57:3.916),j+.48,z+.13,.61,.41,.27,stone,ashlar);
        }
        for(const j of [-1,0,1]){
          const x=j*(end?2.88:2.5);
          arch(b,x,.31,z,1.98,3.56,ivory,ink,.19,.188,6);
          for(const y of [6.64,10.21]){
            windowBay(b,x,y,z+.014,1.59,2.28,stone,0x446678);
            ledge(b,x,y+1.29,z,2.04,.18,.27,ivory);
            if(y>7){
              face(b,x,y,z+.061,1.42,2.09,0xca803e,M.light);
              for(const s of both)face(b,x+.274*s,y,z+.088,.092,2.18,iron);
              face(b,x,y+.51,z+.092,1.58,.087,ink);
            }
          }
        }
      }
      wing.box(0,12.53,0,9,.48,10.47,iron,M.paint);
      hip(wing,0,12.76,0,9.65,11.14,2.74,2.21,top);
      for(const s of both){
        wing.box(2.08*s,13.43,3.27,2.132,1.86,2.81,ivory,stucco);
        windowBay(wing,2.08*s,13.43,4.7,1.44,1.26,stone,iron);
        hip(wing,2.08*s,14.34,3.27,2.47,3.05,.975,.14,patina);
      }
      const lantern=wing.at(0,15.38,-.74);
      lantern.turn([[-.55,1.66,iron],[.27,1.85,top],[.33,1.46,bronze],[2.12,1.46,ivory],
        [2.28,1.74,patina],[2.83,1.63,top],[3.6,.96,patina],[4.04,.31,top]],10,M.metal,false);
      spokes(lantern,10,f=>face(f,0,1.19,1.401,.62,1.41,0xffbe66,M.light),PI/10);
      lantern.rod([0,3.91,0],[0,5.51,0],.118,.046,gold,M.metal);
      ball(lantern,4.57,.246,gold);
    }
    const core=m.at(0,0,.04);
    core.box(0,8.78,0,10.44,17.58,11.7,0xb33e24,brick);
    for(const y of [.5,5.3,12.13,16.58,17.22])
      core.box(0,y,0,10.83,y<1?1:.32,12.01,stone,ashlar);
    for(const side of both){
      const b=core.at(0,0,0,side>0?0:PI),z=5.868;
      for(const t of both){
        b.box(4.72*t,8.92,z,.62,17.52,.48,stone,ashlar);
        b.box(4.72*t,8.92,z+.21,.33,17.52,.24,ivory,stucco);
        for(let j=0;j<7;j++)b.box(t*4.29,11.89+j*.71,z+.032,.48,.214,.175,ivory);
        arch(b,t*3.46,.33,z,1.26,3.96,ivory,ink,.263,.173,6);
        for(const j of [-1,0,1]){
          const x=2.68*t+j*.794;
          face(b,x,14.25,z+.029,.63,2.391,j?0x395367:0xf5ad54,j?51:M.light);
        }
        ledge(b,2.68*t,12.91,z,2.69,.2,.29,ivory);
        ledge(b,2.68*t,15.61,z,2.69,.17,.19,ivory);
      }
      arch(b,0,.05,z,4.12,5.026,ivory,0x284457,.32,.27,11);
      for(const t of both){
        face(b,t*.916,1.376,z+.054,1.59,2.57,oak,M.wood);
        face(b,t*.916,1.816,z+.072,1.381,1.443,amber,M.light);
        boss(b,t*.222,1.09,z+.083,.097,.14,gold);
      }
      arch(b,0,5.91,z,7.44,5.42,ivory,iron,.371,.36,16);
      for(let j=-6;j<=6;j++){
        const h=1.38+Math.sqrt(12.54-(j*.526)**2);
        face(b,j*.526,6.076+h*.5,z+.155,.41,h,0xffab4b,M.light);
      }
      ledge(b,0,7.48,z,7.81,.18,.4,iron);
      ledge(b,0,12.04,z,9.73,.34,.501,gold,M.metal);
      windowBay(b,0,14.28,z+.02,1.219,2.499,ivory,iron);
    }
    core.box(0,21.82,0,9.45,8.72,9.45,clinker,brick);
    spokes(core,4,(f,i)=>{
      const b=f.at(0,21.77,4.731);
      for(const s of both){
        b.box(4.112*s,0,0,.461,8.367,.461,ivory,ashlar);
        for(const y of [-3.62,3.62])b.box(4.112*s,y,.102,.727,.48,.52,pearl,stucco);
      }
      if(i===0)dial(b,world);
      else{
        arch(b,0,-3.15,.011,4.87,6.28,ivory,ink,.239,.28,12);
        for(let j=-4;j<=4;j++){
          const h=3.37+Math.sqrt(4.82-.24*j*j);
          face(b,.48*j,h*.5-2.997,.074,.322,h,amber,M.light);
        }
      }
    });
    for(const [y,w,h,c] of [[17.47,10.96,.38,iron],[17.71,10.228,.24,ivory],[25.92,10.05,.38,stone],
      [26.31,10.68,.46,ivory],[26.63,10.97,.23,patina]])core.box(0,y,0,w,h,w,c,stucco);
    roof(core.at(0,26.83,0),6.36,3.23,patina,true);
    const cap=core.at(0,30.074,0);
    cap.box(0,.847,0,2.91,1.696,2.91,iron,stucco);
    spokes(cap,4,f=>{
      for(let j=-1;j<=1;j++)face(f,j*.819,.946,1.467,.59,.924,amber,M.light);
    });
    roof(cap.at(0,1.774,0),2.25,1.167,patina,false);
    cap.rod([0,2.93,0],[0,4.051,0],.143,.051,gold,M.metal,8);
    ball(cap,3.58,.248,gold);
    for(const side of both)maple(m.at(side*10.31,0,7.345),q,7.78,0xf17c11,false);
  }

  const gauge=1.48,railRadius=17.64,axle=2.28,carAngle=.425;
  // Radial positions of the bogies are identical at both ends of a car.
  // Leave the inner corners clear at the joints on this tight bend.
  function carriage(m,cab){
    const white=0xf5f2d9,blue=0x106499;
    const ring=(y,front,w,color,tip=color)=>{
      const x=cab?front:3.34;
      return [[x-.22,y,-w,color],[x,y,-.68*w,tip],[x,y,.68*w,tip],[x-.22,y,w,color],
        [-3.16,y,w,color],[-3.34,y,.79*w,color],[-3.34,y,-.79*w,color],[-3.16,y,-w,color]];
    };
    const hull=ring(.39,4.52,1.016,iron),roof=ring(3.393,2.967,1.03,white);
    m.skin([hull,ring(.73,4.63,1.196,blue),ring(1.34,4.37,1.21,blue),
      ring(1.46,4.27,1.21,white),ring(1.63,4.113,1.21,white),ring(1.74,4.027,1.21,iron),
      ring(2.81,3.257,1.21,iron,0x235975),ring(3.08,3.181,1.21,white),roof],M.paint,false);
    m.cap(roof,[0,3.497,0,white],M.metal);
    m.cap(hull,[0,.39,0,iron],M.metal,true);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI),z=1.219;
      for(const x of [-1.183,-.212,.763,1.728]){
        face(f,s*x,2.23,z,.836,.798,0xffbc5b,M.light);
        face(f,s*x,1.913,z+.008,.817,.128,0x956147,M.paint);
      }
      face(f,-s*2.39,1.74,z,1.224,2.47,white,M.paint);
      face(f,-s*2.39,1.74,z+.01,1.104,2.34,blue,M.paint);
      for(const t of both)face(f,-s*2.39+.255*t,2.14,z+.022,.389,.874,pearl,M.light);
      face(f,-s*2.39,1.75,z+.024,.035,2.37,iron);
      face(f,s*2.62,2.23,z,.617,.798,0x65b3ce,M.glass);
      face(f,.389*s,1.21,z,4.113,.13,amber,M.light);
      if(cab)f.quad([2.944*s,1.74,z],[3.734*s,1.74,z],[2.978*s,2.71,z],[2.944*s,2.71,z],
        0x4193ac,M.glass);
      for(const t of both){
        const x=t*axle+gauge*.5*t*s*axle/railRadius;
        boss(f,x,.311,.602,.318,.225,ink,M.metal,8);
        boss(f,x,.311,.821,.166,.084,0x57616a,M.metal,7);
      }
    }
    if(cab){
      const f=m.at(0,0,0,PI/2);
      for(const s of both){
        f.box(s*.57,1.13,4.497,.43,.183,.141,pearl,M.light);
        f.rod([s*.87,1.726,4.053],[s*.866,2.85,3.242],.067,.056,white,M.paint,5);
      }
      f.rod([0,1.739,4.026],[0,2.835,3.248],.045,.041,ink,M.metal,5);
    }
    m.box(-.71,3.498,0,2.47,.263,1.516,0x96a49f,M.metal);
    for(let i=0;i<6;i++)m.box(-1.672+i*.371,3.637,0,.196,.034,1.184,iron,M.metal);
  }

  function viaduct(m,world){
    const concrete=0x988b78,oxide=0x973b26,rail=0x9ca7a9;
    const R=railRadius,top=8.19,n=80;
    const band=(r,w,y,h,c,mat)=>m.turn([[y,r-w,c],[y,r+w,c],[y+h,r+w,c],
      [y+h,r-w,c],[y,r-w,c]],n,mat,false,false);
    band(R,1.93,7.53,.39,oxide,M.paint);
    band(R,1.99,7.92,.17,iron,M.metal);
    for(const side of both)band(R+side*gauge*.5,.087,8.084,.106,rail,M.metal);
    band(R+1.91,.094,7.588,.122,0xff9842,M.light);
    spokes(m,12,f=>{
      const b=f.at(0,0,R);
      b.box(0,2.11,0,1.47,8.912,1.592,concrete,ashlar);
      b.box(0,.248,0,1.791,1.219,2.101,iron,rubble);
      b.box(0,6.572,0,2.453,.571,3.949,concrete,ashlar);
      for(const s of both){
        b.rod([0,4.93,0],[0,6.398,1.51*s],.58,.51,concrete,ashlar,4);
        b.box(0,7.212,s*1.365,1.51,.716,.645,iron,M.metal);
        b.rod([.52*s,5.86,1.118],[2.87*s,7.619,1.021],.235,.196,oxide,M.metal,5);
      }
    },PI/12);
    // Riveted lattice on the seaward edge with a lit maintenance walk.
    const edge=(a,y)=>[19.259*sin(a),y,19.259*cos(a)];
    band(19.259,.143,6.922,.172,oxide,M.metal);
    for(let i=0;i<72;i++){
      const p=edge(i*TAU/72,7.571),b=edge((i+.5)*TAU/72,7.024),c=edge((i+1)*TAU/72,7.571);
      m.rod(p,b,.076,.076,oxide,M.metal,4);
      m.rod(b,c,.076,.076,oxide,M.metal,4);
    }
    const train=world.move(m,t=>[0,top,0,t*.329-.235]);
    const radius=Math.sqrt(R*R-axle*axle);
    // Both shuttles share an axis, so all six cars need just one draw.
    spokes(train,2,line=>{
      for(const j of [-1,0,1]){
        const car=line.at(0,0,0,j*carAngle);
        carriage(car.at(0,0,radius,j<0?PI:0),j!==0);
      }
      for(const s of both){
        const link=line.at(0,0,0,s*carAngle/2);
        link.box(0,1.84,radius/cos(carAngle/2),1.125,2.52,1.527,ink,M.fabric);
      }
    });
  }

  function station(m,q,world){
    const base=bank(m,q,world,20.36,20.21,2.302,0x72655a,0x87924d);
    base.box(0,.087,0,17.87,.183,20.381,0x9c9082,ashlar);
    terminal(base.at(0,.166,0),q,world);
    for(const s of both){
      const f=base.at(0,.179,0,s===1?0:PI);
      for(const side of both){
        const b=f.at(6.86*side,0,8.51);
        seat(b);
        b.rod([0,0,-.728],[0,4.012,-.728],.109,.089,ink,M.metal);
        b.rod([-.92,3.905,-.728],[.92,3.905,-.728],.056,.059,iron,M.metal);
        for(const t of both)lantern(b.at(.771*t,3.398,-.728),amber);
        adult(f.at(3.62*side,0,8.78,side*.4),1.68,side>0?red:lapis,ink,1);
      }
      for(const i of [-1,0,1]){
        const step=f.at(0,-.116,12.902);
        step.box(0,.143,.33*i-.43,8.1,.15+.119*(1-i),.41,0xb6afa4,ashlar);
      }
      f.box(0,.019,10.761,7.992,.234,2.36,0xb6afa4,ashlar);
    }
    viaduct(m,world);
  }

  function gateway(m,world){
    for(const s of both){
      const x=4.23*s;
      m.rod([x,-.122,0],[.881*x,8.75,0],.568,.392,verm,M.paint,10);
      m.rod([x,-.142,0],[x,1.281,0],.79,.663,iron,ashlar,8,true);
      m.box(.893*x,8.37,0,1.28,.362,1.304,iron,M.paint);
      m.box(5.96*s,6.418,0,.269,.526,.788,ink,M.paint);
    }
    m.box(0,6.397,0,11.81,.577,.637,verm,M.paint);
    m.box(0,7.672,0,.931,2.273,.611,verm,M.paint);
    for(let i=-6;i<6;i++){
      const end=(u,y,z)=>[u*1.234,y+.618*(u/6)**4,z];
      for(const [y,h,r,c] of [[8.549,.709,.548,verm],[9.235,.386,.817,iron]]){
        for(const s of both)m.quad(end(i,y,s*r),end(i+1,y,s*r),end(i+1,y+h,s*r),end(i,y+h,s*r),c,M.paint);
        for(const t of [y,y+h])m.quad(end(i,t,-r),end(i+1,t,-r),end(i+1,t,r),end(i,t,r),c,M.paint);
        for(const j of [i,i+1])if(Math.abs(j)===6)m.quad(end(j,y,-r),end(j,y,r),end(j,y+h,r),end(j,y+h,-r),c,M.paint);
      }
    }
    m.box(0,7.664,.452,1.308,2.029,.251,gold,M.metal);
    face(m,0,7.657,.586,1.076,1.826,ink,M.paint);
    boss(m,0,7.666,.605,.394,.071,gold,M.metal);
    const rope=i=>[i*.518,5.25+.83*(i/7)**2,.294];
    for(let i=-7;i<7;i++){
      const p=rope(i);
      m.rod(p,rope(i+1),.084,.084,0xd39844,M.fabric,6);
      if(i%2===0)for(let j=0;j<3;j++)
        m.box(p[0]+j*.092,p[1]-.239-j*.201,.312,.248,.291,.064,pearl,M.fabric);
    }
    for(const s of both){
      const hanging=world.move(m.at(s*5.122,6.233,0),t=>[0,0,0,0,.094*cos(2*t+s),.174*sin(1.81*t+s)]);
      hanging.rod([0,0,0],[0,-.415,0],.041,.039,iron,M.metal);
      lantern(hanging.at(0,-.875,0));
    }
  }

  function moonBridge(m){
    const arc=(i,z,d=0)=>[i*.69,3.027-.033*i*i+d,z];
    for(let i=-9;i<9;i++){
      const p=arc(i,-1.421),e=arc(i+1,1.421);
      m.quad(p,arc(i,1.421),e,arc(i+1,-1.421),i%2?oak:0xa56138,M.wood);
      for(const s of both){
        const z=1.417*s;
        m.quad(arc(i,z,-.532),arc(i+1,z,-.532),arc(i+1,z),arc(i,z),verm,M.paint);
        for(const y of [.612,1.14])m.rod(arc(i,z,y),arc(i+1,z,y),.078,.078,verm,M.paint,5);
      }
    }
    for(let i=-9;i<=9;i+=3)for(const z of [-1.416,1.416]){
      m.rod(arc(i,z,-.43),arc(i,z,1.267),.112,.105,red,M.paint,6);
      m.rod(arc(i,z,1.251),arc(i,z,1.452),.137,.061,gold,M.metal,6,true);
      if(Math.abs(i)===6)m.rod(arc(i,z,-6),arc(i,z,0),.194,.197,oak,M.wood,7);
    }
    adult(m.at(1.61,2.88,-.11,1.2),1.69,verm,ink,-1);
  }

  function pavilion(m,levels){
    const post=levels>1?verm:oak;
    m.box(0,.27,0,7.948,.564,7.949,0x948275,ashlar);
    for(let j=0;j<levels;j++){
      const w=2.977-j*.427,y=.588+3.455*j,f=m.at(0,y,0);
      f.box(0,.098,0,w*2.39,.216,w*2.39,post,M.wood);
      f.box(0,1.499,0,w*1.681,2.98,w*1.681,ivory,stucco);
      spokes(f,4,(b,index)=>{
        for(const s of both){
          b.box(s*w,1.522,w,.229,3.051,.229,post,M.wood);
          b.box(s*w,2.769,w,.631,.327,.682,post,M.paint);
          if(!j)lantern(b.at(s*w*.767,2.193,w));
        }
        b.box(0,2.98,w,2.34*w,.264,.441,post,M.wood);
        face(b,0,1.47,w*.846,1.42*w,2.31,j?amber:0xffbe6d,M.light);
        for(let l=-3;l<=3;l++)face(b,.233*w*l,1.47,.868*w,.117,2.39,iron);
        for(const y of [.427,1.741,2.55])face(b,0,y,.88*w,w*1.43,.123,iron);
        if(!index&&!j){
          b.box(0,1.201,w*.907,1.678,2.331,.192,oak,M.wood);
          for(const s of both){
            face(b,.41*s,1.63,w*.907+.109,.659,1.064,0x354752,51);
            face(b,.41*s,1.63,w*.907+.124,.078,1.077,ivory,M.wood);
            face(b,.41*s,1.63,w*.907+.131,.669,.078,ivory,M.wood);
          }
          for(let l=0;l<3;l++)b.box(0,-.116-.196*l,4.173+l*.271,2.28,.215,.286,0xaba197,ashlar);
        }
      });
      roof(f.at(0,3.158,0),w*1.47,1.727,iron,false);
    }
    if(levels===1)return;
    const finial=m.at(0,levels*3.455+1.989,0);
    finial.rod([0,-.27,0],[0,2.842,0],.177,.038,gold,M.metal,6);
    for(let i=0;i<6;i++)finial.rod([0,.297*i,0],[0,.297*i+.138,0],.564-.054*i,.351-.046*i,gold,M.metal,8,true);
  }

  function parasol(m,h,r,col,accent){
    m.rod([0,-.171,0],[0,h+.153,0],.063,.055,oak,M.wood,7,true);
    const edge=(a,f,y)=>[r*f*sin(a*TAU/10),h+r*y,r*f*cos(a*TAU/10)];
    for(let j=0;j<10;j++){
      const c=j%2?accent:col;
      const p=edge(j,1,-.38),b=edge(j+1,1,-.38),d=edge(j+.5,.956,-.466);
      m.quad(p,b,edge(j+1,.476,-.112),edge(j,.476,-.112),c,M.fabric);
      m.tri(edge(j,.476,-.112),edge(j+1,.476,-.112),[0,h,0],c,M.fabric);
      m.tri(p,b,d,tint(c,.87),M.fabric);
      m.rod(p,[0,h-.076,0],.034,.029,oak,M.wood,4);
    }
  }

  function crossing(m,world){
    const pole=0xffbe17;
    m.box(0,.412,0,1.831,.892,1.813,0x696b65,ashlar);
    m.rod([0,.77,0],[0,6.421,0],.179,.152,pole,M.paint,8,true);
    for(let i=0;i<7;i++)m.rod([0,.72*i+.94,0],[0,.72*i+1.309,0],.191,.191,ink,M.metal,7);
    m.box(0,3.49,0,2.49,.398,.271,iron,M.paint);
    for(const s of both){
      const point=j=>[s*(j-2.5)*.49,5.564+(j-2.5)*.41,s*.186];
      for(let j=0;j<5;j++)m.rod(point(j),point(j+1),.231,.231,j%2?ink:pole,M.paint,4,true);
      boss(m,s*.89,3.492,0,.533,.271,ink);
      boss(m,s*.89,3.492,.264,.379,.098,s<0?0xff1722:0x5d0c20,s<0?M.light:M.glass);
    }
    const arm=world.move(m.at(0,1.732,.48),t=>[0,0,0,0,0,.648+.641*sin(.612*t)]);
    arm.box(-.61,0,0,1.183,.544,.451,iron,M.metal);
    for(let j=0;j<12;j++)arm.box((j+.5)*.589,0,0,.59,.259,.247,j%2?ink:pole,M.paint);
    boss(m,0,1.732,.567,.288,.212,bronze);
  }

  function mapleBank(m,q,i,world){
    const rock=0x5e5557,grass=0x7d8c34;
    if(i===2){
      for(const s of both){
        const b=bank(m.at(s*8.224,0,0,s*.103),q,world,6.857,9.288,2.79,rock,grass);
        maple(b.at(.91*s,0,-1.96),q,s<0?12.4:10.45,s<0?0xe35b0e:0xf79919);
        for(const j of [-1,0,1])k.bough(b,j*1.82,.31,3.21,1.44,.992,j*.3,0x658231,50);
      }
      moonBridge(m.at(0,2.551,0));
      return;
    }
    const b=bank(m,q,world,[14.63,13.89,0,12.86,14.32][i],[11.74,13.693,0,14.41,12.49][i],
      [2.83,1.964,0,3.18,1.83][i],rock,grass);
    if(i===0){
      gateway(b.at(0,0,2.977),world);
      steps(b.at(0,0,8.796),3.127,2.488,4.117,0x93918a);
      for(let j=0;j<12;j++)b.box(0,.033,j*.914-1.785,3.376,.104,.891,j%2?0xa9a393:0xb6b29f,ashlar);
      for(const s of both){
        maple(b.at(s*5.48,0,-2.962),q,s>0?14.48:11.759,s>0?0xe84a0a:0xeb8615);
        outcrop(b,q,s*7.169,6.826,2.841,s>0?2.978:1.59,rock);
        for(let j=0;j<2;j++){
          const a=b.at(s*3.16,0,4.611+1.871*j);
          a.turn([[0,.5,iron],[.237,.378,iron],[.496,.269,rock],[1.37,.204,rock],
            [1.579,.52,iron],[1.647,.461,iron]],6,rubble,false);
          a.box(0,1.946,0,.536,.645,.536,amber,M.light);
          a.turn([[2.266,.674,iron],[2.43,.477,rock],[2.671,.106,iron]],6,rubble,false);
        }
      }
    }else if(i===1){
      pavilion(b.at(-2.427,0,-1.269,.324),1);
      maple(b.at(4.664,0,-2.872),q,13.334,0xf57b14);
      maple(b.at(-6.87,0,1.119),q,8.462,0xdb4b12,false);
      parasol(b.at(3.889,0,4.108),3.676,2.69,verm,red);
      seat(b.at(4.324,0,3.429,-.391));
      adult(b.at(1.33,0,4.771),1.67,iron,red);
      outcrop(b,q,-6.271,7.212,3.145,1.426,rock);
      for(let j=0;j<9;j++){
        const x=-1.477+.239*j+.574*sin(j*.772);
        b.at(x,-.027,3.462+.683*j,j*1.081)
          .turn([[-.21,.728,iron],[.132,.674,0xa1a59b,0,0,.613]],6,rubble,false);
      }
    }else if(i===3){
      pavilion(b.at(.31,0,-1.29,-.211),3);
      for(const s of both)maple(b.at(6.377*s,0,1.612),q,s<0?9.72:7.445,s<0?0xe15d1a:0xff841a,false);
      const walk=b.at(.31,0,-1.29,-.211);
      walk.box(0,.081,7.027,2.913,.182,6.493,0xc0ad99,ashlar);
      steps(walk.at(0,0,11.816),2.742,2.986,4.439,0xa88675);
      walk.box(0,.045,10.891,2.843,.117,2.12,0xb5ab94,ashlar);
      outcrop(b,q,4.687,9.968,2.598,2.732,rock);
    }else{
      const path=b.at(0,0,1.814,-.19);
      path.box(0,.089,0,17.64,.186,2.531,0x72685c,rubble);
      for(let j=-10;j<=10;j++)path.box(j*.81,.187,0,.357,.167,2.461,oak,M.wood);
      for(const s of both){
        path.box(0,.344,.73*s,17.59,.188,.109,iron,M.metal);
        path.box(s*8.51,.606,0,.326,.994,2.381,verm,M.paint);
        maple(b.at(s*5.712,0,-3.891),q,s<0?12.67:10.92,s<0?0xf08b22:0xea5211);
      }
      crossing(path.at(-3.206,0,1.92),world);
      path.box(0,.313,0,3.68,.189,2.784,oak,M.wood);
      path.box(0,.041,4.838,3.511,.089,6.988,0x998e7e,ashlar);
      for(const s of both){
        outcrop(b,q,7.715*s,7.127,2.169,s>0?1.893:1.317,rock);
        for(let j=0;j<4;j++)path.box(s*1.72,.416,1.832+1.411*j,.189,.871,.211,red,M.wood);
        path.box(s*1.72,.672,3.944,.119,.155,4.398,verm,M.wood);
      }
      seat(path.at(.48,0,-2.466));
      adult(path.at(1.989,0,-2.391),1.68,red);
    }
  }

  function semaphore(m){
    m.turn([[.02,1.235,iron],[.443,1.235,iron],[.829,.858,iron],[.921,.618,gold],
      [1.029,.412,ink],[5.01,.31,iron]],10,M.metal);
    for(let i=0;i<4;i++)m.rod([0,1.241+i*.94,0],[0,1.661+i*.94,0],.441,.441,
      i%2?red:ivory,M.paint,8,true);
    m.box(0,5.906,0,2.369,5.631,1.226,iron,M.metal);
    m.box(0,8.786,0,2.616,.281,1.433,gold,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s<0?PI:0);
      for(const [j,color] of [0x166757,0xffbc22,0xff1222].entries()){
        const y=4.18+j*1.776;
        boss(f,0,y,.576,.836,.233,ink);
        boss(f,0,y,.782,.678,.169,color,j===2?M.light:M.glass);
        const hood=(i,d)=>[.82*sin(i*.486),y+.829*cos(i*.486),d];
        for(let i=-3;i<3;i++)f.quad(hood(i,.79),hood(i,1.441),hood(i+1,1.441),hood(i+1,.79),iron,M.metal);
      }
      f.box(1.462,3.985,0,.137,6.961,.181,iron,M.metal);
    }
    const tip=t=>[1.16+3.475*t,7.011+1.452*t,0];
    for(const [a,b,c] of [[0,.61,verm],[.61,.801,ivory],[.801,1,verm]])
      m.rod(tip(a),tip(b),.555,.555,c,M.paint,4,true);
    for(let i=0;i<7;i++)m.box(-1.338,.827+i*.639,0,.381,.102,.136,gold,M.metal);
  }

  function locomotive(m){
    const f=m.at(0,0,0,-.911),steam=0x284456;
    f.box(0,1.468,0,3.526,.677,8.611,red,M.paint);
    f.box(0,1.914,0,3.71,.258,8.91,iron,M.metal);
    boss(f,0,3.399,-2.16,1.527,6.429,steam,M.metal,16);
    for(let j=0;j<4;j++)boss(f,0,3.399,-.971+j*1.677,1.581,.192,gold,M.metal,14);
    boss(f,0,3.399,4.27,1.257,.216,ink);
    boss(f,0,3.399,4.484,.731,.164,bronze);
    boss(f,0,3.399,4.635,.568,.137,amber,M.light);
    f.box(0,3.959,-2.988,3.679,3.968,2.559,verm,M.paint);
    f.box(0,6.124,-2.988,4.284,.427,3.276,iron,M.metal);
    const stack=f.at(0,4.707,2.958);
    stack.turn([[-.24,.961,ink],[.326,.633,ink],[1.086,.688,iron],[1.846,1.087,iron],
      [2.043,1.092,gold],[2.112,.946,gold],[1.73,.778,ink]],12,M.metal);
    ball(f.at(0,4.862,.319),.013,.699,gold,M.metal,8);
    for(const s of both){
      const side=f.at(0,0,0,s*PI/2);
      face(side,s*2.997,4.664,1.849,1.78,1.761,amber,M.light);
      face(side,s*2.997,4.664,1.861,.147,1.788,ink,M.metal);
      for(const j of [-1,0,1]){
        const x=j*2.581;
        boss(side,x,1.211,1.181,1.19,.671,ink);
        boss(side,x,1.211,1.841,.916,.113,red);
        for(let l=0;l<6;l++){
          const a=l*TAU/6;
          side.rod([x,1.211,1.966],[x+.906*sin(a),1.211+.906*cos(a),1.966],.076,.071,gold,M.metal,4);
        }
        boss(side,x,1.211,1.953,.216,.125,pearl);
      }
      side.box(0,.946,2.126,5.684,.199,.133,0xacc4bc,M.metal);
      for(let j=0;j<3;j++)f.rod([s*.533*j,1.599,4.222],[s*(.203+.571*j),.207,5.219],.111,.087,red,M.metal,4);
    }
    f.box(0,.211,5.193,3.425,.243,.417,iron,M.metal);
  }

  atlas.add("express",{main:station,shore:mapleBank,emblem:locomotive,barrier:semaphore,
    view:{distance:52,angle:-.476,x:1}});

  // 50. The winter gardens of a sea palace
  function palm(m,q,h,near=true){
    const lean=q(-.112,.119),curve=q(-.063,.069),n=near?12:9;
    const axis=t=>[h*(t*lean+.047*sin(PI*t)),h*t,h*t*t*curve];
    const bark=0x875021;
    const profile=[];
    for(let i=0;i<=10;i++){
      const t=i/10,[x,y,z]=axis(t);
      const r=h*(.036-.018*t+.016*(i===0));
      profile.push([y,r,tint(bark,q(.81,1.14)),x,z]);
      if(i<10)profile.push([y+h*.031,r*.88,0x68401c,x,z]);
    }
    m.turn(profile,6,M.wood,false,false);
    const base=m.at(...axis(1),q(0,TAU));
    base.turn([[-h*.171,h*.023,oak],[-h*.112,h*.063,bronze],[0,h*.046,0x806724],
      [h*.06,h*.019,0x989634]],7,M.wood,false);
    if(near)for(let j=0;j<4;j++)ball(base.at(.484*sin(1.57*j),-.503,.484*cos(1.57*j)),0,.271,bronze,M.wood,5);
    // Each leaflet has a ridge along its blade. Allow gaps to open up
    // towards the tip where individual pinnae hang below the stem.
    for(let j=0;j<n;j++){
      const f=base.at(0,0,0,j*2.399+q(-.117,.12));
      const a=j/n,L=h*q(.394,.488)*(1-.187*a),tone=mix(0xc87b08,0xffdb40,a);
      const point=(t,w=0,drop=0)=>[L*(w+t*t*.037),
        L*((.501+.856*a)*t-(.96-.285*a)*t*t-drop),t*L];
      const count=near?8:6;
      for(let i=0;i<count;i++){
        const t=i/count,end=(i+1)/count,w=.19*(.38+.645*sin(t*PI));
        const l=point(t),r=point(end);
        for(const s of both){
          const c=tint(tone,q(.84,1.14)),spread=q(.89,1.146)*w;
          const root=point(t+.047,s*w*.542,.023);
          const tip=point(Math.min(1.118,end+.087),s*spread,q(.045,.137));
          f.tri(l,root,r,tint(c,1.141),M.paint);
          f.tri(root,tip,r,c,M.paint);
          f.tri(root,point(t+.041,s*w*.987,.087),tip,tint(c,.871),M.fabric);
        }
      }
    }
  }

  // Register each facet around a small table, cut the shoulders and
  // taper its back into the socket. Gloss and diffuse use different tints.
  function jewel(m,w,h,d,c,lit=false,n=8){
    const at=(i,r,z)=>[w*r*sin(i*TAU/n),h*r*cos(i*TAU/n),z*d];
    for(let i=0;i<n;i++){
      const a=at(i,1,0),b=at(i+1,1,0),p=at(i+.5,.614,.741);
      const l=at(i-.5,.614,.741),v=at(i+1.5,.614,.741);
      m.tri(a,b,p,tint(c,i%2?.861:1.168),i%4?M.paint:M.metal);
      m.tri(a,p,l,i===1?mix(c,pearl,.53):tint(c,i%3?.64:1.18),M.paint);
      m.tri(p,v,[0,0,d],tint(c,i%2?1.06:.93),lit||c===ruby?M.light:M.glass);
      m.tri(a,b,[0,0,-.644*d],tint(c,.67),M.paint);
    }
  }

  function diadem(m){
    const band=0xe99519,shine=0xffcf3c;
    m.turn([[0,5.632,bronze],[.219,5.933,shine],[.538,5.953,band],[.614,5.683,bronze],
      [2.216,6.118,band],[2.378,6.391,gold],[2.686,6.398,shine],[2.829,6.046,band],
      [2.653,5.782,bronze],[.212,5.281,bronze]],48,M.paint,true,false);
    for(const [y,r] of [[.352,5.981],[.769,5.871],[2.096,6.231],[2.56,6.426]])
      m.turn([[y-.07,r,bronze],[y,r+.086,lemon],[y+.073,r,gold]],48,M.metal,true,false);
    spokes(m,12,(f,j)=>{
      const tall=j%2===0,h=tall?7.847:6.148,r=tall?7.517:7.141;
      const foot=f.at(0,0,5.951);
      boss(foot,0,1.471,-.216,.791,.387,bronze);
      boss(foot,0,1.471,.113,.692,.137,lemon);
      jewel(foot.at(0,1.471,.283),.581,.609,.354,tall?ruby:0x00769a);
      const p=f.at(0,0,0,PI/12);
      for(const s of both)ball(p.at(.306*s,0,5.984),1.468,.237,pearl,M.paint,6);
      // A folded, solid scallop flows from the hoop into each finial.
      const path=(t,side)=>{
        const y=2.61+(h-2.61)*t,w=1.644*(1-t)**2+.277*t;
        const z=6.136+(r-6.136)*t*t-.173*(1-t);
        return [w*side,y,z-(side===0?-.44:.041)];
      };
      for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5;
        for(const s of both){
          const l=path(a,s),v=path(b,s);
          const back=p=>[p[0],p[1],p[2]-.218];
          const near=path(a,0),far=path(b,0);
          f.quad(near,far,v,l,s>0?shine:band,M.paint);
          f.quad(back(near),back(far),back(v),back(l),bronze,M.paint);
          f.quad(l,v,back(v),back(l),gold,M.paint);
          f.rod(l,v,.101,.1,lemon,M.metal,5);
        }
      }
      const top=f.at(0,h,r);
      ball(top,-.047,.493,lemon,M.metal,8);
      jewel(top.at(0,.543,.164),.559,.818,.657,ruby,true);
      if(tall){
        const gem=f.at(0,4.264,6.514);
        jewel(gem,.633,.788,.251,bronze);
        jewel(gem.at(0,0,.142),.504,.665,.371,ruby);
        for(const s of both){
          const l=[s*.39,4.172,6.232],a=[s*1.117,4.782,6.176];
          f.rod(l,a,.162,.213,lemon,M.metal,6);
          f.rod(a,[s*1.449,5.697,6.297],.216,.046,gold,M.metal,6,true);
        }
      }
    });
  }

  function coronet(m){
    m.turn([[0,3.349,bronze],[.348,3.731,lemon],[.651,3.589,gold],[.721,3.423,bronze],
      [1.961,3.79,gold],[2.118,3.891,lemon],[2.34,3.571,gold],[2.218,3.292,bronze],
      [.762,3.177,bronze]],24,M.paint,true,false);
    spokes(m,8,(f,i)=>{
      const h=i%2?5.571:7.01;
      const row=(y,w,z,d,c)=>[[w,y,z-d,c],[w,y,z+d,c],[-w,y,z+d,c],[-w,y,z-d,c]];
      f.skin([row(2.214,1.397,3.423,.251,gold),row(3.256,.687,3.615,.322,lemon),
        row(h-.237,.206,4.309,.209,gold)],M.metal,false);
      ball(f.at(0,h,4.309),0,.511,i%2?0xffbe32:0xff183c,M.light,7);
      jewel(f.at(0,1.336,3.656),.611,.647,.378,i%2?lapis:ruby,true,6);
      jewel(f.at(0,3.093,3.923),.44,.582,.274,pearl,false,4);
    });
  }

  function trident(m){
    m.turn([[0,.647,bronze],[.248,.792,gold],[.623,.629,lemon],[.991,.275,bronze],
      [4.304,.277,gold],[4.613,.696,lemon],[5.497,.526,gold],[5.911,.347,bronze],
      [8.276,.311,gold]],10,M.metal);
    for(let j=0;j<4;j++)m.turn([[1.021+j*.846,.294,lapis],[1.297+j*.846,.326,lapis],
      [1.364+j*.846,.356,lemon]],8,M.metal,false,false);
    for(const s of both){
      const path=[[0,4.784],[1.611,5.063],[2.583,5.865],[2.978,6.718],[2.978,7.573]];
      for(let j=0;j<4;j++){
        const [x,y]=path[j],[u,v]=path[j+1];
        m.rod([s*x,y,0],[s*u,v,0],.348,.331,gold,M.metal,8,true);
        m.rod([s*x,y,.314],[s*u,v,.289],.087,.082,lemon,M.paint,5);
      }
      const f=m.at(0,5.079,0,s>0?0:PI);
      boss(f,0,0,.23,.875,.289,bronze);
      boss(f,0,0,.497,.766,.169,gold);
      jewel(f.at(0,0,.692),.616,.664,.481,ruby);
    }
    for(const i of [-1,0,1]){
      const f=m.at(2.979*i,i===0?8.053:7.339,0);
      f.turn([[-.193,.377,bronze],[.12,.486,lemon],[.308,.337,gold],[.736,.268,bronze]],8,M.metal);
      for(const s of both){
        const p=[s*.946,.113,0],a=[0,2.921,0],b=[0,.58,.525],c=[0,.58,-.525];
        f.tri(a,p,b,s>0?gold:lemon,M.paint);
        f.tri(a,p,c,s>0?lemon:gold,M.paint);
        f.tri([0,.631,0],p,b,bronze,M.metal);
        f.tri([0,.631,0],p,c,bronze,M.metal);
      }
      jewel(f.at(0,1.058,.469),.233,.497,.183,lapis);
    }
  }

  function colonnette(m,h,w){
    m.box(0,w*.45,0,w*2.83,w*.91,w*2.841,marble,ashlar);
    m.turn([[w*.854,w*1.41,pink],[w*1.142,w*1.421,pearl],[w*1.31,w,marble],
      [h*.469,w,pearl],[h-w*1.62,w*.819,marble],[h-w*1.496,w*1.032,gold],
      [h-w*1.274,w*.921,pink],[h-w*.637,w*1.381,pearl]],8,stucco,false);
    m.box(0,h-w*.343,0,w*2.822,w*.713,w*2.818,marble,stucco);
  }

  function parapet(m,w,n){
    m.box(0,.12,0,w,.247,.411,marble,ashlar);
    m.box(0,1.023,0,w,.178,.409,pearl,stucco);
    for(let i=0;i<n;i++){
      const b=m.at(w*((i+.5)/n-.5),0,0);
      if(i===0||i===n-1)b.box(0,.642,0,.427,1.287,.426,marble,ashlar);
      else b.turn([[.223,.131,marble],[.457,.162,pearl],[.811,.083,pink],[.965,.11,marble]],
        4,stucco,false,false,PI/4);
    }
  }

  // The ribbed copper domes sit on two distinct rings of stone mouldings.
  function dome(m,r,h,c,n=16){
    const arc=[[0,.94],[.087,1],[.357,.934],[.642,.755],[.838,.527],[.961,.305],[1,.137]];
    const row=arc.map(([y,w],j)=>[y*h,w*r,j===1?gold:tint(c,.87+.044*j)]);
    m.turn(row,n,M.metal,false);
    spokes(m,n/2,f=>{
      for(let j=1;j<arc.length-1;j++){
        const [y,a]=arc[j],[v,b]=arc[j+1];
        f.rod([0,y*h,a*r],[0,v*h,b*r],.068,.068,lemon,M.metal,4);
      }
    });
    m.rod([0,h,0],[0,h+r*.68,0],.099,.062,gold,M.metal);
    ball(m,h+.25*r,.114*r,gold);
  }
  function turret(m){
    const r=3.429,n=12,d=r*cos(PI/n);
    m.turn([[0,3.737,pink],[.753,3.643,marble],[1.028,r,pink],[11.964,r,pink],
      [12.236,r+.279,pearl],[12.68,r+.162,marble],[12.84,r,pink],[15.972,r,marble],
      [16.153,3.741,pearl],[16.517,3.837,pink]],n,stucco,false,true,PI/n);
    for(const [y,c] of [[4.621,marble],[8.628,marble],[12.56,gold],[16.438,gold]])
      m.turn([[y-.146,r+.211,c],[y+.123,r+.263,c]],n,ashlar,false,false,PI/n);
    spokes(m,n,(f,i)=>{
      const z=d+.022;
      for(const y of [2.717,6.879,10.313,14.361]){
        windowBay(f,0,y,z,1.057,1.956,marble,y>12?0x156288:lapis);
        if(y>12)ledge(f,0,y+1.174,z,1.458,.194,.217,pearl);
      }
      f.box(.896,6.496,d,.179,10.91,.198,pearl,stucco);
      if(i%2===0)f.box(.89,14.352,d,.258,3.356,.317,marble,stucco);
    });
    dome(m.at(0,16.524,0),3.921,3.614,teal);
  }

  function loggia(m){
    const color=0xd38c68;
    m.box(0,6.626,0,24.017,13.269,11.663,pink,stucco);
    for(const [y,h,c] of [[.339,.687,marble],[4.351,.371,marble],[8.549,.213,marble],
      [12.53,.39,color],[12.901,.34,marble],[13.351,.495,pearl]])
      m.box(0,y,0,24.379,h,12.113,c,ashlar);
    hip(m,0,13.599,0,24.54,12.236,2.966,3.971,0xa44b34);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI),z=5.849;
      for(let j=-4;j<=4;j++){
        const x=2.57*j;
        arch(f,x,.168,z,1.816,3.751,marble,lapis,.276,.179,7);
        face(f,x,1.692,z+.041,.113,2.948,gold,M.metal);
        for(const y of [6.369,10.58]){
          windowBay(f,x,y,z+.017,1.328,2.615,pearl,lapis);
          for(const d of both)face(f,x+.882*d,y,z+.079,.367,2.729,0x217472,M.wood);
          ledge(f,x,y+1.429,z,1.821,.116,.232,marble);
        }
        f.box(x,12.212,z+.152,.39,.39,.491,pearl,stucco);
      }
      for(const t of both){
        const b=f.at(t*7.72,4.421,z+.18);
        b.box(0,.09,.599,5.06,.21,1.414,marble,stucco);
        parapet(b.at(0,.197,1.101),5.113,10);
        for(const d of both){
          b.box(2.42*d,.737,.506,.19,.916,1.143,marble);
          b.rod([d*2.29,-1.052,-.057],[d*2.29,.067,1.144],.163,.19,color,ashlar,4);
        }
      }
    }
    const porch=m.at(0,0,6.211);
    porch.box(0,6.101,0,9.948,12.202,1.317,color,stucco);
    for(const i of [-1,0,1]){
      const x=2.943*i;
      arch(porch,x,.136,.672,2.228,4.897,marble,ink,.367,.229,9);
      arch(porch,x,5.93,.672,2.218,4.423,marble,lapis,.241,.212,9);
      for(const s of both){
        face(porch,x+s*.54,1.681,.724,.958,2.971,oak,M.wood);
        face(porch,x+s*.54,2.266,.733,.681,1.544,0x457083,51);
      }
      face(porch,x,7.707,.714,.102,3.182,gold,M.paint);
      face(porch,x,8.732,.733,2.117,.167,marble);
    }
    for(const j of [-3,-1,1,3]){
      colonnette(porch.at(j*1.468,0,2.011),5.25,.354);
      colonnette(porch.at(j*1.468,5.641,1.109),5.717,.274);
    }
    porch.box(0,5.428,1.49,10.227,.437,2.439,marble,ashlar);
    porch.box(0,11.484,.911,10.474,.416,1.776,marble,ashlar);
    parapet(porch.at(0,5.661,2.541),10.18,19);
    const ped=porch.at(0,11.739,1.828);
    ped.tri([-5.478,0,0],[5.478,0,0],[0,2.877,0],marble,stucco);
    ped.tri([-4.607,.198,.041],[4.607,.198,.041],[0,2.521,.041],color,stucco);
    for(const s of both){
      ped.rod([s*5.502,0,0],[0,2.893,0],.202,.202,marble,stucco,6);
      ped.quad([s*5.502,0,0],[s*5.502,0,-1.876],[0,2.872,-1.876],[0,2.872,0],0xbd502f,tile);
    }
    boss(ped,0,1.234,.063,.906,.183,bronze);
    boss(ped,0,1.234,.217,.783,.112,gold);
    jewel(ped.at(0,1.234,.333),.534,.593,.41,ruby);
  }

  function rotunda(m,world){
    const r=6.881,n=12;
    m.turn([[-1,r,marble],[2.718,r,pink],[3.031,r+.198,marble],[3.327,r,pink],
      [7.03,r,pink],[7.411,r+.229,marble],[7.676,r+.443,gold],[8.132,r+.461,marble],
      [8.463,r-.181,pearl]],n,stucco,false,true,PI/n);
    spokes(m,n,f=>{
      const z=r*cos(PI/n)+.042;
      arch(f,0,3.658,z,1.994,3.154,pearl,lapis,.272,.144,7);
      face(f,0,4.761,z+.034,.099,2.191,gold,M.metal);
      face(f,0,5.416,z+.036,1.871,.114,gold,M.metal);
      colonnette(f.at(1.776,3.348,z+.101),3.868,.233);
      f.box(0,7.441,z+.373,1.391,.198,.243,lemon,M.metal);
    });
    m.turn([[8.427,6.283,iron],[8.769,6.265,bronze],[8.883,5.897,gold]],32,M.metal);
    // The diadem turns on the roof drum like a revolving exhibition piece.
    const head=world.move(m.at(0,8.877,0),t=>[0,0,0,.126*t]);
    diadem(head);
  }

  function launch(m){
    const outline=[[0,5.68],[.791,4.542],[1.431,2.77],[1.591,.51],[1.571,-3.23],[1.254,-4.96],
      [.513,-5.306],[-.513,-5.306],[-1.254,-4.96],[-1.571,-3.23],[-1.591,.51],[-1.431,2.77],[-.791,4.542]];
    const level=(y,s,c)=>outline.map(([x,z])=>[x*s,y+.357*Math.max(0,z*.19)**2,z*s,c]).reverse();
    const deck=level(1.021,1,0xb07549);
    m.skin([level(-.76,.673,ruby),level(.169,.942,iron),level(.691,.982,lapis),level(.773,1,lemon),
      level(.918,1,pearl),deck],M.paint);
    m.cap(deck,[0,1.047,0,0xd39852],M.wood);
    m.box(0,1.276,-.83,2.414,.543,4.651,pearl,M.paint);
    m.box(0,1.97,-.922,2.15,.894,3.866,0x16385b,M.glass);
    m.box(0,2.497,-.936,2.497,.213,4.368,pearl,M.paint);
    for(const s of both){
      for(const z of [-2.892,-1.731,-.362,1.005])m.box(s*1.097,1.894,z,.072,.99,.094,pearl,M.metal);
      m.rod([s*1.051,1.46,1.837],[s*1.051,2.424,1.113],.074,.061,marble,M.metal);
      for(let j=0;j<4;j++){
        const start=j===0?[0,1.863,5.72]:[outline[j][0]*s,1.561,outline[j][1]];
        const end=[outline[j+1][0]*s,1.561,outline[j+1][1]];
        m.rod(start,end,.039,.037,pearl,M.metal,4);
        m.rod(end,[end[0],.956,end[2]],.036,.039,pearl,M.metal,4);
      }
      for(let j=-2;j<=2;j++)boss(m.at(s*1.317,.592,j*1.198,s*PI/2),0,0,0,.161,.293,marble,M.metal,7);
    }
    flag(m.at(0,1.071,-4.753,.96),2.34,1.527,[ruby,pearl]);
    m.rod([0,2.592,-1.916],[0,3.313,-2.548],.131,.079,0xb5c9c4,M.metal);
    m.box(0,3.337,-2.541,1.798,.173,.329,pearl,M.paint);
  }

  function palace(m,q,world){
    const base=bank(m.at(0,0,-4.367),q,world,19.718,13.411,3.851,0xbf9774,0x61783c);
    m.box(0,1.176,-1.847,31.891,7.383,16.423,0xb9987e,ashlar);
    m.box(0,1.207,7.89,25.478,7.331,4.819,0xd7b290,ashlar);
    const wall=m.at(0,0,10.317);
    for(let i=-3;i<=3;i++){
      const x=i*3.546;
      arch(wall,x,.118,0,2.836,3.618,marble,0x856958,.191,.184,9);
      for(let j=-3;j<=3;j++)face(wall,x+j*.323,1.329,.081,.099,2.362,iron,M.metal);
      boss(wall,x,3.846,.067,.381,.269,bronze,M.metal,9);
    }
    for(const [y,c] of [[.418,0x987365],[4.335,0xeaab73],[4.853,marble]]){
      m.box(0,y,7.902,26.017,.327,5.368,c,ashlar);
      m.box(0,y,-1.833,32.298,.327,16.724,c,ashlar);
    }
    const terrace=m.at(0,5.017,0);
    loggia(terrace.at(0,0,-2.787));
    rotunda(terrace.at(0,13.209,-2.384),world);
    for(const s of both){
      turret(terrace.at(s*12.297,0,-.339));
      palm(terrace.at(10.536*s,0,6.382,.484*s),q,s>0?9.612:11.241);
      for(const j of [0,1])blooms(terrace.at(s*(7.519+j*4.186),0,8.823),q,1.137,ruby,18);
      parapet(terrace.at(s*6.369,0,10.271),12.728,22);
      parapet(terrace.at(s*12.712,0,8.327,s*PI*.5),4.013,7);
      for(const x of [3.839,6.689])adult(terrace.at(s*x,0,8.687,.48*s),1.714,x<5?lapis:ruby,iron,s);
      seat(terrace.at(s*7.542,0,6.223,-.28*s));
      for(let j=0;j<3;j++){
        const b=base.at(s*(4.814+j*3.12),0,-6.812);
        b.rod([0,-3.982,0],[0,4.629,0],.327,.185,oak,M.wood,6);
        crown(b,q,0,5.972,0,1.891,6.264,0x315535,7);
        sprays(b,0,6.652,0,1.81,5.327,0x47682e,11);
      }
    }
    const boat=world.move(m.at(0,0,16.99,1.42),t=>[.219*sin(t*.55),0,.458*sin(t*.47),.043*cos(t*.416)],
      {length:10.91,beam:3.164,draft:.76});
    launch(boat);
  }

  function fountain(m,q){
    const water=0x9de8ef;
    m.turn([[-.162,4.453,pink],[.241,4.552,marble],[.893,4.671,pink],[1.056,4.836,marble],
      [1.124,4.437,pearl],[.837,4.315,teal]],20,ashlar,false);
    m.turn([[.873,4.385,teal],[.964,4.389,water]],20,M.glass);
    m.turn([[.901,1.267,bronze],[1.492,1.572,marble],[1.813,.889,pearl],[3.52,.671,pink],
      [3.934,1.948,lemon],[4.418,2.428,marble],[4.746,2.617,pearl]],16,stucco);
    m.turn([[4.739,2.507,water],[4.782,2.536,water]],16,M.glass);
    m.turn([[4.721,.743,pink],[5.726,.344,pearl],[6.217,.991,gold]],12,M.metal);
    spokes(m,12,f=>{
      const arc=t=>[0,4.739-3.917*t*t,2.572+t*1.249];
      for(let j=0;j<4;j++)f.rod(arc(j/4),arc((j+1)/4),.112,.105,water,M.falls,5);
      const h=q(4.21,6.819),d=q(.977,1.784);
      const spray=t=>[0,6.168+4*h*t*(1-t)-1.44*t,d*t];
      for(let j=0;j<7;j++)f.rod(spray(j/7),spray((j+1)/7),.056,.077,0xd4faff,M.falls,4);
    });
  }

  function bathhouse(m){
    for(let i=-1;i<=1;i++){
      const b=m.at(i*3.54,0,0),c=i===0?red:teal;
      b.box(0,1.546,0,3.126,3.192,2.991,pearl,M.wood);
      hip(b,0,3.132,0,3.463,3.332,1.238,1.689,c);
      for(let j=-3;j<=3;j++)face(b,.45*j,1.651,1.514,.212,2.905,c,M.paint);
      b.box(0,1.225,1.547,1.587,2.48,.168,oak,M.wood);
      face(b,0,1.196,1.639,1.341,2.223,c,M.paint);
      for(let j=0;j<9;j++)ledge(b,0,1.156+j*.123,1.638,1.121,.064,.055,pearl);
      boss(b,.537,1.081,1.635,.067,.117,gold);
      for(const s of both)b.box(s*1.499,1.568,1.516,.121,3.184,.114,marble,M.wood);
    }
    for(const s of both){
      const f=m.at(s*2.37,0,5.144,-s*.349);
      f.box(0,.349,0,1.153,.144,2.294,pearl,M.wood);
      for(let j=-2;j<=2;j++){
        const c=j%2===0?teal:pearl;
        f.quad([j*.211-.106,.401,-.371],[j*.211+.106,.401,-.371],
          [j*.211+.106,1.144,-1.147],[j*.211-.106,1.144,-1.147],c,M.fabric);
      }
      for(const x of both)for(const z of both)f.box(.471*x,.168,.96*z,.091,.379,.096,oak,M.wood);
    }
  }

  function belvedere(m){
    m.turn([[-.137,5.246,pink],[.394,5.251,marble],[.422,4.781,marble],[.797,4.781,marble],
      [.818,4.387,pink],[1.117,4.401,marble]],16,ashlar,false);
    spokes(m,8,f=>colonnette(f.at(0,1.104,3.804),6.202,.38));
    m.turn([[7.212,4.434,marble],[7.648,4.495,pink],[7.878,4.719,gold],
      [8.158,4.758,pearl]],16,ashlar,false);
    dome(m.at(0,8.118,0),4.746,3.974,teal);
    seat(m.at(0,1.117,-2.613));
    adult(m.at(1.71,1.117,.867,-.564),1.751,ruby,iron,1);
    adult(m.at(.789,1.117,.631,.717),1.701,lapis);
  }

  function beacon(m,world){
    m.turn([[-.171,3.617,pink],[.771,3.691,marble],[.913,3.137,pink],[1.354,2.804,pearl],
      [4.689,2.527,marble],[4.723,2.521,ruby],[7.368,2.311,ruby],[7.412,2.311,pearl],
      [10.617,2.062,marble],[11.177,2.812,marble],[11.446,2.857,bronze]],16,ashlar,false);
    spokes(m,4,f=>{
      arch(f,0,.531,2.822,1.319,2.758,marble,oak,.268,.147,6);
      windowBay(f,0,6.11,2.459,.622,1.21,pearl,lapis);
      windowBay(f,0,9.04,2.257,.622,1.21,pearl,lapis);
    });
    spokes(m,12,f=>{
      f.box(0,11.971,2.673,.064,1.083,.062,iron,M.metal);
      f.box(0,12.834,1.783,.109,2.936,.124,teal,M.paint);
    });
    m.turn([[12.447,2.694,gold],[12.593,2.694,gold]],12,M.metal,false,false);
    m.turn([[14.172,2.357,teal],[14.437,2.367,teal],[15.523,.291,0x114950]],12,M.metal,false);
    const lamp=world.move(m.at(0,12.828,0),t=>[0,0,0,.942*t]);
    lamp.turn([[-1.418,.471,iron],[-.562,.492,iron],[.431,.536,bronze]],8,M.metal);
    for(const s of both){
      const f=lamp.at(0,0,0,s===1?0:PI);
      boss(f,0,0,0,.977,.656,bronze);
      boss(f,0,0,.621,.834,.48,amber,M.light);
      boss(f,0,0,1.062,.492,.229,pearl,M.light);
    }
  }

  function villa(m){
    const wall=0xe99161;
    m.box(0,4.718,0,12.733,9.479,7.99,wall,stucco);
    m.box(0,9.321,0,13.119,.446,8.344,marble,ashlar);
    hip(m,0,9.542,0,13.487,8.526,2.691,3.951,0xad4030);
    for(const s of both){
      m.box(4.328*s,10.447,-.23,1.041,3.171,1.069,wall,brick);
      m.box(4.328*s,11.995,-.23,1.234,.324,1.251,marble,ashlar);
      const side=m.at(0,0,0,s*PI/2);
      for(const x of [-1.777,1.777])for(const y of [2.01,5.053,7.937])
        windowBay(side,x,y,6.386,1.378,1.949,marble,lapis,false);
    }
    for(const j of [-2,-1,0,1,2]){
      const x=j*2.479;
      arch(m,x,.141,4.015,1.841,3.126,marble,j?lapis:oak,.201,.172,6);
      for(const y of [5.046,7.933]){
        windowBay(m,x,y,4.013,1.161,1.988,pearl,lapis);
        for(const s of both)face(m,x+s*.871,y,4.077,.442,2.093,teal,M.wood);
      }
      for(let i=-2;i<=2;i++){
        const a=x+i*.484-.242,b=a+.484,c=i%2===0?red:pearl;
        m.quad([a,2.582,5.467],[b,2.582,5.467],[b,3.568,4.003],[a,3.568,4.003],c,M.fabric);
        face(m,(a+b)*.5,2.44,5.466,.484,.293,c,M.fabric);
      }
    }
    m.box(0,3.789,4.564,7.382,.239,1.133,marble,ashlar);
    parapet(m.at(0,3.911,4.933),7.321,13);
    flag(m.at(0,12.111,0),3.369,2.381,[ruby,pearl]);
  }

  function palmBank(m,q,i,world){
    const sand=i===1;
    const h=[2.783,1.086,3.517,2.213,2.427][i];
    const b=bank(m,q,world,[14.63,14.742,14.141,11.929,14.752][i],
      [12.49,12.96,12.143,14.261,12.966][i],h,sand?0xefcc86:0xba8761,sand?0xffdc92:0x739334,sand);
    if(i===0){
      fountain(b.at(-.368,0,1.146),q);
      for(const s of both){
        seat(b.at(s*5.648,0,1.689,-s*1.223));
        blooms(b.at(s*4.297,0,4.832),q,1.579,ruby,19);
        outcrop(b,q,s*8.371,6.726,2.829,s>0?1.494:2.678,0xc19d89);
      }
    }else if(i===1){
      bathhouse(b.at(.406,0,-1.866,.108));
      parasol(b.at(.387,0,3.426),3.249,2.659,lapis,pearl);
      adult(b.at(-4.312,0,3.43,1.148),1.769,teal,iron,-1);
      outcrop(b,q,8.863,-2.582,3.287,1.417,0xbc8261);
    }else if(i===2){
      belvedere(b.at(0,0,-.851,.278));
      for(const s of both)blooms(b.at(s*4.291,0,3.626),q,1.991,0xe63970,24);
      b.box(0,.046,6.586,3.526,.131,4.913,marble,ashlar);
      steps(b.at(0,0,8.935),3.327,3.249,5.072,0xd3be9e);
    }else if(i===3){
      beacon(b.at(-1.296,0,-1.77),world);
      for(const s of both)outcrop(b,q,6.787*s,7.672,2.84,s>0?1.573:3.214,0xa67156);
      const dinghy=world.move(m.at(3.887,0,12.796,-1.526),t=>[.07*sin(t),0,.211*cos(.87*t),.046*sin(.673*t)],
        {length:4.331,beam:1.961,draft:.349});
      dinghy.turn([[-.617,.429,red,0,0,2.591],[.551,.927,pearl,0,0,2.231],
        [.694,.98,teal,0,0,2.214],[.664,.808,oak,0,0,2.331],[.051,.659,oak,0,0,2.393]],12,M.wood);
      for(const z of [-.856,.614])dinghy.box(0,.547,z,1.491,.131,.391,marble,M.wood);
    }else{
      villa(b.at(0,0,-1.66,.08));
      for(const s of both)blooms(b.at(s*3.566,0,4.644),q,1.547,ruby,27);
      b.box(0,.087,5.959,3.278,.206,7.471,marble,ashlar);
      steps(b.at(0,0,9.511),3.184,2.215,4.189,0xdebc97);
      for(const s of both)parapet(b.at(s*4.343,0,7.448,s*.192),5.369,8);
    }
    const trees=[
      [[-6.18,-3.38,11.106],[6.567,-1.129,9.664]],
      [[-6.591,.229,9.742],[6.773,2.036,7.418],[5.894,-3.929,10.772]],
      [[-6.103,1.768,8.274],[6.198,.221,12.117]],
      [[-5.478,2.278,6.794],[4.991,-.228,9.783],[2.823,5.389,6.328]],
      [[-7.499,3.984,8.42],[7.351,2.617,10.467]]
    ];
    for(const [j,[x,z,height]] of trees[i].entries())palm(b.at(x,0,z,q(0,TAU)),q,height,j===0);
  }

  atlas.add("crown",{main:palace,shore:palmBank,emblem:trident,barrier:coronet,view:{distance:72}});
})();
