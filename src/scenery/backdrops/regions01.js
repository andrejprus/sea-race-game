(() => {
  "use strict";
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;

  // T01 · white strands, the deep edge of the reef and the hotel pontoons.
  function anemone(m,h,c) {
    m.turn([[-.17,h*.36,tint(c,.63)],[.36*h,.28*h,c],[.44*h,.47*h,c]],m.n(9,7,5),M.rock);
    for(let i=0,n=m.n(13,9,6);i<n;i++){
      const a=i*TAU/n,d=m.at(0,0,0,a);
      const p=[0,.43*h,.28*h],q=[h*.13,h*.74,h*.39],r=[0,h*(.92+.11*cos(a*3)),h*.48];
      d.rod(p,q,.076*h,.051*h,c,M.leaf,4);
      d.rod(q,r,.051*h,.039*h,tint(c,1.18),M.leaf,4,true);
      if(m.mid)d.bead(...r,.058*h,.058*h,.058*h,0x68ffcf,M.light);
    }
  }
  function cabana(m,w,d) {
    const f=m.deck(w,d,1.63,3);
    f.at(0,0,-.52).hut(w*.78,d*.58,2.88,C.oak,0xb78038,.3);
    for (const s of both) {
      f.at(s*w*.34,0,d*.46).rail(.28*w,.85,3);
      if (m.mid) f.post(s*w*.423,d*.4,0,3.04,.12,C.timber,M.wood);
    }
    if(m.near)f.ladder(.27,d*.5,-1.96,0,C.bone);
  }
  function glassPod(m,r) {
    m.turn([[-.9,r*.73,C.navy],[.31,r,C.teal],[.81,r*.97,C.glass],[1.08,r,C.bone]],m.n(18,12,8),M.metal);
    m.at(0,1.07,0).dome(r*.95,r*.89,.84*r,0x2a97b5,C.bone);
    if(m.mid) m.at(0,.84,0).ring(r,r,.073,C.cyan,M.light,true);
  }
  function reefFringe(m,n,span) {
    for(let i=0;i<n;i++) {
      const x=span*(i/(n-1)-.5), y=i%2?.87:1.04;
      const a=m.at(x,0,.7*cos(i),.39*i);
      a.rock(1.47,1.33,y,0xe3aa74);
      anemone(a.at(.14,.83*y,.1),1.37+.53*sin(i),i%2?0xeb6f84:0xff9b54);
    }
  }
  record("coral",[4.28,.25,3.31,-.34],{
    shells(m){
      m.cove(8.35,3.72,1.21,0xffefcf,1.59);
      for(let j=-2;j<=2;j++){
        const a=j*.48;
        m.at(8.41*sin(a),1.03-.13*Math.abs(j),4.09-8.41*cos(a),-.56*a).shell(1.29-.12*Math.abs(j),j%2?0xf08d77:C.bone,false);
      }
      if(m.mid)for(const s of both)m.at(7.21*s,.74,.19).grass(1.12,0x95b645);
    },
    aquarium(m){
      const f=m.at(0,0,-3.84);
      const n=m.n(16,12,8);
      for(let i=0;i<n;i++){
        const a=2.05*((i+.5)/n-.5),face=f.at(0,0,0,a).at(0,0,10.4),w=2.08*10.4/n;
        face.box(0,2.39,0,w,6.51,.64,0x147d9a,M.glass);
        face.box(0,.34,.1,w*1.024,2.38,1.23,C.bone,M.rock);
        face.box(0,5.84,0,w*1.06,.53,1.23,C.white,M.metal);
        if(m.mid)face.post(w*.49,.31,1.44,5.9,.073,C.steel);
        if(m.near||i%2===0)face.at(0,3.4+.84*sin(i*1.46),.42,i%2?.04:PI).fish(1.42,i%3?C.gold:0x9ffff1);
      }
      const q=m.at(0,0,-1.74).quay(14.78,8.52,5.94,0x117d97);
      q.at(0,.05,.82).dome(5.81,3.04,3.23,0x72d9dc,C.bone);
      for(const s of both){
        const side=q.at(5.53*s,-5.95,-4.26,PI);
        side.face(2.84,5.69,2,2);
        side.at(0,6.83,-.39).fish(2.91,C.gold);
        side.post(0,-.39,5.79,6.82,.108,C.bone);
      }
    },
    yellowfish(m){
      m.silt(-2.39,7.52,6.84,0x245f83);
      for(const s of both)for(let i=-2;i<=2;i++){
        const f=m.at(i*1.88,-2.16,s*(3.28+.47*cos(i)),.19*i);
        f.rock(1.75,1.43,1.26+.26*cos(i),0x226391);
        if(m.mid)f.at(0,.95,.16).grass(.61,0x57c597);
      }
      m.box(0,-2.48,0,9.42,.37,5.28,0x082977,M.bed);
      m.at(0,-.87,0).school(24,0xffd12c,1.08);
    },
    sloop(m){
      // One white cabin launch, lying across the view from the grid.
      // A tiny orange mooring buoy moves independently of its bow.
      const q=m.at(.4,0,.3,.49),b=q.float(18.14,5.48,1.02);
      b.hull(18.14,5.48,1.43,C.white,1.02,C.oak);
      b.box(0,1.96,-.37,4.35,1.13,10.92,C.white,M.paint);
      b.box(0,3.19,-1.76,3.98,1.43,6.32,C.glass,M.glass);
      b.quad([-1.99,2.48,3.06],[1.99,2.48,3.06],[1.99,3.94,1.32],[-1.99,3.94,1.32],C.glass,M.glass);
      b.box(0,3.97,-1.91,4.37,.24,7.32,C.white,M.paint);
      b.at(0,4.04,-3.14).mast(3.53,C.bone,C.teal);
      b.at(0,4.09,.18).dome(1.11,1.47,.84,C.white,C.cream,M.paint,6);
      for(const s of both){
        const f=b.at(s*2.15,0,-1.79,s*PI*.5);
        b.tri([s*2,2.43,1.28],[s*2,2.43,3.06],[s*2,3.89,1.33],C.glass,M.glass);
        b.rod([s*2,2.47,3.09],[s*2,3.97,1.27],.11,.107,C.white,M.metal,5);
        for(const z of [-4.84,-2.61,-.94,1.21])b.box(1.98*s,3.24,z,.19,1.44,.15,C.white,M.metal);
        f.panel(-.46*s,1.94,.044,8.78,.41,C.teal);
        if(m.mid){
          f.at(0,1.43,.31).rail(9.46,.86,7,C.white);
          b.line([[2.46*s,2.24,2.9],[1.72*s,2.25,6.19],[.24*s,2.41,8.77]],.063,C.bone);
          for(const [x,z] of [[1.72,6.19],[.24,8.77]])b.post(s*x,z,1.53,2.34,.056,C.bone);
          f.at(2.62*s,2.77,.093).ring(.42,.42,.121,C.orange,M.paint);
        }
      }
      const buoy=q.at(1.19,0,11.31).float(1.28,1.12,.54);
      buoy.oval(0,.15,0,.59,.63,.59,C.orange);
      buoy.post(0,0,.69,1.24,.074,C.white);
      b.tie([0,1.56,8.9],buoy,[0,.78,0],.061);
      q.turn([[-3.48,13.21,0x0d293e],[-2.48,12.41,0x185899],[-2.41,10.13,0x0c3267],[-3.38,8.92,0x082f52]],m.n(19,13,9),M.bed,false);
    },
    echo(m){
      const q=m.bank(6.78,3.43,.93,0xffedcd);
      q.shell(2.76,0xe88e74,false);
      for(const s of both)q.at(s*3.86,0,0,s*.61).shell(1.03,C.bone,false);
    },
  });
  record("pearl",[2.24,-.35,2.83,.31],{
    banks(m){
      for(const i of [-1,0,1]){
        const f=m.at(i*6.38,0,2.39*cos(2*i),-.42*i);
        const q=f.bank(4.23,3.47,.73+Math.abs(i)*.45,0xf7dfd8);
        q.at(0,0,-.93).shell(2.79-.38*Math.abs(i),i?0xe5918e:0xffbba2);
        if(m.mid)q.at(-1.68,0,.36).shell(.86,C.bone,false);
      }
    },
    fishing(m){
      const f=m.at(.23,0,0,1.42),b=f.float(12.42,4.29,.87);
      b.hull(12.42,4.29,1.16,0x197e7e,.86);
      b.at(0,1.27,1.45).wheelhouse(3.21,3.11,2.12);
      b.at(.08,3.56,1.42).mast(2.94,C.timber);
      const rig=b.at(0,1,-2.68);
      for(const s of both)rig.rod([s*1.64,0,.94],[s*1.69,4.02,-1.78],.103,.091,C.wood,M.wood,6);
      rig.box(0,4.02,-1.78,4.22,.13,.14,C.oak,M.wood);
      for(let j=0,n=m.n(11,7,4);j<n;j++){
        const x=3.63*(j/(n-1)-.5);
        rig.line([[x,4,-1.78],[x*.69,1.64+.31*cos(j),-2.27],[x*.51,.43,-2.21]],.035,C.bone,M.fabric);
      }
      for(let j=0;j<m.n(8,4,0);j++){
        const f=j/8;
        rig.box(0,.52+3.46*f,-2.23+.46*f,1.89+f*1.76,.045,.045,C.moss,M.fabric);
      }
      f.cleat(b,7.29,1.3,2.82);
    },
    pearls(m){
      const q=m.at(0,-2.01,0);
      m.silt(-1.6,7.21,5.78,C.sand);
      for(let i=0;i<9;i++){
        const p=q.at(-4.52+i*.86,.434+.006*i,1.34*sin(i*.36)+(i%2?.39:-.39),.72-.11*i);
        p.turn([[-.05,.14,0xb78950,0,0,2.6],[.031,.19,0xa47844,0,0,2.4]],m.n(7,5,4),M.sand);
      }
      const p=q.at(3.24,.38,-1.13);
      p.turn([[0,.74,C.wood],[1.06,1.1,C.oak],[1.06,1,C.timber],[.84,.93,C.timber]],m.n(14,9,6),M.wood);
      for(let i=0;i<m.n(4,2,1);i++)p.at(0,1-i*.246,0).ring(1.08-.08*i,1.08-.08*i,.047,C.straw,M.wood,true);
      for(let j=0;j<m.n(12,7,4);j++)p.oval(.61*cos(j*2.39),.97+.19*sin(j),.59*sin(j*2.39),.21,.21,.21,C.white,M.glass);
    },
    crescentBeach(m){
      m.cove(12.4,2.34,1.57,0xfff3df,1.77);
      // The sand curves over a dark, steep drop. Match the white line
      // of the breaking surf to its narrowing tips, including in LOD2.
      m.at(0,0,-8.12).turn([[-.96,9.64,0x071c2a,0,0,.72],[-.27,8.87,0x12628b,0,0,.69],
        [-.31,7.83,0x083b51,0,0,.68],[-.43,7.29,0x071828,0,0,.65]],m.n(24,16,10),M.bed);
      const n=m.n(18,12,8);
      for(let j=0;j<=n;j++){
        const u=(j/n-.5)*2,a=u*1.72,d=12.4-2.34*(1-.83*u*u);
        const p=m.at(d*sin(a),.12,6.076-d*cos(a),-a);
        p.oval(0,0,.067+.127*cos(j*2.39),18/n,.12+.04*sin(j),.25,C.white,M.spray);
      }
      for(const s of both)m.at(s*10.36,1.05,-.44,-.7*s).shell(1.36,C.bone);
    },
    echo(m){
      const q=m.at(0,0,0,1.23),b=q.float(7.3,2.08,.41);
      b.hull(7.3,2.08,.69,C.teal,.47);
      for(let j=-1;j<=1;j++)b.box(0,.83,j*1.47,1.84,.16,.42,C.straw,M.wood);
      b.at(.12,.79,-1.38).mast(2.91,C.wood);
      q.cleat(b,4.34,.83,1.63);
    },
  });
  record("borabora",[3.47,-.72,4.31,.29],{
    jetty(m){
      m.deck(3.44,14.4,1.32,2);
      cabana(m.at(0,0,-6.38),7.24,5.32);
      for(const s of both) {
        m.at(s*1.61,1.31,1.68,PI*.5).rail(10.73,.92,6,C.bone);
        m.post(s*1.42,6.87,1.28,3.15,.122,C.wood,M.wood);
        m.at(s*1.42,3.07,6.87).flag(.77,s>0?C.orange:C.teal);
      }
    },
    thatch(m){
      for(const s of both)cabana(m.at(5.22*s,0,.66*s,-s*.25),8.65,7.77);
      m.deck(5.52,2.04,1.6,2);
    },
    shoal(m){
      m.silt(-1.55,7.43,5.86,C.sand);
      for(let j=0;j<7;j++){
        const q=m.at(4.1*cos(j*2.4),-1.6,3.23*sin(j*2.4),j);
        for(let i=0;i<m.n(5,3,2);i++) {
          const p=q.at(.41*cos(2.39*i),0,.41*sin(i*2.39));
          const h=1.19+.23*cos(i*7+j);
          p.turn([[0,.21,0x942d56],[h,.15,0xff7694],[h,.105,C.pink],[h-.19,.092,C.navy]],m.n(7,5,4),M.rock);
        }
      }
    },
    resort(m){
      for(const i of [-1,0,1])cabana(m.at(i*8.46,0,-3.73+4.19*Math.abs(i),-.47*i),7,6.75);
      m.at(0,0,5.17).deck(20.74,2.4,1.54,5);
      m.at(0,0,1.8).deck(2.86,5.73,1.52,2);
      for(const x of [-7,6])m.at(x,1.53,4.96).mast(4.31,C.wood,C.teal);
    },
    echo(m){cabana(m,6.38,6.14);},
  });
  function twinCanoe(m,l) {
    const q=m.float(l,l*.45,.45);
    for(const s of both){
      q.at(s*l*.169,0,0).hull(l,l*.114,.66,s>0?C.red:C.blue,.45);
      q.rod([s*l*.169,.73,l*.47],[s*l*.169,1.65,l*.535],.16,.037,C.wood,M.wood,5,true);
      q.box(0,.81,l*.227*s,l*.43,.21,.29,C.oak,M.wood);
    }
    q.box(0,.94,0,l*.293,.18,l*.34,C.wood,M.wood);
    q.at(0,1,.41*l*.34).mast(l*.52,C.timber,C.red);
    const y=l*.49;
    q.tri([0,1.33,1],[0,1+y,1],[.51,2.22,-.28*l],C.gold,M.fabric);
    q.tri([0,1.34,1],[.51,2.22,-.28*l],[0,1.1,-.28*l],C.red,M.fabric);
    return q;
  }
  record("fiji",[3.58,.44,3.21,-.37],{
    canoes(m){
      for(const s of both){
        const q=m.at(s*1.72,0,s*3.54,1.42);
        const b=twinCanoe(q,s>0?10.92:9.17);
        q.cleat(b,-5.97,.83,-2.29);
      }
    },
    boathouse(m){
      const f=m.at(.6,0,-2.11).deck(14.93,8.7,1.38,4);
      for (const side of both) for(let j=-1;j<=1;j++)f.post(side*5.93,j*3.5,0,4.12,.24,C.timber,M.wood);
      f.at(0,4.18,0).roof(14.28,9.22,5.32,C.straw,M.wood,.57);
      for(const s of both){
        const q=f.at(2.69*s,.48,0);
        q.hull(6.4,1.26,.55,s>0?C.red:C.teal,.48);
        f.box(0,.31,1.71*s,8.64,.62,.43,C.timber,M.wood);
      }
      if(m.mid)f.at(0,4.76,3.83).shell(1.35,C.orange,false);
    },
    ridges(m){
      m.silt(-2.61,7.12,6.33,0x914441);
      for(let j=-2;j<=2;j++){
        const p=m.at(j*2.15,-2.64,.49*sin(j),-.18);
        p.turn([[-.25,1.18,C.navy,0,0,3.9],[.74,1.01,0xa86d68,0,0,4.39],
          [1.73+.3*cos(j),.69,0xe59471,0,0,5.73]],m.n(13,9,6),M.rock,false);
        if(m.mid)for(let i=-1;i<=1;i++)p.at(0,1.6,i*2.34).grass(.69,0x9cc552);
      }
    },
    atoll(m){
      m.cove(11.57,3.28,1.44,0xffe6aa,2.17);
      for (const s of both) {
        m.at(10.01*s,.94,0).palm(s===1?8.23:5.74,C.leaf,-.2*s);
        m.at(10.55*s,.88,1.48).grass(2.04,0x8ebe3a);
      }
      reefFringe(m.at(0,0,4.21),6,10.66);
    },
    echo(m){
      const q=m.deck(9.78,5.66,1.69,3);
      for(const s of both)q.post(s*3.94,0,0,2.59,.18,C.wood,M.wood);
      q.at(0,2.52,0).roof(9,5.28,2.43,C.straw,M.wood,.36);
      q.at(0,.67,0,PI*.5).hull(6.72,1.18,.56,C.red,.66);
    },
  });
  record("maldives",[3.76,-.28,3.98,.49],{
    anemones(m){
      m.bank(10.26,5.44,.66,0xe7d3af);
      reefFringe(m.at(0,.57,0),7,14.34);
      for(let i=-2;i<=2;i++) m.at(i*2.29,.45,-2.33).grass(1.39,C.teal);
    },
    domes(m){
      for(const s of both)glassPod(m.at(s*5.34,0,s*.73),4.78);
      m.box(0,1.16,0,4.32,2.67,3.2,C.glass,M.glass);
      m.box(0,2.58,0,4.71,.19,3.5,C.bone,M.metal);
      if(m.mid)for(const s of both)m.box(0,2.36,s*1.61,3.34,.083,.05,C.cyan,M.light);
    },
    suites(m){
      m.footing(-2.48,11.06,7.83,C.cream);
      m.box(0,-1.37,-3.73,10.83,2.34,.24,0x26657a,M.glass);
      for(const s of both) {
        m.box(s*5.24,-1.37,0,.27,2.42,7.48,C.teal,M.glass);
        m.box(s*2.33,-2.25,-1.37,3.43,.49,3.55,C.white,M.fabric);
        m.box(s*2.33,-1.89,-2.71,2.58,.28,.66,0x90dace,M.fabric);
        m.post(s*4.38,-2.9,-2.43,-1.05,.06,C.gold);
        m.oval(s*4.38,-1.01,-2.9,.29,.26,.29,C.lamp,M.light);
      }
      for(let i=-3;i<=3;i++)m.at(1.43*i,-1.01+.41*cos(i),-3.41).fish(1.28,i%2?C.gold:C.teal);
    },
    pool(m){
      const p=m.deck(17.91,9.57,2.26,5,C.oak);
      p.box(0,.76,0,15.92,1.66,8.24,0x54c4cf,M.glass);
      for(const s of both) {
        p.box(0,1.68,s*4.21,16.57,.14,.38,C.bone,M.rock);
        p.box(s*8.11,1.68,0,.43,.14,8.6,C.bone,M.rock);
        p.at(7.91*s,1.74,-3.91).palm(6.14,C.leaf,s*.15);
        p.box(7.91*s,1.72,-3.91,1.02,.41,.92,C.bone,M.rock);
      }
      for(let i=-3;i<=3;i++) {
        const x=1.86*i;
        p.line([[x,1.62,3.88],[x+.7,1.62,.65],[x+1.29,1.62,-3.87]],.038,0xa7ddff,M.spray);
      }
      if(m.mid)for(const x of [3.3,4.2]){
        p.line([[x,.14,4.62],[x,2.24,4.62],[x,2.24,3.73],[x,1.52,3.73]],.055,C.bone);
        if(m.near)for(let i=0;i<5;i++)p.box(3.75,.41+.32*i,4.62,.91,.048,.12,C.bone,M.metal);
      }
    },
    echo(m){ glassPod(m.at(0,0,-.34),4.17); },
  });
})();

