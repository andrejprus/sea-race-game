"use strict";

(()=>{
  const {scene,shore,sea,sky,bed,hero,TAU,M,C,PI,sin,cos,min,max,atan2,
    ease,clamp,tint,mix,both,pulse,show,curve,splash,plume,jet,catapultStart,
    driftLeaves,cloudBank,curtain,pine,bollards,sash,gable}=SeaRace.sceneryKit.vignettes;

  // T06 · 23. The launch already housed in the flooded square uses the
  // same stroke. Open the net shutters and trail the wake from its transom.
  function windowLaunch(p,w){
    const u=w*ease(p,0,1/2.4);
    return [1.2*u,.17*sin(PI*u),-12.8+25*u,-.27*u,.036*sin(PI*u)];
  }
  // On the two short return loops the launch is in full view on the home straight.
  const launchFinish=t=>t.reverse&&(t.difficulty==="novice"||t.difficulty==="rookie");
  scene("backwater","windowBoat",hero("backwater",{path:windowLaunch,aim:7.6,
    finish:launchFinish,lead:t=>launchFinish(t)?184:undefined,
  }),m=>{
    const skiff=m.act();
    skiff.tube([[-1.11,1.31,-2.36],[-1.11,1.94,-2.36],[1.11,1.94,-2.36],
      [1.11,1.31,-2.36]],.074,C.cane,M.wood);
    skiff.wake(8.43,3.54,.063,.436);
    for(const s of both){
      const o=m.at(s*3.86,3.07,-6.14);
      const screen=o.act((p,w)=>[0,0,0,s*1.72*show(p,w,0,.108)]);
      screen.box(-1.85*s,2.52,0,3.74,.26,.23,C.cane,M.wood);
      screen.box(-1.85*s,-2.61,0,3.74,.26,.23,C.cane,M.wood);
      for(const d of both)screen.box(-1.85*s+1.79*d,0,0,.23,5.02,.23,C.cedar,M.wood);
      for(let j=1;j<=6;j++){
        const x=-s*.51*j;
        screen.line([x,-2.61,0],[x,2.51,0],.068,C.fern,M.fabric);
        screen.line([0,-3.19+.83*j,0],[-3.61*s,-3.19+.83*j,0],.054,C.fern,M.fabric);
      }
      if(m.mid)screen.line([0,-2.47,.15],[-3.64*s,2.47,.15],.11,C.oak,M.wood);
      const hook=skiff.at(1.33*s,0,-1.92).act((p,w)=>{
        const k=w*pulse(p,.081,.529);
        return [0,.121,0,0,0,0,k];
      });
      for(let j=0;j<m.n(24,14,9);j++) {
        const a=j/m.n(24,14,9);
        hook.fleck(s*(.29+1.16*a),.71*sin(a*PI),-3.68*a,.188,.74,C.ice,M.spray);
      }
    }
  });
  // Give the schools time to break the surface before the faster boats
  // pass overhead. The return bend opens up a little earlier.
  scene("backwater","shoal",bed(16.6,6.91,{height:2.99,
    lead:t=>t.difficulty==="novice"||t.difficulty==="rookie"?63:t.reverse?89:81,
  }),m=>{
    // A flooded street, its paving intact. Two schools peel away from
    // the centreline at different depths and break the surface briefly.
    m.box(0,-5.82,.11,21.73,1.14,16.91,C.iron,M.rock);
    for(const s of both){
      m.box(0,-5.08,7.56*s,21.81,.38,.54,C.bone,M.rock);
      if(m.mid)for(let j=-5;j<=5;j++)
        m.box(j*1.96,-5.22,5.87*s,1.79,.084,2.44,C.slate,M.rock);
      const school=m.act(p=>{
        const u=ease(p,.02,.72);
        return [s*(1.17+7.13*u),-3.26+.863*sin(u*PI),1.68+3.03*u,.39*s+s*1.26*u,-.19*cos(u*PI)];
      });
      const n=m.n(18,12,7);
      for(let j=0;j<n;j++){
        const x=(j%3-1)*.84,z=-1.24*Math.floor(j/3)-.31*Math.abs(x);
        school.at(x,.36*sin(j*2.7),z,.13*cos(j*2.4)).fish(.928+.19*cos(j),j%3?0x97c881:C.cane);
      }
      for(let j=0;j<3;j++){
        const jump=m.float((p,w)=>{
          const u=clamp((p-.11-.104*j)*3.91);
          return [s*(2.63+2.31*u),-.78+5.88*u*(1-u),.5+j*1.73,1.57*s,
            atan2(5.88*(2*u-1),2.31)];
        });
        jump.fish(.97-j*.09,j%2?C.amber:C.sage);
      }
      splash(m.at(s*4.74,0,2.48),.291,3.38,1.29,.82);
    }
    for(let i=-4;i<=4;i++)m.box(i*2.38,-5.19,.28,1.63,.118,.19,C.sand,M.paint);
  });

  // 35. A waterlogged automatic organ comes to life. The pinned roller
  // turns, valves lift, and steam is expelled above the brass horns.
  scene("carnival","calliope",shore(14.1,24.5,{
    lead:t=>t.reverse&&t.difficulty==="novice"?79:undefined,
  }),m=>{
    m.box(0,.15,0,21.31,4.87,10.44,C.cedar,M.wood);
    m.box(0,5.76,0,18.86,6.61,6.84,0x972d37,M.paint);
    for(const y of [2.83,6.89,8.94])m.box(0,y,0,19.28,.39,7.24,C.cane,M.wood);
    for(let j=-5;j<=5;j++){
      const x=j*1.61,h=13.38+1.14*Math.abs(j);
      m.post(x,-.61,7.88,h,.62,C.cane);
      m.post(x,-.61,h-1.11,h+.09,.63,C.honey,M.metal,.79);
      m.post(x,-.61,h+.07,h+.13,.53,C.ink,M.metal,.66);
      m.box(x,7.84,3.49,1.42,1.26,.41,C.ivory,M.paint);
    }
    for(let i=0;i<5;i++){
      const key=m.act((p,w,r)=>{
        const u=clamp((p-.08*i)/.52);
        return [0,w*(r?.43:.77)*pulse(u,0,1),0];
      });
      const x=(i-2)*3.22,y=13.38+2.28*Math.abs(i-2);
      key.post(x,3.84,6.84,8.26,.36,C.honey);
      key.post(x,3.84,8.27,8.69,.53,C.berry);
      const steam=m.at(x,y+.13,-.61).act((p,w,r,t,water)=>{
        const u=clamp((p-.08*i)/.51),k=pulse(u,0,1)*w;
        const [x,z]=m.wind(water,1.26*u);
        return [x,3.81*u,z,.57*u,0,0,k];
      });
      for(let j=0;j<m.n(5,4,3);j++)steam.orb(.54*cos(j),.81*j-1.86,.34*sin(j),
        .71+.09*j,1.08,.88,i%2?C.ice:C.ivory,M.veil,6);
    }
    const drum=m.at(0,4.82,3.74).act((p,w,r)=>[0,0,0,0,-TAU*p*(r?.53:1.41)]);
    drum.line([-6.98,0,0],[6.98,0,0],1.53,C.oak,M.wood);
    for(let j=-7;j<=7;j++){
      const a=j*1.36,x=.81*j;
      drum.line([x,1.33*sin(a),1.33*cos(a)],[x,1.79*sin(a),1.79*cos(a)],.133,C.honey);
    }
    for(const s of both) {
      m.line([s*7.83,3.06,4.34],[s*6.37,5.04,3.81],.43,C.iron);
      m.ring(s*7.94,4.8,3.68,.74,.74,.17,C.cane);
    }
  });
  scene("carnival","wheel",hero("carnival",{aim:25,
    lead:t=>!t.reverse&&t.difficulty==="rookie"?t.length:undefined}),m=>{
    // Each lamp remains on the rotating rim, while water drains from
    // consecutive observation cars as they leave the flooded sector.
    const n=m.n(32,24,16);
    const wheel=m.at(0,17,0).act((p,w,r,t)=>[0,0,0,0,0,.053*t+.32*show(p,w,0,1/2.4)]);
    const lamps=wheel.act((p,w)=>[0,0,0,0,0,0,1,1,.6+.4*show(p,w,.01,.16)]);
    for(let j=0;j<n;j++) {
      const a=TAU*j/n;
      for(const s of both) {
        const f=lamps.at(28*cos(a),28*sin(a),s*3.47);
        f.orb(0,0,0,.681,.681,.43,j%3?C.honey:C.mint,M.light,6);
        if(m.near)f.line([0,0,0],[1.27*cos(a),1.27*sin(a),-s*1.08],.131,C.iron);
      }
    }
    for(const s of both)splash(m.at(23.41*s,0,0),s>0?.047:.233,7.37,4.43,.883);
  });

  // 38. The transformer yard loses its three feeders in order. Separate
  // battery pilots keep the access stairs marked throughout the outage.
  scene("ash","blackout",shore(18.9,22.7),m=>{
    m.box(0,.35,0,30.77,4.26,14.01,C.rock,M.rock);
    for(let i=0;i<3;i++){
      const bay=m.at(9.49*(i-1),2.11,-.96);
      bay.box(0,5.06,0,8.49,10.32,7.67,0x6a5654,M.rock);
      bay.box(0,10.36,0,8.77,.51,8.11,C.steel,M.metal);
      const dark=bay.act((p,w)=>[0,0,.28*(1-show(p,w,.037*i,.037*i+.042))]);
      for(let j=0;j<3;j++)for(const s of both) {
        const x=s*1.84,y=2.14+j*2.77;
        sash(bay.at(x,y,3.89),2.97,1.93,dark.at(x,y,3.89),C.iron,C.amber);
      }
      for(const s of both){
        bay.post(1.74*s,0,10.31,14.13,.91,C.navy);
        for(let j=0;j<m.n(6,4,3);j++)bay.post(1.74*s,0,10.92+j*.48,11.09+j*.48,1.11,C.sage);
        bay.post(1.74*s,0,14.14,16.74,.23,C.steel);
      }
      bay.line([-1.77,16.64,0],[1.77,16.64,0],.129,C.ink);
      if(i<2)curve(bay,m.n(9,6,4),u=>[1.74+6.01*u,16.61-1.64*sin(PI*u),0],.091,.091,C.ink,M.metal,4);
      bay.post(0,4.78,.11,1.87,.14,C.steel);
      bay.post(0,4.78,1.84,2.34,.26,C.scarlet,M.light);
      const switchArm=bay.at(-1.74,16.43,0).act((p,w)=>[0,0,0,0,0,1.21*show(p,w,.037*i,.037*i+.119)]);
      switchArm.line([0,0,.34],[2.67,0,.34],.24,C.terra);
    }
  });
  scene("ash","exhaust",shore(16.7,30.9,{
    layout:t=>t.difficulty==="novice"?{station:79,side:1}:null
  }),m=>{
    m.box(0,.32,0,24.46,4.26,14.71,C.slate,M.rock);
    for(const s of both){
      const end=m.at(s*5.91,2.1,0);
      end.post(0,0,.01,8.72,3.91,C.iron);
      end.post(0,0,7.67,8.59,4.04,C.amber);
      end.post(0,0,8.71,8.87,3.79,C.ink);
      for(const d of both) {
        end.tube([[d*3.81,0,4.72],[d*3.81,5.56,4.72],[d*2.09,5.56,2.16]],.49,C.rust);
        end.ring(d*3.81,3.91,5.53,.81,.81,.133,C.scarlet);
      }
      const start=s>0?.163:.037;
      const hatch=end.at(0,8.94,-3.41).act((p,w)=>[0,0,0,0,-1.36*show(p,w,start,start+.11)]);
      hatch.post(0,3.43,-.01,.57,3.79,C.iron);
      hatch.ring(0,.66,3.41,3.31,3.31,.14,C.amber,M.paint,true);
      plume(end.at(0,8.51,.49),21.33,4.19,C.foam,start+.067,.51);
    }
  });

  // 85. Closing gates follow a service vessel out through a side lock.
  // The gates and tender stay away from both player paths even when
  // paused halfway through. The main chamber retains its separate controls.
  scene("suez","gate",sea(19.8,15.2,{
    layout:t=>t.difficulty==="pro"||t.difficulty==="legend"?{station:t.venue.split-2,side:-1}:null,
    path:p=>[0,0,-5.42+17.77*ease(p,0,.531)],
  }),m=>{
    for(const s of both) {
      const wall=m.at(s*8.46,0,0);
      wall.box(0,1.89,0,4.42,10.39,23.54,C.bone,M.rock);
      wall.box(0,7.16,0,4.52,.68,23.91,C.rock,M.rock);
      wall.at(0,7.43,-4.43).cabin(4.09,3.87,4.81,C.terra);
      const gate=wall.at(-s*2.31,0,0).act((p,w)=>[0,0,0,-s*1.49*(1-show(p,w,.461,.89))]);
      gate.box(-s*3.04,2.37,0,6.01,8.61,.71,C.iron,M.metal);
      for(let i=0;i<4;i++)gate.box(-s*3.04,2.11*i,.04,5.99,.26,1.13,C.amber,M.paint);
      gate.line([0,6.13,.72],[-s*5.81,.19,.72],.174,C.steel);
      wall.post(-s*2.31,0,-3.45,8.72,.44,C.iron);
      const stop=wall.act((p,w)=>[0,1.16*show(p,w,.389,.476),0]);
      stop.post(-s*2.31,0,7.52,8.59,.38,C.scarlet,M.light);
    }
    const t=m.craft(7.43,3.18,.59);
    t.wake(7.87,3.81,0,.568);
    t.hull(7.43,3.18,.94,.59,C.terra).cabin(2.46,2.03,4.21,C.ivory);
    t.at(0,3.01,-.74).mast(1.81,C.amber);
  });
  scene("suez","carRoof",sea(12.9,7.32,{draft:6.56}),m=>{
    m.box(0,-3.71,-.53,17.33,1.61,12.41,C.iron,M.rock);
    for(const s of both){
      const base=m.at(6.41*s,-2.89,-1.31,s*.18);
      base.car(s<0?C.amber:C.lagoon);
      m.post(s*7.86,-4.19,-3.61,4.43,.134,C.steel);
      m.box(s*7.86,3.89,-4.19,1.56,1.31,.19,C.lapis,M.paint);
      m.box(s*7.86,3.93,-4.04,1.16,.22,.132,C.paper,M.paint);
    }
    const roof=m.float((p,w,r)=>{
      const u=ease(p,.043,.584),t=max(0,p-.467);
      const rebound=Math.exp(-7.31*t)*sin(t*22.2);
      return [-1.25+3.91*u,-2.67+2.86*u+rebound,.81+2.94*t,-.73+.78*u,.54*(1-u),.14*rebound];
    });
    roof.box(0,.09,0,2.06,.21,4.02,0xd95634,M.paint);
    roof.box(0,.24,0,1.72,.14,3.71,C.paper,M.paint);
    roof.box(0,.32,0,1.34,.1,1.97,C.glass,M.glass);
    for(const s of both){
      roof.line([s*.94,-.44,2.41],[s*.88,.04,1.86],.074,C.scarlet);
      roof.line([s*.96,-.41,-2.27],[s*.88,.04,-1.86],.074,C.scarlet);
      roof.line([s*.78,.47,-1.76],[s*.78,.47,1.76],.067,C.steel);
    }
    splash(m.at(1.71,0,.74),.38,3.11,1.43,.86);
  });


  // T07 · 41. The garden specimen blooms low on the near bank, under
  // the glass roof of the larger conservatory. Veins and folded margins
  // turn with the sepals. The coloured lower lip remains a separate organ.
  function blade(m,length,width,color,arch,mat=M.leaf) {
    const n=m.n(13,8,5),r=m.n(6,4,2);
    const point=(u,v)=>{
      const w=sin(PI*(u*.982+.012))**.81,spread=width*v*w*(.56+.83*u);
      return [spread,arch*(.47*sin(PI*u)+.78*u*u)+width*.31*w*v*v,length*u];
    };
    for(let j=0;j<n;j++)for(let i=0;i<r;i++){
      const a=j/n,b=(j+1)/n,q=2*i/r-1,z=2*(i+1)/r-1;
      const shade=mix(tint(color,.67+.35*b),C.ivory,.08+.14*q*q);
      m.quad(point(a,q),point(a,z),point(b,z),point(b,q),shade,mat);
    }
    curve(m,n,u=>point(u,0),.044*width,.009*width,tint(color,1.31),mat,4);
    if(m.near)for(const d of both)for(let k=0;k<4;k++){
      const u=.18+k*.14;
      m.line(point(u,0),point(u+.13,d*.82),.018*width,tint(color,1.25),mat,.006*width);
    }
  }
  scene("orchid","orchid",shore(14.1,19.4),m=>{
    m.rock(0,-2.31,0,9.89,4.27,8.57,0x776847);
    m.tube([[.81,1,-1.31],[1.41,4.18,-1.67],[-.4,6.51,-.89],[0,8.09,.77]],.68,C.pine,M.leaf);
    for(let i=0;i<7;i++)
      blade(m.at(1.09,2.38+.14*i,-1.36,i*2.39),6.31+1.57*cos(i),1.81,i%2?C.fern:0x3e875a,1.86+1.73*cos(i));
    const head=m.at(0,8.11,.81);
    for(let i=0;i<5;i++){
      const start=.041*((i*3)%5);
      const petal=head.at(0,0,0,TAU*i/5+PI/5).act((p,w)=>{
        const u=show(p,w,start,start+.389);
        return [0,0,.26,0,-1.51+(i===2?.79:1.42)*u,0,.51+.49*u,1,1];
      });
      blade(petal,i===2?9.89:9.19,3.8,i%2?0xd4206b:0xec79be,.59,M.matte);
      if(m.mid)for(let j=0;j<7;j++){
        petal.orb(.91*cos(2.17*j),.19+.03*j,1.43+j*.411,.14,.091,.26,C.berry,M.matte,5);
      }
    }
    head.orb(0,.71,0,2.06,1.41,1.76,0xffc15d,M.matte);
    const lip=head.act((p,w)=>[0,.21,.53,0,-1.43+1.47*show(p,w,.203,.541)]);
    blade(lip,4.71,2.19,0xf24360,1.56,M.matte);
    for(const s of both)lip.orb(.49*s,1.24,2.67,.43,.67,1.48,C.honey,M.matte);
    driftLeaves(head.at(0,2.03,0),[C.rose,C.honey,C.ivory],6.42,5.87,.35);
  });

  function butterfly(m,hue,panels,at) {
    m=m.at(0,0,at);
    const size=.96;
    m.line([0,0,-.35*size],[0,0,.37*size],.057*size,C.ink,M.matte);
    for(const s of both){
      const wing=panels[s<0?0:1].at(0,0,at);
      const facet=(z,r,col,mat)=>{
        const a=[0,.02,z];
        const outline=[.03,.22,.52,.76,.98,.92,.79,.62,.31,.05];
        for(let i=0;i<outline.length-1;i++){
          const pt=j=>[outline[j]*r*s,.09*j*.081,z+r*(.081*j-.26)];
          wing.tri(a,pt(i),pt(i+1),col,mat);
        }
      };
      facet(.11,.96,C.ink,M.matte);
      facet(-.241,.71,C.ink,M.matte);
      for(const [d,z,h] of [[.527,.29,.26],[.41,-.172,.198]]) {
        wing.orb(d*s,.068,z,h*1.41,.026,h*.92,hue,M.matte,5);
        if(m.mid)wing.fleck(s*(d+.31),.092,z+.082,.072,.089,C.ivory,M.matte);
      }
    }
  }
  scene("orchid","butterflies",shore(17.6,15.2),m=>{
    m.rock(0,-2.81,-3.18,13.61,4.11,7.71,0x513f38);
    for(let i=-1;i<=1;i++){
      const stalk=m.at(7.43*i,1.21,-.12,i*.33),h=4.47-.81*i;
      stalk.line([0,-.31,-.57],[0,h,0],.24,C.pine,M.leaf);
      for(const s of both){
        blade(stalk.at(0,1.36,0,1.29*s),4.53,1.11,C.fern,-.78);
        blade(stalk.at(0,h,0,1.68*s),3.18,1.51,C.violet,1.46);
      }
      stalk.orb(0,h,0,1.14,.91,.94,C.amber,M.matte);
      const flight=stalk.act(p=>{
        const u=ease(p,.12+.07*i,.792+.08*i);
        return [-i*4.51*u+1.44*sin(u*TAU),h+1+5.33*u+.61*sin(10*u),8.56*u,-i*.73,-.37*cos(9*u)];
      });
      const n=m.n(4,3,2);
      const panels=both.map(s=>flight.act((p,w,r)=>[0,0,0,0,0,s*(.42+.69*cos(i*1.41+p*(r?18:43)))]));
      for(let j=0;j<n;j++)
        butterfly(flight,[0x00c5e1,0xfc6b2e,0xffdb4d,0xad63e7][(j+4+i)%4],panels,(j-(n-1)*.5)*1.83);
    }
  });

  // 42. A torn hinge remains attached to the bank. The crown falls
  // outward over a shallow side pool and never swings over a racing lane.
  function canopy(m,size) {
    const n=m.n(7,5,4);
    for(let j=0;j<n;j++) {
      const t=TAU*j/n,p=m.at(0,0,0,t);
      const y=size*(.81+.42*sin(j*2.41));
      p.line([0,-size,0],[0,y,1.13*size],.17*size,C.cedar,M.wood,.061*size);
      p.orb(0,y,1.06*size,.81*size,.71*size,.95*size,
        j%3?0x55843c:0x7ea442,M.leaf,m.n(9,6,5));
      if(m.mid)p.orb(.11,y+.52*size,.67*size,.76*size,.61*size,.87*size,C.fern,M.leaf,6);
    }
    m.orb(0,size,0,size,1.11*size,size,C.fern,M.leaf);
  }
  scene("roots","tree",sea(22.7,25.6,{draft:6.96}),m=>{
    const foot=m.at(0,1.74,-9.41,.34);
    foot.rock(0,-4.55,-2.21,9.63,4.47,6.31,C.rock);
    foot.post(0,0,-3.71,.12,2.12,C.cedar,M.wood,1.07);
    for(let i=0;i<9;i++){
      const a=TAU*i/9;
      const axis=foot.at(0,0,0,a);
      axis.tube([[0,-.37,.41],[0,-.91,2.97],[0,-3.49,4.88]],.42,C.cedar,M.wood);
      axis.line([0,.09,.96],[.08,.38+.24*sin(4*i),.91],.22,C.cane,M.wood,.01);
    }
    const trunk=foot.act((p,w,r)=>{
      const u=clamp((p-.067)/.439),v=max(0,p-.506);
      const bounce=.097*sin(22.6*v)*Math.exp(-6.34*v);
      return [0,-.36*v,0,0,.11+1.513*(.39*u+u*u*.61)-bounce,0];
    });
    trunk.post(0,0,0,15.63,1.04,C.cedar,M.wood,.51);
    trunk.post(0,0,-.11,.013,.88,C.sand,M.wood);
    for(let i=0;i<4;i++){
      const branch=trunk.at(0,7.23+1.27*i,0,2.34*i);
      branch.tube([[0,0,0],[0,1.44,2.41],[0,4.03,3.83]],.27,C.oak,M.wood);
    }
    canopy(trunk.at(0,15.35,0),3.34);
    splash(foot.at(0,-1.74,16.91),.443,8.41,6.22,.904);
    driftLeaves(foot.at(0,5.81,15.49),[C.fern,C.lime,C.sand],7.21,7.71,.28);
  });

  function monkey(m,color,phase) {
    const limb=(a,b,r=.086)=>m.line(a,b,r,color,M.matte);
    const skin=0xd19758;
    m.orb(0,-1.13,.18,.39,.61,.38,color,M.matte);
    m.orb(0,-.57,.14,.371,.36,.33,color,M.matte);
    m.orb(0,-.632,.392,.264,.216,.139,skin,M.matte);
    for(const s of both){
      m.orb(.351*s,-.61,.14,.118,.139,.131,skin,M.matte,5);
      m.orb(.111*s,-.583,.513,.046,.054,.041,C.ink,M.matte,4);
      limb([.24*s,-.933,.18],[s*.54,-.74,.043]);
      limb([s*.54,-.74,.043],[s*.37,0,0]);
      const legs=m.at(.179*s,-1.53,.14).act((p,w,r)=>[0,0,0,0,0,s*(.42+.48*cos(phase+p*20))]);
      legs.tube([[0,0,0],[s*.31,-.29,.21],[s*.31,-.54,-.041]],.109,color,M.matte);
      legs.orb(s*.33,-.55,.03,.11,.094,.21,skin,M.matte,5);
    }
    curve(m,m.n(12,9,6),u=>[-.93*u-.36*sin(1.46*PI*u),-1.42-1.11*sin(u*3.86),-.4*u],
      .11,.053,color,M.matte,5);
  }
  scene("roots","monkeys",shore(21.3,25.1),m=>{
    for(const s of both){
      const root=m.at(s*12.6,0,0);
      root.rock(0,-2.61,0,6.19,4.93,6.11,C.rock);
      root.post(0,0,.81,16.03,1.49,C.cedar,M.wood,.63);
      canopy(root.at(0,15.51,0),3.48);
    }
    const vine=u=>[-12.6+25.2*u,12+2.71*u-4.61*sin(PI*u),.21*sin(TAU*u)];
    curve(m,m.n(25,17,11),vine,.166,.142,C.pine,M.leaf,5);
    for(let j=0;j<3;j++){
      const body=m.act(p=>{
        const u=.194-.069*j+.755*ease(p,.103*j,.79+.091*j);
        return [...vine(u),0,0,atan2(2.71-4.61*PI*cos(PI*u),25.2)];
      });
      monkey(body,[0x382119,0x944220,0x78441e][j],.89*j);
    }
    if(m.mid)for(let i=1;i<15;i++){
      const p=m.at(...vine(i/15));
      p.line([0,0,0],[.21,-1.81+.49*sin(i),-.37],.051,C.fern,M.leaf);
    }
  });


  // 74. A horizontal wooden slit drum. The shoulder joints at the back
  // of the frame drive alternating mallets. The five impacts are also the
  // reference instants for the recorded percussion cue.
  scene("samoa","drum",shore(14.8,14.4),m=>{
    m.rock(0,-2.29,0,12.41,4.36,8.94,0x7d7050);
    m.box(0,2.13,0,18.61,.71,9.79,C.oak,M.wood);
    const beats=[.152,.335,.518,.701,.884];
    const tap=(p,r)=>{
      let k=0;
      for(const b of beats)if(p>=b)k+=sin(142*(p-b))*Math.exp(-27*(p-b));
      return k*(r?.024:.086);
    };
    const log=m.act((p,w,r)=>[0,5.51+tap(p,r),.82]);
    log.rod([-7.64,0,0],[7.64,0,0],2.48,2.38,C.terra,M.wood,m.n(21,13,9),true);
    log.box(0,2.28,0,11.98,.43,.58,C.ink,M.wood);
    for(const s of both) {
      log.rod([6.73*s,0,0],[7.42*s,0,0],2.56,2.56,C.cane,M.wood,13,true);
      log.rod([7.65*s,0,0],[7.76*s,0,0],2.08,1.96,C.cane,M.wood,13,true);
      log.rod([7.78*s,0,0],[7.83*s,0,0],1.79,1.76,C.cedar,M.wood,13,true);
      for(const t of both) {
        const cradle=m.at(s*5.96,2.42,.82);
        cradle.line([0,0,-1.69*t],[0,2.91,2.38*t],.39,C.cedar,M.wood);
      }
      const x=2.26*s;
      m.post(x,-3.81,2.31,9.36,.48,C.cedar,M.wood);
      m.post(x,-3.81,7.71,8.86,.51,C.terra,M.paint);
      const arm=m.at(x,9.21,-3.81).act((p,w,r)=>{
        const strikes=s<0?[beats[0],beats[2],beats[4]]:[beats[1],beats[3]];
        const angle=(r?.49:1.04)*(1-Math.max(...strikes.map(b=>pulse(p,b-.104,b+.104))));
        return [0,0,0,0,.141-angle];
      });
      arm.line([0,0,0],[0,0,4.61],.194,C.oak,M.wood);
      arm.orb(0,0,4.64,.69,.76,.58,0x613122,M.wood);
      arm.rod([0,0,4.42],[0,0,4.83],.759,.763,C.sand,M.fabric,9,true);
    }
    for(let i=-5;i<=5;i++){
      const x=i*.99;
      const h=2.49-.006*x;
      log.tri([x-.46,.69,h],[x+.46,.69,h],[x,-.67,h],C.ivory,M.paint);
      if(m.mid)log.tri([x-.26,.61,h+.019],[x+.26,.61,h+.019],[x,-.31,h+.019],C.ink,M.paint);
    }
  });
  // Release from a raised wooden flume. The gate clears the sill before
  // the first sheet reaches the pool. Foam follows the hit, not the lever.
  scene("samoa","curtain",sea(19.2,21.5),m=>{
    for(const s of both){
      const rock=m.at(11.71*s,0,-2.26);
      rock.rock(0,-3.19,0,4.88,12.94,6.45,C.rock);
      rock.post(0,0,8.61,18.67,1.21,C.oak,M.wood);
      rock.line([0,10.43,0],[-s*6.66,14.46,0],.49,C.cedar,M.wood);
      for(let j=0;j<4;j++)blade(rock.at(0,8.93,0,1.57*j),4.4,1.02,C.fern,1.61);
    }
    m.box(0,14.67,-2.07,24.63,1.66,6.93,C.cedar,M.wood);
    m.box(0,15.56,-2.34,22.17,.73,6.02,C.lagoon,M.falls);
    m.box(0,15.72,-5.24,24.67,2.27,.53,C.cane,M.wood);
    const sluice=m.act((p,w)=>[0,3.54*show(p,w,0,.173),0]);
    sluice.box(0,16.33,1.47,22.14,1.99,.56,C.oak,M.wood);
    for(const x of [-9,-3,3,9])sluice.box(x,16.43,1.78,.41,2.21,.26,C.iron,M.metal);
    const n=m.n(22,14,9);
    for(let j=0;j<3;j++){
      const curtain=m.at(0,15.92,1.36).act((p,w,r)=>{
        const u=show(p,w,.062+.007*j,.293+.011*j);
        return [0,0,0,0,0,0,1,u*u,u];
      });
      const edge=(x,u)=>{
        const z=2.41*u+.45*sin(u*3.47)+.47*j+.27*sin(x*5);
        return [x+.13*cos(x*3.4+u),-16.36*u*u,z];
      };
      for(let i=0;i<n;i++){
        const a=-10.64+i*21.28/n,b=a+21.28/n*.93;
        for(let l=0;l<6;l++){
          const u=l/6,v=(l+1)/6;
          curtain.quad(edge(a,u),edge(b,u),edge(b,v),edge(a,v),
            (j+i)%3?C.spray:C.surge,j===2?M.spray:M.falls);
        }
      }
    }
    for(const x of [-7,0,7])splash(m.at(x,0,4.79),.269+.01*Math.abs(x),5.41,4.19);
  });
  scene("samoa","shower",sky(54,36,{aim:11}),m=>{
    // A compact rain cell over the shore, not a change to the race
    // weather. The columns and the airborne mist use the same local wind.
    cloudBank(m.at(0,24,12),11.91,42.71,0x748691);
    const q=m.rng(933),count=m.n(73,47,24);
    for(let i=0;i<6;i++) {
      const rain=m.act((p,w,r,t,water)=>{
        const age=p*(r?2.91:5.49)+i/6,u=age-Math.floor(age);
        const [x,z]=m.wind(water,5.13*u);
        const v=show(p,w,.03,.268)*sin(PI*u)**.52;
        return [x,25.61-21.34*u,15.81+z,0,0,0,v];
      });
      for(let j=0;j<count;j++){
        const a=q(0,TAU),b=Math.sqrt(q(0,1)),x=32*b*cos(a),y=q(-1.61,1.74),z=18*b*sin(a);
        const h=q(.81,3.51),w=q(.033,.127);
        rain.tri([x,y,z],[x+w,y,z+.03],[x+.47,y+h,z-.13],C.spray,M.falls);
        rain.tri([x,y,z],[x+.47,y+h,z-.13],[x,y,z+w],C.foam,M.spray);
      }
    }
    const haze=m.act((p,w,r,t,water)=>{
      const [x,z]=m.wind(water,4.18*ease(p));
      return [x,.21,17.33+z,0,0,0,show(p,w,.148,.379)];
    });
    for(let j=-2;j<=2;j++)haze.orb(j*9,2.09,1.33*cos(j),11.61,2.01,12.3,0x83a6a4,M.veil);
  });

  // 92. Shade cloth plays out from a roller above each separate stall.
  // The sewn valance travels with the leading edge and stays vertical.
  scene("zanzibar","awnings",sea(18.5,13.6),m=>{
    const deck=m.craft(13.71,28.76,.81,p=>[0,0,0,0,0,.012*sin(p*TAU)]);
    deck.box(0,.14,0,27.61,1.71,13.71,C.cedar,M.wood);
    for(const s of both)deck.box(0,1.16,6.71*s,28.12,.34,.47,C.terra,M.wood);
    for(let j=-1;j<=1;j++){
      const stall=deck.at(j*9.31,1.01,-3.71);
      const hue=[C.terra,0x2d9594,0xe68c22][j+1];
      stall.box(0,3.31,-.23,8.91,6.61,4.43,C.oak,M.wood);
      for(const s of both){
        stall.post(4.21*s,1.97,0,8.23,.29,C.cedar,M.wood);
        stall.post(4.21*s,8.93,0,6.44,.17,C.cedar,M.wood);
        stall.line([4.21*s,8.17,1.97],[4.21*s,6.31,8.93],.087,C.sand,M.fabric);
      }
      const extension=(p,w)=>.061+.939*show(p,w,.06*(j+1),.403+.06*(j+1));
      const sail=stall.at(0,8.17,1.97).act((p,w)=>{
        const u=extension(p,w);
        return [0,0,0,0,0,0,1,u,u];
      });
      const edge=stall.at(0,8.17,1.97).act((p,w)=>[0,-1.86*extension(p,w),6.96*extension(p,w)]);
      edge.line([-4.29,0,0],[4.29,0,0],.131,C.cane,M.wood);
      for(let l=0;l<9;l++){
        const x=l*.92-4.14,c=l%2?hue:mix(hue,C.ivory,.39);
        const pt=(d,u)=>[x+d,-1.86*u-.59*sin(PI*u),6.96*u];
        for(let k=0;k<6;k++)sail.quad(pt(0,k/6),pt(.92,k/6),pt(.92,(k+1)/6),pt(0,(k+1)/6),c,M.fabric);
        edge.quad([x,0,0],[x+.92,0,0],[x+.92,-.62,.036],[x,-.62,.036],c,M.fabric);
        edge.tri([x,-.62,.036],[x+.92,-.62,.036],[x+.46,-1.03,.11],c,M.fabric);
      }
      for(let l=-1;l<=1;l++) {
        stall.post(2.42*l,5.65,0,1.47,.74,C.cane,M.wood,.986);
        stall.post(2.42*l,5.65,1.48,1.63,1.01,C.cedar,M.wood);
        stall.orb(2.42*l,1.51,5.65,.91,.84,.91,[C.terra,C.honey,0x77261d][l+1],M.matte);
      }
      stall.at(1.11,0,3.61).person(hue,{cap:C.ivory});
    }
  });
  scene("zanzibar","canoe",sea(17.8,9.59,{
    layout:t=>t.difficulty==="novice"?{station:82,side:1}:
      t.difficulty==="sport"?{station:79,side:-1}:null,
    path:p=>{
      const u=ease(p,0,.797);
      return [-7.27+12.12*u,0,6.91-8.37*u,2.09+u*.36];
    }
  }),m=>{
    for(const s of both){
      m.post(s*8.01,-8.81,-3.41,3.51,.27,C.cedar,M.wood);
      m.ring(s*8.01,2.57,-8.81,.27,.27,.09,C.sand,M.fabric,true);
    }
    m.box(0,1.41,-8.78,17.86,.56,4.41,C.oak,M.wood);
    const canoe=m.craft(9.63,1.62,.32);
    canoe.wake(8.81,1.77,0,.83);
    const deck=canoe.hull(9.63,1.62,.43,.32,C.cedar);
    for(const d of both){
      deck.line([.71*d,.011,1.69],[.01,.92,4.78],.064,C.cane,M.wood);
      deck.line([-2.14,.11,1.79*d],[2.14,.11,1.79*d],.086,C.oak,M.wood);
      deck.rod([2.11*d,-.41,-3.12],[2.11*d,-.41,3.11],.19,.16,C.cane,M.wood,7,true);
      for(const h of both)deck.line([2.14*d,.11,h*1.79],[2.11*d,-.41,h*1.81],.084,C.oak,M.wood);
      const o=deck.at(0,.17,d*1.46);
      o.person(d<0?C.amber:C.foam,{lean:.22,crouch:.42,skin:0x815438,
        cap:d<0?C.paper:C.scarlet,hands:[[-.12*d,1.33,.26],[.54*d,.61,.41]]});
      const paddle=o.at(.54*d,.61,.41).act((p,w,r)=>{
        const q=TAU*(r?2:4)*ease(p,.01,.778);
        return [0,0,0,0,.39*sin(q),.58*d];
      });
      paddle.post(0,0,-1.99,1.13,.052,C.cane,M.wood);
      paddle.orb(0,-1.56,0,.089,.46,.217,C.oak,M.wood);
    }
    deck.post(0,.14,0,.78,.44,C.cane,M.wood,.61);
    deck.orb(0,.77,.14,.536,.42,.53,0x85341d,M.matte);
  });


  // T08 · 31. Five flumes on each dry-dock arm. At range the discharge
  // is independently legible, up close the mouths belong to the shipyard.
  scene("breaker","ballast",hero("breaker",{aim:5,
    // See the outlet before the dry-dock arm hides the jets on approach.
    lead:t=>!t.reverse&&t.length>=1500?t.length*.192:undefined
  }),m=>{
    for(const s of both) {
      const wall=m.at(0,3.1,s*18.7);
      const nozzle=wall.act((p,w)=>{
        const u=show(p,w,0,1/2.4);
        return [0,0,0,0,s*(1-u)*PI*.57,0,1,u,u];
      });
      const foam=m.float((p,w)=>{
        const v=show(p,w,.211,.43);
        return [0,.156,27.23*s,0,0,0,1,v*(1+.18*sin(12*p)),v];
      });
      for(const x of [-27,-15,-3,9,21]) {
        if(!m.mid)wall.line([x,0,-s*.7],[x,0,s*.3],.93,C.iron);
        const q=m.rng(x);
        if(m.mid) {
          // The dock already supplies the jet. A line of entrained foam
          // develops along its edge as the nozzle pitches into position.
          for(let j=1;j<=m.n(19,11,0);j++){
            const u=j/m.n(19,11,0);
            nozzle.fleck(x+q(-.61,.64),.33+.36*u-4.5*u*u,9*s*u,q(.13,.25),.57,C.foam,M.spray);
          }
        } else curve(nozzle,5,u=>[x,-4.5*u*u,9*s*u],.73,.78,C.spray,M.falls,5);
        for(let j=0;j<m.n(24,16,11);j++) {
          const d=q(.23,3.36),a=q(0,TAU);
          foam.fleck(x+d*sin(a),q(-.19,1.56),d*cos(a),q(.081,.39),q(.39,1.11),C.foam,M.spray);
        }
        foam.orb(x,-.29,0,3.08,.87,2.24,C.spray,M.spray,7);
      }
    }
  });
  scene("breaker","tow",sea(25.5,11.9,{path:p=>[4.21+13.41*ease(p,0,.79),0,.91*sin(PI*p),PI/2]}),m=>{
    const tug=m.craft(9.42,4.21,.83);
    tug.wake(8.82,3.89,.01,.811);
    const deck=tug.hull(9.42,4.21,1.02,.83,0x263e50);
    deck.at(0,0,.81).cabin(2.94,2.61,4.45,C.terra).mast(3.43,C.ivory);
    for(const s of both){
      deck.post(1.11*s,-1.84,.01,4.06,.44,C.iron);
      deck.post(1.11*s,-1.84,2.41,3.56,.46,C.ivory);
      for(let j=-1;j<=1;j++){
        deck.at(2.07*s,-.31,2.37*j,PI/2).ring(0,0,0,.62,.62,.19,C.ink,M.matte);
      }
    }
    const tow=m.craft(12.81,10.36,1.11,p=>[-16.51+13.38*ease(p,.071,.86),0,
      -1.11*sin(p*PI),1.51+.088*cos(p*TAU)]);
    tow.wake(12,10,.071,.86);
    const plate=tow.hull(12.81,10.36,1.37,1.11,C.rust,false);
    for(const s of both){
      plate.box(s*4.68,2.71,0,.41,5.64,12.41,C.terra,M.metal);
      plate.box(s*4.68,5.64,0,.93,.36,12.81,C.amber,M.paint);
      for(let j=0;j<5;j++) {
        const z=2.83*j-5.67;
        plate.line([s*4.51,4.71,z],[s*3.23,.11,z],.21,C.iron);
        plate.box(0,.27,z,9.21,.48,.31,C.iron,M.metal);
      }
      plate.post(s*2.39,5.81,0,.81,.21,C.steel);
      deck.post(s*.74,-3.92,.1,1.04,.28,C.steel);
      plate.rig([s*2.39,.68,5.81],deck,[s*.74,.97,-3.92],.091,C.sand);
    }
  });

  // 48. The submarine's own conning tower breaks the surface. Water
  // drains down the sides of the rising hull, exposing the deck plates.
  function submarineLead(t) {
    // On the two shortest laps the dock faces the grid. Long approaches
    // see the conning tower through the gap between the quay and the hill.
    if(t.length<1400)return t.reverse?t.length*.171:t.length*.49-52;
    if(t.length>1800)return t.length*(t.reverse?.18:.157);
    return t.reverse?280:279;
  }
  scene("watch","submarine",hero("watch",{aim:6,lead:submarineLead,
    path:(p,w)=>[0,-5.8*(1-show(p,w,0,1/2.4)),15]
  }),m=>{
    const s=m.act((p,w,r,t)=>[0,.41*sin(.87*t)-5.8*(1-show(p,w,0,1/2.4)),15,
      0,.03*cos(t),.015*sin(t)]);
    const q=m.rng(748);
    for(const d of both){
      const wash=s.at(0,2.48,2.61*d).act((p,w)=>{
        const u=pulse(p,.081,.662)*w;
        return [0,0,0,0,0,0,1,u,Math.sqrt(u)];
      });
      const n=m.n(36,24,16),steps=m.n(5,4,3);
      for(let i=0;i<n;i++){
        const x=i*33/n-18.9,z=.23-.047*max(0,x);
        const r=q(.33,.64)*33/n,h=q(2.96,4.27),drift=q(-.21,.29),reach=q(1.34,2.39);
        const side=(u,k)=>[x+drift*u+k*r*(1-u*.67),.11-h*u*u,
          d*(z+u*reach+.067*sin(1.59*i+5.73*u+k))];
        for(let l=0;l<steps;l++){
          const a=l/steps,b=(l+1)/steps;
          wash.quad(side(a,-1),side(a,1),side(b,1),side(b,-1),
            l<2?C.spray:C.foam,(i+l)%3?M.spray:M.veil);
        }
        for(let j=0;j<m.n(6,4,2);j++){
          const [u,v,w]=side(q(.18,.94),q(-.78,.78));
          wash.fleck(u,v,w+d*q(.03,.31),q(.02,.068),q(.12,.58),C.foam,M.falls);
        }
      }
      for(const x of [-11,9])splash(m.at(x,0,15+6.9*d),x<0?.117:.177,8.07,5.71,.89);
    }
    s.post(-3.26,0,9.21,9.82,.12,C.amber,M.light);
    s.post(-.68,0,9.21,9.79,.11,C.scarlet,M.light);
  });
  function searchFlight(p,w,r,ctx,returning){
    const f=ctx.forward;
    if(returning>0&&returning<1){
      // Hover at the far buoy, pivot in place and fly back higher with
      // the searchlight off. Keep the full silhouette and rotor motion.
      const leg=ease(returning,.16,.84),u=.98-.96*leg;
      const turn=ease(returning,0,.16)-ease(returning,.84,1);
      return [f*(-13.8+30.61*u),23.61-6.24*sin(.02*PI)+1.71*sin(PI*leg),
        -3.1+88.1*u,f*(.334+PI*turn),.061*sin(TAU*leg)];
    }
    // Ease into and out of the pass while preserving the original speed
    // over the racing lines. Both endpoints meet a stationary hover.
    const start=v=>v*v*(2-v);
    const leg=p<.18?.18*start(p/.18):p>.82?1-.18*start((1-p)/.18):p;
    const u=leg*.96+.02;
    return [f*(-13.8+30.61*u),23.61-6.24*sin(PI*u),-3.1+88.1*u,.334*f,
      .093*cos(u*PI)*sin(PI*p),f*(r?.046:.147)*sin(TAU*leg)];
  }
  function searchRotor(m) {
    const body=m.act();
    body.orb(0,0,0,1.64,1.36,3.37,C.terra,M.paint);
    body.orb(0,.28,1.83,1.43,1.18,1.81,C.glass,M.glass);
    body.box(0,-.92,.41,2.43,.67,4.23,C.ivory,M.paint);
    body.post(0,0,1.02,2.33,.24,C.steel);
    body.line([0,.27,-1.31],[0,1.64,-8.19],.81,C.terra,M.paint,.31);
    body.tri([0,1.51,-7.36],[0,3.19,-8.57],[0,.1,-8.17],C.ivory,M.paint);
    body.box(0,1.51,-6.43,3.77,.16,.71,C.terra,M.paint);
    body.orb(0,3.1,-8.51,.131,.148,.157,C.scarlet,M.light,6);
    for(const s of both){
      body.box(s*1.52,.23,-.81,.142,1.09,1.42,C.navy,M.glass);
      body.line([0,1.37,2.31],[s*.96,-.41,3.1],.084,C.ivory);
      body.line([s*1.29,-1.91,-2.36],[s*1.29,-1.91,2.37],.126,C.iron);
      body.line([s*1.29,-1.91,2.36],[s*1.29,-1.61,2.83],.126,C.iron);
      for(const t of both)body.line([s*1.29,-1.91,t*1.31],[s*.76,-.81,t*1.31],.13,C.steel);
      body.orb(s*.71,1.13,-1.27,.41,.42,1.31,C.ivory,M.metal);
    }
    const rotor=body.at(0,2.31,0).act((p,w,r,t)=>[0,0,0,(p*.34+t)*TAU*(r?.73:3.81)]);
    for(let i=0;i<4;i++){
      const blade=rotor.at(0,0,0,i*PI/2);
      blade.box(0,0,3.23,.39,.093,6.46,C.ink,M.metal);
      blade.box(0,0,6.31,.41,.11,.44,C.amber,M.paint);
    }
    const tail=body.at(.44,1.54,-8.14).act((p,w,r,t)=>[0,0,0,0,(p*.41+t)*TAU*(r?1.43:6.11)]);
    tail.box(0,0,0,.11,2.26,.19,C.ink,M.paint);
    tail.box(0,0,0,.11,.19,2.26,C.ivory,M.paint);
    const lamp=body.at(0,-1.13,1.97);
    lamp.orb(0,0,0,.51,.51,.51,C.iron,M.metal);
    const beam=lamp.act((p,w,r)=>{
      const power=show(p,w,.073,.196)*(1-ease(p,.861,.971));
      const [,y,,,pitch,roll]=searchFlight(p,w,r,m.ctx);
      const sweep=(r?.164:.493)*sin(9*p);
      const up=cos(pitch)*cos(roll),base=y-1.13*up-1.97*sin(pitch);
      const gain=cos(sweep)*(up*cos(.29)+sin(pitch)*sin(.29))-sin(sweep)*cos(pitch)*sin(roll);
      return [0,0,0,0,-.29,sweep,power,power*(base+.23)/(gain*21.71),power];
    });
    beam.post(0,0,-.58,-.34,.34,C.paper,M.light);
    beam.post(0,0,-21.71,-.51,3.42,0xffefb7,M.veil,.31);
  }
  scene("watch","helicopter",sky(97,31,{path:searchFlight,lead:178,aim:18,draft:3.4,returnTime:13,
    layout:t=>t.length<1400?{station:75.8}:null
  }),m=>{
    searchRotor(m);
    // Ripple under the downwash follows the actual surface. Keep it
    // separate from the luminous cone, particularly in heavy wind.
    const ripples=m.float((p,w,r)=>{
      const [x,,z]=searchFlight(p,w,r,m.ctx);
      const u=show(p,w,.17,.48)*(1-ease(p,.72,.926));
      return [x,.19,z,p*1.8,0,0,u];
    });
    const q=m.rng(762);
    for(let i=0;i<m.n(64,39,24);i++) {
      const f=ripples.at(0,0,0,i*2.39);
      const z=q(5.31,9.43),y=q(.04,.34),w=q(.31,1.22);
      f.tri([-w,-.18,z],[w,-.19,z-.36],[0,y,z+.59],i%3?C.spray:C.foam,M.spray);
      f.fleck(0,y+.19,z+.76,.141,.46,C.spray,M.spray);
    }
  });

  // 59. Smaller leaves close the remaining gap in the camouflage gates.
  // Behind them an amber-lit boat cradle is revealed as the panels part.
  // In the forward direction the doors face the grid across a narrow inlet.
  // A fixed delay would put the long courses behind the next headland.
  scene("lofoten","openHangar",hero("lofoten",{
    aim:8,lead:t=>t.reverse?max(292,t.length*.171):t.length*.39-52
  }),m=>{
    for(const s of both){
      const gate=m.at(s*2.82,7.36,9.36).act((p,w)=>[s*6.16*show(p,w,0,1/2.4),0,0]);
      gate.box(0,0,0,5.63,15.77,.49,0x526965,M.metal);
      for(let j=-5;j<=5;j++)gate.box(0,1.3*j,.31,5.56,.17,.14,C.iron,M.metal);
      gate.box(-s*2.56,0,.36,.33,15.32,.19,C.amber,M.paint);
      gate.box(-s*2.56,0,.49,.11,14.61,.14,C.ivory,M.light);
      m.post(s*5.71,3.41,-2.71,10.91,.47,C.iron);
      m.line([5.66*s,5.53,3.41],[3.56*s,.03,3.41],.41,C.terra);
      const light=m.at(7.21*s,13.43,6.69).act((p,w)=>[0,0,0,0,0,0,show(p,w,.01,.236)]);
      light.orb(0,0,0,.67,.67,.67,C.honey,M.light);
      light.post(0,0,-12.81,0,3.09,0xffb871,M.veil,.39);
    }
    // The aft gate rolls up under the arch. Through the opposite portal
    // it reveals the dry cradle and the water behind the hangar.
    const shutter=m.at(0,14.17,-10.51).act((p,w)=>{
      const u=show(p,w,.076,.523);
      return [0,0,0,0,0,0,1,1-.93*u,1];
    });
    shutter.box(0,-7.57,0,19.94,15.11,.61,C.iron,M.metal);
    for(let i=0;i<8;i++)shutter.box(0,-.76-i*1.83,-.41,19.93,.19,.36,C.steel,M.metal);
    shutter.box(0,-14.13,-.54,19.89,.94,.33,C.amber,M.paint);
    const drum=m.at(0,14.16,-11.07).act((p,w)=>[0,0,0,0,4.71*show(p,w,.076,.523)]);
    drum.line([-10.29,0,0],[10.29,0,0],.84,C.terra);
    drum.box(0,.71,0,20.59,.48,.28,C.ivory,M.paint);
    m.box(0,14.29,1,16.29,1.07,15.91,C.iron,M.metal);
  });
  scene("lofoten","patrol",sea(29.4,15.8,{returnTime:13,path:p=>{
    const u=ease(p,0,.97);
    return [-8.74+16.49*u,0,-17.83+37.21*u,.21+.37*u];
  }}),m=>{
    const boat=m.craft(13.71,4.13,.91);
    boat.wake(13,4.5,0,.91);
    const deck=boat.hull(13.71,4.13,1.21,.91,0x355d72);
    const roof=deck.at(0,0,-.31).cabin(3.27,2.53,5.18,C.ivory);
    roof.at(0,0,-.71).mast(5.41,C.amber);
    const radar=roof.at(0,3.61,-.71).act(p=>[0,0,0,TAU*3.91*p]);
    radar.box(0,0,0,2.91,.38,.53,C.foam,M.metal);
    for(const s of both){
      const side=deck.at(2.11*s,.01,-1.53);
      side.quad([-.01,-1.11,1.43],[.01,-1.11,2.63],[.01,-.14,3.27],[-.01,-.14,2.01],C.terra,M.paint);
      side.line([-.27*s,.73,-3.67],[-.27*s,.73,3.93],.069,C.steel);
      for(let j=-2;j<=2;j++)side.post(-.27*s,1.8*j,0,.73,.067,C.steel);
      const buoy=m.float((p,w,r)=>[s*9.36,.41+.21*sin(PI*p),s*3.6,0,0,.107*sin(p*TAU)]);
      buoy.post(0,0,-.73,.63,.94,s<0?C.scarlet:C.fern,M.paint,.76);
      buoy.post(0,0,.61,2.47,.36,C.steel);
      buoy.post(0,0,2.41,2.91,.29,C.mint,M.light);
    }
  });


  // 83. Launch from the existing carrier's forward catapult. With 58–78 m of
  // deck run the aeroplane clears the bow and crosses both river reaches.
  // Position is in ship coordinates. The larger air reservation is centred
  // over the near side of the water, not on the hull's collision footprint.
  function launch(p,w,r,ctx){
    const start=catapultStart(ctx.length);
    const run=SeaRace.vignettes.catapult(ctx.length),speed=281-2*start;
    // Leave the active flight at full size. The last part of the climb
    // and the loss of apparent scale share the 1.3 second fade.
    const k=p===1?w:1;
    const x=start+speed*(p<run?.5*p*p/run:p-run/2)+9.2*Math.sqrt(1-k);
    const flight=max(0,x-39);
    const h=21.013+.0182*flight**1.55,climb=atan2(.02821*flight**.55,1);
    const turn=.048*ease(p,.63,1);
    return [...ctx.mount("H01",x,h,3.54+.031*(x+36)+turn*flight,PI/2-.031-turn),
      -climb-.048*pulse(p,.411,.528),-.18*ease(p,.71,1),k];
  }
  function jetGear(m,x,y,z,leg,roll) {
    const gear=m.at(x,y,z).act(p=>[0,0,0,0,roll===0?1.39*ease(p,.498,.639):0,
      roll*1.41*ease(p,.479,.607)]);
    gear.post(0,0,-leg,.11,.121,C.steel);
    gear.line([-.19,-leg,0],[.19,-leg,0],.321,C.ink,M.matte);
    if(m.mid)gear.line([-.201,-leg,0],[.201,-leg,0],.154,C.iron);
  }
  function sweptWing(m,tip,fore,aft,back,thick,c) {
    const root=m.at(0,0,0);
    const pt=(s,k)=>{
      const q=tip*s,h=thick*(1-.63*s)*(k===0||k===3?-.41:.59);
      return [q,h,((k<2)?fore:aft)*(1-.57*s)-back*s];
    };
    for(let i=0;i<4;i++){
      const n=(i+1)%4;
      root.quad(pt(0,i),pt(1,i),pt(1,n),pt(0,n),c,M.paint);
    }
    root.quad(pt(1,0),pt(1,1),pt(1,2),pt(1,3),tint(c,.83),M.paint);
  }
  function flightBody(m,rows,count) {
    const shapes=rows.map(([z,y,w,h,c])=>Array.from({length:count},(_,i)=>{
      const a=i*TAU/count;
      return [w*cos(a),y+h*sin(a),z,c];
    }));
    m.skin(shapes,M.paint);
    const [z,y,,,c]=rows[0],[z1,y1,,,c1]=rows.at(-1);
    m.cap(shapes[0],[0,y,z,c],M.paint,true);
    m.cap(shapes.at(-1),[0,y1,z1,c1],M.paint);
  }
  function carrierJet(m) {
    flightBody(m,[[-6.91,.16,.71,.52,C.iron],[-5.46,.01,.89,.76,C.steel],[-1.81,-.044,1.176,.73,0x97acb5],
      [1.71,-.041,.94,.81,C.steel],[4.36,-.09,.77,.641,C.ivory],[7.38,.01,.072,.054,C.iron]],m.n(13,9,6));
    m.orb(0,.691,2.41,.63,.733,2.17,C.glass,M.glass);
    m.line([-.631,.69,2.91],[0,1.41,2.91],.061,C.iron);
    m.line([.631,.69,2.91],[0,1.41,2.91],.061,C.iron);
    jetGear(m,0,-.31,3.51,1.46,0);
    for(const s of both){
      sweptWing(m.at(.73*s,.03,.19),5.91*s,2.96,-2.61,2.77,.27,C.steel);
      sweptWing(m.at(.48*s,.16,-5.43),2.71*s,1.39,-1.23,.89,.194,C.ivory);
      m.line([s*6.66,.08,-3.96],[s*6.66,.12,-1.59],.092,C.iron);
      m.orb(s*6.621,.15,-1.93,.11,.12,.23,s>0?C.mint:C.scarlet,M.light,6);
      m.quad([.77*s,.34,-3.51],[1.49*s,2.66,-5.43],[1.61*s,2.53,-6.93],[.71*s,.31,-6.23],C.navy,M.paint);
      m.line([1.51*s,2.72,-5.47],[1.62*s,2.59,-6.94],.116,C.terra);
      m.line([.65*s,.01,-5.11],[.65*s,.02,1.11],.48,C.iron,M.metal,.537);
      m.line([.65*s,.02,1.11],[.65*s,.02,1.19],.431,C.ink);
      m.line([.49*s,.06,-6.97],[.49*s,.12,-5.46],.49,C.iron);
      jetGear(m,1.41*s,-.113,-1.39,1.65,-s);
      const plume=m.at(.49*s,.06,-7.01).act((p,w,r)=>{
        const glow=show(p,w,0,.063)*(1-ease(p,.611,.78));
        return [0,0,0,0,0,0,glow,glow,(r?.68:1)*glow];
      });
      plume.line([0,0,0],[0,0,-5.41],.41,0xff7844,M.veil,.07);
      plume.line([0,0,0],[0,0,-1.61],.27,C.honey,M.light,.03);
      // Short-lived condensation at the loaded wingtip. It rolls inward
      // on rotation and dissipates as the pilot eases out of the climb.
      const tip=m.at(s*6.57,.14,-3.61).act((p,w,r)=>{
        const rotation=SeaRace.vignettes.catapult(m.ctx.length);
        const k=show(p,w,rotation-.023,rotation+.103)*(1-ease(p,.814,.976));
        return [0,0,0,s*.029*k,.052*k,0,k,k,k*(r?.73:1)];
      });
      tip.line([0,0,0],[.156*s,-.21,-4.91],.061,C.ice,M.veil,.232);
      tip.line([.156*s,-.21,-4.91],[-.16*s,-.57,-11.83],.232,C.foam,M.veil,.352);
      tip.line([-.16*s,-.57,-11.83],[-.84*s,-.99,-20.47],.352,C.foam,M.veil,.413);
      tip.line([-.84*s,-.99,-20.47],[-1.28*s,-1.62,-32.79],.413,C.ice,M.veil,.052);
    }
  }
  scene("hurghada","takeoff",sky(159,98,{station:50.25,side:-1,path:launch,
    layout:t=>t.length<1300?{station:57.5}:t.length<1800?{station:55.5}:null,
    // On return the jet first appears through the dock opening. Trigger
    // from the visible reach on each loop before entering the high wall.
    lead:t=>t.reverse?({sport:324,pro:241,legend:266})[t.difficulty]??252:
      ({novice:428,sport:348})[t.difficulty]??284,aim:27}),m=>{
    carrierJet(m.act());
    const short=m.ctx.length>1800,run=short?60:80;
    const pad=m.at(...m.ctx.mount("H01",short?-15:-35,18.999,short?4.21:3.61,-.031));
    pad.box(.5*run,0,0,run+1.7,.11,.34,C.steel,M.metal);
    for(const d of both)pad.box(.5*run,0,.411*d,run+1.68,.087,.113,C.amber,M.paint);
    for(let j=0;j<4;j++) {
      const strip=pad.at(j*(run-19)/3,.01,0).act((p,w,r,t,water)=>{
        const age=clamp((p-.211*Math.sqrt(j))/.267);
        const [x,z]=m.wind(water,2.43*age);
        return [x,1.13*age,z,.14*age,0,0,pulse(age,0,1)*w];
      });
      for(let k=0;k<6;k++)strip.orb(k*3.1,.21,0,2.73,1.38,.77,C.ice,M.veil,6);
    }
  });
  scene("hurghada","liftDown",hero("hurghada",{aim:17,
    // From the short return loop the flight deck hides the lift after
    // the turn. Start while both its guides still project clear of the bow.
    lead:t=>t.difficulty==="legend"?(t.reverse?318:492):
      t.reverse?({novice:396,sport:278})[t.difficulty]:undefined,
    path:(p,w)=>[21,18.83-8*show(p,w,0,1/2.4),24]}),m=>{
    const platform=m.act();
    const tractor=platform.at(-3.06,0,0,PI/2);
    tractor.box(0,.63,0,2.46,.83,4.87,C.amber,M.paint);
    tractor.at(0,.97,.81).cabin(2.21,1.38,1.91,C.amber);
    for(const s of both)for(const d of both) {
      tractor.line([.86*s,.48,1.61*d],[1.32*s,.48,1.61*d],.476,C.ink,M.matte);
      tractor.line([1.32*s,.48,1.61*d],[1.37*s,.48,1.61*d],.227,C.iron);
    }
    for(const d of both){
      const crate=platform.at(3.43,0,d*1.74,PI/2);
      crate.box(0,1.47,0,3.04,2.93,4.73,C.sage,M.metal);
      if(m.mid)for(let j=-4;j<=4;j++)for(const s of both)
        crate.box(s*1.51,1.5,j*.52,.112,2.83,.078,C.iron,M.metal);
      for(const s of both)crate.box(0,1.51,s*1.94,3.15,3.05,.17,C.ivory,M.paint);
    }
    for(let j=-4;j<=4;j++)platform.box(j*2.08,.02,5.91,.81,.19,.09,j%2?C.amber:C.ink,M.paint);
    platform.at(-.51,0,3.46).person(C.amber,{cap:C.ivory});
    // On the far side the lower cargo lift carries a pallet to the
    // service deck. The flight deck hides the starboard tractor on return.
    const rear=m.at(-17,18.86,-23.46);
    for(const x of [-7,7]){
      rear.post(x,4.71,-14.22,.11,.44,C.iron);
      rear.line([x,-10.71,5.17],[x,-8.77,-4.13],.32,C.iron);
    }
    const pallet=rear.act((p,w)=>[0,-8.05*show(p,w,.073,.514),0]);
    pallet.box(0,-.55,0,16.3,1.07,9.82,C.steel,M.metal);
    pallet.box(0,.01,-4.57,16.19,.137,.46,C.amber,M.paint);
    for(const x of [-6.91,6.91])pallet.box(x,.01,0,.47,.118,9.41,C.ivory,M.paint);
    for(let j=-1;j<=1;j++){
      pallet.box(j*3.86,1.27,0,3.21,2.54,5.64,j===0?C.amber:C.sage,M.metal);
      for(const s of both)pallet.box(j*3.86,1.33,s*2.26,3.26,2.61,.14,C.ivory,M.paint);
    }
  });

  // 89. The approach light bars progress toward the threshold. A separate
  // intact service strip beside the wreck gives the twin a clear takeoff.
  scene("arenas","runway",sea(26.4,9.3),m=>{
    for(let j=0;j<6;j++){
      const p=m.at(-19.41+7.61*j,0,0);
      const bar=p.act((p,w)=>[0,.62*show(p,w,.041*j,.041*j+.037),0]);
      const l=j===5?17.01:7.77;
      p.box(0,2.28,0,.64,.41,l+.67,C.iron,M.metal);
      for(const d of both)p.post(0,l*.46*d,-2.9,2.14,.24,C.steel);
      const num=j===5?7:4;
      for(let i=0;i<num;i++){
        const z=l*(i/(num-1)-.5);
        p.post(0,z,2.21,3.11,.34,C.ink);
        bar.post(0,z,2.34,3.01,.31,j===5?C.mint:C.honey,M.light,.39);
      }
    }
    m.post(-21,-7.01,-2.66,8.17,.23,C.steel);
    const sock=m.at(-21,7.61,-7.01).act((p,w,r,t,water)=>{
      const [x,z]=m.wind(water,.81,-1,t);
      return [0,0,0,atan2(x,z),.19+.23*sin(9*p)];
    });
    for(let j=0;j<5;j++)sock.line([0,0,.73*j],[0,0,.73*(j+1)],.59-.061*j,j%2?C.paper:C.scarlet,M.fabric,.53-.061*j);
  });

  function airscrew(m,radius,rate) {
    m.line([0,0,-.18],[0,0,.62],.31,C.iron,M.metal,.06);
    const prop=m.act((p,w,r,t)=>[0,0,0,0,0,TAU*rate*(p+.039*t)*(r?.22:1)]);
    for(let i=0;i<3;i++){
      const a=i*TAU/3,pt=(q,s)=>[radius*q*cos(a)-s*sin(a),radius*q*sin(a)+s*cos(a),0];
      prop.quad(pt(.08,-.09),pt(.89,-.061),pt(.91,.093),pt(.07,.12),C.ink,M.metal);
      prop.quad(pt(.89,-.061),pt(1,-.059),pt(1,.071),pt(.91,.093),C.honey,M.paint);
    }
    if(m.near)m.ring(0,0,0,radius*.96,radius*.96,.033,C.sand,M.veil);
  }
  function shortHaul(m,floats) {
    const hue=floats?0xdb4322:0x186c98,base=floats?0xffc833:C.ivory;
    flightBody(m,[[-7.12,.64,.13,.21,hue],[-3.73,.11,.67,.67,hue],[-1.31,0,1.07,1.06,base],
      [3.36,.018,1.04,1.18,base],[5.41,-.09,.87,.79,hue],[6.36,-.21,.334,.36,hue]],m.n(12,9,6));
    m.orb(0,.46,4.11,.93,.73,1.48,C.glass,M.glass);
    m.quad([0,.52,-3.42],[0,3.18,-5.71],[0,3.19,-7.28],[0,.49,-6.93],hue,M.paint);
    m.line([0,2.86,-5.47],[0,2.88,-7.19],.141,C.ivory);
    for(const s of both){
      sweptWing(m.at(0,1.03,1.34),9.91*s,1.64,-1.73,.71,.33,base);
      sweptWing(m.at(0,.77,-5.97),3.29*s,1.01,-1.31,.53,.18,hue);
      m.line([.81*s,-.24,.63],[6.71*s,.89,.51],.084,hue);
      m.line([9.84*s,1.03,-.21],[9.84*s,1.03,1.34],.154,hue);
      m.orb(s*9.94,1.07,1.21,.11,.11,.23,s<0?C.scarlet:C.mint,M.light,5);
      if(m.mid)for(let j=-1;j<5;j++)m.orb(s*1.034,.23,.74*j,.067,.34,.23,C.navy,M.glass,5);
      if(floats){
        for(const z of [-1.76,2.34])m.line([.67*s,-.46,z],[1.86*s,-2.14,z],.081,C.steel);
        const hull=m.at(s*1.86,-2.21,0);
        hull.line([0,0,-3.61],[0,.01,2.3],.296,C.terra,M.paint,.37);
        hull.line([0,.01,2.3],[0,.276,3.82],.368,C.ivory,M.paint,.09);
      }else{
        m.line([s*3.76,.81,-.33],[s*3.76,.84,3.69],.52,hue,M.paint,.65);
        airscrew(m.at(3.76*s,.84,3.74),1.87,s*19.14);
        m.line([s*.61,-.48,.67],[1.43*s,-1.93,.31],.089,C.iron);
        m.line([1.26*s,-1.92,.31],[1.58*s,-1.92,.31],.41,C.ink,M.matte);
      }
    }
    if(floats)airscrew(m.at(0,-.21,6.42),1.79,18.57);
    else {
      m.post(0,4.03,-2.19,-.56,.087,C.steel);
      m.line([-.11,-2.05,4.03],[.11,-2.05,4.03],.276,C.ink,M.matte);
    }
  }
  scene("arenas","takeoff",sea(68.9,41.4,{path:(p,w)=>{
    const k=p===1?w:1;
    const x=-51+155*(p<.56?p*p/1.12:p-.28)+4*Math.sqrt(1-k),u=max(0,x+5);
    return [x,4.359+.037*u**1.59,0,PI/2,-atan2(.059*u**.59,1),-.146*ease(p,.72,.95),k];
  }}),m=>{
    m.box(-14,-.94,0,96.87,5.84,19.71,C.iron,M.rock);
    for(const s of both){
      m.box(-14,2.01,8.62*s,95.67,.074,.294,C.foam,M.paint);
      for(let j=-4;j<=4;j++){
        m.box(-13+10.41*j,2.12,9.61*s,.57,.91,.61,C.iron,M.metal);
        m.box(-13+10.41*j,2.71,9.61*s,.52,.33,.52,C.cyan,M.light);
      }
      for(let k=0;k<5;k++)m.box(-55.1,2.02,(k+1)*1.21*s,7.11,.074,.66,C.ivory,M.paint);
    }
    for(let j=-4;j<=4;j++)m.box(j*9.7-12,2.03,0,5.83,.086,.36,C.ivory,M.paint);
    shortHaul(m.act(),false);
  });
  function alight(p,w) {
    const u=min(.543,p),b=max(0,p-.543);
    const x=-48.31+115.48*(u+b-.5*b*b/.457);
    const y=2.308+14.28*(1-u/.543)**1.39+.29*sin(b*26.7)*Math.exp(-8.37*b);
    return [x,y,-3.26+7.82*p,1.502,.17*cos(PI*u/.543)-.041+.21*ease(b,0,.22),
      .107*sin(PI*u/.543),ease(p,0,.084)];
  }
  scene("arenas","seaplane",sea(59.3,24.8,{path:alight,
    layout:t=>t.difficulty==="pro"?{station:t.venue.merge+3,side:1}:null,
    lead:t=>t.reverse&&t.difficulty==="legend"?238:undefined,
  }),m=>{
    const plane=m.float(undefined,p=>ease(p,.394,.543));
    shortHaul(plane,true);
    const wake=plane.at(0,-2.23,-.61);
    wake.wake(8.13,4.37,.514,.986);
    const spray=wake.act(p=>{
      const u=pulse(p,.521,.899);
      return [0,0,0,0,0,0,u];
    });
    for(const s of both) {
      const q=m.rng(108+s);
      for(let j=0;j<m.n(34,21,13);j++){
        const d=q(.04,1);
        spray.fleck(s*(1.9+3.46*d),q(.061,2.11)*sin(PI*d),-9.31*d,.091+.061*d,1.72*d,C.ice,M.spray);
      }
      splash(m.at(14.41,0,.97+s*1.81),.517,4.37,2.67,.811);
      m.post(-28*s,-19.11,-3.71,2.41,.41,C.iron);
      m.post(-28*s,-19.11,2.41,3.91,.51,C.amber,M.light);
    }
  });


  // T09 · 22. A loaded ore skip crosses above an adit. It swings from
  // the trolley axle and tips into the hopper on the far side.
  scene("copper","bucket",shore(21.3,25.9,{
    layout:t=>t.difficulty==="novice"?{station:41,side:1}:null,
    path:p=>[-11.47+21.53*ease(p,0,.574),19.67,4.21]
  }),m=>{
    m.rock(-.41,-2.14,-4.43,16.33,15.93,8.94,0x985032);
    for(const s of both){
      m.box(s*5.87,4.61,.91,4.09,12.88,8.51,C.rock,M.rock);
      m.box(s*3.86,3.98,5.33,.79,10.81,1.56,C.cedar,M.wood);
      m.post(s*14.77,4.21,-1.91,21.46,.86,C.terra);
      m.line([s*14.77,13.43,4.21],[s*9.34,19.41,4.21],.48,C.oak,M.wood);
      for(let j=0;j<3;j++)
        m.rock(s*(8.21+1.23*j),2.42*j,1.56,2.14,4.16,2.64,j%2?0x559d8a:0xa45631);
    }
    m.box(0,4.53,5.08,7.28,9.24,.41,C.ink,M.rock);
    m.box(0,9.21,5.26,9.59,1.23,1.31,C.cedar,M.wood);
    m.box(0,20.01,4.21,31.61,.71,.83,C.iron,M.metal);
    m.box(0,21.09,4.21,31.61,.59,1.11,C.amber,M.paint);
    for(let i=0;i<6;i++)m.rock(-13+i*.59,1.26,4.71,1.33,2.26,1.56,i%2?0xb54b23:0x619c71);
    const trolley=m.act();
    trolley.box(0,.84,0,4.16,1.09,2.19,C.amber,M.metal);
    const pendulum=trolley.act((p,w,r)=>[0,0,0,0,0,(r?.054:.181)*sin(2*TAU*p)*pulse(p,0,.74)]);
    for(const s of both)pendulum.line([s*1.72,.71,0],[s*1.72,-5.24,0],.121,C.iron);
    const skip=pendulum.at(0,-5.24,0).act(p=>[0,0,0,0,0,-1.817*pulse(p,.573,.971)]);
    skip.turn([[-2.63,1.11,C.iron],[0,2.21,C.terra],[.11,2.31,C.cane]],m.n(10,8,6),M.metal,false);
    skip.orb(0,.07,0,1.94,.76,1.91,0x783c21,M.rock);
    const hopper=m.at(10.43,0,5.27);
    hopper.turn([[-1.81,2.26,C.iron],[7.34,2.59,C.terra],[9.81,4.61,C.iron]],m.n(10,8,6),M.metal,false);
    hopper.post(0,0,9.81,9.91,4.03,C.ink,M.rock);
    for(let j=0;j<4;j++) {
      const flow=hopper.act(p=>{
        const u=clamp((p-.661-.026*j)/.183);
        return [.91+1.51*u,14.57-5.09*u*u,-1.03+u,.91*u,.73*u,.81*u,pulse(u,0,1)];
      });
      const q=m.rng(9+j);
      for(let i=0;i<m.n(12,7,4);i++)flow.fleck(q(-.71,.89),q(-.73,.63),q(-.76,.76),
        q(.11,.37),q(.29,.83),i%3?C.terra:0x529178,M.rock);
    }
  });
  scene("copper","belt",shore(22.7,17.4),m=>{
    const point=u=>[-14+28*u,4.71+7.13*u,1.62];
    for(const d of both) {
      const s=m.at(0,0,2.37*d);
      s.line(point(0),point(1),.43,C.terra);
      const drum=m.at(...point(d<0?0:1)).act((p,w,r)=>[0,0,0,0,0,-TAU*ease(p)*(r?.77:2.41)]);
      drum.line([0,0,-2.32],[0,0,2.32],.89,C.iron);
      drum.line([0,0,2.33],[0,0,2.48],.97,C.amber);
      drum.box(0,0,2.51,.19,1.73,.19,C.ink,M.metal);
      for(let j=0;j<4;j++){
        const [x,y,z]=point(j/3);
        s.post(x,z,-2.21,y,.41,C.steel);
        if(j<3)s.line([x,-1.81,z],[x+9.34,y+1.31,z],.18,C.terra);
      }
    }
    const roller=(d,h)=>{const [x,y,z]=point(d);return [x,y+.93,z+h];};
    for(let j=0;j<2;j++) {
      const z=1.94*j;
      m.quad(roller(0,z),roller(0,z-1.94),roller(1,z-1.94),roller(1,z),C.ink,M.matte);
    }
    const mouth=m.at(-15.53,0,1.61);
    mouth.turn([[-2.41,3.56,C.iron],[4.36,3.01,C.iron],[6.71,3.09,C.cedar],
      [10.31,5.41,C.terra]],m.n(11,8,6),M.metal,false);
    mouth.orb(0,10.29,0,4.89,1.09,4.79,0x80472f,M.rock);
    for(let j=0;j<8;j++){
      const load=m.act(p=>{
        const d=j/8+.592*ease(p,.033,.94),u=d-Math.floor(d);
        const [x,y,z]=point(u);
        return [x,y+1.11,z,0,0,.249,ease(u,0,.059)*(1-ease(u,.97,1))];
      });
      load.box(0,0,0,.17,.48,4.06,C.sage,M.metal);
      for(let i=0;i<m.n(8,5,3);i++){
        const r=.42+.31*cos(i+j)**2;
        load.rock(.61+(i%2)*1.12,-.12,(i%3-1)*1.12,r,.52+r,.91*r,
          (i+j)%3?0xad4724:0x4c8777);
      }
    }
    m.rock(16.03,-2.26,1.43,5.53,5.74,5.78,C.rock);
  });

  // 34. Shoreside reach truck unloads a pallet. The distant loading
  // platform on the listing ship has its own small deck vehicle.
  function tyre(f,r,width,paint) {
    f.line([-.5*width,0,0],[.5*width,0,0],r,C.ink,M.matte);
    f.line([-.52*width,0,0],[.52*width,0,0],r*.59,paint);
    if(f.mid)f.line([-.531*width,0,0],[.531*width,0,0],r*.19,C.steel);
  }
  scene("docklands","forklift",shore(21.8,12.8,{path:p=>[-10.86+17.68*ease(p,.019,.563),2.54,1.21,PI/2]}),m=>{
    m.box(0,.07,0,36.64,4.83,17.24,C.iron,M.rock);
    for(let j=-2;j<=2;j++){
      const stack=m.at(6.41*j,2.49,-5.19,PI/2);
      for(let i=0;i<2+j%2;i++)stack.at(0,2.58*i,0).cargo([C.rust,C.lagoon,C.amber,C.lapis,C.terra][j+2],6.1);
      m.box(j*6.41,2.51,6.42,3.14,.074,.29,C.amber,M.paint);
    }
    const truck=m.act();
    truck.box(0,1.24,0,2.81,1.51,4.63,C.amber,M.paint);
    truck.box(0,2.01,-1.73,2.71,1.29,1.19,C.iron,M.metal);
    truck.box(0,3.96,-.24,2.73,.31,2.69,C.amber,M.paint);
    truck.post(0,-1.43,4.08,4.51,.154,C.amber,M.light);
    truck.at(0,1.98,-.31).person(C.amber,{cap:C.ivory,crouch:.27,lean:.19});
    for(const d of both){
      for(const s of both){
        tyre(truck.at(s*1.26,.68,1.59*d),.68,.67,C.steel);
        truck.post(s*1.21,1.12*d,1.96,3.92,.109,C.iron);
      }
      truck.post(1.09*d,2.38,.21,5.31,.154,C.iron);
      truck.line([1.37*d,.19,2.53],[1.37*d,5.44,2.53],.126,C.steel);
    }
    truck.box(0,5.29,2.38,2.82,.38,.54,C.iron,M.metal);
    const load=truck.act(p=>[0,2.26-2.17*ease(p,.51,.921),0]);
    for(const d of both){
      load.box(.83*d,.061,4.21,.28,.124,3.49,C.iron,M.metal);
      load.box(.83*d,1.16,2.55,.29,2.21,.29,C.iron,M.metal);
    }
    load.box(0,.246,4.38,3.58,.27,3.39,C.oak,M.wood);
    for(let j=0;j<2;j++)for(const d of both) {
      const crate=load.at(.84*d,j*1.31+.41,4.38);
      crate.box(0,.64,0,1.58,1.28,3.29,C.cane,M.wood);
      for(const s of both)crate.box(0,.64,s*1.11,1.64,1.31,.081,C.iron,M.metal);
    }
  });

  function harbourTug(boat,color){
    const deck=boat.hull(10.41,4.56,1.27,.83,color);
    deck.at(0,0,.66).cabin(3.21,2.11,4.29,C.ivory).mast(3.37,C.amber);
    for(const s of both) {
      for(let j=-1;j<=1;j++)deck.at(2.19*s,-.31,j*2.39,PI/2).ring(0,0,0,.72,.72,.147,C.ink,M.matte);
      deck.post(1.38*s,-1.77,.01,2.11,.37,C.iron);
      deck.post(1.38*s,-1.77,1.97,2.72,.39,color);
    }
    bollards(deck,4.56,10.41,.63);
    boat.wake(10.41,4.56,.014,.96);
  }
  scene("docklands","tugs",sea(24.8,12.3),m=>{
    for(const s of both){
      const boat=m.craft(10.41,4.56,.83,p=>{
        const u=ease(p,.04,.931);
        return [s*(2.89+11.46*u*u),0,-9.6+19.2*u,s*atan2(22.92*u,19.2)];
      });
      harbourTug(boat,s<0?C.amber:C.scarlet);
    }
    const f=m.float((p,w,r)=>[0,.13,.69,0,.091*sin(TAU*p),.26*sin(p*PI)]);
    f.post(0,0,-.87,.66,1.06,C.scarlet,M.paint,.81);
    f.post(0,0,.71,1.13,.97,C.paper,M.paint);
    f.post(0,0,1.1,2.09,.61,C.scarlet,M.paint,.16);
  });

  // 56. The launching cradle belongs to the existing slipway and keeps
  // its rail grade. A broad stern wake travels along both sides of the hull.
  scene("bergen","launch",hero("bergen",{aim:10,
    lead:t=>t.reverse&&t.difficulty==="legend"?552:undefined}),m=>{
    const slip=m.at(4,0,13,.05);
    const cabin=slip.act((p,w)=>{
      const u=show(p,w,0,1/2.4);
      return [0,-4.95*u,9*u];
    });
    cabin.post(0,-4,15.76,21.61,.16,C.steel);
    cabin.box(0,19.14,-4,4.31,.33,.41,C.iron,M.metal);
    cabin.post(0,-4,21.61,21.97,.19,C.scarlet,M.light);
    for(const d of both) {
      cabin.line([4.3*d,10.93,-10],[4.3*d,10.93,10],.11,C.steel);
      for(let j=-4;j<=4;j++)cabin.post(4.3*d,j*2.44,9.91,10.93,.079,C.steel);
      splash(slip.at(6*d,0,17.36),.247,8.51,5.47,.81);
      const crest=slip.act((p,w)=>{
        const u=clamp((p-.278)/.51),k=pulse(u,0,1);
        return [d*(5.32+8.41*u),.17,16.31*u,-d*.13,0,0,k,k,k];
      });
      for(let j=-8;j<=8;j++){
        const z=1.04*j,h=2.27*(1-j*j*.012);
        crest.fleck(d*1.71*sin(j*.91),h*.21,z,.91,h,C.ice,M.spray);
      }
    }
  });
  scene("bergen","winch",shore(17.2,21.7),m=>{
    m.box(0,.14,0,25.61,4.37,16.11,C.rock,M.rock);
    for(const d of both) {
      const warehouse=m.at(5.77*d,2.33,-2.67);
      const c=d<0?C.terra:C.cane;
      warehouse.box(0,6.51,0,10.87,13.03,9.27,c,M.wood);
      gable(warehouse.at(0,13.02,0),10.99,9.54,4.33,c,C.iron);
      for(const dx of both)sash(warehouse.at(dx*3.76,7.16,4.72),2.21,3.16,null,C.ivory);
      warehouse.box(0,10.09,6.12,1.17,.77,5.37,C.cedar,M.wood);
      const drum=warehouse.at(0,9.67,8.11).act((p,w,r)=>[0,0,0,0,d*TAU*ease(p)*(r?.67:1.26)]);
      drum.line([-1.36,0,0],[1.36,0,0],.89,C.ink);
      for(const s of both){
        drum.line([1.34*s,0,0],[1.61*s,0,0],1.16,C.terra);
        drum.line([1.66*s,-1.01,0],[1.66*s,1.01,0],.11,C.amber);
      }
      const pallet=warehouse.act(p=>[0,3.11+d*(2.69-5.38*ease(p)),8.97]);
      pallet.box(0,.18,0,3.74,.34,3.29,C.oak,M.wood);
      pallet.post(0,0,.36,2.14,1.1,C.terra,M.metal);
      pallet.post(0,0,.89,1.41,1.11,C.ivory,M.paint);
      for(const s of both) {
        warehouse.rig([.61*s,9.67,8.97],pallet,[1.66*s,.34,.81*s],.074,C.cane);
        pallet.line([1.66*s,.34,.81*s],[1.66*s,.34,-.81*s],.084,C.cane,M.fabric);
      }
    }
  });

  // 60. A wet coring bit rises through the moon pool. The helical flight
  // and its drive head rotate and translate together, below the service hoist.
  scene("stavanger","drill",sea(16.1,27.7),m=>{
    for(const x of [-7,7]){
      for(const s of both){
        m.post(x,4.71*s,-3.6,6.39,1.67,C.iron);
        m.post(x,4.71*s,4.31,6.91,1.81,C.amber);
        m.line([x,6.72,s*4.71],[x*.36,22.64,s*2.67],.41,C.terra);
      }
      m.box(x,6.92,0,6.61,.94,14.96,C.iron,M.metal);
      m.line([x,6.72,4.71],[x*.36,22.64,-2.67],.31,C.amber);
      m.line([x,6.72,-4.71],[x*.36,22.64,2.67],.31,C.amber);
      jet(m.at(x*.61,6.22,0),-.43*x,-6.61,0,1.19,.26,.121);
      splash(m.at(x*.21,0,0),.174,3.33,2.71);
    }
    m.box(0,22.74,0,8.71,1.41,7.63,C.terra,M.metal);
    const barrel=m.act((p,w,r)=>[0,-2.17+8.96*ease(p,.087,.73),0,(r?1.31:3.26)*TAU*ease(p)]);
    barrel.post(0,0,0,15.61,1.01,C.steel);
    barrel.post(0,0,11.12,13.76,2.14,C.iron);
    barrel.post(0,0,12.41,13.23,2.18,C.amber);
    for(const s of both){
      curve(barrel,m.n(66,39,23),u=>[s*1.34*cos(8*PI*u),.11+11.21*u,s*1.34*sin(8*PI*u)],
        .441,.467,C.amber,M.metal,m.n(6,5,4));
      barrel.line([s*.74,.33,0],[s*.89,-.84,.17],.41,C.iron);
    }
    const rope=m.act(p=>[0,22.14,0,0,0,0,1,1-.94*ease(p,.087,.73),1]);
    rope.post(0,0,-8.81,.01,.47,C.iron);
  });
  // The main tower's gas stack is the single source. Add the smaller
  // blue core, the flickering edges and the wind-borne exhaust there.
  scene("stavanger","flare",hero("stavanger",{aim:53,
    lead:t=>t.reverse&&t.difficulty==="legend"?360:undefined}),m=>{
    const tip=m.at(41,50.31,0);
    for(let j=0;j<5;j++){
      const fire=tip.act((p,w,r,t,water)=>{
        const u=show(p,w,0,1/2.4),intensity=.31+.69*u;
        const [x,z]=m.wind(water,1.28*u);
        return [x,0,z,TAU*j/5+.14*sin(23*p+j),0,.081*cos(11*p+2.17*j),
          intensity,intensity*(.816+(r?.041:.151)*sin(11*p-2.91*j)),intensity];
      });
      fire.turn([[.13,.41,0x239af3,0,.31],[4.21,1.31,0xff6821,0,2.69],
        [8.44,1.74,0xffbf22,.73,3.09],[13.2,.83,0xff7831,0,1.77],[18.9,.033,0xffdb72,0,4.13]],
        m.n(13,8,5),M.lava);
    }
    plume(tip.at(0,8.68,.21),13.81,3.92,0x594945,.053,.51);
  });


  // T10 · 08. A sheltered boat house, horn finials and a small clinker
  // launch under square sail. The painted shields stay with the gunwales
  // as each side works its oars outside the piles.
  function longboat(hull) {
    const deck=hull.hull(16.43,4.14,1.28,1.03,0x714021);
    hull.wake(15.91,4.04,.011,.957);
    for(const s of both) {
      deck.tube([[0,.01,6.17*s],[0,.91,7.94*s],[0,2.77,8.29*s],[0,3.54,8.06*s]],
        .228,C.oak,M.wood);
      deck.orb(0,3.56,8.24*s,.34,.41,.66,C.oak,M.wood);
      deck.line([.04,3.79,8.51*s],[.04,3.77,9.33*s],.19,C.cane,M.wood);
      for(const d of both) {
        deck.line([d*.21,3.89,8.07*s],[d*.34,4.53,7.46*s],.11,C.cane,M.wood,.029);
        deck.orb(d*.31,3.68,8.42*s,.081,.081,.081,C.ink,M.matte,4);
      }
      deck.line([0,10.06,0],[0,.42,s*7.31],.048,C.cane,M.fabric);
      for(let j=-3;j<=3;j++) {
        const z=1.61*j-.61;
        const x=s*(2.11-.047*max(0,j-1)**2);
        deck.line([x,-.19,z],[x+s*.131,-.19,z],.681,j%2?C.terra:C.cane,M.wood);
        if(hull.mid)deck.line([x+s*.15,-.19,z],[x+s*.21,-.19,z],.229,C.iron);
      }
      const bank=deck.at(s*2.08,.31,0).act((p,w,r)=>{
        const angle=p*TAU*(r?2:4);
        return [.21*s*cos(angle),.19*sin(angle),.86*cos(angle),0,0,s*.081*sin(angle)];
      });
      for(let j=-2;j<=2;j++){
        const z=1.73*j;
        bank.line([-1.01*s,.42,z],[2.91*s,-1.59,z],.084,C.cane,M.wood);
        bank.line([2.81*s,-1.59,z],[3.89*s,-1.87,z],.15,C.oak,M.wood,.236);
      }
    }
    deck.post(0,0,0,11.31,.21,C.cedar,M.wood,.157);
    deck.line([-4.39,10.23,0],[4.39,10.23,0],.137,C.cane,M.wood);
    const sail=deck.at(0,10.06,0).act((p,w,r)=>[0,0,0,.29*ease(p),0,0,1,.16+.84*ease(p,.266,.75),1]);
    for(let i=0;i<9;i++){
      const left=-4.14+.92*i;
      const pt=(a,u)=>[a*(1-.086*u),-7.63*u,1.63*sin(PI*u)+.31*u];
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7;
        sail.quad(pt(left,a),pt(left+.92,a),pt(left+.92,b),pt(left,b),i%2?C.ivory:C.terra,M.fabric);
      }
    }
  }
  scene("fjord","longship",sea(27.9,22.3,{path:p=>[0,0,-10.51+23.47*ease(p),0]}),m=>{
    for(const s of both) {
      for(let j=0;j<4;j++)m.post(s*7.37,-18.96+6.6*j,-3.39,15.88,.47,C.cedar,M.wood);
      m.box(s*8.01,1.37,-9.07,2.53,.81,21.82,C.oak,M.wood);
      m.box(s*7.54,8.78,-10.51,.49,13.43,17.26,C.terra,M.wood);
      m.line([s*7.26,9.18,1.03],[s*3.93,15.17,1.03],.43,C.oak,M.wood);
    }
    gable(m.at(0,15.58,-9.77),16.73,22.17,5.12,C.cedar,C.iron);
    longboat(m.craft(16.43,4.14,1.03));
  });
  // Follow a ballistic sheet from a wet lip. Thin tongues overlap at
  // the upstream end, separating as the free-falling water accelerates.
  function spill(m,width,h,reach,color=0x5bb1c4) {
    const n=m.n(22,15,9),steps=m.n(15,10,6);
    const q=m.rng(913+Math.round(h*47));
    const point=(v,u,air=0)=>{
      const t=TAU*v;
      const turbulence=.16+u*.84;
      const lateral=width*((v-.5)*(.93+.138*u)+.009*sin(3*t+u*6.43));
      const y=-h*u*u+.094*cos(4.11*t+u*17.41)+.053*cos(13*t+3.1*u)+air*(1-u);
      const z=reach*u*(1+.047*sin(3*t-.77*u))+.27*cos(7*t+u*5.77)*turbulence+air*u;
      return [lateral,y,z];
    };
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n,c=mix(color,C.surge,.32*cos(i*2.7)**2);
      for(let j=0;j<steps;j++){
        const u=j/steps,v=(j+1)/steps;
        m.quad(point(a,u),point(b,u),point(b,v),point(a,v),
          mix(c,C.ice,.066+.34*u*u+.16*sin(.7*j+2.7*i)**2),M.falls);
      }
      // Broken, narrowing patches of entrained air follow the same
      // surface. A few drops separate from the sheet at the outside bend.
      for(let j=0;j<m.n(4,3,2);j++){
        const start=q(.01,.853),end=min(.98,start+q(.067,.37)),length=end-start;
        const d=q(.059,.19),r=q(.11,.47)/n,x=q(a,b),phase=q(0,TAU);
        const edge=(u,k)=>point(x+r*(.66*sin(u*5.1+phase)+k*(1-.76*u)),start+u*length,d);
        const slices=m.n(4,3,2);
        for(let l=0;l<slices;l++){
          const u=l/slices,v=(l+1)/slices;
          m.quad(edge(u,-1),edge(u,1),edge(v,1),edge(v,-1),
            j%2?C.ice:C.foam,l===0?M.veil:M.spray);
        }
        const [u,v,w]=point(x,start+.83*length,q(.137,.46));
        m.fleck(u,v,w,q(.023,.077),q(.134,.61),C.foam,M.spray);
      }
    }
  }
  scene("fjord","shaft",sea(23.1,42.5),m=>{
    for(const d of both){
      m.rock(10.47*d,-2.61,-4.73,8.14,24.31+3.19*d,9.33,C.slate);
      m.rock(10.36*d,19.41+3.19*d,-5.43,5.39,3.37,7.03,C.paper,M.snow);
    }
    m.rock(0,13.47,-5.68,12.41,4.53,7.71,C.rock);
    spill(m.at(0,18.33,-.07),10.53,21,6.63);
    for(const s of both)splash(m.at(2.84*s,0,6.23),s<0?.06:.21,6.57,6.13);
    const mist=m.at(0,.29,5.42).act((p,w)=>{
      const u=show(p,w,.01,.231);
      return [0,2.13,0,0,0,0,u];
    });
    for(let j=-2;j<=2;j++)mist.orb(j*2.21,1.09,1.63*sin(j),3.51,3.43,4.83,0x8ddcea,M.veil);
    for(let j=0;j<3;j++){
      const light=m.at(-.81,.66,9).act((p,w,r)=>{
        const k=show(p,w,.087+.057*j,.36+.046*j);
        return [0,0,0,0,0,.029*sin(PI*p),k,k,k];
      });
      light.line([-1.36*j,.1,0],[16.29-j*1.41,38.94,1.41+j],j===1?4.7:1.04,
        j===1?0xffde9c:0xfff6dd,M.veil,j===1?1.87:.61);
    }
    const q=m.rng(811);
    for(let j=0;j<m.n(91,48,21);j++)
      mist.fleck(q(-5.71,5.82),q(.06,3.68),q(-2.01,3.71),q(.029,.119),q(.049,.29),C.ivory,M.light);
  });

  // 27. The azimuth matches the three working lenses of the lighthouse
  // headland. Their individual shutters have staggered signal intervals.
  scene("beacons","lighthouse",hero("beacons",{radius:78,height:60,aim:37}),m=>{
    for(const [j,[x,y,z]] of [[-21,32,8],[0,52,-4],[21,38,4]].entries()){
      const lens=m.at(x,y,z).act((p,w,r,t)=>{
        const flow=show(p,w,.038*j,.134+.038*j);
        return [0,0,0,t*.72+TAU*ease(p),0,0,flow,flow,.16+.84*flow];
      });
      const hue=[0xffd277,0xfffcdd,0x76daff][j];
      lens.line([0,0,2.41],[0,0,5.11],1.29,hue,M.light,1.44);
      lens.line([0,0,4.86],[0,0,49.43],1.37,hue,M.veil,6.91);
      if(m.mid)lens.line([0,0,4.99],[0,0,31.89],.91,hue,M.veil,1.91);
    }
  });
  scene("beacons","ferry",sea(38.1,25.9,{draft:6.1,path:p=>{
    const u=ease(p);
    return [-8.71+18.28*u,0,-14.91+28.31*u,.57];
  }}),m=>{
    cloudBank(m.at(0,0,-3.41),23.31,32.61,0xafbec6);
    const vessel=m.craft(26.56,8.63,1.73);
    const deck=vessel.hull(26.56,8.63,2.72,1.73,0x315778,false);
    vessel.wake(22.84,8.11);
    for(const s of both) {
      const wall=deck.at(s*3.67,0,0);
      wall.box(0,2.16,-.71,1.11,4.31,21.41,C.ivory,M.paint);
      wall.box(0,2.92,-.71,1.21,.96,20.44,C.glass,M.glass);
      wall.post(0,-6.47,4.31,9.14,1.17,C.scarlet);
      wall.post(0,-6.47,8.11,9.26,1.19,C.ink);
      wall.post(0,-6.47,6.11,6.91,1.24,C.ivory);
      wall.box(0,3.71,10.01,1.13,.53,.49,C.honey,M.light);
      if(m.mid)wall.line([0,3.68,10.13],[0,-2.74,17.93],.29,C.ivory,M.veil,1.18);
      for(let i=0;i<3;i++)deck.at(s*1.41,0,5.31*i-5.31).car(i%2?C.berry:C.lapis);
    }
    deck.box(0,4.49,.47,8.61,.62,19.87,C.ivory,M.paint);
    deck.at(0,4.71,3.51).cabin(7.84,2.86,7.01,C.terra).mast(6.39,C.ivory);
    deck.box(0,1.56,12.61,6.67,3.13,.44,C.terra,M.metal);
    for(let j=-2;j<=2;j++)deck.box(j*1.36,1.56,12.91,.176,3.07,.21,C.amber,M.paint);
  });
  // At full length, carry the fog past the headland so the outer line
  // also sees it roll across the channel.
  scene("beacons","fogbank",sky(71,26.8,{aim:5,draft:6.1,
    layout:t=>t.difficulty==="legend"?{station:68}:null,
    lead:t=>t.difficulty==="legend"&&!t.reverse?136:124,
  }),m=>{
    cloudBank(m.at(0,0,.49*m.ctx.width),19.71,53.79,0xa9bbc4,-1);
    cloudBank(m.at(0,.19,.68*m.ctx.width),8.12,38.71,0xe3edda,1);
  });

  // 30. The adult follows its cub to a flat rock across the channel.
  // Shoulder and hind legs have opposite phases on each side.
  scene("bear","bear",shore(14.1,15.7,{aim:4.5,path:p=>{
    const u=ease(p,.018,.783);
    return [-3.61+5.73*u,2.11+.056*cos(PI*u*12),-2.37+5.29*u,.81,0,.026*sin(TAU*6*u)];
  }}),m=>{
    m.post(0,0,-3.24,2.17,11.77,C.rock,M.rock,10.14,12);
    m.rock(-5.71,-1.47,7.39,3.11,4.03,3.01,C.bone);
    for(let i=-2;i<=2;i++)pine(m.at(3.43*i,1.71,-6.07+.91*cos(i)),8.26+2.67*sin(i+1));
    const adult=m.act(),hide=0x5c3422,face=0x9c6443;
    adult.orb(0,1.07,0,.701,.691,1.19,hide,M.matte);
    adult.orb(0,1.36,.63,.664,.676,.71,0x663723,M.matte);
    adult.orb(0,1.11,-.81,.636,.651,.68,hide,M.matte);
    const head=adult.at(0,1.44,.94).act(p=>[0,0,0,-.96*ease(p,.52,.766),.42*sin(PI*ease(p,.63,.972))]);
    head.orb(0,.11,.44,.468,.443,.464,hide,M.matte);
    head.orb(0,-.07,.833,.261,.203,.39,face,M.matte);
    head.orb(0,-.024,1.162,.147,.117,.141,C.ink,M.matte);
    for(const d of both){
      head.orb(d*.36,.434,.41,.142,.169,.093,hide,M.matte);
      head.orb(d*.233,.141,.812,.044,.047,.046,C.ink,M.glass,5);
      for(const s of both){
        const leg=adult.at(.394*d,.98,.784*s).act(p=>{
          const u=ease(p,.018,.783),a=TAU*3*u+(s*d<0?PI:0);
          return [0,.063*max(0,sin(a)),0,0,.48*cos(a)*pulse(p,0,.941)**.44];
        });
        leg.line([0,.31,0],[0,-.839,-.091*s],.329,hide,M.matte,.21);
        leg.orb(0,-.816,.093,.239,.181,.39,0x442619,M.matte,7);
        if(m.near)for(let k=-1;k<=1;k++)leg.line([k*.089,-.81,.41],[k*.098,-.911,.54],.02,C.bone,M.matte,.009);
      }
    }
  });
  scene("bear","salmon",sea(15.8,11.9,{
    lead:t=>t.reverse?undefined:({novice:106,rookie:73})[t.difficulty],
  }),m=>{
    m.rock(0,-3.56,-4.36,11.81,7.48,6.63,0x545e62);
    m.rock(0,1.56,-4.04,10.06,2.38,4.14,C.slate);
    m.quad([-8.29,4.16,-7.41],[8.29,4.16,-7.41],[8.29,4.08,-1.34],[-8.29,4.08,-1.34],
      0x4c9ba1,M.falls);
    spill(m.at(0,4.09,-1.71),16.7,4.81,8.64,0x337385);
    for(const d of both){
      m.rock(10.22*d,-3.41,2.17,3.47,11.29,6.31,C.rock);
      m.rock(9.07*d,-3.16,-5.41,3.21,8.64,3.62,C.slate);
      for(let j=0;j<m.n(5,3,2);j++){
        const bank=m.at((7.81+.47*cos(j*2.57))*d,2.91,-6.29+j*1.38);
        bank.rock(0,0,0,1.44,1.37+.53*sin(j*2.7),1.46,C.rock);
        if(m.mid)bank.rock(0,1.11+.53*sin(j*2.7),0,.87,.34,.79,C.pine,M.leaf);
      }
    }
    for(let j=-1;j<=1;j++){
      const fish=m.act(p=>{
        const u=clamp((p-.174-.14*j)/.381);
        return [j*4.44+.79*sin(u*PI),-1.11+4.41*u+22.11*u*(1-u),8.41-9.36*u,PI,-atan2(26.52-44.22*u,9.36),.18*sin(u*TAU)];
      });
      fish.fish(1.69,0xa6524b);
      splash(m.at(j*4.44,0,8.31),.174+.14*j,2.71,1.61,.49+.14*j);
    }
  });
  // 57. Two hanging feeders cross at the observation ledge. Separate
  // impact fans merge in the same interval as the two jets.
  scene("geiranger","streams",sea(22.8,29.3),m=>{
    m.rock(0,-3.76,-4.41,16.46,21.14,8.96,0x535f68);
    for(const s of both){
      const rock=m.at(9.71*s,0,-1.27);
      rock.rock(0,5.61,-2.14,6.11,18.16,7.23,C.slate);
      rock.rock(0,22.17,-2.11,4.51,2.77,4.09,C.paper,M.snow);
      rock.rock(s*5.61,-2.71,3.54,3.63,13.71,5.71,C.rock);
      const lip=rock.at(-1.61*s,22.43,4.71);
      lip.rock(0,-4.27,-2.36,4.14,4.17,4.23,C.slate);
      lip.quad([-1.94,.04,-4.01],[1.94,.04,-4.01],[1.94,.04,.16],[-1.94,.04,.16],C.surge,M.falls);
      for(const d of both) {
        lip.rock(d*2.74,-3.83,-1.61,1.41,4.31,2.16,C.rock);
        lip.rock(d*2.77,.16,-1.63,.93,.49,1.46,C.ice,M.snow);
      }
      const plume=lip.act((p,w)=>{
        const u=show(p,w,.033,.431);
        return [0,0,0,0,0,0,1,1,1,-s*(9.14/7.63)*u];
      });
      spill(plume,3.84,23.61,7.63,0x6cbde7);
      const foam=m.float((p,w)=>{
        const u=show(p,w,.033,.431);
        return [s*(8.1-8.91*u),.16,10.94,s*1.6*p,0,0,1,.43+.71*u,1];
      });
      for(let j=0;j<m.n(30,18,11);j++){
        foam.fleck(2.07*cos(j*2.39),1.41*sin(j*.81),2.71*sin(j*2.39),.37,1.51,C.foam,M.spray);
      }
      for(let j=0;j<m.n(5,3,2);j++) {
        const a=2.41*j+.47*s;
        foam.orb(2.43*cos(a),1.14+.24*j,2.38*sin(a),2.36,2.16,2.21,C.ice,M.veil,6);
      }
    }
    splash(m.at(0,0,10.73),.291,8.91,8.11);
  });

  scene("geiranger","tourBoat",sea(27.1,14.4,{path:p=>{
    const u=ease(p);
    return [-14.18+27.71*u,0,-3.1+7.61*u,1.301];
  }}),m=>{
    const boat=m.craft(17.37,5.9,1.28);
    boat.wake(16.48,5.91);
    const deck=boat.hull(17.37,5.9,1.48,1.28,C.paper);
    deck.at(0,0,3.71).cabin(4.44,2.67,3.89,C.terra).mast(3.21,C.ivory);
    deck.box(0,1.27,-2.91,5.31,2.48,8.91,C.glass,M.glass);
    deck.box(0,2.59,-2.91,5.54,.34,9.12,C.ivory,M.paint);
    for(const s of both){
      deck.box(s*2.94,-.44,-.91,.121,.44,10.21,C.lapis,M.paint);
      deck.line([2.68*s,3.69,-7.41],[2.68*s,3.69,1.48],.076,C.steel);
      for(let j=0;j<6;j++){
        deck.post(2.66*s,-7.3+j*1.73,0,3.71,.076,C.steel);
        if(m.mid||j%2) {
          const seat=deck.at(1.76*s,2.77,-6.79+j*1.48,s*PI/2);
          seat.person([C.terra,C.lagoon,C.amber,C.lapis][j%4],{cap:j%2?C.ivory:null,crouch:.12});
        }
      }
      const jet=boat.act((p,w)=>[2.41*s,.021,5.42,0,0,0,pulse(p,0,1)*w]);
      for(let j=0;j<m.n(19,13,7);j++)jet.fleck(.19*s*j,.61+.43*sin(j),-.37*j,.19,1.11,C.ice,M.spray);
    }
    deck.line([-2.63,3.69,-7.41],[2.68,3.69,-7.41],.11,C.steel);
  });

  // 58. A smaller northern observatory mirrors the sky ribbons on the
  // curved facets of its dome. Both the upper and lower bands are geometry
  // in the world. The sky and the camera remain untouched.
  scene("tromso","aurora",shore(29.3,52.4,{aim:23}),m=>{
    m.rock(0,-3.61,0,17.41,7.96,14.21,C.slate);
    m.post(0,0,3.67,8.29,12.71,C.steel,M.metal);
    m.post(0,0,7.51,8.61,13.43,C.ice,M.ice);
    const dome=(u,v,r=12.41)=>{
      const a=TAU*u,b=v*1.541;
      return [r*cos(a)*cos(b),8.43+r*sin(b),r*sin(a)*cos(b)];
    };
    const n=m.n(30,20,12),rows=m.n(8,6,5);
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n;
      for(let j=0;j<rows;j++){
        const d=j/rows,e=(j+1)/rows;
        m.quad(dome(a,d),dome(b,d),dome(b,e),dome(a,e),mix(C.glass,C.surge,d*.71),M.glass);
      }
      if(i%2===0)curve(m,rows,u=>dome(a,u,12.51),.111,.079,C.steel,M.metal,4);
    }
    m.post(0,0,20.78,21.09,.77,C.ice,M.ice);
    const palette=[0x26d6b1,0x61b8e4,0x825cce];
    curtain(m,palette,-7.61,13.74,30.21,11.44);
    for(let j=0;j<3;j++){
      const h=m.at(0,8.43,0).act((p,w,r)=>{
        const k=.74+.298*show(p,w,.091*j,.29+.091*j);
        return [0,0,0,.37*sin(5*p)-j*.16,0,0,k];
      });
      const v=x=>.31+.084*sin(4*TAU*x+.66*j)+.076*j;
      const pt=(a,d)=>{
        const [x,y,z]=dome(a,v(a)+d,12.44);
        return [x,y-8.43,z];
      };
      for(let i=0;i<2*n;i++){
        const a=i/(n*2),b=(i+1)/(n*2);
        h.quad(pt(a,0),pt(a,.063),pt(b,.071),pt(b,0),tint(palette[j],.64),M.light);
      }
    }
  });
  // Keep the cornice on the open bank opposite the ice-canyon exhibit.
  scene("tromso","cornice",sea(19.2,22.7,{draft:6.18,side:-1,
    layout:t=>t.length>1400&&t.length<2000?{station:76}:null
  }),m=>{
    m.rock(0,-3.31,-4.76,14.31,17.61,8.54,C.slate);
    m.rock(0,12.67,-4.21,13.68,3.77,8.21,C.paper,M.snow);
    const q=m.rng(390);
    for(let j=-3;j<=3;j++){
      const d=q(.26,.39),x=j*3.13,start=.071+.03*Math.abs(j);
      const slab=m.at(x,13.39,3.47).act(p=>{
        const u=clamp((p-start)/d),tail=max(0,p-start-d);
        return [.52*sin(j)*u,-13.93*u*u+.48*sin(25*tail)*Math.exp(-5.41*tail),
          5.86*u+3.51*tail,1.11*u*sin(j),1.86*u+.29*tail,.46*u*cos(j)];
      });
      const h=q(2.17,3.54),w=q(1.69,2.34),z=q(1.86,2.71);
      slab.rock(0,-.67,0,w,h,z,C.ice,M.ice);
      slab.rock(0,h-1.42,0,w*.97,q(.81,1.39),z,C.foam,M.snow);
      if(m.mid)for(let k=0;k<4;k++)slab.fleck(q(-2,2),q(-2.54,.91),1.91,.31,1.69,C.paper,M.snow);
    }
    for(const j of [-1,0,1])splash(m.at(j*6.41,0,9.81),j===0?.34:.442,5.71,4.31);
  });

  Object.assign(SeaRace.sceneryKit.vignettes,{
    blade,airscrew,spill,flightBody
  });
})();
