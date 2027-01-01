(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,stream,forms:{orb,ring}}=k;
  const {atlas,both,rubble,ashlar,stucco,face,ledge,arch,adult,crown,sprays}=k.shore;
  const {PI,sin,cos}=Math;
  const white=0xfff9ed, lime=0xfff1d7, almond=0xe4c4a4, blush=0xffbea4;
  const lapis=0x123aaf, blue=0x096adc, turquoise=0x158fa0, deep=0x102343;
  const iron=0x353942, oak=0x825232, gold=0xffc149, bronze=0xa6662c;

  // A low platform with elliptical, wave-cut beds. Preserve the direction
  // of the bedding across a gully, but undercut the softer tuff above it.
  function ledges(m,q,world,r,d,h,kind){
    const red=kind==="caldera",ash=red||kind==="pumice",large=r>16;
    const wet=ash?0x483b42:0x5c5350;
    const cliff=red?0xa64c38:ash?0xe3c9b0:0xb8a897;
    const seam=red?0x69352f:ash?0x956456:0x7d777a;
    const crest=red?0xcd8661:ash?0xf9eedf:0xeee2ca;
    const ground=ash?0xeed6bd:0xc2aa76;
    const n=large?53:27,phase=q(0,TAU);
    const plan=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.17,.17))/n;
      const hollow=.045*(1+sin(a*3+phase))+.018*(1+cos(7*a))+q(0,.036);
      return [cos(a)*r,sin(a)*d,hollow,.075*sin(3*a+phase)+.041*sin(9*a),q(.84,1.08)];
    });
    const row=(y,w,c,bend=1)=>plan.map(([x,z,cut,dip,v])=>{
      const s=w-bend*(cut*.76+q(-.012,.013));
      return [x*s,y+h*dip*bend,z*s,tint(c,v)];
    });
    const wave=row(.035,1,wet,.81),top=row(h,.799,ground,0);
    m.skin([row(-3.9,.984,wet),wave,row(h*.22,.967,cliff),row(h*.29,.947,seam),
      row(h*.36,.964,cliff),row(h*.67,.907,cliff,.89),row(h*.705,.893,seam,.88),
      row(h*.79,.927,crest,.68),row(h*.93,.875,crest,.37),top],rubble,false);
    m.cap(top,[0,h,0,ground],M.sand);
    world.shoreline(m,wave,r,1);
    // Detached angular spurs with a dark tidemark and a broken light top.
    for(let i=0;i<n;i+=large?2:4){
      const [x,,z]=wave[i],a=m.at(.943*x,0,.943*z,Math.atan2(x,z));
      const b=q(.6,1.65),y=h*q(.23,.89),tone=tint(cliff,q(.74,1.07));
      a.turn([[-2.2,b,wet,0,0,.67],[.25*y,b,wet,0,0,.65],[y*.41,b*.91,tone,.13,0,.68],
        [y*.82,b*.76,tone,.24,-.26,.79],[y,b*.56,crest,.29,-.39,.81]],5,M.rock,false);
      if(large){
        const scale=q(.58,1.24);
        a.at(-b*.9,0,.17,q(-.3,.3)).turn([[-1.4,scale,wet],[.24,scale,wet],
          [.88*scale,scale*.76,seam],[1.14*scale,scale*.5,tone]],5,M.rock,false);
      }
    }
    // Eroded shelves collect scree on the exposed side, with a gentler
    // shingle fan at the landing. The opposite side keeps its sheer face.
    const chips=stream(Math.round(41223*h+509*d));
    for(let i=0;i<n;i++){
      const [x,,z]=wave[i],a=TAU*i/n;
      if(sin(3*a+phase)+.61*cos(a*5)<-.17||!large&&z>0&&Math.abs(x)<4.83)continue;
      if((large&&ash&&z>11.2)||(!large&&!ash&&i%2===0))continue;
      const toe=m.at(x*.871,0,z*.871,Math.atan2(x,z));
      const size=chips(.57,1.05),w=2.74*size,rise=Math.min(h*chips(.53,1.27),w*2.7);
      const c=tint(cliff,chips(.78,1.02));
      toe.turn([[-1.88,w,wet,0,0,.68],[.16,w*1.04,seam,0,0,.67],
        [rise*.72,w*.79,c,.27,-.23,.7],[rise,w*.53,crest,.48,-.56,.81]],5,M.rock,false);
      if(i%2===0)continue;
      for(let j=0;j<2;j++){
        const f=chips(.422,.891);
        toe.at(-.84+j*1.32,0,.82+size*.22,a).turn([[-1,f,wet],[.18,f*.89,seam],
          [f*.76,f*.63,c],[f*.89,f*.29,crest]],5,M.rock,false);
      }
    }
    return m.at(0,h,0);
  }

  // Painted vaults and open arcades are separate solid extrusions. Inner
  // and outer curves share their spring line with the supporting posts.
  function vault(m,r,h,d,c,inner=0,n=12){
    const p=(j,f,z)=>[f*r*cos(j*PI/n),f*h*sin(j*PI/n),z];
    for(let i=0;i<n;i++){
      const a=p(i,1,d/2),b=p(i+1,1,d/2),e=p(i,1,-d/2),f=p(i+1,1,-d/2);
      m.quad(a,b,f,e,c,stucco);
      if(inner){
        const l=p(i,inner,d/2),u=p(i+1,inner,d/2),v=p(i,inner,-d/2),w=p(i+1,inner,-d/2);
        m.quad(a,b,u,l,c,stucco);
        m.quad(f,e,v,w,c,stucco);
        m.quad(u,l,v,w,tint(c,.74),stucco);
      }else{
        m.tri(a,b,[0,0,d/2],c,stucco);
        m.tri(f,e,[0,0,-d/2],c,stucco);
      }
    }
  }

  function gallery(m,count,bay,high,depth,wall){
    const r=bay*.395;
    for(let i=0;i<=count;i++){
      const x=bay*(i-count*.5),shaft=bay*.21;
      m.box(x,high*.5,0,shaft,high,depth,wall,stucco);
      m.box(x,high-.16,0,shaft+.22,.31,depth+.22,white,stucco);
      m.box(x,.22,0,shaft+.17,.45,depth+.18,almond,ashlar);
      if(i===count)break;
      const a=m.at(x+bay*.5,high,0);
      // Fill the spandrels up to the horizontal gallery floor.
      for(let j=0;j<10;j++){
        const point=(k,z)=>[r*cos(PI*k/10),r*sin(PI*k/10),z];
        const left=point(j,depth/2),right=point(j+1,depth/2);
        a.quad(left,point(j,-depth/2),point(j+1,-depth/2),right,tint(wall,.72),stucco);
        for(const s of both){
          const z=s*depth/2,A=point(j,z),B=point(j+1,z);
          const corners=[A,[A[0],r+.23,z],[B[0],r+.23,z],B];
          if(s<0)corners.reverse();
          a.quad(...corners,wall,stucco);
        }
      }
      vault(a,r+.13,r+.13,depth+.18,white,r/(r+.13),10);
    }
    m.box(0,high+r+.35,0,count*bay+.21*bay+.21,.26,depth+.49,white,stucco);
  }

  function casement(m,x,y,z,c=blue,wide=.88){
    face(m,x,y,z,wide+.21,1.73,deep);
    face(m,x,y,z+.016,wide,1.46,0x296383,M.glass);
    face(m,x,y,z+.031,.066,1.48,lime);
    face(m,x,y+.25,z+.033,wide,.064,lime);
    for(const s of both){
      const b=m.at(x+s*(wide*.5+.14),y,z+.08,-s*.42);
      ledge(b,s*.18,0,0,.41,1.62,.088,c,M.paint);
      for(const row of [-.54,-.27,0,.27,.54])
        face(b,s*.18,row,.101,.34,.065,tint(c,.63));
    }
    ledge(m,x,y-.87,z,wide+.44,.15,.29,white,stucco);
  }

  function doorway(m,x,z,c,scale=1){
    const s=scale;
    arch(m,x,.1,z,1.54*s,2.88*s,lime,deep,.19*s,.18*s,10);
    for(const sign of both){
      const u=x+sign*.325*s;
      ledge(m,u,1.15*s,z+.015,.634*s,2.1*s,.053,c,M.paint);
      for(let j=0;j<2;j++)
        face(m,u,(.65+j)*s,z+.082,.451*s,.77*s,tint(c,.72));
      m.rod([x+sign*.13*s,1.17*s,z+.074],[x+sign*.13*s,1.17*s,z+.18],.06,.08,gold,M.metal,5,true);
    }
    for(let i=-1;i<=1;i++)
      m.rod([x,2.23*s,z+.08],[x+.48*i*s,(2.75-.22*Math.abs(i))*s,z+.08],.031,.031,white,M.paint,4);
  }

  function home(m,w,d,h,wall,c,arched=true){
    m.box(0,h*.5-.24,0,w,h+.48,d,wall,stucco);
    m.box(0,h-.05,0,w+.18,.24,d+.2,white,stucco);
    if(arched)vault(m.at(0,h+.062,0),w*.49,w*.216,d+.08,wall);
    else{
      for(const side of both)m.box(side*(w*.5-.13),h+.32,0,.26,.54,d,white,stucco);
      m.box(0,h+.3,-d*.5+.13,w-.5,.49,.26,wall,stucco);
    }
    doorway(m,-w*.198,d/2+.03,c);
    casement(m,w*.223,1.82,d/2+.032,c);
    for(const sign of both)
      casement(m.at(0,0,0,PI*sign/2),0,1.91,w*.5+.024,c,.72);
    casement(m.at(0,0,0,PI),0,1.87,d*.5+.021,c,.84);
    if(arched){
      const vent=m.at(w*.31,h*.91,-d*.25);
      vent.turn([[0,.26,wall],[w*.32,.23,wall],[w*.34,.29,almond],[w*.371,.29,white]],7,stucco);
    }
  }

  function steps(m,width,rise,run,n,c=white){
    const h=rise/n,d=run/n;
    for(let i=0;i<n;i++){
      const y=h*(n-i);
      m.box(0,y*.5-.16,d*(i+.5),width,y+.32,d+.006,c,stucco);
      m.box(0,y-.056,d*(i+.55),width+.08,.121,d+.031,i%2?lime:white,stucco);
    }
  }

  // Thorny woody stems rise before cascading over a terrace. Loose clusters
  // alternate dark leaves and papery rose, lilac and carmine bracts.
  function vine(m,q,h,w,n=6){
    const root=[0,-.24,0],elbow=[-.26*w,h*.47,.11],fork=[.13*w,h*.82,.23];
    m.rod(root,elbow,.103,.071,oak,M.wood,5);
    m.rod(elbow,fork,.074,.061,oak,M.wood,5);
    for(let i=0;i<n;i++){
      const t=2*i/(n-1)-1;
      const x=t*w,y=h*(1-.38*t*t)+q(-.21,.2),z=q(.21,.56);
      const b=w*q(.286,.468),c=[0xfe3993,0xcf166b,0xfa6da9,0xb82075][i%4];
      m.rod(fork,[x,y,z],.05,.021,oak,M.wood,4);
      crown(m,q,x,y,z,b,b*.91,0x356538,4);
      crown(m,q,x+b*.1,y+b*.16,z+b*.42,b*.88,b*.74,c,4);
      sprays(m,x,y,z+.52*b,b,b*.89,c,4);
      for(let j=0;j<7;j++){
        const a=j*2.39;
        const u=x+b*.69*cos(a),v=y+b*(.21+.53*sin(a)),f=z+b*q(.89,1.27);
        const pink=j%2?0xff67ac:0xf21877;
        m.tri([u-.24*b,v,f],[u+.18*b,v-.19*b,f],[u,v+.31*b,f+.24*b],pink,M.fabric);
        m.tri([u,v+.31*b,f+.24*b],[u+.18*b,v-.19*b,f],[u+.29*b,v+.26*b,f-.23*b],0xff94be,M.fabric);
      }
    }
  }

  function cross(m,s){
    m.box(0,.91*s,0,.193*s,1.92*s,.18*s,white,stucco);
    m.box(0,1.2*s,0,1.22*s,.204*s,.21*s,white,stucco);
    m.turn([[-.09,.29*s,lime],[.31*s,.19*s,white]],7,stucco);
  }

  function cupola(m,r,high,major=false){
    const n=major?24:16;
    m.turn([[-1.16,r*.94,white],[0,r,white],[.23,r*1.04,lime],
      [.39,r,white],[high,r,white]],n,stucco,false);
    for(let i=0;i<8;i++){
      const w=m.at(0,0,0,i*PI/4+PI/n);
      const z=cos(PI/n)*r+.038;
      if(major)arch(w,0,.63,z,.89,high-.99,white,deep,.135,.14,7);
      else face(w,0,high*.52,z,r*.26,high*.58,lapis);
      if(major)face(w,0,high*.47,z+.028,.075,high*.52,0xcacdd3);
    }
    const drum=m.at(0,high,0);
    drum.turn([[-.24,r*1.02,white],[-.12,r*1.1,white],[.085,r*1.1,lapis],
      [.22,r*1.049,blue]],n,stucco,false);
    const profile=Array.from({length:major?11:7},(_,i)=>{
      const a=1.542*i/(major?10:6);
      return [.19+r*.99*sin(a),r*1.043*cos(a),mix(lapis,0x1e92ff,.93*sin(a))];
    });
    drum.turn(profile,n,M.paint);
    cross(drum.at(0,r*.986+.15,0),r*.31);
  }

  function chapel(m,r,major=false){
    const h=r*1.6,d=r*2.83,w=r*2.39;
    m.box(0,h*.5-.32,0,w,h+.64,d,white,stucco);
    vault(m.at(0,h,0),w/2,r*.61,d,white);
    vault(m.at(0,h,d*.5),w*.52,r*.69,.39,lime,.825);
    m.box(0,h-.1,0,w+.22,.24,d+.24,lime,stucco);
    const door=m.at(0,0,d/2+.028);
    doorway(door,0,.03,lapis,r*.347);
    for(const s of both){
      const side=m.at(0,0,0,s*PI/2);
      if(major)arch(door,s*r*.756,1.28,.066,1.08,h*.61,white,deep);
      for(const x of [-.61,.61])
        arch(side,x*r,h*.24,w*.5+.02,r*.291,h*.58,white,deep,.12,.13,7);
    }
    door.rod([0,h+.22,-.01],[0,h+.22,.15],r*.186,r*.186,lapis,M.paint,14,true);
    door.rod([0,h+.22,.151],[0,h+.22,.166],r*.138,r*.131,deep,M.glass,14,true);
    cupola(m.at(0,h+r*.42,-r*.13),r,r*1.04,major);
  }

  // Turn the outside, the flared lip and the inner casting in one continuous
  // profile. The independently suspended tongue trails each reversal.
  function casting(m,s,n){
    const rows=[[-2.81,.91,0x542a1b],[-3.13,1.29,0x623213],[-3.19,1.49,gold],
      [-3.02,1.51,0xffdb75],[-2.87,1.31,bronze],[-2.47,1.08,0xb77b37],
      [-2.32,1.12,gold],[-2.22,1.045,bronze],[-1.12,.84,0xc99141],
      [-.89,.88,gold],[-.61,.71,bronze],[-.46,.32,gold],[-.08,.24,iron]];
    m.turn(rows.map(([y,r,c])=>[y*s,r*s,c]),n,M.metal);
    m.rod([0,-2.81*s,0],[0,-2.82*s,0],.92*s,.91*s,0x53271b,M.metal,n,true);
    for(let i=0;i<8;i++){
      const a=m.at(0,0,0,i*TAU/8);
      a.rod([0,-1.34*s,.898*s],[0,-2.15*s,1.018*s],.076*s,.046*s,gold,M.metal,4);
    }
  }
  function clapper(m,s){
    m.rod([0,-.32*s,0],[0,-3.54*s,0],.091*s,.106*s,iron,M.metal,6);
    orb(m,0,-3.49*s,0,.243*s,.275*s,bronze,M.metal,1,8);
  }

  function bellwall(m,world){
    m.box(0,2.62,0,8.48,5.86,5.26,lime,stucco);
    m.box(0,5.54,0,8.91,.54,5.82,white,stucco);
    for(const a of [0,PI])doorway(m.at(0,0,0,a),0,2.666,blue,1.35);
    for(const s of both){
      arch(m.at(0,0,0,s*PI/2),0,.91,4.27,1.81,3.8,white,deep);
      for(const sign of both)m.box(sign*3.48,2.68,s*2.61,.81,5.34,.27,white,stucco);
    }
    gallery(m.at(0,5.81,0),2,3.48,2.41,2.3,white);
    for(const s of both){
      const b=m.at(s*1.74,8.54,0);
      b.box(0,0,0,2.86,.19,.32,oak,M.wood);
      casting(b,.612,10);
      clapper(b,.612);
    }
    // Deep free opening above the two lower bells.
    const floor=5.81+2.41+3.48*.395+.48;
    const upper=m.at(0,floor,0);
    for(const s of both){
      const pier=upper.at(s*3.06,0,0);
      pier.box(0,2.21,0,1.09,4.42,2.88,white,stucco);
      pier.box(0,.28,0,1.35,.55,3.14,lime,stucco);
      pier.box(0,4.31,0,1.43,.41,3.14,lime,stucco);
      pier.box(0,4.53,0,1.42,.09,3.18,blue,M.paint);
    }
    vault(upper.at(0,4.42,0),3.61,3.61,2.88,white,.697,20);
    vault(upper.at(0,4.42,0),3.7,3.7,2.97,lapis,.955,20);
    cross(upper.at(0,8.01,0),1.25);
    const pivot=upper.at(0,4.87,0);
    pivot.box(0,0,0,5.46,.251,.51,oak,M.wood);
    pivot.rod([0,0,-1.21],[0,0,1.21],.158,.158,iron,M.metal,8,true);
    const swing=t=>sin(t*2.16)*(.31+.123*cos(t*.576));
    const bell=world.move(pivot,t=>[0,0,0,0,0,swing(t)]);
    const tongue=world.move(pivot,t=>[0,0,0,0,0,1.15*swing(t-.23)]);
    casting(bell,.968,20);
    clapper(tongue,.968);
  }

  // Workboat with a rising prow, painted strakes and a sun awning. Bow is
  // local +Z, the same axis used for the wave samples beneath the hull.
  function caique(m,world){
    const a=world.move(m,t=>[.07*sin(.43*t),.04,.15*sin(.7*t),.028*sin(.82*t)],
      {length:7.92,beam:2.55,draft:.51});
    const stations=[[-3.73,.69,.15],[-3.37,1.04,.086],[-2.65,1.17,.03],
      [-1.34,1.29,.01],[.23,1.27,0],[1.84,1.04,.12],[3.1,.494,.36],[4,.027,.69]];
    const edge=(lift,f,c)=>[...stations,...stations.slice().reverse()].map(([z,w,r],i)=>[
      (i<stations.length?-1:1)*w*f,lift+r,z*(.88+.12*f),c]);
    const sheer=edge(.91,.967,white);
    a.skin([edge(-.81,.18,0x752d21),edge(-.18,.88,0xb63c23),edge(.12,.98,deep),
      edge(.19,.984,white),edge(.54,1,white),edge(.616,1.01,blue),edge(.78,1.015,lapis),
      edge(.86,1.03,oak),sheer],M.paint);
    a.cap(sheer,[0,.794,0,almond],M.wood);
    a.box(0,1.24,-.04,1.48,.85,2.1,white,M.paint);
    for(const s of both){
      face(a.at(0,0,0,s*PI/2),.04,1.37,.759,1.75,.39,deep,M.glass);
      for(const z of [-2.64,.81])a.rod([s*.88,.87,z],[s*.88,2.74,z],.05,.05,oak,M.wood,5);
      for(const z of [-2,-.97,.081,1.1])
        orb(a,s*1.27,.68,z,.183,.291,s>0?white:0xff8129,M.paint,1,6);
      face(a.at(0,0,0,s<0?PI:0),0,1.36,1.067-s*.04,1.17,.42,deep,M.glass);
    }
    a.box(0,1.69,-.04,1.64,.108,2.24,blue,M.paint);
    for(let i=0;i<9;i++)
      a.box(.231*(i-4),2.72-.009*(i-4)**2,-.891,.232,.087,3.98,i%2?white:blue,M.fabric);
    a.rod([0,.91,1.41],[0,4.2,1.41],.076,.042,oak,M.wood,6,true);
    a.rod([0,4.17,1.41],[0,1.55,3.93],.019,.019,iron,M.metal,4);
    adult(a.at(.26,.97,2.28,.6),1.69,0xf17838,deep,1);
  }

  function oia(origin,q,world){
    const m=origin.at(0,0,0,.246);
    const landing=ledges(m,q,world,20.54,15.92,4.1,"caldera");
    const shelf=m.at(0,0,-4.13);
    // The upper iron-stained escarpment is cut into two habitable shelves.
    const beds=[[-.42,16.76,0x6a4140],[4.51,16.39,0xb25e48],[5.49,16.21,0x99533d],
      [6.68,16.33,0xe29a77],[7.35,15.88,0xe8c0a3],[8.46,15.62,0xebb994],[9.16,15.2,0xbc866b],
      [9.58,15.36,0xe1baa0],[11.3,14.01,0xffe6ce]];
    const rows=beds.map(([y,w,c],i)=>Array.from({length:42},(_,j)=>{
      const a=j*TAU/42,f=w*(1+.025*sin(5*a)+.02*cos(11*a)+q(-.013,.011));
      // Recess the cut behind the descending stair and the lower chapel.
      const x=cos(a)*f,z=.648*f*sin(a);
      const trim=y>8.3&&Math.abs(x-.8)<3.91?5.96:z;
      const apron=x>8&&z>-.55&&y>9.2?.727:1;
      return [x*apron,y+(i===beds.length-1?0:.26*sin(a*3)),Math.min(trim,z),tint(c,q(.86,1.04))];
    }));
    shelf.skin(rows,rubble,false);
    shelf.cap(rows.at(-1),[0,11.3,0,white],M.sand);
    // The nave and belfry share a raised courtyard. The smaller dome sits
    // on a lower spur; the separation keeps all three crosses in silhouette.
    m.box(-.25,10.38,-4.23,21.82,1.89,12.41,lime,stucco);
    m.box(-.25,11.31,-4.23,22.03,.187,12.63,white,stucco);
    chapel(m.at(-5.09,11.39,-4.66,-.083),3.94,true);
    bellwall(m.at(4.41,11.39,-3.18,.097),world);
    m.box(12.14,6.52,.118,6.99,5.31,7.53,blush,stucco);
    chapel(m.at(12.14,9.17,.13,.224),2.54);
    for(const s of both){
      const x=s*12.7;
      home(m.at(x,7.78,-6.02,s*.35),5.24,5.7,4.56,white,lapis);
      home(m.at(x,3.95,5.41,s*.46),5.74,4.98,4.47,s<0?lime:white,blue,false);
    }
    // A real open loggia and a shaded, recessed arcade wall behind it.
    const loggia=landing.at(-4.94,0,8.48);
    loggia.box(0,1.964,-2.16,11.9,4.53,3.48,blush,stucco);
    for(const x of [-3.6,0,3.6])doorway(loggia,x,-.394,lapis);
    gallery(loggia,3,3.67,2.415,.77,white);
    loggia.box(0,4.21,-1.69,12.37,.291,4.741,white,stucco);
    m.box(4.97,6.14,5.94,7.71,4.34,5.6,lime,stucco);
    home(m.at(5.83,8.26,4.28,.082),6.12,5.19,3.76,white,turquoise,true);
    home(m.at(-8.37,8.45,3.26,-.094),6.67,5.91,3.82,white,blue);
    home(m.at(-3.01,8.45,4.19,.041),4.97,4.86,3.92,blush,lapis,false);
    home(landing.at(7.21,0,8.81,.257),6.49,4.25,4.24,white,lapis,false);
    home(landing.at(-6.81,0,11.19,-.144),5.61,4.08,3.46,0xffdda1,turquoise);
    // Keep the seaward end of the arcade open, with a pergola at its foot.
    const patio=landing.at(-1.39,0,11.11);
    patio.box(0,.14,0,5.05,.28,4.47,white,stucco);
    for(const s of both){
      patio.box(s*2.18,1.46,1.74,.146,2.83,.147,blue,M.paint);
      patio.box(s*2.18,2.927,-.24,.174,.196,4.44,oak,M.wood);
      patio.box(s*1.42,.59,.22,.71,.64,2.48,white,stucco);
      patio.box(s*1.42,.955,.22,.73,.11,2.49,blue,M.fabric);
    }
    for(let i=0;i<8;i++)patio.box(0,3.03,1.91-i*.603,4.74,.13,.243,oak,M.wood);
    patio.turn([[.241,.33,iron],[.38,.13,iron],[1.02,.13,iron],[1.12,.679,white],[1.26,.68,lime]],10,M.paint);
    for(const [x,y,z,w] of [[5.83,8.29,7.23,5.96],[-8.37,8.45,6.86,5.62],[-5.58,11.41,1.82,5.83]]){
      const veranda=m.at(x,y,z);
      veranda.box(0,-.077,-.19,w+.21,.284,1.4,lime,stucco);
      for(const ty of [.29,1.04])veranda.box(0,ty,.48,w,.078,.084,blue,M.paint);
      for(let j=0;j<14;j++)veranda.box(w*(j/13-.5),.55,.48,.049,1.06,.051,lapis,M.paint);
    }
    m.box(.85,7.56,4.44,2.38,1.42,5.51,lime,stucco);
    steps(m.at(.811,8.26,1.89),2.18,3.14,5.25,14);
    steps(landing.at(2.64,0,7.11),2.25,4.21,6.53,18);
    // Whitewashed parapets at the landings and in front of the low houses.
    for(const [x,y,z,w] of [[-5.42,8.45,8.84,10.39],[6.62,11.39,1.98,6.65],
      [-5.37,11.39,2.042,8.83],[-3.51,4.1,14.11,9.57],[5.47,4.1,12.19,3.08]]){
      const f=m.at(x,y,z);
      f.box(0,.35,0,w,.76,.296,white,stucco);
      f.box(0,.76,0,w+.06,.106,.363,lime,stucco);
    }
    for(const [x,y,z,h,w,a] of [[-10.66,4.1,9.36,3.97,2.3,-.31],[-5.25,8.48,6.91,3.24,1.88,0],
      [8.52,8.21,6.98,3.32,1.75,.21],[12.35,4,8.21,3.72,2.18,.29],
      [-3.72,4.1,13.43,3.32,2.28,0],[1.65,11.39,.53,3.88,1.64,.04],
      [-12.7,8.32,-2.75,3.84,1.96,-1.31],[9.05,11.39,-6.36,3.01,1.26,1.37]])
      vine(m.at(x,y,z,a),q,h,w);
    adult(m.at(-2.51,8.44,7.96,.28),1.82,0xdd4b28);
    adult(m.at(4.26,11.41,.84,-1.2),1.74,blue);
    adult(m.at(3.43,11.41,1.19,1.76),1.67,0xf67776,white,1);
    const quay=m.at(-1,0,15.89);
    quay.box(0,-.719,0,12.62,3.35,2.71,0x9d755b,ashlar);
    quay.box(0,1.02,0,12.9,.186,2.79,almond,ashlar);
    quay.box(3.46,2.47,-1.92,2.52,3.27,1.62,white,stucco);
    steps(quay.at(3.64,1.1,-.28,-PI/2),2.04,3,5.13,15);
    for(const x of [-6.03,-3.51,.99,5.92])
      quay.at(x,0,1.1).turn([[.91,.121,iron],[1.52,.115,iron],[1.65,.21,oak]],6,M.metal);
    caique(m.at(-1.41,0,19.05,-PI/2),world);
  }

  function mill(m,world,stone,full){
    m.turn([[-.62,3.74,stone],[.46,3.76,stone],[1.12,3.58,stone],
      [7.89,3.06,stone],[8.17,3.13,lime]],17,stone===white?stucco:ashlar,false);
    doorway(m,0,3.716,blue);
    for(let j=0;j<4;j++)casement(m.at(0,0,0,PI*j/2),0,5.63,3.325,blue,.58);
    m.turn([[8.16,3.531,oak],[8.44,3.59,0x946035],[10.49,.54,0xd3a66e],
      [10.74,.19,oak]],20,M.wood,false);
    const hub=m.at(0,7.84,3.95);
    hub.rod([0,0,-1.29],[0,0,.39],.241,.204,oak,M.wood,8,true);
    const sail=world.move(hub,t=>[0,0,0,0,0,t*(full?.376:.212)]);
    const at=(a,r,z)=>[cos(a)*r,sin(a)*r,z];
    const n=full?10:8;
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      sail.rod([0,0,0],at(a,5.41,0),.087,.049,oak,M.wood,5);
      sail.rod(at(a,5.24,0),at(b,5.24,0),.023,.023,iron,M.metal,4);
      sail.rod(at(a,5.18,.014),[0,0,.96],.019,.019,oak,M.wood,4);
      if(!full&&i%2)continue;
      const end=at(a+.433,4.79,.11);
      sail.tri(at(a,1.19,.022),at(a,5.14,.033),end,white,M.fabric);
      sail.tri(at(a,1.19,.022),end,at(a+.283,3.57,.197),lime,M.fabric);
    }
    sail.rod([0,0,.02],[0,0,1.18],.29,.149,oak,M.wood,7,true);
  }

  function akrotiri(m,world){
    m.box(0,2.07,-1.98,12.1,4.41,7.19,white,stucco);
    m.box(0,4.23,-1.98,12.52,.35,7.58,lime,stucco);
    for(const s of both){
      casement(m,4.74*s,2.1,1.644,0x9f4330);
      doorway(m,2.69*s,1.65,oak,.924);
    }
    const a=m.at(0,0,1.68);
    a.box(0,4.25,0,3.78,8.98,3.58,white,stucco);
    doorway(a,0,1.81,0xa43f2e);
    for(const yaw of [0,PI/2,-PI/2,PI])casement(a.at(0,0,0,yaw),0,6.65,yaw===0||yaw===PI?1.82:1.916,0x943624,.618);
    a.box(0,8.81,0,4.49,.315,4.5,lime,stucco);
    a.turn([[8.89,1.37,iron],[9.64,1.26,iron],[9.73,1.32,white],
      [11.36,1.29,0x468d9d],[11.44,1.51,iron],[12.31,.16,0x7d3527]],12,M.metal,false);
    for(let j=0;j<12;j++){
      const b=a.at(0,0,0,j*PI/6);
      b.box(0,10.51,1.27,.076,1.64,.093,iron,M.metal);
      b.box(0,9.4,1.87,.069,.89,.06,iron,M.metal);
      b.rod([0,9.83,1.87],[.935,9.83,1.619],.046,.046,iron,M.metal,4);
    }
    const lamp=world.move(a.at(0,10.56,0),t=>[0,0,0,t*.89]);
    lamp.rod([0,0,1.24],[0,0,1.39],.471,.44,0xffdd94,M.light,12,true);
  }

  function thera(m,q,i,world){
    const h=[4.81,3.4,2.14,3.1,3.45][i];
    const a=ledges(m,q,world,14.75,i===2?9.25:13.9,h,i===1?"caldera":"pumice");
    if(i===0){
      mill(a.at(-2,0,-2,-.19),world,white,true);
      home(a.at(4.98,0,1.33,.41),5.97,6.31,4.71,blush,blue,false);
      steps(m.at(4.29,.12,13.69,-PI/2),2.01,h-.12,7.43,18);
      m.box(4.52,h*.47,11.24,2.46,h*1.06,3.44,lime,stucco);
      vine(a.at(2.5,0,5),q,3.6,2.55);
    }else if(i===1){
      akrotiri(a,world);
      a.box(0,.47,5.91,14.78,.98,.44,lime,stucco);
      for(const x of [-6,6])vine(a.at(x,0,4.38),q,3.38,1.67,5);
      adult(a.at(1.7,0,5.1),1.72,lapis);
    }else if(i===2){
      // A low landing beneath a line of vaulted boat stores.
      for(let j=-1;j<=1;j++){
        const b=a.at(j*5.87,0,-1.43);
        const c=[0xbd3c30,blue,turquoise][j+1];
        b.box(0,1.76,0,5.95,3.89,6.7,j===0?blush:white,stucco);
        vault(b.at(0,3.7,0),3,1.29,6.73,j===0?blush:white);
        arch(b,0,.08,3.39,4.39,4.37,lime,deep);
        for(let l=-4;l<=4;l++)face(b,.446*l,1.56,3.43,.414,2.91,c,M.wood);
        for(const y of [.5,2.63])ledge(b,0,y,3.46,4.03,.16,.08,tint(c,.73));
      }
      vine(a.at(-3.34,0,2.67),q,4.81,2.55);
      a.box(0,-1.19,6.66,14.65,2.47,3.85,almond,ashlar);
      a.ladder(5.65,8.61,-2.19,.04,blue);
      caique(m.at(0,0,10.84,PI/2),world);
    }else if(i===3){
      // Terrace cafe, a blue-striped canopy and two outdoor tables.
      home(a.at(-4.51,0,-1.3,-.21),7.52,6.8,5.2,white,lapis);
      home(a.at(3.01,0,-1.9,.11),7.03,7.23,6.27,0xffcc8b,turquoise,false);
      for(const s of both){
        a.rod([s*4.8,0,6.57],[s*4.8,3.39,6.57],.082,.082,blue,M.paint,6);
        const table=a.at(2.44*s,0,4.78);
        table.turn([[0,.32,iron],[.16,.11,iron],[.979,.11,iron],[1.01,.91,lime],[1.14,.91,white]],9,M.paint);
        for(const j of both){
          const seat=table.at(j*1.33,0,0,-j*PI/2);
          seat.box(0,.54,0,.64,.11,.68,oak,M.wood);
          for(const d of both)seat.box(.27*d,.6,-.24,.088,1.24,.078,blue,M.paint);
          seat.box(0,1.12,-.24,.664,.215,.11,blue,M.paint);
        }
      }
      for(let j=-7;j<=7;j++){
        const x=j*.681,c=j%2?blue:white;
        a.quad([x-.341,3.4,6.69],[x+.341,3.4,6.69],[x+.341,4.33,1.43],[x-.341,4.33,1.43],c,M.fabric);
        face(a,x,3.24,6.69,.682,.34,c,M.fabric);
      }
      vine(a.at(-6,0,3.31),q,5.3,2.56);
      adult(a.at(.81,0,5.43,-.89),1.71,0xfe7552,deep,1);
      adult(a.at(.14,0,6.17,2.67),1.64,white,blue);
      steps(m.at(.37,0,10.26),3.29,h,3.6,12,almond);
    }else{
      chapel(a.at(-2.7,0,-1.41,-.22),2.83);
      gallery(a.at(4.97,0,.6,.35),2,3.47,3.11,1.6,blush);
      vine(a.at(2.19,0,3.02),q,4.27,2.61);
      vine(a.at(-6.34,0,3.95),q,3.51,1.75,4);
      steps(m.at(-2.7,.1,10.64),2.57,h-.1,4.36,14);
    }
  }

  function amphora(m){
    const rows=[[0,1.48,lapis],[.24,1.62,blue],[.51,1.54,white],[.76,1.13,gold],
      [1.01,.937,deep],[1.63,1.54,lapis],[2.43,2.19,blue],[3.42,2.68,lime],
      [4.57,2.93,white],[5.4,2.91,lime],[5.74,2.82,lapis],[6.28,2.58,blue],
      [6.78,1.65,gold],[7.04,1.18,white],[8.53,1.09,lime],[8.71,1.61,lapis],
      [9.12,1.66,blue],[9.14,1.23,gold],[8.82,.94,deep],[8.19,.887,deep]];
    m.turn(rows,20,M.paint,false);
    m.rod([0,8.11,0],[0,8.201,0],.95,.942,deep,M.matte,16,true);
    for(const s of both){
      const path=[[s*1.14,8.21,0],[s*2.7,8.07,0],[s*3.65,7.58,0],
        [s*3.97,6.71,0],[s*3.91,5.84,0],[s*3.42,5.25,0],[s*2.77,5.06,0]];
      for(let i=1;i<path.length;i++)m.rod(path[i-1],path[i],.28,.28,lapis,M.paint,7,true);
    }
    for(let i=0;i<20;i++){
      const a=m.at(0,0,0,(i+.5)*PI/10);
      a.quad([0,3.56,2.72],[.34,4.54,2.924],[0,5.28,2.911],[-.34,4.54,2.924],blue,M.paint);
    }
  }

  function alarm(m){
    const a=m.at(0,7.45,0);
    casting(a,1.97,16);
    clapper(a,1.97);
    a.box(0,0,0,7.75,.5,.75,oak,M.wood);
    for(const s of both){
      a.box(3.46*s,0,0,.43,.69,.936,iron,M.metal);
      m.box(3.59*s,3.73,0,.684,7.46,1.31,white,stucco);
      m.box(3.59*s,.47,0,.96,.94,1.71,lapis,M.paint);
    }
    vault(a.at(0,.13,0),3.92,2.94,1.32,white,.82,14);
    vault(a.at(0,.13,0),4.01,3.04,1.36,blue,.945,14);
  }
  atlas.add("santorini",{main:oia,shore:thera,barrier:alarm,emblem:amphora,
    view:{distance:69,angle:.573}});

  const ivory=0xffeed3, marble=0xe6d7bf, shell=0xfff9e8, ochre=0xc89b63;
  // Broad ash-grey seams split into several thinner, tapering veins.
  function vein(m,q,x1,y1,x2,y2,z,width,col){
    const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy);
    const ux=-dy/length,uy=dx/length;
    const nodes=Array.from({length:9},(_,i)=>{
      const t=i*.125,r=width*(.32+.81*sin(PI*t)),shift=q(-1.83,1.83)*r;
      const at=d=>[x1+t*dx+(d*r+shift)*ux,y1+t*dy+(d*r+shift)*uy,z];
      return [at(-1),at(.16),at(1)];
    });
    for(let i=1;i<nodes.length;i++){
      const [a,b,c]=nodes[i-1],[u,v,w]=nodes[i];
      m.quad(a,u,v,b,tint(col,q(.91,1.05)),M.snow);
      m.quad(b,v,w,c,mix(col,shell,.52),M.snow);
      if(i===3||i===6)m.tri(c,w,[c[0]+width*8*ux+dx*.17,c[1]+width*8*uy+dy*.17,z+.003],col,M.snow);
    }
  }

  // Cut blocks retain broken corners and a shallow irregular chamfer. Tall
  // uprights have individually chipped arrises, leaving the broad faces flat.
  function slab(m,q,w,h,d,c,detail=0){
    const x=w/2,z=d/2,b=Math.min(w,h,d)*.078;
    const contour=(y,f)=>{
      const u=x-f,v=z-f;
      const corner=()=>q(.61,1.99)*b;
      return [[-u+corner(),-v],[u-corner(),-v],[u,-v+corner()],[u,v-corner()],
        [u-corner(),v],[-u+corner(),v],[-u,v-corner()],[-u,-v+corner()]]
        .map(([X,Z],i)=>[X,y,Z,tint(c,i%2?q(.95,1.03):q(.83,.974))]);
    };
    const rows=[contour(0,b*.87),contour(b,0)];
    if(detail>1)for(let i=1;i<8;i++)rows.push(contour(h*i/8,0));
    rows.push(contour(h-b,0),contour(h,b*.92));
    m.skin(rows,M.snow,false);
    m.cap(rows.at(-1),[0,h,0,c],M.snow);
    m.cap(rows[0],[0,0,0,c],M.snow,true);
    if(!detail)return;
    const wide=w>h;
    for(const yaw of [0,PI]){
      const a=m.at(0,0,0,yaw);
      const n=detail===1?1:6;
      for(let j=0;j<n;j++){
        const color=j%2?0xb7afa4:0xd5c0a3;
        const t=(j+.4)/n;
        if(wide){
          const u=w*(.757*t-.458),d=.084+.049*sin(3.43*j);
          vein(a,q,u,h*(.18+.09*cos(j*2.59)),u+w*d,h*(.76-.12*sin(j*4.29)),
            z+.014,Math.min(w,h)*(.021+.006*sin(j*5.73)),color);
        }else{
          const y=h*(.74*t+.057);
          vein(a,q,-x*.67,y,x*.66,y+h*.102,z+.014,w*.018,color);
        }
      }
    }
    if(detail<2)return;
    for(const s of both){
      const a=m.at(0,0,0,s*PI/2);
      for(const f of [.091,.34,.49,.73])
        vein(a,q,-z*.637,h*f,z*.652,h*(f+.096),x+.014,d*.024,0xc0ad9a);
    }
  }

  // The purple panicles stand above their paired, curling blade leaves.
  function plumes(m,q,n,height){
    for(let i=0;i<n;i++){
      const a=i*2.39,r=q(.04,1.24);
      const x=r*cos(a),z=r*sin(a),h=height*q(.57,1.09);
      const b=m.at(x,0,z,a);
      const lean=q(.06,.68),green=i%2?0x838749:0x9ca74e;
      b.rod([0,-.218,0],[lean,h,0],.042,.022,green,M.leaf,3);
      for(const s of both){
        const p=[lean*.37,h*.31,0],tip=[lean*.79+1.09*s,h*.54,.043];
        const e=[lean*.56+.47*s,h*.674,-.147],f=[e[0],e[1]+.04,.147];
        b.tri(p,e,f,green,M.leaf);
        b.tri(e,tip,f,tint(green,1.29),M.leaf);
      }
      const c=[0xab618e,0xb889c3,0x96629b,0xcd9cc7][i%4];
      b.turn([[h-.47,.045,green,lean*.81],[h-.19,.158,c,lean],
        [h+.14,.108,tint(c,1.22),lean+.054],[h+.37,.021,0xffddb4,lean+.124]],4,M.fabric);
    }
  }

  function olive(m,q,h){
    const bend=h*.12;
    m.turn([[-.21,.445,0x674536],[.61,.274,oak],[h*.29,.318,0x674536,bend],
      [h*.51,.17,oak,-bend*.21]],6,M.wood,false);
    for(let j=0;j<5;j++){
      const a=2.4*j,r=h*q(.23,.43),x=r*cos(a),z=r*sin(a),y=h*q(.63,.91);
      const elbow=[x*.58,y*.72,z*.48];
      m.rod([0,h*.419,0],elbow,.187,.134,oak,M.wood,5);
      m.rod(elbow,[x,y,z],.138,.061,oak,M.wood,5);
      const leaf=j%2?0x738450:0x617644;
      crown(m,q,x,y,z,h*.32,h*.226,leaf,5);
      sprays(m,x,y,z,h*.31,h*.216,tint(leaf,1.29),6);
    }
  }

  // Eroded fluted drums. The break traverses both lips of every flute,
  // exposing a sloping patch of stone instead of a flat cap on a cylinder.
  function drum(m,q,r,h,broken){
    const n=r<1?8:12,chip=Array.from({length:n},()=>q(.2,1.23));
    const section=(y,f,worn=0)=>Array.from({length:3*n},(_,i)=>{
      const a=i*TAU/(3*n),cut=i%3===1;
      const radius=r*f*(cut?.923:1);
      const g=chip[Math.floor(i/3)];
      return [radius*cos(a),y-worn*(.56+.51*cos(a)+.21*g),radius*sin(a),
        tint(cut?0xc7b598:marble,.927+.096*g)];
    });
    const lip=section(h,.848,broken?Math.min(r*.48,h*.51):0);
    m.skin([section(.23,1),section(h*.47,.982),section(h*.775,.941,broken?.093:0),lip],M.snow,false);
    m.cap(lip,[0,h-(broken?r*.21:0),0,ivory],M.snow);
    m.turn([[0,r*1.35,almond],[.13,r*1.29,marble],[.21,r*1.05,ivory],
      [.33,r*1.13,shell],[.42,r*.987,marble]],12,M.snow);
    if(!broken){
      m.turn([[h-.38,r*.851,ivory],[h-.28,r*.981,marble],
        [h-.19,r*.947,shell],[h+.03,r*1.24,ivory]],12,M.snow);
      m.box(0,h+.164,0,r*2.61,.29,r*2.61,marble,M.snow);
    }
  }

  // Each ray is a ridged solid with a dark return and a bright bevel.
  // Leave the sky showing between them, including in the race marker.
  function sun(m,s,detail){
    const p=(a,r,z)=>[cos(a)*s*r,sin(a)*s*r,s*z];
    const n=detail?36:20;
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      const left=p(a-.164,1.63,0),right=p(a+.164,1.63,0);
      const tip=p(a,i%2?3.53:4,.041),back=p(a,2.38,-.264),front=p(a,2.38,.334);
      m.tri(left,tip,front,0xffb93c,M.light);
      m.tri(front,tip,right,0xe88a24,M.metal);
      m.tri(left,front,right,gold,M.metal);
      m.tri(back,tip,left,0xffb93c,M.light);
      m.tri(right,tip,back,gold,M.metal);
      m.tri(right,back,left,0xc57721,M.metal);
    }
    m.rod([0,0,-.24*s],[0,0,.24*s],s*2.03,s*2.03,bronze,M.metal,n);
    for(const sign of both){
      const a=m.at(0,0,0,sign<0?PI:0);
      a.rod([0,0,.219*s],[0,0,.357*s],2.08*s,1.91*s,gold,M.metal,n,true);
      a.rod([0,0,.368*s],[0,0,.415*s],1.759*s,1.731*s,0xbf6018,M.metal,n,true);
      for(let j=0;j<n;j++){
        const t=j*TAU/n,u=(j+1)*TAU/n;
        a.quad(p(t,1.638,.42),p(u,1.638,.42),p(u,1.14,.774),p(t,1.14,.774),gold,M.light);
        a.tri(p(t,1.14,.774),p(u,1.14,.774),[0,0,.93*s],0xffeb93,M.light);
      }
      if(detail)for(let j=0;j<24;j++)
        a.rod(p(j*PI/12,1.816,.334),p(j*PI/12,1.816,.467),.094*s,.066*s,shell,M.metal,6,true);
    }
  }

  // Raised sill, two individual jambs and a single long lintel. Preserve
  // the quarry bosses on the outside and the staggered unfinished bands.
  function portara(m,q){
    slab(m,q,22.58,2.63,5.1,marble,2);
    for(const s of both){
      const upright=m.at(s*8.944,2.59,0);
      slab(upright,q,4.14,19.86,4.48,ivory,2);
      const outside=upright.at(s*2.02,0,0,s*PI/2);
      for(const [y,h,span] of [[2.97,1.71,1.19],[12.68,1.36,.71],[17.71,1.57,1.38]]){
        slab(outside.at(.13,y,.418),q,2.92,h,span+.27,marble,1);
        outside.box(.15,y+h*.12,.168,3.38,.37,.56,0xc2b09b,M.snow);
      }
      for(const side of both){
        const f=upright.at(0,0,0,side>0?0:PI),p=s*side;
        // The narrow raised mouldings border the reveal. Chips break the
        // profile, but there are no masonry joints through the upright.
        for(const [x,w,z,c] of [[-1.419,.28,.186,shell],[-1.074,.34,.119,marble],
          [-.66,.431,.071,ivory]]){
          const a=f.at(x*p,0,2.201);
          ledge(a,0,9.96,0,w,19.48,z+.052,c,M.snow);
          if(w>.31)for(const y of [2.78,8.48,16.33])
            face(a,0,y,z+.065,w*.89,.14,0xb2a490,M.snow);
        }
        f.rod([-1.604*p,.23,2.323],[-1.604*p,19.77,2.323],.096,.092,white,M.snow,7);
      }
      // Protruding brackets to either side of the cornice.
      slab(m.at(s*11.17,23.44,0),q,2.19,1.19,5.13,marble,1);
    }
    slab(m.at(0,22.39,0),q,23.12,3.37,4.99,shell,2);
    for(const yaw of [0,PI]){
      const f=m.at(0,0,0,yaw);
      for(const [y,w,h,d] of [[22.67,17.87,.22,.276],[23,18.42,.366,.154],
        [23.49,18.72,.427,.088]])
        ledge(f,0,y,2.459,w,h,d,ivory,M.snow);
      for(const x of [-9.22,-7.93,7.93,9.22])
        ledge(f,x,24.07,2.42,.67,.47,.35,marble,M.snow);
    }
    slab(m.at(0,25.69,0),q,23.64,.481,5.37,marble,1);
    slab(m.at(0,26.145,0),q,24.42,.567,5.56,ivory);
  }

  function heliostat(m,world){
    // Bronze bearings support a moving sun inside a fixed annulus.
    const a=m.at(0,12.58,0);
    for(const s of both){
      a.rod([s*5.61,0,0],[s*7.02,0,0],.154,.248,bronze,M.metal,8);
      a.rod([s*6.49,0,0],[s*6.838,0,0],.338,.591,gold,M.metal,10,true);
      a.rod([0,s*5.74,0],[0,s*9.99,0],.077,.095,bronze,M.metal,6);
      a.rod([0,s*9.47,0],[0,s*9.97,0],.218,.396,gold,M.metal,8);
    }
    ring(a,0,0,0,5.847,.172,bronze,M.metal,0,TAU,48);
    ring(a,0,0,.046,5.684,.086,gold,M.metal,0,TAU,48);
    for(let i=0;i<24;i++){
      const t=i*PI/12,w=i%3?.082:.169;
      a.rod([5.7*cos(t),5.7*sin(t),0],[6.02*cos(t),6.02*sin(t),0],w,w,gold,M.metal,5,true);
    }
    // The central bearing sits on a brace set back from the moving spokes.
    a.rod([0,-5.91,-.44],[0,5.91,-.44],.121,.121,bronze,M.metal,6);
    a.rod([0,0,-.73],[0,0,.37],.39,.38,bronze,M.metal,8);
    const rotor=world.move(a.at(0,0,.318),t=>[0,0,0,0,0,t*.176]);
    sun(rotor,1.306,true);
  }

  function palatia(m,q,world){
    const hill=ledges(m,q,world,20.78,19.96,3.82,"marble");
    // Discontinuous courses trace both edges of the unfinished sanctuary.
    const a=hill.at(0,0,-1.34,.103);
    for(const s of both){
      for(let j=0;j<8;j++){
        const z=3.12*(j-3.5)+.57;
        const x=s*(Math.abs(z)>9.7?10.46:12.16);
        const rock=a.at(x,0,z,q(-.051,.051));
        const rise=q(.79,1.17);
        slab(rock,q,2.81,rise,3.076,tint(marble,q(.82,1)));
        if(j===0||j===2||j===6)slab(rock.at(s*.143,rise,0,.07),q,2.24,q(.53,1.52),2.68,ivory,1);
      }
      for(let i=0;i<5;i++){
        const b=a.at(3.49*(i-2),-.133,s*9.27,.014*sin(i));
        slab(b,q,3.44,q(.46,.79),1.85,i%2?marble:ivory);
      }
      const post=a.at(s*8.937,0,.03);
      slab(post,q,5.14,1.39,7.04,almond,1);
      slab(post.at(0,1.36,0),q,4.93,.488,6.36,shell);
    }
    for(let i=0;i<4;i++)slab(a.at(3.23*(i-1.5),0,0),q,3.22,1.84,5.22,marble);
    for(const yaw of [0,PI]){
      const f=a.at(0,0,0,yaw);
      for(let i=0;i<9;i++){
        const y=.48*(8-i);
        slab(f.at(0,y,2.851+.551*i),q,7.86,.544,.822,i%2?marble:ivory);
        f.box(0,y*.5-.01,2.851+.551*i,7.76,y+.081,.561,0xaa9585,rubble);
      }
    }
    const gate=a.at(0,1.826,0);
    portara(gate,q);
    heliostat(gate,world);
    for(const [x,z,r,h] of [[-13.81,5.81,1.68,3.88],[13.46,6.94,1.79,4.21],
      [-9.21,-11.27,1.36,3.46],[7.11,11.44,1.17,2.6],[5.75,-10.71,1.28,1.87]])
      drum(hill.at(x,0,z),q,r,h,true);
    // Displaced marble offcuts and low foundation courses in the forecourt.
    for(const [x,z,yaw] of [[-7.3,7.09,.29],[-6.23,9.74,-.133],[4.92,5.78,-.318],
      [9.07,-6.27,-.88],[-6.93,-6.08,.14],[4.94,-8.84,-.35],[-9.87,10.36,.33]]){
      const fragment=hill.at(x,-.06,z,yaw);
      slab(fragment,q,q(2.07,3.41),q(.69,1.49),1.96,tint(marble,q(.88,1.08)),1);
      for(let j=0;j<4;j++){
        const t=q(.184,.601);
        fragment.at(q(-1.55,1.55),0,1.37+q(-.29,.49),j).turn([[-.13,t,0xa69b8a],
          [t*.61,t*.86,marble],[t*.92,t*.39,shell]],5,M.snow,false);
      }
    }
    for(const [x,z] of [[-13.67,-4.58],[11.56,-8.57]])olive(hill.at(x,0,z),q,5.19);
    for(const [x,z] of [[-14.67,-1],[-13.43,7.88],[-5.58,12.44],[9.63,10.95],
      [14.82,3.69],[14.87,-1.95],[5.16,-12.16],[-8.75,-11.96],[-12.21,-6.53]])
      plumes(hill.at(x,0,z),q,10,q(1.43,2.73));
    // The paved path climbs to the precinct. Low ropes follow the bend.
    const trail=hill.at(.47,0,0,.048);
    for(let j=0;j<8;j++){
      const z=7.15+j*1.21;
      trail.box(0,-.051,z,4.12,.36,1.19,tint(almond,q(.94,1.08)),ashlar);
      if(j%2)continue;
      for(const side of both){
        const x=side*1.988;
        trail.rod([x,-.06,z],[x,1.162,z],.092,.087,oak,M.wood,6,true);
        if(!j)continue;
        trail.rod([x,1.09,z],[x,.817,z-1.21],.046,.046,oak,M.wood,4);
        trail.rod([x,.817,z-1.21],[x,1.09,z-2.42],.046,.046,oak,M.wood,4);
      }
    }
    for(const [x,z,yaw,c] of [[-1.06,13.07,2.29,lapis],[.19,12.56,-1.31,0xe14635],
      [.41,7.88,2.7,white],[1.08,14.58,-.27,0xf3922e]])
      adult(trail.at(x,.124,z,yaw),1.74,c,deep,1);
    const way=m.at(1.25,0,15.77,.048);
    steps(way,4.21,3.95,5.14,14,almond);
    way.box(0,1.19,-.45,4.23,4.39,2.34,0x9b8168,ashlar);
  }

  function kastro(m,q){
    const wall=0xc9a476;
    m.box(-2.87,3.54,-1.34,10.48,7.46,6.14,wall,ashlar);
    m.box(-2.87,7.31,-1.34,10.91,.54,6.34,almond,ashlar);
    arch(m,-2.62,.12,1.77,3.68,5.32,marble,0x432d24,.23,.39,11);
    for(let i=-5;i<=5;i++)
      face(m,-2.62+.294*i,1.79,1.81,.259,3.19,oak,M.wood);
    for(const y of [.66,2.77])ledge(m,-2.62,y,1.82,3.21,.17,.092,iron);
    home(m.at(-3.52,7.58,-1.87,-.08),6.82,4.52,4.15,blush,lapis,false);
    const tower=m.at(4.11,0,1.56);
    tower.turn([[-.41,4.02,0x957962],[1.84,3.82,wall],[3.77,3.39,wall],[4.12,3.49,almond],
      [4.23,3.41,wall],[10.61,3.39,wall],[11.03,3.74,almond],[11.84,3.74,wall]],18,ashlar,false);
    for(let j=0;j<12;j++){
      const b=tower.at(0,0,0,j*PI/6);
      b.box(0,12.2,3.43,.95,.944,.59,wall,ashlar);
      b.box(0,10.51,3.431,.29,.69,.34,almond,M.snow);
      if(j%2===0)arch(b,0,7.09,3.419,.712,2.21,almond,deep,.16,.127,6);
      else face(b,0,5.31,3.429,.166,.91,iron);
    }
    casement(m,-6.47,4.71,1.77,oak);
    olive(m.at(-6.43,0,5.34),q,4.82);
  }

  function sangri(m,q){
    // A surviving strip of the porch, several restored uprights and the
    // broken end of the cella wall leave long views through the ruin.
    for(let i=0;i<4;i++)m.box(0,.27+i*.414,0,16.71-i*.79,.461,11.38-i*.63,
      i%2?marble:ivory,ashlar);
    const a=m.at(0,1.742,0);
    for(let i=0;i<5;i++){
      const x=(i-2)*3.11;
      drum(a.at(x,0,3.34),q,.816,i<3?7.31:i===3?4.37:2.24,i>=3);
      if(i<3)a.box(x,8.188,3.34,3.121,1.18,2.28,ivory,M.snow);
    }
    slab(a.at(-3.11,8.747,3.34),q,9.54,.456,2.45,marble,1);
    for(let j=0;j<8;j++){
      const u=a.at(-6.11+j*1.721,0,-3.23);
      const h=[5.88,5.42,3.78,1.84,1.46,6.54,6.02,4.18][j];
      u.box(0,h/2,0,1.688,h,1.58,j%2?marble:ivory,ashlar);
      slab(u.at(0,h,0),q,1.66,.47,1.71,marble);
    }
    for(const s of both)slab(a.at(1.37+s*1.51,0,-.81),q,1.118,6.88,1.87,ivory,1);
    slab(a.at(1.37,6.86,-.81),q,4.83,1.02,1.98,marble,1);
    steps(m.at(1.61,0,5.42),3.12,1.34,2.63,6,marble);
  }

  // The travelling chain winds through the sheave above the gallery. The
  // free tail is concealed inside the beam while the stone and straps rise.
  function quarry(m,q,world){
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      if(j===3&&i!==1)continue;
      slab(m.at(4.04*(i-1),j*1.842,-3.84-.68*j,.019*i),q,4.01,1.86,5.73,
        (j+i)%2?ivory:marble,1);
    }
    const a=m.at(0,0,2.84,.086);
    for(const s of both){
      const b=a.at(6.56*s,0,0);
      for(const d of both){
        b.rod([0,0,d*2.39],[0,11.01,0],.387,.29,oak,M.wood,7);
        b.rod([0,.31,d*2.38],[0,4.84,-d*1.34],.12,.12,bronze,M.metal,5);
      }
      b.rod([0,7.93,0],[-s*3.23,10.68,0],.19,.18,oak,M.wood,6);
      b.box(0,10.87,0,1.04,.99,1.16,iron,M.metal);
      slab(b.at(.028,0,2.25),q,1.74,.673,1.86,marble);
    }
    a.box(0,10.82,0,15.46,.738,.947,oak,M.wood);
    a.box(0,11.26,0,15.83,.24,1.16,ochre,M.metal);
    a.box(0,10.21,0,2.41,.84,1.72,iron,M.metal);
    for(const x of [-.64,.64])
      a.rod([x,10.18,.79],[x,10.18,1.01],.33,.33,gold,M.metal,10,true);
    for(const x of [-.65,.65]){
      a.box(x,12.12,0,.53,2.38,.67,iron,M.metal);
      a.box(x,13.39,0,.73,.23,.94,ochre,M.paint);
      a.box(x,12.23,.359,.24,1.51,.086,bronze,M.metal);
    }
    const load=world.move(a,t=>[0,2.56+1.57*sin(t*.71),0]);
    slab(load,q,4.8,1.81,2.68,shell,1);
    for(const s of both){
      const b=load.at(1.48*s,0,0);
      b.box(0,-.079,0,.26,.23,2.96,iron,M.metal);
      for(const side of both)
        b.rod([0,-.14,1.439*side],[0,2.34,1.37*side],.074,.074,bronze,M.metal,5);
      for(const side of both)
        b.rod([0,2.34,1.37*side],[-.83*s,3.68,0],.066,.066,bronze,M.metal,5);
      b.rod([-.83*s,3.68,0],[-.83*s,8.98,0],.064,.064,iron,M.metal,5);
    }
    adult(a.at(-4.28,0,1.65,2.48),1.81,0xdd4d2a,deep,1);
    for(let i=0;i<3;i++)slab(m.at(i*1.97-3.1,-.018,7.03,.22),q,1.93,q(.69,1.36),2.28,marble,1);
  }

  function cyclades(m,q,i,world){
    const h=[2.19,3.29,3.04,1.64,3.67][i];
    const a=ledges(m,q,world,14.81,13.43,h,"marble");
    if(i===0)kastro(a,q);
    else if(i===1)sangri(a.at(0,0,-1.49,-.151),q);
    else if(i===2)quarry(a,q,world);
    else if(i===3){
      // Small harbour chapel on a low marble skerry.
      const church=a.at(-1.37,0,-.66,.223);
      chapel(church,2.47);
      const b=church.at(5.04,0,.99);
      gallery(b,1,3.76,3.59,1.41,white);
      b.box(0,3.47,0,3.16,.258,.302,oak,M.wood);
      casting(b.at(0,3.38,0),.738,9);
      clapper(b.at(0,3.38,0),.738);
      cross(b.at(0,5.54,0),.94);
      steps(m.at(-1.8,.05,7.54),3.8,h-.05,4.92,9,marble);
      for(let j=0;j<4;j++)slab(a.at(-6.78,0,-3.4+j*2.16),q,1.49,.71,2.16,marble,1);
    }else{
      mill(a.at(1.74,0,-1.68,.301),world,0xd4b687,false);
      const stump=a.at(-5.84,0,1.41);
      stump.turn([[-.3,3.13,0x896e5b],[.74,3.01,almond],[4.56,2.68,marble]],14,ashlar,false);
      doorway(stump,0,3.07,oak);
      olive(a.at(6.19,0,3.74),q,4.79);
      for(let j=0;j<3;j++)slab(stump.at(.03,4.5,-1.78+j*1.47,.07),q,3.13,q(.2,.76),1.33,marble);
    }
    for(const [x,z] of [[-9.17,4.16],[7.54,6.36],[4.16,8.83]])
      plumes(a.at(x,0,z),q,7,q(1.79,2.84));
  }

  function solarMark(m){
    m.turn([[0,1.51,bronze],[.36,1.63,gold],[.51,.71,iron],[2.16,.407,lapis],
      [2.78,.728,gold]],10,M.metal);
    sun(m.at(0,4.84,0),1.069,false);
  }

  function marbleMark(m){
    m.box(0,.4,0,9.87,.8,3.73,marble,M.snow);
    m.box(0,.86,0,9.11,.19,3.41,lapis,M.paint);
    for(const s of both){
      const a=m.at(3.43*s,.93,0);
      a.box(0,3.62,0,1.73,7.23,2.72,ivory,M.snow);
      for(const z of both){
        a.box(-.543*s,3.62,z*1.39,.245,7.12,.12,marble,M.snow);
        a.box(-.324*s,3.62,z*1.38,.141,7.11,.092,white,M.snow);
      }
      for(const y of [2.14,5.96])a.box(.97*s,y,0,.48,.64,1.86,marble,M.snow);
      a.box(0,7.19,0,2.36,.58,2.76,gold,M.metal);
    }
    m.box(0,9.04,0,9.58,1.43,2.91,white,M.snow);
    m.box(0,9.83,0,9.79,.215,3.19,almond,M.snow);
    m.rod([0,6.39,0],[0,8.47,0],.119,.119,gold,M.metal,6);
    ring(m,0,4.72,0,1.742,.236,lapis,M.paint,0,TAU,19);
    for(const s of both)m.rod([0,4.72,0],[0,4.72,.45*s],.73,.46,gold,M.metal,11,true);
    for(const s of both)m.rod([0,4.72,0],[1.66*s,4.72,0],.116,.116,bronze,M.metal,5);
  }
  atlas.add("naxos",{main:palatia,shore:cyclades,barrier:solarMark,emblem:marbleMark,
    view:{distance:69,angle:-.238}});
})();