(() => {
  "use strict";
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {PI,cos,sin}=Math;

  // T02 · the last survey camp, blue ice and the low winter sun.
  function sledge(m,w,d) {
    for(const s of both) {
      m.line([[s*w*.43,.14,-d*.5],[s*w*.43,.14,d*.41],[s*w*.43,.53,d*.55]],.109,C.iron);
      for(const z of both)m.post(s*w*.43,z*d*.31,.1,.59,.133,C.orange);
    }
    m.box(0,.63,0,w,.26,d,C.red,M.paint);
  }
  function dish(m,r) {
    const n=m.n(18,12,8), points=(u,i)=>[r*u*cos(i*TAU/n),r*u*sin(i*TAU/n),r*.42*u*u];
    for(let i=0;i<n;i++) {
      const col=i%3?C.snow:0xbacdd7;
      m.tri([0,0,0],points(.54,i),points(.54,i+1),col,M.metal);
      m.quad(points(.54,i),points(1,i),points(1,i+1),points(.54,i+1),col,M.metal);
      if(i%(m.near?3:4)===0) m.rod(points(1,i),[0,0,r*.98],.049,.049,C.iron,M.metal,4);
    }
    m.rod([0,0,.92*r],[0,0,1.14*r],.17*r,.12*r,C.orange,M.paint,m.n(9,6,4),true);
    if(m.mid)m.at(0,0,.42*r).ring(r,r,.041*r,C.steel);
  }
  function radome(m,r,h,color=C.blue){
    m.turn([[-.95,.89*r,C.iron],[.24*h,.92*r,C.cream],[.32*h,r,color]],m.n(16,12,8),M.paint);
    m.at(0,.32*h,0).dome(r,r,.68*h,C.snow,color,M.snow,10);
    if(m.mid){
      m.at(0,.32*h,0).ring(r,r,.096,color,M.paint,true);
      m.ladder(.28,r+.05,.32,.32*h);
      m.box(.28,.29*h,r,.87,.19,.77,C.iron,M.metal);
    }
  }
  function sledProbe(m) {
    // Both flanges touch the ice shelf. The instrument is cradled in a
    // second pair of skids instead of disappearing into the same slab.
    m.at(-.24,-2.826,-.36).rock(6.23,5.51,.546,0x478789,M.ice);
    const reel=m.at(-1.3,-1.19,.47);
    reel.rod([0,0,-1.06],[0,0,1.06],.82,.82,C.iron,M.metal,12,true);
    for(const s of both) {
      const end=reel.at(0,0,.98*s,s<0?PI:0);
      end.disc(1.09,.12,C.gold);
      end.at(0,0,.123).disc(.39,.21,C.navy);
      if(m.mid) for(let j=0;j<6;j++){
        const a=j*TAU/6;
        end.at(.71*cos(a),.71*sin(a),.125).disc(.134,.026,C.iron);
      }
    }
    for(let i=-1;i<=1;i++)reel.at(0,0,i*.53).ring(.82,.82,.133,C.steel);
    m.line([[-.56,-1.35,.49],[.68,-2.17,1.61],[2.49,-2.19,1.49],[3.31,-1.47,.16]],.103,C.navy);
    m.rod([3.31,-1.47,.27],[3.31,-1.47,-2.54],.47,.47,C.orange,M.paint,m.n(10,7,5),true);
    for(const z of [-.11,-2.04]){
      m.rod([3.31,-1.47,z],[3.31,-1.47,z-.2],.52,.52,C.cream,M.metal,m.n(10,7,5));
      m.box(3.31,-2.14,z-.1,1.41,.38,.32,C.iron,M.metal);
    }
    m.oval(3.31,-1.47,-2.48,.46,.46,.52,C.glass,M.glass);
    if(m.mid)m.at(3.31,-1.47,.26).disc(.25,.077,C.lamp,M.light);
  }

  record("aurora",[4.37,.35,3.61,-.58],{
    aerials(m){
      const f=m.floe(11.04,6.3,1.18);
      for (let i=-1;i<=1;i++){
        const d=f.at(6.23*i,.01,.47*i,-.41*i);
        sledge(d,3.69,4.87);
        d.post(0,0,.72,3.98,.239,C.steel);
        d.at(0,3.99,0).lean(-.67+.12*i,0,p=>dish(p,i===0?2.54:2.13));
      }
    },
    radome(m){
      m.floe(10.49,7.44,1.05);
      radome(m.at(-.94,.97,.22),5.87,8.52);
      const f=m.at(6.16,1.02,-1.52);
      f.hut(3.39,3.16,2.44,C.red,C.iron);
      f.at(-1.19,3.44,0).mast(6.19,C.iron,C.orange);
    },
    probe(m){sledProbe(m);},
    mirror(m){
      m.at(0,0,-2).turn([[-.86,14.4,0x05132f,0,0,.8],[-.63,13.21,0x095366,0,0,.78]],m.n(22,16,10),M.glass);
      for (let j=-6;j<=6;j++) {
        const a=j*.45,p=m.at(13*sin(a),0,11*cos(a)-1,-a);
        const top=p.floe(3.11,2.14,1.18+.41*cos(3*j)+.32*(j<0));
        if(m.mid&&j%2) top.at(.1,-.24,0).rock(.77,.57,1.32,C.ice,M.ice);
      }
      // An upturned ledge on the far lip catches the same green as the
      // reflection. Leave the opposite rim open down to the dark pool.
      for(const [x,z,r,h,k] of [[-8,-10,3.8,6.2,1.3],[-3.4,-12,4.2,12.6,2.4],[2.5,-12,3,8.1,-.82]]){
        const edge=m.at(x,0,z,.23);
        edge.turn([[-.72,r,0x195387,0,0,.64],[.83,r,0x459ad4,0,0,.66],
          [h*.48,r*.85,0x73cdda,k*.44,0,.62],[h*.52,r*.85,0x59efcb,k*.46,0,.62],
          [h*.88,r*.62,C.ice,k,0,.54],[h,.35*r,C.snow,k+.44,.32,.49]],m.n(8,6,5),M.ice);
        if(m.mid)edge.rod([k*.46,.47*h,.53*r],[k+.22,.89*h,.31*r],.17,.06,0x8cfff3,M.ice,4);
      }
      // The broken reflection heaves at the surface. Keep separate water
      // samples for the long and short ribbons, with a quiet centre.
      for(let j=0;j<m.n(4,3,2);j++){
        const f=m.at(0,0,[1.34,-2.2,-5.31,4.23][j],.19*cos(j));
        const {x,y,z}=f;
        const p=f.moving((t,water)=>[.41*sin(.43*t+j),.065+.73*Math.tanh(((water?.height?.(x,z,t)??y)-y)/.73),0,.074*sin(t*.4+.5*j)]);
        for(let i=0;i<5;i++){
          const d=1.14+.43*cos(j+i*2.11);
          const q=p.at((i-2)*3.11,.039*cos(j*2+i),.64*sin(2.36*i+j),.13*sin(j+1.6*i));
          q.quad([-d,0,0],[-.24,.037,.39],[d,0,.06],[.49,0,-.17],j%2?0x37dbb8:0xa878ee,M.light);
        }
      }
    },
    echo(m){m.floe(5.82,5.15,.85);radome(m.at(0,.7,0),3.12,4.36);},
  });
  record("glacier",[4.66,-.48,4.23,.18],{
    moraine(m){
      m.bank(10.68,6.44,1.89,0x867c77,M.rock);
      for(let j=-3;j<=3;j++){
        const h=4.53+2.67*cos(.8*j);
        m.at(j*2.59,.67,.67*cos(j)).rock(2.42,3.17,h,j%2?0x889ba9:0x84b9d1,j%2?M.rock:M.ice,-.18);
        if(m.mid)m.at(j*2.59-.71,h+.41,.77).rock(1.29,1.63,.88,C.snow,M.snow);
      }
    },
    sled(m){
      const f=m.floe(10.76,6.84,1.19);
      const p=f.at(-1.98,0,1.25,1.16);
      sledge(p,3.3,8.24);
      p.box(0,1.2,-1.22,2.82,.87,4.94,C.orange,M.metal);
      p.at(0,.71,2.21).wheelhouse(3.04,2.84,2.11,C.red);
      p.at(-1.3,2.81,2.36).mast(2.47);
      const a=f.at(6.5,0,-.8);
      a.post(0,0,-.08,8.23,.42,C.steel);
      a.box(0,8.17,0,2.82,.4,.59,C.orange,M.metal);
      for(const x of both)a.at(x*.96,8.71,0).disc(.58,.68,C.iron,M.metal);
      if (m.mid) a.ladder(0,.47,0,7.92);
    },
    cabinCable(m){
      m.silt(-2.61,7.36,6.11,0x4c849c);
      for (const [x,y,z] of [[-6.08,-1.91,-3.22],[-6.1,-2.21,-4.32],[5.41,-.43,4.53],[5.56,-.92,3.34]])
        m.post(x,z,-2.975,y+.08,.28,C.iron);
      m.line([[-6.08,-1.91,-3.22],[-2.81,-1.37,.18],[2.17,-.55,3.49],[5.41,-.43,4.53]],.099,C.iron);
      m.line([[-6.1,-2.21,-4.32],[-2.76,-1.63,-1.28],[2.21,-1.04,2.21],[5.56,-.92,3.34]],.069,C.iron);
      const cab=m.at(-2.01,-2.73,-.12,-.91);
      cab.box(0,.78,0,2.84,1.56,2.74,C.orange,M.paint);
      cab.box(0,1.28,0,2.87,.74,2.76,C.glass,M.glass);
      cab.box(0,1.73,0,3.08,.18,2.94,C.bone,M.metal);
      if(m.mid)for(const x of both) for(const z of both)cab.post(1.38*x,1.32*z,.72,1.77,.117,C.iron);
      if(m.near) cab.at(.16,1.85,.21).ring(.63,.46,.085,C.iron);
    },
    berg(m){
      const f=m.floe(14.98,8.44,1.56);
      for(let i=-2;i<=2;i++){
        const h=13.8-3.12*Math.abs(i);
        const b=f.at(i*4.11,0,1.27*sin(i));
        b.turn([[-.67,4.82,0x277cb4],[.59*h,3.78,0x91cefa,-.64,0],[.85*h,2.95,C.ice,-1.48],
          [h,1.19,C.snow,-2.51]],m.n(8,6,4),M.ice,false);
        if(m.mid)b.line([[0,.19,4.43],[-1.59,.47*h,3.88],[-.46,.63*h,3.34],[-2.38,h,1.11]],.12,C.snow,M.snow);
      }
    },
    echo(m){
      const f=m.floe(6.79,4.41,1);
      const q=f.at(0,0,0,PI*.37);
      sledge(q,2.36,5.45);
      for(let j=-1;j<=1;j++)q.box(0,1.22,j*1.5,2,.97,1.29,j%2?C.orange:C.red,M.paint);
      q.at(-.92,1.74,2).mast(1.83,C.steel,C.orange);
    },
  });
  record("polaris",[4.72,.05,4.63,-.44],{
    radome(m){
      const f=m.floe(10.46,7.7,.77);radome(f,6.32,7.68,0x4b477b);
      for (const s of both){
        const p=f.at(s*7.53,0,0);
        p.post(0,0,0,5.67,.24,C.steel);
        p.at(0,6.09,0).ring(1.35,1.33,.115,C.cyan,M.light);
        p.oval(0,6.07,.04,.47,.47,.47,0xb482ff,M.light);
      }
    },
    crater(m){
      m.crater(10.83,4.54,false);
      m.at(.98,2.62,-.11).rock(3.46,3.32,3.9,0x45425e);
      for(let i=0;i<6;i++)m.at(0,0,0,i*TAU/6).at(0,0,8.73).rock(1.48,1.77,3.77+.93*cos(i),C.ice,M.ice);
    },
    meteorite(m){
      m.silt(-2.44,6.96,6.98,0x438bb2);
      const p=m.at(0,-2.1,0);
      p.rock(4.41,3.14,1.93,0x3e344a,M.metal);
      for (let j=0;j<m.n(10,6,4);j++){
        const q=m.at(0,0,0,j*TAU/m.n(10,6,4));
        q.at(0,-2.36,5.01).rock(.89,1.12,.76,C.ice,M.ice);
        q.line([[.31,-.23,1.57],[0,-.68,2.77],[-.31,-1.44,3.21],[0,-2.29,5.11]],.042,0xaf8bff,M.light);
      }
    },
    spires(m){
      m.floe(14.17,7.51,.85);
      for(let i=-4;i<=4;i++) {
        const p=m.at(i*2.82,0,1.32*cos(i));
        const h=8.21+6.53*Math.abs(cos(i*1.08));
        p.turn([[-.67,2.54,0x316592],[.32*h,1.98,C.ice],[h-.5,.44,0xb2d9f6,.87],[h,.042,C.white,1.02]],5,M.ice,false);
        p.at(.49,h*.46,0,.19).ring(2.14,2.14,.103,i%2?C.cyan:0xb380ff,M.light,true);
        if(m.mid) p.bead(1.01,h,.04,.18,.23,.18,C.snow,M.light);
      }
    },
    echo(m){ m.floe(6.81,4.4,.74);radome(m.at(0,.61,0),3.57,5.64,0x5e449b); },
  });
  function directions(m,h) {
    m.post(0,0,0,h,.17,C.timber,M.wood);
    for(let i=0;i<5;i++){
      const s=i%2?1:-1,c=[C.red,C.gold,C.blue,C.teal,C.orange][i];
      const p=m.at(0,h-.68-.76*i,.17,-s*.2);
      p.box(.58*s,0,0,2.99,.64,.14,c,M.paint);
      p.tri([s*2.069,.52,0],[s*2.74,0,0],[s*2.069,-.52,0],c,M.paint);
      if(m.mid)for(const j of both) {
        const f=p.at(0,0,j*.07,j<0?PI:0);
        f.panel(.48*s*j,0,.017,1.69,.13,C.white);
        f.panel(1.41*s*j,0,.017,.19,.34,C.white);
      }
    }
  }
  record("ushuaia",[4.47,-.43,3.66,.35],{
    penguins(m){
      const f=m.floe(10.82,7.01,1.28);
      for(let i=-2;i<=2;i++)f.at(i*3.06,0,-2.4).rock(2.52,2.16,6.83+1.07*cos(i),C.ice,M.ice);
      for(let i=-4;i<=4;i++) f.at(1.43*i,0,2.4+.88*cos(2*i),.76*cos(i)).penguin(.94+.31*cos(i));
    },
    signpost(m){
      const f=m.floe(10.05,6.94,1.22);
      directions(f.at(2.73,0,1.62),6.93);
      f.at(-2.98,0,-1.12).hut(5.84,5.21,3.31,C.red,C.iron);
      if(m.mid)f.at(-4.15,3.83,-.46).mast(4.03,C.steel,C.orange);
    },
    bubbles(m){
      const f=m.at(0,-1.63,0,-.25);
      m.at(0,0,0,-.25).footing(-1.83,6.43,4.17,0x235380,M.ice);
      f.lean(.138,-.046,p=>{
        p.box(0,-.235,0,9.83,.49,8.41,0x257aac,M.ice);
        for(let i=0;i<m.n(31,16,7);i++){
          const r=.092+.085*(i%3);
          p.oval(4.19*sin(i*2.39),r,3.56*cos(i*1.87),r,r,r,C.snow,M.glass);
        }
      });
    },
    floes(m){
      for(const [x,z,r,h] of [[-8.74,.94,5.19,1.87],[.41,-5.43,4.86,1.12],[8.93,3.39,4.51,2.12]]){
        const f=m.at(x,0,z,.83).floe(r,r*.8,h);
        f.at(0,0,-.63).rock(.66*r,.5*r,h*.93,0xc0e1fc,M.ice);
      }
    },
    echo(m){directions(m.floe(4.19,3.27,.91),5.68);},
  });
})();

