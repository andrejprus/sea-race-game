(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb}}=k;
  const {atlas,ashlar,brick,rubble,stucco,turf,face,ledge,arch,hip,windowBay,adult,
    both,crown,sprays,seat,stairs,relief}=k.shore;
  const {cos,sin,PI}=Math;
  const pale=0xffedcb,stone=0xdabc91,red=0xc33c2a,cotto=0xb15635,iron=0x29343b,
    planks=0x945334,brass=0xe6a944,ivory=0xfffaeb,blue=0x1e425e,slate=0x364957,
    green=0x266555,mist=0xecfdff,sky=0x82d2f3;

  // Interpolate from the flat garden to an eroded shoreline. Broad bays
  // cut through two steep shelves and leave detached slabs at the water.
  function bank(m,q,world,h,d,phase){
    const c=phase>2?0xa4a28d:0xc2aa89,n=35,wet=mix(c,0x234348,.58);
    const cols=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.22,.22))/n;
      return [cos(a),sin(a),.58*cos(a*3+phase)+.27*sin(a*7)+q(-.15,.15),
        q(.77,1.14),q(-.068,.064)];
    });
    const row=(w,r,b,y,l,col)=>cols.map(([x,z,f,v,u])=>
      [x*(w+b*f)+.77*l*z*z,y+h*l*u,z*(r+b*f),tint(col,v)]);
    const line=row(13.71,d,1.71,.025,1,wet),lip=row(12.41,d-1.27,.77,h*.85,.63,c);
    const lawn=row(11.86,d-1.91,0,h,0,0x819846);
    m.skin([row(14.02,d,.92,-3.3,1,wet),line,row(13.49,d-.09,1.43,h*.22,.75,c),
      row(13.16,d-.98,1.24,h*.456,.89,tint(c,.8)),row(13.41,d-.67,1.37,h*.572,1,c),lip],rubble,false);
    m.skin([lip,lawn],turf);
    m.cap(lawn,[0,h,0,0x8caa52],turf);
    world.shoreline(m,line,d,1);
    for(let i=0;i<n;i+=3){
      const [x,,z]=line[i],b=m.at(.95*x,0,.95*z,q(0,PI));
      const r=q(.74,1.19),a=h*q(.31,.82);
      b.turn([[-1.85,r,wet],[a*.64,r,tint(c,.82),0,0,.54],
        [a,.67*r,c,-.17,0,.67]],5,rubble,false);
    }
    // Grass and marginal shrubs follow gaps between the boulders.
    for(let i=0;i<6;i++){
      const a=i*.97+phase, x=11.54*cos(a),z=(d-1.95)*sin(a);
      const leaf=i%2?0x688535:0x538039;
      const b=m.at(x,h,z,a);
      b.turn([[-.53,.61,0x354c25],[.18,.937,leaf],[.76,.48,0x98b74e,.21]],5,50);
      sprays(b,0,.39,0,.83,.49,leaf,5);
    }
    return m.at(0,h,0);
  }

  function apron(m,world,outline,h,col=0xd8c6a9){
    const row=(scale,y,c)=>outline.map(([x,z])=>[x*scale,y,z*scale,c]);
    const top=row(1,h,col);
    m.skin([row(.991,-3.5,0x53504a),row(.995,.33,0x636252),row(.989,.54,0x988b73),
      row(.989,h-.27,0xa3937c),row(1,h-.18,0xefdfc4),top],ashlar,false);
    m.cap(top,[0,h,0,col],ashlar);
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
      const n=Math.ceil(Math.hypot(x-u,z-v)/3);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        world.circle(m.at(x+(u-x)*f,0,z+(v-z)*f),1.16);
      }
    }
    return m.at(0,h,0);
  }

  function rail(m,w,h,c=iron){
    const n=Math.ceil(w/1.76);
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5);
      m.rod([x,-.06,0],[x,h,0],.057,.042,c,M.metal,5);
    }
    for(const y of [.48*h,h])m.rod([-w/2,y,0],[w/2,y,0],.049,.049,c,M.metal,6,true);
  }

  function lantern(m,h){
    m.turn([[-.1,.19,iron],[.39,.17,iron],[.42,.08,brass],[h-.52,.055,iron],
      [h-.42,.21,iron]],6,M.metal);
    m.turn([[h-.421,.176,0xffbb4a],[h+.032,.256,0xffe6a8]],6,M.light);
    m.turn([[h,.32,iron],[h+.21,.093,iron],[h+.32,.049,brass]],7,M.metal);
    for(const s of both)m.rod([s*.175,h-.43,0],[s*.246,h,0],.026,.03,iron,M.metal,4);
  }

  function ensign(m,h,w,swiss){
    m.rod([0,-.16,0],[0,h+.17,0],.067,.042,iron,M.metal,7,true);
    orb(m,0,h+.17,0,.101,.136,brass,M.metal,1,6);
    const f=(i,j)=>[w*i,h-w*(j*(swiss?1:.64)+.083*i+.043*sin(i*7)),w*i*.142*sin(i*8+j*.8)];
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){
      const x=Math.abs(i-5.5),y=Math.abs(j-5.5);
      const c=swiss?(Math.max(x,y)<4&&Math.min(x,y)<1.5?ivory:0xe52427):
        i<4?0x0d8858:i<8?ivory:0xe02a2e;
      m.quad(f(i/12,(j+1)/12),f((i+1)/12,(j+1)/12),
        f((i+1)/12,j/12),f(i/12,j/12),c,M.flag);
    }
  }

  // Ghibelline merlons are full-depth blocks with two sloped shoulders.
  // Leave the notch open against the sky even at the far end of a wall.
  function merlon(m,w,h,d,c){
    const x=w/2,z=d/2,profile=[[-x,h],[-x*.8,h],[0,h*.53],[x*.8,h],[x,h]];
    for(let i=0;i<4;i++){
      const [a,u]=profile[i],[b,v]=profile[i+1];
      m.quad([a,0,z],[b,0,z],[b,v,z],[a,u,z],c,ashlar);
      m.quad([b,0,-z],[a,0,-z],[a,u,-z],[b,v,-z],c,ashlar);
      m.quad([a,u,z],[b,v,z],[b,v,-z],[a,u,-z],pale,ashlar);
    }
    for(const s of both)m.quad([s*x,0,s*z],[s*x,0,-s*z],[s*x,h,-s*z],[s*x,h,s*z],c,ashlar);
  }

  // The cut corbel profile steps out below each fighting gallery.
  function brackets(m,w,n,c){
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*w;
      const shape=[[-1.35,.17],[-1.09,.29],[-.96,.29],[-.63,.54],[-.46,.54],[-.18,.79],[.02,.79]];
      const arm=(s,j,z=shape[j][1])=>[x+s*.21,shape[j][0],z];
      for(let j=1;j<shape.length;j++){
        m.quad(arm(-1,j-1),arm(1,j-1),arm(1,j),arm(-1,j),c,ashlar);
        for(const s of both)m.quad(arm(s,j-1,0),arm(s,j-1),arm(s,j),arm(s,j,0),tint(c,.87),ashlar);
      }
    }
  }

  function fort(m,q,world,w,h,keep=false){
    const r=w/2,body=keep?0xd4ae83:0xc8ad89;
    const ring=(y,a,c)=>[[a,y,-a,c],[a,y,a,c],[-a,y,a,c],[-a,y,-a,c]];
    const walk=ring(h+.38,r+.59,0x988573);
    m.skin([ring(-3.3,r+.52,0x595449),ring(.54,r+.52,0x776b56),ring(1,r+.48,0xb6a37f),
      ring(3.43,r,body),ring(h-1.2,r,body),ring(h,r,0x8c654d)],rubble,false);
    m.skin([ring(h-.23,r,stone),ring(h-.08,r+.77,stone),ring(h+.23,r+.79,pale),walk],ashlar,false);
    m.cap(walk,[0,h+.38,0,0xa58c75],ashlar);
    const count=keep?4:3;
    for(let i=0;i<4;i++){
      const a=m.at(0,0,0,i*PI/2);
      world.circle(a.at(0,0,r*.7),r*.85);
      a.box(0,h+.76,r+.41,w+1.23,.84,.71,stone,ashlar);
      a.box(0,h+1.16,r+.42,w+1.41,.13,.81,0xae673f,brick);
      brackets(a.at(0,h,r-.02),w,count+2,pale);
      const span=w+1.32;
      for(let j=0;j<count;j++){
        merlon(a.at(((j+.5)/count-.5)*span,h+1.2,r+.41),span/count*.71,keep?1.87:1.55,
          .64,tint(0xe4c89e,q(.93,1.05)));
      }
      for(const s of both){
        const x=s*(r-.26);
        for(let j=0;j<(h-3.85)/.64;j++){
          const len=j%2?.54:.91;
          face(a,s*(r-len/2),3.72+j*.64,r+.018,len,.595,tint(stone,q(.84,1.12)),ashlar);
        }
        arch(a,s*w*.184,h-4.39,r+.024,.91,2.14,pale,0x292527,.18,.114,7);
        face(a,s*w*.184,h-3.54,r+.043,.074,1.73,0x786355);
        for(let j=0;j<2;j++)face(a,x*.84,h-1.62-j*4.68,r+.035,.19,.25,0x564738);
      }
      for(let y=5.1;y<h-5.1;y+=4.43){
        const x=q(-.21,.21)*w;
        ledge(a,x,y,r-.017,.69,1.72,.083,stone,ashlar);
        face(a,x,y,r+.075,.286,1.39,0x3c312d);
        face(a,x,y+.08,r+.08,.521,.16,0x3c312d);
      }
      for(let j=0;j<(keep?42:16);j++){
        const y=q(3.61,h-1.1),x=q(-r+.58,r-.58);
        face(a,x,y,r+.009,q(.22,.91),q(.13,.25),tint(body,q(.71,1.21)),rubble);
      }
    }
    if(keep)ensign(m.at(-.84,h+.33,.7,-.28),6.42,4.36,false);
  }

  function curtain(m,w,h,world,slim=false){
    const d=slim?1.13:1.86,n=Math.round(w/(slim?2.12:2.26));
    m.box(0,(h-3.2)/2,0,w,h+3.2,d,0xc3a17c,rubble);
    m.box(0,.29,0,w,1.49,d+.16,0x7d715a,rubble);
    m.box(0,h-.3,0,w,.26,d+.31,stone,ashlar);
    m.box(0,h+.09,d*.36,w,.64,.65,0xe1be93,ashlar);
    m.box(0,h+.434,d*.36,w,.14,.71,cotto,brick);
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5);
      merlon(m.at(x,h+.476,d*.36),w/n*.684,slim?1.13:1.48,.61,stone);
      world.circle(m.at(x,0,0),1.32);
      if(!slim)arch(m,x,h-3.17,d/2+.011,.78,1.81,stone,iron,.161,.163,6);
      else face(m,x,h-1.34,d/2+.01,.26,1.05,0x382e28);
    }
  }

  // The lifting beams and deck are parallel cranks. Their pins trace the
  // same arc, so the two hanging lengths stay vertical and in tension.
  function drawbridge(m,world){
    const span=6.38,arm=5.92,rise=6.41;
    const angle=t=>1.14*(.5-.5*cos(.715*t+.81))**1.63;
    const deck=world.move(m,t=>[0,0,0,0,-angle(t)]);
    const levers=world.move(m.at(0,rise,0),t=>[0,0,0,0,-angle(t)]);
    const chains=world.move(m,t=>[0,arm*sin(angle(t)),arm*cos(angle(t))]);
    for(let j=0;j<19;j++){
      deck.box(0,0,(j+.5)*span/19,5.26,.26,span/19-.009,tint(planks,.82+.21*sin(j*4)**2),M.wood);
    }
    for(const s of both){
      const x=2.54*s;
      m.box(x,rise,-.194,.47,.74,.58,planks,M.wood);
      m.box(x,rise-.35,-.18,.6,.16,.51,iron,M.metal);
      deck.box(x,-.203,span/2,.27,.39,span,0x522e20,M.wood);
      deck.box(x,.193,span/2,.19,.164,span,iron,M.metal);
      deck.rod([x,-.41,.2],[-x,-.41,span-.2],.109,.109,iron,M.metal,5);
      for(let j=0;j<9;j++)deck.box(x,.287,.32+.71*j,.083,.074,.091,brass,M.metal);
      levers.box(x,0,1.74,.34,.36,9.12,0x754028,M.wood);
      levers.box(x,0,-2.61,.62,.65,.71,iron,M.metal);
      for(const z of [.54,5.91])levers.box(x,0,z,.41,.42,.26,iron,M.metal);
      for(const y of [0,rise]){
        m.rod([x-.44,y,0],[x+.44,y,0],.217,.217,iron,M.metal,9,true);
        chains.rod([x-.23,y,0],[x+.23,y,0],.15,.15,brass,M.metal,8,true);
      }
      chains.rod([x,0,0],[x,rise,0],.061,.061,iron,M.metal,6);
      for(let j=0;j<19;j++){
        const b=chains.at(x,(j+.5)*rise/19,0,(j%2)*PI/2);
        for(const a of both)b.rod([a*.069,-.145,0],[a*.069,.145,0],.03,.03,iron,M.metal,4);
      }
    }
  }


  function badge(m,w){
    const points=[[-.5,.1],[0,-.55],[.5,.1],[.5,.54],[-.5,.54]];
    for(let i=0;i<5;i++){
      const p=(j,r,z)=>[w*points[j%5][0]*r,w*points[j%5][1]*r,z];
      m.tri(p(i,.91,.11),p(i+1,.91,.11),[0,0,.151],red,M.paint);
      m.quad(p(i,1,0),p(i+1,1,0),p(i+1,.91,.11),p(i,.91,.11),brass,M.metal);
    }
    for(const s of both)m.box(s*w*.147,.133*w,.157,.058*w,w*.63,.063,pale);
    for(let j=0;j<4;j++)m.box(0,w*(-.086+.146*j),.164,.266*w,w*.045,.055,pale);
  }

  function barbican(m,world){
    const w=4.82,r=2.72,y=5.61,h=11.36;
    // The soffit, portcullis and paired door leaves sit at different depths.
    m.box(0,.01,-1.64,w*2,4.52,3.28,stone,rubble);
    m.box(0,.44,-1.64,w*2+.27,1.04,3.53,0x806d53,rubble);
    m.box(0,6.17,-2.36,w*2,8.17,.98,0x322c28,M.wood);
    for(const s of both){
      m.box(s*(w+r)/2,(h+2.17)/2,-1.64,w-r,h-2.17,3.28,stone,rubble);
      m.box(s*2.56,8.05,.14,.481,2.38,.14,iron);
      for(let j=0;j<7;j++)ledge(m,s*(r+.18),2.52+j*.475,0,.39,.45,.28,pale,ashlar);
      for(const y of [2.41,5.64,10.96])ledge(m,s*(r+w)/2,y,.01,w-r,.216,.25,pale,ashlar);
      lantern(m.at(s*4.12,2.38,.21),2.97);
      world.circle(m.at(s*3,0,-1.42),2.46);
    }
    for(let j=0;j<17;j++){
      const x=(j-8)*.299;
      const b=2.18,u=y+Math.sqrt(r*r-x*x);
      m.box(x,(u+b)/2,-1.75,.283,u-b,.23,tint(0x754028,1-.21*cos(j*2.7)),M.wood);
      if(j%2)m.box(x,7.23,-1.54,.135,2.57,.14,iron,M.metal);
    }
    for(const yy of [2.83,5.34,6.42,7.36])m.box(0,yy,-1.46,5.38,.18,.16,iron,M.metal);
    const p=(i,t,z)=>[t*cos(i*PI/16),y+t*sin(i*PI/16),z];
    for(let i=0;i<16;i++){
      const a=p(i,r,0),b=p(i+1,r,0),c=p(i,r,.29),d=p(i+1,r,.29);
      m.quad(a,[a[0],h,0],[b[0],h,0],b,stone,rubble);
      m.quad(c,d,p(i+1,r,-1.93),p(i,r,-1.93),0x997151,rubble);
      m.quad(c,p(i,r+.44,.29),p(i+1,r+.44,.29),d,i%2?pale:0xe9b689,ashlar);
      m.quad(p(i,r+.44,0),p(i+1,r+.44,0),p(i+1,r+.44,.29),p(i,r+.44,.29),stone);
    }
    m.box(0,h-.291,-1.61,w*2+.3,.48,3.79,pale,ashlar);
    m.box(0,9.37,-1.03,w*2,2.32,1.93,stone,rubble);
    m.box(0,2.261,.247,w+.56,.12,.554,0x824a33,M.wood);
    m.box(0,h+.16,-1.62,w*2,.53,3.22,stone,rubble);
    for(let i=-2;i<=2;i++)merlon(m.at(i*1.94,h+.39,-.27),1.35,1.52,.68,stone);
    badge(m.at(0,9.79,.029),1.91);
    drawbridge(m.at(0,2.2,.51),world);
  }

  function cypress(m,q,h){
    const r=h*q(.091,.126);
    m.rod([0,-.33,0],[0,.54*h,.08],.23,.113,0x54382a,M.wood,6);
    m.turn([[h*.132,r*.29,0x223d2b],[h*.26,r,0x2d5236],[h*.47,r*.92,0x3e6132],
      [h*.68,r*.75,0x41683e,.086],[h*.84,r*.41,0x527440,.18],[h,r*.033,0x698543,.26]],8,50);
    sprays(m,0,h*.478,0,r,h*.349,0x49713a,17);
  }

  function skiff(m,world){
    const b=world.move(m,t=>[.13*cos(t),0,.1*sin(t),.037*sin(t*.71)],{length:6.14,beam:2.06,draft:.29});
    const bow=[[.04,-3.18],[.88,-1.62],[1.04,.18],[.73,2.1],[.06,3.16],
      [-.63,2.22],[-1.02,.16],[-.87,-1.62]];
    const line=(y,w,c)=>bow.map(([x,z])=>[x*w,y+.027*z*z,z*w,c]);
    const edge=line(.62,.95,planks);
    b.skin([line(-.53,.81,iron),line(.03,.926,blue),line(.39,.989,0x28646d),
      line(.47,.996,ivory),line(.59,1,ivory),edge],M.paint,false);
    const floor=line(.11,.88,0x6d412e);
    b.skin([edge,floor],M.wood,false);
    b.cap(floor,[0,.12,0,planks],M.wood);
    for(const z of [-1.04,.32,1.5])b.box(0,.48,z,z>1?1.54:1.88,.113,.39,0xc17c4d,M.wood);
    for(const s of both){
      b.rod([s*.61,.63,-2.1],[s*.27,.66,1.84],.047,.046,planks,M.wood,6);
      b.box(s*.27,.667,1.77,.19,.05,.79,pale,M.wood);
    }
  }

  function sirmione(m,q,world){
    const c=m.at(0,0,0,.252);
    const floor=apron(c.at(-1,0,-2.01),world,[[-10,-9],[9,-9],[11,4],[9,7],[-10,7]],2.34);
    fort(c.at(7.21,0,-9.33),q,world,7.5,26.24,true);
    fort(c.at(-10.8,0,-9.1),q,world,5.64,17.13);
    fort(c.at(-10.8,0,4.91),q,world,6.6,14.31);
    fort(c.at(9.37,0,4.88),q,world,5.62,12.42);
    curtain(c.at(-2.01,0,-10.11,PI),15.84,10.27,world);
    curtain(c.at(-11.47,0,-2.34,-PI/2),11.97,9.77,world);
    curtain(c.at(9.06,0,-2.53,PI/2),11.92,8.81,world);
    const door=c.at(-.69,0,7.72);
    curtain(c.at(-7.09,0,5.56),4.12,8.42,world);
    curtain(c.at(5.96,0,5.56),3.88,8.06,world);
    barbican(door,world);
    const landing=apron(door.at(0,0,9.03),world,[[-3.23,-2.11],[3.23,-2.11],[3.82,1.36],
      [2.26,3.29],[-3.24,2.56]],2.32);
    for(const s of both){
      lantern(landing.at(s*2.93,0,-1.61),3.64);
      rail(landing.at(s*3.14,0,.22,s*PI/2),2.95,.99);
    }
    adult(landing.at(-1.36,0,.61,-.94),1.8,0x2e7277,iron,1);
    adult(landing.at(-2.1,0,1.03,1.69),1.64,cotto);
    // Keep the sheltered basin open to the lake, with a second low
    // wall enclosing its back. Moor a two-oared boat inside the basin.
    curtain(c.at(14.03,0,-8.59,PI),8.36,5.42,world,true);
    curtain(c.at(17.54,0,-.66,PI/2),15.42,4.91,world,true);
    const quay=apron(c.at(15.96,0,8.24),world,[[-1.93,-1.71],[2.43,-1.74],[1.83,2.07],[-1.93,2.51]],1.61);
    lantern(quay,3.72);
    quay.ladder(-.3,2.39,-1.83,.03,iron);
    adult(quay.at(-1.12,0,.51,1.17),1.74,ivory);
    skiff(c.at(13.14,0,10.82,.321),world);
    const garden=apron(c.at(-14.63,0,7.14),world,[[-4.71,-4.32],[-.18,-5.43],[2.23,-1.08],
      [5.51,2.51],[3.07,5.21],[-2.25,4.72],[-4.33,1.41]],1.76,0xb4a674);
    for(const [x,z,h] of [[-2.67,-2.13,11.86],[-3.05,.41,8.68],[.38,2.53,6.97]])cypress(garden.at(x,0,z),q,h);
    for(let i=-1;i<=1;i++)crown(garden,q,i*1.65+.43,.77,3.48,.93,1.12,0x8caa3c,7);
    seat(garden.at(2.86,0,2.94,-.49));
    floor.box(0,3.51,-4.2,12.07,7.02,6.3,0xe9bd88,stucco);
    hip(floor,0,7.01,-4.2,12.96,7.13,3.08,.82,0xae4a2a);
    for(let j=-2;j<=2;j++)arch(floor,j*2.33,3.47,-1.019,1.11,2.44,stone,iron);
    for(const x of [-10.8,9.37]){
      const z=x<0?8.23:7.71,y=x<0?9.13:7.61;
      const pennant=c.at(x,y,z);
      for(const s of both)pennant.rod([1.51*s,3,-.08],[1.51*s,3,.413],.088,.077,brass,M.metal,6,true);
      pennant.rod([-1.53,3,.35],[1.53,3,.35],.099,.099,iron,M.metal,6,true);
      for(let j=0;j<8;j++){
        const point=(u,v)=>[u,3-v*5.13,.353+.097*v*sin(4*u+v)];
        pennant.quad(point(-1.05,(j+1)/8),point(1.05,(j+1)/8),point(1.05,j/8),point(-1.05,j/8),0x9d2622,M.fabric);
      }
      for(const s of both)pennant.tri([0,-2.04,.35],[s*1.05,-2.91,.34],[s*1.05,-2.04,.35],red,M.fabric);
      badge(pennant.at(0,.64,.398),1.62);
    }
  }


  function grapes(m,x,z){
    for(let i=0;i<5;i++){
      const a=i*2.39,y=1.61-.128*i;
      m.rod([x+.124*cos(a),y+.156,z+.106*sin(a)],
        [x+.13*cos(a),y-.09,z+.116*sin(a)],.133,.096,i%2?0x572c63:0x815996,M.leaf,5,true);
    }
  }

  // Keep the vine rows on the contour. The offset walls extend beneath
  // one another instead of leaving space under a planted terrace.
  function vines(m,q,w,depth,h,n){
    const row=(y,s,c)=>Array.from({length:16},(_,i)=>{
      const x=cos(TAU*i/16),z=sin(TAU*i/16);
      return [s*w*x,y,s*depth*z,c];
    });
    const rim=row(h,.927,0x939a4d);
    m.skin([row(-.32,1,0x80715a),row(h-.31,.957,stone),row(h-.18,.969,pale),rim],rubble,false);
    m.cap(rim,[0,h,0,0x9bab57],turf);
    const p=(j,y)=>{const u=(j/n-.5)*1.59;return [w*u,y+h,.67*depth*Math.sqrt(1-u*u)]};
    for(let i=0;i<=n;i++){
      const a=p(i,-.08),b=p(i,2.38);
      m.rod(a,b,.106,.082,planks,M.wood,5,true);
      if(!i)continue;
      for(const y of [.91,1.66])m.rod(p(i-1,y),p(i,y),.033,.033,iron,M.metal,4);
      const [x,,z]=p(i-.5,0);
      m.rod(p(i-.5,-.06),p(i-.36,1.77),.142,.084,0x4a3228,M.wood,4);
      const f=m.at(x,h,z);
      crown(f,q,0,1.94,0,.998,.72,i%2?0x6f942f:0x507f32,6);
      sprays(f,.12,2.13,0,1.18,.61,0x83a636,7);
      grapes(f,-.14,.69);
    }
  }

  function villa(m,w,h,d,c){
    m.box(0,h/2-.16,0,w,h+.32,d,c,stucco);
    m.box(0,h-.17,0,w+.39,.34,d+.46,pale,ashlar);
    hip(m,0,h,0,w+.77,d+.8,1.94,.96,cotto);
    m.box(-w*.26,h+1.86,.02,.69,2.34,.9,stone,brick);
    m.box(-w*.26,h+3.09,.02,.85,.19,1.06,iron);
    const z=d/2+.03;
    arch(m,0,.07,z,1.81,2.97,pale,0x613a28,.17,.19,8);
    for(const s of both){
      const a=m.at(s*w*.5,0,0,s*PI/2);
      windowBay(a,0,h-2,.02,1.17,1.98,pale,blue);
      for(const j of [1.73,h-2.01]){
        if(j>2&&h<6.57)continue;
        windowBay(m,s*w*.326,j,z,1.13,1.86,pale,blue);
        for(const t of both)ledge(m,s*w*.326+.82*t,j,z,.431,1.91,.132,green,M.wood);
      }
    }
    if(h>6.56)windowBay(m,0,h-2,z,1.23,1.87,pale,blue);
  }

  function wine(m){
    for(const x of [-.65,.65]){
      const b=m.at(x,0,0);
      b.turn([[0,.414,planks],[.61,.516,0xbb7943],[1.24,.424,planks]],11,M.wood,false);
      for(const y of [.194,1.07])b.turn([[y-.05,.464,iron],[y+.06,.475,iron]],11,M.metal);
    }
  }

  function gardaShore(m,q,i,world){
    if(i===0){
      const a=bank(m,q,world,2.48,12.58,.91);
      for(let j=0;j<3;j++){
        const w=10.62-1.6*j;
        vines(a.at(-.51*j,2.17*j,-1.47*j),q,w,9.45-2.32*j,2.17,8-j);
      }
      villa(a.at(-1.22,6.51,-4.06),6.87,4.78,4.29,0xf6c385);
      cypress(a.at(7.85,2.17,-2.16),q,12.75);
      wine(a.at(.47,0,9.69));
      adult(a.at(2.49,0,9.2,-1),1.71,red);
    }else if(i===1){
      // The summer limonaia has its winter glazing removed. Pale stone
      // uprights and timber purlins frame the citrus terraces.
      const a=bank(m,q,world,2.14,11.88,1.65);
      villa(a.at(-5.41,0,-1.59),6.6,8.29,6.25,0xffd985);
      for(let j=0;j<2;j++){
        const b=a.at(3.64,0,2.94-5.3*j);
        const h=1.25+j*3;
        b.box(0,h/2,0,11.24,h,5.34,stone,rubble);
        b.box(0,h,0,11.4,.15,5.42,pale,ashlar);
        for(let l=0;l<=4;l++){
          const x=l*2.71-5.42;
          b.box(x,h+2.72,2.31,.353,5.44,.37,0xf5ebca,stucco);
          b.rod([x,h+5.42,2.51],[x,h+6.11,-2.5],.15,.14,planks,M.wood,4,true);
          b.box(x,h+3,-2.32,.19,6.13,.19,planks,M.wood);
          if(!l)continue;
          const tree=b.at(x-1.33,h,0);
          tree.rod([0,0,0],[.1,2.74,0],.18,.085,planks,M.wood,5);
          crown(tree,q,0,2.83,0,1.32,1.67,0x426a27,7);
          sprays(tree,0,2.9,0,1.37,1.59,0x619435,11);
          for(let f=0;f<6;f++){
            const angle=q(-1.31,1.41),z=cos(angle)*1.15;
            const y=q(1.98,3.47);
            tree.turn([[y-.27,.033,0xeca729,sin(angle)+.11,z],[y,.183,0xffda28,sin(angle),z],
              [y+.23,.049,0xfff463,sin(angle),z]],5,M.paint);
          }
        }
        for(const z of [-2.32,.11,2.31])b.box(0,h+5.78-.14*z,z,11.41,.21,.23,planks,M.wood);
      }
      cypress(a.at(-8.63,0,2.67),q,10.48);
      vines(a.at(-4.13,0,5.48),q,4.58,2.47,1.47,4);
      stairs(a.at(4.44,0,7.98),1.85,1.33,2.44);
    }else if(i===2){
      const a=bank(m,q,world,2.06,12.31,2.39);
      villa(a.at(.26,0,-2.73),8.74,6.98,7.24,0xffdabe);
      const b=a.at(-5.49,0,-.78);
      b.box(0,5.02,0,3.78,10.3,3.67,0xe9ca99,stucco);
      for(let j=0;j<4;j++){
        const side=b.at(0,0,0,j*PI/2);
        arch(side,0,6.92,1.911,.92,1.72,pale,iron);
        for(const s of both)side.box(s*1.52,11.66,1.52,.62,3.18,.62,pale,ashlar);
      }
      for(const y of [10.19,13.16])b.box(0,y,0,4.34,.33,4.34,stone,ashlar);
      hip(b,0,13.27,0,4.6,4.6,3.1,2.24,cotto);
      const bell=world.move(b.at(0,12.83,0),t=>[0,0,0,0,.74*sin(t*2.11)]);
      bell.turn([[-1.88,.97,0xaa7535],[-1.64,.94,brass],[-1.37,.68,0x916438],
        [-.58,.47,0xb67e36],[-.41,.21,brass],[-.03,.16,iron]],10,M.metal);
      bell.rod([0,-1.62,0],[0,-2.19,0],.06,.19,iron,M.metal,7,true);
      for(let j=0;j<3;j++)cypress(a.at(6.31+j*.93,0,j*2.44-3.57),q,10.16+j*1.69);
      vines(a.at(0,0,4.18,-.21),q,8.49,3.47,1.65,7);
      vines(a.at(-1.47,0,7.36,.14),q,5.27,2.48,.93,5);
    }else if(i===3){
      const a=apron(m.at(-.42,0,-1.26),world,[[-13,-4],[-6,-10],[7,-9],[13,-3],
        [11,5.91],[4.36,8.13],[-8,8.13],[-14,3.83]],1.54);
      villa(a.at(-5.87,0,-2.65),8.25,7.94,6.86,0xf1a064);
      villa(a.at(3.13,0,-3.93),9.16,9.86,6.33,0xffdc92);
      for(let j=0;j<3;j++){
        const b=a.at(-7.3+3.96*j,0,3.54);
        for(const x of [-1.87,1.87])b.box(x,1.56,0,.19,3.12,.21,planks,M.wood);
        for(let l=0;l<6;l++){
          const x=l*.66-1.98;
          const c=l%2?ivory:red;
          b.quad([x,3,1.04],[x+.66,3,1.04],[x+.66,3.64,-2.6],[x,3.64,-2.6],c,M.fabric);
          face(b,x+.33,2.846,1.04,.66,.31,c,M.fabric);
        }
        wine(b);
        adult(b.at(.47,0,1.86),1.72,j%2?blue:green);
      }
      vines(a.at(6.27,0,2.69,-.5),q,4.17,3.1,1.71,4);
      cypress(a.at(9.25,0,-2.11),q,13.82);
      skiff(m.at(-4.13,0,9.21,1.49),world);
      a.ladder(.31,8.22,-1.92,.1,iron);
    }else{
      const a=bank(m,q,world,3.43,12.79,4.44);
      vines(a.at(-3.31,0,-1.89,-.58),q,7.35,6.31,2.61,6);
      vines(a.at(-3.56,2.61,-2.94,-.58),q,5.61,4.56,2.19,5);
      vines(a.at(3.34,0,3.41,.81),q,6.44,3.41,1.63,6);
      const mill=a.at(-4.02,4.8,-3.76);
      mill.turn([[-.28,2.88,stone],[5.16,2.33,0xffdca2]],10,stucco,false);
      mill.turn([[5.16,2.73,cotto],[7.38,.22,0x982e23]],10,brick,false);
      arch(mill,0,.08,2.77,1.45,2.18,stone,planks);
      mill.rod([0,4.65,2.04],[0,4.65,3.49],.16,.19,iron,M.metal,7,true);
      const wheel=world.move(mill.at(0,4.65,3.33),t=>[0,0,0,0,0,.44*t]);
      for(let j=0;j<4;j++){
        const point=(r,w)=>[cos(j*PI/2)*r-sin(j*PI/2)*w,sin(j*PI/2)*r+cos(j*PI/2)*w,0];
        wheel.rod(point(0,0),point(5.36,0),.14,.085,planks,M.wood,6,true);
        wheel.quad(point(1.43,0),point(5.26,0),point(5.26,1.09),point(1.43,.57),ivory,M.fabric);
        for(let t=0;t<6;t++)wheel.rod(point(1.47+.73*t,0),point(1.47+.73*t,.58+.101*t),
          .043,.037,planks,M.wood,4);
      }
      for(const [x,z] of [[6,-5.37],[8.46,-3.12],[8.81,-.6]])cypress(a.at(x,0,z),q,q(8,13));
    }
  }

  function turret(m){
    m.box(0,2.76,0,5.45,5.52,5.45,0xc89059,rubble);
    m.box(0,.29,0,6.06,.58,6.06,stone,ashlar);
    m.box(0,5.31,0,6.38,.64,6.38,pale,ashlar);
    m.box(0,5.98,0,6.11,.88,6.11,stone,rubble);
    for(let j=0;j<4;j++){
      const b=m.at(0,0,0,j*PI/2);
      for(const x of [-2,0,2])merlon(b.at(x,6.38,2.64),1.47,1.91,.81,pale);
      for(const x of [-2.22,-.74,.74,2.22])b.rod([x,4.11,2.56],[x,5.03,3.02],.22,.31,stone,M.rock,4);
      arch(b,0,1.45,2.739,1.23,2.15,pale,iron,.16,.17,6);
      for(const x of [-1.86,1.86])face(b,x,2.41,2.743,.27,1.63,iron);
    }
  }

  function lemon(m){
    const branch=[[-3.61,.09,.04],[-1.61,3.21,.43],[.06,5.61,0],[1.98,6.54,.23],[3.77,7.64,-.05]];
    for(let i=1;i<branch.length;i++)m.rod(branch[i-1],branch[i],.32-.051*i,.27-.048*i,0x654425,M.wood,7,true);
    for(const [x,y,z,s] of [[-1.55,3.43,-.29,-1],[-.14,5.32,.03,-1],[.21,5.72,-.06,1],
      [1.9,6.52,.05,-1],[2.65,6.98,.2,1]]){
      const b=m.at(x,y,z,s*.39);
      const row=(x,y,w,c)=>[[x,y+w,-w*.16,c],[x,y+.22*w,w*.61,c],[x,y-w,0,c],[x,y-.16*w,-w*.6,c]];
      b.skin([row(0,0,.014,green),row(s*1.24,.84,1.03,0x429624),row(s*2.21,1.13,.68,0x81b837),
        row(s*2.94,1.78,.031,0x5c9b23)],50,false);
      b.rod([0,0,.06],[s*1.24,.96,.58],.061,.035,0xb6d753,M.leaf,5);
      b.rod([s*1.24,.96,.58],[s*2.86,1.72,.05],.036,.01,0xb6d753,M.leaf,5);
    }
    for(const [x,y,z,r] of [[-1.39,3.37,1.04,1.16],[1.84,6.15,.61,1.54]]){
      const b=m.at(x,y,z);
      b.rod([0,.52,-.65],[.05,-.35,0],.13,.085,0x568b22,M.wood,7);
      b.turn([[-2.77*r,.081*r,0xcb7f0f,.39],[-2.56*r,.21*r,0xe89c16,.38],
        [-2.31*r,.68*r,0xffb615,.27],[-1.61*r,r,0xffd717,.13],[-.88*r,.91*r,0xffec23],
        [-.48*r,.59*r,0xffff6b],[-.23*r,.144*r,0xffea38]],14,M.paint);
      for(let i=0;i<5;i++){
        const a=i*TAU/5;
        b.rod([0,-.23*r,0],[.42*r*cos(a),-.415*r,.42*r*sin(a)],.104,.013,0x6e9a23,M.leaf,5);
      }
    }
  }

  atlas.add("garda",{main:sirmione,shore:gardaShore,emblem:lemon,barrier:turret,view:{distance:71,angle:.04,x:4.39,height:39.44}});


  // Geneva. Each group of wisteria racemes hangs along a lateral branch.
  function blossom(m,q,h,arms=4){
    const bark=0x5c4535,leaf=0x609445,r=h*.269;
    m.turn([[-.17,h*.047,bark],[h*.26,h*.033,0x775944,-.29,.21],
      [h*.507,h*.023,bark,.16,-.19],[h*.73,.084,bark,-.02,.04]],6,M.wood,false);
    for(let i=0;i<arms;i++){
      const a=i*TAU/arms+.46,b=m.at(0,0,0,a);
      const y=q(.597,.847)*h,x=r*q(.63,.98);
      b.rod([0,h*.39,0],[x*.74,y-.68,.03],.148,.091,bark,M.wood,5);
      b.rod([x*.74,y-.68,.03],[x*1.347,y,.07],.087,.031,bark,M.wood,5);
      crown(b,q,x,y+.226,0,r*.58,.163*h,tint(leaf,q(.72,1.05)),6);
      sprays(b,x,y+.4,0,r*.71,.158*h,leaf,9);
      for(let j=0;j<6;j++){
        const s=(j%2?1:-1),u=x*(.47+.151*j),v=s*r*q(.22,.47),l=h*q(.13,.363);
        const c=j%3?0xac79e7:0x8952c8,d=q(.171,.379);
        b.rod([x,y,.03],[u,y+.05,v],.049,.029,bark,M.wood,4);
        b.turn([[y-l,.021,0xe3ceff,u+.147,v],[y-l*.61,d*.59,c,u+.06,v+.04],
          [y-l*.29,d,0xc799ff,u-.045,v],[y,d*.54,0x7742b0,u,v]],5,M.leaf);
      }
    }
  }

  function nozzle(m,world){
    m.turn([[-3.4,5.74,0x434d51],[.39,5.74,0x666a69],[.64,5.68,0x9c9b8e],
      [1.32,5.67,0xbbb9ac],[1.39,5.89,pale],[1.67,5.84,0xd7d1bf]],32,ashlar,false);
    world.circle(m,5.81);
    const top=m.at(0,1.67,0);
    top.turn([[0,2.52,slate],[.12,2.55,iron],[.16,2.28,0x8fa6a7],[.49,2.18,slate],
      [.56,1.36,0x266c82],[1,1.31,0x337488],[1.13,1.37,iron],[1.21,.89,brass],
      [1.66,.61,slate],[1.76,.66,ivory]],24,M.metal);
    for(let i=0;i<24;i++){
      const f=top.at(0,0,0,i*TAU/24);
      f.rod([0,.4,1.89],[0,.58,1.89],.083,.083,iron,M.metal,6,true);
      if(i%3===0){
        const lamp=f.at(0,0,3.83);
        lamp.box(0,.14,0,.92,.28,.84,iron,M.metal);
        lamp.rod([0,.23,.124],[0,.86,-.11],.307,.415,slate,M.metal,10);
        lamp.rod([0,.85,-.103],[0,.93,-.13],.38,.36,0xc6fffe,M.light,10,true);
        for(const s of both)lamp.box(.401*s,.41,0,.089,.51,.28,iron,M.metal);
      }
      if(i>=16&&i<=19)continue;
      f.rod([0,0,5.37],[0,.94,5.37],.053,.052,iron,M.metal,5,true);
      if(i===15)continue;
      for(const y of [.42,.91])f.rod([0,y,5.37],[1.39,y,5.187],.043,.043,slate,M.metal,5);
    }
  }

  // The head divides into accelerating falls. Keep the throat fixed at
  // the nozzle, with separate gusts acting on the two layers of spray.
  function jet(m,q,world){
    const axis=m.at(0,3.35,0);
    const p=world.move(axis,t=>[0,0,0,.128*sin(t*1.12),0,.017*cos(.961*t)]);
    const core=[[-.01,.449,sky],[2.43,.501,0x83ccf2],[9.41,.647,0xbbefff,.091],
      [16.82,.943,0xb5ebff,.21],[21.21,1.177,0xb8ecff,.386],[26.63,1.473,mist,.621],
      [30.07,1.69,0xb8ecff,1.24],[31.68,1.88,mist,1.59],[32.96,1.33,mist,2.01],
      [33.92,.62,mist,2.54],[34.11,.16,mist,2.61]];
    p.turn(core,16,M.falls);
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      p.turn(core.slice(0,9).map(([y,r,c,x=0],i)=>[y,r*q(.12,.29),j%3?mist:sky,
        x+.95*r*cos(a+.045*i),.95*r*sin(a+.045*i)]),5,j%3===0?M.light:M.falls);
    }
    for(let g=0;g<2;g++){
      const plume=world.move(axis,t=>[0,0,0,.21*sin(.82*t+g*.86),0,
        .013*sin(t*1.2+g)+.013*cos(t*1.77-g)]);
      for(let j=0;j<19;j++){
        const a=j*2.39996+.49*g,peak=q(29.1,34.23),drift=q(1.03,2.81),spread=q(.87,2.24);
        const path=u=>{
          const r=.26+spread*u*u;
          return [drift*u*u+r*cos(a),peak*u*(2-u),r*sin(a)+u*.45];
        };
        const end=q(1.08,1.41),start=q(.34,.715),c=j%3?mist:0xb8e6ff;
        const count=10;
        for(let l=0;l<count;l++){
          const u=l/count,v=(l+1)/count;
          const radius=t=>.03+.292*sin(t*PI)**1.48;
          plume.rod(path(start+(end-start)*u),path(start+(end-start)*v),
            radius(u),radius(v),c,j%7===1?M.light:M.falls,4);
        }
        // Gravity stretches droplets as they separate from the lip.
        for(let l=0;l<9;l++){
          const u=q(end,1.694),[x,y,z]=path(u);
          const f=q(.04,.119),length=q(.16,.79)*(u-.62);
          plume.rod([x,y,z],[x+.104,y-length,z],f,f*.57,c,M.falls,3);
        }
        for(let l=0;l<3;l++){
          const [x,y,z]=path(q(.811,1.14)),r=q(.092,.24);
          plume.rod([x,y,z],[x+.17,y+q(.31,.82),z],r,r*.34,mist,M.falls,4);
        }
      }
    }
    // A pressure pulse follows a ballistic arch, with droplets at the
    // top breaking into separate sprays. Each parcel starts and ends
    // deep in the main stream so the next one can take its place.
    for(let j=0;j<3;j++){
      const veil=world.move(axis,t=>{
        const u=(t*.39+j/3)%1,flight=4*u*(1-u);
        return [.31+2.01*flight,17.4+16.47*flight,.09+.45*flight,t*.71];
      });
      for(let i=0;i<32;i++){
        const a=i*2.399963, r=q(.34,.637), x=r*cos(a), z=r*sin(a), y=q(-.73,.72);
        veil.rod([x,y,z],[x+.03,y+.29,z],.086,.034,mist,i%4?M.falls:M.light,3);
      }
    }
  }

  function pump(m){
    const paint=0x226986;
    m.box(0,.17,0,1.87,.34,1.98,slate,ashlar);
    m.turn([[.32,.81,iron],[.44,.88,0x9eb7c2],[.6,.737,paint],
      [1.65,.732,paint],[1.76,.819,iron],[1.9,.813,0x71a1b2],
      [2.28,.523,paint],[2.42,.331,brass]],14,M.metal);
    for(let j=0;j<10;j++){
      const f=m.at(0,0,0,.1*TAU*j);
      f.box(0,1.079,.748,.073,.96,.094,0x205d70,M.metal);
      f.box(0,1.941,.708,.083,.086,.084,iron,M.metal);
    }
    m.rod([0,1.24,.39],[0,1.24,1.161],.481,.49,slate,M.metal,12);
    m.rod([0,1.24,1.141],[0,1.24,1.25],.541,.53,iron,M.metal,12,true);
    m.rod([0,1.24,1.24],[0,1.24,1.28],.461,.461,ivory,M.paint,14,true);
    m.rod([0,1.24,1.31],[.193,1.517,1.31],.051,.019,red,M.paint,5);
    for(let j=-4;j<=4;j++){
      const a=j*.49;
      m.rod([sin(a)*.328,1.24+cos(a)*.328,1.298],[sin(a)*.41,1.24+cos(a)*.41,1.298],
        .02,.021,iron,M.paint,4);
    }
    m.rod([0,2.39,0],[0,2.82,0],.061,.071,iron,M.metal,6);
    for(let i=0;i<12;i++){
      const a=m.at(0,2.8,0,i*TAU/12);
      a.rod([0,0,.51],[.255,0,.442],.05,.05,red,M.paint,6);
      if(i%3===0)a.rod([0,0,0],[0,0,.51],.037,.037,red,M.paint,5);
    }
  }

  // A glazed maintenance pavilion recalls the old hydraulic works.
  // Expose the paired pressure mains above the promenade in this model.
  function pumps(m){
    m.box(0,3.17,0,10.6,6.34,6.86,0xe6cfb2,ashlar);
    m.box(0,.421,0,10.89,.842,7.14,0x9c9488,ashlar);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI),b=m.at(0,0,0,s*PI/2);
      for(let i=-1;i<=1;i++){
        const x=i*3.23;
        arch(f,x,.77,3.581,2.31,4.59,pale,0x17435b,.221,.214,9);
        for(let u=-1;u<=1;u++)face(f,x+.541*u,2.83,3.624,.078,3.98,slate,M.metal);
        for(const y of [2.39,3.21,4.19])face(f,x,y,3.632,2.26,.071,0x678794,M.metal);
      }
      for(const i of both){
        arch(b,i*1.55,.59,5.466,2.12,4.86,pale,blue,.197,.167,8);
        face(b,i*1.55,2.71,5.483,.08,4.12,ivory,M.metal);
        face(b,i*1.55,3.57,5.499,2.13,.08,ivory,M.metal);
      }
      for(const x of [-5.01,5.01])ledge(f,x,3.19,3.42,.591,6.36,.349,stone,ashlar);
    }
    for(const y of [5.61,6.57])m.box(0,y,0,11.02,.237,7.29,ivory,ashlar);
    m.box(0,6.084,0,10.73,.781,7.01,green,M.paint);
    relief(m.at(0,5.786,3.534),"JET D'EAU",.54,ivory);
    hip(m,0,6.61,0,11.42,7.49,2.39,1.92,0x306364);
    m.box(0,8.96,0,5.88,1.04,1.23,slate,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s>0?0:PI);
      for(let i=-4;i<=4;i++)face(f,i*.603,9.12,.635,.53,.589,0x91cecf,M.glass);
    }
    hip(m,0,9.44,0,6.48,1.81,.59,.79,green);
    for(const j of [-3,3])m.turn([[8.41,.15,slate,j],[10.62,.092,brass,j]],6,M.metal);
  }


  function ferry(m,world){
    const deck=world.move(m.at(0,0,0,PI/2),t=>[.13*cos(.62*t),0,.49*sin(.37*t),.053*sin(.6*t)],
      {length:11.64,beam:3.74,draft:.61}).at(0,0,0,-PI/2);
    const yellow=0xffc317;
    const ring=(y,w,c)=>[[5.9*w,y+.331,0,c],[4.32*w,y+.16,1.31*w,c],[2.43*w,y,1.86*w,c],
      [-3.61*w,y,1.84*w,c],[-5.31*w,y,1.33*w,c],[-5.31*w,y,-1.33*w,c],
      [-3.61*w,y,-1.84*w,c],[2.43*w,y,-1.86*w,c],[4.32*w,y+.16,-1.31*w,c]];
    const edge=ring(1.17,.992,pale);
    deck.skin([ring(-.93,.84,0x44332f),ring(-.08,.94,red),ring(.62,.986,yellow),
      ring(.73,1,iron),ring(.92,1,yellow),edge],M.paint,false);
    deck.cap(edge,[0,1.17,0,pale],M.wood);
    deck.box(-.25,2.117,0,7.89,2.04,3.11,yellow,M.paint);
    deck.box(-.25,3.18,0,8.36,.213,3.52,ivory,M.paint);
    deck.box(.11,3.33,0,4.76,.18,2.17,slate,M.glass);
    for(const s of both){
      const f=deck.at(-.25,0,0,s===1?0:PI),b=deck.at(-.25,0,0,s*PI/2);
      for(let j=-2;j<=2;j++){
        ledge(f,j*1.52,2.369,1.556,1.421,1.14,.043,iron);
        face(f,j*1.52,2.369,1.612,1.28,1.036,blue,M.glass);
        face(f,j*1.52,2.64,1.631,1.28,.053,ivory);
      }
      for(const j of both)face(b,j*.74,2.4,3.977,1.31,1.07,blue,M.glass);
      rail(f.at(0,1.161,1.79),6.47,.31,ivory);
    }
    ensign(deck.at(-4.83,1.165,0,2.93),2.71,1.17,true);
    deck.rod([2.17,3.27,0],[2.17,4.37,0],.071,.048,iron,M.metal,6);
    orb(deck,2.17,4.37,0,.104,.18,ivory,M.light);
  }

  function geneva(m,q,world){
    const jetty=apron(m.at(-8.89,0,-1.21),world,[[-10.74,-3.11],[-8,-9.41],[3,-12.17],
      [6.82,-8.71],[10.61,-2.14],[10.81,7.84],[2.44,7.94],[-6.3,5.04],[-10.71,3.62]],1.67);
    pumps(jetty.at(-2.51,0,-3.41,.03));
    blossom(jetty.at(-7.93,0,1.17),q,8.45);
    jetty.ladder(5.43,7.95,-2.07,.03,iron);
    const root=m.at(5.17,0,4.09);
    nozzle(root,world);
    jet(root,q,world);
    for(const x of [-5.43,-2.31]){
      const f=m.at(x,1.67,3.61);
      pump(f);
      const h=x<-4?.73:1.55;
      f.rod([0,h,-.51],[0,h,-4.88],.31,.31,0x39798b,M.metal,10);
      f.rod([.52,h,0],[5.41-x,h,0],.297,.297,0x206478,M.metal,12);
      for(let j=1.12;j<4.96-x;j+=1.46)f.rod([j,h,0],[j+.12,h,0],.37,.37,iron,M.metal,10,true);
    }
    ensign(jetty.at(4.62,0,-5.27,-.093),10.57,3.26,true);
    lantern(jetty.at(-4.87,0,4.73),4.77);
    rail(jetty.at(7.85,0,7.64),4.79,.995);
    adult(jetty.at(3.35,0,6.51,-1.56),1.75,red,slate,1);
    adult(jetty.at(1.89,0,5.82,.97),1.67,ivory);
    ferry(m.at(-10.2,0,10.74,-.244),world);
    // Detached boulders protect the outer edge of the breakwater.
    for(let i=0;i<32;i++){
      const x=1.09+i*.513,z=.56-.153*i+q(-1.09,.84);
      const h=q(.65,1.97),r=q(.72,1.67),c=tint(0x958674,q(.84,1.17));
      const b=m.at(x,0,z,q(0,PI));
      b.turn([[-2,r*1.21,0x454947],[.27,r,0x696b60],[h*.76,r*.81,c,.14,-.12],
        [h,r*.51,tint(c,1.13),-.16,-.18]],6,rubble,false);
      if(i%3===0)world.circle(b,r);
    }
    const spit=apron(m.at(13.71,0,-5.81),world,[[-6.16,-2.11],[-.76,-5.95],[4.22,-4.31],
      [6.26,1.16],[3.32,2.86],[-4.68,5.41],[-7.43,4.68]],1.89);
    blossom(spit.at(.61,0,-.71),q,9.37);
    blossom(spit.at(-3.64,0,.04),q,7.58);
    seat(spit.at(1.64,0,2.06,.186));
    lantern(spit.at(4.41,0,1.07),4.17);
    rail(spit.at(-.87,0,3.93,.31),7.37,1.07);
  }

  function phare(m){
    m.turn([[-.17,3.43,0x948e80],[1.23,3.07,stone],[1.48,3.24,pale],
      [1.71,2.72,pale]],8,ashlar,false);
    const c=0xefefe4;
    m.turn([[1.71,2.56,c],[10.24,1.68,c],[10.56,2,slate],[10.91,2.43,iron],
      [11.03,2.43,c]],8,M.metal,false);
    for(let i=0;i<8;i++){
      const f=m.at(0,0,0,TAU*(i+.5)/8);
      f.rod([.96,1.61,2.38],[.65,10.37,1.57],.063,.061,0x819591,M.metal,5);
      for(let j=0;j<3;j++){
        const a=[0,2.87+2.55*j,2.316-.24*j];
        if((i+j)%3===0)f.rod(a,[0,a[1]+.836,a[2]-.083],.229,.223,blue,M.glass,7,true);
      }
      f.rod([0,10.03,1.51],[0,10.93,2.21],.12,.12,slate,M.metal,4);
      rail(f.at(0,11.02,2.17),1.81,1.04);
      f.rod([0,11,1.24],[0,13.43,1.24],.059,.063,iron,M.metal,5);
    }
    m.turn([[11.04,1.31,slate],[11.74,1.26,slate],[11.91,1.31,iron]],12,M.metal);
    m.turn([[11.91,1.14,0xffd856],[12.52,1.22,0xfffce1],[13.17,1.11,0xffd976]],12,M.light);
    m.turn([[13.16,1.51,slate],[13.31,1.61,green],[14.12,.92,0x498674],
      [14.43,.22,green],[14.61,.14,brass],[15.84,.032,iron]],12,M.metal);
  }

  // Tilt the flowerbed into its earth bank. Rotate the seconds hand
  // in its own plane, about the same hub as the two shorter hands.
  function clock(m,world){
    const tilt=.684,C=cos(tilt),S=sin(tilt);
    const p=(a,r,d)=>[r*sin(a),C*r*cos(a)+S*d,-S*r*cos(a)+C*d];
    const ring=(r,d,c)=>Array.from({length:48},(_,j)=>[...p(TAU*j/48,r,d),c]);
    const edge=ring(4.92,0,0xfab246);
    m.skin([ring(5.78,-1.68,0x43652c),ring(5.35,-.11,0x72a13b),edge],50);
    const dial=ring(4.23,.035,0x84a648);
    m.skin([edge,dial],50);
    m.cap(dial,[0,.23,.27,0xd4e083],turf);
    for(let j=0;j<60;j++){
      const a=j*TAU/60;
      const col=j%3?0xffba24:0xde3934;
      for(let l=0;l<2;l++){
        const [x,y,z]=p(a+.05*l,4.89-.45*l,.13);
        m.rod([x,y,z],p(a+.05*l,4.89-.45*l,.44),.314,.19,l?ivory:col,M.leaf,5,true);
      }
      m.rod(p(a,j%5?3.96:3.43,.21),p(a,4.191,.21),j%5?.046:.16,.114,iron,M.metal,4);
    }
    for(const [a,r] of [[-.94,2.31],[.73,3.29]])m.rod(p(a,0,.45),p(a,r,.45),.23,.1,iron,M.metal,6,true);
    const hand=world.move(m,t=>[0,0,0,0,-tilt,-t*TAU/60]);
    hand.rod([0,-1.29,.71],[0,4.21,.71],.087,.052,red,M.paint,6,true);
    m.rod([0,0,0],p(0,0,.87),.27,.23,brass,M.metal,9,true);
  }


  function kiosque(m){
    m.turn([[-.06,5.36,0xa69985],[.46,5.22,0xcac1b2],[.59,5.31,pale]],8,ashlar,false);
    for(let i=0;i<8;i++){
      const b=m.at(0,0,0,i*PI/4);
      b.turn([[.58,.26,green,0,4.52],[1.21,.22,green,0,4.52],[1.46,.11,brass,0,4.52],
        [5.36,.091,green,0,4.52],[5.83,.24,green,0,4.52]],7,M.metal);
      for(const s of both)b.rod([0,4.63,4.52],[s*1.14,5.86,4.05],.073,.063,green,M.metal,5);
      if(i!==0)rail(b.at(1.59,.59,3.83,PI/8),3.49,.97,green);
    }
    m.turn([[5.71,5.66,green],[5.91,5.79,brass],[6.06,5.67,green],
      [7.03,3.13,0x378071],[8.93,1.44,green],[9.61,.14,brass]],8,M.metal,false);
    orb(m,0,9.81,0,.24,.31,brass,M.metal);
    for(let j=0;j<3;j++)adult(m.at(-1.9+j*1.49,.59,1.31-.53*j,j*.91),1.69,[blue,red,ivory][j]);
  }

  function lemanShore(m,q,i,world){
    if(i===0){
      const a=bank(m,q,world,1.73,11.44,3.91);
      a.turn([[-.35,6.51,0x446224,0,-1.7],[3.92,4.52,0x668745,0,-4.05],
        [6.64,3.64,0x759a41,0,-4.73],[7.54,1.29,0x8db14d,0,-5.12]],14,turf);
      clock(a.at(0,3.89,1.81),world);
      for(const s of both){
        blossom(a.at(s*7.44,0,-1.82),q,10.43+s*1.23,3);
        seat(a.at(s*5.31,0,5.42,s*.33));
        lantern(a.at(s*7.55,0,4.61),4.34);
      }
    }else if(i===1){
      const a=apron(m,world,[[-14,-3],[-9,-7],[5,-7],[12,-5],[14,2],[9,6],[1,8],[-11,5]],1.61);
      phare(a.at(4.84,0,-.17));
      blossom(a.at(-8.27,0,-1.66),q,8.5);
      seat(a.at(-6.14,0,2.64));
      rail(a.at(4.84,0,6.91,.236),7.8,1.02);
      a.ladder(-1.83,7.44,-1.97,.1,iron);
      for(let j=0;j<3;j++)adult(a.at(-1.45+j*1.36,0,3.79+j*.32,-.47*j),1.69,[red,blue,green][j]);
      for(let j=0;j<15;j++){
        const x=-9+j*1.33,z=8.33+q(-1,1.6);
        m.at(x,0,z,q(0,PI)).turn([[-1.88,1.61,0x544d47],[.51,1.24,0x8e8477],
          [q(.71,1.29),.72,0xb5ab9e,.1,.21]],5,rubble,false);
      }
    }else if(i===2){
      const a=bank(m,q,world,2.28,12.37,5.81);
      kiosque(a.at(-1.11,0,-.74));
      blossom(a.at(7.23,0,-1.66),q,11.63);
      blossom(a.at(-8.22,0,1.77),q,8.89,3);
      for(const s of both)seat(a.at(4.47*s,0,5.67,-s*1.29));
      lantern(a.at(1.73,0,6.71),3.69);
    }else if(i===3){
      const a=apron(m.at(0,0,-2.14),world,[[-13,-3],[-9,-8],[6,-8],[13,1],[9,6],[-8,6],[-14,3]],1.47);
      ferry(m.at(.35,0,7.18),world);
      blossom(a.at(-9.45,0,-.57),q,9.73);
      blossom(a.at(7.39,0,-2.61),q,10.03);
      for(const s of both){
        const x=s*4.38;
        a.box(x,1.9,1.34,.23,3.8,.22,green,M.metal);
        seat(a.at(x*.69,0,1.33));
        lantern(a.at(x*1.77,0,4.11),4.25);
        rail(a.at(x*1.34,0,5.71),5.51,1.02);
      }
      a.box(0,3.84,1.34,10.88,.18,4.38,green,M.metal);
      hip(a,0,3.91,1.34,10.99,4.47,.93,.91,0x437565);
      a.box(0,3.57,3.48,7.25,1.07,.2,blue,M.paint);
      relief(a.at(0,3.28,3.61),"MOUETTES",.61,ivory);
      for(let j=-1;j<2;j++)adult(a.at(j*1.44,0,3.97,j),1.74,j?red:ivory);
    }else{
      const a=bank(m,q,world,1.85,13.07,2.76);
      const b=a.at(0,0,-2.48,-.1);
      b.box(0,4.82,0,14.33,9.74,7.63,0xe6cfb0,ashlar);
      for(const y of [.5,3.45,9.67])b.box(0,y,0,14.69,.363,7.96,pale,ashlar);
      hip(b,0,9.73,0,14.89,8.01,3.86,2.84,slate);
      for(let j=-2;j<=2;j++){
        const x=j*2.83;
        arch(b,x,.21,3.839,1.79,2.91,pale,blue,.12,.19,7);
        for(const y of [5.07,8.04])windowBay(b,x,y,3.827,1.41,2.13,pale,blue);
        b.box(x,10.54,2.95,1.61,1.87,1.49,slate,M.metal);
        face(b,x,10.71,3.71,1.05,1.26,blue,M.glass);
        hip(b,x,11.43,2.95,1.83,1.66,1.1,.09,slate);
      }
      b.box(0,3.76,4.54,13.86,.19,1.69,pale,ashlar);
      rail(b.at(0,3.84,5.31),13.56,.91);
      for(const s of both){
        const f=b.at(s*7.17,0,0,s*PI/2);
        for(const x of [-1.76,1.76])for(const y of [1.71,5.12,8.01])windowBay(f,x,y,.01,1.45,2.2,pale,blue);
        blossom(a.at(7.18*s,0,4.38),q,9.41+s*1.29,3);
      }
      seat(a.at(1.34,0,6.06));
      lantern(a.at(-1.29,0,5.44),3.85);
    }
  }

  function waterCrown(m){
    m.turn([[0,2.44,0x226585],[.41,3.32,blue],[.63,3.37,brass],[1.11,3.07,0x189ac5],
      [2.41,3.34,sky],[2.67,3.61,mist]],18,M.paint);
    for(let j=0;j<9;j++){
      const b=m.at(0,0,0,TAU*j/9);
      const h=j%3===0?6.41:5.41;
      b.turn([[2.07,.966,0x50c5f5,0,2.79],[2.96,1.03,0x66d6e8,0,3.24],
        [h-.78,.493,sky,0,3.66],[h,.16,mist,0,3.91]],7,M.falls);
      orb(b,0,h+.64,4.03,.407,.566,0xc7f7ff,M.glass,1,7);
      orb(b,0,1.61,3.34,.27,.39,brass,M.metal,1,6);
    }
  }

  function jetPin(m){
    m.turn([[0,3.94,blue],[.3,4.21,brass],[.87,3.76,0x3791b3],[1.31,1.59,sky],
      [1.49,1.45,mist]],18,M.metal);
    m.turn([[1.44,.69,sky],[4.43,.57,0x72d2ef],[6.49,.654,mist,.162],
      [8.44,1.13,mist,.43],[8.98,.52,mist,.77]],10,M.falls);
    for(let j=0;j<7;j++){
      const b=m.at(0,0,0,j*TAU/7);
      b.turn([[1.13,.37,0x27a9d8,0,2.17],[2.86,.43,sky,0,2.76],[3.51,.1,mist,0,3.21]],6,M.falls);
      b.rod([0,5.69,.47],[0,8.13,1.12],.13,.29,sky,M.falls,6);
      b.rod([0,8.13,1.12],[0,7.33,1.86],.29,.063,mist,M.falls,6);
      orb(b,0,6.5,2.05,.21,.391,mist,M.glass,1,5);
    }
  }

  atlas.add("leman",{main:geneva,shore:lemanShore,emblem:jetPin,barrier:waterCrown,view:{distance:72,angle:.068,x:4.35,height:39.7}});
})();
