(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,mix,tint}=k;
  const {atlas,ashlar,stucco,rubble,tile,both,face,ledge,arch,hip,adult,crown,sprays}=k.shore;
  const {sin,cos,PI}=Math;
  const sand=0xd4ac7d,lime=0xf6d8a1,ochre=0xa4734e,clay=0xbe5233;
  const cream=0xfff5dc,white=0xfffdf5,ink=0x202732,oak=0x70412a,rope=0xb4844d;
  const blue=0x1457b0,navy=0x113579,red=0xc32427,sea=0x0b928c;
  const gold=0xffc147,brass=0xc88733,bronze=0x875226,copper=0x32756b;
  const patina=0x62a592,deep=0x1e4a4b;
  const line=(m,a,b,r,c,mat=M.wood,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const around=(m,n,fn)=>{for(let i=0;i<n;i++)fn(m.at(0,0,0,i*TAU/n),i)};
  function oval(m,x,y,z,w,h,d,c,mat=M.matte,n=8){
    const rows=[[-.99,.14],[-.65,.78],[.03,1],[.71,.73],[.99,.14]];
    m.turn(rows.map(([v,u])=>[y+v*h,w*u,c,x,z,d/w]),n,mat);
  }
  function disk(m,x,y,z,r,d,c,n=18){
    m.rod([x,y,z],[x,y,z+d],r,r*.964,c,M.metal,n,true);
  }

  // Alternating layers are cut back at the joints. Some blocks sit below
  // the tide mark, others still cling to the edge of the old sea cliff.
  function cape(m,q,world,w,d,h,cyclades){
    const big=w>16,n=big?57:26,phase=q(0,TAU);
    const top=cyclades?0xd4b37e:0xc2aa63,bed=cyclades?0x9d8b7b:0xc68a5c;
    const wet=cyclades?0x554f4c:0x5c4d3e;
    const rim=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.17,.17))/n;
      const cut=.042*(1+sin(a*3+phase))+.034*(1+cos(5*a))+(i%6===1?.067:0);
      return [cos(a)*w,sin(a)*d,cut,q(-.09,.09),q(.79,1.08)];
    });
    const row=(y,c,f,a=1)=>rim.map(([x,z,b,j,g])=>{
      const r=f-a*((big?.64:.84)*b+q(.005,.032));
      const notch=big&&(cyclades?r*x>-6.78:Math.abs(r*x)<6.34);
      return [r*x,y+j*h*a,notch?Math.min(r*z,10.06):r*z,tint(c,g)];
    });
    const surf=row(0,wet,1);
    const shelf=row(h,top,.778,0);
    m.skin([row(-3.64,wet,.961),surf,row(.23*h,wet,.963),row(.28*h,bed,.981),
      row(.49*h,bed,.945),row(.56*h,tint(bed,.72),.918),row(.61*h,tint(bed,1.09),.962),
      row(.85*h,bed,.896,.61),row(.96*h,mix(top,lime,.33),.824,.39),shelf],M.rock,false);
    m.cap(shelf,[0,h,0,top],M.sand);
    world.shoreline(m,surf,w,1);
    const stone=k.stream(Math.round(723*phase));
    for(let i=0;i<n;i+=big?1:3){
      const [x,,z]=surf[i];
      if(big&&z>6&&Math.abs(x+(cyclades?2.18:0))<(cyclades?4.69:6.92))continue;
      if(big&&cyclades&&x>3.1&&z>6)continue;
      const b=m.at(.982*x,0,.982*z,Math.atan2(x,z)+stone(-.53,.53));
      const r=stone(.73,1.69),y=h*stone(.26,.88),c=tint(bed,stone(.69,1.11));
      b.turn([[-2,r,wet,0,0,.6],[.26*y,r,wet,0,0,.64],[y*.66,r*.87,c,0,0,.71],
        [y,r*.61,tint(c,1.14),.2,-.25,.78]],6,M.rock,false);
      if(big)b.at(-r,0,-.17).turn([[-1.81,.89,wet],[.42,.84,c],[.67,.51,bed,.15]],5,M.rock,false);
      if(i%4===0){
        const bush=m.at(x*.773,h*.93,z*.773);
        for(let j=0;j<13;j++){
          const a=j*2.39,t=stone(.36,1.11);
          bush.tri([-.19*cos(a),0,.19*sin(a)],[.19*cos(a),0,-.19*sin(a)],
            [t*sin(a),stone(.55,1.27),t*cos(a)],j%2?0x778347:0x9eae61,M.leaf);
        }
      }
    }
    return m.at(0,h,0);
  }

  function ensign(m,h,w,knights=false){
    m.rod([0,0,0],[0,h+.25,0],.088,.055,ink,M.metal,6,true);
    const point=(i,j)=>[w*i/15,h-w*j/(knights?10:15)-w*.039*i/15+w*.014*sin(i*.86),
      w*i*.004*sin(i*.66+j*.18)];
    for(let j=0;j<9;j++)for(let i=0;i<15;i++){
      const pale=knights?Math.abs(i-7)<=1||j===4:i<5&&j<5?i===2||j===2:j%2;
      m.quad(point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),pale?white:knights?red:blue,M.flag);
    }
  }

  function jar(m,s,c){
    m.turn([[0,.26*s,c],[.23*s,.34*s,c],[.73*s,.46*s,c],[.91*s,.31*s,c],
      [1*s,.19*s,c],[1.13*s,.23*s,lime],[1.145*s,.16*s,oak]],8,stucco);
    for(const t of both){
      const a=[t*.49*s,1.01*s,0];
      line(m,[t*.18*s,1.08*s,0],a,.052*s,c,stucco);
      line(m,a,[t*.38*s,.72*s,0],.05*s,c,stucco);
    }
  }

  // The throat, stepped lip and recessed fuel bed are common to the
  // course marker and the lamp held in the guardian's raised fist.
  function brazier(m,s,world){
    m.turn([[-2.4,.31,bronze],[-1.84,.34,gold],[-1.71,.58,gold],[-1.47,.61,bronze],
      [-1.34,.87,brass],[-.69,1.34,bronze],[-.54,1.45,gold],[-.31,1.46,bronze],
      [-.23,1.55,brass],[0,1.56,gold],[.03,1.31,0xec3815]].map(([y,r,c])=>[y*s,r*s,c]),14,M.metal,false);
    around(m,14,b=>{
      b.rod([0,-1.47*s,.54*s],[0,-.52*s,1.4*s],.074*s,.116*s,gold,M.metal,5,true);
      b.rod([0,-.3*s,1.49*s],[0,.49*s,1.61*s],.18*s,.026*s,brass,M.metal,4);
    });
    const tongue=(p,h,r,c)=>{
      p.turn([[-.24,.6,0xff5418,0],[.12,.91,0xffce2e,0],[.29,1,0xffef68,-.08],
        [.52,.62,c,.31],[.73,.41,0xff7712,.04],[1,.018,0xff3015,.67]]
        .map(([y,w,b,x])=>[y*h,w*r,b,x*r]),8,M.lava);
    };
    const fire=world?world.move(m,t=>[0,.13*sin(t*9),0,.87*t,.079*sin(5*t),.17*sin(7*t)]):m;
    tongue(fire,3.8*s,1.1*s,0xff8510);
    for(let i=0;i<5;i++){
      const a=TAU*i/5,b=m.at(sin(a)*s,0,cos(a)*s,a+1.6);
      const f=world&&i%2===0?world.move(b,t=>[0,.14*sin(7*t+i),0,t*1.14,.11*cos(8*t+i),.29*sin(5*t+i)]):b;
      tongue(f,s*(i%2?1.79:2.66),.48*s,0xffa525);
    }
  }

  function torch(m){
    m.turn([[0,1.83,bronze],[.27,1.91,gold],[.46,1.7,bronze],[1,1.27,copper],
      [2.77,.91,deep],[3.02,1.19,gold],[3.33,1.23,brass],[4.18,.51,gold]],12,M.metal);
    around(m,12,b=>line(b,[0,.64,1.53],[0,2.88,.96],.089,gold,M.metal,4));
    brazier(m.at(0,6.45,0),1.52);
  }

  function helmet(m){
    // Crest in the sagittal plane, with curved cheek guards, eye reliefs
    // and a long nasal, turned to show the horsehair fan from the gate.
    const a=m.at(0,0,0,-.78);
    a.turn([[.1,2.43,bronze,0,0,1.09],[2.65,2.59,ink,0,0,1.04],[4.14,2.75,ink],
      [4.27,2.88,gold],[5,2.83,brass],[5.87,2.36,gold],[6.68,1.4,brass],[6.93,.34,bronze]],18,M.metal);
    for(const t of both){
      const b=a.at(0,0,0,t*.94);
      b.turn([[.2,.92,gold,-t*.54,2.36,.41],[.57,1.3,brass,-t*.24,2.28,.39],
        [2.6,1.48,gold,0,2.18,.34],[3.23,.99,brass,t*.39,2.26,.39],
        [4.34,1.25,gold,t*.29,2.32,.42]],9,M.metal);
      const r=a.at(0,0,0,t*.48);
      r.rod([-1.32*t,3.74,2.52],[1.24*t,4.32,2.52],.28,.42,gold,M.metal,7,true);
      disk(b,0,2.71,2.58,.36,.19,bronze,8);
      disk(b,0,2.71,2.74,.19,.09,gold,8);
    }
    a.turn([[1.27,.2,brass,0,3.19],[1.4,.42,gold,0,3.01],[3.68,.37,brass,0,2.69],
      [4.47,.66,gold,0,2.49]],7,M.metal);
    const point=(i,r,x)=>[x,4.22+r*sin(i),r*cos(i)-.51];
    for(let j=0;j<21;j++){
      const u=.42+j*.143,v=u+.145,h=5.52+.18*sin(8*j);
      for(const s of both){
        a.quad(point(u,3,s*.21),point(v,3,s*.21),point(v,h,s*.47),point(u,h,s*.47),
          j%2?red:0x9c131e,M.fabric);
        a.quad(point(u,2.72,s*.37),point(v,2.72,s*.37),point(v,3.54,s*.38),point(u,3.54,s*.38),brass,M.metal);
      }
      a.quad(point(u,h,-.47),point(v,h,-.47),point(v,h,.47),point(u,h,.47),red,M.fabric);
    }
  }

  function shield(m){
    const R=3.27;
    m.rod([0,0,.08],[0,0,-.17],3.23,3.04,deep,M.metal,32,true);
    disk(m,0,0,0,R,.28,brass,36);
    disk(m,0,0,.26,2.95,.11,gold,36);
    disk(m,0,0,.35,2.76,.14,deep,36);
    disk(m,0,0,.48,2.62,.24,copper,36);
    for(let i=0;i<24;i++){
      const a=i*TAU/24,tip=i%2?1.86:2.55;
      const p=(r,u,d)=>[r*cos(a+u),r*sin(a+u),d];
      const A=p(.73,-.148,.75),B=p(.73,.148,.75),C=p(tip,0,.74),D=p(1.13,0,1.05);
      m.tri(A,C,D,gold,M.paint);
      m.tri(D,C,B,brass,M.metal);
      m.tri(A,D,B,brass,M.metal);
      m.rod(p(3.045,0,.235),p(3.045,0,.421),.115,.071,lime,M.metal,5,true);
    }
    oval(m,0,0,.77,1.08,1.08,.54,gold,M.metal,16);
  }

  function guardian(m,world){
    // Greaves follow the bent knee of the leading leg. The feet rest
    // independently on the lintel and the centre of mass stays between them.
    for(const s of both){
      const z=s>0?-.92:.86;
      const leg=m.at(2.54*s,0,z,.32*s);
      leg.turn([[0,.64,deep,0,.41,2.19],[.24,.71,brass,0,.39,2.04],
        [.47,.68,copper,0,.4,2.12],[.78,.56,patina,0,.14,1.56],[1,.49,copper]],13,M.metal);
      const p=(y,r,c,x,d=0,b=1)=>[y,r,c,x*s,z+d,b];
      m.turn([p(.47,.59,deep,2.54),p(1.06,.51,copper,2.48),p(1.81,.59,patina,2.31,-.02),
        p(3,.83,copper,2.08,-.14,1.19),p(3.86,.73,patina,1.93,.12),
        p(4.39,.75,copper,1.82,.33),p(4.81,.8,copper,1.73,.46),
        p(5.45,.84,patina,1.56,.23),p(7.21,1.07,copper,1.35,-.32*s),
        p(8.76,1.29,deep,1.12,-.64*s)],14,M.metal);
      oval(m,1.78*s,4.59,z+.94,.62,.7,.32,copper,M.metal,10);
      for(const [x,y,d,r] of [[2.5,1.04,0,.57],[2.43,1.39,0,.6],[1.92,3.96,.14,.77]]){
        m.rod([x*s,y,z+d],[(x-.044)*s,y+.16,z+d+.05],r,r+.046,brass,M.metal,14,true);
      }
      line(m,[2.45*s,1.38,z+.51],[1.92*s,4.1,z+.96],.091,gold,M.metal,6);
    }

    // Strips of the bronze kilt hang from a raised double belt.
    m.turn([[7.1,2.61,deep,0,0,.68],[9.42,2.13,copper,0,0,.72],[10.61,1.74,deep,0,0,.75]],24,M.metal);
    for(let i=0;i<26;i++){
      const f=m.at(0,0,0,i*TAU/26);
      const z=1.88-.29*cos(i*TAU/13),y=6.83+.18*cos(i*2.7),d=z*1.35;
      const p=[-.317,y,d],r=[.317,y,d],l=[-.25,10,z],u=[.25,10,z];
      const v=[0,y-.21,d+.04],a=[0,10,z+.065];
      f.quad(p,v,a,l,i%2?copper:patina,M.metal);
      f.quad(v,r,u,a,i%2?deep:copper,M.metal);
      f.tri(p,r,v,gold,M.metal);
      disk(f,0,y+.23,d+.01,.106,.08,gold,5);
    }
    m.turn([[9.59,2.17,brass,0,0,.75],[9.81,2.18,gold,0,0,.74],[9.87,2.09,bronze,0,0,.76],
      [10.33,1.98,bronze,0,0,.75],[10.52,1.99,gold,0,0,.75]],20,M.metal);
    disk(m,0,10.05,1.52,.62,.27,gold);
    disk(m,0,10.05,1.78,.38,.16,deep);
    m.turn([[10.32,1.76,deep,0,0,.75],[11.3,1.73,copper,0,0,.79],[12.68,2.15,patina,0,0,.73],
      [13.5,2.44,copper,0,0,.68],[14.65,2.61,patina,-.19,0,.6],[15.2,2.29,copper,-.19,0,.57],
      [15.73,.95,deep,0,0,.89],[16.65,.83,copper]],18,M.metal);
    for(const s of both){
      oval(m,1.05*s,14.01,1.08,1.22,.95,.66,patina,M.metal,10);
      line(m,[s*1.94,15.46,.63],[s*1.78,14.84,1.49],.24,brass,M.metal,6);
      disk(m,s*1.79,14.74,1.44,.36,.25,gold);
      for(let j=0;j<3;j++)
        line(m,[s*.19,12.85-.72*j,1.58-.075*j],[s*(1.71-.146*j),13.1-.72*j,1.02],.068,brass,M.metal);
    }
    // A fluted mantle hangs from the brooches. Its hem sweeps toward
    // the shield so the gap between the legs remains open from the sea.
    const wrap=(i,v)=>{
      const u=i/24,x=2*u-1,wave=cos(i*1.73+v);
      return [2.4*x+v*(3.25+1.66*x),15.08+.54*Math.abs(x)-v*(9.6-.41*wave-2*x),
        -1.13-v*2.41+wave*(.26+v*.21)+.53*x*x,tint(0x346763,.88+.36*wave)];
    };
    for(let i=0;i<24;i++)for(let j=0;j<7;j++){
      const a=j/7,b=(j+1)/7;
      m.quad(wrap(i,a),wrap(i+1,a),wrap(i+1,b),wrap(i,b),j===6?brass:null,M.metal);
    }

    // A projecting jaw, recessed eyes, cheekbones, lips and brow are
    // modelled in the metal. The rays cast a broken silhouette in profile.
    const h=m.at(0,15.88,0,-.18);
    h.turn([[0,.32,deep,0,.63],[.28,.72,copper,0,.4,1.21],[.84,1.02,patina,0,.19,1.12],
      [1.32,1.14,copper,0,.16,1.08],[1.82,1.14,patina,0,.11],[2.35,.93,copper],
      [2.82,.46,deep]],16,M.metal);
    for(const s of both){
      oval(h,.47*s,1.22,1.245,.34,.11,.082,deep,M.metal,8);
      oval(h,1.03*s,1.11,.1,.24,.39,.2,copper,M.metal);
      h.rod([s*.09,1.39,1.4],[s*.86,1.51,1.12],.126,.08,patina,M.metal,6,true);
      h.rod([s*.17,.58,1.31],[s*.88,1.11,1.03],.15,.187,copper,M.metal,7,true);
    }
    h.turn([[.83,.21,copper,0,1.44],[.92,.17,patina,0,1.49,1.46],[1.51,.12,patina,0,1.24]],7,M.metal);
    oval(h,0,.58,1.34,.4,.084,.085,deep,M.metal);
    for(let i=0;i<14;i++){
      const a=i*TAU/14;
      oval(h,1.05*sin(a),1.87-.66*(1-cos(a)),1.02*cos(a),.31,.53,.38,deep,M.metal,7);
    }
    h.turn([[1.79,1.35,brass],[2.06,1.39,gold],[2.24,1.31,brass],[2.72,1.24,copper],
      [3.04,.93,deep],[3.25,.25,copper]],16,M.metal);
    for(let i=-5;i<=5;i++){
      const a=i*.303,r=3.73-.2*Math.abs(i);
      h.rod([1.13*sin(a),1.99+cos(a),.42],[r*sin(a),2.02+r*cos(a),.2],.235,.015,gold,M.metal,5);
    }
    disk(h,0,2.09,1.28,.33,.15,gold,9);

    // One arm bends into the back of the round shield, the other carries
    // the lamp. The brazier moves only at the plume above the bowl.
    for(const s of both){
      const raised=s<0;
      const shoulder=[2.45*s,raised?14.91:14.37,0];
      const elbow=raised?[-4.86,17.22,.26]:[4.18,11.67,.17];
      const palm=raised?[-6.05,20.23,.57]:[4.42,12.1,2.02];
      const u=elbow.map((v,i)=>.28*v+.72*palm[i]);
      oval(m,...shoulder,1.16,1.15,1.13,copper,M.metal,12);
      m.rod(shoulder,elbow,1.06,.68,copper,M.metal,12);
      oval(m,...elbow,.71,.76,.68,patina,M.metal,10);
      m.rod(elbow,palm,.74,.5,patina,M.metal,11);
      m.rod(u,palm,.67,.59,brass,M.metal,12,true);
      oval(m,...palm,.7,.83,.66,copper,M.metal,11);
      if(raised){
        const hand=m.at(...palm);
        for(let i=-1;i<=2;i++)
          line(hand,[-.39,i*.29-.14,.51],[.39,i*.29-.18,.51],.143,patina,M.metal,6);
        hand.turn([[-1.95,.42,gold],[-1.67,.28,bronze],[1.78,.38,bronze]],10,M.metal);
        brazier(hand.at(0,2.73,0),1.05,world);
      }else shield(m.at(4.49,12,2.46,.27));
    }
  }

  function fort(m,grand){
    const r=grand?4.65:4.08,h=grand?12.62:6.05,n=grand?32:20;
    // The batter at the base meets a vertical drum at the cordon.
    m.turn([[-.71,r+.81,ochre],[.35,r+.82,sand],[h*.29,r+.11,sand],
      [h*.32,r+.24,lime],[h*.35,r,sand],[h-.52,r,0xe3bc86],
      [h-.32,r+.08,ochre],[h,r+.18,sand]],n,ashlar,false);
    m.turn([[h-.04,r+.49,ochre],[h+.26,r+.63,lime],[h+.81,r+.59,sand],
      [h+.97,r+.64,lime],[h+1.08,r+.5,sand]],n,ashlar,false);
    around(m,n,(b,i)=>{
      const w=TAU*(r+.53)/n;
      b.box(0,h-.23,r+.24,w*.57,.58,.52,ochre,ashlar);
      b.box(0,h-.67,r+.13,w*.45,.41,.38,sand,ashlar);
      if(i%2===0){
        b.box(0,h+1.61,r+.13,w*1.16,1.3,.99,sand,ashlar);
        b.box(0,h+2.25,r+.13,w*1.22,.16,1.06,lime,ashlar);
        if(grand)face(b,0,h+1.63,r+.635,.136,.66,ochre);
      }
      if(i%4===0){
        const y=.65*h;
        ledge(b,0,y,r-.06,.5,1.69,.13,ochre,ashlar);
        face(b,0,y,r+.09,.21,1.47,ink);
        face(b,0,y+.13,r+.102,.53,.2,ink);
        ledge(b,0,y-.89,r-.085,.84,.16,.29,lime);
        if(grand){
          const u=b.at(0,0,0,TAU*1.8/n);
          arch(u,0,h-3.54,r+.015,1.01,1.94,lime,ink,.17,.19,7);
          u.box(0,h-2.85,r+.081,.098,1.41,.11,ochre);
          ledge(u,0,4.71,r-.109,1.27,.41,.17,ochre,ashlar);
          face(u,0,4.71,r+.088,.88,.22,deep);
        }
      }
    });
    if(!grand)return;
    const f=m.at(0,0,0,.033);
    // Cloth standard falls in strips between the projecting corbels.
    const point=(i,j)=>[i*.326,11.44-j*.911-.22*Math.abs(i)*(j===7?1:0),
      r+.31+.12*sin(1.47*i+j*.33)];
    for(let i=-3.5;i<3.5;i++)for(let j=0;j<7;j++){
      const c=j===2||i===-.5?cream:i===2.5||i===-3.5?gold:red;
      f.quad(point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),c,M.fabric);
    }
    line(f,[-1.42,11.45,r+.36],[1.42,11.45,r+.36],.105,brass,M.metal);
  }

  function gate(m){
    const r=3.63,d=3.67,h=9.22;
    for(const s of both){
      m.box(s*(r+3.2),h/2,0,6.4,h,2*d,sand,ashlar);
      for(let j=0;j<7;j++){
        m.box(s*(r+.37),.24+j*.468,0,.84,.452,2*d+.44,j%2?sand:lime,ashlar);
      }
      m.box(s*(r+.33),3.24,0,1.07,.33,2*d+.66,ochre,ashlar);
    }
    // A real barrel vault with stepped voussoirs, open at both ends.
    const p=(u,a,z)=>[u*r*cos(a),3.27+u*4.05*sin(a),z];
    for(let i=0;i<19;i++){
      const a=i*PI/19,b=(i+1)*PI/19;
      m.quad(p(1,a,d),p(1,a,-d),p(1,b,-d),p(1,b,d),i%2?ochre:0x805740,ashlar);
      for(const s of both){
        const z=s*d,f=z+s*(i===9?.41:.23),outer=i===9?1.26:1.186;
        const A=p(1,a,z),B=p(1,b,z);
        m.quad(A,[A[0],h,z],[B[0],h,z],B,sand,ashlar);
        m.quad(p(1,a,f),p(outer,a,f),p(outer,b,f),p(1,b,f),i%2?lime:0xe9b678,ashlar);
        m.quad(p(outer,a,z),p(outer,a,f),p(outer,b,f),p(outer,b,z),ochre,ashlar);
        m.quad(A,p(1,a,f),p(1,b,f),B,ochre,ashlar);
      }
    }
    for(let i=-5;i<=5;i++){
      const x=i*.594,y=3.05+4.19*Math.sqrt(1-(x/r)**2);
      m.box(x,(y+4.31)/2,2.77,.16,y-4.31,.24,ink,M.metal);
      m.rod([x,4.46,2.77],[x,3.8,2.77],.14,.026,ink,M.metal,4);
    }
    for(let i=0;i<3;i++)m.box(0,4.55+i*.83,2.86,7-i*.78,.18,.23,ink,M.metal);
    m.box(0,8.85,0,14,.34,7.91,ochre,ashlar);
    m.box(0,9.17,0,13,.4,8.16,lime,ashlar);
    for(const s of both){
      for(let i=0;i<7;i++)
        ledge(m.at(0,0,0,s>0?0:PI),(i-3)*1.79,8.44,3.64,.53,.51,.33,lime,ashlar);
      for(let j=0;j<4;j++)m.box(s*(4.01+j*1.36),9.78,3.54,.85,1.04,.83,sand,ashlar);
      const f=m.at(s*4.91,4.31,3.79);
      f.box(0,.64,0,1.49,1.45,.31,ochre,ashlar);
      disk(f,0,.59,.131,.66,.17,red,8);
      f.box(0,.59,.321,.23,1,.08,white);
      f.box(0,.59,.33,.94,.23,.08,white);
    }
  }

  // Gnarled trunks divide low, showing through the open silver-green crown.
  function olive(m,q,s){
    m.turn([[-.31,.82,oak],[.33,.68,0x765030],[1.16,.41,oak,-.19],
      [1.71,.51,0x805d40,.15],[2.28,.27,oak,-.16]],7,M.wood,false);
    for(let j=0;j<5;j++){
      const f=m.at(0,0,0,j*2.39),y=q(3.43,4.84)*s,w=q(1.16,1.8)*s;
      f.rod([0,.53,0],[0,0,1.13],.29,.056,oak,M.wood,5);
      f.rod([0,1.36,0],[.34,y*.61,w*.84],.27,.143,oak,M.wood,5);
      f.rod([.34,y*.61,w*.84],[0,y,w*1.32],.15,.082,oak,M.wood,5);
      const c=tint(j%2?0x839854:0x748849,q(.8,1.19));
      crown(f,q,0,y,w*1.32,w,1.02*s,c,5);
      sprays(f,0,y,w*1.32,w,1.09*s,0x939f5e,7);
      if(j===0||j===3)for(let l=-1;l<=1;l++){
        const x=w*l*.37,z=w*2.05;
        const v=y-s*(.52+q(.09,.49));
        line(f,[x,y-.17,z-.25],[x,v,z],.035,0x4a5329,M.wood,4);
        f.turn([[v-.21,.06,0x20172e,x,z],[v,.161,0x352538,x,z],[v+.19,.06,0x453544,x,z]],6,M.leaf);
      }
    }
  }

  function cypress(m,s){
    m.rod([0,-.22,0],[0,s*.41,0],.21,.13,oak,M.wood);
    m.turn([[.14,.036,deep],[.24,.088,0x193e2f],[.52,.11,0x345931],[.84,.067,0x597832],
      [1,.009,0x859247]].map(([h,r,c])=>[h*s,r*s,c,s*.011*sin(h*9)]),8,50);
  }

  function mandraki(m,q,world){
    const g=cape(m,q,world,20.9,15.2,1.86,false);
    gate(g);
    guardian(g.at(0,9.37,0),world);
    for(const s of both){
      const f=g.at(10.49*s,0,1.58);
      fort(f,true);
      if(s>0)ensign(f.at(-1.3,13.69,-.61),6.31,4.11);
      else ensign(f.at(-1.32,13.69,-.82),5.64,3.66,true);
      const b=g.at(s*8.46,0,-6.63);
      b.box(0,3.81,0,8.12,8.15,5.69,sand,ashlar);
      hip(b,0,7.88,0,8.74,6.18,2.29,1.72,clay);
      for(const t of both)for(let j=-1;j<2;j++){
        const f=b.at(0,0,0,t<0?PI:0);
        arch(f,2.46*j,4.97,2.886,1.21,2.16,lime,ink,.14,.12,6);
      }
      for(let i=0;i<3;i++)cypress(g.at(s*(13.71+i*.98),0,-5.33+i*1.78),q(8.7,14.4));
      olive(g.at(s*9.39,0,8.57,.96*s),q,q(.86,1.12));
      for(let j=0;j<3;j++)jar(g.at(s*(6.37+j),0,8.32+q(-.61,.3)),q(.79,1.23),j===1?ochre:clay);
      for(let j=0;j<3;j++)adult(g.at(s*(2.27+j*.66),0,4.37+j*.97,1.7*s),q(1.61,1.92),[blue,white,red][j],ink,s);
    }
    // A submerged stair apron connects the rough rock to the arrival walk.
    for(let i=0;i<10;i++){
      const h=1.89-i*.205;
      m.box(0,h/2-.56,10.54+i*.56,8.44+i*.143,h+1.12,.66,i%2?sand:lime,ashlar);
    }
    for(const s of both){
      m.box(s*5.2,.26,11.79,1.22,3.65,5.84,ochre,ashlar);
      m.box(s*5.2,2.13,11.79,1.36,.27,5.98,lime,ashlar);
      const a=m.at(s*5.2,2.19,13.65);
      a.turn([[0,.51,brass],[.29,.47,bronze],[.49,.21,ink],[2.88,.125,ink],
        [3.1,.48,brass],[3.86,.4,0xffdb7d],[4.12,.49,ink],[4.71,.07,gold]],8,M.metal);
      around(a,6,f=>line(f,[0,3.12,.46],[0,3.86,.41],.055,ink,M.metal));
    }
  }

  function stag(m){
    m.turn([[-.21,2.4,ochre],[.28,2.3,lime],[.39,1.92,sand],[.72,1.82,lime],
      [1.14,1.51,sand],[1.49,1.62,lime],[1.77,1.14,ochre],[8.46,1,sand],
      [8.52,1.18,cream],[8.87,1.48,lime],[9.23,1.43,sand],[9.51,1.74,cream],[9.84,1.7,deep]],14,ashlar,false);
    const a=m.at(0,9.81,0,.32);
    for(const s of both)for(const t of both){
      const p=[t*1.12,2.19,s*.35],b=[t*1.09+.22,1.14,s*.35],e=[t*1.15+s*.16,0,s*.38];
      a.rod(p,b,.24,.14,copper,M.metal);
      a.rod(b,e,.13,.09,deep,M.metal,6,true);
      oval(a,e[0]-.11,.14,e[2],.24,.15,.13,deep,M.metal,6);
    }
    oval(a,0,2.41,0,1.78,.79,.64,copper,M.metal,12);
    a.turn([[1.88,.41,copper,-1.23],[2.99,.63,deep,-1.34],[3.92,.36,copper,-1.56],
      [4.67,.31,deep,-1.84]],10,M.metal);
    oval(a,-1.99,4.77,0,.66,.54,.51,copper,M.metal);
    a.rod([-2.14,4.68,0],[-2.99,4.61,.08],.39,.24,deep,M.metal,8,true);
    for(const s of both){
      a.rod([-1.79,4.97,s*.23],[-1.16,5.25,s*.96],.24,.03,copper,M.metal,6);
      let p=[-2.14,5.04,s*.23];
      for(let j=0;j<4;j++){
        const end=[-1.94+j*.48,5.71+.39*j,s*(.63+j*.26)];
        a.rod(p,end,.138-j*.024,.117-j*.026,deep,M.metal,5);
        a.rod(end,[end[0]-.37,end[1]+.71,end[2]+s*.11],.094,.019,copper,M.metal,5);
        p=end;
      }
    }
  }

  function nicholas(m,world){
    fort(m,false);
    const a=m.at(0,7.04,0);
    a.turn([[-.15,2.06,cream],[.49,2.08,white],[4.77,1.64,white],[4.92,1.99,cream],
      [5.14,2.06,white],[5.41,1.27,navy],[6.88,1.15,ink],[7.09,1.53,navy],[7.82,.38,ink]],16,stucco);
    around(a,8,(f,i)=>{
      if(!(i%2))face(f,0,2.37,1.93,.44,1.07,navy);
      line(f,[0,5.16,1.88],[0,6.21,1.88],.06,ink,M.metal);
      line(f,[0,6.16,1.88],[1.33,6.16,1.33],.052,ink,M.metal);
    });
    const lamp=world.move(a.at(0,6.12,0),t=>[0,0,0,.74*t]);
    lamp.rod([0,0,.93],[0,0,1.49],.71,.48,0xffdf6c,M.light,12,true);
  }

  function rhodesShore(m,q,i,world){
    const g=cape(m,q,world,14.58,[11,9,10,9.7,12][i],[4.49,1.34,1.97,1.89,3.46][i],false);
    if(i===0){
      // A broken colonnade is interspersed with wind-bent fruit trees.
      for(let j=-1;j<3;j++){
        const h=[5.27,9.26,9.26,3.37][j+1],b=g.at(3.21*j-1.4,0,-2.62);
        b.turn([[0,1.22,ochre],[.46,1.21,lime],[.57,.96,sand],[.94,.98,lime],[1.06,.81,sand],
          [h,.71,lime]],12,ashlar,false);
        if(h>7){
          around(b,10,f=>f.rod([0,1.12,.8],[0,h,.69],.094,.073,lime,M.rock,4));
          b.box(0,h+.25,0,2.08,.54,2.12,lime,ashlar);
        }
      }
      g.box(.21,10.36,-2.62,6.72,1.17,2.04,sand,ashlar);
      g.box(.21,10.98,-2.62,7.04,.27,2.33,lime,ashlar);
      cypress(g.at(-8.1,0,-.8),11.93);
      olive(g.at(-4.83,0,3.31),q,q(1.09,1.36));
      olive(g.at(4.14,0,2.49,.55),q,q(.91,1.21));
    }else if(i===1){
      stag(g.at(-1.48,0,.26));
      for(let j=-4;j<=4;j++){
        g.box(2.15*j,.35,4.11,.45,1.14,.45,sand,ashlar);
        if(j<4)line(g,[2.15*j,.82,4.15],[2.15*(j+1),.82,4.15],.079,ink,M.metal);
      }
      olive(g.at(5.77,0,0),q,1.05);
      olive(g.at(-7.3,0,-1),q,.89);
      for(const s of both)adult(g.at(s*2.15,0,3.07),1.63,s<0?red:blue,ink,s);
    }else if(i===2){
      nicholas(g.at(-2.04,0,-.49),world);
      olive(g.at(6.11,0,1.45),q,1.21);
      for(let j=0;j<5;j++)g.box(2.42+j*1.41,.71,-2.31,1.45,2+j%2,1.06,sand,ashlar);
    }else if(i===3){
      // The three small stone mills on the mole have stripped spars,
      // and red caps rather than the thatched bonnets at Kato Myli.
      for(let j=-1;j<2;j++){
        const a=g.at(6.57*j,0,j*.47-1.25,-.36),h=7.21+j*.53;
        a.turn([[-.42,3.01,ochre],[.66,2.99,sand],[h,2.69,sand],[h+.26,2.84,lime]],16,ashlar,false);
        a.turn([[h+.23,3.13,oak],[h+.53,3.07,clay],[h+3.46,.17,clay]],16,tile,false);
        arch(a,0,.06,3.01,1.21,2.71,lime,oak,.15,.2,6);
        for(const s of both)arch(a.at(0,0,0,1.31*s),0,h-2.55,2.82,.66,1.32,lime,deep,.09,.13,5);
        line(a,[0,h,1.97],[0,h,3.82],.28,oak);
        for(let l=0;l<6;l++){
          const u=l*TAU/6;
          a.rod([0,h,3.33],[sin(u)*3,h+cos(u)*3,3.33],.11,.072,oak,M.wood,5);
        }
      }
      olive(g.at(4.33,0,4.21),q,.89);
    }else{
      // The New Market's arcaded entrance and gold cupola.
      g.box(0,3.49,-2,13.71,7.19,7.21,lime,stucco);
      g.box(0,7.09,-2,14.17,.54,7.49,cream,stucco);
      for(let j=-2;j<=2;j++){
        arch(g,2.6*j,.21,1.66,2.13,4.31,cream,deep,.36,.19,7);
        face(g,2.6*j,5.69,1.65,1.1,1.58,oak);
        for(const y of [5.45,5.93])ledge(g,2.6*j,y,1.66,1.11,.07,.111,brass);
        if(j===0)continue;
        const x=2.6*j;
        for(let l=-2;l<=2;l++){
          const x1=x+(l-.5)*.49;
          g.quad([x1,3.37,3.87],[x1+.49,3.37,3.87],[x1+.49,4.16,2.03],[x1,4.16,2.03],
            l%2?cream:j>0?clay:sea,M.fabric);
        }
        g.box(x,.46,2.67,1.98,.91,.86,oak,M.wood);
        for(let l=-2;l<=2;l++)
          g.turn([[.89,.13,clay,x+l*.36,2.64],[1.13,.17,0xe68c2e,x+l*.36,2.64],
            [1.32,.08,clay,x+l*.36,2.64]],5,stucco);
      }
      g.at(0,7.21,-2).turn([[0,3.33,ochre],[.83,3.12,lime],[1.11,3.44,brass],
        [2.41,3.21,gold],[3.61,2.33,brass],[4.71,.29,gold],[5.76,.09,bronze]],16,M.metal,false);
      for(const s of both){
        olive(g.at(7.11*s,0,3.04),q,1.17);
        cypress(g.at(8.43*s,0,-1.96),q(8,12));
        jar(g.at(2.43*s,0,3.05),1.29,clay);
        adult(g.at(1.51*s,0,4.27),1.77,s>0?red:white);
      }
    }
  }

  atlas.add("rhodes",{main:mandraki,shore:rhodesShore,emblem:helmet,barrier:torch,view:{distance:74}});

  // Mykonos. The pelican's bill has a hanging pouch with a thin separate
  // upper mandible. Three overlapping ranks of folded primaries point aft.
  function pelican(m,s=1){
    const l=(x,y,z)=>[x*s,y*s,z*s];
    const egg=(x,y,z,w,h,d,c,n=8)=>oval(m,...l(x,y,z),w*s,h*s,d*s,c,M.matte,s<1?5:n);
    const rose=0xf59a86,peach=0xffd5bd,mango=0xf09529;
    for(const t of both){
      m.rod(l(.57,2,t*.73),l(.25,.17,t*.91),s*.21,s*.15,mango,M.matte,6);
      egg(-.17,.19,t*.92,.8,.16,.41,rose,6);
    }
    egg(.32,2.88,0,3.41,1.76,1.75,peach,12);
    m.turn([[1.97,1.05,peach,-1.47],[3.23,1.42,white,-1.63],[4.57,.96,cream,-1.95],
      [5.63,.69,white,-1.65],[6.58,.79,cream,-1.44],[7.44,1.02,white,-1.61]]
      .map(([h,r,c,x])=>[h*s,r*s,c,x*s]),11,M.matte);
    egg(-1.94,7.53,0,1.41,1.16,1.19,white,11);
    for(const t of both){
      egg(.78,3.34,t*1.29,2.91,1.24,.67,cream);
      for(let j=0;j<5;j++){
        m.rod(l(1.02+j*.27,2.43+j*.34,t*(1.46-j*.1)),
          l(4.81-.25*j,2.68+j*.27,t*.36),.4*s,.058*s,j<2?ink:peach,M.matte,6);
        m.rod(l(-.7+j*.52,3.79,t*(1.74-j*.038)),l(.99+j*.54,2.49,t*1.49),
          .349*s,.085*s,j%2?peach:0xffe6d5,M.matte,6);
      }
      egg(-2.51,7.69,1.01*t,.49,.5,.21,rose,7);
      egg(-2.57,7.81,1.17*t,.28,.28,.13,ink,7);
      egg(-2.67,7.92,t*1.28,.074,.071,.061,white,5);
    }
    m.turn([[5.46,.49,rose,-4.43],[5.75,1.13,mango,-4.22],[6.4,1.84,0xffb12d,-4.14],
      [7.03,2.11,0xf17c27,-4.34]].map(([h,r,c,x])=>[h*s,r*s,c,x*s,0,.39]),9,M.matte);
    m.rod(l(-2.61,7.29,0),l(-6.43,6.99,0),.44*s,.17*s,0xffbf4f,M.matte,9,true);
    m.rod(l(-6.37,7.1,0),l(-6.51,6.6,0),.186*s,.051*s,0xd95122,M.matte,6);
  }

  // Pads branch at their tips. The tapered sections bend back towards
  // the light, so an opuntia clump stays legible when seen edge on.
  function pear(m,q,s,rich=false){
    const pad=(b,h,r,lean,col,fruit)=>{
      const x=lean*h;
      b.turn([[-.1,.37],[.23,.81],[.57,1],[.84,.77],[1,.29]]
        .map(([u,f])=>[u*h,r*f,tint(col,.72+.45*u),x*u,0,.341]),6,M.matte);
      if(fruit){
        b.turn([[.91*h,.15*r,0x96602a,x],[1.09*h,.36*r,0xe0315c,x*1.03],
          [1.19*h,.22*r,0xff713b,x*1.06]],6,M.leaf);
      }
      if(rich)for(let i=0;i<5;i++){
        const u=.28+i*.115,a=x*u+(i%2?.34:-.34)*r,z=r*(i%2?.29:-.27);
        b.rod([a,h*u,z],[a+r*.085,h*u+r*.16,z*1.59],.059*s,.006*s,lime,M.matte,3);
      }
      return b.at(x*.91,h*.89,0,q(-.47,.47));
    };
    const f=pad(m,1.63*s,.72*s,q(-.19,.19),0x46683e,false);
    for(const t of [-1,0,1]){
      const a=pad(f.at(t*.23*s,0,0,t*.32),q(1.18,1.62)*s,s*.55,.57*t,0x609053,true);
      if(t||rich)pad(a,q(.91,1.38)*s,s*.49,q(-.24,.26),t?0x86a947:0x84a85c,true);
    }
  }

  function window(m,c){
    face(m,0,0,0,1.11,1.62,navy);
    face(m,0,.01,.024,.91,1.39,0x244764,M.glass);
    face(m,0,0,.042,.068,1.44,cream);
    face(m,0,.25,.043,.94,.062,cream);
    for(const t of both){
      ledge(m,t*.84,0,-.045,.5,1.61,.14,c,M.wood);
      for(const h of [-.61,.55])face(m,t*.84,h,.108,.41,.091,tint(c,.67),M.wood);
      for(let j=-1;j<2;j++)face(m,t*.84,j*.197,.109,.36,.065,tint(c,1.32),M.wood);
    }
    ledge(m,0,-.91,-.06,1.54,.18,.27,cream,stucco);
    ledge(m,0,.88,-.041,1.31,.16,.16,white,stucco);
  }

  function flower(m,q,h){
    const stems=[[0,0,0],[-.31,h*.28,.14],[.23,h*.57,.13],[.12,h*.79,.09],[-.69,h,.19]];
    for(let i=1;i<5;i++)line(m,stems[i-1],stems[i],.072,oak);
    for(let j=0;j<8;j++){
      const x=sin(j*3.47)*.76,y=h*(1-j*.062);
      line(m,[0,y*.84,.09],[x,y,.29],.047,0x4c6037,M.wood,4);
      crown(m,q,x,y,.27,.56,.52,0x4a872d,5);
      sprays(m,x,y,.58,.52,.52,j%2?0xfd276c:0xc62063,9);
    }
  }

  // Overhanging timber balconies of Alefkandra, on knee braces let
  // into the house wall. The two outer doors open onto the gallery.
  function venice(m,w,d,h,c,covered,full){
    const wall=covered?0xfff6de:white,y=h-3.54,z=d*.5,f=m.at(0,0,z+.059);
    m.box(0,h*.5-.34,0,w,h+.68,d,wall,stucco);
    m.box(0,h-.19,0,w+.26,.33,d+.21,white,stucco);
    m.box(0,h-.49,0,w+.13,.13,d+.15,cream,stucco);
    m.box(0,.29,0,w+.081,.72,d+.083,0xc3b89f,ashlar);
    m.box(0,y-.09,z+.72,w+.13,.211,1.67,tint(c,.68),M.wood);
    m.box(0,y+.04,z+1.54,w+.18,.18,.154,c,M.wood);
    for(let j=-2;j<=2;j++){
      const x=j*w*.217;
      f.box(x,y-.29,.68,.193,.24,1.72,c,M.wood);
      line(f,[x,y-1.42,0],[x,y-.29,1.33],.096,c,M.wood);
      f.box(x,y+.51,1.39,.11,1.09,.11,c,M.wood);
    }
    const gaps=Math.round(w/.26);
    for(let j=1;j<gaps;j++)
      f.box((j/gaps-.5)*w,y+.48,1.42,.077,.93,.093,tint(c,1.1),M.wood);
    for(const b of [.18,1.03])f.box(0,y+b,1.45,w+.13,.121,.136,c,M.wood);
    for(const t of both){
      f.box(t*w*.483,y+1.35,1.39,.147,2.82,.147,c,M.wood);
      f.box(t*w*.483,y+1.02,.68,.12,.143,1.41,c,M.wood);
      const x=t*w*.233;
      face(f,x,y+1.26,0,1.47,2.59,c);
      face(f,x,y+1.39,.039,1.14,2.01,0x26456c,M.glass);
      face(f,x,y+1.31,.06,.076,2.19,white);
      for(const l of [.96,1.64])face(f,x,y+l,.068,1.17,.066,white);
      arch(f,x,.09,.028,1.41,2.91,cream,c,.14,.12,6);
      if(full){
        for(let l=-1;l<2;l++)face(f,x+l*.31,1.21,.081,.033,2.14,tint(c,.63));
        window(m.at(t*(.5*w+.047),y+1.66,0,t*PI/2),c);
        window(m.at(t*(.5*w+.047),1.85,0,t*PI/2),c);
      }
      face(m.at(0,0,0,PI),x,y+1.56,z+.031,1.04,1.7,c);
      m.box(t*w*.28,h+.54,-d*.29,.72,1.29,.68,white,stucco);
      m.box(t*w*.28,h+1.27,-d*.29,.84,.21,.78,cream,stucco);
    }
    f.box(0,y+2.72,.69,w+.21,.174,1.76,c,M.wood);
    if(covered)for(let j=-3;j<=3;j++){
      const x=w*j/7;
      face(f,x,y+1.92,1.413,w/7,1.46,c);
      face(f,x,y+1.94,1.443,w/7-.108,1.23,0x2d5873,M.glass);
      face(f,x,y+2.13,1.467,w/7,.066,white);
    }
  }

  function wheel(m,r,n,cloth,full){
    const u=r/14;
    const P=(a,b,x,z)=>[u*(b*sin(a)+x*cos(a)),u*(b*cos(a)-x*sin(a)),u*z];
    const hub=P(0,0,0,2.88);
    m.rod([0,0,-1.3*u],hub,.68*u,.24*u,oak,M.wood,12,true);
    disk(m,0,0,-.39*u,1.08*u,.82*u,brass,12);
    disk(m,0,0,.35*u,.81*u,.39*u,navy,12);
    disk(m,0,0,2.67*u,.49*u,.35*u,gold,10);
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const tip=P(a,13.42,0,0),bore=full?.164*u:.237*u;
      m.rod(P(a,.79,0,0),P(a,14,0,0),bore*1.36,bore*.67,oak,M.wood,full?8:5,true);
      line(m,tip,P(b,13.42,0,0),(full?.05:.093)*u,rope,M.fabric,4);
      line(m,hub,tip,(full?.061:.106)*u,oak,M.fabric,4);
      if(!cloth)continue;
      if(full){
        line(m,P(a,7.53,0,.08),P(b,7.53,0,.08),.043*u,rope,M.fabric,4);
        for(const y of [2.41,7.47,12.88,13.43])
          line(m,P(a,y-.15,0,0),P(a,y+.14,0,0),.218*u,rope,M.fabric,6);
      }
      // A loaded luff, a hollow leech and a cambered, twisted face.
      // Width vanishes at the tack, whose short lashings remain visible.
      const clothPoint=(x,y)=>P(a,3.26+y*(9.64-1.07*x*x),
        .043+x*(.19+(full?3.06:4.69)*y-.46*sin(PI*y)),.07+y*(.44*sin(x*PI)-.82*x));
      const rows=full?[0,.13,.31,.52,.71,.882,.933,1]:[0,.86,1];
      const width=full?[0,.25,.5,.75,.93,1]:[0,.53,1];
      for(let j=1;j<rows.length;j++)for(let f=1;f<width.length;f++){
        const color=j===rows.length-1||full&&f===width.length-1?blue:
          full&&j===rows.length-2?0x83c6e1:i%3===0?0xffe6b9:white;
        m.quad(clothPoint(width[f-1],rows[j-1]),clothPoint(width[f],rows[j-1]),
          clothPoint(width[f],rows[j]),clothPoint(width[f-1],rows[j]),color,M.fabric);
      }
      line(m,clothPoint(1,1),P(b,12.73,0,0),.064*u,rope,M.fabric,4);
      line(m,clothPoint(1,1),tip,.06*u,oak,M.fabric,4);
    }
  }

  function windmill(m){
    m.turn([[0,2.73,navy],[.53,2.68,blue],[.63,2.51,cream],[5.01,2.17,white],
      [5.39,2.31,blue],[5.63,2.21,cream]],16,stucco);
    m.turn([[5.52,2.63,oak],[5.81,2.55,rope],[7.51,.19,brass]],16,M.wood,false);
    for(const s of both){
      const f=m.at(0,0,0,s>0?0:PI);
      arch(f,0,.08,2.77,.91,1.99,lime,navy,.17,.13,6);
      wheel(f.at(0,5.07,3.04),3.94,8,true,false);
    }
  }

  function thatch(m,q){
    // Woven cap in overlapping courses, with individual bundles that
    // oversail the lip. The collar and shear braces sit under the eaves.
    const bundle=(a,y,r)=>[r*cos(a),y,r*sin(a)];
    m.turn([[-.62,5.63,oak],[-.41,6.12,rope],[-.11,6.42,oak],[.18,6.5,bronze]],48,M.wood,false);
    for(let j=0;j<4;j++){
      const y=1.33*j,r=6.61-1.46*j;
      const c=[0xc78337,0xe29e45,0xc17a31,0xc79150][j];
      m.turn([[y-.12,r,oak],[y+.06,r+.05,c],[y+1.47,r-1.74,tint(c,1.18)]],48,M.wood,false);
    }
    m.turn([[5.22,.96,oak],[5.54,.7,rope],[6.02,.08,brass]],15,M.wood);
    for(let i=0;i<112;i++){
      const a=TAU*(i+q(-.22,.22))/112,y=q(-.36,-.091);
      const c=tint(0xcf8e48,q(.64,1.31));
      const p=bundle(a,y,6.68),u=bundle(a+.05,1.54,5.16),b=bundle(a+.04,3.24,3.37);
      m.rod(p,u,.112,.098,c,M.wood,4);
      m.rod(u,b,.096,.073,tint(c,1.06),M.wood,4);
      m.rod(b,bundle(a+.014,5.31,.91),.082,.054,c,M.wood,4);
      if(i%3===1)line(m,bundle(a,-.42,5.7),bundle(a,-.33,6.64),.099,oak,M.wood,5);
    }
  }

  function katoMyli(m,q,world){
    m.turn([[-.52,6.74,0xa18b69],[.36,6.71,0xccb58e],[1.42,6.59,cream],[1.64,6.28,white],
      [4.57,6.17,0xf6f2e8],[10.61,5.93,white],[15.34,5.72,cream],
      [16.36,5.66,white],[16.77,5.79,white]],48,stucco);
    m.turn([[.02,6.76,ochre],[.35,6.8,sand],[1.25,6.59,0xd7c3a3]],48,ashlar,false,false);
    const f=m.at(0,0,0,.12);
    arch(f,0,.27,6.8,2.39,4.23,cream,navy,.32,.28,14);
    for(let j=-4;j<=4;j++){
      const x=j*.229;
      face(f,x,1.72,6.836,.213,2.78,j%2?blue:0x15529b,M.wood);
    }
    for(const y of [.81,2.63])ledge(f,0,y,6.85,2.14,.159,.124,navy,M.wood);
    disk(f,-.74,1.57,6.97,.108,.104,brass,8);
    f.box(0,.138,6.89,3.79,.32,1.54,cream,ashlar);
    f.box(0,.28,6.74,3.44,.28,.99,white,ashlar);
    for(const a of [-2.27,-1.36,-.61,.64,1.73,2.59]){
      const b=m.at(0,0,0,a);
      window(b.at(0,11.06,5.97),blue);
      if(a>.7||a<-.7)window(b.at(0,4.19,6.28),navy);
      b.box(0,14.46,5.78,.44,.74,.12,ink,M.wood);
    }
    // A masonry stair curls around the unshadowed side of the mill.
    for(let i=0;i<30;i++){
      const b=m.at(0,0,0,.48+i*.057),h=.23*(i+1),z=7.21-.012*i;
      b.box(0,h*.5,z,.564,h,2.11,cream,ashlar);
      b.box(0,h+.054,z,.532,.108,2.29,white,stucco);
      b.box(0,h*.5+.52,z+1,.56,h+.85,.29,white,stucco);
      b.box(0,h+1.06,z+1,.55,.18,.38,white,stucco);
    }
    const a=m.at(0,0,0,2.08);
    arch(a,0,6.94,6.16,1.69,2.97,white,blue,.16,.21);
    thatch(m.at(0,16.81,0),q);
    m.rod([0,16.47,4],[0,16.47,8.48],.67,.51,oak,M.wood,15,true);
    disk(m,0,16.47,5.69,1.27,.83,bronze);
    disk(m,0,16.47,6.42,.97,.26,navy);
    const rotor=world.move(m.at(0,16.47,8.41),t=>[0,0,0,0,0,.19+.387*t+.056*sin(.69*t)]);
    wheel(rotor,13.87,12,true,true);
  }

  function dinghy(m,world){
    const b=world.move(m,t=>[.07*sin(t),.17,0,.038*sin(.83*t)],{length:6.9,beam:2.08,draft:.38});
    const edge=(u,y,c)=>Array.from({length:20},(_,i)=>{
      const a=i*TAU/20,z=cos(a),x=-sin(a)*(1-.18*z);
      return [u*x,y+.26*z*z+.14*z,3.47*u*z,c];
    });
    const deck=edge(.83,.64,rope);
    b.skin([edge(.55,-.56,navy),edge(.73,-.17,navy),edge(.91,.18,blue),
      edge(.97,.67,white),edge(1,.74,blue),edge(.98,.86,red),edge(.89,.81,oak),deck],M.paint);
    b.cap(deck,[0,.64,0,rope],M.wood);
    for(const z of [-1.57,-.41,1.13])b.box(0,.86,z,1.58,.084,.34,white,M.wood);
    for(const t of both){
      const p=[t*.63,.97,2.41];
      line(b,[t*.77,.94,-2],p,.053,oak);
      b.rod(p,[t*.53,1.06,2.81],.084,.13,rope,M.wood,5,true);
    }
    b.box(.02,1.13,-2.61,.61,.52,.74,navy,M.metal);
    b.box(.03,1.38,-2.61,.67,.15,.78,white,M.paint);
  }

  function alefkandra(m,q,world){
    const g=cape(m,q,world,19.82,13.43,3.98,true);
    katoMyli(g.at(-2.87,0,-3.47),q,world);
    // Retaining walls descend into the sea behind the projecting balconies.
    for(let i=0;i<2;i++){
      const b=m.at(i?12.96:7.18,0,i?8.31:9.11);
      b.box(0,-.17,0,5.84,4.27,5.33,0x9b8574,ashlar);
      b.box(0,1.71,0,5.88,.62,5.46,0xdac6a0,ashlar);
      b.box(0,1.61,3.04,5.83,.56,1.13,0xc3ac98,ashlar);
      for(const s of both)b.box(2.37*s,.44,3.14,.42,2.17,.54,0x978572,ashlar);
      venice(b.at(0,1.91,0),5.79,5.34,i?8.96:7.61,i?blue:red,!i,true);
      if(i)adult(b.at(.41,7.46,3.45),1.69,white,ink,1);
      const planter=b.at(-2.39,1.87,3.12);
      jar(planter,1.02,clay);
      flower(planter.at(0,1.12,0),k.stream(889+i),2.93);
      world.circle(b,2.77);
    }
    const villa=g.at(-13.04,0,-3.38,.16);
    venice(villa,6.21,6.17,8.48,sea,false,true);
    flower(villa.at(-2.69,0,3.14),q,4.28);
    ensign(villa.at(-.81,8.47,-1.23),4.21,3.61);
    const store=g.at(9.86,0,-1.76,-.07);
    venice(store,7.44,6.29,10.36,blue,true,true);
    flower(store.at(2.84,0,3.24),q,6.47);
    for(let j=0;j<16;j++){
      const h=4.02-.27*j,z=10.16+j*.388;
      m.box(-2.18,h/2-.49,z,4.69,h+1,.417,0xc0b8ad,ashlar);
      m.box(-2.18,h+.034,z+.017,4.72,.079,.454,white,stucco);
      for(const s of both){
        m.box(-2.18+2.52*s,h/2-.14,z,.42,h+1.67,.421,cream,stucco);
        m.box(-2.18+2.52*s,h+.72,z,.46,.12,.43,white,stucco);
      }
    }
    for(const s of both){
      for(let j=0;j<3;j++)
        pear(g.at(-2.14+s*(3.46+1.23*j),0,7.87-.67*j,q(-.59,.48)),q,q(.51,.91),j===1);
      for(let j=0;j<3;j++)adult(g.at(-2.05+s*(.89+.37*j),0,4.93+j*1.17,.92*s),q(1.59,1.84),[red,blue,white][j],ink,s);
    }
    pear(g.at(-11.21,0,3.46,.11),q,1.35,true);
    dinghy(m.at(-8.73,0,16.23,1.65),world);
  }

  function chapel(m,world){
    // Wind-worn stepped volumes and the high single bell opening of
    // Paraportiani. The bell pivots about the ends of its wooden yoke.
    const cellar=(x,z,w,d,h)=>{
      const b=m.at(x,0,z);
      b.box(0,h/2,0,w,h,d,white,stucco);
      b.box(0,h-.19,0,w+.18,.38,d+.19,cream,stucco);
      arch(b,0,.13,d*.5+.086,1.47,2.94,cream,navy,.17,.19,7);
      return b;
    };
    cellar(-.4,-1.11,9.17,7.31,5.56);
    cellar(-4.13,.37,5.42,6.73,4.34);
    const b=cellar(4.12,-.08,4.29,6.51,5.41);
    b.at(0,4.33,0).turn([[0,2.21,cream],[1.44,2.12,white],[2.43,1.62,white],
      [3.29,.49,white]],16,stucco);
    const c=m.at(.26,5.53,-1.03);
    c.turn([[-.16,3.26,cream],[3.16,2.95,white],[3.43,3.09,cream],[3.74,2.94,white],
      [4.57,2.77,white],[5.3,2.32,white],[5.9,1.63,white],[6.36,.41,white]],20,stucco);
    around(c,6,f=>arch(f,0,.68,3.21,.71,1.89,cream,navy,.12,.19,6));
    c.box(0,7.24,0,.15,1.93,.17,blue,M.paint);
    c.box(0,7.65,0,1.27,.17,.16,blue,M.paint);
    const f=m.at(-4.73,4.24,2.52);
    for(const t of both)f.box(1.24*t,1.53,0,.62,3.21,1.02,white,stucco);
    for(let j=0;j<12;j++){
      const p=(u,r,z)=>[r*cos(u*PI/12),3.12+r*sin(u*PI/12),z];
      for(const s of both)f.quad(p(j,.93,s*.51),p(j,1.55,s*.51),
        p(j+1,1.55,s*.51),p(j+1,.93,s*.51),white,stucco);
      for(const r of [.93,1.55])f.quad(p(j,r,-.51),p(j,r,.51),p(j+1,r,.51),p(j+1,r,-.51),cream,stucco);
    }
    line(f,[-1.24,2.91,0],[1.24,2.91,0],.115,oak);
    const bell=world.move(f.at(0,2.91,0),t=>[0,0,0,0,.48*sin(2.21*t)*(.69+.26*cos(.53*t))]);
    bell.turn([[-1.76,.11,bronze],[-1.47,.16,ink],[-1.34,.73,brass],[-1.18,.68,bronze],
      [-.69,.44,brass],[-.32,.37,gold],[-.21,.21,bronze],[0,.12,ink]],12,M.metal);
  }

  function bareMill(m,world,h,speed){
    m.turn([[-.24,3.81,sand],[.79,3.76,lime],[1.14,3.63,white],[h,3.29,white]],24,stucco);
    m.turn([[h,3.66,oak],[h+.39,3.61,rope],[h+3.68,.22,0xc57f34]],22,M.wood,false);
    around(m,27,f=>f.rod([0,h-.11,3.63],[0,h+3.67,.24],.079,.042,0xd9a660,M.wood,4));
    arch(m,0,.04,3.78,1.26,2.81,white,navy,.17,.18,7);
    face(m,0,h*.57,3.58,.71,1.17,blue);
    line(m,[0,h-.39,3.14],[0,h-.39,4.41],.41,oak);
    wheel(world.move(m.at(0,h-.39,4.27),t=>[0,0,0,0,0,speed*t]),6.37,12,false,false);
  }

  function mykonosShore(m,q,i,world){
    const g=cape(m,q,world,14.31,[10.7,11,9.73,9.44,8.73][i],[3.47,2.36,2.98,2.61,1.49][i],true);
    if(i===0){
      chapel(g,world);
      pear(g.at(-7.23,0,3.62),q,.84);
      pear(g.at(6.11,0,4.27),q,.96);
      adult(g.at(-1.11,0,3.44),1.72,red);
    }else if(i===1){
      bareMill(g.at(-5.3,0,-2.36,-.19),world,9.13,.172);
      bareMill(g.at(5.33,0,.84,-.19),world,8.64,.211);
      pear(g.at(0,0,3.7),q,.92,true);
    }else if(i===2){
      venice(g.at(-3.78,0,-1.81),7.51,5.71,9.02,blue,true,true);
      venice(g.at(3.43,0,-1.21),6.87,6.14,7.41,red,false,true);
      flower(g.at(-6.17,0,1.41),q,4.46);
      pear(g.at(6.97,0,4.04),q,.83);
      ensign(g.at(-2.38,8.98,-1.69),3.97,3.28);
    }else if(i===3){
      // A dry stone enclosure, with a large, flowering clump of opuntia.
      for(let j=-4;j<=4;j++){
        const a=g.at(2.41*j,0,-1.51+.132*j*j,q(-.17,.17));
        a.box(0,1.11,0,2.63,2.39,1.16,0xac8571,rubble);
        for(let l=-1;l<=1;l++)a.box(l*.81,2.24,0,.77,q(.27,.65),1.29,lime,rubble);
      }
      for(let j=-2;j<=2;j++)
        pear(g.at(3.65*j,0,2.67+.78*cos(3*j),q(-.62,.76)),q,1.34+.42*cos(2.86*j),!j);
      cypress(g.at(-3.46,0,-3.77),10.32);
      cypress(g.at(-5.86,0,-3.23),8.43);
      for(let j=0;j<3;j++)jar(g.at(1.23*j,0,5.48+.38*j),q(.74,1.22),clay);
    }else{
      // Pelicans by the boats and the net-drying frame.
      dinghy(m.at(-1.54,0,11.58,1.34),world);
      for(let j=0;j<15;j++)
        g.box(-1.81,.092,4.17+j*.359,4.37,.19,.337,tint(oak,q(.81,1.31)),M.wood);
      for(const t of both){
        for(const z of [5.56,8.94])g.rod([-1.81+1.97*t,-3.1,z],[-1.81+1.97*t,.56,z],
          .16,.14,oak,M.wood,7,true);
        pelican(g.at(-1.73+.83*t,.189,7.36+t*.67,.91*t),t>0?.27:.22);
        line(g,[t*4.74,0,0],[t*4.74,6.66,0],.158,oak);
      }
      line(g,[-5,6.32,0],[5,6.32,0],.128,oak);
      const knot=(u,v)=>[u*8.46-4.23,6.32-v*4.17-.66*sin(u*PI)*v,.27*sin(u*6+v)];
      for(let j=0;j<=15;j++)
        line(g,knot(j/15,0),knot(j/15,1),.033,0x345962,M.fabric,4);
      for(let j=1;j<=7;j++)for(let z=0;z<4;z++)
        line(g,knot(z/4,j/7),knot((z+1)/4,j/7),.033,0x415e64,M.fabric,4);
      pear(g.at(7.21,0,1.16),q,1.31);
      adult(g.at(-4.27,0,1.01),1.82,blue);
    }
  }

  atlas.add("mykonos",{main:alefkandra,shore:mykonosShore,emblem:m=>pelican(m),barrier:windmill,
    view:{distance:66,x:1.1,angle:-.52}});
})();