(() => {
  "use strict";
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {sin,cos}=Math;

  // T03 · flowing lava, black volcanic sand, glass and sulphur vents.
  function flow(m,n,span) {
    for(let i=0;i<n;i++) {
      const t=i/(n-1), f=m.at(0,0,(.5-t)*span);
      const h=.63+t*5.2;
      for(let j=-2;j<=2;j++){
        const d=f.at(j*3.46,0,.14*cos(i+j));
        const y=h+.31*cos(j*2.7+i*.46);
        d.turn([[-.76,2.07,C.basalt,0,0,.81],[y*.88,1.98,0x563439,0,0,.83],[y,1.93,0x744439,0,0,.83]],m.n(8,6,5),M.rock,false);
      }
      const x=1.38*sin(i*.88);
      const x2=1.38*sin((i+1)*.88);
      const g=span/(n-1);
      const r=.77-.18*cos(i);
      f.quad([x-r,h+.42,g*.54],[x+r,h+.42,g*.54],[x2+r,h+.43,-g*.54],[x2-r,h+.43,-g*.54],0xff5118,M.lava);
      f.quad([x-r,h+.42,g*.54],[x-r*.84,h-1.11,g*.56],[x+r*.84,h-1.11,g*.56],[x+r,h+.42,g*.54],0xf94d12,M.lava);
    }
  }
  function charred(m,h){
    m.turn([[-.29,.43,0x231d21],[h*.36,.29,0x332427,.24],[h,.19,0x44332f,1.43]],m.n(8,6,5),M.wood);
    for(let j=0;j<m.n(8,6,4);j++){
      const p=m.at(1.43,h,0,TAU*j/m.n(8,6,4));
      p.rod([0,0,0],[0,.32,1.2],.113,.086,0x4d3023,M.wood,4);
      p.rod([0,.33,1.18],[0,-.8-.77*sin(j),1.69],.094,.04,0x493122,M.wood,4);
      if(m.mid)p.tri([0,.32,1.2],[.39,-.61,1.44],[0,-1.7,1.78],0x542a20,M.leaf);
    }
  }
  function fumaroles(m,r,n) {
    for(let i=0;i<n;i++){
      const q=m.at(0,0,0,i*TAU/n).at(0,0,r);
      const h=1.67+.55*cos(i);
      q.crater(r*.32,h,"tuff");
      q.post(0,0,h*.53,h*.61,r*.135,0xd18c27,M.lava);
      q.at(0,h*.58,0).plume(2.62+.77*cos(i*2.39),0xebe4d9,.74);
    }
  }
  function glass(m,h) {
    m.turn([[-.56,h*.31,0x162338],[h*.41,h*.27,0x251b3d],[h*.78,h*.17,0x423764,.61],
      [h,.046,0xb6b8eb,1.13]],m.n(7,6,4),M.glass,false);
    if(m.mid)m.line([[0,.35,h*.28],[.28,h*.4,h*.25],[.72,h*.75,h*.16],[1.13,h,0]],.045,0x8e7895,M.metal);
  }
  function woodIdol(m,h) {
    m.turn([[0,.71,C.timber],[.13*h,.52,C.wood],[.57*h,.47,C.timber],[.7*h,.84,C.wood],
      [.88*h,.74,C.wood],[h,.49,C.timber]],m.n(9,7,5),M.wood,false);
    for (const s of both) {
      m.at(.34*s,.77*h,.69).disc(.19,.084,C.cream);
      m.at(.34*s,.76*h,.77).disc(.09,.044,C.black);
    }
    m.box(0,.66*h,.79,.69,.15,.08,C.bone,M.wood);
    if(m.mid) for(const f of [.18,.47,.91])m.post(0,0,f*h,f*h+.22,f>.8?.71:.55,C.red,M.paint);
  }
  function springs(m,color) {
    for(let j=-1;j<=1;j++){
      const q=m.at(3.9*j,-1.78,-1.13*cos(j*2.83));
      q.turn([[-1.2,2.4,C.stone],[.47,2.15,C.sand],[.72,1.85,C.cream],[.52,1.44,color]],m.n(14,9,6),M.rock,false);
      q.post(0,0,.52,.57,1.58,color,M.light);
      for(let k=0;k<m.n(9,5,3);k++) {
        const x=cos(k*2.39),z=sin(k*2.39),d=.097+.038*cos(k);
        q.bead(x,.92+.49*sin(k*.76),z,d,d,d,C.ice,M.glass);
      }
    }
  }

  record("volcano",[4.65,.43,3.98,-.21],{
    lava(m){flow(m,5,8.94);},
    blackSand(m){
      const f=m.bank(11.62,6.59,.98,0x393336);
      for(let j=0;j<4;j++)charred(f.at(-7.31+4.47*j,0,1.32*cos(j*2.39),j*.49),5.91+1.31*cos(j*1.73));
      if(m.mid)for(let i=-3;i<=3;i++)m.at(i*2.63,0,-3.82).rock(2.44,2.14,2.71+1.23*sin(i),C.basalt);
    },
    cracks(m){
      m.footing(-2.37,10.06,10.51,0xd33c16,M.lava);
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
        const p=m.at(i*2.02,-2.27,j*2.13,.14*sin(j+i));
        const h=1.28+.61*cos(i*3+j*.97);
        p.turn([[-.41,1.24,C.rust],[h*.89,1.17,C.basalt],[h,1.08,0x4f434e]],m.n(8,6,5),M.rock,false);
      }
      for(const s of both)m.line([[s*.98,-1.13,-5],[s*1.03,-.57,-1.31],[s*.88,-1.12,2],[s*1.09,-1.46,5.1]],.101,0xff531e,M.lava);
    },
    vents(m){
      const f=m.bank(13.13,11.02,.68,0x756253,M.rock);
      fumaroles(f,7.23,6);
      for (let i=0;i<m.n(16,12,8);i++) {
        const a=i*TAU/m.n(16,12,8);
        m.at(cos(a)*11.61,0,9.43*sin(a),a).rock(2.23,1.83,1.8+.79*sin(3*a),0x896957);
      }
    },
    echo(m){const q=m.bank(6.72,4.87,.85,0x413b40);charred(q,4.92);m.at(2.71,0,.36).rock(2.67,2.48,2.1,C.basalt);},
  });
  record("obsidian",[4.62,-.13,4.37,.55],{
    blackSand(m){
      m.cove(8.35,3.85,1.73,0x392d37,1.68);
      for (let i=-2;i<=2;i++)glass(m.at(i*3.48,.29,-2.93+.47*i*i,.74*i),5.19+2.42*cos(i*2.4));
    },
    obsidian(m){
      for(const s of both)glass(m.at(4.6*s,0,0,-.71*s),10.46);
      m.at(.55,0,-4.42).rock(5.41,3.77,3.44,0x1d1b32,M.glass);
      m.at(.69,6.12,0).arch(3.14,3.85,.89,2.11,0x423951,M.glass);
      if(m.mid)m.at(.31,.09,2.02).crater(3.75,1.24);
    },
    glassRidge(m){
      m.silt(-2.53,7.73,4.94,0x372a4a);
      for(let i=-3;i<=3;i++){
        const q=m.at(i*1.71,-2.34,1.16*sin(i*1.97),.17*i);
        glass(q,1.77+.47*cos(i));
        q.at(.13,0,1.5).rock(.77,1.14,1.23,0x413f62,M.glass);
      }
    },
    lava(m){
      m.at(-2.31,0,-2.44).crater(10.21,4.17);
      for(let i=0;i<5;i++){
        const a=-1.42+.69*i;
        glass(m.at(9.1*sin(a),0,8.71*cos(a),a),4.76+.97*cos(i*2.41));
      }
    },
    echo(m){
      glass(m.at(-1.91,0,.77),6.37);
      glass(m.at(1.92,0,-.34,1.26),4.42);
    },
  });
  record("vanuatu",[3.89,-.46,4.32,.19],{
    huts(m){
      m.bank(10.87,6.87,1.43,0x514438,M.rock);
      for(const s of both)m.at(3.92*s,1.31,-.42,-.33*s).hut(5.91,5.15,3.37,C.wood,C.straw,.36);
      for(const i of [-2,-1,0,1,2])m.at(i*3.92,0,3.57).rock(2.17,2.06,2.06+.71*sin(i*2.84),C.basalt);
    },
    fumaroles(m){
      const f=m.bank(10.56,8.54,.96,0x453c3c,M.rock);
      fumaroles(f,5.68,5);
      if(m.mid)f.jet(.32,4.6);
    },
    chimneys(m){
      m.silt(-2.32,7.37,4.65,0x523939);
      for(let j=-2;j<=2;j++){
        const p=m.at(j*2.22,-2.27,1.79*cos(j*2.4));
        const h=1.72+.35*cos(j);
        p.turn([[-.57,1.09,C.basalt],[.63*h,.64,0x826245],[h,.54,0xc3a571],[h,.34,0xbc4d19],[.94*h,.29,C.black]],m.n(9,7,5),M.rock,false);
        for(let i=0;i<m.n(5,3,1);i++) p.at(.64*cos(i*2.4),.15,.88*sin(i)).rock(.56,.64,.65,C.basalt);
      }
    },
    carving(m){
      const q=m.deck(19.22,10.32,1.92,5,C.oak);
      for(let i=-2;i<=2;i++)woodIdol(q.at(i*3.97,0,3.97),6.67);
      q.box(0,3.34,-3.88,16.76,6.73,.46,C.wood,M.wood);
      q.at(0,6.83,0).roof(20.64,11.13,5.94,C.straw,M.wood,.33);
      if(m.mid)for(const x of both)q.at(x*8.15,0,-.12).rail(1.46,1.44,3,C.oak);
    },
    echo(m){fumaroles(m.bank(5.91,5.21,.88,0x695a4c,M.rock),3.29,3);},
  });
  record("reunion",[4.19,.33,3.76,-.81],{
    seismometer(m){
      const q=m.quay(15.86,8.91,1.2,0x343338);
      q.box(0,2.64,-.77,13.63,5.31,5.86,0x4d4540,M.rock);
      q.box(0,2.71,2.26,12.41,3.32,.23,C.black,M.glass);
      const pts=[];
      for(let i=0,n=m.n(60,40,24);i<=n;i++){
        const x=i/n-.5;
        pts.push([x*11.74,2.66+(1.42-2.67*Math.abs(x))*sin(87*x),2.43]);
      }
      q.line(pts,.075,0xff8a35,M.light);
      q.at(4.18,5.22,-.51).mast(3.78,C.steel,C.orange);
      q.at(-3.81,5.28,-.38).dome(1.77,1.77,1.67,C.snow,C.iron);
    },
    lava(m){
      flow(m.at(-.34,0,-1,-.28),4,7.83);
      if(m.mid)m.at(1.64,.24,4.12).plume(3.53,C.snow,1.31);
    },
    thermal(m){springs(m,0x92e4df);},
    cape(m){
      for(let i=-3;i<=3;i++){
        const h=9+4.73*cos(.66*i);
        const f=m.at(i*3.43,0,.76*cos(i*1.23));
        f.turn([[-.92,4.16,C.basalt],[h*.35,3.74,0x46323d],[h*.47,3.79,0xc56332],
          [h*.52,3.86,0xcb7839],[h*.87,3.58,0x673a2f],[h,3.25,0x874125]],m.n(8,6,5),M.rock,false);
        const p=f.at(0,0,4.23);
        p.rock(1.92,1.28,1.72,C.basalt);
        if(m.mid && i%2) p.at(0,.06,.24).spray(2.93,C.snow,1.13);
      }
    },
    echo(m){m.crater(5.61,3.43);m.at(0,1.98,0).plume(2.74);},
  });
})();

