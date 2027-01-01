(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, mix, forms:{orb,ring} }=k;
  const { cities, both, ashlar, rubble, brick, tile, stucco, turf, slate, trim,
    arch, face, ledge, hip, windowBay, flag, pick, coat, adult, terrace, relief,
    spot, bank, frame, stairs, light, seat, rocks, reeds, jetty, islet, moor }=k.shore;
  const steel=0x323d49, silver=0xd6e1e3, black=0x1e2b38, gold=0xf6be5e, lamp=0xffd69a;
  const rime=0xc4d2d7, snow=0xf1f7fc, chalk=0xfff9e9, blue=0x29b9dc, larch=0xb77442;
  const pane=0x26485a, lead=0x394857, base=1.2;
  const pines=[0x304f43,0x2d5449,0x26413c,0x436150,0x285657];
  const rod=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const clip=x=>Math.max(0,Math.min(1,x));

  // The viewing path is an open helix. The two landings meet different
  // levels of the same bluff. The highest point sits 17 m above the quay.
  const radius=17, end=Math.PI-.248;
  const angle=t=>end*(2*t-1);
  const height=t=>18.2-6.28*t+1.23*Math.sin(Math.PI*t)**2;
  const walk=(t,r=0,h=0)=>[(radius+r)*Math.sin(angle(t)),height(t)+h,(radius+r)*Math.cos(angle(t))];
  function grade(x,z){
    const high=18.2-6.28*clip(.5+x/6.1);
    const edge=6.9+3.52*clip(x/2.1);
    const fall=clip((edge-z)/(edge+16.47));
    const flat=clip((42-Math.abs(x))/17)*clip((z+52)/16);
    const ridge=clip((Math.abs(x)-6)*.36)*(.54*Math.sin(x*.425+z*.66)+.3*Math.sin(z*.84-x*.13));
    return base+flat*(high+ridge-base)*fall;
  }

  function support(m,t,onBluff){
    const y=height(t),a=angle(t);
    const f=m.at(0,0,0,a);
    for(const s of both){
      const z=radius+s*2.39,x=-s*.18;
      const foot=onBluff?grade(z*Math.sin(a),z*Math.cos(a)):0;
      const b=[x,y-.45,radius-s*1.04];
      const p=[x,foot+.18,z];
      const toe=f.at(...p);
      toe.turn([[-1.42,.59,0x6d7277],[-.07,.59,0xb7b7ab],[.09,.46,0xd4d8d1]],8,ashlar,false);
      toe.turn([[.09,.37,steel],[.19,.37,steel],[.25,.25,silver]],8,M.metal);
      f.rod(p,b,.222,.179,steel,M.metal,10);
      f.box(x,y-.434,b[2],.57,.23,.48,steel,M.metal);
      for(const u of both)rod(f,[x+u*.16,y-.43,b[2]],[x+u*.16,y-.55,b[2]],.053,silver);
    }
    f.box(0,y-.325,radius,.65,.25,2.77,steel,M.metal);
  }

  function walkway(world,m,q){
    const n=96;
    // Curved steel I beams and diaphragms, then three separate planks in
    // each bay. The rail lamps run under the stainless upper tube.
    for(let i=0;i<n;i++){
      const p=(j,r,y)=>(walk((i+j)/n,r,y));
      for(let j=0;j<3;j++){
        const a=j/3,b=a+.327;
        m.quad(p(a,-1.47,0),p(b,-1.47,0),p(b,1.47,0),p(a,1.47,0),tint(larch,q(.78,1.16)),M.wood);
      }
      m.quad(p(0,-1.47,-.119),p(0,1.47,-.119),p(1,1.47,-.119),p(1,-1.47,-.119),0x6e4327,M.wood);
      if(!(i%2))rod(m,p(0,-1.36,-.18),p(0,1.36,-.18),.098,steel);
      for(const s of both){
        const at=(j,y)=>p(j,1.395*s,y);
        const beam=(j,u,y)=>p(j,s*(1.09+u),y);
        m.quad(p(0,1.47*s,0),p(1,1.47*s,0),p(1,1.47*s,-.122),p(0,1.47*s,-.122),larch,M.wood);
        m.quad(beam(0,0,-.114),beam(1,0,-.114),beam(1,0,-.49),beam(0,0,-.49),steel,M.metal);
        for(const y of [-.47,-.125])m.quad(beam(0,-.2,y),beam(1,-.2,y),beam(1,.2,y),beam(0,.2,y),black,M.metal);
        if(i%2===0||i===n-1){
          const j=i===n-1?1:0;
          rod(m,at(j,-.13),at(j,1.36),.061,silver);
          rod(m,at(j,.025),at(j,.099),.118,black);
        }
        rod(m,at(0,1.39),at(1,1.39),.082,silver);
        rod(m,at(0,1.27),at(1,1.27),.052,lamp,M.light,4);
        for(const h of [.19,.89])rod(m,at(0,h),at(1,h),.037,silver,M.metal,4);
        // Diagonal wire strips leave true apertures in the balustrade.
        for(const h of [.19,.54])for(const u of [0,.5])for(const v of [0,.5]){
          const a=u+v,b=u+.5-v;
          m.quad(at(a,h),at(a+.026,h),at(b+.026,h+.35),at(b,h+.35),0xaab6b9,M.metal);
        }
      }
    }
    for(let i=0;i<7;i++)support(m,.101+i*.133,world);
    for(const t of [0,1]){
      const [x,y,z]=walk(t);
      m.box(x,y-.33,z-.72,3.8,.66,3.85,0xbfb8ab,ashlar);
      if(!world){
        m.box(x,(y-.65)/2,z-.72,3.21,y-.65,3.21,0x897e70,rubble);
        stairs(m.at(x,0,z+25.8),2.82,y,24.76);
      }
    }
    for(const t of [.135,.214,.227,.296,.32,.399,.412,.487,.496,.619,.636,.735,.824,.903]){
      const f=m.at(...walk(t,q(.34,.99)),angle(t)+q(-.8,.8));
      adult(f,q(1.47,1.86),pick(q,coat));
    }
    if(!world)return;
    // A walker keeps to the inside of the spiral. Move each leg about
    // its hip so that the stride slows and reverses at the landings.
    const pose=(time,h=0)=>{
      const a=time*.028+.36,t=.5+.47*Math.sin(a);
      const [x,y,z]=walk(t,-.69,h);
      const turn=Math.tanh(17*Math.cos(a));
      return [x,y+.018*Math.sin(t*785),z,angle(t)+turn*TAU/4,Math.sin(t*388)*turn];
    };
    const torso=world.move(m,t=>pose(t).slice(0,4));
    torso.turn([[.76,.18,black],[.83,.245,0xc63924],[1.29,.251,0xd44329],[1.41,.148,0xd44329]],7,M.fabric);
    orb(torso,0,1.556,0,.131,.179,0xc58761,M.matte,1,7);
    orb(torso,0,1.671,-.02,.16,.099,gold,M.fabric,1,7);
    for(const s of both){
      const limb=(h,swing)=>world.move(m,t=>{
        const [x,y,z,turn,step]=pose(t,h);
        return [x,y,z,turn,s*step*swing];
      });
      const leg=limb(.81,.406),arm=limb(1.31,-.34);
      leg.rod([.092*s,0,0],[.124*s,-.744,0],.113,.065,black,M.fabric,5);
      leg.box(.124*s,-.762,.038,.153,.127,.258,steel,M.matte);
      arm.rod([.212*s,0,0],[.27*s,-.59,.069],.082,.071,0xca4224,M.fabric,6,true);
    }
  }

  function headland(m,q){
    const n=46,d=34;
    // A strip survey of the bluff. Both flights arrive at the exact
    // height of a landing, leaving the rear of the ramp open to the sky.
    const surface=(i,j)=>{
      const x=-43+86*i/n,z=13-66*j/d;
      const y=grade(x,z),wind=.53+.31*Math.sin(.69*z+.28*x)+q(-.31,.31);
      const c=mix(0x67593e,snow,clip(wind));
      return [x,y-.08,z,c];
    };
    let a=Array.from({length:n+1},(_,i)=>surface(i,0));
    for(let j=1;j<=d;j++){
      const b=Array.from(a,(_,i)=>surface(i,j));
      for(let i=0;i<n;i++)m.quad(a[i],a[i+1],b[i+1],b[i],null,M.snow);
      a=b;
    }
    const start=walk(1);
    stairs(m.at(start[0],base,11.92),2.75,height(1)-base,28.35);
    stairs(m.at(3.05,height(1),-17.16,Math.PI/2),2.58,height(0)-height(1),6.02);
    for(const s of both) {
      const [x,y,z]=walk(s===1?1:0);
      m.box(x,y-.239,z-6.13,3.68,.481,10,0xbbb9b3,ashlar);
      light(m.at(x+s*1.5,y,z-4.1),4.8);
      for(let i=0;i<7;i++){
        const u=s*(21.9+i*2.66),v=q(-28,-13);
        fir(m.at(u,grade(u,v)-.49,v),q,q(8,19),true,true);
      }
    }
    for(let j=0;j<19;j++){
      const x=q(-22,22),z=q(-37,-28);
      fir(m.at(x,grade(x,z)-.39,z),q,q(12,21),true,true);
    }
    // Break the line of the bank with low juniper, bare twigs and
    // protruding glacial boulders. Keep the two stair flights open.
    for(let i=0;i<118;i++){
      const x=q(-36,35),z=q(-14,6.7);
      if(Math.abs(x-4)<2.57)continue;
      const f=m.at(x,grade(x,z)-.13,z);
      if(i%4===0){
        rocks(f,q,q(.69,1.37),2);
      }else if(i%3===0){
        const c=pick(q,pines),w=q(.68,1.94);
        f.turn([[-.7,w*.66,steel],[.19,w,c],[.46,w*.89,rime],[.61,w*.49,snow]],6,50);
        k.shore.sprays(f,0,.4,0,w,.56,c,12);
      }else{
        for(let l=0;l<12;l++){
          const x=q(-.73,.79),z=q(-.43,.47),h=q(.54,1.63);
          f.tri([x,0,z],[x+.059,0,z+.04],[x+q(-.34,.46),h,z-.09],0x695947,M.wood);
          f.tri([x,h*.22,z],[x+.041,h*.41,z],[x+q(-.32,.42),h*.73,z+.17],0x917247,M.wood);
        }
      }
    }
    for(const s of both){
      for(let j=0;j<4;j++){
        const x=s*(23.9+j*3.4),z=-q(3.21,12.41);
        const f=m.at(x,grade(x,z)-.61,z);
        if(j%2)birch(f,q,q(7,11));
        else fir(f,q,q(8,15),true);
      }
    }
    const sign=m.at(-24.31,base,8.36);
    sign.box(0,.41,0,13.93,1.14,1.42,steel,rubble);
    sign.box(0,.96,0,14.01,.16,1.56,snow,M.snow);
    sign.box(0,.749,.721,13.84,.086,.055,blue,M.light);
    relief(sign.at(.27,1.177,0),"ZARASAI",2.63,chalk,M.light,.693);
    for(const x of [-32.71,-16.96])light(m.at(x,base,8.34),4.93,.66);
    flag(m.at(-31.71,base,5.63),9.76,3.98,[0xfccb18,0x147751,0xb53539]);
    // Planked landing through the reed beds below the footpath.
    jetty(m.at(5,base,10.48),q,11.44,3.67,-.46,false,3);
    for(const x of [-17,-13,-10,-6,-2,1,9,13,16,19]){
      reeds(m.at(x,0,18.1),q,38,q(1.22,1.75),0x75502e);
      rocks(m.at(x,.13,17.92),q,q(.54,1.08),3);
    }
    for(let i=0;i<10;i++)adult(m.at(q(-21,21),base,10.23,q(-2,2)),q(1.46,1.86),pick(q,coat),black,i%2);
  }

  // Early snow clings to the upper side of sprays, leaving the drooping
  // tips dark. Varying both the laden boughs and the lean preserves gaps.
  function fir(m,q,h,near=false,fringe=false){
    const c=pick(q,pines),spread=q(.17,.28)*h,lean=q(-.059,.059);
    const count=near?6:5,n=near?8:6;
    m.rod([0,-.8,0],[lean*h,.94*h,0],h*.014,h*.004,0x684d3e,M.wood,5);
    for(let i=0;i<count;i++){
      const f=i/count,y=h*(.18+.79*f),r=spread*(1-.83*f);
      const x=lean*y,phase=i*2.381+q(-.35,.35),tipY=Math.min(h,y+h*(.33-.198*f));
      const tip=[lean*tipY,tipY,0];
      const point=j=>{
        const a=phase+j*TAU/n,w=r*q(.72,1.22);
        return [x+w*Math.cos(a),y-q(.011,.072)*h,w*Math.sin(a)];
      };
      const row=Array.from({length:n},(_,j)=>point(j));
      for(let j=0;j<n;j++){
        const a=row[j],b=row[(j+1)%n],leaf=tint(c,.73+f*.46+q(-.16,.22));
        const ice=tint(snow,q(.71,.99));
        const v=[x+((a[0]+b[0])/2-x)*.714,y+h*.056,(a[2]+b[2])*.363];
        const shade=p=>[...p,leaf],white=p=>[...p,ice];
        if(!near){
          const top=q()<.39?white(tip):shade(tip);
          if(q()<.42){
            m.tri(shade(v),shade(a),top,null,50);
            m.tri(shade(b),white(v),top,null,50);
          }else m.tri(shade(b),shade(a),top,null,50);
        }else{
          m.tri(shade(v),shade(a),q()<.62?white(tip):shade(tip),null,50);
          m.tri(shade(b),shade(v),q()<.43?white(tip):shade(tip),null,50);
          const p=[a[0]*.85+x*.15,a[1]+h*.045,.85*a[2]];
          if(q()<.71)m.tri(a,v,p,ice,M.snow);
          m.tri(a,b,[x,y,0],tint(c,.58),50);
        }
      }
      if(fringe&&i%2===0)k.shore.sprays(m,x,y+h*.047,0,r,h*.089,c,13);
    }
  }

  function birch(m,q,h){
    const x=q(-.13,.14)*h;
    const trunk=t=>[x*t,h*t,.041*h*Math.sin(t*5)];
    for(let j=0;j<4;j++)m.rod(trunk(.25*j),trunk(.25*j+.25),h*(.014-.003*j),h*(.011-.003*j),rime,M.wood,6);
    for(let i=0;i<8;i++){
      const a=i*2.414,t=q(.248,.81),r=h*q(.12,.23),d=[r*Math.sin(a),q(.115,.21)*h,r*Math.cos(a)];
      const root=trunk(t),b=root.map((u,j)=>u+d[j]*.56);
      const c=root.map((u,j)=>u+d[j]);
      m.rod(root,b,h*.009,h*.005,rime,M.wood,4);
      m.rod(b,c,h*.006,h*.002,0x5b5248,M.wood,4);
      for(const p of [c,b]){
        const end=[p[0]+q(-.08,.08)*h,p[1]+q(.066,.21)*h,p[2]+q(-.08,.08)*h];
        m.rod(p,end,h*.004,h*.001,0x5f5e54,M.wood,3);
        m.tri([p[0]-.092,p[1],p[2]],p,[end[0],end[1],end[2]+.16],rime,M.snow);
      }
    }
    for(let i=0;i<7;i++){
      const t=q(.02,.412),r=h*(.0145-t*.012);
      rod(m,trunk(t),trunk(t+.006),r,0x42413d,M.wood,5);
    }
  }

  function shore(world,bluff,church,port,park,q){
    const n=240,m=world.base,points=bank(world,1,n);
    // Two bays, one for the winter harbour and a second with a sculpture
    // walk. Offset the surveyed terrain outwards only.
    const delta=(i,j)=>Math.min(Math.abs(i-j),n-Math.abs(i-j));
    const stations=points.map((at,i)=>{
      const bay=(j,w,d)=>d*(.5+.5*Math.cos(Math.PI*clip(delta(i,j)/w)));
      const d=bay(112,18,24)+bay(191,14,10)+bay(164,13,16);
      const r=q(-.58,.73);
      return (z,y)=>at(z+d+r,y);
    });
    const skip=(f,a,r)=>Math.hypot(f.x-a.x,f.z-a.z)<r;
    const clear=f=>!skip(f,bluff,45)&&!skip(f,church,39)&&!skip(f,port,44)&&!skip(f,park,29);
    const section=stations.map((at,i)=>{
      const high=16+9*Math.sin(i*.18)+6*Math.cos(i*.32);
      const face=q(.69,.94),ice=tint(snow,face);
      const beach=delta(i,116)<8||delta(i,164)<7;
      const edge=beach?0xdbba7c:0x8c7c69;
      const back=beach?0xeed5ad:ice;
      return [
        [at(0,-4),0x6a625a],[at(.82,.09),edge,M.sand],[at(2.62,q(.46,.79)),edge,rubble],
        [at(5.47,base),back,M.snow],[at(6.05,base),rime,M.snow],[at(6.25,base),trim,ashlar],
        [at(10.26,base),0xb4a591,ashlar],[at(10.45,base),trim,ashlar],[at(12.04,base),snow,M.snow],
        [at(21.3,base),ice,M.snow],[at(66,base),rime,M.snow],[at(103,high*.59+2),ice,M.snow],
        [at(144,high+9),rime,M.snow],[at(267,high+8),rime,M.snow],
      ];
    });
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=section[i],b=section[j];
      for(let u=1;u<a.length;u++){
        const [p,c,mat]=a[u];
        m.quad(a[u-1][0],b[u-1][0],b[u][0],p,c,mat);
      }
      const at=(d,h=base)=>frame(m,stations[i](d,h),stations[j](d,h));
      const shore=at(1.48,0),road=at(8.15);
      if(!(i%2))world.circle(shore,2.38);
      if(!skip(shore,bluff,38)&&!skip(shore,port,46)&&delta(i,164)>5){
        if(q()<.39)rocks(shore,q,q(.77,1.66),4);
        else if(q()<.6)reeds(shore,q,20,q(.73,1.88),0x84694f);
        if(i%6===1)light(road.at(0,0,-1.62),4.09,.86);
        if(i%8===2)seat(road.at(0,0,-1.46));
        if(i%8===0)adult(road.at(0,0,.26,i%16?TAU/4:-TAU/4),q(1.4,1.82),pick(q,coat),black,1);
      }
      for(const [d,near]of [[q(13,18),true],[q(26,42),false],[q(44,63),false]]){
        const f=at(d);
        if(!clear(f)||world.clearance(f.x,f.z)<4)continue;
        if(d>24&&((i>31&&i<56)||(i>210&&i<238)||(i>133&&i<156))){
          if(i%4||!world.available(f,10.19))continue;
          world.occupy(f,10.19,1);
          terrace(f,q,q(11.9,17.1),Math.floor(q(2.1,4.14)),
            pick(q,[0xb96645,0xf6d58f,0xa9d0b6,0xecc5a9]),pick(q,[0x485864,0x904430,0x834c3a]),true);
        }else if(q()<.7){
          if(near&&i%5===1)birch(f,q,q(9,15));
          else fir(f,q,q(7,18)+(near?0:4),near);
        }
      }
      const hill=frame(m,a[11][0],b[11][0]);
      for(let d=0;d<2;d++)fir(hill.at(2.7*d,-.64,2.96*d),q,q(8,21));
      const ridge=frame(m,a[12][0],b[12][0]);
      fir(ridge.at(q(-3,3),-.61,0),q,q(10,24));
    }
  }

  function cross(m,y,h){
    const c=0x594734;
    rod(m,[0,y,0],[0,y+h,0],.058,c);
    rod(m,[-h*.262,y+h*.63,0],[h*.262,y+h*.63,0],.051,c);
    ring(m,0,y+h*.63,0,h*.159,.034,gold,M.metal,0,TAU,12);
    for(const s of both)rod(m,[s*h*.174,y+h*.41,0],[-s*h*.174,y+h*.84,0],.028,c);
  }

  function stained(m,x,y,z,w,h){
    arch(m,x,y,z,w,h,trim,pane,.29,.26,9);
    const top=y+h-w/2;
    face(m,x,(top+y)/2,z+.021,w*.79,top-y,0x405e6b,51);
    for(const s of [-1,0,1])face(m,x+s*w*.191,(top+y)/2,z+.06,.071,top-y,trim);
    for(let i=1;i<=5;i++)face(m,x,y+(top-y)*i/5,z+.073,w*.831,.073,trim);
    for(let i=1;i<6;i++){
      const a=i*Math.PI/6;
      rod(m,[x,top,z+.076],[x+w*.43*Math.cos(a),top+w*.43*Math.sin(a),z+.076],.032,trim);
    }
  }

  // Square lower belfry and octagonal upper stage. The corner lights
  // on the lantern alternate with open louvred arches.
  function tower(m){
    m.box(0,11.46,0,6.51,22.94,6.5,chalk,stucco);
    for(const [y,w] of [[.28,6.91],[9.67,7],[15.98,6.89],[22.87,7.19]]){
      m.box(0,y-.21,0,w-.21,.24,w-.2,0xdfd5bd);
      m.box(0,y,0,w,.21,w,trim);
      m.box(0,y+.151,0,w+.14,.105,w+.14,lead,M.metal);
    }
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*TAU/4);
      for(const s of both){
        ledge(f,s*2.85,4.84,3.251,.64,9.52,.149,trim);
        ledge(f,s*2.85,13.07,3.251,.54,5.61,.111,trim);
        ledge(f,s*2.85,19.5,3.251,.51,5.81,.122,trim);
      }
      stained(f,0,3.2,3.281,2.1,4.48);
      if(i%2)arch(f,0,10.81,3.28,2.49,4.29,trim,0xd3cdbc);
      else stained(f,0,10.81,3.28,2.14,4.24);
      arch(f,0,16.91,3.29,2.31,4.78,trim,black,.23,.186,9);
      for(let j=0;j<13;j++)face(f,0,17.1+j*.268,3.34,1.816,.113,lead);
    }
    m.turn([[22.88,3.31,chalk],[27.83,3.31,chalk],[27.98,3.53,trim],[28.17,3.58,trim],
      [28.34,3.63,lead]],8,stucco,false,true,TAU/16);
    for(let i=0;i<8;i++){
      const f=m.at(0,0,0,i*TAU/8);
      arch(f,0,23.54,3.083,1.38,3.64,trim,i%2?0xd4cfc0:black,.093,.164,7);
      if(!(i%2))for(let j=0;j<9;j++)face(f,0,23.76+j*.298,3.176,1.035,.13,steel);
    }
    const crown=[[28.29,3.61],[29.24,2.89],[29.79,1.51],[30.13,1.34],[30.61,1.63],
      [31.33,1.85],[31.99,1.62],[32.66,.768],[32.83,.749],[33.11,.814],[33.59,.531],[33.89,.144]];
    m.turn(crown.map(([y,r])=>[y,r,lead]),12,M.metal,false,true);
    for(let i=0;i<12;i++){
      const f=m.at(0,0,0,i*TAU/12);
      for(let j=1;j<crown.length;j++){
        const [y,r]=crown[j],[h,s]=crown[j-1];
        rod(f,[0,y,r],[0,h,s],.034,steel,M.metal,4);
      }
    }
    orb(m,0,33.96,0,.19,.207,gold,M.metal);
    cross(m,34,2.07);
  }

  function parish(m,q){
    // Wavy stepped gable, rose window and a raked tile roof over the nave.
    m.box(0,1.75,0,44.78,4.31,46.91,0x877b72,rubble);
    m.box(0,3.89,0,45.1,.23,47.26,snow,M.snow);
    stairs(m.at(0,0,30.18),5.99,4,6.9);
    const nave=m.at(0,4,-3.39);
    nave.box(0,5.13,0,18.19,10.27,29.3,chalk,stucco);
    nave.box(0,10.11,0,18.57,.428,29.61,trim);
    nave.box(0,.35,0,18.89,.68,29.59,0x9a8f84,rubble);
    hip(nave.at(0,0,0,TAU/4),0,10.25,0,30.14,19.27,6.26,1.61,0x525b60,tile);
    for(const s of both){
      const f=nave.at(0,0,0,s*TAU/4);
      for(let i=-2;i<=2;i++){
        stained(f,4.84*i,2.36,9.129,2.27,5.69);
        ledge(f,4.84*i+2.42,5.14,9.19,.39,9.56,.161,trim);
      }
      for(let i=-19;i<=19;i++)face(f,.723*i,9.43,9.134,.59,.471,0xd5ccba);
    }
    const facade=nave.at(0,0,14.18);
    for(const s of both)tower(facade.at(s*8.46,0,0));
    facade.box(0,7.92,.59,12.42,15.92,4.51,chalk,stucco);
    facade.box(0,15.82,.64,12.37,.424,4.72,trim);
    const profile=[[0,21.14],[.7,21.03],[1.33,20.72],[2,20.11],[2.46,19.31],
      [3.18,19.21],[3.93,19],[4.57,18.68],[4.96,18.01],[5.41,16.64]];
    for(const s of both){
      const at=(i,z)=>[s*profile[i][0],profile[i][1],z];
      for(let i=1;i<profile.length;i++){
        const a=at(i-1,2.862),b=at(i,2.862),c=at(i,.77),d=at(i-1,.77);
        const [l,r,u,v]=s>0?[a,b,d,c]:[b,a,c,d];
        facade.quad(r,l,[l[0],15.78,l[2]],[r[0],15.78,r[2]],chalk,stucco);
        facade.quad(l,r,v,u,lead,M.metal);
        facade.quad(u,v,[v[0],15.78,v[2]],[u[0],15.78,u[2]],chalk,stucco);
        rod(facade,a,b,.149,trim);
      }
      arch(facade,s*2.41,13.19,2.886,.789,1.216,trim,pane,.113,.113);
      ledge(facade,s*1.68,2.65,2.88,.45,5.11,.316,trim);
      rod(facade,[s*1.95,5.01,3.19],[0,7.13,3.19],.181,trim);
    }
    arch(facade,0,.23,2.891,2.46,4.36,trim,0x775038,.235,.234);
    face(facade,0,2.11,2.943,.1,3.68,0x3e3028);
    arch(facade,0,16.73,2.889,1.647,3,trim,0xc0baac);
    cross(facade.at(0,21.03,1.89),0,2.37);
    facade.rod([0,9.96,2.87],[0,9.96,2.94],2.14,2.14,pane,51,24,true);
    for(const r of [.49,1.92,2.17])ring(facade,0,9.96,3.11,r,r>2?.16:.067,trim,M.matte,0,TAU,24);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      rod(facade,[.49*Math.cos(a),9.96+.49*Math.sin(a),3.12],[1.94*Math.cos(a),9.96+1.94*Math.sin(a),3.12],.049,silver);
    }
    for(const s of both){
      for(let i=0;i<5;i++){
        const x=s*(4+i*4.49);
        const f=m.at(x,4,22.87);
        f.box(0,1.75,0,1.13,3.68,1.11,0xb05a34,brick);
        f.box(0,3.51,0,1.33,.25,1.31,trim);
        hip(f,0,3.64,0,1.61,1.61,.77,.71,lead,M.metal);
        if(!i)continue;
        for(let l=1;l<15;l++)face(f,-s*l*.298,1.23,.12,.075,2.47,steel);
        for(const y of [.42,2.09])f.box(-s*2.24,y,0,4.5,.124,.198,steel,M.metal);
      }
      for(let i=0;i<5;i++)birch(m.at(s*q(15.1,20.64),4,-15.8+i*8),q,q(8,16));
    }
  }

  function pylon(m,s){
    // The pair of inclined trestles carries a reversible cable tow.
    const tip=[0,12.62,-3.28*s];
    for(const d of both){
      const p=[d*1.12,-2.16,0],u=[d*.4,12.62,-3.28*s];
      m.rod(p,u,.188,.104,silver,M.metal,6);
      m.rod(p,[d*1.12,.62,0],.47,.454,steel,M.metal,8,true);
      rod(m,[d*.392,12.51,-3.2*s],[d*2.34,-2.82,5.67*s],.049,silver);
    }
    const p=(j,d)=>[(1.05-.065*j)*d,1.26*j,-s*(.47+.281*j)];
    for(let i=0;i<10;i++){
      const d=i%2?1:-1;
      rod(m,p(i,d),p(i+1,-d),.059,steel);
      rod(m,p(i,-1),p(i,1),.061,steel);
    }
    m.rod([-.417,tip[1],tip[2]],[.44,tip[1],tip[2]],.49,.49,0xe68c2e,M.paint,10,true);
    m.box(0,13.41,-3.29*s,1.14,.258,1.59,steel,M.metal);
    m.box(0,13.66,-3.27*s,.19,.319,.19,0xf34021,M.light);
    flag(m.at(0,13.56,-3.27*s),3.29,1.95,[gold,blue]);
  }

  function boarder(m){
    const skin=0xd29067,ruby=0xea4e1b;
    const board=[[-.91,.18,.12],[-.65,.085,.235],[0,.073,.254],[.68,.104,.218],[.93,.187,.134]];
    for(let i=1;i<board.length;i++){
      const at=(j,s,y)=>[s*board[j][2],board[j][1]+y,board[j][0]];
      m.quad(at(i,-1,0),at(i,1,0),at(i-1,1,0),at(i-1,-1,0),ruby,M.paint);
      for(const s of both)m.quad(at(i-1,s,-.061),at(i-1,s,0),at(i,s,0),at(i,s,-.061),gold,M.paint);
    }
    for(const s of both){
      const knee=[-.077,.388,.246*s+.138],boot=[0,.124,.321*s];
      m.box(-.011,.088,.32*s,.371,.188,.181,black,M.fabric);
      m.rod(boot,knee,.079,.086,black,M.fabric);
      m.rod(knee,[.09,.698,.132*s],.097,.132,lead,M.fabric);
      const hand=[s*.17,1.229,.453];
      m.rod([s*.186,1.176,-.068],hand,.077,.054,black,M.fabric);
      orb(m,...hand,.063,.071,skin,M.matte,1,5);
    }
    m.turn([[.59,.195,lead,.094],[.717,.214,ruby,.078],[.873,.23,gold,.04],
      [1.124,.274,ruby,0,-.076],[1.23,.154,ruby,0,-.083]],7,M.fabric);
    orb(m,0,1.35,-.091,.143,.177,skin,M.matte,1,7);
    orb(m,0,1.46,-.106,.176,.141,blue,M.paint,1,7);
    rod(m,[-.32,1.23,.45],[.32,1.23,.45],.048,gold);
    const q=stream(389);
    for(const s of both){
      const spray=Array.from({length:26},(_,j)=>{
        const d=.48+j*.134,w=.104+.24*d;
        const h=q(.108,.491)*Math.sin(j*Math.PI/25)+.097;
        return [[s*(w-.17),-.07,-d],[s*w,h*.41,-d],[s*(w+.151),h,-d-.18]];
      });
      for(let j=1;j<spray.length;j++){
        const [a,b,c]=spray[j-1],[d,e,f]=spray[j];
        m.quad(a,b,e,d,0x78bacc,M.falls);
        if(q()<.73)m.quad(b,c,f,e,0xc0e5f1,M.falls);
        for(let l=0;l<3;l++){
          const x=f[0]+s*q(.034,.371),y=f[1]+q(-.152,.136),z=f[2]-q(0,.35);
          m.tri([x,y,z],[x+.04,y-.019,z-.088],[x+.013,y+.04,z-.064],snow,M.falls);
        }
      }
    }
  }

  function tow(world,m){
    const half=43;
    for(const s of both)pylon(m.at(0,0,s*half),s);
    const line=z=>12.14-.686*(1-(z/39.72)**2);
    for(const h of [0,.962])for(let i=-16;i<16;i++){
      const p=j=>[0,line(39.72*j/16)+h,39.72*j/16];
      rod(m,p(i),p(i+1),.045,steel);
    }
    // A long carve turns the rider under the cable before reversing.
    // The line pivots about the moving carrier, its other end stays in
    // the rider's hand as the board follows the current water height.
    const {x:ox,z:oz}=m;
    const state=(t,water)=>{
      const a=.27*t+.95,v=Math.cos(a),u=Math.sin(a);
      const z=29.2*u,x=6.9*v;
      const yaw=Math.atan2(-6.9*u,29.2*v);
      const sx=Math.sin(yaw),sz=Math.cos(yaw);
      const surface=d=>water?.height(ox+x+sx*d,oz+z+sz*d,t)??0;
      const fore=surface(.72),aft=surface(-.72);
      const pitch=Math.atan2(aft-fore,1.44);
      const y=Math.max(surface(0),(fore+aft)*.5)+.086;
      const pull=z+9.75*v,h=line(pull);
      const reach=.45*Math.cos(pitch)+1.23*Math.sin(pitch);
      const grip=[x+sx*reach,y+1.23*Math.cos(pitch)-.45*Math.sin(pitch),z+sz*reach];
      return {x,y,z,yaw,pull,h,pitch,grip};
    };
    const board=world.move(m,(t,water)=>{
      const {x,y,z,yaw,pitch}=state(t,water);
      return [x,y,z,yaw,pitch];
    });
    boarder(board);
    const car=world.move(m,t=>{
      const {pull,h}=state(t);
      return [0,h,pull,0];
    });
    car.box(0,.15,0,.39,.39,.71,0xff842e,M.paint);
    car.box(0,-.041,0,.21,.21,.41,steel,M.metal);
    const rope=world.move(m,(t,water)=>{
      const {grip:[x,y,z],pull,h}=state(t,water);
      return [0,h,pull,Math.atan2(x,z-pull),Math.atan2(h-y,Math.hypot(x,z-pull))];
    });
    rod(rope,[0,0,0],[0,0,9.52],.036,0xeacc91,M.fabric,4);
    // Opposed sliding half: the overlap takes up changes in wave height.
    const returnLine=world.move(m,(t,water)=>{
      const {grip:[x,y,z],pull,h}=state(t,water);
      return [x,y,z,Math.atan2(-x,pull-z),Math.atan2(y-h,Math.hypot(x,pull-z))];
    });
    rod(returnLine,[0,0,0],[0,0,8.48],.043,0xf9bd38,M.fabric,4);
  }

  function causeway(m,q){
    const h=t=>2.46+2.85*Math.sin(t*Math.PI);
    const p=(t,x,y)=>[x,h(t)+y,58*t];
    for(let i=0;i<25;i++){
      const u=i/25,v=(i+1)/25;
      m.quad(p(u,-2.38,0),p(v,-2.38,0),p(v,2.38,0),p(u,2.38,0),0xb6aaa0,ashlar);
      m.quad(p(u,-2.38,-.51),p(u,2.38,-.51),p(v,2.38,-.51),p(v,-2.38,-.51),0x6a6b66,ashlar);
      for(const s of both){
        const x=s*2.34;
        if(i%5===0){
          m.rod([x*.72,-4.18,58*u],p(u,x*.72,-.49),.69,.55,0x899093,ashlar,8);
          m.box(x*.72,h(u)-.742,58*u,1.44,.52,1.58,0xb4b3ad,ashlar);
        }
        m.quad(p(u,x,0),p(v,x,0),p(v,x,-.533),p(u,x,-.533),0xe5ded0,ashlar);
        rod(m,p(u,x,0),p(u,x,1.25),.061,lead);
        for(const y of [.53,1.21])rod(m,p(u,x,y),p(v,x,y),.066,y>.8?lamp:lead,y>.8?M.light:M.metal);
      }
      if(i%6===2)adult(m.at(...p(u,q(-1.91,1.91),0),q(0,TAU)),q(1.47,1.79),pick(q,coat));
    }
  }

  function openStage(m,q){
    m.box(0,.63,0,27,1.47,16.3,0x68594d,rubble);
    m.box(0,1.41,0,27.23,.181,16.5,larch,M.wood);
    const roof=(u,v)=>{
      const a=(u-.5)*Math.PI;
      return [Math.sin(a)*14.6*(1-.2*v),4.1+10*Math.cos(a)-5.49*v+3.33*v*Math.abs(Math.sin(a)),8.48-15*v];
    };
    for(let i=0;i<22;i++){
      const u=i/22,v=(i+1)/22;
      m.quad(roof(u,0),roof(v,0),roof(v,1),roof(u,1),i%2?0xa9d3dc:snow,M.fabric);
      rod(m,roof(u,0),roof(v,0),.183,steel);
      rod(m,roof(u,1),roof(v,1),.145,lead);
      rod(m,roof(u,0),roof(u,1),.125,steel);
      m.tri(roof(u,1),roof(v,1),[0,1.21,-6.52],0x835338,M.wood);
      if(i%2===1){
        const f=m.at(...roof(u,0));
        f.box(0,-.375,0,.142,.721,.16,black);
        f.rod([0,-.66,-.24],[0,-.66,.26],.324,.359,steel,M.metal,8);
        f.rod([0,-.66,.26],[0,-.66,.32],.33,.331,i%4===1?blue:lamp,M.light,8,true);
      }
    }
    for(const s of both){
      rod(m,[s*14.6,-.19,8.48],[s*14.6,4.11,8.48],.19,steel);
      m.box(s*10.36,3.98,7.36,1.71,4.94,1.27,black,M.metal);
      for(let i=0;i<3;i++)ring(m,s*10.36,2.39+1.48*i,8,.561,.079,lead);
    }
    stairs(m.at(0,0,11.51),4.92,1.52,3.37);
    for(const s of both)flag(m.at(s*13.9,0,10.43),9.62,3.83,[0xfccb18,0x147751,0xb53539]);
    relief(m.at(.23,4.14,-5.7),"SALA",2.63,trim,M.light);
    for(let i=0;i<7;i++)adult(m.at(q(-7,7),1.5,q(-1.7,6)),q(1.64,1.85),pick(q,coat));
  }

  function islands(world,q){
    const batch=world.base.batch,first=batch.count,start=batch.length;
    const great=islet(world,world.base.at(-14,0,-39),q,32,66,2.46,rime,83);
    const copse=islet(world,world.base.at(44,0,56,-.44),q,20,13,2.46,rime,43);
    // On the sheltered beach the sand is still exposed. The far side
    // and high ground carry the same dusting of snow as the mainland.
    for(let i=first*10;i<batch.count*10;i+=10){
      const v=batch.verts;
      if(v[i+9]!==turf)continue;
      const beach=v[i]<-34&&Math.abs(v[i+2]+39)<21;
      if(beach){v[i+6]=.89;v[i+7]=.76;v[i+8]=.56}
      v[i+9]=beach?M.sand:M.snow;
    }
    batch.flatMaterials(start);
    for(let i=0;i<24;i++){
      const a=i*2.4,r=q(.29,.82);
      fir(copse.at(r*13.9*Math.sin(a),0,8.89*r*Math.cos(a)),q,q(6,14),i%4===1);
    }
    causeway(world.base.at(1.2,0,-.4,Math.atan2(3,4)),q);
    openStage(great.at(-3,0,-4,TAU/4),q);
    // An apron, seating in arcs, and paths from both boat landings.
    great.box(13,-.018,-3.69,13.07,.129,28.64,0xb5ab9a,ashlar);
    for(let j=0;j<3;j++)for(let l=-3;l<=3;l++){
      const a=l*.198,r=12+j*2.6;
      const f=great.at(2.1+r*Math.cos(a),.052,r*Math.sin(a)-3.69,-TAU/4-a);
      seat(f);
    }
    for(const [x,z,u,v]of [[-21,-23,14,-23],[-21,23,14,23],[14,-23,14,-18],
      [14,10.6,14,23],[14,23,15.2,38.69]]){
      const length=Math.hypot(u-x,v-z);
      const path=great.at((x+u)/2,.031,(z+v)/2,Math.atan2(u-x,v-z));
      path.box(0,-.079,0,2.32,.161,length+1.24,0xbeb39b,ashlar);
      for(let j=2;j<length;j+=8.7){
        light(path.at(1.63,0,j-length/2),3.7,.51);
        adult(path.at(q(-.57,.57),0,j-length/2+.44,q(-.3,.3)),1.71,pick(q,coat));
      }
    }
    for(const s of both){
      const f=great.at(0,0,s*34);
      for(let i=0;i<26;i++){
        const a=i*2.4,r=q(.17,.95),x=Math.sin(a)*21*r,z=Math.cos(a)*17*r;
        if(Math.abs(x-14)<4||Math.abs(z+11*s)<2.78)continue;
        if(!(i%8))birch(f.at(x,0,z),q,q(6,12));
        else fir(f.at(x,0,z),q,q(7,19),i%3===0);
      }
      jetty(great.at(-21.09,0,23*s,-TAU/4),q,15.46,3.16,-1.47,true,4);
    }
    tow(world,world.base.at(-58,0,-36));
  }

  function harbour(world,m,q){
    // Coloured boat lockers are set behind a continuous timber veranda.
    for(const i of [-1,0,1]){
      const f=m.at(13.14*i,base,-.49+Math.abs(i)*1.6,-i*.18);
      const c=[0xc05539,0xe29d3c,0x296f79][i+1];
      f.box(0,3.376,0,11.67,7.44,11.49,c,M.wood);
      f.box(0,6.99,0,11.83,.263,11.91,trim,M.wood);
      hip(f,0,7.12,0,12.88,12.91,4.11,.26,lead,M.metal);
      f.box(0,3.67,6.92,12.24,.23,3.13,lead,M.metal);
      f.box(0,3.82,6.94,12.28,.116,3.15,snow,M.snow);
      for(const s of both){
        const side=f.at(0,0,0,s*TAU/4);
        for(let l=-1;l<=1;l++)windowBay(side,l*3.48,4.97,5.876,1.81,2.52,trim,pane);
        for(const z of [1.01,3.23,5.67])rod(side,[-5.74,z,5.88],[5.74,z,5.88],.063,trim);
      }
      for(let j=0;j<28;j++)face(f,0,.14+.246*j,5.761,11.71,.031,tint(c,.73));
      for(let j=-2;j<=2;j++){
        windowBay(f,2.23*j,5.42,5.786,1.62,1.71,trim,pane);
        f.box(2.23*j,.17,7.01,2.34,.32,3.48,larch,M.wood);
        if(!j)continue;
        const x=2.61*j;
        f.box(x,1.93,8.29,.21,3.29,.23,trim,M.wood);
        for(const s of both)rod(f,[x,2.94,8.29],[x+s*.74,3.57,8.29],.081,trim,M.wood);
      }
      for(const s of both){
        const x=s*2.71;
        face(f,x,1.69,5.786,4.28,3.36,trim,M.wood);
        face(f,x,1.69,5.819,3.94,3.19,tint(c,.71),M.wood);
        for(const d of both)rod(f,[x+1.79*d,.28,5.87],[x-1.79*d,3.18,5.87],.079,trim,M.wood);
      }
    }
    for(const s of both){
      jetty(m.at(9.43*s,base,10),q,22.26,3.37,-.42,true,3);
      moor(world,m.at(s*15.35,0,30.46,.21*s),q,s>0?blue:gold,steel);
      moor(world,m.at(s*3.46,0,29.13,s*.38),q,0xdf4e39,lead,false);
      light(m.at(22.28*s,base,9.3),6.14,1.42);
    }
    flag(m.at(0,base,9.33),12.71,5.02,[0xfccb18,0x147751,0xb53539]);
  }

  // The adjoining lake Zarasaitis has its own three-tier diving tower.
  // Bring the swimming enclosure into the sheltered return cove.
  function baths(world,m,q){
    const stone=0xceb79c;
    for(const s of both){
      jetty(m.at(13.31*s,base,-8.92),q,16.96,2.52,-.32,true,2);
      for(const x of [11.98,14.61])m.ladder(s*x,8.31,-.51,1.08,silver);
    }
    const f=m.at(13.34,0,5.48,-.48);
    f.box(0,4.52,0,1.41,10.64,1.15,stone,ashlar);
    let low=.87;
    for(const [h,l] of [[4.12,2.99],[6.88,3.8],[10,5.11]]){
      const z=l*.5-1.42;
      f.box(0,h-.19,z,3.17,.38,l+2.84,stone,ashlar);
      f.box(0,h-.056,z,3.27,.14,l+2.93,trim);
      f.box(0,h-.21,l,.78,.28,.044,blue,M.paint);
      for(const s of both){
        const x=s*1.52;
        rod(f,[x,-.011+h,-2.61],[x,h+1.12,-2.61],.073,steel);
        for(let i=0;i<5;i++){
          const a=(i+1)*(l+2.09)/5-2.61;
          rod(f,[x,h,a],[x,h+1.11,a],.052,steel);
        }
        for(const y of [.5,1.1])rod(f,[x,h+y,-2.61],[x,h+y,l-.52],.055,steel);
        rod(f,[s*.67,h-1.29,.34],[s*.67,h-.39,l*.431],.12,stone,M.matte,6);
      }
      f.ladder(0,-2.81,low,h,silver);
      low=h;
    }
    // Floating lane dividers ride the local wave slope in short lengths.
    for(let i=0;i<6;i++){
      const f=world.move(m.at(-9.85+i*3.94,0,4.43),()=>[0,.085,0,TAU/4],{length:3.94,beam:4.7,draft:.096});
      for(const x of [-2.27,0,2.27]){
        rod(f,[x,0,-1.98],[x,0,1.98],.049,silver,M.fabric,4);
        for(let j=0;j<7;j++){
          const c=j%2?chalk:i===0||i===5?0xde3628:0x1d94c3;
          const z=(j-3)*.562;
          f.rod([x,0,z-.232],[x,0,z+.232],.14,.14,c,M.paint,6,true);
        }
      }
    }
  }

  function statues(m,q){
    // Three pierced granite fins in the lakeside sculpture garden.
    for(const i of [-1,0,1]){
      const f=m.at(i*13.9,base,1.9*Math.abs(i),i*.36);
      const h=i?7.34:11.92;
      f.turn([[-.7,4.8,slate],[.53,4.74,slate],[.87,4.4,0xbfb8a7]],10,rubble,false);
      f.turn([[.83,3.35,0xacb4ae],[1.13,3.36,snow],[1.31,2.7,rime]],10,ashlar,false);
      const edge=(t,u)=>{
        const x=Math.sin(t*TAU)*(.69+.31*Math.cos(t*TAU))*.34*h;
        const y=.5*h*(1+Math.cos(t*TAU))+1.31;
        return [x+u*Math.sin(t*TAU),y+u*Math.cos(t*TAU),Math.sin(t*TAU*2)*.79];
      };
      for(let j=0;j<32;j++){
        const a=j/32,b=(j+1)/32;
        const c=j%4?0x8e8d86:0xaaada5;
        rod(f,edge(a,0),edge(b,0),.706,c,M.rock,7);
        rod(f,edge(a,.739),edge(b,.739),.073,lamp,M.light,4);
      }
      orb(f,0,h*.5+1,0,h*.126,h*.197,gold,M.metal,.87,13);
      rod(f,[0,1.13,0],[0,h*.42,0],.115,steel);
      seat(f.at(-4.77,0,5.63));
      light(f.at(4.39,0,4.28),4.12);
      for(let j=0;j<3;j++)adult(f.at(q(-3.1,3.6),0,q(4.37,6.63),q(-2,2)),q(1.47,1.84),pick(q,coat));
    }
  }

  function marker(m){
    m.turn([[-.41,3.11,black],[.32,3.14,steel],[.41,3.07,blue],[.63,2.94,silver]],12,M.metal,false);
    const p=(j,r,y)=>[Math.sin(j*TAU/24)*r,y+.76*Math.sin(j*TAU/24),Math.cos(j*TAU/24)*r];
    for(let i=0;i<24;i++){
      m.quad(p(i,2.14,6.34),p(i+1,2.14,6.34),p(i+1,3.57,6.34),p(i,3.57,6.34),gold,M.wood);
      for(const r of [2.14,3.57]){
        rod(m,p(i,r,6.19),p(i+1,r,6.19),.17,blue);
        rod(m,p(i,r,7.13),p(i+1,r,7.13),.082,snow,M.light);
        if(!(i%2))rod(m,p(i,r,6.1),p(i,r,7.12),.065,silver);
      }
      if(!(i%4))for(const s of both){
        const [x,,z]=p(i,2.15-s*.81,0);
        rod(m,[x,.61,z],p(i,2.79+s*.55,6.13),.151,steel);
        rod(m,[x,.61,z],[x,.89,z],.234,blue,M.paint);
      }
    }
  }

  cities.zarasai=world=>{
    const q=stream(world.seed+70191);
    const bluff=spot(world,.115,69.5);
    const church=spot(world,.297,88,.13);
    const port=spot(world,.769,96),park=spot(world,.397,75);
    for(const [a,r]of [[bluff,45],[church,39],[port,44],[park,29]])world.occupy(a,r,1);
    shore(world,bluff,church,port,park,q);
    headland(bluff,q);
    const first=bluff.batch.count,moving=world.parts.length;
    walkway(world,bluff,q);
    SeaRace.scenicView?.landmark(world,bluff,first,moving);
    if(world.viewpoint){
      // Include both the nameplate and the far rail at the two limits
      // of the slow preview orbit, including narrow split screens.
      const v=world.viewpoint;
      v.width=61.75;
      v.distance=68.5;
      v.x+=bluff.c*.91;
      v.z-=bluff.s*.91;
    }
    parish(church.at(0,base,0),q);
    harbour(world,port,q);
    statues(park,q);
    islands(world,q);
    baths(world,spot(world,.58,61),q);
  };
  k.shore.zarasaiMark=marker;
  k.shore.zarasaiPlatform=(m,q)=>walkway(null,m,q);
})();
