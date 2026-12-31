(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb,radial}}=k;
  const {atlas,both,turf,rubble,ashlar,adult,seat,stairs,crown,sprays,blooms}=k.shore;
  const {cos,sin,PI}=Math;
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const cream=0xffefcd,gold=0xf5b741,bell=0xffdd85,scarlet=0xe0193c,wine=0x791b36;
  const turquoise=0x008a8d,marine=0x07404b,walnut=0x60351f,plum=0x9b2376;
  const black=0x151b34,silver=0xccdbec,steel=0x526581,cobalt=0x2240a3;
  const cyan=0x0aeffd,magenta=0xff2e96,violet=0x7244fb,mint=0x3dffad;
  const spectrum=[0xff324d,0xff9023,0xffeb38,mint,cyan,0x497afa,0xad39ff];

  function line(m,path,r,c,mat=M.metal,n=5){
    for(let i=1;i<path.length;i++)m.rod(path[i-1],path[i],r,r,c,mat,n);
  }

  // Drawn in sections along X. Each slice can lean independently of the
  // next one, e.g. at the forehead and bridge of a galloper's muzzle.
  function carve(m,slices,c,n=7){
    const layers=slices.map(([x,y,h,w,z=0])=>row(n,i=>{
      const a=i*TAU/n;
      return [x,y+h*cos(a),z-w*sin(a),c];
    }));
    m.skin(layers,M.paint);
    for(const i of [0,layers.length-1]){
      const [x,y,,,z=0]=slices[i];
      m.cap(layers[i],[x,y,z,c],M.paint,!i);
    }
  }

  // Wave-cut banks of pink sandstone or black columnar basalt. The crowns
  // stay level while each bed has a separate line of erosion below them.
  function bank(m,q,world,r,d,h,phase,basalt=false){
    const n=r>16?52:32,rock=basalt?0x394263:0xc68562;
    const top=basalt?0x384861:0x78a442;
    const rim=row(n,i=>{
      const a=TAU*i/n,w=.907+.06*sin(3*a+phase)+.026*cos(5*a-phase)+q(-.02,.02);
      return [cos(a)*w*r,sin(a)*w*d,q(.76,1.14),q(-.086,.096)];
    });
    const loop=(f,y,c,shift=0)=>rim.map(([x,z,l,j])=>[x*f,y+j*h*shift,z*f,tint(c,l)]);
    const foot=loop(.976,.04,tint(rock,.56),.21);
    const rimTop=loop(.82,h,top);
    m.skin([loop(.911,-3.3,0x2d303f),foot,loop(.951,.32*h,rock,1),
      loop(.916,.41*h,tint(rock,1.22),1),loop(.931,.55*h,rock,1),
      loop(.877,.88*h,basalt?steel:0xe5b37d,1)],rubble,false);
    m.skin([loop(.877,.88*h,basalt?steel:0xe5b37d,1),rimTop],basalt?ashlar:turf);
    m.cap(rimTop,[0,h,0,top],basalt?ashlar:turf);
    for(let j=0;j<n;j+=basalt?1:3){
      const [x,,z]=foot[j],a=m.at(.905*x,0,.905*z,.72*j);
      const u=q(.49,.96),v=h*q(.37,.95),c=tint(rock,q(.67,1.15));
      a.turn([[-1,u,tint(c,.73)],[v*.83,u*.96,c],[v,u*(basalt?.81:.47),tint(c,1.38),.15]],
        basalt?6:5,M.rock,false);
    }
    world.shoreline(m,foot,r,1);
    return m.at(0,h,0);
  }

  function visitors(m,q,n,step=1.28){
    const coats=[scarlet,cream,turquoise,gold,plum,marine];
    for(let j=0;j<n;j++){
      const lean=j%2?-.18:.18,x=(j-(n-1)/2)*step+lean;
      adult(m.at(x,0,q(-.44,.44),q(-.73,.73)+lean*3.1),q(1.48,1.89),
        coats[Math.floor(q(0,coats.length))],black,j%2?-1:1);
    }
  }

  function orchard(m,q,h,c){
    const p=[.053*h,.39*h,.04*h],b=[-.056*h,.63*h,-.024*h];
    m.rod([0,-.18,0],p,h*.032,h*.026,walnut,M.wood,7);
    m.rod(p,b,h*.026,h*.013,walnut,M.wood,6);
    for(let i=0;i<5;i++){
      const a=i*2.39+q(-.22,.22),r=i===4?.032:h*q(.133,.216);
      const x=cos(a)*r,z=sin(a)*r,y=h*(i===4?.85:q(.61,.77)),w=h*q(.15,.202);
      const root=i%2?p:b,knee=[x*.72,y*.8,z*.74];
      line(m,[root,knee,[x,y,z]],h*.012,walnut,M.wood,4);
      const petal=tint(c,q(.77,1.12));
      crown(m,q,x,y,z,w,.73*w,petal,5);
      sprays(m,x,y,z,w,.76*w,mix(petal,cream,.28),8);
      for(let j=0;j<4;j++){
        const a1=j*1.59,branch=m.at(x+w*.68*cos(a1),y-.32*w,z+w*.68*sin(a1),-a1);
        branch.tri([0,.26*w,0],[.41*w,.06*w,.29*w],[.61*w,-.47*w,0],0x508231,M.leaf);
        branch.tri([0,.26*w,0],[.61*w,-.47*w,0],[.55*w,.03*w,-.29*w],petal,M.leaf);
        if(j===0&&i!==4)branch.turn([[-.17*w,.061*w,0xffde81,.25*w],[.06*w,.121*w,cream,.21*w],
          [.183*w,.026*w,petal,.15*w]],4,M.light,false);
      }
    }
  }

  // Stitched gores follow a slack catenary between the eave and king pole.
  // The seam lies at full height, the centre of each panel below the seam.
  function canvas(m,r,h,n,c,bulbs=false){
    const shape=[[1,0],[.88,.079],[.57,.304],[.34,.545],[.15,.783],[.06,1]];
    const p=(j,k)=>{
      const a=TAU*j/n,[w,v]=shape[k],fold=sin(PI*j)**2;
      return [r*w*sin(a),h*(v-.054*fold*(1-v)),r*w*cos(a)];
    };
    for(let j=0;j<n;j++){
      const shade=j%2?c:cream;
      for(let k=1;k<shape.length;k++){
        for(const a of [j,j+.5])m.quad(p(a,k-1),p(a+.5,k-1),p(a+.5,k),p(a,k),shade,M.fabric);
      }
      const rim=k=>p(j+k,0),tip=k=>{
        const [x,y,z]=rim(k);
        return [x,y-r*(bulbs?.029+.015*sin(PI*k):.055+.036*sin(PI*k)),z];
      };
      for(let u=0;u<1;u+=.25){
        m.quad(tip(u),tip(u+.25),rim(u+.25),rim(u),shade,M.fabric);
        if(bulbs)m.rod(tip(u),tip(u+.25),.074,.074,bell,M.light,4);
      }
      if(bulbs)line(m,shape.map((_,k)=>p(j,k)),.065,gold,M.metal,4);
    }
    m.turn([[h*.93,.095*r,walnut],[h,.082*r,gold],[h+.041*r,.029*r,gold]],n,M.metal);
  }

  function pennant(m,h,w,c){
    m.rod([0,0,0],[0,h,0],w*.043,w*.024,gold,M.metal,7,true);
    const point=(t,u)=>[w*t,h-w*(.102+.155*t+u*(1-t)*.563+.072*sin(t*5)),w*t*.19*sin(t*7+u*.36)];
    for(let i=0;i<8;i++){
      const a=i/8,b=(i+1)/8;
      if(i===7)m.tri(point(a,1),point(b,0),point(a,0),c,M.flag);
      else m.quad(point(a,1),point(b,1),point(b,0),point(a,0),c,M.flag);
    }
    orb(m,0,h,0,w*.071,w*.075,bell,M.metal,1,6);
  }

  function galloper(m,color,trim){
    carve(m,[[-1.53,.1,.13,.11],[-1.28,.13,.55,.44],[-.83,.08,.68,.59],
      [-.44,0,.6,.54],[.32,.014,.61,.54],[.82,.13,.74,.57],[1.13,.22,.53,.45],[1.29,.27,.25,.16]],color);
    m.turn([[.02,.51,color,.83,0,.75],[.69,.55,color,1,0,.68],
      [1.32,.37,color,1.15,0,.71],[1.62,.27,color,1.26,0,.93]],7,M.paint);
    carve(m,[[.99,1.57,.21,.17],[1.26,1.61,.39,.33],[1.52,1.56,.35,.3],
      [1.85,1.3,.25,.195],[2.068,1.221,.23,.224],[2.2,1.185,.14,.164]],color);
    const hair=color===cream?0xc07423:0x3d1c24;
    carve(m,[[-2.25,-1.23,.037,.026],[-2.04,-.91,.54,.16],[-1.83,-.44,.61,.21],
      [-1.63,.092,.36,.19],[-1.32,.27,.16,.122]],hair,5);
    line(m,[[1.31,1.88,0],[.91,1.67,0],[.61,1.11,0],[.32,.69,0]],.19,hair,M.paint,6);
    for(const s of both){
      m.rod([1.204,1.81,s*.144],[1.23,2.246,s*.263],.122,.016,color,M.paint,5);
      m.rod([1.51,1.64,.239*s],[1.51,1.64,.326*s],.078,.074,black,M.glass,6,true);
      line(m,[[1.232,1.8,s*.22],[1.505,1.32,s*.294],[1.942,1.173,s*.212],
        [1.931,1.487,s*.164]],.039,trim,M.paint,4);
      line(m,[[1.89,1.18,s*.208],[.69,.64,s*.428],[.18,.79,s*.319]],.026,gold,M.metal,4);
      const legs=s>0?
        [[[.93,.03],[1.65,-.5],[1.107,-.678],[.936,-1.01]],
          [[-.984,.014],[-1.331,-.819],[-1.92,-1.28],[-2.276,-1.29]]]:
        [[[.84,.016],[1.32,-.61],[1.81,-1.09],[2.042,-1.15]],
          [[-.86,.005],[-.78,-.84],[-.929,-1.41],[-.785,-1.626]]];
      for(const path of legs){
        const p=path.map(([x,y])=>[x,y,s*.301]);
        m.rod(p[0],p[1],.256,.146,color,M.paint,6);
        m.rod(p[1],p[2],.155,.112,color,M.paint,5);
        m.rod(p[2],p[3],.127,.165,black,M.paint,5,true);
      }
      const a=m.at(0,0,s*.532,s<0?PI:0);
      a.quad([-.61,.41,0],[0,-.274,.084],[.61,.41,0],[0,.68,-.238],trim,M.fabric);
      a.rod([0,.1,.019],[0,.1,.109],.118,.113,bell,M.light,6,true);
      line(a,[[-.525,.321,.054],[0,-.249,.106],[.525,.321,.054]],.033,gold,M.metal,4);
    }
    carve(m,[[-.87,.658,.179,.31],[-.52,.62,.155,.48],[.11,.61,.141,.49],[.47,.69,.19,.33]],trim,6);
    m.rod([0,-1.06,0],[0,-.81,0],.157,.159,gold,M.metal,7,true);
  }

  function ticket(m,c){
    m.turn([[0,1.536,marine],[.24,1.64,gold],[.38,1.48,c],[1.48,1.48,c],
      [1.57,1.712,gold],[1.7,1.694,cream]],8,M.wood,false);
    radial(m,8,f=>{
      f.box(0,2.407,1.27,1.071,1.44,.073,0x214657,M.glass);
      f.box(.53,2.4,1.32,.16,1.55,.137,gold,M.metal);
      f.box(0,.95,1.407,.76,.699,.082,cream,M.paint);
      f.box(0,.95,1.46,.63,.54,.074,turquoise,M.paint);
    },PI/8);
    m.turn([[3.09,1.658,marine],[3.32,1.93,c],[3.47,1.97,gold]],8,M.wood,false);
    canvas(m.at(0,3.54,0),2.02,1.72,8,c);
    pennant(m.at(0,5.25,0),1.51,1.52,c);
  }

  function carnival(m,q,world){
    const floor=atlas.pad(m,q,world,{kind:"deck",r:21.48,h:1.9,top:0xc7915b,color:0x79513d});
    const axis=floor.at(0,0,-1.22),h=1.79;
    axis.turn([[0,13.512,marine],[.16,13.56,gold],[.34,13.32,wine],[1.325,13.32,scarlet],
      [1.43,13.54,cream],[1.62,13.54,gold]],48,M.paint,false);
    const yaw=t=>.264*t;
    const disk=world.move(axis,t=>[0,0,0,yaw(t)]);
    disk.turn([[1.634,13.516,gold],[h,13.54,0xecc89d]],48,M.wood);
    const up=world.move(axis,t=>[0,.591*sin(t*1.68),0,yaw(t)]);
    const down=world.move(axis,t=>[0,-.591*sin(t*1.68),0,yaw(t)]);
    const lacquer=[cream,0xe68c47,0xffcd74,0x8c5141];
    radial(disk,12,(f,j)=>{
      f.rod([0,h,11.26],[0,9.57,11.26],.104,.104,gold,M.metal,7);
      f.rod([0,h,11.26],[0,2.35,11.26],.253,.134,turquoise,M.paint,7,true);
      const trim=[scarlet,turquoise,plum][j%3];
      const mount=(j%2?up:down).at(0,0,0,TAU*j/12).at(0,4.686,11.26);
      galloper(mount,lacquer[j%4],trim);
      f.rod([0,9.42,3.9],[0,9.42,13.96],.161,.145,walnut,M.wood,6);
      f.rod([0,8.85,4.4],[0,9.264,8.729],.081,.122,bell,M.metal,5);
      for(const z of [8.73,12.943]){
        f.rod([0,9.406,z],[0,9.021,z],.081,.227,walnut,M.metal,5);
        f.rod([0,9.073,z],[0,8.838,z],.184,.134,bell,M.light,6,true);
      }
    });
    // The organ is fixed. Brass pipes alternate with silvered mirrors.
    axis.turn([[h,4.55,marine],[2.16,4.71,gold],[2.38,4.43,wine],
      [8.62,4.43,wine],[8.93,4.71,gold],[9.29,4.71,marine]],12,M.paint,false,true,PI/12);
    radial(axis,12,(f,j)=>{
      f.rod([1.114,2.19,4.27],[1.114,8.86,4.27],.194,.194,gold,M.metal,6);
      if(j%2){
        f.box(0,5.411,4.333,1.641,5.591,.271,cream,M.paint);
        f.box(0,5.411,4.503,1.323,5.187,.143,0x5ca7a9,M.glass);
      }else for(let u=-2;u<=2;u++){
        const y=8.24-.81*Math.abs(u);
        f.rod([u*.375,2.55,4.454],[u*.375,y,4.454],.18,.171,bell,M.metal,7,true);
        f.box(u*.375,y-.384,4.62,.23,.21,.035,walnut,M.paint);
      }
      for(const s of both)f.box(.948*s,5.473,4.409,.065,5.824,.074,bell,M.light);
    });
    // The rigid crown and scalloped gallery hang from the centre column.
    axis.turn([[9.59,13.73,wine],[9.85,14.18,gold],[10.07,14.18,marine],
      [11.77,14.18,turquoise],[11.98,14.37,gold],[12.25,14.38,wine]],32,M.paint,false);
    radial(axis,16,(a,j)=>{
      const f=a.at(0,0,14.17);
      const edge=u=>[2.764*u,10.03-.892*(1-u*u),-.266*u*u];
      for(let i=-3;i<3;i++){
        const u=i/3,v=(i+1)/3,p=edge(u),b=edge(v);
        f.quad(p,b,[b[0],10.298,b[2]],[p[0],10.298,p[2]],j%2?scarlet:wine,M.fabric);
        f.rod(p,b,.087,.087,bell,M.light,4);
      }
      f.rod([0,10.96,-.24],[0,10.96,.14],1.09,.94,gold,M.metal,10,true);
      f.rod([0,10.96,.15],[0,10.96,.208],.81,.76,wine,M.paint,10,true);
      k.forms.ray(f.at(0,10.96,.254),0,0,0,.713,.321,bell,M.light);
      for(const s of both){
        const profile=[[.924,11.18],[1.43,11.57],[2.29,11.38],[2.43,10.866],[2.05,10.563],[1.787,10.924]];
        line(f,profile.map(([x,y])=>[s*x,y,.104-.017*x*x]),.104,gold);
        f.rod([s*1.334,10.633,-.101],[s*1.334,10.633,.13],.166,.177,cream,M.light,6,true);
      }
    });
    canvas(axis.at(0,12.514,0),14.989,8.4,24,scarlet,true);
    axis.turn([[19.17,3.1,marine],[19.63,3.21,gold],[19.84,2.966,turquoise],[21.5,2.78,marine],
      [21.64,3.141,gold],[21.8,3.262,cream],[22.8,2.51,scarlet],[24.46,.572,wine]],16,M.metal,false);
    radial(axis,12,f=>{
      f.box(0,20.696,2.839,.704,1.228,.117,bell,M.light);
      f.rod([.68,19.74,2.84],[.68,21.743,2.72],.096,.104,gold,M.metal,5);
    });
    orb(axis,0,24.823,0,.747,.775,gold,M.metal);
    pennant(axis.at(0,25.19,0,-.14),4.548,5.7,scarlet);
    // Outer promenade with brass stanchions and electric globes.
    radial(floor,36,(a,j)=>{
      const f=a.at(0,0,19.925),p=[0,1.157,0];
      f.rod([0,0,0],p,.091,.068,marine,M.metal,5,true);
      for(const y of [.673,1.121])f.rod([0,y,0],[3.46,y,-.303],.056,.056,gold,M.metal,4);
      if(j%4===2){
        const h=j===2||j===34||j===18?2.151:4.021;
        f.rod([0,.219,0],[0,h,0],.128,.09,marine,M.metal,6);
        f.rod([0,h-.181,0],[0,h+.126,0],.19,.347,gold,M.metal,6);
        orb(f,0,h+.37,0,.369,.491,bell,M.light,1,7);
      }
    });
    for(const s of both){
      stairs(axis.at(0,0,s*16.688,s<0?PI:0),4.62,1.612,3.28);
      ticket(floor.at(s*13.623,0,9.62,s*.33),s>0?plum:scarlet);
      const pot=floor.at(s*16.556,0,-4.43);
      pot.turn([[0,1.388,marine],[1.348,1.842,turquoise],[1.511,1.921,gold]],10,M.paint,false);
      orchard(pot.at(0,1.5,0),q,s>0?8.74:9.51,s>0?0xff96c2:0xec6858);
      visitors(floor.at(s*7.616,0,14.92,s*.679),q,4);
      seat(floor.at(s*16.82,0,2.721,s*1.381));
    }
  }

  function balloon(m,h,c){
    const skin=[[.243,.23],[.434,.49],[.77,.91],[1,1],[1.235,.89],[1.398,.554],[1.463,.104]];
    const point=(i,j)=>{
      const [y,r]=skin[j],a=i*TAU/12,w=r*h*.445*(1+.054*sin(PI*i)**2);
      return [cos(a)*w,h*y,sin(a)*w];
    };
    for(let i=0;i<12;i++){
      for(let j=1;j<skin.length;j++)for(const u of [i,i+.5]){
        m.quad(point(u,j-1),point(u,j),point(u+.5,j),point(u+.5,j-1),i%2?cream:c,M.fabric);
      }
      if(i%2===1)line(m,skin.map((_,j)=>point(i,j)),.027,gold,M.fabric,4);
      if(i%2===0)m.rod(point(i,1),[0,1.247,0],.028,.028,walnut,M.fabric,4);
    }
    m.turn([[h*1.434,h*.148,gold],[h*1.485,h*.033,walnut]],12,M.metal);
    m.turn([[0,.74,walnut],[.94,.964,0xc17a39],[1.09,.973,walnut]],8,M.wood,false);
    radial(m,4,f=>f.rod([0,.907,.902],[0,.352*h,.15*h],.044,.044,walnut,M.fabric,4));
  }

  function clocktower(m){
    m.turn([[0,3.38,marine],[.67,3.47,gold],[.96,3.126,cream],[7.49,2.69,cream],
      [7.871,3.178,gold],[8.111,3.067,wine],[11.764,3.044,wine],
      [11.978,3.42,gold],[12.143,3.545,turquoise]],8,M.wood,false,true,PI/8);
    radial(m,4,f=>{
      f.box(0,3.71,2.781,1.756,4.87,.39,marine,M.wood);
      f.box(0,3.744,3.015,1.419,4.5,.142,0x346878,M.glass);
      for(const y of [2.26,3.5,4.74])f.box(0,y,3.102,1.612,.078,.073,gold,M.metal);
      for(const s of both){
        f.rod([1.088*s,.77,2.918],[1.019*s,7.552,2.52],.13,.098,marine,M.wood,6);
        f.rod([1.101*s,5.947,2.668],[.12*s,7.207,2.723],.11,.082,gold,M.metal,6);
      }
      f.rod([0,9.936,2.65],[0,9.936,2.89],1.818,1.681,gold,M.metal,16,true);
      f.rod([0,9.936,2.89],[0,9.936,3.02],1.52,1.51,cream,M.paint,16,true);
      for(let j=0;j<12;j++){
        const point=r=>[sin(j*TAU/12)*r,9.936+cos(j*TAU/12)*r,3.047];
        f.rod(point(1.208),point(1.418),.067,.067,walnut,M.wood,4);
      }
      line(f,[[-.679,10.516,3.088],[0,9.936,3.088],[.9,10.539,3.088]],.089,marine);
    });
    m.turn([[12.133,3.56,marine],[12.67,3.104,turquoise],[13.31,2.013,marine],
      [14.32,1.548,turquoise],[15.241,.278,gold]],8,M.metal,false);
    orb(m,0,15.383,0,.42,.49,gold,M.metal,1,7);
  }

  function teacup(m,c){
    m.turn([[0,1.12,c],[.177,1.382,c],[.318,1.222,gold],[.514,1.62,cream],[1.229,2.041,c],
      [1.73,2.114,c],[1.83,2.055,gold],[1.799,1.884,cream],[.67,1.515,cream]],12,M.paint);
    line(m,[[1.983,1.552,0],[2.697,1.681,0],[2.92,1.326,0],[2.796,.838,0],[1.602,.603,0]],.139,gold);
    radial(m,6,f=>f.rod([0,1.137,1.895],[0,1.137,2.077],.223,.235,cream,M.paint,6,true));
    m.rod([0,.65,0],[0,1.442,0],.132,.132,marine,M.metal);
    m.rod([0,1.449,0],[0,1.532,0],.47,.47,walnut,M.wood,9,true);
  }

  function sweets(m){
    m.box(0,1.482,0,6.53,2.964,3.724,turquoise,M.wood);
    m.box(0,2.12,1.914,5.83,1.61,.14,marine,M.glass);
    m.box(0,1.364,2.171,6.751,.173,1.365,cream,M.wood);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.753;
      m.box(x,3.257,0,.754,.607,4.72,i%2?cream:scarlet,M.fabric);
      const c=[0xff9bc5,gold,plum,mint,cream][i%5];
      m.rod([x*.744,1.47,2.332],[x*.744,1.886,2.332],.071,.22,0xe89c39,M.wood,6);
      orb(m,x*.744,1.966,2.332,.251,.281,c,M.paint,1,5);
    }
    m.turn([[3.433,.197,0xc07832],[7.109,1.623,0xffbc58],[7.313,1.751,0xa45625]],12,M.wood,false);
    for(let j=0;j<4;j++)orb(m,1.117*cos(j*1.571),7.81,1.117*sin(j*1.571),1.2,1.27,
      [0xf8c358,cream,0xe66ea8,0x78ddb1][j],M.paint,1,7);
    orb(m,0,9.311,0,1.49,1.32,cream,M.paint);
    orb(m,.4,10.51,.19,.61,.577,scarlet,M.paint,1,7);
    line(m,[[.393,10.92,.17],[.713,11.551,.19],[1.153,11.704,.23]],.077,marine);
  }

  function shipRide(m,world){
    for(const s of both){
      const f=m.at(0,0,s*3.44);
      f.rod([-6.088,0,0],[0,11.431,0],.51,.307,scarlet,M.paint,7);
      f.rod([6.088,0,0],[0,11.431,0],.51,.307,scarlet,M.paint,7);
      for(const t of both)f.rod([t*6.085,0,0],[t*5.25,1.527,0],.689,.553,marine,M.metal,7,true);
      f.box(0,6.17,0,5.791,.412,.427,gold,M.metal);
    }
    m.rod([0,11.44,-4.082],[0,11.44,4.082],.46,.46,marine,M.metal,12,true);
    for(const s of both)orb(m,0,11.44,4.073*s,.719,.72,gold,M.metal,1,7);
    const ride=world.move(m.at(0,11.44,0),t=>[0,0,0,0,0,.977*sin(t*1.11)]);
    for(const s of both){
      for(const t of both)ride.rod([0,0,2.057*s],[4.033*t,-7.111,1.547*s],.173,.173,turquoise,M.metal,6);
      const bow=(x,y)=>[x,y+1.991*(x/6)**2,1.523*s*(1-.64*(x/6)**4)];
      for(let j=-6;j<6;j++){
        for(const [a,b,c] of [[-9.648,-8.311,walnut],[-8.311,-7.821,marine],[-7.821,-7.611,gold]]){
          ride.quad(bow(j,a),bow(j+1,a),bow(j+1,b),bow(j,b),c,M.wood);
        }
        const u=bow(j,-9.648),v=bow(j+1,-9.648);
        ride.quad(u,v,[v[0],v[1]-.406,0],[u[0],u[1]-.406,0],wine,M.wood);
      }
      const end=bow(6,-7.611);
      ride.box(6*s,end[1]-.976,0,.144,2.06,1.11,walnut,M.wood);
    }
    for(let j=-4;j<=4;j+=2)ride.box(j,-8.081+1.991*(j/6)**2,0,.731,.567,2.781,scarlet,M.paint);
    ride.box(0,-8.683,0,9.781,.319,2.967,walnut,M.wood);
  }

  function promenade(m,depth){
    const p=(j,y)=>[13.627*sin(j*TAU/16),y,depth*cos(j*TAU/16)];
    for(let i=0;i<16;i++){
      if(i===8)continue;
      m.rod(p(i,0),p(i,1.17),.106,.084,marine,M.metal,4,true);
      if(i!==7){
        m.rod(p(i,1.123),p(i+1,1.123),.071,.071,gold,M.metal,4);
        m.rod(p(i,.554),p(i+1,.554),.053,.053,marine,M.metal,4);
      }
      if(i%4===2){
        const [x,,z]=p(i,0);
        m.rod(p(i,1),p(i,3.126),.073,.081,marine,M.metal,6);
        m.at(x,3.378,z).turn([[-.386,.122,bell],[.08,.291,cream],[.396,.053,cream]],5,M.light);
      }
    }
  }

  function fairground(m,q,i,world){
    const park=i===0||i===3;
    const a=park?bank(m,q,world,15.45,i===0?12.96:14.11,i===0?2:1.55,i):
      atlas.pad(m,q,world,{kind:i===1?"quay":"deck",r:15.23,ratio:i===1?.726:.853,h:1.57});
    if(!park)promenade(a,i===1?9.779:11.906);
    if(i===0){
      clocktower(a.at(-2,0,-1.05,.17));
      seat(a.at(-3,0,4.187));
      blooms(a.at(4,0,4.142),q,2,scarlet);
      blooms(a.at(-6,0,3.22),q,1.73,cream,29);
      seat(a.at(4.427,0,.61,.201));
      visitors(a.at(.3,0,6.221,.51),q,3);
    }else if(i===1){
      a.box(-1.492,.217,0,9.515,.434,6.491,marine,M.metal);
      const anchor=a.at(-1.493,.433,0);
      // A tethered balloon swings about its basket's attachment point.
      balloon(world.move(anchor,t=>[0,0,0,0,.044*cos(.52*t),.105*sin(.52*t)]),10.39,plum);
      ticket(a.at(7.532,0,1.603,.47),turquoise);
      visitors(a.at(1.503,0,5.492,PI),q,4);
    }else if(i===2){
      const f=a.at(-1.495,0,0);
      f.turn([[0,7.877,wine],[.531,7.897,scarlet],[.662,7.957,gold]],24,M.paint);
      const stage=world.move(f,t=>[0,0,0,.198*t]);
      stage.turn([[.677,7.871,gold],[.831,7.791,cream]],24,M.wood);
      stage.turn([[.83,1.77,marine],[1.34,1.442,gold],[2.339,1.872,scarlet],
        [3.598,1.37,cream],[3.673,1.611,gold],[4.146,.611,turquoise]],12,M.paint);
      orb(stage,0,4.719,0,.686,.796,gold);
      for(let j=0;j<4;j++){
        const phase=TAU*j/4;
        const cup=world.move(f,t=>{
          const a=phase+.198*t;
          return [5.027*sin(a),.83,5.027*cos(a),phase-.717*t];
        });
        teacup(cup,[plum,turquoise,wine,scarlet][j]);
      }
      visitors(a.at(-1,0,9.38,PI),q,5);
    }else if(i===3){
      sweets(a.at(-1.82,0,-.7,.139));
      visitors(a.at(-2,0,3.33,PI),q,4);
      seat(a.at(3.094,0,5.52,.47));
      blooms(a.at(-5.372,0,4.519),q,1.77,cream);
    }else{
      shipRide(a,world);
      visitors(a.at(.47,0,6.881,PI),q,5);
      seat(a.at(-6,0,6.32,-.51));
    }
    const flowers=[0xec5593,0xffb03f,0xc77dea,0xffb9cc,0xff7052];
    for(const s of both){
      const x=s>0?8.147:-8.922;
      const t=a.at(i===2?s*10.56:x,0,i===1?-3.145:i===2?-3.29:i===4?-5.331:-1.43);
      if(!park)t.turn([[0,1.093,walnut],[1,1.463,scarlet],[1.18,1.498,gold]],9,M.paint);
      orchard(t.at(0,park?0:1.18,0),q,(s>0?8.067:6.443)+Math.min(i,3)*.668,flowers[(i+(s>0?0:2))%5]);
    }
  }

  function circus(m){
    m.turn([[0,3.344,wine],[.43,3.46,gold],[.55,3.261,scarlet]],16,M.paint);
    radial(m,16,(a,j)=>{
      const c=j%2?cream:scarlet;
      const point=(x,y)=>[x,y,3.197];
      if(j%8!==0)a.quad(point(-.642,.46),point(.642,.46),point(.642,4.31),point(-.642,4.31),c,M.fabric);
      else{
        a.quad(point(-.64,.46),point(.64,.46),point(.64,4.31),point(-.64,4.31),wine,M.fabric);
        for(const s of both)a.tri([.643*s,.51,3.24],[0,4.27,3.27],[.643*s,4.27,3.34],gold,M.fabric);
      }
      a.rod([-.64,.377,3.206],[-.64,4.44,3.206],.071,.071,walnut,M.wood,5);
    });
    canvas(m.at(0,4.432,0),3.741,3.43,16,scarlet);
    pennant(m.at(0,7.84,0),1.752,1.633,turquoise);
  }

  function masquerade(m){
    // Curved cheek pieces with actual eye openings and an enamel crest.
    for(const s of both){
      const eye=[[.447,3.302],[.911,3.762],[1.811,4.054],[3.295,4.243],
        [2.821,3.494],[2.132,2.987],[1.351,2.886],[.814,3.041]];
      const face=[[0,4.436],[.846,4.992],[2.553,5.683],[5.396,6.096],
        [4.402,3.237],[3.106,1.791],[1.861,1.424],[0,2.041]];
      const ring=(w,z,c)=>eye.map(([x,y],j)=>{
        const u=x+w*(face[j][0]-x),v=y+w*(face[j][1]-y);
        return [s*u,v,z+.966-.323*u,c];
      });
      const sections=[[0,-.328,wine],[0,.06,gold],[.177,.189,gold],[.801,.181,plum],
        [1,.029,gold],[1,-.38,wine],[.57,-.435,turquoise],[0,-.328,gold]];
      const shell=sections.map(a=>ring(...a));
      for(let j=1;j<shell.length;j++){
        const inner=shell[j-1],outer=shell[j];
        // The two halves meet on the nose. Leave the buried seam open.
        for(let i=0;i<8;i++){
          if(j===5&&i===7)continue;
          const v=(i+1)%8;
          m.quad(inner[i],outer[i],outer[v],inner[v],null,M.paint);
        }
      }
      for(let j=0;j<3;j++){
        const c=[scarlet,turquoise,plum][j];
        const plume=row(6,i=>{
          const t=i/5,w=.057+.748*sin(t*PI)**.78;
          const x=s*(1+j*.68+(.54+j*1.262)*t),y=4.656+(5.236-j*.868)*t;
          const z=.11-.622*t*t;
          return [[x-w,y,z,c],[x,y-.143,z+.266,c],[x+w,y,z,c],[x,y+.12,z-.113,tint(c,.73)]];
        });
        m.skin(plume,M.paint,false);
        line(m,plume.map(a=>a[1]),.058,gold,M.metal,4);
      }
      const crest=ring(.866,.249,gold);
      for(const i of [1,2,4,5,6]){
        const [x,y,z]=crest[i];
        m.rod([x,y,z-.159],[x,y,z+.18],.186,.104,bell,M.light,6,true);
      }
    }
    m.turn([[.093,.036,scarlet,0,1.36],[1.917,.694,scarlet,0,1.052],
      [3.333,.36,plum,0,.871],[4.329,.632,gold,0,1.11],[5.312,.064,cream,0,.933]],7,M.metal,false);
  }

  atlas.add("carnival",{main:carnival,shore:fairground,emblem:masquerade,barrier:circus,
    view:{distance:57,x:3.37,angle:-.52}});

  // Laser channel. Luminous collars hang on the tips of the dark needles.
  // Crown, droop, and spacing drift between whorls to break up the tree line.
  function fibreFir(m,q,h,light){
    const c=0x143948,bark=0x352d4d;
    m.rod([0,-.17,0],[.015*h,h*.96,0],.022*h,.005*h,bark,M.wood,6,true);
    const seed=q(0,TAU);
    for(let i=0;i<6;i++){
      const v=i/6,r=h*(.218-.185*v),y=h*(.211+.738*v),x=.015*h*v;
      const tips=row(14,j=>{
        const a=j*TAU/14+seed+1.23*i;
        const u=(j%2?.62:1)*r*q(.85,1.173);
        return [x+cos(a)*u,y-h*(j%2?.003:q(.026,.085)),sin(a)*u,tint(c,q(.77,1.431))];
      });
      const edge=tips.map(([u,b,z])=>[.941*u,b+h*.021,.941*z,light]);
      m.skin([tips,edge],M.light,false);
      const upper=[x,y+.199*h,0,0x296666],lower=[x,y+.028*h,0,0x0d2939];
      for(let j=0;j<14;j++){
        m.tri(edge[(j+1)%14],edge[j],upper,tint(c,q(.77,1.38)+.42*v),50);
        m.tri(tips[j],tips[(j+1)%14],lower,0x10213e,M.leaf);
      }
    }
    orb(m,.015*h,h*1.013,0,.013*h,.025*h,light,M.light,1,5);
  }

  // A ribbed circular section in the optical bench's XY plane. The lip,
  // inner bore and rear face share their end coordinates at every joint.
  function raceway(m,r,b,z,depth,c,mat=M.metal,start=0,end=TAU,n=32){
    const profile=[[r-b,-1],[r,-1],[r,1],[r-b,1],[r-b,-1]];
    const p=(j,i)=>{
      const a=start+(end-start)*i/n,[w,v]=profile[j];
      return [cos(a)*w,sin(a)*w,z+depth*.5*v];
    };
    for(let i=0;i<n;i++)for(let j=0;j<4;j++)
      m.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c,mat);
    if(end-start<TAU){
      m.quad(p(0,0),p(1,0),p(2,0),p(3,0),c,mat);
      m.quad(p(3,n),p(2,n),p(1,n),p(0,n),c,mat);
    }
  }

  // A faceted optical spindle. The two sets of girdle vertices are offset
  // by half a facet to form individual kites with a narrow polished edge.
  function crystal(m,w,h,small=false){
    const n=small?5:7;
    const ring=(r,y,twist)=>row(n,j=>{
      const a=(j+twist)*TAU/n;
      return [w*r*cos(a),h*y,w*r*sin(a)];
    });
    const layers=[ring(.073,-1,.46),ring(.612,-.526,.29),ring(.964,-.16,.5),
      ring(1,.11,0),ring(.639,.516,.196),ring(.084,1,.48)];
    const shades=[cyan,0x453cd9,0x5494ff,magenta,0x1b58d4,violet,0x03bdff];
    for(let j=0;j<n;j++){
      const u=(j+1)%n,fillet=small?.049:.072;
      for(let i=1;i<layers.length;i++){
        const a=layers[i-1][j],b=layers[i-1][u],d=layers[i][j],e=layers[i][u];
        const shade=shades[(i+2*j)%7];
        m.tri(a,d,b,tint(shade,.87),M.glass);
        m.tri(d,e,b,mix(shade,0x75eeff,.44),M.glass);
        m.rod(a,d,fillet,fillet,i>3?0xffabdf:cyan,M.light,4);
        if(i===3||!small)m.rod(d,b,fillet*.63,fillet*.63,0x8feaff,M.light,4);
      }
    }
    for(const i of [0,layers.length-1]){
      const y=layers[i][0][1];
      m.cap(layers[i],[0,y,0,silver],M.metal,i===0);
    }
  }

  function gimbal(m,world){
    raceway(m,9.615,.71,0,1.819,black,M.metal,0,TAU,56);
    for(const s of both){
      raceway(m,9.691,.307,s*.923,.201,steel,M.metal,0,TAU,56);
      raceway(m,9.223,.166,s*.956,.155,cyan,M.light,0,TAU,56);
      const sleeve=m.at(0,0,0,s<0?PI:0);
      sleeve.rod([9.34,0,0],[11.177,0,0],1.27,1.54,black,M.metal,20,true);
      sleeve.rod([9.535,0,0],[9.147,0,0],1.402,1.213,silver,M.metal,16,true);
      sleeve.rod([9.15,0,0],[8.572,0,0],1.136,1.068,cobalt,M.metal,16,true);
      sleeve.rod([8.581,0,0],[8.297,0,0],.911,.684,cyan,M.light,14,true);
      // The light guide enters at the focal plane, outside the turning core.
      sleeve.rod([8.331,0,0],[4.052,0,0],.177,.066,0xe2fbff,M.light,8);
      for(let j=0;j<8;j++){
        const a=TAU*j/8,x=sin(a)*.872,y=cos(a)*.872;
        sleeve.rod([8.493,x,y],[4.101,x*.317,y*.317],.046,.043,spectrum[j%7],M.light,4);
      }
    }
    for(let i=0;i<20;i++){
      const a=TAU*(i+.083)/20,b=a+.257,c=i%5?steel:silver;
      raceway(m,9.974,.489,0,1.595,c,M.metal,a,b,4);
      raceway(m,10.034,.073,0,.353,i%5?cyan:magenta,M.light,a+.031,b-.031,3);
      for(const s of both){
        const x=cos(a+.127)*9.529,y=sin(a+.127)*9.529;
        m.rod([x,y,.962*s],[x,y,1.158*s],.126,.115,black,M.metal,6,true);
      }
    }
    const spin=world.move(m,t=>[0,0,0,.612*t]);
    crystal(spin,5.41,7.618);
    for(const s of both){
      spin.rod([0,7.142*s,0],[0,7.935*s,0],.94,1.28,black,M.metal,16,true);
      spin.rod([0,7.71*s,0],[0,7.893*s,0],1.277,1.299,magenta,M.light,16);
      m.rod([0,s*9.382,0],[0,s*7.939,0],.71,.718,steel,M.metal,12,true);
    }
    // Counter-rotating graduations sit clear of the horizontal light guides.
    for(const s of both){
      const dial=world.move(m.at(0,0,1.53*s),t=>[0,0,0,0,0,s*t*.198]);
      raceway(dial,8.981,.181,0,.167,silver,M.metal,0,TAU,52);
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        raceway(dial,8.813,.215,0,.191,j%3?cyan:magenta,M.light,a+.031,a+.413,5);
        for(let l=0;l<4;l++){
          const b=a+l*.092+.086,c=cos(b),d=sin(b),r=l?8.349:8.071;
          dial.rod([8.624*c,8.624*d,0],[c*r,d*r,0],.071,.047,l?steel:silver,M.metal,4);
        }
      }
      for(let j=0;j<8;j++){
        const a=TAU*(j+.5)/8;
        m.rod([9.119*cos(a),9.119*sin(a),s*.941],[8.883*cos(a),8.883*sin(a),s*1.538],
          .151,.113,black,M.metal,7,true);
      }
    }
  }

  // Swept pylons with anodised cheeks, recessed heat sinks, lightning rods
  // and a bifurcated luminous edge. Mirrored by rotating the whole pylon.
  function pylon(m,c){
    const levels=[
      [0,11.798,4.611,5.633],[2.671,11.884,4.27,5.235],[5.104,12.158,3.862,4.854],
      [8.263,12.641,3.531,4.307],[13.547,13.159,3.156,3.643],
      [18.413,13.101,2.922,3.168],[22.238,12.693,2.526,2.932],
      [26.45,11.382,2.205,2.398],[30.13,9.503,1.461,1.612],[33.096,7.532,.419,.667],
    ];
    const side=([y,x,w,d],u,v)=>[x+w*u,y,d*v];
    const point=(i,u,v)=>side(levels[i],u,v);
    const path=(u,v)=>levels.map(a=>side(a,u,v));
    const section=[[-.62,-1],[.65,-1],[1,-.632],[1,.632],[.65,1],[-.62,1],[-1,.61],[-1,-.61]];
    const rows=levels.map(l=>section.map(([x,z],j)=>[...side(l,x,z),[black,steel,black,steel,black,silver,cobalt,silver][j]]));
    m.skin(rows,M.metal,false);
    m.cap(rows.at(-1),[7.532,33.136,0,c],M.light);
    for(const s of both){
      for(const [a,b,color,mat] of [[-.61,-.389,silver,M.metal],[-.367,-.271,c,M.light],
        [-.241,.258,0x274876,M.glass],[.31,.397,cyan,M.light],[.436,.66,steel,M.metal]]){
        for(let i=0;i<levels.length-1;i++){
          const p=(j,v)=>point(j,v,1.017*s);
          m.quad(p(i,a),p(i,b),p(i+1,b),p(i+1,a),color,mat);
        }
      }
      for(let i=0;i<levels.length-1;i++){
        const l=levels[i],n=levels[i+1];
        const count=Math.ceil((n[0]-l[0])/.735);
        for(let j=0;j<count;j++){
          const t=(j+.37)/count;
          const [y,x,w,d]=l.map((v,k)=>v*(1-t)+n[k]*t);
          m.box(x,y,d*s*1.014,.487*w,.104,.169,j%5===1?cyan:steel,j%5===1?M.light:M.metal);
          if(s>0)m.box(x+1.021*w,y,0,.253,.167,d*1.07,j%4?steel:silver,M.metal);
        }
        m.rod(point(i,.937,.709*s),point(i+1,.937,.709*s),.153,.144,c,M.light,6);
      }
      line(m,path(-1.021,s*.484),.14,silver);
      const y=18.421;
      m.rod([13.121,y,2.844*s],[13.121,y,3.433*s],2.103,1.973,black,M.metal,24,true);
      const hub=m.at(13.121,y,3.487*s,s<0?PI:0);
      raceway(hub,1.979,.297,0,.224,steel,M.metal,0,TAU,20);
      raceway(hub,1.612,.133,0,.231,c,M.light,0,TAU,20);
      for(let j=0;j<8;j++){
        const a=j*TAU/8;
        hub.rod([1.807*cos(a),1.807*sin(a),.046],[1.807*cos(a),1.807*sin(a),.201],.116,.094,silver,M.metal,5,true);
      }
      hub.rod([0,0,-.105],[0,0,.215],1.27,1.103,cobalt,M.glass,20,true);
      hub.rod([0,0,.211],[0,0,.391],.89,.43,c,M.light,16,true);
      for(let j=0;j<3;j++){
        const x=15.15+.803*j,d=2.98-.481*j;
        m.rod([x,.123,d*s],[13.341+j*.603,7.362,d*.71*s],
          .663,.336,j===1?black:steel,M.metal,6,true);
      }
    }
    line(m,path(-1.034,0),.224,c,M.light,7);
    m.rod([7.527,32.726,0],[6.281,34.853,0],.347,.059,silver,M.metal,6,true);
    orb(m,6.273,34.87,0,.221,.245,magenta,M.light,1,7);
  }

  // Return ducts, insulated ribs and the continuous recessed control deck.
  function control(m,c){
    const shell=[[0,12.51,black],[.741,12.712,steel],[.853,12.821,cobalt],[1.571,12.553,black],
      [1.761,12.774,steel],[1.938,12.527,silver],[2.614,12.187,black],
      [4.521,12.482,black],[4.873,12.969,steel],[5.072,12.979,silver],[5.652,12.981,black],[6.11,12.417,steel]];
    m.turn(shell.map(([y,r,col])=>[y,r,col,0,0,.851]),36,M.metal,false);
    for(let i=0;i<36;i++){
      const edge=(u,y,r)=>[cos(u*TAU/36)*r,y,sin(u*TAU/36)*r*.851];
      const face=(a,b,y,z,d,r,color,mat)=>m.quad(edge(i+a,y,d),edge(i+a,z,r),
        edge(i+b,z,r),edge(i+b,y,d),color,mat);
      face(.04,.96,2.291,4.567,12.43,12.751,i%7?0x2d567d:0x68bbd8,i%7?M.glass:51);
      face(.02,.98,1.161,1.306,12.797,12.789,c,M.light);
      face(.117,.887,5.222,5.409,13.024,13.023,i%7?c:magenta,M.light);
      m.rod(edge(i,1.874,12.646),edge(i,4.921,12.977),.123,.103,silver,M.metal,5);
      m.rod(edge(i+.5,2.143,12.534),edge(i+.5,4.783,12.814),.056,.059,steel,M.metal,4);
      m.rod(edge(i,6.053,12.122),edge(i,7.154,12.122),.056,.057,silver,M.metal,5);
      m.rod(edge(i,7.154,12.122),edge(i+1,7.154,12.122),.072,.072,black,M.metal,5);
      if(i%2===0)m.rod(edge(i,5.956,11.256),edge(i,6.683,11.256),.186,.071,c,M.light,6,true);
    }
    for(const s of both){
      const door=m.at(0,0,10.736*s,s<0?PI:0);
      door.box(0,1.755,0,3.658,3.51,1.381,black,M.metal);
      door.box(0,3.55,.026,4.126,.399,1.663,silver,M.metal);
      for(const t of both){
        door.box(.741*t,1.551,.759,1.422,3.102,.184,steel,M.metal);
        door.box(.753*t,2.009,.862,1.217,.816,.06,0x172b52,M.glass);
        door.box(1.651*t,1.917,.745,.126,2.831,.113,mint,M.light);
        door.box(.673*t,1.201,.871,.997,.09,.092,black,M.metal);
        door.box(.299*t,1.199,.928,.287,.067,.041,0xffbf22,M.light);
        for(let j=0;j<3;j++)door.box(.761*t,.352+.136*j,.879,.897,.05,.087,black,M.metal);
      }
      door.box(0,3.554,.889,2.123,.132,.066,c,M.light);
    }
    m.turn([[6.102,5.939,black],[6.743,5.887,steel],[6.904,5.712,silver],[7.344,4.726,black],
      [7.481,4.581,cobalt],[7.781,3.153,black],[8.419,2.193,steel],[8.934,1.873,black]],24,M.metal,false);
    radial(m,28,(a,i)=>{
      a.rod([0,6.752,5.817],[0,7.818,3.01],.077,.106,i%4?steel:cyan,i%4?M.metal:M.light,5);
      a.box(0,6.473,5.911,.663,.187,.134,i%4?c:magenta,M.light);
    });
  }

  function installation(m,q,world){
    const a=bank(m,q,world,21.74,19.65,2.945,.717,true);
    control(a,cyan);
    for(const s of both){
      const f=a.at(0,0,0,s<0?PI:0),c=s>0?cyan:magenta;
      // Flared caissons carry the pylon heels out over the wave-cut ledge.
      f.at(13.937,0,0).turn([[-5.346,4.257,black,0,0,1.411],[-1.445,4.469,steel,0,0,1.407],
        [-.279,4.977,black,0,0,1.353],[.033,5.013,steel,0,0,1.352]],12,ashlar,false);
      pylon(f,c);
      const t=a.at(10.731*s,0,8.845);
      fibreFir(t,q,s>0?8.481:7.348,c);
      fibreFir(a.at(s*7.241,0,10.568),q,s>0?5.29:6.178,mint);
      fibreFir(a.at(s*9.347,0,-9.711),q,s>0?7.835:9.633,cyan);
      visitors(f.at(-3.563,6.103,7.564,-.341),q,3);
      const service=f.at(0,0,12.287);
      for(let j=0;j<3;j++)service.box(0,.026,.394*j,4.899,.087,.352,j===1?black:silver,M.metal);
    }
    gimbal(a.at(0,18.413,0),world);
  }

  function receiver(m,world){
    m.turn([[0,3.126,steel],[.342,3.233,silver],[.751,2.77,black],[1.14,1.874,cobalt],
      [5.51,1.132,steel],[5.97,1.361,black]],12,M.metal,false);
    const dish=world.move(m.at(0,5.921,0),t=>[0,0,0,.534*sin(.413*t),.483+.174*cos(.57*t)]);
    dish.turn([[-1.632,1.48,black],[-.739,1.984,steel],[0,2.112,black],
      [.613,3.677,cobalt],[1.725,5.663,steel],[1.947,5.654,silver],[1.765,5.258,silver],
      [.899,3.661,0x93afdf],[.32,1.759,cobalt],[.293,.83,black]],24,M.metal,false);
    radial(dish,12,(f,j)=>{
      f.rod([0,-1.34,1.19],[0,1.82,5.524],.133,.059,steel,M.metal,6);
      if(j%3===0)f.rod([0,1.692,4.91],[0,5.791,.327],.114,.073,black,M.metal,5);
      f.rod([0,.323,1.093],[0,1.887,5.433],.047,.063,cyan,M.light,4);
    });
    dish.turn([[5.183,.42,black],[5.379,.799,cobalt],[5.753,.88,cyan],
      [6.548,.653,silver],[6.818,.317,black]],12,M.metal);
    orb(dish,0,6.899,0,.253,.34,cyan,M.light,1,6);
  }

  function scanners(m,world){
    for(let i=0;i<3;i++){
      const a=m.at(4.628*(i-1),0,-2.36*(i%2)),c=[magenta,cyan,mint][i],h=[8.31,13.33,10.43][i];
      a.turn([[0,1.921,black],[.429,2.031,steel],[1.437,1.884,cobalt],
        [h-2.441,1.126,black],[h-1.947,1.377,steel],[h-1.373,1.255,black]],8,M.metal,false);
      radial(a,8,f=>{
        f.rod([0,.958,1.959],[0,h-2.307,1.182],.104,.093,steel,M.metal,5);
        f.rod([.199,2.143,1.866],[.149,h-3.231,1.332],.063,.068,c,M.light,5);
      });
      const lamp=world.move(a.at(0,h-1.297,0),t=>[0,0,0,(.487+i*.12)*t+i]);
      lamp.turn([[-.177,1.342,black],[.426,1.676,steel],[1.916,1.693,cobalt],[2.12,1.451,silver]],12,M.metal,false);
      for(const s of both){
        const lens=lamp.at(0,1.124,1.391*s,s<0?PI:0);
        lens.rod([0,0,-.17],[0,0,.517],.862,.776,black,M.metal,12,true);
        lens.rod([0,0,.505],[0,0,.687],.646,.541,c,M.light,12,true);
      }
    }
  }

  function cupola(m){
    m.turn([[0,6.326,black],[.961,6.131,steel],[1.316,6.23,cobalt],
      [4.063,6.23,black],[4.299,6.399,silver],[4.731,6.283,steel]],20,M.metal,false);
    radial(m,20,(f,i)=>{
      f.box(0,2.639,6.168,1.679,2.237,.157,i%4?0x234a72:0x9cf9ff,i%4?M.glass:51);
      f.box(.921,2.641,6.21,.137,2.928,.419,silver,M.metal);
      f.box(0,4.519,6.287,1.862,.14,.103,magenta,M.light);
    });
    const door=m.at(0,0,6.281);
    door.box(0,1.806,0,3.29,3.612,.865,steel,M.metal);
    door.box(0,3.639,.17,3.863,.284,1.387,black,M.metal);
    door.box(0,3.646,.876,2.887,.118,.074,mint,M.light);
    for(const s of both){
      door.box(s*.718,1.538,.458,1.356,3.076,.103,black,M.metal);
      door.box(s*.718,2.089,.533,1.082,1.584,.083,0x325095,M.glass);
      door.box(s*.255,1.126,.583,.08,.428,.079,silver,M.metal);
    }
    const layers=row(7,j=>row(12,i=>{
      const a=TAU*(i+.5*(j%2))/12,r=5.948*cos(.24*j);
      return [cos(a)*r,4.673+6.46*sin(.24*j),sin(a)*r];
    }));
    for(let j=1;j<layers.length;j++)for(let i=0;i<12;i++){
      const u=(i+1)%12,a=layers[j-1][i],b=layers[j-1][u],d=layers[j][i],e=layers[j][u];
      const p=j%2?d:a,v=j%2?b:e;
      m.tri(p,v,j%2?a:b,j%3?0x5589b3:0x417cb3,M.glass);
      m.tri(v,p,j%2?e:d,i%2?cobalt:0x517ea9,M.glass);
      m.rod(p,v,.061,.061,silver,M.metal,4);
      m.rod(a,d,.049,.049,i%4?steel:cyan,i%4?M.metal:M.light,4);
    }
    m.rod([0,10.938,0],[0,11.38,0],.981,.423,steel,M.metal,8,true);
    m.rod([0,11.381,0],[0,13.762,0],.142,.091,silver,M.metal,6);
    orb(m,0,13.773,0,.22,.151,magenta,M.light,1,7);
  }

  function turbine(m,world){
    m.turn([[0,3.055,steel],[1.072,2.884,black],[1.742,2.376,cobalt],[7.267,1.319,steel]],10,M.metal,false);
    m.rod([0,7.286,-1.548],[0,7.286,1.327],1.487,1.576,black,M.metal,16,true);
    const hub=m.at(0,7.286,1.899);
    raceway(hub,6.079,.586,0,1.642,steel);
    raceway(hub,6.197,.285,.861,.227,cyan,M.light);
    raceway(hub,5.613,.216,.803,.271,silver);
    const fins=world.move(hub,t=>[0,0,0,0,0,-.631*t]);
    for(let i=0;i<9;i++){
      const a=i*TAU/9;
      const p=(r,u,z)=>[r*cos(a+u),r*sin(a+u),z];
      hub.rod(p(1.115,0,-.894),p(5.762,0,-.783),.181,.119,black,M.metal,6);
      const blade=[[.785,.028],[2.781,.019],[4.721,.157],[5.269,.302]];
      for(let j=1;j<blade.length;j++){
        const [r,u]=blade[j-1],[w,v]=blade[j];
        fins.quad(p(r,u,.153),p(w,v,.21),p(w,v+.337,-.193),p(r,u+.337,-.211),
          i%2?cobalt:0x7787c5,M.metal);
        fins.rod(p(r,u,.153),p(w,v,.21),.099,.089,i%3?silver:magenta,i%3?M.metal:M.light,4);
      }
    }
    fins.rod([0,0,-.855],[0,0,.595],1.312,1.154,black,M.metal,16,true);
    fins.rod([0,0,.594],[0,0,1.195],.974,.631,cyan,M.light,16,true);
  }

  function collector(m){
    for(let i=0;i<3;i++){
      const f=m.at((i-1)*4.289,0,Math.abs(i-1)*1.579,(1-i)*.212);
      const h=i===1?14.933:10.653,w=1.863;
      f.box(0,1.073,-1.418,1.437,2.146,1.94,black,M.metal);
      f.rod([0,0,-1.4],[0,h*.79,-1.678],.324,.241,steel,M.metal,6,true);
      const pt=(t,x,off)=>[x*w,.587+t*h,1.973-4.162*t+1.467*t*t-.434*x*x+off];
      for(let j=0;j<8;j++)for(let u=0;u<3;u++){
        const a=u*2/3-1,b=(u+1)*2/3-1,y=j/8,z=(j+1)/8;
        f.quad(pt(y,a,0),pt(y,b,0),pt(z,b,0),pt(z,a,0),(j+u)%2?0x2257b1:0x357798,M.glass);
        if(u)f.rod(pt(y,a,0),pt(z,a,0),.052,.052,silver,M.metal,4);
        f.rod(pt(y,a,0),pt(y,b,0),.054,.054,j%3?steel:cyan,j%3?M.metal:M.light,4);
      }
      for(const s of both){
        const edge=row(9,j=>pt(j/8,s,0));
        line(f,edge,.119,s>0?magenta:cyan,M.light);
        f.rod([0,h*.473,-1.494],pt(.629,s,0),.141,.088,steel,M.metal,6);
        f.rod([0,h*.371,-1.571],pt(.21,s,0),.146,.089,steel,M.metal,6);
      }
    }
  }

  function lab(m,q,i,world){
    const a=bank(m,q,world,15.383,[13.81,10.796,14.792,11.837,12.371][i],
      [2.67,2.334,3.42,2.309,1.828][i],2.171*i,true);
    const f=a.at([-.79,0,1.384,-.81,0][i],0,-.979,[.32,0,-.129,.187,-.213][i]);
    [receiver,scanners,cupola,turbine,collector][i](f,world);
    for(const s of both){
      const x=s>0?9.044:-9.519;
      fibreFir(a.at(x,0,-.724*s),q,6.117+2.861*(1+s*.676)*(.43+.52*sin(i*.719)),s>0?cyan:magenta);
      fibreFir(a.at(x*.793,0,4.151*s),q,q(3.21,5.53),s>0?mint:cyan);
    }
    // A spine of columnar outcrops on one flank doubles as a breakwater.
    // Different bearings preserve the operating arcs of the receiver and fan.
    for(let j=0;j<11;j++){
      const azimuth=[-1.583,-2.195,.91,1.717,-.991][i]+j*.075-.33;
      const r=[10.933,10.894,11.685,10.968,10.489][i]+q(-.42,.24);
      const rock=m.at(r*sin(azimuth),0,r*cos(azimuth),.134*j);
      const h=q(2.894,4.724)+1.641*sin(j*.334),w=q(.53,1.019);
      const dark=tint(0x323d59,q(.824,1.263));
      rock.turn([[-1.761,w,dark],[.68,w,black],[h-.247,w*.837,dark],
        [h,w*.713,tint(dark,1.419),.079]],6,rubble,false);
    }
    if(i!==2){
      visitors(a.at(1.713,0,5.974,-.414),q,2);
      for(let j=0;j<4;j++){
        const f=a.at(-3.39+j*.971,0,5.333);
        f.box(0,.351,0,.881,.69,.713,j%2?black:steel,M.metal);
        f.box(0,.722,0,.908,.111,.747,silver,M.metal);
        f.box(0,.458,.368,.326,.081,.037,j%2?cyan:magenta,M.light);
      }
    }
  }

  function diamond(m){
    m.turn([[0,2.571,black],[.33,2.336,steel],[.642,2.203,cobalt],
      [.807,2.214,cyan],[1.364,1.122,black]],10,M.metal,false);
    const p=(scale,z)=>[[0,4.898-4.279*scale,z],[4.181*scale,4.898,z],[0,4.898+4.279*scale,z],
      [-4.181*scale,4.898,z]];
    const path=[[1.03,-.444],[1.09,-.236],[1.09,.236],[1.03,.444],[.794,.444],[.719,.327],
      [.719,-.327],[.794,-.444],[1.03,-.444]];
    m.skin(path.map(([d,z],i)=>p(d,z).map(a=>[...a,i%2?cobalt:black])),M.metal,false);
    for(const s of both){
      const f=m.at(0,0,0,s<0?PI:0);
      for(const [w,r,c] of [[1.033,.143,magenta],[.811,.115,cyan]]){
        const a=p(w,.484);
        line(f,[...a,a[0]],r,c,M.light,6);
      }
      for(const [x,y,z] of p(.919,.473))f.rod([x,y,z-.123],[x,y,z+.272],.37,.234,silver,M.metal,7,true);
    }
    m.rod([0,2.094,0],[0,2.661,0],.222,.173,cyan,M.light);
    m.rod([0,7.111,0],[0,7.879,0],.211,.231,magenta,M.light);
    crystal(m.at(0,4.901,0),1.661,2.31,true);
  }

  function prism(m){
    const p=(y,w,z,c)=>[[0,y+w*1.221,z,c],[w,y-.632*w,z,c],[-w,y-.632*w,z,c]];
    m.skin([p(3.721,3.65,-1.684,cobalt),p(3.721,4.153,-1.351,violet),p(3.721,4.153,1.351,cyan),
      p(3.721,3.65,1.684,cobalt)],M.glass,false);
    for(const s of both){
      const f=m.at(0,0,0,s<0?PI:0);
      const edge=p(3.721,3.65,1.684,cobalt);
      for(let i=0;i<3;i++){
        f.tri(edge[i],edge[(i+1)%3],[0,3.043,2.148],[violet,cobalt,0x1c6eb6][i],M.glass);
        f.rod(edge[i],edge[(i+1)%3],.157,.157,cyan,M.light,6);
      }
      f.rod([-5.713*s,3.644,2.167],[-.489*s,3.644,2.167],.216,.201,0xfcffff,M.light,7,true);
      for(let i=0;i<7;i++){
        const y=6.703-.932*i;
        f.rod([-.531*s,3.644,2.169],[5.48*s,y,2.169],.121,.175,spectrum[i],M.light,7,true);
      }
    }
    m.turn([[0,2.143,black],[.504,2.278,steel],[1.317,1.507,cobalt]],8,M.metal,false);
  }

  atlas.add("laser",{main:installation,shore:lab,emblem:prism,barrier:diamond,
    view:{distance:69,x:3.11,angle:-.278}});
})();
