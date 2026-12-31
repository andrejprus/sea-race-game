(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, stream, mix, forms: { orb } } = k;
  const { atlas, both, ashlar, rubble, stucco, tile, face, ledge, arch, windowBay,
    adult, elm, crown, sprays, flag } = k.shore;
  const { cos, sin, PI } = Math;
  const chalk = 0xfff9e9, cream = 0xffe6bc, limestone = 0xe7d0ac, clay = 0xb3502c;
  const ink = 0x142737, lapis = 0x1048b9, navy = 0x112f79, blue = 0x1e8ed8;
  const olive = 0x577537, pine = 0x1f522e, timber = 0x875332, gold = 0xffbe38;
  const iron = 0x283a4b, zinc = 0x9eaeb7, oxide = 0x98432e, coral = 0xe94839;
  const brine = 0xd95372, blush = 0xffa49f, nacre = 0xffe7de, plum = 0x7f3853;

  // The two coasts share a low eroded shelf. Its wave-cut notch follows
  // the bedding, while the top has a level lip for the dry works above it.
  function bank(m, q, world, r, d, h, salt = false) {
    const n = r > 16 ? 46 : 24, phase = q(0, TAU);
    const foot = salt ? 0x744452 : 0x655e57;
    const scarp = salt ? 0xc37971 : 0xc8a779;
    const rim = salt ? 0xfcbfad : limestone;
    const floor = salt ? 0xffd5c6 : 0xffe3b8;
    const outline = Array.from({ length:n }, (_, i) => {
      const a = TAU*(i+q(-.16,.16))/n;
      const shape = 1+.04*sin(3*a+phase)+.021*cos(7*a)+q(-.038,.017);
      const notch = .5+.5*sin(a*3+phase+.7*cos(a*7));
      return [cos(a)*r*shape,sin(a)*d*shape,q(.8,1.08),
        q(-.055,.052)+.077*sin(5*a+phase),notch];
    });
    const row = (y, f, c, dip = 1) => outline.map(([x,z,l,b,n]) => {
      const w = f + q(-.012,.011)-dip*.082*n;
      return [w*x,y+b*dip*h,w*z,tint(c,l)];
    });
    const water = row(.07,1,foot), edge = row(h,.881,floor,0);
    m.skin([row(-4,.944,foot),row(-.37,.996,foot),water,
      row(h*.28,.959,scarp),row(.398*h,.945,foot),row(.49*h,.973,scarp),
      row(.794*h,.947,rim,.764),row(.88*h,.932,scarp,.43),edge],salt?M.sand:rubble,false);
    m.cap(edge,[0,h,0,floor],salt?M.sand:M.snow);
    world.shoreline(m,water,r,1);
    for(let i=0;i<n;i+=r>16?2:3){
      const [x,,z] = water[i], w = q(.48,1.35), y = q(.13,.74)*h;
      const p = m.at(x*.952,0,z*.952,i*.37);
      p.turn([[-2.1,w*.97,foot],[y*.27,w,scarp],[y,w*.62,rim,.15,.13,.8]],
        salt?4:6,salt?M.sand:M.rock,false);
    }
    // Runnels gather around the toe. Reserve the clear side of each
    // cove for a scalloped skirt of shell limestone or evaporite crust.
    for(let i=0;i<n;i+=salt&&r>16?1:2){
      const [x,,z]=water[i], bend=outline[i][4];
      if(bend>.67)continue;
      const clearance=(r>16?21.95:15.95)-.952*Math.hypot(x,z);
      const W=Math.min(clearance*.552,q(.471,1.346)), H=h*q(.12,.52);
      const p=m.at(x*.952,0,z*.952,Math.atan2(x,z));
      p.turn([[-2.21,W*1.63,foot,0,0,.718],[.036,W*1.758,scarp,0,0,.697],
        [H*.72,W*1.414,rim,0,-.116,.665],[H,W*1.187,floor,0,-.203,.603]],
        5,salt?M.sand:M.snow,false);
      if(salt){
        const w=q(.123,.405);
        p.at(W*.4,H-.13,.15,i).turn([[-.168,w,brine],[w,w,blush],[w+.076,w*.812,nacre]],
          4,M.paint,false);
      }
    }
    return m.at(0,h,0);
  }

  // Alternating offsets leave seams in the porous calcite. Rim and water
  // use the same irregular plan so the pools meet the lip at every turn.
  function shelf(m,q,r,d,h,pool=false,n=22){
    const phase=q(0,TAU);
    const pts=Array.from({length:n},(_,i)=>{
      const a=TAU*i/n, w=1+.051*sin(a*3+phase)+.033*sin(a*6)+q(-.038,.033);
      return [r*cos(a)*w,d*sin(a)*w,q(.89,1.071),q(-.051,.051)];
    });
    const row=(y,w,c,tilt=1)=>pts.map(([x,z,f,b])=>
      [x*w,y+h*b*tilt,z*w,tint(c,f)]);
    const lip=row(h,.943,chalk,.018);
    const shoulder=row(.55*h,1,limestone);
    m.skin([row(-.54,.913,0x927966),row(.29*h,.958,0xc3a57a),
      row(.49*h,.945,0xa08365),shoulder],M.sand,false);
    m.skin([shoulder,row(.66*h,.946,0xe2c699),row(h*.78,.966,0xbfa382),
      row(h*.84,1.01,cream),row(h*.957,1.005,0xf2e5cf,.31),lip],M.snow,false);
    if(!pool){
      m.cap(lip,[0,h,0,limestone],M.sand);
      return m.at(0,h,0);
    }
    const edge=row(h-.082,.885,0xc3fbef,0), deep=row(h-.081,.633,0x37dace,0);
    m.skin([lip,edge],M.snow);
    m.skin([edge,deep],M.paint);
    m.cap(deep,[0,h-.081,0,0x00889e],M.paint);
    // Flow rolls over the rim, then follows a ballistic arc to the
    // receiving pool. The wet front is striated by the porous deposits.
    return (drop,u=1,run=.48+.169*drop)=>{
      const center=Math.round(n*.25);
      const lipAt=(a)=>{
        const t=a-Math.floor(a),a0=lip[Math.floor(a)],a1=lip[Math.ceil(a)];
        const x=(1-t)*a0[0]+t*a1[0],z=(1-t)*a0[2]+t*a1[2];
        return [x,z];
      };
      const count=n>20?7:n<16?4:5;
      const currents=stream(Math.floor(h*997+r*173));
      for(let i=0;i<count;i++){
        const pos=center+(i/(count-1)-.5+currents(-.064,.064))*u*1.284, [x,z]=lipAt(pos);
        const span=u*q(.039,.163), speed=run*q(.779,1.173);
        const col=i%3?0x24b8c2:0xb5f7f3, drift=currents(-.237,.183);
        const at=(s,t)=>{
          const [a,b]=lipAt(pos+s*span*(1-.37*t+.12*sin(14*t+i)));
          return [a+(.052*x+drift)*t,h+.039-drop*t*t,b+speed*t+(s?0:.083),t>.9?0xd4faf7:col];
        };
        for(let j=0;j<4;j++)for(const s of [-1,0]){
          const a=j/4,b=(j+1)/4;
          m.quad(at(s,a),at(s+1,a),at(s+1,b),at(s,b),null,
            (i+s)%3?M.falls:M.paint);
        }
        const [a,y,b]=at(0,1);
        if(drop<h&&i%3===0)m.at(a,y+.074,b).turn([[-.081,.411,0x5bcbd6],
          [.074,.349,0xdbfaf9],[.186,.158,chalk]],5,M.falls);
        if(i%2===0){
          m.rod([1.051*x,h*.74,1.051*z],[1.028*x,h-.071,1.028*z],.063,.181,0xe8eddf,M.snow,5);
        }
      }
    };
  }

  function cypress(m,q,h) {
    const r=h*q(.088,.138);
    m.rod([0,-.38,0],[.07,h*.61,0],h*.024,h*.01,timber,M.wood,6);
    const profile=[[.123,.24],[.24,.81],[.392,1],[.64,.88],[.82,.57],[1,.041]];
    const rings=profile.map(([t,f])=>Array.from({length:8},(_,j)=>{
      const a=j*TAU/8, w=r*f*q(.74,1.16);
      return [w*cos(a)+.21*r*t,h*(t+q(-.026,.018)),w*sin(a),
        tint(mix(0x15382c,0x4c7736,t),q(.68,1.29))];
    }));
    m.skin(rings,50);
    m.cap(rings.at(-1),[.21*r,h*1.019,0,olive],50);
    sprays(m,0,h*.5,0,r,.413*h,pine,17);
  }

  function vine(m,q,w,h,color) {
    // Cascades of flowering bougainvillea over the courtyard parapets.
    for(let i=0;i<7;i++){
      const x=(i/6-.5)*w, y=h*(.34+.63*sin((i+1)*PI/8))*q(.66,1);
      const r=q(.22,.37);
      m.rod([x,-y,.21],[x*.86,.16,.07],.029,.056,olive,M.wood,4);
      crown(m,q,x,-y*.38,.18,r,y*.61,i%3?color:olive,5);
      sprays(m,x,-y*.38,.21,r,y*.6,color,6);
    }
  }

  function steps(m,n,w,h,d) {
    for(let i=0;i<n;i++){
      const rise=h*(n-i)/n;
      m.box(0,rise*.5-.076,(i+.5)*d/n,w,rise+.152,d/n,limestone,ashlar);
      m.box(0,rise-.045,(i+.56)*d/n,w+.103,.093,d/n+.035,chalk,stucco);
    }
  }

  function pergola(m,w,d,striped) {
    for(const s of both){
      for(const x of both)m.box(x*(w/2-.16),1.25,s*(d/2-.16),.14,2.52,.14,timber,M.wood);
      m.box(0,2.47,s*(d/2-.16),w+.18,.18,.16,timber,M.wood);
    }
    for(let j=0;j<11;j++){
      const x=w*(j/10-.5);
      m.box(x,2.584,0,.112,.129,d+.43,0xac7747,M.wood);
      if(!striped||j===10)continue;
      const c=j%2?chalk:lapis;
      for(let k=0;k<4;k++){
        const f=(t,u)=>[x+t*w/10,2.67-.28*sin(u*PI),d*(u-.5)];
        m.quad(f(0,k/4),f(0,(k+1)/4),f(1,(k+1)/4),f(1,k/4),c,M.fabric);
      }
      face(m,x+w/20,2.5,d/2+.03,w/10,.34,c,M.fabric);
    }
    m.rod([0,0,0],[0,.78,0],.17,.094,navy,M.paint,6);
    m.turn([[.75,.71,navy],[.86,.728,chalk]],10,M.paint);
    for(const s of both){
      m.box(s*1.135,.24,0,.48,.48,.51,blue,M.wood);
      m.box(s*1.36,.71,0,.082,.51,.51,lapis,M.wood);
    }
  }

  // Low vaulted roofs meet an eave on the front and back facades.
  function vault(m,w,d,h,c,n=12){
    const at=(i,s)=>[w/2*cos(i*PI/n),h*sin(i*PI/n),s*d/2];
    for(let i=0;i<n;i++){
      m.quad(at(i,1),at(i,-1),at(i+1,-1),at(i+1,1),c,stucco);
      for(const s of both)m.tri([0,0,s*d/2],at(i+(s<0?1:0),s),at(i+(s>0?1:0),s),c,stucco);
    }
  }

  function house(m,q,w,d,h,kind=0) {
    const wall=[chalk,0xffefd7,0xf8f2f0,0xffebce][kind%4], trim=kind%3===1?0x147d9a:lapis;
    const vaultTop=kind%3===0;
    m.box(0,h/2-.17,0,w,h+.34,d,wall,stucco);
    m.box(0,.176,0,w+.12,.352,d+.132,0xe4cfae,ashlar);
    m.box(0,h-.178,0,w+.19,.28,d+.24,tint(wall,.89),stucco);
    m.box(0,h+.075,0,w+.34,.186,d+.38,chalk,stucco);
    if(vaultTop)vault(m.at(0,h+.148,0),w+.08,d+.18,w*.224,wall);
    else {
      for(const s of both){
        m.box(0,h+.34,s*(d/2-.06),w,.45,.21,wall,stucco);
        m.box(s*(w/2-.09),h+.34,0,.19,.45,d,wall,stucco);
      }
      m.box(-w*.283,h+.762,-d*.24,.73,1.28,.63,wall,stucco);
      m.box(-w*.283,h+1.398,-d*.24,.92,.18,.77,trim,M.paint);
    }
    const front=m.at(0,0,d*.5+.086);
    arch(front,-w*.235,.133,0,1.35,2.58,0xfffdf3,navy,.144,.158,8);
    for(let j=-2;j<=2;j++)face(front,-w*.235+j*.23,1.085,.028,.208,1.881,trim,M.wood);
    face(front,-w*.235,2.063,.033,1.17,.088,chalk);
    orb(front,-w*.235+.384,1.19,.095,.074,.074,gold,M.metal,.7,5);
    ledge(front,-w*.235,.069,0,1.94,.152,.54,chalk,ashlar);
    for(const [a,span,dz] of [[0,w,d],[PI/2,d,w],[-PI/2,d,w],[PI,w,d]]){
      const p=m.at(0,0,0,a);
      const bays=a&&span>5?[-.236,.236]:[a?0:.218];
      for(const b of bays){
        const x=b*span,z=dz*.5+.027;
        windowBay(p,x,1.907,z,1.02,1.398,trim,ink,true);
        for(const s of both){
          const u=x+s*.792;
          ledge(p,u,1.91,z,.431,1.49,.084,trim,M.wood);
          for(let l=-2;l<=2;l++)face(p,u,1.91+.237*l,z+.096,.34,.058,navy);
        }
      }
    }
    if(!vaultTop&&kind%2)pergola(m.at(0,h+.17,0),w*.74,d*.72,kind===1);
    if(kind===1||kind===3||kind===6)vine(m.at(w*.234,h+.15,d*.5+.26),q,w*.481,1.21,0xc71b70);
  }

  // Bronze bells pivot at the yoke. The clapper has its own phase and
  // short throw, so its body stays within the flared mouth.
  function belfry(m,world) {
    m.box(0,2.58,0,3.88,5.4,3.79,chalk,stucco);
    for(let j=0;j<4;j++){
      const a=m.at(0,0,0,j*PI/2);
      arch(a,0,1.18,1.951,1.27,2.69,cream,navy,.142,.16,8);
      face(a,0,2.149,1.979,.118,1.992,chalk);
    }
    m.box(0,5.28,0,4.21,.38,4.21,limestone,ashlar);
    m.box(0,5.51,0,4.39,.18,4.37,chalk,stucco);
    for(const s of both)for(const t of both){
      const p=m.at(s*1.491,5.58,t*1.491);
      p.box(0,1.752,0,.645,3.56,.645,chalk,stucco);
      p.box(0,3.375,0,.816,.245,.816,cream,stucco);
    }
    m.box(0,9.164,0,4.031,.43,4.061,chalk,stucco);
    m.box(0,9.408,0,4.217,.129,4.212,lapis,M.paint);
    vault(m.at(0,9.462,0),3.93,3.956,1.838,chalk);
    m.rod([0,8.73,-1.69],[0,8.73,1.69],.143,.143,timber,M.wood,8);
    for(const s of both){
      m.box(0,8.886,s*1.516,.394,.682,.209,iron,M.metal);
      m.box(0,8.943,s*1.516,2.964,.193,.279,timber,M.wood);
    }
    const hub=m.at(0,8.73,0);
    const bell=world.move(hub,t=>[0,0,0,0,0,.405*sin(2.42*t)]);
    bell.box(0,0,0,1.67,.275,.51,timber,M.wood);
    bell.turn([[-1.88,.831,0x724324],[-1.754,.867,gold],[-1.576,.706,0xb76e32],
      [-1.46,.651,0x915328],[-.655,.46,0xca9342],[-.362,.397,gold],[-.105,.171,0xa76534]],16,M.metal);
    const bob=world.move(hub,t=>[0,0,0,0,0,.465*sin(2.42*t-.318)]);
    bob.rod([0,-.58,0],[0,-2.015,0],.056,.082,iron,M.metal);
    orb(bob,0,-2.02,0,.21,.23,0x935421,M.metal);
    m.box(0,11.86,0,.206,1.68,.22,gold,M.metal);
    m.box(0,12.089,0,1.125,.18,.22,gold,M.metal);
  }

  function sanctuary(m){
    m.box(0,2.6,0,10.55,5.59,9.48,chalk,stucco);
    m.box(0,5.314,0,10.98,.379,9.986,cream,ashlar);
    m.box(0,5.581,0,11.177,.235,10.149,chalk,stucco);
    for(let j=0;j<4;j++){
      const side=m.at(0,0,0,PI*j/2), z=j%2?5.315:4.778;
      for(let i=-1;i<=1;i++){
        const x=i*2.914;
        arch(side,x,.224,z,2.182,4.34,0xf2dfbf,i||j?navy:0x57311d,.293,.277,11);
        if(!i&&!j){
          for(let t=-3;t<=3;t++)face(side,t*.251,1.817,z+.038,.227,3.12,timber,M.wood);
          for(const y of [1.124,2.58])face(side,0,y,z+.055,1.762,.112,0xb57d39,M.metal);
        }else{
          face(side,x,2.104,z+.041,.239,3.755,cream);
          face(side,x,1.723,z+.052,1.981,.112,cream);
        }
      }
    }
    m.turn([[5.68,4.919,limestone],[5.977,4.915,chalk],[6.084,4.622,chalk],
      [9.47,4.625,chalk],[9.551,4.862,cream],[9.792,4.895,chalk]],12,stucco,false,true,PI/12);
    for(let i=0;i<12;i++){
      const a=m.at(0,0,0,TAU*i/12);
      arch(a,0,6.51,4.482,.961,2.19,cream,ink,.174,.18,8);
      face(a,0,7.452,4.506,.089,1.832,blue);
      face(a,0,7.784,4.516,.972,.103,blue);
      ledge(a,1.065,7.7,4.437,.18,3.46,.085,chalk,stucco);
    }
    // Smooth cobalt skin and raised standing seams follow one meridian.
    const curve=t=>[9.965+4.87*sin(t),4.972*cos(t)];
    const rings=Array.from({length:13},(_,i)=>{
      const [y,r]=curve(i*1.508/12);
      return [y,r,mix(0x092e92,0x1678ef,i/12)];
    });
    m.turn([[9.735,4.94,navy],...rings],40,M.paint);
    for(let j=0;j<16;j++){
      const a=m.at(0,0,0,TAU*j/16);
      const pt=i=>{
        const [y,r]=rings[i];
        return [0,y+.021,r+.019];
      };
      for(let i=0;i<12;i++)a.rod(pt(i),pt(i+1),.045,.045,0x367ece,M.paint,4);
    }
    m.turn([[14.733,.47,navy],[15.016,.512,gold],[15.18,.24,gold]],12,M.metal);
    orb(m,0,15.443,0,.354,.354,gold,M.metal);
    m.box(0,16.496,0,.249,2.058,.229,chalk,M.paint);
    m.box(0,16.907,0,1.436,.227,.232,chalk,M.paint);
  }

  function village(m,q,world){
    bank(m,q,world,19.92,18.86,2.96);
    shelf(m.at(0,2.74,-2.864),q,16.72,14.427,5.216,false,34);
    shelf(m.at(-.71,7.78,-4.26),q,12.89,8.739,6.817,false,33);
    // The stone retaining walls form the rear side of two terraces.
    // The blind back wall of each store is cut into the higher ledge.
    for(const s of both){
      const rear=m.at(s*3.223,2.933,-12.482,PI-s*.211);
      rear.box(0,2.498,0,6.431,5.049,7.395,limestone,ashlar);
      for(const x of [-1.479,1.479]){
        arch(rear,x,.47,3.722,2.287,3.747,cream,navy,.185,.238,8);
        for(let i=-2;i<=2;i++)face(rear,x+i*.38,1.757,3.768,.342,2.469,lapis,M.wood);
      }
      rear.box(0,4.981,.072,6.622,.296,7.625,chalk,stucco);
      house(rear.at(0,5.056,.963),q,5.753,4.68,3.934,s>0?6:1);
    }
    const hill=m.at(0,14.597,0);
    sanctuary(hill.at(1.47,0,-7.373,-.078));
    belfry(hill.at(-6.762,0,-5.381,.191),world);
    for(const [x,y,z,yaw,w,d,h,style] of [
      [-11.4,7.956,.143,-.31,5.15,5.23,4.39,3],
      [10.26,7.956,-.737,.376,5.69,5.12,3.858,0],
      [3.84,7.956,5.48,.124,7.17,5.11,4.186,1],
      [13.26,2.96,5.62,.421,5.31,4.54,4.37,2],
      [7.56,2.96,10.85,.181,6.24,5.04,3.983,3],
      [10.76,2.96,-8.29,1.921,5.32,4.67,4.122,1],
      [-12.662,2.96,-6.31,-1.732,5.15,4.483,4.38,0],
    ])house(m.at(x,y,z,yaw),q,w,d,h,style);
    // Narrow switchback from the quay to the church courtyard.
    steps(m.at(1.682,2.956,9.344,.062),23,2.55,5.02,6.741);
    steps(m.at(-1.144,7.953,3.149,.089),26,1.948,6.644,6.898);
    const pools=[[-6.557,4.415,11.35,4.127,3.52],[-5.963,8.594,8.94,5.16,3.583],
      [-7.482,12.18,6.159,5.07,3.117],[-4.781,15.449,3.663,5.216,3.267]];
    for(let i=0;i<pools.length;i++){
      const [x,z,h,r,d]=pools[i],base=i===3?-.79:2.256;
      shelf(m.at(x,base,z),q,r,d,h-base,true,27)(h-(pools[i+1]?.[2]??-.48)+.135,1.73);
    }
    for(const [x,y,z,h] of [[-9.17,14.53,-2.74,7.33],[8.778,14.49,-4.21,8.08],
      [9.819,14.38,-5.513,6.19],[8.427,7.89,4.82,6.93],[10.363,7.948,3.222,5.635],
      [-14.728,2.94,3.322,8.996],[-13.441,2.94,4.77,6.718],[-5.67,14.51,-9.736,6.28]]){
      cypress(m.at(x,y,z),q,h);
    }
    for(const [x,y,z] of [[11.75,2.96,9.889],[-12.28,2.96,8.816],[4.896,14.594,-.28]]){
      elm(m.at(x,y,z),q,4.745,1.998,olive);
    }
    vine(m.at(5.09,14.755,-1.91,.068),q,3.14,2.137,0xe01a68);
    // The string of coloured pennants runs between real mooring posts.
    const patio=hill.at(-.164,0,.49,.038);
    for(const x of [-4.16,4.16])patio.rod([x,-.146,0],[x,3.57,0],.083,.058,timber,M.wood,6,true);
    const point=t=>[8.32*t-4.16,3.42-.902*sin(PI*t),.186*sin(PI*t)];
    for(let i=0;i<11;i++){
      const a=i/11,b=(i+1)/11,[x,y,z]=point((i+.5)/11);
      patio.rod(point(a),point(b),.036,.031,iron,M.metal,4);
      patio.tri(point(b),point(a),[x,y-.78,z+.21],i%3===0?coral:i%3===1?blue:cream,M.flag);
    }
    adult(m.at(3.783,2.969,14.23,.54),1.724,clay,navy,1);
    adult(m.at(4.693,2.969,14.283,-.517),1.617,blue,cream,-1);
  }

  // A tapered shaft with individually carved flutes. The bevel around
  // each flute catches the side light independently of the recessed floor.
  function column(m,h,r,n=13){
    const base=1.48*r;
    m.box(0,.177*r,0,base*2,.354*r,base*2,limestone,ashlar);
    m.turn([[.35*r,1.374*r,chalk],[.49*r,1.391*r,cream],[.695*r,1.133*r,chalk],
      [.772*r,1.192*r,limestone],[.903*r,1.198*r,chalk]],n*2,stucco);
    const shaft=(y,w)=>Array.from({length:n*4},(_,i)=>{
      const a=i*TAU/(4*n), d=i%4;
      const f=d===2?.872:d===0?1:.984;
      return [cos(a)*w*r*f,y,sin(a)*w*r*f,d===2?0xb5a58e:chalk];
    });
    m.skin([shaft(.888*r,1),shaft(h*.351,.981),shaft(h-1.11*r,.848)],M.snow,false);
    m.turn([[h-1.141*r,.93*r,cream],[h-.975*r,.99*r,limestone],[h-.777*r,.944*r,chalk],
      [h-.534*r,1.239*r,chalk],[h-.361*r,1.299*r,cream]],n*2,M.rock);
    m.box(0,h-.19*r,0,2.739*r,.38*r,2.739*r,chalk,ashlar);
  }

  function colonnade(m){
    column(m,8.514,1.536,21);
    for(let i=0;i<4;i++){
      const side=m.at(0,0,0,i*PI/2);
      for(let j=-3;j<=3;j++)ledge(side,j*.559,8.032,2.076,.277,.314,.112,0xb78752,M.rock);
      face(side,0,.303,2.282,4.217,.129,lapis,M.paint);
      ledge(side,0,.391,2.262,2.414,.112,.118,navy,M.paint);
    }
    m.turn([[8.521,1.219,navy],[8.745,1.263,lapis],[8.866,1.019,gold]],16,M.metal);
  }

  function prize(m){
    m.turn([[0,1.861,navy],[.457,1.834,lapis],[.537,1.742,gold],[.721,1.426,gold],
      [1.029,.727,0xbf7526],[1.393,.672,gold],[1.78,1.149,gold],
      [2.236,1.791,0xffd26b],[3.57,2.418,gold],[4.687,2.732,gold],
      [4.862,2.867,0xffe6a3],[5.074,2.793,gold],[5.078,2.377,0xba7032],
      [4.396,2.197,0x90421a]],20,M.metal);
    for(const s of both){
      const at=t=>[s*(1.298+1.072*t+1.946*sin(t*PI)),2.988-.978*cos(t*PI),0];
      for(let i=0;i<8;i++)m.rod(at(i/8),at((i+1)/8),.19,.18,gold,M.metal,6);
      m.rod([1.019*s,4.527,.097],[3.28*s,7.89,0],.099,.054,timber,M.wood,5);
      for(let i=0;i<6;i++){
        const a=i%2===0?1:-1,y=5.11+i*.471,x=s*(1.019+(y-4.527)*.672);
        const root=[x,y,.033], tip=[x+s*a*1.182,y+(a===1?.212:.851),.14];
        const mid=[x+.62*a*s,y+.451,.468], edge=[x+.488*a*s,y+.257,-.148];
        const low=[x+.638*a*s,y+(a===1?-.112:.277),.099];
        const high=[x+.481*a*s,y+(a===1?.423:.663),.127];
        for(const end of [root,tip]){
          m.tri(mid,end,low,olive,M.leaf);
          m.tri(mid,high,end,0x92ac38,M.leaf);
          m.tri(edge,low,end,0x37591a,M.leaf);
          m.tri(edge,end,high,olive,M.leaf);
        }
        if(i%2===0)orb(m,x+.113*s,y+.202,.186,.244,.326,0x3e551e,M.paint,1,6);
      }
    }
    for(const s of both){
      const front=m.at(0,0,0,s===1?0:PI);
      front.rod([0,3.737,2.139],[0,3.737,2.691],.814,.784,navy,M.paint,12,true);
      k.forms.ray(front,0,3.737,2.719,.317,.655,chalk,M.paint);
    }
  }

  // Ribbed sailcloth turns as a rigid assembly with the capstan.
  function vanes(hub,world,r,c,phase,sails){
    const rotor=world.move(hub,t=>[0,0,0,0,0,phase+t*(sails?.392:.661)]);
    const n=sails?8:4;
    for(let j=0;j<n;j++){
      const a=TAU*j/n;
      const p=(u,v,z)=>[r*(u*cos(a)-v*sin(a)),r*(v*cos(a)+u*sin(a)),z];
      rotor.rod(p(.027,0,0),p(1,0,0),.107,.046,timber,M.wood,6,true);
      if(sails){
        rotor.rod(p(1,0,0),p(cos(TAU/n),sin(TAU/n),0),.025,.025,iron,M.metal,4);
        for(let i=0;i<5;i++){
          const v=i/5,w=(i+1)/5;
          const point=(u,t)=>p(.173+.777*t,.223*u*t,.042+u*(.17+.277*sin(t*PI)));
          rotor.quad(point(0,v),point(0,w),point(1,w),point(1,v),i===4?c:chalk,M.fabric);
        }
      }else{
        rotor.quad(p(.261,0,.037),p(.964,0,.041),p(.923,.211,.427),p(.298,.12,.213),c,M.paint);
        rotor.quad(p(.814,0,.065),p(.92,0,.065),p(.907,.188,.406),p(.809,.187,.396),cream,M.paint);
      }
    }
    rotor.rod([0,0,-.673],[0,0,.351],.232,.373,iron,M.metal,10,true);
    orb(rotor,0,0,.358,.322,.322,gold,M.metal,.7,7);
  }

  function springmill(m,q,world){
    house(m.at(-2.872,0,-2.16,-.113),q,6.12,5.854,5.774,0);
    const p=m.at(2.94,3.755,1.021);
    for(const z of both){
      p.box(0,-1.942,z*1.127,.748,4.789,.468,limestone,ashlar);
      p.box(0,.568,z*1.127,1.177,.236,.633,chalk);
    }
    p.rod([0,0,-1.584],[0,0,1.584],.217,.217,iron,M.metal,9,true);
    const wheel=world.move(p,t=>[0,0,0,0,0,-t*.568]);
    const pt=(i,r,z)=>[r*cos(i*TAU/18),r*sin(i*TAU/18),z];
    for(let i=0;i<18;i++){
      for(const z of both){
        wheel.rod(pt(i,2.939,z*.811),pt(i+1,2.939,z*.811),.153,.153,timber,M.wood,5);
        if(!(i%3))wheel.rod([0,0,z*.811],pt(i,2.939,z*.811),.138,.108,timber,M.wood,5);
      }
      wheel.quad(pt(i,2.737,-.854),pt(i,3.26,-.854),pt(i,3.26,.854),pt(i,2.737,.854),
        i%2?0xa76635:timber,M.wood);
      wheel.rod(pt(i,3.258,-.854),pt(i,3.258,.854),.059,.059,0x592f17,M.wood,4);
    }
    wheel.rod([0,0,-.928],[0,0,.928],.458,.458,0x955023,M.wood,8,true);
    shelf(m.at(5.491,-.25,-3.09),q,3.986,3.449,8.694,true,19)(7.293,1.054,1.344);
    shelf(m.at(5.386,-.21,2.891),q,5.263,4.883,1.462,true,23)(3.95,1.763);
    cypress(m.at(-7.659,0,-1.222),q,8.807);
    elm(m.at(-5.84,0,4.474),q,5.59,2.12,olive);
  }

  function baths(m,q){
    const row=m.at(-1.013,1.035,-3.16,.183);
    row.box(0,-.552,0,18.818,1.215,4.076,limestone,ashlar);
    for(const x of [-7.87,-3.921,3.921,7.87])column(row.at(x,0,0),x<0?8.6:6.851,.772,8);
    for(const s of both){
      const y=s<0?8.6:6.85;
      row.box(s*5.87,y+.453,0,6.234,.923,2.537,limestone,ashlar);
      row.box(s*5.87,y+.954,0,6.523,.225,2.769,chalk,stucco);
      for(let j=-3;j<=3;j++)row.box(s*5.87+j*.837,y+.467,1.314,.37,.467,.177,cream);
    }
    steps(row.at(0,-1.04,2.029),5,7.377,1.074,1.837);
    shelf(m.at(.173,-.156,4.434),q,7.926,3.743,1.491,true,27)(3.877,1.348);
    cypress(m.at(-10.615,0,1.07),q,10.03);
    cypress(m.at(8.573,0,.809),q,8.53);
    for(let i=0;i<3;i++){
      const x=-8.322+i*.154,z=2.426+i*1.406;
      m.rod([x,.764,z],[x+.142,.712,z+1.352],.756,.711,limestone,ashlar,13,true);
    }
  }

  function windmill(m,q,world){
    const p=m.at(-2.86,1.672,-2.394,-.146);
    shelf(m.at(-2.86,-.224,-2.394),q,6.314,5.56,1.896);
    p.turn([[-.268,3.652,limestone],[.54,3.557,limestone],[.62,3.456,chalk],
      [8.263,2.817,chalk],[8.444,2.979,cream],[8.692,2.978,chalk]],20,stucco);
    p.turn([[8.634,3.183,0x8c321d],[8.821,3.318,clay],[11.578,.353,0xd66a35]],20,tile,false);
    for(let i=0;i<12;i++){
      const f=p.at(0,0,0,TAU*i/12);
      f.rod([0,8.832,3.297],[0,11.611,.33],.083,.097,0xce7e46,tile,5);
      if(i%3===0)windowBay(f,0,5.124,3.164,.974,1.36,lapis,ink);
    }
    arch(p,0,.168,3.517,1.819,3.215,cream,navy,.263,.211,8);
    p.rod([0,8.598,2.137],[0,8.598,4.562],.344,.307,timber,M.wood,8);
    vanes(p.at(0,8.598,4.402),world,5.46,blue,.212,true);
    shelf(m.at(6.028,-.22,.11),q,4.758,5.647,3.64,true,20)(2.712,1.189);
    shelf(m.at(4.361,-.22,5.848),q,4.547,2.873,1.371,true,18)(3.36,1.154);
    elm(m.at(-8.212,0,2.387),q,5.412,1.778,olive);
    cypress(m.at(.717,0,-6.186),q,6.47);
  }

  function hotSprings(m,q){
    const bowls=[
      [-4.726,-4.267,11.884,5.068,3.933,9.592],[-3.822,-.628,9.714,5.617,3.333,6.668],
      [-5.673,2.646,6.774,5.11,3.397,3.574],[-3.792,5.876,3.677,4.98,2.613,.82],
      [5.562,-2.78,7.989,4.653,4.661,4.87],[4.082,1.547,4.978,5.376,3.872,1.817],
      [5.051,5.316,1.925,4.916,3.185,.82],[.171,8.006,.911,6.853,2.561,-2.261]
    ];
    for(const [x,z,h,r,d,low] of bowls) shelf(m.at(x,-.273,z),q,r,d,h+.273,true,14)(h-low,1.176);
    cypress(m.at(1.544,0,-7.59),q,12.668);
    cypress(m.at(-.08,0,-8.84),q,14.315);
    elm(m.at(9.517,0,1.07),q,5.846,1.933,olive);
  }

  function anchorage(m,q,world){
    const h=3.382;
    shelf(m.at(2.148,-.37,-2.516),q,7.354,5.167,h+.37);
    house(m.at(1.269,h,-2.593,.262),q,6.27,5.18,3.782,1);
    steps(m.at(3.876,0,1.837,.38),15,2.14,h,4.973);
    cypress(m.at(6.224,h,-3.385),q,6.835);
    shelf(m.at(-6.07,-.32,-1.483),q,4.055,3.716,3.835,true,18)(2.56,1.31);
    shelf(m.at(-4.783,-.32,2.623),q,4.712,3.108,1.431,true,18)(3.421,1.449);
    for(let j=-4;j<=4;j++)m.box(j*.327,-.167,8.57,.304,.272,5.531,timber,M.wood);
    for(const s of both)for(const z of [7.938,10.631])
      m.rod([s*1.211,-4.03,z],[s*1.211,.533,z],.145,.128,0x55391c,M.wood,7,true);
    const skiff=world.move(m.at(-5.012,-1.812,9.94,1.4),
      t=>[.115*sin(t*.71),0,.136*cos(t*.46),.026*sin(t*.55)],{length:5.82,beam:1.886,draft:.457});
    const frame=[[.09,-2.651],[.789,-1.795],[.958,-.21],[.764,1.468],[.127,2.918]];
    const half=frame.concat(frame.slice().reverse().map(([x,z])=>[-x,z]));
    const row=(y,w,c)=>half.map(([x,z])=>[x*w,y,z*w,c]);
    skiff.skin([row(-.684,.62,0x793624),row(.115,.957,navy),row(.304,1,blue),row(.464,1,chalk),
      row(.57,1.022,timber),row(.561,.94,timber),row(.183,.78,0xb06e41)],M.paint,false);
    skiff.cap(row(.183,.78,timber),[0,.184,0,timber],M.wood);
    for(const z of [-1.01,.22,1.227])skiff.box(0,.462,z,1.623,.12,.303,cream,M.wood);
    for(const s of both)skiff.rod([0,.479,-1.75],[s*.671,.638,1.679],.044,.081,timber,M.wood,5);
  }

  function terraces(m,q,i,world){
    const h=[2.09,2.441,1.871,1.589,1.812][i];
    const pad=bank(m.at(0,0,0,[.081,-.218,.294,-.069,.117][i]),q,world,
      [14.04,13.553,14.216,13.373,12.351][i],[11.51,11.85,11.046,11.453,8.607][i],h);
    [springmill,baths,windmill,hotSprings,anchorage][i](pad,q,world);
  }

  atlas.add("terraces",{main:village,shore:terraces,barrier:colonnade,emblem:prize,
    view:{distance:68,x:5.37,width:47.1}});

  // Halite grows by cubic cleavage. Truncated corners give eight faces,
  // then the top steps inward to the recessed hopper left by evaporation.
  function halite(m,r,h,c,tilt=0,detail=true){
    const facets=[[1,.79],[.79,1],[-.79,1],[-1,.79],[-1,-.79],[-.79,-1],[.79,-1],[1,-.79]];
    const point=(x,y,z)=>[x*cos(tilt)+y*sin(tilt),y*cos(tilt)-x*sin(tilt),z];
    const section=(w,t,col)=>facets.map(([x,z],i)=>[
      ...point(x*w*r,t*h,z*w*r*.87),i%2?mix(col,0xfffcf4,.53):col]);
    const edge=section(.891,1,mix(c,chalk,.76)), foot=section(.81,-.233,mix(c,plum,.64));
    const upper=section(1,.944,mix(c,nacre,.078));
    const veil=section(.985,.272,mix(c,nacre,.41));
    m.skin([foot,section(.989,.129,mix(c,plum,.21)),section(1,.236,c),veil,upper],M.paint,false);
    m.skin([upper,edge],M.glass,false);
    m.cap(foot,[...point(0,-.233*h,0),c],M.sand,true);
    if(!detail){
      m.cap(edge,[...point(0,h,0),nacre],M.paint);
      return;
    }
    // Stepped cleavage bands are mapped to the tilted face, keeping
    // every vein attached even on the narrow, outward-leaning crystals.
    for(let i=1;h>1.8&&i<8;i+=2){
      const next=(i+1)%8;
      const offset=point((facets[i][0]+facets[next][0])*.009,0,(facets[i][1]+facets[next][1])*.009);
      function line(u,t){
        return [0,1,2].map(n=>{
          const a=veil[i][n]*(1-u)+veil[next][n]*u;
          const b=upper[i][n]*(1-u)+upper[next][n]*u;
          return a*(1-t)+b*t+offset[n];
        });
      }
      const base=.314+.184*sin(i*1.875+r);
      const points=[[0,base],[.284,base+.061],[.386,base+.227],[.569,base+.239],[.678,base+.355],[1,base+.424]];
      for(let j=1;j<points.length;j++){
        const [u,t]=points[j-1],[v,b]=points[j], a=line(u,t), end=line(v,b);
        m.quad(a,line(u,t+.014),line(v,b+.014),end,nacre,M.snow);
        if(j%2)m.quad(line(u,t+.061),line(u,t+.069),line(v,b+.071),line(v,b+.063),
          mix(c,plum,.188),M.paint);
      }
    }
    const hollow=section(.468,.856,mix(c,plum,.137));
    m.skin([edge,section(.745,1,nacre),section(.629,.927,c),section(.531,.928,nacre),hollow],M.paint,false);
    m.cap(hollow,[...point(0,.851*h,0),c],M.paint);
  }

  function outcrop(m,q,r,h,n=6){
    halite(m,r,h,0xff92a2,q(-.146,.146));
    for(let i=0;i<n;i++){
      const a=i*TAU/n+q(-.267,.267),w=r*q(.291,.692),y=h*q(.234,.785);
      const p=m.at(sin(a)*r*1.094,-.095,cos(a)*r*1.07,a-PI*.5+q(-.322,.322));
      halite(p,w,y,mix(0xff5e82,nacre,q(.081,.815)),q(.164,.47),i===0);
    }
    for(let i=0;i<n;i++){
      const a=i*2.399,w=r*q(.162,.272);
      m.at(cos(a)*r*1.693,.024,sin(a)*r*1.518,a).turn([
        [-.311,w*1.123,0xea7888],[w*.611,w,nacre],[w*1.357,w*.692,blush,.099]
      ],4,M.paint,false);
    }
  }

  // A berm has a saturated edge, a half-dry foamy scum line and a core
  // of brine. A paint skin keeps the colour at normal incidence. The
  // narrow glassy patches at the leeward end take the sky reflections.
  function salina(m,q,w,d,c){
    const n=w>4?24:20, l=.356, kinks=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n, f=v=>Math.sign(v)*Math.pow(Math.abs(v),l);
      return [f(cos(a))*w*q(.979,1.017),f(sin(a))*d*q(.966,1.039),q(.793,1.08)];
    });
    const row=(t,y,color,rough=0)=>kinks.map(([x,z,f])=>[t*x,y+(f-.9)*rough,t*z,tint(color,f)]);
    const bank=row(.961,.333,nacre,.621), rim=row(.882,.137,mix(c,chalk,.587));
    m.skin([row(1.05,-.147,plum),bank,row(.919,.317,chalk,.566),rim],M.sand,false);
    const inner=row(.698,.132,c);
    m.skin([rim,inner],M.paint);
    m.cap(inner,[0,.134,0,mix(c,plum,.4)],M.paint);
    for(let j=0;j<21;j++){
      const x=q(-.635,.58)*w,z=q(-.696,.689)*d,t=q(.044,.144)*w;
      const shade=mix(c,nacre,q(.018,.417));
      m.quad([x-t,.148,z],[x,.15,z+.047],[x+t,.147,z+.01],[x,.146,z-.033],shade,j%3?M.glass:M.paint);
    }
    for(let i=0;i<n;i+=3){
      const [x,y,z]=bank[i];
      m.at(x,y-.092,z,i).turn([[-.167,.347,blush],[.176,.218,nacre],[.237,.188,chalk]],4,M.paint,false);
    }
  }

  function saltHeap(m,q,r,h){
    const n=19, plan=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      return [cos(a)*r*q(.904,1.095),sin(a)*r*q(.838,1.048),q(.761,1.05)];
    });
    const row=(w,y,c)=>plan.map(([x,z,k])=>[w*x+y*.292*r,h*y+q(-.071,.058),w*z,tint(c,k)]);
    const top=row(.113,.977,chalk);
    m.skin([row(1.034,-.087,0xe29d88),row(.926,.138,nacre),row(.567,.53,chalk),top],M.sand);
    m.cap(top,[.272*r,h,0,chalk],M.sand);
  }

  function railing(m,w,posts,c=coral){
    for(let i=0;i<=posts;i++)m.box((i/posts-.5)*w,.576,0,.074,1.174,.086,c,M.paint);
    for(const y of [.557,1.142])m.box(0,y,0,w,.078,.073,c,M.paint);
  }

  function corral(m,r,n=18){
    const p=(j,y)=>[cos(TAU*j/n)*r,y,sin(TAU*j/n)*r];
    for(let j=0;j<n;j++){
      m.rod(p(j,-.068),p(j,1.176),.056,.044,coral,M.paint,4);
      for(const y of [.553,1.123])m.rod(p(j,y),p(j+1,y),.039,.044,coral,M.paint,4);
    }
  }

  // The landings, step stringer and posts all use the same helical pitch.
  function stairs(m,r,h){
    const n=96, theta=i=>.046+i*(TAU-.083)/n;
    const loc=(i,d,y)=>[sin(theta(i))*d,y,cos(theta(i))*d];
    const inside=r+.128,outside=r+1.236;
    for(let i=0;i<n;i++){
      const y=(i+1)*h/n;
      const a=loc(i,inside,y),b=loc(i,outside,y),c=loc(i+1,outside,y),d=loc(i+1,inside,y);
      m.quad(a,b,c,d,i%2?zinc:0x758588,M.metal);
      m.quad(a,loc(i,inside,y-h/n),loc(i,outside,y-h/n),b,iron,M.metal);
      m.quad(b,loc(i,outside,y-.217),loc(i+1,outside,y-.217),c,0x59666e,M.metal);
      if(i%4)continue;
      m.rod(b,loc(i,outside,y+1.054),.057,.05,coral,M.paint,4);
      m.rod(loc(i,r-.126,y-.768),b,.089,.059,iron,M.metal,4);
      for(const lift of [.552,1.059])
        m.rod(loc(i,outside,y+lift),loc(i+4,outside,y+4*h/n+lift),.051,.051,coral,M.paint,4);
    }
  }

  function silo(m,r,h,side){
    const n=32, y=h;
    m.turn([[-.35,r+.42,0x734f46],[.493,r+.38,0xc3ac9d],[.745,r+.198,0xffded0],
      [1.223,r+.15,oxide]],n,ashlar);
    // Riveted panels are lit by their geometry. A glazed zinc cap hides
    // the joint where the radial roof plates converge at the filling pipe.
    const sector=(i,d,y,c)=>[sin(TAU*i/n)*d,y,cos(TAU*i/n)*d,c];
    for(let i=0;i<n;i++){
      const c=mix(0xf6ebe4,nacre,.283+.117*cos(i*.594));
      const rows=[[1.122,oxide],[1.796,coral],[2.013,cream],[4.29,c],
        [y-4.684,c],[y-4.339,coral],[y-2.773,coral],[y-2.586,nacre],[y-.182,chalk]];
      for(let j=1;j<rows.length;j++){
        const [u,a]=rows[j-1],[v,b]=rows[j];
        const shade=d=>i%3===0?tint(d,.912):d;
        m.quad(sector(i,r,u,a),sector(i+1,r,u,shade(a)),sector(i+1,r,v,shade(b)),sector(i,r,v,b),null,M.paint);
      }
      m.rod(sector(i,r,1.064),sector(i,r,y-.162),.057,.054,0xe3c7b9,M.metal,4);
      const roof=i%2?0x628394:0x466678;
      m.quad(sector(i,r+.314,y+.129),sector(i+1,r+.314,y+.129),
        sector(i+1,.89,y+2.736),sector(i,.89,y+2.736),roof,M.metal);
      if(i%2) m.rod(sector(i,r+.336,y+.124),sector(i,.88,y+2.752),.068,.071,zinc,M.metal,4);
    }
    for(const u of [4.146,8.35,12.554,y-.49]){
      m.turn([[u,r+.088,0xbeb5a6],[u+.098,r+.12,zinc],[u+.173,r,iron]],n,M.metal,true,false);
    }
    m.turn([[y-.381,r+.325,iron],[y-.14,r+.516,oxide],[y+.073,r+.52,zinc],[y+.162,r+.32,nacre]],n,M.metal);
    m.turn([[y+2.529,1.023,iron],[y+2.847,1.023,zinc],[y+3.475,.912,iron],
      [y+3.554,1.089,coral],[y+3.939,.091,oxide]],16,M.metal);
    corral(m.at(0,y+.142,0),r+.373,20);
    const service=m.at(0,0,0,side===1?.37:-.253);
    service.box(0,1.584,r+.117,1.742,3.151,.365,iron,M.metal);
    face(service,0,1.532,r+.312,1.391,2.848,0x4c6375,M.paint);
    for(let j=0;j<6;j++)face(service,0,1.84+j*.164,r+.326,1.193,.061,ink,M.metal);
    service.box(0,3.248,r+.348,2.147,.167,.874,coral,M.paint);
    face(service,-.437,1.237,r+.362,.167,.291,gold,M.paint);
    // Blue and pink mineral rosettes sit in enamel medallions.
    const badge=m.at(0,11.169,0,side*.174);
    badge.rod([0,0,r-.591],[0,0,r+.116],2.08,2.136,iron,M.metal,6,true);
    badge.rod([0,0,r+.112],[0,0,r+.185],1.921,1.917,0x126881,M.paint,6,true);
    for(let i=0;i<6;i++){
      const a=TAU*i/6, tip=[1.611*cos(a),1.611*sin(a),r+.284];
      const edge=s=>[.832*cos(a+s*.533),.832*sin(a+s*.533),r+.211];
      badge.tri([0,0,r+.471],edge(-1),tip,nacre,M.paint);
      badge.tri([0,0,r+.471],tip,edge(1),i%2?blush:0x71d9de,M.paint);
    }
    if(side===-1)stairs(m,r,y+.126);
    else{
      const spine=m.at(0,0,0,.987);
      spine.ladder(0,r+.342,.043,y+.183,gold);
      for(let j=0;j<8;j++){
        const u=2.117+j*2.241;
        for(const s of both)spine.box(s*.274,u,r+.122,.09,.16,.568,iron,M.metal);
        const point=i=>[.579*cos(i*PI/6),u,r+.29+.62*sin(i*PI/6)];
        for(let i=0;i<6;i++)spine.rod(point(i),point(i+1),.044,.047,coral,M.paint,4);
      }
      for(const a of [-.995,-.82]){
        const duct=m.at(0,0,0,a);
        duct.rod([0,.297,r+.432],[0,y+1.433,r+.432],.212,.212,zinc,M.metal,8);
        duct.rod([0,y+1.433,r+.432],[0,y+3.091,.752],.212,.212,zinc,M.metal,8);
        for(let j=0;j<6;j++)duct.box(0,1.391+j*3.272,r+.333,.526,.117,.78,oxide,M.metal);
      }
    }
  }

  function truss(m,w,d,n) {
    m.box(0,-.108,0,w,.224,d,zinc,M.metal);
    for(const s of both){
      const side=m.at(0,0,s*d*.478);
      for(const y of [-.292,1.921])side.box(0,y,0,w,.26,.26,oxide,M.paint);
      side.box(0,.964,0,w,.088,.083,gold,M.paint);
      for(let i=0;i<=n;i++){
        const x=(i/n-.5)*w;
        side.box(x,.821,0,.133,2.235,.163,iron,M.metal);
        if(i<n)side.rod([x,i%2?1.871:-.293,0],[x+w/n,i%2?-.293:1.871,0],.122,.132,coral,M.paint,5);
      }
    }
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,-.338,0,.129,.179,d+.311,iron,M.metal);
  }

  function elevator(m){
    for(const s of both)for(const t of both){
      const x=2.212*s,z=2.212*t;
      m.box(x,12.685,z,.477,25.543,.477,iron,M.metal);
      m.box(x,.342,z,1.078,.72,1.083,limestone,ashlar);
    }
    m.box(0,12.153,0,2.755,24.654,2.063,0xa54a39,M.paint);
    for(let i=0;i<4;i++){
      const a=m.at(0,0,0,i*PI/2);
      for(let j=0;j<6;j++){
        const y=j*4.137;
        a.box(0,y+.583,2.186,4.676,.192,.197,coral,M.paint);
        for(const s of both)a.rod([2.21*s,y+.451,2.174],[-2.21*s,y+4.619,2.174],.098,.097,zinc,M.metal,5);
      }
    }
    for(const y of [8.796,16.948,24.984]){
      m.box(0,y-.178,0,6.009,.357,5.996,iron,M.metal);
      for(let j=0;j<4;j++)railing(m.at(0,y,0,PI*j/2).at(0,0,2.837),5.734,4,gold);
    }
    m.box(0,26.549,0,4.241,3.183,4.242,0xffede0,stucco);
    m.box(0,28.131,0,5.194,.318,5.033,coral,M.paint);
    m.box(0,28.423,0,4.453,.29,4.481,zinc,M.metal);
    for(let j=0;j<4;j++){
      const a=m.at(0,0,0,PI*j/2);
      for(const x of [-1.262,0,1.262])windowBay(a,x,26.824,2.149,.991,1.744,iron,0x26556c,false);
    }
    m.rod([0,28.51,0],[0,32.372,0],.102,.067,zinc,M.metal,6);
    for(const y of [29.384,30.551,30.973])m.box(0,y,0,1.656,.061,.064,iron,M.metal);
    orb(m,0,32.422,0,.197,.183,coral,M.light);
    flag(m.at(1.94,28.463,1.971),3.457,2.192,[coral,chalk,iron]);
  }

  function skip(m,r){
    for(const s of both){
      m.rod([0,0,0],[s*r,-1.341,0],.083,.076,iron,M.metal,6);
      m.box(s*r,-1.874,0,.148,1.249,.137,oxide,M.metal);
    }
    m.turn([[-3.223,r*.528,iron],[-2.107,1.419*r,0xd66e21],[-1.448,1.429*r,gold],
      [-1.322,1.487*r,iron]],4,M.paint,false,true,PI/4);
    m.turn([[-1.301,r*1.297,nacre],[-1.027,r*.883,chalk],[-.65,r*.184,nacre]],6,M.sand,false);
    m.box(0,-3.288,0,r*.78,.21,r*.79,coral,M.paint);
  }

  function trolley(m,world){
    m.box(0,-.496,0,15.542,.258,.673,iron,M.metal);
    m.box(0,-.698,0,15.178,.238,.322,oxide,M.paint);
    for(let i=-3;i<=3;i++)m.box(i*2.39,-.42,-.726,.183,.464,1.613,iron,M.metal);
    const cart=world.move(m,t=>[4.232*sin(.402*t),-.823,0]);
    cart.box(0,-.286,0,2.033,.538,1.47,coral,M.paint);
    for(const s of both){
      cart.rod([s*.706,-.056,-.738],[s*.706,-.056,.737],.321,.321,iron,M.metal,10,true);
      cart.box(s*.616,-.589,.005,.298,.137,1.338,gold,M.paint);
      cart.rod([s*.524,-.501,0],[s*.087,-8.836,0],.043,.043,iron,M.metal,4);
    }
    cart.rod([0,-8.77,-.32],[0,-8.77,.361],.281,.281,gold,M.paint,9,true);
    skip(cart.at(0,-8.846,0),1.079);
  }

  function plant(m,w,d,h,world) {
    m.box(0,h/2,0,w,h,d,0xf2d5b9,stucco);
    m.box(0,.334,0,w+.124,.691,d+.126,oxide,ashlar);
    m.box(0,h,0,w+.394,.263,d+.434,iron,M.metal);
    m.box(0,h+.191,0,w+.26,.12,d+.364,coral,M.paint);
    for(let j=0;j<4;j++){
      const side=j%2?d:w,z=(j%2?w:d)/2+.022,p=m.at(0,0,0,j*PI/2);
      const n=Math.floor(side/1.76);
      for(let i=0;i<n;i++){
        const x=side*((i+.5)/n-.5);
        if(!j&&!i){
          ledge(p,x,1.251,z,1.463,2.502,.113,iron,M.metal);
          face(p,x,1.285,z+.144,1.215,2.32,coral,M.paint);
          ledge(p,x,2.61,z,1.71,.196,.692,iron,M.metal);
          face(p,x,1.82,z+.173,1.013,.746,ink,51);
        }else windowBay(p,x,h*.575,z,1.223,h*.434,iron,0x275978,true);
      }
    }
    const hub=m.at(0,h+1.376,.019);
    hub.box(0,-.642,0,1.64,1.283,1.073,0x526372,M.metal);
    hub.rod([0,0,-.637],[0,0,.463],1.186,1.18,iron,M.metal,14,true);
    const rotor=world.move(hub.at(0,0,.532),t=>[0,0,0,0,0,t*2.477]);
    for(let i=0;i<7;i++){
      const a=i*TAU/7;
      const p=(u,v,z)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),z];
      rotor.quad(p(.143,0,.02),p(1.054,.069,.113),p(.873,.484,.024),p(.189,.147,.011),
        i%2?0xa9bbc0:zinc,M.metal);
    }
    orb(rotor,0,0,.091,.206,.206,coral,M.paint,.72,7);
    for(let i=-3;i<=3;i++){
      const y=i*.27,x=Math.sqrt(1.27-y*y);
      hub.rod([-x,y,.782],[x,y,.782],.024,.024,zinc,M.metal,4);
    }
  }

  function saltworks(m,q,world){
    const deck=bank(m,q,world,19.876,17.713,2.348,true);
    for(const s of both)silo(deck.at(s*9.826,0,-2.576),4.521,19.274,s);
    elevator(deck.at(0,0,-9.285));
    truss(deck.at(0,19.466,2.684),21.396,2.117,10);
    truss(deck.at(0,19.466,-2.76,PI/2),8.712,1.875,5);
    trolley(deck.at(0,19.466,4.089),world);
    for(const s of both){
      const a=deck.at(s*9.826,0,0);
      for(const x of [-.89,.89]){
        a.box(x,9.634,2.968,.219,19.214,.274,iron,M.metal);
        for(let i=0;i<4;i++)a.rod([x,i*4.667+2.731,2.914],[x,i*4.667+1.389,1.617],.112,.103,oxide,M.paint,4);
      }
      a.rod([0,22.991,-2.51],[0,22.991,2.719],.364,.363,zinc,M.metal,10);
      a.rod([0,22.982,2.719],[0,21.42,2.719],.359,.361,zinc,M.metal,10);
      orb(a,0,22.986,2.716,.392,.399,oxide,M.metal);
      a.box(0,21.895,2.63,2.191,.615,2.33,iron,M.metal);
      a.box(0,22.249,2.63,2.316,.171,2.554,coral,M.paint);
    }
    for(const y of [16.592,21.976]){
      deck.rod([-9.847,y,1.348],[9.847,y,1.348],.184,.184,y>20?zinc:oxide,M.metal,8);
      for(let i=-4;i<=4;i++)deck.box(i*2.2,y,1.339,.105,.474,.451,iron,M.metal);
    }
    plant(deck.at(-9.146,0,6.642,.094),7.143,4.898,4.762,world);
    salina(deck.at(-6.322,0,11.284,.164),q,3.719,1.749,0xf07274);
    salina(deck.at(.718,0,10.971,.064),q,2.71,2.954,0xd74467);
    salina(deck.at(7.429,0,10.17,.348),q,3.43,2.455,0xe47580);
    for(const [x,z,r,h] of [[-2.614,3.437,2.597,2.497],[1.08,4.75,2.48,2.043],
      [3.987,2.428,2.473,2.063],[11.05,4.863,2.576,2.429],[-8.462,-9.217,2.858,2.667],
      [7.594,-10.173,2.634,2.36]])saltHeap(deck.at(x,0,z),q,r,h);
    outcrop(deck.at(13.811,0,6.224,.348),q,1.459,4.265,5);
    outcrop(deck.at(5.641,0,13.186,.16),q,.858,2.267,4);
    outcrop(deck.at(-13.668,0,3.617,-.59),q,1.299,3.771,5);
    outcrop(m.at(1.067,.058,16.513,-.143),q,1.253,3.271,5);
    adult(deck.at(-4.572,0,7.248,1.753),1.73,gold,iron,1);
    adult(deck.at(5.611,0,6.548,-.779),1.69,coral,navy,-1);
    adult(deck.at(-3.428,19.471,2.692,-.427),1.737,gold,iron,1);
  }

  function saltBlocks(m){
    const q=stream(613);
    m.turn([[0,3.669,plum],[.628,3.514,brine],[1.349,3.121,nacre]],8,M.sand,false);
    halite(m.at(-.436,1.33,-.722,-.212),1.758,5.117,0xff88a2,-.146);
    for(const [x,z,w,h,yaw,lean,c] of [[1.236,1.067,1.36,3.572,.44,.187,blush],
      [-1.511,1.322,.982,2.894,-.767,-.263,0xd45574],[1.927,-1.207,1.243,2.763,-.19,.47,0xffb0b1],
      [-2.108,-1.013,1.018,2.213,.597,-.37,0xf58393]]){
      halite(m.at(x,.842,z,yaw),w,h,c,lean);
    }
    for(let i=0;i<10;i++){
      const a=i*TAU/10;
      const r=q(.261,.527), h=q(.73,1.372);
      m.at(cos(a)*2.824,.914,sin(a)*2.824,-a).turn([
        [-.21,r,blush],[h*.869,r,nacre,h*.234],[h,r*.786,chalk,h*.241]
      ],4,M.paint,false);
    }
  }

  function crystal(m){
    const cuts=[[-.071,.591,plum],[.403,1.451,brine],[3.861,3.118,blush],
      [6.321,2.281,0xffc7ba],[8.49,.117,nacre]];
    const rings=cuts.map(([y,r,c],j)=>Array.from({length:8},(_,i)=>{
      const a=(i+(j%2?.422:0))*TAU/8;
      return [cos(a)*r,y,sin(a)*r,i%2?mix(c,nacre,.192):c];
    }));
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        m.tri(a[i],b[i],b[k],null,i%2?M.glass:M.paint);
        m.tri(b[k],a[k],a[i],tint(a[k][3],1.041),M.paint);
        m.rod(a[i],b[i],.046,.044,nacre,M.glass,4);
      }
    }
    m.cap(rings.at(-1),[0,8.615,0,nacre],M.paint);
    m.cap(rings[0],[0,-.072,0,plum],M.paint,true);
    for(const s of both){
      halite(m.at(s*2.048,.679,.097,.138*s),.816,4.893,0xff8291,s*.579);
      halite(m.at(s*1.204,.624,1.16,.193*s),.762,2.341,nacre,s*.46,false);
    }
    m.turn([[0,2.148,iron],[.263,2.371,gold],[.644,2.018,plum]],8,M.metal,false);
  }

  function reef(m,q){
    const spine=m.at(.327,-.119,-2.066,-.228);
    for(const [x,z,r,h,n] of [[-6.971,.413,1.888,6.248,4],[-1.972,-.914,2.528,13.728,5],
      [3.418,.942,2.282,9.561,4],[8.042,1.459,1.215,4.417,3]]){
      outcrop(spine.at(x,0,z,x*.079),q,r,h,n);
    }
    salina(m.at(-3.241,0,4.816,-.121),q,4.749,1.922,0xd95669);
    salina(m.at(4.29,0,5.527,.226),q,2.392,1.47,0xff867d);
  }

  function pump(m,q,world){
    const tower=m.at(-3.8,0,-2.634,-.291);
    for(const s of both)for(const t of both){
      tower.rod([s*2.293,-.26,t*2.293],[s*.721,10.38,t*.721],.144,.099,iron,M.metal,6);
      tower.box(s*2.293,.212,t*2.293,.814,.462,.814,limestone,ashlar);
    }
    for(let i=0;i<4;i++){
      const side=tower.at(0,0,0,i*PI/2);
      for(let j=0;j<4;j++){
        const d=2.24-.38*j, y=.329+j*2.495;
        side.box(0,y,d,d*2,.169,.154,oxide,M.paint);
        for(const s of both)side.rod([s*d,y,d],[-s*(d-.38),y+2.495,d-.38],.071,.074,coral,M.paint,4);
      }
    }
    tower.box(0,10.45,0,2.116,.41,2.338,iron,M.metal);
    tower.box(0,11.192,0,1.282,1.362,2.791,coral,M.paint);
    tower.rod([0,11.097,-1.207],[0,11.462,-4.417],.104,.097,iron,M.metal);
    tower.box(0,11.563,-4.048,.116,1.857,1.887,nacre,M.paint);
    tower.box(0,11.563,-4.823,.127,1.933,.231,coral,M.paint);
    vanes(tower.at(0,11.238,1.912),world,4.626,coral,1.49,false);
    tower.rod([0,-.191,0],[0,10.287,0],.146,.146,zinc,M.metal,6);
    tower.rod([0,.824,0],[0,.824,6.06],.228,.226,iron,M.metal,6);
    tower.rod([0,.83,6.053],[0,.184,6.057],.224,.226,zinc,M.metal,7,true);
    for(let i=0;i<2;i++)salina(m.at(4.619,0,1.907-i*5.478,.047),q,3.519,2.465,i?0xf67467:0xde5178);
    salina(m.at(-3.739,0,4.377,.129),q,4.362,2.361,brine);
    outcrop(m.at(8.413,.098,-.618,.382),q,.968,3.298,3);
  }

  // The head is carried by a long S-shaped neck. Its pecking movement
  // is hinged at the crop while the wading legs and body stay planted.
  function flamingo(m,bend,world,phase){
    for(const s of both){
      m.rod([s*.092,.079,s*.122],[s*.096,.529,-.025],.021,.021,brine,M.paint,4);
      m.rod([s*.096,.529,-.025],[s*.103,1.068,s*.084],.023,.033,coral,M.paint,4);
    }
    orb(m,0,1.091,0,.266,.253,0xfb767c,M.paint,2.114,7);
    for(const s of both)orb(m,s*.143,1.133,-.061,.144,.171,0xffb5a3,M.paint,3.411,6);
    const root=m.at(0,1.159,.399);
    const head=bend?world.move(root,t=>[0,0,0,0,1.451+.293*cos(phase+t*1.796)]):root;
    const curve=[[0,0,0],[0,.214,.221],[0,.523,.056],[0,.798,.065],[0,.858,.311]];
    for(let i=1;i<curve.length;i++)head.rod(curve[i-1],curve[i],.073,.063,blush,M.paint,5);
    orb(head,0,.856,.354,.094,.129,0xffa797,M.paint,1.39,6);
    head.rod([0,.846,.439],[0,.789,.56],.061,.047,cream,M.paint,5);
    head.rod([0,.789,.56],[0,.658,.558],.052,.021,ink,M.paint,5,true);
  }

  function shallows(m,q,world){
    salina(m.at(-.817,0,1.836,-.079),q,7.043,4.36,0xf79179);
    outcrop(m.at(-7.321,0,-3.816,.293),q,1.391,5.512,4);
    outcrop(m.at(3.43,0,-4.481,-.471),q,1.584,4.773,3);
    for(const [x,z,a,b] of [[-4.931,1.982,.246,0],[-3.127,3.117,.931,1],
      [-1.157,3.457,-1.323,0],[2.935,.59,1.672,1],[3.823,2.838,-.414,0],
      [1.894,4.222,.813,0]]){
      flamingo(m.at(x,0,z,a),b,world,x);
    }
    for(let i=0;i<34;i++){
      const x=q(-7.027,7.11),z=q(-3.272,-2.421);
      const h=q(.493,1.31);
      m.tri([x,0,z],[x+.146,0,z+.061],[x+.313,h,z],olive,M.leaf);
      m.tri([x,0,z],[x-.134,.173,z+.213],[x-.261,h*.838,z],0x837125,M.leaf);
    }
  }

  function harvest(m,q,world){
    plant(m.at(-4.606,0,-4.145,-.113),7.315,4.36,4.86,world);
    for(const [x,z,r,h] of [[3.026,-3.288,2.156,2.371],[7.337,-2.547,2.887,3.204],
      [5.993,2.306,2.347,2.241],[7.516,4.622,1.392,1.312]])saltHeap(m.at(x,0,z),q,r,h);
    for(let j=0;j<3;j++)salina(m.at(-7.43+j*3.823,0,2.518,.023),q,1.746,3.775,mix(brine,blush,.346*j));
    for(let j=0;j<2;j++){
      const a=m.at(-5.552+j*3.81,0,1.276+j*1.946,PI*(.51-j));
      adult(a,1.704,j?coral:blue,iron,1);
      a.turn([[1.571,.316,0xc78839],[1.637,.31,cream],[1.817,.149,cream]],8,M.sand);
      a.rod([-.151,1.396,-.357],[.106,.201,1.631],.037,.041,timber,M.wood,6);
      a.box(.106,.212,1.641,1.153,.171,.136,timber,M.wood);
    }
    outcrop(m.at(-8.289,0,5.527,.815),q,.685,2.063,3);
  }

  function crane(m,q,world){
    const boom=m.at(-2.342,0,-2.315,-.059);
    boom.turn([[-.272,2.758,oxide],[.986,2.64,zinc],[1.247,2.267,gold]],12,M.metal);
    const arm=world.move(boom.at(0,1.219,0),t=>[0,0,0,-.247+.497*sin(t*.366)]);
    for(const s of both)for(const t of both){
      arm.box(s*.979,4.822,t*.979,.233,9.716,.235,iron,M.metal);
    }
    for(let i=0;i<4;i++){
      const a=arm.at(0,0,0,TAU*i/4);
      for(let j=0;j<4;j++){
        const y=j*2.393;
        a.box(0,y+.112,.979,2.03,.14,.164,gold,M.paint);
        for(const s of both)a.rod([s*.977,y,.979],[-s*.977,y+2.391,.979],.085,.085,coral,M.paint,4);
      }
    }
    arm.box(0,6.508,1.863,2.076,2.071,1.719,oxide,M.paint);
    windowBay(arm,0,6.731,2.749,1.752,1.263,iron,0x184563,true);
    arm.box(0,7.682,1.841,2.448,.327,2.136,gold,M.paint);
    truss(arm.at(1.89,9.721,0),12.679,1.69,6);
    arm.box(-3.351,9.137,0,2.013,1.576,2.057,0x6a7377,M.metal);
    for(const s of both){
      arm.rod([-.11,13.572,s*.587],[8.227,11.563,s*.587],.057,.057,iron,M.metal,4);
      arm.rod([-.11,13.572,s*.587],[-4.441,11.563,s*.587],.062,.062,iron,M.metal,4);
      arm.rod([0,9.683,s*.622],[-.11,13.572,s*.587],.116,.119,gold,M.paint,5);
      arm.rod([7.642,9.419,s*.122],[7.642,5.596,s*.122],.047,.047,iron,M.metal,5);
    }
    skip(arm.at(7.642,5.611,0),.871);
    saltHeap(m.at(-7.507,0,-1.757),q,2.64,2.813);
    saltHeap(m.at(-6.962,0,1.762),q,2.198,2.244);
    salina(m.at(2.489,0,2.227,.097),q,4.529,2.746,0xf57d6a);
    outcrop(m.at(7.145,0,-3.49,.18),q,1.359,2.852,3);
  }

  function flats(m,q,i,world){
    const pad=bank(m.at(0,0,0,[.074,.146,-.182,.243,-.128][i]),q,world,
      [13.462,13.563,13.624,13.892,13.212][i],[10.113,11.372,10.398,10.432,9.282][i],
      [1.58,1.974,1.132,1.892,2.381][i],true);
    [reef,pump,shallows,harvest,crane][i](pad,q,world);
  }

  atlas.add("salt",{main:saltworks,shore:flats,barrier:saltBlocks,emblem:crystal,
    view:{distance:71,x:5.27}});
})();
