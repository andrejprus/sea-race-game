(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,ashlar,stucco,rubble,tile,turf,brick,face,ledge,relief,adult,spruce,blooms}=k.shore;
  const {sin,cos,PI}=Math;
  const sides=[-1,1], ink=0x152634, steel=0x476071, alloy=0xb6ccd1, milk=0xfff7dc, glass=0x216181;
  const orange=0xf47824, yellow=0xffc229, scarlet=0xc83928, blue=0x14426a, black=0x202530;
  const chestnut=0x884022, bark=0x472b26, honey=0xd68d4d, snow=0xf7fbff;
  const line=(m,a,b,r,c,mat=M.metal)=>m.rod(a,b,r,r,c,mat,5);
  const loop=(n,point)=>Array.from({length:n},(_,i)=>point(i*TAU/n,i));
  const plane=(m,x,y,z,w,h,c,mat=M.paint)=>face(m,x,y,z,w,h,c,mat);
  const creamMetal=0xe7e2ca;
  const interp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

  function fence(m,w,n,c=milk,h=.92,mat=M.paint) {
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,h/2,0,.079,h,.079,c,mat);
    for(const f of [.52,1])m.box(0,f*h,0,w+.08,.071,.071,c,mat);
  }

  function rescueRing(m,r) {
    const row=(s,z,c)=>loop(16,a=>[cos(a)*s*r,sin(a)*s*r,z*r,c]);
    const rings=[row(.6,-.13,scarlet),row(1,-.13,orange),row(1,.13,orange),row(.6,.13,scarlet)];
    for(let i=0;i<16;i++)for(let j=0;j<4;j++) {
      const b=rings[j],t=rings[(j+1)%4],n=(i+1)%16;
      m.quad(b[i],b[n],t[n],t[i],i%4?orange:milk,M.paint);
    }
  }

  // A ship's waterplanes narrow more sharply at the bow than at the transom.
  // 'x' runs along the keel. The stem rakes out with each successive strake.
  const stations=[[-.99,.58],[-.936,.91],[-.784,1],[.51,1],[.707,.926],
    [.847,.691],[.96,.29],[1,.035]];
  function hull(m,l,b,rows) {
    let lower;
    for(const [y,girth,rake,c] of rows){
      const half=s=>stations.map(([x,z])=>[x*l+(x>.5?rake:0),y,z*b*girth*s,c]);
      const row=half(-1).concat(half(1).reverse());
      if(lower)m.skin([lower.map(([x,h,z])=>[x,h,z,c]),row],M.paint,false);
      else m.cap(row,[0,y,0,c],M.paint,true);
      lower=row;
    }
    m.cap(lower,[0,lower[0][1],0,0x939789],M.metal);
  }

  // Hinges, bars and corrugations are confined to the exposed faces. With
  // two banks of containers the hidden centre walls never need ribs.
  function freight(m,c,s,detail=true) {
    m.box(0,.61,0,3.04,1.22,2.14,c,M.paint);
    if(!detail)return;
    const wall=m.at(0,0,s*1.07,s<0?PI:0),shade=tint(c,.6);
    for(const e of sides){
      ledge(wall,e*1.45,.61,0,.135,1.23,.041,tint(c,1.23),M.paint);
      plane(wall,0,.61+e*.54,.043,2.82,.094,shade);
      plane(wall,e*1.433,.61+e*.533,.063,.071,.059,ink);
    }
    for(let i=-5;i<=5;i++){
      const x=i*.24;
      plane(wall,x,.61,.022,.085,.925,tint(c,.77));
      plane(wall,x+.072,.61,.024,.044,.925,tint(c,1.14));
    }
    plane(wall,-1.09,.86,.036,.331,.17,milk);
    plane(wall,-1.08,.87,.047,.22,.059,steel);
    const door=m.at(1.522,.61,0,PI/2);
    for(const e of sides){
      plane(door,e*.526,0,.009,.97,1.11,shade);
      plane(door,e*.526,0,.021,.9,1.04,c);
      for(const x of [.21,.78])plane(door,e*x,0,.044,.051,1.14,alloy,M.metal);
    }
  }

  function bridgeWindow(m,w,h,n,c=milk) {
    plane(m,0,0,.009,w,h,ink);
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),u=w/n;
      plane(m,x,0,.027,u-.094,h-.091,i%3?glass:0x327da0,M.glass);
      plane(m,x,h*.372,.037,u-.097,h*.069,0x80bed2,M.glass);
      if(i)ledge(m,x-u/2,0,0,.076,h,.078,c,M.paint);
    }
    for(const s of sides)ledge(m,0,h*.53*s,0,w+.21,.117,.127,c,M.paint);
  }

  function scanner(m,world,r) {
    const radar=world.move(m,t=>[0,0,0,1.73*t]);
    radar.box(0,.097,0,r*2,.24,.21,milk,M.paint);
    for(const s of sides)radar.box(s*r*.93,.112,0,.16,.265,.257,scarlet,M.paint);
  }

  function ship(m) {
    hull(m,13.43,3.09,[[-1.58,.78,-1.79,0x61291d],[-.87,.95,-1.16,0x8c3324],
      [.31,1,-.93,0xd64623],[.55,1,-.85,ink],[2.46,1,-.27,0x103860],
      [2.62,1,-.21,milk],[2.93,1.015,0,blue],[3.04,1.019,.05,alloy]]);
    const colors=[0xc7402a,0xe68c23,0x137677,0x245288,0xa03b34,0xd7daca,0x296886];
    for(const s of sides) {
      const broad=m.at(0,1.47,s*3.1,s<0?PI:0);
      relief(broad.at(-s*4,-.627,0),"SUEZ",1.3,milk,M.paint,1.32);
      for(let j=0;j<4;j++)plane(broad,s*6,.21*j-.28,.028,j%2?.32:.186,.086,milk);
      plane(broad,s*2.81,.27,.021,3.42,.054,0x6593b1);
      fence(m.at(-10.7,3.04,s*2.92),3.7,5,milk,.71);
      m.box(-10.76,3.09,s*2.72,3.79,.15,.65,0xadb4aa,M.metal);
      m.box(-.59,3.18,2.465*s,16.56,.31,.16,0x657879,M.metal);
      for(let j=0;j<5;j++){
        const count=[2,3,3,2,2][j];
        const host=m.at(-6.37+j*3.19,3.07,1.105*s);
        for(let r=0;r<count;r++)freight(host.at(0,1.267*r,0),colors[(2*j+r*4+s+4)%7],s);
        for(const e of sides)line(host,[e*1.48,.019,s*1.26],[e*1.06,1.91,s*1.121],.033,alloy);
      }
    }
    const house=m.at(-10.32,3.04,0);
    house.box(0,2.01,0,3.38,4.06,4.4,0xe1e6dd,M.paint);
    for(let j=0;j<3;j++){
      const y=j*1.36;
      house.box(0,y+.04,0,3.81,.142,4.92,alloy,M.metal);
      for(const e of sides){
        const f=house.at(0,y,e*2.209,e<0?PI:0);
        for(let i=-1;i<=1;i++){
          plane(f,i*.94,.786,.024,.643,.47,steel);
          plane(f,i*.94,.786,.035,.507,.348,ink,M.glass);
        }
        if(j>0)fence(house.at(0,y+.1,e*2.43),3.52,5,milk,.55);
        const end=house.at(e*1.694,y+.75,0,e*PI/2);
        bridgeWindow(end,3.69,.55,5);
      }
    }
    house.box(0,4.2,0,4.53,.39,6.31,milk,M.paint);
    house.box(.42,4.997,0,3.25,1.41,5.48,ink,M.glass);
    house.box(.32,5.79,0,3.89,.32,6.01,milk,M.paint);
    for(const e of sides){
      bridgeWindow(house.at(.42,5.06,e*2.754,e<0?PI:0),3.21,1.19,4);
      bridgeWindow(house.at(.42+e*1.634,5.06,0,e*PI/2),5.41,1.19,7);
      house.box(-.76,5.996,e*2.72,.45,.17,.247,e>0?0xf93e29:0x19e485,M.light);
      rescueRing(house.at(.84,4.17,e*3.177,e<0?PI:0),.34);
      house.rod([-.92,5.893,e*1.8],[-1.06,7.44,e*1.8],.044,.027,alloy,M.metal);
    }
    house.box(-1.38,4.49,0,1.5,5.82,1.68,scarlet,M.paint);
    house.box(-1.38,7.56,0,1.59,.48,1.79,black,M.metal);
    for(const s of sides)house.rod([-1.38,7.68,s*.41],[-1.57,8.059,s*.41],.266,.266,ink,M.metal,9,true);
    line(house,[.49,5.91,0],[.49,9.78,0],.082,milk);
    for(let i=0;i<3;i++)line(house,[.49,7.11+i,-1.19+i*.29],[.49,7.11+i,1.19-i*.29],.054,milk);
    house.box(.49,9.881,0,.21,.23,.21,scarlet,M.light);
    // Raised focsle with toe rails following the actual sweep of the bow.
    for(const e of sides) {
      const rail=stations.slice(3).map(([x,z])=>[x*13.39,3.78,e*z*3.067]);
      for(let j=0;j<rail.length;j++){
        const [x,y,z]=rail[j];
        line(m,[x,3,z],rail[j],.041,milk);
        if(j)line(m,rail[j-1],rail[j],.052,milk);
        if(j===2)m.rod([x-.356,3,z*.68],[x-.356,3.42,z*.68],.25,.25,ink,M.metal,9,true);
      }
      line(m,[10.29,3.1,e*1.12],[11.74,5.41,0],.036,alloy);
      m.box(8.68,3.31,e*1.16,1.23,.501,.984,steel,M.metal);
      m.rod([8.68,3.55,e*1.16],[8.68,3.79,e*1.16],.373,.373,ink,M.metal,10,true);
    }
    line(m,[11.74,3.02,0],[11.74,6.62,0],.076,milk);
    line(m,[11.74,5.73,-.741],[11.74,5.73,.741],.048,milk);
    m.box(11.74,6.71,0,.201,.233,.201,yellow,M.light);
  }

  function quay(m,world,w,d,h) {
    m.box(0,(h-3)*.5,0,w,h+3,d,0x948679,ashlar);
    m.box(0,-.041,0,w+.038,.917,d+.038,0x5b594d,rubble);
    m.box(0,h-.19,0,w+.134,.288,d+.134,0x595c5c,M.matte);
    m.box(0,h-.078,0,w+.186,.161,d+.186,0xd6c6af,ashlar);
    for(const s of sides){
      const n=Math.ceil(w/4.2);
      for(let j=0;j<n;j++)
        world.circle(m.at(w*((j+.5)/n-.5),0,s*d*.29),Math.min(w/n*.57,d*.31));
    }
    return m.at(0,h,0);
  }

  function gateLeaf(m,s,w,h) {
    const f=m.at(s*w*.5,h*.5,0);
    f.box(0,0,0,w,h,.47,0x912d28,M.paint);
    for(const e of sides){
      const a=f.at(0,0,e*.246,e<0?PI:0);
      for(let j=0;j<4;j++){
        const x=(j/3-.5)*(w-.18);
        ledge(a,x,0,0,.143,h,.215,scarlet,M.paint);
        if(j<3)line(a,[x,-h*.444,.09],[x+(w-.18)/3,h*.443,.09],.103,tint(scarlet,1.44),M.paint);
      }
      for(const d of sides)ledge(a,0,h*.458*d,0,w,.29,.221,orange,M.paint);
      ledge(a,0,h*.21,0,w,.28,.198,milk,M.paint);
    }
  }

  function gate(m) {
    for(const s of sides) {
      gateLeaf(m,s,3.17,4.573);
      const f=m.at(s*3.64,0,0);
      f.box(0,2.94,0,.98,5.88,2.08,steel,M.metal);
      f.box(0,5.998,0,1.49,.74,2.47,yellow,M.paint);
      for(const e of sides){
        f.box(0,2.96,e*1.034,.23,5.81,.22,alloy,M.metal);
        f.box(0,5.987,e*1.24,.8,.28,.094,ink,M.glass);
      }
      f.rod([0,6.34,0],[0,6.86,0],.19,.196,s>0?0x2ceb90:scarlet,M.light,7,true);
      for(const y of [.49,2.24,4.11])f.rod([-s*.5,y-.23,0],[-s*.5,y+.23,0],.236,.236,ink,M.metal,7,true);
    }
    m.box(0,5.31,0,6.37,.322,1.33,steel,M.metal);
    fence(m.at(0,5.46,.543),6.2,7,yellow,.66);
  }

  function freightEmblem(m) {
    hull(m,4.46,1.59,[[0,.79,-1.19,scarlet],[.74,1,-.71,scarlet],[1.84,1,0,blue],[2,1.01,0,milk]]);
    const colors=[0x107188,0xf78229,0x279572,scarlet,yellow];
    for(let i=0;i<3;i++)for(let j=0;j<[2,3,2][i];j++){
      const p=m.at(-1.47+1.673*i,2+j*1.061,0);
      p.box(0,.51,0,1.61,1.024,2.41,colors[i+j],M.paint);
      for(const e of sides){
        const a=p.at(0,.507,1.213*e,e<0?PI:0);
        for(let r=-2;r<=2;r++)plane(a,.266*r,0,0,.117,.784,tint(colors[i+j],.73));
        plane(a,-.3,.24,.018,.38,.16,milk);
      }
    }
    m.box(-3.29,3.68,0,1.68,3.62,2.35,milk,M.paint);
    m.box(-3.29,5.631,0,2.01,.82,2.86,glass,M.glass);
    m.box(-3.29,6.093,0,2.14,.242,3.02,milk,M.paint);
    for(const e of sides){
      const a=m.at(-3.29,3.8,e*1.185,e<0?PI:0);
      for(let i=0;i<3;i++)plane(a,0,i-.846,.03,1.16,.414,blue,M.glass);
      for(const x of [-.44,0,.44])plane(a,x,1.836,.251,.087,.794,milk);
    }
    m.box(-3.55,6.537,0,.65,.78,.87,scarlet,M.paint);
    m.box(-2.66,6.922,0,.127,1.739,.15,milk,M.metal);
    m.box(-2.66,7.245,0,1.13,.14,.15,yellow,M.paint);
  }

  // Port Tawfik. A slewing lattice jib with open panels, a counterweight,
  // two independent stays and a snatch block travelling below the head.
  function crane(m,world,s) {
    const p=(x,y,z)=>[x*s,y*s,z*s];
    const strut=(a,b,r,c)=>line(m,p(...a),p(...b),r*s,c,M.paint);
    const block=(x,y,z,w,h,d,c)=>m.box(...p(x,y,z),w*s,h*s,d*s,c,M.paint);
    for(const a of sides)for(const e of sides){
      strut([a*2.35,.03,e*2],[a*1.41,6,e*1.42],.434,steel);
      strut([a*2.2,.61,e*1.94],[-a*1.47,5.87,e*1.42],.14,alloy);
      block(a*2.35,.31,e*2,1.3,.682,1.15,black);
      block(a*2.35,.773,e*2,1.51,.302,1.23,yellow);
    }
    block(0,5.92,0,4.28,.63,4.38,steel);
    m.rod(p(0,6.21,0),p(0,7.63,0),s*1.61,s*1.57,black,M.metal,16,true);
    block(-.92,7.83,0,8.36,.886,5.11,orange);
    block(-3.61,9.21,0,3.54,2.52,4.21,yellow);
    for(let i=0;i<3;i++)block(-4.37,8.83+i*.66,0,2.11,.123,4.34,steel);
    block(.42,9.25,1.39,3.95,2.56,2.06,creamMetal);
    block(.81,9.61,1.43,3.53,1.442,2.09,glass);
    block(.42,10.64,1.39,4.11,.284,2.36,yellow);
    for(let i=0;i<4;i++)block(-.891+1.141*i,9.64,2.483,.111,1.51,.118,milk);
    block(2.513,9.616,1.39,.141,1.58,.133,milk);
    const point=(t,e,d)=>[1.68+t*18.6,8.65+t*15.3+d*(2.15-1.11*t),e*(1.24-.67*t)];
    for(const e of sides){
      strut([-3.95,10.32,e*1.72],[-1.88,16.91,e*.92],.195,orange);
      strut([.48,8.12,e*1.16],[-1.88,16.91,e*.92],.18,yellow);
      strut([-1.88,16.91,e*.92],point(1,e,1),.072,ink);
      strut([-1.88,16.91,e*.92],point(.68,e,1),.053,steel);
      for(const d of [0,1])strut(point(0,e,d),point(1,e,d),.163,orange);
      for(let j=0;j<12;j++){
        const a=j/12,b=(j+1)/12;
        strut(point(a,e,j%2),point(b,e,1-j%2),.107,yellow);
        if(j%2===0)strut(point(a,e,0),point(a,e,1),.101,orange);
        if(s>.75)strut(point(a,e,0),point(b,-e,0),.071,orange);
      }
    }
    block(-1.88,16.938,0,.62,.642,2.34,orange);
    block(20.24,24.442,0,1.22,1.334,1.77,yellow);
    for(const e of sides){
      m.rod(p(20.23,24.47,e*.83),p(20.23,24.47,e*.943),.45*s,.45*s,steel,M.metal,10,true);
      strut([20.24,24.22,e*.53],[20.24,20.64,e*.28],.059,ink);
    }
    // A sliding lower cable sleeve stays hidden behind the head at the top
    // of the stroke. The weight remains clear of the cargo at full extension.
    const pulley=world.move(m.at(...p(20.24,18.64,0)),t=>[0,s*.92*sin(t*.82),0]);
    for(const e of sides)line(pulley,p(0,0,e*.284),p(0,3.11,e*.284),.059*s,ink);
    pulley.box(0,0,0,1.01*s,.99*s,1.14*s,yellow,M.paint);
    pulley.box(0,0,0,1.044*s,.222*s,1.17*s,ink,M.metal);
    const hook=[[0,-.39],[0,-.79],[-.39,-1.16],[-.2,-1.57],[.28,-1.58],[.43,-1.26]];
    for(let i=1;i<hook.length;i++)line(pulley,p(...hook[i-1],0),p(...hook[i],0),.136*s,steel);
  }
  function signalHouse(m,world,h) {
    const wall=0xe4c090;
    m.box(0,h*.48,0,4.92,h*.98,4.96,wall,stucco);
    for(const yaw of [0,PI/2,PI,-PI/2]) {
      const side=m.at(0,0,0,yaw).at(0,0,2.49);
      ledge(side,-1.66,h*.528,0,.52,h*.9,.29,0xb27b58,brick);
      ledge(side,1.66,h*.528,0,.52,h*.9,.29,0xb27b58,brick);
      for(let i=0;i<3;i++)bridgeWindow(side.at(0,h*(.321+.247*i),0),2.13,h*.101,3);
      if(!yaw){
        const f=side;
        ledge(f,0,1.15,0,1.71,2.31,.2,ink,M.metal);
        plane(f,0,1.17,.218,1.39,2.18,blue);
        plane(f,0,1.72,.232,.97,.56,glass,M.glass);
        ledge(f,0,2.44,0,2.51,.147,1.004,creamMetal,M.paint);
      }
    }
    const b=m.at(0,h,0);
    b.box(0,-.451,0,6.1,1.09,6.1,steel,M.metal);
    b.box(0,.086,0,8.03,.473,7.12,milk,M.paint);
    b.box(0,1.78,0,6.61,2.94,5.422,blue,M.paint);
    b.box(0,3.264,0,7.33,.532,6.21,milk,M.paint);
    b.box(0,3.62,0,7.59,.188,6.4,orange,M.paint);
    for(const e of sides){
      bridgeWindow(b.at(0,1.971,e*2.73,e<0?PI:0),6.39,1.715,7);
      bridgeWindow(b.at(e*3.32,1.971,0,e*PI/2),5.242,1.715,6);
      fence(b.at(0,.321,e*3.42),7.8,8,orange,.772);
      fence(b.at(e*3.91,.321,0,PI/2),6.821,6,orange,.772);
      for(let i=0;i<4;i++){
        const x=(i-1.5)*2;
        line(b,[x*.75,-2.33,e*2.33],[x,-.15,e*3.377],.124,steel);
      }
    }
    b.box(.21,4.083,0,1.14,.783,.99,ink,M.metal);
    b.rod([.21,4.41,0],[.21,6.211,0],.221,.133,milk,M.paint,8,true);
    scanner(b.at(.21,6.18,0),world,1.59);
    line(b,[-2.462,3.68,.37],[-2.462,7.66,.37],.058,steel);
    b.box(-2.462,7.73,.37,.22,.21,.23,scarlet,M.light);
  }

  function yardFlag(m) {
    m.rod([0,0,0],[0,6.224,0],.113,.069,milk,M.paint,8,true);
    m.rod([0,6.214,0],[0,6.371,0],.156,.116,yellow,M.metal,8,true);
    const point=(t,y)=>[t*3.711,6.031-y*.792-.26*t+.109*sin(7*t),t*.36*cos(8*t+y*.239)];
    for(let i=0;i<12;i++){
      const a=i/12,b=a+1/12;
      for(let j=0;j<3;j++)
        m.quad(point(a,j),point(a,j+1),point(b,j+1),point(b,j),[scarlet,milk,black][j],M.flag);
    }
    const [x,y,z]=point(.5,1.5);
    for(const s of sides) {
      const f=m.at(x,y,z+.064*s,s>0?0:PI);
      f.tri([-.29,.173,0],[0,-.17,0],[.279,.174,0],yellow,M.flag);
      plane(f,0,-.068,.011,.197,.47,0xd18d22,M.flag);
    }
  }

  function slipway(anchor,q,world) {
    // The hoist stands in a side basin at the sea-level canal's southern
    // entrance. Its keel blocks, cradles and ship rise on the same transform.
    const m=anchor.at(0,0,0,-.276);
    const back=quay(m.at(0,0,-6.58),world,34.44,11.18,2.55);
    for(const e of sides){
      const f=m.at(e*16.72,0,3.956);
      const quayTop=f.at(0,2.55,0);
      if(e<0)quay(f,world,4.25,9.91,2.55);
      else {
        // Two separate jambs on the inlet side leave the gate clear.
        for(const z of [-4.448,4.078])quay(f.at(0,0,z),world,4.25,z>0?1.754:1.689,2.55);
      }
      f.ladder(.322,5.111,-.96,2.586);
      for(const a of sides){
        f.box(a*1.31,1.031,5.065,.591,2.81,.438,black,M.matte);
        f.box(a*1.31,2.17,5.09,.61,.151,.481,yellow,M.paint);
        for(let i=0;i<3;i++)f.box(a*1.31,.61+i*.51,5.291,.154,.133,.071,alloy,M.metal);
        quayTop.rod([a*1.31,0,4.12],[a*1.31,.432,4.12],.21,.17,ink,M.metal,7,true);
        line(quayTop,[a*1.69,.45,4.12],[a*.94,.45,4.12],.142,black);
        const winch=quayTop.at(-e*1.291,0,e>0?(a>0?4.079:-4.41):a*3.67);
        winch.box(0,.831,0,1.34,1.681,1.39,steel,M.metal);
        winch.box(0,1.69,0,1.41,.2,1.47,yellow,M.paint);
        winch.rod([0,1.78,0],[0,2.31,0],.49,.48,ink,M.metal,11,true);
        for(let j=0;j<3;j++)winch.rod([0,1.81+j*.19,0],[0,1.88+j*.19,0],.512,.512,alloy,M.metal,11);
      }
      if(e<0){
        fence(quayTop.at(-1.86,0,0,PI/2),9.46,7,orange);
        const pot=quayTop.at(-.686,0,-.611);
        pot.turn([[0,.672,0x96432c],[.817,.84,0xc97948],[.914,.877,0xe29d6b]],9,M.sand,false);
        datePalm(pot.at(0,.852,0),q,8.514);
      }
      adult(quayTop.at(.62*e,0,e>0?3.781:1.18,e),1.71,orange,blue,1);
      const pole=quayTop.at(1.84*e,0,4.4);
      line(pole,[0,0,0],[0,3.01,0],.11,milk);
      pole.box(0,2.861,0,.41,1.07,.42,ink,M.metal);
      for(let j=0;j<2;j++)pole.rod([0,2.676+j*.417,.21],[0,2.676+j*.417,.346],.12,.12,
        j?scarlet:0x19955c,j?M.light:M.glass,8,true);
    }
    // Front service wall with rubber piles and hardware clear of the hull.
    const apron=quay(m.at(0,0,8.39),world,29.3,1.033,.783);
    for(let j=-4;j<=4;j++){
      const f=apron.at(3.21*j,0,0);
      f.box(0,-.287,.531,.74,1.891,.431,ink,M.matte);
      f.box(0,.683,.53,.763,.181,.476,yellow,M.paint);
      for(const e of sides)f.box(.21*e,.12,.756,.098,.091,.069,alloy,M.metal);
    }
    const gateAxis=m.at(15.394,-1.2,3.738,PI/2);
    for(const s of sides){
      gateLeaf(gateAxis,s,3.49,4.335);
      const f=gateAxis.at(3.399*s,0,0);
      for(let j=0;j<3;j++)f.rod([0,.381+1.481*j,0],[0,.992+1.481*j,0],.361,.359,steel,M.metal,9,true);
      fence(gateAxis.at(0,4.327,.377*s),6.93,8,yellow,.782);
    }
    const cradle=world.move(m.at(0,0,3.456),t=>[0,2.205+2.09*sin(.41*t+.42),0]);
    cradle.box(0,-2.51,0,27.24,.878,7.61,steel,M.metal);
    for(const s of sides){
      cradle.box(0,-2.019,s*3.748,27.28,.204,.31,orange,M.paint);
      for(let j=-5;j<=5;j++) {
        const x=j*2.522;
        cradle.box(x,-2.495,s*3.82,.224,.812,.153,alloy,M.metal);
        if(j<5)line(cradle,[x,-2.816,s*3.81],[x+2.512,-2.139,s*3.81],.111,ink);
      }
      for(let i=-3;i<=2;i++)line(cradle,[i*3.34,-2.073,s*3.531],[i*3.34,-1.172,s*2.46],.23,yellow,M.paint);
    }
    for(let j=-5;j<=4;j++)cradle.box(j*2.367,-1.827,0,.762,.536,3.89,0x855640,M.wood);
    for(const x of [-11.76,-6.51,-1.68,3.31,8.22,12.631]){
      for(const s of sides){
        const guide=m.at(x,0,3.456+s*4.219);
        guide.box(0,-.419,0,.654,6.124,.468,steel,M.metal);
        guide.box(0,2.698,0,.746,.34,.573,yellow,M.paint);
        guide.box(0,2.923,0,.389,.166,.318,ink,M.metal);
        guide.box(0,2.419,0,.669,.134,.483,milk,M.paint);
        guide.box(0,2.133,0,.669,.137,.483,milk,M.paint);
        line(guide,[-.17,2.681,-.299*s],[-.17,-2.974,-.299*s],.051,alloy);
        line(guide,[.17,2.681,-.299*s],[.17,-2.974,-.299*s],.051,alloy);
        cradle.box(x,-2.429,s*3.801,.854,.483,.381,orange,M.paint);
        for(const u of sides)cradle.box(x+.293*u,-2.461,s*3.989,.12,.17,.13,ink,M.metal);
      }
    }
    ship(cradle);
    crane(back.at(-10.95,0,1.38,-.488),world,1);
    signalHouse(back.at(12.14,0,.35),world,11.13);
    yardFlag(back.at(14.144,14.764,.817,.266));
    // Workshop walls, clerestory, roof vents and surface-mounted pipes.
    const hall=back.at(.71,0,-.69);
    hall.box(0,5.771,0,13.61,11.56,7.61,0xb78862,brick);
    for(const e of sides) {
      const f=hall.at(0,0,e*3.819,e<0?PI:0);
      for(let i=-2;i<=2;i++) {
        const x=2.52*i;
        bridgeWindow(f.at(x,8.998,0),2.16,2.07,3);
        bridgeWindow(f.at(x,6.14,0),2.16,1.38,3);
        ledge(f,x,2.133,0,2.228,4.255,.14,steel,M.metal);
        for(let j=0;j<10;j++)plane(f,x,j*.387+.374,.16,2.22,.046,black);
      }
      for(let i=-3;i<=3;i++)ledge(f,2.147*i,5.673,0,.174,11.292,.235,creamMetal,M.paint);
      fence(hall.at(0,11.741,e*3.861),13.397,11,orange);
    }
    hall.box(0,11.556,0,14.05,.41,8.09,alloy,M.metal);
    for(const s of sides){
      hall.rod([s*4.91,11.7,0],[s*4.91,13.393,0],.526,.491,steel,M.metal,10,true);
      hall.rod([s*4.91,13.33,0],[s*4.91,13.628,0],.711,.711,alloy,M.metal,10,true);
      line(hall,[s*4.12,11.63,2.69],[s*4.12,14.41,2.69],.143,steel);
      line(hall,[s*4.12,11.63,1.41],[s*4.12,14.41,2.69],.093,steel);
    }
    hall.box(0,13.45,2.821,10.72,2.994,.332,0x14446e,M.paint);
    for(const y of [12.047,14.85])hall.box(0,y,2.84,10.79,.187,.412,yellow,M.paint);
    relief(hall.at(.066,12.653,3.003),"TAWFIK",1.561,milk,M.paint,1.016);
    for(const s of sides){
      const f=hall.at(6.833*s,0,0,s*PI/2);
      for(const x of [-2.114,-1.043,1.252]){
        line(f,[x,0,.343],[x,10.718,.343],.186,steel);
        line(f,[x,10.707,.343],[x,10.99,-.173],.185,steel);
        for(let j=0;j<4;j++)f.box(x,1.41+j*2.473,.321,.602,.187,.546,tint(alloy,.764),M.metal);
      }
    }
    for(let i=0;i<4;i++)freight(back.at(-13.4+i%2*3.244,1.28*Math.floor(i/2),-4.137),i%2?scarlet:blue,-1);
    back.at(-15.27,0,.84).ladder(0,4.961,-2.54,.06);
  }

  // Salt crust breaks into dipping ledges towards the windward slope.
  // Distort one continuous contour at each level to keep the bands attached.
  function escarpment(m,q,w,d,h,drift) {
    const n=25;
    const edge=loop(n,a=>[cos(a),sin(a),q(.86,1),q(-.092,.098),q(.8,1.14)]);
    const profile=[[-.322,.94,0x694d3e],[.054,.994,0xa27b51],[.23,.87,0xe3aa6b],
      [.31,.84,0xebd2a3],[.349,.791,0xfff3d9],[.374,.794,0xe9b678],[.542,.709,0xce894a],
      [.56,.701,0xffe7be],[.593,.678,0xffedc4],[.697,.587,0xdfa968],[.971,.216,0xf5c88a]];
    const rings=profile.map(([t,r,c])=>edge.map(([u,v,f,k,l])=>{
      const y=t*(1+.14*v)+k+.075*u;
      return [u*w*f*r+drift*t,h*y,v*d*r*f-.25*d*t,tint(c,l)];
    }));
    m.skin(rings,M.sand,false);
    m.cap(rings.at(-1),[drift,h*1.013,-.27*d,0xf2bc73],M.sand);
    return rings[1];
  }

  function saltCape(m,q,world,i) {
    const theta=[-.21,.24,-.26,.084,.359][i];
    const f=m.at(0,0,-1.7,theta);
    const edge=escarpment(f,q,13.994,10.891,[8.73,11.971,5.88,9.24,6.65][i],i%2?3:-2.1);
    world.shoreline(f,edge,11,1);
    const b=m.at(i%2?-6.71:6.71,0,3.54,-theta);
    escarpment(b,q,6.67,5.797,q(3.49,5.91),.571);
    world.circle(b,5.768);
    for(let j=0;j<21;j++){
      const a=j*TAU/21, r=q(.39,1.249),x=12.78*cos(a),z=9.95*sin(a);
      const rock=f.at(x,0,z,a);
      rock.turn([[-1.85,r*.9,0x695347],[.232,r,0xcb9966],[r*.89,r*.71,0xffe6c1,r*.14,0,.76]],5,M.rock,false);
    }
  }

  function datePalm(m,q,h) {
    const bend=q(-.14,.11)*h;
    const trunk=Array.from({length:10},(_,i)=>{
      const t=i/9;
      return [t*h,h*(.041-.022*t),tint(0x8d592f,q(.78,1.16)),bend*t*t,0];
    });
    m.turn(trunk,6,M.wood,false);
    const f=m.at(bend,h,0);
    for(let j=0;j<12;j++){
      const a=j*2.396,g=f.at(0,0,0,a);
      const w=h*q(.283,.371),c=tint(0x497332,.76+.064*j);
      const p=(u,v)=>[u*w,w*(u*(1.19+.051*j)-1.47*u*u-.26*Math.abs(v)),v*w];
      for(let i=0;i<5;i++){
        const t=i/5,v=(i+1)/5,r=.074+.094*sin(t*PI);
        for(const e of sides)g.quad(p(t,0),p(v,0),p(v+.039,e*r*.68),p(t+.06,e*r),tint(c,q(.78,1.143)),50);
      }
    }
    for(const s of sides)line(f,[0,0,0],[.27*s,-.673,.16],.136,0x9a4422,M.leaf);
  }

  function sandFront(m,q,i,world) {
    if(i===3) {
      // A low repair pier along the seaward side of a second salt ridge.
      const ridge=m.at(0,0,-6.67,.04);
      escarpment(ridge,q,10.81,6.341,6.68,-1.39);
      world.shoreline(ridge,loop(12,a=>[10.22*cos(a),0,5.76*sin(a)]),7.99,1);
      const base=quay(m.at(0,0,3.26),world,22.58,8.314,1.79);
      crane(base.at(-6.62,0,-.84,-.451),world,.638);
      for(let j=0;j<5;j++)freight(base.at(4.708+j%2*3.204,1.28*Math.floor(j/2),-1.04),[blue,scarlet,yellow,alloy,orange][j],1);
      for(const x of [-9,-3,3,9])base.box(x,-1,4.261,.492,2.38,.35,black,M.metal);
      adult(base.at(-1.32,0,2.418),1.69,orange);
      return;
    }
    saltCape(m,q,world,i);
    if(i===0){
      const base=quay(m.at(-3.621,0,8.62),world,9.82,5.62,2.19);
      signalHouse(base,world,8.711);
      base.ladder(-3.32,2.973,-2.36,0);
      rescueRing(base.at(0,-.82,2.981),.42);
      for(let j=0;j<2;j++)datePalm(m.at(8.711+j*1.482,1.079,3-j*3.44),q,6.447-j*.619);
    }else if(i===1){
      // A conveyor descends the white bands to a hopper above the pier.
      const base=quay(m.at(1.51,0,9.66),world,12.433,4.063,1.77);
      const drop=base.at(-3.79,0,0);
      for(const e of sides)for(const d of sides)line(drop,[1.34*e,0,d],[1.34*e,5.411,d],.155,steel);
      drop.turn([[3.09,.692,ink],[3.29,.68,orange],[5.41,2.56,orange],[6.68,2.56,yellow]],4,M.paint,false,true,PI/4);
      const top=[1.93,13.58,-4.71],end=[-2.28,8.34,9.66];
      for(const e of sides){
        const p=(t,h=0)=>{const a=interp(top,end,t);return [a[0]+e*.811,a[1]+h,a[2]]};
        for(const h of [0,.91])line(m,p(0,h),p(1,h),.142,steel);
        for(let j=0;j<11;j++)line(m,p(j/11,.91*(j%2)),p((j+1)/11,.91*(1-j%2)),.11,orange);
        for(const t of [0,.53,.925]){
          const a=p(t);
          line(m,[a[0],.83,a[2]],a,.15,steel);
        }
      }
      line(m,top,end,.49,0x463d39);
      for(let j=0;j<3;j++){
        const a=base.at(1.79+1.481*j,0,0);
        a.turn([[0,1.47,0xceac77],[.694,1.152,0xffead1],[1.392,.31,milk,.34]],7,M.sand,false);
      }
    }else if(i===2){
      const floor=quay(m.at(-3.91,0,7.77,-.167),world,10.91,5.62,2.2);
      for(const [x,z,h] of [[-8.3,1,10.7],[-2.2,2.4,11.7],[4.4,5.512,8.74],[7.74,.34,9.091]])
        datePalm(m.at(x,.64,z),q,h);
      for(const x of [-4.3,0,4.3])for(const e of sides)line(floor,[x,0,e*2],[x,3.145,e*2],.109,chestnut,M.wood);
      for(let j=-6;j<6;j++){
        const c=j%2?milk:0xbc5130, x=j*.811;
        for(const e of sides)floor.quad([x,3.781,0],[x+.816,3.781,0],
          [x+.816,2.99,e*2.51],[x,2.99,e*2.51],c,M.fabric);
      }
      for(const x of [-2.32,2.276]){
        floor.box(x,.467,0,.92,.905,.68,bark,M.wood);
        floor.box(x,.96,0,2.23,.19,1.301,honey,M.wood);
        adult(floor.at(x-.67,0,-1.25),1.67,milk,blue);
        adult(floor.at(x+.86,0,1.19,PI),1.69,scarlet,steel,1);
      }
    }else{
      const quayTop=quay(m.at(-5.141,0,7.3),world,6.871,6.642,2.346);
      const c=0xa83427;
      quayTop.turn([[0,2.86,0xbd9866],[1.02,2.73,creamMetal],[1.24,2.217,milk],[4.46,1.78,milk],
        [4.57,1.78,c],[7.34,1.521,c],[7.48,1.52,milk],[10.23,1.38,milk],[10.55,2.13,steel],
        [10.8,2.19,steel],[10.927,1.184,scarlet],[12.511,1.18,scarlet],[12.791,1.42,ink],[13.77,.159,orange]],
        14,M.paint,false);
      for(let j=0;j<12;j++){
        const b=quayTop.at(0,0,0,j*PI/6);
        b.box(0,11.24,2.067,.067,1,.062,steel,M.metal);
        line(b,[0,11.783,2.073],[1.036,11.783,1.795],.048,steel);
        plane(b,0,11.83,1.155,.498,1.146,0xffdd85,M.light);
        if(j%3===0)plane(b,0,6.109,1.681,.657,1.271,ink);
      }
      quayTop.box(0,1.42,2.29,1.21,2.791,.523,blue,M.paint);
      const sweep=world.move(quayTop.at(0,11.837,0),t=>[0,0,0,t*1.206]);
      sweep.box(0,0,1.301,.616,.584,.172,0xffffcc,M.light);
      for(const x of [3.51,7.714])datePalm(m.at(x,1.22,2.77),q,x*.462+4.18);
    }
  }

  atlas.add("suez",{main:slipway,shore:sandFront,barrier:gate,emblem:freightEmblem,view:{distance:68,x:0}});

  // Nahuel Huapi. Width is measured across the camber, independently of
  // the splay of the skis. A full core, two steel edges and a rolled tip
  // give each ski a distinct silhouette both on the shore and at the gate.
  function ski(m,h,splay,c) {
    const w=h*.066, tilt=2*splay/h;
    const at=(t,u,d)=>{
      const x=u*w;
      return [(1-2*t)*splay+x,h*t+x*tilt,w*d];
    };
    const bands=[[.007,.52,.06,steel],[.019,.771,.023,milk],[.078,.76,0,c],
      [.134,.743,-.025,milk],[.166,.723,-.044,c],[.352,.648,-.08,c],
      [.575,.626,-.068,tint(c,.87)],[.737,.731,0,c],[.776,.772,.049,milk],
      [.822,.813,.078,c],[.862,.844,.129,milk],[.894,.862,.214,c],
      [.939,.866,.484,c],[.973,.763,.886,c],[.992,.492,1.227,c],[1,.154,1.399,ink]];
    const last=bands.length-1;
    const pt=(i,u,d=0)=>at(bands[i][0],bands[i][1]*u,bands[i][2]+d);
    for(let i=0;i<last;i++){
      const n=i+1;
      m.quad(pt(i,-1),pt(i,1),pt(n,1),pt(n,-1),bands[i][3],M.paint);
      m.quad(pt(i,1,-.289),pt(i,-1,-.289),pt(n,-1,-.289),pt(n,1,-.289),
        i===3||i===8?milk:c,M.paint);
      for(const s of sides){
        m.quad(pt(i,s),pt(i,s,-.289),pt(n,s,-.289),pt(n,s),i%3?steel:alloy,M.metal);
        m.quad(pt(i,s,.015),pt(i,.877*s,.015),pt(n,.877*s,.015),pt(n,s,.015),milk,M.paint);
      }
    }
    for(const j of [0,last])m.quad(pt(j,-1),pt(j,1),pt(j,1,-.289),pt(j,-1,-.289),alloy,M.metal);
    const fixture=(lo,hi,x,depth,col)=>{
      const bot=[at(lo,-x,-.14),at(lo,x,-.14),at(lo,x,depth),at(lo,-x,depth)];
      const top=[at(hi,-x,-.14),at(hi,x,-.14),at(hi,x,depth),at(hi,-x,depth)];
      m.quad(...bot,col,M.metal);
      m.quad(...top,col,M.metal);
      for(let j=0;j<4;j++)m.quad(bot[j],bot[(j+1)%4],top[(j+1)%4],top[j],col,M.metal);
    };
    fixture(.283,.671,.421,.111,ink);
    for(const t of [.313,.595]){
      fixture(t,t+.044,.599,.45,black);
      fixture(t+.041,t+.062,.62,.532,alloy);
      fixture(t+.062,t+.079,.433,.28,ink);
    }
    const a=at(.711,0,.06);
    m.tri(a,at(.68,.32,.052),at(.68,-.32,.052),yellow,M.paint);
  }

  function slalom(m) {
    for(const s of sides){
      ski(m.at(0,.281,s*.292),8.52,s*2.83,s>0?0xe73526:0x007aac);
      const x=s*3.47;
      line(m,[x*.38,.44,-.91],[x,6.52,-.88],.083,steel);
      m.rod([x,6.52,-.88],[x*1.092,7.56,-.88],.199,.186,ink,M.metal,6,true);
      m.rod([x*.46,1.12,-.91],[x*.46,1.26,-.91],.364,.363,yellow,M.paint,10,true);
    }
    m.turn([[0,3.98,steel,0,0,.53],[.273,4.212,0xacc9dc,0,0,.53],
      [.714,3.62,snow,0,0,.54]],11,M.snow,false);
  }

  function summit(m) {
    for(const [x,z,r,h] of [[-1.11,-.56,4.237,9.24],[2.569,-.77,3.061,6.411]]){
      const rock=m.at(x,0,z);
      const row=(t,d,c,split=0)=>loop(9,(a,i)=>[d*r*cos(a)+t*t*.811,h*(t+split*sin(i*2.25)),
        d*r*sin(a)*.58,tint(c,.743+.281*cos(a))]);
      const snowline=row(.58,.443,0x77a8cb,.117);
      rock.skin([row(0,1,blue),row(.339,.744,0x2a608b,.121),snowline],M.rock,false);
      rock.skin([snowline.map(([x,y,z])=>[x,y,z,snow]),row(.81,.228,0xebfcff,.052),
        row(1,.027,snow)],M.snow,false);
    }
    for(const s of sides)ski(m.at(.772*s,.02,2.273+s*.379),7.24,-s*.233,s>0?yellow:scarlet);
  }

  // The headlands have different shorelines and the same underlying
  // geology. A high-water stain gives way to blocky gravel and turf above.
  function headland(m,q,world,edge,h,cap=.81) {
    const levels=edge.map(([x,z])=>[x,z,q(.87,1.083),q(-.111,.108),q(-.038,.036)]);
    const row=(s,y,c,k)=>levels.map(([x,z,v,u,b])=>
      [x*(s+b*k),y+u*k*h,z*(s+b*k),tint(c,v)]);
    const tide=row(.977,.151,0x625e54,.49),brow=row(cap+.058,.918*h,0x767853,.563);
    m.skin([row(.961,-3.39,0x484e49,.63),row(.979,-.29,0x464846,.53),
      tide,row(.955,h*.312,0x96836a,.67),row(.909,h*.59,0x796c5b,.853),brow],rubble,false);
    const rim=row(cap,h,0x66823f,0);
    m.skin([brow,rim],turf);
    m.cap(rim,[0,h,0,0x719641],turf);
    for(let i=0;i<tide.length;i++){
      const [x,,z]=tide[i],a=m.at(x*.948,0,z*.948,q(0,TAU));
      const r=q(.542,1.189),y=q(.41,h*.721);
      a.turn([[-1,r,0x514f48,0,0,.862],[.19,r,0x756d62],[y,r*.693,0xa69e88,.13,0,.767]],6,M.rock,false);
      world.circle(m.at(x*.841,0,z*.841),Math.hypot(x,z)*.208);
    }
    return m.at(0,h,0);
  }

  // Arrayán trees develop several cinnamon-coloured trunks. Forked axes
  // twist in different planes and peel to reveal small cream-coloured patches.
  function myrtle(m,q,h,near=false) {
    const n=near?5:3,leaf=mix(0x235935,0x60843d,q());
    const branch=(a,b,r,d,i)=>{
      const c=tint(0xbf5d28,q(.87,1.21));
      m.rod(a,b,h*r,h*d,c,M.wood,6);
      if(i){
        const f=interp(a,b,.369),g=interp(a,b,q(.49,.659));
        m.rod(f,g,h*(r*.69+d*.37),h*(r*.53+d*.548),0xf3c798,M.matte,5);
      }
    };
    const joint=[h*.049,h*.249,h*.037],root=[0,-.81,0];
    branch(root,joint,.063,.046,1);
    for(let j=0;j<n;j++){
      const a=j*2.4+q(-.368,.294),b=sin(a),c=cos(a);
      const p=(u,v,w)=>[(u*c+w*b)*h,h*v,(u*b-w*c)*h];
      const first=p(.121,.377,.044),elbow=p(.106,.54,-.061),end=p(.214,q(.619,.769),-.089);
      branch(joint,first,.032,.027,0);
      branch(first,elbow,.027,.022,1);
      branch(elbow,end,.022,.013,1);
      const rootTip=p(.143,.013,-.089);
      branch(rootTip,[0,h*.125,0],.014,.03,0);
      for(const s of sides){
        const tip=p(.211+s*.076,end[1]/h+.074,s*.093);
        branch(end,tip,.015,.008,0);
        const canopy=m.at(...tip,a);
        const w=h*q(.127,.181);
        const tier=(y,r,gain)=>loop(7,u=>[cos(u)*w*q(.79,1.21)*r,w*(y+.123*sin(u*3.813)),
          sin(u)*w*q(.86,1.23)*r,tint(leaf,gain*q(.83,1.12))]);
        const l=tier(-.621,.439,.66),u=tier(.792,.589,1.35);
        canopy.skin([l,tier(-.223,.985,.86),tier(.437,.918,1.161),u],50);
        canopy.cap(u,[0,w,.09,leaf],50);
        canopy.cap(l,[0,-.745*w,.08,leaf],50,true);
        if(near)for(let i=0;i<7;i++){
          const f=canopy.at(0,0,0,i*TAU/7),r=q(.942,1.322)*w;
          f.tri([-.294*w,0,w*.71],[0,-.331*w,r],[.232*w,.41*w,w*.761],tint(leaf,q(.79,1.27)),50);
        }
      }
    }
  }

  function jetty(m,world,w,d,h=1.38) {
    for(const s of sides){
      const x=(w/2-.138)*s;
      m.box(x,h-.324,0,.247,.376,d+.032,bark,M.wood);
      for(let i=0;i<=3;i++){
        const z=(d-.52)*(i/3-.5);
        m.rod([x,-3.1,z],[x,h+.395,z],.21,.167,0x66442d,M.wood,7,true);
        m.rod([x,.11,z],[x,.342,z],.214,.21,ink,M.metal,7);
        m.rod([x,h+.331,z],[x,h+.416,z],.182,.184,alloy,M.metal,7,true);
        if(i!==3)line(m,[x,-.44,z],[x,h-.293,z+(d-.52)/3],.127,bark,M.wood);
        world.circle(m.at(x,0,z),.61);
      }
    }
    const n=Math.ceil(d/.33);
    m.box(0,h-.196,0,w,.205,d,bark,M.wood);
    for(let j=0;j<n;j++)
      m.box(0,h-.063,d*((j+.5)/n-.5),w,.126,d/n-.019,tint(0xb37f54,1+.11*sin(j*2.21)),M.wood);
    return m.at(0,h,0);
  }

  // The roof is closed at both gables. Project the bargeboards, the
  // underside and the last of the winter snow beyond the timber walls.
  function pitched(m,w,d,y,r,c,drifts=false) {
    const b=w*.5,edge=d*.5,lip=Math.min(.616,w*.062),rise=r/b;
    for(const s of sides) {
      const wall=m.at(0,y,edge*s,s<0?PI:0);
      wall.tri([-b,0,0],[b,0,0],[0,r,0],honey,M.wood);
      const pt=(t,z,v=0)=>[s*t,y+r-rise*t+v,z];
      const e=b+lip,g=edge+lip;
      m.quad(pt(0,-g,.217),pt(e,-g,.217),pt(e,g,.217),pt(0,g,.217),c,tile);
      m.quad(pt(0,-g),pt(e,-g),pt(e,g),pt(0,g),bark,M.wood);
      m.quad(pt(e,-g,.217),pt(e,g,.217),pt(e,g),pt(e,-g),bark,M.wood);
      for(const a of sides){
        m.quad(pt(0,a*g),pt(e,a*g),pt(e,a*g,.217),pt(0,a*g,.217),chestnut,M.wood);
        line(m,pt(0,a*g,.11),pt(e,a*g,.11),lip*.36,bark,M.wood);
        line(m,pt(0,a*g,.284),pt(e,a*g,.284),lip*.155,milk,M.paint);
      }
      line(m,pt(e,-g),pt(e,g),.117,bark,M.wood);
      if(!drifts)continue;
      const n=Math.ceil(g*1.41);
      for(let j=0;j<n;j++){
        const a=g*(2*j/n-1),b=g*(2*(j+1)/n-1);
        line(m,pt(.107,a,.229),pt(e,a,.229),.062,tint(c,.786),M.paint);
        const drift=z=>e*(.228+.118*sin(2.4*z)+.045*cos(4*z));
        m.quad(pt(0,a,.312),pt(drift(a),a,.302),pt(drift(b),b,.302),pt(0,b,.312),snow,M.snow);
        if(j%4!==2)m.quad(pt(e*.92,a,.294),pt(e,a,.294),pt(e,b,.294),pt(e*.847,b,.294),snow,M.snow);
      }
    }
    line(m,[0,y+r+.171,-edge-lip],[0,y+r+.171,edge+lip],.162,drifts?snow:chestnut,M.wood);
  }

  function cabinWindow(m,w,h,near=true,c=0xffbc54) {
    plane(m,0,0,.01,w+.31,h+.331,bark,M.wood);
    plane(m,0,0,.029,w,h,c,51);
    for(const e of sides){
      ledge(m,e*(w+.127)*.5,0,.027,.102,h+.31,.127,milk,M.paint);
      ledge(m,0,e*(h+.13)*.5,.027,w+.316,.122,e>0?.131:.289,milk,M.paint);
      if(near){
        ledge(m,e*(w*.5+.395),0,.017,.441,h+.09,.12,0x265647,M.paint);
        for(let i=0;i<5;i++)plane(m,e*(w*.5+.395),h*(i/5-.395),.156,.394,.071,0x4f7864);
      }
    }
    for(const y of [-.14,.238])plane(m,0,h*y,.064,w,.064,bark,M.wood);
    plane(m,0,0,.071,.074,h,bark,M.wood);
  }

  function chimney(m,h) {
    m.box(0,.5*h,0,1.406,h,1.617,0x91694c,rubble);
    m.box(0,h-.172,0,1.727,.236,1.968,0xc3b7a5,ashlar);
    m.box(0,h+.147,0,1.558,.197,1.79,ink,M.metal);
    for(const e of sides){
      m.rod([0,h+.242,e*.42],[0,h+.923,e*.42],.24,.24,black,M.metal,8);
      m.rod([0,h+.91,e*.42],[0,h+1.062,e*.42],.317,.321,steel,M.metal,8,true);
    }
  }

  function clock(m) {
    for(const [d,r,c] of [[.147,1.596,bark],[.23,1.473,yellow],[.285,1.312,milk]])
      m.rod([0,0,0],[0,0,d],r,r,c,M.paint,32,true);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      line(m,[.958*cos(a),.958*sin(a),.321],[1.179*cos(a),1.179*sin(a),.321],i%3?.049:.083,bark);
    }
    line(m,[0,0,.36],[.7,.536,.36],.076,ink);
    line(m,[0,0,.36],[-.568,.34,.36],.103,ink);
    m.rod([0,0,.328],[0,0,.466],.194,.164,scarlet,M.metal,10,true);
  }

  function balcony(m,w,planters) {
    m.box(0,-.122,.609,w+.33,.258,1.591,bark,M.wood);
    m.box(0,-.081,1.421,w+.468,.113,.124,honey,M.wood);
    m.box(0,1.024,1.242,w+.392,.184,.236,honey,M.wood);
    const n=Math.round(w/.443);
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5);
      m.box(x,.512,1.236,.238,1.024,.129,bark,M.wood);
      m.box(x,.712,1.262,.327,.218,.204,chestnut,M.wood);
      if(j%4===0)line(m,[x,-1.03,0],[x,-.167,1.277],.093,bark,M.wood);
    }
    for(const e of sides){
      m.box(w*.5*e,1.02,.593,.198,.176,1.313,honey,M.wood);
      for(let j=1;j<=3;j++)m.box(w*.5*e,.48,j*.338,.176,.99,.177,bark,M.wood);
      if(planters){
        const x=w*.292*e;
        m.box(x,.761,1.528,1.788,.392,.463,0x884530,M.wood);
        for(let j=0;j<9;j++){
          const f=m.at(x-.728+.181*j,.892,1.579);
          f.turn([[0,.133,0x266039],[.213,.185,0x428639],[.34+.084*sin(j*4),.117,j%3?scarlet:orange]],5,50,false);
        }
      }
    }
  }

  function chalet(m,world) {
    // The low wings step back from the portico. A line of dormers along
    // both slopes follows the ridge, punctuated by stone chimney stacks.
    const wing=m.at(-2.024,0,-3.501);
    wing.box(0,1.51,0,26.714,3.376,9.127,0xa6957b,rubble);
    wing.box(0,5.85,0,26.448,5.61,8.885,0xc78850,M.wood);
    for(const y of [3.211,5.814,8.427])wing.box(0,y,0,26.727,.236,9.127,bark,M.wood);
    pitched(wing.at(0,0,0,PI/2),8.885,26.448,8.595,6.11,0xb53520,true);
    for(const e of sides){
      const f=wing.at(0,0,e*4.469,e<0?PI:0);
      const wall=wing.at(e*13.247,0,0,e*PI/2);
      for(let i=-4;i<=4;i++){
        const x=2.886*i;
        if(Math.abs(x*e+1.534)<5.657)continue;
        cabinWindow(f.at(x,1.711,.114),1.468,1.91,false,glass);
        for(let j=0;j<2;j++)cabinWindow(f.at(x,4.522+j*2.554,0),1.482,1.628,true,i%3?0xffbe55:glass);
        f.box(x+1.358,5.858,.112,.156,5.21,.171,bark,M.wood);
        const bay=f.at(x,9.252,-.346);
        bay.box(0,.871,-1.227,1.8,1.76,2.638,0xd18c52,M.wood);
        pitched(bay.at(0,0,-1.227),1.8,2.638,1.738,1.318,0x902e26);
        cabinWindow(bay.at(0,.893,.108),1.167,1.24,false);
      }
      for(const x of [-2.681,0,2.681])for(const y of [1.71,4.626,7.166])
        cabinWindow(wall.at(x,y,y<3?.129:0),1.275,1.62,true,y===4.626?glass:0xffbd5e);
      for(const x of [-1.056,1.056])cabinWindow(wall.at(x,10.393,.014),1.24,2.115,false);
      balcony(wall.at(0,6.114,0),6.52,false);
      for(const x of [-3.982,3.982])wall.box(x,5.819,.014,.236,5.411,.331,bark,M.wood);
      chimney(wing.at(e*9.926,9.41,.84*e),e>0?7.066:8.327);
    }
    balcony(wing.at(7.856,5.971,4.498),8.857,true);
    const core=m.at(-3.554,0,-1.96);
    core.box(0,1.626,0,10.622,3.551,14.671,0x8e816b,rubble);
    core.box(0,7.108,0,10.383,7.44,14.384,0xb16937,M.wood);
    for(const y of [3.47,6.69,10.75])core.box(0,y,0,10.764,.361,14.785,bark,M.wood);
    pitched(core,10.383,14.384,10.81,8.707,0xb53627,true);
    for(const e of sides){
      const f=core.at(0,0,7.221*e,e<0?PI:0);
      for(let j=0;j<19;j++)plane(f,0,3.726+j*.368,.022,10.304,.05,0x7f4729,M.wood);
      for(const s of sides){
        const x=3.479*s;
        cabinWindow(f.at(x,1.772,.136),1.561,2.089,true,0xffcf6b);
        for(const y of [5.016,8.42])cabinWindow(f.at(x,y,.031),1.673,2.062);
        f.box(s*4.968,7.33,.102,.329,8.016,.375,bark,M.wood);
        f.box(s*1.967,6.867,.13,.243,7.008,.302,bark,M.wood);
        f.box(s*1.641,1.856,.883,.42,3.86,.493,bark,M.wood);
        f.box(s*1.641,.451,.883,.721,.942,.772,0x998473,ashlar);
        line(f,[s*1.67,2.121,.883],[s*2.451,3.466,1.041],.156,bark,M.wood);
        line(f,[s*4.663,10.91,.198],[0,18.783,.198],.163,bark,M.wood);
        line(f,[s*3.897,11.02,.17],[0,13.314,.17],.136,chestnut,M.wood);
        cabinWindow(f.at(s*1.791,12.886,.059),1.343,2.311,false);
        const side=core.at(s*5.211,0,e*5.141,s*PI/2);
        for(const y of [1.77,5.06,8.56])cabinWindow(side.at(0,y,y<3?.112:0),1.924,2.019);
      }
      f.box(0,15.061,.12,.333,8.465,.36,bark,M.wood);
      f.box(0,11.452,.155,8.893,.32,.467,bark,M.wood);
      f.box(0,14.286,.162,5.805,.221,.357,bark,M.wood);
      clock(f.at(0,15.114,.356));
      f.box(0,1.57,.14,2.663,3.151,.232,bark,M.wood);
      for(const s of sides){
        f.box(.603*s,1.471,.282,1.144,2.788,.181,0x8f4c27,M.wood);
        bridgeWindow(f.at(.603*s,1.984,.398),.84,1.281,2,honey);
        f.box(.171*s,1.311,.41,.095,.479,.106,yellow,M.metal);
      }
      cabinWindow(f.at(0,5.051,.032),2.533,2.121,false,glass);
      cabinWindow(f.at(0,8.479,.032),2.533,2.137,false);
      balcony(f.at(0,3.798,0),9.114,false);
      balcony(f.at(0,7.219,0),9.84,true);
      if(e>0){
        f.box(0,6.037,1.391,10.574,1.479,.297,0x214f45,M.paint);
        for(const y of [5.346,6.749])f.box(0,y,1.501,10.698,.091,.205,honey,M.paint);
        relief(f.at(.019,5.583,1.549),"BARILOCHE",.972,milk,M.paint,1.07);
        for(const s of sides){
          line(f,[s*1.708,3.221,.88],[s*1.708,3.221,1.902],.084,black);
          const lamp=world.move(f.at(s*1.708,3.221,1.811),t=>[0,0,0,0,.03*sin(2*t),.148*sin(1.87*t+s*.26)]);
          line(lamp,[0,0,0],[0,-.346,0],.035,ink);
          lamp.turn([[-1.171,.143,ink],[-1.114,.259,ink],[-.997,.193,0xffdc77],[-.521,.253,0xffdf84],
            [-.469,.323,ink],[-.321,.109,ink]],6,M.paint,false);
          lamp.rod([0,-1.046,0],[0,-.56,0],.233,.261,0xffb538,M.light,6);
        }
      }
    }
    // A brass weather vane above the ridge.
    const pole=core.at(0,19.691,5.057);
    line(pole,[0,0,0],[0,2.094,0],.073,ink);
    const vane=world.move(pole.at(0,1.57,0),t=>[0,0,0,.54*sin(t*.54)+.22*cos(t*1.951)]);
    line(vane,[-1.373,0,0],[1.124,0,0],.061,yellow);
    vane.tri([1.019,-.346,0],[1.711,0,0],[1.019,.346,0],yellow,M.metal);
    for(const s of sides)vane.quad([-1.463,.42,.13*s],[-.714,.42,.027*s],[-.714,-.38,.027*s],[-1.463,-.38,.13*s],yellow,M.metal);
  }

  function launch(m,world) {
    const f=world.move(m,t=>[.064*sin(.69*t),0,.276*sin(.427*t),.021*cos(t*.72)],
      {length:11.2,beam:3.34,draft:.81}).at(0,0,0,PI/2);
    hull(f,5.651,1.707,[[-.942,.77,-1.34,ink],[-.133,.93,-.678,scarlet],
      [.287,.984,-.531,blue],[.88,1,-.189,milk],[1.046,1.026,-.074,blue],[1.172,1,.04,honey]]);
    f.box(-.33,1.894,0,6.12,1.496,2.88,milk,M.paint);
    f.box(-.424,2.683,0,6.874,.199,3.126,blue,M.paint);
    f.box(-.39,2.829,0,6.261,.138,2.873,milk,M.paint);
    f.box(.522,3.504,0,3.072,1.299,2.334,creamMetal,M.paint);
    f.box(.522,4.217,0,3.71,.183,2.746,blue,M.paint);
    for(const s of sides){
      bridgeWindow(f.at(-.333,2.035,s*1.445,s<0?PI:0),5.87,.998,7);
      bridgeWindow(f.at(.522,3.596,s*1.173,s<0?PI:0),2.924,.813,4);
      bridgeWindow(f.at(-.332+s*3.071,2.035,0,s*PI/2),2.69,.998,3);
      bridgeWindow(f.at(.522+s*1.548,3.596,0,s*PI/2),2.157,.813,3);
      fence(f.at(-1.927,2.911,s*1.334),2.494,4,milk,.672);
      fence(f.at(-4.254,1.167,s*1.612),1.519,3,milk,.725);
      rescueRing(f.at(-2.436,3.431,s*1.449,s<0?PI:0),.314);
      line(f,[2.735,1.791,s*1.507],[4.727,1.777,s*1.11],.042,alloy);
      for(const x of [3.42,4.535])line(f,[x,1.162,s*(2.013-.19*x)],[x,1.79,s*(2.013-.19*x)],.038,alloy);
    }
    line(f,[-.309,4.256,0],[-.309,5.657,0],.064,steel);
    line(f,[-.309,5.216,-.714],[-.309,5.216,.714],.05,steel);
    f.box(-.309,5.669,0,.109,.137,.134,scarlet,M.light);
    adult(f.at(-4.232,1.181,.462,.512),1.7,yellow,blue);
  }

  function inn(m,q,world) {
    const bank=headland(m,q,world,[[20.42,-.297],[19.63,3.241],[16.031,6.3],[11.193,8.29],
      [7.239,8.481],[4.859,8.143],[2.043,8.611],[-1.27,8.53],[-4.34,8.678],
      [-8.16,8.158],[-13.53,7.308],[-16.429,5.191],[-19.91,2.142],[-20.631,-2.811],
      [-19.194,-6.801],[-16.832,-10.98],[-13.222,-14.989],[-9.29,-15.166],
      [-5.827,-16.972],[.441,-17.721],[4.71,-17.061],[7.388,-17.581],
      [10.011,-15.18],[14.364,-13.471],[16.319,-9.613],[19.313,-5.408]],3.18,.844);
    chalet(bank,world);
    for(const [x,z,h] of [[-13.951,-9.42,12.41],[-10.86,-10.791,15.872],[-7.906,-12.501,11.241],
      [2.632,-11.771,17.886],[5.532,-9.67,12.721],[10.113,-9.324,13.726],[13.413,-5.621,14.18],
      [15.437,-3.583,9.55],[-15.386,2.582,12.036]])
      spruce(bank.at(x,0,z),q,h,h*.154,0x275939);
    myrtle(bank.at(13.312,0,1.343),q,11.733,true);
    myrtle(bank.at(-12.233,0,3.46),q,9.713,true);
    for(const x of [-10.54,-8.311,2.278,4.22,7.11,9.681])blooms(bank.at(x,0,3.077),q,1.113,scarlet,21);
    // A broad stone stair lands directly on the timber pier.
    const dock=jetty(m.at(1.364,0,11.279),world,4.722,10.867);
    jetty(m.at(7.891,0,15.327,PI/2),world,2.771,8.335);
    for(let i=0;i<9;i++){
      const s=dock.at(-2.382-i*.299,0,-1.26-i*.337);
      s.box(0,.1*(i+1),0,3.61,.2*(i+1),.681,0xb7aa96,ashlar);
      s.box(0,.2*(i+1),0,3.718,.077,.631,0xdbcab2,ashlar);
    }
    for(const s of sides) {
      const step=i=>[-2.382-i*.299+s*1.683,.221+i*.2,-1.26-i*.337];
      const hand=i=>{const p=step(i);p[1]+=.936;return p};
      line(dock,hand(0),hand(8),.079,honey,M.wood);
      for(const i of [0,2,4,6,8])line(dock,step(i),hand(i),.063,bark,M.wood);
      const [x,,z]=step(5);
      dock.box(x,-1.146,z,.318,2.538,.327,0x6a4832,M.wood);
    }
    dock.box(-3.599,-.145,-2.631,4.69,.363,2.672,0x685142,rubble);
    // Boat berth has a return finger under the gangway and a separate cleat.
    jetty(m.at(-2.726,0,9.992,PI/2),world,1.683,3.457);
    const rack=quay(m.at(9.124,0,7.672),world,12.002,4.189,3.18);
    rack.box(0,.252,0,11.157,.561,1.833,0x7d695b,rubble);
    for(const s of sides) {
      ski(rack.at(0,.428,s*.601),18.713,s*4.478,s>0?0xea3423:0x088ec7);
      rack.box(s*4.251,.644,0,1.951,.712,1.962,bark,M.wood);
      blooms(rack.at(s*2.821,0,1.31),q,.471,yellow);
    }
    adult(dock.at(1.171,0,2.26,.621),1.72,scarlet,ink,1);
    adult(dock.at(.417,0,3.114,-1.372),1.639,0x2d98c2,bark);
    launch(m.at(-8.142,0,14.281,PI/2-.155),world);
  }

  function chapel(m,q) {
    const p=m.at(-2.11,0,-1.174,.214);
    p.box(0,1.74,0,7.214,3.652,10.653,0x91806d,rubble);
    p.box(0,4.061,0,7.163,1.21,10.54,chestnut,M.wood);
    pitched(p,7.163,10.54,4.627,6,0x524335);
    const porch=p.at(0,0,6.064);
    porch.box(0,1.47,0,3.997,3.01,2.926,chestnut,M.wood);
    pitched(porch,3.997,2.926,2.972,2.58,bark);
    for(let i=0;i<4;i++)porch.box(0,i*.133,2.18-i*.176,4.25,i*.271+.074,.728,0xc0ad98,ashlar);
    for(const e of sides){
      porch.box(.521*e,1.728,1.476,.982,2.652,.192,bark,M.wood);
      porch.box(.521*e,1.859,1.595,.744,1.79,.061,chestnut,M.wood);
      line(porch,[e*1.89,3.001,1.636],[0,5.408,1.636],.139,honey,M.wood);
      for(let j=0;j<4;j++){
        const f=p.at(3.622*e,0,j*2.421-3.62,e*PI/2);
        plane(f,0,2.476,.024,1.248,1.94,ink);
        f.tri([-.624,3.442,.035],[.624,3.442,.035],[0,4.231,.035],glass,M.glass);
        for(const s of sides)plane(f,s*.251,2.473,.051,.357,1.781,s>0?glass:0xb26f2a,51);
        f.box(0,1.139,.067,1.47,.69,.452,0xa18b72,rubble);
      }
    }
    const steeple=p.at(-.68,8.083,2.616);
    steeple.box(0,1.601,0,2.179,3.62,2.577,chestnut,M.wood);
    for(const yaw of [0,PI/2,PI,-PI/2]){
      const f=steeple.at(0,0,0,yaw);
      for(let j=0;j<4;j++)plane(f,0,2.747+j*.161,yaw===0||yaw===PI?1.301:1.101,1.43,.107,ink);
    }
    steeple.turn([[3.441,2.166,bark],[4.311,1.274,0x4a3733],[6.603,.11,0x5b4741]],4,M.wood,false,true,PI/4);
    steeple.box(0,6.871,0,.113,1.39,.118,honey,M.wood);
    steeple.box(0,7.165,0,.932,.116,.118,honey,M.wood);
    myrtle(m.at(6.108,0,2.553),q,8.806);
    for(const x of [4.1,-7.41,6.776])spruce(m.at(x,0,-5.63),q,12.118,1.671,0x28583c);
  }

  function lift(m,q,world) {
    const a=m.at(-8.92,0,-1.111);
    a.turn([[-.62,4.412,0x726651],[3.164,4.381,0x52654d],[5.591,3.88,0x806960],
      [6.821,3.471,0x818375],[7.164,3.572,snow],[7.411,3.089,snow]],10,M.rock,false);
    a.box(0,8.702,0,3.712,2.661,4.228,chestnut,M.wood);
    pitched(a.at(0,0,0,PI/2),4.228,3.712,9.998,1.631,0xa52d20);
    cabinWindow(a.at(0,8.858,2.133),1.861,1.411,false);
    for(const e of sides){
      const x=e*10.219,h=9.152-e*3.379;
      m.rod([x,-3.911,3.884],[x,.55,3.884],.841,.689,0x978e7e,ashlar,8,true);
      m.rod([x,0,3.884],[x,h,3.884],.421,.163,steel,M.metal,7,true);
      m.box(x,h,3.884,.68,.542,4.371,steel,M.metal);
      m.box(x,h+.311,3.884,.87,.151,4.47,scarlet,M.paint);
    }
    for(const s of sides){
      // Two carriage grips use the same catenary approximation as the wires.
      const z=3.884+s*1.792;
      const path=t=>[t*10.219,9.152-t*3.379-.693*(1-t*t),z];
      for(let j=-6;j<6;j++)line(m,path(j/6),path((j+1)/6),.061,ink);
      const car=world.move(m,t=>path(s*.824*sin(.31*t)));
      car.box(0,0,0,.961,.249,.368,black,M.metal);
      line(car,[0,0,0],[.212,-1.313,0],.087,steel);
      car.box(0,-1.461,0,2.247,.401,1.732,scarlet,M.paint);
      car.box(0,-2.214,0,2.083,1.423,1.651,glass,M.glass);
      car.box(0,-3.016,0,2.113,.609,1.711,scarlet,M.paint);
      for(const e of sides){
        for(const j of [-.965,0,.965])car.box(j,-2.177,e*.816,.093,1.173,.114,milk,M.paint);
        car.box(0,-2.811,e*.864,1.937,.119,.047,milk,M.paint);
      }
    }
    for(let i=0;i<4;i++)spruce(m.at(i*2.836-1.42,0,-2.9-i%2*2.814),q,8.84-i*1.372,1.696,0x315842);
    myrtle(m.at(6.401,0,.666),q,8.246);
  }

  function lakeFront(m,q,i,world) {
    const depth=[10.26,12.753,11.429,8.063,8.622][i],h=[2.033,3.229,2.24,1.367,1.773][i];
    const edge=loop(22,a=>{
      const r=q(.891,1)+.057*sin(3*a+i);
      return [13.211*r*cos(a),depth*r*sin(a)];
    });
    const terrain=m.at(0,0,[0,0,0,-2.813,-2.637][i]);
    const front=headland(terrain,q,world,edge,h,.848);
    if(i===1)chapel(front,q);
    else if(i===2)lift(front,q,world);
    else if(i===0){
      for(const [x,z,y] of [[-7.531,.414,13.05],[-3.61,-4.271,15.421],[1.22,-2.163,12.54],[6.27,-1.782,13.03],[6.916,3.118,9.25]])
        myrtle(front.at(x,0,z),q,y);
      const path=front.at(-2.741,.117,3.112,-.35);
      path.box(0,0,0,12.561,.213,2.361,0x714124,M.wood);
      for(const e of sides)fence(path.at(0,.1,e*1.123),12.311,11,chestnut,1.046,M.wood);
      for(let j=0;j<3;j++)adult(path.at(-3+j*2.254,.127,.37,1.15),1.77,j?blue:orange,bark,j-1);
      const turn=jetty(m.at(4.015,0,8.711,.17),world,2.684,7.658,h);
      rescueRing(turn.at(1.052,.171,3.672),.417);
    }else if(i===3){
      for(const [x,z,y] of [[-7,1,7.3],[-1.891,-1.866,10.87],[5.516,-.141,12.9]])myrtle(front.at(x,0,z),q,y);
      line(front,[-8.23,.331,2.331],[.814,.071,4.891],.268,chestnut,M.wood);
      for(const s of sides) {
        const canoe=world.move(m.at(s*4.931,0,7.463+s*1.47,PI/2-s*.421),
          t=>[.111*sin(t*.58),0,s*1.894*sin(.424*t)],{length:4.71,beam:1.184,draft:.36});
        canoe.turn([[-.394,.167,ink,0,0,11],[.155,.562,s>0?orange:yellow,0,0,4.347],
          [.411,.521,s>0?orange:yellow,0,0,4.592],[.485,.413,ink,0,0,4.936]],13,M.paint);
        const rower=canoe.at(0,.384,0);
        rower.turn([[0,.212,ink],[.477,.25,scarlet],[.696,.184,orange],[.781,.137,0xe7ae71],[.923,.15,0x553623],[1.011,.092,ink]],7,M.fabric);
        line(rower,[-1.21,.84,.334],[1.19,-.376,.334],.051,steel);
        for(const e of sides){
          line(rower,[.17*e,.612,0],[e*.335,.25-.168*e,.334],.066,blue,M.fabric);
          rower.rod([e*.986,.225-e*.5,.334],[1.398*e,.225-e*.708,.334],.164,.124,yellow,M.paint,6,true);
        }
      }
    }else{
      const shanty=front.at(-3.866,0,-.339,-.094);
      shanty.box(0,1.773,0,7.71,3.576,5.644,chestnut,M.wood);
      pitched(shanty,7.71,5.644,3.562,3.619,0x9a3e24,true);
      for(const x of [-2.496,2.496])cabinWindow(shanty.at(x,1.752,2.831),1.371,1.486);
      shanty.box(0,1.229,2.876,1.617,2.457,.216,bark,M.wood);
      relief(shanty.at(0,3.582,2.844),"PUERTO",.706,milk);
      const pier=jetty(m.at(-7.281,0,6.583),world,2.541,9.96,h);
      jetty(m.at(-4.372,0,4.182,PI/2),world,2.481,7.66,h);
      adult(pier.at(.39,0,1.17,PI/2),1.739,blue);
      launch(m.at(1.831,0,9.263,PI/2),world);
      myrtle(front.at(4.66,0,-.871),q,11.442);
      spruce(front.at(8.239,0,-1.412),q,13,1.624,0x336539);
    }
  }

  atlas.add("bariloche",{main:inn,shore:lakeFront,barrier:slalom,emblem:summit,view:{distance:68,x:0}});
})();
