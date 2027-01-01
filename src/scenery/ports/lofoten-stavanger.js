(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,adult,both,face,ledge,relief,sprays,turf,tile,brick,ashlar}=k.shore;
  const {cos,sin,PI,abs}=Math;
  const white=0xfff9e9,ice=0xdcedfc,snow=0xf5fbff,slate=0x253445,ink=0x142331;
  const cobalt=0x1b528f,blue=0x286181,glass=0x20435c,iron=0x495766,steel=0xa7bec6;
  const oak=0xa66c3b,tar=0x492e28,fir=0x254942,bark=0x5e4435,hemp=0xd5a561;
  const red=0xb72d20,vermilion=0xe3412c,rust=0x842519,amber=0xf5ae26,yellow=0xffd261;
  const lamp=0xffdf8d,rescue=0xff641b,bronze=0x896441,teal=0x277870;
  const line=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  function radial(m,n,fn){
    for(let i=0;i<n;i++)fn(m.at(0,0,0,TAU*i/n),i);
  }
  function oval(m,x,y,z,w,h,d,c,mat=M.paint,n=8){
    const shape=[[-1,.16],[-.65,.78],[.03,1],[.71,.71],[1,.09]];
    m.turn(shape.map(([a,b])=>[y+a*h,b*w,c,x,z,d/w]),n,mat);
  }

  // The rock below the wrack line is stained black. The splash band and
  // exposed strata advance and recede at different rates around each cove.
  function skerry(m,q,world,w,d,h,cap=0x7d8945){
    const n=w>16?44:w>8?27:16,phase=q(0,TAU);
    const wet=0x27343f,schist=0x73787b,cold=cap===snow;
    const heads=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.18,.18))/n;
      const r=.901+.051*cos(3*a+phase)+.032*sin(7*a)+q(-.044,.013);
      return [cos(a)*w,sin(a)*d,r,q(-.09,.088),q(.69,1.18),q(-.047,.031)];
    });
    const row=(height,c,scale,breaks=1,j=0)=>heads.map(([x,z,r,y,g,b])=>{
      const f=scale+(r-.9)*breaks+b*j;
      return [x*f,height+h*y*breaks,z*f,tint(c,g)];
    });
    const surf=row(0,wet,.899),lip=row(h*.953,cold?ice:schist,.786,.65);
    m.skin([row(-3.12,wet,.866),surf,row(.21*h,wet,.904,.96,.6),
      row(.28*h,0x535e60,.9,.98,-.4),row(.45*h,schist,.841,.91,.94),
      row(.49*h,0x41494b,.814,.91,.48),row(.55*h,0x767670,.852,.91,-.9),
      row(.78*h,0x91918b,.829,.85,.67),lip],M.rock,false);
    const top=row(h,cap,.745,0);
    m.skin([lip,top],cold?M.snow:turf,false);
    m.cap(top,[0,h,0,cap],cold?M.snow:turf);
    for(let i=1;i<n;i+=w>16?2:4){
      const [x,,z]=surf[i],a=m.at(.961*x,0,.961*z,Math.atan2(x,z));
      const b=q(.5,1.18),v=h*q(.23,.71);
      a.turn([[-1.88,b,wet],[v*.3,b,wet],[v*.92,b*.97,schist,.18,0,.75],
        [v,b*.6,cold?ice:0xa59981,.24,-.1,.7]],6,M.rock,false);
    }
    world.shoreline(m,surf,Math.min(w,d*1.41),1);
    return m.at(0,h,0);
  }

  // Successive tilted fins create a sharp silhouette. Snow survives in
  // gullies down the face, so the snow line follows the folds, not a circle.
  function peak(m,q,w,d,h,lean,n=22){
    const phase=q(0,TAU);
    const ribs=Array.from({length:n},(_,i)=>{
      const a=TAU*i/n,r=q(.72,.961);
      return [cos(a)*r*w,sin(a)*r*d,r,q(-.039,.028),sin(4*a+phase),q(.79,1.082)];
    });
    const layer=(t,s)=>ribs.map(([x,z,r,j,c,g],i)=>{
      const f=Math.min(s*(1+c*.074+q(-.044,.016)),.998);
      const y=t+j*(1-t)*1.8+c*t*(1-t)*.18;
      const ridge=0x677581,base=mix(0x303b43,ridge,(r-.71)*3.25);
      const drift=(r<.794?.32:.691)+c*.184;
      const col=y>drift?(i%4?ice:snow):t<.22?0x545c58:base;
      return [x*f+lean*t+(1-t)*sin(11*t)*w*.09,y*h,z*f-d*t*.16,tint(col,g)];
    });
    const flanks=[[-.12,.93],[.08,1],[.19,.942],[.33,.79],[.5,.57],[.61,.511],
      [.664,.365],[.773,.294],[.867,.18],[.953,.114],[.985,.053]].map(a=>layer(...a));
    m.skin(flanks,M.rock,false);
    m.cap(flanks.at(-1),[lean,h,-d*.16,snow],M.snow);
  }

  function pine(m,q,h,span=4.64){
    const dx=h*q(-.153,.069);
    const trunk=t=>[dx*t*t,t*h,-.077*t*h];
    m.rod(trunk(-.07),trunk(.53),h*.043,h*.024,bark,M.wood,6);
    m.rod(trunk(.53),trunk(.956),h*.024,h*.007,tar,M.wood,5);
    for(let j=0;j<11;j++){
      const a=j*2.399+dx,v=.31+.061*j;
      const [x,y,z]=trunk(v);
      // Include the end of the outermost spray in the branch allowance.
      const r=Math.min(h*q(.118,.26)*(1.47-v),.412*(span-Math.hypot(x,z)));
      const u=x+r*sin(a),w=z+r*cos(a);
      const g=tint(fir,q(.86,1.42));
      m.rod([x,y,z],[u,y+h*.047,w],.082,.028,bark,M.wood,4);
      m.turn([[y-h*.054,.49*r,tint(g,.6),u,w],[y,.86*r,g,u,w],
        [y+h*(.098+.019*cos(a)),.141*r,tint(g,1.4),u*.93,w*.9]],5,50,false);
      if(j%2===0)sprays(m,u,y+.008*h,w,r*.838,h*.083,tint(g,1.147),4);
    }
  }

  function tuft(m,q,size){
    for(let i=0;i<18;i++){
      const a=i*2.399,h=size*q(.23,.82),r=size*q(.08,.47);
      const x=r*sin(a),z=r*cos(a),u=.08*size*cos(a),w=-.08*size*sin(a);
      m.tri([x-u,-.12,z-w],[x+u,-.12,z+w],[x*1.99,h,z*1.71],
        i%4?tint(0x778437,q(.8,1.39)):0xe1b572,M.leaf);
    }
  }

  function norway(m,h,w){
    m.rod([0,0,0],[0,h+.25,0],.086,.043,white,M.metal,6,true);
    const point=(u,v)=>[u*w/22,h-w*v/22-.011*u+.06*sin(u*.4),
      w*u/161*sin(u*.43+.056*v)];
    const ys=[0,6,7,9,10,16];
    for(let i=0;i<22;i++)for(let j=0;j<5;j++){
      const a=ys[j],b=ys[j+1];
      const c=(i===7||i===8||j===2)?0x022467:(i===6||i===9||j===1||j===3)?snow:0xc41c37;
      m.quad(point(i,b),point(i+1,b),point(i+1,a),point(i,a),c,M.flag);
    }
  }

  // Timber wharves: joists, cross bracing, wet timber and narrow deck boards.
  // Leave the water between piles open even when the sea rises.
  function wharf(m,w,d,h,n){
    const half=w*.5,edge=d*.5;
    m.box(0,h-.19,0,w,.3,d,tar,M.wood);
    const count=Math.ceil(d/.29);
    for(let i=0;i<count;i++){
      const z=d*((i+.5)/count-.5);
      m.box(0,h-.043,z,w+.092,.086,d/count-.008,tint(oak,.94+.08*cos(i*4.3)),M.wood);
    }
    for(const s of both){
      const z=s*(edge-.29);
      m.box(0,h-.41,z,w,.37,.31,bark,M.wood);
      for(let j=0;j<=n;j++){
        const x=(w-.65)*(j/n-.5);
        const a=m.at(x,0,z);
        a.turn([[-2.8,.22,ink],[.42,.22,0x302a2a],[.83,.21,tar],[h-.51,.193,bark]],7,M.wood);
        if(j<n)line(m,[x,h-.51,z],[x+(w-.65)/n,.11,z],.098,tar,M.wood,5);
        if(s<0)m.box(x,h-.41,0,.25,.39,d,bark,M.wood);
      }
    }
    return m.at(0,h,0);
  }

  function rail(m,w,h,c,n){
    for(const y of [.53*h,h])m.box(0,y,0,w+.047,.058,.068,c,M.metal);
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,h*.5,0,.068,h,.068,c,M.metal);
  }

  function buoy(m,size){
    const p=[[0,.22,ink],[.12,.3,ink],[.14,.33,rescue],[.31,.453,rescue],
      [.77,.423,rescue],[.84,.39,white],[1,.39,white],[1.12,.37,rescue],
      [1.32,.236,rescue],[1.38,.123,slate]];
    m.turn(p.map(([a,r,c])=>[a*size,r*size,c]),8,M.paint);
  }

  function casement(m,x,y,w,h,near,trim=white){
    face(m,x,y,.025,w+.22,h+.26,trim,M.wood);
    face(m,x,y,.043,w,h,glass,51);
    face(m,x,y,.054,.072,h,trim);
    for(const a of [-.155,.155])face(m,x,y+h*a,.06,w,.065,trim);
    if(!near)return;
    for(const s of both)ledge(m,x+s*(w*.5+.068),y,.061,.123,h+.22,.093,trim,M.wood);
    ledge(m,x,y+h*.5+.106,.026,w+.36,.167,.216,trim,M.wood);
    ledge(m,x,y-h*.5-.146,.026,w+.39,.192,.22,trim,M.wood);
  }

  // Chamfered bargeboards, projecting eaves, overlapping roof covering
  // and a ridge flashing are visible even from the far bank.
  function gable(m,w,d,h,rise,c,roof,drifts=false){
    const e=w*.5+.344,b=d*.5+.39,r=h+rise,low=h-.32;
    for(const s of both){
      const f=m.at(0,0,s*d*.5,s>0?0:PI);
      f.tri([-w*.5,h,0],[w*.5,h,0],[0,r,0],c,M.wood);
      for(const u of both){
        line(f,[0,r,.345],[u*e,low,.345],.137,white,M.paint,5);
        line(f,[0,r+.119,.354],[u*e,low+.119,.354],.077,roof,M.metal);
      }
      const a=m.at(0,0,0,s>0?0:PI);
      const p=(u,z,y=0)=>[e*u,r+(low-r)*u+y,z];
      a.quad(p(0,b),p(1,b),p(1,-b),p(0,-b),roof,tile);
      a.box(e,low-.041,0,.17,.211,2*b,slate,M.wood);
      if(drifts){
        let t=0;
        for(let j=0;j<11;j++){
          const z=b*(2*j/11-1),v=b*(2*(j+1)/11-1);
          const f=.891+.051*sin(j*.616+w)+.026*cos(j*s*2.08)+.013*sin(j*1.711+d);
          a.quad(p(0,v,.143),p(f,v,.097),p(t||.91,z,.097),p(0,z,.143),ice,M.snow);
          a.quad(p(t||.91,z,.097),p(t||.91,z),p(f,v),p(f,v,.097),snow,M.snow);
          t=f;
        }
      }
    }
    line(m,[0,r+.137,-b],[0,r+.137,b],.158,drifts?snow:slate,drifts?M.snow:M.metal,8);
  }

  function house(m,q,w,d,h,c,shed=false,drifts=true,near=true){
    const rise=w*.502,trim=drifts?white:0xe9e9d9;
    const roof=drifts?slate:0xae452a;
    const base=drifts?tar:0x727069;
    m.box(0,h*.5,0,w,h,d,c,M.wood);
    m.box(0,.154,0,w+.15,.307,d+.12,base,ashlar);
    gable(m,w,d,h,rise,c,roof,drifts);
    const floors=h>6.36?2:1;
    for(let j=0;j<4;j++){
      const side=j%2,span=side?d:w,f=m.at(0,0,0,j*PI*.5).at(0,0,(side?w:d)*.5);
      const n=Math.ceil(span/(near?.351:.57));
      for(let i=0;i<n;i++){
        const x=span*((i+.5)/n-.5),y=h+(side?-.321:rise*(1-(abs(x)*2+span/n)/w));
        face(f,x,y*.5,.014,span/n-.026,y,tint(c,q(.823,1.081)),M.wood);
      }
      for(const s of both){
        f.box(s*(span*.5-.073),h*.479,.016,.211,h*.958,.189,trim,M.wood);
        if(side&&near){
          line(f,[s*(span*.5-.32),.15,.442],[s*(span*.5-.32),h-.351,.442],.083,iron);
          line(f,[s*(span*.5-.32),.15,.442],[s*(span*.5-.32),.03,.754],.084,iron);
        }
      }
      if(!side)casement(f,0,h+rise*.269,1.01,1.29,near&&j===0,trim);
      const cols=span>6.91||!side?3:2;
      for(let z=0;z<floors;z++){
        for(let i=0;i<cols;i++){
          const x=((i+.5)/cols-.5)*span*.922,y=(z+.519)*h/floors;
          if(!j&&i===1){
            if(!z){
              const door=shed?2.16:1.286,dark=drifts?(shed?tar:0x61312a):teal;
              ledge(f,0,1.411,.012,door+.389,2.822,.122,white,M.wood);
              ledge(f,0,1.308,.143,door,2.616,.05,dark,M.wood);
              for(const s of both){
                line(f,[0,.28,.214],[s*(door*.5-.097),2.28,.214],.057,tint(dark,1.54),M.wood,4);
                f.box(0,s+.32+1,.213,door-.047,.135,.047,tint(dark,1.36),M.wood);
              }
              ledge(f,0,.086,.2,door+.344,.172,.434,0x89847e,M.rock);
              if(!shed)face(f,0,2.039,.278,.742,.612,0xffcb76,51);
            }else casement(f,x,y,1.335,1.577,near,trim);
          }else if(j===0||!(shed&&side&&i===1))casement(f,x,y,1.216,1.543,near&&j===0,trim);
        }
      }
      if(!j&&shed){
        ledge(f,0,h-.294,.184,w*.875,1.28,.195,0x761f1c,M.wood);
        relief(f.at(0,h-.694,.393),"LOFOTEN",.863,white);
      }
    }
    if(near){
      for(const s of shed?both:[0]){
        const lampPost=m.at(1.612*s,shed?2.597:3.164,d*.5);
        lampPost.box(0,.334,.23,.087,.109,.57,ink,M.metal);
        lampPost.turn([[-.201,.151,iron],[-.117,.169,slate],[.186,.163,iron],
          [.278,.248,slate],[.351,.072,ink]].map(([v,r,dye])=>[v,r,dye,0,.423]),7,M.metal);
        lampPost.turn([[-.102,.182,lamp,0,.423],[.187,.169,lamp,0,.423]],7,M.light);
      }
    }
    const a=m.at(w*.216,h+rise*.494,d*.19);
    a.box(0,.81,0,.703,2.49,.914,drifts?0x9a5344:0x786052,brick);
    a.box(0,2.082,0,.894,.176,1.076,slate,M.metal);
    a.box(0,2.218,0,.516,.138,.705,ink,M.metal);
  }

  // Skrei hang in pairs by the tail. Each dried fish is flattened, split
  // at the shoulder, and has pale exposed flesh and a darker outer skin.
  function stockfish(m,s,full=false){
    const skin=full?0x687751:0xa36638,pale=full?0xefdbaf:0xe9bc74;
    const profile=full?[[0,.03], [.07,.1],[.18,.117],[.32,.132],[.52,.113],[.75,.048],[.83,.035],[.97,.116]]
      :[[.08,.109],[.32,.139],[.58,.108],[.825,.037],[.978,.093]];
    const n=full?12:5;
    const rows=profile.map(([v,r])=>Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      const x=r*cos(a)*(full?1:.773)+.019*sin(v*6);
      const y=v-(v>.94?.056*(1-abs(cos(a))):0);
      return [x*s,y*s,r*s*sin(a)*(v>.87?.133:full?.703:.38),
        cos(a)<-.22?skin:cos(a)>.06?pale:tint(skin,1.26)];
    }));
    m.skin(rows,M.matte,full);
    m.cap(rows.at(-1),[0,s*.931,0,pale],M.matte);
    m.cap(rows[0],[0,s*(full?0:.119),0,0x754028],M.matte,true);
    for(const dir of both){
      const f=m.at(0,0,0,dir>0?0:PI);
      m.tri([-.079*s,s*.389,.024*dir*s],[-.182*s,s*.52,0],
        [-.038*s,.602*s,.02*dir*s],skin,M.fabric);
      if(!full)continue;
      f.rod([-.032*dir*s,.111*s,.046*s],[-.032*dir*s,.111*s,.087*s],.03*s,.024*s,yellow,M.paint,10,true);
      f.rod([-.032*dir*s,.111*s,.084*s],[-.032*dir*s,.111*s,.093*s],.019*s,.014*s,ink,M.glass,9,true);
      f.rod([.024*dir*s,.22*s,.071*s],[.049*dir*s,.342*s,.149*s],.034*s,.018*s,skin,M.fabric,6,true);
      for(let j=0;j<3;j++){
        const y=.331+j*.163;
        f.quad([-.075*dir*s,y*s,.029*s],[-.169*dir*s,(y+.064)*s,.015*s],
          [-.14*dir*s,(y+.109)*s,0],[-.063*dir*s,(y+.104)*s,.01*s],skin,M.fabric);
      }
    }
  }

  function hjell(m,w,h,d,n,world){
    for(let i=0;i<=n;i++){
      const a=m.at(w*(i/n-.5),0,0);
      for(const s of both){
        a.rod([0,0,d*s],[0,h*1.04,-.09*s*d],.163,.098,oak,M.wood,6,true);
        a.rod([0,h*.904,.11*s*d],[0,h*.942,.011*s*d],.153,.143,tar,M.fabric,6);
      }
      line(a,[0,h*.334,-d*.694],[0,h*.334,d*.694],.099,bark,M.wood);
      if(i<n)line(a,[0,h*.327,-d*.622],[w/n,h*.831,-d*.163],.081,bark,M.wood);
    }
    const p=(x,z)=>[x*w*.5,h*(.929-.941*abs(z)),z*d];
    for(const z of [-.402,0,.402]){
      m.rod(p(-1.029,z),p(1.029,z),.139,.137,hemp,M.wood,7,true);
      if(z<0&&!world)continue;
      const a=m.at(...p(0,z));
      const b=world?world.move(a,t=>[0,0,0,0,.074*sin(t*1.78+z)+.037*sin(3.84*t+z)]):a;
      const size=Math.min(2.12,h*.31),pairs=n*(world?3:2);
      for(let i=0;i<pairs;i++){
        const x=w*((i+.5)/pairs-.5)+(world?.107*(1-i%3):0);
        for(const s of both){
          const l=size*(.944+.061*cos(i*3.9+s+z));
          const u=x+s*l*.12;
          line(b,[x,.16,0],[u,-.28,.157*s],.037,tar,M.fabric,4);
          stockfish(b.at(u,-l-.156,.157*s,s*.5+sin(i*4.55)),l);
        }
      }
    }
  }

  function codMark(m){
    for(const s of both){
      m.rod([3.08*s,0,0],[3.47*s,9.17,0],.238,.155,tar,M.wood,8,true);
      line(m,[s*3.34,6.84,0],[s*1.64,8.48,0],.173,oak,M.wood,6);
      m.box(3.15*s,.279,0,1.147,.556,2.52,oak,M.wood);
      m.rod([s*3.37,8.161,0],[s*3.37,8.841,0],.327,.328,hemp,M.fabric,7,true);
    }
    m.rod([-4.1,8.53,0],[4.1,8.53,0],.217,.276,oak,M.wood,9,true);
    for(const j of [-1,0,1]){
      const h=7.15-.942*abs(j);
      const a=m.at(1.956*j,0,0,j*.63+.26);
      line(a,[0,8.79,0],[0,7.23,0],.097,hemp,M.fabric,6);
      stockfish(a.at(0,7.42-.824*h,0),h,true);
      a.rod([0,7.15,0],[0,7.53,0],.416,.41,rescue,M.fabric,9,true);
    }
  }

  function drier(m){
    const a=m.at(0,0,0,.41);
    for(const s of both)a.box(0,.204,s*2.85,9.79,.402,.58,tar,M.wood);
    hjell(a.at(0,.342,0),8.948,7.82,2.85,3);
  }

  function skiff(m,world,s,deckhouse){
    const b=world.move(m,t=>[0,.043*sin(t*1.72),.16*sin(t*.71),.029*sin(.93*t),0,.017*cos(2*t)],
      {length:s*11.54,beam:s*3.79,draft:s*1.22});
    const e=(x,y,z)=>[x*s,y*s,z*s];
    const box=(x,y,z,w,h,d,c,mat=M.paint)=>b.box(...e(x,y,z),s*w,s*h,s*d,c,mat);
    const cord=(a,d,r,c,mat=M.metal)=>line(b,e(...a),e(...d),r*s,c,mat);
    const hull=(a,y,c,t=1)=>Array.from({length:26},(_,j)=>{
      const u=j*TAU/26,v=sin(u);
      const width=(1-.31*v-.27*v*v)*1.938;
      const sheer=(v+.17)**4*.396;
      return [...e(a*width*cos(u),y+sheer*t,v*5.351*a+.34*a),c];
    });
    const deck=hull(.941,1.654,oak),coaming=hull(1,1.722,white);
    b.skin([hull(.555,-1.34,ink,0),hull(.81,-.31,rust,.26),hull(.878,.12,rust,.44),
      hull(.898,.188,white,.49),hull(.971,.592,deckhouse?cobalt:red,.73),
      hull(1.01,1.321,deckhouse?cobalt:red),hull(1.017,1.431,white),
      hull(1.016,1.624,tar),coaming,deck],M.paint);
    b.cap(deck,[0,s*1.656,0,oak],M.wood);
    for(const dir of both){
      const f=b.at(1.96*s*dir,0,0,PI*dir*.5);
      for(const z of [-2.397,-.14,1.873]){
        const x=dir*(1.943-.172*z-.05*z*z);
        cord([x,1.682,z],[x+.09*dir,1.079,z],.05,tar,M.fabric);
        if(deckhouse)buoy(b.at(...e(x+.09*dir,.49,z)),.508*s);
      }
      if(deckhouse)relief(f.at(.77*s,.741*s,.094*s),"N 59",s*.43,white);
    }
    if(!deckhouse){
      for(const z of [-2.417,-.67,1.39])box(0,1.849,z,3.027,.158,.48,hemp,M.wood);
      for(const dir of both)cord([.47*dir,2.035,-3.141],[-.81*dir,2.068,2.99],.093,oak,M.wood);
      return;
    }
    const a=b.at(0,0,.812*s);
    const row=(y,w,d,c,z=0)=>[[w,y,-d],[w,y,d],[-w,y,d],[-w,y,-d]].map(([x,v,u])=>[...e(x,v,u+z),c]);
    a.skin([row(1.56,1.273,1.46,white),row(2.435,1.235,1.41,white),
      row(2.546,1.242,1.428,slate),row(3.358,1.417,1.525,glass,.137),
      row(3.463,1.434,1.534,white,.136)],M.paint,false);
    box(0,3.566,.901,3.155,.274,3.417,white);
    box(0,3.746,.901,3.001,.153,3.339,rescue);
    for(const dir of both){
      for(const u of [-1.22,-.428,.428,1.22]){
        cord([dir*1.24,2.49,.812+u],[dir*1.413,3.453,.952+u*1.114],.052,white);
        cord([u,2.49,.812+dir*1.421],[1.121*u,3.433,.946+dir*1.53],.057,white);
      }
      cord([.161*dir,6.69,.872],[1.587*dir,1.629,-3.446],.027,tar);
      cord([.117*dir,6.78,1.008],[.05*dir,2.391,5.734],.027,tar);
      cord([1.019*dir,1.663,-3.116],[1.382*dir,4.712,-3.721],.097,amber);
      for(let j=0;j<2;j++)box(1.612*dir,1.953+.32*j,-2.636,.083,.32,.604,amber);
    }
    cord([-1.392,4.74,-3.723],[1.396,4.74,-3.723],.13,amber);
    cord([0,3.56,.84],[0,7.36,.84],.104,iron);
    cord([-1.41,5.912,.84],[1.41,5.912,.84],.083,iron);
    box(0,4.94,.84,1.62,.24,.315,white);
    oval(b,0,7.42*s,.84*s,.127*s,.211*s,.121*s,lamp,M.light,6);
    norway(b.at(...e(.71,3.796,-.297),-.44),2.71*s,1.781*s);
    adult(b.at(...e(.437,1.67,-1.842),1.69),1.742*s,rescue,slate,1);
    for(let i=0;i<3;i++)box(-.68,1.882+i*.44,-2.21,1.026,.428,.745,i===1?teal:amber);
    for(let j=0;j<26;j++){
      const p=coaming[j],v=coaming[(j+1)%26];
      const lift=p=>[p[0],p[1]+.593*s,p[2]];
      if(!(j%2))line(b,p,lift(p),.044*s,steel);
      line(b,lift(p),lift(v),.031*s,steel);
    }
  }

  function puffin(m,s,flight){
    const fly=!!flight;
    const beak=0xe8571c,eye=0x100f16;
    const o=(x,y,z,w,h,d,c,n=6)=>oval(m,x*s,y*s,z*s,w*s,h*s,d*s,c,M.matte,n);
    if(fly){
      o(0,.58,-.217,.312,.312,.746,ink);
      o(0,.458,-.101,.275,.232,.582,white);
    }else{
      o(0,.58,-.061,.354,.496,.416,ink);
      o(0,.549,.092,.331,.43,.368,white);
    }
    const a=fly?-.327:0,z=fly?.342:0;
    o(0,1.083+a,.117+z,.337,.349,.329,eye,8);
    for(const dir of both){
      const f=m.at(0,0,0,dir>0?0:PI);
      if(fly){
        const p=(u,v,w)=>[u*s*dir,v*s,w*s];
        const A=p(.095,.064,.066),B=p(.152,.028,-.417),C=p(.868,.259,.101);
        const D=p(.926,.16,-.376),E=p(1.59,.189,-.346),F=p(.922,.368,-.125);
        const wing=flight(dir);
        wing.quad(A,C,D,B,white,M.fabric);
        wing.tri(C,E,D,white,M.fabric);
        wing.tri(A,C,F,ink,M.fabric);
        wing.quad(B,A,F,D,ink,M.fabric);
        wing.tri(E,D,F,slate,M.fabric);
        wing.tri(E,F,C,ink,M.fabric);
        m.rod(p(.124,.51,-.723),p(.168,.48,-1.132),.05*s,.082*s,beak,M.paint,4,true);
      }else{
        m.turn([[.136,.056,ink,dir*.232,-.324],[.541,.143,slate,dir*.291,-.154,2.38],
          [.821,.129,ink,dir*.243,-.08,1.97],[.933,.031,ink,dir*.201,-.066]]
          .map(([y,r,c,x,z,d])=>[y*s,r*s,c,x*s,z*s,d]),6,M.matte);
        m.rod([.116*dir*s,.209*s,-.056*s],[.159*dir*s,.053*s,.211*s],
          s*.061,.088*s,beak,M.paint,4,true);
        const toes=[.052,.128,.213,.286];
        for(let i=0;i<3;i++)m.tri([toes[i]*dir*s,.01*s,.337*s],[.14*dir*s,.085*s,.067*s],
          [toes[i+1]*dir*s,.01*s,.304*s],rescue);
      }
      o(dir*.188,1.099+a,.245+z,.149,.238,.222,white,6);
      const pupil=(x,r,c)=>f.rod([.262*s,(1.163+a)*s,dir*(.359+z)*s],
        [x*s,(1.173+a)*s,dir*(.362+z)*s],s*r,s*r,c,M.paint,6,true);
      pupil(.322,.059,vermilion);
      pupil(.33,.041,eye);
    }
    const lip=(v,u,h,c)=>[[u,1.15+h],[0,1.214+h],[-u,1.15+h],[-u*.74,.941+h],[0,.917+h],[u*.74,.941+h]]
      .map(([x,y])=>[-x*s,(a+y)*s,(v+z)*s,c]);
    const bill=[lip(.348,.163,0,slate),lip(.479,.153,.012,amber),
      lip(.525,.147,.016,yellow),lip(.569,.141,.011,beak),lip(.73,.027,-.083,vermilion)];
    m.skin(bill,M.paint,false);
    m.cap(bill.at(-1),[0,(a+.921)*s,(z+.747)*s,red],M.paint);
  }

  function hamnoy(m,q,world){
    skerry(m.at(0,0,-5.24),q,world,19.77,10.32,3.126,snow);
    peak(m.at(-4.36,0,-10.944),q,11.45,7.07,29.385,2.673,39);
    peak(m.at(7.29,0,-10.792),q,8.941,6.572,21.98,-1.758,32);
    peak(m.at(-12.981,0,-8.152),q,5.204,5.219,14.01,-1.187,18);
    const jetty=wharf(m.at(0,0,1.658),34.87,11.816,3.632,11);
    house(jetty.at(-13.831,0,.64,.105),q,5.836,7.123,5.37,0xca3426);
    house(jetty.at(-5.559,0,-.013),q,8.739,8.12,8.626,0xe43c27,true);
    house(jetty.at(3.21,0,.712),q,6.217,7.012,5.941,0xb53128);
    house(jetty.at(11.608,0,-.92,-.184),q,6.563,7.817,6.925,0xd64631);
    for(const x of [-16.41,-12.724,-8.79,-4.776,-.814,16.914]){
      const a=jetty.at(x,0,5.515);
      a.rod([0,-.39,0],[0,.578,0],.217,.184,tar,M.wood,7,true);
      line(a,[0,.26,0],[0,.432,0],.224,hemp,M.fabric,7);
      if(x<0){
        buoy(a.at(0,-1.284,.522),.849);
        line(a,[0,.338,0],[0,-.278,.526],.036,hemp,M.fabric);
      }
    }
    norway(jetty.at(-17.128,0,4.724,-.284),13.728,4.287);
    const frame=wharf(m.at(8.723,0,10.584),14.509,5.983,3.631,6);
    hjell(frame.at(0,0,0),12.71,7.891,2.36,4,world);
    for(const s of both){
      const a=frame.at(7.037*s,0,0,-PI*.5);
      rail(a,5.916,1.058,oak,4);
    }
    m.ladder(-1.819,7.64,-.33,3.637,steel);
    rail(jetty.at(-16.913,0,-.145,PI*.5),9.927,1.16,white,6);
    rail(jetty.at(16.964,0,0,PI*.5),10.624,1.16,oak,6);
    adult(jetty.at(-4.69,0,4.903,1.244),1.838,amber,slate,1);
    adult(jetty.at(-3.571,0,5.152,-1.421),1.753,teal,ink,-1);
    adult(frame.at(-4.468,0,-.812,-.4),1.707,rescue,blue,1);
    for(let i=0;i<5;i++){
      const a=jetty.at(-8.66+i%2*1.387,Math.floor(i/2)*.563,4.708,.067*i);
      a.box(0,.284,0,1.251,.542,.884,i%2?teal:amber,M.paint);
      a.box(0,.509,0,1.312,.097,.933,i%2?blue:rescue,M.paint);
      face(a,0,.337,.459,.494,.108,ink);
    }
    skiff(m.at(-6.411,0,13.079,-1.349),world,1.166,true);
  }

  function skerryLight(m,world){
    m.turn([[0,3.015,slate],[.64,2.966,steel],[.851,2.633,red],[3.78,2.221,red],
      [3.781,2.22,white],[7.541,1.836,white],[7.542,1.839,red],[10.67,1.568,red],
      [10.869,1.703,rust],[11.216,2.055,slate],[11.387,2.071,iron]],18,M.paint);
    for(const [x,y,z] of [[0,2.398,2.49],[0,5.451,2.152],[0,9.347,1.719]]){
      const a=m.at(x,y,z);
      ledge(a,0,0,-.187,1,1.338,.263,white,M.wood);
      face(a,0,0,.096,.76,1.084,glass,51);
      face(a,0,0,.112,.064,1.084,white);
    }
    const a=m.at(0,11.389,0);
    radial(a,14,f=>{
      line(f,[0,0,1.981],[0,1.144,1.981],.049,slate);
      for(const y of [.591,1.122])line(f,[0,y,1.981],[.86,y,1.785],.044,iron);
      line(f,[0,0,1.412],[0,2.262,1.412],.061,red);
    });
    a.turn([[0,1.51,red],[.472,1.446,rust]],14,M.metal);
    a.turn([[2.238,1.628,ink],[2.491,1.507,red],[3.037,.444,rust],[3.284,.128,amber]],14,M.metal);
    const lens=world.move(a,t=>[0,0,0,t*1.14]);
    lens.turn([[.394,.434,steel],[.726,.586,steel],[1.146,.613,lamp],[1.81,.594,white],
      [2.26,.428,iron]],12,M.glass);
    for(const s of both){
      lens.rod([0,1.311,.41*s],[0,1.311,1.036*s],.386,.722,hemp,M.metal,12);
      lens.rod([0,1.311,1.036*s],[0,1.311,1.103*s],.721,.68,lamp,M.light,12,true);
    }
  }

  function vagan(m){
    const c=0xe0a145,roof=0x343d49;
    function nave(a,w,d,h,rise){
      a.box(0,h*.5,0,w,h,d,c,M.wood);
      a.box(0,.334,0,w+.141,.673,d+.136,0x806c60,ashlar);
      gable(a,w,d,h,rise,c,roof);
      for(const s of both){
        const f=a.at(s*.5*w,0,0,s*PI*.5);
        for(let i=0;i<5;i++){
          const x=(i-2)*d*.182,y=h*.717,l=h*.315;
          face(f,x,y-.5*l,.012,1.076,l,white);
          f.tri([x-.538,y,.012],[x+.538,y,.012],[x,y+.882,.012],white);
          face(f,x,y-.5*l,.021,.826,l-.31,glass,51);
          f.tri([x-.412,y-.151,.021],[x+.412,y-.151,.021],[x,y+.646,.021],glass,51);
          face(f,x,y-.5*l,.031,.087,l+.872,white);
          ledge(f,x,y-l,.021,1.254,.147,.194,white,M.wood);
          f.box(x-d*.09,h*.471,.049,.147,h*.939,.129,oak,M.wood);
        }
      }
    }
    nave(m,7.833,13.255,6.37,3.512);
    nave(m.at(0,0,-.471,PI*.5),5.933,14.962,5.682,3.824);
    const t=m.at(0,0,6.382);
    t.box(0,4.958,0,4.16,9.93,4.201,c,M.wood);
    for(const y of [5.141,8.094,9.792])t.box(0,y,0,4.41,.167,4.46,white,M.wood);
    radial(t,4,f=>{
      const g=f.at(0,0,2.116);
      for(const s of both){
        g.box(s*1.943,4.926,0,.215,9.828,.21,white,M.wood);
        ledge(g,s*.653,6.638,0,.899,1.786,.076,white,M.wood);
        for(let j=0;j<5;j++)face(g,s*.653,6.016+j*.292,.087,.73,.208,tar);
      }
      f.rod([0,8.933,2.123],[0,8.933,2.271],.653,.651,white,M.paint,12,true);
      line(f,[0,8.933,2.295],[.307,9.234,2.295],.051,tar);
      line(f,[0,8.933,2.295],[-.44,9.061,2.295],.051,tar);
    });
    t.turn([[9.931,3.284,roof],[10.791,1.931,slate],[14.738,.127,roof]],4,M.metal,false,true,PI*.25);
    t.box(0,15.311,0,.138,1.395,.144,yellow,M.metal);
    t.box(0,15.536,0,.941,.151,.149,yellow,M.metal);
    ledge(t,0,1.79,2.124,2.451,3.581,.228,white,M.wood);
    ledge(t,0,1.652,2.36,2.016,3.304,.104,tar,M.wood);
    for(const s of both){
      line(t,[0,4.69,2.512],[s*1.614,3.251,2.512],.172,white,M.paint);
      t.box(.662*s,1.732,2.476,.977,.093,.074,bronze,M.metal);
    }
    for(let i=0;i<3;i++)t.box(0,.101+i*.13,2.971-.194*i,3.21,.21,.46,steel,ashlar);
  }

  function lofotenShore(m,q,i,world){
    if(i===0){
      const a=skerry(m.at(-1.241,0,-2.14),q,world,12.76,9.522,7.713);
      const b=skerry(m.at(2.341,0,6.411),q,world,7.64,5.316,3.176);
      peak(m.at(3.564,0,-4.857),q,6.953,5.621,13.43,1.23);
      for(const [f,x,z,yaw,s] of [[a,-6.76,.66,.69,2.19],[a,-4.16,3.99,-.817,1.61],
        [a,-.27,3.183,-.674,1.821],[b,-2.16,1.477,-.459,1.747],[b,1.186,.875,.84,2.076]]){
        puffin(f.at(x,0,z,yaw),s);
        tuft(f.at(x-1.144,0,z+.164),q,s*.57);
      }
      // Tangent heading and pitch follow the actual ellipse. Both wings
      // pivot about the same shoulder line, including in the banked turn.
      const size=1.237;
      const flight=dir=>world.move(m,t=>{
        const u=.633*t,x=10.664*sin(u),y=12.97+1.191*sin(2*u),z=9.628*cos(u);
        const a=Math.atan2(10.664*cos(u),-9.628*sin(u)),b=-.223*cos(2*u),c=-.329;
        if(!dir)return [x,y,z,a,b,c];
        const h=.672*size,v=sin(b)*cos(c);
        return [x+h*(sin(a)*v-cos(a)*sin(c)),y+h*cos(b)*cos(c),z+h*(cos(a)*v+sin(a)*sin(c)),
          a,b,c+dir*.683*sin(t*16.02)];
      });
      puffin(flight(0),size,flight);
    }else if(i===1){
      skerry(m.at(0,0,-3.529),q,world,13.422,8.381,2.57,snow);
      peak(m.at(1.95,0,-5.932),q,8.861,6.318,17.509,1.922);
      const a=wharf(m.at(-3.416,0,1.784),12.711,8.821,2.938,5);
      house(a.at(-.47,0,-.389,.091),q,7.022,6.26,5.139,0xe29b29);
      buoy(a.at(4.713,0,2.849),1.141);
      adult(a.at(.267,0,3.578,.991),1.793,vermilion);
      skiff(m.at(1.962,0,9.232,1.231),world,.828,false);
    }else if(i===2){
      const a=skerry(m.at(-2.819,0,.464),q,world,11.926,10.839,3.23);
      skerryLight(a.at(-1.609,0,-.435),world);
      peak(m.at(6.377,0,-4.283),q,5.734,6.915,8.321,.787,16);
      tuft(a.at(-5.178,0,3.226),q,1.934);
      norway(a.at(3.764,0,3.39),6.631,3.681);
      pine(a.at(-6.377,0,-1.589),q,7.138);
    }else if(i===3){
      const a=skerry(m,q,world,14.937,14.25,2.461);
      vagan(a.at(.49,0,-1.313,-.551));
      for(const [x,z,h] of [[8.437,2.491,9.468],[-8.724,-3.355,10.201]])pine(a.at(x,0,z),q,h);
      adult(a.at(-3.749,0,8.366,.73),1.753,amber);
      adult(a.at(-2.849,0,8.14,-1.461),1.682,vermilion);
    }else{
      // The road between two islands rises steeply enough to leave the
      // central channel open. Individual haunches follow the deck camber.
      for(const s of both){
        const a=skerry(m.at(s*9.748,0,0),q,world,5.413,8.141,3.31,snow);
        peak(m.at(9.026*s,0,-4.458),q,4.436,5.186,10.78+s*2.36,s*.551,15);
        tuft(a.at(s*1.258,0,4.734),q,1.661);
      }
      const y=x=>3.472+3.03*cos(x*PI/21.862);
      for(let j=0;j<24;j++){
        const x=-10.931+j*21.862/24,v=x+21.862/24;
        const p=(u,t,z)=>[u,y(u)+t,z];
        const rise=x=>-1.106-.036*x*x;
        m.quad(p(x,0,2),p(v,0,2),p(v,0,-2),p(x,0,-2),iron,ashlar);
        m.quad(p(x,rise(x),-2),p(v,rise(v),-2),p(v,rise(v),2),p(x,rise(x),2),slate,ashlar);
        for(const z of [-2,2]){
          m.quad(p(x,rise(x),z),p(v,rise(v),z),p(v,0,z),p(x,0,z),0xb3b6b0,ashlar);
          line(m,p(x,.893,z),p(v,.893,z),.075,red);
          line(m,p(x,-.03,z),p(x,.93,z),.068,red);
        }
      }
      const boat=world.move(m,t=>[0,.094*cos(t*1.1),6.337*sin(t*.532),0,.049*cos(t*.532),0],
        {length:5.7,beam:2.17,draft:.506});
      boat.turn([[-.369,.54,ink,0,0,3.43],[.176,.872,red,0,0,3.39],[.586,.993,white,0,0,3.35],
        [.694,.948,oak,0,0,3.33]],15,M.wood);
      boat.box(0,1.037,-.422,1.38,.826,1.512,white,M.paint);
      boat.box(0,1.632,-.381,1.312,.501,1.396,glass,M.glass);
      boat.box(0,1.964,-.391,1.51,.163,1.514,red,M.paint);
      line(boat,[0,2,-.088],[0,3.028,-.081],.055,iron);
    }
  }

  atlas.add("lofoten",{main:hamnoy,shore:lofotenShore,emblem:drier,barrier:codMark,
    view:{distance:57,x:3.26,height:28.81}});


  // Stavanger. A continuous helical flight has a pale cutting edge, a dark
  // underside and a real root on the drill string. The same geometry is
  // shortened and fitted with a toothed crown on the floating obstacle.
  function screw(m,length,radius,turns,marker){
    const steps=turns*(marker?16:12),thick=radius*.126;
    const r=radius*.453;
    m.rod([0,-thick,0],[0,length+.372,0],r,r,steel,M.metal,14,true);
    const p=(j,d,y)=>{
      const a=TAU*turns*j/steps;
      return [cos(a)*d,j*length/steps+y,sin(a)*d];
    };
    for(let j=0;j<steps;j++){
      const end=j+1,rim=j%12<2?yellow:amber;
      m.quad(p(j,r,-thick),p(j,radius,0),p(end,radius,0),p(end,r,-thick),bronze,M.metal);
      m.quad(p(j,r,thick),p(end,r,thick),p(end,radius,thick),p(j,radius,thick),rim,M.metal);
      m.quad(p(j,radius,0),p(j,radius,thick),p(end,radius,thick),p(end,radius,0),yellow,M.paint);
      if(j===0||end===steps){
        const i=j===0?0:end;
        m.quad(p(i,r,-thick),p(i,radius,0),p(i,radius,thick),p(i,r,thick),rim,M.metal);
      }
    }
  }

  function drillMark(m){
    m.turn([[0,.516,slate],[.729,1.016,iron],[1.339,1.652,steel],[1.647,1.712,amber],
      [1.731,1.059,slate]],12,M.metal,false);
    radial(m,9,b=>{
      b.rod([0,1.339,1.47],[0,.31,1.046],.28,.116,0x444752,M.metal,5,true);
      b.rod([0,1.447,1.52],[0,1.453,1.755],.14,.093,white,M.metal,5,true);
    });
    screw(m.at(0,1.843,0),6.316,2.025,3,true);
    m.turn([[8.366,1.471,slate],[8.574,1.532,iron],[8.728,1.482,rescue],[9.717,1.482,red],
      [9.814,1.382,iron],[10.27,1.152,steel]],10,M.metal,false);
    radial(m,10,a=>a.box(0,9.247,1.483,.219,.804,.168,slate,M.metal));
  }

  function annulus(m,r,R,h,color,n=18){
    const p=(i,w,y)=>[cos(TAU*i/n)*w,y,sin(TAU*i/n)*w];
    for(let i=0;i<n;i++){
      const j=i+1;
      m.quad(p(i,r,h),p(j,r,h),p(j,R,h),p(i,R,h),color,M.paint);
      m.quad(p(i,R,0),p(i,R,h),p(j,R,h),p(j,R,0),tint(color,.89),M.metal);
      m.quad(p(i,r,h),p(i,r,0),p(j,r,0),p(j,r,h),iron,M.metal);
    }
  }

  function derrick(m,world){
    const r=y=>4.35-.101*y;
    const layers=7,dy=3.351;
    for(let i=0;i<layers;i++){
      const y=dy*i,Y=y+dy,a=r(y),b=r(Y),c=i===2||i===5?white:vermilion;
      radial(m,4,f=>{
        f.rod([a,y,a],[b,Y,b],.226,.209,c,M.metal,7,true);
        f.rod([-a,y,a],[a,y,a],.147,.156,i===0?amber:c,M.metal,6);
        for(const s of both){
          const u=[s*a,y,a],v=[-s*b,Y,b];
          f.rod(u,v,.105,.093,c,M.metal,5);
          f.rod([s*a,y+.097,a],[s*a*.794,y+.479,a-.048],.131,.117,c,M.metal,5);
        }
        if(i===2||i===4||i===6){
          f.box(0,y+.031,a+.387,a*2+1.609,.148,.872,slate,M.metal);
          rail(f.at(0,y+.104,a+.826),a*2+1.655,.904,amber,5);
        }
      });
    }
    const crown=m.at(0,dy*layers,0);
    crown.box(0,.266,0,4.87,.577,4.837,rust,M.metal);
    crown.box(0,.573,0,5.614,.23,5.429,amber,M.metal);
    radial(crown,4,f=>{
      rail(f.at(0,.719,2.594),5.242,.871,amber,4);
      f.rod([2.624,1.621,2.524],[2.624,1.888,2.524],.104,.13,vermilion,M.light,7,true);
    });
    for(const s of both){
      crown.box(s*1.444,1.382,0,.261,1.32,2.06,iron,M.metal);
      line(m,[s*1.268,17.632,-.249],[s*1.262,23.714,-.249],.063,slate);
      line(m,[s*1.268,17.632,.249],[s*1.262,23.714,.249],.063,slate);
      crown.rod([0,1.227,.281*s],[0,2.216,.36*s],.353,.333,red,M.metal,8);
    }
    for(let j=-2;j<=2;j++){
      const x=j*.487;
      crown.rod([x-.193,1.437,0],[x+.193,1.437,0],.92,.92,j%2?steel:slate,M.metal,12,true);
    }
    const rig=world.move(m,t=>[0,.887*sin(t*1.037),0,1.738*t]);
    screw(rig.at(0,-14.921,0),25.472,1.563,8,false);
    rig.turn([[10.74,.884,iron],[11.68,.884,slate],[11.74,1.068,amber],[12.105,1.083,amber],
      [12.217,.694,steel],[17.335,.698,iron]],12,M.metal);
    rig.turn([[16.495,.81,red],[16.891,.996,red],[18.88,.996,amber],
      [19.117,.823,amber],[19.738,.449,slate]],9,M.metal,false);
    radial(rig,6,a=>a.box(0,17.748,.963,.273,1.754,.219,vermilion,M.paint));
    // The wrist fits the central opening through both deck levels.
    annulus(m.at(0,-.013,0),1.837,2.271,.397,amber);
    annulus(m.at(0,-2.131,0),1.841,2.337,.171,slate);
  }

  function helideck(m,world){
    m.turn([[-.69,5.47,iron],[-.356,6.821,slate],[-.223,6.835,yellow],
      [0,6.661,0x296858]],8,M.metal,false,true,PI/8);
    radial(m,8,f=>{
      f.box(0,-.116,6.171,5.084,.239,.133,amber,M.metal);
      f.rod([0,-2.131,2.553],[0,-.288,6.093],.109,.117,steel,M.metal,6);
      f.rod([2.371,-.211,6.109],[2.371,.17,6.109],.117,.134,lamp,M.light,7,true);
      for(let j=0;j<4;j++)f.box((j-1.5)*1.246,-.233,6.312,.61,.318,.08,slate,M.paint);
    });
    annulus(m.at(0,.01,0),4.452,4.708,.014,amber,32);
    for(const s of both)m.box(1.233*s,.021,0,.49,.032,4.201,white,M.paint);
    m.box(0,.025,0,2.22,.034,.556,white,M.paint);
    const heli=m.at(.391,0,.335,-1.083);
    for(const s of both){
      const x=.886*s;
      line(heli,[x,.14,-1.742],[x,.14,2.051],.119,iron,M.metal,7);
      line(heli,[x,.14,2.051],[x,.439,2.371],.122,iron,M.metal,7);
      for(const z of [-1.144,1.278])line(heli,[x,.157,z],[x*.651,1.303,z],.086,steel);
    }
    const body=[[-2.35,.17,1.962,.231,red],[-1.761,.861,1.71,.89,red],[-.72,1.099,1.587,1.06,rescue],
      [.697,1.123,1.559,1.062,rescue],[1.113,1.067,1.552,1.013,white],
      [2.023,.832,1.386,.834,white],[2.653,.504,1.217,.532,red],[2.911,.061,1.182,.105,red]];
    const p=(j,i,k=1)=>{
      const [z,w,h,d,c]=body[j],a=i*TAU/14;
      return [cos(a)*w*k,h-sin(a)*d*k,z,c];
    };
    const rows=body.map((_,j)=>Array.from({length:14},(_,i)=>p(j,i)));
    heli.skin(rows,M.paint);
    for(let j=2;j<6;j++){
      for(let i=7;i<=13;i++){
        if(j<4&&i>8&&i<12)continue;
        heli.quad(p(j,i,1.018),p(j+1,i,1.018),p(j+1,i+1,1.018),p(j,i+1,1.018),glass,M.glass);
        if(i===7||i===13||j===4)line(heli,p(j,i,1.025),p(j,i+1,1.025),.042,white);
      }
    }
    for(const s of both){
      oval(heli,s*.431,2.652,-.485,.471,.344,1.172,rescue,M.metal);
      heli.rod([s*.448,2.584,-.747],[s*.448,2.584,-1.758],.312,.241,ink,M.metal,8,true);
      line(heli,[s*1.091,1.511,-.804],[s*1.091,1.51,.698],.056,white);
    }
    heli.rod([0,1.834,-1.542],[0,2.351,-6.165],.493,.158,rescue,M.paint,10,true);
    for(const s of both){
      const x=.074*s;
      heli.quad([x,2.298,-5.447],[x,2.298,-6.223],[x,3.519,-6.483],[x,3.522,-6.016],red,M.paint);
      line(heli,[x,2.354,-5.737],[x,3.446,-6.124],.083,white);
    }
    heli.box(0,2.221,-4.961,2.198,.099,.411,white,M.paint);
    heli.rod([-.483,2.682,-6.061],[.184,2.682,-6.061],.109,.13,steel,M.metal,7,true);
    const tail=world.move(heli.at(-.451,2.681,-6.061,-PI/2),t=>[0,0,0,0,0,23.13*t]);
    tail.box(0,0,0,1.704,.116,.063,slate,M.paint);
    tail.box(0,0,0,.116,1.711,.066,white,M.paint);
    line(heli,[0,2.497,0],[0,3.703,0],.139,iron,M.metal,8);
    const rotor=world.move(heli.at(0,3.636,0),t=>[0,0,0,8.296*t]);
    rotor.turn([[-.113,.417,iron],[.126,.294,steel],[.201,.127,red]],9,M.metal);
    radial(rotor,4,f=>{
      f.box(0,0,2.769,.231,.061,5.177,slate,M.metal);
      f.box(0,0,5.451,.235,.062,.197,yellow,M.paint);
      line(f,[.029,-.118,.254],[0,-.025,1.193],.05,steel);
    });
  }

  function crane(m,world,offshore){
    const base=offshore?7.781:4.733,reach=offshore?8.423:10.237,rise=offshore?10.671:7.528;
    m.turn([[0,1.601,rust],[.574,1.594,amber],[.664,1.138,yellow],
      [base-.971,.845,amber],[base-.571,1.617,iron],[base-.238,1.754,yellow],[base,1.617,slate]],12,M.metal);
    const pivot=m.at(0,base,0);
    pivot.box(0,.614,-.48,2.911,1.224,4.369,amber,M.metal);
    pivot.box(0,1.417,-1.942,2.577,1.562,1.761,iron,M.metal);
    for(const s of both){
      pivot.box(1.71*s,.714,-.38,1.028,.721,1.962,amber,M.metal);
      pivot.box(1.71*s,1.59,-.38,1.008,1.136,1.927,glass,M.glass);
      pivot.box(1.71*s,2.229,-.38,1.132,.172,2.082,yellow,M.paint);
      pivot.box(1.71*s,1.562,.55,.084,1.169,.101,slate,M.metal);
      pivot.rod([1.088*s,.878,-1.823],[.693*s,4.976,-1.354],.136,.122,yellow,M.metal,6);
      line(pivot,[.844*s,.676,1.046],[.693*s,4.976,-1.354],.105,amber);
      line(pivot,[.693*s,4.976,-1.354],[s*.477,rise+1.451,reach],.058,iron);
    }
    line(pivot,[-.851,4.976,-1.354],[.851,4.976,-1.354],.139,iron);
    const tip=(j,i)=>{
      const a=i/8,w=.753-.32*a;
      return [(j%2?1:-1)*w,1.265+a*rise+(j>1?.5:-.5)*w,
        1.022+a*(reach-1.022)+(j>1?-.61:.61)*w];
    };
    for(let i=0;i<8;i++){
      const c=i>5?vermilion:yellow;
      for(let j=0;j<4;j++){
        const next=[1,3,0,2][j];
        line(pivot,tip(j,i),tip(j,i+1),.124,c);
        line(pivot,tip(j,i),tip(next,i),.081,amber);
        line(pivot,tip(j,i),tip(next,i+1),.067,c);
      }
    }
    const p=pivot.at(0,1.265+rise,reach);
    p.rod([-.634,0,0],[.634,0,0],.531,.546,rust,M.metal,10,true);
    p.box(0,-.833,0,.736,1.681,.863,amber,M.metal);
    const depth=base+rise-2.37;
    const cable=world.move(p,t=>[0,.591*sin(.783*t),0]);
    for(const s of both){
      line(cable,[s*.251,-.743,0],[s*.102,-depth,0],.05,ink);
      for(const u of both)line(cable,[s*.102,-depth,0],[s*.816,-depth-1.139,u*.55],.04,iron);
    }
    cable.box(0,-depth,0,.697,.476,.548,yellow,M.metal);
    cable.box(0,-depth-1.754,0,1.956,1.292,1.259,offshore?red:cobalt,M.metal);
    for(const s of both){
      cable.box(0,-depth-1.751+s*.543,0,2.017,.125,1.327,white,M.paint);
      for(let i=-2;i<=2;i++)cable.box(i*.426,-depth-1.751,s*.626,.085,1.027,.073,iron,M.metal);
    }
  }

  function quarters(m){
    m.box(0,4.634,0,9.899,9.259,11.632,0xebede2,M.paint);
    for(let i=0;i<3;i++){
      const y=i*3.082;
      m.box(0,y+.254,0,10.03,.493,11.831,i===0?red:vermilion,M.metal);
      m.box(0,y+2.921,0,10.134,.297,11.886,steel,M.paint);
      for(let j=0;j<4;j++){
        const f=m.at(0,y,0,PI*.5*j).at(0,0,j%2?4.964:5.838);
        const w=j%2?11.642:9.863,n=j%2?7:6;
        for(let l=0;l<n;l++){
          const x=w*((l+.5)/n-.5);
          if((j===0||j===2)&&l===n-1){
            ledge(f,x,1.521,.01,1.062,2.091,.081,iron,M.metal);
            face(f,x,1.916,.103,.573,.637,glass,51);
            ledge(f,x-.334,1.383,.116,.242,.067,.067,amber,M.metal);
          }else{
            face(f,x,1.777,.012,1.126,1.211,steel,M.metal);
            face(f,x,1.741,.021,.971,1,glass,51);
            ledge(f,x,2.398,.013,1.251,.077,.142,slate,M.paint);
          }
        }
        if(!(j%2)){
          f.box(0,.437,.418,w,.182,.943,slate,M.metal);
          rail(f.at(0,.539,.864),w,.844,amber,9);
        }
      }
    }
    for(const s of both){
      const f=m.at(4.994*s,0,0);
      for(const z of [-5.673,5.673])line(f,[0,0,z],[0,9.619,z],.111,red);
    }
    m.box(0,9.336,0,10.224,.248,11.962,slate,M.metal);
    m.box(0,9.937,0,6.076,1.159,5.745,iron,M.metal);
  }

  function rescueBoat(m){
    for(const dir of both){
      line(m,[2.019*dir,0,-.467],[2.019*dir,2.883,-.622],.141,iron);
      line(m,[2.019*dir,2.883,-.622],[2.019*dir,2.528,1.747],.107,steel);
      line(m,[2.019*dir,2.528,1.747],[1.876*dir,1.192,1.528],.047,ink);
    }
    const a=m.at(0,0,1.397);
    a.turn([[-.182,1.468,rust,0,0,.347],[.221,2.457,rescue,0,0,.334],
      [.653,2.711,rescue,0,0,.345],[.843,2.667,ink,0,0,.344],[.86,2.621,rescue,0,0,.346],
      [1.223,2.243,rescue,0,0,.313],[1.581,1.23,rescue,0,0,.394]],15,M.paint);
    a.box(0,1.808,0,1.546,.571,.968,glass,M.glass);
    a.box(0,2.151,0,1.716,.157,1.126,rescue,M.metal);
    for(let j=-1;j<=1;j++)a.box(j*.715,1.842,.49,.063,.628,.064,white,M.paint);
  }

  function manifold(m){
    for(let i=0;i<4;i++){
      const x=-5.311+i*3.437,h=5.261+i%3*1.204;
      const a=m.at(x,0,0);
      a.turn([[0,1.543,slate],[.653,1.539,steel],[h-.826,1.474,white],
        [h-.32,1.217,steel],[h,.559,steel],[h+.471,.338,iron]],12,M.metal);
      annulus(a.at(0,h-2.139,0),1.436,1.583,.219,vermilion);
      line(a,[0,h+.317,0],[0,h+.317,-1.778],.206,iron,M.metal,8);
      for(const s of both){
        const c=s===1?amber:cobalt;
        line(a,[s*.977,.06,1.361],[s*.977,h-.872,1.361],.147,c,M.metal,6);
        line(a,[s*.977,h-.872,1.361],[s*.63,h-.395,.821],.156,c);
      }
    }
    for(let i=0;i<5;i++){
      const z=2.201+i*.496,c=[amber,rescue,steel,amber,teal][i];
      line(m,[-6.643,.134,z],[-6.643,3.876,z],.179,c,M.metal,7);
      line(m,[-6.644,3.874,z],[-6.21,4.379,z],.189,c,M.metal,7);
      line(m,[-6.215,4.381,z],[6.243,4.381,z],.181,c,M.metal,7);
      line(m,[6.242,4.382,z],[6.634,3.932,z],.181,c);
      line(m,[6.637,3.936,z],[6.637,.119,z],.187,c);
      for(const x of [-4.713,.316,5.073])line(m,[x,4.382,z],[x+.164,4.382,z],.245,slate,M.metal,7);
    }
    for(let j=0;j<3;j++){
      const a=m.at(j*4.82-4.91,0,3.14);
      for(const s of both)line(a,[0,0,s*1.341],[0,4.314,s*1.341],.104,rust);
      a.box(0,4.141,0,.276,.124,3.094,red,M.metal);
    }
  }

  function bases(m,world){
    for(const s of both)for(const d of both){
      const a=m.at(s*10.058,0,d*6.085,d<0?PI:0);
      a.turn([[-4.921,2.597,0x444744],[.318,2.433,0x56595b],[.828,2.34,0x7d817d],
        [1.681,2.29,0xa3a295],[6.11,1.913,0xcac9be],[7.673,1.764,0xb1b5b4],
        [8.297,2.358,steel],[8.574,2.392,slate]],19,M.matte);
      // Horizontal pour joints and a warning band above the salt stains.
      for(let j=0;j<7;j++){
        const y=1.734+j*.882,r=2.315-.086*(y-1.681);
        a.turn([[y,r,0x73797b],[y+.044,r,0x92918a]],19,M.matte,false,false);
      }
      a.turn([[6.432,1.906,amber],[6.702,1.89,amber],[6.704,1.889,ink],[6.944,1.855,ink]],19,M.paint,false,false);
      for(const y of [2.364,5.354,7.22]){
        const r=2.45-.091*y;
        a.turn([[y,r,slate],[y+.168,r,iron]],18,M.metal,false,false);
      }
      for(const f of both){
        const x=1.177*f;
        line(a,[x,-2.576,2.226],[x,8.483,2.226],.199,f>0?amber:iron,M.metal,7);
        line(a,[x,6.828,1.33],[x,6.828,2.417],.114,iron);
      }
      if(d>0){
        a.ladder(0,2.509,-.26,7.789,yellow);
        a.box(0,2.359,2.471,2.224,.226,.92,iron,M.metal);
        for(const f of both)a.box(1.194*f,2.153,2.927,.216,4.132,.322,ink,M.paint);
      }
      world.circle(a,2.545);
    }
  }

  function underdeck(m){
    // Leave a square well around (-3.22,3.48), with exposed trusses seen
    // through the gap between the concrete shafts and the machinery deck.
    for(const [x,z,w,d] of [[-10.072,0,9.455,18.614],[6.816,0,15.971,18.614],
      [-3.252,-3.958,4.201,10.698],[-3.252,7.42,4.201,3.772]]){
      for(const y of [8.487,10.481])m.box(x,y,z,w,.314,d,y>10?0x747c7c:iron,M.metal);
    }
    for(let j=0;j<4;j++){
      const side=j%2,w=side?18.68:29.637,n=side?6:9;
      const edge=side?14.771:9.318;
      const a=m.at(0,0,0,j*PI*.5).at(0,0,edge);
      for(const y of [8.612,10.497])a.box(0,y,0,w,.433,.461,vermilion,M.metal);
      for(let i=0;i<n;i++){
        const x=w*(i/n-.5),u=x+w/n;
        line(a,[x,8.628,0],[x,10.494,0],.161,red);
        for(const s of both)line(a,[x,9.565+.867*s,0],[u,9.565-.867*s,0],.111,amber);
        a.box(x+.818,10.526,.252,1.231,.372,.075,yellow,M.paint);
        a.box(x+.688,10.526,.293,.386,.371,.086,slate,M.paint);
        a.box(x,8.616,.24,.384,.243,.198,lamp,M.light);
      }
      rail(a.at(0,10.708,.184),w,1.09,amber,side?11:16);
      if(!side){
        const x=j===0?7.53:-6.732;
        ledge(a,x,9.558,.298,11.754,1.636,.21,slate,M.paint);
        relief(a.at(x,9.055,.525),"STAVANGER",1.01,white);
      }
    }
    for(const x of [-11.221,-6.853,.749,5.38,11.982]){
      for(const y of [8.828,10.18])m.box(x,y,0,.377,.411,18.77,rust,M.metal);
      for(let i=0;i<7;i++){
        const z=18.41*(i/7-.5);
        line(m,[x,8.854,z],[x,10.18,z+2.644],.109,red);
      }
    }
  }

  function platform(m,q,world){
    bases(m,world);
    underdeck(m);
    const deck=m.at(0,10.638,0);
    derrick(deck.at(-3.22,0,3.48),world);
    manifold(deck.at(-6.514,0,-6.872));
    quarters(deck.at(8.756,0,-.237));
    helideck(deck.at(10.183,10.946,-.582),world);
    crane(deck.at(-11.438,0,2.768,-.986),world,true);
    rescueBoat(deck.at(10.612,1.492,7.246));
    for(const [x,z,c] of [[-11.861,6.967,yellow],[1.926,7.144,vermilion],[2.756,7.859,amber],
      [6.054,7.482,rescue],[-9.486,5.284,teal],[-9.248,6.421,amber]]){
      const a=deck.at(x,0,z,PI*x);
      adult(a,1.734,c,slate,x>0?1:0);
      oval(a,0,1.641,0,.176,.144,.171,white,M.paint,6);
      a.rod([0,1.642,0],[0,1.688,0],.203,.201,rescue,M.paint,7,true);
    }
    for(let j=0;j<3;j++){
      const a=deck.at(-1.3+1.273*j,0,-6.673),h=10.053+1.011*j;
      a.turn([[0,.471,steel],[h-2.331,.461,iron],[h-1.83,.444,vermilion],
        [h-.947,.434,white],[h,.456,red],[h+.071,.328,ink]],10,M.metal);
      a.rod([0,h+.08,0],[0,h+.28,0],.161,.161,vermilion,M.light,7,true);
    }
    norway(deck.at(-13.428,0,7.842,.071),7.124,3.894);
  }

  function swords(m,s){
    // Individual grips, guards and fullers distinguish the three blades.
    // The lower two are deliberately staggered, as on Hafrsfjord.
    for(const j of [-1,0,1]){
      const f=m.at(3.045*j*s,0,(j===0?.655:-.206)*s,.367*j-.161);
      const h=(j<0?5.876:j===0?8.367:6.276)*s;
      const w=j?.476*s:.617*s;
      const ring=(y,b)=>[[b,0,hemp],[b*.68,.188,bronze],[b*.32,.163,iron],
        [0,.124,0x476550],[-b*.32,.163,bronze],[-b*.68,.188,0xc59854],
        [-b,0,hemp],[-b*.654,-.19,bronze],[0,-.117,teal],[b*.663,-.192,bronze]]
        .map(([x,z,c])=>[x,y,z*s,c]);
      f.skin([ring(0,w*.713),ring(h*.91,w),ring(h,w*1.126)],M.metal,false);
      const a=f.at(0,h,0);
      a.turn([[0,1.53,bronze],[.118,1.642,hemp],[.408,1.632,bronze],
        [.507,1.332,bronze],[.576,.43,0x59705c],[1.742,.367,bronze],
        [1.874,1.022,hemp],[2.12,1.066,bronze],[2.441,.667,bronze],[2.556,.174,hemp]]
        .map(([y,r,c],i)=>[y*s,r*s,c,0,0,i===4||i===5?.826:.298]),10,M.metal,false);
      for(let i=0;i<4;i++)line(a,[0,s*(.716+i*.261),0],[0,s*(.807+i*.261),0],
        (.444-.011*i)*s,0xb1884a,M.metal,8);
      for(const u of both){
        a.rod([0,.262*s,.399*u*s],[0,.262*s,.544*u*s],.221*s,.157*s,0x618474,M.metal,7,true);
        const b=a.at(1.476*s*u,.216*s,0);
        b.rod([0,0,0],[.191*u*s,j*.296*s,0],.267*s,.19*s,bronze,M.metal,6,true);
      }
    }
  }

  function pulpit(m,q,world){
    // A broad flat shelf extends past an undercut wall. Seams climb
    // through the cliff in broken steps and continue across the plateau.
    const a=skerry(m.at(-2.446,0,-1.416),q,world,12.549,11.685,4.016,0x737943);
    const b=skerry(m.at(8.027,0,-1.642),q,world,6.884,8.739,8.093);
    const f=m.at(-2.174,0,.39,-.249);
    const plan=[[-6,-7.2],[-2.8,-8.4],[2.6,-7.3],[6.4,-6],[6.1,-.2],[6.94,1.1],
      [6.8,5.1],[6.45,7.99],[6.08,8.52],[2,8.32],[-3.1,8.9],[-6.57,8.77],
      [-7.1,8.03],[-6.96,2.1],[-6.4,-2.61]];
    const tape=[];
    for(const [i,p] of plan.entries()){
      const v=plan[(i+1)%plan.length],n=Math.max(1,Math.ceil(Math.hypot(p[0]-v[0],p[1]-v[1])/1.49));
      for(let j=0;j<n;j++){
        const fracture=j>0&&q()<.39;
        tape.push([p[0]+(v[0]-p[0])*j/n,p[1]+(v[1]-p[1])*j/n,fracture?.936:q(.99,1.016),
          q(-.481,.481),fracture?.611:q(.784,1.146)]);
      }
    }
    const row=(y,r,c,rough=1)=>tape.map(([x,z,cut,u,g])=>{
      const v=r*(cut+rough*q(-.028,.031));
      return [x*v,y+rough*(u-.042*x),z*v-(1-r)*1.038,tint(c,g)];
    });
    const rim=row(15.427,1,0xc5beb2,0);
    f.skin([row(-2.781,.794,0x41494b),row(.27,.789,0x485457),row(3.73,.819,0x79736a),
      row(6.179,.692,0x4d4b48),row(7.617,.711,0x736c64),row(9.356,.778,0x857a70),
      row(9.653,.821,0x5c5a57),row(10.361,.833,0x938a7f),row(13.864,.95,0xb5aba4),
      row(14.035,.959,0x6a6865),row(14.213,.985,0x9e958a),row(15.197,1.009,0xc3b9ae,.261),rim],M.rock,false);
    f.cap(rim,[0,15.427,0,0xc3b9ad],M.rock);
    for(const z of [-3.542,1.167,4.416]){
      for(let j=-4;j<4;j++){
        const p=(x,w)=>[1.378*x,15.453,z+.187*sin(4*x)-.194*x+w];
        f.quad(p(j,0),p(j,.084),p(j+1,.084),p(j+1,0),0x6a6661,M.rock);
      }
    }
    for(const [x,z,h] of [[-.786,-2.756,9.441],[1.812,1.326,8.724],[3.212,-2.711,6.087]])
      pine(b.at(x,0,z),q,h,x>3?3.47:4.64);
    for(const z of [-2.841,1.734])pine(a.at(-7.763,0,z),q,7.618);
    const hikers=f.at(0,15.427,0);
    for(const [x,z,yaw,c] of [[-2.013,7.512,.737,vermilion],[-.571,7.049,-.918,amber],
      [3.563,4.318,-.546,cobalt]]){
      const p=hikers.at(x,0,z,yaw);
      adult(p,1.733,c,slate,1);
      p.box(0,1.144,-.205,.352,.571,.214,0x476654,M.fabric);
      line(p,[.397,0,.379],[.272,1.116,-.111],.023,slate);
    }
    for(const [x,z] of [[-5,-4],[2,-6],[4,-3],[-1.3,-4.78]])tuft(hikers.at(x,0,z),q,1.159);
  }

  function petroleumMuseum(m,world){
    // Kjeringholmen. Corrugated metal drums rest on open columns and
    // connect to the granite block on shore by enclosed pedestrian spans.
    const wall=m.at(0,0,-6.173);
    wall.box(0,3.051,0,20.281,11.347,7.143,0x596068,ashlar);
    wall.box(0,8.829,0,20.561,.346,7.452,iron,M.metal);
    for(let j=-5;j<=5;j++){
      face(wall,j*1.791,6.324,3.59,1.598,3.241,0x426883,51);
      face(wall.at(0,0,0,PI),j*1.791,5.324,3.59,1.623,4.417,glass,51);
      if(j%2===0)world.circle(wall.at(j*1.778,0,0),3.49);
    }
    wall.box(3.43,9.189,-.129,4.948,5.564,5.663,0x483e3b,M.metal);
    for(let i=0;i<8;i++)wall.box(3.447,7.625+.526*i,2.733,4.925,.227,.157,red,M.metal);
    for(const i of [-1,0,1]){
      const z=4.834+1.516*i,h=9.474+(1-i)*1.933;
      const a=m.at(7.739*i,0,z);
      a.box(0,4.737,-z*.5-1.144,2.42,2.419,z+3.516,glass,M.glass);
      a.box(0,6.048,-z*.5-1.144,2.663,.237,z+3.521,iron,M.metal);
      a.box(0,3.532,-z*.5-1.144,2.661,.294,z+3.531,steel,M.metal);
      for(let j=0;j<5;j++)a.box(0,4.737,-(z+3.316)*j/5,2.521,2.266,.147,steel,M.metal);
      radial(a,4,f=>{
        f.rod([0,-3.142,1.775],[0,3.274,1.775],.423,.371,0x737e80,M.metal,9);
        world.circle(f.at(0,0,1.775),.44);
      });
      a.turn([[3.202,2.851,slate],[3.638,3.463,steel],[h-.614,3.482,0xa6b6bf],
        [h-.474,3.472,iron],[h,3.512,steel]],24,M.metal);
      radial(a,24,f=>{
        line(f,[0,3.658,3.464],[0,h-.523,3.498],.069,iron,M.metal,4);
        f.rod([0,3.441,3.161],[0,3.444,3.384],.084,.078,cobalt,M.light,5,true);
      });
      for(const y of [5.451,h-1.153])annulus(a.at(0,y,0),3.096,3.554,.144,slate,24);
      a.turn([[h,1.563,iron],[h+.444,1.469,slate]],12,M.metal);
    }
  }

  function stavangerShore(m,q,i,world){
    if(i===0){
      pulpit(m,q,world);
    }else if(i===1){
      const a=skerry(m,q,world,14.886,11.276,2.194);
      const b=skerry(m.at(-.684,0,-1.741),q,world,9.764,6.714,3.767,0xb5ab9a);
      swords(b.at(.112,0,-.268,-.294),1.247);
      pine(a.at(-9.618,0,-1.312),q,9.43);
      pine(a.at(9.434,0,-2.083),q,11.14);
      for(let j=0;j<7;j++){
        const x=1.284*j-3.937;
        tuft(a.at(x,0,5.762+.55*sin(j)),q,q(.63,1.097));
      }
      adult(a.at(4.684,0,4.147,-.687),1.832,cobalt,slate,1);
      adult(a.at(5.96,0,4.191,1.206),1.779,vermilion);
    }else if(i===2){
      const a=atlas.pad(m,q,world,{r:14.378,ratio:.757,kind:"quay",h:2.472,color:0x6a726f,top:0x96948b});
      crane(a.at(-3.672,0,-1.932,-.413),world,false);
      for(const [x,y,z,c] of [[4.653,0,-3.871,red],[4.653,2.448,-3.871,0x285e8c],
        [6.673,0,-.769,amber],[4.172,0,2.328,teal]]){
        const f=a.at(x,y,z);
        f.box(0,1.224,0,7.276,2.445,2.706,c,M.metal);
        for(const s of both){
          f.box(s*3.47,1.218,0,.224,2.423,2.833,steel,M.metal);
          for(let j=-7;j<=7;j++)f.box(j*.408,1.21,1.362*s,.144,2.118,.103,tint(c,.736),M.metal);
        }
      }
      adult(a.at(-1.417,0,.554,-.69),1.803,rescue,blue,1);
    }else if(i===3){
      const a=skerry(m,q,world,15.176,13.067,2.715);
      for(const [x,z,h,yaw] of [[-6.731,-1.137,5.991,.269],[.028,.137,6.682,0],[6.926,-.711,5.115,-.19]]){
        const f=a.at(x,0,z,yaw);
        house(f,q,5.623,6.668,h,0xfffcf4,false,false,false);
        for(const s of both){
          const p=f.at(s*1.814,0,3.673);
          p.box(0,.307,0,1.187,.614,.678,teal,M.wood);
          tuft(p.at(0,.576,0),q,1.018);
          for(let j=-1;j<2;j++)oval(p,.316*j,.922+q(-.07,.227),.148,.158,.172,.158,
            j?0xd12c50:white,M.leaf,4);
        }
      }
      for(const s of both){
        const a=m.at(5.239*s,2.716,5.382);
        for(let j=-10;j<=10;j++)a.box(.353*j,.539,0,.214,1.078,.081,white,M.wood);
        for(const y of [.271,.804])a.box(0,y,-.084,7.568,.133,.105,white,M.wood);
      }
      adult(a.at(.284,0,6.57,-1.79),1.838,blue);
    }else petroleumMuseum(m,world);
  }

  atlas.add("stavanger",{main:platform,shore:stavangerShore,emblem:m=>swords(m,1),barrier:drillMark,
    view:{distance:74,x:3.24,angle:-.524}});
})();
