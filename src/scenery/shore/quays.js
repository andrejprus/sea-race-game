(() => {
  "use strict";
  const {shore,TAU,M,tint,mix,palm}=SeaRace.sceneryKit;
  const {atlas,ashlar,brick,tile,stucco,face,arch,both}=shore;
  const {PI,sin,cos,max,min}=Math;
  const ivory=0xffeed2,white=0xf9fbf7,oak=0x724639,clay=0xac5234;
  const iron=0x314451,steel=0x738a91,ink=0x1d2c3b,blue=0x2d5a77;
  const bronze=0x94572f,red=0xd74432,gold=0xffad27,sea=0x1f726e;
  const lamp=0xffd57f,cyan=0x48f8ff,pink=0xff4cab;
  const choice=(q,l)=>l[Math.floor(q(0,l.length))];
  const strut=(m,a,b,r,c,mat=M.metal)=>m.rod(a,b,r,r,c,mat,5);

  // The cut corners of the apron leave clearance at the edges of the
  // reserved circle. At low tide the dark granite belt is still submerged.
  function apron(m,r,near,deck=2.14,timber=false){
    const w=.728*r,d=.572*r;
    const ring=(y,ext,c)=>[[-.84,-1],[.84,-1],[1,-.754],[1,.754],
      [.84,1],[-.84,1],[-1,.754],[-1,-.754]].map(([x,z])=>[x*w*ext,y,z*d*ext,c]);
    const a=ring(deck,1,0xd7c9b9);
    const edge=timber?0x967353:0xb8afa4;
    m.skin([ring(timber?deck-.532:-3.71,.986,0x423e39),ring(deck-.34,.975,edge),
      ring(deck-.29,1,edge),a],timber?M.wood:ashlar,false);
    m.cap(a,[0,deck,0,edge],timber?M.wood:ashlar);
    if(timber||near){
      const n=near?5:3;
      for(let j=0;j<=n;j++){
        const x=(j/n-.5)*w*1.619;
        if(timber){
          for(const s of both){
            m.rod([x,-3.76,s*d*.924],[x,deck+.137,s*d*.924],.301,.247,oak,M.wood,6,true);
            if(j<n&&near)strut(m,[x,-.4,s*d*.903],[x+w*1.619/n,deck-.43,s*d*.903],.116,oak,M.wood);
          }
        }else{
          m.box(x,deck-.983,d+.033,.376,2.38,.331,ink,M.fabric);
          m.box(x,deck-.283,d+.223,.304,.191,.083,gold,M.paint);
          m.box(x,deck+.15,d-.365,.205,.41,.237,iron,M.metal);
          m.box(x,deck+.361,d-.365,.573,.16,.28,iron,M.metal);
        }
      }
      if(near)m.ladder(w*.306,d+.26,-.461,deck);
    }
    return m.at(0,deck,0);
  }

  function gable(m,w,d,y,pitch,c,gableColor,mat,tilt=1){
    const b=[-w,y,d],e=[w,y,d],l=[-w,y,-d],r=[w,y,-d];
    const x=(tilt-1)*w;
    const u=[x,y+pitch,d],v=[x,y+pitch,-d];
    m.tri(b,e,u,gableColor,mat);
    m.tri(r,l,v,gableColor,mat);
    m.quad(l,b,u,v,tint(c,.87),tile);
    m.quad(u,e,r,v,c,tile);
    m.box(x,y+pitch,0,.254,.178,d*2.081,tint(c,1.14),tile);
  }

  function parasol(m,q,h,c){
    const r=h*q(.472,.639);
    strut(m,[0,0,0],[0,h,0],.059,ivory,M.metal);
    const n=10,crown=[0,h+.122,0];
    const at=i=>[r*cos(i*TAU/n),h-.474,r*sin(i*TAU/n)];
    for(let i=0;i<n;i++){
      const a=at(i),b=at(i+1),trim=i%2?white:c;
      m.tri(a,crown,b,trim,M.fabric);
      m.quad([a[0],a[1]-.164,a[2]],a,b,[b[0],b[1]-.164,b[2]],trim,M.fabric);
    }
  }

  function lantern(m,h,c){
    m.turn([[0,.19,iron],[.478,.136,iron],[.533,.09,steel],[h-.51,.066,ink],
      [h-.407,.235,iron]],6,M.metal);
    m.rod([0,h-.404,0],[0,h+.041,0],.179,.233,c,M.light,6);
    m.rod([0,h+.039,0],[0,h+.249,0],.364,.048,iron,M.metal,6);
  }

  function balcony(m,x,y,width,wrought){
    const b=m.at(x,y,0);
    const extent=.5*width;
    b.box(0,0,.528,width,.18,1.103,ivory,ashlar);
    b.box(0,.881,1.031,width,.079,.077,ink,M.metal);
    face(b,0,.319,1.032,width,.059,iron,M.metal);
    const n=max(4,Math.round(width/.33));
    for(let i=0;i<=n;i++)face(b,(i/n-.5)*width,.457,1.038,.052,.818,ink,M.metal);
    for(const s of both){
      strut(b,[s*extent,.881,.014],[s*extent,.881,1.031],.046,ink);
      strut(b,[s*extent*.831,-.616,0],[s*extent*.831,-.09,.901],.067,iron);
      if(wrought){
        const x=s*extent*.453;
        b.box(x,.294,.849,width*.359,.376,.366,clay,tile);
        b.turn([[.402,.235,0x32764b,x,.944],[.676,.368,0x488449,x,1.006],
          [.779,.173,s<0?0xda3577:0xff9f58,x,1.046]],6,50);
      }
    }
  }

  // Sun-shaded loggias, painted shutters, a bell opening, and pitched
  // clay roofs give the Mediterranean quay a low, irregular cornice.
  function casa(m,q,w,d,h,near){
    const col=choice(q,[0xffd39b,0xffeee1,0xf5c996,0xe39367,0xefe9ce,0xedc15f]);
    const trim=choice(q,[sea,0x4c8069,0x40668a,0x8c4334]);
    const n=max(2,min(6,Math.round(h/3.29)));
    const pitch=h/n,span=w*.654;
    const side=q()<.5?1:-1;
    m.box(0,h*.5-.16,0,2*w,h+.346,2*d,col,stucco);
    m.box(0,h-.176,0,2*w+.321,.343,2*d+.328,ivory,stucco);
    const front=m.at(0,0,d);
    for(let j=0;j<n;j++){
      const y=j*pitch;
      for(let i=-1;i<=1;i++){
        const x=i*span;
        if(!j&&near){
          arch(front,x,.121,.023,min(.663*span,pitch*.856),pitch*.802,ivory,ink,.175,.164,6);
          face(front,x,pitch*.38,.044,.094,pitch*.61,oak,M.wood);
          face(front,x,pitch*.634,.047,min(.633*span,pitch*.651),.081,oak,M.wood);
        }else{
          const win=min(1.259,span*.527),sill=y+pitch*.176,ht=pitch*.647;
          const v=sill+ht*.5;
          face(front,x,v,.039,win+.183,ht+.178,ivory,stucco);
          face(front,x,v,.058,win,ht,q()<.173?lamp:ink,M.glass);
          face(front,x,v,.072,.062,ht,ivory,M.wood);
          face(front,x,v+.246*ht,.079,win,.068,ivory,M.wood);
          for(const s of both){
            const l=x+(win*.5+.116)*s,r=l+s*win*.329;
            const z=(s===side?.257:.121);
            front.quad([l,sill,.045],[r,sill,z],[r,sill+ht,z],[l,sill+ht,.045],trim,M.wood);
            if(near)for(const level of [.19,.82]){
              const dy=sill+level*ht;
              front.quad([l,dy,.066],[r,dy,z+.017],[r,dy+.09,z+.017],[l,dy+.09,.066],tint(trim,.667),M.wood);
            }
          }
          if(near){
            if(i===(j%2?0:side))balcony(front,x,sill-.067,span*.979,j%2);
            else front.box(x,sill-.073,.166,win*1.319,.144,.358,ivory,ashlar);
          }
        }
      }
      for(const s of both){
        const a=m.at(s*w,0,0,s*PI/2);
        for(const z of both)face(a,z*d*.364,y+pitch*.53,.037,d*.361,pitch*.52,trim,M.wood);
      }
    }
    const pitchRoof=min(2.84,w*q(.369,.54));
    const cover=tint(clay,q(.81,1.18));
    if(side<0){
      const e=w*1.06,f=d*1.11;
      const apex=[-.373*w,h+pitchRoof,0],other=[.373*w,h+pitchRoof,0];
      for(const s of both){
        m.quad([-e,h,s*f],[e,h,s*f],other,apex,s<0?cover:tint(cover,.837),tile);
        m.tri([s*e,h,f],[s*e,h,-f],s<0?apex:other,cover,tile);
      }
      if(near)strut(m,apex,other,.161,cover,tile);
    }else{
      gable(m,w*1.044,d*1.068,h,pitchRoof,cover,col,stucco);
      face(m,0,h+pitchRoof*.317,d*1.068+.029,w*.196,pitchRoof*.368,trim,M.wood);
      if(near)for(const s of both)strut(m,[0,h+pitchRoof,d*1.069],[w*1.037*s,h,d*1.069],.109,ivory,stucco);
    }
    if(near){
      m.box(0,h-.022,d*1.052,2.117*w,.156,.286,ivory,stucco);
      strut(m,[side*w*.937,.04,d+.13],[side*w*.937,h-.121,d+.13],.083,bronze);
      m.box(-w*.54,h+.731,-d*.46,.657,2.789,.621,ivory,brick);
      m.box(-w*.54,h+2.139,-d*.46,.845,.28,.785,clay,tile);
      const c=choice(q,[trim,clay,0xff9827]);
      for(let i=-4;i<=4;i++){
        const x0=w*(i-.5)/5,x1=w*(i+.5)/5,y=pitch*.804;
        front.quad([x0,y,.09],[x0,y-.49,1.175],[x1,y-.49,1.175],[x1,y,.09],i%2?c:white,M.fabric);
        face(front,w*i/5,y-.561,1.175,w*.2,.154,i%2?c:white,M.fabric);
      }
    }
  }

  function barrio(m,q,r,h,near){
    const b=apron(m,r,near,near?1.83:1.324);
    const count=r<22?2:r<34?3:4,w=r*.633/count,d=min(r*.221,6.18);
    for(let i=0;i<count;i++){
      const x=(i-(count-1)*.5)*w*2.037;
      const p=b.at(x,0,r*q(-.19,-.091),q(-.019,.02));
      casa(p,q,w,d,max(5.79,min(near?16:19,h)*q(.612,.997)),near&&r<24);
    }
    if(!near&&h>17){
      const p=b.at(r*.117,0,-r*.387);
      const w=min(4.976,r*.135);
      p.box(0,h*.479,0,w*1.642,h*.958,w*1.651,0xe6b77f,stucco);
      p.box(0,h*.768,0,w*1.764,.689,w*1.741,white,ashlar);
      for(let i=0;i<4;i++){
        const a=p.at(0,0,0,i*PI/2);
        arch(a,0,h*.793,w*.839,w*.732,h*.138,white,iron,.24,.314,7);
      }
      p.turn([[h*.943,w*1.171,clay],[h*.995,w*.227,0x96442b]],4,tile,false,true,PI*.25);
    }
    if(near){
      lantern(b.at(0,0,r*.489),3.798,lamp);
      for(const s of both){
        palm(b.at(r*.562*s,0,r*.359,s*PI*.593),q(5,8),q);
        const t=b.at(.243*r*s,0,.365*r);
        parasol(t,q,2.79,s>0?sea:red);
        t.turn([[.793,.723,oak],[.914,.728,ivory]],8,M.wood);
        for(const z of both){
          t.box(1.126*z,.471,0,.513,.107,.676,sea,M.wood);
          t.box(1.334*z,.52,0,.098,1.053,.662,sea,M.wood);
          t.box(.954*z,.209,0,.105,.467,.58,oak,M.wood);
        }
      }
    }
  }

  // Port warehouses have their own gables, winches, freight openings
  // and a different division of the window bays on each floor.
  function warehouse(m,q,w,d,h,near){
    const c=tint(choice(q,[0x9c503a,0xad5944,0x966654,0x916553]),q(.88,1.08));
    const glass=tint(0x244451,q(.8,1.21));
    const floors=min(6,max(1,Math.floor(h/3.82))),p=h/floors;
    const roof=choice(q,[iron,0x38584d,0x526372]);
    m.box(0,h*.5-.043,0,2*w,h+.126,2*d,c,brick);
    for(let i=0;i<floors;i++){
      const y=p*i;
      m.box(0,y+.116,0,2*w+.318,.301,d*2.045,tint(c,.704),brick);
      for(const s of both){
        const a=m.at(s*w,0,0,s*PI/2);
        for(let l=-2;l<=2;l++){
          const x=l*d*.393;
          face(a,x,y+p*.534,.052,d*.263,p*.521,q()<.177?lamp:glass,M.glass);
          if(near){
            face(a,x,y+p*.534,.061,d*.028,p*.528,steel,M.paint);
            face(a,x,y+p*.524,.071,d*.265,.122,iron,M.paint);
          }
        }
        const x=w*.625*s,size=min(w*.431,1.937),z=d+.053;
        if(!i&&near)arch(m,x,y+.226,z,size,.711*p,0xdc9166,ink,.155,.132,6);
        else{
          face(m,x,y+p*.51,z,size+.188,.57*p,0xbd8161,brick);
          face(m,x,y+p*.51,z+.021,size,.527*p,q()<.061?lamp:glass,M.glass);
        }
        face(m,x,y+p*.499,z+.042,.078,p*.523,steel,M.paint);
        face(m,x,y+p*.548,z+.048,size,.079,steel,M.paint);
        if(near)m.box(x,y+p*.236,z+.087,size+.283,.128,.317,0xe29d76,brick);
      }
      face(m,0,y+.47*p,d+.054,w*.471,.78*p,iron,M.metal);
      if(near){
        for(const s of both){
          const x=w*.145*s;
          face(m,x,y+.462*p,d+.072,w*.278,p*.714,i?0x45675f:0xb38e61,M.wood);
          for(const j of [.162,.747])face(m,x,y+j*p,d+.079,w*.276,.12,ink,M.metal);
          const a=w*.264*s,z=d+.101;
          m.quad([a,y+.747*p,z],[a,y+.747*p-.141,z],[0,y+.162*p,z],[0,y+.162*p+.141,z],iron,M.metal);
        }
        m.box(0,y+.074*p,d+.258,w*.701,.207,.551,steel,M.metal);
        for(const s of both)m.box(w*s*.332,y+.501*p,d+.119,.245,p*.974,.336,tint(c,.831),brick);
      }
    }
    const raise=min(w*q(.61,.86),4.09);
    gable(m,w*1.05,d*1.038,h,raise,roof,c,brick);
    const y=h+raise*.495;
    face(m,0,y,d*1.038+.026,.609*w,raise*.522,ink,M.glass);
    for(let i=-1;i<=1;i++)face(m,i*w*.139,y,d*1.038+.049,.084,raise*.528,steel,M.metal);
    m.box(0,y+.113,d+.72,.218,.268,1.893,iron,M.metal);
    if(near){
      for(const s of both){
        const a=[0,h+raise,d*1.039],b=[1.05*w*s,h,d*1.039];
        strut(m,a,b,.194,iron);
        strut(m,[a[0],a[1]-.181,a[2]],[b[0],b[1]-.181,b[2]],.087,0xd18c66,brick);
        const z=1.044*d;
        m.box(.843*w*s,h-.246,z,1.03*w,.316,.48,0xce835e,brick);
        strut(m,[.674*w*s,.166,-d],[.674*w*s,h+.933,-d],.183,bronze);
      }
      strut(m,[0,y,d+1.452],[0,2.38,d+1.452],.042,iron);
      m.box(0,2.447,d+1.452,.719,.418,.426,gold,M.metal);
      m.rod([0,y,d+1.334],[0,y,d+1.557],.246,.239,bronze,M.metal,9,true);
      m.box(-w*.631,h+.741,-d*.468,.958,4.866,1.17,c,brick);
      m.box(-w*.631,h+3.254,-d*.468,1.137,.254,1.314,steel,M.metal);
      for(const s of both)m.box(w*s*.95,h*.5,d+.093,w*.093,h,.297,c,brick);
    }
  }

  function hoist(m,q,r,h,near){
    const c=choice(q,[0xe59628,0xdd4a22,0xcabb8b,0x28726e]);
    const v=h*.558,offset=.106*r,width=1.19*r;
    const x=width*q(.05,.21),bottom=v*.914,tip=h*.974;
    for(const s of both){
      const z=offset*s;
      for(const d of both){
        const foot=d*r*.224;
        strut(m,[foot,.05,z],[d*1.03,v,z*.449],min(.466,width*.02),c);
        m.box(foot,.281,z,r*.114,.68,.71,ink,M.metal);
      }
      strut(m,[-x*.52,v,z*.36],[.043*x,tip,0],.227,c);
      m.box(0,v*.567,z*.716,.314*r,.281,.314,iron,M.metal);
    }
    m.box(0,v,0,r*.231,.984,r*.214,iron,M.metal);
    m.box(-.126*r,v+1.579,0,r*.234,2.42,.206*r,c,M.paint);
    m.box(.104*r,v+1.102,0,.151*r,1.814,.126*r,steel,M.glass);
    if(near){
      for(const s of both){
        const a=m.at(.104*r,v,s*r*.064,s<0?PI:0);
        a.box(0,1.96,0,.173*r,.273,.022*r,c,M.paint);
        for(const dx of [-.06,0,.06])face(a,r*dx,1.117,.067,.092,1.661,ink,M.metal);
        strut(m,[-.213*r,v*.074,offset*s],[.133*r,.667*v,.631*s*offset],.09,iron);
        strut(m,[.213*r,v*.074,offset*s],[-.133*r,.667*v,.631*s*offset],.09,iron);
      }
      m.ladder(-.221*r,offset+.172,.142,v+.672);
    }
    const front=.682*width,tail=-width*.292;
    const beam=near?.221:.268;
    const point=(t,off)=>[tail+t*(front-tail),v+.176*h*t+off,0];
    const spread=min(2.16,h*.047);
    for(const y of [0,spread])strut(m,point(0,y),point(1,y),beam,c);
    const steps=near?12:7;
    for(let i=0;i<steps;i++){
      strut(m,point(i/steps,(i%2)*spread),point((i+1)/steps,(1-i%2)*spread),beam*.461,c);
    }
    for(const t of [0,.48,.992])strut(m,[.043*x,tip,0],point(t,spread),.094,ink);
    m.box(tail+.759,v-.382,0,2.238,1.399,2.43,steel,M.metal);
    const hook=q(.461,.931);
    const from=point(hook,0),to=[from[0],bottom-.27*v,0];
    strut(m,from,to,.081,ink);
    m.box(to[0],to[1],0,.964,.849,.736,gold,M.paint);
    if(near){
      m.box(from[0],from[1]-.214,0,1.337,.539,.694,c,M.metal);
      for(const s of both){
        strut(m,[from[0]+s*.514,from[1],0],[to[0]+s*.339,to[1],0],.052,ink);
        strut(m,[to[0]+s*.431,to[1],0],[to[0]+s*1.21,to[1]-1.323,0],.102,iron);
      }
      m.box(to[0],to[1]-1.314,0,3.389,.291,.483,gold,M.metal);
    }
    m.box(.043*x,tip+.05,0,.496,.542,.48,red,M.light);
  }

  function stacks(m,q,r,h,near){
    const color=tint(0xb7baa9,q(.893,1.053));
    const tower=r*.16;
    for(const x of [-r*.31,.031*r,.374*r]){
      const v=h*q(.339,.62);
      m.turn([[0,tower,iron,x],[.072*v,tower,color,x],[v*.659,tower,color,x],
        [.694*v,tower,sea,x],[.799*v,tower,color,x],[.891*v,tower,color,x],[v,.37*tower,iron,x]],near?12:7,M.metal);
      m.box(x,v+.51,0,1.36,1.07,1.24,steel,M.metal);
      if(near){
        for(const side of both)m.box(x+side*.39,v*.453,tower+.084,.119,v*.914,.106,iron,M.metal);
        for(let i=0;i<v*.89;i+=.57)face(m,x,i,tower+.142,.851,.082,iron,M.metal);
      }
    }
    for(let j=0;j<2;j++){
      const y=h*(.961-.136*j),x=r*(j*.27-.173),z=-r*.306;
      const w=min(.045*r,1.34);
      m.turn([[0,w*1.53,iron,x,z],[y*.756,w,0x975540,x,z],[y*.841,w,ivory,x,z],
        [y*.932,w,red,x,z],[y,w,white,x,z],[y+.168,w*1.17,iron,x,z]],8,M.metal);
    }
    for(let i=0;i<3;i++){
      const t=r*(.227+.039*i);
      strut(m,[-.464*r,1.38,t],[.483*r,1.38,t],.159,i?steel:bronze);
    }
    for(const s of both)m.box(s*r*.372,.655,r*.27,.33,1.247,r*.218,ink,M.metal);
  }

  function dock(m,q,r,h,i,near){
    const a=apron(m,r,near);
    const choiceIndex=i%4;
    if(choiceIndex===2&&h>13){
      stacks(a,q,r,h,near);
      return;
    }
    if(!choiceIndex){
      hoist(a.at(0,0,-r*.258,q(-.09,.07)),q,r,max(h,13),near);
      for(let j=0;j<4;j++){
        const count=1+(j+i)%2;
        for(let l=0;l<count;l++){
          const x=(j-1.5)*.298*r,z=r*.293;
          const c=choice(q,[red,blue,sea,gold]);
          a.box(x,l*2.181+1.057,z,r*.277,2.142,3.636,c,M.metal);
          if(near){
            for(let k=-3;k<=3;k++)face(a,x+k*r*.035,l*2.181+1.074,z+1.85,.109,1.839,tint(c,.613),M.metal);
          }
        }
      }
      return;
    }
    const n=r<23?2:r<34?3:4;
    const unit=r*1.265/n;
    for(let j=0;j<n;j++){
      const b=a.at(unit*(j-(n-1)*.5),0,q(-.14,-.066)*r);
      warehouse(b,q,.465*unit,min(.281*r,8.7),max(6.99,min(h*q(.501,.847),19.6)),near&&r<24);
    }
    if(near){
      for(const s of both){
        const p=a.at(s*.482*r,0,r*.376,q(-.18,.18));
        const n=q()<.5?1:3;
        for(let l=0;l<n;l++){
          const x=n===1||l===2?0:l*1.61-.8,y=.634+(l===2?1.324:0);
          p.box(x,y,0,1.554,1.31,1.562,tint(0xa37047,q(.82,1.22)),M.wood);
          for(const dx of both)p.box(x+dx*.5,y,0,.094,1.35,1.599,ink,M.metal);
          face(p,x,y,.802,.397,.296,ivory,M.paint);
        }
      }
      lantern(a.at(-.021*r,0,.47*r),4.817,lamp);
      for(const s of both){
        const t=a.at(s*.202*r,0,r*.331);
        t.box(0,.438,0,2.116,.229,1.386,steel,M.metal);
        for(const b of both)t.rod([b*.716,.238,-.74],[b*.716,.238,.74],.274,.274,ink,M.fabric,7,true);
        for(let j=0;j<3;j++){
          const x=j*.668-.668;
          t.turn([[.517,.329,iron,x],[.628,.362,red,x],[1.29,.362,red,x],[1.401,.314,iron,x]],7,M.metal);
        }
      }
    }
    if(!near&&h>24)hoist(a.at(.083*r,0,-r*.447),q,r*.643,h,false);
  }

  // Each tower is drawn from a succession of chamfered sections. Taper
  // and fit the perimeter bands to those same sections, including the
  // diagonal faces. Only the lowest floors carry projecting street signs.
  function prism(m,q,w,h,near,style){
    const c=choice(q,[cyan,0x626eff,pink,0x18e3b2,0xa9d3ff,0xff8251]);
    const curtain=choice(q,[0x235281,0x2b4059,0x53416f,0x1e6878,0x2c375c]);
    const n=style%3,facets=n===2?10:8;
    const rings=(y,s,col,drift=0)=>{
      const x=w*drift;
      const sweep=n===1?.423:y/h*(n?.44:.102);
      return Array.from({length:facets},(_,i)=>{
        const a=i*TAU/facets+PI/facets+sweep;
        return [cos(a)*s*w+x,y,sin(a)*s*w*.834,tint(col,.72+.278*(i%3)*.51)];
      });
    };
    const f=t=>1-(n===1?.423:.176)*t;
    const delta=t=>n===1?t*.34:n===0?.12*sin(t*PI):-.084*t;
    const cap=(t,off,col)=>rings(h*t,f(t)*off,col,delta(t));
    const top=style%2?.824:.956;
    const floors=min(near?22:14,max(3,Math.floor(top*h/(near?3.48:6.14))));
    let base=cap(0,1.08,ink);
    for(let i=0;i<floors;i++){
      const t=top*(i+1)/floors;
      const line=cap(t-.084*top/floors,1,curtain);
      const rim=cap(t,1.033,i%4?steel:c);
      m.skin([base,line],M.glass,false);
      m.skin([line,rim],i%4?M.metal:M.light,false);
      for(let j=0;j<facets;j++){
        const s=(j+1)%facets,l=base[j],r=base[s],u=line[j],v=line[s];
        if(!(j%3)){
          const vel=(a,b,t)=>[a[0]*(1-t)+b[0]*t,a[1],a[2]*(1-t)+b[2]*t];
          const widen=p=>[p[0]*1.018,p[1],p[2]*1.018];
          m.quad(widen(l),widen(u),widen(vel(u,v,.079)),widen(vel(l,r,.079)),c,M.light);
        }else if(q()<.52){
          // Interpolate both edges before offsetting the window normal
          // to the face. The top may drift relative to the storey below.
          const dx=r[0]-l[0],dz=r[2]-l[2],lift=.066/Math.hypot(dx,dz);
          const pt=(x,t)=>{
            const at=j=>(1-t)*((1-x)*l[j]+x*r[j])+t*((1-x)*u[j]+x*v[j]);
            return [at(0)+dz*lift,at(1),at(2)-dx*lift];
          };
          const panes=near&&w>4?3:2;
          const color=q()<.49?0xffdda4:0xa3d5ff;
          for(let k=0;k<panes;k++){
            if(k&&q()<.43)continue;
            const lo=(k+.163)/panes,hi=(k+.862)/panes;
            m.quad(pt(lo,.231),pt(lo,.698),pt(hi,.698),pt(hi,.231),color,M.light);
          }
        }
      }
      base=rim;
    }
    const crown=cap(.994,n===2?.554:.897,iron);
    m.skin([base,cap(top+.031,1.04,c),crown],M.metal,false);
    m.cap(crown,[w*delta(1),h,0,steel],M.metal);
    const a=m.at(w*delta(1),h-.344,0);
    if(n===0){
      const size=min(17,h*.241);
      a.rod([0,-.56,0],[0,size,0],.553,.123,steel,M.metal,6);
      a.box(0,size,0,.528,.714,.529,red,M.light);
      for(const v of [.309,.612,.673])a.box(0,v*size,0,w*.583,.317,.312,c,M.light);
    }else{
      a.box(0,.35,0,w*.757,1.38,w*.562,steel,M.metal);
      a.box(0,.999,0,w*.791,.198,w*.613,c,M.light);
    }
  }

  function arcade(m,q,w,h){
    const pitch=w/4,bar=.381;
    m.box(0,h*.5,0,w,h,2.38,0x18415a,M.glass);
    m.box(0,h-.238,0,w+.39,.476,2.892,ink,M.metal);
    for(let j=0;j<4;j++){
      const c=[pink,cyan,gold,0x63f9bf][j],x=pitch*(j-1.5);
      const p=m.at(x,0,1.208);
      p.box(-pitch*.5,h*.408,.06,bar,.86*h,.328,ink,M.metal);
      p.box(0,h-.261,.234,pitch-.126,.243,.317,c,M.light);
      face(p,0,h*.362,.073,pitch*.536,h*.654,iron,M.metal);
      face(p,0,h*.376,.084,pitch*.467,h*.547,tint(c,.489),M.glass);
      for(const side of both){
        face(p,pitch*.087*side,h*.295,.095,.083,.466,white,M.light);
        face(p,pitch*.27*side,h*.357,.107,.116,.649*h,steel,M.metal);
      }
      face(p,0,.359*h,.113,.096,.64*h,ink,M.metal);
      p.box(0,.134,.436,.647*pitch,.265,1.016,steel,ashlar);
      const shade=p.at(0,h*.755,.323);
      shade.box(0,0,.365,pitch*.977,.158,1.346,ink,M.metal);
      shade.box(0,-.076,1.044,pitch*.97,.091,.149,c,M.light);
      face(p,0,.838*h,.23,pitch*.564,.425,ink,M.metal);
      for(let k=0;k<=j;k++){
        const x=(k-j/2)*pitch*.091;
        face(p,x,.838*h,.284,pitch*.063,.227,c,M.light);
      }
      const sign=p.at(-.359*pitch,h*.699,.561);
      sign.box(0,-.768,0,pitch*.191,2.027,.426,iron,M.metal);
      sign.box(0,-.768,0,pitch*.169,1.933,.453,c,M.light);
      for(let i=-1;i<=1;i++)face(sign,0,i*.499-.768,.233,pitch*(i?.082:.112),.182,ink);
    }
  }
  function skyline(m,q,r,h,i,near){
    const a=apron(m,r,near);
    const pair=i%3!==0||r>27,limit=near?.397:.421;
    const s=i%2?1:-1;
    const x=pair?-s*.249*r:0;
    const main=a.at(x,0,-r*.145);
    prism(main,q,r*(pair?.354:limit),h,near,i);
    if(pair)prism(a.at(s*r*.371,0,-r*.144),q,r*.216,h*q(.281,.79),near,i+1);
    if(near){
      arcade(a.at(0,0,.241*r),q,min(29,1.144*r),4.545);
      for(const side of both){
        const x=side*r*.518,z=.421*r;
        a.box(x,3.55,z,.132,7.1,.132,steel,M.metal);
        a.box(x,7.039,z+.291,.199,.213,.789,iron,M.metal);
        a.box(x,6.917,z+.483,.668,.174,.329,side>0?pink:cyan,M.light);
        a.box(x,.409,z,.394,.852,.386,iron,M.metal);
        for(let l=0;l<=2;l++)face(a,x,.218+.152*l,z+.201,.243,.052,cyan,M.light);
      }
    }
  }

  // Model seated shoulders and a tapered head with three-dimensional
  // depth, since the side aisles are seen nearly end-on on the return lap.
  function spectator(m,q,x,y,z,c,near){
    const h=q(.85,1.135),lean=q(-.074,.074);
    const t=y+h*.894,b=y+.239;
    const skin=choice(q,[0x8c4e36,0xc17e5b,0xf3b080,0xcc8d54]);
    const cap=q()<.397?choice(q,[red,c,white,gold]):choice(q,[0x39211b,0xb67c39,ink]);
    const center=x+lean;
    const kp=[x,b,z+.347],lp=[x,b,z-.143];
    const left=[center-.282,t-.052,z+.082],right=[center+.282,t-.052,z+.082];
    const back=[center,t+.026,z-.172];
    const hip=[x-.203,b,z+.136],thigh=[x+.203,b,z+.136];
    m.quad(hip,thigh,right,left,c,M.fabric);
    m.quad(left,back,lp,hip,tint(c,.786),M.fabric);
    m.quad(back,right,thigh,lp,tint(c,.859),M.fabric);
    m.tri(left,right,back,c,M.fabric);
    m.tri(hip,kp,thigh,ink,M.fabric);
    const r=h*.162;
    const head=[center,t+.291*h,z+.03],neck=[center,t-.057,z];
    const points=[[center-r,t+r,z+.031],[center,t+r,z+r+.031],
      [center+r,t+r,z+.031],[center,t+r*.941,z-r+.031]];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      m.tri(points[i],points[j],head,cap,M.fabric);
      m.tri(points[j],points[i],neck,skin);
    }
    if(near){
      for(const s of both){
        const arm=q()<.123;
        const wrist=[center+.321*s,t+(arm?.383:-.462),z+.263];
        const sh=s<0?left:right;
        const elbow=[sh[0]+s*.077,t+(arm?.069:-.244),z+.256];
        m.tri(sh,elbow,[sh[0]-.079*s,t-.193,z+.067],c,M.fabric);
        m.tri([elbow[0]-.077*s,elbow[1],elbow[2]],elbow,wrist,skin);
        const l=[x+.093*s,b+.116,z+.337];
        m.tri([l[0]-.079,b+.106,l[2]],[l[0]+.079,b+.106,l[2]],[l[0],y+.012,z+.476],ink,M.fabric);
      }
    }
  }

  // A bank of cantilevered rain covers and a low rake of coloured seats.
  // Canopies rise towards the course so they never enclose the starting line.
  function stand(m,q,r,near){
    const p=apron(m,r,near);
    const w=r*.65,d=r*.379;
    const c=choice(q,[0x2165c7,0xdc3922,0xf2bc2d,sea]);
    const sections=near?6:4,rows=near?6:4,aisle=sections/2;
    const point=(i,j,dy)=>[(2*i/sections-1)*w,dy+.51*sin(i*PI/sections),d*(1.019-j/rows*1.98)];
    p.box(0,1.494,-.462*d,w*1.961,3.012,d*1.016,0x617b89,ashlar);
    for(let i=0;i<sections;i++){
      const shade=i%3===0?white:c;
      for(let j=0;j<rows;j++){
        const y=.326+j*.831;
        const y0=point(i,j,y),y1=point(i+1,j,y);
        const va=point(i+1,j+1,y),vb=point(i,j+1,y);
        p.quad(y0,y1,va,vb,i===aisle?steel:j%4?shade:white,M.paint);
        p.quad(vb,va,point(i+1,j+1,y+.831),point(i,j+1,y+.831),tint(shade,.671),M.paint);
        if(!i||i===sections-1){
          const t=i?i+1:0;
          p.quad(point(t,j,0),point(t,j,y),point(t,j+1,y),point(t,j+1,0),i?steel:iron,ashlar);
        }
        if(near&&i===aisle){
          for(let k=1;k<=2;k++){
            const dy=y+k*.271;
            const a=j+k/3;
            p.quad(point(i,a,dy),point(i+1,a,dy),point(i+1,j+1,dy),point(i,j+1,dy),steel,M.metal);
            p.quad(point(i,a,dy-.271),point(i+1,a,dy-.271),point(i+1,a,dy),point(i,a,dy),gold,M.paint);
          }
        }else if(near){
          const places=r<16?4:5;
          const span=(y1[0]-y0[0])/places;
          for(let l=0;l<places;l++){
            if(q()<.271)continue;
            const x=y0[0]+(l+.51)*span,z=(va[2]+y1[2])*.5;
            const top=y0[1]+(y1[1]-y0[1])*(l+.51)/places;
            const jersey=choice(q,[white,red,blue,sea,gold,c,ink]);
            spectator(p,q,x,top,z,jersey,r<23);
          }
        }
      }
    }
    const height=rows*.831+3.46;
    const roof=(i,t)=>{
      const x=w*(2*i/sections-1);
      const y=height+1.16*t+.976*sin(PI*i/sections);
      return [x,y,d*(-1.16+2*t)];
    };
    for(let i=0;i<=sections;i++){
      const a=roof(i,0),b=roof(i,1);
      const tip=[a[0],a[1]+2.943,a[2]];
      strut(p,[a[0],0,a[2]],tip,.137,white);
      strut(p,a,b,.124,steel);
      strut(p,tip,b,.067,white);
      if(i){
        const edge=roof(i-1,0),front=roof(i-1,1);
        const center=[.5*(edge[0]+a[0]),(edge[1]+b[1])*.5-.69,0];
        for(const [u,v]of [[b,a],[a,edge],[edge,front],[front,b]]){
          p.tri(v,u,center,i%3?white:c,M.fabric);
        }
        strut(p,front,b,.192,c,M.metal);
      }
    }
    for(const s of both){
      const x=.94*w*s;
      const a=p.at(x,0,-1.247*d);
      const level=height+(near?5.62:4.261);
      strut(a,[0,0,0],[0,level,0],.184,steel);
      a.box(0,level,0,3.147,1.36,.349,ink,M.metal);
      for(let k=-2;k<=2;k++)for(const y of [-.31,.31])face(a,.59*k,level+y,.186,.477,.439,white,M.light);
    }
    if(near){
      for(const i of [0,aisle,aisle+1,sections]){
        let last;
        for(let j=0;j<=rows;j++){
          const foot=point(i,j,.326+j*.831);
          const rail=point(i,j,1.339+j*.831);
          strut(p,foot,rail,.041,white);
          if(j)strut(p,last,rail,.059,ivory);
          last=rail;
        }
      }
      const cabin=p.at(-.394*w,rows*.831+.316,-.926*d);
      cabin.box(0,.932,0,.451*w,1.871,.267*d,white,M.paint);
      cabin.box(0,1.846,0,.483*w,.191,.318*d,c,M.paint);
      face(cabin,0,1.162,d*.135,.419*w,.828,blue,M.glass);
      for(let i=-1;i<=1;i++)face(cabin,i*.106*w,1.162,d*.135+.021,.079,.837,steel,M.metal);
      p.box(0,.271,r*.474,2*w,.492,.206,c,M.paint);
      for(let i=-9;i<=9;i++)face(p,i*w*.105,.278,r*.474+.119,.22,.441,white,M.paint);
    }
  }

  // The connecting boardwalk passes behind separate decks. The open
  // water in each gap and piles below them stay visible from the turn.
  function deck(m,q,w,d,near){
    m.box(0,-.17,0,w*2,.331,d*2,0xaa8764,M.wood);
    for(const s of both){
      m.box(s*w*.847,-.462,0,.224,.343,d*1.979,oak,M.wood);
      for(const z of [-.883,.032,.919]){
        const x=s*w*.847;
        m.rod([x,-4.108,d*z],[x,-.321,d*z],.243,.202,tint(oak,q(.769,1.076)),M.wood,6);
        if(near){
          m.rod([x,-1.78,d*z],[x,-1.436,d*z],.276,.24,0x405e4e,M.rock,6);
          strut(m,[x,-1.886,d*z],[x-s*1.441,-.323,d*z],.122,oak,M.wood);
        }
      }
      m.box(0,-.337,d*s*.919,w*1.996,.381,.269,oak,M.wood);
      if(near)for(let i=-1;i<=1;i++){
        const x=s*w*.947;
        m.box(x,.512,d*.886*i,.136,1.164,.147,ivory,M.wood);
        m.box(x,1.048,d*.886*i,.191,.144,.192,bronze,M.metal);
      }
      if(near){
        m.box(s*w*.947,1.038,0,.136,.099,d*1.787,ivory,M.wood);
        m.box(s*w*.947,.576,0,.071,.068,d*1.775,oak,M.wood);
      }
    }
    m.ladder(0,d+.169,-2.564,.056,steel);
    if(near)for(let i=-2;i<=2;i++){
      const z=d-.268*(i+3);
      m.quad([-w,.006,z],[w,.006,z],[w,.006,z-.023],[-w,.006,z-.023],oak,M.wood);
    }
  }

  function recliner(m,c){
    const w=.399,f=.951,b=-.243;
    m.box(0,.309,.349,.854,.123,1.237,ivory,M.fabric);
    m.quad([-w,.356,b],[w,.356,b],[w,.857,-.863],[-w,.857,-.863],ivory,M.fabric);
    m.quad([-w,.689,-.631],[w,.689,-.631],[w,.818,-.786],[-w,.818,-.786],c,M.fabric);
    for(const s of both){
      const x=s*w;
      strut(m,[x,.211,f],[x,.211,b],.043,oak,M.wood);
      strut(m,[x,.211,b],[x,.868,-.871],.057,oak,M.wood);
      for(const z of [-.289,.746])strut(m,[x,.018,z],[x,.261,z],.05,oak,M.wood);
    }
  }

  function bungalow(m,q,r,h,near){
    const a=m.at(0,1.456,0);
    const units=r<21?2:r<34?3:4;
    const span=r*1.362/units;
    a.box(0,-.221,-.409*r,span*(units-.794),.388,1.881,0xb9986c,M.wood);
    for(const s of both){
      const p=a.at(s*span*.497*(units-1),0,-.41*r);
      p.turn([[-4.718,.393,oak],[-.117,.343,oak],[.451,.481,clay],[.556,.528,ivory]],7,M.wood);
      palm(p,min(8.352,r*.442),q);
    }
    for(let i=0;i<units;i++){
      const x=span*(i-(units-1)*.5);
      const len=min(8.832,r*q(.427,.501));
      const platform=a.at(x,0,len-.381*r);
      const w=min(span*.324,4.629),d=min(len*.501,w*1.166);
      deck(platform,q,span*.451,len,near);
      const p=platform.at(0,0,-.289*len,q(-.049,.049));
      const y=min(3.491,max(2.461,h*.288))*q(.932,1.047);
      const cap=min(w*q(.811,1.218),4.208);
      p.box(0,y*.5,0,w*1.876,y,1.943*d,tint(0xa67246,q(.837,1.173)),M.wood);
      const glass=q()<.49?0x1d515e:0x295771;
      const trim=q()<.55?sea:0xa05d43;
      for(const s of both){
        const z=s*d*.976;
        face(p,0,.469*y,z,1.327*w,.796*y,glass,M.glass);
        face(p,0,.478*y,z+.017,.136,.87*y,ivory,M.wood);
        p.box(s*w*.692,.521*y,d,.167,1.086*y,.166,ivory,M.wood);
        p.box(s*w*1.012,y*.518,d*1.192,.153,y*1.089,.153,oak,M.wood);
        face(p,w*s*.618,y*.719,d+.114,.191,.287,lamp,M.light);
        face(p,s*w*.362,.472*y,d*.987,.089,.816*y,oak,M.wood);
        const l=p.at(s*w*.942,0,0,s*PI*.5);
        face(l,0,.531*y,.025,d*1.162,y*.717,glass,M.glass);
        if(near){
          for(let k=0;k<6;k++){
            const x=(.485+.027*k)*w*s;
            face(p,x,y*.476,d+.029+(k%2)*.021,w*.032,.764*y,k%2?ivory:0xddc49b,M.fabric);
            l.box(0,y*(.216+k*.132),.078,d*1.232,.105,.197,oak,M.wood);
          }
          const x=w*.843*s;
          p.box(x,.449*y,d,.227*w,.716*y,.142,trim,M.wood);
          for(let k=0;k<7;k++)face(p,x,y*(.145+.098*k),d+.084,.19*w,.081,oak,M.wood);
          strut(p,[w*1.012*s,y*.666,d*1.192],[w*.611*s,y*.988,d*1.192],.081,oak,M.wood);
        }
      }
      p.box(0,.138,d+.169,w*1.491,.269,.573,0xcba571,M.wood);
      p.box(0,.91*y,d+.035,1.916*w,.21,.157,ivory,M.wood);
      const eave=choice(q,[0xb88441,0xccac67,0xb5774a]);
      const layer=(level,depth,width,first)=>{
        const lift=cap*first;
        return [[-width,level+lift,-depth],[width,level+lift,-depth],[width,level+lift,depth],[-width,level+lift,depth]];
      };
      const a0=layer(y-0.146,d*1.393,w*1.267,0),a1=layer(y,d*1.287,w*1.203,.107);
      const a2=layer(y,d*.071,w*(i%2?.334:.082),1);
      for(let j=0;j<4;j++){
        const l=(j+1)%4;
        p.quad(a0[j],a1[j],a1[l],a0[l],tint(eave,.711),M.wood);
        p.quad(a1[j],a2[j],a2[l],a1[l],j%2?eave:tint(eave,.9),M.wood);
        if(near){
          strut(p,a1[j],a2[j],.083,ivory,M.wood);
          const edge=(u,k)=>{
            const v=1-u,b=a1[k],t=a2[k];
            return [b[0]*v+t[0]*u,b[1]*v+t[1]*u+.052,b[2]*v+t[2]*u];
          };
          for(let k=1;k<=6;k++){
            const u=k/7;
            p.quad(edge(u,j),edge(u,l),edge(u+.029,l),edge(u+.029,j),tint(eave,.636),M.wood);
          }
          for(let k=0;k<10;k++){
            const u=k/10,v=1-u;
            const a=a0[j],b=a0[l];
            p.tri([a[0]*v+b[0]*u,y-.139,a[2]*v+b[2]*u],
              [a[0]*(v-.088)+b[0]*(u+.088),y-.139,a[2]*(v-.088)+b[2]*(u+.088)],
              [a[0]*(v-.043)+b[0]*(u+.043),y-q(.207,.467),a[2]*(v-.043)+b[2]*(u+.043)],eave,M.wood);
          }
        }
      }
      p.quad(a2[0],a2[3],a2[2],a2[1],eave,M.wood);
      if(near){
        for(const s of both)recliner(p.at(s*w*.551,0,d+1.727,-s*.128),trim);
        p.turn([[.019,.303,oak,0,d+1.124],[.462,.183,oak,0,d+1.124],
          [.518,.429,ivory,0,d+1.124],[.604,.428,ivory,0,d+1.124]],8,M.wood);
        if(i%2===0)parasol(p.at(-.962*w,0,d+2.057),q,2.38,trim);
        lantern(platform.at(.387*span,0,len-.418),1.811,lamp);
      }
    }
  }

  // The cradle follows the narrower sections of the keel. Thwarts sit
  // just below the gunwale and support a mast and spreaders on rigged hulls.
  function tender(m,q,w,c,near){
    const beam=min(1.122,w*.351);
    const stations=[[-1,.029,.22],[-.79,.602,.11],[-.342,.949,.03],
      [.046,1,0],[.574,.831,.05],[.867,.511,.13],[1,.027,.29]];
    const edge=(x,b,z,f,dy)=>[w*x,dy+z,beam*b*f];
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      for(const s of both){
        const k=(f,y)=>edge(...a,s*f,y);
        const l=(f,y)=>edge(...b,s*f,y);
        m.quad(k(.142,.347),l(.142,.347),l(.797,.616),k(.797,.616),iron,M.paint);
        m.quad(k(.797,.616),l(.797,.616),l(.976,.953),k(.976,.953),c,M.paint);
        m.quad(k(.976,.953),l(.976,.953),l(1,1.043),k(1,1.043),ivory,M.paint);
        m.quad(k(1,1.043),l(1,1.043),l(1.013,1.127),k(1.013,1.127),oak,M.wood);
        m.quad(k(1.013,1.127),l(1.013,1.127),l(.839,1.127),k(.839,1.127),ivory,M.wood);
        m.quad(k(.839,1.127),l(.839,1.127),l(.467,.639),k(.467,.639),0xc6986e,M.wood);
      }
      m.quad(edge(...a,.467,.639),edge(...a,-.467,.639),
        edge(...b,-.467,.639),edge(...b,.467,.639),0x926447,M.wood);
    }
    for(const s of both){
      const x=w*.489*s;
      m.box(x,.146,0,.207,.28,beam*2.347,oak,M.wood);
      m.box(x,.277,0,.196,.181,beam*1.082,oak,M.wood);
      for(const z of both)strut(m,[x,.211,z*beam*1.029],[x,.678,z*beam*.619],.113,oak,M.wood);
      m.box(x*.776,.977,0,.288,.089,beam*1.457,ivory,M.wood);
      if(near){
        strut(m,[s*w*.846,1.21,0],[s*w*.846,1.369,0],.061,steel);
        m.box(s*w*.846,1.356,0,.238,.052,.054,steel,M.metal);
      }
    }
    m.box(0,.965,0,.377,.094,beam*1.536,oak,M.wood);
    if(near){
      const d=q(.12,.247);
      for(const s of both){
        strut(m,[-w*.622,1.012,s*d],[w*.726,1.067,s*d],.039,oak,M.wood);
        m.box(-w*.584,1.061,s*d,w*.367,.049,.153,ivory,M.wood);
      }
    }
  }

  // Sail lofts have full-height sliding doors and a hoisting rail. Spars
  // and alternate sail cuts are visible between the sheds.
  function loft(m,q,r,h,near){
    const a=apron(m,r,near,1.659,true);
    const w=r*.274,d=.212*r,y=min(8.81,max(3.84,h*.387));
    const signal=choice(q,[sea,red,0x2862a3,0xf28639]);
    const p=a.at(-r*.291,0,-.116*r);
    p.box(0,.5*y,0,w*2,y,2*d,ivory,M.wood);
    gable(p,w*1.08,d*1.116,y,w*.573,signal,white,M.wood);
    const open=q(.026,.397)*w;
    face(p,0,.416*y,d+.033,w*1.401,.839*y,ink,M.metal);
    for(const s of both){
      const b=p.at(s*(w*.313+open),0,d+.071);
      b.box(0,y*.418,0,w*.621,y*.833,.121,signal,M.wood);
      for(let j=-2;j<=2;j++)face(b,j*w*.119,.413*y,.073,.042,.797*y,tint(signal,.571),M.wood);
      for(const u of [.131,.778])face(b,0,y*u,.092,w*.619,.118,white,M.wood);
      b.quad([-w*.264*s,.117*y,.104],[-w*.264*s,.117*y+.146,.104],
        [w*.264*s,.787*y+.146,.104],[w*.264*s,.787*y,.104],ivory,M.wood);
      b.box(-s*w*.239,y*.363,.169,.107,.416,.082,iron,M.metal);
      for(let j=-1;j<=1;j++){
        const u=p.at(s*w,0,j*.57*d,s*PI*.5);
        face(u,0,.543*y,.018,d*.502,y*.547,steel,M.paint);
        face(u,0,.543*y,.035,d*.462,y*.489,blue,M.glass);
        face(u,0,.543*y,.051,.081,y*.496,white,M.paint);
        face(u,0,.553*y,.059,d*.461,.105,white,M.paint);
      }
      strut(p,[w*1.079*s,y,d*1.117],[0,y+w*.574,d*1.117],.101,signal,M.wood);
      strut(p,[w*.836*s,.097,d+.143],[w*.836*s,y*.96,d+.143],.113,oak,M.wood);
    }
    p.box(0,.893*y,d+.169,w*1.916,.263,.293,iron,M.metal);
    face(p,0,y+.151*w,d*1.12,.673*w,.192*w,blue,M.glass);
    for(let j=-1;j<=1;j++)face(p,j*w*.168,y+.151*w,d*1.12+.023,.098,.197*w,ivory,M.wood);
    if(near){
      p.box(0,y+w*.34,d*1.117,.212,.211,2.638,steel,M.metal);
      strut(p,[0,y+w*.319,d*1.117+1.147],[0,.593*y,d*1.117+1.147],.051,iron);
      p.box(0,.597*y,d*1.117+1.147,.252,.375,.264,gold,M.paint);
      for(const s of both){
        const t=p.at(s*.891*w,0,d+.173);
        t.box(0,y*.701,.117,.354,.539,.262,iron,M.metal);
        face(t,0,.711*y,.256,.269,.352,lamp,M.light);
      }
    }
    const n=near?2:3;
    for(let j=0;j<n;j++){
      const b=a.at(r*(.198+.121*j),0,r*(.129-.228*j),q(-.193,.267));
      const length=min(4.981,r*.203);
      const y=min(q(.613,1.004)*h+2.1,length*4.381),s=min(length*.976,y*.281);
      tender(b,q,length,j?sea:signal,false);
      const t=b.at(-.197*length,1.035,0);
      strut(t,[0,-.397,0],[0,y,0],.094,ivory);
      strut(t,[0,y*.141,0],[s,y*.094,0],.073,steel);
      strut(t,[0,y*.936,0],[-.754*length,.219,0],.032,iron);
      strut(t,[0,y*.936,0],[1.11*length,.174,0],.032,iron);
      const middle=tint(signal,1.209);
      const tail=[.082,.153*y,0],tip=[.082,.952*y,0],bow=[s*.671,.423*y,.231],end=[s,.102*y,0];
      const belly=[s*.354,.378*y,.376];
      t.tri(tail,belly,tip,white,M.fabric);
      t.tri(tip,belly,bow,j?white:0xe6f0fb,M.fabric);
      t.tri(bow,belly,end,ivory,M.fabric);
      t.tri(end,belly,tail,j?middle:0xe2e5ec,M.fabric);
      t.tri([-.083,y*.199,0],[-s*.547,y*.132,0],[-.083,y*.829,0],j?ivory:signal,M.fabric);
      t.tri([0,y,0],[1.61,y-.136,0],[0,y-.56,0],signal,M.flag);
    }
    for(const s of both){
      const at=a.at(s*.334*r,0,r*.364,q(-.121,.141));
      tender(at,q,min(.236*r,4.681),s>0?signal:0x17648c,near);
    }
    if(near)lantern(a.at(.027*r,0,.467*r),3.41,lamp);
  }

  // Low outer islets frame the horizon without blocking the gaps to sea.
  function spit(m,q,r,h,warm){
    const green=warm?0x628741:0x426746;
    const c=warm?0xeacea3:0x827974;
    const top=min(warm?2.611:6.37,h*.238);
    const ridge=Array.from({length:24},(_,i)=>{
      const a=i*TAU/24,w=r*q(.821,.981);
      return [cos(a)*w,sin(a)*w*.563,q(.8,1.12)];
    });
    const band=(y,t,col)=>ridge.map(([x,z,f])=>[x*t,y*f,z*t,tint(col,f)]);
    const cap=band(top,.673,green);
    m.skin([band(-3,.886,iron),band(-.51,1.016,tint(c,.41)),band(.034,1.011,tint(c,.819)),
      band(.13,.974,c),band(top*.45,.859,c),band(top*.89,.72,warm?c:0x5d6e58),cap],warm?M.sand:M.rock);
    m.cap(cap,[0,top,0,green],48);
    for(let i=0;i<8;i++){
      const x=r*(i-3.5)*.154,z=r*q(-.182,.169);
      const y=min(h,r*.41)*q(.387,1.079);
      const a=m.at(x,top*.883,z,q(-PI,PI));
      if(warm&&i%3===0)palm(a,y,q);
      else{
        const w=min(.227*r,.594*y);
        const leaf=tint(green,q(.73,1.264));
        if(i%3===1||r>33)atlas.clump(a,q,0,.233*y,0,w,.345*y,leaf,false);
        else atlas.coppice(a,q,y,w,leaf,false,2);
      }
      if(r<27){
        const t=q(-.138,.147);
        const b=m.at(x,.36*top,r*(.389-.258*Math.abs(x/r)),t);
        const size=q(.277,.684)*min(top,1.857);
        b.turn([[-.683*size,size,iron],[.05*size,1.083*size,c],
          [.512*size,.547*size,tint(c,1.169),.197*size]],6,M.rock,false);
      }
    }
  }

  function region(id,sky,count,build,quay,nearCount){
    atlas.panorama([id],{
      count,sky,
      far(m,q,r,h,i){build(m,q,r,h,i,false)},
      middle(m,q,r,d,world,k){
        if(q()>nearCount)return false;
        build(m,q,r,q(15,35)*k,Math.floor(d/26),true);
        world.quay(m,r*.862);
        return true;
      },
      quay(m,q,r,biome,i,lod,world){
        if(!quay||!quay.includes(biome))return false;
        if(biome==="marina"&&i%4===0)return false;
        if(biome==="stadium"&&i%4===1)return false;
        if(biome==="industrial"&&i%4===3)return false;
        const h=biome==="neon"?q(27,88):biome==="industrial"?q(17,29):q(9,18);
        build(m,q,r,h,i,true);
        world.quay(m,r*.956);
        return true;
      }
    });
  }
  region("marina",[26,39,8,3,22,19,23,32],36,
    (m,q,r,h,i,near)=>h<9||(!near&&i%4===3)?spit(m,q,r,h,true):barrio(m,q,r,h,near),
    ["marina"],.59);
  region("industrial",[28,63,27,42,30,51,13,35],27,dock,["industrial"],.901);
  region("neon",[106,79,132,96,164,151,108,69],36,skyline,["neon"],1);
  region("stadium",[3,13,6,0,5,0,1,0],30,
    (m,q,r,h,i,near)=>near||h>8?stand(m,q,r,near):spit(m,q,r,h,false),
    ["stadium"],.58);
  region("pearl",[0,16,24,7,12,0,0,1],29,
    (m,q,r,h,i,near)=>h<9||i%3===0?spit(m,q,r,h,true):bungalow(m,q,r,h,near),
    ["marina"],.437);
  region("spinnaker",[4,0,3,0,0,0,16,5],30,
    (m,q,r,h,i,near)=>h<8||i%4===2?spit(m,q,r,h,false):loft(m,q,r,h,near),
    ["marina"],.481);
  atlas.waterfront={apron,gable,parasol,lantern,barrio,dock,skyline,spit};
  atlas.ecology(["marina","industrial","neon","stadium","pearl","spinnaker"],{});
})();
