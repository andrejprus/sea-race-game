(() => {
  "use strict";
  const kit=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=kit;
  const {atlas,both,face,ledge,arch,relief,adult,hip,windowBay,ashlar,rubble,stucco,crown}=kit.shore;
  const {sin,cos,PI,abs}=Math;
  const pearl=0xfffaea,linen=0xffde9e,sand=0xeec582,brass=0xb17a33,sun=0xffbb29;
  const blue=0x1870a3,lagoon=0x098897,aqua=0x52d5bf,ocean=0x164460,iron=0x273c45;
  const slate=0x5b7981,bamboo=0xb97941,teak=0x754320,ebony=0x40281e;
  const white=0xf3ffff,sage=0x407452,green=0x13613f,chili=0xce3820,orange=0xeb6c27;
  const loop=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const beam=(m,a,b,r,c,mat=M.wood,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.wood,n=6)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  function seed(m,x,y,z,w,h,d,c,mat=M.matte,n=6){
    const row=(v,s,l)=>loop(n,a=>[x+w*s*cos(a),y+v*h,z+d*s*sin(a),tint(c,l)]);
    const rows=[row(-.739,.614,.719),row(-.103,.991,.93),row(.678,.773,1.127)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,tint(c,.61)],mat,true);
    m.cap(rows[2],[x,y+h,z,c],mat);
  }
  function ropeRail(m,w,n,c=teak){
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5);
      post(m,x,0,-.067,1.053,.066,c,M.wood,5);
      if(!i)continue;
      for(const y of [.46,.971]){
        const mid=[x-w/(2*n),y-.189,0];
        beam(m,[x, y,0],mid,.034,linen,M.fabric,4);
        beam(m,mid,[x-w/n,y,0],.034,linen,M.fabric,4);
      }
    }
  }

  // Lateen rig, raised stem and bent afterpost. The triangular cloth
  // is billowed along both the yard and the loose foot.
  function sail(m,x,y,z,w,h,c){
    const uv=(a,b)=>[x+w*.193*sin(PI*b)*sin(a*PI),y+h*(b+.123*a*(1-b)),z+w*(a-.5)*(1-b)+b*w*.29];
    for(let i=0;i<8;i++){
      const u=i/8,v=u+.125;
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7;
        const col=i===0||j===0?tint(c,.791):i%2?tint(c,.956):c;
        if(j===6)m.tri(uv(u,a),uv(v,a),uv(u,1),col,M.fabric);
        else m.quad(uv(u,a),uv(v,a),uv(v,b),uv(u,b),col,M.fabric);
      }
    }
    beam(m,uv(0,0),uv(0,1),.072,teak);
    beam(m,uv(1,0),uv(1,1),.102,teak);
  }
  function dhoni(m,world,scale,c,rig=true){
    const hull=world.move(m,t=>[.052*sin(t),.047*cos(1.71*t),.148*sin(.61*t),
      .04*sin(t*.532),.029*sin(1.107*t),.043*cos(t*1.27)],{length:10.7*scale,beam:3.38*scale,draft:.46*scale});
    const p=(x,y,z)=>[x*scale,y*scale,z*scale];
    const section=(w,v,d,col)=>loop(22,a=>{
      const z=cos(a),x=-sin(a);
      return [...p(x*w*(1-.483*z*z),v+.626*z**4,d*z),tint(col,1+.091*x)];
    });
    const deck=section(1.332,.622,4.708,bamboo);
    hull.skin([section(.504,-.961,3.669,iron),section(.948,-.378,4.257,teak),
      section(1.342,.183,4.844,c),section(1.573,.721,5.082,c),
      section(1.635,.831,5.13,pearl),section(1.662,.969,5.265,ocean),
      section(1.683,1.028,5.301,brass),section(1.698,1.126,5.313,linen),
      section(1.497,1.076,5.117,teak),deck],M.paint);
    hull.cap(deck,[...p(0,.60,0),bamboo],M.wood);
    for(const s of both){
      const shape=[[4.59,.66],[5.143,1.282],[5.484,1.758],[5.471,2.426],
        [5.227,2.736],[5.073,2.548]];
      for(let i=1;i<shape.length;i++){
        const at=([z,y])=>p(0,y*(s===1?1:.851),s*z);
        beam(hull,at(shape[i-1]),at(shape[i]),.119*scale,i>3?sun:teak,M.wood,5);
      }
    }
    for(let i=-2;i<=2;i++)hull.box(...p(0,.916,i*1.51),(2.947-.377*abs(i))*scale,.151*scale,.481*scale,teak,M.wood);
    adult(hull.at(...p(.372,.97,-1.47),-.642),1.72*scale,orange);
    if(rig){
      hull.rod(p(0,.673,-.71),p(0,9.726,-.73),.129*scale,.094*scale,teak,M.wood,7,true);
      sail(hull,0,1.778*scale,-.719*scale,7.27*scale,8.29*scale,pearl);
      for(const s of both)beam(hull,p(0,9.564,-.73),p(1.417*s,1.063,.17),.036*scale,linen);
      beam(hull,p(0,9.625,-.73),p(0,10.06,1.39),.057*scale,teak);
      beam(hull,p(0,10.06,1.39),p(0,1.559,5.15),.031*scale,linen);
    }else{
      for(const s of both)for(const t of both)beam(hull,p(1.125*s,.874,1.948*t),p(1.328*s,3.011,2.043*t),.077*scale,teak);
      hull.box(...p(0,3.054,0),3.12*scale,.183*scale,4.511*scale,linen,M.fabric);
      for(const s of both)adult(hull.at(...p(s*.816,.961,1.53),s*.61),1.528*scale,s===1?blue:chili);
    }
  }

  // The canopy and the buoy follow the same manta planform. The
  // leading edge climbs at the tips. The two cephalic lobes frame a
  // broad mouth while the tail leaves the trailing edge behind it.
  function manta(m,r,roof){
    const n=roof?24:11,mat=roof?M.metal:M.paint;
    const dorsal=roof?0x087893:0x295784;
    const truss=roof?brass:lagoon;
    const p=(x,y,z)=>[x*r,y*r,z*r];
    const contour=[[0,.006,-.031,.54,.128],[.102,.003,-.031,.528,.126],
      [.192,-.016,-.009,.489,.119],[.26,-.033,.002,.408,.091],
      [.35,-.061,.012,.327,.072],[.51,-.066,.027,.261,.052],
      [.65,-.004,.012,.192,.041],[.76,.08,-.017,.143,.029],
      [.86,.184,-.068,.091,.022],[.951,.276,-.138,.052,.014],
      [1,.324,-.178,.007,.006]];
    for(const s of both){
      const shape=([x,y,z,w,h],a)=>{
        const u=cos(a),v=s*sin(a);
        const c=v<-.17?roof?0xc0ebe6:pearl:u>.889?lagoon:dorsal;
        return [...p(s*x,y+v*h+.038*u,z+w*u),tint(c,.946+.051*u+.075*v)];
      };
      const rows=contour.map(v=>loop(n,a=>shape(v,a)));
      m.skin(rows,mat);
      m.cap(rows.at(-1),p(s*1.004,.329,-.182).concat(truss),mat);
      if(roof){
        for(const row of rows.slice(1,-1)){
          for(let j=0;j<n;j++)beam(m,row[j],row[(j+1)%n],.063,pearl,M.metal,4);
        }
        for(const j of [0,5,12,17])for(let i=1;i<rows.length;i++){
          beam(m,rows[i-1][j],rows[i][j],.073,j===0?sun:brass,M.metal,5);
        }
      }
      const horn=[[.41,.148,.029,.067,.067],[.51,.157,.055,.061,.064],
        [.603,.172,.122,.048,.052],[.661,.193,.162,.026,.041],[.68,.22,.172,.012,.035]];
      m.skin(horn.map(([z,x,y,w,h])=>loop(roof?10:6,a=>{
        const u=cos(a);
        return [...p(s*x+w*u,y-h*sin(a),z),u*s>.16?dorsal:pearl];
      })),mat);
      seed(m,...p(s*.196,.073,.384),r*.041,r*.044,r*.069,iron,M.glass,roof?10:5);
      seed(m,...p(s*.209,.079,.423),r*.026,r*.028,r*.037,roof?sun:linen,M.light,6);
      if(roof)for(let j=0;j<4;j++){
        const z=4.8-j*.889;
        beam(m,[s*1.24,-1.69,z],[s*3.47,-1.533,z-.671],.079,ocean,M.metal);
      }
    }
    const tail=[p(0,-.038,-.451),p(.041,-.015,-.612),p(.113,.066,-.776),
      p(.107,.193,-.884),p(-.053,.237,-.981)];
    for(let i=1;i<tail.length;i++)m.rod(tail[i-1],tail[i],r*(.043-.007*i),r*(.036-.007*i),truss,mat,7,true);
    seed(m,0,.022*r,.5*r,.131*r,.026*r,.022*r,iron,M.matte,9);
  }
  function mantaBuoy(m){
    m.turn([[.02,2.973,ocean],[.291,3.257,lagoon],[.696,3.118,aqua],
      [1.01,2.376,white],[1.624,1.321,aqua],[2.713,.744,lagoon],[3.376,.631,blue]],12,M.metal);
    manta(m.at(0,3.29,0,.077),5.24,false);
  }

  // A dolphin just clearing the crest. Each station is perpendicular
  // to the curve of its back rather than aligned with the waterplane.
  function dolphin(m){
    const spine=[[-2.08,.97,.178],[-2.41,1.94,.317],[-2.57,2.93,.426],
      [-2.57,3.67,.531],[-2.1,4.939,.717],[-1.512,5.67,.846],
      [-.616,6.214,.87],[.563,6.542,.818],[1.468,6.594,.716],
      [2.216,6.384,.581],[2.613,6.136,.393],[2.732,5.938,.207],
      [3.519,5.582,.144],[3.673,5.511,.058]];
    const rings=spine.map(([x,y,r],j)=>{
      const a=spine[j-1]??spine[j],b=spine[j+1]??spine[j];
      const alpha=Math.atan2(b[1]-a[1],b[0]-a[0]);
      return loop(10,t=>[x-sin(alpha)*r*cos(t),y+cos(alpha)*r*cos(t),-r*sin(t)*.866,
        cos(t)<-.31?pearl:tint(0x508bb0,1.08-.29*cos(t))]);
    });
    m.skin(rings,M.paint);
    m.turn([[6.69,.874,blue,-.84,0,.267],[7.49,.592,ocean,-1.169,0,.186],
      [8.14,.201,ocean,-1.639,0,.38],[8.2,.027,blue,-1.921]],7,M.paint);
    for(const s of both){
      seed(m,2.047,6.31,s*.478,.138,.133,.119,iron,M.glass,5);
      const fin=(a,b,c)=>m.skin([a,b,c].map(([x,y,z,w])=>loop(7,t=>[x+w*cos(t),
        y-s*.39*w*sin(t),s*z,blue])),M.paint);
      fin([.169,5.988,.363,.436],[-.32,5.344,.819,.372],[-1.058,4.974,1.238,.043]);
      fin([-2.115,.941,0,.593],[-2.561,.988,.891,.61],[-3.473,1.316,1.727,.067]);
      for(let j=0;j<5;j++)m.rod([-1.569,.077,s*.397],[-1.269+.463*j,.911+.817*sin(j*.849),s*(1.847-j*.281)],
        .448,.039,j%2?aqua:white,M.paint,6);
    }
    m.turn([[.019,3.186,ocean],[.417,3.366,lagoon],[.679,2.489,aqua,-.694],
      [1.02,1.114,white,-1.902]],12,M.paint);
  }

  // The glulam hoops are exposed at the crown. Each rib follows the
  // true surface of the blue glass, including its stepped lower sill.
  function dome(m,q,s){
    const r=5.929,n=24;
    m.turn([[-.153,r,teak],[.32,r+.24,bamboo],[.54,r,pearl],
      [5.819,r*.91,ebony],[6.033,r*.937,sun],[6.29,r*1.02,pearl]],n,M.wood,false);
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const p=(t,f,v)=>[cos(t)*f,v,sin(t)*f];
      const c=i%8===1?0xebb966:i%3===0?0x24748a:ocean;
      m.quad(p(a,r,.61),p(a,r*.922,5.839),p(b,r*.922,5.839),p(b,r,.61),c,i%7?51:M.glass);
      beam(m,p(a,r+.071,.34),p(a,r*.93,5.941),.147,teak);
      for(const h of [1.08,4.741])beam(m,p(a,r+.051-.079*h,h),p(b,r+.051-.079*h,h),.066,bamboo);
      const frame=m.at(0,0,0,a);
      frame.box(0,6.054,5.961,.183,.451,1.172,teak,M.wood);
      frame.box(0,6.347,6.317,.164,.174,.241,0xffdc87,M.light);
    }
    const arc=(t,a)=>{
      const w=(r-.118)*cos(t);
      return [w*cos(a),6.31+5.546*sin(t),w*sin(a)];
    };
    const rows=[];
    for(let i=0;i<11;i++){
      const t=i*PI/22,c=mix(0x0e6680,0x6be1de,i/11);
      rows.push(loop(n,a=>[...arc(t,a),tint(c,1+.11*cos(a*3))]));
      if(!i)continue;
      for(let j=0;j<24;j++){
        const p=rows[i][j];
        if(!(j%2))beam(m,rows[i-1][j],p,.081,pearl,M.metal,5);
        if(i===4||i===8)beam(m,p,rows[i][(j+1)%n],.053,brass,M.metal);
      }
    }
    m.skin(rows,M.glass);
    m.cap(rows.at(-1),[0,11.86,0,lagoon],M.glass);
    m.turn([[11.62,1.361,brass],[11.921,1.35,pearl],[12.187,.43,slate],[13.213,.241,brass]],12,M.metal);
    const front=m.at(0,0,5.97);
    front.box(0,1.876,0,2.814,3.753,.442,teak,M.wood);
    for(const direction of both){
      ledge(front,direction*.603,1.731,.233,1.078,3.29,.064,0x3c9399,51);
      front.box(direction*.236,1.49,.382,.073,.884,.091,sun,M.metal);
      const shade=front.at(direction*2.479,0,.148);
      shade.turn([[0,.523,ebony],[.734,.647,blue],[.824,.649,linen]],9,M.paint);
      for(let i=0;i<12;i++){
        const a=i*2.4,v=q(.969,1.697);
        shade.tri([-.174*sin(a),.73,.178*cos(a)],[.18*sin(a),.73,-.17*cos(a)],
          [.728*cos(a),v,.728*sin(a)],i%2?0x419957:0x739c31,50);
      }
    }
    // Four paired braces transfer the canopy load to the ring beam.
    for(const t of both)for(const d of both){
      const foot=[d*4.29,6.261,t*3.769],head=[d*2.412,d===s?14.97:13.97,t*2.147];
      m.rod(foot,head,.176,.139,brass,M.metal,6);
    }
    const guard=m.at(0,0,0,s*.188);
    for(let j=0;j<19;j++){
      const a=.631+j*(TAU-1.262)/19;
      const p=(a,y)=>[sin(a)*7.224,y,cos(a)*7.224];
      beam(guard,p(a,0),p(a,1.062),.065,teak);
      for(const y of [.37,1.041])beam(guard,p(a,y),p(a+(TAU-1.262)/19,y),.052,bamboo);
    }
  }

  function walkway(m,world,w,d,h,n){
    for(let i=0;i<n;i++){
      const z=d*(i/(n-1)-.5);
      for(const s of both){
        const x=s*w*.446,f=m.at(x,0,z);
        f.turn([[-3.4,.181,ebony],[.304,.193,iron],[.509,.174,teak],[h-.169,.168,bamboo]],6,M.wood);
        beam(f,[0,.09,0],[-x,h-.229,0],.097,teak);
        world.circle(f,.39);
      }
    }
    for(const s of both)m.box(s*w*.438,h-.341,0,.264,.307,d+.19,teak,M.wood);
    const count=Math.floor(d/.29);
    for(let i=0;i<count;i++)m.box(0,h-.107,d*((i+.5)/count-.5),w,.201,d/count-.019,i%3?bamboo:0x9e5e37,M.wood);
    return m.at(0,h,0);
  }
  function reefHouse(m,q,world){
    for(const s of both){
      const hall=m.at(s*9.254,0,-1.487);
      const deck=atlas.pad(hall,q,world,{r:7.836,h:2.387,kind:"deck",top:0xba7636});
      dome(deck,q,s);
      const porch=walkway(hall.at(0,0,9.661),world,4.27,5.935,2.38,4);
      for(const side of both)ropeRail(porch.at(side*2.087,0,.046,PI/2),5.769,4);
      porch.ladder(0,3,-2.631,0,pearl);
      adult(porch.at(-1,.03,.43,1.119),1.672,s>0?sun:chili);
      adult(porch.at(.619,.032,1.422,-.619),1.753,white);
      const pier=porch.at(s*1.986,0,2.87);
      post(pier,0,0,0,3.396,.093,teak);
      pier.turn([[3.139,.44,teak],[3.247,.389,brass],[3.919,.393,pearl],[4.29,.072,teak]],7,M.wood);
      seed(pier,0,3.596,0,.431,.379,.401,0xffd778,M.light,8);
      for(const d of both)for(const t of both){
        const a=[4.534*d,8.514,t*4.126],b=[1.178*d,16.531,t*2.627];
        beam(hall,a,b,.141,teak);
      }
    }
    const pass=walkway(m.at(0,0,-1.486,PI/2),world,4.377,7.595,2.389,4);
    for(let i=0;i<8;i++){
      const f=pass.at(0,0,(i-3.5)*.995);
      const point=(a,z)=>[2.132*cos(a),1.527+2.446*sin(a),z];
      for(const s of both){
        post(f,s*2.13,0,0,1.563,.108,pearl);
        if(i!==7)f.quad([s*2.131,0,0],[s*2.131,0,.995],[s*2.131,1.532,.995],
          [s*2.131,1.532,0],ocean,M.glass);
      }
      for(let j=0;j<12;j++){
        const a=j*PI/12,b=a+PI/12;
        beam(f,point(a,0),point(b,0),.093,pearl,M.metal);
        if(i!==7)f.quad(point(a,0),point(b,0),point(b,.995),point(a,.995),j%3===0?0x1e8294:lagoon,M.glass);
      }
    }
    const plaque=m.at(0,7.833,5.163);
    plaque.box(0,.686,0,11.98,2.343,.436,ocean,M.paint);
    relief(plaque.at(.173,-.017,.222),"MALDIVES",1.397,pearl,M.paint,.974);
    for(const s of both){
      plaque.box(0,.688+1.094*s,.072,12.129,.201,.451,brass,M.metal);
      beam(plaque,[s*4.26,1.83,0],[s*4.26,9.518,-1.174],.067,brass,M.metal);
      beam(plaque,[s*5.464,-.432,0],[s*5.746,-5.653,-.446],.131,brass,M.metal);
    }
    manta(m.at(0,17.74,-1.476),18.716,true);
    dhoni(m.at(-.46,0,14.57,1.331),world,.932,0xb85a2c,false);
    // Two hanging shell lanterns turn on their own cables below the
    // far tips. Each centre wire stays in the articulation axis.
    for(const s of both){
      const f=m.at(s*16.085,20.981,-2.706);
      const lantern=world.move(f,t=>[0,0,0,.23*sin(t*.71),.097*cos(1.37*t+s),.084*sin(1.63*t)]);
      post(lantern,0,0,-7.111,.264,.059,brass,M.metal);
      lantern.turn([[-8.248,.064,brass],[-7.867,.56,brass],[-7.71,.789,white],
        [-6.81,.573,linen],[-6.483,.219,brass]],9,M.metal);
      seed(lantern,0,-7.364,0,.847,.761,.852,0xffe399,M.light,9);
      for(let j=0;j<9;j++){
        const b=lantern.at(0,0,0,j*TAU/9);
        beam(b,[0,-6.56,.316],[0,-7.33,.839],.053,teak);
        beam(b,[0,-7.33,.839],[0,-8.007,.422],.053,teak);
      }
    }
  }

  function palm(m,q,h,r){
    const row=(t,w,c)=>[t*h,w,c,t*t*h*.219,0,.965];
    m.turn([row(-.044,.472,teak),row(.121,.313,bamboo),row(.35,.252,teak),
      row(.672,.263,bamboo),row(.959,.234,0x927739),row(1,.398,sage)],7,M.wood,false);
    const tuft=m.at(.219*h,h,0);
    for(let j=0;j<11;j++){
      const f=tuft.at(0,0,0,2.39996*j);
      const drop=q(-.63,.69),l=r*q(.69,1.11),c=tint(j%2?0x45892a:0x89ae2a,q(.823,1.118));
      const p=(u,v)=>[v*l,l*(1.189*u*(1-u)+drop*u-.417*abs(v)),l*u];
      for(let i=0;i<6;i++)for(const s of both){
        const a=i/6,b=a+1/6,w=.14*sin(PI*(a+.081));
        f.tri(p(a,0),p(b,s*w),p(b,0),c,50);
        f.tri(p(a,0),p(a+.072,s*w*.86),p(b,s*w),tint(c,.87),50);
      }
    }
    for(let i=0;i<4;i++)seed(tuft,.332*sin(i*1.87),-.287,.32*cos(i*1.87),.176,.287,.184,
      i%2?0x78652f:0x807934,M.leaf,5);
  }
  function anemone(m,q,world,h,c,a){
    const w=h*.263;
    m.turn([[-.173,w*1.43,0x614d43],[h*.18,w*1.317,0xb14f6e],
      [h*.567,w*.849,tint(c,.74),w*.176],[h*.889,w*1.09,c],
      [h,w*1.17,tint(c,1.16)]],10,M.matte);
    const head=m.at(0,h-.071,0);
    const g=world?world.move(head,t=>[0,0,0,.113*sin(t*1.171),.033*sin(t+a),.121*sin(1.2*t+a)]):head;
    for(let j=0;j<12;j++){
      const arm=g.at(0,0,0,j*TAU/12),r=w*q(.838,1.197),y=q(.93,1.86)*r;
      const p=[0,-.078,r*.458],u=[.246*r,.729*y,r*1.278],tip=[0,y,1.722*r];
      arm.rod(p,u,.345*r,.183*r,c,M.matte,5);
      arm.rod(u,tip,.189*r,.121*r,tint(c,1.24),M.matte,5);
      seed(arm,...tip,.208*r,.26*r,.226*r,j%2?aqua:0xdbf8ab,M.light,4);
    }
    seed(g,0,.478*w,0,w*.71,w*.646,w*.71,0xffb52e,M.matte,7);
  }
  function bungalow(m,w,d,roof){
    m.box(0,1.917,0,w,3.842,d,0xc1894f,M.wood);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI/2),z=(j%2?w:d)*.5;
      for(const s of both)windowBay(f,s*(j%2?d:w)*.269,1.942,z+.031,1.49,2.14,teak,lagoon);
    }
    ledge(m,0,1.471,d*.5+.024,1.383,2.961,.104,teak,M.wood);
    for(let j=0;j<6;j++){
      const f=1-.143*j;
      hip(m,0,3.781+j*.435,0,(w+1.324)*f,(d+1.486)*f,2.981*f,w*.39*f,j%2?roof:tint(roof,.894),M.wood);
    }
    m.box(0,6.841,0,w*.248,.156,.224,teak,M.wood);
  }
  function atolls(m,q,i,world){
    const h=[1.06,1.24,.878,1.54,1.349][i];
    const g=atlas.pad(m.at(0,0,-1.45),q,world,{r:12.928,h,ratio:.715,kind:"sand",top:0xffe3af,color:0xe4c074});
    const bloom=(x,z,r,c,motion=false)=>anemone(g.at(x,0,z),q,motion?world:null,r,c,i*.743);
    if(i===0){
      bloom(-4.42,1.13,5.28,lagoon,true);
      bloom(.29,3.97,3.48,0xce436b);
      bloom(5.1,1.047,4.528,0x7d50ad);
      palm(g.at(-1.07,0,-3.427,-1.291),q,11.77,4.328);
      palm(g.at(2.518,0,-3.852,.096),q,8.936,3.71);
    }else if(i===1){
      bloom(-6.919,.287,4.19,0x942f71,true);
      bloom(7.097,-.638,3.539,lagoon);
      const hut=g.at(-.09,0,-1.689,-.147);
      bungalow(hut,6.94,5.87,0x99713e);
      const deck=walkway(m.at(0,0,7.67),world,4.69,8.344,h+.118,5);
      for(const s of both)ropeRail(deck.at(s*2.318,0,.109,PI/2),8.118,4);
      adult(deck.at(-.173,0,2.69),1.732,orange);
    }else if(i===2){
      bloom(-6.421,.266,4.918,0xc8446b);
      bloom(5.667,-1.244,3.178,lagoon,true);
      palm(g.at(-.27,0,-3.931,.129),q,10.761,3.289);
      dhoni(m.at(-.219,0,9.656,1.48),world,.923,lagoon);
    }else if(i===3){
      bloom(-7.281,-.297,3.117,lagoon);
      bloom(6.521,1.024,4.483,0x7254ae);
      const b=g.at(-.219,0,-1.473,-.082);
      for(const s of both){
        beam(b,[s*4.187,0,0],[s*3.23,6.17,0],.217,teak);
        beam(b,[s*3.141,4.793,0],[s*2.033,6.041,0],.117,bamboo);
      }
      beam(b,[-4.167,6.034,0],[4.167,6.034,0],.217,bamboo);
      const chair=world.move(b.at(0,6.034,0),t=>[0,0,0,0,.39*sin(1.452*t)]);
      for(const s of both)post(chair,s*1.319,0,-4.917,0,.067,linen,M.fabric);
      chair.box(0,-4.874,0,3.171,.227,1.148,teak,M.wood);
      palm(g.at(-4.289,0,-4.393,2.22),q,11.638,3.287);
      palm(g.at(2.389,0,-3.192,.234),q,10.647,3.764);
    }else{
      bloom(-4.13,-1.113,5.471,0x7550bc,true);
      bloom(.673,3.124,3.216,lagoon);
      bloom(6.031,-.827,4.394,0xd5476b);
      const pier=walkway(m.at(-5.96,0,6.881),world,4.716,7.078,h+.29,4);
      for(const s of both)for(const t of both)post(pier,s*2.074,1.613*t,0,3.309,.119,bamboo);
      hip(pier,0,3.27,0,5.316,4.197,2.519,2.336,0xb7883e,M.wood);
      adult(pier.at(1.126,0,1.761),1.686,chili);
      adult(pier.at(.123,0,-.974),1.791,blue);
      pier.ladder(0,3.637,-2.41,.03,sun);
    }
    for(let j=0;j<7;j++){
      const a=PI*j/6;
      crown(g,q,8.639*cos(a),.786,-4.437*sin(a),1.396,1.239,j%2?green:sage,5);
    }
  }
  atlas.add("maldives",{main:reefHouse,shore:atolls,emblem:dolphin,barrier:mantaBuoy,
    view:{distance:68,x:3.74}});

  // Stone Town. A limewashed spice hall behind the sea wall combines
  // a roof terrace, carved shop fronts and two projecting teak galleries.
  const coral=0xe6bc87,cream=0xffedc4,indigo=0x304668,cinnamon=0x954724;
  function star(m,x,y,z,r,c,n=8){
    for(let i=0;i<n;i++){
      const point=(u,w)=>[x+w*cos(u*TAU/n),y+w*sin(u*TAU/n),z];
      const a=point(i,r),b=point(i+.5,r*.517),d=[x,y,z+.046];
      m.tri(d,a,b,c,M.metal);
      m.tri(d,b,point(i+1,r),tint(c,.73),M.metal);
    }
  }
  function carved(m){
    arch(m,0,.03,.021,3.98,5.542,cream,ebony,.316,.25,13);
    for(const s of both){
      const f=m.at(s*.891,0,.066);
      ledge(f,0,1.767,.016,1.716,3.519,.094,teak,M.wood);
      for(let j=0;j<7;j++){
        const x=(j-3)*.233;
        face(f,x,1.768,.124,.211,3.398,j%2?0x603218:0x7f411b,M.wood);
      }
      for(const x of [-.586,.586]){
        for(let i=0;i<5;i++){
          const y=.437+i*.641;
          f.rod([x,y,.11],[x,y,.317],.101,.027,brass,M.metal,6,true);
        }
      }
      for(const y of [.196,1.806,3.299])ledge(f,0,y,.131,1.741,.121,.089,bamboo,M.wood);
      f.rod([0,2.185,.147],[0,2.183,.349],.188,.141,ebony,M.metal,9,true);
      star(f,0,2.183,.359,.176,brass);
      post(m,s*1.871,.189,0,3.73,.131,bamboo);
      for(let j=0;j<8;j++)star(m,s*2.114,.328+j*.447,.353,.171,brass,5);
    }
    ledge(m,0,1.788,.249,.163,3.634,.142,teak,M.wood);
    ledge(m,0,3.587,.143,3.953,.208,.101,brass,M.metal);
    for(let i=0;i<11;i++){
      const a=i*PI/10;
      beam(m,[0,3.666,.147],[1.783*cos(a),3.657+1.732*sin(a),.156],.072,brass);
    }
  }

  function balcony(m,w,h,c,rich){
    m.box(0,.039,0,w,.349,2.317,teak,M.wood);
    m.box(0,.298,1.029,w+.163,.239,.371,c,M.wood);
    m.box(0,1.364,1.073,w+.074,.166,.193,cream,M.wood);
    m.box(0,h,1.06,w+.1,.289,.264,teak,M.wood);
    const n=rich?7:4,dx=w/n;
    for(let j=0;j<=n;j++){
      const x=-w*.5+j*dx;
      m.box(x,.837,1.066,.099,1.139,.173,c,M.wood);
      if(j===n)continue;
      for(const s of both){
        beam(m,[x+.044,.838+s*.399,1.081],[x+dx-.034,.838-s*.399,1.084],.049,c,M.wood,4);
        const mid=x+dx/2;
        beam(m,[mid,h-.611,1.056],[mid+s*dx*.49,h-.187,1.071],.059,cream,M.wood,4);
      }
      if(rich)star(m,x+dx/2,.854,1.142,.177,brass,5);
    }
    for(const s of both){
      const x=s*(w/2-.121);
      const f=m.at(x,0,1.04);
      f.turn([[0,.171,teak],[1.387,.153,c],[1.584,.249,cream],[1.729,.147,c],
        [h-.691,.137,c],[h-.53,.183,brass],[h-.129,.281,cream]],6,M.wood,false);
      beam(m,[x,1.446,1.04],[x-s*.096,h-.587,1.02],.061,c);
      beam(m,[x,-1.043,-1.131],[x,-.147,1.041],.132,teak);
      beam(m,[x,h-1.071,1.066],[x-s*.991,h-.181,1.072],.093,c);
      for(const y of [.794,1.34])m.box(x,y,0,.139,.11,2.136,teak,M.wood);
    }
  }
  function shutters(m,x,y,w,h,c){
    ledge(m,x,y,.028,w+.25,h+.312,.126,cream,stucco);
    face(m,x,y,.167,w,h,ocean,51);
    ledge(m,x,y-h/2,.036,w+.436,.167,.286,coral,stucco);
    for(const s of both){
      const a=m.at(x+s*w*.268,y,.231,s*.417);
      a.box(0,0,0,w*.423,h*.907,.097,c,M.wood);
      for(let j=0;j<8;j++)face(a,0,(j-3.5)*h*.096,.067,w*.37,.071,tint(c,.582),M.wood);
    }
    for(let i=-1;i<=1;i++)face(m,x+i*w*.33,y+h*.436,.406,w*.271,.183,[chili,aqua,sun][i+1],M.glass);
  }

  function dial(m,world){
    for(const [z,r,c,mat]of [[.13,2.23,brass,M.metal],[.241,2.119,iron,M.metal],[.314,1.937,pearl,M.paint]])
      m.rod([0,0,z-.193],[0,0,z],r,r,c,mat,24,true);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      beam(m,[1.488*cos(a),1.488*sin(a),.351],[1.818*cos(a),1.818*sin(a),.351],
        j%3?.052:.096,iron,M.metal,4);
    }
    for(let j=0;j<2;j++){
      const angle=j?-.74:1.291,r=j?1.646:1.074;
      const origin=m.at(0,0,.401+j*.089);
      const hand=world?world.move(origin,t=>[0,0,0,0,0,-t*(j?1:.08333)*PI/30]):origin;
      hand.rod([-.218*sin(angle),-.218*cos(angle),0],[r*sin(angle),r*cos(angle),0],
        j?.087:.119,.063,j?chili:indigo,M.metal,5,true);
    }
    seed(m,0,0,.541,.226,.221,.111,brass,M.metal,7);
  }
  function clocktower(m,world){
    m.box(0,4.553,0,5.461,9.264,5.46,cream,stucco);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI/2).at(0,0,2.746);
      dial(f.at(0,6.401,.062),!j?world:null);
      for(const s of both){
        arch(f,s*1.101,.333,.04,1.519,3.118,coral,green,.167,.147,8);
        f.box(s*2.482,4.49,.093,.316,9.026,.317,coral,ashlar);
      }
      for(const y of [.252,3.793,8.94])f.box(0,y,.091,5.941,.334,.46,pearl,stucco);
      for(let i=-2;i<=2;i++)f.box(i*1.079,9.405,.074,.474,.789,.267,cream,stucco);
    }
    hip(m,0,9.177,0,6.142,6.142,3.269,3.031,0x35636c,M.metal);
    m.turn([[12.193,.578,brass],[12.52,.343,brass],[13.74,.083,brass]],9,M.metal);
    seed(m,0,12.96,0,.313,.37,.31,sun,M.metal,7);
  }

  function awning(m,w,d,c){
    for(let j=0;j<9;j++){
      const x=w*(j/9-.5),u=x+w/9,col=j%2?cream:c;
      const p=(x,z)=>[x,-.251*z-.416*sin(PI*z/d),z];
      for(let i=0;i<6;i++){
        const v=d*i/6,t=d*(i+1)/6;
        m.quad(p(x,v),p(x,t),p(u,t),p(u,v),col,M.fabric);
      }
      m.tri(p(x,d),[(x+u)/2,-.25*d-.492,d],p(u,d),col,M.fabric);
    }
    beam(m,[-w*.51,0,0],[w*.51,0,0],.086,teak);
    beam(m,[-w*.51,-.25*d,d],[w*.51,-.25*d,d],.084,teak);
  }

  function hamper(m,r,fruit){
    const row=(y,w,c)=>[y*r,w*r,c];
    m.turn([row(.013,.632,teak),row(.084,.723,teak),row(.353,.887,bamboo),
      row(.763,.984,0xca8d53),row(.884,1.06,linen),row(.966,1.011,teak)],12,M.wood,false);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      beam(m,[.651*r*cos(a),.044*r,.651*r*sin(a)],[1.014*r*cos(a),.926*r,1.014*r*sin(a)],.034*r,teak,M.wood,4);
    }
    if(fruit){
      for(let i=0;i<15;i++){
        const a=i*2.39996,u=i<9?.741:i<14?.461:0;
        const x=r*u*cos(a),z=r*u*sin(a),y=r*(i<9?1.03:i<14?1.336:1.59);
        const c=[sun,chili,0x73962a,orange][i%4];
        seed(m,x,y,z,.259*r,.299*r,.254*r,c,M.matte,5);
        if(i>7)m.tri([x,y+.259*r,z],[x+.343*r,y+.449*r,z],[x+.164*r,y+.207*r,z+.133*r],green,50);
      }
    }
  }
  function fruitBuoy(m){
    m.turn([[.018,2.69,ocean],[.492,3.21,brass],[.863,2.794,linen]],12,M.metal);
    hamper(m.at(0,.841,0),3.99,true);
    const p=a=>[3.872*cos(a),4.161+5.23*sin(a),0];
    for(let i=0;i<16;i++)beam(m,p(i*PI/16),p((i+1)*PI/16),.219,teak,M.wood,6);
  }
  function spiceStall(m,c,mode){
    m.box(0,.491,0,4.641,.957,1.937,teak,M.wood);
    m.box(0,.992,0,4.852,.238,2.051,bamboo,M.wood);
    face(m,0,.571,.99,4.331,.483,c,M.fabric);
    for(let i=-1;i<=1;i++){
      const color=[sun,chili,0x976438,0xa84825,0xdb862a][i+mode+1];
      const bowl=m.at(1.47*i,1.109,0);
      bowl.turn([[0,.458,teak],[.44,.647,bamboo],[.483,.654,brass],
        [.534,.61,color],[.84,.388,color],[1.163,.041,tint(color,1.171)]],8,M.sand,false);
      star(m,i*1.536,.56,1.008,.176,linen,6);
    }
    for(const s of both)post(m,s*2.257,-.489,0,3.637,.077,teak);
    awning(m.at(0,3.656,-.576),4.999,1.904,c);
    adult(m.at(-.197,0,-1.311,.448),1.674,c);
  }

  function souk(m,q,world){
    const g=atlas.pad(m,q,world,{r:20.823,h:2.367,ratio:.756,kind:"quay",color:0x936643,top:0xceaa73});
    const hall=g.at(0,0,-2.337);
    hall.box(0,6.993,0,26.279,14.01,12.127,0xecc78d,stucco);
    hall.box(0,.641,0,26.472,1.348,12.368,0xbd8661,ashlar);
    for(const y of [5.451,9.684,13.936]){
      hall.box(0,y,0,26.91,.307,12.767,pearl,stucco);
      hall.box(0,y-.213,0,26.637,.11,12.489,teak,M.wood);
    }
    for(let j=0;j<4;j++){
      const side=j%2===1,front=j===0,w=side?12.098:26.271;
      const faceFrame=hall.at(0,0,0,j*PI/2).at(0,0,side?13.167:6.087);
      for(let i=0;i<(side?7:14);i++){
        const x=w*((i+.5)/(side?7:14)-.5);
        faceFrame.box(x,14.568,0,.723,1.169,.409,cream,stucco);
        faceFrame.box(x,15.151,0,.821,.166,.524,coral,stucco);
      }
      faceFrame.box(0,14.334,0,w+.022,.587,.42,cream,stucco);
      const count=side?3:5;
      for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*w/count;
        const f=faceFrame.at(x,0,0);
        if(!i||i===count-1)f.box(.016,2.617,.072,side?4.04:5.226,5.197,.163,coral,stucco);
        if(!side&&i===2)carved(f.at(0,0,.123));
        else arch(f,0,0,.181,side?2.871:3.882,4.803,cream,i%2?teak:green,.223,.201,7);
        for(let j=0;j<2;j++){
          shutters(f,0,7.547+4.239*j,side?1.872:2.131,2.698,(i+j)%2?green:0x147470);
          if(front)balcony(f.at(0,5.449+4.226*j,1.384),w/count-.041,4.212,j?0x367b70:0x643a21,!j);
        }
      }
    }
    for(const s of both){
      const gallery=hall.at(0,0,0,s===1?0:PI).at(0,0,6.218);
      const roof=gallery.at(0,14.151,.786);
      hip(roof,0,0,0,26.908,3.614,.879,1.899,0x98442b,M.metal);
      for(let i=0;i<6;i++){
        const x=(i-2.5)*5.243;
        gallery.box(x,2.688,2.213,.336,5.374,.341,teak,M.wood);
        gallery.box(x,.492,2.217,.55,1.021,.563,coral,ashlar);
        if(s<0)gallery.box(x,9.814,2.214,.427,9.484,.414,teak,M.wood);
      }
      if(s===-1){
        for(const y of [5.421,9.702]){
          gallery.box(0,y,1.338,26.778,.331,2.731,teak,M.wood);
          ropeRail(gallery.at(0,y+.151,2.56),26.436,24,teak);
        }
      }
    }
    clocktower(hall.at(.043,14.041,-.66),world);
    for(const s of both){
      const side=hall.at(8.372*s,14.034,-1.29);
      side.turn([[-.063,2.438,cream],[1.484,2.428,coral],[1.937,2.531,cream],
        [2.251,2.63,lagoon],[3.327,2.287,green],[4.225,1.429,0x147470],[4.918,.13,brass]],14,M.metal);
      for(let j=0;j<14;j++){
        const f=side.at(0,0,0,j*TAU/14);
        face(f,0,.948,2.411,.61,.831,green,51);
        beam(f,[0,2.172,2.549],[0,3.319,2.291],.06,brass,M.metal);
        beam(f,[0,3.319,2.291],[0,4.263,1.431],.06,brass,M.metal);
        beam(f,[0,4.263,1.431],[0,4.923,.13],.06,brass,M.metal);
      }
    }
    const sign=hall.at(0,6.631,9.048);
    sign.box(0,0,0,11.882,2.377,.345,0x284536,M.wood);
    relief(sign.at(.136,-.643,.188),"ZANZIBAR",1.381,linen,M.metal,1.036);
    for(const s of both)sign.box(0,1.102*s,0,12.107,.145,.427,brass,M.metal);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*5.811+(j<2?-1.693:1.693),z=j%3?9.877:8.489;
      spiceStall(g.at(x,0,z,j%3?0:-Math.sign(x)*.161),[chili,lagoon,orange,indigo][j],j%3);
    }
    for(const s of both){
      const f=g.at(1.365*s,0,7.601);
      hamper(f,.688,true);
      const det=hall.at(9.356*s,5.306,8.353);
      const light=world.move(det,t=>[0,0,0,.43*cos(t*.935),.117*sin(t*1.33+s),.187*sin(1.613*t)]);
      post(light,0,0,-.725,0,.037,brass,M.metal);
      light.turn([[-1.668,.093,brass],[-1.416,.463,brass],[-.951,.467,linen],[-.713,.167,brass]],6,M.metal,false);
      for(let i=0;i<6;i++){
        const cut=light.at(0,0,0,i*TAU/6);
        face(cut,0,-1.181,.413,.303,.354,0xffd68c,M.light);
      }
      adult(g.at(.568*s,0,10.744,-.769*s),1.69,s===1?orange:blue);
      adult(g.at(13.831*s,0,6.421,-.874*s),1.73,s===1?indigo:chili);
    }
    const quay=g.at(0,0,13.676);
    quay.ladder(1.863,1.724,-2.701,0,teak);
    for(const s of both)ropeRail(quay.at(s*5.91,0,-.06),6.37,5);
    dhoni(m.at(-12.64,0,13.764,.847),world,.804,chili);
  }

  function bud(m,r,n=5){
    m.turn([[-.129*r,.086*r,green],[.374*r,.117*r,0xa64122],[.829*r,.223*r,chili],
      [1.029*r,.248*r,0xf26c39],[1.108*r,.186*r,0x812d26]],n,M.matte);
    seed(m,0,1.135*r,0,.186*r,.169*r,.189*r,linen,M.matte,n);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      f.tri([-.147*r,.861*r,.144*r],[.157*r,.882*r,.14*r],[0,1.303*r,.326*r],chili,M.matte);
    }
  }
  function leaf(m,w,h,c){
    const base=[0,0,0],tip=[0,h,w*1.22],rib=[0,h*.539,w*.174];
    for(const s of both){
      const p=[s*w,h*.478,w*.457];
      m.tri(base,p,rib,c,50);
      m.tri(p,rib,tip,tint(c,1.163),50);
    }
  }
  function cloves(m){
    m.turn([[.025,2.369,teak],[.416,2.793,brass],[.741,2.224,linen],[.966,1.269,green]],10,M.metal);
    for(let j=0;j<5;j++){
      const a=j*2.39996,x=j?2.36*cos(a):0,z=j?2.29*sin(a):0;
      const y=j?3.281+.321*j:6.443;
      m.rod([0,.738,0],[x,y,z],.314,.216,green,M.wood,6);
      bud(m.at(x,y,z),j?2.489:2.792,7);
      const f=m.at(.179*x,1.074,.243*z,a+.293);
      leaf(f,1.577,3.913,j%2?sage:green);
    }
  }

  function cloveTree(m,q,h,c){
    const trunk=[.037*h,.552*h,0];
    m.rod([0,-.268,0],trunk,.053*h,.026*h,teak,M.wood,7);
    for(let j=0;j<5;j++){
      const a=j*2.4,v=.582+.097*j;
      const x=.187*h*cos(a),z=.188*h*sin(a),p=[x,h*v,z];
      m.rod(trunk,p,.023*h,.011*h,bamboo,M.wood,5);
      crown(m,q,...p,.221*h,.211*h,tint(c,q(.862,1.134)),6);
      for(let i=0;i<2;i++){
        const f=m.at(1.742*x,h*(v-.086),1.743*z,a+1.62);
        bud(f.at((i-.5)*.394,0,.182*i),q(.549,1.028),4);
        leaf(f.at(0,.521,0,i*PI),.249,.86,0x81a532);
      }
    }
  }
  function egret(m,r,world){
    const p=(x,y,z)=>[x*r,y*r,z*r];
    for(const s of both){
      const knee=p(s*.069,.373,-.167);
      beam(m,p(s*.071,0,.033),knee,.018*r,iron);
      beam(m,knee,p(s*.089,.765,.015),.026*r,iron);
      for(const d of both)beam(m,p(s*.071,.012,.014),p(s*.071+d*.052,.009,.167),.012*r,sun);
    }
    seed(m,0,.752*r,.036*r,.217*r,.251*r,.471*r,white,M.matte,7);
    for(const s of both)seed(m,s*.134*r,.747*r,-.046*r,.097*r,.169*r,.444*r,pearl,M.matte,6);
    const neck=m.at(0,.827*r,.343*r);
    const head=world?world.move(neck,t=>[0,0,0,.603*sin(t*.71),.172+.327*sin(t*1.478)]):neck;
    const points=[[0,0],[.22,.044],[.316,-.159],[.513,-.189],[.687,-.061]];
    head.turn(points.map(([y,z],i)=>[y*r,(.106-i*.01)*r,white,0,z*r]),7,M.matte);
    seed(head,0,.698*r,.04*r,.118*r,.119*r,.177*r,white,M.matte,7);
    for(const s of both)seed(head,s*.082*r,.728*r,.141*r,.031*r,.031*r,.034*r,iron,M.glass,4);
    head.rod(p(0,.711,.142),p(0,.659,.629),.068*r,.008*r,sun,M.matte,6,true);
  }

  function spiceCoast(m,q,i,world){
    const h=[1.427,2.092,1.226,2.373,1.472][i];
    const g=atlas.pad(m.at(0,0,-1.496),q,world,{r:13.373,h,ratio:.801,
      kind:i===2?"sand":"rock",top:i===2?0xf9cf94:0x949141,color:0xbb905e});
    const tree=(x,z,a,l)=>cloveTree(g.at(x,0,z,a),q,l,i%2?0x4e7937:0x33753a);
    if(i===0){
      tree(-5.962,-1.237,.318,9.513);
      tree(.217,-3.427,-.371,12.286);
      tree(6.639,.082,.644,8.284);
      for(const s of both){
        egret(g.at(2.967*s,0,4.427,-s*.894),1.638,s===1?world:null);
        const box=g.at(1.137*s,0,1.836,-.147*s);
        box.box(0,.431,0,1.789,.82,1.676,teak,M.wood);
        for(let j=0;j<4;j++)box.box(0,.261+j*.193,0,1.926,.133,1.843,bamboo,M.wood);
        seed(box,0,.866,0,.854,.229,.863,chili,M.matte,7);
      }
    }else if(i===1){
      tree(-6.377,-1.406,-.147,10.168);
      tree(5.413,-1.872,-.322,8.915);
      const dryer=g.at(0,0,2.482,.071);
      for(const s of both){
        const tray=dryer.at(2.717*s,0,0);
        for(const x of [-2.129,2.129])for(const z of both)post(tray,x,z,0,1.226,.114,teak);
        tray.box(0,1.262,0,4.878,.24,2.791,teak,M.wood);
        tray.box(0,1.419,0,4.653,.093,2.49,s===1?cinnamon:chili,M.wood);
        for(let j=0;j<9;j++)tray.box((j-4)*.507,1.481,0,.043,.039,2.48,linen,M.wood);
      }
      adult(g.at(-1.436,0,.693),1.746,orange);
      egret(g.at(6.486,0,3.829,-.381),1.736,world);
    }else if(i===2){
      tree(-6.67,.074,-.163,9.121);
      tree(1.691,-2.628,-.581,8.12);
      palm(g.at(6.528,0,-2.482,-1.127),q,10.499,3.418);
      dhoni(m.at(-.761,0,9.114,1.357),world,.841,bamboo);
      egret(g.at(-1.054,0,4.224,.641),1.491,null);
    }else if(i===3){
      tree(-6.084,-1.082,.141,7.292);
      tree(6.282,-.376,1.707,8.377);
      const gate=g.at(.046,0,-.617,.097);
      gate.box(0,3.416,-1.325,7.589,6.879,3.772,coral,stucco);
      gate.box(0,6.94,-1.339,8.073,.407,4.177,cream,stucco);
      carved(gate.at(0,0,.583));
      for(let j=0;j<7;j++)gate.box((j-3)*1.13,7.479,.233,.631,.994,.651,coral,stucco);
      egret(g.at(-3.771,0,4.531,1.16),1.61,world);
    }else{
      tree(-5.74,-2.928,.372,9.787);
      tree(4.079,-3.22,.218,11.81);
      const market=g.at(-1.966,0,2.17,-.278);
      spiceStall(market,0x157868,1);
      hamper(g.at(2.259,0,3.731),.884,true);
      egret(g.at(6.623,0,3.317,-.892),1.63,world);
    }
    for(let j=0;j<10;j++){
      const a=PI*j/9;
      const rock=g.at(8.771*cos(a),-.281,-5.921*sin(a),j*.741);
      rock.turn([[-.46,1.016,0x745f47],[.581,1.281,0xad884f],
        [q(.847,1.817),.617,0xc0ad77,.394]],6,rubble,false);
    }
  }
  atlas.add("zanzibar",{main:souk,shore:spiceCoast,barrier:fruitBuoy,emblem:cloves,
    view:{distance:71,x:1.381,angle:-.518}});
})();
