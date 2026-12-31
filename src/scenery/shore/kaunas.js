(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms:{radial,orb} }=k;
  const { cities, brick, rubble, tile, stucco, turf, ashlar, face, ledge, arch, windowBay,
    hip, flag, elm, adult, terrace, both, slate, trim, riverside, neighborhoods, light, car, pick,
    coat, leaves, paints, high }=k.shore;
  const bone=0xfff9ef, cream=0xe6dbca, gilt=0xedac36, ink=0x253035, pewter=0x506065;
  const copper=0x54746c, bark=0x7d4630, clay=0xb94524, rust=0xaa472e;
  const oct=TAU/16;

  function dial(m,r) {
    for(const [d,scale,color] of [[.06,1.13,cream],[.15,1.03,ink],[.18,.92,0xffe6aa]]){
      m.rod([0,0,d-.1],[0,0,d],r*scale,r*scale,color,d===.18?M.light:M.matte,24,true);
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12,x=Math.sin(a)*r,y=Math.cos(a)*r;
      m.rod([.67*x,.67*y,.205],[.864*x,.864*y,.205],.075,.066,ink,M.matte,4);
    }
    for(const [x,y] of [[-.49,.26],[.39,.66]])m.rod([-.14*x,-.14*y,.239],[x*r,y*r,.239],.091,.057,ink,M.metal,6);
    orb(m,0,0,.255,.119,.119,gilt,M.metal);
  }

  function spire(m,y,r,h,metal) {
    const row=(v,s,c=metal)=>[y+h*v,s*r,c];
    m.turn([row(0,1.085),row(.06,1.107),row(.22,.91),row(.36,.49),row(.46,.29),
      row(.478,.39,gilt),row(.505,.372),row(.59,.43),row(.7,.235),row(.98,.066)],8,M.metal,false,true,oct);
    orb(m,0,y+h,0,.147*r,.148*r,gilt,M.metal);
    m.rod([0,y+h,0],[0,y+h+1.81,0],.081,.04,ink,M.metal);
    m.tri([0,y+h+1.31,0],[1.61,y+h+1.69,0],[1.32,y+h+.97,0],gilt,M.metal);
  }

  function balcony(m,y,r,c) {
    m.turn([[y-.54,r*.91,c],[y-.21,r*1.03,c],[y,r*1.03,c],[y+.1,r,ink]],8,M.matte,false,true,oct);
    radial(m,8,f=>{
      const w=r*.764, z=r*.916;
      for(const h of [.31,1.13])f.box(0,y+h,z,w+.14,.077,.081,ink,M.metal);
      for(let j=-2;j<=2;j++)f.box(w*j*.241,y+.58,z,.061,1.08,.063,ink,M.metal);
    });
  }

  function townHall(m) {
    // Paired windows and a shallow projecting central bay below the long
    // hipped red roof. Each face is modelled for both directions of travel.
    m.box(0,5.35,-4.6,32.2,12.7,15.2,bone,stucco);
    for(const [y,h,trimW,c] of [[.37,.82,.22,0xc0ad98],[5.41,.4,.32,cream],
      [5.66,.14,.53,bone],[11.27,.33,.31,cream],[11.62,.24,.71,bone]])
      m.box(0,y,-4.6,32.2+trimW,h,15.2+trimW,c);
    hip(m,0,11.73,-4.6,33.52,16.33,7.88,5.52,clay);
    m.box(0,19.62,-4.6,22.64,.27,.39,0xd66a39,tile);
    for(const s of both){
      const f=m.at(0,0,-4.6,s>0?0:Math.PI);
      const side=m.at(0,0,-4.6,s*TAU/4);
      for(const j of both){
        m.box(s*10.4,18.86,-4+j*1.28,1.064,4.14,.78,cream,stucco);
        m.box(s*10.4,20.94,-4+j*1.28,1.3,.27,.97,0xa0856d);
        for(let i=0;i<3;i++){
          const x=j*(6.37+i*3.47);
          windowBay(f,x,2.95,7.643,1.68,2.71,cream,0x354552);
          windowBay(f,x,8.49,7.643,1.82,3.54,cream,0x456473);
          ledge(f,x,10.43,7.63,2.27,.15,.3,bone);
          f.tri([x-1.11,10.51,7.821],[x+1.11,10.51,7.821],[x,11.058,7.821],cream);
          if(i!==1){
            const dormer=f.at(x,13,5.24);
            dormer.box(0,1.05,0,1.68,2.17,1.91,bone);
            windowBay(dormer,0,1.32,.964,.73,1.19,cream,ink,false);
            hip(dormer.at(0,2.14,0,TAU/4),0,0,0,2.42,2.03,1,.04,clay);
          }
        }
        for(const y of [2.91,8.42])for(const x of [1.71,5.052])
          windowBay(side,j*x,y,16.143,1.61,y>4?3.29:2.44,cream,0x354552);
        for(const x of [0,6.69])ledge(side,j*x,6.04,16.128,.48,10.12,.18,cream,stucco);
        ledge(f,j*15.46,6.03,7.63,.88,10.26,.21,cream,stucco);
      }
    }
    const a=m.at(0,0,4.22);
    a.box(0,9.52,0,9.18,19.86,8.36,bone,stucco);
    for(const [y,h,d,c]of [[.45,.94,.13,cream],[5.53,.39,.39,cream],[11.63,.74,.43,cream],
      [12.13,.28,.84,bone],[18.82,.38,.41,cream],[19.25,.5,.75,bone]])
      a.box(0,y,0,9.18+d,h,8.36+d,c);
    radial(a,4,(f,i)=>{
      const z=i%2?4.631:4.22;
      for(const s of both) {
        ledge(f,s*3.32,15.3,z,.58,5.98,.239,bone);
        ledge(f,s*3.32,18.34,z,.83,.43,.364,cream);
      }
      arch(f,0,13.21,z,2.024,4.44,cream,0x384546,.21,.23,8);
      for(let v=0;v<5;v++)face(f,0,13.57+v*.49,z+.042,1.96,.104,0x717167);
    });
    for(const s of both){
      a.rod([s*3.22,.19,4.65],[s*3.22,10.99,4.65],.48,.407,bone,stucco,10);
      a.box(s*3.22,10.88,4.65,1.12,.54,1.24,cream);
      a.box(s*3.22,.69,4.65,1.35,1.52,1.27,cream);
    }
    for(let j=0;j<4;j++)a.box(0,.115*j,5.71-.17*j,6.58-j*.3,.185,2.64-.32*j,cream,ashlar);
    arch(a,0,.47,4.22,3.24,4.32,cream,0x573521,.32,.37);
    for(let i=-4;i<=4;i++)face(a,i*.32,1.84,4.27,.068,2.87,0x352319);
    windowBay(a,0,8.12,4.23,1.95,3.54,cream,0x355774);
    a.tri([-2,10.09,4.49],[2,10.09,4.49],[0,11.14,4.49],cream);
    for(const s of both)a.rod([s*2,10.09,4.54],[0,11.14,4.54],.128,.128,bone,M.paint,5);

    // Receding octagonal belfry stages, open ironwork, clock faces and vane.
    a.turn([[19.32,5.95,pewter],[20.16,4.2,pewter],[20.33,4.14,bone],[26.82,4.14,bone],
      [27.4,4.36,cream],[28.17,3.43,pewter],[33.74,3.43,bone],[34.14,3.78,cream],
      [35.34,2.51,pewter],[39.34,2.51,bone]],8,stucco,false,true,oct);
    radial(a,8,(f,j)=>{
      arch(f,0,21.13,3.851,1.512,4.29,cream,ink,.19,.148,7);
      if(j%2)windowBay(f,0,30.77,3.194,1.15,2.71,cream,slate);
      else dial(f.at(0,30.87,3.188),1.217);
      arch(f,0,35.88,2.349,1.04,2.92,cream,ink,.14,.12,6);
      for(const [y,w,z,h]of [[23.34,1.31,3.859,5.76],[30.99,1.136,3.18,4.85],[37.51,.91,2.33,3.41]])
        ledge(f,w,y,z,.27,h,.14,bone,stucco);
    });
    balcony(a,27.26,4.67,bone);
    balcony(a,34.07,3.88,bone);
    spire(a,39.17,2.86,9.42,pewter);
    for(const s of both)flag(a.at(4.68*s,3.82,4.89,.1),5.75,2.64,
      s===1?[0xffc42c,0x007046,0xbb2637]:[0xbe202e,0xfff9e3]);
  }

  function tower(m) {
    const c=0xfff4df;
    m.box(0,1.44,0,5.82,4.08,4.6,c,stucco);
    m.box(0,3.49,0,6.14,.31,4.96,cream);
    for(const s of both)for(const j of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      arch(f,j*1.26,.08,2.314,1.3,2.38,cream,slate,.13,.113,6);
    }
    m.turn([[3.57,3.45,pewter],[4.02,2.39,c],[6.68,2.39,c],[6.97,2.51,pewter],
      [7.23,1.6,c],[8.65,1.6,c]],8,stucco,false,true,oct);
    radial(m,4,f=>{
      dial(f.at(0,5.32,2.24),1.07);
      arch(f,0,7.28,1.504,.61,1.28,c,ink,.091,.102,5);
    });
    m.turn([[8.66,1.92,pewter],[9.24,.82,pewter],[9.71,.96,copper],[11.46,.079,pewter]],8,M.metal,false,true,oct);
    orb(m,0,11.46,0,.241,.272,gilt,M.metal);
  }

  function fortress(m,q) {
    // The bastion is markedly wider than the circular tower. Covered
    // embrasures follow its curved face below a pitched timber gallery.
    const a=m.at(0,0,1.15);
    a.turn([[-1.41,16.9,0x867363],[.71,16.34,0x988577],[3.32,15.87,0x91442d],
      [7.23,15.32,0xc35b39],[7.74,15.37,rust]],32,brick,false,true);
    a.turn([[7.72,15.84,0x4f3126],[7.89,16.42,0x70442c],[8.46,14.38,bark]],32,M.wood,false,true);
    radial(a,32,(f,i)=>{
      f.box(0,6.91,15.42,.19,1.62,.31,bark,M.wood);
      f.rod([0,6.54,15.42],[0,7.89,16.14],.114,.119,bark,M.wood,5);
      if(!(i%2)){
        arch(f,0,.62,16.193,1.42,1.86,0x924629,0x301f1b,.183,.22,6);
        for(let l=-1;l<=1;l++)face(f,.36*l,1.34,16.26,.051,1.18,bark);
      }
    });
    const t=m.at(0,0,-1.62);
    t.turn([[6.61,8.5,rust],[8.19,7.99,0x9e442a],[8.88,7.73,0xcd6142],[16.36,7.49,rust],
      [17.12,7.62,0x994128],[20.82,7.56,0xcc6c45]],32,brick,false,true,TAU/64);
    radial(t,16,(f,i)=>{
      if(i%2===0) {
        arch(f,0,11.38,7.656,1.06,2.58,0x914428,slate,.13,.23,8);
        for(const y of [11.94,12.41,12.92,13.43])face(f,0,y,7.696,1.038,.052,0xb0a38b);
        face(f,0,12.73,7.707,.059,2.47,0xada08e);
      }else f.box(0,10.05,7.71,.19,.55,.16,0x512d22);
    });
    for(let i=0;i<5;i++){
      const y=17.19+i*.698;
      t.turn([[y,7.58,rust],[y+.21,7.73,0xd97552],[y+.35,7.73,0xec8752],[y+.42,7.58,rust]],32,brick,false);
      radial(t,72,f=>face(f,0,y+.54,7.594,.21,.23,0x633225));
    }
    t.turn([[20.73,7.6,ink],[21.03,8.49,bark],[21.31,8.4,0xc64c23],[32.17,.71,0xf17837]],32,tile,true,true);
    t.turn([[32.11,.76,slate],[33.62,.049,pewter]],16,M.metal);
    for(const s of both){
      const f=m.at(s*13.7,0,-3.28,s*.28);
      f.box(s*6.2,3.98,0,26,10.51,3.19,0x8e7963,rubble);
      f.box(s*6.2,9.81,0,26,1.99,3.07,rust,brick);
      hip(f,s*6.2,10.81,0,26.8,4.14,1.13,.14,0x903d26);
      for(let j=0;j<9;j++){
        const x=s*(j*2.88-4.9);
        f.box(x,9.55,1.563,.35,.72,.26,0x341e18);
        f.box(x,10.52,1.77,.16,.68,.19,bark,M.wood);
        if(j>2)f.box(x,4.21,1.63,.88,9.36,.6,0x9e836f,rubble);
      }
      const end=f.at(s*19.24,-.34,0);
      end.box(0,5.03,0,5.43,11.81,6.44,0x8c7e71,rubble);
      for(let i=0;i<3;i++)end.box(i*1.77-1.77,11.41,0,1.08,.96,6.52,rust,brick);
      for(let i=0;i<12;i++){
        const x=s*q(17.2,34.3), z=q(5.1,13.6);
        orb(m,x,.34,z,q(.61,1.32),q(.62,.95),0x897762,M.rock,.7,6);
      }
    }
    // A timber roof walk with alternating brace angles.
    const wall=t.at(-7.23,0,-7.12,-.26);
    wall.box(-8.99,7,0,26.25,15.9,4.8,0xb25b3d,brick);
    hip(wall,-8.99,18.42,0,27.53,6.31,2.04,.24,0x653c2d,M.wood);
    wall.box(-8.99,14.82,2.54,26.4,.51,1.28,bark,M.wood);
    for(let j=0;j<12;j++){
      const x=-21.8+j*2.19;
      wall.box(x,16.68,2.54,.18,3.68,.17,0x673c21,M.wood);
      wall.rod([x,15.02,2.54],[x+2.03,18.42,2.54],.095,.099,bark,M.wood,5);
    }
    flag(wall.at(-18.5,20.25,0),5.84,4.12,[0xffbd18,0x007047,0xbc242d]);
  }

  function lancet(m,x,z,y,w,h) {
    const r=w*.5,sy=y+h-w*.751;
    face(m,x,(y+sy)/2,z,w,sy-y,slate,51);
    m.tri([x-r,sy,z],[x+r,sy,z],[x,y+h,z],slate,51);
    for(const s of both){
      ledge(m,x+s*(r+.09),(y+sy)/2,z,.2,sy-y,.162,0x862d1b,brick);
      m.rod([x+s*(r+.07),sy,z+.101],[x,y+h+.09,z+.101],.122,.094,0x862d1b,brick,5);
      face(m,x+s*.23*w,(y+sy)/2,z+.053,.078,sy-y,cream);
    }
    face(m,x,y+.45*h,z+.03,.128,h*.9,cream);
    for(const f of [.28,.57,.73])face(m,x,y+f*h,z+.045,w,.102,0x9a8b7d);
  }

  function church(m) {
    // Steep gables, stepped buttresses and a sharply pointed belfry
    // distinguish the riverside Gothic church from the town hall.
    m.box(0,7.34,0,15.5,16.18,26.58,rust,brick);
    hip(m.at(0,15.26,0,TAU/4),0,0,0,27.58,16.15,10.07,.05,0x973b26);
    for(const s of both){
      const f=m.at(0,0,0,s*TAU/4);
      m.tri([-7.75,15.29,s*13.261],[7.75,15.29,s*13.261],[0,25.24,s*13.261],rust,brick);
      for(let j=0;j<5;j++){
        const x=-10.64+j*5.32;
        lancet(f,x,7.819,3.46,2.42,9.37);
      }
      for(let j=0;j<6;j++){
        const x=-13.21+j*5.289;
        for(let n=0;n<3;n++){
          const z=8.21-.24*n;
          f.box(x,2.27+n*4.64,z,.97,4.81,2.18-.41*n,0xbb5b3e,brick);
          f.box(x,4.52+n*4.64,z,1.073,.24,2.32-.41*n,0xcf8660);
        }
      }
      m.box(s*5.93,8.34,11.53,4.91,17.1,5.93,rust,brick);
      lancet(m,s*5.99,14.54,5.72,1.62,9.42);
      hip(m,s*5.93,16.84,11.53,5.4,6.44,7.23,2.61,0x973b26);
    }
    const a=m.at(0,0,14.34);
    a.box(0,6.57,0,8.42,15.57,7.76,rust,brick);
    arch(a,0,.03,3.91,3.15,5.33,0x76361c,0x472e23,.32,.34);
    lancet(a,0,3.929,6.36,2.41,6.44);
    const rows=[[13.18,5.11,rust],[15,5.05,0xe57646],[15.42,4.81,rust],
      [21.72,4.81,0xa63e27],[22.09,4.93,cream],[22.46,4.55,rust],[28.01,4.55,rust]];
    a.turn(rows,8,brick,false,true,oct);
    radial(a,8,f=>{
      lancet(f,0,4.491,15.91,1.41,5.03);
      for(const s of both)lancet(f,s*.739,4.235,22.94,.781,4.04);
      f.box(1.71,19.1,4.4,.57,6.72,.38,0xc56948,brick);
    });
    a.turn([[27.87,5.09,ink],[28.51,5.12,0xa1391f],[30.13,4.06,0xb3482b],
      [44.32,.19,0x913521]],8,tile,false,true,oct);
    radial(a,8,f=>f.rod([0,28.59,5.03],[0,44.32,.23],.063,.028,0xdf7a49,M.metal,4),oct);
    a.box(0,45.55,0,.126,2.69,.122,gilt,M.metal);
    a.box(0,46.24,0,1.67,.139,.129,gilt,M.metal);
  }

  function roadBridge(world,m,q) {
    const iron=0x46545e, rib=0x69787c;
    // The span is widened to leave both racing lines and the jump envelope
    // clear. Side girders have stepped flanges and diagonal webs underneath.
    m.box(0,12.93,0,141,.51,14.04,0x535960);
    for(const z of [-5.47,0,5.47])m.box(0,13.191,z,141,.027,.161,0xeee7d9);
    for(let i=-16;i<=16;i++)for(const s of both)m.box(i*4.29,13.19,s*2.7,2.4,.03,.106,0xffeee0);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      const pier=f.at(60,0,0);
      pier.box(0,1.61,0,8.35,6.17,18.3,0x857a70,ashlar);
      pier.box(0,7.56,0,6.65,7.33,17.92,0xb7afa2,ashlar);
      pier.box(0,10.48,0,8.61,.87,18.63,cream);
      for(const j of both){
        const p=pier.at(0,0,j*7.58);
        p.box(0,12.87,0,4.52,4.26,4.48,0xa39e94,ashlar);
        p.box(0,15.07,0,4.93,.48,4.93,0xd1c9bf);
        for(let l=-2;l<=2;l++)p.box(.74*l,15.78,j*1.72,.44,.98,.46,iron,M.metal);
        p.box(0,16.22,j*1.72,4.08,.16,.51,iron,M.metal);
      }
      f.box(0,13.22,6.77,141,.36,2.82,0xb7b9b6,ashlar);
      f.box(0,11.67,6.18,141,2.41,.4,iron,M.metal);
      for(const y of [10.47,12.79])f.box(0,y,6.18,141,.128,1.22,rib,M.metal);
      for(const y of [13.71,14.48])f.box(0,y,8.03,141,.079,.119,ink,M.metal);
      for(let i=-33;i<=33;i++){
        const x=i*2.09;
        f.box(x,11.67,6.49,.129,2.34,.268,rib,M.metal);
        f.box(x,13.92,8.027,.089,1.08,.107,ink,M.metal);
        if(i%2===0)f.box(x,12.66,6.826,.316,.304,.13,0xffdd9b,M.light);
        if(i%6===0&&Math.abs(i)<29){
          f.rod([x,13.36,6.59],[x,19.36,6.59],.129,.085,rib,M.metal,6);
          f.box(x,18.21,6.61,.215,2.25,.211,0xc0e8ff,M.light);
          f.box(x,19.37,6.59,.77,.108,1.52,iron);
          f.box(x,19.26,6.29,.49,.108,1.17,0xe9f9ff,M.light);
        }
        if(i%9===1)adult(f.at(x,13.39,7.49,-1.34),1.69,pick(q,coat));
      }
      for(let i=-10;i<10;i++){
        const x=i*6.86;
        f.rod([x,10.63,5.59],[x+6.84,10.63,.045],.11,.11,iron,M.metal,5);
        f.box(x,11.64,2.97,.24,2.023,6.36,rib,M.metal);
      }
      const ramp=f.at(70.37,0,0,TAU/4);
      const run=s===world.outside?57:29;
      const end=run>30?high+.02:7.74;
      ramp.quad([-8,13.18,0],[8,13.18,0],[8,end,run],[-8,end,run],0x565960);
      for(const j of both){
        const x=j*8;
        ramp.quad([x,13.21,0],[x,3,0],[x,3,run],[x,end,run],0x9d9587,ashlar);
        ramp.rod([x,13.26,0],[x,end,run],.21,.21,rib,M.metal,5);
      }
      if(run<30){
        // A short recessed portal avoids cutting into the river on the far
        // side of the small island when the approach descends from the bridge.
        ramp.box(0,7.23,run+1.6,19.24,10.36,3.8,0x928579,ashlar);
        ramp.box(0,9.87,run-.34,14.61,4.52,.144,0x212327);
        ramp.box(0,12.46,run+1.6,19.93,.36,4.25,cream);
        ramp.box(0,12.07,run-.45,13.7,.095,.15,0xffd69a,M.light);
      }
      for(let i=0;i<3;i++){
        const traffic=world.move(m,t=>{
          const x=((t*(10.3+i*.363)+(s>0?51:164)+i*74)%224-112)*s+world.outside*13;
          const sign=Math.sign(x),slope=sign===world.outside?.139:.188;
          return [x,13.195-Math.max(0,Math.abs(x)-70.37)*slope,(i===1?4.13:1.55)*s,
            s*TAU/4,Math.abs(x)>70.37?Math.atan(slope*sign*s):0];
        });
        car(traffic,pick(q,paints));
      }
    }
  }

  function arena(m) {
    // Layered, rounded volume of the riverside arena. The irregular band
    // of uprights in front of glazing stays visible at racing distance.
    const glass=0x295a6a;
    const ring=(x,z)=>[
      [x-7,z],[x,z-6],[x,6],[x,-6],[x,-z+6],[x-7,-z],[-x+7,-z],
      [-x,-z+6],[-x,-6],[-x,6],[-x,z-6],[-x+7,z],
    ];
    const row=(y,x,z,c)=>ring(x,z).map(([a,b])=>[a,y,b,c]);
    m.skin([row(-2.2,38,19,0x8d8985),row(3.55,38,19,0xafaaa0),row(4.06,46,24,0x515e69)],ashlar,false);
    m.skin([row(4.07,45.21,23.28,glass),row(22.69,45.21,23.28,glass)],51,false);
    const top=row(23.23,46.18,24,0xa9b8bf);
    m.cap(top,[0,23.86,0,0x9ca8ac],M.metal);
    const edges=ring(46.18,24);
    for(let i=0;i<edges.length;i++){
      const [x,z]=edges[i],[a,b]=edges[(i+1)%edges.length];
      const p=u=>[x+(a-x)*u,z+(b-z)*u];
      const n=Math.ceil(Math.hypot(x-a,z-b)/2.34);
      for(let j=0;j<n;j++){
        const [u,v]=p(j/n);
        m.rod([u,4.16,v],[u,22.94,v],.136,.14,0xa0adb1,M.metal,4);
        if(j%3===2){
          const [l,h]=p((j+1)/n);
          m.rod([l,4.02,h],[u,22.77,v],.22,.21,trim,M.metal,5);
        }
      }
      for(const y of [4.1,10.46,15.78,22.85]){
        const h=y>20||y<5?.628:.243;
        m.quad([x,y-h,z],[a,y-h,b],[a,y+h,b],[x,y+h,z],0x677780,M.metal);
        m.rod([x,y-.45,z],[a,y-.45,b],.073,.072,y===10.46?0x97e136:0xc2ecf4,M.light,4);
      }
    }
    for(const s of both){
      m.box(s*22,24.36,0,21,2.82,16.3,0xbfc4c1,M.metal);
      for(let j=0;j<8;j++)m.box(s*(13+j*2.52),25.98,0,1.99,.53,15.98,0x586165,M.metal);
      for(let j=0;j<9;j++)m.box(s*(3+j*4.13),1.99,19.32,3.83,3.71,.19,0x20475a,M.glass);
    }
    m.box(0,6.71,24.58,32,.61,6.7,0xd5d4ce,M.metal);
    for(let j=-2;j<=2;j++)m.box(j*7.77,3.21,27,.28,6.57,.29,trim);
  }

  function park(m,q){
    m.turn([[-.65,9.3,cream],[.13,9.3,cream],[.22,8.63,cream],[.41,8.63,cream],
      [.44,7.94,bark],[.62,7.94,bark]],8,ashlar,false,true,oct);
    radial(m,8,f=>{
      f.box(0,3.04,7.19,.367,5.02,.37,trim,M.wood);
      f.box(0,1.14,7.19,.64,.98,.66,cream,stucco);
      for(const j of both)f.rod([0,4.11,7.18],[j*1.24,5.29,6.67],.089,.091,trim,M.wood,6);
    },oct);
    m.turn([[5.17,8.91,pewter],[5.49,9.4,copper],[7.74,2.11,0x345044],
      [8.14,1.94,copper],[9.36,1.94,cream],[9.74,2.36,copper],[12.32,.16,copper]],8,M.metal,false,true,oct);
    orb(m,0,12.38,0,.24,.31,gilt);
    for(let i=0;i<5;i++)adult(m.at(q(-4,4),.61,q(-3,4),q(0,TAU)),q(1.58,1.87),pick(q,coat),slate,i%3);
  }

  function resurrection(m) {
    // Tall vertical glazing follows the different setbacks of the two
    // naves. Narrow openings extend through the white campanile.
    const roof=0x465964;
    m.box(0,7.63,0,62,16.3,25.44,bone,stucco);
    m.box(0,15.79,0,62.12,.28,25.68,roof,M.metal);
    m.box(0,19.65,0,59,9.71,15.79,bone,stucco);
    m.box(0,24.45,0,59.44,.41,16.37,roof,M.metal);
    m.box(-18,24.94,0,8.36,8.21,13.16,bone,stucco);
    for(let i=0;i<3;i++)m.box(-18,26.83+i*1.77,0,8.91,.54,13.81,roof);
    for(const s of both){
      const f=m.at(0,0,0,s>0?0:Math.PI);
      for(let j=0;j<35;j++){
        const x=(j-17)*1.69;
        face(f,x,7.99,12.76,.856,11.67,0x263645,51);
        ledge(f,x+.74,7.76,12.71,.56,13.51,.34,trim,stucco);
        if(Math.abs(x+18*s)<5.22)continue;
        face(f,x,19.44,7.971,.66,5.24,0x345368,51);
      }
      f.box(-18*s,10.05,11,7.89,20.33,6.42,bone,stucco);
      ledge(f,-18*s,2.38,14.31,2.45,4.71,.26,0x413730,M.wood);
      for(let j=0;j<6;j++)f.box(-18*s,j*.17,16.13-j*.28,6.53,.191,2.31-j*.28,cream,ashlar);
    }
    const a=m.at(28,0,0);
    a.box(0,23.12,0,10.66,47.41,14.51,bone,stucco);
    a.box(0,46.94,0,10.9,.42,14.91,pewter);
    a.box(0,49.05,0,8.72,4.18,10.26,cream,stucco);
    a.box(0,51.25,0,9.15,.42,10.76,pewter);
    a.box(0,53.79,0,6.32,5.21,7.92,bone,stucco);
    a.box(0,56.32,0,7,.38,8.15,pewter);
    radial(a,4,(f,i)=>{
      const z=i%2?5.39:7.31;
      for(let j=-2;j<=2;j++){
        const v=44.93-1.6*Math.abs(j);
        face(f,1.31*j,(v+25.62)/2,z,.534,v-25.62,slate,51);
        for(let l=0;l<9-Math.abs(j);l++)face(f,1.31*j,27.47+1.95*l,z+.014,.548,.224,cream);
        face(f,j,53.68,i%2?3.22:4,.58,2.98,ink);
      }
    });
    a.box(0,59.19,0,.49,6.14,.49,trim,M.light);
    a.box(0,60.34,0,3.54,.48,.48,trim,M.light);
  }

  function terracePark(world,points,side) {
    const {promenade,low,stairs,seat,relief,landing}=k.shore;
    if(side<0)return;
    const q=stream(world.seed+61);
    const station=(d)=>promenade(world,points,world.frame(d).at(world.outside*58,0,0));
    const at=station(159),sign=at(6.41,low+1.26);
    sign.box(0,-.58,0,19.65,1.31,1.92,0x9c806d,ashlar);
    sign.box(0,.08,0,20.03,.168,2.11,trim);
    relief(sign.at(.41,.37,.46),"KAUNAS",2.84,0xfffcf4,M.paint);
    for(const s of both){
      const f=sign.at(s*9.39,.12,.19);
      f.box(0,1.64,0,.282,3.54,.5,0xc12d22,M.paint);
      f.box(0,1.64,.261,.084,3.23,.04,0xffc991,M.light);
      seat(at(3.43,low-.04).at(s*5.26,0,0));
      adult(at(2.4,low-.04).at(s*4.74,0,0,.54),q(1.59,1.81),pick(q,coat));
    }
    for(const d of [117,181,481,978]){
      const f=station(d)(4.44,low-.04);
      stairs(f,11.38,high-low+.071,9.3);
      for(const s of both){
        const x=s*5.92;
        f.quad([x-.38,0,0],[x+.38,0,0],[x+.38,4,-9.41],[x-.38,4,-9.41],0xae927b,ashlar);
        f.rod([x,.19,0],[x,4.23,-9.41],.276,.276,0xb3a38b,M.matte,4);
        for(let i=0;i<4;i++)adult(f.at(q(-4.3,4.3),.25+i*.73,-.37-i*1.68,q(-1.32,1.32)),q(1.61,1.83),pick(q,coat));
      }
    }
    for(const d of [197,534,600,925]){
      const m=station(d)(-2.42,0);
      if(both.every(s=>{
        const f=m.at(7.43*s,0,1.62);
        return world.clearance(f.x,f.z)>1.78;
      }))landing(world,m,q);
    }
    for(const d of [124,179,187,209,397,411,513,849,861,868,904]){
      const f=station(d)(9.73,3.84);
      for(let i=0;i<27;i++){
        const x=q(-4.5,4.5),z=q(-1.36,1.36),y=.15-.51*z;
        const c=pick(q,[0x548039,0x597c27,0x6a9652,0x98b466]);
        k.shore.crown(f,q,x,y,z,q(.47,.95),q(.54,1.05),c,5);
        if(i%2===0)k.shore.sprays(f,x,y+.51,z,.49,.59,i%3?0xffbe53:0xef7c6d,7);
      }
    }
  }

  cities.kaunas=(world)=>{
    const q=stream(world.seed+772);
    const at=(d,r=95,turn=0)=>world.frame(world.track.length*d)
      .at(world.outside*r,0,0,turn-world.outside*TAU/4);
    const via=world.frame(82);
    const under=(x,z)=>{
      const dx=x-via.x,dz=z-via.z;
      return Math.abs(dx*via.s+dz*via.c)<10.3 && Math.abs(dx*via.c-dz*via.s)<135;
    };
    riverside(world,{bridge:under,plant:terracePark});
    roadBridge(world,via,q);
    for(const s of both)for(const d of [69,91,117])world.occupy(via.at(s*d,0,0),17,1);

    const main=at(.171,94);
    const plaza=main.at(0,high,0);
    world.occupy(main,27,1);
    plaza.box(0,-.076,0,46,.26,25,0xc7b19c,ashlar);
    const first=main.batch.count;
    townHall(plaza.at(0,.11,0,.261));
    SeaRace.scenicView?.landmark(world,main,first,world.parts.length);
    if(world.viewpoint){
      const v=world.viewpoint;
      v.distance=100;
      v.height*=1.08;
      v.x+=19*main.c;
      v.z-=19*main.s;
    }
    for(const s of both){
      terrace(plaza.at(s*22.2,0,-13,-s*.55),q,13,3,trim,clay);
      for(let j=0;j<5;j++){
        const f=plaza.at(s*(7+j*3.1),.064,8+q(-1,1));
        if(j===0||j===4)light(f,5.39);
        else adult(f.at(0,0,q(-1.3,1.9),q(-1,1)),1.68,pick(q,coat));
      }
    }
    const basilica=main.at(41.8,high,-4.76,-.8);
    world.occupy(basilica,25,1);
    church(basilica);
    const bastion=at(.234,94,.22);
    world.occupy(bastion,37,1);
    fortress(bastion.at(0,high,0),q);
    const sports=at(.553,113,-.035);
    world.occupy(sports,51,1);
    arena(sports.at(0,high,0));
    const ridge=at(.895,129,.23);
    world.occupy(ridge,47,1);
    const hill=ridge.at(0,high,0);
    hill.turn([[-1.85,62,0x527439,0,0,.73],[4.2,54,0x72933b,0,0,.62],
      [10.26,43,0x759d4b,0,0,.54],[10.61,42,0x67934f,0,0,.55]],22,turf,true,true);
    resurrection(hill.at(0,10.48,0));
    for(let j=0;j<27;j++){
      const a=j*TAU/27;
      elm(hill.at(49*Math.cos(a),3.64,29*Math.sin(a)),q,q(6.81,14.74),q(2.17,4.02),pick(q,leaves),1);
    }
    const gazebo=at(.806,89);
    world.occupy(gazebo,21,1);
    park(gazebo.at(0,high,0),q);
    for(const s of both)for(let i=0;i<6;i++)elm(gazebo.at(s*q(12,21),high-.27,i*5.7-18),
      q,q(7,14),q(3.11,4.65),pick(q,leaves),2);
    neighborhoods(world,{blocks:.87,skip:f=>under(f.x,f.z)});
  };

  Object.assign(k.shore,{kaunasTower:tower,townHall,dial,spire,lancet,park});
})();
