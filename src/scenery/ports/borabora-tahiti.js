(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,both,face,ledge,crown,adult,relief,arch,ashlar,stucco,turf}=k.shore;
  const {sin,cos,abs,PI}=Math;
  const heart=0x5c3122,bark=0x75412b,koa=0xab5e32,cane=0xd49b53,fibre=0xecc57e;
  const ivory=0xfff1cc,white=0xfffcf4,gold=0xffb620,scarlet=0xe32a1e,coral=0xf55846;
  const lagoon=0x18b6b5,jade=0x167167,night=0x152635,soot=0x291e23,basalt=0x494352;
  const leaf=0x377f38,lime=0x8cb731,sand=0xffe6b2;
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*TAU/n,i));
  const bar=(m,a,b,r,c,mat=M.wood,n=6)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c)=>bar(m,[x,y,z],[x,h,z],r,c);
  function seed(m,x,y,z,w,h,d,c,mat=M.wood,n=7){
    const row=(v,r,b)=>[y+h*v,w*r,tint(c,b),x,z,d/w];
    m.turn([row(-1,.16,.62),row(-.56,.84,.83),row(.27,1,1),row(.79,.71,1.08),
      row(1,.17,1.13)],n,mat);
  }

  // Windward ridges of the motu curve back around a patch of still water.
  // Bright coral sand on Bora Bora, fines from eroded lava on Tahiti.
  function beach(m,q,world,w,d,h,bend,black=false){
    const wet=black?0x322d3b:0xbd956d,dry=black?0x706566:sand,n=w>15?40:23;
    const phase=q(0,TAU);
    const rim=loop(n,a=>[cos(a),sin(a),.04*sin(3*a+phase)+.025*cos(5*a)+q(-.02,.024),
      q(.82,1.14),q(-.08,.09)]);
    const row=(r,y,c,f=1)=>rim.map(([x,z,b,g,v])=>{
      const u=x*(r+f*b),X=u*w,Z=(z*(r+f*b)+bend*u*u)*d;
      const s=w>20?Math.min(1,20.44/Math.hypot(X,Z)):1;
      return [X*s,y+v*f*h,Z*s,tint(c,g)];
    });
    const tide=row(.92,.03,wet),berm=row(.71,h,dry,0);
    m.skin([row(.907,-3.3,0x423b39),tide,row(.883,h*.16,wet),row(.85,h*.24,dry),berm],M.sand);
    m.cap(berm,[0,h,0,dry],M.sand);
    // Keep foam close to the crescent, clear of the lagoon under the piers.
    for(let i=0;i<n;i+=3){
      const [x,,z]=tide[i];
      world.circle(m.at(x*.88,0,.84*z),Math.min(w*.16,d*.32));
      const b=m.at(x*.957,-.12,z*.939,Math.atan2(x,z)+q(-.3,.3));
      const r=q(.41,1.12),c=tint(black?basalt:0xd9bc98,q(.77,1.12));
      b.turn([[-1,r,wet],[r*.5,r,c,.07,0,.7],[r*.94,.62*r,tint(c,1.3),.2,0,.57]],5,M.rock,false);
    }
    return m.at(0,h,0);
  }

  // Coconut fronds carry pairs of folded leaflets along a bent midrib.
  function palm(m,q,h,lean,lush=false){
    const w=h*.022;
    const curve=t=>lean*t*(1.72-.72*t);
    const shaft=[[-.63,w*1.7,heart]];
    for(let i=0;i<=8;i++){
      const t=i/8,r=w*(1.12-.43*t),c=mix(0x65443a,0xb4976b,t);
      shaft.push([h*t,r,c,curve(t)]);
      if(i<8)shaft.push([h*(t+.018),r*1.07,tint(c,.73),curve(t+.018)]);
    }
    m.turn(shaft,6,M.wood);
    const top=m.at(lean,h,0);
    for(let i=0;i<(lush?14:10);i++){
      const f=top.at(0,-.023*i,0,2.4*i+q(-.17,.17)),t=i/(lush?13:9);
      const L=h*(.254+.119*sin(PI*t))*q(.91,1.09),C=tint(mix(lime,0x216d35,t),q(.84,1.17));
      const spine=(s,l)=>[l+.1*L*s*s,L*((1.33-1.11*t)*s-.92*s*s)-abs(l)*.43,L*s];
      const n=lush?8:5;
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n;
        for(const s of both){
          const c=tint(C,q(.9,1.08)*(s<0?.85:1.04)),W=s*L*(.013+.109*sin(PI*b));
          const p=spine(a,0),r=spine(b,0),u=spine(a+.078,W),v=spine(b+q(.02,.08),W*.83);
          if(s>0)f.quad(p,r,v,u,c,50);
          else f.quad(r,p,u,v,c,50);
        }
      }
    }
    if(lush)for(let i=0;i<5;i++)
      seed(top,.34*cos(2.4*i),-.26-i*.09,.34*sin(2.4*i),.19,.25,.19,i%2?0xa9a43c:0x958535,M.leaf,5);
  }

  // An eroded basalt remnant with vertical fluting. The lower apron is
  // densely vegetated, with a much sparser growth on the cliff shoulders.
  function peak(m,q,w,h,d,lean,n){
    const cuts=loop(n,(a,i)=>[cos(a),sin(a),i%2?q(.73,.92):q(.94,1.08),q(-.084,.078),q(.79,1.16)]);
    const row=(t,r,c,noise)=>cuts.map(([x,z,rib,v,g])=>{
      const s=r*rib*q(.92,1.06);
      return [x*w*s+lean*t,h*(t+v*noise),z*d*s,tint(c,g)];
    });
    const shoulder=row(.51,.542,0x446848,.93);
    const summit=row(.956,.287,0x367342,.51);
    m.skin([row(-.09,1,0x213d32,.26),row(.15,.923,0x447737,1),
      row(.31,.721,0x679633,.86),shoulder],turf,false);
    const ledge=row(.59,.53,0x46534a,.73),face=row(.77,.414,0x474853,1);
    m.skin([shoulder,ledge,face,row(.87,.341,0x65665e,.82),summit],M.rock,false);
    m.cap(summit,[lean*.94,h,0,0x779737],turf);
    // Narrow mats of vegetation survive on the upper ledges of Otemanu.
    if(n>=24){
      const growth=k.stream(71217);
      for(const ring of [face,summit])for(let i=1;i<n;i+=n>24?3:4){
        const [x,y,z]=ring[i];
        crown(m,growth,x,y,z,growth(.67,1.08),growth(.73,1.16),ring===face?0x3e7925:0x619635,5);
      }
    }
    for(let i=1;i<n;i+=3){
      const [x,y,z]=shoulder[i];
      const f=m.at(x*.89,y*.71,z*.9,i*2.39);
      const r=w*q(.055,.108),b=q(.67,1.2);
      f.turn([[-h*.1,r*2.04,0x394135],[h*.08,r*1.41,0x376935],
        [h*.22*b,r,0x54853d],[h*.264*b,r*.55,0x809546]],5,turf,false);
    }
  }

  // Each trumpet has a shaded inner wall, calcified rim, and a mouth
  // tilted off axis. Satellite cups branch just below the main colony.
  function colony(m,q,h,n){
    const rose=[0xff6072,0xf55082,0xed7764,0xff8a97];
    for(let j=0;j<n;j++){
      const a=j*2.399+q(-.2,.2),f=m.at(0,0,0,a);
      const u=Math.sqrt(j/n),H=h*(1-.53*u)*q(.84,1.13),R=h*q(.091,.141),l=u*h*.402;
      const c=rose[j%4],tilt=q(-.21,.26);
      const rib=loop(8,t=>[cos(t),sin(t),q(.91,1.09),q(-.09,.1)]);
      const row=(t,w,color,fall=0)=>rib.map(([x,z,r,v])=>[
        R*r*w*x,H*t+fall*R*((tilt*x+.22*z)+v),R*r*w*z+l*(.44+.56*t*t),
        tint(color,.96+v)]);
      const rim=row(1,.82,0xffcab9,1);
      f.skin([row(-.27,1.08,0x583346),row(.24,.74,0xc14361),row(.67,1.17,c),
        row(.88,1.24,c),row(.987,1.04,0xffb3a5,1),rim,row(.94,.68,c,1),
        row(.72,.5,0x691d46)],M.rock);
      f.cap(row(.72,.5,0x691d46),[0,H*.69,l*.74,0x481737],M.rock);
      if(j<2)for(let i=0;i<8;i+=2){
        const [x,y,z]=rim[i];
        f.rod([x,y-.35*R,z],[x*1.31,y+R*.37,z+(z-l)*.32],R*.123,R*.062,ivory,M.rock,4,true);
      }
    }
  }

  // Overlapping armoured plates are set into a continuous domed shell.
  // Lift the dorsal view into the starting arch or turn it face-up at sea.
  function honu(m,size,upright=false){
    const map=([x,y,z,c])=>upright?[-x*size,(z+4.22)*size,y*size,c]:[x*size,y*size,z*size,c];
    const mat=M.paint,n=upright?18:12;
    const shell=(r,y,c)=>loop(n,a=>map([r*2.84*cos(a)*(1+.11*sin(a)),y,r*3.47*sin(a),c]));
    const crown=shell(.25,1.46,0x6a9637);
    m.skin([shell(.28,-.45,0xfece72),shell(.88,-.25,0xffe7a5),shell(1,.09,0x978035),
      shell(.96,.24,0xf3cb60),shell(.86,.64,0x225341),shell(.63,1.14,0x254532),crown],mat);
    m.cap(crown,map([0,1.52,0,0x254532]),mat);
    const plate=(x,z,b,c)=>{
      const p=(u,v,l)=>map([u*2.84*(1+.11*v),1.543-1.144*(u*u+v*v)+l,3.47*v,c]);
      const row=t=>loop(6,a=>p(x+b*.85*cos(a+PI/6),z+b*sin(a+PI/6),t));
      const rim=row(.054);
      m.skin([row(-.135),rim],mat,false);
      m.cap(rim,p(x,z,.129),mat);
    };
    plate(0,0,.302,0x92b631);
    for(const s of both){
      plate(0,.52*s,.27,0x5c9d49);
      plate(s*.506,0,.284,0x348b57);
      for(const v of both)plate(s*.437,.438*v,.233,0x79a935);
      const fin=(back)=>{
        const form=back?[[1.24,-1.89,.59],[2.43,-2.61,.64],[2.72,-3.62,.45],[2.41,-4.04,.07]]:
          [[1.94,1.16,.63],[3.58,2.19,.9],[4.92,1.6,.72],[5.87,.49,.43],[6.06,-.88,.063]];
        const rows=form.map(([x,z,w],i)=>loop(6,t=>map([s*(x+w*cos(t)*.67),
          .29*w*sin(t)-i*.048,z+w*cos(t),i===2?0xaac755:0x338458])));
        m.skin(rows,mat);
      };
      fin(false);fin(true);
    }
    const ball=(x,y,z,w,h,d,c)=>{
      const row=(t,r)=>loop(7,a=>map([x+w*r*cos(a),y+t*h,z+d*r*sin(a),c]));
      const end=row(1,.23);
      m.skin([row(-1,.37),row(-.32,1),row(.41,.97),end],mat);
      m.cap(end,map([x,y+1.1*h,z,c]),mat);
    };
    ball(0,.12,3.79,.93,.71,1.35,0x68a338);
    for(const s of both){
      ball(.61*s,.56,4.16,.257,.16,.29,ivory);
      ball(.61*s,.663,4.18,.175,.1,.196,night);
    }
  }

  // Folded pandanus courses overlap as the roof steepens. A rounded hip
  // runs up to the narrow bound ridge. Frayed ends hang below the eaves.
  function thatch(m,q,w,d,h,c,n,layers){
    const R=w*.27;
    const curve=x=>Math.sign(x)*abs(x)**.63;
    const edge=loop(n,(a,i)=>[curve(cos(a)),curve(sin(a)),q(.964,1.023),
      q(.82,1.12),q(-.117,.131),i%2]);
    const row=(t,b,p)=>edge.map(([u,v,f,g,y,k])=>{
      const r=(1-t)*(1-t*.27)+b;
      return [u*((w-R)*r*f+R),h*t+(y-.078*k)*r,v*d*r*f,tint(c,g*p)];
    });
    const rim=row(0,0,.91),under=row(-.026,-.114,.43);
    m.skin([under,rim],M.wood,false);
    m.cap(under,[0,.09,0,heart],M.wood,true);
    let last=rim;
    for(let i=1;i<=layers;i++){
      const t=i/layers*.957;
      const seam=row(t,.009,.73+.27*t),apron=row(t-.012,i===layers?.007:.046,.99);
      m.skin([last,seam,apron],M.fabric,false);
      // Separate paired strips on the visible courses. Alternate their
      // direction without relying on a grain map or changing the site seed.
      if(n>24)for(let j=0;j<n/2;j++){
        const P=(r,t)=>{
          const a=r[j],b=r[j+1];
          return [1.01*(a[0]+t*(b[0]-a[0])),a[1]+t*(b[1]-a[1])+.026,1.01*(a[2]+t*(b[2]-a[2]))];
        };
        const s=(i+j)%2?.14:-.14;
        m.quad(P(last,.29-s),P(seam,.29+s),P(seam,.57+s),P(last,.57-s),
          tint(c,.63+.24*cos(1.7*i+2.49*j)),M.fabric);
        m.tri(P(last,.69),P(seam,.76),P(last,.88),fibre,M.fabric);
      }
      last=apron;
    }
    m.cap(last,[0,h,0,cane],M.wood);
    bar(m,[-R-.18,h,0],[R+.18,h,0],.21,bark,M.wood,8);
    for(const s of both){
      m.rod([R*s,h-.29,0],[(R+.26)*s,h+.55,0],.158,.098,heart,M.wood,7,true);
      bar(m,[s*(R-.21),h,0],[s*(R-.08),h,0],.227,fibre,M.fabric);
    }
    for(let i=0;i<n;i++){
      const a=rim[i],b=rim[(i+1)%n],l=layers>3?4:2;
      const point=(t,y,r)=>[(a[0]*(1-t)+b[0]*t)*r,a[1]+(b[1]-a[1])*t+y,(a[2]*(1-t)+b[2]*t)*r];
      for(let j=0;j<l;j++){
        m.tri(point(j/l,.083,.987),point((j+1)/l,.083,.987),
          point((j+.56)/l,q(-.47,-.17),q(1,1.028)),tint(c,q(.54,1.13)),M.wood);
      }
    }
  }

  function deck(m,world,w,d,y){
    m.box(0,y-.21,0,w,.36,d,heart,M.wood);
    const n=Math.ceil(w/.28);
    for(let i=0;i<n;i++){
      const x=w*(i/n-.5),r=x+w/n-.014;
      m.quad([x,y,d/2],[r,y,d/2],[r,y,-d/2],[x,y,-d/2],tint(cane,.96+.12*sin(2.4*i)),M.wood);
    }
    for(const s of both){
      m.box(0,y-.12,d*.5*s,w,.21,.19,cane,M.wood);
      m.box(.5*w*s,y-.12,0,.19,.21,d,koa,M.wood);
    }
    for(const z of [-.42,0,.42])for(const x of [-.425,0,.425]){
      const f=m.at(x*w,0,z*d);
      f.turn([[-2,.276,0x35312d],[.37,.271,0x43332a],[.49,.25,heart],
        [y-.22,.217,bark]],8,M.wood,true,false);
      post(f,0,0,y-.77,y-.62,.24,cane);
      if(z)world.circle(f,.39);
      if(x)bar(f,[0,.03,0],[-x*w*.68,y-.34,0],.117,bark);
    }
  }

  function rail(m,w,n){
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5);
      m.box(x,.57,0,.157,1.14,.158,heart,M.wood);
      m.box(x,.88,0,.174,.159,.178,fibre,M.fabric);
      if(j){
        const c=w/n;
        bar(m,[x-c,.76,0],[x-.5*c,.47,0],.042,ivory,M.fabric,4);
        bar(m,[x-.5*c,.47,0],[x,.76,0],.042,ivory,M.fabric,4);
      }
    }
    m.box(0,1.07,0,w+.18,.135,.188,koa,M.wood);
  }

  function dormer(m,w,h,c){
    m.tri([-w,0,0],[w,0,0],[0,h,0],heart,M.wood);
    for(let i=1;i<9;i++){
      const t=i/10;
      ledge(m,0,h*t,.007,2*w*(1-t),.06*h,.124,i%2?cane:fibre,M.wood);
    }
    for(const s of both){
      const a=[0,h,.18],b=[1.11*w*s,-.17,.18];
      bar(m,a,b,.177,bark);
      bar(m,[0,h,.35],[w*s,0,.35],.085,ivory);
      m.quad([0,h-.53,-2.36],[s*w,-.08,-1.69],b,a,c,M.wood);
    }
    m.box(0,0,.11,w*2.15,.22,.33,bark,M.wood);
    // Broad plaited bands are still visible between the two rafters.
    for(let i=-3;i<=3;i++){
      const x=w*i*.208;
      const t=(1-abs(i)*.208)*h;
      m.tri([x, t*.87,.179],[x-w*.098,t*.67,.179],[x,t*.36,.179],cane,M.fabric);
      m.tri([x, t*.87,.179],[x+w*.098,t*.67,.179],[x,t*.36,.179],ivory,M.fabric);
    }
  }

  function lantern(m){
    post(m,0,0,-.669,0,.047,heart);
    m.turn([[-1.46,.11,heart],[-1.29,.251,gold],[-.82,.31,0xffcb70],
      [-.71,.19,cane]],8,M.light,false);
    m.turn([[-.79,.41,heart],[-.48,.142,cane]],8,M.wood,false);
    for(const s of both)bar(m,[s*.22,-1.34,.14],[s*.269,-.77,.16],.036,heart);
  }

  function lounger(m,c){
    m.box(0,.27,0,.9,.13,1.94,bark,M.wood);
    m.box(0,.43,.28,.84,.21,1.42,ivory,M.fabric);
    m.box(0,.548,.62,.86,.036,.42,c,M.fabric);
    m.quad([-.42,.39,-.42],[.42,.39,-.42],[.42,1.06,-.98],[-.42,1.06,-.98],ivory,M.fabric);
    for(const s of both){
      bar(m,[s*.439,.29,-.34],[s*.439,1.08,-.99],.058,koa);
      m.box(0,.12,.76*s,.79,.24,.093,heart,M.wood);
    }
  }

  function bungalow(m,q,world,w,d,h,grand){
    const deckH=2.91,wall=grand?5.16:3.98;
    const c=grand?0xda9447:0xbf7d3e;
    deck(m,world,w,d,deckH);
    const f=m.at(0,deckH,-.091*d),x=w*.368,z=d*.331;
    f.box(0,wall/2,0,x*2,wall,z*2,0xcc955e,M.wood);
    for(const s of both){
      const side=f.at(x*s,0,0,s*PI/2);
      const front=f.at(0,0,z*s,s>0?0:PI),W=x*1.72;
      for(let j=0;j<20;j++){
        const a=z*((j+.5)*.1-1);
        face(side,a,wall/2,.014,z*.097,wall,tint(cane,q(.77,1.14)),M.wood);
      }
      ledge(side,0,wall*.58,.034,z*1.42,wall*.65,.127,heart,M.wood);
      for(const u of both){
        face(side,z*u*.332,wall*.58,.167,z*.59,wall*.54,0x296067,M.glass);
        const shutter=side.at(.7*z*u,wall*.58,.21,-.57*u);
        for(let i=0;i<7;i++)shutter.box(u*.336,(i-3)*wall*.08,0,.7,wall*.068,.12,jade,M.paint);
      }
      front.box(0,wall*.44,.027,W,wall*.877,.121,night,M.wood);
      for(let j=0;j<4;j++){
        const center=W*((j+.5)/4-.5);
        ledge(front,center,wall*.45,.09,W*.244,wall*.855,.14,heart,M.wood);
        face(front,center,wall*.445,.24,W*.218,wall*.785,j===2?0x365764:0x407784,51);
        ledge(front,center,wall*.716,.248,W*.218,.122,.059,fibre,M.wood);
        face(front,center,wall*.794,.26,W*.209,.14*wall,0x68a6ab,M.glass);
        for(const t of both)face(front,center+t*.036*W,wall*.794,.28,.071,.156*wall,ivory,M.paint);
        if(s>0){
          const x=center*(j===1||j===2?.162:1);
          if(j===1||j===2)front.box(x,wall*.296,.34,.074,.64,.162,fibre,M.paint);
          else for(let r=0;r<6;r++){
            const x1=x+W*(r-3)*.035,x2=x1+W*.035;
            const shade=r%2?ivory:0xcfb992;
            front.quad([x1,.22,.359],[x2,.22,.361],[x2,wall*.704,.363],[x1,wall*.704,.358],shade,M.fabric);
          }
        }
      }
      for(const u of both){
        const p=front.at(u*x,0,0);
        post(p,0,0,0,wall+.04,.188,bark);
        post(p,0,0,.22,.71,.199,ivory);
        const a=u*x*.797,b=.91*wall;
        front.quad([a,0,.293],[a-u*.51,.05,.31],[a-u*.24,b*.39,.41],[a,b*.39,.34],ivory,M.fabric);
        front.quad([a,b*.39,.34],[a-u*.24,b*.39,.41],[a-u*.7,b,.36],[a,b,.34],white,M.fabric);
      }
      front.box(0,wall-.24,.38,x*2.39,.38,.48,heart,M.wood);
      if(s>0){
        dormer(front.at(0,wall-.099,.225*d),x*.691,h*.531,c);
        for(const u of both){
          const p=front.at(u*x*.96,0,d*.182);
          post(p,0,0,0,wall,.174,bark);
          bar(p,[0,wall-1.11,0],[-u*.91,wall-.23,0],.118,bark);
          p.box(0,wall-.37,0,.476,.66,.47,cane,M.wood);
          lantern(p.at(-u*.59,wall-.12,0));
        }
      }
      rail(m.at(w*.487*s,deckH,0,PI/2),d*.971,5);
      rail(m.at(.319*w*s,deckH,d*.484),w*.335,2);
      lounger(m.at(s*w*.284,deckH,d*.34,s*.17),s>0?lagoon:coral);
    }
    thatch(f.at(0,wall+.046,0),q,w*.512,d*.508,h,c,grand?40:32,grand?7:5);
    // Split-level bathing platform below the private terrace.
    const steps=m.at(0,0,d*.5);
    for(let i=0;i<7;i++)steps.box(0,deckH-.19-i*.235,.184+i*.342,2.38,.29,.373,
      i%2?koa:cane,M.wood);
    for(const u of both){
      bar(steps,[1.107*u,.22,2.26],[1.107*u,deckH-.32,0],.167,heart);
      post(steps,1.47*u,3.52,-2,1.33,.16,bark);
    }
    steps.box(0,1.21,3.132,3.68,.243,1.77,koa,M.wood);
    steps.ladder(.59,4.12,-.49,1.33,ivory);
    if(grand){
      const sign=f.at(0,wall-.84,z+2);
      sign.box(0,0,0,7.88,1.46,.22,0x432319,M.wood);
      for(const s of both)bar(sign,[s*3.4,.63,0],[s*3.4,1.12,0],.076,heart);
      relief(sign.at(.1,-.44,.119),"BORA BORA",.872,ivory,M.paint,.947);
      adult(m.at(-1.48,deckH,d*.458,.29),1.78,white,lagoon);
    }
  }

  // A va'a and its outrigger share the same water sample. The lifted ends,
  // hollow hull, cross beams and seats follow a single sheer line.
  function canoe(m,world,sail){
    const f=world.move(m,t=>[0,.026*sin(1.71*t),.41*sin(t*.4),.065*sin(t*.63),.025*cos(t*.81),.04*sin(1.81*t)],
      {length:8.3,beam:2.39,draft:.23});
    function hull(a,w,l,H){
      const row=(s,y,c)=>loop(22,t=>{
        const z=sin(t),r=.56+.44*abs(cos(t));
        return [s*w*cos(t)*r,H*(y+.709*z**6),z*l,c];
      });
      const seat=row(.763,.29,heart);
      a.skin([row(.29,-.34,night),row(.78,-.13,jade),row(1,.27,lagoon),
        row(1,.43,ivory),row(.981,.54,scarlet),row(.83,.56,cane),seat],M.wood);
      a.cap(seat,[0,.02,0,heart],M.wood);
    }
    hull(f,.637,4.68,1);
    hull(f.at(-2.28,0,0),.158,3.54,.41);
    for(const s of both){
      f.box(0,.41,2*s,.92,.11,.34,koa,M.wood);
      bar(f,[.58,.65,s*1.4],[-1.42,.77,1.4*s],.09,cane);
      bar(f,[-1.42,.77,1.4*s],[-2.28,.2,1.4*s],.089,cane);
      bar(f,[-.62,.666,1.4*s],[-.42,.67,s*1.4],.13,bark);
    }
    if(sail){
      const a=f.at(0,.49,1.34,PI/2);
      post(a,0,0,0,9.79,.084,heart);
      for(let j=0;j<8;j++){
        const p=(i,t)=>[5.18*(1-i/8)*t,.69+1.09*i,sin(t*PI)*.86*(1-i/8)];
        for(let k=0;k<4;k++){
          const l=k/4,r=l+.25,c=j===6||j===1?coral:ivory;
          if(j===7)a.tri(p(j,l),p(j,r),p(j+1,l),c,M.fabric);
          else a.quad(p(j,l),p(j,r),p(j+1,r),p(j+1,l),c,M.fabric);
        }
      }
      bar(a,[0,.69,0],[5.3,.69,0],.07,bark);
      bar(a,[0,9.42,0],[5.3,.69,0],.028,heart);
    }else{
      adult(f.at(0,.104,-.46,.47),1.78,0xff8a37,ivory,1);
      bar(f,[.23,1.49,-.41],[1.2,-.12,.64],.053,cane);
      seed(f,1.1,.08,.56,.165,.29,.078,heart);
      f.turn([[.23,.26,bark,0,1.99],[.75,.4,cane,0,1.99],[.82,.412,fibre,0,1.99]],9,M.wood);
      for(let j=0;j<5;j++)seed(f,.24*cos(1.3*j),.852,2+.24*sin(1.3*j),.12,.16,.12,j%2?gold:lime,M.leaf,5);
    }
  }

  function resort(m,q,world){
    const hill=beach(m.at(0,0,-10.7),q,world,17.1,8.66,1.66,.47);
    peak(hill.at(-3,0,-.63),q,11.44,23.2,6.32,-1.7,30);
    peak(hill.at(4.57,0,-.82),q,7.3,17.45,5.25,.78,18);
    peak(hill.at(-9.85,0,1.36),q,4.41,12.86,3.98,1.11,16);
    for(let i=0;i<14;i++){
      const x=-13+i*2,y=q(1.34,2.52),z=5.17+.54*sin(i);
      crown(hill,q,x,0,z,2.07,y,tint(leaf,q(.79,1.21)),5);
    }
    palm(hill.at(-11.02,-.27,3),q,14.7,-1.69,true);
    palm(hill.at(10.27,-.25,2.72),q,15.56,2.18,true);
    palm(hill.at(8.06,-.31,4.13),q,12.78,-1.66);
    // The bridge runs behind the terraces, with a spur to the centre room.
    deck(m.at(0,0,-4.58),world,26.5,2.32,2.91);
    deck(m.at(0,0,-2.77),world,2.54,1.43,2.91);
    bungalow(m.at(-12.13,0,1.26,-.127),q,world,10.05,9.97,5.88,false);
    bungalow(m.at(.03,0,4.37,.063),q,world,12.7,13.23,7.36,true);
    bungalow(m.at(12.52,0,.64,.184),q,world,10.51,10.15,5.61,false);
    for(const [x,z,r] of [[-16.6,8.27,2.14],[14.37,9.86,1.89],[16.4,8.61,2.75]]){
      colony(m.at(x,-.34,z),q,r,5);
      world.circle(m.at(x,0,z),.94);
    }
    canoe(m.at(-7.74,0,15.44,1.391),world,false);
    const turtle=world.move(m.at(7.21,0,15.51,-1.32),
      t=>[.46*cos(.5*t),.035+.08*sin(.9*t),1.6*sin(.37*t),.29*cos(.41*t),.064*sin(.77*t)],
      {length:2.41,beam:1.55,draft:.19});
    honu(turtle,.241);
  }

  function reef(m,q,i,world){
    const cay=beach(m.at(0,0,-2.23),q,world,[12,11,13,9,12][i],[8,6,9,7,5][i],
      [.86,.57,1.21,1.05,.74][i],[-.35,.47,.21,-.51,.49][i]);
    if(i===0){
      for(const [x,h,b] of [[-5,11.9,-2.3],[-2.9,9.4,2.7],[5,7.7,.8]])
        palm(cay.at(x,0,-.68),q,h,b,x===-5);
      honu(cay.at(1.84,.125,3.61,.91),.311);
      for(let j=0;j<5;j++)crown(cay,q,-6.8+1.6*j,.76,-1.12,1.45,1.39,leaf,5);
    }else if(i===1){
      colony(cay.at(1,0,-1),q,9.97,11);
      colony(cay.at(-5.3,0,.31),q,5.17,7);
      colony(cay.at(6.56,0,.62),q,4.67,6);
    }else if(i===2){
      peak(cay.at(-2,0,-1),q,9.4,16.51,6.94,1.62,24);
      peak(cay.at(4.6,0,-.26),q,5.61,10.54,4.28,.19,14);
      palm(cay.at(-6,0,2.83),q,9.61,-2.43);
      for(let j=0;j<7;j++)crown(cay,q,-6.8+2.01*j,.4,4.36,1.58,q(1.53,2.15),leaf,5);
    }else if(i===3){
      palm(cay.at(2,0,-1),q,13.64,4.46,true);
      palm(cay.at(-2.2,0,.61),q,10.81,1.16);
      canoe(m.at(-1.9,0,8.49,-1.29),world,true);
    }else{
      const a=m.at(-1.8,0,3.7,-.39);
      deck(a,world,9.18,7.8,2.23);
      a.ladder(-1.7,4.06,-.4,2.21,ivory);
      for(const s of both){
        for(const z of both)post(a,3.71*s,2.81*z,2.19,5.7,.19,bark);
        rail(a.at(s*4.31,2.23,0,PI/2),7.21,4);
        lounger(a.at(s*1.1,2.24,2.09,.24),s<0?lagoon:coral);
      }
      thatch(a.at(0,5.61,0),q,5.49,4.34,4.12,0xcf8d54,18,4);
      palm(cay.at(5,0,.12),q,10.51,1.72,true);
    }
    const spots=[
      [[7,4,3.31],[-6,6,2.04],[-9.17,5,4.24]],
      [[-3,4,2.58],[4.67,5.35,3.84]],
      [[5.24,6.51,3.54],[-5,7,2.26],[9,4.55,2.81]],
      [[7.06,2.66,5.19],[8.65,5.8,2.18],[-9.2,1.31,4.11]],
      [[-9.78,.41,4.56],[6.76,3.14,3.51]]
    ];
    for(const [x,z,h] of spots[i]){
      world.circle(m.at(x,0,z),h*.29);
      colony(m.at(x,-.07,z),q,h,6);
    }
  }

  function stilt(m){
    for(const s of both){
      for(const t of both){
        post(m,2.63*s,2.04*t,0,3.11,.283,bark);
        post(m,2.63*s,2.04*t,.56,.91,.31,ivory);
        bar(m,[2.63*s,.31,2.04*t],[0,2.57,2.04*t],.136,heart);
      }
      const a=m.at(0,2.49,s*1.98,s<0?PI:0);
      ledge(a,0,1.48,.01,2.35,2.91,.236,heart,M.wood);
      face(a,0,1.42,.27,1.93,2.57,lagoon,M.glass);
      a.box(0,1.53,.28,.13,2.83,.13,ivory,M.wood);
      for(const t of both)a.box(2.26*t,1.6,.11,.29,3.16,.33,bark,M.wood);
      dormer(a.at(0,3.08,.94),1.63,1.67,cane);
    }
    m.box(0,2.36,0,6.65,.46,5.72,koa,M.wood);
    m.box(0,4.06,0,5.14,3.05,4,fibre,M.wood);
    thatch(m.at(0,5.59,0),k.stream(710),3.97,3.26,3.28,0xde8f27,14,3);
  }
  atlas.add("borabora",{main:resort,shore:reef,barrier:stilt,emblem:m=>honu(m,1,true),
    view:{distance:61,x:3.58,height:22.3,width:39}});

  // Tiare Tahiti. The pale, pinwheel-shaped corolla opens above glossy
  // paired leaves. A second flower size is used in the festival garlands.
  function tiare(m,r,n=7,c=white){
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      const p=(u,v,z)=>[r*(u*sin(a)+v*cos(a)),r*(u*cos(a)-v*sin(a)),z*r];
      const A=p(.04,0,0),B=p(.65,-.16,.19),C=p(.99,.16,.28);
      const D=p(.79,.39,.17),E=p(.37,.33,.041),F=p(.47,.08,.19);
      m.tri(A,F,B,0xffdb77,M.fabric);
      m.tri(B,F,C,c,M.fabric);
      m.quad(F,E,D,C,tint(c,.937),M.fabric);
      m.tri(A,E,F,ivory,M.fabric);
    }
  }

  function gardenia(m,q,h,n){
    const c=tint(leaf,q(.84,1.11));
    m.rod([0,-.31,0],[.079*h,.61*h,0],h*.052,h*.028,heart,M.wood);
    for(let j=0;j<n;j++){
      const t=j/n,r=h*q(.23,.36),u=h*(.84-.38*t),w=.324*h;
      const f=m.at(0,0,0,j*2.39+q(-.26,.26));
      f.rod([0,h*.25,0],[0,u,r],.037*h,.011*h,bark,M.wood,5);
      crown(f,q,0,u,r,w,w*.81,tint(c,1-.28*t),5);
      for(let i=0;i<5;i++){
        const a=f.at(.45*w*cos(i*2.31),u+.38*w*sin(i*2.31),r+.7*w,cos(i)*.67);
        const b=[.19*w,.61*w,.82*w],v=[0,.37*w,.51*w],l=[0,0,0];
        a.quad(l,[.35*w,.19*w,.43*w],b,v,lime,50);
        a.quad(l,v,b,[-.25*w,.33*w,.31*w],0x64aa41,50);
        if(i<3)tiare(a.at(0,w*.25,w*.27),w*q(.38,.57),6+(i%2));
      }
    }
  }

  // Salt-tolerant plants take root in the gaps between storm-washed rocks.
  function fringe(m,n,size,seed){
    const q=k.stream(seed);
    for(let i=0;i<n;i++){
      const f=m.at(q(-1.06,1.06)*size,0,q(-.59,.48)*size,q(0,TAU));
      const w=size*q(.28,.59),h=size*q(.23,.71);
      f.turn([[-.77,w,soot],[h*.46,w*1.07,basalt],[h,w*.64,0x806f65,.063,-.11]],5,M.rock,false);
      const c=tint(leaf,q(.7,1.34));
      for(let j=0;j<7;j++){
        const a=f.at(-w*.86,.04,0,j*2.39);
        const y=q(.34,1.15)*size,d=q(.39,.93)*size;
        const p=[0,0,0],v=[0,.79*y,.55*d],b=[.17*w,y,d];
        a.quad(p,[-.37*w,y*.6,.41*d],b,v,c,50);
        a.quad(p,v,b,[w*.49,y*.61,.47*d],tint(c,1.52),50);
      }
    }
  }

  // Carved eyes follow the rounded brow. Successive sections step up from
  // a dark recess to the mother-of-pearl rim and the polished iris.
  function inlay(m,x,y,z,w,h,d,c,pointed=false,n=18,mat=M.paint){
    const row=(s,o,b)=>loop(n,a=>[x+s*w*cos(a),
      y-s*h*sin(a)*(pointed?.97-.49*abs(cos(a)):1),z+d*o,tint(c,b)]);
    const outer=row(1,.31,.89),inner=row(.76,.84,1.064);
    m.skin([row(.913,-.37,.59),outer,inner],mat);
    m.cap(inner,[x,y,z+d,c],mat);
  }

  function mask(m){
    m.turn([[-.1,2.24,heart,0,0,.81],[.48,3.8,koa,0,0,.62],
      [3,5.76,bark,0,0,.484],[6.26,6.91,0x854227,0,0,.46],[10.98,7.36,koa,0,0,.43],
      [13.71,6.09,bark,0,0,.462],[14.47,4.27,heart,0,0,.53]],32,M.wood);
    for(const s of both){
      // A broad temple piece, pendants, pearl teeth and arched brow.
      seed(m,s*6.66,6.42,-.01,1.327,2.69,1.296,koa,M.wood,11);
      const ear=m.at(6.91*s,6.5,.84,.49*s);
      inlay(ear,0,0,0,.924,1.77,.51,heart);
      inlay(ear,0,.26,.38,.54,1.17,.41,fibre);
      post(ear,0,0,-3.36,-1.47,.128,cane);
      seed(ear,0,-2.36,0,.49,.5,.49,lagoon,M.glass);
      seed(ear,0,-3.43,0,.413,.934,.46,ivory,M.paint);
      const eye=m.at(s*3.16,8.34,2.59,s*.23);
      inlay(eye,0,.08,-.14,3.1,2.87,.67,heart,true,24);
      inlay(eye,0,.05,.31,2.86,2.43,.418,cane,true);
      inlay(eye,0,0,.61,2.54,2.08,.44,soot,true);
      inlay(eye,0,0,.887,2.29,1.71,.557,ivory,true);
      inlay(eye,0,0,1.25,1.32,1.47,.441,jade);
      inlay(eye,0,0,1.48,.991,1.167,.38,0x1aaba7,false,18,M.light);
      inlay(eye,0,0,1.73,.723,.984,.323,night);
      inlay(eye,-.256,.336,1.981,.25,.246,.157,white,false,11,M.light);
      const arc=(t,y,h)=>[s*(.17+6.32*t),y+1.93*sin(PI*t*.84)+h,3.146-1.855*t*t];
      for(let j=0;j<13;j++){
        const a=j/13,b=a+1/13;
        const A=arc(a,9.79,0),B=arc(b,9.79,0);
        bar(m,A,B,.37,heart,M.wood,8);
        bar(m,arc(a,9.79,.32),arc(b,9.79,.32),.157,ivory,M.fabric);
        const v=arc((a+b)/2,9.79,.37);
        m.tri(arc(a,9.79,1.19),arc(b,9.79,1.19),v,j%2?scarlet:gold,M.paint);
      }
      // A carved spiral, with the recess following the curve of the cheek.
      const cheek=m.at(s*4.44,4.98,1.964,s*.411);
      inlay(cheek,0,0,-.13,1.524,1.59,.48,heart);
      const spiral=t=>[(1.332-1.19*t)*cos(10*t)*s,(1.332-1.19*t)*sin(10*t),.413];
      for(let j=0;j<18;j++)bar(cheek,spiral(j/18),spiral((j+1)/18),.145,j<9?coral:gold,M.paint);
      // Scalloped painted borders turn along the lower jaw towards the ear.
      for(let i=0;i<8;i++){
        const point=(t,l)=>[s*(2.87+3.46*t-.42*l),
          .434+2.94*t+.39*t*t+.47*l,1.271+.49*sin(PI*t)+.284*l];
        const a=i/8,b=(i+1)/8;
        m.tri(point(a,0),point(b,0),point((a+b)*.5,1.14),i%2?ivory:gold,M.paint);
        bar(m,point(a,0),point(b,0),.074,ivory,M.fabric,4);
      }
      inlay(m,s*1.14,5.58,3.82,1.054,.76,.94,0x924226);
      inlay(m,s*1.12,5.36,4.591,.54,.31,.187,soot);
    }
    m.turn([[4.99,.53,heart,0,3.55],[5.87,1.46,0xca7042,0,4,.72],
      [7.28,.97,0xac532a,0,3.73],[10.98,.561,cane,0,3.07],
      [11.84,.39,bark,0,2.79]],13,M.wood);
    inlay(m,0,12.41,2.91,1.11,1.38,.43,heart,false,4);
    inlay(m,0,12.41,3.29,.738,1,.43,lagoon,false,4);
    inlay(m,0,2.97,2.224,4.398,2.09,.85,heart,true,22);
    inlay(m,0,3.06,2.882,4.09,1.711,.57,scarlet,true,22);
    inlay(m,0,3.1,3.26,3.72,1.29,.344,soot,true,22);
    for(let i=-4;i<=4;i++)for(const s of both){
      const size=1-.028*i*i;
      m.box(i*.688,3.11+s*.625*size,3.675,.603,.677*size,.27,ivory,M.paint);
    }
  }

  // The vanes narrow independently on each side of a bowed quill. Missing
  // barbs interrupt the outer contour, while the central shaft stays whole.
  function quill(m,q,a,L,W,c,n){
    const curve=q(-.11,.11),sweep=q(.047,.093);
    const p=(u,v,z)=>{
      const x=u+curve*L*v*v,y=v*L;
      return [cos(a)*x+sin(a)*y,cos(a)*y-sin(a)*x,z-sweep*L*v*v];
    };
    const bands=Array.from({length:n+1},(_,i)=>{
      const t=i/n,s=.18+.82*t;
      return [s,W*(.05+Math.pow(Math.max(0,sin(PI*t)),.61)),p(0,s,.142)];
    });
    for(let i=0;i<n;i++){
      const [u,w,r]=bands[i],[v,l,b]=bands[i+1];
      const hue=i===n-2?ivory:i===n-3?0x932a1b:i===1?gold:c;
      for(const s of both){
        const edge=p(w*s,u+q(.012,.036),-.16*w);
        const tip=p(l*s*(i%3===1?.7:.97),v+.026,-.16*l);
        const C=tint(hue,q(.88,1.08)*(s>0?1:.88));
        if(s<0)m.quad(r,b,tip,edge,C,M.fabric);
        else m.quad(r,edge,tip,b,C,M.fabric);
        if(n>8){
          const a=p(w*s*.24,u+.014,.119),e=p(w*s,u+.055,-.11*w);
          m.tri(a,e,p(w*s*.84,u+.052,-.066*w),tint(C,1.25),M.paint);
        }
      }
      if(i%3===0)bar(m,r,bands[Math.min(i+3,n)][2],W*.054,fibre,M.wood,4);
    }
    bar(m,p(0,0,.142),bands[0][2],.109,cane);
  }

  function fan(m,q,world){
    const a=world.move(m,t=>[0,0,0,.024*sin(.91*t),.021*cos(1.13*t),.098*sin(1.16*t)+.014*sin(2.32*t)]);
    for(let i=-9;i<=9;i++){
      const angle=i*.131,L=16.09-.048*i*i+q(-.39,.31);
      quill(a.at(0,0,-.091*abs(i)),q,angle,L,1.04,i%2?scarlet:gold,13);
    }
    for(let i=-7;i<=7;i++)
      quill(a.at(0,0,1.16),q,i*.171,10.48-.021*i*i,.98,i%2?coral:ivory,9);
  }

  function torch(m,world){
    m.turn([[-.21,.38,heart],[.44,.34,koa],[.72,.23,cane],[4.3,.16,heart],
      [4.51,.59,0x331e22],[4.93,.53,0x4c2620]],8,M.wood);
    for(let i=0;i<6;i++)post(m,0,0,2.38+i*.26,2.52+i*.26,.234,i%2?ivory:scarlet);
    const fire=world.move(m.at(0,4.81,0),t=>[0,.13*sin(6.6*t),0,t*1.72,.127*sin(8*t),.077*cos(7*t)]);
    for(let i=0;i<4;i++){
      const f=fire.at(0,0,0,1.56*i),y=i===0?1.64:1.04;
      f.turn([[-.16,.22,coral],[.26,.32,gold,.17],[.57,.23,ivory,.136],
        [y,.016,0xff8829,.43]],5,M.light);
    }
  }

  function hall(m,q,world){
    const b=beach(m,q,world,21.08,19.74,1.53,.21,true);
    // A broad basalt terrace, trimmed with shallow lava steps and a lower
    // apron. The covered ends of the fare frame an open central stage.
    const f=b.at(0,1.64,-1.34);
    for(let i=0;i<4;i++)f.box(0,-1.71+i*.425,0,31.29-.62*i,.46,16.9-i*.64,
      i%2?0x756565:basalt,ashlar);
    f.box(0,-.125,0,30.19,.25,15.44,koa,M.wood);
    for(let i=0;i<10;i++){
      f.box(0,-.154-i*.193,7.88+i*.433,10.1+i*.7,.261,.57,i%2?0x99827b:0xab9686,ashlar);
    }
    for(let j=-4;j<=4;j++){
      f.box(j*2.7,.14,-5.61,.28,.59,2.7,heart,M.wood);
      post(f,j*2.7,-5.61,0,8.6,.264,koa);
      if(j!==4)bar(f,[j*2.7,5.64,-5.61],[j*2.7+2.7,7.71,-5.61],.146,bark);
    }
    thatch(f.at(0,8.21,-5.27),q,15.83,4.96,4.58,0xb0683a,34,6);
    for(const s of both){
      const wing=f.at(11.61*s,0,1.72,s*.168);
      for(const u of both)for(const v of both){
        const t=wing.at(2.41*u,0,3.79*v);
        t.turn([[0,.67,heart],[.67,.66,koa],[.95,.436,cane],[6,.349,bark],
          [6.79,.537,heart],[7.28,.721,cane]],8,M.wood);
        for(let i=0;i<6;i++)post(t,0,0,1.47+.615*i,1.69+.615*i,.481,i%2?scarlet:ivory);
        bar(t,[0,5.49,0],[-1.71*u,7.06,0],.21,bark);
        bar(t,[0,5.86,0],[0,7.16,-1.74*v],.19,bark);
      }
      wing.box(0,7.08,3.81,6.51,.45,.51,heart,M.wood);
      thatch(wing.at(0,7.22,0),q,4.41,5.64,4.11,0xc17b43,22,5);
      dormer(wing.at(0,7.11,5.63),2.56,2.87,cane);
      for(let j=0;j<13;j++){
        const x=-2.46+.41*j,y=5.23+1.31*(x/2.46)**2;
        seed(wing,x,y,4.08,.371,.36,.359,j%2?leaf:lime,M.leaf,5);
        tiare(wing.at(x,y,4.41),.384,6,j%3?white:scarlet);
      }
      torch(f.at(7.43*s,0,6.91),world);
      gardenia(b.at(s*12.69,0,8.29),q,4.81,5);
      fringe(b.at(s*11.74,-.21,10.05),10,1.95,527+s);
      fringe(b.at(s*14.79,-.56,6.17,s*1.37),9,2.13,145+s);
      fringe(b.at(s*8.15,-.15,10.34),5,1.14,148+s);
      palm(b.at(s*12.23,0,-6.69),q,14.57,.733*s,true);
      palm(b.at(s*9.52,0,-8.81),q,18.79,-2.61*s,true);
      adult(f.at(s*10.88,0,4.33,.51*s),1.81,white,scarlet,s);
    }
    // The mask sits on the central drum, clear of the roof behind it.
    f.turn([[0,6.43,heart,0,3.37,.59],[.62,6.1,koa,0,3.37,.59],
      [1.32,5.96,scarlet,0,3.37,.59],[1.68,6.3,cane,0,3.37,.59],
      [1.89,6.27,heart,0,3.37,.59]],24,M.wood,false);
    const center=f.at(0,1.87,3.39);
    mask(center);
    fan(center.at(0,10.91,-2.51),q,world);
    f.box(0,1.03,7,9.21,1.85,.674,0x53271e,M.wood);
    relief(f.at(.16,.42,7.349),"TAHITI",1.17,ivory);
  }

  function mahina(m,world){
    // Pointe Vénus, square limewashed shaft, dressed corner blocks and
    // shuttered openings beneath the cylindrical lantern gallery.
    m.box(0,.29,0,6.21,.66,6.21,basalt,ashlar);
    for(let i=0;i<5;i++){
      const d=2.416-.133*i,h=.61+2.35*i;
      m.box(0,h+1.16,0,d*2,2.38,d*2,white,stucco);
      m.box(0,h+.033,0,d*2+.246,.23,d*2+.246,0xc0b297,ashlar);
      for(let j=0;j<4;j++){
        const f=m.at(0,h,0,j*PI/2).at(0,0,d);
        ledge(f,0,1.08,0,1.17,1.89,.089,0x897b72,ashlar);
        face(f,0,1.06,.104,.89,1.62,night,M.wood);
        for(let l=0;l<5;l++)face(f,0,.49+.269*l,.121,.85,.138,jade,M.paint);
        for(let l=0;l<4;l++)f.box(d-.134,.411+.53*l,-.147,.48,.487,.484,
          l%2?0x847b71:0x53494b,ashlar);
      }
    }
    m.box(0,12.41,0,4.78,.53,4.78,ivory,M.rock);
    m.turn([[12.62,1.63,basalt],[13.17,1.58,night],[13.23,1.29,ivory],
      [14.93,1.29,0x98d4cc],[15.06,1.58,night],[15.72,.87,basalt],[15.88,.28,night]],12,M.glass,false);
    post(m,0,0,15.77,17.41,.054,night);
    for(let j=0;j<12;j++){
      const f=m.at(0,12.68,0,j*TAU/12);
      post(f,0,1.29,.34,2.34,.066,night);
      post(f,0,2.13,0,1.11,.048,night);
      bar(f,[0,1.07,2.13],[1.065,1.07,1.845],.061,night);
    }
    const lamp=world.move(m.at(0,14.04,0),t=>[0,0,0,.73*t]);
    seed(lamp,0,0,1.252,.39,.61,.298,gold,M.light);
  }

  function papeete(m){
    const yellow=0xffd24b,red=0xc43924;
    m.box(0,2.85,-.44,10.36,5.7,12.02,yellow,stucco);
    for(const s of both){
      const f=m.at(5.18*s,0,-.415,PI*.5*s);
      for(let i=-2;i<=2;i++){
        const x=2.238*i;
        arch(f,x,1.473,.04,1.143,3.349,ivory,0x315879,.132,.135,6);
        face(f,x,2.976,.247,.086,2.72,ivory);
        ledge(f,x-1,2.79,0,.283,5.58,.26,ivory,stucco);
      }
      const g=m.at(0,0,s*5.58-.01,0);
      m.tri([-5.18,5.68,6*s-.43],[5.18,5.68,6*s-.43],[0,9.12,6*s-.43],yellow,stucco);
      m.quad([5.53*s,5.5,5.89],[5.53*s,5.5,-6.8],[0,9.19,-6.8],[0,9.19,5.89],red,M.paint);
      if(s>0)for(const u of both)arch(g,u*3.48,1.19,.04,1.29,3.61,red,0x365583,.13,.14,6);
    }
    const f=m.at(0,0,5.28);
    f.box(0,5.732,0,3.946,11.46,3.9,yellow,stucco);
    for(const y of [.27,4.21,8.5,11.41])f.box(0,y,0,4.39,.24,4.28,ivory,M.rock);
    arch(f,0,.13,1.97,2.11,3.33,red,heart,.164,.188);
    arch(f,0,4.85,1.97,1.296,2.98,red,0x286377,.163,.161);
    face(f,0,6.26,2.19,.121,2.61,white);
    inlay(f,0,10,1.98,.986,.986,.18,red,false,12);
    inlay(f,0,10,2.146,.773,.773,.12,white,false,12);
    bar(f,[0,10,2.319],[.42,10.37,2.319],.057,night);
    bar(f,[0,10,2.319],[-.17,10.59,2.319],.044,night);
    f.turn([[11.48,3.14,red],[12.32,2.22,0xe85229],[16.61,.12,red]],4,M.paint,false,true,PI/4);
    post(f,0,0,16.33,17.81,.074,ivory);
    f.box(0,17.37,0,.82,.127,.121,ivory);
  }

  // Three cascades emerge from the notches of the cliff. The streams bow
  // progressively farther out as they drop down the two basalt terraces.
  function falls(m,q){
    for(let j=-3;j<=3;j++){
      const H=13.77+2.57*cos(j*1.796);
      const f=m.at(2.84*j,0,-1.84+.24*j*j);
      f.turn([[-1,3.93,basalt],[H*.34,3.51,0x4c5151,-.38],[H*.42,3.42,0x577235],
        [H*.46,2.49,0x364538],[H*.9,2.11,0x4e5053],[H,1.68,0x4c893c,.17]],7,M.rock,false);
      for(const u of [0,.5,1])crown(f,q,1.24*sin(j+14*u),H*.991,1.53*u,1.277,1.12,leaf,5);
    }
    for(const j of [-2,0,2]){
      const f=m.at(j*2.84,0,-1.84+.24*j*j);
      const h=13.77+2.57*cos(j*1.796);
      for(let i=0;i<5;i++){
        const x=(i-2)*.341,y=h*q(.91,.97);
        const point=(v,dx)=>[x+dx+v*.317,y*(1-v),1.02+2.13*Math.sqrt(v)+2.21*v*v+.13*sin(i)];
        for(let j=0;j<8;j++){
          const a=j/8,b=a+.125;
          f.quad(point(a,-.196),point(b,-.243),point(b,.245),point(a,.197),
            i%2?0xdeffff:0x98dfeb,M.falls);
        }
      }
      for(let i=0;i<8;i++)seed(f,q(-1.61,1.61),.38,5.21+q(-.61,.61),.59,.48,.572,white,M.falls,5);
    }
    // The plunge pools join in a shallow stream through the beach.
    const pool=loop(26,a=>[8.48*cos(a),.21,4.43+2.268*sin(a)+1.62*abs(cos(a)),0x4ab6ae]);
    m.cap(pool,[0,.24,4.48,0x225d6c],M.glass);
    for(let i=0;i<13;i++){
      const [x,y,z]=pool[i];
      if(abs(x)>1.77)seed(m,x,y,z,.92,q(.29,.64),.584,basalt,M.rock,5);
    }
    const bank=t=>[.69*sin(t*4.86)-.08,t<.48?.251-.413*t:.053-2.67*(t-.48),
      5.84+5.73*t,.97+.24*cos(t*TAU)+.11*sin(t*TAU*3)];
    const point=(t,s)=>{
      const [x,y,z,w]=bank(t);
      return [x+s*w,y,z];
    };
    for(let i=0;i<10;i++){
      const a=i/10,b=a+.1;
      for(const s of both){
        const [x,y,z]=point(a,s);
        const r=q(.302,.576);
        m.quad(point(a,0),point(b,0),point(b,s),point(a,s),i>4?0x83cee2:0x398f96,M.falls);
        m.at(x,y,z).turn([[-1,r,night],[.074,r,basalt],[r*.72,.57*r,0x806967,.076]],
          5,M.rock,false);
      }
    }
  }

  function blowhole(m,q,world){
    for(let j=0;j<22;j++){
      const f=m.at(0,0,0,j*2.399),d=.93+Math.sqrt(j)*1.579;
      const h=q(4.1,7.36)*(1.36-.04*j),w=q(1.33,1.92);
      f.turn([[-.75,2.06,night,0,d],[h*.49,w,basalt,0,d],
        [h*.926,w*.894,0x544d52,.12,d],[h,w*.78,0x897469,.113,d]],6,M.rock,false);
    }
    // A repeating swell forces spray through the vent.
    const plume=world.move(m.at(0,5.03,0),t=>[0,6.23*sin(.86*t)-1.4,0,t*.32]);
    for(let j=0;j<17;j++){
      const f=plume.at(0,0,0,j*2.399),u=q(.41,2.31),h=q(3.21,6.17);
      f.turn([[-3,.35,0x76adbb],[h*.49,.395,0xbcebed,u*.21],[h,.055,white,u]],5,M.falls);
      seed(f,u+.316,h+.343,0,.115,.214,.12,white,M.falls,4);
    }
  }

  function garden(m,q,i,world){
    const b=beach(m,q,world,14.03,[10.3,12,10.02,13.43,12.1][i],
      [1.01,1.04,.83,.94,1.01][i],[.26,.14,-.38,.22,-.16][i],i!==2);
    if(i===0)mahina(b.at(-1.68,0,-.71,.12),world);
    if(i===1)falls(b,q);
    if(i===2){
      const f=b.at(-2.51,0,-1.42,.235);
      for(const s of both){
        for(const v of both)post(f,4*s,2.67*v,-.24,4.06,.16,bark);
        bar(f,[-4,3.97,2.67*s],[4,3.97,2.67*s],.18,heart);
      }
      thatch(f.at(0,4.07,0),q,5.33,4.23,4.23,0xdb8d42,19,4);
      for(let j=0;j<6;j++){
        const a=f.at(-3.17+j*1.19,0,2.81,.061*j);
        const c=[lagoon,coral,gold,ivory,jade,scarlet][j],h=q(3,3.82);
        a.turn([[-.08,.24,c,0,0,.32],[.41,.409,c,0,0,.27],[.71*h,.46,c,0,-.42,.29],
          [h,.066,c,0,-.497,.24]],8,M.paint);
        bar(a,[0,.15,.139],[0,h-.19,-.284],.043,white);
      }
      palm(b.at(-5.41,0,-4.32),q,13.2,2.47);
      adult(b.at(.76,0,3.82,-.8),1.81,coral,ivory,1);
    }
    if(i===3)papeete(b.at(-.84,0,-.41,.21));
    if(i===4)blowhole(b.at(-.28,0,-1.38),q,world);
    const x=[5.43,-8.19,5.47,6.94,7.45][i];
    if(i!==1)palm(b.at(x,0,-3.18),q,12.39+sin(7*i),x>0?1.49:-.67);
    gardenia(b.at(x,0,i===1?4.63:2.48),q,i===3?4.14:5.48,5);
    gardenia(b.at(-.94*x,0,i===1?4.54:5.22),q,4.07,4);
    fringe(b.at(x,-.11,i===1?4.84:3.26),6,1.33,168+i);
    fringe(b.at(-.94*x,-.23,i===1?4.91:5.41),5,1.46,272+i);
  }

  function ceremonial(m){
    m.turn([[0,1.58,heart,0,0,.68],[1.27,2.77,bark,0,0,.571],
      [4.57,3.54,koa,0,0,.55],[6.68,2.89,heart,0,0,.62]],14,M.wood);
    for(const yaw of [0,PI]){
      const f=m.at(0,0,0,yaw);
      for(const s of both){
        const g=f.at(1.58*s,4.27,1.56,s*.266);
        inlay(g,0,0,0,1.571,1.34,.437,heart,true,9);
        inlay(g,0,0,.351,1.34,1.14,.332,ivory,true,9);
        inlay(g,0,0,.551,.761,.947,.277,lagoon,false,8);
        inlay(g,0,0,.733,.41,.601,.142,night,false,8);
        bar(g,[-1.44*s,.4,.49],[1.53*s,1.58,.11],.19,gold);
      }
      f.turn([[2.44,.39,heart,0,2.099],[2.99,.766,cane,0,2.222],
        [5.36,.275,koa,0,1.88]],7,M.wood);
      inlay(f,0,1.588,1.437,2.26,1.119,.545,scarlet,true,10);
      inlay(f,0,1.588,1.83,1.78,.613,.312,soot,true,9);
      for(let j=-2;j<=2;j++)f.box(j*.51,1.58,2.126,.367,.479,.106,ivory,M.paint);
    }
    const q=k.stream(7272);
    for(let i=-3;i<=3;i++)quill(m.at(0,4.88,0),q,i*.308,5.69,.781,i%2?scarlet:gold,6);
  }

  function tiki(m){
    const c=0x5d4334;
    m.turn([[0,3.13,heart,0,0,.633],[.53,3.031,koa,0,0,.63],
      [.781,2.713,heart,0,0,.65]],10,M.wood);
    m.turn([[1.74,2.19,c,0,0,.71],[3.86,1.94,bark,0,0,.82],
      [4.79,2.71,c,0,0,.67],[5.41,1.742,heart,0,0,.82],
      [5.74,2.81,koa,0,0,.69],[9.41,3.01,bark,0,0,.711],
      [9.719,3.21,heart,0,0,.71],[10.29,3.16,koa,0,0,.72]],14,M.wood);
    for(const s of both){
      const x=1.42*s;
      seed(m,x,1.476,.217,1.06,1.152,1.413,bark);
      bar(m,[2.14*s,4.52,0],[2.84*s,3.09,.944],.674,koa);
      bar(m,[2.84*s,3.09,.944],[1.07*s,3.19,1.66],.496,koa);
      for(let i=0;i<3;i++)bar(m,[1.34*s,3.56-.302*i,1.79],[.42*s,3.44-.289*i,1.982],.152,cane);
      const f=m.at(x,8.107,1.86,s*.24);
      inlay(f,0,0,0,1.47,1.12,.314,heart,true,11);
      inlay(f,0,0,.225,1.24,.863,.244,fibre,true,11);
      inlay(f,0,0,.414,.585,.709,.226,soot,false,9);
      bar(f,[-1.43*s,.382,.43],[1.44*s,1.24,.056],.181,cane);
      for(let i=0;i<5;i++){
        const a=m.at(0,0,0,.276*i*s);
        a.tri([-.36,10.227,2.41],[.36,10.227,2.41],[0,9.61,2.29],i%2?ivory:coral,M.paint);
      }
    }
    m.turn([[6.83,.77,heart,0,2.38],[7.327,.946,cane,0,2.391],[8.65,.346,koa,0,2]],8,M.wood);
    inlay(m,0,6.311,1.742,1.925,.652,.458,soot,true,12);
    inlay(m,0,6.27,2.084,1.589,.272,.218,cane,true,9);
  }
  atlas.add("tahiti",{main:hall,shore:garden,barrier:ceremonial,emblem:tiki,
    view:{distance:74,x:.68,width:38,height:31}});
})();
