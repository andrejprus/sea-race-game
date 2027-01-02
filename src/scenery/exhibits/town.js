(() => {
  "use strict";
  const X = SeaRace.sceneryKit.exhibits, define = X.library("town");
  const { TAU, M, C, tint, both, moving, line, arc, oval, stone, plinth,
    person, windows, pennant, cargo, truss, lights, car } = X;
  const { sin, cos, PI, atan2 } = Math;

  function tower(m, lod, w, h, glass, masonry, floors, skew = 0) {
    for(let i=0;i<floors;i++){
      const y=h*i/floors,u=skew*i/floors;
      const level=m.at(u,y,0);
      level.box(0,.41*h/floors,0,w,h*.86/floors,w*.82,glass,M.glass);
      level.box(0,.911*h/floors,0,w+.57,h*.19/floors,w*.82+.41,masonry,M.rock);
      for(const sign of both) {
        level.box(sign*w*.48,.46*h/floors,0,.63,h/floors,w*.83,masonry,M.rock);
        if (!lod) for(let j=-2;j<=2;j++) {
          const lit = (i+j*3)%7===0;
          level.box(j*w*.167,.46*h/floors,w*.41*sign,lit?1.09:.146,.812*h/floors,
            .122,lit?C.lamp:C.steel,lit?M.light:M.metal);
        }
      }
    }
    return m.at(skew,h,0);
  }

  // A collapsed office ramp links the marked submerged street to the
  // exposed lobby. All ribbons and handrails interpolate the very same
  // broken grade, including the point where it cuts the waterline.
  function drownedAccess(m,lod) {
    const stations=[[-11.7,-4.23],[-7.6,-4.23],[-4.6,-3.47],[3.6,.47],[5.3,.85],[11.68,.85]];
    function grade(x) {
      for(let j=1;j<stations.length;j++) {
        const [u,h]=stations[j-1], [v,r]=stations[j];
        if(x<=v)return h+(r-h)*(x-u)/(v-u);
      }
      return stations.at(-1)[1];
    }
    function band(z,w,y,color,mat,start=-11.7,end=11.68) {
      for(let j=1;j<stations.length;j++) {
        const left=Math.max(stations[j-1][0],start),right=Math.min(stations[j][0],end);
        if(left>=right)continue;
        const a=grade(left)+y,b=grade(right)+y;
        m.quad([left,a,z+w],[right,b,z+w],[right,b,z],[left,a,z],color,mat);
      }
    }
    band(-2.85,5.7,0,0x40525c,M.rock);
    for(let i=0;i<7;i++)band(-.069,.138,.027,C.white,M.paint,i*3.4-11.31,i*3.4-9.23);
    for(const s of both) {
      band(2.48*s-.038,.076,.027,C.gold,M.paint);
      const edge=2.85*s;
      for(let j=1;j<stations.length;j++) {
        const [x,a]=stations[j-1], [u,b]=stations[j];
        m.quad([x,a,edge],[x,a-.54,edge],[u,b-.54,edge],[u,b,edge],C.concrete,M.rock);
        m.quad([x,a-.54,edge],[x,a-.88,edge],[u,b-.88,edge],[u,b-.54,edge],C.rust,M.metal);
      }
      for(const x of [-10.3,-4.6,3.6,9.15]) {
        const h=grade(x),f=m.at(x,h,1.96*s);
        f.rod([0,-9.6-h,0],[0,-.52,0],.47,.43,C.concrete,M.rock,lod?5:7,true);
        f.box(0,-.51,0,1.01,.57,1.29,C.iron,M.metal);
      }
      if(s>0 || !lod) {
        const rail=stations.slice(s>0?1:0).map(([x,y])=>[x,y+.77,s*2.71]);
        line(m,rail,.074,C.cream,M.metal);
        for(const [x,y,z] of rail)m.rod([x,y-.78,z],[x,y,z],.081,.063,C.rust,M.metal,4);
        if(!lod)for(let k=-6;k<11;k+=2) {
          const y=grade(k);
          m.rod([k,y,2.71*s],[k,y+.79,2.71*s],.046,.044,C.steel,M.metal,4);
        }
      }
    }
    for(const end of [-11.7,11.68])m.box(end,grade(end)-.437,0,.027,.88,5.7,C.iron,M.metal);
    car(m.at(8.81,.86,1.17,-PI*.5),lod,0xffbd36);
    lights(m.at(5.96,.85,-2.36,PI*.5),lod,false);
    if(lod<2)for(let j=0;j<4;j++) {
      const x=-11.46+.47*j;
      m.rod([x,-4.47,1.96],[x+.56,-4.19+sin(j)*.25,2.64],.097,.058,C.rust,M.metal,5,true);
      m.box(-10.22,-4.19,.47*j-1.83,1.42,.022,.21,C.white,M.paint);
    }
  }

  define("half-sunk-skyscraper","shore",17.75,44.5,"static",(m,{lod})=>{
    drownedAccess(m.at(0,0,9.61),lod);
    const roof=tower(m.at(0,-11,0),lod,15.26,47.87,0x346170,0xa69b85,14,-4.24);
    m.box(-1.22,.63,0,15.95,.435,13.27,0x525d42,M.rock);
    for(const s of both) {
      m.box(-.07+8.7*s,1.31,-.85,3.8,13.2,9.3,C.concrete,M.rock);
      windows(m.at(-.07+8.7*s,.1,3.82),4.47,6.6,4,2,C.navy,C.steel,lod);
      if(!lod) m.at(-.07+8.7*s,0,3.96).ladder(0,.21,-.57,8.06);
    }
    roof.box(1.59,1.72,-1.12,5.6,3.61,4.14,C.iron,M.metal);
    roof.rod([1.66,3.24,-1],[1.66,7,-1],.21,.09,C.white,M.metal);
    roof.box(1.66,7.17,-1,.37,.31,.37,C.orange,M.light);
    for(const s of both) truss(roof,[-6.98,0,5.61*s],[6.71,0,5.61*s],2.42,0,lod?5:12,.173,C.rust);
    if(!lod) {
      for(let i=0;i<5;i++) {
        const c=roof.at(3.1-i*1.95,.37,4.98,PI*.5);
        c.rod([0,0,0],[.4,1+sin(i)*.67,.26],.095,.071,C.rust,M.metal);
      }
    }
  });

  Object.assign(X,{tower});

  define("cafe","shore",11.92,8.17,"static",(m,{lod})=>{
    const f=plinth(m,11.31,7.17,.92,C.sand,M.rock,lod?8:12);
    f.box(0,2.25,-2.14,12.41,4.52,4.83,0xd38762,M.rock);
    f.box(0,4.58,-2.14,13.07,.23,5.17,C.cream,M.rock);
    f.box(-3.16,5.16,-2.24,1.02,1.81,1.07,C.brick,M.rock);
    for(const s of both) {
      f.rod([6*s,0,2.21],[6*s,3.54,2.21],.11,.1,C.timber,M.wood,5);
      windows(f.at(3.38*s,0,.285),4.8,3.49,5,1,C.navy,C.cream,lod);
    }
    X.canopy(f.at(0,3.4,1.79),12.71,4.18,lod,0x337f7d);
    for(let i=-1;i<=1;i++) X.table(f.at(4*i,0,2.36),lod,.66);
    if(lod<2)person(f.at(-1.41,0,1.26),lod,C.cream,{cap:C.red});
  });

  // Twin leaves hinge at fixed supports. Counterweights move on the
  // opposite side of each axle, leaving a fully hollow span.
  define("drawbridge","shore",20.4,16.75,"lift",(m,{lod,world})=>{
    for(const s of both) {
      const quay=m.at(s*13.2,0,0,s===1?PI:0);
      // Counterweight well. As the leaf rises its tail swings down
      // between the side walls without clipping through the stone quay.
      quay.box(-1.74,.29,0,6.32,5.61,8.87,0x987062,M.rock);
      quay.box(-1.74,3.12,0,6.41,.47,8.95,C.cream,M.rock);
      quay.box(3.13,-1.88,0,3.57,1.29,8.87,0x664a46,M.rock);
      for(const v of both){
        quay.box(3.13,.14,v*3.48,3.57,5.21,1.91,0x987062,M.rock);
        quay.box(2.58,3.01,v*3.48,2.35,.61,1.98,C.cream,M.rock);
        quay.rod([4.72,3.28,v*2.83],[4.72,3.28,v*3.98],.62,.62,C.iron,M.metal,lod?6:9,true);
      }
      const hinge=quay.at(4.72,3.28,0);
      const leaf=moving(world,hinge,t=>[0,0,0,0,0,1.02*(.5-.5*cos(.256*t))**2]);
      leaf.box(3.76,-.28,0,9.21,.66,6.11,C.plank,M.wood);
      leaf.box(-2.01,-.28,0,2.38,.66,4.91,C.plank,M.wood);
      leaf.box(-1.76,-1.69,0,2.09,2.58,4.18,C.navy,M.metal);
      for(const v of both){
        const z=2.67*v;
        truss(leaf,[0,0,z],[8.29,0,z],1.29,0,[12,8,4][lod],.131,C.blue);
        line(hinge,[[0,0,z],[0,9.53,z],[-4.82,0,z]],.205,C.cream);
        line(leaf,[[-2.19,7.13,z],[.34,0,z]],.187,C.blue);
        line(leaf,[[-2.19,7.13,z],[8.03,1.28,z]],.081,C.iron);
      }
      if(!lod)for(let j=1;j<=6;j++)leaf.box(j*1.14,.074,0,.66,.055,.18,C.cream,M.paint);
      hinge.box(0,9.47,0,.53,.44,6.15,C.blue,M.paint);
    }
  });

  // A sealed bus/truck/tram circuit in the scenery. Two semicircles
  // connect long straights with a continuous tangent, no wrapping in view.
  function circuit(a,r,height) {
    const straight=2*a, bend=r*PI, length=2*(straight+bend);
    function station(s,offset=0) {
      let u=((s%length)+length)%length;
      const sign=u>straight+bend?-1:1;
      if(sign<0)u-=straight+bend;
      const angle=Math.max(0,u-straight)/r, x=(u<=straight?u-a:a+(r+offset)*sin(angle));
      return [sign*x,height,sign*(r+offset)*cos(angle),angle+(sign>0?PI*.5:-PI*.5)];
    }
    return {station,straight,length};
  }
  function boulevard(m,ctx,a,r,w,height,mode="road") {
    const {lod}=ctx, rails=mode==="rails", garden=mode==="garden";
    const {station,length,straight}=circuit(a,r,height);
    const n=[40,32,24][lod];
    const rim=(s,d,y)=>{
      const [x,h,z]=station(s,d);
      return [x,h+y,z];
    };
    for(let i=0;i<n;i++) {
      const start=i*length/n, end=(i+1)*length/n;
      const deck=(l,u,h,col,mat=M.rock,cut=1)=>{
        const t=start+cut*(end-start);
        m.quad(rim(start,l,h),rim(t,l,h),rim(t,u,h),rim(start,u,h),col,mat);
      };
      deck(-w,w,0,garden?0xb7a58d:rails?0x756050:0x465466);
      if(!rails&&!garden) deck(-.071,.071,.019,C.cream,M.paint,.57);
      if(rails)deck(-.18,.18,.018,C.iron,M.metal,.37);
      for(const s of both) {
        deck(s*(rails?.8:w-.14),s*(rails?1:w),.021,rails?C.steel:C.cream,M.metal);
        const outer=s*w;
        m.quad(rim(start,outer,0),rim(end,outer,0),rim(end,outer,-.72),rim(start,outer,-.72),C.concrete,M.rock);
        const opening=(mode==="upper"&&s===1 || mode==="lower"&&s===-1)
          && Math.abs(station((start+end)*.5)[0])<straight*.5;
        if(!garden&&!opening&&lod<2) {
          m.rod(rim(start,outer,.64),rim(end,outer,.64),.071,.069,C.steel,M.metal,4);
          if(!(i&1))m.rod(rim(start,outer,0),rim(start,outer,.65),.058,.061,C.iron,M.metal,4);
        }
      }
      if(!(i%4)) {
        const [x,y,z,yaw]=station(start), pier=m.at(x,0,z,yaw);
        pier.box(0,(y-2)*.5,0,.98,y+1.9,1.34,C.concrete,M.rock);
        pier.box(0,y-.68,0,w*1.82,.33,1.26,C.steel,M.metal);
      }
    }
    return {station, length};
  }

  function accessTunnel(m,lod,w,len,h) {
    for(const s of both) {
      const f=m.at(0,0,s*len*.5);
      f.box(0,3.83,0,w*2+2.83,.63,.89,C.cream,M.rock);
      for(const v of both) {
        f.box(v*(w+.55),1.85,0,1.42,3.81,.97,C.cream,M.rock);
        if(lod<2) f.box(v*(w+.55),3.16,s*.51,.19,.32,.13,C.orange,M.light);
      }
    }
    for(const v of both) m.box(v*(w+.74),h*.5,0,1.41,h,len,C.steel,M.rock);
    m.box(0,h*.5+2,0,w*2+.73,h-4,len,0x596875,M.rock);
    m.box(0,h+.25,0,w*2+3.26,.55,len+1.44,C.concrete,M.rock);
    if(!lod) for(let j=0;j<4;j++) m.box(0,3.907,(j-1.5)*len*.21,1,.19,.16,C.lamp,M.light);
  }

  function drive(m,world,circuit,speed,offset=0,lane=0) {
    const {station,length}=circuit;
    return moving(world,m,t=>station(speed*t+offset*length,lane));
  }

  define("road-interchange","shore",31.7,14.4,"traffic",(m,c)=>{
    const {lod,world}=c, straight=8.72;
    const ring=boulevard(m,c,straight,18.43,3.74,4.27,"lower");
    const high=boulevard(m,c,straight,7.36,2.1,10.42,"upper");
    car(drive(m,world,high,7.53),lod,C.orange,"truck");
    for(let i=0;i<(lod===2 ? 2:4);i++) {
      const dir=i&1?1:-1;
      const f=drive(m,world,ring,dir*(7.68+dir),i*.25,1.62*dir);
      car(f.at(0,0,0,dir<0?PI:0),lod,[C.gold,C.steel,C.red,C.cream][i]);
    }
    // The pair of helical links fills only the annulus between the two
    // carriageways. On the common straights each starts at an open kerb,
    // fans out to lane width, and flattens before joining the other road.
    for(const side of both) {
      const n=[18,12,8][lod], inner=7.36+2.1, outer=18.43-3.74;
      function point(i,d,h=0) {
        const u=Math.max(0,Math.min(1,(i-1)/(n-2))), k=u*u*(3-2*u);
        const width=i<0||i>n ? .13 : 3.26;
        const radius=inner+(outer-inner-width)*k+width*d;
        const angle=Math.PI*u;
        const x=i<0||i>n?-5.25:i===0||i===n?0:straight+radius*sin(angle);
        return [side*x,10.42-6.15*k+h,side*radius*cos(angle)];
      }
      for(let j=-1;j<=n;j++) {
        const last=j+1;
        m.quad(point(j,0),point(j,1),point(last,1),point(last,0),0x526576,M.rock);
        if(lod<2)m.quad(point(j,.48,.029),point(j,.52,.029),point(last,.52,.029),
          point(last,.48,.029),C.cream,M.paint);
        for(const d of [0,1]) {
          if((j===-1 && !d)||(j===n && d))continue;
          m.quad(point(j,d),point(j,d,-.5),point(last,d,-.5),point(last,d),C.steel,M.metal);
          m.rod(point(j,d,.46),point(last,d,.46),.107,.107,C.gold,M.paint,4);
          if(!lod) m.rod(point(j,d),point(j,d,.46),.082,.081,C.iron,M.metal,4);
        }
        if(j>0&&j<n&&j%Math.floor(n/3)===0) {
          const [x,y,z]=point(j,.5);
          m.rod([x,-1.23,z],[x,y-.11,z],.62,.49,C.concrete,M.rock,lod?5:7);
          m.rod(point(j,.16,-.29),point(j,.84,-.29),.32,.32,C.concrete,M.rock,4);
        }
      }
    }
  });

  define("road-end-occluder","shore",24.2,12.3,"traffic",(m,c)=>{
    const road=boulevard(m,c,11,7.17,2.18,3.2);
    for(const s of both) {
      const end=m.at(s*9.1,0,7.17,s*PI*.5);
      accessTunnel(end.at(0,3.14,0),c.lod,2.35,4.62,6.35);
      for(const v of both)end.box(v*3.1,-.38,0,1.47,7.12,4.66,C.iron,M.metal);
    }
    car(drive(m,c.world,road,6.27),c.lod,C.red);
  });

  function stop(m,lod,mode) {
    const truck=mode==="truck", bus=mode==="bus";
    const len=truck?19:bus?17:11;
    const f=plinth(m,len*.74,7.42,.97,0xa0a8a3,M.rock,lod===2?7:11);
    X.avenue(f.at(0,0,2.22,PI*.5),lod,4.64,len);
    car(f.at(-.35,.034,2.21,PI*.5),lod,bus?0x2d98b0:truck?C.red:C.gold,mode);
    if(bus) {
      f.box(0,1.36,-2.61,8.02,2.57,.14,C.glass,M.glass);
      f.box(0,2.7,-1.77,8.31,.17,2.09,C.orange,M.paint);
      f.box(-1.28,.6,-1.954,4.18,.27,.54,C.plank,M.wood);
      for(const s of both)f.box(s*2.93,1.38,-2.46,.17,2.78,.21,C.steel,M.metal);
      if(lod<2)person(f.at(2.14,0,-1.33),lod,C.gold);
    } else if(truck) {
      X.cargo(f.at(-3.52,0,-2.08,PI*.5),C.blue,lod);
      if(lod<2)X.cargo(f.at(3.21,0,-2.08,PI*.5),C.rust,lod);
    } else {
      f.box(-.36,1.65,2.21,.57,.27,.99,C.cream,M.light);
      for (const s of both) {
        f.box(-2,.54,s*.3-1.77,.27,1.16,.27,C.gold,M.metal);
        f.box(-2,1.34,s*.3-1.77,.31,.43,.33,C.navy,M.glass);
      }
      if(!lod) person(f.at(1.2,0,-1.53),lod,C.blue);
    }
  }
  define("car","shore",8.6,3.74,"static",(m,c)=>stop(m,c.lod,"car"));
  define("bus","shore",13,4.1,"static",(m,c)=>stop(m,c.lod,"bus"));
  define("truck","shore",14.95,4.57,"static",(m,c)=>stop(m,c.lod,"truck"));

  function signpost(m,lod,traffic) {
    const f=plinth(m,8.61,5.81,.86,C.steel,M.rock,lod===2?7:10);
    X.avenue(f.at(0,0,1.03,PI*.5),lod,5.8,12.76,true);
    if(traffic) {
      for(const s of both)lights(f.at(1.16*s,.1,1.03+2.66*s,PI*.5*s),lod,false);
    } else {
      f.rod([0,0,4.09],[0,4.1,4.09],.069,.069,C.iron,M.metal,6);
      const sign=f.at(0,3.29,4.09);
      sign.rod([0,0,0],[0,0,.147],.93,.93,C.blue,M.paint,lod?8:12,true);
      sign.box(-.09,0,.173,1.09,.21,.057,C.white,M.paint);
      sign.tri([.1,.42,.21],[.69,0,.21],[.1,-.41,.21],C.white,M.paint);
    }
  }
  define("traffic-light","shore",9.1,4.59,"static",(m,c)=>signpost(m,c.lod,true));
  define("road-sign","shore",9.1,5.33,"static",(m,c)=>signpost(m,c.lod,false));

  Object.assign(X,{circuit,boulevard,drive});

  function bleachers(m,lod,radius,depth,start,end,n,tiers) {
    for(let i=0;i<n;i++) {
      const wall=(k,j,drop=0)=> {
        const a=start+(i+k)*(end-start)/n;
        return [cos(a)*(radius+1.33*j),1.01*j-drop,sin(a)*(depth+1.14*j)];
      };
      for(let j=0;j<tiers;j++) {
        const shade=j&1?C.cream:C.brick;
        m.quad(wall(0,j),wall(1,j),wall(1,j+1,1.01),wall(0,j+1,1.01),shade,M.paint);
        m.quad(wall(0,j+1,1.01),wall(1,j+1,1.01),wall(1,j+1),wall(0,j+1),C.concrete,M.rock);
      }
      m.quad(wall(0,tiers),wall(1,tiers),wall(1,tiers,tiers+4.4),wall(0,tiers,tiers+4.4),
        i%4===0?C.rust:C.steel,M.rock);
      if(!lod)line(m,[wall(0,0),wall(0,tiers)],.135,C.iron);
    }
  }

  define("sunken-stadium","water",28.49,14.4,"static",(m,{lod})=>{
    const f=m.at(0,-2.16,0,.24);
    bleachers(f,lod,14.8,11.5,.71,2.38,[11,9,6][lod],6);
    bleachers(f,lod,14.8,11.5,2.6,6.73,[21,16,12][lod],8);
    for(const s of both) {
      f.rod([s*11.06,-2,-18.54],[s*13.72,13.21,-17.4],.42,.27,C.iron,M.metal,6,true);
      const light=f.at(s*13.72,13.42,-17.4,-s*.44);
      light.box(0,0,0,6.14,2.76,.71,C.rust,M.metal);
      if(lod<2)for(let i=-2;i<=2;i++) for(const j of both)
        light.rod([i*1.14,j*.59,.35],[i*1.14,j*.59,.59],.438,.411,i===j?C.lamp:C.concrete,M.glass,lod?4:6,true);
      f.box(s*10.36,2,0,.19,2.41,6.18,C.white,M.metal);
      f.box(s*10.36,2.92,0,.27,.25,7.36,C.rust,M.metal);
    }
    truss(f,[-8.37,7.89,-20],[5.49,4.14,-20],2.08,0,lod?6:11,.16,C.steel);
  },{draft:6.7});

  function carousel(m,lod) {
    m.turn([[-.31,5.82,C.brick],[.48,5.77,C.gold],[.57,5.62,C.cream]],lod?9:15,M.wood);
    m.rod([0,.53,0],[0,6.42,0],.57,.47,C.gold,M.metal,6,true);
    const n=[12,10,8][lod];
    for(let i=0;i<n;i++) {
      const a=i*TAU/n,b=(i+1)*TAU/n;
      m.tri([0,6.87,0],[6.06*cos(a),4.47,6.06*sin(a)],[6.06*cos(b),4.47,6.06*sin(b)],i&1?C.red:C.cream,M.fabric);
      if(!(i&1)) {
        const f=m.at(4.41*cos(a),0,4.41*sin(a),-a);
        f.rod([0,.57,0],[0,5.29,0],.087,.078,C.gold,M.metal,5);
        oval(f,0,1.76,0,.43,.42,1.01,i%4?C.white:C.red,M.wood,lod?4:6);
        f.rod([0,1.73,.54],[0,2.63,.88],.287,.161,C.timber,M.wood,5);
        oval(f,0,2.56,1.09,.22,.266,.47,C.plank,M.wood,5);
        if(!lod)for(const s of both)for(const v of both)
          f.rod([s*.22,1.59,.48*v],[s*.23,.81,.76*v],.11,.073,C.timber,M.wood,4);
      }
    }
  }

  define("sunken-amusement-park","water",21.3,15.87,"static",(m,{lod})=>{
    carousel(m.at(-6.43,-1.34,6.62),lod);
    const n=[36,29,19][lod];
    const point=(i,d)=>{
      const a=TAU*i/n;
      return [(16+d)*cos(a),4.21+6.78*sin(2*a+.41)+1.5*cos(3*a),(9+d)*sin(a)-4];
    };
    for(let i=0;i<n;i++){
      const p=point(i,0);
      if(p[1]>-.18&&!(i%2)) m.rod([p[0],-4,p[2]],p,.26,.23,C.steel,M.metal,5);
      for (const s of both) m.rod(point(i,s),point(i+1,s),.218,.218,C.brick,M.paint,5);
      m.rod(point(i,-1),point(i,1),.124,.124,C.gold,M.metal,4);
      if(!lod&&p[1]>2) {
        const b=point(i+1,0);
        line(m,[[p[0],-2,p[2]],b],.104,C.iron);
      }
    }
  },{draft:4.7});
  Object.assign(X,{bleachers,carousel});

  define("crashed-spaceship","water",27.8,24.87,"static",(m,{lod})=>{
    const f=m.at(0,0,0,.26);
    // Torn annular drive and two dropped nacelles. The missing lower arc
    // stays open to submerged inspection rather than closing with a disk.
    const n=[29,19,12][lod];
    const point=(k,r,d)=>{
      const a=-.44+k*4.28/n;
      return [r*cos(a),r*sin(a)+7.26+d*.44,d-.22*r*sin(a)];
    };
    for(let i=0;i<n;i++) {
      if(i===2||i===n-3)continue;
      const color=i%4?0x838495:C.iron;
      for(const s of both) {
        const d=1.86*s,r=12.8+2.42*s;
        f.quad(point(i,10.38,d),point(i+1,10.38,d),point(i+1,15.22,d),point(i,15.22,d),color,M.metal);
        f.quad(point(i,r,-1.86),point(i+1,r,-1.86),point(i+1,r,1.86),point(i,r,1.86),C.iron,M.metal);
      }
      f.rod(point(i,13.2,1.94),point(i+1,13.2,1.94),.224,.217,i%4?C.aqua:C.violet,M.light,5);
      if(!lod)line(f,[point(i,10.42,-1.86),point(i,10.42,1.86),point(i,15.24,1.86)],.108,C.dark);
    }
    f.rod([-14.7,-2.62,14.31],[5.41,8.52,-9.41],3.71,2.4,C.steel,M.metal,[12,8,6][lod],true);
    oval(f,-2.82,5.97,.41,3.33,2.74,4.76,0x446982,M.glass,lod?6:9);
    for(const s of both) {
      f.rod([s*17.23,-1.41,9.12],[s*11.57,6.41,-5.34],2.42,1.81,C.iron,M.metal,7,true);
      f.rod([s*15.61,-.04,6.89],[s*14.61,1.49,4.72],2.81,2.62,C.orange,M.metal,7,true);
      truss(f,[-4.71,4.13,1.47],[s*13.72,.97,2.94],2.73,0,lod?4:9,.24,C.steel);
      if(lod<2)for(let k=0;k<4;k++)f.rod([s*(8+k),2,.31],[s*(9+k),-1,5.33],.13,.061,C.gold,M.metal,4);
    }
  },{draft:6.74});

  function street(m,lod,h=5.28) {
    m.rod([0,0,0],[0,h,0],.146,.092,C.iron,M.metal,lod?5:7,true);
    for(const s of both) {
      line(m,[[0,h*.88,0],[s*.76,h+.32,0],[s*1.27,h+.28,0]],.064,C.iron);
      oval(m,s*1.12,h+.207,0,.37,.22,.21,C.lamp,M.light,[8,6,4][lod]);
    }
    if(!lod)m.turn([[0,.35,C.iron],[.85,.21,C.steel],[1,.27,C.gold]],7,M.metal);
  }

  define("street-lamp","shore",10.18,7.61,"static",(m,{lod})=>{
    const f=plinth(m,9.83,4.34,.83,C.steel,M.rock,lod?7:11);
    for(let j=-1;j<=1;j++)street(f.at(j*5.61,0,0),lod);
    f.box(0,.29,1.43,14.1,.56,.64,C.concrete,M.rock);
  });

  function adFrame(m,lod,w,h,foot,base) {
    const f=plinth(m,w*.7,4.82,.81,C.steel,M.rock,lod?7:11);
    for(const s of both) {
      f.rod([s*w*.34,0,0],[s*w*.34,foot+h*.91,0],.37,.29,C.iron,M.metal,lod?5:7,true);
      if(!lod)f.rod([s*w*.34,.17,-2.64],[s*w*.34,foot,.19],.17,.146,C.iron,M.metal,5);
    }
    f.box(0,foot+h*.5,0,w+.54,h+.49,.78,C.dark,M.metal);
    const face=f.at(0,foot+h*.5,.41);
    face.box(0,0,0,w,h,.14,base,M.paint);
    return face;
  }

  define("billboard","shore",10.56,13.56,"static",(m,{lod})=>{
    const f=adFrame(m,lod,14.4,6.67,4.25,0x14557a);
    f.rod([-3,.73,.11],[-3,.73,.19],1.67,1.66,C.gold,M.paint,[13,9,7][lod],true);
    f.tri([-2.47,-1.11,.29],[.46,2.68,.29],[4.19,-1.11,.29],C.white,M.paint);
    f.tri([1,-1.09,.36],[3.57,1.67,.33],[6.91,-1.12,.36],C.ice,M.paint);
    for(let i=0;i<3;i++)f.box(0,-1.36-i*.61,.18,12.41-i*2.39,.27,.11,C.aqua,M.paint);
  });

  define("led-billboard","shore",11.87,14.63,"display",(m,{lod,world})=>{
    const f=adFrame(m,lod,15.84,7.23,4.84,0x182439);
    const sweep=moving(world,f,t=>[0,.87*sin(t*.71),.199]);
    const n=[21,15,9][lod];
    for(let j=0;j<n;j++){
      const x=14.74*(j/(n-1)-.5);
      for(let i=-1;i<=1;i++)sweep.box(x,1.58*sin(x*.52)+.51*i,0,.41,.38,.16,
        i===0?C.aqua:C.pink,M.light);
    }
    for(const s of both)f.box(0,s*3.31,.16,15.23,.11,.21,C.violet,M.light);
  });

  define("big-screen","shore",17.42,19.41,"display",(m,{lod,world})=>{
    const f=adFrame(m,lod,24.11,12.43,4.31,0x182544);
    const dial=moving(world,f,t=>[0,0,.32,0,0,.43*t]);
    for(let i=0;i<3;i++)arc(dial,4.81,4.81,.32,[C.violet,C.aqua,C.gold][i],
      [10,7,5][lod],i*TAU/3,i*TAU/3+1.79,M.light);
    dial.tri([.41,3.41,.03],[-1.78,-.16,.03],[1.76,-.16,.03],C.white,M.light);
    dial.tri([-.47,-3.22,.04],[1.78,.11,.04],[-1.74,.11,.04],C.pink,M.light);
    for (const s of both)for(let i=-3;i<=3;i++)
      f.box(8.47*s,i*1.23,.16,2.76+1.71*cos(i*2.41),.41,.11,C.ice,M.light);
  });

  define("gas-station","shore",15.42,10.22,"static",(m,{lod})=>{
    const f=plinth(m,14.93,9.98,.97,C.concrete,M.rock,[13,10,7][lod]);
    f.box(-1.37,5.64,0,16.91,.54,9.71,C.red,M.paint);
    f.box(-1.37,5.38,0,16.88,.32,9.68,C.cream,M.paint);
    for(const s of both) {
      const row=f.at(-1.36+s*4.83,0,-.17);
      row.box(0,2.72,0,.47,5.53,.61,C.steel,M.metal);
      for(const d of both) {
        const pump=row.at(0,0,d*2.39);
        pump.box(0,.81,0,.92,1.61,.91,C.red,M.paint);
        pump.box(0,1.86,0,1.09,.76,.98,C.cream,M.paint);
        pump.box(0,1.95,d*.51,.69,.32,.068,C.dark,M.glass);
        if(!lod)line(pump,[[.54,1.99,0],[.96,1.31,0],[.83,.5,0],[.46,1.04,0]],.064,C.dark);
      }
    }
    if(lod<2)car(f.at(-2.28,0,1.41),lod,C.gold);
    f.box(8.44,4.24,-3.47,1.17,8.51,.91,C.iron,M.metal);
    f.box(8.44,7.16,-3.47,4.21,2.51,1.37,C.red,M.paint);
    f.tri([8.41,8.24,-2.74],[7.68,6.76,-2.74],[9.09,6.76,-2.74],C.cream,M.paint);
  });

  define("parking","shore",18.57,6.43,"static",(m,{lod})=>{
    const f=plinth(m,18.16,12.34,.81,0x445061,M.rock,lod?8:14);
    for(const s of both)for(let i=-3;i<=3;i++) {
      const space=f.at(i*3.17,0,s*4.47,-s*.28);
      space.box(-1.38,.035,0,.14,.08,4.92,C.cream,M.paint);
      if((i+2*s)%3===0)car(space,lod,[C.cream,C.gold,C.blue,C.red][Math.abs(i+s)%4]);
      if(!lod)space.box(0,.11,s*2.39,1.91,.23,.21,C.gold,M.rock);
    }
    street(f.at(-13.38,0,0),lod,4.34);
    f.box(12.88,1.18,0,.24,2.36,.27,C.iron,M.metal);
    f.box(12.88,2.19,0,1.91,1.83,.27,C.blue,M.paint);
    f.box(12.88,2.19,.17,.22,1.51,.09,C.white,M.paint);
    f.box(12.88,2.19,.18,1.52,.23,.09,C.white,M.paint);
  });

  function crane(m,{lod,world}) {
    for(const s of both)for(const d of both)
      m.box(s*1.28,13.36,d*1.28,.21,26.83,.23,C.gold,M.metal);
    for(const s of both) {
      const p=m.at(s*1.28,0,0);
      for(let j=0;j<(lod?6:10);j++) {
        const y=26.42*j/(lod?6:10),z=1.28*(j&1?1:-1);
        p.rod([0,y,z],[0,y+26.42/(lod?6:10),-z],.143,.136,C.gold,M.metal,4);
      }
    }
    const jib=moving(world,m,t=>[0,26.47,0,.76*sin(t*.153)]);
    truss(jib,[-8.73,0,0],[16.21,0,0],1.63,0,[18,12,8][lod],.147,C.gold);
    line(jib,[[-8.13,1.57,0],[0,6.14,0],[15.81,1.57,0]],.117,C.iron);
    jib.box(-6.48,-.77,0,4.19,2.17,2.79,C.steel,M.metal);
    jib.box(1.63,-1.49,0,2.44,2.87,2.51,C.gold,M.metal);
    jib.box(1.63,-.88,0,2.49,.89,2.57,C.glass,M.glass);
    const hook=moving(world,jib,t=>[10.31+3.46*sin(.346*t),0,0]);
    hook.box(0,-.33,0,1.34,.72,.91,C.iron,M.metal);
    hook.rod([0,-.57,0],[0,-9.71,0],.069,.069,C.dark,M.metal,4);
    arc(hook,.83,.83,.14,C.red,lod?6:11,0,5.68);
    arc(hook.at(0,-10.51,0),.81,.81,.17,C.red,lod?6:12,1.46,6.54);
  }
  define("tower-crane","shore",18.61,35.81,"slew",(m,c)=>{
    const f=plinth(m,8.63,8.17,.79,C.concrete,M.rock,c.lod?7:11);
    crane(f,c);
    f.box(0,.61,0,6.11,1.23,6.28,C.steel,M.metal);
  });

  define("construction-site","shore",15.12,9.89,"static",(m,{lod})=>{
    const f=plinth(m,14.63,11.37,.97,C.sand,M.sand,lod?8:13);
    for(const s of both) {
      f.box(-3.76*s,.56,-1.73,6.87,1.21,5.71,C.concrete,M.rock);
      for(const d of both) {
        const p=f.at(s*6.66,1,-1.73+d*2.31);
        p.box(0,1.67,0,.84,3.42,.84,C.concrete,M.rock);
        for(const v of both) p.rod([.22*v,3.11,0],[.21*v,4.96+.77*s,.13],.059,.063,C.rust,M.metal,4);
      }
    }
    car(f.at(3.62,0,4.37,1.54),lod,C.gold,"truck");
    cargo(f.at(-6.33,0,3.76,-1.57),C.blue,lod);
    for(let j=-5;j<=5;j++)f.box(j*1.91,.86,7.18,1.84,1.72,.13,j&1?C.cream:C.orange,M.paint);
  });

  define("unfinished-highrise","shore",16.11,42.23,"static",(m,{lod})=>{
    const f=plinth(m,15.84,13.84,.77,C.concrete,M.rock,lod?8:12);
    for(let j=0;j<9;j++){
      const level=f.at(0,j*4.13,0);
      level.box(0,.2,0,17.41,.43,13.54,C.concrete,M.rock);
      for(const s of both)for(const d of both)
        level.box(7.84*s,2.12,d*5.94,.62,4.26,.62,C.steel,M.rock);
      if(j<5) {
        level.box(0,2.21,0,16.76,3.76,12.68,0x657e8a,M.glass);
        windows(level.at(0,.41,6.37),16.7,3.4,11,1,C.glass,C.steel,lod);
      }else if(lod<2)truss(level,[-7.84,0,6.24],[7.84,0,6.24],3.86,0,lod?4:8,.086,C.orange);
    }
    f.box(-3.41,19.73,-1.93,5.87,39.46,4.53,C.iron,M.metal);
    if(!lod)for(let j=-3;j<=3;j++)f.rod([2.31*j,36.31,-5.71],[2.31*j,39.51,-5.71],.056,.059,C.rust,M.metal,4);
  });
  Object.assign(X,{street,crane});

  define("water-restaurant","shore",15.87,10.36,"static",(m,{lod})=>{
    m.box(0,1.66,0,21.82,.64,13.61,C.plank,M.wood);
    for(const s of both) for(let j=-2;j<=2;j++){
      m.rod([4.79*j,-4.41,6.11*s],[4.79*j,2.77,6.11*s],.32,.29,C.timber,M.wood,lod?5:7,true);
      if(!lod)line(m,[[4.79*j,.13,6.11*s],[4.79*j+1.23,1.41,6.11*s]],.142,C.iron);
    }
    const deck=m.at(0,1.98,0);
    X.cabin(deck.at(0,0,-2.61),lod,18.47,4.35,5.49,C.cream);
    for(const s of both) {
      X.table(deck.at(6.41*s,0,3.54),lod,.82,C.aqua);
      if(lod<2)X.table(deck.at(2.06*s,0,3.63),lod,.77,C.gold);
    }
    deck.turn([[4.27,5.12,C.plank,0,-2.61,.62],[6.71,.76,C.orange,0,-2.61,.59]],lod?7:11,M.wood);
  },{draft:4.7});

  define("shop","shore",9.72,7.27,"static",(m,{lod})=>{
    const f=plinth(m,9.24,6.66,.84,C.concrete,M.rock,lod?7:11);
    f.box(0,2.61,-1.23,11.31,5.23,6.17,0x82bdb4,M.rock);
    f.box(0,5.34,-1.23,12.31,.41,6.46,C.white,M.metal);
    for (const s of both)windows(f.at(3.21*s,0,1.87),4.31,3.73,3,1,C.navy,C.cream,lod);
    f.box(0,1.64,1.96,1.69,3.28,.27,C.timber,M.wood);
    X.canopy(f.at(0,3.71,2.66),11.35,2.84,lod,C.gold);
    if(!lod)for(const s of both) {
      const rail=f.at(s*3.43,0,3.44);
      rail.box(0,.69,0,2.41,1.37,.78,C.plank,M.wood);
      for(let j=-1;j<=1;j++)oval(rail,j*.71,1.46,0,.37,.31,.33,j&1?C.red:C.lime,M.matte,6);
    }
  });

  define("mall","shore",21.17,18.36,"static",(m,{lod})=>{
    const f=plinth(m,20.86,15.11,1.17,C.concrete,M.rock,lod?9:13);
    for(let i=0;i<3;i++){
      const level=f.at(0,4.52*i,-.41*i), w=28.74-i*3.71;
      level.box(0,2.19,0,w,4.39,15.54,C.cream,M.rock);
      level.box(0,4.34,0,w+.79,.57,16.91,C.white,M.metal);
      windows(level.at(0,0,7.81),w,4.38,14,1,C.glass,C.steel,lod);
      for(const s of both)level.box(w*.49*s,3.67,7.84,.77,.21,.19,C.aqua,M.light);
    }
    const entry=f.at(0,0,7.34);
    entry.turn([[0,4.64,C.iron,0,0,.85],[.78,4.55,C.dark,0,0,.89],
      [13.81,4.52,0x36849d,0,0,.89],[14.08,4.77,C.white,0,0,.89],[16.19,.53,C.ice]],
      [16,12,8][lod],M.glass);
    if(lod<2)for(let j=0;j<7;j++){
      const a=PI*j/6;
      entry.rod([4.61*cos(a),.21,4.11*sin(a)],[4.61*cos(a),14.03,4.11*sin(a)],.117,.109,C.steel,M.metal,4);
    }
  });

  define("bank","shore",16.58,15.81,"static",(m,{lod})=>{
    const f=plinth(m,16.24,12.91,.73,C.steel,M.rock,lod?9:13);
    for(let i=0;i<5;i++)f.box(0,.32*i,0,20.41-.56*i,.61,16.44-.51*i,C.sand,M.rock);
    f.box(0,5.31,-2.45,17.41,8.71,9.21,C.cream,M.rock);
    windows(f.at(0,1.53,2.167),16.01,7.76,8,2,C.navy,C.cream,lod);
    for(let j=0;j<6;j++)X.column(f.at(3.11*(j-2.5),1.52,5.64),lod,8.35,.67,C.cream);
    f.box(0,10.05,0,20.24,.86,15.31,C.cream,M.rock);
    for(const s of both) {
      f.tri([-10.32,10.42,s*7.61],[10.32,10.42,s*7.61],[0,14.61,s*7.61],C.concrete,M.rock);
      f.quad([s*10.36,10.41,7.66],[0,14.61,7.66],[0,14.61,-7.66],[s*10.36,10.41,-7.66],C.pine,M.metal);
    }
    f.rod([0,11.94,7.62],[0,11.94,7.91],1.29,1.29,C.gold,M.metal,lod?7:12,true);
  });

  define("nightclub","shore",16.75,16.87,"display",(m,{lod,world})=>{
    const f=plinth(m,16.18,13.16,.83,C.dark,M.rock,lod?8:12);
    f.turn([[0,10.6,C.iron],[5.16,11.31,0x39234e],[5.71,10.61,C.violet],
      [7.23,8.11,C.navy],[10.14,8.14,C.glass],[11.28,7.29,0x301c46]], [14,10,7][lod],M.glass);
    for (const [h,r,c] of [[4.83,11.19,C.pink],[6.42,9.76,C.aqua],[10.14,8.27,C.violet]])
      arc(f.at(0,h,0),r,r,.13,c,[17,12,9][lod],0,TAU,M.light,true);
    const ball=moving(world,f,t=>[0,12.91,0,.73*t]);
    oval(ball,0,0,0,2.78,2.78,2.78,C.pink,M.glass,[11,8,5][lod]);
    if(lod<2)for(let j=0;j<4;j++)arc(ball.at(0,0,0,PI*j/4),2.81,2.81,.086,C.ice,12,0,TAU,M.light);
    f.box(0,2.56,10.17,3.07,5.11,1.42,C.dark,M.metal);
  });

  define("hospital","shore",19.43,26.8,"static",(m,{lod})=>{
    const f=plinth(m,18.9,14.46,.92,C.concrete,M.rock,[13,10,7][lod]);
    const roof=tower(f,lod,17.56,21.56,0x43879e,C.cream,6);
    X.helipad(roof.at(0,.24,0),lod,6.32);
    for(const s of both) f.box(9.56*s,7.46,0,2.74,14.91,11.79,C.white,M.rock);
    f.box(0,16.76,7.47,6.92,7.31,.41,C.white,M.paint);
    f.box(0,16.76,7.74,1.84,5.51,.19,0x238463,M.paint);
    f.box(0,16.76,7.74,5.51,1.84,.18,0x238463,M.paint);
    f.box(0,4.11,8.93,12.33,.67,4.67,C.aqua,M.paint);
    if(lod<2)car(f.at(0,0,9.61,PI*.5),lod,C.white);
  });

  define("fire-station","shore",17.1,18.68,"static",(m,{lod})=>{
    const f=plinth(m,16.73,12.14,.91,C.concrete,M.rock,lod?9:13);
    f.box(-1.67,4.27,-1.74,17.71,8.58,9.04,C.brick,M.rock);
    f.box(-1.67,8.62,-1.74,18.14,.38,9.71,C.cream,M.metal);
    f.box(8.81,7.31,-2.37,4.26,14.68,6.42,C.brick,M.rock);
    X.cabin(f.at(8.81,14.18,-2.36),lod,4.47,2.79,6.51);
    for(let i=-1;i<=1;i++) {
      const g=f.at(i*5.61-1.64,0,2.81);
      g.box(0,2.36,0,4.81,4.7,.11,i===0?C.dark:C.steel,M.metal);
      windows(g.at(0,5.03,.04),4.82,3.27,4,1,C.navy,C.cream,lod);
      if(lod<2&&i)for(let j=1;j<=7;j++)g.box(0,.58*j,.092,4.84,.071,.11,C.white,M.metal);
    }
    const fire=f.at(-1.66,0,5.56);
    car(fire,lod,C.red,"truck");
    fire.box(0,3.05,-1,2.45,.46,4.77,C.red,M.paint);
    for(const s of both)fire.box(s*.66,3.47,0,.13,.17,6.78,C.cream,M.metal);
    if(lod<2)for(let j=-5;j<=5;j++)fire.box(0,3.47,.56*j,1.42,.09,.11,C.steel,M.metal);
  });

  define("police-station","shore",15.26,18.97,"static",(m,{lod})=>{
    const f=plinth(m,14.94,12.41,.86,C.steel,M.rock,[13,10,7][lod]);
    const roof=tower(f.at(0,0,-1.91),lod,15.72,11.18,C.navy,0xaead9e,3);
    X.mast(roof,lod,6.41,C.iron,false);
    f.box(0,5.98,4.84,4.24,11.46,1.41,C.blue,M.paint);
    for(let j=0;j<6;j++) {
      const a=j*TAU/6;
      f.tri([0,8.13,5.64],[1.68*cos(a),8.13+1.68*sin(a),5.64],
        [1.68*cos(a+.67),8.13+1.68*sin(a+.67),5.64],C.gold,M.metal);
    }
    for(const s of both) {
      if(lod===2&&s===1)continue;
      const p=f.at(4.53*s,0,7.61,s*.23);
      car(p,lod,C.white);
      p.box(0,1.67,0,1.74,.17,.41,C.blue,M.light);
      p.box(0,.67,.13,2.06,.31,2.97,C.blue,M.paint);
    }
  });

  function camp(m,lod,r) {
    const f=plinth(m,r,r*.79,.94,0x71844e,M.leaf,[12,9,7][lod]);
    for(let i=0;i<(lod===2 ? 3:6);i++){
      const a=PI*i/5;
      stone(f.at(.77*r*cos(a),-.19,-.61*r*sin(a)),.63,.69,.58,0x70695c,lod?5:7);
    }
    return f;
  }

  define("tent","shore",8.6,4.38,"wind",(m,{lod})=>{
    const f=camp(m,lod,8.17);
    for(const s of both){
      const t=f.at(s*2.68,0,.62*s,-.34*s);
      for(const d of both) {
        t.quad([d*1.72,.05,-2.36],[d*1.72,.05,2.38],[0,2.59,2.38],[0,2.59,-2.36],
          s>0?C.orange:C.blue,M.fabric);
        t.tri([d*1.72,.05,2.38],[d*.67,.05,2.38],[0,2.59,2.38],C.cream,M.fabric);
        t.rod([0,2.57,d*2.34],[0,0,d*3.44],.034,.033,C.sand,M.fabric,4);
        if(!lod) t.rod([d*1.72,.05,2.38],[0,2.59,2.38],.061,.059,C.iron,M.metal,4);
      }
      t.tri([-1.72,0,-2.35],[1.72,0,-2.35],[0,2.59,-2.35],C.navy,M.fabric);
      t.tri([-.69,0,2.32],[.69,0,2.32],[0,2.52,2.32],C.dark,M.fabric);
    }
  });

  function fire(m,{world,lod}) {
    for(let i=0;i<(lod===2 ? 3:5);i++){
      const a=TAU*i/5;
      m.rod([cos(a)*.58,.08,sin(a)*.58],[0,.91,0],.113,.091,C.timber,M.wood,lod?4:6,true);
      const tongue=moving(world,m,t=>[cos(a)*.21,.17,sin(a)*.21,.41*t,.19*cos(t*5.31),0,.8+.22*sin(t*5.46+a)]);
      tongue.rod([0,0,0],[.13,1.58,.15],.264,.013,i&1?C.gold:C.orange,M.light,lod?4:6,true);
    }
  }

  define("campfire","shore",6.33,3.54,"flicker",(m,c)=>{
    const f=camp(m,c.lod,6.14);
    for(let j=0;j<[12,9,6][c.lod];j++) {
      const a=j*TAU/[12,9,6][c.lod];
      stone(f.at(cos(a),0,sin(a)),.36,.41,.38,C.concrete,c.lod?5:7);
    }
    for(const s of both)f.rod([2.62*s,.32,-1.97],[2.62*s,.32,1.91],.36,.34,C.plank,M.wood,c.lod?6:9,true);
    fire(f,c);
  });

  define("hammock","shore",8.4,8.93,"swing",(m,{lod,world})=>{
    const f=camp(m,lod,8.13);
    for (const s of both) {
      f.rod([s*4.38,0,0],[s*4.42,6.13,0],.34,.21,C.timber,M.wood,6,true);
      for(let j=0;j<3;j++)f.rod([s*4.44,2.92+j*1.17,0],[s*4.44,5.63+j*1.12,0],
        2.67-.56*j,.13,j&1?C.pine:C.leaf,M.leaf,lod?6:9,true);
    }
    const sling=moving(world,f,t=>[0,2.39,0,0,.16*sin(t*1.13)]);
    const n=[12,8,6][lod];
    const pt=(j,k)=>[8.71*(j/n-.5),-1.6*sin(j*PI/n),(.03+.86*sin(j*PI/n))*k];
    for(let j=0;j<n;j++) {
      for(const k of both) sling.quad(pt(j,k),pt(j+1,k),pt(j+1,0),pt(j,0),j&1?C.orange:C.sand,M.fabric);
      if(!lod)for(const k of both) sling.rod(pt(j,k),pt(j+1,k),.061,.063,C.timber,M.wood,4);
    }
  });

  define("barbecue","shore",5.64,3.48,"venting",(m,c)=>{
    const f=camp(m,c.lod,5.47);
    for(const s of both)for(const d of both)f.rod([s*.74,0,d*.63],[s*.69,.82,d*.43],.052,.049,C.iron,M.metal,5);
    f.box(0,.84,0,1.84,.49,1.17,C.iron,M.metal);
    const n=[10,7,5][c.lod];
    for(let j=0;j<n;j++)f.rod([1.62*(j/n-.45),1.11,-.61],[1.62*(j/n-.45),1.11,.61],.033,.033,C.steel,M.metal,4);
    for(const s of both) {
      f.rod([s*.21,1.21,-.37],[s*.26,1.21,.37],.109,.117,C.brick,M.paint,5,true);
      f.rod([s*.61,1.21,-.37],[s*.65,1.21,.37],.139,.132,C.gold,M.paint,5,true);
    }
    X.table(f.at(-2.51,0,-.54),c.lod);
    X.plume(f.at(0,1.31,0),c,1.01,0x93908d,.21);
  });

  define("campervan","shore",8.84,5.68,"static",(m,{lod})=>{
    const f=camp(m,lod,8.64).at(0,0,-.81,PI*.47);
    car(f,lod,0xe6b14f,"truck");
    f.box(0,2.13,-1,2.56,2.29,5.11,C.cream,M.metal);
    f.box(0,2.99,1.86,2.51,.91,2.33,C.cream,M.metal);
    for(const s of both) {
      f.box(s*1.29,1.52,-1,.051,.23,5.04,C.orange,M.paint);
      windows(f.at(1.29*s,1.69,-1.19,s*PI*.5),3.94,1.37,3,1,C.navy,C.steel,lod);
    }
    X.canopy(f.at(-2.48,2.71,-1,PI*.5),4.77,3.17,lod,C.gold);
    for(const s of both)f.box(-3.99,1.37,-1+s*2.31,.089,2.72,.098,C.timber,M.wood);
    if(!lod)X.table(f.at(-2.88,0,-.84,PI*.5),lod);
  });

  define("tourists","shore",7.39,4.72,"static",(m,{lod})=>{
    const f=camp(m,lod,7.17);
    for(let i=-1;i<=1;i++) {
      const g=f.at(i*1.32,0,-.56+i*.58,-.16*i);
      person(g,lod,[C.gold,C.blue,C.red][i+1],{cap:C.cream,lean:.19,stride:.13,
        hands:[[-.19,.94,.46],[.36,1.22,.37]]});
      g.box(0,1.13,-.13,.46,.74,.36,C.pine,M.fabric);
      g.rod([.31,0,.56],[.36,1.39,.33],.038,.036,C.timber,M.wood,5);
    }
    const post=f.at(3.21,0,.81,.19);
    post.rod([0,0,0],[0,3.21,0],.13,.11,C.timber,M.wood,5);
    for(const s of both) {
      const y=2.49+.32*s;
      post.box(.26*s,y,.13,1.44,.44,.17,C.plank,M.wood);
      post.tri([s*.94,y+.24,.17],[s*1.34,y,.17],[s*.94,y-.24,.17],C.gold,M.wood);
    }
  });

  define("human-figure-rig","shore",5.68,3.94,"static",(m,{lod})=>{
    // A coastal photographer. Palms coincide with the two camera handles.
    const f=camp(m,lod,5.51);
    person(f,lod,C.gold,{lean:.19,stride:.18,spread:.24,cap:C.cream,
      hands:[[-.18,1.47,.54],[.18,1.47,.54]]});
    f.box(0,1.47,.54,.42,.26,.23,C.dark,M.metal);
    f.rod([0,1.47,.61],[0,1.47,1.21],.123,.174,C.iron,M.metal,lod?6:9,true);
    for(let i=0;i<3;i++) {
      const a=TAU*i/3;
      f.rod([0,1.38,.79],[.42*cos(a),0,.79+.42*sin(a)],.027,.023,C.steel,M.metal,4);
    }
  });
  Object.assign(X,{camp,fire});

  function park(m,lod,w,len,deck,base=C.sand) {
    const radius=Math.hypot(w,len)*.59;
    plinth(m,radius,radius,.81,base,M.sand,[12,10,8][lod]);
    m.box(0,.84,0,w,.14,len,deck,M.paint);
    for(const s of both) {
      m.box(s*(w*.5-.38),.934,0,.142,.043,len-.58,C.cream,M.paint);
      m.box(0,.934,s*(len*.5-.38),w-.58,.043,.142,C.cream,M.paint);
    }
    return m.at(0,.91,0);
  }

  function net(m,lod,w,h,top=0,color=C.cream) {
    const bottom=top||0;
    for(const s of both)m.rod([s*w*.5,0,0],[s*w*.5,h+.13,0],.099,.089,C.blue,M.metal,5,true);
    const n=[18,11,7][lod];
    m.rod([-w*.5,h,0],[w*.5,h,0],.067,.064,color,M.fabric,4);
    for(let j=1;j<n;j++)
      m.rod([w*(j/n-.5),bottom,0],[w*(j/n-.5),h,0],.019,.019,color,M.fabric,3);
    for(let j=0;j<4;j++) {
      const y=bottom+j*.25*(h-bottom);
      m.rod([-w*.5,y,0],[w*.5,y,0],.019,.019,color,M.fabric,3);
    }
  }

  define("basketball","shore",19.26,6.42,"static",(m,{lod})=>{
    const f=park(m,lod,14.18,26.75,0x297986,C.concrete);
    f.box(0,.041,0,13.71,.064,.149,C.cream,M.paint);
    arc(f.at(0,.063,0),1.81,1.81,.062,C.cream,lod?9:15,0,TAU,M.paint,true);
    for(const s of both) {
      const end=f.at(0,0,s*12.89,s===1?PI:0);
      end.box(0,.032,2.77,4.87,.059,5.54,0xc65839,M.paint);
      arc(end.at(0,.046,1.76),6.47,6.47,.062,C.cream,lod?8:15,0,PI,M.paint,true);
      line(end,[[0,0,-.11],[0,2.97,-.11],[0,3.54,1.33]],.115,C.blue);
      end.box(0,3.47,1.27,1.83,1.14,.161,C.white,M.paint);
      arc(end.at(0,3.05,1.72),.293,.293,.051,C.orange,lod?6:9,0,TAU,M.paint,true);
      if(!lod)for(const d of both)end.rod([.24*d,3.05,1.71],[.14*d,2.51,1.71],.022,.028,C.cream,M.fabric,3);
    }
    oval(f,2.34,.32,4.65,.296,.294,.296,C.orange,M.paint,lod?5:7);
  });

  define("tennis","shore",17.43,3.68,"static",(m,{lod})=>{
    const f=park(m,lod,12.32,24.38,0x438863,C.brick);
    net(f,lod,12.16,1.06);
    for(const s of both) {
      f.box(s*4.29,.041,0,.128,.071,23.64,C.cream,M.paint);
      f.box(0,.041,s*6.37,8.52,.07,.131,C.cream,M.paint);
    }
    f.box(0,.041,0,.124,.066,12.71,C.cream,M.paint);
    for(const s of both)oval(f,.41*s,.157,4.51+s*.22,.113,.113,.113,C.lime,M.paint,lod?5:7);
  });

  define("football","shore",27.84,4.92,"static",(m,{lod})=>{
    const f=park(m,lod,22.64,38.35,C.leaf,0x657855);
    for(let i=0;i<4;i++)f.box(0,.014,i*9.39-16.43,21.73,.024,4.67,0x49833e,M.paint);
    arc(f.at(0,.087,0),3.41,3.41,.077,C.cream,[18,12,8][lod],0,TAU,M.paint,true);
    f.box(0,.081,0,22.11,.079,.157,C.cream,M.paint);
    for(const s of both) {
      const goal=f.at(0,0,18.43*s);
      net(goal,lod,5.67,2.36);
      for(const d of both)line(goal,[[d*2.83,2.36,0],[d*2.83,2.32,1.42*s],[d*2.83,0,1.86*s]],.069,C.white);
      arc(goal.at(0,.092,0),6.48,5.71,.091,C.cream,lod?8:14,0,-s*PI,M.paint,true);
    }
    oval(f,0,.32,0,.276,.293,.291,C.white,M.paint,lod?5:7);
  });

  define("skatepark","shore",14.77,6.12,"static",(m,{lod})=>{
    const f=park(m,lod,18.71,12.63,0xa9aac0,C.concrete);
    const n=[17,11,7][lod];
    for(const s of both) {
      const pt=(i,d)=>[s*(3+5.88*sin(i*1.48/n)),4.27*(1-cos(i*1.48/n)),d*4.21];
      for(let j=0;j<n;j++){
        f.quad(pt(j,-1),pt(j,1),pt(j+1,1),pt(j+1,-1),j&1?C.plank:0xcc925f,M.wood);
        if(!(j&1))for(const d of both) {
          const p=pt(j+1,d);
          f.rod([p[0],0,p[2]],p,.083,.086,C.iron,M.metal,4);
        }
      }
      f.rod(pt(n,-1),pt(n,1),.176,.176,C.iron,M.metal,5);
    }
    line(f,[[-3,0,-1.61],[-3,1.12,-1.61],[3,1.12,-1.61],[3,0,-1.61]],.079,C.blue);
  });

  define("playground","shore",11.87,6.87,"swing",(m,{lod,world})=>{
    const f=park(m,lod,15.11,9.57,0xeaca91,0xc9a570);
    for(const s of both)line(f,[[s*2.41-3,0,1.75],[s*2.41-3,4.61,0],[s*2.41-3,0,-1.75]],.139,C.blue);
    f.rod([-5.91,4.61,0],[-.11,4.61,0],.168,.171,C.orange,M.paint,6);
    for(const s of both) {
      const swing=moving(world,f,t=>[-3.13+s*1.07,4.6,0,0,.29*sin(1.71*t+s)]);
      for(const d of both)swing.rod([d*.57,0,0],[d*.57,-3.69,0],.043,.042,C.iron,M.metal,4);
      swing.box(0,-3.71,0,1.27,.14,.67,C.red,M.paint);
      const x=3.81+s*.76;
      line(f,[[x,0,-2.61],[x,3.11,-2.14],[x,3.11,-.86],[x,.44,3.26],[x,.34,4.26]],.164,C.gold);
    }
    f.quad([3.06,3.11,-.87],[4.57,3.11,-.87],[4.57,.44,3.27],[3.06,.44,3.27],C.aqua,M.paint);
    for(let j=0;j<(lod?6:9);j++)f.box(3.83,.41*j,-2.6+.06*j,1.43,.11,.21,C.orange,M.paint);
  });

  define("amusement-rides","shore",10.5,9.83,"turn",(m,{lod,world})=>{
    const base=plinth(m,10.22,8.72,.87,C.concrete,M.rock,[13,9,7][lod]);
    carousel(moving(world,base,t=>[0,0,0,.58*t]),lod);
  });

  function slide(m,lod,radius,drop,color,dir) {
    const n=[31,22,14][lod];
    const pos=(i,d,up=0)=>{
      const u=i/n,a=dir*u*TAU*1.53;
      return [(radius+d)*sin(a),drop*(1-u)+.31+up,(radius+d)*cos(a)];
    };
    for(let i=0;i<n;i++) {
      m.quad(pos(i,-.89),pos(i,.89),pos(i+1,.89),pos(i+1,-.89),color,M.paint);
      for(const s of both)m.quad(pos(i,s*.89),pos(i,s*1.06,.76),pos(i+1,s*1.06,.76),pos(i+1,s*.89),color,M.paint);
      if(i%4===0){
        const p=pos(i,0);
        m.rod([p[0],-.73,p[2]],p,.17,.13,C.steel,M.metal,4);
      }
      if(!lod)m.rod(pos(i,-.11,.09),pos(i+1,-.11,.09),.112,.119,C.ice,M.falls,4);
    }
  }

  define("water-slides","shore",15.73,15.21,"flow",(m,{lod})=>{
    const f=plinth(m,15.17,11.67,.88,C.sand,M.sand,[14,10,8][lod]);
    for(const s of both) {
      const p=f.at(5.85*s,0,0);
      slide(p,lod,4.51,11.91,s>0?C.orange:C.blue,s);
      p.box(0,12.13,5.92,2.17,.23,1.87,C.cream,M.metal);
      if(lod<2)for(let j=0;j<14;j++)p.box(0,.82*j+.54,6.48,.93,.12,.19,C.steel,M.metal);
      for(const d of both)p.box(d*.51,6.07,6.48,.15,12.11,.13,C.iron,M.metal);
    }
    f.box(0,.081,-5.22,17.42,.27,5.46,0x359dba,M.falls);
  });

  define("aquapark","shore",17.89,17.88,"tip",(m,{lod,world})=>{
    const f=plinth(m,17.46,14.76,.97,C.cream,M.rock,lod?9:14);
    f.box(0,.21,0,23.38,.47,17.21,0x2d99c8,M.falls);
    slide(f.at(-3.31,.41,0),lod,4.34,10.28,C.gold,-1);
    slide(f.at(4.81,.4,-1.14),lod,3.21,6.31,C.pink,1);
    for(const s of both)for(const d of both) {
      f.rod([s*2.11,.14,4.77+d*1.41],[s*2.11,11.64,4.77+d*1.41],.21,.19,C.blue,M.metal,6);
      if(lod<2)f.rod([s*2.11,.14,4.77+d*1.41],[-s*2.11,11.64,4.77+d*1.41],.091,.089,C.steel,M.metal,4);
    }
    f.box(0,11.43,4.81,6.67,.47,4.12,C.steel,M.metal);
    const bucket=moving(world,f,t=>[0,13.64,5.51,0,1.38*(.5+.5*cos(.76*t))**6]);
    bucket.turn([[-1.28,1.29,C.red],[1.61,1.87,C.orange],[1.81,1.73,C.gold],[1.38,1.63,C.blue]],lod?7:11,M.paint);
  });
  Object.assign(X,{park,net,slide});

  // Fine-grained sand banks support the furniture at a common surveyed height.
  // The outer two rings darken through the tidal band down to the sea bed.
  function sand(m,lod,r,d=.76) {
    const n=[19,13,9][lod];
    m.turn([[-4.92,r,0x956c38,0,0,d],[-.27,r,0xbb9651,0,0,d],[.38,.93*r,0xd3ad62,0,0,d],
      [1.01,.79*r,C.sand,0,0,d]],n,M.sand,false);
    if(!lod) for(let j=0;j<7;j++){
      const a=j*2.39;
      oval(m,.815*r*cos(a),.883,.815*r*d*sin(a),.093,.079,.151,j&1?C.cream:0xc88161,M.sand,4);
    }
    return m.at(0,1.01,0);
  }

  function umbrella(f,lod,r,color) {
    const n=[12,10,6][lod];
    f.rod([0,0,0],[0,r*1.72,0],.058,.039,C.cream,M.metal,5,true);
    for(let i=0;i<n;i++) {
      const pair=[i,i+1].map(j=>{
        const a=TAU*j/n;
        return [[.57*r*cos(a),1.6*r,.57*r*sin(a)],[r*cos(a),1.35*r,r*sin(a)]];
      });
      const [[a,b],[d,e]]=pair,c=i&1?C.cream:color;
      f.tri([0,r*1.71,0],a,d,c,M.fabric);
      f.quad(a,b,e,d,c,M.fabric);
      if(!lod)f.tri(b,e,[(b[0]+e[0])*.5,r*1.26,(b[2]+e[2])*.5],c,M.fabric);
    }
  }

  function recliner(f,lod,color) {
    const points=[[-.99,.91],[-.57,.32],[.99,.32]];
    for(const s of both) {
      const x=s*.367;
      line(f,points.map(([z,y])=>[x,y,z]),.047,C.cream);
      for(const sign of both)
        f.rod([x,.015,.7*sign],[x,.32,.5*sign],.044,.04,C.plank,M.wood,5);
    }
    const n=lod===2?3:7;
    for(let i=0;i<n;i++) for(let j=0;j<2;j++) {
      const [a,b]=points[j],[c,d]=points[j+1],x=.72*(i/n-.5),u=x+.72/n;
      f.quad([x,b,a],[x,d,c],[u,d,c],[u,b,a],i&1?C.cream:color,M.fabric);
    }
    if(!lod)oval(f,0,.61,-.739,.322,.091,.119,C.white,M.fabric,6);
  }

  define("sun-lounger","shore",5.04,4.19,"static",(m,{lod})=>{
    const f=sand(m,lod,5);
    umbrella(f.at(0,0,-.96),lod,1.79,C.red);
    for(const s of both)recliner(f.at(.96*s,0,.6,-s*.27),lod,s>0?C.red:C.blue);
  });
  define("towel","shore",4.54,2.24,"static",(m,{lod})=>{
    const f=sand(m,lod,4.53);
    for(const s of both) {
      const t=f.at(s*.73,0,.34,s*.14), base=s>0?C.pink:C.aqua;
      t.box(0,.026,0,.89,.053,2.02,base,M.fabric);
      for(const end of both) {
        for(let j=0;j<3;j++)t.box(0,.058,end*(.91-.109*j),.88,.013,.054,j===1?C.gold:C.white,M.fabric);
        if(!lod)for(let j=-5;j<=5;j++)
          t.box(j*.077,.026,end*1.048,.025,.02,.095,C.white,M.fabric);
      }
      t.rod([-.394,.171,-.92],[.394,.171,-.92],.151,.151,tint(base,.72),M.fabric,[9,7,5][lod],true);
    }
    f.turn([[0,.64,C.plank],[.07,.62,C.sand],[.102,.281,C.timber],[.355,.224,C.plank]],lod?7:12,M.fabric);
  });
  define("changing-cabin","shore",6.64,4.99,"static",(m,{lod})=>{
    const f=sand(m,lod,6.61);
    for(let j=-1;j<=1;j++){
      const g=f.at(j*2.22,0,-.62),c=[C.red,C.aqua,C.gold][j+1];
      g.box(0,1.39,0,1.84,2.67,1.75,C.cream,M.wood);
      for(let i=-2;i<=2;i++)g.box(i*.352,1.39,.886,.19,2.64,.027,c,M.wood);
      g.box(0,1.07,.928,.98,2.13,.089,c,M.wood);
      g.tri([-.92,2.718,.87],[0,3.349,.87],[.92,2.718,.87],C.white,M.wood);
      for(const s of both)g.quad([0,3.35,-1.03],[s*1.05,2.63,-1.03],[s*1.05,2.63,1.03],[0,3.35,1.03],c,M.wood);
      if(!lod) {
        for(let i=0;i<4;i++)g.box(0,1.81-i*.11,.98,.71,.043,.041,C.cream,M.wood);
        g.box(.39,1.13,.983,.077,.24,.046,C.gold,M.metal);
      }
      g.box(0,.079,1.224,1.29,.158,.622,C.plank,M.wood);
    }
  });
  define("shower","shore",4.08,4.17,"showers",(m,{lod,world})=>{
    const f=sand(m,lod,4);
    f.rod([0,.017,0],[0,.16,0],1.53,1.54,C.plank,M.wood,[12,8,7][lod],true);
    f.rod([0,.02,0],[0,2.71,0],.171,.137,C.blue,M.paint,6,true);
    for(const s of both) {
      line(f,[[0,2.6,0],[s*.76,2.6,0],[s*.9,2.47,0]],.057,C.steel);
      f.rod([s*.9,2.41,0],[s*.9,2.5,0],.18,.081,C.iron,M.metal,7,true);
      if(!lod)f.rod([0,1.32,0],[s*.26,1.32,0],.059,.087,C.white,M.metal,6,true);
      const n=[10,7,4][lod];
      for(let i=0;i<n;i++) {
        const a=i*TAU/n;
        f.rod([.9*s+.112*cos(a),2.404,.112*sin(a)],[.9*s+.336*cos(a),.16,.336*sin(a)],
          .011,.021,C.ice,M.falls,3);
      }
      const drops=moving(world,f,t=>[s*.9,.192+(1.97-((t*2.9+s+2)%1.97)),0,t*.51]);
      for(let j=0;j<(lod?2:6);j++)oval(drops,.236*cos(j*2.11),0,.236*sin(j*2.11),.034,.081,.034,C.white,M.falls,4);
    }
  });

  function lifering(m,lod,r) {
    const n=[16,12,8][lod], mark=i=>[r*cos(i*TAU/n),r*sin(i*TAU/n),0];
    for(let j=0;j<n;j++)
      m.rod(mark(j),mark(j+1),.213*r,.21*r,Math.floor(j*8/n)&1?C.orange:C.white,M.paint,lod?5:7);
  }
  define("lifeguard-tower","shore",6.16,7.53,"static",(m,{lod})=>{
    const f=sand(m,lod,6.13);
    for(const s of both) {
      for(const t of both)f.rod([s*1.92,0,t*1.7],[s*1.29,5.08,t*1.19],.147,.118,C.white,M.wood,5);
      line(f,[[1.81*s,.281,1.55],[-1.51*s,2.477,1.36]],.078,C.timber);
      line(f,[[s*1.69,2.79,1.34],[s*1.69,3.57,1.34],[-s*1.69,3.57,1.34]],.076,C.cream);
      f.rod([s*.56,0,2.81],[s*.56,2.82,1.62],.063,.073,C.iron,M.metal,5);
    }
    f.box(0,2.71,0,3.82,.274,3.36,C.plank,M.wood);
    f.box(0,3.27,-.55,3.36,.91,2.03,C.red,M.paint);
    f.box(0,4.3,-.55,3.19,1.185,1.95,C.glass,M.glass);
    f.box(0,4.958,-.55,3.95,.187,2.69,C.gold,M.paint);
    X.canopy(f.at(0,5.05,-.55),3.94,2.66,lod,C.red);
    for(let i=1;i<=7;i++)f.box(0,i*.352,2.81-i*.149,1.165,.098,.163,C.plank,M.wood);
    lifering(f.at(1.11,3.48,1.44),lod,.385);
    if(!lod)for(const s of both)f.box(.776*s,4.29,.437,.093,1.22,.056,C.cream,M.metal);
  });
  define("lifeguard","shore",3.41,4.48,"static",(m,{lod})=>{
    const f=sand(m,lod,3.4);
    f.rod([-1.19,0,-.37],[-1.19,3.31,-.37],.064,.042,C.iron,M.metal,6);
    pennant(f.at(-1.19,2.44,-.37),C.gold,.81);
    person(f.at(0,0,.27),lod,C.red,{hands:[[-.23,1.51,.21],[.44,1,.43]],cap:C.gold,pants:C.red});
    lifering(f.at(.72,.79,.716),lod,.367);
  });
  define("vacationers","shore",6.11,4.71,"static",(m,{lod})=>{
    const f=sand(m,lod,6.07);
    umbrella(f.at(-1.35,0,-.53),lod,1.92,C.aqua);
    recliner(f.at(-1.49,0,.91,-.21),lod,C.red);
    for(const s of both)person(f.at(1.48+s*.667,0,.07,-s*1.39),lod,s>0?C.gold:C.blue,
      {lean:.083,reach:.39,cap:s>0?C.cream:0,skin:s>0?0x9b593a:0xdfa977});
  });
  Object.assign(X,{sand,recliner,umbrella,lifering});

  define("beach-bar","shore",9.72,7.92,"static",(m,{lod})=>{
    const f=sand(m,lod,9.71);
    X.palm(f.at(-4.52,0,-1.92),5.41,lod,.42);
    const g=f.at(.81,0,-1.27);
    g.box(0,.61,.09,6.69,1.22,2.52,0xad6e3d,M.wood);
    g.box(0,1.244,.34,7.18,.142,2.86,C.plank,M.wood);
    g.turn([[2.87,4.51,0x95602c,0,0,.58],[3.16,4.06,0xe2b358,0,0,.58],
      [4.23,1.77,0xdfa145,0,0,.54]],lod?9:14,M.wood,false);
    for(const s of both) for(const end of both)g.rod([s*2.85,0,end*1.1],[s*2.85,3.15,end*1.1],
      .136,.13,C.plank,M.wood,6,true);
    for(let i=-2;i<=2;i++) {
      const seat=g.at(1.25*i,0,2.38);
      seat.rod([0,0,0],[0,.91,0],.083,.076,C.iron,M.metal,5);
      seat.rod([0,.81,0],[0,.96,0],.328,.327,i&1?C.red:C.blue,M.paint,lod?5:8,true);
      if(!lod) {
        const glass=g.at(1.32*i,1.31,1.44);
        glass.turn([[0,.067,C.cream],[.248,.092,i&1?C.lime:C.pink],[.275,.088,C.ice]],6,M.glass);
        glass.rod([0,.17,0],[.112,.412,.09],.014,.013,C.white,M.metal,4);
      }
    }
    X.table(f.at(-4.54,0,1.99),lod,.63,C.red);
  });
  define("ice-cream","shore",4.25,4.98,"static",(m,{lod})=>{
    const f=sand(m,lod,4.19);
    f.box(0,.93,0,2.18,1.06,1.03,C.pink,M.paint);
    f.box(0,1.53,0,2.32,.19,1.19,C.white,M.metal);
    for(const s of both) {
      f.rod([s*.94,.42,-.57],[s*.94,.42,.57],.116,.116,C.iron,M.metal,5);
      for(const end of both) {
        f.rod([.94*s,.42,.55*end],[.94*s,.42,.68*end],.417,.417,C.navy,M.matte,lod?6:9,true);
        if(!lod)f.rod([.94*s,.42,.682*end],[.94*s,.42,.71*end],.247,.24,C.cream,M.metal,7,true);
      }
      f.rod([s*1.03,1.58,-.35],[s*1.03,2.78,-.35],.039,.042,C.white,M.metal,5);
    }
    X.canopy(f.at(0,2.36,0),2.82,1.79,lod,C.pink);
    f.rod([0,.59,.56],[0,1.01,.56],.028,.208,C.plank,M.wood,6,true);
    oval(f,0,1.154,.58,.219,.213,.146,C.cream,M.paint,[9,7,5][lod]);
    for(let j=0;j<4;j++)oval(f,j*.426-.639,1.66,.092,.183,.143,.179,
      [C.pink,C.cream,C.timber,C.lime][j],M.paint,[8,6,4][lod]);
    if(!lod)person(f.at(-.34,0,-1.18),lod,C.cream,{cap:C.red});
  });

  function ball(f,lod,r) {
    const n=[12,10,8][lod],k=[8,6,4][lod],p=(i,j)=>{
      const a=i*TAU/n,b=(j/k-.5)*PI;
      return [r*cos(a)*cos(b),r*sin(b),r*sin(a)*cos(b)];
    };
    for(let i=0;i<n;i++) {
      const color=i&1?C.cream:[C.blue,C.red,C.gold][(i/2)%3];
      f.tri([0,-r,0],p(i,1),p(i+1,1),color,M.paint);
      for(let j=1;j<k-1;j++)f.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),color,M.paint);
      f.tri([0,r,0],p(i+1,k-1),p(i,k-1),color,M.paint);
    }
  }
  define("volleyball-net","shore",13.41,5.98,"rally",(m,{lod,world})=>{
    const f=park(m,lod,9.58,18.64,0xe7be78);
    net(f,lod,9.72,2.43,1.53);
    // Horizontal velocity stays constant through each ballistic arc.
    ball(moving(world,f,t=>{
      const v=t/1.53%2, u=Math.min(v,2-v);
      return [.62*(2*u-1),1.42+11.47*u*(1-u),8*u-4,t*3.86];
    }),lod,.126);
    for(const s of both)person(f.at(.62*s,0,4.62*s,s>0?PI:0),lod,s>0?C.red:C.blue,
      {crouch:.12,lean:.215,hands:[[-.13,1.42,.621],[.13,1.42,.621]]});
  });
  define("balls","shore",3.41,2.39,"static",(m,{lod})=>{
    const f=sand(m,lod,3.39);
    for(const [x,r,z] of [[-.83,.41,.13],[.21,.47,-.36],[.87,.302,.44]])
      ball(f.at(x,r-.016,z,x*.41),lod,r);
    if(!lod) {
      const hoop=f.at(-.24,.041,1.03);
      arc(hoop,.42,.374,.043,C.orange,12,0,TAU,M.paint,true);
    }
  });
  define("sand-castle","shore",5.65,4.59,"static",(m,{lod})=>{
    const f=sand(m,lod,5.62),color=0xdbab61;
    for(const s of both) {
      f.box(0,.421,s*1.45,3.17,.82,.39,color,M.sand);
      f.box(s*1.54,.421,0,.39,.82,2.95,color,M.sand);
    }
    for(const [x,z,h,r] of [[0,0,2.31,.86],[1.54,-1.45,1.62,.49],[-1.54,-1.45,1.62,.49],
      [-1.54,1.45,1.28,.49],[1.54,1.45,1.28,.49]]) {
      const g=f.at(x,0,z),n=[10,8,6][lod];
      g.turn([[0,r*1.21,C.plank],[h-.153,r*.86,color],[h,r,C.sand]],n,M.sand,false);
      for(let j=0;j<n;j+=2)g.at(0,0,0,TAU*j/n).box(0,h+.075,r*.778,r*.54,.194,r*.39,color,M.sand);
      if(lod<2)g.box(0,h*.71,r*.921,.151,.277,.03,C.timber,M.rock);
    }
    f.rod([0,2.28,0],[0,3.46,0],.033,.026,C.plank,M.wood,5);
    pennant(f.at(0,2.89,0),C.red,.63);
    f.box(0,.248,1.64,.52,.496,.03,C.timber,M.sand);
    if(!lod)arc(f.at(0,.511,1.668),.34,.254,.077,C.sand,8,0,PI,M.sand);
  });
  Object.assign(X,{ball});

  // The casino is a shore pavilion. A fan of feathered lights and twin dome
  // lanterns distinguish its public entrance from the arches on the course.
  define("casino","shore",19.1,19.94,"static",(m,{lod})=>{
    const f=plinth(m,18.98,13.58,1.18,C.concrete,M.rock,[13,11,8][lod]);
    f.box(0,4.71,-1.08,23.39,9.42,10.64,0xf5c794,M.rock);
    const front=f.at(0,0,4.256);
    windows(front,21.79,9.17,11,2,0xf4ab55,0xaa5438,lod);
    for(const s of both) {
      const g=f.at(s*9.07,0,1.59);
      g.turn([[0,3.42,C.plank],[9.51,3.38,0xe8c092],[9.91,3.69,C.cream],
        [11.77,3.05,C.pine],[14.07,1.52,0x386750],[14.42,.36,C.gold]],[11,8,6][lod],M.rock,false);
      g.rod([0,14.31,0],[0,15.92,0],.188,.044,C.gold,M.metal,5);
      if(lod<2)for(let j=0;j<5;j++) {
        const a=g.at(0,0,0,(j-2)*.628);
        a.box(0,7.42,3.31,1.04,2.52,.118,C.lamp,M.light);
        if(!lod)line(a,[[-.61,8.74,3.41],[0,9.13,3.41],[.61,8.74,3.41]],.12,C.cream);
      }
      for(let j=0;j<2;j++) {
        const x=s*(2.61+2.01*j);
        front.rod([x,.61,.55],[x,8.93,.55],.458,.358,C.cream,M.rock,lod?6:9);
        front.box(x,8.739,.55,1.23,.51,1.15,C.white,M.rock);
      }
    }
    for(let j=0;j<6;j++)front.box(0,.071*(j+1),1.01,10.81,.142*(j+1),5.41-j*.73,C.cream,M.rock);
    front.box(0,4.7,1.44,5.99,.313,3.17,C.red,M.fabric);
    front.box(0,9.38,.26,12.41,.7,1.57,C.cream,M.rock);
    const fan=front.at(0,9.41,.68);
    for(let j=-4;j<=4;j++) {
      const a=.331*j, r=4.18-.53*Math.abs(j);
      fan.rod([0,0,0],[r*sin(a),r*cos(a),0],.176,.452,j&1?C.gold:C.red,M.paint,lod?4:6,true);
    }
    oval(fan,0,.578,.13,1.08,1.16,.41,C.cream,M.light,[10,7,5][lod]);
  });

  define("stadium-spectators","shore",15.28,12.56,"cheer",(m,{world,lod,phase})=>{
    const f=plinth(m,15.23,9.49,.89,C.concrete,M.rock,[13,11,8][lod]);
    for(let i=0;i<5;i++){
      const z=4.91-1.998*i,y=.38+1.159*i;
      f.box(0,y*.5,z,21.14,y,2.01,i&1?C.red:C.cream,M.paint);
      const n=[13,9,7][lod];
      // The torso is fixed to the seat line. The paired arms pivot at
      // shoulder height for an entire group, staggered by row.
      const rise=moving(world,f,t=>[0,y+1.332,z,0,1.42-.96*sin(t*2.731+phase-.843*i)]);
      for(let j=0;j<n;j++){
        const x=18.41*(j/(n-1)-.5);
        const color=[C.gold,C.blue,C.red,C.aqua,C.orange][(i+j*3)%5];
        const skin=(i+j)%3===0?0x9b523a:0xdfa678;
        const g=f.at(x,y,z);
        if(lod===0)for(const s of both)
          g.rod([s*.19,0,0],[s*.111,.78,0],.091,.118,C.navy,M.fabric,4);
        else g.rod([0,0,0],[0,.8,0],.182,.203,C.navy,M.fabric,4);
        g.rod([0,.71,0],[0,1.45,0],.202,.258,color,M.fabric,lod?4:6,true);
        g.rod([0,1.417,0],[0,1.751,0],.161,.146,skin,M.matte,lod?4:6,true);
        for(const s of both)rise.rod([x+s*.19,0,0],[x+s*.411,.583,0],.091,.063,skin,M.matte,4);
      }
    }
    for(const s of both) {
      f.rod([10.11*s,.01,-5.27],[9.85*s,9.76,-4.28],.293,.205,C.iron,M.metal,5);
      truss(f,[9.85*s,9.11,-4.41],[9.85*s,8.85,.32],.78,0,lod?5:9,.108,C.steel);
      f.box(10.49*s,2.59,-1.47,.231,5.34,6.11,C.steel,M.metal);
    }
    f.box(0,9.979,-2.61,21.29,.29,5.87,C.red,M.paint);
    f.box(0,9.704,.314,21.39,.364,.26,C.cream,M.paint);
  });

  define("open-stage","shore",12.53,11.38,"lights",(m,{world,lod})=>{
    const f=plinth(m,12.51,8.98,1.12,C.concrete,M.rock,[14,10,8][lod]);
    f.box(0,.52,0,17.1,1.04,9.35,C.timber,M.wood);
    f.box(0,3.54,-4.11,14.61,5.22,.381,C.navy,M.paint);
    f.box(0,7.79,-.56,16.91,.197,8.49,C.blue,M.paint);
    for(const s of both){
      truss(f,[s*7.52,1,1.52],[s*7.52,7.83,1.52],0,1.03,lod?7:13,.097,C.steel);
      truss(f,[-7.53,6.44,s*2.04],[7.54,6.44,s*2.04],1.22,0,lod?10:17,.091,C.steel);
      for(let j=0;j<3;j++) {
        const d=f.at(5.96*s,1.07+j*1.17,2.96);
        d.box(0,.57,0,1.27,1.13,.91,C.iron,M.metal);
        d.rod([0,.57,.45],[0,.57,.553],.466,.472,C.dark,M.matte,lod?6:9,true);
        if(!lod)d.rod([0,.57,.54],[0,.57,.62],.154,.121,C.steel,M.metal,7,true);
      }
      const beam=moving(world,f,t=>[3.71*s,6.46,2.03,-s*.7*sin(t*1.27),.82+.31*cos(.98*t)]);
      beam.rod([0,0,-.51],[0,0,.33],.341,.378,C.iron,M.metal,lod?6:9,true);
      beam.rod([0,0,.33],[0,0,.457],.306,.321,s>0?C.lamp:C.aqua,M.light,lod?6:9,true);
    }
    const mic=f.at(0,1.046,1.319);
    mic.rod([0,0,0],[0,1.58,0],.044,.039,C.iron,M.metal,5);
    mic.rod([0,1.551,.11],[0,1.546,-.346],.079,.054,C.steel,M.metal,5,true);
    person(mic.at(0,0,-.634),lod,C.pink,{spread:.26,hands:[[0,1.31,.629],[.572,1.667,.079]]});
    for(let i=-1;i<=1;i++) {
      const drum=f.at(i*1.157,1.639,-1.75);
      drum.rod([0,-.62,0],[0,.43,0],.461,.551,C.red,M.paint,lod?6:9,true);
      drum.rod([0,.43,0],[0,.49,0],.536,.548,C.cream,M.fabric,8,true);
    }
    if(!lod)for(const s of both) {
      const stand=f.at(2.06*s,1.04,-1.08);
      stand.rod([0,0,0],[0,1.49,0],.051,.045,C.steel,M.metal,4);
      stand.rod([0,1.44,0],[0,1.53,0],.69,.13,C.gold,M.metal,9,true);
    }
  });

  // Wind direction is in world space. Convert it once to the attachment
  // frame so pennants still trail downwind in the reverse layout.
  define("wind-response","shore",8.84,9.94,"wind",(m,{lod,world})=>{
    const f=plinth(m,8.78,5.52,1.17,C.plank,M.wood,[12,10,8][lod]);
    for(let i=-1;i<=1;i++) {
      const h=7.98-1.32*Math.abs(i),x=3.38*i,yaw=f.yaw;
      f.rod([x,0,0],[x,h,0],.113,.074,C.white,M.metal,lod?5:7,true);
      f.rod([x,0,0],[x,.81,0],.31,.246,C.iron,M.metal,lod?6:9,true);
      const flag=moving(world,f,(t,water)=>{
        const wx=water?.windX??2,wz=water?.windZ??-1,mag=Math.min(1,Math.hypot(wx,wz)/7);
        return [x,h-.82,0,atan2(-wz,wx)-yaw+.126*mag*sin(t*3.71+i),.19*sin(t*4.06+i),-.42*(1-mag)];
      });
      const n=[7,5,3][lod],color=i<0?C.orange:i===0?C.red:C.aqua;
      const edge=(u,s)=>[u*2.69,.076*sin(u*8.6)+s*.672*(1-.59*u),.222*sin(u*7.16)];
      for(let j=0;j<n;j++) {
        const a=j/n,b=(j+1)/n;
        flag.quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),j===2?C.cream:color,M.fabric);
      }
    }
  });

  // Three open decks with a continuous switchback lane at the rear.
  define("parking-garage","shore",16.18,10.6,"static",(m,{lod})=>{
    const f=plinth(m,16.12,12.88,.96,C.concrete,M.rock,[18,14,10][lod]);
    const pitch=3.38;
    for(const s of both) for(const j of [-2,-1,0,1,2]){
      const x=j*5.61,z=s*6.92;
      f.box(x,3.39,z,.57,6.85,.66,C.concrete,M.rock);
      if(!lod) for(const y of [0,pitch])f.box(x,y+.74,z,.61,.48,.69,C.gold,M.paint);
    }
    for(let i=0;i<3;i++){
      const level=f.at(0,i*pitch,0),sense=i&1?-1:1;
      level.box(0,-.157,2.117,23.64,.327,11.31,C.steel,M.rock);
      level.box(0,-.142,7.78,23.83,.439,.28,C.cream,M.rock);
      level.box(0,.41,7.83,23.82,.128,.139,C.blue,M.metal);
      if(!lod) level.box(0,-.116,7.954,23.81,.192,.063,C.orange,M.paint);
      for(const s of both) {
        level.box(s*9.91,-.157,-5.51,3.82,.327,3.94,C.steel,M.rock);
        level.box(s*11.76,.36,.19,.16,.68,15.21,C.cream,M.rock);
      }
      for(let j=-2;j<=2;j++) {
        const x=3.48*j;
        level.box(x-1.6,.029,4.52,.11,.031,5.21,C.cream,M.paint);
        if((j+2+i)%4===0||lod===2&&j%2)continue;
        car(level.at(x,.026,4.52,j===i?PI:0),lod,[C.gold,C.blue,C.red,C.cream,C.navy][(j+2+i)%5]);
      }
      if(i===2)break;
      const lane=(u,s,height=0)=>[sense*(16*u-8),pitch*u+.01+height,-5.51+s*1.94];
      level.quad(lane(0,-1),lane(0,1),lane(1,1),lane(1,-1),C.iron,M.rock);
      level.quad(lane(0,-.023,.024),lane(0,.023,.024),lane(1,.023,.024),lane(1,-.023,.024),C.cream,M.paint);
      for(const s of both) {
        level.rod(lane(0,s),lane(1,s),.18,.181,C.steel,M.metal,lod?4:6);
        if(!lod)for(let k=1;k<7;k++){
          const [x,y,z]=lane(k/7,s);
          level.rod([x,y,z],[x,y+.86,z],.05,.05,C.gold,M.metal,4);
        }
      }
    }
    const sign=f.at(-9.24,6.78,6.74);
    sign.box(0,1.31,0,3.28,2.67,.24,C.blue,M.paint);
    sign.box(0,1.31,.154,2.64,.337,.09,C.white,M.paint);
    sign.tri([1.51,1.31,.224],[.37,2.36,.224],[.37,.26,.224],C.white,M.paint);
  });

  // A low wooden sun bed with a separate roll cushion, a folded cloth
  // and a side table. Unlike the recliner the back is horizontal.
  define("beach-bed","shore",4.92,5.04,"static",(m,{lod})=>{
    const f=sand(m,lod,4.89);
    for(const s of both) {
      const bed=f.at(1.34*s,.31,0,-s*.13);
      for(const x of both)for(const z of both)bed.box(x*.39,-.15,z*.984,.104,.34,.11,C.timber,M.wood);
      bed.box(0,.03,0,1.12,.148,2.37,C.plank,M.wood);
      bed.box(0,.211,0,1.014,.23,2.24,C.cream,M.fabric);
      bed.rod([-.46,.48,-.912],[.46,.48,-.912],.163,.165,C.aqua,M.fabric,[12,8,6][lod],true);
      bed.box(0,.39,.66,1.09,.135,.66,s>0?C.orange:C.blue,M.fabric);
      if(!lod)for(const x of both) bed.box(x*.468,.468,.66,.036,.03,.642,C.cream,M.fabric);
    }
    const table=f.at(0,0,.392);
    table.turn([[0,.332,C.timber],[.086,.241,C.plank],[.526,.13,C.plank],[.58,.521,C.timber],
      [.664,.521,C.plank]],lod?7:13,M.wood);
    if(lod<2)for(const s of both) {
      const cup=table.at(.23*s,.664,0);
      cup.turn([[0,.094,C.red],[.241,.129,C.orange],[.269,.128,C.cream]],lod?5:7,M.paint);
      cup.rod([0,.27,0],[.103,.458,0],.014,.015,C.red,M.paint,4);
    }
    umbrella(f.at(0,0,-1.69),lod,2.26,C.aqua);
  });
})();
