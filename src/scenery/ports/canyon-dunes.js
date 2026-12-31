(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { TAU, M, stream, tint, mix, forms: { orb, ring } } = k;
  const { atlas, both, ashlar, rubble, stucco, tile, face, ledge, arch, adult, flag } = k.shore;
  const { PI, sin, cos, abs } = Math;
  const rock = 0xc45d33, rust = 0x993d27, ochre = 0xf0ac67, lime = 0xffdd9b;
  const bronze = 0xaf681e, gold = 0xfcb634, gilt = 0xffdd6b, iron = 0x44332f;
  const cedar = 0x78422c, pine = 0xb66e3c, shade = 0x251d25, ivory = 0xfff0cc;
  const lagoon = 0x008d8c, lapis = 0x154067, sea = 0x1ac8b7, scarlet = 0xc93918;

  // A continuous tapered casting. Cross sections follow the average tangent
  // at each joint, including the tight return bends in the pottery handles.
  function casting(m, path, color, mat = M.metal, n = 7) {
    const rows = path.map(([x, y, z, r, c = color], j) => {
      const a = path[j - 1] || path[j], b = path[j + 1] || path[j];
      const u = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const v = Math.atan2(b[2] - a[2], Math.hypot(b[1] - a[1], b[0] - a[0]));
      return Array.from({ length: n }, (_, i) => {
        const d = TAU * i / n, p = r * cos(d), h = r * sin(d);
        return [x + p*sin(u) - h*cos(u)*sin(v), y - p*cos(u) - h*sin(u)*sin(v), z + h*cos(v), c];
      });
    });
    m.skin(rows, mat);
    const [x, y, z, , c = color] = path.at(-1);
    m.cap(rows.at(-1), [x, y, z, c], mat);
  }

  // Elliptical sections share a fracture map. Narrow ledges protrude from
  // softer, recessed beds, and the laminae dip together through each stack.
  function strata(m, q, r, h, depth, beds, n, level = false) {
    const phase = q(0, TAU);
    const cuts = Array.from({length: n}, (_, i) => {
      const a = TAU * (i + q(-.21, .21)) / n, w = level ? .034 : .081;
      const d = 1 + w * (.53 * sin(3*a + phase) + .43 * cos(5*a) + q(-.84, .57));
      return [cos(a)*d, sin(a)*d, (sin(a+phase)*.71 + q(-.28,.28)) * (level ? .065 : .049)];
    });
    const layers = beds.map(([y, w, c, dx = 0], j) => cuts.map(([x, z, dip]) => {
      const dry = level && j === beds.length - 1;
      const l = w * q(level ? .987 : .947, level ? 1.012 : 1.036);
      return [r*(l*x+dx), h*(dry || !j ? y : y+dip+q(-.004,.004)),
        depth*l*z, tint(c, q(.84,1.083))];
    }));
    m.skin(layers, M.rock, false);
    const [y, , col, dx = 0] = beds.at(-1);
    m.cap(layers.at(-1), [dx*r, y*h, 0, col], M.rock);
    return layers;
  }

  function hoodoo(m, q, r, h, lean = .09, n = 14) {
    const cap = q(.8, 1.03), neck = q(.29,.48), seam = q(.39,.58);
    strata(m, q, r, h, r*q(.71,.95), [
      [-.14, 1.14, rust], [.12,.78,rock], [.19,.76,0xe08852], [.215,.66,0xbb5935],
      [seam-.071,.51,0xdc763d,lean*.41], [seam,.58,ochre,lean*.51],
      [seam+.044,.54,0x913426,lean*.59], [seam+.091,.46,rock,lean*.67],
      [.819,neck,0xc45c31,lean], [.849,neck+.047,0x742f25,lean],
      [.875,cap*.95,0xb74929,lean], [.934,cap,ochre,lean], [1,cap*.79,0xefaf6d,lean],
    ], n);
  }

  function mesa(m, q, world, large) {
    const h = large ? 4.12 : 1.87, r = large ? 19.45 : 13.42, d = large ? 14.4 : 11.02;
    const ring = strata(m,q,r,h,d,[
      [large ? -1.6 : -2.37,1.03,0x692e24],[.021,1,0x98452c],[.182,.978,0xc9653b],
      [.262,.964,ochre],[.304,.982,0x943921],[.403,.954,0xbf5531],[.727,.916,0x923629],
      [.816,.951,rock],[.862,.958,ochre],[.948,.941,0xd97540],[1,.889,0xdf9457],
    ], large ? 52 : 30,true);
    world.shoreline(m, ring[1], r, 1);
    for (let i=0; i<(large ? 31 : 15); i++) {
      const a=i*2.4, x=cos(a), z=sin(a), size=q(.37,large ? 1.31 : .98);
      const f=m.at(r*.953*x,-.23,d*.953*z,a);
      f.turn([[-4.18,size*1.6,rust],[size*.44,size*1.24,rock],
        [size*.94,size*.77,ochre,.11,.08,.69]],6,M.rock,false);
    }
    return m.at(0,h,0);
  }

  // The shaded seam along each blue agave blade doubles back at the tip.
  function agave(m,q,h,flower=false) {
    for(let i=0;i<17;i++) {
      const a=i*2.4, f=i/17, len=h*(1-f*.82)*q(.84,1.16);
      const y=h*(.25+.84*f)*q(.88,1.12), w=h*q(.09,.17)*(1-f*.52);
      const p=(u,v,t)=>[cos(a)*u-sin(a)*v,t,sin(a)*u+cos(a)*v];
      const b=p(.02,0,-.076), c=p(len*.51,0,y*.46), tip=p(len,0,y);
      const leaf=mix(0x356142,0x9db861,f);
      for(const s of both) {
        const t=p(len*.47,s*w,y*.611);
        m.tri(b,c,t,tint(leaf,s>0?.81:1),50);
        m.tri(t,c,tip,tint(leaf,s>0?1:1.24),50);
      }
    }
    if(!flower)return;
    const y=h*2.63;
    m.rod([0,.31,0],[.19,y,0],.061,.026,0x827433,M.wood,5);
    for(let i=0;i<7;i++) {
      const a=i*2.4, x=h*.26*cos(a)+.19,z=h*.26*sin(a),d=y*(.67+i*.053);
      m.rod([.13,d,0],[x,d+.26,z],.04,.025,0x728337,M.wood,4);
      m.rod([x,d+.21,z],[x,d+.61,z],.153,.047,i%2?0xf9b125:0xfa6726,M.leaf,5,true);
    }
  }

  function cactus(m,q,h) {
    const r=h*.071, skin=0x5d823b, rib=0x96a83b;
    const finger=(x,y,d,w)=>{
      const p=m.at(x,y,0);
      p.turn([[-.17,w*.94,0x3e5b35],[d-w,w,skin],[d-.21*w,w*.79,rib],[d,.35*w,rib]],9,50);
      for(let j=0;j<7;j++){
        const a=j*TAU/7,u=cos(a)*w,v=sin(a)*w;
        p.rod([u*.91,.06,v*.91],[u,d-.8*w,v],.038,.036,j%2?0x35543a:rib,M.leaf,3);
      }
      p.rod([.12*w,d-.064,0],[.16*w,d+.14,0],.07,.127,0xec4337,M.leaf,5,true);
    };
    finger(0,0,h,r);
    for(const s of both) {
      const x=s*h*q(.192,.253), y=q(.27,.53)*h;
      casting(m,[[0,y,0,r*.78],[.66*x,y+.037,0,r*.75],[x,y+.42,0,r*.7]],skin,50);
      finger(x,y+.317,h*q(.16,.36),r*.719);
    }
  }

  // Place voussoirs around a real through opening. Each span includes the
  // soffit, the rear arch and the two solid piers but no painted-in doorway.
  function vault(m,r,spring,high,half,depth,wall,stone,n=14) {
    const p=(i,w,z)=>[w*cos(i*PI/n),spring+w*sin(i*PI/n),z];
    for(const s of both) {
      m.box(s*(r+half)/2,high/2,0,half-r,high,depth,wall,ashlar);
      const face=m.at(0,0,depth*.5);
      const count=Math.ceil(spring/.61);
      for(let j=0;j<count;j++){
        face.box(s*(r+.196),(j+.5)*spring/count,.061,.423,spring/count-.026,.37,
          tint(stone,j%2?1:.86),ashlar);
      }
    }
    const z=depth*.5;
    for(let i=0;i<n;i++) {
      const t=p(i,r,z),u=p(i+1,r,z),c=tint(stone,i%2?.81:1);
      const w=r+(i===n/2 || i+1===n/2 ? .65 : .46);
      const a=p(i,r,z+.237), b=p(i+1,r,z+.237), l=p(i,w,z+.237), h=p(i+1,w,z+.237);
      m.quad(u,t,[t[0],high,z],[u[0],high,z],wall,ashlar);
      m.quad(p(i,r,-z),p(i+1,r,-z),[u[0],high,-z],[t[0],high,-z],wall,ashlar);
      m.quad(a,b,p(i+1,r,-z),p(i,r,-z),tint(wall,.58),rubble);
      m.quad(a,l,h,b,c,ashlar);
      m.quad(l,p(i,w,z),p(i+1,w,z),h,tint(c,.87),ashlar);
    }
    m.box(0,high+.057,0,half*2+.21,.166,depth+.46,stone,ashlar);
  }

  function merlons(m,span,n,height=1.37) {
    m.box(0,.211,0,span,.49,1.05,ochre,ashlar);
    for(let j=0;j<n;j++){
      const x=span*((j+.5)/n-.5), w=span*.598/n;
      m.box(x,height*.5+.36,0,w,height,.956,rock,ashlar);
      m.box(x,height+.389,0,w+.124,.166,1.097,lime,ashlar);
      face(m,x,.39+height*.48,.496,.136,height*.61,shade);
      m.box(x,-.314,.046,w*.457,.711,1.14,rust,rubble);
    }
  }

  function arrowLoop(m,x,y,h) {
    face(m,x,y,.027,.328,h,shade);
    for(const s of both)ledge(m,x+.227*s,y,.005,.139,h+.11,.108,0xa03b20,ashlar);
    ledge(m,x,y-.5*h-.037,0,.802,.171,.22,ochre,ashlar);
    ledge(m,x,y+.5*h+.072,0,.801,.184,.174,lime,ashlar);
  }

  function pennon(m,w,h,body) {
    m.rod([-.64*w,.08,.14],[.64*w,.08,.14],.101,.093,bronze,M.metal,6,true);
    const f=(t,u)=>[w*t,h*(-u+.177*abs(t)*u),.169+.086*sin(8*t+1.6*u)+.079*u];
    for(let j=0;j<10;j++){
      const a=j*.1-.5,b=a+.1;
      for(let i=0;i<6;i++) {
        const u=i/6,v=u+1/6;
        m.quad(f(a,v),f(b,v),f(b,u),f(a,u),j===0||j===9||i===5?gold:body,M.fabric);
      }
    }
    m.quad([0,-h*.23,.47],[w*.32,-h*.484,.47],[0,-h*.734,.47],
      [-w*.32,-h*.484,.47],gilt,M.paint);
    m.quad([0,-h*.344,.48],[w*.164,-h*.484,.48],[0,-h*.623,.48],[-w*.164,-h*.484,.48],rust,M.paint);
  }

  function bastion(m,h,r,front) {
    const n=front?14:10, z=r*cos(PI/n);
    m.turn([[-1.5,r*1.18,0x84351f],[1.41,r*1.11,0xac5234],[h*.29,r,0xea985a],
      [h*.33,r*1.041,ochre],[h*.35,r,0xbb4f29]],n,rubble,false,false,PI/n);
    m.turn([[h*.35,r,0xc65a30],[h*.68,r,0xd97436],[h*.7,r*1.025,ochre],
      [h*.73,r,0xb43e22],[h-.98,r,0xcc6337],[h-.57,r*1.107,ochre],[h,r*1.119,0xd57842]],
      n,ashlar,false,true,PI/n);
    for(let j=0;j<n;j++) {
      const f=m.at(0,0,0,j*TAU/n).at(0,0,z);
      if(front && !j)pennon(f.at(0,h-2.013,.028),1.96,9.3,lagoon);
      else {
        arrowLoop(f,0,h*.519,1.539);
        if(front && j%2===0)arch(f,0,h*.746,.032,1.12,2.218,lime,shade,.17,.16,7);
        else arrowLoop(f,0,h*.811,.91);
      }
      f.box(0,h-1.153,.192,.513,1.09,.697,rust,rubble);
      f.box(0,h-.914,.391,.676,.351,.648,ochre,ashlar);
      const edge=z*.058;
      f.box(0,h+.282,edge,r*2.23*sin(PI/n),.573,.81,ochre,ashlar);
      f.box(0,h+1.098,edge,r*1.47*sin(PI/n),1.31,.971,rock,ashlar);
      f.box(0,h+1.836,edge,r*1.61*sin(PI/n),.181,1.095,lime,ashlar);
      face(f,0,h+1.118,edge+.497,.141,.789,shade);
    }
    if(front) {
      flag(m.at(0,h,.17,.26),7.44,4.96,[0x008083,0xffcb43,0x008083]);
      adult(m.at(1.05,h,z-.81,.09),1.77,0x196471);
    }
  }

  function keep(m,world) {
    m.box(0,8.76,0,13.43,17.92,10.36,0xc86135,ashlar);
    m.box(0,18.48,0,12.76,2.4,9.98,0xe3874a,stucco);
    for(const y of [5.14,12.07,16.33,17.49,19.74]){
      m.box(0,y,0,13.84,.39,10.63,y===16.33?rust:ochre,ashlar);
    }
    for(let i=0;i<4;i++) {
      const f=m.at(0,0,0,i*PI/2).at(0,0,i%2?6.72:5.19);
      const n=i%2?2:3;
      for(let j=-n;j<=n;j++){
        const x=j*1.78;
        if(!i && j===0)arch(f,0,.03,.021,3.54,5.47,lime,shade,.36,.296,14);
        if(i||abs(j)>1)arrowLoop(f,x,3.12,1.56);
        if(j%2===0)arrowLoop(f,x,9.22,1.71);
        arch(f,x,13.11,.023,1.196,2.76,lime,0x42322b,.193,.173,7);
        face(f,x,14.01,.077,.096,1.784,bronze);
        face(f,x,14.41,.095,1.14,.095,bronze);
        f.box(x,17.039,.137,.24,.629,.672,rust,rubble);
        ledge(f,x,18.45,-.228,.646,.738,.094,shade);
      }
      merlons(f.at(0,19.92,-.31),i%2?8.86:13.33,i%2?5:7);
    }

    // Open belfry with a cast lip, pivoting bell, clapper and timber axle.
    const b=m.at(0,19.89,-.389);
    vault(b,2.04,3.17,6.63,3.38,4.78,rock,lime);
    b.rod([-2.36,4.06,0],[2.36,4.06,0],.144,.156,iron,M.metal,7);
    const bell=world.move(b.at(0,4.06,0),t=>[0,0,0,0,.59*sin(1.81*t)]);
    bell.box(0,-.091,0,2.84,.412,.426,cedar,M.wood);
    bell.turn([[-2.75,1.309,bronze],[-2.644,1.357,gilt],[-2.394,1.037,bronze],
      [-1.724,.813,gold],[-.771,.711,bronze],[-.631,.598,gilt],[-.411,.24,gold],[-.21,.2,bronze]],19,M.metal);
    bell.rod([0,-1.03,0],[0,-3.04,0],.059,.118,shade,M.metal,6);
    orb(bell,0,-3.02,0,.226,.29,bronze,M.metal);
    for(const s of both) {
      const f=b.at(0,0,0,s*PI/2);
      for(const x of [-.89,.89])arch(f,x,1.43,3.394,1.069,3.65,ochre,shade);
      b.box(s*2.88,6.6,0,.724,1.49,5.09,ochre,ashlar);
    }
    for(let i=0;i<4;i++)b.box(0,6.937+i*.43,0,7.53-i*1.58,.44,5.52-i*.912,
      i%2?rust:rock,tile);
    flag(b.at(0,8.57,0),5.41,4.68,[0x008983,gilt,scarlet]);
  }

  function barbican(m,world) {
    vault(m,3.56,4.32,12.66,8.41,4.89,0xc45c33,lime,22);
    const front=m.at(0,0,2.456);
    for(const s of both){
      const f=front.at(s*5.09,0,0);
      f.box(0,4.411,.16,1.16,8.82,.81,rust,ashlar);
      f.box(0,1.13,.263,1.581,2.41,1.08,rock,rubble);
      f.box(0,8.94,.26,1.546,.471,1.037,ochre,ashlar);
      f.box(0,9.51,.324,.86,.756,.759,lagoon,tile);
      f.rod([0,5.56,.281],[0,6.28,1.16],.116,.097,bronze,M.metal,6);
      f.at(0,6.24,1.16).turn([[0,.37,bronze],[.19,.47,gold],[1.04,.331,0xffbb4e],
        [1.32,.113,gilt]],8,M.light);
    }
    ledge(front,0,9.33,0,9.68,.46,.566,lime,ashlar);
    for(let i=-3;i<=3;i++){
      const x=i*1.77;
      const frame=front.at(x,0,0);
      arch(frame,0,9.73,.014,1.217,2.041,ochre,shade,.229,.147,8);
      frame.box(0,10.524,.061,.071,1.62,.091,bronze,M.metal);
      frame.box(0,10.654,.093,1.151,.081,.097,bronze,M.metal);
      frame.box(0,12.346,.243,.36,.556,.71,0x894026,M.wood);
    }
    merlons(front.at(0,12.826,-.126),14.127,9);
    ledge(front,0,8.766,0,2.63,.93,.352,rust,ashlar);
    for(let i=-1;i<=1;i++) {
      const x=i*.82;
      front.quad([x-.38,8.72,.38],[x,8.38,.38],[x+.38,8.72,.38],[x,9.07,.38],i?sea:gilt,M.metal);
    }
    // A counterweighted iron portcullis runs in the grooves behind the arch.
    const grille=world.move(m.at(0,0,1.628),t=>[0,.13+3.99*(.5+.5*cos(.489*t)),0]);
    for(let j=-6;j<=6;j++){
      const x=j*.539;
      grille.box(x,4.19,0,.149,7.622,.178,cedar,M.wood);
      grille.rod([x,.693,0],[x,0,0],.157,.016,iron,M.metal,5,true);
      for(let i=0;i<5;i++){
        grille.rod([x,1.21+i*1.42,.09],[x,1.21+i*1.42,.214],.078,.062,bronze,M.metal,5,true);
      }
    }
    for(let i=0;i<5;i++)grille.box(0,1.21+i*1.42,.119,7.199,.178,.121,iron,M.metal);
    for(const s of both) {
      // The wooden gates stand open inside the passage.
      const door=m.at(3.43*s,0,1.08,-s*1.363);
      door.box(-s*1.743,3.07,0,3.484,6.14,.242,cedar,M.wood);
      for(let j=0;j<10;j++)door.box(-s*(.193+j*.341),3.037,.134,.32,5.971,.083,
        tint(pine,.69+.26*cos(j*2.4)),M.wood);
      for(const h of [.72,2.86,5.61])door.box(-s*1.728,h,.171,3.289,.216,.139,iron,M.metal);
    }
  }

  function fortress(m,q,world) {
    const stone=mesa(m.at(0,0,-1.51),q,world,true), f=stone.at(0,0,1.51);
    keep(f.at(0,0,-5.22),world);
    for(const s of both) {
      const wall=f.at(s*10.83,0,-1.67,s*PI/2);
      wall.box(0,5.311,0,10.38,11.641,2.46,0xca6033,ashlar);
      wall.box(0,3.87,0,10.63,.42,2.73,ochre,ashlar);
      merlons(wall.at(0,11.114,.864),9.46,5);
      for(let j=-2;j<=2;j++)arrowLoop(wall.at(0,0,1.231),j*1.439,8.27,1.731);
      bastion(f.at(s*10.41,0,3.662),s>0?16.83:18.79,4.34,true);
      bastion(f.at(s*10.18,0,-6.27),s>0?14.71:13.726,3.21,false);
      agave(f.at(s*6.79,-.08,8.61),q,1.39,true);
      cactus(f.at(s*14.37,-.133,-2.61,s*.43),q,5.4);
      for(let i=0;i<3;i++)agave(f.at(s*(4.17+i*1.22),-.129,8.776-i*.31),q,q(.64,1.16));
    }
    barbican(f.at(0,0,4.63),world);
    // Bridge timbers descend to the landing, with a chain on each side.
    const landing=m.at(0,0,10.48);
    for(let i=0;i<29;i++){
      const t=i/28;
      landing.box(0,4.001-2.79*t,.331*i,5.576,.244,.348,tint(pine,q(.69,1.116)),M.wood);
    }
    landing.box(0,1.137,10.009,6.57,.412,1.531,cedar,M.wood);
    for(const s of both){
      const x=2.576*s;
      landing.rod([x,3.779,0],[x,.98,9.534],.213,.21,cedar,M.wood,6);
      for(let i=0;i<=4;i++){
        const t=i/4,z=9.27*t,y=4.967-2.79*t;
        landing.rod([x,-1.84,z],[x,y,z],.188,.141,cedar,M.wood,7,true);
        landing.rod([x,y-.234,z],[x,y-.049,z],.154,.154,bronze,M.metal,7);
      }
      landing.rod([x,4.91,0],[x,2.121,9.272],.079,.077,cedar,M.wood,6);
      const p=u=>[x+s*.149,9.69-7.63*u-1.08*sin(u*PI),-3.1+12.37*u];
      for(let j=0;j<14;j++)landing.rod(p(j/14),p((j+1)/14),.071,.071,iron,M.metal,5);
      adult(f.at(s*3.59,.01,8.86,s*.74),1.81,s>0?0xc34a2c:lagoon);
    }
    adult(landing.at(.513,1.344,9.984,.71),1.75,0x257777);
  }

  function condor(m) {
    const feather=0x382530;
    m.turn([[-.17,.109,feather,0,0,2.5],[0,.223,feather,0,0,3.163],
      [.17,.101,feather,0,0,2.67]],7,M.matte);
    orb(m,0,.116,.596,.137,.167,0xffe6c6,M.matte,1.21,6);
    m.rod([0,.146,.724],[0,.056,.994],.097,.031,ochre,M.matte,5,true);
    for(const s of both){
      const root=[0,.031,.298], tip=[1.91*s,.242,.219], wrist=[1.08*s,.336,.456];
      m.tri(root,wrist,[s*.781,.192,-.416],feather);
      m.quad(root,[s*.781,.192,-.416],[s*.493,.096,-.567],[0,.034,-.48],feather);
      m.quad(wrist,tip,[s*1.671,.193,-.213],[s*.781,.192,-.416],ivory);
      for(let i=0;i<6;i++)m.tri([1.37*s,.231,.324-i*.096],[s*1.41,.22,.123-i*.096],
        [s*(2.103+.285*sin(i*.81)),.264-.02*i,.217-i*.179],feather);
      m.tri([0,.06,-.416],[.264*s,0,-1.02],[0,.02,-.938],feather);
    }
  }

  function naturalSpan(m,q){
    // Wind and flash floods have cut away the inside of a tilted caprock.
    const row=(t,d,y,z,c)=>[(t-.5)*12.81,(11.97-.76*t-d*(3.28+3.79*(2*t-1)**2))*1.021+y,z,c];
    const sections=[];
    for(let i=0;i<=22;i++){
      const t=i/22,n=q(-.16,.13),l=q(.869,1.128);
      sections.push([row(t,0,.14+n,1.36*l,ochre),row(t,.24,n,1.63*l,rock),
        row(t,.31,n,1.48*l,rust),row(t,.48,n,1.41*l,0xc36a3a),row(t,.86,n,1.034*l,rust),
        row(t,1,n,.244*l,0x732f26),row(t,.98,n,-1.36*l,rust),row(t,.47,n,-1.53*l,rock),
        row(t,.13,n,-1.61*l,ochre),row(t,0,n,-.812*l,ochre)]);
    }
    m.skin(sections,M.rock,false);
  }

  function footbridge(m,q) {
    const p=(u,y,s)=>[u*13.8-6.9,9.63-1.71*sin(PI*u)+y,.779*s];
    for(let j=0;j<34;j++){
      const x=(j+.5)/34;
      m.box(...p(x,0,0),.396,.207,1.82,tint(pine,q(.68,1.14)),M.wood);
    }
    for(const s of both) {
      for(let j=0;j<=12;j++){
        const t=j/12;
        m.rod(p(t,-.173,s),p(t,1.21,s),.061,.051,cedar,M.wood,5);
        if(!j)continue;
        for(const y of [-.116,1.167])m.rod(p(t,y,s),p(t-1/12,y,s),.082,.082,iron,M.fabric,5);
      }
      adult(m.at(...p(.5+.13*s,.097,.23*s),s*.88),1.74,s>0?scarlet:lapis);
    }
  }

  function quarry(m,world,q) {
    for(const s of both){
      const x=1.81*s;
      m.rod([x,0,-1.67],[x,6.41,0],.223,.171,cedar,M.wood,6);
      m.rod([x,0,1.82],[x,6.41,0],.223,.161,pine,M.wood,6);
      m.box(x,4.37,.07,.29,.26,1.446,cedar,M.wood);
      m.rod([x,5.67,0],[x,8.82,3.31],.201,.146,pine,M.wood,6);
      m.rod([x,1.31,1.569],[x,8.33,2.71],.167,.151,cedar,M.wood,5);
    }
    m.rod([-2.19,8.61,3.11],[2.19,8.61,3.11],.19,.21,iron,M.metal,6,true);
    m.rod([-1.96,5.72,0],[1.96,5.72,0],.56,.56,cedar,M.wood,9,true);
    m.rod([0,5.91,-.44],[0,8.93,2.81],.064,.064,iron,M.metal,5);
    m.rod([-.39,8.62,3.14],[.39,8.62,3.14],.45,.45,bronze,M.metal,8,true);
    // Swing about the point where the hoist line leaves the high pulley.
    const sling=world.move(m.at(0,8.61,3.551),t=>[0,0,0,0,.043*sin(t*1.46),.226*sin(t*1.313)]);
    const bucket=sling.at(0,-7.21,0);
    bucket.turn([[0,.619,iron],[.14,.659,cedar],[1.04,.792,pine],[1.171,.811,iron]],9,M.wood,false);
    for(const s of both)bucket.rod([s*.709,1.03,0],[0,2.03,0],.059,.059,iron,M.metal,5);
    sling.rod([0,0,0],[0,-5.19,0],.038,.038,iron,M.metal,5);
    for(let j=0;j<3;j++)m.box(-2.87,.609,j*1.381-1.08,1.33,1.21,1.27,tint(pine,q(.81,1.17)),M.wood);
    adult(m.at(2.73,0,-.212,-.817),1.72,0x196981);
  }

  function pueblo(m,q) {
    for(let i=0;i<3;i++){
      const b=m.at(i===2 ? -2.12 : (i-.5)*5.894, i===2?3.77:0, i===2?-1.27:0);
      b.box(0,1.81,0,5.93,3.8,5.62,i?0xc37848:0xe2924c,stucco);
      b.box(0,3.751,0,6.11,.194,5.91,lime,ashlar);
      for(let j=0;j<4;j++){
        const f=b.at(0,0,0,j*PI/2).at(0,0,j%2?2.978:2.821);
        for(let l=-3;l<=3;l++){
          f.rod([l*.79,3.341,-.18],[l*.79,3.349,.419],.117,.12,cedar,M.wood,6,true);
        }
        f.box(0,4.063,0,5.773,.571,.197,ochre,stucco);
        for(const x of [-1.483,1.484]){
          const door=j===0&&x<0;
          face(f,x,door?1.193:1.817,.021,1.22,door?2.43:1.201,shade);
          ledge(f,x,2.489,.022,1.712,.181,.22,cedar,M.wood);
          if(!door)ledge(f,x,1.156,.027,1.528,.147,.253,lime,ashlar);
        }
      }
    }
    const l=m.at(2.274,0,4.47);
    for(const s of both)l.rod([s*.418,0,0],[s*.418,5.881,-2.047],.097,.089,cedar,M.wood,5);
    for(let i=0;i<13;i++)l.box(0,.27+i*.394,-.101-i*.138,.921,.127,.148,tint(pine,q(.77,1.139)),M.wood);
    adult(m.at(1.038,0,3.21,.372),1.649,lagoon);
    adult(m.at(1.732,3.862,.64,.817),1.81,scarlet);
  }

  function canyonShore(m,q,i,world) {
    const f=mesa(m,q,world,false);
    const stack=(x,z,r,h,s)=>hoodoo(f.at(x,-.097,z),q,r,h,s);
    if(i===0) {
      naturalSpan(f.at(0,0,-1.62),q);
      stack(-6.19,-1.48,3.79,14.31,.04);
      stack(6.34,-1.7,3.93,13.69,-.105);
      stack(-2.39,-5.66,2.026,7.079,-.26);
      cactus(f.at(2.83,0,4.479),q,3.78);
      const bird=world.move(f,t=>[9.712*sin(.42*t),14.678+.604*sin(.741*t),7.83*cos(.42*t),
        .42*t+PI/2,.037*cos(t),-.264]);
      condor(bird);
    }else if(i===1){
      stack(-5.84,-1.973,3.56,15.87,.13);
      stack(-1.831,-4.78,2.641,10.529,.219);
      stack(3.21,-4.423,2.871,7.107,.11);
      quarry(f.at(3.854,0,2.149,-.167),world,q);
      cactus(f.at(-7.12,0,2.917),q,3.531);
    }else if(i===2){
      for(const [x,z,r,h,s] of [[-6.46,-3,2.51,7.77,-.27],[-2.526,-2.726,3.12,11.86,-.227],
        [2.28,-2.41,3.341,16.04,.18],[6.88,-1.63,2.85,10.54,.21]])stack(x,z,r,h,s);
      for(const [x,z,h] of [[-7.03,1.83,5.61],[-4.33,4.771,3.51],[-2.82,1.78,7.11],
        [2.23,3.257,4.11],[6.147,3.419,6.27]])cactus(f.at(x,0,z,q(-.61,.71)),q,h);
    }else if(i===3){
      stack(-7.247,-1.54,3.125,14.33,-.176);
      stack(5.413,-4.815,3.432,12.41,.03);
      pueblo(f.at(.89,0,.916,-.186),q);
    }else{
      stack(-7.881,-1.719,3.116,10.22,-.191);
      stack(7.84,-1.864,3.56,10.66,.111);
      stack(3.37,-5.032,2.278,15.888,.233);
      stack(-6.174,3.18,2.143,5.811,.118);
      footbridge(f.at(0,0,-1.82),q);
      flag(f.at(-7.38,9.82,-2.636),4.09,2.66,[lagoon,gilt]);
    }
    for(let j=0;j<8;j++){
      const x=(j-3.5)*2.093, z=7.36-.053*x*x+q(-.47,.37);
      agave(f.at(x,-.08,z),q,q(.674,1.719),j%4===0);
    }
  }

  function sandstone(m){
    const q=stream(457);
    for(const [x,z,h,r,s] of [[-2.96,0,5.83,1.937,-.19],[2.86,-.53,4.21,1.93,.017],[0,.331,8.48,2.64,.173]]){
      strata(m.at(x,0,z),q,r,h,r*.91,[[0,1,rust],[.16,.937,rock],[.24,.963,ochre],
        [.26,.914,0xb64928],[.496,.866,rock,s*.46],[.516,.871,0xeca563,s*.47],
        [.562,.723,rust,s*.491],[.879,.604,0xbf4b21,s],[.919,.746,0xf69a48,s],
        [.964,.738,0xc45d33,s],[1,.641,0xffcb79,s]],13);
    }
  }

  function bison(m){
    const fur=0x5c2d1f, dark=0x351e1c, horn=0xebc089;
    m.turn([[.231,.266,dark,0,.797],[1.551,1.55,fur,0,.637],[3.3,2.247,0x6a371c,0,.489],
      [5.631,2.913,fur,0,.132],[6.681,2.948,0x7f4924],[7.512,2.341,0x975f38],
      [7.95,.961,0xb87d4a]],14,M.matte);
    m.turn([[1.701,1.018,dark,0,2.412,.69],[2.067,1.513,dark,0,2.814,.757],
      [2.972,1.652,0x916145,0,2.541,.861],[3.446,1.41,0x905336,0,2.112,.817],
      [5.291,1.151,fur,0,1.88,.919]],12,M.matte);
    for(const s of both){
      casting(m,[[s*2.39,5.837,.14,.83,bronze],[s*3.48,6.061,.12,.646,horn],
        [s*4.211,6.572,.189,.499,ivory],[s*4.631,7.41,.372,.348,ivory],
        [s*4.643,8.262,.622,.197,horn],[s*4.389,9.109,1.023,.022,dark]],horn,M.matte,9);
      casting(m,[[s*2.241,5.11,.183,.47],[s*3.042,5.129,.49,.517],
        [s*3.895,4.684,.78,.12]],fur,M.matte);
      orb(m,s*1.454,4.824,2.341,.378,.321,0xffbb4a,M.paint,.877,7);
      orb(m,s*1.436,4.78,2.609,.196,.223,0x160f0c,M.matte,.88,6);
      m.rod([s*1.505,4.852,2.718],[s*1.505,4.852,2.781],.049,.042,ivory,M.paint,5,true);
      m.rod([s*1.013,5.11,2.642],[s*2.31,5.599,2.073],.319,.111,dark,M.matte,7,true);
      orb(m,s*.779,2.647,3.531,.382,.217,dark,M.matte,.551,7);
      for(let j=0;j<5;j++){
        const x=s*(2.1-.33*j);
        casting(m,[[x,4.341-j*.451,1.29,.513],[1.16*x,3.391-j*.471,1.664,.459],
          [x,2.176-j*.53,1.73,.029]],j%2?0xa35b2c:fur,M.matte,5);
      }
    }
    for(let j=-4;j<=4;j++){
      const x=j*.478;
      casting(m,[[x*.747,7.751,1.13,.53],[x,6.684,2.743-.148*abs(j),.497],
        [x,5.278+.191*abs(j),3.075-.189*abs(j),.073]],j%2?0xaf6939:fur,M.matte,5);
    }
    casting(m,[[-1.064,2.168,3.532,.052],[0,2.081,3.913,.06],[1.064,2.168,3.532,.052]],dark,M.matte,5);
  }

  atlas.add("canyon", {
    main: fortress, shore: canyonShore, emblem: bison, barrier: sandstone,
    view: { distance: 65, x: 3.65 }
  });

  // Golden Dunes. A wind-bent date palm, with a scarred trunk, drooping
  // fruit and folded leaves. Each pinna grows out of the curving rachis.
  function datePalm(m,q,h,near=false) {
    const lean=q(.059,.129), bark=0x9b682e;
    const trunk=t=>[h*t,.307-.116*t,tint(bark,.83+t*.3),h*lean*t*(2-t),0];
    m.turn([trunk(-.086),trunk(.269),trunk(.553),trunk(.844),trunk(1)],7,M.wood);
    const scars=near?13:10;
    for(let i=1;i<scars;i++){
      const t=i/scars,[y,r,,x]=trunk(t);
      m.turn([[y,r+.01,cedar,x],[y+.123,r+.047,pine,x]],6,M.wood,false,false);
    }
    const crown=m.at(h*lean,h,0);
    crown.turn([[-.537,.231,bark],[-.18,.464,0x684d27],[.511,.174,0x789836]],7,M.wood);
    for(let j=0;j<(near?16:12);j++) {
      const a=j*2.4, r=h*q(.329,.467), lift=(j%3)*.214-.223;
      const leaf=mix(0x356220,0x81ae3e,(j%3)*.448);
      const f=crown.at(0,0,0,a);
      const blade=(u,d,y)=>[d*r, r*(lift*u+.312*sin(PI*u)+y), r*u];
      for(let i=0;i<5;i++){
        const u=.2*i,v=u+.2,y=.043*sin(PI*(u+.079));
        for(const s of both) {
          const c=tint(leaf,q(.86,1.161));
          const w=(.059+y)*s;
          const root=blade(u,0,0),tip=blade(v,0,0);
          f.quad(root,tip,blade(v,w*.616,-.041),blade(u,w,-.057),c,50);
          if(i!==4){
            f.tri(root,tip,blade(u+.391,w*1.72,-.213),tint(c,.87),50);
            if(near)f.tri(blade(u+.132,0,.006),tip,blade(v+.211,w*1.244,-.137),tint(c,1.12),50);
          }
        }
      }
    }
    for(let i=0;i<3;i++){
      const f=crown.at(0,0,0,i*2.39);
      f.rod([0,.021,0],[0,-.483,.464],.05,.031,0x9d6727,M.wood,4);
      f.turn([[-1.114,.061,0x793f24,0,.542],[-.731,.216,0xdf7d22,0,.548],
        [-.462,.148,0xf4a12d,0,.469]],5,M.leaf);
    }
  }

  // Scalloped copper sheets run from the drum all the way to the finial.
  function onion(m,r,detailed) {
    const profile=[[-.041,.817,lapis],[.043,.889,sea],[.147,.966,lagoon],[.326,1,0x009d9b],
      [.56,.956,lagoon],[.744,.849,sea],[.911,.69,lagoon],[1.098,.431,0x009699],
      [1.207,.236,sea],[1.347,.073,lagoon]];
    const count=detailed?20:10;
    const rows=profile.map(([u,f,col])=>Array.from({length:3*count},(_,j)=>{
      const a=TAU*j/(3*count),w=r*f*(j%3?1:.969);
      return [cos(a)*w,u*r,sin(a)*w,tint(col,j%3?1:.63)];
    }));
    m.skin(rows,M.metal);
    for(let i=0;i<count;i++){
      const f=m.at(0,0,0,TAU*i/count);
      const p=([u,w])=>[.977*w*r,u*r,0];
      for(let j=1;j<profile.length;j++){
        f.rod(p(profile[j-1]),p(profile[j]),r*.016,r*.016,gold,M.metal,4);
      }
    }
    const a=1.347*r;
    m.turn([[a-.126,.121*r,bronze],[a+.013,.153*r,gold],[a+.147*r,.094*r,gilt],
      [a+.316*r,.034*r,gold]],10,M.metal);
    if(!detailed)return;
    const points=[];
    for(let j=0;j<=23;j++){
      const t=j/23,u=.756+4.77*t;
      points.push([.272*r*cos(u),a+r*(.586+.272*sin(u)),0,(.009+.078*sin(PI*t))*r,gold]);
    }
    casting(m,points,gold,M.metal,11);
    orb(m,.089*r,a+.593*r,0,.066*r,.066*r,gilt,M.metal,1,9);
  }

  function finial(m,h) {
    m.turn([[0,.56*h,bronze],[.073*h,.64*h,gilt],[.149*h,.479*h,gold],
      [.321*h,.42*h,lagoon],[.622*h,.267*h,sea],[h,.028*h,gold]],10,M.metal);
    orb(m,0,h,0,.041*h,.056*h,gilt,M.metal,1,6);
  }

  function minaret(m,h) {
    const foot=h*.149, cornice=h*.642;
    m.turn([[-.41,2.38,0xc1894e],[.712,2.34,ochre],[.812,2.13,ivory],
      [foot,2.067,ivory],[foot+.23,2.211,gold],[foot+.512,1.866,lapis],
      [cornice-1.837,1.33,ivory],[cornice-1.531,1.478,lagoon],[cornice-1.35,1.689,lapis],
      [cornice-.243,2.34,0xecc185],[cornice,2.419,ivory]],12,ashlar,false,true,PI/12);
    m.turn([[cornice,1.21,ochre],[cornice+.38,1.169,ivory],[h-.359,1.086,ivory],
      [h,1.452,lagoon]],8,stucco,false,true,PI/8);
    for(let i=0;i<12;i++){
      const f=m.at(0,0,0,i*TAU/12);
      const z=2.327*cos(PI/12);
      f.box(0,cornice+.5,z,1.241,.941,.116,lapis,M.paint);
      f.box(0,cornice+1.037,z,1.36,.134,.22,gold,M.metal);
      f.box(.58, cornice+.627,z,.17,1.264,.236,ivory,stucco);
      f.quad([-.38,cornice+.51,z+.088],[0,cornice+.133,z+.088],
        [.38,cornice+.51,z+.088],[0,cornice+.876,z+.088],sea,M.paint);
      f.rod([0,cornice-.14,2.29],[0,cornice-1.32,1.553],.153,.108,lime,M.matte,5,true);
      if(i%2===0) {
        arch(f,0,1.11,2.049,.732,2.717,ochre,lapis,.121,.121,5);
        // Slit windows follow the taper of the shaft.
        f.quad([-.183,foot+1.41,1.827],[.183,foot+1.41,1.827],[.176,cornice-2.67,1.383],
          [-.176,cornice-2.67,1.383],lapis,51);
      }
    }
    for(let i=0;i<8;i++){
      const f=m.at(0,cornice,0,i*PI/4);
      arch(f,0,1.617,1.094,.591,h-cornice-2.572,lime,lapis,.13,.11,5);
    }
    m.turn([[h-.031,1.48,gold],[h+.219,1.591,gilt],[h+.378,1.493,lapis]],12,M.metal);
    finial(m.at(0,h+.34,0),3.29);
  }

  // Blue ceramic inlays on the ivory spandrels sit behind an inset
  // pointed arch. A two-centre curve makes the apex a genuine cusp.
  function iwan(m,w,h,d,n=8) {
    const r=w*.5, spring=h-1.254*r;
    const stone=0xffe6a7;
    const curve=(s,i,t,z)=>{
      const a=Math.acos(.287/1.284)*i/n;
      return [s*r*(1.284*cos(a)-.287)*t,spring+1.284*r*sin(a)*t,z];
    };
    face(m,0,spring/2,.016,r*2,spring,0x1b2f3c,51);
    for(const s of both) {
      ledge(m,s*r*1.069,spring/2,0,.154*r,spring,d,lagoon,tile);
      ledge(m,s*r*1.184,spring/2,0,.078*r,spring,d+.044,stone,ashlar);
      const x=s*r*.997;
      m.quad([x,0,d],[x,spring,d],[x,spring,.012],[x,0,.012],0x384849);
      for(let i=0;i<n;i++){
        const a=curve(s,i,1,d),b=curve(s,i+1,1,d),c=curve(s,i+1,1.161,d),f=curve(s,i,1.161,d);
        m.quad(a,b,c,f,i%2?lagoon:stone,ashlar);
        m.quad(a,curve(s,i,1,.013),curve(s,i+1,1,.013),b,0x685239,ashlar);
        m.quad(c,curve(s,i+1,1.161,0),curve(s,i,1.161,0),f,bronze,M.matte);
        m.tri([0,spring,.013],curve(s,i,1,.013),curve(s,i+1,1,.013),0x1b2f3c,51);
      }
    }
    ledge(m,0,.073,0,2.533*r,.197,d+.107,stone,ashlar);
  }

  function rosette(m,x,y,z,r) {
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      const p=(u,t,l)=>[x+r*u*cos(a+t),y+r*u*sin(a+t),z+l];
      m.quad(p(.209,0,.036),p(.526,-.376,.051),p(1,0,0),p(.526,.376,.051),j%2?gold:sea,M.metal);
    }
    m.rod([x,y,z],[x,y,z+.089],r*.281,r*.214,gilt,M.metal,8,true);
  }

  function pendant(m,world,s) {
    const f=world.move(m,t=>[0,0,0,0,.087*cos(1.84*t+s),.248*sin(1.81*t+s)]);
    f.rod([0,0,0],[0,-1.114,0],.053,.046,bronze,M.metal,5);
    f.turn([[-3.18,.061,bronze],[-2.747,.487,bronze],[-2.642,.547,gold],[-2.514,.421,0xff9638],
      [-1.604,.437,0xffe993],[-1.553,.554,bronze],[-1.45,.584,gold],[-1.011,.089,bronze]],8,M.light,false);
    for(let j=0;j<8;j++) {
      const f1=f.at(0,0,0,j*PI/4);
      f1.rod([0,-2.62,.451],[0,-1.535,.463],.057,.054,bronze,M.metal,4);
    }
  }

  function palaceGate(m,world) {
    m.box(0,6.712,-.839,10.36,13.43,1.676,ivory,stucco);
    face(m,0,6.511,.012,9.383,13.031,lapis,tile);
    iwan(m.at(0,0,.021),6.87,10.827,1.041,12);
    for(const s of both) {
      const f=m.at(s*1.536,.113,.096);
      f.box(0,3.376,0,3.045,6.783,.127,cedar,M.wood);
      for(let j=-2;j<=2;j++) {
        const g=f.at(.577*j,0,.079);
        g.box(0,3.344,0,.541,6.692,.109,tint(pine,.689+.217*cos(j+s)),M.wood);
        for(let l=0;l<4;l++){
          g.rod([0,.674+l*1.782,.036],[0,.674+l*1.782,.184],.083,.073,gilt,M.metal,5,true);
        }
      }
      for(let l=0;l<4;l++)f.box(0,.676+l*1.781,.136,2.983,.134,.094,bronze,M.metal);
      ring(f,-s*1.134,3.471,.294,.311,.069,gold,M.metal,0,TAU,10);
      rosette(m,s*3.191,10.396,.061,1.206);
      const g=m.at(s*4.947,0,.33);
      g.turn([[0,.66,ochre],[.447,.722,lime],[.752,.519,gold],[1.313,.481,ivory],
        [11.314,.412,ivory],[11.523,.567,gold],[12.047,.79,lagoon],[12.341,.746,gilt]],10,ashlar);
      g.box(0,12.41,.84,.584,.517,2.611,bronze,M.wood);
      pendant(g.at(0,12.227,1.859),world,s);
    }
    rosette(m,0,8.398,.119,1.39);
    for(let i=0;i<3;i++)m.box(0,12.716+.429*i,-.449,10.95+i*.279,.421,3.39+i*.336,
      i===1?lagoon:gold,ashlar);
    for(let j=-5;j<=5;j++) {
      const g=m.at(.993*j,13.822,.817);
      g.box(0,.238,0,.736,.548,.78,ivory,stucco);
      g.turn([[.443,.491,ivory],[.627,.46,ochre],[1.269,.042,gilt]],4,ashlar,false,true,PI/4);
    }
  }

  function gallery(m,w,n) {
    const stride=w/n;
    for(let i=0;i<n;i++) {
      const x=(i+.5)*stride-w*.5;
      const f=m.at(x,0,0);
      iwan(f.at(0,.847,.057),stride*.623,3.349,.293,4);
      iwan(f.at(0,5.947,.057),stride*.624,3.181,.244,4);
      for(const y of [2.023,7.079]){
        face(f,0,y,.097,.083,2.127,bronze);
        face(f,0,y+.41,.103,stride*.596,.067,gold);
      }
      f.box(0,5.146,.626,stride,.28,1.278,ochre,ashlar);
      f.box(0,5.867,1.039,stride,.146,.19,gold,M.metal);
      for(let j=0;j<5;j++)f.box((j-2)*stride*.198,5.544,1.036,.092,.592,.121,lagoon,M.metal);
      f.box(0,10.655,.36,.427,.581,.874,bronze,M.wood);
      if(i%2===0)rosette(f,0,9.917,.093,.463);
    }
    for(let j=0;j<=n;j++){
      const f=m.at(j*stride-w*.5,0,.681);
      f.turn([[0,.344,ochre],[.719,.319,gilt],[.806,.229,ivory],[4.677,.213,ivory],
        [4.943,.319,lagoon],[5.075,.389,gold]],7,stucco);
    }
  }

  // A lateen sail has a convex cut along the leech and fullness between
  // its panels. The deck, canvas and crew pitch together on the water.
  function felucca(m,world,sail=ivory) {
    const f=world.move(m,t=>[.069*sin(t*.71),0,.237*sin(t*.447),.049*sin(t*.33)],
      {length:8.61, beam:2.41, draft:.53});
    const rows=[[-4.769,.071,1.538],[-4.146,.784,1.143],[-2.176,1.156,.737],
      [-.241,1.203,.701],[1.637,1.095,.804],[3.61,.628,1.161],[4.697,.047,1.951]];
    const hull=rows.map(([z,w,h])=>{
      const rake=(abs(z)/4.77)**6;
      return [[0,-.726+1.451*rake,z*.88,cedar],[-.673*w,-.47+1.32*rake,z*.928,cedar],
        [-.897*w,.036+.906*rake,z*.961,0x1b344a],[-w,h-.271,z,scarlet],[-w,h-.186,z,gilt],[-w,h,z,lapis],
        [w,h,z,lapis],[w,h-.186,z,gilt],[w,h-.271,z,scarlet],[.897*w,.036+.906*rake,z*.961,lapis],
        [.673*w,-.47+1.32*rake,z*.928,cedar]];
    });
    f.skin(hull,M.wood,false);
    for(const rim of [hull[0],hull.at(-1)]){
      for(let j=0;j<5;j++)f.rod(rim[j],rim[j+1],.079,.077,cedar,M.wood,5);
    }
    for(const s of both) {
      for(let j=1;j<rows.length;j++){
        const p=([z,w,y])=>[w*s,y,z];
        f.rod(p(rows[j-1]),p(rows[j]),.068,.068,gold,M.wood,5);
      }
      f.rod([0,8.231,.211],[s*.98,.812,-1.681],.024,.024,cedar,M.fabric,4);
    }
    for(let j=-2;j<=2;j++)f.box(0,.936,j*.936,1.983,.27,.374,pine,M.wood);
    f.rod([0,.447,.443],[0,9.727,.084],.137,.079,cedar,M.wood,7,true);
    f.rod([0,2.216,3.824],[0,10.671,-1.168],.088,.061,pine,M.wood,6,true);
    const p=(u,v)=>[.06+1.462*sin(PI*u)*(1-v)+.13*u,
      2.172+8.29*v-.383*u*(1-v)+.344*u*u,3.703-4.817*v-u*7.674*(1-v)];
    for(let i=0;i<8;i++){
      const l=i/8,r=l+.125;
      for(let j=0;j<8;j++){
        const a=j*.124,b=a+.124,c=j===0||!i?scarlet:j===1||i===7?gold:sail;
        f.quad(p(l,a),p(r,a),p(r,b),p(l,b),tint(c,i%2?1:.91),M.fabric);
      }
    }
    f.rod([0,1.141,-4.143],p(1,0),.029,.029,cedar,M.fabric,4);
    f.rod([0,.699,1.831],[0,2.227,3.83],.041,.039,cedar,M.fabric,4);
    adult(f.at(.334,.765,-2.613,.382),1.616,lagoon);
    f.tri([0,10.631,-1.113],[0,10.318,-3.015],[0,9.821,-.716],scarlet,M.flag);
  }

  function palace(m,q,world) {
    const court=atlas.pad(m.at(0,0,-1.834),q,world,
      {kind:"quay",r:20.33,h:2.838,ratio:.715,color:0xbb7d46,top:0xf8d49a});
    // Two recessed galleries embrace the raised central portal.
    court.box(0,5.449,0,25.15,10.988,13.47,ivory,stucco);
    for(const [y,w,h,c] of [[.391,.52,.814,ochre],[4.917,.859,.36,lagoon],[5.389,.663,.564,ivory],
      [10.719,.754,.224,lapis],[11.047,1.384,.386,ochre],[11.429,1.699,.39,gold]]){
      court.box(0,y,0,25.15+w,h,13.47+w,c,ashlar);
    }
    const drum=court.at(0,11.538,-.967);
    drum.turn([[0,7.741,ochre],[.424,7.36,gold],[.561,6.718,lagoon],[3.826,6.681,sea],
      [3.986,6.892,lapis],[4.168,7.168,gilt],[4.397,7.071,bronze]],24,ashlar,false,true,PI/24);
    for(let j=0;j<24;j++){
      const f=drum.at(0,0,0,j*PI/12);
      arch(f,0,1.084,6.697,.974,2.227,ivory,lapis,.171,.124,5);
      f.box(.756,2.151,6.714,.123,3.185,.151,gold,M.metal);
    }
    onion(drum.at(0,4.417,0),7.019,true);
    for(const s of both){
      gallery(court.at(s*8.859,0,6.744),7.11,2);
      gallery(court.at(s*12.586,0,-.476,s*PI/2),10.768,3);
      minaret(court.at(s*13.437,0,-2.749),23.731);
      const pavilion=court.at(s*9.367,11.604,3.612);
      pavilion.turn([[-.011,2.404,ivory],[1.531,2.318,lime],[1.714,2.639,gold]],10,ashlar,false);
      onion(pavilion.at(0,1.698,0),2.614,false);
      const garden=court.at(s*13.451,0,6.756,s*.541);
      datePalm(garden,q,s>0?9.731:8.108,true);
      agave(court.at(s*12.234,0,7.981),q,1.117);
      for(let i=0;i<3;i++){
        const f=court.at(s*(4.972+i*3.071),0,11.457-i*.488);
        f.box(0,.43,0,2.083,.886,1.997,ochre,ashlar);
        f.box(0,.907,0,2.216,.179,2.121,ivory,ashlar);
        agave(f.at(0,.997,0),q,q(.957,1.653),i===2);
      }
      adult(court.at(s*6.428,.03,9.651,s*.844),1.721,s>0?sea:lapis);
      adult(court.at(s*4.771,.03,10.084,-s*.894),1.813,s>0?scarlet:ivory);
      const edge=court.at(s*3.393,0,13.38);
      for(let j=0;j<8;j++){
        const y=-j*.248,z=j*.376;
        edge.box(0,y-.229,z,.483,.782,.449,lime,ashlar);
        edge.box(0,y+.192,z,.543,.133,.409,gold,ashlar);
      }
      edge.turn([[-.448,.471,ochre],[.59,.441,gold],[.861,.348,lagoon],[1.667,.242,ivory],
        [1.874,.398,bronze]],8,ashlar);
      orb(edge,0,2.152,0,.428,.431,0xffd669,M.light,1,7);
    }
    gallery(court.at(0,0,-6.743,PI),23.731,7);
    palaceGate(court.at(0,0,8.211),world);
    for(let j=0;j<14;j++){
      const h=3.163-j*.212;
      court.box(0,h/2-3.121,11.949+j*.327,6.388,h,.346,j%2?0xf5c587:0xffe6bc,ashlar);
    }
    felucca(m.at(8.31,0,15.292,PI/2+.116),world);
  }

  function camel(m,saddle) {
    const hide=0xbc7837, sand=0xe6a765;
    const sections=[[-1.171,1.482,.107,.253],[-.728,1.531,.381,.472],[-.38,1.637,.416,.579],
      [.016,1.747,.458,.781],[.471,1.542,.443,.518],[.886,1.551,.296,.341],[1.098,1.491,.153,.149]];
    m.skin(sections.map(([x,y,w,h])=>Array.from({length:8},(_,j)=>{
      const a=j*PI/4;
      return [x,y+h*sin(a),w*cos(a),j<4?sand:hide];
    })),M.matte);
    for(const s of both) {
      for(const d of both){
        const x=d*.746,z=.212*s;
        casting(m,[[x,1.521,z,.174],[x+d*.161,1.074,z,.098],[x-.167*d,.589,z,.091],
          [x+s*.149,.093,z,.069]],hide,M.matte,5);
        m.box(x+s*.149+.057,.086,z,.249,.143,.143,iron);
      }
      m.box(-.313,1.73,.442*s,.942,.828,.137,saddle,M.fabric);
      m.box(-.309,1.433,.516*s,.93,.118,.053,gold,M.fabric);
      m.rod([1.511,2.978,.071*s],[1.416,3.239,.117*s],.078,.034,hide,M.matte,5,true);
      m.rod([1.657,2.961,.109*s],[1.657,2.961,.179*s],.051,.039,shade,M.matte,5,true);
    }
    casting(m,[[.662,1.68,0,.319],[1.283,1.761,0,.197],[1.511,2.124,0,.176],
      [1.451,2.736,0,.137],[1.568,2.981,0,.214],[1.967,2.826,0,.152],[2.127,2.819,0,.137]],sand,M.matte);
    casting(m,[[-.976,1.644,0,.051],[-1.37,.943,.157,.051],[-1.368,.657,.23,.087]],cedar,M.matte,5);
    m.rod([1.86,2.871,0],[1.961,2.839,0],.176,.176,saddle,M.fabric,6);
  }

  function camp(m,q) {
    for(let i=0;i<2;i++){
      const tent=m.at(i?3.79:-3.47,0,i?-2.024:-1.564,i?.194:-.071);
      for(const s of both){
        tent.rod([0,0,s*2.319],[0,4.76,s*2.319],.112,.082,cedar,M.wood,6,true);
        tent.rod([0,4.548,s*2.319],[0,0,s*3.976],.036,.036,pine,M.fabric,4);
        for(let l=0;l<10;l++){
          const p=(u,v)=>[s*u*3.497,4.493-4.412*u-.693*sin(PI*u)-.306*sin(v*PI),
            (v-.5)*5.11];
          const a=l/10,b=a+.1;
          const c=l%3===0?ivory:i?lapis:scarlet;
          for(let j=0;j<4;j++)tent.quad(p(j/4,a),p((j+1)/4,a),p((j+1)/4,b),p(j/4,b),c,M.fabric);
        }
        tent.tri([0,4.446,2.517],[s*3.42,.011,2.537],[s*1.41,.016,2.551],i?lagoon:rust,M.fabric);
      }
      camel(m.at(i?1.961:-2.06,0,i?3.946:3.331,i?.244:-.399),i?scarlet:lagoon);
    }
    adult(m.at(4.63,0,3.59,q(-1.11,-.74)),1.718,ivory);
  }

  function noria(m,world) {
    // Suspended buckets lift water to the trough above the palms.
    const f=world.move(m.at(0,4.326,0),t=>[0,0,0,0,0,-.469*t]);
    const n=17;
    for(let j=0;j<n;j++){
      const a=TAU*j/n,b=TAU*(j+1)/n;
      const p=(u,r,z)=>[r*cos(u),r*sin(u),z];
      for(const s of both) {
        const z=s*.624;
        f.rod(p(a,5.041,z),p(b,5.041,z),.165,.173,cedar,M.wood,5);
        f.rod(p(a,.59,z),p(b,5.041,z),.114,.091,pine,M.wood,4);
        f.rod(p(a,4.174,z),p(b,4.174,z),.083,.084,iron,M.metal,4);
      }
      f.rod(p(a,5.012,-.69),p(a,5.012,.69),.149,.152,cedar,M.wood,5);
      f.rod(p(a,4.811,0),p(a+.149,5.064,0),.253,.436,j%2?rust:ochre,M.wood,7,true);
      f.rod(p(a+.139,5.064,0),p(a+.159,5.073,0),.377,.388,shade,M.matte,6,true);
    }
    f.rod([0,0,-1.647],[0,0,1.741],.672,.641,iron,M.metal,10,true);
    for(const s of both) {
      const z=1.293*s;
      m.rod([-1.83,-3,z],[0,4.684,z],.361,.297,pine,M.wood,6);
      m.rod([1.83,-3,z],[0,4.684,z],.369,.298,cedar,M.wood,6);
      m.box(0,3.828,z,2.03,.343,.561,ochre,M.wood);
      m.box(0,1.641,z,2.93,.315,.561,cedar,M.wood);
    }
    const a=m.at(0,-1.09,-2.588);
    for(let j=-1;j<=1;j++)vault(a.at(j*4.74,0,0),1.68,6.551,9.96,2.37,2.409,
      0xe7a25b,ivory,8);
    a.box(0,10.22,0,14.61,.417,2.82,ochre,ashlar);
    for(const s of both)a.box(0,10.716,s*1.101,14.661,.63,.389,ivory,ashlar);
  }

  function ruins(m) {
    for(const [x,z,height] of [[-5.64,-1.3,9.056],[-1.424,-1.33,9.056],[3.541,-1.48,5.332],[5.234,2.219,2.153]]){
      const f=m.at(x,0,z);
      f.turn([[-.166,1.281,ochre],[.238,1.332,lime],[.543,1.137,0xe29d55],
        [.814,1.079,0xc17c34],[height,.848,0xf5c680]],12,ashlar,false);
      for(let j=0;j<8;j++){
        const s=f.at(0,0,0,j*PI/4);
        s.rod([0,.66,1.027],[0,height,.816],.109,.087,lime,M.matte,5);
      }
      if(height<8)continue;
      f.turn([[height-.73,.893,lagoon],[height-.539,.949,lapis],[height,.906,gilt],
        [height+.831,1.473,lagoon],[height+1.062,1.616,lime]],12,ashlar,false);
      for(let j=0;j<9;j++){
        const s=f.at(0,height,0,j*TAU/9);
        s.tri([-.234,0,.989],[.234,0,.989],[0,.917,1.561],sea,M.paint);
      }
    }
    m.box(-3.531,10.799,-1.315,7.383,1.443,2.75,0xe1a963,ashlar);
    m.box(-3.531,11.574,-1.315,7.611,.257,2.936,lime,ashlar);
    for(let j=-2;j<=2;j++)rosette(m,-3.531+j*1.322,10.766,.081,.651);
    for(let j=0;j<4;j++){
      const f=m.at(-3.028+j*1.467,.765,2.177+j*.417);
      f.rod([-.677,-.11,-.177],[.672,.084,.173],.767,.726,j%2?lime:ochre,M.rock,9,true);
    }
  }

  function windcatcher(m) {
    m.box(0,2.88,0,9.511,5.799,6.293,0xf6d095,stucco);
    m.box(0,5.976,0,9.873,.38,6.542,lime,ashlar);
    m.box(0,9.634,0,4.131,7.613,4.073,ivory,stucco);
    m.box(0,13.47,0,4.753,.621,4.716,ochre,ashlar);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      for(let j=-1;j<=1;j++){
        const x=j*1.104;
        face(f,x,10.706,2.077,.828,4.357,shade);
        f.box(x,10.72,2.139,.11,4.52,.68,cedar,M.wood);
        f.box(x,12.969,2.24,.961,.171,.651,lagoon,stucco);
      }
      const z=i%2?4.774:3.166;
      for(let j=-1;j<=1;j++)iwan(f.at(j*2.036,.363,z),1.332,3.621,.221,4);
      for(let j=-3;j<=3;j++)f.rod([.844*j,5.304,z-.543],[.844*j,5.304,z+.666],
        .123,.11,pine,M.wood,5,true);
    }
    for(let i=0;i<9;i++){
      const x=i*.861-3.871;
      m.quad([x,4.76,3.261],[x+.861,4.76,3.261],[x+.861,3.367,6.084],[x,3.367,6.084],
        i%2?scarlet:ivory,M.fabric);
    }
    for(const s of both)m.rod([s*3.683,0,5.986],[s*3.683,3.572,5.986],.129,.097,cedar,M.wood,6);
    adult(m.at(-.34,0,4.733,.31),1.73,lagoon);
  }

  function oasis(m,q,i,world) {
    const shore=atlas.pad(m.at(0,0,i===2?-2.47:-.841),q,world,
      {kind:"sand",r:i===2?12.184:13.621,ratio:i===2?.76:.822,h:1.474,color:0xdf9a44,top:0xffd580});
    if(i===0)camp(shore,q);
    if(i===1)noria(m.at(0,0,9.931),world);
    if(i===2){
      felucca(m.at(0,0,10.831,PI/2-.114),world,0xe5bc67);
      for(let j=0;j<8;j++){
        const x=(j-3.5)*1.114,y=2.103+.577*cos(.897*j);
        shore.rod([x,0,2.813],[x,y+.231,2.813],.091,.081,cedar,M.wood,5);
        if(!j)continue;
        const h=2.103+.577*cos(.897*(j-1));
        for(let l=0;l<7;l++){
          const z=2.849+.23*sin(l*PI/7);
          shore.rod([x-1.114,h-l*.183,z],[x,y-l*.183,z],.028,.027,ivory,M.fabric,3);
        }
        for(const t of [.29,.69]) {
          const X=x-1.114*t, Y=y+(h-y)*t;
          shore.rod([X,Y,2.849],[X,Y-.561,3.073],.031,.03,pine,M.fabric,3);
          shore.rod([X,Y-.561,3.073],[X,Y-1.112,2.932],.03,.026,pine,M.fabric,3);
        }
      }
      adult(shore.at(-4.77,0,3.328,.724),1.693,lapis);
    }
    if(i===3)ruins(shore);
    if(i===4)windcatcher(shore.at(0,0,-1.812));
    const grove=[
      [[-7.914,-3.649,9.788],[6.68,-3.571,11.826]],
      [[-5.94,-2.971,11.733],[.612,-4.381,14.024],[6.791,-1.173,9.598]],
      [[-5.473,-1.711,8.216],[-1.673,-1.239,12.826],[4.864,-1.847,11.083]],
      [[-7.671,1.263,9.221],[5.637,-2.711,12.39]],
      [[-7.519,-1.556,9.211],[6.673,2.268,12.636]]
    ][i];
    for(const [x,z,h] of grove)datePalm(shore.at(x,0,z,x>0?1.337:-1.716),q,h);
    for(let j=0;j<8;j++) {
      const x=(j-3.5)*(i===2?1.834:2.328),z=(i===2?4.975:6.987)-.051*x*x;
      agave(shore.at(x,-.063,z+q(-.471,.266)),q,q(.856,1.789),j===1||j===6);
    }
  }

  function amphora(m) {
    // Roll the lip back down the inside of the neck to expose a hollow mouth.
    m.turn([[0,1.63,lapis],[.149,1.927,gold],[.381,1.849,bronze],[.624,1.323,0xb83f19],
      [1.451,1.946,rock],[2.443,2.553,0xd95117],[2.641,2.691,gilt],[2.833,2.759,lapis],
      [3.536,2.847,lapis],[3.707,2.847,gilt],[3.896,2.813,0x098685],[4.892,2.411,lagoon],
      [5.562,1.733,gold],[5.786,1.314,ochre],[6.291,1.03,0xb14b1e],[7.512,1.007,rock],
      [7.736,1.301,lapis],[7.947,1.468,gilt],[8.127,1.319,bronze],[8.114,1.098,cedar],
      [7.839,.894,shade],[6.43,.821,shade]],20,M.paint);
    for(const s of both) {
      casting(m,[[s*.946,6.966,0,.203],[s*1.686,7.237,0,.261],[s*2.636,7.054,0,.29],
        [s*3.213,6.461,0,.298],[s*3.402,5.666,0,.269],[s*3.117,4.846,0,.23],
        [s*2.751,4.416,0,.231],[s*2.488,4.291,0,.347]],gold,M.metal,9);
    }
    for(let i=0;i<20;i++) {
      const f=m.at(0,0,0,i*PI/10);
      f.quad([-.379,3.187,2.812],[0,2.856,2.781],[.379,3.187,2.812],[0,3.501,2.871],
        i%2?sea:gilt,M.metal);
      f.tri([-.228,3.931,2.841],[.228,3.931,2.841],[0,4.966,2.429],ivory,M.paint);
    }
  }

  function scarab(m) {
    // Inlaid flight feathers are individual convex castings. The root and
    // both surfaces of each wing arc back from the central beetle.
    for(const s of both) {
      for(let j=0;j<7;j++){
        const x=s*(4.056+1.714*sin(j*.391+.311)-.223*j);
        const y=7.21-j*.934,z=-.688+.192*cos(j);
        const a=[s*.934,4.614-.213*j,0],dx=x-a[0],dy=y-a[1];
        const w=Math.hypot(dx,dy), c=j%3===0?lagoon:j%3===1?lapis:sea;
        const p=(u,v,t)=>[a[0]+u*dx-v*dy/w,a[1]+u*dy+v*dx,z*u+.249*sin(PI*u)+t];
        const rows=[[0,.141,gold],[.46,.438,c],[.804,.493,c],[.914,.419,gilt],[1,.084,bronze]].map(
          ([u,r,col])=>Array.from({length:6},(_,i)=>[...p(u,r*cos(i*PI/3),-.46*r*sin(i*PI/3)),col]));
        m.skin(rows,M.metal);
        m.cap(rows.at(-1),[x,y,z,bronze],M.metal);
      }
      casting(m,[[1.024*s,5.343,0,.246],[1.853*s,5.833,.179,.209],
        [1.946*s,7.224,.144,.158],[1.421*s,7.751,0,.164]],gold);
      casting(m,[[.876*s,2.841,.081,.261],[1.912*s,2.216,.291,.229],
        [2.041*s,.719,.363,.169],[2.766*s,.117,.127,.072]],gold);
      orb(m,s*.688,3.481,.463,.921,1.911,lagoon,M.metal,.91,9);
      casting(m,[[s*.634,1.64,.901,.052],[s*1.291,2.552,1.056,.086],
        [s*1.466,3.959,1.041,.101],[s*1.041,5.109,.843,.08]],gilt,M.metal,4);
    }
    orb(m,0,3.731,0,1.627,2.672,lapis,M.metal,.69,10);
    orb(m,0,5.331,.543,1.432,.944,0x16568b,M.metal,.727,10);
    orb(m,0,6.056,.359,.826,.537,lagoon,M.metal,.699,8);
    m.rod([0,1.696,.853],[0,5.544,1.327],.084,.12,gold,M.metal,6);
    orb(m,0,7.81,0,1.362,1.362,gold,M.metal,.491,16);
    m.rod([0,7.81,.511],[0,7.81,.746],.892,.699,0xffb835,M.paint,16,true);
  }

  atlas.add("dunes", {
    main: palace, shore: oasis, emblem: scarab, barrier: amphora,
    view: { distance: 72, x: -1 }
  });
})();