(() => {
  "use strict";
  const {record,M,C,TAU,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI,sin,cos}=Math;
  function gondola(f,l,c) {
    const b=f.float(l,1.57,.32);
    b.hull(l,1.57,.51,0x151b27,.43,C.timber);
    for(const s of both) {
      b.rod([0,.31,s*l*.41],[0,1.66,s*l*.55],.15,.064,C.iron,M.metal,6,true);
      for(const j of both)b.post(j*.61,s*.14*l,.49,2.1,.048,C.gold);
      b.box(0,.83,s*l*.14,1.33,.75,.19,C.red,M.fabric);
    }
    for(let i=0;i<7;i++) b.box(0,2.18+.072*cos(i*.84),l*.044*(i-3),1.81,.16,l*.049,i%2?C.bone:c,M.fabric);
    if(b.mid) {
      for(let i=0;i<5;i++)b.box(0,1.08+i*.105,l*.504+.061*i,.091,.063,.45,C.steel,M.metal);
      b.rod([-.73,.74,-l*.28],[-1.42,.09,-l*.44],.057,.072,C.oak,M.wood,5);
    }
    f.cleat(b,-l*.58,.64,-1.06);
  }
  function tulips(m,w,c,i) {
    const n=m.n(18,10,6);
    m.box(0,.12,0,w,.31,.89,0x52722b,M.leaf);
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),h=.67+.13*cos(i+j*3.47);
      if(m.mid)m.post(x,0,.13,h,.038,C.leaf,M.leaf);
      m.turn([[h-.31,.092,c,x],[h-.14,.28,c,x],[h,.255,tint(c,1.12),x]],m.n(6,5,4),M.leaf);
    }
  }
  function dyke(m) {
    const f=m.bank(11.13,7.44,2.32,0x899f42,M.rock);
    f.at(0,0,-1).house(5.54,4.52,4.29,0xc45e39,C.iron,C.pine);
    m.box(0,1.1,5.91,13.43,2.71,1.54,C.stone,M.rock);
    for(const x of [-5.3,-1.7,1.7,5.3])m.post(x,6.65,-.94,3.54,.23,C.timber,M.wood);
    if(m.mid)m.at(0,2.44,6.43).rail(11.34,.96,8);
  }
  function stepped(m,w,d,h,c) {
    m.house(w,d,h,c,null,0x246145);
    for(let i=0;i<3;i++){
      const width=w*(.71-.2*i);
      m.box(0,h+.46+i*.64,0,width,.75,d,c,M.rock);
      m.box(0,h+.87+i*.64,0,width+.18,.17,d+.19,C.bone,M.rock);
    }
    for (const s of both)m.at(0,h+.72,d*.5*s,s<0?PI:0).disc(w*.083,.053,C.glass,M.glass);
  }
  function indigo(m,w,d,h) {
    m.house(w,d,h,0xf5ebd7,null,0x1767b8);
    const q=m.at(0,h*.47,d*.5);
    q.box(0,0,.53,w,.21,1.24,C.bone,M.rock);
    q.at(0,.08,1.11).rail(w-.04,.91,Math.round(w/.73),C.blue);
    for(const s of both)q.box(s*w*.47,.45,.58,.094,.92,1.1,0x1767b8,M.wood);
  }
  function pontoon(m,w) {
    for(let i=-2;i<=2;i++){
      const f=m.at(i*w*.19,0,0);
      f.turn([[-.86,1.61,C.iron,0,0,2.05],[.88,1.62,0x376f7d,0,0,2.15]],m.n(10,8,6),M.metal);
    }
    m.box(0,.99,0,w,.29,6.28,C.oak,M.wood);
    for(const s of both)m.at(0,1.14,2.91*s).rail(w-.68,1.14,8,C.bone);
    m.post(0,0,.88,2.27,1.96,C.rust);
    m.post(0,0,2.21,2.64,1.63,C.gold);
  }
  function tiles(m,w,h,c) {
    m.house(w,5.61,h,c,C.rust,C.blue);
    const n=m.n(11,7,4);
    for(const s of both){
      const p=m.at(0,0,s*2.83,s<0?PI:0);
      for(const y of [.51,h*.5,h-.36])for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5),d=w/n*.47;
        p.panel(x,y,.027,2*d,.61,i%2?C.bone:0x357dc3);
        if(m.mid){
          const col=i%2?C.blue:C.bone;
          p.tri([x-d,y,.041],[x,y+.259,.041],[x+d,y,.041],col);
          p.tri([x-d,y,.042],[x,y-.259,.042],[x+d,y,.042],col);
        }
      }
    }
  }
  record("harbor",[3.16,.19,2.64,-.71],{
    arcades(m){
      const p=m.quay(18.14,8.52,1.06,0xceb492);
      for (const s of both) p.at(0,0,3.29*s).arcade(4,16.86,4.71,1.12,0xe29d4f);
      p.at(0,5.03,0).house(17.16,7.91,3.17,0xe4ac61,null,0x235f57);
      for(let i=-2;i<=2;i++) {
        p.at(i*4.2,.53,3.96).ring(.223,.262,.064,C.iron);
        if(m.mid)p.at(4.21*i,.56,3.81).disc(.11,.18,C.iron,M.metal);
      }
      if(m.near)p.at(0,8.34,3.76).rail(16.74,.81,21,0xb46731);
    },
    gondolas(m){
      for(let i=-1;i<=1;i++)gondola(m.at(4.31*i,0,1.49*cos(i*2),.36*i),10.39,[C.blue,C.red,C.teal][i+1]);
    },
    bell(m){
      m.silt(-2.44,6.82,5.94,0x957457);
      for(const s of both)m.post(s*1.72,0,-2.87,-.25,.18,C.timber,M.wood);
      m.box(0,-.26,0,4.07,.26,.38,C.timber,M.wood);
      m.post(0,0,-.79,-.29,.116,C.iron);
      m.at(0,-2.25,0).bell(1.81,0xd4a446);
      m.at(0,-2.52,0).rock(5.08,4.31,.19,C.stone,M.bed);
      if(m.mid)for(const s of both)m.at(2.94*s,-2.47,.54).grass(1.34,C.moss);
    },
    clock(m){
      const q=m.bank(13.78,10.94,1.23,0xe9c389,M.rock);
      const t=q.at(0,0,-2.31);
      t.house(9.43,8.54,8.71,0xf1d6ac,null,C.blue);
      t.box(0,8.91,0,9.98,.23,9.11,C.rust,M.rock);
      const tower=t.at(0,8.84,0);
      tower.box(0,2.51,0,5.79,5.17,5.79,0xd99051,M.rock);
      tower.box(0,5.13,0,6.12,.34,6.12,C.bone,M.rock);
      tower.at(0,5.48,0).roof(6.39,6.38,1.51,C.rust,M.rock,.24);
      for(let j=0;j<4;j++){
        const face=tower.at(0,0,0,j*PI*.5).at(0,2.71,2.94);
        face.clock(1.77,C.bone,C.navy,11,54);
        if(m.mid)for(const e of both)face.box(e*2.41,-.09,.044,.23,4.71,.19,C.cream,M.rock);
      }
      // Fan-shaped paving projects the front door's axis across the
      // semicircular piazza. A deep blue portal remains at distant LOD.
      const n=m.n(26,16,8);
      const radial=(j,r,y)=>[r*sin(j*PI/n-PI*.5),y,r*cos(j*PI/n-PI*.5)];
      for(let j=0;j<n;j++){
        q.tri([0,.034,0],radial(j,8.44,.034),radial(j+1,8.44,.034),
          j%2?0xd4ba96:0xd9c4a4,M.rock);
        for(const r of m.near?[5.81,7.53]:[7.53])
          q.quad(radial(j,r,.052),radial(j,r+.16,.052),radial(j+1,r+.16,.052),
            radial(j+1,r,.052),C.cream,M.rock);
      }
      for(const s of both){
        const f=t.at(0,0,s*4.27,s<0?PI:0);
        f.box(0,1.31,.184,1.63,2.61,.39,0x184678,M.wood);
        f.at(0,2.53,.367).disc(.81,.057,0x22588a,M.wood);
        f.at(0,2.47,.33).arch(.84,.9,.20,.26,C.bone);
        for(const e of both)f.box(.94*e,1.24,.33,.2,2.48,.26,C.bone,M.rock);
        if(m.mid){
          f.box(0,1.39,.422,.073,2.71,.053,C.steel,M.metal);
          for(const e of both)f.at(e*.133,1.38,.43).disc(.092,.082,C.gold,M.metal);
        }
      }
      q.at(0,.039,4.51).stairs(3,3.54,.48,2.23,C.bone);
      for(let j=-3;j<=3;j++){
        const a=j*.45,p=q.at(0,0,0,a).at(0,0,8.12);
        p.post(0,0,0,.76,.23,C.stone,M.rock);
        if (m.mid)p.at(0,.74,0).oval(0,.28,0,.51,.51,.51,C.bone,M.rock);
      }
      for(const s of both)q.at(s*7.33,0,.67).pine(7.51,0x22634a);
    },
    echo(m){gondola(m.at(0,0,0,1.13),8.04,C.red);},
  });
  record("mills",[3.49,.42,3.12,-.33],{
    tulips(m){
      const q=m.bank(10.74,7.33,1.12,0x57822e,M.rock);
      for(let j=-3;j<=3;j++)tulips(q.at(0,0,j*1.16),13.1-1.11*Math.abs(j),[C.red,C.gold,C.pink,C.bone,0x983590,C.red,C.gold][j+3],j);
      if(m.mid)q.at(0,0,-4.47).rail(9.94,1.06,8,C.white);
    },
    dyke(m){dyke(m);},
    paddles(m){
      m.silt(-1.98,5.68,6.17,0x72654a);
      const q=m.at(0,-1.32,0,.63);
      q.at(0,0,0,PI*.5).lean(PI*.5,0,p=>p.ring(3.21,3.21,.22,C.timber,M.wood));
      for(let i=0;i<12;i++){
        const f=q.at(0,0,0,TAU*i/12);
        f.rod([0,0,0],[0,0,3.2],.109,.109,C.oak,M.wood,4);
        f.box(0,0,3.54,.84,1.51,.19,C.wood,M.wood);
      }
      q.post(0,0,-1.44,.87,.49,C.iron);
      if(m.mid)q.at(0,.71,0).ring(.67,.67,.092,C.iron,M.metal,true);
    },
    sluice(m){
      for(const s of both) {
        const q=m.at(7.47*s,0,0);
        q.quay(4.07,12.42,3.32,0xa65838);
        q.at(0,3.21,0).hut(3.56,4.18,2.77,C.bone,C.iron,.92);
        m.at(s*2.84,0,.57,-s*.21).box(0,1.65,0,5.91,4.97,.82,C.timber,M.wood);
        m.at(s*2.84,0,.57,-s*.21).box(0,3.99,0,6.21,.51,1.07,C.bone,M.wood);
        if (m.mid)m.at(s*2.84,2.59,1.18).ring(1.13,1.13,.087,C.red);
      }
      m.box(0,4.07,-2.68,15.77,.32,1.43,C.wood,M.wood);
      m.at(0,4.22,-2.02).rail(15.38,1.12,12);
    },
    echo(m){const q=m.bank(6.32,3.76,.92,0x77a039);for(let i=-1;i<=1;i++)tulips(q.at(0,0,i),8.2,i?C.red:C.pink,i);},
  });
  record("mykonos",[3.54,-.48,2.79,.27],{
    walls(m){
      const q=m.quay(17.73,8.06,1.14,C.bone);
      for(let i=-1;i<=1;i++)indigo(q.at(i*5.61,0,-.46+.47*sin(i)),5.54,4.42,i?5.84:8.81);
      for(const x of both)q.at(x*7.64,0,3.04).grass(1.93,0x497a3c);
    },
    arcades(m){
      const q=m.quay(18.72,9.43,1.37,C.bone);
      for(const s of both) q.at(0,0,s*3.49).arcade(5,17.51,4.36,1.44,C.white);
      q.box(0,4.74,0,18.64,.52,8.62,C.white,M.rock);
      q.at(-3.74,5.01,.35).dome(3.41,3.04,2.99,C.blue,null,M.paint);
      if(m.mid)q.at(4.61,5,3.21).rail(8.13,1.22,7,C.blue);
    },
    tiles(m){
      m.silt(-1.53,7.47,6.94,0x9ca49a);
      m.at(0,-1.47,0,.32).tiles(10.58,8.02,14,10,C.blue,C.bone);
      for (const s of both)for(let i=-1;i<=1;i++)m.at(4.56*s,-1.33,i*3.21).rock(.94,1.03,.82,C.sand);
    },
    mill(m){
      const q=m.bank(11.61,8.61,1.01,0xd2bd9e);
      q.turn([[0,3.51,C.bone],[8.93,2.62,C.white],[9.24,2.77,C.straw],[12.68,.17,C.straw]],m.n(16,11,8),M.matte);
      q.rod([0,7.73,1.96],[0,7.73,4.43],.24,.23,C.timber,M.wood,7,true);
      const f=q.at(0,7.73,4.04).moving(t=>[0,0,0,0,0,.24*t]);
      for(let j=0;j<12;j++){
        const p=(u,r,z)=>[r*cos((j+u)*TAU/12),r*sin((j+u)*TAU/12),z];
        f.rod([0,0,0],p(0,6.77,0),.087,.053,C.wood,M.wood,4);
        f.tri(p(0,1.47,0),p(0,6.61,0),p(.81,5.92,-.23),C.white,M.fabric);
        if(m.mid)f.rod(p(0,6.77,0),p(1,6.77,0),.036,.036,C.timber,M.wood,4);
      }
      q.panel(0,1.94,3.52,1.64,3.79,C.blue,M.wood);
    },
    echo(m){indigo(m.quay(8.73,6.54,1.14,C.bone),7.15,4.37,5.02);},
  });
  record("curacao",[2.98,.31,3.43,-.22],{
    facades(m){
      const p=m.quay(17.83,6.92,1.19,C.bone);
      for(let i=-1;i<=1;i++)stepped(p.at(i*5.68,0,.21*i),5.58,5.14,i?5.3:7.23,[0xb53442,0xf6a72f,0x319fa2][i+1]);
    },
    pontoon(m){
      pontoon(m.at(0,0,0,-.24),18.62);
      m.at(0,2.59,0).hut(4.69,3.84,2.36,C.teal,C.rust);
    },
    chain(m){
      m.silt(-2.28,7.56,4.53,0x9c6d45);
      m.at(-4.37,-1.03,0,.24).lean(0,-1.57,p=>p.chain(m.n(11,9,7),m.n(.59,.71,.89),0xcd854e));
      for(const s of both)m.at(4.93*s,-2.21,.27).rock(1.81,1.33,1.38,C.stone);
    },
    harbor(m){
      const q=m.quay(24.4,9.3,1.21,C.concrete);
      for(let i=-2;i<=2;i++)
        stepped(q.at(i*4.46,0,.52*sin(i)),4.36,5.03,7.32+2.32*cos(i*2),[0xe2815f,C.teal,0xf0af32,C.pink,0x81b6e3][i+2]);
      if(m.mid)for(const s of both)q.at(9.31*s,0,3.71).palm(6.6,0x6da541,s*.35);
    },
    echo(m){pontoon(m.at(0,0,0,.14),10.74);m.at(0,2.54,0).mast(3.84,C.iron,C.teal);},
  });
  record("lisbon",[3.77,-.27,3.41,.63],{
    tiles(m){
      const p=m.quay(17.93,8.35,1.11,0xdfc19f);
      for(const s of both)tiles(p.at(s*4.29,0,s*.54),8.28,7.63+s*.29,s>0?0xf8e4ba:0xa8d4e4);
      if(m.mid)p.at(0,0,3.78).tree(4.24,0xab72c4);
    },
    dinghy(m){
      const q=m.at(0,0,-4.33).quay(14.03,5.01,1.39,C.stone);
      q.at(0,0,-.27).rail(12.32,1.24,9,C.iron);
      m.at(-3.62,-.52,2.51).stairs(10,4.66,1.97,4.46,C.stone);
      const f=m.at(.86,0,4.77,-1.12),b=f.float(7.07,2.23,.42);
      b.hull(7.07,2.23,.65,0x175c88,.47,C.wood);
      for(let i=-1;i<=1;i++)b.box(0,.77,i*1.16,1.81,.11,.41,C.oak,M.wood);
      f.cleat(b,-4.32,.81,1.45);
    },
    azulejo(m){
      m.at(0,0,0,.17).footing(-.77,9.92,8.26,0x53809a);
      const q=m.at(0,-.51,0,.17);
      q.tiles(10.45,8.73,15,12,C.bone,0x1d63ae);
      q.at(0,.12,0).ring(3.54,3.54,.167,C.cream,M.rock,true);
      q.box(0,.12,.19,.33,.23,4.91,C.blue,M.rock);
      q.box(0,.12,-1.32,3.42,.27,.39,C.blue,M.rock);
      for(const s of both)q.line([[0,.12,2.59],[1.68*s,.12,2.23],[2.5*s,.12,1.31]],.23,C.blue,M.rock);
      if(m.mid)q.at(0,.15,-2.63).ring(.43,.43,.134,C.blue,M.rock,true);
    },
    ferry(m){
      const q=m.at(0,0,-9.41).quay(20.24,5.71,1.37,0xb99872);
      for(let j=-1;j<=1;j++)q.at(j*6.66,0,0).house(6.52,4.74,j?7.46:9.39,j?0xebc99e:0xf9dfaa,C.rust,C.teal);
      const b=m.at(0,0,3.75).orbit(5.81,23.8,-1.41,10.72,3.47,.74);
      b.ferry(10.72,3.47,C.orange);b.wake(10.72,3.47,2.79);
    },
    echo(m){tiles(m.quay(8.88,6.44,.84),7.62,4.32,C.cream);},
  });
})();

