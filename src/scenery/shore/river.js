(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { TAU, M, stream, tint } = k;
  const { ashlar, turf, brick, stucco, elm, adult, terrace, both, slate, face } = k.shore;

  // Terrain is the envelope of the whole circuit swept by a disk. Rays
  // through the infield give both banks, even where an offset centreline
  // would fold over itself and cut off the inside of a bend.
  function bank(world,side,n) {
    const {center, samples, waterWidth} = world, gap = waterWidth+6.35;
    return Array.from({length:n},(_,i)=>{
      const a = -side * i * TAU/n, x=Math.sin(a), z=Math.cos(a);
      let edge = side>0 ? 0 : Infinity;
      for(const f of samples){
        const dx=f.x-center.x, dz=f.z-center.z;
        const along=dx*x+dz*z, cross=dx*z-dz*x;
        if(along<=0 || Math.abs(cross)>gap)continue;
        const reach=along+side*Math.sqrt(gap*gap-cross*cross);
        edge=side>0?Math.max(edge,reach):Math.min(edge,reach);
      }
      return (d,y)=>[center.x+x*(edge+d*side),y,center.z+z*(edge+d*side)];
    });
  }

  function run(m,points,far,near,c,mat) {
    const [z,y]=near,[z2,y2]=far;
    for(let i=0;i<points.length;i++){
      const a=points[i], b=points[(i+1)%points.length];
      m.quad(a(z,y),b(z,y),b(z2,y2),a(z2,y2),c,mat);
    }
  }

  // Set a local frame between two survey stations. Its positive Z axis
  // always points at the channel, so benches and façades face the rider.
  function frame(m,a,b){
    const x=b[0]-a[0],z=b[2]-a[2];
    return m.at((a[0]+b[0])/2,a[1],(a[2]+b[2])/2,Math.atan2(-z,x));
  }

  function light(m,h,sweep=1.64) {
    const base=0x46525c, cap=0x26373e;
    m.rod([0,0,0],[0,h-.6,0],.105,.056,base,M.metal,6);
    m.rod([0,-.17,0],[0,.7,0],.17,.145,cap,M.metal,7,true);
    m.rod([0,h-.64,0],[0,h,sweep*.42],.078,.065,base,M.metal,6);
    m.rod([0,h,sweep*.42],[0,h,sweep],.067,.044,base,M.metal,6);
    m.box(0,h,sweep,.38,.16,.82,cap);
    m.box(0,h-.096,sweep,.28,.047,.7,0xffdb94,M.light);
  }

  function seat(m) {
    for(const s of both){
      m.box(s*.84,.24,0,.104,.48,.56,slate,M.metal);
      m.box(s*.84,.66,-.24,.104,.61,.09,slate,M.metal);
    }
    for(let j=0;j<3;j++){
      m.box(0,.477,-.177+j*.18,2.18,.065,.158,0xb3794d,M.wood);
      m.box(0,.665+j*.124,-.18,2.18,.106,.064,0xa36e46,M.wood);
    }
  }

  function car(m,c) {
    const rubber=0x1c242c, glass=0x214561;
    m.box(0,.62,0,1.81,.68,4.4,c,M.paint);
    const loop=(y,w,a,b,col)=>[[w,y,a,col],[w,y,b,col],[-w,y,b,col],[-w,y,a,col]];
    const top=loop(1.54,.706,-1.19,.67,c);
    m.skin([loop(.95,.884,-1.74,1.42,glass),top],M.glass,false);
    m.cap(top,[0,1.59,0,c],M.paint);
    for(const s of both){
      for(const z of [-1.4,1.44])m.rod([s*.798,.35,z],[s*.974,.35,z],.342,.34,rubber,M.matte,8,true);
      m.box(s*.607,.758,2.21,.47,.12,.038,0xffefd7,M.light);
      m.box(s*.605,.776,-2.21,.48,.19,.04,0xcb2526,M.paint);
    }
  }

  function stairs(m,w,h,d) {
    const n=Math.ceil(h/.19);
    for(let j=0;j<n;j++){
      const y=j*h/n,z=-d*j/n;
      face(m,0,y+.51*h/n,z,w,h/n+.023,0x948e82);
      m.quad([-w/2,y+h/n,z],[w/2,y+h/n,z],[w/2,y+h/n,z-d/n],[-w/2,y+h/n,z-d/n],0xd4c9b8,ashlar);
    }
    for(const s of both) {
      const x=s*(w/2-.16);
      for(let j=0;j<=4;j++)m.rod([x,h*j/4,-d*j/4],[x,h*j/4+1,-d*j/4],.042,.042,slate,M.metal,5);
      m.rod([x,1,0],[x,1+h,-d],.069,.069,slate,M.metal,6,true);
    }
  }

  const leaves=[0x759234,0x4c772e,0x859e48,0x40662e,0x345f32,0x678234];
  const walls=[0xffe6bc,0xeeb38d,0xffdda2,0xffffea,0xe9c69e,0xdbdba9,0xf5ebca];
  const roof=[0xa7422b,0xcb5835,0xa84b32,0x923a29,0xac5a3f,0x57595a];
  const paints=[0x9ea9ac,0x374658,0x842b26,0x315579,0xeee9df,0x2a2a3a];
  const pick=(q,arr)=>arr[Math.floor(q(0,arr.length))];
  const coat=[0xc54929,0x245592,0xdea02d,0xf3e7d8,0x1c363c,0x547950];
  const low=1.34, high=5.26;

  function walk(world,side,opts) {
    const m=world.base,q=stream(world.seed+side*55413),outer=side>0;
    const points=bank(world,side,outer?173:72);
    const planted=opts.plant?.(world,points,side) ?? new Set();
    // Dry pavement and retaining blocks. On the high side a grassed slope
    // leads to a tree-lined cycleway, traffic and the first inhabited row.
    const profile=[
      [0,-5],[0,.53,0x655f59,ashlar],[0,1.17,0x9e9589,ashlar],[-.11,1.18,0x766f64],
      [-.11,low,0xe1d6c6],[.51,low,0xe7d9c8],[.54,low-.04,0x776a62],
      [4.67,low-.04,0xc0b29e,ashlar],[5.3,low+.09,0x7d8f41,turf],
      [11.4,4.67,0x8caa4d,turf],[13.2,high,0x79a048,turf],
      [16.4,high,0x9e6d55,brick],[19,high,0xc5b9a2,ashlar],
      [19,high-.17,0x847b71],[22.75,high-.17,0x545a61],
      [22.91,high-.17,0xf7ecda],[26.8,high-.17,0x545a61],
      [26.8,high,0xb1a697],[30.4,high,0xd4c7af,ashlar],[outer?55:33,high,0x749842,turf],
    ];
    for(let i=1;i<profile.length;i++)run(m,points,profile[i],profile[i-1],profile[i][2],profile[i][3]);
    if(outer)run(m,points,[157,high+3],profile.at(-1),0x6d8b46,turf);
    else for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length;
      m.tri(points[i](33,high),points[j](33,high),[world.center.x,high,world.center.z],0x709640,turf);
    }

    for(let i=0;i<points.length;i++){
      const at=(d,h)=>frame(m,points[i](d,h),points[(i+1)%points.length](d,h));
      const f=at(2.6,low-.04),x=f.x,z=f.z;
      const under=opts.bridge?.(x,z);
      const a=points[i](1,0),b=points[(i+1)%points.length](1,0);
      if(Math.hypot(a[0]-b[0],a[2]-b[2])<2)continue;
      if(i%2===0)world.circle(at(1.2,0),2.26);
      if(i%4===0&&!under)light(at(17.81,high),6.55);
      if(i%5===1&&!under)elm(at(12.96,5.04),q,q(6.7,10.6),q(2.19,3.8),pick(q,leaves),1);
      if(i%8===1&&!under){
        seat(f.at(0,0,-1.27));
        if(i%3)adult(f.at(-1.5,0,-.34,q(-1.2,1.2)),1.71,pick(q,coat));
      }
      if(i%5===2 || i%11===1) {
        adult(f.at(.14,0,.6,1.45),1.78,pick(q,coat),slate,1);
        adult(f.at(-.51,0,-.18,1.64),1.62,pick(q,coat),slate,-1);
      }
      if(i%9===5&&!under)car(at(i%2?20.86:24.83,high-.17).at(0,0,0,i%2?TAU/4:-TAU/4),pick(q,paints));
      if(i%19===4&&outer&&!under&&!planted.has(i)) {
        // Follow the actual grade including the radial expansion on bends.
        const p=points[i](4.1,low),r=points[i](13.7,high);
        stairs(m.at(...p,Math.atan2(p[0]-r[0],p[2]-r[2])),4.2,high-low+.046,9.6);
      }
      if(i%3===0&&!under&&!planted.has(i)) {
        const c=at(4.78,low+.064);
        c.box(0,.18,0,1.6,.34,.64,0x706659,ashlar);
        c.box(0,.43,0,1.43,.27,.54,0x487534,M.leaf);
        for(let l=-1;l<=1;l++)c.box(l*.38,.59,0,.29,.15,.37,i%2?0xec8470:0xffdc92,M.leaf);
      }
    }
  }

  // Occupied circles are tested against the complete waterway and against
  // each other. A town block must never fill a hairpin or a river bend.
  function neighborhoods(world,{blocks=1,tall,skip}={}) {
    const q=stream(world.seed+1201);
    for(let ring=0;ring<2;ring++){
      for(let d=ring*13;d<world.track.length;d+=q(12,19)){
        const w=q(12.7,20),r=Math.hypot(w/2,6.6);
        const f=world.frame(d).at(world.outside*(world.waterWidth+48+ring*27),0,0,-world.outside*TAU/4);
        if(skip?.(f)||!world.available(f,r)||q()>=blocks)continue;
        world.occupy(f,r,1);
        terrace(f.at(0,high-.42,0,q(-.09,.09)),q,w,Math.floor(q(2.76,4.9+ring)),pick(q,walls),pick(q,roof),ring?0:1);
      }
    }
    for(let i=0;i<155;i++){
      const side=i%4?world.outside:-world.outside,f=world.frame(q(0,world.track.length));
      const m=f.at(side*(world.waterWidth+q(39,side===world.outside?82:55)),high-.5,0);
      if(!world.available(m,2.44))continue;
      world.occupy(m,2.44,.72);
      elm(m,q,q(7,15),q(2.6,4.6),pick(q,leaves),i<60?1:0);
    }
    for(let i=0;i<88;i++){
      const a=i/88*TAU;
      let edge=0;
      for(const f of world.samples)edge=Math.max(edge,(f.x-world.center.x)*Math.sin(a)+(f.z-world.center.z)*Math.cos(a));
      const r=edge+world.waterWidth+q(88,121),m=world.center.at(Math.sin(a)*r,0,Math.cos(a)*r,a+Math.PI);
      const w=q(14,26),h=q(9,18);
      if(tall?.(m,i,q))continue;
      m.box(0,h/2,0,w,h,14,pick(q,walls),stucco);
      hipRoof(m,w,h,pick(q,roof));
      for(let j=0;j<4;j++)for(let y=5;y<h-1;y+=3.4)
        face(m,(j-1.5)*.216*w,y,7.035,1.6,1.97,0x304657);
    }
  }

  function hipRoof(m,w,h,c) {
    k.shore.hip(m,0,h,0,w+.57,14.61,4,3,c);
    m.box(w*.35,h+3.4,0,1.5,3.46,1.28,0x854d3d,brick);
  }
  function promenade(world,points,m) {
    // Match the straightest surveyed piece of quay nearest a landmark.
    let first=Infinity,index=0;
    for(let i=0;i<points.length;i++){
      const p=points[i](2,0),d=Math.hypot(m.x-p[0],m.z-p[2]);
      if(d<first){first=d;index=i}
    }
    const p=(j,d,y)=>points[(index+j+points.length)%points.length](d,y);
    return (d=2,y=low)=>frame(world.base,p(-1,d,y),p(1,d,y));
  }

  function landing(world,m,q,n=2){
    // Floating timber walk, parallel to the bank, well outside the race line.
    const deck=world.move(m,t=>[0,.21,.067*Math.sin(t*.57),0],{length:2.13,beam:7*n,draft:.18});
    const half=3.5*n;
    deck.box(0,.14,0,2*half,.43,2.1,0x293d48);
    for(let j=0;j<n*22;j++)deck.box((j+.5)*7/22-half,.38,0,.303,.125,2.25,
      tint(0xac7651,q(.84,1.11)),M.wood);
    for(const s of both){
      deck.box(0,.17,s*1.092,2*half,.134,.116,0x92663d,M.wood);
      for(let j=0;j<=n;j++){
        const x=(j*7-half)*.954;
        m.rod([x,-1.47,s*1.29],[x,1.92,s*1.29],.154,.128,0x513b2c,M.wood,7,true);
        m.rod([x,1.72,s*1.29],[x,1.86,s*1.29],.138,.134,0xeeece6,M.paint,7,true);
      }
    }
    for(let j=0;j<n;j++){
      const x=j*7+3.5-half;
      adult(deck.at(x,.46,.45,q(-.9,.9)),1.78,pick(q,coat));
      deck.box(x+1.67,.67,.19,.68,.46,.53,0x477576,M.paint);
      deck.box(x+1.67,.93,.19,.724,.129,.563,0xf2f2eb,M.paint);
    }
    for(const s of both) {
      const x=s*.86;
      m.rod([x,.72,-1.12],[x,1.47,-4.76],.103,.094,slate,M.metal,5);
      m.rod([x,1.61,-1.12],[x,2.36,-4.76],.042,.042,slate,M.metal,5);
      for(let i=0;i<=3;i++)m.rod([x,.72+.25*i,-1.12-1.21*i],[x,1.61+.25*i,-1.12-1.21*i],
        .045,.045,slate,M.metal,5);
    }
    for(let j=0;j<13;j++){
      const y=.72+j*.058,z=-1.12-j*.28;
      m.box(0,y,z,1.73,.11,.265,0xb18a61,M.wood);
    }
  }

  function riverside(world,options={}) {
    for(const side of both)walk(world,side,options);
  }
  Object.assign(k.shore,{promenade,landing,bank,frame,run,riverside,neighborhoods,seat,light,car,stairs,pick,leaves,paints,coat,low,high});
})();
