(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, mix, forms: { orb } } = k;
  const { atlas, both, ashlar, rubble, brick, stucco, adult, face, ledge } = k.shore;
  const { sin, cos, PI, hypot, abs } = Math;
  const iron = 0x25303a, charcoal = 0x151d27, silver = 0xb9c6c7, zinc = 0x768891;
  const brass = 0xe9a346, copper = 0xcc692d, ochre = 0xf6af21, ivory = 0xffedd1;
  const red = 0xc13e1d, redLead = 0x93321f, fire = 0xff4c09, orange = 0xff921b;
  const hot = 0xffd264, scoria = 0x493438, clinker = 0x241d25, sulfur = 0xc4a050;
  const night = 0x161f39, slate = 0x344263, ashTone = 0x7787a2, teal = 0x206574, ice = 0xa2d7ef;
  const blue = 0x1664db, cyan = 0x4bddff, spark = 0xd5fcff, snow = 0xe9f7fe;
  const loop = (n, f) => Array.from({length:n}, (_,i) => f(i*TAU/n,i));
  const beam = (m,a,b,r,c,mat=M.metal,n=5) => m.rod(a,b,r,r,c,mat,n);
  const lens = (m,r,z,d,c,mat=M.metal,n=14) => m.rod([0,0,z],[0,0,z+d],r,r,c,mat,n,true);

  // Swept round sections. The tangent at each elbow is shared by the two
  // adjacent lengths, even where an insulated pipe doubles back on itself.
  function pipe(m, path, r, color, mat=M.metal, n=7) {
    const rows = path.map(([x,y,z,w=r,c=color],i) => {
      const a=path[i-1]||path[i], b=path[i+1]||path[i];
      const u=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const v=Math.atan2(b[2]-a[2],hypot(b[1]-a[1],b[0]-a[0]));
      return loop(n,t=>{
        const l=w*cos(t), k=w*sin(t);
        return [x+l*sin(u)-k*cos(u)*sin(v),y-l*cos(u)-k*sin(u)*sin(v),z+k*cos(v),c];
      });
    });
    m.skin(rows,mat);
  }

  function fence(m,w,n,c=ochre) {
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,.53,0,.074,1.08,.074,c,M.paint);
    for(const y of [.48,1.05])m.box(0,y,0,w+.09,.07,.07,c,M.paint);
  }

  function keeper(m,c) {
    adult(m,1.77,c,iron,1);
    m.turn([[1.62,.175,ochre],[1.658,.172,ochre],[1.67,.147,ochre],[1.759,.119,ochre],
      [1.807,.064,ivory]],7,M.paint);
    m.turn([[.915,.209,ivory],[.994,.222,ivory]],6,M.paint,false,false);
  }

  // A cut terrace above an irregular wave-cut platform. The wet sill and
  // clinched upper ledges share the same faults down to the sea bed.
  function coast(m,q,world,w,d,h,cold=false) {
    const full=w>16, n=full?56:24, phase=q(0,TAU);
    const wet=cold?0x152436:clinker, rock=cold?0x465575:scoria;
    const cap=cold?0x647691:0x76504a, seam=cold?0x899eb8:0xb76e47;
    const shape=loop(n,a=>{
      const r=.052*sin(3*a+phase)+.029*cos(7*a-phase)+q(-.026,.03);
      return [cos(a)*w,sin(a)*d,r,q(-.09,.075),q(.69,1.19)];
    });
    const row=(s,y,c,b=1)=>shape.map(([x,z,r,v,l])=>[
      x*(s+b*r), y+h*v*b, z*(s+b*r), tint(c,l)
    ]);
    const surf=row(.943,.06,wet), rim=row(full?.836:.704,h,cap,0);
    const lip=row(full?.863:.768,h*.92,cap,.28);
    m.skin([row(.907,-3.3,wet),surf,row(.927,h*.29,rock),
      row(.899,h*.51,rock,.77),row(.897,h*.573,seam,.77),row(.91,h*.643,rock,.77),
      lip,rim],M.rock,false);
    m.cap(rim,[0,h,0,tint(cap,.82)],rubble);
    world.shoreline(m,surf,Math.min(w,d*1.23),1);
    // Stacked, eroded joints. Low groups of differently sheared columns
    // leave the diagonal bed on the cliff visible between them.
    for(let j=0;j<n;j++){
      const [x,,z]=surf[j], b=m.at(x*.939,0,z*.939,j*.27);
      const high=h*q(.39,.98)*(1+.213*cos(j*1.19));
      const size=q(.61,full?1.43:1.142), c=tint(rock,q(.74,1.21));
      const sections=[[-2,.91,wet],[.125,1,wet],[high*.72,.96,c],
        [high*.78,.87,tint(c,.73)],[high,.786,tint(c,1.313)]];
      const margin=(full?21.94:15.93)-.939*hypot(x,z)-size;
      const a=q(-.21,.19)*Math.min(1,Math.max(0,margin/(high*.21))), cut=q(.55,.89);
      const rows=sections.map(([y,r,col])=>loop(cold?5:6,t=>[
        r*size*cos(t)+Math.max(0,y)*a,y+(y>.2?.146*sin(t):0),r*size*sin(t)*cut,col
      ]));
      b.skin(rows,M.rock,false);
      b.cap(rows.at(-1),[a*high,high+.067,0,cold&&high>h*.947?snow:cap],M.rock);
    }
    return m.at(0,h,0);
  }

  // Billows with a cool shaded underside. Their axes shear leeward as
  // they rise. The lower cells overlap the neck even at maximum gust.
  function vapor(m,q,world,r,h,phase) {
    const plume=world.move(m,t=>[0,.21*sin(t*1.62+phase),0,.085*cos(t+phase),
      .04*sin(t*.79),-.089-.071*sin(.82*t+phase)]);
    const billow=(x,y,z,w,v,n)=>{
      const rows=Array.from({length:7},(_,i)=>{
        const u=(i-3)*.505, k=w*cos(u), lift=v*sin(u);
        return loop(n,a=>{
          const radius=k*(1+.057*sin(a*3+phase+u)+.042*cos(5*a-u*.74));
          return [x+radius*cos(a)+lift*.247,y+lift+.073*k*sin(a*3),z+radius*sin(a)*.879,
            tint(0xe4f0fb,.921+.116*sin(u)+.028*cos(3*a+u))];
        });
      });
      plume.skin(rows,M.falls);
      plume.cap(rows[0],[x-.247*v,y-v*1.002,z,0x899ca8],M.falls,true);
      plume.cap(rows[6],[x+.247*v,y+v*1.002,z,snow],M.falls);
    };
    const jet=r<1.6;
    for(let i=0;i<4;i++){
      const u=i*.241;
      billow(u*u*h*.718,h*u-.277,.14*r*sin(5*u),r*(.601+.379*u),h*.318,jet?8:12);
    }
    const lobes=jet?4:9;
    for(let j=0;j<lobes;j++){
      const a=j*2.4+phase, u=(j+.21)*.839/lobes;
      const d=r*(.556+.281*u);
      billow(h*.718*u*u+d*cos(a),h*u,d*sin(a),r*q(.262,.472),h*q(.132,.237),jet?7:9);
    }
  }

  // Hyperbolic natural-draft shells on a ring of crossed support struts.
  // Concentric lips expose the dark inner liner above the upper gallery.
  function coolingTower(m,q,world,r,h,phase) {
    const concrete=0xd6c6af, waist=0x9b9088, n=40;
    const neck=u=>Math.sqrt(.613**2+1.195*(u-.723)**2)*r;
    const base=neck(0);
    m.turn([[-.24,base*1.029,iron],[.34,base*1.042,waist],[.69,base,concrete]],28,ashlar,false);
    m.turn([[.64,base*.731,iron],[3.4,base*.731,charcoal]],25,M.matte);
    for(let i=0;i<20;i++){
      const b=m.at(0,0,0,i*TAU/20), z=base*.964;
      for(const sign of both){
        b.rod([sign*z*.164,.57,z],[0,3.55,z*1.012],.171,.206,concrete,M.matte,5);
      }
      b.box(0,2.82,z*.84,.44,.144,.091,i%4?redLead:hot,M.light);
    }
    m.turn([[3.13,base*.973,waist],[3.28,base*1.029,concrete],
      [3.65,base*1.029,concrete],[3.76,base*.98,waist]],32,M.matte,false,false);
    const surface=loop(n,(a,i)=>[a,q(.885,1.031),i%4?.996:.949]);
    const shell=[];
    for(const u of [0,.121,.246,.326,.418,.503,.6,.682,.745,.818,.858,.886,.955,.979,1]){
      const col=u<.25?mix(waist,concrete,u*3.4):u<.74?concrete:
        u<.88?0xf0e3ce:u<.968?red:ivory;
      const radius=neck(u), y=3.56+(h-3.56)*u;
      shell.push(surface.map(([a,l,f])=>[cos(a)*radius,y,sin(a)*radius,tint(col,l*f)]));
    }
    m.skin(shell,stucco);
    // Cast-in-place lift seams, corner service ladder and safety hoops.
    for(const u of [.121,.326,.503,.682,.818,.887]){
      const rad=neck(u), y=3.56+(h-3.56)*u;
      m.turn([[y-.065,rad+.069,waist],[y+.044,rad+.064,concrete]],n,M.matte,true,false);
    }
    const crown=neck(1);
    m.turn([[h-.22,crown,waist],[h-.177,crown+.31,silver],[h+.262,crown+.335,concrete],
      [h+.328,crown-.24,waist],[h-.21,crown-.28,iron],[h-2.35,crown*.781,charcoal]],n,M.metal,false,false);
    for(let i=0;i<16;i++){
      const f=m.at(0,h+.25,0,i*TAU/16);
      const v=crown+.093, end=[v*sin(TAU/16),.804,v*cos(TAU/16)];
      beam(f,[0,0,v],[0,.844,v],.042,iron);
      beam(f,[0,.804,v],end,.046,ochre,M.paint);
      if(!(i%4))orb(f,0,.899,v,.149,.18,fire,M.light,1,6);
    }
    const cage=m.at(0,0,0,phase?-.71:.708);
    const steps=Math.ceil((h-3.37)/.381);
    let last;
    for(let i=0;i<=steps;i++){
      const u=i/steps, y=3.51+u*(h-3.12), z=neck(u)+.448;
      beam(cage,[-.302,y,z],[.302,y,z],.042,silver,M.metal,4);
      if(last)for(const s of both)beam(cage,[s*.307,...last],[s*.307,y,z],.046,red,M.paint,4);
      if(i%5===0){
        const rails=Array.from({length:7},(_,j)=>[.416*cos(j*PI/6),y,z+.416*sin(j*PI/6)]);
        pipe(cage,rails,.044,ochre,M.paint,4);
        for(const s of both)beam(cage,[s*.32,y,z],[s*.32,y,z-.52],.058,iron);
      }
      last=[y,z];
    }
    vapor(m.at(0,h,0),q,world,crown-.52,phase?7.46:8.38,phase);
  }

  // Axial-flow fan. Each blade twists from its hub towards a rolled tip;
  // the grille, mounting spider and drive housing remain fixed.
  function fan(m,world,r,col,speed) {
    lens(m,r*1.087,0,.19,zinc,M.metal,28);
    lens(m,r,.187,.134,charcoal,M.matte,28);
    const blades=world.move(m.at(0,0,.549),t=>[0,0,0,0,0,t*speed]);
    const p=(a,d,z)=>[d*r*cos(a),d*r*sin(a),z];
    for(let j=0;j<8;j++){
      const a=j*TAU/8, b=t=>p(a+.34*t,.18+.752*t,-.146+.114*t);
      const e=t=>p(a+.371+.486*t,.18+.752*t,.166-.069*t);
      for(let i=0;i<4;i++)blades.quad(b(i/4),b((i+1)/4),e((i+1)/4),e(i/4),
        i===3?col:silver,i===3?M.paint:M.metal);
    }
    for(let j=0;j<6;j++){
      const a=j*TAU/6;
      beam(m,p(a,.175,.84),p(a,1.034,.84),.059,iron);
    }
    lens(m,r*.241,.327,.584,iron);
    lens(m,r*.166,.892,.112,col,M.paint);
    for(const d of [.525,.816,1.022]){
      const ring=Array.from({length:25},(_,j)=>p(j*TAU/24,d,.863));
      pipe(m,ring,d>1?.091:.028,d>1?col:zinc,M.metal,5);
    }
  }

  function stopValve(m) {
    m.turn([[0,.19,iron],[.52,.194,copper],[.6,.245,brass],[.649,.127,red]],8,M.metal);
    const wheel=Array.from({length:15},(_,j)=>[cos(j*TAU/14)*.536,.726,sin(j*TAU/14)*.536]);
    pipe(m,wheel,.069,red,M.paint,5);
    for(let i=0;i<3;i++)beam(m,[0,.71,0],wheel[i*5],.056,red,M.paint);
    m.turn([[.603,.095,iron],[.795,.09,silver]],6,M.metal);
  }

  function separator(m,h,r) {
    m.turn([[-.062,r*1.041,iron],[h*.126,r,zinc],[h*.152,r*.895,iron],
      [h*.829,r*.895,silver],[h*.915,r*.798,0xd1dad6],[h*.984,r*.429,silver],
      [h,r*.191,ivory]],15,M.metal);
    for(const [u,c] of [[.155,iron],[.21,ochre],[.647,ochre],[.86,iron]]){
      const size=u>.8?.895:.945;
      m.turn([[u*h-.116,r*size,c],[u*h+.119,r*size,c]],15,M.paint,true,false);
    }
    m.turn([[h-.04,.265,iron],[h+.463,.267,iron],[h+.576,.37,copper]],8,M.metal);
    stopValve(m.at(0,h+.524,0));
    const gauge=m.at(0,h*.433,r*.887);
    lens(gauge,.338,0,.159,iron);
    lens(gauge,.258,.151,.032,ivory,M.matte);
    beam(gauge,[0,0,.194],[.152,.129,.19],.029,red);
  }

  // The turbine house has sawtooth clerestories, an exposed cooler and
  // two banks of backlit glazing behind the steel vertical mullions.
  function turbineHouse(m,world) {
    m.box(0,3.491,0,17.432,7.36,8.35,0x96432a,brick);
    m.box(0,.307,0,17.81,.742,8.57,0x877967,ashlar);
    m.box(0,6.998,0,17.98,.435,8.87,iron,M.metal);
    for(const a of [0,PI,PI/2,-PI/2]){
      const end=abs(a)===PI/2;
      const f=m.at(0,0,end?0:4.19*cos(a),a).at(0,0,end?8.728:0);
      const n=end?3:6;
      for(let j=0;j<n;j++){
        if(a===0&&(j===2||j===3))continue;
        const x=(j-(n-1)*.5)*2.831;
        if(a===0&&j===0){
          ledge(f,x,1.836,0,2.184,2.855,.17,iron,M.metal);
          for(const s of both){
            ledge(f,x+.488*s,1.87,.171,.921,2.659,.048,teal,M.paint);
            face(f,x+.49*s,2.412,.231,.562,.878,0x8097aa,M.glass);
            f.box(x+.162*s,1.533,.242,.067,.346,.085,brass,M.metal);
          }
          ledge(f,x,3.396,0,2.618,.121,1.028,zinc,M.metal);
          ledge(f,x,3.204,.064,1.464,.109,.148,ivory,M.light);
          face(f,x,4.987,.022,2.298,2.537,iron);
          for(let l=0;l<10;l++)ledge(f,x,3.914+l*.239,.027,2.143,.106,.157,zinc,M.metal);
          continue;
        }
        face(f,x,3.72,.008,2.507,5.43,iron);
        face(f,x,3.729,.017,2.239,5.18,0xf3b160,51);
        face(f,x,5.86,.029,2.218,1.116,0xd78c41,M.light);
        for(const y of [2.4,3.81,5.207])face(f,x,y,.048,2.41,.118,iron);
        face(f,x,3.694,.063,.083,5.41,iron);
        for(const s of both)ledge(f,x+s*1.274,3.742,.028,.169,5.731,.154,zinc,M.metal);
        ledge(f,x,.988,.012,2.837,.178,.225,ivory);
      }
      ledge(f,0,6.651,0,n*2.813,.16,.18,ochre,M.paint);
    }
    for(let j=-1;j<=1;j++){
      const f=m.at(j*5.829,7.186,0);
      f.box(-2.611,.918,0,.318,1.871,8.34,iron,M.metal);
      const v=f.at(-2.79,0,0,-PI/2);
      face(v,0,.89,0,8.27,1.502,0xcae2dc,51);
      for(let i=-3;i<=3;i++)v.box(i*1.166,.89,.036,.087,1.572,.083,iron);
      for(const s of both)f.tri([-2.77,0,4.173*s],[-2.77,1.878,4.173*s],
        [2.958,0,4.173*s],0xb14d29,brick);
      f.quad([-2.942,1.988,4.34],[3.01,.066,4.34],[3.01,.066,-4.34],
        [-2.942,1.988,-4.34],0x52616a,M.metal);
      for(let i=-5;i<=5;i++)beam(f,[-2.942,1.99,i*.852],[3.01,.069,i*.852],.052,silver,M.metal,4);
    }
    const faceplate=m.at(0,3.662,4.17);
    faceplate.box(0,0,.1,5.581,6.215,.264,redLead,M.paint);
    fan(faceplate.at(0,0,.234),world,2.477,ochre,-2.712);
    for(const s of both){
      const f=m.at(s*8.371,0,4.427);
      f.box(0,3.475,0,.32,6.866,.546,iron,M.metal);
      f.box(0,5.371,.332,.352,.338,.189,hot,M.light);
    }
  }

  function steamworks(m,q,world) {
    const ground=coast(m,q,world,20.72,19.877,2.492);
    for(const [x,z,r,h,phase] of [[-7.825,-4.43,7.443,24.86,0],[7.54,-4.78,6.682,20.62,2.3]]){
      coolingTower(ground.at(x,0,z),q,world,r,h,phase);
    }
    turbineHouse(ground.at(-1.555,0,7.398),world);
    for(const [x,z,h] of [[10.25,8.375,7.284],[13.609,5.779,5.603]]){
      separator(ground.at(x,0,z),h,1.532);
    }
    // A pair of separate steam and condensate lines with expansion bends,
    // clamps and saddles, continuing from the separators to the turbine.
    for(const j of [0,1]){
      const x=10.25+3.359*j, z=8.375-2.596*j, u=3.498-j*1.122;
      const h=7.887-j*1.229;
      pipe(ground,[[x,j?4.589:5.56,z-.52],[x,h-.764,2.98],[x,h,2.17],
        [x,h,-.486],[x-.675,h,-1.121],[j?9.859:8.127,h,-1.121]],.343,j?silver:ochre);
      pipe(ground,[[x,u,z+.757],[x,u,11.284],[x-.365,u,11.791],[x-1.11,u,12.049],
        [3.735,u,12.049],[3.112,u,11.842],[2.816,u,11.064]],.304,j?red:silver);
      for(const v of [3.872,6.153,8.217,9.246]){
        beam(ground,[v-.113,u,12.049],[v+.113,u,12.049],.397,iron,M.metal,8);
      }
      if(!j)stopValve(ground.at(7.086,u+.178,12.049));
    }
    for(const x of [4.131,9.143]){
      ground.box(x,1.836,12.047,.182,3.672,.171,iron,M.metal);
      for(const y of [2.028,3.157])ground.box(x,y,12.047,.652,.139,.884,iron,M.metal);
    }
    // Escape stair, steel catwalk and an operator in a hard hat give scale.
    const pier=ground.at(-2.73,0,13.053);
    pier.box(0,.244,0,15.92,.557,2.753,0x766e65,ashlar);
    for(let j=0;j<5;j++)pier.box(-7.467+j*3.745,-1.668,1.053,.377,3.496,.413,iron,M.metal);
    for(let i=0;i<3;i++)pier.box(-1.264,.421-i*.17,1.442+i*.299,3.659,.206,.32,zinc,M.metal);
    fence(pier.at(-5.641,.518,1.31),4.45,3);
    fence(pier.at(4.037,.518,1.31),7.25,5);
    keeper(pier.at(-4.627,.515,.504,.491),red);
    keeper(pier.at(-3.351,.515,.399,-1.253),ochre);
    const valves=ground.at(-12.6,0,6.625);
    for(const s of both){
      const x=s*.808;
      pipe(valves,[[x,-.21,2.622],[x,1.738,2.622],[x,2.246,2.086],
        [x,2.246,-5.015],[x+.743,2.246,-5.629],[4.907,2.246,-5.629]],.355,red);
      stopValve(valves.at(x,2.467,1.39));
    }
    ground.at(-10.692,0,6.647,-PI/2).ladder(0,.202,.171,7.258);
    // Return-water manifold and maintenance bridge at the back of the plant.
    const manifold=ground.at(0,0,-12.688,PI);
    for(const s of both){
      const x=6.273*s;
      manifold.box(x,1.583,0,.371,3.187,.482,iron,M.metal);
      beam(manifold,[x-.549,1.218,-.74],[x+.549,1.218,.74],.175,zinc);
      const pipeX=s*8.371;
      pipe(manifold,[[pipeX,2.44,-4.144],[pipeX,2.44,-.514],
        [pipeX-s*.502,2.44,.253],[s*7.311,2.44,.472],[0,2.44,.472]],.454,silver);
      stopValve(manifold.at(x,2.768,.472));
      for(let j=0;j<3;j++){
        beam(manifold,[s*(1.56+j*2.443),2.44,.472],[s*(1.748+j*2.443),2.44,.472],.558,red,M.paint,8);
      }
    }
    manifold.box(0,1.172,.287,14.319,.277,2.728,zinc,M.metal);
    fence(manifold.at(0,1.306,1.619),14.244,8);
    for(let j=0;j<5;j++)manifold.box(-6.762+3.379*j,.564,1.413,.174,1.235,.174,iron,M.metal);
  }

  // Welded spatter cones and sinter pools share the lip of a real vent.
  // The shelves step down towards the channel. The top drops back inside
  // the rim so that the glowing surface sits below the broken crater edge.
  function vent(m,q,r,h,water=false) {
    const n=16, base=water?0xb78036:0x5d2922, rock=water?0xe9bc70:scoria;
    const crest=water?0xffefc4:0x9c371e;
    const edge=loop(n,a=>[r*cos(a),r*sin(a)*.874,q(.903,1.083),q(-.06,.062),q(.74,1.1)]);
    const row=(s,y,c,b=1)=>edge.map(([x,z,k,l,v])=>[
      x*s*k,h*(y+l*b),z*s*k,tint(c,v)
    ]);
    const pool=row(water?.673:.396,.901,water?0x75dfed:orange,0);
    const lip=water?.875:.641;
    m.skin([row(1.09,-.146,base),row(1,.207,rock),row(.977,.315,base),row(1.027,.417,rock),
      row(.804,.61,rock),row(lip,.863,base),row(lip*.996,1,crest),
      row(lip*.847,1.011,water?ivory:redLead),pool],water?rubble:M.rock,false);
    m.cap(pool,[0,h*.905,0,water?0x1889a1:hot],water?M.glass:M.lava);
    return m.at(0,h*.901,0);
  }

  // Break the jets into tapering parabolas and a ballistic spray of hot
  // clasts. The ballistic group starts and ends completely below the pool.
  function fountain(m,q,world,h,r,water=false) {
    const mat=water?M.falls:M.lava;
    const body=water?ice:orange, glow=water?snow:hot, tip=water?0x77bcd2:fire;
    for(let j=0;j<9;j++){
      const a=2.4*j, high=h*(j?q(.314,.887):.97);
      const w=j?q(.14,.28)*r:.447*r, d=r*q(.98,2.38);
      const f=m.at(0,0,0,a);
      const strand=Array.from({length:8},(_,i)=>{
        const u=i*.087, y=4*high*u*(1-u), v=u*d;
        return [v+.13*r*sin(13*u),y-w*.64,r*.12*sin(16*u),
          w*(1-u*1.391)*q(.65,1.16),i<3?glow:i<5?body:tip];
      });
      pipe(f,strand,w,body,mat,5);
      if(j%2)continue;
      for(let i=0;i<3;i++){
        const u=q(.642,.954), k=q(.071,.187)*r;
        orb(f,d*u+q(-.18,.18),high*4*u*(1-u),q(-.12,.12),k,1.48*k,tip,mat,.84,4);
      }
    }
    const phase=q(), cycle=Math.sqrt(8*(h+1.123)/9.81);
    const drops=world.move(m,t=>{
      const u=(t/cycle+phase)%1;
      return [(u-.5)*r*.387,4*(h+1.123)*u*(1-u)-1.123,0,u*1.258];
    });
    for(let j=0;j<10;j++){
      const a=2.4*j, d=q(.182,1.38)*r, s=q(.072,.234)*r;
      orb(drops,d*cos(a),q(-h*.334,.525),d*sin(a),s,1.57*s,j%2?body:glow,mat,.897,5);
    }
  }

  // Rivulets have a wrinkled skin, hot centre and a cooler crust along
  // their banks. The centre line continues below water at a lava delta.
  function rivulet(m,q,keys,water=false) {
    const dull=water?0x407f9f:0x701810, bright=water?ice:orange;
    const course=[keys[0]];
    for(let j=1;j<keys.length;j++){
      const prev=keys[j-1], p=keys[j];
      for(let i=1;i<=3;i++){
        const [x,y,z,w]=prev.map((a,k)=>a+(p[k]-a)*i/3);
        course.push([x+w*q(-.143,.143),y,z,w*q(.827,1.097)]);
      }
    }
    const rows=course.map(([x,y,z,w],j)=>{
      const p=course[j-1]||course[j], b=course[j+1]||course[j];
      const a=Math.atan2(p[1]-b[1],b[2]-p[2]);
      return loop(10,t=>{
        const u=cos(t), v=-sin(t)*w*.318;
        const c=abs(u)>.77?dull:mix(water?snow:fire,bright,q(.09,.966));
        return [x+w*u,y+v*cos(a),z+v*sin(a),c];
      });
    });
    m.skin(rows,water?M.falls:M.lava);
    if(water)return;
    // Cooling plates travel down the edges of the glowing stream. Keep
    // the middle channel open, with occasional rafts of dark clinker.
    for(let j=1;j<rows.length;j++){
      for(const start of [5,8]){
        const a=rows[j-1][start], b=rows[j-1][start+1];
        const c=rows[j][start], d=rows[j][start+1];
        const point=(p,t)=>[0,1,2].map(k=>{
          const u=a[k]+p*(b[k]-a[k]),v=c[k]+p*(d[k]-c[k]);
          return u+t*(v-u)+(k===0?0:.042);
        });
        const edge=start===5?.04:.96;
        const center=start===5?q(.323,1):q(.09,.674);
        m.quad(point(edge,.014),point(edge,.963),point(center,.713),point(center*.762,.247),
          j%3?0x792618:scoria,M.rock);
        if(j%2===0)m.tri(point(center,.335),point(center,.783),
          point(start===5?1.156:-.292,.661),redLead,M.lava);
      }
    }
  }

  function spire(m,q,r,h) {
    const a=q(-.186,.155), c=tint(scoria,q(.72,1.118));
    m.turn([[-2.85,r,clinker],[h*.197,r,c],[h*.517,.943*r,c,a*h*.45],
      [h*.556,.878*r,tint(c,1.53),a*h*.46],[h*.578,.949*r,c,a*h*.46],
      [h*.921,.919*r,c,a*h],[h,.793*r,tint(c,1.35),a*h]],6,M.rock,false);
  }

  function hotBank(m,q,i,world) {
    const [w,d,h]=[[14.46,12.38,1.66],[12.68,13.07,1.32],[14.61,8.52,2.49],
      [13.71,11.86,2.61],[14.38,10.63,1.446]][i];
    const g=coast(m,q,world,w,d,h);
    if(i===0){
      const crater=g.at(-1.831,0,-1.621);
      const top=vent(crater,q,7.408,6.826);
      fountain(top,q,world,9.457,1.791);
      for(const s of both){
        rivulet(crater,q,[[1.21*s,6.139,1.656,1],[1.273*s,7.036,3.546,1.165],
          [2.109*s,6.267,4.619,.659],[2.538*s,3.22,6.394,.871],
          [3.582*s,2.73,7.153,1.324],[4.549*s,.066,8.12,1.453]]);
      }
      for(let j=0;j<8;j++)spire(g.at(6.018+j*.64,0,1.235-j*.97),q,1.128,q(1.946,6.703));
    }else if(i===1){
      // Sulphur terrace and opaline pools, fed by a single geyser.
      const source=vent(g.at(1.552,0,-3.443),q,5.483,4.915,true);
      fountain(source,q,world,11.389,1.238,true);
      vent(g.at(-2.486,0,1.162),q,4.929,2.976,true);
      vent(g.at(1.28,0,5.743),q,4.167,1.398,true);
      rivulet(g,q,[[.876,4.523,-.28,1.033],[-.43,5.141,.732,.841],
        [-1.141,2.721,1.823,.989]],true);
      rivulet(g,q,[[-1.987,2.64,3.271,.519],[-1.597,3.119,4.783,.883],
        [-.649,1.285,5.921,1.453]],true);
      for(let j=0;j<12;j++){
        const b=g.at(-6.19+.327*j,0,-3.16-.274*j,q());
        const y=q(1.371,4.985);
        b.turn([[-.452,.758,scoria],[y*.88,.657,sulfur],[y,.459,0xffcb71,.309]],5,rubble,false);
      }
    }else if(i===2){
      // Overlapping basalt pipes and two lobes of a lava field spilling
      // over the cliff. Each ribbon follows the front of the organ wall.
      for(let j=-10;j<=10;j++){
        const x=1.048*j, y=9.36+3.263*cos(j*.592)-.038*x*x;
        spire(g.at(x,0,-.887+.561*sin(j*.44)),q,1.143,y+q(-.184,.432));
        if(j%2)spire(g.at(x,0,1.737),q,1.38,y*.435);
      }
      for(const s of both){
        rivulet(g,q,[[s*.783,12.617,-.511,.828],[s*.916,12.257,.861,.866],
          [s*1.791,9.733,1.486,.694],[s*1.773,6.495,2.087,.766],
          [s*2.589,4.672,3.257,1.053],[s*2.845,1.038,3.946,1.429],
          [s*3.293,.142,5.916,1.739],[s*4.137,-.499,7.117,1.701],
          [s*4.982,-3.97,7.743,1.373]]);
      }
      vapor(g.at(-4.829,-1.307,7.683),q,world,1.464,6.334,.611);
    }else if(i===3){
      // A low wellhead and separated steam line at the survey camp.
      const shed=g.at(-3.834,0,-1.147);
      shed.box(0,1.828,0,7.46,3.84,5.433,0xb35a34,brick);
      shed.box(0,3.892,0,7.941,.328,5.777,iron,M.metal);
      ledge(shed,1.794,1.232,2.721,1.507,2.47,.157,teal,M.paint);
      face(shed,-1.481,2.115,2.728,3.427,1.502,0xffbd62,51);
      for(let j=-1;j<2;j++)shed.box(-1.48+j*1.462,2.127,2.784,.083,1.654,.092,iron);
      shed.ladder(-3.473,2.897,.132,4.068);
      separator(g.at(3.017,0,-2.712),7.282,1.841);
      pipe(g,[[3.016,4.358,-1.703],[3.016,4.358,.323],[2.37,4.358,.921],
        [-.727,4.358,.921],[-1.327,3.728,.921]],.429,silver);
      const ventPipe=g.at(-5.824,3.94,-1.162);
      ventPipe.turn([[-.13,.728,iron],[5.763,.681,zinc],[6.316,.744,red],[6.677,.771,silver]],9,M.metal);
      vapor(ventPipe.at(0,6.61,0),q,world,.918,5.293,2.741);
      vent(g.at(4.427,0,3.229),q,3.277,1.564);
      fence(g.at(-2.91,0,4.823),7.031,5);
      keeper(g.at(-3.049,0,3.448),ochre);
    }else{
      const positions=[[-5.252,1.165,4.562,3.525],[.474,-2.778,4.32,7.618],
        [5.824,1.128,3.492,4.496],[-.297,4.888,2.618,2.232]];
      for(let j=0;j<positions.length;j++){
        const [x,z,r,y]=positions[j], mouth=vent(g.at(x,0,z),q,r,y);
        if(j===0||j===2)fountain(mouth,q,world,j?6.083:9.537,1.192);
        else if(j===1)rivulet(g,q,[[.53,6.834,-1.631,1.013],[.418,7.997,-.494,1.257],
          [1.451,4.654,.538,.711],[1.989,3.213,1.371,1.108],[1.492,.143,2.25,1.436]]);
      }
    }
  }

  function ladle(m) {
    m.turn([[0,2.452,iron],[.478,2.702,zinc],[.927,2.493,iron],[4.744,3.144,redLead],
      [4.862,3.364,zinc],[5.286,3.317,iron],[5.344,2.921,0xb9753e],
      [5.011,2.803,redLead]],16,M.metal,false,false);
    m.turn([[4.884,2.878,red],[5.158,2.821,orange],[5.306,2.016,hot]],17,M.lava);
    for(const y of [1.18,3.812]){
      const r=2.483+.17*y;
      m.turn([[y,r,iron],[y+.286,r+.062,zinc]],16,M.metal,false,false);
    }
    for(let j=0;j<8;j++){
      const a=(j+.5)*TAU/8, b=m.at(0,0,0,a);
      beam(b,[0,1.234,2.568],[0,3.897,2.981],.103,zinc,M.metal);
      orb(b,0,5.29,1.713,.364,.154,j%2?fire:0xb02f0d,M.lava,.84,5);
    }
    for(const s of both){
      const pin=m.at(2.587*s,3.451,0,PI*s/2);
      lens(pin,.803,0,1.217,iron);
      lens(pin,.594,1.14,.245,brass);
      lens(pin,.267,1.321,.192,zinc);
    }
    pipe(m,[[-3.562,3.343,0],[-3.562,6.367,0],[-2.935,7.627,0],[-1.51,8.267,0],
      [1.51,8.267,0],[2.935,7.627,0],[3.562,6.367,0],[3.562,3.343,0]],.304,zinc);
    pipe(m,[[0,5.205,1.756,.569],[0,5.65,3.041,.671],[.137,5.28,3.537,.525],
      [.276,4.204,3.628,.368],[.434,2.674,3.706,.145]],.354,orange,M.lava);
    for(const s of both)orb(m,.42*s,1.887+.43*s,3.727,.19,.367,hot,M.lava,1,6);
  }

  function comet(m) {
    // A streak of twisted, cooler filaments wraps around a white-hot core.
    const head=m.at(-1.494,2.938,0);
    orb(head,0,0,0,2.896,2.877,red,M.paint,.873,14);
    for(const s of both){
      orb(head,-.207,-.189,1.398*s,2.292,2.315,orange,M.lava,.66,11);
      orb(head,-.364,-.103,2.358*s,1.464,1.448,hot,M.light,.528,8);
    }
    for(let j=0;j<7;j++){
      const a=j*TAU/7, span=6.874+1.314*sin(a);
      const path=Array.from({length:8},(_,i)=>{
        const u=i/7, l=1.455+.772*u;
        const k=sin(a+.691*u)*l;
        return [u*span-k,7.851*u-u*u+k,cos(a+.691*u)*l*(1-.57*u),
          1.108*(1-.968*u),i<3?orange:j%2?fire:hot];
      });
      pipe(head,path,.957,fire,M.lava,6);
    }
  }

  // Rolled toroidal electrodes with a clear opening around the mast.
  function torus(m,y,r,bore,c,mat=M.metal,n=24,l=8) {
    const rows=Array.from({length:l+1},(_,i)=>{
      const a=i*TAU/l, d=r+bore*cos(a);
      return loop(n,v=>[d*cos(v),y+bore*sin(a),d*sin(v),c]);
    });
    m.skin(rows,mat);
  }

  function insulator(m,h,r,n) {
    m.turn([[-.097,r*.84,iron],[.16*h,r*.649,zinc],[.185*h,r*.462,ice],
      [.864*h,r*.462,ice],[.877*h,r*.543,brass],[h,r*.538,copper]],8,M.metal);
    for(let i=0;i<n;i++){
      const y=(.202+.641*i/n)*h;
      m.turn([[y,r,teal],[y+.044*h,r,silver],[y+.087*h,r*.438,0xf2f9fd]],9,M.paint,true,false);
    }
  }

  function coil(m,s) {
    const brassPlate=0xd28641;
    m.turn([[-.23,5.51,night],[.62,5.39,slate],[.884,5.164,ashTone],
      [5.628,5.164,teal],[5.902,5.491,slate],[6.236,5.63,iron]],16,ashlar,false);
    m.turn([[6.197,5.55,iron],[6.42,5.551,brass],[6.854,5.205,brassPlate],
      [7.017,4.994,iron],[7.57,4.941,zinc]],24,M.metal,false);
    for(let j=0;j<16;j++){
      const f=m.at(0,0,0,(j+.5)*TAU/16);
      ledge(f,0,3.376,5.076,1.176,4.455,.384,iron,M.metal);
      face(f,0,3.506,5.468,.733,3.426,0x53cbea,51);
      for(const y of [2.77,3.64,4.54])face(f,0,y,5.492,.798,.119,zinc);
      f.box(0,5.773,5.469,.572,.183,.156,j%2?brass:cyan,j%2?M.metal:M.light);
      if(j%2)continue;
      const arm=f.at(0,7.352,4.013);
      insulator(arm,2.351,.524,4);
      beam(arm,[0,2.24,0],[0,2.24,-1.561],.116,copper);
    }
    // Porcelain centre and copper secondary. The wire is one continuous
    // helix swept along its own pitch, with warm highlights on the crest.
    m.turn([[7.397,3.212,iron],[8.014,3.179,brassPlate],[8.576,2.418,iron],
      [9.106,2.31,ice],[20.458,2.313,0x4788a8],[20.725,2.75,iron],
      [21.669,2.723,zinc],[22.438,2.117,night]],24,M.metal);
    for(let j=0;j<6;j++){
      const f=m.at(0,0,0,j*TAU/6);
      f.box(0,14.861,2.331,.192,11.284,.193,cyan,M.light);
    }
    const turns=8.5, width=2.866, rise=10.958, steps=170;
    const pitch=rise/(turns*TAU*width), inv=1/hypot(1,pitch);
    const wire=Array.from({length:steps+1},(_,j)=>{
      const u=j/steps, a=s*turns*TAU*u;
      return loop(8,v=>{
        const w=.326*cos(v), b=.326*sin(v)*inv;
        const col=tint(0xee882e,.878-.195*sin(v));
        return [(width+w)*cos(a)-pitch*b*sin(a),9.569+rise*u-s*b,
          (width+w)*sin(a)+pitch*b*cos(a),col];
      });
    });
    m.skin(wire,M.metal);
    for(const [x,y] of [[width,9.57],[-width,20.511]]){
      const f=m.at(x,y,0);
      beam(f,[0,0,0],[x<0?.783:-.783,0,0],.348,copper,M.metal,9);
      orb(f,0,0,0,.371,.36,brass,M.metal,1,7);
    }
    torus(m,8.885,3.237,.245,brass);
    torus(m,21.238,3.338,.437,brassPlate);
    torus(m,22.341,3.958,1.041,silver,M.metal,32,12);
    torus(m,22.395,4.984,.13,0x3da2f2,M.light,32,5);
    for(let j=0;j<8;j++){
      const f=m.at(0,0,0,j*TAU/8);
      beam(f,[0,22.289,1.12],[0,22.289,3.425],.204,iron);
    }
    m.turn([[21.52,1.472,night],[23.543,1.364,zinc],[23.834,1.391,brassPlate],
      [24.882,1.112,night],[25.769,.55,ice],[26.264,.47,cyan]],20,M.metal);
    orb(m,0,26.077,0,1.277,1.254,0x97ddf3,M.metal,1,16);
    torus(m,26.169,1.312,.136,cyan,M.light,20,5);
    m.rod([-.76*s,26.077,0],[-2.13*s,26.077,0],.527,.247,silver,M.metal,10,true);
    orb(m,-2.163*s,26.077,0,.396,.398,spark,M.light,1,9);
  }

  // Every branch turns about the line through both electrodes. This keeps
  // both ends welded to the terminals as the plasma rolls in depth, with
  // no brightness switch or discrete strike frame.
  function discharge(m,world,q) {
    const ends=7.987;
    const paths=[
      [[-6.714,1.143],[-5.21,1.306],[-4.452,2.395],[-3.23,1.937],[-.771,3.318],
        [.507,1.524],[1.447,1.823],[3.137,.071],[4.418,1.165],[5.937,.514],[6.885,.862]],
      [[-7.158,-.626],[-5.418,-.844],[-4.639,-1.998],[-3.384,-1.515],[-2.426,-2.04],
        [-.632,-1.639],[1.179,-2.99],[2.761,-1.364],[3.617,-1.716],[5.833,-.765]],
      [[-6.401,.494],[-5.671,1.187],[-3.916,.129],[-2.315,.438],[-1.28,-.992],
        [.227,-.41],[2.177,-1.613],[3.129,-.566],[4.714,-.588],[6.137,.208]]
    ];
    for(let i=0;i<paths.length;i++){
      const bolts=world.move(m,t=>{
        const swing=.533*sin(2.121*t+i)+.236*sin(4.319*t+i*2.675);
        return [0,0,0,0,i===2?1.451*t:i===1?-.465+swing*1.361:swing];
      });
      const line=[[-ends,0,0],...paths[i].map(([x,y])=>[x,y,q(-.833,.833)]),[ends,0,0]];
      for(let j=1;j<line.length;j++){
        const a=line[j-1], b=line[j], r=i===0?.218:i===1?.108:.062;
        const c=i===0?spark:i===1?cyan:0x5ca6ff;
        const knee=a.map((v,k)=>(b[k]+v)*.5+q(-.138,.138));
        pipe(bolts,[a,knee,b],r,c,M.light,6);
        orb(bolts,...b,r*1.019,r,c,M.light,1,4);
        if((j+2*i)%3!==1)continue;
        const sign=j%2?1:-1;
        const [x,y,z]=knee;
        pipe(bolts,[[x,y,z,r*.653],[x-.154,y+.56*sign,z+.409,r*.413],
          [x+.599,y+.784*sign,z+.72,r*.317],[x+.619,y+1.462*sign,z+1.423,.013]],
          .067,cyan,M.light,5);
      }
    }
  }

  // A streamlined switch house, with a fan-light of hammered brass,
  // fluted pilasters and a rotating blue armature recessed in the centre.
  function dynamo(m,world) {
    lens(m,3.812,0,.329,night,M.matte,30);
    lens(m,3.622,.309,.156,brass,M.metal,30);
    lens(m,3.359,.452,.183,iron,M.matte,30);
    lens(m,2.841,.614,.153,0x3c7c97,M.glass,26);
    const p=(a,r,z)=>[cos(a)*r,sin(a)*r,z];
    const drive=world.move(m.at(0,0,.943),t=>[0,0,0,0,0,.513*t]);
    for(let i=0;i<12;i++){
      const a=TAU*i/12;
      drive.quad(p(a,.59,.056),p(a+.456,2.763,-.064),
        p(a+.676,2.763,-.124),p(a+.234,.59,.092),
        i%2?cyan:blue,M.light);
      beam(drive,p(a,.668,.05),p(a+.476,2.77,-.064),.078,silver,M.metal,4);
      beam(m,p(a,2.853,.724),p(a,3.197,.724),.127,brass);
    }
    for(let j=0;j<3;j++){
      const a=j*TAU/3+.26;
      beam(m,p(a,.41,1.147),p(a,2.986,1.147),.113,iron);
    }
    lens(m,.856,.82,.528,night);
    lens(m,.678,1.327,.146,copper);
    lens(m,.482,1.443,.126,spark,M.light);
    for(let j=0;j<17;j++){
      const a=j*PI/16, r=4.276+1.324*sin(a);
      beam(m,p(a,3.78,.347),p(a,r,.347),.133,j%2?brass:zinc);
    }
  }

  function controlHall(m,world) {
    m.box(0,4.482,0,15.284,9.052,7.763,0x425478,ashlar);
    m.box(0,9.194,0,15.748,.567,8.134,zinc,M.metal);
    m.box(0,5.771,.48,9.586,11.58,7.724,slate,ashlar);
    m.box(0,11.599,.498,9.937,.36,8.133,brass,M.metal);
    m.box(0,12.295,.517,7.317,1.176,6.419,teal,stucco);
    m.box(0,12.961,.517,7.551,.292,6.565,silver,M.metal);
    m.box(0,13.417,.517,5.364,.775,5.377,night,M.metal);
    m.box(0,13.854,.517,5.663,.164,5.514,brass,M.metal);
    const front=m.at(0,0,4.379);
    dynamo(front.at(0,5.984,0),world);
    for(const s of both){
      const f=m.at(s*6.085,0,3.893);
      face(f,0,4.714,0,2.283,7.955,night);
      for(let j=-1;j<2;j++){
        face(f,j*.653,4.688,.024,.507,7.374,ice,51);
        ledge(f,j*.653,1.122,.044,.456,.984,.189,copper,M.metal);
        ledge(f,j*.653,8.363,.045,.528,.392,.182,cyan,M.light);
      }
      for(const y of [3.508,5.913])f.box(0,y,.051,2.189,.143,.105,zinc,M.metal);
      for(let j=0;j<3;j++){
        const a=front.at(s*(4.014+j*.361),0,.136-j*.197);
        const h=12.264-j*.771;
        a.box(0,h*.5,0,.338,h,.627,j===0?copper:ashTone,M.metal);
        a.box(0,h-.245,0,.398,.487,.717,j===1?cyan:brass,j===1?M.light:M.metal);
      }
      const wall=m.at(s*7.66,0,0,s*PI/2);
      for(let i=-1;i<=1;i++){
        const x=i*2.138;
        ledge(wall,x,4.536,0,1.918,7.938,.115,night,M.matte);
        face(wall,x,5.076,.125,1.543,6.45,0x6ab8ca,51);
        for(let l=0;l<5;l++)face(wall,x,2.962+l*1.238,.143,1.742,.098,iron);
        ledge(wall,x,4.873,.187,.178,7.265,.157,brass,M.metal);
      }
      const roof=m.at(s*2.24,13.857,1.126);
      insulator(roof,2.066,.426,4);
      pipe(roof,[[0,1.96,0],[s*1.912,1.96,0],[s*2.753,1.458,0],
        [s*2.753,-1.285,-1.093],[s*3.569,-1.674,-1.96],
        [s*5.343,-1.674,-4.041],[s*5.952,-2.017,-5.398],
        [s*5.952,-6.663,-5.76]],.156,copper);
    }
    for(let j=-1;j<=1;j++){
      ledge(front,1.19*j,1.198,.138,1.113,2.385,.186,night,M.matte);
      face(front,1.19*j,1.412,.332,.906,1.556,0x9be4f3,51);
      front.box(1.19*j+.319,1.125,.396,.055,.434,.062,brass,M.metal);
    }
    ledge(front,0,2.553,.035,5.947,.184,1.217,copper,M.metal);
    face(front,0,2.576,1.273,5.716,.079,cyan,M.light);
  }

  function station(m,q,world) {
    const island=coast(m,q,world,20.489,19.917,2.483,true);
    const works=island.at(0,0,-2.789);
    for(const s of both)coil(works.at(10.15*s,0,0),s);
    discharge(works.at(0,26.077,0),world,q);
    controlHall(island.at(0,1.248,6.142),world);
    island.box(0,.554,6.427,16.894,1.423,9.835,0x657891,ashlar);
    for(let i=0;i<7;i++)island.box(0,1.083-.173*i,11.465+i*.355,7.237,.21,.368,
      i%2?0x8393a8:0x99a6b5,ashlar);
    for(const s of both){
      const f=island.at(s*3.724,0,11.139);
      for(let j=0;j<3;j++)f.box(0,1.596-j*.518,.187+1.056*j,.099,1.178,.099,brass,M.metal);
      beam(f,[0,2.196,.14],[0,1.074,2.576],.077,silver);
      const deck=island.at(6.142*s,1.254,11.151);
      fence(deck,4.436,4,brass);
      keeper(deck.at(-.162,-.003,-.639,s*.449),s>0?red:ochre);
      // Three independent bushings and jumpers on a finned transformer.
      const unit=island.at(11.813*s,0,6.167);
      unit.box(0,1.59,0,4.316,3.332,4.682,iron,M.metal);
      unit.box(0,3.186,0,4.686,.381,4.846,zinc,M.metal);
      for(let j=-5;j<=5;j++){
        unit.box(j*.396,1.734,2.317,.169,2.618,.831,teal,M.metal);
        unit.box(s*2.151,1.734,j*.388,.838,2.618,.149,teal,M.metal);
      }
      for(let j=-1;j<=1;j++){
        const b=unit.at(j*1.414,3.371,0);
        insulator(b,2.17,.411,4);
        const wire=Array.from({length:10},(_,i)=>{
          const u=i/9;
          return [-s*1.733*u,2.067+1.794*u-3.339*u*(1-u),-5.254*u];
        });
        pipe(b,wire,.073,copper,M.metal,5);
      }
      const rear=works.at(s*10.15,0,0,PI+s*.664);
      rear.ladder(0,5.811,.098,7.543);
      for(const y of [1.328,3.664,5.921]){
        for(const z of both)beam(rear,[z*.289,y,5.804],[z*.289,y,5.106],.058,silver);
      }
      // Air intakes on the otherwise sheltered rear of the generator hall.
      const vent=island.at(1.932*s,1.333,2.242,PI);
      ledge(vent,0,4.817,0,3.451,6.522,.163,iron);
      for(let j=0;j<13;j++)ledge(vent,0,2.101+.434*j,.161,3.05,.191,.263,zinc,M.metal);
      const bus=island.at(1.779*s,0,-5.199);
      for(const x of both){
        bus.box(x*.684,2.148,0,.263,4.408,.319,iron,M.metal);
        bus.box(x*.684,.486,0,.762,1.027,.766,ashTone,ashlar);
      }
      bus.box(0,4.268,0,2.712,.35,.92,zinc,M.metal);
      insulator(bus.at(0,4.341,0),1.724,.381,4);
      pipe(bus,[[0,5.966,6.804],[0,5.966,0],[s*.547,5.917,-.716],
        [s*1.234,5.706,-1.022],[s*4.943,5.706,-1.022]],.185,copper);
    }
  }

  // Two sheared halves, with a genuine slot between them. The fracture
  // follows the strata at every level and opens into a split summit.
  // Glacial blue light is recessed behind a chipped dark lip on each face.
  function fault(m,q,r,h,lean,depth=.68) {
    const cuts=[-.23,.077,.184,.324,.399,.531,.606,.732,.826,.896,.954,1];
    const spread=[1.097,1.053,.981,.913,.808,.737,.643,.573,.476,.394,.326,.167];
    const direction=q()<.5?-1:1, offset=q(0,TAU);
    const crack=cuts.map((u,j)=>j<2?0:q(-.057,.069)+.087*direction*sin(5*j+offset));
    const levels=cuts.map((u,j)=>{
      const s=spread[j], x=lean*u+crack[j]*r;
      const gap=r*(j<9?q(.036,.081):.072+(u-.826)*.825);
      return {x,y:h*u,k:q(.897,1.033)*s,s,gap};
    });
    let north;
    for(const dir of both){
      const offset=dir>0?0:q(.057,.161)*h;
      const rows=levels.map(({x,y,s,k,gap},i)=>{
        const high=i>8, z=k*depth*r;
        const tilt=offset*Math.max(0,(i-5)/6);
        const rock=i===11?snow:i===10?ice:i===9?0x667597:i%3===0?0x2b3146:slate;
        const points=[[-.866,.031],[-.76,.811],[-.151,1.023],
          [.467,.942],[.877,.491],[1,.065]];
        const row=points.map(([v,u],j)=>{
          const dx=gap+u*r*s*q(i<4?.911:.812,1.045);
          const shade=j===0?.621:q(.728,1.242);
          return [x+dir*dx, y-tilt+q(-1,1)*h*(high?.013:.027),z*v,tint(rock,shade)];
        });
        row.push([x+dir*gap,y-tilt*.862,z*.691,tint(rock,.639)]);
        if(dir<0)row.reverse();
        return row;
      });
      m.skin(rows.slice(0,11),M.rock,false);
      m.skin(rows.slice(10),M.snow,false);
      const {x,y,s}=levels.at(-1);
      const tip=[x+dir*r*s*1.939,y-offset+.285,0,snow];
      m.cap(rows.at(-1),tip,M.snow);
      if(dir>0)north=rows;
    }
    const crystal=levels.slice(0,10).map(({x,y,k,gap},i)=>loop(8,a=>[
      x+(i===9?.57:1.324)*gap*cos(a),y,depth*r*k*sin(a)*(i===9?.33:.65),
      abs(sin(a))>.919?ice:i%2?blue:cyan
    ]));
    m.skin(crystal,M.light,false);
    // A subsidiary vein meets the open fissure along actual face edges.
    for(const j of [3,6]){
      const a=north[j][6], b=north[j][5], c=north[j+1][4], d=north[j+1][3];
      const p=([x,y,z],w)=>[x,y,z+.016,w*r];
      pipe(m,[p(a,.028),p(b,.026),p(c,.014),p(d,.003)],.053,ice,M.light,4);
    }
    // Skirts of talus split away from the seam at the foot of the ridge.
    // The highest outcrops still expose the weathered blue core.
    for(let i=0;i<8;i++){
      const a=i*2.4, x=.904*r*cos(a), z=.942*depth*r*sin(a);
      const w=q(.132,.31)*r, y=h*q(.091,.397);
      const b=m.at(x,0,z,a);
      b.turn([[-1.972,w,night],[y*.31,w,slate],[y*.64,w*.74,0x263855,.26*w],
        [y*.84,w*.627,slate,.37*w],[y,w*.212,i%4?ashTone:ice,.419*w]],5,M.rock,false);
    }
  }

  function tern(m,s) {
    m.turn([[-.095*s,.078*s,slate,0,0,2.77],[0,.126*s,ivory,0,0,3.126],
      [.082*s,.069*s,snow,0,0,2.893]],6,M.matte);
    for(const dir of both){
      const shoulder=[.527*dir*s,.213*s,.116*s];
      const tip=[1.169*dir*s,.068*s,-.376*s];
      m.quad([0,0,-.17*s],[.613*dir*s,.17*s,-.155*s],shoulder,[0,0,.224*s],snow);
      m.tri(shoulder,[.613*dir*s,.17*s,-.155*s],tip,night);
      m.tri([0,.021*s,-.106*s],[.215*dir*s,.077*s,-.561*s],
        [0,.063*s,-.418*s],ivory);
    }
    m.rod([0,.034*s,.235*s],[0,.047*s,.551*s],.044*s,.016*s,ochre,M.paint,4);
  }

  function flock(m,world,r,scale=1) {
    const birds=world.move(m,t=>[0,.422*cos(.824*t),0,-t*.436,0,-.084]);
    for(let i=0;i<3;i++){
      const bird=birds.at(-i*.814*scale,i*.441,r+.679*i*scale,-PI/2);
      tern(bird,scale*(1.141-.103*i));
    }
  }

  function powerMast(m,h) {
    const p=(u,x,z)=>[x*(1.46-u*1.121),h*u,z*(1.46-u*1.121)];
    for(const x of both)for(const z of both){
      m.box(x*1.469,.242,z*1.469,.858,.749,.838,ashTone,ashlar);
      m.rod(p(0,x,z),p(1,x,z),.14,.093,iron,M.metal,5);
      for(let j=0;j<5;j++){
        const a=p(j/5,x,z), b=p(j/5,z,-x), c=p((j+1)/5,z,-x);
        beam(m,a,b,.068,zinc,M.metal,4);
        beam(m,a,c,.067,zinc,M.metal,4);
        beam(m,b,p((j+1)/5,x,z),.056,iron,M.metal,4);
      }
    }
    for(const s of both){
      const z=3.506*s;
      m.box(0,.847*h,z*.5,.384,.267,3.646,iron,M.metal);
      beam(m,[0,.662*h,0],[0,.834*h,z],.085,zinc);
      beam(m,[0,.979*h,0],[0,.847*h,z],.082,iron);
      m.rod([0,.741*h,z],[0,.845*h,z],.142,.133,ice,M.glass,5);
      for(let j=0;j<5;j++)beam(m,[0,.74*h+.202*j,z],[0,.74*h+.202*j+.106,z],.237,
        cyan,M.glass,7);
    }
    m.box(0,h,0,.957,.254,.957,red,M.paint);
    orb(m,0,h+.231,0,.18,.244,fire,M.light,1,6);
  }

  function receiver(m,world) {
    m.turn([[-.322,2.621,iron],[1.028,2.513,slate],[1.264,1.982,zinc],
      [3.576,1.621,night],[3.854,1.968,brass]],12,ashlar,false);
    const dish=world.move(m.at(0,4.039,0),t=>[0,0,0,.827*sin(t*.532)]);
    for(const s of both){
      dish.rod([s*1.492,-.271,0],[s*1.214,2.938,0],.348,.216,zinc,M.metal,6);
      beam(dish,[s*1.213,2.917,-.255],[s*.251,2.92,-.255],.139,iron);
    }
    const p=(a,r)=>[r*cos(a),3.141+.83*r*sin(a)+r*r*.059,.546*r*r*.16-.516*r*sin(a)];
    for(let j=0;j<20;j++){
      const a=j*TAU/20, b=(j+1)*TAU/20;
      const c=j%2?0xaac6d5:0xcedfe4;
      dish.tri(p(0,0),p(a,.916),p(b,.916),c,M.metal);
      for(const r of [.916,1.832,2.748]){
        dish.quad(p(a,r),p(a,r+.916),p(b,r+.916),p(b,r),c,M.metal);
      }
      beam(dish,p(a,3.664),p(b,3.664),.081,night);
      if(!(j%5))beam(dish,p(a,3.664),[0,5.013,3.197],.087,iron);
    }
    orb(dish,0,5.018,3.213,.38,.36,red,M.paint);
  }

  function stormLight(m,world) {
    m.turn([[-.831,2.416,night],[.674,2.27,ashTone],[.967,2.192,silver],
      [6.247,1.584,teal],[6.399,2.317,brass],[6.765,2.417,iron]],9,ashlar,false);
    for(let j=0;j<9;j++){
      const f=m.at(0,0,0,(j+.5)*TAU/9);
      beam(f,[0,.941,2.056],[0,6.192,1.508],.136,j%3?zinc:brass);
      beam(f,[0,6.768,1.674],[0,9.169,1.674],.086,iron);
      beam(f,[0,6.725,2.242],[0,7.672,2.242],.057,brass);
      beam(f,[0,7.668,2.242],[1.441,7.668,1.719],.064,brass);
    }
    m.turn([[9.047,2.126,night],[9.379,2.134,teal],[10.526,.16,brass]],9,M.metal,false);
    m.rod([0,10.437,0],[0,11.31,0],.078,.049,iron,M.metal);
    const lamp=world.move(m.at(0,7.999,0),t=>[0,0,0,.894*t]);
    for(const s of both){
      const f=lamp.at(0,0,0,s>0?0:PI);
      lens(f,.901,0,.478,zinc);
      lens(f,.782,.47,.407,cyan,M.light);
      orb(f,0,0,.826,.687,.697,spark,M.light,.531);
    }
  }

  function faultBank(m,q,i,world) {
    if(i===1){
      // A hanging stone bridge over open water between separate sea stacks.
      // Keep the foam footprints apart at the base of its natural arch.
      for(const s of both){
        const p=m.at(s*8.288,0,-1.471,s*.261);
        coast(p,q,world,5.411,7.29,1.773,true);
        fault(p,q,4.719,s<0?15.732:12.963,s*.592,.968);
      }
      const curve=Array.from({length:18},(_,j)=>{
        const u=(j/17-.5)*PI;
        return loop(10,a=>{
          const r=q(1.886,2.772);
          return [(6.452+r*cos(a))*sin(u),1.22+(9.921+r*cos(a))*cos(u),
            -1.368-r*sin(a),cos(a)>.723?0xabc7da:tint(slate,q(.712,1.25))];
        });
      });
      m.skin(curve,M.rock,false);
      for(let j=-5;j<=5;j++){
        const f=m.at(j*.628,0,-.121);
        const y=9.859-j*j*.091;
        f.rod([0,y,0],[.062,y-q(.581,2.847),0],.278,.012,ice,M.ice,5);
      }
      flock(m.at(0,4.389,5.935),world,1.55,.74);
      return;
    }
    const [w,d,h]=[[14.374,9.828,1.58],[],[14.157,10.766,1.686],
      [11.729,12.376,2.417],[13.492,10.425,2.913]][i];
    const g=coast(m,q,world,w,d,h,true);
    if(i===0){
      fault(g.at(-3.946,0,-1.284),q,6.413,16.816,-1.717);
      fault(g.at(4.617,0,-1.946,-.372),q,5.193,12.313,2.712);
      fault(g.at(1.442,0,3.613),q,3.514,6.376,-.649,.485);
      flock(g.at(3.467,13.775,7.627),world,3.75);
    }else if(i===2){
      const towers=[[-7.296,12.617],[7.661,10.116]];
      for(const [x,y] of towers)powerMast(g.at(x,0,.437),y);
      for(const s of [-1,0,1]){
        const wire=Array.from({length:19},(_,j)=>{
          const u=j/18, [a,b]=towers;
          const y=(s?.742:1)*(a[1]+(b[1]-a[1])*u)-6.76*u*(1-u);
          return [a[0]+(b[0]-a[0])*u,y,.437+s*3.506];
        });
        pipe(g,wire,.073,iron,M.metal,4);
        if(!s)for(const j of [5,13])orb(g,...wire[j],.262,.273,red,M.paint,1,7);
      }
      fault(g.at(-1.131,0,-3.734),q,3.711,5.577,.491,.691);
      fault(g.at(1.517,0,4.671),q,2.472,4.178,-.483);
    }else if(i===3){
      const hut=g.at(1.428,0,1.617);
      hut.box(0,1.626,0,6.479,3.421,6.126,0x697f99,ashlar);
      hut.box(0,3.411,0,6.971,.31,6.389,iron,M.metal);
      face(hut,0,1.884,3.075,5.691,1.751,0xa9d1df,51);
      for(let j=-3;j<=3;j++)ledge(hut,j*.904,1.911,3.118,.082,1.891,.203,zinc,M.metal);
      hut.ladder(2.793,3.349,0,3.53,red);
      receiver(hut.at(0,3.539,0),world);
      fault(g.at(-5.001,0,-2.031),q,3.547,12.31,-.881,.787);
      fault(g.at(3.964,0,-4.883),q,3.071,6.693,1.569);
    }else{
      const bluff=g.at(-3.647,0,.42);
      bluff.turn([[-.244,4.871,night],[1.131,4.178,slate],[2.999,3.719,ashTone],
        [3.083,3.915,ice],[3.592,3.581,slate]],8,rubble,false);
      stormLight(bluff.at(0,3.557,0),world);
      fault(g.at(3.728,0,-1.893),q,4.338,13.245,1.871);
      fault(g.at(6.875,0,2.319),q,2.524,7.467,.983,.752);
      fence(g.at(-3.841,0,5.419),6.842,6,brass);
      keeper(g.at(-2.256,0,4.634,.651),red);
    }
  }

  // A cut gemstone lightning conductor. Each corner has a raised central
  // arris on both faces, with darker gold exposed on the thick edges.
  function bolt(m) {
    const rows=[
      [-2.623,0,-2.539,.022],[-1.077,3.857,3.481,5.886],
      [-3.361,4.886,1.111,6.413],[.557,10.429,3.518,10.429]
    ];
    const vertex=(i,t,z)=>{
      const [x,y,u,v]=rows[i];
      return [x+(u-x)*t,y+(v-y)*t,z];
    };
    for(let i=0;i<3;i++)for(const s of both){
      const edge=s<0?0:1;
      m.quad(vertex(i,edge,-.812),vertex(i+1,edge,-.812),
        vertex(i+1,edge,.812),vertex(i,edge,.812),copper,M.metal);
      for(const k of both){
        const from=vertex(i,edge,.813*k), to=vertex(i+1,edge,.813*k);
        const a=vertex(i,.527,1.244*k), b=vertex(i+1,.527,1.244*k);
        m.quad(from,to,b,a,s<0?hot:ochre,s<0?M.light:M.paint);
      }
    }
    for(const j of [0,3]){
      m.quad(vertex(j,0,-.812),vertex(j,1,-.812),vertex(j,1,.812),vertex(j,0,.812),copper,M.metal);
      for(const s of both)m.tri(vertex(j,0,.812*s),vertex(j,.527,1.244*s),
        vertex(j,1,.812*s),brass,M.metal);
    }
    m.box(-2.486,.103,0,1.212,.321,1.872,iron,M.metal);
    for(const s of both){
      const f=m.at(3.409*s,0,0);
      insulator(f,s<0?3.143:4.162,.774,5);
      orb(f,0,s<0?3.133:4.154,0,.69,.659,cyan,M.light,1,8);
    }
  }

  function stormCloud(m) {
    for(const [x,y,z,r] of [[-.216,7.667,.148,2.588],[-2.814,6.552,.347,1.929],
      [2.216,7.113,-.151,2.048],[3.67,6.174,.288,1.32],[-.347,6.165,.382,2.137]]){
      const c=mix(0x465269,0x99b8da,(y-6.134)*.583);
      orb(m,x,y,z,r,r*.801,c,M.paint,.897,11);
    }
    for(const s of both){
      const path=[[s*.747,7.471,s*1.91,.488],[s*2.013,5.818,s*2.19,.47],
        [s*.857,4.829,s*2.119,.354],[s*1.979,3.687,s*1.606,.413],
        [s*.681,2.814,s*.973,.338],[s*1.011,1.379,s*.778,.216],[0,.098,0,.109]];
      pipe(m,path,.356,spark,M.light,7);
      pipe(m,[path[2],[s*2.949,4.427,s*2.09,.209],[s*2.416,3.899,s*2.124,.143],
        [s*3.519,2.176,s*1.671,.081]],.178,cyan,M.light,6);
      pipe(m,[path[4],[s*.095,2.495,s*1.117,.165],[-s*.765,1.097,s*1.366,.05]],.132,blue,M.light,5);
      for(let j=0;j<3;j++){
        const f=m.at(s*(2.791+.727*j),3.109+.459*j,0);
        f.turn([[-.424,.076,blue],[-.231,.212,ice],[.143,.161,cyan],[.701,.017,spark]],6,M.glass);
      }
    }
  }

  atlas.add("caldera", {
    main:steamworks, shore:hotBank, barrier:ladle, emblem:comet,
    view:{distance:74,height:34.5,x:-.702}
  });
  atlas.add("thunder", {
    main:station, shore:faultBank, barrier:bolt, emblem:stormCloud,
    view:{distance:72,height:32.937,x:0}
  });
})();
