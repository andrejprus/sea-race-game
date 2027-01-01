(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,both,face,ledge,ashlar,tile,brick,rubble,turf,stucco,adult,seat,light,relief,crown,sprays}=k.shore;
  const {cos,sin,abs,PI}=Math;
  const red=0xc72d19,lacquer=0x9d1c15,umber=0x592621,clay=0xc8582f,plaster=0xffecd0;
  const jade=0x126756,brass=0xffbc39,gilt=0xffdd76,shadow=0x30202a;
  const steel=0x435268,cream=0xfff9e9,glass=0x275474,marine=0x182f48,oxide=0xd8381d;
  const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*TAU/n,i));
  const beam=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.metal,n=6)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  function pebble(m,x,y,z,w,h,d,c,mat=stucco,n=6) {
    const row=(v,r,t)=>[y+h*v,w*r,tint(c,t),x,z,d/w];
    m.turn([row(-.96,.29,.61),row(-.46,.92,.88),row(.34,1,1),row(.94,.43,1.08)],n,mat);
  }
  function line(m,path,r,c,mat=M.paint,n=5){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      m.rod(a,b,r*(a[3]??1),r*(b[3]??1),c,mat,n);
    }
  }

  // Stone shisa sit on their haunches. The pair guard the path with
  // different expressions. The ceramic versions also mark the race.
  function mask(m,s,open,stone,reverse=false){
    const body=stone?0xcfad80:0xe75a27,hair=stone?0x9b6946:0x9f2917;
    const brow=stone?0xb8895a:brass,cheek=stone?0xe5ca9d:0xffc15a;
    const bead=(x,y,z,w,h,d,c,n=5)=>pebble(m,x*s,y*s,z*s,w*s,h*s,d*s,c,stucco,n);
    const tusk=(x,y,z,X,Y,Z,r,t,c)=>m.rod([x*s,y*s,z*s],[X*s,Y*s,Z*s],s*r,s*t,c,stucco,5);
    bead(0,0,0,1.77,1.61,reverse?1.12:1.55,body,9);
    const locks=stone?13:10;
    for(let i=0;i<locks;i++){
      const a=i*TAU/locks+.21,x=cos(a),y=sin(a);
      bead(1.63*x,1.46*y,-.16,.62,.56,.83,i%2?hair:tint(hair,1.15));
      if(stone)bead(1.71*x,1.54*y,.44,.28,.31,.23,brow);
      else tusk(1.52*x,1.38*y,-.19,2.52*x-.36*y,2.32*y+.36*x,-.39,.56,.046,brow);
    }
    for(const t of both){
      tusk(t*1.14,.94,.13,t*1.79,2.16,-.31,.68,.09,body);
      tusk(t*1.29,1.13,.53,t*1.73,1.92,.05,.32,.06,umber);
    }
    const expression=f=>{
      const eye=(x,y,z,w,h,d,c,n=5)=>pebble(f,x*s,y*s,z*s,w*s,h*s,d*s,c,stucco,n);
      const fang=(a,b,r,t,c)=>f.rod(a.map(v=>v*s),b.map(v=>v*s),r*s,t*s,c,stucco,5);
      const depth=reverse?.73:1;
      eye(0,open?-1.07:-.88,1.09*depth,1.16,open?.65:.47,.78,body,7);
      eye(0,-.85,1.62*depth,1.03,open?.54:.17,.42,shadow,7);
      if(open)eye(0,-1.14,1.88*depth,.56,.13,.26,0xbd5030);
      for(const t of both){
        eye(t*.69,.45,1.14*depth,.57,.53,.49,hair);
        eye(t*.68,.48,1.44*depth,.42,.42,.36,plaster,6);
        eye(t*.63,.47,1.71*depth,.234,.29,.22,shadow);
        if(stone)eye(t*.59,.571,1.914,.072,.089,.056,cream,4);
        fang([t*.11,.71,1.49*depth],[t*1.16,1.19,1.11*depth],.176,.298,brow);
        eye(t*.53,-.34,1.62*depth,.61,.41,.49,cheek);
        if(open)fang([t*.75,-.53,1.98*depth],[t*.59,-1.13,2.03*depth],.166,.021,cream);
      }
      eye(0,-.033,1.99*depth,.48,.28,.34,shadow,7);
    };
    expression(m);
    if(reverse)expression(m.at(0,0,0,PI));
  }
  function shisa(m,s,open,stone=true){
    const fur=stone?0xb48b62:0xd94519,edge=stone?0xd4b485:0xff9634;
    const bead=(x,y,z,w,h,d,c,n=6)=>pebble(m,x*s,y*s,z*s,w*s,h*s,d*s,c,stucco,n);
    bead(0,1.67,-.51,1.42,1.67,1.71,fur,8);
    bead(0,2.19,.46,1.21,1.47,1.04,edge,7);
    const tail=[[0,1.24,-1.54,1.1],[.46,1.69,-2.36],[.81,2.66,-2.65,.91],
      [.56,3.54,-2.45,1.33],[-.43,3.79,-2.32,1.11],[-.72,3.28,-2.29,.87],[0,2.96,-2.34,.31]];
    line(m,tail.map(([x,y,z,r])=>[x*s,y*s,z*s,r]),.39*s,fur,stucco);
    for(const t of both){
      bead(t*1.04,1.09,-.86,.75,1.02,1.03,edge);
      m.rod([t*.93*s,.33*s,1.09*s],[t*.82*s,2.42*s,.49*s],.38*s,.54*s,fur,stucco,7);
      bead(t*.93,.34,1.35,.61,.39,.86,edge);
      if(stone)for(const d of [-1,0,1])bead(t*.93+.31*d,.24,1.93,.178,.207,.28,0xeee0bf,4);
    }
    mask(m.at(0,3.91*s,.59*s),s,open,stone);
  }
  function lionHead(m){
    m.turn([[0,2.29,umber],[.36,2.63,brass],[.63,2.54,red],[1.87,1.9,lacquer]],9,M.paint);
    mask(m.at(0,4.27,0),1.81,true,false,true);
  }
  function roofLion(m){
    m.box(0,.39,0,7.99,.77,5.93,lacquer,M.wood);
    for(let i=-5;i<=5;i++)beam(m,[i*.743,.82,-2.96],[i*.743,.82,2.96],.35,i%2?clay:plaster,stucco);
    m.box(0,1.06,0,6,.47,5.89,plaster,stucco);
    shisa(m.at(0,1.27,0),1.26,true,false);
  }

  // Wind-cut limestone with a tide notch, a ragged wash of fallen
  // blocks and a flatter sunlit surface. The castle has battered walls.
  function limestone(m,q,world,w,d,h,bend,castle=false){
    const n=castle?52:30,phase=q(0,TAU);
    const table=ring(n,a=>{
      const corner=u=>castle?Math.sign(u)*Math.pow(abs(u),.751):u;
      const v=.93+.026*sin(3*a+phase)+.013*sin(9*a)+q(-.022,.021);
      return [corner(cos(a)),corner(sin(a)),v,q(.78,1.09),q(-.071,.085)];
    });
    const row=(y,r,c,rough=1)=>table.map(([u,v,f,shade,slip])=>{
      const s=r+(f-.93)*rough;
      const x=u*w*s,z=d*(s*v+bend*u*u),dist=Math.hypot(x,z);
      const clip=Math.min(1,(castle?21.37:15.36)/dist);
      return [x*clip,y+h*slip*rough,z*clip,tint(c,shade)];
    });
    const bottom=row(.32,.913,0x978564),lip=row(h*.35,.904,0xc3a77b);
    const crest=row(h*.92,.855,castle?0x988875:0xd8bd92,.46);
    const flat=row(h,.817,castle?0xe4ccaa:0x859d46,0);
    m.skin([row(-3,.944,0x4c4946),row(-.34,.95,0x6a665b),bottom,
      row(h*.28,.876,0x7e7660),lip],rubble,false);
    m.skin([lip,crest,row(h*.945,.876,0xead7b4,.3),flat],castle?ashlar:rubble,false);
    m.cap(flat,[0,h,0,castle?0xf9e4cb:0x99a84a],castle?ashlar:turf);
    for(let j=0;j<n;j+=2){
      const [x,,z]=bottom[j];
      world.circle(m.at(x*.91,0,z*.91),Math.min(w*.17,2.63));
      if(j%6===0)continue;
      const b=m.at(x*.958,-.13,z*.963,q(0,TAU)),r=q(.49,1.24),s=q(.47,.98)*h*.64;
      b.turn([[-1.95,r,0x4c4a3c],[.36*s,r*1.12,0x907451],[.82*s,.94*r,0xc8ab82,.2,0,.79],
        [s,.59*r,0xe6ca96,.22,0,.74]],6,rubble,false);
    }
    return m.at(0,h,0);
  }

  // The roof is sampled across two hips. Its corners lift independently
  // of the concave pitch, with pale plaster ribs laid over the clay tiles.
  function ryukyuRoof(m,w,d,h,cut,royal=false){
    const ridge=w-cut;
    for(let side=0;side<4;side++){
      const f=m.at(0,0,0,side*PI/2),end=side%2;
      const width=end?d:w,depth=end?w:d,waist=end?.082:ridge,back=end?ridge:.087;
      const at=(u,t,y=0)=>[u*(width+(waist-width)*t),
        y+h*(t*(.695+.305*t)+.243*u**4*(1-t)**2),depth+(back-depth)*t];
      const count=Math.ceil(width*(royal?(side?1.77:3.13):1.31)),steps=royal?4:3;
      for(let i=0;i<count;i++){
        const a=i*2/count-1,b=(i+1)*2/count-1;
        const tone=i%3?clay:0xdb6b38;
        f.quad(at(a,0,-.57),at(b,0,-.57),at(b,0,-.24),at(a,0,-.24),umber,M.wood);
        f.quad(at(a,0,-.24),at(b,0,-.24),at(b,0),at(a,0),plaster,stucco);
        f.quad(at(a,0,-.57),at(a,.59,-.76),at(b,.59,-.76),at(b,0,-.57),0x6c2919,M.wood);
        for(let l=0;l<steps;l++){
          const u=l/steps,v=(l+1)/steps;
          f.quad(at(a,u),at(b,u),at(b,v),at(a,v),tone,tile);
          if(royal){
            const r=.194*(b-a);
            f.quad(at(a,u),at(a+r,u,.099),at(a+r,v,.099),at(a,v),0xffd5a4,stucco);
            f.quad(at(a+r,u,.099),at(a+2*r,u),at(a+2*r,v),at(a+r,v,.099),0xffe6c6,stucco);
          }
        }
        if(royal&&i%2===0)beam(f,at(a,0,-.46),at(a,.37,-.68),.086,red,M.wood,4);
      }
      for(let i=0;i<steps;i++){
        const p=at(1,i/steps,.09),r=at(1,(i+1)/steps,.09);
        beam(f,p,r,royal?.22:.16,plaster,stucco,6);
        if(royal)beam(f,[p[0],p[1]+.17,p[2]],[r[0],r[1]+.17,r[2]],.115,clay,stucco);
      }
    }
    m.box(0,h+.127,0,ridge*2+.72,.48,.63,plaster,stucco);
    beam(m,[-ridge-.59,h+.45,0],[ridge+.59,h+.45,0],.212,lacquer,stucco,7);
    if(royal&&h>4)for(const s of both){
      const f=m.at(s*ridge,h+.24,0,s*PI/2);
      dragon(f,1.1,0x366257,brass);
    }
  }
  function dragon(m,s,hide,trim){
    const path=[[-1.46,.35,.1,.79],[-.73,.79,-.08,.96],[-.21,1.61,.12,1.13],[.34,1.95,.08,1.08],[.65,1.83,.07,.87]];
    for(let j=0;j<path.length;j++){
      const [z,y,x,r]=path[j];
      pebble(m,s*x,s*y,s*z,.39*r*s,.49*r*s,.69*r*s,hide,stucco);
      if(j<3)m.rod([s*x,s*y,s*z],[s*x,(y+.79)*s,(z-.46)*s],s*.21,s*.016,trim,stucco);
    }
    for(const t of both){
      m.rod([t*.22*s,2.11*s,.14*s],[t*.46*s,2.87*s,-.62*s],.149*s,.032*s,trim,stucco);
      pebble(m,t*.39*s,2.12*s,.46*s,.159*s,.172*s,.182*s,gilt);
      pebble(m,t*.426*s,2.153*s,.57*s,.092*s,.084*s,.084*s,shadow,stucco,4);
      m.rod([t*.234*s,1.67*s,1.02*s],[t*.201*s,1.31*s,1.03*s],.087*s,.022*s,plaster,stucco);
    }
    pebble(m,0,1.37*s,.77*s,.31*s,.14*s,.56*s,trim);
  }

  // Karahafu: a bow-shaped front blends into a plain triangular back.
  // Three raised bands keep the profile legible from below the seawall.
  function karahafu(m){
    const curve=(x,z,v=0)=>{
      const bow=.47+.49*cos(x*PI)+.17*abs(x)**5,peak=1-abs(x);
      return [x*6.37,3.98*(bow+(peak-bow)*z)+v+.63*z,-4.76*z];
    };
    for(let i=0;i<32;i++){
      const u=i/16-1,v=(i+1)/16-1;
      const strip=(a,b,c)=>m.quad(curve(u,0,a),curve(v,0,a),curve(v,0,b),curve(u,0,b),c,M.paint);
      strip(-1.04,-.73,jade);
      strip(-.73,-.51,brass);
      strip(-.51,-.08,red);
      strip(-.08,.12,cream);
      m.quad([6.37*u,-.82,-.21],[6.37*v,-.82,-.21],curve(v,0,-.96),curve(u,0,-.96),lacquer,M.wood);
      for(let j=0;j<3;j++){
        m.quad(curve(u,j/3,.12),curve(v,j/3,.12),curve(v,(j+1)/3,.12),curve(u,(j+1)/3,.12),clay,tile);
        beam(m,curve(u,j/3,.126),curve(u,(j+1)/3,.126),.066,plaster,stucco,4);
      }
      const p=curve(u,0,-.29);
      m.rod(p,[p[0],p[1],.13],.083,.113,gilt,M.metal,6,true);
    }
    m.box(0,-.63,-1.75,12.61,.35,3.94,red,M.wood);
    ledge(m,0,-.91,-.44,12.62,.21,.76,jade);
    ledge(m,0,-.69,-.38,12.71,.123,.87,gilt);
    for(const s of both){
      const frieze=[];
      for(let j=0;j<12;j++){
        const t=j/11;
        frieze.push([s*(.55+4.69*t),-.28+1.48*(1-t)**2+.245*sin(t*3*PI),.103,.99-.61*t]);
      }
      line(m,frieze,.183,brass);
      for(let j=0;j<5;j++){
        const a=j*TAU/5;
        pebble(m,s*1.03+.292*sin(a),.25+.3*cos(a),.38,.17,.184,.12,0xffd18c,M.paint,4);
      }
      pebble(m,s*1.03,.25,.49,.21,.21,.13,jade,M.paint);
    }
    dragon(m.at(0,3.61,.028),.778,0x29716a,gilt);
    m.rod([0,2.01,-.21],[0,2.01,.22],.64,.681,brass,M.metal,12,true);
    m.rod([0,2.01,.22],[0,2.01,.24],.53,.53,jade,M.paint,12,true);
    for(let j=0;j<3;j++){
      const f=TAU*j/3;
      pebble(m,.27*cos(f),2.01+.27*sin(f),.29,.19,.19,.083,gilt,M.metal,5);
    }
  }

  function lantern(m,world,phase){
    const f=world.move(m,t=>[0,0,0,0,.076*cos(1.63*t+phase),.158*sin(1.96*t+phase)]);
    post(f,0,0,-.58,0,.047,shadow);
    f.turn([[-2.06,.22,umber],[-1.95,.32,brass],[-1.73,.54,0xe64219],
      [-1.22,.593,0xff8928],[-.81,.51,0xff6224],[-.56,.26,brass],[-.46,.21,umber]],10,M.paint);
    for(const y of [-1.78,-1.31,-.85]){
      const r=y===-1.31?.604:.554;
      f.turn([[y,r,lacquer],[y+.064,r,brass]],10,M.light,true,false);
    }
    f.rod([0,-2.61,0],[0,-2.04,0],.106,.051,brass,M.fabric,6);
  }

  function palaceLevel(m,w,d,h,upper){
    m.box(0,.5*h,0,2*w,h,d*2,upper?0xc22515:lacquer,M.wood);
    m.box(0,h+.84,0,2*w-.071,1.88,d*2-.074,umber,M.wood);
    for(let j=0;j<4;j++){
      const axis=j%2,count=axis?5:9,r=axis?d:w,z=(axis?w:d)+.016;
      const p=m.at(0,0,0,j*PI/2),step=2*r/count;
      ledge(p,0,.245,z,2*r,.32,.334,0x701916,M.wood);
      for(let i=0;i<count;i++){
        const x=-r+(i+.5)*step,door=!upper&&!j&&abs(x)<3.54;
        const height=door?h-1.15:h-1.96,y=door?height/2+.24:height/2+.78;
        ledge(p,x,y,z,step-.23,height+.12,.091,umber,M.wood);
        face(p,x,y,z+.1,step-.51,height-.23,door?0x4c2020:0x331e24);
        for(let l=-2;l<=2;l++)face(p,x+l*(step-.5)*.177,y,z+.116,.089,height-.22,l%2?red:0xe74625,M.wood);
        for(const v of [-1,0,1])face(p,x,y+v*height*.264,z+.125,step-.42,.083,red,M.wood);
        ledge(p,x,y-.5*height,z+.118,step-.28,.121,.113,door?brass:0xed4626);
        if(door){
          ledge(p,x,.69,z+.26,step-.51,.74,.091,lacquer,M.wood);
          for(const s of both)pebble(p,x+s*.16,1.77,z+.23,.093,.117,.081,gilt,M.metal,5);
        }
        const col=p.at(x-step*.5,0,z+.326);
        col.turn([[-.17,.23,umber],[.19,.28,plaster],[.36,.196,brass],
          [h-.53,.183,red],[h-.47,.206,brass],[h-.34,.226,0xed3c1a]],7,M.paint,false);
        col.box(0,h-.388,0,.58,.21,.72,jade,M.wood);
        col.box(0,h-.22,0,.83,.143,.88,red,M.wood);
        face(p,x,h-.66,z+.065,step-.29,.38,jade,M.paint);
        for(const s of [-1,0,1])face(p,x+s*.25*step,h-.66,z+.086,.32,.161,gilt);
      }
      ledge(p,0,h-.24,z+.49,r*2+.73,.263,.29,red,M.wood);
      ledge(p,0,h-.42,z+.49,r*2+.75,.11,.31,brass);
    }
  }

  // A low fan palm, with split leaf margins bending under their own weight.
  function cycad(m,q,h){
    const w=h*.039;
    m.turn([[-.38,w*1.26,0x5c4230],[h*.67,w,0x815e3e,.27],
      [h*.74,w*1.63,0x704932,.34]],7,M.wood);
    for(let j=0;j<16;j++){
      const f=m.at(.34,h*.73,0,j*2.39),t=j/16,L=h*q(.31,.463);
      const c=tint(mix(0x9cae31,0x19542b,t),q(.82,1.15));
      const p=(u,v)=>[v*L,L*(u*(1.71-1.13*t)-1.12*u*u-.51*abs(v)),L*u*(.66+t*.35)];
      for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5,side=.22*sin((a+.09)*PI);
        for(const s of both){
          f.quad(p(a,0),p(b,0),p(b+.068,s*side*.41),p(a+.11,s*side),s>0?c:tint(c,.83),50);
        }
      }
    }
  }
  function shuri(m,q,world){
    const p=limestone(m,q,world,20.56,17.87,3.33,-.031,true);
    const base=p.at(0,0,-2.46);
    base.box(0,.79,0,27.56,1.74,16.09,0xb7a388,ashlar);
    base.box(0,1.71,0,27.98,.32,16.44,plaster,ashlar);
    const hall=base.at(0,1.87,0);
    palaceLevel(hall,12.4,6.12,5.48,false);
    ryukyuRoof(hall.at(0,5.88,0),15.2,8.85,3.06,6.57,true);
    palaceLevel(hall.at(0,6.69,0),10.99,5.52,4.59,true);
    ryukyuRoof(hall.at(0,11.67,0),14.16,8.21,5.02,6.43,true);
    karahafu(hall.at(0,6.22,10.36));
    for(let j=0;j<11;j++){
      const y=(j+1)*1.87/11;
      base.box(0,.5*y,12.76-.419*j,8.33,y,.426,j%2?0xd4b992:0xe6cfb4,ashlar);
    }
    for(let j=-5;j<=5;j++){
      const d=j===0?2.16:.81;
      p.box(0,.018,10.93+j*.571,d,.033,.571,j?clay:0xc83616,tile);
    }
    for(const t of both){
      for(let j=0;j<9;j++){
        const f=hall.at(t*(4.41+j*1.163),0,7.99);
        f.box(0,.49,0,.271,1.13,.307,0xd1bb93,ashlar);
        f.box(0,1.07,0,.398,.13,.43,plaster,ashlar);
        if(j%2===0)pebble(f,0,1.21,0,.142,.197,.16,0xdbbc8c);
      }
      for(const y of [.29,.88]){
        base.box(t*9.12,y+1.83,7.99,9.52,.144,.158,plaster,ashlar);
        beam(base,[t*4.11,y,13.07],[t*4.11,y+1.84,8.08],.143,plaster,stucco);
      }
      const stone=base.at(4.16*t,0,12.97);
      stone.box(0,.216,0,1.46,.44,1.49,0xab947c,ashlar);
      stone.turn([[.44,.68,plaster],[.66,.47,0xbb9671],[2.83,.41,0xe4c49c],[3,.53,plaster]],8,stucco);
      dragon(stone.at(0,2.83,.12,t*.27),.708,0xd0ab7c,plaster);
      const pillar=hall.at(t*4.24,0,9.45);
      base.box(t*4.24,.91,9.14,1.33,1.88,2.34,0xd1bb93,ashlar);
      pillar.turn([[0,.49,plaster],[.43,.511,0xceb08f],[.59,.377,brass],
        [4.76,.358,red],[5.3,.52,jade]],9,M.paint);
      const path=ring(31,(_,i)=>[.41*cos(.486*i),.71+i*.129,.41*sin(.486*i)]);
      line(pillar,path,.116,brass,M.metal,5);
      pillar.box(0,5.14,0,1.36,.23,1.29,brass,M.wood);
      for(const u of [0,1])lantern(hall.at(t*(2.37+u*6.68),u?5.362:5.19,u?7.63:9.51),world,t*.49+.21*u);
      const guard=p.at(8.16*t,0,8.69,-.167*t);
      guard.box(0,.32,0,5.71,.68,6.23,0xbc9874,ashlar);
      guard.box(0,.79,0,5.92,.29,6.48,plaster,ashlar);
      shisa(guard.at(0,.93,0),1.121,t>0);
      cycad(p.at(t*14.64,0,3.91),q,t<0?8.21:6.49);
      cycad(p.at(t*11.41,-.09,-10.51),q,t<0?10.67:8.73);
      for(let j=0;j<3;j++){
        const f=p.at(t*(12.42+.7*j),0,7.52-j*1.46);
        crown(f,q,0,.52,0,1.27,.91,j===1?0x69932c:0x397838,6);
        sprays(f,0,.52,0,1.26,.94,0x85a431,7);
      }
    }
    adult(p.at(-3.21,0,12.49,2.84),1.73,0x207e89,marine,1);
    adult(p.at(-2.51,0,12.27,2.98),1.64,0xede7df,0x6a483d,-1);
  }

  // Fan corals grow on one side of the channel. The raised shelves
  // exaggerate the reef silhouette for the low water-level camera.
  function fireCoral(m,q,s,n){
    const base=0xb43220,edge=0xffd69f;
    const axis=t=>[.32*s*sin(4*t),s*t,.18*s*t];
    for(let i=0;i<5;i++)m.rod(axis(i/5-.17),axis((i+1)/5-.17),s*(.22-.037*i),s*(.18-.037*i),base,stucco,6);
    for(let j=0;j<n;j++){
      const t=.22+.584*j/n;
      const f=m.at(...axis(t),j*2.39),size=s*q(.46,.59)*(1-.34*t);
      const poly=ring(12,a=>[cos(a),sin(a),q(.79,1.16),q(-.064,.05)]);
      const row=(y,r,c)=>poly.map(([x,z,k,l])=>
        [x*k*r*size,(y+l*r+x*.07)*size,(z*k*.69+.43)*r*size,tint(c,.995+l*2)]);
      const rim=row(.34,.96,edge);
      f.skin([row(-.11,.22,base),row(.144,.73,0xde331e),
        row(.256,1,0xfe6528),rim,row(.31,.77,0xff894a)],stucco);
      f.cap(row(.31,.77,0xff894a),[0,.217*size,.25*size,0xc83518],stucco);
    }
    for(let j=-3;j<=3;j++){
      const a=axis(.64),b=[s*.121*j,s*(.971-.031*j*j),s*q(.04,.31)];
      m.rod(a,b,s*.063,s*.029,clay,stucco,5);
      for(const d of both){
        const p=[b[0]+s*.081*d,b[1]+s*q(.084,.19),b[2]-.051*s];
        m.rod(b,p,s*.033,s*.022,0xff9659,stucco,4);
        m.rod(p,[p[0],p[1]+.063*s,p[2]],s*.022,s*.014,edge,stucco,4);
      }
    }
  }

  function seaArch(m,q,world){
    // Slabs at different inclinations leave an actual opening through
    // the cliff, with the darker bedding planes exposed underneath.
    const sections=[[-13,-1,6.6,1.9],[-11,-2,9.1,3.8],[-8,-2,10.47,5.08],
      [-5,-2,10.49,5.53],[-4,3.04,10.43,5.11],[-3,5.29,10.37,4.27],
      [-1,6.73,10.32,3.9],[1,6.59,10.38,3.23],[3.1,5.32,10.27,3.71],
      [4.1,2.77,10.12,3.48],[4.57,-1,9.6,3.07],[7,-2,8.35,2.66],[8.6,-1,5.11,1.42]];
    const slab=sections.map(([x,low,top,r])=>{
      const y=t=>low+t*(top-low);
      const pt=(t,s,c)=>[x+q(-.21,.23),y(t)+q(-.06,.06),s*r*q(.91,1.07)-2.89,tint(c,q(.83,1.08))];
      return [pt(0,0,0x443432),pt(.043,.73,0x6a5246),pt(.19,.89,0x876b57),pt(.293,1,0xbc9974),
        pt(.34,.89,0x81624e),pt(.52,.98,0xba9e80),pt(.67,1.06,0xceb492),pt(.74,.97,0xac8d6a),
        pt(.922,1.04,0xc9b389),pt(.991,.887,0x859c46),pt(1,0,0x8db348),pt(.97,-.89,0x69923a),
        pt(.83,-1,0xb9996e),pt(.59,-1.03,0xb69674),pt(.42,-.89,0x87664e),pt(.27,-1,0xc4a47b),
        pt(.12,-.86,0x867159),pt(.05,-.51,0x5d493f)];
    });
    m.skin(slab,M.rock,false);
    m.cap(slab[0],[-13.06,3.1,-2.89,0x8d755d],M.rock,true);
    m.cap(slab.at(-1),[8.68,2.17,-2.89,0x968673],M.rock);
    for(let i=1;i<=9;i++){
      const [x,,top,r]=sections[i];
      crown(m,q,x,top+.27,-2.81+r*.4,q(.85,1.63),q(.5,1.02),i%3?0x73982a:0x507f35,6);
    }
    cycad(m.at(-8.14,10.24,-4.59),q,6.17);
    for(const [x,z,r] of [[-8.5,-3,5],[6,-3,3],[7.65,4.52,2],[-7.46,6.41,2]])world.circle(m.at(x,0,z),r);
    fireCoral(m.at(7.65,-.29,4.52),q,6.48,4);
    fireCoral(m.at(-7.44,-.1,6.44,-.4),q,4.09,3);
  }

  function shureimon(m,q,world){
    const f=limestone(m,q,world,14.61,9.71,2.81,.087);
    f.box(0,.1,0,16.33,.25,6.73,0xe3c699,ashlar);
    for(const t of both){
      for(const inner of [0,1]){
        const a=f.at(t*(inner?3.13:6.68),.214,0);
        const h=inner?9.05:5.87;
        a.turn([[0,.74,0xc7b597],[.24,.68,plaster],[.53,.39,umber],
          [h-.66,.33,red],[h-.52,.4,gilt],[h,.49,red]],8,M.wood);
        for(const z of both){
          a.box(0,.73,z*.71,.41,1.53,.81,0xd4c19e,ashlar);
          beam(a,[0,.36,1.71*z],[0,2.31,.27*z],.221,plaster,stucco);
        }
        a.box(0,h-.19,0,1.13,.37,1.67,jade,M.wood);
      }
      lantern(f.at(t*4.86,5.28,1.15),world,t*.62);
      cycad(f.at(t*8.81,0,-1.56),q,8.5+t*1.08);
    }
    f.box(0,5.56,0,14.92,.52,1.12,red,M.wood);
    f.box(0,6.04,0,15.41,.4,1.29,brass,M.wood);
    f.box(0,8.73,0,8.56,.54,.97,red,M.wood);
    for(const s of both){
      const plaque=f.at(0,7.53,0,s>0?0:PI);
      ledge(plaque,0,0,.53,5.19,1.98,.11,brass);
      ledge(plaque,0,0,.64,4.94,1.73,.09,lacquer);
      for(let j=-1;j<=1;j++){
        plaque.rod([1.54*j,0,.73],[1.54*j,0,.87],.55,.55,gilt,M.metal,9,true);
        for(let l=0;l<3;l++)face(plaque,1.54*j,.26*l-.26,.889,.57,.093,jade);
      }
    }
    ryukyuRoof(f.at(0,6.54,0),8.56,2.51,1.26,2.34);
    ryukyuRoof(f.at(0,9.47,0),5.41,2.18,1.65,2.21);
    adult(f.at(.73,.24,.89,.6),1.73,0x318e99,marine,-1);
    fireCoral(m.at(-6.47,0,9.66),q,3.18,2);
  }

  function village(m,q,world){
    const f=limestone(m,q,world,14.62,11.43,2.13,-.147);
    const home=f.at(-1.61,0,-1.12,-.218);
    home.box(0,1.88,0,11.46,3.78,6.56,0xe3c498,stucco);
    home.box(0,.23,.49,12.41,.48,8.73,0x7d4a2d,M.wood);
    for(let i=0;i<4;i++){
      const wall=home.at(0,0,0,i*PI/2),n=i%2?3:6,z=i%2?5.76:3.31;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*1.83;
        ledge(wall,x,1.87,z,1.78,2.88,.07,0x804223,M.wood);
        face(wall,x,1.94,z+.086,1.53,2.46,j===2?shadow:0x354849);
        for(const s of [-1,0,1])face(wall,x+.42*s,1.94,z+.103,.058,2.46,0xca9b59);
        for(const y of [1.01,2.37,2.84])face(wall,x,y,z+.124,1.58,.064,0xc69458);
      }
    }
    for(let i=-3;i<=3;i++)post(home,i*1.91,4.31,.46,4.24,.124,0x67391d,M.wood);
    home.box(0,3.93,0,12.15,.42,8.87,0x68351e,M.wood);
    ryukyuRoof(home.at(0,4.46,0),7.04,5.21,2.97,4.16);
    shisa(home.at(0,7.94,0),.34,true,false);
    for(const t of both){
      const fenc=f.at(5.41*t,0,5.06,.21*t);
      fenc.box(0,.74,0,6.23,1.53,.73,0x89715c,rubble);
      for(let j=-3;j<=3;j++)pebble(fenc,j*.899,1.54,0,.51,q(.22,.41),.41,0xa48b71,M.rock,5);
      cycad(f.at(8.16*t,0,-3.38),q,t>0?9.11:8.21);
    }
    adult(f.at(1.11,0,5.83,-.249),1.72,0xfcc159,0x943a37,1);
    fireCoral(m.at(7.31,-.27,8.48),q,3.91,2);
  }

  function sabani(m,q,world){
    const boat=world.move(m.at(.37,0,4.77,1.277),
      t=>[.134*sin(.37*t),.028,.77*sin(.282*t),.039*cos(.41*t)],{length:9.55,beam:1.88,draft:.38});
    const hull=Array.from({length:15},(_,j)=>{
      const t=j/7-1,w=.049+.91*(1-t*t),y=.61+.73*t**4;
      const p=(u,v,c)=>[w*u,y+v,4.92*t,c];
      return [p(0,-1.16,umber),p(-.81,-.74,0x894627),p(-.99,-.17,0xd7813f),
        p(-1,0,plaster),p(-.81,0,0xb8773e),p(-.74,-.41,0x935026),
        p(.74,-.41,0x935026),p(.81,0,0xb8773e),p(1,0,plaster),p(.99,-.17,0xd7813f),p(.81,-.74,0x894627)];
    });
    boat.skin(hull,M.wood,false);
    for(let j=-2;j<=2;j++)boat.box(0,.58,j*1.28,1.7-j*j*.1,.139,.41,0xe6b369,M.wood);
    for(const z of [-2.49,-1.27]){
      adult(boat.at(0,.193,z),1.41,z<-2?cream:oxide,marine,1);
      beam(boat,[-1.33,.05,z-.31],[.29,1.38,z+.23],.041,0xe2a561,M.wood);
    }
    beam(boat,[0,.21,1.27],[0,8.43,.57],.111,umber,M.wood);
    const sail=(u,v)=>[1.067*sin(u*PI)*sin(v*PI*.91+.21),2.13+5.69*v+u*(.24+.32*v),1.1-.58*v-u*(4.97-2.22*v)];
    for(let i=0;i<9;i++){
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7,u=i/9,v=(i+1)/9;
        boat.quad(sail(a,u),sail(b,u),sail(b,v),sail(a,v),[0xef3e21,0xfa8528,cream][Math.floor(i/3)],M.fabric);
      }
    }
    for(const v of [0,1])beam(boat,sail(0,v),sail(1,v),.087,umber,M.wood);
    for(const t of both)beam(boat,[0,8.33,.56],[0,1.12,4.59*t],.032,plaster,M.fabric,4);
    const outcrop=limestone(m.at(-4.75,0,-4.94),q,world,6.17,5.06,1.75,.081);
    fireCoral(outcrop,q,8.43,5);
    fireCoral(m.at(6.48,0,-3.81,.72),q,6.41,4);
    world.circle(m.at(6.4,0,-3.7),1.63);
  }

  function zanpa(m,q,world){
    const f=limestone(m,q,world,13.43,9.87,5.71,.16);
    const tower=f.at(-1.34,0,-1.62);
    tower.turn([[-.21,2.17,0xc7b59d],[.59,2.08,cream],[8.93,1.62,cream],[9.09,2.17,0xbaa890],
      [9.44,2.31,cream],[9.59,2.3,cream],[9.71,1.31,cream],[10.23,1.32,plaster]],14,stucco,false);
    tower.turn([[10.21,1.32,steel],[10.41,1.29,glass],[11.52,1.28,glass],
      [11.63,1.52,cream],[12.25,.16,0xb4bdba]],14,M.metal);
    post(tower,0,0,12.19,13.03,.076,steel);
    for(let j=0;j<14;j++){
      const wall=tower.at(0,0,0,j*TAU/14);
      post(wall,0,2.17,9.48,10.26,.058,steel);
      post(wall,0,1.31,10.24,11.61,.062,cream);
      beam(wall,[0,10.26,2.17],[2.17*sin(TAU/14),10.26,2.17*cos(TAU/14)],.058,steel);
      if(j%2===0)ledge(wall,0,2+(j%6)*1.29,1.68,.54,.97,.262,marine,M.glass);
    }
    ledge(tower,0,1.28,2.04,1.33,2.56,.07,steel);
    const lamp=world.move(tower.at(0,10.94,0),t=>[0,0,0,.755*t]);
    for(const t of both)pebble(lamp,0,0,1.31*t,.42,.43,.134,gilt,M.light,7);
    for(let i=0;i<6;i++)crown(f,q,4+i,.52,2.38*sin(i),q(1,1.63),q(.79,1.91),i%2?0x4d772c:0x7a9b29,6);
    fireCoral(m.at(-6.12,-.27,7.92),q,5.42,3);
    fireCoral(m.at(6.24,-.21,8.64),q,4.91,3);
  }
  const islands=[seaArch,shureimon,village,sabani,zanpa];
  atlas.add("okinawa",{main:shuri,shore:(m,q,i,world)=>islands[i](m,q,world),
    emblem:roofLion,barrier:lionHead,view:{distance:56,x:4.15,height:25.7,width:43,angle:.214}});

  // Kobe. Two families of straight tubular uprights form a hyperboloid.
  // Compute each horizontal tie at an actual crossing of the two families.
  function lattice(m,r0,r1,h,n,steps,bore,detail){
    const phi=PI*steps/n;
    const polar=(a,r,y)=>[r*sin(a),y,r*cos(a)];
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      for(const s of both){
        const c=s===1?0xf4381e:0xd32018;
        const u=polar(a,r0,0),v=polar(a+s*phi,r1,h);
        m.rod(u,v,bore,bore*.925,c,M.paint,detail?8:5);
        if(detail){
          // A narrow strip of light along the outward face of each pipe.
          const offset=polar(a+s*phi*.5,bore*.94,0);
          const lit=p=>[p[0]+offset[0],p[1],p[2]+offset[2]];
          beam(m,lit(u),lit(v),.068,0xf3290e,M.light,5);
        }
      }
      if(detail){
        const foot=m.at(...polar(a,r0,0),a);
        foot.box(0,.24,0,.79,.51,.73,0x97261c,M.metal);
        foot.box(0,.52,0,.86,.099,.83,0xeb4c25,M.paint);
      }
    }
    for(let j=0;j<=steps;j++){
      const theta=j*PI/n,f=r0*sin(theta)/(r0*sin(theta)+r1*sin(phi-theta));
      const radius=Math.hypot((1-f)*r0+f*r1*cos(phi),f*r1*sin(phi));
      for(let i=0;i<n;i++){
        const a=i*TAU/n+theta;
        const u=polar(a,radius,h*f),v=polar(a+TAU/n,radius,h*f);
        beam(m,u,v,bore*.73,oxide,M.paint,detail?6:4);
        if(detail&&j>0&&j<steps){
          const p=m.at(...u,a);
          p.rod([0,0,.097],[0,0,.179],.205,.184,0xff5124,M.paint,6,true);
          if(!(j%2)&&!(i%2))face(p,0,0,.203,.082,.084,0xffc442,M.light);
        }
      }
    }
  }

  function spire(m){
    m.turn([[0,3.54,marine],[.33,3.92,cream],[.49,3.92,oxide]],12,M.metal,false);
    lattice(m.at(0,.41,0),3.54,2.52,6.43,9,6,.189,false);
    m.turn([[6.29,1.93,oxide],[6.84,2.65,cream],[7.09,2.63,marine],
      [7.89,2.63,glass],[8.09,2.78,cream],[8.41,2.66,oxide],[9.94,.39,red]],12,M.metal,false);
    for(let i=0;i<12;i++){
      const p=m.at(0,0,0,i*TAU/12);
      post(p,0,2.66,6.94,8.04,.087,gilt,M.light,4);
      beam(p,[0,8.33,2.71],[0,9.97,.35],.107,plaster);
    }
    post(m,0,0,9.89,11.27,.152,marine);
    pebble(m,0,11.25,0,.29,.26,.29,0xff8b27,M.light);
  }
  function harborLight(m){
    const w=2.61;
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      f.rod([-w,0,w],[-1.42,6.81,1.42],.288,.199,oxide,M.paint,7);
      for(let j=0;j<3;j++){
        const a=w-.39*j,b=a-.39;
        for(const t of both)beam(f,[a*t,j*2.21,a],[-b*t,(j+1)*2.21,b],.136,red,M.paint);
        beam(f,[-a,j*2.21,a],[a,j*2.21,a],.17,j?cream:marine,M.metal);
      }
      f.box(-w,.18,w,.83,.4,.86,steel);
    }
    m.turn([[6.17,1.87,oxide],[6.62,3.04,red],[6.94,3.06,cream],[7.09,2.21,marine],
      [7.46,2.19,cream],[7.63,1.69,steel]],12,M.metal);
    m.turn([[7.63,1.61,brass],[8.44,1.49,0xffee8e],[8.96,1.61,0xffb237]],12,M.light);
    for(let j=0;j<12;j++){
      const f=m.at(0,0,0,j*PI/6);
      post(f,0,1.67,7.57,9.06,.091,marine);
      post(f,0,2.91,6.87,7.69,.06,oxide,M.paint,4);
      beam(f,[0,7.7,2.91],[1.455,7.7,2.52],.071,red);
    }
    m.turn([[8.98,2.19,marine],[9.16,2.23,oxide],[10.49,.18,red]],12,M.metal);
    post(m,0,0,10.36,11.32,.104,brass);
  }

  // A glazed annular room with solid floor rims, a dark soffit and radial
  // window reveals. Only the cafe turns, between two stationary floors.
  function drum(m,q,y,h,r,n,cafe=false){
    const z=r*cos(PI/n),width=2*r*sin(PI/n);
    m.turn([[y,r-.079,steel],[y+.182,r,cream],[y+.269,r-.042,0x9ca9aa],
      [y+.292,r-.204,marine],[y+h-.119,r-.178,marine],[y+h-.1,r,cream],
      [y+h,r,cream]],n,M.metal,false,true,PI/n);
    for(let j=0;j<n;j++){
      const f=m.at(0,y,0,TAU*j/n);
      const warm=cafe?j%5<2:q()<.142;
      const color=warm?(cafe?0xffbe56:0xb8bfa5):mix(0x1e394d,0x6199ac,q(.051,.88));
      face(f,0,h*.53,z-.112,width-.067,h-.41,color,warm&&cafe?M.light:M.glass);
      face(f,0,h*.73,z-.09,width-.08,.066,cafe?oxide:0x93afbb);
      f.box(-width*.5+.021,h*.54,z-.083,.056,h-.247,.108,cafe?plaster:steel,M.metal);
      if(cafe&&j%3===0)ledge(f,0,.49,z-.103,.276,.25,.13,brass,M.light);
    }
  }
  function kobeTower(m,q,world){
    lattice(m,6.73,5.69,33.51,16,11,.169,true);
    const radius=y=>{
      const t=y/33.51,a=11*PI/16;
      return Math.hypot(6.73*(1-t)+5.69*t*cos(a),5.69*t*sin(a))-.196;
    };
    for(let i=0;i<4;i++)drum(m,q,.048+i*1.513,1.49,radius((i+1)*1.513)-.085,20);
    const shaft=0x9e221d;
    m.turn([[6.08,1.69,oxide],[6.57,1.31,shaft],[23.51,1.31,shaft],
      [24.36,2.42,oxide],[24.73,3.4,cream]],16,M.metal,false);
    for(let i=0;i<8;i++){
      const p=m.at(0,0,0,i*PI/4);
      post(p,0,1.32,6.36,24.09,.068,0xf34020,M.paint,5);
      if(i%2===0)face(p,0,15.08,1.341,.46,15.57,marine,M.glass);
      beam(p,[0,22.94,1.29],[0,24.56,3.21],.13,oxide);
    }
    const cafe=world.move(m,t=>[0,0,0,.172*t]);
    for(let i=0;i<5;i++){
      const y=24.73+i*1.456,r=radius(y)-.075;
      drum(i===2?cafe:m,q,y,1.429,r,24,i===2);
    }
    const cap=m.at(0,31.98,0);
    // The sign band wraps outside the rods, so the neon strokes are
    // uninterrupted even from a low berth looking up through the lattice.
    cap.turn([[0,4.84,marine],[.17,5.87,cream],[.36,5.945,red],
      [1.44,5.945,0xb11e15],[1.58,6.014,oxide],[1.73,5.97,cream]],32,M.paint,false);
    const letters="PORT OF KOBE";
    for(const s of both){
      for(let j=0;j<letters.length;j++){
        const a=(j-5.31)*.149+(s<0?PI:0);
        const f=cap.at(5.964*sin(a),.47,5.964*cos(a),a);
        if(letters[j]!==" ")relief(f,letters[j],.882,cream,M.light,1.01);
      }
    }
    cap.turn([[1.72,5.11,cream],[1.87,5.11,0xd1dde3],[1.91,4.66,glass],
      [3.15,4.66,0x69a0ae],[3.21,4.82,cream],[3.3,4.83,0xf4eee2]],28,M.glass,false);
    for(let i=0;i<28;i++){
      const f=cap.at(0,0,0,TAU*i/28);
      post(f,0,4.67,1.87,3.27,.064,cream,M.paint);
      if(i%7===0){
        post(f,0,4.48,3.27,4.67,.049,steel);
        pebble(f,0,4.73,4.48,.13,.159,.131,0xff7b38,M.light);
      }
    }
    cap.turn([[3.28,1.42,steel],[3.96,1.4,cream],[4.12,.08,0xdd4a20]],10,M.metal);
  }

  // The white space frame beside the tower is an open, double-curved
  // sail. Alternating diagonals tie the two sets of bent chords together.
  function maritimeMuseum(m){
    const nave=m.at(0,0,-.8);
    nave.box(0,2.13,0,14.18,4.29,8.93,0xe0e2d6,stucco);
    for(let j=0;j<4;j++){
      const f=nave.at(0,0,0,j*PI/2),r=j%2?4.46:7.09,z=j%2?7.1:4.48;
      const n=j%2?7:11;
      ledge(f,0,2.21,z,r*2,3.29,.047,marine,M.glass);
      for(let l=0;l<n;l++){
        const w=r*2/n,x=(l+.5)*w-r;
        for(const y of [1.38,2.97])face(f,x,y,z+.064,w-.127,1.29,(l+j)%4?0x487892:glass,M.glass);
        ledge(f,x-w/2,2.11,z+.086,.106,3.83,.21,cream);
      }
      ledge(f,0,2.17,z+.091,r*2,.101,.16,cream);
      ledge(f,0,4.06,z+.089,r*2,.42,.49,cream);
    }
    nave.box(0,3.16,5.21,6.62,.261,2.51,cream,M.metal);
    for(const s of both)post(nave,2.67*s,6.21,.04,3.11,.132,steel);
    const point=(i,j)=>{
      const u=i/12,v=j/7;
      const height=4.47+(.21+9.77*(1-u)**1.92+1.24*sin(PI*u))*(1-v)
        +(.251+6.01*u**2)*v+.927*sin(PI*v);
      return [(u-.5)*15.9+(v-.5)*1.31,height,4.08-v*9.34+.87*sin(PI*u)];
    };
    for(let i=0;i<=12;i++)for(let j=0;j<=7;j++){
      const p=point(i,j);
      if(i<12)beam(m,p,point(i+1,j),j%7?.079:.159,cream,M.paint);
      if(j<7)beam(m,p,point(i,j+1),i%12?.082:.193,cream,M.paint);
      if(i<12&&j<7){
        const d=(i+j)%2;
        beam(m,point(i+d,j),point(i+1-d,j+1),.061,0xf7fbf6,M.paint,4);
      }
      if(i%3===0&&j%7===0){
        const x=p[0]*.811,z=p[2]*.753;
        beam(m,[x,4.16,z],p,.117,cream,M.paint);
        beam(m,[x*.87,4.17,-z],p,.083,cream,M.paint);
      }
    }
  }

  // Broken, low horizontal sprays on the Japanese maples. Five long
  // points of a leaf fan out together from the end of each outer twig.
  function momiji(m,q,h,leaf){
    const Y=h*.35;
    m.rod([0,-.18,0],[.28,Y,0],h*.041,h*.025,0x513a32,M.wood,6);
    for(let i=0;i<6;i++){
      const a=i*2.39+q(-.17,.23),u=i/6,r=h*(.239-.167*u)*q(.84,1.14);
      const x=r*sin(a),z=r*cos(a),y=h*(.519+.48*u),w=h*q(.17,.24),l=h*q(.093,.135);
      const c=tint(mix(leaf,0xff8423,u*.7),q(.89,1.13));
      const b=[.127+.74*x,Y+(y-Y)*.43,z*.39];
      m.rod([.28,Y-.119,0],b,h*.023,h*.015,0x543329,M.wood,5);
      m.rod(b,[x,y,z],h*.015,.039,0x652921,M.wood,5);
      crown(m,q,x,y,z,w,l,c,5);
      const sprig=m.at(x,y,z,a);
      for(let j=0;j<5;j++){
        const f=sprig.at(0,0,0,j*1.257+u);
        const mid=[0,-l*.181,.79*w];
        for(let lobe=-2;lobe<=2;lobe++){
          const theta=.67*lobe,d=w*(.59-.083*abs(lobe));
          f.tri(mid,[.61*d*sin(theta+.31),.018,w*.94+.57*d*cos(theta+.31)],
            [d*sin(theta),-.19*l+q(-.21,.13),.79*w+d*cos(theta)],tint(c,q(.83,1.26)),50);
        }
      }
    }
  }

  // Polygonal docks have a splayed seaward end and clipped corners.
  // Leave the corners free of fenders so a boat can come alongside.
  function jetty(m,world,w,d,h,cut,wood=false){
    const outline=[[w,-d+cut*.71],[w,d-cut*.82],[w-cut,d],[-w+cut*.68,d],[-w,d-cut],
      [-w,-d+cut],[-w+cut,-d],[w-cut*.71,-d]];
    const wall=wood?M.wood:ashlar,deck=wood?0xb87c46:0xc2b7a3;
    const row=(s,y,c)=>outline.map(([x,z])=>[x*s,y,z*s,c]);
    const rim=row(1,h,deck);
    m.skin([row(.97,-3.12,0x3f4548),row(.97,.36,0x526561),row(.971,.44,0x716c5e),
      row(.97,h-.421,0x817766),row(1,h-.263,0xd1c4a8),rim],wall,false);
    m.cap(rim,[0,h,0,deck],wall);
    for(let j=0;j<8;j++){
      const [x,z]=outline[j],[X,Z]=outline[(j+1)%8];
      const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/4.61);
      for(let i=0;i<n;i++){
        const t=(i+.5)/n;
        const f=m.at(x+(X-x)*t,0,z+(Z-z)*t,Math.atan2(Z-z,x-X));
        world.circle(f.at(0,0,-1.34),2.23);
        if(n<2)continue;
        f.box(0,h*.53,-.01,.446,h*.96,.37,0x27343c,M.matte);
        f.box(0,h*.73,.19,.367,.26,.067,wood?plaster:0xe69725,M.paint);
        if(i%2||j%2)continue;
        post(f,0,-.57,h,h+.34,.13,steel);
        f.rod([0,h+.31,-.57],[0,h+.42,-.57],.183,.192,marine,M.metal,6,true);
      }
    }
    return m.at(0,h,0);
  }

  function harborCruise(m,world){
    const boat=world.move(m,t=>[.131*cos(.53*t),.021,.239*sin(.28*t),.029*sin(.19*t)],
      {length:13.12,beam:4.03,draft:.76});
    const rows=[[-6.3,1.47,1.19],[-5.48,1.88,1.16],[-3.14,2.064,1.11],[.65,2.08,1.14],
      [3.83,1.84,1.19],[5.41,1.29,1.31],[6.79,.084,1.81]];
    const hull=rows.map(([z,w,y])=>{
      const p=(u,v,c)=>[u*w,y*v,z,c];
      return [p(0,-.78,red),p(-.89,-.39,red),p(-.97,.1,marine),p(-1,.739,marine),
        p(-1,.88,gilt),p(-1,1.02,cream),p(1,1.02,cream),p(1,.88,gilt),
        p(1,.739,marine),p(.97,.1,marine),p(.89,-.39,red)];
    });
    boat.skin(hull,M.paint,false);
    boat.cap(hull[0],[0,.44,-6.3,marine],M.paint,true);
    boat.cap(hull.at(-1),[0,.62,6.79,marine],M.paint);
    for(const s of both){
      for(let j=0;j<rows.length;j++){
        const [z,w,y]=rows[j];
        post(boat,s*w,z,y,y+.61,.031,cream,M.paint,4);
        if(j>0){
          const [Z,W,Y]=rows[j-1];
          beam(boat,[s*w,y+.61,z],[s*W,Y+.61,Z],.047,cream,M.paint,4);
          beam(boat,[s*w,y*.77,z],[s*W,Y*.77,Z],.082,steel,M.metal,5);
        }
      }
    }
    for(let i=0;i<2;i++){
      const f=boat.at(0,1.13+1.81*i,i?.58:-.895),w=i?2.54:3.34,d=i?4.99:8.73;
      f.box(0,.852,0,w,1.79,d,cream,M.paint);
      f.box(0,1.83,0,w+.379,.179,d+.41,i?oxide:cream,M.paint);
      for(let j=0;j<4;j++){
        const side=f.at(0,0,0,j*PI/2),n=j%2?(i?4:8):3,z=(j%2?w:d)*.5;
        const width=(j%2?d:w)/n;
        for(let v=0;v<n;v++){
          const x=(v-(n-1)*.5)*width;
          ledge(side,x,1.021,z,width-.108,.964,.07,v%3?glass:0x244864,M.glass);
          face(side,x,1.34,z+.084,width-.175,.056,0x86b9c9);
        }
        ledge(side,0,.29,z,width*n,.121,.043,oxide);
      }
    }
    const stack=boat.at(0,2.93,-3.51);
    stack.turn([[-.1,.69,cream],[.77,.67,red,0,-.14],[1.53,.61,oxide,0,-.29],
      [1.71,.62,marine,0,-.34],[1.97,.62,steel,0,-.44]],8,M.metal,false);
    post(boat,0,.39,4.76,6.52,.083,cream);
    beam(boat,[-.93,5.51,.39],[.93,5.51,.39],.071,cream);
    for(const t of both){
      adult(boat.at(t*.65,2.99,-2.36,t*1.21),1.46,t>0?gilt:0x6ab8ce,marine,t);
      pebble(boat,t*.93,5.59,.398,.113,.132,.124,t>0?oxide:jade,M.light);
    }
  }
  function meriken(m,q,world){
    const quay=jetty(m.at(0,0,-1.17),world,18.64,11.02,1.79,5.46);
    kobeTower(quay.at(-7.421,0,-1.27),q,world);
    maritimeMuseum(quay.at(8.02,0,-3.53));
    const monument=quay.at(-7.517,0,7.88);
    monument.box(0,.144,0,12.76,.29,1.714,steel,ashlar);
    monument.box(0,.343,0,12.85,.108,1.782,plaster,ashlar);
    relief(monument.at(.099,.596,-.181),"BE KOBE",2.02,cream,M.paint,.889);
    for(let j=0;j<9;j++){
      const f=quay.at(j>3?1.18+(j-4)*1.111:-12.61+j*1.34,0,j>3?5.36+.44*cos(3*j):9.61+.487*cos(j),q(-2.66,2.99));
      adult(f,q(1.43,1.79),[0xf06e1a,cream,0xe2bc45,0x278392,0x814547][j%5],marine,j%2?-1:1);
    }
    for(const [x,z,h] of [[-15.91,.54,8.52],[.77,3.54,6.33],[14.67,4.82,8.67]]){
      const f=quay.at(x,0,z);
      f.box(0,.22,0,2.26,.46,2.04,0xa7a391,ashlar);
      f.box(0,.48,0,2.03,.095,1.77,0x647634,turf);
      momiji(f.at(0,.52,0),q,h,x<0?0xc22123:0xbd231a);
    }
    for(const [x,z] of [[-14.17,6.65],[1.47,7.73],[11.74,7.89]])light(quay.at(x,0,z,-.19),4.23,.71);
    for(const x of [3.72,7.15,10.58])seat(quay.at(x,0,6.71));
    harborCruise(m.at(5.41,0,13.71,PI/2),world);
  }

  function ohashi(m,q,world){
    for(const s of both){
      const footing=jetty(m.at(11.04*s,0,0),world,2.77,5.63,2.27,1.63);
      footing.box(0,1.21,0,3.04,2.52,6.53,0xab9b82,ashlar);
      footing.box(0,2.34,0,4.14,.55,7.56,0xd4c9ba,ashlar);
      momiji(footing.at(-.36*s,0,-4.43),q,5.91+s*.65,0xc5271c);
    }
    for(const y of [5.06,8.29]){
      m.box(0,y-.26,0,27.73,.54,6.69,oxide,M.paint);
      m.box(0,y+.031,0,27.74,.117,6.31,0x535868,stucco);
      for(let j=-6;j<=6;j++)m.box(2.07*j,y+.094,0,1.063,.017,.101,cream);
      for(const s of both){
        m.box(0,y-.494,3.31*s,27.71,.221,.28,red,M.paint);
        m.box(0,y+.428,3.11*s,27.76,.169,.147,cream,M.paint);
        for(let i=-9;i<=9;i++)post(m,1.49*i,3.11*s,y+.047,y+.487,.061,steel,M.metal,4);
      }
    }
    const arch=(j,s,lift=0)=>[j*1.42,4.93+lift+10.44*(1-(j/8)**2),s*3.47];
    for(let i=-8;i<=8;i++){
      const foot=(s,y)=>[1.42*i,y,3.47*s];
      for(const s of both){
        beam(m,foot(s,4.86),arch(i,s,.65),.115,oxide,M.paint);
        if(i===8)continue;
        beam(m,arch(i,s),arch(i+1,s),.226,red,M.paint,6);
        beam(m,arch(i,s,.63),arch(i+1,s,.63),.187,oxide,M.paint,6);
        beam(m,arch(i,s,.613),arch(i+1,s),.079,oxide,M.paint);
        beam(m,foot(s,i%2?5:8.05),[1.42*(i+1),i%2?8.05:5,3.47*s],.093,oxide,M.paint);
      }
      if(abs(i)<6){
        beam(m,arch(i,-1,.54),arch(i,1,.54),.161,red,M.paint);
        if(i<5)beam(m,arch(i,-1,.54),arch(i+1,1,.54),.101,red,M.paint);
      }
    }
    k.shore.car(m.at(-3.87,8.38,1.47,PI/2),cream);
    k.shore.car(m.at(3.43,5.15,-1.23,-PI/2),brass);
  }

  function container(m,c){
    m.box(0,1.072,0,5.44,2.133,2.16,c,M.paint);
    for(const t of both){
      const f=m.at(0,0,0,t>0?0:PI);
      for(let i=-7;i<=7;i++)face(f,i*.328,1.05,1.091,.085,1.82,tint(c,.73));
      const door=m.at(0,0,0,t*PI/2);
      for(const s of both){
        ledge(door,s*.48,1.043,2.73,.92,1.93,.031,tint(c,.84));
        ledge(door,s*.63,1.071,2.77,.097,1.9,.05,0xc0ad8e);
      }
      ledge(f,1.51,1.52,1.104,1.49,.62,.041,plaster);
      face(f,1.51,1.52,1.16,1.18,.19,c);
    }
  }
  function gantry(m,q,world){
    const f=jetty(m,world,12.16,7.73,1.76,3.73);
    const color=0xeb5824;
    for(const s of both){
      const g=f.at(0,0,s*2.07);
      for(const t of both){
        const x=-3.11+t*4.44;
        g.box(x,.45,0,2.57,.83,.97,steel,M.metal);
        beam(g,[x,.61,0],[-3.11+t*2.17,11.06,0],.458,color,M.paint);
        beam(g,[x,.78,0],[-3.11-t*2.24,10.94,0],.159,color,M.paint);
      }
      g.box(.77,11.03,0,23.71,.581,.614,color,M.paint);
      g.box(.77,12.07,0,23.71,.231,.21,oxide,M.paint);
      for(let i=-9;i<=9;i++)beam(g,[.77+i*1.21,11.08,0],[1.38+i*1.21,12.09,0],.115,color);
      beam(g,[-8.26,11.47,0],[-4.67,16.56,0],.24,color);
      beam(g,[-2.15,11.62,0],[-4.67,16.56,0],.27,color);
      for(const x of [-10.93,6.64,12.33])beam(g,[-4.67,16.56,0],[x,12.09,0],.083,steel);
    }
    for(const x of [-10.89,-4.68,-.31,5.69,12.27])beam(f,[x,11.04,-2.16],[x,11.04,2.16],.28,color);
    f.box(-4.67,16.49,0,.62,.54,4.63,oxide,M.paint);
    f.box(-7.63,12.38,0,4.54,2.38,3.77,0xeed7b9,M.paint);
    f.box(-7.63,13.07,0,4.65,.807,3.89,marine,M.glass);
    f.ladder(-6.07,2.59,.34,11.49,brass);
    const moving=world.move(f.at(5.47,10.64,0),t=>[2.26*sin(.38*t),0,0]);
    moving.box(0,-.22,0,2.9,.57,4.57,marine,M.metal);
    for(const s of both)for(const d of both)beam(moving,[s*.91,0,d],[s*1.99,-3.39,d],.053,steel);
    moving.box(0,-3.41,0,5.17,.23,2.27,brass,M.metal);
    container(moving.at(0,-5.69,0),0x198994);
    for(const x of [-7,-1,5])container(f.at(x,0,4.45),x===-1?0x1e6e91:oxide);
    container(f.at(-1,2.17,4.45),0xb08d56);
    momiji(f.at(-8.67,0,-4.81),q,7.42,0xc02e16);
    adult(f.at(9.42,0,3.81,-1.61),1.81,0xfb8e16,marine,1);
  }

  function warehouse(m,q,world){
    const f=jetty(m,world,12.81,7.71,2.06,3.26);
    const hall=f.at(-.54,0,-1.62);
    hall.box(0,3.26,0,19.87,6.58,8.16,0xac4932,brick);
    for(const s of both){
      const g=hall.at(0,0,0,s<0?PI:0);
      g.quad([-10.42,6.66,4.71],[10.42,6.66,4.71],[10.42,9.62,0],[-10.42,9.62,0],0x526070,M.metal);
      g.box(0,6.52,4.51,20.87,.37,.45,0x354854,M.metal);
      const end=hall.at(0,0,0,s*PI/2);
      end.tri([-4.16,6.49,9.94],[4.16,6.49,9.94],[0,9.59,9.94],0xa4462d,brick);
      end.rod([0,7.38,9.91],[0,7.38,10.27],.881,.817,plaster,stucco,12,true);
      end.rod([0,7.38,10.29],[0,7.38,10.36],.617,.617,marine,M.glass,12,true);
      for(let i=-3;i<=3;i++){
        const x=i*2.82;
        g.box(x-1.36,3.26,4.17,.249,6.56,.31,0x8b321e,brick);
        if(i%2===0)k.shore.arch(g,x,.089,4.096,1.983,3.61,0xda9a72,marine,.158,.146,6);
        else k.shore.windowBay(g,x,2.19,4.106,1.419,1.982,0xd88659,glass,true);
        k.shore.windowBay(g,x,5.02,4.106,1.42,1.64,0xe1ad83,marine,true);
      }
      g.box(0,3.83,4.21,20,.17,.42,0xe0b28a,ashlar);
    }
    for(const s of both){
      const sign=f.at(s*5.36,0,2.55);
      sign.quad([-2.36,2.65,2.02],[2.36,2.65,2.02],[2.36,3.42,0],[-2.36,3.42,0],jade,M.fabric);
      sign.box(0,2.55,2.03,4.79,.31,.11,0x14614e,M.fabric);
      for(const x of [-2.27,2.27])post(sign,x,2,0,2.62,.059,steel);
      momiji(f.at(s*9.39,0,4.68),q,9.34+s,0xcd2f17);
      seat(f.at(s*4.37,0,5.79));
    }
    for(let i=0;i<5;i++)adult(f.at(-3.73+i*1.94,0,5.23+sin(i*3),q(-2.01,2.44)),q(1.59,1.78),i%2?red:cream,marine,i%2?1:-1);
    light(f.at(-1.28,0,6.86),4.77);
  }

  // Curving balcony edges step back towards the little roof beacon at
  // the Oriental Hotel. The harbour-facing end is rounded like a bow.
  function waveHotel(m,q,world){
    const deck=jetty(m,world,12.58,8.04,1.71,4.32),f=deck.at(0,0,-1.23);
    for(let i=0;i<8;i++){
      const v=i/7,dx=3.41*v,w=10.72-5.31*v*v,d=4.97-1.14*v;
      const shape=ring(16,a=>[w*Math.sign(cos(a))*abs(cos(a))**.61,d*Math.sign(sin(a))*abs(sin(a))**.66]);
      const row=(s,y,c)=>shape.map(([x,z])=>[dx+x*s,y+1.709*i,s*z,c]);
      const roof=row(1,1.7,cream);
      f.skin([row(.912,-.021,marine),row(.912,1.4,0x43728d),row(1,1.411,plaster),roof],M.glass,false);
      f.cap(roof,[dx,1.7+1.709*i,0,cream],stucco);
      for(const [x,z] of shape)post(f,dx+.916*x,.916*z,1.709*i,1.709*i+1.41,.054,cream,M.paint,4);
      for(let j=0;j<8;j++){
        const [x,z]=shape[j],[X,Z]=shape[j+1];
        const point=(u,t,y)=>[dx+.986*u,y+1.709*i,.986*t];
        beam(f,point(x,z,.58),point(X,Z,.58),.041,cream,M.paint,4);
        beam(f,point(x,z,0),point(x,z,.58),.043,cream,M.paint,4);
      }
    }
    const beacon=f.at(6.11,13.63,0);
    beacon.turn([[0,1.1,cream],[.81,.87,cream],[1.04,.98,marine],[1.88,.97,gilt],
      [2.03,1.16,red],[2.71,.14,oxide]],10,M.metal);
    const lens=world.move(beacon.at(0,1.52,0),t=>[0,0,0,1.21*t]);
    for(const s of both)pebble(lens,0,0,s*.982,.396,.32,.161,cream,M.light,6);
    for(const s of both)momiji(deck.at(7.86*s,0,5.07),q,7.44+s*.39,0xde4122);
    for(const x of [-4.47,.07,4.31]){
      light(deck.at(x,0,6.49),4.09,.49);
      adult(deck.at(x-.69,0,5.91,-1.41),1.71,x<0?oxide:0x507682,marine,-1);
    }
  }

  function rokko(m,q,world){
    // Cross sections follow a steep hillside. The two rails and the
    // carriage use the same gradient, with level steps inside the cabin.
    const rise=x=>7.42+x*.412;
    const sections=[];
    for(let j=-9;j<=9;j++){
      const x=j*1.41,h=rise(x),w=1-.27*(j/9)**6;
      sections.push([[x,-2.61,0,0x443f38],[x,-1.97,w*7.42,0x4f4d47],[x,.56,w*7.49,0x90725e],
        [x,h*.48,w*6.79,0x888060],[x,h*.68,w*6.46,0x506530],[x,h*.83,4.21,0x859534],
        [x,h-.23,3.56,0x706154],[x,h-.23,.59,0x62544b],[x,h+.89,0,0x7d9835],
        [x,h+q(1.33,2.51),-2.27,0x819831],[x,h+.53,-4.41,0x496b30],
        [x,.51,-w*6.72,0x686050],[x,-2.38,-w*6.79,0x443f38]]);
      if(j%3===0)for(const t of both)world.circle(m.at(x,0,5.47*t),2.46);
    }
    m.skin(sections,M.rock,false);
    for(const s of both){
      const x=s*12.69;
      m.cap(sections[s>0?18:0],[x,rise(x)*.39,0,0x8b7b62],M.rock,s<0);
      beam(m,[-12.68,rise(-12.68),2.06+s*.79],[12.68,rise(12.68),2.06+s*.79],.098,steel);
      m.box(12.37*s,rise(12.37*s)+.21,2.08,.46,.88,2.42,oxide,M.metal);
    }
    for(let j=-18;j<=18;j++)m.box(j*.67,rise(j*.67)-.166,2.09,.32,.224,2.48,0x74492f,M.wood);
    const tram=world.move(m.at(0,rise(0),2.07),t=>{
      const x=8.71*sin(.219*t);
      return [x,.143+x*.412,0];
    });
    const railHeight=x=>x*.412;
    for(const s of both){
      const at=(x,y)=>[x,railHeight(x)+y,s*1.133];
      const panel=(low,high,c)=>tram.quad(at(-2.87,low),at(2.87,low),at(2.87,high),at(-2.87,high),c,M.paint);
      panel(.18,1.09,0x156050);
      panel(1.05,1.24,brass);
      panel(2.31,2.77,oxide);
      beam(tram,at(-2.94,2.74),at(2.94,2.74),.079,plaster);
      beam(tram,at(-2.88,.17),at(2.88,.17),.092,marine);
      const end=tram.at(2.881*s,railHeight(2.881*s),0,s*PI/2);
      ledge(end,0,.73,0,2.27,1.09,.042,0x1e654b);
      for(const x of both){
        ledge(end,x*.478,1.82,.017,.813,1.12,.071,marine,M.glass);
        end.rod([x*.78,.67,.06],[x*.78,.67,.149],.142,.131,gilt,M.light,7,true);
      }
    }
    for(let i=-2;i<=2;i++){
      const f=tram.at(1.14*i,i*.46968,0);
      f.box(0,.82,0,1.156,1.19,2.21,0x226252,M.paint);
      f.box(0,1.877,0,1.157,1.179,2.19,marine,M.glass);
      f.box(0,2.52,0,1.27,.237,2.39,red,M.paint);
      for(const s of both){
        f.box(-.526,1.91,s*1.11,.087,1.21,.081,cream,M.paint);
        f.box(0,1.31,s*1.131,1.16,.19,.072,0xe1b949,M.paint);
        f.rod([0,.27,.68*s],[0,.27,.92*s],.292,.292,steel,M.metal,7,true);
      }
    }
    for(const [x,h] of [[-9.49,7.61],[-5.21,9.21],[-.417,7.26],[4.63,5.34],[9.18,4.27]]){
      const ground=rise(x)+1.19;
      momiji(m.at(x,ground,-2.76),q,h,x>0?0xc92311:0xa01e18);
    }
  }
  const port=[ohashi,gantry,warehouse,waveHotel,rokko];
  atlas.add("kobe",{main:meriken,shore:(m,q,i,world)=>port[i](m,q,world),
    emblem:harborLight,barrier:spire,view:{distance:67,x:8.61,angle:-.148,height:39.21,width:42}});
})();
