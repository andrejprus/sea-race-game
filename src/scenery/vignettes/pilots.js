"use strict";

(()=>{
  const {scene,sea,shore,companion,M,C,TAU,both,PI,sin,cos,ease,show,clamp,splash,jet,plume}=SeaRace.sceneryKit.vignettes;

  // 19 · A drowned exit ramp. The red lens dims when the amber relay
  // engages, followed by the lower greens and the arrow over the ramp.
  scene("delta","trafficLight",sea(13.2,12.6,{
    layout:t=>t.difficulty==="novice"?{station:45,side:1}:null
  }),m=>{
    m.box(0,.27,-1,18.3,1.43,12.7,C.iron,M.rock);
    for(const z of both) {
      const top=5.34*z-1.0*(1-z);
      const slab=m.at(0,.97,top,z>0?0:PI);
      slab.quad([-8.1,0,0],[8.1,0,0],[7.3,-1.7,2.1],[-6.3,-1.61,2.86],C.iron,M.rock);
      for(const x of [-3.1,3.1])slab.line([x,.02,0],[x,-1.29,1.96],.12,C.ivory,M.paint);
      for(const x of [-6.9,6.9])slab.post(x,0,-3.84,.1,.79,C.slate,M.rock);
    }
    for(const s of both) {
      m.box(s*8.6,1.2,-1,.71,1.01,12.5,C.bone,M.rock);
      m.box(s*8.6,1.75,-1,.65,.16,12.42,C.amber,M.paint);
      m.post(7*s,.5,-3.3,11.3,.24,C.steel);
      m.post(7*s,.5,-1,2.1,.71,C.slate,M.rock);
      m.line([7*s,7.4,.5],[3.6*s,10.36,.5],.15,C.steel);
      if(m.mid)for(let j=-1;j<3;j++)
        m.box(3.1*s,1.013,3.55-2.4*j,.19,.018,1.44,C.ivory,M.paint);
    }
    m.box(0,10.61,.5,14.73,.61,.54,C.steel,M.metal);
    m.box(0,10,.5,5.3,3.4,.67,0x195d5c,M.paint);
    const arrow=m.act((p,w)=>[0,0,.7*show(p,w,.12,.19)]);
    for(const s of both) {
      arrow.line([.26,10+s*.99,.44],[1.65,10,.44],.23,C.mint,M.light);
    }
    arrow.line([-1.66,10,.44],[1.68,10,.44],.19,C.mint,M.light);
    const colors=[C.scarlet,C.amber,C.mint];
    const lights=colors.map((_,i)=>m.act((p,w)=>{
      const state=i===0?1-ease(w,.03,.21):i===1?ease(w,0,.18)*(1-ease(p,.08,.14)):show(p,w,.09,.16);
      return [0,0,.72*state];
    }));
    for(const s of both) {
      m.box(5.18*s,7.52,.5,2.18,5.73,1.18,C.navy,M.paint);
      for(const [j,color] of colors.entries()) {
        const x=5.18*s,y=9.19-1.68*j;
        m.rod([x,y,.98],[x,y,1.19],.74,.72,C.ink,M.metal,m.n(13,9,7),true);
        lights[j].rod([x,y,.66],[x,y,.77],.57,.58,color,M.light,m.n(13,9,7),true);
        if(m.mid) {
          m.box(x,y+.71,1.38,1.61,.095,.85,C.iron,M.metal);
          m.box(x+.81*s,y+.35,1.23,.09,.7,.56,C.iron,M.metal);
        }
      }
      if(m.near)m.ladder(s*7,1.24,2.1,10.31);
    }
  });

  // Twin storm outfalls. The slide gates rise successively, directing two
  // streams into one fan of turbulent water.
  scene("delta","drain",sea(14.5,13.2),m=>{
    m.box(0,2.87,-4.95,21,11.22,5,C.slate,M.rock);
    m.box(0,8.55,-4.95,21.64,.8,5.84,C.bone,M.rock);
    m.box(0,.56,-4.85,21.35,1.27,5.33,0x535f5b,M.rock);
    if(m.near)m.ladder(0,-2.36,1.12,8.93);
    for(const s of both) {
      m.rock(s*10.79,-2.89,-4.9,1.82,5.01,2.45,C.rock);
      m.rod([s*4.86,4.82,-7.12],[s*4.86,-2.39,-11.27],2.08,1.94,C.iron,M.metal,10);
      const o=m.at(s*5.4,4.87,-2.61,-s*.54);
      o.rod([0,0,-1.7],[0,0,1.18],2.68,2.52,C.iron,M.metal,m.n(16,12,8),true);
      o.rod([0,0,1.12],[0,0,1.24],2.04,2.04,C.ink,M.matte,m.n(16,12,8),true);
      o.ring(0,0,1.42,2.25,2.25,.25,C.steel);
      const start=s<0?.02:.095;
      const gate=o.act((p,w)=>[0,4.35*show(p,w,start,start+.24),0]);
      gate.box(0,0,1.56,4.27,4.11,.29,C.rust,M.metal);
      if(m.mid)for(const y of [-1.6,0,1.6])gate.box(0,y,1.74,4.38,.22,.21,C.amber,M.paint);
      for(const j of both)o.box(j*2.35,1.26,1.65,.31,8.5,.51,C.steel,M.metal);
      jet(o.at(0,-1.03,1.42),0,-4.23,9.81,1.08,.94,start+.037);
      if(m.near)for(const t of both)jet(o.at(t*.88,-1.22,1.29),t*.24,-4.16,9.92,.74,.36,start+.04);
      o.box(0,5.7,1.64,5.32,.56,.67,C.navy,M.metal);
      o.post(0,1.6,5.87,6.83,.41,C.amber,M.light);
    }
    splash(m.at(0,0,6.52),.18,6.23,2.99);
  });

  // 09 · The landmark owns the primary fissure and its moving slab. Here
  // separate teeth peel from the arch, first left then right, as the
  // lightning-shaped line of fresh blue ice reaches their roots.
  scene("ice","fissure",sea(19.2,21.8,{aim:13}),m=>{
    // A lateral ice cave frames the break against its dark blue interior.
    for(const s of both) {
      m.rock(s*13.39,-3.93,-1.7,4.88,16.91,7.77,0x82c4e3,M.ice);
      m.rock(s*15.32,-2.61,-2.8,2.52,18.55,3.54,C.ice,M.ice);
      for(let j=0;j<m.n(5,3,2);j++)
        m.rock(s*(13.04+1.98*sin(j)),-1.18,6.53+j*.78,1.95,2.7+.61*sin(j),1.73,C.ice,M.ice);
    }
    const n=m.n(18,12,8),p=(i,y,z)=> {
      const x=29*(i/n-.5);
      return [x,14.12-.041*x*x+y,z];
    };
    for(let i=0;i<n;i++) {
      const h=5.1+1.35*sin(.834*i);
      m.quad(p(i,0,-6),p(i,0,3),p(i+1,0,3),p(i+1,0,-6),0x358db0,M.ice);
      for(const z of [-6,3])m.quad(p(i,0,z),p(i+1,0,z),p(i+1,5.2,z),p(i,5.2,z),
        i%2?0xa4dbed:0x9ed3e6,M.ice);
      m.quad(p(i,5.2,-6),p(i+1,5.2,-6),p(i+1,5.2,3),p(i,5.2,3),C.foam,M.snow);
      if(m.mid)m.line(p(i,h*.77,3.04),p(i+1,h*.83,3.04),.17,C.foam,M.ice);
    }
    const count=m.n(5,4,3);
    for(let i=0;i<count;i++) {
      const x=22*((i+.5)/count-.5),y=14.32-.041*x*x,dx=11/count;
      const start=.037+.26*i/(count-1);
      const piece=m.at(x,y,0).act((p,w,r)=>{
        const u=clamp((p-start-.106)*2.87);
        return [.65*u*sin(i),-(y+2.01)*u*u,0,.065*u,0,(r?.11:.43)*u*(i%2?.91:-1),
          1-ease(u,.86,1)];
      });
      const scar=m.act((p,w)=>[0,0,0,0,0,0,1,1,.75+.29*show(p,w,start,start+.09)]);
      for(const s of both) {
        const tooth=piece.at(0,0,s*4.86-1.5);
        const edge=m.at(x,y,s*4.49-1.5);
        edge.line([-dx,.79,0],[dx,.37,0],.84,C.ice,M.ice);
        edge.line([0,.31,0],[0,.32,-s*4.77],.81,C.ice,M.ice);
        for(const j of both) {
          const X=j*dx*.51;
          tooth.post(X,0,-3.56-1.04*cos(i+j),.13,.061,C.ice,M.ice,.71,m.n(6,5,4));
          tooth.post(X,0,.08,1.61,.81,0xd1f9ff,M.snow,.5,5);
        }
        scar.at(x,y+1.44,s*4.79-1.5).tube([[-dx,-.52,0],[-.4,-.23,.11],
          [.1,1.21,.06],[dx,.94,0]],.23,0x24779f,M.ice);
      }
    }
    splash(m.at(-.5,0,4.8),.4,9.67,4.13);
  });
  scene("ice","calving",companion("ice","ice-calving",{
    // Let the shortest alternate line clear the gallery before the tip.
    // The longer approach rounds the ice wall much later. Tip after
    // the bend to leave the full break and its wake inside the lens.
    lead:t=>t.reverse?undefined:({novice:245,pro:149})[t.difficulty],
  }),m=>{
    // The existing calving display tips forward at clock 10.4. One wave
    // moves away from its foot into the open shelf and breaks into foam.
    splash(m.at(3.2,0,5.36),.235,7.21,5.9);
    const wake=m.float((p,w)=>{
      const q=ease(p,.21,.82);
      return [2.4-.7*q,0,3.4+7.86*q,0,0,0,.45+.54*q,show(p,w,.2,.35)*(1-ease(p,.72,.92)),1];
    });
    const n=m.n(18,12,8);
    for(let i=0;i<n;i++) {
      const a=PI*(i/n-.5),b=PI*((i+1)/n-.5);
      const k=(u,j)=>[sin(u)*8,cos(u)*j-.24,2.25*cos(u)+j*.17-2.33-.14*(j-2.5)**2];
      wake.quad(k(a,0),k(b,0),k(b,2.88),k(a,2.88),C.surge,M.falls);
      wake.quad(k(a,2.86),k(b,2.86),k(b,3.55),k(a,3.55),C.foam,M.falls);
      wake.quad(k(a,3.51),k(b,3.51),k(b,0),k(a,0),C.spray,M.falls);
    }
  });

  // 04 · A patrol skiff crosses a side pool under the startled egrets.
  // The visiting boat carries a caged propeller and two survey seats.
  scene("mangrove","airboat",sea(17.2,6.8,{station:34,
    layout:t=>t.difficulty==="legend"?{station:t.venue.split-1,side:1}:null,
    path:p=>{
      const u=ease(p),h=sin(PI*u);
      return [-12+24*u,.07*h,2.4*sin(PI*u),Math.atan2(24,7.54*cos(PI*u)),-.061*h,.075*h];
    }}),m=>{
    const skiff=m.craft(7.21,3.23,.29);
    skiff.wake(8,3.71);
    const deck=skiff.hull(7.21,3.23,.6,.29,C.amber,false);
    for(const s of both) {
      deck.box(s*1.52,.26,0,.21,.61,6.22,C.pine,M.paint);
      const chair=deck.at(s*.58,0,.23);
      chair.box(0,.19,-.09,.72,.39,.61,C.iron,M.paint);
      chair.box(0,.61,-.35,.72,.77,.13,C.terra,M.fabric);
      chair.person(s>0?C.amber:C.sage,{crouch:.4,lean:.19,hands:[[-.2,.92,.6],[.2,.92,.6]],cap:C.ivory});
      chair.box(0,.81,.65,.72,.32,.14,C.navy,M.metal);
      chair.post(0,.61,.02,.72,.074,C.iron);
    }
    const fan=deck.at(0,1.65,-2.38);
    for(const s of both) {
      fan.ring(0,0,s*.42,1.55,1.55,.078,C.ink);
      fan.line([s*1.01,-1.62,0],[0,0,0],.13,C.steel);
      fan.box(.49*s,0,-.61,.086,2.56,.63,C.scarlet,M.paint);
    }
    const n=m.n(18,10,7);
    for(let k=0;k<n;k++) {
      const x=1.55*cos(TAU*k/n),y=1.55*sin(TAU*k/n);
      fan.tube([[x,y,.43],[x,y,-.43],[0,0,-.45]],.033,C.steel);
    }
    const blade=fan.act((p,w,r)=>[0,0,0,0,0,(r?5:28)*PI*p]);
    blade.line([0,0,-.43],[0,0,.45],.21,C.ivory);
    for(let j=0;j<3;j++) {
      const a=TAU*j/3;
      blade.line([0,0,0],[1.36*cos(a),1.36*sin(a),0],.18,C.oak,M.wood,.11);
    }
    for(const s of both) {
      const flock=m.act((p,w)=>{
        const u=ease(p,.19,.89);
        return [s*(3+6*u),.17+4.4*u,8.32-7.91*u,s*.74,-.29*u,-s*.31*u];
      });
      const wings=flock.act((p,w,r)=>[0,.21,0,0,0,0,1,.97+(r?.11:.75)*sin(11*PI*p)*w,1]);
      for(let i=0;i<m.n(4,3,2);i++) {
        const f=flock.at(i*.98,.054*cos(i),-1.35*i);
        const wing=wings.at(i*.98,.054*cos(i),-1.35*i);
        f.orb(0,.17,0,.2,.19,.48,C.foam,M.leaf,5);
        f.line([0,.27,.39],[0,.32,.91],.061,C.amber,M.paint,.024);
        for(const d of both) {
          wing.tri([0,.07,.22],[0,.06,-.46],[d*.64,.41,-.16],C.paper,M.fabric);
          wing.tri([d*.64,.41,-.16],[0,.06,-.46],[d*.94,.29,-.52],C.ice,M.fabric);
        }
      }
    }
  });

  scene("mangrove","crocodile",sea(10.3,4.2,{
    lead:t=>t.reverse?undefined:({rookie:56,sport:100})[t.difficulty],
    path:p=>{
      const u=ease(p,.08,.86),k=ease(p,.18,.62);
      return [-3.6+7.2*u,.17-2.19*k,1.7*sin(u*PI),Math.atan2(7.2,5.34*cos(u*PI)),.34*sin(k*PI),0];
    }}),m=>{
    const swim=m.float();
    const skin=0x5c6e37,belly=0xb3a472,ridge=0x344526;
    swim.orb(0,0,0,.9,.51,1.89,skin,M.leaf);
    const head=swim.at(0,.21,1.62);
    head.orb(0,.08,.68,.59,.32,1.13,skin,M.leaf);
    head.orb(0,-.04,1.64,.41,.19,.91,belly);
    head.orb(0,.14,1.64,.45,.16,.89,skin);
    for(const s of both) {
      head.orb(s*.33,.36,.71,.18,.2,.26,skin);
      head.orb(s*.366,.43,.84,.105,.093,.13,C.amber,M.glass,5);
      head.orb(s*.397,.44,.93,.048,.083,.061,C.ink,M.glass,5);
      head.post(s*.16,2.27,.22,.33,.079,ridge);
      if(m.near)for(let k=0;k<6;k++)
        head.post(s*(.398-.011*k),1.23+.16*k,-.045,.099,.009,C.ivory,M.matte,.061,4);
      for(const a of both) {
        const limb=swim.at(s*.51,.01,a*.92);
        limb.line([0,0,0],[s*.69,.09,.31*a],.19,skin,M.leaf,.21);
        limb.line([s*.69,.09,.31*a],[s*.79,-.29,.31*a-.61],.15,skin,M.leaf,.1);
      }
      for(let j=0;j<m.n(9,6,4);j++) {
        const z=1.28-2.5*j/(m.n(9,6,4)-1);
        swim.post(s*.33,z,.18,.71-.16*z*z,.2,ridge,M.leaf,.041,4);
      }
    }
    const tail=swim.at(0,0,-1.29).act(p=>[0,0,0,.45*sin(4*PI*p)]);
    tail.line([0,0,0],[0,0,-1.43],.48,skin,M.leaf,.24);
    tail.line([0,0,-1.43],[.37,.03,-2.32],.241,skin,M.leaf,.052);
    for(let i=0;i<5;i++)tail.post(0,-.26*i,.25,.69-.063*i,.16,ridge,M.leaf,.016,4);
    splash(m.at(.37,0,2.04),.26,4.19,1.49,.84);
    const ripple=m.float((p,w,r)=>{
      const [x,,z,yaw]=m.ctx.path(p,w,r);
      const k=(1-ease(p,.26,.56))*(.81+.19*sin(17*p));
      return [x,.124,z,yaw,0,0,k];
    });
    for(const d of both)for(let j=0;j<7;j++){
      const a=1.61-j*.91,b=1.06+j*.27;
      ripple.quad([b*d,.03,a],[(b+.34)*d,.04,a-.53],[(b+.56)*d,0,a-1.11],
        [(b+.19)*d,0,a-.79],j%2?C.spray:C.foam,M.spray);
      ripple.fleck(b*d,.21+.096*sin(j*2.39),a-.71,.21,.56,C.foam,M.falls);
      ripple.fleck((b+.29)*d,.18,a-.47,.137,.41,C.ice,M.spray);
    }
    for(const s of both) {
      m.rock(5.3*s,-4.22,-5.17,2.08,4.48,1.81,0x5e633a);
      if(m.mid)for(let k=0;k<5;k++) {
        const pad=m.at(4.44*s+1.15*cos(3.71*k),.09,-2.93+sin(k));
        pad.post(0,0,-.17,.055,.56,C.fern,M.leaf,.7,7);
        if(k%2===0)pad.fleck(.11,.18,0,.26,.38,C.rose,M.leaf);
      }
    }
    if(m.mid)for(const s of both)for(let j=0;j<11;j++) {
      const f=m.at(5.4*s+.79*cos(j),0,-5.27+.74*sin(j),j*1.57);
      f.line([0,-1.3,0],[0,1.75+.65*sin(4.2*j),.49],.093,0x6a863a,M.leaf,.021);
    }
  });

  // 14 · The overhead gate has independent admission logic. The side
  // basin exposes the lift of a whole trussed quay section from its piles.
  scene("industrial","lift",sea(17.2,24.4,{aim:11}),m=>{
    const span=11.77;
    const steel=0x284f68;
    const deck=m.at(0,2.13,0).act((p,w)=>[0,span*show(p,w,0,1/2.4),0]);
    deck.box(0,0,0,18.6,.68,5.14,C.iron,M.metal);
    for(const s of both) {
      const side=deck.at(0,0,2.62*s,s<0?PI:0);
      for(const y of [.34,3.41])side.box(0,y,0,18.98,.39,.61,C.amber,M.metal);
      for(let j=0;j<10;j++) {
        const x=-9.34+j*1.86;
        side.line([x,j%2?.31:3.37,0],[x+1.87,j%2?3.37:.31,0],.17,C.scarlet);
      }
      m.box(0,21.54,s*2.7,27.14,1.84,1.32,C.amber,M.metal);
      const drum=m.at(0,21.84,s*3.93,s<0?PI:0).act((p,w)=>[0,0,0,0,0,-s*TAU*show(p,w,0,1/2.4)]);
      for(const d of both) {
        const x=d*11.37,z=2.7*s;
        m.box(x,.65,z,3.45,3.99,4.43,C.slate,M.rock);
        m.box(x,11.76,z,1.16,19.1,1.46,steel,M.paint);
        m.box(x,20.23,z,3.88,1.31,1.87,C.ink,M.metal);
        m.line([x,10.48,z],[x+d*2.68,-2,z],.41,C.iron);
        m.post(x,z,22.43,23.62,.39,C.scarlet,M.light);
        if(m.mid)for(let k=0;k<8;k++)m.line([x,2.21*k+2.39,z],[x,2.21*k+4.62,0],.13,C.steel);
        const rope=m.at(8.76*d,20.82,z).act((p,w)=>[0,0,0,0,0,0,1,1-span*show(p,w,0,1/2.4)/15.38,1]);
        rope.post(0,0,-15.38,0,.13,C.ink);
        side.box(d*8.74,2.09,0,1.03,4.06,.81,C.amber,M.metal);
        side.post(d*8.74,.01,3.72,4.26,.43,C.ink);
        drum.line([d*1.51,0,0],[0,0,0],.21,C.scarlet);
        drum.line([0,d*1.51,0],[0,0,0],.17,C.amber);
      }
      const lamps=side.at(0,4.21,.06).act((p,w)=>[0,0,0,0,0,0,1,w,1]);
      for(const d of both)lamps.post(d*8.74,0,0,.94,.36,C.honey,M.light);
      drum.ring(0,0,0,1.69,1.69,.32,C.ink);
      drum.line([0,0,-1.66],[0,0,.51],.49,C.steel);
    }
    for(const s of both) {
      m.box(11.62*s,1.72,0,4.53,.81,9.66,C.iron,M.metal);
      for(const j of both)m.box(11.53*s,2.29,4.37*j,4.63,.37,.38,C.amber,M.paint);
    }
  });

  scene("industrial","containerDrop",sea(14.8,21.3,{draft:6,
    layout:t=>t.difficulty==="rookie"?{station:82,side:1}:null
  }),m=>{
    const iron=0x365568;
    for(const s of both) {
      m.box(s*9.23,-.27,0,1.1,3.55,17.2,C.slate,M.rock);
      m.box(0,-.36,s*8.19,19.6,2.72,.87,iron,M.metal);
      for(const j of both) {
        m.box(s*9.2,9.27,j*2.94,1.08,19.16,1.1,iron,M.metal);
        m.box(s*9.2,7.12,j*2.94,1.17,2.39,1.18,C.amber,M.paint);
        if(m.mid)for(let k=0;k<5;k++)m.line([s*9.2,3.15*k+1.9,j*2.97],[s*9.2,3.15*k+5.02,0],.16,C.steel);
      }
      m.box(0,18.93,s*2.92,21.64,1.91,1.28,C.amber,M.paint);
      m.box(0,19.94,s*2.92,21.73,.27,1.43,C.ink,M.metal);
      if(m.mid)for(let k=-8;k<=8;k+=2) {
        m.box(k,.94,s*8.21,1.31,.38,.96,C.honey,M.paint);
        m.line([k-.61,18.22,s*3.64],[k+.24,19.67,s*3.64],.22,C.ink);
      }
    }
    m.box(0,18.38,0,11.88,1.61,6.61,iron,M.paint);
    m.box(0,14.3,0,12.54,.63,2.79,C.amber,M.metal);
    for(const s of both)for(const j of both) {
      m.line([s*5.23,18.14,j*1.71],[s*5.23,14.59,j*1.06],.096,C.ink);
      const clutch=m.at(s*5.69,14.28,j*1.33).act(p=>[0,0,0,0,-1.47*j*ease(p,.04,.12)]);
      clutch.box(0,-.44,0,.53,.98,.17,C.steel,M.metal);
      clutch.box(0,-.91,-j*.21,.48,.21,.62,C.steel,M.metal);
    }
    // Ballistic fall to immersion followed by a damped rebound.
    const impact=.1+Math.sqrt(11.38/4.905)/4.7;
    const {x:ox,y:oy,z:oz}=m;
    const load=m.act((p,w,r,t,water)=>{
      const time=4.7*clamp(p-.1),after=4.7*Math.max(0,p-impact);
      const y=after>0?-1.26+Math.exp(-1.93*after)*(1.26*cos(4.06*after)-2.51*sin(4.06*after)):11.38-4.905*time*time;
      const heave=water?.height?clamp(water.height(ox,oz,t)-oy,-1.7,1.7)*ease(p,impact-.08,impact+.05):0;
      return [.81*ease(p,impact,.91),y+heave,1.11*ease(p,impact,.98),PI*.5+.27*ease(p,.15,.86),.17*sin(4.17*after)*Math.exp(-1.38*after),-.07*sin(PI*clamp(time))];
    });
    load.cargo(C.scarlet,12.19);
    for(const s of both)load.box(1.24*s,1.89,-3.26,.072,.69,2.82,C.ivory,M.paint);
    splash(m.at(0,0,.4),impact-.018,7.32,6.37,.97);
  });

  // 39 · As the bubble breaches the magma skin at the side of the
  // basalt nave, radial jets follow separate, staggered ballistic arcs.
  scene("caldera","lavaBubble",shore(14.5,17.4,{aim:7.7}),m=>{
    const shell=0x322c34;
    m.turn([[-3.73,12,shell],[.73,12.41,0x4d4647],[1.81,10.93,shell],
      [2.83,9.56,0x8c4123],[2.12,8.94,0xff6611]],m.n(16,12,9),M.rock,false);
    m.post(0,0,1.77,2.28,8.96,0xfa4a0f,M.lava);
    for(const s of both)for(let j=0;j<5;j++) {
      const a=s*(.22+.29*j),x=11.73*sin(a),z=-11.73*cos(a);
      const h=11.61-j*1.41+1.11*cos(4.21*j+s*.41);
      m.post(x,z,.59,h,1.88,shell,M.rock,1.71,6);
      if(m.mid)m.post(x,z,h,h+.24,1.67,0x9f4e31,M.rock,1.61,6);
    }
    const bubble=m.at(0,2.11,0).act((p,w)=>{
      const u=ease(p,0,.31),v=ease(p,.31,.43),k=(.16+.84*u)*(1-v)*w;
      return [0,2.73*u*(1-v),0,.41*u,0,0,k,k*(.61+u*.44),k];
    });
    bubble.orb(0,0,0,4.24,4.1,4.16,0xff801a,M.lava,m.n(13,9,6));
    bubble.orb(1.05,1.51,2.24,1.79,1.86,1.96,0xffde5f,M.lava);
    for(let i=0;i<m.n(5,4,3);i++) {
      const burst=m.act((p,w,r)=>{
        const t=clamp((p-.291-.026*i)*1.61);
        const size=(.26+.73*t)*w*(1-ease(t,.8,1))*ease(t,0,.056);
        return [0,5.16*(1-t)+2.19*t+(r?12:31)*t*(1-t),0,.37*t,0,0,size];
      });
      const n=m.n(11,8,5);
      for(let j=0;j<n;j++) {
        const a=TAU*j/n+.93*i,r=8.24+2.18*cos(4*j+i);
        burst.fleck(r*sin(a),2.71*sin(a*7.3),r*cos(a),.58+.21*cos(j),2.41,
          (j+i)%3?0xff6813:0xffd452,M.lava);
      }
    }
    plume(m.at(0,1.97,-.91),12.74,3.69,0x776b62,.4,.7);
  });

  scene("caldera","cooling",sea(17.3,35.6,{
    layout:t=>t.difficulty==="novice"?{station:78,side:-1}:null
  }),m=>{
    m.box(0,.41,0,27.56,3.74,14.49,C.slate,M.rock);
    for(const s of both) {
      const o=m.at(s*6.86,2.22,0);
      const start=s<0?.017:.141;
      const n=m.n(18,12,8);
      o.turn([[1.48,6.25,0x716565],[3.81,5.08,C.bone],[7.54,3.94,0xcac1b2],
        [11.49,3.67,0xd9cbb9],[14.07,4.16,C.slate],[14.27,4.17,C.bone],[14.88,4.37,C.terra],
        [15.52,4.42,C.terra],[15.56,3.92,C.ink],[12.35,3.21,C.ink]],n,M.rock,true,false);
      for(let k=0;k<n;k++) {
        const a=TAU*k/n;
        o.line([6.48*cos(a),0,6.48*sin(a)],[5.87*cos(a+.33),2.25,5.87*sin(a+.33)],.19,C.steel);
      }
      o.post(0,0,-.28,1.53,4.2,C.ink,M.metal);
      if(m.mid)for(const z of both) {
        o.tube([[0,.56,z*3.77],[0,.56,z*6.53],[-s*6.89,.56,z*6.53]],.43,C.rust);
        o.post(-4.84*s,z*4.6,.33,5.05,.48,C.steel);
      }
      const fan=o.at(0,15.34,0).act((p,w,r)=>[0,0,0,(r?PI:5*TAU)*p*ease(p,start,start+.14)]);
      for(let j=0;j<5;j++) {
        const f=fan.at(0,0,0,TAU*j/5);
        f.tri([0,0,0],[3.66,0,-.52],[2.99,.23,.69],C.steel,M.metal);
      }
      plume(o.at(0,15.44,0),16.7,5.87,C.foam,start,s*.51);
      o.line([-s*1.24,.68,5.82],[-s*1.24,.68,6.79],.76,C.iron,M.metal);
      jet(o.at(-s*1.24,.68,6.78),-s*1.21,-3.33,4.77,.67,.67,start);
    }
  });
})();
