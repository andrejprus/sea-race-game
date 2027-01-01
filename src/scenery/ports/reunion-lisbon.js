(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint}=k;
  const {atlas,face,ledge,windowBay,adult,relief,arch,hip,ashlar,brick,rubble,crown,both,stucco}=k.shore;
  const {PI,cos,sin,abs}=Math;
  const white=0xfff9dd,stone=0xe7d2aa,amber=0xffbf22,lamp=0xffe98a,orange=0xfe651b,red=0xcd3524;
  const embers=0xf1410e,coal=0x332427,basalt=0x504745,black=0x192327,iron=0x3e5557;
  const steel=0x83989a,pearl=0xc2d5d3,blue=0x154275,china=0x297abe,teal=0x15676a,glass=0x254556;
  const moss=0x72952a,fern=0x3a7047,mint=0x75b29b,earth=0x5d4534,cedar=0x975731,roof=0xc14929;
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const beam=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.metal,n=5)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  const disk=(m,x,y,z,r,d,c,n=12,mat=M.metal)=>m.rod([x,y,z],[x,y,z+d],r,r,c,mat,n,true);
  function sphere(m,x,y,z,w,h,d,c,mat=M.metal,n=7){
    const row=(t,f,l)=>ring(n,a=>[x+f*w*cos(a),y+t*h,z+f*d*sin(a),tint(c,l+.047*sin(a))]);
    const rows=[row(-.83,.55,.69),row(-.247,.97,.86),row(.27,.96,1.016),row(.83,.55,1.087)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,c],mat,true);
    m.cap(rows.at(-1),[x,y+h,z,c],mat);
  }
  function balustrade(m,w,n,c=pearl){
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,.562,0,.079,1.124,.092,c,M.metal);
    for(const y of [.172,.62,1.118])m.box(0,y,0,w+.079,.071,.091,c,M.metal);
  }

  // The flow follows the varying radius of each cinder stratum, passes
  // through a breach in the rim, then flattens out on the lower slopes.
  function furnace(m,q,w,h,n){
    const strata=[[-.163,.95,coal],[.012,1,basalt],[.111,.817,0x704739],[.246,.741,0x584743],
      [.355,.598,0x966049],[.434,.592,coal],[.569,.537,0x604037],[.772,.443,0xb05a37],
      [.871,.323,basalt],[.978,.278,0x873727],[.958,.221,embers],[.878,.139,orange]];
    const phase=q(0,TAU),path=y=>1.298+.336*sin(y*5.16)+.056*cos(y*29.183);
    const point=(j,a,rise=0)=>{
      const [y,d,c]=strata[j],lobe=sin(5*a+phase+y*.52);
      const r=d*(1+.11*lobe+.081*cos(a*8-phase)+.069*sin(a*13+j*.53))+rise;
      const dip=Math.pow(Math.max(0,cos(a-path(y))),44);
      const v=y+(.034*sin(a*4-.44)+.028*lobe-.059*dip)*(.36+.72*y);
      return [w*(cos(a)*r-.249*y),h*v,w*sin(a)*r*.854,tint(c,.871+.146*cos(a*13))];
    };
    const rows=strata.map((_,j)=>ring(n,a=>point(j,a)));
    m.skin(rows,rubble,false);
    m.cap(rows.at(-1),[-.245*w,.886*h,0,lamp],M.lava);
    for(const [a,f] of [[0,1],[1.68,.52],[-1.056,.38],[3.22,.49]]){
      const shape=strata.map(([y,d],j)=>{
        const t=path(y)+a+.115*sin(a*6.8+y*11.451),b=.102*f*(1+.344*cos(y*12))/Math.sqrt(d);
        return [-1,-.38,.331,1].map((s,i)=>{
          const p=point(j,t+s*b,.034+.03*d);
          p[3]=i===0||i===3?embers:i===1?amber:lamp;
          return p;
        });
      });
      for(let j=2;j<shape.length;j++)for(let i=0;i<3;i++){
        const a=shape[j-1],b=shape[j];
        m.quad(a[i],b[i],b[i+1],a[i+1],null,M.lava);
      }
    }
  }
  function eruption(m){
    m.turn([[.02,4.32,black],[.29,4.65,basalt],[.554,4.278,orange]],14,rubble);
    furnace(m.at(0,.468,0),k.stream(821),4.114,4.762,13);
    for(let i=-2;i<=2;i++){
      const l=m.at(-.442,4.504,.04,i*2.382);
      const h=3.934-.767*abs(i),r=abs(i)*1.149;
      l.turn([[0,.436,embers],[h*.341,.334,amber,r*.184],[h*.752,.234,orange,r*.623],
        [h,.053,lamp,r]],6,M.lava);
      sphere(l,r+.231,h+.349,0,.224,.267,.217,orange,M.light,5);
    }
  }

  function trace(t){
    // Offset two shrinking wave trains to retain a distinct aftershock.
    const p=Math.exp(-((t-.273)**2)*88),s=Math.exp(-((t-.574)**2)*51);
    return .443*p*sin(t*137.593)+s*(.79*sin(t*98.319+.367)+.137*sin(t*214.132))
      +.081*sin(t*83+.588)+.054*cos(t*233.1);
  }
  function recorder(m,world){
    m.box(0,0,0,20.217,6.496,.866,iron,M.metal);
    m.box(0,.033,.467,19.624,5.871,.179,0x081d2b,M.glass);
    for(let i=-9;i<=9;i++)face(m,i,0,.564,.033,5.621,i===0?teal:0x184653);
    for(let i=-5;i<=5;i++)face(m,0,i*.512,.569,19.461,i? .033:.067,i?0x20515a:0x429299);
    for(const s of both){
      m.box(0,3.136*s,.414,20.264,.153,.421,pearl,M.metal);
      m.box(s*10.127,0,.231,.182,6.686,.61,amber,M.paint);
      m.box(0,2.911*s,.773,19.616,.091,.143,steel,M.metal);
      for(let j=-4;j<=4;j++)disk(m,j*2.39,3.124*s,.618,.061,.046,black,6);
    }
    const p=(j,z)=>[18.843*(j/96-.5),trace(j/96)*2.788,z];
    for(let j=0;j<96;j++){
      beam(m,p(j,.686),p(j+1,.686),.155,embers,M.lava);
      beam(m,p(j,.843),p(j+1,.843),.071,lamp,M.light,4);
    }
    const scan=t=>.5+.497*sin(t*.812);
    const carriage=world.move(m,t=>[(scan(t)-.5)*18.843,0,.986]);
    carriage.box(0,.014,0,.063,5.88,.085,pearl,M.metal);
    for(const s of both)carriage.box(0,s*2.882,-.123,.613,.363,.41,orange,M.paint);
    const pen=world.move(m,t=>{
      const u=scan(t),j=Math.floor(96*u),f=96*u-j;
      const sample=trace(j/96)*(1-f)+trace((j+1)/96)*f;
      return [(u-.5)*18.843,sample*2.788,1.009];
    });
    disk(pen,0,0,-.116,.361,.233,red,12);
    disk(pen,0,0,.117,.274,.087,white,12,M.light);
  }
  function tremor(m){
    m.turn([[.023,4.443,black],[.361,4.772,iron],[.665,4.117,amber]],12,M.metal);
    for(const s of both){
      const pillar=m.at(s*4.181,.374,0);
      pillar.turn([[0,.527,iron],[.323,.498,pearl],[4.074,.243,steel],[4.325,.417,black],
        [4.67,.334,orange]],8,M.metal);
      sphere(pillar,0,4.69,0,.28,.287,.287,lamp,M.light,6);
    }
    m.box(0,3.833,0,8.483,.302,.881,blue,M.paint);
    const line=[[-4.3,3.93],[-3.63,3.91],[-2.814,5.271],[-2.24,2.675],[-1.29,4.373],
      [-.68,3.08],[.23,7.53],[1.034,.945],[1.798,4.773],[2.666,3.112],[3.245,4.18],[4.32,3.82]];
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i];
      beam(m,[...a,0],[...b,0],.326,red,M.paint,7);
      for(const s of both)beam(m,[...a,.301*s],[...b,.301*s],.154,amber,M.light,5);
      sphere(m,...b,0,.338,.338,.361,orange,M.metal,6);
    }
  }
  function dish(m,world,r){
    m.turn([[-.167,.53*r,iron],[.172*r,.477*r,steel],[.427*r,.227*r,white],
      [1.046*r,.211*r,pearl],[1.127*r,.32*r,iron]],9,M.metal);
    const g=world.move(m.at(0,r*1.173,0),t=>[0,0,0,-.31+.752*sin(.365*t),-.624-.11*cos(.712*t)]);
    const layer=(w,z,c)=>ring(18,a=>[r*w*cos(a),-r*w*sin(a),r*z,c]);
    // Optical axis follows local Z. Solid rolled lip and three stays
    // connect the feed to the reflector while the complete yoke swivels.
    g.skin([layer(.173,-.22,iron),layer(.526,-.124,steel),layer(1,.181,pearl),
      layer(1,.23,white),layer(.63,.024,white),layer(.28,-.091,pearl),layer(.079,-.121,steel)],M.metal);
    disk(g,0,0,-.313*r,.247*r,.239*r,iron);
    disk(g,0,0,r*.559,.128*r,r*.165,orange);
    for(let j=0;j<6;j++){
      const a=j*TAU/6;
      beam(g,[r*cos(a)*.99,r*sin(a)*.99,r*.19],[0,0,-.274*r],.034*r,iron,M.metal,4);
      if(j%2)beam(g,[r*cos(a)*.89,r*sin(a)*.89,r*.197],[0,0,r*.664],.021*r,steel,M.metal,4);
    }
  }
  function mast(m,world,h){
    const step=h/5,w=.611;
    for(const s of both)for(const d of both)post(m,s*w,d*w,-.069,h,.097,white);
    for(let j=0;j<5;j++){
      const y=j*step,c=j%2?white:red;
      for(let i=0;i<4;i++){
        const f=m.at(0,0,0,i*PI/2);
        beam(f,[-w,y,w],[w,y+step,w],.069,c,M.paint);
        beam(f,[w,y,w],[-w,y+step,w],.056,c,M.paint);
        beam(f,[-w,y,w],[w,y,w],.083,steel);
      }
    }
    m.box(0,h,0,1.574,.311,1.573,steel,M.metal);
    post(m,0,0,h,h+2.068,.153,white);
    const rotor=world.move(m.at(0,h+1.611,0),t=>[0,0,0,2.186*t+.123*sin(t*3)]);
    for(let i=0;i<3;i++){
      const f=rotor.at(0,0,0,i*TAU/3);
      beam(f,[0,0,0],[1.317,0,0],.058,steel);
      f.rod([1.37,0,-.313],[1.37,0,.136],.107,.436,orange,M.paint,8);
      disk(f,1.37,0,-.23,.215,.146,red,7);
    }
    sphere(m,0,h+2.146,0,.226,.312,.227,red,M.light);
  }
  function basalColumns(m,q,n,h,w){
    for(let i=0;i<n;i++){
      const a=i*2.39996,u=Math.sqrt(i/n),x=cos(a)*w*u,z=sin(a)*w*.784*u;
      const y=h*(1.105-u*.54)*q(.713,1.187),r=w*q(.286,.47),c=tint(basalt,q(.74,1.29));
      m.at(x,0,z).turn([[-1.285,r,coal],[y*.389,r*.948,c,x*.102],[y*.49,r*.932,tint(c,.72),x*.121],
        [y*.92,r*.76,c,x*.217],[y,r*.693,tint(c,1.37),x*.24]],6,rubble,false,true,a);
    }
  }
  function treeFern(m,q,h){
    m.turn([[-.174,.365,earth],[h*.35,.267,cedar,.137],[h*.8,.19,earth,.286],
      [h,.322,moss,.338]],7,M.wood,false);
    for(let j=0;j<10;j++){
      const f=m.at(.338,h,0,j*2.39996),l=q(1.671,3.073),v=q(.181,1.173),c=tint(fern,q(.841,1.311));
      const p=(x,z)=>[x*l,z*v-.74*z*z*l+.452*sin(z*PI),z*l];
      for(let i=0;i<6;i++)for(const s of both){
        const z=i/6,b=.123+.154*sin(z*PI);
        f.tri(p(0,z),p(b*s,z+.2),p(0,z+.199),s<0?c:tint(c,1.167),50);
      }
    }
  }
  function observatory(m,q,world){
    const g=atlas.pad(m,q,world,{r:21.329,h:2.676,ratio:.974,color:basalt,top:0x624337});
    const piton=g.at(-5.347,0,-7.026,.016);
    furnace(piton,q,10.384,26.832,37);
    for(let i=0;i<6;i++){
      const vent=piton.at(-2.586,23.801,0,i*2.39996);
      const h=q(3.127,5.383);
      vent.turn([[0,.616,embers],[h*.514,.377,orange,.498],[h*.891,.132,amber,.841],
        [h,.041,lamp,1.221]],6,M.lava);
    }
    basalColumns(g.at(-12.731,0,1.515),q,16,6.917,3.931);
    basalColumns(g.at(9.866,0,-6.302),q,13,9.664,4.391);
    const b=g.at(1.371,0,4.642);
    b.box(0,.536,0,22.421,1.654,8.761,basalt,ashlar);
    b.box(0,6.587,0,21.236,10.491,7.715,pearl,stucco);
    for(const y of [1.347,5.01,8.397,11.783]){
      b.box(0,y,.19,22.149,.351,8.841,iron,M.metal);
      b.box(0,y+.11,.196,22.403,.163,9.164,white,M.paint);
    }
    for(let side=0;side<4;side++){
      const f=b.at(0,0,0,side*PI/2),n=side%2?4:11;
      const z=side%2?10.632:3.871,w=side%2?7.694:21.18;
      for(let i=0;i<n;i++){
        const x=(i+.5-n/2)*w/n;
        for(let l=0;l<(side===0?1:3);l++){
          const y=3.176+l*3.395;
          if(i===5&&!l){
            ledge(f,x,3.021,z,1.881,2.897,.187,iron,M.paint);
            for(const s of both){
              face(f,.415*s,3.028,z+.216,.756,2.647,glass,M.glass);
              ledge(f,.169*s,2.739,z+.216,.059,.516,.107,amber,M.paint);
            }
          }else{
            windowBay(f,x,y,z,1.613,2.279,white,i%4?glass:0x429ab0);
            for(let j=0;j<3;j++)ledge(f,x,y+.94-.304*j,z+.057,1.623,.067,.263,iron,M.metal);
          }
        }
        f.box(x-w*.425/n,6.449,z+.075,.132,10.162,.176,steel,M.metal);
      }
    }
    b.box(0,5.113,4.912,22.333,.368,2.316,iron,M.metal);
    b.box(0,5.207,6.067,22.412,.167,.165,amber,M.paint);
    b.box(0,1.365,5.169,22.402,.324,3.41,stone,ashlar);
    for(const s of both){
      balustrade(b.at(s*6.51,1.529,6.568),8.767,7);
      for(let j=0;j<4;j++)post(b,s*(2.713+j*2.599),5.766,1.473,5.076,.149,orange);
      b.box(s*10.46,.651,5.803,.592,1.372,1.651,steel,ashlar);
    }
    for(let j=0;j<9;j++)b.box(0,.742-j*.081,6.854+j*.362,3.761,1.571-.162*j,.409,stone,ashlar);
    adult(b.at(-3.313,1.524,5.814,.679),1.85,white);
    adult(b.at(-2.519,1.524,5.647,-1.353),1.723,orange,black,-1);
    adult(b.at(4.916,1.524,5.964,.328),1.717,teal);
    recorder(b.at(0,8.587,4.627),world);
    b.box(0,13.445,3.589,20.963,3.289,1.237,black,M.metal);
    for(const y of [11.956,14.965])b.box(0,y,4.212,21.07,.154,.123,orange,M.paint);
    relief(b.at(.312,12.236,4.221),"REUNION",2.012,white,M.paint,1.212);
    beam(b,[-5.092,14.517,4.341],[-4.451,14.789,4.341],.128,white,M.paint,6);
    for(const s of both)for(let j=0;j<4;j++)disk(b,s*(9.553-.356*j),13.409,4.219,.112,.156,orange,6,M.light);
    dish(b.at(5.546,11.963,.158),world,4.033);
    mast(b.at(10.074,11.974,-2.87),world,10.271);
    const solar=b.at(-4.291,11.968,-.078);
    for(let j=0;j<3;j++){
      const p=solar.at(0,j*.697,-j*1.72);
      for(const s of both)p.box(4.601*s,.54-.349*j,0,.107,1.081+.698*j,.134,iron,M.metal);
      p.box(0,1.069,0,9.977,.112,1.649,blue,M.glass);
      for(let i=-6;i<=6;i++)p.box(.759*i,1.134,0,.034,.036,1.607,pearl,M.metal);
    }
    balustrade(b.at(0,11.965,-3.917),21.407,16);
    for(const s of both){
      balustrade(b.at(s*10.633,11.965,0,PI/2),7.856,7);
      beam(b,[s*1.762,2.447,6.656],[s*1.762,1.036,9.971],.068,steel);
      post(b,s*1.762,9.971,0,1.036,.068,steel);
      post(b,s*1.762,6.656,1.49,2.447,.068,steel);
    }
    treeFern(g.at(-12.576,0,7.044),q,7.283);
    treeFern(g.at(-10.694,0,9.425),q,5.333);
    treeFern(g.at(13.919,0,5.912),q,6.717);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      if(sin(a)>.28&&abs(cos(a))<.32)continue;
      crown(g,q,15.278*cos(a),.657,14.397*sin(a),1.477,q(.873,1.942),i%2?fern:moss,5);
    }
  }

  // An open lava tube has two mouths. The inner and outer arcs meet
  // on the flanks below grade, and share the same meandering centreline.
  function tube(m,q,w,h,d){
    const n=14,phase=q(0,TAU);
    const section=(z,x,v,f)=>{
      const arc=(j,inner)=>{
        const a=PI*j/n,s=sin(a),c=cos(a),gain=1+.088*sin(j*4+z*2+phase);
        const t=inner?.528:1;
        const hot=inner&&abs(z)<.79;
        return [w*(x+c*gain*t*f),h*(v*s*(inner?.617:.981)*gain-.089+.169*s*s),
          d*(z+.05*cos(3*a+phase)),tint(hot?0x9a331c:inner?coal:basalt,q(.7,1.237))];
      };
      return Array.from({length:2*n+2},(_,j)=>j<=n?arc(j,false):arc(2*n+1-j,true));
    };
    const bands=[[-.949,.046,.738,.859],[-.896,.09,.883,.928],[-.523,-.073,1.086,.978],
      [-.161,.017,1.038,1.146],[.267,.114,.926,1.098],[.657,-.044,.913,1],[.938,.017,.842,.846]];
    const rows=bands.map(a=>section(...a));
    m.skin(rows.slice().reverse(),rubble,false);
    for(const row of [rows[0],rows.at(-1)])for(let j=0;j<n;j++){
      const end=row.length-1;
      const a=[row[j],row[j+1],row[end-1-j],row[end-j]];
      if(row===rows[0])a.reverse();
      m.quad(...a,tint(0x934734,q(.78,1.259)),rubble);
    }
    const p=(j,s)=>{
      const a=j/10-.5;
      return [w*(.118*sin(a*7)+s*(.171+.13*a)),.103+.061*cos(a*8),d*2.514*a];
    };
    for(let i=0;i<10;i++){
      m.quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),i%2?embers:orange,M.lava);
      beam(m,p(i,0),p(i+1,0),.074,amber,M.light);
    }
    for(const s of both)for(let i=0;i<6;i++){
      const a=p(i*2,s*1.39),b=q(.33,.87);
      m.at(...a).turn([[-.511,b,coal],[.177,b*.71,basalt],[q(.3,.661),b*.419,coal]],5,M.rock,false);
    }
  }
  function watch(m,q,i,world){
    const g=atlas.pad(m,q,world,{r:14.8,h:1.877,ratio:.926,color:coal,top:0x564236});
    const [x,z,r,h,d,a]=[[-2.118,-.686,6.67,9.38,6.307,.104],[2.943,-1.397,5.301,7.867,4.117,-.47],
      [-2.888,-2.439,4.922,8.361,4.416,.408],[2.667,-1.109,5.713,6.836,5.938,-.251],
      [-3.176,-.116,5.843,11.074,5.642,.189]][i];
    tube(g.at(x,0,z,a),q,r,h,d);
    const s=i%2?-1:1;
    if(i===0){
      basalColumns(g.at(6.488,0,-2.741),q,14,9.381,2.993);
      treeFern(g.at(6.944,0,3.728),q,7.918);
      treeFern(g.at(4.427,0,6.327),q,4.912);
    }else if(i===1){
      const f=g.at(-5.761,0,2.374,.547);
      f.box(0,.334,0,5.293,.878,5.243,basalt,ashlar);
      dish(f.at(0,.779,0),world,2.667);
      g.box(-6.127,1.506,-3.238,4.661,3.287,3.23,white,stucco);
      hip(g,-6.127,3.143,-3.238,4.942,3.67,1.666,1.271,red,M.metal);
      treeFern(g.at(-3.798,0,-6.762),q,5.15);
    }else if(i===2){
      const f=g.at(5.769,0,2.176,-.374);
      for(const s of both)for(const d of both){
        post(f,s*2.126,d*1.816,-.212,8.24,.146,cedar,M.wood);
        beam(f,[-2.126*s,.068,d*1.816],[2.126*s,5.116,d*1.816],.124,earth,M.wood);
      }
      f.box(0,5.271,0,5.444,.394,4.607,cedar,M.wood);
      f.ladder(1.412,2.424,0,5.483,orange);
      hip(f,0,8.227,0,5.711,5.052,2.027,1.456,orange,M.metal);
      for(const s of both)balustrade(f.at(s*2.332,5.47,0,PI/2),4.132,6);
      balustrade(f.at(-.937,5.47,2.062),2.829,4);
      adult(f.at(-.412,5.471,1.336,-.451),1.811,orange);
      basalColumns(g.at(5.719,0,-4.854),q,9,5.1,2.733);
      treeFern(g.at(-7.661,0,3.719),q,6.25);
    }else if(i===3){
      furnace(g.at(-5.835,0,-3.417),q,4.987,11.374,23);
      basalColumns(g.at(-7.133,0,2.457),q,10,3.177,2.824);
      treeFern(g.at(8.409,0,2.761),q,4.394);
    }else{
      mast(g.at(5.788,0,-1.12),world,11.807);
      const f=g.at(4.834,0,4.749,-.389);
      f.box(0,1.353,0,5.317,2.957,3.285,iron,M.metal);
      for(const s of both){
        ledge(f,s*1.173,1.431,1.661,2.12,2.631,.114,pearl,M.paint);
        for(let j=0;j<7;j++)ledge(f,s*1.173,.413+j*.324,1.775,1.833,.183,.091,iron,M.metal);
      }
      basalColumns(g.at(5.632,0,-5.511),q,8,7.813,2.772);
    }
    for(let j=0;j<4;j++)crown(g,q,s*(8.571-j*.943),.688,4.76+j*1.019,
      q(1.188,1.583),q(.766,1.447),j%2?fern:moss,5);
  }
  atlas.add("reunion",{main:observatory,shore:watch,barrier:tremor,emblem:eruption,
    view:{distance:68,x:1.33}});
  // Nested open arches keep the street visible through the triumphal
  // arch and the pavement visible through the arcaded square.
  function vault(m,r,y,d,rim,n,top,wall,trim){
    const p=(j,w,z)=>{
      const a=PI*j/n;
      return [cos(a)*w,y+sin(a)*w,z];
    };
    for(let i=0;i<n;i++){
      const c=i%2?tint(trim,.944):trim;
      m.quad(p(i,r,d),p(i+1,r,d),p(i+1,r,-d),p(i,r,-d),tint(c,.712),ashlar);
      for(const s of both){
        const f=m.at(0,0,0,s===1?0:PI),z=d+.127*rim;
        const w=i===Math.floor(n/2)?r+rim*1.351:r+rim;
        const a=p(i,r,d),b=p(i+1,r,d),u=p(i,r,z),v=p(i+1,r,z),l=p(i,w,z),h=p(i+1,w,z);
        f.quad(a,[a[0],top,d],[b[0],top,d],b,wall,stucco);
        f.quad(u,l,h,v,c,ashlar);
        f.quad(l,p(i,w,d),p(i+1,w,d),h,c,ashlar);
        f.quad(a,u,v,b,tint(c,.781),ashlar);
        if(n>11)beam(f,l,h,.081,white,M.matte,6);
      }
    }
    m.box(0,top+.137,0,2*r,.28,2*d,wall,stucco);
  }
  function corinthian(m,h,w){
    m.box(0,.71*w,0,w*2.554,w*1.53,w*2.554,stone,ashlar);
    m.turn([[w*1.433,w*1.222,white],[w*1.762,w*1.216,white],[w*1.882,w,stone],
      [w*2.139,w*1.071,white],[h*.842,w*.866,white],[h*.866,w*.965,stone],
      [h*.889,w*.905,white],[h*.951,w*1.274,stone],[h,w*1.24,white]],12,ashlar);
    for(let j=0;j<12;j++){
      const a=m.at(0,0,0,j*PI/6);
      beam(a,[0,w*2.064,w*1.023],[0,h*.844,w*.844],.087*w,white,M.matte,4);
      a.rod([0,h*.884,w*.889],[0,h*.952,w*1.295],.099*w,.246*w,white,M.matte,5,true);
    }
    m.box(0,h,0,w*2.561,.482*w,w*2.561,white,ashlar);
  }
  function allegory(m,h,pose){
    const p=(x,y,z)=>[x*h,y*h,z*h];
    const c=pose?stone:white;
    const figure=m.at(0,0,0,pose*.193);
    const waist=pose?.294:.484;
    for(const s of both){
      const knee=p(s*.105,pose?.236:.267,pose?.213:.044);
      beam(figure,p(s*.103,.069,pose?.172:.019),knee,h*.069,c,M.matte,6);
      figure.rod(knee,p(s*.061,waist,0),h*.079,h*.113,c,M.matte,6);
      const hand=p(.303*s,.747+.162*s*pose,.093);
      const elbow=p(.221*s,.601+.082*s*pose,.117);
      beam(figure,p(.136*s,.721,0),elbow,h*.058,white,M.matte);
      beam(figure,elbow,hand,h*.046,c,M.matte);
      sphere(figure,...hand,.049*h,.052*h,.047*h,c,M.matte,5);
    }
    figure.turn([[.099*h,.201*h,stone,0,pose?.144*h:0],[.419*h,.182*h,c],
      [.617*h,.109*h,c], [.745*h,.177*h,white],[.822*h,.064*h,c]],9,ashlar,false);
    sphere(figure,0,.891*h,.019*h,.085*h,.113*h,.094*h,white,M.matte,8);
    if(pose)return;
    for(const s of both){
      const a=figure.at(0,0,0,s*.081);
      for(let j=0;j<6;j++)a.rod(p(.072*s,.544+.024*j,-.076),p(s*(.261+.031*j),
        .594+.077*j,-.156-.018*j),h*.061,h*.021,white,M.matte,5,true);
      beam(a,p(.296*s,.745,.092),p(.388*s,.716,.137),h*.032,stone,M.matte);
      sphere(a,...p(.393*s,.704,.124),.088*h,.038*h,.072*h,amber,M.metal,6);
    }
  }
  function augusta(m){
    vault(m,3.376,6.943,2.411,.719,25,11.917,stone,white);
    for(const s of both){
      const x=s*5.037;
      m.box(x,5.946,0,3.325,11.973,4.866,stone,ashlar);
      m.box(x,.512,0,3.48,1.128,5.237,stone,ashlar);
      m.box(x,6.891,0,3.684,.306,5.093,white,ashlar);
      for(const d of both){
        const f=m.at(0,0,0,d===1?0:PI);
        for(const u of both)corinthian(f.at(x+u*.869,0,3.074),11.872,.619);
        arch(f,x,1.16,2.453,1.621,4.811,white,0x776049,.19,.173);
        ledge(f,x,.893,2.461,2.143,.311,1.184,white,ashlar);
        allegory(f.at(x,1.066,3.266),3.292,s);
        disk(f,x,9.663,2.486,.96,.234,white,14);
        disk(f,x,9.663,2.716,.69,.145,stone,14);
      }
    }
    for(const [y,w,h,d,c] of [[11.978,14.197,.319,8.243,white],[12.271,13.966,.262,7.867,stone],
      [13.443,13.786,2.15,7.49,white],[14.548,14.25,.236,7.931,stone],[14.811,14.696,.294,8.216,white],
      [15.091,14.513,.222,8.083,stone],[15.616,13.126,.872,7.402,white]]){
      m.box(0,y,0,w,h,d,c,ashlar);
    }
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI);
      ledge(f,0,13.45,3.771,11.432,1.812,.331,0x472d24,M.paint);
      relief(f.at(.257,12.807,4.117),"LISBOA",1.197,lamp,M.paint,1.349);
      for(const d of both){
        disk(f,d*6.166,13.439,3.716,.549,.226,stone,9);
        disk(f,d*6.166,13.439,3.934,.334,.111,amber,9);
        for(let j=0;j<7;j++){
          const a=j*PI/7;
          disk(f,d*(1.231+j*.71),15.568+.113*sin(a),3.699,.294,.158,stone,7);
        }
      }
      for(let j=-13;j<=13;j++)ledge(f,j*.504,14.277,3.73,.227,.268,.268,stone,ashlar);
      // The blue shields sit on a rounded-bottom escutcheon.
      const crest=f.at(0,14.871,3.624);
      crest.turn([[0,.133,stone],[.328,.864,white],[.86,1.209,stone],[2.248,1.233,white]],12,ashlar);
      ledge(crest,0,1.317,1.143,1.692,1.864,.129,red,M.paint);
      ledge(crest,0,1.357,1.277,1.382,1.562,.075,white,M.paint);
      for(const [x,y] of [[0,1.818],[.431,1.345],[0,1.345],[-.431,1.345],[0,.879]]){
        ledge(crest,x,y,1.364,.277,.327,.055,blue,M.paint);
        disk(crest,x,y,1.429,.04,.021,white,5);
      }
      for(let j=-2;j<=2;j++)crest.rod([j*.43,2.133,.51],[j*.5,2.764-.065*abs(j),.578],
        .237,.088,amber,M.metal,6,true);
    }
    m.box(0,16.713,0,4.711,1.36,5.438,stone,ashlar);
    m.box(0,17.402,0,5.084,.178,5.773,white,ashlar);
    allegory(m.at(0,17.474,0),5.176,0);
    for(const s of both){
      m.box(4.271*s,16.293,0,2.774,.516,3.557,stone,ashlar);
      allegory(m.at(4.232*s,16.548,0,-s*.657),4.082,-s);
    }
  }
  function arcade(m,s){
    const base=m.at(s*11.812,0,-2.577);
    const wall=0xeaa22e;
    base.box(0,6.12,-1.471,10.38,12.447,6.026,wall,stucco);
    base.box(0,9.121,2.993,10.38,6.33,2.92,wall,stucco);
    for(let j=-1;j<=1;j++){
      const f=base.at(j*3.46,0,3.925);
      vault(f,1.337,3.268,.521,.23,9,5.943,wall,white);
      arch(f,0,.149,-2.364,2.241,4.371,stone,0x302820,.19,.137);
      ledge(f,0,1.584,-2.361,.087,2.786,.097,cedar,M.wood);
    }
    for(let j=-1.5;j<=1.5;j++){
      const x=j*3.46;
      base.box(x,2.97,3.926,.79,5.972,1.047,white,ashlar);
      for(const y of [.391,3.191])base.box(x,y,3.917,1.003,.382,1.294,stone,ashlar);
    }
    for(const y of [5.942,9.861,12.289])base.box(0,y,0,11.013,.253,9.641,white,ashlar);
    for(const [a,count,z] of [[0,4,4.489],[s*PI/2,3,5.209],[PI,4,4.514]]){
      const f=base.at(0,0,0,a);
      for(let j=0;j<count;j++){
        const x=(j+.5-count/2)*2.409;
        windowBay(f,x,7.989,z,1.21,2.448,white,glass);
        ledge(f,x,9.367,z,1.789,.182,.266,stone,ashlar);
        for(const d of both)ledge(f,x+.687*d,8.028,z+.021,.152,2.611,.103,white,ashlar);
        windowBay(f,x,11.048,z,1.044,1.101,white,blue);
        if(a!==0)windowBay(f,x-.587*s,2.451,z,1.289,2.911,white,glass);
        else balustrade(f.at(x,6.712,z+.258),1.517,5,black);
      }
    }
    hip(base,0,12.312,0,11.158,9.619,2.632,3.591,roof);
    for(const d of both){
      const x=d*2.853;
      base.box(x,13.223,2.944,1.717,1.997,2.416,white,stucco);
      windowBay(base,x,13.402,4.162,.934,1.024,stone,glass);
      hip(base,x,14.218,2.944,2.022,2.681,.922,.212,roof);
      base.box(x,13.677,-2.781,.643,2.913,.941,roof,brick);
      base.box(x,15.137,-2.781,.863,.311,1.154,white,stucco);
    }
  }
  function pantograph(m,w,h,c){
    for(const s of both){
      const f=m.at(0,0,s*.412*w);
      for(const d of both){
        const p=[d*w,h*.528,0];
        beam(f,[-.11*w*d,0,0],p,.061*w,c);
        beam(f,p,[d*.149*w,h,0],.052*w,c);
        disk(f,p[0],p[1],-.076*w,.082*w,.161*w,red,6);
      }
    }
    beam(m,[0,h,-.83*w],[0,h,.83*w],.067*w,c);
    m.box(0,0,0,w*1.019,.113*w,w*1.122,iron,M.metal);
  }
  function electrico(m){
    const l=4.531;
    // The wooden end platforms curve in plan. Their cream upper frames
    // continue round the driver's windows over the yellow skirting.
    const corners=[[-3.728,-1.301],[3.728,-1.301],[4.231,-1.089],[l,-.468],[l,.468],
      [4.231,1.089],[3.728,1.301],[-3.728,1.301],[-4.231,1.089],[-l,.468],[-l,-.468],[-4.231,-1.089]];
    const rim=(y,f,c)=>corners.map(([x,z])=>[x*f,y,z*f,c]);
    m.skin([rim(.482,.971,black),rim(.711,1,black),rim(.814,1.002,orange),rim(2.146,1,amber),
      rim(2.28,1.003,stone),rim(3.733,1,white),rim(3.866,1.028,black),
      rim(4.024,1.012,white),rim(4.161,.922,pearl)],M.paint,false);
    m.cap(rim(4.161,.922,pearl),[0,4.196,0,pearl],M.metal);
    m.box(0,.583,0,6.573,.481,1.924,black,M.metal);
    m.box(0,4.217,0,5.811,.367,1.283,iron,M.metal);
    for(const s of both){
      const side=m.at(0,0,0,s===1?0:PI),z=1.311;
      for(let j=-2;j<=2;j++){
        const x=j*1.131;
        ledge(side,x,2.994,z,1.073,1.246,.039,cedar,M.wood);
        face(side,x,2.997,z+.051,.955,1.123,j%2?glass:blue,M.glass);
        face(side,x,3.319,z+.064,.944,.056,stone);
        if((s+j+4)%3){
          sphere(side,x+.103,2.816,z+.094,.134,.188,.052,0xeeb47b,M.matte,5);
          sphere(side,x+.117,2.919,z+.107,.157,.129,.054,earth,M.matte,5);
          ledge(side,x+.091,2.534,z+.078,.394,.144,.032,j%2?white:pearl);
        }
        ledge(side,x,1.402,z,1.071,.862,.037,0xe18c16,M.paint);
        ledge(side,x,1.423,z+.042,.992,.767,.034,amber,M.paint);
        face(side,x,4.25,.653,.891,.186,glass);
      }
      for(const y of [.873,2.181,3.713])side.box(0,y,z+.016,7.636,.083,.101,black,M.metal);
      for(const d of both){
        const x=d*3.283;
        ledge(side,x,2.296,z,.844,2.848,.04,cedar,M.wood);
        for(const u of both){
          const a=x+.201*u;
          face(side,a,2.871,z+.051,.31,1.321,glass,M.glass);
          face(side,a,1.519,z+.051,.309,1.087,amber);
          post(side,x+.452*u,z+.147,.706,3.264,.038,white);
        }
        side.box(x,.674,z+.041,1.02,.089,.399,black,M.metal);
      }
      const cab=m.at(0,0,0,s*PI/2);
      ledge(cab,0,2.993,l+.016,.882,1.281,.069,earth,M.wood);
      face(cab,0,2.98,l+.094,.761,1.127,glass,M.glass);
      beam(cab,[.142,2.471,l+.108],[-.275,3.226,l+.108],.026,black);
      disk(cab,0,1.533,l,.313,.144,black);
      disk(cab,0,1.533,l+.146,.234,.053,lamp,10,M.light);
      cab.box(0,.683,l+.078,1.821,.276,.224,black,M.metal);
      cab.box(0,3.93,l-.084,1.152,.631,.247,black,M.paint);
      relief(cab.at(.083,3.731,l+.052),"28",.386,lamp,M.paint,.938);
      for(const d of both){
        const w=cab.at(d*.771,0,l-.119,d*.449);
        ledge(w,0,2.997,0,.649,1.281,.049,cedar,M.wood);
        face(w,0,3.002,.066,.552,1.152,glass,M.glass);
        disk(w,0,1.299,.037,.14,.114,red,8,M.light);
      }
    }
    pantograph(m.at(0,4.434,0),1.231,1.881,black);
  }
  function tramMark(m){
    for(const s of both){
      m.box(0,.247,s*1.602,8.729,.437,.357,iron,M.metal);
      for(const d of both){
        const w=m.at(s*2.444,1.006,0,d===1?0:PI);
        disk(w,0,0,1.187,.615,.576,black,10);
        disk(w,0,0,1.77,.346,.091,steel,8);
      }
    }
    m.box(0,1.596,0,8.312,.353,3.961,black,M.metal);
    m.box(0,2.614,0,8.019,1.747,3.731,amber,M.paint);
    m.box(0,4.483,0,7.992,2.056,3.731,white,M.paint);
    m.box(0,5.583,0,8.464,.302,4.192,iron,M.metal);
    m.box(0,5.861,0,6.647,.323,2.541,pearl,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI),a=m.at(0,0,0,s*PI/2);
      for(let j=-2;j<=2;j++)ledge(f,1.491*j,4.408,1.899,1.267,1.601,.087,blue,M.glass);
      ledge(f,0,3.421,1.89,8.123,.162,.083,black,M.metal);
      ledge(a,0,4.433,4.019,2.811,1.71,.053,glass,M.glass);
      ledge(a,0,4.433,4.087,.147,1.711,.039,white,M.metal);
      disk(a,0,2.557,4.01,.411,.133,black,8);
      disk(a,0,2.557,4.145,.307,.106,lamp,8,M.light);
    }
    pantograph(m.at(0,6.034,0),1.678,2.613,black);
  }
  function headlamp(m){
    m.turn([[.043,3.937,iron],[.431,4.146,black],[.781,3.447,white]],12,M.metal);
    for(const s of both)beam(m,[1.587*s,.772,-2.671],[1.587*s,.772,2.671],.157,steel);
    const row=(y,w,d,c)=>ring(14,a=>[w*cos(a),y,d*sin(a),c]);
    const sections=[row(.817,2.329,2.634,black),row(1.284,2.742,3.254,black),
      row(1.432,2.862,3.386,amber),row(3.427,2.901,3.447,amber),
      row(3.561,2.969,3.466,white),row(5.838,2.928,3.437,white),
      row(6.038,3.103,3.692,black),row(6.387,2.647,3.001,stone)];
    m.skin(sections,M.paint,false);
    m.cap(sections.at(-1),[0,6.418,0,white],M.metal);
    for(let i=0;i<14;i++){
      const angle=(i+.5)*TAU/14;
      const p=m.at(cos(angle)*2.918,0,sin(angle)*3.411,Math.atan2(3.411*cos(angle),2.918*sin(angle)));
      ledge(p,0,4.702,0,1.141,1.877,.058,cedar,M.wood);
      face(p,0,4.708,.067,.974,1.684,glass,M.glass);
      ledge(p,0,5.137,.076,1.087,.086,.061,white);
    }
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI);
      disk(f,0,2.379,3.239,.687,.579,black);
      disk(f,0,2.379,3.821,.519,.161,lamp,12,M.light);
      f.box(0,1.296,3.404,3.552,.394,.339,iron,M.metal);
      for(const d of both)disk(f,1.547*d,2.602,2.699,.247,.296,red,8,M.light);
    }
    beam(m,[0,6.28,0],[0,9.483,0],.136,iron);
    beam(m,[0,6.578,0],[2.671,8.872,0],.161,iron);
    beam(m,[2.671,8.872,0],[1.776,9.671,0],.134,iron);
    m.box(0,9.638,0,4.332,.253,.401,amber,M.metal);
  }
  function calcada(m,w,d,n){
    // Wavy strips of dark basalt inlaid in pale limestone.
    for(let j=0;j<n;j++){
      const p=(i,t)=>[(i/24-.5)*w,.041,(j+.286+t+.21*sin(i*.671)-n*.5)*d/n];
      for(let i=0;i<24;i++)m.quad(p(i,0),p(i,.383),p(i+1,.383),p(i+1,0),black,ashlar);
    }
  }
  function streetlamp(m){
    m.turn([[-.124,.451,black],[.18,.432,iron],[.223,.281,black],[1.106,.201,iron],
      [1.315,.266,black],[1.423,.165,iron],[4.723,.091,black],[4.867,.309,iron]],8,M.metal);
    for(let j=-1;j<=1;j++){
      const f=m.at(j*.884,5.465-.612*abs(j),0);
      if(j)beam(m,[0,4.441,0],[.976*j,4.954,0],.089,iron);
      else post(m,0,0,4.857,5.527,.11,black);
      f.turn([[-.096,.311,iron],[.093,.326,iron],[.184,.357,lamp],[.726,.398,white],
        [.827,.479,black],[1.021,.067,iron]],6,M.metal,false);
      for(let i=0;i<4;i++){
        const a=i*PI/2;
        beam(f,[.311*cos(a),.093,.311*sin(a)],[.399*cos(a),.831,.399*sin(a)],.038,black);
      }
    }
  }
  function jacaranda(m,q,h,r,count=6){
    m.turn([[-.228,.479,earth],[.812,.326,cedar],[h*.329,.286,earth,.189],
      [h*.507,.184,cedar,-.248],[h*.731,.119,earth,.327]],7,M.wood,false);
    for(let i=0;i<count;i++){
      const a=i*2.39996,x=r*cos(a)*q(.491,.816),z=r*sin(a)*q(.53,.842);
      const y=h*(.913-.191*(i%3)*.51)+q(-.434,.284);
      const mid=[x*.591,y*.732,z*.433],p=[x,y,z];
      m.rod([-.182,h*(.394+.033*i),0],mid,.183,.118,earth,M.wood,5);
      m.rod(mid,p,.124,.061,cedar,M.wood,5);
      const w=q(.412,.581)*r,v=q(.153,.222)*h,c=i%3?0x885abf:0xb877f1;
      crown(m,q,x,y,z,w,v,c,6);
      if(!(i%2))crown(m,q,x*.849,y-.827*v,z*.876,.877*w,.516*v,fern,5);
      for(let j=0;j<7;j++){
        const b=2.411*j+.167*i,u=x+cos(b)*w*.81,t=z+sin(b)*w*.81,hh=y+.282*v*sin(4*b);
        const shade=j%3?0xae78ea:0xd9a6ff;
        m.rod([u,hh,t],[u-.098,hh-v*.795,t+.144],.271,.048,shade,50,4,true);
      }
    }
  }
  function square(m,q,world){
    const g=atlas.pad(m,q,world,{r:21.364,h:1.886,ratio:.926,kind:"quay",color:0xb1a389,top:stone});
    augusta(g);
    for(const s of both)arcade(g,s);
    calcada(g.at(0,0,12.144),25.743,3.627,4);
    const rails=g.at(0,.073,7.193);
    rails.box(0,-.041,0,34.422,.036,2.717,0xb59980,ashlar);
    for(const s of both){
      rails.box(0,.029,s*.838,34.491,.111,.166,black,M.metal);
      rails.box(0,.089,s*.838,34.327,.037,.098,steel,M.metal);
      const stop=rails.at(s*16.493,0,0);
      post(stop,0,-1.884,-.181,7.611,.129,teal);
      beam(stop,[0,6.429,-1.884],[0,6.429,.349],.072,iron);
      beam(stop,[0,7.517,-1.884],[0,6.429,.24],.045,iron);
      stop.box(0,.424,0,.313,.732,2.284,iron,M.metal);
      for(const x of [-.61,0,.61])stop.box(0,.429,x,.339,.461,.254,amber,M.paint);
      streetlamp(g.at(s*13.437,0,10.775));
      streetlamp(g.at(s*9.234,0,3.237));
      adult(g.at(s*8.331,0,3.468,s*.413),1.713,teal,black,1);
      adult(g.at(s*7.598,0,3.771,-s*1.829),1.779,white);
      jacaranda(g.at(s*12.201,0,-10.663),q,13.918,3.653,5);
    }
    beam(rails,[-16.555,6.489,0],[16.555,6.489,0],.047,black);
    const travel=t=>10.973*sin(t*.372);
    electrico(world.move(rails,t=>[travel(t),.106,0]));
    for(const s of both){
      // Integrating v/r makes the wheel markings reverse without a
      // discontinuity as the car changes direction at the terminus.
      const wheels=world.move(rails,t=>[travel(t)+s*2.21,.519,0,0,0,-travel(t)/.413]);
      beam(wheels,[0,0,-.98],[0,0,.98],.173,iron);
      for(const d of both){
        const f=wheels.at(0,0,0,d===1?0:PI);
        disk(f,0,0,.702,.413,.303,black,12);
        disk(f,0,0,1.017,.273,.069,iron,10);
        disk(f,0,0,1.088,.131,.069,steel,8);
        for(let j=0;j<5;j++)disk(f,.206*cos(j*TAU/5),.206*sin(j*TAU/5),1.074,.042,.046,white,5);
      }
    }
    for(const [x,z,c] of [[-8.616,14.688,blue],[-7.844,14.925,red],[11.731,12.886,teal],
      [11.013,13.119,white],[-13.286,11.771,amber],[4.156,15.711,blue]]){
      adult(g.at(x,0,z,q(-1.184,1.184)),q(1.603,1.873),c,iron,x>0?1:-1);
    }
  }
  function belem(m){
    m.box(0,1.045,1.541,8.483,2.214,8.741,stone,ashlar);
    m.box(0,2.182,1.541,8.789,.433,9.174,white,ashlar);
    m.box(0,6.928,-.52,6.189,12.321,5.844,stone,ashlar);
    for(const y of [4.614,7.743,11.021,13.119])m.box(0,y,-.52,6.658,.277,6.252,white,ashlar);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,-.52,i*PI/2),z=i%2?3.119:2.949;
      for(let j=-2;j<=2;j++){
        f.box(j*1.172,13.727,z,.682,.934,.386,stone,ashlar);
        f.rod([j*1.172,14.151,z],[j*1.172,14.662,z],.421,.073,white,M.matte,4);
      }
      for(const s of both)for(const y of [3.398,6.072,9.418,12.038])windowBay(f,s*1.037,y,z,.74,1.346,white,glass,false);
      if(!i)for(let j=-2;j<=2;j++){
        face(f,j*1.522,1.228,6.464,.877,.588,black);
        post(f,j*1.084,3.519,7.864,10.38,.107,white,M.matte);
      }
    }
    for(const y of [7.871,10.361])m.box(0,y,3.085,5.891,.298,1.747,white,ashlar);
    balustrade(m.at(0,8.011,3.886),5.583,9,stone);
    for(const s of both)for(const d of both){
      const f=m.at(3.136*s,0,2.994*d-.571);
      f.turn([[10.933,.223,stone],[11.928,.791,white],[13.884,.824,stone],
        [14.129,.944,white],[14.643,.573,stone],[15.091,.123,white]],8,ashlar,false);
      face(f,0,12.968,.836,.281,.884,glass);
    }
    for(const s of both)m.at(3.858*s,0,5.568).turn([[1.386,.197,stone],[2.566,.814,stone],
      [4.277,.792,white],[4.613,.911,white],[5.688,.112,stone]],7,ashlar,false);
  }
  function quiosque(m,world){
    m.turn([[-.153,3.339,teal],[.24,3.139,iron],[1.271,3.168,teal],[1.526,3.442,white],
      [1.672,3.069,iron],[3.758,3.067,glass],[4.341,3.067,teal]],8,M.metal,false);
    m.turn([[4.311,4.027,teal],[4.599,4.082,mint],[5.46,2.313,teal],[6.052,1.44,mint],
      [6.866,.919,teal],[7.518,.109,amber]],8,M.metal,false);
    for(let j=0;j<8;j++){
      const f=m.at(0,0,0,(j+.5)*PI/4);
      ledge(f,0,.931,2.948,1.759,.541,.041,mint,M.paint);
      face(f,0,2.617,2.919,1.956,1.77,glass,M.glass);
      post(f,-1.146,2.826,.307,4.726,.111,mint);
      beam(f,[-1.147,3.111,2.826],[-.664,4.379,3.831],.071,teal);
      ledge(f,0,4.309,3.668,3.104,.169,.158,white,M.paint);
    }
    post(m,0,0,7.284,8.771,.061,amber);
    const arrow=world.move(m.at(0,8.337,0),t=>[0,0,0,-.74+.324*sin(1.438*t)+.287*sin(.641*t)]);
    beam(arrow,[-1.211,0,0],[1.239,0,0],.083,amber);
    arrow.tri([1.019,-.421,0],[1.618,0,0],[1.019,.421,0],amber,M.metal);
    arrow.box(-1.106,0,0,.643,.711,.069,teal,M.metal);
  }
  function jardim(m,q,i,world){
    const g=atlas.pad(m,q,world,{r:14.736,h:1.546,ratio:i===0?.735:.9,kind:"quay",color:0xa38468,top:stone});
    const s=i%2?1:-1;
    jacaranda(g.at(7.624*s,0,-2.613),q,10.956,4.517);
    jacaranda(g.at(2.94*s,0,-6.434),q,8.371,3.835,3);
    calcada(g.at(0,0,5.872),18.86,3.661,3);
    streetlamp(g.at(8.344*s,0,4.132));
    adult(g.at(6.811*s,0,6.126,-s*1.737),1.826,china,black,1);
    adult(g.at(6.131*s,0,6.249,s*1.033),1.713,red);
    if(i===0){
      for(let j=0;j<12;j++)g.box(0,-1.423-.085*j,9.692+j*.416,8.677,2.915-.17*j,.458,stone,ashlar);
      for(const side of both){
        const f=g.at(side*3.651,-1.442,13.195);
        f.box(0,.387,0,1.37,1.391,1.412,stone,ashlar);
        f.turn([[1.036,.861,white],[1.251,.859,white],[1.49,.609,stone],[1.667,.593,white],
          [6.376,.451,stone],[6.481,.571,white],[6.607,.567,stone],[6.959,.251,white]],10,ashlar);
        sphere(f,0,7.214,0,.325,.364,.325,white,M.matte);
        world.circle(f,.976);
      }
      jacaranda(g.at(6.174,0,-2.059),q,8.311,3.859,3);
    }else if(i===1){
      quiosque(g.at(-4.33,0,.267,.441),world);
      adult(g.at(-4.026,0,3.827,PI),1.713,teal);
      for(let j=0;j<3;j++){
        const f=g.at(j*1.841-1.833,0,2.417,j*1.29);
        post(f,0,0,0,1.151,.095,iron);
        f.turn([[1.076,.636,white],[1.187,.637,stone]],8,M.metal);
        f.box(.673,.441,.642,.605,.941,.473,cedar,M.wood);
      }
    }else if(i===2){
      belem(g.at(4.321,0,-1.99,-.119));
    }else if(i===3){
      const f=g.at(-3.382,0,.779);
      f.turn([[-.067,4.437,stone],[.529,4.314,white],[.841,4.137,china],
        [.989,4.384,white],[1.235,4.35,stone],[1.136,3.96,white],[.947,3.98,teal]],18,ashlar);
      f.turn([[.931,1.529,stone],[1.527,.477,white],[2.783,.396,stone],[3.439,2.122,white],
        [3.614,2.247,stone],[3.761,.46,teal],[5.487,.231,stone],[5.981,1.232,white],[6.184,1.269,stone]],14,ashlar);
      for(let j=0;j<8;j++){
        const a=f.at(0,0,0,j*PI/4);
        for(let l=0;l<4;l++){
          const p=t=>[0,3.68+.171*t-.204*t*t,2.107+t*.376];
          beam(a,p(l),p(l+1),.072,0x93dfee,M.falls,4);
        }
      }
      sphere(f,0,6.726,0,.568,.613,.568,amber,M.metal);
    }else{
      const f=g.at(4.329,0,-1.374,-.529);
      f.box(0,1.207,0,4.736,2.583,4.717,stone,ashlar);
      f.box(0,2.691,0,5.018,.427,4.992,white,ashlar);
      corinthian(f.at(0,2.911,0),8.376,1.023);
      f.box(0,11.638,0,2.721,.545,2.679,stone,ashlar);
      allegory(f.at(0,11.907,0),4.061,1);
      for(const d of both){
        const a=g.at(4.651+d*3.717,0,1.994,-.241*d);
        for(const v of both)a.box(v*.912,.344,0,.27,.711,.872,white,ashlar);
        a.box(0,.743,0,2.727,.168,.883,china,M.paint);
        a.box(0,1.298,-.437,2.729,1.099,.19,white,ashlar);
        for(let j=-3;j<=3;j++)disk(a,.383*j,1.337,-.339,.16,.031,blue,4);
      }
    }
  }
  atlas.add("lisbon",{main:square,shore:jardim,barrier:tramMark,emblem:headlamp,
    view:{distance:65,x:.674,angle:-.34}});
})();
