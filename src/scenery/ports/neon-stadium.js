(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { M, TAU, tint, mix, forms:{orb,radial} }=k;
  const { atlas, both, ashlar, turf, adult, seat, relief, face, blooms, flag, stairs }=k.shore;
  const { sin, cos, PI }=Math;
  const ink=0x14192f, blue=0x173b87, chrome=0xb6cadd, ivory=0xfff5df;
  const pink=0xff238b, cyan=0x0ae7ff, violet=0x704aff, gold=0xffbf39, honey=0xc27319;
  const red=0xd62b28, sky=0x1c70ce, green=0x438345;
  const array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const shirts=[pink,ivory,cyan,blue,0xffac20,red,green];
  function walk(m,q,n,span) {
    for(let i=0;i<n;i++){
      const u=q(),stride=span/n,offset=(i%2?-.18:.18)+(u-.5)*.24;
      const x=stride*(i+.5+offset)-span*.5;
      adult(m.at(x,0,q(-.47,.47),q(-1.85,1.85)),q(1.53,1.91),shirts[Math.floor(u*shirts.length)],ink,i%2?1:-1);
    }
  }

  // A bent tube follows the tangent to the scroll, with mitered sections
  // shared between bends. The two end caps remain visible from the back.
  function pipe(m,path,c,mat,n=6) {
    const rows=path.map(([x,y,z,r,col=c],i)=>{
      const lo=path[Math.max(0,i-1)],hi=path[Math.min(path.length-1,i+1)];
      const a=Math.atan2(hi[1]-lo[1],hi[0]-lo[0]);
      const p=Math.atan2(hi[2]-lo[2],Math.hypot(hi[0]-lo[0],hi[1]-lo[1]));
      return array(n,j=>{
        const u=r*cos(j*TAU/n),v=r*sin(j*TAU/n);
        return [x+u*sin(a)-v*cos(a)*sin(p),y-u*cos(a)-v*sin(a)*sin(p),z+v*cos(p),col];
      });
    });
    m.skin(rows,mat);
    for(const i of [0,path.length-1])m.cap(rows[i],[...path[i].slice(0,3),c],mat,i===0);
  }

  // The waterfront of the city is cast in sections over a stained sea wall.
  // At the park the same walk follows a soft, wave-cut slope of broken stone.
  function bank(m,q,world,r,d,h,park=false,phase=0) {
    const n=r>16?40:28;
    const edge=array(n,i=>{
      const a=i*TAU/n,swale=sin(3*a+phase)*.046+cos(5*a-phase)*.023;
      const f=park?.922+swale+q(-.022,.025):.946+.037*cos(4*a+phase)+.014*sin(a*3);
      return [r*cos(a)*f,d*sin(a)*f,q(.75,1.12),q(-.18,.19)];
    });
    const row=(y,s,c,w=0)=>edge.map(([x,z,l,v])=>[x*s,y+v*w,z*s,tint(c,l)]);
    const foot=row(-.08,.985,park?0x594e43:0x282736,.25);
    const cap=row(h,park?.892:.966,park?0x69954a:0x78667d);
    m.skin([row(-3.9,.95,0x35313a),foot,row(h*.32,.98,park?0x978369:0x485269,.5),
      row(h*.61,.952,park?0xb7a58d:0x62697c,.76)],park?M.rock:ashlar,false);
    if(park){
      m.skin([row(h*.61,.952,0x9a8d63,.76),row(.86*h,.92,0x829346,.69),cap],turf);
      for(let j=0;j<n;j+=3){
        const [x,,z]=foot[j],s=q(.53,1.03);
        m.at(x*.938,0,z*.938,j*.67).turn([[-1,s,0x6a594b],[.57*s,s*.87,0x968473],
          [s*1.14,.55*s,0xafa290,.18,0,.7]],5,M.rock,false);
      }
    }else{
      m.skin([row(h*.61,.952,0x49506e,.76),row(h-.39,.956,ink),row(h-.31,.973,0x344163),
        row(h-.08,.98,chrome),cap],M.metal,false);
      m.skin([row(h-.303,.978,cyan),row(h-.158,.982,0x479cff)],M.light,false);
      for(let j=0;j<n;j+=4){
        const [x,,z]=foot[j],a=m.at(.993*x,0,.993*z,Math.atan2(x*d*d,z*r*r));
        a.box(0,.71,0,.57,1.68,.22,ink,M.metal);
        for(const y of [.36,1.11])a.box(0,y,.12,.17,.14,.05,0xb7adc1,M.metal);
      }
    }
    m.cap(cap,[0,h,0,park?0x8bb448:0xa1a3b8],park?turf:ashlar);
    world.shoreline(m,foot,r,1);
    return m.at(0,h,0);
  }

  // A swept manta. Each wing has a folded leading edge, scalloped trailing
  // edge, dorsal ribs and the lighter return on its underside.
  function manta(m,s=1) {
    const body=0x382c83;
    const contour=[[0,7.77,3.54,.74],[.74,7.51,3.67,.66],[1.41,7.39,4.18,.53],
      [2.28,7.17,4.46,.39],[3.32,7.11,4.75,.28],[4.29,7.33,5.53,.21],
      [5.45,7.87,6.94,.124],[6.06,8.48,8.34,.039]];
    for(const t of both){
      const edge=[];
      const sections=contour.map(([x,y,b,d])=>{
        const lift=.12*x*sin(x*1.27),f=(v,z,c)=>[t*x*s,(b+(y-b)*v)*s,(d*z+lift)*s,c];
        edge.push([t*x*s,y*s,lift*s,.174*s]);
        const p=[f(0,0,pink),f(.11,-.31,body),f(.53,-.76,0x385389),f(.89,-.62,cyan),
          f(1,0,cyan),f(.92,.56,violet),f(.63,1,0x285699),f(.22,.62,body)];
        return t>0?p.reverse():p;
      });
      m.skin(sections,M.metal);
      pipe(m,edge,cyan,M.light,5);
      const trail=contour.map(([x,,b])=>[t*x*s,b*s,.12*x*sin(x*1.27)*s,.121*s]);
      pipe(m,trail,pink,M.light,5);
      for(let i=1;i<=5;i++){
        const [x,y,b,d]=contour[i],z=(.12*x*sin(x*1.27)+d)*s;
        m.rod([x*t*s,(y-.2)*s,z-.29*d*s],[(x-.53)*t*s,(b+.43)*s,z],.111*s,.056*s,
          i%2?pink:0x9186ff,M.light,4);
      }
      pipe(m,[[.54,7.1,.19,.3],[.99,7.85,.13,.24],[1.09,8.45,.31,.16],[.73,8.97,.45,.05]]
        .map(([x,y,z,r])=>[t*x*s,y*s,z*s,r*s]),pink,M.light);
      orb(m,t*.78*s,7.17*s,.51*s,.218*s,.21*s,ivory,M.light,1,6);
    }
    orb(m,0,5.77*s,0,1.01*s,2.1*s,body,M.glass,.93,9);
    pipe(m,[[.34,.12,0,.045],[.69,.67,-.16,.057],[.58,1.44,.05,.083],
      [.11,2.54,.19,.11],[0,3.49,.14,.16],[0,4.11,0,.34]].map(p=>p.map(x=>x*s)),cyan,M.light);
    pipe(m,[[0,4.16,.57,.06],[0,5.18,.93,.112],[0,6.27,.95,.117],[0,7.47,.57,.03]]
      .map(p=>p.map(x=>x*s)),pink,M.light);
  }

  // A shock-mounted, open warning triangle. Front and back carry the same
  // inset tubes so that the symbol remains legible from either approach.
  function triangle(m) {
    m.turn([[0,2.13,ink],[.55,2.28,0x453359],[.84,1.86,chrome],[1.52,1.13,ink]],10,M.metal);
    const corners=[[-4.34,1.37],[4.34,1.37],[0,8.73]];
    const at=(s,z,c)=>corners.map(([x,y])=>[s*x,3.82+(y-3.82)*s,z,c]);
    const profile=[[1,-.82],[1.079,-.61],[1.079,.61],[1,.82],[.697,.82],[.623,.65],
      [.623,-.65],[.697,-.82],[1,-.82]];
    m.skin(profile.map(([s,z],j)=>at(s,z,j===0||j===3||j===7?0x692274:ink)),M.metal,false);
    for(const t of both){
      const f=m.at(0,0,t*.84,t<0?PI:0);
      for(const [d,b,c] of [[.98,.125,pink],[.741,.081,cyan]]){
        const pts=at(d,0,c);
        for(let i=0;i<3;i++){
          f.rod(pts[i],pts[(i+1)%3],b,b,c,M.light,6);
          f.rod(pts[i],[pts[i][0],pts[i][1],.17],b*1.39,b*1.31,ivory,M.light,6,true);
        }
      }
      for(let i=-3;i<=3;i++)f.box(i*.83,1.72,.025,.42,.14,.075,0xffb025,M.light);
    }
    for(const [x,y] of corners)m.rod([x,y,-.68],[x,y,.69],.39,.39,pink,M.light,8,true);
  }

  // Fronds leave the crown at different pitches. Their divided blades fall
  // below the luminous midrib on both sides of the arch.
  function palm(m,q,h,c,near=false) {
    const sway=q(-.73,.69),bend=q(.32,.92);
    const at=t=>[sway*t*t,t*h,bend*(t*t-1.6*t)];
    const prof=array(8,i=>{
      const t=i/7,[x,y,z]=at(t);
      return [y,.34-.154*t+.071*cos(t*TAU),i%2?0x775238:0x513b33,x,z];
    });
    m.turn(prof,near?8:6,M.wood);
    for(let j=0;j<5;j++)m.rod(at(.075+j*.179),at(.089+j*.179),.41-j*.031,.39-j*.031,c,M.light,6);
    const crown=m.at(...at(1),q(0,TAU));
    radial(crown,near?12:9,(f,i)=>{
      const r=q(2.77,3.84)*(i%3===1?.79:1);
      const u=q(.86,1.13),lift=i%3===1?1.27:i%3===2?-.77:-1.55;
      const spine=t=>[.22*t*t*sin(i),u*r*t*(1-t)*1.78+lift*t,r*t];
      const n=near?6:4,leaf=i%2?0x145d54:0x187564;
      for(let j=0;j<n;j++){
        const t=j/n,v=(j+1)/n,a=spine(t),b=spine(v);
        if(i%2||near)f.rod(a,b,.055*(1-.65*t),.055*(1-.65*v),c,M.light,3);
        for(const s of both){
          const tip=p=>{
            const [x,y,z]=spine(p),w=.062+.523*sin(PI*p);
            return [x+s*w,y-.57*w,z+.72*w];
          };
          const p=tip(t),e=tip(v);
          f.quad(a,b,e,p,tint(leaf,j%2?.87:1.13),50);
          if(near||i%3===0)f.tri(a,p,[p[0]+s*.11,p[1]-.34,p[2]+.5],leaf,50);
        }
      }
    });
    m.turn([[0,1.02,ink],[.54,1.16,0x3f4a61],[.64,1.06,chrome],[.67,.91,0x455433]],9,M.metal);
  }

  // Rounded towers lean apart at the crown. Each pane is its own piece of
  // glazing. Magenta and blue spill is baked into the lower reflections and
  // the neighbouring illuminated rooms switch on with the race lighting.
  function tower(m,q,t,levels) {
    const c=t>0?pink:cyan,other=t<0?pink:cyan;
    const h=levels*2.85,n=20;
    const p=(j,y,f=1)=>{
      const u=y/levels,a=j*TAU/n+t*(u-.5)*.81;
      const swell=1+.09*sin(u*TAU)-.19*u*u;
      return [t*2.34*u*u+5.68*f*swell*cos(a),3.72+u*h,
        .45*sin(u*PI)+5.16*f*swell*sin(a)];
    };
    const contour=(y,f,col)=>array(n,i=>[...p(i,y,f),col]);
    const dark=0x292845;
    m.turn([[-.21,6.33,dark],[.39,6.41,0x71678c],[.54,6.29,ink],[3.32,6.29,blue],
      [3.71,6.65,chrome],[3.92,6.58,dark]],n,M.metal,false);
    radial(m,n,(f,i)=>{
      const b=f.at(0,0,6.237);
      face(b,0,1.96,0,1.82,2.61,i%4?0x345884:0x906e75,51);
      b.box(.947,1.97,.027,.12,2.71,.19,chrome,M.metal);
      if(i%3===0)b.box(0,2.98,.08,1.73,.091,.115,c,M.light);
    },PI/n);
    m.turn([[3.46,6.66,c],[3.58,6.71,c]],n,M.light,true,false);
    for(let l=0;l<levels;l++){
      const shade=l%4===0?0x59688b:dark;
      m.skin([contour(l,.999,dark),contour(l+.103,1.044,shade),
        contour(l+.162,1.04,chrome),contour(l+.196,.999,ink)],M.metal,false);
      if(l%3===0)m.skin([contour(l+.11,1.047,c),contour(l+.147,1.046,c)],M.light,false);
      for(let j=0;j<n;j++){
        const angle=(j+.5)*TAU/n+.88*l/levels*t;
        const bounce=Math.pow(Math.max(0,sin(angle)*.78-t*cos(angle)*.53),4);
        const base=mix(0x192647,0x427bb1,.36+.22*cos(angle*3)+q(0,.38));
        const reflection=mix(base,other,bounce*.59);
        const pane=(i,y,b)=>[...p(i,y),tint(reflection,b)];
        m.quad(pane(j,l+.191,.57),pane(j,l+1,1.2),pane(j+1,l+1,1.26),
          pane(j+1,l+.191,.75),null,q()<.19?51:M.glass);
        const rim=j%5===1;
        m.rod(p(j,l+.14,1.002),p(j,l+1.155,1.002),rim?.196:.068,rim?.196:.068,
          rim?c:0x99a3be,rim?M.light:M.metal,rim?6:4);
        // A central transom and the return of a vertical sunshade split
        // the wider panes into small office bays without another draw call.
        const paneAt=(t,v,d)=>{
          const a=p(j,l+v,d),b=p(j+1,l+v,d);
          return a.map((x,i)=>x+(b[i]-x)*t);
        };
        m.quad(paneAt(.45,.206,1.002),paneAt(.5,.206,1.037),
          paneAt(.5,1,1.037),paneAt(.45,1,1.002),0x6d92b4,M.metal);
        m.quad(paneAt(.55,.206,1.002),paneAt(.5,.206,1.037),
          paneAt(.5,1,1.037),paneAt(.55,1,1.002),0x2d4165,M.metal);
        m.quad(paneAt(0,.698,1.009),paneAt(0,.738,1.009),
          paneAt(1,.738,1.009),paneAt(1,.698,1.009),0x22284b,M.paint);
        if((j+2*l)%5!==0){
          const u=(j*19+l*31+2*t+7)%7;
          const light=u<2?0xe8a968:u===2?0x4ca3b3:tint(c,.6);
          m.quad(paneAt(.1,.742,1.012),paneAt(.1,.874,1.012),
            paneAt(.405,.874,1.012),paneAt(.405,.742,1.012),light,M.light);
        }
        if(q()<.32){
          const a=p(j+.12,l+.821,1.017),b=p(j+.88,l+.821,1.017);
          m.rod(a,b,.058,.058,q()<.39?0xffba57:0xffe6c6,M.light,3);
        }
      }
    }
    // A diagonal crown opens toward the water, with exposed silver blades
    // and a continuous rim above the mechanical floor.
    const tip=(i,f,y,col)=>{
      const [x,v,z]=p(i,levels,f);
      return [x,v+y+1.3+.29*t*(x-2.34*t),z,col];
    };
    const row=(f,y,c)=>array(n,i=>tip(i,f,y,c));
    m.skin([contour(levels,1.002,ink),contour(levels+.066,1.081,c)],M.light);
    m.skin([contour(levels+.066,1.081,tint(c,.39)),row(.96,.5,ink)],M.glass,false);
    m.skin([row(.97,.48,c),row(.998,.77,c)],M.light);
    m.cap(row(.998,.77,0x4b5477),[t*2.34,3.72+h+1.83,0,0x4c446a],M.metal);
    for(let j=0;j<n;j++)m.rod(p(j,levels,1.082),tip(j,.997,.74,c),.14,.084,chrome,M.metal,5);

    // Glass service lifts run on rails in front of the curved facade.
    for(const s of both){
      const x=.88*s;
      m.box(x,1.85+h*.5,6.52,.134,h+3.7,.21,chrome,M.metal);
      for(let j=0;j<=levels;j+=2){
        const y=3.48+2.85*j;
        m.rod([x,y,6.58],[x,y,2.68],.09,.139,dark,M.metal);
      }
    }
    m.box(0,3.61+h,6.29,2.3,.51,1.54,dark,M.metal);
    m.box(0,3.46+h,7.073,2,.12,.08,c,M.light);
  }

  function lift(m,world,t,h) {
    const f=world.move(m.at(0,0,7.56),a=>[0,2.08+(h-.68)*(.5+.5*sin(a*.33+t*1.74)),0]);
    const col=t>0?pink:cyan;
    f.turn([[-1.21,.89,ink],[-1.03,1.04,chrome],[.89,1.04,0x33477e],[1.17,.82,ink]],8,M.glass);
    for(const y of [-1.04,.93])f.turn([[y-.075,1.065,col],[y+.075,1.063,col]],8,M.light,false,false);
    radial(f,8,a=>a.box(0,0,1.038,.106,2.08,.08,chrome,M.metal));
    for(const s of both)f.box(.86*s,0,-.8,.22,1.84,.56,ink,M.metal);
  }

  function marquee(m,world) {
    // Bridge between the two cores. The moving rim is cantilevered above
    // the glass concourse and driven by the axle from the back truss.
    m.box(0,11.38,.26,16.75,2.44,3.8,0x293d68,M.glass);
    for(const s of both){
      const f=m.at(0,0,.26,s>0?0:PI);
      for(let j=-7;j<=7;j++){
        f.box(j*.95,11.4,1.93,.079,2.15,.095,chrome,M.metal);
        if(j%2)f.rod([(j-.92)*.95,10.36,1.96],[j*.95,12.41,1.96],.054,.054,ivory,M.metal,4);
      }
      f.box(0,11.52,2.04,13.07,.08,.157,pink,M.light);
      for(const y of [10.26,12.49])f.box(0,y,1.95,15,.31,.44,chrome,M.metal);
      f.rod([0,18.55,0],[7.79,22.94,0],.54,.79,ink,M.metal,9);
      f.rod([0,18.16,.41],[7.79,22.58,.41],.108,.17,cyan,M.light,6);
      f.rod([0,18.41,0],[6,12.44,0],.34,.51,0x67759d,M.metal,8);
    }
    const a=m.at(0,18.48,5.62);
    a.rod([0,0,-5.78],[0,0,0],.97,.68,chrome,M.metal,12);
    const wheel=world.move(a,t=>[0,0,0,0,0,t*.29]);
    wheel.rod([0,0,-.8],[0,0,-.2],1.2,1.02,ink,M.metal,16,true);
    // The matte signboard separates the fine illuminated wings from the
    // bright reflections of other high-rises behind the sky bridge.
    wheel.rod([0,0,-.268],[0,0,-.084],5.54,5.48,0x151838,M.paint,42,true);
    wheel.rod([0,0,-.086],[0,0,.013],4.84,4.76,0x342154,M.paint,36,true);
    wheel.rod([0,.71,0],[0,.71,.69],.61,.49,0x303856,M.metal,9);
    manta(wheel.at(0,-3.82,1.11),.805);
    const arc=(r,b,start,end,z,c,mat,n)=>pipe(wheel,array(n+1,i=>{
      const a=start+(end-start)*i/n;
      return [cos(a)*r,sin(a)*r,z,b];
    }),c,mat,7);
    arc(5.58,.222,0,TAU,-.21,ink,M.metal,42);
    for(let i=0;i<3;i++){
      const a=i*TAU/3;
      arc(5.57,.156,a+.077,a+1.96,.044,pink,M.light,14);
      arc(5.03,.099,a-.51,a+.98,.043,cyan,M.light,12);
      for(const j of [0,1]){
        const u=a+j*PI/3;
        wheel.rod([.97*cos(u),.97*sin(u),-.48],[5.65*cos(u),5.65*sin(u),-.26],.147,.073,
          0x6177a3,M.metal,6);
        for(let l=0;l<3;l++){
          const v=u+.103*l;
          wheel.rod([5.67*cos(v),5.67*sin(v),-.22],[6*cos(v),6*sin(v),-.22],
            .064,.082,ivory,M.light,5,true);
        }
      }
    }
    m.box(0,8.52,3.24,11.6,3.17,.77,ink,M.metal);
    for(const s of both){
      m.box(0,8.52+s*1.52,3.72,11.7,.111,.16,s>0?pink:cyan,M.light);
      m.box(4.93*s,10.11,2.36,.26,.7,1.52,chrome,M.metal);
    }
    relief(m.at(.37,7.44,3.64),"NEON",2.13,0xffcbf7,M.light,1.21);
  }

  function umbrella(m,c) {
    m.rod([0,0,0],[0,3.04,0],.071,.041,ivory,M.metal);
    const p=(j,r,y)=>[cos(j*TAU/12)*r,y,sin(j*TAU/12)*r];
    for(let i=0;i<12;i++){
      const v=i%2?c:ivory;
      m.tri(p(i,1.86,2.34),[0,3.04,0],p(i+1,1.86,2.34),v,M.fabric);
      m.quad(p(i,1.86,2.16),p(i,1.86,2.34),p(i+1,1.86,2.34),p(i+1,1.86,2.16),v,M.fabric);
      if(!(i%3))m.rod(p(i,1.86,2.31),[0,2.97,0],.03,.039,0x584455,M.metal,4);
    }
    m.turn([[.88,1.09,0x815341],[.99,1.09,0xc1896b]],9,M.wood);
    for(const s of both){
      m.box(1.37*s,.25,0,.55,.5,.5,c,M.paint);
      m.box(1.37*s,.57,0,.61,.16,.53,ivory,M.fabric);
      m.rod([.65*s,.98,.12],[.65*s,1.23,.12],.084,.099,cyan,M.glass,5,true);
    }
  }

  function neon(m,q,world) {
    const plaza=bank(m,q,world,21.64,17.92,2.21);
    for(const s of both){
      const a=plaza.at(9.46*s,0,-3.26),levels=s<0?10:8;
      tower(a,q,s,levels);
      lift(a,world,s,2.85*levels);
      const c=s>0?pink:cyan;
      palm(plaza.at(s*14.37,0,3.52,s*.87),q,10.42+s*.56,c,true);
      palm(plaza.at(s*7.57,0,9.28,-s*1.32),q,8.51,c,true);
      umbrella(plaza.at(s*10.4,0,7.81),s<0?0xb33e84:0x1b72c7);
      seat(plaza.at(s*3.97,0,7.44));
      walk(plaza.at(s*6.58,0,11.43),q,4,8.41);
      walk(plaza.at(s*5.77,0,4.52),q,3,4.11);
      for(const i of [0,1,2]){
        const x=s*(2.45+i*1.83),a=plaza.at(x,0,13.77-i*.24);
        a.turn([[0,.19,ink],[1.02,.16,0x737699],[1.13,.14,chrome]],6,M.metal);
        a.turn([[.88,.18,c],[1.02,.179,c]],6,M.light);
      }
    }
    marquee(plaza,world);
    // Recessed lobby arcade behind the central tower span.
    const lobby=plaza.at(0,0,-1.34);
    lobby.box(0,2.91,0,10.55,5.82,8.41,ink,M.metal);
    for(let i=-5;i<=5;i++){
      face(lobby,.84*i,2.72,4.21,.796,4.97,i%4?0x1e485c:0xed9276,51);
      lobby.box(.84*i+.408,2.71,4.26,.051,5.08,.12,chrome,M.metal);
    }
    for(const s of both)lobby.box(.11*s,1.48,4.36,.057,1.32,.154,ivory,M.metal);
    lobby.box(0,3.93,5.33,9.74,.26,2.71,0x474876,M.metal);
    lobby.box(0,3.96,6.69,9.74,.097,.083,cyan,M.light);
    for(let i=-3;i<=3;i++)lobby.box(i*1.31,3.76,6.31,.44,.09,.19,0xffe6bc,M.light);
    for(let i=0;i<=16;i++){
      const a=(i-8)*.081;
      const p=y=>[sin(a)*14.93,y,cos(a)*14.46];
      plaza.rod(p(0),p(1.07),.055,.052,chrome,M.metal,5,true);
      if(i<16)for(const y of [.53,1.03])
        plaza.rod(p(y),[sin(a+.081)*14.93,y,cos(a+.081)*14.46],.046,.046,y>.6?pink:chrome,
          y>.6?M.light:M.metal,5);
    }
  }

  function lounge(m,q) {
    const f=m.at(-1.32,0,-1.13,-.17);
    f.turn([[0,5.97,ink],[.35,6.14,chrome],[.6,5.52,ink],[4.12,5.52,0x285273]],16,M.glass,false);
    radial(f,16,(a,i)=>{
      a.box(0,2.29,5.46,.17,3.63,.19,chrome,M.metal);
      if(i%3===0)a.box(0,2.37,5.59,.094,3.19,.09,cyan,M.light);
    });
    for(const [j,r] of [6.24,5.51,4.28].entries()){
      const y=4.03+j*.76;
      f.turn([[y,r-.87,ink],[y+.21,r,0x79447e],[y+.66,r,0x241d50],[y+.79,r-.24,chrome]],16,M.metal);
      f.turn([[y+.32,r+.056,pink],[y+.51,r+.056,pink]],16,M.light,true,false);
    }
    f.box(0,6.88,2.1,7.88,1.79,.31,ink,M.metal);
    relief(f.at(.2,6.36,2.265),"CLUB",1.08,pink,M.light,1.23);
    for(const s of both)f.box(s*2.35,6.1,2.1,.19,1.4,.15,chrome,M.metal);
    umbrella(m.at(-4.62,0,6.46),pink);
    umbrella(m.at(4.16,0,6.87),violet);
    walk(m.at(0,0,8.67),q,4,9.8);
  }

  function stage(m,q,world) {
    const a=m.at(0,0,-.58);
    a.turn([[0,7.36,ink],[1.19,7.78,0x623453],[1.48,7.72,0x4a4462]],16,M.metal);
    a.turn([[.93,7.71,pink],[1.09,7.81,pink]],16,M.light,true,false);
    for(let i=0;i<3;i++){
      const r=6.94-.91*i,z=1.4-i*1.73;
      pipe(a,array(17,j=>[r*cos(PI*j/16),1.24+r*sin(PI*j/16),z,.19]),i===1?cyan:pink,M.light);
      for(const s of both)a.rod([s*r,1.43,z],[s*r,1.43,z-1.6],.21,.17,ink,M.metal);
    }
    a.box(0,3.76,-2.31,8.64,4.69,.55,ink);
    for(let i=-8;i<=8;i++){
      const h=q(.37,2.94);
      a.box(i*.46,2.31+h*.5,-1.98,.32,h,.137,mix(cyan,pink,(i+8)/16),M.light);
    }
    for(const s of both){
      const b=a.at(5.39*s,1.46,2.93,-s*.18);
      b.box(0,1.81,0,1.7,3.62,1.09,ink);
      for(const y of [.94,2.61]){
        b.rod([0,y,.51],[0,y,.69],.749,.614,0x50456a,M.metal,12,true);
        b.rod([0,y,.68],[0,y,.81],.56,.171,0x101530,M.paint,10,true);
        b.rod([0,y,.79],[0,y,.86],.158,.183,cyan,M.light,8,true);
      }
    }
    const dj=world.move(a.at(0,1.47,1.96),t=>[0,.039*(1+sin(t*5)),0,.42*sin(t*2)]);
    adult(dj,1.89,ivory,ink,1);
    a.box(0,2.06,2.67,4.54,1.22,1.12,0x333151,M.metal);
    a.box(0,2.53,3.26,4.35,.17,.13,cyan,M.light);
    for(let i=0;i<2;i++)walk(m.at(0,0,8.3+i*.97),q,4,8.6);
  }

  function shuttle(m,q,world) {
    // An underslung carriage slides between the pylons. The scarf joints
    // in the load beam sit over the two diagonals, not over the platform.
    for(const s of both){
      const a=m.at(s*10.75,0,-.3);
      a.turn([[0,1.27,0x433458],[1.12,.8,chrome],[7.38,.38,0x423e62],[10.45,.49,chrome]],8,M.metal);
      a.rod([0,7.69,0],[-s*3.18,10.45,0],.41,.26,0x66527d,M.metal);
      a.rod([0,1.4,.76],[0,7.46,.42],.11,.08,pink,M.light);
      a.rod([0,10.54,0],[0,11.48,0],.23,.11,cyan,M.light,7,true);
    }
    m.box(0,10.39,-.3,22.32,.77,1.5,0xa5b7cd,M.metal);
    m.box(0,10.47,.473,22.32,.14,.12,cyan,M.light);
    const cab=world.move(m.at(0,8.12,-.3),t=>[4.76*sin(t*.4),0,0]);
    const outline=(y,w,d,c)=>[[-w+.49,y,-d,c],[w-.49,y,-d,c],[w,y,-d*.61,c],[w,y,d*.61,c],
      [w-.49,y,d,c],[-w+.49,y,d,c],[-w,y,d*.61,c],[-w,y,-d*.61,c]];
    const bottom=outline(-1.39,2.47,.89,ink);
    const roof=outline(1.32,2.97,1.18,chrome);
    cab.skin([bottom,outline(-.92,3.38,1.33,0x3c4486),outline(.95,3.32,1.33,cyan),roof],M.metal,false);
    cab.cap(bottom,[0,-1.4,0,ink],M.metal,true);
    cab.cap(roof,[0,1.39,0,chrome],M.metal);
    for(const s of both){
      const f=cab.at(0,0,0,s>0?0:PI);
      for(let j=-2;j<=2;j++)face(f,j*1.076,.21,1.35,1,1.31,j===-1?0x97683f:0x253257,51);
      f.box(0,-.68,1.36,5.58,.132,.11,pink,M.light);
      f.box(1.64,1.61,0,.66,.92,.89,ink,M.metal);
      cab.box(3.35*s,-.69,0,.15,.29,1.32,s<0?red:ivory,M.light);
    }
    seat(m.at(-2.87,0,3.16));seat(m.at(2.87,0,3.16));
    walk(m.at(0,0,5.65),q,6,13.47);
  }

  function sundial(m,q,world) {
    const a=m.at(0,0,-1.5,.32);
    a.turn([[0,4.38,ink],[.61,4.5,0x344260],[.82,4.2,chrome],[1.21,1.99,ink],[2.22,1.26,violet]],16,M.metal);
    for(const s of both)pipe(a,[[.9*s,1.23,0,.43],[3.69*s,2.8,0,.36],[5.35*s,5.3,0,.29],
      [5.92*s,8.02,0,.23],[5.58*s,10.13,0,.13],[4.69*s,11.77,0,.064]],chrome,M.metal,7);
    a.rod([-5.91,8.02,0],[5.91,8.02,0],.152,.152,chrome,M.metal);
    const glint=world.move(a.at(0,8.02,0),t=>[0,0,0,0,t*.56,0]);
    for(const s of both){
      const f=glint.at(0,0,0,s*.61);
      pipe(f,array(29,i=>[4.93*cos(i*TAU/28),4.93*sin(i*TAU/28),0,.15]),s>0?pink:cyan,M.light,5);
    }
    orb(glint,0,0,0,2.39,2.39,0xffbe53,M.light,1,13);
    for(let i=0;i<6;i++)blooms(m.at(-6.73+2.7*i,0,4.83),q,1.11,i%2?pink:ivory,14);
    walk(m.at(0,0,7.06),q,4,10.52);
  }

  function beacon(m,q,world) {
    const b=m.at(1.73,0,-.77);
    b.turn([[0,4.79,0x514575],[.57,4.91,chrome],[1.04,3.41,0x465679],[4.06,2.14,ink],
      [9.18,1.77,0x355193],[9.92,2.74,0x4b4783],[10.46,2.81,chrome]],12,M.metal);
    radial(b,10,(a,j)=>{
      a.rod([0,1.17,3.39],[0,4.06,2.13],.121,.073,chrome,M.metal,5);
      a.rod([0,4.02,2.13],[0,9.32,1.82],.093,.113,j%2?cyan:pink,M.light,5);
      a.box(0,11.84,2.21,.14,3.14,.16,chrome,M.metal);
    });
    b.turn([[13.23,2.71,ink],[13.46,2.79,chrome],[14.68,.37,0x646e8f],[15.48,.13,pink]],12,M.metal);
    b.turn([[10.43,1.33,ink],[10.61,1.21,chrome],[10.76,.49,0x504563],[11.28,.32,chrome]],9,M.metal);
    const lens=world.move(b.at(0,11.78,0),t=>[0,0,0,t*1.87]);
    lens.rod([0,0,-.96],[0,0,.81],.74,1.06,0x9b8cb0,M.metal,12,true);
    lens.rod([0,0,.77],[0,0,1.21],.95,.79,ivory,M.light,12,true);
    for(const y of [1.71,2.38,9.91]){
      const r=y<4?3.46-.42*(y-1.04):2.79;
      b.turn([[y,r,cyan],[y+.15,r-(y<4?.06:0),cyan]],12,M.light,true,false);
    }
    m.box(-4.12,1.34,-2.13,5.17,2.68,4.39,0x9ca6c8,ashlar);
    m.box(-4.12,2.81,-2.13,5.66,.47,4.81,ink,M.metal);
    for(let i=-1;i<=1;i++)face(m,-4.21+i*1.43,1.57,.1,1.32,1.51,0x244560,51);
    walk(m.at(0,0,5.73),q,4,8.22);
  }

  function nightlife(m,q,i,world) {
    const a=bank(m,q,world,15.46,[12.2,13.78,10.48,11.75,12.58][i],1.82,false,i*1.26);
    const palms=[[[8.62,-2.9],[-8.9,3.11]],[[9.55,2.8],[-9.71,1.41]],
      [[7.16,-5.94],[-7.12,-5.97]],[[9,1.7],[-8.69,-1.88],[-6.93,4.1]],[[8.1,3.96],[-8.33,.62]]];
    // Keep even the lowest leaves of the two station palms above the rail.
    palms[i].forEach(([x,z],j)=>palm(a.at(x,0,z,q(0,TAU)),q,i===2?q(13.14,14.31):q(8.81,12.77),j?pink:cyan));
    [lounge,stage,shuttle,sundial,beacon][i](a,q,world);
  }

  atlas.add("neon",{main:neon,shore:nightlife,emblem:manta,barrier:triangle,view:{distance:74,x:2.5}});

  // Curvature, sag and twist increase away from the pole. Every dark square
  // shares the same seams as its white neighbours on both faces.
  function chequers(m,h=9.23,w=8.1) {
    const s=w/8.1,x=-w*.5;
    m.at(x,0,0).turn([[0,.32*s,ink],[.72*s,.31*s,chrome],[.89*s,.18*s,honey],
      [h+.47*s,.125*s,gold]],8,M.metal);
    orb(m,x,h+.56*s,0,.255*s,.29*s,gold,M.metal,1,7);
    const p=(u,v)=>{
      const a=TAU*(u*1.14+.15*v);
      return [x+.11*s+w*u,h-w*(.626*v+.075*u*u+.058*sin(a)*u),
        w*u*(.148*cos(a)+.11*(.52-v))];
    };
    for(let i=0;i<16;i++){
      const u=i/16,v=(i+1)/16;
      for(let j=0;j<10;j++){
        const a=j/10,b=(j+1)/10;
        m.quad(p(u,b),p(v,b),p(v,a),p(u,a),((i>>1)+(j>>1))%2?ivory:0x101827,M.flag);
      }
      for(const j of [0,1])m.rod(p(u,j),p(v,j),.041*s,.041*s,j?red:gold,M.fabric,4);
    }
    for(const j of [0,.5,1]){
      const [,y]=p(0,j);
      m.rod([x,y-.087*s,0],[x,y+.087*s,0],.26*s,.26*s,chrome,M.metal,7,true);
    }
  }

  function podium(m) {
    for(let j=-1;j<=1;j++){
      const h=!j?7.46:j>0?3.92:5.16,c=!j?gold:j<0?chrome:0xd77932;
      const a=m.at(j*3.13,0,0);
      const outline=(y,r,d,col)=>[[-r+.27,y,-d,col],[r-.27,y,-d,col],[r,y,.28-d,col],
        [r,y,d-.28,col],[r-.27,y,d,col],[-r+.27,y,d,col],[-r,y,d-.28,col],[-r,y,.28-d,col]];
      const lid=outline(h,1.45,2.1,c);
      a.skin([outline(0,1.48,2.17,ink),outline(.49,1.54,2.23,blue),outline(.68,1.47,2.13,chrome),
        outline(.95,1.45,2.11,j?blue:red),outline(h-.56,1.44,2.1,j?0x2d61b2:0xb4242a),
        outline(h-.49,1.55,2.21,ink),outline(h-.27,1.55,2.21,c),lid],M.paint,false);
      a.cap(lid,[0,h,0,c],M.metal);
      for(const s of both){
        const b=a.at(0,0,0,s>0?0:PI),v=h-1.97;
        b.rod([0,v,2.09],[0,v,2.22],1.22,1.1,c,M.metal,10,true);
        b.rod([0,v,2.22],[0,v,2.27],.96,.97,ink,M.paint,10,true);
        relief(b.at(.17,v-.609,2.27),j===0?"1":j<0?"2":"3",1.25,ivory,M.light);
        if(h>4)for(let l=-1;l<=1;l++)b.box(.34*l,1.19,2.12,.18,.18,.07,c,M.metal);
      }
    }
  }

  // Polished metal follows a warm/cool radial gradient at each convexity.
  // The flutes return into the lip of the cup. The opening is hollow.
  function trophy(m) {
    const gilt=0xffdb63,shine=0xffeb9b,bronze=0x9e4b17;
    m.turn([[-.12,6.32,ink],[.57,6.37,0x263552],[.76,6.11,chrome],[1.04,5.84,0x1d2c53],
      [3.62,5.11,blue],[3.93,5.49,ink],[4.12,5.46,chrome],[4.45,5.01,0x293a5a]],16,M.metal,false);
    radial(m,16,(a,j)=>{
      a.rod([0,1.08,5.86],[0,3.54,5.16],.124,.079,j%2?gold:chrome,M.metal);
    });
    m.box(0,2.26,5.55,6.51,2.13,.53,honey,M.metal);
    m.box(0,2.31,5.84,6.23,1.78,.11,ink,M.metal);
    relief(m.at(.23,1.71,5.91),"CUP",1.21,gilt,M.light,1.37);

    const foot=[[4.39,4.87,honey],[4.67,4.98,shine],[4.95,4.88,gold],[5.16,4.29,bronze],
      [5.51,4.13,gilt],[5.82,3.54,gold],[6.51,2.49,honey],[7.54,1.85,gold],
      [8.44,1.71,gilt],[8.65,2.32,honey],[9.16,2.52,shine],[9.47,2.13,gold],
      [9.56,1.81,honey],[10.61,1.68,gilt],[11.52,2.29,gold],[11.91,3.01,honey]];
    m.turn(foot,32,M.metal,true,false);
    radial(m,16,a=>{
      pipe(a,[[0,5.12,4.33,.15],[0,5.92,3.51,.18],[0,6.58,2.47,.15],
        [0,7.53,1.89,.113],[0,8.48,1.73,.062]],gilt,M.metal,5);
    });
    const bowl=[[11.9,3.02,honey,0],[12.32,3.79,gilt,.046],[13.31,4.85,shine,.12],
      [14.62,5.78,gold,.16],[16.4,6.64,honey,.15],[18.54,7.21,gilt,.07],
      [20.44,7.65,gold,.053],[22.33,7.82,0xed9426,.02],[22.68,8.07,honey,0],
      [23.06,8.47,gilt,0],[23.43,8.39,shine,0],[23.56,7.91,gold,0],
      [23.25,7.74,honey,0],[22.37,7.44,bronze,.019],[19.42,6.87,0x7d3611,.082],
      [16.51,6.12,0x9b4917,.03],[13.44,3.04,0xd78d29,0],[13.11,1.33,gold,0]];
    const rings=bowl.map(([y,r,c,d])=>array(48,i=>{
      const a=i*TAU/48,u=r+(i%2?-d:d);
      return [u*cos(a),y,u*sin(a),tint(c,.93+.086*sin(3*a)+.034*cos(5*a))];
    }));
    m.skin(rings,M.metal);
    m.cap(rings.at(-1),[0,13.07,0,gold],M.metal);
    m.turn([[21.34,7.984,bronze],[21.72,8.02,honey],[21.83,7.99,gilt]],48,M.metal,true,false);
    // Narrow amber lamps recessed into the lip and stem remain visible
    // through sea spray when the stadium defaults to a storm.
    m.turn([[23.07,8.49,0xe29d3a],[23.22,8.48,0xefaf40]],48,M.light,true,false);
    m.turn([[9.03,2.52,0xc57826],[9.16,2.54,0xd78f32]],32,M.light,true,false);
    for(const s of both){
      const shape=[[4.92,13.91,.73],[6.43,14.55,.62],[8.18,15.77,.52],
        [10.26,18.06,.53],[11.69,20.56,.63],[12.19,22.64,.77],[12.03,24.38,.83],
        [11.11,25.64,.79],[9.86,26.01,.71],[8.77,25.69,.55],[8.39,24.84,.46],
        [8.75,24.11,.36],[9.61,24.13,.23],[9.71,24.68,.105]];
      pipe(m,shape.map(([x,y,r])=>[x*s,y,0,r]),gold,M.metal,11);
      for(const z of both)
        pipe(m,shape.map(([x,y,r])=>[x*s,y,.935*r*z,.162*r]),0xe29b3f,M.light,5);
      pipe(m,[[7.32*s,21.08,0,.74],[8.71*s,21.15,0,.55],[10.66*s,22.03,0,.33],
        [12.26*s,23.89,0,.51]],honey,M.metal,8);
      for(let i=0;i<5;i++){
        const a=m.at(0,0,0,s*(i*.24+.94));
        pipe(a,[[0,12.41,3.92,.13],[0,13.44,5.09,.22],[0,14.73,6.02,.18],
          [0,16.46,6.86,.13],[0,18.66,7.29,.032]],shine,M.metal,5);
      }
    }
    for(const s of both){
      const a=m.at(0,18.04,0,s<0?PI:0);
      a.rod([0,0,5.33],[0,0,7.69],3.02,3.22,honey,M.metal,24,true);
      a.rod([0,0,7.61],[0,0,7.94],3.19,2.94,gilt,M.metal,24,true);
      a.rod([0,0,7.88],[0,0,8.09],2.65,2.74,blue,M.paint,24,true);
      for(let j=0;j<20;j++){
        const x=2.93*cos(j*TAU/20),y=2.93*sin(j*TAU/20);
        a.rod([x,y,7.86],[x,y,8.02],.086,.072,0xffcb66,M.light,5,true);
      }
      const point=j=>{
        const r=j%2?1.12:2.38,v=j*PI/5;
        return [r*sin(v),r*cos(v),8.16];
      };
      for(let i=0;i<10;i++){
        const p=point(i),b=point(i+1);
        a.tri(p,[0,0,8.96],b,i%2?gold:shine,M.metal);
        a.quad(p,b,[b[0],b[1],8.06],[p[0],p[1],8.06],honey,M.metal);
      }
      for(const side of both){
        const curve=t=>[side*(1.71+3.46*sin(t*1.34)),-3.9+6.84*t,5.12+1.12*cos((t-.44)*4)];
        pipe(a,array(10,i=>[...curve(i/9),.088]),honey,M.metal,5);
        for(let i=0;i<8;i++){
          const [x,y,z]=curve(i/8),p=[x,y,z];
          for(const j of both){
            const f=[x+side*(j*.62+.61-i*.084),y+.92-.24*j,z+.12];
            const mid=[(x+f[0])*.5,(y+f[1])*.5,z+.27];
            for(const l of both){
              const d=[mid[0]+l*.25,mid[1]-.14*l*j,mid[2]-.16];
              a.tri(p,mid,d,gold,M.metal);a.tri(d,mid,f,l>0?shine:gold,M.metal);
            }
          }
        }
      }
    }
  }

  function lampBank(m,height,n=5) {
    m.turn([[0,.77,0x364465],[1.34,.73,chrome],[1.52,.46,ink],[height-.94,.18,0xb6bcc4]],8,M.metal);
    const f=m.at(0,height,0);
    f.box(0,0,0,.81*n+.35,2.71,.48,ink,M.metal);
    for(const s of both){
      f.rod([0,-3.57,0],[s*n*.34,-1.19,0],.09,.12,chrome,M.metal);
      f.box(0,1.31*s,.13,.81*n+.51,.143,.48,chrome,M.metal);
    }
    for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){
      const x=(i-(n-1)*.5)*.81,y=.811*j;
      f.rod([x,y,.18],[x,y-.09,.57],.31,.397,chrome,M.metal,7);
      f.rod([x,y-.09,.57],[x,y-.112,.62],.35,.347,j%2?0xffebb5:0xb3edff,M.light,7,true);
    }
  }

  function fan(m,q,team,wave) {
    const skin=[0xe6a375,0xc38963,0x84523b,0xf7bf90][Math.floor(q(0,4))];
    const c=q()<.69?team:shirts[Math.floor(q(0,shirts.length))];
    const h=q(.72,.96),hair=q()<.43?0x5b3931:ink;
    m.turn([[.22,.171,ink],[h,.264,c],[h+.119,.108,c]],4,M.fabric);
    m.turn([[h+.058,.104,skin],[h+.285,.17,skin],[h+.421,.104,hair]],4,M.matte);
    for(const s of both){
      m.rod([s*.09,.36,0],[s*.136,.27,.39],.083,.076,ink,M.fabric,3);
      if(wave)m.rod([s*.194,h,0],[s*.343,h+q(.38,.67),.23],.062,.044,skin,M.matte,3);
    }
  }

  // A horseshoe in plan leaves a wide apron in front of the trophy.
  // Risers, the outer arcade and the membrane share the same bay boundaries.
  function bowl(m,q) {
    const bays=14,step=4.31/bays;
    const at=(a,r,y)=>[sin(a)*r,y,-cos(a)*r];
    const arc=(a,b,r,y,h,c,mat)=>m.quad(at(a,r,y),at(b,r,y),at(b,r,y+h),at(a,r,y+h),c,mat);
    const band=(a,b,r,d,y,c,mat)=>m.quad(at(a,r,y),at(b,r,y),at(b,d,y),at(a,d,y),c,mat);
    const canopy=(a,r,sag)=>at(a,r,9.53+1.49*cos(a*3.11)+.34*(r-11.9)-sag);
    for(let i=0;i<bays;i++){
      const a=(i-bays*.5)*step,b=a+step;
      const team=(i>>1)%2?blue:red;
      arc(b,a,17.35,0,6.94,0x617689,ashlar);
      arc(a,b,11.31,0,1.34,0x193864,M.paint);
      arc(a,b,11.27,.33,.23,i%2?0xffe6b3:0x40b8fc,M.light);
      band(a,b,11.29,11.66,1.34,ivory,M.paint);
      for(let row=0;row<6;row++){
        const r=11.66+.951*row,y=1.34+.698*row;
        arc(a,b,r,y,.698,team,M.paint);
        band(a,b,r,r+.951,y+.698,0x969da4,ashlar);
        for(let j=0;j<4;j++){
          const u=a+step*(j+.5)/4;
          const f=m.at(...at(u,r+.44,y+.698),-u);
          if((i*4+j)%9===0){
            f.box(0,.176,.262,.67,.342,.427,0xb8c1ce,M.paint);
          }else if(q()<.864)fan(f,q,team,q()<.292);
          else f.box(0,.32,-.02,.54,.27,.45,team,M.paint);
        }
      }
      band(a,b,17.35,17.86,5.53,ink,M.metal);
      const center=(a+b)/2;
      const outer=m.at(...at(center,17.05,0),-center+PI);
      outer.box(0,3.14,.33,4.31,3.54,.12,0x253d55,M.glass);
      for(let l=-2;l<=2;l++)outer.box(.818*l,3.18,.54,.087,3.89,.133,chrome,M.metal);
      outer.box(0,5.64,.48,4.7,.19,.52,ivory,M.metal);
      for(let l=0;l<4;l++){
        const u=a+step*l/4,v=u+step/4;
        const roof=(index,r)=>canopy(index? v:u,r,.66*sin(PI*(l+index)/4));
        for(const [r,d] of [[10.58,12.73],[12.73,17.77]]){
          const p=roof(0,r),e=roof(1,r),f=roof(1,d),g=roof(0,d);
          m.quad(p,e,f,g,r>12?ivory:team,M.fabric);
          if(r<12)m.quad([p[0],p[1]-.34,p[2]],[e[0],e[1]-.34,e[2]],e,p,ivory,M.paint);
        }
      }
      for(const edge of i===0?[a,b]:[b]){
        const root=at(edge,17.37,0),tip=canopy(edge,17.77,0);
        m.rod(root,tip,.276,.197,chrome,M.metal);
        m.rod(at(edge,17.37,6.76),canopy(edge,13.03,0),.149,.093,chrome,M.metal);
        m.rod(tip,canopy(edge,10.58,0),.146,.092,ivory,M.metal,6,true);
        if(i%3===0)flag(m.at(...tip,-edge),2.52,1.68,[team,ivory,team]);
      }
    }
    for(const s of both){
      const a=step*bays*.5*s;
      m.quad(at(a,11.31,0),at(a,17.35,0),at(a,17.35,5.63),at(a,11.31,1.34),ivory,ashlar);
      m.rod(at(a,11.25,1.69),at(a,17.33,6.18),.13,.13,red,M.metal);
    }
  }

  // Three pruning patterns along the park avenues: terraced cones,
  // spherical standards and a spiral of green over a dark cypress core.
  function topiary(m,q,h,type=0) {
    const leaf=q()>.41?0x4c8837:0x327145;
    m.rod([0,-.34,0],[0,.66*h,0],.22,.093,0x714832,M.wood,5);
    const w=Math.min(1.79,h*.28);
    if(type===2){
      m.turn([[h*.19,w*.81,0x20482f],[h*.97,w*.099,leaf]],8,50);
      const points=array(17,i=>{
        const t=i/16,r=w*(.73-.615*t),a=t*TAU*1.95;
        return [r*cos(a),h*(.25+.71*t),r*sin(a),w*(.368-.16*t),tint(leaf,1.56-.34*cos(a))];
      });
      pipe(m,points,leaf,50,5);
    }else{
      const ball=type===1;
      for(let j=0;j<(ball?2:3);j++){
        const r=w*(ball?1-j*.293:1-j*.262),y=ball?.24+j*.412:.19+j*.244;
        const h1=ball?.221:.151,base=y*h,c=tint(leaf,.92+j*.187);
        const row=(t,k,b)=>[base+t*h*h1,r*k,tint(c,b)];
        m.turn([row(0,.27,.54),row(.27,.96,.78),row(.86,1,.93),
          row(1.44,ball?.82:.61,1.1),row(1.76,ball?.48:.31,1.24),
          row(1.94,.11,1.3)],7,50);
      }
    }
    const pot=Math.min(1.17,w*.76);
    m.turn([[-.024,pot*.89,0x99744f],[.41,pot,0xd99061],[.57,pot*1.03,0xffd69a],
      [.62,pot*.93,0x735145]],7,ashlar,false);
  }

  function apron(m,half,length,y,z) {
    const p=(x,d)=>[x,y,z+d];
    for(let i=-1;i<=1;i++){
      const left=i===-1?-half-.31:i===0?-half:half,right=i===-1?-half:i===0?half:half+.31;
      m.quad(p(left,0),p(left,length),p(right,length),p(right,0),i===0?red:ivory,M.fabric);
    }
    for(const s of both)for(let j=0;j<5;j++){
      const x=s*(half+.64),v=z+j*length*.25;
      m.rod([x,y,v],[x,y+1.12,v],.068,.056,chrome,M.metal,5,true);
      if(!j)continue;
      m.rod([x,y+.98,v],[x,y+.73,v-length*.125],.063,.054,gold,M.fabric,4);
      m.rod([x,y+.73,v-length*.125],[x,y+.98,v-length*.25],.055,.063,gold,M.fabric,4);
    }
  }

  function camera(m,world) {
    m.turn([[0,1.06,ink],[.56,1.16,chrome],[1.24,.42,blue],[4.27,.25,ink],[4.41,.63,chrome]],9,M.metal);
    const a=world.move(m.at(0,4.52,0),t=>[0,0,0,-.11+.23*sin(t*.4),0,.26+.16*cos(.77*t)]);
    for(const s of both){
      a.rod([-1.85,0,s*.269],[5.41,0,s*.269],.16,.078,ink,M.metal);
      a.rod([0,.98,0],[5.26,0,s*.269],.067,.051,chrome,M.metal);
      a.rod([-1.85,0,s*.269],[0,.98,0],.111,.079,chrome,M.metal);
    }
    for(let i=-1;i<6;i++)a.box(i,0,0,.104,.11,.63,chrome,M.metal);
    a.box(-1.65,-.31,0,1.16,.93,1.07,0x273b4e,M.metal);
    a.box(5.34,-.31,0,.41,.69,.43,ink,M.metal);
    a.box(5.34,-1.06,0,.95,.81,1.43,0x2d3e53,M.metal);
    a.rod([5.34,-1.06,.59],[5.34,-1.06,1.32],.36,.51,ink,M.metal,10,true);
    a.rod([5.34,-1.06,1.3],[5.34,-1.06,1.38],.416,.41,0x255e95,M.glass,10,true);
    a.box(5.34,-.53,.61,.18,.21,.23,red,M.light);
  }

  function stadium(m,q,world) {
    const park=bank(m,q,world,21.79,21.71,2.13,true,.58);
    park.turn([[-1.59,17.74,0x9ea0a2],[.21,17.66,0xe6d5bd]],40,ashlar);
    const a=park.at(0,.21,0);
    bowl(a,q);
    trophy(a);
    apron(a,2.51,10.32,.031,6.42);
    for(const s of both){
      lampBank(a.at(s*16.27,0,2.43,-s*.44),18.42+s*.54);
      topiary(a.at(s*4.74,0,13.21),q,4.13,0);
      walk(a.at(s*6.57,0,9.37),q,3,4.46);
    }
    camera(a.at(8.81,0,12.53),world);
    chequers(a.at(-8.33,0,11.84,-.25),8.65,4.86);
  }

  function raceClock(m,q,world) {
    const a=m.at(0,0,-1.36);
    a.turn([[0,4.16,0x3e516b],[.69,4.46,chrome],[1.33,3.54,blue],
      [5.89,2.14,ink],[6.08,.94,chrome],[8.29,.75,0x345181]],10,M.metal,false);
    for(const s of both){
      const f=a.at(3.21*s,0,0);
      f.rod([0,.44,0],[-.34*s,11.42,0],.27,.146,chrome,M.metal);
      f.rod([0,.44,0],[-2.15*s,7.77,0],.17,.23,ivory,M.metal);
    }
    const dial=a.at(0,10.2,0);
    dial.rod([0,0,-.92],[0,0,.9],4.12,4.13,blue,M.paint,24,true);
    for(const s of both){
      const b=dial.at(0,0,0,s<0?PI:0);
      b.rod([0,0,.91],[0,0,1.24],4,3.91,chrome,M.metal,24,true);
      b.rod([0,0,1.22],[0,0,1.33],3.72,3.69,ivory,M.paint,24,true);
      for(let j=0;j<24;j++){
        const e=j*TAU/24,r=j%2?3.23:2.96;
        b.rod([r*cos(e),r*sin(e),1.37],[3.52*cos(e),3.52*sin(e),1.37],.083,.077,ink,M.metal,4);
      }
      for(let j=0;j<4;j++){
        const u=j*PI*.5;
        relief(b.at(2.42*sin(u)+.085,2.42*cos(u)-.284,1.338),["12","3","6","9"][j],.57,ink,M.paint);
      }
      const minute=world.move(b.at(0,0,1.48),t=>[0,0,0,0,0,-t*TAU/3600]);
      minute.rod([0,-.32,0],[0,2.23,0],.118,.063,blue,M.metal,6,true);
      const arm=world.move(b.at(0,0,1.72),t=>[0,0,0,0,0,-t*TAU/60]);
      arm.rod([0,-.47,0],[0,3.27,0],.148,.051,red,M.paint,6,true);
      b.rod([0,0,1.37],[0,0,1.91],.31,.27,ink,M.metal,7,true);
    }
    a.box(0,3.59,2.81,8.64,2.66,.53,ink,M.metal);
    relief(a.at(.26,2.86,3.09),"LAP",1.58,gold,M.light,1.43);
    for(const s of both)seat(m.at(s*4.44,0,5.62));
    walk(m.at(0,0,7.21),q,4,10.32);
  }

  function ceremony(m,q) {
    m.box(0,.44,0,15,.88,7.45,0x3a5167,ashlar);
    m.box(0,.86,0,15.31,.19,7.49,ivory,M.paint);
    stairs(m.at(0,0,5.84),5.24,.96,2.12);
    for(let j=-1;j<=1;j++){
      const f=m.at(j*3.77,.94,0),rise=j<0?1.14:j>0?.67:1.72;
      f.box(0,rise/2,.67,3.7,rise,2.87,j?blue:red,M.paint);
      f.box(0,rise,.67,3.67,.132,2.92,ivory,M.paint);
      adult(f.at(0,rise+.079,.65),1.79,j<0?ivory:j>0?red:blue,ink);
      const c=j<0?sky:j>0?red:gold;
      flag(f.at(-1.56,0,-2.16),9.23+rise*2,3.21,[c,ivory,blue]);
      f.rod([0,rise+1.49,.95],[0,rise+1.49,1.07],.106,.102,c,M.metal,6,true);
    }
    for(const s of both){
      lampBank(m.at(s*6.69,.95,-2.03,-s*.31),8.1,3);
      walk(m.at(s*4.57,0,6.5,PI),q,4,4.81);
    }
  }

  function pavilion(m,q) {
    const a=m.at(-.6,0,-2.25,.12);
    a.box(0,1.66,0,14.61,3.32,6.64,0xd8d2ba,ashlar);
    for(let j=-5;j<=5;j++){
      face(a,j*1.25,1.59,3.34,1.17,2.99,0x285983,51);
      a.box(j*1.25+.596,1.61,3.45,.083,3.14,.28,ivory,M.metal);
    }
    a.box(0,3.37,0,15.42,.34,7.93,blue,M.paint);
    const roof=(u,v)=>[u*7.68,6.61+3.47*u*v+2.01*u*u+.48*v*v,v*4.33];
    for(let i=0;i<8;i++){
      const u=i*.25-1,b=u+.25;
      for(let j=0;j<6;j++){
        const v=j/3-1,p=v+1/3;
        a.quad(roof(u,v),roof(u,p),roof(b,p),roof(b,v),i%4?ivory:0x74ade4,M.fabric);
        if(!j||i%4===0)a.rod(roof(u,v),roof(u,p),.068,.069,chrome,M.metal,4);
      }
      for(const s of both){
        a.rod(roof(u,s),roof(b,s),.12,.12,red,M.paint);
        a.box(u*7.3,4.08,3.81,.067,1.27,.09,chrome,M.metal);
      }
    }
    for(const s of both)for(const t of both)a.rod([s*7.14,3.34,t*3.41],roof(s,t),.21,.119,chrome,M.metal);
    a.box(0,4.66,3.81,14.75,.081,.11,chrome,M.metal);
    walk(a.at(0,3.57,2.11),q,6,12.36);
    for(const s of both)umbrella(m.at(s*5.03,0,5.17),s>0?sky:red);
    seat(m.at(0,0,4.32));
    walk(m.at(0,0,7.43),q,4,10.49);
  }

  function avenue(m,q) {
    for(const s of both){
      const a=m.at(s*5.57,0,-1.38);
      a.turn([[0,1.51,ink],[.62,1.62,chrome],[.94,1.12,ivory],[6.91,.73,0xf6d9a2],
        [7.56,1.09,ivory],[7.89,1.17,blue]],9,ashlar,false);
      for(const z of both)pipe(m,array(11,i=>{
        const a=i*PI/20;
        return [s*5.56*cos(a),7.68+5.23*sin(a),-1.38+z*.66,.32];
      }),z>0?ivory:blue,M.metal,6);
      for(let j=0;j<5;j++){
        const a=j*PI/10;
        m.rod([s*5.56*cos(a),7.68+5.23*sin(a),-2.1],
          [s*5.56*cos(a),7.68+5.23*sin(a),-.66],.134,.132,gold,M.metal,5);
      }
      topiary(m.at(s*4.91,0,5.48),q,5.17,1);
      blooms(m.at(s*4.81,0,7.06),q,1.33,red,23);
    }
    m.box(0,8.56,-1.34,10.3,2.11,1.51,blue,M.paint);
    relief(m.at(.23,7.94,-.54),"FINAL",1.26,ivory,M.light,1.13);
    apron(m,1.86,15.44,.032,-7.72);
    walk(m.at(0,0,2.97),q,2,2.16);
  }

  function fountain(m,q,world) {
    const a=m.at(0,0,-1.2);
    a.turn([[0,6.3,0x886e55],[.51,6.49,0xa08c7e],[1.1,6.51,0xefdfca],
      [1.32,6.22,0xfff0d7],[1.32,5.71,ivory],[1.11,5.51,sky]],24,ashlar,false,false);
    a.turn([[.97,5.52,sky],[1.15,5.55,0x3faacc]],24,M.glass);
    a.turn([[1.03,1.65,0x9e8e75],[2.12,.89,ivory],[4.91,.56,chrome],[5.72,1.48,ivory],
      [6.11,2.59,0xffd383],[6.37,2.56,ivory]],14,ashlar);
    radial(a,8,b=>{
      const jet=u=>[0,6.32+u*1.97-u*u*7.14,2.34+2.23*u];
      for(let j=0;j<6;j++)b.rod(jet(j/6),jet((j+1)/6),.077,.104,0xb5eaff,M.glass,4);
    });
    const jet=world.move(a.at(0,6.36,0),t=>[0,0,0,t*.73]);
    radial(jet,6,b=>{
      const p=u=>[.65*u,13.43*u*(1-u),.15+1.72*u];
      for(let j=0;j<6;j++)b.rod(p(j/6),p((j+1)/6),.096,.083,0xc0f7ff,M.glass,5);
    });
    for(const s of both)seat(m.at(5.39*s,0,5.36,-s*.4));
    walk(m.at(0,0,7.36),q,5,9.82);
  }

  function parkland(m,q,i,world) {
    const a=bank(m,q,world,15.63,[12.78,12.04,12.77,14.01,12.92][i],1.96,true,i*.95);
    for(const s of both){
      topiary(a.at(s*9.38,0,1.42),q,9.46+s*.53,i%3);
      topiary(a.at(s*7.2,0,-5.41),q,7.62-s*.51,(i+2)%3);
      if(i!==3)blooms(a.at(s*8.14,0,4.63),q,.99,i%2?ivory:red,15);
    }
    [raceClock,ceremony,pavilion,avenue,fountain][i](a,q,world);
  }

  atlas.add("stadium",{main:stadium,shore:parkland,emblem:chequers,barrier:podium,view:{distance:59,x:1.4}});
})();
