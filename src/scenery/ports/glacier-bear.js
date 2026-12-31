(() => {
  "use strict";

  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, stream, mix } = k;
  const { atlas, both, ashlar, rubble, face, ledge, adult } = k.shore;
  const { sin, cos, abs, PI } = Math;
  const snow=0xf5ffff, hoar=0xd6edff, shade=0x9bbdd0, slate=0x536273, granite=0x787581;
  const glacier=0x72d9f6, firn=0xb9f9ff, sea=0x228bb9, pool=0x13507a, blue=0x12597d;
  const charcoal=0x1d2b37, iron=0x365060, zinc=0x98b1c0, glass=0x235473, pearl=0xfff4d5;
  const amber=0xffb226, orange=0xf65515, red=0xb32815, gold=0xd77729, bronze=0x95491f;
  const bark=0x563021, cedar=0x8c4122, oak=0xbe6c36, maple=0xf4b564, dark=0x301d1c;

  // Horizontal sections of a carved solid. Width and depth vary independently
  // so a cross-section may flatten out without scaling its neighbours.
  function shape(m,sections,n,material,smooth=false,phase=0) {
    const rows=sections.map(([y,w,d,c,x=0,z=0])=>Array.from({length:n},(_,i)=>{
      const a=i*TAU/n+phase;
      return [x+w*cos(a),y,z+d*sin(a),c];
    }));
    m.skin(rows,material,smooth);
    for(const i of [0,sections.length-1]){
      const [y,,,c,x=0,z=0]=sections[i];
      m.cap(rows[i],[x,y,z,c],material,i===0);
    }
  }

  function oval(m,x,y,z,w,h,d,c,mat,n=8){
    shape(m,[[-.95,.36,.78],[-.42,.91,.91],[.36,1,1],[.885,.53,1.08]].map(([u,f,g])=>
      [y+u*h,w*f,d*f,tint(c,g),x,z]),n,mat);
  }

  function beam(m,x,y,u,v,z,w,d,c,mat=M.wood){
    const s=.5*w/Math.hypot(u-x,v-y);
    const row=(a,b)=>[[a+(v-y)*s,b-(u-x)*s,z-d/2,c],[a+(v-y)*s,b-(u-x)*s,z+d/2,c],
      [a-(v-y)*s,b+(u-x)*s,z+d/2,c],[a-(v-y)*s,b+(u-x)*s,z-d/2,c]];
    const p=row(x,y),q=row(u,v);
    m.skin([p,q],mat,false);
    m.quad(p[0],p[1],p[2],p[3],c,mat);
    m.quad(q[3],q[2],q[1],q[0],c,mat);
  }

  function rail(m,w,wood=false) {
    const n=Math.ceil(w/(wood?.86:1.55)),mat=wood?M.wood:M.metal;
    const c=wood?bark:iron;
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5);
      m.box(x,.57,0,wood?.142:.087,1.14,wood?.16:.085,c,mat);
      if(wood&&i<n)beam(m,x,.16,x+w/n,1.07,0,.098,.094,oak);
    }
    m.box(0,1.134,0,w+.18,.135,.164,wood?oak:amber,mat);
    m.box(0,wood?.152:.545,0,w+.08,.075,.09,c,mat);
  }

  // A tilted schist block or a blue ice serac. The layers turn independently
  // around a fault, exposing dark facets under a projecting cornice of snow.
  function spur(m,q,w,h,d,ice=false,lean=0,n=8) {
    const phase=q(0,TAU);
    const outline=Array.from({length:n},(_,i)=>{
      const a=phase+TAU*i/n;
      return [cos(a)*q(.77,1.08),sin(a)*q(.76,1.04),q(-.115,.058),q(.69,1.09)];
    });
    const layers=ice?[[0,1,pool],[.26,.93,sea],[.34,.86,glacier],[.38,.88,sea],[.69,.76,glacier],
      [.83,.68,firn],[.908,.57,glacier],[.951,.56,hoar],[1,.47,snow]]:
      [[0,1,0x35404d],[.19,.953,granite],[.53,.81,slate],[.57,.839,granite],[.81,.76,0x66606a],
        [.864,.71,0x898695],[.947,.65,shade],[1,.57,snow]];
    const rows=layers.map(([t,r,c],j)=>outline.map(([x,z,cut,g],i)=>{
      const f=r*(1+sin(i*1.83+j*.67)*.066);
      return [x*w*f+t*lean,h*(t+t*cut)-(j?0:1.26),z*d*f+.084*t*d*cos(i),
        tint(c,j>=layers.length-2?.72+.28*g:g)];
    }));
    m.skin(rows.slice(0,-1),ice?M.ice:M.rock,false);
    m.skin(rows.slice(-2),M.snow);
    m.cap(rows.at(-1),[lean,h*1.064,0,snow],M.snow);
  }

  // The channels cut into each point, leaving a different apron of gravel
  // on the windward and leeward shores. Fit foam to the actual high water mark.
  function headland(m,q,world,r,d,h,ice=false) {
    const n=r>17?51:31,phase=q(0,TAU),angle=q(0,TAU);
    const points=Array.from({length:n},(_,i)=>{
      const a=TAU*i/n;
      const slope=.839+.071*sin(3*a+phase)+.043*cos(5*a+angle)+q(-.041,.039);
      return [r*cos(a),d*sin(a),slope,q(-.06,.08),q(.73,1.13)];
    });
    const row=(y,c,f,a,tilt=1)=>points.map(([x,z,v,u,b])=>{
      const s=f+v*a;
      return [s*x,y+tilt*h*u,s*z,tint(c,b)];
    });
    const surf=row(.064,ice?sea:0x494650,.021,.976,.43);
    const rim=row(h*.84,ice?glacier:0x918c90,.42,.394);
    const crust=row(h,hoar,.738,0,0);
    m.skin([row(-3.4,iron,.12,.87),surf,row(.34*h,ice?glacier:slate,-.031,1.026),
      row(.51*h,ice?sea:0x71646b,.15,.826),row(.591*h,ice?firn:slate,.21,.76),rim],
      ice?M.ice:rubble,false);
    m.skin([rim,row(.939*h,shade,.479,.341,.49),crust],M.snow);
    m.cap(crust,[0,h,0,snow],M.snow);
    world.shoreline(m,surf,Math.min(r,d),1);
    for(let i=0;i<n;i+=r>17?2:4){
      const [x,,z]=surf[i],w=q(.48,1.18);
      spur(m.at(x*.965,-.34,z*.965,q(0,TAU)),q,w,q(.61,h*.96),.78*w,ice,-.16,5);
    }
    return m.at(0,h,0);
  }

  // The crests are broken into individual downward-pointing branch fans.
  // Exposed needles form a fringe beyond the snow on each fan.
  function fir(m,q,h,r,near=false){
    const count=near?6:5,n=near?8:6,lean=q(-.044,.044)*h;
    const foliage=q()<.5?0x175344:0x254942;
    m.rod([0,-1,0],[lean,h*.968,0],h*.018,h*.004,bark,M.wood,6);
    for(let j=0;j<count;j++){
      const t=j/count,y=h*(.205+.727*t),w=(1-.775*t)*r,axis=y/h*lean;
      const high=[axis,y+h*(.218-.05*t),0,snow];
      const p=(a,f,dy,c)=>[axis+w*f*cos(a),y+dy*w,w*f*sin(a),c];
      for(let i=0;i<n;i++){
        const a=i*TAU/n+j*2.28,radius=q(.69,1.22),low=q(-.304,.073);
        const leaf=tint(foliage,q(.67,1.11)),tip=p(a,radius,low,leaf);
        const l=p(a-4.1/n,.49,.089,leaf),b=p(a+4.1/n,.51,.077,leaf);
        const crest=p(a,radius*(i%3===0?.621:.857),low+.122,hoar);
        const root=[axis,y+.18*w,0,leaf];
        m.tri(l,tip,root,tint(leaf,.62),50);
        m.tri(tip,b,root,leaf,50);
        m.tri(tip,l,crest,leaf,50);
        m.tri(b,tip,crest,tint(leaf,1.31),50);
        m.tri(l,high,crest,null,M.snow);
        m.tri(crest,high,b,null,M.snow);
      }
    }
  }

  function spike(m,x,y,z,r,h) {
    m.at(x,y,z).turn([[-h,r*.056,firn],[-h*.46,.64*r,glacier],[-.21*h,r*.83,firn],
      [r*.49,r,hoar]],5,M.ice,false,false);
  }

  // A frozen curtain follows the rock behind it. Parallel ribs meet at the
  // lip and splay into a talus cone of refrozen water at the toe.
  function cascade(m,q,w,h,ribs) {
    const rows=[[0,.56,pool],[.041,.74,glacier],[.167,.39,sea],[.41,.2,glacier],
      [.77,.127,sea],[.935,.12,firn],[1,.11,snow]];
    const field=Array.from({length:ribs*2+1},(_,i)=>[i/(ribs*2)-.5,q(-.037,.023),q(.63,1.19)]);
    const skirt=rows.map(([t,b,c],j)=>field.map(([u,f,g],i)=>{
      const depth=i%2?.13:-.11;
      return [w*(u*(1.15-.21*t)+f*(1-t)),h*(t+t*f),w*(b*.364+f)+depth,
        tint(c,g*(i%2?1.18:.91))];
    }));
    for(let j=1;j<skirt.length;j++){
      const a=skirt[j-1],b=skirt[j];
      for(let i=1;i<a.length;i++)m.quad(a[i-1],a[i],b[i],b[i-1],null,M.ice);
    }
    for(const i of [0,ribs*2]){
      const p=skirt.map(row=>row[i]);
      for(let j=1;j<p.length;j++){
        const a=p[j-1],b=p[j];
        m.quad(a,b,[b[0]*.91,b[1],-1.6],[a[0]*.91,a[1],-1.6],glacier,M.ice);
      }
    }
    for(let i=0;i<ribs;i++){
      const [x,y,z]=skirt.at(-1)[i*2+1];
      const r=w/ribs;
      const p=m.at(x,0,z);
      p.turn([[-.24,.79*r,sea,.12*x,.18*w],[.096*h,.74*r,firn,.08*x,.137*w],
        [.26*h,.61*r,glacier,.027*x,.041*w],[.63*y,.403*r,0x55c6e8,0,.015*w],
        [.88*y,.52*r,firn],[y,.578*r,snow,0,-.076*w]],6,M.ice,false);
      spike(m,x+.27*r,y-.067*h,z+.24*r,r*.24,q(.14,.55)*h);
      spike(m,x-.21*r,y-.071*h,z+.28*r,r*.14,q(.083,.4)*h);
      p.turn([[.91*y,r*.56,firn,0,-.51],[y,r*.61,snow,0,-.63],
        [y+.138,r*.473,snow,0,-1.34]],5,M.snow,false);
    }
  }

  // Glacier Lake. The two counterbalanced cars share a drive. The carrier
  // follows the sagging track rope while the cabin hangs from a free pivot.
  const span=16.78,reach=12.19,wheelR=1.894;
  const rope=x=>24.7+.23*x-.82*(1-(x/span)**2);
  const carriage=t=>reach*sin(.287*t-.908);
  const ropeDistance=x=>x*(1+.5*.23**2+.23*.82*x/span**2+2/3*(.82*x/span**2)**2);

  function car(m,c,simple=false){
    const row=(y,w,d,k)=>[[w,y,d-.47,k],[w-.58,y,d,k],[.58-w,y,d,k],[-w,y,d-.47,k],
      [-w,y,.47-d,k],[.58-w,y,-d,k],[w-.58,y,-d,k],[w,y,.47-d,k]];
    const base=row(-6.64,1.799,1.451,iron);
    const sill=row(-5.3,2.426,1.809,c),head=row(-3.17,2.32,1.737,charcoal);
    m.skin([base,row(-6.41,2.043,1.61,charcoal),row(-6.23,2.265,1.72,c),
      row(-5.53,2.406,1.804,c),sill],M.paint,false);
    m.cap(base,[0,-6.64,0,iron],M.metal,true);
    m.skin([sill.map(([x,y,z])=>[x,y,z,glass]),row(-4.95,2.45,1.84,0x3e84a7),
      row(-3.88,2.426,1.828,0x82c9dc),head],M.glass,false);
    const roof=row(-2.586,1.948,1.487,zinc);
    m.skin([head,row(-2.94,2.361,1.762,c),row(-2.808,2.294,1.72,pearl),roof],M.paint,false);
    m.cap(roof,[0,-2.58,0,zinc],M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI);
      for(const x of [-1.837,-.697,.697,1.837]){
        f.rod([x,-5.356,1.843],[x*.939,-3.858,1.834],.064,.057,charcoal,M.metal,4);
        f.rod([x*.939,-3.858,1.834],[x*.934,-3.119,1.746],.057,.069,charcoal,M.metal,4);
      }
      f.box(0,-5.29,1.842,3.717,.117,.086,charcoal,M.metal);
      f.box(0,-5.49,1.829,3.712,.121,.043,pearl,M.paint);
      if(!simple){
        for(const x of [-1.014,.983]){
          beam(f,x-.149,-3.681,x+.039,-3.36,1.861,.094,.035,0xaccfe4,M.glass);
          beam(f,x+.041,-3.683,x+.229,-3.359,1.861,.031,.036,pearl,M.glass);
        }
        f.box(0,-3.137,1.772,1.091,.134,.067,amber,M.light);
      }
      f.box(0,-4.33,1.861,.043,1.88,.053,zinc,M.metal);
      f.box(0,-6.31,1.756,1.63,.105,.36,zinc,M.metal);
      for(const x of [-1.56,1.56])f.box(x,-5.841,1.798,.323,.187,.041,amber,M.light);
      for(const z of [-1.358,0,1.358])
        f.rod([2.447,-5.417,z],[2.381,-3.082,z*.947],.062,.06,charcoal,M.metal,4);
      f.rod([2.38,-5.39,-1.34],[2.38,-5.39,1.34],.071,.071,pearl,M.metal,4);
      if(!simple){
        for(const x of [-.701,.701])f.box(x,-5.838,1.818,.058,1.064,.066,red,M.metal);
        f.box(-.117,-5.721,1.865,.217,.078,.099,zinc,M.metal);
        for(let i=0;i<5;i++)face(f,-1.576+.126*i,-6.067,1.791,.059,.19,iron);
        f.box(0,-2.557,.918,2.376,.123,.393,iron,M.metal);
        f.rod([-1.26,-2.563,.881],[.43,-1.612,.461],.113,.104,charcoal,M.metal,6);
      }
    }
    // A swan neck goes around the sheave train and returns to the centre
    // of the load at a pin above the roof.
    for(const s of both){
      m.rod([.13,-2.467,s*1.065],[.512,-1.576,s*.376],.157,.152,iron,M.metal,6);
    }
    m.rod([.48,-1.689,0],[.12,-.235,0],.193,.172,iron,M.metal,7,true);
    m.rod([.49,-1.621,-.545],[.49,-1.621,.545],.227,.227,zinc,M.metal,7,true);
    m.box(0,-.139,0,1.41,.349,.425,charcoal,M.metal);
    for(const x of [-.48,.48])
      m.rod([x,.061,-.251],[x,.061,.251],.249,.243,zinc,M.metal,8,true);
  }

  function sheave(m) {
    // Radial flanges in the X-Y plane leave the space between spokes open.
    const n=24;
    const ring=(r,z,c)=>Array.from({length:n},(_,i)=>[r*cos(i*TAU/n),r*sin(i*TAU/n),z,c]);
    const rim=[ring(1.536,.186,orange),ring(1.781,.216,amber),ring(wheelR,.149,iron),
      ring(wheelR,-.149,iron),ring(1.781,-.216,orange),ring(1.536,-.186,red)];
    m.skin([...rim,rim[0]],M.metal,false);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      m.rod([.27*cos(a),.27*sin(a),0],[1.592*cos(a),1.592*sin(a),0],
        .163,.09,i%2?orange:pearl,M.paint,5);
    }
    for(const s of both){
      m.rod([0,0,0],[0,0,s*.302],.453,.368,red,M.metal,12,true);
      m.rod([0,0,s*.304],[0,0,s*.42],.24,.236,zinc,M.metal,8,true);
    }
  }

  // The run-in tangent at each wheel comes directly from the slope of the
  // track. Both the sheave and haul rope reverse when their car docks.
  function lift(m,world){
    for(const s of both){
      const z=4.305+s*2.043;
      for(let j=0;j<24;j++){
        const a=span*(j/12-1),b=span*((j+1)/12-1);
        m.rod([a,rope(a),z],[b,rope(b),z],.101,.101,charcoal,M.metal,5);
      }
      for(const side of both){
        const x=side*span,angle=Math.atan(.23+2*.82*side/span);
        const u=x+wheelR*sin(angle),v=rope(x)-wheelR*cos(angle);
        const wheel=world.move(m.at(u,v,z),t=>[0,0,0,0,0,-ropeDistance(s*carriage(t))/wheelR]);
        sheave(wheel);
        m.rod([u,v,z-.97],[u,v,z+.989],.167,.167,charcoal,M.metal,8,true);
        for(const dir of both){
          const p=m.at(u,v,z+dir*.879);
          p.box(0,0,0,.526,.49,.218,zinc,M.metal);
          for(const d of both) p.rod([.148*d,-.114,0],[d*1.041,-3.29,0],.153,.266,iron,M.metal,5);
        }
      }
      const gondola=world.move(m,t=>{
        const x=s*carriage(t);
        return [x,rope(x),z,0,.007*sin(.86*t),s*.013*sin(.287*t-.908)];
      });
      car(gondola,s>0?orange:amber);
    }
  }

  function glazing(m,w,h,n,pale=false){
    const step=w/n;
    for(let i=0;i<n;i++){
      const x=-w/2+(i+.5)*step;
      face(m,x,h/2,.017,step,h,pale?0x5d94ac:glass,51);
      face(m,x,h*.841,.027,step,h*.276,0x305171,M.glass);
      m.box(x-.5*step,h/2,.044,.126,h,.164,zinc,M.metal);
      if(!pale && i%3!==2){
        face(m,x,.846*h,.044,.772*step,.042*h,i%2?0xa9d4e4:0xffe6a3,M.light);
        face(m,x,.124*h,.037,.713*step,.21*h,iron,M.metal);
      }
    }
    m.box(w/2,h/2,.044,.126,h,.164,zinc,M.metal);
    for(const t of [0,.694,1])m.box(0,t*h,.061,w+.144,.144,.207,iron,M.metal);
  }

  function platformTrim(m,upper){
    const c=upper?blue:orange;
    m.box(0,-.181,0,9.01,.209,.198,c,M.paint);
    for(const s of both){
      const x=3.976*s;
      m.box(x,.99,-.191,.185,1.97,.207,iron,M.metal);
      m.box(x,1.759,-.106,.379,.762,.321,charcoal,M.metal);
      for(const h of [1.587,1.939])
        m.rod([x,h,.041],[x,h,.116],.116,.114,h>1.8?red:amber,M.light,7,true);
    }
    if(!upper)return;
    for(let i=-4;i<=4;i++){
      const x=i*.978;
      m.box(x,-1.174,-.043,.927,1.553,.176,i%2?0x277094:0x1e6288,M.paint);
      if(abs(i)>2)for(let j=0;j<4;j++)
        m.box(x,-.734-j*.261,.061,.691,.118,.123,zinc,M.metal);
    }
    m.box(0,-1.967,-.067,9.037,.117,.273,pearl,M.paint);
    for(const s of both){
      beam(m,s*1.814,-1.771,0,-.572,.108,.167,.167,snow,M.paint);
      beam(m,s*2.444,-1.771,s*1.394,-.916,.103,.154,.167,amber,M.paint);
      beam(m,s*1.394,-.916,s*.93,-1.323,.104,.154,.167,amber,M.paint);
    }
  }

  // Water-side lift hall. The lower terminal has curtain glazing and a deep
  // snow roof. The return is an open braced steel trestle on the moraine.
  function terminal(m,q,s) {
    const near=s<0,dock=rope(reach*s)-6.841;
    // At the high station the cabin descends below platform level as it
    // leaves. Sink the track pit past the trailing corner of its floor.
    const y=dock-(near?0:2.1);
    const x=13.488*s;
    const f=m.at(x,0,0);
    const floor=near?5.184:9.12;
    const c=near?orange:blue;
    spur(f.at(.15*s,-.11,-.395),q,6.53,floor+1.16,9.3,false,-.47*s,11);
    f.box(0,floor-1.026,0,8.17,2.39,14.48,slate,rubble);
    const h=y-floor;
    if(near){
      f.box(0,floor+h*.46,.271,7.963,.972*h,13.43,blue,ashlar);
      for(const a of [0,PI,PI/2,-PI/2]){
        const wide=abs(a)===PI/2;
        const g=f.at(0,floor,.271,a).at(0,0,wide?3.991:6.733);
        const w=wide?12.953:7.67;
        for(let i=0;i<2;i++)glazing(g.at(0,h*(.107+.429*i),0),w,h*.326,wide?7:4);
        for(const t of [.048,.486,.889]){
          g.box(0,h*t,.16,w+.342,.36,.414,t===.486?orange:pearl,M.paint);
        }
      }
    }else{
      f.box(0,.5*h+floor,-4.64,5.97,h,4.217,iron,ashlar);
      for(const u of both){
        const p=f.at(3.43*u,floor,0,PI/2);
        for(let j=-1;j<2;j++){
          const a=j*6.663;
          if(j<1)for(const d of both){
            beam(p,a+.25,h*(.5+.47*d),a+6.475,h*(.5-.47*d),.171*d,.306,.242,zinc,M.metal);
          }
          p.box(a,h*.5,0,.518,h,.664,blue,M.metal);
        }
      }
      for(let i=0;i<2;i++)for(const u of both)
        beam(f,-3.57,floor+h*.5*i,3.57,floor+h*.5*(i+1),6.713*u,.345,.337,iron,M.metal);
      f.box(0,floor+h*.5,0,7.497,.462,14.23,orange,M.paint);
    }
    f.box(0,y-.579,.733,8.837,1.153,15.731,iron,M.metal);
    f.box(0,y-.159,.78,9.149,.328,15.909,c,M.paint);
    f.box(0,y-.826,8.648,8.861,.124,.119,amber,M.light);
    f.box(0,(y+dock)/2-.104,8.923,8.912,dock-y+.21,1.023,iron,M.metal);
    f.box(0,dock-.126,8.923,9.022,.242,1.105,c,M.paint);
    rail(f.at(0,dock,9.372),8.83);
    platformTrim(f.at(0,dock,9.451),!near);
    if(!near)for(let i=0;i<10;i++)
      f.box(4.086,y+.105*(i+1),8.272-.28*(9-i),.74,.21*(i+1),.29,zinc,M.metal);
    rail(f.at(-4.374*s,y,-3.392,PI/2),6.568);
    // Control room and sheltered waiting bay behind the tracks.
    f.box(0,y+3.33,-3.541,7.967,6.657,6.849,blue,ashlar);
    for(const a of [0,PI,-PI/2,PI/2]){
      const wide=abs(a)===PI/2;
      const p=f.at(0,y,-3.541,a).at(0,0,wide?3.991:3.431);
      glazing(p.at(0,3.36,0),wide?6.62:7.8,2.811,4,true);
      p.box(0,3.116,.152,wide?7.04:8.231,.363,.471,orange,M.paint);
      if(a===0){
        p.box(0,1.411,.096,2.756,2.82,.262,charcoal,M.metal);
        glazing(p.at(0,.267,.233),2.52,2.38,2);
      }else{
        for(let j=0;j<7;j++)p.box(0,.477+j*.314,.137,4.638,.148,.253,iron,M.metal);
      }
    }
    const tangent=Math.atan(.23+2*.82*s/span);
    const u=s*span+wheelR*sin(tangent)-x,v=rope(s*span)-wheelR*cos(tangent);
    f.box(u,v-3.27,4,2.981,.423,8.311,iron,M.metal);
    for(const z of [.154,4,7.899]){
      f.box(u,(v+y-3.15)*.5,z,.698,v-y-3.15,.692,zinc,M.metal);
      for(const a of both)
        beam(f,u,y,u+a*1.24,v-3.244,z,.227,.294,c,M.paint);
    }
    if(near){
      for(const z of [-6.661,-.441]){
        f.box(-3.492*s,y+7.86,z,.46,3.253,.51,pearl,M.metal);
        beam(f,3.936*s,y+6.701,-3.59*s,y+9.446,z,.291,.275,zinc,M.metal);
        beam(f,-3.59*s,y+6.701,3.936*s,y+9.169,z,.291,.275,zinc,M.metal);
      }
      for(const z of [-6.621,7.97]){
        f.box(3.928*s,y+4.766,z,.473,9.537,.491,pearl,M.metal);
        beam(f,3.89*s,y+6.599,1.626*s,y+9.428,z,.343,.337,zinc,M.metal);
      }
      const z=.759;
      beam(f,-5.36,y+9.2,5.38,y+10.06,z,.486,17.832,orange,M.paint);
      beam(f,-5.37,y+9.579,5.395,y+10.44,z,.292,17.887,snow,M.snow);
      for(const j of [-7.47,.397,9.349]){
        beam(f,-4.435,y+8.84,4.763,y+9.562,j,.313,.317,iron,M.metal);
        for(let i=0;i<9;i++){
          const a=i-4.477;
          beam(f,a,y+9.199+.08*a,a+.765,y+9.87+.08*a,j,.129,.134,zinc,M.metal);
        }
      }
      for(const z of [1.617,4.834,7.631]){
        beam(f,-4.311,y+8.97,4.362,y+9.651,z,.272,.281,iron,M.metal);
        beam(f,-2.893,y+8.912,3.281,y+9.393,z,.081,.329,0xffdb9c,M.light);
      }
      f.box(-1.1,y+10.533,-3.74,4.321,1.039,4.12,blue,M.metal);
      f.box(-1.1,y+11.141,-3.74,4.613,.216,4.341,snow,M.snow);
      for(let j=0;j<5;j++)f.box(-1.1,y+10.297+j*.143,-1.62,3.811,.069,.074,zinc,M.metal);
    }else{
      f.box(0,y+6.927,-3.991,8.997,.683,7.818,c,M.metal);
      f.box(0,y+7.343,-3.991,9.021,.285,7.916,snow,M.snow);
      rail(f.at(0,y+7.482,-.334),8.62);
      f.ladder(3.251,7.199,floor,y-.22,zinc);
      beacon(f.at(1.395,y+7.447,-4.202),6.68);
    }
    for(const p of [-2.939,-1.483])
      adult(f.at(p,dock,8.889,.624*p),1.712,p<-2?amber:orange);
  }

  function beacon(m,h) {
    const r=h*.104;
    for(const s of both){
      m.rod([s*r,0,0],[0,h,0],.113,.054,red,M.paint,5);
      m.rod([0,0,s*r],[0,h,0],.113,.054,red,M.paint,5);
    }
    for(let i=0;i<7;i++){
      const u=i/7,v=(i+1)/7,t=i%2?-1:1;
      m.rod([(1-u)*r*t,h*u,0],[(1-v)*r*-t,h*v,0],.059,.061,pearl,M.metal,4);
      m.rod([0,h*u,(1-u)*r*t],[0,h*v,(1-v)*r*-t],.059,.061,pearl,M.metal,4);
    }
    m.box(0,h-.149,0,.645,.29,.644,red,M.metal);
    m.turn([[h,.234,orange],[h+.274,.227,orange],[h+.435,.114,amber]],8,M.light);
  }

  function iceStation(m,q,world) {
    const ground=headland(m,q,world,21.28,16.91,2.76,true);
    for(const s of both)terminal(m,q,s);
    // Snow-dusted firs beside the lower engine room.
    for(const [x,z,r,h] of [[-13.86,8.476,1.827,9.761],[-17.141,6.879,1.941,12.137],
      [12.613,9.423,2.063,8.232],[16.117,7.871,1.724,6.141]]){
      spur(ground.at(x,-1.426,z),q,r*1.22,2.437,r*.923);
      fir(ground.at(x,.041,z),q,h,r);
    }
    lift(m,world);
    for(const [x,z,r,h,l] of [[-6.86,-9.6,4.03,13,1.053],[-2.8,-10.07,5.71,11.38,.644],
      [3,-11.33,4.974,14.637,-2.417],[7.864,-8.173,4.881,17.019,-.783]]){
      spur(ground.at(x,-.34,z),q,r,h,r*.91,true,l,9);
    }
    cascade(ground.at(.116,-.172,-6.391),q,12.266,9.739,13);
    for(const s of both){
      for(let j=0;j<4;j++){
        spur(ground.at(s*(7.46+j*2.26),-1.218,9.42-j*.49),q,2.177,q(2.36,6.127),2.274,true,-s*.937);
      }
    }
    for(let j=0;j<6;j++){
      const a=j*2.159-5.095;
      spur(m.at(a,-.117,13.846+q(-1.14,1.34),.238*a),q,q(1.081,2.19),q(1.61,4.147),1.614,true,.613);
    }
  }

  function windCone(m,world,h) {
    m.rod([0,-.17,0],[0,h+.421,0],.111,.079,charcoal,M.metal,6,true);
    const f=world.move(m.at(0,h,0),t=>[0,0,0,.341+.273*sin(.87*t),0,-.106+.069*cos(1.411*t)]);
    for(const s of both)f.rod([0,0,0],[.659,s*.512,0],.041,.044,iron,M.metal,4);
    for(let i=0;i<6;i++){
      const radius=.553-i*.057;
      f.rod([.658+i*.556,0,0],[.658+(i+1)*.556,0,0],radius,radius-.057,i%2?pearl:orange,M.flag,9);
    }
  }

  function camp(m,q){
    const c=orange;
    const rows=[[0,2.526,red],[.461,2.58,c],[1.68,2.187,c],[2.51,1.311,amber],[2.876,.545,red]];
    m.turn(rows,10,M.fabric,false);
    for(let i=0;i<10;i++){
      const a=i*TAU/10;
      const p=([y,r])=>[r*cos(a),y,r*sin(a)];
      for(let j=1;j<rows.length;j++)m.rod(p(rows[j-1]),p(rows[j]),.039,.044,pearl,M.metal,4);
      if(i%2===0)m.rod(p(rows[2]),[3.151*cos(a),0,3.151*sin(a)],.021,.025,iron,M.fabric,4);
    }
    m.box(0,.847,2.221,1.642,1.724,1.193,red,M.fabric);
    face(m,0,.831,2.826,1.371,1.602,charcoal);
    m.box(1.92,.309,2.397,1.342,.614,.82,q()<.5?blue:iron,M.metal);
    for(const x of [1.561,2.262])m.box(x,.318,2.401,.092,.681,.851,amber,M.metal);
    adult(m.at(-1.466,.012,3.093,1.249),1.713,blue);
  }

  // Ice fields, instrument camp, a hanging fall and a roped survey traverse.
  function iceShore(m,q,i,world){
    const level=[1.951,2.74,2.071,2.37,1.284][i];
    const g=headland(m,q,world,14.814,[12.647,13.245,9.811,13.086,11.501][i],level,i!==1);
    const ridge=(x,z,r,h,lean,ice=true)=>spur(g.at(x,-.361,z),q,r,h,r*.789,ice,lean,7);
    if(i===0){
      ridge(-7.21,-.808,5.37,13.128,1.231,false);
      ridge(5.43,-3.094,6.818,15.422,-2.523);
      ridge(-1.88,-4.184,5.084,11.052,.82);
      cascade(g.at(-1.873,-.157,-1.181,.19),q,7.618,9.4,8);
      cascade(g.at(5.141,-.118,.241,-.26),q,5.06,5.261,5);
    }else if(i===1){
      ridge(-7.62,-2.019,5.171,8.802,.291);
      ridge(-3.519,-5.414,4.421,6.721,-1.861);
      camp(g.at(-2.39,0,1.257,.31),q);
      camp(g.at(3.43,0,-1.686,-.64),q);
      beacon(g.at(6.979,0,-4),11.91);
      windCone(g.at(5.561,0,4.248),world,4.817);
    }else if(i===2){
      for(let j=-3;j<=3;j++)ridge(j*3.196,-2.191+1.631*sin(j*2.4),3.756,
        15.72-abs(j)*2.02+q(-1.16,.33),2.617-j*.41);
      for(let j=0;j<7;j++)ridge(j*2.57-7.36,3.716,2.298,q(2.31,7.872),-1.11);
      windCone(g.at(-8.04,0,5.144),world,5.169);
      for(let j=0;j<6;j++){
        const f=g.at((j-2.51)*2.196,0,6.28+.653*sin(j));
        f.rod([0,0,0],[0,2.618,0],.05,.043,iron,M.metal,5);
        f.tri([0,2.501,0],[0,1.794,0],[1.116,2.12,.154],orange,M.flag);
      }
    }else if(i===3){
      ridge(-4.37,-2.663,7.471,14.961,-2.417,false);
      ridge(.987,-4.53,7.12,12.737,-2.761,false);
      ridge(8.273,-2.55,4.371,6.913,.873);
      cascade(g.at(-2.171,-.064,.377),q,10.127,9.216,9);
      for(let j=0;j<2;j++){
        const a=g.at(4.278+j*2.35,.122,3.421+j*1.194);
        adult(a,1.764,orange,iron,j?1:-1);
        a.box(0,1.138,-.204,.484,.791,.327,blue,M.fabric);
        a.rod([0,1.147,0],[-4-j*2.35,9.471,-2.6-j*1.194],.043,.038,amber,M.fabric,4);
      }
    }else{
      ridge(6.163,-2.469,6.876,9.449,-1.563);
      ridge(-4.792,-1.568,6.971,11.921,-1.051);
      ridge(1.013,-5.941,4.731,16.217,1.017);
      for(let j=0;j<2;j++){
        const x=j?5.59:-4.239;
        cascade(g.at(x,-.183,1.31,j?.258:-.29),q,j?5.681:7.616,j?6.141:8.141,6);
      }
    }
  }

  function stranded(m){
    const q=stream(2440);
    car(m.at(0,8.98,0),orange,true);
    for(const s of both){
      spur(m.at(2.811*s,0,-.454),q,1.841,4.513,2.263,true,.523*s,6);
      spur(m.at(2.13*s,0,1.577),q,1.133,2.763,1.827,true,-.291*s,5);
    }
    spur(m,q,2.814,2.681,2.442,true,0,7);
  }

  function splitBerg(m){
    // Fit two different towers to the same winding crevasse. The fracture
    // remains open between them above the last stratum of the submerged foot.
    m.turn([[0,4.1,pool],[.89,4.637,sea],[1.273,4.274,glacier]],11,M.ice,false);
    for(const s of both){
      const shape=[[.91,4.233,.04,0,sea],[2.323,4.497,.074,.47,glacier],[3.484,4.15,.087,-.63,sea],
        [4.154,4.018,.081,.017,firn],[4.351,3.898,.1,.049,glacier],[5.267,3.42,.154,.83,sea],
        [6.821,3.193,.314,-.376,glacier],[7.966,2.742,.543,.312,firn],[8.102,2.511,.614,.391,snow]];
      const rows=shape.map(([y,w,g,u,c])=>{
        const z=4.37-.24*y,v=s>0?y:y*.796;
        const p=(a,b,tone=1)=>[u*(1-a)+s*(g+a*w),v+.414*b+.367*a,z*b,tint(c,tone)];
        const row=[p(0,-.631,.483),p(.26,-.914),p(.741,-.782,.783),p(.941,-.413),
          p(1,.224,.918),p(.643,.917),p(.191,.883,.82),p(0,.62),p(.074,.21,.69),p(.028,-.166,.484)];
        return s>0?row:row.reverse();
      });
      m.skin(rows,M.ice,false);
      m.cap(rows.at(-1),[s*1.838+.343,s>0?8.383:6.784,0,snow],M.snow);
    }
  }

  atlas.add("glacier",{
    main:iceStation,shore:iceShore,barrier:stranded,emblem:splitBerg,
    view:{distance:71,x:3.627}
  });

  // Bear Point. The two faces of the log buoy share a skull and ears. The
  // freestanding carvings have deeper cheek tufts and a single long muzzle.
  function mask(m,r,fur,small=false,buoy=false){
    const tawny=mix(fur,maple,.41),nose=0x251916,black=0x110f0b;
    const n=buoy?6:8;
    const lump=(p,x,y,z,w,h,d,c,mat=M.wood)=>oval(p,x*r,y*r,z*r,w*r,h*r,d*r,c,mat,n);
    const carve=(p,rows,col=M.wood,sides=n)=>shape(p,rows.map(([y,w,d,c,z=0])=>
      [y*r,w*r,d*r,c,0,z*r]),sides,col,false,PI/sides);
    carve(m,[[-.865,.414,.552,bark],[-.673,.761,.754,fur],[-.31,1.016,.874,fur],
      [.16,.989,.88,tawny],[.51,.791,.753,fur],[.741,.529,.541,tawny],
      [.813,.218,.268,fur]],M.wood,buoy?12:16);
    for(const s of both){
      const ear=m.at(s*r*.697,r*.609,0,-s*.287);
      lump(ear,0,0,0,small?.364:.304,small?.43:.357,.244,fur);
      for(const f of buoy?[ear,ear.at(0,0,0,PI)]:[ear])
        lump(f,0,.026,.172,.188,.243,.104,dark);
    }
    for(const p of buoy?[m,m.at(0,0,0,PI)]:[m]){
      // Light facets above the muzzle lead into the dark stop, nose leather
      // and the lower lip. Separate broad V cuts follow the grain of the jaw.
      carve(p,[[-.782,.272,.261,bark,.754],[-.656,.419,.371,dark,.811],
        [-.518,.443,.427,bronze,.857],[-.434,.291,.38,tawny,.815]]);
      carve(p,[[-.607,.252,.296,oak,.871],[-.532,.451,.458,maple,.931],
        [-.294,.529,.512,0xf6c48c,.898],[-.087,.377,.421,0xe89c54,.851],
        [.221,.197,.224,tawny,.744]],M.wood,buoy?8:12);
      carve(p,[[-.393,.087,.089,dark,1.336],[-.26,.236,.153,black,1.371],
        [-.132,.247,.165,nose,1.314],[-.074,.159,.124,0x56372c,1.309]]);
      for(const s of both){
        const g=p.at(.421*s*r,.117*r,.76*r,s*.398);
        lump(g,0,0,.01,.218,.201,.102,bark);
        lump(g,0,.012,.082,.135,.129,.072,small?0x321f13:0x160f0c,M.matte);
        lump(g,-.031,.057,.154,.034,.036,.023,pearl,M.light);
        p.rod([s*.204*r,.26*r,.846*r],[s*.669*r,.316*r,.673*r],.069*r,.107*r,fur,M.wood,6,true);
        lump(p,s*.139,-.22,1.472,.053,.041,.045,black,M.matte);
        p.rod([0,-.52*r,1.392*r],[.272*s*r,-.579*r,1.258*r],.021*r,.027*r,bark,M.wood,5);
        if(!buoy){
          for(let j=0;j<7;j++){
            const start=.198-j*.109,x=.693-.1*j/7;
            const a=[s*r*x,start*r,.637*r],b=[s*r*(x+.167),(start-.036)*r,.477*r];
            const tip=[s*r*(1.121-.033*j),(start-.29)*r,.243*r];
            const ridge=[s*r*(.891-.014*j),(start-.15)*r,.576*r];
            p.tri(a,b,ridge,tint(fur,1.04+j*.028),M.wood);
            p.tri(b,tip,ridge,bark,M.wood);
            p.tri(ridge,tip,a,tawny,M.wood);
          }
        }
      }
      p.rod([0,-.377*r,1.397*r],[0,-.522*r,1.392*r],.019*r,.018*r,dark,M.wood,5);
    }
  }

  function fish(m,r){
    // A broad-shouldered coho with a narrow peduncle, forked tail and
    // dark dorsal band. Rings travel along its body from the jaw to the tail.
    const rows=[[-1.53,.129,.097,.011],[-1.377,.215,.173,.053],[-.983,.349,.221,.042],
      [-.619,.417,.249,.016],[.138,.356,.226,.048],[.73,.201,.152,.027],[1.098,.118,.074,-.021]];
    m.skin(rows.map(([x,h,d,y])=>Array.from({length:10},(_,i)=>{
      const a=i*TAU/10;
      return [x*r,(y-h*cos(a))*r,r*d*sin(a),cos(a)<-.3?0x24414b:cos(a)>.436?pearl:0xc55334];
    })),M.metal);
    for(const s of both){
      const side=m.at(0,0,0);
      const p=(x,y,z=0)=>[x*r,y*r,z*r*s];
      side.tri(p(1.039,.094),p(1.647,.349),p(1.464,0,.047),iron,M.metal);
      side.tri(p(1.039,.096),p(1.464,0,.047),p(1.066,-.124),blue,M.metal);
      side.tri(p(1.068,-.124),p(1.464,0,.047),p(1.622,-.391),iron,M.metal);
      side.tri(p(-.51,.355),p(-.118,.665),p(.177,.37),iron,M.metal);
      side.tri(p(-.656,-.138,.183),p(-.311,-.457,.267),p(-.337,-.129,.226),red,M.metal);
      side.rod(p(-1.177,.101,.136),p(-1.177,.101,.244),r*.072,r*.061,dark,M.matte,6,true);
      for(let j=0;j<7;j++){
        const x=-.941+.187*j;
        side.tri(p(x,.032,.249),p(x+.071,.156,.232),p(x+.125,.061,.247),pearl,M.metal);
      }
    }
  }

  // The saddle of the neck blends into a raised shoulder hump. Haunches sit
  // astride the trunk. The outer paws close over the fish on the adult.
  function carving(m,r,cub=false){
    const fur=cub?0xd38045:0xb15b32;
    const scale=([x,y,z])=>[x*r,y*r,z*r];
    const lump=(x,y,z,w,h,d,c,n=8)=>oval(m,x*r,y*r,z*r,w*r,h*r,d*r,c,M.wood,n);
    const torso=[[.016,.967,.765,bark,-.269],[.35,1.236,.936,fur,-.221],
      [1.341,1.312,1.05,fur,-.14],[2.038,1.271,1.056,fur,-.091],
      [2.83,1.19,.954,fur,-.123],[3.538,1.041,.902,cedar,-.137],
      [3.95,.798,.746,fur,-.18],[4.15,.501,.522,oak,-.146]];
    shape(m,torso.map(([y,w,d,c,z])=>[y*r,w*r,d*r,c,0,z*r]),14,M.wood);
    lump(0,2.414,.707,.891,1.288,.362,mix(fur,maple,.391),12);
    for(const s of both){
      lump(1.073*s,.983,.063,.563,.914,.696,fur,8);
      lump(.826*s,.465,.857,.51,.419,.877,cedar);
      lump(.813*s,.411,1.187,.509,.384,.632,fur);
      for(let i=0;i<5;i++){
        const t=i-2,x=.819*s+t*.173,y=.411-.029*t*t,z=1.77-.033*t*t;
        lump(x,y,z,.117,.157,.157,oak,5);
        m.rod(scale([x,y,z+.04]),scale([x,y-.087,z+.278]),r*.066,r*.016,pearl,M.wood,5,true);
      }
      const paw=cub&&s<0?[s*1.48,3.682,.728]:[s*.934,2.154,1.342];
      const elbow=[1.297*s,2.257,.468];
      m.rod(scale([s*.837,3.526,-.126]),scale(elbow),.511*r,.439*r,fur,M.wood,10);
      lump(elbow[0],elbow[1],elbow[2],.453,.531,.437,fur);
      m.rod(scale(elbow),scale(paw),.418*r,.351*r,fur,M.wood,9);
      lump(...paw,.428,.431,.384,fur,9);
      for(let j=0;j<4;j++){
        const [u,v,w]=paw,a=(j-1.5)*.164;
        lump(u+a,v-.017,a*a*-.807+w+.22,.106,.248,.18,oak,5);
        m.rod(scale([u+a,v-.117,w+.342-a*a*.93]),scale([u+a,v-.29,w+.419-a*a*.83]),
          r*.064,r*.014,pearl,M.wood,5,true);
      }
    }
    // A loose ruff carved with staggered V gouges rather than concentric
    // bands. The short folds turn down towards the underside of the neck.
    for(let i=0;i<3;i++)for(let j=0;j<19;j++){
      const a=(j+.318*i)*TAU/19,w=1.075-i*.079,h=2.996+i*.217;
      const p=(angle,y,d)=>scale([cos(angle)*(w+d),y,sin(angle)*(.88*w+d)-.106]);
      const l=p(a-.203,h,.071),b=p(a+.203,h,.071),k=p(a,h-.179,.248);
      const tip=p(a,h-.466-.078*sin(j*2.99),.291);
      m.tri(l,k,b,tint(fur,1.131),M.wood);
      m.tri(l,tip,k,bark,M.wood);
      m.tri(k,tip,b,tint(fur,.914),M.wood);
    }
    mask(m.at(0,4.114*r,.502*r,cub?-.481:.058),r*(cub?1.126:1.034),fur,cub);
    if(!cub)fish(m.at(0,2.145*r,1.313*r),1.236*r);
  }

  function bearBuoy(m){
    mask(m.at(0,3.29,0),3.668,cedar,false,true);
    m.turn([[0,2.668,dark],[.529,3.098,oak],[.838,3.127,bronze],[1.08,2.819,bark]],11,M.wood,false);
  }

  function trackMark(m){
    // Five pads and the high claw tips of a front print on a cut log.
    const n=24;
    for(const s of both){
      const f=m.at(0,0,0,s>0?0:PI);
      f.rod([0,4.188,0],[0,4.188,.673],4.176,4.19,bark,M.wood,n);
      f.rod([0,4.188,.673],[0,4.188,.798],4.076,3.93,maple,M.wood,n,true);
      for(let j=0;j<5;j++){
        const u=(j-2),x=u*1.365,y=5.634-.149*u*u-.125*u;
        oval(f,x,y,.953,.584,.777,.418,dark,M.wood,6);
        f.rod([x,y+.631,.929],[x-.188,y+1.342,1.02],.169,.019,bark,M.wood,6,true);
      }
      const pad=Array.from({length:16},(_,i)=>{
        const a=i*TAU/16;
        return [2.499*cos(a),3.178+1.313*sin(a)-.24*cos(4*a),.77];
      });
      const rim=pad.map(([x,y])=>[.897*x,y*.92+.278,1.348]);
      for(let j=0;j<16;j++){
        const k=(j+1)%16;
        f.quad(pad[j],pad[k],rim[k],rim[j],bark,M.wood);
        f.tri(rim[j],rim[k],[0,3.227,1.389],dark,M.wood);
      }
    }
  }

  function cabinWindow(m,w,h,panes){
    const c=0xffbc66;
    face(m,0,h*.5,.047,w+.339,h+.343,dark,M.wood);
    for(let i=0;i<panes;i++){
      const a=i/ panes-.5,b=a+1/panes;
      face(m,w*(a+b)/2,h/2,.081,w/panes,h,i%2?0x733520:0x502f27,51);
      face(m,w*(a+b)/2,h*.81,.107,w/panes,.27*h,i%2?amber:c,M.light);
      face(m,w*(a+b)/2,h*.56,.104,w/panes,.153*h,i%2?0xf49037:0xffb955,M.light);
      m.box(w*a,h*.5,.187,.134,h,.164,bark,M.wood);
    }
    m.box(w*.5,h*.5,.187,.134,h,.164,bark,M.wood);
    for(const t of [0,.48,.68,1])m.box(0,t*h,.197,w+.29,t===0?.146:.104,.193,oak,M.wood);
    ledge(m,0,-.076,.102,w+.553,.181,.467,cedar,M.wood);
    ledge(m,0,.048,.29,w+.49,.091,.33,hoar,M.snow);
  }

  // The roof is closed at both gables. Each side carries its own flashing,
  // ridge overhang and broken lip of snow wrapping down over the fascia.
  function snowRoof(m,q,w,rise,d,ornate=false){
    for(const s of both){
      beam(m,0,rise,s*w,0,0,.634,d*2,0x44333a);
      beam(m,0,rise+.438,s*w,.438,0,.431,d*2+.097,hoar,M.snow);
      m.box(w*s,-.022,0,.288,.577,d*2+.137,cedar,M.wood);
      for(const z of both){
        const edge=m.at(0,0,d*z);
        beam(edge,0,rise,s*w,0,0,.41,.437,oak);
        beam(edge,0,rise-.023,s*w,-.023,.207*z,.104,.119,maple);
        beam(edge,0,rise+.402,s*w,.402,.132*z,.226,.221,snow,M.snow);
        if(ornate){
          beam(edge,0,rise*.613,s*w*.384,rise*.613,0,.227,.258,oak);
          beam(edge,s*w*.308,rise*.673,s*w*.561,.984,0,.264,.344,cedar);
          for(let j=1;j<=6;j++){
            const t=j/7;
            edge.rod([s*t*w,rise*(1-t),-.254],[s*t*w,rise*(1-t),.254],
              .084,.088,bronze,M.metal,6,true);
          }
        }
      }
      const n=ornate?22:9;
      for(let j=0;j<n;j++){
        const z=d*(2*(j+.5)/n-1),width=2*d/n;
        const low=q(-.317,.063);
        m.quad([s*(w+.121),.622,z-.501*width],[s*(w+.194),.627,z+.505*width],
          [s*(w+.323),low,z+.369*width],[s*(w+.22),low*.82,z-.41*width],snow,M.snow);
        if(j%3===0)spike(m,s*(w+.216),low+.091,z,.118,q(.281,1.04));
      }
    }
    m.rod([0,rise+.714,-d-.1],[0,rise+.714,d+.118],.257,.25,snow,M.snow,8,true);
  }

  // Sunburst in the gable window. The radial glass panels sit between
  // dark lead lines, a projecting turned rim and a carved central boss.
  function sunburst(m,r){
    const n=24;
    const ring=(w,z,c)=>Array.from({length:n},(_,i)=>
      [w*r*cos(i*TAU/n),w*r*sin(i*TAU/n),z,c]);
    const front=ring(1,.24,oak),reveal=ring(.874,.175,bark);
    m.skin([ring(.856,.076,dark),reveal,ring(.941,.246,maple),front,ring(1.029,-.19,cedar)],M.wood,false);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      const p=reveal[i],q=reveal[j],center=[0,0,.187];
      m.tri(p,q,center,i%3===0?0xffdb9a:i%2?0xf6862b:0x9a4820,M.light);
      if(i%2===0)m.rod(center,p,.057,.063,dark,M.metal,4);
    }
    m.rod([0,0,.083],[0,0,.367],.452,.333,bronze,M.metal,12,true);
    m.rod([0,0,.371],[0,0,.447],.272,.204,maple,M.wood,9,true);
  }

  function logHouse(m,q,w,h,d,rise,ornate=false){
    m.box(0,.66,0,w*2+.17,1.649,d*2+.16,0x77706b,rubble);
    m.box(0,h/2+.451,0,w*2-.121,h-.9,2*d-.118,bark,M.wood);
    const n=Math.ceil((h-1.42)/(ornate?.486:.565)),r=(h-1.42)/n*.522;
    for(const s of both){
      const f=m.at(0,0,s*d,s===1?0:PI);
      const side=m.at(s*w,0,0,s*PI/2);
      for(const [p,half] of [[f,w],[side,d]]){
        for(let j=0;j<n;j++){
          const y=1.44+(j+.5)*2*r*.96,cap=half+(j%2?.593:.379);
          const c=tint(j%3?cedar:oak,q(.854,1.14));
          p.rod([-cap,y,0],[cap,y,0],r,r,c,M.wood,6,true);
          p.rod([-cap+.033,y,0],[-cap-.017,y,0],r*.95,r*.836,maple,M.wood,6,true);
        }
        p.box(0,1.373,0,2*half+.378,.421,.442,bark,M.wood);
        p.box(0,h-.204,0,2*half+.591,.484,.572,oak,M.wood);
      }
      const top=f.at(0,h,0);
      top.tri([-w,0,0],[w,0,0],[0,rise,0],ornate?dark:cedar,M.wood);
      const panes=ornate?12:6;
      for(let j=0;j<panes;j++){
        const x=(j/ panes-.5)*w*1.748,u=x+1.748*w/panes;
        const roof=t=>rise*(.933-abs(t)/w);
        top.quad([x,0,.039],[u,0,.039],[u,roof(u),.039],[x,roof(x),.039],
          ornate?(j%2?0x692f20:0x49312c):0x793824,51);
        top.box(x,roof(x)/2,.151,.157,roof(x),.196,oak,M.wood);
        if(j===panes-1)top.box(u,roof(u)/2,.151,.157,roof(u),.196,oak,M.wood);
      }
      for(const t of [.281,.61])top.box(0,t*rise,.268,1.852*w*(1-t),.207,.291,oak,M.wood);
      for(const x of both){
        beam(top,x*w*.782,0,0,rise*.768,.463,.272,.261,cedar);
        beam(top,x*w*.61,-.311,x*w*.974,rise*.141,.456,.275,.267,maple);
      }
      if(ornate){
        if(s>0)sunburst(top.at(0,rise*.397,.733),2.167);
        for(const y of [2.068,6.428])for(const x of both){
          cabinWindow(side.at(x*d*.597,y,.244),3.955,2.966,3);
          cabinWindow(f.at(x*w*.671,y,.244),3.654,2.866,3);
        }
        cabinWindow(f.at(0,6.428,.244),4.664,2.866,4);
        f.box(0,2.223,.366,3.717,4.573,.491,dark,M.wood);
        for(const x of both){
          f.box(x*.727,2.117,.648,1.388,4.23,.281,cedar,M.wood);
          cabinWindow(f.at(x*.735,2.344,.803),.97,1.526,2);
          f.box(x*.251,1.987,.834,.108,.621,.147,gold,M.metal);
          f.box(x*1.868,2.242,.544,.312,4.527,.557,oak,M.wood);
        }
        const deck=f.at(0,5.632,0);
        deck.box(0,-.293,.983,2*w+.841,.546,2.586,bark,M.wood);
        rail(deck.at(0,0,2.139),2*w+.41,true);
        for(const x of both){
          rail(deck.at(x*(w+.227),0,1.064,PI/2),2.097,true);
          for(const j of [2.362,w-.088]){
            f.rod([x*j,0,1.841],[x*j,h+.176,1.841],.271,.226,cedar,M.wood,8);
            for(const y of [.35,4.78,5.92,h-.281])f.rod([x*j,y,1.841],[x*j,y+.234,1.841],
              .303,.317,gold,M.metal,8);
            beam(f,x*j,4.037,x*(j-1.28),5.226,1.838,.248,.292,oak);
          }
        }
      }else{
        cabinWindow(f.at(0,2.113,.254),w*1.347,2.711,3);
        cabinWindow(side.at(0,2.113,.258),d*1.339,2.711,3);
      }
    }
    snowRoof(m.at(0,h,0),q,w+1.139,rise+1.086,d+(ornate?2.425:1.021),ornate);
  }

  function lantern(m,world,phase){
    const f=world.move(m,t=>[0,0,0,0,.032*cos(t*1.29+phase),.118*sin(t*1.872+phase)]);
    for(const s of both)f.rod([0,0,0],[s*.251,-.546,0],.024,.029,dark,M.metal,5);
    f.turn([[-1.64,.211,bark],[-1.549,.374,dark],[-1.443,.374,bronze]],6,M.metal,false);
    f.turn([[-1.441,.336,amber],[-.726,.42,pearl]],6,M.light,false);
    f.turn([[-.729,.491,dark],[-.572,.322,bronze],[-.497,.194,gold]],6,M.metal,false);
    for(let j=0;j<6;j++){
      const a=j*TAU/6;
      f.rod([.339*cos(a),-1.459,.339*sin(a)],[.432*cos(a),-.673,.432*sin(a)],
        .031,.034,bronze,M.metal,4);
    }
  }

  function belfry(m,q,world){
    m.box(0,0,0,4.154,5.714,4.96,bark,M.wood);
    m.box(0,2.811,0,4.739,.581,5.411,oak,M.wood);
    for(const s of both){
      for(const t of both){
        m.box(s*1.802,5.147,t*2.166,.401,4.463,.451,cedar,M.wood);
        beam(m,s*1.779,5.91,s*.627,7.153,t*2.164,.286,.263,oak);
      }
      m.box(0,7.166,s*2.114,4.708,.43,.423,maple,M.wood);
    }
    snowRoof(m.at(0,7.326,0),q,2.929,2.957,3.084);
    m.rod([0,6.597,-2.387],[0,6.597,2.387],.159,.163,iron,M.metal,8,true);
    const move=t=>.494*sin(2.42*t)*(.713+.273*cos(.763*t));
    const bell=world.move(m.at(0,6.597,0),t=>[0,0,0,0,0,move(t)]);
    bell.box(0,0,0,1.451,.491,.669,cedar,M.wood);
    bell.turn([[-2.272,1.087,bronze],[-2.144,1.122,amber],[-1.934,.972,gold],
      [-1.671,.822,bronze],[-.783,.579,gold],[-.484,.526,amber],[-.289,.269,bronze],
      [-.187,.266,gold]],16,M.metal);
    const clapper=world.move(m.at(0,6.597,0),t=>[0,0,0,0,0,.66*move(t-.22)]);
    clapper.rod([0,-.421,0],[0,-2.449,0],.096,.123,iron,M.metal,6);
    oval(clapper,0,-2.479,0,.277,.316,.291,bronze,M.metal);
  }

  function logStack(m){
    for(let j=0;j<4;j++)for(let i=0;i<7-j;i++){
      const x=.401*(i-3+j*.5);
      const c=(i+j)%3?oak:maple;
      m.rod([x,.212+j*.326,-.61],[x,.212+j*.326,.597+.043*sin(i*3.4+j)],.204,.21,c,M.wood,6,true);
    }
  }

  // Sewn birch-bark hull, ribs and two thwarts. The canoe is moored below
  // the stepped landing and moves as a single short waterplane.
  function canoe(m,world){
    const b=world.move(m,t=>[.071*sin(.391*t),0,.072*cos(.552*t),.057*sin(.471*t)],
      {length:5.55,beam:1.241,draft:.214});
    const p=(u,w,h)=>[.664*w*(1-u*u*.98),h+.524*u**4,2.808*u];
    for(let j=0;j<14;j++){
      const u=j/7-1,v=(j+1)/7-1;
      for(const s of both){
        const r=[[0,-.334,dark],[.78,-.131,cedar],[1,.312,oak],[1,.483,red],[.89,.477,pearl],[.7,.02,bark],[0,-.124,bark]];
        for(let i=1;i<r.length;i++){
          const [a,y]=r[i-1],[c,h,color]=r[i];
          b.quad(p(u,a*s,y),p(v,a*s,y),p(v,c*s,h),p(u,c*s,h),color,M.wood);
        }
        if(j%2===1)b.rod(p(u,0,-.094),p(u,s*.891,.447),.033,.043,maple,M.wood,4);
      }
    }
    for(const s of both)b.box(0,.334,s*1.018,1.059,.063,.323,maple,M.wood);
    b.rod([-.33,.641,-1.908],[.362,.397,.746],.038,.052,cedar,M.wood,6);
    b.rod([.362,.393,.746],[.561,.308,1.519],.11,.151,maple,M.wood,6,true);
  }

  function jetty(m,w,d,h){
    const n=Math.ceil(d/.33);
    for(let i=0;i<n;i++)m.box(0,h-.13,d*(i+.5)/n,w,.251,d/n-.017,i%2?oak:cedar,M.wood);
    for(const s of both){
      m.box(s*w*.412,h-.399,d/2,.286,.377,d,bark,M.wood);
      for(const j of [.086,.511,.94]){
        const f=m.at(s*w*.476,0,j*d);
        f.turn([[-3,.181,dark],[h+.316,.164,bark],[h+.433,.193,maple]],7,M.wood);
        f.turn([[h+.081,.203,bronze],[h+.203,.203,gold]],7,M.metal);
      }
    }
  }

  function lodge(m,q,world){
    const g=headland(m,q,world,21.173,19.877,2.469);
    const hall=g.at(0,0,-2.61);
    for(const s of both){
      logHouse(hall.at(s*10.489,0,-.51),q,3.647,6.128,4.88,4.15);
      for(const [x,z,h,w] of [[15.461,.37,11.876,2.411],[12.68,-8.024,14.578,2.116],
        [7.977,-12.886,16.757,2.788],[14.78,4.929,8.874,2.137]]){
        spur(g.at(x*s,-1.44,z),q,w*1.051,2.176,w*.81,false,.337*s,6);
        fir(g.at(x*s,0,z),q,h+(s<0?.444:1.071),w,x>14);
      }
    }
    logHouse(hall,q,8.169,10.38,7.106,9.787,true);
    belfry(hall.at(0,19.172,-.837),q,world);
    for(const s of both){
      const chimney=hall.at(5.444*s,0,-3.172);
      chimney.box(0,15.292,0,1.717,7.591,2.323,0x8c7764,rubble);
      for(const y of [17.67,18.806])chimney.box(0,y,0,1.989,.412,2.604,cedar,ashlar);
      chimney.box(0,19.19,0,2.111,.222,2.724,snow,M.snow);
      lantern(hall.at(s*1.574,5.357,8.751),world,s*1.41);
      const f=g.at(7.788*s,0,9.911,-s*(s>0?.411:.239));
      const size=s>0?1.884:2.626;
      const base=size*1.703;
      f.turn([[-2.523,base,slate],[.396,base,granite],[.78,.942*base,bark],
        [1.029,.964*base,oak],[1.176,.932*base,maple]],13,M.wood,false);
      carving(f.at(0,1.162,0),size,s>0);
    }
    logStack(g.at(-12.437,0,3.711,.493));
    adult(g.at(1.46,0,8.616,.783),1.811,red);
    adult(g.at(2.181,0,8.219,-1.238),1.68,blue);
    jetty(m.at(0,0,11.811),3.682,7.18,2.474);
    canoe(m.at(5.843,0,18.86,PI/2),world);
  }

  // Cross-sections run from deep in the hollow, around the mouth and over
  // the brow. Two offset ridges shelter the hanging ice beneath the lip.
  function grotto(m,q,w,h,d){
    const n=19;
    const points=Array.from({length:n},(_,i)=>{
      const a=i*PI/(n-1);
      return [cos(a)*(.919+.13*sin(3*a)),sin(a)**.713,q(-.117,.108),q(.69,1.14)];
    });
    const layers=[[.42,.51,-1,0x151d27],[.71,.69,-.61,0x243241],[.75,.78,.128,0x343d49],
      [.658,.694,.473,0x4e5057],[.772,.814,.597,0x625e68],[.834,.877,.53,granite],
      [.87,.928,.618,slate],[.99,1.046,.316,0x90898b],[1.024,1.117,.273,shade],
      [1.046,1.141,-.051,hoar],[1,1.064,-.805,snow],[.963,.819,-1.183,slate]];
    const rings=layers.map(([rx,ry,z,c],j)=>points.map(([x,y,u,b])=>
      [w*(rx*x+.12*y+u*.36),h*ry*y*(1+u)-.64,d*(z+.61*u+.031*sin(x*11+j)),tint(c,b)]));
    for(let i=1;i<n;i++){
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j];
        m.quad(a[i-1],b[i-1],b[i],a[i],null,j>=9&&j<11?M.snow:M.rock);
      }
      m.tri(rings[0][i-1],rings[0][i],[0,.54,-d*1.2],0x17202b,M.rock);
      m.tri(rings.at(-1)[i],rings.at(-1)[i-1],[0,.44,-d*1.328],granite,M.rock);
      if(i<3||i>n-3)continue;
      const [x,y,z]=rings[3][i];
      spike(m,x,y+.154,z,.246,q(.484,2.38));
      spike(m,x+.249,y+.39,z-.091,.161,q(.316,1.486));
    }
  }

  function lookout(m,q,world){
    for(const s of both){
      const f=m.at(0,0,s*2.081);
      for(const t of both){
        f.rod([t*2.443,-.26,0],[t*1.876,6.874,0],.263,.188,cedar,M.wood,7);
        beam(f,t*2.311,.821,-t*1.768,6.413,.141*t,.181,.196,oak);
        m.rod([s*2.339,1.081,t*2.081],[s*1.901,6.293,-t*2.081],.079,.117,bark,M.wood,6);
        f.rod([t*1.88,6.824,0],[t*1.879,10.384,0],.173,.173,cedar,M.wood,6);
      }
    }
    m.box(0,6.793,0,6.136,.433,6.078,oak,M.wood);
    for(const a of [0,PI,PI/2,-PI/2])rail(m.at(0,7.009,0,a).at(0,0,2.947),5.917);
    m.ladder(-2.528,3.073,0,6.916,cedar);
    snowRoof(m.at(0,10.319,0),q,3.258,2.436,3.361);
    adult(m.at(.597,7.009,2.311,.671),1.81,red);
    lantern(m.at(-.711,10.847,2.391),world,2.17);
  }

  function bearShore(m,q,i,world){
    const h=[1.761,2.23,1.124,1.738,2.194][i];
    const g=headland(m,q,world,14.986,[12.781,13.443,10.337,11.876,12.722][i],h);
    const trees=list=>{
      for(const [x,z,height,w] of list) {
        spur(g.at(x,-1.03,z),q,w*1.12,1.524,w*.934,false,-.191,5);
        fir(g.at(x,0,z),q,height,w);
      }
    };
    if(i===0){
      grotto(g.at(-1.156,0,-1.09,-.236),q,8.018,9.245,5.463);
      trees([[-9.486,-1.387,11,2.38],[-8.336,4.658,8.64,1.797],[8.18,-4.927,15.48,2.96],
        [7.483,2.511,12.431,2.23],[10.49,4.443,6.623,1.549]]);
      logStack(g.at(-5.257,.02,3.413,.371));
    }else if(i===1){
      lookout(g.at(1.812,0,.427,.328),q,world);
      trees([[-8.243,-2.588,13.34,2.783],[-5.273,2.178,10.78,1.992],
        [-2.841,-6.217,15.41,2.746],[7.36,-4.513,11.672,2.086],[9.727,2.672,6.914,1.646]]);
    }else if(i===2){
      for(const s of both)
        grotto(g.at(s*5.012,0,-1.187,-s*.296),q,5.477,s<0?6.616:10.016,4.216);
      trees([[-10.324,-1.161,12.012,2.241],[-1.631,-4.061,15.398,2.939],
        [9.671,3.341,9.916,2.221],[.779,2.374,6.616,1.413]]);
    }else if(i===3){
      const shed=g.at(-2.041,0,-2.634,.213);
      shed.box(0,2.382,-2.047,6.449,4.84,2.792,cedar,M.wood);
      cabinWindow(shed.at(0,1.412,-.621),4.617,2.413,4);
      for(const s of both){
        shed.box(2.918*s,2.388,2.664,.294,4.842,.291,oak,M.wood);
        beam(shed,2.918*s,3.218,1.721*s,4.861,2.661,.246,.253,bark);
        shed.box(3.128*s,2.391,-.124,.297,4.844,6.261,bark,M.wood);
      }
      shed.box(0,4.848,0,6.879,.469,6.972,cedar,M.wood);
      snowRoof(shed.at(0,4.986,0),q,3.811,3.449,3.719);
      lantern(shed.at(0,4.753,1.698),world,2.94);
      logStack(g.at(-5.841,0,2.47,.226));
      trees([[-9.671,-1.641,11.941,2.279],[5.331,-4.372,13.461,2.651],[7.641,1.9,9.716,2.362]]);
      jetty(m.at(.711,0,5.834),2.87,7.75,h);
      canoe(m.at(4.012,0,10.819,-.148),world);
    }else{
      grotto(g.at(-3.872,0,-3.859,.233),q,6.419,8.281,4.013);
      spur(g.at(4.721,0,-1.311),q,5.71,9.114,4.616,false,-1.333);
      cascade(g.at(3.564,0,.362,.084),q,4.182,7.424,4);
      trees([[-9.666,2.146,9.826,2.095],[1.471,-6.759,15.627,3.033],
        [9.246,-2.165,13.291,2.277],[8.043,3.311,7.418,1.632]]);
      const salmon=world.move(m.at(-.727,0,11.973),t=>{
        const a=(t%4.7+4.7)%4.7,b=Math.min(.99,a-.923);
        return [1.241-b*2.139,1.769-4.9*b*b,-.414*b,.111,0,Math.atan2(9.8*b,2.139)];
      });
      fish(salmon,.422);
    }
  }

  atlas.add("bear",{
    main:lodge,shore:bearShore,emblem:trackMark,barrier:bearBuoy,
    view:{distance:63,x:3.188}
  });
})();
