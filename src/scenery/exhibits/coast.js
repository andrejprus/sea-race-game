(() => {
  "use strict";
  const X = SeaRace.sceneryKit.exhibits, define = X.library("coast");
  const { TAU,M,C,mix,tint,both,moving,line,arc,oval,stone,plinth } = X;
  const { sin,cos,PI } = Math;
  const basalt=0x493937,granite=0x536069,wood=0x62402e;

  // Barrel vault assembled from wedge-shaped prismatic stones. No opaque
  // slab spans the negative space. Adjacent spans share the last abutment.
  function vault(m,lod,rise,span,depth,thick,c,mat,edge) {
    const blocks=[13,9,6][lod];
    const point=(i,r,z)=>[cos(PI*i/blocks)*(span*.5+r),sin(PI*i/blocks)*(rise+r),z*depth*.5];
    for(let i=0;i<blocks;i++) {
      const color=tint(c,.855+.131*cos(i*2.65));
      const size=thick*(1.17+.267*cos(i*2.3)), next=thick*(1.17+.267*cos((i+1)*2.3));
      m.quad(point(i,0,-1),point(i+1,0,-1),point(i+1,0,1),point(i,0,1),tint(color,.76),mat);
      m.quad(point(i,size,-1),point(i,size,1),point(i+1,next,1),point(i+1,next,-1),color,mat);
      for(const s of both) {
        const p=point(i,0,s),q=point(i+1,0,s);
        m.quad(p,q,point(i+1,next,s),point(i,size,s),color,mat);
        if(edge && (lod===0||!(i&1)))m.rod(p,q,.123,.123,edge,mat===M.ice?M.ice:M.light,4);
        if(!lod) m.rod(point(i,.28,s),point(i,size*.85,s),.061,.082,tint(c,.61),mat,4);
      }
    }
    for (const sign of both) {
      stone(m.at(sign*(span*.5+thick*.6),-1.6,0),thick*.95,rise+2,depth*.759,c,6,mat,sign*.096);
    }
  }

  define("ice-tunnel","shore",17,15.2,"static",(m,{lod})=>{
    vault(m,lod,9.3,17.4,13.2,3.72,C.ice,M.ice,C.snow);
    for(const sign of both){
      const next=m.at(10.73*sign,-1.69,1.73);
      stone(next,3.99,13.5,6.41,0x6bb2d1,6,M.ice,sign*.12);
      if(lod===2) continue;
      for(let i=0;i<6;i++) {
        const x=sign*(i+1)*1.18, h=9.3*Math.sqrt(1-(x/8.71)**2);
        m.rod([x,h+.74,6.33],[x-.2,h-1.99-.63*cos(i),6.77],.57,.013,C.snow,M.ice,lod?4:6);
      }
    }
    if(!lod) line(m,[[-8.1,10.22,6.73],[-5.68,10.31,6.72],[-2.13,11.38,6.87],[.04,10.87,6.92]],.085,0x9cfefe,M.ice);
  });

  define("cave-multi-exit","shore",24.2,15,"static",(m,{lod})=>{
    for(const s of both) vault(m.at(7.85*s,0,-1.12,-.36*s),lod,8.5,11.3,14,3.42,basalt,M.rock,C.orange);
    for(let i=-3;i<=3;i++) {
      const a=i/4;
      const x=5.28*i;
      m.turn([[-3,2.46,basalt,x,-8,1.25],[8.6,2,C.rust,x+a,-7,1.25],[13.2+.65*cos(a*7),1.69,basalt,x,-6,1.14]],6,M.rock,false);
    }
    if (lod<2) line(m,[[-2.2,11.2,5.17],[.4,8.61,5.67],[.6,3.17,4.82],[-.46,-1.12,4.6]],.23,C.orange,M.lava,5);
  });

  define("glowing-vault","shore",16,14.2,"static",(m,{lod})=>{
    vault(m,lod,8.14,15.35,12.58,3.37,0x514258,M.rock,0xff7b2c);
    const n=[18,13,7][lod];
    for(let i=1;i<n;i++) {
      const a=i*PI/n,x=cos(a)*7.5,y=sin(a)*8.1;
      const z=4.14+sin(a*16)*1.04;
      m.rod([x,y+.72,z],[x*.74,y*.68,z+.48],.46,.047,i%2?C.orange:C.gold,M.lava,5);
      if(!lod)m.rod([x,y+.41,-z],[x*.73,y*.73,-z+.23],.39,.039,0xf56929,M.lava,5);
    }
  });

  function cypress(m,ctx,h,leaf=true) {
    const {lod}=ctx;
    m.rod([0,-3.3,0],[.12*h,.83*h,.04*h],h*.085,h*.032,wood,M.wood,lod?5:8);
    const n=[7,5,3][lod];
    for(let i=0;i<n;i++) {
      const branch=m.at(0,0,0,i*TAU/n);
      const high=h*(.59+.14*sin(i*2.73));
      const root=h*(.18+.04*cos(i*2));
      line(branch,[[0,h*.29,0],[root*.71,h*.117,0],[root,-1.8,0]],h*.027,wood,M.wood);
      branch.rod([.04*h,.45*h,0],[.29*h,high,0],.046*h,.015*h,wood,M.wood,5);
      if (leaf) oval(branch,.29*h,high+.11*h,0,.17*h,.153*h,.19*h,
        mix(C.pine,C.leaf,.41+.38*sin(i*2.51)),M.leaf,lod?5:7);
      if(!lod && i%2===0) line(branch,[[.25*h,high,0],[.19*h,.33*h,.02*h],[.23*h,.1*h,0]],.064,C.pine,M.leaf);
    }
    if(leaf) oval(m,.12*h,.87*h,.04*h,.29*h,.182*h,.22*h,C.leaf,M.leaf,lod?5:8);
  }

  define("flooded-forest","water",15,14.4,"wind",(m,ctx)=>{
    cypress(m.at(4,0,-2),ctx,12.96);
    cypress(m.at(-6,0,2),ctx,10.78);
    cypress(m.at(.3,0,4.5),ctx,8.4,false);
    if(ctx.lod<2) {
      cypress(m.at(-7,0,-6),ctx,7.77);
      m.rod([7.21,1.01,3.29],[-1.2,-.63,6.55],.41,.63,wood,M.wood,7,true);
    }
  });

  define("narrow-strait","shore",15.6,10.78,"wind",(m,ctx)=>{
    for (const sign of both) {
      const bank=m.at(7.13*sign,0,0,-sign*.3);
      stone(bank,4.25,3.98,10.6,0x665549,7,M.rock,.24*sign);
      cypress(bank.at(sign*1.33,1.06,2.56),ctx,8.66);
      if(!ctx.lod) line(bank,[[0,6.6,1],[1.78,4.1,.4],[1.96,.29,-.32]],.128,C.pine,M.leaf);
    }
  });

  define("swamp","water",11.6,4.5,"wind",(m,{lod,q})=>{
    const n=[17,11,7][lod];
    for(let i=0;i<n;i++){
      const x=7.65*cos(TAU*i/n),z=5.3*sin(TAU*i/n);
      stone(m.at(x,-1.02,z),2.77,1.47,2.15,0x65713e,6,M.rock);
      for(let j=-2;j<=2;j++) {
        const r=m.at(x+j*.31,0,z,q(-PI,PI)),h=q(1.9,3.57);
        r.rod([0,-.4,0],[.24,h,0],.097,.05,0x667738,M.leaf,4);
        r.rod([.24,h-.39,0],[.29,h+.18,0],.118,.12,C.rust,M.leaf,5,true);
        if(!lod) r.tri([-.15,.6,0],[.065,.16,0],[-.72,h*.76,.07],0x819c47,M.leaf);
      }
    }
  });

  Object.assign(X,{vault,cypress});

  function palm(m,h,lod,lean=1) {
    m.turn([[-.7,.34,wood],[h*.47,.255,C.plank,lean*.41],[h,.164,wood,lean]],lod?5:7,M.wood);
    const top=m.at(lean,h,0),n=[9,7,5][lod];
    for(let i=0;i<n;i++) {
      const leaf=top.at(0,0,0,i*TAU/n),l=h*(.41+.057*cos(i*5));
      const c=mix(0x216948,0x84a345,.44+.41*sin(3.21*i));
      for(const s of both) {
        const a=[0,.07,0],b=[s*l*.176,l*.139,l*.48],d=[0,l*.233,l*.44],e=[0,-.52,l];
        leaf.tri(a,b,d,c,M.leaf);leaf.tri(b,e,d,tint(c,.87),M.leaf);
        if(!lod) for(let j=1;j<=4;j++) {
          const u=j/6;
          leaf.tri([0,.56-u*.22,l*u],[.71*s,.31-u*.38,l*(u+.17)],[0,.57-u*.29,l*(u+.12)],c,M.leaf);
        }
      }
      if(!lod && i%3===0) oval(leaf,0,-.31,.26,.17,.22,.21,0x8c6637,M.wood,6);
    }
  }

  // A low segmented sand bank stays open at both ends of the lagoon.
  function beach(m,lod,radius,spread,thickness,shelf) {
    const n=[20,14,9][lod];
    const section=(i)=>{
      const u=i/n,a=spread*(u-.5);
      const r=radius+.43*sin(4*a);
      const w=thickness*(.28+.72*(sin(PI*u)**.49));
      const row=(v,y)=>[sin(a)*(r+w*v),y+shelf,-cos(a)*(r+w*v)];
      return [row(-1.28,-2.61),row(-.85,-.08),row(-.43,.55),row(.27,1.52+.19*sin(7*a)),row(.91,-.08),row(1.33,-2.86)];
    };
    let prev=section(0);
    for(let i=1;i<=n;i++) {
      const next=section(i),colors=[0xbaa978,0xf6e6b1,0xf6d894,0xf6dfb1,0xbdb387];
      for(let j=0;j<5;j++) m.quad(prev[j],next[j],next[j+1],prev[j+1],colors[j],M.sand);
      prev=next;
    }
    for(const i of [0,n]){
      const row=section(i);
      for(let j=1;j<5;j++) m.tri(row[0],row[j],row[j+1],C.sand,M.sand);
    }
  }

  define("sand-spit","shore",17.1,8.35,"wind",(m,{lod})=>{
    const f=m.at(0,0,8.37);
    beach(f,lod,12.31,2.52,4.23,0);
    palm(m.at(-3.48,1.07,-3.95),6.12,lod,-1.31);
    palm(m.at(-6,1.12,-2.8),4.47,lod,.61);
    for(let i=-2;i<=2;i++) stone(m.at(i*1.41,.295,-1.12),.76,.53,.42,0xf8cebd,lod?5:8,M.sand);
  });

  define("atoll","shore",17,8.51,"wind",(m,{lod})=>{
    beach(m,lod,10.48,5.46,3.8,0);
    for (const a of [-1.57,-1.23,.757]) palm(m.at(10.49*sin(a),.97,-10.49*cos(a)),5.42+.47*sin(a),lod,.63);
  });

  define("lagoon","shore",19.75,8.81,"wind",(m,{lod})=>{
    beach(m,lod,13.16,4.39,4.12,-.38);
    for(const sign of both){
      palm(m.at(12.89*sign,.68,.88),6.36,lod,sign*1.16);
      stone(m.at(sign*8.46,-1.48,-9.6),4.41,6.42,3.61,0x887763,lod?5:8,M.rock);
    }
  });

  define("shallows","bed",12.46,1.42,"static",(m,{lod})=>{
    const n=[8,6,4][lod];
    for(let i=0;i<n;i++) {
      const f=m.at((i/(n-1)-.5)*15,.23*cos(i*2),1.33*sin(i),i*.54);
      f.turn([[-2.78,4.06,0x958667,0,0,.54],[.02,3.96,0xdec99d,0,0,.51],[.9,1.97,C.sand,0,0,.56]],
        lod?6:9,M.sand,false);
    }
  },{depth:3.88});

  define("sea-aquarium","shore",11.64,8.82,"aquarium",(m,{lod,world})=>{
    const dock=plinth(m,10.77,7.83,.842,C.concrete,M.rock,lod?7:13);
    const n=[15,9,7][lod];
    dock.box(0,3,-.24,15.42,6.18,3.09,0x166484,M.glass);
    const glass=moving(world,dock,t=>[1.63*sin(.426*t),3.49+.42*cos(.62*t),1.78,PI*.5]);
    for(let i=0;i<(lod===2 ? 3 : 7);i++) X.fish(glass.at(i%2,.88*sin(i*2),-4.81+i*1.42),1.23,i%2?C.gold:0x9be2e4,lod);
    for(let i=0;i<=n;i++){
      const a=PI*(i/n-.5);
      const x=7.78*sin(a),z=5.24*cos(a);
      dock.rod([x,0,z],[x,6.24,z],.086,.092,C.cream,M.metal,4);
      if(i){
        const prev=a-PI/n;
        for(const y of [.12,6.26])dock.rod([x,y,z],[7.78*sin(prev),y,5.24*cos(prev)],.184,.184,C.cream,M.paint,5);
      }
    }
    dock.turn([[6.23,8.07,C.white,0,0,.73],[6.68,8.16,C.blue,0,0,.74],[7.46,5.6,C.aqua,0,0,.71]],n,M.metal);
  });
  Object.assign(X,{palm,beach});

  function serac(m,lod,w,h,depth,c,tilt) {
    const n=[9,7,5][lod], slip=tilt*w;
    m.turn([[-4.82,.81*w,0x29698f,0,0,depth/w],
      [.07,w,0x65b3d6,0,0,depth/w],[h*.26,.97*w,c,slip*.22,0,depth/w],
      [h*.86,.78*w,C.ice,slip,0,depth/w],[h*.92,.83*w,C.snow,slip,0,depth/w],
      [h,.55*w,0xf4fcff,slip*1.25,0,depth/w]],n,M.ice,false);
    if(lod===2)return;
    for(const s of both) {
      const x=w*(s*.41+tilt);
      line(m,[[x,h*.91,depth*.69],[x-w*.1,h*.67,depth*.75],[x-slip*.48,h*.24,depth*.87]],
        w*.02,0x387da9,M.ice);
      if(!lod) m.rod([x,h*.935,depth*.654],[x-.3,h*(.78+.04*s),depth*.778],
        w*.091,.033,C.snow,M.ice,5);
    }
  }

  define("glacier","shore",27,27,"static",(m,{lod})=>{
    for(let i=-3;i<=3;i++) {
      const h=21.5+5*cos(i*2.7), d=4*cos(i*.84);
      serac(m.at(i*6.37,0,-4.32),lod,4.91,h,8.52,C.ice,i*.067);
      if(lod<2||!(i&1))serac(m.at(i*5.61-.84,0,4.17+d),lod,4.2,h*.46,4.6,0x7ad4db,-.34);
    }
    if(!lod) for(let j=0;j<12;j++) stone(m.at(17*sin(9*j),-.5,13+2*cos(j)),
      1.8,1.9+.68*sin(j),1.4,C.snow,5,M.ice);
  });

  define("ice-canyon","shore",21.2,22,"static",(m,{lod})=>{
    for (const s of both)for(let j=-1;j<=1;j++) {
      const x=s*(10.3+1.25*cos(3*j))+j*1.65;
      serac(m.at(x,0,j*7.81,-.32*j),lod,5.1,17.4-j*3.43,5.96,0x66b2d8,-s*.44);
      if(!lod)for(let k=-2;k<=2;k++) m.rod([x-s*2.5,10,j*7+k*1.4],[x-s*4,.43,j*7+k*1.4],
        .75,.17,0x5ca8be,M.ice,4);
    }
  });

  define("ice-labyrinth","water",20.2,10.3,"static",(m,{lod})=>{
    for(const [x,z,len,angle] of [[-10,-9,12,.18],[6,-10,16,-.05],[-9,2,12,-.32],
      [10,2,15,1.54],[-5,11,15,.08],[1,1,7,.99]]) {
      const wall=m.at(x,0,z,angle),n=lod===2 ? 2:4;
      for(let j=0;j<n;j++)
        serac(wall.at(len*((j+.5)/n-.5),0,0),lod,len*.66/n,5.5+3*cos(j*2.3+x),2.21,C.ice,.13);
    }
  });

  define("snow-cliff","shore",22,19.5,"static",(m,{lod})=>{
    for(let j=-2;j<=2;j++) {
      const h=14.5+4.4*cos(.76*j-1.42), f=m.at(j*6.36,0,-1.28+3*cos(1.38*j),.28*j);
      stone(f,5.34,h,6.42,0x4a6179,[8,6,5][lod],M.rock,j*.06);
      serac(f.at(0,h*.59,.1),lod,5.62,h*.44,6.51,C.snow,-.09);
      if(lod===0) stone(f.at(0,-.8,5.88),3.7,5.2,3.8,C.snow,6,M.snow);
    }
  });

  // Puffs rise downwind, grow and dissipate with a smooth envelope.
  // Replaying the same time restores every particle without an emitter pool.
  function plume(m,{world,lod,phase},h,color,w=1) {
    for(let j=0;j<[4,3,2][lod];j++) {
      const puff=moving(world,m,(t,water)=>{
        const cycle=t*.239+phase/TAU+j*.265, u=cycle-Math.floor(cycle);
        const dx=(water?.windX??1)*.063, dz=(water?.windZ??.34)*.063;
        return [w*(.19*sin(t*.91+j)+dx*u*u),h*u,w*(.27*cos(t+j)+dz*u*u),j*.86+u*1.26,0,0,.001+.999*sin(PI*u)**.74];
      });
      const r=w*(.54+.148*j);
      oval(puff,0,0,0,r,r*.79,r*.78,color,M.falls,lod?4:6);
      if(!lod) oval(puff,.43*r,.47*r,0,r*.69,r*.58,r*.52,tint(color,1.17),M.falls,5);
    }
  }

  define("rifts","shore",17.1,12.3,"static",(m,{lod})=>{
    for(const s of both) for(let i=-1;i<=1;i++) {
      const x=s*(6.33+sin(i)), z=i*6.02, h=8.42+3.46*cos(4.39*i+s);
      const f=m.at(x,0,z,-s*.13);
      stone(f,4.71,h,4.84,0x3f343b,[8,6,4][lod],M.rock,s*.42);
      const a=-s*4.29;
      line(f,[[a*.93,.21,1.51],[a,h*.24,1.57],[a*.69,h*.32,2.07],[a*.49,h*.57,3.1]],
        .133,C.orange,M.lava);
      if(!lod) line(f,[[a*.69,h*.32,2.07],[a*.71,h*.46,2.75],[-s*.52,h*.72,3.42]],.067,C.red,M.lava);
    }
    for (let i=-3;i<=3;i++) stone(m.at(i*1.86,-.41,12.9+cos(i)),1.44,1.51+.64*sin(3.6*i),1.25,basalt,5);
  });

  function pool(m,lod,r,h,color,rim) {
    m.turn([[-2.52,r,granite],[h*.52,r*.97,tint(rim,.61)],[h*.88,r*.93,rim],[h,r*.81,tint(rim,1.31)],
      [h*.94,r*.74,color],[h*.82,r*.69,color]], [14,10,7][lod],M.rock,false);
    oval(m,0,h*.876,0,r*.74,.053,r*.74,color,M.falls,[14,10,7][lod]);
  }
  define("sulfur-spring","shore",11.5,6.82,"venting",(m,c)=>{
    pool(m,c.lod,7.63,1.63,0x709a58,0xffbc2c);
    for(let i=0;i<3;i++) {
      const f=m.at(3.54*cos(2*i),.63,2.8*sin(2*i));
      pool(f,c.lod,1.88,1.52,C.gold,0xc0ad35);
      if(i!==1)plume(f.at(0,1.4,0),c,3.55,C.cream,.78);
    }
    for(let i=-2;i<=2;i++)stone(m.at(3*i,0,-6.82),2.03,4.11+1.51*cos(i),2.17,0x8e7042,c.lod?5:7);
  });

  define("geyser","shore",9.5,18.3,"jet",(m,c)=>{
    pool(m,c.lod,9,1.67,C.aqua,0x9b7a59);
    const jet=moving(c.world,m,t=>[0,.21-6.55*(.5+.5*cos(.75*t))**2,0,t*.53]);
    for(let j=0;j<6;j++) {
      const f=jet.at(0,0,0,TAU*j/6), h=16.09-1.42*j;
      const end=[0,h,1.74+.32*j];
      f.rod([0,0,.22],[.17,h*.79,.94],.74,.4,C.aqua,M.falls,c.lod?5:7);
      f.rod([.17,h*.79,.94],end,.52,.33,C.ice,M.falls,c.lod?5:7);
      f.rod(end,[.58,h-2.7,4.62],.31,.048,C.white,M.falls,5);
      if(c.lod<2)for(let k=1;k<5;k++) oval(f,.47,k*1.7+.8,4.51+.22*k,.139,.34,.15,C.snow,M.falls,4);
    }
    plume(jet.at(0,13.21,0),c,2.84,C.white,1.51);
  });

  define("steam","shore",9.6,11.5,"venting",(m,c)=>{
    for(let i=-1;i<=1;i++) {
      const f=m.at(i*4.66,0,.88*cos(i*4));
      stone(f,3.17,2.32,2.95,basalt,c.lod?5:7);
      f.turn([[1.74,1.31,C.rust],[2.43,.88,C.concrete],[2.51,.68,C.iron]],c.lod?6:9,M.rock);
      plume(f.at(0,2.48,0),c,7.24-1.31*Math.abs(i),0xb2bbbf,1.41);
    }
  });
  Object.assign(X,{plume,pool});

  define("delta-estuary","shore",17.9,7.23,"wind",(m,c)=>{
    // Three diverging bars of silt with reeds on the deposited (inner) face.
    for(let i=-1;i<=1;i++) {
      const bank=m.at(i*8.15,-.96,2.52*cos(3*i),i*.37);
      bank.turn([[-2,3.8,0x443626,0,0,2.83],[.8,3.72,0x8b6a45,0,0,2.72],
        [1.73,2.7,0x988442,0,-1.04,3.42],[2.12,1.98,0x6d831e,0,-1.66,3.79]],
        [13,9,7][c.lod],M.sand,false);
      cypress(bank.at(0,1.48,-4.73),c,5.51);
      for(let j=0;j<[16,10,6][c.lod];j++) {
        const a=TAU*j/11,x=1.77*cos(a),z=5.07*sin(a);
        bank.rod([x,.72,z],[x+.56,2.68+.54*cos(j),z+.29],.164,.036,C.lime,M.leaf,4);
      }
    }
  });

  define("grass-islets","water",11.87,2.77,"drift",(m,{world,lod,phase})=>{
    for(let i=0;i<3;i++) {
      const a=i*TAU/3;
      const f=moving(world,m,t=>[5.72*cos(a)+.43*sin(t*.71+phase),0,3.46*sin(a)+.39*cos(t*.87+i),a],
        {length:5.9,beam:6.34,draft:.38});
      f.turn([[-.51,2.54,wood],[.23,3.53,C.pine],[.53,3.24,C.leaf],[.67,1.96,C.lime]],lod?7:13,M.leaf);
      const n=[16,10,6][lod];
      for(let j=0;j<n;j++){
        const d=TAU*j/n;
        const leaf=f.at(2.03*cos(d),.42,2.03*sin(d),-d);
        leaf.tri([-.19,0,0],[.18,0,.03],[.71,1.19+.59*sin(d*7),0],j&1?C.pine:C.leaf,M.leaf);
        if(!lod)leaf.rod([.81,-.12,0],[1.13,-1.18,.21],.071,.029,wood,M.wood,4);
      }
    }
  });

  define("giant-lilies","water",9.94,1.62,"float",(m,{world,lod})=>{
    for(const [x,z,r] of [[-2.58,2.55,3.62],[3.58,-1.79,4.01],[-3.94,-4.11,2.52]]){
      const f=moving(world,m,t=>[x,0,z,.131*sin(t*.61+x)],{length:r*1.72,beam:r*1.63,draft:.181});
      const n=[16,11,7][lod];
      const pt=i=>[r*cos(i*TAU/n),.118,r*sin(i*TAU/n)];
      for(let j=1;j<n;j++) {
        const a=pt(j),b=pt(j+1);
        f.tri([0,.076,0],a,b,j&1?0x447f43:0x538646,M.leaf);
        f.quad(a,b,[b[0],.45,b[2]],[a[0],.45,a[2]],C.lime,M.leaf);
        if(!lod) f.rod([0,.14,0],a,.027,.014,C.lime,M.leaf,4);
      }
      for(let j=0;j<(lod?6:11);j++){
        const a=j*2.39;
        f.rod([0,.14,0],[.89*cos(a),.83+.24*sin(j),.89*sin(a)],.36,.124,j&1?C.pink:C.cream,M.paint,lod?4:6,true);
      }
      oval(f,0,.64,0,.36,.33,.36,C.gold,M.paint,lod?4:7);
    }
  });

  define("fallen-trunks","shore",15.32,7.68,"wind",(m,c)=>{
    for(let i=0;i<2;i++) {
      const f=m.at(0,0,i*3.4-1.68,.22-i*.58);
      f.rod([-9,2.29,0],[10.78,-.47,0],1.13,.53,wood,M.wood,[9,7,5][c.lod],true);
      stone(f.at(-8.1,-.28,0),3.49,2.21,3.19,0x676443,6,M.rock);
      for(let j=0;j<7;j++){
        const q=f.at(-8.99,2.29,0), a=TAU*j/7;
        line(q,[[0,0,0],[-1.52,2.12*cos(a),2.74*sin(a)],[-2.63,2.65*cos(a),3.56*sin(a)]],.195,wood,M.wood);
        if(!c.lod || j%3===0) oval(q,-1.43,2.12*cos(a),2.74*sin(a),.54,.56,.63,C.leaf,M.leaf,c.lod?4:6);
      }
      for(const s of both) line(f,[[0,1.27,0],[3,2.33,1.19*s],[5.41,3.93,s*2.76]],.137,wood,M.wood);
    }
  });

  define("moss","shore",8.44,6.42,"wind",(m,c)=>{
    for(let i=-1;i<=1;i++) {
      const f=m.at(i*3.72,0,-1.38*cos(i*4.3)),h=4.31+1.01*cos(i*2.91);
      stone(f,3.09,h,3.43,0x576458,c.lod?5:7);
      oval(f,.53,h-.22,.68,2.13,.85,1.91,C.leaf,M.leaf,c.lod?5:7);
      for(let j=0;j<[8,5,3][c.lod];j++){
        const x=1.61*sin(j*3.63);
        f.rod([x,h-.24,1.67],[x-.58,h-2.42-.9*cos(j),3.28],.47,.24,j&1?C.leaf:C.lime,M.leaf,5);
      }
    }
  });

  function rockFace(m,lod,i,h,bias) {
    const f=m.at(0,0,0,bias*.18), w=4.37+.52*sin(i*3.79);
    for(let j=0;j<3;j++) {
      const color=mix(0x41444b,0x82948b,j*.35);
      stone(f.at(j*bias*.42,h*(.265*j-.081),-.22*j),w*(1-.062*j),h*(.58-.021*j),
        5.32-j*.41,color,[8,6,5][lod],M.rock,bias*.13);
    }
    if(lod!==2){
      line(f,[[.92,1.13,4.91],[.54,h*.42,4.2],[1.22,h*.51,3.72],[.17,h*.89,3.93]],.111,0x987e6a,M.rock);
      if(!lod)for(let k=-1;k<=1;k++)stone(f.at(k*2.11,-.74,5.06),1.69,2.12+.67*cos(i+k),1.27,granite,6);
    }
  }

  define("cliffs","shore",23.52,34.41,"static",(m,{lod})=>{
    for(let j=-2;j<=2;j++) {
      const f=m.at(j*7.31,0,2.17*cos(j*1.54),.18*j);
      rockFace(f,lod,j,26.61+5.88*cos(j*1.89),j*.41);
      if(lod!==2)stone(f.at(.44*j,22.64+4*cos(j*1.89),-.54),3.48,4.17,3.67,C.snow,6,M.snow);
    }
  });

  define("rock-tunnel","shore",20.16,22.68,"static",(m,{lod})=>{
    vault(m,lod,9.86,15.78,19.29,4.43,granite,M.rock);
    for(const s of both) rockFace(m.at(s*11.41,0,3.43),lod,s,16.22+3.1*s,-s*.38);
    for(const s of both) stone(m.at(4.01*s,12.76,-4.89),5.31,8.42,5.13,0x677675,lod?5:7);
    if(!lod)for(let j=-2;j<=2;j++) m.rod([3*j,11.04,9.08],[2.94*j,8.57-.4*cos(j),9.2],
      .35,.091,C.concrete,M.rock,5);
  });

  define("rock-labyrinth","water",20.53,18.49,"static",(m,{lod})=>{
    for(const [x,z,r,h] of [[-11,-9,4.21,12],[2,-10,5.33,16],[11,-7,4.78,11],[-7,-1,3.87,7],
      [7,2,4.67,9],[-13,3,3.04,10],[-5,12,4.07,8],[6,10,3.83,6]]) {
      const f=m.at(x,0,z,h*.67);
      stone(f,r,h,r*1.22,granite,[8,6,4][lod]);
      stone(f.at(-r*.57,-.41,2.29),r*.62,h*.6,r*.81,0x4c494a,lod?4:6);
      if(!lod)for(let i=-1;i<=1;i++)oval(f,r*.3+i,h-.26,1,1.54,.48,.86,C.leaf,M.leaf,6);
    }
  },{draft:5.7});

  define("natural-bridge","shore",21.66,18.86,"wind",(m,c)=>{
    vault(m,c.lod,12.41,20.33,8.72,3.41,0x735f4a,M.rock);
    for(const s of both) {
      rockFace(m.at(s*13.47,0,0),c.lod,s,12.88+1.51*s,-s*.19);
      cypress(m.at(s*13.51,11.41,.03),c,5.76);
    }
    for(let j=-2;j<=2;j++)stone(m.at(2.78*j,14.01-.237*j*j,-.58),2.71,2.71+.86*cos(j),3.81,0x506041,c.lod?5:7);
  });

  function curtain(m,lod,w,h,near=.97) {
    const n=[12,8,6][lod];
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),d=w*.515/n,y=h+.32*cos(3*j);
      const color=mix(0x9bd5e0,0xf5fbf4,.48+.41*cos(2.68*j));
      const rows=[[x,y,-.6],[x+.15,y-.61,.17],[x-.16,.36*y,.43],[x+.21,-.19,near]];
      for(let i=0;i<rows.length-1;i++){
        const point=(k,s)=>[rows[k][0]+d*s,rows[k][1],rows[k][2]];
        m.quad(point(i,-1),point(i,1),point(i+1,1),point(i+1,-1),color,M.falls);
      }
      oval(m,x,.39,near,.79*w/n,.43,.88,C.snow,M.falls,lod?4:6);
    }
  }

  define("cascade","shore",19.6,22.8,"flow",(m,{lod})=>{
    for(let i=0;i<3;i++) {
      const f=m.at((1-i)*1.6,6.52*i,8.17-6.21*i);
      stone(f.at(0,-1.88,-4.73),8.09,8.97,4.52,granite,[9,7,5][lod]);
      f.box(0,6.42,-2.61,11.38-1.42*i,1.34,4.44,granite,M.rock);
      f.box(0,7.14,-2.86,11.35-1.42*i,.21,5.21,0xacc6ce,M.falls);
      curtain(f,lod,11.21-1.42*i,7.12,1.34);
      for(const s of both)stone(f.at(s*(7.32-.46*i),-2.67,.42),2.81,8.27+1.51*s,3.66,granite,lod?5:7);
    }
  });
  define("route-behind-waterfall","water",21.33,24.52,"flow",(m,{lod})=>{
    // A transverse channel connects the side openings behind the veil.
    for(const s of both) {
      const wall=m.at(0,0,7.13*s);
      for(let i=-2;i<=2;i++) {
        if(s===1&&Math.abs(i)<2)continue;
        stone(wall.at(i*5.87,0,-1.36),4.34,17+4.18*cos(i),3.89,granite,[9,7,5][lod]);
      }
    }
    for(let j=-2;j<=2;j++)
      stone(m.at(j*6.04,14.37,-1.21),4.96,6.51+1.81*sin(j),10.57,0x5a6864,lod?5:7);
    curtain(m.at(0,0,8.38),lod,16.49,17.41,1.63);
    if(lod<2) for(const s of both)stone(m.at(s*12.69,-.8,9.1),3.72,5.48,3.91,granite,6);
  },{draft:6.74});
  Object.assign(X,{curtain,rockFace});

  define("sea-stacks","water",16.7,30.22,"static",(m,{lod})=>{
    for(const [x,z,r,h] of [[-8.91,1,4.51,28],[.61,-4.12,3.98,21],[8.46,4.29,3.11,14]]) {
      const f=m.at(x,0,z);
      f.turn([[-4.67,r,0x71412e],[h*.19,r*.86,0x99533c],[h*.27,r*.73,0xca8051],[h*.37,r*.91,0x965039],
        [h*.68,r*.61,0xb8653d],[h*.72,r*.63,0xe29b62],[h*.91,r*.46,0xb55737],[h*.92,r*.76,C.rust],
        [h,r*.67,0xe6a66a]], [11,8,6][lod],M.rock,false);
      for(const s of both) stone(f.at(1.09*r*s,-.62,1.31),1.69,2.77,1.68,0x9c5e40,lod?5:7);
      if(!lod)for(let k=-1;k<=1;k++)f.rod([k*.67,1,r*.82],[k*.98,h*.69,r*.68],
        .123,.068,0x693b2c,M.rock,4);
    }
  },{draft:4.7});

  define("salt-lake","shore",16.43,5.87,"static",(m,{lod})=>{
    const f=plinth(m,16.2,12.37,.67,0xf4dac4,M.sand,lod?9:15);
    pool(f,lod,9.87,.52,0xe28c9a,0xe1b093);
    for(let i=0;i<7;i++) {
      const a=i*PI/6,g=f.at(11.57*cos(a),0,-8.19*sin(a));
      const h=3.63+1.12*cos(i*3.23);
      stone(g,2.91,h,2.67,0xf3ddcf,[8,6,5][lod],M.sand);
      if(!lod)for(let j=-1;j<=1;j++)g.rod([1.22*j,0,2.17],[1.49*j,h*.56,2.58],
        .41,.24,C.white,M.ice,5,true);
    }
    for(const s of both)f.box(s*4.38,.49,0,.29,.26,16.41,0xe9b38b,M.rock);
  });

  define("underground-river","shore",21.3,19.1,"flow",(m,{lod})=>{
    vault(m.at(1.37,0,-6.14,.28),lod,10.36,16.31,9.43,4.66,granite,M.rock,C.aqua);
    vault(m.at(-1.53,0,3.54,.21),lod,8.52,13.4,8.88,3.17,0x574954,M.rock);
    for(const s of both) {
      const wall=m.at(s*8.46,0,.33);
      stone(wall,4.53,12.41,6.51,0x4d4a54,6,M.rock);
      curtain(wall.at(-s*2.35,.03,4.71,s*.47),lod,2.13,7.83);
      if(!lod) for(let j=0;j<7;j++){
        wall.rod([-s*4.29,8.14,j*1.04],[-s*4.47,6.33+.46*sin(j),j*1.03],.35,.054,
          0x7aa5a4,M.ice,5);
      }
    }
    for(let i=-1;i<=1;i++) {
      const pts=[];
      for(let j=-3;j<=3;j++)pts.push([1.62*i+.58*cos(j*.8),.16+.073*sin(j),3.49*j]);
      line(m,pts,.089,C.aqua,M.falls);
    }
  });

  define("mud-volcano","shore",12.21,9.11,"bubble",(m,c)=>{
    pool(m,c.lod,12.16,1.84,0x836951,0xad8763);
    const f=m.at(0,1.41,0);
    f.turn([[0,7.18,C.concrete],[1.87,4.12,0x806953],[4.12,2.94,0x5d4939],
      [4.57,2.54,0x957666],[4.63,1.92,0x694e3f],[4.45,1.6,0x564239]],
      [14,10,7][c.lod],M.rock,false);
    for(let i=0;i<4;i++){
      const a=i*TAU/4;
      const bubble=moving(c.world,f,t=>[cos(a),4.13+.73*sin(t*2.41+a),sin(a)]);
      oval(bubble,.01,.16,0,.71,.83,.76,0x7b5541,M.rock,c.lod?5:7);
    }
    if(!c.lod)for(let i=0;i<8;i++){
      const a=i*TAU/8;
      line(f.at(0,0,0,a),[[2.53,4.61,.12],[3.58,2.97,.41],[4.29,1.76,.86],[7.51,.34,1.87]],
        .166,0x554331,M.rock);
    }
  });

  define("mineral-terraces","shore",15.42,9.57,"flow",(m,c)=>{
    for(let j=0;j<4;j++) {
      const f=m.at(.82*sin(j*4),1.87*j,5.61-j*3.93);
      pool(f,c.lod,8.96-.82*j,2.48,mix(0x35c1c6,0x30718a,.23*j),0xe2c993);
      if(j>0)curtain(f.at(0,0,8.38-.81*j),c.lod,3.43,2.51,1.34);
      if(!c.lod)for(const d of both) stone(f.at(d*7.31,-.17,.48),1.4,2.61,1.91,C.sand,5,M.sand);
    }
  });

  // Both orbital sockets and the central notch are true openings. The
  // forehead spans them without hiding the contour against the backlight.
  define("skull-rock","shore",23.77,34.49,"static",(m,{lod})=>{
    const bone=0xc9b592,crown=m.at(0,13.61,0);
    for(const s of both) {
      vault(crown.at(s*6.23,0,1.41),lod,7.16,9.35,12.18,2.26,bone,M.rock);
      stone(m.at(13.71*s,.21,-.19),4.47,20.74,7.31,0x807159,lod?6:9,M.rock,-s*.43);
      stone(m.at(s*9.52,6.41,2.91),6.42,7.46,6.78,bone,lod?6:9,M.rock,.34*s);
      stone(m.at(s*6.54,1.44,.83),4.34,8.13,5.93,0x9b8064,lod?5:7);
      for(let j=0;j<3;j++) {
        const f=m.at(s*(1.72+j*3.03),1.83,6.53-.36*j*j);
        f.rod([0,0,0],[-.16*s,5.42,0],1.28,1.69,0xe7d2ab,M.rock,lod?5:7,true);
      }
    }
    crown.turn([[6.59,13.13,0x9f9076,0,-1,.67],[9.17,15.73,bone,0,-1.41,.7],
      [14.62,13.26,bone,.43,-1.91,.73],[18.68,7.49,0xdbc297,1.69,-1.72,.72],
      [19.42,3.86,0xe9cfaf,1.81,-1.56,.81]], [17,11,7][lod],M.rock,false);
    m.turn([[.22,8.74,granite,0,.81,.82],[2.88,10.19,0xad8a68,0,.99,.81],
      [3.27,8.59,bone,0,1.16,.83]], [13,9,7][lod],M.rock,false);
    stone(m.at(0,11.76,3.41),1.92,8.96,2.84,bone,6);
    // Orbital rims are elliptical tubes. Their centres stay empty and the
    // nasal recess is sunk behind forward cheekbones instead of painted on.
    for(const s of both) {
      const eye=m.at(s*6.28,16.91,7.23);
      arc(eye,5.08,4.87,1.31,0xb7a078,[15,10,7][lod],0,TAU,M.rock);
      m.rod([s*.74,20.23,7.1],[12.52*s,22.64,5.11],1.86,2.27,bone,M.rock,lod?5:7,true);
      m.rod([s*.53,13.07,8.08],[s*3.06,8.46,8.78],.69,1.13,bone,M.rock,5,true);
      m.rod([s*4.04,7.66,8.08],[s*11.87,12.41,6.12],2.42,3.06,0xbda584,M.rock,lod?6:9,true);
      for(let j=0;j<3;j++) {
        const f=m.at(s*(1.17+j*2.35),2.72,8.66-j*j*.34);
        f.rod([0,0,0],[0,4.19-.24*j,.31],.97,1.11,0xf3dbb7,M.rock,5,true);
      }
    }
    m.rod([-6.24,7.61,8.18],[6.24,7.61,8.18],1.56,1.56,bone,M.rock,7,true);
    m.rod([-6.32,2.43,8.76],[6.32,2.43,8.76],1.32,1.32,0xc0ad8e,M.rock,7,true);
    if(!lod) {
      line(crown,[[-7.31,15.61,4.24],[-3.4,12.71,7.39],[-5.21,10.13,8.84],[-3.23,8.91,8.67]],.211,0x715741,M.rock);
      for(let j=-3;j<=3;j++)stone(m.at(5.41*j,-.37,10.91*cos(j*.9)),1.62,1.27+.54*cos(j),1.66,granite,6);
    }
  });

  define("bamboo","shore",11.86,14.22,"wind",(m,{lod,q})=>{
    const f=plinth(m,10.96,5.61,.71,0x59663a,M.leaf,lod?7:13);
    for(let i=0;i<[13,9,6][lod];i++) {
      const h=q(6.76,12.41);
      const cane=f.at(q(-7.31,7.31),0,q(-2.39,2.39),q(0,TAU));
      const lean=q(-1.39,1.39), segments=lod===2 ?4:7;
      cane.rod([0,0,0],[lean,h,0],.213,.124,0x5c8831,M.leaf,lod?4:6,true);
      for(let j=1;j<=segments;j++) {
        const y=h*j/segments,x=lean*j/segments;
        cane.rod([x,y-.13,0],[x,y,0],.194,.211,0xb5b746,M.leaf,4,true);
        if(j*2<segments)continue;
        const s=j&1?-1:1;
        cane.rod([x,y,0],[x+s*1.41,y+.47,.17],.068,.022,C.pine,M.leaf,4);
        for(let k=0;k<(lod?2:4);k++) {
          const g=cane.at(x+s*(.41+.23*k),y+.24,.12,k*.62);
          g.tri([0,.18,0],[.14*s,.21,.23],[s*.86,-.42,-.19],k&1?C.leaf:C.lime,M.leaf);
        }
      }
    }
  });

  define("hanging-roots-lianas","shore",14.77,14.58,"wind",(m,c)=>{
    const {lod}=c;
    for(const s of both) cypress(m.at(6.34*s,0,0),c,11.86);
    m.rod([-6.31,8.11,0],[6.79,9.82,0],.63,.37,wood,M.wood,6,true);
    for(let j=-4;j<=4;j++) {
      const h=8.99+j*.19,drop=3.67+2.42*cos(j*2.7),g=m.at(j*1.53,h,0);
      line(g,[[0,0,0],[-.43,-drop*.31,.31],[.11,-drop*.72,.67],[.08,-drop,.51]],.148,C.pine,M.leaf);
      if(!lod)for(let k=0;k<=5;k++){
        const point=[.081,-drop*k*.17,.61];
        const s=k&1?1:-1;
        g.tri(point,[s*.76,point[1]-.34,.54],[s*.23,point[1]-.43,.23],k&1?C.leaf:C.lime,M.leaf);
      }
    }
  });

  // Non-solid streaks of foam only. The site resolver pins this to ACT.M.
  // Match the negative turn of the Dahab Rankine core, and sample the local
  // slope at each strand instead of painting a flat disc over the water.
  define("whirlpool","water",13,2,"swirl",(m,{world,lod,phase})=>{
    const {x,y,z,yaw,s,c}=m,arms=3,bands=[4,3,2][lod];
    const sample={};
    for(let i=0;i<arms;i++)for(let j=0;j<bands;j++){
      const radius=1.27+(j+.41)*10.11/bands;
      const speed=-4.76/Math.max(3.38,radius);
      const start=phase+i*TAU/arms+radius*.38;
      const f=moving(world,m,(t,water)=>{
        const angle=start+speed*t,u=radius*sin(angle),v=radius*cos(angle);
        const X=x+c*u+s*v,Z=z-s*u+c*v;
        const value=water?.sample?.(X,Z,t,sample);
        const level=(value?.height??water?.height?.(X,Z,t)??y-.46*(1-radius*radius/169))-y;
        const dx=value?.dx??0,dz=value?.dz??0,ca=cos(angle+yaw),sa=sin(angle+yaw);
        return [u,level+.058,v,angle,-Math.atan(dx*sa+dz*ca),Math.atan(dx*ca-dz*sa)];
      });
      const n=[9,7,5][lod];
      const edge=(u,v)=>{
        const k=u-.5,a=k*(.58+1.06/radius),r=radius+k*2.52+v*(.058+.31*sin(PI*u));
        return [r*sin(a),.019+.026*sin(TAU*u+j),r*cos(a)-radius];
      };
      for(let k=0;k<n;k++) {
        const a=k/n,b=(k+1)/n;
        f.quad(edge(a,-1),edge(b,-1),edge(b,1),edge(a,1),k&1?C.ice:C.white,M.falls);
        if(lod<2) f.quad(edge(a,-2.36),edge(b,-2.36),edge(b,-1.92),edge(a,-1.92),C.ice,M.falls);
        if(lod<2&&k%3===0) {
          const [u,h,v]=edge(a,2.4);
          oval(f,u,h,v,.082,.046,.069,C.cream,M.falls,4);
        }
      }
    }
  },{actionKind:"swirl",draft:2});

  // A striding bronze figure. The raised hand is wrapped around the staff;
  // the other presents a faceted pearl over the forward knee.
  define("poseidon","shore",17.76,41.71,"static",(m,{lod})=>{
    const bronze=0x488576,dark=0x254942,shade=0x36665e,trim=0xe3af43;
    const n=[12,9,6][lod];
    const f=plinth(m,17.64,13.63,2.38,0x64596d,M.rock,[16,12,9][lod]);
    const g=f.at(0,0,-1.34);
    g.turn([[0,10.44,0x43445a,0,0,.79],[.36,10.46,trim,0,0,.79],[.49,10.24,trim,0,0,.79],
      [.62,9.87,0x514967,0,0,.79],[1.31,9.49,0x787086,0,0,.78]],n,M.rock,false);
    const joint=(a,b,r,t,paint=bronze)=>g.rod(a,b,r,t,paint,M.metal,lod?6:9,true);
    const mass=(x,y,z,a,b,c,paint=bronze)=>oval(g,x,y,z,a,b,c,paint,M.metal,n);
    const A=[-2.94,3.98,3.19], B=[-3.54,8.29,3.53], C0=[-1.42,13.03,.39];
    stone(g.at(-3.29,1.18,3.41),2.19,1.86,2.31,0x726b82,n,M.rock,.09);
    joint(A,B,.762,1.19);joint(B,C0,1.13,1.68);
    mass(...B,1.15,1.29,1.13);
    mass(-2.95,3.4,3.96,1.04,.52,1.68);
    joint([2.68,1.67,-1.73],[2.24,7.23,-.24],.747,1.18);
    joint([2.24,7.23,-.24],[1.73,13.29,0],1.18,1.58);
    mass(2.67,1.79,-.87,1.14,.616,1.83);
    for(const [x,y,z] of [[-2.94,4.14,3.21],[2.61,2.53,-1.5]]) {
      g.rod([x,y,z],[x,y+.69,z],.926,.981,trim,M.metal,n,true);
    }
    // Tunic and the diagonal sash.
    g.turn([[9.23,4.67,dark,-.417,.726,.856],[9.54,4.73,trim,-.417,.726,.856],
      [10.03,4.58,0x295666,-.412,.722,.849],[13.93,2.79,0x24485b,0,0,.89],
      [14.37,2.86,trim,0,0,.88]],n,M.metal,false);
    if(lod<2)for(let i=-4;i<=4;i++) {
      const a=i*.347;
      joint([2.67*sin(a),14.05,2.23*cos(a)],[4.36*sin(a)-.41,9.89,3.65*cos(a)+.72],.104,.198,0x478683);
    }
    g.turn([[13.87,2.69,shade,0,0,.77],[15.27,2.91,bronze,0,0,.723],
      [18.74,4.08,bronze,.09,0,.631],[20.26,3.92,bronze,.11,0,.634],
      [21.37,1.69,bronze,.28,0,.853]],n,M.metal);
    for(const s of both)mass(1.84*s,19.173,1.43,1.98,1.44,.983);
    const sash=[[-2.06,14.18,1.58],[.28,16.42,2.63],[2.07,18.19,2.59],[3.58,20.64,1.72]];
    line(g,sash,.471,0x284161,M.metal,n);
    if(!lod)line(g,sash.map(([x,y,z])=>[x-.17,y+.39,z]),.084,trim);
    for(const s of both)mass(3.88*s,19.41,.03,1.55,1.51,1.47);
    // Palm and forearm geometry is built from the same elbow and grasp points.
    for(const [s,elbow,palm] of [
      [1,[6.46,16.06,.827],[8.47,19.27,3.11]],
      [-1,[-5.29,15.38,1.39],[-5.79,16.62,6.42]],
    ]) {
      joint([3.88*s,19.41,.03],elbow,1.41,.923);
      joint(elbow,palm,1.12,.668);
      mass(...elbow,1.07,1.09,1.05);
      mass(...palm,1.015,.973,.892);
      const point=u=>elbow.map((v,k)=>v+u*(palm[k]-v));
      joint(point(.67),point(.788),.893,.861,trim);
      if(!lod)for(let k=-1;k<=1;k++) {
        const [x,y,z]=palm;
        joint([x-.58,y+k*.343,z+.474],[x+.34,y+k*.343,z+.611],.196,.177);
      }
    }
    oval(g,-5.79,18.186,6.42,1.27,1.27,1.27,0x77f1ee,M.glass,n);
    joint([.12,19.87,0],[.24,23.28,.21],1.25,1.073);
    const head=g.at(.18,23.79,.038,-.189);
    oval(head,0,0,0,1.743,2.15,1.71,bronze,M.metal,n);
    oval(head,0,.67,-.429,1.912,1.82,1.759,dark,M.metal,n);
    head.rod([0,.42,1.29],[0,-.416,2.08],.28,.261,bronze,M.metal,lod?4:6,true);
    for(const s of both) {
      oval(head,.681*s,.089,1.59,.335,.164,.112,C.lamp,M.light,lod?4:6);
      head.rod([.284*s,.39,1.695],[1.211*s,.571,1.28],.196,.143,shade,M.metal,lod?4:6);
      oval(head,1.602*s,-.113,.088,.377,.686,.479,shade,M.metal,lod?5:7);
    }
    for(let i=-3;i<=3;i++) {
      const x=i*.374,y=-.832-.22*Math.abs(i),z=1.316-.043*i*i;
      head.rod([x,-.667,z],[x*.609,y-2.754+Math.abs(i)*.738,z+.714],
        .457,.151,i&1?dark:shade,M.metal,lod?5:7,true);
      if(!lod)oval(head,x,-.964,z+.229,.469,.472,.578,shade,M.metal,6);
    }
    head.rod([0,1.124,.024],[0,1.71,.024],1.891,1.852,trim,M.metal,n,true);
    for(let i=0;i<7;i++) {
      const a=i*TAU/7;
      head.rod([1.51*sin(a),1.7,1.52*cos(a)],[1.95*sin(a),3.12+.51*cos(a),1.94*cos(a)],
        .53,.043,trim,M.metal,4,true);
    }
    // Three separate barbs preserve negative space even in LOD2.
    const staff=g.at(8.47,0,3.11);
    staff.rod([0,.297,0],[0,34.49,0],.387,.321,trim,M.metal,n,true);
    for(const s of both)line(staff,[[0,26.42,0],[3.11*s,27.48,0],[4.09*s,29.24,0],[4.09*s,32.27,0]],
      .423,trim,M.metal,lod?5:7);
    for(let i=-1;i<=1;i++) {
      const x=4.09*i,h=i?31.84:34.31;
      staff.rod([x,h,0],[x,h+3.46,0],.956,.041,trim,M.metal,4,true);
    }
    oval(staff,0,26.42,.156,1.016,1.18,.74,C.aqua,M.glass,n);
    if(lod<2)for(const s of both){
      const lantern=f.at(s*9.88,0,3.88);
      lantern.rod([0,0,0],[0,1.84,0],.19,.139,C.timber,M.wood,5);
      oval(lantern,0,2.14,0,.397,.445,.414,C.lamp,M.light,lod?5:7);
    }
  });

  define("giant-mushrooms","shore",13.89,18.17,"static",(m,{lod})=>{
    const f=plinth(m,13.82,9.44,1.151,0x47385d,M.rock,[15,11,8][lod]);
    for(const [x,z,h,paint,tilt] of [[-.65,-1.88,11.44,0x71579a,.55],[-6.85,1.75,6.36,0xc35387,-.56],
      [6.45,.81,7.98,0x528fa5,1.09],[2.19,3.11,4.28,0x9b7ac1,.39]]) {
      const r=h*.497,g=f.at(x,0,z),n=[14,11,8][lod];
      g.turn([[-.21,.47*r,0x7d6491],[.51*h,.191*r,0xdac6d5,.56*tilt],
        [h,.34*r,C.cream,tilt]],lod?7:10,M.rock);
      const cap=g.at(tilt,h,0);
      cap.turn([[-.076*h,.35*r,C.cream],[0,r,0x93f1c0],[.08*r,r,paint],[.47*r,.76*r,paint],
        [.76*r,.29*r,mix(paint,C.white,.18)]],n,M.rock,false);
      for(let j=0;j<n;j++) {
        const a=TAU*j/n;
        const under=[.91*r*cos(a),-.021*r,.91*r*sin(a)];
        if(lod<2)cap.rod([0,-.189*r,0],under,.036,.101,C.aqua,M.light,4);
        if(!lod||j%2===0)oval(cap,.771*r*cos(a),.448*r,.771*r*sin(a),
          .097*r,.073*r,.101*r,j%3===0?C.lamp:C.cream,M.glass,lod?4:6);
      }
    }
  });

  X.voice("cascade","surf",163,()=>()=>[0,7.15,3.3]);
  X.voice("route-behind-waterfall","surf",216,()=>()=>[0,1.24,9.82]);

  // A tidal mouth opens seaward (+Z), unlike the fingers of silt at the
  // delta. The gravel margin, high-water line and roots share each section.
  define("estuary","water",19.37,7.44,"wind",(m,ctx)=>{
    const {lod}=ctx, n=[15,10,7][lod];
    for(const s of both){
      const cross=t=>{
        const z=24*t-12;
        const x=3.12+5.23*t*t+.95*cos(7*t+s);
        const outer=13.92+.83*sin(t*5);
        return [[s*(x-1.6),-1.03,z],[s*x,.031,z],[s*(x+1.21),.82,z],
          [s*outer,1.12-.73*t,z],[s*(outer+.17),-2.11,z]];
      };
      const palette=[0x664a41,0xb89062,0x697734,0x674832];
      for(let j=0;j<n;j++){
        const a=cross(j/n),b=cross((j+1)/n);
        for(let k=0;k<4;k++)m.quad(a[k],a[k+1],b[k+1],b[k],palette[k],M.sand);
        if(!j||j===n-1){
          const p=j?b:a;
          for(let k=1;k<4;k++)m.tri(p[0],p[k],p[k+1],palette[k-1],M.sand);
        }
        if(j%2)for(let k=0;k<4;k++) {
          const [x,y,z]=a[2];
          const v=[x+.45*s*k,y,z+.13*k];
          m.tri(v,[v[0]+.141,v[1],v[2]],[v[0]+.37,v[1]+1.47+.53*cos(j*k),v[2]+.32],
            k&1?C.lime:C.pine,M.leaf);
        }
      }
      cypress(m.at(s*9.53,.39,-5.7),ctx,5.63+.7*s);
      if(!lod)for(let j=0;j<5;j++) {
        const [x,y,z]=cross(.659+.047*j)[1];
        oval(m,x,y,z,.48,.21,.33,j&1?C.concrete:C.cream,M.sand,5);
      }
    }
    const bar=m.at(-.63,-.82,8.17,.31);
    bar.turn([[-1,4.76,0x9a7043,0,0,.47],[.74,4.37,C.sand,0,0,.39],[1.08,3.54,C.cream,0,0,.33]],
      lod?7:13,M.sand,false);
    bar.rod([-1.96,1.17,.16],[2.28,1.28,-.45],.26,.11,C.plank,M.wood,6,true);
  });

  // Two banks with retreating spurs. Fence tops trace the former wagon
  // track down into the drowned saddle. The dry road disappears at zero.
  define("flooded-valley","water",25.81,20.49,"wind",(m,ctx)=>{
    const {lod}=ctx, step=[10,7,5][lod];
    for(const s of both) {
      for(let j=-1;j<=1;j++){
        const x=s*(10.44+.77*j),z=8.82*j;
        const g=m.at(x,0,z,.174*s*j),h=10.29+3.47*cos(j*2.39+s);
        g.turn([[-4.87,8.71,0x424746,0,0,1.11],[.02,8.52,0x70705d,0,0,1.07],
          [1.32,8.26,0x959855,s*.33,0,1.08],[.63*h,5.46,0x637437,s*2.37,0,1.29],
          [h,3.76,0x3c613e,s*3.93,-1.03,1.31]],step,M.rock,false);
        const sparse={lod:Math.min(2,lod+1)};
        cypress(g.at(4.21*s,h-.61,-1.3),sparse,4.29+1.38*cos(j*3.29));
        if(!lod) cypress(g.at(4.78*s,h-.59,1.37),{lod:2},3.48);
      }
    }
    for(let i=0;i<8;i++){
      const t=i/7, x=-5.79+7.82*t,z=-1.38+10.14*t,y=4.05-6.55*t;
      for(const s of both){
        const foot=[x+s*1.14,y,z-.87*s];
        m.rod(foot,[foot[0],y+1.29,foot[2]],.115,.11,C.timber,M.wood,5,true);
        if(i>0)for(const h of (lod?[.93]:[.49,.94]))
          m.rod([foot[0]-7.82/7,y+.936+h,foot[2]-10.14/7],[foot[0],y+h,foot[2]],.068,.068,C.plank,M.wood,4);
      }
      if(i>0) {
        const edge=(sign,d)=>[x+sign*1.17+d*7.82/7,y-d*6.55/7,z-.88*sign+d*10.14/7];
        m.quad(edge(-1,-1),edge(1,-1),edge(1,0),edge(-1,0),0xbca16c,M.sand);
      }
    }
  });

  // Horizontal bedding shears away in broad steps, with a narrow strip
  // of compressed snow left under the uppermost shelf.
  define("terraced-cliffs","shore",25.69,33.42,"static",(m,{lod})=>{
    const n=[11,8,6][lod];
    for(const s of [-1,0,1]){
      const f=m.at(11.57*s,0,1.71*cos(s*3),s*.17);
      const h=27.91-4.92*s*s-3.74*s;
      const profile=[[-4.98,9.12,0x384554,0,0,.93],[.26,9.71,0x596573,0,0,.91]];
      for(let i=0;i<4;i++){
        const r=9.47-.95*i,y=h*(i+1)*.25,z=-1.29*i;
        profile.push([y-1.04,r*.94,0x706d67,0,z,.93],[y,r,0xaba39a,0,z,.95],
          [y+.09,r-.92,i===3?C.snow:0x364846,0,z-.74,.86]);
      }
      const rings=profile.map(([y,r,color,x,z,d],j)=>Array.from({length:n},(_,i)=>{
        const a=TAU*i/n,scallop=.955+.073*cos(a*3+1.77*s)+.038*sin(a*5+j*.13);
        const u=r*cos(a)*scallop+.36*j*s,v=d*r*sin(a)*scallop;
        return [u,y+.149*u+.038*v+.54*sin(3*a+s),z+v,tint(color,.925+.097*cos(i*2.39))];
      }));
      f.skin(rings,M.rock,false);
      f.cap(rings.at(-1),[s*4.77,h+.51,-4.29,C.snow],M.snow);
      if(lod!==2)for(let i=-1;i<=1;i++)
        stone(f.at(i*2.1+s*4.68,h-.76+.71*s,-4.76),2.72,2.1+.63*cos(i),3.11,C.snow,6,M.snow);
      if(!lod)for(let j=0;j<4;j++){
        const p=rings[3+j*3],k=s<0?2:3;
        const above=p.map(([x,y,z])=>[x,y+.12,z]);
        line(f,above.slice(k-1,k+2),.193,j%2?0xc0c1ae:0x9ea5a8,M.rock);
      }
    }
  },{draft:7.39});

  // Woody prop roots become a dense lattice around a single emergent
  // trunk. Vines instead loop between crowns and carry leaves and flowers.
  define("hanging-roots","water",14.27,15.92,"wind",(m,ctx)=>{
    const {lod}=ctx,n=[14,10,7][lod];
    cypress(m.at(.02,.15,-1.91),ctx,13.43);
    for(let j=0;j<n;j++){
      const g=m.at(0,0,-1.91,j*TAU/n),r=7.83+1.67*cos(j*3.42),h=8.73+1.26*sin(j*4.29);
      const nodes=[[.08,h*.61,0],[r*.39,h,.02],[r*.76,h-.91,.16],[r,h-4.63,.93],
        [r-.43,.91,1.54],[r+1.01,-1.41,1.84]];
      const radii=[.66,.47,.35,.27,.189,.115];
      for(let i=1;i<nodes.length;i++)g.rod(nodes[i-1],nodes[i],radii[i-1],radii[i],i>3?0x76513a:wood,M.wood,lod?5:7);
      if(!lod) {
        line(g,[nodes[3],[r+.74,2.45,.31],[r+1.33,-.77,-1.09]],.125,C.timber,M.wood);
        line(g,[nodes[2],[r*.72,h*.42,.23],[r*.82,.64,.12]],.074,0x5e4430,M.wood);
      }
    }
  });

  define("lianas","shore",14.53,16.35,"wind",(m,ctx)=>{
    const {lod}=ctx,n=[16,10,6][lod];
    for(const s of both)cypress(m.at(7.31*s,0,-1.26),ctx,13.63);
    for(let j=0;j<3;j++){
      const path=t=>[14.62*t-7.31,9.94-(4.61+1.97*j)*sin(PI*t)+.47*cos(t*PI*3+j),
        -1.26+sin(PI*t)*(2.97+.54*j)+.28*sin(t*PI*6+j)];
      const points=Array.from({length:n+1},(_,i)=>path(i/n));
      line(m,points,.164-.017*j,j===1?C.pine:C.timber,M.leaf,lod?4:5);
      for(let i=1;i<n;i++){
        const h=m.at(...points[i],1.27*i),s=i&1?1:-1;
        h.tri([0,0,0],[s*.31,-.51,.27],[s*1.17,-.87,.55],C.lime,M.leaf);
        h.tri([0,0,0],[s*1.17,-.87,.55],[s*.67,-.38,.13],C.leaf,M.leaf);
        if(!lod&&i%3===0)oval(h,0,-.17,.1,.24,.286,.19,C.orange,M.leaf,5);
      }
    }
  });

  define("split-icebergs","water",21.81,21.36,"drift",(m,{lod,world,phase})=>{
    const stops=[[.19,-7.46],[4.12,-8.67],[9.81,-5.14],[13.74,-.23],
      [10.26,6.42],[6.71,8.77],[1.62,7.44],[.21,2.21],[1.37,-2.61]];
    for(const s of both){
      const g=moving(world,m,t=>[s*(1.84+.37*sin(t*.28+phase)),0,s*1.31,.048*cos(t*.42+s)],
        {length:13.21,beam:14.81,draft:4.08});
      const h=s>0?14.36:18.19;
      const sections=[[-4.04,.81,0x275782],[.17,1,0x4ea2be],[.72*h,.87,0x9ddced],
        [.91*h,.79,0xcceef4],[h,.8,C.snow]];
      const hull=sections.map(([y,r,c],k)=>stops.map(([x,z],i)=>{
        const lift=k>1?1.32*cos(i*3.93+.97*s):0;
        return [s*(2.71+(x-2.71)*r+k*.24),y+lift,z*r,c];
      }));
      g.skin(hull,M.ice,false);
      g.cap(hull.at(-1),[s*6.72,h+.71,.41,C.snow],M.snow);
      g.cap(hull[0],[s*6.17,-4,0,0x244475],M.ice,true);
      if(lod<2){
        line(g,[[1.54*s,h*.88,5.09],[.83*s,h*.65,2.66],[.67*s,h*.45,3.69],
          [.91*s,h*.23,2.18]],.23,0x3e91b6,M.ice);
        if(!lod)for(let j=-1;j<=1;j++)stone(g.at(s*(4.56+2.18*j),h-.91,1.44),2.15,2.74-.53*j,2.05,C.snow,6,M.snow);
      }
    }
  },{draft:6.11});
})();
