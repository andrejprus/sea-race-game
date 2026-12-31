(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,mix,tint,palm,forms:{orb}}=k;
  const {atlas,both,adult,arch,face,ledge,windowBay,relief,flag,ashlar,brick,tile,rubble,stucco,turf,reeds,spruce}=k.shore;
  const {sin,cos,PI,abs}=Math;
  const ivory=0xffeed2,linen=0xefe4c5,gold=0xffc64a,brass=0xb27128,rust=0xa4351d,scarlet=0xe83e24;
  const iron=0x213a3f,teal=0x06746c,jade=0x19ab88,blue=0x216783,glass=0x13394c,oak=0x70412a,cedar=0xab5e32;
  const sand=0xe7bd89,umber=0x695447,chalk=0xffdda8,clay=0xac6344,patina=0x357377;
  const rod=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const circle=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));

  // The wheel is a continuous cast rim, ten wooden handles, stepped boss
  // and a brass indicator fixed to one spoke. The axle points into the lock.
  function helm(m,r,large){
    const n=large?40:23,section=large?9:5;
    const ring=circle(n,a=>circle(section,b=>{
      const w=r*(1+.085*cos(b));
      return [w*cos(a),w*sin(a),r*.104*sin(b),mix(brass,gold,.49+.47*sin(b))];
    }));
    m.skin([...ring,ring[0]],M.paint);
    for(let i=0;i<10;i++){
      const a=i*TAU/10,x=r*cos(a),y=r*sin(a);
      const at=(s,z=0)=>[x*s,y*s,z*r];
      m.rod(at(.15),at(.98),r*.057,r*.038,gold,M.paint,large?8:5);
      m.rod(at(.916),at(1.09),.078*r,.08*r,i?brass:scarlet,M.metal,6);
      m.rod(at(1.076),at(1.25),.049*r,.074*r,i?0xed9140:ivory,M.wood,6,true);
      if(large){
        m.rod(at(.324),at(.4),r*.074,r*.066,brass,M.metal,6,true);
        m.rod(at(.999,.063),at(.999,.124),r*.041,r*.037,ivory,M.metal,6,true);
      }
    }
    const hub=(a,b,w,c)=>m.rod([0,0,r*a],[0,0,r*b],r*w,r*w,c,M.metal,large?16:9,true);
    hub(-.54,.069,.174,brass);
    hub(-.075,.125,.253,gold);
    hub(.126,.171,.187,iron);
    hub(.163,.237,.106,gold);
  }

  function sluiceMark(m){
    m.box(0,3.54,0,7.36,6.65,1.31,iron,M.metal);
    for(let j=0;j<7;j++){
      const y=1+j*.82;
      m.box(0,y,0,6.89,.758,1.45,j%2?jade:teal,M.paint);
      for(const s of both)m.box(3.13*s,y,.747,.19,.19,.084,linen,M.metal);
    }
    for(const s of both){
      m.box(s*3.79,3.94,0,.79,7.88,1.88,brass,M.metal);
      m.box(s*3.79,3.94,0,.45,7.92,2.1,gold,M.paint);
      m.box(s*3.79,.537,0,1.42,1.07,2.21,iron,M.metal);
      m.box(s*3.79,7.5,0,1.12,.66,2.23,iron,M.metal);
      m.box(s*3.79,7.94,0,.83,.3,1.68,scarlet,M.light);
      for(let j=0;j<3;j++)m.box(0,.41+j*3.16,s*.8,7.03,.31,.25,iron,M.metal);
    }
    helm(m.at(0,3.61,1.55),2.42,false);
  }

  // The wing spars follow the leading edge and meet again at the tips.
  // Creased, blue-green cells pick up light at different angles on a turn.
  function dragonfly(m){
    for(const s of both){
      for(const rear of [false,true]){
        const outline=rear?[[.13,.18],[1.14,.86],[2.65,.97],[3.93,.62],[4.18,.19],[3.71,-.26],
          [2.28,-.45],[1.27,-.32],[.27,-.1]]:[[.18,.16],[1.37,.57],[3.52,.62],[4.45,.38],
          [4.99,.1],[4.66,-.32],[3.55,-.56],[2.37,-.49],[.24,-.13]];
        const p=outline.map(([r,y])=>[s*r,(rear?5.06:5.86)+y+r*(rear?-.66:.41),.13*sin(r)+.115*r]);
        const center=[s*2.08,rear?3.969:6.727,.86];
        for(let i=0;i<p.length;i++){
          const a=p[i],b=p[(i+1)%p.length],edge=i<4?gold:brass;
          const c=i===3?0xff9637:i%2?0x4abce0:0xa1eee5;
          m.tri(...(s>0?[b,a,center]:[a,b,center]),c,M.glass);
          rod(m,a,b,.059,edge,M.metal,4);
          if(i%2===1)rod(m,a,center,.028,patina,M.metal,4);
        }
      }
      orb(m,s*.363,7.12,.31,.451,.529,0x04c3cc,M.glass,1,7);
      orb(m,s*.418,7.23,.675,.132,.135,ivory,M.light,1,5);
    }
    const abdomen=[];
    for(let i=0;i<8;i++){
      const r=.117+.022*i,z=-.563*(1-i/8)**2;
      abdomen.push([.52*i,r,gold,0,z],[.52*i+.108,r*1.04,iron,0,z],[.52*i+.464,r*1.12,jade,0,z]);
    }
    m.turn(abdomen,8,M.paint);
    m.turn([[3.94,.27,brass],[4.81,.59,0x075976],[5.41,.655,jade],[6.02,.567,teal],[6.49,.397,brass],
      [6.9,.61,iron],[7.42,.51,blue],[7.59,.22,iron]],9,M.paint);
  }

  // A low alluvial bank. Meanders in the mudline die away towards the
  // dry patch. Scalloped edges and the strip of reeds follow the same bend.
  function mudflat(m,q,world,w,d,bend,h){
    const phase=q(0,TAU);
    const bank=circle(26,a=>{
      const r=.946+q(-.024,.018)+.076*sin(4*a+phase)+.033*sin(7*a);
      return [r*cos(a),r*sin(a),q(.82,1.09),q(-.15,.12)];
    });
    const row=(s,y,c,t)=>bank.map(([x,z,l,j])=>[s*w*x,h*(y+t*j),d*s*(z+bend*x*x),tint(c,l)]);
    const wet=row(1,.096,0x785636,.32),grass=row(.827,.84,0x7d9132,.76),flat=row(.712,1,0x89aa45,0);
    m.skin([row(.97,-3,0x485039,0),wet,row(.968,.29,0x947046,.59),row(.923,.44,0xb79254,1),grass],M.sand);
    m.skin([grass,flat],turf);
    m.cap(flat,[0,h,0,0x729342],turf);
    for(let i=0;i<wet.length;i+=2){
      const [x,,z]=wet[i],f=m.at(x*.966,0,z*.966,Math.atan2(x*d*d,z*w*w));
      world.circle(f,1.42);
      if(i%4===0)reeds(f,q,14,q(.93,1.82));
    }
    return m.at(0,h,0);
  }

  // The lotus rosette has two whorls of pointed petals, golden seed pod
  // and a waxy, fluted leaf with a low central depression and radial veins.
  function lotus(m,r,bloom){
    const n=16,mid=[0,.11*r,0,0x266a41];
    const rim=circle(n,(a,i)=>[r*cos(a),r*(.263+.07*sin(5*a)),r*sin(a),i%2?0x609538:0x9aca50]);
    for(let i=0;i<n;i++){
      const a=rim[i],b=rim[(i+1)%n];
      m.tri(b,a,mid,null,M.leaf);
      if(!(i%2))m.tri(a,mid,[.96*a[0]+.072*a[2],a[1]-.006,.96*a[2]-.072*a[0]],0xb9cb74,M.leaf);
    }
    m.rod([-.21*r,-.94,0],mid,.045*r,.057*r,0x50852f,M.leaf,4);
    if(!bloom)return;
    const f=m.at(0,r*.527,0);
    m.rod(mid,[0,.561*r,0],.05*r,.079*r,0x75ab43,M.leaf,4);
    for(let j=0;j<13;j++){
      const inner=j>7,a=j*TAU/(inner?5:8)+.39*inner;
      const p=f.at(0,0,0,a);
      const z=inner?.47:.79,y=inner?.96:.61,w=inner?.17:.26;
      const root=[0,0,0,0xb32252],tip=[0,r*y,r*z,0xff75b9];
      const rib=[0,r*y*.38,r*z*.65,0xffc0cc];
      for(const s of both){
        const edge=[s*r*w,r*y*.51,r*z*.56,inner?0xff448c:0xed2167];
        p.tri(root,...(s>0?[rib,edge]:[edge,rib]),null,M.paint);
        p.tri(tip,...(s>0?[edge,rib]:[rib,edge]),null,M.paint);
      }
    }
    f.turn([[.21*r,.13*r,brass],[.52*r,.19*r,gold],[.585*r,.148*r,0xffdc55]],7,M.paint);
  }

  function lilies(m,q,n,world){
    // One small raft of leaves follows the water as a group.
    const f=world.move(m,t=>[.068*cos(t*.81),0,.085*sin(.68*t),.021*cos(t*.57)],
      {length:4.83,beam:Math.min(n*1.84,10),draft:.12});
    for(let j=0;j<n;j++){
      const z=(j%2?1.31:-.93)+q(-.39,.31);
      lotus(f.at(1.76*(j-(n-1)*.5),0,z,j*1.79),q(1.03,1.58),j%3!==1);
    }
  }

  // Rounded-off ends of the sluice guide walls keep the approach open
  // from either reach. The black rubbing pieces run into the water.
  function pier(m,q,world){
    const outline=[[4.1,-10],[4.1,10],[3.51,12],[2.12,13.61],[0,14.23],[-2.12,13.61],
      [-3.51,12],[-4.1,10],[-4.1,-10],[-2.53,-11.78],[2.53,-11.78]];
    const ring=(y,s,c)=>outline.map(([x,z])=>[x*s,y,z*s,tint(c,q(.899,1.092))]);
    const lip=ring(5.41,1.025,linen);
    m.skin([ring(-4,.98,0x203b39),ring(.53,1,0x364b3c),ring(1.2,1,0x82755c),ring(4.84,1,0xa28e73),
      ring(5.04,1.028,0xbdac93),lip],ashlar,false);
    m.cap(lip,[0,5.41,0,0xd5c4a4],ashlar);
    for(const z of [-8,-2,4,10])world.circle(m.at(0,0,z),4.09);
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
      const d=Math.hypot(u-x,v-z),n=Math.ceil(d/2.29);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        const b=m.at(x+f*(u-x),0,z+f*(v-z),Math.atan2(v-z,x-u));
        b.box(0,5.425,.13,d/n-.058,.16,.56,tint(ivory,q(.83,1.025)),ashlar);
        if(n===1&&i%2)continue;
        b.box(0,1.976,.179,.295,5.195,.35,oak,M.wood);
        for(const y of [.35,4.14]){
          b.box(0,y,.19,.334,.27,.39,iron,M.metal);
          b.box(0,y,.396,.096,.096,.048,linen,M.metal);
        }
      }
    }
    m.ladder(.28,14.649,.17,5.5,gold);
    for(const s of both){
      const p=m.at(s*2.53,5.41,10.66);
      p.turn([[0,.521,iron],[.141,.51,iron],[.21,.296,iron],[.64,.279,rust],[.68,.434,gold],[.81,.417,brass]],9,M.metal);
    }
  }

  // Four pitched sweeps on a concave timber roof. Separate ridge tiles,
  // upturned terminals and brass eaves pick out the curve from the water.
  function pagodaRoof(m,r,rise,paint,detail=true){
    const n=detail?10:6;
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      const p=(u,v)=>{
        const w=r*(1-v*.937),corner=abs(u)**3;
        return [w*u,rise*(.21*v+.79*v*v)+r*(.027+.146*corner)*(1-v)**3,w];
      };
      for(let j=0;j<n;j++){
        const a=2*j/n-1,b=2*(j+1)/n-1;
        for(let h=0;h<4;h++){
          const c=h/4,d=(h+1)/4;
          f.quad(p(a,c),p(b,c),p(b,d),p(a,d),tint(paint,.85+.078*h+.04*(j%2)),tile);
          if(!j||detail){
            const A=p(a,c),B=p(a,d);
            rod(f,A,B,j?.034:.138,j?mix(paint,ivory,.24):gold,j?tile:M.paint,4);
          }
        }
        rod(f,p(a,0),p(b,0),.113,brass);
        const edge=t=>{const [x,y,z]=p(t,0);return [x,y-.304,z]};
        f.quad(edge(a),edge(b),p(b,0),p(a,0),rust,M.wood);
        f.tri(edge(a),[0,-.17,0],edge(b),oak,M.wood);
      }
      const tip=p(1,0);
      f.rod(tip,[r*1.083,tip[1]+.65,r*1.083],.17,.029,gold,M.paint,6,true);
    }
    m.turn([[rise-.09,.52,brass],[rise+.138,.42,gold],[rise+.42,.18,rust],
      [rise+.59,.286,gold],[rise+1.23,.029,gold]],8,M.paint);
  }

  function lantern(m,h){
    const r=h*.362;
    m.turn([[-h,.27*r,brass],[-.936*h,.51*r,gold],[-.841*h,.83*r,rust],[-.52*h,r,scarlet],
      [-.23*h,.87*r,0xff7928],[-.118*h,.52*r,rust],[-.082*h,.47*r,gold]],9,M.paint,false);
    for(const y of [-.815,-.273])m.turn([[y*h,.88*r,brass],[y*h+.037,.89*r,gold]],9,M.metal,false,false);
    m.rod([0,-h,0],[0,-1.27*h,0],.046,.102,scarlet,M.fabric,6,true);
    rod(m,[0,-.107*h,0],[0,.226,0],.052,iron);
  }

  function balustrade(m,w,n,c=rust){
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5);
      m.box(x,.558,0,.117,1.116,.13,c,M.wood);
      if(!(i%2))m.box(x,1.172,0,.167,.164,.174,gold,M.paint);
    }
    for(const y of [.351,1.041])m.box(0,y,0,w,.126,.136,c,M.wood);
  }

  function keeper(m,q,s){
    // Return the walls around the two sides, including the bridge entrance.
    m.box(0,9.592,0,7.38,8.364,7.54,0xecc268,stucco);
    m.box(0,5.935,0,7.69,1.05,7.88,clay,brick);
    for(const y of [6.41,10,13.43]){
      m.box(0,y,0,7.76,.286,7.94,linen,stucco);
      m.box(0,y-.248,0,7.48,.24,7.69,rust,brick);
    }
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI/2),z=(j%2?3.69:3.77)+.019;
      for(const b of both)f.box(3.42*b,9.63,z,.332,7.84,.347,rust,M.wood);
      for(let i=-1;i<=1;i++){
        const x=i*2.08;
        if(!i&&!j){
          arch(f,0,5.43,z+.063,1.47,3.83,linen,oak,.218,.204,9);
          for(const d of both){
            ledge(f,d*.346,6.472,z+.079,.552,1.557,.059,cedar,M.wood);
            face(f,d*.34,7.755,z+.144,.51,.63,glass,M.glass);
          }
          f.box(.163,6.775,z+.18,.084,.359,.127,gold,M.metal);
        }else windowBay(f,x,8.04,z,1.19,1.88,linen,glass,j!==2);
        windowBay(f,x,11.741,z,1.36,2.073,linen,mix(blue,glass,q()),j!==2);
      }
      f.box(0,13.79,4.061,8.89,.44,1.59,cedar,M.wood);
      balustrade(f.at(0,14.01,4.594),8.99,6);
      for(const x of [-3.61,-1.3,1.3,3.61])
        rod(f,[x,12.74,z],[x,13.68,4.619],.14,oak,M.wood,4);
    }
    m.box(0,14.002,0,7.91,.121,7.91,oak,M.wood);
    m.box(0,14.51,0,6.598,.946,6.598,teal,M.paint);
    m.box(0,16.176,0,6.35,2.39,6.35,glass,51);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI/2);
      for(let i=-3;i<=3;i++){
        const x=1.054*i;
        const door=!i&&j===(s===1?3:1);
        if(door){
          f.box(0,15.383,3.242,1.131,2.73,.19,oak,M.wood);
          face(f,0,15.941,3.35,.86,1.18,blue,M.glass);
        }
        f.box(x,16.19,3.192,.114,2.47,.157,ivory,M.wood);
      }
      for(const y of [15.01,16.792])f.box(0,y,3.211,6.56,.117,.164,linen,M.wood);
      for(const x of [-3.596,3.596]){
        f.box(x,15.76,3.59,.281,3.53,.28,rust,M.wood);
        f.box(x,16.937,3.59,.422,.385,.422,gold,M.wood);
      }
    }
    m.box(0,17.432,0,8.25,.331,8.25,rust,M.wood);
    pagodaRoof(m.at(0,17.687,0),5.231,3.637,teal);
    m.box(0,21.13,0,3.147,2.514,3.147,rust,M.wood);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI/2);
      for(let i=-2;i<=2;i++)face(f,i*.482,21.518,1.589,.332,1.21,0xffcd6c,M.light);
      f.box(0,22.124,1.58,3.84,.245,.37,gold,M.paint);
    }
    pagodaRoof(m.at(0,22.45,0),3.481,3.152,0x098575,false);
    for(const x of [-2.982,2.982])lantern(m.at(x,13.49,4.43),1.37);
    adult(m.at(s*2.11,14.029,3.924,-s*.75),1.697,s>0?0xffa93b:0x34bece);
  }

  // Moving steel plate in two runners. The indicator on the gearing
  // reverses as the plate reaches the top of its travel.
  const lift=t=>1.912+1.066*(1+sin(.516*t));
  function gate(m,world){
    const sheet=world.move(m,t=>[0,lift(t),0]);
    sheet.box(0,4.14,0,14.361,8.28,.84,iron,M.metal);
    for(let i=-7;i<=7;i++){
      const c=tint(teal,1.05+.123*cos(i*5));
      sheet.box(i*.922,4.14,0,.889,8.17,.944,c,M.paint);
      for(const s of both)sheet.box(i*.922+.443,4.14,.493*s,.096,8.18,.167,jade,M.paint);
    }
    for(const y of [.203,4.141,8.074]){
      sheet.box(0,y,0,14.306,.407,1.29,iron,M.metal);
      sheet.box(0,y,0,14.25,.153,1.358,brass,M.metal);
    }
    for(const s of both){
      const x=s*5.641;
      for(const d of both){
        rod(sheet,[s*1.1,4.14,.677*d],[6.784*s,8.041,.677*d],.18,0x48ba94,M.paint,4);
        rod(sheet,[s*1.1,4.14,.677*d],[6.784*s,.227,.677*d],.18,0x48ba94,M.paint,4);
      }
      sheet.box(s*6.79,4.141,0,.465,8.293,1.562,brass,M.metal);
      for(let j=0;j<9;j++){
        const y=.445+.926*j;
        sheet.rod([6.789*s,y,.72],[6.789*s,y,.86],.088,.095,ivory,M.metal,6,true);
      }
      sheet.rod([x,8.16,0],[x,13.165,0],.247,.247,ivory,M.metal,10,true);
      for(let j=0;j<12;j++){
        const y=8.24+j*.412;
        sheet.rod([x,y,0],[x,y+.089,0],.289,.289,iron,M.metal,8);
      }
      m.box(s*7.017,7.472,0,.719,14.998,1.788,teal,M.metal);
      for(const d of both)m.box(6.984*s,7.516,.995*d,.784,14.861,.243,gold,M.paint);
      const block=m.at(x,14.19,0);
      block.turn([[0,.855,iron],[.398,.89,brass],[.581,.609,teal],[2.726,.583,teal],
        [2.78,.642,gold],[3.282,.622,brass],[3.627,.296,iron]],9,M.metal,false);
      for(const y of [1.01,1.65,2.29])block.turn([[y,.651,gold],[y+.149,.642,brass]],9,M.metal,false);
    }
    const axle=world.move(m,t=>[0,lift(t)+4.14,1.535,0,0,2.84*lift(t)]);
    helm(axle,3.249,true);
  }

  // Vary the length, speed tint and cross section of each filament.
  // The head is set just inside the weir, the foot disappears into spray.
  function cascade(m,q,w,h,d,n){
    const knots=Array.from({length:n+1},(_,i)=>[w*(i/n-.5),d*q(.87,1.09),q(.84,1.19)]);
    const at=(i,t)=>{
      const [x,z,l]=knots[i];
      const c=mix(0x54bdce,0xecffff,t*t);
      return [x*(1+.024*t),h-(h+.35)*t*t,z*t,tint(c,l)];
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7;
        m.quad(at(i,a),at(i,b),at(i+1,b),at(i+1,a),null,M.falls);
      }
      const [x,,z]=at(i,1);
      const h1=q(.29,.83);
      m.tri([x-.38,-.41,z],[x+.43,-.1,z+.367],[x+.16,h1,z+.41],0xdaffff,M.falls);
      m.tri([x+.326,-.24,z],[x+.19,.684*h1,z+.759],[x-.329,-.17,z+.571],0xa6f2f8,M.falls);
    }
  }

  // The head of the lock has two mitred leaves. Water is retained
  // between them and the sill beneath the lifting gate at the far end.
  function chamber(m){
    m.box(0,.176,.519,14.51,3.335,.911,0x405e4e,ashlar);
    m.box(0,1.804,1.394,13.814,.218,1.201,0x88d7d4,M.falls);
    for(const s of both){
      const pool=[[0,1.887,.986],[7.211*s,1.887,.986],[7.211*s,1.887,-9.346],[0,1.887,-11.113]];
      m.quad(...(s>0?pool:pool.reverse()),0x369883,M.falls);
      const f=m.at(s*3.591,0,-10.217,-s*.238);
      f.box(0,1.51,0,7.447,6.875,.631,teal,M.paint);
      for(let j=0;j<7;j++){
        const x=(j-3)*1.012;
        f.box(x,2.573,0,.114,4.598,.911,jade,M.metal);
        f.box(x,4.972,0,1.002,.277,1.459,cedar,M.wood);
      }
      for(const y of [.429,2.491,4.614])f.box(0,y,0,7.47,.226,1.049,iron,M.metal);
      for(const d of both){
        rod(f,[-3.451,.441,.554*d],[3.451,4.628,.554*d],.123,brass);
        rod(f,[-3.451,4.628,.542*d],[3.451,.441,.542*d],.125,brass);
        balustrade(f.at(0,5.097,.642*d),7.273,4,iron);
      }
      f.rod([s*3.523,-.412,0],[s*3.523,5.39,0],.348,.327,brass,M.metal,9,true);
    }
    // Grating just upstream of the sluice and the downstream flow lip.
    m.box(0,2.951,.588,13.667,2.217,.313,0x06565b,M.paint);
    for(let i=-12;i<=12;i++)m.box(i*.548,2.89,.784,.074,2.122,.089,patina,M.metal);
  }

  function delta(m,q,world){
    for(const s of both){
      const f=m.at(11.261*s,0,0);
      pier(f,q,world);
      keeper(f.at(0,0,-.96),q,s);
      // Gauge boards and long graduated ticks can also be seen from astern.
      for(const d of both){
        const board=f.at(-s*4.177,0,d*7.519,-s*PI/2);
        board.box(0,2.71,0,.583,5.14,.249,ivory,M.paint);
        for(let i=0;i<20;i++)face(board,-.083*(i%2),.269+i*.25,.137,i%2?.314:.542,.119,i%4?iron:scarlet);
      }
      const bank=m.at(16.392*s,0,-.549,s*.033);
      const patch=mudflat(bank,q,world,3.868,9.136,.116,1.693);
      palm(patch.at(0,0,-4.191,s>0?PI:0),7.44,q,true);
      palm(patch.at(-.471*s,0,3.824,s>0?PI:0),6.514,q);
      f.box(0,5.562,7.13,4.462,.304,1.911,oak,M.wood);
      f.box(0,5.841,6.321,3.441,.323,.873,cedar,M.wood);
      adult(f.at(-1.371*s,5.409,9.073,-1.1*s),1.765,0xe5551c,iron,s);
      for(const x of [-1.96,1.96])f.rod([x,5.42,6.88],[x,6.852,6.88],.113,.104,rust,M.wood,7,true);
      f.box(0,6.711,6.88,4.169,.184,.198,oak,M.wood);
    }
    gate(m.at(0,0,1.36),world);
    chamber(m);
    cascade(m.at(0,0,1.991),q,13.478,1.867,4.23,31);
    // Upper rack bridge with independent top and bottom chords and bracing.
    const walk=m.at(0,14.014,1.214);
    walk.box(0,-.208,0,15.891,.422,3.683,oak,M.wood);
    for(const d of both){
      const f=walk.at(0,0,d*1.771,d===1?0:PI);
      for(const y of [-.395,1.729])f.box(0,y,0,15.37,.346,.394,teal,M.paint);
      for(let i=0;i<=10;i++){
        const x=(i-5)*1.466;
        f.box(x,.656,0,.166,2.13,.221,teal,M.metal);
        if(i!==10)rod(f,[x,i%2?1.661:-.24,.058],[x+1.466,i%2?-.24:1.661,.058],.102,jade,M.paint,4);
      }
      f.box(0,.716,.227,9.013,2.219,.383,iron,M.metal);
      for(const y of [-.344,1.772])f.box(0,y,.411,9.089,.13,.166,gold,M.paint);
      relief(f.at(.233,-.032,.439),"DELTA",1.497,ivory,M.paint,1.017);
      for(const x of [-4.26,4.26])f.box(x,.698,.462,.137,1.966,.091,brass,M.metal);
    }
    for(const s of both){
      const sway=world.move(walk.at(s*4.856,-.391,1.981),t=>[0,0,0,0,.078*sin(t*1.8),.16*sin(t*1.172+s*.241)]);
      lantern(sway,1.666);
    }
    lilies(m.at(-6.091,0,15.421,.288),q,5,world);
    lilies(m.at(5.993,0,15.632,-.235),q,5,world);
  }

  function skiff(m,world){
    const f=world.move(m,t=>[.153*sin(.65*t),0,.237*cos(.37*t),.046*sin(.38*t)],
      {length:10.748,beam:2.41,draft:.377});
    // An open hull, fine at the bow and flat at the transom.
    const rib=(w,h,c)=>circle(18,a=>{
      const z=sin(a),flare=.939+.187*z;
      return [cos(a)*w*flare,h+.537*z**6,z*5.641,c];
    });
    const well=rib(.878,.161,oak);
    f.skin([rib(.67,-.451,iron),rib(1.194,.164,teal),rib(1.272,.541,jade),
      rib(1.267,.64,ivory),rib(1.188,.66,cedar),well],M.wood,false);
    f.cap(well,[0,.161,0,oak],M.wood);
    for(let i=-2;i<=2;i++){
      const z=i*1.723;
      f.box(0,.633,z,(2.435-.22*abs(i))*(1+.058*i),.111,.362,cedar,M.wood);
    }
    for(const z of [-2.661,.69]){
      for(const s of both)rod(f,[s*.869,.45,z],[s*.901,2.127,z],.05,oak,M.wood);
    }
    for(let i=-4;i<=4;i++){
      const x=.237*i;
      f.box(x,2.396-.262*x*x,-.992,.245,.097,3.892,i%2?scarlet:ivory,M.fabric);
    }
    const rower=f.at(0,.152,2.601,1.548);
    adult(rower,1.632,0xf1a037,teal,1);
    rower.turn([[1.557,.389,0xcca15a],[1.832,.071,linen]],11,M.fabric,false);
    rod(rower,[.12,1.641,.225],[.39,-.356,1.827],.047,oak,M.wood);
    rower.rod([.327,.11,1.448],[.422,-.595,2.017],.117,.169,cedar,M.wood,6,true);
  }

  function stilts(m){
    for(const x of [-4.02,0,4.02]){
      for(const z of [-3.61,3.31]){
        const a=[x,-1.87,z],b=[x,3.09,z];
        m.rod(a,b,.296,.206,oak,M.wood,8);
        rod(m,[x,.42,z],[x,.682,z],.281,iron);
        rod(m,[x,1.26,z],[x,2.932,z*.37],.143,cedar,M.wood);
      }
    }
    for(let i=-6;i<=6;i++)
      m.box(i*.731,3.126,0,.701,.256,8.018,tint(cedar,.933+.089*sin(i)),M.wood);
    m.box(0,5.08,-.698,7.44,3.653,5.191,oak,M.wood);
    for(const s of both){
      const f=m.at(0,3.255,-.698,s>0?0:PI);
      for(let j=-10;j<=10;j++)
        f.box(.352*j,1.751,2.632,.34,3.497,.081,tint(cedar,.93+.12*cos(j*2.7)),M.wood);
      for(const x of [-2.113,2.113]){
        windowBay(f,x,1.946,2.701,1.318,1.683,linen,glass);
        for(const b of both)ledge(f,x+b*.888,1.946,2.771,.412,1.718,.114,teal,M.wood);
      }
      f.box(0,1.404,2.694,1.499,2.801,.183,iron,M.wood);
      face(f,0,1.355,2.801,1.248,2.681,teal,M.wood);
      for(const x of [-3.901,3.901])f.box(x,1.878,3.283,.228,3.787,.228,oak,M.wood);
    }
    m.ladder(.394,4.142,-.19,3.236,cedar);
    pagodaRoof(m.at(0,7.02,-.457),4.723,2.473,0x9b472b,false);
    adult(m.at(-1.743,3.27,3.037,.51),1.697,jade,iron,1);
    for(const x of [-3.841,3.841])lantern(m.at(x,6.949,3.519),1.048);
  }

  function fishTrap(m,world){
    // A Vietnamese lift net drying above the river. Bamboo arms bend
    // under the perimeter ropes, and the mesh sags between its knots.
    const rim=(u,v)=>[u*4.68,1.238+1.929*(u*u+v*v),4.686*v];
    for(const x of both){
      for(const z of both){
        let a=[0,10.431,0];
        for(let i=1;i<=5;i++){
          const t=i/5,b=[x*t*4.68,10.431-.794*t-4.541*t*t,z*t*4.686];
          m.rod(a,b,.136-.011*i,.125-.011*i,0xd79842,M.wood,6);
          a=b;
        }
      }
      m.rod([x,-2,-5.631],[x*.36,5.703,-5.631],.227,.128,oak,M.wood,7);
      rod(m,[x*.36,5.503,-5.631],[0,10.431,0],.142,cedar,M.wood);
      rod(m,[x*.36,5.503,-5.631],[0,1.886,-9.574],.152,cedar,M.wood);
      world.circle(m.at(x,0,-5.631),.51);
    }
    for(let i=0;i<=12;i++){
      const key=i/6-1,r=i%12?.023:.076;
      for(let j=0;j<7;j++){
        const a=j*2/7-1,b=(j+1)*2/7-1;
        rod(m,rim(key,a),rim(key,b),r,linen,M.fabric,3);
        rod(m,rim(a,key),rim(b,key),r,linen,M.fabric,3);
      }
    }
    rod(m,[-1.28,5.42,-5.631],[1.28,5.42,-5.631],.172,teal,M.paint);
    m.box(0,1.564,-9.422,1.441,1.048,.89,iron,M.metal);
    for(let i=-3;i<=3;i++)m.box(i*.641,1.32,-7.12,.608,.271,3.876,oak,M.wood);
    for(const x of both)rod(m,[1.76*x,-1,-6.27],[1.76*x,1.41,-6.27],.194,oak,M.wood);
    adult(m.at(-1.1,1.46,-6.483,.68),1.693,scarlet);
  }

  function riverLight(m,world){
    m.turn([[-2,2.99,iron],[.429,2.81,0x685545],[1.573,2.617,0x8e876c],[2.179,2.657,linen]],12,ashlar,false);
    world.circle(m,2.861);
    for(const s of both){
      for(const d of both){
        const p=t=>[s*(1.569-.657*t),2.174+9.764*t,d*(1.569-.657*t)];
        m.rod(p(0),p(1),.259,.161,teal,M.paint,7);
        for(let j=0;j<3;j++){
          const [x,y,z]=p((j+1)/3);
          rod(m,p(j/3),[-x,y,z],.097,jade,M.metal);
          rod(m,p(j/3),[x,y,-z],.098,teal,M.metal);
        }
      }
    }
    for(let j=1;j<=3;j++)m.box(0,2.174+j*3.254,0,3.899-j*.155,.26,3.899-j*.155,iron,M.metal);
    m.ladder(-.476,1.988,2.12,11.971,brass);
    m.turn([[12.038,1.101,teal],[12.415,1.113,iron],[12.511,.724,ivory],
      [13.912,.743,0xff3e19],[14.056,1.112,brass],[14.262,1.173,iron]],10,M.light);
    for(let i=0;i<4;i++){
      const f=m.at(0,12.07,0,i*PI/2);
      balustrade(f.at(0,0,1.59),3.256,3,teal);
      rod(f,[.777,.21,.777],[.777,2.307,.777],.079,iron);
    }
    pagodaRoof(m.at(0,14.379,0),1.656,1.306,rust,false);
  }

  function egret(m,h){
    const leg=0xeaa22e;
    for(const s of both)m.rod([.101*h*s,-.22*h,.06*h],[s*.069*h,h*.51,0],.019*h,.024*h,leg,M.paint,4);
    orb(m,0,.514*h,0,.115*h,.128*h,ivory,M.leaf,2.13,7);
    m.turn([[.49*h,.059*h,linen,0,.137*h],[.687*h,.074*h,ivory,0,.221*h],[.851*h,.053*h,ivory,0,.126*h],
      [.963*h,.057*h,linen,0,.175*h]],6,M.leaf);
    orb(m,0,.967*h,.217*h,.061*h,.054*h,ivory,M.leaf,1.47,6);
    m.rod([0,.967*h,.259*h],[0,.93*h,.531*h],.034*h,.003*h,leg,M.paint,5);
  }

  function deltaBank(m,q,i,world){
    const island=m.at([1.13,-1.69,.571,1.032,-.71][i],0,[-3.61,-2.841,-6.713,-4.081,-2.161][i],.047*i);
    const ground=mudflat(island,q,world,[10.012,8.71,7.122,9.016,10.61][i],[4.961,5.741,4.236,5.391,6.219][i],
      [.44,-.17,.23,.09,-.336][i],[1.331,1.927,1.612,1.261,2.078][i]);
    if(i===0){
      skiff(m.at(1.083,0,5.318,1.294),world);
      for(let j=-2;j<=2;j++)palm(ground.at(j*2.051,0,1.01*cos(j*4),j>0?.92:2.021),q(6.7,9.3),q,j===1);
    }else if(i===1){
      stilts(m.at(-1.762,0,1.927,.138));
      palm(ground.at(4.294,0,-.911,PI),11.62,q,true);
      palm(ground.at(-3.473,0,-2.01,-.3),7.51,q);
    }else if(i===2){
      fishTrap(m.at(-1.281,0,4.569,-.21),world);
      palm(ground.at(2.582,0,-.24,PI),10.27,q,true);
      palm(ground.at(-3.877,0,.97,.029),7.68,q);
    }else if(i===3){
      riverLight(m.at(-2.87,0,3.09),world);
      palm(ground.at(3.21,0,-.51,PI*.78),8.43,q,true);
      flag(ground.at(1.02,0,2.01,.26),7.84,3.11,[scarlet,scarlet,ivory]);
    }else{
      for(let j=-1;j<=1;j++){
        palm(ground.at(j*4.611,0,-1.312,j>0?PI:0),j===0?11.26:8.51,q,j!==0);
        const edge=m.at(j*5.113,0,4.683+.781*cos(2*j));
        reeds(edge,q,39,2.046);
        egret(edge.at(1.462,0,.97,.918*j),q(2.45,3.17));
      }
    }
    for(const s of both){
      const f=m.at(s*7.113,0,i===2?6.49:i===0?6.725:4.63,s*.44);
      if(i!==0)reeds(f,q,29,1.732);
      for(let j=-2;j<=2;j++){
        const leaf=f.at(.979*j,0,j%2?4.16:2.16,1.468*j);
        lotus(leaf,q(1.016,1.422),j%2===0);
      }
    }
    if(i!==0&&i!==2)lilies(m.at(0,0,10.341,.091-i*.061),q,5,world);
  }

  atlas.add("delta",{main:delta,shore:deltaBank,barrier:sluiceMark,emblem:dragonfly,
    view:{distance:63,x:8.43,width:47.12}});

  // Stone Fan. The chambers of the nautilus grow along a logarithmic
  // spiral. The aperture has its own dark lip and a projecting pale hood.
  function nautilus(m){
    const n=54,rows=[],ribbon=[];
    for(let i=0;i<=n;i++){
      const a=4.574*PI*(i/n-1),t=a-PI*.48,r=3.064*Math.exp(.219*a);
      const shell=i%4===0?0x8e3617:i%4===1?0xdb6738:ivory;
      const w=r*(.607+.021*sin(i*1.77));
      rows.push(circle(10,b=>{
        const stripe=mix(shell,linen,.087+.306*abs(sin(b))**5);
        const d=r+w*cos(b);
        return [.42+d*cos(t),4.933+d*sin(t),1.061*w*sin(b),i===n?gold:stripe];
      }));
      ribbon.push((s,u)=>[.42+(r+w*u)*cos(t),4.933+(r+w*u)*sin(t),s*w*1.061]);
    }
    m.skin(rows,M.paint);
    for(let i=1;i<=n;i++)for(const s of both){
      const a=ribbon[i-1],b=ribbon[i];
      m.quad(a(s,-.086),b(s,-.086),b(s,.029),a(s,.029),0x973922,M.paint);
    }
    m.cap(rows.at(-1),[.48,1.874,0,iron],M.metal);
    orb(m,1.727,2.369,0,1.462,1.198,0xed9b56,M.paint,.911,10);
    for(const s of both){
      orb(m,2.253,2.667,s*.943,.393,.376,ivory,M.paint,.67,7);
      orb(m,2.361,2.661,s*1.181,.194,.211,glass,M.glass,.49,6);
      for(let j=0;j<4;j++){
        const point=t=>[2.351+t*(1.927+.137*j),2.29+.76*t*sin(6.7*t+j)+t*(.86*j-1.071),
          s*(.162+j*.146+t*.598)];
        for(let i=0;i<6;i++)m.rod(point(i/6),point((i+1)/6),.21-.03*i,.18-.03*i,
          i<2?0xd46732:0xff9f58,M.paint,5,i===5);
      }
    }
  }

  function sevenRibs(m){
    m.turn([[0,2.351,iron],[.237,2.49,patina],[.547,2.358,brass],[.81,1.917,iron]],11,M.metal,false);
    for(let j=-3;j<=3;j++){
      const a=j*.293,w=.668,h=7.657-.16*abs(j);
      const edge=(t,r,c)=>[t*sin(a)+r*cos(a),.742+t*cos(a)-r*sin(a),.023*j*j,c];
      const rows=[[.05,.26,umber],[1.846,.324,patina],[5.342,.557,j%2?0x447f87:0x58a49d],
        [h-.434,w,teal],[h-.214,w,brass],[h,.526,gold]].map(([t,r,c])=>
        circle(6,b=>{
          const p=edge(t,r*cos(b),c);
          p[2]+=r*.937*sin(b);
          return p;
        }));
      m.skin(rows,ashlar,false);
      m.cap(rows.at(-1),edge(h,0,ivory),M.paint);
      for(const s of both){
        const ridge=(f,z)=>{const a=edge(f,0,gold);a[2]+=s*z;return a};
        m.rod(ridge(1.39,.287),ridge(h,.575),.056,.124,gold,M.paint,6,true);
      }
    }
    m.rod([0,1.167,-.844],[0,1.167,.844],1.192,1.192,brass,M.metal,11,true);
    m.rod([0,1.167,.841],[0,1.167,1.041],.884,.931,gold,M.paint,11,true);
    orb(m,0,1.167,1.142,.639,.653,0x1bd7c9,M.glass,.723,9);
  }

  // A bed of sedimentary rocks tilted on edge. The thin mineral seams
  // share each tooth's rake, but split across the face at unequal heights.
  function blade(m,q,h,r,lean,slate){
    const notch=q(.49,.74),fall=q(-.151,.13),depth=q(.43,.749);
    const points=[[-1,-.46],[-.57,-1],[.48,-.89],[.993,-.61],[.883,.52],[.196,1],[-.78,.74]];
    const crest=points.map(([x,z])=>fall*x+.043*z+q(-.044,.047));
    const shade=points.map(()=>q(.707,1.048));
    const row=(t,w,c,k)=>points.map(([x,z],i)=>{
      const a=t+crest[i]*k;
      return [lean*a+r*(w*x+q(-.05,.05)),a*h,r*depth*(w*z+.224*sin(t*4.1)),tint(c,shade[i])];
    });
    const stone=slate?0x837a88:0xc79367;
    const vein=slate?0x92d6d1:0xefcc9b;
    const rows=[row(-.246,1.227,0x454451,0),row(.144,1.062,mix(stone,iron,.42),.34),
      row(.269,1.031,stone,.706),row(.308,.981,mix(stone,vein,.54),.706),
      row(notch-.027,.927,stone,.843),row(notch,.941,vein,.843),row(notch+.031,.843,tint(stone,.71),.843),
      row(.886,.828,tint(stone,1.117),.98),row(.963,.516,slate?0xbbbbc1:chalk,1)];
    m.skin(rows,M.rock,false);
    m.cap(rows.at(-1),[lean,h*1.013,0,vein],M.rock);
  }

  function outcrop(m,q,height,count,sweep,slate=true){
    for(let i=-count;i<=count;i++){
      const t=i/count,h=height*(.965-.367*abs(t))*q(.818,1.007);
      const f=m.at(t*sweep*.287,0,q(-1.018,.439),q(-.186,.144));
      blade(f,q,h,q(1.174,1.84),sweep*t*.707,slate);
    }
    for(let i=0;i<6;i++){
      const x=q(-.69,.693)*sweep;
      blade(m.at(x,0,q(1.091,1.964),q(-.8,.63)),q,q(1.16,3.682),q(.781,1.641),x*.197,false);
    }
  }

  // A horseshoe in plan. Positive angles travel to the right as seen
  // from the orchestra. A radial course and a bay share the same chord.
  const polar=(a,r,y)=>[sin(a)*r,y,-cos(a)*r];
  const bay=(m,a,r,y=0)=>m.at(...polar(a,r,y),-a);
  function course(m,a,b,r,d,y,h,c,mat=ashlar,ends=3,back=true){
    const A=polar(a,r,y),B=polar(b,r,y),C=polar(b,d,y),D=polar(a,d,y);
    const E=polar(a,r,y+h),F=polar(b,r,y+h),G=polar(b,d,y+h),H=polar(a,d,y+h);
    m.quad(A,B,F,E,c,mat);
    if(back)m.quad(C,D,H,G,tint(c,.87),mat);
    m.quad(E,F,G,H,tint(c,1.109),mat);
    if(ends&1)m.quad(A,E,H,D,tint(c,.71),mat);
    if(ends&2)m.quad(B,C,G,F,tint(c,.812),mat);
  }

  // Full-depth vault. Each wedge is voussoir, intrados and extrados.
  // Shallow spandrels sit behind its face, leaving a clear path through.
  function vault(m,q,w,h,d,n){
    const r=w*.327,edge=w*.091,head=r+edge,spring=h-head-.582,depth=d*.5;
    for(const s of both){
      m.box(s*(w/4+r/2),spring*.5,0,w/2-r,spring,d,tint(sand,q(.891,1.067)),ashlar);
      for(const [y,t,x,c] of [[.186,.372,.162,clay],[.478,.209,.092,chalk],
        [spring-.382,.143,.093,clay],[spring-.164,.288,.188,chalk]]){
        m.box(s*(w/4+r/2),y,0,w/2-r+x,t,d+x*2,c,ashlar);
      }
      const z=depth+.056;
      m.box(s*(r+edge*.721),spring*.49,z,.296,spring*.806,.179,chalk,ashlar);
    }
    for(let j=0;j<n;j++){
      const a=PI*j/n,b=PI*(j+1)/n,key=j===(n-1)/2;
      const c=key?ivory:tint(sand,j%2?.926:1.101),z=depth+(key?.179:.053);
      const p=(u,v,t)=>[cos(u)*v,spring+sin(u)*v,t];
      const outside=key?head+.19:head;
      const A=p(a,r,z),B=p(b,r,z),C=p(b,outside,z),D=p(a,outside,z);
      const E=p(a,r,-z),F=p(b,r,-z),G=p(b,outside,-z),H=p(a,outside,-z);
      m.quad(A,D,C,B,c,ashlar);
      m.quad(E,F,G,H,tint(c,.89),ashlar);
      m.quad(A,B,F,E,tint(c,.61),ashlar);
      m.quad(D,H,G,C,c,ashlar);
      m.quad(A,E,H,D,umber,ashlar);
      m.quad(B,C,G,F,umber,ashlar);
      for(const s of both){
        const t=s*(depth-.036);
        const a1=p(a,head,t),b1=p(b,head,t);
        const x1=j===0?w/2:a1[0],x2=j===n-1?-w/2:b1[0];
        const shade=tint(clay,j%2?1.235:1.167);
        const ra=[x1,h,t],rb=[x2,h,t];
        if(s>0)m.quad(b1,a1,ra,rb,shade,brick);
        else m.quad(a1,b1,rb,ra,shade,brick);
        if(!j)m.tri(a1,[w/2,spring,t],ra,shade,brick);
        if(j===n-1)m.tri(b1,rb,[-w/2,spring,t],shade,brick);
      }
    }
    m.box(0,h-.204,0,w+.047,.408,d+.192,linen,ashlar);
    m.box(0,h-.569,0,w,.144,d+.053,clay,ashlar);
  }

  function terraces(m,q){
    // Stair treads split the eleven seat banks. The cut faces at the
    // ends remain visible from a boat passing parallel to the stage.
    const n=11,step=3.878/n;
    for(let i=0;i<n;i++){
      const a=(i-n/2)*step,b=a+step;
      for(let j=0;j<14;j++){
        const r=4.73+j*.774,y=2.444+j*.417;
        const cut=.058-j*.001681;
        const c=tint(sand,q(.858,1.082));
        for(const z of [0,1]){
          const u=a+cut+(step-2*cut)*z/2,v=u+step/2-cut;
          course(m,u,v,r,r+.774,2.31,y-2.31+.381,c,ashlar,z+1,false);
          course(m,u,v,r-.072,r+.556,y+.355,.123,j%4?chalk:clay,ashlar,z+1);
        }
        // Each aisle consists of two low steps per seat row.
        for(const s of both){
          if(s===1&&i<n-1)continue;
          const t=s<0?a:b;
          for(let l=0;l<2;l++){
            const start=r+l*.387;
            course(m,t-cut,t+cut,start,start+.387,2.32,y+.241+.196*l-2.32,tint(chalk,.883),ashlar,3,false);
          }
        }
      }
      const f=bay(m,(a+b)*.5,16.58);
      f.box(0,5.189,0,5.876,5.681,2.47,clay,brick);
    }
  }

  function podium(m,q,world){
    // Separate blocks come forward below each gallery and recede at the
    // orchestra. The marble landing steps below the central platform.
    const n=54;
    const foot=circle(n,(t,j)=>{
      const front=Math.max(0,sin(t)-.27);
      return [cos(t),sin(t),20.62-9.11*front*front+.156*cos(13*t)+q(-.192,.21),j%3];
    });
    const row=(s,y,c)=>foot.map(([x,z,r,j])=>[s*r*x,y,s*r*z,tint(c,.856+j*.082)]);
    const wet=row(1,.118,0x645947),deck=row(1.002,2.411,linen);
    m.skin([row(.941,-3.39,iron),wet,row(.998,.612,0x91694c),row(.98,1.874,0xc39064),
      row(1.006,2.05,sand),deck],ashlar,false);
    m.cap(deck,[0,2.411,1,linen],ashlar);
    world.shoreline(m,wet,18.6,1);
    for(let i=0;i<n;i++){
      const a=deck[i],b=deck[(i+1)%n],x=b[0]-a[0],z=b[2]-a[2];
      const f=m.at((a[0]+b[0])/2,0,(a[2]+b[2])/2,Math.atan2(-z,x));
      const d=Math.hypot(x,z);
      f.box(0,2.166,0,d-.046,.476,.327,tint(chalk,q(.792,1.033)),ashlar);
    }
    for(let i=0;i<9;i++){
      const y=i*.287,z=19.613-i*.569;
      m.box(0,y-.089,z,8.581,1.053,.717,tint(chalk,.878+.091*(i%2)),ashlar);
    }
  }

  function galleries(m,q){
    const step=3.884/13,d=17.937;
    for(let j=-6;j<=6;j++){
      const a=j*step,x=a-step/2,z=a+step/2;
      const f=bay(m,a,d),h=abs(j)<5?2:1;
      course(m,x,z,15.48,19.41,2.397,5.569,tint(clay,q(.947,1.193)),brick);
      course(m,x,z,15.324,19.91,7.88,.386,chalk);
      for(let i=0;i<h;i++){
        const y=8.266+i*6.467;
        const v=f.at(0,y,0);
        vault(v,q,5.326,6.178,2.403,9);
        // Full-height buttresses close the angle between adjoining vaults.
        for(const s of both){
          if(j!==6&&s>0)continue;
          const p=bay(m,a+s*step*.5,d,y);
          p.box(0,3.051,0,.667,6.108,2.996,tint(sand,q(.884,1.076)),ashlar);
          for(const k of both){
            const column=p.at(0,0,k*1.436);
            column.turn([[0,.511,clay],[.292,.525,linen],[.488,.392,sand],[.663,.323,chalk],
              [5.381,.238,chalk],[5.49,.338,clay],[5.724,.381,chalk],[5.87,.52,linen]],7,ashlar,false);
            column.box(0,5.971,0,1.088,.201,.772,sand,ashlar);
          }
        }
        course(m,x,z,16.01,19.989,y+6.01,.217,clay);
        course(m,x,z,15.871,20.073,y+6.224,.243,ivory);
        if((i===0&&abs(j)>4)||(i===1&&abs(j)>1)){
          const roof=t=>[t,6.501+.327*(abs(t)/2.62)**3,2.439];
          for(let s=-3;s<3;s++){
            const l=s*.803,r=(s+1)*.803;
            v.quad(roof(l),roof(r),[r*1.109,7.491,.08],[l*1.109,7.491,.08],s%2?teal:patina,tile);
            v.quad([l*1.109,7.491,.08],[r*1.109,7.491,.08],[r*1.211,6.617,-1.882],[l*1.211,6.617,-1.882],patina,tile);
            rod(v,roof(l),roof(r),.101,brass,M.metal,4);
          }
        }
      }
      if(!(j%2))balustrade(f.at(0,8.29,1.721),4.829,5,patina);
      if(j%2&&abs(j)<5)adult(f.at(.831,8.284,1.117,-.31*j),1.697,j>0?rust:brass);
    }
  }

  function bell(m,world){
    // Pinned to the crossbeam through the bail. A cast skirt, bossed
    // shoulders and bronze ribs swing together around the suspension.
    const b=world.move(m,t=>[0,0,0,0,.033*sin(2*t),.135*sin(1.681*t)]);
    b.turn([[-4.392,1.519,iron],[-4.262,1.621,gold],[-4.019,1.51,brass],[-3.861,1.23,0xcd933e],
      [-3.483,1.118,0xf5a523],[-1.85,.943,0xe89e2e],[-1.419,.878,brass],[-1.263,.647,gold],
      [-1.019,.431,brass],[-.926,.226,iron]],19,M.paint);
    for(const [y,r] of [[-3.719,1.184],[-2.219,1.035],[-1.599,.957]])
      b.turn([[y,r,gold],[y+.116,r,gold]],16,M.paint,false,false);
    for(let i=0;i<12;i++){
      const f=b.at(0,0,0,i*TAU/12);
      f.rod([0,-2.62,1.022],[0,-2.598,1.162],.092,.078,gold,M.paint,6,true);
      rod(f,[0,-3.547,1.074],[0,-2.944,1.043],.033,patina,M.metal,4);
    }
    for(const s of both)rod(b,[s*.426,-1.111,0],[0,0,0],.115,iron);
    b.rod([0,-2.7,0],[0,-4.549,0],.132,.128,iron,M.metal,7,true);
    orb(b,0,-4.621,0,.251,.255,brass,M.metal,.94,8);
  }

  function crest(m){
    for(let j=-4;j<=4;j++){
      const t=j*.299;
      const end=(v,x,z)=>[v*sin(t)+x*cos(t),v*cos(t)-x*sin(t),z];
      const length=6.01-.047*j*j;
      const a=end(.31,-.112,0),b=end(.31,.112,0),c=end(length,.642,0),d=end(length,-.642,0),e=end(length+.562,0,.314);
      const rib=end(length,0,.633);
      const hue=j%2?0x5dc9b7:0x208782;
      m.tri(a,b,rib,patina,M.paint);
      m.tri(a,rib,d,hue,M.paint);
      m.tri(b,c,rib,mix(teal,patina,.47),M.paint);
      m.tri(d,rib,e,gold,M.paint);
      m.tri(rib,c,e,brass,M.paint);
      rod(m,[0,.36,.158],rib,.077,gold,M.paint,6);
      m.rod([0,0,-.224],end(length,0,-.237),.233,.463,patina,M.metal,5,true);
    }
    m.rod([0,.447,-.314],[0,.447,.726],1.26,1.16,gold,M.paint,14,true);
    orb(m,0,.447,.809,.728,.709,teal,M.glass,.576,10);
  }

  function pennant(m,h,w){
    m.rod([-w*.688,0,0],[w*.688,0,0],.115,.115,gold,M.paint,6,true);
    const cloth=(x,v)=>[w*x,-h*(v-.194*abs(x)*v**3),.119*sin(x*11+v*.93)+.087*v];
    for(let i=0;i<8;i++){
      const a=i/8-.5,b=a+.125;
      for(let j=0;j<5;j++){
        const c=j/5,d=c+.2;
        m.quad(cloth(a,d),cloth(b,d),cloth(b,c),cloth(a,c),i===0||i===7?gold:j===0?rust:scarlet,M.fabric);
      }
    }
    const z=.173;
    m.quad([0,-h*.741,z],[w*.268,-h*.412,z],[0,-h*.259,z],[-w*.268,-h*.412,z],gold,M.paint);
    m.quad([0,-h*.611,z+.045],[w*.167,-h*.417,z+.045],[0,-h*.337,z+.045],[-w*.167,-h*.417,z+.045],teal,M.paint);
  }

  function promenade(m){
    const step=3.884/13;
    for(let j=-6;j<=6;j++){
      const f=bay(m,j*step,19.211,2.411).at(0,0,0,PI);
      f.box(0,4.876,-.044,5.725,.223,.384,sand,ashlar);
      if(j!==0&&abs(j)!==4){
        f.box(0,.44,-.044,5.725,.223,.384,sand,ashlar);
        arch(f,0,.879,.012,1.982,3.379,chalk,iron,.191,.221,7);
        for(let l=-1;l<=1;l++)face(f,l*.437,2.468,.064,.091,2.983,brass,M.metal);
      }else arch(f,0,.013,.012,2.843,4.411,chalk,iron,.256,.431,9);
      const column=bay(m,(j-.5)*step,19.389,2.399);
      column.box(0,2.733,0,.527,5.45,.481,clay,brick);
      for(const y of [.353,4.787])column.box(0,y,0,.775,.584,.669,sand,ashlar);
    }
    for(const s of both){
      const end=bay(m,s*1.942,17.92,0).at(0,0,0,s*PI/2);
      end.box(0,2.889,.271,3.883,.457,.762,sand,ashlar);
      end.box(0,7.898,.323,3.984,.478,.741,chalk,ashlar);
      pennant(end.at(0,13.881,.563),6.065,2.298);
      pennant(bay(m,s*.596,15.711,20.881),5.583,1.637);
    }
  }

  function amphitheatre(m,q,world){
    podium(m,q,world);
    terraces(m,q);
    galleries(m,q);
    crest(m.at(0,21.103,-16.331));
    bell(m.at(0,20.335,-17.517),world);
    promenade(m);
    for(const s of both){
      const hall=bay(m,s*1.931,17.892,8.201);
      flag(hall.at(0,6.593,.082,s>0?.31:PI-.31),5.277,3.617,[scarlet,scarlet,scarlet,gold]);
      // Small fan-shaped buttresses connect the dry wings to the water.
      const shelf=m.at(s*11.411,0,10.597,-.371*s);
      for(let i=-2;i<=2;i++){
        const a=shelf.at(i*.726,0,2.244-.751*abs(i),-.109*i);
        blade(a,q,q(4.861,7.173),1.519,i*1.452,true);
      }
      const torch=m.at(7.547*s,2.41,8.283);
      torch.turn([[0,1.123,clay],[.352,1.13,sand],[.647,.749,chalk],[1.002,.552,sand],
        [4.091,.453,chalk],[4.34,.747,sand],[4.481,.831,brass],[4.676,1.041,iron],
        [5.138,1.329,patina],[5.336,1.381,gold]],10,ashlar,false);
      const fire=world.move(torch.at(0,5.249,0),t=>[0,.045*sin(8*t+s),0,t*1.629]);
      for(let i=0;i<7;i++){
        const flame=fire.at(0,0,0,TAU*i/7);
        const h=q(1.113,2.614);
        flame.turn([[-.069,.397,0xff3a0b,.62],[.288*h,.332,0xff9123,.532],
          [.654*h,.194,gold,.316,.213],[h,.024,0xffead1,.198,-.271]],5,M.light);
      }
    }
    // Sunken orchestra, a decorated proscenium, and access to the boats.
    const stage=m.at(0,2.419,4.291);
    stage.turn([[-.101,7.267,clay],[.232,7.139,sand],[.322,6.893,ivory]],32,ashlar,false);
    stage.turn([[.331,4.223,teal],[.354,4.109,patina]],27,M.paint);
    for(let i=0;i<15;i++){
      const ray=stage.at(0,0,0,i*TAU/15);
      ray.tri([-.437,.369,.791],[0,.379,3.941],[.437,.369,.791],gold,M.paint);
    }
    for(let j=0;j<3;j++)
      adult(stage.at(-2.542+j*2.013,.355,.94*cos(j*2.583),q(-.98,.37)),1.731,[scarlet,teal,brass][j],iron,j-1);
  }

  // Thin bedding planes in an irregular foreshore. The low wet stripe,
  // scree line and top are offset to expose shelves at different depths.
  function ledges(m,q,world,r,d,h){
    const phi=q(0,TAU);
    const points=circle(28,a=>{
      const w=.936+q(-.046,.044)+.092*sin(5*a+phi)+.039*sin(9*a);
      return [cos(a)*w,sin(a)*w,q(.737,1.115),q(-.116,.168)];
    });
    const row=(s,y,c,t)=>points.map(([x,z,l,j])=>[x*s*r,h*(y+t*j),d*z*s,tint(c,l)]);
    const wet=row(1,.049,0x64594e,.471),top=row(.701,1,0xd1a678,0);
    m.skin([row(.961,-1.842,iron,.371),wet,row(.979,.23,0xa18a74,.784),
      row(.947,.41,0x796051,1),row(.897,.472,0xc3a475,1),row(.918,.549,0x907361,1),
      row(.849,.721,0xb68b68,1),row(.823,.89,0xe3bd98,.551),top],rubble,false);
    m.cap(top,[0,h,0,sand],M.rock);
    for(let i=0;i<wet.length;i+=2){
      const [x,,z]=wet[i],f=m.at(x*.918,0,z*.916,i*.171);
      world.circle(f,1.839);
      const w=q(.521,1.18),t=q(.348,1.362);
      f.turn([[-1.637,w,iron],[t*.49,w,umber],[t,w*.593,tint(sand,q(.811,1.08)),.243]],5,M.rock,false);
    }
    return m.at(0,h,0);
  }

  function battenSail(m,world){
    const f=world.move(m,t=>[.168*sin(t*.58),0,.323*cos(t*.67),.081*sin(t*.341)],
      {beam:3.37,length:12.376,draft:.62});
    const chine=(w,l,h,c)=>circle(18,a=>{
      const x=cos(a),z=sin(a);
      return [w*x*(.97-.163*z),h+z**4*.758,z*l,c];
    });
    const deck=chine(1.717,6.189,1.56,cedar);
    f.skin([chine(1.218,4.647,-.879,iron),chine(1.379,5.866,.197,oak),chine(1.538,6.01,.537,scarlet),
      chine(1.643,6.116,.693,gold),chine(1.713,6.146,1.391,teal),deck],M.wood,false);
    f.cap(deck,[0,1.482,0,cedar],M.wood);
    for(const s of both){
      rod(f,[1.13*s,1.302,-1.439],[0,11.67,.092],.047,ivory,M.fabric,4);
      for(let j=0;j<4;j++){
        const z=j*1.841-3.417;
        f.box(1.51*s,1.08,z,.197,.364,.721,oak,M.wood);
      }
    }
    f.rod([0,.31,0],[0,14.693,0],.208,.128,oak,M.wood,7,true);
    for(const z of [-5.746,5.917])rod(f,[0,2.079,z],[0,13.119,0],.047,oak,M.wood,5);
    flag(f.at(0,12.832,0,1.381),2.027,3.719,[scarlet,gold]);
    // The lee bulge diminishes towards the stays and each full batten.
    const sail=f.at(.223,0,0,-1.632);
    const cloth=(u,v)=>[u*(8.871-2.081*v*v)-5.988+.831*v,
      3.076+v*(8.18+2.291*u)+.147*sin(PI*u),.516*sin(PI*u)+.137*sin(v*PI*8)];
    for(let j=0;j<=8;j++)for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6,v=j/8,d=(j+1)/8;
      rod(sail,cloth(a,v),cloth(b,v),.069,oak,M.wood);
      if(j===8)continue;
      sail.quad(cloth(a,v),cloth(b,v),cloth(b,d),cloth(a,d),i===0?rust:j%2?scarlet:0xdf5827,M.fabric);
    }
    f.box(0,2.026,-3.024,2.462,1.247,2.217,oak,M.wood);
    f.box(0,2.801,-3.024,2.836,.239,2.69,patina,M.wood);
    for(const s of both)for(const z of [-3.61,-2.564])
      f.box(s*1.241,2.218,z,.087,.518,.726,ivory,M.fabric);
    adult(f.at(.572,1.614,3.184,.33),1.681,linen,iron,1);
  }

  function pavilion(m,q,world){
    const d=ledges(m,q,world,12.971,9.372,2.18);
    outcrop(d.at(-1.912,0,-3.017,.11),q,13.928,4,8.981);
    const f=d.at(1.537,0,2.372,-.209);
    f.box(0,.381,0,7.991,.783,6.167,clay,brick);
    f.box(0,.817,0,8.461,.364,6.641,chalk,ashlar);
    for(const s of both){
      for(const b of both){
        const p=f.at(s*2.664,.999,b*1.909);
        p.turn([[0,.531,patina],[.438,.55,sand],[.72,.367,brass],[.858,.312,rust],[6.441,.296,rust],
          [6.668,.371,gold],[6.919,.571,teal]],8,M.wood,false);
        rod(p,[0,5.618,0],[-s*1.469,6.847,0],.14,brass,M.wood);
      }
      f.box(0,7.795,s*1.909,7.341,.502,.49,teal,M.wood);
      balustrade(f.at(s*2.99,1.016,0,PI/2),5.03,4);
    }
    f.box(0,7.77,0,.487,.492,4.145,oak,M.wood);
    pagodaRoof(f.at(0,8.081,0),4.003,2.416,teal,false);
    bell(f.at(0,7.582,0),world);
    for(let j=0;j<8;j++)f.box(0,.806-j*.271,3.461+j*.419,3.882,.397,.469,sand,ashlar);
    adult(f.at(-1.954,1.002,2.332,1.163),1.692,scarlet);
  }

  function cataract(m,q,world){
    const d=ledges(m.at(0,0,-2.548),q,world,11.762,7.697,2.14);
    for(const s of both){
      const f=d.at(5.252*s,0,-.496,s*.42);
      outcrop(f,q,s<0?13.98:11.71,2,5.729,s<0);
      spruce(d.at(s*5.822,0,2.682),q,s>0?7.163:5.72,1.727,0x35614a,0);
    }
    d.turn([[-.461,4.136,umber],[3.541,3.944,0x725046],[4.324,3.457,sand],[5.193,3.517,0x796356],
      [6.824,3.01,chalk]],9,M.rock,false);
    cascade(m.at(0,0,-.51),q,4.346,8.918,7.734,19);
  }

  function bridge(m,q,world){
    for(let j=-1;j<=1;j++){
      const arch=m.at(j*6.86,0,2.873);
      vault(arch,q,6.867,8.371,3.471,11);
      for(const s of both)world.circle(arch.at(s*2.743,0,0),1.446);
      arch.box(0,8.547,0,6.863,.352,3.798,clay,brick);
      for(const s of both)balustrade(arch.at(0,8.724,s*1.745),6.842,5,patina);
    }
    const d=ledges(m.at(-.246,0,-4.961),q,world,10.959,4.886,2.108);
    outcrop(d,q,14.16,4,8.998,false);
    for(const s of both){
      const abutment=m.at(s*10.198,0,2.331);
      blade(abutment,q,9.239,2.941,1.707*s,true);
      flag(m.at(7.617*s,8.718,2.216,s<0?.399:PI-.338),6.223,3.228,[teal,ivory,gold]);
    }
    for(let j=0;j<4;j++)
      adult(m.at(j*2.669-3.417,8.729,q(2.73,3.736),j===1?1.39:-1.71),q(1.561,1.86),j%2?rust:brass,iron,1);
  }

  function needles(m,q,world){
    // A natural sea arch where two opposing inclines meet.
    for(const s of both){
      const d=ledges(m.at(s*7.58,0,-.172,s*.291),q,world,5.946,8.32,1.694);
      for(let j=0;j<5;j++){
        const a=d.at(.44*s*j,0,j*.593-1.771,q(-.09,.09));
        blade(a,q,13.391-.833*j,2.21-.093*j,s*(-8.421+2.81*j),true);
      }
      for(let j=0;j<4;j++){
        const a=d.at(q(-1.64,1.83),0,q(.739,3.876),q(-.34,.334));
        blade(a,q,q(2.227,5.798),1.637,s*q(-1.973,.821),false);
      }
      spruce(d.at(-1.491*s,0,3.268),q,s<0?6.566:9.022,1.792,0x245841);
    }
    for(let j=-2;j<=2;j++){
      const x=j*1.225,y=13.146-abs(j)*.375;
      m.at(x,y,-1.312).turn([[-q(2.271,4.976),.082,0x55afaa],[-1.781,.491,0x91cfbc],
        [0,.987,0x95ab9b],[.787,.811,umber]],6,M.rock,false);
    }
  }

  function sailing(m,q,world){
    const d=ledges(m.at(.173,0,-5.074),q,world,11.824,5.948,1.529);
    outcrop(d,q,14.25,4,10.714,false);
    for(const s of both)spruce(d.at(6.24*s,0,.947),q,6.518,1.59,0x3e6036);
    battenSail(m.at(.31,0,5.132,1.267),world);
  }

  const fans=[cataract,pavilion,bridge,needles,sailing];
  atlas.add("fan",{main:amphitheatre,shore(m,q,i,world){fans[i](m,q,world);},
    barrier:sevenRibs,emblem:nautilus,view:{distance:63,x:3.14,width:47.27}});
})();
