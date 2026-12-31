(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,brick,ashlar,rubble,turf,tile,face,ledge,windowBay,arch,flag,adult,both,crown,sprays}=k.shore;
  const {sin,cos,PI}=Math;
  const bronze=0xc68432, gold=0xffbd3f, teal=0x187272, copper=0x369886;
  const crimson=0xbb3226, scarlet=0xe14f2d, dark=0x162833, blue=0x295363;
  const ivory=0xffefd0, buff=0xeac498, iron=0x33444b, steel=0x91a3a4, lamp=0xffdc87;
  const orange=0xf87d25, snow=0xfff8e6, aqua=0x209caa, rubber=0x23282b;
  const beam=(m,a,b,r,c,mat=M.paint,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.paint)=>beam(m,[x,y,z],[x,y+h,z],r,c,mat);
  const disk=(m,x,y,z,r,d,c,mat=M.paint,n=12)=>m.rod([x,y,z],[x,y,z+d],r,r,c,mat,n,true);

  function fence(m,w,n,c=teal,h=1.05){
    for(let i=0;i<=n;i++)m.box(w*(i/n-.5),h*.5,0,.084,h,.084,c,M.paint);
    for(const y of [.44,h])m.box(0,y,0,w+.089,.075,.086,c,M.paint);
  }

  // Swept stone ledges. The banks vary in section as well as in plan,
  // with a wet toe, a fissured lip and a flat shelf for the paths.
  function spit(m,q,world,w,d,h,lobe,grass){
    const phase=q(0,TAU),n=25;
    const bank=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      return {x:w*cos(a),z:d*sin(a),crack:q(-.064,.052),value:q(.78,1.08),
        shoulder:lobe*sin(a*3+phase)+.062*cos(a*5),rise:q(-.1,.12)};
    });
    const row=(e,y,c,b=1)=>bank.map(({x,z,crack,value,shoulder,rise})=>{
      const r=e+b*(crack+shoulder);
      return [r*x,y+h*rise*b,r*z,tint(c,value)];
    });
    const blocks=grass?0x9b7856:0x81796f, cap=grass?0x9a8f3f:0x9a8055;
    const lip=row(.789,h*.899,mix(blocks,cap,.28),.48),level=row(.73,h,cap,0);
    m.skin([row(.833,-3.3,0x444543),row(.887,-.14,0x505045),row(.867,.36,0x6a614d),
      row(.825,.49*h,blocks,.71),row(.841,.597*h,tint(blocks,1.14),.66),lip],rubble,false);
    m.skin([lip,level],turf);
    m.cap(level,[0,h,0,cap],turf);
    for(let j=0;j<n;j+=3){
      const {x,z,shoulder}=bank[j],edge=.822+shoulder*.7;
      const rock=m.at(x*edge,0,z*edge,j*.75);
      const h1=q(.29,.83)*h,r=q(.6,1.36),c=tint(blocks,q(.8,1.14));
      rock.turn([[-1.85,r*.9,iron],[h1*.64,r,c,0,0,.76],[h1,r*.48,tint(c,1.14),.18,.06,.74]],5,rubble,false);
      world.circle(rock,Math.min(w,d)*.274);
      if(!grass){
        // Exposed blocks above the splash line, with a second low spur.
        const cove=rock.at(0,0,0,-.514*j);
        for(let l=0;l<2;l++){
          const v=l?.822:1.393,cut=cove.at(l*.83,-.116,l*.49);
          cut.turn([[-1.733,v,0x444436],[h1*.65,v,c,0,0,.828],
            [h1*(l?.751:1.071),v*.788,tint(c,1.21),.264,.143,.79]],6,rubble,false);
        }
      }
    }
    return m.at(0,h,0);
  }

  // The split leader and successive forks carry different autumn colours.
  function maple(m,q,h,leaf){
    const trunk=0x603e2a,axis=t=>[h*.072*sin(4*t),h*t,h*t*.11];
    m.rod(axis(-.14),axis(.3),.038*h,.022*h,trunk,M.wood,7);
    m.rod(axis(.3),axis(.565),.022*h,.016*h,trunk,M.wood,6);
    m.rod(axis(.565),axis(.92),.016*h,.007*h,trunk,M.wood,5);
    for(let j=0;j<7;j++){
      const a=j*2.4,t=.262+j*.064,r=h*(.239-.017*j);
      const x=cos(a)*r,z=sin(a)*r+h*.059,y=h*(t+.217);
      const fork=[x*.58,y-h*.106,z*.72],bark=tint(trunk,q(.76,1.18));
      m.rod(axis(t),fork,.016*h,.011*h,bark,M.wood,5);
      m.rod(fork,[x,y,z],.011*h,.004*h,bark,M.wood,4);
      m.rod(fork,[x-.113*h*sin(a),y-.012*h,z+.085*h*cos(a)],.008*h,.003*h,bark,M.wood,4);
      const size=h*q(.139,.175),col=mix(leaf,0xff8832,q(.075,.245)+j*.018);
      crown(m,q,x,y,z,size,size*1.16,tint(col,1.3),6);
      // A warm windward fringe picks up the sun above the textured leaves.
      for(let i=0;i<5;i++){
        const d=a+i*1.264,u=cos(d)*size*.917,v=sin(d)*size*.917;
        const w=i%2?.487:.311;
        m.tri([x+u-v*w,y,z+v+u*w],[x+u+v*w,y+.23*size,z+v-u*w],
          [x+u*.932,y+.794*size,z+v*.913],i%2?0xff4924:0xe8321a,M.leaf);
      }
      sprays(m,x,y,z,size*1.11,size*1.29,tint(col,1.22),9);
    }
  }

  function broom(m,q,n,spread){
    for(let i=0;i<n;i++){
      const a=i*2.39,r=spread*Math.sqrt((i+.24)/n),x=cos(a)*r,z=sin(a)*r*.59;
      const h=q(.53,1.29),c=mix(0xb7661a,0xffcd39,q(.29,1));
      crown(m,q,x,h*.68,z,h*.78,h*.87,tint(c,1.24),5);
      sprays(m,x,h*.68,z,h*.88,h*.94,c,7);
      for(let j=0;j<6;j++){
        const d=2.4*j,u=x+.56*h*cos(d),v=z+.57*h*sin(d);
        m.tri([u,-.28,v],[u+.18,h*.31,v-.14],[u+.31,h*q(.82,1.45),v+.12],tint(c,.86),M.leaf);
      }
    }
  }

  function lantern(m,h){
    m.turn([[-.1,.188,iron],[.35,.174,teal],[.53,.1,iron],[h-.62,.071,iron],
      [h-.57,.225,bronze],[h-.46,.18,teal]],7,M.metal);
    m.turn([[h-.47,.148,lamp],[h-.085,.236,ivory]],6,M.light);
    m.turn([[h-.09,.29,teal],[h+.102,.074,copper],[h+.23,.033,gold]],6,M.paint,false);
  }

  // Clock faces have separate glass, gilt rings, hands and hour markers.
  function dial(m,r){
    disk(m,0,0,0,r,.12,teal,M.paint,24);
    disk(m,0,0,.119,.905*r,.053,gold,M.metal,24);
    disk(m,0,0,.171,.798*r,.054,ivory,M.light,24);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      beam(m,[sin(a)*r*.615,cos(a)*r*.615,.236],[sin(a)*r*.745,cos(a)*r*.745,.236],
        r*(j%3?.031:.053),iron,M.metal,4);
    }
    beam(m,[0,0,.259],[-.377*r,.229*r,.259],r*.06,dark);
    beam(m,[0,0,.274],[.393*r,.494*r,.274],r*.041,dark);
    disk(m,0,0,.263,.102*r,.086,crimson);
  }

  // Octagonal copper caps. The raised seams run from the flared eave
  // over the double-pitched roof to the foot of the weather vane.
  function steepRoof(m,r,h,detail){
    const profile=[[0,1,teal],[.04,1.021,copper],[.136,.767,teal],
      [.617,.412,copper],[.871,.113,teal],[1,.062,bronze]];
    const n=8;
    m.turn(profile.map(([y,w,c])=>[y*h,r*w,c]),n,M.metal,false,true,PI/n);
    if(detail)for(let j=0;j<n;j++){
      const a=(j+.5)*TAU/n;
      const p=([y,w])=>[cos(a)*r*w,y*h,sin(a)*r*w];
      for(let i=2;i<profile.length;i++)beam(m,p(profile[i-1]),p(profile[i]),.056,0x82c4aa,M.metal,4);
    }
    m.turn([[.915*h,r*.088,bronze],[h,r*.126,gold],[h+.035*h,r*.088,bronze],
      [h+.185*h,.028,gold]],7,M.metal);
  }

  // A true arch through the tower, running in the direction of travel.
  function portal(m){
    const p=(j,r,x)=>[x,8.94+sin(j*PI/12)*r,r*cos(j*PI/12)];
    for(let j=0;j<12;j++){
      const a=p(j,2.52,-2.65),b=p(j+1,2.52,-2.65),c=p(j,2.52,2.65),d=p(j+1,2.52,2.65);
      m.quad(a,c,d,b,0x89654c,ashlar);
      for(const s of both){
        const x=s*2.65,u=p(j,2.52,x),v=p(j+1,2.52,x);
        m.quad(u,v,[x,11.56,v[2]],[x,11.56,u[2]],0xa7452e,brick);
        const outer=(j===5||j===6)?3.06:2.923;
        const f=p(j,2.52,x+s*.176),g=p(j+1,2.52,x+s*.176);
        const l=p(j,outer,x+s*.176),r=p(j+1,outer,x+s*.176);
        m.quad(f,g,r,l,j%2?ivory:buff,ashlar);
        m.quad(u,v,g,f,0xb18a6b,ashlar);
        m.quad(l,r,p(j+1,outer,x),p(j,outer,x),buff,ashlar);
      }
    }
    for(const s of both){
      m.box(0,8.87,s*3.449,5.3,5.38,1.858,0xaa5134,brick);
      for(const e of both){
        m.box(2.712*e,7.63,2.724*s,.22,2.67,.392,buff,ashlar);
        m.box(2.712*e,8.93,2.904*s,.31,.236,.866,ivory,ashlar);
      }
    }
  }

  function clockHouse(m,sign){
    portal(m);
    m.box(0,16.566,0,5.3,10.012,8.756,0xb3593d,brick);
    for(const [y,h,trim,c] of [[11.84,.22,.21,buff],[12.197,.358,.51,ivory],
      [15.96,.21,.23,buff],[16.22,.297,.41,ivory],[20.26,.14,.26,buff],
      [21.079,.41,.69,ivory],[21.52,.464,.88,teal]]){
      m.box(0,y,0,5.3+trim,h,8.756+trim,c,ashlar);
    }
    for(const s of both){
      const f=m.at(0,0,s*4.378,s<0?PI:0);
      ledge(f,0,7.27,0,5.47,1.91,.121,buff,ashlar);
      arch(f,0,7.622,.133,1.48,3.187,ivory,dark,.161,.21,9);
      face(f,0,8.976,.168,.107,2.62,bronze);
      for(const y of [8.36,9.625])face(f,0,y,.169,1.37,.095,bronze);
      for(let i=-1;i<=1;i++){
        const x=i*1.24;
        arch(f,x,12.668,.019,.814,2.467,ivory,blue,.115,.121,7);
        face(f,x,13.665,.057,.073,1.935,copper);
        face(f,x,14.4,.077,.827,.081,ivory);
      }
      ledge(f,0,12.452,.01,4.305,.236,.706,teal,M.paint);
      fence(f.at(0,12.57,.687),4.09,12,bronze,.841);
      dial(f.at(0,18.271,.062),1.661);
      for(let j=-3;j<=3;j++)ledge(f,j*.644,20.697,.036,.305,.522,.311,buff,ashlar);
      const side=m.at(2.659*s,0,0,s*PI/2);
      for(let j=-2;j<=2;j++){
        const x=j*1.372;
        windowBay(side,x,13.992,.021,.78,1.814,ivory,j%2?blue:dark);
        if(sign===s||Math.abs(j)===2)arch(side,x,16.82,.017,.811,2.741,buff,dark,.139,.108,6);
      }
      for(const e of both){
        const v=f.at(e*2.276,0,-.251);
        v.box(0,13.751,0,.782,15.254,.816,buff,ashlar);
        v.box(0,13.68,.413,.382,14.643,.184,0xb5724d,brick);
        for(const y of [7.315,11.923,15.94,19.84])v.box(0,y,.093,.956,.341,1.074,ivory,ashlar);
        v.turn([[19.89,.486,buff],[21.37,.809,ivory],[22.87,.618,buff],[23,.891,ivory]],8,ashlar,false);
        for(const a of [0,e*PI/2])face(v.at(0,0,0,a),0,22.079,.754,.294,.917,dark,51);
        steepRoof(v.at(0,23,0),.924,3.41,false);
      }
    }
    // Lantern above the stairs. Gables sit below the roof's circular curb.
    m.turn([[21.47,3.087,teal],[21.87,2.872,bronze],[23.475,2.851,blue],
      [23.67,3.147,copper]],8,M.glass,false,true,PI/8);
    for(let j=0;j<8;j++){
      const p=m.at(0,0,0,j*PI/4);
      for(const x of [-1.093,0])p.box(x,22.585,2.65,.147,1.68,.179,ivory,M.paint);
      p.box(0,22.993,2.697,2.185,.089,.092,bronze,M.paint);
    }
    steepRoof(m.at(0,23.656,0),3.369,5.581,true);
    const vane=m.at(0,29.757,0);
    beam(vane,[-.942,0,0],[1.11,0,0],.055,gold,M.metal);
    vane.tri([1.267,0,0],[.775,.195,0],[.775,-.195,0],gold,M.metal);
    vane.quad([-.576,-.033,0],[-1.085,-.282,0],[-1.085,.282,0],[-.576,.122,0],crimson,M.metal);
  }

  function cutwater(m,world,s){
    const outline=[[8.822,-5.58],[11.52,-10.65],[13.93,-11.36],[18.59,-9.41],
      [20.411,-4.76],[20.411,4.76],[18.59,9.41],[13.93,11.36],[11.52,10.65],[8.822,5.58]];
    const ring=(y,w,c)=>outline.map(([x,z])=>[14.433+(x-14.433)*w,y,w*z,c]);
    const end=ring(2.62,.983,buff);
    m.skin([ring(-4,.98,0x514f48),ring(.34,.98,0x585443),ring(.85,.96,0x937861),
      ring(2.236,.96,0xb69673),ring(2.292,1.008,ivory),end],ashlar,false);
    m.cap(end,[14,2.62,0,buff],ashlar);
    for(const [x,z] of outline)world.circle(m.at(x,0,z),1.81);
    m.box(14.532,4.232,0,10.832,3.251,5.23,0x975e43,brick);
    m.box(14.579,5.963,0,11.137,.514,5.23,buff,ashlar);
    m.box(14.44,6.235,0,11.536,.142,5.047,0x695b50,ashlar);
    m.box(19.888,6.727,0,.286,.996,5.23,ivory,ashlar);
    for(const e of both){
      m.box(12.725,4.232,3.922*e,7.218,3.251,2.614,0x975e43,brick);
      m.box(12.724,5.963,3.983*e,7.325,.514,2.736,buff,ashlar);
      const f=m.at(14.51,0,5.249*e,e<0?PI:0);
      for(const x of [-4.19,-1.69,.815])arch(f,x*e,2.614,.05,1.46,2.677,buff,0x413731,.226,.173,6);
      maple(m.at(13.655,2.62,7.867*e,.46*e),k.stream(5839+13*e+s),e*s>0?7.47:6.83,0xc32a1a);
      const q=k.stream(7285+42*e+s);
      broom(m.at(13.53,2.632,9.632*e),q,3,1.439);
      lantern(m.at(10.47,2.62,6.915*e),3.97);
      // The abutment stair is cut into a return by the river. Its inner
      // end opens onto the walkway rather than a road ending in midair.
      const stairs=m.at(17.575,0,2.623*e,e<0?PI:0);
      for(let j=0;j<20;j++){
        const rise=(20-j)*.179;
        stairs.box(0,2.62+rise*.5,.146+j*.299,2.366,rise,.303,0xd3b28e,ashlar);
        if(j%4===0)for(const d of both)post(stairs,1.117*d,.146+j*.299,2.619+rise,1.026,.061,teal);
      }
      for(const d of both)beam(stairs,[1.115*d,7.261,.146],[1.115*d,3.687,6.111],.08,teal);
      fence(m.at(14.491,2.645,10.836*e,.395*e),3.859,8,teal);
      lantern(m.at(19.241,6.219,2.311*e),3.337);
      adult(m.at(16.715,6.303,1.76*e,s),1.739,e===s?crimson:teal,iron,e);
      const p=m.at(9.984,2.62,e*4.672);
      p.turn([[0,.521,dark],[.288,.53,iron],[.41,.383,teal],[3.58,.294,teal],
        [3.633,.519,bronze],[4.168,.447,blue],[4.224,.502,teal]],8,M.metal,false);
      p.turn([[4.21,.337,lamp],[4.771,.338,e*s>0?0xff4821:0x45ffbe]],9,M.light);
      p.turn([[4.77,.454,teal],[5.16,.037,bronze]],8,M.metal,false);
      for(let j=0;j<4;j++){
        const a=m.at(13.33+1.328*j,0,e*(11.054-.556*j),.396*e);
        a.box(0,1.084,0,.284,2.682,.284,0x594434,M.wood);
        a.box(0,1.743,0,.329,.21,.328,iron,M.metal);
      }
    }
  }

  function gallery(m){
    m.box(0,17.425,0,20.07,.551,3.79,teal,M.paint);
    m.box(0,20.178,0,20.09,.39,3.856,teal,M.paint);
    m.box(0,20.44,0,20.1,.139,3.659,bronze,M.metal);
    for(const s of both){
      const f=m.at(0,0,s*1.704,s<0?PI:0);
      for(let j=0;j<12;j++){
        const x=(j-6)*1.664;
        beam(f,[x,17.71,0],[x+.835,20.01,0],.146,ivory,M.paint,4);
        beam(f,[x+.835,20.01,0],[x+1.664,17.71,0],.146,ivory,M.paint,4);
        f.box(x,18.806,-.127,.106,2.49,.118,crimson,M.metal);
        f.box(x,17.671,.054,.477,.364,.262,teal,M.paint);
        disk(f,x,17.672,.221,.102,.044,gold,M.metal,6);
        f.box(x+.412,17.306,.223,1.087,.076,.06,lamp,M.light);
      }
      for(const y of [17.638,19.982])f.box(0,y,.114,20.028,.137,.201,copper,M.paint);
      // A framed rose at the crown of the span.
      disk(f,0,18.846,.211,1.845,.23,teal,M.paint,18);
      disk(f,0,18.846,.449,1.56,.095,gold,M.metal,18);
      disk(f,0,18.846,.539,1.412,.095,crimson,M.paint,18);
      for(let j=0;j<8;j++){
        const a=j*PI/4,p=(w,d)=>[sin(a)*w+cos(a)*d,18.846+cos(a)*w-sin(a)*d,.653];
        const peak=p(j%2?.972:1.324,0),mid=[0,18.846,.963];
        f.tri(p(.41,-.242),peak,mid,gold,M.metal);
        f.tri(mid,peak,p(.41,.242),ivory,M.metal);
      }
    }
  }

  const crossing=t=>sin(t*.253+.24);
  function bascule(m,world){
    const leaf=world.move(m,t=>{
      const a=Math.max(0,Math.min(1,(.964-Math.abs(crossing(t)))/.705));
      return [0,0,0,0,0,1.054*a*a*(3-2*a)];
    });
    leaf.box(4.127,.018,0,8.314,.338,4.956,0x554f48,ashlar);
    for(let i=0;i<5;i++){
      leaf.box(.846+1.597*i,.196,0,.822,.028,.115,ivory,M.paint);
      leaf.box(.664+1.687*i,-.309,0,.221,.357,5.15,teal,M.paint);
    }
    for(const s of both){
      const f=leaf.at(0,0,s*2.444);
      f.box(4.136,-.116,0,8.307,.707,.271,crimson,M.paint);
      for(const y of [-.451,.234])f.box(4.116,y,0,8.264,.086,.351,ivory,M.paint);
      f.box(4.326,1.422,0,7.715,.178,.169,gold,M.metal);
      for(let j=0;j<7;j++){
        const x=.502+j*1.094;
        f.box(x+.547,-.089,s*.156,.97,.398,.086,0x7c2d26,M.paint);
        beam(f,[x,.242,0],[x+.549,1.411,0],.085,crimson,M.paint,4);
        beam(f,[x+.549,1.411,0],[x+1.094,.242,0],.085,crimson,M.paint,4);
        for(const y of [-.241,.077])disk(f,x,y,s*.14,.06,.053*s,bronze,M.metal,5);
      }
      for(const x of [.498,4.322,8.17])f.box(x,.799,0,.132,1.26,.209,teal,M.paint);
      f.box(8.167,1.52,0,.211,.255,.226,lamp,M.light);
      const hub=leaf.at(0,0,s*2.683,s<0?PI:0);
      disk(hub,0,0,-.789,.468,1.059,iron,M.metal);
      disk(hub,0,0,.241,.888,.167,bronze,M.metal,18);
      disk(hub,0,0,.423,.736,.06,dark,M.metal,16);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        beam(hub,[0,0,.51],[sin(a)*.784,cos(a)*.784,.51],.086,gold,M.metal);
      }
      disk(hub,0,0,.492,.322,.152,copper,M.metal);
    }
    // Bearings are fixed. Both approach decks clear the rotating handrail.
    m.box(-.25,-.437,0,.513,.932,5.761,teal,M.paint);
    for(const s of both)m.box(0,-.596,s*2.707,.911,.847,.447,iron,M.metal);
  }

  function launch(m,world){
    const hull=world.move(m,t=>[.42*cos(t*.253+.24),0,13.114*crossing(t),.037*sin(t*.506)],
      {length:8.1,beam:3.26,draft:.67});
    const edge=[[-1.222,-4.087],[-1.56,-3.121],[-1.605,1.442],[-1.149,3.153],[0,4.61],
      [1.149,3.153],[1.605,1.442],[1.56,-3.121],[1.222,-4.087]].reverse();
    const ring=(w,y,c)=>edge.map(([x,z])=>[w*x,y+Math.max(0,z-1.6)*.106,w*z,c]);
    const deck=ring(.98,1.068,0xc79257);
    hull.skin([ring(.68,-.96,iron),ring(.92,.01,crimson),ring(.95,.12,gold),ring(.968,.18,ivory),
      ring(1,.887,teal),ring(1.023,.921,dark),ring(1.021,1.026,iron),deck],M.paint,false);
    hull.cap(deck,[0,1.068,0,0xad6d3e],M.wood);
    hull.box(0,1.498,-.764,2.571,.912,5.51,ivory,M.wood);
    hull.box(0,2.419,-.761,2.391,1.096,5.278,blue,M.glass);
    hull.box(0,2.947,-.746,2.782,.185,5.791,0x823221,M.wood);
    hull.box(0,3.066,-.776,2.602,.119,5.551,buff,M.wood);
    for(const s of both){
      for(let i=0;i<6;i++)hull.box(1.204*s,2.438,-3.4+1.054*i,.104,1.024,.119,ivory,M.wood);
      for(const y of [1.923,2.583])hull.box(1.212*s,y,-.776,.077,.081,5.256,buff,M.wood);
      for(let i=0;i<3;i++)hull.box((i-1)*1.036,2.39,-.761+s*2.68,.112,.976,.151,ivory,M.wood);
      for(let j=0;j<3;j++){
        const f=hull.at(s*1.588,.577,-2.945+j*1.771);
        f.turn([[-.32,.08,iron],[-.256,.14,snow],[.284,.158,snow],[.384,.064,teal]],6,M.paint);
        beam(f,[0,.384,0],[-.146*s,.64,0],.021,iron);
      }
    }
    adult(hull.at(0,1.151,2.49),1.693,crimson);
    flag(hull.at(-.325,1.062,-3.864),2.468,.828,[crimson,ivory,teal]);
    hull.turn([[3.121,.289,teal],[3.653,.278,crimson],[3.843,.343,iron]],8,M.metal);
  }

  function bridges(m,q,world){
    for(const s of both){
      const bay=m.at(0,0,0,s<0?PI:0);
      cutwater(bay,world,s);
      clockHouse(m.at(12.65*s,0,0),s);
      bascule(m.at(s*8.342,6.117,0,s>0?PI:0),world);
    }
    gallery(m);
    launch(m,world);
  }

  function rotunda(m){
    m.turn([[-.17,4.69,buff],[.24,4.577,ivory],[.33,4.318,buff],
      [.61,4.268,buff],[.68,4.071,ivory],[.91,4.039,buff]],8,ashlar,false);
    for(let i=0;i<8;i++){
      const p=m.at(0,0,0,i*PI/4);
      const f=p.at(0,.89,3.682);
      f.turn([[0,.308,teal],[.162,.322,teal],[.829,.18,copper],[.976,.202,bronze],
        [4.191,.129,teal],[4.317,.329,bronze],[4.591,.336,teal]],7,M.metal);
      const rail=m.at(0,.91,0,(i+.5)*PI/4).at(0,0,3.407);
      if(i!==0&&i!==4)fence(rail,2.833,6,copper);
      for(const s of both)beam(rail,[s*1.418,3.288,0],[s*.383,4.457,0],.081,bronze);
    }
    m.turn([[5.379,4.812,teal],[5.574,4.846,bronze],[5.691,4.51,copper],
      [7.129,1.58,teal],[7.324,1.631,bronze],[8.276,1.27,ivory]],8,M.paint,false);
    steepRoof(m.at(0,8.225,0),1.85,2.276,false);
    adult(m.at(1.465,.912,1.316,-.612),1.76,blue);
    adult(m.at(.592,.912,2.188,1.929),1.592,crimson);
  }

  function moonBridge(m){
    const at=(i,y,z)=>[.741*i,2.551-y-.0236*i*i,z];
    for(let i=-10;i<10;i++){
      m.quad(at(i,0,1.254),at(i+1,0,1.254),at(i+1,0,-1.254),at(i,0,-1.254),
        i%2?0xb37f54:0x9d6943,M.wood);
      for(const s of both){
        const z=s*1.235;
        m.quad(at(i,.571,z),at(i+1,.571,z),at(i+1,0,z),at(i,0,z),crimson,M.paint);
        for(const y of [.572,-1.056,-.426])beam(m,at(i,y,z),at(i+1,y,z),.087,y>0?bronze:crimson);
        if(i%2===0){
          beam(m,at(i,0,z),at(i,-1.293,z),.109,crimson);
          beam(m,at(i,-1.289,z),at(i,-1.48,z),.136,gold);
        }
      }
    }
    adult(m.at(.73,2.534,.48,1.368),1.78,teal,iron,1);
    adult(m.at(-.84,2.514,.33,-1.37),1.587,buff,iron,-1);
  }

  // Preserved tram and a raised diamond pantograph on a short exhibition track.
  function tram(m){
    for(let j=-9;j<=9;j++)m.box(.933*j,.076,0,.282,.18,2.594,0x68402d,M.wood);
    for(const s of both){
      m.box(0,.207,s*.799,17.963,.127,.121,iron,M.metal);
      for(const e of both){
        const b=m.at(e*3.46,0,.864*s,s>0?0:PI);
        disk(b,0,.714,-.118,.45,.326,iron,M.metal);
        disk(b,0,.714,.209,.258,.081,bronze,M.metal);
      }
    }
    m.box(0,1.099,0,10.367,.741,2.379,iron,M.metal);
    m.box(0,1.981,0,11.115,1.657,2.877,crimson,M.paint);
    m.box(0,3.319,0,11.064,1.684,2.791,ivory,M.wood);
    m.box(0,4.232,0,11.583,.277,3.256,teal,M.paint);
    m.box(0,4.512,0,9.43,.324,2.083,copper,M.paint);
    for(const s of both){
      const f=m.at(0,0,1.427*s,s<0?PI:0);
      for(let j=-3;j<=3;j++)windowBay(f,1.159*j,3.296,0,.908,1.106,buff,blue,false);
      for(const d of both){
        ledge(f,d*4.761,2.642,0,1.157,2.803,.095,0x8c4c2b,M.wood);
        face(f,d*4.761,3.29,.116,.864,1.136,blue,51);
        face(f,d*4.761,2.615,.127,.068,2.773,bronze);
      }
      face(f,0,2.356,.033,8.036,.117,gold);
      const front=m.at(5.572*s,0,0,s*PI/2);
      face(front,0,3.311,0,2.329,1.163,blue,M.glass);
      disk(front,0,1.917,0,.307,.146,bronze,M.metal);
      disk(front,0,1.917,.148,.221,.07,lamp,M.light);
      for(const d of both){
        beam(m,[0,4.658,.6*d],[1.44*s,5.789,.6*d],.068,dark);
        beam(m,[1.44*s,5.789,.6*d],[0,6.873,.6*d],.068,dark);
      }
    }
    m.box(0,6.868,0,.107,.116,2.251,steel,M.metal);
    adult(m.at(4.749,0,2.55,PI),1.701,0x2d6d75);
  }

  function windLeaves(m,world){
    m.turn([[-.16,2.631,buff],[.477,2.577,ivory],[.593,1.718,teal],[1.76,1.224,copper],
      [2.192,.663,bronze],[7.179,.227,teal]],10,M.metal);
    const stem=world.move(m,t=>[0,7.275,0,.433*t]);
    for(let j=0;j<5;j++){
      const p=stem.at(0,0,0,j*TAU/5);
      const phase=.57*j;
      const at=(w,t)=>[5.98*t-.72*t*t,phase-1.189+4.81*t*t+w*.83,1.991*t+w*.436];
      for(let i=0;i<8;i++){
        const a=i/8,b=a+.125;
        beam(p,at(0,a),at(0,b),.082,bronze,M.metal);
        for(const s of both){
          const edge=t=>at(s*1.348*sin(.051+t*3.046),t);
          const fold=t=>[...at(0,t).slice(0,2),at(0,t)[2]-.16];
          p.quad(edge(a),edge(b),fold(b),fold(a),s>0?gold:scarlet,M.metal);
          beam(p,at(0,a),edge(b),.034,ivory,M.paint,4);
        }
      }
      beam(p,[0,-1.23,0],at(0,.099),.082,teal,M.metal);
    }
    stem.turn([[-1.402,.355,teal],[1.395,.332,bronze],[1.85,.59,gold],[2.364,.164,bronze]],9,M.metal);
  }

  function rowing(m,world){
    m.box(0,2.263,0,11.274,4.718,6.487,0xab553d,brick);
    for(const x of [-3.455,0,3.455]){
      arch(m,x,.052,3.274,2.661,3.853,buff,0x4c4137,.13,.126,8);
      for(let i=-3;i<=3;i++)face(m,x+i*.352,1.356,3.315,.331,2.663,i%2?teal:0x1e635e,M.wood);
      for(const y of [.63,2.437])face(m,x,y,3.335,2.49,.136,0x71442d);
      windowBay(m,x,2.634,-3.277,1.625,2.143,ivory,blue);
    }
    k.shore.hip(m,0,4.58,0,12.227,7.474,2.749,1.927,0x995137,tile);
    for(const s of both){
      const f=m.at(s*5.657,0,0,s*PI/2);
      for(const x of [-1.592,1.592])windowBay(f,x,2.471,.021,1.28,2.479,buff,blue);
      // Level boarding stage over the sloped lip, followed by a gangway.
      for(let i=0;i<17;i++){
        const step=m.at(3.455*s,-.197*Math.max(0,i-8),3.49+.408*i);
        step.box(0,0,0,2.413,.141,.404,0x8b5f38,M.wood);
      }
      for(const x of [-1.019,1.019]){
        const u=x+3.455*s;
        beam(m,[u,-.148,3.53],[u,-.148,6.818],.134,iron);
        beam(m,[u,-.148,6.818],[u,-1.703,10.084],.137,iron);
        post(m,u,9.774,-3.77,2.907,.136,0x623a24,M.wood);
      }
    }
    const skiff=world.move(m,t=>[.15*sin(t*.534),-2.27,11.224,1.55+.05*sin(.56*t)],
      {length:5.7,beam:1.425,draft:.24});
    skiff.turn([[-.36,.174,dark,0,0,13],[.064,.573,teal,0,0,4.616],
      [.516,.735,copper,0,0,4.078],[.553,.71,ivory,0,0,4.068],[.102,.536,0x804d2d,0,0,4.66]],12,M.wood,false);
    for(const z of [-1.174,0,1.174])skiff.box(0,.436,z,1.313,.083,.301,buff,M.wood);
  }

  function park(m,q,i,world){
    if(i===1){
      for(const s of both){
        const bank=spit(m.at(s*8.944,0,0),q,world,5.576,8.886,2.28,.052,true);
        maple(bank.at(s*.73,0,-1.666),q,9.11+s,0xce3320);
        broom(bank.at(s*.62,0,3.784),q,4,1.89);
      }
      moonBridge(m.at(0,2.125,0));
      return;
    }
    const h=[2.92,0,2.674,4.324,2.27][i];
    const bank=spit(m,q,world,13.86,[11.45,0,9.583,12.13,8.432][i],h,.091,true);
    if(i===0)rotunda(bank.at(-2.611,0,-.339,.095));
    if(i===2)tram(bank.at(0,0,1.657,-.064));
    if(i===3)windLeaves(bank.at(1.435,0,-2.588),world);
    if(i===4)rowing(bank.at(0,0,-.615),world);
    const trees=[[[5.468,.746,11.7],[-7.452,-2.573,8.4]],[],
      [[-6.843,-2.553,8.2],[4.821,-3.282,10.8]],
      [[-6.221,.524,8.94],[6.282,3.63,7.91]],[[7.485,-.773,8.96],[-7.537,-.19,7.46]]][i];
    for(const [x,z,height] of trees)maple(bank.at(x,0,z,q(0,TAU)),q,height,x<0?0xa82a24:0xd43a1f);
    for(const s of both){
      const z=i===4?3.47:4.778;
      broom(bank.at(s*5.873,0,z),q,4,1.937);
      if(i!==4)lantern(bank.at(s*2.983,0,z+1.052),3.755);
    }
  }

  function truss(m){
    for(const s of both){
      const f=m.at(0,0,s*1.524,s<0?PI:0);
      for(const y of [.582,6.319]){
        f.box(0,y,0,9.714,.721,.426,crimson,M.paint);
        for(const e of both)f.box(0,y+e*.339,0,9.743,.117,.764,bronze,M.metal);
      }
      for(let i=0;i<=4;i++){
        const x=(i-2)*2.247,y=i%2?.982:5.931;
        f.box(x,3.446,0,.174,5.275,.194,teal,M.metal);
        if(i<4)beam(f,[x,y,0],[x+2.247,6.913-y,0],.271,scarlet,M.paint,5);
        f.box(x,y,.124,.731,.808,.394,teal,M.paint);
        disk(f,x,y,.319,.188,.091,gold,M.metal,7);
      }
      for(const y of [.581,6.307])m.box(s*4.461,y,0,.45,.463,3.28,teal,M.metal);
    }
    for(const x of [-2.235,0,2.235])m.box(x,.587,0,.311,.561,3.173,iron,M.metal);
  }

  function cityMark(m){
    for(const s of both){
      const f=m.at(3.584*s,0,0,s>0?PI:0);
      f.box(0,2.679,0,1.593,5.358,2.189,ivory,ashlar);
      for(const y of [.564,3.612,5.027])f.box(0,y,0,1.964,.448,2.438,crimson,M.paint);
      steepRoof(f.at(0,5.273,0),1.661,2.995,false);
      for(const e of both){
        face(f.at(0,0,e*1.133,e>0?0:PI),0,4.251,0,.567,.88,blue,51);
        beam(f,[.377,1.743,e*.536],[2.923,4.203,e*.536],.268,teal);
        beam(f,[.542,1.341,e*.536],[2.994,3.813,e*.536],.142,gold);
        beam(f,[.356,5.224,e*.536],[2.92,4.203,e*.536],.109,bronze);
      }
      disk(f,0,1.653,-1.264,.552,2.556,bronze,M.metal,9);
    }
    m.box(0,.22,0,9.971,.44,2.492,teal,M.paint);
  }

  atlas.add("bridges",{main:bridges,shore:park,barrier:truss,emblem:cityMark,
    view:{distance:96,x:6.42,width:45,angle:-.66}});

  // At the freight basin the tide runs against concrete capping beams,
  // steel piles, rubber fenders and a yellow line along the working apron.
  function apron(m,world){
    const plan=[[-17.46,-10.07],[-14.267,-12.24],[13.884,-12.24],[17.46,-9.561],
      [17.46,10.989],[14.126,13.674],[-13.91,13.674],[-17.46,11.06]];
    const ring=(y,w,c)=>plan.map(([x,z])=>[x*w,y,z*w,c]);
    const level=ring(2.16,.997,0x948f82);
    m.skin([ring(-4,.979,0x343838),ring(.453,.979,0x5c584c),ring(.656,.977,0x826957),
      ring(1.757,.977,0x877566),ring(1.819,1,0xbbb097),level],ashlar,false);
    m.cap(level,[0,2.16,0,0x8c867c],ashlar);
    for(let i=0;i<plan.length;i++){
      const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length],len=Math.hypot(u-x,v-z);
      const side=m.at((x+u)*.5,0,(z+v)*.5,Math.atan2(v-z,x-u));
      const n=Math.ceil(len/3.08);
      side.box(0,2.174,-.422,len*.971,.058,.232,gold,M.paint);
      for(let j=0;j<n;j++){
        const f=side.at((j+.5-n*.5)*len/n,0,0);
        world.circle(f,1.336);
        f.box(0,.909,-.243,.531,1.798,.536,iron,M.metal);
        f.box(0,.992,.073,.392,1.798,.223,rubber,M.matte);
        if(n>4&&j%3===0){
          f.turn([[2.122,.288,iron,0,-.722],[2.283,.266,iron,0,-.722],
            [2.632,.148,bronze,0,-.722],[2.747,.273,gold,0,-.722]],7,M.metal);
          for(const y of [.616,1.433])disk(f,0,y,.181,.076,.044,steel,M.metal,6);
        }
      }
      if(n>5)side.ladder(len/n*(n%2?1.5:1),.247,-.568,2.16);
    }
    const deck=m.at(0,2.161,0);
    for(const s of both){
      const curb=deck.at(s*15.498,0,6.998,s*PI/2);
      for(let j=0;j<7;j++){
        const x=1.147*j-4.46;
        curb.quad([x,.024,-.15],[x+.377,.024,-.15],[x+1.184,.024,1.223],[x+.824,.024,1.223],gold,M.paint);
      }
    }
    for(const z of [4.402,11.855]){
      deck.box(0,.022,z,31.224,.041,.129,ivory,M.paint);
      for(let j=-5;j<=5;j++)deck.box(j*2.83,.028,z-.348,1.324,.034,.098,gold,M.paint);
    }
    for(const x of [-15.471,15.471])deck.box(x,.143,8.064,.294,.31,6.385,iron,M.metal);
    return deck;
  }

  // Side sheets fold in and out between separate corner castings.
  // Rectangular locking bars and an inspection patch mark the short doors.
  function freight(m,c,detail=0){
    const edge=tint(c,.712),crest=tint(c,1.147),w=4.186;
    m.box(0,1.293,0,8.342,2.492,2.262,c,M.paint);
    for(const s of both){
      const f=m.at(0,0,1.143*s,s<0?PI:0);
      for(const y of [.087,2.494])f.box(0,y,0,8.389,.166,.174,edge,M.metal);
      const strip=(x,d,y)=>[x,y,d];
      for(let i=0;i<14;i++){
        const x=i*.584-4.088;
        const a=[x,x+.117,x+.188,x+.394,x+.481,x+.584];
        for(let j=0;j<4;j++){
          const base=j===2||j===3?.073:0,end=j===1||j===2?.073:0;
          f.quad(strip(a[j],base,.146),strip(a[j+1],end,.146),strip(a[j+1],end,2.456),
            strip(a[j],base,2.456),j===3?edge:j===1?crest:c,M.paint);
        }
      }
      for(const e of both){
        f.box(e*4.116,1.298,.028,.141,2.539,.171,edge,M.metal);
        if(detail)for(const y of [.119,2.448])f.box(e*4.106,y,.021,.185,.172,.226,iron,M.metal);
      }
      face(f,-3.591,1.91,.083,.526,.463,ivory);
      if(detail){
        face(f,-3.592,1.954,.089,.428,.079,iron);
        face(f,-3.649,1.814,.09,.306,.054,iron);
        const d=m.at(s*w,0,0,s*PI/2);
        for(const e of both){
          face(d,e*.527,1.293,.015,.962,2.318,tint(c,.887));
          for(const x of [.21,.805]){
            d.box(x*e,1.261,.079,.06,2.383,.084,steel,M.metal);
            d.box(x*e+.088,1.006,.125,.259,.07,.086,iron,M.metal);
          }
        }
      }
    }
  }

  function docker(m,c=orange){
    adult(m,1.764,c,dark);
    m.turn([[.934,.208,gold],[1.046,.237,gold]],6,M.paint,false,false);
    m.turn([[1.603,.186,gold],[1.666,.181,gold],[1.772,.113,gold]],7,M.paint);
  }

  function aerial(m,h){
    m.turn([[-.156,.184,iron],[.38,.166,snow],[.69*h,.081,steel],
      [.72*h,.127,crimson],[h,.057,ivory]],7,M.metal);
    m.turn([[h-.04,.131,crimson],[h+.278,.112,0xff293a]],7,M.light);
  }

  function radar(m,world,r){
    m.turn([[0,.535,iron],[.291,.443,steel],[1.454,.292,ivory],[1.587,.468,iron]],9,M.metal);
    const f=world.move(m,t=>[0,1.604,0,.81*t]);
    f.box(0,.418,0,1.361,.788,.738,ivory,M.paint);
    f.box(0,.876,0,2*r,.519,.621,snow,M.paint);
    for(const s of both){
      f.box(s*(r-.249),.882,0,.498,.562,.662,scarlet,M.paint);
      beam(f,[0,.191,0],[s*r*.672,.649,0],.083,steel,M.metal);
    }
  }

  // Inverted sloping panes give a clear sight line to the foot of the
  // tower. A maintenance catwalk, shaded sill and fascia follow each bay.
  function cabin(m,r,h,n){
    const a=PI/n,b=r*.844,edge=cos(a),span=sin(a)*2;
    const ring=(y,w,c)=>[y,w*r,c];
    m.turn([ring(-.31,.887,steel),ring(0,.986,ivory),ring(.169,1,iron),ring(.348,1,ivory),
      ring(.541,.827,iron),ring(.994,.842,aqua)],n,M.paint,false,true,a);
    m.turn([ring(h-.119,1.04,dark),ring(h+.124,1.059,iron),ring(h+.294,1.058,aqua),
      ring(h+.47,1.054,snow),ring(h+.755,.889,snow)],n,M.paint,false,true,a);
    for(let i=0;i<n;i++){
      const f=m.at(0,0,0,2*a*i),p=(u,y,v)=>[u*v*span*.5,y,v*edge];
      for(let j=0;j<2;j++){
        const u=j-1,v=j;
        const glass=(i+j)%3===0?0x326178:0x15455a;
        f.quad(p(u,.984,b),p(v,.984,b),p(v,h-.084,r),p(u,h-.084,r),glass,M.glass);
        beam(f,p(u,.936,b+.031),p(u,h-.063,r+.031),j?.048:.114,j?iron:snow,M.paint,5);
      }
      f.box(0,.821,b*edge,r*.838*span,.167,.179,orange,M.paint);
      const w=r*span;
      f.box(0,.995,r*edge,w,.065,.076,steel,M.metal);
      f.box(0,1.363,r*edge,w,.099,.085,ivory,M.paint);
      for(const x of [-w*.5,0])post(f,x,r*edge,.338,1.038,.052,iron,M.metal);
      f.box(0,h+.179,1.061*r*edge,w*.79,.104,.076,0x45fffc,M.light);
    }
  }

  function bayNumber(m){
    // Relief numerals on enamel. The control tower marks berth 34.
    m.box(0,0,0,3.593,2.815,.17,iron,M.metal);
    m.box(0,0,.098,3.39,2.602,.106,0x126073,M.paint);
    for(const s of both){
      for(const y of [-.497,.497])m.box(.79*s+.508,y,.179,.216,.947,.137,snow,M.paint);
      m.box(.79*s,0,.179,1.138,.19,.132,snow,M.paint);
      m.box(-.79,.991*s,.179,1.158,.183,.134,snow,M.paint);
      for(const y of [-1.113,1.113])disk(m,1.524*s,y,.159,.058,.037,gold,M.metal,6);
    }
    m.box(.272,.498,.179,.208,1.146,.137,snow,M.paint);
  }

  function control(m,world){
    m.turn([[-.32,3.892,iron],[.372,3.971,steel],[1.078,3.28,snow],[4.528,3.193,snow],
      [4.833,3.238,aqua],[5.138,2.717,blue],[16.19,2.411,steel],
      [16.458,2.748,iron],[18.742,4.633,snow],[19.132,4.823,steel]],8,M.paint,false,true,PI/8);
    for(let j=0;j<8;j++){
      const f=m.at(0,0,0,j*PI/4);
      if(j===0){
        f.box(0,1.477,3.435,1.99,2.973,.943,iron,M.metal);
        face(f,0,1.433,3.932,1.631,2.831,aqua,M.paint);
        face(f,0,1.688,3.965,1.313,1.36,blue,M.glass);
        face(f,0,1.443,3.98,.063,2.863,snow);
        f.box(0,3.131,3.599,2.67,.228,1.838,aqua,M.paint);
        f.box(0,2.991,4.314,1.691,.083,.111,lamp,M.light);
      }else windowBay(f,0,2.869,3.019,1.558,1.648,snow,blue);
      if(j%2===0){
        f.box(0,10.698,2.401,1.935,11.492,.562,iron,M.metal);
        for(let i=0;i<8;i++){
          const y=5.728+i*1.364;
          face(f,0,y,2.693,1.685,1.203,i%3?blue:0x38748a,51);
          face(f,-.296,y,2.733,.072,1.258,steel);
        }
        f.box(-1.054,10.757,2.285,.348,11.68,.735,orange,M.paint);
      }else{
        f.box(0,10.774,2.493,1.786,11.648,.976,snow,M.paint);
        for(let i=0;i<4;i++)face(f,0,6.36+i*2.772,2.991,1.357,.309,aqua);
      }
      beam(f,[0,14.627,2.619],[0,18.693,4.388],.284,snow,M.paint,5);
      beam(f,[0,16.428,2.633],[0,18.655,4.629],.137,orange,M.paint,5);
      f.box(0,18.921,4.432,2.753,.217,.527,aqua,M.paint);
    }
    for(const s of both){
      const f=m.at(0,0,s*2.983,s<0?PI:0);
      for(const x of [-1.343,1.343])f.box(x,9.134,-.313,.113,2.931,.635,steel,M.metal);
      bayNumber(f.at(0,9.134,.034));
    }
    // Service deck supporting the outriggers beneath the observation cab.
    m.turn([[14.116,3.306,iron],[14.198,3.724,steel],[14.504,3.698,aqua]],12,M.metal,false,true,PI/12);
    for(let i=0;i<12;i++){
      const n=m.at(0,0,0,i*PI/6);
      fence(n.at(0,14.492,3.486),1.869,1,ivory,.942);
      beam(n,[0,12.84,2.417],[0,14.162,3.439],.119,iron,M.metal,4);
      n.box(0,14.314,3.581,.42,.113,.083,lamp,M.light);
    }
    cabin(m.at(0,19.226,0),5.528,3.945,12);
    m.turn([[23.907,3.082,iron],[24.191,3.286,aqua],[25.289,2.868,steel],
      [25.391,2.997,snow]],10,M.paint,false);
    radar(m.at(0,25.376,0),world,3.765);
    for(const s of both){
      const p=m.at(s*3.436,23.909,-2.62);
      aerial(p,6.691+s*.731);
      for(let i=0;i<4;i++)p.box(0,3.461+i*.486,0,1.218-.175*i,.061,.092,iron,M.metal);
      beam(p,[0,3.21,0],[-s*1.528,.067,-.902],.043,steel,M.metal);
    }
    docker(m.at(1.89,0,3.663,.751));
  }

  // The travelling straddle carrier runs on its own marked lane in
  // front of the stack. The load, spreader and inner hoist tubes share
  // a vertical stroke. Upper sleeves stay with the chassis.
  const travel=t=>8.735*sin(.219*t+.413);
  function carrier(m,world){
    const truck=world.move(m,t=>[travel(t),0,0]);
    const box=world.move(m,t=>[travel(t),1.343+1.794*cos(.219*t+.413)**2,0]);
    freight(box,0x039f9f,1);
    for(const s of both){
      truck.box(0,1.738,s*2.206,11.898,.654,.801,orange,M.paint);
      truck.box(0,10.368,s*2.208,11.637,.711,.832,orange,M.paint);
      truck.box(0,10.016,s*2.208,11.672,.169,.981,iron,M.metal);
      box.box(0,2.911,s*.923,8.558,.578,.407,gold,M.paint);
      for(const d of both){
        const f=truck.at(d*5.176,0,s*2.224,s<0?PI:0);
        f.box(0,5.743,0,.756,7.9,.699,scarlet,M.paint);
        for(const y of [2.361,9.403])f.box(0,y,0,.967,.702,.889,orange,M.paint);
        f.box(0,5.933,.339,.251,7.188,.087,gold,M.paint);
        f.box(0,10.867,0,.199,.511,.237,iron,M.metal);
        f.box(0,11.227,0,.257,.293,.277,0xff5238,M.light);
        for(const e of both){
          const wheel=f.at(.676*e,.761,0);
          disk(wheel,0,0,-.415,.751,.886,rubber,M.matte,12);
          disk(wheel,0,0,.468,.462,.056,steel,M.metal);
          disk(wheel,0,0,.529,.298,.092,iron,M.metal);
          disk(wheel,0,0,.623,.14,.037,gold,M.metal,7);
        }
        beam(truck,[d*5.177,6.724,s*2.226],[d*2.13,10.07,s*2.226],.238,orange);
        const x=d*3.411,z=s*.933;
        post(box,x,z,3.126,3.736,.083,steel,M.metal);
        post(truck,x,z,7.965,2.452,.123,iron,M.metal);
        post(truck,x,z,7.889,.311,.172,orange);
        box.box(3.976*d,2.776,z,.399,.441,.462,iron,M.metal);
        for(let i=0;i<5;i++){
          const a=d*(.346+i*.772),b=a+.252*d,v=1.148*s;
          box.quad([a,2.689,v],[b,2.689,v],[b+.314*d,3.156,v],[a+.314*d,3.156,v],dark,M.paint);
        }
      }
      for(const y of [2.003,10.286])truck.box(s*5.165,y,0,.678,.571,4.619,orange,M.paint);
      truck.box(3.404*s,10.327,0,1.315,.621,4.557,iron,M.metal);
      truck.box(3.413*s,10.934,0,1.97,.587,2.988,snow,M.paint);
      box.box(s*2.916,2.95,0,.982,.607,2.353,orange,M.paint);
    }
    const cab=truck.at(4.567,0,3.115);
    cab.box(0,8.139,0,2.388,.561,1.671,aqua,M.paint);
    cab.box(0,9.171,0,2.264,1.514,1.497,blue,M.glass);
    cab.box(0,10.052,0,2.608,.251,1.995,snow,M.paint);
    for(const x of [-1.084,0,1.084])cab.box(x,9.158,.746,.104,1.569,.108,snow,M.paint);
    cab.box(0,8.771,.761,2.28,.071,.089,iron,M.metal);
    truck.ladder(-5.178,2.769,1.931,10.764,ivory);
    fence(truck.at(-.937,10.711,2.448),7.929,6,ivory);
    for(let i=-5;i<=5;i++)face(truck,i*.598,1.736,2.631,.301,.157,ivory,M.light);
    // Brake manifolds, exposed service runs and lifting-point markers.
    for(const s of both){
      const p=truck.at(0,0,2.667*s,s<0?PI:0);
      for(const x of [-4.62,4.62]){
        p.box(x,5.877,-.243,.265,5.241,.324,steel,M.metal);
        for(let l=0;l<4;l++)p.box(x,4.118+1.314*l,-.371,.587,.114,.217,iron,M.metal);
        p.box(x,2.697,-.146,.746,.822,.531,iron,M.metal);
        for(let i=0;i<4;i++)p.box(x,2.454+i*.145,.111,.622,.068,.071,steel,M.metal);
      }
      for(const x of [-5.168,5.168]){
        disk(p,x,7.991,.015,.194,.087,lamp,M.light,7);
        disk(p,x,3.225,.015,.148,.113,0xff4333,M.light,7);
      }
      p.box(0,10.366,0,3.094,.627,.091,iron,M.metal);
      for(let i=0;i<6;i++)face(p,0,10.148+.08*i,.068,2.744,.029,steel);
    }
  }

  function coil(m,r,z){
    const ring=(w,d,c)=>Array.from({length:16},(_,i)=>[r*w*cos(i*PI/8),r*w*sin(i*PI/8),d,c]).reverse();
    const rows=[ring(.453,-z,steel),ring(.453,z,iron),ring(.987,z,steel),
      ring(1,.91*z,ivory),ring(1,-z,steel),ring(.453,-z,iron)];
    m.skin(rows,M.metal);
    for(const s of both)m.skin([ring(1.007,.59*z*s,orange),ring(1.009,.72*z*s,orange)],M.paint);
  }

  function derrick(m){
    m.turn([[-.16,3.042,iron],[.744,3.058,steel],[1.087,2.738,scarlet],[2.074,2.119,orange],
      [10.647,1.567,orange],[11.855,2.316,iron],[12.271,2.29,snow],[12.6,2.83,orange]],10,M.paint,false);
    for(let j=0;j<10;j++){
      const side=m.at(0,0,0,j*PI/5);
      beam(side,[0,.849,2.571],[0,9.71,1.52],.18,scarlet,M.paint,4);
      beam(side,[0,9.16,1.683],[0,12.58,2.958],.169,iron);
    }
    m.box(.463,12.899,0,7.381,.742,5.738,scarlet,M.paint);
    m.box(2.093,14.458,0,3.724,2.446,4.654,snow,M.paint);
    for(let j=0;j<6;j++)face(m,2.028,13.665+.285*j,2.336,2.606,.112,iron);
    m.box(-2.106,14.63,2.126,2.124,2.313,1.817,orange,M.paint);
    m.box(-2.106,14.918,2.216,2.271,1.334,1.857,blue,M.glass);
    m.box(-2.106,15.872,2.228,2.552,.278,2.036,ivory,M.paint);
    for(const x of [-3.046,-1.16])m.box(x,14.877,3.123,.133,1.769,.103,orange,M.paint);
    const at=(i,u,s)=>[-2.06-i*1.485+.726*u,14.09+i*1.396+1.117*u,s*(1.029-.046*i)];
    for(const s of both){
      const peak=[.221,22.731,s*1.118];
      beam(m,[2.224,15.586,s*1.487],peak,.239,orange);
      beam(m,[-1.065,13.201,s*1.053],peak,.271,orange);
      beam(m,peak,at(8,1,s),.058,iron,M.metal);
      beam(m,[3.49,15.616,s*1.47],peak,.056,steel,M.metal);
      for(let j=0;j<8;j++){
        for(const u of [0,1])beam(m,at(j,u,s),at(j+1,u,s),.17,j===7?ivory:orange);
        beam(m,at(j,0,s),at(j,1,s),.109,scarlet);
        beam(m,at(j,j%2,s),at(j+1,1-j%2,s),.104,snow);
      }
      if(s>0)for(let j=0;j<=8;j++)beam(m,at(j,0,-1),at(j,0,1),.124,scarlet);
      beam(m,at(8,0,s),at(8,1,s),.152,scarlet);
      disk(m,-13.93,25.24,s*.512,.549,.316*s,iron,M.metal);
      disk(m,-13.93,25.24,s*.852,.269,.139*s,gold,M.metal);
      beam(m,[-14.376,25.236,s*.645],[-14.31,16.985,.416*s],.074,dark,M.metal);
      beam(m,[-13.482,25.236,s*.645],[-13.548,16.985,.416*s],.074,dark,M.metal);
      beam(m,[-13.925,16.443,.116*s],[-13.925,13.894,1.553*s],.089,iron,M.metal);
    }
    beam(m,at(8,1,-1),at(8,1,1),.213,orange);
    m.box(0,22.658,0,.846,.653,2.795,gold,M.paint);
    aerial(m.at(0,22.913,0),1.874);
    m.box(-13.931,16.835,0,1.249,1.058,1.022,orange,M.paint);
    // Service ladder and stays at the crane machinery deck.
    for(const s of both)beam(m,[1.264,12.998,s*2.688],[1.264,15.711,s*2.539],.068,snow);
    m.ladder(.281,2.331,1.051,12.684,gold);
    for(let i=0;i<5;i++)beam(m,[.281,2.074+2.333*i,1.394],[.281,2.074+2.333*i,2.312],.101,iron,M.metal);
    for(const s of both)disk(m,-13.921,16.847,s*.511,.361,.125*s,iron,M.metal);
    coil(m.at(-13.921,14.294,0),1.341,1.232);
    beam(m,[-13.92,13.894,-1.586],[-13.92,13.894,1.586],.182,iron,M.metal);
    fence(m.at(.319,13.271,-2.716),6.885,7,ivory);
  }

  function flood(m,h,c){
    m.turn([[-.271,.614,iron],[.983,.577,steel],[1.156,.289,c],[h-.801,.206,c]],8,M.metal);
    for(const y of [h-2.633,h-1.024])m.box(0,y,0,4.839,.227,.294,iron,M.metal);
    for(const s of both){
      beam(m,[0,h-4.483,0],[1.983*s,h-2.694,0],.092,iron,M.metal);
      for(let i=-1;i<=1;i++){
        const f=m.at(1.658*i,h-1.867+.706*s,0,.224*i);
        f.box(0,0,0,1.511,1.159,.641,steel,M.metal);
        face(f,0,0,.337,1.267,.925,snow,M.light);
        for(const x of [-.238,.238])face(f,x,0,.357,.056,.933,bronze);
      }
    }
    aerial(m.at(0,h-.769,0),1.342);
  }

  const crates=[0x235594,0xd6442b,0x168284,0xe89a25,0xeedebe,0xb5352e,0x507358];
  function docklands(m,q,world){
    const deck=apron(m,world);
    control(deck.at(-9.753,0,-2.036,-.104),world);
    carrier(deck.at(0,0,8.106),world);
    derrick(deck.at(11.461,0,-7.752));
    flood(deck.at(-15.437,0,-8.07,.23),16.31,aqua);
    for(const [x,z,n,start] of [[.512,1.12,2,4],[9.116,1.12,1,1],[.512,-1.713,3,3],
      [9.116,-1.713,3,1],[.512,-4.549,4,0],[.512,-7.384,2,2]]){
      for(let j=0;j<n;j++)freight(deck.at(x,2.577*j,z),crates[(start+2*j)%7],z>0);
    }
    for(const x of [3.71,9.067])docker(deck.at(x,0,3.285,-.39),x<5?gold:orange);
    for(let j=0;j<2;j++)coil(deck.at(14.869,1.157,-1.046+2.146*j),1.141,.968);
  }

  function saltGrass(m,q,r){
    // Dry bent stems and denser amber seed fans break up the riprap.
    for(let i=0;i<38;i++){
      const a=i*2.4,t=q(.17,1)*r,x=cos(a)*t,z=sin(a)*t*.53;
      const h=q(.67,2.98),dx=q(-.21,.93),tip=[x+dx,h,z+.19];
      const c=mix(0xd67e1b,0xffdf53,q(.25,.97));
      const mid=[x+.38*dx,h*.612,z+.11];
      m.tri([x,-.36,z],[mid[0]+.136,mid[1],mid[2]-.178],tip,c,M.leaf);
      m.tri([x,-.28,z],[x-.119,h*.21,z+.143],[x-.284,h*.73,z+.243],tint(c,.823),M.leaf);
      if(i%3===0)m.tri([tip[0]-.083,h*.871,tip[2]],[tip[0]+.133,h*.875,tip[2]-.111],
        [tip[0]+.155,h+.431,tip[2]+.051],0xffda73,M.leaf);
    }
  }

  function rangeLight(m){
    m.turn([[-.245,2.826,iron],[.85,2.783,steel],[1.016,2.63,ivory],[1.386,2.066,iron],
      [3.571,1.854,scarlet],[3.612,1.85,snow],[5.977,1.68,snow],[6.061,1.675,scarlet],
      [8.263,1.517,scarlet],[8.733,2.249,iron],[9.032,2.312,snow]],12,M.paint,false);
    m.turn([[9.022,1.328,teal],[9.435,1.286,dark],[10.951,1.287,dark],
      [11.087,1.536,iron],[11.407,.778,scarlet],[11.962,.184,crimson]],10,M.metal,false);
    for(let j=0;j<10;j++){
      const p=m.at(0,0,0,j*PI/5);
      face(p,0,10.18,1.301,.658,1.441,lamp,M.light);
      fence(p.at(0,9.043,2.149),1.378,1,iron);
      beam(p,[0,8.107,1.481],[0,8.731,2.139],.105,steel,M.metal);
    }
    m.box(0,1.496,2.334,1.151,2.477,.778,iron,M.metal);
    face(m,0,1.561,2.736,.97,2.402,aqua);
    m.ladder(-.021,-2.116,1.184,9.024);
    aerial(m.at(0,11.919,0),1.362);
  }

  function sock(m,world){
    m.turn([[0,.917,iron],[.728,.843,steel],[1.138,.65,orange],[9.291,.341,steel],
      [9.668,.392,scarlet],[12.31,.139,ivory]],9,M.paint);
    for(let i=0;i<3;i++){
      const side=m.at(0,0,0,i*TAU/3+.226);
      beam(side,[0,.104,4.423],[0,8.423,.282],.044,iron,M.metal,4);
      side.box(0,.274,4.427,.764,.647,.773,steel,M.metal);
    }
    const p=world.move(m,t=>[0,11.777,0,.63*sin(.54*t)-.35,0,.086*sin(2.61*t)]);
    const at=i=>[1.283+i*1.168,.21-i*.212,0];
    const radius=i=>.882-i*.116;
    for(let j=0;j<5;j++)p.rod(at(j),at(j+1),radius(j),radius(j+1),j%2?snow:scarlet,M.fabric,10);
    for(let i=0;i<8;i++){
      const ring=j=>[1.281,.211+.883*sin(j*PI/4),.883*cos(j*PI/4)];
      beam(p,ring(i),ring(i+1),.048,steel,M.metal,4);
      if(i%2===0)beam(p,[0,0,0],ring(i),.034,iron,M.metal,4);
    }
    m.ladder(0,.585,1.129,9.274);
  }

  function pilot(m,world){
    const p=world.move(m,t=>[.32*sin(t*.762),0,0,PI/2+.065*sin(.44*t)],
      {length:9.453,beam:3.415,draft:.785});
    const bow=[[-1.535,-4.513],[1.536,-4.513],[1.712,-2.193],[1.731,1.051],
      [1.223,3.716],[0,5.626],[-1.226,3.716],[-1.734,1.051],[-1.71,-2.193]];
    const ring=(w,y,c)=>bow.map(([x,z])=>[w*x,y+Math.max(0,z*.112),w*z,c]);
    const level=ring(.988,1.269,steel);
    p.skin([ring(.668,-1.133,crimson),ring(.895,.019,iron),ring(.971,.831,blue),
      ring(.998,.944,gold),ring(1.054,1.029,rubber),ring(1.053,1.189,rubber),level],M.paint,false);
    p.cap(level,[0,1.264,0,steel],M.metal);
    p.box(0,1.946,-.483,2.936,1.412,5.372,orange,M.paint);
    p.box(0,3.136,-.349,2.516,1.274,3.919,blue,M.glass);
    p.box(0,3.918,-.299,2.863,.331,4.26,ivory,M.paint);
    for(const s of both){
      for(const x of [-1.108,0,1.108])p.box(x,3.171,-.349+s*1.98,.061,1.275,.111,snow,M.paint);
      for(let j=-1;j<=2;j++)p.box(1.237*s,3.174,-.973+1.246*j,.149,1.261,.079,snow,M.paint);
      for(const y of [2.192,2.51])p.box(1.475*s,y,-.485,.087,.104,5.325,snow,M.paint);
      for(let j=0;j<3;j++){
        const f=p.at(s*1.703,.698,-2.935+j*1.856,s*PI/2);
        disk(f,0,0,0,.452,.226,rubber,M.matte,10);
        disk(f,0,0,.228,.197,.056,steel,M.metal,8);
      }
    }
    aerial(p.at(0,4.073,-1.346),2.166);
    p.box(0,5.553,-1.327,2.227,.232,.311,snow,M.paint);
    flag(p.at(-.69,1.282,-4.113),2.445,1.233,[aqua,snow]);
  }

  function repair(m,world){
    m.box(0,3.157,0,12.28,6.487,7.136,0x96432e,brick);
    for(let j=0;j<3;j++){
      const f=m.at((j-1)*4.084,0,0);
      const p=(s,x,y)=>[x,y,s*3.679];
      f.quad(p(-1,-2.048,6.361),p(1,-2.048,6.361),p(1,2.048,8.451),p(-1,2.048,8.451),steel,M.metal);
      f.box(1.987,7.328,0,.146,2.147,7.277,blue,M.glass);
      for(const s of both){
        f.tri(p(s,-2.048,6.361),p(s,2.048,6.361),p(s,2.048,8.451),0xbf6641,brick);
        beam(f,p(s,-2.048,6.361),p(s,2.048,8.451),.141,snow,M.paint,4);
        const g=f.at(0,0,s*3.621,s<0?PI:0);
        ledge(g,0,2.248,.021,3.353,4.617,.146,iron,M.metal);
        for(let l=0;l<9;l++)face(g,0,.263+l*.457,.188,3.119,.407,l%2?steel:0xb8c1b6);
        for(const x of [-.79,.79])windowBay(g,x,5.286,.051,1.156,.778,ivory,blue,false);
        g.box(0,4.466,.185,3.764,.288,.584,aqua,M.paint);
      }
    }
    for(const s of both){
      const f=m.at(s*6.163,0,0,s*PI/2);
      for(const x of [-2.114,0,2.114])windowBay(f,x,4.22,.013,1.428,2.681,ivory,blue);
    }
    const vent=m.at(-3.836,7.641,-1.42);
    vent.turn([[0,.951,iron],[1.482,.892,steel],[1.851,1.261,iron]],9,M.metal);
    const blades=world.move(vent,t=>[0,1.835,0,1.877*t]);
    for(let i=0;i<12;i++){
      const g=blades.at(0,0,0,PI*i/6);
      g.quad([-.117,0,1.26],[.452,0,1.168],[.032,1.37,1.092],[-.562,1.37,1.133],i%2?steel:snow,M.metal);
    }
    vent.turn([[3.205,1.255,iron],[3.447,.214,steel]],12,M.metal);
  }

  function silos(m){
    for(const s of both){
      const f=m.at(s*3.531,0,0),h=9.38+s*1.27;
      f.turn([[-.174,3.037,iron],[.725,3.154,steel],[.989,2.946,aqua],
        [h-2.612,2.916,ivory],[h-2.388,2.951,orange],[h-1.773,2.952,orange],
        [h-1.591,2.916,ivory],[h,2.94,snow],[h+.989,.642,steel]],14,M.paint);
      for(let j=0;j<4;j++)f.turn([[1.217+j*1.661,2.974,steel],[1.297+j*1.661,2.974,steel]],
        14,M.metal,false,false);
      f.ladder(.044,3.029,.449,h);
      f.turn([[h+.83,.41,iron],[h+1.641,.414,iron],[h+1.763,.671,aqua]],8,M.metal);
      for(let j=0;j<10;j++)fence(f.at(0,h,0,j*PI/5).at(0,0,2.736),1.793,1,iron);
      for(const x of [-1.211,1.211]){
        beam(f,[x,1.916,2.621],[x,1.916,4.876],.283,aqua,M.paint,7);
        disk(f,x,1.916,3.353,.449,.233,orange,M.paint,8);
        post(f,x,4.804,-.138,2.085,.299,steel,M.metal);
      }
    }
  }

  function inlet(m,q,i,world){
    const low=i===2;
    const h=[3.78,4.498,1.893,2.185,3.173][i];
    const top=spit(m.at(0,0,low?-2.075:0,.124*i),q,world,
      [11.95,13.84,12.85,13.551,13.539][i],[13.616,10.286,6.887,11.877,11.486][i],h,.109,false);
    if(i===0)rangeLight(top.at(-1.603,0,-1.679));
    if(i===1){
      sock(top.at(-2.082,0,-1.635),world);
      for(let j=0;j<3;j++)coil(top.at(4.452+(j===2?1.245:2.47*j),1.218+(j===2?2.176:0),1.174),1.196,1.133);
    }
    if(i===2){
      flood(top.at(-5.663,0,-1.069),13.472,orange);
      freight(top.at(1.133,0,.118),crates[3],1);
      pilot(m.at(0,0,9.369),world);
    }
    if(i===3)repair(top.at(0,0,-1.276),world);
    if(i===4)silos(top.at(0,0,-.96));
    for(const s of both){
      const pos=low?[s*7.674,1.552]:[(i===0?5.078:6.416)*s,i===1?3.366:4.176];
      const bank=top.at(pos[0],0,pos[1]);
      broom(bank,q,5,2.456);
      saltGrass(bank,q,2.814);
      saltGrass(top.at(s*3.667,0,low?2.774:i===1?5.711:6.093),q,1.754);
      if(i===0||i===3)broom(top.at(7.478*s,0,-1.625),q,3,1.894);
    }
    if(!low)docker(top.at(.821,0,4.58,-.664));
  }

  function boxes(m){
    freight(m,0xb83f29,1);
    freight(m.at(.085,2.587,0,.322),aqua,1);
  }

  function grab(m){
    const c=m.at(0,.746,0);
    freight(c,crimson,1);
    for(const s of both){
      const p=m.at(0,0,s*1.527,s<0?PI:0);
      for(const e of both){
        const a=[e*.66,8.233,0],b=[e*4.481,3.791,0],d=[e*2.233,.392,0];
        beam(p,a,b,.337,orange,M.paint,6);
        beam(p,b,d,.362,iron,M.metal,6);
        beam(p,[e*4.476,3.784,0],[e*4.416,.383,0],.316,gold,M.paint,5);
        p.box(e*3.255,.393,0,2.786,.588,.54,iron,M.metal);
        for(const [x,y] of [a,b]){
          disk(p,x,y,-.326,.596,.795,orange,M.paint,9);
          disk(p,x,y,.461,.327,.122,iron,M.metal,9);
        }
      }
      p.box(0,8.416,0,3.156,.529,.688,gold,M.paint);
      m.box(3.233*s,.398,0,1.269,.581,3.217,iron,M.metal);
    }
    m.box(0,8.129,0,2.783,.929,3.186,iron,M.metal);
    m.box(0,8.641,0,2.626,.281,3.882,orange,M.paint);
  }

  atlas.add("docklands",{main:docklands,shore:inlet,barrier:boxes,emblem:grab,
    view:{distance:68,x:6.5,width:43.916}});
})();
