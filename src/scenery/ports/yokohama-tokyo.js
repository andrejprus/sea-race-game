(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,ashlar,brick,rubble,tile,turf,adult,seat,light,face,arch,relief,sprays}=k.shore;
  const {sin,cos,PI,abs}=Math;
  const both=[-1,1], ink=0x172637, steel=0x577183, silver=0xadc4c9, bone=0xfffae9;
  const teak=0xb9804c, brass=0xffb537, gold=0xffde74, tide=0x147292, sky=0x87e5fa;
  const coral=0xf14023, cobalt=0x213566, plum=0x301944, pink=0xff409f, mint=0x3bffec;
  const round=(n,point)=>Array.from({length:n},(_,i)=>point(i*TAU/n,i));
  const beam=(m,a,b,r,c,mat=M.metal)=>m.rod(a,b,r,r,c,mat,4);
  const mid=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
  const cable=(m,row,r,c,mat)=>{
    for(let i=1;i<row.length;i++)beam(m,row[i-1],row[i],r,c,mat);
  };

  // Closed extrusions in the plane of a facade. The radial section includes
  // a rear wall so even an oblique view under an eave shows a solid rim.
  function rim(m,r,w,d,c,mat,n=32) {
    const row=(radius,z,col)=>round(n,a=>[radius*cos(a),radius*sin(a),z,col]);
    const back=row(r+w,-d,tint(c,.73)),front=row(r+w,d,c);
    const inner=row(r-w,d,c),rear=row(r-w,-d,tint(c,.54));
    m.skin([front,back,rear,inner,front],mat,false);
  }

  // Polygonal docks have battered footings, an irregular dark tideline and
  // separate coping blocks. Fit foam to each edge instead of the bounding disc.
  function pier(m,q,world,edge,h,wall,cap,mat=ashlar) {
    const n=edge.length;
    const lip=(k,y,c)=>edge.map(([x,z])=>[x*k,y,z*k,c]);
    const stains=edge.map(()=>q(.18,.48));
    const tideLine=(k,y,c)=>edge.map(([x,z],i)=>[x*k,y+stains[i],z*k,tint(c,q(.86,1.08))]);
    const base=lip(.977,h-.32,wall),deck=lip(.996,h,cap);
    m.skin([lip(1,-4,tint(wall,.38)),tideLine(.994,-.42,tint(wall,.49)),
      tideLine(.978,0,tint(wall,.8)),base],ashlar,false);
    m.skin([base,lip(1,h-.26,tint(cap,.65)),lip(1,h-.087,cap),deck],M.matte,false);
    m.cap(deck,[0,h,0,cap],mat);
    for(let j=0;j<n;j++){
      const a=edge[j],b=edge[(j+1)%n],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
      const count=Math.ceil(len/4.7);
      for(let i=0;i<count;i++){
        const [x,z]=mid(a,b,(i+.5)/count);
        world.circle(m.at(x*.82,0,z*.82),Math.min(3.51,Math.hypot(x,z)*.208));
      }
    }
    return m.at(0,h,0);
  }

  function fender(m,h) {
    m.box(0,h*.415,0,.64,h*.98,.62,ink,M.matte);
    for(const s of both){
      m.box(s*.244,h*.423,.319,.082,h*.965,.064,0x263344,M.matte);
      for(const f of [.28,.69])m.box(.128*s,f*h,.321,.094,.094,.08,silver,M.metal);
    }
    m.box(0,h-.23,.07,.622,.14,.62,gold,M.paint);
    m.rod([0,h,-.83],[0,h+.5,-.83],.23,.16,steel,M.metal,7,true);
    m.rod([-.32,h+.43,-.83],[.32,h+.43,-.83],.104,.104,ink,M.metal,6,true);
  }

  function rail(m,w,c=steel,n=Math.ceil(w/2)) {
    for(let i=0;i<=n;i++)m.box(w*(i/n-.5),.5,0,.082,1.03,.082,c,M.metal);
    for(const h of [.48,1])m.box(0,h,0,w,.06,.062,h===1?silver:c,M.metal);
  }

  // Broad crowns spread into separate upright sprays on shorter side limbs.
  // The distinctive split fans are repeated at the edges and as fallen leaves.
  function fanLeaf(m,s,c) {
    const p=[0,0,0],l=[-.64*s,.88*s,.15*s],v=[-.14*s,1.1*s,-.11*s];
    const r=[.68*s,.89*s,.06*s],u=[.16*s,1.12*s,-.13*s],b=[0,.85*s,0];
    m.tri(p,l,v,c,M.fabric);
    m.tri(p,v,b,tint(c,.83),M.fabric);
    m.tri(p,b,u,tint(c,.92),M.fabric);
    m.tri(p,u,r,tint(c,1.12),M.fabric);
  }

  function ginkgo(m,q,h,shoots=7) {
    const bark=0x6e4b35,drift=q(-.058,.084)*h;
    const core=t=>[drift*t,h*t,.024*h*sin(t*4.2)];
    const color=mix(0xff6310,0xffa013,q(.23,.94));
    for(let i=0;i<4;i++){
      const a=i/5,r=h*(.026-a*.021);
      m.rod(core(a),core(a+.2),r,r-.0042*h,bark,M.wood,6);
    }
    for(let j=0;j<shoots;j++){
      const a=j*2.401+q(-.38,.38),t=j/shoots;
      const r=h*q(.139,.175)*(1-t*.7),y=(.47+.423*t)*h;
      const [x,,z]=core(.46+t*.5);
      const base=core(.18+.49*t),end=[x+cos(a)*r,y,z+sin(a)*r];
      const elbow=mid(base,end,.58);
      elbow[1]-=.042*h;
      m.rod(base,elbow,h*.014,h*.009,bark,M.wood,4);
      m.rod(elbow,end,h*.009,h*.004,bark,M.wood,4);
      const b=m.at(...end,a),w=h*(.132-.031*t),height=h*q(.17,.226);
      const col=mix(color,0xffab1a,t*.64);
      const ring=(v,f,k)=>round(5,u=>{
        const d=q(.81,1.16)*w*f;
        return [cos(u)*d,height*(v+q(-.08,.09)),sin(u)*d,tint(col,k*q(.8,1.11))];
      });
      const bottom=ring(-.72,.39,.61),top=ring(.69,.62,1.19);
      b.skin([bottom,ring(-.23,.87,.94),ring(.24,1,1.06),top],50);
      b.cap(bottom,[0,-height,0,tint(col,.51)],50,true);
      b.cap(top,[0,height,0,tint(col,1.15)],50);
      sprays(b,0,0,0,w,height,col,3);
      for(let u=0;u<5;u++){
        const d=u*1.257,level=q(-.61,.39),r=w*(1-.41*level*level);
        fanLeaf(b.at(r*sin(d),level*height,r*cos(d),d),w*q(.132,.319),mix(col,gold,q(.17,.86)));
      }
    }
    for(let i=0;i<13;i++){
      const a=i*2.401,r=q(.26,.26*h),x=r*cos(a),z=r*sin(a);
      m.tri([x-.132,.015,z],[x+.136,.018,z+.074],[x,.026,z-.18],tint(color,q(.8,1.16)),M.fabric);
    }
  }

  // The fan remains the fictional circuit's terminal. Its lower public deck
  // borrows the timber folds and sloping green shoulders of Osanbashi Pier.
  function sailHall(m,q) {
    m.box(0,2.44,-1.23,22.94,4.88,12.76,ink,M.metal);
    for(let i=0;i<4;i++){
      const a=m.at(0,0,-1.23,i*PI/2),w=i%2?12.76:22.94,d=i%2?11.47:6.38,n=i%2?7:13;
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5),bay=w/n;
        const door=i===0&&abs(x)<3;
        face(a,x,2.11,d+.031,bay-.103,4.07,door?0x1b546c:tint(tide,q(.51,1.04)),M.glass);
        a.box(x-bay*.5,2.14,d+.118,.125,4.28,.271,silver,M.metal);
        a.box(x,3.2,d+.096,bay,.131,.11,bone,M.paint);
        if(door){
          a.box(x,1.6,d+.122,.08,3.15,.095,silver,M.metal);
          for(const s of both)a.box(x+.19*s,1.43,d+.202,.065,.66,.13,brass,M.metal);
        }else a.box(x,.33,d+.111,bay,.28,.17,0x597686,M.metal);
        face(a,x,3.73,d+.05,bay*.71,.17,gold,M.light);
      }
    }
    m.box(0,4.197,-.7,23.91,.37,14.51,bone,M.paint);
    m.box(0,4.52,-.72,23.46,.32,14.12,0x245262,M.metal);
    // Keep the letters below the lowest passing cabin, even at midspan.
    const name=m.at(.13,2.952,6.699);
    name.box(0,.37,-.115,15.4,2.057,.42,ink,M.paint);
    relief(name.at(.21,-.293,.106),"YOKOHAMA",1.3,bone,M.light,1.27);
    for(const x of [-7.245,-3.66,0,3.66,7.245])
      beam(m,[x,4.26,5.336],[x,2.896,6.462],.093,steel);
    m.box(0,4.407,-8.288,20.226,.662,2.287,silver,M.metal);
    for(const x of [-9.817,-6.49,-3.194,0,3.194,6.49,9.817])
      beam(m,[x,0,-7.913],[x,4.219,-9.084],.157,steel);
    for(const s of both){
      const o=s*10.15;
      const p=(u,v,rise=0)=>[o+u,4.9+1.23*v+.391*sin(v*PI)+rise,5.75-13.1*v];
      for(let i=0;i<24;i++){
        const t=i/24,f=t+1/24;
        m.quad(p(-1.565,t),p(1.565,t),p(1.565,f),p(-1.565,f),tint(teak,q(.86,1.06)),M.wood);
        for(const v of both){
          const a=p(1.565*v,t),b=p(1.565*v,f);
          m.quad(a,b,[b[0],4.6,b[2]],[a[0],4.6,a[2]],steel,M.metal);
        }
        if(i>3){
          const x=.818*s;
          m.quad(p(x-.6,t,.058),p(x+.6,t,.058),p(x+.6,f,.058),p(x-.6,f,.058),
            tint(0x719f56,q(.89,1.09)),turf);
        }
      }
      beam(m,[o,0,6.226],[o,4.28,5.72],.19,bone,M.paint);
      beam(m,[o,0,6.226],[o+s*1.67,4.23,5.94],.122,bone,M.paint);
    }

    // Every second rib is recessed, creating a folded glass curtain wall.
    // Rise, sweep and the spacing of the mullions follow the same fan.
    const rib=(j,t)=>{
      const u=j/9-1,fold=j%2;
      const h=21.97-8.91*u*u-fold*1.56;
      return [u*(7.95+4.18*t),4.56+h*t,4.93+1.42*t-1.42*u*u-fold*1.11*t];
    };
    const roof=(j,t)=>{
      const [x,y,z]=rib(j,1);
      return [x*(1-.18*t),y-(y-4.77)*(1-cos(t*PI*.5)),z-(z+9.26)*sin(t*PI*.5)];
    };
    for(let j=0;j<=18;j++){
      const col=j%2?silver:bone;
      m.rod(rib(j,0),rib(j,1),.137,j%2?.13:.249,col,M.paint,6,true);
      if(!(j%2)){
        const [x,y,z]=rib(j,1),[u,v,w]=rib(j,0);
        beam(m,[u,v,w+.125],[x,y,z+.237],.061,bone,M.light);
      }
      const curve=Array.from({length:10},(_,i)=>roof(j,i/9));
      cable(m,curve,j%2?.11:.181,col,M.paint);
      if(!j)continue;
      for(let i=0;i<9;i++){
        const a=i/9,b=(i+1)/9,top=i===8;
        const A=rib(j-1,a),B=rib(j,a),C=rib(j,b),D=rib(j-1,b);
        const glaze=mix(j%2?0x163f69:0x15516e,j%2?0x2da7b7:0x75edfc,b);
        m.quad(A,B,C,D,tint(glaze,q(.91,1.07)),M.glass);
        if(top||i%2===0)beam(m,C,D,top?.204:.052,top?bone:steel,M.paint);
        if(i>3&&i<8){
          const mullion=mid(A,B,.5),tip=mid(D,C,.5);
          const pane=(u,v,t)=>{
            const [x,y,z]=mid(u,v,t);
            return [x,y,z+.077];
          };
          beam(m,mullion,tip,.045,silver);
          if(j%2)m.quad(pane(A,D,.216),pane(mullion,tip,.216),pane(mullion,tip,.712),pane(A,D,.712),
            tint(0x55bad5,.64+.044*i),51);
        }
        m.quad(roof(j-1,a),roof(j,a),roof(j,b),roof(j-1,b),
          j%2?tint(0xeeead6,q(.91,1.03)):tint(0x5395ac,q(.79,1.15)),j%2?M.paint:M.glass);
        if(top)beam(m,roof(j,1),roof(j-1,1),.16,bone);
      }
    }
    for(const s of both){
      const j=s<0?0:18,heel=rib(j,0),tail=roof(j,1);
      const point=(i,f)=>mid(heel,roof(j,i/9),f);
      for(let i=0;i<9;i++){
        m.tri(heel,roof(j,i/9),roof(j,(i+1)/9),tint(tide,.72+i*.036),M.glass);
        beam(m,heel,roof(j,i/9),.121,bone,M.paint);
        for(const t of [.29,.54,.76])beam(m,point(i,t),point(i+1,t),.047,silver);
      }
      beam(m,heel,tail,.165,silver);
    }
    // A deeply recessed, riveted porthole with two bronze returns and
    // radiating glazing bars rather than a gold decal on the wall.
    const lens=m.at(0,13.63,6.73);
    lens.rod([0,0,-2.16],[0,0,-.343],5.16,5.3,ink,M.metal,44,true);
    lens.rod([0,0,-.372],[0,0,-.287],4.852,4.852,0x105673,M.glass,44,true);
    rim(lens,5.02,.428,.52,brass,M.metal,48);
    rim(lens.at(0,0,.532),5.347,.088,.084,gold,M.light,48);
    rim(lens.at(0,0,.56),4.644,.087,.109,0xde8b26,M.metal,48);
    rim(lens.at(0,0,-.111),2.886,.086,.128,silver,M.paint);
    for(let j=0;j<24;j++){
      const a=TAU*j/24,u=cos(a),v=sin(a);
      lens.rod([5*u,5*v,.51],[5*u,5*v,.664],.108,.088,0x996021,M.metal,6,true);
      if(j%2===0)beam(lens,[0,0,-.17],[4.67*u,4.67*v,-.17],j%6?.068:.15,bone,M.paint);
    }
    lens.rod([0,0,-.24],[0,0,.34],.68,.46,brass,M.metal,12,true);
    lens.rod([0,0,.336],[0,0,.406],.321,.31,gold,M.light,12,true);
  }

  // The sixty suspended cars and the clock stay upright. A separate light
  // chase runs around the wheel, just in front of the triangular rim truss.
  function cosmoClock(m,world) {
    const hub=m.at(0,10.36,0),r=8.54;
    const p=(j,r,z)=>[r*cos(TAU*j/60),r*sin(TAU*j/60),z];
    for(const s of both){
      for(const v of both){
        const foot=[v*4.67,-10.36,s*2.14];
        hub.rod(foot,[0,0,1.31*s],.32,.19,0x1c897a,M.paint,7,true);
        beam(hub,foot,[0,-.13,s*1.06],.08,mint,M.light);
        hub.box(foot[0],-10,foot[2],1.2,.72,1.31,silver,ashlar);
      }
      rim(hub.at(0,0,s*.735),r,.128,.085,bone,M.paint,60);
      rim(hub.at(0,0,s*.735),r-.716,.066,.079,s>0?coral:steel,M.paint,60);
    }
    for(let j=0;j<60;j++){
      const s=j%2?1:-1;
      beam(hub,p(j,r,.736),p(j,r,-.736),.057,silver);
      beam(hub,p(j,r,.736),p(j+1,r-.716,.736),.066,brass,M.paint);
      beam(hub,p(j,1,.59*s),p(j,r-.716,.736*s),.052,j%3?bone:coral,M.paint);
      beam(hub,p(j,1,-.59*s),p(j+2,r-.716,-.736*s),.034,silver);
      const car=hub.at(...p(j,r,0));
      const paint=j%15===0?sky:[coral,0xff772e,0xe74659,0x15769a,0x007e73][Math.floor(j/3)%5];
      car.turn([[-.757,.276,paint,0,0,1.7],[-.619,.365,paint,0,0,1.65],
        [-.206,.365,0x18416a,0,0,1.65],[-.086,.278,paint,0,0,1.82]],6,M.paint,false);
      car.box(0,-.058,0,.174,.149,.95,steel,M.metal);
      car.box(0,-.41,.532,.414,.241,.077,0x1f5466,M.glass);
    }
    const chase=world.move(hub,t=>[0,0,0,0,0,.46*t]);
    for(let j=0;j<60;j++){
      const c=[mint,gold,pink,sky][Math.floor(j/15)];
      beam(chase,p(j,r-.416,.89),p(j+.79,r-.416,.89),.083,tint(c,.39+.043*(j%15)),M.light);
    }
    hub.rod([0,0,-1.57],[0,0,1.64],1.328,1.328,0x147f7a,M.paint,20,true);
    hub.box(0,0,1.744,4.297,1.793,.442,ink,M.paint);
    const clock=hub.at(0,0,1.975);
    relief(clock.at(-.972,-.55,0),"18",1.09,0xff9f33,M.light,.741);
    relief(clock.at(1.079,-.55,0),"45",1.09,0xff9f33,M.light,.741);
    for(const s of both)clock.box(0,s*.233,0,.13,.154,.179,gold,M.light);
    m.box(0,.527,0,5.44,1.054,3.671,0x257982,M.paint);
    m.box(0,1.092,0,5.72,.109,3.918,bone,M.metal);
  }

  // The rope follows a pair of shallow catenaries and half-turn sheaves.
  // Use one periodic distance parameter for the rope and every cabin.
  function airCabins(m,world) {
    const L=12.92,R=1.617,span=2*L,arc=PI*R,half=span+arc;
    const sag=x=>8.48+.857*((x/L)**2-1);
    function path(d){
      const u=d%half,s=d%(2*half)<half?1:-1;
      if(u<span){
        const x=s*(u-L);
        return [x,sag(x),s*R,s===1?0:PI];
      }
      const a=(u-span)/R;
      return [s*(L+R*sin(a)),8.48,s*R*cos(a),a+(s>0?0:PI)];
    }
    for(const s of both){
      const tower=m.at(L*s,0,0);
      tower.turn([[0,.677,ink],[.61,.665,steel],[.688,.414,silver],[7.954,.247,silver],
        [8.263,.623,steel],[8.46,.47,ink]],8,M.metal);
      tower.turn([[8.402,R,steel],[8.55,R,ink],[8.618,R*.96,silver],[8.719,.316,steel]],24,M.metal);
      const offset=s>0?0:half;
      cable(m,Array.from({length:19},(_,i)=>path(offset+i*span/18)),.046,ink);
      cable(m,Array.from({length:15},(_,i)=>path(offset+span+i*arc/14)),.046,ink);
      tower.box(0,8.941,0,.241,.444,.241,coral,M.light);
    }
    for(let j=0;j<3;j++){
      const car=world.move(m,t=>{
        const [x,y,z,yaw]=path(1.319*t+j*2*half/3+3.1);
        return [x,y,z,yaw,.028*sin(t*1.65+j),.016*sin(.8*t+j)];
      });
      car.box(0,-.081,0,.525,.142,.248,steel,M.metal);
      for(const s of both)beam(car,[0,-.085,0],[.67*s,-.834,0],.062,steel);
      const row=(y,w,d,c)=>[[w,y,-d*.61,c],[w,y,d*.61,c],[w*.73,y,d,c],[-w*.73,y,d,c],
        [-w,y,d*.61,c],[-w,y,-d*.61,c],[-w*.73,y,-d,c],[w*.73,y,-d,c]];
      const roof=row(-.77,.947,.641,bone),belly=row(-2.992,.895,.584,ink);
      const shade=j===0?0xfb6854:j===1?0x14aad0:0xffae22;
      car.skin([belly,row(-2.704,1.21,.812,shade),row(-2.17,1.217,.812,shade),
        row(-.983,1.143,.797,ink),roof],M.paint,false);
      car.cap(roof,[0,-.747,0,bone],M.paint);
      car.cap(belly,[0,-3.04,0,ink],M.metal,true);
      for(const s of both){
        const side=car.at(0,0,0,s>0?0:PI);
        for(const x of [-.546,0,.546])face(side,x,-1.584,.822,.469,.972,0x5ca7bf,M.glass);
        side.box(0,-2.57,.832,1.632,.071,.053,bone,M.light);
      }
    }
  }

  function yokohama(m,q,world) {
    const h=1.94;
    const top=pier(m,q,world,[
      [18.96,-8.69],[20.67,-4.23],[20.67,4.117],[17.71,10.664],
      [13.067,15.41],[-12.921,15.41],[-16.944,12.407],[-20.31,6.12],
      [-20.31,-6.11],[-17.536,-11.451],[-7.38,-15.86],[12.736,-14.876]
    ],h,0x646e6a,0xe4c49a,M.wood);
    for(let i=0;i<60;i++){
      const t=i/60,w=16.48-3.57*t;
      top.box(0,.021,7.09+t*8.01,2*w,.042,.129,tint(teak,q(.83,1.26)),M.wood);
    }
    for(const x of [-11.31,-7.12,-3.086,3.086,7.12,11.31])fender(m.at(x,0,15.208),h);
    for(const s of both){
      m.ladder(s*4.817,15.53,-.42,h);
      rail(top.at(s*8.567,.043,14.777),7.58);
      const p=top.at(17.331*s,.018,s>0?-1.881:7.665);
      p.turn([[0,1.212,0x526557],[.437,1.347,0x758674],[.579,1.317,0x729742]],10,ashlar);
      ginkgo(p.at(0,.568,0),q,s>0?6.586:7.837);
    }
    sailHall(top.at(-7.329,0,-.394),q);
    cosmoClock(top.at(11.681,0,6.298,.062),world);
    airCabins(top.at(0,0,11.246),world);
    // Freight and passengers are on the promenade below the two rope runs.
    for(const [x,z,c,a] of [[-8.32,7.78,coral,.25],[-7.29,8.52,bone,-1.34],
      [-.93,12.22,0x187687,-.88],[2.6,13.4,ink,1.07],[8.49,10.65,brass,-.6]]){
      const guest=top.at(x,.046,z,a);
      adult(guest,1.69,c,0x263e55,1);
      const bag=guest.at(.5,0,-.43);
      bag.box(0,.45,0,.427,.618,.337,0x8b3d22,M.fabric);
      for(const s of both){
        bag.box(s*.131,.56,0,.04,.961,.05,steel,M.metal);
        bag.box(s*.15,.099,0,.077,.156,.132,ink,M.matte);
      }
      bag.box(0,1,0,.322,.059,.074,ink,M.matte);
    }
  }

  // A small urban green grows over sandstone courses. Shifts in the
  // exposed strata break up the outline below the level planting bed.
  function bank(m,q,world,w,d,h,stone=0x9d8b72,top=0x819742) {
    const rim=round(w<6?19:31,a=>[w*cos(a),d*sin(a),.932+.04*cos(3*a)+q(-.047,.031),q(-.18,.11)]);
    const layer=(v,r,c,noise=0)=>rim.map(([x,z,b,e])=>{
      const size=r+b*noise;
      return [size*x,v+e*h*noise,size*z,tint(c,q(.83,1.07))];
    });
    const tide=layer(.16,0,stone,1),lip=layer(h,.786,top);
    m.skin([layer(-3,.74,tint(stone,.37)),layer(-.23,.12,tint(stone,.57),.88),tide,
      layer(h*.43,.182,tint(stone,.86),.77),layer(h*.61,.158,stone,.82),
      layer(h*.78,.627,tint(stone,1.21),.267)],rubble,false);
    m.skin([layer(h*.78,.627,stone,.267),lip],turf);
    m.cap(lip,[0,h,0,top],turf);
    if(w>6)for(let i=0;i<rim.length;i+=3){
      const [x,z,b]=rim[i];
      const d=q(.32,.731),c=tint(stone,q(.64,.99)),tilt=q(-.14,.18);
      m.at(x*b*.991,0,z*b*.991,i*1.235).turn([[-.614,d*.871,tint(c,.57)],
        [.183,d,c,tilt,0,.81],[q(.383,.649),d*.58,tint(c,1.121),tilt*.62,0,.83]],5,rubble,false);
    }
    world.shoreline(m,tide,Math.min(w,d),1);
    return m.at(0,h,0);
  }

  function warehouse(m,q) {
    const red=0x9d4227,shadow=0x643520,slate=0x334049;
    m.box(0,4.17,0,19.01,8.34,6.23,red,brick);
    for(const s of both){
      const g=m.at(0,0,0,s<0?PI:0);
      g.tri([-9.628,8.31,3.133],[9.628,8.31,3.133],[0,10.712,3.133],red,brick);
      g.quad([-9.917,8.3,3.59],[.057,10.781,3.59],[.057,10.781,-3.59],[-9.917,8.3,-3.59],slate,tile);
      for(const v of both)beam(g,[9.85*v,8.306,3.56],[0,10.764,3.56],.145,silver,M.metal);
      g.box(0,8.217,3.218,19.53,.237,.316,shadow,brick);
      for(let j=0;j<7;j++){
        const x=(j-3)*2.65;
        g.box(x-1.25,4.09,3.212,.235,8.09,.206,0xae5230,brick);
        if(j%2){
          g.box(x,1.627,3.2,1.917,3.253,.134,tint(teak,q(.51,.91)),M.wood);
          for(const y of [.64,2.69])g.box(x,y,3.308,1.89,.081,.069,ink,M.metal);
        }else arch(g,x,.27,3.147,1.36,2.973,shadow,0x1d333e,.144,.146,6);
        for(const y of [4.995,6.975]){
          face(g,x,y,3.128,1.424,1.343,0x382627);
          face(g,x,y,3.143,1.19,1.153,j%3?ink:0xe9b471,51);
          face(g,x,y,3.156,.098,1.129,silver);
          face(g,x,y,3.159,1.178,.082,silver);
        }
      }
      g.box(0,3.737,3.658,19.361,.183,1.271,slate,M.metal);
      rail(g.at(0,3.828,4.186),19.122,ink,16);
      for(const x of [-9,-3,3,9])beam(g,[x,0,4.069],[x,3.712,4.069],.09,ink);
      const window=g.at(0,9.321,3.186);
      window.rod([0,0,0],[0,0,.12],.596,.596,ink,M.glass,12,true);
      rim(window.at(0,0,.1),.612,.078,.147,0xffcf9a,brick,12);
      const cap=g.at(9.542,0,0,PI/2);
      for(const y of [2.28,5.9])for(const x of [-1.34,1.34])arch(cap,x,y-1.44,0,1.22,2.68,shadow,ink,.12,.19,5);
    }
    m.box(0,10.776,0,.313,.229,7.317,steel,M.metal);
  }

  function marineTower(m,world){
    m.turn([[-.1,3.48,ink],[1.57,3.47,tide],[1.91,3.65,bone],[2.16,2.826,silver]],10,M.paint,false);
    const p=(j,i)=>{
      const r=2.63-1.86*(1-(1-i/6)**2),a=j*TAU/10;
      return [r*cos(a),2.08+i*1.72,r*sin(a)];
    };
    for(let j=0;j<10;j++)for(let i=0;i<6;i++){
      beam(m,p(j,i),p(j,i+1),.074,bone,M.paint);
      beam(m,p(j,i),p(j+1,i+1),.052,silver);
      beam(m,p(j,i+1),p(j+1,i+1),.046,steel);
    }
    m.turn([[12.187,.847,steel],[12.956,1.932,silver],[13.93,1.932,tide],
      [14.148,1.963,bone],[15.129,1.921,tide],[15.31,2.048,silver],[15.692,.871,bone]],14,M.metal,false);
    for(let i=0;i<14;i++){
      const p=m.at(0,0,0,(i+.5)*TAU/14);
      for(const y of [13.44,14.626])face(p,0,y,1.924,.713,.659,i%3?0x2d6885:gold,51);
    }
    m.rod([0,15.6,0],[0,17.009,0],.125,.092,bone,M.metal,6,true);
    const head=world.move(m.at(0,16.218,0),t=>[0,0,0,t*1.32]);
    head.rod([0,0,-.46],[0,0,.37],.19,.33,ink,M.metal,8,true);
    head.rod([0,0,.36],[0,0,.5],.318,.291,bone,M.light,8,true);
  }

  function sailHotel(m,q) {
    // Smooth leech on the outer face, narrow windows on the inner edge.
    const section=(t,c)=>{
      const a=-6.684+8.012*t*t,b=6.954-4.951*t;
      const d=2.41-.862*t,f=.3*(1-t),y=15.184*t+.76;
      return [[b,y,-d*.63,c],[b,y,d*.63,c],[b-.262,y,d,c],[(a+b)/2,y,d+f,c],
        [a+.246,y,d,c],[a,y,d*.63,c],[a,y,-d*.63,c],[a+.246,y,-d,c],
        [(a+b)/2,y,-d-f,c],[b-.262,y,-d,c]];
    };
    m.box(0,.504,0,15.77,1.008,6.823,silver,ashlar);
    for(let i=0;i<15;i++){
      const a=i/15,b=(i+.345)/15,t=(i+1)/15;
      const deck=section(b,bone),color=i%3?0x39889d:0x38718b;
      m.skin([section(a,bone),deck],M.paint,false);
      m.skin([section(b,color),section(t,color)],M.glass,false);
      for(const j of [1,2,4,5,7,9])beam(m,deck[j],section(t,color)[j],.068,bone,M.paint);
      if(i===14)continue;
      for(const j of [2,3,7,8]){
        const count=Math.ceil((7-i*.43)/1.07),high=section(t,bone);
        for(let l=1;l<count;l++){
          beam(m,mid(deck[j],deck[j+1],l/count),mid(high[j],high[j+1],l/count),.053,bone,M.paint);
        }
      }
    }
    const crown=section(1,bone);
    m.cap(crown,[1.658,15.99,0,bone],M.paint);
    for(const s of both){
      const p=m.at(0,0,3.591*s,s>0?0:PI);
      p.box(0,.686,.114,8.768,1.372,.63,0x206b77,M.glass);
      p.box(0,1.537,.163,9.16,.313,.81,silver,M.metal);
      for(let j=-4;j<=4;j++)p.box(j,.72,.484,.087,1.39,.112,tint(bone,q(.84,1)),M.paint);
    }
  }

  function liner(m,world) {
    const hull=world.move(m,t=>[0,0,.117*sin(t*.71),.012*sin(t*.36)],{length:4.29,beam:23.1,draft:.85});
    // A black hull with a raised bow and white boat decks, a buff funnel
    // carrying two red bands and fore and aft cargo derricks.
    const stations=[[-12,.29,.26],[-11.26,1.38,.16],[-8.23,1.969,.09],[-4.92,2.19,0],
      [1.71,2.19,0],[7.34,1.991,.09],[10.67,1.23,.466],[12.823,.092,.965]];
    const row=(height,c,w,f)=>both.flatMap(s=>(s<0?stations:[...stations].reverse()).map(([x,z,lift])=>
      [x*f,height+lift*w,s*z*w,c]));
    const deck=row(2.487,teak,1,1);
    hull.skin([row(-1.61,0x722d21,.61,.955),row(.061,0xa43923,.956,.97),
      row(.337,ink,.99,.988),row(2.016,0x172433,1,1),
      row(2.17,bone,1.005,1),row(2.332,ink,1,1),deck],M.paint,false);
    hull.cap(deck,[0,2.493,0,teak],M.wood);
    for(const s of both){
      const side=hull.at(0,0,0,s>0?0:PI);
      for(let i=1;i<stations.length-2;i++){
        const a=stations[i],b=stations[i+1],n=Math.ceil((b[0]-a[0])/.687);
        for(let j=0;j<n;j++){
          const [x,z,y]=mid(a,b,(j+.5)/n);
          side.rod([s*x,1.66+y,z-.05],[s*x,1.66+y,z+.05],.083,.078,0xacc7c2,M.glass,6,true);
        }
      }
      for(let j=0;j<3;j++){
        const y=3.046+j*1.124,w=13-2.057*j,d=1.963-j*.206;
        side.box(.1*s,y,d-.934,w,1.11,1.91,bone,M.paint);
        side.box(.1*s,y+.506,d,.134+w,.118,.731,0xe0cfa6,M.paint);
        for(let i=0;i<w-1;i++)face(side,.1*s+(i+.73)-w/2,y,d+.046,.661,.549,i%5?ink:gold,51);
      }
      rail(side.at(0,2.476,2.152),14.7,silver,12);
      for(const x of [-3.34,-.126,3.1]){
        const boat=side.at(x,4.579,2.117);
        for(const l of both)beam(boat,[l,0,-.52],[l,.74,.087],.057,silver);
        boat.turn([[0,.875,teak,0,0,.23],[.332,1.393,0xeaae49,0,0,.24],
          [.482,1.143,bone,0,0,.26]],8,M.fabric);
      }
      const mast=hull.at(8.149*s,2.681,0);
      mast.rod([0,0,0],[0,7.623,0],.132,.051,teak,M.wood,6,true);
      mast.box(0,6.482,0,.091,.092,2.31,brass,M.metal);
      beam(mast,[0,0,0],[s*2.761,3.567,0],.081,teak);
      beam(mast,[s*2.761,3.567,0],[0,7.012,0],.03,ink);
      beam(mast,[0,7.06,0],[s*3.273,.34,0],.025,ink);
    }
    beam(hull,[-8.149,9.738,0],[8.149,9.738,0],.026,ink);
    const chimney=hull.at(-.588,0,0);
    chimney.turn([[5.771,1.168,teak],[6.167,.85,0xf0bc53],[7.513,.85,coral],
      [7.749,.85,gold],[7.94,.85,coral],[8.194,.85,gold],[8.311,.895,ink],[8.843,.89,ink]],12,M.paint,false);
    hull.box(3.678,6.149,0,2.267,.973,3.412,ink,M.glass);
    hull.box(3.678,6.686,0,2.417,.136,3.652,bone,M.paint);
  }

  function yamashita(m,q,i,world) {
    if(i===0){
      const a=bank(m,q,world,14.8,11.61,1.627);
      a.box(0,.021,.9,21.04,.063,3.196,0xb19771,ashlar);
      for(const [x,h,z] of [[-8.628,10.8,-1.67],[-4.18,13.614,-1.989],[.778,15.37,-2.61],
        [6.236,11.813,-2.34],[9.92,8.27,-1.976],[-6.423,7.4,4.565],[4.713,9.621,4.189]]){
        ginkgo(a.at(x,0,z),q,h,h>11?7:5);
      }
      for(const x of [-2.633,3.278]){
        seat(a.at(x,.065,1.788,PI));
        light(a.at(x-1.451,.065,1.913,PI),4.261);
      }
      adult(a.at(1.46,.071,.782,-.926),1.724,0xbc4a23,ink,1);
    }else if(i===1){
      const a=pier(m,q,world,[[13,-6.42],[13.61,3.91],[9.6,9.18],
        [-9.72,9.18],[-13.47,5.13],[-12.41,-5.092],[-5.156,-8.66],[9.813,-8.66]],1.929,0x715946,0xb79374);
      warehouse(a.at(0,0,-1.74),q);
      for(const s of both){
        ginkgo(a.at(s*10.99,0,2.83),q,7.967+s*.926);
        fender(m.at(s*6.86,0,9.021),1.929);
        for(let n=0;n<3;n++)a.box(s*(5.327+n*.822),.5,4.353,.773,1,1.21,tint(teak,q(.73,1.03)),M.wood);
      }
      adult(a.at(2.529,0,4.629,-1.156),1.65,brass,ink,-1);
    }else if(i===2){
      const a=bank(m,q,world,13.189,12.273,1.59,0x938b77);
      marineTower(a.at(-2.586,0,-1.91),world);
      ginkgo(a.at(5.596,0,-2.369),q,12.347);
      ginkgo(a.at(2.886,0,2.818),q,7.117);
      ginkgo(a.at(-7.287,0,1.661),q,9.177);
      seat(a.at(-.054,0,5.063));
      light(a.at(-2.923,0,4.621),4.127,-.4);
      adult(a.at(-3.265,0,3.094),1.773,coral);
    }else if(i===3){
      const a=pier(m,q,world,[[10.33,-7.492],[13.94,-1.011],[9.53,7.486],[1.39,9.894],
        [-11.571,5.044],[-12.293,-2.419],[-5.451,-8.041]],1.92,0x6a7c7b,0xcac0a8);
      sailHotel(a.at(.216,0,-1.041,-.232),q);
      ginkgo(a.at(-8.931,0,1.992),q,7.5);
      ginkgo(a.at(8.749,0,-.762),q,9.479);
      for(const x of [-3,3])light(a.at(x,0,4.724),3.851,-.963);
      rail(a.at(3.885,0,8.42,.286),5.176);
    }else{
      const a=bank(m.at(-.268,0,-5.419),q,world,12.317,5.241,1.869);
      for(const x of [-7.336,-2.986,1.449,6.232])ginkgo(a.at(x,0,.04),q,q(6.6,11.9),5);
      liner(m.at(-.651,0,4.374,-.098),world);
    }
  }

  function wheelBadge(m) {
    const hub=m.at(0,5.729,0),r=4.318;
    for(const s of both){
      for(const v of both)beam(hub,[2.84*v,-5.728,1.68*s],[0,0,1.227*s],.184,0x08776c,M.paint);
      rim(hub.at(0,0,s*.799),r,.153,.102,bone,M.paint,24);
    }
    hub.rod([0,0,-1.423],[0,0,1.426],.767,.767,brass,M.metal,12,true);
    for(let j=0;j<12;j++){
      const x=r*cos(j*TAU/12),y=r*sin(j*TAU/12);
      beam(hub,[0,0,0],[x,y,0],.109,silver);
      beam(hub,[x,y,-.943],[x,y,.943],.107,steel);
      const car=hub.at(x,y,0),c=[coral,brass,tide][j%3];
      car.turn([[-1.137,.417,c],[-.743,.656,c],[-.29,.612,0x19617e],[-.07,.424,c]],6,M.paint,false);
    }
  }

  function glassCrest(m) {
    m.box(0,.419,0,8.108,.838,2.54,ink,M.metal);
    for(let j=-3;j<=3;j++){
      const h=9.533-.462*j*j,f=m.at(j*.972,0,0);
      const c=j%2?0x0d738b:0x41c1e1;
      f.turn([[.79,.587,ink,0,0,1.957],[2.518,.71,c,.064*j,0,1.837],
        [h-.674,.773,c,.352*j,-.971,1.127],[h,.413,bone,.397*j,-1.246,1.03]],5,M.glass,false);
      beam(f,[0,.819,.936],[.418*j,h,-.592],.087,bone,M.paint);
    }
    for(const s of both){
      const a=m.at(0,4.356,s*1.641,s>0?0:PI);
      a.rod([0,0,-.924],[0,0,-.118],2.116,2.143,tide,M.glass,20,true);
      rim(a,2.267,.281,.347,brass,M.metal,20);
      for(let i=0;i<8;i++){
        const ang=TAU*i/8;
        a.box(2.247*cos(ang),2.247*sin(ang),.363,.171,.171,.15,bone,M.paint);
      }
      for(const t of both)beam(a,[0,0,0],[t*1.587,1.387,0],.092,bone,M.light);
    }
  }

  atlas.add("yokohama",{
    main:yokohama,shore:yamashita,emblem:wheelBadge,barrier:glassCrest,
    view:{distance:63,x:7.45,height:31.114,angle:.124}
  });

  // Tokyo. Four bowed legs merge into a braced square shaft. The two
  // observation decks sit at 150/333 and 250/333 of the full height.
  function tokyoTower(m,H,full) {
    const red=0xff4d13,warm=0xff872d;
    const profile=full?[
      [0,.187],[.084,.15],[.157,.117],[.231,.093],[.289,.078],[.352,.065],
      [.408,.056],[.459,.049],[.522,.043],[.6,.035],[.679,.029],[.751,.023],[.81,.018]
    ]:[[0,.219],[.16,.128],[.278,.089],[.449,.061],[.596,.043],[.751,.027],[.81,.019]];
    const paint=f=>f<.45||Math.floor((f-.45)/(.55/7))%2===0?red:bone;
    for(let i=0;i<4;i++){
      const side=m.at(0,0,0,i*PI/2);
      const point=(j,s,v=1)=>[s*profile[j][1]*H,profile[j][0]*H,profile[j][1]*H*v];
      const rod=(a,b,w,c,mat=M.paint)=>beam(side,a,b,H*w,c,mat);
      for(let j=1;j<profile.length;j++){
        const [h,r]=profile[j],col=paint((h+profile[j-1][0])*.5);
        const base=point(j-1,-1),peak=point(j,-1);
        rod(base,peak,.0039+r*(full?.035:.069),col,full?M.paint:M.light);
        if(full){
          const edge=(row)=>{
            const [x,y,z]=point(row,-1);
            return [x,y,z+H*(.004+profile[row][1]*.03)];
          };
          rod(edge(j-1),edge(j),.0037,col,M.light);
        }
        if(h<=.235){
          const foot=point(j-1,-.72),head=point(j,-.72);
          rod(foot,head,.0056,red);
          rod(base,head,.0038,warm);
          rod(foot,peak,.0038,red);
          rod(peak,head,.0049,red);
          if(full){
            rod(base,mid(peak,head,.5),.0027,red);
            rod(mid(foot,base,.5),head,.0027,red);
          }
          continue;
        }
        rod(peak,point(j,1),.0042,col,M.metal);
        for(const s of both){
          rod(point(j-1,s),point(j,-s),full?.0034:.0062,col,h>.46?M.light:M.paint);
          if(full&&h<.6){
            rod(point(j-1,s),point(j,0),.0023,warm,M.light);
            rod(point(j-1,0),point(j,s),.0023,col);
          }
        }
      }
      const foot=point(0,-1);
      side.box(foot[0],.014*H,foot[2],.067*H,.031*H,.065*H,silver,ashlar);
      if(!full)continue;
      // The underside of each arch springs from the inside chord of
      // the pier. The curved lattice leaves the middle open to the sky.
      const arch=t=>[t*.107*H,(.233-.149*t*t)*H,(.093+.057*t*t)*H];
      for(let j=0;j<12;j++){
        const a=j/6-1,b=a+1/6;
        rod(arch(a),arch(b),.0058,red,M.light);
        if(j>1&&j<10){
          rod(arch(a),[H*a*.091,H*.261,H*.085],.0026,warm);
          rod(arch(b),[H*a*.091,H*.261,H*.085],.0026,red);
        }
      }
      const r=H*.084;
      side.box(0,H*.255,r,.177*H,.0083*H,.012*H,red,M.paint);
      for(let j=0;j<6;j++){
        const y=.054+j*.05;
        const x=j%2?.022:-.022;
        rod([x*H,y*H,.028*H],[-x*H,(y+.05)*H,.028*H],.0037,brass);
        side.box(x*H,y*H,.029*H,.019*H,.004*H,.019*H,silver,M.metal);
      }
    }
    if(full){
      m.box(0,H*.174,0,H*.047,H*.347,H*.047,0x842d25,M.metal);
      m.box(0,1.37,0,8.314,2.744,7.833,0x222e56,M.glass);
      m.box(0,2.649,0,8.548,.323,8.421,bone,M.paint);
      for(let i=0;i<4;i++){
        const side=m.at(0,0,0,i*PI/2);
        for(let x=-3;x<=3;x++)face(side,x,1.327,i%2?4.168:3.942,.848,1.69,x%2?sky:gold,51);
      }
    }
    for(const [h,w,d] of [[150/333,.189,.067],[250/333,.091,.045]]){
      const size=w*H,deck=m.at(0,h*H,0),height=H*d;
      const row=(y,r,c)=>round(8,a=>[size*r*.545*cos(a+PI/8),y*height,size*r*.545*sin(a+PI/8),c]);
      const low=row(-.586,.734,red),high=row(.473,1.059,red);
      deck.skin([low,row(-.431,1.01,warm),row(-.331,1.01,red),
        row(.329,.92,0x372533),row(.361,1.054,warm),high],M.paint,false);
      deck.cap(high,[0,height*.473,0,red],M.metal);
      deck.cap(low,[0,-height*.586,0,0x802623],M.metal,true);
      for(let i=0;i<4;i++){
        const side=deck.at(0,0,0,i*PI*.5);
        const n=full?(h<.5?7:4):1;
        for(let j=0;j<n;j++){
          const x=((j+.5)/n-.5)*size*.917,c=(j+i)%3?gold:0xff9a47;
          face(side,x,0,size*.512,size*.806/n,height*.47,c,M.light);
        }
        side.box(0,height*.352,size*.508,size*1.034,height*.09,size*.057,bone,M.light);
      }
    }
    for(let i=0;i<6;i++){
      const t=i/6,r=H*(.016-.011*t)*(full?1:1.75);
      m.rod([0,H*(.8+.192*t),0],[0,H*(.832+.192*t),0],r,r*.964,i%2?bone:red,M.light,6,true);
    }
    m.rod([0,H*.988,0],[0,H,0],H*.009,H*.007,coral,M.light,6,true);
  }

  // Set-back glass curtain walls have separate slab edges and a mixture
  // of occupied floors, blue shade and reflected night sky in each bay.
  function office(m,q,w,d,h,levels,trim,kind) {
    const taper=kind===1?.26:kind===2?.145:0;
    const wide=t=>w*(1-t*t*taper);
    const section=(t,c)=>{
      const x=wide(t)/2,y=h*t,z=d/2;
      return [[x,y,-z+.59,c],[x,y,z-.59,c],[x-.59,y,z,c],[-x+.59,y,z,c],
        [-x,y,z-.59,c],[-x,y,-z+.59,c],[-x+.59,y,-z,c],[x-.59,y,-z,c]];
    };
    const row=Array.from({length:levels+1},(_,i)=>section(i/levels,kind===1?ink:cobalt));
    m.skin(row,M.glass,false);
    m.cap(row.at(-1),[0,h,0,steel],M.metal);
    for(let j=0;j<levels;j++){
      const y=j*h/levels,roof=j===levels-1;
      const band=roof||j===3||j===levels-4;
      for(let i=0;i<8;i++){
        const next=(i+1)%8,a=row[j][i],b=row[j][next],c=row[j+1][next],e=row[j+1][i];
        const move=p=>[p[0]*1.011,p[1],p[2]*1.011];
        const at=(u,v)=>move(mid(mid(a,e,v),mid(b,c,v),u));
        if(i%2===1){
          beam(m,at(.51,0),at(.51,1),kind===2?.129:.091,
            j%5===0?bone:trim,kind===2||j%5===0?M.light:M.metal);
          continue;
        }
        const bays=Math.max(2,Math.round(Math.hypot(a[0]-b[0],a[2]-b[2])/1.07));
        for(let l=0;l<bays;l++){
          const x=(l+.083)/bays,u=(l+.917)/bays;
          const bright=q()<.296,col=bright?(q()<.71?0xffbe6e:bone):mix(0x295a87,0x6da4b9,q());
          m.quad(at(x,.143),at(u,.143),at(u,.843),at(x,.843),tint(col,q(.62,1.07)),bright?51:M.glass);
        }
        beam(m,at(0,.944),at(1,.944),band?.105:.052,band?trim:silver,band?M.light:M.metal);
        if(!j&&i===2){
          m.box(0,y+.336,d/2+.121,w*.742,.671,.29,steel,M.metal);
        }
      }
    }
    const crown=wide(1);
    m.box(0,h+.421,0,crown*.756,.872,d*.771,steel,M.metal);
    for(const s of both){
      const plant=m.at(s*crown*.196,h+.847,-.429);
      plant.box(0,.414,0,crown*.301,.885,d*.556,ink,M.metal);
      for(let i=0;i<4;i++)plant.box(0,.15+i*.184,d*.284,crown*.278,.076,.116,silver,M.metal);
    }
    if(kind===1){
      for(const s of both){
        const x=crown*.339*s,tip=h+(s>0?4.078:3.089);
        m.rod([x,h-.24,0],[x,tip,0],.159,.062,silver,M.metal,6);
        m.rod([x,tip-.05,0],[x,tip+.275,0],.102,.081,coral,M.light,6,true);
      }
    }
  }

  // Vertical enamel sign, 東京. Stroke coordinates run down from the top
  // of the box so the two characters stay legible from a boat.
  function kanji(m,w) {
    const strokes=[
      [0,1,8,1],[4,0,4,8],[1,2.14,1,5.25],[7,2.14,7,5.25],
      [1,2.14,7,2.14],[1,3.713,7,3.713],[1,5.24,7,5.24],
      [3.77,5.31,.123,7.832],[4.32,5.31,7.83,7.812],
      [4,10.36,4,11.38],[.13,11.492,7.843,11.492],[1.468,12.76,6.544,12.76],
      [1.468,12.76,1.468,15.14],[6.544,12.76,6.544,15.14],[1.468,15.14,6.544,15.14],
      [4,15.14,4,18.43],[4,18.43,2.811,18.09],[2.107,16.187,.358,17.989],[5.86,16.187,7.721,17.989]
    ];
    m.box(0,0,0,w*1.22,w*2.628,.452,plum,M.metal);
    for(const s of both)m.box(w*.597*s,0,.24,w*.044,w*2.628,.079,pink,M.light);
    const p=(x,y)=>[(x-4)*w/8,(9.248-y)*w/8,.277];
    for(const [x,y,a,b] of strokes)beam(m,p(x,y),p(a,b),.046*w,bone,M.light);
  }

  // Hand-drawn tiles on three sides of a triangular revolving sign. A
  // cherry blossom, a sunrise behind Fuji and a red-and-white koi.
  const panels=[
    [".....p.p.....","....pwpwp....","....ppwpp....","ppp.pwpwp.ppp",
     "pwwp.ppp.pwwp",".ppwpgggpwpp.","ppwwpgygpwwpp",".ppppgggpppp.",
     "...ppw.wpp...","..pwwp.pwwp..","..pwp...pwp..","...p.....p...","............."],
    [".............","......rrr....",".....rrrrr...","....rrrrrrr..",
     "....rrwwwrr..",".....wwwww...","....wwbwbww..","...bbbbbbbbb.",
     "..bbbbbbbbbbb",".bbbaaaaaaaaa","aawwaaaawwaaa","aaaaawwaaaaww","..aaaaaa....."],
    [".............","....gg.......","...ggrrg.....","...rwwrr.....",
     "ww.w.rrw..rr.","rwwwwwrrrwrrr","rrwwrrrwrrbwr","rwwwwrrwwwwrr",
     "ww..www.rrr..","...gwrg......","...gg........",".............","............."]
  ];
  function marquee(m,world) {
    const paint={p:pink,w:bone,y:brass,g:gold,a:mint,b:0x3784ff,r:0xff4b2c};
    const rotor=world.move(m,t=>[0,0,0,.246*t-.233]);
    const shell=(y,r,c)=>round(3,a=>[r*cos(a+PI/6),y,r*sin(a+PI/6),c]);
    const low=shell(-.831,6.175,steel),high=shell(.831,6.175,ink);
    rotor.skin([low,high],M.metal,false);
    rotor.cap(low,[0,-.831,0,steel],M.metal,true);
    rotor.cap(high,[0,.831,0,ink],M.metal);
    rotor.rod([0,-5.343,0],[0,5.34,0],.644,.528,steel,M.metal,8,true);
    for(let j=0;j<3;j++){
      const side=rotor.at(0,0,0,TAU*j/3),a=side.at(0,0,3.301),c=[mint,pink,gold][j];
      for(const s of both){
        beam(side,[0,s*5.01,0],[0,s*4.285,3.011],.22,steel);
        beam(side,[0,s*3.149,0],[2.419*s,s*1.471,3.011],.142,steel);
      }
      a.rod([0,0,-.31],[0,0,.185],5.083,5.083,0x190f3a,M.metal,32,true);
      rim(a,5.142,.241,.374,c,M.light);
      rim(a.at(0,0,.251),4.792,.074,.072,j===1?bone:pink,M.light);
      const tiles=panels[j];
      for(let y=0;y<13;y++)for(let x=0;x<13;x++){
        const symbol=tiles[y][x],cx=(x-6)*.672,cy=(6-y)*.672;
        if(Math.hypot(cx,cy)>4.487)continue;
        if(symbol===".")face(a,cx,cy,.197,.533,.523,0x382951,M.paint);
        else a.box(cx,cy,.234,.604,.604,.224,paint[symbol],M.light);
      }
    }
  }

  function train(m,world) {
    const railHeight=4.826;
    const line=m.at(0,railHeight,0);
    for(const x of [-15.472,-8.746,0,8.746,15.472]){
      const pillar=m.at(x,0,0);
      pillar.turn([[0,.76,ink],[.67,.711,steel],[3.673,.471,silver],[4.387,.872,steel]],8,ashlar);
      pillar.box(0,4.244,0,1.779,.471,3.136,steel,M.metal);
      for(const s of both)beam(pillar,[0,3.23,0],[1.043*s,4.357,0],.136,ink);
    }
    line.box(0,-.322,0,34.314,.648,2.619,steel,M.metal);
    for(const s of both){
      line.box(0,-.146,1.344*s,34.287,.127,.106,mint,M.light);
      line.box(0,.08,.696*s,34.113,.158,.15,silver,M.metal);
      const stop=line.at(s*15.009,0,0);
      for(const t of both)for(const d of both){
        stop.box(t*1.795,1.687,1.394*d,.16,3.47,.182,ink,M.metal);
      }
      stop.box(0,3.456,0,4.349,.303,3.162,bone,M.metal);
      stop.box(0,3.297,1.549,4.288,.216,.113,pink,M.light);
      stop.box(s*2.03,1.579,0,.26,3.29,2.86,0x283658,M.glass);
      const lift=m.at(15.01*s,0,-2.576);
      lift.box(0,3.722,0,2.771,7.443,2.196,ink,M.metal);
      for(const v of both){
        const wall=lift.at(0,0,0,v*PI*.5);
        for(let l=0;l<3;l++)face(wall,0,1.266+2.331*l,1.41,1.823,2.142,0x4792ad,51);
        lift.box(v*1.301,3.702,1.129,.098,7.371,.136,silver,M.metal);
        face(lift,v*.473,1.301,1.118,.907,2.524,tide,M.glass);
      }
      lift.box(0,2.798,1.136,1.96,.183,.135,gold,M.light);
      lift.box(0,7.488,0,2.978,.187,2.442,silver,M.metal);
    }
    // A two-car shuttle slows smoothly in the covered end stops.
    const car=world.move(line,t=>[10.903*sin(.312*t),.161,0]);
    for(const s of both){
      const cabin=car.at(s*2.817,0,0,s===1?0:PI);
      cabin.box(0,.222,0,4.683,.452,1.456,ink,M.metal);
      const ring=(x,w,roof,c)=>[[x,.435,w*.875,c],[x,.601,w,c],[x,roof-.324,w,c],
        [x,roof,w*.698,c],[x,roof,-w*.698,c],[x,roof-.324,-w,c],[x,.601,-w,c],[x,.435,-w*.875,c]];
      const back=ring(-2.688,.942,2.526,silver),front=ring(2.662,.753,1.661,bone);
      cabin.skin([back,ring(-2.41,1.063,2.618,bone),ring(1.837,1.063,2.618,bone),
        ring(2.371,.98,2.306,0xc0e0e7),front],M.paint,false);
      cabin.cap(back,[-2.688,1.5,0,silver],M.paint,true);
      cabin.cap(front,[2.662,1.044,0,bone],M.paint);
      cabin.quad([2.735,1.385,-.773],[2.735,1.385,.773],[2.184,2.495,.753],[2.184,2.495,-.753],ink,M.glass);
      for(const v of both){
        const side=cabin.at(0,0,0,v===1?0:PI);
        side.box(-.188*v,.94,1.072,4.511,.215,.067,tide,M.paint);
        for(let j=0;j<4;j++){
          const x=(-1.795+j*1.069)*v;
          face(side,x,1.755,1.076,.923,.851,0x204566,M.glass);
          face(side,x,2.077,1.093,.812,.093,0x9fe0f8,M.light);
        }
        cabin.box(2.655,1.118,.5*v,.081,.183,.309,gold,M.light);
      }
    }
    car.box(0,1.402,0,.469,1.934,1.326,ink,M.metal);
  }

  // Open-front dining counters tucked into the viaduct bays. Slatted
  // shutters, split noren and ribbed paper lanterns pick up the train light.
  function foodStall(m,s) {
    const cloth=s>0?0x1c3455:0xb43226,cedar=0x66341e;
    m.box(0,1.548,-.957,5.977,3.096,.295,cedar,M.wood);
    for(let i=0;i<5;i++){
      const x=(i-2)*1.117;
      face(m,x,1.853,-.796,1.048,1.762,s>0?0xe8c094:0xe98757,51);
      m.box(x,2.327,.814,1.071,.544,.037,cloth,M.fabric);
      m.box(x,2.238,.846,1.056,.058,.022,bone,M.fabric);
      m.box(x,.381,1.272,.083,.762,.093,ink,M.metal);
      m.box(x,.791,1.272,.391,.113,.355,teak,M.wood);
    }
    m.box(0,.558,.577,5.898,1.116,.332,cedar,M.wood);
    m.box(0,1.136,.641,6.061,.123,.761,teak,M.wood);
    m.box(0,3.011,0,6.417,.28,2.676,ink,M.metal);
    for(const v of both){
      m.box(v*2.923,1.514,.651,.152,3.028,.168,cedar,M.wood);
      m.box(v*2.91,1.516,-.149,.172,3.023,1.46,cloth,M.fabric);
    }
    for(let j=0;j<7;j++){
      const lantern=m.at((j-3)*.863,2.43,1.181);
      const c=j%3===0?0xff6532:0xffbb5b;
      lantern.turn([[-.396,.101,ink],[-.314,.165,c],[-.129,.247,c],
        [.183,.247,c],[.332,.138,c],[.457,.113,ink]],7,M.light);
      for(const h of [-.164,.158])lantern.box(0,h,.233,.318,.041,.067,cedar,M.paint);
    }
    adult(m.at(s*.957,0,-.153,-.148*s),1.684,bone,ink,s);
  }

  // Folded enamel petals sit around a central lamp. The stems fork into
  // a cradle under each head, with one or two outstretched copper leaves.
  function blossom(m,h,r,c,world) {
    const bend=.116*h;
    const stem=t=>[bend*t*t,h*t,.23*sin(t*4.429)];
    m.turn([[0,.524,ink],[.238,.506,silver],[.353,.391,brass],[.559,.225,ink]],8,M.metal);
    for(let j=0;j<5;j++){
      const a=j/5,b=a+.2;
      m.rod(stem(a),stem(b),.174-.077*a,.174-.077*b,0x19526a,M.metal,6);
      if(j===0||j>2)continue;
      const leaf=m.at(...stem(a),j===1?1.32:-1.861);
      const tip=[0,r*1.41,r*1.256],heart=[0,.813*r,.391*r];
      for(const s of both){
        const edge=[s*r*.359,.614*r,.636*r];
        leaf.tri([0,0,0],edge,heart,0x0d877d,M.metal);
        leaf.tri(heart,tip,edge,0x3ca297,M.metal);
        beam(leaf,edge,tip,.037,mint,M.light);
      }
    }
    const a=m.at(...stem(1));
    const head=world?world.move(a,t=>[0,0,0,.307*t]):a;
    const core=mix(gold,bone,.346);
    head.turn([[-.262*r,.091*r,steel],[0,.32*r,brass],[.523*r,.366*r,core],
      [.751*r,.203*r,core]],8,M.light);
    for(let j=0;j<5;j++){
      const petal=head.at(0,0,0,j*TAU/5);
      const root=[0,0,0],fold=[0,.376*r,.656*r],notch=[0,.621*r,.951*r];
      for(const s of both){
        const rim=[.346*s*r,.436*r,.62*r],tip=[.217*s*r,.793*r,r];
        const shade=s>0?c:mix(c,bone,.316);
        petal.tri(root,fold,rim,tint(c,.739),M.light);
        petal.tri(fold,tip,rim,shade,M.light);
        petal.tri(fold,notch,tip,shade,M.light);
        beam(petal,root,rim,.04,steel);
        beam(petal,rim,tip,.042,shade,M.light);
        beam(petal,tip,notch,.034,bone,M.light);
      }
      beam(petal,[0,-.243*r,0],fold,.067,brass);
    }
  }

  function tokyo(m,q,world) {
    const h=1.83;
    const top=pier(m,q,world,[
      [16.59,-12.743],[19.628,-6.916],[19.628,5.447],[17.71,11.816],[13.381,14.962],
      [-9.77,14.962],[-12.882,13.07],[-16.352,13.07],[-18.539,9.698],[-19.769,-6.804],
      [-14.519,-14.782],[3.269,-18.281],[11.788,-16.011]
    ],h,0x364459,0x68707a);
    for(const x of [-8.714,-5.118,-1.34,2.77,6.664,11.554])fender(m.at(x,0,14.729),h);
    for(const x of [-6.746,9.019])m.ladder(x,15.07,-.451,h);
    top.box(1.91,.127,14.773,22.935,.249,.267,ink,M.metal);
    top.box(1.91,.217,14.937,22.926,.076,.086,pink,M.light);
    rail(top.at(1.87,.043,14.644),22.416);
    tokyoTower(top.at(-9.733,0,-1.014,.25),36.41,true);
    office(top.at(.624,0,-8.347),q,6.879,7.58,18.781,9,sky,0);
    office(top.at(6.896,0,-12.426),q,5.113,5.626,22.482,12,pink,2);
    const rear=top.at(13.266,0,-8.164,-.1);
    office(rear,q,6.111,6.853,26.431,13,brass,1);
    kanji(rear.at(1.524,14.427,3.682),4.159);
    const sign=top.at(7.633,0,1.869);
    office(sign,q,8.337,7.873,15.783,8,mint,2);
    sign.turn([[16.456,1.914,ink],[17.171,1.826,steel],[17.397,1.562,pink],
      [17.71,1.438,ink],[18.541,.924,steel],[19.242,.823,ink]],16,M.metal);
    marquee(sign.at(0,23.658,0),world);
    train(top.at(0,0,9.058),world);
    for(const s of both)foodStall(top.at(4.385*s,0,8.967),s);
    for(const [x,z,r,y,c] of [[-16.432,2.966,1.57,9.41,pink],[-13.703,5.31,1.11,7.378,gold],
      [15.151,2.537,1.69,11.613,mint],[16.768,-.517,1.38,8.71,pink],[.416,3.765,1.799,10.031,sky]]){
      blossom(top.at(x,0,z,x*.812),y,r,c);
    }
    for(const [x,z,c,a] of [[-8.76,12.611,brass,.54],[-5.735,11.632,bone,-1.245],
      [-4.855,12.239,pink,-1.33],[1.461,12.521,tide,-1.156],[6.425,13.331,bone,1.111]]){
      adult(top.at(x,0,z,a),1.691,c,ink,1);
    }
    for(const x of [-8.412,4.914,10.342]){
      seat(top.at(x,0,11.321));
      light(top.at(x+1.423,0,11.116),3.493,.891);
    }
  }

  function rainbowBridge(m,q,world) {
    // The bridge connects two headlands. Keep the centre span open all
    // the way to the water so the second row of cables reads in profile.
    for(const s of both){
      const rock=bank(m.at(s*10.839,0,-.17),q,world,4.459,6.059,3.546,0x514c62,0x4c6147);
      blossom(rock.at(s*.46,0,3.388,s),s>0?7.534:5.806,1.316,s>0?mint:pink);
      rock.box(2.396*s,.826,0,2.046,2.227,4.134,steel,ashlar);
      rock.box(3.017*s,2.319,0,.421,.478,3.866,ink,M.metal);
      for(const v of both)rock.box(3.017*s,2.409,v*1.264,.43,.327,1.026,gold,M.light);
      const tower=m.at(s*7.718,0,0);
      tower.box(0,1.319,0,1.857,3.623,5.497,0x657980,ashlar);
      for(const v of both){
        const p=tower.at(0,0,v*2.087);
        p.box(0,8.527,0,1.113,15.624,.872,silver,M.paint);
        p.box(0,8.533,.412,.561,15.625,.063,bone,M.paint);
        p.box(0,8.981,.451,.151,14.438,.047,s>0?sky:bone,M.light);
        p.box(0,16.407,0,1.22,.261,1.112,ink,M.metal);
        p.box(0,16.711,0,.303,.364,.286,coral,M.light);
        beam(p,[0,16.168,0],[6.334*s,3.936,0],.126,bone,M.paint);
        for(let i=1;i<5;i++){
          const x=s*i*1.211;
          beam(p,[x,16.168-abs(x)*1.927,0],[x,4.36,0],.037,silver);
        }
      }
      for(const y of [5.176,9.712,15.789]){
        tower.box(0,y,0,.992,.644,4.341,silver,M.metal);
        tower.box(0,y+.34,0,1.129,.134,4.394,bone,M.light);
      }
    }
    const colors=[coral,brass,gold,mint,sky,0xad6dff,pink];
    m.box(0,3.691,0,28.432,.392,3.963,steel,M.metal);
    m.box(0,5.497,0,28.432,.383,3.963,0x384858,M.metal);
    for(const s of both){
      const at=(i,y)=>[(i-12)*14.192/12,y,1.946*s];
      for(let j=0;j<24;j++){
        beam(m,at(j,3.852),at(j+1,5.391),.074,silver);
        beam(m,at(j,5.391),at(j+1,3.852),.074,silver);
        beam(m,at(j,5.577),at(j+1,5.577),.104,colors[Math.floor(j*7/24)],M.light);
      }
      rail(m.at(0,5.671,1.868*s),28.234,silver,19);
      const cable=i=>[7.715*(i/12-1),9.013+7.186*(i/12-1)**2,2.073*s];
      for(let j=0;j<24;j++){
        const a=cable(j),b=cable(j+1);
        beam(m,a,b,.111,bone,M.paint);
        if(j%2)beam(m,a,[a[0],5.528,a[2]],.039,silver);
        m.box(...a,.121,.19,.181,colors[Math.floor(j*7/24)],M.light);
      }
    }
    for(const x of [-10.36,-4.764,2.38,9.153]){
      const cab=m.at(x,5.68,x<0?-.653:.674,x<0?0:PI),c=x<0?bone:brass;
      cab.box(0,.287,0,2.088,.411,.881,c,M.paint);
      cab.box(-.237,.637,0,1.064,.318,.824,ink,M.glass);
      cab.box(-.237,.824,0,1.047,.07,.83,c,M.paint);
      for(const s of both){
        cab.box(1.047,.284,s*.268,.059,.139,.21,gold,M.light);
        for(const a of both)cab.box(a*.633,.148,s*.41,.283,.297,.102,ink,M.matte);
      }
    }
  }

  function observatory(m,q) {
    // Two perforated slabs linked by open-air galleries. The observation
    // sphere is supported by a saddle above the lower of the three links.
    for(const s of both){
      const t=m.at(6.519*s,0,0);
      office(t,q,4.116,5.126,s<0?14.961:12.916,7,s<0?sky:bone,0);
      for(const v of both){
        t.box(1.933*v,7.503,2.687,.297,15.006,.39,silver,M.metal);
        t.box(1.924*v,7.503,2.892,.124,15.006,.081,mint,M.light);
      }
    }
    for(const y of [3.092,6.521,14.159]){
      m.box(0,y,0,13.661,.899,3.799,silver,M.metal);
      m.box(0,y+.144,1.907,10.718,.457,.059,0x203b5a,M.glass);
      for(let j=-4;j<=4;j++)m.box(j,y,1.996,.072,.881,.14,bone,M.paint);
      m.box(0,y-.499,0,12.784,.127,4.056,sky,M.light);
    }
    m.box(6.518,13.821,0,3.119,1.039,2.929,steel,M.metal);
    const ball=m.at(0,10.314,1.167),r=3.494,n=16;
    const ring=(j,c)=>round(n,a=>{
      const b=(j/12-.5)*PI;
      return [cos(a)*r*cos(b),r*sin(b),sin(a)*r*cos(b),c];
    });
    const shell=Array.from({length:11},(_,j)=>ring(j+1,j===4||j===5?tide:silver));
    ball.skin(shell,M.metal);
    ball.cap(shell[0],[0,-r,0,silver],M.metal,true);
    ball.cap(shell.at(-1),[0,r,0,bone],M.metal);
    for(let i=0;i<n;i++){
      const v=(i+1)%n;
      for(const j of [1,3,4,6,8])beam(ball,shell[j][i],shell[j][v],.057,j===4?mint:bone,
        j===4||j===6?M.light:M.metal);
      for(let j=1;j<9;j+=2){
        if(i%2&&j!==5)continue;
        beam(ball,shell[j][i],shell[j+1][i],.047,steel);
        beam(ball,shell[j+1][i],shell[j+2][i],.047,steel);
      }
    }
    for(const s of both){
      beam(m,[s*3.51,6.937,1.091],[s*1.612,7.648,1.091],.206,steel);
      m.box(s*2.548,2.146,0,.321,4.292,2.013,steel,M.metal);
    }
  }

  function bigSight(m) {
    m.box(0,1.427,0,16.613,2.854,10.347,ink,M.glass);
    m.box(0,3,0,17.316,.346,10.717,silver,M.metal);
    for(const s of both)for(const v of both){
      const a=m.at(s*4.371,0,v*3.714);
      a.box(0,5.231,0,2.019,4.138,2.086,silver,M.metal);
      a.box(0,7.166,0,3.327,.577,3.227,ink,M.glass);
      // The four upside-down pyramids flare independently from the piers.
      const level=(t,c)=>{
        const x=1.556+2.557*t,z=1.491+1.966*t,y=7.437+t*5.976;
        return [[x,y,-z,c],[x,y,z,c],[-x,y,z,c],[-x,y,-z,c]];
      };
      for(let j=0;j<7;j++){
        const c=j===4?0x2d687e:j%2?0xa9b8cb:0x8192a5;
        const low=level(j/7,c),high=level((j+1)/7,c);
        a.skin([low,high],j===4?M.glass:M.metal,false);
        for(let i=0;i<4;i++){
          const k=(i+1)%4;
          beam(a,low[i],high[i],.073,0x68b7c8,M.light);
          beam(a,mid(low[i],low[k],.5),mid(high[i],high[k],.5),.052,silver);
          if(j===0||j===4)beam(a,low[i],low[k],.061,j===4?mint:brass,M.light);
        }
      }
      a.box(0,13.523,0,8.336,.229,7.108,0xcad4ff,M.light);
      a.box(0,13.882,0,6.89,.496,5.637,steel,M.metal);
    }
    for(const s of both)for(let j=-5;j<=5;j++){
      const side=m.at(0,0,0,s===1?0:PI);
      side.box(j*1.474,1.472,5.187,.129,2.941,.191,silver,M.metal);
      face(side,j*1.474+.333,1.541,5.191,.298,2.436,j%3?sky:gold,51);
    }
    m.box(0,9.15,0,8.927,.813,9.117,ink,M.glass);
    m.box(0,9.609,0,9.018,.143,9.143,silver,M.metal);
  }

  function waterBus(m,world) {
    // A harbour launch with a low, continuous glazed canopy. Glass and
    // aluminium bands share stations all the way from the stern to the bow.
    const ship=world.move(m,t=>[0,0,.173*sin(.743*t),.013*sin(.78*t)],{length:4.437,beam:19.82,draft:.496});
    const frame=[[-10.411,1.233,1.367],[-9.56,1.934,1.597],[-7.009,2.231,2.817],
      [-5.633,2.278,3.549],[-2.533,2.281,3.941],[.44,2.283,3.917],[3.859,2.198,3.416],
      [6.176,1.87,2.631],[8.131,1.347,1.857],[9.727,.383,1.38]];
    const section=([x,w,h],j)=>{
      const p=[[-.883,.62,ink],[.147,.937,tide],[.759,1,silver],[.937,.979,0x146780],
        [h*.487+.541,.911,0x276277],[h*.846,.675,0x41879b],[h,.133,silver]];
      // Start on the positive-Z chine. Indices 2 to 11 span the roof
      // between the two rails, and the window reveals project outwards.
      return [1,-1].flatMap(s=>(s===1?p:[...p].reverse()).map(([y,d,c])=>[x,y,s*w*d,j%2?c:tint(c,.87)]));
    };
    const rows=frame.map(section);
    ship.skin(rows,M.glass);
    ship.cap(rows[0],[-10.411,.668,0,ink],M.metal,true);
    ship.cap(rows.at(-1),[9.727,.518,0,silver],M.metal);
    for(let j=0;j<frame.length;j++){
      const a=rows[j];
      cable(ship,a.slice(2,12),.102,j%3?0x4f819a:silver,j%3?M.light:M.metal);
      if(!j)continue;
      for(const v of [2,3,5,6,7,8,10,11]){
        const stripe=v===3||v===10;
        beam(ship,rows[j-1][v],a[v],stripe?.091:.065,stripe?sky:bone,stripe?M.light:M.metal);
      }
      for(const s of both){
        const b=rows[j-1],c=rows[j];
        const from=s>0?3:10,to=s>0?6:7;
        if(j>=3&&j<=7){
          const pane=(u,v)=>{
            const [x,y,z]=mid(mid(b[from],c[from],u),mid(b[from+s],c[from+s],u),v);
            return [x,y,z+.087*s];
          };
          for(let l=0;l<2;l++){
            const left=l*.5+.068,right=left+.367;
            ship.quad(pane(left,.127),pane(right,.127),pane(right,.711),pane(left,.711),
              (j+l)%3?0xffbe70:0x4783a6,M.light);
          }
        }
        for(let i=0;i<2;i++){
          const lr=s>0?1:-1;
          beam(ship,mid(b[from+i*lr],c[from+i*lr],.5),mid(b[from+(i+1)*lr],c[from+(i+1)*lr],.5),.061,steel);
        }
        beam(ship,mid(b[to],c[to],.5),mid(b[to-s],c[to-s],.5),.061,steel);
      }
    }
    ship.box(-1.081,3.958,0,3.146,.318,1.694,silver,M.metal);
    ship.at(-.649,0,0).turn([[3.874,.344,bone],[4.514,.221,steel],[4.976,.243,ink],[5.074,.136,coral]],8,M.metal);
    ship.box(-.65,5.057,0,.229,.181,.194,coral,M.light);
    for(const s of both){
      ship.box(-7.933,1.083,s*2.139,1.088,.331,.274,ink,M.metal);
      ship.box(7.958,1.229,s*1.218,.453,.172,.34,gold,M.light);
    }
  }

  function fountain(m,world) {
    // Each fixed jet follows a ballistic arch. The inner spray head and
    // its crown of shorter arcs turn within the stationary outer basin.
    const edge=round(24,a=>[4.773*cos(a),4.773*sin(a)]);
    pier(m,()=>.29,world,edge,.814,steel,0x204664,M.glass);
    const nozzle=m.at(0,.811,0);
    nozzle.turn([[0,1.557,ink],[.447,1.996,steel],[.61,1.811,mint]],14,M.metal);
    const spinner=world.move(nozzle.at(0,.571,0),t=>[0,0,0,t*.492]);
    for(let i=0;i<13;i++){
      const high=i%2===0;
      const jet=(high?nozzle:spinner).at(0,0,0,i*(high?TAU/14:TAU/12));
      const color=high?sky:pink,rise=high?5.453:2.667;
      const p=t=>[0,.108+4*t*(1-t)*rise+(high?0:-.681*t),.56+(high?3.482:2.62)*t];
      for(let j=0;j<9;j++){
        const a=p(j/9),b=p((j+1)/9);
        jet.rod(a,b,.051+j*.007,.058+j*.007,color,j%3===0?M.light:M.falls,4);
      }
      if(high)jet.box(0,.07,3.89,.246,.217,.254,mint,M.light);
    }
    for(let i=0;i<7;i++){
      const head=spinner.at(0,0,0,TAU*i/7);
      const h=i%2?8.413:10.926;
      head.rod([0,0,.176],[0,h,.391],.156,.069,sky,M.falls,6);
      head.rod([0,h-.467,.391],[0,h+.421,.593],.037,.088,bone,M.light,4,true);
      head.rod([0,h-.121,.432],[0,h-.64,.757],.073,.115,sky,M.falls,4,true);
    }
  }

  function odaiba(m,q,i,world) {
    if(i===0){
      rainbowBridge(m,q,world);
    }else if(i===1){
      const a=pier(m,q,world,[[11.673,-7.76],[13.491,-.355],[10.106,6.722],
        [-7.34,8.692],[-12.746,5.741],[-12.746,-5.224],[-4.363,-8.747]],1.691,0x627578,0x84949b);
      observatory(a.at(.352,0,-1.819,.135),q);
      blossom(a.at(-8.756,0,3.388,.317),8.093,1.673,pink);
      blossom(a.at(7.244,0,3.268,-.839),5.953,1.258,gold);
      seat(a.at(-2.163,0,4.388));
      adult(a.at(.354,0,4.26,.804),1.689,bone);
    }else if(i===2){
      const a=pier(m,q,world,[[10.02,-10.162],[12.592,-2.131],[10.34,8.519],
        [-8.751,9.042],[-12.197,4.013],[-11.594,-6.137],[-7.613,-10.294]],2.048,steel,0x718387);
      bigSight(a.at(0,0,-1.3,-.144));
      for(const s of both){
        blossom(a.at(8.918*s,0,5.271,.421*s),6.026+s*.652,1.431,s>0?mint:pink);
        adult(a.at(3.681*s,0,5.679,.51*s),1.644,s<0?brass:bone);
      }
      rail(a.at(0,0,8.263,.023),10.476);
    }else if(i===3){
      const edge=[[10.432,-8.782],[11.68,-3.596],[9.162,.395],[-10.994,.395],
        [-12.324,-3.364],[-8.336,-9.873],[4.995,-10.24]];
      const a=pier(m,q,world,edge,1.546,0x33455d,0x849292);
      waterBus(m.at(.725,0,5.198,.082),world);
      a.box(0,1.712,-4.015,10.037,3.421,4.23,0x173352,M.glass);
      a.box(0,3.537,-3.185,11.38,.264,6.861,silver,M.metal);
      a.box(0,3.434,.262,11.388,.124,.12,sky,M.light);
      for(const x of [-4.56,-2.28,0,2.28,4.56]){
        a.box(x,1.738,-1.872,.137,3.456,.202,silver,M.metal);
        face(a,x,2.966,-1.734,.626,.193,gold,M.light);
      }
      for(const s of both){
        blossom(a.at(7.664*s,0,-3.419,-.883*s),10.285+s*1.614,2.074,s>0?mint:pink);
        fender(m.at(5.737*s,0,.355),1.546);
        adult(a.at(2.932*s,0,-.547,s),1.686,s>0?coral:bone,ink,1);
      }
    }else{
      const a=bank(m.at(0,0,-5.208),q,world,12.621,6.871,1.686,0x594968,0x44615e);
      fountain(m.at(-.731,0,6.307),world);
      for(let j=0;j<5;j++){
        const h=[9.417,12.716,14.425,10.392,7.915][j],x=j*4.244-8.498;
        blossom(a.at(x,0,j%2?1.662:-1.264,1.817*j),h,1.71+h*.039,
          [sky,pink,bone,mint,brass][j],j%2?world:null);
      }
    }
  }

  function equalizer(m) {
    m.box(0,.433,0,9.968,.866,2.432,ink,M.metal);
    for(const s of both)m.box(0,.421,s*1.237,9.656,.147,.072,pink,M.light);
    const bars=[4,7,5,8,10,6,8,5,3],colors=[tide,mint,mint,sky,sky,0xaa5fff,pink,pink,gold,coral];
    for(let i=0;i<bars.length;i++){
      const x=(i-4)*1.061,z=(i-4)**2*-.038,h=bars[i];
      const a=m.at(x,0,z,(i-4)*.068);
      a.box(0,.837+h*.358,0,.99,h*.714,1.419,plum,M.metal);
      for(let j=0;j<h;j++)a.box(0,1.219+j*.716,0,.821,.553,1.483,colors[j],M.light);
      for(const s of both)a.box(s*.354,1.132+h*.713,0,.124,.781,.193,steel,M.metal);
      a.box(0,1.645+h*.716,0,.975,.281,1.563,bone,M.light);
    }
  }

  atlas.add("tokyo",{
    main:tokyo,shore:odaiba,barrier:equalizer,emblem:m=>tokyoTower(m,12.74,false),
    view:{distance:74,x:6.784,angle:.07}
  });
})();
