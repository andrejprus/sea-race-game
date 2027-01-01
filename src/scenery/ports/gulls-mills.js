(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, mix } = k;
  const { atlas, both, ashlar, brick, tile, turf, stucco, rubble, arch, ledge,
    face, adult, crown, reeds, flag } = k.shore;
  const { PI, cos, sin } = Math;
  const ivory = 0xfff5dc, pearl = 0xfdfdf4, gold = 0xefad37, brass = 0xba762e;
  const iron = 0x223342, slate = 0x415766, copper = 0x237972, pane = 0x25516a;
  const walnut = 0x52311f, oak = 0x905631, clay = 0xaa4732, red = 0xcd3026;
  const kelp = 0x464e3d, chalk = 0xf4ead8, flint = 0x958f82;
  const bar = (m,a,b,r,c,mat=M.metal,n=5) => m.rod(a,b,r,r,c,mat,n);

  function fence(m,w,n,c,post=.104) {
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,.51,0,post,1.12,post,c,M.wood);
    for(const y of [.48,1.02])m.box(0,y,.031,w+.11,.099,.075,c,M.wood);
  }

  // 43. The chalk follows a dipping flint bed. The cracks stay aligned
  // between layers while the tide cuts back the softer lower courses.
  function fissures(m,rows,w) {
    // Interpolate each crack on the exposed edge of every bed. The
    // shaded side stays in contact as the wall steps back at a seam.
    const n=rows[0].length,q=k.stream(Math.round(w*5863));
    const stride=w>15?1:6;
    for(let i=0;i<n;i+=stride) {
      if(q()<.24)continue;
      const j=(i+1)%n,base=Math.floor(q(3,8)),end=Math.floor(q(base+2,12));
      const u=q(.211,.773),wide=q(.052,.213),depth=q(.093,.412);
      let prev;
      for(let l=base;l<=end;l++) {
        const a=rows[l][i],b=rows[l][j],offset=u+.101*sin(l*3.1+i*.777);
        const t=Math.max(.083,sin(PI*(l-base)/(end-base)));
        const point=(v,d)=>{
          const x=a[0]+(b[0]-a[0])*v,z=a[2]+(b[2]-a[2])*v;
          const f=1+d/Math.hypot(x,z);
          return [x*f,a[1]+(b[1]-a[1])*v,z*f];
        };
        const cur=[point(offset-wide*t,.008),point(offset-.021*t,.083+depth*t),
          point(offset+.031*t,.049*t),point(offset+wide*t,.038+depth*t*.39)];
        if(prev) {
          m.quad(prev[0],cur[0],cur[1],prev[1],i%3?chalk:0xd9d4bf,stucco);
          m.quad(prev[1],cur[1],cur[2],prev[2],0x756e61,stucco);
          m.quad(prev[2],cur[2],cur[3],prev[3],i%3?0xc0b7a3:chalk,stucco);
        }
        prev=cur;
      }
    }
  }

  function cliff(m,q,world,w,d,h,shelves=[],broken=false) {
    const n=w>15?70:w>9?26:w>6?20:13;
    const phase=q(0,TAU),grass=q()>.51?0x89a839:0x9aaf43;
    const ribs=Array.from({length:n},(_,i)=>{
      const a=(i+q(-.22,.22))*TAU/n;
      const round=t=>Math.sign(t)*Math.pow(Math.abs(t),.824);
      const x=w*round(cos(a)),z=d*round(sin(a));
      const split=i%7===1||i%11===5;
      const f=.928+sin(a*5+phase)*.045+cos(a*3+phase)*.035+q(-.036,.025)-(split?.096:0);
      return {x,z,f,light:split?q(.56,.78):q(.862,1.057),
        slope:.093*sin(a+.45)+.023*sin(3*a)+q(-.017,.017),
        cut:q(.023,.132),lip:broken?.11*sin(a*2+phase)+q(-.052,.032):q(-.03,.024)};
    });
    const row=(t,c,bite,tilt,cap=0)=>ribs.map(b=>{
      const r=b.f-b.cut*bite+q(-.021,.021)+cap*(.773-b.f);
      return [b.x*r,h*(t+tilt*b.slope+cap*b.lip),b.z*r,tint(c,b.light)];
    });
    const tide=row(0,kelp,.03,0);
    const high=row(.934,chalk,.33,.15,.46);
    const faceRows=[row(-3.43/h,0x35444a,.3,0),tide,
      row(.108,0x736d57,-.212,.16),row(.164,0xcac0a6,.821,.33),
      row(.357,0xe2dbcb,.47,.74),row(.399,flint,.64,.74),row(.425,chalk,.28,.74),
      row(.661,0xf5ebd9,.31,.86),row(.682,0xb7af99,.42,.86),
      row(.709,chalk,.05,.86),row(.854,0xe8dec8,.17,.48,.246),high];
    // Keep the intertidal rock wet. Fine lime grain on the dry upper
    // wall preserves its pale colour even beside phosphorescent water.
    m.skin(faceRows.slice(0,4),M.rock,false);
    m.skin(faceRows.slice(3),stucco,false);
    if(w>9)fissures(m,faceRows,w);
    const sod=row(.971,0x62642c,.38,.06,.69);
    const level=ribs.map(b=>[b.x*.739,h,b.z*.739,tint(grass,q(.85,1.09))]);
    m.skin([high,sod,level],turf);
    m.cap(level,[0,h,0,grass],turf);
    world.shoreline(m,tide,Math.min(w,d),1);
    // Detached flakes, streaks of chalk and guano, wet fallen boulders.
    for(let i=0;i<n;i++) {
      const [x,,z]=tide[i],f=m.at(x,0,z,Math.atan2(x*d*d,z*w*w));
      if(i%3===0) {
        const r=Math.min(w*.17,q(.43,1.28)),y=q(.63,2.52);
        f.turn([[-2,r,kelp],[y*.23,r*1.35,0x717061,.13,0,.79],
          [y*.84,r*.96,0xcabda6,.08*r,0,.75],[y,r*.61,chalk,.17*r,0,.79]],5,M.rock,false);
      }
      if(!(i%2)) {
        const a=faceRows[9][i],b=faceRows[7][i],c=faceRows[8][(i+1)%n];
        const shade=tint(0xfaf5e9,q(.86,1.05));
        m.tri(a,[(b[0]+c[0])*.51,b[1]-.07*h,(b[2]+c[2])*.51],c,shade,stucco);
      }
    }
    for(const [angle,index,size] of shelves) {
      const [x,y,z]=faceRows[index][Math.round(angle*n)%n];
      const f=m.at(x,y,z,Math.atan2(x*d*d,z*w*w));
      colony(f,q,size);
    }
    return m.at(0,h,0);
  }

  // Curled grasses and wind-pruned, yellow-flowering gorse.
  function gorse(m,q,w,full=false) {
    const n=full?6:3;
    for(let i=0;i<n;i++) {
      const a=i*2.39,x=w*cos(a)*q(.2,.72),z=.53*w*sin(a),h=w*q(.22,.41);
      const green=mix(0x334824,0x789534,q(.11,.87));
      crown(m,q,x,h*.43,z,h*1.32,h,green,5);
      for(let j=0;j<7;j++) {
        const f=j*2.4,r=h*q(.7,1.28),u=x+r*cos(f),v=z+r*sin(f),y=h*q(.73,1.28);
        m.tri([u-.117,y,v],[u+.11,y+.08,v],[u,y-.139,v-.058],j%4?gold:0xffdd38,M.leaf);
      }
    }
    for(let i=0;i<n*4;i++) {
      const x=w*q(-1,1),z=w*q(-.22,.67),y=q(.41,1.04);
      m.tri([x,0,z],[x+.154,y*.37,z+.084],[x+.416,y,z],0xa7ab44,M.leaf);
    }
  }

  // Herring gulls have a swept, dark-tipped hand and a broad elbow.
  // Cross-sections run from the root to each tip, including the underside.
  function gull(m,s,detail=false) {
    const p=(x,y,z)=>[x*s,y*s,z*s];
    const body=(rows,n)=>m.turn(rows.map(([y,r,c,z,d])=>[s*y,r*s,c,0,z*s,d]),n,M.matte);
    body([[-.197,.042,0x8e9ca4,.083,1],[-.103,.167,pearl,.071,2.45],
      [.036,.184,pearl,0,2.75],[.116,.138,0xb2c1ca,-.066,3.37],[.158,.048,0xc3ced8,0,3.6]],detail?12:6);
    body([[.008,.105,pearl,.357,1.31],[.128,.168,pearl,.416,1.16],
      [.224,.138,pearl,.415,1.14],[.278,.068,pearl,.41,1]],detail?10:5);
    m.rod(p(0,.128,.531),p(0,.092,.785),.075*s,.012*s,gold,M.paint,detail?8:4,true);
    for(const side of both) {
      const b=side*s;
      const joints=[[.084,.018,.092,.239],[.525,.296,.112,.228],[.944,.427,.054,.212],
        [1.223,.397,-.072,.152],[1.557,.267,-.317,.081],[1.712,.179,-.477,.012]];
      const rows=joints.map(([x,y,z,w],i)=>{
        const mantle=i<3?0xb6c4ce:iron,tip=i<4?pearl:slate;
        const at=(u,v,c)=>[x*b,(y+u*w)*s,(z+v*w)*s,c];
        const ring=[at(0,1,mantle),at(.292,.36,mantle),at(.125,-.73,mantle),
          at(.017,-1,tip),at(-.137,-.334,tip),at(-.197,.471,tip)];
        return side<0?ring.reverse():ring;
      });
      m.skin(rows,M.matte);
      if(detail) {
        for(let i=0;i<5;i++){
          const a=joints[i],b=joints[i+1];
          const ring=(x,y,z,w)=>p(side*x,y+w*.176,z-w*.794);
          const seam=(x,y,z,w)=>p(side*x,y+w*.44,z+w*.33);
          bar(m,ring(...a),ring(...b),s*.013,pearl,M.paint);
          bar(m,seam(...a),seam(...b),s*.016,i>2?slate:pearl,M.paint);
        }
        m.rod(p(.098*side,.17,.499),p(.139*side,.17,.54),s*.035,s*.034,iron,M.matte,8,true);
        m.rod(p(.116*side,.18,.541),p(.132*side,.18,.552),s*.009,s*.01,pearl,M.light,5,true);
      }
      m.tri(p(0,0,-.224),p(side*.229,.092,-.775),p(0,.115,-.761),pearl,M.matte);
    }
  }

  function soar(m,world,r,h,phase,scale) {
    const speed=4.7/r;
    const bird=world.move(m,t=>{
      const a=phase+t*speed;
      return [sin(a)*r,h+sin(a*2)*.91,r*cos(a),a+PI/2,-.091*cos(a*2),-.261+.173*sin(a*3)];
    });
    gull(bird,scale);
  }

  // Split willow hoops and loose strands sit on a lining of sedge. The
  // close obstacle also has mottling on each differently tinted shell.
  function nest(m,s,large=false) {
    const n=large?15:5,turn=(rows,x=0,z=0)=>m.at(x*s,0,z*s).turn(
      rows.map(([y,r,c])=>[y*s,r*s,c]),n,M.matte);
    turn([[0,.64,walnut],[.146,.885,oak],[.366,.969,0xb48447],[.465,.846,0xb0682a],
      [.306,.714,0x66371c]]);
    const count=large?5:1;
    for(let i=0;i<count;i++) {
      const twig=j=>{
        const a=TAU*(j+i*.27)/n,r=(.74+i*.05+.054*sin(5*a+i))*s;
        return [r*cos(a),s*(.169+.061*i+.047*sin(4*a+i)),r*sin(a)];
      };
      for(let j=0;j<n;j++)
        bar(m,twig(j),twig(j+1),s*.047,[walnut,0xbd8848,oak,0xd59748][(i+j)%4],M.wood,large?5:3);
    }
    for(let i=0;i<3;i++) {
      const x=.368*sin(i*TAU/3),z=.368*cos(i*TAU/3),c=[0xfff2c7,0xfaf8df,0xd1e4c4][i];
      const width=.31-i*.013;
      const egg=m.at(x*s,0,z*s,i*.697);
      egg.turn([[.302,.18,0xab9d71],[.491,width,c],[.749,width*.94,c],[.969,width*.63,c],
        [1.042,.058,c]].map(([y,r,col])=>[y*s,r*s,col,(y-.46)*.114*s]),large?10:4,M.matte);
      if(large)for(let j=0;j<11;j++) {
        const a=TAU*j*.382,y=.531+(j%4)*.117,r=s*width*(.996-.14*(j%4)/3);
        const point=(u,d)=>[r*cos(a+u)+s*(y-.46)*.114,s*(y+d),r*sin(a+u)];
        egg.tri(point(0,.046),point(.139,-.022),point(-.125,-.027),0x926941);
      }
    }
    if(!large)return;
    for(let j=0;j<17;j++) {
      const a=j*TAU/17;
      const point=(r,y,u)=>[s*r*cos(a+u),s*y,s*r*sin(a+u)];
      m.rod(point(.747,.047,-.173),point(1.014,.547,.16),s*.031,s*.013,
        j%2?0xc2874a:0x543317,M.wood,4,true);
    }
  }

  function colony(f,q,s) {
    f.turn([[-s*1.76,s*.78,flint,0,-s*.75,.612],[-s*.52,s*1.38,0xc6bcac,0,-s*.42,.97],
      [-s*.137,s*1.61,chalk,0,-s*.27,.961],[0,s*1.38,0xe5dcc3,0,-s*.23,.991]],7,stucco,false);
    nest(f.at(0,0,.37*s),s*.816);
    if(q()>.335) {
      const perch=f.at(-s*.961,0,-s*.034,.88);
      perch.turn([[0,.146*s,pearl],[.123*s,.227*s,pearl,0,0,1.82],[.234*s,.131*s,slate,0,0,1.72]],5,M.matte);
      perch.turn([[.129*s,.098*s,pearl,0,.187*s],[.366*s,.131*s,pearl,0,.244*s],
        [.43*s,.06*s,pearl,0,.23*s]],5,M.matte);
      perch.rod([0,.321*s,.33*s],[0,.303*s,.525*s],.052*s,.009*s,gold,M.paint,4);
    }
  }

  function lookoutCottage(m,w,roof,door) {
    const height=3.63,d=2.27;
    m.box(0,1.687,0,w,3.83,d*2,ivory,stucco);
    m.box(0,.27,0,w+.142,.76,d*2+.141,flint,rubble);
    for(const side of both) {
      const f=m.at(0,0,0,side>0?0:PI),end=f.at(0,0,0,PI/2);
      const verge=w/2+.24;
      f.quad([-verge,3.49,d+.31],[verge,3.49,d+.31],[verge,5.63,0],[-verge,5.63,0],roof,tile);
      f.box(0,3.49,d+.24,w+.47,.151,.22,iron,M.metal);
      f.box(w*.432,1.78,d+.121,.118,3.43,.134,iron,M.metal);
      end.tri([-d,height-.241,w/2],[d,height-.241,w/2],[0,5.59,w/2],ivory,stucco);
      for(const s of both) {
        bar(end,[s*(d+.31),3.49,verge],[0,5.63,verge],.114,ivory,M.wood);
        ledge(f,w*.303*s,1.936,d,1.43,1.85,.108,slate);
        face(f,w*.303*s,1.936,d+.128,1.24,1.64,pane,51);
        face(f,w*.303*s,1.936,d+.141,.071,1.64,ivory);
        face(f,w*.303*s,2.079,d+.15,1.26,.084,ivory);
        ledge(f,w*.303*s,.94,d,1.66,.169,.217,ivory);
      }
      ledge(f,0,1.411,d,1.693,2.92,.166,ivory);
      face(f,0,1.369,d+.179,1.393,2.666,door,M.wood);
      face(f,0,2.122,d+.191,.961,.741,0xffbb60,51);
      ledge(f,0,.041,d,1.83,.171,.596,flint,ashlar);
      ledge(f,0,2.922,d,1.988,.211,.727,slate);
      end.rod([0,4,w/2],[0,4,verge],.528,.471,slate,M.paint,10,true);
      end.rod([0,4,verge],[0,4,verge+.017],.393,.393,pane,M.glass,10,true);
    }
    bar(m,[-w*.5-.34,5.603,0],[w*.5+.34,5.603,0],.139,slate,tile);
    m.box(-w*.343,5.55,.21,.94,2.016,.86,clay,brick);
    m.box(-w*.343,6.51,.21,1.073,.156,.99,flint);
    for(const s of both)m.rod([-w*.343+.215*s,6.58,.21],[-w*.343+.215*s,7.01,.21],
      .17,.132,0xb85b3d,M.rock,7,true);
  }

  // Galvanised ribs support a pair of articulated-looking canopies. Their
  // leading spar changes sweep at the elbow. The feathers fan out in plan
  // so the ivory undersides are also visible from the back of the tower.
  function canopy(m,side) {
    const ridge=[[2.42,10.06,2.29],[4.15,10.81,2.98],[6.68,13.43,3.17],
      [9.24,15.77,3.22],[11.39,16.49,2.96],[13.62,16.31,2.31],
      [15.48,15.39,1.49],[17.31,14.18,.27],[19.1,12.41,-1.47]];
    const spar=(u,v=0,z=0)=>{
      const i=Math.min(Math.floor(u),ridge.length-2),t=u-i;
      const [x,y,d]=ridge[i].map((p,j)=>p+(ridge[i+1][j]-p)*t);
      return [side*x,y+v,d+z];
    };
    for(let i=0;i<8;i++) {
      const a=spar(i),b=spar(i+1);
      const c=spar(i,-.53,-3.04),d=spar(i+1,-.53,-3.04);
      bar(m,a,b,.246,copper,M.paint,8);
      bar(m,a,c,.122,brass);
      bar(m,c,d,.173,slate);
      bar(m,c,b,.103,gold);
      m.quad(a,b,d,c,i>5?slate:pearl,M.paint);
      bar(m,spar(i,-.278,.036),spar(i+1,-.278,.036),.114,gold,M.metal,6);
      if(i<5)bar(m,[side*2.39,7.847,0],spar(i+1,-.28,-1.654),.126,iron);
    }
    const feathers=16;
    for(let j=0;j<feathers;j++) {
      const u=j/2,rise=2.4+sin(u*.405)*1.54;
      const col=j>11?iron:j%3===0?0xede2bf:pearl;
      const pt=(t,lift,depth=0)=>{
        const x=spar(u+.55*t,-.127)[0]*side+lift*(.74+.133*u);
        return [side*x,spar(u+.55*t,-.127)[1]-rise*lift, spar(u+.55*t)[2]-(4.36-u*.173)*lift+depth];
      };
      const feather=[[0,0,0],[1,0,0],[1,.77,0],[.618,1.021,0],[0,.91,0]];
      const front=feather.map(([t,h])=>pt(t,h,.148));
      const back=feather.map(([t,h])=>pt(t,h,-.191));
      const mid=pt(.54,.42,.48),rear=pt(.5,.53,-.42);
      for(let i=0;i<5;i++){
        const a=i,b=(i+1)%5;
        m.tri(front[a],front[b],mid,tint(col,i<2?.958:1.027),M.paint);
        m.tri(back[b],back[a],rear,col,M.paint);
        m.quad(front[a],back[a],back[b],front[b],tint(col,.73),M.metal);
      }
      bar(m,front[0],front[4],.058,j>11?0x658495:brass);
      bar(m,mid,front[3],.056,j>11?slate:0xd9c899);
      if(j>11)bar(m,front[3],front[4],.084,pearl,M.paint);
    }
  }

  // A glazed, eight-sided observation room with bracketed balcony. Each
  // outward-leaning window has a sill, two transoms and its own sun hood.
  function observatory(m,world) {
    const oct=(rows,mat,close=false)=>m.turn(rows,8,mat,false,close,PI/8);
    oct([[-.66,4.76,flint],[.61,4.73,flint],[1.034,4.474,chalk],
      [1.218,4.41,slate]],ashlar,true);
    oct([[1.2,4.32,0xcbbb9a],[1.679,4.01,ivory],[6.86,4.01,ivory],
      [7.084,4.09,chalk],[7.51,3.96,flint]],ashlar);
    oct([[7.49,3.71,clay],[9.62,3.71,0xce5631],[10.187,3.344,clay],
      [13.117,3.344,0xb5492f]],brick,true);
    for(let i=0;i<8;i++){
      const a=m.at(0,0,0,i*PI/4);
      const front=!(i%4);
      const base=front?.381:2.188;
      // The stair at each doorway cuts into the dressed plinth.
      if(front) {
        ledge(a,0,2.88,3.425,2.539,5.522,.983,0xd7cbb4,ashlar);
        for(let l=0;l<3;l++)a.box(0,.069+l*.133,4.91-l*.314,2.21,.171,1.097,flint,ashlar);
      }
      const z=front?4.431:3.72;
      arch(a,0,base,z,1.707,5.59-base,chalk,front?copper:iron,.204,.194,9);
      face(a,0,3.402,z+.012,1.458,2.441,pane,51);
      face(a,0,3.496,z+.043,.088,2.719,ivory);
      for(let y=2.156;y<4.96;y+=.681)face(a,0,y,z+.055,1.53,.084,ivory);
      if(front)for(const x of [-.374,.374]) {
        ledge(a,x,1.29,z+.034,.58,1.129,.047,0x195954,M.wood);
        a.box(x*.57,1.65,z+.139,.112,.29,.087,brass,M.metal);
      }
      a.box(1.472,4.062,3.657,.285,5.75,.319,0xc2b9a2,ashlar);
      ledge(a,0,8.603,3.416,1.863,1.533,.134,chalk);
      face(a,0,8.603,3.566,1.517,1.181,pane,51);
      for(const x of [-.28,.28])face(a,x,8.603,3.582,.076,1.16,ivory);
      const f=a.at(0,0,0,PI/8);
      bar(f,[0,9.418,3.596],[0,13.104,5.163],.17,iron);
      bar(f,[0,11.67,3.183],[0,12.364,4.857],.125,brass);
      f.box(0,10.62,3.429,.278,3.978,.416,slate,M.metal);
    }
    oct([[6.559,4.117,slate],[6.786,4.453,ivory],[7.164,4.449,ivory],
      [7.336,4.098,slate],[7.49,3.722,gold]],M.paint);
    oct([[9.268,3.823,slate],[9.529,3.881,brass],[9.764,3.892,copper]],M.metal);
    oct([[12.722,3.38,iron],[13.08,5.52,slate],[13.274,5.61,copper],
      [13.36,5.62,gold],[13.528,5.508,ivory]],M.paint,true);
    oct([[13.519,3.417,copper],[14.051,3.531,iron],[14.263,3.587,ivory],
      [14.37,3.585,brass]],M.paint);
    oct([[14.353,3.473,pane],[17.891,4.05,0x498599]],51);
    for(let i=0;i<8;i++) {
      const a=m.at(0,0,0,i*PI/4);
      for(let j=-1;j<2;j++) {
        const x=(j-.5)*.881;
        bar(a,[x,14.271,3.218],[x*1.164,17.92,3.751],.086,ivory,M.paint);
      }
      for(const y of [14.427,15.463,17.114,17.857]) {
        const r=3.252+(y-14.427)*.151;
        a.box(0,y,r,r*.824,.097,.097,ivory,M.paint);
      }
      const arm=a.at(0,0,0,PI/8);
      bar(arm,[0,13.566,3.427],[0,17.978,4.032],.134,iron);
      a.box(0,18.063,3.852,3.455,.132,1.367,slate,M.metal);
      for(const s of both)bar(a,[s*1.419,17.434,3.658],[s*1.614,18.046,4.364],.062,brass);
      fence(a.at(0,13.556,4.981),4.106,5,iron,.084);
      for(const s of both)a.box(s*1.257,13.261,5.201,.113,.491,.174,brass,M.metal);
    }
    // A ribbed copper ogee roof and a wind vane on a brass spindle.
    const cap=[[17.89,4.184,iron],[18.166,4.984,copper],[18.366,4.968,gold],
      [18.588,4.193,0x398677],[19.554,3.272,copper],[20.391,2.612,0x359688],
      [21.133,1.724,0x267d73],[21.746,.481,0x60b094],[21.922,.424,brass]];
    m.turn(cap,16,M.metal,true);
    for(let i=0;i<16;i++) {
      const a=m.at(0,0,0,i*TAU/16);
      for(let j=3;j<cap.length;j++)
        bar(a,[0,cap[j-1][0],cap[j-1][1]],[0,cap[j][0],cap[j][1]],.074,0x1e514b);
    }
    m.turn([[21.87,.431,iron],[22.19,.413,brass],[22.39,.191,gold],[24.809,.082,iron]],9,M.metal);
    const vane=world.move(m.at(0,23.71,0),t=>[0,0,0,.76+.29*sin(t*1.624)+.12*sin(t*3.47)]);
    bar(vane,[-1.88,0,0],[2.013,0,0],.103,gold);
    vane.tri([1.51,.412,0],[2.369,0,0],[1.51,-.412,0],gold,M.metal);
    vane.quad([-2.099,-.649,.013],[-1.401,-.274,.013],[-1.401,.274,.013],[-2.099,.649,.013],brass,M.metal);
    vane.turn([[-.31,.1,gold],[0,.27,brass],[.31,.11,gold]],9,M.metal);
    for(const side of both)canopy(m,side);
    // A real brass telescope and two observers on the seaward gallery.
    for(let i=0;i<3;i++) {
      const a=i*TAU/3;
      bar(m,[1.417+.443*cos(a),13.525,4.226+.443*sin(a)],[1.417,14.936,4.226],.049,iron);
    }
    m.rod([1.062,14.847,3.68],[1.883,15.209,4.998],.118,.224,brass,M.metal,9,true);
    adult(m.at(-.731,13.535,4.341,-.411),1.791,0xe39c30);
    adult(m.at(.847,13.535,3.746,.469),1.716,red);
  }

  function cliffsOfGulls(m,q,world) {
    const top=cliff(m,q,world,19.5,15,11.57,[[.076,5,1.12],[.141,8,1.097],[.223,5,1.186],
      [.286,7,1.337],[.34,4,1.03],[.387,8,1.002],[.531,7,1.244],[.786,5,1.067],[.941,7,1.277]]);
    observatory(top.at(0,0,-.641),world);
    lookoutCottage(top.at(-9.19,0,-.951,.211),6.74,slate,red);
    lookoutCottage(top.at(8.97,0,-2.253,-.282),6.82,clay,copper);
    fence(top.at(0,0,9.933),13.1,11,ivory);
    for(const side of both) {
      fence(top.at(side*8.722,0,8.809,side*.462),5.08,4,ivory);
      for(let i=0;i<4;i++)gorse(top.at(side*(6.37+i*1.646),0,5.92-i*.524),q,q(1.07,1.94),true);
      gorse(top.at(5.78*side,0,-6.519),q,2.78,true);
      const here=top.at(side*2.608,0,6.97,.584*side);
      here.box(0,.462,0,1.963,.127,.53,oak,M.wood);
      here.box(0,.869,-.211,1.934,.352,.071,oak,M.wood);
      for(const x of [-.822,.822])here.box(x,.45,-.11,.104,.969,.13,iron,M.metal);
    }
    adult(top.at(-3.79,0,8.797,-.197),1.691,red);
    adult(top.at(-4.537,0,8.718,.833),1.778,0xdcb71e);
    for(let i=0;i<3;i++)soar(m,world,17.86-i*.922,15.14+i*1.181,.244+i*.538,.853-i*.106);
  }

  function archRock(m,q,world) {
    // The soffit, front, rear and grass rim share the same curved spine.
    // Two separate feet leave the tide visible right through the arch.
    for(const s of both) {
      const b=m.at(8.42*s,0,0,.14*s);
      const top=cliff(b,q,world,5.989,6.49,s<0?12.31:10.663,
        [[.146,5,1.146],[.282,8,1.003],[.682,7,1.282]],true);
      gorse(top,q,1.972);
    }
    const rows=[];
    for(let i=0;i<=18;i++) {
      const u=i/18,x=6.62*(2*u-1),y=2.41+6.116*sin(PI*u)**.656+q(-.287,.171);
      const d=q(2.49,3.187),top=11.94-u*1.484+.394*sin(u*PI*3)+q(-.29,.156);
      const f=(t,z,col)=>[x,y+t*(top-y),d*z,tint(col,q(.91,1.048))];
      rows.push([f(0,.84,0x806e5e),f(.364,1.08,chalk),f(.475,1,flint),
        f(.511,1.03,chalk),f(.88,.897,chalk),f(.971,.844,0x967f52),
        f(1,.631,0x899e3f),f(1,-.738,0x76903a),f(.894,-.871,chalk),
        f(.406,-1.03,0xddd8c6),f(.349,-.947,flint),f(.274,-.99,chalk),f(0,-.766,0x756960)]);
    }
    m.skin(rows,stucco,false);
    for(const s of both)soar(m,world,11.37,14.18+s*1.117,s+.65,.683);
    colony(m.at(-.84,10.031,2.973),q,1.071);
  }

  function ruin(m,q) {
    m.turn([[-.614,3.72,flint],[.98,3.63,0x9c9481],[1.16,3.47,ivory]],13,rubble,false);
    for(let j=0;j<7;j++)for(let i=0;i<14;i++) {
      const angle=(i+j*.5)*TAU/14;
      if(j>2+3.01*(1-cos(angle))+.427*sin(3*angle))continue;
      if(j<3&&cos(angle)>.94||j===4&&Math.abs(sin(angle))>.976)continue;
      const f=m.at(0,0,0,angle),c=mix(flint,chalk,q(.021,.66));
      const y=1.177+j*.804;
      f.box(0,y+.406,2.853,1.398,.823,.92,c,rubble);
      if(j>3&&i%3===0)f.box(.33,y+.93,2.967,.674,.332,.751,tint(c,.871),rubble);
    }
    arch(m,0,.05,3.35,1.62,3.941,0xc3b89e,0x292f30,.107,.196,8);
    for(const side of both)gorse(m.at(3.783*side,0,.16),q,1.42);
  }

  function birdReserves(m,q,i,world) {
    if(i===0)return archRock(m,q,world);
    if(i===1) {
      // Receding sea stacks in the lee of the last headland.
      for(const [x,z,r,h] of [[-8.76,-1.843,4.914,10.21],[-2.08,.7,4.17,16.046],
        [4.841,-1.32,3.85,12.737],[10.49,2.67,2.677,6.18]]) {
        const a=m.at(x,0,z,.381);
        const top=cliff(a,q,world,r,r*.91,h,[[.237,6,.943],[.686,8,.712]],true);
        gorse(top,q,.32*r);
        nest(top.at(.83,0,.144),.747);
      }
      soar(m,world,12.97,16.231,.386,.764);
    }else if(i===2) {
      const top=cliff(m,q,world,13.808,10.08,7.681,[[.112,6,.969],[.241,7,1.19],[.371,5,1.168],[.641,8,1.088]]);
      lookoutCottage(top.at(-2.51,0,-.476,.127),8.43,slate,red);
      // A watch-house with a pair of storm cones and a cross-yard.
      const mast=top.at(5.673,0,-.503);
      mast.rod([0,0,0],[0,10.084,0],.213,.094,ivory,M.wood,7,true);
      mast.box(0,7.947,0,5.676,.161,.191,ivory,M.wood);
      for(const s of both) {
        bar(mast,[0,9.731,0],[s*2.7,7.948,0],.042,iron);
        bar(mast,[s*2.318,7.948,0],[s*1.291,.71,0],.029,iron);
        mast.rod([s*2.122,6.462,0],[s*2.321,7.739,0],.687,.034,iron,M.fabric,8,true);
        mast.rod([0,4.457,0],[s*1.886,0,0],.093,.138,slate,M.metal);
      }
      fence(top.at(0,0,5.666),14.18,11,ivory);
      gorse(top.at(-6.19,0,3.61),q,2.621,true);
      adult(top.at(1.279,0,4.67),1.75,red);
    }else if(i===3) {
      const top=cliff(m.at(-1.6,0,-1.432,-.214),q,world,12.28,8.243,9.72,
        [[.15,7,.99],[.241,9,1.06],[.286,4,.962],[.421,7,1.19],[.712,6,.96]]);
      ruin(top.at(-1.91,0,-.473,-.471),q);
      for(let j=0;j<3;j++)gorse(top.at(3.65+j*1.239,0,-j*1.027),q,1.69);
      cliff(m.at(9.54,0,4.08,.267),q,world,3.573,3.48,5.133,[[.214,7,.868]],true);
    }else{
      // The coast path crosses a narrow ravine on hewn oak planks.
      for(const s of both) {
        const top=cliff(m.at(7.314*s,0,-.856),q,world,6.833,7.424,11.738,
          [[.128,6,1.231],[.253,8,.89],[.353,5,.977],[.765,8,.96]]);
        for(let l=0;l<2;l++)gorse(top.at((l-.5)*3.11,0,3.723),q,1.98);
        fence(top.at(s*1.94,0,-2.62),4.791,3,walnut);
      }
      for(let j=0;j<23;j++)m.box((j-11)*.348,11.827,-.612,.333,.183,2.131,tint(oak,q(.76,1.124)),M.wood);
      for(const s of both) {
        const z=-.612+s*.917;
        m.box(0,11.632,z,8.17,.264,.217,walnut,M.wood);
        fence(m.at(0,11.922,z),7.968,7,oak);
        bar(m,[s*2.917,8.317,z],[0,11.561,z],.191,walnut,M.wood);
      }
      adult(m.at(-1.471,11.921,-.358,1.48),1.681,red);
      adult(m.at(.276,11.921,-.872,.466),1.811,gold);
      soar(m,world,12.591,15.92,1.641,.811);
    }
  }

  atlas.add("gulls",{
    main:cliffsOfGulls,shore:birdReserves,barrier:m=>nest(m,5.19,true),
    emblem:m=>gull(m.at(0,2.57,0),3.12,true),view:{distance:72,x:5.767,width:53.4,angle:.153}
  });

  // 44. Reclaimed plots run up to a timber revetment. Keep the two banks
  // separate all the way down so the canal carries the actual race water.
  const pine = 0x1b5747, leaf = 0x5d9127, moss = 0x79982f;
  const flowers=[0xf22339,0xffcd15,0xe84f99,0xff6423,0x972d99,0xffefbc];
  function polder(m,q,world,w,d,h,side=0) {
    const n=side?8:6;
    const ring=[];
    for(let i=0;i<4;i++) {
      const along=i%2?d:w,across=i%2?w:d;
      for(let j=0;j<n;j++){
        const a=i*PI/2,t=j/n;
        const x=along-(j===0?.478:0)+q(-.065,.047);
        const z=across*(2*t-1);
        ring.push([x*cos(a)-z*sin(a),x*sin(a)+z*cos(a),q(.849,1.077)]);
      }
    }
    const row=(y,t,c)=>ring.map(([x,z,l])=>[x*(1+t/w),y,z*(1+t/d),tint(c,l)]);
    const foot=row(.16,.76,0x404039),edge=row(h*.737,.56,0x655036);
    m.skin([row(-3.21,.838,kelp),foot,row(.437,.718,0x534735),edge],M.wood,false);
    const top=row(h,0,0x91b448);
    m.skin([edge,row(h*.879,.372,0x697f2f),top],turf,false);
    m.cap(top,[0,h,0,moss],turf);
    for(let i=0;i<ring.length;i++) {
      const [x,,z]=foot[i],j=(i+1)%ring.length;
      const draw=(y,t)=>[x*t,y,z*t],next=(y,t)=>[foot[j][0]*t,y,foot[j][2]*t];
      if(!(i%2))world.circle(m.at(x*.89,0,z*.92),Math.min(w,d)*.164);
      if(!side&&i%2)continue;
      m.rod(draw(-.812,1.001),draw(h*.784,1),.124,.142,walnut,M.wood,5,true);
      const far=side?j:(i+2)%ring.length;
      const a=draw(h*.543,1.002),b=[foot[far][0]*1.002,h*.543,foot[far][2]*1.002];
      bar(m,a,b,.084,oak,M.wood,4);
      if(side)bar(m,draw(h*.781,.988),next(h*.781,.988),.076,0xa07a56,M.wood,4);
    }
    return m.at(0,h,0);
  }

  // Every band has an irregular crown. Individual cup-shaped flowers sit
  // above a folded leaf canopy so the colour carries to a low chase camera.
  function tulips(m,q,w,d,n,colour,count) {
    const span=w/n;
    for(let j=0;j<n;j++) {
      const f=m.at(span*(j+.5-n/2),0,0),c=flowers[(j+colour)%flowers.length];
      const corners=(r,h,col)=>[[r,h,-d/2,col],[r,h,d/2,col],[-r,h,d/2,col],[-r,h,-d/2,col]];
      const lip=corners(span*.418,.381,leaf);
      f.skin([corners(span*.411,-.136,0x386724),lip],50,false);
      const petals=corners(span*.379,.592,tint(c,.892));
      f.skin([lip,corners(span*.439,.491,tint(c,.73)),petals],M.leaf,false);
      f.cap(petals,[0,.661,0,tint(c,.747)],M.fabric);
      for(let l=0;l<count;l++) {
        const u=(l+.71)/count;
        const x=span*q(-.446,.446),z=d*(u-.5)+q(-.064,.053),y=q(.695,.973);
        const r=q(.117,.204),col=tint(c,q(.869,1.163));
        const bowl=[x,y-.171,z,tint(col,.761)],phase=q(-PI,PI);
        const pt=(i,h)=>[x+r*cos(phase+i*PI/2),y+h,z+r*sin(phase+i*PI/2),col];
        for(let i=0;i<4;i++) {
          const a=pt(i,.037),b=pt(i+1,.037);
          f.tri(bowl,a,b,null,M.matte);
          f.tri(a,b,pt(i+.5,.131),tint(col,i%2?1.121:.936),M.paint);
        }
        f.tri([x-.135,.279,z-.058],[x+.084,.362,z],bowl,0x477423,M.leaf);
        f.tri([x,.32,z],[x+.162,.513,z+.019],[x+.273,y+.048,z-.083],leaf,M.leaf);
        if(l%3===0)f.tri([x,.254,z],[x-.19,.43,z+.151],[x-.312,y-.063,z],0x76992e,M.leaf);
      }
    }
  }

  function bridge(m,w,arched=true) {
    const n=arched?16:10;
    const p=(u,z,y)=>[w*(u-.5),y+(arched?.867*sin(u*PI):0),z];
    for(let j=0;j<n;j++) {
      const a=j/n,b=(j+1)/n;
      const oakTop=j%2?0xa3693e:0xba8452;
      m.quad(p(a,.972,.091),p(b,.972,.091),p(b,-.972,.091),p(a,-.972,.091),oakTop,M.wood);
      for(const s of both) {
        const v=s*.966;
        m.quad(p(a,v,-.243),p(b,v,-.243),p(b,v,.093),p(a,v,.093),pine,M.wood);
        if(j%2===0) {
          const c=(j+2)/n;
          bar(m,p(a,v,-.31),p(c,v,-.31),.117,ivory,M.wood);
          bar(m,p(a,v,.49),p(c,v,.49),.054,ivory,M.wood);
          bar(m,p(a,v,1.162),p(c,v,1.162),.083,ivory,M.wood);
          bar(m,p(a,v,-.169),p(a,v,1.213),.073,ivory,M.wood);
        }
      }
    }
    for(const s of both) {
      bar(m,p(1,.966*s,-.17),p(1,.966*s,1.213),.073,ivory,M.wood);
      for(const t of [.093,.907])bar(m,p(t,.913*s,-3.008),p(t,.913*s,.052),.14,walnut,M.wood);
    }
  }

  function pollard(m,q,h) {
    const bark=0x6a462c;
    m.turn([[-.276,.392,walnut],[h*.249,.251,bark,.09],[h*.354,.423,bark,.193]],6,M.wood,false);
    for(let i=0;i<6;i++) {
      const a=i*2.39,x=h*.236*cos(a),z=h*.192*sin(a),y=h*q(.595,.792);
      m.rod([.178,h*.316,0],[x,y,z],.128,.041,bark,M.wood,4);
      const col=i%3?0x789931:0x9ea636;
      crown(m,q,x,y,z,h*.124,h*.201,col,5);
      const t=[x+h*.134*cos(a),y-h*.473,z+h*.093*sin(a)];
      const left=[x-.171,y+.063,z+.176],right=[x+.153,y,z-.154];
      m.tri(left,right,t,col,50);
    }
  }

  // Millwright's sails. The canvas bows between reefing strips rather
  // than occupying the whole ladder. Wind boards mirror with the hand
  // of the windshaft, keeping the cloth on the trailing side of the stock.
  function rotor(m,r,hand,trim,detail=true,phase=0) {
    const n=detail?13:7;
    for(let i=0;i<4;i++) {
      const a=i*PI/2+phase;
      const f=(t,u=0,v=0)=>[r*(t*cos(a)-hand*u*sin(a)),r*(t*sin(a)+hand*u*cos(a)),r*v];
      const spar=(a,b,w,c,mat=M.wood)=>bar(m,a,b,r*w,c,mat,4);
      m.rod(f(0),f(1.015),r*.034,r*.017,walnut,M.wood,6,true);
      spar(f(.086,0,.026),f(1.007,0,.016),.011,ivory,M.paint);
      spar(f(.224,.219),f(.986,.219),.009,pine);
      spar(f(.224,.113),f(.986,.113),.007,walnut);
      const cloth=(u,t)=>f(t,.019+.178*u,.008+.028*sin(u*PI)+.028*u*(1-t));
      for(let l=0;l<n;l++) {
        const b=.224+.762*l/n,e=.224+.762*(l+1)/n;
        spar(f(b,.006),f(b,.227),.006,walnut);
        m.quad(f(b,-.012),f(e,-.012),f(e,-.043,.029),f(b,-.043,.029),l===n-1?ivory:trim,M.paint);
        if(l<(detail?3:1))continue;
        const col=l===n-1||l===n-2?trim:l===n-3?ivory:l%2?0xf9e4b7:0xfff3d9;
        for(let j=0;j<3;j++)
          m.quad(cloth(j/3,b),cloth(j/3,e),cloth((j+1)/3,e),cloth((j+1)/3,b),col,M.fabric);
        if(detail&&!(l%3))spar(cloth(0,b),cloth(1,b),.004,0xa07856);
      }
      spar(f(.987,.006),f(.987,.227),.007,walnut);
      if(detail)for(const t of [.118,.164,.198,.408,.742,.951])
        m.rod(f(t-.007),f(t+.007),r*(.042-t*.016),r*(.042-t*.016),iron,M.metal,6);
    }
    const hub=(z,d,rad,c)=>m.rod([0,0,z*r],[0,0,d*r],r*rad,r*rad,c,M.paint,detail?14:8,true);
    hub(-.116,.046,.086,iron);
    hub(.046,.065,.077,ivory);
    hub(.065,.082,.061,trim);
    hub(.081,.109,.029,gold);
    if(detail)for(let i=0;i<8;i++){
      const a=i*PI/4,x=r*.049*sin(a),y=r*.049*cos(a);
      m.rod([x,y,.081*r],[x,y,.087*r],r*.006,r*.006,brass,M.metal,5,true);
    }
  }

  function shutter(m,x,y,z,w,h,col,extra) {
    ledge(m,x,y,z-.237,w+.323,h+.369,.321,ivory,M.wood);
    face(m,x,y,z+.101,w,h,pane,51);
    face(m,x,y,z+.116,.071,h,ivory);
    for(const t of [-1,1])face(m,x,y+t*h/6,z+.137,w,.069,ivory);
    ledge(m,x,y-h*.5-.148,z-.102,w+.553,.181,.393,slate);
    if(!extra)return;
    for(const side of both) {
      const u=x+side*(w*.748+.137);
      ledge(m,u,y,z-.169,w*.46,h+.046,.256,col,M.wood);
      m.tri([u-w*.209,y+.43*h,z+.092],[u+w*.209,y+.43*h,z+.092],[u,y,z+.092],ivory,M.paint);
      m.tri([u-w*.209,y-.43*h,z+.092],[u+w*.209,y-.43*h,z+.092],[u,y,z+.092],ivory,M.paint);
    }
  }

  // Brake ropes run down the tail frame to a winding wheel. On the
  // smock mill the wheel can be worked from the gallery, above the meadow.
  function tail(m,y,base,col) {
    const z=-5.04;
    for(const s of both) {
      bar(m,[s*5.242,y-.564,-1.628],[0,base+1.17,z],.119,pine,M.wood);
      bar(m,[s*3.761,y-.613,-2.671],[0,base+3.038,z+.16],.127,ivory,M.wood);
      bar(m,[s*5.21,y-.593,-1.613],[s*3.7,y-.59,-2.671],.136,red,M.wood);
      bar(m,[0,y+.016,-3.673],[s*1.869,base+.43,-4.641],.033,walnut);
    }
    for(const [w,d] of [[5.392,-1.65],[3.834,-2.671]])
      bar(m,[-w,y-.572,d],[w,y-.572,d],.17,ivory,M.wood,6);
    bar(m,[0,y+.546,-2.393],[0,base+.493,z],.189,pine,M.wood);
    bar(m,[0,base+1.19,z+.17],[0,base+1.19,z-.547],.15,iron);
    const rim=a=>[1.018*cos(a),base+1.19+1.018*sin(a),z-.396];
    for(let j=0;j<20;j++) {
      bar(m,rim(j*TAU/20),rim((j+1)*TAU/20),.099,col,M.wood);
      if(!(j%2))bar(m,rim(j*TAU/20),[0,base+1.19,z-.396],.061,oak,M.wood);
    }
  }

  function gallery(m,y) {
    const n=12,stage=5.978;
    m.turn([[y-.376,stage-.08,walnut],[y-.182,stage,pine],[y,stage,ivory]],n,M.wood,false);
    for(let i=0;i<n;i++) {
      const f=m.at(0,0,0,i*TAU/n+PI/n);
      const z=stage*cos(PI/n);
      for(const s of both) {
        bar(f,[0,y-3.661,3.786],[s*1.117,y-.204,z-.082],.116,ivory,M.wood);
        bar(f,[s*.866,y-1.482,z-.911],[s*.866,y-.136,z-.083],.084,pine,M.wood);
      }
      f.box(0,y-.131,z,3.02,.101,.148,ivory,M.wood);
      fence(f.at(0,y,z-.169),2.963,4,ivory,.086);
      bar(f,[-1.458,y+.061,z-.191],[1.458,y+1.031,z-.191],.054,pine,M.wood);
    }
    adult(m.at(-3.87,y,3.487,-.516),1.724,clay);
  }

  function mill(m,world,hand) {
    const smock=hand<0, y=smock?20.84:16.207,base=smock?6.436:0;
    const trim=smock?red:0x167572,n=smock?8:20;
    const stone=smock?0xbd6243:0xa64c34;
    const turn=(rows,mat,close=false)=>m.turn(rows,n,mat,!smock,close,PI/n);
    const toe=smock?4.412:4.226;
    turn([[-.327,toe+.411,0x645648],[.282,toe+.391,flint],[.533,toe+.297,ivory],
      [.756,toe+.102,slate]],ashlar);
    const at=y=>smock?toe-y*.091:toe-y*.106;
    const end=smock?base:y-2.116;
    turn([[.746,at(.746),tint(stone,.83)],[1.478,at(1.478),stone],[end,at(end),stone]],brick,true);
    if(smock) {
      gallery(m,base);
      turn([[base,3.916,iron],[base+.272,3.935,ivory],[base+.392,3.904,pine],
        [y-2.214,2.388,0x216254]],M.wood);
      for(let i=0;i<8;i++){
        const f=m.at(0,0,0,i*PI/4+PI/8);
        bar(f,[0,base,3.94],[0,y-2.08,2.396],.118,ivory,M.wood);
      }
      for(let j=0;j<20;j++) {
        const h=base+.483+j*.583,r=3.925-(h-base-.389)*.127;
        turn([[h,r,tint(pine,.58)],[h+.047,r+.012,tint(pine,1.361)]],M.wood);
      }
    }else{
      for(const h of [3.653,7.23,10.741,13.338]) {
        const r=at(h)+.044;
        turn([[h-.084,r,0x733125],[h+.029,r+.049,0xd78e58],[h+.167,r,stone]],brick);
      }
    }
    for(let j=0;j<4;j++) {
      const a=m.at(0,0,0,j*PI/2);
      const r=at(.411)*cos(PI/n)+.056;
      if(j%2===0) {
        ledge(a,0,1.714,r-.47,2.605,3.382,.574,tint(stone,.79),brick);
        arch(a,0,.026,r+.132,1.952,3.196,ivory,pine,.163,.189,9);
        for(const x of [-.576,0,.576])face(a,x,1.123,r+.174,.074,2.196,ivory);
        for(const y of [.271,1.962])face(a,0,y,r+.189,1.951,.129,ivory);
        a.box(0,.077,r+.361,2.493,.154,.723,flint,ashlar);
      }else shutter(a,0,2.024,r,.948,1.429,red,true);
      for(let l=0;l<3;l++) {
        const h=(smock?8.43:5.431)+l*(smock?3.78:3.333);
        const d=(smock?3.901-(h-base-1.385)*.128:at(h-1.163))*cos(PI/n);
        const f=l===1?a.at(0,0,0,smock?PI/4:PI/5):a;
        shutter(f,0,h,d,.941-l*.061,1.472-l*.117,smock?red:pine,l<2);
      }
    }
    // Deep rolling bonnet with offset ridge and scalloped front trim.
    const cap=(profile,mat)=>m.turn(profile,16,mat,true);
    cap([[y-2.243,2.463,iron],[y-2.181,2.879,ivory],[y-2.049,2.975,trim],
      [y-1.772,3.076,ivory],[y-1.593,3.048,iron]],M.wood);
    const cover=[[y-1.613,3.126,0x172b32,0,-.183,1.253],[y-1.338,3.238,slate,0,-.318,1.231],
      [y-.818,2.956,iron,0,-.391,1.289],[y+.442,2.424,slate,0,-.573,1.481],
      [y+1.475,1.7,iron,0,-.717,1.916],[y+2.008,.795,slate,0,-.576,2.626],
      [y+2.134,.124,iron,0,-.536,11.87]];
    cap(cover,tile);
    for(const s of both) {
      for(let j=1;j<cover.length;j++) {
        const rim=([h,r,,x,z,d])=>[.715*s*r,h,z+r*d*.7];
        bar(m,rim(cover[j-1]),rim(cover[j]),.067,ivory,M.wood);
      }
      bar(m,[s*2.761,y-1.527,1.591],[0,y+.867,2.831],.138,ivory,M.wood);
    }
    tail(m,y,base,red);
    const length=smock?6.118:5.071,radius=smock?10.126:8.739;
    m.rod([0,y-.231,2.108],[0,y,length],.634,.459,iron,M.metal,12);
    m.rod([0,y-.133,length-1.662],[0,y-.05,length-.864],.737,.621,red,M.paint,12);
    const speed=-hand*(smock?.456:.566);
    const sails=world.move(m.at(0,y,length),t=>[0,0,0,0,-.057,hand*.462+speed*t]);
    rotor(sails,radius,hand,trim);
  }

  function punt(m,world) {
    const hull=world.move(m,t=>[.082*sin(t*.71),0,.085*cos(t*.536),.032*sin(.532*t)],
      {beam:1.76,length:5.241,draft:.361});
    const bow=[[-2.709,.394,.57],[-2.119,.783,.471],[.667,.829,.42],[1.913,.703,.503],[2.776,.045,.737]];
    const rings=bow.map(([z,w,y])=>[[0,-.31,z,iron],[-w*.741,-.168,z,iron],[-w,y,z,pine],
      [-w*.899,y+.076,z,ivory],[-w*.823,.092,z,walnut],[w*.823,.092,z,oak],
      [w*.899,y+.076,z,ivory],[w,y,z,pine],[w*.741,-.168,z,iron]]);
    hull.skin(rings,M.paint,false);
    hull.cap(rings[0],[0,.144,-2.709,walnut],M.wood,true);
    for(const z of [-1.63,.092,1.612])hull.box(0,.37,z,1.394,.077,.342,oak,M.wood);
    bar(hull,[-.624,.519,-2.383],[.433,.524,1.848],.054,ivory,M.wood);
    hull.box(.19,.254,-.732,.721,.338,.699,walnut,M.wood);
  }

  function millIsland(m,q,world) {
    const h=1.697;
    for(const s of both) {
      const bank=m.at(9.113*s,0,0);
      const top=polder(bank,q,world,6.472,10.714,h,s);
      mill(top.at(0,0,s*1.192,-s*.078),world,s);
      const beds=top.at(0,0,8.558);
      beds.box(0,.248,0,11.953,.561,3.984,0x714833,M.wood);
      beds.box(0,.501,0,11.981,.136,4.013,leaf,turf);
      for(let j=0;j<7;j++)beds.box((j-3)*1.849,.298,2.025,.156,.681,.179,walnut,M.wood);
      tulips(beds.at(0,.57,0),q,11.783,3.916,6,s<0?0:3,38);
      tulips(top.at(0,0,-9.207),q,9.688,1.791,6,s<0?3:2,13);
      reeds(bank.at(0,.529,11.441),q,24,1.152);
      reeds(bank.at(s*6.99,.313,-4.338,PI/2),q,28,1.471);
      const tree=top.at(s*4.707,0,-6.887);
      pollard(tree,q,s>0?6.249:7.497);
    }
    bridge(m.at(0,h,5.668),7.773);
    adult(m.at(.744,h+.873,5.682,1.297),1.781,red);
    adult(m.at(4.427,h,6.102,-.581),1.797,gold);
    punt(m.at(0,0,-2.988),world);
    flag(m.at(3.616,h,-6.841),6.218,2.297,[0xb72034,pearl,0x294881]);
  }

  function canalHouse(m,wall,steps) {
    const w=2.981,d=2.723,y=steps?6.421:3.64;
    m.box(0,y/2-.121,0,w*2,y+.238,d*2,wall,brick);
    m.box(0,.29,0,w*2+.219,.656,d*2+.317,slate,ashlar);
    for(const s of both) {
      const a=m.at(0,0,0,s===1?0:PI),z=d+.261;
      a.quad([w+.21,y-.223,z],[w+.21,y-.223,-z],[0,y+3.869,-z],[0,y+3.869,z],clay,tile);
      a.tri([-w,y-.07,d],[w,y-.07,d],[0,y+3.931,d],wall,brick);
      a.box(w+.19,y-.171,0,.191,.213,2*z,ivory,M.wood);
      for(const x of [-1.922,1.922]) {
        shutter(a,x,2.079,d+.041,.922,1.701,pine,false);
        if(steps)shutter(a,x,4.876,d+.041,.844,1.491,pine,false);
      }
      a.box(0,1.437,d+.016,1.613,2.927,.29,ivory,M.wood);
      face(a,0,1.442,d+.167,1.343,2.713,pine,M.wood);
      face(a,0,2.207,d+.18,1.036,.734,pane,51);
      a.box(0,.088,d+.268,1.91,.197,.67,flint,ashlar);
      if(steps) {
        shutter(a,0,4.876,d+.041,.844,1.491,pine,false);
        for(let l=0;l<5;l++) {
          const u=2.936-.554*l;
          a.box(0,y+.41+l*.788,d+.129,u*2,.807,.432,wall,brick);
          a.box(0,y+.803+l*.788,d+.138,u*2+.217,.136,.517,ivory,ashlar);
        }
      }else for(const t of both)bar(a,[t*3.189,y-.228,z],[0,y+3.876,z],.114,ivory,M.wood);
      shutter(a,0,y+1.514,d+(steps?.357:.041),.818,1.122,pine,false);
      const side=a.at(0,0,0,PI/2);
      for(const x of [-1.342,1.342]) {
        shutter(side,x,2.041,w+.025,1.068,1.624,red,false);
        if(steps)shutter(side,x,4.922,w+.025,1.098,1.485,red,false);
      }
    }
    m.box(1.358,y+2.356,-1.529,.891,3.407,.792,wall,brick);
    m.box(1.358,y+4.083,-1.529,1.073,.176,1.077,ivory);
  }

  function liftingBridge(m,q,world) {
    for(const s of both) {
      const bank=m.at(7.067*s,0,0);
      const top=polder(bank,q,world,4.084,7.994,1.646);
      tulips(top.at(0,0,4.576),q,7.026,5.62,5,s<0?2:5,21);
      pollard(top.at(1.272*s,0,-4.271),q,7.768+s);
      reeds(bank.at(0,.27,8.676),q,17,1.676);
    }
    const deck=m.at(0,1.646,-.654);
    bridge(deck,7.573,false);
    for(const s of both) {
      const z=1.384*s;
      deck.box(-2.976,3.231,z,.411,6.897,.467,ivory,M.wood);
      deck.box(-2.976,6.682,z,.626,.296,.622,pine,M.wood);
      bar(deck,[-4.702,0,z],[-2.975,4.223,z],.177,pine,M.wood,4);
      bar(deck,[-6.247,5.336,z],[3.572,7.167,z],.299,ivory,M.wood,4);
      bar(deck,[-5.263,5.629,z],[.291,6.617,z],.096,red,M.wood,4);
      for(const x of [3.197,2.961])bar(deck,[x,7.076,z],[x,.071,s*.943],.052,iron);
      deck.rod([-2.979,5.994,z],[-2.979,5.994,z+s*.425],.291,.29,red,M.paint,8,true);
    }
    deck.box(-5.814,5.287,0,1.297,1.19,3.214,pine,M.wood);
    deck.box(-2.981,6.461,0,.314,.412,3.168,ivory,M.wood);
    deck.box(3.043,7.078,0,.364,.191,3.039,ivory,M.wood);
    adult(deck.at(1.255,.093,0,.993),1.622,red);
  }

  function greenhouse(m,w,d) {
    const h=2.739,rise=h+1.899;
    m.box(0,1.332,0,w*2,2.818,d*2,0x68a1a0,M.glass);
    m.box(0,.381,0,w*2+.12,.929,d*2+.11,clay,brick);
    for(const s of both) {
      const f=m.at(0,0,0,s>0?0:PI);
      f.quad([-w,h,d],[w,h,d],[w,rise,0],[-w,rise,0],0x93c8c0,M.glass);
      f.box(0,h,d,2*w+.2,.144,.143,ivory,M.metal);
      f.box(0,1.573,d,2*w,.08,.113,ivory,M.metal);
      for(let j=0;j<=7;j++) {
        const x=(j/7-.5)*w*2;
        bar(f,[x,.831,d],[x,h,d],.073,ivory);
        bar(f,[x,h,d],[x,rise,0],.073,ivory);
      }
      const end=f.at(0,0,0,PI/2);
      end.tri([-d,h-.06,w],[d,h-.06,w],[0,rise,w],0x407577,M.glass);
      for(const t of both)bar(end,[t*d,h,w],[0,rise,w],.104,ivory);
      shutter(end,0,1.586,w+.092,1.41,1.827,pine,false);
    }
    bar(m,[-w,rise,0],[w,rise,0],.114,ivory);
  }

  function drainageMill(m,world) {
    m.turn([[-.21,3.338,flint],[1.381,3.231,clay],[1.646,3.047,ivory],
      [6.731,1.117,0x714833],[6.939,1.223,walnut]],8,M.wood,false);
    for(let i=0;i<8;i++){
      const a=m.at(0,0,0,i*PI/4);
      bar(a,[0,1.578,3.169],[0,6.973,1.169],.121,ivory,M.wood);
    }
    m.box(0,9.21,0,3.756,4.838,4.761,pine,M.wood);
    for(const s of both) {
      const a=m.at(0,0,0,s>0?0:PI);
      for(const t of both)a.box(t*1.813,9.249,2.366,.152,4.794,.18,ivory,M.wood);
      a.quad([2.111,11.538,2.682],[2.111,11.538,-2.682],[0,13.533,-2.682],[0,13.533,2.682],clay,tile);
      a.tri([-1.881,11.571,2.396],[1.881,11.571,2.396],[0,13.533,2.396],pine,M.wood);
      for(const t of both)bar(a,[2.101*t,11.543,2.696],[0,13.556,2.696],.121,ivory,M.wood);
      shutter(a,0,8.831,2.413,1.077,1.412,red,true);
      shutter(a.at(0,0,0,PI/2),0,9.612,1.889,1.131,1.922,red,true);
      bar(m,[s*1.411,.063,-5.074],[s*1.411,7.017,-2.21],.109,ivory,M.wood);
    }
    for(let j=0;j<14;j++)bar(m,[-1.42,.321+j*.473,-4.97+j*.197],
      [1.42,.321+j*.473,-4.97+j*.197],.114,oak,M.wood,4);
    m.rod([0,10.867,2.221],[0,10.867,3.843],.336,.314,iron,M.metal,8);
    const sails=world.move(m.at(0,10.867,3.843),t=>[0,0,0,0,0,.57+.683*t]);
    rotor(sails,5.27,-1,red,false);
  }

  function sluice(m,world) {
    const origin=m.at(0,2.466,8.101);
    bar(origin,[0,0,-3.91],[0,0,1.038],.234,iron);
    const wheel=world.move(origin,t=>[0,0,0,0,0,.719*t]);
    const n=14;
    for(let j=0;j<n;j++){
      const pt=(i,r,z)=>[r*cos(i*TAU/n),r*sin(i*TAU/n),z];
      for(const s of both) {
        const z=s*.631;
        bar(wheel,pt(j,2.611,z),pt(j+1,2.611,z),.132,pine,M.wood);
        bar(wheel,pt(j,2.181,z),pt(j+1,2.181,z),.125,ivory,M.wood);
        if(j%2)bar(wheel,[0,0,z],pt(j,2.683,z),.106,pine,M.wood);
      }
      wheel.quad(pt(j,2.121,-.631),pt(j,2.842,-.631),pt(j,2.842,.631),pt(j,2.121,.631),oak,M.wood);
    }
    wheel.rod([0,0,-.863],[0,0,.907],.423,.461,red,M.paint,10,true);
  }

  function bulbFields(m,q,i,world) {
    if(i===1)return liftingBridge(m,q,world);
    // Each farm follows its own drainage line. The glasshouses sit on
    // low silt and the little wind pump stands on a higher, narrower bank.
    m=m.at(0,0,0,[.223,0,-.294,.381,-.154][i]);
    const [w,d,h]=i===2?[11.625,7.284,1.377]:i===3?[10.723,8.173,2.144]:[11.997,6.687,1.683];
    const top=polder(m,q,world,w,d,h);
    if(i===0) {
      canalHouse(top.at(-3.937,0,-2.11,-.084),clay,true);
      pollard(top.at(4.241,0,-2.48),q,7.941);
      pollard(top.at(8.81,0,-3.517),q,6.593);
      fence(top.at(3.647,0,.693),9.643,7,ivory);
    }else if(i===2) {
      greenhouse(top.at(-4.27,0,-2.62),5.622,2.623);
      greenhouse(top.at(6.169,0,-2.901),3.693,2.516);
      adult(top.at(2.159,0,.417),1.668,red);
    }else if(i===3) {
      drainageMill(top.at(.624,0,-.681,-.174),world);
      pollard(top.at(-7.687,0,-1.231),q,6.362);
    }else {
      canalHouse(top.at(0,0,2.848,PI/2),0x973b27,false);
      m.box(0,2.39,5.673,1.317,1.425,.383,flint,ashlar);
      m.rod([0,2.466,5.815],[0,2.466,6.063],.562,.493,pine,M.metal,10,true);
      sluice(m,world);
      for(const s of both) {
        pollard(top.at(s*6.071,0,-3.217),q,6.837+s);
        tulips(top.at(s*7.669,0,2.832),q,7.989,6.121,4,s>0?1:3,24);
      }
    }
    if(i!==4)tulips(top.at(0,0,i===3?5.149:3.953),q,w*1.853,i===3?4.23:4.772,11,i,19);
    for(const s of both) {
      reeds(m.at(s*w*.604,.291,d+.892),q,21,1.417);
      reeds(m.at(s*(w+.914),.348,s*d*.312,PI/2),q,19,1.696);
    }
    if(i===2||i===3) {
      const quay=m.at(i===2?-3.841:4.657,.976,d+1.482);
      for(let j=0;j<7;j++)quay.box(0,0,.307*(j-3),4.268,.163,.281,j%2?oak:0xa56138,M.wood);
      for(const s of both)bar(quay,[1.912*s,-2,1.032],[1.912*s,.53,1.032],.132,walnut,M.wood);
      for(let j=0;j<4;j++)quay.box(0,(h-.976)*(j+.5)/4,-.062-j*.45,1.726,.307,.472,oak,M.wood);
    }
  }

  // A folded paper pinwheel on the gate, with a different return colour
  // on the rolled underside of each vane and a brass retaining stud.
  function pinwheel(m) {
    m.rod([0,0,-.787],[0,5.821,-.787],.331,.246,oak,M.wood,9,true);
    m.rod([0,5.612,-1.224],[0,5.612,1.49],.336,.214,brass,M.metal,9,true);
    for(let i=0;i<4;i++) {
      const a=PI*.5*i+.278,c=[red,0x168ead,0x85b328,0xffac23][i];
      const p=(u,v)=>{
        const x=4.936*v*(1-u)+3.712*u*v,y=3.46*u*v+.087*v;
        const z=sin(u*PI)*v*1.694+.539*(1-v)+v*u*.278;
        return [x*cos(a)-y*sin(a),5.612+x*sin(a)+y*cos(a),z];
      };
      const fold=u=>{
        const x=3.712*u+1.624*sin(u*PI),y=3.547*u;
        const z=.539*(1-u)+.278*u-1.122*sin(u*PI);
        return [x*cos(a)-y*sin(a),5.612+x*sin(a)+y*cos(a),z];
      };
      for(let j=0;j<8;j++){
        const u=j/8,v=(j+1)/8;
        m.tri(p(u,1),p(v,1),p(0,0),tint(c,.87+.19*sin(u*PI)),M.fabric);
        if(j)m.tri(fold(u),fold(v),fold(0),mix(c,ivory,.329),M.fabric);
        bar(m,p(u,1),p(v,1),.049,ivory,M.paint,4);
      }
    }
    m.rod([0,5.612,.769],[0,5.612,1.207],.84,.773,ivory,M.paint,12,true);
    m.rod([0,5.612,1.207],[0,5.612,1.617],.528,.29,gold,M.metal,12,true);
  }

  function millMarker(m) {
    m.turn([[0,1.227,slate],[.522,1.323,pine],[.781,1.166,ivory],[4.813,.487,pine],
      [5.458,.498,gold]],8,M.wood,false);
    m.rod([0,4.96,-1.172],[0,4.96,1.172],.344,.344,iron,M.metal,8,true);
    for(const s of both)rotor(m.at(0,4.96,s*1.29,s<0?PI:0),4.363,s,red,false,s*.543);
  }

  atlas.add("mills",{
    main:millIsland,shore:bulbFields,barrier:millMarker,emblem:pinwheel,view:{distance:68,x:4.85,height:36.343,width:55.87,angle:-.559}
  });
})();
