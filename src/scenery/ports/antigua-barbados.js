(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb}}=k;
  const {atlas,ashlar,brick,turf,rubble,tile,face,ledge,hip,arch,relief,adult,both}=k.shore;
  const {sin,cos,abs,PI}=Math;
  const lime=0xffefcf,white=0xfff9ec,biscuit=0xe6b771,sand=0xf9dca2,teak=0x9c5330,oak=0x603422;
  const navy=0x102e4c,iron=0x242836,ink=0x18202a,blue=0x114cb0,reed=0x86b33b,leaf=0x26884a;
  const brass=0xcb8031,gold=0xffc42c,aqua=0x0b9d9c,turquoise=0x41c8bc,red=0xd73032,pink=0xe93063;
  const line=(m,a,b,r,c,mat=M.wood,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,b,t,r,c)=>line(m,[x,b,z],[x,t,z],r,c);
  const polar=(a,r,y)=>[sin(a)*r,y,cos(a)*r];

  // Rolling sand spits, with a different windward edge on every cay.
  // Rocky headlands have an undercut tide line and two limestone benches.
  function cay(m,q,world,w,d,h,bend,cliff=false){
    const n=w>16?44:23,phase=q(0,TAU),cap=cliff?0x9bb750:sand;
    const edge=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.15,.15))/n;
      return [cos(a),sin(a),.046*sin(a*3+phase)+.026*cos(7*a)+q(-.023,.024),
        q(.76,1.12),q(-.093,.082)];
    });
    const row=(s,y,c,t=1)=>edge.map(([x,z,b,f,j])=>{
      const r=s+b*t;
      return [x*w*r,(y+j*t)*h,(z*r+bend*x*x)*d,tint(c,f)];
    });
    const lip=row(.915,.02,cliff?0x5c5145:0xb68e61);
    const crest=row(.743,.91,cliff?0xd4b281:sand,.5);
    const lawn=row(.718,1,cap,0);
    const base=row(.908,-3.3/h,0x443d36);
    if(cliff)m.skin([base,lip,row(.847,.25,0x866c58),row(.897,.32,0xc79962),
      row(.864,.49,0xebca8a),row(.811,.54,0x997458),row(.852,.61,0xd1ae83),crest],M.rock,false);
    else m.skin([base,lip,row(.86,.29,0xe4b775),crest],M.sand);
    m.skin([crest,lawn],cliff?turf:M.sand);
    m.cap(lawn,[0,h,0,cap],cliff?turf:M.sand);
    world.shoreline(m,lip,w,1);
    for(let i=0;i<n;i+=cliff?2:4){
      const [x,,z]=lip[i],a=m.at(.943*x,0,.943*z,Math.atan2(x,z)+q(-.35,.35));
      const size=q(.7,1.54),y=h*q(.23,.67),c=tint(0xcc9c6a,q(.77,1.16));
      a.turn([[-2,size,0x685340,0,0,.64],[y*.23,size,0x876951,0,0,.62],
        [y*.71,size*.89,c,.12,0,.67],[y,size*.61,tint(c,1.19),.25,-.16,.71]],5,M.rock,false);
      // Narrow clumps follow the break of slope, leaving the central
      // building plots clear. Leave a gap for the sea steps.
      if(w>16&&abs(x)<4&&z>0)continue;
      const bank=m.at(.793*x,h*.904,.79*z,i*1.73);
      for(let j=0;j<12;j++){
        const blade=bank.at(.33*sin(j),0,.41*cos(j*.89),j*2.39);
        const u=.41+.28*sin(i+j),v=.69+.39*cos(i*2-j);
        blade.tri([-.13,-.25,0],[.12,-.25,0],[0,v,u],j%4?reed:leaf,M.fabric);
      }
    }
    return m.at(0,h,0);
  }

  // Bent ringed trunks, hanging clusters of coconuts and fronds torn
  // along the leaflets. Lower fronds droop below the crown.
  function coconut(m,q,h,lean){
    const r=h*.035,curve=t=>lean*t*(1.71-.71*t);
    const trunk=Array.from({length:15},(_,j)=>{
      const t=j/14;
      return [h*t-.69*(1-t),r*(1.02-.47*t+.73*(1-t)**9),j%2?0xa58055:0x735035,curve(t)];
    });
    m.turn(trunk,7,M.wood);
    const head=m.at(lean,h,0);
    for(let i=0;i<5;i++){
      const a=i*TAU/5,fruit=head.at(...polar(a,r*1.12,-r*(1.18+i%2*.63)));
      fruit.turn([[-r,r*.28,brass],[-.27*r,.81*r,0xf39b1c],[.61*r,.64*r,0xf5bd27],
        [1.32*r,.22*r,0x9b992e,-.15*r,-.33*r]],5,M.matte);
    }
    const phase=q(0,TAU);
    for(let i=0;i<13;i++){
      const f=head.at(0,0,0,phase+2.4*i),w=h*q(.27,.38)*(1-.32*(i/12)**4);
      const rise=-.68+1.6*i/12,b=q(-.16,.19),c=tint(i<5?0x1f743f:i<10?0x46a237:reed,q(.82,1.14));
      const spine=t=>[w*t,w*t*(rise+1.19*(1-t)),w*b*t*t];
      for(let j=0;j<6;j++){
        const t=j/6,u=t+1/6,p=spine(t),e=spine(u);
        for(const s of both){
          const l=w*(.04+.186*sin(PI*(t+.08)))*(1-.38*t);
          const edge=[p[0]+l*.56,p[1]-l*.38,p[2]+s*l];
          const tip=[e[0]+l*.14,e[1]-l*.39,e[2]+s*l*.82];
          f.quad(p,e,tip,edge,tint(c,s===1?1.07:.86),M.fabric);
          if(j<5)f.tri([p[0],p[1]-.015,p[2]],edge,[e[0]+l*.48,e[1]-.59*l,e[2]+s*l*.55],
            tint(c,.82),M.leaf);
        }
      }
    }
  }

  function blooms(m,q,color=pink){
    for(let i=0;i<7;i++){
      const f=m.at(0,0,0,i*2.4),h=q(.85,2.1),r=q(.39,1.55);
      f.turn([[0,.37,0x195135,0,0,.83],[h*.52,.72,leaf,0,r*.73,.94],
        [h,.23,reed,0,r,.96]],5,50);
      for(let j=0;j<3;j++){
        const flower=f.at((j-1)*.34,h+.03-.19*abs(j-1),r+.15,1.13*(j-1));
        for(let l=0;l<5;l++){
          const a=TAU*l/5;
          flower.tri([0,0,0],[.32*cos(a),.33*sin(a),.16],
            [.29*cos(a+1.32),.28*sin(a+1.32),.09],l%2?color:mix(color,white,.28),M.fabric);
        }
        face(flower,0,0,.061,.118,.123,gold);
      }
    }
  }

  // Horizontal stations describe both the sheer and the narrowing of a
  // hull. A single cut table keeps the rubbing strakes and deck in register.
  const stations=[[-1,.54,.91],[-.91,.73,.77],[-.76,.91,.49],[-.55,1,.21],
    [-.25,1.03,.04],[.06,1.04,0],[.35,1,.072],[.61,.91,.24],
    [.76,.77,.39],[.88,.55,.57],[.96,.29,.8],[1,.028,1.08]];
  function hull(m,l,b,h,profile,deck){
    const course=([y,g,c])=>{
      const side=s=>stations.map(([x,w,r])=>[
        l*x*(.86+.14*Math.min(1,g)),h*(y+r*.24*Math.max(.1,y)),b*s*w*g,c]);
      return side(-1).concat(side(1).reverse());
    };
    const rows=profile.map(course);
    m.skin(rows,M.wood);
    const lip=rows.at(-1),n=stations.length;
    for(let j=0;j<n-1;j++){
      const a=lip[j],e=lip[j+1],u=lip[2*n-j-2],v=lip[2*n-j-1];
      m.quad(a,v,u,e,tint(deck,j%2?.95:1.04),M.wood);
    }
    return lip;
  }

  // A boat's long axis is local X. The water sampler expects a Z keel.
  function berth(world,m,l,b,phase){
    const ship=world.move(m.at(0,0,0,PI/2),t=>[.068*sin(t*.4+phase),0,.14*sin(t*.31),
      .016*sin(.51*t+phase),.006*sin(.78*t),.021*cos(t*.81+phase)],{length:l,beam:b,draft:b*.31});
    return ship.at(0,0,0,-PI/2);
  }

  function skiff(m,c){
    hull(m,3.8,1.17,.82,[[-.91,.43,iron],[-.22,.84,c],[.46,1,c],[.58,1.02,white],
      [.81,1,c],[1,1.04,lime]],teak);
    for(const x of [-2.27,-.8,.8,2.27])m.box(x,.94,0,.37,.11,1.94,lime,M.wood);
    for(const s of both){
      line(m,[-1.52,1.01,.57*s],[2,.99,s*.83],.048,oak);
      m.rod([1.66,1,.815*s],[2.67,1.04,.87*s],.078,.14,biscuit,M.wood,5,true);
    }
  }

  function pennant(m,w,c){
    const p=(j,t)=>{
      const u=j/12;
      return [-w*u,w*(.05*sin(6*u)-.12*t*(1-u*.92)-.081*u),.094*w*sin(7*u)*u];
    };
    for(let j=0;j<12;j++)m.quad(p(j,-1),p(j+1,-1),p(j+1,1),p(j,1),j<2?gold:c,M.flag);
  }

  // Broadside canvas. Air pressure bellies each panel away from its yard.
  // Cloths meet on raised seams and the clews pull the foot into an arc.
  function canvas(m,w,h,c,near){
    const n=near?10:4,bands=near?6:3;
    const p=(u,v)=>{
      const load=sin(PI*v)*(1-.64*u*u);
      return [w*u*(.88+.12*v),-h*v*(.881+.119*u*u)-.077*h*v*(1-v),
        .06+w*(.32*load+.095*v+.015*cos(u*PI*n)*load)];
    };
    for(let j=0;j<bands;j++)for(let i=0;i<n;i++){
      const a=i*2/n-1,b=(i+1)*2/n-1;
      const v=near&&!j?.047:j/bands,t=near&&j===bands-1?.961:(j+1)/bands;
      const fabric=tint(c,(i%2?.98:1.028)*(.91+.14*sin(v*PI)));
      m.quad(p(a,t),p(b,t),p(b,v),p(a,v),fabric,M.fabric);
      if(near){
        if(!j||j===bands-1){
          const u=j?1:0,s=j?.961:.047;
          m.quad(p(a,u),p(b,u),p(b,s),p(a,s),j?brass:red,M.paint);
        }
        if(!(i%2))line(m,p(a,t),p(a,v),.018,0xd0ad73,M.fabric,3);
      }
    }
    m.rod([-1.07*w,0,0],[1.07*w,0,0],.039*w,.039*w,oak,M.wood,near?8:5,true);
  }

  function shrouds(m,x,y){
    for(const s of both){
      const point=(u,t)=>[x+(u*1.17+s*.91)*(1-t),4.32+t*(y-4.32),s*(3.25-2.28*t)];
      for(let i=-2;i<=2;i++)line(m,point(i*.5,0),point(i*.5,1),.044,iron,M.fabric,4);
      for(let i=1;i<17;i++)line(m,point(-1,i/19),point(1,i/19),.024,iron,M.fabric,3);
    }
  }

  function rig(m,x,h,w,c){
    const f=m.at(x,0,0);
    f.turn([[3.28,.316,oak],[h*.49,.247,teak],[h*.83,.184,teak],[h,.086,oak]],9,M.wood);
    shrouds(m,x,h*.48-.15);
    for(const y of [.48,.754]){
      const r=y===.48?1.12:.71;
      f.turn([[h*y-.87,.31,iron],[h*y-.23,r,oak],[h*y,r,brass]],12,M.wood,false);
    }
    for(const [j,level] of [.462,.705,.89].entries()){
      const a=f.at(0,h*level,.28,.69-j*.073),span=w*(1-.172*j);
      const drop=(h-5.7)*[.34,.26,.192][j];
      canvas(a,span,drop,j===0?c:white,true);
      for(const s of both){
        line(a,[0,h*.108,0],[s*span,0,0],.042,iron,M.fabric,4);
        line(a,[s*span,-drop,.06+span*.095],[s*span*.26,-h*level+4.18,s*2.85],.042,oak,M.fabric,4);
        a.rod([s*span,0,0],[s*span*1.06,0,0],.205,.178,brass,M.metal,6,true);
      }
    }
    pennant(f.at(0,h,0),h*(x>1?.132:.17),red);
  }

  function frigate(m){
    const lip=hull(m,14.4,3.42,4.22,[[-.61,.59,0x642e20],[-.08,.88,0xb76931],
      [.091,.933,0xcb8145],[.153,.956,ink],[.34,1,navy],[.39,1.012,gold],
      [.72,1.006,biscuit],[.778,1.018,ink],[.926,.973,navy],[.958,.988,brass],
      [1,.98,gold]],0xd5a363);
    for(const s of both){
      for(let j=0;j<11;j++){
        const x=(j-5)*2.12,y=2.41+.38*(x/10.6)**2,z=3.55-.47*(x/10.6)**4;
        const f=m.at(x,y,z*s,(s<0?PI:0)+s*.216*(x/10.6)**3);
        f.box(0,0,0,1.21,.97,.18,oak,M.wood);
        f.box(0,0,.098,1.02,.82,.16,ink,M.wood);
        f.box(0,.485,.32,1.12,.107,.63,red,M.wood);
        f.rod([0,-.045,.12],[0,-.045,.724],.246,.188,iron,M.metal,8);
        f.rod([0,-.045,.66],[0,-.045,.78],.23,.22,brass,M.metal,8,true);
        f.rod([0,-.045,.78],[0,-.045,.796],.15,.15,ink,M.metal,8,true);
      }
      for(let j=0;j<11;j++){
        const a=lip[s===1?23-j:j],b=lip[s===1?22-j:j+1];
        const at=(t,h)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+h,a[2]+(b[2]-a[2])*t];
        for(let i=0;i<3;i++)line(m,at(i/3,-.03),at(i/3,.69),.056,oak);
        for(const h of [.31,.69])line(m,at(0,h),at(1,h),.065,h>.5?brass:oak);
      }
      // The cutwater, headrails and stays converge at the bowsprit cap.
      for(let j=0;j<3;j++){
        const a=[11,3.92+j*.37,s*2.52],b=[14.3,4.36+j*.36,s*.61];
        line(m,a,b,.095,brass);
        line(m,b,[16.46,5.91+j*.22,.07*s],.078,gold);
      }
      line(m,[12.8,2.44,s*1.6],[20.33,8,0],.063,iron);
      line(m,[-13.65,5.48,1.89*s],[-8.75,22.26,0],.066,iron);
    }
    // Stern gallery with individual lantern panes and a stepped cornice.
    const stern=m.at(-12.28,4.78,0,-PI/2);
    stern.box(0,.72,0,4.98,2.18,4,navy,M.wood);
    for(const s of [0,PI/2,-PI/2]){
      const f=stern.at(0,0,0,s),span=s?3.88:5.21,d=s?2.49:2.02;
      for(let j=-2;j<=2;j++){
        const x=j*span/5;
        ledge(f,x,.85,d,.149*span,1.25,.12,brass,M.metal);
        face(f,x,.85,d+.135,.114*span,1.02,0xffcf62,51);
        face(f,x,.85,d+.148,.118*span,.09,oak);
        face(f,x,.85,d+.149,.063,1.02,oak);
      }
    }
    for(const y of [.07,1.63,1.93])stern.box(0,y,0,5.49,.18,4.38,y===1.63?red:gold,M.wood);
    for(const s of both){
      const p=stern.at(2.33*s,1.98,1.83);
      p.turn([[0,.19,iron],[.38,.26,brass],[.52,.38,0xffe786],[1.1,.37,0xffad31],
        [1.17,.43,iron],[1.49,.068,iron]],6,M.light,false);
    }
    for(const x of [-5.6,3.22]){
      m.box(x,4.44,0,2.9,.55,2.4,oak,M.wood);
      for(let j=-4;j<=4;j++)m.box(x+j*.31,4.75,0,.18,.1,2.31,biscuit,M.wood);
    }
    for(const x of [-6.4,-3.2,2.35,5.7,9.78])adult(m.at(x,4.22+.43*(x/10)**2,2.26,.55*x),1.68,x<0?lime:red,navy,1);
    m.rod([12.39,4.27,0],[20.44,8.07,0],.234,.109,teak,M.wood,9,true);
    const masts=[[-8.75,23.5,4.12],[-.62,31.8,4.86],[7.84,27,4.61]];
    for(const [x,h,w] of masts)rig(m,x,h,w,lime);
    for(let j=0;j<2;j++){
      const [x,h]=masts[j],[u,y]=masts[j+1];
      for(const t of [.74,.95])line(m,[x,h*t,0],[u,y*(t-.073),0],.048,oak,M.fabric);
    }
    const tip=[20.34,8.03,0],peak=[7.84,25.9,0];
    line(m,tip,peak,.061,oak);
    const point=(i,j)=>{
      const v=i/10,u=j/6;
      return [20.1-v*(9.07-1.24*u),8.23+v*(12.99-11.72*u),1.77*sin(v*PI)*sin(u*PI)+.57*v*u];
    };
    for(let i=0;i<10;i++)for(let j=0;j<6;j++){
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1);
      const color=j===5?0xe45a33:j%2?white:lime;
      if(i)m.quad(a,b,c,point(i,j+1),color,M.fabric);
      else m.tri(a,b,c,color,M.fabric);
    }
    line(m,point(10,6),[9,4.68,1.7],.057,oak);
  }

  // Nelson's Dockyard. The Copper and Lumber Store backs onto an open
  // gallery. The two rows of sail loft pillars stand free beside the slip.
  function sash(m,x,y,z,c){
    ledge(m,x,y,z,1.48,2.2,.12,lime,M.wood);
    face(m,x,y,z+.13,1.21,1.91,0x214257,51);
    for(const s of both){
      face(m,x,y+s*.321,z+.149,1.24,.082,lime);
      const f=m.at(x+s*.745,y,z+.16,-s*.2);
      ledge(f,s*.316,0,0,.62,2.12,.081,c,M.wood);
      for(let j=0;j<7;j++)face(f,s*.31,.256*(j-3),.096,.47,.104,tint(c,.6),M.wood);
    }
    face(m,x,y,z+.15,.08,1.92,lime);
    ledge(m,x,y-1.11,z,1.73,.14,.29,white);
  }

  function storehouse(m){
    const butter=0xe6b467,shutter=0x116c61,slate=0x7a5345;
    m.box(0,3.98,0,22.4,8.05,7.44,butter,brick);
    for(const y of [.34,3.94,7.86])m.box(0,y,0,22.8,y===.34?.72:.29,7.79,y===.34?0xb19678:lime,ashlar);
    hip(m,0,8.06,0,22.62,7.68,3.93,2.36,slate,M.wood);
    line(m,[-8.92,12,0],[8.92,12,0],.146,oak);
    for(const yaw of [0,PI,PI/2,-PI/2]){
      const f=m.at(0,0,0,yaw),n=sin(yaw)**2>.5?1:3,z=n===3?3.735:11.216;
      for(let j=-n;j<=n;j++){
        const x=j*3.13;
        if(!j&&n===3){
          arch(f,0,.03,z+.02,2.62,3.54,lime,oak,.26,.26,9);
          for(let i=-3;i<=3;i++)face(f,i*.341,1.21,z+.047,.239,2.32,teak,M.wood);
          for(const y of [.37,2.07])face(f,0,y,z+.061,2.24,.109,iron);
        }else if(n===3)sash(f,x,2.08,z,shutter);
        else if(!j)sash(f,0,2.09,z,shutter);
        if(n===3||!j)sash(f,x,5.86,z,shutter);
      }
      if(n!==3)continue;
      for(let j=-2;j<=2;j++){
        const x=3.63*j;
        f.box(x,8.91,2.284,1.74,2.37,2.18,butter,brick);
        ledge(f,x,9.12,3.39,1.29,1.51,.1,lime);
        face(f,x,9.13,3.51,1.08,1.29,navy,51);
        face(f,x,9.13,3.52,.083,1.29,lime);
        face(f,x,9.13,3.53,1.08,.104,lime);
        hip(f,x,10.05,2.27,2.13,2.61,.91,.28,slate,M.wood);
      }
    }
    m.box(0,3.94,4.87,22.48,.26,2.39,oak,M.wood);
    m.box(0,7.11,4.96,22.74,.19,2.66,shutter,M.wood);
    m.quad([-11.38,7.21,6.35],[11.38,7.21,6.35],[11.38,7.87,3.71],[-11.38,7.87,3.71],slate,tile);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*3.11;
      m.box(x,3.56,5.77,.25,7.12,.27,lime,M.wood);
      for(const y of [3.71,7])for(const s of both)if(i+s>=0&&i+s<=7)
        line(m,[x,y-.81,5.77],[x+s*.79,y,5.77],.098,lime);
    }
    for(let i=0;i<=70;i++)m.box((i-35)*.311,4.56,5.78,.086,.97,.117,lime,M.wood);
    m.box(0,5.05,5.78,22.32,.154,.2,shutter,M.wood);
    for(const x of [-7.3,4.6,6.2])adult(m.at(x,4.07,5.21,x*.45),1.72,x<0?pink:turquoise);
    m.box(0,3.73,6.16,11.38,1.85,.29,shutter,M.wood);
    relief(m.at(.12,3.14,6.32),"ANTIGUA",1.17,lime);
  }

  function dockyard(m,q,world){
    const edge=[[-19.1,1.47],[-18.64,-8.4],[-14,-15.08],[11.47,-15.7],[17.22,-11.64],
      [19.43,-6.27],[19.63,1.47]];
    const course=(y,f,c)=>edge.map(([x,z])=>[x*f,y,z*f,c]);
    const top=course(1.75,1,0xc3ac85);
    m.skin([course(-4,.975,0x493e37),course(.37,.99,0x60564a),course(.61,.994,0x9d8164),
      course(1.48,.991,0xba9873),course(1.52,1,0xe7d2a3),top],ashlar,false);
    m.cap(top,[0,1.75,-6,0xcbb693],ashlar);
    for(const x of [-15,-9,-3,3,9,15])world.circle(m.at(x,0,-4),5.58);
    const quay=m.at(0,1.75,0);
    for(let j=-9;j<=9;j++){
      const x=2*j;
      m.box(x,1.64,1.47,1.96,.237,.34,tint(0xdac29a,q(.83,1.12)),ashlar);
      if(j%2)continue;
      m.box(x,.65,1.71,.36,2.52,.34,oak,M.wood);
      m.box(x,1.69,1.71,.41,.19,.4,iron,M.metal);
      quay.at(x,0,.56).turn([[0,.32,iron],[.16,.33,iron],[.21,.19,iron],[.64,.18,iron],
        [.69,.31,iron],[.79,.31,iron]],8,M.metal);
    }
    storehouse(quay.at(-4.23,0,-7.72));
    for(const x of [9.44,15.46])for(let i=0;i<4;i++){
      const f=quay.at(x,0,.24-3.52*i);
      f.turn([[0,1.03,0x8c7151],[.55,.99,0xb69870],[.72,.87,0xdbc699],
        [7.28,.81,0xd4ad73],[7.54,.88,0xe4c89e],[7.82,.82,0xc7a172]],12,ashlar,false);
      for(const y of [1,3.8,6.16])f.turn([[y,.878,0x8d755a],[y+.09,.88,0xb79866]],12,ashlar,false,false);
    }
    for(const [x,z] of [[-16.94,-4.24],[11.31,-8.53],[6.68,-1.23],[-12.6,-1.39]]){
      blooms(quay.at(x,0,z),q,x>0?pink:0xff6042);
    }
    coconut(quay.at(-16.12,0,-5),q,12.41,.63);
    coconut(quay.at(13.71,0,-7.46),q,14.78,-1.19);
    for(let i=0;i<6;i++){
      const f=quay.at(11.45+i%3*1.17,0,-1.54-Math.floor(i/3)*1.23);
      f.turn([[0,.44,oak],[.19,.47,iron],[.28,.5,teak],[.67,.53,teak],
        [1.01,.5,iron],[1.11,.47,teak],[1.29,.43,biscuit]],8,M.wood);
    }
    m.ladder(6,1.76,-.8,1.75,iron);
    frigate(berth(world,m.at(-1.9,0,8.32,.084),28.3,6.98,1));
  }

  function cannon(m,s){
    const p=(u,v=0)=>[s*u,s*(.42+.37*u),s*v];
    const bands=[[-.42,.51,brass],[-.16,.92,iron],[.21,1,iron],[.35,1.06,brass],
      [.56,1,iron],[2.6,.81,iron],[2.69,.89,brass],[2.85,.88,iron],
      [4.1,.71,iron],[4.29,.89,brass],[4.63,.88,brass]];
    for(let i=1;i<bands.length;i++){
      const [a,r]=bands[i-1],[b,d,c]=bands[i];
      m.rod(p(a),p(b),r*s,d*s,c,M.metal,10,i===bands.length-1);
    }
    m.rod(p(4.63),p(4.68),.602*s,.598*s,0x11151d,M.matte,10,true);
    for(const side of both){
      m.box(.85*s,0,side*s,3.49*s,1.23*s,.38*s,teak,M.wood);
      m.rod(p(.89,side*.88),p(.89,side*1.35),.31*s,.29*s,brass,M.metal,7,true);
    }
  }

  function battery(m){
    m.turn([[0,2.91,oak],[.46,3.8,brass],[.83,3.83,iron],[2.68,3.63,teak],
      [2.91,3.84,brass],[3.29,3.73,biscuit]],12,M.wood,false);
    for(const s of both){
      cannon(m.at(.84*s,3.73,0,s===1?0:PI),1.013);
      const p=m.at(s*1.94,1.86,3.04,.43*s);
      p.rod([0,0,-.24],[0,0,.26],1.29,1.25,oak,M.wood,11,true);
      p.rod([0,0,.25],[0,0,.34],.84,.77,brass,M.metal,11,true);
      p.rod([0,0,.3],[0,0,.57],.31,.295,iron,M.metal,8,true);
    }
    for(const x of [-.42,.42])orb(m,x,5.18,0,.45,.45,iron,M.metal,1,7);
  }

  function shipBadge(m){
    hull(m.at(0,.64,0),4.77,1.48,1.56,[[-.39,.69,oak],[.21,.92,navy],
      [.75,1,gold],[1,1,navy]],teak);
    for(let j=-1;j<=1;j++){
      const h=10.42-1.61*j*j,f=m.at(j*3.08,0,0);
      post(f,0,0,2.04,h,.132,oak);
      for(const i of [0,1])canvas(f.at(0,h*(i?.915:.613),.11,.5),i?1.26:1.55,h*.249,i?white:lime,false);
      pennant(f.at(0,h,0),1.94,red);
    }
    for(const s of both)for(let i=-3;i<=3;i++)m.box(i*1.14,1.61,s*(1.46-i*i*.033),.51,.42,.18,ink);
    line(m,[4,2,0],[6.26,3.44,0],.118,teak);
    m.tri([4.32,7.05,0],[4.61,3.31,.48],[6.22,3.55,0],lime,M.fabric);
  }

  function hammock(m){
    const point=(u,v)=>[u*3.42,.68+1.24*u*u+.48*v*v,v*(1.19-.86*u*u)];
    for(let i=-8;i<8;i++)for(let j=-4;j<4;j++)m.quad(point(i/8,j/4),
      point((i+1)/8,j/4),point((i+1)/8,(j+1)/4),point(i/8,(j+1)/4),[red,gold,lime,aqua][(j+4)%4],M.fabric);
    for(const s of both){
      line(m,point(s,-1),point(s,1),.072,oak);
      for(let i=-4;i<=4;i++)line(m,point(s,i/4),[s*4.75,2.93,0],.038,biscuit,M.fabric,4);
    }
  }

  function antiguaShore(m,q,i,world){
    const options=[[14.1,9.75,4.85,.11,true],[13.93,9.85,1.3,-.24],[13.18,9.79,3.5,.21,true],
      [13.92,10.5,1.77,.06],[13.54,8.72,1.64,-.25]];
    const p=cay(m.at(0,0,i===4?-2.4:0),q,world,...options[i]);
    if(i===0){
      // Embrasures and the old magazine at Fort Berkeley.
      const a=p.at(-3.17,0,-1.35,.17);
      a.box(0,2.22,0,7.41,4.51,5.55,0xc49b67,rubble);
      a.box(0,4.51,0,7.86,.31,5.96,lime,ashlar);
      hip(a,0,4.65,0,7.88,5.94,2.7,.23,0x874838,tile);
      arch(a,0,.02,2.82,1.63,3.25,lime,oak,.19,.36);
      for(const side of both)for(const y of [1.58,2.76])face(a,side*2.35,y,2.81,.42,.65,ink);
      for(let j=-4;j<=4;j++){
        const f=p.at(0,0,0,j*.252).at(0,0,6.52);
        f.box(0,.45,0,1.84,1.65,1.32,0xc39c6e,rubble);
        if(j%2)cannon(f.at(0,1.59,0,-PI/2),.395);
        else f.box(0,1.96,0,1.72,1.52,1.32,biscuit,ashlar);
      }
      coconut(p.at(5.43,0,-1.88),q,10.51,1.07);
      blooms(p.at(2.07,0,.44),q);
    }else if(i===1){
      for(const s of both)coconut(p.at(4.28*s,0,0),q,s>0?12:9.85,s*1.42);
      hammock(p);
      coconut(p.at(-1.03,0,-4.22),q,13.12,-2.16);
      for(const x of [-6.6,6.8,-3.95])blooms(p.at(x,0,1.76),q,x<0?pink:white);
    }else if(i===2){
      // Water-worn flutes along the Pillars of Hercules.
      for(let j=-5;j<=5;j++){
        const y=8.71+1.31*cos(j*.91)+q(-.62,.92),f=p.at(j*1.96,-2.5,3.41-.19*j*j);
        f.turn([[0,1.78,0x946549],[2.56,1.39,0xc1986a],[y*.6,1.14,0xe2bb85],
          [y*.84,1.71,0xe8c797,.27,-.11],[y,1.81,0xffdf9f,.19,-.49],
          [y+1.07,1.43,0xc69b69,.06,-.83],[y+1.41,1.08,reed,.08,-.85]],9,M.rock,false);
      }
      coconut(p.at(-3.45,0,-3.49),q,11.72,-1.77);
      coconut(p.at(4.3,0,-4.14),q,11.2,1.25);
      for(const x of [-6.42,0,6.42])blooms(p.at(x,0,5.48-.101*x*x),q,x?red:white);
    }else if(i===3){
      const f=p.at(-2.37,0,-.63,.14);
      for(const s of both)for(const t of both)post(f,3.6*s,2.47*t,-.24,4.95,.18,oak);
      f.box(0,1.02,0,7.46,2.11,5.1,aqua,M.wood);
      f.box(0,2.09,0,7.98,.24,5.58,lime,M.wood);
      for(let j=0;j<4;j++)hip(f,0,4.19+j*.31,0,9.51-j*.94,7.26-j*.74,3.04-j*.29,2.4,
        j%2?0xc58533:0xd9a94f,M.wood);
      for(let j=-4;j<=4;j++){
        const x=j*.79;
        f.box(x,1.05,2.62,.13,1.94,.09,teak,M.wood);
        for(let l=0;l<2;l++)orb(f,x,2.49,2.28-.67*l,.37,.391,j<0?gold:0x9cbe39,M.matte,1,5);
      }
      for(const s of both){
        f.box(0,4.17,3.54*s,9.21,.19,.16,oak,M.wood);
        for(let j=-15;j<=15;j++){
          const x=j*.292,y=3.63+.098*sin(j*4);
          f.tri([x-.25,4.27,3.49*s],[x+.26,4.27,3.49*s],[x+.1,y,3.71*s],
            j%2?biscuit:0xe6a13d,M.fabric);
        }
        line(f,[s*3.59,3.08,2.48],[s*2.39,4.3,2.48],.119,teak);
        f.box(2.07*s,2.29,2.73,3.51,.21,.162,teak,M.wood);
        for(const x of [1.11,2.97])f.box(s*x,2.33,2.73,.108,.41,.162,oak,M.wood);
      }
      bunting(f.at(0,3.97,3.21),7.27,.39);
      adult(f.at(2.26,0,3.32,-.64),1.91,red,navy,1);
      adult(f.at(3.43,0,4.22,-1.89),1.69,lime,blue,-1);
      coconut(p.at(4.53,0,-.46),q,12.72,1.9);
      coconut(p.at(-6.48,0,-2.71),q,9.87,-1.56);
      blooms(p.at(4.37,0,1.8),q,pink);
    }else{
      const f=berth(world,m.at(2.36,0,10.32,-.23),7.6,2.34,2);
      skiff(f,blue);
      post(f,.64,0,.4,10.92,.1,iron);
      line(f,[-3.34,2.06,0],[.64,1.96,0],.096,iron);
      const sail=(u,v)=>[.58-3.83*u*(1-v),2.13+8.54*v,.92*sin(u*PI)*(1-v)];
      for(let j=0;j<8;j++)for(let l=0;l<6;l++){
        const a=sail(l/6,j/8),b=sail((l+1)/6,j/8),c=sail(l/6,(j+1)/8);
        if(j===7)f.tri(a,b,c,red,M.fabric);
        else f.quad(a,b,sail((l+1)/6,(j+1)/8),c,[aqua,white,gold,red][j>>1],M.fabric);
      }
      f.tri([.82,9.48,0],[.93,2.25,.25],[3.28,1.65,0],white,M.fabric);
      for(const x of [-5.47,-2.38,4.22])coconut(p.at(x,0,-.26*x),q,10.81+1.87*cos(x),x*.4);
      for(const x of [-4.6,1.38])blooms(p.at(x,0,3),q,x<0?white:pink);
    }
  }

  atlas.add("antigua",{main:dockyard,shore:antiguaShore,emblem:shipBadge,barrier:battery,
    view:{distance:71,x:6.14,z:4,width:46.5,angle:.08}});

  // Barbados. Narrow fusiform body, expanded pectoral fins with radiating
  // rays and a long lower fork to kick the fish clear of the surface.
  function flyingFish(m,s,detail){
    const p=(x,y,z)=>[x*s,(4.15+y-.24*x)*s,z*s];
    const colors=[aqua,0x2283b5,navy,0x175081,aqua,0xb3edeb,white,white,0xa0e7e2,turquoise];
    const body=[[-4.82,.095],[-4.34,.677],[-3.61,.948],[-2.65,1.17],[-1.4,1.22],
      [.5,1.03],[1.89,.63],[3.32,.27],[3.83,.21]].map(([x,r])=>
        colors.map((c,i)=>[...p(x,r*sin(TAU*i/10),r*.81*cos(TAU*i/10)),c]));
    m.skin(body,M.metal);
    m.cap(body[0],p(-4.83,0,0),M.paint,true);
    m.cap(body.at(-1),p(3.88,0,0),M.metal);
    for(const t of both){
      const center=p(-3.64,.18,.674*t);
      m.rod(center,p(-3.64,.18,1.021*t),.41*s,.305*s,gold,M.metal,9,true);
      m.rod(p(-3.64,.18,.975*t),p(-3.64,.18,1.047*t),.245*s,.222*s,ink,M.paint,8,true);
      const wing=(u,v)=>{
        const lift=sin(PI*u);
        return p(-2.44+(.68*u+(3.05+3.4*u)*v),.2+.22*u+v*(4.41-4.03*u+1.6*lift),
          t*(.77+(2.51+1.12*lift)*v+.32*sin(PI*v)));
      };
      for(let j=0;j<10;j++){
        const a=j/10,b=a+.1,l=wing(a,0),r=wing(b,0),u=wing(a,.81),v=wing(b,.81);
        m.quad(l,r,v,u,j%2?0x23a2b3:0x4bcad0,M.metal);
        m.quad(u,v,wing(b,1),wing(a,1),j<8?navy:gold,M.paint);
        if(detail)m.rod(l,wing(a,1),.064*s,.029*s,j%2?lime:0x77e2c4,M.metal,4);
      }
      const a=p(3.2,.23*t,.18*t),b=p(5.72,t>0?1.87:-2.34,0),c=p(4.44,0,0);
      m.tri(a,b,c,blue,M.paint);
      m.tri(a,b,p(4.31,.37*t,.31*t),aqua,M.metal);
      m.tri(a,c,p(3.36,-.23*t,-.18*t),navy,M.paint);
      m.tri(p(.13,-.45,.42*t),p(3.19,-1.86,1.26*t),p(1.34,-.13,.46*t),gold,M.paint);
    }
    m.tri(p(.42,.91,0),p(2.84,1.52,0),p(2.61,.31,0),navy,M.paint);
  }

  // Gilt trident on a round shield, with a broken shaft.
  function medallion(m,r){
    m.rod([0,0,-.377*r],[0,0,0],.74*r,1.04*r,brass,M.metal,28);
    for(const [z,d,c] of [[.06,1.06,brass],[.112,1,blue],[.16,.83,gold]]){
      m.rod([0,0,0],[0,0,z*r],r*d,r*d,c,c===gold?M.light:M.paint,28,true);
    }
    const p=(x,y)=>[x*r,y*r,.177*r];
    for(const s of [-1,0,1]){
      const x=.418*s,y=s?.336:.507;
      const a=p(x,y),b=p(.35*s,-.17);
      line(m,a,b,r*.061,ink,M.metal,6);
      m.tri(p(x-.14,y-.035),p(x+.14,y-.035),p(x+.038*s,y+.194),ink,M.metal);
      if(s)line(m,b,p(0,-.245),r*.06,ink,M.metal,5);
    }
    line(m,p(0,-.109),p(0,-.63),r*.082,ink,M.metal,7);
  }

  // A double-headed bass drum. Paired rope loops link the hoops, with
  // dark leather tensioners alternating around the shell.
  function drum(m,r,h,near){
    const n=near?36:20,rows=[[0,.96,lime],[.044,1.045,brass],[.096,1.045,lime],
      [.127,1.016,blue],[.186,1,red],[.49,1,0xca1e35],[.813,1,red],[.876,1.016,blue],
      [.913,1.045,lime],[.96,1.045,brass],[1,.961,lime]].map(([y,d,c])=>
        Array.from({length:n},(_,i)=>[...polar(-i*TAU/n,d*r,y*h),tint(c,i%2?.87:1)]));
    m.skin(rows,M.wood,false);
    for(const s of [0,1]){
      const a=s?h:0;
      m.cap(s?rows.at(-1):rows[0],[0,a,0,white],M.fabric,!s);
    }
    const bands=near?16:10;
    for(let i=0;i<bands;i++){
      const a=(i+.5)*TAU/bands;
      const bottom=polar(a,r*1.066,h*.089);
      for(const s of both){
        const top=polar(a+s*PI/bands,r*1.066,h*.926);
        line(m,bottom,top,r*.025,gold,M.metal,5);
        if(s===1&&near){
          m.rod(polar(a+PI/bands,.988*r,h*.926),top,r*.056,r*.057,brass,M.metal,7,true);
          m.rod(polar(a,.988*r,h*.089),bottom,r*.062,r*.062,iron,M.metal,7,true);
        }
      }
      if(near){
        const p=m.at(0,0,0,a);
        p.box(0,.204*h,r*1.064,.126*r,h*.065,r*.038,oak,M.wood);
      }
    }
    if(near)for(const yaw of [0,PI])medallion(m.at(0,h/2,0,yaw).at(0,0,1.093*r),r*.422);
  }

  function mallets(m,r){
    for(const s of both){
      const tip=[s*r*1.05,r*.71,s*r*.065];
      const p=[-s*r*.392,-.096*r,s*r*.065];
      m.rod(p,tip,r*.071,r*.043,0xe69d47,M.wood,8,true);
      m.rod([s*.861*r,r*.604,s*.065*r],tip,r*.083,r*.064,brass,M.metal,7,true);
      orb(m,...tip,r*.183,r*.19,red,M.fabric,1,8);
      m.rod([tip[0],tip[1]-.031*r,tip[2]],[tip[0],tip[1]+.047*r,tip[2]],
        .19*r,.185*r,gold,M.paint,9);
    }
  }

  // Each sugar cane stool carries long arched blades and a pale plume.
  function cane(m,q,count,w,h){
    for(let j=0;j<count;j++){
      const f=m.at((j+.5-count/2)*w/count,0,q(-1.28,1.24),q(-PI,PI));
      const y=q(.71,1.23)*h,lean=y*q(.054,.253),r=.033*y,c=tint(0xa6b539,q(.74,1.13));
      const stalk=t=>[lean*t*t,y*t,0];
      f.rod(stalk(0),stalk(.65),r,r*.83,mix(c,oak,.36),M.wood,4);
      f.rod(stalk(.65),stalk(1.06),r*.85,r*.26,c,M.wood,4);
      for(let k=0;k<6;k++){
        const a=f.at(0,0,0,k*2.39);
        a.tri([-.18,-.21,0],[.19,-.21,.03],[.15,y*(.28+.117*cos(k)),.17*y],k%2?reed:leaf,M.fabric);
      }
      for(let i=0;i<6;i++){
        const t=.32+i*.118,l=y*q(.308,.617),a=f.at(...stalk(t),i*2.39);
        const p=(u,v)=>[u*l,l*u*(.314+i*.121-1.08*u),v*l*.102*(1-u*.5)];
        const leafColor=i<2?0x758636:i<4?0x579530:c;
        a.tri(p(0,0),p(.36,-1),p(.36,1),leafColor,M.fabric);
        a.quad(p(.36,1),p(.36,-1),p(.71,-.63),p(.71,.63),leafColor,M.fabric);
        a.tri(p(.71,.63),p(.71,-.63),p(1,0),tint(leafColor,.91),M.fabric);
      }
      if(!(j%3)){
        const plume=f.at(...stalk(1.023));
        plume.turn([[0,r*.31,biscuit],[r*2.11,r*1.47,0xf4d392,r],
          [r*5.42,r*.94,lime,2*r],[8*r,r*.09,white,3*r]],4,M.fabric);
      }
    }
  }

  // Perforated veranda trim. The drooping fret ends frame a row of
  // small diamond-shaped openings and have an actual thickness.
  function lace(m,w,n,c=lime){
    const b=w/n;
    m.box(0,0,0,w,.127,.146,c,M.wood);
    for(let j=0;j<n;j++){
      const x=b*(j-(n-1)*.5);
      for(const s of both){
        const l=[x+s*b*.45,-.04,0],u=[x,-.48*b,0];
        line(m,l,u,.082*b,c,M.wood,4);
        m.tri(l,[x+s*b*.53,-.42*b,0],[x+s*.186*b,-.068,0],c,M.wood);
      }
      m.rod([x,-.43*b,0],[x,-.696*b,0],.136*b,.039*b,c,M.wood,5);
    }
  }

  function chattel(m,color,roof,tall){
    const h=tall?7.54:4.47;
    const shutters=tall?0x186c76:0x93424b;
    for(const s of both)for(const t of both)m.box(2.86*s,-.33,2.31*t,.81,3.49,.82,0xaf9270,ashlar);
    m.box(0,(h+.94)/2,0,6.69,h-.94,5.19,color,M.wood);
    for(const y of [.98,h])m.box(0,y,0,6.89,.27,5.34,white,M.wood);
    if(tall)m.box(0,4.27,0,6.87,.17,5.32,lime,M.wood);
    for(const yaw of [0,PI]){
      const f=m.at(0,0,0,yaw),z=2.611;
      f.tri([-3.37,h,z],[3.37,h,z],[0,h+3.01,z],color,M.wood);
      for(let i=-1;i<=1;i++)face(f,0,h+1.26+i*.241,z+.038,1.04-.114*i,.163,shutters);
      for(const s of both){
        const x=s*3.79;
        if(!yaw)f.quad([x,h-.08,3.04],[x,h-.08,-3.04],[0,h+3.16,-3.04],[0,h+3.16,3.04],roof,M.metal);
        line(f,[x,h-.08,3.05],[0,h+3.16,3.05],.124,white);
        if(!yaw){
          for(let j=-5;j<=5;j++)line(f,[x,h-.066,j*.54],[0,h+3.19,j*.54],.053,tint(roof,1.13),M.metal,4);
        }
      }
      for(let j=0;j<(tall?2:1);j++){
        const base=1.07+j*3.19;
        for(const s of both){
          const x=s*2.06;
          if(yaw){
            face(f,x,base+1.79,z+.04,1.41,1.75,shutters);
            face(f,x,base+1.79,z+.051,.091,1.79,white);
          }else sash(f,x,base+1.73,z,shutters);
        }
        ledge(f,0,base+1.34,z,1.52,2.68,.083,white,M.wood);
        face(f,0,base+1.29,z+.111,1.31,2.58,shutters,M.wood);
        for(let l=0;l<4;l++)face(f,.289*(l%2?1:-1),base+.66+1.22*(l>>1),z+.146,.462,.94,tint(shutters,.71));
        for(const s of both)face(f,s*3.26,base+1.64,z+.056,.17,3.3,white);
      }
    }
    for(const s of both){
      const f=m.at(0,0,0,s*PI/2);
      for(const x of [-1.23,1.23]){
        ledge(f,x,h-1.72,3.36,1.52,2.25,.04,white,M.wood);
        face(f,x,h-1.71,3.418,1.27,2.07,shutters,M.wood);
        for(let i=-3;i<=3;i++)face(f,x,h-1.71+i*.237,3.43,1.18,.08,tint(shutters,.62));
      }
    }
    m.box(0,1.02,3.47,6.87,.22,1.88,biscuit,M.wood);
    for(let j=0;j<5;j++)m.box(0,.92-.2*j,4.56+.31*j,2.09,.43,.33,0xeac079,ashlar);
    for(let i=0;i<4;i++)m.box((i-1.5)*2.12,h/2+.24,4.16,.155,h-1.07,.162,white,M.wood);
    if(tall){
      m.box(0,4.21,3.47,6.94,.229,1.91,lime,M.wood);
      m.box(0,5.23,4.23,6.84,.14,.12,lime,M.wood);
      for(let j=-11;j<=11;j++)m.box(.29*j,4.74,4.23,.093,.99,.087,lime,M.wood);
    }
    m.quad([-3.55,h-.23,4.59],[3.55,h-.23,4.59],[3.55,h+.42,2.56],[-3.55,h+.42,2.56],roof,M.metal);
    lace(m.at(0,h-.23,4.58),7.1,13);
  }

  function bunting(m,w,drop){
    const p=t=>[w*(t-.5),drop*4*t*(t-1),.072*sin(t*16)];
    for(let i=0;i<12;i++){
      const a=i/12,b=a+1/12;
      line(m,p(a),p(b),.028,iron,M.fabric,4);
      const [x,y,z]=p(a+.043);
      m.tri(p(a+.005),p(b-.005),[x+.12,y-.084*w,z+.17],[blue,gold,blue,pink,lime,aqua][i%6],M.flag);
    }
  }

  function drummer(m,c,s){
    const skin=s===1?0x753e29:0x9b5438;
    for(const t of both){
      m.rod([t*.21,.02,.079*t],[t*.087,.96,0],.065,.102,navy,M.fabric,5);
      const elbow=[t*.32,1.14,.176],fist=[.26*t,1.28+t*.081*s,.452];
      m.rod([t*.17,1.39,0],elbow,.089,.074,c,M.fabric);
      line(m,elbow,fist,.061,skin);
      line(m,fist,[t*.146,1.059,.827],.027,lime);
    }
    m.turn([[.83,.183,c],[1.37,.273,c],[1.53,.125,c]],7,M.fabric);
    orb(m,0,1.641,0,.151,.202,skin,M.matte,1,7);
    m.turn([[1.723,.31,biscuit],[1.759,.32,gold],[1.779,.201,red],[1.931,.14,biscuit]],9,M.wood);
    const pan=m.at(0,0,.835);
    pan.turn([[.63,.32,iron],[.93,.44,aqua],[1.02,.47,lime],
      [1.052,.41,iron],[.949,.25,0x768699]],12,M.metal);
    for(const t of both)line(pan,[.34*t,0,0],[.28*t,.72,0],.036,iron,M.metal);
  }

  function pavilion(m,q,world){
    const p=cay(m,q,world,21.21,16.91,2.13,-.05,true);
    for(const s of both){
      chattel(p.at(13.23*s,0,-2.81,-s*.083),s===1?0xff7965:0x15c6b1,s>0?blue:0xd43c32,true);
      coconut(p.at(14.03*s,0,5.48),q,13.07,s*.46);
      blooms(p.at(11.93*s,0,6.52),q,pink);
      cane(p.at(5.3*s,0,-9.41),q,11,8.48,5.49);
    }

    // The concert platform has a stone arcade and two projecting wings.
    p.box(0,1,1.2,18.19,2.1,17.92,0xb06846,brick);
    p.box(0,2.09,1.21,18.7,.32,18.47,lime,ashlar);
    for(let i=-3;i<=3;i++)arch(p,2.44*i,0,10.19,1.89,1.78,lime,0x624540,.21,.17,7);
    for(let j=0;j<10;j++){
      const y=2.25-.219*j;
      p.box(0,y/2-.38,10.51+.343*j,4.76,y+.76,.421,biscuit,ashlar);
    }
    for(const s of both){
      const x=8.23*s;
      for(const z of [-6.43,.34,7.19]){
        const column=p.at(x,2.24,z);
        column.turn([[0,.814,navy],[.37,.86,white],[.5,.71,gold],[1.18,.71,turquoise],
          [1.52,.59,white],[1.69,.548,navy],[13.17,.449,aqua],[13.45,.54,white],
          [13.71,.56,gold],[14.07,.738,blue],[14.58,.78,white],[14.79,.837,lime]],10,M.wood,false);
        for(const a of both){
          if(abs(z+a*3)<9)line(column,[0,12.41,0],[0,14.61,a*2.35],.184,lime);
          line(column,[a*.518,1.48,0],[a*.438,13.34,0],.071,biscuit);
        }
        line(column,[0,12.39,0],[-s*2.71,14.85,0],.16,lime);
      }
      p.box(x,9.78,.41,.69,.76,14.24,turquoise,M.wood);
      for(const z of [-3.02,3.77])bunting(p.at(x,14.31,z,PI/2),6.57,.96);
      line(p,[2.52*s,.111,13.56],[2.52*s,2.54,10.01],.17,lime);
      drummer(p.at(4.85*s,2.25,8.96,-s*.21),s>0?pink:gold,s);
      for(let j=0;j<4;j++)adult(p.at(s*(6.62+.51*j),2.25,9.23+.46*sin(j*4),s*j*.39),
        q(1.58,1.88),[gold,turquoise,white,pink][j],navy,s);
    }
    p.box(0,17.02,.41,20.23,.57,16.41,navy,M.wood);
    p.box(0,17.54,.41,20.76,.59,16.88,lime,M.wood);
    p.box(0,17.91,.41,21.18,.234,17.29,gold,M.wood);
    for(const yaw of [0,PI]){
      const f=p.at(0,0,.41,yaw);
      lace(f.at(0,16.99,8.183),20.01,25);
      f.box(0,17.05,8.379,14.32,2.21,.372,navy,M.wood);
      for(const y of [15.96,18.12])f.box(0,y,8.39,14.49,.18,.39,gold,M.wood);
      relief(f.at(.21,16.37,8.58),"BARBADOS",1.389,white,M.paint,1.13);
      for(const s of both){
        if(!yaw)lace(f.at(10.03*s,17.01,0,s*PI/2),16.33,21);
        bunting(f.at(5.56*s,15.92,8.71),8.52,.687);
      }
    }

    // Stepped turquoise roof with radial sheet-metal ribs, a vented
    // octagonal lantern and a flying-fish wind vane at its apex.
    const roof=p.at(0,18.01,.41);
    const outline=(w,d,y,c)=>[[w,y,-d,c],[w,y,d,c],[-w,y,d,c],[-w,y,-d,c]];
    const rims=[outline(10.84,8.95,0,0x026475),outline(8.67,7.04,.78,turquoise),
      outline(7.87,6.29,1.37,0x148b9c),outline(2.89,2.66,5.97,0x128980)];
    roof.skin(rims,M.metal,false);
    roof.cap(rims[3],[0,5.97,0,aqua],M.metal);
    for(let j=0;j<4;j++){
      const count=j%2?17:13;
      for(let i=0;i<count;i++){
        const point=r=>r[j].map((x,u)=>x+(r[(j+1)%4][u]-x)*i/count);
        for(let l=0;l<3;l++)line(roof,point(rims[l]),point(rims[l+1]),
          i?.055:.13,i?0x53c7b5:gold,M.metal);
      }
    }
    roof.turn([[5.91,3.31,gold],[6.22,3.35,lime],[6.49,2.98,navy],[8.93,2.98,navy],
      [9.07,3.56,white],[9.36,3.54,gold],[9.83,2.69,aqua],[12.15,.36,blue]],8,M.wood,false,true,PI/8);
    for(let i=0;i<8;i++){
      const f=roof.at(0,0,0,TAU*i/8);
      for(const x of [-1,0,1])f.box(x,7.72,2.81,.131,2.59,.18,lime,M.wood);
      for(let j=0;j<4;j++)f.box(0,6.75+j*.49,2.86,2.25,.148,.11,turquoise,M.wood);
      line(f,[1.34,9.39,3.26],[0,12.15,.299],.075,gold,M.metal);
    }
    post(roof,0,0,11.86,15.48,.114,brass);
    const vane=world.move(roof.at(0,12.28,0),t=>[0,0,0,.62*sin(t*.71)+.23*sin(1.3*t)]);
    flyingFish(vane,.545,true);

    // Keep the pivot on the beam: the shell, sticks and slings all swing
    // as one rigid assembly, with space beneath for the performers.
    p.box(0,16.47,2.79,16.69,.94,.87,teak,M.wood);
    const d=world.move(p.at(0,16.16,2.79),t=>[0,0,0,.076*cos(1.09*t),.282+.046*sin(t*1.03),.134*sin(t*1.91)]);
    const radius=5.26;
    for(const s of both)for(const t of both){
      line(d,[s*.23,0,0],[s*4.29,-4.28,t*3.284],.126,brass,M.metal);
      line(d,[s*.16,0,0],[s*4.24,-4.29,t*3.13],.066,lime,M.fabric);
    }
    drum(d.at(0,-11.27,0),radius,7.31,true);
    mallets(d.at(0,-4.06,radius*1.117),radius);
    for(const s of both)d.rod([s*1.68,-4.41,4.91],[s*1.68,-4.41,6.37],.29,.306,brass,M.metal,8,true);

    // The sea stairs pass through the sloping rock to the landing below.
    for(let i=0;i<11;i++)m.box(0,1.988-.213*i,14.13+i*.348,4.88,.45,.427,0xe7be86,ashlar);
    for(const s of both)post(m,s*2.73,17.27,-1.69,1.13,.191,oak);
    skiff(berth(world,m.at(-5.71,0,17.73,.14),7.6,2.34,5),pink);
  }

  function windmill(m,world){
    // Morgan Lewis: tapered coral-stone tower, cap, long tail pole and
    // four lattice sails on a common horizontal shaft.
    m.turn([[-.24,4.27,0xa67652],[.76,4.22,0xc79962],[.89,4.03,lime],
      [7.82,2.96,0xcca370],[8.21,3.01,biscuit],[8.26,3.11,iron],
      [8.57,3.16,teak],[10.27,3.06,oak],[10.63,3.23,iron],[11.52,.98,0x674838]],16,ashlar,false);
    for(const yaw of [0,PI,PI/2,-PI/2]){
      const f=m.at(0,0,0,yaw);
      if(yaw===0||yaw===PI)arch(f,0,.03,4.02,1.76,3.46,biscuit,oak,.26,.24,7);
      ledge(f,0,5.75,3.37,1.16,1.33,.16,lime);
      face(f,0,5.76,3.54,.81,1.05,navy);
    }
    line(m,[0,9.33,-2.62],[0,0,-8.84],.215,teak);
    line(m,[0,9.32,2.67],[0,9.32,5.06],.492,iron,M.metal,9);
    const wheel=world.move(m.at(0,9.32,4.92),t=>[0,0,0,0,0,.45+.37*t]);
    wheel.rod([0,0,-.34],[0,0,.48],.67,.63,teak,M.wood,9,true);
    for(let i=0;i<4;i++){
      const a=i*PI/2,p=(x,y,z=0)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
      wheel.rod(p(0,0),p(0,6.61),.18,.091,oak,M.wood);
      line(wheel,p(1.59,1.58,.36),p(1.59,6.48,.36),.065,oak);
      for(let j=0;j<=8;j++){
        const y=1.61+j*.61;
        line(wheel,p(-.31,y),p(1.73,y,.39),.057,teak);
        if(j>0)wheel.quad(p(.08,y-.61,.03),p(1.49,y-.61,.354),p(1.49,y,.354),p(.08,y,.03),lime,M.fabric);
      }
    }
  }

  function stack(m,q,r,h){
    const edge=Array.from({length:15},(_,j)=>[j*TAU/15,q(.85,1.09),q(-.09,.098)]);
    const row=(y,f,c)=>edge.map(([a,b,d])=>[
      (f*b*cos(a)+.21*y)*r,h*(y+d*.31),r*b*f*sin(a),tint(c,1+d*1.72)]);
    const top=row(1,.54,0x999757);
    m.skin([row(-.4,.51,0x5b4530),row(.06,.61,0x785544),row(.35,.47,0x8d7252),
      row(.46,.56,0xbf945d),row(.54,.91,0x866447),row(.69,1.07,0xd1a87e),
      row(.74,1.06,0xf5c999),row(.82,.97,0xcdab83),row(.91,.91,0xe5cc9d),top],M.rock,false);
    m.cap(top,[.26*r,h*1.07,0,0xb0a16b],turf);
  }

  function wagon(m){
    for(const s of both){
      for(const x of [-1.97,1.97]){
        const f=m.at(x,1.1,s*1.57),rim=j=>[cos(j*PI/6),sin(j*PI/6),0];
        for(let l=0;l<12;l++){
          line(f,rim(l),rim(l+1),.115,iron,M.metal,5);
          line(f,[0,0,0],rim(l),.063,oak,M.wood,4);
        }
        f.rod([0,0,0],[0,0,s*.269],.262,.241,teak,M.wood,6,true);
      }
      for(let j=-1;j<=1;j++)post(m,j*2.35,s*1.27,1.26,3.19,.126,oak);
      for(let j=0;j<3;j++)m.box(0,1.84+.49*j,1.27*s,5.89,.216,.12,red,M.wood);
    }
    m.box(0,1.29,0,5.98,.37,2.86,teak,M.wood);
    for(let j=0;j<26;j++){
      const y=1.69+.38*Math.floor(j/5),z=(j%5-2)*.456;
      m.rod([-3.03-.43*cos(j*5),y,z],[3.17+.54*sin(j*2.91),y+.24*cos(j),z],
        .225,.196,[reed,biscuit,0xc5ac47][j%3],M.wood,5,true);
    }
  }

  function barbadosShore(m,q,i,world){
    if(i===1){
      // Isolated pedestals in front of a remnant of grassy terrace.
      const p=cay(m.at(0,0,-5.42),q,world,10.94,6.24,2.85,.04,true);
      cane(p,q,21,11.67,4.89);
      coconut(p.at(4.62,0,-1.62),q,9.74,2.23);
      for(const [x,z,r,h] of [[-5.51,2.63,4.97,10.52],[4.36,5.92,3.39,5.56],[9.67,2.14,2.36,4.45]]){
        const f=m.at(x,0,z);
        stack(f,q,r,h);
        world.circle(f,r*.62);
      }
      for(const phase of [0,1.74]){
        const fish=world.move(m.at(0,0,11.87-.67*phase),t=>{
          const u=((t+phase)%4)/4;
          return [7-14*u,17.8*u*(1-u)-3.36,0,0,0,Math.atan(2.54*(u-.5))];
        });
        flyingFish(fish,.217,false);
      }
      return;
    }
    const dims=i===0?[13.94,11.83,2.14,.11,true]:i===2?[14,10.13,1.88,-.22]:
      i===3?[13.26,10.88,2.75,.18,true]:[12.64,12,3.78,-.118,true];
    const p=cay(m,q,world,...dims);
    if(i===0){
      windmill(p.at(-1.63,0,.37,-.071),world);
      cane(p.at(5.89,0,-.79,1.17),q,23,9.95,4.6);
      cane(p.at(-7.21,0,.37,1.88),q,13,6.97,3.44);
    }else if(i===2){
      wagon(p.at(1.34,0,3.91,.37));
      for(let j=0;j<2;j++)cane(p.at(0,0,-3.95+j*2.39),q,19,14.68,6.42-j*2.18);
      coconut(p.at(-6.34,0,1.17),q,11.27,-1.53);
      adult(p.at(-2.33,0,4.08,.82),1.85,blue);
    }else if(i===3){
      chattel(p.at(1.44,0,-1.56,-.21),0xffad31,0xc64944,false);
      cane(p.at(-5.71,0,-.71,1.37),q,17,7.77,5.56);
      cane(p.at(6.23,0,.74,1.69),q,12,6.46,4.03);
      blooms(p.at(4.39,0,3.27),q);
      bunting(p.at(1.78,4.12,2.89,-.21),5.87,.45);
      adult(p.at(.79,1.14,2.18),1.76,red);
    }else{
      // The old crushing house has lost part of its roof.
      const a=p.at(-1.87,0,-.91,.26);
      a.box(0,2.61,0,9.21,5.42,6.32,0xc6946b,rubble);
      a.box(0,5.28,0,9.48,.29,6.59,biscuit,ashlar);
      for(const yaw of [0,PI])for(let j=-1;j<=1;j++)
        arch(a.at(0,0,0,yaw),j*2.94,.04,3.186,2.17,4.39,lime,0x472e29,.211,.19,7);
      for(let j=-4;j<=4;j++){
        const x=j*1.06;
        line(a,[x,5.29,-3.43],[x,7.83,0],.131,oak);
        if(j<1)line(a,[x,7.83,0],[x,5.24,3.44],.131,oak);
      }
      a.quad([-4.67,5.35,3.48],[.35,5.35,3.48],[.35,7.91,0],[-4.67,7.91,0],0x96402a,tile);
      a.at(2.94,0,-1.08).turn([[0,1.74,0x975139],[6.71,1.43,0xb85f36],
        [13.32,.81,0xd48c53],[13.46,1.04,oak],[14.16,1.09,0xca7748],
        [14.23,.66,iron],[13.65,.61,ink]],12,brick,false);
      cane(p.at(5.71,0,-.14,1.4),q,21,10.23,6.27);
      cane(p.at(-2.32,0,4.99),q,17,8.99,3.02);
    }
  }

  atlas.add("barbados",{main:pavilion,shore:barbadosShore,
    emblem:m=>flyingFish(m,1,true),
    barrier(m){drum(m,3.79,5.47,false);mallets(m.at(0,5.72,0),3.7)},
    view:{distance:71,x:5.45,z:1}});
})();
