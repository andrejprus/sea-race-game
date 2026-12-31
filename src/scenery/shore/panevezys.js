(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms:{radial,ring} }=k;
  const { cities, brick, tile, stucco, ashlar, face, ledge, arch, windowBay, hip, flag,
    adult, both, slate, trim, seat, light, stairs, pick, coat, leaves, dial, lancet, relief,
    lakeside, reeds, spot, landing, terrace }=k.shore;
  const red=0xe53c25, maroon=0x9f2324, straw=0xe9b560, iron=0x303b43, dark=0x18202b;
  const oak=0x5c3428, timber=0xa46334, wood=0x97633b, roof=0xb84729, white=0xffefce;
  const bronze=0xca9338, cobalt=0x1d5266, cream=0xe3d3b4, wall=0xae4a32;
  const level=4.26;

  function chassis(m) {
    m.box(0,1.05,0,13.23,.42,3.15,iron,M.metal);
    m.box(0,.71,0,3.28,.61,2.7,dark,M.metal);
    for(const s of both){
      m.box(4.29*s,.71,0,3.19,.47,2.34,iron,M.metal);
      m.box(s*6.97,.91,0,.68,.24,.68,iron,M.metal);
      for(const j of both){
        const x=s*4.29+j*1.014;
        m.rod([x,.55,-1.022],[x,.55,1.022],.16,.16,iron,M.metal,6);
        for(const a of both){
          m.rod([x,.54,a*.78],[x,.54,a*1.044],.533,.516,dark,M.metal,12,true);
          m.rod([x,.54,a*1.04],[x,.54,a*1.157],.246,.221,0x899192,M.metal,10,true);
        }
      }
    }
  }

  function coach(m,color) {
    chassis(m);
    m.box(0,2.78,0,13.07,3.29,3.32,color,M.paint);
    const cap=m.at(0,0,0,TAU/4);
    hip(cap,0,4.35,0,3.47,13.23,.34,.15,0x7d817c,M.metal);
    m.box(0,4.58,0,12.95,.35,1.91,0x747e83,M.metal);
    for(let i=-1;i<=1;i++)m.box(i*3.23,4.83,0,1.05,.24,.88,0x96948f,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      for(const y of [1.32,1.48,1.64,1.81])ledge(f,0,y,1.664,12.91,.068,.04,tint(color,.63),M.paint);
      ledge(f,0,2.29,1.667,13.04,.132,.03,straw,M.paint);
      for(let j=0;j<7;j++){
        const x=(j-3)*1.41;
        ledge(f,x,3.31,1.673,1.19,1.38,.047,iron);
        face(f,x,3.31,1.73,1.056,1.246,cobalt,51);
        face(f,x,3.56,1.744,1.093,.079,0x8798a0);
        face(f,x+.41,3.22,1.74,.083,1.06,cream);
      }
      for(const j of both){
        const x=5.61*j;
        ledge(f,x,2.73,1.68,1.23,3.07,.058,tint(color,.7));
        face(f,x,3.42,1.761,.845,1.071,dark,M.glass);
        ledge(f,x-.44,2.39,1.76,.057,.69,.07,cream);
        f.box(x,1.03,1.611,1.29,.096,.52,iron);
        f.box(x,.6,1.813,1.29,.085,.38,iron);
        f.box(x,.834,1.735,.081,.49,.11,iron);
      }
      const end=f.at(6.56,0,0,TAU/4);
      ledge(end,0,2.61,0,1.681,3.17,.09,dark);
      face(end,0,2.53,.129,1.26,2.61,iron);
      face(end,0,3.11,.158,.921,1.269,slate,M.glass);
    }
  }

  function diesel(m) {
    chassis(m);
    const loop=(y,x,z,r,c)=>[[x-r,y,z,c],[x,y,z-r,c],[x,y,-z+r,c],[x-r,y,-z,c],
      [r-x,y,-z,c],[-x,y,r-z,c],[-x,y,z-r,c],[r-x,y,z,c]].reverse();
    const top=loop(5.33,5.91,1.13,.37,0xf35925);
    m.skin([loop(1.11,6.64,1.71,.26,maroon),loop(1.38,6.79,1.805,.29,red),
      loop(3.21,6.79,1.805,.29,red),loop(4.41,6.43,1.81,.37,0xed3d1c),
      loop(5.07,6.12,1.64,.42,red),top],M.paint,false);
    m.cap(top,[0,5.44,0,red],M.paint);
    for(const y of [1.58,3.05]){
      m.skin([loop(y,6.834,1.844,.29,straw),loop(y+.085,6.834,1.844,.29,straw)],M.metal,false);
    }
    for(const s of both) {
      const f=m.at(0,0,0,s===1?0:Math.PI);
      const end=f.at(6.71,0,0,TAU/4);
      for(const j of both){
        const x=j*4.89;
        face(f,x,3.874,1.835,1.78,1.39,iron);
        face(f,x,3.87,1.859,1.638,1.206,cobalt,51);
        face(f,x,3.87,1.873,.07,1.23,cream);
        f.box(j*3.59,2.85,1.819,.86,3.13,.068,0xc7311c);
        f.box(j*3.59,3.81,1.865,.61,1.06,.08,slate,M.glass);
        f.box(j*3.59,.991,1.73,1.02,.087,.58,slate);
        for(const side of both)f.box(j*3.59+side*.56,2.49,1.91,.047,2.14,.063,straw,M.metal);
        const u=.749*j;
        end.quad([u-.67,3.24,.104],[u+.67,3.24,.104],[u+.66,4.59,-.267],[u-.66,4.59,-.267],dark,M.glass);
        end.rod([u-.34,3.24,.149],[u+.22,4.31,-.116],.034,.037,0x778697,M.metal,5);
        for(const [z,r,c] of [[.243,.293,iron],[.284,.247,straw],[.32,.19,0xffe6aa]]){
          end.rod([j*1.235,1.63,z-.116],[j*1.235,1.63,z],r,r,c,z>.31?M.light:M.metal,10,true);
        }
        end.rod([j*1.77,1.48,-.48],[j*1.77,3.32,-.48],.042,.042,straw,M.metal,5);
      }
      ledge(f,0,3.71,1.82,5.37,1.24,.035,0x502323);
      for(let i=-14;i<=14;i++)ledge(f,i*.182,3.71,1.871,.075,1.19,.042,0xaf3c27);
      for(let j=-1;j<=1;j++){
        f.rod([j*1.52,2.51,1.813],[j*1.52,2.51,1.934],.303,.295,iron,M.metal,12,true);
        f.rod([j*1.52,2.51,1.931],[j*1.52,2.51,1.942],.214,.215,cobalt,M.glass,12,true);
      }
      end.rod([0,5.13,-1.2],[0,5.13,-.359],.38,.371,iron,M.metal,12,true);
      end.rod([0,5.13,-.365],[0,5.13,-.271],.276,.276,0xffefbc,M.light,12,true);
      end.box(0,.49,.116,3.26,.163,.391,maroon,M.paint);
      for(let i=-6;i<=6;i++)end.rod([i*.23,.47,.176],[i*.21,1.194,-.063],.063,.059,red,M.paint,4);
      end.rod([0,.981,.18],[0,.981,.62],.225,.285,dark,M.metal,8,true);
    }
    for(const x of [-1.57,0,1.57]){
      m.rod([x,5.26,0],[x,5.58,0],.629,.573,iron,M.metal,12,true);
      m.rod([x,5.58,0],[x,5.69,0],.359,.39,slate,M.metal,12,true);
    }
  }

  function gable(m,w,d,y,h) {
    // Open trussed shelter with a carved timber bargeboard.
    hip(m.at(0,y,0,TAU/4),0,0,0,d,w,h,.03,roof);
    for(const s of both){
      const f=m.at(0,y,0,s>0?0:Math.PI);
      const z=d/2;
      f.box(0,0,z,w,.3,.28,oak,M.wood);
      f.box(0,h/2,z,.24,h,.28,oak,M.wood);
      for(const j of both){
        f.rod([j*w/2,0,z],[0,h,z],.234,.23,oak,M.wood,4);
        f.rod([j*w*.304,0,z],[0,h*.54,z],.143,.144,timber,M.wood,4);
        for(let l=0;l<3;l++){
          const x=j*(.62+l*.7),r=.344-l*.059;
          ring(f,x,h*(.78-l*.102),z,r,.082,straw,M.wood,0,TAU,8);
        }
      }
    }
  }

  function depot(m,q) {
    m.box(0,-.293,-2.27,77,1.69,22.94,0x877b69,ashlar);
    m.box(0,.583,-2.27,77.13,.18,22.97,0xcaad85,ashlar);
    m.box(0,.65,9.033,77.17,.074,.313,white);
    m.box(0,4.15,-3.82,31.76,7.13,9.743,0xb36a2b,M.wood);
    for(let i=0;i<24;i++)ledge(m,0,1.06+i*.27,1.071,31.66,.043,.042,0x844519);
    for(let i=-4;i<=4;i++){
      const x=i*3.45;
      if(i%3===0){
        ledge(m,x,2.85,1.116,1.94,4.37,.13,oak,M.wood);
        windowBay(m,x,3.56,1.26,1.31,2.31,wood,cobalt);
      }else windowBay(m,x,3.92,1.15,1.78,3.43,oak,cobalt);
      ledge(m,x,5.73,1.161,2.57,.21,.23,trim);
    }
    for(const s of both){
      const f=m.at(s*15.94,0,-3.82,s*TAU/4);
      for(let j=-1;j<=1;j++)windowBay(f,2.78*j,3.92,.025,1.53,3.43,oak,cobalt);
    }
    hip(m,0,7.86,-1.51,66.22,20.87,5.83,.18,roof);
    m.box(0,13.67,-1.54,66.3,.24,.34,0xbc6345,tile);
    for(const s of both)for(const d of [-1,1]){
      const f=m.at(0,0,-1.53,d===1?0:Math.PI);
      f.box(0,7.74,9.54,65.48,.44,.47,oak,M.wood);
      for(let i=0;i<5;i++){
        const x=s*(7.53+i*6.08);
        f.box(x,4.21,9.41,.4,7.21,.43,oak,M.wood);
        f.box(x,1.32,9.41,.61,1.32,.63,timber,M.wood);
        f.box(x,2.14,9.41,.49,.16,.54,straw);
        for(const j of both)f.rod([x,5.47,9.45],[x+j*1.86,7.66,9.45],.161,.17,oak,M.wood,4);
        if(i%2===0)seat(f.at(x-2.37,.65,8.35));
        f.box(x,6.93,9.73,.35,.32,.23,0xffe59b,M.light);
      }
    }
    for(const x of [-25.49,-15.86,17.33,25.79]){
      m.box(x,13.69,-1.34,.83,3.5,.87,0x7d4738,brick);
      m.box(x,15.41,-1.34,1.12,.21,1.06,iron);
    }
    gable(m.at(0,0,.28),18.09,19.36,8.52,7.271);
    const front=m.at(0,0,10.06);
    front.tri([-8.77,8.51,-.283],[8.77,8.51,-.283],[0,15.63,-.283],0x4a2d21,M.wood);
    for(const s of both){
      front.box(s*6.03,4.62,-.77,.46,8.01,.5,oak,M.wood);
      for(const j of both)front.rod([s*6.03,6.56,-.63],[s*6.03+j*2.03,8.52,-.63],.157,.15,oak,M.wood,4);
    }
    dial(front.at(0,11.44,.14),1.81);
    front.box(0,7.338,0,11.24,2.07,.33,oak,M.wood);
    front.box(0,7.33,.17,10.83,1.74,.09,white,M.paint);
    relief(front.at(.13,6.81,.239),"PANEVĖŽYS",.965,iron,M.metal,1.077);
    for(let i=0;i<19;i++){
      const f=m.at(q(-28,29),.69,q(4.69,7.75),q(-1.12,1.12));
      adult(f,q(1.38,1.82),pick(q,coat),slate,i%3-1);
      if(!(i%3))f.box(.46,.29,0,.32,.66,.45,pick(q,coat),M.fabric);
    }
    for(const x of [-33.06,33.06])flag(m.at(x,.66,6.9),9.2,3.25,[0xffbd18,0x007047,0xbc242d]);
  }

  function line(world,m) {
    // Reciprocating station shuttle. Couplers, underframes and all bogies
    // use one transform so no gaps open at either end of the run.
    const way=m.at(0,0,12.41);
    way.box(0,-.17,0,119,.51,5.51,0x927c63,ashlar);
    for(let i=-66;i<=66;i++){
      way.box(i*.89,.17,0,.286,.19,3.54,wood,M.wood);
      for(const s of both)way.box(i*.89,.287,s*.96,.166,.114,.34,iron,M.metal);
    }
    for(const s of both){
      way.box(0,.35,s*.96,119,.14,.132,slate,M.metal);
      way.box(0,.425,s*.96,119,.069,.187,0xafa696,M.metal);
      const f=way.at(58.26*s,.36,0);
      for(const j of both)f.rod([0,0,j*.96],[s*.54,1.31,j*.96],.12,.114,iron,M.metal,6);
      f.box(.55*s,1.264,0,.4,.331,2.77,red,M.paint);
      const lamp=m.at(29.51*s,0,15.61);
      lamp.rod([0,0,0],[0,9.73,0],.17,.145,iron,M.metal,8);
      for(let j=0;j<12;j++)lamp.box(.358,.911+j*.51,0,.684,.058,.116,0x636665,M.metal);
      lamp.box(.672,3.91,0,.074,6.51,.112,slate,M.metal);
      lamp.box(0,8.52,0,1.62,3.14,.451,dark);
      for(const j of both)lamp.rod([0,8.56+j*.64,.21],[0,8.56+j*.64,.49],.53,.451,
        j*s>0?(j>0?0xff4924:0x42f675):0x434d4f,j*s>0?M.light:M.glass,12,true);
      lamp.rod([0,9.34,0],[s*3.66,10.64,0],.31,.31,red,M.paint,4);
      lamp.rod([s*2.7,10.31,0],[s*3.39,10.56,0],.353,.353,white,M.paint,4);
    }
    const slide=world.move(way,t=>[29.8*Math.sin(.253*t-.63),.458,0]);
    diesel(slide.at(13.78,0,0));
    coach(slide,0xc83524);
    coach(slide.at(-13.78,0,0),0xc83524);
  }

  function waterTower(m) {
    m.turn([[-.65,5.03,0x897462],[1.68,4.77,0x6e625d],[2,4.24,wall],[14.52,3.89,wall],
      [15.01,4.06,cream],[15.43,4.34,wall],[16.36,5.91,wall],[16.76,6.04,cream]],8,brick,false,true,TAU/16);
    m.turn([[16.72,6.02,oak],[21.42,6.02,timber],[21.64,6.27,oak]],8,M.wood,false,true,TAU/16);
    m.turn([[21.58,6.74,slate],[22.14,6.49,0x627475],[25.96,.79,slate],[26.85,.54,iron]],8,M.metal,false,true,TAU/16);
    radial(m,8,f=>{
      arch(f,0,7.23,3.844,1.28,3.59,cream,dark,.24,.14,7);
      ledge(f,1.63,8.17,3.77,.462,12.43,.34,0x943421,brick);
      f.rod([0,12.96,3.81],[0,16.91,5.91],.184,.224,oak,M.wood,5);
      windowBay(f,0,19.36,5.621,1.71,2.31,cream,0x37536a);
      for(const s of both)for(let i=0;i<4;i++)f.box(s*(1.12+i*.32),19.09,5.614,.087,4.58,.11,oak,M.wood);
    });
    flag(m.at(0,26.67,0),4.98,3.73,[0xffbd18,0x007047,0xbc242d]);
  }

  function saints(m) {
    m.box(0,10.04,-11.27,29.52,22.56,43.72,wall,brick);
    hip(m.at(0,21.29,-11.27,TAU/4),0,0,0,44.68,30.21,11.38,.14,0x614748);
    for(const s of both){
      const f=m.at(11.45*s,0,11.46);
      f.box(0,14.61,0,9.79,31.43,9.79,wall,brick);
      for(const h of [1.32,14.5,21.54,30.24])f.box(0,h,0,10.21,.39,10.21,0xd7825a,brick);
      f.turn([[30.31,6.68,slate],[32.81,5.52,0x8e4735],[41.19,5.52,wall],
        [41.66,5.81,cream]],8,brick,false,true,TAU/16);
      f.turn([[41.48,6.09,0x553832],[45.12,3.16,0x843d2d],[55.61,.156,0x573b39]],
        8,tile,false,true,TAU/16);
      f.box(0,56.35,0,.169,2.89,.145,bronze);
      f.box(0,57.02,0,1.71,.17,.181,bronze);
      radial(f,4,g=>{
        for(const y of [5.26,16.54,23.41])for(const x of [-1.4,1.4])lancet(g,x,4.941,y,1.68,5.86);
        for(const x of [-4.02,4.02])ledge(g,x,15.84,4.9,.75,28.41,.4,0xc56040,brick);
      });
      radial(f,8,g=>lancet(g,0,5.13,33.24,1.96,6.51));
      const a=m.at(s*14.79,0,-12.58,s*TAU/4);
      for(let j=-3;j<=3;j++){
        lancet(a,5.38*j,0,5.47,3.09,13.67);
        ledge(a,5.38*j+2.31,9.46,.01,.73,19.53,.88,0xcd6a46,brick);
      }
    }
    const f=m.at(0,0,12.07);
    f.box(0,10.8,0,13.29,22.31,5.48,wall,brick);
    f.tri([-7.14,21.84,2.78],[7.14,21.84,2.78],[0,32.28,2.78],wall,brick);
    for(const s of both)f.rod([s*7.29,21.94,2.83],[0,32.44,2.83],.31,.31,0xe38760,M.paint,4);
    lancet(f,0,2.814,19.73,3.26,7.73);
    for(let j=-1;j<=1;j++)arch(f,j*3.69,0,2.841,2.96,7.39,0xd27d54,oak,.51,.29);
    f.rod([0,14.32,2.78],[0,14.32,2.88],3.72,3.73,cobalt,51,24,true);
    ring(f,0,14.32,2.91,3.59,.231,cream,M.paint,0,TAU,24);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      f.rod([0,14.32,2.95],[Math.sin(a)*3.54,14.32+Math.cos(a)*3.54,2.95],.12,.09,cream,M.paint,5);
    }
    ring(f,0,14.32,2.95,1.46,.173,cream,M.paint);
  }

  function fountain(world,m,q) {
    // Fountain floats close to the shore. Three independently turning
    // manifolds produce concentric fans of bright droplets.
    const raft=world.move(m,t=>[0,.13,0,0],{length:5.7,beam:5.7,draft:.19});
    raft.turn([[-.76,2.38,iron],[-.11,2.83,iron],[.16,2.86,slate],[.24,2.74,cream]],32,M.metal,false,true);
    for(let i=0;i<3;i++){
      const n=[9,14,18][i],c=[0xcbf3ff,0x55befc,0xeba9ed][i];
      const f=world.move(m,t=>[0,.37+.17*Math.sin(1.7*t),0,t*(i%2?.41:-.27)]);
      radial(f,n,g=>{
        const r=.2+i*.85,h=q(.89,1.05)*[14.06,5.47,2.17][i],width=[1.33,2.37,1.74][i];
        g.rod([0,-.37,r],[0,.14,r],.235,.176,c,M.light,6,true);
        const point=t=>[t*t*.39,4*h*t*(1-t),r+t*width];
        for(let l=0;l<14;l++){
          const a=point(l/14),b=point((l+1)/14);
          g.rod(a,b,l<5?.109:.071,.061,c,M.falls,4);
          if(l>3&&l<12){
            const x=q(-.21,.31),z=q(.11,.41),y=q(-.66,.35);
            g.rod([x,a[1]+y,a[2]+z],[x+.003,a[1]+y+.192,a[2]+z],.042,.061,0xc0e6f4,M.falls,4);
          }
        }
      });
    }
  }

  function promenade(world,m,q) {
    // A timber crescent and stepped seating terrace open onto the old bed.
    for(let j=0;j<7;j++){
      const w=44-j*2.9,y=.67+j*.51,z=7.1-j*1.72;
      m.box(0,y-.49,z,w,1.02,1.82,0x917151,ashlar);
      for(let i=0;i<5;i++)m.box(0,y+.031,z-.71+.354*i,w+.27,.119,.331,0xc99663,M.wood);
      for(const s of both){
        if(j%2===0)seat(m.at(s*w*.34,y+.092,z));
        else adult(m.at(s*w*.32,y+.1,z,q(-1.06,1.06)),1.64,pick(q,coat));
      }
    }
    for(const s of both)stairs(m.at(s*23.37,.64,7.71),2.72,level-.64,13.09);
    for(let i=-13;i<13;i++){
      const p=u=>[u*2.53,.81,8.48+3.02*(1-(u/13)**2)];
      const a=p(i),b=p(i+1);
      const f=m.at((a[0]+b[0])/2,.82,(a[2]+b[2])/2,Math.atan2(a[2]-b[2],b[0]-a[0]));
      f.box(0,-.27,0,2.79,.396,2.61,wood,M.wood);
      for(let j=0;j<9;j++)f.box(j*.29-1.16,0,0,.269,.132,2.59,0xc78953,M.wood);
      for(const s of both)f.box(-1.11,-.79,s*.89,.179,1.73,.19,oak,M.wood);
      if(!(i%5))adult(f.at(.34,.074,0,1.12),1.71,pick(q,coat),slate,1);
    }
    for(const s of both)for(let i=0;i<8;i++){
      const a=m.at(s*(17+i*3.47),.44,6.17+q(-1,1));
      reeds(a,q,26,q(1,2.44));
    }
  }

  function wheelMark(m){
    m.box(0,.52,0,7.87,1.74,3.8,slate,M.metal);
    for(const s of both){
      const f=m.at(0,4,.83*s,s===1?0:Math.PI);
      ring(f,0,0,0,3.42,.34,iron,M.metal,0,TAU,24);
      ring(f,0,0,.33,3.21,.174,red,M.paint,0,TAU,24);
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        f.rod([0,0,.138],[3.16*Math.sin(a),3.16*Math.cos(a),.128],.224,.134,red,M.paint,5);
      }
      f.rod([0,0,-.91],[0,0,.39],.844,.703,iron,M.metal,12,true);
      f.rod([0,0,.38],[0,0,.58],.46,.44,straw,M.metal,12,true);
      f.rod([.31,-1.62,.45],[-3.4,.51,.45],.31,.24,cream,M.metal,7,true);
      for(const [x,y]of [[.31,-1.62],[-3.4,.51]])f.rod([x,y,.04],[x,y,.77],.331,.264,bronze,M.metal,8,true);
    }
  }

  cities.panevezys=world=>{
    const q=stream(world.seed+376);
    const station=spot(world,.121,83.5,-.129);
    const church=spot(world,.176,119,.37);
    const park=spot(world,.413,59.15);
    const square=spot(world,.718,98,-.21);
    const rail=(f,r=0)=>{
      const x=f.x-station.x,z=f.z-station.z;
      const along=Math.abs(x*station.c-z*station.s);
      const cross=x*station.s+z*station.c;
      return along<60+r&&cross> -15-r&&cross<39+r;
    };
    const close=(f,m,r)=>Math.hypot(f.x-m.x,f.z-m.z)<r;
    for(const [f,r]of [[station,42],[church,31],[park,29],[square,28]])world.occupy(f,r,1);
    const skip=(f,m)=>rail(m)||close(m,park,31)||close(f,park,31);
    lakeside(world,{level,trees:.69,town:.49,evergreen:.091,grass:0x8fad47,skip,
      beside:(_,at,water,here,outer,i)=>{
        if(!outer||!rail(here))return false;
        const path=at(10.27,level*.64+.286);
        for(let l=0;l<4;l++){
          const f=at(q(4.28,5.62),.82).at((l-1.6)*1.61,0,0);
          k.shore.crown(f,q,0,0,0,1.04,.61,pick(q,leaves),5);
          k.shore.blooms(f.at(0,.1,.414),q,.81,pick(q,[0xffd975,0xd86042,0xf6e69b]),10);
        }
        if(i%3===0)seat(path);
        if(i%3===2){
          adult(path.at(0,0,1.26,-1.47),1.69,pick(q,coat),iron,1);
          adult(path.at(-.34,0,2.13,-1.58),1.78,pick(q,coat),slate,-1);
        }
        if(i%5===0)stairs(at(4.51,.59),3.48,level-.59,12.41);
        if(i%3===1)reeds(water,q,28,1.21);
        if(i%4===0)k.shore.rocks(water,q,.84,7);
        return true;
      },
      plaza:(_,m)=>close(m,church,27),
      edge:(_,at,outer,i)=>{
        if(outer&&i%51===4){
          const a=at(-2.01,0);
          if(world.clearance(a.x,a.z)>3.58)landing(world,a,q,1);
          return true;
        }
      }});
    const main=station.at(0,level,0);
    const first=main.batch.count;
    depot(main,q);
    SeaRace.scenicView?.landmark(world,station,first,world.parts.length);
    if(world.viewpoint){
      const v=world.viewpoint;
      v.distance=77;
      v.height=33.48;
      v.width=53;
      v.x-=station.c*10;
      v.z+=station.s*10;
    }
    line(world,main);
    waterTower(main.at(-42.11,0,-1.63));
    for(let j=-2;j<=2;j++){
      const side=j<0?-1:1;
      const f=main.at(j*19.56,0,18.42);
      f.box(0,-.61,0,19.65,1.19,3.73,0xa59376,ashlar);
      light(f.at(-7.3,0,0),5.87,.93);
      if(j!==0)seat(f.at(3.2,0,0));
      for(let i=-4;i<=4;i++) {
        const x=i*2.14;
        f.box(x,.45,1.72,.092,.929,.094,iron,M.metal);
        for(const y of [.23,.91])f.box(x,y,1.72,2.18,.06,.073,iron,M.metal);
        if(i%3===0)adult(f.at(x,0,.57,side*1.31),1.72,pick(q,coat));
      }
    }
    saints(church.at(0,level,0));
    promenade(world,park,q);
    fountain(world,spot(world,.465,51.57),q);

    // Low glazed theatre foyer and a separate stage house on the square.
    const hall=square.at(0,level,0);
    hall.box(0,6.66,-3.3,44,14.61,22.69,0xb79a77,ashlar);
    hall.box(-3.21,17.42,-6.06,29.3,18.46,15.3,0x857162,brick);
    hall.box(0,6.18,7.96,41.23,11.74,5.23,cobalt,51);
    hall.box(0,12.37,10.03,45.22,1.76,6.13,cream,ashlar);
    for(let j=-9;j<=9;j++){
      const x=j*2.26;
      hall.box(x,5.73,10.61,.12,11.68,.17,cream,M.metal);
      if(j%3===0)hall.box(x,5.73,12.43,.67,11.69,.67,0xd5c4a8,ashlar);
      hall.box(x,4.21,11.73,2.36,.28,2.67,slate,M.metal);
    }
    for(let i=0;i<9;i++)hall.box(0,.19*i,16.01-i*.37,43.46,.217,1.54,cream,ashlar);
    for(const s of both){
      terrace(hall.at(s*32.79,0,-4.43,-s*.29),q,16,4,0xe4c591,roof);
      for(let i=0;i<5;i++)flag(hall.at(s*(8.61+2.69*i),0,17.39),8.6,2.17,
        i%2?[0x274898,0xf4de6a]:[0xffbd18,0x007047,0xbc242d]);
    }
    for(let i=0;i<91;i++){
      const f=spot(world,i/91,world.waterWidth+q(91,127));
      if(!world.available(f,11.22))continue;
      world.occupy(f,11.22,1);
      const h=q(10.27,26.26);
      const t=f.at(0,level,0,q(-.29,.29));
      t.box(0,h/2,0,19.52,h,13.24,pick(q,[0xdbc1ad,0xe8c69c,0xe4d9bb]),stucco);
      for(let l=2;l<h-1;l+=3.04)for(let j=-2;j<=2;j++)face(t,j*3.61,l,6.72,2.57,1.64,slate,51);
      t.box(0,h+.14,0,19.78,.44,13.59,iron);
      t.box(-3.12,h+1.22,-.92,7.77,2.27,5.94,cream,stucco);
      t.box(-3.12,h+2.42,-.92,7.99,.23,6.21,slate);
      for(const s of both){
        const f=t.at(s*9.84,0,0,s*TAU/4);
        for(let l=2;l<h-1;l+=3.04){
          face(f,0,l,0,8.52,1.63,slate,51);
          face(f,0,l,.041,.19,1.85,trim);
          if(i%3===0){
            t.box(s*5.25,l-.53,7.38,4.23,.17,1.88,cream);
            t.box(s*5.25,l,8.23,4.21,.98,.12,0xc0ad95);
          }
        }
      }
    }
  };
  Object.assign(k.shore,{railWheel:wheelMark,coach,station:depot,train:line,fountain});
})();
