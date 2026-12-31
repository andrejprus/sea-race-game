(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {TAU,M,tint,mix,forms:{orb,ring}}=k;
  const {atlas,ashlar,both,face,ledge,adult,relief}=k.shore;
  const {PI,sin,cos,hypot}=Math;
  const snow=0xf5ffff, frost=0xc6f3ff, turquoise=0x65dcee, ice=0x429eca, deep=0x275a88;
  const pearl=0xfffae7, smoke=0x97b1bd, steel=0x486074, gunmetal=0x293848, black=0x131e28;
  const fire=0xfc5019, red=0xb82e17, amber=0xffac20, gold=0xffcf61, brass=0xb97629;
  const blue=0x066ac4, cobalt=0x074897, navy=0x113262, azure=0x24b8e3, pane=0x205072;
  const dusk=0x22234c, ink=0x10213e, violet=0x614da4, mint=0x68ffdc, lamp=0xffeda0;
  const line=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const circle=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));

  function rail(m,w,c=pearl,h=1) {
    const n=Math.ceil(w/1.53);
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,h*.5,0,.074,h,.077,c,M.metal);
    for(const f of [.51,1])m.box(0,h*f,0,w+.074,.076,.073,c,M.metal);
  }

  // A screw cast in manganese bronze. Each blade sweeps back around the
  // shaft while the pitch eases towards its thin, rounded trailing edge.
  function screw(m,r,n=10){
    const p=(a,d,z,c)=>[r*d*cos(a),r*d*sin(a),r*z,c];
    for(let i=0;i<3;i++){
      const rows=[];
      for(let j=0;j<=n;j++){
        const t=j/n,a=TAU*i/3+.6*t*t,d=.154+.838*t;
        const w=.025+.393*Math.pow(sin(.16+t*2.98),.59);
        const pitch=w*(.69-.51*t),h=.077-.066*t;
        rows.push([p(a-w,d,pitch,brass),p(a-.12*w,d,h,gold),
          p(a+w,d,-pitch,amber),p(a+.11*w,d,-h,brass)]);
      }
      m.skin(rows,M.metal);
      const b=rows.at(-1);
      m.quad(b[0],b[1],b[2],b[3],gold,M.metal);
    }
    const axle=(a,b,w,v,c)=>m.rod([0,0,r*a],[0,0,r*b],r*w,r*v,c,M.metal,16,true);
    axle(-.19,.137,.224,.24,brass);
    axle(.132,.181,.246,.226,gold);
    axle(.18,.28,.193,.139,amber);
    axle(.277,.309,.137,.111,gunmetal);
    axle(.306,.332,.068,.063,brass);
  }

  // All the shell plates follow the same set of transverse frames. At the
  // stem the waterlines recede sharply beneath the ice-riding forefoot.
  function hull(m){
    const stations=[[-15.72,2.52,3.4,.21],[-15.45,3.46,2.76,.12],
      [-14.45,4.38,1.27,.05],[-12.56,4.89,.66,0],[-10,5.09,.18,0],
      [-7,5.12,0,0],[-4,5.12,0,0],[-1,5.12,0,0],[2,5.12,0,0],[5,5.12,-.16,0],
      [7.6,5.05,-.42,.09],[9.78,4.86,-.76,.33],[12.25,4.37,-1.37,.76],
      [14.25,3.61,-2.14,1.21],[15.81,2.53,-3.16,1.51],[16.91,1.32,-4.13,1.74],
      [17.47,.29,-4.61,1.87]];
    const courses=[
      [2.91,.54,1,.04,0x762821],[3.57,.79,.69,.14,red],[4.83,.943,.409,.23,fire],
      [5.06,.954,.364,.26,navy],[5.49,.973,.31,.29,azure],[5.7,.98,.283,.33,cobalt],
      [7.32,.994,.12,.622,blue],[9.23,1,.017,.927,pearl],[9.51,1,.006,.96,navy],
      [9.78,.999,0,1,steel]];
    const path=(s,level)=>stations.map(([x,w,lean,rise],j)=>{
      const [y,beam,shift,sheer,c]=courses[level];
      return [x+lean*shift,y+sheer*rise,s*beam*w,tint(c,.974+.046*cos(j*2.31))];
    });
    const rim=courses.map((_,i)=>[...path(-1,i),...path(1,i).reverse()]);
    m.skin(rim,M.paint,false);
    m.cap(rim[0],[0,2.91,0,red],M.paint,true);
    const top=path(1,9),far=path(-1,9);
    for(let j=0;j<top.length-1;j++){
      m.quad(top[j],top[j+1],far[j+1],far[j],j%2?0x4b6367:0x516a70,M.metal);
      for(const row of [far,top]){
        const a=row[j],b=row[j+1];
        line(m,a,b,.114,pearl);
        for(const y of [.44,.89]){
          line(m,[a[0],a[1]+y,a[2]],[b[0],b[1]+y,b[2]],.036,pearl,M.metal,4);
        }
        for(const t of [0,.5]){
          const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;
          line(m,[x,y,z],[x,y+.91,z],.042,pearl,M.metal,4);
        }
      }
    }
    for(const s of both){
      const f=m.at(0,0,s*5.12,s<0?PI:0);
      relief(f.at(3.21*s,6.42,0),"31",2.05,snow,M.paint,.91);
      for(let j=0;j<10;j++){
        const d=f.at(s*(-9.07+1.04*j),8.43,0);
        d.rod([0,0,-.076],[0,0,.061],.264,.237,smoke,M.metal,10,true);
        d.rod([0,0,.06],[0,0,.081],.189,.19,j%4?black:lamp,j%4?M.glass:M.light,9,true);
      }
      for(let j=0;j<8;j++){
        const z=5.12*[.964,.97,.975,.98,.984,.988,.991,.993][j];
        m.box(-8.14,5.32+j*.29,s*z,j%2?.24:.48,.086,.084,pearl,M.paint);
      }
      // Recessed hawse and a stockless anchor seated against the flare.
      const a=m.at(12.99,9.4,4.13*s,s>0?.36:PI-.36);
      a.rod([0,0,-.48],[0,0,.15],.81,.69,steel,M.metal,12,true);
      a.rod([0,0,.143],[0,0,.192],.503,.49,black,M.metal,12,true);
      line(a,[0,.12,.16],[0,-1.05,.44],.164,gunmetal);
      for(const d of both){
        a.rod([0,-1,.437],[d*.63,-.79,.477],.188,.141,black,M.metal,6,true);
        a.rod([d*.63,-.79,.477],[d*.68,-.336,.467],.171,.035,gunmetal,M.metal,5,true);
      }
      const fender=m.at(-10.56,0,s*2.33);
      for(const dz of [-.47,.47]){
        fender.rod([0,9.73,dz],[0,10.43,dz],.34,.34,steel,M.metal,10);
        fender.rod([0,10.4,dz],[0,10.59,dz],.43,.414,amber,M.metal,10,true);
      }
    }
  }

  // Rounded-off corners, recessed window ribbons and reverse-raked glass
  // give the navigation bridge a wider field than the decks beneath it.
  function deckhouse(m,y,w,d,h,cut,n,rake){
    const edge=(x,z)=>[[x,-z+cut],[x,z-cut],[x-cut,z],[-x+cut,z],
      [-x,z-cut],[-x,-z+cut],[-x+cut,-z],[x-cut,-z]];
    const row=(t,f,c)=>edge(w+f,d+f).map(([x,z])=>[x,y+t*h,z,c]);
    const sill=rake?.307:.414,head=rake?.864:.799;
    const foot=row(0,-.06,smoke),bottom=row(sill,0,pearl),up=row(head,rake,pearl);
    m.skin([foot,row(.075,0,pearl),bottom],M.paint,false);
    m.cap(foot,[0,y,0,smoke],M.metal,true);
    m.skin([bottom,up],M.glass,false);
    const cap=row(1,rake+.17,smoke);
    m.skin([up,row(.922,rake+.17,blue),cap],M.paint,false);
    m.cap(cap,[0,y+h,0,steel],M.metal);
    for(let i=0;i<8;i++){
      const next=(i+1)%8,a=bottom[i],b=bottom[next],c=up[i],e=up[next];
      const count=i%2?1:i%4?n:Math.max(3,Math.floor(d*1.41));
      const nx=(b[2]-a[2])/hypot(b[2]-a[2],b[0]-a[0]),nz=(a[0]-b[0])/hypot(b[2]-a[2],b[0]-a[0]);
      const pt=(t,u,r=.031)=>[a[0]+(b[0]-a[0])*t+(c[0]-a[0])*u+nx*r,
        a[1]+(c[1]-a[1])*u,a[2]+(b[2]-a[2])*t+(c[2]-a[2])*u+nz*r];
      for(let j=0;j<count;j++){
        const l=(j+(rake?.035:.158))/count,r=(j+1-(rake?.035:.158))/count;
        const shade=(i+j)%4===1&&rake===0?0xc6883a:(i+j)%3?pane:0x103554;
        m.quad(pt(l,0),pt(l,1),pt(r,1),pt(r,0),shade,M.glass);
        m.quad(pt(l,.855,.052),pt(l,1,.052),pt(r,1,.052),pt(r,.855,.052),
          rake?azure:0x8dbbc7,M.metal);
        if(rake)line(m,pt(l,0,.078),pt(.38*l+.62*r,.638,.078),.027,black,M.metal,4);
      }
      line(m,a,b,.064,rake?cobalt:smoke);
    }
  }

  function rescueBoat(m){
    for(const x of [-1.23,1.23]){
      line(m,[x,0,-1.19],[x,2.39,-1.19],.105,steel);
      line(m,[x,2.32,-1.19],[x,3.32,.03],.114,pearl);
      line(m,[x,3.31,.03],[x,2.31,.03],.044,black);
    }
    m.turn([[.58,1.47,red,0,0,.201],[1.14,2.44,fire,0,0,.33],[1.32,2.41,black,0,0,.344],
      [1.459,2.43,fire,0,0,.32],[2.12,1.66,amber,0,0,.392],
      [2.37,1.28,fire,0,0,.367]],14,M.paint);
    for(let j=-1;j<=1;j++){
      const a=j*.42,b=m.at(1.71*sin(a),1.898,.688*cos(a),a*.39);
      b.quad([-.231,-.188,.095],[.231,-.188,.095],[.221,.188,-.029],[-.221,.188,-.029],black,M.glass);
    }
    for(const x of [-1,1])m.box(x,2.39,0,.206,.085,.88,pearl,M.paint);
  }

  function bridge(m,world){
    deckhouse(m.at(-1.41,0,0),9.78,6.53,3.88,2.61,.78,10,0);
    deckhouse(m.at(-.78,0,0),12.39,5.31,3.59,2.39,.592,8,0);
    deckhouse(m.at(1.95,0,0),14.78,2.16,3.38,1.96,.61,4,0);
    deckhouse(m.at(2.31,0,0),16.74,2.63,4.63,2.93,1.16,4,.361);
    for(const s of both){
      const a=m.at(0,0,0,s>0?0:PI);
      rail(a.at(s*-.86,12.39,3.99),10.7);
      rail(a.at(s*2.43,14.78,3.66),3.12);
      rail(a.at(s*2.31,19.67,4.99),3.09,pearl,.83);
      a.ladder(s*-.97,3.73,12.39,14.78,amber);
      for(const cx of [4.23,-4.51]){
        const d=a.at(cx*s,9.78,3.901);
        ledge(d,0,.99,0,.967,1.985,.082,smoke,M.metal);
        face(d,0,1.1,.089,.77,1.63,pearl,M.paint);
        face(d,0,1.58,.1,.54,.41,pane,M.glass);
        d.box(.21,1,.142,.22,.059,.089,gunmetal,M.metal);
      }
      rescueBoat(a.at(s*-3.65,14.78,4.19));
      a.rod([s*2.31,19.67,3.09],[s*2.31,20.31,3.09],.34,.201,smoke,M.metal,8);
      orb(a,s*2.31,20.79,3.09,.613,.611,pearl,M.paint,1,9);
      a.box(s*2.3,17.42,5.048,1.59,.188,.18,s===1?fire:mint,M.light);
    }
    const stack=m.at(-4.42,14.78,0);
    stack.turn([[0,2.12,steel,0,0,1.15],[1.14,2.13,pearl,0,0,1.163],
      [2.74,1.86,fire,-.27,0,1.11],[4.92,1.73,amber,-.69,0,1.09],
      [5.26,1.71,black,-.765,0,1.09],[6.68,1.55,gunmetal,-1.04,0,1.08]],14,M.paint,false);
    for(const s of both){
      const b=stack.at(-1.04,6.64,.734*s);
      b.turn([[-.25,.643,steel],[.58,.569,black,-.116],[.718,.615,gunmetal,-.139]],10,M.metal);
      b.rod([-.14,.718,0],[-.14,.757,0],.491,.491,black,M.matte,10,true);
    }
    const mast=m.at(1.22,19.67,0);
    mast.turn([[0,.49,steel],[3.01,.31,pearl,-.39],[5.69,.195,amber,-.77],
      [6.63,.163,pearl,-.86]],8,M.metal);
    for(const s of both){
      line(mast,[.17,0,s*1.37],[-.41,3.03,0],.127,pearl);
      line(mast,[-.62,4.39,0],[.09,0,3.68*s],.032,steel,M.metal,4);
      line(mast,[2.68,0,s*2.57],[2.68,3.47,s*2.57],.041,steel);
      mast.box(-.48,3.52,s*1.25,.23,.163,2.57,smoke,M.metal);
      mast.box(-.48,3.66,s*2.49,.29,.26,.29,s<0?mint:fire,M.light);
    }
    const radar=world.move(mast.at(-.86,6.516,0),t=>[0,0,0,1.49*t]);
    radar.turn([[0,.34,navy],[.31,.32,smoke],[.55,.21,pearl]],8,M.metal);
    radar.box(0,.676,0,4.29,.29,.26,pearl,M.paint);
    for(const s of both)radar.box(s*1.97,.676,0,.241,.314,.295,fire,M.paint);
    // Forward windlass, fairleads and a bowed breakwater on the forecastle.
    for(const s of both){
      const f=m.at(8.43,9.874,s*1.792);
      f.box(0,.32,0,2.24,.674,1.377,steel,M.metal);
      line(f,[.12,.889,-1.011],[.12,.889,1.011],.421,gunmetal);
      for(const j of both)f.rod([.12,.889,.461*j],[.12,.889,.613*j],.641,.641,fire,M.metal,10,true);
      line(m,[9.14,10.41,s*1.77],[13.31,11.02,s*2.3],.106,black);
      m.rod([14.92,11.1,s*1.533],[14.92,11.87,s*1.533],.26,.354,steel,M.metal,9,true);
    }
    for(let i=-3;i<3;i++){
      const p=(j,h)=>[6.912-.1*j*j+h*.208,9.82+h,j*1.321];
      m.quad(p(i,0),p(i+1,0),p(i+1,1.396),p(i,1.396),pearl,M.paint);
      line(m,p(i,1.396),p(i+1,1.396),.08,smoke);
    }
    // The provision crane is folded and pinned for the yard. Keep the
    // hydraulic ram and its rod concentric between the two hinge pins.
    const crane=m.at(10.591,10.154,0);
    crane.turn([[-.176,.843,steel],[.263,.84,smoke],[1.624,.618,pearl],
      [1.73,.907,black],[2.116,.88,fire]],12,M.metal);
    for(const s of both){
      line(crane,[0,1.975,s*.422],[1.736,3.719,s*.422],.317,fire,M.paint,7);
      line(crane,[1.736,3.719,s*.422],[3.923,2.218,s*.422],.258,amber,M.paint,7);
      line(crane,[.641,2.043,s*.608],[1.201,2.442,s*.608],.163,gunmetal);
      line(crane,[1.199,2.441,s*.608],[1.917,2.952,s*.608],.086,smoke);
      line(crane,[1.917,2.952,s*.608],[2.31,3.181,s*.444],.097,red);
    }
    for(const [x,y] of [[0,2.01],[1.736,3.719],[3.923,2.218]]){
      crane.rod([x,y,-.827],[x,y,.821],.208,.208,gunmetal,M.metal,9,true);
    }
    line(crane,[3.926,2.216,0],[3.926,1.051,0],.115,steel);
    line(m,[16.2,11.23,0],[16.2,14.47,0],.067,pearl);
    orb(m,16.2,14.47,0,.165,.197,amber,M.light,1,6);
  }

  function worker(m,h,c){
    adult(m,h,c,navy,1);
    m.turn([[h*.885,.162,amber],[h*.92,.174,amber],[h*.989,.121,amber],[h*1.01,.058,gold]],7,M.paint);
    m.turn([[h*.527,.233,gold],[h*.588,.244,pearl]],6,M.paint,false,false);
  }

  // Twin rails run along the caisson tops. The two lifting ropes and the
  // block translate as one assembly so their upper sheaves stay on the beam.
  function gantry(m,world){
    for(const s of both){
      const f=m.at(0,0,s*8.01,s>0?0:PI);
      for(const d of both){
        const x=d*3.43;
        f.box(x,3.8,0,1.94,.76,1.41,gunmetal,M.metal);
        for(const z of both)f.rod([x+z*.52,3.691,.5],[x+z*.52,3.691,.796],.381,.38,black,M.metal,9,true);
        const point=(u,y,v)=>[d*(3.46-.133*(y-4)+u),y,v];
        for(const z of both){
          const a=point(-.54,4,z*.631),b=point(.54,4,z*.631);
          const c=point(.54,23.38,z*.631),e=point(-.54,23.38,z*.631);
          f.quad(a,b,c,e,z>0?fire:red,M.paint);
          line(f,a,e,.082,amber);
          line(f,b,c,.082,amber);
        }
        for(const z of both)f.quad(point(z*.54,4,-.631),point(z*.54,4,.631),
          point(z*.54,23.38,.631),point(z*.54,23.38,-.631),red,M.metal);
        for(let i=0;i<5;i++){
          const y=4.26+i*.392;
          f.quad(point(-.56,y,.643),point(.56,y+.52,.643),point(.56,y+.916,.643),
            point(-.56,y+.396,.643),i%2?black:amber,M.paint);
        }
        line(f,[d*1.17,21.18,0],[d*1.17,23.71,-1.726],.23,fire);
      }
      f.box(0,9.12,0,5.51,.693,1.13,fire,M.paint);
      for(let j=0;j<4;j++){
        const a=9.14+j*3.441,b=a+3.441;
        line(f,[(j%2?1:-1)*(3.48-.133*(a-4)),a,0],[(j%2?-1:1)*(3.48-.133*(b-4)),b,0],.18,amber);
      }
      f.box(0,22.94,0,3.59,.66,1.83,red,M.metal);
      f.box(0,24.46,0,3.51,2.52,1.72,fire,M.paint);
      relief(f.at(0,23.74,.866),"31",1.381,pearl);
      f.box(0,25.79,0,3.83,.17,2.01,smoke,M.metal);
      rail(f.at(0,25.88,.879),3.49);
      f.box(0,22.43,.597,1.19,.41,1.35,gunmetal,M.metal);
      face(f,0,22.43,1.28,.97,.266,lamp,M.light);
    }
    const beam=m.at(0,0,0,PI/2);
    for(const s of both){
      const b=beam.at(0,0,s*1.33);
      for(const h of [23.67,25.52])b.box(0,h,0,17.35,.381,.41,fire,M.metal);
      for(let i=0;i<12;i++){
        const x=16.02*(i/12-.5);
        line(b,[x,i%2?23.67:25.52,0],[x+1.335,i%2?25.52:23.67,0],.127,amber);
      }
      b.box(0,23.43,0,16.06,.153,.554,steel,M.metal);
      rail(b.at(0,25.84,0),15.67,amber);
    }
    beam.box(0,25.73,0,16.09,.234,2.68,gunmetal,M.metal);
    const trolley=world.move(m.at(0,23.175,0),t=>[0,0,4.21*sin(.427*t)]);
    trolley.box(0,0,0,3.54,.493,2.19,fire,M.metal);
    trolley.box(0,-.441,0,2.23,.694,1.93,gunmetal,M.metal);
    for(const s of both){
      trolley.rod([s*.74,-.45,.875],[s*.74,-.45,1.069],.417,.42,amber,M.metal,11,true);
      line(trolley,[s*.74,-.45,0],[s*.233,-5.17,0],.066,black);
      line(trolley,[0,-5.44,0],[0,-7.41,s*.613],.064,steel);
    }
    trolley.box(0,-5.15,0,1.074,.832,.719,amber,M.paint);
    line(trolley,[0,-7.441,-.671],[0,-7.441,.671],.133,steel);
    screw(trolley.at(0,-7.441,0),1.883);
    const cab=m.at(1.69,20.07,-6.47);
    cab.box(0,.162,0,2.19,.41,1.67,fire,M.metal);
    cab.box(0,1.19,0,1.88,1.82,1.43,pane,M.glass);
    cab.box(0,2.13,0,2.22,.22,1.72,amber,M.metal);
    for(const s of both)for(const d of both)cab.box(s*.897,1.16,d*.697,.11,1.8,.134,amber,M.paint);
    line(cab,[0,2.17,0],[0,3.5,0],.323,steel);
  }

  function caisson(m,q,world){
    m.box(0,-.89,0,37.14,4.83,19.89,steel,ashlar);
    m.box(0,1.594,0,36.98,.276,19.77,gunmetal,M.metal);
    for(let i=-6;i<=6;i++){
      const x=1.93*i;
      m.box(x,2.19,0,1.18,.99,5.37,0x76513a,M.wood);
      m.box(x,2.796,0,1.41,.255,5.32,0xad7550,M.wood);
      for(const s of both){
        line(m,[x,1.67,s*5.69],[x,4.13,s*4.06],.183,steel);
        m.box(x,4.08,4.211*s,.74,.46,.39,0x92573e,M.wood);
      }
    }
    for(const s of both){
      const b=m.at(0,0,0,s<0?PI:0);
      b.box(0,2.263,8.05,36.81,1.49,3.78,steel,ashlar);
      b.box(0,3.087,8.05,36.95,.258,3.82,smoke,ashlar);
      b.box(0,3.29,8.01,36.49,.18,.327,black,M.metal);
      b.box(0,3.398,8.01,36.49,.073,.431,smoke,M.metal);
      b.box(0,2.82,9.974,36.95,.192,.119,amber,M.paint);
      for(let i=-7;i<=7;i++){
        const x=2.411*i;
        const c=tint(steel,q(.69,1.19));
        ledge(b,x,1.269,9.98,2.277,2.74,.064,c,M.metal);
        ledge(b,x-1.189,1.126,9.97,.153,3.317,.24,gunmetal,M.metal);
        if(i%3!==0){
          const rust=q(.27,1.09);
          face(b,x-.92,2.66-.51*rust,10.06,.142,rust,0x8e452c,M.metal);
          b.rod([x,1.83,10.041],[x,1.83,10.377],.368,.381,gunmetal,M.metal,9,true);
          b.rod([x,1.83,10.37],[x,1.83,10.411],.302,.302,black,M.metal,9,true);
        }else{
          ring(b,x,1.536,10.286,.713,.221,black,M.matte,0,TAU,11);
          line(b,[x,2.173,10.332],[x,3.14,9.893],.076,smoke);
        }
        if(i%2===0){
          b.box(x,3.229,6.53,1.37,.047,.31,amber,M.paint);
          b.rod([x,3.187,9.313],[x,3.714,9.313],.238,.197,black,M.metal,8);
          b.rod([x,3.683,9.313],[x,3.821,9.313],.299,.277,amber,M.metal,8,true);
        }
      }
      for(const d of both)b.ladder(d*10.447,10.267,.018,3.21);
      for(let j=-4;j<=4;j++)world.circle(b.at(j*3.94,0,8.32),2.06);
      const end=b.at(18.095,0,0,PI/2);
      end.box(0,1.687,0,12.41,.915,.913,steel,M.metal);
      end.box(0,2.208,0,12.4,.155,1,amber,M.paint);
      for(let j=-5;j<=5;j++)end.box(j,1.09,.523,.254,2.194,.311,gunmetal,M.metal);
      for(let j=-1;j<2;j++)world.circle(end.at(j*4.02,0,-1.56),2.139);
      worker(b.at(s*5.011,3.217,8.86,s*.82+PI),1.746,fire);
      for(let i=0;i<3;i++){
        b.box(9.26*s+i*1.141,3.698,9.02,1.084,.96,1.287,i===1?fire:blue,M.metal);
        for(const j of both)b.box(9.26*s+i*1.141+j*.364,3.71,9.02,.067,.986,1.321,smoke,M.metal);
      }
    }
  }

  function dock(m,q,world){
    const slip=m.at(0,0,0,-.319);
    caisson(slip,q,world);
    hull(slip);
    bridge(slip,world);
    gantry(slip.at(-12.871,0,0),world);
  }

  function stem(m){
    const flare=(r,t,y,c)=>[[r,y,-2.61,c],[r,y,.544,c],[.861*r,y,.67*t,c],[r*.429,y,.92*t,c],
      [.187,y,t,c],[-.187,y,t,c],[-r*.429,y,.92*t,c],[-.861*r,y,.67*t,c],[-r,y,.544,c],[-r,y,-2.61,c]];
    const rim=flare(3.21,4.68,5.71,pearl);
    m.skin([flare(1.546,2.14,0,red),flare(2.72,3.41,1.581,fire),flare(2.89,3.55,1.81,navy),
      flare(3,3.79,2.14,blue),flare(3.19,4.47,5.15,pearl),rim],M.paint,false);
    m.cap(rim,[0,5.71,0,steel],M.metal);
    for(const s of both){
      const a=m.at(s*1.971,4.387,3.513,.657*s);
      a.rod([0,0,-.461],[0,0,.24],.551,.466,smoke,M.metal,9,true);
      a.rod([0,0,.231],[0,0,.29],.339,.333,black,M.metal,8,true);
      line(m,[s*2.561,5.7,0],[s*2.561,6.71,0],.114,pearl);
      m.box(s*2.561,6.68,0,.388,.411,.39,s<0?mint:fire,M.light);
    }
    m.box(0,6.32,-.78,4.31,1.28,3.41,pearl,M.paint);
    m.box(0,7.37,-.63,4.86,.912,3.82,pane,M.glass);
    for(let i=-2;i<=2;i++)m.box(i*.899,7.37,1.29,.108,.945,.115,pearl,M.metal);
    m.box(0,7.99,-.61,5.26,.404,4.13,pearl,M.metal);
    m.box(0,8.721,-1.26,1.58,1.08,1.12,fire,M.paint);
    m.box(0,9.32,-1.26,1.67,.318,1.273,black,M.metal);
  }

  // The floe breaks in slabs, with short fault lines along the clear ice,
  // trapped blue bands and an uneven cap of soft snow. Tilt the entire
  // fracture plane, rather than shearing straight vertical columns.
  function slab(m,q,w,d,rise,angle,depth,n=9){
    const edge=circle(n,a=>{
      const t=a+q(-.145,.145),r=q(.776,1);
      const x=cos(t)*r,z=sin(t)*r;
      return [x*w,z*d,q(-.09,.076),q(.81,1.083)];
    });
    const row=(t,k,c)=>edge.map(([x,z,b,g])=>{
      const h=(t+b)*depth;
      return [k*x,rise+h*cos(angle)-z*k*sin(angle),k*z*cos(angle)+h*sin(angle),tint(c,g)];
    });
    const rows=[row(-1,.881,deep),row(-.71,1,ice),row(-.4,.953,turquoise),
      row(-.27,.968,ice),row(-.216,.948,frost),row(-.085,.979,frost),row(0,.816,snow)];
    m.skin(rows.slice(0,-1),M.ice,false);
    m.skin(rows.slice(-2),M.snow,false);
    m.cap(rows.at(-1),[0,rise+.047*depth,0,snow],M.snow);
    m.cap(rows[0],[0,rise-depth*cos(angle),-depth*sin(angle),deep],M.ice,true);
    if(w>2.66){
      for(const i of [1,3,n-2]){
        const a=rows.at(-1)[i],b=rows.at(-1)[(i+1)%n];
        const p=t=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+.021,a[2]*(1-t)+b[2]*t];
        const [u,v,w]=p(.347);
        const apex=[0,rise+.047*depth,0];
        const tip=[u*.313+.07,v*.313+apex[1]*.687+.026,w*.313+.029];
        m.tri(p(.29),p(.443),tip,0x88c8df,M.snow);
      }
    }
  }

  function floe(m,q,world,w,d,h,n=21){
    const phase=q(0,TAU);
    const edge=circle(n,(t,j)=>{
      const r=.936+.039*cos(t*5+phase)+q(-.084,.018);
      return [w*r*cos(t),d*r*sin(t),q(-.1,.089),q(.71,1.061)];
    });
    const row=(t,s,c)=>edge.map(([x,z,u,g])=>[x*s,t+u*h,z*s,tint(c,g)]);
    const surf=row(.01,1,ice),lip=row(h*.768,.964,turquoise);
    m.skin([row(-3,.89,deep),row(-.424,.994,deep),surf,row(.276*h,.952,ice),
      row(.469*h,.989,turquoise),lip],M.ice,false);
    const rim=edge.map(([x,z])=>[.783*x,h,.783*z,snow]);
    // Wind scours one edge down to blue ice. Across the floe, small
    // shelves of windblown snow overhang the more sheltered fractures.
    const drift=edge.map(([x,z,u,g],j)=>{
      const shift=sin(j*TAU/n+phase),r=.915+.054*shift+.049*sin(2.42*j);
      return [r*x,h*(.956+.707*u),r*z,tint(mix(frost,snow,.52+.45*shift),.816+.171*g)];
    });
    m.skin([lip,drift,rim],M.snow,false);
    m.cap(rim,[0,h,0,snow],M.snow);
    for(let i=0;i<n;i++){
      const [x,y,z]=drift[i],a=m.at(x*.954,y-.199,z*.954,i*1.914);
      const rise=.172+.386*(.5+.5*cos(i*2.293+phase));
      const wide=.793+.212*sin(i*.671);
      a.turn([[-.742,wide,ice,0,0,.622],[rise*.418,wide*.934,frost,.064,0,.61],
        [rise,wide*.469,snow,.143,0,.559]],5,M.snow,false);
      if(i%3===0){
        const [u,v,w]=lip[i];
        m.rod([x,y-.071,z],[u*.997,v-.613,w*.997],.158,.013,frost,M.ice,5);
      }
    }
    world.shoreline(m,surf,Math.min(w,d),1);
    return m.at(0,h,0);
  }

  function seals(m){
    for(const [x,z,r,a] of [[-4.1,2.1,1.12,-.94],[-2.13,3.8,.776,-.38],[1.68,3.49,1.27,.675],
      [3.7,1.14,.951,1.04],[5.01,2.61,.64,.41]]){
      const f=m.at(x,0,z,a);
      const coat=r<.84?0xd4e4e6:0x5c706f;
      orb(f,0,r*.282,0,r*.574,r*.426,coat,M.fabric,2.18,8);
      f.turn([[.273*r,r*.424,coat,0,r*.67],[.757*r,r*.341,coat,0,r*.921],
        [.989*r,r*.287,coat,0,r*.989]],7,M.fabric);
      orb(f,0,1.01*r,1.083*r,.337*r,.293*r,coat,M.fabric,1.13,8);
      orb(f,0,.965*r,1.337*r,.214*r,.127*r,smoke,M.fabric,.911,6);
      orb(f,0,1.013*r,1.504*r,.076*r,.064*r,black,M.matte,1,5);
      for(const s of both){
        f.rod([s*.163*r,1.06*r,1.17*r],[s*.229*r,1.14*r,1.34*r],.073*r,.047*r,black,M.glass,5,true);
        f.rod([s*.341*r,.374*r,.5*r],[s*.893*r,.083*r,.049*r],.17*r,.078*r,steel,M.fabric,5,true);
        f.rod([0,.287*r,-.869*r],[s*.29*r,.083*r,-1.47*r],.133*r,.097*r,gunmetal,M.fabric,5,true);
      }
    }
  }

  function pole(m,h){
    m.turn([[-.21,.344,steel],[.461,.296,smoke],[.551,.136,fire],[h*.735,.103,pearl],
      [h-.42,.096,red],[h,.089,fire]],7,M.metal,false);
    m.box(0,h-.318,0,.612,.673,.137,fire,M.paint);
    face(m,0,h-.29,.081,.485,.221,pearl,M.light);
  }

  function fieldStation(m,world){
    for(const s of both){
      m.box(0,.273,s*1.77,7.23,.52,.309,gunmetal,M.metal);
      const f=m.at(0,.492,s*2.059,s>0?0:PI);
      for(let j=-2;j<=2;j++){
        const d=f.at(j*1.224,0,0);
        ledge(d,0,j?1.653:1.101,0,.983,j?1.16:2.207,.083,pearl,M.paint);
        face(d,0,j?1.653:1.101,.09,.791,j?.917:2.014,j?pane:navy,M.glass);
        face(d,0,1.67,.11,.633,.31,j?lamp:azure,M.glass);
        if(j)d.box(0,1.643,.111,.075,.94,.096,smoke,M.metal);
      }
      f.box(0,-.227,.296,1.73,.389,.72,steel,M.metal);
    }
    m.box(0,1.953,0,6.53,2.923,4.099,fire,M.metal);
    m.box(0,3.534,0,6.882,.303,4.47,snow,M.snow);
    const a=m.at(1.65,3.65,0);
    a.turn([[0,.521,steel],[1.05,.282,smoke],[3.199,.186,pearl]],8,M.metal);
    for(const s of both)line(a,[s*1.417,.014,0],[0,2.346,0],.088,steel);
    const receiver=world.move(a.at(0,3.147,0),t=>[0,0,0,t*.53]);
    receiver.box(0,.311,0,3.337,.77,.431,smoke,M.metal);
    for(let i=-5;i<=5;i++)face(receiver,i*.277,.321,.227,.232,.519,navy,M.glass);
    m.box(-2.302,4.231,-.3,.328,1.38,.341,steel,M.metal);
    m.box(-2.302,4.982,-.3,.629,.189,.559,smoke,M.metal);
  }

  function derrick(m){
    for(const s of both){
      for(const d of both){
        const p=(u,v,t)=>[u*(2.32-1.6*t),.148+10.41*t,v*(1.68-1.17*t)];
        m.rod(p(s,d,0),p(s,d,1),.166,.124,fire,M.metal,6);
        for(let i=0;i<5;i++){
          const a=i/5,b=(i+1)/5;
          line(m,p(s,d,a),p(-s,d,b),.082,smoke,M.metal,4);
          if(s===1)line(m,p(d,s,a),p(d,-s,b),.074,amber,M.metal,4);
        }
      }
      line(m,[0,3.21,s*1.024],[6.76,9.23,s*.487],.226,amber);
      line(m,[0,10.47,s*.54],[6.76,9.23,s*.487],.046,steel);
      m.box(s*2.36,.282,0,.872,.571,4.697,gunmetal,M.metal);
    }
    m.box(0,10.66,0,2.029,.54,1.63,amber,M.metal);
    line(m,[6.76,9.23,-.514],[6.76,9.23,.514],.34,steel);
    line(m,[6.76,9.23,0],[6.76,5.25,0],.078,black);
    m.box(6.76,5.17,0,.686,.88,.619,fire,M.metal);
    ring(m,6.76,4.461,0,.38,.103,steel,M.metal,-PI*1.317,.27,10);
    m.box(0,3.02,0,4.143,.366,2.93,gunmetal,M.metal);
    m.box(-.417,4.161,0,2.31,1.983,2.343,pane,M.glass);
    m.box(-.417,5.2,0,2.55,.238,2.611,amber,M.metal);
    m.ladder(-1.095,1.477,.11,3.18);
  }

  function sector(m,world){
    m.turn([[-.41,1.977,steel],[.91,1.721,smoke],[1.229,1.39,red],
      [4.35,1.19,pearl],[7.34,1.064,red],[10.49,.918,fire],[11.28,1.996,pearl],
      [11.539,2.011,steel]],12,M.metal,false);
    for(let i=0;i<12;i++){
      const a=i*TAU/12,f=m.at(0,11.548,0,a);
      f.box(0,.541,1.879,.084,1.082,.083,smoke,M.metal);
      f.box(0,1.071,1.879,1.088,.078,.073,steel,M.metal);
      f.box(0,.862,1.161,.089,1.727,.124,gunmetal,M.metal);
    }
    m.ladder(0,1.349,.482,11.52);
    m.turn([[13.21,1.472,fire],[13.31,1.535,red],[14.318,.116,gunmetal]],12,M.metal,false);
    const lens=world.move(m.at(0,12.41,0),t=>[0,0,0,1.54*t]);
    lens.rod([0,0,-.626],[0,0,.356],.411,.618,brass,M.metal,12,true);
    lens.rod([0,0,.354],[0,0,.709],.603,.47,lamp,M.light,12,true);
    line(m,[0,14.23,0],[0,15.46,0],.055,pearl);
  }

  function pressure(m,q,i,world){
    const [w,d,h,angle]=[[13.6,8.7,1.61,.31],[11.6,10.47,2.43,-.27],[13.83,9.6,1.86,.13],
      [12.13,8.921,2.17,-.37],[13.32,8.1,1.84,.22]][i];
    m=m.at(0,0,0,angle);
    const f=floe(m,q,world,w,d,h);
    const spines=[
      [[-6,-3,6,.22,1.19],[1,-3,4,-.17,.927],[6,-4,5.6,-.691,1.226]],
      [[-6,-1,5.11,1.51,1.31],[-4,-4,4,.259,1.201],[3,-5,6.2,-.37,1.208]],
      [[-6,-4,6,.19,1.23],[-1,-3,7,-.681,1.267],[2,-3,5.3,.58,.9],[6,-3,4.6,-.53,1.11]],
      [[-6,-1,4.63,.93,1.239],[-1,-4,5,.24,.962],[5,-3,6.76,-.81,1.147]],
      [[-5,-2,7,1.001,1.239],[-4,-2,6,.49,1.276],[6,-2,4.65,-1.034,1.294]]
    ][i];
    for(const [x,z,d,a,b] of spines){
      slab(m.at(x,0,z,a),q,3.543,d,d*sin(b)*.868,b,2.241,11);
      slab(m.at(x+.91,0,z+.322,a-.472),q,2.184,d*.699,d*sin(b)*.576,b-.23,1.683,7);
    }
    for(let j=0;j<8;j++){
      const t=j*TAU/8+.15,b=m.at(.829*w*cos(t),0,.87*d*sin(t),PI*.5-t);
      slab(b,q,q(1.3,2.49),q(1.4,2.53),h*q(.375,.768),q(-.24,.47),1.726,6);
    }
    if(i===0){
      const b=f.at(-1,-.33,2.76,-.211);
      rescueBoat(b);
      b.box(0,.558,0,3.481,.522,.941,gunmetal,M.metal);
      worker(f.at(2.546,0,3,.32),1.764,fire);
      pole(f.at(-5,0,2),5.381);
      pole(f.at(5,0,1),3.972);
    }else if(i===1){
      derrick(f.at(-1.117,0,2.212,.087));
      worker(f.at(2.11,0,3.613,.76),1.701,amber);
    }else if(i===2)seals(f);
    else if(i===3){
      fieldStation(f.at(0,0,2.442,-.172),world);
      pole(f.at(5.262,0,1.326),4.421);
    }else{
      sector(f.at(.664,0,1.921),world);
      pole(f.at(5.463,0,2.913),4.58);
    }
  }

  atlas.add("breaker",{
    main:dock,shore:pressure,barrier:stem,emblem:m=>screw(m.at(0,5.21,0),5.243,14),
    view:{distance:57,x:2.9}
  });

  // Fold each ray along a deep, polished ridge. The reverse side has its
  // own crown so the star is still readable when approached from behind.
  function lodestar(m,r,type){
    const beacon=type==="gate",rock=type==="ice";
    const band=rock?blue:brass,edge=rock?frost:gold;
    const p=(a,d,z)=>[d*r*sin(a),d*r*cos(a),z*r];
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const len=beacon?i%2?.466:i%4?.723:1:rock?1:i%2?.718:1;
      const root=beacon?.216:rock?.441:.375;
      const point=(side,z,s)=>{
        const b=a+side*PI/8;
        return [p(b,s*root,z),p(a,s*len,z)];
      };
      for(const d of both){
        const [u,v]=point(d,-.052,1),[w,x]=point(d,.052,1);
        m.quad(u,w,x,v,band,M.metal);
        for(const z of both){
          const c=rock?(d>0?turquoise:ice):(d>0?gold:0xe79826);
          const [l,h]=point(d,z*.052,1),[lo,hi]=point(d,z*.074,.893);
          const mid=p(a,root*.671,z*(rock?.371:.231));
          m.quad(l,h,hi,lo,edge,M.metal);
          m.tri(lo,hi,mid,beacon?d>0?mint:ice:c,rock?M.ice:M.metal);
          m.tri(lo,mid,p(0,0,z*.271),band,M.metal);
          const b=[.71*mid[0]+.29*lo[0],.71*mid[1]+.29*lo[1],.71*mid[2]+.29*lo[2]+.011*z];
          const v1=p(a,root*.671,mid[2]/r+.003*z);
          const v2=p(a,len*.893,.077*z);
          m.tri(v1,b,v2,rock?mint:d<0?amber:lamp,M.light);
        }
      }
    }
    for(const s of both){
      m.rod([0,0,s*.164*r],[0,0,s*.312*r],r*.236,r*.191,band,M.metal,12,true);
      m.rod([0,0,s*.311*r],[0,0,s*.333*r],r*.19,r*.164,edge,M.metal,12,true);
      orb(m,0,0,s*.341*r,r*.153,r*.153,rock?fire:beacon?azure:lamp,M.light,.624,10);
    }
  }

  function north(m){
    const f=m.at(0,5.31,0);
    ring(f,0,0,-.17,3.078,.168,gold,M.metal,0,TAU,32);
    for(let i=0;i<16;i++){
      const a=(i+.5)*TAU/16;
      f.rod([2.952*cos(a),2.952*sin(a),-.17],[3.358*cos(a),3.358*sin(a),-.17],
        .111,.056,pearl,M.metal,5,true);
    }
    lodestar(f,5.29,"gate");
  }

  function skerry(m,q,world){
    const edge=circle(51,(t,j)=>{
      const r=.93+.038*sin(3*t-.9)+.034*sin(7*t)+q(-.041,.033);
      return [r*cos(t),r*sin(t),q(-.061,.082),q(.79,1.14)];
    });
    const row=(w,d,h,c)=>edge.map(([x,z,b,g])=>[w*x,h+b,z*d,tint(c,g)]);
    const surf=row(20.24,19.86,.016,deep),cap=row(19.76,19.43,1.661,smoke);
    m.skin([row(19.673,19.164,-3.18,gunmetal),row(19.84,19.411,-.311,steel),surf,
      row(19.682,19.22,.563,gunmetal),row(20.084,19.713,.921,steel),cap],M.rock,false);
    const rim=circle(edge.length,t=>[15.51*cos(t),2.287,15.641*sin(t),snow]);
    m.skin([cap,row(19.28,19.03,1.973,frost),rim],M.snow);
    m.cap(rim,[0,2.287,0,snow],M.snow);
    world.shoreline(m,surf,19.57,1);
    for(let i=0;i<edge.length;i+=2){
      const [x,,z]=surf[i],b=m.at(.943*x,-.23,.943*z,i*2.311);
      const h=q(.976,2.671),w=q(.712,1.599);
      b.turn([[-1.88,w*.875,gunmetal],[.2,w,steel],[h*.81,w*.906,0x67788c,.137],
        [h*.91,w*.919,frost,.193],[h,w*.762,snow,.206]],6,M.rock,false);
    }
    return m.at(0,2.287,0);
  }

  // Brass ribs follow true meridians. The glazing in between follows
  // staggered courses of triangles with brighter edges at the horizon.
  function cupola(m,q,r,h){
    const n=28,steps=9;
    const polar=(t,a,off=0)=>[(r+off)*cos(t)*sin(a),(h+off)*sin(t),(r+off)*cos(t)*cos(a)];
    const panes=(i,j,off=0)=>polar(.162*i,(j+(i%2)*.5)*TAU/n,off);
    for(let i=0;i<steps;i++){
      const color=mix(0x256fa2,dusk,i/steps);
      for(let j=0;j<n;j++){
        const a=panes(i,j),b=panes(i,j+1),c=panes(i+1,j),d=panes(i+1,j+1);
        const first=tint(color,q(.73,1.187)),last=mix(color,0x678fd8,q(.017,.432));
        if(i%2){
          m.tri(c,a,d,first,M.glass);
          m.tri(a,b,d,last,M.glass);
        }else{
          m.tri(a,b,c,first,M.glass);
          m.tri(b,d,c,last,M.glass);
        }
        const u=panes(i,j,.041),v=panes(i+1,j,.041);
        line(m,u,v,.039,0x7daac1,M.metal,4);
        line(m,u,panes(i+1,j+(i%2?1:-1),.041),.037,0x6485a9,M.metal,4);
        if(!(i%3))line(m,u,panes(i,j+1,.041),.057,smoke,M.metal,4);
        if((i*3+j)%7===0){
          const [x,y,z]=panes(i,j,.117);
          orb(m,x,y,z,.139,.139,j%2?mint:lamp,M.light,1,6);
        }
      }
    }
    for(let j=0;j<n;j+=2){
      const a=j*TAU/n;
      for(let i=0;i<steps;i++){
        line(m,polar(.162*i,a,.127),polar(.162*(i+1),a,.127),.117,j%4?smoke:gold,M.metal,6);
      }
    }
    m.turn([[h*.962,1.75,ink],[h*.988,1.554,brass],[h+1.23,1.512,smoke],
      [h+1.691,1.168,pearl]],16,M.metal,false);
  }

  function gallery(m,q){
    const n=32;
    const levels=[[0,11.316,steel],[.486,11.498,smoke],[.642,11.452,ink],
      [1.052,11.212,pearl],[1.224,10.521,pane],[4.42,10.521,ink],[4.691,11.237,gold],
      [4.862,11.239,smoke],[5.01,10.723,pane],[7.473,10.723,ink],[7.633,11.381,pearl],
      [8.14,11.772,brass],[8.274,11.841,ink],[8.82,11.997,smoke],[9.037,11.842,snow],
      [9.18,10.681,ink]];
    m.turn(levels,n,M.metal,false,true,PI/n);
    for(let j=0;j<n;j++){
      const a=j*TAU/n,b=m.at(0,0,0,a);
      for(const upper of [false,true]){
        const y=upper?6.24:2.823,z=upper?10.682:10.482;
        const h=upper?2.447:3.188;
        const color=j%3?mix(dusk,0x326286,q(.39,.92)):0x5c514e;
        face(b,0,y,z,2.063,h,color,51);
        face(b,0,y+h*.362,z+.021,2.03,h*.236,j%3?azure:gold,M.glass);
        for(const s of both){
          b.box(s*.967,y,z+.089,.129,h+.114,.193,smoke,M.metal);
          if(!upper)b.box(s*.323,y,z+.074,.076,h+.069,.101,steel,M.metal);
        }
        b.box(0,y+.213*h,z+.092,2.031,.103,.112,ink,M.metal);
        b.box(0,y-.338*h,z+.108,2.03,.095,.134,brass,M.metal);
      }
      const col=b.at(0,0,0,PI/n).at(0,0,10.892);
      col.turn([[.983,.358,steel],[1.391,.321,brass],[1.572,.208,pearl],
        [4.212,.201,gold],[4.473,.342,ink]],7,M.metal,false,false);
      if(j%2===0){
        col.box(0,6.184,.054,.296,2.672,.391,pearl,M.metal);
        col.box(0,6.227,.27,.112,2.213,.054,j%4?mint:gold,M.light);
      }
      b.box(0,8.489,11.966,1.843,.137,.11,j%4?turquoise:gold,M.light);
      if(j%4===0){
        b.rod([0,8.463,11.872],[0,8.463,12.172],.344,.324,brass,M.metal,9,true);
        b.rod([0,8.463,12.172],[0,8.463,12.216],.211,.219,lamp,M.light,8,true);
      }
    }
  }

  function entrance(m){
    for(let i=0;i<7;i++){
      const z=16.09-.487*i,y=.177*(i+1);
      m.box(0,y*.5,z,8.706-i*.18,y,.558,steel,ashlar);
      m.box(0,y-.024,z+.217,8.764-i*.18,.067,.223,pearl,M.metal);
    }
    m.box(0,.622,11.443,7.963,1.24,3.132,smoke,ashlar);
    m.box(0,3.08,11.732,7.343,3.689,1.757,ink,M.metal);
    for(let j=-2;j<=2;j++){
      ledge(m,j*1.351,2.91,12.619,1.31,3.19,.162,gold,M.metal);
      face(m,j*1.351,2.927,12.788,1.176,3.043,j%2?0xa3692b:0x397995,51);
      face(m,j*1.351,4.031,12.798,1.146,.421,lamp,M.glass);
      m.box(j*1.351,3.738,12.851,1.198,.099,.122,ink,M.metal);
    }
    for(const s of both){
      m.box(s*.334,2.429,12.877,.086,.78,.111,brass,M.metal);
      for(const z of [11.77,13.191]){
        m.at(s*3.646,0,z).turn([[0,.357,brass],[1.39,.33,pearl],[1.61,.268,smoke],
          [4.463,.253,brass],[4.77,.361,gold]],8,M.metal,false);
      }
      for(const t of [0,.5,1])line(m,[s*3.684,1.177-.861*t,13.316+2.704*t],
        [s*3.684,2.224-.961*t,13.316+2.704*t],.063,steel);
      line(m,[s*3.684,2.224,13.316],[s*3.684,1.263,16.02],.077,gold);
    }
    m.box(0,4.813,12.021,8.93,.361,3.838,brass,M.metal);
    m.box(0,5.534,11.74,8.72,1.157,3.937,ink,M.metal);
    m.box(0,6.212,11.761,9.117,.197,4.272,pearl,M.metal);
    relief(m.at(.059,5.116,13.712),"POLARIS",.858,lamp,M.light,1.073);
    adult(m.at(-2.01,1.239,13.622,-.92),1.743,violet,ink,1);
    adult(m.at(-2.873,1.239,13.559,1.64),1.691,amber,steel,-1);
  }

  function orrery(m,world){
    ring(m,0,0,0,7.149,.186,gold,M.metal,0,TAU,60);
    ring(m,0,0,0,6.757,.067,mint,M.light,0,TAU,48);
    for(let j=0;j<36;j++){
      const t=j*TAU/36;
      const a=d=>[d*cos(t),d*sin(t),0];
      m.rod(a(6.718),a(j%3?7.213:7.604),j%3?.041:.108,.082,brass,M.metal,5,true);
    }
    // A bronze axle runs behind the star and reaches the rim at the nadir.
    for(const d of both){
      line(m,[0,-7.162,0],[d*2.839,-4,-2.324],.166,brass);
      line(m,[d*2.839,-4,-2.324],[0,0,-2.581],.134,brass);
    }
    line(m,[0,0,-2.76],[0,0,0],.197,steel);
    lodestar(world.move(m,t=>[0,0,0,0,0,t*.327+.19]),6.313,"sun");
    const tilt=1.267;
    const orbit=a=>[8.57*cos(a),8.57*sin(a)*cos(tilt),8.57*sin(a)*sin(tilt)];
    for(let j=0;j<52;j++)line(m,orbit(j*TAU/52),orbit((j+1)*TAU/52),.098,smoke,M.metal);
    for(const d of both)line(m,[d*7.125,0,0],[d*8.59,0,0],.146,gold);
    const planets=world.move(m,t=>[0,0,0,0,tilt,.236*t]);
    for(const [a,r,c] of [[.433,.862,0x2479cc],[2.51,.534,amber],[4.41,.671,violet]]){
      const p=planets.at(8.57*cos(a),8.57*sin(a),0);
      orb(p,0,0,0,r,r,c,M.metal,1,12);
      ring(p,0,0,0,r*1.09,.093,r>.7?mint:gold,M.light,0,TAU,18);
    }
  }

  // Splayed crystal blades. Each fan has an independent split, an inset
  // vein of clear ice and two differently coloured sides at the tip.
  function rosette(m,q,r,h,layers=2,n=9,color=turquoise){
    for(let i=0;i<layers;i++){
      const fld=i/(layers-.286),bloom=r*(1-.784*fld);
      const depth=r*(.278-.133*fld);
      for(let j=0;j<n-i*2;j++){
        const f=m.at(0,0,0,j*TAU/(n-i*2)+i*2.83+q(-.09,.09));
        const reach=bloom*q(.825,1),height=h*q(.82,1)*(.448+.731*fld);
        const bend=depth*q(-.317,.317),w=depth*q(.742,1.128);
        const foot=[0,-.483,.136*reach],core=[0,height*.29,.49*reach];
        const high=[bend*.84,.663*height,.538*reach],low=[bend*.49,.322*height,.772*reach];
        const apex=[bend,height,reach];
        const stripe=[bend*.88,.732*height,.859*reach];
        const hue=mix(ice,color,q(.52,.953)),shine=mix(color,snow,q(.421,.797));
        for(const s of both){
          const a=[w*s*.71,height*.162,.36*reach],b=[w*s+bend*.66,.568*height,.733*reach];
          f.tri(foot,a,core,deep,M.ice);
          f.tri(foot,a,high,ice,M.ice);
          f.tri(foot,low,a,hue,M.ice);
          f.quad(a,b,low,core,s>0?hue:ice,M.ice);
          f.tri(a,b,high,s<0?color:hue,M.ice);
          f.tri(high,b,apex,s<0?frost:shine,M.ice);
          f.tri(low,b,stripe,s>0?hue:shine,M.ice);
          f.tri(stripe,b,apex,s>0?shine:color,M.ice);
          if(i===0)line(f,b,apex,.024*r/4,shine,M.metal,4);
        }
      }
    }
    const p=m.at(0,0,0,q(0,TAU));
    p.turn([[-.327,.13*r,deep],[.467*h,.238*r,ice],[.628*h,.189*r,color,.04*r],
      [.811*h,.156*r,frost,.048*r],[h,.02*r,snow,.069*r]],6,M.ice,false);
  }

  function spire(m,h,c){
    m.turn([[-.491,1.271,ink],[.7,1.112,steel],[h*.547,1.133,dusk],
      [h*.921,.967,c,.384],[h,.169,pearl,.624]],6,M.metal,false);
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      line(m,[1.044*sin(a),.73,1.043*cos(a)],
        [.363+sin(a),h*.911,cos(a)],.073,c,M.light,5);
    }
    orb(m,.624,h+.184,0,.24,.307,lamp,M.light,1,7);
  }

  function planetarium(m,q,world){
    const base=skerry(m,q,world);
    const f=base.at(0,0,-1.62,.109);
    gallery(f,q);
    cupola(f.at(0,9.18,0),q,10.483,9.284);
    entrance(f);
    f.turn([[19.93,.783,brass],[20.63,.651,steel],[20.93,.412,brass]],12,M.metal);
    orrery(f.at(0,27.68,0),world);
    for(const s of both){
      const a=base.at(s*13.861,0,-2.631,.194*s);
      spire(a,s<0?12.453:17.81,s<0?mint:turquoise);
      spire(a.at(-s*1.807,0,-2.384),s<0?16.28:13.47,gold);
      spire(a.at(s*.73,0,2.669),s<0?8.21:11.03,violet);
      rosette(base.at(s*11.87,0,6.821),q,3.396,s>0?5.482:4.171,2,8,s<0?azure:mint);
      for(let j=0;j<4;j++){
        const b=base.at(s*(5.092+1.43*j),0,13.441-.942*j);
        b.turn([[0,.263,ink],[.871,.174,brass],[1.368,.136,steel]],7,M.metal);
        orb(b,0,1.596,0,.247,.317,lamp,M.light,1,7);
      }
    }
  }

  function receiver(m,world){
    m.turn([[-.381,2.17,ink],[.581,2.38,smoke],[1.179,1.537,steel],
      [4.862,.857,pearl],[5.173,1.513,brass]],10,M.metal,false);
    const f=world.move(m.at(0,5.11,0),t=>[0,0,0,.198+.771*sin(t*.366)]);
    for(const s of both){
      line(f,[.783*s,0,0],[1.381*s,2.42,0],.299,steel);
      f.rod([1.197*s,2.423,0],[1.666*s,2.423,0],.481,.47,amber,M.metal,9,true);
    }
    line(f,[-1.28,2.43,0],[1.28,2.43,0],.23,smoke);
    const focus=(a,r,t)=>[r*cos(a),2.43+r*.791*sin(a)+t*.612,t*.791-r*.612*sin(a)];
    const bowl=(a,r)=>focus(a,r,.691+.077*r*r);
    for(let j=0;j<26;j++){
      const a=TAU*j/26,b=TAU*(j+1)/26;
      const c=j%3?pearl:frost;
      f.tri(bowl(a,0),bowl(a,2.91),bowl(b,2.91),c,M.paint);
      f.quad(bowl(a,2.91),bowl(a,4.611),bowl(b,4.611),bowl(b,2.91),c,M.paint);
      line(f,bowl(a,4.611),bowl(b,4.611),.083,steel);
      line(f,focus(a,0,0),bowl(a,4.611),.051,smoke,M.metal,4);
      if(j%6===0&&j!==24)line(f,bowl(a,4.611),focus(0,0,4.911),.066,steel);
    }
    f.rod(focus(0,0,4.461),focus(0,0,5.13),.557,.296,amber,M.metal,8,true);
    f.rod(focus(0,0,5.13),focus(0,0,5.51),.31,.347,mint,M.light,7,true);
  }

  function grotto(m,q){
    const p=(a,r,z)=>[r*cos(a),1.344+r*sin(a),z];
    for(let j=0;j<14;j++){
      const a=j*PI/14,b=(j+1)*PI/14;
      const r=q(6.831,7.953),d=q(1.271,2.376),c=mix(ice,frost,q(.164,.803));
      const a0=p(a,4.511,d),a1=p(b,4.511,d);
      const b0=p(a,r,d),b1=p(b,r,d);
      for(const s of both){
        m.quad(p(a,4.5,s*d),p(b,4.5,s*d),p(b,r,s*d),p(a,r,s*d),c,M.ice);
      }
      m.quad(p(a,4.469,-d),p(a,r,-d),b0,a0,deep,M.ice);
      m.quad(p(b,4.469,-d),p(b,r,-d),b1,a1,ice,M.ice);
      m.quad(p(a,4.5,-d),p(b,4.5,-d),a1,a0,ice,M.ice);
      m.quad(b0,b1,p(b,r,-d),p(a,r,-d),snow,M.snow);
      if(j>2&&j<11){
        const [x,y,z]=p((a+b)*.5,4.679,d*.844);
        m.rod([x,y,z],[x+.11,y-q(.68,2.164),z+.11],.297,.03,frost,M.ice,5,true);
      }
    }
    for(const s of both)m.at(6.013*s,0,0).turn([[-1.239,2.58,deep],[.634,2.21,ice],
      [1.71,2.239,turquoise],[3.58,1.837,frost,-.547*s]],7,M.ice,false);
  }

  function armillary(m,world){
    m.turn([[-.493,2.18,steel],[.484,2.383,smoke],[.683,1.841,brass],[2.67,1.241,ink],
      [3.084,1.412,gold],[3.273,1.287,smoke]],12,M.metal,false);
    const g=m.at(0,7.41,0);
    ring(g,0,0,0,4.258,.192,gold,M.metal,0,TAU,32);
    ring(g.at(0,0,0,PI/2),0,0,0,4.216,.164,smoke,M.metal,0,TAU,32);
    line(g,[0,-4.272,0],[0,4.212,0],.116,brass);
    const wheel=world.move(g,t=>[0,0,0,t*.298,0,.79]);
    ring(wheel,0,0,0,3.704,.114,mint,M.light,0,TAU,27);
    line(wheel,[-3.689,0,0],[3.689,0,0],.073,brass);
    orb(wheel,0,0,0,1.479,1.443,blue,M.metal,1,13);
    ring(wheel,0,0,0,1.727,.124,gold,M.metal,0,TAU,18);
    orb(wheel,-3.583,0,0,.411,.421,lamp,M.light,1,9);
  }

  function fireball(m,q){
    for(let j=0;j<16;j++){
      const a=j*TAU/16,f=m.at(0,0,0,a);
      const t=q(-.11,.18);
      const ray=(r,y)=>[r*sin(a),y,r*cos(a)];
      f.quad([-.894,.011,4.517],[.894,.011,4.517],[.374,.029,1.879],[-.374,.029,1.879],dusk,M.rock);
      m.rod(ray(2.15,.049),ray(q(4.786,6.914),.047),.257,.024,j%2?fire:gold,M.light,5);
      f.at(0,0,4.239).turn([[-.262,.961,steel],[.341,1.087,ice],[1.174+t,.861,frost,.21,.53],
        [1.691+2*t,.377,snow,.227,.871]],5,M.ice,false);
    }
    const body=circle(11,(a,i)=>[cos(a),sin(a),q(.82,1.13),q(.647,1.19)]);
    const row=(y,r,c)=>body.map(([x,z,b,g],i)=>
      [.31*y+r*b*x,y+.187*sin(4*i+y),r*b*z,tint(c,g)]);
    const top=row(5.641,1.273,0x645668);
    m.skin([row(-.417,1.282,ink),row(.823,2.699,red),row(1.146,2.711,gunmetal),
      row(3.393,2.912,0x694e47),row(3.58,2.883,steel),top],M.rock,false);
    m.cap(top,[1.381,5.932,0,steel],M.rock);
    for(let i=0;i<7;i++){
      const a=i*TAU/7;
      const x=sin(a)*2.521,z=cos(a)*2.521;
      m.rod([.783+x,2.382,z],[1.389+1.101*x,3.25,1.121*z],.394,.108,fire,M.light,5,true);
    }
  }

  function flowers(m,q,i,world){
    const [w,d,h,a]=[[13.348,10.711,2.631,.174],[12.35,9.998,1.79,-.172],
      [13.026,8.967,2.32,.29],[12.46,10.21,2.042,-.251],[13.62,9.74,1.67,.43]][i];
    m=m.at(0,0,0,a);
    const f=floe(m,q,world,w,d,h,26);
    for(let j=0;j<8;j++){
      const t=(j+.21)*TAU/8;
      slab(m.at(w*.813*cos(t),0,d*.843*sin(t),1.57-t),q,2.27,1.923,h*.591,q(.061,.381),2.134,5);
    }
    if(i===0){
      rosette(f.at(-1,0,-1.867),q,8.71,14.831,3,12,turquoise);
      rosette(f.at(6.842,0,3.136),q,3.861,5.06,2,8,violet);
      rosette(f.at(-6.147,0,4.617),q,3.31,3.617,2,7,mint);
    }else if(i===1){
      receiver(f.at(-1.28,0,-1.63),world);
      rosette(f.at(6.021,0,2.183),q,4.133,7.741,2,10,mint);
      rosette(f.at(-6.419,0,3.438),q,3.557,4.496,2,8,ice);
    }else if(i===2){
      grotto(f.at(0,0,-.533),q);
      rosette(f.at(-6.91,0,2.634),q,4.726,5.801,2,11,azure);
      rosette(f.at(5.782,0,2.17),q,3.866,3.623,2,8,violet);
      rosette(f.at(-1.56,0,-4.21),q,5.761,14.736,2,9,turquoise);
    }else if(i===3){
      armillary(f.at(-2.39,0,-1.362),world);
      rosette(f.at(5.173,0,1.833),q,5.307,9.618,3,9,violet);
      adult(f.at(-3.576,0,3.061,PI+.28),1.68,amber,ink);
      adult(f.at(-2.187,0,2.881,PI-.53),1.807,red,navy,1);
    }else{
      fireball(f,q);
      rosette(f.at(-6.562,0,-2.377),q,4.667,9.26,3,9,turquoise);
      rosette(f.at(6.733,0,-2.467),q,4.87,6.296,2,8,azure);
    }
  }

  atlas.add("polaris",{
    main:planetarium,shore:flowers,barrier:m=>lodestar(m.at(0,4.82,0),4.82,"ice"),emblem:north,
    view:{distance:71,x:1,angle:.34}
  });
})();
