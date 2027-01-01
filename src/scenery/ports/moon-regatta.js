(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,mix,tint,palm,forms:{orb}}=k;
  const {atlas,ashlar,stucco,rubble,turf,tile,face,hip,adult,both,relief,crown,sprays}=k.shore;
  const {cos,sin,PI,abs,sqrt}=Math;
  const shell=0xffefcf,white=0xfffbef,lagoon=0x106c79,lapis=0x16355f,
    brass=0xcb8131,gold=0xffc64a,teak=0x985434,bronze=0x6a3d32,
    mint=0x81fff0,aqua=0x38cad9,violet=0x9463ed;
  const line=(m,a,b,r=.04,c=brass,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);

  // The wide shallows of the atoll give way to a narrower, undercut
  // limestone shelf in the Mediterranean. Keep the terrace level while
  // distorting the sand, wrack line and wave-cut ledge independently.
  function bank(m,q,world,w,d,h,rock=false,bend=0){
    const n=w>15?43:27,phase=q(0,TAU);
    const ground=rock?0xa9a855:0xf9dfb1;
    const edge=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      const r=.906+.043*cos(3*a+phase)+.048*sin(5*a)+q(-.026,.028);
      return {x:r*cos(a),z:r*sin(a),lift:q(-.15,.135),shade:q(.76,1.14),shift:q(-.046,.043)};
    });
    const row=(y,s,c,l=0,b=0)=>edge.map(p=>{
      const a=s+b*p.shift;
      return [w*p.x*a,h*(y+p.lift*l),d*(p.z*a+bend*p.x*p.x),tint(c,p.shade)];
    });
    const low=row(.026,1,rock?0x665344:0xa87e59,.56);
    const step=row(.42,rock?.92:.894,rock?0xc2a079:0xe5b781,1,.56);
    const crest=row(.88,rock?.895:.804,rock?0xd4bf92:0xf6d5aa,.83,-.59);
    const level=row(1,.761,ground);
    m.skin([row(-3,.944,0x423e37),row(-.22,.991,0x645747,.2),low,
      row(.207,.979,rock?0x8e704f:0xce966c,.73,-.6),step],rock?rubble:M.rock,false);
    m.skin([step,row(.46,rock?.961:.878,rock?0xe5c79e:0xf3cb90,1),crest],rock?ashlar:M.sand,!rock);
    m.skin([crest,level],rock?turf:M.sand);
    m.cap(level,[0,h,0,ground],rock?turf:M.sand);
    for(let i=0;i<n;i+=2){
      const [x,,z]=low[i],p=m.at(.92*x,0,.92*z,i*1.865);
      world.circle(p,Math.min(d*.34,TAU*w/n*.95));
      const b=q(.44,1.34),r=rock?b:b*.74,y=q(.31,.77)*h,c=tint(rock?0xbaa17f:0xc1ac9c,q(.84,1.1));
      p.turn([[-1.3,r,0x503f37],[.16*y,r,0x73604b,.1,0,.74],
        [.76*y,r*.86,c,-.15,0,.78],[y,r*.54,tint(c,1.16),-.04,0,.94]],5,rubble,false);
    }
    return m.at(0,h,0);
  }

  // Closed goldsmith's crescent. The two circular arcs have different
  // centres and share their tips. Interpolate between them for the bevel,
  // enamel face and narrow gilt lip on both sides.
  function crescent(m,r,lean,c,detail){
    const n=detail?44:27;
    const tip=.59,shift=.58,r2=Math.hypot(tip-shift,sqrt(1-tip*tip));
    const a=Math.acos(tip),b=Math.acos((tip-shift)/r2);
    const sample=(t,phi)=>{
      const u=a+(TAU-2*a)*t,v=b+(TAU-2*b)*t;
      const x=cos(u),y=sin(u),dx=shift+r2*cos(v)-x,dy=r2*sin(v)-y;
      const h=.5+.5*cos(phi),z=.41*Math.hypot(dx,dy)*sin(phi);
      const X=x+dx*h,Y=y+dy*h;
      const color=abs(sin(phi))<.5?brass:abs(cos(phi))>.7?gold:mix(c,white,.16+.18*Y);
      return [r*(X*cos(lean)-Y*sin(lean)),r*(Y*cos(lean)+X*sin(lean)),z*r,color];
    };
    const bands=Array.from({length:n+1},(_,i)=>{
      const t=.002+.996*i/n;
      return Array.from({length:12},(_,j)=>sample(t,TAU*j/12));
    });
    m.skin(bands,M.light);
    for(const j of [0,n])m.cap(bands[j],sample(j/n,0),M.metal,j===0);
    if(detail){
      for(let j=2;j<n-1;j++){
        for(const z of both)line(m,bands[j][z>0?5:7],bands[j+1][z>0?5:7],.028*r,brass);
        if(j%4===2)for(const z of both){
          const [x,y,d]=bands[j][z>0?3:9],w=.052*r*sin(PI*j/n);
          orb(m,x,y,d,w,w,mint,M.ice,.84,6);
        }
      }
    }
  }

  // Each cut of the suspended star shares an edge with the next facet.
  function star(m,r,c=gold){
    const at=(i,d)=>{
      const a=PI*i/5,b=r*(i%2?.434:1);
      return [b*sin(a),b*cos(a),d*r];
    };
    for(let i=0;i<10;i++){
      const l=at(i,.064),b=at(i+1,.064),u=at(i,-.064),v=at(i+1,-.064);
      m.tri(l,[0,0,r*.39],b,i%2?white:c,M.light);
      m.tri(u,v,[0,0,-r*.39],i%2?c:white,M.light);
      m.quad(l,b,v,u,brass,M.metal);
    }
  }

  // A folded edge catches the light from the gills below each cap. The
  // tufts grow in small families, bent independently by the breeze.
  function fungus(m,q,h,c,near){
    const n=near?20:11,angle=q(0,TAU),lean=h*q(-.172,.163);
    const w=h*q(.247,.374),rim=mix(c,white,.65);
    const pale=mix(c,white,.58),deep=mix(lapis,c,.52);
    m.turn([[-.21,h*.134,0x586579],[.089*h,h*.105,deep,.22*lean],
      [.43*h,h*.057,pale,.61*lean],[.67*h,h*.068,white,lean],
      [.765*h,h*.179,c,lean]],near?9:6,M.ice);
    const p=m.at(lean,0,0);
    const ring=(y,size,col,fold)=>Array.from({length:n},(_,i)=>{
      const a=i*TAU/n,flute=sin(a*5+angle),r=w*size*(1+.035*flute);
      return [r*cos(a),h*y+r*(.164*sin(a+angle)+.053*flute*fold),r*sin(a),
        tint(col,.92+.08*flute)];
    });
    const lip=ring(.746,1,rim,1),crown=ring(.895,.719,c,.34);
    p.skin([ring(.747,.126,deep,.1),ring(.701,.539,c,.76),ring(.718,.935,pale,1),lip],M.light);
    const tip=ring(1,.082,lapis,0);
    p.skin([lip,ring(.797,.956,mix(c,white,.27),.74),crown,
      ring(.978,.372,deep,.27),tip],M.ice);
    p.cap(tip,[0,1.001*h,0,lapis],M.ice);
    if(near){
      for(let i=0;i<n;i++){
        const [x,y,z]=lip[i];
        p.tri([0,h*.747,0],[x*.65,(y-h*.08),z*.65],lip[i],i%2?deep:pale,M.light);
        if(i%2)continue;
        const [a,b,d]=crown[i],far=[a*1.067,b,d*1.067],f=i*TAU/n;
        const side=s=>[a*1.016+s*w*.091*sin(f),b,d*1.016-s*w*.091*cos(f)];
        for(const s of both){
          const end=[a*(1.015-.104*s),b+h*.033*s,d*(1.015-.104*s)];
          p.tri(side(s),far,end,rim,M.light);
          p.tri(far,side(-s),end,rim,M.light);
        }
      }
    }
  }

  function colony(m,q,h,c){
    fungus(m,q,h,c,true);
    for(const side of both){
      const p=m.at(h*.263*side,0,h*.143,side);
      fungus(p,q,h*(side===1?.438:.317),mix(c,mint,.39),false);
    }
  }

  function lantern(m,s,color){
    m.turn([[-2.8*s,.039*s,brass],[-2.42*s,.38*s,brass],
      [-2.32*s,.41*s,gold],[-2.26*s,.334*s,bronze]],8,M.metal,false);
    m.turn([[-2.31*s,.32*s,color],[-1.73*s,.505*s,white],
      [-1.46*s,.35*s,color]],8,M.light,false);
    m.turn([[-1.52*s,.45*s,brass],[-1.42*s,.47*s,gold],[-1.14*s,.083*s,brass],
      [-.01*s,.032*s,bronze]],8,M.metal,false);
    for(let j=0;j<4;j++){
      const b=m.at(0,0,0,j*PI/2);
      line(b,[0,-2.36*s,.347*s],[0,-1.73*s,.49*s],.027*s);
      line(b,[0,-1.73*s,.49*s],[0,-1.47*s,.354*s],.027*s);
    }
  }

  // A ring of twelve freestanding horseshoe arches. The soffit runs
  // through the wall, leaving open views into the central gallery.
  function arcade(m,world){
    const n=12,d=9.54,r=d*cos(PI/n),span=d*sin(PI/n);
    for(let j=0;j<n;j++){
      const bay=m.at(0,0,0,TAU*j/n).at(0,0,r);
      const post=bay.at(-span,0,0);
      post.turn([[0,.808,lapis],[.31,.815,lagoon],[.49,.72,shell],
        [1.01,.65,shell],[1.16,.728,gold],[1.39,.476,lagoon],
        [5.93,.394,shell],[6.06,.512,brass],[6.47,.53,gold],
        [6.8,.711,shell],[7.07,.812,white]],10,ashlar,false);
      for(const y of [1.22,5.97,6.42]){
        post.turn([[y,.627,brass],[y+.073,.66,gold],[y+.144,.63,brass]],10,M.metal,true,false);
      }
      post.box(0,7,0,1.53,.32,1.53,shell,stucco);
      const point=(i,k,z)=>{
        const a=i*PI/16,v=abs(cos(a));
        const w=2.046+.235*sin(2*a)**2;
        return [cos(a)*(w+k*.216),7.04+(2.6-.81*sqrt(v)+k*.244)*sin(a),z];
      };
      for(let i=0;i<16;i++){
        const l=point(i,0,.472),b=point(i+1,0,.472);
        bay.quad(l,b,point(i+1,0,-.472),point(i,0,-.472),i%2?0x7accce:lagoon,stucco);
        for(const z of both){
          const a=point(i,0,z*.472),v=point(i+1,0,z*.472);
          const f=point(i,1,z*.481),g=point(i+1,1,z*.481);
          bay.quad(a,v,g,f,i%2?shell:gold,i%2?ashlar:M.metal);
          bay.quad(f,g,[g[0],10.19,g[2]],[f[0],10.19,f[2]],0x107489,tile);
        }
      }
      for(const s of both){
        bay.box(s*(span-.115),8.639,0,.257,3.102,.993,0x107489,tile);
        const x=s*2.15;
        for(const z of both){
          const b=bay.at(x,8.936,z*.498,z>0?0:PI);
          star(b,.354,mint);
        }
      }
      bay.box(0,10.22,0,span*2+.24,.314,1.36,shell,ashlar);
      const anchor=bay.at(0,9.52,0),t0=j*1.29;
      const b=j%4===0?world.move(anchor,t=>[0,0,0,0,.09*sin(t*1.19+t0),.167*cos(t*1.23+t0)]):anchor;
      lantern(b,.857,j%2?aqua:gold);
    }
  }

  // A dozen pairs of copper ribs meet at the finial. Both edges of
  // each hammered sheet are turned up towards the standing seams.
  function onion(m){
    const profile=[[0,8.07],[.86,8.53],[1.96,8.71],[3.3,8.35],[4.7,7.39],
      [5.87,5.85],[6.86,3.75],[7.68,1.97],[8.46,.88],[8.88,.522]];
    const rings=profile.map(([y,r],j)=>Array.from({length:96},(_,i)=>{
      const a=TAU*i/96,u=i%4,flute=.31*sin(PI*u/4)*sin(PI*j/9);
      const c=mix(lapis,aqua,.207+.248*sin(PI*u/4)+.241*sin(PI*j/9));
      return [(r+flute)*cos(a),y,(r+flute)*sin(a),c];
    }));
    m.skin(rings,M.paint);
    for(let i=0;i<96;i+=4){
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1][i],b=rings[j][i];
        line(m,a,b,j<7?.093:.057,i%8?brass:0xdb9f52,i%8?M.metal:M.light);
      }
    }
    m.turn([[8.74,.81,brass],[9.12,.87,gold],[9.46,.458,brass],
      [9.754,.758,gold],[10.23,.57,shell],[10.38,.29,gold]],16,M.metal);
  }

  function moonHouse(m,q,world){
    const beach=bank(m,q,world,21.04,18.48,1.49,false,.026);
    const base=beach.at(0,0,-1);
    const stage=[];
    for(let i=0;i<7;i++){
      const w=12.934-i*.374,y=.247*i;
      stage.push([y-.09,w,0x907972],[y+.183,w,0xf6dec4],[y+.248,w-.086,shell]);
    }
    base.turn(stage,36,ashlar,false);
    const f=base.at(0,1.73,0);
    arcade(f,world);
    f.turn([[10.074,9.81,lagoon],[10.334,10.31,white],[10.526,10.35,brass],
      [10.764,10.184,gold],[10.924,9.809,shell],[11.03,8.747,white]],36,ashlar,false);
    for(let i=0;i<24;i++){
      const onRim=j=>[9.813*cos(PI*j/12),10.074,9.813*sin(PI*j/12)];
      const center=[0,10.478,0];
      f.tri(onRim(i),onRim(i+1),center,i%2?lagoon:lapis,M.wood);
      line(f,center,onRim(i),.074,brass);
    }
    f.turn([[10.184,.24,brass],[10.317,.81,gold],[10.543,1.055,bronze]],16,M.metal);
    f.turn([[11.02,8.617,0x156c87],[13.318,8.617,lapis]],48,tile,false);
    for(let j=0;j<24;j++){
      const b=f.at(0,0,0,TAU*j/24+PI/24).at(0,0,8.609);
      b.box(0,12.15,0,1.267,1.77,.23,shell,stucco);
      face(b,0,12.15,.129,1.008,1.55,j%4?0x357d91:0xe5b577,51);
      for(const x of [-.257,.257])face(b,x,12.15,.147,.072,1.56,brass);
      for(const y of [11.77,12.53])face(b,0,y,.153,1.01,.073,gold);
      const fin=b.at(1.134,0,-.049);
      fin.turn([[11,.249,lapis],[12.68,.22,shell],[13.19,.25,brass],
        [13.52,.244,gold],[14.12,.041,shell]],7,M.metal);
    }
    f.turn([[13.22,8.46,brass],[13.398,8.89,shell],[13.593,8.921,gold],
      [13.771,8.196,brass]],36,M.metal);
    onion(f.at(0,13.701,0));
    const jewel=f.at(0,28.165,0,.721);
    crescent(jewel,4.35,.17,0xffd05c,true);
    const suspension=jewel.at(1.76,.58,0);
    line(jewel,[1.76,3.941,0],[1.76,2.025,0],.043);
    star(world.move(suspension,t=>[0,0,0,.414*sin(t*.71)]),1.46,mint);

    // Pendant chandelier suspended from the central opening.
    const chain=world.move(f.at(0,10.28,0),t=>[0,0,0,.27*t,.042*cos(t*.81),.054*sin(t*.83)]);
    lantern(chain,2.55,mint);
    for(let j=0;j<8;j++){
      const b=chain.at(0,0,0,TAU*j/8);
      line(b,[0,-.12,0],[0,-3.56,2.32],.062);
      line(b,[0,-3.56,2.32],[0,-4.32,0],.084);
      lantern(b.at(0,-3.56,2.32),.678,gold);
    }

    for(const s of both){
      palm(beach.at(s*13.84,-.36,-4.017,s<0?-.61:2.48),9.16,q,true);
      colony(beach.at(s*12.32,-.27,5.213,s*.32),q,4.74,s>0?aqua:violet);
      fungus(beach.at(s*9.39,-.06,9.14),q,2.6,mint,false);
      for(const z of [-1,1]){
        const a=f.at(3.12*s,0,3.35*z,-s);
        adult(a,1.684,s<0?0xf78d68:lagoon,white,z);
      }
    }
    // A timber landing reaches the first limestone course.
    walk(m.at(0,0,15.54),8.24,1.55,3.68);
  }

  function walk(m,d,y,w){
    m.box(0,y-.29,0,w,.423,d,bronze,M.wood);
    const n=Math.ceil(d/.42);
    for(let j=0;j<n;j++){
      m.box(0,y-.076,(j+.5-n/2)*d/n,w+.18,.152,d/n-.02,j%3?teak:0xc0825c,M.wood);
    }
    for(const s of both)for(const i of [-1,0,1]){
      const x=s*(w/2+.083),z=i*(d/2-.23);
      const p=m.at(x,0,z);
      p.turn([[-2,.229,0x352e30],[.71,.204,bronze],[y+.52,.198,teak],
        [y+.58,.223,brass],[y+.76,.163,shell]],7,M.wood);
      orb(p,0,y+.868,0,.15,.19,gold,M.light,1,6);
      if(i<1)line(m,[x,y+.507,z],[x,y+.507,z+d/2-.23],.047,0xe4c89e,M.fabric);
    }
    m.ladder(.51,d/2+.145,-.31,y);
  }

  function shard(m,h,c){
    const w=h*.207;
    m.turn([[-h*.31,w,0x353657],[.27*h,w*1.14,tint(c,.73)],
      [.82*h,w*.818,c,.183*h],[h,w*.064,mint,.249*h]],5,M.ice,false);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      line(m,[w*1.14*cos(a),.27*h,w*1.14*sin(a)],
        [.183*h+w*.818*cos(a),.82*h,w*.818*sin(a)],.011*h,c,M.light,4);
    }
  }

  // The boats are modelled in side elevation. Align the long axis
  // with the water sampler's fore-and-aft direction before posing.
  function afloat(m,world,sample,spec){
    return world.move(m.at(0,0,0,PI/2),sample,spec).at(0,0,0,-PI/2);
  }

  // The cut of a lateen follows the sloping yard. The sail fills
  // between the yard and the sheet, tucked at the three corners.
  function dhoni(m,world){
    const p=afloat(m,world,t=>[-.17*sin(.62*t),0,.115*sin(t*.71),.057*cos(t*.57)],
      {beam:2.79,length:10.47,draft:.54});
    const edge=(u,s,w,y,c)=>[u*5.42,y+.416*u**4,w*s*sin(PI*(u+1)*.5)**.617,c];
    const plank=(w,y,c)=>{
      const row=[];
      for(let j=0;j<=14;j++)row.push(edge(.987-1.974*j/14,1,w,y,c));
      for(let j=0;j<=14;j++)row.push(edge(-.987+1.974*j/14,-1,w,y,c));
      return row;
    };
    const deck=plank(1.364,.966,0xd19352);
    p.skin([plank(.514,-.68,0x523a35),plank(1.164,.036,0x572d27),
      plank(1.31,.239,teak),plank(1.376,.714,lagoon),
      plank(1.421,.848,white),plank(1.382,.932,brass),deck],M.wood);
    p.cap(deck,[0,.945,0,teak],M.wood);
    for(const s of both){
      p.rod([s*4.76,1.102,0],[s*5.832,2.658,0],.37,.135,teak,M.wood,7);
      p.rod([s*5.832,2.658,0],[s*5.721,3.54,0],.136,.067,brass,M.metal,7,true);
      line(p,[-1.28,8.35,0],[s*4.8,1.17,0],.041,shell,M.fabric);
    }
    p.rod([-.88,.915,0],[-1.32,9.43,0],.171,.087,teak,M.wood,8);
    line(p,[-4.8,2.36,0],[3.64,11.38,0],.109,bronze,M.wood);
    line(p,[-1.316,9.298,0],[1.88,9.5,0],.044,shell,M.fabric);
    line(p,[3.884,2.827,.112],[4.521,1.365,0],.052,shell,M.fabric);
    for(let i=1;i<=8;i++){
      const t=i/10,x=-4.8+8.44*t,y=2.36+9.02*t;
      line(p,[x-.077,y+.067,0],[x+.129,y-.123,.192],.062,shell,M.fabric);
    }
    const at=(i,j)=>{
      const t=i/12,u=j/8;
      return [-4.62+8.009*t+8.519*u*(1-t),2.585+8.521*t+.25*u*(1-t),
        .121+1.564*sin(PI*u)*sin(2.427*t+.515)*(1-t)];
    };
    for(let i=0;i<12;i++)for(let j=0;j<8;j++){
      const c=j===0||i===0?lagoon:j===1?aqua:shell;
      if(i<11)p.quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),c,M.fabric);
      else p.tri(at(i,j),at(i,j+1),at(12,0),c,M.fabric);
    }
    adult(p.at(3.21,1,.12,-.97),1.703,lightBlue,shell,1);
    lantern(p.at(-5.71,3.37,0),.43,gold);
  }

  function moonShore(m,q,i,world){
    if(i===2){
      const high=2.27;
      for(const s of both){
        const p=bank(m.at(s*9.057,0,0,s*.269),q,world,5.65,7.684,high);
        colony(p.at(.272,0,-1.69),q,s<0?8.807:6.952,s<0?violet:aqua);
        fungus(p.at(s*1.49,0,3.18),q,3.891,mint,false);
      }
      const top=x=>high+.061+2.318*(1-(x/7.87)**2);
      for(let j=-12;j<12;j++){
        const a=j*7.87/12,b=a+7.87/12;
        const c=top(a),d=top(b),z=1.375;
        m.quad([a,c,z],[b,d,z],[b,d,-z],[a,c,-z],j%2?teak:0xc07d44,M.wood);
        for(const s of both){
          const p=m.at(0,0,s*z);
          p.quad([a,c,0],[a,c-.45,0],[b,d-.45,0],[b,d,0],bronze,M.wood);
          line(p,[a,c+1.072,0],[b,d+1.072,0],.073,brass);
          if(j%2===0)p.box(a,c+.472,0,.117,1.166,.149,lagoon,M.wood);
          if(j===11)p.box(b,d+.472,0,.117,1.166,.149,lagoon,M.wood);
          if(j%4===0)orb(p,a,c+1.179,0,.173,.172,gold,M.light,1,6);
        }
      }
      adult(m.at(-1.43,top(-1.43),.01,.611),1.71,shell,lapis,-1);
      return;
    }
    if(i===3){
      const p=bank(m.at(0,0,-4),q,world,13.23,9.76,1.64);
      colony(p.at(-4.412,0,1.33),q,6.51,violet);
      palm(p.at(3.88,0,-.96,2.46),8.43,q,true);
      dhoni(m.at(0,0,8.225,-.13),world);
      return;
    }
    const p=bank(m,q,world,14.508,i===1?10.51:12.146,1.83+i*.31,false,i===4?.178:-.118);
    if(i===0){
      colony(p.at(-2.87,0,-1.91),q,12.86,violet);
      colony(p.at(4.14,0,.566),q,7.77,aqua);
      fungus(p.at(-6.07,0,2.93),q,4.92,mint,false);
      for(let j=0;j<6;j++)shard(p.at(j*1.84-4.33,0,4.77+cos(j),j*1.27),q(1.57,3.2),aqua);
      // A slow drift of spores between the caps.
      const cloud=world.move(p.at(0,4.87,2),t=>[.18*sin(t),.67*sin(t*.74),.23*cos(t),.157*t]);
      for(let j=0;j<21;j++)orb(cloud,q(-4,4),q(-2.25,2.99),q(-1.8,1.77),.084,.119,mint,M.light,1,4);
    }else if(i===1){
      // A moonlit navigation lantern, accessible from the jetty.
      const light=p.at(-1.62,0,-.86);
      light.turn([[-.1,3.39,bronze],[.61,3.21,shell],[1.51,2.53,lagoon],
        [8.36,1.729,0x77bcd6],[9.219,2.58,white],[9.479,2.682,brass]],12,ashlar,false);
      for(let j=0;j<8;j++){
        const a=light.at(0,0,0,j*PI/4);
        line(a,[0,9.42,1.879],[0,12.397,1.879],.092);
        line(a,[0,1.42,2.534],[0,8.47,1.765],.075,lapis,M.paint);
      }
      light.box(0,1.86,2.835,1.863,2.962,1.268,shell,ashlar);
      face(light,0,1.796,3.484,1.45,2.693,teak,M.wood);
      for(let j=0;j<7;j++)face(light,(j-3)*.202,1.796,3.498,.031,2.691,bronze);
      for(const y of [.943,2.697])light.box(0,y,3.508,1.42,.121,.074,bronze,M.wood);
      for(let j=0;j<3;j++)light.box(0,.369-.153*j,3.673+.432*j,2.032,.211,.446,shell,ashlar);
      orb(light,.479,1.57,3.584,.091,.088,gold,M.metal);
      const beacon=world.move(light.at(0,9.53,0),t=>[0,0,0,t*.84]);
      lantern(beacon.at(0,2.793,0),.99,mint);
      for(const s of both)line(beacon,[s*.22,1.47,0],[s*1.566,1.47,0],.189,aqua,M.light);
      light.turn([[12.31,2.63,lapis],[12.69,2.46,lagoon],[13.46,1.64,aqua],
        [14.25,.408,brass],[15.48,.083,gold]],12,M.metal,false);
      colony(p.at(5.063,0,1.127),q,6.193,mint);
      walk(m.at(-1.62,0,9.876),8.43,2.03,3.33);
    }else{
      // A broken coral vault flanked by iridescent outcrops.
      for(const s of both){
        const row=(x,y,w,z,r,c)=>Array.from({length:8},(_,j)=>{
          const a=j*PI/4,step=w*(1+sin(a*3+1.4*x)*.079);
          return [s*x+step*cos(a),y+cos(a)*r*s,z+.91*w*sin(a),tint(c,q(.77,1.13))];
        });
        p.skin([row(5,-1,3.69,0,0,0x615566),row(5.862,3.267,2.817,0,-.32,0xad9899),
          row(5.316,7.319,2.44,-.38,.618,0x9a8b96),row(3.446,9.561,1.949,-.63,1.13,0x988da7),
          row(-.169,10.19,.28,-.35,1.764,0xbfa7c9)],rubble,false);
        colony(p.at(s*5.82,-.241,4.022),q,s<0?4.23:6.44,violet);
        shard(p.at(s*7,0,-2,s*1.88),8.448,aqua);
      }
      p.at(0,0,-.35).turn([[8.338,.671,0x645360],[9.752,1.233,0x967980],
        [11.193,1.481,0xb798a9],[12.047,1.134,0x9d8da4]],7,rubble,false);
      for(let j=-2;j<=2;j++)shard(p.at(j*.652,11.766,-.58,j*.87),q(.836,2.078),violet);
      lantern(world.move(p.at(0,8.396,-.348),t=>[0,0,0,0,.113*sin(t),.154*cos(t*.94)]),1.56,mint);
    }
  }

  function moonBarrier(m){
    m.turn([[0,1.92,lapis],[.444,2.173,brass],[.681,2.077,gold],[1.091,1.238,lagoon],
      [1.32,1.582,brass],[1.61,.723,aqua]],12,M.metal,false);
    crescent(m.at(.91,4.73,0),3.431,.324,0xb8abff,false);
    for(const s of both)shard(m.at(s*1.474,.775,-.421,s*.933),s<0?2.871:1.824,violet);
  }

  function moonEmblem(m){
    m.turn([[0,1.83,brass],[.431,1.756,lapis],[.772,.681,gold]],12,M.metal);
    crescent(m.at(0,4.62,0),4.061,PI*.41,0xfab557,false);
    star(m.at(.212,5.807,0),1.838,mint);
    for(const s of both)star(m.at(s*3.272,7.42+s*.452,0),.611,gold);
  }

  atlas.add("moon",{main:moonHouse,shore:moonShore,emblem:moonEmblem,barrier:moonBarrier,
    view:{distance:64,angle:.67}});

  const navy=0x14345b,blue=0x11509f,lightBlue=0x479bbc,red=0xe63824,
    orange=0xff790e,terracotta=0xc65731,plaster=0xf5c985,steel=0xc2d5d8;

  // Mariner's signals, pieced across a curved cloth grid. The hoist is
  // straight, the fly billows and the seams share all their vertices.
  const signals=[
    [[blue,white,red]],                       // national colours
    [[red,gold],[gold,red]],                  // racing pennant
    [[blue,white,blue],[white,blue,white],[blue,white,blue]],
    [[red,red,red],[red,white,red],[red,red,red]],
    [[blue,gold,blue],[gold,gold,gold],[blue,gold,blue]],
    [[gold],[blue]],
    [[white,red,white],[red,red,red],[white,red,white]],
  ];
  function signal(m,pattern,w,h,phase=0){
    const panels=signals[pattern],nx=12,ny=6;
    const at=(i,j)=>{
      const u=i/nx,v=j/ny;
      const arc=sin(5.4*u+.42*v+phase);
      return [u*w*(.948+.037*cos(4.6*u+.43*v)),h*(-v-u*(.109+.054*arc)),
        w*u*(.196*arc+.045*sin(10.98*u-1.6*v+phase))];
    };
    for(let j=0;j<ny;j++){
      const row=panels[Math.floor(j*panels.length/ny)];
      for(let i=0;i<nx;i++){
        const c=row[Math.floor(i*row.length/nx)];
        m.quad(at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j),c,M.flag);
      }
    }
    line(m,[0,.019,0],[0,-h-.011,0],.014*w,shell,M.fabric);
  }

  function staff(m,world){
    m.turn([[-.615,.335,navy],[.53,.357,brass],[.81,.247,white],[8.839,.115,shell],
      [8.942,.217,brass],[9.211,.117,gold]],10,M.metal);
    const flag=world.move(m.at(.085,8.782,0),t=>[0,0,0,.142*sin(t*1.52)+.088*cos(t*2.761)]);
    signal(flag,0,5.08,3.015);
    for(const s of both){
      const x=8.763*s;
      m.rod([0,5.278,0],[x,5.278,0],.195,.089,shell,M.paint,8,true);
      line(m,[0,8.031,-.059],[x,5.278,-.062],.054,navy,M.fabric);
      line(m,[0,1.336,0],[x*.75,5.278,0],.079,brass);
      line(m,[x,5.278,0],[s*11.626,-13.913,0],.036,navy,M.fabric);
      for(let j=0;j<3;j++){
        const start=s<0?x+2.782*j:.407+j*2.783;
        line(m,[start,5.278,0],[start,1.853,0],.027,navy,M.fabric);
        orb(m,start,1.897,0,.076,.124,brass,M.metal,1,6);
        const b=world.move(m.at(start,5.058,.064),t=>[0,0,0,.18*cos(1.957*t+j+s)*cos(t*.74)+.091*sin(t*2.81+j)]);
        signal(b,s===1?j+1:j+4,2.447,2.336,j*.51);
      }
    }
  }

  function citrus(m,q,h,near=false){
    const leaf=mix(0x295a20,0x69972c,q(.18,.84)),w=.332*h;
    m.rod([0,-.331,0],[h*.027,h*.431,0],h*.037,h*.022,0x6a462c,M.wood,6);
    for(let j=0;j<3;j++){
      const a=TAU*j/3,y=h*(.51+.093*j);
      const x=w*.55*cos(a),z=w*.55*sin(a);
      m.rod([h*.02,h*.289,0],[x,y,z],h*.026,h*.013,0x8c633c,M.wood,5);
      crown(m,q,x,y,z,w*.65,h*.224,tint(leaf,.97+.093*j),6);
      if(near)sprays(m,x,y,z,w*.65,h*.224,leaf,5);
      for(let k=0;k<(near?6:3);k++){
        const f=a+1.092*sin(k*2.394-.39),r=w*q(.612,.685),u=x+r*cos(f),v=z+r*sin(f);
        const t=y+h*q(-.113,.069),b=h*q(.032,.051);
        const c=mix(orange,gold,q(.01,.37));
        if(near)orb(m,u,t,v,b,b*.938,c,M.paint,1,5);
        else m.at(u,t,v).turn([[-b,b*.22,terracotta],[0,b,c],[b,b*.37,gold]],4,M.paint);
      }
    }
    crown(m,q,0,h*.794,0,w*.676,h*.206,tint(leaf,1.21),6);
  }

  function cypress(m,q,h){
    const w=h*.094;
    m.rod([0,-.211,0],[0,h*.61,0],w*.178,w*.093,teak,M.wood,5);
    const shape=[[.09,.476],[.23,.971],[.47,1],[.61,.894],[.83,.744],[.93,.366],[1,.074]];
    const canopy=shape.map(([y,r])=>Array.from({length:7},(_,i)=>{
      const a=TAU*i/7,b=r*w*q(.837,1.157);
      return [b*cos(a)+y*y*h*.041,h*(y+q(-.019,.026)),b*sin(a),tint(0x315832,.66+q(.02,.59)+y*.268)];
    }));
    m.skin(canopy,50);
    for(let j=0;j<6;j++)sprays(m,h*.01+j*h*.004,h*(.211+.112*j),0,
      w*(1-.042*j),h*.166,0x386735,4);
  }

  function rail(m,length,h=1.107){
    const n=Math.ceil(length/.426);
    for(let i=0;i<=n;i++){
      const x=length*(i/n-.5),w=i%5===0||i===n?.127:.052;
      m.box(x,h*.5,0,w,h,w,navy,M.metal);
    }
    for(const y of [.196,h-.174,h]){
      m.box(0,y,0,length+.116,y===h?.115:.065,.117,y===h?teak:navy,M.metal);
    }
  }

  // Stone voussoirs around the club's fanlights. A recessed door and
  // actual tilted wooden shutters keep the façade legible at grazing angles.
  function bay(m,w,h,door=false,shade=false){
    const d=w/2,u=h-d,n=10;
    face(m,0,u/2,.016,w,u,door?teak:0x274059,door?M.wood:51);
    const point=(i,r,z)=>[r*cos(PI*i/n),u+r*sin(PI*i/n),z];
    for(let j=0;j<n;j++){
      const a=point(j,d,.186),b=point(j+1,d,.186);
      m.tri([0,u,.021],point(j,d,.021),point(j+1,d,.021),0x25516b,51);
      m.quad(a,point(j,d+.193,.193),point(j+1,d+.193,.193),b,j%2?shell:white,ashlar);
      m.quad(a,b,point(j+1,d,.015),point(j,d,.015),0xbc916d,ashlar);
      if(j%2===0&&j)line(m,[0,u,.1],point(j,d,.1),.027,white,M.paint,4);
    }
    for(const s of both){
      m.box(s*(d+.096),u*.5,.087,.194,u,.21,shell,stucco);
      if(door){
        face(m,d*s*.486,u*.644,.052,d*.72,u*.463,0x284652,51);
        m.box(s*d*.184,u*.412,.079,.061,.434,.066,brass,M.metal);
        face(m,s*d*.486,u*.21,.032,d*.696,u*.279,bronze,M.wood);
      }else if(shade){
        const p=m.at(s*(d+.606),u*.5,.24,s*.157);
        p.box(0,0,0,.692,u,.079,lagoon,M.wood);
        for(let j=0;j<8;j++)face(p,0,u*(j-3.5)/9,.056,.573,.092,0x10425b);
      }
    }
    m.box(0,u,.091,w+.239,.103,.188,white,M.paint);
    m.box(0,u*.5,.071,.087,u,.139,door?bronze:white,M.wood);
    if(!door){
      m.box(0,.468*u,.087,w,.082,.084,white,M.paint);
      m.box(0,-.061,.079,w+.72,.162,.477,shell,ashlar);
    }
    m.box(0,h+.029,.127,.326,.398,.261,white,ashlar);
  }

  function canopy(m,w,d,drop,c,n){
    for(let i=0;i<n;i++){
      const a=w*(i/n-.5),b=w*((i+1)/n-.5),col=i%2?shell:c;
      m.quad([a,-drop,d],[b,-drop,d],[b,0,0],[a,0,0],col,M.fabric);
      m.quad([a,-drop,d],[b,-drop,d],[b,-drop-.211,d],[a,-drop-.211,d],col,M.fabric);
      m.tri([a,-drop-.211,d],[(a+b)/2,-drop-.329,d],[b,-drop-.211,d],col,M.fabric);
    }
    for(const x of [-w*.478,w*.478]){
      line(m,[x,-drop-.842,.014],[x,-drop,d],.047,navy);
    }
  }

  function wing(m,side,world){
    const w=9.16,d=9.412;
    m.box(0,4.611,0,w,9.23,d,plaster,stucco);
    for(const [widen,y,t,c] of [[.27,.342,.684,0xc0ad8e],[.27,4.738,.246,shell],
      [.56,8.956,.167,shell],[.84,9.116,.162,white],[.921,9.288,.191,navy]]){
      m.box(0,y,0,w+widen,t,d+widen,c,ashlar);
    }
    for(let j=0;j<4;j++){
      if(j===(side>0?3:1))continue;
      const front=j===0,span=j%2?d:w;
      const a=m.at(0,0,0,j*PI/2).at(0,0,j%2?w*.5:d*.5);
      for(let i=-1;i<=1;i++){
        bay(a.at(i*2.889,.579,0),1.857,3.535,front&&i===0);
        bay(a.at(i*2.889,5.398,0),1.466,2.97,false,!front);
      }
      if(front){
        for(let l=0;l<3;l++)a.box(0,.466-.193*l,.213+.443*l,2.724,.222,.461,shell,ashlar);
        a.box(0,4.758,1.031,span+.27,.394,2.328,shell,ashlar);
        rail(a.at(0,4.952,2.133),span+.12);
        for(const s of both){
          const x=s*4.339;
          rail(a.at(x,4.952,1.092,PI/2),2.064);
          a.turn([[0,.394,bronze,x,1.707],[.65,.43,shell,x,1.707],
            [.836,.264,shell,x,1.707],[4.041,.239,white,x,1.707],
            [4.526,.523,shell,x,1.707]],8,ashlar,false);
        }
        canopy(a.at(0,8.775,.015),8.529,2.133,.717,side<0?blue:red,19);
        adult(a.at(.824,4.986,1.21,.286),1.745,navy,white,-1);
        adult(a.at(-2.141,4.986,1.218,-.393),1.593,white,blue,1);
      }
      for(const s of both)for(let i=1;i<13;i++){
        a.box(s*(span/2-.369),i*.666+.369,.069,i%2?.742:.596,.41,.203,shell,ashlar);
      }
      for(let i=-6;i<=6;i++)a.box(i*.719,8.74,.146,.204,.407,.41,white,stucco);
    }
    const a=5.163,b=5.291;
    hip(m,0,9.348,0,2*a,2*b,2.574,3.549,terracotta,tile);
    for(const s of both)for(const v of both){
      line(m,[a*s,9.369,b*v],[s*(a-3.549),11.948,0],.114,0xe68c5e,tile);
    }
    line(m,[-1.661,11.948,0],[1.661,11.948,0],.142,terracotta,tile);
    const p=m.at(1.154*side,11.876,0);
    if(side<0){
      p.rod([0,0,0],[0,2.559,0],.116,.069,navy,M.metal);
      const vane=world.move(p.at(0,2.515,0),t=>[0,0,0,t*3.19]);
      for(let i=0;i<3;i++){
        const b=vane.at(0,0,0,i*TAU/3);
        line(b,[0,0,0],[1.317,0,0],.053,steel);
        b.rod([1.252,0,-.258],[1.252,0,.152],.343,.185,gold,M.metal,9,true);
      }
    }else{
      p.turn([[-.338,.652,shell],[1.793,.571,shell],[1.913,.687,navy],
        [2.26,.604,terracotta]],8,stucco,false);
    }
  }

  function dial(m,r){
    const disc=(z,b,w,c,mat)=>m.rod([0,0,z],[0,0,z+b],w*r,w*r,c,mat,32,true);
    disc(0,.166,1.079,navy,M.metal);
    disc(.158,.129,1.013,brass,M.metal);
    disc(.28,.067,.923,shell,M.paint);
    for(let i=0;i<12;i++){
      const v=i*PI/6,s=i%3?.669:.53;
      line(m,[s*r*cos(v),s*r*sin(v),.367],[.847*r*cos(v),.847*r*sin(v),.367],
        i%3?.042:.065,navy,M.paint);
    }
    line(m,[0,0,.399],[-.44*r,.251*r,.399],.08,navy,M.metal);
    line(m,[0,0,.418],[.596*r,.458*r,.418],.06,navy,M.metal);
    orb(m,0,0,.477,.139,.139,red,M.paint,1,7);
  }

  // A glass observation room wraps all the way around the tower.
  // Carry the clock stage on its own columns, set back from the rail.
  function jury(m,world){
    m.box(0,5.064,0,8.219,10.12,10.921,shell,ashlar);
    for(const sign of both){
      const b=m.at(0,0,5.46*sign,sign>0?0:PI);
      bay(b.at(0,.578,0),2.442,4.22,true);
      for(const s of both){
        bay(b.at(s*2.795,1.28,0),1.516,3.304);
        for(const x of [1.672,3.87])b.box(x*s,4.992,.123,.241,9.796,.327,plaster,stucco);
      }
      for(let j=-1;j<2;j++)bay(b.at(j*2.627,6,0),1.74,2.853);
      b.box(0,5.232,.101,8.42,.316,.617,white,ashlar);
      b.box(0,9.703,.091,8.275,.834,.48,navy,M.paint);
      relief(b.at(0,9.388,.342),"YACHT CLUB",.598,white,M.paint,1.071);
      b.box(0,.236,.834,3.612,.472,1.798,0xe0c7ac,ashlar);
      b.box(0,.106,1.881,4.28,.211,.584,shell,ashlar);
    }
    m.box(0,10.318,0,9.715,.432,11.65,shell,ashlar);
    m.box(0,12.187,0,7.218,3.455,7.218,0x408390,51);
    m.box(0,14.052,0,8.951,.425,8.951,navy,M.paint);
    m.box(0,14.381,0,8.479,.269,8.479,white,ashlar);
    m.box(0,16.817,0,7.415,4.686,7.415,plaster,stucco);
    for(let j=0;j<4;j++){
      const b=m.at(0,0,0,j*PI/2);
      const z=j%2?4.741:5.674;
      rail(b.at(0,10.535,z),j%2?11.374:9.489);
      for(let i=-3;i<=3;i++){
        b.box(i*1.196,12.168,3.688,.135,3.484,.167,white,M.paint);
        if(i%3===0)b.box(i*1.196,12.172,4.021,.239,3.603,.267,shell,stucco);
      }
      for(const y of [10.842,13.247])b.box(0,y,3.678,7.286,.146,.194,white,M.paint);
      dial(b.at(0,16.764,3.714),1.81);
      for(const side of both){
        b.box(side*3.466,16.781,3.762,.455,4.678,.287,shell,ashlar);
        for(let i=0;i<7;i++)
          b.box(side*2.647,15.567+.337*i,3.783,.654,.199,.203,lapis,M.wood);
      }
    }
    m.box(0,19.132,0,7.825,.359,7.825,shell,stucco);
    m.box(0,19.361,0,8.483,.154,8.483,navy,M.paint);
    hip(m,0,19.409,0,8.577,8.577,3.257,4.131,terracotta,tile);
    for(const s of both)for(const v of both){
      line(m,[s*4.288,19.475,v*4.288],[s*.153,22.676,0],.121,0xf2a170,tile);
    }
    m.turn([[21.96,.572,navy],[22.607,.641,steel],[22.89,.584,brass]],12,M.metal);
    staff(m.at(0,22.782,0),world);
    for(const s of both){
      const b=m.at(2.716*s,10.539,4.473,.396*s);
      adult(b,1.751,s===1?navy:white,s===1?shell:navy,1);
      for(let j=-1;j<=1;j++){
        const a=j*TAU/3;
        line(b,[.39*cos(a),0,.628+.319*sin(a)],[0,1.314,.628],.046,steel);
      }
      b.rod([0,1.51,.154],[0,1.363,1.304],.106,.201,navy,M.metal,9,true);
      b.rod([0,1.368,1.306],[0,1.354,1.392],.192,.192,0x31708a,M.glass,9,true);
    }
  }

  // Double-skin racing dinghy with a varnished coaming, open cockpit,
  // centreboard case and a sail gathered on its boom when moored.
  function dinghy(m,c,rigged){
    const row=(w,y,color)=>Array.from({length:18},(_,i)=>{
      const a=i*TAU/18,u=cos(a);
      return [4.23*u,y+.311*u*u,w*sin(a)*(1-.456*u),color];
    });
    const deck=row(1.041,.742,shell),inside=row(.826,.213,0x89552d);
    m.skin([row(.452,-.491,bronze),row(.887,-.021,navy),row(1.113,.282,c),
      row(1.119,.527,c),row(1.087,.679,white),deck],M.paint);
    m.skin([deck,row(.857,.725,teak),inside],M.wood);
    m.cap(inside,[0,.191,0,teak],M.wood);
    m.box(.324,.491,0,1.321,.614,.307,shell,M.paint);
    for(const x of [-1.962,.481,2.139])m.box(x,.699,0,.543,.1,1.532,teak,M.wood);
    line(m,[1.077,.714,0],[1.077,9.246,0],.075,steel);
    line(m,[1.077,1.828,0],[-3.234,1.942,0],.083,teak,M.wood);
    for(const s of both){
      line(m,[1.077,9.21,0],[s*3.976,1.026,0],.026,steel);
      line(m,[1.077,8.118,0],[.34,.754,s*.934],.021,navy,M.fabric);
    }
    if(!rigged){
      m.rod([-3.174,2.077,0],[1.048,2.05,0],.118,.297,shell,M.fabric,9,true);
      for(let j=0;j<6;j++){
        m.box(-2.797+j*.632,2.046,0,.086,.328+j*.043,.312+j*.043,blue,M.fabric);
      }
    }else{
      const cloth=(u,v)=>[1.012-4.097*u*(1-v),1.982+6.983*v+.112*u*(1-v),
        .093+.681*sin(u*PI)*(1-v)*sin(v*PI+.496)];
      for(let i=0;i<8;i++)for(let j=0;j<12;j++){
        const a=i/8,b=(i+1)/8,f=j/12,t=(j+1)/12;
        const col=j===11||j===9||i===0?c:shell;
        if(j===11)m.tri(cloth(a,f),cloth(b,f),cloth(a,t),col,M.fabric);
        else m.quad(cloth(a,f),cloth(b,f),cloth(b,t),cloth(a,t),col,M.fabric);
      }
      signal(m.at(1.077,9.191,0),4,1.25,.737);
    }
  }

  function clubhouse(m,q,world){
    const p=bank(m,q,world,20.892,14.856,2.16,true,.047);
    const a=p.at(0,0,-.934);
    a.box(0,-1.89,0,30.765,3.575,16.76,0xb19a81,ashlar);
    a.box(0,-.163,0,31.128,.33,17.114,0xe1c7a6,ashlar);
    for(const s of both){
      const x=8.683*s;
      wing(a.at(x,0,0),s,world);
      cypress(a.at(14.364*s,0,-4.516,s*.96),q,13.376);
      cypress(a.at(14.414*s,0,-1.52,s*1.35),q,8.823);
      citrus(a.at(14.226*s,0,2.743),q,4.994,true);
      citrus(a.at(13.612*s,0,6.99),q,3.9);
      rail(a.at(s*9.944,0,8.364),11.134);
      rail(a.at(s*15.414,0,0,PI/2),16.763);
      for(let j=-3;j<=3;j++){
        a.box(s*15.46,-1.826,j*2.381,.577,3.449,.496,0xaa8763,ashlar);
      }
    }
    jury(a,world);
    for(let i=0;i<7;i++)
      a.box(0,-.16-i*.219,8.727+i*.648,8.671,.337,.732,shell,ashlar);
    a.box(0,-2.889,10.716,8.5,2.658,4.282,0x997555,ashlar);
    for(const s of both){
      line(a,[s*4.156,1.073,8.484],[s*4.156,-.311,12.747],.092,brass);
      for(let j=0;j<4;j++)a.box(s*4.156,.583-j*.461,8.5+1.384*j,.134,1.104,.134,navy,M.metal);
    }
    const boat=afloat(m.at(-5.951,0,16.577,.217),world,t=>[-.211*cos(.413*t),0,.14*sin(t*.71),.048*sin(.697*t)],
      {beam:2.477,length:8.45,draft:.426});
    dinghy(boat,gold,false);
  }

  function orangeCrate(m,q){
    m.box(0,.241,0,1.513,.486,1.034,teak,M.wood);
    for(const s of both)for(const y of [.155,.497])m.box(0,y,.518*s,1.61,.156,.036,0xe5b688,M.wood);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      const c=q()>.582?gold:orange;
      m.at(i*.271,.573+q(-.04,.074),j*.273).turn([[-.146,.074,terracotta],
        [0,.148,c],[.123,.067,c]],5,M.paint);
    }
  }

  function orangery(m){
    const width=10.4,r=3.112,h=3.18;
    m.box(0,.456,0,width,.922,2*r,shell,ashlar);
    // Glazed roof lantern standing proud of the curved panes.
    m.box(0,6.389,0,9.163,.686,1.052,0x195d6b,51);
    m.box(0,6.728,0,9.412,.101,1.287,shell,M.paint);
    hip(m,0,6.766,0,9.487,1.315,.443,.736,lagoon,M.metal);
    for(let i=-5;i<=5;i++)m.box(i*.856,6.457,0,.089,.568,1.145,shell,M.paint);
    for(const s of both){
      const b=m.at(0,0,s*r);
      b.box(0,2.05,0,width,2.286,.059,0x389892,51);
      b.box(0,2.061,0,width,.069,.147,shell,M.metal);
      b.box(0,h,0,width+.322,.229,.342,white,M.paint);
      const end=m.at(s*width/2,0,0,s*PI/2);
      end.box(0,1.878,0,r*2,2.636,.124,0x29716a,51);
      bay(end.at(0,0,.079),1.867,3.027,true);
      for(let j=0;j<12;j++){
        const p=i=>[r*cos(i*PI/12),h+r*sin(i*PI/12),0];
        end.tri([0,h,0],p(j),p(j+1),lightBlue,51);
        if(j%2===0)line(end,[0,h,.046],p(j),.046,shell,M.paint);
      }
    }
    for(let i=-1;i<=1;i++){
      const box=m.at(i*2.016,0,r+.726);
      box.turn([[0,.357,bronze],[.751,.526,terracotta],[.79,.587,bronze],
        [.914,.576,terracotta]],8,tile,false);
      box.turn([[.873,.391,0x25481f],[1.258,.745,0x42812d],[1.646,.492,0x67a724],
        [1.681,.136,0x7fbb33]],7,50);
      for(let j=-1;j<=1;j++){
        box.at(.355*j,1.287+.178*cos(i+j),.667-.058*j*j).turn([[-.141,.053,terracotta],
          [0,.16,orange],[.131,.057,gold]],5,M.paint);
      }
    }
    for(let i=0;i<=7;i++){
      const x=width*(i/7-.5),b=m.at(x,0,0);
      for(const s of both)b.box(0,h/2,r*s,.133,h,.155,white,M.paint);
      const arc=(j,t)=>[t,h+r*sin(j*PI/12),r*cos(j*PI/12)];
      for(let j=0;j<12;j++){
        line(b,arc(j,0),arc(j+1,0),.065,white,M.metal,4);
        if(i<7)b.quad(arc(j,0),arc(j,width/7),arc(j+1,width/7),arc(j+1,0),j%3?0x379099:0x9bd5de,M.glass);
        if(!i&&j%3===0)line(b,arc(j,0),arc(j,width),.047,white,M.metal);
      }
    }
  }

  function regattaShore(m,q,i,world){
    if(i===2){
      const p=bank(m.at(0,0,-3.846),q,world,13.56,9.267,1.963,true,.112);
      const b=p.at(-1.794,0,-.16);
      b.box(0,2.124,0,8.268,4.248,6.814,plaster,stucco);
      hip(b,0,4.237,0,8.921,7.278,1.873,1.318,terracotta,tile);
      for(const s of both){
        b.box(1.996*s,1.86,3.446,3.251,3.722,.135,navy,M.wood);
        for(const y of [.502,3.33])b.box(1.996*s,y,3.567,3.347,.133,.125,shell,M.wood);
        line(b,[s*.452,.5,3.591],[s*3.537,3.322,3.591],.084,white,M.wood);
      }
      citrus(p.at(5.152,0,1.053),q,5.712);
      cypress(p.at(-7.661,0,-.596),q,9.582);
      walk(m.at(-4.226,0,5.434),10.289,1.915,2.335);
      const yacht=afloat(m.at(3.616,0,8.594,-.316),world,t=>[-.264*sin(t*.623),0,.14*sin(t),.074*cos(t*.62)],
        {beam:2.433,length:8.418,draft:.38});
      dinghy(yacht,red,true);
      return;
    }
    const depth=i===3?9.557:i===4?10.792:12.548;
    const p=bank(m,q,world,14.537,depth,i===3?4.786:1.817,true,i===3?.16:-.074);
    if(i===0){
      orangery(p.at(-1.145,0,-1.673,.168));
      citrus(p.at(6.751,0,2.219),q,5.79,true);
      citrus(p.at(-4.966,0,4.274),q,3.848);
      cypress(p.at(-7.562,0,-3.258),q,11.772);
    }else if(i===1){
      // Narrow orchard terraces overlooking a stone rainwater cistern.
      for(let j=0;j<3;j++){
        const w=17.42-j*2.166,y=1.114*(1+j),z=4.031-j*3.816;
        p.box(0,y*.5,z,w,y,3.914,0xba9a74,rubble);
        p.box(0,y,z,w+.134,.155,3.981,0x97a046,turf);
        for(const s of both)citrus(p.at(s*w*.283,y,z),q,q(3.912,5.137));
        for(let l=0;l<4;l++)p.box(0,y-.271*l-.129,z+2.174+.414*l,2.45,.29,.45,shell,ashlar);
      }
      const tank=p.at(.57,3.424,-3.791);
      tank.turn([[0,1.83,0x866641],[4.517,1.732,plaster],[4.833,2.015,shell],
        [5.017,2.053,terracotta],[6.473,.094,terracotta]],12,tile,false);
      bay(tank.at(0,0,1.731),1.196,2.371,true);
    }else if(i===3){
      // Windward point. Cut a stair into the lip of the limestone shelf.
      const hut=p.at(.831,0,-2.465,-.149);
      hut.box(0,3.561,0,7.21,7.14,6.434,0xffd69a,stucco);
      hip(hut,0,7.094,0,7.964,7.082,2.436,2.892,terracotta,tile);
      for(let j=0;j<4;j++){
        const b=hut.at(0,0,0,j*PI/2).at(0,0,j%2?3.612:3.229);
        bay(b.at(0,.051,0),1.695,3.134,!j,true);
        for(const s of both)bay(b.at(1.712*s,4.244,0),1.413,2.272);
      }
      cypress(p.at(-6.421,0,-1.642),q,11.584);
      citrus(p.at(6.307,0,1.748),q,5.093,true);
      p.box(0,-.449,7.166,3.271,.981,2.746,shell,ashlar);
      for(let j=0;j<17;j++){
        const height=5.817-.231*j;
        p.box(0,height*.5-5.973,8.71+.368*j,3.172,height,.375,0xb29c82,rubble);
        p.box(0,-.231*j-.197,8.71+.368*j,3.285,.148,.379,shell,ashlar);
      }
      for(const s of both){
        const x=s*1.548;
        line(p,[x,1.036,8.445],[x,-2.826,14.669],.065,brass);
        for(let l=0;l<=4;l++)p.box(x,.462-l*.924,8.711+l*1.472,.093,1.126,.091,navy,M.metal);
      }
    }else{
      const stall=p.at(-1.821,0,-1.418);
      stall.box(0,2.018,0,8.144,4.029,4.18,plaster,stucco);
      hip(stall,0,3.994,0,8.625,4.798,1.437,2.517,terracotta,tile);
      canopy(stall.at(0,3.867,2.103),8.596,3.218,.836,red,13);
      for(const s of both){
        stall.box(4.147*s,1.529,5.251,.116,3.066,.116,teak,M.wood);
        bay(stall.at(1.986*s,.02,2.094),1.798,3.348,true);
        stall.box(s*2.438,.431,4.531,3.61,.879,1.056,teak,M.wood);
        for(const x of [1.587,3.202])orangeCrate(stall.at(s*x,.896,4.524),q);
      }
      adult(stall.at(-1.873,0,3.508),1.779,blue,white,1);
      adult(stall.at(1.734,0,5.858,3.5),1.674,shell,red,-1);
      citrus(p.at(5.966,0,.381),q,6.16,true);
      citrus(p.at(-7.683,0,-.175),q,4.719);
    }
  }

  function signalBarrier(m){
    m.turn([[0,1.993,navy],[.322,2.174,blue],[.642,2.234,shell],
      [.797,1.771,red],[1.039,1.392,navy],[1.226,.527,brass],
      [1.569,.265,white],[8.729,.147,white],[8.963,.224,brass],[9.164,.132,gold]],12,M.metal);
    line(m,[-3.544,6.448,0],[3.544,6.448,0],.113,navy);
    for(const s of both){
      line(m,[0,8.539,0],[3.519*s,6.448,0],.053,steel);
      line(m,[3.519*s,6.448,0],[1.239*s,.989,0],.052,steel);
      for(let j=0;j<2;j++){
        const b=m.at(.179*s,6.221-j*2.354,0,s<0?PI:0);
        signal(b,s===1?2+j:4+j,j===0?2.559:1.721,j===0?2.118:1.553,j*.88);
      }
    }
    signal(m.at(.122,8.739,0),0,3.373,1.816);
  }

  // Ribbed gilt laurel leaves grow in opposed pairs along the two
  // sweeping branches. Each folded blade meets its own central vein.
  function laurel(m){
    for(const s of both){
      const branch=(t,z=0)=>[s*(3.429*sin(t*2.547)-.386*(1-t)),.706+3.786*(1-cos(t*2.547)),z];
      for(let i=0;i<13;i++){
        const a=branch(i/13),b=branch((i+1)/13);
        m.rod(a,b,.161-.091*i/13,.161-.091*(i+1)/13,brass,M.metal,6);
        for(const side of both){
          const angle=(i+.28)*2.547/13+side*.716;
          const p=(u,v,z)=>[a[0]+s*(u*cos(angle)-v*sin(angle)),a[1]+u*sin(angle)+v*cos(angle),z];
          const tip=p(1.538,0,.118),v=p(.733,0,.319),back=p(.687,0,-.165);
          for(const d of both){
            const rim=p(.766,d*.365,.073),near=p(.398,d*.274,.051);
            const c=side===s?gold:0xffe270;
            m.tri(a,near,v,c,M.paint);
            m.tri(v,near,rim,d===1?shell:gold,M.metal);
            m.tri(v,rim,tip,c,M.metal);
            m.quad(a,near,rim,back,brass,M.metal);
            m.tri(back,rim,tip,c,M.paint);
          }
        }
      }
      line(m,[.04*s,.792,.221],[2.185*s,.123,.147],.246,red,M.fabric);
      m.rod([0,.854,.041],[1.371*s,1.21,.112],.165,.434,red,M.fabric,7,true);
    }
    orb(m,0,.899,.292,.59,.559,gold,M.metal,.76,9);
    star(m.at(0,4.873,0),1.797,gold);
  }

  atlas.add("regatta",{main:clubhouse,shore:regattaShore,emblem:laurel,barrier:signalBarrier,
    view:{distance:67}});
})();
