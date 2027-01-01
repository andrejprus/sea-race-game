(() => {
  "use strict";
  const {M,TAU,tint,mix,stream,shore}=SeaRace.sceneryKit;
  const {atlas,arch,face,ledge,windowBay,hip,elm,crown,adult,relief,stucco,ashlar,tile,rubble,turf}=shore;
  const both=[-1,1],quarter=TAU/4,cream=0xfff0ce,iron=0x25383f,shale=0x485155,brass=0xfcc164;
  const ivory=0xf6f1dc,snow=0xfff9ed,clay=0xab492b,bark=0x65402a,red=0xe82b21,glass=0x173347;

  // Shift the shoulders of the moraine independently of the waterline.
  // The roof is planar only inside the building footprint. Separate seams
  // mark the wet rock, pale limestone beds and overhanging turf.
  function bank(m,q,world,w,d,h,bend,cap=.73){
    const n=w>15?44:28,phase=q(0,TAU);
    const rim=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      const r=q(.901,.951)+.045*Math.sin(3*a+phase)+.023*Math.cos(5*a);
      return [Math.cos(a),Math.sin(a),r,q(-.076,.071),q(.79,1.12)];
    });
    const row=(y,s,c,j=1)=>rim.map(([x,z,r,e,t])=>{
      const f=s+(r-.926)*j;
      return [w*f*x+bend*(1-s)*z,(y<0?y:h*y)+e*h*j*.49,
        d*f*z+bend*x*x*s,tint(c,t)];
    });
    const edge=row(.045,.923,0x53523d),top=row(1,cap,0x86a141,0);
    const cliff=row(h>4?.831:.71,cap+.071,0x909470,.71);
    m.skin([row(-3.31,.91,0x354643),edge,row(.24,.91,0x766e5a),
      row(.61,cap+.118,0xad9a7f,.73),cliff],rubble,false);
    m.skin([cliff,row(.947,cap+.039,0x526c31,.38),top],turf);
    m.cap(top,[0,h,0,0x8caa4a],turf);
    if(world){
      for(let i=0;i<n;i+=3){
        const [x,,z]=edge[i],r=Math.min(w,d)*.31;
        const f=1-r/Math.hypot(x,z);
        world.circle(m.at(x*f,0,z*f),r);
      }
    }
    for(let i=1;i<n;i+=4){
      const [x,,z]=edge[i],s=q(.53,1.22),rise=q(.19,.62)*h;
      m.at(x*.954,0,z*.954,i).turn([[-1,s*.84,0x413b30],[rise*.45,s,0x857867,0,0,.79],
        [rise,s*.52,0xb2ac92,.14,0,.76]],5,rubble,false);
    }
    if(h>4||w<14.1)undergrowth(m,stream(41357*w|0),rim,w,d,h,bend,cap);
    return m.at(0,h,0);
  }

  function undergrowth(m,q,ring,w,d,h,bend,cap){
    // Outcrops continue down to the wet ledge. Tufts hang over the rim,
    // leaving a gap for the steps and for arriving boats.
    for(let i=0;i<ring.length;i+=2){
      const [x,z,r]=ring[i];
      if(Math.abs(x)<.33&&z>0)continue;
      const f=cap+.039+(r-.926)*.38;
      const a=m.at(w*f*x+bend*(1-f)*z,h*.911,d*f*z+bend*x*x*f,Math.atan2(x,z));
      const width=q(.684,1.43);
      if(h>4){
        const c=tint(0x897864,q(.83,1.24));
        a.turn([[-h*.971,width*.6,0x433d33,0,1.122],[-h*.74,width,c,.08,1.18],
          [-h*.286,width*.89,tint(c,.93),.11,.857],[-.068*h,width*.71,tint(c,1.27),-.13,.27]],
          6,rubble,false);
      }
      const green=tint(0x55872e,q(.68,1.32));
      crown(a,q,.02,h*.033,.065,width*.769,q(.63,1.16),green,5);
      if(h>4&&i%4){
        const len=q(.27,.53)*h;
        a.turn([[-len,.071,0x354b1f,.122,1.59],[-len*.44,.558,green,.31,1.046],
          [-.14,.656,green,.12,.634],[.34,.321,tint(green,1.22),0,.273]],5,50);
      }
      for(let j=0;j<5;j++){
        const x=q(-.73,.73),y=q(.384,1.186),z=q(.11,.658);
        const c=q()<.18?0xffce68:0x9bba44;
        a.tri([x-.132,-.163,z],[x+.19,-.11,z],[x+.06,y,z+.314],c,50);
      }
    }
  }

  function grove(m,q,h,r=1.42){
    const c=tint(0x36592d,q(.83,1.14));
    m.rod([0,-1.7,0],[.12,h*.58,0],h*.024,h*.014,bark,M.wood,6);
    crown(m,q,.09,h*.55,0,r,h*.443,c,7);
    crown(m,q,.18,h*.79,-.08,r*.69,h*.26,tint(c,1.11),6);
  }

  function palm(m,q,h){
    const lean=q(-.54,.56),r=h*.027,a=m.at(lean,h,0),b=h*.125;
    m.turn([[-.62,r*1.52,0x563925],[.41,r*1.1,0x956847],
      [h*.64,r*.8,0x735033,lean*.41],[h-.66,r*.95,0xb8895b,lean*.91],
      [h-.19,r*1.45,0x6d4627,lean],[h+.26,r,0x556030,lean]],7,M.wood,false);
    for(let i=0;i<18;i++){
      const f=a.at(0,0,0,i*2.39996),u=i/17;
      const span=b*q(.94,1.38),y=b*(u*1.59-.49),z=(1.33-.58*u)*b;
      const c=tint(mix(0x427526,0x85ab30,u),q(.83,1.23));
      f.rod([0,0,0],[0,y,z],.081,.047,tint(c,.86),M.leaf,4);
      const root=[0,y,z];
      for(let j=-4;j<=4;j++){
        const s=j*.214,w=span*Math.cos(s),tx=span*Math.sin(s);
        const dy=w*(u*1.45-.88)-.14*span,dz=w*(1-.41*u);
        const mid=[tx*.63,y+dy*.49+.17*b,z+dz*.66];
        const tip=[tx,y+dy+q(-.12,.1)*b,z+dz];
        for(const sign of both){
          const side=[mid[0]+sign*.116*span,mid[1]-.082*b,mid[2]+sign*s*-.09*b];
          f.tri(root,side,mid,sign>0?c:tint(c,.79),50);
          f.tri(mid,side,tip,sign>0?tint(c,1.17):c,50);
        }
      }
    }
  }

  function flowers(m,q,w,c){
    m.box(0,.23,0,w,.46,.88,0xbb6848,ashlar);
    m.box(0,.43,0,w+.12,.14,.95,cream,ashlar);
    for(let i=0;i<w*2;i++){
      const x=-w*.5+.25+.5*i;
      m.at(x,.46,0).turn([[0,.27,0x425931],[.25,.42,0x53813a],[q(.47,.81),.24,tint(c,q(.77,1.14)),0,.09]],5,50);
    }
  }

  function rail(m,w,h,c=iron){
    const n=Math.ceil(w/1.29);
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,h*.5,0,.081,h,.081,c,M.metal);
    for(const y of [.39,1])m.box(0,y*h,0,w+.09,.08,.096,c,M.metal);
  }

  function clock(m,r,light){
    const rim=light?0x764d2f:brass,dial=light?0xfff0d7:0x183337;
    const hand=light?iron:brass;
    m.rod([0,0,-.076],[0,0,.12],r*1.13,r*1.08,rim,M.paint,24,true);
    m.rod([0,0,.113],[0,0,.162],r,r,dial,M.paint,24,true);
    for(let i=0;i<12;i++){
      const a=i*TAU/12,x=Math.sin(a)*r,y=Math.cos(a)*r,j=i%3?.81:.72;
      m.rod([x*j,y*j,.184],[x*.944,y*.944,.184],.048*r,.048*r,hand,M.paint,4);
    }
    for(const [x,y] of [[-.48,.26],[.32,.69]])
      m.rod([-x*r*.24,-y*r*.24,.21],[x*r,y*r,.21],.092*r,.066*r,hand,M.paint,5);
    m.rod([0,0,.2],[0,0,.27],.11*r,.11*r,rim,M.metal,8,true);
  }

  // Ticino. The two chassis share a single cable coordinate. Passenger
  // decks step up in three level bays above the sloping rail and sill.
  const grade=.56,zero=11.46;
  function slope(m,x0,x1,y,z,w,h,c,mat=M.metal,g=grade){
    const row=x=>[[x,g*x+y,z-w/2,c],[x,g*x+y,z+w/2,c],
      [x,g*x+y+h,z+w/2,c],[x,g*x+y+h,z-w/2,c]];
    const a=row(x0),b=row(x1);
    m.skin([a,b],mat,false);
    m.quad(...a,c,mat);
    m.quad(...b.slice().reverse(),c,mat);
  }

  function carriage(m,c,full){
    slope(m,-3.38,3.38,.49,0,3.18,.74,c,M.paint);
    slope(m,-3.24,3.24,.29,0,2.4,.33,iron);
    for(const s of both){
      const z=1.61*s;
      slope(m,-3.39,3.39,.77,z,.089,.147,cream,M.paint);
      for(const x of [-2.49,2.49]){
        const y=x*grade+.368;
        m.rod([x,y,s*.79],[x,y,s*1.09],.32,.32,iron,M.metal,10,true);
        m.rod([x,y,s*1.08],[x,y,s*1.12],.154,.154,0xbdb7a1,M.metal,8,true);
      }
    }
    for(const i of [-1,0,1]){
      const x=2.24*i,y=grade*x;
      m.box(x,y+2.01,0,2.24,2.72,3.19,c,M.paint);
      m.box(x,y+3.46,0,2.36,.21,3.46,cream,M.paint);
      m.box(x,y+3.59,0,2.22,.083,3.23,shale,M.metal);
      for(const s of both){
        const f=m.at(x,y,s*1.601,s<0?TAU/2:0);
        ledge(f,0,2.43,0,1.962,1.58,.032,iron,M.metal);
        face(f,0,2.43,.04,1.81,1.43,glass,M.glass);
        face(f,0,2.91,.068,1.8,.075,0xbacdc9);
        if(!i){
          face(f,0,2.06,.08,.082,2.32,cream);
          for(const j of both)face(f,j*.893,1.2,.069,.061,.82,iron);
        }
        if(full&&i){
          const j=i*s;
          f.tri([-.89*j,3.11,.062],[-.27*j,3.11,.062],[.56*j,1.76,.062],0x508292,M.glass);
          f.box(-j*.87,1.21,.074,.042,.39,.057,cream,M.metal);
        }
      }
    }
    for(const s of both){
      const f=m.at(3.37*s,grade*2.24*s,0,quarter*s);
      ledge(f,0,2.38,0,2.97,1.66,.08,iron);
      for(const j of both){
        face(f,.724*j,2.39,.091,1.344,1.46,glass,M.glass);
        f.rod([1.13*j,1.12,.008],[1.13*j,1.12,.11],.178,.154,s<0?0xffe786:red,M.light,8,true);
      }
      f.box(0,.64,.087,2.93,.19,.3,iron,M.metal);
    }
  }

  function swiss(m,h,w){
    m.rod([0,-.2,0],[0,h+.25,0],.089,.046,shale,M.metal,7,true);
    const at=(i,j)=>[i*w/7,h-j*w/7-.048*i+.109*Math.sin(i),w*.021*i*Math.sin(i*1.25+j*.084)];
    for(let j=0;j<7;j++)for(let i=0;i<7;i++){
      const cross=i===3&&j>0&&j<6||j===3&&i>0&&i<6;
      m.quad(at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j),cross?snow:red,M.flag);
    }
  }

  function villa(m,q,w,d,n,c,balcony=false){
    const h=3.23*n+.54,z=d*.5;
    m.box(0,h*.5-.34,0,w,h+.68,d,c,stucco);
    m.box(0,.25,0,w+.22,.54,d+.22,0xc0ad8e,ashlar);
    m.box(0,h-.23,0,w+.51,.46,d+.51,cream);
    m.box(0,h-.013,0,w+.82,.146,d+.82,bark,M.wood);
    hip(m,0,h+.06,0,w+.98,d+.98,d*.266,w*.204,clay);
    m.box(-w*.26,h+d*.211,0,.8,2.12,.91,0xd18c66,stucco);
    m.box(-w*.26,h+d*.211+1.12,0,.97,.18,1.14,clay,tile);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*quarter),depth=(j%2?w*.5:z)+.03;
      const span=j%2?d:w,bays=span>12?5:3;
      for(const s of both)ledge(f,(span*.5-.21)*s,h*.5,depth,.36,h-.62,.055,cream,stucco);
      for(let i=0;i<n;i++){
        const y=i*3.23+1.965;
        if(i)ledge(f,0,y-1.6,depth,span,.177,.081,cream);
        for(let l=0;l<bays;l++){
          const x=((l+.5)/bays-.5)*(span-.7);
          const pane=q()<.21?0x698589:glass;
          if(!j&&!i&&l===Math.floor(bays/2)){
            arch(f,x,.16,depth+.025,1.66,2.9,cream,0x44332a,.2,.17,7);
            face(f,x,1.21,depth+.073,.057,2.13,brass);
            f.box(x,.12,depth+.43,2.32,.24,.92,cream,ashlar);
          }else{
            windowBay(f,x,y,depth+.012,1.018,1.826,cream,pane,j===0);
            if(!j||j!==2&&span>=7)for(const s of both){
              const u=x+s*.732;
              if(j)face(f,u,y,depth+.086,.376,1.88,0x33594e,M.wood);
              else{
                ledge(f,u,y,depth,.376,1.88,.123,0x33594e,M.wood);
                for(const k of both)face(f,u,y+k*.681,depth+.134,.36,.076,0x607a63,M.wood);
              }
            }
          }
        }
        if(!j&&i&&balcony){
          const deck=f.at(0,y-1.15,depth+1);
          deck.box(0,-.108,-.49,w*.78,.216,1.19,cream,stucco);
          rail(deck,w*.743,.955);
          for(const s of both)rail(deck.at(s*w*.371,0,-.528,quarter),1.04,.955);
        }
      }
    }
  }

  // A true through-arch. Both intrados and spandrels are visible obliquely
  // between the terrace and the mountain station.
  function viaduct(m){
    for(let i=0;i<5;i++){
      const x=-11.2+5.6*i,y=zero+grade*x-3.59;
      const a=m.at(x,0,4.35),r=2.22;
      const p=(u,v,s)=>[u,v,s*3.56];
      const top=u=>y+2.73+grade*u;
      for(const s of both){
        a.box(s*2.51,(y+1.1)/2,0,.58,y-.9,7.12,0xb39578,ashlar);
        a.box(s*2.47,y-.128,0,.69,.235,7.32,cream,ashlar);
        for(const t of both){
          a.quad(p(s*r,y,t),p(s*2.8,y,t),p(s*2.8,top(s*2.8),t),p(s*r,top(s*r),t),0xb39578,ashlar);
        }
        a.quad(p(2.8*s,y,-1),p(2.8*s,top(s*2.8),-1),p(2.8*s,top(s*2.8),1),p(2.8*s,y,1),0xbc9e86,ashlar);
      }
      const cut=(j,s,R)=>p(Math.cos(j*TAU/24)*R,y+Math.sin(j*TAU/24)*R,s);
      for(let j=0;j<12;j++){
        a.quad(cut(j,-1,r),cut(j,1,r),cut(j+1,1,r),cut(j+1,-1,r),0x6d543f,ashlar);
        for(const s of both){
          const l=cut(j,s,r),u=cut(j+1,s,r);
          a.quad(l,u,p(u[0],top(u[0]),s),p(l[0],top(l[0]),s),0xb39578,ashlar);
          const f=s*1.034;
          a.quad(cut(j,f,r),cut(j+1,f,r),cut(j+1,f,2.52),cut(j,f,2.52),j%2?cream:0xdbc39f,ashlar);
          a.quad(cut(j,s,r),cut(j+1,s,r),cut(j+1,f,r),cut(j,f,r),0x947a5e,ashlar);
        }
      }
    }
    const a=m.at(0,zero,4.35);
    slope(a,-15,15,-.93,0,7.43,.4,0xe6cfac,ashlar);
    slope(a,-15.08,15.08,-.53,0,7.18,.193,shale);
    for(let j=-21;j<=21;j++)a.box(j*.686,j*.686*grade-.266,0,.224,.17,6.42,bark,M.wood);
    for(const s of both){
      for(const t of both)slope(a,-14.92,14.92,-.184,1.84*s+.94*t,.14,.184,0x898c8b);
      slope(a,-14.9,14.9,-.15,1.84*s,.086,.086,iron);
      for(let j=-10;j<=10;j++){
        const x=j*1.43;
        a.box(x,x*grade+.101,3.58*s,.088,1.29,.078,iron,M.metal);
      }
      slope(a,-14.36,14.36,.69,3.58*s,.076,.085,iron);
    }
  }

  function station(m,upper){
    const sill=upper?19.68:3.29,eaves=upper?24.48:10.26,side=upper?1:-1;
    const c=upper?0xefaa55:0xeb9371;
    m.box(side*1.82,sill*.5,0,2.77,sill,8.48,0xb2997e,ashlar);
    m.box(side*1.82,sill-.122,0,3.05,.26,8.82,cream,ashlar);
    m.box(side*2.39,(sill+eaves)/2,0,1.9,eaves-sill,8.11,c,stucco);
    for(const s of both){
      const f=m.at(0,0,s*4.05,s<0?TAU/2:0);
      for(const x of [-2.32,0,2.32]){
        const floor=x*grade+zero+14.6*grade*side;
        const y=x===0?sill:floor;
        m.box(x,y*.5,4.07*s,.48,y,.48,0xb2997e,ashlar);
        m.box(x,(y+eaves)/2,4.07*s,.296,eaves-y,.296,0x523b2b,M.wood);
        for(const t of both){
          m.rod([x,eaves-.84,4.07*s],[x+t*.78,eaves-.12,4.07*s],.108,.118,bark,M.wood,5);
        }
      }
      f.tri([-3.34,eaves,0],[3.34,eaves,0],[0,eaves+2.66,0],c,stucco);
      for(const t of both)f.rod([t*3.58,eaves-.13,.15],[0,eaves+2.71,.15],.15,.16,cream,M.paint,5);
      clock(f.at(0,eaves+.95,.024),.68,true);
      windowBay(f,2.34*side*s,sill+2.27,.032,.968,1.67,cream,glass);
      if(upper){
        for(let i=0;i<5;i++)windowBay(f,1.74*side*s,3.87+i*3.047,.226,1.19,1.72,cream,glass);
      }
    }
    const rear=m.at(3.35*side,0,0,quarter*side);
    for(let i=-1;i<=1;i++){
      arch(rear,i*2.51,sill+.16,0,1.42,3.13,cream,glass,.17,.165,7);
      if(upper)for(let j=0;j<5;j++)windowBay(rear,i*2.51,3.87+j*3.047,-.126,1.07,1.63,cream,glass);
    }
    m.box(0,eaves-.13,0,6.99,.29,9.23,cream,M.wood);
    for(const s of both){
      slope(m,s>0?0:-3.71,s>0?3.71:0,eaves+2.73,0,9.53,.174,clay,tile,-s*.762);
      m.box(s*3.68,eaves-.063,0,.146,.258,9.63,0x59432d,M.wood);
    }
    m.box(0,eaves+2.92,0,.213,.13,9.63,0xc86a41,tile);
    // Narrow waiting terrace along the outer wall, stepped to the doors.
    // Its diagonal braces bear against the masonry below the carriage.
    if(upper){
      for(let j=0;j<14;j++){
        const x=-3.234+j*.381,y=zero+grade*(14.6+x)+.65;
        m.box(x,y-.171,4.87,.384,.342,1.687,0xbc996f,M.wood);
        m.box(x,y-.017,5.673,.384,.218,.088,cream,M.paint);
        m.box(x,y+.474,5.67,.054,1.058,.061,iron,M.metal);
      }
      for(const x of [-2.32,0,2.32]){
        const y=zero+grade*(14.6+x);
        m.rod([x,y-1.773,4.077],[x,y+.341,5.588],.114,.114,shale,M.metal,6);
      }
      slope(m,-3.39,1.9,sill+1.558,5.67,.093,.083,iron);
      slope(m,-3.4,1.99,sill+.185,5.66,.139,.176,bark,M.wood);
    }
    if(upper)swiss(m.at(-.15,eaves+2.89,0),4.96,2.98);
  }

  function lamp(m){
    m.turn([[0,.163,iron],[.31,.119,iron],[.39,.073,0xc5ac78],
      [1.71,.053,iron],[1.84,.174,iron],[1.92,.183,iron]],8,M.metal);
    m.turn([[1.91,.156,0xfddd8a],[2.233,.23,0xfffae1]],6,M.light);
    m.turn([[2.228,.283,iron],[2.341,.149,iron],[2.483,.031,0xaf9961]],6,M.metal,false);
    for(let i=0;i<6;i++)m.at(0,0,0,i*TAU/6).rod([.15,1.91,0],[.23,2.24,0],.021,.025,iron,M.metal,4);
  }

  function lugano(m,q,world){
    const a=bank(m,q,world,20.56,17.42,1.83,-1.34,.772);
    const hill=bank(a.at(8.81,0,-6.84),q,null,10.26,7.44,14.61,-.3,.591);
    const west=bank(a.at(-5.41,0,-7.3),q,null,11.06,8.27,5.67,1.1,.617);
    hill.box(.2,-1.23,-.16,9.23,2.4,6.94,0x9c8b73,ashlar);
    west.box(.09,-1.69,.06,15.872,3.32,7.93,0xa0886c,ashlar);
    villa(hill.at(.17,0,-.17,-.14),q,8.15,5.95,2,0xffd77b,true);
    villa(west.at(-2.87,0,-.25,.04),q,8.01,6.34,3,0xe68c62);
    villa(west.at(4.62,-.51,1.09,-.15),q,6.36,5.1,2,0xffd897);
    for(const [x,z,y,h] of [[-15,-4,4,10],[-13,-7,4.4,11],[-3.97,-3,6,9],[3.11,-4.02,9,13],
      [3.58,-7.77,14.28,12],[13.93,-6.57,15.8,11],[15.06,-4.66,9,13],[15.9,-6.1,5,10],
      [-1,-11,6,12],[-12.57,-1,1.84,10]]){
      grove(m.at(x,y,z),q,h,1.15);
    }
    viaduct(m);
    for(const s of both){
      station(m.at(s*14.6,0,4.35),s===1);
      const car=world.move(m.at(0,zero,4.35+s*1.84),t=>{
        const x=s*10.91*Math.sin(t*.437-1.024);
        return [x,grade*x,0];
      });
      carriage(car,s===1?red:0xffae12,true);
    }
    // A lower lake walk curves across the foot of the arches.
    a.box(0,-.28,11.37,22,.594,3.68,0xc9bd9f,ashlar);
    a.box(0,-1.88,12.42,21.64,3.53,1.31,0x837861,ashlar);
    a.box(0,-1.15,13.07,21.72,.34,.2,0x57534a,ashlar);
    for(const s of both){
      rail(a.at(s*7.54,.02,13.09),6.32,1.06);
      lamp(a.at(s*4.137,.021,12.489));
      flowers(a.at(7.86*s,.02,12.4),q,4.71,s===1?0xff7350:0xea3488);
      palm(a.at(11.57*s,0,9.33),q,s>0?10.43:7.6);
      palm(a.at(14.78*s,-.6,8.95),q,s>0?12.17:8.83);
      for(let j=0;j<3;j++)adult(a.at(s*(4.72+j*1.64),.02,10.73,q(-.93,.75)),q(1.46,1.85),
        [0x318eac,snow,0xba3d26][j],shale,j-1);
    }
    const plaque=a.at(6.26,3.57,8.544);
    for(const s of both){
      plaque.box(s*2.8,-1.838,-.22,.217,3.67,.224,iron,M.metal);
      plaque.box(s*2.8,-3.43,-.22,.416,.45,.48,cream,ashlar);
    }
    plaque.box(0,0,0,8.68,1.86,.36,0x174042,M.paint);
    for(const s of both)plaque.box(0,s*.899,.192,8.68,.083,.061,brass,M.metal);
    relief(plaque.at(.13,-.55,.185),"LUGANO",1.14,cream);
    for(let i=0;i<7;i++)m.box(0,1.68-i*.241,13.34+i*.411,4.49,.292,.485,0xe2dac3,ashlar);
    for(const x of [-1.76,1.76])m.rod([x,1.72,13.12],[x,.06,16.02],.089,.09,shale,M.metal,6);
    for(let i=0;i<12;i++){
      const x=q(-8.3,9.6),z=q(-.44,.37);
      elm(a.at(x,0,z),q,q(3.11,5.59),q(.94,1.46),q()<.38?0x729539:0x42762a,0);
    }
  }

  function pavilion(m){
    for(const s of both){
      m.box(4.02*s,1.83,0,.944,3.66,1.12,0xcfbe9e,ashlar);
      m.box(4.02*s,3.72,0,1.17,.23,1.36,ivory);
      m.at(s*4.02,3.89,0).turn([[0,.19,ivory],[.31,.397,cream],[.611,.16,snow]],8,M.rock);
      for(let j=0;j<=10;j++){
        const x=s*(.06+j*.34),y=3.63-.999*Math.sin(j*.291);
        m.box(x,y*.5,0,.064,y,.076,iron,M.metal);
        m.rod([x,y,.011],[x,y+.225,.011],.094,.009,brass,M.metal,5,true);
        if(j>0)m.rod([x,y,0],[x-.34*s,3.63-.999*Math.sin((j-1)*.291),0],.065,.065,iron,M.metal,5);
      }
    }
    for(const y of [.23,.89,2.29])m.box(0,y,-.021,7.82,.122,.115,iron,M.metal);
    for(let i=-4;i<=4;i++)for(let j=0;j<9;j++){
      const p=u=>[i*.749+.292*Math.cos(TAU*u/9),1.53+.48*Math.sin(TAU*u/9),.076];
      m.rod(p(j),p(j+1),.038,.038,iron,M.metal,4);
    }
  }

  function parasol(m,c){
    m.rod([0,0,0],[0,3.09,0],.062,.062,cream,M.wood);
    const point=(i,r,h)=>[r*Math.cos(i*TAU/12),h,r*Math.sin(i*TAU/12)];
    for(let i=0;i<12;i++){
      const a=i%2?c:ivory;
      m.tri(point(i+1,2,2.41),point(i,2,2.41),[0,3.21,0],a,M.fabric);
      m.quad(point(i,2,2.19),point(i+1,2,2.19),point(i+1,2,2.41),point(i,2,2.41),a,M.fabric);
    }
    m.turn([[.91,1.06,bark],[1,1.06,0xc38755]],12,M.wood);
    for(const s of both)m.box(1.32*s,.29,0,.31,.58,.91,bark,M.wood);
  }

  function luganoShore(m,q,i,world){
    if(i===0){
      const a=bank(m,q,world,14.33,12.2,1.34,.98);
      villa(a.at(0,0,-.82),q,13,9.88,3,0xeb966f);
      const f=a.at(0,11.63,-.82);
      f.turn([[-1.6,2.13,0xe59a71],[2.44,2.13,0xf5bd92],[2.57,2.31,cream],
        [2.77,2.31,clay],[3.33,1.02,clay]],8,stucco,false,true,TAU/16);
      for(let j=0;j<8;j++)windowBay(f.at(0,0,0,j*TAU/8),0,1.58,1.983,.72,1.19,cream,glass,false);
      f.turn([[3.27,.78,cream],[4.13,.78,cream],[4.22,.91,clay],[4.61,.12,clay]],12,stucco);
      for(const s of both)palm(a.at(8.37*s,0,2.18),q,9+s*1.38);
      flowers(a.at(.26,0,6.77),q,7.52,0xff5285);
    }else if(i===1){
      const a=bank(m.at(0,0,-.68),q,world,14.38,11.32,1.19,-1.11);
      pavilion(a.at(0,0,5.2));
      a.box(0,-.38,8.27,7.41,.84,3.18,cream,ashlar);
      for(let j=0;j<6;j++)a.box(0,-.11-j*.237,10.08+j*.514,6.97,.276,.561,0xbbac92,ashlar);
      for(const s of both){
        palm(a.at(6.88*s,0,3.96),q,10.56+1.07*s);
        flowers(a.at(s*6.37,0,5.6),q,3.38,0xe04a64);
        elm(a.at(5.4*s,0,-2.62),q,11.19+s*2.32,3.11,0x3e7732,1);
        adult(a.at(s*1.07,.03,8.44,-s*.49),1.73,s===1?red:ivory);
      }
    }else if(i===2){
      const a=bank(m.at(0,0,-3.08),q,world,13.8,9.7,1.45,.31);
      const f=a.at(-1.32,0,-.1);
      f.box(0,2.53,0,11.48,5.23,6.56,0xe5cc92,stucco);
      hip(f,0,5.15,0,12.33,7.44,2.83,1.13,clay);
      for(const x of [-3.61,0,3.61]){
        arch(f,x,.09,3.304,2.86,4.31,cream,0x29544b,.24,.22,8);
        for(let j=-4;j<=4;j++)face(f,x+j*.296,1.64,3.334,.056,3.08,0x618476,M.wood);
      }
      palm(a.at(6.51,0,1.34),q,11.17);
      palm(a.at(-9.02,0,-.57),q,8.15);
      a.box(-.68,-1.31,7.02,14.6,1.71,2.38,0x958870,ashlar);
      rail(a.at(-.53,-.44,8.11),13.3,.74);
      const boat=world.move(m.at(0,0,8.26,quarter-.13),t=>[.07*Math.sin(t),0,0,.036*Math.cos(t*.74)],
        {length:8.6,beam:2.41,draft:.54});
      boat.turn([[-.65,.43,iron,0,0,7.5],[.31,1.14,glass,0,0,3.74],[.63,1.274,ivory,0,0,3.56],
        [.694,1.301,0x235381,0,0,3.54],[.78,1.253,0xce9159,0,0,3.66]],16,M.paint);
      boat.turn([[.736,1.025,ivory,0,.236,2.165],[1.046,.939,ivory,0,.192,2.134],
        [1.356,.763,glass,0,.075,2.24],[1.471,.804,cream,0,.075,2.233]],12,M.paint,false);
      for(const s of both){
        for(let i=-1;i<=1;i++){
          const x=s*(i?.863:.953),z=.178+i*.724;
          boat.rod([x,.997,z],[x*.825,1.386,z-.093],.044,.048,cream,M.paint,4);
        }
        const gunwale=i=>[1.21*s*Math.cos(i*TAU/20),1.146,4.439*Math.sin(i*TAU/20)];
        for(let i=-5;i<5;i++){
          const p=gunwale(i);
          boat.rod(p,gunwale(i+1),.024,.023,cream,M.metal,4);
          if(i%2)boat.rod([p[0],.68,p[2]],p,.027,.028,cream,M.metal,4);
        }
      }
      boat.box(0,.808,-2.61,1.61,.14,1.21,bark,M.wood);
      adult(boat.at(-.34,.874,-2.715,.503),1.459,0xed432f);
      boat.rod([0,.71,.36],[0,10.89,.36],.105,.056,cream,M.metal,7,true);
      for(const s of both)boat.rod([0,.67,4*s],[0,10.66,.36],.028,.028,shale,M.metal,4);
      boat.rod([0,2.4,.37],[0,2.4,-3.36],.235,.144,0x226092,M.fabric,6,true);
      boat.tri([0,10.698,.354],[0,9.984,.354],[.362,10.21,-.896],red,M.flag);
    }else if(i===3){
      const a=atlas.pad(m,q,world,{r:14.4,ratio:.72,h:1.61,kind:"quay"});
      villa(a.at(0,0,-1.52),q,14.74,8.24,4,0xffcf88,true);
      for(const s of both)palm(a.at(s*9.67,0,2.41),q,11.13+s*.91);
      for(let j=-1;j<=1;j++)parasol(a.at(j*4.93,0,5.82),0x298782);
      for(const s of both)adult(a.at(s*3.4,0,4.47),1.69,0xb34139);
    }else{
      const a=bank(m,q,world,13.75,11.48,5.23,-1.71,.61);
      for(const x of [-5,0,5])for(const z of [-3,1]){
        a.box(x,2.08,z,.386,4.16,.38,cream,ashlar);
        a.box(x,4.16,z,.636,.33,.655,ivory,ashlar);
      }
      for(const z of [-3,1])a.box(0,4.42,z,11.63,.18,.24,bark,M.wood);
      for(let j=-6;j<=6;j++){
        a.box(j*.91,4.59,-1,.19,.246,5.76,bark,M.wood);
        crown(a,q,j*.887,4.68,q(-1.93,.53),q(.8,1.34),.75,j%2?0x5a892e:0x9567b8,5);
      }
      rail(a.at(-.12,0,4.52),10.75,1.05);
      swiss(a.at(-6.48,0,-1.49),11.14,2.79);
      for(const x of [-7.3,6.88])palm(a.at(x,0,1.23),q,8.71+x*.19);
      for(const s of both)parasol(a.at(s*2.23,0,-1),0xd55335);
    }
  }

  function cabinBarrier(m){
    for(const s of both){
      for(const t of both)m.rod([s*3.35,0,1.69*t],[s*.88,2.63,1.69*t],.36,.27,shale,M.metal,6);
      m.box(0,2.49,s*1.73,7.38,.29,.43,iron,M.metal);
    }
    m.box(0,4.45,0,6.68,3.68,4.31,red,M.paint);
    m.box(0,6.49,0,6.97,.409,4.6,ivory,M.paint);
    m.box(0,6.85,0,3.57,.338,2.19,shale,M.metal);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*quarter),z=i%2?3.35:2.17;
      for(let j=0;j<(i%2?2:3);j++){
        const x=(j-(i%2?.5:1))*2;
        ledge(f,x,4.91,z,1.8,1.96,.14,iron,M.metal);
        face(f,x,4.94,z+.159,1.55,1.63,0x396b7e,M.glass);
        face(f,x,5.36,z+.179,1.55,.081,ivory);
      }
      if(i%2)for(const s of both)f.rod([1.37*s,3.49,z],[1.37*s,3.49,z+.16],.277,.212,brass,M.light,8,true);
    }
  }

  function carMark(m){
    carriage(m.at(0,2.87,0),red,false);
    for(const s of both){
      slope(m,-4.26,4.26,2.62,s*.94,.268,.24,iron);
    }
    for(let j=-3;j<=3;j++)m.box(j*1.08,2.54+j*1.08*grade,0,.32,.187,3.05,bark,M.wood);
  }
  atlas.add("lugano",{main:lugano,shore:luganoShore,emblem:carMark,barrier:cabinBarrier,
    view:{distance:63,x:6.1,angle:.077,height:35.6}});

  // Blejski otok. The southern slope recedes under the ninety-nine risers.
  // Three flights share their exact levels and landings with the side walls.
  const summit=8.46,landing=.89;
  function island(m,q,world){
    const n=52,outline=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      return [Math.cos(a),Math.sin(a),q(.91,.982)+.021*Math.sin(a*5),q(.81,1.08)];
    });
    const rim=(y,w,d,z,c)=>outline.map(([u,v,f,s])=>{
      const x=w*u*f;
      const back=v*d*f+z;
      const cut=17.43-2.11*Math.max(0,y-.36)+Math.max(0,Math.abs(x+1.94)-3.11)*.53;
      return [x,y,Math.min(back,cut),tint(c,s)];
    });
    const profile=[rim(-3,19.24,17.4,-.78,0x444841),rim(.07,20,18.64,-.74,0x3c5341),
      rim(.53,19.94,18.47,-.81,0x7d7459),rim(1.59,19.39,17.94,-1.15,0xafa78c)];
    const hill=[profile.at(-1),rim(2.94,17.77,15.92,-1.88,0x527231),
      rim(5.88,15.62,13.16,-3.48,0x68913b),rim(7.92,13.37,9.24,-5.27,0x74953f),
      rim(summit,12.57,8.48,-6.14,0x8dab48)];
    m.skin(profile,rubble,false);
    m.skin(hill,turf);
    m.cap(hill.at(-1),[0,summit,-6.4,0x8da448],turf);
    for(let i=0;i<n;i+=3){
      const [x,,z]=profile[1][i];
      world.circle(m.at(x*.819,0,z*.819),3.31);
      m.at(x*.979,0,z*.976,i).turn([[-1,.91,0x4c4941],[.48,1.18,0x807764,0,0,.68],
        [q(.71,1.16),.69,0xb6b295,.27,.12,.59]],6,rubble,false);
    }
    const a=m.at(-1.94,0,0);
    a.box(0,-.7,18.13,8.54,3.04,2.148,0x8c816f,ashlar);
    a.box(0,.761,18.13,8.83,.258,2.35,ivory,ashlar);
    const rise=(summit-landing)/99,run=.146;
    for(let j=0;j<3;j++){
      const lo=landing+j*33*rise,front=17.46-j*(33*run+.68);
      for(let i=0;i<33;i++){
        const y=lo+rise*i,z=front-run*i;
        const c=tint(0xe4d8c2,q(.91,1.079));
        a.quad([-2.81,y,z],[2.81,y,z],[2.81,y+rise,z],[-2.81,y+rise,z],tint(c,.73),ashlar);
        a.quad([-2.81,y+rise,z],[2.81,y+rise,z],[2.81,y+rise,z-run],[-2.81,y+rise,z-run],c,ashlar);
      }
      const y=lo+33*rise,z=front-33*run;
      a.box(0,y*.5-.51,z-.34,5.63,y+1.02,.68,0xded3bf,ashlar);
      for(const s of both){
        const x=s*2.976,b=a.at(x,lo,front,quarter);
        slope(b,0,33*run,.22,0,.436,.158,ivory,ashlar,rise/run);
        for(const t of both){
          const u=t*.193;
          b.quad([0,-lo-.66,u],[33*run,-lo-.66,u],[33*run,y-lo+.221,u],[0,.221,u],0xb8ab94,ashlar);
        }
        a.box(x,y*.5-.34,z-.34,.421,y+1.39,.68,0xcbc1aa,ashlar);
        for(let l=0;l<=3;l++){
          const v=lo+11*l*rise,w=front-11*l*run;
          a.box(x,v+.51,w,.46,1.14,.426,0xdfd5c1,ashlar);
          a.box(x,v+1.118,w,.57,.136,.56,ivory);
          if(l===0)a.at(x,v+1.21,w).turn([[0,.138,cream],[.161,.229,ivory],[.37,.102,cream]],8,ashlar);
        }
        a.rod([x,lo+.91,front],[x,y+.91,z],.081,.081,shale,M.metal,6);
        if(j<2)a.box(x,y+.91,z-.34,.158,.158,.68,shale,M.metal);
      }
      adult(a.at(j===1?-1.39:1.55,y,z-.32,j===1?.31:3.06),1.46,[0xb83923,ivory,0x247f9e][j],shale);
    }
    a.box(1.04,summit-1.42,-5.42,19.38,2.84,12.73,0xbbab93,ashlar);
    a.box(1.04,summit-.051,-5.42,19.66,.102,12.95,0xe2d6c1,ashlar);
    for(const s of both)rail(a.at(s<0?-5.84:6.91,summit,1.028),s<0?5.27:7.33,1.05);
    return m.at(0,summit,0);
  }

  function cross(m,s){
    m.turn([[-.21*s,.17*s,0x90623a],[.1*s,.334*s,brass],[.36*s,.188*s,brass]],9,M.metal);
    m.box(0,1.241*s,0,.207*s,2.14*s,.21*s,brass,M.metal);
    m.box(0,1.607*s,0,1.55*s,.196*s,.223*s,brass,M.metal);
    for(const t of both)m.box(t*.74*s,1.61*s,0,.153*s,.326*s,.276*s,brass,M.metal);
  }

  function steeple(m){
    const patina=0x345258;
    const profile=[[0,3.02,iron],[.276,3.04,0x53695d],[.64,2.51,patina],
      [1.73,1.622,0x354953],[2.13,1.56,0x566967],[2.59,1.76,0x416367],
      [3.19,1.58,patina],[4.32,.951,0x36525d],[7.38,.118,0x293f4b]];
    m.turn(profile,8,M.metal,false,true,TAU/16);
    for(let i=0;i<8;i++){
      const f=m.at(0,0,0,TAU*(i+.5)/8);
      for(let j=1;j<profile.length;j++){
        const [y0,r0]=profile[j-1],[y1,r1]=profile[j];
        f.rod([0,y0,r0],[0,y1,r1],.049,.038,0x718680,M.metal,4);
      }
    }
    cross(m.at(0,7.44,0),1.06);
  }

  // Open lantern with a suspended bronze bell. The yoke spans two stone
  // brackets, leaving clear air under its lip through the full swing.
  function tower(m,world){
    m.box(0,6.595,0,4.84,13.43,4.84,0xebdfc4,stucco);
    for(const [y,w,h,c] of [[.46,5.3,.91,0xcabda6],[1.05,5.41,.29,ivory],
      [8.52,5.23,.26,cream],[13.016,5.35,.22,0xc7b99b],[13.28,5.52,.32,ivory],
      [18.42,5.07,.293,0xc9bb9e],[18.74,5.48,.33,ivory],[18.97,5.66,.19,0xc6b498]]){
      m.box(0,y,0,w,h,w,c,ashlar);
    }
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*quarter);
      for(const x of [-2.108,2.108]){
        ledge(f,x,7.02,2.429,.46,11.86,.11,ivory,stucco);
        for(let j=0;j<10;j++)ledge(f,x,1.52+j*1.14,2.55,.47,.12,.041,0xe0d4b8);
      }
      if(!i)arch(f,0,.057,2.739,1.49,3.19,ivory,bark,.16,.191,9);
      for(const y of [4.23,6.33])arch(f,0,y,2.44,.486,1.38,ivory,iron,.09,.118,6);
      clock(f.at(0,10.81,2.46),1.748,false);
      // Carved outer archivolt and the inner curved reveal, without glass.
      f.box(1.918,15.88,1.918,1.014,5.09,1.014,0xe7dabe,ashlar);
      f.box(1.918,13.75,1.918,1.19,.57,1.19,ivory,ashlar);
      f.box(1.918,16.79,1.918,1.17,.236,1.17,ivory);
      const p=(j,r,z)=>[r*Math.cos(j*TAU/24),16.762+r*Math.sin(j*TAU/24),z];
      for(let j=0;j<12;j++){
        const a=p(j,1.42,2.427),b=p(j+1,1.42,2.427);
        f.quad(a,b,[b[0],18.41,2.427],[a[0],18.41,2.427],0xe9dcc4,stucco);
        f.quad(a,b,p(j+1,1.42,1.42),p(j,1.42,1.42),0x897864,ashlar);
        f.quad(p(j,1.418,2.49),p(j+1,1.418,2.49),p(j+1,1.68,2.49),p(j,1.68,2.49),
          j%2?ivory:0xcfbfa4,ashlar);
      }
      rail(f.at(0,13.58,2.27),3.05,.86,0x7b6957);
    }
    m.rod([0,16.61,-2.36],[0,16.61,2.36],.105,.105,iron,M.metal,8);
    for(const s of both){
      m.box(0,16.48,s*1.91,3.2,.25,.27,bark,M.wood);
      m.rod([1.51*s,15.34,1.91],[.58*s,16.44,1.91],.082,.082,bark,M.wood,6);
    }
    const bell=world.move(m.at(0,16.61,0),t=>[0,0,0,0,0,.581*Math.sin(t*2.353)]);
    bell.box(0,0,0,1.234,.29,1.34,bark,M.wood);
    bell.turn([[-1.981,1.06,0x996323],[-1.87,1.11,brass],[-1.68,.884,0x976726],
      [-1.22,.677,0x986725],[-.562,.6,0xc08335],[-.44,.65,brass],[-.267,.482,0xb58634],
      [-.17,.209,0xc98638]],16,M.metal);
    bell.rod([0,-1.89,0],[0,-2.24,0],.115,.183,0x7c5523,M.metal,8,true);
    steeple(m.at(0,19.06,0));
  }

  function nave(m){
    m.box(0,4.63,0,8.82,9.71,10.66,ivory,stucco);
    m.box(0,.51,0,9.19,1.035,10.93,0xb7af9c,ashlar);
    m.box(0,9.29,0,9.43,.391,11.18,cream,stucco);
    const roof=m.at(0,9.48,0);
    for(const s of both){
      slope(roof,s<0?-4.94:0,s<0?0:4.94,4.24,0,11.66,.214,0x8c3d2c,tile,-s*.894);
      roof.box(s*4.85,-.093,0,.193,.227,11.74,bark,M.wood);
      const f=m.at(0,0,s*5.345,s>0?0:TAU/2);
      f.tri([-4.78,9.38,0],[4.78,9.38,0],[0,13.768,0],ivory,stucco);
      for(const t of both){
        f.rod([t*4.88,9.323,.28],[0,13.751,.28],.172,.163,cream,M.paint,6);
        ledge(f,t*3.93,5.19,.033,.706,8.32,.239,0xd8c6a9,stucco);
        ledge(f,t*3.93,8.89,.25,.931,.37,.11,cream,stucco);
        arch(f,t*2.544,4.74,.043,1.03,3.41,0xc7b390,glass,.17,.162,8);
        face(f,t*2.544,6.04,.133,.067,2.56,cream);
        face(f,t*2.544,6.32,.138,1.01,.07,cream);
      }
      f.rod([0,10.964,.01],[0,10.964,.146],.979,.93,0xc7b390,M.rock,16,true);
      f.rod([0,10.964,.131],[0,10.964,.211],.726,.723,glass,M.glass,16,true);
      for(let j=0;j<8;j++){
        const a=j*TAU/8;
        f.rod([0,10.964,.225],[.697*Math.sin(a),10.964+.697*Math.cos(a),.225],.048,.043,cream,M.paint,5);
      }
      const side=m.at(s*4.423,0,0,s*quarter);
      for(let j=-1;j<=1;j++){
        arch(side,j*3.25,4.28,.051,1.499,3.87,0xc5b296,glass,.14,.21,9);
        face(side,j*3.25,5.81,.165,.084,3.1,cream);
        for(const y of [5.67,7.19])face(side,j*3.25,y,.174,1.49,.083,cream);
      }
      for(const x of [-4.84,-1.66,1.66,4.84])ledge(side,x,4.61,.023,.541,9.163,.232,0xe3d5bb,stucco);
    }
    arch(m,0,.28,5.523,2.61,4.09,0xbfa990,0x4b3023,.34,.31,12);
    for(const s of both){
      for(const y of [1.12,2.49])ledge(m,s*.611,y,5.54,.897,1.11,.056,0x683e22,M.wood);
      m.rod([s*.137,1.62,5.609],[s*.137,1.62,5.761],.082,.093,brass,M.metal,6,true);
      const a=m.at(s*1.83,0,5.778);
      a.turn([[0,.44,0xb4977b],[.57,.428,ivory],[.68,.31,cream],
        [3.97,.27,cream],[4.14,.39,ivory],[4.384,.409,0xc5b89b]],10,ashlar);
    }
    m.box(0,.152,5.89,4.52,.304,1.03,0xddcdb3,ashlar);
    m.box(0,4.592,5.76,4.84,.416,.908,0xc8b390,stucco);
    hip(m,0,4.8,5.79,5.12,1.35,1.18,2.51,clay);
    arch(m,0,6.089,5.362,1.441,2.283,cream,0x828170,.168,.157,8);
    cross(m.at(0,13.952,5.31),.71);
    const b=m.at(0,13.22,-2.62);
    b.turn([[-1,.83,ivory],[1.55,.83,ivory],[1.73,.982,shale],
      [2.4,.51,iron],[3.22,.139,shale]],8,stucco,false);
    cross(b.at(0,3.23,0),.43);
  }

  function pletna(m,world,c,moored=false){
    const f=world.move(m,t=>[.07*Math.sin(t*.85),0,0,.043*Math.sin(t*.514)],
      {length:8.4,beam:2.33,draft:.39});
    // A broad boarding step aft, bent gunwales and a narrow upturned stem.
    const sections=[[-4.31,.86,.27],[-3.34,1.051,.15],[-1.39,1.242,0],
      [1.32,1.163,.041],[3.233,.723,.181],[4.36,.051,.591]];
    const hull=(y,s,c)=>both.flatMap(k=>(k<0?sections:sections.slice().reverse()).map(([z,w,r])=>
      [w*s*k,y+r,z*(.82+s*.18),c]));
    const floor=hull(.169,.842,0x985e32);
    f.skin([hull(-.56,.717,0x361f18),hull(.113,.921,0x814026),hull(.547,1,0xd18a50),
      hull(.618,1.056,0x573025),hull(.671,1.046,0xeeb26c),hull(.671,.966,0xae6034),floor],M.wood,false);
    f.cap(floor,[0,.169,0,0x8e552b],M.wood);
    for(let i=0;i<5;i++)f.box(0,.587,-1.95+i*.851,2.139,.091,.34,0xb87940,M.wood);
    f.box(0,.899,-4.081,1.737,.121,.478,0xc28347,M.wood);
    for(const s of both){
      for(const z of [-2.46,0,2.46])f.rod([s,.37,z],[1.188*s,2.3,z],.05,.05,bark,M.wood,6);
      if(moored){
        f.rod([.956*s,.91,-3.41],[1.21*s,.773,-.09],.051,.059,0xae6c39,M.wood,6);
        f.rod([1.21*s,.773,-.09],[1.152*s,.756,1.23],.113,.13,0x794229,M.wood,6,true);
      }else{
        f.rod([.13*s,1.51,-3.3],[1.56*s,.47,-2.14],.053,.066,0xb17b44,M.wood,6);
        f.rod([1.54*s,.48,-2.16],[2.442*s,-.22,-1.46],.112,.126,0x804929,M.wood,6,true);
      }
    }
    const p=(j,i)=>[1.377*i,2.641-.387*i*i,-2.73+.39*j];
    for(let j=0;j<14;j++){
      const fabric=j%2?ivory:c;
      for(let i=-3;i<3;i++)f.quad(p(j,i/3),p(j+1,i/3),p(j+1,(i+1)/3),p(j,(i+1)/3),fabric,M.fabric);
      for(const s of both)f.quad(p(j,s),p(j+1,s),[1.377*s,2.016,p(j+1,s)[2]],[1.377*s,2.016,p(j,s)[2]],fabric,M.fabric);
    }
    adult(f.at(0,.412,-3.51),1.75,ivory,0x2a4663);
  }

  function swan(m,s,young=false){
    const plumage=young?0xc0ad99:snow,shade=young?0x8e826c:0xc9d2cd;
    const profile=(a,n=9)=>m.turn(a.map(([y,r,c,x=0,z=0,d=1])=>[y*s,r*s,c,x*s,z*s,d]),n,M.matte);
    profile([[-.251,.74,shade,0,0,.48],[.061,1.131,shade,.13,0,.487],
      [.393,1.104,plumage,.12,0,.51],[.604,.827,plumage,.21,0,.489],[.731,.48,plumage,.19,0,.41]],12);
    for(const sign of both){
      profile([[.159,.77,shade,.19,.308*sign,.31],[.417,.97,plumage,.3,.36*sign,.296],
        [.701,.72,plumage,.52,.371*sign,.32],[.884,.43,plumage,.748,.336*sign,.296],
        [.972,.14,plumage,.91,.32*sign,.41]]);
      for(let i=0;i<4;i++){
        const c=i%2?plumage:tint(plumage,.91);
        const point=(x,y,z)=>[x*s,(y+i*.089)*s,z*s*sign];
        m.tri(point(-.34+i*.19,.439,.617),point(.321+i*.14,.271,.632),
          point(1.37-i*.058,.608,.398),c,M.matte);
      }
    }
    const axis=[[-.48,.312,.411],[-.81,.506,.29],[-1.013,.823,.209],[-1.037,1.16,.158],
      [-.923,1.478,.135],[-.877,1.759,.128],[-.944,1.974,.136],[-1.18,2.108,.158],[-1.36,2.049,.132]];
    const neck=axis.map(([x,y,r],j)=>{
      const [x0,y0]=axis[Math.max(0,j-1)],[x1,y1]=axis[Math.min(axis.length-1,j+1)];
      const a=Math.atan2(y1-y0,x1-x0);
      return Array.from({length:8},(_,i)=>{
        const b=i*TAU/8,t=Math.cos(b)*r;
        return [(x+Math.sin(a)*t)*s,(y-Math.cos(a)*t)*s,Math.sin(b)*r*s,i>4?plumage:tint(plumage,.944)];
      });
    });
    m.skin(neck,M.matte);
    profile([[1.891,.179,plumage,-1.26,0,.73],[2.037,.321,plumage,-1.26,0,.663],
      [2.192,.254,plumage,-1.24,0,.738],[2.259,.121,plumage,-1.206,0,.837]]);
    for(const t of both)profile([[2.009,.057,iron,-1.421,t*.167],[2.072,.09,0x161b1f,-1.397,t*.17],
      [2.143,.029,iron,-1.378,t*.155]],6);
    m.rod([-1.436*s,2.022*s,0],[-1.583*s,1.947*s,0],.144*s,.116*s,iron,M.matte,7);
    m.rod([-1.563*s,1.95*s,0],[-1.868*s,1.815*s,0],.121*s,.046*s,young?shale:0xff7c1d,M.matte,8,true);
  }

  function pair(m,world,young=false){
    for(const s of both){
      const bird=world.move(m.at(s*2.813,.075,s*.61,s<0?TAU/2-.155:.145),t=>
        [.62*Math.sin(.51*t+.64*s),0,.317*Math.cos(.58*t+.21*s),.291*Math.sin(.721*t+.926*s)],
        {length:1.824,beam:.926,draft:.31});
      swan(bird,young&&s<0?.64:1.161,young&&s<0);
    }
  }

  function reeds(m,q,n){
    for(let i=0;i<n;i++){
      const x=q(-1.69,1.69),z=q(-.95,.95),a=q(0,TAU),h=q(.86,2.47);
      const f=m.at(x,0,z,a);
      f.rod([0,-.52,0],[.22,h,0],.046,.026,0x899635,M.leaf,4);
      if(i%2)f.rod([.19,h-.38,0],[.23,h+.072,0],.099,.074,0x8b4b28,M.wood,5,true);
      for(const s of both){
        const half=[.29*s,h*.61,.13],tip=[.91*s,h*q(.38,.93),.49];
        for(const t of both){
          const side=[.369*s,h*.51,.12+.113*t];
          f.tri([0,-.33,0],half,side,t>0?0x859d35:0x56722f,50);
          f.tri(side,half,tip,t>0?0xacc246:0x839832,50);
        }
      }
    }
  }

  function spruce(m,q,h){
    m.rod([0,-2.21,0],[0,h-.54,0],.29,.061,bark,M.wood,7);
    const c=tint(0x295a3c,q(.73,1.18));
    for(let j=0;j<6;j++){
      const y=h*(.17+.115*j),r=h*(.187-.021*j);
      const row=(s,k,g)=>Array.from({length:12},(_,i)=>{
        const a=i*TAU/12+j*.544,t=r*s*(i%2?.593:1);
        return [t*Math.sin(a),y+k*h+(i%2?.31:-.29)*r*s,t*Math.cos(a),tint(c,g*q(.877,1.07))];
      }).reverse();
      const p=row(.062,.253,1.29);
      m.skin([row(.17,.032,.57),row(1,0,.83),p],50,false);
      m.cap(p,[0,y+.269*h,0,c],50);
    }
  }

  function bled(m,q,world){
    const a=island(m,q,world);
    nave(a.at(-4.67,0,-5.62));
    tower(a.at(4.2,0,-3.49,-.103),world);
    villa(a.at(4.07,0,-9.41,.03),q,8.35,4.59,2,0xe6d6b7);
    const lodge=m.at(-10.92,5.08,3.54,.48);
    lodge.box(0,-1.98,0,7.56,4.43,5.92,0xb7aa90,ashlar);
    villa(lodge,q,7.18,5.73,2,0xf5ebce);
    // Lime trees leave the central sight line from the southern quay open.
    for(const [x,z,y,h,r] of [[-13.11,-3.17,6.32,10.32,3.12],[-12.12,-8.84,5.25,8.9,2.59],
      [-16.83,1.62,2.23,9.82,2.61],[-13.43,7.58,2.43,7.41,2.25],[-9.21,9.5,3.09,9.41,2.97],
      [-6.91,12.41,2,6.54,1.78],[10.78,1.81,6.12,10.62,3.11],[14.12,5.22,3.71,10.18,3.18],
      [8.14,8.21,3.14,10.05,3.23],[4.11,9.51,3.21,8.43,2.21],[3.49,13.61,1.39,5.91,1.89],
      [16.61,-2.53,2.39,6.86,2.49],[12.52,-8.76,4.52,9.79,3.26],[1.28,-13.14,7.23,8.39,2.7]]){
      elm(m.at(x,y,z),q,h,r,tint(0x507e31,q(.71,1.34)),1);
    }
    for(const [x,z,y,h] of [[-11.96,-5.66,6.54,13.34],[-9.12,-10.51,7.25,14.13],
      [10.04,-6.27,8.27,12.86],[12.74,-3.21,7.28,12.39],[11.54,4.51,5.21,12.83],
      [-15.17,4.23,3.62,9.61],[-2.91,-13.03,7.13,11.3]])spruce(m.at(x,y,z),q,h);
    for(const s of both)for(let i=0;i<8;i++){
      const t=i*.244-.81;
      const f=m.at(17.16*s*Math.cos(t),1.21,15.92*Math.sin(t)-1.04);
      crown(f,q,0,1.41,0,1.51,1.36,s>0?0x72973e:0x618731,6);
    }
    // The gentler northern slope is visible on the return lap. Scrub,
    // broken ledges and saplings follow the back of the apse.
    for(let i=-6;i<=6;i++){
      const t=i*.119,f=m.at(16.29*Math.sin(t),0,-1.412-15.673*Math.cos(t),-t);
      const size=q(.76,1.57),y=q(2.487,4.948);
      f.turn([[-.9,size*.71,0x4e5243],[1.32,size,0x88816a,.094,.084,.87],
        [y-.364,size*.76,0xb6b39a,.223,.876],[y,size*.467,0x889242,.248,.986]],6,rubble,false);
      crown(f,q,.014,y,1.081,size,1.23,tint(0x567439,q(.851,1.349)),6);
      if(i%3===0)elm(f.at(.45,3.481,1.64),q,q(6.582,9.431),1.89,0x46692d,0);
    }
    pletna(m.at(7.33,0,17.13,2.069),world,0xc62d28,true);
    pletna(m.at(-10.74,0,15.45,-2.253),world,0x217191,true);
    for(const s of both){
      const x=-1.94+4.09*s;
      m.rod([x,-1.28,19.12],[x,1.48,19.12],.147,.167,bark,M.wood,8,true);
      const end=s===1?[3.591,.632,19.129]:[-7.651,.607,18.061],mid=[x+.74*s,.571,18.71];
      m.rod([x,1.246,19.12],mid,.037,.037,0xd4bb85,M.fabric,6);
      m.rod(mid,end,.037,.037,0xd4bb85,M.fabric,6);
      world.circle(m.at(x,0,18.43),.91);
    }
  }

  function castle(m,q){
    const a=m.at(-1.03,0,-1.69);
    villa(a,q,10.29,5.54,2,0xeac098);
    m.box(0,1.99,2.49,13.62,4.53,1.38,0xad9a7f,rubble);
    hip(m,0,4.26,2.49,13.75,2.01,.851,.35,clay);
    arch(m,0,.16,3.22,2.46,3.39,ivory,bark,.241,.227,9);
    for(const s of both){
      for(let j=0;j<5;j++)face(m,s*(j*.208+.115),1.124,3.239,.028,1.916,0x8c6441,M.wood);
      for(const y of [.624,1.672])ledge(m,s*.834,y,3.253,.83,.089,.078,iron,M.metal);
    }
    m.box(0,-.203,5.367,3.49,.574,4.298,0xc4bda9,ashlar);
    for(let i=0;i<12;i++)m.box(0,-.14-i*.232,7.61+i*.233,2.811,.477,.251,0xcac1ab,ashlar);
    for(const s of both){
      m.rod([s*1.36,1.09,7.61],[s*1.36,-1.688,10.367],.088,.087,iron,M.metal,6);
      for(let j=0;j<5;j++)m.box(s*1.36,.556-.693*j,7.61+.69*j,.078,1.171,.076,iron,M.metal);
      m.box(s*1.36,-5.072,10.428,.412,4.67,.492,0xb5ab94,ashlar);
    }
    m.box(0,-2.851,10.912,3.189,.341,1.371,bark,M.wood);
    rail(m.at(0,-2.706,11.51),3.12,.96);
    adult(m.at(-.36,-2.683,10.853),1.54,red);
    for(const s of both)m.rod([s*1.31,-6.61,8.35],[s*1.31,-2.997,11.36],.138,.133,bark,M.wood,5);
    for(const s of both){
      const t=m.at(6.34*s,-.59,2.61),h=s>0?7.63:6.14;
      t.turn([[-1.19,2.018,0xa69881],[h-.51,1.83,0xd6c6ab],[h,2.11,ivory]],12,ashlar,false);
      t.turn([[h,2.41,0x762f24],[h+.25,2.42,clay],[h+3.01,.11,0xbd5030]],12,tile,false);
      for(let i=0;i<6;i++)face(t.at(0,0,0,TAU*i/6),0,h-1.69,1.859,.348,1.136,iron);
      for(let j=0;j<3;j++)face(m,j*s*1.16+s*2.26,3.021,3.21,.331,.843,iron);
    }
  }

  function hayrack(m){
    for(const x of [-5,0,5])for(const s of both){
      m.box(x,3.07,2.49*s,.34,6.23,.34,bark,M.wood);
      m.box(x,.478,2.49*s,.56,.965,.56,0xbeaf93,ashlar);
      for(const t of both){
        if(x*t>0)continue;
        m.rod([x,4.03,2.49*s],[x+t*1.94,5.96,2.49*s],.146,.146,bark,M.wood,4);
      }
    }
    for(const s of both){
      for(let j=0;j<10;j++)m.box(0,1.29+.407*j,2.53*s,10.87,.092,.111,0xa67247,M.wood);
      m.box(0,5.993,s*2.49,11.91,.261,.29,bark,M.wood);
      slope(m.at(0,6.14,0,quarter),s<0?-3.43:0,s<0?0:3.43,2.54,0,12.489,.174,0x654b3e,M.wood,-s*.85);
      for(let j=-4;j<=4;j++){
        m.box(j*1.034,2.41,2.16*s,.947,j%3?2.36:2.81,.54,j%2?0xa38b44:0xc6a454,turf);
      }
    }
    for(const x of [-5,0,5])for(const s of both)
      m.rod([x,6.03,2.93*s],[x,8.69,0],.157,.159,0x946241,M.wood,5);
  }

  function bledShore(m,q,i,world){
    if(i===0){
      const a=bank(m.at(0,0,-3.36),q,world,13.01,8.33,1.11,1.74);
      for(const s of both){
        elm(a.at(6.76*s,0,-1.97),q,10.16+s*1.81,2.884,0x6a8c32,1);
        reeds(m.at(7.78*s,0,5.51),q,21);
      }
      spruce(a.at(-1.56,0,-.41),q,13.21);
      pair(m.at(.73,0,9.09,-.21),world);
      reeds(m.at(-1.93,0,4.62),q,15);
    }else if(i===1){
      const a=bank(m,q,world,14.02,11.34,7.15,-1.409,.635);
      castle(a,q);
      spruce(m.at(-9.43,4.77,-1.49),q,10.28);
      spruce(m.at(9.71,4.03,-.08),q,9.11);
      reeds(m.at(-6.66,0,9.37),q,11);
    }else if(i===2){
      const a=bank(m.at(-.69,0,-3.72),q,world,12.67,8.57,1.433,-.74);
      villa(a.at(-.18,0,-.56),q,10.68,6.16,2,0xe7d2ab,true);
      for(const s of both){
        spruce(a.at(7.47*s,0,.832),q,11.37+s*1.54);
        for(let i=0;i<3;i++)m.rod([4.29*s,-1,4.18+i*1.34],[4.29*s,1.56,4.18+i*1.34],.16,.16,bark,M.wood,7,true);
      }
      m.box(0,.836,5.49,9.16,.362,3.79,bark,M.wood);
      for(let j=-8;j<=8;j++)m.box(j*.534,1.07,5.49,.517,.142,3.79,0xc48850,M.wood);
      pletna(m.at(.24,0,9.87,quarter),world,0x2479ac);
      adult(m.at(-3.52,1.13,5.89),1.671,red);
    }else if(i===3){
      const a=bank(m.at(0,0,-2.28),q,world,13.71,9.594,2.97,1.071,.63);
      hayrack(a.at(-.57,0,-1.16));
      for(const s of both)spruce(a.at(7.7*s,0,-.842),q,10.31+s*2.059);
      for(let j=-3;j<=3;j++)crown(a,q,j*1.679,.69,q(3.12,4.036),1.126,q(.67,1.61),0x6d9138,5);
      reeds(m.at(-5.84,0,6.89),q,15);
      reeds(m.at(5.18,0,6.58),q,15);
    }else{
      const a=bank(m.at(0,0,-2.69),q,world,13.13,9.82,1.196,-2.32);
      for(let i=0;i<3;i++)spruce(a.at(-7.23+i*3.59,0,-3),q,10.66+i*2.121);
      const t=a.at(6.33,0,.17);
      elm(t,q,10.31,3.993,0x628931,1);
      for(let i=0;i<25;i++){
        const f=t.at(0,0,0,TAU*i/25),r=q(2.553,3.96),c=tint(0x799739,q(.756,1.149));
        f.rod([0,5.9,0],[0,6.81,r],.116,.061,bark,M.wood,4);
        f.turn([[q(1.28,3.411),.072,c,.13,r+.482],[4.832,.452,c,.28,r+.36],
          [6.79,.673,tint(c,1.171),0,r],[7.63,.414,c,0,r-.893]],5,50);
      }
      reeds(m.at(-5.828,0,6.52),q,18);
      pair(m.at(1.476,0,9.79,.316),world,true);
    }
  }

  function spireMark(m){
    m.box(0,1.51,0,4.62,3.02,4.62,ivory,stucco);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*quarter);
      for(const s of both)arch(f,s*.879,.276,2.354,1.167,2.41,0xd3c295,iron,.214,.163,7);
    }
    m.box(0,3.097,0,5.25,.214,5.25,cream,ashlar);
    steeple(m.at(0,3.203,0));
  }
  atlas.add("bled",{main:bled,shore:bledShore,emblem:m=>swan(m.at(0,.793,0),3.24),
    barrier:spireMark,view:{distance:76,x:7.54,angle:.18}});
})();
