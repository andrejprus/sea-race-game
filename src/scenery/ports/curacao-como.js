(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb}}=k;
  const {atlas,both,face,ledge,arch,hip,tile,ashlar,stucco,rubble,turf,crown,sprays,
    adult,relief,seat,stairs,reeds}=k.shore;
  const {PI,sin,cos}=Math;
  const white=0xfffaeb,cream=0xffedcd,sand=0xdfbd95,brass=0xf5b542,iron=0x203445;
  const oak=0x895034,rust=0xb94f2f,verdigris=0x287a74,deep=0x15344a,cyan=0x39bbbe;

  function rosette(m,q,r){
    for(let i=0;i<13;i++){
      const a=i*2.4,f=m.at(0,0,0,a),u=i/13,h=r*(.44+u*.863),t=r*(1.027-.697*u);
      const c=tint(0x779141,q(.79,1.184)),b=[0,-.076,0],v=[0,h*.53,t*.485];
      const tip=[0,h,t];
      for(const s of both){
        const rib=[s*.121*r,h*.52,t*.57];
        f.tri(b,rib,v,tint(c,.704),50);
        f.tri(v,rib,tip,tint(c,s>0?1.175:.963),50);
      }
    }
  }

  // Section profiles can taper or bend in either plane. Keep the seams
  // on the back of a curved moulding, bird's neck or jet of water.
  function pipe(m,pts,c,mat,n=6){
    const rows=pts.map(([x,y,z,r,col=c],i)=>{
      const a=pts[i-1]??pts[i],b=pts[i+1]??pts[i];
      const u=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const v=Math.atan2(b[2]-a[2],Math.hypot(b[1]-a[1],b[0]-a[0]));
      return Array.from({length:n},(_,j)=>{
        const h=TAU*j/n,p=r*cos(h),q=r*sin(h);
        return [x-p*sin(u)+q*cos(u)*sin(v),y+p*cos(u)+q*sin(u)*sin(v),z-q*cos(v),col];
      });
    });
    m.skin(rows,mat);
  }

  // The salt pans have an asymmetric apron of sand, the lake a steeper
  // layered shelf. Each shoulder follows the shore at a different slope.
  function bank(m,q,world,w,d,h,lake=false,rocky=false){
    const phase=q(0,TAU),stone=lake?0x827c6f:rocky?0xaf7856:0xf2c57f;
    const wet=mix(stone,0x263346,.53),top=lake?0x7d983e:rocky?0xb89556:0xf9dfac;
    const cols=Array.from({length:32},(_,i)=>{
      const t=TAU*(i+q(-.17,.17))/32,x=cos(t),z=sin(t);
      const dip=.061*sin(3*t+phase)+.039*sin(8*t)+q(-.021,.014);
      return [x*w,z*d,dip,q(.79,1.12),.108*cos(4*t+phase)+q(-.048,.053)];
    });
    const row=(s,y,c,b=1)=>cols.map(([x,z,dip,v,f])=>{
      const r=s+b*dip;
      return [r*x,y+h*b*f,r*z,tint(c,v)];
    });
    const surf=row(.897,.03,wet),lip=row(.787,h*.837,mix(stone,top,.64),.467),rim=row(.731,h,top,.117);
    for(const v of rim)v[1]=h;
    const cliff=rocky||lake;
    m.skin([row(.912,-3.76,wet,.52),surf,row(.889,h*.22,stone),
      row(.842,h*.4,tint(stone,.87)),row(cliff?.857:.821,h*.54,stone),
      row(.823,h*.64,tint(stone,1.07)),lip],cliff?rubble:M.sand,!cliff);
    m.skin([lip,rim],lake?turf:M.sand);
    m.cap(rim,[0,h,0,top],lake?turf:M.sand);
    world.shoreline(m,surf,Math.max(8,d),1);
    for(let i=0;i<32;i+=cliff?3:6){
      const [x,,z]=surf[i],a=m.at(.92*x,0,.92*z,Math.atan2(x,z));
      const b=q(.65,1.46),l=h*q(.39,.94),c=tint(stone,q(.8,1.08));
      a.turn([[-1.85,b,wet],[l*.37,b*1.07,c,0,0,.68],
        [l,b*.73,tint(c,1.13),.18,-.34,.62]],5,M.rock,false);
    }
    const bankSeed=k.stream(Math.round(h*77971));
    // Exposed seams break out of the cliff in a few groups. Their
    // roots run down through the water, leaving a fringe of dark moss.
    for(let j=0;j<(cliff?8:4);j++){
      const t=phase+j*2.399,r=bankSeed(.776,.904),x=cos(t)*w,z=sin(t)*d;
      const f=m.at(x*r,0,z*r,Math.atan2(x,z)+bankSeed(-.472,.318));
      const b=bankSeed(.953,1.674),y=h*bankSeed(.35,1.137),rock=tint(stone,bankSeed(.61,1.121));
      f.turn([[-1.42,b,wet,0,0,.68],[.14*y,b*1.07,wet,0,0,.652],
        [y*.776,.812*b,rock,.331,-.12,.748],[y,.615*b,tint(rock,1.21),.296,-.33,.64]],5,M.rock,false);
      if(!lake)rosette(m.at(.679*x,h-.129,.679*z),bankSeed,bankSeed(.576,1.367));
      else if(j%2)crown(m,bankSeed,.681*x,h+.227,.681*z,.959,.713,0x446132,5);
    }
    return m.at(0,h,0);
  }

  // Carved coping and an inset high-water stain. The two settings have
  // different surveyed outlines, including the cutbacks at the front.
  function quay(m,q,world,plan,h,wall,floor){
    const row=(s,y,c)=>plan.map(([x,z])=>[x*s,y,z*s,c]);
    const foot=row(1,.03,tint(wall,.45)),coping=row(1,h,floor);
    m.skin([row(.993,-3.8,tint(wall,.52)),foot,row(1,h*.35,tint(wall,.64)),
      row(.99,h*.43,wall),row(.99,h-.31,wall),row(1.004,h-.22,sand),coping],ashlar,false);
    m.cap(coping,[0,h,0,floor],ashlar);
    for(let i=0;i<plan.length;i++){
      const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length],l=Math.hypot(x-u,z-v);
      const n=Math.ceil(l/2.3),p=m.at(x,0,z,Math.atan2(z-v,u-x));
      for(let j=0;j<n;j++){
        const a=p.at((j+.5)*l/n,0,0);
        world.circle(a.at(0,0,-1.28),1.69);
        a.box(0,h-.081,0,l/n-.033,.217,.43,tint(floor,q(.88,1.07)),ashlar);
      }
    }
    return m.at(0,h,0);
  }

  function lamp(m,h){
    const f=m.at(0,h,0);
    m.turn([[-.05,.21,iron],[.45,.19,iron],[.55,.09,brass],[h-.31,.057,iron],
      [h-.19,.236,iron]],7,M.metal);
    f.turn([[-.19,.17,0xffbc53],[.27,.259,0xffe6a1]],6,M.light);
    f.turn([[.27,.347,iron],[.36,.32,iron],[.59,.062,brass]],6,M.metal);
    for(const s of both)f.rod([s*.18,-.19,0],[s*.27,.29,0],.029,.028,iron,M.metal,4);
  }

  // Windows set in coloured reveals. The hinged louvres vary at each
  // opening, leaving enough room between bays for the shutters to fold.
  function sash(m,q,x,y,z,w,h,paint,trim,open=true){
    const g=m.at(x,y,z),pane=q()<.32?0x427782:0x173d52;
    ledge(g,0,0,0,w+.28,h+.24,.105,trim,stucco);
    face(g,0,0,.117,w,h,pane,51);
    face(g,0,.18*h,.14,w,.083,cream);
    face(g,0,-.191*h,.14,w,.05,cream);
    face(g,0,0,.147,.068,h,white);
    ledge(g,0,-h/2-.117,0,w+.48,.154,.265,trim);
    if(!open)return;
    for(const s of both){
      const f=g.at((w/2+.088)*s,0,.172,s*q(-.56,.087));
      const u=s*.169*w;
      ledge(f,u,0,0,w*.338,h+.024,.07,paint,M.wood);
      for(let j=-2;j<=2;j++)face(f,u,j*h*.171,.082,w*.261,.069,tint(paint,.62),M.wood);
    }
  }

  function striped(m,w,d,c,bays){
    for(let i=0;i<bays;i++){
      const x=w*(i/bays-.5),u=x+w/bays,f=i%2?white:c;
      m.quad([x,-d*.37,d],[u,-d*.37,d],[u,0,0],[x,0,0],f,M.fabric);
      m.quad([x,-d*.37-.223,d],[u,-d*.37-.223,d],[u,-d*.37,d],[x,-d*.37,d],f,M.fabric);
      m.tri([x,-d*.37-.221,d],[(x+u)/2,-d*.37-.32,d+.035],[u,-d*.37-.221,d],f,M.fabric);
    }
    for(const s of both)m.rod([w*.46*s,-1.04,0],[w*.46*s,-d*.37,d],.037,.037,iron,M.metal,4);
  }

  function parasol(m,c,r){
    m.rod([0,0,0],[0,3.33,0],.069,.046,oak,M.wood,6,true);
    const p=(j,f,y)=>[cos(j*TAU/12)*r*f,y,sin(j*TAU/12)*r*f];
    for(let j=0;j<12;j++){
      const col=j%3?c:white;
      m.tri(p(j,.41,3.07),[0,3.26,0],p(j+1,.41,3.07),col,M.fabric);
      m.quad(p(j,1,2.51),p(j,.41,3.07),p(j+1,.41,3.07),p(j+1,1,2.51),col,M.fabric);
      m.tri(p(j,1,2.51),p(j+1,1,2.51),p(j+.5,.967,2.306),col,M.fabric);
    }
    m.turn([[.791,.81,oak],[.877,.827,cream]],9,M.wood);
    for(const s of both){
      const a=m.at(1.003*s,0,0,-s*PI/2);
      a.box(0,.465,0,.46,.085,.53,oak,M.wood);
      a.box(0,.704,-.241,.45,.55,.084,c,M.paint);
      for(const x of [-.173,.173])a.box(x,.217,0,.064,.47,.45,iron,M.metal);
    }
  }

  // House fronts on the Handelskade. Tile ridges run perpendicular to
  // the quay behind the raised stair, bell and scroll-shaped parapets.
  function gable(m,w,h,c,kind,near){
    const a=w/2,profile=kind===0?
      [[0,1],[.215,1],[.215,.758],[.44,.758],[.44,.55],[.664,.55],[.664,.352],[.852,.352],[.852,.191],[1,.191]]:
      kind===1?[[0,1],[.19,1],[.213,.838],[.26,.734],[.37,.621],[.48,.599],[.56,.55],
        [.619,.425],[.72,.389],[.759,.39],[.759,.46],[.82,.423],[.912,.311],[.972,.177],[1,.024]]:
      [[0,1],[.121,1],[.159,.785],[.23,.643],[.39,.517],[.55,.478],[.655,.36],[.777,.359],
        [.777,.43],[.884,.373],[.97,.227],[1,.03]];
    const row=([v,u])=>[[a*u,h*v,-.24,c],[a*u,h*v,.22,c],[-a*u,h*v,.22,c],[-a*u,h*v,-.24,c]];
    for(let i=1;i<profile.length;i++){
      const a=row(profile[i-1]),b=row(profile[i]);
      // On a horizontal step only the two exposed returns have area.
      for(let j=0;j<4;j++){
        if(j%2&&a[0][1]===b[0][1])continue;
        const next=(j+1)%4;
        m.quad(a[j],b[j],b[next],a[next],c,stucco);
      }
    }
    for(const s of both){
      const edges=profile.map(([v,u])=>[s*(u*a-.089),v*h,.241,near?.164:.108]);
      if(kind===0){
        for(let i=0;i<edges.length-1;i++){
          const [x,y]=edges[i],[u,v]=edges[i+1];
          if(y===v)m.box((u+x)/2,y,.04,Math.abs(x-u)+.388,.217,.706,white,stucco);
          else ledge(m,x,(v+y)/2,.217,.229,v-y,.11,cream);
        }
      }else{
        pipe(m,edges,white,stucco,near?8:5);
        if(near){
          // Scrolled limewash on the shoulders of the corner store.
          for(const [x,y,r] of [[.766,.142,.163],[.451,.544,.141]]){
            const curl=Array.from({length:15},(_,j)=>{
              const t=j/14,b=t*PI*2.35,v=r*a*(1-.83*t);
              return [s*(x*a+v*cos(b)),y*h+v*sin(b),.277,.112-.055*t];
            });
            pipe(m,curl,white,stucco,5);
          }
        }
      }
      if(near)orb(m,s*(a-.18),h*.189+.18,.034,.206,.246,cream,M.paint,1,6);
    }
    if(!kind)m.box(0,h,.01,w*.191+.293,.237,.716,white);
    else m.box(0,h-.02,0,.49,.241,.614,white);
    const y=h*.403;
    m.rod([0,y,.19],[0,y,.367],.782,.756,cream,stucco,16,true);
    m.rod([0,y,.365],[0,y,.389],.602,.61,deep,51,16,true);
    face(m,0,y,.405,.086,1.174,white);
    face(m,0,y,.41,1.193,.081,white);
    if(near&&kind===1)relief(m.at(0,.56,.236),"1708",.546,white);
    else if(near)ledge(m,0,.544,.218,2.02,.148,.22,cream);
  }

  function townhouse(m,q,w,d,h,rise,c,shutter,kind,corner,veranda){
    const warm=mix(c,cream,.66),step=(h-4.1)/(h>14?3:2),levels=h>14?3:2;
    m.box(0,h/2-.03,-d/2,w,h+.06,d,c,stucco);
    m.box(0,.358,-d/2,w+.067,.726,d+.137,warm,ashlar);
    m.box(0,h-.222,-d/2,w+.102,.274,d+.23,warm);
    const ridge=h+rise*.823;
    for(const s of both){
      const edge=s*w*.49;
      m.quad([edge,h-.03,-d],[edge,h-.03,0],[0,ridge,0],[0,ridge,-d],rust,tile);
      for(let j=0;j<5;j++){
        const t=(j+.21)/5;
        m.rod([edge*t,ridge-(ridge-h)*t,-d],[edge*t,ridge-(ridge-h)*t,0],.061,.061,
          j%2?0xa33f29:0xda6e3b,tile,4);
      }
    }
    m.rod([0,ridge,-d],[0,ridge,0],.175,.175,0xe2753e,tile,7);
    for(const back of [false,true]){
      const f=back?m.at(0,0,-d,PI):m;
      gable(f.at(0,h-.076,0),w,rise,c,kind,!back);
      const n=kind===1?4:3,bay=(w-.46)/n;
      for(const y of [4.1,h-.07])ledge(f,0,y,0,w+.084,.221,.36,white);
      for(const s of both)ledge(f,s*(w/2-.144),h/2,0,.291,h,.168,white);
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*bay;
        arch(f,x,.139,.086,bay*.696,3.37,cream,deep,.188,.132,8);
        const doors=j===(n>>1);
        for(const s of both)face(f,x+s*bay*.142,1.234,.137,bay*.25,1.994,doors?oak:0x376170,doors?M.wood:51);
        face(f,x,2.369,.155,bay*.667,.08,white);
        if(!back&&doors)ledge(f,x+.089,1.18,.167,.09,.26,.081,brass);
        for(let i=0;i<levels;i++){
          const y=4.1+(i+.509)*step;
          sash(f,q,x,y,.016,bay*.445,step*.57,shutter,white,!back);
          if(!j&&i>0)ledge(f,0,y-step*.504,.014,w,.151,.167,warm);
        }
      }
    }
    if(corner){
      const f=m.at(corner*w/2,0,-d/2,corner*PI/2);
      for(let j=0;j<4;j++){
        const x=(j-1.5)*d*.232;
        arch(f,x,.18,.091,1.64,3.326,white,deep,.174,.179,7);
        for(let i=0;i<levels;i++)sash(f,q,x,4.1+(i+.518)*step,.025,1.17,step*.585,shutter,white);
      }
      ledge(f,0,4.1,0,d,.232,.262,cream);
      striped(f.at(0,3.682,.18),d-.61,1.031,shutter,17);
      for(let j=-1;j<=1;j++){
        const a=f.at(j*.231*d,4.212,.194);
        a.box(0,.026,.354,1.672,.151,.798,white);
        a.box(0,1.074,.744,1.662,.074,.114,shutter);
        for(let l=-3;l<=3;l++)a.box(.251*l,.533,.741,.062,1.038,.067,white);
      }
    }
    if(veranda){
      m.box(0,4.075,.828,w-.18,.27,1.764,cream);
      for(let j=0;j<4;j++){
        const x=(j-1.5)*(w-.676)/3;
        m.rod([x,.015,1.44],[x,4.087,1.44],.133,.097,white,stucco,7);
        for(const s of both)m.rod([x,3.21,1.44],[x+s*.74,4.016,1.44],.06,.08,cream,M.wood,5);
      }
      m.box(0,5.226,1.57,w-.277,.107,.136,shutter,M.wood);
      for(let j=0;j<19;j++)m.box((j-9)*(w-.421)/18,4.676,1.57,.084,1.02,.081,white);
      for(const s of both)m.box(s*(w/2-.208),5.226,.88,.097,.117,1.41,shutter,M.wood);
      striped(m.at(0,7.3,0),w-.193,1.85,shutter,13);
    }else striped(m.at(0,3.72,.121),w-.38,1.46,shutter,11);
  }

  // Same faired timber hull in two working boats. A shallow Caribbean
  // fruit lighter carries a sunshade, the lake launch a glazed cabin.
  function launch(m,c,market=false,badge=false){
    const stations=[[-4.18,.91,.61],[-3.63,1.24,.65],[-1.75,1.46,.63],[.87,1.43,.67],
      [2.28,1.135,.816],[3.77,.441,1.1],[4.32,.031,1.25]];
    const panels=stations.map(([z,x,y])=>[[0,-.52,z,deep],[-x*.8,-.165,z,deep],
      [-x,.102,z,cream],[-x,y-.163,z,c],[-x,y,z,c],[x,y,z,c],[x,y-.163,z,c],
      [x,.102,z,cream],[x*.8,-.165,z,deep]]);
    m.skin(panels,market?M.paint:M.wood,false);
    for(const i of [0,6])m.cap(panels[i],[0,.265,stations[i][0],c],M.wood,i===0);
    for(const s of both){
      const rub=stations.map(([z,x,y])=>[x*s,y,z,.078]);
      pipe(m,rub,cream,M.paint,5);
      pipe(m,rub.map(([x,y,z])=>[x,y-.157,z,.063]),market?brass:0xe5ac65,M.metal,4);
    }
    if(market){
      for(const x of both)for(const z of [-3.1,1.25])
        m.rod([x,.43,z],[x,2.64,z],.05,.044,oak,M.wood,5);
      for(const s of both){
        const f=m.at(s*1.56,2.71,-.925,s*PI/2);
        for(let j=0;j<11;j++){
          const x=(j-5.5)*.454;
          const col=j%2?0xe45124:white;
          f.quad([x,-.21,0],[x+.454,-.21,0],[x+.454,.305,-1.56],[x,.305,-1.56],col,M.fabric);
          face(f,x+.227,-.304,0,.454,.206,col,M.fabric);
        }
      }
      for(let i=0;i<3;i++){
        const box=m.at(-.584,.68,-2.36+1.29*i);
        box.box(0,.207,0,.94,.442,1.18,oak,M.wood);
        for(const s of both)box.box(.492*s,.296,0,.052,.14,1.19,0xe4b073,M.wood);
        for(let j=0;j<6;j++)orb(box,(j%2-.5)*.39,.48,.344*((j>>1)-1),.192,.174,
          [0xf99928,0xffd534,0x88af2e][i],M.leaf,.91,4);
      }
      adult(m.at(.443,.66,-1.98,-1.7),1.642,0x2493b8);
      m.box(0,1.08,1.84,1.64,.77,.838,white,M.paint);
      m.box(0,1.498,1.84,1.792,.104,.96,c);
    }else{
      const h=badge?1.52:1;
      m.box(0,.889,0,2.38,.568,4.88,cream,M.paint);
      m.box(0,1.097,0,2.46,.166,4.96,c,M.wood);
      const roof=1.1+1.29*h;
      for(const s of both){
        const side=m.at(1.072*s,1.14,0,s*PI/2);
        const point=(u,t)=>[u*(2.376-.375*t),t*(roof-1.15),-.077*t];
        for(let j=-2;j<=2;j++){
          const a=point(j*.5,0),b=point(j*.5,1);
          side.rod(a,b,.052,.064,cream,M.metal,5);
          if(j<2)side.quad(a,point((j+1)*.5,0),point((j+1)*.5,1),b,0x387389,51);
        }
        m.quad([-1.07,1.14,s*2.376],[1.07,1.14,s*2.376],[1,roof,s*2],[-1,roof,s*2],deep,51);
        m.rod([0,1.14,s*2.376],[0,roof,s*2],.058,.061,white,M.metal,5);
      }
      m.box(0,roof+.07,0,2.43,.177,4.41,cream);
      m.box(0,roof+.192,0,2.13,.098,4.18,c,M.wood);
      m.rod([0,roof,-1.61],[0,roof+1.64,-1.61],.045,.037,brass,M.metal,5);
      m.tri([0,roof+1.56,-1.61],[0,roof+.73,-1.61],[.123,roof+.93,-3.51],0xe22827,M.flag);
      for(const s of both)orb(m,s*.918,roof+.291,1.54,.171,.143,s===1?0x29b385:0xe12427,M.light,1,5);
    }
  }

  function marketBoat(m,world){
    const f=world.move(m,t=>[.102*cos(.59*t),.013,.217*sin(t*.496),.049*sin(t*.46)],
      {beam:2.87,length:8.39,draft:.47});
    launch(f,0x188ea5,true);
  }

  function punda(m,q,world){
    // Break the line of the channel so light catches the limewash and
    // the corner gallery stays visible beside the row of gables.
    m=m.at(0,0,0,-.565);
    const p=quay(m,q,world,[[19,-7.42],[19,4.83],[16.65,8.51],[13.17,10.03],[-14,10.03],
      [-18,7.29],[-19.32,2.88],[-19.32,-7.38],[-15,-13.1],[-9,-15],[11,-15],[16,-12]],
      1.77,0x88786b,0xe6c6a5);
    const fronts=[
      [-14.14,2.03,6.51,10.94,12.5,5.18,0xed7041,0x205d79,0,-1,true],
      [-7.722,2.75,6.21,12.4,15.1,5.67,0x24bdb9,0x174d54,2,0,false],
      [-1.247,1.86,6.62,13.7,11.67,5.94,0xec6989,0x773352,0,0,true],
      [5.084,2.24,5.93,11.3,14.58,5.614,0x4caad8,0x104172,0,0,false],
      [12.73,2.94,9.21,11.75,13.5,7.54,0xffb71d,0x107363,1,1,false],
    ];
    for(const [x,z,...spec] of fronts)townhouse(p.at(x,0,z),q,...spec);
    for(const [x,c] of [[-13,0x42c7ce],[-9.11,cream],[-2.92,0xffb92f],[1.07,cream],[11.765,0xe95a37]])
      parasol(p.at(x,0,6.875,q(-.43,.43)),c,1.823);
    for(const x of [-14.6,-5.56,5.91,13.79])lamp(p.at(x,0,8.997),4.37);
    for(let i=-3;i<=3;i++){
      const u=p.at(i*4.242,0,9.623);
      u.turn([[0,.224,iron],[.362,.191,iron],[.399,.287,iron],[.482,.29,brass]],7,M.metal);
      u.box(0,-.785,.446,.317,1.561,.251,oak,M.wood);
      if(i%2)u.box(0,-.601,.576,.335,.164,.081,white);
    }
    p.ladder(-4.992,10.26,-2.31,.035,0x323d49);
    for(const [x,z,yaw,col] of [[-6.264,7,-.4,0xe7453b],[7.2,5,.88,cyan],
      [7.616,6.19,-2.47,white],[15.18,6.083,-1.67,0x9477aa],[-10.51,4.28,.813,0x5e5634]])
      adult(p.at(x,0,z,yaw),q(1.49,1.89),col,iron,1);
    // Folding shop signs hang on iron pintles beneath the galleries.
    for(const [x,z,c] of [[-8.51,3.21,0x123856],[5.41,2.61,0xaf352e]]){
      const f=p.at(x,4.847,z);
      f.box(0,.381,.489,.097,.108,1.88,iron,M.metal);
      const a=world.move(f.at(0,.326,.823,PI/2),t=>[0,0,0,0,.145*sin(t*1.94+x)]);
      for(const s of both)a.rod([s*.398,0,0],[s*.398,-.357,0],.033,.034,iron,M.metal,4);
      a.box(0,-.745,0,1.23,.879,.145,brass,M.metal);
      a.box(0,-.745,0,1.137,.771,.167,c,M.paint);
      a.rod([0,-.745,-.094],[0,-.745,.106],.269,.269,cream,M.paint,8,true);
    }
    // A second lane runs along the back of the warehouses.
    const rear=p.at(0,0,0,PI);
    for(const s of both){
      lamp(rear.at(s*10.99,0,14.18),3.327);
      seat(rear.at(s*7.68,0,11.26));
      parasol(rear.at(s*4.706,0,12.784,.23*s),s>0?0xec8228:cyan,1.47);
      adult(rear.at(s*8.46,0,13.346,s*1.62),1.69,s>0?0xd81c57:0xffcb29,deep,1);
      for(const u of [2.148,12.796]){
        const planter=rear.at(u*s,0,u>3?11.607:13.896);
        planter.turn([[0,.471,0x9c5030],[.796,.681,0xc96b47],[.872,.745,cream]],8,stucco);
        rosette(planter.at(0,.796,0),q,1.021);
      }
    }
    rear.box(1.237,4.782,12.184,5.417,1.198,.271,deep,M.paint);
    relief(rear.at(1.237,4.446,12.35),"PUNDA",.72,cream);
    marketBoat(m.at(-6.729,0,13.471,PI/2-.085),world);
  }

  // One leg supports the bird. The other folds at the ankle. A curved
  // black-tipped bill and overlapping coverts carry through to the gate.
  function flamingo(m,s,pose=0,world){
    const c=0xff776c,pink=0xffa493,red=0xe03c50;
    const badge=s>2,n=badge?9:5;
    const f=m.at(0,s*.939,0);
    const stroke=(pts,tone)=>pipe(m,pts.map(a=>a.map(v=>s*v)),tone,M.matte,4);
    stroke([[.042,-.13,-.062,.026],[.036,.466,-.045,.027],[-.031,.578,-.046,.029],
      [.056,.837,-.045,.041]],red);
    stroke(pose===1?[[-.149,-.13,.041,.025],[-.041,.477,.042,.027],[-.061,.898,.041,.041]]:
      [[.282,.279,.046,.026],[-.292,.388,.058,.027],[-.057,.828,.046,.041]],red);
    orb(f,0,0,0,.446*s,.221*s,pink,M.matte,.47,n);
    for(const dir of both){
      const g=f.at(.046*s,.025*s,dir*.137*s);
      g.turn([[-.141*s,.131*s,red,0,0,.5],[-.066*s,.36*s,red,.078*s,0,.233],
        [.057*s,.397*s,c,.034*s,0,.235],[.158*s,.196*s,pink,0,0,.41]],n,M.matte);
      for(let j=0;j<(badge?4:2);j++){
        const a=g.at((.041+.071*j)*s,(.052-.042*j)*s,dir*.088*s);
        a.rod([0,0,0],[(.387-.056*j)*s,-.156*s,-dir*.089*s],.056*s,.016*s,
          j>1?red:0xffba9c,M.matte,4);
      }
    }
    const root=f.at(-.288*s,.039*s,0);
    const neck=world?world.move(root,t=>[0,0,0,.246*sin(t*1.03),0,.085*cos(t*1.42)]):root;
    const bend=pose===1?[[-.124,.037,.089],[-.283,-.059,.061],[-.414,-.248,.053],
      [-.412,-.44,.05],[-.326,-.586,.046],[-.278,-.679,.052],[-.281,-.772,.078]]:
      [[-.15,.077,.089],[-.237,.209,.061],[-.22,.373,.052],[-.102,.559,.046],
        [-.078,.696,.049],[-.151,.798,.061],[-.286,.823,.077]];
    pipe(neck,[[0,0,.132],...bend].map(([x,y,r])=>[x*s,y*s,0,r*s]),c,M.matte,n);
    const [x,y]=bend.at(-1),head=neck.at(x*s,y*s,0);
    orb(head,0,0,0,.125*s,.11*s,pink,M.matte,.83,n);
    for(const d of both)head.rod([-.041*s,.012*s,0],[-.041*s,.012*s,d*.112*s],
      .02*s,.024*s,deep,M.matte,5,true);
    pipe(head,[[-.061*s,-.013*s,0,.069*s,white],[-.174*s,-.034*s,0,.063*s,white],
      [-.204*s,-.076*s,0,.061*s,iron],[-.216*s,-.146*s,0,.045*s,iron],
      [-.207*s,-.21*s,0,.012*s,iron]],deep,M.matte,n);
  }

  // Trade-winds pull the crown beyond the fork. The exposed older
  // branches double back underneath the green downwind fringe.
  function divi(m,q,h){
    const d=h*.085;
    m.turn([[-.55,d*.61,oak],[.23*h,d*.46,0x684534,.067*h],
      [.404*h,d*.382,oak,.151*h,.31],[.59*h,d*.32,0x594534,.348*h,.093],
      [.687*h,d*.19,oak,.547*h]],8,M.wood);
    for(let i=0;i<8;i++){
      const u=i/7,x=h*(.042+u*.823),z=h*q(.115,.286)*(i%2?-1:1);
      const y=h*(.88-.23*u*u+q(-.08,.042)),r=h*q(.189,.253),leaf=tint(0x719433,q(.75,1.22));
      const fork=[.148*h,.402*h,.29],p=[x*.787,(.585-.102*u)*h,z*.49];
      m.rod(fork,p,d*.264,.119,oak,M.wood,5);
      m.rod(p,[x,y,z],.142,.049,0x634827,M.wood,5);
      crown(m,q,x,y,z,r,.61*r,leaf,6);
      sprays(m,x,y,z,r,.61*r,leaf,7);
    }
  }

  function cactus(m,h){
    const green=0x508245,a=h*.071;
    m.turn([[-.23,a,green],[h*.813,a*.87,green],[h*.974,a*.71,0x7d9c48],
      [h,.034,0x96a549]],7,50,false);
    for(const s of both){
      const y=h*(.41+s*.131),x=s*.216*h;
      pipe(m,[[0,y,0,.79*a],[x*.87,y+.06*h,0,.74*a],[x,y+.14*h,0,.74*a],
        [x,y+.312*h,0,.623*a],[x,y+.34*h,0,.038]],green,50);
      orb(m,x,y+.336*h,0,.041*h,.05*h,0xcf3a32,M.leaf,1,4);
    }
  }

  function lookout(p){
    for(const x of both)for(const z of both){
      p.rod([x*2.39,-.14,z*1.91],[x*1.876,6.21,z*1.534],.161,.123,oak,M.wood,6);
      p.rod([x*2.29,.49,z*1.84],[-x*1.89,6,z*1.556],.089,.096,oak,M.wood,5);
      p.rod([x*1.852,6,z*1.55],[x*1.852,9.21,z*1.55],.129,.105,white,M.wood,5);
    }
    p.box(0,6,0,4.76,.347,3.98,oak,M.wood);
    for(const z of both){
      p.box(0,7.29,z*1.834,4.39,.109,.138,cream);
      for(let j=-5;j<=5;j++)p.box(j*.419,6.72,z*1.834,.077,1.08,.08,white);
    }
    p.box(0,9.16,0,5.494,.178,4.51,cream);
    hip(p,0,9.25,0,5.6,4.64,1.908,2.1,rust);
    p.at(0,0,0,PI/2).ladder(0,2.44,.093,6.214,0x79502e);
    adult(p.at(-.682,6.179,.742,.38),1.69,0xfcb432);
  }

  function pontoons(m,q,world){
    const p=bank(m.at(0,0,-3.35),q,world,12.42,8.18,1.839,false,true);
    divi(p.at(-4.42,0,-.71,-.26),q,7.2);
    const deck=world.move(m.at(0,0,6.264),t=>[.042*sin(t*.71),0,.093*cos(.633*t),.013*sin(t*.492)],
      {beam:20,length:5.09,draft:.573});
    for(let i=-2;i<=2;i++){
      const f=deck.at(4.46*i,0,0);
      f.turn([[-.78,.612,deep,0,0,3.32],[.144,1.043,0x20323a,0,0,3.064],
        [.739,1.038,0xc0ad89,0,0,3.07],[.987,.887,deep,0,0,3.04]],10,M.metal);
      f.box(0,1.135,0,4.452,.39,4.424,oak,M.wood);
      for(const s of both){
        f.box(0,2.46,2.093*s,4.46,.098,.165,white);
        f.box(0,1.84,2.093*s,4.46,.091,.109,white);
        for(let j=-3;j<=3;j++)f.box(j*.627,1.877,2.093*s,.064,1.176,.062,white);
      }
      if(i%2===0){
        const arc=Array.from({length:15},(_,j)=>{
          const a=j*PI/14;
          return [0,2.42+4.413*sin(a),2.093*cos(a),.089,j%2?0x2053ae:0x508cbf];
        });
        pipe(f,arc,white,M.metal,6);
        for(let j=1;j<14;j+=2)orb(f,0,arc[j][1],arc[j][2],.126,.15,0xffd981,M.light,1,4);
      }
      if(i!==0)adult(f.at(q(-1.36,1.36),1.33,q(-.976,.896),i>0?1.58:-1.6),1.67,i%2?cyan:rust,iron,1);
    }
    p.box(0,-.26,3.239,3.673,.57,2.01,oak,M.wood);
  }

  function curacaoShore(m,q,i,world){
    if(i===2)return pontoons(m,q,world);
    if(i===1){
      const p=bank(m,q,world,14.18,11.44,4.231,false,true);
      divi(p.at(-6.51,0,-.349,.182),q,10.64);
      divi(p.at(2.14,0,1.289,-.216),q,7.97);
      for(const [x,z,h] of [[-8.34,2,3.34],[-3.13,5.1,4.62],[6,-3.09,3.92],[4.3,4.35,2.93]])
        cactus(p.at(x,0,z,q(-1.21,.32)),h);
      return;
    }
    if(i===4){
      const p=bank(m.at(0,0,-2.16),q,world,13.63,9.77,1.2);
      divi(p.at(-7.09,0,-1.11,.63),q,7.18);
      for(const x of [-3.45,1.21,6.246])parasol(p.at(x,0,2.49),x>4?cyan:0xf37437,2.021);
      const jet=p.at(1.837,0,5.402);
      for(let j=0;j<12;j++)jet.box(0,-.098,.298*j,2.833,.196,.291,j%2?oak:0xab6946,M.wood);
      for(const x of both)for(const z of [.817,3.269]){
        jet.rod([x*1.264,-2.14,z],[x*1.264,.421,z],.119,.114,oak,M.wood,7,true);
        jet.rod([x*1.264,.243,z],[x*1.264,.479,z],.12,.124,white,M.paint,7,true);
      }
      adult(jet.at(.28,0,2.279,-.617),1.579,0xe04a27);
      adult(p.at(-1.175,0,2.347,.814),1.68,0x28739c);
      marketBoat(m.at(.91,0,10.64,-PI/2-.138),world);
      return;
    }
    const p=bank(m.at(0,0,-2.615),q,world,14.127,9.649,i===0?.896:1.923);
    if(!i)lookout(p.at(-3.421,0,-1.073,.436));
    else{
      const f=p.at(2.66,0,-.675,-.134);
      f.box(0,2.031,0,10.71,4.153,5.75,0xf6be3d,stucco);
      hip(f,0,4.1,0,11.24,6.687,3.578,.039,rust);
      for(const x of [-4,-2,0,2,4]){
        if(!x)arch(f,0,.109,2.902,1.311,2.95,white,deep,.14,.192,6);
        else sash(f,q,x,2.142,2.895,.796,1.86,0x347455,white);
      }
      striped(f.at(0,3.623,2.95),10.761,1.526,0x27816a,21);
    }
    divi(p.at(i?-7.928:3.88,0,-1.08,-.13),q,i?6.114:7.84);
    for(const x of [-6.81,5.31])reeds(p.at(x,0,4.174),q,21,1.29);
    for(let j=0;j<(i?3:5);j++){
      const z=8.488+cos(j*3.71)*1.49,x=j*3.197-(i?3.671:6.714);
      flamingo(m.at(x,-.203,z,(j%2?PI:0)+q(-.67,.67)),q(1.184,1.521),j%3===0?1:0,j<2?world:null);
    }
  }

  function facades(m){
    for(const s of both){
      const f=m.at(s*1.912,0,0),c=s>0?0xf05751:0x0eafad,h=5.072+s*.447;
      f.box(0,h/2,0,3.732,h,3.54,c,stucco);
      f.box(0,2.321,0,3.734,.217,3.85,cream);
      const profile=s>0?[[0,1],[.657,1],[.659,.72],[1.314,.72],[1.315,.438],[2.116,.438]]:
        [[0,1],[.43,.97],[.75,.697],[1.43,.53],[1.83,.672],[2.19,.47],[2.36,.097]];
      f.skin(profile.map(([y,w])=>[[1.83*w,h+y,-1.762,c],[1.83*w,h+y,1.762,c],
        [-1.83*w,h+y,1.762,c],[-1.83*w,h+y,-1.762,c]]),stucco,false);
      f.box(0,h+profile.at(-1)[0],0,s>0?1.836:.497,.19,3.801,white);
      for(const a of [0,PI]){
        const v=f.at(0,0,0,a);
        for(const t of both){
          pipe(v,profile.map(([y,w])=>[t*w*1.796,h+y,1.785,.135]),white,M.paint,5);
          ledge(v,t*.815,3.621,1.773,1.11,1.66,.111,white);
          face(v,t*.815,3.621,1.908,.831,1.364,deep,51);
          face(v,t*.815,3.692,1.931,.816,.091,cream);
          ledge(v,t*1.697,h*.5,1.763,.197,h,.109,cream);
        }
        arch(v,0,.026,1.788,1.362,1.96,white,deep,.176,.173,6);
        v.rod([0,h+.297,1.751],[0,h+.297,1.946],.527,.509,cream,M.paint,10,true);
        v.rod([0,h+.297,1.942],[0,h+.297,1.966],.342,.342,deep,M.glass,10,true);
      }
    }
  }

  // Lake Como. Clusters of azaleas are denser on the outside of each
  // shrub. The citrus fruit hang below the tips, lit on the upper side.
  function azalea(m,q,w,h,n){
    const colors=[0xff6fa3,0xe23071,0xff9db6,0xc81c68,0xf14c88];
    for(let i=0;i<n;i++){
      const r=w/n*q(.66,.93),x=w*((i+.5)/n-.5),y=h*q(.46,.79),z=q(-.21,.23);
      const c=colors[i%colors.length];
      crown(m,q,x,y,z,r,y*1.04,0x366537,5);
      for(let j=0;j<8;j++){
        const a=j*2.399,v=q(.07,.99),b=r*Math.sqrt(1-v*v);
        const f=m.at(x+b*cos(a),y*(1+v*.913),z+b*sin(a),a);
        const t=Math.min(h,r)*q(.214,.409);
        const col=tint(c,q(.78,1.21));
        const flower=[[t,0,0,col],[0,0,t,col],[-t,0,0,col],[0,0,-t,col]];
        f.cap(flower,[0,.82*t,0,mix(white,col,.47)],M.leaf);
        f.cap(flower,[0,-.72*t,0,tint(col,.67)],M.leaf,true);
      }
    }
  }

  function lemon(m,q,x,y,z,r){
    const f=m.at(x,y,z),tip=[0,1.22*r,0,0xfff86a];
    const fruit=[[r,0,0,0xffe125],[0,0,r,0xffcb16],[-r,0,0,0xffed36],[0,0,-r,0xffd612]];
    f.cap(fruit,tip,M.leaf);
    f.cap(fruit,[0,-1.37*r,0,0xffae0d],M.leaf,true);
    const v=q(-.37,.37);
    m.tri([x,y+r,z],[x+v,y+2.01*r,z+.027],[x+v-.14,y+1.79*r,z-.113],0x819735,50);
  }

  function citrus(m,q,h){
    const b=[.067*h,h*.387,0];
    m.rod([0,-.071,0],b,h*.042,h*.029,oak,M.wood,7);
    for(let i=0;i<5;i++){
      const a=i*2.399,hill=i===0,u=hill?0:h*.219,x=u*cos(a),z=u*sin(a),r=h*q(.186,.277);
      const y=h*(hill?.848:q(.51,.705)),col=tint(0x648f29,q(.73,1.094));
      m.rod(b,[x,y,z],h*.024,h*.008,oak,M.wood,5);
      crown(m,q,x,y,z,r,r*.973,col,6);
      sprays(m,x,y,z,r,r*.973,col,7);
      for(let j=0;j<4;j++){
        const t=a+1.62*j;
        lemon(m,q,x+.97*r*cos(t),y+r*q(-.56,.31),z+.97*r*sin(t),h*.04);
      }
    }
  }

  function cypress(m,q,h){
    const leaf=tint(0x28583b,q(.75,1.18)),r=.118*h;
    m.rod([0,-.296,0],[0,h*.54,0],h*.018,h*.013,oak,M.wood,6);
    const sections=[[.144,.422],[.25,.871],[.421,1],[.553,.88],[.794,.564],[.926,.311],[1,.034]];
    const rings=sections.map(([y,w])=>Array.from({length:9},(_,i)=>{
      const a=i*TAU/9,u=q(.861,1.18)*w*r;
      return [cos(a)*u+.27*y*r,(y+q(-.019,.021))*h,sin(a)*u,tint(leaf,q(.79,1.26)*(.63+.73*y))];
    }));
    m.skin(rings,50);
    for(let j=0;j<4;j++){
      const [y,w]=sections[1+j];
      sprays(m,y*r*.26,y*h,0,w*r,.118*h,leaf,9);
    }
  }

  function column(m,h,r,n=10){
    m.box(0,.204,0,r*2.744,.427,r*2.744,cream,ashlar);
    m.turn([[.351,1.284*r,sand],[.486,r*1.262,cream],[.57,r,white],
      [h-.699,.816*r,cream],[h-.574,1.116*r,sand],[h-.386,1.269*r,white]],n,stucco);
    m.box(0,h-.196,0,r*2.951,.401,r*2.951,white,ashlar);
  }

  function rail(m,w,n){
    m.box(0,.124,0,w,.274,.427,sand,ashlar);
    m.box(0,1.135,0,w,.164,.441,white,stucco);
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5);
      if(!i||i===n){
        m.box(x,.657,0,.443,1.31,.443,cream);
        m.box(x,1.377,0,.624,.154,.624,white);
      }else m.at(x,0,0).turn([[.252,.132,cream],[.464,.161,white],
        [.853,.073,sand],[1.074,.136,cream]],5,stucco,false,false);
    }
  }

  // The villa is a composition: the stepped citrus gardens of Tremezzina
  // and a central oculus with the classical portico of the Tempio Voltiano.
  function cupola(m){
    const patina=0x348b81,stone=0xffe6bf;
    m.turn([[-.411,5.372,sand],[.143,5.835,white],[.395,5.857,stone],[.579,5.527,sand],
      [4.862,5.526,cream],[5.074,5.874,white],[5.33,5.949,stone],
      [5.493,5.79,white]],20,stucco,false,true,PI/20);
    for(let i=0;i<20;i++){
      const f=m.at(0,0,0,i*TAU/20);
      if(i%2===0){
        arch(f,0,1.091,5.479,1.266,2.966,white,deep,.163,.133,8);
        face(f,0,2.187,5.516,.093,2.113,sand);
        face(f,0,3.124,5.533,1.211,.079,sand);
        ledge(f,0,4.267,5.472,.392,.381,.264,sand,ashlar);
      }else{
        ledge(f,0,2.741,5.446,.583,4.553,.182,stone,stucco);
        for(const y of [.807,4.633])ledge(f,0,y,5.501,.824,.296,.296,white);
      }
    }
    const rows=Array.from({length:10},(_,i)=>{
      const a=i*1.404/9;
      return [5.435+5.702*sin(a),5.813*cos(a),tint(patina,.796+.331*sin(a))];
    });
    m.turn(rows,40,M.metal);
    for(let i=0;i<20;i++){
      const f=m.at(0,0,0,i*TAU/20);
      // Raised copper seams terminate in the brass ring of the skylight.
      pipe(f,rows.map(([y,r])=>[r,y,0,.079]),0x74afa0,M.metal,5);
    }
    m.turn([[10.997,1.288,0x2d594d],[11.184,1.354,brass],[11.313,1.16,0xba7a38],
      [11.458,1.139,0x325768],[11.786,.752,0x92d0ce],[11.939,.147,cream]],16,M.metal);
    orb(m,0,12.075,0,.229,.278,brass,M.metal);
  }

  function portico(m){
    for(const x of [-4.56,-1.52,1.52,4.56]){
      const f=m.at(x,0,2.18);
      column(f,9.816,.478,12);
      for(const s of both)f.rod([s*.406,9.308,.29],[s*.406,9.308,.686],.196,.196,sand,stucco,8,true);
    }
    const z=3.116,w=5.893;
    for(const [y,b,d,c] of [[9.814,.41,5.712,sand],[10.363,.841,5.77,cream],[10.937,.34,w,white]])
      m.box(0,y,1.521,d*2,b,z,c,stucco);
    for(let i=-13;i<=13;i++)ledge(m,i*.419,10.949,z+.024,.183,.29,.118,sand);
    relief(m.at(0,10.087,z+.031),"COMO",.524,0x895432,M.metal);
    const a=11.089,b=13.825;
    m.tri([-w,a,z],[w,a,z],[0,b,z],0xf1cf98,stucco);
    m.tri([w,a,0],[-w,a,0],[0,b,0],cream,stucco);
    for(const s of both){
      m.quad([s*w,a,0],[s*w,a,z],[0,b,z],[0,b,0],rust,tile);
      for(const t of [0,.367])
        m.rod([s*(w-t*2),a,z+.041],[0,b-t,z+.041],t?.084:.224,t?.084:.224,white,stucco,6);
    }
    const y=12.057;
    m.rod([0,y,z],[0,y,z+.23],.831,.792,white,stucco,18,true);
    m.rod([0,y,z+.224],[0,y,z+.285],.626,.628,verdigris,M.metal,18,true);
    for(let j=0;j<12;j++){
      const t=TAU*j/12;
      face(m,.529*sin(t),y+.529*cos(t),z+.296,.064,.091,cream);
    }
    m.rod([0,y,z+.326],[-.259,y+.205,z+.326],.044,.039,white,M.metal,5);
    m.rod([0,y,z+.326],[.197,y+.439,z+.326],.04,.029,white,M.metal,5);
  }

  function residence(m,q){
    const ochre=0xffcc88,ivory=0xffe2b1;
    const hall=m.at(0,0,-5.684),w=12.241,d=12.06;
    hall.box(0,5.493,0,w,11.02,d,ivory,stucco);
    for(const [y,b,u,col] of [[.391,.795,.32,sand],[5.154,.284,.33,white],
      [9.629,.34,.34,cream],[10.819,.558,.61,sand],[11.286,.39,.922,white]]){
      hall.box(0,y,0,w+u,b,d+u,col,ashlar);
    }
    for(const a of [0,PI]){
      const f=hall.at(0,0,0,a);
      for(let i=-1;i<=1;i++){
        const x=i*3.28;
        arch(f,x,.257,6.064,2.159,4.188,white,deep,.299,.212,9);
        if(!i){
          for(const s of both){
            ledge(f,x+.464*s,1.676,6.091,.867,2.874,.056,oak,M.wood);
            for(const y of [1,2.326])face(f,x+.462*s,y,6.165,.612,1.002,0x603828,M.wood);
          }
        }else{
          face(f,x,1.804,6.141,.089,3.159,sand);
          face(f,x,3.278,6.143,2.038,.106,cream);
        }
        sash(f,q,x,7.56,6.081,1.56,2.743,0x245845,white);
        ledge(f,x,9.201,6.197,2.499,.198,.372,cream,stucco);
      }
    }
    for(const s of both){
      const f=m.at(s*10.054,0,-5.833);
      const width=7.94,depth=10.655;
      f.box(0,4.586,0,width,9.222,depth,ochre,stucco);
      for(const [y,v,over,col] of [[.357,.728,.224,sand],[4.62,.289,.28,white],
        [8.942,.326,.398,sand],[9.219,.263,.583,white]])
        f.box(0,y,0,width+over,v,depth+over,col,ashlar);
      hip(f,0,9.286,0,8.671,11.391,2.493,2.593,0xcf6039);
      f.box(0,11.781,0,3.757,.131,.189,0x9b472f,tile);
      const stack=f.at(s*1.96,9.581,-2.671);
      stack.box(0,1.15,0,.677,2.367,.866,ivory,stucco);
      stack.box(0,2.346,0,.917,.175,1.166,rust,tile);
      for(const a of [0,PI,s*PI/2]){
        const side=a!==0&&a!==PI,n=side?4:3,z=(side?width:depth)/2+.041;
        const u=f.at(0,0,0,a),size=side?depth:width;
        for(const t of both)ledge(u,t*(size/2-.229),4.817,z,.426,8.286,.226,ivory);
        for(let i=0;i<n;i++){
          const x=(i-(n-1)/2)*(size-.831)/n;
          for(let j=0;j<2;j++){
            const y=2.693+4.066*j;
            sash(u,q,x,y,z,1.129,j?2.379:2.614,0x215b4c,white);
            if(a!==PI)ledge(u,x,y+1.51,z,1.736,.162,.249,ivory,stucco);
          }
        }
      }
      rail(f.at(0,4.797,6.556),6.962,13);
      f.box(0,4.647,5.998,7.176,.286,1.522,cream,ashlar);
      for(const t of both){
        f.box(t*3.424,5.911,5.984,.167,.153,1.052,white);
        f.rod([t*3.421,3.447,5.322],[t*3.421,4.533,6.487],.175,.145,ivory,stucco,6);
      }
    }
    portico(m.at(0,0,.358));
    cupola(hall.at(0,11.38,0));
  }

  const water=0x62dce6,foam=0xd9fcff;
  function bowl(m,r,ratio,n,small=false){
    const section=[[-.316,.371,0xb58868],[-.245,.694,sand],[-.112,.948,cream],
      [-.068,1,white],[-.034,1.02,sand],[.006,.988,white],[.019,.932,0xb7eae3]];
    m.turn(section.map(([y,w,c])=>[r*y,r*w,c,0,0,ratio]),n,stucco,true,false);
    m.turn([[0,r*.904,0x1e92a1,0,0,ratio],[.023*r,r*.945,0x399fac,0,0,ratio]],n,M.glass);
    if(!small)for(let i=0;i<12;i++){
      const a=TAU*i/12;
      orb(m,r*.96*cos(a),-r*.085,r*.96*ratio*sin(a),r*.055,r*.067,cream,stucco,1,5);
    }
  }

  function jets(m,r,height,n,badge=false){
    const width=badge?.137:.116;
    m.turn([[-.06,.309,verdigris],[.146,.318,brass],[.224,.226,0x328ea9]],8,M.metal);
    for(let i=0;i<n;i++){
      const a=i*TAU/n,h=height*(i%2?.61:1),d=r*(i%2?.863:.666);
      const points=Array.from({length:badge?7:13},(_,j)=>{
        const t=j/(badge?6:12),u=.061+d*t;
        return [u*cos(a),.179-1.11*.179*t+4*h*t*(1-t),u*sin(a),
          width*(.915+.55*t*t),t>.69?water:foam];
      });
      pipe(m,points,water,M.falls,badge?4:5);
    }
  }

  function cascade(m,world){
    // Rim centre, lip height, width and depth. The bottom bowl sits
    // directly in the lake. Only the small rotor turns inside its basin.
    const basins=[[6.271,9.368,2.931,2.18],[9.978,5.873,4.186,2.861],[14.801,2.219,6.094,4.176]];
    basins.forEach(([z,y,r,d],i)=>{
      const f=m.at(0,y,z),u=r*.286;
      f.turn([[-y-2,u*1.46,0x685949],[-.813*r,u*1.14,sand],[-.593*r,u*.709,white],
        [-.399*r,u*.989,sand],[-.283*r,u*1.49,cream]],14,ashlar);
      bowl(f,r,d/r,28);
      if(!i){
        const spinner=world.move(f,t=>[0,0,0,t*.526+.065*sin(t*1.47)]);
        jets(spinner,2.071,4.181,8);
      }
      const [to,level]=basins[i+1]??[20.421,-.663];
      for(const s of both){
        if(i<2){
          const pts=Array.from({length:15},(_,j)=>{
            const t=j/14,x=s*r*(.716+.137*t);
            return [x,(level-y)*t+4*3.064*t*(1-t)+.137*(1-t),(to-z)*t+.228,
              .16-.053*sin(t*PI),j>9?foam:water];
          });
          pipe(f,pts,water,M.falls,6);
        }
      }
      // A broken curtain overtops the lip and accelerates as it falls.
      const count=7+i*2;
      for(let j=0;j<count;j++){
        const t=j/(count-1)-.5,x=(t+.024*sin(t*24))*r*1.185;
        const b=d*Math.sqrt(1-x*x/(r*r)),l=.124+.037*cos(33*t);
        const u=.416*sin(9*t),run=.853+.18*cos(t*26);
        const points=[[x,.093,.849*b,l],[x,.094,.971*b,l*1.19],[x,-.013,1.044*b,l*1.23],
          [x,-.237,1.084*b,l],[x+.57*u,.337*(level-y),b+.576*run,l*.78],
          [x+u,level-y-.092,b+run,l*.591]];
        pipe(f,points,j%2?foam:water,M.falls,5);
        if(i<2)orb(f,x+u,level-y+.121,b+run,.234,.155,foam,M.falls,1.51,5);
        else orb(f,x+u,.063-y,b+run,.202,.169,foam,M.falls,1.493,4);
      }
    });
  }

  function villa(m,q,world){
    const p=quay(m,q,world,[[18.645,-8.487],[19.561,2.312],[17.966,9.14],[13.016,13.964],
      [8.669,15.872],[6.281,14.792],[4.523,11.656],[-4.523,11.656],[-6.281,14.792],
      [-8.669,15.872],[-13.016,13.964],[-17.966,9.14],[-19.561,2.312],[-18.645,-8.487],
      [-14.632,-13.968],[-8.26,-17.674],[9.126,-17.674],[14.632,-13.968]],2.139,0x8e7c68,0xedcda4);
    p.box(0,2.642,-4.833,29.984,5.442,17.716,0xc8976c,ashlar);
    p.box(0,5.374,-4.833,30.187,.502,18.016,cream,ashlar);
    const upper=p.at(0,5.61,0);
    residence(upper,q);
    const lower=p.at(0,0,-13.75,PI);
    for(let i=-3;i<=3;i++){
      const x=4.166*i;
      arch(lower,x,.171,.296,2.994,4.264,cream,deep,.286,.247,8);
      for(let j=-2;j<=2;j++)face(lower,x+j*.461,1.524,.353,.086,2.69,0x896a55);
      ledge(lower,x,2.812,.355,2.843,.104,.153,sand);
    }
    rail(upper.at(0,0,-13.77),12.566,21);
    for(const s of both){
      const x=s*6.982;
      const stages=p.at(x,0,13.575);
      stairs(stages,3.56,5.614,9.497);
      for(let i=0;i<8;i++){
        const h=5.616*(i+.79)/8;
        stages.box(0,h*.497-.197,-(i+.5)*9.497/8,3.39,h-.416,1.191,0xb99c83,ashlar);
      }
      const a=p.at(12.037*s,0,4.158);
      a.box(0,1.32,2.197,6.296,2.782,4.728,0xc69772,ashlar);
      a.box(0,2.759,2.209,6.542,.327,4.952,white,ashlar);
      a.box(0,2.96,2.113,6.213,.108,4.541,0x638439,turf);
      arch(a,0,.088,4.611,2.767,2.321,cream,deep,.246,.21,9);
      azalea(a.at(0,3.025,3.791),q,5.879,1.191,5);
      cypress(a.at(s*1.913,3.03,1.299),q,s>0?9.13:11.427);
      cypress(p.at(s*16.094,0,.062),q,s>0?14.922:16.484);
      cypress(p.at(s*16.317,0,-6.018),q,s>0?17.298:13.217);
      rail(upper.at(s*11.863,0,3.91),5.714,11);
      azalea(upper.at(s*11.636,0,2.827),q,5.128,.924,4);
      rail(p.at(9.97*s,0,14.082,-s*.411),3.833,7);
      lamp(p.at(s*9.347,0,12.249),3.444);
      azalea(p.at(s*12.171,0,10.492),q,5.021,1.044,4);
      adult(p.at(s*9.807,0,11.217,-s*.68),1.705,s>0?0xc93745:0x237997);
      const door=upper.at(s*3.618,0,3.72);
      door.turn([[0,.287,sand],[.367,.259,cream],[.73,.591,white],[.943,.63,sand]],9,stucco);
      citrus(door.at(0,.877,0),q,2.96);
    }
    cascade(m,world);
  }

  function citrusWalk(m,q){
    for(const s of both){
      m.box(0,3.825,s*2.08,14.61,.211,.187,verdigris,M.metal);
      m.box(0,.313,s*2.248,14.068,.644,.836,sand,ashlar);
    }
    for(let i=0;i<6;i++){
      const f=m.at(2.802*(i-2.5),0,0);
      for(const s of both)column(f.at(0,0,s*2.08),3.84,.216,6);
      pipe(f,Array.from({length:11},(_,j)=>{
        const a=j*PI/10;
        return [0,3.844+1.631*sin(a),2.08*cos(a),.092];
      }),verdigris,M.metal,5);
      if(i===5)continue;
      for(let j=0;j<4;j++){
        const a=(j+.487)*PI/4,y=3.63+1.602*sin(a),z=2.173*cos(a);
        const b=f.at(1.353,y,z);
        b.box(0,.184,0,2.967,.107,.079,verdigris,M.metal);
        crown(b,q,0,.189,0,1.237,.645,tint(0x77962d,q(.7,1.24)),5);
        for(let l=0;l<3;l++)lemon(b,q,(l-1)*.603,-.417,z*.249,.262);
      }
    }
    seat(m.at(4.207,0,1.566,PI));
  }

  function loggia(m,q){
    // Three open arches span the terrace; leaves wrap the two outer
    // columns and trail along the arcade's entablature.
    m.box(0,.131,0,13.63,.37,5.619,sand,ashlar);
    for(const s of both){
      const f=m.at(0,.315,1.864*s,s>0?0:PI);
      for(const x of [-5.94,-1.98,1.98,5.94])column(f.at(x,0,0),4.427,.361,7);
      for(const x of [-3.96,0,3.96]){
        const point=(j,w,z)=>[x+w*cos(j*PI/10),4.435+w*sin(j*PI/10),z];
        for(let j=0;j<10;j++){
          const a=point(j,1.594,.43),b=point(j+1,1.594,.43);
          f.quad(a,b,point(j+1,1.594,-.431),point(j,1.594,-.431),sand,stucco);
          for(const d of both){
            const u=point(j,1.594,d*.43),v=point(j+1,1.594,d*.43);
            f.quad(u,[u[0],6.398,d*.43],[v[0],6.398,d*.43],v,cream,stucco);
          }
          f.quad(point(j,1.594,.451),point(j,1.836,.451),point(j+1,1.836,.451),point(j+1,1.594,.451),white);
        }
      }
      for(const x of [-6.031,6.031]){
        f.box(x,5.281,0,.986,2.243,.873,cream,stucco);
        for(let i=0;i<6;i++){
          const a=i*1.63;
          crown(f,q,x+.363*cos(a),1.01*i+.531,.425*sin(a),.609,.736,0x457131,5);
        }
      }
    }
    m.box(0,6.849,0,13.494,.413,5.568,white,stucco);
    hip(m,0,7.049,0,14.064,6.114,2.071,2.546,rust);
    adult(m.at(.042,.32,1.49,.212),1.758,cyan);
  }

  function launchPier(m,q,world){
    const p=bank(m.at(0,0,-3.15),q,world,12.969,9.854,1.155,true);
    const f=p.at(-3.438,0,-.309,.174);
    f.box(0,2.124,0,5.61,4.264,4.493,cream,stucco);
    arch(f,0,.138,2.261,1.743,3.221,white,deep,.229,.208,7);
    for(const s of both)sash(f,q,s*1.846,2.184,2.272,.827,1.926,verdigris,white);
    f.box(0,4.159,0,5.996,.268,4.826,sand,ashlar);
    hip(f,0,4.294,0,6.486,5.429,2.791,2.524,verdigris);
    f.turn([[6.98,.241,iron],[7.26,.125,brass],[8.045,.042,iron]],7,M.metal);
    azalea(p.at(3.393,0,1.713),q,4.92,1.16,4);
    cypress(p.at(2.456,0,-1.453),q,11.461);
    const pier=p.at(-1.014,0,6.114);
    for(let j=0;j<25;j++)pier.box((j-12)*.471,-.141,2.071,.462,.254,3.1,q()>.47?0xb88153:oak,M.wood);
    pier.box(0,-.109,.25,2.431,.224,1.953,oak,M.wood);
    for(const x of [-5.437,0,5.437])for(const z of [.765,3.337]){
      pier.rod([x,-3,z],[x,.431,z],.217,.186,oak,M.wood,6,true);
      pier.rod([x,.312,z],[x,.498,z],.202,.202,white,M.paint,6,true);
    }
    adult(pier.at(1.914,0,2.719,-.413),1.804,0xef9f2d);
    const boat=world.move(m.at(.41,0,9.627,-1.472),t=>[.153*sin(t*.762),.046,.241*cos(t*.576),.049*sin(t*.46)],
      {beam:2.86,length:8.544,draft:.383});
    launch(boat,0xa84a1b);
  }

  function comoShore(m,q,i,world){
    if(i===2)return launchPier(m,q,world);
    if(i===0){
      const p=bank(m,q,world,14.379,10.859,2.436,true);
      citrusWalk(p.at(.083,0,.026,-.326),q);
      cypress(p.at(-7.713,0,2.997),q,10.757);
      azalea(p.at(-1.231,0,4.883),q,6.79,1.073,5);
    }else if(i===1){
      const p=bank(m,q,world,13.338,12.099,5.348,true);
      loggia(p.at(0,0,-.46,.181),q);
      rail(p.at(0,0,5.676),7.89,14);
      azalea(p.at(-5.224,0,4.278),q,3.676,1.186,3);
      cypress(p.at(6.6,0,-4.29),q,11.937);
    }else if(i===3){
      const p=bank(m,q,world,14.209,10.284,1.931,true);
      for(const [x,z,h] of [[-5.289,-1.912,7.66],[.553,.162,8.957],[6.26,1.077,6.271]])
        citrus(p.at(x,0,z),q,h);
      for(let j=0;j<3;j++){
        const box=p.at(j*1.593-4.113,0,3.075,q(-.343,.376));
        box.box(0,.341,0,1.261,.687,.936,oak,M.wood);
        for(const y of [.123,.591])box.box(0,y,0,1.294,.134,.984,0xbd8755,M.wood);
        for(let l=0;l<5;l++)lemon(box,q,.33*cos(l*1.96),.763,.331*sin(l*1.96),.138);
      }
      azalea(p.at(3.461,0,4.116),q,5.27,1.233,4);
    }else{
      const p=bank(m,q,world,13.846,11.742,3.924,true);
      for(const [x,z,h] of [[-7.58,-.647,11.421],[-4.769,-2.698,13.043],[5.995,-2.724,9.437]])
        cypress(p.at(x,0,z),q,h);
      // A circular rose garden frames the small turning fountain.
      for(let j=0;j<5;j++){
        const a=j*TAU/5+.33;
        azalea(p.at(5.916*sin(a),0,5.916*cos(a),a),q,4.832,1.41,3);
      }
      p.turn([[-.084,1.238,sand],[.714,.721,cream],[1.14,1.83,sand]],10,ashlar);
      bowl(p.at(0,1.881,0),3.548,1,16,true);
      jets(world.move(p.at(0,1.914,0),t=>[0,0,0,-.734*t]),3.238,4.279,6,true);
    }
  }

  function fountain(m){
    for(let i=0;i<3;i++){
      const y=1.618+i*2.476,r=4.106-1.026*i;
      m.turn([[i?y-2.456:0,.857,sand],[y-r*.36,.564,cream],[y-r*.257,r*.454,white]],9,stucco);
      bowl(m.at(0,y,0),r,1,12,true);
      if(i)for(let j=0;j<6;j++){
        const a=j*TAU/6;
        pipe(m,[[r*.87,y+.084,0,.116],[r*1.034,y+.046,0,.156],[r+.314,y-.287,0,.109],
          [r+.524,y-2.477,0,.087]].map(([x,h,z,b])=>[x*cos(a),h,z+x*sin(a),b]),water,M.falls,4);
      }
    }
    jets(m.at(0,6.59,0),1.96,2.632,5,true);
  }

  atlas.add("curacao",{main:punda,shore:curacaoShore,barrier:facades,
    emblem:m=>flamingo(m.at(0,.62,0),4.72),view:{distance:54,x:5,height:27.2,angle:.126}});
  atlas.add("como",{main:villa,shore:comoShore,barrier:fountain,
    emblem:m=>launch(m.at(0,.577,0,-1.261),0x9f4d28,false,true),view:{distance:69,x:3,angle:-.23}});
})();
