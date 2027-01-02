(() => {
  "use strict";

  const { register, episode, M, TAU, sin, cos, PI, span, mix, along, abs } = SeaRace.monumentKit;
  const ivory = 0xffefcb, teak = 0x97633b, snow = 0xf1fbfe, ochre = 0xd79248;

  // T09 • Shipyards & mines
  const iron=0x304255, blue=0x2868a1, oxide=0x9b442f, yellow=0xf8ac26;
  function lattice(p, a, b, d, h, count, colour=yellow) {
    for(const z of [-d/2,d/2]){
      const foot=t=>{ const [x,y]=along(a,b,t);return [x,y,z]; };
      const head=t=>{ const [x,y]=along(a,b,t);return [x,y+h,z]; };
      p.line(foot(0),foot(1),.47,colour);
      p.line(head(0),head(1),.44,colour);
      for(let i=0;i<count;i++){
        const rail=i&1?foot:head,base=i&1?head:foot;
        p.line(rail(i/count),base((i+1)/count),.287,colour);
        if(p.mid){
          const [x,y]=rail(i/count);
          p.line([x,y,.01],[x,y,z],.23,iron);
        }
      }
    }
  }

  function copper(m){
    const green=0x458673;
    for(let i=0;i<5;i++){
      const radius=40-5*i, y=i*3;
      m.turn([[y-5,radius,0x793f30,0,-6,.66],[y,radius-.8,i===2?green:0xaa6040,0,-6,.66],
        [y+1,radius-1,i===3?green:0xc57949,0,-6,.66]],m.n(21,14,9),M.rock,false);
    }
    const p=m.at(-6,13,-4);
    for(const z of [-6,6]){
      p.box(0,2,z,24,4.7,4.2,iron,M.metal);
      if(m.mid)for(let i=-9;i<=9;i+=3)p.rod([i,2,z],[i,2,z*1.38],1.33,1.33,0x674832,M.metal,9,true);
    }
    p.post(0,0,3.8,7.3,9,yellow,M.paint,10,9);
    p.box(-5,9,0,22,6,12,0xdf8233,M.paint);
    p.box(-6,13,0,8,4,10,0x346378,M.glass);
    p.box(-6,15,0,9,.53,11,yellow,M.paint);
    p.post(-10,0,14.9,39,.63,iron,M.metal,.3,5);
    p.post(-10,0,38.44,39,.36,0xed3a13,M.light);
    lattice(p,[-30,20,0],[34,8,0],4.6,4.95,15);
    p.girder([[-30,21,0],[34,9,0]],4.4,.84,iron);
    p.box(-29,21,0,7.5,8,9,0x7d5036,M.metal);
    for(const z of [-3,3]){
      p.line([-17,23,z],[-8,34,z],.72,yellow);
      p.line([8,17,z],[-8,34,z],.76,yellow);
      p.line([-28,25,z],[-8,34,z],.21,iron);
      p.line([30,13,z],[-8,34,z],.26,iron);
    }
    p.pivot(33,9,0,episode(1,(u,p,t)=>[0,0,-.18*t-TAU*p]),wheel=>{
      for(const z of [-3,3]){
        wheel.ring(0,0,z,9.3,9.3,.9,iron);
        wheel.ring(0,0,z,6.8,6.8,.56,yellow);
      }
      wheel.rod([0,0,-3.6],[0,0,3.6],1.88,1.88,oxide,M.metal,8,true);
      for(let i=0;i<12;i++){
        const a=i*PI/6, b=a+.35;
        const x=cos(a), y=sin(a);
        for(const z of [-3,3])wheel.line([0,0,z],[x*9.4,y*9.4,z],.44,yellow);
        wheel.girder([[9.39*x,9.39*y,0],[11*x,11*y,0],[11.3*cos(b),11.3*sin(b),0]],7.3,1.28,0xca6e26,M.paint,[-y,x,0]);
      }
    });
  }

  function docklands(m) {
    // Separate forward and aft holds. No solid bottom, container face or
    // hidden cap crosses the flooded breach through the centre of the hull.
    m.hull([[-4,-36,-13,7,oxide],[0,-42,-13,12,oxide],[2,-43,-13,12.5,iron],
      [13,-50,-13,13.2,blue],[16,-50,-13,13.4,blue]],iron);
    m.box(30,6,0,34,20,26.8,blue,M.paint);
    m.box(30,-1,0,34,5.6,27,oxide,M.paint);
    m.box(0,15,0,29,2.1,26.8,blue,M.paint);
    for(const s of [-1,1]){
      const face=m.at(0,0,0,s===1?0:PI);
      for (const z of [2,8,13.3]) {
        face.tube([[-13,-1,z],[-11,10,z],[-8,14,z],[8,14,z],[11,10,z],[13,-1,z]],
          .37,0xc57850,M.metal,5);
      }
      for(const x of [-13,13]){
        for(let i=0;i<6;i++)face.tri([x,1+i*2,13.49],[x,4+i*2,13.49],
          [x*.84,2+i*2,14.72+sin(i)],i%2?oxide:0x813e24,M.metal);
      }
      face.box(s*4,16.15,13.34,85,.7,.54,ivory,M.paint);
      if(m.near)face.ladder(20,13.58,2,16.3);
    }
    const colours=[0xb83f2b,0x328389,0xdda634,0xcb6743,0x8db0b9,0x2d556b];
    for(let j=0;j<7;j++){
      const x=-29+9.7*j, n=[2,2,1,1,3,2,1][j];
      for(const z of [-8,0,8])for(let i=0;i<n;i++){
        if(z===8&&j>=2&&j<=4)continue; // open vehicle deck
        const y=18.45+4.74*i,c=colours[(j*2+i+(z+8)/4)%6];
        m.box(x,y,z,9.51,4.68,7.69,c,M.paint);
        if(m.mid&&z!==0)for(let k=-4;k<=4;k+=m.near?1:2){
          m.box(x+k,y,z*1.486,.26,4.63,.24,mix(c,iron,.34),M.metal);
        }
      }
    }
    m.box(-2.2,16.05,8,32,.16,9,iron,M.metal);
    if(m.mid)m.pivot(-10,16.19,9,episode(1,(_,p)=>[0,0,0,20*sin(PI*p)**2]),fork=>{
      for(const x of [-1.76,1.76]){
        fork.rod([x,.88,-1.89],[x,.88,1.89],.88,.88,0x342f2a,M.matte,8,true);
        fork.post(x,0,1.7,5.1,.16,iron,M.metal);
      }
      fork.box(0,1.96,0,5.2,1.5,3.54,yellow,M.paint);
      fork.box(-.71,3.97,0,3.71,2.52,3.21,blue,M.glass);
      fork.box(-.71,5.34,0,4,.34,3.61,yellow,M.paint);
      for(const z of [-1.2,1.2]){
        fork.box(2.61,3.4,z,.44,6,.34,iron,M.metal);
        fork.box(4.5,1.22,z,3.54,.34,.34,iron,M.metal);
      }
      fork.box(4.4,2.51,0,2.9,2.3,3.4,0xb67e43,M.wood);
    });
    m.box(39,22,0,10,12,18,ivory,M.paint);
    m.box(39,28,0,11,2.7,22,iron,M.glass);
    m.box(39,29.8,0,12,1,22.2,snow,M.paint);
    m.post(39,0,29,34,.43,iron,M.metal);
    if(m.mid)for(const yaw of [0,PI])m.at(39,0,0,yaw).panes(0,18,9.08,9,8,4,3);
  }

  function bergen(m) {
    const colours=[0xc3523b,0xf5c873,0x86724f,0xae4336,0xcb8d54];
    for(const [j,x] of [-32,-18,-4,10,24].entries()){
      const p=m.at(x,0,-14);
      const h=[16,21,17,14,18][j];
      for(const s of [-5,5])for(const z of [-7,6])p.post(s,z,-4,6,.83,teak,M.wood,.78,6);
      p.box(0,6,0,14,1.23,18,teak,M.wood);
      p.box(0,(6+h)/2,0,12,h-6,16,colours[j],M.wood);
      p.at(0,h,0,PI/2).roof(18,6.41,13.2,iron,M.metal,1);
      for(const yaw of [0,PI]){
        const face=p.at(0,0,0,yaw);
        face.box(0,9,8.17,4.86,5.11,.36,0x75452b,M.wood);
        if(m.mid) {
          face.panes(0,12,8.04,10,h-12,3,2,ivory,M.light);
          face.box(0,h-.3,9.7,.6,.7,6.3,iron,M.metal);
          face.post(0,12,8,h-.1,.13,teak,M.wood);
          face.box(0,8,12,2.4,2.1,2.1,teak,M.wood);
        }
      }
    }
    const p=m.at(4,0,13,.05);
    for(const x of [-7,7]){
      p.girder([[x,7,-20],[x,.3,21]],2.34,1.72,iron,M.metal);
      for(let i=0;i<5;i++)p.box(x,1.7-i*.59,-18+i*9,2,9-i,2,teak,M.wood);
      for(const z of [-8,1,9])p.line([x,3.8-.16*z,z],[x*1.41,.4,z],.75,teak,M.wood);
    }
    // The cradle slides on the same grade as both rails. A drum winds
    // the two taut lines. The stern always stays inside the slipway.
    p.pivot(0,0,0,episode(1,u=>[0,0,0,0,-4.95*u,9*u]),boat=>{
      boat.at(0,4.97,1,PI/2).hull([[-1,-14,11,2,oxide],[1,-16,13,4,oxide],
        [2,-17,14,5,ivory],[6,-19,15,6,0x2c7d80]],teak);
      boat.box(0,13,-4,7,4,7,ivory,M.paint);
      boat.box(0,14.8,-4,7.2,1.7,7.2,blue,M.glass);
      boat.box(0,15.77,-4,8.6,.59,8.1,ivory,M.paint);
    });
    for(const x of [-17,17]){
      for(const dx of [-3,3])p.line([x+dx,-3,3],[x+dx*.42,31,3],.93,yellow);
      p.line([x,-1,-10],[x,31,3],.81,yellow);
    }
    lattice(p.at(0,0,3),[-23,29,0],[23,29,0],4,5.4,10);
    p.box(0,35.6,3,8.3,2.8,5.1,0xd66a35,M.paint);
    p.pivot(0,35,3,episode(1,u=>{
      const drop=25+4.95*u,travel=3+9*u;
      return [0,-Math.atan2(travel,drop),0,0,0,0,Math.hypot(drop,travel)/25];
    }),ropes=>{
      for(const x of [-3,3])ropes.line([x,0,0],[x,-25,0],.15,iron);
    });
    p.pivot(0,31.2,5.6,episode(2,(u,progress)=>[0,0,-TAU*progress]),winch=>{
      winch.rod([0,0,-1.2],[0,0,1.3],2,2,oxide,M.metal,9,true);
      winch.line([-1.94,0,1.41],[1.94,0,1.41],.31,ivory,M.paint);
    });
  }

  function stavanger(m){
    const amber=0xffa322;
    for(const x of [-21,21])for(const z of [-17,17]){
      m.post(x,z,-6,9,4.4,iron,M.metal,4,8);
      m.line([x,7,z],[x*.86,27,z*.83],3.7,amber,M.metal,2.6);
      m.line([x,8,z],[-x*.8,24,z*.83],.88,oxide);
      m.line([x,8,z],[x*.86,23,-z*.83],.93,amber);
      if(m.near)for(const y of [2,5])m.post(x,z,y,y+.74,4.37,oxide,M.paint,4.37,8);
    }
    m.box(0,26,0,61,4.4,45,iron,M.metal);
    m.box(0,28.5,0,63,1.24,46,amber,M.metal);
    for(const x of [-8,8])for(const z of [-8,8]){
      m.line([x,28,z],[x*.34,71,z*.34],.81,oxide);
      for(let j=0;j<7;j++){
        const k=1-j*.66/7, k2=k-.66/7;
        m.line([x*k,29+6*j,z*k],[-x*k2,35+6*j,z*k2],.39,j%2?ivory:oxide);
        if(m.mid) m.line([x*k,29+6*j,z*k],[x*k2,35+6*j,-z*k2],.41,oxide);
      }
    }
    m.box(0,71.8,0,8.7,2.2,8.7,yellow,M.paint);
    m.post(0,0,72,74,.81,0xff6538,M.light);
    m.post(0,0,4,69,1.4,iron,M.metal);
    if(m.mid)m.pivot(0,6,0,episode(1,(u,p,t)=>[t*.85+TAU*p,0,0,0,.8*sin(t)+6.2*u]),drill=>{
      drill.tube(span(55,t=>[1.4*cos(t*9*PI),21*t,1.4*sin(t*9*PI)]),.37,amber,M.metal,4);
    });
    m.box(-19,34,0,15,11,21,ivory,M.paint);
    m.box(-19,40.5,0,16,2.4,22,blue,M.glass);
    m.post(-21,0,41.8,43,11.4,0x39735b,M.paint,11.5,12);
    if(m.mid){
      m.ring(-21,43.04,0,8,8,.27,snow,M.paint,true);
      for(const yaw of [0,PI])m.at(-19,0,0,yaw).panes(0,29,10.57,14,9,6,3);
      for(const x of [-3,3])m.box(x-21,43.09,0,1,.28,9,snow,M.paint);
      m.box(-21,43.1,0,6,.28,1,snow,M.paint);
    }
    for(const z of [-11,0,11])m.post(21,z,29,35,4.33,0xaeb4bc,M.metal);
    m.line([24,29,0],[41,48,0],1.34,oxide);
    m.post(41,0,47,51,2,iron,M.metal,1.61);
    m.pivot(41,50,0,episode(2,(u,p,t)=>[.12*sin(2*t),0,0,0,0,0,1+1.34*u]),flame=>{
      flame.turn([[0,1.4,0xe74716],[3,3.2,0xff7c19,.7],[8,.16,0xffef70,3]],8,M.lava);
    });
  }

  register({ copper, docklands, bergen, stavanger });


  // T10 • The faces of the fjord
  const granito=0x5f6e70, slate=0x445661, iceBlue=0x8bcbd9, foam=0xe7fbff;
  function falls(m,x,z,height,w,spread,drift) {
    // Each fan springs free of the lip then accelerates into a hem of
    // aerated water. A brighter edge remains on the low-tier mesh.
    const rib=(u)=>span(m.n(12,8,5),t=>[
      x+w*u*(.68+.54*t)+drift*t,
      height-.5-(height+1.3)*t*t,
      z+spread*t+.41*sin(7*u+t*4),
    ]);
    const strips=m.n(8,5,3);
    for(let i=0;i<strips;i++){
      const u=i/strips;
      m.sheet(rib(u-.5),rib(u+1/strips-.5),i%3?0x9cd9eb:foam,M.falls);
    }
    const p=m.at(x+drift,0,z+spread);
    p.oval(0,0,0,w,.92,w*.73,foam,M.falls,8);
    if(m.mid){
      for(const s of [-1,1]){
        m.tube(rib(s*.51),.21,foam,M.falls,4);
        for(let i=0;i<3;i++)p.line([s*w*.3,.1,i],[s*w*(i+3)/6,2.1/(i+1),i+1],.28,foam,M.falls,.1);
      }
    }
  }

  function fjord(m) {
    for(const s of [-1,1]) {
      const wall=m.at(32*s,0,0);
      wall.turn([[-5,18,slate,0,0,1.3],[15,16,granito,1*s,1,1.38],
        [36,14,0x69767a,0,0,1.1],[48,15.4,slate,-2*s,0,1.1],[63,16,granito,0,-1],
        [69,12,0x8d9996,s*3,0,.88],[s>0?74:71,7,snow,s*2,-2,.92]],m.n(10,8,7),M.rock,false);
      for(const z of [-1,1]){
        wall.tube([[3,-1,22*z],[8,14,20*z,.57],[-2,33,16*z],[-7,44,16*z,.69],
          [6,59,15*z,.28],[8,68,9*z,.22]],1.37,snow,M.ice,5);
        wall.turn([[-3,7,slate,s*12,z*11],[24,4.61,granito,s*10,z*11],
          [36,3.8,slate,s*11,z*9]],6,M.rock,false);
      }
      if(wall.mid)for(let i=0;i<4;i++)wall.at(9*s+sin(i),35.6,6+i*2).pine(6+2*sin(2*i));
    }
    m.girder([[-32,57,0],[1,56,0],[34,58,0]],28,13,granito,M.rock);
    m.girder([[-32,63,-3],[4,62.43,-3],[35,64,-3]],24,3.4,0x8e9f94,M.rock);
    for(let i=-1;i<=1;i++)falls(m,8.2*i,13.2,64.7,7-i,16-i*3,i*2.9);
    if(m.mid){
      // A slant of sun picked up by droplets, tracked to the spillway.
      m.pivot(0,-2.4,32,episode(2,(_,p)=>[0,0,0,8*sin(TAU*p),0,0,.01+.99*sin(PI*p)**2]),spray=>{
        for(let i=0;i<38;i++){
          const h=7+i*.89,x=12*cos(i*2.7)-h*.23,z=1.41*sin(i);
          spray.line([x,h,z],[x-.74,h+1.12,z],.21,i%2?0xffe6a8:snow,M.light,.04);
        }
      });
      m.box(-11,65.4,-5,9,4,7,oxide,M.wood);
      m.at(-11,67.4,-5).roof(10,2.5,8,iron,M.paint);
      m.panes(-11,64.4,-1.47,7,2.6,3,1,ivory,M.light);
    }
  }

  function beacons(m) {
    m.turn([[-4,39,0x263645,0,0,.64],[5,33,slate,0,0,.57],
      [10,30,granito,-2,0,.47]],m.n(14,10,7),M.rock,false);
    for(const [x,z,height,base,c] of [[-21,8,38,12,0xb53127],[0,-4,58,18,0xdc4827],[21,4,44,14,0x245775]]){
      const p=m.at(x,0,z);
      p.turn([[-3,17,slate],[7,15,granito],[base,9,0x809288]],7,M.rock,false);
      const h=height-base-10;
      const bands=[];
      for(let i=0;i<5;i++){
        for(const t of [(i+.004)/5,(i+1)/5])bands.push([base+t*h,6-2.81*t,i%2?c:ivory]);
      }
      p.turn(bands,m.n(19,12,9),M.paint,false);
      p.post(0,0,height-10,height-9,3.26,iron,M.metal,4.51);
      p.post(0,0,height-9,height-8,5.64,iron,M.metal);
      p.post(0,0,height-8,height-4,2.87,0xffdb73,M.light);
      p.post(0,0,height-4,height-.9,4.47,c,M.paint,.72,m.n(12,8,6));
      p.post(0,0,height-1,height,.27,iron,M.metal);
      p.pivot(0,height-6,0,episode(1,(u,p,t)=>[t*.72+TAU*p]),turn=>{
        turn.rod([0,0,1.5],[0,0,3.71],1.28,1.78,snow,M.light,8,true);
        turn.box(0,0,-2.16,4.1,4.3,1.58,c,M.metal);
      });
      if(p.mid){
        p.ring(0,height-6,0,5.15,5.15,.16,iron,M.metal,true);
        for(let i=0;i<8;i++){
          const a=i*PI/4;
          p.post(cos(a)*5.15,sin(a)*5.15,height-8,height-5.8,.14,iron,M.metal,.14,4);
          p.post(cos(a)*3.2,sin(a)*3.2,height-8,height-3.97,.24,c,M.metal,.22,4);
        }
        for(const y of [0,PI]){
          const face=p.at(0,base,0,y);
          face.box(0,2,5.68,2.23,4.31,.86,iron,M.metal);
          for(let i=1;i<4;i++)face.box(0,.24*h*i,6.1-.68*i,.94,1.42,.4,0x314454,M.glass);
        }
      }
    }
  }

  function bear(m) {
    const fur=0x6a5246, clay=0x95745b, muzzle=0xc09165;
    for(const s of [-1,1]){
      const cheek=m.at(s*19,0,0);
      cheek.turn([[-3,12.9,slate,0,-4,1.31],[13,12.4,fur,1*s,0,1.27],
        [28,11,0x825c43,0,1,1.42],[37,8.5,clay,-s*4,2,1.43]],8,M.rock,false);
      // A face in the cliff, with the old river cave as the open mouth.
      m.oval(s*17,41,-2,9.3,10,8.4,fur,M.rock,m.n(12,10,7));
      for(const z of [-1,1]){
        m.oval(s*17,41,4.3*z,5.5,6.1,3.2,0x493534,M.rock);
        m.oval(s*16,22,10.6*z,6.4,6.5,6.51,clay,M.rock);
        m.post(s*8,15.2*z,9.4,18,1.24,ivory,M.rock,2.4,6);
        m.oval(s*8,32,14.61*z,2.7,3.72,2.4,0x342c28,M.rock);
        if(m.mid)m.oval(s*7.9,32.9,16.76*z,.69,1.33,.68,0xe5ca72,M.paint);
        if(m.mid)for(let i=0;i<4;i++){
          const x=s*(25+3.46*i);
          m.post(x,9*z,-4,2.5,5,slate,M.rock,3.5,6);
          m.at(x,2,9*z).pine(13+3.6*sin(i));
        }
      }
    }
    m.oval(0,30,0,22,15.1,17.2,clay,M.rock,m.n(14,11,8));
    if(m.mid){
      const rock=m.at(-20,0,16,-PI*.5);
      rock.turn([[-4,13.2,granito,0,0,.57],[2.5,11.21,slate,0,0,.5]],9,M.rock,false);
      const walk=p=>-9+16*sin(PI*p)**2;
      rock.pivot(0,2.5,0,episode(1,(_,p)=>[0,0,.031*sin(p*TAU*5),walk(p),.17*sin(p*TAU*10)]),cub=>{
        cub.oval(0,2.7,0,2.81,1.49,1.37,0x48342c,M.matte,8);
        cub.oval(2.32,3.5,0,1.35,1.32,1.12,fur,M.matte,8);
        cub.oval(3.43,3.2,0,.91,.56,.67,muzzle,M.matte,6);
        for(const z of [-.71,.71]) {
          cub.oval(2.12,4.52,z,.51,.51,.39,0x442d25,M.matte,6);
          cub.oval(3.23,3.81,z,.17,.13,.14,0x1d1b19,M.matte,4);
        }
      });
      for(const s of [-1,1])for(const side of [-1,1]){
        rock.pivot(1.46*s,2.5,side*.86,episode(1,(_,p)=>{
          const a=5*PI*(1-cos(TAU*p));
          const advance=side*s*cos(a),lift=Math.max(0,side*s*sin(a));
          return [0,0,0,walk(p)+.51*advance,.68*lift];
        }),leg=>leg.post(0,0,0,2.63,.43,0x3c2923,M.matte,.63,6));
      }
      m.pivot(0,-3,27,episode(2,(_,p)=>[0,0,.95*cos(TAU*p),-7*cos(TAU*p),11*sin(TAU*p)**2]),salmon=>{
        salmon.oval(0,0,0,1.8,.57,.45,0xce6540,M.ice,7);
        salmon.tri([-1.53,0,0],[-2.28,-.73,0],[-2.28,.73,0],0xa94a32,M.matte);
      });
    }
    m.at(0,12,0).arch(17,5,21,6,fur);
    for(const s of [-1,1]){
      m.oval(0,21,16*s,11.6,6.66,9.3,muzzle,M.rock);
      m.oval(0,25.8,23*s,7.2,4.46,4.2,0x302d28,M.rock);
      if(m.mid)for(const x of [-3.6,3.6])m.oval(x,26,26.24*s,1.37,.79,.92,0x1d1b19,M.rock);
    }
  }

  function geiranger(m){
    const heights=[58,69,67,84,86,78,61];
    for(let i=0;i<7;i++){
      const x=(i-3)*13.2,h=heights[i];
      const cliff=m.at(x,0,-5);
      const top=h-1.6;
      cliff.turn([[-6,14,slate,0,-7,1.72],[17,11,granito,-3,-5,1.46],
        [34,12,0x63736e,0,-6,1.68],[h-12,9,slate,0,-4,2.1],
        [top,10,granito,0,0,1.68]],7,M.rock,false);
      cliff.turn([[h-7,10,granito,-1,-7,1.73],[h,8.7,slate,0,-9,1.46],
        [h+2,8,0xb8c9c8,0,-10,1.53],[h+6,3.7,snow,0,-10,1.32]],7,M.rock,false);
      const spread=17+i*1.72,w=7.8+1.69*sin(i),drift=-2+sin(i*4);
      if(i===2 || i===3) {
        // The break at each lip remains fixed as the two cascades converge.
        m.pivot(x,h,9,episode(1,u=>[0,0,(i===2?.117:-.102)*u]),jet=>{
          falls(jet.at(0,-h,0),0,0,h,w,spread,drift);
        });
      }else falls(m,x,9,h,w,spread,drift);
      if(i===2||i===5)falls(m.at(x,0,0,PI),0,24,h-12,5.1,13,-1);
      if(m.mid)for(let j=0;j<3;j++){
        const bank=cliff.at(2*j-4,top-1,2-j*2);
        bank.pine(5+1.5*sin(j),j===1?0x285248:0x416055);
        cliff.at((j-1)*3,top-1,-14).pine(4.5+1.5*sin(j));
      }
    }
    if(m.mid){
      const balcony=m.at(-40,25,5);
      balcony.box(0,0,0,13,.83,8,ivory,M.paint);
      balcony.box(0,1.2,4,13,2.11,.22,0x638d95,M.glass);
      balcony.line([0,2,3],[-1,4,3],.38,iron);
      balcony.line([-1,4,2],[-1,4,5],.53,yellow);
    }
  }

  function tromso(m){
    const violet=0x8c74da, green=0x59f2c9;
    for(const s of [-1,1]) {
      const pier=m.at(s*34,0,0);
      pier.turn([[-4,15,0x2d687d],[4,13,0x7db6cb],[13,10.4,0xaed8e0,1,1],
        [17,9.4,iceBlue,-2,1],[19,12.71,snow,-2,1]],7,M.ice,false);
      pier.box(-s*2,24,0,15,10,15,0x426b91,M.glass);
      pier.oval(-s*2,28,0,8.94,7.4,8.94,iceBlue,M.glass);
      if(m.mid){
        for(const y of [20,24,28])pier.box(-s*2,y,0,15.3,.55,15.3,green,M.light);
        pier.pivot(-s*2,28,0,episode(1,u=>[0,0,0,0,0,0,.79+.23*u]),aurora=>{
          for(let i=0;i<4;i++){
            const t=.07+i*.15,r=9.03*cos(t*PI*.5);
            aurora.ring(0,7.36*sin(t*PI*.5),0,r,r,.26,i%2?violet:green,M.light,true,13);
          }
        });
        // The fall ends beneath the water line. The sheet reforms under
        // the shelf, retreating into it before the next visible reset.
        pier.pivot(-s*2,18,10,episode(2,(u,p)=>{
          const fall=Math.min(1,p*1.76)**2;
          const sink=Math.min(1,Math.max(0,(p-.6)*2.5));
          return [0,.22*sin(PI*p),0,0,-23*fall*u,8*fall-(8+10*u)*sink];
        }),ice=>{
          for(let i=-3;i<=3;i++)ice.box(1.7*i,.57*sin(7*i)+.98,0,2.1,2.7,3.1,snow,M.snow);
        });
      }
    }
    m.box(0,18.3,0,71,2,11,0x467292,M.glass);
    const curtain=(t,h,z)=>[37*(t*2-1),h+19*sin(PI*t),z+6.6*sin(t*TAU)];
    const count=m.n(28,16,10);
    for(const s of [-1,1]){
      const edge=span(count,t=>curtain(t,27,6*s));
      const bed=span(count,t=>curtain(t,20,6*s));
      m.sheet(bed,edge,0x6399b4,M.glass);
      for(let j=0;j<m.n(4,3,2);j++){
        const path=span(count,t=>curtain(t,21+7*j/(m.n(4,3,2)-1),6*s));
        m.tube(path,.94,j&1?violet:green,M.light,6);
      }
      for(const a of edge){
        const [x,y,z]=a;
        m.line([x,19,5.08*s],[x,y,z],.41,iceBlue);
      }
      m.line([-36,19.35,5*s],[36,19.35,5*s],.58,green,M.light);
    }
    m.tube(span(count,t=>curtain(t,29,0)),1,0x7de2f3,M.light,7);
    for(let i=0;i<=count;i+=2)for(const z of [-6,6]){
      m.line(curtain(i/count,27,z),curtain(i/count,29,0),.42,snow);
    }
  }
  register({ fjord, beacons, bear, geiranger, tromso });


  // T11 • Hot rock, clay & salt
  const dust=0xcf854c, umber=0x9c5030, sand=0xedbc74;
  function canyon(m) {
    const cement=0xadaca2;
    for(const s of [-1,1]){
      const flank=m.at(0,0,0,s*.14);
      const n=m.n(13,10,7);
      const strip=span(n,t=>{
        const y=t*61;
        return [s*(6+t*12+sin(t*16+s)*4),y];
      });
      const front=([x,y])=>[x,y,17-.18*y],back=([x,y])=>[x,y,-6];
      for(let j=0;j<n;j++){
        const a=strip[j],b=strip[j+1],u=[s*53,a[1]],v=[s*53,b[1]];
        const c=j%3===0?0xa9a89f:cement;
        flank.quad(front(a),front(u),front(v),front(b),c,M.rock);
        flank.quad(back(u),back(a),back(b),back(v),c,M.rock);
        flank.quad(front(a),front(b),back(b),back(a),0x6a6b63,M.rock);
        flank.quad(front(v),front(u),back(u),back(v),0x7d817c,M.rock);
        if(m.mid)for(const z of [-3,1,6]){
          const [x,y]=a;
          flank.tube([[x+s*3,y,z],[x-s*2,y+sin(j),z],[x-s*(3.61+cos(j)),y-1.6,z+1]],.21,oxide,M.metal,4);
        }
      }
      flank.box(36*s,61,0,36,1.66,13.2,0x848786,M.rock);
      flank.box(45*s,64,0,8,7.3,11,cement,M.rock);
      flank.box(45*s,67.63,0,9,.74,12,oxide,M.paint);
      for(const z of [-5,5]){
        flank.box(35*s,63,z,33,.52,.56,oxide,M.paint);
        if(m.mid)for(let i=20;i<=50;i+=5)flank.post(i*s,z,61,63,.22,iron,M.metal);
      }
      for(const x of [25,35,45]) {
        flank.girder([[x*s,-4,12],[x*s,61,1]],4,22,0x85887e,M.rock,[0,0,1]);
        if(m.mid)flank.line([x*s,4,24],[x*s,56,13],.54,0xcac6b1);
      }
      if(m.mid)flank.panes(45*s,63,5.55,7,3,3,1);
    }
    // The torn gate hangs below the top of the original crest. Open slots
    // between its penstocks leave the fracture visible in the reverse view.
    for (const s of [-1,1]){
      m.tube([[26*s,-2,-16],[26*s,39,-16],[20*s,48,-16],[9*s,51,-13],[0,51,-9]],
        3.13,0x4e5e62,M.metal);
      if(m.mid)for(let y=2;y<39;y+=8)m.post(s*26,-16,y,y+.86,3.54,oxide,M.metal);
      for (let i=0;i<4;i++)m.box((33+5*i)*s,25,-7,3.2,55,6.32,0x828c83,M.rock);
    }
    // A sliding sluice panel uncovers the spillway. Safety decisions are
    // made by the race graph. This bank-bound panel never blocks the route.
    for(const s of [-1,1]) {
      m.post(s*6.8,-1,35,61,.64,iron,M.metal);
      m.box(s*6.8,53,-1,1.81,10.6,2.1,oxide,M.metal);
    }
    m.box(0,60,-1,15.2,1.3,1.8,iron,M.metal);
    m.pivot(0,43,0,episode(1,u=>[0,0,0,0,10.4*u]),panel=>{
      panel.box(0,0,0,12.88,10.1,.92,oxide,M.metal);
      for(const y of [-4,0,4])panel.box(0,y,.54,12.93,.89,.73,iron,M.metal);
      for(const x of [-5,0,5])panel.box(x,0,.51,.81,10.08,.61,iron,M.metal);
    });
    const source=[-2,-1,0,1,2];
    for(const n of source) {
      const t=abs(n);
      m.tube([[n*3,51,-10],[n*2.9,51-t*3.54,-8],[n*2.9,51-t*4.68,-3.84]],2.14,iron,M.metal);
      falls(m,n*2.9,-4,53-t*4.68,4.3,44-t*2,n*4.1);
    }
    if(m.near)for(const s of [-1,1])for(let i=0;i<3;i++) {
      const bank=m.at(44*s,0,17+i*3);
      bank.turn([[-4,9,umber],[i+3,7,dust],[i+6,3,sand,1]],7,M.sand,false);
    }
  }

  function dunes(m) {
    if(m.mid)for(const bank of [-1,1]){
      m.at(0,0,0,bank>0?0:PI).pivot(0,-1.1,16,episode(1,(_,p)=>[0,0,0,34*p-17,0,0,.01+.99*sin(PI*p)]),storm=>{
        for(let i=0;i<33;i++){
          const x=22*sin(i*1.7),h=1+9*cos(i*2.3)**2,z=15+11*sin(i*3.1);
          storm.tube([[x-5,h-2,z,.2],[x,h,z],[x+5,h+.7,z,.14]],.38,i%2?sand:dust,M.sand,3);
        }
      });
    }
    const peaks=[[-30,-14,40,22,0xdaa057],[11,-15,57,30,0xedbe76],[35,20,24,17,0xc98340]];
    for(const [x,z,height,half,c] of peaks){
      const p=m.at(x,0,z,x>20?.27:-.17);
      const bands=height===24?m.n(12,9,5):m.n(6,4,3);
      for(let i=0;i<bands;i++){
        const a=i/bands,b=(i+1)/bands;
        const shade=i===bands-1?0xf9cd73:mix(c,umber,.18*sin(i*1.7)**2);
        const w=Math.SQRT2*half;
        p.turn([[-1+a*(height+1),w*(1-a),shade],
          [-1+b*(height+1),Math.max(.34,w*(1-b)+(height===24?.92:.13)),shade]],
          4,M.sand,false,true,PI/4);
        if(m.near && height===24){
          for(let k=0;k<4;k++){
            const face=p.at(0,0,0,k*PI*.5);
            for(let u=-.84;u<.91;u+=.34)face.line([u*half*(1-a),a*25-1,half*(1-a)+.13],
              [u*half*(1-b),b*25-1,half*(1-b)+.79],.067,umber,M.sand);
          }
        }
      }
      p.box(0,5,half*.74,5.3,8.91,1.8,0x48322a,M.rock);
      p.at(0,8.7,half*.72).roof(7.5,2.2,3.8,ochre,M.sand);
    }
    for(const [x,z,r] of [[-33,16,19],[15,26,17],[24,-9,21],[38,6,16]]){
      const dune=m.at(x,0,z,.47);
      dune.turn([[-3,r,0xce8947,0,0,.62],[3,r*.93,0xe5ac65,0,0,.71],[9,r*.46,sand,2,1,.41],
        [10,r*.14,sand,3,2,.34]],m.n(16,9,6),M.sand);
      if(m.mid)dune.at(2,9,0).palm(r*.82);
    }
  }

  function salt(m) {
    const rose=0xe5a1a0;
    m.turn([[-3,38,0xc77f77,0,0,.48],[4,35,0xf2aca8,0,0,.46],[6,33,ivory,0,0,.42]],10,M.sand,false);
    const columns=[18,24,16,27,38,24,26,19,14];
    for(const [i,h] of columns.entries()){
      const x=(i-4)*7.4;
      const p=m.at(x,0,5*cos(i*.95),.11*i);
      const lean=(i-4)*1.27;
      p.turn([[3,6.11,rose],[h*.52,6,0xffd5bd,lean*.41],[h-3,6.4,ivory,lean],
        [h,3.44,snow,lean+1]],4,M.ice,false,true,PI/4);
      if(m.mid)for(const s of [-1,1]) {
        const u=p.at(0,0,s*7.4,.28);
        u.turn([[3,3.6,rose],[h*.51,4,0xf9ceae,lean*.19],[h*.62,3.4,ivory,lean*.41]],
          4,M.ice,false,true,.31);
        if(m.near)for(let j=0;j<4;j++)u.box((j-2.2)*1.41,6+j*.68,2.9*s,2.68,2.12,2.64,j&1?snow:0xffe6da,M.sand);
      }
    }
    if(m.mid){
      for(const s of [-1,1])m.pivot(0,8,3*s,episode(1,(u,p)=>{
        const fall=Math.min(1,p*1.71)**2;
        const sink=Math.min(1,Math.max(0,2.4*(p-.58)));
        return [0,.16*s*sin(PI*p),0,0,-21*fall*u,18*s*(fall-sink)];
      }),chips=>{
        for(let i=0;i<17;i++){
          const x=14*sin(i*1.2),h=9+1.48*cos(i*.61);
          chips.box(x,h,0,1.24,2.21,1.07,i%2?snow:rose,M.snow);
        }
      });
      m.box(-15,7,13,16,.91,4,teak,M.wood);
      for(const x of [-21,-13,-8])m.post(x,14,-3,8,.35,teak,M.wood);
      m.box(-17,9,13,5,4,4,oxide,M.paint);
      m.at(-17,11,13).roof(6.7,2.7,5.2,teak);
    }
  }

  function fiesta(m){
    for(const s of [-1,1]){
      const pillar=m.at(s*29,0,-6);
      pillar.turn([[-3,15,umber],[5,11,dust],[12,7.7,0xcb7548,s],[16,8.5,0xaa572a,s],
        [18,9,sand]],7,M.sand,false);
      pillar.box(0,18,0,12,1.2,7,teak,M.wood);
    }
    for(const [x,y,z,scale,c] of [[-27,49,6,.83,0x2d99ab],[25,43,9,.78,0xd64432],
      [5,64,-6,1,0xe4583d],[-12,39,22,.58,0x734497],[11,35,19,.47,0x4a9d57]]) {
      const basketY=y-20*scale;
      const tie=[Math.sign(x)*29,18,-6];
      m.line(tie,[x,basketY,z],.17,0x6c4230);
      // The centre of rotation is the bottom of the basket, where the line
      // terminates. The envelope and shrouds sway without breaking the tie.
      m.pivot(x,basketY,z,episode(2,(u,p,t)=>[0,.045*sin(t*.4)+.083*sin(TAU*p),.065*sin(t*.26+x)]),mount=>{
        const p=mount.at(0,20*scale,0);
        const count=p.n(24,16,10);
        const profile=[[-13,2.42],[-10,4.24],[-4,9],[3,12],[8,11],[13,7.9],[16,4.5],[16.9,.61]];
        const rail=a=>profile.map(([v,r])=>[r*scale*cos(a),v*scale,r*scale*sin(a)]);
        for(let i=0;i<count;i++){
          const a=i*TAU/count,b=(i+1)*TAU/count;
          const one=rail(a),two=rail(b);
          for(let j=0;j<one.length-1;j++){
            const shade=j===3?yellow:i%2?c:(j===4?ochre:ivory);
            p.quad(one[j],one[j+1],two[j+1],two[j],shade,M.fabric);
          }
          if(p.near)p.tube(one,.075,0xf4ca75,M.fabric,4);
        }
        p.post(0,0,16.74*scale,17*scale,.82*scale,c,M.fabric,.14*scale);
        const k=scale;
        p.post(0,0,-20*k,-16.3*k,2.04*k,teak,M.wood,2.66*k,6);
        p.post(0,0,-16*k,-11*k,1.4*k,0xff8a26,M.light,.47*k,6);
        for(let i=0;i<4;i++){
          const a=i*PI/2;
          p.line([2.31*k*cos(a),-17*k,2.31*k*sin(a)],[4*k*cos(a),-10*k,4*k*sin(a)],.13,iron);
        }
      });
    }
  }

  function aqaba(m) {
    const cliff=0xbf7547, portico=0xe5a86c;
    m.box(0,30,0,38,21,11,0xa35834,M.sand);
    m.at(0,13,0).arch(11.6,5,11,1.5,0xa35834,M.sand);
    for(const x of [-12.4,12.4])m.box(x,8.5,0,13.2,22,11,0xa35834,M.sand);
    for(const s of [-1,1]) {
      for(let i=0;i<3;i++){
        const p=m.at(s*(22+7*i),0,-7+i*4,.42);
        const h=[48,39,33][i]+(s<0?2:6);
        p.turn([[-4,11,umber],[10,10,dust],[17,11.6,cliff,s*2],[18,10,umber,s],
          [h-10,9,cliff,s*1.8],[h-9,10,dust,s*2],[h-4,9,0xd18d59,-s],[h,8,sand,s]],8,M.sand,false);
        if(m.mid){
          const hut=m.at(s*(22+7*i),0,3+i*4,-s*.2);
          hut.box(0,10,0,7,20,5,cliff,M.rock);
          hut.panes(0,1,2.54,6,17,2,3,0x633125,M.rock);
          hut.at(0,20,0).roof(8.7,2.3,6.25,portico,M.sand,.04);
        }
      }
      const gate=m.at(0,0,0,s>0?0:PI);
      for(const x of [-16,-10,-6,6,10,16]){
        const sides=m.mid?8:5;
        gate.post(x,13,1,2.9,1.87,sand,M.sand,1.34,sides);
        gate.post(x,13,2.9,17,1.29,portico,M.sand,1.11,sides);
        gate.post(x,13,17,19,1.17,sand,M.sand,1.69,sides);
        gate.post(x,12,25,36,1.1,sand,M.sand,.99,sides);
      }
      for(const x of [-12,12])gate.box(x,1,9,15,2,14,portico,M.sand);
      gate.box(0,19.5,9,37,2,13,sand,M.sand);
      gate.at(0,20,10).roof(37,6,11,0xd38f5b,M.sand,.05);
      gate.box(0,24,7,35,3,11,portico,M.sand);
      gate.post(0,10,23,37,5.8,portico,M.sand);
      gate.post(0,10,37,43,7.1,sand,M.sand,1.12);
      gate.oval(0,44,10,1.79,2.46,1.79,portico,M.sand);
      for(const x of [-12,12])gate.at(x,36,11).roof(13.71,4.1,8.4,sand,M.sand,.11);
      if(m.mid){
        for(const x of [-20,20])gate.at(x,0,15).palm(12);
        gate.pivot(0,31,10,episode(2,u=>[0,0,.21*u,0,0,6.12*u]),star=>{
          const point=(a,r)=>[r*cos(a),r*sin(a),0];
          for(let i=0;i<8;i++){
            const a=i*PI*.25;
            const peak=point(a,4.41);
            star.tri(point(a-.39,2.2),peak,[0,0,.56],0xfedb6c,M.light);
            star.tri([0,0,.56],peak,point(a+.39,2.2),0xfff3bd,M.light);
          }
        });
      }
    }
  }
  register({ canyon, dunes, salt, fiesta, aqaba });


  // T12 • Underground water
  const mineral=0x5c536c, turquoise=0x5de9ca;
  function fan(m) {
    for(let i=-6;i<=6;i++){
      const a=i/6*1.14;
      const x=41*sin(a),h=10+39*cos(a);
      const foot=m.at(x*.31,0,0);
      // The leaves of a split nautilus descend to an arc of mineral teeth.
      const centre=14*Math.sign(i);
      for(const s of [-1,1]){
        const bend=4*s;
        m.girder([[centre,i===0?18:11,0,.8],[x*.74,7+.71*h,bend*.7],[x,h-2.7,bend,.92]],
          8.67,4.7,i%2?granito:mineral,M.rock,[cos(a),-sin(a),0]);
        const spike=m.at(x,h-2,bend);
        const tooth=7+abs(sin(i*2.7))*6.2;
        spike.turn([[-tooth,.19,turquoise],[-6,1.76,0x68b7ad],[-2,2.1,granito],
          [.1,2.98,slate]],6,M.rock,false);
        if(m.mid){
          spike.turn([[-tooth*.6,.14,0xc0f1dc,2,2*s],[-1,1.45,0x8eaaa4,2,2*s]],5,M.ice,false);
          spike.line([-1,-1,0],[1,-4,0],.22,0xc8f4e4,M.light);
        }
      }
      if(i===0)m.post(0,0,46,49,2.63,ivory,M.rock,2.19,7);
      if(abs(i)>=4)foot.post(sin(a)*16,0,-3,h-9,6.1,mineral,M.rock,2.35,7);
    }
    for(const s of [-1,1]){
      m.turn([[-4,12,slate,s*24],[8,11,0x5f686a,s*24],[18,10,mineral,s*20],
        [22,6,granito,s*19]],7,M.rock,false);
    }
    m.at(0,10,0).arch(25,6,17,4,0x615d71);
    if(m.mid)for(let k=0;k<4;k++){
      m.pivot(0,0,0,episode(2,(_,p)=>{
        const t=Math.max(0,Math.min(1,3*p-k*.52));
        return [0,0,0,0,-2.61*sin(t*PI)**2];
      }),sparks=>{
        for(let j=0;j<3;j++){
          const i=3*k+j-6, a=i/6*1.14,x=41*sin(a),y=8+39*cos(a);
          const tip=y-7-abs(sin(i*2.7))*6.2;
          for(const s of [-1,1])sparks.turn([[tip+.21,.13,0xa7fbff,x,4*s],[tip+1.91,1.23,0x60efca,x,4*s],
            [tip+3.89,.48,0x9edce4,x,4*s]],5,M.light,false);
        }
      });
    }
  }

  function amber(m) {
    const honey=0xe2861a, bronze=0x91471e;
    for(const s of [-1,1]){
      const flank=m.at(24*s,0,0);
      flank.turn([[-5,12,0x413445],[4,10,mineral,s,0,1.34],[17,7,0x5e4952,s*2],
        [30,8.5,0x725962],[39,9.3,mineral,-s*4]],m.n(10,8,7),M.rock,false);
      for(const x of [-4,0,4])for(const z of [-1,1]){
        const n=flank.at(x,0,z*7);
        n.turn([[-3,4,0x68585a],[3,2.64,bronze],[12+4*cos(x),.31,honey,-x*.5,z]],6,M.rock,false);
        if(m.mid)n.turn([[19+2*sin(x),.11,honey,-x*.5],[33,2.93,bronze],[37,3.8,0x705568]],5,M.rock,false);
      }
    }
    m.turn([[32,21,0x5f474a,0,0,.61],[38,27,0x664a4b,0,0,.45],[43,19,granito,0,1,.54],
      [47,7.4,mineral,3,0,.67]],m.n(15,10,8),M.rock,false);
    m.at(0,19,0).arch(34,12,15,4,0x77524d);
    m.turn([[7,.51,0xffdb73,0],[12,7.3,0xfba531,-1],[18,11,honey,-1],[25,8.4,0xed9927,1],
      [32,2.41,0xeb6a22,1],[36,1.87,bronze]],m.n(10,8,6),M.glass,false);
    for(const s of [-1,1]){
      m.tri([-7,19,8*s],[-2,27,6.9*s],[-2,18.3,11*s],0xffcf51,M.light);
      if(m.mid){
        m.line([5,12,4*s],[7,19,7*s],.18,ivory,M.light);
        m.tube([[-20,19,8*s],[-15,28,8*s],[-5,34,8*s],[0,34,8*s],[14,28,8*s],[19,20,8*s]],
          .34,honey,M.light);
      }
    }
    if(m.mid)m.pivot(0,8,0,episode(1,(u,p)=>[0,0,0,0,-11*p*p]),drop=>{
      drop.turn([[-1,.29,bronze],[0,1.14,0xffb843],[1.83,.17,honey]],9,M.glass);
    });
    m.post(0,0,-4,1,7.72,bronze,M.rock,9,10);
    m.post(0,0,1,1.5,7.78,yellow,M.light);
  }

  function thunder(m) {
    for(const s of [-1,1]){
      const generator=m.at(17*s,0,0);
      generator.post(0,0,-4,9,13,iron,M.metal,12,10);
      generator.post(0,0,9,11,12.79,0xb86a31,M.metal);
      generator.post(0,0,11,34,4.2,0x5484a0,M.glass);
      generator.ring(0,34,0,5.72,5.72,2.94,0x859eaf,M.metal,true);
      generator.post(0,0,31,43,1.46,0x70edff,M.light,.33,7);
      generator.tube(span(m.n(104,75,39),t=>[5*cos(t*PI*15),12+t*19,5*sin(t*PI*15)]),
        .86,0xe29248,M.metal,m.mid?5:4);
      if(m.mid)for(let i=0;i<8;i++){
        const a=i*PI/4;
        generator.box(10.43*cos(a),5,10.43*sin(a),3,8.5,3,0x4284ab,M.paint);
      }
      for(const z of [-1,1]){
        const side=m.at(17*s,0,z*14,z===1?0:PI);
        side.rod([0,5,-4],[0,5,0],5,5,blue,M.metal,11,true);
        if(!m.mid)continue;
        side.pivot(0,5,.31,episode(2,(u,p,t)=>[0,0,(t*1.21-TAU*p)*s]),rotor=>{
          rotor.ring(0,0,0,4,4,.72,iron);
          for(let i=0;i<6;i++)rotor.line([0,0,0],[4*sin(i*PI/3),4*cos(i*PI/3),0],.37,yellow);
        });
      }
    }
    m.box(0,4,0,16,6.85,10,blue,M.metal);
    m.box(0,8,0,19,1,14,iron,M.metal);
    // Build the two halves of the discharge from the terminals. They
    // converge at (0,34,0), then withdraw into the rods between pulses.
    for(const s of [-1,1]){
      const points=s<0?[[0,0,0],[4,1,0],[11,-3,0],[13,-1,0],[17,-4,0]]:
        [[0,0,0],[-6,-3,0],[-12,-2,0],[-18,-6,0],[-17,-4,0]];
      m.pivot(17*s,38,0,episode(1,u=>[0,0,0,0,0,0,.04+.96*u]),arc=>{
        arc.tube(points,.48,0xb4e9ff,M.light,5);
      },(matrix,k)=>{
        for(let i=0;i<11;i++)matrix[i]*=k;
      });
    }
    for(const s of [-1,1]){
      const peak=m.at(27*s,0,-12);
      peak.turn([[-2,11,slate],[5,11,0x41374c],[20,5,slate,0,1],[28,.92,mineral,3*s]],5,M.rock,false);
    }
  }

  function lucia(m){
    for(const s of [-1,1]){
      const mass=m.at(s*28,0,-4);
      const top=s<0?85:63;
      mass.turn([[-3,22,slate],[8,21,0x38594b],[21,20,0x578044,-s,0],
        [34,18,0x3f7851,s,0,.89],[top*.75,12,0x6a8c46,2*s,0,1.29],
        [top-6,7,0x467040],[top,3.43,0x86a84a,-4*s,0]],m.n(12,9,6),M.rock,false);
      for(const j of [-1,1]){
        mass.turn([[-3,10,granito,5*s,18*j],[12,7,0x345748,4*s,14*j],
          [27,4,0x587345,7*s,13*j],[40,1.4,0x476354,4*s,8*j]],6,M.rock,false);
        if(m.mid)for(let i=0;i<6;i++){
          const k=mass.at(s*(i*2-4),5,j*(20+2*cos(i)),i*.54);
          k.post(0,0,-3,6,5.4,0x325442,M.rock,3.8,5);
          k.palm(13+3.1*cos(i));
        }
      }
    }
    m.at(0,14,0).arch(22,9,26,4.3,0x38594b);
    m.box(0,29,0,35,5,16,0x648e49,M.leaf);
    for(const s of [-1,1]){
      const wing=m.at(14*s,31,0);
      wing.box(0,4,0,11,8,12,ivory,M.paint);
      wing.at(0,8,0).roof(14,4,14,0xab5532,M.wood,.66);
      if(m.mid)for(const yaw of [0,PI])wing.at(0,0,0,yaw).panes(0,1,6.06,9.64,6,4,2);
    }
    m.girder([[-10,34,6],[0,33,6],[10,34,6]],3.18,1.2,teak,M.wood);
    m.post(0,0,16,25,.24,iron,M.metal);
    m.pivot(0,16,0,episode(1,(u,p,t)=>[0,0,.19*sin(t)+.72*sin(TAU*p)]),lantern=>{
      lantern.post(0,0,-4,0,1.1,0xffad31,M.light,1.44,6);
      lantern.post(0,0,-5,-4,1.72,oxide,M.paint,1.34,6);
    });
  }

  function reykjavik(m){
    const basalt=0x6d7885;
    for(const s of [-1,1]){
      const cave=m.at(41*s,0,0);
      cave.turn([[-4,8.3,0x46799b],[9,7.1,0x62a6ca],[32,5.7,iceBlue,-2*s,0],
        [43,6.5,0x8ec9e2,-5*s,-4],[52,4.22,0x94cfe6,-10*s]],6,M.ice,false);
      for (const z of [-1,1]) {
        m.tube([[39*s,27,z*9],[32*s,46,z*9],[24*s,52,z*9],[0,61.2,z*9]],5,0x92c9db,M.ice,7);
      }
      for(let j=0;j<=8;j++){
        const x=s*(7.2+j*3.71),h=13+35*(1-j/9)**1.64;
        m.post(x,0,-3,h,2.63,basalt,M.rock,2.42,6);
        m.post(x,0,h-.6,h+.6,2.57,snow,M.snow,2.53,6);
        m.post(x,0,h+.64,h+.72,1.6,iron,M.metal);
        if(m.mid){
          m.post(x,0,3,4.1,2.74,0x3d576e,M.metal);
          m.post(x,0,5.3,6.2,2.66,turquoise,M.light);
          const z=4*s;
          m.post(x,z,0,h*.66,1.64,0x4f6979,M.rock);
          m.post(x,z,h*.65,h*.66+.5,1.74,foam,M.rock);
        }
      }
    }
    if(m.mid)for(const d of [-1,1]){
      m.pivot(0,0,0,episode(2,(u,p)=>[0,0,0,0,0,0,.01+u*.99]),vent=>{
        for(let i=0;i<5;i++){
          const x=d*(15+4.3*i);
          vent.tube(span(8,t=>[x+sin(t*8+i),-1+14*t,11+3.1*t,1-.75*t]),1.06,foam,M.falls,4);
        }
      });
    }
    m.box(0,30,0,11,59,12,0x858a94,M.rock);
    m.at(0,59,0).roof(13.71,8,13.3,basalt,M.rock,.09);
    for(const yaw of [0,PI]){
      const face=m.at(0,0,0,yaw);
      face.box(0,41,6.11,7.74,32,.43,iron,M.metal);
      face.rod([0,50,6],[0,50,6.7],3.44,3.44,ivory,M.light,14,true);
      face.line([0,50,6.84],[2.12,49,6.84],.29,iron);
      face.line([0,50,6.84],[0,52.92,6.84],.24,iron);
      face.box(0,9,6.11,7,18,.48,0x26485a,M.glass);
      if(m.mid){
        for(const x of [-2,0,2])face.box(x,34,6.48,.63,14,.34,turquoise,M.light);
        for(let j=0;j<7;j++){
          const x=j*8-24;
          if(x!==0)face.post(x,-10,33+7*cos(x*.11),61.2-abs(x)*.39,.25,0x9ad8e9,M.ice,2.2,5);
        }
      }
    }
  }

  register({ fan, amber, thunder, lucia, reykjavik });

})();
