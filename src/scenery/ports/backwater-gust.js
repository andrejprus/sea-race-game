(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb,ring}}=k;
  const {atlas,both,adult,face,ledge,windowBay,hip,turf,tile,ashlar,stucco}=k.shore;
  const {PI,sin,cos,abs}=Math;
  const ivory=0xfff4ce,white=0xf5f7f3,ochre=0xe6a13d,red=0xda3622,orange=0xff6123;
  const teal=0x187e79,navy=0x19395a,ink=0x192a34,brass=0xb5722b,rope=0xd9b679;
  const bark=0x574033,wood=0x99512c,teak=0x572c1e,clay=0xbc4926,saffron=0xffbb27;
  const steel=0x64798b,silver=0xc3d1d1,blue=0x146593,leaves=50;
  const line=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const circle=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const along=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n,i));
  const at=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

  // The channels cut under a soft, root-bound margin in the backwater.
  // On the exposed coast, offset strata break off as loose sea stacks.
  function bank(m,q,world,w,d,h,bend,bluff=false) {
    const n=w>15?44:28,phase=q(0,TAU);
    const top=bluff?0x9ca145:0x779b32,base=bluff?0x575450:0x483a2b;
    const edge=circle(n,a=>{
      const r=.914+.051*sin(3*a+phase)+.034*sin(7*a-1.6)+q(-.04,.024);
      return [cos(a)*r,sin(a)*r,.093*sin(a*5+phase)+q(-.047,.062),q(.79,1.18)];
    });
    const row=(s,y,c,f=1,shift=0)=>edge.map(([u,v,e,b])=>[
      w*(u*s+shift*e),h*(y+e*f),d*(v*s+bend*u*u),tint(c,b)]);
    const foot=row(1,.02,base,.09);
    const lip=row(.869,.87,bluff?0x918470:0x806340,.74);
    const colors=bluff?[row(.949,.18,0x64605a),row(.977,.26,0x786d63,1.1,.09),
      row(.961,.31,0xb3a38b,1.12,.09),row(.959,.35,0x716960,1.12,.09),
      row(.91,.67,0x847765,1.3,-.25),row(.91,.71,0xb4a088,1.29,-.23)]:
      [row(.972,.27,0x6a5237),row(.917,.57,0xaf8856,.97,-.21),row(.952,.73,0x775236,.82)];
    m.skin([row(.964,-3.3/h,0x2d3536),foot,...colors,lip],M.rock,false);
    const turfLine=row(.739,1,top,0);
    m.skin([lip,row(.858,.962,mix(top,ochre,.21),.55),turfLine],turf);
    m.cap(turfLine,[0,h,0,top],turf);
    for(let i=0;i<n;i+=2){
      const [x,,z]=foot[i],r=q(.5,1.31);
      world.circle(m.at(x*.864,0,z*.84),Math.min(2.35,.24*d));
      if(!bluff&&i%4)continue;
      const a=m.at(x*.96,0,z*.975,phase+.81*i);
      const c=tint(bluff?0x867869:0x796442,q(.76,1.04)),b=bluff?q(.26,.86)*h:r*.42;
      a.turn([[-1,r,base],[.16*b,r*1.09,tint(c,.73),0,0,.7],
        [.76*b,r*.82,c,.26*r,.17,.68],[b,r*.48,tint(c,1.22),.29*r,.22,.77]],5,M.rock,false);
    }
    return m.at(0,h,0);
  }

  // Split blades of flax or water reeds. The shaded fold changes sides
  // as each stalk bends away from the crown. Rushes carry brown seed heads.
  function clump(m,q,h,flax=false) {
    const shade=flax?0x65713e:0x749932;
    for(let i=0;i<14;i++){
      const a=i*2.39996,u=cos(a),v=sin(a),l=h*q(.46,.96);
      const w=h*(flax?.063:.037),r=q(.08,.38)*h;
      const x=u*r,z=v*r,b=flax?.37*h:.02*h;
      const p=[.64*x,-.29*h,.64*z],t=[1.5*x+b,l,1.5*z];
      const mid=[x+.29*b,.52*l,z],c=tint(shade,q(.68,1.32));
      for(const s of both){
        const edge=[mid[0]+s*w*v,.43*l,z-s*w*u];
        m.tri(p,edge,mid,tint(c,s>0?.59:.77),leaves);
        m.tri(edge,t,mid,tint(c,s>0?.95:1.24),leaves);
      }
      if(!flax&&i%5===0){
        line(m,p,[x,l,z],.021,0x7d9137,M.leaf,3);
        m.rod([x,l,z],[x,l+.15*h,z],.048,.038,0x8c4c27,M.wood,4,true);
      }
    }
  }

  function willow(m,q,h,sprays=7) {
    const color=tint(0x89ab3b,q(.79,1.13));
    const joint=[h*.073,h*.362,0];
    m.turn([[-.77,h*.059,0x3e3025],[.09*h,.04*h,bark,-.023*h],
      [joint[1],.031*h,bark,joint[0]],[.54*h,.02*h,bark,-.02*h],
      [.76*h,.014*h,bark,-.054*h,.078*h]],7,M.wood,false);
    for(let i=0;i<7;i++){
      const a=i*2.39996;
      m.rod([0,h*.122,0],[.15*h*cos(a),-.25,.139*h*sin(a)],.023*h,.009*h,bark,M.wood,5);
    }
    // Long branches curve upwards and split into curtains of flexible whips.
    for(let j=0;j<sprays;j++){
      const a=2.39996*j,b=m.at(0,0,0,a);
      const y=q(.693,.86)*h,x=q(.171,.274)*h;
      const fork=[x*.619,.563*h,-.042*h],tip=[x,y,0];
      b.rod([joint[0]*cos(a),joint[1],joint[0]*sin(a)],fork,.021*h,.012*h,bark,M.wood,5);
      b.rod(fork,tip,.014*h,.008*h,0x7d6742,M.wood,4);
      const col=tint(color,q(.79,1.096)),w=q(.137,.198)*h;
      const tuft=(v,r,c)=>circle(7,t=>[x-.31*w+cos(t)*r*w,y+v*w+q(-.11,.116)*w,
        sin(t)*r*w,tint(c,q(.8,1.12))]);
      const rows=[tuft(-1.07,.433,tint(col,.47)),tuft(-.41,1.08,tint(col,.76)),
        tuft(.316,.859,col),tuft(.617,.48,tint(col,1.18))];
      b.skin(rows,leaves);
      b.cap(rows[3],[x-.38*w,y+w*.795,.04*w,col],leaves);
      for(let i=0;i<9;i++){
        const angle=i*.449-1.79,u=cos(angle),v=sin(angle);
        const length=y*q(.34,.87),r=q(.091,.204)*w;
        const p=t=>[x-.333*w+u*w*(.37+1.01*sin(t*2.21))+.024*h*t,
          y+.197*w-length*t*t,v*w*(.46+.76*sin(t*2.027))+.129*w*sin(5*t+j)];
        const strip=(t,g)=>{
          const c=tint(col,q(.85,1.31)*(1-t*.27));
          const [sx,sy,sz]=p(t);
          return [[sx+r*g*v,sy,sz-r*g*u,c],[sx+r*g*u,sy,sz+r*g*v,tint(c,.83)],
            [sx-r*g*v,sy,sz+r*g*u,tint(c,.59)]];
        };
        b.skin([strip(0,.39),strip(.45,1.41),strip(.742,.782),strip(1,.07)],leaves);
      }
    }
  }

  function palm(m,q,h) {
    const c=0x7f603f;
    const p=t=>[h*(.2*t-.075*sin(PI*t)),h*t,0],head=m.at(...p(1));
    for(let j=0;j<11;j++){
      const a=p((j-.13)/11),b=p((j+1)/11);
      m.rod(a,b,h*(.021-.00079*j),h*(.019-.0008*j),tint(c,q(.73,1.31)),M.wood,6);
      if(j%2)m.rod(a,at(a,b,.153),.02*h,.018*h,0x735231,M.wood,6);
    }
    for(let j=0;j<13;j++){
      const f=head.at(0,0,0,j*2.39996),l=h*q(.237,.341),lift=q(.19,.89);
      const v=t=>[l*t,l*t*(lift-.834*t),.131*l*t*t];
      const c=tint(0x5c9527,q(.76,1.23));
      for(let a=0;a<8;a++){
        const t=a/8,u=t+1/8,w=.198*l*sin(.18+2.781*t);
        for(const s of both){
          const p=v(t),end=v(u);
          const tip=[end[0]+.094*l,end[1]-.59*w,end[2]+s*w];
          f.quad(p,end,tip,[p[0]+.068*l,p[1]-.48*w,p[2]+s*w*.84],
            tint(c,s>0?1.09:.78),leaves);
        }
      }
    }
    for(let i=0;i<4;i++)orb(head,.25*cos(i*1.57),-.23,.25*sin(i*1.57),.168,.225,0xb18a23,M.leaf,1,5);
  }

  function jetty(m,q,w,d,h,posts) {
    const n=Math.ceil(w/.332);
    m.box(0,h-.245,0,w,.316,d,teak,M.wood);
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),c=tint(0xb97342,q(.764,1.132));
      m.box(x,h-.061,0,.971*w/n,.122,d+q(.04,.11),c,M.wood);
    }
    for(const s of both){
      const f=m.at(0,0,s*(d/2-.229),s<0?PI:0);
      f.box(0,h-.366,0,w+.123,.268,.49,wood,M.wood);
      for(let j=0;j<=posts;j++){
        const x=(j/posts-.5)*(w-.615),end=h+(s>0?q(.17,.61):-.36);
        const r=q(.146,.212);
        f.rod([x,-2.16,0],[x,end,0],r*1.23,r,tint(wood,q(.65,1.04)),M.wood,7,true);
        f.rod([x,-.29,0],[x,.48,0],r*1.27,r*1.21,0x453222,M.wood,7);
        if(s>0)line(f,[x,end-.144,0],[x,end-.064,0],r*1.08,rope,M.fabric,7);
        if(j)line(f,[x-(w-.615)/posts,.18,0],[x,h-.43,0],.088,teak,M.wood);
      }
    }
    return m.at(0,h,0);
  }

  function pots(m,q,count) {
    for(let i=0;i<count;i++){
      const b=m.at(i*.856,0,q(-.179,.183)),c=tint(0xce8741,q(.76,1.22)),h=q(.54,1.191);
      b.turn([[0,.253,wood],[h*.75,.392,c],[h*.83,.402,teak],
        [h,.399,ochre],[h,.34,wood],[h*.77,.307,teak]],8,M.wood);
      for(let j=0;j<8;j++){
        const a=j*TAU/8;
        line(b,[.254*cos(a),0,.254*sin(a)],[.39*cos(a),h,.39*sin(a)],.023,rope,M.fabric,3);
      }
    }
  }

  function lantern(m) {
    line(m,[0,0,0],[0,-.483,0],.024,brass);
    m.turn([[-1.077,.128,brass],[-.936,.262,teak],[-.886,.235,brass],
      [-.487,.195,brass],[-.419,.269,teak],[-.349,.088,brass]],7,M.metal);
    m.turn([[-.901,.242,orange],[-.746,.294,saffron],[-.499,.23,0xffdb62]],7,M.light);
    for(let i=0;i<4;i++){
      const a=i*PI/2,x=cos(a),z=sin(a);
      line(m,[x*.229,-.88,z*.229],[x*.241,-.454,z*.241],.022,teak);
    }
  }

  function cottage(m,w,d,stories,c,roof) {
    const trim=tint(c,1.25),h=stories*3.46;
    m.box(0,h/2,0,w,h,d,c,stucco);
    for(const yaw of [0,PI/2,-PI/2,PI]){
      const f=m.at(0,0,0,yaw),span=sin(yaw)**2>.5?d:w,z=(span===w?d:w)*.5;
      for(let j=0;j<stories;j++){
        const b=f.at(0,j*3.46,z);
        b.box(0,.214,.051,span+.106,.376,.159,wood,M.wood);
        b.box(0,3.291,.08,span+.119,.302,.231,teak,M.wood);
        for(const s of both)b.box(s*(span/2-.111),1.713,.077,.238,3.305,.183,teak,M.wood);
        const count=yaw===0?3:2;
        for(let i=0;i<count;i++){
          const x=((i+.5)/count-.5)*(span-.481),door=i===1&&yaw===0;
          const frame=b.at(x,0,.098);
          if(door){
            ledge(frame,0,1.362,0,1.764,2.724,.086,teak,M.wood);
            for(const s of both){
              ledge(frame,s*.369,1.265,.094,.704,2.529,.087,teal,M.wood);
              for(const y of [.339,1.963,2.251])face(frame,s*.369,y,.192,.643,.088,trim);
              frame.box(s*.113,1.211,.219,.048,.265,.092,brass,M.metal);
            }
            continue;
          }
          windowBay(frame,0,1.782,.01,1.09,1.563,ivory,i%2?0x183f48:0x486367);
          for(const s of both){
            frame.box(s*.646,1.787,.074,.117,1.858,.163,teak,M.wood);
            if(yaw!==0)continue;
            const shutter=frame.at(s*.721,.972,.091,-s*.512);
            shutter.box(s*.197,.821,0,.38,1.682,.098,0x269186,M.paint);
            for(let u=0;u<6;u++)face(shutter,s*.202,.173+u*.247,.06,.298,.117,0x40b8a2);
          }
          ledge(frame,0,2.753,.012,1.691,.167,.33,teak,M.wood);
        }
      }
    }
    // Deep tiled eaves over the veranda, painted beams and an open tracery gable.
    for(let j=0;j<stories;j++){
      const v=m.at(0,3.46*j,d/2+.24);
      v.box(0,-.091,.701,w+.687,.255,1.89,wood,M.wood);
      for(const s of both){
        const x=s*(w/2-.191);
        lantern(v.at(x*.759,3.396,1.521));
        for(const p of [x,x*.382]){
          v.box(p,1.732,1.46,.162,3.464,.162,teak,M.wood);
          for(const y of [.374,2.97])v.box(p,y,1.46,.249,.221,.249,ochre);
          line(v,[p,2.66,1.46],[p-.65*s,3.333,1.46],.087,teak,M.wood);
        }
        v.box(x*.695,1.025,1.47,abs(x)*.64,.148,.154,teak,M.wood);
        for(let i=0;i<7;i++)v.box(x*(.439+.078*i),.478,1.46,.087,.991,.087,ivory,M.wood);
      }
      v.box(0,3.366,1.46,w+.615,.29,.26,teak,M.wood);
      if(j+1<stories){
        v.quad([-w*.54,3.169,1.98],[w*.54,3.169,1.98],[w*.54,3.674,.41],[-w*.54,3.674,.41],roof,tile);
        v.box(0,3.092,1.976,w*1.087,.162,.137,wood,M.wood);
      }
    }
    const b=m.at(0,h,.838),x=w*.5+.993,z=d*.5+1.44,r=w*.327;
    b.box(0,-.019,0,x*2,.251,z*2,teak,M.wood);
    hip(b,0,.089,0,2*x,2*z,r,x*.73,roof,tile);
    for(const s of both){
      const end=[s*.27*x,r+.085,0];
      for(const a of both){
        line(b,[s*x,.13,a*z],end,.142,clay,M.paint,7);
        if(a<0)continue;
        for(let i=1;i<=5;i++){
          const t=i/6;
          line(b,[s*x*(1-.73*t),.126+t*r,a*z*(1-t)],
            [s*x*(1-.73*t),.126+t*r,-a*z*(1-t)],.032,0xe68c49,M.paint,4);
        }
      }
      for(let i=0;i<14;i++)b.box(s*(.095+.067*i)*x,-.17,z-.361,.093,.173,.707,wood,M.wood);
    }
    line(b,[-.29*x,r+.126,0],[.29*x,r+.126,0],.177,clay,M.paint,8);
    const g=b.at(0,0,z+.065),u=x*.509,rise=r*.853;
    g.tri([-u,.052,0],[u,.052,0],[0,rise,0],0x73381f,M.wood);
    for(const s of both){
      const p=[u*s,.051,0],t=[0,rise,0];
      g.quad(p,t,[0,rise,-z*.766],[u*s,.054,-z*.22],roof,tile);
      line(g,p,t,.14,teak,M.wood,6);
      line(g,[u*s,.099,.098],[0,rise+.039,.098],.057,ochre,M.paint);
      for(let j=1;j<6;j++){
        const y=rise*(1-j/6);
        g.box(s*u*j/6,y/2,.055,.076,y,.088,ochre,M.wood);
      }
    }
    g.box(0,.039,.084,2.13*u,.19,.2,teak,M.wood);
    g.rod([0,.164,0],[0,rise+.327,0],.107,.046,brass,M.metal,7,true);
    if(stories>1){
      ring(g,0,rise*.492,.159,.512,.069,saffron,M.paint,0,TAU,14);
      const fish=g.at(0,rise*.492,.237);
      orb(fish,0,0,0,.393,.197,ivory,M.paint,.29,8);
      fish.tri([-.294,0,0],[-.583,.216,.063],[-.583,-.216,.063],saffron,M.paint);
      orb(fish,.207,.04,.092,.043,.039,ink,M.paint,1,5);
    }
  }

  // A traditional square lift net carried by two long, counterweighted
  // bamboos. The tackle, four bowed ribs, net belly and ballast all rotate
  // as one around the axle. The sling stays clear of the support trestle.
  function liftNet(m,world,s) {
    const xyz=(x,y,z)=>[x*s,y*s,z*s],pivot=7.65*s;
    for(const a of both){
      const p=xyz(a*1.25,7.65,0);
      for(const b of both){
        const foot=xyz(a*1.789,-2,b*1.368);
        m.rod(foot,p,s*.172,s*.146,wood,M.wood,7);
        line(m,at(foot,p,.89),at(foot,p,.951),.213*s,rope,M.fabric,7);
      }
      line(m,xyz(a*1.49,4.015,-.604),xyz(a*1.49,4.015,.604),.134*s,wood,M.wood);
      line(m,xyz(-a*1.734,-.68,-1.167),xyz(a*1.45,4.799,-.471),.102*s,teak,M.wood);
    }
    line(m,xyz(-1.662,7.65,0),xyz(1.662,7.65,0),.21*s,teak,M.wood,8);
    const f=world.move(m.at(0,pivot,0),t=>[0,0,0,0,.097+.221*sin(t*.347)]);
    const apex=xyz(0,5.095,5.716),aft=xyz(0,-2.773,-4.513);
    for(const sign of both){
      const boom=xyz(sign*.922,0,0),rear=[aft[0]+s*.537*sign,aft[1],aft[2]];
      f.rod(rear,boom,.145*s,.2*s,wood,M.wood,7);
      f.rod(boom,apex,.213*s,.131*s,ochre,M.wood,7);
      for(let j=1;j<=7;j++)
        line(f,at(boom,apex,j/8),at(boom,apex,j/8+.016),(.223-j*.009)*s,teak,M.wood);
      line(f,boom,xyz(sign*.354,3.54,.21),.132*s,wood,M.wood);
      line(f,rear,xyz(sign*.354,3.54,.21),.039*s,rope,M.fabric);
      line(f,xyz(sign*.354,3.54,.21),apex,.035*s,rope,M.fabric);
      for(let j=0;j<3;j++){
        const point=at(rear,boom,j*.112),drop=s*(.87+.28*j);
        line(f,point,[point[0],point[1]-drop,point[2]],.052*s,rope,M.fabric);
        f.at(point[0],point[1]-drop,point[2]).turn([[-.25*s,.239*s,bark],
          [-.09*s,.374*s,0x645040],[.279*s,.27*s,0x8a7760]],6,M.rock,false);
      }
    }
    // Joining both families of strands to exactly the same parabolic edge
    // avoids a detached, rectangular grid when the lifting frame tilts.
    const net=(u,v)=>xyz(3.553*u,-5.569+1.815*(u*u+v*v),5.716+3.548*v);
    for(const a of both)for(const b of both){
      const end=net(a,b),arm=t=>{
        const p=at(apex,end,t);
        p[1]+=2.231*s*sin(t*PI);
        return p;
      };
      for(let i=0;i<8;i++){
        f.rod(arm(i/8),arm((i+1)/8),s*(.113-.006*i),s*(.107-.006*i),ochre,M.wood,6);
        if(i%2===0)line(f,arm(i/8),arm(i/8+.023),s*(.139-.006*i),teak,M.wood,6);
      }
      line(f,xyz(0,5.586,5.716),arm(.634),s*.031,rope,M.fabric,4);
      orb(f,...end,.159*s,.221*s,red,M.paint,1,5);
    }
    f.rod(apex,xyz(0,5.788,5.716),s*.191,s*.106,teak,M.wood,6,true);
    const n=s<.94?8:12;
    for(const flip of [true,false]){
      for(let j=0;j<=n;j++){
        const v=2*j/n-1,rim=abs(v)===1;
        const p=i=>flip?net(v,2*i/n-1):net(2*i/n-1,v);
        for(let i=0;i<n;i++)line(f,p(i),p(i+1),(rim?.049:.021)*s,
          rim?rope:j%3?0x72817a:0xb8a47a,M.fabric,3);
      }
    }
  }

  function float(m,h,c) {
    m.turn([[-.46*h,.024*h,ink],[-.103*h,.046*h,ink],[-.067*h,.16*h,ivory],
      [.09*h,.18*h,ivory],[.12*h,.176*h,c],[.224*h,.108*h,c],
      [.249*h,.03*h,c],[.445*h,.018*h,ink],[.55*h,.036*h,c]],8,M.paint,false);
  }

  function rod(m,h,l) {
    const point=t=>[0,h*(1.799*t-.836*t*t),l*(.433*t+.567*t*t)];
    for(let i=0;i<10;i++){
      const a=i/10,r=.129-.0075*i;
      m.rod(point(a),point(a+.101),r,r-.0075,i%2?0xffba39:0xffe48d,M.paint,6);
      line(m,point(a),point(a+.015),r*1.216,i%2?red:teak,M.paint,6);
    }
    m.rod([-.16,h*.176,l*.052],[.16,h*.176,l*.052],.211,.211,brass,M.metal,8,true);
    const f=point(1);
    line(m,f,[0,-1.722,l],.03,0xffe8b3,M.fabric,4);
    float(m.at(0,-1.731,l),1.269,red);
  }

  function rack(m,w,h,foot) {
    for(const s of both){
      const x=w*.5*s;
      m.rod([x,foot,0],[x,h+.33,0],.118,.083,wood,M.wood,6,true);
      line(m,[x,h-.154,0],[x,h+.137,0],.124,rope,M.fabric,6);
    }
    const p=(u,v)=>[w*(u-.5),h-.82*sin(PI*u)-v*2.83,.394*sin(PI*v)+.194*sin(PI*u)];
    for(let i=0;i<=12;i++){
      const t=i/12;
      if(i%2===1)orb(m,...p(t,0),.13,.21,i%4===1?saffron:ivory,M.paint,1,5);
      for(let j=0;j<5;j++)line(m,p(t,j/5),p(t,(j+1)/5),.023,0x728373,M.fabric,3);
      if(i===12)continue;
      for(let j=0;j<=5;j++){
        line(m,p(t,j/5),p((i+1)/12,j/5),j?.027:.052,j?0xb7ad7d:rope,M.fabric,3);
      }
    }
  }

  function fisher(m,h,c) {
    adult(m,h,c,ivory,1);
    m.turn([[h*.93,h*.119,0xb87732],[h*.962,h*.155,ochre],[h*1.049,h*.038,rope]],7,M.fabric);
  }

  function canoe(m,world,canopy=false) {
    const w=canopy?1.289:.932,d=canopy?6.28:4.152;
    const boat=world.move(m,t=>[.115*cos(t*.592),0,.237*sin(t*.77),.036*sin(t*.758)],
      {beam:2*w,length:2*d,draft:.354});
    // A hollow clinker hull with rising ends, a narrow return along the
    // gunwale and transverse benches below the two carved posts.
    const section=(y,r,c)=>circle(20,a=>{
      const v=sin(a);
      return [r*w*cos(a)*(1-.57*v*v),y+.827*v**6,d*v*(.905+.109*r),c];
    });
    const low=section(.121,.724,0x59311b);
    const rows=[section(-.618,.46,ink),low,section(.526,.988,teal),
      section(.621,1.023,saffron),section(.743,1.016,red),section(.78,.951,teak),
      section(.594,.887,0x683523),section(.15,.691,wood)];
    boat.skin(rows,M.wood,false);
    boat.cap(rows[7],[0,.144,0,wood],M.wood);
    for(const s of both){
      boat.rod([0,.81,d*.977*s],[0,1.963,d*1.069*s],.132,.077,wood,M.wood,6,true);
      line(boat,[0,1.585,d*1.038*s],[0,1.807,d*1.056*s],.124,saffron,M.paint,6);
      boat.box(0,.587,s*d*.61,w*1.088,.111,.47,0xd58439,M.wood);
    }
    if(canopy){
      // Bent cane hoops with a woven palm-fibre cabin and open side windows.
      for(let i=0;i<7;i++){
        const f=boat.at(0,0,i-3);
        for(const s of both){
          f.box(s*w*.892,1.356,0,.122,1.442,.159,wood,M.wood);
          if(i)f.box(s*w*.89,.974,-.5,.117,.698,1,i%3?ochre:teak,M.wood);
        }
        const p=t=>[1.199*w*cos(PI*t),2.041+1.05*sin(PI*t),0];
        for(let j=0;j<7;j++){
          const a=p(j/7),b=p((j+1)/7);
          line(f,a,b,.059,0x79502e,M.wood);
          if(i)f.quad(a,b,[b[0],b[1],-1],[a[0],a[1],-1],i%2?0xe2a752:0xc78135,M.fabric);
        }
      }
    }else{
      boat.box(0,.62,0,w*1.749,.129,.421,wood,M.wood);
      boat.turn([[.273,.327,teal],[.93,.426,teal],[.978,.387,ivory]],7,M.wood);
    }
    fisher(boat.at(0,.629,-.606*d,.831),1.667,red);
    line(boat,[.27,1.997,-.669*d],[w+1.572,-.117,-.52*d],.064,rope,M.wood);
    boat.rod([w+1.349,.073,-.535*d],[w+1.892,-.45,-.5*d],.174,.112,wood,M.wood,6);
  }

  function sari(m,world) {
    const p=t=>[t*9.163,4.677-.727*sin(PI*t),0];
    for(const i of [0,1])line(m,[9.163*i,0,0],p(i),.068,bark,M.wood);
    const colors=[saffron,0xeb2541,ivory,0x13d1bd,orange,0xe33154];
    for(let i=0;i<6;i++)line(m,p(i/6),p((i+1)/6),.028,rope,M.fabric,4);
    const cloth=world.move(m.at(0,4.26,0),t=>[0,0,0,0,.061+.077*sin(2.1*t)]);
    colors.forEach((c,i)=>{
      const h=1.147+.319*sin(i*1.113);
      const point=(u,v)=>{
        const t=(i+.085+.83*u)/6,[x,y]=p(t);
        return [x,y-4.26-h*v,.084*sin(4*PI*u+v)+.089*v];
      };
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6;
        for(const [v,t,col] of [[0,.78,c],[.78,.87,ochre],[.87,1,c]])
          cloth.quad(point(a,v),point(a,t),point(b,t),point(b,v),col,M.fabric);
      }
    });
  }

  function village(m,q,world) {
    const land=bank(m.at(0,0,-6.5),q,world,17.74,9.575,1.577,-.127);
    willow(land.at(-7,0,-3.39,.24),q,15.2,8);
    palm(land.at(8.7,0,-2.06,-.2),q,17.8);
    palm(land.at(11.9,-.35,1.13,-.669),q,12.715);
    palm(land.at(-11.67,-.319,1.43,2.875),q,13.74);
    const quay=jetty(m.at(-2.51,0,5.318),q,28.69,5.483,2.342,9);
    for(const [x,z,w,d,n,c,roof] of [[-12.323,.03,6.886,5.49,1,0x58aea0,0x893921],
      [-3.046,-1.632,9.44,6.83,2,0xf5c073,clay],[5.843,-1.711,6.46,6.279,1,ivory,0x975236]]){
      const base=jetty(m.at(x,0,z),q,w+.679,d+.847,2.374,3);
      cottage(base,w,d,n,c,roof);
    }
    sari(quay.at(-12.724,0,.803),world);
    pots(quay.at(-5.235,0,1.37),q,3);
    pots(quay.at(5.36,0,-.389),q,4);
    fisher(quay.at(-11.294,0,1.927,.823),1.746,saffron);
    fisher(quay.at(1.233,0,1.765,-.129),1.792,teal);
    adult(quay.at(4.17,0,-.147,-.987),1.637,red,ochre,-1);
    rack(quay.at(5.331,0,2.419),5.931,4.046,0);
    rod(quay.at(-11.541,0,2.616,-.343),10.37,5.788);
    rod(quay.at(-9.685,0,2.616,.491),12.71,7.367);
    liftNet(m.at(11.095,0,6.73,-.154),world,.976);
    canoe(m.at(-1.536,0,14.817,1.229),world);
    for(const s of both)for(let i=0;i<6;i++)
      clump(m.at(s*(16.523+q(-.62,.532)),.173,-6.11+i*1.062),q,q(1.56,3.262));
    for(let j=-4;j<=4;j++){
      const z=-10.784+.152*j*j;
      clump(m.at(j*2.568,1.403,z),q,q(1.267,2.483));
      clump(m.at(j*2.519,.259,z-4.732),q,q(1.709,2.832));
    }
  }

  function backwater(m,q,i,world) {
    if(i===0){
      const land=bank(m.at(0,0,-1.8,-.281),q,world,13.5,8.489,1.28,.29);
      willow(land.at(-3.92,0,.38),q,14.93,6);
      willow(land.at(5.673,0,-.227),q,10.421,5);
      for(let j=-4;j<=4;j++)clump(land.at(j*2.207,-.872,7.002-j*j*.028),q,q(1.847,3.115));
    }else if(i===1){
      const stand=jetty(m.at(-.866,0,-2.471,-.143),q,13.215,7.222,1.754,4);
      for(const s of both)for(const t of both)
        line(stand,[5.899*s,0,2.489*t],[5.899*s,3.972,2.489*t],.106,wood,M.wood);
      for(let j=0;j<12;j++){
        const x=(j-6)*1.111,u=x+1.111,c=j%2?red:ivory;
        for(const s of both)stand.quad([x,4.946,0],[u,4.946,0],[u,3.68,s*3.35],[x,3.68,s*3.35],c,M.fabric);
        face(stand,(x+u)/2,3.472,3.346,1.111,.427,c,M.fabric);
      }
      pots(stand.at(-5.276,0,1.86),q,5);
      fisher(stand.at(1.224,0,1.093),1.68,ochre);
      rack(m.at(5.16,0,3.221,-.48),8,5.349,-1.82);
      const mud=bank(m.at(6.375,0,-7.564),q,world,5.67,4.161,1.21,.17);
      palm(mud,q,10.767);
    }else if(i===2){
      const land=bank(m.at(-3.201,0,-3.896,.356),q,world,10.629,7.37,1.721,.029);
      willow(land.at(-2.623,0,.848),q,10.667,5);
      liftNet(m.at(4.759,0,2.692,.367),world,.863);
      for(let j=0;j<5;j++)clump(m.at(-8.371+1.185*j,.244,3.61),q,1.844+.21*j);
    }else if(i===3){
      const f=jetty(m.at(-2.818,0,.913,.57),q,6.575,10.36,1.736,3);
      fisher(f.at(.817,0,4.142,-.414),1.72,teal);
      pots(f.at(-2,0,2.181),q,3);
      for(const s of both)rod(f.at(1.799*s,0,4.961,.391*s),6.951+.855*s,6.967);
      const land=bank(m.at(6.854,0,-5.49),q,world,6.682,5.887,1.367,-.091);
      willow(land,q,12.239,5);
      for(let j=0;j<4;j++)clump(m.at(4.811+j*1.746,.263,-.309),q,q(2.156,3.073));
    }else{
      const land=bank(m.at(-.735,0,-4.551,.099),q,world,13.01,6.067,.937,-.137);
      palm(land.at(-6.557,0,0,2.799),q,13.19);
      willow(land.at(4.479,0,.351),q,11.06,5);
      canoe(m.at(-1.941,0,5.576,1.28),world,true);
      for(let j=0;j<5;j++)clump(m.at(-7.661+3.26*j,.248,.74),q,q(1.672,2.524));
    }
  }

  function palisade(m) {
    const p=i=>[1.185*i,4.146+.309*cos(1.716*i),.367*cos(i)];
    for(let i=-3;i<=3;i++){
      const [x,y,z]=p(i),f=m.at(x,0,z);
      f.turn([[0,.492,bark],[.961,.476,teak],[y,.405,i%2?wood:0xb8763a],
        [y+.519,.342,0xd8994f],[y+1.213,.043,rope]],7,M.wood,false);
      for(const t of [1.476,3.59])line(f,[0,t,0],[0,t+.21,0],.491,rope,M.fabric,7);
      if(i<3){
        const [u,,v]=p(i+1);
        for(const t of [1.58,3.701])line(m,[x,t,z+.383],[u,t,v+.383],.127,teak,M.wood);
      }
      if(!(i%2))continue;
      for(const s of both){
        line(f,[0,y+.53,0],[0,y+1.053,.599*s],.049,teak,M.fabric);
        float(f.at(0,y+1.14,.632*s),2.332,abs(i)===1?red:saffron);
      }
    }
  }

  function hook(m) {
    ring(m,.347,3.339,.013,2.729,.358,silver,M.metal,PI,TAU,22);
    line(m,[3.076,3.339,0],[3.076,8.963,0],.361,silver,M.metal,9);
    ring(m,3.076,9.74,0,.833,.26,brass,M.metal,0,TAU,16);
    for(let j=0;j<3;j++)line(m,[3.076,8.039+j*.31,0],[3.076,8.236+j*.31,0],.436,ochre,M.paint,9);
    m.rod([-2.382,3.312,0],[-2.25,5.756,0],.371,.04,silver,M.metal,9);
    m.rod([-2.295,4.677,0],[-1.435,3.757,0],.322,.043,silver,M.metal,7,true);
    float(m.at(-1.12,7.423,0),7.282,red);
    for(const a of both)line(m,[-1.12,4.492,0],[-2.372,3.473,.16*a],.09,brass);
  }

  atlas.add("backwater",{main:village,shore:backwater,barrier:palisade,emblem:hook,
    view:{distance:57,x:5.174,angle:-.23}});

  // Sheltered pockets keep the windward face of the crown clipped back.
  // Exposed limbs turn downwind in several steps before flattening out.
  function windTree(m,q,h,arms=6) {
    const path=t=>[h*(.031*t+.609*t*t),h*(1.217*t-.309*t*t),-h*.047*sin(t*5.7)];
    m.turn(along(8,t=>{
      const [x,y,z]=path(t);
      return [y-.19,h*(.041-.032*t),tint(bark,q(.81,1.24)),x,z];
    }),7,M.wood,false);
    for(let i=0;i<6;i++)m.rod([0,.916,0],[.169*h*cos(i),-.36,.164*h*sin(i)],.298,.066,bark,M.wood,5);
    for(let j=0;j<arms;j++){
      const t=.259+.699*j/(arms-1),base=path(t),side=j%2?1:-1;
      const b=[base[0]+q(-.088,.114)*h,base[1]+h*.145,base[2]+side*h*.105];
      const p=[b[0]+.193*h,b[1]+q(-.063,.059)*h,b[2]+.057*h*side];
      m.rod(base,b,.022*h,.012*h,bark,M.wood,5);
      m.rod(b,p,.014*h,.008*h,bark,M.wood,5);
      const leaf=tint(0x44743d,q(.767,1.216));
      for(let a=0;a<2;a++){
        const w=q(.15,.239)*h,c=tint(leaf,a?1.132:.812),x=p[0]-.167*h*a;
        const y=p[1]+a*.047*h,z=p[2]-.083*h*side*a;
        const layer=(v,r,col)=>circle(7,u=>[
          x+w*(r*cos(u)+.511*v),y+w*(.51*v-.119*cos(u)+q(-.112,.084)),
          z+w*.437*r*sin(u),tint(col,q(.76,1.089))]);
        const rows=[layer(-.892,.36,tint(c,.536)),layer(-.317,1,c),
          layer(.308,1.087,tint(c,1.09)),layer(.574,.512,tint(c,1.312))];
        m.skin(rows,leaves);
        m.cap(rows[0],[x-.415*w,y-.51*w,z,c],leaves,true);
        m.cap(rows[3],[x+.276*w,y+.431*w,z,c],leaves);
        for(let i=0;i<6;i++){
          const [u,v,d]=rows[2][i];
          const tip=[u+.586*w,v+q(-.113,.202)*w,d+.069*w];
          m.tri([u-.24*w,v+.076*w,d],tip,[u,v-.162*w,d-.103*w],tint(c,1.169),leaves);
          m.tri([u,v-.162*w,d-.103*w],tip,[u,v-.286*w,d],c,leaves);
        }
      }
    }
  }

  // The windsock is a hollow, sagging cone. Each radial profile has small
  // folds on the underside where the weight of the fabric gathers.
  function windsock(m,l,r,badge=false) {
    const n=badge?14:18;
    const tube=(t,offset,c)=>circle(n,a=>{
      const fall=l*(.062*t+.224*t*t),wrinkle=sin(7*a+4*t)*(.02+.032*t);
      const radius=r*((1-.654*t)*(1+wrinkle)+offset);
      return [l*t,-fall+radius*cos(a),l*.067*sin(4*t)-radius*sin(a),
        tint(c,.91+.079*cos(a)+.045*sin(a*7))];
    });
    for(let i=0;i<7;i++){
      const color=i%2?white:orange;
      const rows=along(2,t=>tube((i+t)/7,0,color));
      m.skin(rows,M.fabric);
      if(!badge)m.skin([tube((i+.966)/7,.007,tint(color,.713)),tube((i+1)/7,.007,color)],M.fabric);
    }
    const rim=tube(0,.01,white);
    for(let i=0;i<n;i++){
      line(m,rim[i],rim[(i+1)%n],r*.057,white,M.metal,4);
      if(i%4===0)line(m,[-1.056*r,0,0],rim[i],r*.033,ink,M.metal,4);
    }
    if(!badge){
      const throat=tube(1,-.002,orange);
      m.skin([tube(.972,.012,orange),tube(1,.012,orange),throat,tube(.974,-.012,red)],M.fabric);
    }
  }

  function sockPole(m,world,h,r) {
    m.turn([[0,.471,steel],[.379,.46,silver],[.49,.222,steel],[h-.693,.117,white],
      [h-.534,.212,red],[h,.114,white]],10,M.metal);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI/2);
      f.box(.439,.118,0,.446,.14,.164,navy,M.metal);
      f.rod([.492,.153,0],[.492,.264,0],.073,.073,silver,M.metal,6,true);
    }
    for(let i=0;i<5;i++){
      const a=i/5,b=a+.084;
      line(m,[0,h*a,0],[0,h*b,0],.226-.099*a,red,M.paint,7);
    }
    const sleeve=world.move(m.at(0,h,0),t=>[0,0,0,.157*sin(1.462*t),.042*cos(2*t),
      .104*sin(2.396*t)+.069*sin(3.802*t)]);
    orb(sleeve,0,0,0,.194,.23,orange,M.paint,1,7);
    windsock(sleeve.at(1.056*r,0,0),r*5.375,r);
  }

  // Tangential, open hemispheres. Facing all three cups the same way
  // keeps the polished interior and rolled lip visible during rotation.
  function anemometer(m,world,r) {
    const f=world.move(m,t=>[0,0,0,-1.784*t-.398*sin(t*.921)]);
    const close=r>3,n=close?18:10;
    f.turn([[-.168*r,.062*r,steel],[-.064*r,.117*r,ink],[.093*r,.103*r,steel],
      [.113*r,.078*r,orange],[.141*r,.031*r,red]],10,M.metal);
    for(let i=0;i<3;i++){
      const b=f.at(0,0,0,i*TAU/3);
      b.rod([.073*r,0,0],[.954*r,0,0],r*.044,.021*r,silver,M.metal,8);
      line(b,[.082*r,.089*r,0],[.729*r,0,0],.014*r,steel,M.metal,4);
      line(b,[.082*r,-.059*r,0],[.685*r,0,0],.014*r,steel,M.metal,4);
      const cup=b.at(r,0,0),u=.247*r;
      const row=(v,w,c)=>circle(n,a=>[u*w*cos(a),-u*w*sin(a),u*v,tint(c,.896-.097*sin(a))]);
      const bowl=[row(-.756,.043,red),row(-.712,.35,red),row(-.518,.703,orange),
        row(-.152,.934,orange),row(.164,1,orange),row(.264,1,white),
        row(.284,.939,silver),row(.079,.914,steel),row(-.356,.734,ink),
        row(-.593,.37,navy),row(-.613,.059,navy)];
      cup.skin(bowl,M.metal);
      if(close){
        for(const j of [0,5,9,14]){
          const [x,y,z]=bowl[5][j];
          orb(cup,x,y,z,.041,.045,steel,M.metal,1,5);
        }
      }
    }
  }

  function weatherMast(m,world,h,r) {
    const main=r>3,n=main?6:4,run=main?1.736:1.034;
    const w=t=>run*(1-.716*t),level=t=>h*t;
    for(let i=0;i<4;i++){
      const a=m.at(0,0,0,i*PI/2);
      const foot=w(0);
      a.box(foot,.145,foot,.681,.29,.681,silver,M.metal);
      a.box(foot,.369,foot,.432,.294,.432,red,M.paint);
      for(let j=0;j<n;j++){
        const t=j/n,v=(j+1)/n,c=j%2?white:red;
        const left=[-w(t),level(t),w(t)],right=[w(t),level(t),w(t)];
        const l=[-w(v),level(v),w(v)],u=[w(v),level(v),w(v)];
        line(a,right,u,main?.117:.077,c,M.paint,6);
        line(a,left,right,main?.095:.061,steel,M.metal);
        line(a,left,u,main?.062:.041,c,M.paint,4);
        line(a,right,l,main?.062:.041,c,M.paint,4);
        if(main){
          line(a,at(left,u,.423),at(left,u,.599),.101,silver,M.metal,6);
          line(a,right,at(right,u,.111),.159,steel,M.metal,6);
        }
      }
    }
    if(main){
      m.ladder(0,.357,.199,h-.32,steel);
      for(let i=0;i<10;i++){
        const y=1.613+i*(h-2.332)/10;
        const hoop=circle(10,t=>[.502*cos(t),y,.156+.459*sin(t)]);
        for(let j=0;j<10;j++)line(m,hoop[j],hoop[(j+1)%10],.031,silver,M.metal,4);
      }
      for(const s of both)line(m,[s*.481,1.594,.021],[s*.481,h-.28,.021],.03,silver,M.metal,4);
    }
    m.box(0,h,0,w(1)*2+.412,.211,w(1)*2+.412,red,M.paint);
    m.turn([[h,.339,steel],[h+.262,.306,silver],[h+.396,.209,steel],
      [h+.741*r,.113,white]],9,M.metal);
    anemometer(m.at(0,h+r*.744,0),world,r);
  }

  function vane(m,world,h) {
    m.turn([[0,.223,navy],[.411,.172,silver],[h,.091,steel]],8,M.metal);
    for(let j=0;j<4;j++){
      const b=m.at(0,h-.66,0,j*PI/2);
      line(b,[0,0,0],[1.365,0,0],.043,steel,M.metal);
      b.box(1.333,.157,0,.105,.347,.071,j===0?red:ivory,M.paint);
    }
    const f=world.move(m.at(0,h,0),t=>[0,0,0,.193*sin(1.317*t)+.061*sin(t*4.209)]);
    line(f,[-2.234,0,0],[2.484,0,0],.079,navy,M.metal);
    orb(f,0,0,0,.214,.328,brass,M.metal,1,7);
    for(const s of both){
      f.tri([-2.642,0,0],[-1.482,.487*s,0],[-1.653,0,s*.119],orange,M.paint);
      f.quad([.912,.028,0],[2.437,.012,0],[2.726,.694*s,.083],[1.551,.614*s,.114],red,M.paint);
      line(f,[1.551,.614*s,.114],[2.726,.694*s,.083],.038,ivory,M.paint);
    }
  }

  function kite(m,s) {
    // Paper over two crossed spars. Four bowed panels share the bridle
    // point, with a folded return on the back of each coloured panel.
    const corners=[[0,3.519,0],[-3.859,.661,0],[0,-4.053,0],[3.859,.661,0]];
    const colors=[orange,teal,blue,saffron],point=p=>p.map(c=>c*s);
    const center=[0,.574,.953];
    for(let i=0;i<4;i++){
      const a=corners[i],b=corners[(i+1)%4],col=colors[i];
      const p=(u,v)=>{
        const t=at(a,b,u),[x,y,z]=at(t,center,v);
        return point([x,y,z+.266*sin(u*PI)*sin(v*PI)]);
      };
      for(let j=0;j<4;j++){
        const u=j/4,v=u+.25;
        for(const [lo,hi,c] of [[0,.063,ivory],[.063,.287,col],[.287,.346,ivory],[.346,.743,col]])
          m.quad(p(u,lo),p(v,lo),p(v,hi),p(u,hi),c,M.fabric);
        m.tri(p(u,.743),p(v,.743),point(center),col,M.fabric);
      }
      line(m,point(a),point(b),s*.051,rope,M.wood,4);
      line(m,point(a),point(center),s*.074,wood,M.wood);
      line(m,point(a),point([0,.239,1.854]),s*.026,ivory,M.fabric,4);
    }
    const p=t=>point([1.489*sin(t*7.96),-4.053-t*4.211,.398*sin(t*8.15)]);
    for(let j=0;j<14;j++){
      const u=j/14;
      line(m,p(u),p(u+1/14),s*.071,red,M.fabric,4);
      if(j%3!==2)continue;
      const [x,y,z]=p(u);
      for(const a of both){
        const edge=[x+s*a*.793,y+s*.395,z+.153*s],tip=[x+s*a*.994,y-s*.537,z-.123*s];
        const fold=[x+s*a*.651,y-.068*s,z+.312*s];
        m.tri([x,y,z],edge,fold,colors[j%4],M.fabric);
        m.tri([x,y,z],fold,tip,tint(colors[j%4],.703),M.fabric);
      }
    }
  }

  function fly(m,world,s,h) {
    adult(m,1.736,orange,navy,1);
    line(m,[.162,.978,.109],[.318,.978,.22],.119,saffron,M.paint,8);
    const f=world.move(m.at(.258,.981,.156),t=>[0,0,0,.104*sin(t*.71),
      .032*cos(t*1.63),-.163+.078*sin(t*.644)]);
    const x=1.852*s,z=-1.876*s;
    const end=[x,h+s*.239,z+s*1.854],p=t=>[end[0]*t-.179*sin(PI*t),end[1]*t,end[2]*t];
    for(let i=0;i<7;i++)line(f,p(i/7),p((i+1)/7),.023,ivory,M.fabric,4);
    kite(f.at(x,h,z),s);
  }

  function rail(m,w,steps,c=silver) {
    for(let j=0;j<=steps;j++){
      const x=w*(j/steps-.5);
      line(m,[x,-.154,0],[x,1.056,0],.044,c,M.metal);
    }
    for(const y of [.491,1.057])line(m,[-w*.5,y,0],[w*.5,y,0],.047,c,M.metal);
  }

  // Weather radar behind a segmented dielectric shell. Alternate rings
  // are offset by half a panel so each aluminium joint meets at a node.
  function dome(m) {
    const n=12;
    m.turn([[-.516,3.263,0x737573],[.358,3.345,silver],[.536,3.012,white],
      [3.692,3.019,white],[3.786,3.153,orange],[4.097,3.216,red],[4.371,3.096,silver]],
      n,stucco,false,true,-PI/n);
    for(let j=0;j<n;j++){
      const f=m.at(0,0,0,j*TAU/n);
      f.box(.748,2.035,2.881,.105,3.07,.182,steel,M.metal);
      if(j===0){
        ledge(f,0,1.433,2.924,1.253,2.531,.142,navy,M.paint);
        face(f,0,1.814,3.079,.722,.76,silver,M.glass);
        f.box(-.463,1.299,3.105,.056,.278,.114,orange,M.paint);
      }else{
        windowBay(f,0,2.673,2.935,.965,.874,steel,navy);
        for(let l=0;l<4;l++)face(f,0,1.075+.164*l,2.967,1.114,.087,silver,M.metal);
      }
    }
    const r=3.883;
    m.turn([[4.31,2.891,navy],[4.723,r,navy],[4.935,r,white],[5.077,r*.956,steel]],24,M.metal);
    const rings=along(5,(t,j)=>circle(16,a=>{
      const v=a+(j%2)*PI/16,el=t*1.375;
      return [r*cos(v)*cos(el),5.035+r*sin(el),r*sin(v)*cos(el)];
    }));
    for(let j=0;j<6;j++){
      const lo=rings[j],hi=rings[j+1];
      for(let i=0;i<16;i++){
        const a=lo[i],b=lo[(i+1)%16],c=hi?hi[(i+j%2)%16]:[0,5.035+r,0];
        const col=(i+3*j)%7?white:0xd9e7ea;
        m.tri(a,c,b,col,M.paint);
        line(m,a,b,.023,silver,M.metal,4);
        line(m,a,c,.026,silver,M.metal,4);
        if(hi){
          const d=hi[(i+(j%2)-1+16)%16];
          m.tri(a,d,c,i%5?0xdfe7eb:white,M.paint);
          line(m,a,d,.026,silver,M.metal,4);
        }
      }
    }
  }

  function solar(m,n) {
    for(let i=0;i<n;i++){
      const f=m.at(2.237*(i-.5*(n-1)),0,0);
      for(const s of both){
        line(f,[.747*s,0,-1.19],[.747*s,2.457,-1.179],.057,silver,M.metal);
        line(f,[.747*s,0,1.11],[.747*s,.689,1.11],.057,silver,M.metal);
        line(f,[.747*s,.189,1.11],[.747*s,2.067,-1.179],.042,steel,M.metal);
      }
      const p=(u,v)=>[u,1.567-v*.767,v];
      f.quad(p(-1.11,1.4),p(1.11,1.4),p(1.11,-1.4),p(-1.11,-1.4),silver,M.metal);
      for(let a=0;a<5;a++)for(let j=0;j<7;j++){
        const x=-1.079+a*.433,z=-1.35+j*.386;
        const cell=(u,v)=>[u,1.578-v*.767,v];
        f.quad(cell(x,z+.364),cell(x+.407,z+.364),cell(x+.407,z),cell(x,z),
          (a+j)%3?0x153961:0x1d4a73,M.glass);
      }
    }
  }

  function laboratory(m) {
    // Observation deck over a cast concrete plinth. The outward slant
    // continues around all eight glazed faces and their corner mullions.
    m.box(0,.336,0,15.389,1.058,8.483,0x879697,ashlar);
    m.box(0,2.194,0,15.122,3.184,8.124,white,stucco);
    for(const side of [0,PI/2,-PI/2,PI]){
      const flank=abs(side)===PI/2,n=flank?4:7,w=flank?8.124:15.122;
      const f=m.at(0,0,0,side).at(0,0,flank?7.56:4.062);
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5),b=f.at(x,0,0);
        if(j===3&&!flank){
          ledge(b,0,1.977,0,1.942,2.647,.122,navy,M.paint);
          for(const s of both){
            b.box(s*.462,1.954,.134,.887,2.514,.105,blue,M.metal);
            windowBay(b,s*.462,2.276,.204,.579,.989,silver,ink);
            b.box(s*.129,1.67,.271,.063,.389,.072,white,M.metal);
          }
          b.box(0,3.309,.221,2.623,.181,1.717,orange,M.paint);
          for(const s of both)line(b,[s*.817,3.228,.886],[s*.89,3.687,.131],.047,steel);
        }else{
          windowBay(b,0,2.359,.036,1.446,1.442,navy,0x438692);
          ledge(b,0,3.218,.026,1.861,.133,.326,steel,M.paint);
          for(const s of both)ledge(b,s*.825,2.397,.019,.106,1.646,.155,white);
          for(let l=0;l<4;l++)face(b,0,1.013+.091*l,.036,1.342,.057,steel,M.metal);
        }
        b.box(w/(2*n)-.042,2.238,.078,.115,2.809,.18,0xc0caca,M.metal);
      }
      f.box(0,.874,.064,w,.174,.307,red,M.paint);
      f.box(0,3.688,.174,w+.594,.21,.626,navy,M.metal);
    }
    m.box(0,3.889,0,15.874,.294,8.884,white,M.metal);
    for(let j=0;j<4;j++)m.box(0,.647-.18*j,4.35+.352*j,3.572,.219,.427,0xa9b3b0,ashlar);
    for(const s of both){
      const f=m.at(s*1.698,0,0);
      for(const z of [4.304,5.387])line(f,[0,0,z],[0,1.69-(z-4.304)*.53,z],.05,silver);
      line(f,[0,1.697,4.304],[0,1.118,5.387],.058,silver);
    }
    for(const s of both)rail(m.at(6.822*s,4.047,0,s*PI/2),8.112,6,navy);
    const cabin=m.at(-.862,4.038,0);
    const profile=(x,z,c,y,col)=>[[x-c,y,z,col],[-x+c,y,z,col],[-x,y,z-c,col],
      [-x,y,-z+c,col],[-x+c,y,-z,col],[x-c,y,-z,col],[x,y,-z+c,col],[x,y,z-c,col]];
    const bottom=profile(5.419,4.157,1.412,0,navy),edge=profile(5.863,4.677,1.734,.488,silver);
    const sill=profile(4.713,2.974,.981,1.26,blue),rim=profile(5.252,3.527,1.432,3.641,navy);
    const cabinBase=profile(4.676,2.942,.973,.727,navy);
    cabin.skin([bottom,edge,profile(5.853,4.668,1.727,.714,white),cabinBase,sill],M.paint,false);
    for(let i=0;i<8;i++){
      const j=(i+1)%8,a=sill[i],b=sill[j],c=rim[i],d=rim[j];
      const count=i%2?2:i%4?4:6;
      line(cabin,a,c,.127,ivory,M.metal,6);
      for(let u=0;u<count;u++){
        const l=u/count,r=(u+1)/count;
        const p=at(a,b,l),v=at(c,d,l);
        cabin.quad(p,at(a,b,r),at(c,d,r),v,u%2?0x286689:0x184961,M.glass);
        line(cabin,p,v,.074,navy,M.metal);
        line(cabin,at(p,v,.769),at(at(a,b,r),at(c,d,r),.769),.046,silver);
      }
      const pos=(u,y)=>{const [x,,z]=at(edge[i],edge[j],u);return [x,y,z]};
      for(let u=0;u<count;u++)line(cabin,pos(u/count,.62),pos(u/count,1.698),.043,steel);
      for(const y of [1.124,1.684])line(cabin,pos(0,y),pos(1,y),.043,white);
    }
    const peak=profile(4.766,2.962,1.219,4.718,red);
    cabin.skin([rim,profile(5.734,4.012,1.453,3.753,navy),profile(5.822,4.033,1.477,3.872,white),
      profile(5.81,4.021,1.466,4.103,orange),peak],M.metal,false);
    cabin.cap(peak,[0,4.718,0,red],M.metal);
    for(let i=0;i<8;i++){
      const a=peak[i],b=peak[(i+1)%8];
      for(let j=0;j<3;j++){
        const [x,y,z]=at(a,b,j/3);
        line(cabin,[x,y,z],[x,y+.971,z],.051,steel);
      }
      line(cabin,[a[0],a[1]+.971,a[2]],[b[0],b[1]+.971,b[2]],.052,white);
    }
    for(const x of [-3.822,3.376]){
      cabin.box(x,5.068,0,1.336,.741,1.946,silver,M.metal);
      for(let j=0;j<4;j++)face(cabin,x,4.844+.146*j,.984,1.153,.076,navy,M.metal);
      for(let i=-1;i<=1;i++)cabin.box(x+.389*i,5.461,0,.072,.062,1.813,white,M.metal);
    }
  }

  function screen(m) {
    // Louvered thermometer shelter on open legs.
    for(const s of both)for(const t of both)
      line(m,[s*.681,-.066,t*.53],[s*.621,1.486,t*.514],.077,white,M.wood,4);
    m.box(0,1.489,0,1.714,.191,1.461,white,M.wood);
    m.box(0,2.093,0,1.467,1.096,1.262,steel,M.wood);
    for(let i=0;i<6;i++)m.box(0,1.654+.18*i,0,1.636,.112,1.363,white,M.wood);
    for(const s of both)for(const t of both)m.box(s*.743,2.087,t*.623,.144,1.251,.146,white,M.wood);
    m.box(0,2.757,0,1.908,.187,1.582,white,M.metal);
    hip(m,0,2.853,0,1.923,1.587,.337,.76,silver,M.metal);
  }

  // The sheltered service berth sits below the wave-cut shelf. The stair
  // runs across the rock face, with a timber fender along the lower sill.
  function landing(m) {
    const h=4.647,low=1.782;
    m.box(-5.824,h-.118,13.964,1.926,.341,9.805,steel,M.metal);
    for(let i=0;i<27;i++)m.box(-5.824,h+.054,9.284+i*.36,1.981,.069,.318,silver,M.metal);
    for(const s of both){
      rail(m.at(-5.824+.91*s,h+.059,s<0?13.964:12.973,PI/2),s<0?9.767:7.766,7);
      for(const z of [13.487,17.886]){
        const x=-5.824+s*.714;
        m.rod([x,-1.69,z],[x,h-.121,z],.216,.164,navy,M.metal,7);
        line(m,[x,-.449,z],[x,.724,z],.224,0x353942,M.metal,7);
      }
    }
    rail(m.at(-5.824,h+.059,18.792),1.807,2);
    m.box(3.043,low-.206,17.883,5.712,.412,2.679,steel,M.metal);
    m.box(3.043,low-.252,19.259,5.781,.216,.169,bark,M.wood);
    for(let i=0;i<15;i++){
      const x=-4.716+i*.342,y=h+.062-(i+1)*(h+.062-low)/15;
      m.box(x,y-.054,17.868,.361,.109,1.835,silver,M.metal);
      m.box(x+.161,y-.054,17.868,.062,.131,1.858,i%5?navy:orange,M.paint);
      if(i%3===0)for(const s of both)line(m,[x,y-.144,17.868+s*.876],[x,y+1.153,17.868+s*.876],.052,steel);
    }
    for(const s of both){
      const z=17.868+s*.876;
      for(const y of [-.216,1.072])line(m,[-4.903,h+y,z],[.294,low+y,z],y<0?.149:.066,y<0?steel:orange);
      for(const x of [.417,5.443])line(m,[x,-2.637,z],[x,low-.136,z],.186,bark,M.wood,7);
    }
    for(let j=0;j<4;j++)ring(m,.789+1.451*j,low-.327,19.389,.427,.129,ink,M.matte,0,TAU,10);
    rail(m.at(3.005,low,16.585),5.544,5);
    m.at(5.967,0,17.845,PI/2).ladder(0,0,-.415,low,orange);
    for(const x of [1.035,5.084]){
      line(m,[x,low,18.698],[x,low+.276,18.698],.11,ink,M.metal,7);
      line(m,[x,low+.264,18.698],[x,low+.327,18.698],.173,orange,M.paint,7);
    }
  }

  function station(m,q,world) {
    const land=bank(m.at(0,0,-.441),q,world,20.003,17.42,4.647,-.117,true);
    const lab=land.at(-2.482,0,-.476);
    laboratory(lab);
    weatherMast(lab.at(-.862,8.756,0),world,13.269,4.956);
    vane(lab.at(5.905,4.033,-1.846),world,5.566);
    dome(land.at(9.666,0,-1.282,-.419));
    sockPole(land.at(6.638,0,4.834),world,13.876,1.612);
    fly(land.at(-11.907,0,3.951),world,.821,15.224);
    solar(land.at(4.128,0,8.619,.174),3);
    screen(land.at(-8.511,0,6.826,-.364));
    windTree(land.at(-10.225,-.578,-7.306,.484),q,11.316);
    windTree(land.at(1.829,0,-8.428,.155),q,9.461,5);
    for(const s of both)for(let j=0;j<7;j++){
      const a=s*(.25+j*.283);
      clump(land.at(15.09*sin(a),-.326,12.567*cos(a)-.849),q,q(1.314,2.828),true);
    }
    const pad=land.at(-2.482,0,6.977);
    adult(pad.at(-.783,0,-.668,1.757),1.793,orange,navy,1);
    adult(pad.at(.596,0,-.781,-1.425),1.756,blue,steel,-1);
    rail(land.at(-8.126,0,9.129),2.747,3,steel);
    rail(land.at(.445,0,9.129),10.723,9,steel);
    rail(land.at(-10.549,0,7.996,-.589),2.778,3,steel);
    landing(m.at(0,0,-.441));
  }

  function valley(m,q,i,world) {
    const [w,d,h,angle,bend]=[[14.413,9.26,3.617,.534,.27],[12.839,10.415,3.619,-.376,-.184],
      [13.773,9.795,2.323,.172,.137],[11.115,13.574,4.893,.46,.217],
      [14.463,8.631,3.762,-.203,-.292]][i];
    const land=bank(m.at(0,0,0,angle),q,world,w,d,h,bend,true);
    if(i===0){
      windTree(land.at(-6.144,0,-.519,.199),q,13.482);
      windTree(land.at(3.221,0,1.178,-.214),q,8.542,5);
      windTree(land.at(-1.377,0,-4.477,-.098),q,6.429,4);
    }else if(i===1){
      weatherMast(land.at(-2.155,0,-1.771),world,9.861,2.785);
      for(let j=0;j<3;j++){
        const a=land.at(-2.155,0,-1.771,j*TAU/3+.461);
        line(a,[0,8.936,0],[0,.049,5.172],.027,steel);
        a.box(0,.141,5.172,.414,.339,.569,silver,M.metal);
      }
      screen(land.at(2.42,0,3.49));
      solar(land.at(5.224,0,-.659),2);
      windTree(land.at(-6.378,0,2.713),q,5.458,4);
    }else if(i===2){
      fly(land.at(-.792,0,3.181),world,.892,11.587);
      windTree(land.at(-6.038,0,-1.229),q,7.631,5);
      adult(land.at(.238,0,2.336,.767),1.623,saffron,teal,1);
      adult(land.at(2.159,0,2.707,-1.667),1.772,red,navy,-1);
      const tent=land.at(4.796,0,-1.957,-.434);
      for(const s of both){
        const x=s*2.634;
        tent.quad([x,0,2.274],[x,0,-2.274],[0,2.761,-2.274],[0,2.761,2.274],
          s>0?orange:saffron,M.fabric);
        tent.tri([-2.632,0,s*2.27],[2.632,0,s*2.27],[0,2.76,s*2.27],orange,M.fabric);
        line(tent,[0,2.886,s*2.277],[x*1.229,0,s*2.946],.033,ivory,M.fabric,4);
        line(tent,[0,2.886,s*2.277],[0,0,s*2.277],.056,white);
      }
      tent.tri([-1.392,.023,2.293],[.479,.017,2.293],[0,2.576,2.293],navy,M.fabric);
      line(tent,[0,2.773,-2.459],[0,2.773,2.39],.062,white);
    }else if(i===3){
      const hut=land.at(1.651,0,-2.441);
      hut.box(0,1.633,0,6.449,3.413,4.92,ivory,stucco);
      hut.box(0,.372,0,6.635,.748,5.116,steel,ashlar);
      hut.box(0,3.407,0,6.943,.222,5.302,red,M.metal);
      hip(hut,0,3.504,0,7.124,5.442,1.29,1.473,orange,M.metal);
      for(const s of both){
        windowBay(hut,1.937*s,1.95,2.467,1.47,1.497,navy,steel);
        windowBay(hut.at(0,0,0,s*PI/2),0,1.95,3.237,2.632,1.497,navy,steel);
      }
      ledge(hut,0,1.338,2.469,1.147,2.673,.164,navy,M.paint);
      vane(hut.at(0,4.676,0),world,3.822);
      solar(land.at(.435,0,3.054),4);
      windTree(land.at(-5.189,0,.135,.77),q,8.353,5);
      rail(land.at(.128,0,6.348),10,6);
    }else{
      sockPole(land.at(-3.224,0,1.31),world,11.43,1.547);
      windTree(land.at(2.786,0,-1.832,-.319),q,9.118);
      windTree(land.at(-7.226,0,-3.185,.49),q,6.137,4);
      screen(land.at(3.765,0,3.206));
      rail(land.at(-1.648,0,4.945),11.323,7);
    }
    for(let j=0;j<8;j++){
      const a=.39+j*.82;
      clump(land.at(.653*w*cos(a),-.037,.671*d*sin(a)+bend*d*.411*cos(a)**2),
        q,q(1.116,2.682),true);
    }
  }

  function windsockMarker(m) {
    m.turn([[0,.927,navy],[.486,.946,navy],[.709,.659,silver],[.866,.377,red],
      [6.313,.215,white],[6.867,.346,steel]],12,M.metal,false);
    for(let i=0;i<3;i++)line(m,[0,1.252+1.66*i,0],[0,1.974+1.66*i,0],
      .376-.041*i,orange,M.paint,10);
    line(m,[0,6.082,0],[-3.974,6.082,0],.166,navy,M.metal,7);
    line(m,[0,4.114,0],[-3.597,6.054,0],.101,silver,M.metal);
    line(m,[-3.864,6.037,0],[-3.864,8.237,0],.153,silver,M.metal,7);
    windsock(m.at(-2.324,8.212,0),7.095,1.458,true);
    orb(m,-3.864,8.212,0,.241,.237,red,M.paint,1,7);
  }

  atlas.add("gust",{main:station,shore:valley,barrier:windsockMarker,
    emblem:m=>kite(m.at(0,8.347,0),1),view:{distance:68,x:3.58,angle:-.261}});
})();
