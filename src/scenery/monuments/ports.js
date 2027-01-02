(() => {
  "use strict";

  const { register, episode, M, TAU, sin, cos, PI, span, mix, abs, lerp } = SeaRace.monumentKit;
  const ivory = 0xffefcb, teak = 0x97633b, snow = 0xf1fbfe;

  // T05 • City infrastructure
  const cement = 0xb9c7ca, graphite = 0x32465a, brass = 0xe7ab3c;

  function bridges(m) {
    // Three spans at different angles and levels. The loose cable tips mark
    // the missing section of the old deck beyond the working suspension span.
    const red = 0xba402d, rust = 0x84472c;
    const steel=m.at(0,0,-13,-.11);
    for(const s of [-1,1]){
      const x=32*s;
      steel.box(x,.6,0,10,7,23,cement,M.rock);
      for(const z of [-7,7]){
        steel.box(x,33,z,4.7,64,3.8,red,M.paint);
        steel.post(x,z,65,67,.47,0xff7844,M.light);
        steel.line([x,63,z],[s*59,24,z],.41,graphite);
        const cable=t=>[32*s*t,30+33*t*t,z];
        steel.tube(span(m.n(20,12,7),cable),.51,0x353c44,M.metal);
        const hangers=m.n(13,9,5);
        for(let i=0;i<hangers;i++){
          const [a,y]=cable(i/hangers);
          steel.line([a,24,z],[a,y,z],.13,graphite);
        }
      }
      for(const y of [17,35,48,62])steel.box(x,y,0,4.6,2.4,14,red,M.paint);
      if(m.mid)for(const y of [35,48])for(const side of [-1,1])
        steel.line([x,y,6*side],[x,y+13,-6*side],.43,red);
    }
    steel.box(0,22.7,0,118,2.8,14,0x75463b,M.paint);
    for(const z of [-6.5,6.5])steel.box(0,24.7,z,118,1.3,.55,red,M.paint);
    if(m.near)for(let i=-54;i<=54;i+=5)steel.box(i,24.15,0,2.8,.06,.37,ivory,M.paint);

    const lifting=m.at(0,0,9,.24);
    for(const s of [-1,1]){
      lifting.box(s*37,9.1,0,34,2.3,9,cement,M.rock);
      for(const x of [22,49])lifting.box(s*x,2.26,0,4.3,13.2,9,graphite,M.metal);
      lifting.pivot(s*20,9,0,episode(1,u=>[0,0,s*.748*(1-u)]),leaf=>{
        leaf.girder([[0,0,0],[-s*14.52,13.43,0]],8.7,1.8,0x9caea9);
        for(const z of [-4,4])leaf.line([0,1,z],[-s*14.52,14.43,z],.23,0xeeae53);
      });
    }
    const old=m.at(-6,0,28,.04);
    for(const s of [-1,1]){
      const x=s*28;
      old.box(x,11.4,0,3.7,28,5,rust,M.metal);
      old.girder([[s*44,10,0],[x,10,0],[s*15,4,0]],6,2.2,0x656868);
      old.tube([[x,24,0],[s*18,16,0],[s*12,6,0],[s*11.3,-1,0]],.37,rust,M.metal);
    }
  }

  function clock(p,r,moving=false) {
    p.rod([0,0,-.8],[0,0,.2],r,r,0x263e50,M.paint,p.n(28,16,10),true);
    p.rod([0,0,.1],[0,0,.37],r*.85,r*.85,0xf6d9a1,M.light,p.n(28,16,10),true);
    p.line([0,0,.5],[r*.24,r*.56,.5],r*.065,graphite);
    if(!moving)p.line([0,0,.49],[-r*.49,r*.05,.49],r*.086,graphite);
    if(p.near)for(let i=0;i<12;i++){
      const a=i*PI/6;
      p.line([.67*r*cos(a),.67*r*sin(a),.48],[.8*r*cos(a),.8*r*sin(a),.48],r*.038,graphite);
    }
  }

  function express(m) {
    m.box(0,10.3,0,82,2.63,27.3,graphite,M.metal);
    for(const x of [-36,-12,12,36]){
      m.box(x,3.6,0,5.6,13,22,0x69403b,M.rock);
      m.box(x,8.2,0,8.4,2.7,24,cement,M.rock);
    }
    for(const x of [-24,0,24])m.at(x,4,0).arch(18.5,3.7,20.3,1.87,0x8e4a36);
    // Three vaulted iron roofs with individual panes.
    for(const [x,r] of [[-25,10],[0,15],[25,10]]) {
      const shed=m.at(x,0,0);
      const n=m.n(22,14,8);
      const curve=(z,t)=>[r*cos(t*PI),18+r*sin(t*PI),z];
      for(let j=0;j<n;j++){
        shed.quad(curve(-11,j/n),curve(11,j/n),curve(11,(j+1)/n),curve(-11,(j+1)/n),
          j%2 ? 0x336470:0x568b91,M.glass);
        if(m.mid)shed.line(curve(-11,j/n),curve(11,j/n),.2,0x234556);
      }
      for(const z of [-11.2,11.2]){
        shed.tube(span(n,t=>curve(z,t)),.79,graphite,M.metal,5,[0,0,1]);
        for(let k=0;k<=7;k++)shed.line([0,18,z],curve(z,k/7),.28,brass);
        for(const s of [-1,1])shed.post(r*s,z,11,18,.69,graphite,M.metal);
        shed.box(0,18,z,2*r,.76,.53,ivory,M.light);
      }
    }
    for(const s of [-1,1]){
      const tower=m.at(s*34,0,0);
      tower.box(0,20,0,10.7,23,24,0x9a4933,M.rock);
      tower.at(0,31.5,0,PI/2).roof(25.1,5.3,11.8,0x296760,M.metal);
      for(const a of [0,PI]){
        const face=tower.at(0,0,0,a);
        face.panes(0,13,12.05,9,15,3,3,0xffde9b,M.light);
        if(m.mid)face.box(0,29,12.07,11.4,.51,.7,cement,M.paint);
      }
    }
    for(const a of [0,PI]){
      const p=m.at(0,26,0,a);
      clock(p.at(0,0,11.92),5.2);
    }
    m.post(0,0,32,42,.39,brass,M.metal,.16);
    m.box(2.4,39.8,0,5,2,.14,0xd86043,M.flag);
    m.pivot(0,12,0,episode(1,(u,p,t)=>[0,0,0,22*sin(.22*t+1.29*u)]),train=>{
      for(const s of [-1,1]){
        const car=train.at(s*8,0,0);
        car.box(0,2.25,0,15.1,4,5.3,0xd7e9ed,M.paint);
        car.box(0,.64,0,15.18,.74,5.39,0xad352e,M.paint);
        for(const a of [0,PI])car.at(0,0,0,a).panes(0,1.5,2.7,14,2.39,8,1,0xffd877,M.light);
      }
    });
  }

  function kobe(m) {
    const red=0xc63828;
    m.post(0,0,-4,4,22,cement,M.rock,21,16);
    m.post(0,0,4,81,4.6,0x663333,M.metal,4,10);
    const n=m.n(24,18,12);
    for(let i=0;i<n;i++) {
      const a=i*TAU/n;
      for(const s of [-1,1]){
        const b=a+2.37*s;
        m.line([17*cos(a),4,17*sin(a)],[12*cos(b),77,12*sin(b)],.57,red,M.paint,.39);
      }
    }
    for(const t of [.09,.28,.5,.75,.93]) {
      const r=Math.hypot(17*(1-t)+12*cos(2.37)*t,12*sin(2.37)*t);
      m.ring(0,4+73*t,0,r,r,.51,red,M.paint,true,n);
    }
    m.post(0,0,72,76,11,0xf4ddbe,M.paint,14.4,n);
    m.pivot(0,77,0,episode(2,(u,p,t)=>[t*.17+.56*u]),room=>{
      room.post(0,0,-1,5,14.4,0x2d4d67,M.glass,14.4,n);
      room.post(0,0,3.8,5.1,14.8,ivory,M.paint,14.7,n);
      for(let i=0;i<n;i++){
        const a=i*TAU/n;
        room.post(14.4*cos(a),14.4*sin(a),-.8,4,.21,i%4?ivory:0xff9a35,M.light);
      }
    });
    m.post(0,0,82,89,9.2,red,M.paint,6.6,n);
    m.post(0,0,89,99,.63,ivory,M.paint,.35);
    const road=t=>[33*cos(TAU*t),12+14*t,28*sin(TAU*t)];
    const arc=span(m.n(48,30,18),road);
    m.girder(arc,9,2.3,cement,M.rock);
    const ramp=m.at(33,0,0);
    ramp.box(0,14.4,0,10.4,31,9.3,graphite,M.metal);
    for(const yaw of [0,PI]){
      const face=ramp.at(0,0,0,yaw);
      face.panes(0,6,4.7,9,23,3,7,0x8ab2c2,M.glass);
      for(const y of [12,26])face.box(0,y+1.3,4.75,9.74,4.75,.22,0x203040,M.matte);
    }
    // The corkscrew service road runs through the tower at both ends.
    if(m.mid)m.pivot(33,13.15,0,episode(1,(u,p)=>{
      const [x,y,z]=road(p);
      const turn=Math.atan2(-33*sin(p*TAU),28*cos(p*TAU));
      return [turn,-.075,0,x-33,y-12,z];
    }),bus=>{
      bus.box(0,1.22,0,3.8,2.1,8.2,0xd95634,M.paint);
      bus.box(0,2.39,0,3.84,1.21,8.3,0x294562,M.glass);
      bus.box(0,3.11,0,3.86,.24,8.35,ivory,M.paint);
      for(const x of [-1.77,1.77])for(const z of [-2.7,2.7])
        bus.rod([x-.31,.58,z],[x+.31,.58,z],.61,.61,graphite,M.metal,6,true);
    });
    for(let j=0;j<=10;j++){
      const [x,y,z]=road(j/10);
      m.post(x,z,-4,y-1,1.4,0x738a91,M.rock);
    }
    if(m.mid)for(const s of [-1,1]){
      const line=arc.map(([x,y,z])=>[x*(1+.124*s),y+1.4,z*(1+.15*s)]);
      m.tube(line,.46,ivory,M.paint,4);
    }
  }

  function yokohama(m) {
    const hull=0x456473, shade=0x4c879e;
    m.box(0,1,0,81,7,32,hull,M.metal);
    m.box(0,5,0,84,1.9,33,cement,M.rock);
    for(const x of [-28,28]){
      m.box(x,11,0,22,12,23,shade,M.glass);
      m.box(x,16,0,23,1.47,24,ivory,M.paint);
      for(const z of [-11.7,11.7])m.panes(x,7,z,21,8.1,8,2,0x2e5364,M.glass);
    }
    const n=14;
    const ribs=Array.from({length:n+1},(_,i)=>{
      const t=i/n,a=(t-.5)*2.1,h=27+14*sin(t*PI);
      return [[4*sin(a),6,-15],[27*sin(a),h*.76,-4],[46*sin(a),h-(i%2?0:4),14]];
    });
    for(let i=0;i<=n;i++){
      const shape=ribs[i];
      m.girder(shape,1.42,1.46,0xe6e8df,M.metal);
      if(i)m.sheet(shape,ribs[i-1],i%2?0x2f7093:0x73c7cf,M.glass);
      if(m.mid) {
        const [x,y,z]=shape[2];
        m.line([x*.71,8,z-8],[x,y,z],.39,0xd4e7ef);
      }
    }
    const face=m.at(0,21,15.2);
    face.rod([0,0,-4],[0,0,-1.3],10,10,0x215272,M.glass,face.n(32,20,12),true);
    face.ring(0,0,0,9.9,9.9,1.43,brass,M.metal);
    if(m.near) for(let j=0;j<20;j++){
      const a=TAU*j/20;
      face.line([8.11*cos(a),8.11*sin(a),-1.6],[8.11*cos(a),8.11*sin(a),-1.1],.21,ivory,M.light);
    }
    m.post(0,14,39.4,42,.35,brass,M.paint);
    // Folding boarding stairs retract into the lower deck.
    m.pivot(0,5.84,16.3,episode(1,u=>[0,.31-.91*u]),walkway=>{
      walkway.box(0,0,8,7.3,.52,16,graphite,M.metal);
      for(const s of [-1,1]) {
        walkway.box(s*3.35,.96,8,.27,.25,16,brass,M.paint);
        for(let i=0;i<6;i++)walkway.post(s*3.35,.43+3*i,0,1,.14,ivory,M.metal);
      }
    });
  }

  function stockholm(m) {
    const brick=0xa35036, copper=0x36726d;
    m.box(0,.28,0,63,5.2,37,0x9c8b7b,M.rock);
    // A tall brick campanile and the open waterfront court.
    const tower=m.at(-21,0,5);
    tower.box(0,24,0,14,47,14,brick,M.rock);
    tower.box(0,47,0,15.4,1.75,15.4,ivory,M.matte);
    for(let i=0;i<4;i++){
      const face=tower.at(0,0,0,i*PI*.5);
      face.panes(0,16,7.06,5.4,19,3,3,0x3c3934);
      face.panes(0,39,7.09,12,5,3,1,0x322c29);
      const dial=face.at(0,29.8,7.36);
      clock(dial,5.21,true);
      dial.pivot(0,0,.53,episode(1,u=>[0,0,-u*PI*.72]),hand=>{
        hand.line([0,0,.28],[0,3.87,.28],.26,brick);
        hand.rod([0,0,0],[0,0,.52],.53,.53,brass,M.metal,7,true);
      });
      face.box(6.31,52.3,6.31,1.91,9.21,1.91,copper,M.metal);
      face.post(6.31,6.31,56,60,1.41,copper,M.metal,.15,6);
      if(m.mid)face.box(0,37,7.08,14.5,.58,.42,0xba8d68,M.rock);
    }
    tower.at(0,55,0).roof(14.8,6.8,14.8,copper,M.metal,.06);
    tower.post(0,0,60,69.3,.34,brass,M.metal);
    for(const [x,y] of [[-1.9,67],[1.9,67],[0,69.3]]) {
      tower.box(x,y,0,2.56,.69,.76,brass,M.metal);
      for(const u of [-1,0,1])tower.post(x+u,0,y,y+1.7,.3,brass,M.metal,.21,5);
    }
    for(const x of [-21,21]){
      m.box(x,10,-3,14,17,25,brick,M.rock);
      if(m.mid)m.panes(x,4,9.55,13,13,4,3,0x453533);
      m.at(x,18.5,-3,PI/2).roof(27,6.2,15,copper,M.metal,.79);
    }
    m.box(3,10,-12,39,17.4,8,brick,M.rock);
    m.at(3,18.5,-12).roof(41,5.82,10,copper,M.metal);
    for(let i=0;i<=6;i++){
      const x=-13+6.6*i;
      m.box(x,7.9,12,1.63,10.6,4.31,brick,M.rock);
      if(i<6)m.at(x+3.3,9.6,12).arch(5.04,2.36,4.31,1.42,brick);
    }
    m.box(6.8,13.8,12,42.4,1.18,5.6,copper,M.metal);
    if(m.mid)for(const yaw of [0,PI]) {
      const face=m.at(3,0,-12,yaw);
      face.panes(0,5,4.12,35,10.9,10,2,0x244348,M.glass);
    }
    const skerry=m.at(35,0,7);
    skerry.post(0,0,-4,2,7.7,0x8f8475,M.rock,5.6,7);
    skerry.at(0,2,0).pine(14);
    skerry.at(-3,2,1).pine(8);
  }

  register({ bridges, express, kobe, yokohama, stockholm });


  // T06 • Former streets at a common flood mark
  function backwater(m) {
    const plaza=m.at(0,0,-12);
    // The ground floor opens onto the flooded square. The launch can
    // actually emerge from this window without clipping the facade.
    for(const s of [-1,1]){
      plaza.box(s*13.2,4.2,0,18.6,17.4,11,0xd19364,M.rock);
      plaza.box(s*13.2,1.3,0,18.67,2.1,11.1,0x765844,M.rock);
      plaza.box(s*3.86,2.9,5.51,.34,6.1,.42,ivory,M.rock);
    }
    plaza.box(0,9.25,0,7.8,7.3,11,0xd19364,M.rock);
    plaza.box(0,1.21,-5.43,7.9,11.3,.19,0x372b2d,M.wood);
    plaza.pivot(0,0,-.8,episode(1,u=>[-.27*u,.036*sin(PI*u),0,1.2*u,.17*sin(PI*u),25*u]),launch=>{
      const boat=launch.at(0,0,0,PI*.5);
      boat.hull([[-.7,-3.3,2.9,1.3,0x294246],[.52,-4.3,3.8,1.9,0xc58234],
        [1.32,-4.61,4,1.96,ivory]],teak);
      boat.box(.71,2.11,0,3.8,1.74,2.9,0x285360,M.glass);
      boat.box(.71,3.04,0,4.91,.37,3.4,0xc35037,M.paint);
      boat.post(1.11,0,3.11,4.51,.11,ivory,M.paint);
      boat.box(1.11,4.48,0,.47,.44,.47,0xffaf32,M.light);
    });
    plaza.at(0,12.6,0).roof(48,4.4,13,0x804632,M.paint,.84);
    for(const angle of [0,PI]) {
      const wall=plaza.at(0,0,0,angle);
      wall.panes(0,6.1,5.63,43,5.9,11,1,0x294246);
      for(let j=0;j<6;j++)wall.box((j-2.5)*8,6,5.71,.32,13,.44,teak,M.wood);
      for(const s of [-1,1]){
        wall.panes(s*13.2,-2.3,5.63,18.1,6.87,5,1,0x294246);
        wall.box(s*13.2,2.74,5.74,18.51,.38,.28,0x9f7c58,M.wood);
      }
    }
    plaza.box(-11,15,0,6.1,9,7,0xf2bc73,M.paint);
    plaza.at(-11,19.5,0).roof(7.7,2.35,8.4,0x794538,M.paint,.33);
    plaza.post(-11,0,21.4,22,.35,brass,M.metal);
    const palettes=[0x398882,0xaa432e,0xc58234];
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const p=m.at(s*(17-i*1.6),0,-1+9*i,-s*.16);
      p.box(0,.29,0,12,2.6,8.81,0x816249,M.wood);
      for(const x of [-4.6,4.6])for(const z of [-3.6,3.6])p.post(x,z,1.1,8,.28,teak,M.wood,.23,5);
      p.at(0,7.41,0).roof(12.15,3.52,9.3,palettes[i],M.fabric,.7);
      if(p.mid){
        p.box(0,2,2.8,9,1.6,1.8,0x794a33,M.wood);
        for(let j=-3;j<=3;j++)p.oval(j*1.2,2.95,2.8,.73,.32,.5,0x81a8a6,M.ice,5);
      }
    }
    // A broad sagging net strung between the tallest poles of the square.
    for(const x of [-10.2,10.2])m.line([x,-4,4],[x,16,6],.39,teak,M.wood,.25);
    for(let i=0;i<=m.n(8,4,1);i++) {
      const y=15-5*i/m.n(8,4,1);
      const line=span(m.n(16,12,6),t=>[20.4*t-10.2,y-2.1*sin(t*PI),5.87+.28*sin(PI*t)]);
      m.tube(line,.09,0x7d8054,M.fabric,3);
    }
    if(m.mid)for(let i=-6;i<=6;i++){
      const y=15-2.1*cos(PI*i/13);
      m.line([i*1.53,y,6.1],[i*1.53,y-5,6.1],.078,0x635538,M.fabric);
      if(m.near)m.oval(i*1.53,y,6.1,.33,.41,.32,i%2?ivory:0xcf5738,M.paint,5);
    }
  }

  function carnival(m) {
    const rust = 0x984334, enamel=0xe7d2a9;
    for(const z of [-4.6,4.6])for(const s of [-1,1]) {
      m.girder([[s*13,-4,z*1.7],[0,17,z]],2,1.8,rust);
      m.box(s*11,.3,z*1.6,6.7,3.8,5.2,0x878278,M.rock);
    }
    m.line([0,17,-6.8],[0,17,6.8],1.3,graphite);
    m.pivot(0,17,0,episode(2,(u,p,t)=>[0,0,.053*t+.32*u]),wheel=>{
      for(const z of [-2.4,2.4]){
        wheel.ring(0,0,z,29.3,29.3,.73,enamel,M.paint);
        wheel.ring(0,0,z,25.9,25.9,.45,rust,M.metal);
        for(let j=0;j<16;j++){
          const a=j*TAU/16, b=(j+.5)*TAU/16;
          wheel.line([0,0,z],[29.3*cos(a),29.3*sin(a),z],.185,0xba7053);
          if(wheel.mid) {
            wheel.line([25.9*cos(b),25.9*sin(b),z],[29.3*cos(a),29.3*sin(a),z],.19,rust);
            wheel.line([25.9*cos(b),25.9*sin(b),z],[29.3*cos(a+.393),29.3*sin(a+.393),z],.19,rust);
          }
        }
      }
      wheel.rod([0,0,-3.3],[0,0,3.3],4.6,4.6,0xd07939,M.paint,12,true);
      // Spherical observation cabins. The glass is rotationally symmetric
      // with the hub, keeping the pods upright throughout the slow rotation.
      for(let j=0;j<16;j++){
        const a=j*TAU/16;
        const pod=wheel.at(29.3*cos(a),29.3*sin(a),0);
        const hue=[0xb83f34,0xffbf55,0x3c7883,0xdf9460][j%4];
        pod.rod([0,0,-2.9],[0,0,2.9],2.7,2.7,hue,M.paint,pod.n(12,9,7),true);
        if(pod.mid)for(const d of [-1,1])pod.rod([0,0,d*2.7],[0,0,d*3.1],1.88,1.88,
          0x193e4a,M.glass,pod.n(10,7,5),true);
        if(pod.near)pod.ring(0,0,3.05,2.03,2.03,.15,ivory,M.light,false,10);
      }
    });
    for(const s of [-1,1]) {
      const gate=m.at(s*23,0,16);
      gate.box(0,1,0,8.2,9.3,7.9,0xc69959,M.wood);
      gate.panes(0,2,4,6,3,2,1,0x404a52);
      gate.post(0,0,5.53,12,6.5,s<0?rust:brass,M.fabric,.41,9);
    }
  }

  function ash(m) {
    const dark=0x5f5854, faded=0x8a483b;
    m.box(0,3,4,67,13.4,27,0x7d6a5a,M.rock);
    m.box(0,.35,4,67.1,4,27.23,0x574e46,M.rock);
    m.panes(0,2.71,17.6,64,5.2,16,1,0x183744,M.glass);
    m.pivot(0,0,0,episode(1,u=>[0,0,0,0,0,-.28*u]),lights=>{
      lights.panes(0,2.71,17.73,64,5.2,16,1,0xffd775,M.light);
    });
    for(const x of [-19,19]){
      const stack=m.at(x,0,-7);
      const h=x<0?45:36;
      if(x>0 && m.mid) {
        // Start below the lip of the cooling tower. A stopped plume fits
        // inside the bore and the rising steam never loses contact.
        stack.pivot(0,h-2,0,episode(2,u=>[0,0,0,2.5*u,0,0,.01+.99*u]),plume=>{
          for(let j=0;j<5;j++)plume.oval(j*.43,1+4*j,0,3+j*1.24,4,3+j,0xcacdd0,M.falls,7);
        });
      }
      stack.turn([[-4,17,0x584c45],[11,14,0x685f54],[21,11,0x9b8e79],
        [h*.74,9.3,0x91857a],[h,10.5,0xbab5a5],[h+.51,9.4,dark],[h-8,8.2,0x28272d]],
        m.n(28,18,11),M.rock,true);
      if(m.mid)for(let j=0;j<16;j++){
        const a=j*TAU/16;
        stack.line([14.7*cos(a),10,14.7*sin(a)],[12.7*cos(a+.14),16,12.7*sin(a+.14)],.39,dark,M.rock);
      }
    }
    for(const [x,h] of [[-30,39],[-5,65],[7,53],[28,31]]) {
      const shaft=m.at(x,0,10);
      for(let i=0;i<7;i++){
        const y=9+i*(h-9)/7;
        shaft.post(0,0,y,y+(h-9)/7,3.39-i*.19,i%2?0xa99e8e:faded,M.rock,3.2-i*.19,10);
      }
      shaft.post(0,0,h-.6,h,2.3,graphite,M.metal,2.3,10);
      if(m.near)shaft.ladder(0,3.19,9,h-2,0x604e42);
    }
    const turbine=m.at(0,8,18);
    turbine.ring(0,0,0,8.1,8.1,1.73,dark,M.metal);
    turbine.pivot(0,0,.4,t=>[0,0,.34*t],rotor=>{
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        rotor.girder([[0,0,0],[6.81*cos(a),6.81*sin(a),.33]],1.3,1.8,faded,M.metal,[0,0,1]);
      }
    });
    if(m.mid)for(const s of [-1,1])m.tube([[30*s,0,20],[30*s,13,20],[25*s,18,20],
      [17*s,18,20],[11*s,13,20],[11*s,10,20]],1.33,0x655647,M.metal,7);
  }

  function suez(m) {
    const steel=0x54666d, brick=0xab6551;
    // The dry leaves of the old lock lean out towards the cutoff motorway.
    for (const s of [-1,1]){
      const gate=m.at(30*s,0,-4,s*.37);
      gate.box(0,16,0,8.3,40,12,0xb5a386,M.rock);
      gate.box(0,36.3,0,10,5.2,11,brick,M.paint);
      gate.panes(0,35,5.61,8,3,4,1);
      gate.post(0,0,38.8,42,.35,ivory,M.metal);
      // Recessed lock behind the road. Hinges stay inside the concrete towers.
      gate.at(0,0,0,-s*1.19).pivot(0,0,0,episode(1,u=>[s*.82*u]),leaf=>{
        leaf.box(-s*15.3,14,0,29.1,32,3.7,steel,M.metal);
        for(let j=0;j<=4;j++)leaf.box(-s*15.3,2+7*j,0,29.1,.79,4.7,0x383d40,M.metal);
        if(m.mid)for(let i=0;i<4;i++) {
          const a=2+7*i;
          for(const z of [-2.09,2.09])leaf.girder([[-s*29,a,z],[-s*4,a+7,z]],.73,.8,0x97aaa6);
        }
      });
      const path=[[s*39,20,16],[s*28,20,16],[s*19,14,16],[s*14,5,16],[s*10,-3,16]];
      m.girder(path,10.3,2.4,cement,M.rock);
      m.girder(path.map(([x,y,z])=>[x,y+1.31,z]),9.6,.6,0x3f454b,M.matte);
      m.post(s*32,16,-4,19,2.4,0xb2a693,M.rock);
      for(const dz of [-5,5]){
        m.tube(path.map(([x,y,z])=>[x,y+2.9,z+dz]),.25,0xe5bc69,M.paint,5);
        for(const [x,y,z] of path)m.post(x,z+dz,y,y+3,.22,graphite,M.metal);
      }
      if(m.mid) m.girder(path.map(([x,y,z])=>[x,y+1.69,z]),.28,.19,ivory,M.paint);
      if(m.near)gate.ladder(0,6.18,2,33.6,0xd19341);
    }
  }

  register({ backwater, carnival, ash, suez });


  // T07 • Overgrown river
  const bark=0x68442d, leaf=0x487426;
  function orchid(m) {
    // The seams of an orchid-shaped conservatory are copper ribs. Its glass
    // petals turn outwards from a yellow throat into the overhead blossoms.
    m.post(0,0,-4,2,23,0xa98854,M.rock,22,12);
    m.oval(0,2,0,20,11,16,0x296951,M.glass,m.n(24,16,10));
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      m.tube(span(m.n(10,6,4),t=>[20*cos(a)*sin(t*PI/2),2+11*cos(t*PI/2),16*sin(a)*sin(t*PI/2)]),
        .34,0xcc9552,M.metal,4);
    }
    const flower=m.at(0,21.28,0);
    for(const [angle,r,w,color] of [[0,17.4,8.4,0xe68ec2],[1.24,26,9.3,0xe04c93],
      [-1.24,26,9.3,0xe04c93],[2.28,19,6,0xc5336a],[-2.28,19,6,0xc5336a]]) {
      flower.pivot(0,0,0,episode(1,u=>[Math.sign(angle)*.68*(1-u),angle===0?.79*(1-u):0]),blade=>{
        const petal=(t,v)=>{
          const x=sin(angle)*t*r+cos(angle)*w*v*sin(t*PI);
          const y=cos(angle)*t*r-sin(angle)*w*v*sin(t*PI);
          return [x,y,7.3*t-4*sin(PI*t)+3.6*v*v*sin(t*PI)];
        };
        const count=m.n(13,9,5), spans=m.n(8,6,4);
        const rib=v=>span(count,t=>petal(.007+.986*t,v));
        for(let j=0;j<spans;j++) {
          const a=j*2/spans-1,b=(j+1)*2/spans-1;
          blade.sheet(rib(a),rib(b),mix(color,0xffdbcd,abs(a)*.41),M.glass);
          if(m.mid)blade.tube(rib(a),.135,0xeeae7c,M.metal,4);
        }
        for(const s of [-1,1])blade.tube(rib(s),.52,0xffb0b0,M.paint,5);
      });
    }
    flower.tube([[0,0,-1],[0,2,5],[0,.3,10],[0,-4,13],[0,-3.3,16]],
      2.44,0xffbe38,M.paint);
    for(const s of [-1,1])flower.oval(s*2.7,-2.61,14,2.4,2.2,2.7,0xb52f5f,M.paint);
    if(m.mid)for(let i=0;i<7;i++){
      const a=TAU*i/7;
      m.at(cos(a)*19,1.8,sin(a)*16,a).palm(9+3*sin(a));
    }
  }

  function roots(m) {
    const sites=[[-26,-7,14],[1,-10,25],[28,-3,19],[-9,15,12],[19,19,9]];
    for(const [j,[x,z,h]] of sites.entries()){
      const p=m.at(x,0,z);
      p.turn([[-4,5.1,bark],[4,2.7,0x50371f,1,1],[h,2.4,bark,-1],
        [h+10,1.9,0x724e30,-2]],7,M.wood,false);
      const sectors=m.n(6,6,4);
      for(let i=0;i<sectors;i++) {
        const a=i*TAU/sectors;
        const u=p.at(0,0,0,a);
        u.tube([[0,10,0],[4,5,0,.81],[8,-3,1,.43]],1.47,bark,M.wood,m.mid?5:3);
        if(m.mid)u.tube([[0,h*.5,0],[5,h,1],[8,h+9,0,.35]],.87,bark,M.wood,5);
        const high=h+8.9+1.31*sin(i*3.1);
        u.oval(m.mid?9:7,high,0,m.mid?4.7:6.7,3.8,m.mid?5.1:6.6,
          i%2?0x65933b:leaf,M.leaf,m.n(8,6,4));
        if(m.near)u.tube([[10,high,0],[11,h,0],[12,h-2,1,.37]],.16,0x446a2f,M.leaf,4);
      }
      p.post(0,0,h-.84,h,9,teak,M.wood,9,m.mid?10:6);
      p.post(0,0,h,h+5.9,5.9,0xb4813f,M.wood,5.9,8);
      p.post(0,0,h+5.9,h+11,8.1,j%2?0xc47734:0x9d4829,M.wood,1.8,9);
      if(m.mid)for(const yaw of [0,PI]){
        const face=p.at(0,0,0,yaw);
        face.box(0,h+2.01,5.48,1.77,4.19,.89,0x302725,M.wood);
        face.panes(-3,h+2.1,5.36,2.9,2.3,2,1,0xf5c867,M.light);
      }
      p.oval(-2,h+12,0,6.1,6,5.1,0x699933,M.leaf,m.n(10,7,5));
    }
    if(m.mid){
      // The wrist follows the actual sagging vine, including on seek.
      const vine=t=>[28*t-9,17-4*t-3.1*sin(t*PI),19+4*t];
      m.tube(span(19,vine),.23,0x7d9835,M.leaf,4);
      for(let i=0;i<2;i++){
        m.pivot(0,0,0,episode(2,(_,phase)=>{
          const p=Math.min(1,Math.max(0,1.21*phase-.21*i));
          const t=i ? 1-sin(p*PI)**2 : sin(p*PI)**2;
          const [x,y,z]=vine(t);
          return [0,0,.61*sin(p*6*PI),x,y,z];
        }),monkey=>{
          const fur=i?0x7a4823:0x4c3021;
          monkey.oval(0,-2.1,0,.64,.97,.51,fur,M.matte,6);
          monkey.oval(.12,-1.15,.24,.63,.54,.56,0xcc9253,M.matte,6);
          monkey.line([0,-1.6,0],[0,0,0],.22,fur);
          for(const s of [-1,1]){
            monkey.line([0,-1.6,0],[s*1.22,-1.41,.2],.21,fur);
            monkey.line([0,-2.41,0],[s*.55,-3.1,.34],.24,fur);
            monkey.oval(.12+s*.23,-1.11,.7,.13,.14,.12,graphite,M.matte,4);
          }
          monkey.tube([[0,-2.61,0],[1,-3.1,-.28],[2,-2.7,-.43],[2.21,-1.91,-.33,.26]],.16,fur,M.matte,4);
        });
      }
    }
    for(const [a,b] of [[0,1],[1,2],[0,3],[2,4],[3,4]]){
      const [x,z,h]=sites[a],[x1,z1,h1]=sites[b];
      const bridge=t=>[lerp(x,x1,t),lerp(h,h1,t)-2.4*sin(t*PI),lerp(z,z1,t)];
      const line=span(m.n(18,9,6),bridge);
      m.girder(line,2.6,.47,0x996c49,M.wood);
      if(m.mid)for(const s of [-1,1])m.tube(line.map(([x,y,z])=>[x,y+1.29,z+s*1.17]),.14,0xc59961,M.wood,4);
    }
  }

  function samoa(m) {
    // An open oval fale, carried on living braided stumps, with a split
    // woven roof and a raised central roof-ridge.
    const red=0x9d4125;
    m.post(0,0,-3,3,28,0x83684b,M.rock,27,15);
    m.post(0,0,3,4,26,teak,M.wood,26,16);
    for(let j=0;j<10;j++){
      const a=TAU*j/10;
      const frame=m.at(24*cos(a),0,24*sin(a),-a);
      if(!m.mid)frame.post(0,0,4,23,2.91,bark,M.wood,2.51,6);
      else for(const s of [-1,1]) {
        const stem=span(m.near?20:12,t=>{
          const h=4+t*19;
          return [s*1.76*sin(t*TAU),h,s*1.76*cos(t*TAU),1.2-.51*t];
        });
        frame.tube(stem,1.61,s>0?bark:0x8c5637,M.wood,6);
      }
      frame.line([0,18,0],[-8,24,0],1.22,0x8a5234,M.wood);
      if(m.mid) {
        frame.post(0,0,6,7.4,3.42,red,M.paint,3.42,9);
        frame.post(0,0,17.8,18.3,3,ivory,M.fabric,3,9);
      }
      for(const s of [-1,1]) {
        const branch=frame.at(0,0,0,s*.48);
        branch.tube([[0,14,0],[6,9,0],[10,1,0],[14,-3,0,.53]],1.79,bark,M.wood,m.mid?5:3);
      }
    }
    m.turn([[21,33,0x673c29,0,0,.83],[24,29,teak,0,0,.85],[31,22,0xbb7d38,0,0,.76],
      [36,13,0xe7ac4e,0,0,.56],[38,6,0xe9b352,0,0,.37]],m.n(28,18,12),M.wood,false);
    m.tube([[-10,42,0,.65],[-7,39,0],[0,38.2,0],[7,39,0],[10,42,0,.65]],1.2,red,M.wood);
    m.post(0,0,37.5,43,1.46,ivory,M.paint,.4,6);
    if(m.mid)for(const y of [0,PI]){
      const face=m.at(0,11,0,y);
      face.rod([0,0,12],[0,0,17],5.42,5.42,red,M.wood,14,true);
      face.rod([0,0,17],[0,0,17.34],4.7,4.7,0xe5ae5d,M.fabric,14,true);
      face.line([0,10,19],[0,7,19],.13,bark,M.wood);
      face.pivot(0,7,19,episode(1,(u,p)=>[0,.13*u*cos(PI*12*p)-.23*(1-u)]),arm=>{
        arm.line([0,0,0],[0,-7,0],.29,teak,M.wood);
        arm.oval(0,-7,0,.76,1.01,.71,red,M.fabric,7);
      });
      face.pivot(0,10,27,episode(2,u=>[0,0,0,0,0,0,.049+.951*u]),falls=>{
        for(let i=-5;i<=5;i++){
          const x=i*1.62;
          falls.tube([[x,.23,0],[x,-6,1],[x,-22.3,1.2,.56]],.79,i%2?0xa9dfe1:0x318eaf,M.falls,4);
        }
      });
      for(const x of [-4,4])face.line([x,-7,15],[x,-1,15],.53,bark,M.wood);
    }
  }

  function zanzibar(m) {
    const cloth=[0xb94038,0xed9c31,0x419995,0xeaaf61,0xaf3c61,0x668746];
    const center=m.at(0,0,-4);
    center.post(0,0,-3,2,11,teak,M.wood,10,12);
    for(let j=0;j<3;j++){
      const y=3+3.72*j,r=9-j*1.7;
      center.post(0,0,y-.61,y,r,0x553826,M.wood,r,14);
      const n=m.n(12,9,4);
      for(let i=0;i<n;i++){
        const a=i*TAU/n;
        const stand=center.at((r-1.6)*sin(a),y,(r-1.6)*cos(a),a);
        stand.post(0,0,0,1.78,1.09,0xb67e3e,M.wood,1.43,6);
        stand.post(0,0,1.78,2.72,1.22,cloth[(i+j)%6],M.matte,.21,5);
        if(m.near)stand.post(0,0,.94,1.27,1.36,0x704024,M.wood,1.36,6);
      }
    }
    center.post(0,0,1,18,1.11,teak,M.wood,.44);
    center.post(0,0,13,18.4,9.3,0xc94335,M.fabric,.58,9);
    center.post(0,0,17,19,.53,brass,M.metal,.39);
    for(let i=0;i<12;i++){
      const a=TAU*i/12;
      const p=m.at(19*sin(a),0,17*cos(a),a);
      const h=9+2.6*sin(i*1.62);
      p.tube(span(m.n(8,6,4),t=>[0,1.03+1.63*cos(PI*t)**4,t*19-9.5,.1+sin(t*PI),.45]),
        3.78, i%2?bark:0x684539,M.wood,m.mid?6:4);
      p.box(0,2.57,0,6.4,.51,12,teak,M.wood);
      for(const x of [-2.7,2.7])p.post(x,5,2,h,.16,teak,M.wood,.16,m.n(7,5,3));
      p.post(0,-5,2,h+2,.28,teak,M.wood,.28,m.n(7,5,3));
      const fabric=shade=>{
        const sail=span(5,t=>[8*t-4,-2-.85*sin(t*PI),10]);
        for(let j=0;j<5;j++)shade.tri(sail[j],sail[j+1],[0,0,0],j%2?cloth[i%6]:cloth[(i+1)%6],M.fabric);
      };
      if(i%2===0)p.pivot(0,h+2,-5,episode(1,u=>[0,.42*(1-u)]),fabric);
      else fabric(p.at(0,h+2,-5));
      if(m.mid)for(const x of [-1.3,1.3]){
        p.post(x,1,2.6,4.3,.96,teak,M.wood,1.31,7);
        p.oval(x,4.21,1,1.26,.91,1.26,x>0?0xd57723:0x71a44a,M.leaf,5);
      }
    }
  }

  register({ orchid, roots, samoa, zanzibar });


  // T08 • Northern docks and flight decks
  const navy = 0x254967, enamel = 0xc54327, buoy = 0xffc333;
  function antenna(m, height) {
    m.post(0,0,0,height,.53,graphite,M.metal,.21,5);
    m.post(0,0,height-.32,height,.33,0xea4731,M.light);
    m.pivot(0,height*.68,0,t=>[t*.89], p=>{
      p.box(0,0,0,7.8,1.58,.65,snow,M.paint);
      if(p.mid){
        p.box(0,0,0,8.05,.44,.68,navy,M.paint);
        for(const x of [-3.6,3.6])p.box(x,0,0,.46,1.61,.71,buoy,M.light);
      }
    });
  }

  function breaker(m) {
    // At low tide the cradle exposes the curved red forefoot and two
    // bronze screws. There is water and air under the projecting stern.
    const red = 0xc2392d, blue=0x1e6cab;
    for(const s of [-1,1]){
      const arm=m.at(0,0,s*16);
      arm.box(-4,1,0,71,7,5,0x697f88,M.metal);
      arm.box(-4,4.7,0,71.5,.57,5.4,buoy,M.paint);
      for(const x of [-33,-10,12,26]){
        arm.box(x,7,0,3.3,5,3.8,cement,M.paint);
        arm.line([x,7,0],[x,6,-s*10],1.3,0x60656a);
        if(m.mid)arm.post(x,0,9.5,10,.53,0xff6533,M.light);
      }
      for(const x of [-23,-6])arm.line([x,-1,0],[x,5,-s*10],2,graphite);
      if(arm.mid){
        for(const x of [-27,-15,-3,9,21])arm.line([x,3.1,s*2],[x,3.1,s*3],.97,graphite,M.metal);
        arm.pivot(0,3.1,s*2.7,episode(1,u=>[0,s*(1-u)*PI*.57]),outlet=>{
          for(const x of [-27,-15,-3,9,21]){
            const jet=span(7,t=>[x,-4.5*t*t,s*9*t,.84+t*.4]);
            outlet.tube(jet,.68,0x8bcbd9,M.falls,6);
          }
        });
      }
    }
    const ship=m.at(1,0,0,-.05);
    ship.hull([[4,-25,24,5.2,red],[6,-32,34,8.4,red],[9,-37,38,10.6,red],
      [9.4,-37.4,38,10.64,ivory],[10,-38,38,10.78,blue],[16,-42,38,11.38,blue],
      [19,-45,38,11.39,blue]],graphite);
    for(const z of [-5,5]){
      ship.line([24,6,z],[33,4.6,z],.69,graphite);
      for(let i=0;i<4;i++){
        const a=PI*i/2+.24;
        ship.line([33,4.6,z],[33.5,4.6+3.1*cos(a),z+3.1*sin(a)],.36,brass,M.metal,.88);
      }
    }
    for(let i=0;i<3;i++){
      const x=-2-3*i,y=20.52+3.1*i,w=32-6*i;
      ship.box(x,y,0,w,3.16,16,ivory,M.paint);
      ship.box(x,y+1.54,0,w+.8,.27,17.1,blue,M.paint);
      if(m.mid)for(const d of [0,PI]){
        ship.at(x,y,0,d).panes(0,-1.05,8.03,w-1,2.1,10-i,1);
      }
    }
    ship.box(-11,29.3,0,17,2.46,19,navy,M.glass);
    ship.box(-11,30.73,0,19,.52,20,snow,M.paint);
    ship.post(8,0,23,32,4,red,M.paint,3.4,8);
    ship.post(8,0,31,33,3.42,graphite,M.metal,3.5,8);
    antenna(ship.at(-8,31,0),8);
    ship.post(26,0,19,19.5,9,0x529484,M.paint,9,12);
    if(m.mid) {
      ship.ring(26,19.55,0,6.6,6.6,.24,snow,M.paint,true);
      for(const z of [-1.6,1.6])ship.box(26,19.54,z,5.7,.12,.65,snow,M.paint);
      ship.box(26,19.54,0,.65,.14,3.2,snow,M.paint);
      for(const z of [-1,1]) {
        ship.line([-25,19,9*z],[37,19,9*z],.28,ivory);
        if(m.near)for(let i=0;i<19;i++)ship.rod([-12+2.5*i,16,11*z],[-12+2.5*i,16,11.49*z],.47,.47,graphite,M.glass,7,true);
      }
    }
  }

  function submarine(p, c) {
    p.tube([[-25,-1,0,.16],[-24,-1,0,.64],[-20,-1,0,.97],[-13,-1,0,1.1],
      [8,-1,0],[18,-1,0,.68],[25,-1,0,.18]],4.5,c,M.paint,p.n(18,12,7));
    p.box(-2,4.56,0,6,6.1,3.1,c,M.paint);
    p.box(-2,5.9,0,2.9,.45,10,c,M.metal);
    p.box(-2,7.63,0,6.2,.23,3.21,graphite,M.paint);
    p.girder([[20,0,0],[21,4.1,0],[23,6.5,0,.6,.87]],1.5,5.2,c,M.metal,[1,0,0]);
    for(const x of [-3.2,-1])p.tube([[x,7,0],[x,10+x*.5,0],[x-1,10+x*.5,0]],.28,graphite,M.metal);
    if(p.mid)for(let i=0;i<5;i++){
      const x=-18+i*6;
      p.ring(x,1.4,4.11,.64,.64,.16,ivory);
      p.rod([x,1.4,3.8],[x,1.4,4.2],.54,.54,navy,M.glass,7,true);
    }
  }

  function watch(m) {
    const steel=0x768394;
    m.pivot(0,0,15,episode(1,(u,p,t)=>[0,.03*cos(t),.015*sin(t),0,.41*sin(.87*t)-5.8*(1-u)]),
      s=>submarine(s,0x233541));
    for(const x of [-27,-9,9,27]){
      const vault=m.at(x,0,-10);
      for(const s of [-8.1,8.1])vault.box(s,4,0,2,15,28,steel,M.paint);
      vault.at(0,11.5,0).arch(14.2,5.9,28,1.3,cement);
      vault.box(0,19,0,18.05,1,28.2,snow,M.snow);
      vault.box(0,5,-13.6,15,19,.7,graphite,M.metal);
      if(m.mid)for(const d of [-1,1]){
        vault.box(0,10,14.18*d,17,1.2,.38,enamel,M.paint);
        for(const z of [-1,1])vault.box(z*7.1,9,14.42*d,.48,7,.54,buoy,M.light);
        if(m.near)vault.ladder(8,14.28*d,0,19.6);
      }
    }
    const hut=m.at(-17,19,-9);
    hut.box(0,1.8,0,12,5,13,enamel,M.paint);
    hut.box(0,5.1,0,13,2.1,13.3,navy,M.glass);
    hut.box(0,6.31,0,14,.62,14.3,snow,M.snow);
    hut.oval(0,10.7,0,5.25,5.3,5.25,ivory,M.ice);
    antenna(m.at(17,19,-11),15.6);
    if(m.mid)for(const x of [-27,8]){
      m.post(x,-15,19,20.7,2.83,graphite,M.metal);
      m.post(x,-15,20.6,21.5,2.92,snow,M.snow);
    }
  }

  function lofoten(m) {
    // An apron hidden in the granite headland and a line of red rorbuer.
    const grey=0x52636c;
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const x=s*(16+5*i),z=-6+6*cos(i*.9);
        const h=[28,37,33,18][i]-(s<0?5:0);
        const crown=h+(s>0?2:1);
        m.turn([[-4,10,0x354448,x,z,1.7],[10,9,grey,x+s*3,z,1.84],
          [h-7,8.1,0x758084,x,z-3,1.41],[h,6.8,snow,x,z-5,1.13],
          [crown,2.5,snow,x-s*2,z-3,1.1]],m.n(9,7,6),M.rock,false);
      }
      m.box(12*s,7,0,4,20,20,grey,M.rock);
      m.pivot(8.7*s,7,9,episode(1,u=>[0,0,0,s*(-1+4.1*u)]),door=>{
        door.box(0,0,0,4.2,14.92,.59,0x506969,M.metal);
        if(door.mid)for(let j=-5;j<=5;j++)door.box(0,j*1.3,.3,4.2,.17,.12,0x33474b,M.metal);
      });
    }
    m.at(0,14,0).arch(20,5,20,5.3,grey);
    m.turn([[21,17,grey,1,-1,.89],[24,18,0x616d75,1,-2,.78],[28,10,0x748189,6,-4,.79],
      [29,6,snow,5,-5]],m.n(10,8,6),M.rock,false);
    for(const [x,z] of [[-26,20],[-14,23],[21,24],[32,19]]){
      const p=m.at(x,0,z,x>0?-.3:.18);
      for(const a of [-3,3])for(const b of [-4,4])p.post(a,b,-2,3,.43,teak,M.wood,.4,4);
      p.box(0,5.6,0,9,5.46,12,enamel,M.wood);
      p.at(0,8.33,0,PI/2).roof(13,4.15,10,snow,M.snow,1);
      p.box(0,2.77,0,10,.64,13,bark,M.wood);
      if(p.mid)for(const yaw of [0,PI])p.at(0,0,0,yaw).panes(0,4.4,6.04,7.7,2.96,3,1,ivory,M.light);
    }
  }

  function foldedPlane(p) {
    p.tube([[-6,1.1,0,.1],[-3,1.3,0,1.15],[1,1.3,0],[5.3,1.6,0,.47]],.89,cement,M.paint);
    p.oval(-1.7,1.93,0,1.9,.69,.76,0x33637b,M.glass,6);
    for(const s of [-1,1]){
      p.girder([[-.72,1.25,0],[.6,1.17,3.7*s,.77],[1.5,4.3,4.19*s,.41]],3.8,.29,snow,M.paint);
      p.tri([1,1.45,.31*s],[4.3,4.44,1.43*s],[5.2,1.42,.51*s],navy,M.paint);
      if(p.near)p.line([.2,0,2*s],[.25,1.21,.97*s],.19,graphite);
    }
    p.post(-2.95,0,.02,1.2,.18,graphite,M.metal);
  }

  function hurghada(m) {
    const steel = 0x76838e;
    m.hull([[-5,-47,45,11,0x7d3531],[.5,-50,51,13,0x893735],[1,-51,52,13.3,graphite],
      [13,-59,55,16,steel],[18,-61,56,17.4,steel]],graphite);
    m.box(-1.5,18.32,0,114,1.1,37,graphite,M.metal);
    m.box(-5,18.92,1,104,.14,.33,snow,M.paint);
    for(const s of [-1,1]){
      m.box(-1.5,18.94,15*s,112,.14,.52,buoy,M.paint);
      if(m.mid)for(let i=0;i<10;i++)m.box(-52+11*i,18.96,5*s,6,.1,.42,snow,M.paint);
    }
    for(let i=0;i<4;i++)foldedPlane(m.at(-43+16.3*i,18.89,-9,-.35));
    const island=m.at(20,18.9,-9);
    island.box(0,5,0,21,10,9.8,steel,M.paint);
    island.box(1,12,0,15,5,8.2,cement,M.paint);
    island.box(-1,15,0,22,3.1,12.6,navy,M.glass);
    island.box(-1,16.9,0,23,.81,13.5,cement,M.paint);
    if(island.mid)for(const yaw of [0,PI]){
      const side=island.at(0,0,0,yaw);
      side.panes(0,4,4.94,18,4,8,2);
      for(let i=-4;i<=4;i++)side.box(i*2.35,15,6.38,.29,3.4,.21,snow,M.paint);
      if(side.near)side.ladder(9,5,0,10);
    }
    for(const x of [-7,6]){
      island.post(x,0,17,23,1.38,graphite,M.metal,1.08);
      island.oval(x,23,0,3.12,3,3.12,snow,M.paint);
    }
    island.post(0,0,17,26,2,steel,M.metal,1.18,7);
    antenna(island.at(0,25.9,0),12.2);
    m.pivot(21,18,24,episode(2,u=>[0,0,0,0,-8*u]),lift=>{
      lift.box(0,.15,0,19,1.3,11.8,steel,M.metal);
      for(const x of [-9,9])lift.box(x,.83,0,.63,.1,11,buoy,M.paint);
      if(lift.mid)lift.ring(0,.83,0,5,5,.16,snow,M.paint,true,12);
    });
    for(const x of [13,29])m.box(x,10.6,17.6,1.33,14.5,1.5,cement,M.metal);
    submarine(m.at(-19,0,36,.12),0xffcf25);
    if(m.mid){
      for(const z of [-15,15])for(let i=0;i<8;i++){
        const x=-30+10*i;
        m.line([x,11,z],[x+5,18,1.2*z],.47,cement);
        m.line([x+5,18,1.2*z],[x+10,11,z],.47,cement);
      }
    }
  }

  function arenas(m) {
    // One severed wing and open fuselage frames distinguish the wreck from
    // the service aircraft taxiing on the remote part of the causeway.
    const runway=m.at(0,0,0,.22);
    runway.girder([[0,1.42,-42],[0,.4,-3],[0,-1.93,44]],26,2.4,0x485261,M.rock);
    for(const s of [-1,1]){
      runway.girder([[s*11,2.63,-42],[s*11,1.64,-3],[s*11,-.68,44]],.62,.12,snow,M.paint);
      for(let j=0;j<10;j++)runway.post(12*s,-38+j*8,-2,3.3-j*.17,.32,graphite,M.metal);
      runway.pivot(0,0,0,episode(1,(u,p,t,w)=>[0,0,0,0,.39*w]),lamps=>{
        for(let j=0;j<10;j++)lamps.post(12*s,-38+j*8,3-j*.17,3.26-j*.17,.28,j<6?buoy:0x52d4f7,M.light);
      });
    }
    if(m.mid)for(let i=0;i<9;i++)runway.box(0,2.8-.31*i,-38+8*i,.89,.24,4.3,snow,M.paint);
    const jet=m.at(2,1.9,-11,-.07);
    jet.tube([[-33,0,0,.14],[-31,1,0,.69],[-23,1.3,0],[3,1.3,0]],4.7,snow,M.paint,m.n(18,13,8));
    jet.tube([[6,1.39,0],[17,3,-2,.96],[28,6,-4,.52],[32,7,-4,.31]],4.7,cement,M.paint);
    jet.turn([[5,8,enamel,22,-4,.132],[14.5,4.2,enamel,26,-4,.17],
      [15.1,4,ivory,26.4,-4,.17],[16.4,3.8,ivory,27.2,-4,.19],
      [16.9,3.6,enamel,27.6,-4,.18],[20,3.1,enamel,29,-4,.18]],8,M.paint,false);
    jet.oval(-29,2.2,0,3.9,1.84,3.7,navy,M.glass);
    for(const s of [-1,1]){
      jet.girder([[26,7,-4],[30,7.5,s*13-4,.44]],6,1.3,snow,M.paint);
      jet.girder([[-6,1.13,0],[4,2.4,s*17,.71],[12,s>0?6:-4,s*25,.38]],15,1.3,cement,M.paint);
      jet.rod([-9,1.2,11*s],[1,.5,11*s],2.65,2.08,enamel,M.paint,9,true);
      jet.rod([-9.1,1.2,11*s],[-9.6,1.22,11*s],2.45,2.45,graphite,M.metal,10,true);
      if(m.mid){
        for(let i=0;i<11;i++)jet.oval(-21+i*2,2.3,4.61*s,.43,.69,.18,navy,M.glass,5);
        for(let i=-2;i<3;i++)jet.line([2.5,2*i,3*s],[4+sin(i),2*i+.6,3.2*s],.23,graphite);
      }
    }
    const tower=m.at(-22,0,18,-.22);
    tower.post(0,0,-3,20,3.33,cement,M.paint,2.75,8);
    tower.post(0,0,19,21,4.4,enamel,M.paint,6.43,8);
    tower.post(0,0,21,24,5.81,navy,M.glass,6.58,8);
    tower.post(0,0,24,25,7.34,snow,M.paint,6.43,8);
    antenna(tower.at(0,25,0),6);
  }

  register({ breaker, watch, lofoten, hurghada, arenas });

})();
