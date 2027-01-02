(() => {
  "use strict";

  const { register, episode, M, TAU, sin, cos, PI, span, mix, along, abs } = SeaRace.monumentKit;
  const ivory = 0xffefcb, teak = 0x97633b, snow = 0xf1fbfe, ochre = 0xd79248;

  // T01 • Lagoon
  function coral(m) {
    // Radial terraces surround three scooped pools. Each terrace carries a
    // different fan form, from the deep, stubby stalks to the outer antlers.
    const shells = [[-18, 3, 10], [0, -6, 11], [18, 3, 10]];
    for (const [k, [x, z, radius]] of shells.entries()) {
      const bay = m.at(x, 0, z, (1-k)*.31);
      const n = m.n(16, 11, 8);
      for (let row = 0; row < 3; row++) {
        const c = [0x823345, 0xcd485a, 0xf07f7b][row], r = radius - row * 2.2;
        const path = span(n, t => {
          const a = (t-.5)*PI*1.36, scale = r+.39*sin(13*a);
          const y = (k===1 ? 3.2 : 5.1) - row*1.21 + .9*cos(9*a);
          return [scale*sin(a), y, -scale*cos(a)];
        });
        bay.tube(path, 1.53, c, M.rock, m.mid?5:4);
        // Distant terraces use a continuous ledge instead of dozens of
        // mutually occluded coral stems behind the outer row.
        if(!m.mid)bay.sheet(path,path.map(([x,y,z])=>[x,-3,z]),c,M.rock);
        for (let i = 0; i <= n; i++) {
          const [u, h, v] = path[i];
          if(m.mid)bay.post(u, v, -3, h+.25, 2.52, c, M.rock, 1.61, 5);
          if(row || (!m.mid && i%2)) continue;
          const stalk = bay.at(u, h, v, i*.7);
          const reach = (k===1 ? 4.1 : 7.3) + 2.7*sin(i*1.64);
          stalk.tube([[0, 0, 0], [.45, reach*.6, .2, .79], [-.61, reach, 0, .51]],
            .94, 0xd04c55, M.rock, m.mid?5:4);
          for (const s of [-1, 1]) {
            const branch = [[.2, reach*.39, 0], [1.76*s, .61*reach, .23], [2.4*s, reach+.35, .43, .73]];
            stalk.tube(branch, .64, 0xef6c61, M.rock, m.mid?4:3);
            if(m.mid) {
              const tip = branch[2].slice(0,3);
              stalk.line([1.76*s, .67*reach, .23], [2.8*s, .87*reach, 1.5], .47, 0xff9b84, M.rock, .38);
              if(m.near) stalk.line(tip, [tip[0], tip[1]+.65, tip[2]], .51, 0xfeae95, M.rock, .38);
            }
          }
        }
      }
    }
    if(m.mid)for(const side of [-1,1]){
      const rise=episode(2,(_,p)=>{
        const lift=sin(PI*p)**2;
        return [side*.64*lift,0,0,side*1.7*lift,4.4*lift,0,.1+.9*lift];
      });
      m.pivot(side*15,-2.5,9,rise,foam=>{
        for(let i=0;i<8;i++){
          const r=.31+.23*cos(i*4.2)**2;
          const x=2.8*sin(i*3.4), y=i*.56;
          const z=1.3*cos(i*1.41);
          for(let j=0;j<4;j++){
            const a=j*PI*.5,b=a+PI*.5;
            const v=[x+r*cos(a),y,z+r*sin(a)],w=[x+r*cos(b),y,z+r*sin(b)];
            foam.tri([x,y+r,z],v,w,j===0?snow:0x9deff2,M.falls);
            foam.tri([x,y-r,z],w,v,0x68d5da,M.falls);
          }
        }
      });
    }
    const crown = m.at(-21, 0, -5);
    crown.tube([[0,1,0], [1,9,0], [0,13,0,.62], [1.4,16,0,.52]], 1.52, 0xe9796e, M.rock);
    for(const s of [-1,1]) crown.post(1.45+s*.29, 0, 14.6, 19, .59, 0xff9c8b, M.rock, .38, 6);
  }

  function pearl(m) {
    m.turn([[-4, 18, 0x68444b, 0, 0, .81], [1, 21, 0xb77679, 0, 0, .73],
      [3, 23, ivory, 0, 0, .7]], m.n(27,18,14), M.rock, false);
    const folds = m.n(64, 38, 24), rows = m.n(10, 7, 4);
    function valve(m,upper) {
      const curve = (t,v) => {
        const a = (t-.5)*PI*.84, pleat = (1-cos(t*TAU*12))*.5;
        const radius = v*(22.62 - pleat*1.27);
        const x = 1.13*radius*sin(a), s = radius*cos(a);
        if(upper) return [x,2.091+s, -6 - s*.19 + 3.4*sin(v*PI) + 1.28*pleat*v];
        return [x, 3.09+3.1*v*v+pleat*.79*v, -4+s];
      };
      for(let j=0;j<rows;j++){
        const low=(j+.06)/(rows+.06), high=(j+1.06)/(rows+.06);
        for(let i=0;i<folds;i++){
          const a=i/folds,b=(i+1)/folds;
          const color = j===rows-1 ? 0xfce6da : mix(0xc76674,0xffd7c3, .18 + .78*high);
          m.quad(curve(a,low),curve(b,low),curve(b,high),curve(a,high),color,M.paint);
        }
      }
      const rim=span(folds,t=>curve(t,1));
      m.tube(rim, .29, 0xffebe0, M.paint);
      if(m.mid) for(let j=1;j<12;j++) {
        const rib=span(rows,t=>curve(j/12, .09 + .91*t));
        m.tube(rib, .26, 0xffbaa1, M.paint, 5);
      }
    }
    // Pitch about the hinge shared by the ribs. The lower valve and the
    // pearl are fixed on the rock shelf throughout the opening.
    m.pivot(0,2.091,-6,episode(1,u=>[0,-.52*u]),p=>valve(p.at(0,-2.091,6),true));
    valve(m,false);
    m.oval(0,3.04,1,16,1.52,10,0xc17a6a,M.rock);
    m.oval(0,4.4,3.8,8.2,2,7.8,0xe68c8e,M.paint);
    m.oval(0,10.43,4,5.84,5.84,5.84,0xfff0df,M.glass,m.n(28,18,12));
    if(m.near) m.oval(-1.6,12.95,8.96,.68,.67,.47,0xfffef9,M.light);
  }

  function borabora(m) {
    if(m.mid){
      const boat=m.at(2,0,3,-.49);
      for(const s of [-1,1])boat.at(0,0,2.4*s).hull([
        [-.81,-5,4,.63,0x127c9f],[.56,-6.8,5.3,.83,ivory],[1.2,-7,5.2,.91,snow]],ivory);
      boat.box(0,1.1,0,7,.41,5,teak,M.wood);
      boat.post(-2,0,1,16,.21,ivory,M.metal);
      boat.pivot(-2,1.6,0,episode(2,u=>[0,0,0,0,0,0,.056+.944*u]),canvas=>{
        canvas.tri([0,13.7,0],[0,0,0],[8,0,0],0xf76f4a,M.fabric);
        canvas.tri([0,12.4,0],[-4.7,.45,0],[0,.45,0],ivory,M.fabric);
        canvas.line([0,0,0],[8,.01,0],.13,ivory,M.metal);
      });
    }
    const n=14;
    const ring=t=>[36*cos(t*TAU), 3.6, 31*sin(t*TAU)];
    m.girder(span(n*2,ring), 4.6, .88, 0xcaa06b, M.wood);
    for(let i=0;i<n;i++) {
      const [x,y,z]=ring(i/n), p=m.at(x,0,z,PI/2-i*TAU/n);
      const grand=i===10;
      const w=grand?10.4:7.6, h=grand?12:5.7;
      for(const s of [-1,1])for(const side of [-1,1])
        p.post(s*w*.43, side*3.2, -3.2, y, .43, teak, M.wood,.4,5);
      p.box(0,y,0,w+3,1.1,10.8,0x966448,M.wood);
      p.box(0,y+h/2,0,w,h,7.12,ivory,M.wood);
      if(m.mid){
        p.panes(0,y+.87,3.59,w*.82,h-1,4,grand?3:1,0x3c656d);
        p.panes(0,y+.87,-3.59,w*.82,h-1,4,grand?3:1,0x33515a);
      }
      p.at(0,y+h,0).roof(w+2.9, grand?7.2:4.7, 10.1,i%3?0xbe783c:0xe9aa5d,M.wood,.43);
      if(grand)p.post(0,0,22.34,23,.16,0xe3a94a,M.metal);
      if(m.near){
        p.box(0,y+.56,4.8,w,.24,.31,0xc3894b,M.wood);
        p.ladder(3,5.5,-1,y+.53,0xe7dcb6);
      }
      if(i===2 || i===5 || i===11) {
        const island = p.at(0,0,-12);
        island.post(0,0,-3,1.1,6.8,0xf6e6bc,M.sand,5.8,9);
        island.at(0,1,0).palm(16);
      }
    }
  }

  function fiji(m) {
    for(const s of [-1,1]) {
      const p=m.at(0,0,s*7);
      const path=span(m.n(20,12,8),t=>{
        const f=sin(t*PI), h=1-f;
        return [50*t-25, .6 + h*h*6, .65*cos(t*TAU), .15+f, .52+f*.42];
      });
      p.tube(path,2.53,0x6a3826,M.wood,7);
      p.tube(path.map(([x,y,z,w,h])=>[x,y+1.7*h,z,w,.16]),2.67,0xd18c45,M.wood,6);
      for (const sign of [-1,1]) {
        p.tube([[sign*23,4,0],[sign*25.2,7,.6],[sign*26,11,.54,.48],
          [sign*24.4,12.3,.54,.3]],1.03,0x7f3e25,M.wood,6);
      }
      if(m.near)for(let j=0;j<10;j++) {
        const x=-13.5+3*j;
        p.line([x-1,1.96,s*2.7], [x,1.1,s*2.95],.16,ivory,M.paint);
        p.line([x,1.1,s*2.95],[x+1,1.96,s*2.7],.16,ivory,M.paint);
      }
    }
    m.box(0,3.22,0,25,.73,16.3,teak,M.wood);
    for(let i=-2;i<=2;i++)m.box(i*6,2.68,0,.72,.69,21.3,0xbb6d32,M.wood);
    m.box(-6,5.19,0,9,3.6,7,0xe0b476,M.wood);
    m.at(-6,6.9,0).roof(11.9,3.6,9,0xb35a34,M.wood);
    m.line([8,3,0],[14,36.83,0],.47,teak,M.wood,.33);
    m.post(14,0,36.41,37,.31,ivory,M.paint);
    m.line([9.1,7,0],[-21,16.3,0],.34,teak,M.wood);
    // The clew and lower yard stay fixed. Scale only the component
    // parallel to the mast, so the head slides along its actual rake.
    const hoist=(matrix,scale)=>{
      const slope=-9.3/30.1, k=(scale-1)/(28.8-4.74*slope);
      for(let j=0;j<3;j++){
        const d=(matrix[j]*4.74+matrix[4+j]*28.8)*k;
        matrix[j]-=slope*d;
        matrix[4+j]+=d;
      }
    };
    m.pivot(-21,16.3,0,episode(1,u=>[0,0,0,0,0,0,.29+.71*u]),rig=>{
      const cloth=rig.at(21,-16.3,0);
      cloth.line([13.84,35.8,0],[-21,16.3,0],.29,teak,M.wood);
      const n=m.n(18,10,5);
      const sail=(t,u)=>{
        const a=along([9.1,7,0],[13.84,35.8,0],t);
        const [x,y]=along([-21,16.3,0],a,u);
        return [x,y,5.1*sin(t*PI)*sin(u*PI)];
      };
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const lo=.013+.987*j/n, hi=.013+.987*(j+1)/n;
        const color= i===n-1||i===0||j===n-1 ? 0xaf3523 : j===n-3 && (i&1)?0x983925:ivory;
        cloth.quad(sail(i/n,lo),sail((i+1)/n,lo),sail((i+1)/n,hi),sail(i/n,hi),color,M.fabric);
      }
    },hoist);
    if(m.mid)for(const z of [-8,8])m.line([14,36,0],[17,3,z],.086,0x49302e,M.wood);
  }

  function maldives(m) {
    // Ray-shaped glass membrane, pointed wingtips and paired opening domes.
    const sections=m.n(22,14,8), ribs=m.n(18,10,6);
    const manta=(u,v)=>{
      const x=u*31, width=13.7*(1-u*u)+.33;
      const y=5.1+(m.mid?11.71:11.9)*(1-abs(u)**1.39)*sin(PI*v)+8*u*u*u*u-2.8*abs(u);
      return [x, y, -4 - 9*u*u + (v-.5)*2*width];
    };
    for(let i=0;i<ribs;i++){
      const a=i*2/ribs-1, b=(i+1)*2/ribs-1;
      const edge=span(sections,t=>manta(a,t));
      m.sheet(span(sections,t=>manta(b,t)),edge,i%2 ? 0x16888d:0x50c4c0,M.glass);
      if(m.mid)m.tube(edge,.19,0xb3eddb,M.metal,4);
    }
    for (const v of [0,1])m.tube(span(ribs,t=>manta(2*t-1,v)),.39,0xbfdfd1,M.metal,5);
    for(const s of [-1,1]){
      const dom=m.at(10*s,0,9);
      dom.post(0,0,-5,1.35,7.7,ivory,M.paint);
      dom.oval(0,1,0,7.2,7.2,7.2,0x48a3ab,M.glass,m.n(18,13,9));
      if(m.mid)for(const yaw of [0,PI/3,2*PI/3])dom.at(0,1,0,yaw)
        .tube(span(16,t=>[7.24*cos(t*PI),7.24*sin(t*PI),0]),.24,ivory,M.paint,5,[0,0,1]);
      m.tube([[s*13, -6, -3],[s*14, 1,-4],[s*21,8.35,-7,.6]],1.74,ivory,M.paint);
      m.post(s*5,0,-5,13,1.3,0x92d0c4,M.glass);
      m.tube([[s*4,7,9],[s*5,5,15],[s*3,3,18]],.83,0x75eddb,M.glass);
    }
    if(m.mid)m.pivot(0,-2.4,17,episode(1,(_,p)=>[.47*sin(p*TAU),0,.21*sin(p*TAU),12*sin(p*TAU),1.2*sin(PI*p),-17*sin(PI*p)]),ray=>{
      ray.oval(0,0,0,2.6,.6,3.8,0x163451,M.matte,7);
      for(const s of [-1,1]){
        ray.tri([1.45*s,.15,-3],[7.8*s,.19,.4],[1.74*s,.28,2.8],0x275573,M.matte);
        ray.line([s,0,-2.4],[2*s,.23,-4.1],.46,0x2d5976,M.matte,.21);
      }
      ray.tube([[0,0,1],[0,.2,3],[-.34,.1,9]],.13,0x153b54,M.matte,4);
    });
    const pier=span(m.n(20,13,6),t=>[8*sin(PI*t),3.7-t*1.4,-5-26*t]);
    m.girder(pier,4.2,.98,0xb78354,M.wood);
    for(let i=0;i<pier.length;i+=3){
      const [x,y,z]=pier[i];
      m.post(x,z,-4,y,.64,ivory,M.paint);
    }
    m.girder([[0,3,0],[0,2.4,11]],6.1,2.72,ivory,M.paint);
    m.box(0,1.7,10,16,2.8,4,0x205967,M.glass);
    if(m.near)m.panes(0,.15,12.1,15,2.5,8,1,0xf5ebbc,M.light);
  }

  register({ coral, pearl, borabora, fiji, maldives });

  // T02 • Polar light
  function aurora(m) {
    const steel = 0x36557a, frame = 0xb0cad4;
    m.post(0,0,-4,4,11,0x88afc6,M.ice,9,12);
    m.post(0,0,4,5.2,9,snow,M.snow,8.5,12);
    m.girder([[-5,4,0],[1,24,0]],6.5,6.8,steel);
    m.girder([[-2,5,0],[5,18,0]],4.7,3.8,frame);
    m.box(0,23,0,11,3.2,8.3,steel,M.metal);
    m.at(0,24,0,-.39).pivot(0,0,0,episode(1,u=>[1.36*u]),dish=>{
      const rings=m.n(9,6,3), ribs=m.n(44,24,12);
      const form=(t,a)=>{
        const x=21*t*cos(a), y=10.6*t*t, z=21*t*sin(a);
        return [x, .8253356*y-.5646425*z, .5646425*y+.8253356*z];
      };
      for(let i=0;i<rings;i++) {
        const row=t=>span(ribs,u=>form(t,u*TAU));
        const lo=row((i+.07)/(rings+.07)), hi=row((i+1.07)/(rings+.07));
        dish.sheet(lo,hi,i%2 ? 0xf2f9f8 : 0xe7f4f4,M.paint);
        if(m.mid && i%2) dish.tube(hi,.14,steel,M.metal,4);
      }
      const focus=[0,21,14.4];
      dish.tube(span(ribs,t=>form(1,t*TAU)),.66,frame,M.metal,6);
      for(let j=0;j<m.n(24,12,6);j++){
        const a=TAU*j/m.n(24,12,6);
        if(m.mid) dish.tube(span(rings,t=>form(t,a)),.16,steel,M.metal,4);
      }
      for(let i=0;i<4;i++){
        const rim=form(.91,i*PI/2-.23);
        dish.line(rim,focus,.31,steel);
        if(m.near)dish.line(form(.94,i*PI/2+.24),focus,.19,frame);
      }
      dish.oval(...focus,2.1,2.1,2.1,0xe68c47,M.paint);
      dish.post(0,14.4,22,24,.29,0xff8844,M.light);
    });
    if(m.near)m.at(-2,0,3.31).ladder(0,0,4.7,11.3);
  }

  function glacier(m) {
    const wall = 0x75b9d1;
    for(let j=0;j<13;j++){
      const x=-39+6.5*j,z=-5+9*cos(j*1.8);
      const h=14+.3*x+16*abs(cos(j*1.12))+8;
      const r=6+1.9*sin(j*2.7);
      m.turn([[-6,r+4,0x3886a8,x,z,1.52],[7,r+1.3,wall,x,z,1.3],
        [h-2,r,0xafd9e9,x+3,z-3,1.41],[h,r-.5,snow,x+3,z-3,1.36]],
        m.n(8,6,5),M.ice,false,true,j);
      if(m.mid)m.line([x-3,2,z+r+3],[x+5,h-3,z+r-3],.22,0xc0f4fc,M.ice);
    }
    const high=m.at(32,0,-6), low=m.at(-38,0,14);
    for(const [p,h] of [[low,15],[high,55]]){
      for(const x of [-4,4])p.post(x,0,-4,h,1.2,0x728396,M.metal,.96);
      p.box(0,h,0,13,6.6,9,0xc95928,M.paint);
      p.panes(0,h-.6,4.56,12,3,5,1);
      p.at(0,h+3.3,0).roof(14,3.7,10,snow,M.snow);
    }
    for(const s of [-1,1]){
      const path=t=>[-38+70*t,15+40*t-3.1*sin(PI*t),15-20*t+s*2.2+8.8*sin(PI*t)];
      m.tube(span(m.n(20,12,7),path),.16,0x314552,M.metal,4);
      const at=s<0?.29:.71;
      const base=path(at);
      m.pivot(...base,episode(1,(u,p,t)=>{
        const offset=path(.5+.39*s*sin(t*.26+.57+.82*u));
        return [0,0,0,...offset.map((v,i)=>v-base[i])];
      }),car=>{
        car.line([0,0,0],[0,-3.3,0],.22,0x3e4654);
        car.box(0,-5,0,4.1,3.8,3.3,0xe64b27,M.paint);
        car.box(0,-4.41,0,4.16,1.62,3.39,0x18394a,M.glass);
        car.box(0,-3.12,0,4.44,.42,3.71,snow,M.snow);
        if(m.near)for(const x of [-1.6,0,1.6])car.box(x,-4.4,0,.13,1.74,3.5,ivory,M.paint);
      });
    }
  }

  function polaris(m) {
    // The impactor is still visible inside the circular moraine.
    m.ring(0,2,0,33,30,7.3,0x7ab5d3,M.ice,true,m.n(24,19,12));
    m.ring(0,7,0,33,30,2.7,snow,M.snow,true,m.n(24,19,12));
    // The eleven large rim teeth stay put through LOD/seed changes.
    // Secondary fragments have an independent seed at each socket.
    const spacing=m.n(3,2,1);
    for(let i=0;i<11*spacing;i++){
      const a=i*TAU/(11*spacing);
      const h=i%spacing===0?15.6+1.6*sin(a*7)+.77*cos(a*3):m.random(5+i)(9,14);
      const x=33*cos(a),z=30*sin(a);
      m.turn([[-4,5.7,0x4297b8,x,z],[h*.79,4.1,0x87c9e6,x,z],
        [h,.86,snow,x+3.2*cos(a),z+2*sin(a)]],5,M.ice,false);
    }
    m.turn([[-4,11,0x1a232f,4,13],[9,9,0x474357,2,14],[14,6,0x36333d,1,16]],
      7,M.rock,false);
    if(m.mid) for(const s of [-1,1]) m.tube([[7*s,1,21],[4*s,5,21],[6*s,7,20],[2*s,11,21]],
      .21,0xc85630,M.lava);
    const base=m.at(-6,0,-11);
    base.post(0,0,-4,26,14.8,0x637892,M.metal,15.8,16);
    base.post(0,0,21,24,16,0x223c4c,M.glass,16,16);
    base.post(0,0,25.9,27.1,16.3,ivory,M.paint,16.4,16);
    const dome=base.at(0,27,0,-.39);
    for(const s of [-1,1]){
      dome.pivot(0,0,0,episode(1,u=>[0,0,0,s*3.1*u]),shutter=>{
        const edge=(a,t)=>[s*(2.5+14.4*cos(a)*sin(t*PI)),17.7*sin(a),15*cos(a)*cos(t*PI)];
        const rings=m.n(11,7,4), n=m.n(16,12,7);
        let prev=span(n,t=>edge(0,t));
        for(let j=1;j<=rings;j++) {
          const row=span(n,t=>edge(1.535*j/rings,t));
          shutter.sheet(row,prev,j%3===0?0xc0d7e8:0xe9f5ff,M.metal);
          prev=row;
        }
        shutter.tube(span(n*2,t=>[s*2.5,17.74*sin(t*PI),15.14*cos(t*PI)]),.37,0x586884,M.metal);
      });
    }
    dome.line([0,3,0],[0,16.2,19],2.08,0x284862);
    dome.line([0,15.2,17.6],[0,16.2,19],2.24,0xacd4db);
    dome.line([0,16.2,19],[0,16.35,19.22],1.67,0x79cbef,M.glass);
    dome.pivot(0,0,0,episode(1,u=>[0,0,0,-3.1*u]),shutter=>{
      shutter.post(-3,0,16.7,19,.17,0xfac25c,M.light);
    });
  }

  function ushuaia(m) {
    const blue=0xbacfdb;
    m.turn([[-4,39,0x5698b8,0,0,.61],[3,37,0x9edbea,0,0,.62],
      [4.1,36,snow,0,0,.61]],m.n(21,13,9),M.ice,false);
    for(const [x,z,height,angle] of [[-21,0,9,.24],[0,-6,15,0],[20,1,10,-.27]]){
      const p=m.at(x,height,z,angle);
      for(const u of [-5.5,5.5])for(const v of [-3.6,3.6]){
        p.post(u,v,3-height,0,.49,0x485763,M.metal);
        if(m.mid)p.line([u,3-height,v],[-u,0,v],.23,0x485763);
      }
      p.box(0,0,0,16,1.3,12,0x4a5368,M.metal);
      p.box(0,4,0,15,7.6,10.5,0xc73c2a,M.paint);
      p.box(0,8.12,0,16,.91,11,blue,M.metal);
      p.box(0,8.73,0,16.12,.4,11,snow,M.snow);
      for(const a of [0,PI]){
        const face=p.at(0,0,0,a);
        face.panes(-1.6,2.41,5.34,10,3.88,4,1,ivory,M.paint);
        if(m.mid)face.panes(-1.6,2.71,5.38,9.7,3.14,4,1,0x274764,M.glass);
        face.box(5.1,2.93,5.29,2.61,4.7,.26,0xe4b652,M.paint);
      }
      if(m.near)p.ladder(5.1,5.87,4-height,.6);
    }
    for(const s of [-1,1]) {
      const path=[[s*6,17,-6],[s*14,13,0]];
      m.girder(path,4.4,4.86,0xd55335,M.paint);
      m.girder(path,4.51,1.96,0x364863,M.glass);
    }
    m.pivot(9,0,20,episode(2,u=>[.21*u,.13*u,0,1.74*u,-1.7*u,9.2*u]),slab=>{
      slab.turn([[-4,10,0x3371a2,0,0,.54],[3.3,9,0x9acae4,0,0,.53],
        [4,8,snow,0,0,.58]],m.n(11,7,5),M.ice,false);
    });
    const pole=m.at(6,0,-6);
    pole.post(0,0,23,29,.19,0x7b878d,M.metal);
    pole.box(-1.8,27.6,0,4,.93,.84,0xeb7632,M.flag);
    if(m.mid)for(let j=0;j<3;j++)pole.box(-.67-1.22*j,27.6,0,.52,.96,.85,snow,M.flag);
  }

  register({ aurora, glacier, polaris, ushuaia });


  // T03 • Basalt
  function volcano(m) {
    // All rim and slope contours derive from one volcano surface. Lava bands
    // sit on two sections of the same mesh so the channels cannot float.
    const n=m.n(60,40,24);
    const layers=[[94,-7],[89,5],[74,24],[54,48],[38,77],[29,99],[24,114],
      [20,115],[15,95],[11,85]];
    const rims=layers.map(([r,y],j)=>span(n,t=>{
      const a=TAU*t;
      const ridge=1+.069*sin(3*a)+.038*sin(7*a+.5*j);
      const notch=sin(5*a)*3+sin(2*a)*5-13*Math.max(0,cos(a-1.6))**17;
      return [cos(a)*r*ridge+6*y/126, y+(j>4?1:.32)*notch, sin(a)*r*ridge*.83];
    }));
    const rows=[0x3b2e37,0x42343b,0x543b38,0x372b34,0x493334,0x5d413a,0x3d292d,0xda4924,0x931c13];
    for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++) {
      const flow= j>=1&&j<=7&&(i===Math.round(n*(.13+.045*sin(j))) || i===Math.round(n*(.32-.042*cos(j*.8))));
      const color=flow ? 0xf9692a : rows[j];
      const shade = flow || j===7 ? color : mix(color,0x231e29,.11*(1+sin(i*4.12 + j*.7)));
      m.quad(rims[j][i],rims[j+1][i],rims[j+1][i+1],rims[j][i+1],shade,flow||j===7?M.lava:M.rock);
    }
    if(m.mid)for(let k=0;k<m.n(24,12,6);k++) {
      const t=k/m.n(24,12,6);
      if(t>.06&&t<.39)continue;
      const rift=rims.slice(1,7).map((row,i)=>{
        const [x,y,z]=row[Math.round(t*n)];
        return [x,y-1,z,1.3-i*.19];
      });
      m.tube(rift,4.2,k%2 ? 0x332732 : 0x382a30,M.rock,5);
    }
    for(const angle of [.13,.32]) {
      const stroke=rims.slice(1,8).map((row,i)=>{
        const j=i+1;
        const u=angle+(angle<.2?.045*sin(j):-.042*cos(j*.8));
        const [x,y,z]=row[Math.round(n*u)];
        return [x*1.013,y+1,z*1.019,.69+.45*sin(i*.49)];
      });
      m.tube(stroke,2.1,0xf75a1b,M.lava,6);
      if(m.near)m.tube(stroke.map(([x,y,z])=>[x,y+1,z+1.32]),.77,0xff9948,M.lava,5);
    }
    m.turn([[75,9,0xc63117,5,0],[86,14,0xff5922,5,0]],12,M.lava,false);
    if(m.mid)for(const d of [-1,1]) {
      // Ejecta describe a ballistic arc from the vent; the separate
      // external bomb lands in open water beyond the venue.
      m.pivot(5,79,0,episode(1,(u,p)=>[p*TAU,0,0,d*22*p,152*p*(1-p),28*p]),rock=>{
        rock.oval(0,0,0,4.1,3.8,4.12,0xff8538,M.lava,6);
        for(let i=1;i<6;i++)rock.oval(sin(i)*5,-3-i*2.7,cos(i)*4,1.3,2,1.46,0xffb335,M.lava,5);
      });
    }
    m.turn([[100,12,0x493035,1,-17],[116,9,0x4f393a,1,-18],[126,3,0x2f2530,-4,-16]],
      6,M.rock,false);
    if(m.mid)for(let i=0;i<m.n(24,12,4);i++){
      const a=TAU*i/m.n(24,12,4), x=69*cos(a),z=56*sin(a);
      m.turn([[-4,11,0x302636,x,z],[15,8,0x493640,x*.97,z*.97],
        [m.near?28+9*sin(i*1.4):31,3,0x392c32,x*.89,z*.89]],5,M.rock,false);
    }
  }

  function obsidian(m) {
    // Red-hot seams sink into the cooled dark glass during the quench.
    const veins=[];
    for(const s of [-1,1]) {
      const shards=[[[26,-5],[21,35],[0,49],[0,52]],[[32,-4],[29,30],[36,46]],[[17,-6],[13,33],[8,43]]];
      for(const [j,knots] of shards.entries()) {
        const points=knots.map(([x,y],k)=>[x*s,y,(j-1)*7, k===0?1.35:k===knots.length-1?.34:1]);
        m.tube(points,j===0?8.8:6.3,j===1?0x362b4a:0x242037,M.ice,m.n(6,5,4),[0,0,1]);
        const vein=points.map(([x,y,z,w])=>[x*.99,y,z+w*(j===0?8.51:6.14)]);
        veins.push([vein,j===0?0xcf3520:0xf65727]);
        if(m.mid)m.tube(points.map(([x,y,z])=>[x,y,z+4]),1.26,0x655575,M.glass,4,[0,0,1]);
      }
      for(let i=0;i<m.n(8,5,3);i++) {
        const x=s*(23+sin(i*1.7)*6),z=7+i*2.35;
        m.turn([[-5,5.23,0x342635,x,z],[5,4.1,0x3d3346,x+s,z],
          [13+6*sin(i*1.4),.53,0x61516b,x+4*s,z]],5,M.glass,false);
      }
    }
    m.pivot(0,0,0,episode(1,u=>[0,0,0,0,0,-4.7*u]),lava=>{
      for(const [vein,col] of veins)lava.tube(vein,.75,col,M.lava,5,[0,0,1]);
    });
    m.turn([[41,1.3,0xe64624,0,-6],[48,7.7,0x312944,0,-5],[56,1.35,0x615475,0,-6]],6,M.glass,false);
  }

  function vanuatu(m) {
    const n=m.n(21,15,9);
    for(let i=0;i<n;i++){
      const t=i/(n-1), angle=(t-.5)*PI*.86;
      const x=35*sin(angle), z=-24*cos(angle), h=12+26*abs(sin(t*PI*1.4)) + 5*cos(24*t);
      const r=3+28/n;
      m.post(x,z,-5,h,r,0x3b3238,M.rock,r*.88,6);
      m.post(x,z,h-.9,h+.45,r*.92,0xb35a34,M.rock,r*.91,6);
      m.post(x,z,h+.45,h+.55,r*.57,0xff7432,M.lava,r*.61,6);
      if(m.mid)m.line([x-.74,1,z+r],[x-.56,h-1,z+.85*r],.17,0x9c5e40,M.rock);
    }
    for(const [x,h] of [[-21,31],[-6,51],[11,25],[24,40]]) {
      const geyser=m.at(x,0,x<0?4:9);
      geyser.post(0,0,-4,4.8,5,0x473535,M.rock,3.8,6);
      geyser.pivot(0,4,0,episode(1,u=>[0,0,0,0,0,0,.64+.36*u]),spray=>{
        const flow=spray.at(0,-4,0);
        flow.turn([[4,2.8,0x8ddcec],[h*.52,1.61,0xb6ebf0,-.8,0],[h-3,1.91,snow,-2,0],
          [h,.58,snow,-2.74,0]],m.n(9,7,5),M.falls);
        if(m.mid)for(const s of [-1,1]) {
          const stream=span(m.n(16,9,6),t=>[8*t*s-.66,4.3+(h-6)*sin(t*PI),1.2*sin(t*7),1-t*.87]);
          flow.tube(stream,.57,0xd3f7f8,M.falls,4);
        }
      });
    }
    const house=m.at(2,0,21);
    house.post(0,0,-3,2,11,0x625345,M.rock,10,9);
    house.box(0,4.6,0,13,5.6,8.5,teak,M.wood);
    house.at(0,7.4,0).roof(16.6,8.4,12,ochre,M.wood,.62);
    if(m.mid)house.panes(0,2.3,4.32,11,4,5,1,0x35222b,M.wood);
  }

  function reunion(m) {
    // Two cut shells meet above a live vaulted passage. Build the soffit
    // and both rims from the same boundary to avoid a plugged rear portal.
    const n=m.n(21,14,9);
    const mouth=m.n(6,4,3);
    const levels=span(mouth,t=>.34*sin(t*PI*.5));
    const heights=levels.concat(span(m.n(8,6,4),t=>.34+.66*t).slice(1));
    for (const q of [0,1]){
      const flank=m.at(0,0,0,q*PI);
      const skin=(t,u)=>{
        const r=(1-t)*43+3;
        const cut=t>=.34?0:12.4*Math.sqrt(1-(t/.34)**2);
        const angle=(u*2-1)*Math.acos(cut/r);
        return [r*cos(angle),-3+55*sin(t*PI*.5)+cos(angle*7)*(1-t)*3,.81*r*sin(angle)];
      };
      const plates=[];
      for(let j=0;j<heights.length-1;j++){
        const t=heights[j],v=heights[j+1];
        for(let i=0;i<n;i++){
          const a=i/n,b=(i+1)/n;
          // Fractured dark glass over a second incandescent shell.
          const window=(i+3*j+q)%7===0;
          const shell=[skin(t,a),skin(v,a),skin(v,b),skin(t,b)];
          const crack=m.mid&&!window&&t>.24&&t<.84&&i===Math.floor(n*.61+sin(25*t)*1.3);
          if(crack)plates.push(shell);
          else if(!window)flank.quad(...shell,(i+j)%3===0?0x473849:0x302b3b,M.glass);
          if(window||crack||m.near)flank.quad(...shell.map(([x,y,z])=>[x*.96,y*.97,z*.96]),0xed5021,M.lava);
        }
        if(j>=mouth)continue;
        flank.quad(skin(t,0),skin(t,1),skin(v,1),skin(v,0),0x39263d,M.rock);
      }
      if(plates.length)flank.pivot(0,0,0,episode(2,u=>[.077*u,0,0,2.6*u,-3.3*u]),fracture=>{
        for(const panel of plates)fracture.quad(...panel,0x432d3b,M.glass);
      });
      for(const side of [0,1]){
        const lip=levels.map(t=>skin(t,side));
        flank.tube(lip,1.81,0x443146,M.rock,6);
        flank.tube(lip.map(([x,y,z])=>[x,y,z+(side?1:-1)*1.6]),.54,0xff6823,M.lava,4);
      }
      for(let j=0;j<4;j++){
        const seam=heights.map(t=>skin(t,(j+.51)/4+.048*sin(t*17+j+q)));
        flank.tube(seam,.61,0xfa6529,M.lava,5);
        if(m.near)flank.tube(seam.map(([x,y,z])=>[x+.12,y+.29,z]),.28,0xffad59,M.lava,4);
      }
      if(m.mid)for(const z of [-17,0,17]){
        const rib=levels.map(t=>[...skin(t,1).slice(0,2),z]);
        flank.tube(rib,.89,0x894435,M.rock,5);
      }
    }
    m.post(0,0,50.6,53,4.5,0x3a2a3c,M.rock,2.7,7);
  }

  register({ volcano, obsidian, vanuatu, reunion });


  // T04 • Bridges and water streets
  function harbor(m) {
    // Faced in limestone below, with a timber market over the large span.
    const stone=0xeedcca, dark=0x613a28;
    m.at(0,4.2,0).arch(32,7.8,11,2.4,stone);
    for(const s of [-1,1]) {
      m.box(s*18,5,0,4,18.8,11,stone,M.rock);
      m.at(s*28,4.2,0).arch(16,6.1,11,4.1,stone);
      m.box(s*38,5,0,4,18.8,11,stone,M.rock);
      for(const x of [18,38]) {
        m.box(s*x,.61,0,5.1,4,12.4,0xa18e7c,M.rock);
        m.box(s*x,4,0,4.56,1,11.67,0xd7bba1,M.rock);
      }
    }
    m.box(0,14.61,0,81,1.3,14,0x8c5841,M.wood);
    for(let i=0;i<3;i++){
      const store=m.at((i-1)*25,15.2,0);
      const h=i===1 ? 8.3 : 6.1, accent=[0xa64032,0xc17e28,0x236e74][i];
      store.box(0,1.1,0,23,2.2,10,dark,M.wood);
      store.box(0,h,0,23,1.8,10,0x75452c,M.wood);
      for(const s of [-1,1]){
        const face=store.at(0,0,0,s===1?0:PI);
        for(let j=0;j<=4;j++) face.box(j*5.61-11.21,h/2,4.7,.58,h,.61,dark,M.wood);
        if(m.mid) {
          face.box(0,2.1,5,23,.39,1.8,0xdaaa66,M.wood);
          // Roll-up shutters under the three awnings, on both elevations.
          face.pivot(0,h-1,4.93,episode(1,u=>[0,0,0,0,0,0,1-.94*u]),slats=>{
            const drop=h-4;
            for(let j=0;j<4;j++) {
              const x=j*5.61-8.41;
              slats.box(x,-drop/2,0,4.95,drop,.21,accent,M.wood);
              for(let k=1;k<5;k++)slats.box(x,-drop*k/5,.13,4.94,.09,.08,teak,M.wood);
            }
          });
          for(let j=0;j<7;j++){
            const l=j*3-10.5,r=l+3;
            face.quad([l,h,5], [l,h-1.6,8.2], [r,h-1.6,8.2], [r,h,5], j%2?ivory:accent,M.fabric);
            face.box((l+r)*.5,h-2.1,8.14,3,1,.15,j%2?ivory:accent,M.fabric);
          }
          if(m.near) for(let j=-3;j<=3;j++){
            const x=j*2.7;
            face.post(x,5.25,2.21,2.84,.67,teak,M.wood,.89,7);
            face.oval(x,2.84,5.25,.78,.26,.56,j%2?0xaac24e:0xdc6937,M.leaf,6);
          }
        }
      }
      store.at(0,h+.84,0).roof(25.24,3.54,12,0xa64129,M.paint,.7);
    }
    m.post(0,0,26.8,28,.39,ochre,M.metal);
  }

  function mills(m) {
    m.at(0,4,0).arch(22,4.5,8,1.4,0x8c5440);
    for(const s of [-1,1]) {
      const house=m.at(s*22,0,-1);
      const wood = s>0?0x543927:0x805939;
      house.box(0,3.29,0,22,14.32,14,0xc99564,M.rock);
      house.box(0,15.35,0,22.64,10.18,15,0xead8b4,M.wood);
      house.at(0,20,0).roof(24,5.6,17,0x7d3527,M.paint,.76);
      house.box(5.5,22,-3,2.6,10,3.4,0x8c5440,M.rock);
      for(const a of [0,PI]){
        const face=house.at(0,0,0,a);
        face.panes(0,13,7.56,20,5,4,1);
        for(let i=-2;i<=2;i++)face.box(i*5.35,15.4,7.62,.39,10,.37,wood,M.wood);
        if(m.mid) {
          face.box(0,18.74,7.64,22,.48,.41,wood,M.wood);
          for(let i=-2;i<2;i++){
            const x=i*5.35;
            face.girder([[x,13,7.7],[x+5.35,10.61,7.7]],.33,.4,wood,M.wood);
          }
        }
      }
      house.line([0,5,6],[0,5,12],.68,wood,M.wood);
      house.pivot(0,5,10,episode(1,(u,p,t)=>[0,0,(t*.32-p*TAU)*s]),wheel=>{
        const count=wheel.n(20,14,10);
        for(const z of [-1.4,1.4]){
          wheel.ring(0,0,z,7,7,.54,wood,M.wood);
          for(let i=0;i<8;i++){
            const a=i*TAU/8;
            wheel.line([0,0,z],[7*cos(a),7*sin(a),z],.35,0x916942,M.wood);
          }
        }
        for(let i=0;i<count;i++){
          const a=i*TAU/count;
          wheel.line([7.47*cos(a),7.47*sin(a),-1.9],[7.47*cos(a),7.47*sin(a),1.9],.57,0x995435,M.wood);
        }
        wheel.line([0,0,-1.9],[0,0,1.9],1.2,0x483129,M.metal);
      });
    }
  }

  function mykonos(m) {
    m.petals(0,2.1,-13,11,15,1,[0xe4496b,0xffccb9,0xc4327e]);
    // Lean, round Cycladic towers, woven conical roofs and lateen cloth.
    for(let i=-2;i<=2;i++){
      const a=i*.57, p=m.at(sin(a)*37,0,15-34*cos(a),-.21*i);
      const h=i===0?22:14+abs(i);
      p.post(0,0,-4,2,8.1,0xb7af9a,M.rock,7.27,8);
      p.post(0,0,2,h,5.9,snow,M.matte,4.4,m.n(18,12,8));
      p.post(0,0,h,h+5,5.3,0xba7b42,M.wood,.3,12);
      p.box(0,4.2,5.68,1.9,4.1,.42,0x235bb3,M.paint);
      p.line([0,h-2.1,4],[0,h-2.1,7],.52,teak,M.wood);
      const radius=i===0 ? 12.1:8.7;
      p.pivot(0,h-2.1,6.84,t=>[0,0,t*(.31+i*.014)],rotor=>{
        for(let j=0;j<8;j++){
          const a=j*PI*.25,b=a-.53;
          const tip=[radius*cos(a), radius*sin(a),0];
          rotor.line([0,0,0],tip,.14,teak,M.wood,.076);
          rotor.tri([1.54*cos(a),1.54*sin(a),0],tip,[.78*radius*cos(b),.78*radius*sin(b),.41],
            j%2?0xf9dfaf:ivory,M.fabric);
        }
        rotor.line([0,0,-.7],[0,0,.71],.57,0x1e4d7b,M.paint);
      });
      if(m.mid)for(let k=0;k<4;k++){
        const w=p.at(0,0,0,k*PI*.5);
        w.box(0,h*.56,5.09,1.45,2.18,.44,0x22589b,M.paint);
        if(m.near)w.panes(0,h*.56-.82,5.34,1.29,1.64,2,2,0xacc9dc);
      }
    }
  }

  function curacao(m) {
    const colors=[0xd75a43,0xf5c458,0x65bcb9,0xf3a59b,0x6ab8d1,0xf0af42];
    for(let i=0;i<6;i++) {
      const side=i<3?-1:1, x=side*7.7+(i-2.5)*11.3;
      const p=m.at(x,0,1.6*cos(i*2.1));
      const h=[18,21,17,23,16,19][i], c=colors[i];
      p.box(0,.1,0,11.3,4.1,14.3,0x2d4d5b,M.metal);
      p.box(0,h/2+1.5,0,10.89,h,10,c,M.matte);
      p.at(0,h+1.36,0,PI/2).roof(11,5.3,11.12,0xb84b35,M.paint,.85);
      for(const s of [-1,1]){
        const f=p.at(0,0,0,s===1 ? 0 : PI);
        for(const [dy,w] of [[1,11],[3.1,7.6],[5.3,4.2]]){
          f.box(0,h+dy,5,w,2.5,.4,c,M.paint);
          f.box(0,h+dy+1.07,5,w+.52,.42,.67,snow,M.paint);
        }
        f.panes(0,3,5.09,9,h-2.7,3,4,0x1d5262);
        if(m.mid&&s>0)f.pivot(0,0,0,episode(2,u=>[0,0,0,0,0,u*.21]),lights=>{
          lights.panes(0,3,4.94,9,h-2.7,3,4,0xffcc79,M.light);
        });
        if(m.mid) {
          for(const j of [1,2,3])f.box(0,3+j*(h-2.7)/4,5.18,10.8,.4,.46,ivory,M.matte);
          for(const x of [-5,5])f.box(x,h*.5+1,5.33,.56,h,.42,snow,M.paint);
          f.oval(0,h+3.1,5.21,1.09,1.09,.27,0x275468,M.glass);
        }
      }
      if(i===3)p.post(0,5,h+6.3,31,.2,snow,M.metal);
    }
  }

  function lisbon(m) {
    const stone=0xe1b783;
    for(const [bottom,h,count,spanWidth] of [[-4,17,4,23],[16,34,8,11.5]]) {
      const w=count===4?4:2.6, spring=h-(count===4?10.3:6.7);
      const depth=count===4 ? 12 : 9.7;
      for(let j=0;j<=count;j++) {
        const x=(j-count*.5)*spanWidth;
        const p=m.at(x,0,0);
        p.box(0,(h+bottom)/2,0,w,h-bottom,depth,stone,M.rock);
        p.box(0,spring,0,w+.57,.8,depth+.78,ivory,M.rock);
        if(j<count)p.at(spanWidth*.5,spring,0).arch(spanWidth-w,h-spring-1.6,depth,1.6,stone);
        if(m.near)for(const z of [-1,1])p.box(0,h-1,z*depth*.5,w,.84,.21,0x295a8f,M.paint);
      }
      m.box(0,h,0,96.4,1.6,depth+1,ivory,M.rock);
    }
    for(const z of [-1.2,1.2])m.box(0,35,z,96,.31,.41,0x555460,M.metal);
    for(const x of [-46,-23,0,23,46])m.post(x,-3.3,34,44,.18,0x3c5459,M.metal);
    m.box(0,43.84,-3.3,92,.18,.19,0x2e414a,M.metal);
    m.pivot(0,35.6,0,episode(1,(u,p,t)=>[0,0,0,35*sin(t*.16+.67*u)]),tram=>{
      tram.box(0,2.24,0,16.3,4,5.12,0xf6af21,M.paint);
      tram.box(0,.39,0,16.6,.67,5.43,0x9b3d25,M.metal);
      tram.box(0,4.36,0,17,.47,5.7,ivory,M.paint);
      for(const a of [0,PI])tram.at(0,0,0,a).panes(0,1.67,2.61,16,2.6,7,1);
      tram.line([-4,4.62,0],[.4,8,-3.22],.18,0x526266);
      if(m.mid){
        for(const x of [-5,5])tram.line([x,-.06,-2.62],[x,-.06,2.62],.6,0x353942);
        for(const x of [-8.19,8.19])tram.box(x,2.9,0,.21,1.8,4.1,0x345164,M.glass);
        tram.line([4,4.62,0],[.4,8,-3.22],.18,0x526266);
      }
    });
  }

  register({ harbor, mills, mykonos, curacao, lisbon });

})();
