(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,mix,tint,palm,forms:{orb,ring}}=k;
  const {atlas,both,adult,face,ashlar,stucco,relief}=k.shore;
  const {sin,cos,PI,abs,pow}=Math;
  const ivory=0xfff8dd,white=0xfafdfb,bronze=0x9e562b,gold=0xfcb94c,teak=0xad6843;
  const navy=0x15344f,lagoon=0x116c71,blue=0x1164ae,red=0xe7382b,steel=0xc4d2d7;
  const line=(m,a,b,r=.04,c=steel,mat=M.metal)=>m.rod(a,b,r,r,c,mat,5);

  // The nacre is lit from inside. Its horizon picks up the lagoon, and the
  // lower hemisphere reflects the pink lining. Two small glints follow the
  // curvature of the globe instead of sitting on a tangent plane.
  function pearl(m,r,detail) {
    const n=detail?44:12,rows=detail?24:7;
    const point=(a,b,h,c)=>{
      const x=sin(a)*cos(b),y=sin(b),z=cos(a)*cos(b);
      if(!c){
        const shade=.5+.5*cos(8*y+3*x+.68*sin(6*z+5*x));
        const opal=mix(0xffc7cf,0x71c8d6,shade);
        const sheen=.5+.5*sin(2.7*x-2*y+2*z);
        const pool=pow(Math.max(0,1-abs(y+.32+.07*sin(5*x))*.96),4);
        c=mix(mix(0xfaf6df,opal,.25+.54*sheen),0x526191,pool*.58);
        c=tint(c,.661+.21*y-.12*x+.071*z);
      }
      return [x*h,y*h,z*h,c];
    };
    const bands=Array.from({length:rows+1},(_,j)=>
      Array.from({length:n},(_,i)=>point(-TAU*i/n,3.068*(j/rows-.5),r)));
    m.skin(bands,M.light);
    for(const s of both)m.cap(s<0?bands[0]:bands[rows],[0,s*r,0,s<0?0xb58a97:ivory],M.light,s<0);
    if(!detail)return;
    for(const [a,b,w,h] of [[-.286,.219,.12,.157],[-.105,.328,.032,.048],[.59,-.41,.033,.019]]){
      const p=t=>point(a+w*cos(t),b+h*sin(t),1.004*r,white);
      const center=point(a,b,1.005*r,white);
      for(let j=0;j<20;j++)m.tri(center,p(j*TAU/20),p((j+1)*TAU/20),white,M.light);
    }
  }

  // Both valves share the hinge. Each transverse section walks along the
  // scalloped inner lining and returns on the thicker, darker outer shell.
  // The throat is narrow, the flutes fan out and the lip curls back.
  function valve(m,h,upper,color,detail) {
    const ribs=detail?13:7,n=ribs*(detail?6:3),steps=detail?13:4;
    const row=(t,i,inside)=>{
      const u=i/n,a=2.49*(u-.5),crest=.5-.5*cos(TAU*ribs*u);
      const wave=sin(PI*t),wide=t*(.96+.04*crest);
      const f=wide*(.18+.82*cos(a)),x=.879*wide*sin(a);
      const flute=(.037*crest+.007*cos(a*3.1))*t;
      const arc=upper?-.206*wave+.17*t*pow(a/1.26,2)-.026*t:
        .023*t+.018*t*t-.099*wave+.141*a*a*t;
      const thickness=inside?0:.026+.012*wave;
      const lip=arc+flute-thickness;
      const heat=pow(t,1.62);
      const lining=mix(color,0xffebce,.117+.28*wave+.38*crest);
      const outside=mix(color,0xffdcc6,.52*crest+.21*heat);
      const c=tint(inside?lining:outside,(.72+.28*crest+.107*t)*(1+.056*cos(31*t+a)));
      return upper?[h*x,h*f,h*lip,c]:[h*x,h*lip,.823*h*f,c];
    };
    const section=t=>{
      const a=[],b=[];
      for(let i=0;i<=n;i++){
        const j=upper?n-i:i;
        a.push(row(t,j,true));
        b.unshift(row(t,j,false));
      }
      return [...a,...b];
    };
    const layers=Array.from({length:steps+1},(_,i)=>section(.043+.957*i/steps));
    m.skin(layers,M.paint);
    for(const j of [0,steps]){
      const arc=layers[j];
      for(let i=0;i<n;i++)m.quad(arc[i],arc[i+1],arc[2*n-i],arc[2*n+1-i],
        j?mix(ivory,color,.18):bronze,M.paint);
    }
    if(!detail)return;
    // A continuous mother-of-pearl rim and tapering gold inlays.
    for(let i=0;i<n;i++)line(m,row(1,i,true),row(1,i+1,true),.139,ivory,M.light);
    for(let j=0;j<ribs;j++){
      const i=(j+.5)*n/ribs;
      for(let t=2;t<=steps;t++){
        const a=row(.043+.957*(t-1)/steps,i,true),b=row(.043+.957*t/steps,i,true);
        m.rod(a,b,.069+.058*t/steps,.078+.069*t/steps,t%5?gold:ivory,t%5?M.paint:M.light,5);
      }
    }
  }

  function clam(m,h,color) {
    valve(m,h,false,color,false);
    valve(m,h,true,color,false);
    pearl(m.at(0,.281*h,.432*h),.296*h,false);
    m.turn([[-.089*h,.257*h,0x82423e,0,.32*h,1.36],[-.042*h,.349*h,color,0,.32*h,1.21],
      [-.011*h,.28*h,0xd78f66,0,.32*h,1.14]],9,M.rock);
  }

  // Eroded coral shelf, wet strip, rising beach and a dry terrace.
  function cay(m,q,world,r,d,h,bend) {
    const n=29,phase=q(0,TAU);
    const points=Array.from({length:n},(_,i)=>{
      const a=TAU*i/n,s=.912+.05*sin(5*a+phase)+q(-.05,.05);
      return [s*cos(a),s*sin(a),q(.79,1.129),q(-.13,.14)];
    });
    const contour=(y,w,c,v)=>points.map(([x,z,b,e])=>[
      r*x*w,h*(y+v*e),d*(w*z+bend*x*x),tint(c,b)]);
    const wet=contour(.06,1,0xb99878,.32),sand=contour(.49,.893,0xf5c686,.71);
    const flat=contour(1,.733,0xffe6ae,0);
    m.skin([contour(-2.87,.94,0x364845,1),contour(-.1,.98,0x827561,.41),wet,
      contour(.28,.976,0xdbae77,.58),sand],M.rock,false);
    m.skin([sand,contour(.918,.805,0xefd09a,.53),flat],M.sand);
    m.cap(flat,[0,h,0,0xffecb0],M.sand);
    for(let i=0;i<n;i+=2){
      const [x,,z]=wet[i],a=m.at(.905*x,0,.9*z,i*2.08),w=q(.39,1.29);
      world.circle(a,1.58);
      a.turn([[-1,w*.97,0x685746],[w*.3,w,0xb6876b,0,0,.64],
        [w*.79,w*.72,0xffdfb8,w*.21,0,.69]],5,M.rock,false);
    }
    return m.at(0,h,0);
  }

  // Antler coral branches fork out of their parent's last two joints.
  function coral(m,q,h,c) {
    for(let j=-2;j<=2;j++){
      const x=j*.276,y=1-abs(x)*.63,z=q(-.21,.21);
      const a=[h*x*.76,h*y*.64,h*z];
      m.rod([0,-.078*h,0],a,.103*h,.065*h,tint(c,.61),M.rock,5);
      for(const s of both){
        const b=[h*(x+.126*s),h*(y+q(-.1,.137)),h*(z+s*.112)];
        m.rod(a,b,.068*h,.035*h,c,M.rock,5);
        m.rod(b,[b[0]+s*h*.032,b[1]+h*.125,b[2]],.036*h,.016*h,ivory,M.rock,5,true);
        if(s*j<0)continue;
        const bud=[b[0]+s*h*.102,b[1]+h*.046,b[2]-.086*h];
        m.rod(b,bud,.042*h,.029*h,tint(c,1.31),M.paint,4);
        m.rod(bud,[bud[0],bud[1]+h*.081,bud[2]],.029*h,.024*h,ivory,M.paint,4,true);
      }
    }
  }

  // The outrigger's crossbeams carry a slender asymmetric float to port.
  function launch(m,world) {
    const b=world.move(m,t=>[.16*sin(t*.71),0,.41*cos(.59*t),.057*cos(t*.62)],
      {length:7.7,beam:2.59,draft:.34});
    for(const [x,w,k,c] of [[0,.81,1,lagoon],[-2.06,.22,.52,teak]]){
      b.at(x,0,0).turn([[-.41*k,w*.49,0x432628,0,0,4.27],
        [.077*k,w*.88,c,0,0,4.93],[.51*k,w,ivory,0,0,5.25],
        [.63*k,.99*w,bronze,0,0,5.29],[.65*k,w*.85,teak,0,0,5.71]],12,M.wood,false);
    }
    for(const z of [-1.57,1.57]){
      b.box(-.61,.71,z,2.77,.16,.29,bronze,M.wood);
      line(b,[-1.28,.71,z],[-2.13,.269,z],.086,teak,M.wood);
      b.box(0,.84,z,.95,.092,.35,ivory,M.wood);
    }
    for(const z of [-2.35,.96]){
      b.rod([0,.66,z],[0,2.5,z],.055,.055,teak,M.wood,5);
    }
    for(let j=-4;j<=4;j++){
      const x=j*.193,y=2.59-.33*x*x;
      b.box(x,y,-.68,.199,.08,3.71,j%2?ivory:0xec5938,M.fabric);
    }
    adult(b.at(.07,.654,2.211,.29),1.62,0x14b7a3,ivory,-1);
    line(b,[.41,1.77,2.25],[1.14,-.25,2.01],.044,teak,M.wood);
  }

  // Raised circular colonnade. The mullions stand on the wall chord;
  // the outer arches and brass handrail are on the larger balcony radius.
  function pavilion(m,q,world){
    const deck=atlas.pad(m.at(0,0,-.61),q,world,{r:19.79,ratio:.756,h:1.75,kind:"deck"});
    const p=deck.at(0,0,-.97);
    p.turn([[0,11.46,0x776b56],[.24,11.56,ivory],[.54,10.94,bronze]],28,ashlar,false);
    const n=20,d=9.55,w=2*d*Math.tan(PI/n);
    for(let i=0;i<n;i++){
      const bay=p.at(0,0,0,TAU*i/n);
      const door=!(i%5);
      const glass=door?0x103246:mix(0x274448,0x4db8b5,q(.12,.83));
      bay.box(0,2.84,d-.098,w+.024,4.63,.196,glass,51);
      bay.box(0,4.49,d+.075,w,.11,.14,bronze,M.metal);
      bay.box(0,1.83,d+.106,.089,2.61,.14,door?gold:teak,M.wood);
      if(door){
        bay.box(0,3.3,d+.106,w,.143,.17,ivory,M.wood);
        for(const s of both)bay.box(s*.157,1.73,d+.216,.062,.77,.098,gold,M.metal);
      }else bay.box(0,.71,d+.081,w,.311,.38,ivory,stucco);
      const arch=bay.at(0,0,11.51);
      for(const s of both)line(arch,[s*1.67,3.31,0],[s*.14,5.03,0],.139,teak,M.wood);
      const post=bay.at(-.5*w,0,d);
      post.turn([[.414,.29,bronze],[.854,.285,ivory],[1.11,.167,bronze],
        [4.57,.156,teak],[4.83,.327,gold],[5.16,.338,bronze]],7,M.wood);
      const outer=bay.at(0,0,0,PI/n).at(0,0,11.65);
      outer.turn([[0,.358,lagoon],[.36,.349,gold],[.49,.21,ivory],
        [4.51,.157,ivory],[4.94,.43,lagoon],[5.17,.449,bronze]],8,stucco);
      if(i%5!==0){
        arch.box(0,.64,0,3.68,.091,.11,bronze,M.wood);
        arch.box(0,1,0,3.68,.12,.17,gold,M.metal);
        for(let l=-2;l<=2;l++)arch.box(l*.61,.48,0,.052,.96,.052,teak,M.wood);
      }
      if(!(i%2)){
        line(arch,[0,4.79,0],[0,4.33,0],.04,bronze);
        orb(arch,0,4.01,0,.28,.46,0xffb03f,M.light,1,8);
      }
    }
    p.turn([[4.961,11.931,bronze],[5.16,12.79,ivory],[5.37,12.91,lagoon],
      [5.66,12.49,0x209687],[5.76,12.23,gold],[6.71,10.34,lagoon],
      [6.91,9.97,ivory],[7.29,9.772,bronze]],48,M.paint,false);
    for(let i=0;i<36;i++){
      const e=p.at(0,0,0,i*TAU/36);
      line(e,[0,5.618,12.611],[0,6.977,9.952],.069,ivory,M.metal);
    }
    const root=p.at(0,8.48,-3.35),size=22.36;
    // The bronze axle stays fixed while the large upper fan slowly breathes.
    const lid=world.move(root,t=>[0,0,0,0,.034+.098*sin(.62*t)]);
    valve(lid,size,true,0xee695d,true);
    valve(root,size,false,0xff9175,true);
    const z=.404*size;
    root.at(0,0,z).turn([[-1.49,5.16,bronze],[-.57,5.68,gold],
      [-.19,3.61,lagoon],[.879,3.32,bronze],[1.439,3.46,gold]],32,M.metal);
    pearl(root.at(0,.337*size,z),.302*size,true);
    for(const s of both){
      root.box(s*2.881,-.69,0,1.068,1.76,2.13,lagoon,M.metal);
      root.rod([0,0,0],[s*3.681,0,0],.721,.721,gold,M.metal,12,true);
      root.rod([s*3.568,0,0],[s*3.758,0,0],.39,.38,bronze,M.metal,12,true);
      palm(deck.at(s*13.178,0,-2.16,s<0?2.16:.98),s<0?9.27:8.06,q,true);
      for(let j=0;j<3;j++)coral(deck.at(s*(12.42+j*1.41),-.45,4.23-j*1.47,.31*j),q,2.84+j*.664,
        j===1?0xf9aa49:0xfb594b);
      for(let j=0;j<2;j++)adult(p.at(s*(2.46+1.141*j),0,11.925-.31*j,.4-s*.37),1.71,j?0xeb5b46:ivory,navy,j?1:-1);
    }
    p.ladder(0,15.484,-3,0,ivory);
    for(let j=0;j<3;j++)p.box(0,.46-.168*j,10.12+.582*j,2.9,.168,.628,ivory,ashlar);
    launch(m.at(-2.96,0,16.829,1.39),world);
  }

  function nursery(m,q,world) {
    // Suspended baskets on a bamboo rack, with slack between the floats.
    for(const s of both){
      const beam=m.at(s*3.59,0,0);
      for(const z of [-2.89,0,2.89]){
        beam.rod([0,-2.16,z],[0,2.61,z],.184,.101,teak,M.wood,6,true);
        beam.rod([0,2.12,z],[0,2.43,z],.142,.14,ivory,M.fabric,6);
      }
      line(beam,[0,1.66,-3.04],[0,1.66,3.04],.125,bronze,M.wood);
      line(beam,[0,.04,-2.89],[0,1.66,0],.081,teak,M.wood);
    }
    for(let i=-1;i<=1;i++){
      const p=u=>[u*3.59,1.67-.446*cos(PI*u*.5),2.89*i];
      for(let j=0;j<6;j++){
        line(m,p(j/3-1),p((j+1)/3-1),.065,ivory,M.fabric);
        if(!j)continue;
        const [x,y,z]=p(j/3-1);
        m.at(x,y,z).turn([[-1.28,.302,0x293d35],[-.27,.313,0x5d5736],[-.15,.12,bronze],
          [.03,.13,j%2?ivory:gold]],5,M.fabric,false);
      }
    }
    const a=world.move(m.at(0,0,4.29),t=>[.33*cos(.57*t),0,.22*sin(.92*t),.05*cos(t)],
      {length:2.81,beam:1.04,draft:.18});
    a.turn([[-.17,1.31,0x4a3628,0,0,.24],[.33,1.57,0xea6e28,0,0,.31],
      [.44,1.58,ivory,0,0,.33]],9,M.paint,false);
    a.box(0,.452,0,1.53,.036,.66,teak,M.wood);
  }

  function hut(m,q,world) {
    for(const x of [-2.761,2.761])for(const z of [-1.76,1.76]){
      m.rod([x,-.32,z],[x,4.83,z],.186,.127,teak,M.wood,6);
      line(m,[x,2.78,z],[x*.51,4.697,z],.097,bronze,M.wood);
    }
    m.box(0,1.27,0,6.12,2.54,4.06,lagoon,M.wood);
    for(let j=-9;j<=9;j++)m.box(j*.31,1.69,2.069,.298,1.65,.112,tint(teak,q(.63,1.27)),M.wood);
    m.box(0,2.59,0,6.53,.21,4.46,ivory,M.wood);
    m.box(0,4.55,0,6.62,.21,4.19,bronze,M.wood);
    for(let i=0;i<5;i++){
      const r=4.59-i*.704;
      m.turn([[4.377+i*.547,r,0x96602e,0,0,.772],
        [4.67+i*.547,r*.952,0xca9446,0,0,.78],
        [5.193+i*.547,r-.98,0xe5ac4e,0,0,.776]],11,M.wood,false);
    }
    m.rod([0,7,0],[0,7.85,0],.19,.071,bronze,M.wood,6,true);
    const bell=world.move(m.at(0,4.452,2.07),t=>[0,0,0,.114*cos(t),.082*cos(t*1.52),.171*sin(t*1.74)]);
    line(bell,[0,0,0],[0,-.43,0],.04,teak);
    bell.turn([[-1.51,.182,bronze],[-1.29,.34,0xe74728],[-.589,.376,0xff963a],[-.39,.14,gold]],8,M.light);
    bell.rod([0,-1.47,0],[0,-1.94,0],.108,.163,red,M.fabric,6,true);
    for(let j=0;j<4;j++)m.box(0,.71-.191*j,2.18+j*.362,3.21,.198,.381,teak,M.wood);
    adult(m.at(1.37,.81,2.175,-.36),1.69,ivory,lagoon);
  }

  function atoll(m,q,i,world) {
    const pink=0xf16a72,peach=0xffac73,violet=0xc870c0;
    if(i===0){
      const a=cay(m.at(-.81,0,-1.14),q,world,14.04,10.46,1.37,.28);
      clam(a.at(-2.01,.651,-2.96,.17),9.38,pink);
      clam(a.at(5.83,.24,1.22,-.31),3.81,peach);
      palm(a.at(5.57,0,-2.74,2.11),10.23,q,true);
      for(let j=0;j<4;j++)coral(a.at(-8+j*1.52,-.221,1.14+j*.822,-.22*j),q,1.63+j*.49,j%2?pink:gold);
    }else if(i===1){
      const a=cay(m.at(-3.39,0,-3.99,.16),q,world,10.37,6.89,1.91,-.21);
      clam(a.at(-.43,.492,-1.83,-.18),7.83,violet);
      coral(a.at(-4.18,-.21,1.89),q,3.74,peach);
      coral(a.at(-2.23,-.27,2.85),q,2.91,pink);
      nursery(m.at(3.712,0,5.64,.24),q,world);
      palm(a.at(4.857,0,-1.31,1.43),8.43,q);
    }else if(i===2){
      const a=cay(m.at(-.62,0,-1.56),q,world,13.91,8.52,1.72,.24);
      hut(a.at(-2.25,0,-.61,.21),q,world);
      clam(a.at(4.43,.363,-1.21,-.415),5.86,peach);
      palm(a.at(-6.557,0,1.31,-.77),10.93,q);
      coral(a.at(1.47,-.15,3.332),q,2.41,pink);
      coral(a.at(-4.58,-.12,2.953),q,1.97,violet);
    }else if(i===3){
      // A detached reef rises behind the smaller shell bed.
      const a=cay(m.at(1.54,0,-1.46,-.37),q,world,12.41,7.25,1.603,-.21);
      for(let j=0;j<3;j++){
        const f=a.at(-5.61+2.187*j,0,-.517*j);
        const h=[5.041,8.37,6.241][j];
        f.turn([[-.43,2.16,0x776b5a],[.71,2.32,0xc38963],
          [h*.68,1.84,0x905848,.72],[h*.81,2.21,0xc7795b,.74],
          [h,1.372,0xedb082,.999]],8,M.rock,false);
        coral(f.at(.917,h-.241,0,j*.677),q,j===1?5.15:4.047,j===0?violet:pink);
      }
      clam(a.at(3.63,.37,-.061,.26),5.821,violet);
      clam(a.at(-.77,.163,2.71,-.54),3.716,peach);
      coral(a.at(-4.77,-.27,2.27),q,2.14,pink);
    }else{
      const a=cay(m.at(1.13,0,-3.741),q,world,12.681,7.97,1.33,-.184);
      palm(a.at(-5.71,0,0,.12),10.62,q,true);
      palm(a.at(-4.42,0,-1.56,2.09),7.91,q);
      clam(a.at(2.139,.44,-1.88,-.11),6.93,pink);
      launch(m.at(-2.75,0,7.31,1.821),world);
      coral(a.at(6.854,-.15,1.841),q,3.628,peach);
      coral(a.at(5.643,-.041,1.714),q,2.751,violet);
    }
  }

  function starfish(m) {
    const center=m.at(0,3.949,0),orange=0xe9501d;
    orb(center,0,0,0,1.448,1.461,orange,M.paint,.586,10);
    for(let arm=0;arm<5;arm++){
      const a=arm*TAU/5,drift=.34*cos(arm*5.22);
      const p=(u,v,z)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a),z];
      const data=[[.742,.913,.64],[1.417,.815,.584],[2.37,.628,.416],
        [3.016,.498,.31],[3.91,.261,.24],[4.326,.044,.089]];
      const pos=(u,y,z)=>p(drift*sin(.742*y)+u,y,z+.124*cos(2.56*y));
      const rows=data.map(([y,w,h],j)=>Array.from({length:10},(_,i)=>{
        const angle=TAU*i/10;
        const c=sin(angle)<-.09?0xffab5b:j===5?gold:mix(orange,0xff7734,j*.152);
        return [...pos(w*cos(angle),y,h*sin(angle)),c];
      }));
      center.skin(rows,M.paint);
      center.cap(rows[5],[...pos(0,4.371,0),gold],M.paint);
      for(const [y,w,h] of data.slice(0,5)){
        const [x,v,z]=pos(0,y,h);
        center.rod([x,v,z-.118],[x,v,z+.161*w],.227*w,.156*w,ivory,M.paint,6,true);
        for(const s of both){
          const [i,j,k]=pos(.71*s*w,y+.173,.51*h);
          center.rod([i,j,k-.146],[i,j,k+.117*w],.14*w,.087*w,gold,M.light,5,true);
        }
      }
    }
  }
  atlas.add("pearl",{
    main:pavilion,shore:atoll,emblem:starfish,
    barrier(m){clam(m.at(0,.58,-2.79),6.61,0xfb607c);},
    view:{distance:63,x:1.29}
  });

  // Three tensioned canopies. Their luffs follow the tapered spars, while
  // the shoulders and clews billow away from the trusses at different angles.
  function spinnaker(m,w,h,body,band,trim,kind) {
    const full=kind==="club",r=full?.195:.088;
    const nx=full?16:8,ny=full?23:10;
    const point=(u,row)=>{
      // Warp whole panel boundaries, keeping the luff and the foot fixed.
      const slope=kind==="buoy"?-.312:.121;
      const t=row+slope*u*sin(PI*row);
      const foot=1-t,curve=sin(PI*t);
      const chord=w*(.039+.961*foot+.341*curve);
      const belly=sin(PI*u)*(.231+.13*curve);
      return [u*chord-w*.17*t+.093*w*curve,
        h*(t+foot*(.087*u-.034*sin(PI*u))+.031*curve*(1-u)),
        chord*(belly+u*(.068-.27*t))+.127*w*curve];
    };
    const cloth=(i,j)=>{
      const scale=(j+.5)/ny,v=(i+.5)/nx;
      if(kind==="buoy")return scale>.6?body:band;
      if(scale<.034||scale>.931||v<.05||v>.947)return trim;
      if(scale>.11&&scale<.26||scale>.719&&scale<.784)return band;
      return body;
    };
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      const u=i/nx,v=(i+1)/nx,s=j/ny,t=(j+1)/ny;
      const c=tint(cloth(i,j),.856+.124*sin(PI*v)+.031*sin(j*4.76));
      m.quad(point(u,s),point(v,s),point(v,t),point(u,t),c,M.fabric);
      if(full&&j%3===2){
        // Raised seam tapes follow the very same cloth, both endpoints
        // sampled on the row it joins to avoid horizontal gaps in profile.
        const strip=(a,b)=>{const [x,y,z]=point(a,b);return [x,y,z+.031]};
        m.quad(strip(u,s),strip(v,s),strip(v,s+.004),strip(u,s+.004),tint(c,.73),M.fabric);
      }
    }
    const mast=[0,-.92,0],head=[-.17*w,h+.51,0],clew=point(1,0);
    m.rod(mast,head,r*1.35,r,full?white:navy,M.metal,full?9:6,true);
    line(m,[0,0,0],clew,r,trim,M.metal);
    for(let i=0;i<ny;i++)for(const u of [0,1]){
      const a=i/ny,b=(i+1)/ny;
      line(m,point(u,a),point(u,b),r*.44,full?ivory:trim,M.fabric);
      if(full&&!u&&!(i%3)){
        const tie=[head[0]*a,h*a,0];
        if(i)line(m,tie,point(u,a),.063,steel);
        m.rod([tie[0],tie[1]-.1,0],[tie[0],tie[1]+.118,0],.293,.281,bronze,M.metal,7);
      }
    }
    if(full){
      for(const s of both){
        const bottom=[w*.242,-1.04,s*3.149];
        const stay=[-.104*w,h*.584,s*1.524];
        line(m,head,stay,.043);
        line(m,stay,bottom,.056);
        line(m,[-.104*w,h*.584,0],stay,.081,ivory);
        m.rod([bottom[0],-1.11,bottom[2]],bottom,.271,.236,navy,M.metal,7,true);
      }
      for(const z of [-1.451,2.77]){
        const shoe=[w*.96,-1.024,z];
        line(m,point(1,0),shoe,.069,navy);
        line(m,[w*.389,-1.024,z],shoe,.117,white);
      }
      orb(m,...head,.169,.227,0xffac41,M.light,1,7);
      for(let j=1;j<=6;j++){
        const f=j/7;
        for(let i=0;i<5;i++){
          const a=i/5,b=(i+1)/5;
          line(m,point(a*.34,f*(1-a*.36)),point(b*.34,f*(1-b*.36)),.022,
            j%2?steel:ivory,M.fabric);
        }
      }
    }
  }

  // Twin wave-piercing bows with rising foredecks, a trampoline, lateral
  // shrouds and hiking crew on the windward hull.
  function catamaran(m,band,crew) {
    for(const s of both){
      const f=m.at(0,0,s*1.543);
      const sections=[[-4.131,.176,.428],[-3.61,.417,.533],
        [-1.57,.553,.618],[1.23,.54,.674],[3.17,.27,.898],[4.32,.031,1.36]];
      const rows=sections.map(([x,w,h])=>[
        [x,-.387,0,navy],[x,-.191,-.71*w,navy],[x,.173,-w,band],
        [x,h-.108,-w,ivory],[x,h,-w*.86,white],[x,h+.044,0,white],
        [x,h,w*.86,white],[x,h-.108,w,ivory],[x,.173,w,band],[x,-.191,.71*w,navy]
      ]);
      rows.forEach(section=>section.reverse());
      f.skin(rows,M.paint,false);
      for(const i of [0,5])f.cap(rows[i],[sections[i][0],.127,0,navy],M.paint,i===0);
      line(f,[-4.131,.55,0],[-4.461,-.421,0],.097,navy);
      line(m,[1.38,9.888,0],[-1.81,.59,s*1.543],.026);
      line(m,[1.38,9.888,0],[3.872,1.145,s*1.543],.026);
    }
    m.box(-.398,.593,0,4.282,.096,2.542,navy,M.fabric);
    for(const x of [-2.442,1.65])m.box(x,.674,0,.183,.16,3.389,steel,M.metal);
    spinnaker(m.at(.73,1.73,0,PI),3.825,7.648,white,band,navy,"skiff");
    // Triangular jib, its trailing edge follows the forestay.
    const sheet=(u,t)=>[1.13+(1-t)*u*2.821+.25*t,1.331+7.13*t,
      (.24*sin(PI*u)+.37*u)*(1-.97*t)];
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      const a=i/5,b=(i+1)/5,t=j/6,u=(j+1)/6;
      m.quad(sheet(a,t),sheet(b,t),sheet(b,u),sheet(a,u),j===2||j===5?ivory:band,M.fabric);
    }
    if(!crew)return;
    for(const [x,c] of [[-1.416,red],[-.331,gold]]){
      const f=m.at(x,.763,1.53);
      for(const s of both){
        line(f,[.131*s,.14,0],[.112*s,.291,-.474],.087,navy,M.fabric);
        line(f,[.112*s,.291,-.474],[.11*s,-.073,-.742],.077,navy,M.fabric);
        line(f,[.23*s,.699,.178],[.164*s,.467,-.279],.069,white,M.fabric);
      }
      f.turn([[.029,.183,navy],[.431,.236,c,0,.113,.71],[.74,.277,c,0,.207,.61],[.867,.13,navy,0,.26]],6,M.fabric);
      orb(f,0,1.028,.24,.152,.19,0xbf835e,M.matte,1,6);
      orb(f,0,1.177,.241,.179,.104,white,M.paint,1,6);
    }
  }

  function racingBoat(m,world,band) {
    const f=world.move(m,t=>[.115*sin(t*.71),0,.973*cos(t*.399),.098*sin(t*.413),0,.043+.044*cos(t*1.84)],
      {length:8.42,beam:3.71,draft:.361});
    catamaran(f.at(0,0,0,PI*.5),band,true);
  }

  function sailMark(m) {
    m.turn([[.02,.971,navy],[.42,.85,gold],[.657,.731,white],[1.083,.371,navy]],9,M.paint);
    line(m,[0,.832,0],[-2.81,1.4,0],.251,steel);
    line(m,[0,.832,0],[3.37,1.91,.37],.157,navy);
    spinnaker(m.at(-2.81,1.54,0),6.43,7.56,red,blue,white,"buoy");
    line(m,[3.613,2.18,.446],[0,.91,0],.093,white);
    line(m,[-3.903,9.52,0],[3.758,2.08,.443],.044,navy);
  }

  function gull(m,scale) {
    const p=(x,y,z)=>[x*scale,y*scale,z*scale];
    orb(m,0,0,0,.14*scale,.151*scale,white,M.paint,2.37,6);
    orb(m,0,.125*scale,.281*scale,.111*scale,.124*scale,white,M.paint,1.21,6);
    m.rod(p(0,.121,.37),p(0,.107,.547),.053*scale,.019*scale,gold,M.paint,5,true);
    for(const s of both){
      const wing=[[.053,.052,.161,-.24],[.381,.172,.181,-.224],
        [.617,.206,.063,-.261],[.858,.11,-.112,-.31],[1.09,-.006,-.321,-.386]];
      for(let j=0;j<4;j++){
        const [x,y,z,w]=wing[j],[a,b,c,d]=wing[j+1];
        m.quad(p(x*s,y,z),p(a*s,b,c),p(a*s,b-.031,d),p(x*s,y-.035,w),j<3?0xe4e7e5:navy,M.fabric);
      }
      m.tri(p(0,0,-.28),p(.188*s,.034,-.537),p(0,.046,-.49),white,M.fabric);
    }
  }
  function glide(m,world,rx,rz,phase) {
    const f=world.move(m,t=>{
      const a=phase+t*.551;
      return [rx*cos(a),.712*sin(a*2),rz*sin(a),
        Math.atan2(-rx*sin(a),rz*cos(a)),-.093*cos(2*a),.274+.112*sin(a)];
    });
    gull(f,1.17);
    gull(f.at(-1.26,.421,-1.81,.14),.84);
    gull(f.at(.991,-.551,-2.681,-.22),1.004);
  }

  function streamer(m,c,length) {
    const p=(f,s)=>[length*f,length*(.178*s*(1-f)-.112*f),length*(.084*sin(f*TAU)-.014)];
    for(let j=0;j<9;j++){
      const a=j/9,b=(j+1)/9;
      const col=j===1||j===3?white:c;
      if(j===8)m.tri(p(a,1),p(a,-1),p(b,0),col,M.flag);
      else m.quad(p(a,1),p(a,-1),p(b,-1),p(b,1),col,M.flag);
    }
  }

  // Rounded plan shared by the fascia, deck and ribbon of windows. Spacing
  // follows the length of each tangent so the jambs meet around both bows.
  function clubhouse(m,q,w,d,r,high,upper) {
    const perimeter=[],x=w-r,z=d-r;
    for(let i=0;i<4;i++){
      const ax=i===0||i===3?x:-x,az=i<2?z:-z;
      for(let j=0;j<5;j++){
        const a=(i+j/5)*PI*.5;
        perimeter.push([ax,az,cos(a),sin(a)]);
      }
      const n=i%2?3:11;
      for(let j=0;j<n;j++){
        const f=1-2*j/n;
        perimeter.push(i%2?[ax,az*f,i===1?-1:1,0]:[ax*f,az,0,i===0?1:-1]);
      }
    }
    const row=(y,dr,c)=>perimeter.map(([a,b,u,v])=>[a+(r+dr)*u,y,b+(r+dr)*v,c]);
    const level=row(high,1.19,0xe3d4b8);
    m.skin([row(-.099,.413,navy),row(.361,.451,ivory),
      row(.541,.28,white),row(.586,0,navy)],stucco,false);
    m.skin([row(high-.561,0,navy),row(high-.49,1.049,navy),row(high-.356,1.24,white),
      row(high-.176,1.27,white),row(high-.081,1.244,red),level],M.paint,false);
    m.cap(level,[0,high,0,0xe9d5b9],M.wood);
    const rail=row(high+.976,1.046,steel);
    const pane=row(0,0,navy);
    for(let i=0;i<pane.length;i++){
      const j=(i+1)%pane.length;
      const [x,,z]=pane[i],[a,,b]=pane[j];
      const width=Math.hypot(a-x,b-z),height=high-1.144;
      const door=abs(a+x)<.15&&abs(b+z)>3.1;
      const f=m.at((x+a)*.5,0,(z+b)*.5,Math.atan2(b-z,x-a));
      const c=door?0x102e36:mix(0x12526c,0x5698aa,q(.06,.746));
      face(f,0,.58+height*.5,-.001,width+.009,height+.039,c,51);
      f.box(-width*.5,high*.5,0,.112,height+.187,.146,white,M.metal);
      f.box(0,high-1.135,.018,width,.086,.117,navy,M.paint);
      if(door){
        f.box(0,1.86,.066,.136,2.54,.111,ivory,M.metal);
        for(const s of both)f.box(.163*s,1.781,.101,.058,.615,.134,steel,M.metal);
      }else if(!upper&&width>1.5){
        for(const s of both)f.box(s*width*.24,1.61,.034,.054,2.13,.061,steel,M.metal);
        f.box(0,.957,.098,width,.497,.196,teak,M.wood);
      }else f.box(0,.601,.057,width,.147,.194,white,M.metal);
      const [u,,v]=rail[i];
      if(!(i%2)||width>1.5){
        line(m,[u,high,v],rail[i],.039);
        if(!upper)line(m,[u,0,v],[u,high-.35,v],.136,white);
      }
      line(m,rail[i],rail[j],.047);
      const [e,,h]=rail[j];
      line(m,[u,high+.419,v],[e,high+.419,h],.022,steel);
    }
    return m.at(0,high,0);
  }

  function table(m,q,color) {
    m.turn([[.018,.486,navy],[.11,.501,steel],[.23,.091,white],
      [.938,.082,steel],[.973,.763,bronze],[1.064,.761,teak]],10,M.wood);
    line(m,[0,.86,0],[0,2.81,0],.061,ivory);
    const p=(j,r,y)=>[r*cos(TAU*j/12),y,r*sin(TAU*j/12)];
    for(let i=0;i<12;i++){
      const c=i%2?ivory:color,a=p(i,1.633,2.166),b=p(i+1,1.633,2.166);
      m.tri(a,b,[0,2.88,0],c,M.fabric);
      m.quad(a,p(i,1.643,1.986),p(i+1,1.643,1.986),b,c,M.fabric);
    }
    for(const s of both){
      const f=m.at(s*1.092,0,.167,s<0?1.27:-1.27);
      f.box(0,.493,0,.604,.095,.604,teak,M.wood);
      f.box(0,.781,-.305,.62,.623,.086,teak,M.wood);
      for(const x of [-.261,.261])for(const z of [-.26,.26])f.box(x,.237,z,.062,.464,.062,steel,M.metal);
    }
    adult(m.at(-.731,0,1.188,q(1.8,2.93)),1.631,white,navy,1);
  }

  function clubhousePier(m,q,world) {
    const deck=atlas.pad(m.at(0,0,-1.69),q,world,{r:20.55,h:1.88,ratio:.756,kind:"deck",top:0xcca47d});
    const terrace=clubhouse(deck,q,14.61,7.94,3.717,4.52,false);
    const roof=clubhouse(terrace.at(0,0,-.842),q,12.436,6.011,3.61,4.5,true);
    terrace.box(-1.831,.194,8.92,12.7,1.62,.414,navy,M.paint);
    relief(terrace.at(-1.711,-.273,9.142),"YACHT CLUB",1.022,white,M.light);
    for(const s of both){
      const c=s<0?red:blue;
      table(deck.at(8.146*s,0,10.317),q,c);
      const f=deck.at(4.361*s,0,12.774);
      f.turn([[-.271,.398,navy],[.132,.41,steel],[.207,.266,navy],[.74,.248,navy],[.84,.39,steel]],8,M.metal);
      ring(f,0,.454,.333,.633,.127,red,M.fabric,0,TAU,15);
      for(let i=0;i<4;i++)ring(f,0,.454,.333,.633,.131,white,M.fabric,i*PI*.5,i*PI*.5+.32,3);
      adult(terrace.at(s*8.731,0,6.824,-s*1.16),1.71,c,ivory,1);
      adult(terrace.at(s*9.926,0,6.44,-s*.59),1.64,ivory,navy,-1);
      deck.ladder(s*2.841,14.885,-2.91,.121,steel);
      deck.rod([s*2.57,-.214,11.331],[s*2.57,1.283,11.331],.056,.063,steel,M.metal,6,true);
      line(deck,[s*2.57,1.282,11.331],[s*2.57,1.819,8.08],.059);
      const side=deck.at(s*15.183,0,3.521,s*PI*.5);
      side.box(0,2.052,.242,3.59,2.419,.351,navy,M.metal);
      for(let i=0;i<5;i++)side.box(0,1.161+.45*i,.486,3.54,.112,.187,white,M.metal);
    }
    for(let i=0;i<4;i++)deck.box(0,.503-.141*i,8.446+.531*i,5.25,.148,.554,0xefebd9,ashlar);
    // Each mast is stepped into its own deck shoe, with fore and aft stays.
    for(const [x,z,a,w,h,c,b,t] of [
      [-13.12,-.429,-.19,8.03,18.43,ivory,blue,navy],
      [-5.287,.61,.104,10.829,24.94,0x188bee,white,0x084d7d],
      [6.129,-.65,.346,8.793,20.781,0xff562e,ivory,0xb6331a]
    ]){
      const mast=roof.at(x,0,z,a);
      mast.turn([[-.131,.671,navy],[.13,.673,steel],[.27,.45,navy],
        [1.01,.332,white],[1.382,.311,steel]],10,M.metal);
      spinnaker(mast.at(0,1.02,0),w,h,c,b,t,"club");
      for(const s of both)line(mast,[-w*.17,h+1.53,0],[w*.43,.06,s*4.169],.045);
      const burgee=mast.at(-w*.17,h+1.105,0);
      const flag=h>23?world.move(burgee,u=>[0,0,0,.23+.291*sin(1.69*u),0,.074*cos(2.6*u)]):burgee;
      streamer(flag,h>23?red:blue,2.751);
    }
    glide(m.at(0,17.274,10.861),world,9.257,3.21,.22);
    racingBoat(m.at(8.563,0,15.178,-1.224),world,red);
  }

  // Beds of chalk dip through a harder cap. Abrasion at the splash line
  // leaves a concave foot, then the narrow tilted ridge rises like a sail.
  function chalk(m,q,world,w,d,h,lean,ledge=false) {
    const n=15;
    const profile=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n,k=q(.851,1.08);
      return [cos(a)*k,sin(a)*k,q(-.058,.061),q(.732,1.033)];
    });
    const row=(t,f,c,wear=0)=>profile.map(([x,z,r,k])=>{
      const y=t*h+h*(r*.54+x*.037)*wear;
      return [x*w*(f+r*wear)+lean*t,y,z*d*(f+.311*r)+.49*t,tint(c,k)];
    });
    const surf=row(.026,.948,0x897e70,.219);
    const top=row(1,ledge?.75:.086,ledge?0x9dab69:ivory,ledge?0:.713);
    const beds=[row(-2.324/h,1,0x353c3a),row(-.226/h,1.021,0x736351),surf,
      row(.083,.879,0xbfa07a,.313),row(.164,1,0xd4c19e,.524),
      row(.192,1.019,0xfbf2da,.746),row(.322,.979,0xfffcf4,.86),
      row(.43,ledge?.949:.786,0xdfd5bc,1),row(.463,ledge?.931:.741,0xaba598,1),
      row(.507,ledge?.94:.806,0xfffcf4,1),row(.616,ledge?.91:.688,0xfff9ea,1),
      row(.811,ledge?.851:.41,0xe3e1d7,1),row(.829,ledge?.858:.39,ivory,1),
      row(.916,ledge?.839:.266,white,.82),top];
    m.skin(beds,M.rock,false);
    m.cap(top,[lean,h,.49,ledge?0xa9a856:0xefecde],ledge?48:M.rock);
    // Narrow, differently weathered fins flake away from the beds.
    // Their outside edges follow the same dip as the main strata.
    for(let i=0;i<n;i++){
      const end=8+(7*i+2)%6,j=(i+1)%n;
      const [x,z,r]=profile[i],ridge=[];
      for(let l=3;l<=end;l++){
        const [u,v,t,c]=beds[l][i],[a,b,e]=beds[l][j];
        const gain=(.19+.44*abs(sin(i*2.9)))*sin(PI*(l-2)/(end-1));
        ridge.push([[u-.15*x,v,t-.15*z,tint(c,.73)],
          [u+(a-u)*.27+gain*x,v+.043+1.3*r,t+(e-t)*.27+gain*z,tint(c,1.059)],
          [a-.19*x,b,e-.19*z,tint(c,.862)]]);
      }
      m.skin(ridge,M.rock,false);
    }
    world.circle(m,Math.min(w,d)*.852);
    for(let i=0;i<n;i+=3){
      const [x,,z]=surf[i],u=q(.51,1.169),height=q(.66,1.431);
      const b=m.at(x*.965,0,z*.926,i*1.23);
      b.turn([[-1.42,u*.739,0x625e54],[.203,u,0x8f8475],[height*.73,u*.837,0xf2e5d1,.269],
        [height,u*.47,0xffeed9,.416]],5,M.rock,false);
      world.circle(b,u*.608);
    }
    return m.at(lean,h,.49);
  }

  function archway(m,q,world) {
    for(const s of both){
      chalk(m.at(s*7.441,0,0),q,world,4.412,3.98,s<0?17.214:13.201,1.61*s);
      chalk(m.at(s*6.993,0,-3.933),q,world,3.591,3.115,s<0?12.26:9.11,-s*.822);
    }
    const rows=[];
    for(let i=0;i<=22;i++){
      const u=i/22,a=u*PI,x=-6.684*cos(a);
      const low=1.43+6.531*sin(a)+q(-.232,.235),top=10.457+1.336*cos(a)+q(-.291,.234);
      const z=q(1.913,2.677),d=q(1.412,2.137);
      rows.push([[x,low,-d,0x75614e],[x,low,z*.727,0x96846f],
        [x,low+.51,z*.937,0xb7aa9a],[x,low+.963,z,0xebe4d3],
        [x,top-.24,z*.83,0xeee7d9],[x,top,z*.77,ivory],[x,top,-d*.737,0xbcb9a6],
        [x,top-.447,-d*.81,white],[x,low+.76,-d*.961,0xddcdb3]]);
    }
    m.skin(rows,M.rock,false);
    for(const i of [2,6,9,13,16,19]){
      const [x,y,z]=rows[i][5];
      m.at(x,y-.23,z-.711).turn([[0,.722,0xdedbc8],[.31,.68,0x9b9b66],
        [q(.538,1.068),.391,0x919859]],5,48,false);
    }
    glide(m.at(0,10.45,6.52),world,7.53,2.451,1.16);
  }

  function regattaPier(m,q,world) {
    const f=atlas.pad(m,q,world,{r:6.19,h:1.393,ratio:.729,kind:"deck"});
    f.box(0,1.043,0,5.171,2.081,3.837,ivory,stucco);
    f.box(0,2.112,0,5.632,.296,4.381,navy,M.paint);
    f.box(0,3.28,0,4.966,2.181,3.677,0x1e5473,51);
    f.box(0,4.437,0,5.736,.391,4.509,white,M.paint);
    for(const s of both){
      for(const x of [-2.434,-1.207,0,1.207,2.434])f.box(x,3.28,1.843*s,.106,2.249,.134,white,M.metal);
      f.box(s*2.444,3.28,0,.131,2.241,.137,white,M.metal);
      f.box(s*1.618,1.05,1.93,1.281,1.281,.136,navy,M.paint);
      face(f,s*1.618,1.05,2.004,.987,.992,0x1c5073,M.glass);
    }
    f.box(0,.906,1.961,.897,1.814,.104,red,M.paint);
    f.rod([0,4.448,0],[0,11.154,0],.109,.078,steel,M.metal,6,true);
    line(f,[-2.81,9.12,0],[2.81,9.12,0],.072);
    for(const s of both){
      line(f,[s*2.724,9.12,0],[s*2.724,1.182,0],.033);
      line(f,[0,10.673,0],[s*2.724,9.12,0],.043);
      for(let j=0;j<3;j++){
        const a=f.at(s*2.724,8.116-j*1.537,0,s*.063);
        a.box(.603,0,0,1.233,1.001,.041,[blue,gold,red][j],M.flag);
        a.box(.669,0,.021,j===2?.198:1.261,j===2?1.011:.221,.067,white,M.flag);
      }
    }
    adult(f.at(2.011,0,2.69,.06),1.713,red,navy,1);
    f.ladder(.03,4.417,-2.613,.221,steel);
    streamer(world.move(f.at(0,10.77,0),u=>[0,0,0,.322*sin(1.48*u),0,.067*cos(u*3.48)]),red,2.326);
  }

  function beacon(m,world) {
    m.turn([[-.193,1.98,navy],[.432,2.063,0xdac6a6],[.63,1.593,white],[3.576,1.38,white]],12,ashlar,false);
    m.turn([[3.557,1.398,red],[5.49,1.263,red]],12,M.paint,false);
    m.turn([[5.47,1.265,ivory],[7.358,1.131,white],[7.593,1.863,navy],[7.79,1.896,white]],12,ashlar,false);
    m.box(0,1.412,1.512,1.231,2.087,.39,navy,M.paint);
    m.box(0,1.36,1.754,.862,1.97,.133,red,M.wood);
    for(let i=0;i<12;i++){
      const f=m.at(0,0,0,i*TAU/12);
      line(f,[0,7.739,1.782],[0,8.517,1.782],.047,navy);
      line(f,[0,8.517,1.782],[.891,8.517,1.544],.052,red);
      if(!(i%2)){
        line(f,[0,7.77,1.021],[0,9.577,1.021],.064,navy);
        f.box(0,6.389,1.159,.383,.761,.259,navy,M.paint);
      }
    }
    const a=world.move(m.at(0,8.661,0),t=>[0,0,0,t*1.127]);
    a.rod([0,0,-.496],[0,0,.121],.197,.769,bronze,M.metal,10);
    a.rod([0,0,.087],[0,0,.349],.741,.606,0xffcb45,M.light,10,true);
    m.turn([[9.583,1.37,red],[9.763,1.334,red],[10.262,.354,0x8b281c],
      [10.939,.081,navy]],12,M.paint);
  }

  function sailsBay(m,q,i,world) {
    if(i===0)archway(m.at(0,0,-.82,.262),q,world);
    else if(i===1){
      for(const [x,z,r,h] of [[-6.46,-5.22,4.012,17.46],[.92,-4.21,4.722,14.07],[7.233,-3.121,3.484,9.237]]){
        chalk(m.at(x,0,z,.214),q,world,r,r*.696,h,2.261);
      }
      racingBoat(m.at(.347,0,6.58,-1.372),world,blue);
    }else if(i===2){
      chalk(m.at(-6.54,0,-4.085,-.33),q,world,4.62,3.57,15.08,1.63);
      chalk(m.at(-8.193,0,2.026,.721),q,world,3.624,2.781,9.17,1.364);
      regattaPier(m.at(4.863,0,1.799,.16),q,world);
    }else if(i===3){
      const a=chalk(m.at(-2.29,0,-1.75),q,world,7.937,6.766,5.064,.682,true);
      beacon(a,world);
      chalk(m.at(6.983,0,-2.286,.051),q,world,3.84,3.206,10.833,2.741);
      for(let j=0;j<5;j++){
        const f=a.at(-3.78+j*1.547,0,3.084,-.23+.471*j);
        gull(f.at(0,.413,0),.737);
        for(const s of both)line(f,[s*.04,0,0],[s*.036,.355,0],.013,gold);
      }
    }else{
      chalk(m.at(5.312,0,-4.119,-.402),q,world,5.141,3.751,16.239,-2.172);
      chalk(m.at(8.816,0,1.122,.141),q,world,3.114,3.312,11.286,-1.266);
      chalk(m.at(-3.349,0,-6.632,.718),q,world,3.188,3.423,7.54,1.45);
      const f=world.move(m.at(-4.175,0,4.271,-.213),u=>[.382*sin(u*.611),0,.579*cos(u*.963),.197*sin(.841*u)],
        {length:5.264,beam:1.891,draft:.348});
      f.turn([[-.53,.61,navy,0,0,3.571],[.267,.882,blue,0,0,3.177],
        [.657,.934,red,0,0,3.381],[.79,.891,white,0,0,3.336]],11,M.paint,false);
      f.box(0,1.263,-.315,1.49,.981,2.48,white,M.paint);
      f.box(0,1.954,-.54,1.443,.476,1.89,0x296486,M.glass);
      f.box(0,2.293,-.54,1.644,.198,2.079,navy,M.paint);
      line(f,[0,2.335,-.851],[0,4.548,-.851],.073);
      streamer(f.at(0,4.291,-.851),red,1.501);
      for(const s of both)ring(f,.624*s,.972,1.018,.331,.089,gold,M.fabric,0,TAU,9);
      adult(f.at(-.15,.84,-2.093,PI*.71),1.676,red,navy);
      glide(m.at(0,11.4,6.233),world,6.593,2.752,.87);
    }
  }

  atlas.add("spinnaker",{
    main:clubhousePier,shore:sailsBay,barrier:sailMark,
    emblem(m){catamaran(m.at(0,.412,0,.23),red,false);},
    view:{distance:68,x:1.19,angle:-.14}
  });
})();
