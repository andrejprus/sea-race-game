(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,ashlar,turf,adult,face,stucco,crown}=k.shore;
  const {sin,cos,abs,PI}=Math, both=[-1,1];
  const bark=0x532e21, ebony=0x251d1c, flax=0xdeb064, bone=0xffefbf,
    brass=0xe6a13a, ochre=0xc14922, reef=0x36303a, sea=0x79c6d9, foam=0xeaffff;
  const vermilion=0xff3d0c, seal=0xba260e, sumi=0x1e2229, bronze=0x29403e, paper=0xffe6be;
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*TAU/n,i));
  const lean=(a,b,t)=>a+(b-a)*t;

  function bulb(m,x,y,z,w,h,d,c,mat,n=6){
    const row=(e,r,l)=>loop(n,a=>[x+w*r*cos(a),y+h*e,z+d*r*sin(a),tint(c,l)]);
    const rows=[row(-.62,.76,.76),row(.11,1,1),row(.74,.67,1.05)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,c],mat,true);
    m.cap(rows[2],[x,y+h,z,c],mat);
  }

  // A continuous tapered curl, also used for the little tusks on the carvings.
  function tusk(m,x,y,z,r,sign,c,n=17,sides=5){
    const rows=[];
    for(let i=0;i<=n;i++){
      const t=i/n,a=.57+t*TAU*1.03,b=r*(1-.41*t*t);
      const w=r*(.018+.213*(1-t*t)),shade=mix(c,bone,.61*t);
      rows.push(loop(sides,u=>[x+sign*cos(a)*(b+w*cos(u)),y+sin(a)*(b+w*cos(u)),
        z+r*t*.145+sign*w*sin(u),shade]));
    }
    m.skin(rows,M.matte);
    for(const j of [0,n]){
      const [a,b]=[rows[j][0],rows[j][sides>>1]];
      m.cap(rows[j],[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,c],M.matte,!j);
    }
  }

  function rock(m,q,r,h,c=reef,n=6){
    const offset=q(-.21,.23),d=q(.63,1.03),rot=q(0,TAU),w=q(.48,.83);
    const points=loop(n,a=>[cos(a+rot),sin(a+rot),q(.69,1.09),q(-.23,.04)]);
    const layer=(u,v,f,g)=>points.map(([x,z,b,e])=>[
      (x*b*v+offset*u)*r,h*(u+e*f),z*d*r*v*b,tint(c,g+e*.39)]);
    const rows=[layer(-.91,.85,0,.58),layer(.17,1,.43,.72),
      layer(.68,.94,1,1),layer(.98,w,.72,1.21)];
    m.skin(rows,M.rock,false);
    m.cap(rows[3],[offset*r,h,.03*r,c],M.rock);
  }

  // The headlands have a level upper bench, a dipped cove, and a scarp
  // with separate high and low water marks. Keep the wash on the wetted rim.
  function bench(m,q,world,w,d,h,bend,volcanic,grass=true){
    const n=w>15?44:24,phase=q(0,TAU);
    const bank=loop(n,a=>{
      const widen=t=>Math.sign(t)*abs(t)**.81;
      const jagged=w>15?.043:.079;
      return [widen(cos(a)),widen(sin(a)),.919+jagged*cos(a*3+phase)+q(-.063,.043),
        q(-.147,.064),q(.696,1.11)];
    });
    const row=(y,f,c,t=1)=>bank.map(([x,z,wave,dy,l])=>{
      const r=f+(wave-.966)*t;
      return [x*w*r,y+dy*t*h,d*z*r+bend*x*x*f,tint(c,l)];
    });
    const base=volcanic?reef:0x6a7165,high=volcanic?0x5b4b42:0x89887a;
    const cover=grass?(volcanic?0x859139:0x617835):0x514342;
    const wash=row(.012,.962,tint(base,.68));
    const rim=row(.81*h,.877,high,.84),level=row(h,.778,cover,0);
    m.skin([row(-3.2,.92,0x29302e),wash,row(.24*h,.948,base),row(.54*h,.94,high,.7),rim],M.rock,false);
    m.skin([rim,row(.938*h,.84,cover,.42),level],grass?turf:M.sand);
    m.cap(level,[0,h,0,cover],grass?turf:M.sand);
    for(let i=0;i<n;i+=3){
      const [x,,z]=wash[i],k=.258*Math.min(w,d),u=1-k/Math.hypot(x,z);
      world.circle(m.at(x*u,0,z*u),k);
      const escarp=sin(phase+i*1.126);
      const a=m.at(x*.983,0,z*.983);
      const path=!volcanic&&z>0&&abs(x)<3.486;
      rock(a,q,q(.91,1.626),h*q(.478,1.171)*(path?.257:1),tint(base,q(.85,1.3)));
      if(w>15||!grass||z<-.5||abs(x)<2.78)continue;
      // Tangled groundcover over the lip and grass fans at the splash line.
      for(let j=0;j<3;j++){
        const [u,,v]=level[i+j],f=m.at(u*.999,h-.164,v*.999),r=.819+.172*j+.193*escarp;
        const color=tint(volcanic?0x5d892c:0x516d31,1+escarp*.296);
        const leaves=loop(7,a=>[r*cos(a),r*(.412+.227*cos(a*4+phase)),r*sin(a),color]);
        f.cap(leaves,[.11*r,r,0,color],50);
        f.cap(leaves,[0,-.372*r,0,color],50,true);
        for(let l=0;l<9;l++){
          const x1=cos(l*2.4)*r,y1=r*(.556+.826*sin(l)),z1=sin(l*2.4)*r;
          f.tri([x1*.537-.118,-.098,z1*.647],[x1*.537+.112,-.154,z1*.546],
            [x1,y1,z1],tint(color,1.436),M.leaf);
        }
      }
    }
    return m.at(0,h,0);
  }

  // Ambrym slit gongs. Both rounded lips turn back into a hollow trunk.
  // The painted eye rims, projecting brow, nose and crests are carved relief.
  function gong(m,h,w,index,detail){
    const n=detail?12:7,wood=[0xbd6732,0x955033,0xb55d2c,0xa74c24,0x8c4122][index];
    const pigment=[0xf15112,0x139684,0xf44b26,0x8eaa32,0xfbba39][index];
    const base=detail?-.26:0;
    for(const s of both){
      const side=(y,r,lip,c)=>{
        const arc=Array.from({length:n+1},(_,i)=>{
          const a=lean(lip,PI,i/n);
          return [s*w*r*sin(a),y,w*r*cos(a),tint(c,i%3===0?.89:1.04)];
        });
        arc.push([w*.034*s,y,-w*.44,ebony],[w*s*r*sin(lip)*.71,y,w*.63,ebony]);
        return s<0?arc:arc.reverse();
      };
      const rows=[side(base,1.04,.002,ebony),side(.091*h,1,.014,wood),
        side(.124*h,1,.164,wood),side(.521*h,.935,.176,wood),side(.58*h,.99,.081,wood),
        side(.615*h,.992,.005,wood)];
      m.skin(rows,M.wood,false);
    }
    m.box(0,.334*h,.585*w,w*.347,.524*h,w*.121,0x150f11,M.wood);
    const crownY=h-.24*w,eye=crownY-1.42*w;
    m.turn([[h*.58,.96*w,wood],[eye-.48*w,1.028*w,wood],
      [eye,1.139*w,ebony],[eye+.597*w,1.07*w,wood],[crownY,.84*w,wood]],
      detail?15:8,M.wood,true);
    const disc=(x,y,z,r,depth,c,mat=M.paint)=>m.rod([x,y,z],[x,y,z+depth],r,r*.927,c,mat,detail?11:6,true);
    for(const s of both){
      const x=.531*w*s;
      disc(x,eye,.63*w,.559*w,.448*w,pigment);
      disc(x,eye,1.065*w,.429*w,.087*w,bone);
      disc(x,eye,1.129*w,.272*w,.072*w,ebony);
      if(detail){
        disc(x,eye,1.193*w,.131*w,.047*w,pigment);
        const brow=[.045*w*s,eye+.36*w,1.223*w];
        m.rod(brow,[.78*w*s,eye+.619*w,1.032*w],.167*w,.145*w,wood,M.wood,6,true);
        m.rod([.78*w*s,eye+.619*w,1.032*w],[1.09*w*s,eye+.14*w,.562*w],.167*w,.083*w,wood,M.wood,6);
        for(let j=0;j<7;j++){
          const a=j*.415;
          m.rod([x+.353*w*cos(a),eye+.353*w*sin(a),1.136*w],
            [x+.353*w*cos(a),eye+.353*w*sin(a),1.172*w],.036*w,.035*w,ochre,M.paint,4,true);
        }
        tusk(m,x*1.115,eye-1.047*w,.87*w,.336*w,s,flax,15);
        const f=m.at(0,0,0,s*.71);
        f.rod([0,h*.531,.9*w],[s*w*.178,.361*h,1.016*w],.117*w,.149*w,ochre,M.wood,6);
        f.rod([s*w*.178,.361*h,1.016*w],[-s*w*.271,.414*h,1.021*w],.155*w,.113*w,flax,M.wood,5);
        for(let j=0;j<3;j++){
          const u=.18*h+j*w*.47;
          f.tri([-.36*w,u,.992*w],[.36*w,u,.992*w],[0,u+.38*w,1.038*w],
            j===1?pigment:bone,M.paint);
        }
      }
    }
    m.turn([[eye-1.052*w,.142*w,wood,0,1.375*w],[eye-.816*w,.274*w,pigment,0,1.36*w,1.44],
      [eye-.365*w,.17*w,wood,0,1.181*w,1.87],[eye+.55*w,.106*w,wood,0,1.06*w]],detail?8:5,M.wood);
    if(detail){
      m.rod([-.437*w,eye-.864*w,1.469*w],[.441*w,eye-.864*w,1.469*w],.057*w,.062*w,bone,M.matte);
      const cap=m.at(0,crownY,0);
      cap.turn([[-.702*w,1.029*w,wood],[-.568*w,1.037*w,pigment],
        [-.467*w,1.05*w,flax],[-.352*w,1.028*w,ebony],[.114*w,.859*w,wood]],15,M.wood);
      for(let j=0;j<17;j++){
        const a=cap.at(0,0,0,j*TAU/17),l=w*(.188+.16*(j%2)+.174*(index%2));
        a.rod([0,-.377*w,.91*w],[0,l,.897*w],.145*w,.103*w,j%2?wood:pigment,M.wood,5,true);
      }
      for(const [u,c] of [[.031,pigment],[.064,flax],[.077,ebony]])
        m.rod([0,u*h,0],[0,(u+.013)*h,0],1.043*w,1.04*w,c,M.wood,13);
    }else m.rod([0,crownY-.416*w,0],[0,crownY+.109*w,0],1.026*w,.827*w,pigment,M.wood,9,true);
  }

  // Two crossed namele fronds inside a tapering, open-ended boar's tusk.
  function namele(m,r,near){
    tusk(m,0,0,0,r,1,0xe8a02f,near?38:25,near?10:6);
    for(const s of both){
      const z=s*.046*r,stem=t=>[s*r*(1.076*t-.482),r*(t*1.44-.72),z];
      m.rod(stem(0),stem(.97),r*.053,r*.019,0x52762a,M.wood,5);
      const count=near?8:6;
      for(let i=0;i<count;i++)for(const p of both){
        const t=.28+i*.63/count, [x,y]=stem(t),l=r*(.262-.157*t);
        const tip=[x+s*l*(1+p*.96),y+l*(1.31-.82*p),z+.025*r];
        const mid=[x+s*l*(.59+p*.54),y+l*(.967-.553*p),z+.066*r];
        const c=i%2?0xa9d83b:0x64a628;
        m.tri(stem(t),tip,mid,c,M.leaf);
        m.tri(mid,tip,stem(t+.063),tint(c,.87),M.leaf);
      }
    }
  }

  function palm(m,q,h,leanX,full=false){
    const w=h*.022;
    const axis=t=>[leanX*(1.58*t-.58*t*t),h*t,h*.033*sin(2.4*t)];
    const rows=[];
    for(let i=-1;i<=12;i++){
      const t=i/12,[x,y,z]=axis(t),r=w*(1.26-.45*t+(i===0?.62:0));
      rows.push([y,r,tint(0x98633b,q(.67,1.06)),x,z]);
      if(full&&i>0&&i<12)rows.push([y+.113,r*1.095,0x653d28,x,z]);
    }
    m.turn(rows,full?8:6,M.wood);
    const bud=m.at(...axis(1)),count=full?15:10;
    for(let i=0;i<count;i++){
      const b=bud.at(0,0,0,i*2.398),a=i/count,l=Math.min(5.1,h*.312)*q(.81,1.03);
      const color=tint(a>.63?0x83a135:0x387629,q(.81,1.17));
      const n=full?8:6;
      const at=(t,s)=>{
        const u=Math.max(.017,sin(PI*t)**.54);
        return [(s*u*.134+.08*t*t)*l,l*(t*(.53+a*.91)-t*t*1.194-abs(s)*.101*u),l*t];
      };
      for(let j=0;j<n;j++){
        const t=j/n,u=(j+1)/n;
        for(const s of both){
          const r=q(.72,.993),c=tint(color,q(.79,1.13));
          b.quad(at(t,0),at(u,0),at(u,s*r),at(t+.029,s),c,M.leaf);
          if(full&&j>0&&j<n-1)b.tri(at(t+.011,s*.62),at(u+.043,s*1.145),at(u,s*.44),c,M.leaf);
        }
      }
      if(full&&i%3===0)bulb(b,.16,-.184,.355,.183,.272,.216,0x9ea338,M.wood,5);
    }
  }

  function tiPlant(m,q,h){
    const red=q()<.29;
    for(let i=0;i<14;i++){
      const a=m.at(0,0,0,i*2.399),l=q(.71,1.14)*h;
      const shade=tint(red?0xb2242d:0x76a633,q(.58,1.2));
      const tip=[l*.107,l*(.14+i/15),l*(1-i*.055)];
      const mid=[0,l*(.46+i*.026),l*(.42-i*.021)];
      for(const s of both)a.quad([0,-.241,0],[l*.116*s,mid[1]*.91,mid[2]+.03],tip,mid,
        s<0?shade:tint(shade,.74),M.leaf);
    }
  }

  // Overlapping runs of natangura sweep almost to the ground. Each strip
  // has an exposed lower edge with a split, ragged fringe of leaflets.
  function thatch(m,q,w,d,h,large){
    const n=large?15:7,count=large?19:8;
    for(const s of both){
      const at=(t,u,b=0,e=0)=>[s*(w*(t+.038*sin(t*PI))+b),
        h*(1-t)+.291*u*u+e,d*u*(1-.056*t)];
      for(let j=0;j<n;j++){
        const c=tint(0xb67531,q(.845,1.103)),t=j/n,l=(j+1)/n;
        for(let i=0;i<count;i++){
          const u=2*i/count-1,v=2*(i+1)/count-1;
          const b=large?.218:.132;
          const color=tint(c,q(.91,1.14));
          m.quad(at(t,u),at(t,v),at(l,v,b),at(l,u,b),color,M.wood);
          m.quad(at(l,u,b),at(l,v,b),at(l,v),at(l,u),tint(c,.6),M.wood);
          if(large||!j||j===n-1){
            for(let a=0;a<3;a++){
              const mid=lean(u,v,(a+.5)/3),cut=q(.13,.41),y=q(.22,.38)*b;
              m.tri(at(l,mid-.02,b+.011,y),at(l,mid+.019,b+.011,y),
                at(l,mid+.013,b+.085,-cut),tint(c,q(.7,1.28)),M.wood);
            }
          }
        }
        for(const z of both){
          m.quad(at(t,z,-.19),at(t,z),at(l,z,.219),at(l,z,-.19),flax,M.wood);
          m.rod(at(t,z,-.16,-.161),at(l,z,-.155,-.161),large?.245:.151,large?.246:.157,
            j%4===0?ochre:bark,M.wood,6,true);
        }
      }
      const a=[s*.17,h+.063,-d],b=[s*.17,h+.063,d];
      m.rod(a,b,.284,.272,0x936031,M.wood,7,true);
      for(const z of both)m.rod(at(0,z),at(1,z,-.16),.164,.13,ebony,M.wood,6);
    }
    for(let i=0;i<=n;i++){
      const z=lean(-d,d,i/n);
      m.rod([0,h+.062,z-.094],[0,h+.062,z+.094],.449,.45,flax,M.wood,8);
    }
  }

  function nakamal(a,q){
    const m=a.at(0,.51,-4.73);
    m.box(0,-.47,0,21.98,.94,14.07,0x654b3e,M.rock);
    for(let j=-13;j<=13;j++)m.box(.782*j,.061,0,.773,.169,13.89,tint(0xb8834b,q(.77,1.072)),M.wood);
    thatch(m.at(0,.872,0),q,11.38,7.004,19.92,true);
    for(const s of both){
      const f=m.at(0,0,s*5.746,s===1?0:PI),top=[0,20.697,0];
      f.tri([-11,.076,0],[11,.076,0],top,0xbb7740,M.wood);
      f.box(0,2.273,.04,17.33,4.421,.089,ebony,M.wood);
      for(let i=-6;i<=6;i++){
        const w=1.302*i;
        const beamH=20.58-abs(w)*1.872;
        const overDoor=abs(i)===2||abs(i)===3;
        f.rod([w,overDoor?4.1:.07,.155],[w,beamH,.166],.176,.126,bark,M.wood);
        if(overDoor||i===0)continue;
        for(let j=0;j<7;j++){
          f.box(w-.651*Math.sign(i),.473+j*.561,.155,1.24,.515,.117,j%2?0xa6662d:0xcf954a,M.wood);
        }
      }
      for(const u of both){
        const x=u*3.514;
        for(const p of both){
          const jamb=x+p*1.532;
          f.rod([jamb,.08,.314],[jamb,4.871,.314],.219,.208,0xa54220,M.wood,8);
          f.rod([jamb,3.407,.314],[jamb,3.83,.314],.24,.24,flax,M.wood,8);
        }
        f.box(x,4.213,.31,3.549,.47,.54,0xda752c,M.wood);
        f.box(x,.249,.763,3.629,.195,1.53,0x935736,M.wood);
        for(let i=0;i<3;i++)f.box(x,-.046-i*.179,1.419+i*.467,3.658,.424,.556,0x796153,M.rock);
        f.rod([u*10.99,.317,.307],[0,20.743,.307],.43,.31,bark,M.wood,7);
      }
      for(let j=0;j<14;j++){
        const y=4.47+j*1.126,w=(20.705-y)*.527;
        if(w<=.35)continue;
        f.rod([-w,y,.252],[w,y,.252],.124,.124,bark,M.wood,5);
        const n=Math.max(2,Math.round(w*1.97)),len=(2*w-1.11)/n;
        for(let i=0;i<n;i++){
          const x=.554-w+len*i;
          const col=(i+j)%3===0?bone:j%2?0xdc3b12:ebony;
          f.tri([x,y+.135,.302],[x+.919*len,y+.135,.302],[x+len*.5,y+1.024,.36],col,M.paint);
          f.tri([x+.11,y+.942,.299],[x+.419*len,y+.383,.32],[x+.768*len,y+.949,.359],flax,M.paint);
        }
      }
      for(const u of both){
        // Crossed ridge ends and diagonal tension lashings.
        f.rod([u*3.495,14.46,1.006],[-u*.916,22.443,1.006],.239,.166,0x76361d,M.wood,7,true);
        for(let i=0;i<18;i++){
          const y=.991+i*1.072,x=u*(20.73-y)*.536;
          f.rod([x+u*.174,y-.286,.307],[x-u*.136,y+.26,.307],.445,.435,i%2?flax:ochre,M.wood,7);
        }
      }
      const crest=f.at(0,15.416,.732);
      crest.rod([0,0,-.32],[0,0,.056],2.377,2.373,ebony,M.wood,28,true);
      namele(crest.at(0,0,.251),1.81,false);
    }
  }

  // A swell accelerates up the vent, then breaks into diverging filaments
  // and a crown of spray. The trough retreats below a ring of wet basalt.
  function blowhole(m,q,world,h,phase){
    world.circle(m,1.721);
    rock(m,q,1.967,1.511);
    for(let j=0;j<8;j++){
      const a=j*TAU/8,r=q(1.243,1.764);
      rock(m.at(r*cos(a),0,r*sin(a)),q,q(.72,1.068),q(1,2.338),tint(reef,q(.683,1.168)),5);
    }
    const spray=world.move(m,t=>{
      const a=t*1.861+phase,u=.5+.5*cos(a);
      return [0,1.156+h*(.12*cos(a*2-.5)-.797*(1-u*u)),0,.16*sin(a),.039*sin(a*1.31),.047*cos(a)];
    });
    const jet=Array.from({length:8},(_,i)=>i/7).map(t=>loop(7,a=>{
      const w=(.32+.23*t*t)*q(.72,1.296);
      return [w*cos(a)-.079*h*t*t,h*t-1.48,w*sin(a),mix(sea,foam,t)];
    }));
    spray.skin(jet,M.falls);
    spray.cap(jet.at(-1),[-.079*h,h-1.144,0,foam],M.falls);
    for(let i=0;i<9;i++){
      const a=i*2.399,l=q(.796,1.823),v=q(.17,.335)*h;
      const at=t=>[l*cos(a)*t-.064*h*t,h*(.612+.263*t)+v*t*(1.404-t)-1.51,l*sin(a)*t];
      for(let j=0;j<3;j++)spray.rod(at(j/4),at((j+1)/4),.192-j*.043,.136-j*.043,
        j?foam:0xcaf5fb,M.falls,4);
      for(const t of [.86,1.126]){
        const [x,y,z]=at(t);
        spray.rod([x,y,z],[x+.086*cos(a),y+q(.116,.359),z+.091*sin(a)],.117,.033,foam,M.falls,4,true);
      }
      // Isolated bright droplets follow the returning arc beyond the jet.
      for(let j=0;j<3;j++){
        const [x,y,z]=at(1.235+j*.174);
        const p=[x,y-.171*j,z],l=.073+j*.016;
        spray.tri([x-l,y+.112,z],[x+l,y+.131,z],p,foam,M.falls);
        spray.tri([x,y+.071,z-l],p,[x,y+.091,z+l],0xbce7f1,M.falls);
      }
    }
  }

  // A dugout, a parallel float and two curved booms with ochre bindings.
  function canoe(m,world,s){
    const hull=world?world.move(m,t=>[0,.024,.083*sin(t),.037*sin(.772*t)],
      {beam:2*s,length:8*s,draft:.346*s}):m;
    for(const j of [0,1]){
      const f=hull.at(-1.704*j*s,0,0),n=j?5:8;
      const rows=[];
      for(let i=-n;i<=n;i++){
        const t=i/n,b=t*t*t*t,w=s*(j?.183:.532)*(1.08-t*t);
        const z=t*s*(j?2.657:4.617);
        const y=s*(j?.09+.18*b:.61+.79*b);
        const row=[
          [-.741*w,y-s*.086,z,bark],[-w,y,z,bone],[-w,y-.161*s,z,ochre],
          [-.598*w,y-(j?.345:.848)*s,z,bark],[0,y-(j?.361:.971)*s,z,ebony],
          [.598*w,y-(j?.345:.848)*s,z,bark],[w,y-.161*s,z,ochre],[w,y,z,bone],[.741*w,y-s*.086,z,bark],
        ];
        rows.push(row);
      }
      f.skin(rows,M.wood,false);
      for(const i of [0,n*2]){
        const [,y,z]=rows[i][1];
        f.cap(rows[i],[0,y-.213*s,z,bark],M.wood,!i);
      }
    }
    for(const sign of both){
      const z=sign*1.349*s;
      hull.rod([-.543*s,.662*s,z],[.624*s,.662*s,z],.081*s,.081*s,flax,M.wood,6,true);
      hull.rod([-.524*s,.662*s,z],[-1.705*s,.128*s,z],.082*s,.069*s,bark,M.wood,5,true);
      for(const x of [-.426,.446])hull.box(x*s,.67*s,z,.17*s,.188*s,.184*s,ochre,M.fabric);
    }
  }

  function vanuatu(site,q,world){
    // Turn the gable toward the open stretch beyond the reef.
    const m=site.at(0,0,0,.341);
    const a=bench(m.at(0,0,-1.23),q,world,18.42,15.77,2.095,-.86,true);
    nakamal(a,q);
    for(let i=0;i<5;i++){
      const j=i-2,h=[9.29,11.67,13.07,10.93,8.52][i];
      const p=a.at(5.293*j,0,6.42+.359*j*j,.105*j);
      gong(p,h,[1.228,1.413,1.727,1.38,1.133][i],i,true);
      for(const s of both)tiPlant(p.at(s*1.572,0,.524),q,q(.92,1.69));
    }
    for(const s of both){
      palm(a.at(12.78*s,0,-3.93),q,18.497+s*2.35,s*1.17,true);
      palm(a.at(12.78*s,0,.359),q,11.798-s*1.73,s*2.514);
      blowhole(m.at(15.229*s,0,8.873),q,world,10.819+s*1.69,2.27*s+2.69);
      for(let j=0;j<12;j++){
        const x=s*(4.274+.91*j),z=12.961-.033*x*x;
        rock(m.at(x,0,z),q,q(.67,1.524),q(1.071,2.893));
        if(j<9)tiPlant(m.at(x,1.883,z-2.471),q,q(.74,2.04));
      }
      for(let i=0;i<4;i++){
        const p=a.at(s*3.53,.022,2.71+i*.771);
        p.box(0,0,0,2.342,.079,.706,tint(0xcb9b61,q(.89,1.13)),M.sand);
      }
    }
    canoe(m.at(1.73,0,17.33,1.673),world,1.061);
    for(const [x,z,h,c] of [[-3.177,4.417,1.754,0xefb22b],[3.493,5.096,1.686,0x098978]])
      adult(a.at(x,0,z,x*.14),h,c,bark,1);
  }

  function basalt(m,q,r,h){
    const angle=q(0,TAU),w=q(.78,.97),k=q(-.163,.169);
    const facets=loop(6,a=>[cos(a+angle)*r,sin(a+angle)*r,q(-.42,.133),tint(reef,q(.83,1.18))]);
    const layer=(y,u,c,tip=0)=>facets.map(([x,z,d,col])=>[
      u*x+k*y,y+d*tip,u*z,mix(col,c,.493)]);
    const rows=[layer(-2.2,1.08,0x181420),layer(.51,1.083,0x372233),
      layer(h*.638,1,0x5c4c49),layer(h-.229,w,0x2e2a35,.851),layer(h,w*.814,0x805a44,1)];
    m.skin(rows,M.rock,false);
    m.cap(rows[4],[k*h,h+.014,0,reef],M.rock);
  }

  function lavaBridge(m,q){
    // Inner and outer arch rings meet the supporting columns below the tide.
    const rib=[];
    for(let i=0;i<=15;i++){
      const a=i/15*PI,dx=q(-.419,.48),dy=q(-.47,.56);
      const points=[[4.13,7.53,1.65],[6.774,10.543,2.873],[8.729,12.671,1.51],
        [8.599,12.283,-1.617],[5.318,9.624,-2.62],[4.29,7.67,-1.319]];
      rib.push(points.map(([w,h,z],j)=>[w*cos(a)+dx,h*sin(a)-1+dy,z+q(-.41,.331),
        tint(reef,q(.829,1.74)+(j===2?.364:0))]));
    }
    m.skin(rib,M.rock,false);
    for(let i=0;i<17;i++){
      const a=.132+i*.171;
      rock(m.at(6.345*cos(a),10.132*sin(a)-1.62,2.17),q,q(.823,1.853),q(1.3,2.1));
    }
  }

  function divingTower(a,q){
    // Cross-braced timber frame with projecting platforms tied to the uprights.
    const post=(s,t,y)=>[s*(2.196-.07*y),y,t*(1.946-.074*y)-.127*y];
    for(const s of both)for(const t of both){
      a.rod(post(s,t,-.2),post(s,t,q(14.36,15.874)),.205,.122,0x694029,M.wood,7,true);
      for(let i=0;i<6;i++){
        const y=i*2.32;
        const p=post(s,t,y),b=post(t*s>0?-s:s,t*s>0?t:-t,y);
        a.rod(p,b,.135,.099,bark,M.wood,5);
        a.rod(p,post(t*s>0?-s:s,t*s>0?t:-t,y+2.32),.072,.09,0xb7793c,M.wood,5);
        a.rod(post(s,t,y-.172),post(s,t,y+.11),.233,.227,flax,M.fabric,6);
      }
    }
    for(let i=0;i<5;i++){
      const y=4.64+i*2.32,x=i%2?.593:-.597,z=post(1,1,y)[2];
      for(let j=-2;j<=2;j++)a.box(x+j*.219,y,z+1.075,.206,.151,3.456,0xb37636,M.wood);
      for(const s of both){
        a.rod([x+s*.49,y,z+2.697],post(s,1,y-2.32),.077,.083,bark,M.wood,5);
        a.rod([x+s*.399,y,z+2.613],post(s,-1,y+1.564),.03,.024,0x916137,M.wood,4);
      }
    }
    for(let j=0;j<31;j++){
      const y=.43*j,z=post(1,-1,y)[2];
      a.rod([-.391,y,z],[.391,y,z],.086,.081,flax,M.wood,5);
    }
    for(const s of both)a.rod([s*.358,0,-1.947],[s*.358,13.89,post(s,-1,13.89)[2]],.087,.078,bark,M.wood,5);
  }

  function tanna(m,q,i,world){
    if(i===0){
      const a=bench(m.at(0,0,-2.885),q,world,13.323,8.079,1.221,1.02,true,false);
      for(let j=-6;j<=6;j++){
        const height=4.433+8.64*Math.exp(-((j+2)**2)/5.94)+q(-1.61,1.16);
        for(let l=0;l<3;l++)basalt(a.at(1.694*j+q(-.43,.44),0,l*1.583-2.02),q,1.23,height*(1-.26*l));
      }
      blowhole(m.at(-6.147,0,5.367),q,world,10.276,.729);
      blowhole(m.at(4.884,0,4.973),q,world,13.006,2.813);
    }else if(i===1){
      lavaBridge(m.at(-.725,0,-1.974),q);
      for(const s of both){
        const p=bench(m.at(8.42*s,0,-1.246),q,world,4.639,6.352,3.32+1.17*s,-.62,true);
        palm(p,q,8.263-s*1.169,s*1.789);
        for(let j=0;j<7;j++)tiPlant(p.at(q(-2.14,2.14),0,q(.69,3.338)),q,q(1.22,2.161));
      }
      blowhole(m.at(7.178,0,6.234),q,world,8.94,.274);
    }else if(i===2){
      const a=bench(m.at(-1.61,0,-3.619),q,world,12.391,8.61,1.307,.87,true);
      const shed=a.at(-2.269,0,-.099,-.207);
      for(const s of both)for(const u of both){
        shed.rod([s*3.044,-.12,u*2.791],[s*3.044,3.402,u*2.791],.177,.16,bark,M.wood,6);
        shed.rod([s*3.093,3.023,u*2.791],[0,6.998,u*2.791],.131,.115,flax,M.wood,5);
      }
      thatch(shed.at(0,1.69,0),q,3.99,3.81,5.67,false);
      for(let j=-5;j<=5;j++)shed.box(j*.614,1.617,-2.841,.557,3.271,.192,0xa8612b,M.wood);
      canoe(shed.at(-.242,.669,.017),null,.681);
      palm(a.at(-7.816,0,-.983),q,12.282,-.286);
      palm(a.at(3.787,0,-1.882),q,10.911,1.671);
      for(let j=0;j<9;j++)tiPlant(a.at(q(2.92,7.531),0,q(-2.23,1.967)),q,q(.81,1.792));
      blowhole(m.at(9.43,0,4.19),q,world,7.28,1.079);
    }else if(i===3){
      const a=bench(m.at(-2.682,0,-2.584),q,world,11.23,8.617,2.785,.89,true);
      divingTower(a.at(.224,0,.029),q);
      for(const s of both)palm(a.at(s*5.762,0,-2.271),q,8.199+s*2.17,s*1.656);
      for(let j=0;j<14;j++)tiPlant(a.at(q(-6.236,6.167),0,q(2.996,4.833)),q,q(1.21,2.323));
      blowhole(m.at(8.391,0,3.882),q,world,9.67,2.994);
    }else{
      const a=bench(m.at(0,0,-1.927),q,world,13.429,11.067,2.317,-.107,true,false);
      const points=loop(29,u=>[cos(u),sin(u),q(.86,1.089),q(-1.25,1.621)]);
      const lip=(y,r,c)=>points.map(([x,z,l,h])=>[x*l*r+y*.14,y+h,z*l*r*.814,tint(c,.87+.144*h)]);
      const ring=lip(9.179,3.48,0xb84d21),pool=lip(7.49,2.971,0xff790e);
      a.skin([lip(-.817,11.563,reef),lip(1.527,8.317,0x6a4840),
        lip(4.162,6.047,0x473337),lip(8.477,4.293,0x793f2c),ring,pool],M.rock,false);
      a.cap(pool,[1.21,7.717,0,0xff6623],M.lava);
      for(let j=0;j<19;j++){
        const t=j*2.398;
        rock(a.at(8.463*cos(t),1.173,6.659*sin(t)),q,q(.937,2.619),q(1.883,3.117),0x49353b);
      }
      const cinders=world.move(a,t=>{
        const u=(t+.267)%(13.741/4.91);
        return [1.32,5.132+13.741*u-4.91*u*u,.24,.971*u];
      });
      for(let j=0;j<13;j++)bulb(cinders,q(-1.317,1.371),q(-.678,.357),q(-1.191,1.041),
        .118,.222,.134,j%3?0xff7910:0xffd536,M.lava,4);
      blowhole(m.at(-4.336,0,8.296),q,world,8.892,3.046);
    }
  }

  atlas.add("vanuatu",{
    main:vanuatu,shore:tanna,view:{distance:64,x:4.71,angle:.49},
    emblem:m=>namele(m.at(0,4.523,0),4.32,true),
    barrier(m){for(let i=-1;i<=1;i++)gong(m.at(2.733*i,0,.264*i*i,.24*i),9.416-2.321*i*i,1.111,2+i,false)}
  });

  // Lake Ashi. The plaque faces the lake only. Separate tapered strokes
  // form the two vertical characters 平和 in relief on a dark lacquer bed.
  function peace(m,s=1){
    m.box(0,0,0,3.257*s,5.753*s,.565*s,brass,M.metal);
    m.box(0,0,.298*s,2.969*s,5.452*s,.213*s,sumi,M.paint);
    if(s===1)for(const u of both){
      m.box(u*1.392,0,.421,.049,5.286,.054,brass,M.metal);
      m.box(0,u*2.569,.421,2.811,.063,.071,brass,M.metal);
      for(const p of both)bulb(m,u*1.341,p*2.507,.451,.114,.117,.059,brass,M.metal,6);
    }
    const ink=(x,y,u,v,r=.108,b=.078)=>m.rod([x*s,y*s,.484*s],[u*s,v*s,.484*s],r*s,b*s,0xffe182,M.paint,s===1?6:4,true);
    ink(-.981,2.297,.984,2.356);
    ink(-.047,2.34,.039,.239,.123,.093);
    ink(-.811,2.071,-.528,1.56);
    ink(.829,2.103,.412,1.579,.136,.047);
    ink(-1.123,1.225,1.134,1.278);
    ink(-.076,-.26,-1.03,-.519,.132,.048);
    ink(-1.147,-.984,.014,-.898);
    ink(-.549,-.389,-.529,-2.337,.106,.091);
    ink(-.524,-.923,-1.193,-1.967,.107,.041);
    ink(-.53,-1.118,-.022,-1.622,.049,.097);
    ink(.254,-.713,.263,-2.091);
    ink(.221,-.691,1.031,-.629);
    ink(1.034,-.607,.993,-2.067);
    ink(.213,-1.946,1.045,-1.886);
  }

  function lamp(m,r,red,big=false){
    const c=red?0xff4920:0xffdd8d,n=big?12:7;
    const profile=[[-1.3,.486,bronze],[-1.059,.519,sumi],[-.936,.72,c],
      [-.563,.925,c],[.037,1,c],[.632,.913,c],[.941,.722,c],[1.047,.541,sumi],[1.224,.507,bronze]];
    m.turn(profile.slice(2,7).map(([y,w])=>[r*y,r*w,c]),n,M.light);
    for(const s of both){
      m.rod([0,s*.931*r,0],[0,s*1.207*r,0],.741*r,.578*r,sumi,M.wood,n,true);
      if(big)m.rod([0,s*1.091*r,0],[0,s*1.161*r,0],.668*r,.621*r,brass,M.metal,n);
    }
    if(!big)return;
    for(let i=-3;i<=3;i++){
      const y=i*.243*r,w=r*(1.015-.27*(y/r)**2);
      m.rod([0,y-.018*r,0],[0,y+.018*r,0],w,w,red?seal:ochre,M.fabric,12);
    }
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*TAU/4);
      for(let j=2;j<=5;j++){
        const point=k=>[0,r*profile[k][0],r*profile[k][1]];
        f.rod(point(j),point(j+1),.027*r,.021*r,bark,M.wood,4);
      }
    }
    m.rod([0,-1.175*r,0],[0,-1.518*r,0],.091*r,.183*r,ochre,M.fabric,6,true);
  }

  // Bent kasagi and underbeam. The edges rise and turn outward toward the
  // exposed end grain while the centre of the lintel stays almost level.
  function kasagi(m,s,full){
    const n=full?22:8;
    const rim=(t,y,z,w,c)=>[(t*w)*s,(y+(full?1.187:1.482)*t**4)*s,z*s,c];
    const bands=full?[
      [19.374,20.298,1.318,1.42,15.763,vermilion],
      [20.297,20.471,1.426,1.571,16.181,seal],
      [20.47,20.582,1.574,1.571,16.41,brass],
      [20.581,21.476,1.583,1.878,16.84,sumi],
      [21.473,21.716,1.899,1.901,17.148,bronze],
    ]:[[19.228,20.428,1.443,1.504,15.834,vermilion],[20.41,21.752,1.741,1.979,17.161,sumi]];
    for(const [y,v,d,b,w,c] of bands){
      const cross=[];
      for(let j=0;j<=n;j++){
        const t=2*j/n-1;
        cross.push([rim(t,y,-d,w,c),rim(t,y,d,w,c),rim(t,v,b,w+.16,c),rim(t,v,-b,w+.16,c)]);
      }
      m.skin(cross,M.paint,false);
      for(const j of [0,n])m.quad(...(j?cross[j].slice().reverse():cross[j]),tint(c,.87),M.wood);
    }
  }

  function torii(m,s,mode,world){
    const full=mode==="lake",symbol=mode==="sign",small=mode==="mark";
    const n=full?21:10;
    for(const u of both){
      const axis=h=>[(10.328-h*.053)*u*s,h*s,0];
      const band=(y,b,r,v,c,mat=M.metal)=>m.rod(axis(y),axis(b),r*s,v*s,c,mat,n,true);
      band(full?-2.17:0,19.718,1.534,1.217,vermilion,M.paint);
      band(full?-2.271:0,3.62,1.633,1.58,sumi);
      band(3.622,3.843,1.64,1.634,bronze);
      band(18.737,19.748,1.452,1.792,sumi);
      if(full){
        world.circle(m.at(...axis(0)),1.629);
        band(-1.4,.634,1.681,1.647,0x293737);
        band(3.338,3.429,1.622,1.608,brass);
        band(18.53,18.792,1.453,1.448,seal,M.paint);
        band(19.023,19.149,1.636,1.614,brass);
        for(let i=0;i<15;i++){
          const [x,y,z]=axis(2.968),a=i*TAU/15;
          bulb(m,x+1.559*cos(a),y,z+1.559*sin(a),.089,.091,.081,bronze,M.metal,4);
        }
        for(const z of both){
          m.box(u*9.472,15.586,.918*z,2.832,.761,.21,seal,M.paint);
          m.rod([u*9.512,15.562,1.188*z],[u*9.512,15.562,1.421*z],.257,.254,brass,M.metal,10,true);
        }
        for(const x of [7.616,11.538])m.box(x*u,16.449,0,.792,.313,1.247,seal,M.wood);
      }
      if(small){
        m.box(10.301*u*s,.479*s,0,4.301*s,.962*s,4.376*s,0x83796b,ashlar);
        m.box(10.301*u*s,1.372*s,0,3.643*s,.93*s,3.648*s,0x595753,M.rock);
      }
    }
    kasagi(m,s,full);
    m.box(0,15.579*s,0,27.609*s,1.411*s,1.634*s,vermilion,M.paint);
    m.box(0,17.821*s,0,1.731*s,3.72*s,1.514*s,vermilion,M.paint);
    if(full){
      m.box(0,15.023,0,27.626,.216,1.709,seal,M.paint);
      m.box(0,16.226,0,27.628,.154,1.679,0xfc5820,M.wood);
      peace(m.at(0,17.963,1.416));
      for(const u of both){
        // The small lamps hang at the projecting ends of the lower beam.
        for(const outer of [true,false]){
          const x=(outer?12.837:6.074)*u,l=outer?2.176:2.814,r=outer?.936:1.067;
          const pivot=m.at(x,14.861,0);
          pivot.rod([0,0,0],[0,-.196,0],.19,.139,brass,M.metal,8);
          const f=world.move(pivot,t=>[0,0,0,0,.071*sin(t*1.86+x),
            .092*sin(t*(outer?2.107:1.867)+.192*x)+.027*sin(.917*t)]);
          f.rod([0,0,0],[0,1.091*r-l,0],.063,.054,bronze,M.metal);
          lamp(f.at(0,-l,0),r,outer,true);
        }
      }
    }else if(symbol){
      peace(m.at(0,17.917*s,1.237*s),s);
    }else if(small){
      m.rod([0,15*s,0],[0,11.623*s,0],.186*s,.188*s,brass,M.metal,6);
      lamp(m.at(0,9.671*s,0),2.39*s,false);
    }
  }

  // Old broad-limbed cherry trees. Each fork carries a fan of overlapping
  // blossom sprays. Ragged outer ranks of florets catch light beyond them.
  function flowers(m,q,r,c,near){
    const l=q(.482,.683)*r,n=near?8:5;
    const ring=(y,b,d)=>loop(n,(a,j)=>{
      const w=r*b*q(.721,1.147);
      return [cos(a)*w+.173*y*r,(y+q(-.253,.183))*l,
        sin(a)*w*.823,mix(tint(c,q(.73,.94)),0xffe6dc,d*(j%3?.65:1))];
    });
    const rim=[ring(-.678,.679,.02),ring(-.109,1,.337),ring(.701,.782,.727)];
    // Keep the fine grain of the petals without the green tint of leaves.
    m.skin(rim,M.fabric);
    m.cap(rim[0],[-.09*r,-l,0,c],M.fabric,true);
    m.cap(rim[2],[.143*r,l,0,c],M.fabric);
    const count=near?15:5;
    for(let i=0;i<count;i++){
      const a=i*2.399,w=q(.656,1.056)*r,x=cos(a)*w,z=.797*sin(a)*w;
      const y=q(-.62,.692)*l,d=q(.106,.237)*r;
      const hue=mix(c,0xffeee0,q(.14,.842));
      m.tri([x+d,y-.27*d,z+.12*d],[x+.09*d,y+d,z],[x-d,y,z-.244*d],hue,M.fabric);
      m.tri([x,y+.27*d,z-d],[x,y-.764*d,z+.26*d],[x+.31*d,y+.339*d,z+d],hue,M.fabric);
      if(near&&i%3===0){
        const f=m.at(x,y,z,a);
        for(let j=0;j<5;j++){
          const p=t=>[d*.91*cos(t),d*.84*sin(t),d*.14];
          f.tri([0,0,0],p(j*TAU/5),p((j+.772)*TAU/5),0xffe6de,M.fabric);
        }
      }
    }
  }

  function sakura(m,q,h,r,c,near=false){
    const b=0x49302e,root=[h*.073,h*.241,0],fork=[h*.014,h*.399,h*.043];
    const limb=(a,z,u,v)=>m.rod(a,z,h*u,h*v,b,M.wood,near?7:5);
    limb([0,-1.053,0],root,.061,.042);
    limb(root,fork,.047,.03);
    for(let i=0;i<5;i++){
      const a=q(0,TAU);
      limb([.029*h,h*.137,0],[.143*h*cos(a),-.087,.143*h*sin(a)],.034,.009);
    }
    const n=near?9:6,phase=q(0,TAU);
    for(let i=0;i<n;i++){
      const angle=i*2.387+phase,t=i/(n-1),spread=1-.76*t*t;
      const point=(k,y,a)=>[cos(a)*r*k*spread,h*(y+t*.217),sin(a)*r*k*spread*.824];
      const mid=point(.411,.397,angle-.159),end=point(.763,.55,angle+.123);
      limb(i<2?root:fork,mid,.029,.0167);
      limb(mid,end,.018,.009);
      for(const s of both){
        const tip=point(s>0?.83:.566,q(.591,.693),angle+s*.28);
        limb(end,tip,.01,.004);
        const hue=mix(c,0xfff2e7,q(.033,.29));
        flowers(m.at(...tip),q,r*q(.273,.437),hue,near);
      }
      if(near){
        const bent=point(.937,.449,angle+.294);
        limb(end,bent,.009,.004);
        flowers(m.at(...bent),q,.217*r,c,false);
      }
    }
  }

  function cedar(m,q,h){
    const w=h*q(.143,.186),green=tint(0x28573a,q(.831,1.147));
    m.turn([[-1.631,h*.038,bark],[.71,h*.025,0x704534],[h*.716,h*.014,bark],[h,.052,bark]],7,M.wood);
    for(let i=0;i<7;i++){
      const u=i/7,y=h*(.277+u*.749),r=w*(1-u*.831),p=i*2.397;
      const row=loop(9,(a,j)=>[cos(a+p)*r*q(.78,1.21),
        y-h*(j%2?.123:.046),sin(a+p)*r*q(.79,1.17),tint(green,q(.76,1.239))]);
      m.cap(row,[0,y+h*.192,0,green],50);
      m.cap(row,[0,y-.029*h,0,green],50,true);
      if(i<4)for(let j=0;j<2;j++){
        const [x,b,z]=row[j*3];
        m.rod([0,y+.024*h,0],[x,b,z],h*.009,.019,bark,M.wood,4);
      }
    }
  }

  function stoneLamp(m,h){
    const stone=0x76756a,grey=0x959380;
    const profile=(list,mat,count=4)=>m.turn(list.map(([y,w,c])=>[h*y,h*w,c]),count,mat,false,true,PI/4);
    profile([[-.047,.209,stone],[.047,.209,grey],[.128,.134,stone],
      [.167,.079,stone],[.493,.061,grey],[.556,.154,stone],[.587,.157,grey]],M.rock);
    profile([[.588,.124,0xffd073],[.775,.129,0xffe3a8]],M.light);
    for(const s of both)for(const u of both)
      m.box(s*.085*h,.678*h,u*.085*h,.023*h,.201*h,.021*h,bronze,M.metal);
    profile([[.761,.192,stone],[.794,.23,grey],[.871,.087,stone],
      [.91,.027,grey],[.95,.067,grey],[1,.013,stone]],M.rock);
  }

  // Swept copper roofs with a hip at each end. The laths and ridge cap
  // follow the two principal curvatures of the actual roof.
  function roof(m,w,d,h,c,near){
    const n=near?12:6,rows=near?5:3;
    const trim=near?brass:0x9d8a6c;
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2),side=i%2===1;
      const at=(t,u,dy=0)=>{
        const x=side?d*(1-t):w-d*t*.746;
        const z=side?w-d*t*.746:d*(1-t);
        return [x*u,h*(t*(.64+.36*t)+.198*u**4*(1-t)**2)+dy,z];
      };
      for(let j=0;j<n;j++){
        const u=j*2/n-1,v=(j+1)*2/n-1;
        for(let a=0;a<rows;a++){
          const l=a/rows,b=(a+1)/rows,col=tint(c,j%2===0?.97:1.04);
          if(side&&a===rows-1)f.tri(at(l,u),at(l,v),at(b,0),col,M.metal);
          else f.quad(at(l,u),at(l,v),at(b,v),at(b,u),col,M.metal);
          if(near&&(!side||j===0))f.rod(at(l,u),at(b,u),.047,.041,tint(c,1.2),M.metal,4);
        }
        f.quad(at(0,u,-.318),at(0,v,-.318),at(0,v),at(0,u),sumi,M.wood);
        f.tri(at(0,u,-.318),[0,-.416,0],at(0,v,-.318),sumi,M.wood);
        f.rod(at(0,u,-.065),at(0,v,-.065),.049,.049,trim,M.metal,5);
        if(near)f.rod(at(0,u,-.194),at(.36,u,-.958),.087,.092,vermilion,M.wood,5);
      }
      for(let j=0;j<rows;j++)f.rod(at(j/rows,-1),at((j+1)/rows,-1),.124,.087,sumi,M.metal,6);
    }
    const length=w-d*.746+.262;
    m.box(0,h,0,length*2,.412,.554,sumi,M.metal);
    for(const s of both){
      m.box(length*s,h+.089,0,.373,.727,.617,bronze,M.metal);
      if(near)m.rod([length*s,h+.122,.246],[length*s,h+.122,.416],.134,.124,brass,M.metal,9,true);
    }
  }

  function shoji(m,w,h,c,lightColor){
    face(m,0,h*.5,.07,w,h,lightColor,M.fabric);
    for(let i=-3;i<=3;i++){
      if(abs(i)<3)face(m,i*w/6,h*.5,.101,i?.042:.098,h,c,M.wood);
      else m.box(i*w/6,h*.5,.097,.121,h,.212,c,M.wood);
    }
    for(let j=0;j<5;j++){
      if(j%4)face(m,0,h*j/4,.118,w,.057,c,M.wood);
      else m.box(0,h*j/4,.118,w,.082,.118,c,M.wood);
    }
  }

  function sanctuary(m){
    m.box(0,.419,0,12.612,.848,8.398,0x857a66,ashlar);
    m.box(0,.94,0,13.128,.248,8.795,seal,M.wood);
    m.box(0,3.027,0,10.622,4.192,6.636,0xffe5bc,stucco);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2);
      const side=i%2,w=side?3.341:5.349,z=side?5.367:3.34,n=side?3:5;
      for(let j=0;j<=n;j++){
        const x=lean(-w,w,j/n);
        f.rod([x,.736,z],[x,5.664,z],.234,.206,vermilion,M.paint,9);
        f.rod([x,.997,z],[x,1.347,z],.276,.276,bronze,M.metal,9);
        for(let a=0;a<3;a++)f.box(x,4.536+a*.299,z+.177*a,.589+.249*a,.213,
          .676+.226*a,a===1?paper:seal,M.wood);
        if(j===n)continue;
        const p=f.at(x+w/n,1.672,z+.017);
        if(j===2&&!side){
          for(const s of both){
            p.box(.443*s,1.037,.091,.864,3.25,.214,seal,M.paint);
            for(let l=-1;l<=1;l++)p.box(.444*s,1.04+l*1.173,.239,.868,.131,.188,brass,M.metal);
            bulb(p,.142*s,.776,.357,.071,.096,.071,brass,M.metal);
          }
        }else shoji(p,1.619,2.273,seal,paper);
      }
      f.box(0,4.293,z,2*w+.42,.233,.541,vermilion,M.wood);
      f.box(0,1.402,z,2*w+.02,.613,.396,seal,M.wood);
      f.box(0,5.413,z,2*w+2.071,.388,.792,seal,M.wood);
    }
    roof(m.at(0,5.726,0),7.794,5.164,3.384,0x28514b,true);
    for(const s of both){
      m.rod([s*2.341,.07,5.338],[s*2.341,4.674,5.338],.226,.19,vermilion,M.paint,8);
      m.rod([s*2.341,3.956,5.338],[s*2.341,3.956,3.469],.14,.128,seal,M.wood,6);
      m.rod([s*1.578,4.249,5.792],[s*1.578,3.714,5.792],.047,.046,brass,M.metal,5);
      lamp(m.at(s*1.578,3.363,5.792),.341,true);
    }
    roof(m.at(0,4.621,4.86),3.207,1.648,1.566,0x315e53,false);
    for(let j=0;j<5;j++)m.box(0,.94-.212*j,4.536+.346*j,3.916,.22,.41,0x8e8477,ashlar);
  }

  function approach(m,q,h,n){
    // Continuous side cheeks, individual granite treads and risers.
    const rise=(h-.576)/n;
    for(let i=0;i<n;i++){
      const y=h-i*rise,z=.415*i;
      m.box(0,y*.5-.651,z,4.608,y+1.302,.421,tint(0xa19786,q(.93,1.072)),ashlar);
      m.box(0,y-.022,z+.189,4.659,.09,.119,0xd8c9a9,M.rock);
      for(const s of both)m.box(2.419*s,y*.5-.562,z,.316,y+1.374,.416,0x726f61,M.rock);
    }
    for(const s of both){
      const x=2.413*s;
      m.rod([x,h+.981,0],[x,1.564,n*.415],.067,.067,bronze,M.metal,6);
      for(let j=0;j<=4;j++){
        const z=n*.415*j/4,y=h-(h-.576)*j/4;
        m.rod([x,y-.163,z],[x,y+1.03,z],.086,.081,bronze,M.metal,6,true);
        bulb(m,x,y+1.081,z,.109,.13,.114,brass,M.metal,5);
      }
    }
  }

  function hakone(site,q,world){
    const m=site.at(0,0,0,-.029);
    const a=bench(m.at(0,0,-8.639),q,world,17.521,9.487,3.368,2.185,false);
    sanctuary(a.at(0,0,-1.689));
    m.box(0,3.329,-2.698,4.716,.114,3.245,0xb6a588,ashlar);
    approach(m.at(0,0,-1.117),q,3.368,16);
    m.box(0,-.309,7.708,4.756,1.789,4.788,0x777a72,ashlar);
    for(let i=0;i<8;i++)m.box(0,.622,5.749+i*.579,4.883,.102,.573,tint(0xb5ae97,q(.941,1.078)),ashlar);
    world.circle(m.at(0,0,7.701),2.441);
    for(const s of both){
      for(const [x,z,h] of [[8.917,-12.111,20.107+s*2.293],[11.527,-9.558,17.133-s*1.718],[14.153,-5.911,14.68]]){
        cedar(m.at(x*s,2.821,z),q,h);
      }
      sakura(m.at(s*11.723,2.612,-2.678),q,14.479-s*1.172,6.173,s>0?0xff7194:0xff849e,true);
      sakura(m.at(s*6.452,3.147,-3.807),q,9.403+s*.613,3.673,s>0?0xffccd0:0xffa4b9);
      stoneLamp(m.at(s*3.383,3.358,-2.418),3.774);
      stoneLamp(m.at(s*3.142,1.973,2.041),3.311);
      m.box(s*3.142,.274,2.041,1.533,3.412,1.572,0x736d61,ashlar);
      const bush=tint(0x607a28,q(.787,1.19));
      for(let j=0;j<7;j++){
        const x=4.063+j*1.98;
        const z=1.024-.024*(x-7)**2;
        rock(m.at(x*s,.334,z),q,q(1.138,2.013),q(1.744,3.143),0x6a6860);
        crown(m,q,x*s,2.86,z-.973,q(.922,1.676),q(.736,1.543),tint(bush,q(.733,1.144)),5);
      }
      for(let j=0;j<4;j++)rock(m.at(s*(4.711+j*2.633),0,3.484),q,q(.81,1.266),q(.527,1.334),0x474f4c);
    }
    adult(m.at(-.367,.669,8.558,.617),1.713,0x375369,sumi,-1);
    adult(m.at(.331,.669,8.94,-.226),1.644,0xd56d50,0x583442,1);
    torii(m.at(0,0,7.908),1,"lake",world);
  }

  function sekisho(a){
    const m=a.at(-2.586,0,-.219);
    for(const s of both){
      const x=2.573*s;
      for(const u of both){
        m.box(x,2.883,u*.97,.466,5.882,.442,ebony,M.wood);
        m.box(x,.349,u*.97,.623,.724,.652,0x938777,ashlar);
      }
      const gate=m.at(x,0,.919,-s*1.183);
      for(let j=0;j<7;j++)gate.box(-s*(.225+j*.309),2.164,0,.302,4.211,.219,0x463227,M.wood);
      for(let j=0;j<3;j++){
        const y=.573+j*1.584;
        gate.box(-s*1.138,y,.15,2.193,.31,.16,sumi,M.metal);
        for(let l=0;l<4;l++)gate.rod([-s*(.23+l*.573),y,.206],[-s*(.23+l*.573),y,.295],.061,.059,0xbb9760,M.metal,5,true);
      }
      m.box(4.899*s,1.783,0,4.23,3.531,.392,0xf2e5cf,stucco);
      m.box(4.899*s,3.489,0,4.418,.373,.814,sumi,M.wood);
      for(let i=0;i<10;i++)m.box((3.046+i*.417)*s,.957,.233,.405,1.934,.113,ebony,M.wood);
    }
    m.box(0,4.623,0,6.974,.536,2.336,ebony,M.wood);
    m.box(0,5.297,0,5.488,.843,1.912,paper,stucco);
    m.box(0,5.788,0,7.546,.342,2.542,ebony,M.wood);
    roof(m.at(0,6.091,0),4.602,2.641,2.146,0x343f43,false);
    const f=a.at(5.483,0,-1.094,.139);
    f.box(0,1.898,0,5.989,3.878,4.162,0xe6ddc9,stucco);
    for(const s of both){
      const front=f.at(0,0,s*2.083,s>0?0:PI);
      for(let j=-2;j<=2;j++)front.box(j*1.44,2.031,0,.226,4.063,.311,ebony,M.wood);
      for(let j=0;j<2;j++)shoji(front.at((j-.5)*2.892,1.247,.116),2.331,1.641,ebony,0x5b625b);
      front.box(0,.428,.071,6.027,.861,.219,bark,M.wood);
      const flank=f.at(s*2.998,0,0,s*PI/2);
      shoji(flank.at(0,1.271,0),2.638,1.602,ebony,0x545e5d);
      flank.box(0,.428,0,4.188,.86,.216,bark,M.wood);
    }
    roof(f.at(0,4.052,0),3.785,2.939,1.764,0x424a48,false);
  }

  function gardenBridge(m,q,world){
    const span=8.819,at=(t,s,y)=>[t*span,1.972+2.781*(1-t*t)+y,s*1.516];
    for(let i=0;i<24;i++){
      const t=i/12-1,u=(i+1)/12-1;
      m.quad(at(t,1,0),at(u,1,0),at(u,-1,0),at(t,-1,0),tint(0xab6847,q(.82,1.12)),M.wood);
      m.quad(at(t,-1,-.46),at(u,-1,-.46),at(u,1,-.46),at(t,1,-.46),seal,M.wood);
      for(const s of both){
        m.quad(at(t,s,0),at(t,s,-.463),at(u,s,-.463),at(u,s,0),seal,M.wood);
        for(const y of [.387,.974])m.rod(at(t,s,y),at(u,s,y),.086,.086,vermilion,M.paint,5);
        if(i%3===0){
          m.rod(at(t,s,-.515),at(t,s,1.269),.139,.114,vermilion,M.paint,6);
          bulb(m,...at(t,s,1.269),.163,.226,.159,bronze,M.metal,5);
        }
      }
    }
    for(const s of both){
      m.rod(at(1,s,-.515),at(1,s,1.269),.139,.114,vermilion,M.paint,6);
      bulb(m,...at(1,s,1.269),.163,.226,.159,bronze,M.metal,5);
      const p=bench(m.at(9.612*s,0,-2.419),q,world,4.72,6.529,1.973,.867,false);
      sakura(p.at(-.864*s,0,-1.387),q,9.37+s*1.11,4.037,s<0?0xffadb6:0xffcbd0);
    }
    for(const s of both)adult(m.at(...at(s*.048,.237,0),-1.11),1.668+s*.079,s>0?seal:bronze,sumi,s);
  }

  function ryokan(a){
    const m=a.at(-1.631,0,-.532,-.097);
    m.box(0,.371,0,13.473,.827,6.737,0x81796a,ashlar);
    m.box(0,4.144,0,12.481,6.749,6.226,0xf0dfbb,stucco);
    for(const s of both){
      const f=m.at(0,0,3.128*s,s>0?0:PI);
      for(let i=0;i<2;i++){
        const t=f.at(0,.812+i*3.261,0);
        t.box(0,.012,.531,13.476,.217,1.328,bark,M.wood);
        for(let j=-2;j<=2;j++)shoji(t.at(j*2.447,.333,.082),2.114,2.338,ebony,j===2?0x7d8c8a:0xf9cd85);
        for(let j=0;j<=5;j++)t.box((j-2.5)*2.447,1.56,0,.171,3.275,.423,bark,M.wood);
        t.box(0,2.982,.164,13.459,.297,.811,ebony,M.wood);
        for(let j=-7;j<=7;j++){
          const x=j*.892;
          if(j%3===0)t.box(x,.594,1.072,.111,.978,.133,bark,M.wood);
          else t.rod([x,.082,1.072],[x,1.144,1.072],.051,.045,bark,M.wood,4);
        }
        t.box(0,1.094,1.072,12.864,.128,.138,ebony,M.wood);
      }
      const flank=m.at(6.277*s,0,0,s*PI/2);
      for(let i=0;i<3;i++){
        flank.box((i-1)*2.933,4.209,0,.198,6.82,.311,ebony,M.wood);
        flank.box(0,.805+3.26*i,0,6.322,.241,.287,bark,M.wood);
      }
      for(const x of both)for(const y of [1.73,4.92])
        shoji(flank.at(1.441*x,y,.022),1.838,1.559,bark,0x899f94);
    }
    roof(m.at(0,7.643,0),7.327,4.674,2.651,0x3c4651,false);
  }

  function swan(m,world){
    const f=world.move(m,t=>[.076*sin(t),.039,.327*cos(t*.862),.103*sin(t*.771)],
      {beam:1.946,length:3.446,draft:.318});
    const white=0xfff9e3;
    f.turn([[-.276,.643,0x944335,0,0,1.926],[.15,1,seal,0,0,1.641],[.226,1,vermilion,0,0,1.667],
      [.618,.927,white,0,0,1.729]],14,M.paint);
    for(const s of both){
      bulb(f,s*.816,.771,-.149,.261,.317,1.197,white,M.paint,8);
      f.rod([.802*s,.781,-.889],[.701*s,1.771,-.756],.064,.051,bronze,M.metal);
      f.rod([.791*s,.754,.464],[.682*s,1.788,.503],.061,.05,bronze,M.metal);
    }
    bulb(f,0,1.784,-.117,1.083,.204,1.237,0xffd065,M.paint,9);
    f.turn([[.445,.383,white,0,1.046],[.847,.314,white,0,1.224],[1.273,.186,white,0,1.524],
      [1.764,.163,white,0,1.331],[2.116,.267,white,0,1.392],[2.219,.136,white,0,1.531]],9,M.paint);
    bulb(f,0,2.073,1.643,.312,.313,.353,white,M.paint,9);
    for(const s of both)bulb(f,s*.261,2.138,1.769,.067,.068,.071,sumi,M.paint,6);
    f.rod([0,2.013,1.867],[0,1.956,2.253],.145,.077,0xe95a0f,M.paint,7,true);
  }

  function ashi(m,q,i,world){
    if(i===0){
      const a=bench(m.at(0,0,-2.446),q,world,13.371,8.334,2.113,.216,false);
      sekisho(a);
      sakura(a.at(-6.707,0,-3.712),q,10.456,4.422,0xffb7bf);
      cedar(a.at(2.043,0,-4.417),q,14.621);
      adult(a.at(-2.316,0,2.261),1.691,bronze);
    }else if(i===1){
      gardenBridge(m.at(0,0,1.166,-.191),q,world);
    }else if(i===2){
      const a=bench(m.at(-.954,0,-1.967),q,world,13.329,9.772,1.694,1.181,false);
      ryokan(a);
      sakura(a.at(6.576,0,3.117),q,10.416,4.817,0xffa4ac);
      for(let j=0;j<3;j++)cedar(a.at(1.744+j*2.931,0,-5.119),q,11.179+j*1.551);
      stoneLamp(a.at(-5.726,0,4.823),2.794);
    }else if(i===3){
      const a=bench(m.at(0,0,-4.626),q,world,12.814,7.876,1.216,-.641,false);
      sakura(a.at(-3.079,0,-.214),q,12.994,7.135,0xffcdd2,true);
      cedar(a.at(5.373,0,-2.371),q,11.741);
      for(let j=0;j<18;j++)m.box(3.116,1.062,.971+j*.461,2.644,.23,.452,tint(0x94613b,q(.79,1.078)),M.wood);
      for(const s of both)for(let j=0;j<4;j++){
        const f=m.at(3.117+s*1.196,0,1.855+j*2.213);
        f.rod([0,-1.946,0],[0,1.571,0],.168,.136,bark,M.wood,7,true);
        world.circle(f,.24);
      }
      swan(m.at(-1.933,0,7.788,1.183),world);
      adult(m.at(3.116,1.171,7.875,-1.142),1.706,0x36738e);
    }else{
      const a=bench(m.at(-.39,0,-4.122),q,world,13.163,9.439,4.828,.417,false);
      torii(a.at(.176,0,.975),.432,"forest");
      approach(m.at(.176,0,3.121),q,4.828,19);
      m.box(-.214,-.421,12.075,5.417,2.104,2.729,0x89887a,ashlar);
      world.circle(m.at(-.214,0,12.075),1.346);
      for(const s of both){
        cedar(a.at(6.871*s,0,-3.316),q,11.334+s*1.297);
        sakura(a.at(6.747*s,0,2.53),q,8.414-s*.736,3.896,s<0?0xff8ca4:0xffc3c4);
        stoneLamp(a.at(3.543*s,0,3.47),2.996);
      }
    }
  }

  atlas.add("hakone",{
    main:hakone,shore:ashi,view:{distance:66,x:5.173,angle:-.103,height:27.618},
    emblem:m=>torii(m,.357,"sign"),barrier:m=>torii(m,.369,"mark")
  });
})();
