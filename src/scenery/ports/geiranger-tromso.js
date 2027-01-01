(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,stream,forms:{orb,ring}}=k;
  const {atlas,both,rubble,turf,ashlar,face,ledge,windowBay,adult,relief}=k.shore;
  const {PI,cos,sin,abs}=Math;
  const snow=0xf5ffff,white=0xfff5dc,iron=0x1e3040,steel=0x637b86,aluminium=0xb3c6c8;
  const brass=0xcb7729,honey=0xffc64a,red=0xc72d22,coal=0x132635,pine=0x205541;
  const timber=0x72442d,lichen=0x7d9a41,schist=0x526265,wet=0x253d42;
  const navy=0x122860,blue=0x1866ab,turquoise=0x28cfcf,ice=0x96edff,opalescent=0xaffff2;
  const violet=0x8274de,aurora=0x43ffce;
  const lerp=(a,b,t)=>a+(b-a)*t;

  // Layer the drooping boughs around a bare-footed trunk. A thin green
  // underside remains visible even when the windward branches hold snow.
  function spruce(m,q,h,rime=false,n=5){
    const c=tint(pine,q(.85,1.34));
    m.rod([0,-.8,0],[.016*h,.87*h,0],h*.024,h*.009,timber,M.wood,5);
    for(let i=0;i<n;i++){
      const v=i/n,w=h*(.198-.142*v)*q(.84,1.13),u=.013*h*v;
      const a=i*2.39,y=h*(.156+.73*v);
      const points=Array.from({length:10},(_,j)=>{
        const t=a+j*TAU/10;
        const r=w*(j%2?.54:q(.84,1.13));
        return [r*cos(t),r*sin(t),j%2?.052:q(-.057,.002)];
      });
      const row=(s,z,color)=>points.map(([x,b,d])=>
        [u+x*s,y+h*(z+s*d),s*b,tint(color,q(.86,1.14))]);
      const low=row(1,0,tint(c,.87)),fold=row(.78,.069,rime?snow:tint(c,1.23));
      m.skin([row(.12,.066,tint(c,.7)),low,fold],50,false);
      for(let j=0;j<10;j++)
        m.tri(fold[j],[u,y+h*(.337-.156*v),0,rime?snow:tint(c,1.48)],fold[(j+1)%10],null,rime?M.snow:50);
    }
  }

  // The roof extends past both gables. A turf ridge has a timber stop at
  // each eave, while the winter boathouses have a white overhanging cornice.
  function cabin(m,w,d,h,colour,winter=false){
    const cap=w*.465,r=w*.57,f=d*.5+.35;
    m.box(0,.15,0,w+.12,.94,d+.12,0x646e6a,ashlar);
    m.box(0,(h+.5)*.5,0,w,h-.5,d,colour,M.wood);
    for(const s of both){
      const a=m.at(0,0,0,s<0?PI:0);
      a.tri([-w*.5,h-.01,d*.5],[w*.5,h-.01,d*.5],[0,h+cap,d*.5],colour,M.wood);
      for(const j of both){
        a.box(j*(w*.5-.07),.27+h*.5,d*.5,.16,h-.45,.22,white,M.wood);
        a.rod([j*r,h-.17,f],[0,h+cap+.18,f],.147,.134,white,M.wood,5);
      }
      windowBay(a,0,h+.25*cap,d*.5+.02,.78,.81,white,0x37657a);
      const b=a.at(0,0,0,PI*.5);
      for(const u of [-d*.229,d*.229])
        windowBay(b,u,h*.51+.33,w*.5+.02,1.08,h*.34,white,0x285473);
      for(let i=-4;i<=4;i++)
        face(b,i*d*.11,h-.23,w*.5+.016,.06,.36,tint(colour,.75));
      a.quad([0,h+cap+.23,f],[r,h-.02,f],[r,h-.02,-f],[0,h+cap+.23,-f],
        winter?snow:0x788b36,winter?M.snow:turf);
      a.box(r-.038,h-.097,0,.15,.23,d+.82,timber,M.wood);
      a.box(0,h*.36,d*.5+.03,1.65,h*.72,.18,white,M.wood);
      a.box(0,h*.36,d*.5+.15,1.32,h*.65,.12,tint(colour,.57),M.wood);
      for(const j of [-2,-1,0,1,2])face(a,.239*j,h*.36,d*.5+.23,.034,h*.64,timber);
      ledge(a,.39,h*.37,d*.5+.25,.32,.11,.08,honey,M.metal);
      ledge(a,0,.13,d*.5,1.96,.28,.57,0x726856,ashlar);
    }
    m.box(w*.19,h+cap-.39,-d*.2,.75,2.77,.76,0x68584f,rubble);
    m.box(w*.19,h+cap+.99,-d*.2,.91,.2,.9,iron,M.metal);
  }

  function flag(m,h,w){
    m.rod([0,-.21,0],[0,h,0],.106,.061,white,M.metal,6,true);
    const cols=[0,3,6,7,9,10,14,18,22],rows=[0,6,7,9,10,16];
    const p=(i,j)=>[i*w/22,h-.21-w*(j+.8*i/22)/22+.092*sin(i*.46),.28*sin(i*.4+j*.092)*i/22];
    for(let i=1;i<cols.length;i++)for(let j=1;j<rows.length;j++){
      const a=cols[i-1],b=cols[i],u=rows[j-1],v=rows[j];
      m.quad(p(a,v),p(b,v),p(b,u),p(a,u),a===7||u===7?navy:a===6||a===9||u===6||u===9?snow:red,M.flag);
    }
  }

  // Sample the ridge line at every lip of the falls. The strata run across
  // the full wall, with darker joints and an undercut below each hard bed.
  // The rear is a second, more gradual slope, not a vertical back plate.
  function fjordWall(m,q,world,profile,large=false){
    const r=large?19.35:13.33,d=large?1:.76,n=large?61:31;
    const crest=x=>{
      let j=1;
      while(j<profile.length-1&&profile[j][0]<x)j++;
      const [a,u]=profile[j-1],[b,v]=profile[j];
      return lerp(u,v,Math.min(1,Math.max(0,(x-a)/(b-a))));
    };
    const plan=[];
    for(const s of [1,-1])for(let i=0;i<n;i++){
      const x=r*s*(1-i*2/(n-1)),p=x/r;
      const w=1-.55*Math.pow(abs(p),4);
      plan.push({s,x,w,p,y:crest(x)*(s===1?1:q(.83,1.04)),shift:q(-.21,.21),
        rise:q(-.57,.42),fracture:q(-.58,.68),shade:q(.76,1.18)});
    }
    const row=(v,z,c,under=false)=>plan.map(({s,x,w,p,y,shift,rise,fracture,shade})=>{
      const a=Math.max(0,v),toe=1-a;
      const dx=shift+.38*sin(7*p+6*v)+q(-.084,.084);
      const dz=.43*cos(9*p+4*v)+fracture+q(-.26,.26);
      const h=under?-3.8:v*y+rise*sin(PI*a)*1.43;
      const deep=s>0?z+dz:-5.84-toe*6.13+1.23*sin(8*p)+dz;
      return [x*(1-.056*a)+dx,h,d*deep*w,tint(c,shade*q(.87,1.07))];
    });
    const base=row(0,8.2,wet);
    const high=row(.964,1.29,0x66785b),top=row(1,.98,lichen);
    const rock=[
      row(0,8.1,wet,true),base,row(.064,7.53,wet),row(.128,6.92,schist),
      row(.192,6.81,0x788077),row(.214,6.22,0x455657),row(.287,5.83,schist),
      row(.347,5.68,0x809684),row(.41,4.14,0x46534c),row(.56,3.54,schist),
      row(.611,3.73,0x738481),row(.638,3.31,0x445752),row(.77,2.48,schist),
      row(.88,2.14,0x73817a),high
    ];
    m.skin(large?rock:rock.filter((a,j)=>j<4||j%2===0),M.rock,false);
    m.skin([high,top],turf,false);
    for(let i=1;i<n;i++)m.quad(top[i],top[i-1],top[2*n-i],top[2*n-1-i],null,turf);
    world.shoreline(m,base,r,1);
    // Talus at the water's edge and tapering ribs on the drier shoulders.
    for(let i=0;i<(large?42:16);i++){
      const [x,,z]=base[Math.floor(i*base.length/(large?42:16))];
      const b=m.at(x*.97,0,z*.935,q(-.48,.57)),w=q(.63,1.78),h=q(.73,3.12);
      b.turn([[-1.27,w*.91,wet],[h*.29,w,wet],[h*.88,w*.71,schist,.22,-.18,.87],
        [h,w*.32,0x909784,.34,-.42,.96]],5,M.rock,false);
    }
    return crest;
  }

  function bluff(m,q,b,w,h,c=schist){
    const n=7,shape=Array.from({length:n},(_,i)=>[i*TAU/n+q(-.16,.16),q(.79,1.12)]);
    const row=(v,r,z,colour)=>shape.map(([a,f])=>[r*w*f*cos(a)+b*v,
      v*h+q(-.13,.14),z+r*w*.75*f*sin(a),tint(colour,q(.74,1.13))]);
    const tip=row(1,.57,-.46,lichen);
    m.skin([row(-.17,1.15,.49,wet),row(.36,.88,.17,c),row(.67,.89,.53,c),
      row(.71,.74,.36,tint(c,.71)),row(.93,.69,-.27,tint(c,1.22)),tip],M.rock,false);
    m.cap(tip,[b,h+.1,-.46,lichen],turf);
    return m.at(b,h,-.46);
  }

  // Separate ribbons over a shared lip. The stream first bends forward,
  // falls clear of the vertical joint, splits over a shelf and fans out
  // into a shallow apron of froth. A second, narrower braid catches light.
  function cataract(m,q,x,h,w,drift,large=false){
    const d=large?1:.76,n=large?9:6;
    const path=[[1.006,-1.7,.67],[1.007,.79,.83],[.984,2.28,.88],[.924,3.24,.71],
      [.791,4.09,.79],[.54,5.46,.86],[.391,6.15,1.12],[.362,6.94,1.52],
      [.325,7.88,1.38],[.185,9.33,1.14],[.056,10.48,1.76],[-.046,11.44,2.21]];
    const phase=q(0,TAU),bend=q(.52,1.13),draw=stream((x*7502+h*321)|0);
    const shelf=draw(-.079,.106),spread=draw(.71,1.17);
    const course=path.map(([v,z,r],i)=>{
      const a=phase+i*.95,s=1-v;
      const deflection=sin(PI*s)*(.41*sin(a*.6)+.33*cos(1.71*a));
      const x0=x+drift*s+deflection*bend;
      const width=w*r*(1+.186*sin(i*1.72+phase));
      const height=v+shelf*Math.max(0,1-abs(i-7)/3);
      return [x0,h*height,d*(z+(z-6)*.18*(spread-1))+.152*sin(a*.57),width];
    });
    for(let j=0;j<(large?3:1);j++){
      const rows=course.map(([x0,y,z,r],i)=>{
        const center=x0+(j?(j===1?.85:-.95)*r*draw(.64,1.29):0);
        const depth=z+(j?.52*r:0);
        const b=r*(j?.121:.838)*q(.73,1.06);
        const foam=(i===2||i===7||i>9);
        return Array.from({length:j?4:n},(_,l)=>{
          const u=l*TAU/(j?4:n),k=q(.81,1.11);
          const base=j?0xbfe5f1:foam?0x9bd0dc:0x6da2b6;
          return [center+b*k*cos(u),y+.04*sin(u),depth+b*.62*sin(u)*k,
            mix(base,ice,q(.02,.49))];
        });
      });
      m.skin(rows.reverse(),M.falls);
    }
    // Narrow, uneven filaments of aerated water. Increase the scatter
    // below the ledge where the falling water strikes the first shelf.
    if(large){
      for(let i=3;i<course.length;i++){
        const [X,Y,Z,R]=course[i-1],[u,v,l,f]=course[i];
        for(let j=0;j<8;j++){
          const w=draw(-1.28,1.24),t=draw(.01,.91),len=draw(.13,.41);
          const point=(k,offset)=>[lerp(X,u,k)+lerp(R,f,k)*(w+offset),
            lerp(Y,v,k),lerp(Z,l,k)+lerp(R,f,k)*.57+draw(.052,.15)];
          m.tri(point(t,-.072),point(t+len,0),point(t,.094),draw()<.43?snow:0x8edce2,M.snow);
        }
      }
    }
    for(let i=0;i<(large?11:3);i++){
      const b=q(.24,.64)*Math.min(w,.86)+.17;
      const a=x+drift+q(-1.68,1.74)*w;
      const v=q(.01,.63)+b*.33,z=d*10.83+q(-.71,1.22);
      orb(m,a,v,z,b*1.43,b*.89,snow,M.falls,1.54,large?6:5);
      if(large){
        const dx=q(-.86,.89),dz=q(.27,1.41);
        m.rod([a,v,z],[a+dx,v+q(.43,1.34),z+dz],.12,.019,0xc8faff,M.falls,4);
      }
    }
  }

  // Turned brass collars, a recessed convex lens and a dark rubber eyecup.
  // The barrel points along local Z, with the elevation built into its axis.
  function optic(m,r,grade,n,large=false){
    const p=(z,x=0,y=0)=>[x*r,(grade*z+y)*r,(z-grade*y)*r];
    const section=(z,t,w,b,c,mat=M.metal,cap=false)=>m.rod(p(z),p(t),r*w,r*b,c,mat,n,cap);
    section(-2.51,.03,.64,.78,large?0x13526c:iron,M.paint);
    section(-2.5,-2.61,.71,.67,brass,M.metal,true);
    section(-2.58,-3.02,.54,.51,steel);
    section(-2.96,-3.25,.6,.62,coal,M.paint,true);
    section(-3.23,-3.29,.45,.4,0x0d7099,M.glass,true);
    section(-.04,1.77,.84,1,large?white:brass,M.paint);
    section(-.31,-.02,.891,.876,large?red:aluminium);
    section(1.62,2.44,1.073,1.1,iron);
    section(2.4,2.61,1.12,1.112,honey,M.metal,true);
    section(2.62,2.67,1,.96,coal,M.metal,true);
    section(2.67,2.735,.889,.788,0x1678af,M.glass,true);
    section(2.735,2.793,.79,.51,turquoise,M.glass,true);
    m.rod(p(2.782,-.381,.36),p(2.806,-.381,.36),.174*r,.164*r,snow,M.light,7,true);
    if(!large)return;
    for(const z of [-2.32,-1.96,.14,1.57,2.08])
      section(z,z+.096,z<0?.747:z<1?.912:1.101,z<0?.747:z<1?.912:1.101,brass);
    for(let i=0;i<22;i++){
      const a=i*TAU/22,u=cos(a),v=sin(a);
      m.rod(p(2.57,u*1.048,v*1.048),p(2.65,u*1.048,v*1.048),.088,.077,white,M.metal,5,true);
      if(i%2===0)m.rod(p(-2.33,.68*u,.68*v),p(-1.96,.68*u,.68*v),.071,.074,aluminium,M.metal,4);
    }
    const finder=m.at(0,r*1.23,-.27*r);
    for(const z of [-.47,.72])m.rod(p(z,0,.68),p(z,0,1.23),.146,.115,iron,M.metal,5);
    finder.rod(p(-.83),p(1.24),.296,.373,iron,M.metal,8);
    finder.rod(p(1.21),p(1.36),.405,.47,honey,M.metal,8,true);
    finder.rod(p(1.37),p(1.41),.337,.337,ice,M.glass,8,true);
  }

  function telescope(m,world){
    m.turn([[-.17,2.3,iron],[.38,2.29,steel],[.55,1.81,aluminium],[.82,1.76,coal],
      [1.01,1.48,honey],[1.23,1.15,iron],[2.67,.961,steel],[2.97,1.52,brass]],20,M.metal);
    const barrel=world.move(m.at(0,5.51,0),t=>[0,0,0,-.806-.46*sin(.513*t+.41)]);
    barrel.turn([[-2.63,1.48,iron],[-2.46,1.59,red],[-2.09,1.52,brass]],18,M.metal);
    for(const s of both){
      barrel.rod([s,-2.3,0],[s*2.08,0,0],.57,.356,iron,M.metal,8,true);
      barrel.rod([s*1.12,0,0],[s*2.36,0,0],.715,.736,brass,M.metal,14,true);
      barrel.rod([s*2.36,0,0],[s*2.53,0,0],.47,.43,steel,M.metal,12,true);
      barrel.rod([s*1.41,0,-1.72],[s*1.41,-1.02,-4.03],.15,.121,iron,M.metal,7,true);
      barrel.rod([s*1.41,-1.02,-4.03],[s*1.41,-2.16,-3.89],.21,.19,red,M.paint,7,true);
    }
    optic(barrel,2.06,.231,24,true);
  }

  function lookout(m,world){
    // Outriggers end in gusseted crossheads underneath the platform.
    for(const x of [-6.4,-2.23,2.23,6.4]){
      const arm=m.at(x,0,0);
      arm.box(0,-.68,0,.43,1.17,13.55,iron,M.metal);
      arm.box(0,-1.1,0,.68,.145,13.52,aluminium,M.metal);
      arm.rod([0,-11.8,-4.7],[0,-1.09,5.96],.52,.38,iron,M.metal,8,true);
      arm.rod([0,-9.6,-3.1],[0,-1.09,1.88],.226,.298,steel,M.metal,7);
      arm.rod([0,-6.32,.68],[0,-1.09,-2.42],.166,.22,aluminium,M.metal,7);
      arm.box(0,-1.22,5.89,.83,.62,1.12,brass,M.metal);
      arm.box(0,-1.11,1.92,.85,.67,.91,steel,M.metal);
      for(const s of both)arm.rod([0,-1.18,5.88],[s*.52,-1.18,5.88],.154,.154,honey,M.metal,6,true);
    }
    m.box(0,-.13,0,15,.24,13.6,steel,M.metal);
    for(let i=-22;i<=22;i++)m.box(i*.33,0,0,.172,.07,13.49,aluminium,M.metal);
    for(const s of both)m.box(0,-.67,6.73*s,15.23,1.17,.23,iron,M.metal);
    const railing=(a,w,n)=>{
      const step=w/n;
      a.box(0,1.34,0,w+.12,.137,.16,white,M.metal);
      a.box(0,.14,0,w,.126,.19,iron,M.metal);
      for(let j=0;j<=n;j++){
        const x=step*j-w*.5;
        a.box(x,.638,0,.086,1.44,.14,aluminium,M.metal);
        if(!j)continue;
        a.quad([x-step+.04,.188,0,0x287a98],[x-.04,.188,0,0x428baa],
          [x-.04,1.26,0,0xb9eff3],[x-step+.04,1.26,0,0x72bed4],null,M.glass);
        a.box(x-step*.5,1.22,0,step-.12,.039,.036,ice,M.light);
      }
    };
    railing(m.at(0,0,6.72),14.9,10);
    for(const s of both)railing(m.at(7.43*s,0,0,s*PI/2),13.45,8);
    m.box(0,-.884,6.94,15.22,1.71,.29,iron,M.paint);
    m.box(0,-1.741,7,15.35,.122,.27,honey,M.metal);
    relief(m.at(.2,-1.46,7.1),"GEIRANGER",1.14,white,M.light,1.09);
    for(const x of [-6.51,-5.77,5.77,6.51])m.box(x,-.86,7.17,.26,.92,.17,0xff9634,M.light);
    telescope(m.at(.9,.03,-.39),world);
    for(const [x,z,c,a] of [[-5.73,5.51,red,.34],[-4.92,5.42,white,-.24],[5.29,4.87,honey,.44],[6.06,5.42,red,-.61]])
      adult(m.at(x,.04,z,a),1.85,c,iron,x<0?1:0);
  }

  function jetty(m,w,d){
    for(let j=0;j<3;j++){
      const z=(j-1)*d*.45;
      for(const s of both){
        const x=s*(w*.5-.24);
        m.rod([x,-1.96,z],[x,1.68,z],.212,.17,timber,M.wood,7,true);
        m.rod([x,1.57,z],[x,1.78,z],.198,.209,steel,M.metal,7,true);
        m.rod([x,-.15,z],[x*.45,.99,z],.087,.093,0x613720,M.wood,5);
      }
      m.box(0,.898,z,w,.299,.39,iron,M.metal);
    }
    const n=Math.ceil(d/.42);
    for(let i=0;i<n;i++)
      m.box(0,1.064,d*((i+.5)/n-.5),w,.186,d/n-.012,i%3===0?0xab7454:0x98633f,M.wood);
    m.ladder(w*.251,d*.52,-.65,1.26);
  }

  function geiranger(m,q,world){
    const crest=fjordWall(m,q,world,[[-19.35,8],[-15,18.55],[-12.8,20.05],[-4,20],
      [-1,24.6],[2,27.23],[4.12,29.52],[7.6,33.36],[10,32.7],[13.74,28.28],[16.4,22.64],[19.35,10.43]],true);
    for(const [x,w,drift] of [[1.14,.43,.19],[3.38,.68,-.38],[5.32,.44,-.13],[7.46,.86,.47],
      [9.47,.72,.48],[11.68,.56,1.09],[13.81,.32,1.46]])
      cataract(m,q,x,crest(x/.944),w,drift,true);
    for(const [x,y,z,w,h,b] of [[-16.5,0,.4,3.8,14.8,.26],[-17.9,0,4.73,2.37,9.74,.22],
      [-14.04,0,6.07,2.73,8.07,.6],[-3.13,0,5.38,3.21,11.31,-.61],[-.51,0,6.71,1.46,5.92,-.13],
      [16.41,0,3.92,2.91,12.76,-.29],[14.58,0,7.66,1.58,5.21,.49],
      [14.86,9.41,2.11,2.35,11.34,.14],[-.42,12.1,2.7,1.36,10.73,-.23]]){
      const rock=bluff(m.at(x,y,z),q,b,w,h);
      spruce(rock,q,q(3.21,5.83),false,4);
      if(w>2.65)spruce(rock.at(w*.42,-.22,.3),q,q(2.67,4.36),false,3);
    }
    for(const x of [1.23,2.16,4.42,6.13,7.74,11.52,12.91,14.2,15.47])
      spruce(m.at(x,crest(x/.944)-1.21,-1.64),q,q(2.86,4.47),false,4);
    m.box(-8.14,18.95,-1.63,10.27,3.29,7.76,0x627161,rubble);
    cabin(m.at(-9.57,20.59,-1.84),6.74,5.77,4.49,red);
    flag(m.at(-5.42,20.61,-2.24),8.09,4.13);
    lookout(m.at(-8.11,20.65,6.96),world);
    jetty(m.at(-8.74,0,9.47),8.93,7.04);
    cabin(m.at(-9.3,1.21,8.64),5.24,4.18,3.59,red);
    adult(m.at(-5.25,1.17,11.76,.63),1.68,honey);
    // The return shore exposes the lee face and the remnants of a high
    // pasture. Sheltered spruce stand on ledges below the main crest.
    for(const [x,z,r,h] of [[-13,-8.7,3.11,7.61],[-10.6,-10,3.83,12.31],
      [-5.27,-11.33,4.11,9.71],[.63,-10.51,4.44,11.74],[4.54,-9.41,3.63,17.92],
      [9.56,-8.77,3.63,15.46],[13.17,-7,3.17,8.96]]){
      const rise=bluff(m.at(x,0,z,PI),q,.39,r,h,0x697771);
      for(const u of [-.29,.34])spruce(rise.at(r*u,0,.24),q,q(3.47,6.17),false,3);
    }
  }

  function trail(m,width,rise,stairs){
    const w=width/stairs,h=rise/stairs;
    for(let i=0;i<stairs;i++)
      m.box(w*(i+.5),i*h,0,w+.018,h+.126,1.79,i%3?timber:0x9b6946,M.wood);
    for(const s of both){
      m.rod([0,-.19,s*.65],[width,rise-.19,s*.65],.139,.139,iron,M.metal,5);
      m.rod([0,1.03,s*.78],[width,rise+1.03,s*.78],.072,.072,aluminium,M.metal,5);
      for(let j=0;j<=4;j++)m.box(width*j/4,rise*j/4+.48,s*.78,.104,1.24,.11,iron,M.metal);
    }
  }

  function geirangerShore(m,q,i,world){
    if(i===0){
      const ridge=fjordWall(m,q,world,[[-13.33,5],[-9.7,12],[-4,14],[1,17.4],[6,14.86],[10,10],[13.33,4]]);
      for(let j=-3;j<=3;j++){
        const x=j*2.7+.3;
        cataract(m,q,x,ridge(x/.944),[.36,.71,.47,.86,.56,.39,.61][j+3],j*.28);
      }
      for(const x of [-11,10.91])spruce(bluff(m.at(x,0,3),q,.31,2.23,7),q,4.78);
    }else if(i===1){
      // Skageflå's turf-roofed farm, perched above its own boat landing.
      fjordWall(m,q,world,[[-13.33,1.4],[-8,9.41],[6,9.31],[9,9.73],[13.33,2]]);
      m.box(-.33,8.61,-1.58,14.76,2.28,5.32,0x65594d,rubble);
      cabin(m.at(-3.57,9.79,-1.69),5.73,4.75,4.12,red);
      cabin(m.at(3.07,9.79,-1.51,.11),4.6,4.12,3.17,0x92572e);
      flag(m.at(6.6,9.77,-1),6.46,3.11);
      for(const x of [-10.2,-7.76,9.61])spruce(bluff(m.at(x,0,3),q,0,2.73,5.46),q,5.08,false,4);
      trail(m.at(-6,1.11,6.19),12.39,8.56,36);
      for(const x of [-6,6.39])jetty(m.at(x,0,7.48),3.64,4.29);
      m.box(6.39,9.54,3.66,2.06,.39,5.88,timber,M.wood);
      for(const z of [1.41,6.45])m.rod([6.39,0,z],[6.39,9.64,z],.18,.18,timber,M.wood,6);
      adult(m.at(6.39,9.79,4.86),1.61,honey);
    }else if(i===2){
      fjordWall(m,q,world,[[-13.33,7],[-9.3,14],[-4.8,10],[0,9.72],[4.21,12],[10,16],[13.33,7]]);
      for(const x of [-2.16,.41,2.27])cataract(m,q,x,10.67+x*.34,x<0?1.26:.81,.17);
      // A suspended footbridge above the cascade's apron.
      for(const s of both){
        const a=bluff(m.at(8.49*s,0,5.41),q,.13,3.55,6.92);
        for(const z of [-.51,1.71])a.rod([0,0,z],[0,5.37,z],.18,.15,timber,M.wood,6,true);
        spruce(a.at(s*1.48,-.17,-.37),q,5.22,false,4);
      }
      for(let j=0;j<22;j++){
        const at=(u,y,z)=>[u*17-8.5,6.98+y-4*u*(1-u)*1.02,z];
        const u=(j+.5)/22;
        m.box(...at(u,0,5.58),.76,.147,2.42,timber,M.wood);
        for(const z of [4.51,6.69]){
          const rope=v=>at(v,5.27-14.56*v*(1-v),z);
          m.rod(rope(j/22),rope((j+1)/22),.078,.078,iron,M.metal,5);
          m.rod(rope(u),at(u,0,z),.039,.039,steel,M.metal,4);
          m.rod(at(j/22,1.12,z),at((j+1)/22,1.12,z),.061,.061,honey,M.metal,4);
        }
      }
      adult(m.at(.48,6.07,5.59),1.87,red);
    }else if(i===3){
      const a=atlas.pad(m.at(0,0,-2.44),q,world,{r:12.45,h:2.1,ratio:.71,top:lichen,color:schist});
      cabin(a.at(-3.38,0,0),6.73,6.09,4.86,0xba3827);
      flag(a.at(1.02,0,1.26),8.64,4.39);
      for(const [x,z,h] of [[-7.75,-1.13,9.68],[4.02,-1.33,12],[6.63,1.13,8.41],[7.31,-2.06,6.56]])
        spruce(a.at(x,0,z),q,h);
      jetty(m.at(-3.36,0,6.39),6.71,7.03);
      for(const t of [-1,1]){
        // The hull sampler includes the local still-water datum, unlike
        // the jetty. Keep freeboard through the short waves beside it.
        const boat=world.move(m.at(5.41,-m.y,7.19+t*1.47,PI*.49),
          u=>[0,.061,.6*sin(.56*u+t),.027*sin(u),0,.029*sin(1.66*u+t)],
          {length:6.16,beam:1.04,draft:.19});
        const col=t>0?red:honey;
        boat.turn([[-.36,.23,iron,0,0,9],[.13,.53,col,0,0,6],[.26,.49,col,0,0,6.29]],12,M.paint);
        boat.turn([[.26,.361,iron,0,0,1.72],[.34,.34,coal,0,0,1.77]],9,M.paint);
        adult(boat.at(0,-.48,.06),1.72,t>0?honey:red);
        boat.rod([-1.61,1.13,.27],[1.58,.11,.27],.051,.042,iron,M.metal,6);
        for(const s of both)boat.rod([s*1.38,.61-s*.43,.27],[s*1.98,.61-s*.62,.27],.14,.078,honey,M.paint,6,true);
      }
    }else{
      // The Suitor pours down a split wall across the fjord.
      fjordWall(m,q,world,[[-13.33,4],[-7,12.87],[-3.53,16.33],[1.91,14.17],[8.46,8.72],[13.33,4.5]]);
      cataract(m,q,-1.13,15.3,1.48,.46);
      cataract(m,q,-1.56,7.9,.61,-1.29);
      for(const [x,z,b,w,h] of [[-9.49,3,.48,3.86,7.2],[-6.33,5.34,-1.08,2.78,10.12],
        [4,5.29,1.16,2.83,6.73],[7.76,3.61,-.58,3.45,9.15],[11.66,3.56,-.63,1.84,4.02]]){
        const rock=bluff(m.at(x,0,z),q,b,w,h);
        spruce(rock,q,q(4.7,7.43),false,4);
        spruce(rock.at(.41*w,-.24,.21*w),q,q(2.83,4.68),false,3);
      }
    }
  }

  function binoculars(m){
    m.turn([[0,2.36,coal],[.46,2.66,steel],[.73,1.83,brass],[1.17,.63,iron],[4.73,.54,aluminium]],10,M.metal);
    m.rod([-2,4.63,0],[2,4.63,0],.72,.72,iron,M.metal,8);
    m.rod([0,4.71,-.88],[0,4.71,1.31],.83,.77,red,M.paint,10,true);
    for(const s of both){
      optic(m.at(s*1.83,5.04,0,s*.039),1.38,.271,10);
      m.rod([0,1.2,0],[s*1.59,4.11,.16],.21,.26,brass,M.metal,6);
    }
  }

  function fallsBadge(m){
    const q=stream(715);
    for(const s of both){
      const a=m.at(2.83*s,0,0),h=s<0?9.47:7.91;
      a.turn([[0,2.26,wet],[3.82,1.96,schist],[h*.76,1.73,lichen,.54*s],
        [h*.86,.987,snow,.52*s],[h,.09,ice,.61*s]],6,M.rock,false);
    }
    m.box(0,3.42,-.91,5,6.53,1.16,schist,M.rock);
    for(let j=-1;j<=1;j++){
      const x=j*1.22;
      m.at(x,0,0).turn([[0,.87,ice,.29*j,2.17],[.78,.74,snow,.31*j,1.98],
        [2.41,.54,ice,.22*j,1.53],[5.94,.37,ice,0,.54],[6.57,.51,snow,0,.26]],6,M.falls);
      for(let l=0;l<3;l++)orb(m,x+q(-.73,.73),.52,q(1.84,2.77),.72,q(.39,.71),snow,M.falls,1,5);
    }
  }

  atlas.add("geiranger",{
    main:geiranger,shore:geirangerShore,emblem:fallsBadge,barrier:binoculars,
    view:{distance:70,x:2.8,angle:.43}
  });

  // Tromsø. The ice foot has a snow lip, tide-scoured notch and tilted
  // layers. A few fissures continue across the ledge between adjacent plates.
  function floe(m,q,world,r,d,h,big=false){
    const n=big?49:23;
    const edge=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.23,.23))/n,cut=big?.038:.103;
      const w=.983-cut*(.5+.5*cos(5*a))-q(0,cut*.6);
      return [cos(a)*r*w,sin(a)*d*w,q(-.076,.071),q(.79,1.08)];
    });
    const row=(v,k,c)=>edge.map(([x,z,dip,light])=>[x*k,h*(v+dip*(1-v)),z*k,tint(c,light)]);
    const water=row(.13,1,blue),rim=row(.85,.96,ice),snowline=row(1,.943,snow);
    m.skin([row(-1.85,.86,navy),water,row(.27,.918,0x307da0),row(.54,.951,0x58b8cf),
      row(.61,.962,ice),row(.652,.959,0x47a7c7),rim],M.ice,false);
    m.skin([rim,row(.966,.973,0xe3fbff),snowline],M.snow,false);
    m.cap(snowline,[0,h,0,snow],M.snow);
    world.shoreline(m,water,r,1);
    for(let i=0;i<n;i+=big?2:4){
      const [x,,z]=water[i],s=m.at(x*.972,0,z*.972,Math.atan2(x,z));
      const b=q(.46,1.24);
      s.turn([[-1,b,blue],[.26,b*1.1,turquoise],[b*.72+.41,b*.74,ice,.13,-.14],
        [b*.79+.47,b*.59,snow,.24,-.16]],5,M.ice,false);
      for(let j=0;j<(big?3:1);j++){
        const a=s.at(q(-.76,.81),h*.91,-.039),len=h*q(.17,.61);
        a.turn([[-len,.016,ice,.046],[-len*.37,.126,opalescent],[.02,.16,snow]],5,M.ice,false);
      }
    }
    return m.at(0,h,0);
  }

  // An ice blossom is a rosette of upward-curving faceted petals. Each
  // bifurcation grows from the midrib, with a second, steeper inner whorl.
  function blossom(m,r,c=aurora,full=false){
    const row=(y,z,w,d,b)=>[[w*r,y*r,z*r,b],[0,y*r,(z+d)*r,b],[-w*r,y*r,z*r,b],[0,y*r,(z-d)*r,ice]];
    for(let j=0;j<(full?12:6);j++){
      const a=m.at(0,0,0,(j+(j>=6?.5:0))*TAU/6);
      const u=j<6?1:.56,v=j<6?.72:1.04;
      const low=row(-.08,.063,.071,.087,blue),mid=row(v*.54,.64*u,.21,.139,c);
      const top=row(v*.87,.91*u,.106,.08,snow);
      a.skin([low,mid,top],M.ice,false);
      for(let i=0;i<4;i++)a.tri(top[i],[0,v*r,u*r],top[(i+1)%4],i%2?snow:c,M.light);
      a.tri([0,.086*r,.17*r],[-.068*r,v*.54*r,(.64*u+.119)*r],
        [0,v*.54*r,(.64*u+.169)*r],c,M.light);
      a.tri([-.068*r,v*.54*r,(.64*u+.119)*r],[0,v*r,u*r],
        [0,v*.54*r,(.64*u+.169)*r],opalescent,M.light);
      if(j>=6)continue;
      for(const s of both){
        const x=s*.16*r;
        const tip=[2.5*x,.591*r,.87*r];
        a.tri([x,.351*r,.62*r],[x,.48*r,.74*r],tip,snow,M.ice);
        a.tri([x,.48*r,.74*r],[x,.42*r,.83*r],tip,c,M.light);
      }
    }
    m.turn([[-.06*r,.23*r,blue],[.71*r,.144*r,c],[1.08*r,.026*r,snow]],6,M.light,false);
  }

  function spire(m,q,r,h,lean,c=aurora,full=false){
    const rows=[[-.34,1,blue],[.12,.956,0x418ec1],[.61,.91,0x56c2e0],
      [.718,.873,ice],[.758,.854,0x63c7e4],[.944,.721,ice],[1,.65,snow]].map(([v,w,a])=>
      Array.from({length:6},(_,i)=>{
        const u=TAU*i/6,k=r*w*q(.84,1.11);
        return [v*lean+k*cos(u),h*v+.17*sin(u),k*sin(u)*.86,tint(a,q(.79,1.08))];
      }));
    m.skin(rows,M.ice,false);
    m.cap(rows.at(-1),[lean,h+.05,0,snow],M.snow);
    for(let i=0;i<6;i++){
      const [x,y,z]=rows[5][i],[u,v,w]=rows[1][i];
      const tip=[x*.925,y*.98,z*.925];
      m.tri(tip,[u*1.03,v,w*1.03],[x*1.014,y,z*1.014],i%3?ice:c,M.ice);
      if(i%2===0)m.rod([x,y,z],[.85*x+.15*u,.78*y,.85*z+.15*w],.087,.023,c,M.light,4);
    }
    blossom(m.at(lean,h,0),r*1.29,c,full);
  }

  function meridian(m,world){
    // A brass cradle ties two illuminated edges to the entrance fins.
    const r=6.01,y=6.03;
    for(const s of both){
      m.box(s*r,y/2,0,.53,y,.52,iron,M.metal);
      m.box(s*r,y/2,.27,.25,y,.15,opalescent,M.light);
      m.box(s*r,.43,0,.93,.87,1.1,aluminium,M.metal);
      m.rod([s*r,y,0],[s*r,y,-2.14],.21,.21,brass,M.metal,8);
    }
    ring(m,0,y,0,r,.413,brass,M.metal,0,PI,40);
    ring(m,0,y,.27,r,.31,opalescent,M.light,0,PI,40);
    ring(m,0,y,.2,r-.57,.098,honey,M.light,0,PI,32);
    for(let i=1;i<20;i++){
      const a=PI*i/20;
      const p=v=>[v*cos(a),y+v*sin(a),.28];
      m.rod(p(r-.51),p(r-(i%5===0?1.18:.85)),.063,.059,white,M.light,5,true);
      if(i%5===0)m.rod(p(r),[r*cos(a),y+r*sin(a),-2.09],.111,.11,brass,M.metal,6);
    }
    // A suspended prism lamp sways on the same trunnion as its cable.
    const lamp=world.move(m.at(0,y+r,0),t=>[0,0,0,.32*sin(.482*t),0,.193*sin(1.37*t)]);
    lamp.rod([0,0,0],[0,-2.19,0],.083,.067,iron,M.metal,7);
    lamp.turn([[-5.47,.07,aurora],[-4.42,1.24,turquoise],[-3.29,1.47,ice],
      [-2.46,.75,opalescent],[-2.08,.265,honey]],8,M.ice,false);
    for(let i=0;i<8;i++){
      const b=lamp.at(0,0,0,i*TAU/8);
      b.rod([.21,-2.01,0],[1.52,-3.31,0],.092,.075,honey,M.metal,6);
      b.rod([1.52,-3.31,0],[1.29,-4.42,0],.089,.091,i%2?honey:snow,M.light,6);
      b.rod([1.29,-4.42,0],[0,-5.56,0],.079,.106,white,M.light,6);
    }
    for(const z of [-2.09,-5.53])orb(lamp,0,z,0,.33,.278,honey,M.metal,.96,9);
  }

  // Eleven pairs of overlapping metal-clad roof blades. At each change
  // of pitch, the return is glass, with a strip of light along the seam.
  function blades(m){
    const heights=[28.36,26.01,23.76,21.74,19.71,17.92,16.33,15.28,16.51,18.16,19.72];
    for(let i=0;i<heights.length;i++){
      const z=11-2*i,h=heights[i],back=heights[i+1];
      for(const s of both){
        const p=(v,w,b=0,t=h)=>[s*(10.21*(1-v)+b),v*t+.29,z-w];
        const shade=s>0?0xc2daea:0xa9bbc0;
        const quad=(a,b,c,d,col,mat=M.metal)=>s>0?m.quad(a,b,c,d,col,mat):m.quad(d,c,b,a,col,mat);
        // Standing seams and short staggered metal shingles catch the light
        // differently on each side of the ridge.
        for(let l=0;l<4;l++){
          const a=.5*l,b=.5*l+.46;
          const n=Math.ceil(h/1.76);
          for(let j=0;j<n;j++){
            const t=j/n,u=(j+1)/n;
            const tone=(j+l+i)%3===1?.963:1;
            quad(p(t,a),p(t,b),p(u,b),p(u,a),tint(shade,tone));
          }
          quad(p(0,b),p(0,b+.04),p(1,b+.04),p(1,b),0x6a899c);
          if(l>0)m.rod(p(0,a,.018),p(1,a,.018),.038,.033,snow,M.metal,4);
        }
        m.rod(p(.004,0,.03),p(1,0,.03),.248,.215,snow,M.metal,6,true);
        m.rod(p(.004,1.96,.044),p(1,1.96,.044),.16,.146,opalescent,M.light,6);
        if(back){
          m.tri(p(0,2),p(1,2),p(1,2,0,back),i%2?turquoise:blue,M.glass);
          for(let j=1;j<=6;j++){
            const v=j*.143;
            m.rod(p(v,2),p(v,2,0,back),.066,.071,iron,M.metal,4);
          }
        }
        m.box(s*10.15,.42,z-1,.93,.84,1.97,steel,M.metal);
        m.box(s*10.62,.35,z-1,.083,.32,1.68,i%3?aurora:honey,M.light);
      }
      m.box(0,h+.25,z-1,.57,.45,2.1,snow,M.metal);
    }
  }

  // The pane grid is clipped against the gable, keeping the uprights
  // parallel and the side reveals intact all the way to the apex.
  function glazing(m,q,height,main){
    const cols=main?10:7,n=main?17:12,w=10.12,h=height;
    const edge=x=>.27+h*(1-abs(x)/w);
    const pane=(x,y,j)=>{
      const v=y/h;
      const ribbon=sin(5.52*v+.493*x+.43*cos(x*.61));
      const base=main?mix(navy,blue,.56+.42*ribbon):mix(violet,navy,q(.11,.87));
      const t=Math.max(0,1-abs(v-(.42+.19*sin(.39*x)))*6.13);
      const c=mix(base,main?aurora:ice,t*.82);
      if(v<.18&&q()<.34)return mix(0xff9459,white,.28+.21*sin(j));
      return tint(c,q(.77,1.13));
    };
    for(const s of both){
      for(let i=0;i<cols;i++){
        const a=s*w*i/cols,b=s*w*(i+1)/cols,u=edge(a),v=edge(b);
        const point=(x,y)=>[x,y,0];
        let last=0;
        for(let j=0;j<=n&&last<v;j++){
          const y=Math.min(v,(j+1)*h/n),c=pane(a,y,j);
          const A=point(a,last),B=point(b,last),C=point(b,y),D=point(a,y);
          const f=s>0?[A,B,C,D]:[B,A,D,C];
          if(main){
            // A band of coloured light crosses adjacent panes without
            // breaking at the mullions. Each facet retains its own tint.
            const paneLight=([x,y])=>{
              const v=y/h,center=.418+.198*sin(.39*x);
              const wave=Math.exp(-((v-center)**2)*119);
              const lower=Math.exp(-((v-center+.16)**2)*82);
              const hue=mix(mix(0x092148,0x6844a6,lower*.62),0x38f9ce,wave*.67);
              return [x,y,0,tint(mix(hue,c,.137),.694+.058*cos(i*2.7+j*.42))];
            };
            const colored=f.map(paneLight);
            m.quad(...colored,null,M.light);
          }
          else{
            m.tri(f[0],f[1],f[2],c,M.glass);
            m.tri(f[2],f[3],f[0],j%4===0?honey:mix(c,aurora,q(.17,.72)),M.glass);
          }
          if(y<v)m.rod([a,y,.032],[b,y,.032],.061,.061,steel,M.metal,4);
          last=y;
        }
        const apex=point(a,u),low=point(a,v),tip=point(b,v);
        m.tri(...(s>0?[low,tip,apex]:[low,apex,tip]),pane(a,u,i),M.glass);
        if(i>0){
          m.box(a,u/2,.112,.166,u,.237,iron,M.metal);
          m.box(a,u/2,.244,.079,u,.047,aluminium,M.metal);
        }
      }
      m.rod([s*10.24,.2,.11],[0,h+.32,.11],.43,.34,white,M.metal,8);
      m.rod([s*9.66,.2,.26],[0,h-1.19,.26],.104,.097,snow,M.light,6);
    }
    m.box(0,h*.5,.087,.24,h,.21,iron,M.metal);
    if(main){
      m.box(0,h*.625,.41,.81,h*.624,.76,white,M.paint);
      m.box(0,h*.646,.46,7.23,.83,.76,white,M.paint);
      m.box(0,h*.625,.816,.41,h*.624,.112,snow,M.light);
      m.box(0,h*.646,.876,7.23,.41,.117,snow,M.light);
    }
    m.box(0,2.17,.23,9.78,4.34,.66,iron,M.metal);
    for(let l=-2;l<=2;l++){
      const x=l*1.79;
      ledge(m,x,2.02,.58,1.66,3.83,.1,brass,M.metal);
      face(m,x,2.04,.691,1.43,3.54,0x743c2e,M.wood);
      face(m,x,2.62,.708,1.21,1.86,l%2?0xffbd70:0xffe6a3,51);
      face(m,x,2.62,.721,.078,1.86,brass,M.metal);
      m.box(x+.54,1.46,.8,.078,.87,.13,honey,M.metal);
    }
    m.box(0,4.22,.93,10.36,.42,2.25,steel,M.metal);
    m.box(0,4.39,.94,10.48,.21,2.29,snow,M.snow);
    m.box(0,4.13,2.072,10.29,.135,.093,0xffd675,M.light);
  }

  function lampPost(m,h){
    m.turn([[-.07,.23,iron],[.38,.21,iron],[.52,.118,steel],[h-.52,.075,iron],
      [h-.42,.38,brass],[h+.26,.43,white],[h+.35,.53,iron],[h+.77,.069,iron]],8,M.metal);
    m.turn([[h-.38,.399,honey],[h+.22,.471,white]],8,M.light,false);
    for(let i=0;i<4;i++){
      const a=m.at(0,0,0,i*PI/2);
      a.rod([.39,h-.41,0],[.46,h+.27,0],.047,.062,iron,M.metal,4);
    }
  }

  function tromso(m,q,world){
    const base=floe(m,q,world,20.78,20.31,2.38,true);
    const court=base.at(0,0,0,.316),hall=court.at(0,1.53,-1.69);
    court.box(0,.71,-.99,22.26,1.62,24.76,0x697688,ashlar);
    court.box(0,1.39,-.99,22.61,.28,24.89,snow,M.snow);
    blades(hall);
    glazing(hall.at(0,0,11.021),q,28.36,true);
    glazing(hall.at(0,0,-11.021,PI),q,19.72,false);
    meridian(hall.at(0,0,13.43),world);
    court.box(0,.749,11.89,14.01,1.54,2.63,steel,ashlar);
    for(let i=0;i<8;i++){
      const y=1.5-i*.1875,z=13.39+.38*i;
      court.box(0,y*.5,z,12.67,y,.398,i%2?steel:0x788492,ashlar);
      court.box(0,y-.037,z+.14,12.71,.074,.114,white,M.paint);
      for(const s of both)if(i%2===0)
        court.box(6.09*s,y+.49,z,.12,1.19,.12,iron,M.metal);
    }
    for(const s of both){
      court.rod([6.09*s,2.63,13.22],[6.09*s,1.16,16.33],.092,.092,brass,M.metal,6,true);
      for(const z of [-8.89,-1.13,5.72])lampPost(court.at(s*11.83,0,z),3.22);
      lampPost(court.at(7.23*s,0,13.64),4.53);
    }
    for(const [x,z,r,h,c] of [[-11.49,10.66,1.92,4.87,aurora],[-13.43,8.17,1.48,2.79,ice],
      [10.03,12.94,1.63,2.62,violet],[15.27,5.27,1.81,4.93,aurora],
      [14.13,8.17,1.33,2.91,ice],[-1.79,-15.86,1.93,5.82,violet]])
      spire(court.at(x,0,z),q,r,h,.36*Math.sign(x),c,true);
    for(const [x,z,h] of [[-13.84,-7.49,12.63],[-15.17,-2.16,9.52],[-14.62,3.54,6.12],
      [13.28,-8.13,9.12],[15.33,-2.91,5.46],[7.83,-13.57,8.04],[-7.38,-13.89,6.52]])
      spruce(court.at(x,0,z),q,h,true);
    for(const [x,z,c,a] of [[-4.13,13.56,red,.2],[-3.38,13.44,honey,-.82],[2.16,12.32,blue,PI],[4.02,12.82,red,.78]])
      adult(hall.at(x,0,z,a),1.85,c,iron,1);
  }

  function seal(m,s){
    const grey=0x5d7385;
    m.turn([[-.31*s,.19*s,grey],[.08*s,.72*s,0x7d8c96,0,0,2.38],
      [.67*s,.69*s,grey,0,.29*s,2.23],[1.11*s,.42*s,0x5c7282,0,1.01*s,1.18],
      [1.32*s,.37*s,0x718490,0,1.22*s]],9,M.matte);
    orb(m,0,1.43*s,1.29*s,.465*s,.484*s,grey,M.matte,1.17,8);
    for(const t of both){
      orb(m,t*.216*s,1.54*s,1.72*s,.077*s,.094*s,coal,M.glass,1,6);
      orb(m,t*.131*s,1.31*s,1.81*s,.196*s,.153*s,aluminium,M.matte,1,6);
      m.rod([t*.53*s,.53*s,.62*s],[t*1.12*s,.031*s,.19*s],.19*s,.103*s,grey,M.matte,6,true);
      m.rod([0,.31*s,-1.26*s],[.44*t*s,.13*s,-2*s],.164*s,.204*s,grey,M.matte,6,true);
    }
    orb(m,0,1.42*s,1.976*s,.119*s,.086*s,coal,M.matte,1,6);
  }

  function cableway(m,world){
    // Interpolate the carriage and the suspended wire from the same
    // endpoints, including the shallow catenary dip at half span.
    const wire=(u,z)=>[20*u-10,7.44+8.78*u-2.27*u*(1-u),z];
    for(const s of both){
      const left=s<0,x=s*10,h=left?7.44:16.22;
      // The rope enters at a different angle at each station. The lower
      // canopy clears the trolley and the upper floor clears the gondola
      // before it rises into the bay. Both berths stay open to the span.
      const roof=left?9.12:16.22,floor=left?4.1:9.94;
      const station=m.at(x,0,0);
      station.box(0,(floor-.43)*.49,0,4.2,floor-.43,5.69,steel,ashlar);
      for(const t of both){
        station.rod([0,floor-.59,t*2.39],[0,roof,t*2.39],.29,.22,iron,M.metal,6);
        station.box(0,(roof+floor)*.5,t*2.44,4.67,roof-floor,.26,red,M.wood);
        for(let j=-1;j<=1;j++)
          windowBay(station.at(0,0,0,t<0?PI:0),j*1.39,roof-2.01,2.58,1.1,1.78,white,navy);
        if(!left)for(let y=1;y<9;y+=2.21)
          station.box(0,y,t*2.83,3.84,.71,.22,blue,M.glass);
        station.rod([0,h,t*1.22-.21],[0,h,t*1.22+.21],.45,.45,iron,M.metal,8,true);
        station.rod([0,floor,t*1.22],[0,h,t*1.22],.14,.11,steel,M.metal,5);
      }
      station.box(0,roof+.25,0,5.46,.65,6.09,snow,M.snow);
      station.box(0,floor-.25,0,5.13,.5,5.91,iron,M.metal);
      const z=1.22*s;
      for(let j=0;j<20;j++)m.rod(wire(j/20,z),wire((j+1)/20,z),.057,.057,iron,M.metal,5);
      const car=world.move(m,t=>wire(.5+.37*s*sin(.473*t),z));
      car.rod([0,0,-.28],[0,0,.28],.241,.241,steel,M.metal,8,true);
      car.rod([0,0,0],[0,-1.13,0],.122,.094,iron,M.metal,6);
      car.box(0,-2.35,0,3.06,2.56,1.92,left?red:honey,M.paint);
      car.box(0,-1.17,0,3.29,.26,2.14,aluminium,M.metal);
      car.box(0,-3.56,0,2.98,.32,1.96,iron,M.metal);
      for(const t of both){
        const a=car.at(0,0,0,t<0?PI:0);
        for(let j=-1;j<=1;j++)face(a,j*.943,-2.12,.973,.83,1.19,navy,M.glass);
        face(a.at(0,0,0,PI/2),0,-2.14,1.541,1.67,1.19,0x17457b,M.glass);
        face(a,0,-3,.977,2.93,.079,snow,M.light);
      }
    }
  }

  function polaria(m){
    for(let i=0;i<5;i++){
      const a=m.at(3.41*i-8.47,0,0),h=10.72-i*.73,w=3.31,d=4.46-.31*i,k=2.61+i*.54;
      const p=(u,v,z)=>[u*w+v*k,v*h-u*1.03,z*d];
      for(const s of both){
        const f=(u,v)=>p(u,v,s);
        const q=(A,B,C,D,c,mat)=>s>0?a.quad(A,B,C,D,c,mat):a.quad(D,C,B,A,c,mat);
        q(f(0,0),f(1,0),f(1,1),f(0,1),i%2?0xa7c8dc:0xdeefff,M.metal);
        const pane=(u,v)=>p(u,v,s*1.012);
        for(let l=0;l<3;l++){
          const v=.23+.216*l;
          q(pane(.14,v),pane(.875,v),pane(.875,v+.151),pane(.14,v+.151),l===1?turquoise:blue,M.glass);
          for(const j of [.14,.514,.875])
            a.rod(pane(j,v),pane(j,v+.151),.067,.071,white,M.metal,4);
        }
        a.rod(f(0,0),f(0,1),.124,.131,white,M.metal,5);
        a.rod(f(1,1),f(0,1),.124,.132,opalescent,M.light,5);
      }
      a.quad(p(0,1,1),p(1,1,1),p(1,1,-1),p(0,1,-1),snow,M.snow);
      a.quad(p(0,0,-1),p(0,0,1),p(0,1,1),p(0,1,-1),ice,M.ice);
      a.quad(p(1,0,1),p(1,0,-1),p(1,1,-1),p(1,1,1),aluminium,M.ice);
    }
    m.box(-2,.95,4.11,9.43,2.38,1.9,iron,M.metal);
    m.box(-2,2.27,4.36,9.72,.38,1.99,snow,M.snow);
    for(let i=-3;i<=3;i++)face(m,-2+1.24*i,.97,5.08,1.12,1.67,i%2?ice:honey,51);
  }

  function tromsoShore(m,q,i,world){
    if(i===0){
      const a=floe(m,q,world,14.61,8.52,1.71);
      for(const [x,z,r,h,l] of [[-9.16,1.39,2.48,6.51,-1],[-5.84,-2.36,2.94,12.17,-1.31],
        [-2.32,1.42,2.32,8.32,-.49],[1.26,-1.6,2.44,10.36,1.41],[6.62,-1.63,3.09,12.52,1.25],
        [7.71,2.74,2.01,4.15,-.17],[10.78,.06,1.78,7.14,.81]])
        spire(a.at(x,0,z),q,r,h,l,l<0?aurora:violet,true);
      seal(a.at(.86,0,4.73,.46),1.25);
    }else if(i===1){
      const a=floe(m,q,world,14.55,9.67,1.67);
      cableway(a.at(0,0,-1.42),world);
      for(const s of both)spire(a.at(6.26*s,0,4.91),q,1.75,4.28+s,s*.59,ice);
      spruce(a.at(-4.46,0,-4.02),q,7.43,true,4);
      spruce(a.at(4.54,0,-3.87),q,11.02,true,4);
    }else if(i===2){
      const a=floe(m,q,world,14.75,10,2.25);
      polaria(a.at(-.31,0,-1.63,.19));
      for(const s of both){
        spire(a.at(8.33*s,0,4.14),q,1.72,s+4.41,.63*s,aurora,true);
        lampPost(a.at(4.56*s,0,5.34),3.39);
      }
      seal(a.at(.42,0,6.04,-.48),1.13);
      seal(a.at(-2.39,0,5.62,.63),.87);
    }else if(i===3){
      const a=floe(m,q,world,14.56,9.33,2.87);
      cabin(a.at(-4.12,0,-.61),6.56,5.82,5.67,red,true);
      cabin(a.at(2.07,0,.24),5.18,5.66,4.13,0xe4982e,true);
      spruce(a.at(7.46,0,-1.62),q,11.78,true);
      spruce(a.at(-9.57,0,-.32),q,7.97,true);
      spire(a.at(-5.38,0,4.82),q,1.66,3.77,-.61,aurora,true);
      spire(a.at(5.83,0,4.08),q,1.41,2.77,.44,ice);
      lampPost(a.at(-1.48,0,4.21),4.3);
      adult(a.at(.38,0,5.14),1.78,blue);
      flag(a.at(8.74,0,2.03),7.1,3.86);
    }else{
      // Two grounded pans are joined by a natural arch. Shorter icicles
      // hang from the high part, leaving the water beneath the span open.
      for(const s of both){
        const a=floe(m.at(8.87*s,0,-.24),q,world,5.82,7.27,2.71);
        spire(a.at(1.11*s,0,-2.19),q,2.68,8.43+s*1.42,s*.6,aurora,true);
        spire(a.at(-.27*s,0,2.37),q,1.94,4.06-s*.98,-s*.59,violet,true);
      }
      const p=(j,r,z)=>[cos(PI*j/18)*r,1.81+1.14*r*sin(PI*j/18),z];
      for(let j=0;j<18;j++){
        m.quad(p(j,9.14,1.46),p(j+1,9.14,1.46),p(j+1,9.14,-2.28),p(j,9.14,-2.28),snow,M.snow);
        m.quad(p(j,6.11,-2.28),p(j+1,6.11,-2.28),p(j+1,6.11,1.46),p(j,6.11,1.46),blue,M.ice);
        for(const z of [-2.28,1.46]){
          const a=[p(j,6.11,z),p(j,9.14,z),p(j+1,9.14,z),p(j+1,6.11,z)];
          if(z<0)a.reverse();
          m.quad(...a,tint(ice,q(.76,1.07)),M.ice);
        }
        if(j>2&&j<15){
          const a=p(j,6.29,q(.16,1.51));
          m.rod(a,[a[0],a[1]-q(.61,2.17),a[2]],.211,.024,ice,M.ice,5);
        }
      }
      for(const j of [7,9,11])blossom(m.at(...p(j,9.08,-.32)),j===9?2.45:1.41,opalescent,true);
    }
  }

  function antlers(m){
    // Split palm and long outward beam, with shorter brow tines in front.
    m.turn([[.09,.61,white,0,1.41],[.36,1.26,0xc4a17c,0,1.44,.81],
      [1.71,1.51,0x875340,0,.42],[3.32,1.99,0x74422b],[4.57,1.93,0x995738],
      [5.24,1.41,0xcc8b54],[5.41,.54,white]],12,M.matte);
    orb(m,0,1.26,1.84,1.36,.871,0xd7b994,M.matte,.719,9);
    orb(m,0,1.63,2.39,1.03,.584,coal,M.glass,.62,9);
    for(const s of both){
      const rod=(a,b,u,v,c=white)=>m.rod([a[0]*s,a[1],a[2]],[b[0]*s,b[1],b[2]],u,v,c,M.wood,6,true);
      const points=[[1,4.5,0],[1.82,5.89,0],[3.36,6.74,-.27],[4.59,8.01,-.53],[4.87,9.96,-.63]];
      for(let i=0;i<4;i++)rod(points[i],points[i+1],.39-.063*i,.334-.07*i);
      for(const [i,x,y,z] of [[1,1.49,7.52,1.04],[2,2.58,8.9,.61],[3,3.91,10.18,.27],[3,5.73,9.14,-.26]]){
        const p=points[i],mid=[x-.09,(y+p[1])*.5,z*.51];
        rod(p,mid,.271,.201);rod(mid,[x,y,z],.21,.046);
      }
      rod([1.37,4.13,0],[3.97,5.49,.47],.763,.071,timber);
      rod([1.83,4.44,.49],[3.59,5.36,.56],.442,.05,0xe7a37a);
      orb(m,s*1.16,3.54,1.34,.384,.426,white,M.matte,.61,7);
      orb(m,s*1.16,3.53,1.54,.257,.311,coal,M.glass,.66,7);
      orb(m,s*1.07,3.62,1.69,.081,.09,snow,M.light,1,5);
      orb(m,s*.54,1.56,2.901,.218,.14,0x030f18,M.matte,.66,6);
    }
  }

  function crystalFrames(m){
    for(const s of both){
      m.box(3.11*s,.366,0,1.24,.731,6.6,navy,M.ice);
      for(let j=-1;j<=1;j++){
        const z=2.61*j,top=9.46-1.42*abs(j);
        m.rod([s*3.13,.53,z],[0,top,z],.496,.29,j?ice:aurora,M.ice,6,true);
        m.rod([s*3.13,.53,z+.33],[0,top,z+.23],.147,.091,snow,M.light,5);
      }
    }
    m.rod([0,8.01,-2.61],[0,9.46,0],.26,.24,ice,M.ice,6);
    m.rod([0,9.46,0],[0,8.01,2.61],.24,.26,ice,M.ice,6);
    m.turn([[0,.55,blue],[1.58,1.63,violet],[2.66,1.46,aurora],[5.61,.083,snow]],7,M.ice,false);
    for(let i=0;i<7;i++){
      const a=m.at(0,0,0,i*TAU/7);
      a.rod([1.46,2.66,0],[0,5.63,0],.092,.047,opalescent,M.light,5);
      a.rod([1.61,1.58,0],[1.46,2.66,0],.076,.09,ice,M.light,5);
    }
  }

  atlas.add("tromso",{
    main:tromso,shore:tromsoShore,emblem:antlers,barrier:crystalFrames,
    view:{distance:72,x:1.55,angle:-.286}
  });
})();
