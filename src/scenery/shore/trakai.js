(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms:{orb} }=k;
  const { cities, brick, tile, stucco, rubble, ashlar, face, ledge, arch, windowBay, hip,
    flag, both, slate, trim, elm, leaves, birch, pick, adult, coat, light, seat, stairs, relief,
    spot, lakeside, blooms, islet, spinney, jetty, moor, landing, lancet }=k.shore;
  const earth=0x938271, flint=0xb3a99b, mortar=0xe6ccab,clay=0xbb4925, fired=0xab371b;
  const pantile=0xea5d25,red=0xc4411c, oak=0x764127, log=0x503225, dark=0x302724, bronze=0x87602d;
  const lawn=0x819542, court=0xc3a88a, level=2.93;
  const lightStone=0xdfc9a7;

  function vane(m,h,r=1) {
    m.rod([0,h-.19,0],[0,h+1.93*r,0],.068*r,.042*r,bronze,M.metal,6);
    orb(m,0,h+.3*r,0,.18*r,.24*r,0xe29b38,M.metal,.94,7);
    m.tri([0,h+.8*r,0],[1.23*r,h+1.21*r,0],[0,h+1.56*r,0],0x86221b,M.flag);
    m.rod([-.73*r,h+1.1*r,0],[1.54*r,h+1.1*r,0],.042*r,.028*r,bronze,M.metal,5);
  }

  function slit(f,x,y,z,w,h,near=true) {
    const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5;
    face(f,x,y,z,w,h,dark);
    if(!near)return;
    const a=0x80472d,d=z+.094;
    f.quad([l-.12,b,d],[l,b,z],[l,t,z],[l-.12,t,d],a);
    f.quad([r,b,z],[r+.12,b,d],[r+.12,t,d],[r,t,z],0x572f1c);
    f.quad([l-.13,b-.17,d],[r+.13,b-.17,d],[r,b,z],[l,b,z],0xdd8954);
    face(f,x,t+.082,d,w+.42,.16,0x964627);
  }

  // The fieldstone lower drum carries a polygonal red-brick gallery.
  // Three horizontal belts of staggered firing ports, rosettes at the
  // eaves and individual rafters help read its scale from water level.
  function bastion(m,r,h,q) {
    const z=r*Math.cos(TAU/32);
    m.turn([[-1.42,r*1.13,earth],[1.12,r*1.094,flint],[h*.39,r,earth],
      [h*.427,r*1.011,flint]],16,rubble,false,true,TAU/32);
    m.turn([[h*.418,r*1.014,fired],[h*.483,r,clay],[h*.881,r,clay],
      [h*.891,r*1.028,fired],[h*.947,r*1.04,clay],[h,r*1.056,clay]],16,brick,false,true,TAU/32);
    m.turn([[h,r*1.094,log],[h+.25,r*1.157,oak]],24,M.wood,false,true);
    const tip=h+1.89*r;
    m.turn([[h+.231,r*1.178,red],[h+.61,r*1.148,pantile],[h+.91,r*1.04,pantile],
      [tip,.146,red]],32,tile,true,true);
    for(let i=0;i<16;i++){
      const f=m.at(0,0,0,TAU*i/16);
      if(!(i%2)){
        slit(f,0,h*.267,z*1.047,.31,1.08);
        slit(f,0,h*.714,z+.023,.41,1.61);
      }else{
        slit(f,0,h*.507,z+.023,.39,.91);
        slit(f,0,h*.864,z+.049,.43,.52,false);
      }
      f.box(0,h-.199,z*1.079,.209,.49,.824,log,M.wood);
      f.rod([0,h-.81,z],[0,h+.031,z*1.18],.113,.088,oak,M.wood,5);
      if(i%2===0)f.rod([0,h+.73,r*1.131],[0,tip,.13],.073,.048,0xcf4421,tile,4);
      if(i%4===0){
        f.box(0,h+.43,r*1.124,.352,.297,.31,0xc3401c,tile);
        f.rod([0,h*.397,z*1.03],[0,h*.409,z*1.03],.148,.151,flint,M.matte,6,true);
      }
      if(q&&i%3===0)f.box(.63,h*.671,z+.06,.117,.157,.15,0x732f1e,brick);
    }
    vane(m,tip);
  }

  function wall(m,length,h,covered=false) {
    const r=length*.5;
    m.box(0,h*.276,0,length,.758*h,1.98,earth,rubble);
    m.box(0,h*.827,0,length,.364*h,1.75,clay,brick);
    m.box(0,h+.091,0,length,.192,1.92,fired,brick);
    const count=Math.floor(length/2.39);
    for(let i=0;i<count;i++){
      const x=(i+.5)*length/count-r;
      slit(m,x,h*.818,.891,.194,1.05);
      if(i%4===1){
        // Battered stone buttress with sloped coping and projecting lip.
        const f=m.at(x,0,0);
        const row=(y,w,z,c)=>[[w,y,z,c],[-w,y,z,c],[-w,y,.827,c],[w,y,.827,c]];
        f.skin([row(-.69,.99,3.54,earth),row(3.41,.84,2.38,flint),row(h*.66,.63,1.39,flint)],rubble,false);
        f.box(0,h*.66,1.12,1.41,.23,.832,fired,brick);
      }
      if(covered) {
        m.box(x,h*.84,-2.14,.161,h*.56,.161,oak,M.wood);
        m.rod([x,h*.724,-.6],[x,h*.619,-2.16],.116,.114,oak,M.wood,5);
      }
    }
    if(!covered)return;
    m.box(0,h*.627,-1.62,length,.226,2.43,oak,M.wood);
    for(let j=0;j<2;j++)m.box(0,h*.687+j*.52,-2.41,length,.12,.17,log,M.wood);
    m.quad([-r,h+.1,.87],[r,h+.1,.87],[r,h+1.31,-2.86],[-r,h+1.31,-2.86],red,tile);
  }

  function gable(m,w,h,d,rise,stepped=false) {
    const a=w/2,z=d/2;
    for(const s of both){
      const f=m.at(0,h,0,s===1?0:Math.PI);
      f.tri([-a,0,z],[a,0,z],[0,rise,z],clay,brick);
      for(const d of both){
        if(!stepped)f.rod([d*(a+.2),-.147,z+.15],[0,rise+.481,z+.15],.178,.177,fired,tile,5);
        else for(let j=0;j<5;j++){
          const x=d*(4.5-j)*a/5,y=j*rise/5;
          f.box(x,y+.51*rise/5,z,.208*w/2,rise*.23,.49,clay,brick);
          f.box(x,y+rise/5,z,.223*w/2,.196,.63,red,tile);
        }
      }
      for(let j=-1;j<2;j++)slit(f,j*a*.316,rise*.29,z+.106,.22,rise*.252);
      f.box(0,.01,z,w+.53,.32,.54,fired,brick);
    }
    for(const s of both){
      const x=s*(a+.201);
      m.quad([x,h-.14,z+.243],[x,h-.14,-z-.243],[0,h+rise+.12,-z-.243],[0,h+rise+.12,z+.243],
        s===1?pantile:0xd6471e,tile);
    }
    m.rod([0,h+rise+.231,z+.41],[0,h+rise+.231,-z-.41],.172,.163,red,tile,7);
  }

  function house(m,w,h,d,rows=2,rich=false) {
    m.box(0,h*.12,0,w,h*.4,d,earth,rubble);
    m.box(0,h*.658,0,w,h*.691,d,rich?0xc85530:clay,brick);
    m.box(0,h*.316,0,w+.26,.216,d+.21,fired,brick);
    gable(m,w,h,d,w*.61,rich);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*TAU/4);
      const z=(i%2?w:d)/2,len=i%2?d:w,n=Math.floor(len/(rich?3.73:3.37));
      for(let j=0;j<n;j++){
        const x=((j+.5)/n-.5)*len;
        slit(f,x,h*.18,z+.039,.25,.83);
        for(let l=0;l<rows;l++){
          const y=h*(.408+l*.555/rows);
          if(rich&&l===rows-1){
            lancet(f,x,z+.061,y,1.43,3.77);
            f.box(x,y+1.83,z+.141,.096,3.51,.19,mortar);
            face(f,x,y+1.16,z+.148,1.18,.076,oak);
            for(const s of both)face(f,x+s*.368,y+1.73,z+.121,.43,1.87,s===1?0x527690:0x9d5c37,51);
          }else{
            windowBay(f,x,y+.873,z+.039,.788,1.54,fired,dark,false);
            ledge(f,x,y-.016,z,.969,.13,.138,0xba7148);
            for(const s of both)face(f,x+s*.31,y+.89,z+.112,.071,1.63,log);
          }
        }
        f.box(x,h-.41,z+.14,.297,.48,.277,red,brick);
      }
      f.box(0,h-.121,z,len+.31,.25,.544,oak,M.wood);
    }
  }

  function gate(m) {
    // Separate portcullis and paired leaves beneath a recessed arch.
    m.box(0,6.51,0,8.34,13.41,7.63,clay,brick);
    hip(m,0,13.21,0,9.34,8.78,5.93,4.22,pantile);
    vane(m,19.22);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      arch(f,0,-.04,3.83,4.05,5.67,0x964025,dark,.31,.351,16);
      for(const d of both){
        const door=f.at(1.947*d,0,4.109,-d*.918);
        door.box(-d*.989,1.97,0,1.97,4.34,.182,oak,M.wood);
        for(let l=0;l<7;l++)door.box(-d*(.133+l*.282),1.97,.087,.257,4.33,.092,tint(oak,.81+.05*l),M.wood);
        for(let l=0;l<3;l++)door.box(-d*.986,1.11*l+.88,.141,1.917,.115,.061,slate,M.metal);
        f.box(d*2.83,3.51,4.113,.448,7.31,.82,red,brick);
        f.box(d*2.83,6.93,4.29,.641,.26,.962,pantile,tile);
        f.box(d*2.43,4.01,4.61,.297,.63,.256,0xffdb8b,M.light);
        slit(f,d*1.14,8.63,3.846,.41,1.87);
        slit(f,d*3.94,8.43,3.843,.163,1.41);
      }
      f.box(0,11.06,3.91,8.61,.25,.25,0x8c321f,brick);
      for(let j=-4;j<=4;j++)slit(f,j*.817,11.89,3.85,.342,.57,false);
      for(let j=-8;j<=8;j++)face(f,j*.237,4.42,3.907,.056,1-.42*Math.abs(j/8),0x6b6053);
    }
  }

  function citadel(m) {
    m.box(0,1.38,0,40.44,4.38,28.27,earth,rubble);
    m.box(0,3.71,0,40.61,.37,28.59,flint,ashlar);
    m.box(0,4.82,0,39.16,2.38,27.56,0xaa6843,brick);
    for(const s of both){
      house(m.at(s*12.69,5.91,-.43),11.68,16.18,26.61,2,true);
      for(let j=0;j<4;j++){
        const f=m.at(s*6.23,9+j*3.73,-.84);
        f.box(0,0,0,1.76,.188,17.33,oak,M.wood);
        for(let i=-3;i<=3;i++)f.box(-s*.76,.68,i*2.63,.127,1.35,.17,log,M.wood);
        f.box(-s*.76,1.31,0,.139,.129,17.42,log,M.wood);
      }
      const c=m.at(0,0,0,s===1?0:Math.PI);
      for(let i=-3;i<=3;i++){
        c.box(i*4.77,2.04,14.33,1.42,4.37,2.61,earth,rubble);
        c.box(i*4.77,4.28,14.39,1.53,.27,2.72,flint,ashlar);
      }
    }
    house(m.at(0,5.91,-9.41,TAU/4),8.43,13.25,14.45);
    const keep=m.at(0,5.67,9.71);
    keep.box(0,13.44,0,9.47,27.08,9.76,clay,brick);
    gable(keep,9.47,26.97,9.76,6.81);
    for(let i=0;i<4;i++){
      const b=keep.at(0,0,0,i*TAU/4),z=i%2?4.749:4.901;
      for(let l=0;l<6;l++){
        const y=2.14+4.08*l;
        if(l<2&&!(i%2))continue;
        if(l===5){
          for(let j=-2;j<=2;j++)arch(b,j*1.63,y-1.11,z,.89,2.34,0xa7391e,0x422718,.097,.154,6);
        }else for(const s of both){
          const x=1.28*s;
          if(l===3)lancet(b,x,z+.019,y-1.63,1.13,3.07);
          else slit(b,x,y,z+.046,.437,1.56);
        }
      }
      for(const y of [20.57,24.51,26.54])b.box(0,y,z,9.98,.17,.58,fired,brick);
      for(let j=-5;j<=5;j++)b.box(j*.845,25.89,z+.197,.363,.652,.412,red,brick);
    }
    arch(keep,0,.11,4.92,4.11,6.48,fired,dark,.38,.26,16);
    for(const s of both)keep.rod([s*2.32,4.57,5.12],[s*2.32,1.05,9.46],.073,.073,slate,M.metal,6);
    flag(keep.at(0,33.19,.1),6.48,5.31,[0xffbd19,0x086c4b,0xbd2236]);
    stairs(m.at(0,.153,23.21),4.61,5.67,8.41);
  }

  function fortress(m,q) {
    const courtWall=(x,z,x1,z1,h,covered)=>{
      const f=m.at((x+x1)/2,0,(z+z1)/2,Math.atan2(z-z1,x1-x));
      wall(f,Math.hypot(x1-x,z1-z),h,covered);
    };
    courtWall(-29,13,-4,13,9.41,true);
    courtWall(4,13,20,13,9.41,true);
    courtWall(20,13,26,-13,8.63,false);
    courtWall(-29,-22,-29,13,9.41,false);
    courtWall(-12,-34,-29,-22,8.98,true);
    courtWall(18,-36,-12,-34,8.91,false);
    gate(m.at(0,0,13.74));
    house(m.at(-21.99,0,-3.04),12.07,11.82,33.74);
    house(m.at(-16.63,0,8.56,TAU/4),7.89,9.02,23.11);
    for(const s of both){
      const dst=s===1?20:-29;
      bastion(m.at(dst,0,13),s===1?6.86:6.14,14.43,q);
    }
    bastion(m.at(-29,0,-22),5.18,15.91,q);
    citadel(m.at(11.63,.59,-21.57,-.249));
    m.box(-3.78,.114,.28,48.76,.354,23.97,court,ashlar);
    for(let i=0;i<17;i++)adult(m.at(q(-12.72,7.83),.31,q(-5.43,7.12),q(0,TAU)),q(1.41,1.91),pick(q,coat));
  }

  // Gables with three street windows, painted shutters and fretwork
  // distinguish the timber houses of Karaimų Street on the opposite shore.
  function cottage(m,q,c,r) {
    const h=q(4.44,5.37),width=q(8.67,9.84),depth=q(13.13,16.86),half=width/2;
    m.box(0,.08,0,width+.51,1.24,depth+.46,flint,rubble);
    m.box(0,h/2+.33,0,width,h-.52,depth,c,M.wood);
    for(const s of both){
      const f=m.at(0,0,0,s>0?0:Math.PI);
      const z=depth/2+.013;
      f.tri([-half,h,z],[half,h,z],[0,h+4.62,z],c,M.wood);
      for(let j=0;j<33;j++){
        const y=.92+j*.236,span=y<h?width:width*(1-(y-h)/4.62);
        if(span>0)face(f,0,y,z+.021,span,.048,tint(c,.73));
      }
      for(const x of [-2.54,0,2.54]){
        windowBay(f,x,2.66,z+.09,1.22,2.12,trim,slate);
        for(const a of both){
          ledge(f,x+.879*a,2.72,z,.46,2.39,.113,tint(c,.72),M.wood);
          for(let i=0;i<5;i++)face(f,x+.88*a,1.93+i*.39,z+.143,.352,.057,trim);
        }
        f.box(x,3.91,z+.156,1.82,.198,.32,trim,M.wood);
      }
      windowBay(f,0,h+1.68,z+.058,1.25,1.53,trim,slate);
      f.box(0,h-.11,z,width+.79,.22,.59,trim,M.wood);
      for(const t of both){
        f.rod([t*half,h,z+.019],[0,h+4.72,z+.03],.119,.126,trim,M.wood,6);
        f.rod([t*.69,h+4.36,z],[t*-.63,h+5.73,z],.085,.078,trim,M.wood,5);
      }
      const x=half+.61;
      f.quad([x,h-.333,z+.31],[x,h-.333,-z-.31],[0,h+4.71,-z-.31],[0,h+4.71,z+.31],r,tile);
      const end=m.at(0,0,0,s*TAU/4);
      for(let j=-2;j<=2;j++)windowBay(end,2.65*j,2.64,half+.051,1.37,2.17,trim,dark);
    }
    m.box(1.34,h+3.99,-4.24,1.01,4.38,.938,fired,brick);
    m.box(1.34,h+6.11,-4.24,1.18,.27,1.13,earth,ashlar);
    for(let i=0;i<3;i++)blooms(m.at(-2.51+i*2.47,.172,depth/2+.87),q,1.4,i%2?0xf9d849:0xc94845,13);
  }

  function belvedere(m) {
    m.turn([[-.21,4.35,flint],[.26,4.34,flint],[.41,4.12,trim]],12,ashlar);
    for(let i=0;i<8;i++){
      const f=m.at(0,0,0,i*TAU/8).at(0,0,3.37);
      f.turn([[.29,.49,lightStone],[.91,.413,trim],[1.26,.314,trim],[5.23,.247,trim],
        [5.4,.344,flint],[5.63,.396,trim]],8,stucco);
      f.box(0,5.63,0,.957,.197,.915,trim,stucco);
    }
    m.turn([[5.76,3.96,trim],[5.95,4.07,flint],[6.24,4.16,trim]],24,stucco);
    m.turn([[6.26,4.29,slate],[6.41,4.19,0x598480],[7.54,1.31,0x426e69],
      [7.77,.57,0x618f8b],[7.96,.21,slate]],16,M.metal);
    orb(m,0,8.11,0,.23,.33,bronze,M.metal);
  }

  function manor(m,q) {
    const ivory=0xfff9e3, window=0x304550;
    m.box(0,2.38,0,59.72,6.21,44.22,0x958579,rubble);
    m.box(0,5.54,0,60.17,.54,44.63,mortar,ashlar);
    m.box(0,5.86,0,60.51,.22,44.79,ivory,ashlar);
    stairs(m.at(0,0,31.43),9.47,5.99,9.17);
    for(const s of both){
      belvedere(m.at(24.61*s,5.976,16.33));
      for(let i=0;i<42;i++){
        const x=s*(5.17+.59*i);
        m.turn([[5.98,.132,ivory,x,21.98],[6.28,.157,trim,x,21.98],[6.83,.078,lightStone,x,21.98],
          [7.14,.134,ivory,x,21.98]],5,stucco,false);
        if(i%7===0){
          m.box(x,6.61,21.98,.61,1.53,.61,ivory,stucco);
          m.box(x,7.44,21.98,.81,.19,.81,flint,stucco);
          orb(m,x,7.76,21.98,.253,.301,ivory,stucco,.98,7);
        }
      }
      m.box(s*17.39,7.24,21.98,25.25,.182,.481,ivory,stucco);
      for(let j=0;j<7;j++){
        const f=m.at(s*(4.83+j*3.13),5.98,16.89+q(-1.84,2.82));
        if(j%3)adult(f,1.72,pick(q,coat));
        else seat(f);
      }
    }
    const house=m.at(0,5.98,-3.16);
    house.box(0,6.36,0,36.69,12.79,23.54,0xffefd2,stucco);
    hip(house,0,12.84,0,37.94,24.76,5.7,10.48,slate,M.metal);
    for(const y of [.44,6.36,11.93,12.42,12.83])
      house.box(0,y,0,37.37,y===.44?.81:.31,24.24,ivory,stucco);
    for(const s of both)for(const d of both){
      const f=house.at(0,0,0,s===1?d*TAU/4:d===1?0:Math.PI);
      const z=s===1?18.39:11.83,n=s===1?3:5;
      for(let j=-n;j<=n;j++){
        const x=j*3.13;
        if(j===0&&s<0)arch(f,x,.28,z,1.91,4.76,trim,window,.214,.19,9);
        else windowBay(f,x,3.12,z,1.55,3.82,trim,window);
        windowBay(f,x,9.04,z,1.55,3.59,ivory,window);
        ledge(f,x,11.047,z,2.19,.25,.341,trim);
        if(j<n)ledge(f,x+1.57,6.31,z,.393,11.54,.18,ivory,stucco);
      }
    }
    house.box(0,3.24,13.47,14.14,6.47,4.13,ivory,stucco);
    for(let i=-2;i<=2;i++)arch(house,i*2.68,.17,15.556,1.92,4.82,trim,window);
    house.box(0,6.62,13.53,14.95,.38,4.67,trim);
    for(const x of [-6.43,-3.91,-1.31,1.31,3.91,6.43]){
      house.turn([[6.74,.47,lightStone,x,15.03],[7.06,.42,ivory,x,15.03],[7.29,.31,ivory,x,15.03],
        [11.77,.278,ivory,x,15.03],[11.96,.436,ivory,x,15.03],[12.32,.52,trim,x,15.03]],8,stucco);
    }
    house.box(0,12.75,13.48,15.13,.91,4.76,ivory,stucco);
    house.tri([-7.6,13.13,15.88],[7.6,13.13,15.88],[0,16.58,15.88],lightStone,stucco);
    for(const s of both){
      house.rod([s*7.68,13.19,15.91],[0,16.62,15.91],.22,.21,trim,M.matte,6);
      house.quad([s*7.68,13.19,15.91],[s*7.68,13.19,3],[0,16.62,3],[0,16.62,15.91],slate,M.metal);
      house.box(s*11.83,16.42,-.22,1.71,4.22,1.37,trim,stucco);
      house.box(s*11.83,18.43,-.22,1.941,.37,1.67,slate,ashlar);
    }
    orb(house,0,14.37,16.05,.648,.71,trim,stucco,.316,9);
  }

  function gardens(world,m,q) {
    const top=islet(world,m.at(0,0,-6),q,57.7,47.41,level,lawn,82,(i,x,z)=>!(z>0&&Math.abs(x)<20));
    const gate=m.at(0,level,0);
    for(let i=0;i<38;i++){
      const a=i/38*TAU;
      const x=Math.cos(a)*q(41.28,46.84),z=Math.sin(a)*q(35.17,38.52);
      const f=top.at(x,-.64,z);
      if(z>0&&Math.abs(x)<31)continue;
      if(z<0&&Math.abs(x)<37)continue;
      if(i%4)elm(f,q,q(7,14),q(2.4,5.72),pick(q,leaves),1);
      else birch(f,q,q(11,17));
    }
    for(const s of both){
      const road=[[-.41,0],[4.21,4.76],[10.27,8.48],[19.17,9.33],[24.76,8.31],[31.63,9.16]];
      for(let j=0;j<road.length-1;j++){
        const point=(i,d)=>[road[i][0]*s,.064,road[i][1]+17.89+d];
        gate.quad(point(j,-.95),point(j+1,-.95),point(j+1,.95),point(j,.95),0xceaf84,M.sand);
        if(j>0)adult(gate.at(...point(j,.39),s*1.05),q(1.46,1.81),pick(q,coat));
      }
      seat(gate.at(s*13.97,.057,24.38,-s*.43));
      light(gate.at(s*4.18,.076,27.54),3.22,.84);
      for(let i=0;i<5;i++){
        const f=gate.at(s*(16.81+i*2.35),-.32,26.8-i*.81);
        if(i%2)blooms(f,q,1.67,0xecd99b,14);
        if(!i)adult(f,1.61,pick(q,coat));
      }
    }
    m.box(0,level-.224,25.44,5.01,.57,16.52,court,ashlar);
    jetty(m.at(0,level+.031,33.03),q,21.98,4.07,-.791,true,8);
    const mid=islet(world,m.at(-1.36,0,61.74),q,14.61,8.63,2.18,0x759239,42,
      (i,x,z)=>Math.abs(x)>8||z>2);
    spinney(mid.at(-5.96,0,0),q,5,4.85,8.13);
    spinney(mid.at(9.38,0,0),q,4,2.41,6.37);
    mid.box(1.36,-.043,-2.36,4.13,.176,8.43,0xc3ac8b,M.sand);
    mid.box(5.41,-.04,.87,10.19,.168,3.98,0xcdab83,M.sand);
    const span=mid.at(9.8,.051,.86,TAU/4+.129);
    jetty(span,q,46.11,3.74,.72,true,8);
    // A bend at the wooded landing keeps the long bridge off the racing line.
    const tip=span.at(0,-span.y,44.33);
    const woods=islet(world,tip,q,13.4,11.91,2.87,lawn,39);
    spinney(woods.at(1.3,0,5.21),q,7,5.43,11.67);
    spinney(woods.at(-7.31,0,1.33),q,6,2.62,13.4);
    seat(woods.at(3.21,0,1.06,2.01));
    jetty(woods.at(5.42,.09,1.43,1.03),q,12.41,1.89,-1.34,false,2);
    moor(world,m.at(23.95,0,44.98,-.49),q,0x419cb6,0x355376);
    moor(world,m.at(-19.89,0,49.57,-1.2),q,0xc55336,0x753220,false);
    moor(world,m.at(-62,0,8.77,1.63),q,0xeba431,0x34688c);
    return gate;
  }

  function crest(m){
    bastion(m,2.84,5.43);
  }

  cities.trakai=world=>{
    const q=stream(world.seed+8113),isle=spot(world,.156,132.16);
    const houses=[.371,.407,.442,.479,.525,.578,.621];
    const village=houses.map((t,i)=>spot(world,t,73.41+i%3*3.1,q(-.129,.119)));
    const from=(x,z)=>Math.hypot(x-isle.x,z-isle.z);
    const estate=spot(world,.799,92.17,.03);
    const skip=f=>from(f.x,f.z)<104||Math.hypot(f.x-estate.x,f.z-estate.z)<39||
      village.some(m=>Math.hypot(m.x-f.x,m.z-f.z)<14.37);
    for(const m of village)world.occupy(m,12,1);
    world.occupy(isle,58,1);
    world.occupy(estate,37,1);
    lakeside(world,{level,trees:.69,town:.14,evergreen:.251,path:0xccaa79,grass:0x849e42,
      skip:(water,here)=>skip(here),
      bay:(x,z)=>{
        const d=from(x,z);
        return d<163?159*(.5+.5*Math.cos(Math.PI*Math.max(0,d-96)/67)):0;
      },
    });
    const mount=gardens(world,isle,q);
    const first=mount.batch.count;
    fortress(mount,q);
    SeaRace.scenicView?.landmark(world,isle,first,world.parts.length);
    if(world.viewpoint){
      const v=world.viewpoint;
      v.distance=123;
      v.x-=5*isle.c;
      v.z+=5*isle.s;
      v.width=84;
      v.height+=5.84;
    }
    manor(estate.at(0,level,0),q);
    const colors=[0xf1b03d,0x5ca495,0xc8773d,0xebd06c,0x855b49,0x558999,0x9dae6a];
    village.forEach((v,i)=>{
      cottage(v.at(0,level,0),q,colors[i],i%3?0x9d462d:0x5d5a56);
      seat(v.at(5.51,level,7.27,.28));
      if(!(i%2))birch(v.at(-6.96,level,3.41),q,q(8,13));
    });
    const quay=spot(world,.489,66.49,-.13);
    quay.box(0,level-.32,0,20.78,1.27,1.09,flint,rubble);
    relief(quay.at(.23,level+.48,.24),"TRAKAI",3.17,trim,M.paint);
    for(const s of both)light(quay.at(s*11.83,level,0,-s*.287),4.32,.93);
    for(const t of [.49,.738,.842])landing(world,spot(world,t,50.57),q,2);
  };

  Object.assign(k.shore,{trakaiFort:fortress,trakaiMark:crest});
})();
