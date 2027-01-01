(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,both,face,ledge,windowBay,adult,relief,arch,hip,ashlar,brick,turf,rubble,crown}=k.shore;
  const {sin,cos,PI,abs}=Math;
  const white=0xfff9e3,cream=0xffdb94,blue=0x1a5873,aqua=0x149e9f,teal=0x115e63;
  const sunset=0xef7329,copper=0xc67037,red=0xc53529,brass=0xc99845,gold=0xffb52c;
  const silver=0x819195,slate=0x40464d,iron=0x253034,ink=0x121e23,glass=0x21404f;
  const teak=0x71412b,palmwood=0xb07742,bark=0x493326,moss=0x687932,fern=0x2d7649;
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const beam=(m,a,b,r,c,mat=M.wood,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.wood,n=5)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  function egg(m,x,y,z,w,h,d,c,mat=M.matte,n=6){
    const row=(t,f,l)=>ring(n,a=>[x+f*w*cos(a),y+t*h,z+f*d*sin(a),tint(c,l+.045*sin(a))]);
    const rows=[row(-.88,.43,.69),row(-.31,.943,.873),row(.266,.953,.978),row(.834,.547,1.091)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,c],mat,true);
    m.cap(rows.at(-1),[x,y+h,z,c],mat);
  }
  function rail(m,w,n,c,mat=M.wood){
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,.58,0,.097,1.16,.135,c,mat);
    for(const y of [.24,.587,1.123])m.box(0,y,0,w+.097,.088,.137,c,mat);
  }

  // The channels in La Digue's granite are cut into the body of the
  // rock. Each groove meanders across successive, offset sections.
  function granite(m,q,w,h,d,ribs=6){
    const phase=q(0,TAU),lean=q(-.37,.37),n=5*ribs;
    const ringAt=(v,f,l)=>{
      const base=mix(0x887366,0xf7ceb2,l);
      return ring(n,(a,j)=>{
        const u=(j%5-2)*.5;
        const slot=Math.max(0,1-abs(u)*1.41)*(.173+.061*cos(a*3+phase));
        const cut=slot*(.94+.151*sin(3.47*v+phase));
        const angle=a+.261*v+.041*sin(v*4.371+a*3);
        const scale=f*(1+.057*cos(3*a+phase)+.054*sin(7*a)-cut);
        const y=v+.033*sin(a*3+phase)+.022*cos(a*6-v*2);
        return [w*(cos(angle)*scale+v*lean),y*h,d*(sin(angle)*scale+.121*v),
          tint(base,(1.004-.929*cut)*(.949+.058*cos(a*4+v*9)))];
      });
    };
    const bands=[[-.29,.681,.09],[.026,.849,.29],[.111,.932,.36],[.238,.96,.58],
      [.393,.981,.65],[.596,.959,.731],[.783,.886,.817],[.904,.704,.887],[.977,.437,.96]];
    const rows=bands.map(a=>ringAt(...a));
    m.skin(rows,M.rock);
    m.cap(rows.at(-1),[lean*w,h*1.013,d*.121,0xf6d0ac],M.rock);
  }

  // A fan palm has broad, pleated blades sprouting from a single
  // petiole. The individual ribs continue past the split at the rim.
  function latanier(m,q,h,r,canopy=true){
    const x=h*.133;
    m.turn([[-.417,.596,bark],[.972,.462,teak],[h*.42,.346,palmwood,x*.179],
      [h*.756,.331,teak,x*.583],[h,.482,0x6a6e2d,x]],8,M.wood,false);
    const top=m.at(x,h,0);
    for(let j=0;j<(canopy?9:6);j++){
      const leaf=top.at(0,0,0,j*2.39996);
      const size=r*q(.747,1.07),rise=q(-.416,.729),c=tint(j%2?0x287645:0x69942b,q(.767,1.146));
      const p=(a,f,t)=>[size*f*.665*sin(a),size*(rise*(.42+.633*f)+.43*sin(f*PI)+t),
        size*(.419+f*.835*cos(a))];
      const root=p(0,0,0);
      beam(leaf,[0,-.061,0],root,.061,0x7d8f3a,M.wood,4);
      for(let i=0;i<8;i++){
        const a=i/4-1,b=a+.25,k=(a+b)*.5;
        const u=p(a,.744,.02),v=p(b,.744,.02),tip=p(k,q(.886,1.157),-.171);
        leaf.tri(root,u,tip,c,50);
        leaf.tri(root,tip,v,tint(c,.704),50);
      }
    }
    for(const s of both)egg(top,.421*s,-.424,.334,.298,.437,.379,bark,M.wood,5);
  }
  function nut(m){
    m.turn([[.019,3.737,teal],[.374,4.12,aqua],[.582,3.811,cream],[.79,3.423,brass]],14,M.metal);
    for(const s of both){
      const shape=[[.689,.791,.982],[.963,1.444,1.287],[1.624,1.832,1.569],[3.347,2.13,1.627],
        [4.996,2.011,1.426],[5.997,1.643,1.031],[6.733,1.213,.621],[7.226,.461,.281]];
      const rows=shape.map(([y,w,x],j)=>ring(14,a=>{
        const c=j<2?0x6b391c:0x915c35;
        return [s*x+w*cos(a),y,.783*w*sin(a),tint(c,.831+.177*cos(a*5)+.047*j)];
      }));
      m.skin(rows,M.wood);
      m.cap(rows.at(-1),[.245*s,7.36,0,bark],M.wood);
      for(let j=1;j<rows.length;j++)for(const d of [4,10])beam(m,rows[j-1][d],rows[j][d],.055,bark);
    }
    m.turn([[6.893,.926,teak],[7.449,.47,bark],[7.859,.374,fern]],9,M.wood);
    for(let j=0;j<4;j++){
      const leaf=m.at(0,7.568,0,j*PI/2+.189);
      for(const s of both)leaf.tri([0,0,0],[s*.669,.439,1.673],[0,.91,3.162],s>0?fern:moss,50);
    }
  }

  // Spherical coordinates follow the shell from tail to neck. Five
  // broad vertebrals, paired costals and smaller marginals meet along
  // recessed seams. Every scute has a thick edge and a raised boss.
  function shell(m,r,h,d,roof){
    const skin=roof?M.metal:M.matte,green=roof?0x187754:0x5c8831;
    const radial=roof?32:12;
    const arc=(t,a,f)=>[r*f*sin(a)*cos(t),h*f*cos(a)*cos(t),d*f*sin(t)];
    const section=a=>ring(radial,b=>[r*cos(a)*cos(b),h*sin(a),d*cos(a)*sin(b),0x1e493b]);
    const backing=Array.from({length:roof?11:6},(_,j)=>section(j*(roof?.149:.289)));
    m.skin(backing,skin);
    m.cap(backing.at(-1),[0,h,0,teal],skin);
    const plate=(x,y,w,l,c)=>{
      const rim=[[-.71,-1],[.71,-1],[1,-.743],[1,.74],[.71,1],[-.71,1],[-1,.74],[-1,-.743]];
      const profile=(a,f,color)=>rim.map(([u,v])=>[...arc(y+v*l*a,x+u*w*a,f),color]);
      const rows=[profile(.989,1.008,tint(c,.49)),profile(.908,1.048,c)];
      if(roof){
        rows.push(profile(.823,1.059,tint(c,1.224)));
        rows.push(profile(.762,1.063,c));
        rows.push(profile(.466,1.094,tint(c,1.084)));
      }
      m.skin(rows,skin,false);
      m.cap(rows.at(-1),[...arc(y,x,1.109),tint(c,1.162)],skin);
    };
    for(let i=0;i<5;i++)plate(0,(i-2)*.538,.427,.267,tint(green,1+.12*(i%2)));
    for(const s of both){
      for(let j=0;j<4;j++)plate(s*.754,(j-1.5)*.666,.322,.33,tint(green,.841+.17*(j%2)));
      if(roof)for(let j=0;j<9;j++)plate(s*1.292,(j-4)*.303,.221,.151,j%2?0xa9a353:0x719343);
    }
    const edge=(u,v,c)=>ring(radial,a=>[r*u*cos(a),h*v,d*u*sin(a),c]);
    m.skin([edge(.881,-.118,teak),edge(1.034,-.039,brass),edge(1.058,.061,cream),
      edge(1.032,.137,0x366744),edge(.931,.167,teal)],skin,false);
  }

  function turtle(m,r,mode,world=null){
    const large=mode===2,detail=mode!==0,mat=large?M.metal:M.matte;
    const skin=large?0x4f985b:0x799939;
    const n=large?15:detail?7:5;
    if(detail)shell(m,.994*r,(large?.792:.579)*r,1.198*r,large);
    else m.turn([[-.141*r,.761*r,cream,0,0,1.31],[.051*r,1.021*r,0x788b4d,0,0,1.26],
      [.287*r,.91*r,0x506933,0,0,1.301],[.49*r,.644*r,fern,0,0,1.27],
      [.59*r,.233*r,moss,0,0,1.25]],9,mat);
    for(const s of both)for(const d of both){
      const shape=d===1?[
        [.633,.016,.716,.299,.112],[.979,.047,.773,.287,.117],
        [1.241,.089,.783,.237,.094],[1.421,.034,.669,.173,.066],
        [1.593,-.147,.359,.117,.037],[1.643,-.267,.046,.039,.019]
      ]:[
        [.427,0,-.741,.248,.096],[.717,-.048,-.951,.189,.083],
        [.918,-.117,-1.109,.147,.061],[.973,-.173,-1.31,.048,.024]
      ];
      m.skin(shape.map(([x,y,z,w,v],j)=>ring(n,a=>[s*x*r,r*(y+v*s*sin(a)),
        r*(z+w*cos(a)),s*sin(a)<-.347?cream:tint(skin,1-.084*j)])),mat);
      if(large&&d===1)for(let j=1;j<5;j++){
        const [x,y,z,w]=shape[j];
        const at=(u,v)=>[s*(x+u)*r,y*r+v,z*r+w*r*.95];
        beam(m,at(-.048,.033),at(.025,.056),.067,cream,M.metal);
      }
    }
    const g=m.at(0,0,1.063*r);
    const neck=world?world.move(g,t=>[0,0,0,.126*sin(.91*t),-.067+.097*cos(.877*t)]):g;
    const p=(x,y,z)=>[x*r,y*r,z*r];
    neck.rod(p(0,-.041,-.342),p(0,.141,.201),.221*r,.194*r,skin,mat,n);
    egg(neck,0,.147*r,.262*r,.294*r,.267*r,.369*r,skin,mat,n);
    egg(neck,0,.034*r,.392*r,.244*r,.134*r,.256*r,cream,mat,n);
    for(const s of both){
      const eye=p(s*.183,.23,.493);
      egg(neck,...eye,.057*r,.062*r,.053*r,ink,M.glass,detail?7:4);
      if(!detail)continue;
      egg(neck,...p(s*.196,.249,.527),.021*r,.021*r,.026*r,white,M.light,5);
      egg(neck,...p(s*.071,.181,.613),.016*r,.022*r,.023*r,iron,M.matte,4);
      if(!large)continue;
      beam(neck,p(s*.204,.053,.511),p(0,.061,.639),.057,teak);
      for(let j=0;j<6;j++){
        const x=s*(.098+.103*(j%2)),z=.03+.11*(j%3),y=.37-.047*(j%2);
        egg(neck,...p(x,y,z),.041*r,.029*r,.051*r,moss,mat,6);
      }
    }
  }
  function turtleBuoy(m){
    m.turn([[.019,2.391,blue],[.631,2.87,aqua],[1.07,2.813,white],[1.73,2.096,blue],
      [2.474,1.761,aqua],[3.031,2.254,cream]],12,M.metal);
    turtle(m.at(0,3.319,0,.14),3.397,1);
  }

  function jetty(m,world,w,l,h){
    const n=Math.floor(l/.31);
    for(let j=0;j<n;j++)m.box(0,h-.136,((j+.5)/n-.5)*l,w,.262,l/n-.013,
      j%2?palmwood:0x995d36,M.wood);
    for(const s of both){
      m.box(s*w*.43,h-.378,0,.277,.296,l+.187,bark,M.wood);
      for(let i=0;i<4;i++){
        const z=l*(i/3-.5),x=s*w*.446;
        post(m,x,z,-3.69,h+.44,.147,bark);
        post(m,x,z,h+.37,h+.49,.171,cream);
        beam(m,[x,-.026,z],[0,h-.16,z],.086,teak);
        world.circle(m.at(x,0,z),.38);
      }
    }
    return m.at(0,h,0);
  }

  function skiff(m,world,full){
    const b=world.move(m,t=>[.047*sin(t),.077*sin(t*1.87),.128*cos(t*.81),
      .039*sin(t*.71),.038*cos(t*1.257),.049*sin(t*.91)],{length:8.06,beam:2.368,draft:.427});
    const section=(w,h,d,c)=>ring(22,a=>[w*cos(a)*(1-.447*sin(a)),h+.613*sin(a)**4,d*sin(a),c]);
    const floor=section(.786,.298,3.509,palmwood);
    b.skin([section(.703,-.768,2.536,iron),section(.889,-.14,3.116,aqua),
      section(1.057,.128,3.71,blue),section(1.156,.347,3.91,white),
      section(1.205,.616,3.983,white),section(1.231,.685,4.039,red),
      section(1.244,.766,4.109,red),section(1.097,.751,3.908,teak),floor],M.paint);
    b.cap(floor,[0,.298,0,palmwood],M.wood);
    for(const z of [-1.537,-.147,1.317])b.box(0,.617,z,1.633,.17,.446,teak,M.wood);
    b.box(0,.743,-3.85,.56,1.049,.447,iron,M.metal);
    b.box(0,1.226,-3.717,.642,.414,.716,red,M.paint);
    if(!full)return;
    for(const s of both){
      for(const z of [-2.167,1.697])post(b,s*.846,z,.528,2.526,.051,silver,M.metal);
      adult(b.at(.465*s,.732,-1.577,s*.449),1.517,s===1?teal:sunset);
    }
    b.box(0,2.531,-.278,2.193,.171,4.379,white,M.fabric);
    b.box(0,2.661,-.278,1.577,.111,4.416,teal,M.fabric);
    b.box(0,1.171,.341,1.139,1.128,.617,white,M.paint);
    b.box(0,1.891,.657,1.256,.437,.056,glass,M.glass);
  }

  function centre(m,q,world){
    const base=atlas.pad(m.at(0,0,-1.851),q,world,{r:19.208,h:2.463,kind:"sand",ratio:.839,
      top:0xf2ce91,color:0xdfa76d});
    const n=32;
    const point=(a,y,w,d)=>[w*cos(a),y,d*sin(a)];
    const shape=(y,w,d,c)=>ring(n,a=>[...point(a,y,w,d),c]);
    const deck=shape(.574,10.934,12.741,cream);
    base.skin([shape(-.381,10.914,12.729,teak),shape(.491,11.027,12.78,brass),deck],M.wood,false);
    base.cap(deck,[0,.584,0,cream],M.wood);
    base.turn([[.419,8.981,teak,0,0,1.181],[6.816,8.781,teak,0,0,1.18],
      [7.139,9.977,teak,0,0,1.199]],n,M.wood,false);
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const foot=(t,y)=>point(t,y,9.061,10.741),eave=(t,y)=>point(t,y,9.071,10.694);
      base.quad(foot(a,.681),eave(a,6.81),eave(b,6.81),foot(b,.681),
        i%9?i%3?glass:0x17606c:0xffaf42,i%9?51:M.glass);
      beam(base,foot(a,.541),eave(a,6.843),.097,teak);
      for(const y of [1.254,3.848,5.631])beam(base,foot(a,y),foot(b,y),.061,palmwood);
      const postBase=point(a,.541,10.236,11.661),joint=point(a,5.732,10.042,11.5);
      beam(base,postBase,joint,.147,i%2?teak:palmwood);
      beam(base,joint,point(a-.091,7.672,10.178,11.844),.093,teak);
      beam(base,joint,point(a+.091,7.672,10.178,11.844),.094,teak);
      if(i%2===0)egg(base,...point(a,5.461,10.271,11.846),.17,.269,.18,0xffd66b,M.light,5);
      if(![7,8,23,24].includes(i)){
        for(const y of [.896,1.584])beam(base,point(a,y,10.832,12.372),point(b,y,10.832,12.372),.059,cream);
        beam(base,point(a,.581,10.833,12.373),point(a,1.58,10.833,12.373),.059,teak);
      }
    }
    turtle(base.at(0,8.41,0),10.082,2);
    for(const side of [0,PI]){
      const door=base.at(0,0,0,side).at(0,.598,10.972);
      door.box(0,1.756,0,4.048,3.611,.381,teak,M.wood);
      for(const s of both){
        ledge(door,s*.906,1.699,.195,1.657,3.308,.061,0x2d6872,51);
        door.box(s*.223,1.688,.336,.076,.879,.106,cream,M.metal);
      }
      door.box(0,4.561,1.356,13.269,2.216,.334,teal,M.paint);
      relief(door.at(.146,3.946,1.54),"SEYCHELLES",1.244,white,M.paint,.945);
      for(const s of both){
        door.box(0,4.593+.967*s,1.471,13.508,.138,.222,brass,M.metal);
        post(door,s*4.79,.889,-.477,5.719,.134,teak);
        beam(door,[s*4.79,4.827,.876],[s*4.79,4.827,1.327],.124,teak);
      }
    }
    for(const s of both){
      // Granite, screw-pine scrub and the palms break up the symmetrical
      // building, particularly when approaching from the back.
      granite(base.at(s*12.459,0,-4.717,-.247*s),q,3.327,s===1?6.023:5.019,3.29);
      granite(base.at(s*13.171,0,2.317,.169*s),q,2.837,2.914,3.182,5);
      latanier(base.at(s*10.942,0,-7.11,s<0?2.871:-.417),q,s===1?13.819:11.394,4.081);
      for(let j=0;j<4;j++)crown(base,q,s*(10.723+.84*j),1.319,1.312*j-3.891,1.786,2.494,
        j%2?moss:fern,6);
    }
    const pier=jetty(m.at(0,0,14.119),world,5.214,7.812,3.027);
    for(const s of both)rail(pier.at(2.439*s,0,0,PI/2),7.433,6,teak);
    pier.ladder(0,3.989,-3.36,.017,gold);
    adult(pier.at(-1.039,0,.76),1.72,teal);
    adult(pier.at(.916,0,-1.441,.381),1.831,white);
    skiff(m.at(-8.466,0,14.236,1.191),world,true);
    const entry=world.move(m.at(7.668,0,15.683,1.68),t=>[.411*cos(.637*t),-.31+.231*sin(1.25*t),
      .844*sin(.614*t),.223*sin(.914*t),.074*sin(1.247*t),.051*cos(.9*t)]);
    turtle(entry,1.359,0);
    // Two air-driven vanes on the rescue dock spin on vertical bearings.
    for(const s of both){
      const peg=pier.at(s*2.39,0,3.796);
      post(peg,0,0,-.034,2.218,.063,teak);
      const rotor=world.move(peg.at(0,2.167,0),t=>[0,0,0,t*2.13+s*.631]);
      for(let j=0;j<4;j++){
        const blade=rotor.at(0,0,0,j*PI/2);
        blade.quad([.05,0,0],[.774,.228,0],[.879,.081,.271],[.143,-.126,.133],j%2?gold:red,M.metal);
      }
    }
  }

  function beach(m,q,i,world){
    const h=[1.019,1.127,1.362,.947,1.386][i];
    const g=atlas.pad(m.at(0,0,-1.167),q,world,{r:13.077,h,ratio:.729,kind:"sand",top:0xffe6bd,color:0xdfa478});
    const palm=(x,z,a,l,w)=>latanier(g.at(x,0,z,a),q,l,w,false);
    const rock=(x,z,a,w,l,d,n)=>granite(g.at(x,0,z,a),q,w,l,d,n);
    if(i===0){
      rock(-2.677,-.834,.114,5.117,13.858,4.234,8);
      rock(3.627,1.216,-.211,3.892,7.408,3.173,7);
      rock(-7.279,2.035,-.446,2.772,4.671,2.436,5);
      palm(6.018,-2.416,.293,9.937,3.647);
      const tide=world.move(m.at(-1.688,0,9.638,.36),t=>[.42*sin(t),-.233+.162*sin(t*1.17),.54*cos(t),.27*sin(t),.172]);
      turtle(tide,1.083,0);
    }else if(i===1){
      rock(4.451,-1.163,-.311,4.62,10.698,4.138,7);
      rock(6.186,2.966,.46,2.961,5.16,2.248,6);
      palm(-6.371,-1.557,.116,10.166,3.776);
      palm(-3.625,-3.071,2.594,7.648,3.089);
      const walk=jetty(m.at(-2.63,0,6.54),world,4.84,8.207,h+.471);
      for(const s of both)rail(walk.at(s*2.176,0,.041,PI/2),7.723,5,teak);
      adult(walk.at(.37,0,2.887,.82),1.746,aqua);
      skiff(m.at(4.427,0,9.832,1.066),world,false);
    }else if(i===2){
      rock(-6.117,-1.621,.243,3.726,8.678,3.336,7);
      rock(5.41,-1.653,-.261,4.016,6.682,3.698,7);
      palm(-1.786,-4.037,-1.911,12.148,3.417);
      const nest=g.at(-.667,.021,2.827);
      for(const s of both)for(const d of both)post(nest,s*2.479,d*1.847,0,1.277,.102,teak);
      for(const s of both){
        beam(nest,[s*2.47,1.157,-1.83],[s*2.47,1.157,1.83],.04,cream,M.fabric);
        beam(nest,[-2.477,1.157,s*1.836],[2.477,1.157,s*1.836],.04,cream,M.fabric);
      }
      for(let j=0;j<10;j++)egg(nest,.573*cos(2.4*j),.176,.794*sin(2.4*j),.219,.261,.219,cream,M.matte,5);
      turtle(g.at(4.014,.174,3.127,-.169),1.071,0);
      adult(g.at(-5.619,0,2.841,1.083),1.687,teal);
    }else if(i===3){
      rock(-4.814,-2.792,-.056,4.127,9.186,3.853,6);
      rock(-4.218,1.349,.391,2.917,5.132,2.374,5);
      rock(8.167,.234,.521,2.270,4.7,2.815,5);
      const stand=g.at(2.217,0,.638,-.366);
      for(const s of both)for(const t of both)post(stand,s*2.53,t*2.221,0,4.039,.137,teak);
      stand.box(0,3.961,0,6.211,.176,5.427,teak,M.wood);
      hip(stand,0,4.04,0,6.632,5.984,2.096,2.869,0xb38747,M.wood);
      stand.box(0,.558,0,3.977,1.179,1.691,cream,M.wood);
      for(const s of both)adult(stand.at(s*1.085,0,1.666,-s*.816),1.778,s===1?red:blue);
      palm(6.466,-2.334,1.354,9.768,3.164);
    }else{
      rock(.466,-2.489,.484,4.77,12.112,3.486,7);
      rock(5.946,-.264,-.261,3.933,10.814,3.773,6);
      rock(-4.118,-1.154,.075,2.911,5.813,2.434,5);
      palm(-6.174,1.937,2.817,10.865,3.622);
      const family=world.move(m.at(.199,0,9.114,1.432),t=>[.371*sin(t),-.219+.146*sin(1.33*t),1.573*sin(.61*t),.091*cos(.94*t)]);
      turtle(family,.944,0);
      for(const s of both)turtle(family.at(s*.901,0,-1.806,s*.217),.557,0);
    }
    for(let j=0;j<5;j++){
      const a=j*PI/4;
      crown(g,q,8.381*cos(a),.702,-4.843*sin(a),1.454,1.128,j%2?fern:moss,5);
    }
  }
  atlas.add("seychelles",{main:centre,shore:beach,emblem:nut,barrier:turtleBuoy,
    view:{distance:57,x:1.961}});

  // The old sugar mill. Pitch circles are tangent and the pinion
  // advances through one gap for every tooth of the large wheel.
  function gear(m,r,n,w,c,full){
    const step=TAU/n;
    const point=(a,d,z)=>[d*cos(a),d*sin(a),z];
    const tooth=r*.853/n;
    const ringDepth=w/2;
    const inner=r*.734;
    const p=(j,d,z)=>point(j*step,d,z);
    for(let i=0;i<n;i++){
      const root=r-tooth*1.14;
      const section=[[-.5,root],[-.304,root],[-.171,r+tooth],[.171,r+tooth],
        [.304,root],[.5,root]];
      for(let j=1;j<section.length;j++){
        const [u,a]=section[j-1],[v,b]=section[j];
        const A=i+u,B=i+v;
        m.quad(p(A,a,-ringDepth),p(B,b,-ringDepth),p(B,b,ringDepth),p(A,a,ringDepth),
          j===3?0xffdb83:tint(c,.718),M.metal);
        for(const s of both){
          const z=s*ringDepth;
          m.quad(p(A,inner,z),p(B,inner,z),p(B,b,z),p(A,a,z),j===3?brass:c,M.metal);
        }
      }
      m.quad(p(i-.5,inner,ringDepth),p(i+.5,inner,ringDepth),
        p(i+.5,inner,-ringDepth),p(i-.5,inner,-ringDepth),iron,M.metal);
      if(!full)continue;
      for(const s of both){
        const z=s*ringDepth,a=p(i-.5,r*.811,z),b=p(i+.5,r*.811,z);
        beam(m,a,b,r*.021,slate,M.metal,4);
        const pin=p(i,r*.813,z);
        m.rod(pin,p(i,r*.813,z+s*.078),.066,.062,cream,M.metal,5,true);
      }
    }
    const spokes=full?8:6;
    for(let j=0;j<spokes;j++){
      const a=j*TAU/spokes;
      const foot=point(a,r*.189,0),tip=point(a,r*.798,0);
      m.rod(foot,tip,r*.102,r*.087,iron,M.metal,6,true);
      beam(m,[foot[0],foot[1],w*.279],[tip[0],tip[1],w*.279],r*.039,c,M.metal,4);
    }
    m.rod([0,0,-w*.76],[0,0,w*.671],r*.257,r*.257,slate,M.metal,15,true);
    m.rod([0,0,w*.617],[0,0,w*.736],r*.182,r*.182,c,M.metal,12,true);
    m.rod([0,0,w*.721],[0,0,w*.863],r*.107,r*.107,iron,M.metal,8,true);
  }
  function cogBuoy(m){
    m.turn([[.018,2.971,slate],[.351,3.348,copper],[.54,2.789,cream]],10,M.metal);
    for(const s of both)beam(m,[2.099*s,.511,-.618],[0,4.117,-.622],.29,slate,M.metal);
    gear(m.at(0,4.423,0,.088),3.976,20,1.076,gold,false);
  }

  function hedgerow(m,q,h,n){
    const x=Math.ceil(Math.sqrt(n));
    for(let i=0;i<n;i++){
      const r=h*q(.743,1.201),s=q(-.191,.191);
      const f=m.at((i%x-x*.5)*.371,-.059,Math.floor(i/x)*.391,q(-PI,PI));
      const c=i%3?0x7d9132:0xb8aa40;
      f.rod([0,0,0],[s,r,0],.081,.039,c,M.wood,5);
      for(let j=0;j<4;j++){
        const a=j*2.39996,u=r*.318;
        const root=[s*(1-j*.13),r*(1-j*.124),0];
        const mid=[s+u*.591*sin(a),root[1]+u*.47,u*.591*cos(a)];
        const tip=[s+u*sin(a),root[1]-.114*u,u*cos(a)];
        const w=.179*u;
        for(const d of both){
          const edge=[mid[0]+d*w*cos(a),mid[1]-.109*u,mid[2]-d*w*sin(a)];
          f.tri(root,edge,mid,tint(c,j%2?.83:1.04),50);
          f.tri(mid,edge,tip,tint(c,d<0?.736:1.073),50);
        }
      }
    }
  }

  function chimney(m){
    const base=0x5c4d42;
    m.box(0,1.439,0,5.86,2.978,5.86,base,rubble);
    m.box(0,3.014,0,6.179,.483,6.179,0x89715a,ashlar);
    m.turn([[3.231,2.914,0x6e5442],[5.173,2.824,0x8c6954],
      [6.231,2.417,0x9a563c],[26.419,1.598,0xa55536],[26.928,1.753,0x7e452d],
      [27.242,1.766,0xcf7551],[28.713,1.598,0xaa5432],[29.21,1.789,0x653824],
      [29.713,1.798,0x333031],[29.712,1.164,iron],[27.717,1.104,ink]],20,brick,false);
    for(let i=0;i<8;i++){
      const y=6.396+i*2.745,r=2.478-.0411*(y-6);
      m.turn([[y,r,slate],[y+.149,r,iron]],20,M.metal,false,false);
      for(let j=0;j<10;j++){
        const f=m.at(0,0,0,j*PI/5);
        f.box(0,y+.073,r,.129,.237,.113,silver,M.metal);
      }
    }
    for(let j=0;j<55;j++){
      const y=4.513+j*.413,z=2.783-(y-4.513)*.043;
      m.box(.046,y,z,.696,.061,.092,silver,M.metal);
      for(const s of both)m.box(.046+s*.311,y,z-.147,.068,.071,.368,slate,M.metal);
    }
    for(const s of both)beam(m,[s*.319,4.124,2.823],[s*.31,27.331,1.806],.054,iron,M.metal);
  }

  function rollers(m,world){
    m.box(0,1.392,0,19.273,2.787,4.011,0x574b3f,rubble);
    m.box(0,2.797,0,19.75,.287,4.183,silver,ashlar);
    // Radii = module * tooth count / 2. At t=0 a tooth points
    // directly into the opposite gap. Both axles remain stationary.
    const pitch=.196;
    for(const [x,count,c,phase,s]of [[-3.92,24,brass,0,1],[3.92,16,copper,PI/16,-1]]){
      const f=m.at(x,7.806,1.684);
      for(const side of both){
        beam(f,[side*2.34,-5.122,-1.23],[0,0,-1.231],.267,iron,M.metal);
        beam(f,[side*2.51,-5.016,-2.36],[0,0,-1.195],.141,slate,M.metal);
      }
      f.rod([0,0,-3.446],[0,0,.381],.689,.67,silver,M.metal,12,true);
      const wheel=world.move(f,t=>[0,0,0,0,0,s*t*12.23/count+phase]);
      gear(wheel,count*pitch,count,1.109,c,true);
    }
  }

  function roof(m,w,d,h,shade){
    const half=w*.5,edge=d*.5;
    for(const s of both){
      const f=m.at(0,0,0,s<0?PI:0);
      f.tri([-half,0,edge],[half,0,edge],[0,h,edge],0xb5683f,brick);
      f.quad([0,h,-edge-.411],[0,h,edge+.411],[half+.317,-.176,edge+.411],[half+.317,-.176,-edge-.411],shade,M.metal);
      for(const side of both)beam(f,[0,h,edge+.355],[side*(half+.317),-.176,edge+.355],.147,slate,M.metal,5);
      for(let j=0;j<15;j++){
        const z=(j/14-.5)*d;
        beam(f,[0,h,z],[half+.317,-.165,z],.062,tint(shade,1.29),M.metal,4);
      }
      f.box(half+.283,-.178,0,.282,.346,d+.983,iron,M.metal);
    }
    beam(m,[0,h,-edge-.51],[0,h,edge+.51],.157,iron,M.metal);
  }
  function factory(m){
    const w=20.73,d=12.271,h=13.914;
    m.box(0,h*.5,0,w,h,d,0xc57846,brick);
    roof(m.at(0,h,0),w,d,5.873,0x476367);
    for(let j=0;j<4;j++){
      const side=j%2===1,front=j===0,span=side?d:w,count=side?3:5;
      const f=m.at(0,0,0,j*PI/2).at(0,0,(side?w:d)*.5);
      f.box(0,.691,0,span+.116,1.382,.311,0x635043,rubble);
      for(const y of [6.615,13.787])f.box(0,y,0,span+.26,.336,.497,cream,ashlar);
      for(let i=0;i<count;i++){
        const x=span*((i+.5)/count-.5);
        const panel=f.at(x,0,0);
        panel.box(-span/(count*2),6.864,.111,.571,13.951,.54,0xad5a35,brick);
        panel.box(-span/(count*2),1.366,.247,.848,2.764,.493,0x655346,ashlar);
        for(let l=0;l<2;l++){
          const y=l*6.042+1.097;
          arch(panel,0,y,.181,2.591,5.057,cream,glass,.226,.194,8);
          for(const s of [-1,0,1])face(panel,s*.71,y+2.061,.312,.067,4.107,silver,M.metal);
          for(let n=0;n<5;n++)face(panel,0,y+.676+n*.709,.314,2.578,.063,iron,M.metal);
        }
        if(!front&&!side&&i===2){
          ledge(panel,0,2.91,.488,3.133,5.877,.187,teak,M.wood);
          for(let n=0;n<7;n++)face(panel,.423*(n-3),2.921,.692,.077,5.813,bark,M.wood);
          for(const s of both)beam(panel,[s*1.467,.187,.736],[-s*1.467,5.663,.736],.069,bark);
        }
      }
      if(side)continue;
      const sign=f.at(0,h+1.176,.391);
      sign.box(0,0,0,13.748,2.132,.429,0x263e39,M.wood);
      relief(sign.at(.181,-.593,.219),"MAURITIUS",1.336,cream,M.paint,1.047);
      for(const s of both)sign.box(0,.994*s,.11,13.87,.119,.413,copper,M.metal);
      const attic=f.at(0,17.332,.079);
      attic.rod([0,0,-.179],[0,0,.286],1.22,1.22,cream,M.metal,16,true);
      attic.rod([0,0,.28],[0,0,.368],1.021,1.021,glass,M.glass,16,true);
      for(let i=-2;i<=2;i++){
        const x=.339*i;
        face(attic,x,0,.381,.097,1.916*Math.sqrt(1-x*x),silver,M.metal);
      }
    }
    for(const s of both){
      const vent=m.at(s*5.243,15.781,-1.719);
      vent.turn([[0,1.066,iron],[2.841,.994,slate],[3.19,1.293,silver],[3.53,1.181,iron],[4.261,.31,slate]],10,M.metal);
      for(let i=0;i<3;i++)vent.turn([[2.31+i*.179,1.034,iron],[2.413+i*.179,1.039,silver]],9,M.metal,false,false);
    }
  }

  function pipe(m,path,r,c){
    for(let i=1;i<path.length;i++){
      beam(m,path[i-1],path[i],r,c,M.metal,9);
      if(i+1<path.length)egg(m,...path[i],r*1.176,r*1.187,r*1.167,c,M.metal,7);
    }
  }
  function mill(m,q,world){
    const deck=atlas.pad(m,q,world,{r:21.163,h:2.613,ratio:.909,kind:"quay",color:0x715946,top:0xb69267});
    factory(deck.at(-3.672,0,-2.337));
    rollers(deck.at(-3.663,0,6.238),world);
    chimney(deck.at(10.576,0,-3.898));
    const vats=deck.at(10.117,0,4.137);
    for(const s of both){
      const f=vats.at(s*2.568,0,1.346*s);
      f.turn([[.146,1.283,iron],[.832,1.919,copper],[1.197,2.067,brass],
        [6.379,2.067,copper],[6.68,1.937,brass],[7.37,1.279,copper],[7.741,.617,iron]],16,M.metal);
      for(const y of [1.764,3.519,5.46])f.turn([[y,2.106,slate],[y+.149,2.121,iron]],16,M.metal,false,false);
      for(let j=0;j<12;j++){
        const b=f.at(0,0,0,TAU*j/12);
        for(const y of [1.841,3.59,5.543])egg(b,0,y,2.109,.091,.092,.069,silver,M.metal,4);
      }
      f.ladder(.044,2.139,.127,6.712,gold);
      f.box(0,.141,0,3.461,.298,3.467,iron,M.metal);
    }
    pipe(vats,[[-2.568,7.311,-1.346],[-2.568,8.941,-1.346],[-1.773,9.717,-.989],
      [1.695,9.717,.997],[2.568,8.941,1.346],[2.568,7.321,1.346]],.317,silver);
    pipe(vats,[[1.631,6.388,-.143],[1.631,5.347,-4.348],[.591,5.199,-7.453]],.242,brass);
    const valve=vats.at(2.799,4.463,3.826);
    valve.rod([0,0,-.469],[0,0,.411],.19,.179,iron,M.metal,8);
    const p=j=>[.719*cos(j*PI/6),.719*sin(j*PI/6),.357];
    for(let i=0;i<12;i++){
      beam(valve,p(i),p(i+1),.072,red,M.metal);
      if(i%2===0)beam(valve,[0,0,.354],p(i),.064,silver,M.metal);
    }
    for(const s of both){
      hedgerow(deck.at(s*15.343,0,-4.187),q,4.681,17);
      hedgerow(deck.at(s*15.281,0,1.313),q,3.479,13);
    }
    // A small cane tram rolls along the waterside siding. All of its
    // wheel flanges run on the rail heads throughout the stroke.
    const siding=deck.at(.169,0,12.489);
    for(const s of both)siding.box(0,.223,s*.724,21.146,.146,.173,slate,M.metal);
    for(let i=-13;i<=13;i++)siding.box(i*.794,.119,0,.286,.179,2.382,teak,M.wood);
    const travel=t=>7.06*sin(.379*t);
    const tram=world.move(siding,t=>[travel(t),0,0]);
    tram.box(0,1.016,0,5.589,.257,2.303,bark,M.wood);
    for(const x of [-1.731,1.736]){
      const axle=world.move(siding.at(x,.644,0),t=>[travel(t),0,0,0,0,-travel(t)/.348]);
      beam(axle,[0,0,-.669],[0,0,.669],.079,iron,M.metal);
      for(const s of both){
        axle.rod([0,0,s*.556],[0,0,s*.84],.348,.348,iron,M.metal,12,true);
        axle.rod([0,0,s*.84],[0,0,s*.881],.183,.183,silver,M.metal,7,true);
        for(let i=0;i<5;i++){
          const a=i*TAU/5;
          beam(axle,[0,0,s*.866],[.294*sin(a),.294*cos(a),s*.856],.029,brass,M.metal,4);
        }
      }
    }
    for(const s of both){
      for(const x of [-2.341,0,2.341])post(tram,x,1.07*s,.967,2.692,.094,red,M.metal);
      for(const y of [1.389,1.971])tram.box(0,y,1.069*s,5.427,.197,.133,red,M.metal);
    }
    for(let j=0;j<27;j++){
      const y=1.271+.213*(j%4),z=(j%7-3)*.249;
      tram.rod([-2.677-q(0,.269),y,z],[2.667+q(0,.291),y+.096,z+.039],
        .119,.089,j%2?0xa4a040:0x797939,M.wood,5,true);
    }
    for(const s of both)rail(deck.at(s*6.353,0,14.693),9.419,8,iron,M.metal);
    deck.ladder(0,18.783,-2.974,.025,gold);
    adult(deck.at(-6.483,0,9.747,.386),1.81,blue);
    adult(deck.at(-4.787,0,9.947,-.792),1.73,red);
  }

  // Grey dodo with pale tail plumes and a down-curved, two-colour bill.
  function dodo(m,r,world,detail=false){
    const n=detail?10:6;
    const p=(x,y,z)=>[x*r,y*r,z*r];
    for(const s of both){
      const knee=p(s*.192,.382,.181),toe=p(s*.175,.071,.071);
      beam(m,toe,knee,.051*r,0xc88437);
      beam(m,knee,p(s*.18,.689,.048),.068*r,brass);
      for(let i=-1;i<=1;i++)m.rod(toe,p(s*.18+i*.102,.036,.313-.069*abs(i)),.035*r,.018*r,0xc88437,M.matte,4);
    }
    const body=0x6a6b69;
    egg(m,0,.841*r,.019*r,.518*r,.542*r,.698*r,body,M.matte,n);
    for(const s of both){
      egg(m,...p(s*.436,.917,.028),.174*r,.227*r,.348*r,0x535756,M.matte,n);
      for(let j=0;j<3;j++){
        const x=r*s*(.071+j*.066);
        egg(m,x,r*(1.269-.057*j),r*(-.587+.031*j),.132*r,.224*r,.153*r,
          j%2?0xd4c4a4:white,M.matte,5);
      }
    }
    m.turn([[.873*r,.351*r,body,0,.343*r],[1.239*r,.316*r,0x737475,0,.397*r],
      [1.474*r,.223*r,0x838182,0,.498*r]],n,M.matte);
    const neck=m.at(0,1.414*r,.485*r);
    const head=world?world.move(neck,t=>[0,0,0,.563*cos(1.238*t),.161+.243*sin(1.93*t)]):neck;
    egg(head,0,.199*r,.097*r,.291*r,.31*r,.326*r,0x878686,M.matte,n);
    head.rod(p(0,.198,.263),p(0,.213,.716),.154*r,.119*r,ink,M.matte,n,true);
    head.rod(p(0,.152,.334),p(0,.091,.747),.076*r,.043*r,brass,M.matte,6,true);
    head.rod(p(0,.237,.604),p(0,.223,.812),.149*r,.127*r,0xd18a33,M.matte,n);
    head.rod(p(0,.239,.802),p(0,.047,.892),.118*r,.031*r,gold,M.matte,n,true);
    for(const s of both){
      egg(head,...p(s*.231,.239,.251),.059*r,.071*r,.064*r,0x342c28,M.glass,5);
      if(detail)egg(head,...p(s*.249,.256,.298),.022*r,.022*r,.021*r,white,M.light,5);
    }
  }
  function dodoMark(m){
    m.turn([[.021,3.481,slate],[.391,3.806,copper],[.849,3.647,brass],
      [1.087,3.39,cream]],12,M.metal,false);
    dodo(m.at(-.681,1.097,0,.992),3.94,null,true);
  }

  // Chamarel: seven adjacent bands follow the same warped relief.
  // Borders share their exact 3D position even where the slope changes
  // abruptly. Narrow crest ridges cast the valleys into warm shadow.
  function dunes(m,i,height){
    const colors=[0xb54730,0x894637,0xca8363,0x85538c,0x5e7593,0x927c44,0xe69d33];
    const point=(u,t)=>{
      const x=u*9.462,z=4.642*t*Math.sqrt(1-.879*u*u);
      const phase=3.341*t+1.238*i+u*2.114;
      const ridge=.794+.188*sin(phase)+.162*abs(sin(t*7.379+u*3.49))+.113*cos(phase*1.421);
      const envelope=(1-u*u)*(1-t*t);
      return [x,height*Math.sqrt(Math.max(0,envelope))*ridge-.041,z+.937*sin(3.683*u+i)];
    };
    for(let b=0;b<7;b++){
      const c=colors[(b+i)%7];
      for(let j=0;j<3;j++){
        const a=(b*3+j)/10.5-1,t=a+1/10.5;
        for(let l=0;l<24;l++){
          const u=l/12-1,v=(l+1)/12-1;
          m.quad(point(u,a),point(u,t),point(v,t),point(v,a),tint(c,.937+.077*j+.049*cos(l*2.141)),M.sand);
        }
      }
    }
  }

  function chamarel(m,q,i,world){
    const g=atlas.pad(m.at(0,0,-.916),q,world,{r:13.373,h:1.55,ratio:.875,kind:"rock",top:0xc39c5d,color:0x9d6943});
    const heights=[7.776,5.419,6.039,6.897,4.218];
    const turn=[-.214,.157,-.332,.251,-.123];
    dunes(g.at(0,0,-1.163,turn[i]),i,heights[i]);
    const bird=(x,z,r,a,move=false)=>dodo(g.at(x,.031,z,a),r,move?world:null);
    if(i===0){
      bird(-4.211,5.147,1.512,1.246,true);
      bird(.189,5.866,1.886,-.601);
      bird(4.671,4.911,1.111,-.389);
      hedgerow(g.at(-6.841,0,3.381),q,3.869,15);
      hedgerow(g.at(6.975,0,1.872),q,4.246,12);
    }else if(i===1){
      palmGrove(g,q);
      bird(-2.741,5.941,1.576,.854,true);
      bird(4.217,5.61,1.943,-1.079);
      bird(1.444,5.973,.989,1.41);
    }else if(i===2){
      const deck=jetty(m.at(3.317,0,7.723),world,5.287,7.194,2.083);
      for(const s of both)rail(deck.at(s*2.49,0,0,PI/2),6.934,5,teak);
      adult(deck.at(1.331,0,1.422),1.739,aqua);
      adult(deck.at(-1.146,0,.317,.491),1.61,sunset);
      bird(-4.623,4.316,1.877,.61,true);
      bird(-1.782,5.047,1.234,-.841);
      hedgerow(g.at(7.172,0,-3.688),q,4.633,14);
    }else if(i===3){
      bird(4.827,4.743,1.722,-.862,true);
      bird(1.318,5.92,1.331,1.343);
      const cart=g.at(-3.431,0,5.178,-.24);
      cart.box(0,.991,0,4.447,.641,1.749,teak,M.wood);
      for(const s of both){
        cart.box(0,1.419,s*.877,4.623,.309,.134,palmwood,M.wood);
        for(const x of [-1.391,1.391])cart.rod([x,.59,.731*s],[x,.59,1.023*s],
          .61,.61,slate,M.metal,12,true);
      }
      for(let j=0;j<11;j++)beam(cart,[-2.226,1.421+j*.041,-.391+j*.127],
        [2.41,1.52+j*.041,-.484+j*.11],.119,j%2?moss:brass);
      hedgerow(g.at(-7.474,0,1.808),q,4.327,13);
    }else{
      const tea=g.at(4.351,0,4.811,-.263);
      for(const s of both)for(const t of both)post(tea,s*2.217,t*1.429,-.222,3.877,.136,teak);
      hip(tea,0,3.771,0,5.621,4.142,1.916,1.922,red,M.metal);
      rail(tea.at(0,0,1.427),4.487,5,cream);
      adult(tea.at(.664,0,.647),1.783,blue);
      bird(-3.441,5.617,2.034,.678,true);
      bird(-6.832,3.877,1.458,1.042);
      latanier(g.at(-6.268,0,-3.872,2.931),q,10.691,3.291);
    }
    for(let j=0;j<5;j++){
      const t=PI*j/4;
      crown(g,q,8.63*cos(t),1.014,-6.451*sin(t),1.821,1.671,moss,5);
    }
  }
  function palmGrove(m,q){
    latanier(m.at(-5.417,0,-3.746,2.677),q,11.233,3.687);
    latanier(m.at(6.342,0,-1.866,-.379),q,9.946,3.413);
  }
  atlas.add("mauritius",{main:mill,shore:chamarel,barrier:cogBuoy,emblem:dodoMark,
    view:{distance:69,x:.241}});
})();
