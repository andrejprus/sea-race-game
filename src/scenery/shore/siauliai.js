(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, forms:{orb,ring} }=k;
  const { both, slate, trim, brick, rubble, tile, stucco, turf, ashlar, face, ledge, arch,
    windowBay, hip, flag, elm, adult, pick, leaves, coat, seat, light, stairs, relief,
    spot, lakeside, birch, spruce, reeds, blooms, rocks, pines, woodland, jetty }=k.shore;
  const bronze=0x8c4a0f,amber=0xe8900e,gold=0xffc420,sun=0xffe569,gleam=0xfff9ad;
  const ink=0x172431,steel=0x84959a,coal=0x46474c,ivory=0xfff7de,glass=0x395d6c;
  const limestone=0xeacda3,sandstone=0xc59865,roof=0xa4472d;
  const wire=(m,a,b,r,c,mat=M.metal)=>m.rod(a,b,r,r,c,mat,6);

  // The rays of the solar badge are creased like folded brass. Both faces
  // are finished, as the same sign is visible on the return lap.
  function sunMark(m) {
    const p=(a,r,z)=>[Math.cos(a)*r,4+Math.sin(a)*r,z];
    for(let i=0;i<24;i++){
      const a=i*TAU/24,r=i%2?2.77:3.58;
      const l=p(a-.126,1.79,0),b=p(a+.126,1.79,0),end=p(a,r,0);
      for(const s of both){
        const ridge=p(a,1.91,.37*s);
        m.tri(l,end,ridge,amber,M.paint);
        m.tri(end,b,ridge,i%2?gold:sun,M.light);
      }
    }
    m.rod([0,4,-.23],[0,4,.23],1.86,1.86,bronze,M.metal,24);
    for(const s of both){
      const f=m.at(0,4,0,s===1?0:Math.PI);
      f.rod([0,0,.22],[0,0,.28],1.84,1.74,ink,M.paint,24,true);
      ring(f,0,0,.29,1.68,.083,gold,M.light,0,TAU,24);
      orb(f,0,0,.31,1.25,1.25,0xff9322,M.paint,.346,14);
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        wire(f,[1.26*Math.cos(a),1.26*Math.sin(a),.34],
          [1.52*Math.cos(a),1.52*Math.sin(a),.34],.066,sun,M.light);
      }
    }
  }

  // Variable cross-sections along an arbitrary axis. The first transverse
  // direction stays in the xy plane, so knees, elbows and wrists can be
  // offset from the line of the bone independently of their depth.
  function cast(m,a,b,profile,n=10,c=gold,mat=M.paint) {
    const [x,y,z]=b.map((v,i)=>v-a[i]),l=Math.hypot(x,y,z),d=Math.hypot(x,y);
    const u=d?[-y/d,x/d,0]:[1,0,0];
    const v=[u[1]*z/l,-u[0]*z/l,(u[0]*y-u[1]*x)/l];
    const rows=profile.map(([t,r,depth=1,shift=0,color=c])=>Array.from({length:n},(_,i)=>{
      const h=i*TAU/n,w=shift+r*Math.cos(h),e=r*depth*Math.sin(h);
      return [a[0]+x*t+w*u[0]+e*v[0],a[1]+y*t+w*u[1]+e*v[1],
        a[2]+z*t+w*u[2]+e*v[2],color];
    }));
    m.skin(rows,mat);
    if(profile[0][1]>.05)m.cap(rows[0],[...a,profile[0][4]??c],mat,true);
    if(profile.at(-1)[1]>.05)m.cap(rows.at(-1),[...b,profile.at(-1)[4]??c],mat);
  }

  // Šaulys has already let the arrow go. The fingers of the release hand
  // are opening and the other hand still holds the relaxed arc in profile.
  function archer(m) {
    for(const s of both){
      const near=s===1,z=s*.37;
      const ankle=near?[1.02,.58,z]:[-1.58,.78,z];
      const knee=near?[1.36,3.37,z+.11]:[.04,3.26,z-.18];
      const hip=near?[-.03,5.25,z]:[-.39,5.12,z];
      cast(m,hip,knee,[[0,.44],[.21,.49,.93,.02,sun],[.56,.451,.85,.063],
        [.83,.346],[.94,.37,1,.038,sun],[1,.306]],12);
      cast(m,knee,ankle,[[0,.31],[.22,.358,.88,-.057],[.45,.363,.81,-.107,sun],
        [.72,.244,.89,-.061],[.91,.189],[1,.212]],12);
      const toe=near?[2.09,.17,z]:[-.52,.15,z];
      const heel=near?[.84,.22,z]:[-1.83,.68,z];
      cast(m,heel,toe,[[0,.145],[.17,.291,.83,.03],[.45,.236,1.04,.015,sun],
        [.71,.146,1.71],[.87,.138,1.82],[1,.08,1.67]],10);
      wire(m,[heel[0],heel[1]-.12,z],[toe[0],toe[1]-.087,z],.081,amber);
      for(let j=0;j<3;j++)
        wire(m,[toe[0]-.23,toe[1]+.097,z+(j-1)*.12],[toe[0]+.018-j*.041,toe[1]+.049,z+(j-1)*.12],.059,gold,M.paint);
      cast(m,ankle,[heel[0]+.23,heel[1],z],[[0,.22],[.72,.24],[1,.19]],9);
    }
    // A fluted short tunic, drawn in with a double girdle.
    const rows=[[4.79,.96,.91],[4.92,1,.94],[5.41,.84,.91],[5.93,.62,.86],[6.26,.59,.78]];
    m.skin(rows.map(([y,w,d],j)=>Array.from({length:32},(_,i)=>{
      const a=i*TAU/32+.08*j,r=(i%2?.94:1.04)*(j<3?1:.985);
      return [-.21+w*r*Math.cos(a),y+.14*Math.cos(a)*(4-j)*.25,d*r*Math.sin(a),
        j<1?amber:i%2?0xe59a0c:sun];
    })),M.paint,false);
    m.turn([[5.8,.59,gold,-.23,0,1.17],[6.27,.562,amber,-.23,0,1.14],
      [6.8,.641,gold,-.25,0,1.12],[7.28,.732,gold,-.26,0,1.2],
      [7.77,.819,sun,-.333,0,1.29],[8.18,.74,gold,-.456,0,1.47],
      [8.52,.56,sun,-.48,0,1.73],[8.72,.34,gold,-.428,0,1.33]],15,M.paint);
    m.at(-.218,0,0).turn([[5.98,.668,sun],[6.05,.685,bronze],[6.192,.681,amber],
      [6.258,.675,gleam]],14,M.metal);
    orb(m,.419,6.12,.197,.145,.16,sun,M.paint);
    // Draped folds echo the torsion of the chest.
    for(let i=0;i<3;i++){
      cast(m,[-.906,8.483-i*.24,.647],[.397,7.669-i*.214,.344],
        [[0,.047],[.27,.103,1,-.03,sun],[.64,.129,1,-.126,gold],[1,.028]],7);
    }

    const back=[.073,8.081,-.708],elbow=[1.78,6.856,-.795],grip=[3.78,6.97,-.568];
    cast(m,back,elbow,[[0,.368],[.2,.438,1,0,sun],[.46,.304],[.62,.31],[.93,.227],[1,.232]]);
    cast(m,elbow,grip,[[0,.23],[.25,.285,1,.035,sun],[.72,.193],[1,.158]]);
    orb(m,.011,8.068,-.72,.473,.492,gold,M.paint);
    orb(m,1.767,6.872,-.79,.22,.231,amber,M.paint);
    orb(m,3.771,6.941,-.532,.249,.28,gold,M.paint);
    for(let j=0;j<4;j++){
      const y=6.754+j*.114;
      wire(m,[3.79,y,-.378],[3.977,y+.013,-.492],.069,j%2?gold:sun,M.paint);
    }
    cast(m,[3.511,6.92,-.42],[3.852,7.141,-.335],[[0,.091],[.61,.12],[1,.078]]);
    const bow=t=>[3.902-2.389*t*t,6.94+3.606*t+.14*t*t,-.499-.166*t];
    for(let i=-16;i<16;i++){
      const w=j=>.103-.052*Math.abs(j/16)**2;
      m.rod(bow(i/16),bow((i+1)/16),w(i),w(i+1),Math.abs(i)===3?bronze:gold,M.paint,8);
      if(i%4===0){
        const a=bow(i/16);
        orb(m,...a,w(i)*1.12,.12,sun,M.metal,1,6);
      }
    }
    const shoulder=[-1.11,8.43,.77],nearElbow=[-2.674,7.502,1.052],wrist=[-1.324,7.566,1.32];
    orb(m,...shoulder,.526,.546,sun,M.paint,.84);
    cast(m,shoulder,nearElbow,[[0,.441],[.24,.39],[.53,.351,.94,-.063,sun],[.86,.268],[1,.241]]);
    orb(m,...nearElbow,.236,.241,gold,M.paint);
    cast(m,nearElbow,wrist,[[0,.238],[.2,.302,.96,-.036,sun],[.65,.23],[1,.167]]);
    cast(m,wrist,[-.846,7.759,1.271],[[0,.17],[.53,.226,.82],[1,.191,.87]]);
    for(let i=0;i<4;i++){
      const y=7.607+i*.095;
      const p=[-.777,y,1.331],b=[-.527+.019*i,y+.129,1.255];
      wire(m,[-.973,y,1.29],b,.058,sun,M.paint);
      wire(m,b,[p[0]+.336,y+.24,p[2]-.179],.047,gold,M.paint);
    }
    wire(m,[-1.21,7.67,1.371],[-.942,8.062,1.25],.087,gold,M.paint);

    // Tilt the chin along the line of flight and draw the hair back.
    cast(m,[-.523,8.48,0],[-.179,9.483,.01],[[0,.404],[.49,.309],[1,.388]]);
    m.turn([[9.181,.178,amber,.208],[9.27,.377,gold,.021,0,.83],
      [9.586,.487,gold,-.073,0,.94],[9.805,.52,sun,-.093,0,.97],
      [10.086,.538,gold,-.134,0,.947],[10.369,.399,gold,-.22],
      [10.531,.166,amber,-.26]],12,M.paint);
    cast(m,[.357,9.908,0],[.579,9.584,0],[[0,.093],[.73,.11],[1,.074]],7);
    wire(m,[.348,9.417,.17],[.437,9.4,-.059],.026,bronze);
    for(const s of both){
      orb(m,-.271,9.635,s*.454,.107,.177,gold,M.paint);
      wire(m,[.187,9.887,s*.428],[.445,9.834,s*.115],.063,gold,M.paint);
      wire(m,[.281,9.75,s*.329],[.405,9.764,s*.174],.037,bronze);
      for(let i=0;i<7;i++){
        const t=i*.62;
        const h=10.347+.155*Math.cos(t);
        const x=.169-i*.169;
        const a=[x,h,s*.235],b=[x-.31,h-.071*i,s*(.432+.059*Math.sin(t))];
        cast(m,a,b,[[0,.069],[.41,.163,1.09,.011,sun],[1,.102]],8);
        cast(m,b,[x-.412-.086*Math.sin(i),h-.352-.139*i,s*.279],
          [[0,.118],[.54,.134,.85,.089,gold],[1,.026]],7,amber);
      }
    }
    orb(m,-.394,10.122,0,.651,.451,amber,M.paint,.803);
  }

  // Bake the warm fill from the monument's footlights into its gold leaf.
  // A second narrow lobe catches the ridges of the hair, drapery and bow.
  function gild(m,first) {
    const v=m.batch.verts;
    for(let i=first*10;i<m.batch.count*10;i+=10){
      if(v[i+6]<.69)continue;
      const x=v[i+3]*m.c-v[i+5]*m.s,y=v[i+4],z=v[i+3]*m.s+v[i+5]*m.c;
      const fill=Math.max(0,.52*x-.36*y+.773*z);
      const glint=Math.max(0,-.726*x+.469*y+.5*z)**8;
      v[i+6]=Math.min(1,v[i+6]*(.584+.419*fill)+.56*glint);
      v[i+7]=Math.min(1,v[i+7]*(.318+.487*fill)+.55*glint);
      v[i+8]=Math.min(.74,v[i+8]*(.128+.187*fill)+.319*glint);
      v[i+9]=M.light;
    }
  }

  function gnomon(m) {
    for(let i=0;i<4;i++){
      const d=9.1-i*1.04;
      m.box(0,.122+i*.241,0,d,.243,d,i%2?0xa38c79:0xb8a394,ashlar);
    }
    m.box(0,2.24,0,4.59,2.92,4.59,0x99816d,ashlar);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*TAU/4);
      ledge(f,0,2.296,2.301,2.628,1.827,.066,coal,M.rock);
      ledge(f,0,2.296,2.372,2.251,1.556,.096,0x8c7662,M.rock);
      const c=f.at(1.945,0,1.945);
      c.turn([[.91,.411,slate],[1.277,.416,amber],[1.381,.351,sun],
        [3.12,.314,limestone],[3.327,.408,gold],[3.601,.44,slate]],9,M.paint);
      const r=f.at(0,2.294,2.516);
      ring(r,0,0,0,.642,.057,amber,M.metal,0,TAU,14);
      orb(r,0,0,0,.431,.421,gold,M.paint,.3,9);
    }
    for(const [y,w,h,c] of [[3.71,5.17,.332,coal],[3.991,5.45,.223,0x894834],[4.15,5.56,.116,ink],
      [18.162,4.062,.256,slate],[18.386,4.56,.198,0x934032],[18.526,4.67,.101,ink]])
      m.box(0,y,0,w,h,w,c,M.paint);
    m.turn([[4.21,1.941,coal],[4.54,1.916,sandstone],[4.68,1.662,trim],
      [17.12,1.457,limestone],[17.31,1.604,ivory]],24,stucco);
    for(let i=1;i<7;i++){
      const y=4.68+i*12.44/7,r=1.676-.205*i/7;
      m.turn([[y,r,0xcaad88],[y+.033,r,limestone]],24,ashlar,true,false);
    }
    m.turn([[17.3,1.513,bronze],[17.56,1.776,amber],[17.87,1.885,sun],
      [18.046,1.874,amber]],24,M.paint);
    m.turn([[18.56,1.44,bronze],[18.751,1.53,gold],[19.046,1.237,amber]],24,M.metal);
    const first=m.batch.count,start=m.batch.length;
    const sphere=Array.from({length:15},(_,j)=>{
      const a=1.069*(j-7)/7;
      return [20.895+2.18*Math.sin(a),2.18*Math.cos(a),
        j<5?amber:j<8?gold:j<12?sun:gold];
    });
    m.turn(sphere,28,M.paint);
    m.turn([[20.716,2.168,bronze],[20.795,2.221,amber],
      [20.923,2.224,sun],[21.001,2.187,gold]],28,M.metal);
    m.turn([[22.785,1.244,amber],[22.894,1.368,gold],[22.995,1.274,sun]],21,M.paint);
    archer(m.at(0,22.968,0,.065));
    gild(m,first);
    m.batch.flatMaterials(start);
  }

  function sunflower(m,q,h) {
    const leaf=0x5e8723;
    m.rod([0,-.12,0],[.117,h,0],.052,.036,leaf,M.leaf,5);
    for(const s of both){
      const a=[.059,h*.38+s*.108,0],b=[.068+s*.536,h*.45+s*.108,.134];
      m.tri(a,b,[s*.34,h*.514+s*.108,.23],leaf,M.leaf);
      m.tri(a,[s*.288,h*.388+s*.108,-.082],b,0x8eb22c,M.leaf);
    }
    const r=q(.26,.41),f=m.at(.117,h,0,q(-.59,.66));
    for(let j=0;j<12;j++){
      const p=(a,d,z)=>[d*r*Math.cos(a),r*d*Math.sin(a),z],a=j*TAU/12;
      f.tri(p(a-.433,.44,0),p(a,1,.057),p(a+.433,.44,0),j%2?0xffbe13:0xffe028,M.leaf);
    }
    orb(f,0,0,.019,.459*r,.459*r,0x632f15,M.wood,.421,7);
  }

  function plaza(m,q) {
    const deck=m.at(0,1.084,0),at=(a,r,y)=>deck.at(-r*Math.sin(a),y,-r*Math.cos(a),a);
    m.turn([[-2.17,16.98,0x826850],[.82,16.98,sandstone],[1.084,16.8,limestone]],64,ashlar,false);
    for(let i=0;i<36;i++){
      const a=i*TAU/36;
      const tick=i%3===0;
      const mark=at(a,tick?10.26:15.439,.024);
      mark.box(0,0,0,tick?.223:.101,.052,tick?12.84:2.332,tick?bronze:coal,M.metal);
      if(tick)mark.box(.143,.013,0,.08,.063,12.84,sun,M.paint);
    }
    // A fan of pale granite risers around the copper gnomon. The three
    // bronze hour marks together give the foundation year, 1236.
    const corners=44,steps=9;
    const point=(i,r,h)=>{
      const a=(i/corners-.5)*3.525;
      return [-r*Math.sin(a),h,-r*Math.cos(a)];
    };
    for(let i=0;i<corners;i++){
      const aisle=i%11===5;
      const n=aisle?2*steps:steps;
      let y=-1.506;
      for(let j=0;j<n;j++){
        const r=16.78+9.2*j/n,end=r+9.2/n,next=4.293*(j+1)/n;
        deck.quad(point(i,r,y),point(i+1,r,y),point(i+1,r,next),point(i,r,next),0x997861,ashlar);
        deck.quad(point(i,r,next),point(i+1,r,next),point(i+1,end,next),point(i,end,next),
          aisle?0xc1ac92:0xe9cbaa,ashlar);
        if(i===0||i===corners-1){
          const endIndex=i===0?0:corners;
          deck.quad(point(endIndex,r,-1.62),point(endIndex,end,-1.62),
            point(endIndex,end,next),point(endIndex,r,next),0xb69577,ashlar);
        }
        y=next;
      }
      deck.quad(point(i,25.98,-1.62),point(i+1,25.98,-1.62),
        point(i+1,25.98,y),point(i,25.98,y),sandstone,rubble);
      if(i%3===1&&i%11!==5){
        const j=Math.floor(q(2,8));
        adult(at(((i+.5)/corners-.5)*3.525,17.29+j*9.2/steps,4.293*(j+1)/steps),
          q(1.51,1.86),pick(q,coat),slate,i%2?1:-1);
      }
    }
    for(const [word,a] of [["12",.811],["3",-.342],["6",-.819]]){
      const d=at(a,22.486,2.627).at(0,0,0,-a*.66);
      d.box(0,.409,0,5.156,.958,1.15,slate,M.rock);
      d.box(0,1.013,0,5.294,.282,1.32,limestone,ashlar);
      relief(d.at(.31,1.273,0),word,2.744,0xd78c2f,M.light);
    }
    gnomon(deck);
    // Wide threshold down to the lakeside path.
    m.box(0,-.249,13.69,23.41,2.46,3.98,0xa37953,rubble);
    m.box(0,1.018,13.69,23.8,.19,4.37,limestone,ashlar);
    for(const s of both){
      stairs(m.at(s*9.51,-1,19.65),4.13,2.112,3.89);
      const lamp=m.at(s*13.417,0,15.488);
      lamp.turn([[-1.761,.609,coal],[.284,.61,sandstone],[.577,.431,slate]],8,ashlar,false);
      light(lamp.at(0,.523,0),5.416);
      flag(m.at(s*18.72,.05,7.145),11.567,4.763,[0xffbd19,0x047755,0xb42738]);
      for(let j=0;j<4;j++){
        const f=m.at(s*(13.53+j*2.941),-.12,13.387-j*.763);
        blooms(f,q,2.14,j%2?0xffb40d:0xf5df19,29);
        for(let l=0;l<3;l++)sunflower(f.at(q(-1.3,1.34),0,q(-.6,.6)),q,q(1.3,2.34));
      }
      for(let j=0;j<6;j++){
        const f=at(s*(1.696-.206*j),29.4+q(0,3.32),-1.339);
        const height=s===-1?.708:1;
        if(j%2)birch(f,q,height*q(10.3,15.48));
        else elm(f,q,height*q(11,17),q(3.35,5.21),pick(q,leaves),1);
      }
    }
    m.box(0,.941,16.237,14.61,2.29,1.62,slate,ashlar);
    m.box(0,2.162,16.227,14.95,.187,1.96,ivory,ashlar);
    m.box(0,-.328,16.227,14.92,.337,1.96,coal,ashlar);
    for(const y of [-.128,2.042])m.box(0,y,17.114,14.699,.086,.091,amber,M.paint);
    relief(m.at(.185,.103,17.058),"ŠIAULIAI",1.694,0xffbd3f,M.light,1.056);
  }

  function parterre(m,q) {
    for(const s of both){
      const f=m.at(20.036*s,0,17.386,-s*.104);
      f.box(0,-1.295,0,11.878,3.349,2.447,0xa27b54,rubble);
      f.box(0,.456,0,12.172,.25,2.621,ivory,ashlar);
      f.box(0,.59,0,11.993,.126,2.251,0x597328,turf);
      for(let j=0;j<10;j++){
        const row=f.at(j*1.164-5.241,.648,q(-.43,.523));
        sunflower(row,q,q(1.111,1.94));
        blooms(row,q,1.111,j%3?0xffbe28:0xffe652,15);
      }
    }
  }

  // Fold narrow steel plates around elliptical ribs. The tail has its own
  // changing rake, seams and button rivets rather than a straight cone.
  function plating(m,stations,n,q) {
    const point=([x,y,h,r,lean=0],i,u)=>{
      const a=i*TAU/n;
      return [x-h*Math.cos(a)*lean*u,y+h*Math.cos(a)*u,-r*Math.sin(a)*u];
    };
    for(let i=1;i<stations.length;i++){
      const left=stations[i-1],right=stations[i];
      for(let j=0;j<n;j++){
        const a=point(left,j,1),b=point(right,j,1),c=point(right,j+1,1),d=point(left,j+1,1);
        m.quad(a,b,c,d,pick(q,[0x8e918e,0x9ca5a3,0xabb2ad,0xb6b8af,0x6f7776]),M.metal);
        if(i%3===0)wire(m,b,c,.032,coal);
        if(j%3===1)wire(m,a,b,.027,steel);
        if(j>n/2&&j%2&&i%2){
          const e=point(left,j,1.023);
          orb(m,...e,.059,.059,ivory,M.metal,1,5);
        }
      }
    }
  }

  function ironFox(m,q) {
    const first=m.batch.count,start=m.batch.length,iron=0x9fa7a3,silver=0xd4d0c0,patina=0x8d6652;
    plating(m,[[-4.17,3.271,.71,.64],[-3.63,3.47,1.2,1.12],[-3.014,3.682,1.325,1.35],
      [-2.29,3.74,1.29,1.381],[-1.42,3.85,1.221,1.29],[-.65,4.016,1.127,1.24],
      [.32,4.215,1.065,1.25],[1.13,4.29,1.09,1.24],[2.12,4.324,1.36,1.38],
      [2.91,4.35,1.326,1.389],[3.457,4.264,.96,1.022],[3.929,4.25,.331,.472]],16,q);
    plating(m,[[2.9,4.49,.72,.72,.37],[3.62,4.85,.99,.89,.385],[4.12,5.08,1.16,1.089,.45],
      [4.642,5.41,1.251,1.28,.512],[5.344,5.765,1.347,1.412,.521],[6.049,6.11,1.39,1.44,.52],
      [6.735,6.472,1.307,1.365,.503],[7.34,6.82,1.257,1.248,.56],[7.991,7.157,1.156,1.174,.59],
      [8.52,7.437,1.02,1.033,.573],[9.056,7.78,.81,.97,.56],[9.61,8.088,.57,.72,.52],
      [10.13,8.43,.284,.45,.426],[10.49,8.677,.049,.043,.218]],14,q);
    for(const s of both)for(const fore of [true,false]){
      const root=fore?[-2.826,3.5,1.035*s]:[2.62,4.018,s*.894];
      const joint=fore?[-3.04,2.4,1.167*s]:[2.471+.296*s,2.252,1.119*s];
      const paw=fore?[-5.66+.296*s,.54,1.618*s]:[3.54+.948*s,.443,1.29*s];
      cast(m,root,joint,[[0,.641],[.3,.77],[.81,.591],[1,.476]],9,iron,M.metal);
      const axle=[joint[0],joint[1],joint[2]+s*.572];
      wire(m,joint,axle,.443,slate);
      orb(m,...axle,.276,.272,silver,M.metal,.32,7);
      cast(m,joint,paw,[[0,.414],[.26,.396,1,0,patina],[.9,.26],[1,.33]],8,iron,M.metal);
      wire(m,[joint[0],joint[1]-.12,joint[2]+s*.326],[paw[0],paw[1],paw[2]+s*.286],.108,silver);
      const foot=m.at(...paw);
      foot.turn([[-.59,.881,slate,-.293,0,.712],[-.367,.957,steel,-.343,0,.694],
        [.207,.619,iron,-.338,0,.815],[.31,.397,silver,-.173,0,.929]],11,M.metal,false);
      for(let j=-1;j<2;j++)wire(foot,[-1.17,-.362,.221*j],[-.817,.079,.152*j],.04,coal);
    }
    const head=m.at(-4.42,3.297,.14,.567);
    head.turn([[-1.286,.49,slate],[-.96,1.052,steel],[-.31,1.54,iron],
      [.694,1.461,silver],[1.31,.95,iron],[1.44,.61,steel]],12,M.metal,false);
    for(const s of both){
      const ear=head.at(.094,1.082,1.021*s,-.281*s);
      ear.turn([[-.382,.639,steel],[.107,.561,iron],[1.244,.053,silver,.398,.58*s]],
        5,M.metal,false);
      ear.tri([-.536,-.061,.144*s],[.25,.904,.579*s],[.287,-.061,.485*s],0x554036,M.metal);
      const eye=head.at(-.895,.316,1.021*s,-Math.PI/2+s*-.698);
      eye.rod([0,0,-.213],[0,0,.151],.408,.337,slate,M.metal,10,true);
      eye.rod([0,0,.136],[0,0,.198],.253,.253,trim,M.paint,10,true);
      orb(eye,-.03,.024,.216,.142,.144,ink,M.paint,.72,8);
      orb(eye,.053,.092,.297,.046,.048,trim,M.light,1,6);
      for(let i=0;i<4;i++){
        const x=-1.24+i*.389;
        head.rod([x,-.16,1.02*s],[x+.377,-.57,1.618*s],.219,.053,i%2?silver:steel,M.metal,5);
      }
    }
    cast(head,[-.472,-.34,0],[-2.283,.017,0],
      [[0,.737,1.39],[.3,.598,1.547],[.663,.408,1.529],[1,.263,1.51]],10,iron,M.metal);
    cast(head,[-.774,-.516,0],[-2.088,-.664,0],[[0,.462,2.17],[.8,.22,2.63],[1,.13,3.18]],9,slate,M.metal);
    cast(head,[-.814,-.714,0],[-1.981,-.831,0],[[0,.321,2.4],[.74,.159,3.584],[1,.092,4.227]],8,silver,M.metal);
    orb(head,-2.262,.12,0,.31,.217,ink,M.metal,1.426,9);
    for(let j=-1;j<2;j++){
      wire(head,[-1.534,-.122,.517],[-2.426,-.15+j*.156,1.357+.163*j],.027,slate);
      head.rod([-1.27-j*.26,-.306,.637],[-1.295-j*.26,-.48,.61],.058,.01,ivory,M.paint,5);
    }
    // Keep the steel silhouette legible from the opposite bank, especially
    // against the sky reflections on the channel side of the folded plates.
    const v=m.batch.verts;
    for(let i=first*10;i<m.batch.count*10;i+=10){
      v[i]=m.x+1.238*(v[i]-m.x);
      v[i+1]=m.y+1.238*(v[i+1]-m.y);
      v[i+2]=m.z+1.238*(v[i+2]-m.z);
      if(v[i+9]===M.metal&&v[i+6]>.441&&v[i+4]>-.4){
        v[i+6]=Math.min(1,v[i+6]*1.228);
        v[i+7]=Math.min(1,v[i+7]*1.131);
        v[i+9]=M.paint;
      }
    }
    m.batch.flatMaterials(start);
    for(let j=0;j<12;j++){
      const f=m.at(q(-8,9),-.11,q(3.136,5.15),0);
      blooms(f,q,q(.83,1.431),j%2?0xffcb29:0xf4af1c,14);
    }
    for(const s of both){
      const info=m.at(s*9.234,0,2.215,-.211*s);
      info.box(0,.61,0,.131,1.311,.116,ink,M.metal);
      info.box(0,1.172,0,1.18,.717,.119,slate,M.metal);
      face(info,0,1.172,.067,1.083,.643,trim);
      for(let j=0;j<3;j++)face(info,0,1.24-j*.093,.079,.721,.039,bronze);
      adult(info.at(-s*.932,0,.269,.873*s),1.81,pick(q,coat));
      adult(info.at(-s*1.632,0,.889,.933*s),1.484,pick(q,coat),slate,1);
    }
  }

  function cathedral(m) {
    const white=0xfffcee,grey=0xcabda6,dark=0x323d49;
    function nave(f,length,width,h,r) {
      f.box(0,h/2-.16,0,width,h+.32,length,white,stucco);
      f.box(0,.691,0,width+.51,1.66,length+.53,grey,ashlar);
      f.box(0,h-.871,0,width+.448,.264,length+.427,limestone);
      f.box(0,h-.27,0,width+.78,.524,length+.811,white);
      for(const s of both){
        const edge=s*(width*.5+.58),z=length*.5+.513;
        f.quad([0,h+r,-z],[edge,h,-z],[edge,h,z],[0,h+r,z],roof,tile);
        const end=f.at(0,0,0,s===1?0:Math.PI);
        end.tri([-width/2,h,length/2],[width/2,h,length/2],[0,h+r,length/2],white,stucco);
        for(const t of both)wire(end,[0,h+r-.16,z-.104],[edge*t,h-.16,z-.104],.21,grey,M.paint);
      }
      wire(f,[0,h+r,-length*.5-.53],[0,h+r,length*.5+.53],.217,0x75291c,M.paint);
    }
    nave(m,39.82,16.3,17.119,12.76);
    const transept=m.at(0,0,-6.11,TAU/4);
    nave(transept,25.1,13.89,17.114,10.564);
    for(const s of both){
      const wall=m.at(0,0,0,s*TAU/4);
      for(const x of [-16.41,-11.33,-5.85,15.92]){
        const v=x*s;
        arch(wall,v,4.35,8.167,2.77,9.78,white,ink,.31,.362,9);
        face(wall,v,8.665,8.182,2.318,8.13,glass,51);
        for(const y of [6.417,8.503,10.689,12.775])face(wall,v,y,8.22,2.411,.175,ivory);
        face(wall,v,8.669,8.233,.193,8.54,white);
        ledge(wall,v+2.462*s,8.685,8.154,.47,15.041,.371,white);
      }
      const g=wall.at(6.11*s,0,12.578);
      for(const x of [-5.547,0,5.547]){
        if(!x)arch(g,0,2.217,0,2.23,5.704,white,ink,.285,.28,10);
        else ledge(g,x,8.41,0,.674,15.752,.358,white,stucco);
      }
      for(let j=0;j<3;j++){
        for(let l=-2+j;l<=2-j;l++){
          const x=l*1.564,y=18.069+2.146*j;
          arch(g,x,y,0,.827,1.574,grey,ivory,.172,.128,6);
        }
      }
      // The nave has a second small sundial in the plaster of the transept.
      ring(g,0,14.702,.076,.951,.227,white,M.matte,0,TAU,13);
      g.rod([0,14.702,-.079],[0,14.702,.042],.816,.814,glass,51,13,true);
      for(let i=-5;i<=5;i++){
        const a=i*.221,p=r=>[r*Math.sin(a),12.514-r*Math.cos(a),.045];
        wire(g,p(1.34),p(3.355),.023,slate);
        wire(g,p(3.47),p(3.811),.068,coal);
      }
      wire(g,[0,12.514,0],[0,11.847,1.343],.081,slate);
      const end=m.at(0,0,0,s===1?0:Math.PI);
      for(const x of [-6.218,6.218]){
        arch(end,x,5.431,19.936,1.497,7.953,white,glass,.281,.197,9);
        const turret=end.at(x*1.197,0,19.443);
        turret.turn([[4.31,.27,grey],[5.41,1.44,white],[17.31,1.46,white],[17.751,1.68,grey]],
          8,stucco,false);
        turret.turn([[17.747,1.866,dark],[18.166,1.649,roof],[23.453,.139,roof]],8,tile,false);
        wire(turret,[0,23.33,0],[0,24.49,0],.075,slate);
      }
    }

    const bell=m.at(0,0,21.103);
    const courses=[[0,6.487],[16.76,6.487],[28.79,6.136],[34.47,5.732],[41.18,5.367],[47.752,5.231]];
    for(let i=1;i<courses.length;i++){
      const [y]=courses[i-1],[top,r]=courses[i],span=top-y;
      bell.turn([[y-.23,r,white],[top,r,white]],8,stucco,false,true,TAU/16);
      bell.turn([[top-.411,r+.08,grey],[top-.144,r+.198,white],
        [top+.087,r+.392,white],[top+.231,r+.41,dark]],8,M.rock,false,true,TAU/16);
      for(let j=0;j<8;j++){
        const f=bell.at(0,0,0,j*TAU/8);
        const z=r*Math.cos(TAU/16)+.025;
        if(i>2){
          const n=i===5?2:1;
          for(let l=0;l<n;l++){
            const x=l*1.584-.792*(n-1);
            arch(f,x,y+1.406,z,n>1?.981:1.524,span-2.712,white,ink,.198,.17,7);
            for(let u=0;u<3;u++)face(f,x,y+1.807+u*.591,z+.023,n>1?.931:1.451,.124,steel);
          }
          ledge(f,r*.348,y+span/2,z,.36,span-.53,.245,white);
        }else if(i===2){
          arch(f,0,y+3.46,z,1.72,5.596,white,ink,.277,.243,8);
          face(f,0,y+5.643,z+.046,1.36,4.219,glass,51);
          face(f,0,y+5.81,z+.062,.141,4.581,white);
          for(const s of both)ledge(f,1.824*s,y+span/2,z,.417,span-.605,.322,white);
        }
      }
    }
    arch(bell,0,1.221,6.003,3.54,6.435,grey,0x67462f,.494,.344,10);
    stairs(bell.at(0,.003,8.59),4.435,1.239,2.187);
    ring(bell,0,11.841,6.042,1.437,.211,white,M.matte,0,TAU,15);
    bell.rod([0,11.841,5.988],[0,11.841,6.097],1.29,1.299,glass,51,16,true);
    bell.turn([[47.948,5.713,dark],[49.329,5.479,slate],[57.144,2.743,0x455261],
      [57.581,2.787,dark],[66.11,.312,0x354754],[66.64,.177,steel]],8,M.metal,false,true,TAU/16);
    for(let j=0;j<8;j++){
      const f=bell.at(0,0,0,(j+.5)*TAU/8);
      wire(f,[0,48.19,5.641],[0,57.44,2.771],.08,steel);
      wire(f,[0,57.44,2.771],[0,66.13,.321],.061,steel);
    }
    orb(bell,0,66.738,0,.56,.58,gold,M.paint);
    wire(bell,[0,66.63,0],[0,70.59,0],.118,ink);
    wire(bell,[-1.126,69.406,0],[1.126,69.406,0],.143,ink);
    for(const s of both){
      const fence=m.at(s*12.67,0,31.89);
      fence.box(0,1.06,0,18.425,2.119,.831,ivory,stucco);
      fence.box(0,2.186,0,18.772,.24,1.01,roof,tile);
      for(let j=-2;j<3;j++){
        const p=fence.at(j*4.463,0,0);
        const h=j===-2*s?4.544:2.679;
        p.box(0,h*.5,0,1.363,h,1.29,white,stucco);
        hip(p,0,h,0,1.69,1.69,1.109,.827,roof);
      }
    }
  }

  function frenkel(m,q) {
    const honey=0xf5c680,ochre=0xc0894e,copper=0x465854,teal=0x647972;
    const bay=(f,x,y,z,w=1.61)=>{
      windowBay(f,x,y,z,w,3.126,ivory,glass);
      for(const s of both)face(f,x+.41*w*s,y,z+.055,.087,3.12,trim);
      ledge(f,x,y+1.692,z,w+.041,.245,.144,trim);
      if(y>6){
        ledge(f,x,y+2.227,z,w+.087,.637,.123,ivory);
        for(let i=0;i<5;i++){
          const a=x+w*(i*.197-.394);
          f.tri([a-.164,y+2.34,z+.132],[a,y+2.044,z+.144],
            [a+.157,y+2.34,z+.132],limestone);
        }
      }
    };
    m.box(0,6.127,0,39.46,12.254,14.466,honey,stucco);
    m.box(0,.68,0,39.956,1.455,14.91,0x844732,brick);
    for(const [y,h,d,c]of [[1.433,.197,.09,ochre],[6.461,.214,.14,ivory],
      [11.497,.25,.041,ochre],[11.841,.344,.41,ivory],[12.156,.22,.581,trim]])
      m.box(0,y,0,39.64+d,h,14.74+d,c,stucco);
    hip(m,0,12.22,0,40.86,15.77,6.873,3.761,roof);
    wire(m,[-16.54,19.098,0],[16.57,19.098,0],.166,0x773324,M.paint);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      const end=m.at(0,0,0,s*TAU/4);
      for(const x of [-4.33,-1.511,1.511,4.33])for(const y of [3.642,8.538])bay(end,x,y,19.76);
      for(const x of [-15.811,-13.682,-7.16,-5.063,-2.974,2.974,5.063,7.16,13.682,15.811])
        for(const y of [3.652,8.568])bay(f,x,y,7.272);
      arch(f,0,1.52,7.269,2.333,4.171,ivory,0x6a3b26,.284,.297,11);
      stairs(f.at(0,.007,10.621),4.426,1.516,3.114);
      bay(f,0,8.584,7.251,1.808);
      for(const t of both){
        const g=f.at(t*10.267,0,7.241);
        g.box(0,6.09,.551,4.984,12.196,1.122,honey,stucco);
        for(const i of both){
          ledge(g,i*2.311,6.546,1.121,.328,10.668,.144,limestone);
          wire(g,[i*2.745,12.018,1.439],[0,16.493,1.439],.208,ivory,M.matte);
          g.quad([i*2.976,11.947,1.493],[0,16.635,1.493],[0,16.635,-5.786],
            [i*2.976,11.947,-5.786],roof,tile);
        }
        g.tri([-2.692,12.097,1.138],[2.692,12.097,1.138],[0,16.568,1.138],honey,stucco);
        g.box(0,12.054,1.221,5.346,.465,.619,ivory,stucco);
        arch(g,0,12.57,1.152,2.372,2.031,ivory,limestone,.212,.218,8);
        for(const a of [-.628,0,.628])windowBay(g,a,13.279,1.218,.277,1.181,trim,glass,false);
        bay(g,0,3.65,1.122,1.942);
        g.box(0,8.652,1.793,3.022,4.572,1.382,honey,stucco);
        g.box(0,6.382,1.829,3.459,.31,1.724,ivory,stucco);
        for(const i of both)bay(g,.706*i,8.584,2.503,1.069);
        hip(g,0,10.826,1.672,3.631,2.149,1.131,.762,roof);
      }
      for(const x of [-5.176,4.951,14.37]){
        const d=f.at(x,12.937,5.848);
        d.box(0,.778,-.55,1.731,1.968,1.479,ochre,stucco);
        windowBay(d,0,.842,.236,1.17,1.26,ivory,glass,false);
        hip(d,0,1.761,-.57,2.417,2.243,1.381,1.144,teal,M.metal);
        wire(d,[0,3.102,-.581],[0,3.739,-.581],.058,ink);
      }
      const c=f.at(-12.809,15.832,1.741);
      c.box(0,2.549,0,1.41,5.108,1.499,ivory,stucco);
      c.box(0,5.087,0,1.644,.295,1.775,limestone,ashlar);
      for(let j=-1;j<2;j++)face(c,j*.365,4.449,.757,.211,.432,ink);
    }

    // Faceted corner lookout and a second lantern breaking the ridge line.
    function turret(f,r,y,h) {
      f.turn([[y,r,ochre],[y+.327,r+.054,ivory],[y+1.922,r,copper],
        [y+2.175,r+.129,steel]],8,M.metal,false,true,TAU/16);
      for(let i=0;i<8;i++){
        const g=f.at(0,0,0,i*TAU/8);
        windowBay(g,0,y+1.119,r*.925,.524*r,.812,ivory,ink,false);
      }
      f.turn([[y+2.213,1.111*r,copper],[y+2.648,1.086*r,teal],
        [y+2.971,.947*r,copper],[y+3.066+h*.351,.482*r,teal],[y+3.136+h,.124*r,copper]],
        8,M.metal,false,true,TAU/16);
      wire(f,[0,y+3.029+h,0],[0,y+4.712+h,0],.071,ink);
      orb(f,0,y+3.441+h,0,.196,.223,gold,M.metal,1,7);
    }
    const corner=m.at(-18.53,0,6.181);
    corner.turn([[0,3.248,0x91503b],[1.468,3.261,limestone],[1.612,3.121,honey],
      [11.639,3.121,honey],[11.897,3.411,ivory],[12.241,3.446,ivory]],8,stucco,false,true,TAU/16);
    for(let i=-3;i<=1;i++)for(const y of [3.658,8.562])
      bay(corner.at(0,0,0,i*TAU/8),0,y,2.903,1.65);
    turret(corner,3.132,12.241,6.869);
    turret(m.at(2.15,0,-.055),1.186,18.479,1.646);

    const garden=m.at(0,0,19.367);
    garden.turn([[-.167,5.862,coal],[.613,5.739,limestone],[.691,5.728,trim]],28,ashlar);
    garden.turn([[.685,5.379,0x378592],[.718,5.297,0x5ba9b2]],28,M.glass);
    garden.turn([[.634,.981,coal],[1.06,.691,bronze],[2.747,.319,bronze],[3.221,1.567,bronze],
      [3.376,1.579,amber],[3.479,.186,copper],[4.32,.164,copper]],14,M.metal);
    for(let j=0;j<12;j++){
      const jet=garden.at(0,0,0,j*TAU/12);
      const p=u=>[0,4.273+3.257*u-6.859*u*u,4.652*u];
      for(let i=0;i<9;i++)
        jet.rod(p(i/9),p((i+1)/9),.064,.078,0xc3ebf2,M.falls,5);
    }
    for(const s of both){
      for(let j=0;j<10;j++){
        const row=m.at((8.491+j*1.791)*s,0,20.781+2.476*Math.sin(j*.423));
        blooms(row,q,1.719,j%3?0xe42f53:0xff9b54,29);
        if(j%3===0)seat(row.at(0,0,2.562));
      }
      for(const x of [6.363,11.451,16.539,21.627,26.715]){
        const p=m.at(x*s,0,28.164);
        p.box(0,1.423,0,.679,2.876,.746,ivory,stucco);
        p.box(0,2.849,0,.861,.223,.901,limestone);
        orb(p,0,3.151,0,.324,.351,ivory,M.light,1,7);
        if(x>23)continue;
        p.box(2.53*s,.378,0,4.855,.744,.423,0x91503b,brick);
        for(const h of [1.046,2.052])p.box(2.53*s,h,0,4.938,.091,.116,ink,M.metal);
        for(let i=0;i<12;i++)
          p.rod([s*(.576+.359*i),.691,0],[s*(.576+.359*i),2.431,0],.047,.038,ink,M.metal,4);
      }
      for(let j=0;j<6;j++){
        const row=m.at(q(25.26,30.97)*s,-.34,j*5.36-8.339);
        if(j%2)birch(row,q,q(12.358,17.521));
        else spruce(row,q,q(14.55,17.282),q(2.432,3.944),pick(q,pines));
      }
    }
  }

  function rider(m,q,color) {
    // Loads go from the hand grips through a bent knee and a trailing
    // heel. A single sliding ferrule takes up wave movement at the pulley.
    const wetsuit=0x172b3a;
    const sections=[[-1.063,.21,.122],[-.862,.069,.248],[-.441,.012,.271],
      [.532,.017,.26],[.84,.113,.242],[1.107,.249,.174]];
    const p=(j,s,y=0)=>[sections[j][0],sections[j][1]+y,sections[j][2]*s];
    for(let i=1;i<sections.length;i++){
      m.quad(p(i-1,-1),p(i,-1),p(i,1),p(i-1,1),color,M.paint);
      for(const s of both)m.quad(p(i-1,s),p(i,s),p(i,s,-.068),p(i-1,s,-.068),ivory,M.paint);
    }
    const hip=[-.351,.821,.034],chest=[-.142,1.35,.037];
    for(const s of both){
      const shoe=[.353*s,.196,0],knee=[.276*s+.044,.568,.029];
      m.box(.353*s,.123,0,.207,.185,.347,ink,M.paint);
      m.rod(shoe,knee,.091,.109,wetsuit,M.fabric,6);
      m.rod(knee,hip,.128,.16,wetsuit,M.fabric,6);
      const hand=[.551,1.33,s*.161];
      m.rod([-.134,1.412,.174*s],hand,.085,.061,wetsuit,M.fabric,7);
      wire(m,hand,[.888,1.578,0],.022,trim,M.fabric);
    }
    m.rod(hip,chest,.207,.269,color,M.fabric,8,true);
    wire(m,[-.276,1.02,0],[-.237,1.118,0],.245,ink,M.fabric);
    orb(m,-.047,1.617,.046,.169,.217,0xbf8c66,M.matte,.891,8);
    orb(m,-.077,1.722,.036,.217,.164,color,M.paint,.936,9);
    wire(m,[.551,1.331,-.269],[.551,1.331,.269],.034,gold);
    wire(m,[.888,1.578,0],[4.817,8.981,0],.029,trim,M.fabric);
    wire(m,[4.817,8.981,0],[4.817,10.411,0],.049,steel);
    m.box(4.817,9.614,0,.328,.429,.229,color,M.paint);
    for(let i=0;i<35;i++){
      const s=i%2?1:-1,z=s*q(.078,.291);
      m.tri([-.461,.047,z],[-.871,.161,z-.055],
        [q(-2.21,-.941),q(.109,.833),z+s*q(.217,.658)],i%2?0xa9dce6:ivory,M.falls);
    }
  }

  function umbrella(f,color) {
    wire(f,[0,0,0],[0,2.973,0],.059,ivory);
    f.turn([[.034,.261,coal],[.749,.162,coal],[.837,1.069,trim]],10,M.wood,false);
    for(let i=0;i<12;i++){
      const p=(j,r,y)=>[Math.cos(j*TAU/12)*r,y,Math.sin(j*TAU/12)*r];
      const c=i%2?ivory:color,a=p(i,2.295,2.535),b=p(i+1,2.295,2.535);
      f.tri(a,b,[0,3.349,0],c,M.fabric);
      f.quad(a,b,p(i+1,2.295,2.307),p(i,2.295,2.307),tint(c,.87),M.fabric);
    }
  }

  function cablePark(world,m,q) {
    const coral=0xff5217,aqua=0x0eacbe;
    // The local tow line has two straights and two semicircular returns.
    // The carriage and rider share the same tangent through both turns.
    const r=9,run=62,half=run+Math.PI*r;
    const course=d=>{
      const s=d>=half?-1:1,u=d%half,a=Math.max(0,(u-run)/r);
      return [s*(Math.min(u,run)-run/2+r*Math.sin(a)),s*r*Math.cos(a),a+(s<0?Math.PI:0)];
    };
    for(let j=0;j<2;j++){
      const path=(i,h)=>{const [x,z]=course(j*half+run+(half-run)*i/16);return [x,h,z]};
      const s=j?-1:1;
      for(const h of [9.551,9.854]){
        wire(m,[-31,h,s*r],[31,h,s*r],.049,steel);
        for(let l=0;l<16;l++)wire(m,path(l,h),path(l+1,h),.049,steel);
      }
      for(const i of [0,8,16]){
        const [x,z,yaw]=course(j*half+run+(half-run)*i/16);
        const t=m.at(x,0,z,yaw);
        const p=(s,u)=>[s*(1.71-.946*u),-.649+11.791*u,5.51-.441*u];
        for(const a of both){
          wire(t,p(a,0),p(a,1),.177,slate);
          wire(t,p(a,1),[a*.39,10.349,-.791],.118,steel);
          wire(t,p(a,.731),[a*.39,10.349,-.791],.091,steel);
          for(let l=0;l<5;l++)wire(t,p(a,l/5),p(-a,(l+1)/5),.069,steel);
        }
        wire(t,[0,9.326,0],[0,10.594,0],.157,ink);
        t.rod([0,9.656,0],[0,9.782,0],.826,.826,coral,M.paint,10,true);
        t.box(0,2.171,5.51,3.081,2.219,1.18,j?aqua:coral,M.paint);
        t.box(0,3.412,5.51,3.105,.206,1.203,trim);
        flag(t.at(.69,10.968,5.103),3.411,2.882,[j?aqua:coral,ivory]);
        world.circle(t.at(0,0,5.51),2.492);
      }
      const f=world.move(m,t=>{
        const [x,z,a]=course((t*8.373+half*j+14.96)%(2*half));
        return [x-4.817*Math.cos(a),0,z+4.817*Math.sin(a),a];
      },{foam:true});
      rider(f,q,j?aqua:coral);
    }

    const deck=m.at(0,1.966,-28.681);
    deck.box(0,-.211,0,42.781,.422,18.42,0x765030,M.wood);
    for(let i=0;i<31;i++){
      const x=1.397*(i-15);
      deck.box(x,.039,0,1.375,.082,18.398,tint(0xbc854f,q(.81,1.165)),M.wood);
      if(i%3===0)for(const z of [-8.941,0,8.941]){
        deck.rod([x,-5,z],[x,.329,z],.224,.204,coal,M.wood,7,true);
        deck.rod([x,.32,z],[x,.397,z],.214,.214,trim,M.paint,7,true);
      }
    }
    deck.box(0,2.047,-4.224,23.88,4.36,6.115,slate,stucco);
    for(let i=0;i<11;i++)windowBay(deck,2.097*(i-5),2.193,-1.152,1.841,2.834,trim,glass);
    deck.box(0,4.346,-3.371,25.395,.35,8.293,trim);
    deck.box(0,4.751,-3.371,25.379,.516,8.218,aqua,M.paint);
    relief(deck.at(.216,5.173,.392),"TALKŠA",2.479,ivory,M.paint);
    for(const s of both){
      umbrella(deck.at(15.993*s,.09,3.039),s===1?coral:aqua);
      for(let j=0;j<4;j++)adult(deck.at(s*q(3.419,18.117),.089,q(1.472,7.236),q(-2.1,2.1)),
        q(1.48,1.94),pick(q,coat));
      for(const x of [3.847,6.24,8.729]){
        const p=deck.at(s*x,.069,8.843);
        p.box(0,.347,0,.101,.889,.088,slate,M.metal);
        ring(p,0,.448,.23,.392,.11,coral,M.paint,0,TAU,11);
      }
      jetty(deck.at(s*19.777,.089,8.93),q,4.617,2.472,-.791,false,1);
    }
    for(let i=-5;i<=5;i++){
      const f=m.at(6.141*i,0,17.177);
      f.turn([[-1.241,.3,slate],[.397,.292,coral],[.613,.268,trim],[.712,.136,coral]],
        7,M.paint);
    }
  }

  function cockClock(world,m) {
    const copper=0x774827;
    m.turn([[-.17,4.676,slate],[.316,4.676,steel],[.582,4.153,0xb99878]],8,ashlar,false,true,TAU/16);
    m.box(0,6.094,0,2.447,11.419,2.435,0xb8a897,ashlar);
    m.box(0,12.779,0,4.037,4.269,4.031,ink,M.metal);
    m.box(0,15,0,4.856,.347,4.857,slate,M.metal);
    m.turn([[15.175,3.126,copper],[15.687,.576,copper]],4,M.metal,false,true,TAU/8);
    for(let i=0;i<4;i++){
      const f=m.at(0,12.467,0,i*TAU/4);
      for(const s of both){
        for(let j=0;j<7;j++)
          ledge(f,s*1.89,-1.397+.441*j,2.019,.72,.346,.239,copper,M.metal);
        ledge(f,1.426*s,0,2.027,.162,2.817,.418,slate,M.metal);
      }
      for(let j=-5;j<=5;j++)ledge(f,.276*j,1.824,2.038,.232,.756,.455,copper,M.metal);
      face(f,0,0,2.031,2.711,2.719,0xffad29,M.light);
      for(let j=0;j<12;j++){
        const a=j*TAU/12,p=r=>[r*Math.cos(a),r*Math.sin(a),2.132];
        wire(f,p(j%3?.962:.827),p(1.184),j%3?.061:.099,ink,M.paint);
      }
      wire(f,[0,0,2.177],[-.651,.436,2.177],.09,slate,M.paint);
      orb(f,0,0,2.281,.152,.151,bronze,M.metal,.7,7);
      const hand=world.move(f.at(0,0,2.247),t=>[0,0,0,0,0,.617-TAU*t/3600]);
      hand.rod([-.196,0,0],[.998,0,0],.084,.062,slate,M.paint,6,true);
      f.box(0,-6.189,1.31,1.04,1.241,.22,copper,M.metal);
      for(let j=0;j<5;j++)face(f,0,-6.46+.171*j,1.433,.853,.077,ink);
    }
    const cock=m.at(0,15.641,0,-.294);
    wire(cock,[0,0,0],[0,1.031,0],.139,copper);
    cock.turn([[.743,.238,bronze],[1.054,.763,copper],[1.666,.739,amber],
      [1.764,.422,copper,-.411],[2.756,.29,bronze,-.587]],8,M.metal,false);
    for(let i=0;i<4;i++){
      const x=1.179+.293*i;
      wire(cock,[.232,1.117+.241*i,0],[x,1.323+.277*i,0],.122,copper);
      wire(cock,[x,1.323+.277*i,0],[x+.331,.412+.213*i,0],.129,copper);
    }
    orb(cock,-.652,2.724,0,.406,.379,amber,M.metal,.757,8);
    for(let j=0;j<3;j++)
      cock.rod([-.89+j*.251,2.817,0],[-.832+j*.337,3.378+.051*j,0],.129,.077,copper,M.paint,5);
    cock.rod([-.886,2.747,0],[-1.631,2.619,0],.198,.011,gold,M.paint,5);
  }

  function boulevard(world,m,q) {
    // Brick cycle lane with a pale paving border, alternating shop fronts
    // and a rounded corner in the interwar shopping street.
    m.box(0,-.317,-3.145,91.933,.711,34.41,0xbba48a,ashlar);
    m.box(0,.073,4.186,92.061,.086,5.099,0xb05132,brick);
    for(const s of both)m.box(0,.076,4.186+s*2.559,92.18,.103,.188,trim,ashlar);
    k.shore.bikeTraffic(world,m.at(0,0,4.186),.124,44.183,4);
    cockClock(world,m.at(-6.172,.053,9.124,-.237));
    for(let i=0;i<4;i++){
      const f=m.at(-33+22*i,0,-13.216),h=[11.372,17.061,13.579,9.067][i];
      const c=[0xe7bd83,0xffe6be,0xc78152,0xc9d2b5][i];
      f.box(0,h/2,0,21.942,h,13.167,c,stucco);
      for(let j=0;j<5;j++){
        const x=(j-2)*4.126;
        ledge(f,x,2.191,6.597,3.817,3.681,.103,ink,M.metal);
        for(const s of both)face(f,x+.882*s,2.162,6.718,1.691,3.312,glass,51);
        ledge(f,x,1.192,6.732,3.388,.136,.061,slate);
        for(let y=6.446;y<h-1;y+=3.586)windowBay(f,x,y,6.604,2.697,2.418,ivory,glass);
      }
      for(let y=4.411;y<=h;y+=3.586)ledge(f,0,y,6.592,21.985,.261,.442,trim,stucco);
      f.box(0,h+.197,0,22.024,.417,13.946,ivory,stucco);
      f.box(0,h+.517,0,21.951,.229,13.758,slate,M.metal);
      if(i===2){
        for(let l=-6;l<=6;l++){
          const a=l*1.378,b=a+1.366,cloth=l%2?ivory:0xcb3420;
          f.quad([a,4.321,6.977],[b,4.321,6.977],[b,3.263,9.321],[a,3.263,9.321],cloth,M.fabric);
          face(f,a+.683,3.127,9.322,1.362,.281,cloth,M.fabric);
        }
        f.box(0,h+1.687,2.712,11.342,2.203,1.48,slate,M.paint);
        relief(f.at(.172,h+.882,3.461),"KAVA",1.519,0xffdc92,M.light);
      }
      if(i===1){
        const corner=f.at(-8.97,0,4.1);
        corner.turn([[0,4.016,limestone],[h,4.016,ivory]],16,stucco,false);
        for(let j=-3;j<=3;j++)for(let y=2.19;y<h-1;y+=3.491)
          windowBay(corner.at(0,0,0,j*TAU/16),0,y,3.954,1.36,2.013,trim,glass,false);
        for(let y=3.478;y<h+1;y+=3.491)corner.turn([[y,4.34,limestone],[y+.246,4.358,ivory]],16,stucco,false);
      }
    }
    for(let i=0;i<9;i++){
      const x=(i-4)*9.668;
      if(x>-14&&x<0)continue;
      if(i%2)light(m.at(x,.031,10.279),6.734);
      else {
        elm(m.at(x,0,10.812),q,q(6.76,9.31),2.236,pick(q,leaves),1);
        seat(m.at(x+2.622,.083,10.811));
      }
      if(i%3)umbrella(m.at(x,.034,-1.472),i%2?0xa82d21:0xf19519);
      adult(m.at(x+1.788,.044,8.243,1.31),1.808,pick(q,coat));
      adult(m.at(x+2.786,.044,8.836,-1.485),1.701,pick(q,coat),slate,1);
    }
  }

  function lookout(m,q) {
    const wood=0x9e6838,post=0x744126;
    const corner=(s,t,y)=>[s*(3.681-y*.086),y,t*(3.681-y*.086)];
    for(const s of both)for(const t of both){
      m.rod(corner(s,t,-.89),corner(s,t,17.334),.261,.197,post,M.wood,7);
      for(let j=0;j<3;j++){
        const y=j*4.49;
        wire(m,corner(s,t,y),corner(t===1?-s:s,t===1?t:-t,y+4.49),.138,wood,M.wood);
      }
    }
    for(let i=0;i<3;i++){
      const s=i%2?-1:1;
      const f=m.at(0,i*4.49,1.311*s,s===1?Math.PI/2:-Math.PI/2);
      for(let j=0;j<19;j++)f.box(0,4.49*(j+.45)/19,2.4-4.8*j/19,1.899,.131,.289,wood,M.wood);
      for(const t of both){
        wire(f,[t*.869,-.101,2.627],[t*.869,4.402,-2.529],.127,post,M.wood);
        wire(f,[t*.869,.935,2.627],[t*.869,5.438,-2.529],.079,wood,M.wood);
      }
      f.box(0,4.416,-2.654,5.203,.214,.88,post,M.wood);
    }
    m.box(0,13.43,0,7.539,.352,7.231,post,M.wood);
    for(let i=0;i<4;i++){
      const f=m.at(0,13.582,0,i*TAU/4);
      for(let j=-5;j<=5;j++)f.box(.716*j,.592,3.546,.095,1.177,.141,wood,M.wood);
      for(const y of [.331,1.164])f.box(0,y,3.542,7.349,.135,.158,wood,M.wood);
      for(const s of both)wire(f,[s*2.322,2.63,2.229],[s*3.821,3.362,2.246],.16,wood,M.wood);
      adult(f.at(.872,0,2.853,.296),1.798,pick(q,coat));
    }
    hip(m,0,17.033,0,9.341,9.341,3.486,4.413,0x405e56,M.metal);
    m.box(0,17.025,0,9.337,.182,9.34,wood,M.wood);
    flag(m.at(0,20.261,0),4.772,3.881,[0xffb735,0x046b44,0xb72831]);
    for(const s of both){
      const f=m.at(6.574*s,0,5.119,-.314*s);
      for(const t of both)f.box(.892*t,1.249,0,.151,2.523,.146,post,M.wood);
      f.box(0,1.591,0,1.951,1.418,.122,0x285248);
      face(f,0,1.542,.067,1.77,1.131,ivory);
      for(let j=0;j<5;j++)face(f,-.322,1.951-.156*j,.081,.886,.038,slate);
      f.tri([.161,1.264,.081],[.764,1.264,.081],[.449,1.964,.081],0x20703e);
      hip(f,0,2.438,0,2.327,.886,.412,.397,wood,M.wood);
      for(let j=0;j<7;j++){
        const t=m.at(s*(9.981+j*2.258),-.391,q(-9.24,2.102));
        if(j%3)birch(t,q,q(11.57,16.344));
        else spruce(t,q,q(12.034,18.792),q(2.893,4.164),pick(q,pines));
      }
      for(let j=0;j<8;j++){
        const t=m.at((4.117+j*2.913)*s,-2.977,21.32+Math.abs(j-2)*.223);
        reeds(t,q,29,q(1.621,2.756));
        if(j%3===0)rocks(t,q,1.38);
      }
    }
    jetty(m.at(0,.034,3.189),q,20.579,3.481,-1.936,true,3);
  }

  // The old Vytauto Street reservoir stands on a terracotta drum with
  // pale ribs that divide into little arches under the tank.
  function waterTower(m) {
    const stone=0xb9c9cf,red=0xc86242,n=16;
    m.turn([[-1,8.07,coal],[.799,8.123,slate],[1.175,7.805,red],
      [24.82,7.805,red],[25.456,8.653,stone]],n,stucco,false,true,TAU/32);
    for(let i=0;i<n;i++){
      const f=m.at(0,0,0,TAU*i/n);
      ledge(f,1.49,11.971,7.466,.711,24.214,.817,stone,stucco);
      ledge(f,1.49,23.467,7.479,1.225,.314,.971,ivory);
      arch(f,0,23.575,7.665,2.284,1.714,stone,red,.586,.369,8);
      face(f,0,24.017,7.694,2.017,.893,red);
      windowBay(f,0,4.27,7.691,.911,3.456,stone,ink,false);
      for(const s of both)wire(f,[.864*s,6.366,7.891],[0,7.021,7.891],.143,stone,M.matte);
      face(f,0,10.227,7.698,.261,.728,ink);
    }
    m.turn([[25.183,8.657,stone],[27.484,8.66,stone],[27.524,8.667,ivory],
      [28.621,8.658,ivory],[28.657,8.651,stone],[35.749,8.661,stone],
      [36.182,8.915,slate]],32,stucco);
    m.turn([[36.129,9.23,coal],[36.61,9.238,slate],[37.703,5.451,steel],
      [38.171,1.815,slate],[38.93,1.61,steel]],24,M.metal);
    wire(m,[0,38.591,0],[0,42.276,0],.099,slate);
    orb(m,0,42.29,0,.151,.199,0xf2301b,M.light,1,7);
  }

  function swans(world,m) {
    for(let i=0;i<5;i++){
      const r=6.461+i%2*.841,young=i>1;
      const f=world.move(m,t=>{
        const a=t*.189+i*.476;
        return [r*Math.cos(a),0,r*Math.sin(a),-a];
      },{length:young?.83:1.689,beam:young?.398:.837,draft:.215});
      const c=young?0xaaa090:ivory,h=young?.531:1;
      orb(f,0,.172*h,0,.419*h,.347*h,c,M.paint,1.833,8);
      for(const s of both)
        f.rod([s*.286*h,.317*h,.227*h],[s*.251*h,.539*h,-.807*h],.184*h,.052*h,c,M.paint,8);
      f.turn([[.344*h,.131*h,c,0,.507*h],[.596*h,.122*h,c,0,.657*h],
        [.989*h,.089*h,c,0,.472*h],[1.267*h,.091*h,c,0,.519*h],
        [1.357*h,.096*h,c,0,.633*h]],7,M.paint);
      orb(f,0,1.324*h,.713*h,.142*h,.137*h,c,M.paint,1.49,7);
      f.rod([0,1.341*h,.817*h],[0,1.259*h,1.103*h],.094*h,.056*h,0xef7218,M.paint,6,true);
      for(const s of both)orb(f,.099*h*s,1.365*h,.807*h,.043*h,.039*h,ink,M.matte,1,5);
    }
  }

  k.shore.cities.siauliai=world=>{
    const level=3.12,q=stream(world.seed+841);
    const square=spot(world,.103,74),fox=spot(world,.297,69.5,.174);
    const church=spot(world,.346,112,-.448),villa=spot(world,.609,98.5,-.177);
    const park=spot(world,.71,76),clock=spot(world,.465,72,.009,-world.outside);
    const tower=spot(world,.934,74),birds=spot(world,.839,62);
    const tank=square.at(-48.73,0,-59.771),blocks=[square.at(-24.77,0,-73.164,-.118),
      square.at(26.766,0,-66.102,.332),church.at(62.749,0,-9.613,-.072)];
    const reserved=[[square,34],[fox,21],[church,57],[villa,44],[park,59],[clock,51],
      [tower,24],[birds,35],[tank,15],...blocks.map(f=>[f,18])];
    for(const [f,r] of reserved)world.occupy(f,r,1);
    const block=f=>reserved.some(([m,r])=>Math.hypot(m.x-f.x,m.z-f.z)<r);
    // Deepen only the back coves, easing the approach of the footpath.
    const cove=(m,x,z,w,d)=>{
      const dx=x-m.x,dz=z-m.z;
      const u=Math.abs(dx*m.c-dz*m.s),v=dx*m.s+dz*m.c;
      if(u>w+32||Math.abs(v)>71)return 0;
      const t=Math.max(0,Math.min(1,(w+32-u)/32));
      return Math.max(0,v+d)*t*t*(3-2*t);
    };
    lakeside(world,{level,trees:.69,town:.144,evergreen:.211,grass:0x84a043,path:0xd9b78c,
      bay:(x,z)=>cove(park,x,z,52,29)+cove(birds,x,z,32,18),
      skip:(_,f)=>block(f),
      beside:(world,at,water,here,outer,i,q)=>{
        if(i%4||block(here))return false;
        const t=at(5.874,1.234);
        blooms(t,q,1.611,0xffd521,23);
        if(outer)for(let l=0;l<3;l++)sunflower(t.at(.849*l-.873,0,q(-.412,.327)),q,q(1.27,1.914));
        return false;
      },
    });
    woodland(world,{count:20,near:134,high:19,trees:12,evergreen:.57,skip:block});
    const m=square.at(0,level,0),first=m.batch.count,moving=world.parts.length;
    plaza(m,q);
    SeaRace.scenicView?.landmark(world,m,first,moving);
    if(world.viewpoint){
      const v=world.viewpoint;
      v.distance=68;
      v.width=46;
      v.height=35.31;
      v.x=m.x-4*m.c;
      v.z=m.z+4*m.s;
    }
    const hill=k.shore.rise(world,church,q,9.82,58,56,.671,0x7d9d36,33);
    cathedral(hill.crest);
    for(let i=0;i<17;i++){
      const f=hill.slope(i*2,q(.41,.77));
      if(i%3)elm(f,q,q(7,11),q(2.4,3.47),pick(q,leaves),0);
      else spruce(f,q,q(10.3,17.6),q(2,3.66),pick(q,pines));
    }
    const lawn=k.shore.rise(world,fox,stream(world.seed+934),6.74,22.3,14.6,.713,0x829e41);
    ironFox(lawn.crest,q);
    frenkel(villa.at(0,level,0),q);
    boulevard(world,clock.at(0,level,0),q);
    cablePark(world,park,q);
    swans(world,birds.at(12.439,0,0));
    lookout(tower.at(0,level,0),q);
    waterTower(tank.at(0,level,0));
    parterre(m,stream(world.seed+52141));
    for(let j=0;j<blocks.length;j++)
      k.shore.terrace(blocks[j].at(0,level-.541,0),q,22.764,6-j,
        [0xecd8ac,0xe3aa73,0xebd2a7][j],[roof,slate,0x95442c][j],0);
    jetty(birds.at(-6.19,1.764,-28.885),q,29.789,3.176,-.773,false,4);
    k.shore.moor(world,birds.at(-12.173,0,-3.417,1.062),q,0xef4e27,0x264664);
    k.shore.moor(world,birds.at(-24.571,0,.861,.619),q,0xffaf12,0x196471);
    k.balloon(world,world.base.at(121,14.439,-126.971),0xe44421,1.151);
    k.balloon(world,world.base.at(139,23.441,-159.784),0xffb211,.481);
  };
  Object.assign(k.shore,{siauliaiMark:sunMark,siauliaiGnomon:gnomon});
})();