(() => {
  "use strict";
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {cos,sin,PI}=Math;

  // T05 · a set of whole spans. The abutments and the road grade belong
  // together and every vehicle rests on its own road surface.
  function deck(m,w,y0,y1,d) {
    const grade=Math.atan2(y1-y0,w),length=Math.hypot(w,y1-y0);
    const f=m.at(0,(y0+y1)*.5,0);
    f.lean(0,grade,p=>{
      p.box(0,-.43,0,length,.81,d,C.concrete,M.rock);
      p.box(0,-.044,0,length,.089,d*.97,C.iron,M.rock);
      for(const s of both) p.box(0,.27,s*d*.48,length,.54,.24,C.steel,M.metal);
      const n=m.n(9,6,3);
      for(let i=0;i<n;i++)p.box(length*((i+.5)/n-.5),.016,0,length*.47/n,.029,.126,C.white);
    });
    for(const s of both) {
      const h=(s<0?y0:y1)-.67;
      m.box(s*(w*.5-.72),h*.5-.47,0,1.51,h+.94,d+.12,C.concrete,M.rock);
      if(m.mid) m.box(s*(w*.5-.72),h-.37,0,1.94,.74,d+.37,0xd7d0bc,M.rock);
    }
    return {f,grade};
  }
  function busRamp(m,low,high,c,vehicle=true){
    const {f,grade}=deck(m,19.1,low,high,6.54);
    f.lean(0,grade,p=>{
      if(vehicle)p.at(-.94,0,1.28,PI*.5).car(c,true);
      if(m.mid)p.at(3.21,0,-1.31,-PI*.5).car(C.bone);
      for(const s of both){
        p.at(s*8.14,0,-2.94).post(0,0,0,3.83,.085,C.iron);
        p.box(s*8.14,3.93,-2.51,.19,.12,1.13,C.lamp,M.light);
      }
    });
  }
  function suspension(m,w,h,c) {
    const {f}=deck(m,w,h*.32,h*.32,3.83);
    for(const s of both) {
      const x=w*.31*s;
      for(const t of both)m.post(x,2.1*t,-.88,h,.31,c,M.metal,.21);
      m.box(x,h*.83,0,.64,.65,4.4,c,M.metal);
    }
    for(const side of both) {
      const steps=m.n(18,12,8),z=2.1*side;
      const p=i=>{
        const u=(i/steps-.5)*2;
        return [u*w*.31,h*(.45+.53*u*u),z];
      };
      for(let i=0;i<steps;i++){
        m.rod(p(i),p(i+1),.093,.092,C.iron,M.metal,4);
        const [x,y]=p(i);
        m.post(x,z,h*.32,y,.041,c);
      }
      for(const s of both)m.rod([s*w*.31,h*.98,z],[s*w*.49,h*.32,z],.081,.073,C.iron,M.metal,4);
    }
    if(m.near)f.at(0,0,0,PI*.5).car(C.bone);
  }
  function poles(m,c) {
    m.silt(-2.59,7.44,6.18,0x536861);
    for(let i=-1;i<=1;i++) {
      const points=[];
      for(let j=0;j<=8;j++){
        const t=j/8;
        points.push([10.71*(t-.5),-1.42+.86*sin(8*t+i*2.39),i*1.77+1.26*sin(5*t+i)]);
      }
      m.line(points,.128,i?c:C.steel,M.metal,m.n(9,6,4));
      for(const k of both)m.post(5.36*k,points[k<0?0:8][2],-2.83,-.47,.36,C.concrete,M.rock);
    }
  }
  function elevated(m,w,h) {
    const p=deck(m,w,h,h,4.47).f;
    p.at(0,0,0,PI*.5).railBed(w,1.56);
    for(const x of both){
      p.post(x*w*.38,1.87,0,5.64,.15,C.iron);
      p.box(x*w*.38,5.59,.41,.13,.16,3.42,C.iron,M.metal);
    }
    p.line([[-w*.38,5.57,-.16],[0,5.16,-.16],[w*.38,5.57,-.16]],.052,C.steel);
  }
  function moose(m){
    for(const s of both)for(const e of both){
      const x=.29*s,z=e*.76;
      m.rod([x,.07,z+.13],[x,1.44,z],.078,.17,C.timber,M.wood,5);
      m.box(x,.076,z+.16,.17,.15,.23,C.black);
    }
    m.oval(0,1.51,0,.56,.63,1.41,0x71442d,M.wood);
    m.rod([0,1.43,.89],[0,2.24,1.36],.37,.27,0x69402d,M.wood,7);
    m.oval(0,2.22,1.68,.37,.45,.69,0x75452e,M.wood);
    m.oval(0,2.07,2.19,.28,.26,.23,C.iron);
    for(const s of both){
      m.rod([s*.21,2.51,1.42],[s*1.04,2.86,1.1],.094,.12,C.oak,M.wood,5);
      for(let i=0;i<m.n(5,4,3);i++)m.rod([s*(.47+i*.13),2.62+i*.052,1.33-i*.06],
        [s*(.49+i*.21),3.22+i*.064,1.08-i*.071],.087,.026,C.cream,M.wood,4);
      m.bead(.31*s,2.31,1.83,.064,.064,.064,C.black);
    }
  }
  function bollards(m,w) {
    const p=m.quay(w,6.04,1.73,C.concrete);
    for (let i=-1;i<=1;i++){
      const b=p.at(i*w*.34,0,1.13);
      b.post(0,0,0,1.52,.43,C.iron);
      b.post(0,0,1.36,1.73,.62,C.gold);
      if(m.mid)b.at(0,.64,0).ring(.52,.52,.161,C.cream,M.fabric,true);
      if (i<1)p.line([[i*w*.34,1,1.12],[(i+.5)*w*.34,.44,1.36],[(i+1)*w*.34,1,1.12]],.109,C.cream,M.fabric);
    }
    if(m.mid)p.at(0,0,-1.44).rail(w*.83,1.09,12,C.steel);
  }
  record("bridges",[3.48,.21,4.16,-.36],{
    busRamp(m){busRamp(m,3.21,6.41,C.orange);},
    suspension(m){suspension(m,20.62,12.41,C.red);},
    cables(m){poles(m,C.rust);},
    viaduct(m){
      const q=m.quay(25.46,7.88,1.24);
      q.at(0,0,0).arcade(4,23.88,5.13,5.16,C.concrete);
      const p=q.at(0,5.64,0);
      p.box(0,-.17,0,25.41,.4,5.93,C.iron,M.rock);
      p.at(0,0,2.83).rail(24.61,1.13,14);
      p.at(-4,0,.36,PI/2).car(C.gold,true);
      if(m.mid)p.at(6.39,.018,.27,-PI/2).car(C.red);
      for(const s of both)m.at(10.21*s,0,3.31).tree(6.92,0xb4421e);
    },
    echo(m){suspension(m,12.24,6.55,0xad4c3a);},
  });
  record("express",[3.87,-.27,4.26,.62],{
    rails(m){elevated(m,18.42,4.23);},
    station(m){
      const p=m.deck(19.15,10.75,2.84,5,C.steel);
      p.at(0,0,-1.02).house(15.73,6.21,5.26,0x7d4839,C.iron,C.steel);
      p.at(0,5.44,2.33).clock(1.76);
      for(const s of both)p.at(s*5.91,2.68,2.24).panel(0,0,.12,2.71,1.53,0xfcbb38,M.light);
      p.at(0,0,4.56,PI*.5).railBed(18.9,1.17);
      if(m.mid) p.ladder(-7.44,5.44,-3.72,.02);
    },
    sleepers(m){
      m.at(0,0,0,-.31).silt(-2.52,5.26,7.56,0x4b5943);
      const p=m.at(0,-2.48,0,-.31);
      p.box(0,-.21,0,6.13,.42,12.54,C.stone,M.rock);
      for(const s of both)p.at(s*1.54,0,0).railBed(12.54,1.74,C.rust);
      for (let j=-2;j<=2;j++)p.at(3.41,.16,j*2.18).grass(1.31,0x386f59);
    },
    semaphore(m){
      elevated(m,24.51,5.53);
      for(const s of both){
        const p=m.at(6.72*s,5.49,2.61);
        p.signal(4.63,s<0);
        p.box(0,2.62,0,.97,.19,.78,C.steel,M.metal);
        if(m.mid)p.at(.11,-1.72,-.16).ladder(0,.13,.32,4.36);
      }
      if(m.mid)m.at(-9.24,0,-4.41).bank(5.1,4.61,.91,0x895032).tree(10.97,0xe37521);
    },
    echo(m){const q=m.deck(11.76,3.64,1.79,3);q.at(0,0,0,PI*.5).railBed(11.48,1.43);},
  });
  record("kobe",[4.09,.51,3.72,-.41],{
    busRamp(m){busRamp(m.at(0,0,0,.41),5.97,2.13,0x2167a2);},
    office(m){
      const p=m.quay(17.39,10.21,1.21,C.steel);
      for(const i of [-1,0,1]){
        const h=i?7.54:10.91,q=p.at(i*5.74,0,1.19*cos(i*2.43));
        const floors=i?3:5;
        q.box(0,h*.5,0,5.28,h,6.96,i?C.glass:0x155270,M.glass);
        for(let j=0;j<=floors;j++)q.box(0,h*j/floors,0,5.52,.27,7.14,C.bone,M.metal);
        q.box(0,h+.25,0,4.9,.45,6.61,0x335361,M.metal);
        if(m.mid)for(const s of both){
          const f=q.at(0,0,3.48*s,s<0?PI:0);
          for(const k of both)q.post(s*2.56,k*3.47,0,h,.138,C.bone);
          for(let k=-1;k<=1;k++)f.box(k*1.29,h*.5,.014,.091,h,.124,C.iron,M.metal);
          for(let j=0;j<floors;j++){
            const x=1.29*(((j*j+4*j+2*i+6)%4)-1.5);
            f.panel(x,h*(j+.5)/floors,.033,1.17,h/floors-.36,(j+i)%2?0xa9d3e2:0xecba75,M.paint);
          }
          if(!i) f.box(0,h/floors,.21,4.27,.18,.61,0xa33021,M.metal);
        }
      }
      if(m.mid)for(const s of both)p.at(5.72*s,0,3.36).tree(4.69,0xbf3926);
    },
    zebra(m){
      m.at(0,0,0,-.39).footing(-2.57,8.67,10.61,0x424945);
      const q=m.at(0,-2.36,0,-.39);
      q.box(0,-.19,0,9.33,.44,11.44,C.iron,M.rock);
      for(let i=-4;i<=4;i++)q.box(i,.046,0,.6,.03,4.83,C.bone);
      for(const s of both){
        q.box(s*4.43,.39,0,.54,.74,11.63,C.stone,M.rock);
        q.at(s*2.38,.043,s*3.06,s<0?PI:0).car(s>0?C.red:C.blue);
      }
    },
    plaza(m){
      const p=m.bank(13.71,10.86,1.84,C.concrete,M.rock);
      const ring=p.at(0,.02,-1.34);
      for(let i=0;i<8;i++){
        const q=ring.at(0,0,0,TAU*i/8);
        q.line([[0,0,3.94],[0,5.38,1.37],[0,9.4,2.33]],.226,C.red);
        q.rod([0,0,3.94],[.97,5.38,.97],.087,.087,C.red,M.metal,5);
      }
      ring.post(0,0,9.26,10.46,2.96,C.bone);
      ring.post(0,0,10.36,10.93,2.63,C.red);
      for(const s of both)p.at(7.21*s,0,2.21).tree(6.95,0xcb3621);
    },
    echo(m){const {f}=deck(m,12.41,2.69,2.69,4.69);
      f.at(-.46,0,.32,PI*.5).car(C.blue,true);
      if(m.mid)f.at(0,0,2.14).rail(11.98,1.12,8);},
  });
  record("yokohama",[2.94,-.34,3.62,.44],{
    terminal(m){
      const q=m.quay(17.41,10.66,1.52,C.iron);
      q.box(0,2.45,0,14.58,4.92,7.84,C.glass,M.glass);
      for(let i=-3;i<=3;i++){
        const f=q.at(0,4.76,-3.4,.225*i);
        const h=4.18-.53*Math.abs(i);
        f.rod([0,0,0],[0,h,10.7],.19,.13,C.bone,M.metal,5);
        f.tri([0,.14,0],[-1.28,h,10.62],[1.28,h,10.62],i%2?C.steel:C.bone,M.metal);
        if(m.mid)f.rod([0,0,6.74],[0,h*.83,8.94],.106,.094,C.steel,M.metal,4);
      }
      q.at(0,2.74,4.1).ring(1.72,1.74,.23,C.gold);
      if(m.near)q.at(-5.23,0,4.92).rail(4.37,1.14,5);
    },
    mooring(m){bollards(m,18.11);},
    chains(m){
      m.silt(-2.25,7.12,7.37,0x65614d);
      for(const s of both){
        m.at(s*2.33,-1.43,-4.46,.17*s).lean(PI*.5,0,p=>p.chain(m.n(12,9,7),m.n(.58,.73,.92),C.steel));
        m.at(s*2.44,-2.1,-4).rock(2.1,1.89,1.67,C.stone);
        m.at(s*3.59,-2.12,3.1).rock(1.67,1.59,1.14,C.stone);
      }
    },
    liner(m){
      const q=m.at(0,0,0,1.32), b=q.float(28.6,7.73,1.62);
      b.hull(28.6,7.73,3.88,C.navy,1.68,C.oak);
      for(let j=0;j<3;j++){
        const d=19.82-2.54*j,w=6.91-.69*j,y=3.98+1.94*j;
        b.box(0,y+.87,-1.91,w,1.84,d,C.bone,M.paint);
        for(const s of both)b.at(s*w*.5,y,-1.91,s*PI*.5).face(d,1.81,9-j,1,C.glass,C.white);
      }
      b.at(0,9.69,2.64).wheelhouse(6.11,4.67,1.78,C.bone);
      b.post(0,-4.48,9.71,12.31,1.51,C.red);
      b.post(0,-4.48,12.27,12.95,1.52,C.iron);
      b.at(.24,11.51,2.61).mast(3.09);
      q.cleat(b,-14.53,4.43,-4.64);
    },
    echo(m){bollards(m,10.41);},
  });
  record("stockholm",[3.31,.29,2.12,-.36],{
    moose(m){
      const q=m.bank(10.48,6.38,1.31,0x738e48,M.rock);
      for(const [x,h] of [[-6.44,6.91],[-3.61,8.86],[2.51,7.54],[5.94,8.31]])q.at(x,0,-.97).pine(h);
      moose(q.at(-.21,0,2.14,-1.16));
      if(m.mid)for(const x of [-4,3,5])q.at(x,0,2.23).grass(1.04);
    },
    mansards(m){
      const p=m.quay(18.23,8.63,1.12,C.stone);
      for(let i=-1;i<=1;i++){
        const q=p.at(i*5.96,0,.35*i),h=i===0?8.23:7.13;
        q.house(5.84,6.73,h,[0xd2923e,0xc55837,0xf6da85][i+1],null,0x334337);
        q.at(0,h+.17,0).roof(6.1,6.89,3.12,C.iron,M.metal,.51);
        q.box(0,h+.96,2.98,2.34,1.59,1.44,C.steel,M.metal);
        q.panel(0,h+1.04,3.72,1.26,1.05,C.glass,M.glass);
      }
    },
    piles(m){
      m.silt(-2.47,7.13,5.84,0x49584b);
      for (const s of both)for(let i=-2;i<=2;i++){
        const f=m.at(i*2.34,0,s*2.52);
        f.post(0,0,-2.91,-.56+.31*cos(i+s*.46),.36,C.timber,M.wood,.27);
        if(m.mid)f.at(0,-1.73,0).ring(.37,.37,.096,C.rust,M.metal,true);
        if(m.near)f.at(0,-2.53,0).grass(1.07);
      }
    },
    busRamp(m){
      const {f}=deck(m,26.22,9.74,9.74,6.84);
      f.at(-1.83,.003,1.41,PI*.5).car(C.red,true);
      f.at(4.27,.003,-1.37,-PI*.5).car(C.gold);
      for(const s of both)f.at(0,-.03,s*3.24).rail(25.83,1.23,16,C.iron);
      const b=m.orbit(5.34,27.73,.9,10.93,3.69,.67);
      b.ferry(10.93,3.69,C.blue);b.wake(10.93,3.69,2.6);
    },
    echo(m){
      const p=m.quay(9.63,6.88,1.12,C.stone);
      p.house(7.46,5.36,3.61,0xe09743,C.iron,0x196651);
      p.box(1.07,4.17,2.47,2.03,1.24,1.18,C.iron,M.metal);
      p.panel(1.07,4.27,3.09,1.33,.83,C.glass,M.glass);
    },
  });
})();
