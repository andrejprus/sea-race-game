(() => {
  "use strict";

  const k=SeaRace.sceneryKit;
  const { M, TAU, tint, mix, forms:{radial,orb,ring} }=k;
  const { atlas, both, ashlar, rubble, tile, face, adult, seat, stairs, relief }=k.shore;
  const { cos, sin, PI }=Math;
  const gold=0xffbc46, bronze=0xad6625, ink=0x172b32, ivory=0xffefd1;
  const red=0xcc2d18, lacquer=0x822117, cedar=0x633620, jade=0x147264, slate=0x194350;

  // Keep the walkable ledge level. Outside that ledge the high-water mark,
  // bank and eroded toe follow three separate contours.
  function shoal(m,q,world,r,h,ratio,reef=false) {
    const n=r<7?21:34,d=r*ratio,phase=q(0,TAU);
    const sand=reef?0xffdda1:0x70863b,rock=reef?0xcb9b77:0x808174;
    const points=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      const ridge=.042*sin(a*3+phase)+.051*cos(5*a-phase)+q(-.033,.033);
      return [cos(a)*r,sin(a)*d,ridge,q(-.117,.089),q(.79,1.14)];
    });
    const layer=(ratio,y,c,dent=1,bend=1)=>points.map(([x,z,k,l,s])=>{
      const extent=ratio+dent*k;
      return [x*extent,h*(y+l*bend),z*extent,tint(c,s)];
    });
    const water=layer(.907,.018,rock,.74,.38);
    const rim=layer(.788,.897,sand,.58,.67),top=layer(.728,1,sand,.51,0);
    m.skin([layer(.891,-1.92,0x444445,.71),layer(.893,-.04,0x5f4b39,.701),water,
      layer(.879,.238,rock,.82),layer(.884,.446,tint(rock,1.09),.82),
      layer(.84,.631,rock,.87),rim],M.rock,false);
    m.skin([rim,top],reef?M.sand:48);
    m.cap(top,[0,h,0,sand],reef?M.sand:48);
    world.shoreline(m,water,r,1);
    for(let i=0;i<n;i+=3){
      const [x,,z]=water[i],s=q(.086,.176)*d;
      const f=m.at(x*.887,-.17,z*.887,i*.724);
      f.turn([[-1,s,0x584c45],[q(.29,.55)*h,s*.85,rock],
        [q(.586,1.22)*h,.498*s,tint(rock,1.14),s*.17,0,.776]],5,M.rock,false);
    }
    return m.at(0,h,0);
  }

  // A continuous, tapering tube lying in the XY plane. The section normal
  // bisects successive tangents so neither side of a bend has an open seam.
  function pipe(m,path,c,mat,n=7) {
    const rows=path.map(([x,y,z,r,color=c],j)=>{
      const lo=path[Math.max(0,j-1)],hi=path[Math.min(path.length-1,j+1)];
      const a=Math.atan2(hi[1]-lo[1],hi[0]-lo[0]);
      return Array.from({length:n},(_,i)=>{
        const t=i*TAU/n,u=r*cos(t);
        return [x+u*sin(a),y-u*cos(a),z+r*sin(t),color];
      });
    });
    m.skin(rows,mat);
    for(const i of [0,path.length-1])m.cap(rows[i],path[i].slice(0,3),mat,i===0);
  }

  function lantern(m,s,detail=false) {
    const p=(a,b,c)=>[a*s,b*s,c];
    m.turn([p(-.47,.025,ink),p(0,.026,ink)],4,M.metal,true,false);
    m.turn([p(-1.83,.21,bronze),p(-1.54,.48,0xce2013),
      p(-1.07,.545,0xff3d16),p(-.71,.444,0xff4821),p(-.44,.24,gold)],detail?12:6,M.light);
    m.turn([p(-2.39,.109,red),p(-2.03,.047,red),p(-1.8,.077,gold)],4,M.fabric,true,false);
    if(!detail)return;
    for(const [y,r] of [[-.5,.313],[-.666,.426],[-1.59,.471],[-1.78,.278]]){
      m.turn([p(y-.046,r,bronze),p(y+.045,r,gold)],12,M.metal,true,false);
    }
    radial(m,8,a=>{
      const v=(z,y)=>[0,y*s,z*s];
      for(const [r,y,t,h] of [[.27,-1.73,.485,-1.54],[.485,-1.54,.55,-1.07],
        [.55,-1.07,.448,-.71],[.448,-.71,.28,-.53]]){
        a.rod(v(r,y),v(t,h),.012*s,.012*s,0x972d18,M.wood,4);
      }
    });
  }

  function lampPost(m) {
    m.turn([[0,1.56,slate],[.31,1.56,slate],[.43,1.32,ivory],[.77,1.1,0xa29878],
      [.83,1.18,ivory],[1.18,.66,slate]],8,ashlar,false);
    m.turn([[1.1,.69,bronze],[1.31,.71,gold],[1.74,.47,lacquer],[5.43,.36,red],
      [5.59,.58,gold],[5.82,.52,bronze],[6.58,.22,bronze],[6.73,.12,gold]],10,M.wood);
    for(const y of [1.71,2.01,4.87,5.21])m.turn([[y,.49,bronze],[y+.123,.5,gold]],10,M.metal);
    m.box(0,5.8,0,6.51,.41,.42,lacquer,M.wood);
    m.box(0,6.01,0,6.77,.122,.52,gold,M.metal);
    for(const s of both){
      m.rod([0,4.78,0],[1.29*s,5.76,0],.17,.126,red,M.wood,6);
      pipe(m,[[s*2.7,6,0,.17],[s*3.23,6.13,0,.14],[s*3.61,6.67,0,.03]],gold,M.metal,6);
      lantern(m.at(s*2.21,5.62,0),1.71,true);
    }
    orb(m,0,6.97,0,.45,.43,0xffdd85,M.light);
  }

  // The tail curls up behind the pearl. The ochre scales and whiskers stand
  // proud of the jade body and the lower jaw leaves a gap for the two fangs.
  function dragon(m) {
    const spine=[[3.9,3.98,-.6,.058],[3.32,2.46,-.46,.34],[1.74,1.61,-.32,.48],
      [.26,2.04,-.69,.55],[-1.89,1.01,-.32,.81],[-3.4,1.52,0,.9],[-3.87,3.21,.06,.91],
      [-3.23,4.71,.24,.8],[-1.62,5.53,.24,.74],[-.51,5.44,.39,.87]];
    pipe(m,spine,0x0f7164,M.paint,10);
    for(let i=1;i<spine.length-1;i++){
      const [x,y,z,r]=spine[i],a=spine[i-1],b=spine[i+1];
      const t=Math.atan2(b[1]-a[1],b[0]-a[0]),u=sin(t),v=-cos(t);
      m.rod([x-r*.64*u,y-r*.64*v,z],[x-r*1.76*u-.35*cos(t),y-r*1.76*v-.35*sin(t),z],
        .36*r,.027,gold,M.metal,6);
      for(const s of both){
        const p=[x,y,z+s*r*1.18];
        for(const j of both)m.tri(p,[x+.83*r*j*u,y+.83*r*j*v,z+s*r*.47],
          [x-r*cos(t),y-r*sin(t),z+s*r*.75],j>0?0x71bf86:0x24937e,M.metal);
      }
    }
    const head=m.at(-.41,5.4,.51,-.34);
    orb(head,0,0,0,1.4,1.22,jade,M.paint,.96,10);
    orb(head,1.44,.04,0,1.25,.56,0x58ab75,M.paint,.697,9);
    orb(head,1.11,-.98,0,1.27,.295,jade,M.paint,.66,8);
    for(const s of both){
      pipe(head,[[-.55,.65,.6*s,.28],[-1.7,1.66,1.04*s,.213],[-2.99,1.91,1.35*s,.052]],gold,M.metal);
      head.rod([-1.66,1.64,s*1.04],[-2,2.41,s*1.27],.15,.016,gold,M.metal,6);
      head.rod([.52,.46,s*1.05],[-1.94,.97,s*1.67],.427,.04,0xd74017,M.paint);
      orb(head,.75,.17,1.108*s,.371,.36,gold,M.light,.61,6);
      orb(head,.858,.17,1.29*s,.115,.264,ink,M.glass,.52,5);
      orb(head,2.172,.25,s*.642,.229,.127,ink,M.glass,.5,5);
      head.rod([2.02,-.26,s*.54],[1.916,-.86,s*.55],.166,.021,ivory,M.paint);
      pipe(head,[[2.01,-.026,s*.68,.096],[2.844,-.55,s*1.5,.072],[2.96,-1.63,s*1.77,.055],
        [2.71,-1.98,s*1.37,.024]],gold,M.metal,5);
    }
    orb(m,1.47,2.87,1.59,.875,.875,0xffe6bd,M.light,1,12);
    m.rod([1.51,1.51,-.39],[1.51,2.55,1.54],.226,.114,bronze,M.metal);
  }

  // Groups of jointed culms lean out from a tight stool. Long, folded
  // leaves grow on alternate sides, with the older sprays hanging lower.
  function bamboo(m,q,n,h) {
    for(let i=0;i<n;i++){
      const angle=i*2.4+q(-.22,.22),r=q(.11,1.22),rise=h*q(.69,1);
      const f=m.at(sin(angle)*r,-.27,cos(angle)*r,angle);
      const a=q(.041,.163)*h,c=mix(0x326338,0x99bd3d,q());
      const axis=t=>[a*t*t*.54,t*rise,a*t];
      const stem=t=>.12-.073*t;
      for(let j=0;j<4;j++){
        const u=.246*j,v=u+.246;
        f.rod(axis(u),axis(v),stem(u),stem(v),c,M.wood,4);
        f.rod(axis(v-.014),axis(v),stem(v)*1.36,stem(v)*1.36,0xccce71,M.wood,3);
        if(!j)continue;
        const b=f.at(...axis(v-.038),j*2.48);
        const length=q(1.17,1.93);
        b.rod([0,0,0],[length,.491,.31],.049,.016,c,M.wood,3);
        for(let l=0;l<8;l++){
          const t=.28+l*.101,u=l%2?1:-1,z=.31*t;
          const x=t*length,y=.491*t;
          const tip=[x+q(.293,1.216),y+q(-1.37,.561),z+u*q(.56,1.31)];
          const mid=[x+.717,y+.186,z+u*.291];
          const leaf=tint(c,q(.87,1.47));
          b.tri([x,y,z],mid,tip,leaf,50);
          b.tri([x,y,z],tip,[x+.133,y+.068,z+u*.682],tint(leaf,.87),50);
          b.tri([x,y,z],[x-.23,y+.08,z-u*.39],[x-.9,y-.42-.08*l,z-u*.736],leaf,50);
        }
      }
    }
  }

  // A bent hip follows the same 3D curve where two splayed roofs meet.
  // The eave turns sharply up at the corner and flattens under the ridge.
  function roof(m,n,r,neck,rise,mini=false) {
    const slope=Math.tan(PI/n);
    radial(m,n,(f,j)=>{
      const a=(u,t,lift=0)=>{
        const w=r+(neck-r)*t;
        return [u*slope*w, rise*(.21*t+.79*t*t)+Math.pow(u,4)*(1-t)**2*r*.108+lift,w];
      };
      const count=mini?6:8,d=mini?.18:.272;
      for(let i=0;i<count;i++){
        const x=i*2/count-1,X=(i+1)*2/count-1;
        for(let k=0;k<3;k++){
          const t=k/3,T=(k+1)/3;
          f.quad(a(x,t),a(X,t),a(X,T),a(x,T),tint(jade,.91+.11*((i+j)%3)-t*.21),tile);
          if(!k)f.quad(a(x,t,-d),a(x,T,-d),a(X,T,-d),a(X,t,-d),lacquer,M.wood);
          if(i&&!mini){
            const u=.044/(slope*r);
            f.quad(a(x-u,t),a(x,t,.069),a(x,T,.069),a(x-u,T),0x38a28a,M.paint);
            f.quad(a(x,t,.069),a(x+u,t),a(x+u,T),a(x,T,.069),slate,M.paint);
          }
        }
        f.quad(a(x,0,-d),a(X,0,-d),a(X,0),a(x,0),slate,M.wood);
        f.quad(a(x,0,.012),a(X,0,.012),a(X,0,.113),a(x,0,.113),gold,M.metal);
      }
      for(let i=0;i<3;i++)f.rod(a(1,i/3,.154),a(1,(i+1)/3,.154),.174,.166,0xf5b955,M.metal,5);
      const [x,y,z]=a(1,0,.07);
      f.rod([x,y,z],[x+.54*slope,y+.55,z+.54],.207,.083,gold,M.metal);
      f.rod([x+.54*slope,y+.55,z+.54],[x+.61*slope,y+.96,z+.61],.095,.015,bronze,M.metal);
    });
  }

  function tier(m,i,world) {
    const top=i===4,r=7.65-.82*i,deck=r+1.47,span=deck+2.32,high=3.97;
    const oct=(y,r,c)=>[y,r/cos(PI/8),c];
    m.turn([oct(-.12,deck-.52,cedar),oct(.17,deck+.11,red),oct(.4,deck,0xead8b5)],8,M.wood,false,true,PI/8);
    m.turn([oct(.38,r,0x4c2016),oct(high,r,0x71351c),oct(high+.85,r,cedar)],
      8,M.wood,false,true,PI/8);
    radial(m,8,(f,j)=>{
      const x=r*Math.tan(PI/8),X=deck*Math.tan(PI/8),door=!i&&j%2===0;
      const count=i<2?3:2;
      for(let l=0;l<count;l++){
        const w=x*2/count,v=(l+.5)*w-x;
        const isDoor=door&&l===1;
        const paper=(i+j+l)%3===1?0xeba14c:0xffc26e;
        face(f,v,isDoor?1.82:2.05,r+.026,w-.14,isDoor?2.85:2.23,isDoor?red:paper,isDoor?M.wood:51);
        if(!isDoor)face(f,v,2.964,r+.053,w-.187,.447,0xc37838,M.light);
        for(const t of [-.32,0,.32])face(f,v+t*w,2.057,r+.066,.067,2.26,cedar);
        for(const y of [1.3,2.68])face(f,v,y,r+.063,w-.118,.094,lacquer);
        if(isDoor){
          for(const s of both)f.rod([v+.18*s,1.61,r],[v+.18*s,1.61,r+.18],.099,.099,gold,M.metal,7,true);
        }
        f.box(v-w*.472,1.99,r+.098,.159,3.23,.18,red,M.wood);
      }
      f.box(0,3.44,r+.27,2*x+.29,.37,.57,red,M.wood);
      f.box(0,3.47,r+.57,2*x+.19,.077,.068,gold,M.metal);
      // A round column at every corner carries the stepped cantilever blocks.
      f.rod([X,.36,deck],[X,3.42,deck],.209,.181,red,M.wood,7);
      f.rod([X,.29,deck],[X,.72,deck],.29,.257,ivory,ashlar,7,true);
      for(let l=0;l<3;l++){
        f.box(X,3.26+l*.231,deck+l*.15,.64+l*.356,.219,.55+l*.286,[gold,jade,red][l],M.wood);
      }
      if(!door){
        for(const h of [.73,1.31])f.box(0,h,deck,X*2,.128,.145,red,M.wood);
        for(let l=-1;l<=1;l++){
          const u=X*.481*l;
          f.rod([u,.39,deck],[u,1.34,deck],.074,.074,l%2?gold:red,M.wood,4);
        }
      }
      const hook=f.at(span*Math.tan(PI/8),high+span*.108-.236,span);
      const swing=j%2===0&&i===0;
      const lamp=swing?world.move(hook,t=>[0,0,0,.06*sin(1.7*t),.15*cos(1.26*t+j),.24*sin(1.39*t+j)]):hook;
      lantern(lamp,1.33-i*.127,swing);
    });
    roof(m.at(0,high,0),8,span,top?.39:r+.39,top?4.63:1.55);
  }

  function pagoda(m,q,world) {
    const garden=atlas.pad(m,q,world,{r:21.45,h:1.7,kind:"rock",top:0x839041,color:0x9b9c84});
    const tower=garden.at(0,0,-1.68,.083);
    const step=(y,r,c)=>[y,r/cos(PI/8),c];
    tower.turn([step(-.23,11.97,0x7f7770),step(.27,12.06,0xa39c89),step(.42,11.76,ivory),
      step(.58,11.32,0xb6ab99),step(1.51,11.28,0xbfb8a3),step(1.62,11.62,ivory),
      step(1.86,11.59,ivory)],8,ashlar,false,true,PI/8);
    radial(tower,8,(f,l)=>{
      for(let i=-3;i<=3;i++){
        if(!(l%2)&&Math.abs(i)<2)continue;
        const x=i*1.39;
        f.box(x,2.21,11.16,.22,1.04,.24,ivory,ashlar);
        f.rod([x,2.69,11.16],[x,2.97,11.16],.22,.093,bronze,M.metal,6,true);
      }
      if(l%2)f.box(0,2.62,11.16,9.43,.137,.24,ivory,ashlar);
      else {
        for(const s of both)f.box(s*3.61,2.62,11.16,2.26,.137,.24,ivory,ashlar);
        stairs(f.at(0,0,14.61),4.8,1.86,3.18);
        for(let j=0;j<3;j++)f.box(0,1.89+.084*j,8.953-.4*j,4.53,.17+j*.121,.403,0xd6c9aa,ashlar);
      }
    });
    for(let i=0;i<5;i++)tier(tower.at(0,1.86+i*5.31,0),i,world);
    const finial=tower.at(0,31.54,0);
    finial.turn([[0,.81,lacquer],[.57,.837,gold],[1.28,.394,bronze],[3.89,.072,gold]],12,M.metal);
    for(let j=0;j<5;j++){
      const y=1.16+j*.438,r=.689-j*.081;
      finial.turn([[y,r,bronze],[y+.123,r,gold],[y+.32,r*.46,gold]],12,M.metal);
    }
    orb(finial,0,4.054,0,.23,.347,0xffcd6a,M.light);
    for(const s of both){
      bamboo(garden.at(13.45*s,0,-5),q,6,s<0?15.6:11.92);
      bamboo(garden.at(s*11.16,0,9),q,5,s<0?6.26:8.37);
      k.shore.blooms(garden.at(s*6.811,0,11.8),q,2,0xff8a91,51);
      seat(garden.at(5.31*s,0,11.27,.38*s));
    }
    for(const [x,z,c,a] of [[-1.6,8.73,red,1.5],[1.2,8.51,ivory,2.34],[1.85,8.82,jade,-2]]){
      adult(tower.at(x,2.26,z,a),q(1.54,1.83),c);
    }
    k.shore.jetty(m.at(0,1.69,15.82),q,5.47,4.11,0,true,2);
  }

  function moonGarden(m,q) {
    // Radial voussoirs meet a full-depth circular reveal. The two garden
    // walls share the outer four-sided boundary of the arch stones.
    const inset=3.12,r=3.28;
    const point=(i,d,z)=>[d*cos(i*TAU/40),inset+d*sin(i*TAU/40),z];
    for(let i=0;i<40;i++){
      const edge=(j,z)=>point(j,3.98/Math.max(Math.abs(cos(j*TAU/40)),Math.abs(sin(j*TAU/40))),z);
      for(const s of both){
        const z=s*.49;
        m.quad(point(i,r,z),point(i+1,r,z),point(i+1,r+.441,z),point(i,r+.441,z),
          i%5===0?0x96948e:0x736e62,ashlar);
        m.quad(point(i,r+.44,z),point(i+1,r+.44,z),edge(i+1,z),edge(i,z),ivory,ashlar);
      }
      m.quad(point(i,r,-.49),point(i+1,r,-.49),point(i+1,r,.49),point(i,r,.49),0x726958,ashlar);
    }
    m.box(0,7.21,0,8.52,.36,1.56,slate,tile);
    for(const s of both){
      m.box(s*6.02,2.1,0,4.14,4.25,.84,0xebdaba,ashlar);
      m.box(s*6.13,4.36,0,4.33,.364,1.39,slate,tile);
      for(let j=0;j<5;j++){
        m.box(s*(4.78+j*.63),2.71,.443,.37,1.81,.131,ink,M.wood);
        m.box(s*(4.78+j*.63),2.71,.527,.084,1.94,.104,red,M.wood);
      }
      bamboo(m.at(s*6,0,-2.16),q,6,s>0?14.34:11.2);
      k.shore.blooms(m.at(5.2*s,0,2.93),q,1.9,0xff818f,55);
      seat(m.at(s*4.68,0,1.4));
      for(let j=0;j<9;j++)m.box(.72*s,.04,j-2,1.396,.09,.928,0xbdaf96,ashlar);
    }
    adult(m.at(.73,.09,1,-1.7),1.69,red);
    adult(m.at(-.73,.09,1,1.26),1.78,ivory);
  }

  function bellCourt(m,q,world) {
    m.box(0,.37,0,9.12,.76,9.12,0xbeb394,ashlar);
    stairs(m.at(0,0,6.1),3.7,.74,1.68);
    radial(m,4,f=>{
      f.rod([3.52,.6,3.52],[3.52,6.49,3.52],.326,.286,red,M.wood,7);
      f.rod([3.52,.76,3.52],[3.52,1.31,3.52],.53,.39,ivory,ashlar,8,true);
      f.box(0,6.41,3.52,8.06,.511,.5,red,M.wood);
      f.box(0,6.53,3.83,8.19,.119,.13,gold,M.metal);
      lantern(f.at(4.91,7,4.91),.94);
    });
    roof(m.at(0,6.69,0),4,5.08,.079,3.54,true);
    m.box(0,6.41,0,7.66,.47,.42,cedar,M.wood);
    m.box(0,6.37,2.73,.41,.42,5.97,cedar,M.wood);
    m.turn([[1.74,2.2,0x584122],[2,2.24,bronze],[2.28,1.92,0x7f6a31],
      [4.57,1.57,0x479078],[5.41,1.36,0x6d7447],[5.76,.72,bronze],[6.36,.41,gold]],16,M.metal);
    for(const y of [2.28,3.71,4.04]){
      const r=2.04-.147*(y-2.28);
      m.turn([[y,r,bronze],[y+.1,r,gold]],16,M.metal,true,false);
    }
    const beam=world.move(m.at(0,6.16,4.14),t=>[0,0,0,-.031,.126*cos(t*1.63)-.131]);
    for(const z of [-1.47,1.36])beam.rod([0,0,z],[0,-3.22,z],.05,.05,ink,M.metal,4);
    beam.rod([0,-3.22,-1.78],[0,-3.22,1.71],.29,.29,cedar,M.wood,9,true);
    for(const s of both)bamboo(m.at(s*6.9,0,-1.86),q,6,s<0?15.6:10.73);
  }

  function liftWheel(m,q,world) {
    const hill=shoal(m.at(-1.32,0,-4),q,world,10.31,2.27,.715);
    const hub=m.at(2.87,4.52,5.43);
    for(const s of both){
      bamboo(hill.at(4.41*s,0,-.63),q,5,s<0?15.34:11.71);
      const f=hub.at(0,0,s*1.93);
      for(const j of both)f.rod([0,.31,0],[j*3.47,-6.69,0],.25,.31,cedar,M.wood,6);
      f.box(0,-1.32,0,2.11,.26,.4,red,M.wood);
      world.circle(f,2.38);
    }
    const wheel=world.move(hub,t=>[0,0,0,0,0,-.265*t]);
    wheel.rod([0,0,-2.47],[0,0,2.48],.37,.37,bronze,M.metal,10,true);
    for(const s of both)ring(wheel,0,0,s*1.21,4.65,.177,cedar,M.wood,0,TAU,24);
    for(let i=0;i<24;i++){
      const a=i*TAU/24,at=(r,z)=>[r*cos(a),r*sin(a),z];
      for(const s of both){
        if(i%2===0)wheel.rod(at(.29,s*1.21),at(4.77,s*1.21),.132,.101,0xcb8d45,M.wood,4);
        wheel.rod(at(4.59,s*1.21),at(5.04,s*1.21),.113,.088,bronze,M.metal,4);
      }
      wheel.quad(at(4.56,-1.22),at(4.56,1.22),at(5.14,1.22),at(5.14,-1.22),0xb56d31,M.wood);
      wheel.rod(at(4.86,-1.39),at(4.86,1.39),.093,.096,red,M.wood,5);
    }
    for(const s of both){
      hub.box(-2.01+s*.417,3.519,-6.57,.156,.726,9.21,cedar,M.wood);
      hub.rod([-2.01+s*.417,-2.61,-9.6],[-2.01+s*.417,3.32,-9.6],.18,.148,cedar,M.wood,5);
      hub.rod([0,.15,-1.97],[-2.01+s*.417,3.31,-2.12],.123,.111,cedar,M.wood,5);
    }
    hub.box(-2.01,3.207,-6.57,.93,.158,9.21,0xc68a50,M.wood);
    for(let i=0;i<5;i++){
      const s=hill.at(-6.07+i*1.7,0,1.71);
      s.turn([[-.71,1.56,0x57524b],[1.39,1.79,0x948275],[q(2.3,4.8),.786,0xacaa87,.43]],6,rubble,false);
    }
  }

  function archedWalk(m,q,world) {
    for(const s of both){
      const rock=shoal(m.at(9.47*s,0,0),q,world,6.16,2.09,.964);
      bamboo(rock.at(-s*.36,0,-1.54),q,7,s>0?12.58:10.75);
      k.shore.blooms(rock.at(0,0,3.14),q,1.11,0xf2a36f,30);
    }
    const p=(j,y,z)=>[j,2.25+3.16*(1-j*j/81)+y,z];
    for(let i=-9;i<9;i++){
      m.quad(p(i,0,1.49),p(i+1,0,1.49),p(i+1,0,-1.49),p(i,0,-1.49),i%2?0xa35b2f:cedar,M.wood);
      m.quad(p(i,-.49,-1.49),p(i+1,-.49,-1.49),p(i+1,-.49,1.49),p(i,-.49,1.49),cedar,M.wood);
      for(const s of both){
        const z=s*1.49;
        m.quad(p(i,-.49,z),p(i+1,-.49,z),p(i+1,0,z),p(i,0,z),red,M.wood);
        m.rod(p(i,1.23,z),p(i+1,1.23,z),.106,.108,red,M.wood);
        m.rod(p(i,.43,z),p(i+1,.43,z),.051,.051,bronze,M.wood,4);
        if(i%2===0)m.rod(p(i,-.44,z),p(i,1.46,z),.122,.096,red,M.wood,6,true);
      }
    }
    for(const s of both)for(const d of both){
      const a=m.at(...p(s*9,0,d*1.47));
      a.rod([0,-.72,0],[0,3.79,0],.162,.125,red,M.wood);
      a.box(-.74*s,3.6,0,1.74,.203,.157,gold,M.metal);
      lantern(a.at(-1.25*s,3.6,0),.82);
    }
    adult(m.at(...p(.34,.012,.51)),1.68,gold);
  }

  function sampan(m,q,world) {
    const grove=shoal(m.at(0,0,-4),q,world,10.71,1.47,.78);
    for(const s of both)bamboo(grove.at(s*4.16,0,0),q,7,s>0?10.3:15.24);
    k.shore.jetty(m.at(0,1.49,1.51),q,5.12,3,0,false,2);
    const f=world.move(m.at(1.34,0,9.32,-PI/2),t=>[.18*sin(.71*t),0,.41*cos(.32*t),.057*cos(.62*t)],
      {length:10.81,beam:2.38,draft:.39});
    const hull=Array.from({length:13},(_,j)=>{
      const t=(j-6)/6,z=6.48*t,r=.119+1.23*(1-t*t),y=.71+.72*t**4;
      return [[0,-.56,z,ink],[-r,.14,z,cedar],[-r,y,z,red],[r,y,z,0x8c633e],[r,.14,z,cedar]];
    });
    f.skin(hull,M.wood,false);
    for(let j=0;j<12;j++)for(const s of [2,3])f.rod(hull[j][s],hull[j+1][s],.07,.069,gold,M.wood,4);
    const hoop=(i,z)=>[1.263*cos(i*PI/10),.71+2.52*sin(i*PI/10),z];
    for(let j=-2;j<2;j++)for(let i=0;i<10;i++){
      f.quad(hoop(i,j),hoop(i+1,j),hoop(i+1,j+1),hoop(i,j+1),j%2?0xbe8747:0xd9a962,M.fabric);
      f.rod(hoop(i,j),hoop(i+1,j),.059,.063,cedar,M.wood,4);
    }
    adult(f.at(.14,.81,3.46),1.66,ivory);
    f.rod([.52,1.93,3],[2.63,-.44,2],.062,.083,cedar,M.wood,5);
  }

  function dragonBank(m,q,i,world) {
    if(i===2)return liftWheel(m,q,world);
    if(i===3)return archedWalk(m,q,world);
    if(i===4)return sampan(m,q,world);
    const court=shoal(m,q,world,i===0?13.12:12.33,2.13,i===0?.87:.92);
    if(i===0)moonGarden(court,q);
    else bellCourt(court,q,world);
  }

  atlas.add("karst",{
    main:pagoda, shore:dragonBank, barrier:lampPost, emblem:dragon,
    view:{distance:61,width:29},
  });

  const white=0xfffaeb, steel=0x9caead, blue=0x124562, aqua=0x18b6bf, vermilion=0xf35339;

  // Deep, laterally compressed body with an eye bar, a false eyespot,
  // protruding snout and a separately swept fan tail. Rows run nose to tail.
  function butterfly(m,s=1,yellow=0xffbd20,detail=true) {
    const n=detail?20:10;
    const sections=[[-4.53,-.42,.19,.12,ink],[-4.22,-.39,.24,.21,ivory],[-3.61,-.07,.69,.36,yellow],
      [-3.018,.07,1.53,.61,ink],[-2.58,.22,1.98,.73,ink],[-2.18,.24,2.4,.861,white],
      [-1.6,.245,2.74,.94,yellow],[-.44,.24,2.87,.97,yellow],[.21,.19,2.76,.963,white],
      [.847,.13,2.46,.88,white],[1.11,.04,2.28,.77,yellow],[2.25,-.11,1.57,.51,yellow],
      [2.83,-.18,.72,.26,ink],[3.17,-.17,.54,.183,white],[3.38,-.16,.52,.153,yellow]];
    const p=(x,y,z)=>[x*s,y*s,z*s];
    const rows=sections.map(([x,y,r,d,c])=>Array.from({length:n},(_,i)=>{
      const t=i*TAU/n,h=cos(t);
      return [...p(x-.154*h*r,y+r*h,-d*sin(t)),tint(c,1.08+.149*h)];
    }));
    m.skin(rows,M.paint);
    for(const j of [0,sections.length-1]){
      const [x,y]=sections[j];
      m.cap(rows[j],p(x,y,0),M.paint,j===0);
    }
    const tail=(f,t)=>p(3.21+f*(1.15+.411*t*t),-.17+t*(.42+1.24*f),.059*sin(6.4*t));
    for(let i=0;i<10;i++){
      const a=i/5-1,b=a+.2;
      for(const [u,v,c] of [[0,.66,yellow],[.66,.86,ink],[.86,1,white]]){
        m.quad(tail(u,a),tail(v,a),tail(v,b),tail(u,b),c,M.fabric);
      }
      if(detail)m.rod(tail(0,a),tail(1,a),s*.031,s*.016,bronze,M.metal,4);
    }
    for(const j of both){
      const fin=(a,r)=>p(-2.39+5.25*a,j*(.57+1.36*sin(PI*a)+r*(.41+1.71*sin(PI*a*.91)))+.23-.59*a,.17*cos(PI*a));
      for(let i=0;i<12;i++){
        const a=i/12,b=a+1/12;
        for(const [u,v,c] of [[0,.69,yellow],[.69,.874,ink],[.874,1,white]]){
          m.quad(fin(a,u),fin(b,u),fin(b,v),fin(a,v),c,M.paint);
        }
        if(detail)m.rod(fin(a,0),fin(a,.84),.038*s,.013*s,ivory,M.metal,4);
      }
      const eye=(x,y,z,r,d,c)=>m.rod(p(x,y,z*j),p(x,y,d*j),r*s,r*s,c,M.glass,detail?10:7,true);
      eye(-2.914,.254,.49,.365,.731,white);
      eye(-2.914,.254,.71,.253,.781,ink);
      eye(-2.98,.36,.778,.08,.809,white);
      eye(1.37,1.11,.24,.559,.696,white);
      eye(1.37,1.11,.69,.434,.733,ink);
      const root=p(-1.78,-.05,j*.791),side=p(-.618,-.183,1.56*j),end=p(.469,-1.34,1.51*j);
      m.tri(root,side,end,yellow,M.metal);
      m.tri(root,end,p(-.93,-1.12,1.24*j),0xe38b20,M.paint);
      if(detail)for(let l=0;l<4;l++){
        m.rod(root,p(-.707+l*.36,-.21-l*.346,1.553*j),.027*s,.011*s,ivory,M.metal,4);
      }
    }
  }

  // Red antlers spread away from a holdfast. Branch tips have a collar,
  // pale growing edge and a narrowing cup. Stagger forks in depth as well
  // as in elevation so the colony reads in silhouette from both headings.
  function antler(m,h,c=vermilion,full=false) {
    const pale=mix(c,0xffddb5,.55),shade=mix(c,0x662432,.54);
    const branch=(x,y,z,r,u,v,w,t,cap)=>{
      const p=(a,b,d,f,col)=>[a*h,b*h,d*h,f*h,col];
      const rows=[p(x,y,z,r,shade),p(x*.43+u*.57,y*.69+v*.31,z*.46+w*.54,(r+t)*.55,c),
        p(u,v,w,t,c)];
      if(cap)rows.push(p(u,v+t*.68,w,t*.81,pale),p(u,v+t*.98,w,t*.37,ivory));
      pipe(m,rows,c,M.rock,full?7:4);
    };
    branch(0,0,0,.108,-.038,.386,.034,.081,false);
    branch(-.038,.36,.034,.081,.071,.73,-.032,.053,false);
    branch(.069,.719,-.032,.058,-.017,.979,.052,.03,true);
    for(const s of both){
      const z=s*.067;
      branch(-.01,.17,.011,.078,s*.314,.402,z,.052,false);
      branch(s*.314,.402,z,.052,s*.35,s>0?.783:.695,z*1.6,.032,true);
      branch(s*.314,.402,z,.043,s*.545,.581-z,z*2.7,.027,true);
      branch(.071,.71,-.032,.047,s*.228,.871+z,z*1.5,.025,true);
      if(!full)continue;
      branch(s*.44,.448,z*2.13,.027,s*.422,.58,z*2.81,.018,true);
      branch(s*.314,.571,z*1.37,.036,s*.238,.693,z*1.68,.017,true);
      branch(.017,.454,.03,.046,s*.177,.602,-.234*s,.024,true);
      branch(-.022,.302,.019,.058,-s*.039,.44,.302*s,.033,false);
      branch(-s*.039,.44,.302*s,.035,s*.019,.647,.237*s,.026,true);
    }
  }

  function colony(m) {
    m.turn([[0,1.43,0x773749],[.62,1.13,0xc74639,.29],[1.31,.86,vermilion,-.089]],8,M.rock,false);
    antler(m.at(0,.33,0),7.81,vermilion,true);
  }

  function palm(m,q,h) {
    const arc=t=>[h*.13*t*t,h*t,h*.083*t];
    for(let j=0;j<10;j++){
      const a=j*.1,b=a+.1,r=h*(.031-.017*a);
      m.rod(arc(a),arc(b),r,r*.81,tint(0x865538,q(.83,1.24)),M.wood,7);
    }
    const tree=m.at(...arc(1));
    for(let j=0;j<13;j++){
      const a=j*2.4,p=tree.at(0,0,0,a);
      const length=h*q(.226,.381),rise=q(.11,.64);
      const point=(t,u)=>[length*.192*u*sin(t*PI),length*(rise*t+.18*sin(PI*t)-.56*t*t-.127*Math.abs(u)),length*t];
      const leaf=mix(0x1d603b,0x9cbd44,j/13);
      for(let i=0;i<5;i++){
        const t=i/5;
        for(const s of both)p.quad(point(t,0),point(t+.2,0),point(t+.248,s*.73),point(t+.063,s),tint(leaf,s>0?.83:1.04),50);
      }
    }
  }

  // A glazed drum wrapped in white structural fins. Four different levels
  // share exactly the same mullion axes and gently twist towards the oculus.
  function gallery(m,q) {
    const n=44;
    const v=(j,y,f=1,dy=0)=>{
      const a=j*TAU/n+.008*y;
      return [14.86*f*sin(a),y+dy,10.96*f*cos(a)];
    };
    const bands=[[0,1,0x857a66],[.39,1.022,white],[.55,.996,steel],[4.32,.996,blue],
      [4.57,1.034,white],[4.98,1.034,white],[5.16,.99,ink],[8.46,.99,blue],
      [8.52,1.088,blue],[9.24,1.088,white],[9.47,1.049,white],[9.51,.839,blue],
      [12.69,.811,aqua],[12.88,.912,blue],[13.57,.913,white],[13.86,.832,white]];
    for(let i=0;i<n;i++){
      const glass=tint(0x1c7696,q(.76,1.18)),g=0x63dade;
      for(let j=1;j<bands.length;j++){
        const [y,d]=bands[j-1],[t,e,c]=bands[j],pane=j===3||j===7||j===12;
        if(!pane){
          m.quad(v(i,y,d),v(i+1,y,d),v(i+1,t,e),v(i,t,e),c,j===1?ashlar:M.paint);
          continue;
        }
        const u=(f,a)=>v(i+f,y+(t-y)*a,d+(e-d)*a);
        const low=j===12?glass:0x12415a,high=j===3?glass:g;
        m.quad([...u(0,0),low],[...u(1,0),low],[...u(1,1),high],[...u(0,1),high],null,M.glass);
        m.rod(u(0,0),u(0,1),.093,.103,steel,M.metal,5);
        m.rod(u(.51,0),u(.51,1),.038,.04,ink,M.metal,4);
        m.rod(u(0,.77),u(1,.77),.068,.068,white,M.metal,5);
        if(i%2===0){
          const a=v(i,y,d+.046),b=v(i,t,e+.043);
          m.rod(a,b,.137,.21,white,M.paint,6);
        }
      }
      const roof=v(i,13.86,.832),next=v(i+1,13.86,.832);
      m.tri(roof,next,[0,14.17,0],white,M.paint);
      if(i%2===0){
        const p=t=>v(i+t*2,9.51,1.033);
        m.rod(p(0),v(i,10.59,1.033),.047,.042,steel,M.metal,4);
        m.rod(v(i,10.56,1.033),v(i+2,10.56,1.033),.077,.077,white,M.metal,5);
        m.rod(v(i,10.09,1.033),v(i+2,10.09,1.033),.034,.034,steel,M.metal,4);
      }
    }
    m.turn([[13.83,6.69,blue,0,0,.81],[14.44,6.43,aqua,0,0,.81],
      [15.39,4.89,0x63dade,0,0,.81],[15.91,2.38,white,0,0,.81],[16,.73,blue]],32,M.glass);
  }

  // Interlocked steel hoops support the suspended school above the skylight.
  // Pairs of wind braces form the transverse truss and meet at each hanger.
  function canopy(m,world) {
    const a=(u,s)=>[17.11*cos(u*PI),.19+30.84*sin(u*PI),s*(5.6-2.41*sin(u*PI))];
    for(const s of both){
      const tube=Array.from({length:41},(_,j)=>[...a(j/40,s),.543+.58*(1-sin(j*PI/40))]);
      pipe(m,tube,white,M.paint,10);
      for(let i=0;i<40;i++){
        const p=i/40,b=(i+1)/40;
        const line=t=>{
          const [x,y,z]=a(t,s);
          return [x+.42*cos(PI*t),y+.52*sin(PI*t),z+.291*s];
        };
        m.rod(line(p),line(b),.105,.096,aqua,M.metal,6);
        if(i%2===0)m.rod(a(p,s),a(b+.025,-s),.11,.11,steel,M.metal,6);
        if(s===1)m.rod(a(p,-s),a(p,s),.093,.091,white,M.metal,5);
      }
      for(const u of [0,1]){
        const [x,,z]=a(u,s);
        m.at(x,0,z).turn([[-.34,1.43,blue],[.63,1.49,white],[1.63,1.17,steel]],12,ashlar);
      }
    }
    for(const [u,h,size,c] of [[.49,23.36,1.374,0xffcb24],[.65,18.79,.587,0xff9358],[.337,18.68,.632,0xff9358]]){
      const [x,y,z]=a(u,1);
      m.rod([x,y,z],[x,y,-z],.126,.131,ink,M.metal);
      const mobile=world.move(m.at(x,y,0),t=>[0,0,0,.33*sin(.74*t+u*7),.051*cos(.83*t+u*17),.042*sin(.64*t+u*3)]);
      mobile.rod([0,0,0],[0,h-y,0],.065,.065,steel,M.metal,5);
      butterfly(mobile.at(0,h-y,0),size,c);
    }
  }

  function promenade(m) {
    const n=54;
    const edge=(i,y)=>[20.37*sin(i*TAU/n),y,18.05*cos(i*TAU/n)];
    for(let i=1;i<n;i++){
      m.rod(edge(i,-.071),edge(i,1.161),.064,.052,blue,M.metal,5,true);
      if(i===n-1)break;
      m.rod(edge(i,1.137),edge(i+1,1.137),.076,.076,white,M.paint,5);
      m.rod(edge(i,.617),edge(i+1,.617),.046,.046,steel,M.metal,4);
      if(i%13!==3)continue;
      const mount=m.at(...edge(i,.715),i*TAU/n);
      mount.box(0,0,.084,.631,.178,.174,blue,M.metal);
      for(let j=0;j<4;j++){
        const a=PI*j/2;
        ring(mount,0,0,.241,.453,.127,ivory,M.paint,a,a+.312,2);
        ring(mount,0,0,.241,.453,.126,vermilion,M.paint,a+.312,a+PI/2,4);
      }
    }
    m.ladder(0,18.97,-2.62,.02,steel);
    for(const s of both){
      for(const j of [1,2,3]){
        const post=m.at((4.19+j*.388)*s,0,15.79);
        post.turn([[0,.19,blue],[.16,.192,blue],[.457,.093,steel],[.511,.152,white]],6,M.metal);
      }
    }
  }

  function aquarium(m,q,world) {
    const quay=atlas.pad(m,q,world,{r:21.82,h:2.08,kind:"quay",ratio:.89,top:0xc2c3b6,color:0x777e79});
    const hall=quay.at(0,0,-1.72);
    gallery(hall,q);
    canopy(hall,world);
    const entry=hall.at(0,0,11.38);
    entry.box(0,1.92,-.97,9.83,3.83,2.23,blue,M.metal);
    for(const i of [-2,-1,0,1,2]){
      const x=i*1.871;
      face(entry,x,1.73,.19,1.746,3.3,i===0?ink:0x1689a7,M.glass);
      entry.box(x+.926,1.78,.23,.087,3.56,.227,steel,M.metal);
      for(const j of both)entry.box(x+j*.18,1.51,.31,.045,.58,.12,white,M.metal);
      entry.box(x,2.92,.291,1.81,.08,.11,white,M.metal);
    }
    entry.box(0,3.76,.84,13.23,.41,3.69,white,M.paint);
    entry.box(0,4.88,1.92,12.88,2.08,.91,blue,M.paint);
    entry.box(0,5.99,1.92,13.34,.184,1.31,aqua,M.paint);
    relief(entry.at(.12,4.236,2.407),"AQUARIUM",1.33,white,M.light);
    for(const s of both){
      const stand=quay.at(10.47*s,0,10.38);
      stand.turn([[0,2.39,steel],[.25,2.5,white],[.596,2.226,white],[.69,2.16,blue]],16,ashlar);
      antler(stand.at(0,.54,0,s*.381),6.87,vermilion,true);
      entry.rod([s*6,0,1.673],[s*5.87,3.75,2.13],.19,.138,steel,M.metal);
      seat(entry.at(s*7.19,0,-.209,s*.321));
      palm(quay.at(s*11.57,0,-10.82,-s*.72),q,s>0?11.27:9.78);
      for(const j of [-1,0,1]){
        adult(entry.at(s*(2.53+j*.832),0,3.04+q(-1.47,1.17),q(-1.52,1.88)),
          q(1.49,1.84),[gold,red,white][j+1]);
      }
    }
    promenade(quay);
  }

  function sponges(m,q,n) {
    for(let i=0;i<n;i++){
      const a=i*2.4,r=q(.29,.64),h=q(1.13,2.59);
      const f=m.at(cos(a)*q(.31,1.52),-.19,sin(a)*q(.32,1.16),.86-a);
      const lip=mix(0xc65083,0xaa80d3,q());
      f.turn([[-.31,r,0x6a3646],[h*.46,r*.89,lip,.14],[h*.932,r*1.11,lip,.35],
        [h,r*.968,ivory,.39],[h-.034,r*.62,0x803553,.391],[h*.66,r*.54,0x432a3b,.19]],
        7,M.rock);
    }
  }

  function flowerReef(m,q,world) {
    const shelf=shoal(m,q,world,12.87,1.04,.78,true);
    antler(shelf.at(-2.51,0,-2.16,-.131),13.58,0xe73932,true);
    antler(shelf.at(5.1,0,1.07,.711),8.62,0xe74c73,true);
    antler(shelf.at(-5.84,0,3.83,-.63),5.51,0xff8849);
    for(const s of both)sponges(shelf.at(2.84*s,0,5.02),q,8);
    for(let i=0;i<5;i++){
      const f=shelf.at(q(-3,4),0,q(.43,3.28),q(0,TAU)),r=q(.72,1.89);
      f.turn([[-.43,r,0x8c644d],[.64,r,0xcea867],[1.21,.641*r,0xfdd394,.21]],7,M.rock,false);
    }
  }

  function wreck(m,q,world) {
    const bank=shoal(m.at(-.72,0,-4),q,world,10.47,1.26,.58,true);
    antler(bank.at(-3.29,-.19,0,-.17),11.97,0xcd3838,true);
    palm(bank.at(4.31,0,-2.36),q,10.26);
    const bow=m.at(.13,0,5.03,-.148);
    const rib=(j,h,s)=>{
      const x=j*1.279,t=j/7;
      return [x,-1.47+h*(4.17+t*1.924),s*(2.06-1.893*t*t)*(.11+1.5*h-.58*h*h)+.93*h];
    };
    for(let i=-6;i<7;i++){
      for(const s of both){
        bow.rod(rib(i,0,s),rib(i,1,s),.171,.119,cedar,M.wood,5,true);
        const limit=i>-3&&i<1?4:8;
        for(let l=0;l<limit;l++){
          if(i===2&&l===5)continue;
          const a=l/8,b=a+.118;
          bow.quad(rib(i,a,s),rib(i+1,a,s),rib(i+1,b,s),rib(i,b,s),tint(0xa06636,q(.71,1.13)),M.wood);
        }
        if(limit===8){
          bow.rod(rib(i,1,s),rib(i+1,1,s),.16,.16,0x82421e,M.wood,5);
          bow.rod(rib(i,.731,s),rib(i+1,.731,s),.137,.132,0x642e1b,M.wood,5);
        }
      }
      if(i>2||i===-6){
        bow.quad(rib(i,.973,1),rib(i+1,.973,1),rib(i+1,.973,-1),rib(i,.973,-1),0x6e492f,M.wood);
        bow.rod(rib(i,.93,-1),rib(i,.93,1),.093,.082,cedar,M.wood,5);
      }
    }
    for(const s of both){
      for(const j of [3,4,5]){
        const [x,y,z]=rib(j,.861,s);
        bow.rod([x,y,z-s*.13],[x,y,z+s*.181],.312,.31,bronze,M.metal,9,true);
        bow.rod([x,y,z+s*.18],[x,y,z+s*.207],.238,.237,ink,M.metal,9,true);
      }
      const sail=(a,h)=>[.81+1.01*sin(h*PI)+.37*h,8.71-h*(2.19+.57*cos(10*a)+a),2.11+s*(.48+a*2.045)];
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7;
        bow.quad(sail(a,0),sail(b,0),sail(b,.41),sail(a,.41),0xca9762,M.fabric);
        if(j!==4)bow.tri(sail(a,.41),sail(b,.41),sail(b,1),0xeecf91,M.fabric);
      }
    }
    bow.rod(rib(7,0,0),rib(7,1.22,0),.21,.14,cedar,M.wood,6,true);
    bow.rod(rib(7,.92,0),[11.53,7.44,1.29],.176,.126,cedar,M.wood,6,true);
    bow.rod([2,-1,.21],[.48,11.81,2.11],.31,.16,cedar,M.wood,7,true);
    bow.rod([.81,8.71,-1.41],[.81,8.71,4.62],.131,.163,cedar,M.wood,6);
    for(const z of [-1.4,4.61]){
      bow.rod([.81,8.71,z],[.48,11.43,2.11],.044,.044,ink,M.fabric,4);
      bow.rod([.81,8.71,z],rib(6,.94,z>1?1:-1),.038,.032,ink,M.fabric,4);
    }
    antler(bow.at(-4.52,-.72,1.16,.24),5.24);
    world.circle(bow,2.36);
  }

  function divePier(m,q,world) {
    const dock=atlas.pad(m.at(0,0,-4.47),q,world,{r:10.44,ratio:.63,h:1.71,kind:"deck"});
    for(const s of both){
      dock.rod([s*4,0,0],[s*4,9.13,2.36],.219,.17,0xf2bc2d,M.paint);
      dock.rod([s*4,0,4.11],[s*4,9.13,2.36],.21,.167,white,M.paint);
      dock.box(4*s,.66,1.86,.782,1.32,4.47,blue,M.metal);
    }
    dock.box(0,9.01,2.36,9.51,.621,.784,gold,M.paint);
    dock.box(0,8.45,2.36,2.42,.651,1.31,blue,M.metal);
    dock.rod([0,8.55,2.36],[0,4.31,2.36],.066,.066,ink,M.metal);
    ring(dock,0,4.04,2.36,.41,.133,gold,M.metal,0,PI*1.68,11);
    dock.ladder(.88,6.39,-2.78,0);
    antler(dock.at(-6.34,0,-.58,-.63),5.86);
    for(const j of [1,2,3])adult(dock.at(1.63*j,.02,3.84,.14),1.71,j===1?white:blue);
    const sub=world.move(m.at(0,0,6.32,.08),t=>[.46*cos(.31*t),0,.37*sin(.53*t),.088*sin(.26*t)],
      {length:4.29,beam:8.51,draft:1.06});
    sub.turn([[-1.32,2.31,ink,0,0,.51],[-.37,4.53,blue,0,0,.54],[.33,4.91,gold,0,0,.52],
      [1.32,4.47,0xffc620,0,0,.536],[2.12,2.58,0xf0af24,0,0,.53]],18,M.paint);
    sub.turn([[1.98,1.14,ink],[2.36,1.25,steel],[2.61,1.12,blue],[3.32,1.03,aqua],[3.61,.79,white]],12,M.glass);
    sub.rod([-.27,3.51,0],[-.27,5.06,0],.106,.094,steel,M.metal);
    sub.rod([-.27,5.06,0],[-.27,5.06,.53],.109,.123,steel,M.metal,7,true);
    for(const s of both){
      for(const j of [-1,0,1]){
        const x=j*1.96,z=s*(2.14-.217*Math.abs(j));
        sub.rod([x,.72,z*.87],[x,.72,z*1.231],.659,.621,blue,M.metal,12);
        sub.rod([x,.72,z],[x,.72,z*1.249],.471,.451,aqua,M.glass,12,true);
        ring(sub,x,.72,z*1.239,.53,.077,white,M.paint,0,TAU,12);
      }
      sub.rod([s*4.74,.22,-.92],[s*4.74,.22,1.07],.611,.72,blue,M.metal,10,true);
      sub.rod([s*4.74,.22,1.04],[s*4.74,.22,1.26],.43,.44,0xffdb82,M.light,9,true);
    }
  }

  function seaArch(m,q,world) {
    for(const s of both){
      const rock=shoal(m.at(9.61*s,0,0),q,world,5.83,1.8,.956,true);
      sponges(rock.at(s*.32,0,2.56),q,7);
      antler(rock.at(-1.32*s,0,2.76,.641*s),s<0?7.53:5.11,0xea4731);
    }
    const layers=Array.from({length:24},(_,j)=>{
      const t=PI*j/23;
      return Array.from({length:14},(_,l)=>{
        const a=l*TAU/14,r=q(2.06,3.43)+.58*sin(a*7.41);
        const c=mix(0xa97e61,0xe4d2a4,.5+.47*sin(a*3));
        return [(8.93+cos(a)*r)*cos(t),.27+(10.783+cos(a)*r)*sin(t),r*sin(a)*.863-.456,tint(c,q(.77,1.147))];
      });
    });
    m.skin(layers,M.rock,false);
    antler(m.at(-1.97,11.17,-.44,-.13),7.46,0xca3627,true);
    antler(m.at(4.41,10.47,-.27,.53),5.36,0xfc7f32);
    for(let i=0;i<9;i++){
      const t=.52+i*.276;
      m.rod([8.96*cos(t),1+8.64*sin(t),-.31],[8.47*cos(t),5.43*sin(t),.27],.759,.14,0xa78369,rubble,6);
    }
  }

  function lookout(m,q,world) {
    const sand=shoal(m,q,world,13.21,1.22,.85,true);
    const tower=sand.at(1.83,0,.03,.184);
    for(const s of both){
      for(const j of both)tower.rod([2.67*s,0,j*2.52],[2.21*s,7.81,j*1.92],.181,.153,white,M.paint);
      tower.rod([-2.63,.18,s*2.57],[2.37,4.49,s*2.27],.078,.084,blue,M.metal);
      tower.rod([2.63,.18,s*2.57],[-2.37,4.49,s*2.27],.076,.072,blue,M.metal);
    }
    tower.box(0,4.63,0,6.53,.357,5.94,white,M.paint);
    tower.box(0,5.47,-.36,4.84,1.37,3.76,vermilion,M.paint);
    tower.box(0,6.66,-.36,4.71,1.31,3.71,blue,M.glass);
    tower.box(0,7.67,-.36,5.94,.39,4.95,white,M.paint);
    for(let j=-2;j<=2;j++)tower.box(j*1.146,6.7,1.549,.16,1.69,.13,white,M.paint);
    tower.box(0,5.49,1.55,1.07,.254,.124,white,M.paint);
    tower.box(0,5.49,1.55,.254,1.07,.125,white,M.paint);
    tower.ladder(-1.43,3,0,4.86,white);
    k.shore.flag(tower.at(1.92,7.79,-.53),4.31,2.79,[vermilion,white]);
    adult(tower.at(.93,4.79,2.23),1.71,red);
    for(const s of both){
      palm(sand.at(-4.57+s*2.19,0,-3.39,q(0,TAU)),q,s<0?12.93:9.34);
      antler(sand.at(6.39*s,0,3.26,s*.13),s<0?5.07:7.61);
      seat(sand.at(s*3.77,0,5.26));
    }
    sponges(sand.at(-1.77,0,6.53),q,5);
  }

  const reefs=[flowerReef,wreck,divePier,seaArch,lookout];
  atlas.add("coral",{
    main:aquarium,
    shore(m,q,i,world){reefs[i](m,q,world);},
    barrier:colony,
    emblem(m){butterfly(m.at(0,4.19,0));},
    // Include the sweep past the right footing of the arch in a narrow pane.
    view:{distance:69,width:51.6,x:4.25},
  });
})();
