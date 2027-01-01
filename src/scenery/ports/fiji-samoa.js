(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb}}=k;
  const {atlas,both,rubble,turf,ashlar,stucco,crown,sprays,relief}=k.shore;
  const {sin,cos,PI,abs}=Math;
  const timber=0x613422,cedar=0xab562d,honey=0xd79853,coir=0xdabc7e,ivory=0xffefc6;
  const bark=0x544235,lava=0x564f51,dark=0x30222b,red=0xbe3526,blue=0x16677a,leaf=50;

  function spar(m,a,b,r,c=timber,end=r,n=6){
    m.rod(a,b,r,end,c,M.wood,n,r>.09);
  }

  function stone(m,r,h,c){
    m.turn([[-h*.74,r*.93,tint(c,.49)],[h*.18,r,tint(c,.83),0,0,.8],
      [h,r*.629,tint(c,1.14),r*.08,0,.84]],5,rubble,false);
  }

  // The basalt outcrops and the raised beach share a high-tide stain. The
  // grain of the beach curves into the bays below the inhabited terrace.
  function coast(m,q,world,rx,rz,h,basalt=false){
    const n=rx>16?54:33,phase=q(0,TAU);
    const line=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n,wave=sin(3*a+phase)*.046+sin(7*a)*.029;
      return {x:rx*cos(a),z:rz*sin(a),r:.914+wave+q(-.029,.026),
        y:q(-.119,.114),tone:q(.85,1.1),chip:q(-.031,.033)};
    });
    const row=(s,y,c,b=1,j=0)=>line.map(p=>{
      const r=s+b*(p.r-.914)+p.chip*j;
      return [r*p.x,y+h*p.y*b,r*p.z,tint(c,p.tone)];
    });
    const c=basalt?lava:0xd9b17a,top=basalt?0x789446:0xf9dfaa;
    const toe=row(.92,.08,c),rim=row(.772,h*.89,basalt?0x806f58:0xf6d79e,.53,.27);
    m.skin([row(.876,-3.9,0x354138),row(.923,-.37,mix(c,0x314545,.58)),toe,
      row(.899,h*.32,tint(c,1.11),.78,.74),row(.854,h*.48,c,.91,-.6),
      row(.868,h*.54,tint(c,1.17),.79,.65),rim],basalt?rubble:M.sand,!basalt);
    const sun=row(.71,h,top,0);
    m.skin([rim,sun],basalt?turf:M.sand);
    m.cap(sun,[0,h,0,top],basalt?turf:M.sand);
    for(let i=0;i<n;i++){
      const [x,,z]=toe[i];
      if(!(i%3))world.circle(m.at(x*.925,0,z*.925),Math.min(3.21,rz*.28));
      if(i%(basalt?2:4))continue;
      const r=Math.min(1.48,rz*q(.049,.118)),a=m.at(.941*x,-.05,.941*z,q(0,TAU));
      stone(a,r,q(.46,.93)*h,tint(basalt?0x635750:0xb8a081,q(.67,1.23)));
    }
    return m.at(0,h,0);
  }

  // Each frond bends at the spine and splits into pairs of hanging blades.
  function coconut(m,q,h,lean=1.6,full=false){
    const l=h*.033,stem=t=>[lean*t*(2.03-1.03*t),h*t,.49*t*t];
    const trunk=[[-.03,1.48,0x564031],[.051,.91,0x705238]];
    for(let j=1;j<=9;j++)trunk.push([.05+.105*j,.78-j*.032,j%2?0xa6875b:0x93724d]);
    trunk.push([1,.68,0x60602c]);
    m.turn(trunk.map(([t,r,c])=>[h*t,r*l,c,stem(t)[0],stem(t)[2]]),7,M.wood);
    const top=m.at(...stem(1)),n=full?15:11;
    for(let j=0;j<n;j++){
      const f=top.at(0,0,0,j*2.4+q(-.19,.19)),a=j/n;
      const length=Math.min(h*.44,5.75)*q(.73,.97),lift=1.59-1.35*a;
      const base=t=>[.15*length*t*t,length*(lift*t-1.19*t*t),length*t];
      const blade=(t,s)=>{
        const [x,y,z]=base(t),w=length*(.019+.178*sin(PI*t));
        return [x+s*w,y-(.55+a*.46)*w,z+.61*w];
      };
      const count=full?10:6,c=mix(0x86b22c,0x175331,a);
      for(let i=0;i<count;i++){
        const a=base(i/count),b=base((i+1)/count);
        for(const s of both){
          const u=blade((i+.06)/count,s),v=blade((i+.91)/count,s);
          const tone=tint(c,q(.77,1.11));
          if(s===1)f.quad(a,b,v,u,tone,leaf);
          else f.quad(a,u,v,b,tone,leaf);
        }
      }
    }
    for(let i=0;i<(full?5:3);i++){
      const r=.41*l;
      orb(top,.61*l*cos(i*2.4),-l*(.45+.16*i),.61*l*sin(i*2.4),r,r*1.21,
        i%2?0x9b9125:0xb59f2a,M.leaf,1,5);
    }
  }

  function ti(m,q,w,redLeaf=false){
    for(let i=0;i<11;i++){
      const b=m.at(0,-.13,0,i*2.4),r=w*q(.74,1.13),h=r*(1.79-.123*i);
      const c=tint(redLeaf?(i>6?0x952336:0xda3841):(i>5?0x31743d:0x82ac2c),q(.79,1.17));
      const a=[0,0,0],v=[0,h*.8,r*.31],end=[-.077*r,h,.94*r];
      for(const s of both){
        const edge=[s*r*.184,h*.69,r*.396];
        b.tri(a,v,edge,c,leaf);
        b.tri(v,end,edge,tint(c,1.21),leaf);
      }
    }
  }

  function fruit(m,x,y,z,r,c){
    m.turn([[-1.16*r,.38*r,tint(c,.73),x,z],[0,r,c,x,z],[r,.56*r,tint(c,1.11),x,z]],5,M.leaf);
  }

  // Broad, cut leaves over the yellow-green breadfruit. Shorter fruit trees
  // in the Fiji groves have solid, tapered leaves and orange clusters.
  function orchard(m,q,h,bread=false,small=false){
    const w=h*.214,leafColor=bread?0x367739:0x62922c;
    m.turn([[-.31,w*.43,bark],[h*.14,w*.21,0x7d573a],[h*.43,w*.17,bark,.16*w],
      [h*.77,w*.11,0x845d34,0,.24*w]],8,M.wood);
    for(let j=0;j<6;j++){
      const b=m.at(0,0,0,j*TAU/6);
      b.tri([0,.31*h,0],[-w*.31,-.23,w*.88],[.19*w,-.19,.7*w],bark,M.wood);
    }
    for(let j=0;j<(small?4:5);j++){
      const b=m.at(0,0,0,j*2.39),y=h*(.655+.069*j),z=w*(1.11-.155*j),r=w*q(.73,1.08);
      spar(b,[0,h*.365,0],[0,y,z],w*.124,bark,w*.05,5);
      const c=tint(leafColor,q(.76,1.19));
      crown(b,q,0,y,z,r,w*.69,c,6);
      sprays(b,0,y,z,r,w*.753,c,small?3:6);
      for(const s of both){
        const a=b.at(s*r*.24,y-w*.15,z+r*.39,s*.69),u=w*q(.119,.176);
        const point=(t,x)=>[x*.22*w*sin(PI*t),w*(.28*sin(PI*t)-.46*t),w*t];
        for(let i=0;i<5;i++){
          const side=bread?i%2?.34:1:1;
          for(const d of both){
            const left=point((i+.04)/5,d*(bread&&i?1.34-side:1));
            const right=point((i+.94)/5,d*side);
            a.quad(point(i/5,0),point((i+1)/5,0),right,left,tint(c,d>0?1.23:.94),leaf);
          }
        }
        spar(a,[0,.09,0],[0,-.53*w,0],.039,bark,.024,4);
        const col=bread?0xb7c93c:j%2?0xffab10:0xfe7710;
        fruit(a,0,-.535*w,0,u,col);
      }
      if(!bread||j===4)continue;
      let p=[0,y,z];
      for(let i=1;i<=7;i++){
        const t=i/7,v=[sin(t*5.7)*w*.36,y-h*.51*t,z+w*.33*sin(t*PI)];
        spar(b,p,v,.053,0x556a24,.043,4);
        if(i%2)b.tri(v,[v[0]-.21,v[1]-.42,v[2]+.12],p,0x7a9d2c,leaf);
        p=v;
      }
    }
  }

  function kingfisher(m,flying){
    orb(m,0,0,0,.196,.239,0xedeee1,M.leaf,1.96,7);
    orb(m,0,.153,.253,.204,.19,0x0981c3,M.leaf,1.09,7);
    spar(m,[0,.144,.364],[0,.106,.807],.091,dark,.009,5);
    for(const s of both){
      orb(m,.154*s,.174,.342,.04,.043,0x171420,M.glass,1,4);
      spar(m,[.039*s,.043,-.19],[.075*s,-.067,-.649],.093,0x184b8a,.032,5);
      for(let i=0;i<6;i++){
        const x=flying?(.97-.068*i)*s:.19*s;
        const y=flying?.28-.033*i:.005-.025*i;
        const z=flying?.084-.119*i:-.34+.055*i;
        const a=[s*.073,.055,.189-.058*i],b=[x,y,z];
        const c=i<3?0x00a9e3:0x14519e;
        m.tri(a,b,[x*.87,y-.061,z-.17],c,leaf);
        m.tri(a,[x*.87,y-.061,z-.17],[.071*s,-.086,-.217],tint(c,.84),leaf);
      }
    }
  }

  function glide(m,world,r){
    kingfisher(world.move(m,t=>{
      const a=t*.78;
      return [r*sin(a),.84*sin(2*a),.57*r*cos(a),Math.atan2(cos(a),-.57*sin(a)),.12*cos(2*a),-.39];
    }),true);
  }

  // Cross sections perpendicular to the keel. The ends have equal rake so
  // a drua can shunt, but the second hull is shorter than the main one.
  function canoe(m,length,b,detail=true){
    const cuts=detail?16:9;
    const edge=(t,y,z)=>[length*.5*t,b*(y+1.23*t**4),z*b*(1-.955*t*t)];
    const rows=Array.from({length:cuts+1},(_,j)=>{
      const t=2*j/cuts-1;
      const shape=[[1.03,0,0x542a20],[1.13,.91,coir],[.92,1,red],[.58,.99,cedar],
        [-.17,.77,0x72371f],[-.65,.21,0x462e29],[-.68,-.25,0x462e29],
        [-.14,-.83,timber],[.56,-1,cedar],[.92,-1,red],[1.13,-.93,coir]];
      return shape.map(([y,z,c])=>[...edge(t,y,z),c]);
    });
    m.skin(rows,M.wood,false);
    for(const s of both){
      const tip=edge(s,2.01,0);
      m.cap(s<0?rows[0]:rows.at(-1),[...edge(s,.43,0),cedar],M.wood,s<0);
      spar(m,edge(s,-.11,0),tip,b*.14,timber,b*.123);
      spar(m,tip,[s*(length*.5-.3*b),3.49*b,0],.148*b,ivory,.13*b);
      if(!detail)continue;
      for(let j=0;j<10;j++){
        const f=-.8+j*.16;
        const p=(t,y)=>edge(t,y,s*1.016);
        m.tri(p(f,.57),p(f+.08,.28),p(f+.16,.57),ivory,M.paint);
      }
    }
  }

  function float(m,world,length,beam,build){
    const a=world.move(m.at(0,0,0,PI/2),
      t=>[.102*sin(.61*t),.04,.22*cos(.46*t),.032*sin(.44*t)],
      {length,beam,draft:.34});
    build(a.at(0,0,0,-PI/2));
  }

  function oar(m,s){
    spar(m,[0,2.23,-.88*s],[.74,.4,1.58*s],.059,honey,.047);
    spar(m,[.69,.55,1.37*s],[1.08,-.41,2.62*s],.087,cedar,.168);
  }

  function outrigger(m,world){
    float(m,world,8.24,2.97,b=>{
      canoe(b.at(0,0,.47),8.24,.54,false);
      canoe(b.at(.16,0,-1.69),5.51,.206,false);
      for(const s of both){
        spar(b,[1.58*s,.66,.92],[1.58*s,.52,-1.69],.094,timber);
        spar(b,[1.58*s,.12,-1.69],[1.58*s,.55,-1.69],.118,coir);
      }
      for(let j=0;j<5;j++)b.box(0,.71-.015*j,.45-.29*j,3.54,.114,.28,honey,M.wood);
      oar(b.at(-1.5,0,.59),1);
      b.turn([[.779,.52,cedar],[1.28,.65,coir],[1.34,.66,timber]],7,M.wood);
    });
  }

  // A woven sail held between two yards. The corners stay on the spars
  // while the middle catches the wind. The border is built into the cloth.
  function sail(m,tack,head,clew,n,depth){
    const point=(u,v)=>tack.map((x,j)=>x*(1-u)+u*((1-v)*head[j]+v*clew[j])+
      (j===2?depth*sin(PI*u)*sin(PI*v):0));
    const panel=(i,j)=>point(i/n,j/n);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const rim=i===n-1||!j||j===n-1;
      const band=i===n-3||j===2||j===n-3;
      const c=rim?red:band&&i>=4&&j>1&&j<=n-3?timber:
        (j%3===0?0xe0b874:i%2?0xffe6aa:ivory);
      const b=panel(i+1,j+1),d=panel(i+1,j);
      m.tri(panel(i,j),b,d,c,M.fabric);
      if(i){
        const tooth=n>10&&((i===n-4&&j>2&&j<n-3)||(j===3&&i>=5&&i<n-4));
        m.tri(panel(i,j),panel(i,j+1),b,tooth?red:tint(c,.93),M.fabric);
      }
    }
    const r=depth*.063;
    spar(m,tack,head,r,timber,r*.7);
    spar(m,tack,clew,r,cedar,r*.67);
    for(let j=0;j<n;j++){
      const a=panel(n,j),b=panel(n,j+1);
      spar(m,a,b,r*.29,timber,r*.28,4);
      if(n>10&&j%2===0){
        const tip=[a[0]+.31,a[1]-.59,a[2]-.16];
        m.tri(a,b,tip,j%4?timber:red,M.fabric);
      }
    }
  }

  function drua(m,world){
    float(m,world,17.92,5.28,b=>{
      canoe(b.at(0,0,1.86),17.92,.86);
      canoe(b.at(-.23,0,-1.86),13.58,.72);
      for(let i=-3;i<=3;i++){
        const x=i*1.31;
        spar(b,[x,1.038,-2.62],[x,1.122,2.76],.136,timber);
        for(const z of [-2.24,2.39])for(const s of both)
          spar(b,[x-.134*s,1.226,z-.174],[x+.134*s,.86,z+.174],.041,coir,.04,4);
      }
      for(let j=0;j<15;j++)
        b.box(0,1.308,j*.318-2.27,8.44,.184,.314,j%3?honey:cedar,M.wood);
      const cabin=b.at(1.81,1.408,-.59);
      for(const x of [-1.23,1.23])for(const z of [-.968,.968])
        spar(cabin,[x,0,z],[x,1.55,z],.086,timber);
      cabin.box(0,.44,0,2.58,.88,2.04,coir,M.wood);
      for(const s of both){
        spar(cabin,[-1.42,.944,s],[1.42,.944,s],.075,red);
        cabin.quad([-1.47,1.43,s*1.27],[1.47,1.43,s*1.27],[1.47,2.21,0],[-1.47,2.21,0],0xc88b48,M.wood);
        for(let i=0;i<5;i++){
          const x=-1.42+i*.71;
          spar(cabin,[x,1.393,1.29*s],[x,2.23,0],.048,timber,.04,4);
        }
      }
      const foot=[-8.76,1.92,1.86],head=[1.93,18.19,.28],clew=[10.47,8.16,-.76];
      const mast=[-1.6,1.13,-.61],neck=[1.93,18.71,.28];
      spar(b,mast,neck,.206,timber,.112,8);
      sail(b,foot,head,clew,16,1.87);
      // The crescent-shaped masthead and sennit shrouds.
      for(const s of both){
        const tip=[neck[0]+.65*s,19.29,.28];
        spar(b,neck,[neck[0]+.48*s,18.86,.28],.172,ivory,.143);
        spar(b,[neck[0]+.48*s,18.86,.28],tip,.148,ivory,.03);
        for(const x of [-3.61,3.56])
          spar(b,[x,1.27,2.55*s],neck,.037,0x483729,.029,4);
        spar(b,clew,[4,1.31,s*2.35],.037,timber,.032,4);
        spar(b,[.15,1.11,2.41*s],[-1.16,3.31,-.49],.103,cedar,.091);
      }
      spar(b,head,neck,.06,coir);
      oar(b.at(4.29,0,1.57),1);
      person(b.at(3.616,1.391,.864,.66),blue,ivory);
      person(b.at(-2.87,1.391,-1.69,-.61),ivory,red);
    });
  }

  function person(m,shirt,wrap,seated=false){
    const skin=0x8c4c30,y=seated?.236:.87;
    for(const s of both){
      if(seated)spar(m,[.087*s,.12,0],[.28*s,.09,.29],.092,skin,.074,5);
      else spar(m,[.115*s,.034,0],[.09*s,.816,0],.07,skin,.091,5);
      const elbow=[s*.313,y+.243,.069];
      spar(m,[s*.19,y+.538,0],elbow,.089,shirt,.062,5);
      spar(m,elbow,[.18*s,y+.101,.244],.069,skin,.049,5);
    }
    m.turn([[seated?.02:.327,.28,wrap],[seated?.058:.38,.276,ivory],
      [y+.031,.205,wrap],[y+.048,.212,shirt],[y+.5,.231,shirt],[y+.567,.096,shirt]],7,M.fabric);
    m.turn([[y+.51,.073,skin],[y+.66,.134,skin],[y+.776,.158,0x281e21],
      [y+.889,.099,0x281e21]],7,M.matte);
  }

  function boundPost(m,h,r,c=red){
    m.turn([[-.17,r*1.14,timber],[.23,r*1.12,cedar],[.3,r*1.07,ivory],
      [.74,r*1.06,c],[.87,r*1.11,coir],[.96,r,cedar],[h-.86,r*.87,cedar],
      [h-.81,r*.97,ivory],[h-.36,r*.96,c],[h-.31,r,ivory],[h,r,timber]],8,M.wood);
    for(const s of both){
      spar(m,[-r,.34,r*.66],[r,.77,r*.66*s],.041,coir,.034,4);
      spar(m,[-r,h-.75,r*.66*s],[r,h-.34,r*.66],.039,coir,.036,4);
    }
  }

  function mat(m,w,h,c=coir,n=8){
    m.box(0,h*.5,-.076,w,h,.14,c,M.wood);
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const left=w*(i/n-.5),y=j*h*.25,up=(i+j)%2;
      const p=[left,y,0],v=[left+w/n,y+h*.25,0],b=[left,y+h*.25,0],a=[left+w/n,y,0];
      m.tri(up?p:b,up?a:p,up?v:a,up?tint(c,.704):tint(c,.91),M.fabric);
    }
    for(const y of [.06,h-.06])m.box(0,y,-.021,w+.06,.117,.086,timber,M.wood);
  }

  // A steep hipped roof on a rectangular timber frame. Each of the four
  // slopes is laid in overlapping courses, ending in a ragged thatch skirt.
  function bureRoof(m,q,w,d,h,large){
    const n=large?13:7,cap=w*.49;
    const point=(t,u,s,hip,offset=0)=>{
      const x=w-(w-cap)*t+.19*sin(PI*t),z=d-(d-.18)*t+.18*sin(PI*t);
      return [hip?s*(x+offset):u*x,t*h,hip?u*z:s*(z+offset)];
    };
    for(const s of both)for(const hip of [true,false]){
      const strips=large?(hip?15:24):6;
      const at=(t,u,offset=0)=>point(t,u,s,hip,offset);
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n,c=tint(0xbe833f,q(.936,1.1)+.23*a);
        const extent=large?.132:.075;
        const next=k=>at(a,k,extent);
        m.quad(at(a,-1),at(a,1),next(1),next(-1),tint(c,.59),M.wood);
        for(let l=0;l<strips;l++){
          const u=2*l/strips-1,v=2*(l+1)/strips-1;
          const tone=tint(c,q(.887,1.065));
          m.quad(next(u),next(v),at(b,v),at(b,u),tone,M.wood);
          if(!large)continue;
          const low=a-q(.006,.021),shift=extent*.51;
          m.tri(next(u),at(low,u*.38+v*.62,shift),next(v),tint(tone,.82),M.wood);
          const edge=at(a,u,extent+.012);
          m.tri(edge,at(a+.064/ n,v,extent),at(a+.82/n,u,.058),tint(c,1.076),M.wood);
        }
      }
      spar(m,at(0,-1),at(0,1),large?.16:.085,timber);
      if(large){
        for(let j=0;j<9;j++){
          const u=j*.25-1;
          spar(m,at(-.013,u),at(.981,u),.087,timber);
        }
      }
    }
    m.box(0,h-.021,0,2*cap,.242,.46,honey,M.wood);
    const r=large?.245:.11;
    spar(m,[-cap-4*r,h+r,0],[cap+4*r,h+r,0],r,timber);
    for(const s of both){
      for(let j=0;j<5;j++){
        const x=s*(cap+(1.46+j*.61)*r);
        spar(m,[x,h+r,0],[x+r*.23*s,h+r,0],r*1.13,j%2?ivory:coir);
      }
      for(const z of both)spar(m,[s*w,-.05,z*d],[s*cap,h,z*.17],r*.66,honey,r*.59);
    }
  }

  function jetty(m,q,w,d,height){
    const n=Math.ceil(d/.33),steps=Math.ceil(d/3.7);
    for(let j=0;j<n;j++)m.box(0,height-.09,(j+.5)*d/n,w,.18,d/n-.014,tint(honey,q(.74,1.04)),M.wood);
    for(const s of both){
      const x=s*(w/2-.186);
      m.box(x,height-.33,d*.5,.23,.391,d,timber,M.wood);
      for(let i=0;i<=steps;i++){
        const z=d*i/steps;
        m.turn([[-3,.181,0x35312d,x,z],[.76,.171,timber,x,z],[height+.78,.158,cedar,x,z],
          [height+.91,.169,ivory,x,z]],7,M.wood);
        if(!i)continue;
        const prev=z-d/steps,mid=[x,height+.427,(prev+z)/2];
        spar(m,[x,height+.746,z],mid,.036,coir,.037,5);
        spar(m,mid,[x,height+.746,prev],.036,coir,.037,5);
        spar(m,[x,.14,z],[x,height-.3,prev],.101,timber);
      }
    }
  }

  function basket(m,q){
    m.turn([[0,.44,0x844c28],[.15,.501,coir],[.21,.52,timber],[.64,.62,coir],
      [.67,.62,timber],[.72,.59,honey],[.67,.531,timber]],9,M.wood,false);
    for(let j=0;j<6;j++){
      const s=j*TAU/5;
      fruit(m,j?.32*cos(s):0,j?.725:.91,j?.32*sin(s):0,.178,q()<.5?0xff810d:0xefad21);
    }
  }

  function boatshed(m,q){
    // Reclaimed stone plinth. The front bay stays open down to the
    // boat cradle, between sections screened with split bamboo.
    m.box(0,-.96,-.72,17.41,1.68,12.81,0x897260,rubble);
    m.box(0,-.163,0,17.69,.294,14.18,0xc28b58,M.wood);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI);
      for(const x of [-7.72,-3.62,3.62,7.72])boundPost(f.at(x,0,5.09),5.654,.275);
      for(const x of [-5.67,5.67]){
        mat(f.at(x,0,5.118),4.013,1.38);
        mat(f.at(x,3.785,5.123),4.013,1.49);
        for(const t of both){
          f.box(x+t*1.177,2.574,5.079,.226,2.49,.288,timber,M.wood);
          for(let l=0;l<4;l++)f.box(x+t*1.623,1.641+l*.568,5.146,.692,.536,.174,honey,M.wood);
        }
        f.box(x,1.388,5.122,3.89,.153,.545,cedar,M.wood);
      }
      if(s<0)mat(f.at(0,0,5.081),7.26,5.347,0xcb9e53,12);
      f.box(0,5.318,5.08,16.33,.429,.552,timber,M.wood);
      for(const d of both){
        spar(f,[d*3.59,3.79,5.078],[d*2.08,5.35,5.078],.14,cedar);
        spar(f,[d*7.72,3.74,5.08],[d*7.72,5.28,3.37],.145,timber);
      }
      const g=m.at(s*7.754,0,0,s*PI/2);
      mat(g,10.06,5.22,0xc89b58,15);
      for(let j=-1;j<=1;j++)boundPost(g.at(j*2.56,0,0),5.49,.23);
      g.box(0,5.37,0,10.22,.42,.49,timber,M.wood);
      for(const d of both){
        const shade=g.at(2.612*d,0,.238);
        shade.box(0,2.72,0,2.43,2.28,.25,0x392824,M.wood);
        for(let j=0;j<7;j++)shade.box(0,1.7+j*.342,.124,2.38,.197,.173,cedar,M.wood);
        for(const x of [-1.22,1.22])shade.box(x,2.72,.052,.171,2.54,.312,timber,M.wood);
      }
    }
    for(const x of [-4.07,0,4.07]){
      spar(m,[x,5.43,-5.43],[x,5.43,5.43],.216,timber);
      spar(m,[x,5.39,0],[x,15.57,0],.257,timber);
    }
    bureRoof(m.at(0,5.607,0),q,9.33,6.49,10.31,true);
    for(const s of both){
      const cornice=m.at(5.464*s,5.091,5.389);
      cornice.box(0,0,0,5.441,.489,.13,red,M.wood);
      for(let j=0;j<10;j++){
        const x=-2.708+j*.5416;
        cornice.tri([x,.223,.068],[x+.271,-.196,.068],[x+.537,.223,.068],ivory,M.paint);
      }
    }
    const sign=m.at(0,4.523,5.513);
    sign.box(0,0,0,5.38,1.613,.237,0x164849,M.wood);
    relief(sign.at(.157,-.51,.121),"FIJI",1.067,ivory,M.paint,1.12);
    for(const s of both){
      for(let j=0;j<5;j++){
        const x=s*(4.41+.38*j);
        spar(m,[x,.19,5.95],[x-.192,3.27,5.68],.064,timber);
        spar(m,[x-.112,2.04,5.79],[x-.215,3.55,5.65],.153,j%2?red:blue,.117);
      }
      m.box(s*5.22,1.467,5.99,2.33,.15,.247,timber,M.wood);
      for(const z of [-1.39,3.29])spar(m,[s*.862,.053,z],[0,.93,z],.141,timber);
    }
    canoe(m.at(0,.965,.581,PI/2),10.967,.697,false);
    person(m.at(2.13,0,5.97,-.564),red,ivory);
    basket(m.at(-2.51,0,6.08),q);
  }

  function fiji(m,q,world){
    const grove=coast(m.at(0,0,-4.71),q,world,18.86,13.43,1.71);
    const hall=m.at(-5.362,2.82,-3.24,.104);
    boatshed(hall,q);
    for(const x of [-12.718,-5.25,2.747]){
      for(const z of [-9.39,2.38])spar(m,[x,-2,z],[x,2.769,z],.39,timber);
    }
    jetty(m.at(-10.192,0,3.826,.02),q,3.81,10.09,2.814);
    person(m.at(-10.66,2.819,10.66,.77),ivory,blue);
    basket(m.at(-10.054,2.824,8.93),q);
    kingfisher(m.at(-11.711,3.946,13.955,.86),false);
    coconut(grove.at(9.27,0,-1.27,.33),q,19.86,2.263,true);
    coconut(grove.at(11.13,0,1.597,-.75),q,12.91,2.79,true);
    coconut(grove.at(5.62,0,-6.84,.49),q,15.731,2.054);
    orchard(grove.at(6.88,0,3.274),q,8.2);
    orchard(grove.at(1.776,0,-7.545),q,11.98);
    for(let j=0;j<17;j++){
      const a=j*1.84;
      ti(grove.at(7.86+cos(a)*4.81,0,sin(a)*4.536),q,q(.81,1.563),j%4===0);
    }
    for(let i=0;i<12;i++){
      const x=6.136+1.641*(i%5),z=5.704-(x-6)*.41-1.752*Math.floor(i/5);
      stone(m.at(x,.31,z,q(0,TAU)),q(.79,1.593),q(1.26,2.67),0x897861);
    }
    coconut(m.at(-15.148,.71,-3.756,-.846),q,20.795,-.161,true);
    coconut(m.at(-14.495,.391,-1.34,.977),q,13.971,-2.31);
    for(let i=0;i<8;i++){
      const a=m.at(-15.251+.297*i,.424,.667+i*.441,i*2.381);
      stone(a,q(.654,1.42),q(.765,1.41),0x997d56);
      ti(a.at(0,.841,0),q,q(.913,1.504),i%2===0);
    }
    glide(m.at(-5.61,8.41,9.76),world,5.21);
    drua(m.at(6.638,0,12.42,.664),world);
  }

  // Two hollowed ridges join above a tidal passage inspired by Sawa-i-Lau.
  function cavern(m,q,world){
    for(const s of both){
      const f=m.at(7.84*s,0,-1.62);
      for(let j=0;j<9;j++){
        const a=j*2.39,x=(j?2.36:0)*cos(a),z=(j?4.92:0)*sin(a);
        const b=f.at(x,0,z,a),r=j?q(1.71,2.83):4.35,h=j?q(5.42,14.4):s>0?14.91:11.86;
        const c=tint(0xb7af8c,q(.71,1.08));
        b.turn([[-3,r*.88,lava],[.41,r*.72,0x554f43],[2.12,r*.67,0x827a69],
          [h*.48,r,c],[h*.83,.83*r,tint(c,.87),.21*r],
          [h,r*.49,0x677136,r*.24]],7,rubble,false);
        world.circle(b,r*.81);
        crown(b,q,r*.24,h+.17,0,.689*r,1.32,j%2?0x527b25:0x355d2e,5);
      }
    }
    const rows=Array.from({length:15},(_,j)=>{
      const t=j/14,x=t*15.22-7.61,y=3.81+4.57*sin(PI*t);
      return Array.from({length:13},(_,i)=>{
        const a=TAU*i/13,r=q(.81,1.13),u=cos(a);
        return [x,y+u*2.47*r,-2.36-4.32*sin(a)*r,
          tint(u>.6?0x557c33:0x988976,q(.73,1.09)+u*.21)];
      });
    });
    m.skin(rows,rubble,false);
    for(let i=0;i<15;i++){
      const x=q(-4.76,4.76),a=m.at(x,7.53-abs(x)*.29,q(-3.13,.97));
      spar(a,[0,0,0],[.12,-q(1.18,2.64),.25],.331,0x7d715d,.02,5);
    }
    outrigger(m.at(1.124,0,9.082,.18),world);
    glide(m.at(.125,5.08,6.81),world,4.33);
  }

  function levuka(m,q){
    const c=0xe6d7b3,slate=0x346380;
    const hall=m.at(-2.87,0,-.8);
    hall.box(0,2.56,0,7.54,5.33,10.48,c,stucco);
    for(const s of both){
      const f=hall.at(0,0,0,s===1?0:PI);
      f.tri([-3.77,5.21,5.24],[3.77,5.21,5.24],[0,9.34,5.24],c,stucco);
      f.quad([4.01,5.11,5.58],[4.01,5.11,-5.58],[0,9.433,-5.58],[0,9.433,5.58],slate,M.metal);
      spar(f,[4.09,5.11,5.59],[0,9.491,5.59],.13,ivory);
      spar(f,[-4.09,5.11,5.59],[0,9.491,5.59],.13,ivory);
      k.shore.arch(f,0,.02,5.258,2.22,4.6,ivory,timber,.17,.16,7);
      f.rod([0,6.09,5.25],[0,6.09,5.38],.688,.688,blue,M.glass,12,true);
      for(const x of [-2.64,2.64])k.shore.arch(f,x,1.66,5.258,1.11,2.82,ivory,blue,.17,.16,6);
      for(const x of [-3.45,-1.15,1.15,3.45])k.shore.arch(f.at(3.778,0,0,PI/2),x,1.56,0,1.17,2.841,ivory,blue,.17,.16,6);
    }
    const a=m.at(4.713,0,2.063);
    a.box(0,6.375,0,3.55,12.761,3.55,0x957f6d,ashlar);
    for(const h of [.46,5.12,8.94,12.76])a.box(0,h,0,3.933,.275,3.933,c,ashlar);
    for(let j=0;j<4;j++){
      const f=a.at(0,0,0,j*PI/2);
      f.box(1.762,6.378,1.762,.38,12.77,.38,c,stucco);
      k.shore.arch(f,0,.15,1.776,1.447,3.98,c,dark,.17,.16,7);
      for(const s of both)k.shore.arch(f,s*.618,5.644,1.777,.78,2.646,c,dark,.16,.12,6);
      f.rod([0,10.714,1.76],[0,10.714,1.932],1.266,1.266,dark,M.metal,16,true);
      f.rod([0,10.714,1.94],[0,10.714,2.004],1.145,1.145,ivory,M.paint,16,true);
      for(let i=0;i<12;i++){
        const t=i*TAU/12;
        f.box(.976*cos(t),10.714+.976*sin(t),2.014,.129,.125,.02,dark);
      }
      spar(f,[0,10.714,2.035],[.59,11.38,2.035],.058,dark);
      spar(f,[0,10.714,2.035],[-.612,10.84,2.035],.069,dark);
      f.turn([[12.883,.47,c,1.76,1.76],[14.65,.063,c,1.76,1.76]],4,stucco,false);
    }
    a.turn([[12.853,2.213,slate],[15.89,.2,slate]],4,M.metal,false,true,PI/4);
    a.box(0,16.321,0,.103,1.391,.12,ivory);
    a.box(0,16.558,0,.791,.106,.12,ivory);
    coconut(m.at(7.245,0,-4.24,-.156),q,11.941,1.882);
  }

  function fijiShore(m,q,i,world){
    if(i===1)return cavern(m,q,world);
    const h=[1.11,0,1.79,1.264,1.53][i];
    const g=coast(m.at(0,0,i===3?-2.13:0),q,world,14.597,i===3?9.39:11.74,h,i===2);
    if(i===2)return levuka(g,q);
    if(i===0){
      const stall=g.at(2.169,0,1.128,.134);
      for(const s of both)for(const d of both)spar(stall,[3.79*s,0,1.812*d],[3.79*s,3.26,1.812*d],.119,timber);
      bureRoof(stall.at(0,3.21,0),q,4.69,2.835,2.797,false);
      stall.box(0,.48,1.122,6.834,.981,1.712,cedar,M.wood);
      for(let j=0;j<4;j++)basket(stall.at(1.49*j-2.23,.971,1.185),q);
      person(stall.at(.619,0,-.34),ivory,red);
      orchard(g.at(-5.146,0,.748),q,10.73,false,true);
      coconut(g.at(2.417,0,-4.295),q,13.835);
      glide(m.at(-2.41,5.417,6.738),world,4.516);
    }else if(i===3){
      coconut(g.at(-4.057,0,-.826,-.18),q,14.091,-2.183);
      orchard(g.at(4.72,0,-.361),q,11.072,false,true);
      jetty(m.at(-5.12,0,1.524),q,2.187,8.93,1.397);
      kingfisher(m.at(-4.201,2.546,10.452,.49),false);
      outrigger(m.at(3.184,0,10.281,-.329),world);
    }else{
      const a=g.at(-3.362,0,0,.326);
      a.box(0,.41,0,10.51,.94,7.85,0x8e7960,rubble);
      a.box(0,2.466,0,9.42,3.23,6.74,0xd4a15b,M.wood);
      for(const s of both){
        const f=a.at(0,.89,0,s===1?0:PI);
        for(const x of [-3.12,3.12])mat(f.at(x,0,3.536),2.762,3.124);
        f.box(0,1.33,3.4,2.25,2.668,.16,timber,M.wood);
        for(const x of [-4.6,-1.29,1.29,4.6])spar(f,[x,0,3.469],[x,3.48,3.469],.147,timber);
        f.box(0,2.756,3.479,2.651,.29,.26,red,M.wood);
      }
      bureRoof(a.at(0,4.052,0),q,5.719,4.108,6.54,false);
      for(let j=0;j<4;j++)a.box(0,.764-j*.21,4.074+j*.37,2.841,.241,.414,0xc0ad8e,ashlar);
      coconut(g.at(3.292,0,-4.962,.134),q,13.89);
      orchard(g.at(6.83,0,1.421),q,9.81);
    }
    for(let j=0;j<6;j++)ti(g.at(q(-6.43,6.43),0,q(-3.41,-2.68)),q,q(1,1.75),j%3===0);
  }

  function catamaran(m){
    for(const s of both){
      canoe(m.at(0,.54,s*1.526),8.56,.64,false);
      spar(m,[s*1.661,1.339,-2.22],[s*1.661,1.339,2.22],.161,red);
    }
    for(let i=0;i<5;i++)m.box(i*.717-1.434,1.539,0,.678,.195,3.63,honey,M.wood);
    spar(m,[0,1.376,0],[1.08,9.11,0],.176,timber,.109);
    sail(m,[-3.73,2.08,1.487],[1.08,8.98,0],[4.61,4.272,-.687],8,1.125);
    for(const s of both)spar(m,[1.08,8.98,0],[s*1.61,1.452,s*2.09],.063,blue,.057,4);
  }

  function hibiscus(m){
    const center=[0,4.882,.08],gold=0xffbc22;
    for(let j=0;j<5;j++){
      const a=j*TAU/5+.124,c=0xff512d;
      const petal=(t,v)=>{
        const w=v*(.094+2.036*sin(PI*t*.87)),r=t*5.31-.762*v*v*t;
        const z=1.28*sin(t*PI*.739)+v*.641*t+.237*cos(8*v)*t;
        return [r*sin(a)+w*cos(a),4.882+r*cos(a)-w*sin(a),z,mix(0xa50737,c,t)];
      };
      for(let i=0;i<6;i++)for(let l=-4;l<4;l++){
        const p=petal(i/6,l/4),u=petal(i/6,(l+1)/4),v=petal((i+1)/6,(l+1)/4),w=petal((i+1)/6,l/4);
        m.quad(p,u,v,w,null,M.fabric);
      }
      const r=j*TAU/5;
      m.tri(center,[3.66*sin(r),4.882+3.66*cos(r),-.543],
        [4.51*sin(r+.59),4.882+4.51*cos(r+.59),-1.362],0x367b32,leaf);
    }
    orb(m,0,4.882,0,1.041,1.041,0xc91034,M.fabric,1,7);
    spar(m,center,[1.534,6.721,3.14],.241,gold,.152);
    for(let i=0;i<9;i++){
      const a=TAU*i/9;
      orb(m,1.476+.436*cos(a),6.712+.446*sin(a),3.12-.104*cos(a),.214,.223,i%2?ivory:gold,M.paint,1,5);
    }
  }

  atlas.add("fiji",{
    main:fiji,shore:fijiShore,emblem:hibiscus,barrier:catamaran,
    view:{distance:67,x:1.75,angle:.136}
  });

  // Cut the slot through the wood with a pair of solid ends. The cavity
  // follows the sag of the middle of the log and has its own dark lip.
  function drum(m,w,r,n){
    const cuts=[-1,-.94,-.83,-.76,-.665,-.39,0,.39,.665,.76,.83,.94,1];
    const edge=(x,a,f=1,c=cedar)=>{
      const u=1+.088*x*x;
      return [w*.5*x,r*(.177*x*x+f*u*cos(a)),r*f*u*sin(a),c];
    };
    const bore=1.111,slit=.305;
    const ring=(x,j,f,c)=>edge(x,bore+slit+(TAU-2*slit)*j/n,f,c);
    for(let i=0;i<cuts.length-1;i++){
      const a=cuts[i],b=cuts[i+1],open=abs(a+b)<1.342;
      const cap=abs(a+b)>1.87,tie=abs(abs(a+b)-1.59)<.021;
      const c=tie?ivory:cap?timber:abs(a+b)>1.42?red:0xe98d39;
      for(let j=0;j<n;j++){
        const d=tint(c,.871+.218*sin(1.71*j+1.336*i));
        m.quad(ring(a,j),ring(b,j),ring(b,j+1),ring(a,j+1),d,M.wood);
        if(open)m.quad(ring(a,j,.731),ring(a,j+1,.731),ring(b,j+1,.731),ring(b,j,.731),0x241921,M.wood);
        if(tie&&j%2===0)m.tri(ring(a,j,1.012),ring(b,j,1.012),ring((a+b)*.5,j+1,1.012),timber,M.paint);
        if(open&&j===2)for(let l=0;l<3;l++){
          const x=a+(b-a)*l/3,y=a+(b-a)*(l+1)/3;
          m.tri(ring(x,j,1.019),ring(y,j,1.019),ring((x+y)*.5,j+1,1.018),ivory,M.paint);
        }
      }
      if(open){
        for(const j of [0,n])m.quad(ring(a,j),ring(b,j),ring(b,j,.731),ring(a,j,.731),honey,M.wood);
      }else m.quad(ring(a,n),ring(b,n),ring(b,0),ring(a,0),c,M.wood);
    }
    for(const s of both){
      for(const x of [s,s*.665]){
        const end=x===s,verts=Array.from({length:n+1},(_,j)=>ring(x,j,end?1:.73,end?honey:timber));
        m.cap(verts,edge(x,0,0,timber),M.wood,s<0);
      }
      for(const f of [.51,.781]){
        const cx=w*.5*s;
        m.rod([cx,.176*r,0],[cx+.042*s,.176*r,0],f*r,f*r,0x904324,M.wood,n,false);
      }
    }
  }

  function suspended(m,world){
    for(const s of both){
      boundPost(m.at(4.723*s,0,0),5.456,.297,red);
      spar(m,[4.694*s,3.985,0],[3.43*s,5.234,0],.166,cedar);
    }
    spar(m,[-5.137,5.261,0],[5.137,5.261,0],.29,timber);
    for(const s of both){
      spar(m,[3.951*s,.326,.527],[4.893*s,2.833,.476],.094,honey);
      spar(m,[4.839*s,2.67,.483],[4.967*s,3.012,.471],.146,ivory);
      spar(m,[4.183*s,.953,.513],[4.814*s,.89,.438],.037,coir);
    }
    const cradle=world.move(m.at(0,5.244,0),t=>[0,0,0,0,.084*sin(1.674*t)]);
    const gong=cradle.at(0,-3.147,0);
    drum(gong,7.867,1.157,18);
    for(const s of both){
      const x=3.128*s;
      for(const d of both){
        spar(gong,[x,3.195,0],[x,1.017,1.035*d],.077,coir,.072);
        spar(gong,[x,1.017,1.035*d],[x,.087,1.283*d],.073,coir);
        spar(gong,[x,.087,1.283*d],[x,-.96,.736*d],.074,coir);
        spar(gong,[x,-.96,.736*d],[x,-1.207,0],.07,coir);
        spar(gong,[x-.18*d,3.159,.318],[x+.18*d,3.159,-.318],.085,coir);
      }
    }
  }

  // A fale tele has a short ridge, three internal supports and an open
  // peripheral ring. Successive bands of thatch trace the curved rafters.
  function dome(m,q,r,h,full){
    const n=full?48:20,rows=full?12:6,lip=full?.18:.097;
    const at=(u,j,e=0)=>{
      const a=j*TAU/n,b=u*1.557,d=(r-1.163)*cos(b)+.083+e;
      return [cos(a)*(d+1.08+sin(b)**5*1.223),h*sin(b)-.41*e,sin(a)*d];
    };
    for(let y=0;y<rows;y++){
      const u=y/rows,v=(y+1)/rows;
      for(let i=0;i<n;i++){
        const a=at(u,i,lip),b=at(u,i+1,lip),c=at(v,i+1),d=at(v,i);
        const hue=tint(mix(0xb67841,0xecc17b,v),q(.852,1.117));
        m.quad(a,d,c,b,hue,M.wood);
        m.quad(a,b,at(u,i+1),at(u,i),tint(hue,.56),M.wood);
        if(!full)continue;
        const t=q(.18,.79);
        m.tri(a,b,at(u-q(.004,.015),i+t,lip*.55),tint(hue,.83),M.wood);
        m.tri(a,at(u+.47/rows,i+t,lip*.78),at(u,i+.212,lip+.018),tint(hue,1.18),M.wood);
      }
    }
    m.turn([[h-.084,2.52,timber,0,0,.112],[h+.223,2.414,honey,0,0,.116]],12,M.wood);
    if(!full)return;
    for(let j=0;j<n/2;j++){
      const a=j*2;
      for(let i=0;i<6;i++)spar(m,at(i/6,a,-.209),at((i+1)/6,a,-.209),.082,timber,.075,4);
      for(const u of [.029,.446,.754])spar(m,at(u,a,-.265),at(u,a+2,-.265),.089,cedar,.087,5);
    }
    for(let j=0;j<n*3;j++){
      const a=at(0,j/3,.098),b=at(0,(j+1.31)/3,.088);
      const toe=at(q(-.031,-.018),(j+.42)/3,.169);
      m.tri(a,b,toe,tint(0xbd7e3f,q(.67,1.18)),M.wood);
    }
  }

  function meetingHouse(m,q,world){
    const n=16,r=11.76,h=6.02;
    m.turn([[-1.987,13.553,0x65554b],[-.61,13.589,0x76655b],[-.373,13.49,0x90725e],
      [-.176,13.451,0xa99a77],[0,13.391,0xefe1b9]],40,rubble,false);
    for(let j=0;j<51;j++){
      const a=j*TAU/51,b=m.at(13.458*sin(a),-.764,13.458*cos(a),a);
      b.box(0,0,0,1.621,q(.523,1.142),.382,tint(0x95816e,q(.68,1.16)),ashlar);
    }
    m.turn([[.014,11.86,0xc79257],[.052,11.54,0xe3b272]],36,M.fabric);
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=m.at(0,0,0,a);
      // A clear span on the channel side exposes the log and its slings.
      if(i)boundPost(b.at(0,0,r),h+.354,.31,i%4?red:blue);
      const f=b.at(r*sin(PI/n)*cos(PI/n),0,r*cos(PI/n)**2,PI/n);
      const w=2*r*sin(PI/n);
      f.box(0,h-.224,0,w+.147,.513,.472,timber,M.wood);
      f.box(0,h-.482,.041,w+.176,.116,.504,coir,M.wood);
      if(i&&i!==n-1){
        const open=i<4||i>11||i%3;
        const drop=open?.447:3.882;
        mat(f.at(0,h-drop-.546,.005),w-.401,drop,open?coir:0xbb7d4a,open?4:9);
        spar(f,[-w*.471,h-drop-.524,.017],[w*.471,h-drop-.524,.017],.133,honey);
        for(const t of both)spar(f,[w*.296*t,h-.29,.184],[w*.296*t,h-drop-.71,.184],.033,timber,.031,4);
      }
      if(i)for(const s of both)spar(b,[0,h-1.43,r],[s*1.267,h-.232,r-.277],.109,cedar);
    }
    dome(m.at(0,h,0),q,13.56,11.34,true);
    for(const x of [-2.016,0,2.016]){
      boundPost(m.at(x,0,0),17.316,.381);
      for(const s of both)spar(m,[x,9.102,0],[x,13.34,8.48*s],.137,timber);
    }
    spar(m,[-2.413,17.177,0],[2.413,17.177,0],.279,timber);
    for(let j=1;j<8;j++){
      const b=m.at(0,.068,0,.7854*j);
      b.box(0,.024,8.131,4.116,.046,3.037,j%2?0xc26934:0xb86c44,M.fabric);
      for(const s of both)b.box(0,.052,8.137+s*1.23,4.067,.023,.226,coir,M.fabric);
      if(j%2){
        person(b.at(.63,.057,8.135,2.967),j%3?ivory:blue,red,true);
        person(b.at(-.65,.057,8.066,3.46),red,ivory,true);
      }
    }
    suspended(m.at(0,.022,10.884),world);
    for(let j=0;j<7;j++)
      m.box(0,-.139-j*.249,13.53+j*.387,6.45,.321,.504,tint(0xbea384,q(.76,1.093)),ashlar);
  }

  function samoa(site,q,world){
    // The opening faces the gap between the mangroves, from both courses.
    const m=site.at(0,0,0,-.765);
    const sand=coast(m.at(0,0,-.887),q,world,20.894,17.521,2.17,true);
    const room=m.at(.673,3.818,-1.697,.148);
    meetingHouse(room,q,world);
    coconut(m.at(-14.96,2.05,-1.04,-.184),q,17.344,-.626,true);
    coconut(m.at(-11.34,1.659,-8.557,.264),q,21.611,-1.603,true);
    coconut(m.at(11.45,1.48,-9.484,-.2),q,19.37,1.217,true);
    orchard(m.at(14.756,1.386,1.089),q,12.068,true);
    orchard(m.at(-13.358,1.788,5.613),q,10.348,true);
    for(let i=0;i<28;i++){
      const a=i*TAU/35+.662;
      const f=sand.at(14.41*sin(a),-.29,13.22*cos(a));
      ti(f,q,q(.975,1.963),i%3===0);
    }
    for(const s of both){
      const side=sand.at(s*8.116,-.276,11.768);
      for(let j=0;j<9;j++){
        const u=q(-3.76,3.546),z=q(-1.175,1.496)-u*s*.541;
        const a=side.at(u,0,z,q(0,TAU));
        stone(a,q(.667,1.161),q(.704,1.386),tint(lava,q(.927,1.104)));
        ti(a.at(0,.43,0),q,q(.516,1.577),j%2===0);
      }
    }
    outrigger(m.at(-5.138,0,17.214,-.278),world);
  }

  // Saleaula. Keep the nave roofless and carry the old lava flow right
  // through the openings. The window heads have inner and outer reveals.
  function ruins(m,q){
    const c=0xd2be98;
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI);
      for(const end of [true,false]){
        const b=end?f.at(0,0,7.248):f.at(5.43,0,0,PI/2);
        const count=end?3:4;
        for(let j=0;j<count;j++){
          const a=b.at((j+.5-.5*count)*3.613,0,0),h=end&&j===1?3.965:3.37;
          for(const d of both){
            a.box(d*1.429,h*.5,0,.762,h,.634,tint(c,q(.787,1.072)),stucco);
            if(!end||j!==1)a.box(.523*d,.47,0,1.051,.97,.634,0xb7a58d,stucco);
          }
          for(let l=0;l<7;l++){
            const arc=(i,z,r)=>[r*cos(i*PI/7),h+r*sin(i*PI/7),z];
            for(const d of both){
              const p=arc(l,.316*d,1.052),u=arc(l+1,.316*d,1.052);
              a.quad(p,u,[u[0],5.49,u[2]],[p[0],5.49,p[2]],c,stucco);
              a.quad(arc(l,.364*d,1.041),arc(l+1,.364*d,1.041),
                arc(l+1,.364*d,1.243),arc(l,.364*d,1.243),tint(0xa58a6a,q(.77,1.26)),ashlar);
            }
            a.quad(arc(l,-.361,1.041),arc(l+1,-.361,1.041),arc(l+1,.361,1.041),arc(l,.361,1.041),0x89755c,stucco);
          }
          for(const d of both)a.box(1.429*d,(h+5.49)*.5,0,.762,5.49-h,.634,c,stucco);
          a.box(0,5.544,0,3.664,.271,.711,0xb7a887,ashlar);
          if(!end)a.box(-1.531,2.833,.49,.58,5.736,.431,0x9d8c6f,rubble);
        }
        if(end){
          for(let i=-6;i<=6;i++){
            const h=(6.61-abs(i))*.75+q(-.326,.24);
            b.box(i*.853,5.609+h*.5,0,.861,h,.63,tint(c,q(.84,1.05)),stucco);
          }
          b.rod([0,7.468,.316],[0,7.468,.372],.742,.742,0x61514a,M.rock,14,true);
        }
      }
    }
    for(let i=0;i<20;i++){
      const a=m.at(q(-3.618,3.588),.12,q(-9.148,8.678),q(-.309,.309));
      stone(a,q(1.09,2.112),q(.69,1.618),tint(lava,q(.67,1.133)));
    }
  }

  function spout(m,q,world,scale,phase){
    const jet=world.move(m,t=>{
      const a=t*1.706+phase,u=Math.max(0,cos(a));
      return [0,(u*u-1)*15.61*scale,0,.22*sin(a)];
    });
    for(let j=0;j<8;j++){
      const f=jet.at(0,0,0,j*2.39),h=q(8.42,14.61)*scale,r=q(.21,.57)*scale;
      const z=q(.993,3.16)*scale;
      f.turn([[-4,r*.61,0x3aa6bd],[.34,r*.826,0x59d3df,0,.19],[h*.46,r,0x8be4ec,0,z*.29],
        [h*.844,.58*r,0xc3f0fa,0,z*.74],[h,.16*r,0xf6feff,0,z]],5,M.falls);
      for(let i=0;i<2;i++){
        const a=f.at(q(-.42,.51),h*q(.765,1.052),z+.87*q());
        a.turn([[-.27*scale,.03,0xace2f7],[0,.115*scale,0xdafbfa],[.23*scale,.036,ivory]],4,M.falls);
      }
    }
    world.circle(m,1.724*scale);
  }

  function falls(m,q){
    for(let i=-5;i<=5;i++){
      const x=1.914*i,z=-2.51+.16*i*i,h=q(8.536,13.778);
      const a=m.at(x,0,z,.16*i);
      const c=tint(0x736956,q(.688,1.143));
      a.turn([[-2.65,2.067,lava],[1.774,2.134,c],[3.971,1.766,0x645d4e],
        [h*.79,1.96,c],[h,1.67,0x627332]],7,rubble,false);
      crown(a,q,.18,h+.26,0,1.968,1.897,i%2?0x437731:0x729731,5);
      if(abs(i)>2)continue;
      for(let j=0;j<4;j++){
        const b=a.at(j*.552-.81,0,4.491+.18*sin(3.21*j));
        b.turn([[-.31,.397,0x82c9d5],[.207,.539,0xd5f9fa],[j%2?.593:.454,.232,0xf6ffff]],4,M.falls);
      }
      for(let j=0;j<5;j++){
        const w=q(.084,.324),tone=tint(0xb9f1fb,q(.75,1.094));
        a.at(j*.342-.643,0,0).turn([[-2,w,ivory,0,4.291],[.22,w*1.27,tone,0,4.141],
          [h*.617,w*.89,tone,0,3.46+.193*cos(2.119*j)],[h*.98,w,0xddf9fe,0,2.363],
          [h+.037,w,tone,0,1.192]],5,M.falls);
      }
    }
  }

  function rainforest(m,q){
    for(const s of both){
      for(let j=0;j<16;j++)spar(m,[6.68*s,.45*j,1.346],[6.68*s,.45*j,3.55],.073,cedar,.073,4);
    }
    for(const s of both){
      orchard(m.at(s*6.86,0,-1.882),q,s>0?13.071:14.117,true,true);
      for(const z of both)spar(m,[6.68*s,-.186,2.45+z*1.164],[6.68*s,9.083,2.45+z*1.164],.171,timber);
    }
    const at=(i,y,z)=>{
      const x=(i/17-.5)*13.36;
      return [x,5.839+.0387*x*x+y,2.45+z];
    };
    for(let i=0;i<17;i++){
      const [x,y,z]=at(i+.5,0,0);
      m.box(x,y,z,.716,.142,2.471,tint(honey,q(.671,1.062)),M.wood);
      for(const s of both){
        spar(m,at(i,1.179,s*1.164),at(i+1,1.179,s*1.164),.045,coir,.044,4);
        spar(m,at(i,-.079,s*1.164),at(i+1,-.079,s*1.164),.069,timber,.069,4);
        if(i%2===0)spar(m,at(i,-.109,s*1.164),at(i,1.238,s*1.164),.041,coir,.042,4);
      }
    }
    person(m.at(1.123,5.96,2.57),red,blue);
  }

  function samoaShore(m,q,i,world){
    if(i===3){
      coast(m.at(0,0,-4.24),q,world,12.37,7.73,2.69,true);
      falls(m,q);
      for(const s of both){
        coconut(m.at(s*7.844,1.72,-4.584),q,11.44,s*1.34);
        world.circle(m.at(s*2.78,0,1.717),2.849);
      }
      return;
    }
    const h=[1.618,1.02,1.593,0,1.12][i];
    const g=coast(m.at(0,0,i===4?-2.527:0),q,world,14.59,i===4?10.11:13.392,h,i!==4);
    if(i===0){
      ruins(g.at(-1.041,0,-.739,.292),q);
      coconut(g.at(7.094,0,-2.062),q,14.167);
    }else if(i===1){
      for(let j=0;j<29;j++){
        const x=q(-10.554,10.559),z=q(-6.48,6.293);
        stone(g.at(x,.124,z,q(0,TAU)),q(1.155,2.481),q(.544,2.722),tint(lava,q(.562,1.014)));
      }
      spout(m.at(-3.981,0,4.194),q,world,1,.153);
      spout(m.at(4.278,0,.226),q,world,.762,1.609);
      coconut(g.at(7.072,0,-4.356),q,9.789);
    }else if(i===2)rainforest(g,q);
    else{
      for(const s of both){
        const hut=g.at(5.238*s,0,1.666*s,.23*s);
        hut.turn([[-.169,3.984,0x7d695b],[.691,3.943,0x88735a],[.855,4.078,honey]],18,rubble,false);
        for(let j=0;j<10;j++){
          const a=j*TAU/10;
          spar(hut,[3.422*cos(a),.738,3.422*sin(a)],[3.422*cos(a),3.566,3.422*sin(a)],.124,timber);
        }
        dome(hut.at(0,3.537,0),q,4.193,3.832,false);
        person(hut.at(.51,.864,2.618),s>0?red:ivory,blue,true);
      }
      coconut(g.at(-.391,0,-4.612),q,14.141,-2.38);
      outrigger(m.at(-1.615,0,10.576,.348),world);
    }
    for(let j=0;j<(i===0||i===2?7:9);j++){
      const t=j*2.4;
      ti(g.at(9.176*cos(t),-.175,6.083*sin(t)),q,q(.74,1.461),j%3===0);
    }
  }

  function pate(m){
    for(const s of both){
      m.box(s*2.795,.362,0,1.061,.723,4.038,timber,M.wood);
      for(const d of both)spar(m,[s*2.795,.31,d*.84],[s*2.795,1.726,d*1.749],.253,honey);
      spar(m,[1.472*s,4.652,0],[3.365*s,8.522,.15],.276,cedar,.184);
      spar(m,[3.194*s,8.172,.138],[3.474*s,8.776,.159],.263,ivory,.329);
    }
    drum(m.at(0,2.863,0,-.236),8.56,2.154,16);
  }

  // A continuous fluted whorl. The final sweep opens out to a rolled
  // cream rim and turns back into the shadowed interior of the shell.
  function conch(m){
    const n=12,steps=77,aperture=.853;
    const ring=(t,k,c)=>{
      const angle=TAU*4.18*(t-1)+aperture;
      const flare=Math.max(0,(t-.934)/.066),r=.144+1.858*t**2;
      const x=.21+1.887*t,z=.63+.133*sin(t*TAU*23);
      return Array.from({length:n},(_,j)=>{
        const a=j*TAU/n,w=k*r*(1+flare*.491)*(1+.064*cos(a*3));
        const u=x+w*cos(a);
        return [u*cos(angle)-.081,10.04-6.836*t+w*sin(a)*1.074,u*sin(angle)+z*.43,
          c??(j%3===0?0xc57442:sin(23*t*TAU)>0?0xffdd9b:0xfff0cc)];
      });
    };
    const bands=Array.from({length:steps+1},(_,i)=>ring(i/steps,1));
    bands.push(ring(1,.928,ivory),ring(.996,.841,0xffa66d),ring(.989,.789,0xab4c34),ring(.962,.696,0x5b2031));
    m.skin(bands,M.matte);
    m.cap(bands.at(-1),[.97,3.512,.53,0x341e2b],M.matte);
    m.cap(bands[0],[0,10.124,.23,ivory],M.matte,true);
  }

  atlas.add("samoa",{
    main:samoa,shore:samoaShore,emblem:conch,barrier:pate,
    view:{distance:69,x:.672,angle:-.726}
  });
})();
