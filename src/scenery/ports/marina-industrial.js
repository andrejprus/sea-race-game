(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb,ring}}=k;
  const {atlas,both,adult,face,ledge,flag,relief,arch,hip,moor,
    reeds,ashlar,brick,rubble,stucco,turf}=k.shore;
  const {sin,cos,PI,atan2,hypot}=Math;
  const ivory=0xfff6de, shell=0xf5c591, gold=0xfbb239, brass=0xbd782e;
  const lagoon=0x17bab0, mint=0x68e4d3, sea=0x167987, navy=0x103953;
  const berry=0xea275d, coral=0xfa5739, teak=0x915232, leaf=0x517e28;
  const ink=0x192735, iron=0x354858, zinc=0x8c9ca2, steel=0x597282;
  const oxide=0x9d482b, fire=0xee511f, orange=0xff8a0b, amber=0xffbd25;
  const red=0xc43524, blue=0x2074a1, cream=0xe1dfc4, rubber=0x1d2123;
  const line=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const circle=(n,point)=>Array.from({length:n},(_,i)=>point(i*TAU/n,i));

  // Work from a common survey around each cove. The projecting points
  // have terraces of ironstone in the port and scalloped beaches in the bay.
  function cove(m,q,world,i,port) {
    const [w,d,h,angle]=(port?
      [[14.24,10.6,2.13,-.17],[12.92,10.52,4.2,.39],[13.74,7.4,1.67,-.18],
       [13.52,11.38,2.62,.23],[14.31,9.83,1.85,-.35]]:
      [[13.91,10.78,1.78,-.31],[12.27,11.91,2.37,.17],[13.44,7.29,1.21,.28],
       [13.88,11.58,2.57,-.19],[12.44,12.89,2.01,.31]])[i];
    m=m.at(0,0,0,angle);
    const wet=port?0x4c3a32:0xc79563, stone=port?0xac6036:0xf9d99b;
    const lawn=port?0x847440:0x88aa41,phase=q(0,TAU);
    const edge=circle(35,a=>{
      const g=.082*sin(3*a+phase)+.055*cos(5*a-i)+q(-.036,.022);
      const dip=.099*sin(3*a+phase)+.051*cos(8*a)+q(-.058,.031);
      return [cos(a)*w,sin(a)*d,g,dip,q(.79,1.13)];
    });
    const row=(r,y,c,f=1)=>edge.map(([x,z,g,v,s])=>
      [x*(r+g*f),h*(y+v*f),z*(r+g*f),tint(c,s)]);
    const surf=row(.931,.037,wet),lip=row(.774,.819,stone,.39);
    const garden=edge.map(([x,z,g,v,s])=>[x*(.718+.21*g),h,z*(.718+.21*g),tint(lawn,s)]);
    const base=[row(.918,-3.3,wet),surf];
    if(port)base.push(row(.897,.262,stone),row(.85,.307,0x793f2a),row(.871,.422,0xbd6938),
      row(.852,.583,0xb5865b),row(.801,.62,oxide,.7),row(.83,.714,0x8c5734,.68));
    else base.push(row(.906,.173,0xe1b67c,.839),row(.846,.342,0xf7dfab,.554),
      row(.812,.741,0xf1d196,.502));
    m.skin([...base,lip],port?M.rock:M.sand,!port);
    const fringe=edge.map(([x,z,g,v,s])=>[x*(.755+.29*g),h*(.929+v*.621),
      z*(.755+.29*g),tint(port?0xab8b48:0xb6b95a,s)]);
    m.skin([lip,fringe,garden],turf);
    if(port){
      const bed=edge.map(([x,z])=>[x*.669,h,z*.669,0x7d7262]);
      m.skin([garden,bed],turf);
      m.cap(bed,[0,h,0,0x877e71],i%2?ashlar:stucco);
    }else m.cap(garden,[0,h,0,lawn],turf);
    world.shoreline(m,surf,Math.min(w,d*1.52),1);
    // Rusty basalt spalls, flowering succulents and marram are placed on
    // the measured slopes. Low tide reveals broad stony points between them.
    for(let j=0;j<edge.length;j++){
      const [x,,z]=surf[j],a=atan2(x,z),b=m.at(.953*x,0,.953*z,a);
      if(port?j%3===0:j%6===0){
        const size=q(.42,.764),v=q(.291,port?1.618:.773);
        b.turn([[-1.85,size,wet],[v*.55,size*1.16,stone,.04,0,.81],
          [v,size*.682,tint(stone,1.09),-.21,.08,.723]],6,port?rubble:M.rock,false);
        if(port&&j%2===0)reeds(b,q,21,q(1.871,3.126),oxide);
      }
      if(!(j%7)||i===2&&j>5&&j<13)continue;
      const [u,y,v]=fringe[j],clump=m.at(u,y,v,a);
      if(port&&j%2===0){
        const r=q(.527,1.41),rise=q(.21,.614)*h;
        const c=tint(oxide,q(.72,1.4));
        clump.turn([[-h-.31,r,0x493834,0,.2],[rise*.148,r,c,0,.234],
          [rise*.861,r*.873,tint(c,.87),.177,.199,.619],
          [rise,r*.563,tint(c,1.241),.236,.25,.641]],6,M.rock,false);
      }else if(j%2){
        for(let l=0;l<12;l++){
          const x=q(-.54,.54),d=q(-.118,.273),stalk=q(.318,.964);
          const color=tint(port?0xb59a4c:0x7d9e3f,q(.64,1.14));
          clump.tri([x-.123,-.211,d],[x+.138,-.114,d+.08],
            [x+q(-.388,.248),stalk,d+.183],color,50);
        }
      }
    }
    return m.at(0,h,0);
  }

  // Coconut crowns have a gently bent rachis and interrupted, paired
  // leaflets. The youngest leaves are erect, the lowest hang below the fruit.
  function palm(m,q,h,spread) {
    const bend=q(.076,.191)*h,wood=0xa87140;
    const trunk=[];
    for(let j=0;j<=10;j++){
      const u=j/10,x=bend*u*(1.64-.64*u),r=h*(.034-.014*u);
      trunk.push([h*u-.066,r*(j?1.13:1.55),j<9?teak:leaf,x],
        [h*u+.02,r*(j?1:1.47),j<9?wood:0x8a9b39,x]);
    }
    m.turn(trunk,6,M.wood,false);
    for(let j=0;j<18;j++){
      const f=m.at(bend,h,0,2.4*j+q(-.18,.18)),u=j/17;
      const len=spread*(1.03-.38*u)*q(.84,1.047);
      const c=tint(mix(0x276031,0xaec844,u),q(.82,1.08));
      const lift=(u*1.19-.596)*spread;
      const p=t=>[.145*len*t*t,lift*t+.407*len*sin(PI*t),t*len];
      for(let l=0;l<6;l++){
        const t=l/6,a=p(t),b=p(t+1/6),w=(.073+.124*sin(PI*t))*len;
        for(const s of both){
          const tip=[b[0]+s*w,b[1]-w*q(.38,1.12),b[2]+w*.52];
          const base=[a[0]+s*w*.49,a[1]-w*.37,a[2]+w*.38];
          const color=tint(c,s>0?.87:1.12);
          f.quad(a,b,tip,base,color,50);
        }
      }
    }
    for(let j=0;j<3;j++){
      const a=j*TAU/3;
      orb(m,bend+.28*cos(a),h-.29,.29*sin(a),.173,.22,j?0xb19431:0x6a8334,M.leaf,1,5);
    }
  }

  function flowers(m,q,w,c,n=8){
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),h=q(.54,1.09),r=q(.52,.91),z=q(-.34,.4);
      const b=m.at(x,0,z,j*2.4);
      b.turn([[-.16,r*.66,0x245423],[h*.54,r,leaf],[h,.65*r,0x7d9d34,.1]],5,50);
      for(let l=0;l<6;l++){
        const a=l*2.4,d=r*(l%2?.63:.94);
        const t=h*(l%2?1:.69),u=d*sin(a),v=d*cos(a),f=tint(c,q(.77,1.23));
        b.tri([u-.24,t+.12,v],[u+.21,t+.18,v],[u,t-.17,v-.12],f,M.fabric);
        b.tri([u,t+.19,v+.19],[u,t-.13,v],[u+.13,t+.14,v-.19],f,M.fabric);
      }
    }
  }

  function parasol(m,r,c) {
    line(m,[0,-.078,0],[0,2.93,0],.065,brass);
    const p=(j,s,y)=>[cos(j*TAU/12)*s*r,y,sin(j*TAU/12)*s*r];
    for(let j=0;j<12;j++){
      const color=j%2?c:ivory;
      const a=p(j,1,2.25),b=p(j+1,1,2.25);
      m.tri(p(j,.62,2.66),[0,2.87,0],p(j+1,.62,2.66),color,M.fabric);
      m.quad(a,p(j,.62,2.66),p(j+1,.62,2.66),b,color,M.fabric);
      m.quad(a,b,p(j+1,1,2.152),p(j,1,2.152),color,M.fabric);
      m.tri(p(j,1,2.152),p(j+1,1,2.152),p(j+.5,.969,2.024),color,M.fabric);
    }
    m.turn([[.02,.37,ivory],[.19,.334,shell],[.24,.12,ivory]],7,M.paint);
  }

  // A flowing floor plate with a carved soffit, a recessed gold lip,
  // opaline glass parapets, bronze uprights and a narrow daylight gap.
  function floorPlate(f,w,d,j) {
    const n=40;
    const loop=(v,y,c)=>circle(n,a=>[cos(a)*(w+v),y,sin(a)*(d+v),c]);
    const e=loop(-.57,-.674,0xae865f),top=loop(-.08,0,ivory);
    f.skin([e,loop(-.22,-.578,shell),loop(-.043,-.446,ivory),
      loop(0,-.189,ivory),loop(-.098,-.128,brass),loop(.015,-.086,gold),top],M.paint,false);
    f.cap(e,[0,-.674,0,0xbc8a63],stucco,true);
    f.cap(top,[0,0,0,shell],ashlar);
    // Break the guard precisely where each balcony meets the elevator.
    // The gap travels around the ellipse as the upper floors recede.
    const door=7.1-.89*j;
    const start=Math.acos((door+1.071)/(w-.13)),end=Math.acos((door-1.071)/(w-.13));
    const p=(a,y,c)=>[(w-.13)*cos(a),y,(d-.13)*sin(a),c];
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const rail=(u,v)=>{
        if(v-u<.00001)return;
        f.quad(p(u,.008,sea),p(u,.516,mint),p(v,.516,mint),p(v,.008,sea),null,M.glass);
        f.quad(p(u,.95,brass),p(u,1.065,ivory),p(v,1.065,ivory),p(v,.95,brass),null,M.metal);
      };
      rail(a,Math.min(start,b));rail(Math.max(end,a),b);
      if(a>start&&a<end)continue;
      const x=(w-.13)*cos(a),z=(d-.13)*sin(a);
      const r=f.at(x,0,z,atan2(d*cos(a),w*sin(a)));
      face(r,0,.57,.017,.087,1.002,ivory,M.metal);
      if((i+j)%7===0&&i!==8&&i!==9){
        r.box(0,.27,-.55,1.76,.54,.641,shell,stucco);
        for(let l=-1;l<=1;l++)r.at(l*.471,.481,-.55).turn([
          [0,.38,leaf],[.462,.396,l?0x629a3c:berry],[.737,.124,l?berry:leaf]],5,50);
      }
    }
    for(const a of [start,end])line(f,p(a,0),p(a,1.079),.078,brass);
  }

  // Deep mullions divide pairs of sliding doors. Some rooms have drawn
  // curtains and individual slatted screens across the west-facing pane.
  function gallery(f,q,w,d,h,n) {
    const edge=t=>[w*cos(t),d*sin(t)];
    for(let j=0;j<n;j++){
      const [x,z]=edge(j*TAU/n),[u,v]=edge((j+1)*TAU/n);
      const b=f.at((x+u)/2,0,(z+v)/2,atan2(v-z,x-u)),span=hypot(x-u,z-v);
      const c=q()>.87?0x70adb0:mix(navy,sea,q(.028,.76));
      face(b,0,h*.5,0,span+.011,h,c,51);
      face(b,0,h*.935,.018,span,h*.13,navy,M.paint);
      face(b,0,h*.744,.026,span,.078,ivory,M.paint);
      face(b,0,h*.383,.031,.067,h*.764,0xb4dad9,M.metal);
      ledge(b,-span*.5,h*.5,-.05,.184,h,.227,ivory,stucco);
      if(q()<.32)face(b,-span*.305,h*.363,.02,span*.294,h*.73,0xe9bc82,M.fabric);
      if(j%4===0){
        for(let i=0;i<4;i++)b.box(span*(.103+i*.096),h*.505,.183,.118,h*.968,.242,
          i%2?teak:0xc58649,M.wood);
      }
    }
  }

  // A panoramic inclined elevator runs clear of the sweeping terrace
  // fronts. The thresholds are individually cut back to the curved slabs.
  function elevator(m,world){
    const x=4.8,z=y=>10.751-.249*y;
    for(const s of both){
      const u=x+s*1.46;
      line(m,[u,0,z(0)],[u,30.23,z(30.23)],.157,ivory,M.paint,8);
      line(m,[u,0,z(0)+.16],[u,30.23,z(30.23)+.16],.056,gold);
    }
    for(let j=0;j<7;j++){
      const y=4.2+j*3.71;
      m.box(x,y-.185,z(y)-1.446,2.159,.366,2.96,ivory,M.paint);
      m.box(x,y-.091,z(y)+.054,2.206,.11,.08,gold,M.light);
    }
    m.box(x,30.19,z(30.19),3.341,.42,.964,ivory,M.paint);
    const car=world.move(m,t=>{
      const y=13.27*Math.max(0,Math.min(2,1.02-1.071*cos(t*.27+1.4)));
      return [x,y,z(y)+1.601];
    });
    car.turn([[.026,1.27,brass],[.265,1.439,ivory],[.462,1.396,shell],[.58,1.328,sea]],16,M.paint);
    car.turn([[.58,1.328,sea],[2.484,1.322,navy]],16,M.glass,true,false);
    car.turn([[2.484,1.322,navy],[2.636,1.484,ivory],[2.816,1.298,gold]],16,M.paint);
    for(let i=0;i<8;i++){
      const r=car.at(0,0,0,i*TAU/8);
      r.box(0,1.544,1.322,.082,1.968,.091,ivory,M.metal);
    }
    car.turn([[.97,1.35,gold],[1.054,1.35,ivory]],16,M.light,true,false);
    for(const s of both)for(const y of [.42,2.411]){
      line(car,[s*.88,y,-.883],[s*1.462,y,-1.601-.249*y],.129,brass);
    }
  }

  // Three tensioned shade sails. Both the radial seams and trailing
  // edges sag towards the middle of each span.
  function shadeSails(m,r,h,c) {
    const pole=h+r*.621;
    line(m,[0,0,0],[0,pole+.23,0],.16,brass);
    for(let j=0;j<3;j++){
      const angle=j*TAU/3;
      const b=m.at(0,0,0,angle);
      const p=(i,t)=>{
        const u=i/12,a=(u-.5)*TAU/3;
        const arc=sin(PI*u);
        return [r*t*sin(a)*(1-.166*arc),pole+t*(h-pole-r*.147*arc)-r*.135*sin(PI*t),
          r*t*cos(a)*(1-.166*arc)];
      };
      for(let i=0;i<12;i++){
        const color=j===1?c:ivory;
        b.tri([0,pole,0],p(i,.36),p(i+1,.36),color,M.fabric);
        for(let k=1;k<3;k++){
          const a=k===1?.36:.71,d=k===1?.71:1;
          b.quad(p(i,a),p(i,d),p(i+1,d),p(i+1,a),color,M.fabric);
        }
        line(b,p(i,1),p(i+1,1),.061,gold,M.paint,4);
      }
      const [x,,z]=p(0,1);
      line(b,[x*.88,0,z*.88],p(0,1),.097,ivory,M.paint,6);
      line(b,p(0,1),[0,pole,0],.083,brass);
    }
  }

  function tender(m,q,world){
    const f=world.move(m,t=>[.12*sin(.56*t),0,.278*cos(.78*t),.047*cos(.57*t)],
      {length:9.55,beam:2.87,draft:.61});
    const frames=[[-4.8,1.14,.596],[-3.63,1.424,.667],[-.3,1.511,.817],
      [2.41,1.248,1.052],[4.42,.508,1.362],[5.3,.049,1.497]];
    const hull=frames.map(([z,w,y])=>[[0,-.69,z,navy],[-w*.816,-.36,z,navy],
      [-w*.921,.159,z,sea],[-w,y-.165,z,lagoon],[-w,y,z,ivory],[-w*.93,y+.09,z,shell],
      [w*.93,y+.09,z,shell],[w,y,z,ivory],[w,y-.165,z,lagoon],[w*.921,.159,z,sea],[w*.816,-.36,z,navy]]);
    f.skin(hull,M.paint,false);
    f.cap(hull[0],[0,.126,-4.8,navy],M.paint,true);
    f.cap(hull.at(-1),[0,.506,5.3,ivory],M.paint);
    for(const s of both){
      const p=i=>[s*frames[i][1],frames[i][2]-.028,frames[i][0]];
      for(let j=1;j<frames.length;j++)line(f,p(j-1),p(j),.073,brass);
      for(let j=0;j<4;j++)orb(f,s*1.41,.4,j*.833-3.024,.204,.128,navy,M.glass,1.26,6);
      f.box(s*.84,1.129,-2.323,.64,.69,2.074,ivory,M.fabric);
      line(f,[s*1.383,.741,-2.37],[s*.921,2.61,-1.521],.09,ivory);
      line(f,[s*1.386,.893,1.394],[s*.921,2.61,.12],.09,ivory);
    }
    f.box(0,1.011,.697,2.294,.732,2.081,ivory,M.paint);
    f.box(0,1.525,.414,2.34,.514,1.46,navy,M.glass);
    f.box(0,2.617,-.753,2.76,.174,3.54,ivory,M.paint);
    f.box(0,2.744,-.784,2.33,.115,3.26,sea,M.paint);
    f.box(0,.587,-5.076,2.255,.165,.586,teak,M.wood);
    flag(f.at(-.916,.743,-4.362),1.72,.921,[berry,ivory,lagoon]);
    adult(f.at(.14,.772,-1.041,.11),q(1.59,1.704),gold);
  }

  function promenade(f,q){
    for(const z of [-5.173,.48]){
      const b=f.at(15.724,0,z,PI*.551);
      parasol(b,1.843,z<0?lagoon:berry);
      for(const s of both)chair(b.at(1.149*s,0,.733,-s*.219),s<0?ivory:mint);
    }
    for(let i=0;i<18;i++){
      const a=i*TAU/18,x=19.693*cos(a),z=14.198*sin(a);
      if(sin(a)>.847)continue;
      const lamp=f.at(x,0,z);
      lamp.turn([[-.032,.204,brass],[.653,.194,navy],[.828,.244,ivory]],7,M.metal);
      lamp.turn([[.821,.226,gold],[1.113,.217,ivory]],7,M.light);
      lamp.turn([[1.11,.256,brass],[1.209,.063,gold]],7,M.metal);
    }
    for(const s of both){
      const fender=f.at(5.396*s,0,13.736,.19*s);
      fender.turn([[-.03,.389,navy],[.138,.381,brass],[.452,.22,iron],
        [.515,.441,navy],[.67,.411,gold]],8,M.metal);
      const a=f.at(-4.97*s,0,-12.886);
      flowers(a,q,4.13,s>0?berry:coral,6);
    }
    for(let j=0;j<9;j++)
      f.box(-1.763,.033,11.404+.396*j,1.74,.083,.369,tint(teak,q(.85,1.17)),M.wood);
  }

  function hotel(m,q,world){
    const f=atlas.pad(m,q,world,{kind:"quay",r:20.84,ratio:.729,h:1.886,color:0xb0865d,top:0xf2d098});
    for(let j=0;j<7;j++){
      const y=4.2+j*3.71,x=-2.3+.89*j,z=-1.656-.49*j;
      const w=15.186-.886*j,d=10.63-.471*j;
      const level=f.at(x,y,z);
      floorPlate(level,w,d,j);
      const h=j?3.71:4.2;
      gallery(level.at(0,-h,0),q,w-2.116,d-1.86,h-.651,32-j*2);
      for(const s of both){
        // Splayed fins link the western loggias. Afternoon light can pass
        // through to the rooms behind them between the individual blades.
        for(let l=0;l<3;l++){
          const a=PI+(s*.55+.107*l);
          const u=cos(a),v=sin(a);
          const low=[u*(w-.697)-(j?1.393:.94),-h,(d-.591)*v+.49];
          const high=[(w-.521)*u,-.493,(d-.55)*v];
          level.rod(low,high,.179,.124,l===1?gold:ivory,M.paint,6);
        }
      }
      if(j%2===0)adult(level.at(-.6,.01,d-.661),1.687,j===2?lagoon:berry,navy,1);
    }
    const sky=f.at(3.04,26.46,-4.596);
    gallery(sky,q,3.178,2.746,2.847,12);
    sky.turn([[2.801,3.262,ivory],[3.043,3.482,ivory]],20,M.paint);
    shadeSails(sky,7.236,3.429,lagoon);
    flag(sky.at(0,7.91,0),1.863,2.848,[lagoon,ivory,gold]);
    for(const s of both)parasol(sky.at(5.42*s,0,-1.283),1.532,coral);
    elevator(f,world);
    // Entrance awning, glazed lobby and a planted sea promenade.
    const porch=f.at(-3.377,0,8.086);
    porch.turn([[2.931,5.06,navy,0,0,.512],[3.052,5.56,sea,0,0,.579],
      [3.318,5.58,lagoon,0,0,.579],[3.401,5.5,ivory,0,0,.576]],26,M.paint);
    for(const s of both){
      line(porch,[s*4.147,.01,1.492],[s*3.949,3.194,1.686],.124,brass);
      porch.box(1.026*s,1.33,-.638,2.024,2.66,2.515,navy,M.glass);
      porch.box(.21*s,1.21,.638,.064,.827,.132,gold,M.metal);
    }
    porch.box(0,2.923,2.969,7.786,1.321,.342,navy,M.paint);
    relief(porch.at(.041,2.492,3.149),"MARINA",.893,gold,M.light,1.127);
    for(const [x,z,h,w,a] of [[-13.77,7.738,9.668,3.851,-.312],[14.211,5.91,11.419,4.27,1.91],
      [9.58,10.53,7.817,3.67,-.263]]){
      const p=f.at(x,0,z,a);
      p.turn([[-.033,1.082,teak],[.53,1.203,ivory],[.627,1.068,leaf]],12,stucco);
      palm(p.at(0,.58,0),q,h,w);
    }
    flowers(f.at(-11.178,0,10.233,-.54),q,6.51,berry);
    flowers(f.at(11.469,0,9.962,.584),q,5.96,coral);
    flowers(f.at(.969,0,12.673,.043),q,3.946,berry,5);
    for(const [x,z,c] of [[-8.67,11.71,ivory],[-5.37,11.935,coral],[-2.81,10.921,gold],[7.817,11.339,lagoon]])
      adult(f.at(x,.026,z,q(0,TAU)),q(1.52,1.85),c,navy,1);
    promenade(f,q);
    f.ladder(-1.763,14.903,-2.34,0,brass);
    tender(m.at(.37,0,17.886,PI*.49),q,world);
  }

  function chair(m,c){
    for(const s of both){
      const x=.38*s;
      line(m,[x,.031,-.69],[x,.367,.812],.047,ivory);
      line(m,[x,.032,.751],[x,.397,-.669],.047,ivory);
      line(m,[x,.36,-.452],[x,.963,-.902],.047,ivory);
    }
    m.box(0,.391,.194,.863,.13,1.319,c,M.fabric);
    m.quad([-.431,.459,-.463],[.431,.459,-.463],[.431,.997,-.913],[-.431,.997,-.913],c,M.fabric);
  }

  function lookout(m){
    for(const s of both)for(const v of both){
      line(m,[s*1.766,-.08,v*1.324],[s*1.548,3.153,v*1.14],.151,teak,M.wood);
      line(m,[s*1.669,.417,v*1.297],[-s*1.548,2.973,v*1.14],.081,s<0?teak:ivory,M.wood);
    }
    m.box(0,3.146,0,5.749,.271,5.312,teak,M.wood);
    m.box(0,4.621,-.419,4.22,2.841,3.394,coral,M.wood);
    m.box(0,5.267,-.419,4.261,1.283,3.451,navy,M.glass);
    m.box(0,6.003,-.419,5.163,.23,4.73,ivory,M.paint);
    hip(m,0,6.111,-.419,5.195,4.801,.846,1.89,lagoon,M.metal);
    for(const s of both){
      const f=m.at(0,0,-.419,s>0?0:PI);
      for(let j=-2;j<=2;j++)f.box(j*1.022,5.258,1.731,.116,1.351,.121,ivory,M.paint);
      for(let j=0;j<5;j++)f.box(s*2.664,3.814,j*1.214-1.976,.095,1.13,.089,ivory,M.wood);
      f.box(s*2.664,4.329,.433,.135,.149,5.221,ivory,M.wood);
    }
    for(let j=0;j<4;j++){
      const c=j%2?ivory:coral;
      ring(m,-1.187,4.084,1.431,.501,.136,c,M.paint,j*PI/2,(j+1)*PI/2,4);
    }
    m.ladder(.263,2.663,-.03,3.282,ivory);
    flag(m.at(1.768,5.948,-1.192),4.3,2.41,[gold,red]);
    adult(m.at(1.146,3.297,1.968),1.752,gold,red);
  }

  function villa(m){
    m.box(0,3.291,0,10.747,6.683,6.851,ivory,stucco);
    m.box(0,6.657,0,11.207,.263,7.219,shell,stucco);
    hip(m,0,6.77,0,11.658,7.523,2.259,3.411,0xc45d33);
    m.box(-3.169,8.176,-.83,1.064,3.482,.923,ivory,stucco);
    m.box(-3.169,9.957,-.83,1.342,.282,1.217,coral,brick);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI/2),z=j%2?5.389:3.446;
      const count=j%2?2:4;
      for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*2.496;
        if(!j)arch(f,x,.01,z,2.124,3.146,shell,navy,.324,.164,7);
        else face(f,x,1.698,z,1.146,1.979,navy,51);
        ledge(f,x,4.972,z,1.106,1.863,.08,navy,51);
        for(const s of both)ledge(f,x+.839*s,4.973,z,.511,1.883,.178,sea,M.wood);
        ledge(f,x,4.021,z,1.526,.211,.357,ivory);
      }
    }
    m.box(0,3.553,3.825,11.058,.362,1.183,ivory,stucco);
    for(let j=-7;j<=7;j++)m.box(j*.747,4.203,4.323,.083,1.114,.089,brass,M.metal);
    m.box(0,4.714,4.323,11.003,.114,.098,teak,M.wood);
  }

  function garden(m,q,world){
    const stone=0xe6b97e;
    m.turn([[-.07,3.283,stone],[.41,3.659,ivory],[.55,3.523,brass],
      [.56,3.357,lagoon]],28,ashlar);
    for(let j=0;j<2;j++){
      const y=.58+j*1.887;
      m.turn([[y-.053,.962,stone],[y+.442,.417,ivory],[y+1.242,.526,stone],
        [y+1.682,2.377-j*.662,ivory],[y+1.891,2.533-j*.662,brass],
        [y+1.938,2.369-j*.662,sea]],18,M.paint);
    }
    const spray=world.move(m,t=>[0,0,0,t*.32]);
    for(let i=0;i<9;i++){
      const f=spray.at(0,0,0,i*TAU/9);
      const p=u=>[.14*sin(PI*u),4.308+2.4*sin(PI*u)-3.757*u*u,3.224*u];
      for(let j=0;j<8;j++)line(f,p(j/8),p((j+1)/8),.05+.042*j/8,mint,M.falls,4);
    }
    for(let i=-4;i<=4;i++){
      const a=i*.347,f=m.at(6.036*sin(a),0,-6.036*cos(a),-a);
      f.turn([[-.08,.48,stone],[.37,.543,ivory],[.574,.327,stone],
        [4.846,.246,ivory],[5.177,.517,shell]],8,stucco);
      if(i<4)line(m,[6.036*sin(a),5.127,-6.036*cos(a)],
        [6.036*sin(a+.347),5.127,-6.036*cos(a+.347)],.367,ivory,stucco,6);
      flowers(f.at(0,5.171,0),q,2.611,i%3?berry:ivory,3);
    }
  }

  function resortShore(m,q,i,world){
    const f=cove(m,q,world,i,false);
    const stems=[
      [[-7.41,-.526,11.32],[6.862,-2.932,8.67],[4.12,-4.641,12.2]],
      [[-5.22,-1.661,11.04],[-7.38,.331,7.83],[6.24,-3.381,9.32]],
      [[-6.965,1.249,9.212],[-4.686,-2.314,7.714],[3.216,-3.615,11.54]],
      [[-7.89,1.573,10.383],[7.32,-1.365,12.58]],
      [[-7.07,1.564,10.024],[6.715,3.151,8.39]]
    ][i];
    for(const [x,z,h] of stems)palm(f.at(x,0,z,q(-.61,.61)),q,h,q(2.94,3.64));
    if(i===0){
      shadeSails(f.at(-1.1,0,-.647,.231),5.748,4.181,lagoon);
      f.box(-1.089,.604,.438,5.76,1.193,1.873,teak,M.wood);
      f.box(-1.089,1.241,.438,6.32,.154,2.133,ivory,M.paint);
      for(const s of both){
        parasol(f.at(s*5.469,0,3.588),1.852,s>0?coral:lagoon);
        for(const v of both)chair(f.at(s*5.423+.764*v,0,4.718,-.219*s),v>0?ivory:lagoon);
      }
      adult(f.at(-1.57,0,-1.104),1.725,coral);
    }else if(i===1){
      lookout(f.at(1.866,0,-.715,.197));
      for(let j=0;j<3;j++){
        const b=f.at(-2.539-j*.763,0,1.718+j*.35,-.3);
        const c=[gold,lagoon,berry][j];
        b.turn([[-.32,.279,c,0,0,.31],[1.272,.422,c,0,-.13,.22],
          [2.36,.213,ivory,0,-.229,.42],[2.671,.054,c,0,-.213,.7]],7,M.paint);
      }
      for(let j=0;j<7;j++)f.box(1.686,.041,2.218+j*.466,2.45,.086,.402,teak,M.wood);
      adult(f.at(-1.441,.012,4.751,1.45),1.74,ivory);
    }else if(i===2){
      const base=f.at(0,-1.21,0);
      const wharf=base.at(-.37,1.342,6.837);
      wharf.box(0,0,0,11.912,.351,2.256,teak,M.wood);
      for(let j=-3;j<=3;j++)for(const s of both)
        wharf.rod([1.912*j,-3.7,s*.916],[1.912*j,.631,s*.916],.136,.121,ivory,M.wood,6,true);
      moor(world,base.at(.39,0,11.214,PI*.547),q,berry,navy,true);
      adult(wharf.at(3.187,.187,.241),1.64,coral);
      parasol(f.at(4.661,0,.217),1.87,gold);
    }else if(i===3){
      villa(f.at(-.27,0,-1.481,-.073));
      adult(f.at(2.491,.021,4.328),1.789,sea);
      parasol(f.at(-4.27,0,4.218),1.635,coral);
    }else garden(f,q,world);
    for(const s of both){
      const z=i===2?3.117:i===3?5.782:5.866;
      flowers(f.at(s*4.296,.013,z,s*.374),q,5.31,s>0?berry:coral,6);
    }
  }

  function sundial(m){
    const c=m.at(0,5.02,0);
    c.rod([0,0,-.527],[0,0,.252],2.996,3.389,sea,M.metal,32,true);
    c.rod([0,0,.263],[0,0,.419],3.146,3.031,ivory,M.paint,32,true);
    ring(c,0,0,.316,3.235,.179,gold,M.metal,0,TAU,24);
    for(let i=0;i<24;i++){
      const a=i*TAU/24,t=i%2;
      const p=(r,z,u=0)=>[r*cos(a+u),r*sin(a+u),z];
      const ray=[p(3.128,-.072,-.116),p(t?4.186:4.973,.063),p(3.128,-.072,.116)];
      for(let j=0;j<3;j++){
        c.tri(ray[j],ray[(j+1)%3],p(3.573,.47),j?gold:brass,M.metal);
        c.tri(ray[(j+1)%3],ray[j],p(3.535,-.431),brass,M.metal);
      }
      if(!t)line(c,p(2.146,.494),p(2.831,.494),.098,navy);
      else line(c,p(2.539,.473),p(2.817,.473),.054,brass);
    }
    c.rod([0,0,.428],[0,0,.623],.573,.491,gold,M.metal,12,true);
    // Raised triangular gnomon and its inset enamel shadow.
    c.tri([-.094,.113,.442],[-2.103,1.347,.442],[.023,2.332,.442],brass,M.paint);
    const side=s=>[[.145*s,-.136,.63],[.145*s,2.426,.473],[.145*s,2.426,2.412]];
    const a=side(-1),b=side(1);
    c.tri(...a,navy,M.metal);
    c.tri(...b,navy,M.metal);
    for(let j=0;j<3;j++)c.quad(a[j],b[j],b[(j+1)%3],a[(j+1)%3],gold,M.metal);
    line(c,[0,0,.59],[0,2.449,2.434],.123,sea);
  }

  function bitt(m){
    m.turn([[0,3.267,navy],[.449,3.267,sea],[.638,2.953,ivory],
      [.718,2.653,navy],[1.224,2.173,sea],[1.442,2.039,navy],[5.789,1.964,navy],
      [6.043,2.568,sea],[6.233,3.549,lagoon],[6.763,3.621,ivory],
      [7.167,3.462,sea],[7.411,2.522,navy]],18,M.metal,false);
    for(let j=0;j<8;j++){
      const v=m.at(0,0,0,j*PI/4);
      v.rod([0,.626,2.661],[0,.944,2.661],.236,.221,brass,M.metal,6,true);
      v.rod([0,7.372,1.82],[0,7.571,1.82],.211,.181,gold,M.metal,6,true);
    }
    const strands=[];
    // A continuous helical hawser, with a pair of flared ends running
    // out from the drum and alternating ridges in the weave.
    for(let i=-3;i<=55;i++){
      const j=Math.min(52,Math.max(0,i)),a=j*TAU/16+.239;
      const x=2.482*cos(a)-.669*(i-j)*sin(a),z=2.482*sin(a)+.669*(i-j)*cos(a);
      const y=1.843+.066*j-.037*(i-j)*(i-j);
      strands.push(circle(6,t=>{
        const u=t+i*.52;
        return [x+.517*cos(u)*cos(a),y+.521*sin(u),z+.517*cos(u)*sin(a),
          tint(0xfac168,.79+.23*cos(t*3))];
      }));
    }
    m.skin(strands,M.fabric);
    for(const s of both){
      const end=strands[s>0?strands.length-1:0];
      const center=end[0].map((_,j)=>end.reduce((a,p)=>a+p[j]/6,0));
      center[3]=teak;
      m.cap(end,center,M.fabric,s<0);
    }
  }

  function transmission(m){
    const a=.627;
    for(const [x,y,n,phase,c] of [[-1.621,3.651,13,a,amber],
      [-1.621+5.06*cos(a),3.651+5.06*sin(a),9,a+PI+PI/9,zinc]]){
      const b=m.at(x,y,0),r=n*.23;
      const contour=[];
      for(let i=0;i<n;i++)for(const [f,d] of [[-.36,-.228],[-.188,.181],[.188,.181],[.36,-.228]])
        contour.push([phase+(i+f)*TAU/n,r+d]);
      const row=(t,z,v)=>contour.map(([u,radius])=>[(t||radius)*cos(u),(t||radius)*sin(u),z,v]);
      const front=row(0,.492,c),back=row(0,-.492,tint(c,.73));
      const inside=row(r*.665,-.492,iron),inner=row(r*.665,.492,c);
      b.skin([inside,back,front,inner,inside],M.metal,false);
      for(let i=0;i<6;i++){
        const u=phase+i*PI/3;
        line(b,[0,0,0],[r*.723*cos(u),r*.723*sin(u),0],.244,c,M.metal,6);
      }
      b.rod([0,0,-.606],[0,0,.624],r*.349,r*.326,iron,M.metal,12,true);
      b.rod([0,0,.627],[0,0,.789],r*.258,r*.214,c,M.metal,8,true);
      b.rod([0,0,.79],[0,0,.923],r*.14,r*.14,navy,M.metal,6,true);
    }
  }

  function hook(m) {
    // Drop-forged throat tapers to a point. The spring latch rests
    // against the inner face of the tip under the pulley cheeks.
    const path=[[.016,6.072,.718],[.016,5.304,.626],[-.316,4.76,.635],
      [-1.363,4.037,.751],[-1.877,3.337,.842],[-1.974,2.379,.93],
      [-1.644,1.584,.986],[-.894,1.094,1.012],[.139,1.019,.971],
      [1.124,1.338,.82],[1.772,1.984,.661],[2.112,2.782,.492],
      [2.229,3.533,.29],[2.174,3.998,.08]];
    const rows=path.map(([x,y,r],j)=>{
      const p=path[j-1]||path[j],u=path[j+1]||path[j];
      const a=atan2(u[1]-p[1],u[0]-p[0]);
      return circle(10,t=>[x-r*sin(a)*cos(t),y+r*cos(a)*cos(t),
        .816*r*sin(t),mix(orange,amber,.5+.391*sin(t))]);
    });
    m.skin(rows,M.metal);
    m.turn([[5.396,.792,iron],[5.571,1.116,zinc],[5.831,1.143,iron],[6.37,1.046,steel]],12,M.metal);
    line(m,[.327,5.029,.064],[2.016,3.286,.064],.177,iron,M.metal,7);
    m.rod([.436,5.047,-.571],[.436,5.047,.639],.243,.243,zinc,M.metal,8,true);
    m.box(0,7.258,0,3.682,2.387,1.84,iron,M.metal);
    for(const s of both){
      const f=m.at(0,0,s*.967,s>0?0:PI);
      f.box(0,.01+7.413,0,4.324,2.077,.29,amber,M.paint);
      for(let i=-2;i<2;i++){
        const x=i*.922;
        f.quad([x,6.39,.154],[x+.591,6.39,.154],[x+1.273,8.429,.154],
          [x+.682,8.429,.154],ink,M.paint);
      }
      for(const x of [-1.326,1.326]){
        f.rod([x,7.454,.139],[x,7.454,.362],.652,.636,steel,M.metal,10,true);
        f.rod([x,7.454,.371],[x,7.454,.537],.399,.32,iron,M.metal,6,true);
      }
      line(m,[1.887*s,8.437,0],[1.717*s,9.279,0],.283,iron);
    }
  }

  atlas.add("marina",{
    main:hotel,shore:resortShore,emblem:sundial,barrier:bitt,
    view:{distance:72,x:-.926}
  });

  // Steel Port. The quay is cut back at all four corners. Wet concrete,
  // alternate paint on the coping and individual tyre fenders mark each berth.
  function dock(m,q,world){
    const corners=[[18.42,-8.63],[18.42,8.63],[14.49,12.44],[-14.49,12.44],
      [-18.42,8.63],[-18.42,-8.63],[-14.49,-12.44],[14.49,-12.44]];
    const p=(u,y,c)=>corners.map(([x,z])=>[x*u,y,z*u,c]);
    const surf=p(1,.062,0x443933),top=p(1.007,2.185,0x948673);
    m.skin([p(.977,-4.3,ink),surf,p(1,.666,0x594638),p(.996,1.121,0x847165),
      p(.996,1.717,0x957d6c),p(1.012,1.926,0xc1ac91),top],ashlar,false);
    m.cap(top,[0,2.185,0,0x9a8b7b],stucco);
    for(let i=0;i<corners.length;i++){
      const [x,z]=corners[i],[u,v]=corners[(i+1)%corners.length];
      const n=Math.ceil(hypot(u-x,v-z)/2.827);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        world.circle(m.at((x+(u-x)*f)*.92,0,(z+(v-z)*f)*.92),1.481);
      }
    }
    const deck=m.at(0,2.185,0);
    for(const s of both){
      const f=deck.at(0,0,s*12.561,s<0?PI:0);
      for(let j=0;j<28;j++){
        const x=(j-13.5)*1.018;
        f.box(x,-.118,-.116,1.021,.249,.306,j%2?amber:ink,M.paint);
        if(j%4===0){
          f.box(x,-1.238,-.028,.432,2.181,.194,iron,M.metal);
          f.box(x,.217,-.744,.438,.434,.541,iron,M.metal);
          f.box(x,.436,-.737,.852,.178,.611,orange,M.paint);
          for(const d of both)line(f,[x+.146*d,.29,-.739],[x+.48*d,-.673,.168],.045,zinc);
          ring(f,x,-1.062,.251,q(.52,.61),.194,rubber,M.matte,0,TAU,10);
        }
      }
      f.ladder(.707,.183,-2.671,0,orange);
    }
    return deck;
  }

  function boxcar(m,c,near=false){
    const depth=1.231,rib=tint(c,.71);
    m.box(0,1.311,0,6.11,2.602,2.426,c,M.paint);
    for(const s of both){
      const f=m.at(0,0,depth*s,s<0?PI:0);
      for(const y of [.108,2.523]){
        if(near)f.box(0,y,-.021,6.112,.182,.128,rib,M.metal);
        else face(f,0,y,.009,6.11,.173,rib,M.metal);
      }
      for(let j=0;j<17;j++){
        const x=(j-8)*.341;
        face(f,x,1.313,0,.112,2.279,rib,M.metal);
        if(near)f.quad([x+.056,.173,0],[x+.093,.173,.044],
          [x+.093,2.438,.044],[x+.056,2.438,0],tint(c,1.146),M.paint);
      }
      face(f,-2.254,2.142,.051,.966,.424,cream,M.paint);
      face(f,-2.307,2.193,.064,.713,.081,ink);
      face(f,-2.432,2.073,.064,.437,.079,ink);
      const end=m.at(s*3.061,0,0,s*PI/2);
      for(const d of both){
        const x=.564*d;
        face(end,x,1.32,.006,1.071,2.346,rib,M.metal);
        face(end,x,1.32,.021,.988,2.226,c,M.paint);
        if(near){
          line(end,[x,.187,.091],[x,2.451,.091],.049,zinc);
          end.box(x,.939,.129,.591,.074,.058,iron,M.metal);
        }else face(end,x,1.32,.038,.076,2.268,zinc,M.metal);
      }
      for(const d of both){
        const x=2.967*d;
        face(f,x,1.311,.038,.159,2.577,tint(c,1.142),M.metal);
        if(near)for(const y of [.128,2.522])
          f.box(x,y,-.051,.193,.192,.208,iron,M.metal);
      }
    }
  }

  function guard(m,w,c=amber,n=6){
    for(let j=0;j<=n;j++)m.box((j/n-.5)*w,.565,0,.065,1.129,.065,c,M.metal);
    for(const y of [.567,1.119])m.box(0,y,0,w+.088,.066,.074,c,M.paint);
  }

  function crew(m,vest=orange){
    adult(m,1.749,vest,ink,1);
    m.turn([[1.567,.149,amber],[1.618,.187,amber],[1.731,.129,amber],
      [1.777,.064,cream]],8,M.paint);
    m.turn([[.911,.204,cream],[.983,.211,cream]],6,M.paint,true,false);
  }

  function floodlights(m,h){
    m.turn([[-.235,.379,iron],[.941,.284,steel],[h,.112,zinc]],7,M.metal);
    m.box(0,h,0,3.813,.196,.163,iron,M.metal);
    for(let j=-1;j<=1;j++){
      const f=m.at(j*1.371,h+.44,0,j*.239);
      f.box(0,0,0,1.201,.853,.616,steel,M.metal);
      f.quad([-.537,-.316,.331],[.537,-.316,.331],[.537,.334,.549],
        [-.537,.334,.549],0xffdd85,M.light);
    }
  }

  function fan(m,world,r,speed){
    m.rod([0,0,-.309],[0,0,.013],r*1.091,r,ink,M.metal,18,true);
    const rotor=world.move(m,t=>[0,0,.117,0,0,t*speed]);
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      const p=(u,f,z)=>[r*u*cos(a+f),r*u*sin(a+f),z];
      rotor.quad(p(.148,0,.02),p(.919,.047,.05),p(.841,.46,-.076),p(.176,.53,-.043),zinc,M.metal);
    }
    rotor.rod([0,0,-.014],[0,0,.124],.226*r,.18*r,amber,M.metal,7,true);
    ring(m,0,0,.273,r,.062,steel,M.metal,0,TAU,14);
    for(let j=-2;j<=2;j++){
      const x=.369*j*r,d=Math.sqrt(r*r-x*x);
      line(m,[x,-d,.27],[x,d,.27],.031,iron);
    }
  }

  // Closed rear wall, an open centre bay, two narrow side workshops
  // and a row of glazed sawtooth roofs looking away from the loading lane.
  function warehouse(m,q,world){
    const wall=0xb06a46;
    m.box(0,4.731,-4.393,15.77,9.512,.31,wall,brick);
    for(const s of both){
      m.box(5.562*s,4.729,0,4.761,9.504,8.878,wall,brick);
      const f=m.at(s*7.962,0,0,s*PI/2);
      for(let j=-2;j<=2;j++){
        const x=j*1.737;
        ledge(f,x,4.159,.016,1.473,3.529,.103,navy,51);
        ledge(f,x,4.227,.129,.091,3.58,.068,cream);
        for(let l=-1;l<=1;l++)face(f,x,4.251+l*.849,.164,1.491,.076,zinc);
      }
      for(const x of [3.238,5.641,7.88]){
        m.box(x*s,4.741,4.452,.271,9.512,.461,steel,M.metal);
        m.box(x*s,.636,4.452,.425,1.277,.536,0xbca888,ashlar);
      }
      m.box(3.091*s,3.224,4.631,.202,6.443,.27,amber,M.paint);
      for(let i=0;i<7;i++)face(m,3.091*s,.953*i+.284,4.772,.21,.312,ink);
      for(let i=0;i<2;i++){
        const x=(4.462+2.344*i)*s;
        ledge(m,x,3.754,4.473,1.826,3.657,.086,navy,51);
        ledge(m,x,3.664,4.572,.105,3.561,.159,cream,M.metal);
        for(let j=-1;j<=1;j++)face(m,x,3.731+.846*j,4.613,1.873,.081,cream);
        ledge(m,x,1.871,4.486,2.042,.174,.322,cream);
      }
      m.box(s*5.597,6.527,4.579,4.73,.326,.823,iron,M.metal);
      fan(m.at(s*5.648,7.809,4.672),world,1.026,s*2.9);
      const z=4.81*s;
      m.box(0,9.422,z,16.528,.471,.417,iron,M.metal);
      m.box(0,9.598,z,16.611,.126,.532,orange,M.paint);
    }
    m.box(0,7.974,.011,6.434,3.036,8.873,steel,M.metal);
    for(let j=0;j<10;j++)ledge(m,0,5.364+j*.157,4.532,6.191,.094,.132,zinc,M.metal);
    for(let i=0;i<3;i++){
      const x=-8.143+i*5.418;
      const a=x+.894,b=x+5.416,y=11.839;
      m.quad([a,y,-4.744],[a,y,4.744],[b,9.567,4.744],[b,9.567,-4.744],steel,M.metal);
      m.quad([x,9.602,4.744],[a,y,4.744],[a,y,-4.744],[x,9.602,-4.744],sea,51);
      for(let j=-4;j<=4;j++){
        const z=1.173*j;
        line(m,[x,9.587,z],[a,y,z],.081,zinc);
        line(m,[a,y,z],[b,9.563,z],.063,iron);
      }
      for(const s of both){
        const z=4.754*s;
        m.tri([x,9.531,z],[b,9.531,z],[a,y,z],wall,brick);
        line(m,[x,9.512,z],[a,y+.036,z],.154,cream);
        line(m,[a,y+.036,z],[b,9.527,z],.154,cream);
      }
    }
    m.box(0,8.161,4.625,6.504,1.751,.326,iron,M.metal);
    relief(m.at(.053,7.579,4.797),"14",1.14,amber,M.light);
    m.box(0,.886,-2.369,5.987,1.823,2.771,iron,M.metal);
    for(let j=-2;j<=2;j++){
      const f=m.at(j*1.019,0,1.019);
      const h=q(1.146,2.027);
      f.box(0,h/2,0,.944,h,1.831,teak,M.wood);
      for(const s of both)line(f,[.42*s,.053,.958],[-.42*s,h-.066,.958],.067,shell,M.wood,4);
    }
    for(let j=0;j<2;j++){
      const y=13.12+j*2.839;
      const b=m.at(-6.326+2.157*j,0,-2.221);
      b.turn([[9.219,.688,iron],[y-.87,.632,zinc],[y-.78,.737,orange],
        [y-.383,.663,orange],[y,.672,iron],[y+.149,.83,zinc]],10,M.metal);
      b.turn([[y+.151,.599,ink],[y+.167,.598,ink]],10,M.matte);
    }
  }

  function truss(m,w,h,n,c){
    for(const y of [0,h]){
      m.box(0,y,0,w+.114,.311,.339,c,M.paint);
      m.box(0,y+.151,0,w+.192,.091,.417,tint(c,1.13),M.paint);
    }
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5);
      m.box(x,h*.5,0,.244,h,.327,c,M.paint);
      if(j!==n)line(m,[x,j%2?h:0,0],[x+w/n,j%2?0:h,0],.176,c,M.paint,5);
      for(const y of [0,h]){
        m.box(x,y,.147,.419,.483,.14,tint(c,.85),M.metal);
        m.rod([x,y,.213],[x,y,.269],.083,.083,iron,M.metal,6,true);
      }
    }
  }

  function trolley(m,world){
    // Acceleration and braking happen with the load clear of the terminal.
    // Upper wire sleeves and lower falls overlap throughout the hoist cycle.
    const slide=u=>{const a=Math.min(1,Math.max(0,u));return a*a*(3-2*a)};
    const traverse=t=>3.482+9.667*slide(.5+.923*cos(t*.303-.67));
    const height=t=>5.067+4.593*slide(.074+1.388*Math.abs(sin(t*.303-.67)));
    const truck=world.move(m,t=>[traverse(t),18.082,0]);
    const load=world.move(m,t=>[traverse(t),height(t),0]);
    truck.box(0,.122,0,6.352,.428,3.664,iron,M.metal);
    truck.box(0,-.254,0,5.956,.449,3.431,orange,M.paint);
    for(const s of both){
      const f=truck.at(0,0,s*1.906,s>0?0:PI);
      for(const x of [-2.633,-1.73,1.73,2.633]){
        f.rod([x,.196,-.442],[x,.196,.059],.359,.359,ink,M.metal,9,true);
        f.rod([x,.196,.061],[x,.196,.111],.192,.192,zinc,M.metal,8,true);
      }
      for(const d of both){
        const x=2.496*s,z=1.032*d;
        line(truck,[x,-.192,z],[x,-5.517,z],.081,iron,M.metal,5);
        line(load,[x,2.978,z],[x,8.314,z],.054,iron,M.metal,5);
        load.box(2.943*s,2.799,z,.328,.483,.351,amber,M.paint);
        load.rod([x,3.013,z-.175],[x,3.013,z+.175],.262,.262,ink,M.metal,9,true);
        load.box(x,2.901,z,.829,.383,.274,orange,M.paint);
      }
      load.box(0,2.785,s*1.03,6.186,.304,.393,amber,M.metal);
      load.box(s*2.514,2.785,0,.331,.288,2.213,iron,M.metal);
      const side=load.at(0,1.326,s*1.297,s>0?0:PI);
      for(const x of [-.31,.31]){
        for(const v of both)line(side,[x,.752*v,0],[x+.624,0,0],.109,ivory,M.paint,5);
      }
    }
    boxcar(load,red,true);
    // Two return sheaves share a crossshaft on the moving carriage.
    for(const s of both){
      const drum=truck.at(s*2.489,.445,0);
      drum.rod([0,0,-1.333],[0,0,1.333],.441,.441,steel,M.metal,12,true);
      for(const d of both){
        const g=drum.at(0,0,d*.866,d<0?PI:0);
        g.rod([0,0,-.183],[0,0,.199],.616,.616,ink,M.metal,12,true);
        g.rod([0,0,.198],[0,0,.311],.482,.482,orange,M.paint,10,true);
        g.rod([0,0,.312],[0,0,.416],.174,.174,zinc,M.metal,8,true);
      }
    }
    const cab=truck.at(-1.297,-2.059,2.104);
    cab.box(0,1.017,0,2.179,2.336,1.811,orange,M.paint);
    cab.box(0,1.004,0,2.254,1.639,1.864,navy,M.glass);
    cab.box(0,2.174,0,2.616,.117,2.281,amber,M.paint);
    for(const s of both){
      for(const x of [-.992,.027,.992])cab.box(x,.969,.968*s,.088,1.629,.083,cream,M.metal);
      cab.box(s*.77,-.15,.591,.329,.186,.281,0xffd072,M.light);
    }
  }

  function shipCrane(m,world){
    for(const s of both){
      const f=m.at(0,0,s*2.161);
      truss(f.at(0,18.447,0),37.214,2.317,14,amber);
      guard(f.at(0,20.981,.113*s),36.94,cream,24);
      for(const d of both){
        const x=-6.17+d*5.269;
        const foot=[x,.761,3.631*s],shoulder=[-6.17+d*2.148,18.568,2.163*s];
        const at=t=>foot.map((v,i)=>v+(shoulder[i]-v)*t);
        m.rod(foot,shoulder,.748,.599,orange,M.paint,6);
        for(const k of [.114,.347,.675,.908])m.rod(at(k),at(k+.026),.772-.11*k,.76-.11*k,
          k===.114?ink:amber,M.metal,6);
        m.box(x,.789,3.631*s,2.119,1.027,3.391,amber,M.metal);
        for(let l=-1;l<=1;l++){
          const z=3.63*s+1.084*l;
          m.rod([x-.638,.473,z],[x+1.101,.473,z],.399,.399,rubber,M.matte,10,true);
          m.rod([x+1.11,.473,z],[x+1.159,.473,z],.219,.219,zinc,M.metal,8,true);
        }
        m.rod(at(.522),[-6.17-d*1.916,17.953,s*2.179],.213,.213,fire,M.paint,5);
        line(f,[-6.17+2.519*d,20.842,0],[-5.112,31.946,0],.416,amber,M.paint,6);
        for(const x of d>0?[10.652,18.239]:[-17.872,-12.631]){
          line(f,[-5.116,31.628,0],[x,20.912,0],.105,steel);
          f.box(x,20.987,0,1.184,.666,.573,orange,M.metal);
        }
      }
      f.box(-5.117,31.948,0,1.723,1.184,.681,orange,M.paint);
      for(let j=0;j<4;j++){
        const a=20.872+j*2.647,w=2.422-.533*j;
        const center=-6.17+j*.256;
        line(f,[center-w,a,0],[center+w,a,0],.161,fire,M.paint);
        line(f,[center-w,a,0],[center+w-.254,a+2.647,0],.136,amber,M.paint);
      }
      f.rod([-5.117,31.832,-.526],[-5.117,31.832,.52],.473,.473,ink,M.metal,10,true);
      f.rod([-5.117,31.832,.521],[-5.117,31.832,.612],.282,.282,zinc,M.metal,8,true);
      m.box(-6.161,6.421,s*3.149,9.023,.539,.997,orange,M.paint);
      guard(m.at(-6.161,6.703,s*3.648),8.837,amber,7);
    }
    for(const x of [-11.439,-.901]){
      m.box(x,.052,.517,.397,.134,13.082,iron,M.metal);
      for(let j=-6;j<=7;j++)m.box(x,.036,j*.935,1.141,.088,.236,teak,M.wood);
    }
    for(let i=0;i<15;i++){
      const x=37.214*(i/14-.5);
      m.box(x,20.729,0,.238,.278,4.419,amber,M.paint);
      if(i<14)line(m,[x,20.736,-2.161],[x+37.214/14,20.736,2.161],.117,orange,M.paint);
    }
    m.box(-5.117,32,0,1.141,.735,4.82,orange,M.metal);
    m.box(-5.117,32.436,0,2.111,.16,5.116,iron,M.metal);
    line(m,[-5.117,32.416,0],[-5.117,34.41,0],.073,cream);
    orb(m,-5.117,34.46,0,.243,.281,red,M.light,1,7);
    // Motor enclosure and catwalk. Handrails, access ladders and the
    // service cage stay fixed as the operator's cabin runs along the beam.
    const room=m.at(-13.516,21.027,0);
    room.box(0,1.641,0,8.142,3.577,3.868,orange,M.paint);
    room.box(0,3.479,0,8.613,.163,4.313,iron,M.metal);
    room.box(0,.027,0,8.712,.253,4.313,cream,M.metal);
    for(const s of both){
      const f=room.at(0,0,s*1.943,s<0?PI:0);
      for(let j=-3;j<=3;j++)ledge(f,j*1.046,2.096,.013,.842,1.456,.053,navy,51);
      for(let j=0;j<6;j++)ledge(f,-2.251,.536+j*.095,.018,2.329,.046,.078,iron,M.metal);
      ledge(f,2.493,.783,.013,1.837,1.017,.144,ink,M.metal);
      relief(f.at(2.523,.437,.166),"14",.677,ivory,M.light);
      guard(f.at(0,3.579,.052),8.193,amber);
    }
    // The slack feeder cable hangs from insulated clamps on the beam.
    for(let i=0;i<5;i++){
      const x=-17.382+i*1.646;
      const p=u=>[x+1.646*u,18.402-(1.254+.162*i)*sin(PI*u),2.357];
      m.box(x,18.379,2.366,.247,.327,.278,steel,M.metal);
      for(let j=0;j<8;j++)line(m,p(j/8),p((j+1)/8),.065,ink);
    }
    for(let j=0;j<2;j++){
      const x=-15.646+3.839*j;
      m.box(x,25.104,0,2.443,1.092,2.348,zinc,M.metal);
      for(let i=0;i<6;i++)m.box(x,24.78+.12*i,1.19,2.226,.07,.092,iron,M.metal);
    }
    for(const s of both){
      line(m,[-10.348,6.13,s*3.133],[-9.249,18.011,s*2.439],.119,iron);
      m.box(-9.498,18.116,s*2.557,3.528,.29,1.674,fire,M.metal);
    }
    m.ladder(-9.695,3.325,6.602,18.052,cream);
    m.ladder(-10.537,4.111,.019,6.557,amber);
    for(const s of both){
      line(m,[-10.537+.294*s,6.419,4.111],[-10.537+.294*s,6.419,3.181],.095,iron);
      for(const y of [8.14,12.41,16.75]){
        const u=(y-.761)/17.807;
        line(m,[-9.695+.291*s,y,3.325],[-11.439+u*3.121,y,3.631-u*1.468],.099,iron);
      }
    }
    for(let j=0;j<9;j++){
      const h=7.117+j*1.301;
      for(let i=0;i<5;i++){
        const p=t=>[-9.695+.529*cos(t*PI/5),h,3.326+.65*sin(t*PI/5)];
        line(m,p(i),p(i+1),.047,cream);
      }
    }
    line(m,[-9.695,7.041,3.945],[-9.695,18.083,3.945],.043,cream);
    trolley(m,world);
  }

  function liftTruck(m,c){
    m.box(0,.861,-.249,1.956,1.082,3.179,c,M.paint);
    m.box(0,1.382,-1.138,1.973,.561,1.463,c,M.paint);
    m.box(0,.521,-1.896,1.863,.43,.239,ink,M.matte);
    for(const s of both){
      for(const z of [-1.124,.895]){
        const x=s*1.138;
        m.rod([x*.768,.496,z],[x,.496,z],.48,.48,rubber,M.matte,10,true);
        m.rod([x,.496,z],[x*1.047,.496,z],.279,.279,steel,M.metal,8,true);
      }
      for(const z of [-.832,1.137])m.box(.861*s,2.051,z,.139,1.791,.146,ink,M.metal);
      m.box(.687*s,2.61,1.586,.174,4.81,.273,iron,M.metal);
      m.box(.532*s,1.411,1.791,.145,1.873,.23,zinc,M.metal);
      m.box(.532*s,.489,2.647,.182,.113,1.948,ink,M.metal);
      m.box(.679*s,1.344,-1.881,.284,.194,.058,red,M.light);
    }
    m.box(0,2.943,.119,2.061,.181,2.313,c,M.paint);
    m.box(0,4.916,1.591,1.493,.253,.313,steel,M.metal);
    m.box(0,2.122,1.643,1.573,.361,.302,iron,M.metal);
    m.box(0,1.709,-.374,.939,.891,.187,rubber,M.fabric);
    m.rod([0,2.962,0],[0,3.264,0],.139,.123,amber,M.light,7,true);
    crew(m.at(0,1.004,.225),cream);
  }

  // A low terminal tractor waits under the outboard stop of the trolley.
  // Its open skeletal chassis carries four twist locks and paired rear axles.
  function flatbed(m){
    m.box(0,.915,0,6.621,.354,1.883,iron,M.metal);
    m.box(3.259,.708,0,3.398,.324,1.964,ink,M.metal);
    for(const s of both){
      m.box(0,1.193,s*1.031,6.327,.289,.294,blue,M.paint);
      for(const x of [-2.341,-1.271,2.127,3.934]){
        const f=m.at(x,.522,s*1.212,s<0?PI:0);
        f.rod([0,0,-.479],[0,0,0],.517,.517,rubber,M.matte,12,true);
        f.rod([0,0,.01],[0,0,.06],.303,.288,zinc,M.metal,9,true);
        f.rod([0,0,.065],[0,0,.124],.143,.136,iron,M.metal,7,true);
      }
      for(const t of both){
        const x=2.954*t,z=1.066*s;
        m.box(x,1.298,z,.391,.297,.391,amber,M.metal);
        m.box(x,1.512,z,.171,.171,.214,ink,M.metal);
      }
      for(let j=-2;j<=2;j++)m.box(1.11*j,1.206,s*1.192,.463,.084,.028,cream,M.paint);
    }
    for(let j=-3;j<=3;j++)m.box(.974*j,1.091,0,.216,.139,2.114,blue,M.metal);
    const b=m.at(4.183,0,0,PI/2);
    b.box(0,1.582,0,2.284,1.368,1.846,red,M.paint);
    b.box(0,2.661,0,2.23,.991,1.762,navy,M.glass);
    b.box(0,3.217,0,2.399,.172,1.975,cream,M.paint);
    for(const s of both){
      for(const d of both)b.box(s*1.069,2.654,d*.827,.106,1.013,.126,red,M.paint);
      b.box(s*1.14,1.873,.01,.054,.137,1.807,ivory,M.paint);
      line(b,[s*1.046,3.046,.611],[s*1.337,2.819,.672],.033,iron);
      b.box(s*1.329,2.727,.676,.126,.343,.193,iron,M.metal);
      b.box(s*.819,1.117,.949,.417,.218,.088,0xffdb94,M.light);
    }
    b.box(0,1.392,.931,.937,.503,.072,ink,M.metal);
    for(let i=0;i<3;i++)b.box(0,1.227+.162*i,.983,.913,.057,.032,zinc,M.metal);
    b.box(0,.866,.856,2.311,.242,.268,iron,M.metal);
    b.rod([.467,3.284,0],[.467,3.593,0],.146,.117,orange,M.light,7,true);
  }

  function port(m,q,world){
    const deck=dock(m,q,world);
    warehouse(deck.at(-7.363,0,-6.27),q,world);
    shipCrane(deck.at(0,0,4.561),world);
    for(const [x,z,stack] of [[4.642,-8.026,[red,blue,cream]],
      [11.013,-8.026,[iron,fire]],[4.642,-4.413,[lagoon,red]],[11.013,-4.413,[blue]]])
      stack.forEach((c,j)=>boxcar(deck.at(x,j*2.623,z),c,j===stack.length-1));
    floodlights(deck.at(15.91,0,-5.341,-.413),13.179);
    floodlights(deck.at(-16.596,0,.51,.387),10.723);
    const fork=world.move(deck.at(6.184,0,9.61,PI/2),t=>[0,0,2.463*sin(.439*t)]);
    liftTruck(fork,orange);
    flatbed(deck.at(13.149,0,4.561));
    for(const s of both){
      const z=4.561+s*1.778;
      deck.quad([9.16,.037,z],[17.74,.037,z],[17.74,.037,z-.159],[9.16,.037,z-.159],cream,M.paint);
    }
    crew(deck.at(-13.643,0,8.274,.83));
    crew(deck.at(-8.279,6.707,7.564,-.799),gold);
    for(let j=0;j<3;j++){
      const f=deck.at(1.087+j*2.074,0,-.141);
      f.turn([[-.028,.476,ink],[.22,.462,iron],[1.368,.451,red],
        [1.476,.494,cream],[1.601,.44,iron]],9,M.metal);
    }
    for(let j=0;j<7;j++){
      const x=-8.242+j*3.2;
      deck.quad([x,.023,11.156],[x+2.257,.023,11.156],[x+2.257,.023,10.994],
        [x,.023,10.994],amber,M.paint);
    }
  }

  function gasTank(m,r,h,c){
    m.turn([[-.162,r*1.126,iron],[.481,r*1.126,zinc],[.658,r,iron],
      [h-.433,r,cream],[h,r*1.036,c],[h+.281,r*.973,zinc],
      [h+.943,r*.315,cream],[h+1.123,.573,steel]],16,M.metal);
    for(let i=1;i<=5;i++){
      const y=h*i/6;
      m.turn([[y,r+.052,c],[y+(i===4?.671:.14),r+.052,c]],16,M.paint,true,false);
    }
    for(let j=0;j<12;j++){
      const f=m.at(0,0,0,j*PI/6),d=r*.908;
      line(f,[0,h+.191,d],[0,h+1.454,d],.046,c);
      line(f,[0,h+1.411,d],[d*.5,h+1.411,d*cos(PI/6)],.067,c);
    }
    m.ladder(0,r+.226,0,h+.385,amber);
    m.turn([[h+1.057,.433,zinc],[h+1.561,.419,iron],[h+1.732,.58,c]],8,M.metal);
  }

  function harbourmaster(m,world){
    m.box(0,4.016,0,4.462,8.231,4.426,oxide,brick);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      for(const s of both){
        f.box(2.146*s,4.114,2.214,.272,8.329,.273,cream,M.paint);
        for(let l=0;l<2;l++){
          ledge(f,.943*s,3.396+l*2.514,2.241,1.121,1.636,.174,cream);
          face(f,.943*s,3.396+l*2.514,2.427,.914,1.392,navy,51);
        }
      }
      guard(f.at(0,8.253,3.323),6.626,amber,5);
    }
    m.box(0,8.132,0,6.937,.291,6.886,steel,M.metal);
    m.turn([[8.241,2.963,orange],[9.071,2.91,amber],[9.24,2.923,navy],
      [10.676,3.154,sea],[10.777,3.447,cream],[11.051,3.491,fire]],10,M.metal,false);
    for(let i=0;i<10;i++){
      const f=m.at(0,0,0,i*TAU/10);
      line(f,[2.911,9.054,0],[3.165,10.799,0],.103,iron);
    }
    line(m,[0,10.906,0],[0,13.191,0],.136,steel);
    const radar=world.move(m.at(0,13.19,0),t=>[0,0,0,t*1.26]);
    radar.box(0,.141,0,4.211,.47,.763,ivory,M.paint);
    for(const s of both)radar.box(1.823*s,.141,.02,.349,.482,.838,fire,M.paint);
    m.ladder(-1.705,2.738,.012,8.217,zinc);
    m.box(-1.701,7.976,3.211,.871,.791,.565,steel,M.metal);
    ledge(m,.019,1.203,2.262,1.344,2.364,.216,iron,M.metal);
    crew(m.at(.73,8.278,2.854));
  }

  function tug(m,world){
    const f=world.move(m,t=>[.141*sin(.571*t),0,.227*cos(.79*t),.024*sin(.317*t)],
      {length:12.51,beam:4.22,draft:1.027});
    const frames=[[-6.608,1.481,1.251],[-5.62,2.211,1.282],[-2.644,2.471,1.331],
      [1.961,2.356,1.688],[4.337,1.948,1.887],[6.243,1.091,2.186],[6.834,.047,2.33]];
    const rows=frames.map(([z,w,y])=>[[0,-1.538,z,oxide],[-w*.918,-.713,z,oxide],
      [-w,.328,z,red],[-w,.42,z,iron],[-w,y-.217,z,ink],[-w,y,z,gold],
      [-w*.924,y+.044,z,steel],[w*.924,y+.044,z,steel],[w,y,z,gold],
      [w,y-.217,z,ink],[w,.42,z,iron],[w,.328,z,red],[w*.918,-.713,z,oxide]]);
    f.skin(rows,M.paint,false);
    f.cap(rows[0],[0,.186,-6.608,ink],M.paint,true);
    f.cap(rows.at(-1),[0,.217,6.834,iron],M.paint);
    for(const s of both){
      const p=i=>[s*frames[i][1],frames[i][2]-.16,frames[i][0]];
      for(let j=1;j<frames.length;j++)line(f,p(j-1),p(j),.177,rubber,M.matte,6);
      for(let j=3;j<7;j++){
        const post=(i,h)=>[s*frames[i][1]*.924,frames[i][2]+h,frames[i][0]];
        line(f,post(j,0),post(j,.812),.046,cream);
        if(j>3)line(f,post(j,.811),post(j-1,.811),.061,cream);
      }
      const side=f.at(2.546*s,0,0,s*PI/2);
      for(let j=-1;j<=1;j++){
        const x=1.818*j;
        ring(side,x,.849,.09,.421,.141,rubber,M.matte,0,TAU,8);
        line(side,[x,.99,.063],[x,1.496,-.351],.043,zinc);
      }
      const exhaust=f.at(1.306*s,0,-1.897);
      exhaust.turn([[1.271,.402,ink],[4.331,.371,fire],[4.59,.383,ivory],
        [5.519,.366,ink],[5.716,.441,iron]],8,M.metal);
      exhaust.turn([[5.717,.323,rubber],[5.721,.321,rubber]],8,M.matte);
      line(f,[s*1.748,1.481,-3.641],[s*1.748,2.489,-3.641],.121,amber);
      const cabin=f.at(1.729*s,0,.373,s*PI/2);
      for(const x of [-1.76,-.793,.135]){
        cabin.rod([x*s,2.66,.018],[x*s,2.66,.113],.309,.309,cream,M.paint,8,true);
        cabin.rod([x*s,2.66,.115],[x*s,2.66,.136],.216,.216,navy,M.glass,8,true);
      }
      ledge(cabin,1.328*s,2.381,.018,.732,1.671,.088,cream);
      face(cabin,1.328*s,2.793,.112,.51,.547,navy,M.glass);
    }
    f.box(0,2.379,.373,3.441,1.94,4.594,fire,M.paint);
    f.box(0,3.413,.391,4.003,.217,4.913,ivory,M.paint);
    f.box(0,4.364,.972,3.477,1.821,2.889,cream,M.paint);
    f.box(0,4.543,.972,3.532,1.117,2.94,navy,M.glass);
    f.box(0,5.366,.969,4.051,.193,3.536,ivory,M.metal);
    for(let j=0;j<4;j++){
      const g=f.at(0,0,.972,j*PI/2);
      const z=j%2?1.779:1.48;
      for(let i=-1;i<=1;i++)g.box(1.037*i,4.511,z,.071,1.182,.081,ivory,M.metal);
    }
    f.rod([0,5.322,.657],[0,8.492,.657],.136,.066,zinc,M.metal,6);
    f.box(0,7.113,.657,2.839,.111,.142,cream,M.metal);
    for(const s of both){
      line(f,[s*1.266,7.153,.657],[s*.616,5.344,.171],.034,steel);
      f.rod([1.267*s,7.16,.657],[1.267*s,7.374,.657],.103,.091,s>0?lagoon:red,M.light,6,true);
    }
    orb(f,0,8.513,.657,.179,.157,red,M.light,1,6);
    crew(f.at(.116,1.418,-3.316,-.431));
    f.box(0,1.503,-5.151,2.167,.521,1.18,iron,M.metal);
    f.rod([-.917,1.819,-5.157],[.917,1.819,-5.157],.512,.512,teak,M.wood,10,true);
    for(const s of both)f.rod([s*.827,1.819,-5.157],[s*.963,1.819,-5.157],.613,.613,iron,M.metal,10,true);
  }

  function conveyor(m,q){
    const top=x=>7.573+x*.517;
    for(const s of both){
      const z=1.272*s;
      for(const h of [0,1.441])line(m,[-8.932,top(-8.932)+h,z],[8.276,top(8.276)+h,z],.149,orange);
      for(let i=-5;i<5;i++){
        const x=1.635*i;
        line(m,[x,top(x),z],[x,top(x)+1.441,z],.087,amber);
        line(m,[x,top(x)+(i%2?0:1.441),z],[x+1.635,top(x+1.635)+(i%2?1.441:0),z],.101,amber);
      }
      for(const x of [-4.713,1.926,7.226]){
        const a=[x,top(x),z];
        m.rod([x-.729,-.23,z],a,.254,.196,steel,M.metal);
        line(m,[x+1.262,.027,z],a,.121,zinc);
        line(m,[x-.563,.73,z],[x,top(x),-z],.146,iron);
      }
    }
    const p=(x,z)=>[x,top(x)+.714,z];
    m.quad(p(-8.93,1.186),p(8.26,1.186),p(8.26,-1.186),p(-8.93,-1.186),rubber,M.matte);
    for(let i=0;i<17;i++){
      const x=-8.5+i;
      m.rod(p(x,-1.37),p(x,1.37),.186,.186,zinc,M.metal,7,true);
      const b=m.at(x,top(x)+.736,q(-.43,.43),q(-.62,.62));
      b.turn([[-.25,.693,iron],[.261,.616,0x44332c],[q(.39,.692),.223,0x766153,.126]],5,M.rock,false);
    }
    const f=m.at(6.638,0,0);
    f.turn([[4.721,.817,iron],[5.064,.913,steel],[8.714,2.331,oxide],
      [10.19,2.557,fire],[10.48,2.731,iron]],8,M.metal,false);
    f.box(.324,3.406,.024,1.661,2.738,1.691,iron,M.metal);
    for(let i=0;i<16;i++){
      const b=m.at(6.469+q(-1.895,1.226),0,q(-2.427,2.573),q(0,PI));
      const size=q(.69,1.316);
      b.turn([[-.287,size,iron],[size*.64,size*.96,0x433833],
        [size*1.862,size*.31,0x614f46,.192]],6,M.rock,false);
    }
  }

  function portShore(m,q,i,world){
    const f=cove(m,q,world,i,true);
    if(i===0){
      gasTank(f.at(-4.146,0,-.851,.233),3.493,10.322,fire);
      gasTank(f.at(3.932,0,.613,-.214),2.659,7.691,blue);
      for(const s of both){
        line(f,[-4.143,.544,4.291+s*.294],[4.091,.544,4.291+s*.294],.191,s>0?fire:amber);
        for(const x of [-4.143,4.091])line(f,[x,.542,4.291+s*.294],[x,.542,1.33],.191,orange);
      }
      for(let j=-2;j<=2;j++)f.box(j*1.784,.231,4.284,.282,.471,1.431,zinc,M.metal);
      floodlights(f.at(8.364,0,-1.511),11.41);
      crew(f.at(1.84,.01,5.317,.441));
    }else if(i===1){
      harbourmaster(f.at(1.386,0,-.169,.341),world);
      const flagstaff=f.at(-4.364,.011,1.217);
      flag(flagstaff,8.231,2.877,[amber,ink,amber]);
      for(let j=0;j<7;j++){
        const x=1.449*j-4.457;
        const b=f.at(x,0,5.48-.067*x*x);
        b.turn([[-.421,.589,oxide],[.328,.529,steel],[.911,.413,iron],
          [1.064,.572,amber]],8,M.metal);
        if(j>0)line(b,[0,.72,0],[-1.449,.72,.067*(x*x-(x-1.449)**2)],.073,teak,M.fabric);
      }
    }else if(i===2){
      const quay=f.at(0,-1.67,0);
      tug(quay.at(.656,0,10.677,PI*.49),world);
      f.box(-.118,.019,5.342,12.137,.462,2.209,teak,M.wood);
      for(let j=-3;j<=3;j++){
        f.rod([1.907*j,-3.363,6.169],[1.907*j,.706,6.169],.181,.153,iron,M.metal,7,true);
        f.rod([1.907*j,.523,6.169],[1.907*j,.79,6.169],.184,.19,amber,M.paint,7,true);
      }
      boxcar(f.at(-4.16,0,.037,.081),red,true);
      floodlights(f.at(5.549,0,.619,-.211),10.041);
      crew(f.at(-1.188,.268,5.127,-.533));
    }else if(i===3){
      conveyor(f.at(.871,0,-.438,-.218),q);
      f.box(-6.026,1.441,3.397,4.916,2.982,2.522,oxide,brick);
      f.box(-6.026,2.947,3.397,5.313,.236,2.876,zinc,M.metal);
      for(let j=-1;j<=1;j++){
        const x=-6.026+1.342*j;
        ledge(f,x,1.879,4.681,1.184,1.269,.083,navy,51);
        ledge(f,x,1.289,4.712,1.312,.122,.177,cream);
        face(f,x,2.128,4.783,1.214,.079,cream);
      }
      const hatch=f.at(-8.494,0,3.456,-PI/2);
      ledge(hatch,0,1.166,0,1.132,2.324,.11,iron,M.metal);
      face(hatch,0,1.713,.122,.812,.633,navy,51);
      for(let j=0;j<4;j++)ledge(hatch,0,.19+j*.15,.111,.913,.081,.099,zinc,M.metal);
      crew(f.at(-1.432,0,3.636,.292));
    }else{
      for(const [x,z,stack] of [[-4.116,-2.496,[iron,red,amber,blue]],
        [2.236,-2.496,[cream,blue,red]],[-4.116,.117,[blue,fire]]])
        stack.forEach((c,j)=>boxcar(f.at(x,j*2.623,z),c,j===stack.length-1));
      liftTruck(f.at(3.936,0,2.243,-1.262),amber);
      floodlights(f.at(7.84,0,-1.91,-.41),11.339);
      crew(f.at(-2.144,.021,3.642,.376));
    }
  }

  atlas.add("industrial",{
    main:port,shore:portShore,emblem:transmission,barrier:hook,
    view:{distance:71,x:-.63,angle:-.14}
  });
})();
