"use strict";

(()=>{
  const {scene,shore,sea,sky,bed,hero,companion,TAU,M,C,PI,sin,cos,min,max,atan2,hypot,
    ease,clamp,tint,mix,both,pulse,show,curve,splash,plume,surfacing}=SeaRace.sceneryKit.vignettes;

  // Paired cephalic fins bracket the inlet. Each wing pivots on the long
  // cartilaginous edge of the body and trails in a raked, recurved tip.
  function ray(f,size,phase,dorsal) {
    const n=f.n(7,5,3);
    const v=(x,y,z)=>[x*size,y*size,z*size];
    const belly=0xddf8de;
    f.orb(0,0,.1*size,.36*size,.106*size,.52*size,dorsal,M.matte);
    f.orb(0,-.045*size,.087*size,.31*size,.077*size,.51*size,belly,M.matte);
    f.line(v(0,.01,-.28),v(.07,0,-1.27),.052*size,dorsal,M.matte,.012*size);
    f.tri(v(0,.05,-.42),v(0,.17,-.38),v(0,.08,-.24),dorsal,M.matte);
    for(const s of both) {
      f.tube([v(s*.2,0,.46),v(s*.24,.02,.65),v(s*.19,.095,.73)],.072*size,dorsal,M.matte);
      f.orb(...v(s*.25,.06,.39),.057*size,.044*size,.063*size,C.ink,M.glass,5);
      const fin=f.at(s*size*.14,0,.07*size).act((p,w,r)=>{
        const lift=.12+sin(phase+p*PI*5)*(r?.094:.23);
        return [0,0,0,0,0,s*lift];
      });
      const edge=(u,k)=>{
        const z=1-u;
        return v(s*u*1.08,-.059*u+.141*u*u*u+.035*(1-u)*(!k),
          -.26*u*u+(k===1?.438*z:k===-1?-.352*z:0));
      };
      for(let j=0;j<n;j++) {
        const a=j/(n+.041),b=(j+1)/(n+.041);
        for(const z of both)fin.quad(edge(a,z),edge(a,0),edge(b,0),edge(b,z),
          z>0?dorsal:mix(dorsal,C.steel,.24),M.matte);
      }
      if(f.mid)for(let k=0;k<4;k++) {
        const u=.13+.171*k;
        fin.line(edge(u,.1),edge(u+.071,.1),.012*size,belly,M.matte);
      }
      f.line(v(s*.1,.093,.37),v(s*.16,.088,.05),size*.025,belly,M.matte,.011*size);
    }
  }

  // Bubbles differ in diameter and ascent speed. They separate into four
  // packets and flatten at their own waterline instead of falling back.
  function exhale(m,h,r,start=0,duration=.83) {
    const q=m.rng(134);
    for(let i=0;i<m.n(4,3,2);i++) {
      const o=m.act((p,w)=>{
        const u=clamp((p-start-.064*i)/duration);
        const size=w*(1-.18*u)*ease(u,0,.08)*(1-ease(u,.86,1));
        return [r*(.43*sin(6.7*u+i)+.47*u),h*u,r*.57*cos(i*3.1+u*4.77),i+2.42*u,0,0,size];
      });
      for(let j=0;j<m.n(13,9,5);j++) {
        const x=r*q(-.62,.62),z=r*q(-.61,.61),y=h*q(-.216,.094),d=r*q(.078,.239);
        o.orb(x,y,z,d,d*.83,d,j%2?C.spray:C.ice,M.glass,5);
        if(m.mid)o.fleck(x+d*.36,y+d*.61,z+d*.52,d*.31,d*.45,C.foam,M.light);
      }
    }
  }

  // T01 · 02. The school opens on the inner approach to the sandbar.
  scene("coral","rays",bed(14.4,6.1,{lead:65,station:31.2,height:2.9}),m=>{
    const n=m.n(5,5,3);
    for(let j=0;j<n;j++){
      const i=j-(n-1)*.5;
      const body=m.act(p=>{
        const u=ease(p,.04,.81),drift=1.84*p;
        const x=i*(2.76+1.81*u);
        return [x,-3.39-.79*u+.17*sin(11*p+i),-.56+8.41*u+drift-1.42*Math.abs(i),
          atan2(i*1.81,8.41),.067*cos(PI*u*2),.12*sin(2.71*i+u*5)];
      });
      ray(body,1.34-.167*Math.abs(i),i*1.758,i%2?0x2f8092:0x264967);
    }
    // Narrow surface boils above the tips trace the fan even at a
    // grazing camera angle where the clear water becomes reflective.
    const surface=m.float((p,w)=>{
      const u=ease(p,.02,.69);
      return [0,.054,3.83*u,0,0,0,.51+.49*u,w*pulse(p,0,.84),.61+.39*u];
    });
    for(let i=-2;i<=2;i++) {
      const mark=surface.at(i*4.29,0,3.12-2.26*Math.abs(i),i*.265);
      for(const s of both) {
        mark.quad([s*.31,0,0],[s*1.64,.16,-2.16],[s*1.22,-.13,-1.31],[s*.23,.21,-.51],
          C.ice,M.spray);
        for(let j=0;j<m.n(8,5,3);j++)mark.fleck(s*(.29+j*.18),.13*sin(j),-.21*j,.14,.53,C.foam,M.spray);
      }
    }
  });
  scene("coral","bubbles",sea(13.1,7.36),m=>{
    for(let i=-1;i<=1;i++) {
      const reef=m.at(i*7.26,0,i===0?2.36:-.88,.216*i);
      reef.rock(0,-4.76,0,4.87,5.23,4.13,0x966b5d);
      reef.rock(-2.01,-1.32,-1.18,2.77,3.54,2.62,0x865558);
      for(let j=0;j<m.n(6,5,3);j++) {
        const a=(j+.33)*TAU/m.n(6,5,3);
        const f=reef.at(2.32*cos(a),.21,2.18*sin(a),a);
        const h=3.63+1.11*sin(i*1.51+j*3.62),color=j%2?0xe85a50:0xfc8961;
        f.line([0,-.38,0],[.43,h,0],.46,color,M.rock,.24);
        for(const s of both) {
          const fork=f.at(.16,h*.29,0);
          fork.line([0,0,0],[s*.89,.89,.12],.269,color,M.rock,.21);
          fork.line([s*.89,.89,.12],[s*1.09,h*.66,.23],.21,0xffac7b,M.rock,.15);
          if(m.mid)fork.line([s*.92,1.16,.17],[s*1.54,h*.53,.69],.17,color,M.rock,.099);
        }
      }
      exhale(reef.at(.5,-.21,1.16),6.79,1.3,.035*(i+1),.69);
    }
  });

  // 17. A nursery of ridged oysters opens in sequence beside the pavilion.
  scene("pearl","openShell",sea(13.6,8.4),m=>{
    m.rock(0,-4.4,0,11.31,5.18,8.3,0x8a635e);
    for(let i=-1;i<=1;i++) {
      const hinge=m.at(i*6.37,1.29,-1.62-1.51*Math.abs(i),-.38*i);
      hinge.rock(0,-1.36,2.39,3.94,1.42,3.11,0xc38976);
      hinge.orb(0,.79,2.82,1.11,1.12,1.09,0xfff0d0,M.glass);
      hinge.orb(.41,1.37,3.53,.24,.21,.23,C.foam,M.light,7);
      const upper=hinge.act((p,w)=>{
        const start=.031+.078*(i+1);
        return [0,0,0,0,-.13-1.15*show(p,w,start,start+.291)];
      });
      const n=m.n(28,16,10),r=m.n(7,4,3);
      for(const lid of [upper,hinge]) {
        const facing=lid===upper?1:-1;
        const point=(j,k)=>{
          const a=(j/n-.5)*2.21,u=(k+.1)/(r+.1);
          const z=5.91*u*(1-.052*(j%2));
          return [z*.65*sin(a),facing*(.21+1.27*sin(u*PI)+.17*(j%2))*cos(.79*a),z*cos(a)];
        };
        for(let j=0;j<n;j++){
          for(let k=0;k<r;k++) {
            const color=mix(i===0?0xb74f65:0xc07478,0xffe6c6,(k+.44*(j%2))/r);
            lid.quad(point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),color,M.paint);
          }
          lid.line(point(j,r),point(j+1,r),.109,C.ivory,M.paint);
        }
      }
    }
    if(m.mid)for(let i=-6;i<=6;i++)
      m.post(i*1.41,6.48-i*i*.11,.14,1.33+.48*sin(i*7.6),.32,i%3?C.terra:C.rose,M.rock,.226,6);
  });
  scene("pearl","diver",sea(7.5,6.4,{draft:6.4,
    lead:t=>t.reverse?undefined:({novice:81,legend:117})[t.difficulty],
  }),m=>{
    const raft=m.craft(4.17,2.04,.22,p=>[-2.65,.03,-1.06,.53+.26*p]);
    const d=raft.hull(4.17,2.04,.42,.22,0xede7ce,false);
    d.box(0,.19,-1.37,1.78,.44,.7,C.oak,M.wood);
    d.post(-.68,-1.43,0,2.23,.052,C.navy);
    d.box(-.11,1.95,-1.43,1.16,.61,.039,C.scarlet,M.flag);
    d.line([-.57,2.18,-1.38],[.37,1.73,-1.38],.064,C.ivory,M.flag);
    if(m.mid)for(const x of both)d.post(x*.29,-1.4,.36,1.24,.18,C.amber);
    const swimmer=m.float(p=>[.46,-.38-.63*ease(p,.11,.73),1.25,1.09,.24*ease(p,.09,.43)]);
    swimmer.orb(0,0,0,.362,.294,.631,C.ink);
    swimmer.line([0,.31,-.48],[0,.31,.16],.169,C.amber,M.metal);
    swimmer.orb(0,.139,.71,.236,.253,.291,C.navy);
    swimmer.box(0,.169,.92,.44,.19,.114,C.cyan,M.glass);
    swimmer.tube([[0,.01,.98],[.31,.11,.83],[.33,.27,.39],[.1,.37,.09]],.043,C.ink);
    for(const s of both) {
      swimmer.line([s*.28,0,.31],[s*.57,-.19,.39],.105,C.navy);
      swimmer.line([s*.57,-.19,.39],[s*.38,.01,.78],.09,C.navy);
      const foot=swimmer.at(s*.145,0,-.44).act(p=>[0,0,0,0,.261*s*sin(5*PI*p)]);
      foot.line([0,0,0],[s*.16,-.237,-.54],.128,C.navy,M.paint,.109);
      foot.line([s*.16,-.237,-.54],[s*.199,-.079,-.94],.106,C.ink,M.paint,.069);
      foot.box(s*.23,-.063,-1.12,.28,.05,.52,C.honey,M.paint);
    }
    exhale(m.at(1.28,-.38,1.69),2.92,.49,.038,.52);
    splash(m.at(1.19,0,1.53),.14,1.51,.64,.92);
  });

  // 71. A silvery shoal bolts toward the surface as the resident reef
  // sharks dive. Their deep-water silhouettes live in the exhibition kit.
  scene("borabora","sharks",companion("borabora","sharks",{height:7.92,lead:57}),m=>{
    const surface=m.at(0,m.ctx.along(0,0)[1],0);
    for(const s of both) {
      const shoal=m.act((p,w,r)=>{
        const u=ease(p,.02,.69);
        return [s*(.78+3.46*u),2.71+2.35*sin(PI*u),-3.54+5.73*u,s*(.42+.76*u),
          -.47*cos(PI*u),s*.13];
      });
      const n=m.n(13,8,5);
      for(let j=0;j<n;j++)
        shoal.at(s*.46*(j%3),.56*sin(j),1.3-2.64*j/n,.11*cos(j)).fish(.51+.14*sin(j),j%3?C.ice:C.honey);
      // The shoal parts the actual wave above it. A pair of narrow broken
      // crests makes the split visible before the rider is over the reef.
      const flash=surface.float((p,w,r)=>{
        const u=ease(p,.02,.69);
        const k=show(p,w,.01,.115)*(1-ease(p,.48,.74));
        return [s*(.78+3.46*u),.031,-3.54+5.73*u,s*(.42+.76*u),0,0,k,k*(r?.48:1),k];
      });
      const count=m.n(8,6,4);
      for(const d of both)for(let i=0;i<count;i++){
        const u=i/count,v=u+.91/count;
        const ridge=(f,h,w)=>[d*(.13+1.93*f+.27*sin(PI*f)+w),h,1.31-3.54*f];
        const h=.091+.052*cos(11*u+s);
        flash.quad(ridge(u,-.047,-.16),ridge(v,-.046,-.16),ridge(v,h,.17),
          ridge(u,h*.81,.18),i%3?C.ice:C.foam,M.falls);
        flash.fleck(...ridge(u,h,.21*sin(i*.71)),.103,.13,C.foam,M.spray);
      }
    }
  });

  // A racing cat carries a high-aspect, fully battened turquoise mainsail
  // and a fleecy jib. The resort's stationary visitor stays on its berth.
  scene("borabora","catamaran",sea(22.7,21.6,{returnTime:15,path:p=>{
    const f=ease(p,.19,.96);
    return [-10.91+22.46*f,0,-.52+4.4*sin(f*PI),atan2(22.46,4.4*PI*cos(f*PI)),0,-.082*sin(f*PI)];
  }}),m=>{
    const cat=m.craft(13.12,6.12,.82);
    for(const s of both) {
      const pontoon=cat.at(2.84*s,0,0);
      pontoon.hull(13.12,1.31,1.09,.82,C.lapis);
      pontoon.box(0,.83,-1.02,1.33,.16,7.86,C.cyan,M.paint);
      cat.line([2.81*s,1.24,-1.86],[0,17.92,1.12],.052,C.steel);
      cat.line([2.81*s,1.24,2.38],[0,17.82,1.12],.056,C.steel);
      pontoon.wake(13,1.4,.19,.97);
      for(const z of [-3.71,.9,4.01])
        cat.line([0,1.14,z],[s*3.35,1.14,z],.18,C.steel);
    }
    cat.box(0,1.29,-.06,5.78,.18,7.69,C.paper,M.fabric);
    cat.at(0,1.34,-.81).cabin(3.21,1.61,3.83,C.ivory,C.glass);
    cat.post(0,1.12,1.32,18.43,.154,C.paper);
    cat.line([0,3.21,1.12],[0,3.21,-4.76],.144,C.iron);
    const sail=cat.at(0,3.24,1.12).act((p,w)=>[0,0,0,-.19*ease(p,.06,.47),0,0,1,.053+.947*show(p,w,.01,.46),1]);
    const n=m.n(11,7,5);
    for(let i=0;i<n;i++) {
      const sheet=(u,v)=>[1.04*sin(PI*u)*(.81-.52*v),14.69*v,-5.76*u*(1-.83*v)];
      const a=i/n,b=(i+1)/n;
      for(let j=0;j<n;j++) {
        const c=j/n,d=(j+1)/n;
        sail.quad(sheet(c,a),sheet(d,a),sheet(d,b),sheet(c,b),
          i===n-1||i===1?C.honey:j===n-1?C.lapis:i%3===0?C.lagoon:0x1b8cbd,M.fabric);
      }
      if(m.mid)sail.line(sheet(0,a),sheet(1,a),.042,C.ivory);
    }
    const jib=cat.at(0,1.43,1.19).act((p,w)=>[0,0,0,.37*ease(p,.25,.69),0,0,1,.041+.959*show(p,w,.22,.59),1]);
    jib.tri([0,.31,0],[.09,15.72,0],[.93,2.17,2.88],C.foam,M.fabric);
    jib.tri([.09,15.72,0],[0,.49,5.17],[.93,2.17,2.88],C.ivory,M.fabric);
    jib.tri([0,.49,5.17],[0,.31,0],[.93,2.17,2.88],C.berry,M.fabric);
    cat.line([0,17.31,1.18],[0,1.28,6.39],.046,C.steel);
    if(m.mid)cat.at(1.94,1.42,-2.14,-.38).person(C.amber,{cap:C.paper});
  });
  scene("borabora","dolphins",companion("borabora","jumping-dolphins-fish",{
    // On the short return run the old range let the jump fall behind
    // the spit. Keep the two strings of splashes next to the live pod.
    lead:t=>(t.reverse?{novice:86,pro:137}:{novice:73,rookie:81,sport:93})[t.difficulty],
  }),m=>{
    // Intersect each creature's parabolic leap with y=0 to locate entry
    // and exit in its orbit. Every crown coincides with the existing mesh.
    for(let i=0;i<3;i++) {
      const r=9.33+i*2.26,peak=1.88+i*.221;
      for(const s of both) {
        const when=peak+s*Math.sqrt((1.3+.38*i)/4.905);
        const a=m.ctx.phase+.17*i+TAU*when/11.76;
        const p=(when-.32)/4.7;
        splash(m.at(r*sin(a),0,r*cos(a)),p-.014,2.09,s<0?1.27:2.61,p+.26);
      }
    }
  });

  // The resident pod by the buoys passes later, outside the orbit of
  // the jumping animals. Rings detach at consecutive points on its arc.
  scene("borabora","pod",companion("borabora","dolphins",{
    height:9.12,
    lead:t=>t.difficulty==="legend"?(t.reverse?126:108)
      :t.reverse&&t.difficulty==="pro"?117:93,
    path:p=>[0,1.76+3.73*surfacing(p),0],
  }),m=>{
    // The exhibit datum is the seabed. Let the breath reach the still
    // surface before the wave probe adds the actual crest displacement.
    const surface=m.at(0,m.ctx.along(0,0)[1],0);
    for(let i=0;i<3;i++) {
      const start=.016+i*.094;
      // Reconstruct the animal's release point at the beginning of each
      // exhalation. The trail and bubbles stay there while the pod swims.
      const breath=(p,t)=>{
        const a=m.ctx.phase+.43*(t-max(0,p-start)*4.7);
        const yaw=atan2(2.27*cos(a),-1.98*sin(a));
        const x=1.8*(i-1),z=1.02-.44*Math.abs(x);
        return [2.27*sin(a)+cos(yaw)*x+sin(yaw)*z+.32*sin(TAU*start),
          1.98*cos(a)+cos(yaw)*z-sin(yaw)*x+.26*sin(PI*start),yaw];
      };
      const center=m.act((p,w,r,t)=>{
        const u=clamp((p-start)/.316);
        const [x,z,yaw]=breath(p,t);
        const k=pulse(u,0,1)*w;
        const from=1.86+3.73*surfacing(start);
        return [x,from+(5.75-from)*u,z,yaw,0,0,k];
      });
      const q=m.rng(231+i);
      for(let j=0;j<m.n(17,11,7);j++){
        const a=TAU*q(),d=q(.34,1.18),r=q(.053,.169);
        center.orb(d*cos(a),q(-.73,.87),d*sin(a),r,.91*r,r,C.foam,M.glass,5);
      }
      splash(surface,start+.286,2.17,.66,start+.742,breath);
      const runoff=surface.float((p,w,r,t)=>{
        const [x,z]=breath(p,t);
        const u=clamp((p-start-.27)/.52);
        const k=w*pulse(u,0,1);
        return [x,.084,z,u,0,0,k,k,k];
      });
      // Narrow arcs of froth, broken up by the backs and dorsal fins.
      // Droplets near a passing rider must stay at the scale of spray.
      const count=m.n(32,22,17);
      for(let j=0;j<count;j++){
        const a=j*TAU/count,d=q(1.11,1.69),b=a+q(.51,.91)*TAU/count;
        const extent=q(.16,.42),h=q(.023,.16),v=q(.42,1.1);
        const pt=(a,d,y)=>[d*sin(a),y,d*cos(a)];
        runoff.quad(pt(a,d,.006),pt(b,d,.023),pt(b,d+extent,h),pt(a,d+extent*.84,h*.73),
          j%4?C.foam:C.spray,M.spray);
        runoff.fleck(d*v*sin(a),q(.06,.41),d*v*cos(a),q(.028,.073),q(.09,.27),C.foam,M.falls);
        if(m.near)runoff.orb((d-.11)*sin(a),h+.064,(d-.11)*cos(a),.046,.058,.048,C.ice,M.glass,4);
      }
    }
  });

  // 73. On the outrigger the crew hoists a woven, striped lug. Both
  // bamboo yards move with the cloth, while the mast and stays stay taut.
  scene("fiji","sail",sea(16.2,16.9,{path:p=>{
    const q=ease(p,.22,1);
    return [6.9-14.41*q,.02,3.74*sin(q*PI),atan2(-14.41,3.74*PI*cos(q*PI)),0,.084*sin(q*PI)];
  }}),m=>{
    const canoe=m.craft(12,4.52,.62);
    canoe.hull(12,1.69,.99,.62,C.oak);
    canoe.wake(12,2.4,.18,.99);
    for(const d of both) {
      const x=d*5.79;
      canoe.tube([[0,.74,x],[0,1.55,x+d*.36],[0,2.12,x+d*.31],[0,2.41,x]],.192,C.cedar,M.wood);
      canoe.box(.31*d,1.04,-.37,.19,.24,7.91,C.terra,M.wood);
      canoe.line([-.65,.87,d*2.85],[3.86,.57,d*2.85],.14,C.oak,M.wood);
      canoe.line([0,12.41,.69],[0,1.54,d*5.86],.06,C.cane,M.wood);
    }
    canoe.at(3.73,0,0).hull(8.82,.77,.57,.32,C.terra);
    canoe.box(1.66,1.16,.33,3.73,.19,4.11,C.cane,M.wood);
    canoe.post(0,.66,1.17,13.43,.18,C.cedar,M.wood,.11);
    for(let i=-1;i<=1;i++)canoe.at(1.48,1.28,i*1.52,-.72).person(i?C.scarlet:C.fern,
      {crouch:.4,cap:C.cane,stride:.13});
    const lug=canoe.at(0,2.83,.64,-.21).act((p,w)=>{
      const u=show(p,w,.02,.49);
      return [0,.38*u,0,.25*u,0,0,1,.09+.91*u,1];
    });
    const weave=(u,v)=>[1.44*sin(PI*u)*sin(PI*v),v*(9.78-3.12*u)+.66*u,2.34-7.92*u];
    for(const v of [0,1])lug.line(weave(0,v),weave(1,v),.113,C.cedar,M.wood);
    const n=m.n(12,8,4);
    for(let j=0;j<n;j++)for(let k=0;k<n;k++) {
      const a=j/n,b=(j+1)/n,u=k/n,v=(k+1)/n;
      const paint=j%4===0||k===0?C.rust:k===n-1?C.terra:(j+k)%3?C.sand:C.cane;
      if(m.near&&j%4===0) {
        const apex=weave((u+v)/2,b);
        lug.tri(apex,weave(u,a),weave(v,a),C.ivory,M.fabric);
        lug.tri(apex,weave(v,a),weave(v,b),paint,M.fabric);
        lug.tri(apex,weave(u,b),weave(u,a),paint,M.fabric);
      } else lug.quad(weave(u,a),weave(v,a),weave(v,b),weave(u,b),paint,M.fabric);
    }
  });

  // Articulated primaries lag the upper wing; the shortened gesture under
  // reduced motion still preserves the two clean glide intervals.
  function wings(m,hue,tip,wingspan,beat=9,glide=true) {
    const k=wingspan/2;
    const v=(x,y,z)=>[x*k,y*k,z*k];
    m.orb(...v(0,0,.01),.132*k,.154*k,.428*k,hue,M.matte,7);
    m.orb(...v(0,.108,.334),.141*k,.143*k,.185*k,hue,M.matte,7);
    m.line(v(0,.084,.44),v(0,.071,.731),.071*k,C.amber,M.matte,.012*k);
    for(const s of both) {
      const mark=m.at(...v(.1*s,.16,.41));
      mark.orb(0,0,0,.036*k,.033*k,.032*k,C.ink,M.glass,4);
      m.tri(v(.041*s,0,-.12),v(0,.026,-.668),v(.149*s,.014,-.74),tip,M.fabric);
      const roll=(p,w,r,d)=>s*(.135+(r?.11:.58)*sin(p*PI*beat-d)*w*(glide?1-.94*pulse(p,.27,.87):1));
      const arm=m.at(...v(.074*s,0,.127)).act((p,w,r)=>[0,0,0,0,0,roll(p,w,r,0)]);
      const elbow=arm.at(...v(.47*s,0,.01)).act((p,w,r)=>[0,0,0,0,0,roll(p,w,r,1.21)*.48-.24*s]);
      arm.quad(v(0,.01,.065),v(.48*s,0,.13),v(.48*s,0,-.25),v(0,.022,-.376),hue,M.fabric);
      elbow.tri(v(-.01*s,.01,.14),v(0,.01,-.23),v(.471*s,0,-.193),hue,M.fabric);
      const count=m.n(6,4,3);
      for(let i=0;i<count;i++) {
        const u=i/count,x=.526-.208*u;
        elbow.tri(v(.07*s,.012,.105-.309*u),v(x*s,0,-.073-.29*u),
          v(.01*s,.02,-.09-.13*u),i%3?tip:hue,M.fabric);
      }
    }
  }
  scene("fiji","blueBird",sky(85,31,{draft:2.1,aim:18,lead:101,path:(p,w,r,c)=>{
    const x=(10.5-18.42*p)*c.forward,y=15.81+7.82*(1-pulse(p,0,.93));
    const k=show(p,w,0,.064)*(1-ease(p,.94,1));
    return [x,y,12+69*p,atan2(-18.42*c.forward,69),.23*cos(PI*p),-.52*cos(PI*p)*c.forward,k];
  }}),m=>{
    const f=m.act();
    wings(f,0x087adf,0x1833a7,3.77,12);
    const tail=f.at(0,0,-.84).act((p,w,r)=>[0,0,0,0,(r?.037:.144)*sin(15*p)]);
    for(const s of both) {
      tail.quad([.05*s,0,0],[.16*s,.06,.24],[.51*s,.09,-.84],[.28*s,0,-1.47],0x2755ba,M.fabric);
      tail.tri([.28*s,0,-1.47],[.51*s,.09,-.84],[.43*s,.23,-1.81],C.ice,M.fabric);
    }
    // The shadow reaches the channel before the gliding wings pass above.
    const shade=m.float((p,w,r)=>{
      const [x,,z,a,,,k]=m.ctx.path(p,w,r);
      return [x-.81,.061,z+1.23,a,0,0,k];
    });
    shade.orb(0,0,0,1.93,.037,.66,C.ink,M.veil);
    shade.orb(0,0,-.36,.47,.031,1.48,C.navy,M.veil);
  });

  // 91. A free-swimming oceanic manta passes under the racing line,
  // clear of the keel. The larger ray under the hotel is a separate animal.
  scene("maldives","manta",bed(25.2,5.51,{
    lead:t=>t.reverse&&t.difficulty==="legend"?96:71,
    station:21.8,height:2.9,path:(p,w,r,c)=>{
    const z=c.lane+23.8*(p-.5);
    return [4.1*sin(TAU*p),-3.64+.24*sin(TAU*p),z,atan2(4.1*TAU*cos(TAU*p),23.8),0,.085*cos(TAU*p)];
  }}),m=>{
    const rayBody=m.act();
    ray(rayBody,3.36,.21,0x21465b);
    if(m.mid)for(const s of both)for(let k=0;k<4;k++)
      rayBody.at(s*(.55+.24*k),.16,-.71-.61*k).fish(.43,0x659199);
    for(const s of both) {
      const boil=m.float((p,w,r)=>{
        const [x,,z,heading]=m.ctx.path(p,w,r);
        return [x+cos(heading)*s*3.21,.034,z-sin(heading)*s*3.21,heading,0,0,
          w*pulse(p,0,.92)];
      });
      for(let j=0;j<13;j++) {
        const a=PI*j/13;
        const edge=(u,k)=>[1.13*s*cos(u)*k,.053+.069*cos(4.41*u),-3.64*sin(u)*k];
        boil.quad(edge(a,1),edge(a+.24,1),edge(a+.24,1.19),edge(a,1.161),C.ice,M.spray);
        boil.fleck(...edge(a,1.05),.11,.36,C.foam,M.spray);
      }
    }
  });
  scene("maldives","jellyfish",companion("maldives","jellyfish",{height:8.61,lead:73}),m=>{
    // A long cold-light path pulses up through the layers above the bells.
    const n=m.n(22,14,9);
    const surface=m.at(0,m.ctx.along(0,0)[1],0);
    for(let i=0;i<m.n(4,3,2);i++) {
      const line=m.act((p,w,r)=>{
        const u=clamp((p-.074*i)/.76),k=sin(PI*u)*w;
        return [1.01*(u-.5),3.22+3.23*u,0,.41*u,0,0,.87+.11*u,k,.89+.1*u];
      });
      const shimmer=surface.float((p,w)=>{
        // The light spreads laterally as it reaches the surface. Its
        // illuminated area follows the pulse of the bells below.
        const u=clamp((p-.074*i)/.76),k=Math.sqrt(sin(PI*u))*w;
        return [1.01*(u-.5),.041,0,.41*u,0,0,k,k,k];
      });
      for(let j=0;j<n;j++) {
        const a=TAU*(j+.41*i)/n,r=3.48+(.34+i*.52)*sin(3*a+.62*i);
        const x=r*cos(a),z=r*sin(a);
        line.orb(x,.14*sin(j*.47),z,.17,.19,.18,i%2?0xa9d9ff:0x55ffe5,M.light,5);
        if(m.mid)line.fleck(x+.13,.53*sin(a*7),z-.23,.103,.38,C.ice,M.glass);
        shimmer.quad([x-.46,0,z],[x,.048,z-.22],[x+.61,0,z+.16],[x,.057,z+.241],
          i%2?0x9eb8ff:0x41ebda,M.light);
      }
    }
  });

  // T02 · 12. The radio telescope tracks one bolide. A varying-width
  // train follows its true velocity vector, with separated cooling knots.
  function bolide(m,vector,size,color) {
    const [x,y,z]=vector,k=size/hypot(x,y,z),trail=v=>[-v*x*k,-v*y*k,-v*z*k];
    m.orb(0,0,0,size,size,size,C.foam,M.light,7);
    m.line(trail(.13),trail(11.9),.77*size,color,M.light,.18*size);
    m.line(trail(9.42),trail(19.88),.36*size,mix(color,C.foam,.44),M.spray,.049*size);
    for(let i=0;i<m.n(12,7,5);i++) {
      const t=2.49+1.23*i,[u,v,w]=trail(t),r=.091*size;
      const d=(.51+.067*t)*size;
      m.fleck(u+d*sin(i*3.1),v+d*cos(i*3.7),w-d*.4,r,4.52*r,i%3?color:C.ivory,M.light);
    }
  }
  scene("aurora","dish",sky(106,98,{aim:45,lead:t=>t.reverse?240:t.difficulty==="novice"?250:280,path:(p,w,r,c)=>{
    const u=clamp(p*1.28);
    return [(-34+66*u)*c.forward,67.1-34*u,69.8-123*u,0,0,0,show(p,w,0,.059)*(1-ease(p,.656,.78))];
  }}),m=>bolide(m.act(),[66*m.ctx.forward,-34,-123],1.87,C.cyan));

  function curtain(m,colors,off,radius,base,height) {
    for(let i=0;i<colors.length;i++) {
      const strand=m.act((p,w,r)=>{
        const lift=show(p,w,i*.036,.24+i*.061);
        return [(r?2.8:9)*sin(p*3.73+i),base+i*2.7,off+i*5.7,.17*sin(5*p+i),0,0,lift,lift,lift];
      });
      const n=m.n(139,77,43);
      const edge=(u,k)=>{
        const y=5.1*sin(12*u+i)+1.4*cos(38*u-i);
        const length=height*(.44+.16*sin(32*u)+.049*cos(165*u)+.15*cos(8*u+i));
        return [radius*(2*u-1),y+length*k,10.6*sin(i+15*u)+.072*k*length];
      };
      for(let j=0;j<n;j++) {
        const a=j/n,b=(j+1)/n,c=colors[i];
        strand.quad(edge(a,0),edge(b,0),edge(b,.112),edge(a,.112),tint(c,.61),M.light);
        strand.quad(edge(a,.112),edge(b,.112),edge(b,.37),edge(a,.37),tint(c,.52),M.light);
        const v=(j+.67)/n;
        strand.quad(edge(a,.37),edge(v,.37),edge(v,.73),edge(a,.76),tint(c,.48),M.light);
        if(m.mid)strand.tri(edge(a,.74),edge(v,.73),edge(a,.98),tint(c,.43),M.light);
      }
    }
  }
  scene("aurora","aurora",sky(125,94,{aim:41,
    lead:t=>t.reverse?163:clamp(t.length*.194,267,379)
  }),m=>{
    curtain(m,[0x39f6d2,0x68c8ff,0xbf98ff],-21,101,36,39);
  });

  // 29. A transfer span above two lower stations. Both cars share the
  // same cable sag function, crossing at exactly half-time on separate rails.
  scene("glacier","gondolas",shore(29.3,34.9,{returnTime:10}),m=>{
    const point=(s,u)=>[-22+44*u,16.63+11.18*u-1.6*sin(u*PI),s*3.23];
    for(const s of both){
      const x=s*22,top=point(0,(s+1)*.5)[1];
      m.rock(x,-3.93,0,5.47,6.41,7.36,C.ice,M.ice);
      m.post(x,0,1.56,top,.97,C.iron);
      for(const d of both) {
        m.line([x+d*2.86,2.14,d*3.37],[x,top-1,d*.33],.413,C.steel);
        m.line([x,top-4,0],[x,top-.24,d*3.95],.27,C.navy);
      }
      if(m.near)m.ladder(x,1.07,2.22,top-.32);
      m.box(x,top,0,1.02,1.16,9.3,C.amber,M.paint);
      m.box(x,top+1.16,0,3.54,1.28,7.71,C.steel,M.metal);
      m.post(x,0,top+1.42,top+2.67,.35,C.scarlet,M.light);
      curve(m,m.n(18,9,5),u=>point(s,u),.12,.12,C.ink,M.metal,5);
      const car=m.act((p,w,r)=>{
        const u=.5+s*.387*(2*ease(p)-1);
        return [...point(s,u),0,.017*cos(PI*p),s*(r?.009:.07)*sin(2*PI*p)];
      });
      car.box(0,0,0,2.37,.51,.51,C.iron,M.metal);
      car.line([0,0,0],[0,-2.16,0],.28,C.steel);
      const cab=car.at(0,-5.27,0);
      cab.cabin(4.41,3.62,3.41,s<0?C.amber:C.scarlet,C.navy);
      cab.box(0,1.67,0,4.54,.18,3.49,C.ivory,M.paint);
      if(m.mid) {
        for(const z of both)for(const d of both)cab.box(d*1.17,2.77,z*1.84,.12,1.37,.11,C.steel,M.metal);
        car.ring(0,0,.24,.49,.49,.087,C.steel);
      }
    }
  });
  scene("glacier","avalanche",shore(32.2,43.6,{aim:14}),m=>{
    const ridge=m.rng(341);
    for(let j=-4;j<=4;j++) {
      const x=j*4.86,h=ridge(27.5,35);
      const peak=m.at(x,0,-13+2.81*cos(j));
      peak.rock(0,-3.06,0,4.01,h+2.24,5.48,0x52718e);
      peak.rock(.17,h-2.41,0,3.81,ridge(3.21,6.09),4.64,C.foam,M.snow);
    }
    const slope=(x,z)=>[x,32.33-1.15*(z+9.04)+.011*x*x,z];
    for(let i=-6;i<6;i++) {
      const x=3.15*i,y=x+3.16;
      m.quad(slope(x,-13),slope(y,-13),slope(y,20.61),slope(x,20.61),i%3?C.ice:C.foam,M.snow);
      m.quad(slope(x,-13),slope(y,-13),[y,-3,-13],[x,-3,-13],C.ice,M.ice);
    }
    for(const s of both)m.quad(slope(18.9*s,-13),slope(18.9*s,20.61),
      [18.9*s,-3.84,20.61],[18.9*s,-3.84,-13],C.ice,M.ice);
    for(let i=0;i<m.n(8,6,4);i++){
      const section=m.act((p,w,r)=>{
        const u=clamp((p-.043*i)*1.46);
        const z=-9.34+28.39*u*u;
        const x=5.21*sin(i*2.71)+1.23*sin(u*3.1);
        const height=slope(x,z)[1];
        const k=show(p,w,.043*i,.043*i+.06)*(1-ease(u,.86,1));
        return [x,height+.31,z,0,.853,.026*i,k];
      });
      // Unite rolling blocks with a fan trailing upslope. Powder flies
      // above the front, while the thickest part bears against the slope.
      section.turn([[-1.42,5.81,0xaedcee,0,0,.72],[.34,6.99,C.ice,0,-.52,.83],
        [2.41,4.76,C.foam,0,-.9,.61],[2.99,1.75,C.foam,0,-1.23,.7]],m.n(11,8,6),M.snow,false);
      for(let j=0;j<m.n(9,6,4);j++){
        const d=ridge(.82,2.31);
        section.orb(ridge(-5.3,5.3),ridge(1.23,1.71),ridge(-2.87,1.82),d,d*.82,d*1.35,
          j%3?C.foam:C.ice,j%4?M.snow:M.spray,6);
        for(let l=0;l<m.n(7,4,2);l++)section.fleck(ridge(-6.48,6.48),ridge(1.7,5.97),
          ridge(-.73,3.54),ridge(.078,.39),ridge(.26,.66),C.foam,M.spray);
      }
    }
    splash(m.at(1.48,0,17.81),.61,8.36,5.2);
  });

  // 32. The satellite survey station has three hinged leaves. A separate
  // equatorial mount slews and then raises the optical tube through them.
  scene("polaris","openDome",shore(15.7,24.6),m=>{
    m.turn([[-3.72,12.76,C.ice],[1.61,12,C.foam],[2.12,11.86,C.slate],[2.58,10.15,C.paper]],m.n(18,12,8),M.snow);
    m.post(0,0,1.47,7.96,9.64,C.navy,M.metal);
    m.post(0,0,5.66,6.92,9.68,0x5bbecb,M.glass);
    m.post(0,0,7.67,8.19,10.14,C.steel);
    const n=m.n(9,6,4),d=m.n(8,5,3);
    for(let i=0;i<3;i++) {
      const l=m.at(0,8.17,0,TAU*i/3+.21);
      const petal=l.at(0,0,8.11).act((p,w)=>[0,0,0,0,1.01*show(p,w,.015,.39)]);
      const edge=(u,q)=>{
        const a=2.071*(u-.5),b=1.547*q;
        return [9.44*sin(a)*cos(b),9.44*sin(b),9.44*cos(a)*cos(b)-8.11];
      };
      for(let j=0;j<n;j++)for(let k=0;k<d;k++) {
        const a=j/n,b=(j+1)/n,y=k/d,z=(k+1)/d;
        petal.quad(edge(a,y),edge(b,y),edge(b,z),edge(a,z),j%3===0?C.steel:C.paper,M.metal);
      }
      for(const u of [0,1])curve(petal,d,q=>edge(u,q),.14,.14,C.navy,M.metal,4);
      for(const s of both)l.box(s*2.3,-.17,8.38,1.08,.88,1.81,C.amber,M.paint);
    }
    m.post(0,0,7.72,12.47,1.83,C.steel);
    const mount=m.at(0,11.94,0).act((p,w)=>[0,6.42*show(p,w,.29,.57),-.17,-.37+.61*show(p,w,.44,.84),
      -.75*show(p,w,.33,.79)]);
    const lift=m.at(0,11.7,0).act((p,w)=>[0,0,0,0,0,0,1,.05+.95*show(p,w,.29,.57),1]);
    lift.post(0,0,-.14,6.77,1.34,C.navy);
    mount.line([0,0,-3.42],[0,0,5.14],1.45,C.iron,M.metal,1.84);
    mount.line([0,0,4.83],[0,0,5.28],2.08,C.paper,M.metal);
    mount.line([0,0,5.26],[0,0,5.35],1.75,C.cyan,M.glass);
  });
  scene("polaris","meteor",sky(132,117,{lead:183,aim:48}),m=>{
    const n=m.n(10,8,6),q=m.rng(19);
    for(let i=0;i<n;i++) {
      const x=q(-36,38),z=q(-28,3),h=q(63,94),scale=q(.63,1.43);
      const dx=q(43,70),dz=q(41,68),dy=27-h;
      const delay=i*.066;
      const head=m.act((p,w,r)=>{
        const u=clamp((p-delay)/.39);
        const k=show(p,w,delay,delay+.043)*(1-ease(u,.71,1));
        return [x+u*dx,h+dy*u,z+dz*u,0,0,0,k*(r?.8:1)];
      });
      bolide(head,[dx,dy,dz],scale,i%3?C.ice:C.amber);
    }
  });

  // 90. The penguins push off from an actual snow ledge. While airborne
  // they follow a ballistic arc before levelling out under the surface.
  scene("ushuaia","penguins",sea(13.1,7.69,{draft:6.7,
    // Keep the ledge beyond the snow gallery on the return line.
    layout:t=>t.difficulty==="novice"?{station:25,side:1}
      :t.difficulty==="sport"?{station:t.venue.split-2,side:-1}:null,
  }),m=>{
    m.rock(0,-4.41,-4.3,10.6,6.83,6.43,0x6593b2,M.ice);
    m.post(0,-4.3,1.61,2.87,8.64,C.foam,M.snow,8.04);
    for(const s of both)m.rock(s*5.14,.78,-6.27,3.61,5.79,3.51,C.ice,M.ice);
    for(let i=0;i<4;i++) {
      const x=1.76*(i-1.5),start=.038+.121*i,flight=1.04;
      const f=m.act((p,w,r)=>{
        const t=max(0,(p-start)*5.8),u=clamp(t/flight),q=ease(t,flight,2.04);
        const y=3.42+1.48*flight*u-4.905*(u*flight)**2;
        return [x+sweep(i)*q,y-(1.4+sin(i)*.34)*q,2.47+3.71*u+2.05*q,0,
          2.24*ease(t,0,.72)-.69*q];
      });
      f.orb(0,.01,0,.261,.47,.242,C.ink,M.matte,7);
      f.orb(0,-.041,.103,.207,.396,.184,C.paper,M.matte,7);
      f.orb(0,.424,.068,.186,.203,.18,C.ink);
      f.line([0,.412,.19],[0,.417,.412],.076,C.amber,M.matte,.012);
      for(const s of both) {
        f.line([s*.12,-.43,.004],[s*.14,-.522,.211],.068,C.amber);
        f.line([s*.21,.19,0],[s*.51,-.24,-.114],.081,C.ink,M.matte,.037);
        f.line([s*.153,.318,.08],[s*.18,.241,.124],.055,C.honey);
        f.fleck(s*.121,.469,.223,.026,.061,C.ivory,M.glass);
      }
      splash(m.at(x,0,6.27),start+.157,1.48,1.16,start+.46);
    }
    function sweep(i){return .91*sin(i*2.73);}
  });
  scene("ushuaia","slab",sea(16.1,11.9,{draft:6.89}),m=>{
    m.rock(0,-4.8,-5.42,12.61,9.83,7.31,0x84a9c5,M.ice);
    m.rock(0,3.73,-5.63,10.52,4.43,5.61,C.ice,M.ice);
    for(let i=-2;i<=2;i++) {
      const x=i*3.66;
      const block=m.float((p,w,r)=>{
        const u=ease(p,.052*(i+2),.53+.052*(i+2));
        return [x+.84*i*u,3.49-3.98*u-.74*sin(PI*u),1.24+u*(8.61-.52*i*i),.18*i*u,
          (r?.24:.74)*sin(u*3.91),.072*i*u];
      });
      block.rock(0,-1.13,0,2.29,1.97,2.85,0x57a7c7,M.ice);
      block.rock(0,.36,0,2.04,1.27+.29*cos(i),2.58,C.foam,M.snow);
    }
    splash(m.at(-2.51,0,6.48),.24,5.87,2.39);
    splash(m.at(3.74,0,6.16),.354,5.42,2.31);
  });

  // T03 · 11. The source of the eruption is the open vent of H01.
  // Expanding ash, glowing ejecta and ground-hugging debris have different
  // lifetimes, all derived from one event. The sky darkening is in venueLight.
  scene("volcano","eruption",hero("volcano",{height:184,aim:92,path:()=>[5,86,0],
    lead:t=>t.reverse&&t.length<1500?t.length*.15:
      !t.reverse&&t.difficulty==="pro"?t.length*.47-52:undefined
  }),m=>{
    const vent=m.at(5,86,0);
    const q=m.rng(181);
    for(let i=0;i<m.n(4,3,2);i++) {
      const col=vent.act((p,w,r)=>{
        const u=ease(p,.06*i,.86+.04*i);
        const k=show(p,w,.062*i,.062*i+.106)*(.38+.62*u);
        return [18.2*u*u,72*u,7.2*u,(r?.25:.74)*u,0,0,k];
      });
      const n=m.n(9,7,5);
      for(let j=0;j<n;j++){
        const a=TAU*(j/n+.118*i),r=q(12.54,20.18);
        col.orb(17.3*cos(a),q(-6.3,4.7),15.79*sin(a),r,r*.87,r*1.12,
          j%3?0x443b3c:0x5a4a46,M.matte,7);
      }
    }
    // At riding height much of the vent lies above the horizon. A pair
    // of incandescent avalanches continues down the two open channels.
    for(const s of both) {
      const fall=m.act((p,w,r)=>{
        const u=ease(p,.01,.49);
        return [0,79-68*u,0,.031*u,0,0,.52+.48*u,show(p,w,0,.079),.52+.48*u];
      });
      for(let j=0;j<m.n(91,67,41);j++) {
        const a=q(0,PI),d=q(84,98.31),y=q(-6,12);
        const x=s*d*sin(a),z=.84*d*cos(a);
        fall.fleck(x,y,z,1.36,5.48,j%2?0xfd8218:0xffcb4f,M.lava);
      }
    }
    const fountain=vent.act((p,w,r)=>{
      const u=show(p,w,0,.098)*(.38+.62*pulse(p,0,.81));
      return [0,-5,0,.48*sin(PI*p),0,0,u,u*(r?.81:1),u];
    });
    fountain.turn([[0,15,0xfd610c],[18,10,0xff9227],[34,6.45,0xf5470e,2.4],[47,2.44,0xfe9422,4.3]],
      m.n(13,9,7),M.lava,false);
    for(let i=0;i<m.n(6,5,4);i++) {
      const fireball=vent.act((p,w,r)=>{
        const u=clamp((p-.063*i)*1.291);
        const k=(.072+.89*u)*show(p,w,.063*i,.063*i+.051)*(1-ease(u,.87,1));
        return [0,72*u-125*u*u,0,.23*u,0,0,k];
      });
      for(let j=0;j<m.n(21,14,9);j++) {
        const a=q(-1.39,1.52),r=q(52.4,88.9);
        fireball.fleck(r*sin(a),q(-8.2,21.7),r*cos(a),q(.79,2.71),q(4.7,11.51),j%3?0xff880a:0xffcb38,M.lava);
      }
    }
  });

  // One ragged bomb lands in its own deep-water pocket. Starting speed is
  // 8 m/s downward. The visible impact and the crown use the same root.
  const bombTime=(Math.sqrt(8*8+2*9.81*38)-8)/9.81;
  scene("volcano","bomb",sea(21.3,45.4,{draft:10,aim:24,path:(p,w,r)=>{
    const t=min(2.58,p*4.7),a=max(t-bombTime,0);
    const y=a?-6.34*(1-Math.exp(-4.65*a)):38-8*t-4.905*t*t;
    const k=show(p,w,0,.054)*(1-ease(a,.18,.47));
    return [-8.7+4.57*t,y,-11.72+6.21*t,t*2.7,.74*t,(r?.19:2.61)*t,k];
  }}),m=>{
    const bomb=m.act();
    bomb.rock(0,-2.31,0,2.51,4.62,2.31,0x42353a);
    for(let i=0;i<m.n(9,7,5);i++){
      const a=i*TAU/m.n(9,7,5);
      bomb.fleck(2.04*cos(a),.89*sin(i),2.26*sin(a),.41,1.41,0xff791c,M.lava);
    }
    const a=4.57*bombTime-8.7,b=6.21*bombTime-11.72;
    const impact=m.at(a,0,b);
    splash(impact,bombTime/4.7-.022,12.88,12.47);
    plume(impact,23.2,6.97,0xc3b3a5,bombTime/4.7,.5);
  });

  // 37. Three banks of hot glass cool from right to left. The light is
  // occluded by an actual layer of solidified basalt spreading over each cap.
  // On the tightest circuit the inner shelf lies beyond the opposite
  // reach. Face the outside of its bend in the gap between the furnaces.
  scene("obsidian","quench",shore(17.2,19.36,{
    layout:t=>t.difficulty==="novice"?{side:-1,station:41}:null
  }),m=>{
    const shell=0x342f3b;
    m.rock(0,-3.87,0,14.18,5.71,8.52,shell);
    for(let i=0;i<3;i++) {
      const start=.129*i;
      const bed=m.at((1-i)*8.34,1.04,0);
      const crust=bed.act((p,w)=>[0,-1.23+1.23*show(p,w,start,start+.24),0]);
      const n=m.n(11,7,5);
      for(let j=0;j<n;j++) {
        const a=TAU*j/n,x=2.39*cos(a),z=3.64*sin(a);
        const h=3.07+1.82*sin(i*.88+j*2.16)-.29*z;
        bed.post(x,z,-.52,h,1.61,shell,M.rock,1.46,6);
        bed.post(x,z,h-.82,h+.43,1.51,0xef4218,M.lava,1.352,6);
        crust.post(x,z,h-.58,h+.56,1.61,0x282534,M.glass,1.52,6);
        if(m.mid)crust.line([x-.84,h+.57,z],[x+.42,h+.57,z+.41],.041,C.slate,M.glass);
      }
      bed.post(0,0,0,2.83,1.51,0xff8521,M.lava);
      plume(bed.at(0,2.21,0),14.66,3.54,C.ice,start,(i-1)*.52);
    }
  });

  function cloudBank(m,h,r,color,dir=1,material=M.veil) {
    const q=m.rng(831);
    const packets=m.n(5,4,3);
    for(let i=0;i<packets;i++) {
      const front=m.act((p,w,reduced,t,water)=>{
        const u=ease(p,0,.91);
        const k=show(p,w,.021*i,.29+.053*i)*(.82+.18*sin(PI*u));
        const [x,z]=m.wind(water,r*.152,dir);
        return [x*(2*u-1),h*(.27+.016*i+u*.06),.04*i*r+z*(2*u-1),(reduced?.015:.084)*i*u,0,0,k];
      });
      const n=m.n(25,15,9);
      const row=(j,b)=>{
        const t=2*j/n-1,k=i+t*7.11;
        const top=.45-.33*t*t+.091*sin(k*1.7)+.057*sin(k*7.1);
        const theta=PI*(b-.5);
        const span=.76-.21*Math.abs(2*b-1)**3+.012*sin(3.21*k);
        return [r*span*t,h*(.45*(top+.39)*sin(theta)+.08*cos(4*t+i)),
          r*(.108*sin(k+b*.63)+.12*cos(theta)+.052*cos(5.31*k+.25*b))];
      };
      const shade=q(.75,1.06);
      for(let j=0;j<n;j++) {
        for(let l=0;l<6;l++) {
          const a=l/6,b=(l+1)/6;
          front.quad(row(j,a),row(j+1,a),row(j+1,b),row(j,b),tint(color,shade*(.84+.16*b)),material);
        }
      }
    }
  }
  scene("obsidian","fog",shore(35.4,37,{aim:11,draft:12}),m=>{
    const basalt=0x312c36;
    for(let i=-4;i<=4;i++) {
      const col=m.at(i*6.37,0,-5.88+1.41*sin(i));
      const h=15.67+8.23*cos(i*4.37);
      col.post(0,0,-3.81,h,4.68,basalt,M.glass,1.71,6);
      col.post(-.68,1.19,h,h+5.88,1.73,C.slate,M.glass,.17,6);
      for(const s of both)col.rock(2.74*s,-1.33,4.61,3.36,5.72+2.86*sin(i+s),2.63,basalt);
      col.post(0,6.45,-1.21,.73,1.71,0xf06127,M.lava,1.23,7);
    }
    cloudBank(m.at(0,2.07,5.6),28.21,32,0xc9dede,-1);
  });

  // 75. A row of seawater vents on the basalt shelf. The wave reaches
  // successive openings every 0.41 seconds and falls back under gravity.
  scene("vanuatu","blowholes",sea(20.1,29.3,{
    layout:t=>t.difficulty==="novice"?{station:39,side:-1}:null,
  }),m=>{
    for(let j=0;j<6;j++) {
      const x=(j-2.5)*5.41,z=2.01*sin(j*2.1);
      const base=m.at(x,0,z);
      const h=2.41+.86*cos(j*2.71),start=.071*j;
      const shape=base.n(9,7,5);
      base.turn([[-4.73,3.91,0x312834],[h*.52,3.49,0x523e36],[h,2.51,0x3c393c],
        [h+.41,1.91,C.iron],[h+.37,.89,C.ink],[h-.53,.74,C.navy]],shape,M.rock,false);
      const flow=base.at(0,h,0).act((p,w,r)=>{
        const u=clamp((p-start)/.481);
        const k=show(p,w,start,start+.04)*4*u*(1-u);
        return [0,0,0,0,0,0,k,k*(r?.73:1),k];
      });
      const y=12.48+6.61*sin(j*2.46);
      flow.turn([[-.87,.49,C.surge],[.81,.93,C.surge],[.43*y,.65,C.spray,.57],
        [.76*y,1.04,C.foam,.86],[y,.24,C.ice,1.24]],shape,M.falls);
      const mist=base.at(0,h+.43,0).act((p,w)=>{
        const u=clamp((p-start-.07)/.52);
        const k=4*u*(1-u)*show(p,w,start+.07,start+.12);
        return [.84*u,y*.91*k,0,.33*u,0,0,k];
      });
      for(let i=0;i<m.n(29,15,8);i++) {
        const a=i*2.39,r=1.89+.89*cos(4.71*i);
        mist.fleck(cos(a)*r,3.34*sin(i*.86),sin(a)*r,.137+.11*cos(i*4.41),1.36,
          i%4?C.foam:C.ice,M.spray);
      }
    }
  });
  scene("vanuatu","tremor",shore(18.9,22.3),m=>{
    m.rock(0,-3.93,0,15.77,5.14,8.51,0x403439);
    for(let j=0;j<9;j++) {
      const x=(j-4)*3.49,h=11.46+5.92*cos(j*1.38);
      const stack=m.at(x,.84,.83*(j%2)).act((p,w,r)=>{
        const u=clamp((p-j*.031)/.71),a=pulse(u,0,1)*sin(11*PI*u)*(r?.023:.083);
        return [0,.129*sin(a*7),0,0,a,a*.62];
      });
      stack.post(0,0,-1.13,h,2.31,0x433d3a,M.rock,1.98,6);
      stack.post(0,0,h,h+.52,1.99,0x873f24,M.rock,1.73,6);
      if(m.mid) {
        stack.line([1.66,1.16,.19],[1.41,h*.61,1.12],.157,0xad6d4a,M.rock);
        stack.line([1.41,h*.61,1.12],[1.84,h-.14,.51],.154,0xad6d4a,M.rock);
      }
      for(const s of both)m.post(x,s*4.97,-1,2.41+.89*cos(j),1.73,C.iron,M.rock,1.42,6);
    }
    splash(m.at(0,0,6.54),.144,8.74,2.47);
  });

  // 95. Pendulum at the seismo station. Twenty-four luminous samples
  // build up in six groups on the chart as the recording drum advances.
  scene("reunion","seismometer",shore(17.1,22.3,{
    layout:t=>t.difficulty==="sport"?{station:t.venue.split,side:-1}:
      t.difficulty==="rookie"?{station:38.1}:null,
    lead:t=>t.reverse&&t.difficulty==="rookie"?102:undefined,
  }),m=>{
    const steel=0x465564;
    m.box(0,.37,0,26.24,4.51,12.41,C.rock,M.rock);
    for(const s of both){
      m.box(11.13*s,10.22,-1.46,1.19,16.54,1.48,steel,M.metal);
      m.line([11.13*s,10.22,-1.46],[13.74*s,.62,3.93],.38,C.steel);
      m.post(11.14*s,-1.46,18.43,20.07,.42,C.scarlet,M.light);
    }
    m.box(0,18.33,-1.46,23.75,1.46,1.62,steel,M.metal);
    const sensor=m.at(0,17.74,.26).act((p,w,r)=>{
      const a=(r?.14:.43)*sin(PI*p*5)*w*pulse(p,0,.91);
      return [0,0,0,0,0,a];
    });
    sensor.line([0,0,-1.83],[0,0,1.06],.34,C.amber);
    sensor.post(0,0,-6.14,0,.22,C.steel);
    sensor.post(0,0,-7.12,-4.76,1.68,C.amber,M.metal,1.49);
    m.box(0,7.14,3.42,23.31,8.18,.87,C.ink,M.paint);
    for(const s of both) m.box(0,7.14+s*4.11,3.52,23.6,.33,1.01,steel,M.metal);
    const chart=(i,z)=>[(i-12)*.88,7.14+sin(i*1.96)*2.77*(.09+.91*sin(i*PI/24)**4),z];
    for(let i=0;i<6;i++) {
      const band=m.act((p,w)=>[0,0,.72*show(p,w,.04+.102*i,.13+.102*i)]);
      for(let j=0;j<4;j++) {
        const n=i*4+j;
        band.line(chart(n,3.39),chart(n+1,3.39),.171,C.honey,M.light);
      }
    }
    if(m.mid) {
      for(let i=-10;i<=10;i+=2)m.box(i,7.14,3.873,.042,7.71,.033,C.sage,M.paint);
      for(let i=-3;i<=3;i++)m.box(0,7.14+i,3.893,22.1,.041,.046,C.sage,M.paint);
    }
    const drum=m.at(-6,13.87,-1.11).act((p,w)=>[0,0,0,0,0,TAU*p]);
    drum.line([0,0,-1.33],[0,0,2.1],2.08,C.paper,M.metal);
    for(const s of both)drum.line([0,0,2.13],[s*1.92,0,2.13],.17,C.berry);
  });
  scene("reunion","fracture",shore(18.9,15.9),m=>{
    m.post(0,0,-3.91,2.74,14.63,0x442f30,M.rock,14.27,12);
    m.post(0,0,2.64,3.09,13.8,0xf75311,M.lava,13.71,12);
    const n=10;
    for(let i=0;i<n;i++) {
      const yaw=i*TAU/n;
      const wedge=m.at(0,3.2,0,yaw).act((p,w,r)=>{
        const u=show(p,w,i*.036,.34+.036*i);
        return [0,(1.02+.56*sin(i))*u,2.42*u,.067*u,0,(r?.04:.17)*sin(i)*u];
      });
      const color=i%3?0x352832:0x493640;
      const k=z=>z*.323;
      const corners=[[-k(2),0,2],[-k(13),0,13],[k(13),0,13],[k(2),0,2]];
      const top=corners.map(([x,y,z])=>[x,1.06+.075*z,z]);
      wedge.quad(...top,color,M.glass);
      wedge.quad(...corners,0xa12f18,M.rock);
      for(let j=0;j<4;j++){
        const b=(j+1)%4;
        wedge.quad(corners[j],corners[b],top[b],top[j],j%2?0x542e21:0xf64414,j%2?M.rock:M.lava);
      }
      if(m.mid)wedge.tube([[-.26,1.43,4],[1.12,1.68,7.43],[.38,1.96,11.46]],.063,C.terra,M.rock);
    }
    plume(m.at(0,3.16,0),12.27,3.81,C.rock,.09,.7);
  });

  // Tile shop houses and clock casings share a joinery scale. The full
  // sash moves back into its reveal when the lamps go out.
  function gable(m,w,d,h,color,tiles=C.terra) {
    for(const s of both) {
      m.quad([s*w*.53,0,d*.54],[s*w*.53,0,-d*.54],[0,h,-d*.54],[0,h,d*.54],tiles,M.rock);
      m.tri([-w*.5,0,s*d*.5],[w*.5,0,s*d*.5],[0,h,s*d*.5],color,M.rock);
      m.line([s*w*.53,0,d*.54],[0,h,d*.54],.16,C.ivory,M.rock);
      if(m.near)for(let i=-2;i<=2;i++)
        m.line([s*w*.52,.07,d*.23*i],[0,h+.062,d*.23*i],.056,tint(tiles,.79),M.rock);
    }
    m.line([0,h,-d*.54],[0,h,d*.54],.18,tiles,M.rock);
  }
  function sash(m,w,h,light,trim=C.ivory,color=0xffbd55) {
    m.box(0,0,0,w,h,.12,C.glass,M.glass);
    if(light)light.box(0,0,-.17,w*.964,h*.97,.09,color,M.light);
    for(const s of both) {
      m.box(s*w*.5,0,.16,.12,h+.18,.22,trim,M.rock);
      m.box(0,s*h*.5,.16,w+.23,.12,.19,trim,M.rock);
    }
    if(m.mid){
      m.box(0,0,.19,.071,h,.09,trim,M.wood);
      m.box(0,.121*h,.19,w,.071,.091,trim,M.wood);
    }
  }
  function struck(m,start,r=1,axis=1) {
    const swing=(p,w,reduced)=>{
      const u=clamp((p-start)/.42);
      return (reduced?.14:.51)*sin(3*PI*u)*w*(1-u)*axis;
    };
    const bell=m.act((p,w,r)=>[0,0,0,0,0,swing(p,w,r)]);
    bell.turn([[-1.42*r,r,0x85461c],[-1.3*r,r,0xe29b39],[-1.16*r,.81*r,C.cane],[-.44*r,.58*r,0xc58223],
      [-.14*r,.46*r,C.honey],[-.11*r,.18*r,C.cane],[.15*r,.18*r,C.oak]],m.n(15,9,7),M.metal);
    const tongue=m.act((p,w,r)=>[0,0,0,0,0,-.52*swing(p,w,r)]);
    tongue.post(0,0,-1.44*r,-.14*r,.081*r,C.ink);
    tongue.orb(0,-1.52*r,0,.17*r,.18*r,.17*r,C.iron,M.metal);
  }
  function dial(m,r,noon=false) {
    const n=m.n(28,19,13);
    m.rod([0,0,-.51],[0,0,.02],r,r,C.navy,M.metal,n,true);
    const face=m.act((p,w)=>[0,0,.24*(noon?.91:show(p,w,0,.18))]);
    face.rod([0,0,-.23],[0,0,-.092],.963*r,.957*r,noon?C.ivory:0xffc767,M.light,n,true);
    for(let i=0;i<12;i++){
      const a=i*PI/6,s=i%3?.77:.71;
      m.line([r*.89*sin(a),r*.89*cos(a),.24],[r*s*sin(a),r*s*cos(a),.24],r*(i%3?.018:.032),C.navy);
    }
    const hands=noon?[[.62,.043],[.13,.052]]:[[.153,.047],[1.84,.058]];
    for(let j=0;j<2;j++) {
      const [a,d]=hands[j];
      const hand=m.act((p,w)=>[0,0,0,0,0,a-(noon?a:.44/(1+j*11))*ease(p,.012,.246)]);
      hand.line([0,-.14*r,.33+.17*j],[0,r*(j?.53:.74),.33+.17*j],r*d,j?C.navy:C.rust);
    }
    m.rod([0,0,.25],[0,0,.72],.13*r,.07*r,C.amber,M.metal,9,true);
  }

  // T04 · 03. A harbour fruit market opens the hinged shutters under
  // striped draperies. A separate set of roll-ups serves the high bridge.
  scene("harbor","shutters",shore(17.5,15.2),m=>{
    m.box(0,-.07,0,27.92,4.23,12.58,C.slate,M.rock);
    m.box(0,2.24,0,28.22,.61,12.66,C.sand,M.rock);
    for(const s of both)for(let i=-1;i<=1;i++)m.post(11*i+1.94*s,6.21,-3.3,3.54,.28,C.cedar,M.wood);
    for(let j=0;j<3;j++) {
      const f=m.at(8.31*(j-1),2.52,-1.16);
      const color=[C.lagoon,C.berry,C.terra][j];
      f.box(0,3.91,0,8.29,7.86,7.86,j===1?C.cane:C.ivory,M.rock);
      gable(f.at(0,7.82,0),8.28,7.88,2.66,C.sand);
      f.box(0,3.15,3.97,5.75,4.39,.172,C.navy,M.paint);
      const window=f.at(0,3.13,4.22);
      for(const s of both) {
        const panel=window.at(2.84*s,0,0).act((p,w)=>[0,0,0,1.71*s*show(p,w,.054*j,.32+.054*j)]);
        panel.box(-1.39*s,0,0,2.78,4.18,.19,color,M.wood);
        if(m.mid)for(let i=-2;i<=2;i++)panel.box(-1.39*s,.71*i,.147,2.73,.11,.11,C.cane,M.wood);
        panel.line([-2.63*s,-1.87,.17],[-.18*s,1.86,.17],.12,C.ivory,M.wood);
        if(m.near)for(const d of both)panel.box(-.22*s,1.2*d,.18,.44,.23,.14,C.ink,M.metal);
      }
      window.box(0,-2.16,-.02,6.4,.24,.71,C.oak,M.wood);
      for(let j=0;j<11;j++) {
        const x=(j-5.5)*.636;
        window.quad([x,2.51,-.22],[x+.638,2.51,-.22],[x+.638,1.81,1.78],[x,1.81,1.78],
          j%2?C.ivory:color,M.fabric);
        window.box(x+.318,1.61,1.78,.64,.41,.068,j%2?C.ivory:color,M.fabric);
      }
      for(let i=-2;i<=2;i++) {
        const f=window.at(i*1.03,-1.97,-.21);
        f.box(0,.41,0,.95,.81,.39,C.oak,M.wood);
        for(let k=0;k<m.n(4,3,2);k++)
          f.orb(.21*cos(k*TAU/4),.84+.13*sin(k*2),0,.22,.21,.23,j===0?C.amber:j===1?C.rose:C.lime,M.leaf,5);
      }
    }
  });
  scene("harbor","noon",shore(13.7,30.4),m=>{
    m.box(0,.2,0,16.74,4.36,13.8,C.bone,M.rock);
    m.box(0,10.05,0,12.89,16.41,11.38,0xce8362,M.rock);
    for(const y of [2.83,6.77,17.92,19.01,24.51])m.box(0,y,0,13.95,.59,12.32,C.ivory,M.rock);
    for(const s of both){
      for(const z of both)m.post(s*5.91,z*5.18,3.04,24.9,.61,C.ivory,M.rock);
      const f=m.at(0,12.33,5.69*s,s<0?PI:0);
      dial(f,4.72,true);
      for(let j=-1;j<=1;j++)sash(m.at(3.28*j,4.88,5.73*s,s<0?PI:0),1.48,2.78);
      struck(m.at(s*2.88,23.76,1.81),s<0?.21:.58,1.83,s);
      m.line([s*2.88,23.76,-4.1],[s*2.88,23.76,4.62],.27,C.cedar,M.wood);
    }
    m.box(0,23.93,0,11.37,.39,10.73,C.oak,M.wood);
    gable(m.at(0,24.79,0),13.56,12.38,4.02,C.sand);
  });

  // 44. Two tapered cap mills use equal and opposite angular momentum.
  // The zero in the middle of the speed profile is the actual reversal.
  scene("mills","windmill",shore(21.3,26.8),m=>{
    m.box(0,-.14,0,33.42,4.86,16.42,0x5c6643,M.rock);
    for(const s of both) {
      const f=m.at(s*8.62,2.27,-1.83);
      f.turn([[0,5.11,C.terra],[4.07,4.48,0xb36144],[11.74,2.97,C.sand],
        [12.04,3.57,C.ivory],[12.68,3.69,C.navy],[15.78,.35,C.navy]],m.n(13,9,7),M.rock,false);
      f.box(0,1.86,4.79,1.89,3.64,.42,C.pine,M.wood);
      f.line([0,12,0],[0,12,5.62],.42,C.cedar,M.wood);
      const rotor=f.at(0,12,5.61).act((p,w,r)=>{
        const travel=(r?2.36:7.54)*(p-1.11*p*p);
        return [0,0,0,0,0,s*travel+.69];
      });
      rotor.line([0,0,-.62],[0,0,.61],.67,C.scarlet);
      for(const side of both)for(const axis of both){
        const x=axis*side;
        const u=(a,b,z=0)=>axis>0?[a*x,b*x,z]:[b*x,-a*x,z];
        rotor.line(u(0,0),u(0,7.74),.18,C.cedar,M.wood);
        rotor.quad(u(0,1.74),u(1.33,1.74),u(1.33,7.63),u(0,7.63),C.ivory,M.fabric);
        rotor.line(u(1.34,1.62),u(1.34,7.68),.089,C.berry,M.wood);
        if(m.mid)for(let j=0;j<7;j++)rotor.line(u(0,1.91+j*.89,.06),u(1.39,1.91+j*.89,.06),.067,C.rust,M.wood);
      }
      if(m.mid)for(let k=-4;k<=4;k++) {
        const bloom=f.at(k*1.65,0,8.07);
        bloom.post(0,0,-.08,1.05,.098,C.pine,M.leaf);
        bloom.fleck(0,1.23,0,.42,.71,k%3?C.berry:C.honey,M.leaf);
      }
    }
  });

  function transit(run,sag=1.84,begin=0,end=1,dir=1) {
    return p=>{
      const u=ease(p,begin,end);
      return [(u-.5)*run*dir,0,sag*sin(PI*u),atan2(run*dir,PI*sag*cos(PI*u)),0,.038*sin(PI*u)*dir];
    };
  }
  function bollards(frame,beam,length,height=.51) {
    for(const sign of both){
      frame.post(sign*beam*.322,-.37*length,.02,height,.137,C.iron);
      frame.post(sign*beam*.322,-.37*length,height,height+.09,.19,C.ink);
    }
  }
  scene("mills","flowerBarge",sea(25.1,8.7,{path:transit(27,3.14)}),m=>{
    const scow=m.craft(17.12,5.84,.67);
    const deck=scow.hull(17.12,5.84,1.33,.67,C.pine,false);
    scow.wake(17,5.8);
    deck.at(0,0,-5.43).cabin(4.44,2.67,4.39,C.paper,C.navy);
    deck.at(0,2.7,-5.48).mast(1.59,C.scarlet);
    for(const s of both)deck.box(s*2.73,.28,0,.23,.56,14.74,C.terra,M.wood);
    const colors=[C.scarlet,C.amber,C.rose,C.honey,0xca4fa3];
    for(let i=-2;i<=2;i++){
      const f=deck.at(1.01*i,.32,2.35);
      f.box(0,0,0,.92,.59,10.43,C.oak,M.wood);
      const n=m.n(16,12,6);
      for(let j=0;j<n;j++){
        const d=f.at(.16*sin(1.26*j),.34,9.81*(j/(n-1)-.5));
        const y=.86+.21*sin(j*2.27+i);
        const hue=colors[i+2];
        d.line([0,0,0],[.09,y,.03],.06,C.fern,M.leaf);
        d.tri([0,.31,0],[.34,y,.16],[.09,.24,-.12],C.lime,M.leaf);
        d.fleck(.09,y+.09,0,.33,.79,hue,M.leaf);
        if(m.mid)for(const k of both)d.fleck(.11+.13*k,y+.22,.15*k,.24,.63,hue,M.leaf);
      }
    }
    bollards(deck,5.84,17.12);
  });

  // Petals leave the bougainvillea, carried by the same wind as the sea
  // below. At a wall, turn the impinging gust along the row of eaves.
  function driftLeaves(m,palette,h,r,start=0,balcony=false) {
    const q=m.rng(464);
    for(let j=0;j<m.n(5,4,3);j++) {
      const cluster=m.act((p,w,reduced,t,water)=>{
        const u=clamp((p-start-j*.064)/.681);
        const [dx,dz]=m.wind(water,r*u,1,t);
        const k=show(p,w,start+j*.064,start+j*.064+.06)*(1-ease(u,.86,1));
        const x=balcony?(j-2)*2.46+dx-.46*min(dz,0)*Math.sign(dx):dx;
        const z=balcony?max(dz,0)+2.17*pulse(u,0,1):dz;
        return [x,h*(-u*u+.15*sin(TAU*u)),z,(reduced?.4:1.56)*u+.17*j,.24*u,0,k];
      });
      const count=balcony?m.n(41,32,22):m.n(28,17,9);
      for(let i=0;i<count;i++) {
        const x=r*q(-.22,.22),y=h*q(-.18,.16),z=r*q(-.24,.24),s=q(.084,.24)*(balcony?1.32:1);
        const color=palette[i%palette.length];
        cluster.tri([x-s,y,z],[x+s,y+.46*s,z],[x+.19*s,y+.21*s,z+s],color,M.leaf);
        cluster.tri([x-s,y,z],[x+.19*s,y+.21*s,z+s],[x-s,y+1.41*s,z+.48*s],color,M.leaf);
        if(balcony)cluster.tri([x,y,z],[x+s*.74,y-s,z-s*.7],[x+s,y+s,z-.17*s],color,M.leaf);
      }
    }
  }
  scene("mykonos","petals",shore(18.9,17.9),m=>{
    m.rock(0,-3.21,0,12.81,5.19,7.27,C.bone);
    for(let i=-1;i<=1;i++){
      const f=m.at(i*6.13,1.48,-1.92);
      const h=i===0?11.27:8.31;
      f.box(0,.5*h,0,6.12,h,7.08,C.paper,M.rock);
      f.box(0,h,0,6.22,.35,7.31,C.lapis,M.paint);
      sash(f.at(0,2.78,3.59),2.09,4.41,null,C.lapis);
      f.box(0,5.47,4.57,6.08,.32,2.31,C.ivory,M.rock);
      const shoots=f.at(0,5.87,5.07).act((p,w,r,t,water)=>{
        const u=pulse(p,(i+1)*.059,.89)*w;
        const [x,z]=m.wind(water,u,1,t);
        return [.21*x,.08*u,.17*z,0,.39*u,-(r?.14:.29)*x];
      });
      for(let j=-3;j<=3;j++) {
        f.post(j*.86,5.64,5.48,6.72,.071,C.lapis);
        f.orb(j*.86,6.06+.14*sin(j),5.18,.67,.52,.62,C.fern,M.leaf,6);
        shoots.orb(j*.86,.64+.24*sin(j),.24,.62,.71,.59,j%2?C.rose:C.berry,M.leaf,6);
      }
      f.line([-2.94,6.72,5.64],[2.94,6.72,5.64],.104,C.lapis);
      for(const s of both)sash(f.at(s*1.59,6.72,3.59),1.38,2.08,null,C.lapis);
    }
    driftLeaves(m.at(0,8.21,4.37),[C.rose,C.berry,0xf43c6c,0xff85c4],6.34,7.47,0,true);
  });
  scene("mykonos","waterTaxi",sea(23.2,8.3,{path:transit(31.23,5.29,0,.96,-1)}),m=>{
    const hull=m.craft(10.98,3.83,.57);
    hull.wake(11.9,4.19);
    const deck=hull.hull(10.98,3.83,1.14,.57,C.lapis);
    deck.at(0,0,1.17).cabin(3.15,2.24,2.67,C.paper);
    deck.box(0,2.49,-1.1,3.64,.29,7.59,C.ivory,M.paint);
    deck.post(0,1.16,2.54,3.62,.094,C.navy);
    deck.post(0,1.16,3.61,3.87,.22,C.amber,M.light);
    for(const s of both) {
      deck.box(s*1.79,.16,-1.66,.19,.39,6.11,C.paper,M.paint);
      for(let j=0;j<3;j++) {
        const z=-3.89+1.24*j;
        deck.post(1.68*s,z,.06,2.71,.072,C.steel);
        deck.box(.78*s,.23,z,.84,.48,.82,C.ivory,M.paint);
        deck.at(.78*s,.03,z).person(j%2?C.amber:C.sage,{crouch:.37,stride:.13,cap:j===1?C.rose:undefined});
      }
    }
    bollards(deck,3.83,11);
  });

  // 65. Tyres fender a short harbour tug. A tensioned tow cable pulls
  // the empty timber lighter through the same bend a few metres later.
  scene("curacao","tug",sea(32.4,13.4,{path:transit(31.97,2.14)}),m=>{
    const tug=m.craft(13.4,5.2,.9);
    const deck=tug.hull(13.4,5.2,1.52,.9,C.ink);
    tug.wake(14,5.28);
    deck.at(0,0,1.1).cabin(4.26,2.17,5.62,C.terra);
    deck.at(0,2.26,1.56).cabin(3.82,2.34,3.84,C.paper,C.navy);
    deck.at(0,4.71,.71).mast(2.63,C.scarlet);
    deck.post(0,-1.86,1.54,5.42,.78,C.amber);
    deck.post(0,-1.86,4.92,5.46,.82,C.ink);
    plume(deck.at(0,5.47,-1.86),4.71,1.71,C.iron,.087,-.9);
    for(const s of both)for(let j=0;j<4;j++) {
      const f=deck.at(2.54*s,.031,3.93-3.03*j,PI*.5);
      f.ring(0,0,0,.736,.736,.191,C.ink,M.matte);
      f.line([0,.61,0],[0,1.02,0],.081,C.steel);
    }
    bollards(deck,5.2,13.4,.77);
    const barge=m.craft(4.38,3.11,.36,(p,w,r)=>{
      const [x,,z,a]=m.ctx.path(p,w,r);
      return [x-12.14*sin(a),0,z-12.14*cos(a),a];
    });
    const well=barge.hull(4.38,3.11,.51,.36,C.oak,false);
    for(const s of both)well.box(s*1.45,.22,0,.18,.54,4.11,C.cedar,M.wood);
    well.post(0,1.92,.01,.51,.14,C.iron);
    deck.post(0,-5.77,.01,.71,.22,C.iron);
    well.rig([0,.37,1.92],deck,[0,.46,-5.77],.072);
  });
  scene("curacao","windows",shore(18.8,24.91),m=>{
    m.box(0,.19,0,32.14,4.81,13.56,C.rock,M.rock);
    for(let i=0;i<4;i++) {
      const x=7.21*(i-1.5),h=[12.14,15.18,11.81,13.44][i];
      const f=m.at(x,2.46,.37);
      const paint=[0x4abcb1,0xf1a337,0xe26e6a,0x72a5d6][i];
      f.box(0,h*.5,0,7.19,h,8.23,paint,M.rock);
      for(let j=0;j<4;j++) {
        const w=7.13-1.441*j;
        f.box(0,h+j+.4,3.68,w,1.03,.82,paint,M.rock);
        f.box(0,h+j+.96,3.7,w+.19,.19,.98,C.paper,M.rock);
      }
      const lamps=f.act((p,w)=>[0,0,.266*show(p,w,.097*i,.097*i+.086)]);
      for(let j=0;j<3;j++){
        const y=(j+.5)*h/3;
        for(const s of both)sash(f.at(1.54*s,y,4.163),1.86,2.43,lamps.at(1.54*s,y,4.16));
        f.box(0,(j+1)*h/3,4.17,7.17,.23,.37,C.ivory,M.rock);
      }
      if(m.near)for(const s of both){
        f.box(1.54*s,3.54,4.52,2.38,.26,.81,C.cedar,M.wood);
        for(let j=0;j<4;j++)f.orb(1.54*s+.51*(j-1.5),3.83,4.59,.41,.42,.29,j%2?C.fern:C.rose,M.leaf,6);
      }
      f.box(0,.19,5.01,7.39,.26,2.34,C.bone,M.rock);
    }
  });

  // 96. A historic tram is already passing over the aqueduct. At the
  // nearer stop a brass carillon answers from its yellow tram shelter.
  scene("lisbon","tram",shore(13.9,18.3),m=>{
    m.box(0,.43,0,21.03,4.43,9.42,C.rock,M.rock);
    m.box(0,2.61,0,21.43,.44,9.56,C.ivory,M.rock);
    for(const s of both){
      m.line([-10.52,2.87,3.57*s],[10.52,2.87,3.57*s],.099,C.iron);
      for(let j=-1;j<=1;j++)m.post(s*4.32+j*3,-1.26,2.7,7.62,.187,C.navy);
      m.box(s*6.72,3.51,-1.23,4.52,1.54,1.67,C.amber,M.paint);
      m.at(s*6.72,2.94,-.66).person(s>0?C.lagoon:C.rose,{crouch:.31,cap:C.ivory});
      m.post(s*2.64,-.33,2.66,13.76,.276,C.navy);
      m.line([s*2.64,9.86,-.33],[s*.54,13.11,-.33],.189,C.steel);
      m.line([s*8.64,7.26,-1.26],[s*4.67,7.26,-1.26],.167,C.navy);
      m.box(6.39*s,7.73,-1.26,7.51,.49,4.17,C.honey,M.metal);
      m.post(s*5.69,2.67,2.86,5.23,.59,C.navy);
      // The stop signal and the platform lamps share a contact in each
      // bell. Keep their shades and support poles stationary.
      const lens=m.act((p,w)=>[0,.89*show(p,w,s<0?.038:.39,s<0?.12:.49),0]);
      lens.post(5.69*s,2.67,4.49,5.13,.38,C.amber,M.light);
      for(let j=-1;j<=1;j++){
        const x=6.49*s+1.91*j;
        m.post(x,.29,6.38,7.53,.17,C.navy);
        m.post(x,.29,5.31,6.42,.64,C.navy);
        m.post(x,.29,6.41,6.72,.84,C.amber,M.metal,.17);
        lens.post(x,.29,5.34,6.31,.53,C.honey,M.light,.47);
      }
    }
    m.box(0,13.54,-.33,7.13,.76,.83,C.amber,M.paint);
    m.box(0,14.29,-.31,7.31,.27,1.17,C.ivory,M.paint);
    struck(m.at(0,13.19,-.33),.043,2.29,1);
    struck(m.at(0,13.19,-1.93),.409,1.16,-1);
    m.line([0,13.13,-2.47],[0,13.13,.39],.29,C.iron);
  });
  scene("lisbon","shadow",shore(18.7,20.3),m=>{
    m.box(0,.3,0,32.4,4.71,11.44,C.rock,M.rock);
    m.box(0,9.14,-1.92,31.42,14.63,7.28,C.paper,M.rock);
    for(let i=-3;i<=3;i++){
      const f=m.at(i*4.16,2.41,1.79);
      for(let j=0;j<4;j++){
        const b=f.at(0,.87+2.01*j,0);
        b.box(0,0,0,4.09,1.94,.09,(i+j)%2?0x4b94c6:0x79c6d9,M.paint);
        if(m.mid)for(const s of both)b.line([0,.81,.08],[s*.98,0,.08],.11,C.ivory,M.paint);
        if(m.mid)for(const s of both)b.line([0,-.81,.08],[s*.98,0,.08],.11,C.ivory,M.paint);
      }
      sash(f.at(0,10.79,0),2.49,4.41,null,C.cane);
    }
    m.box(0,16.49,-1.71,32.11,.71,8.34,C.terra,M.rock);
    // The projected silhouette remains flush with the tiled wall.
    const shade=m.at(0,6.84,2.13).act((p,w,r)=>[-8.23+16.46*ease(p),0,0,0,0,0,w]);
    const ink=0x284763;
    shade.box(0,-.81,0,10.51,1.96,.053,ink,M.matte);
    shade.box(0,1.72,0,10.99,.53,.051,ink,M.matte);
    for(let j=-3;j<=3;j++)shade.box(j*1.66,.73,0,.39,1.81,.05,ink,M.matte);
    for(const s of both){
      shade.line([s*1.43,1.84,0],[0,3.29,0],.127,ink,M.matte);
      shade.rod([3.17*s,-1.91,0],[3.17*s,-1.91,.083],.67,.67,ink,M.matte,m.n(9,7,5),true);
    }
  });

  // T05 · 33. At the old canal branch a counterweighted harbour leaf
  // folds against one side of the lock. The overhead road is independent.
  scene("bridges","raiseBridge",sea(22.9,25.9),m=>{
    for(const s of both) {
      m.box(s*13.21,1.51,0,9.96,9.43,12.33,C.slate,M.rock);
      m.box(s*13.21,6.32,0,10.43,.57,13.43,C.bone,M.rock);
      for(const d of both) {
        m.box(s*13.21,6.84,4.52*d,9.44,.49,.39,C.rust,M.paint);
        m.post(s*16.72,d*5.18,6.43,9.12,.14,C.steel);
        m.post(s*16.72,d*5.18,9.08,9.71,.31,C.amber,M.light);
      }
    }
    const span=m.at(-8.33,6.39,0).act((p,w)=>[0,0,0,0,0,1.09*show(p,w,.076,.57)]);
    span.box(8.31,0,0,16.56,.64,8.52,C.navy,M.metal);
    for(const d of both) {
      const rail=span.at(0,0,4.16*d);
      rail.box(8.24,2.44,0,16.71,.36,.33,C.scarlet,M.paint);
      rail.box(8.24,.32,0,16.71,.46,.39,C.scarlet,M.paint);
      for(let i=0;i<8;i++){
        const x=i*2.08;
        rail.line([x,i%2?.29:2.41,0],[x+2.07,i%2?2.41:.29,0],.141,C.amber);
      }
      m.line([-8.32,6.42,3.98*d],[-8.32,6.42,5.63*d],.77,C.iron);
      m.box(-10.68,9.52,5.46*d,1.24,7.63,1.09,C.scarlet,M.paint);
      m.line([-10.68,12.6,5.46*d],[-6.3,6.12,5.46*d],.27,C.rust);
      m.line([-10.68,12.6,5.46*d],[-13.86,6.12,5.46*d],.27,C.rust);
      const pivot=m.at(-10.68,12.37,5.46*d).act((p,w)=>[0,0,0,0,0,1.09*show(p,w,.076,.57)]);
      pivot.box(-1.83,0,0,10.33,.68,.64,C.scarlet,M.paint);
      pivot.box(-5.71,0,0,3.01,2.52,2.03,C.slate,M.metal);
      const link=m.act((p,w)=>[3.17*(cos(1.09*show(p,w,.076,.57))-1),3.17*sin(1.09*show(p,w,.076,.57)),0]);
      link.line([-7.51,12.41,d*5.48],[-5.16,6.41,d*4.18],.186,C.steel);
    }
    m.box(-10.66,12.77,0,1.56,1.06,9.56,C.scarlet,M.paint);
    for(let i=0;i<5;i++)span.box(1.63+3.23*i,.342,0,1.87,.074,.21,C.ivory,M.paint);
  });

  function coach(f,span,nose,paint,accent) {
    const half=span*.5;
    f.box(0,.71,0,3.21,.66,span,C.iron,M.metal);
    f.box(0,2.25,0,3.44,2.77,span-.16,paint,M.paint);
    f.box(0,3.78,0,3.21,.48,span-.34,C.steel,M.metal);
    f.box(0,1.33,0,3.51,.49,span-.13,accent,M.paint);
    if(nose) {
      f.box(0,2.36,half-.16,2.98,1.46,.35,C.navy,M.glass);
      f.box(0,.89,half+.39,3.07,.71,1.31,paint,M.paint);
      f.quad([-1.61,1.12,half+1.01],[1.61,1.12,half+1.01],[1.61,1.87,half-.01],
        [-1.61,1.87,half-.01],accent,M.paint);
      for(const s of both)f.box(.99*s,.96,half+1.08,.51,.19,.093,C.paper,M.light);
    }
    const n=Math.max(3,Math.floor(span/2.01));
    for(const s of both) {
      for(let j=0;j<n;j++)
        f.box(1.72*s,2.51,(j+.5-n*.5)*span/n,.124,1.14,span/n*.81,C.glass,M.glass);
      for(const d of both)for(const e of both){
        const z=span*.305*d+.66*e;
        f.line([.67*s,.43,z],[1.21*s,.43,z],.421,C.ink,M.metal);
        if(f.near)f.line([1.23*s,.43,z],[1.29*s,.43,z],.221,C.steel);
      }
      if(f.mid)f.box(1.742*s,2.16,-half+.39,.126,2.41,.7,accent,M.paint);
    }
    f.box(0,4.14,-.96,2.16,.33,2.43,C.steel,M.metal);
  }
  scene("bridges","train",shore(38.1,21.6,{returnTime:8,path:p=>[-20.3+40.6*ease(p),11.54,0,PI*.5]}),m=>{
    m.box(0,10.68,0,69.94,1.36,7.21,0x854531,M.rock);
    for(let j=-3;j<=3;j++) {
      const x=j*10.36;
      m.box(x,3.65,0,2.51,13.81,5.89,C.rock,M.rock);
      m.box(x,9.98,0,5.07,1.27,6.23,C.bone,M.rock);
      m.box(x,1.61,0,3.71,3.61,6.33,0x874732,M.rock);
    }
    for(const s of both) {
      m.line([-34.83,11.44,.81*s],[34.83,11.44,.81*s],.108,C.iron);
      for(let i=-3;i<3;i++){
        const x=10.36*(i+.5);
        curve(m,m.n(9,7,5),u=>[x+4.19*cos(PI*u),6.31+3.77*sin(PI*u),2.79*s],
          .68,.68,0xb77253,M.rock,5);
      }
      if(m.mid)for(let k=-22;k<=22;k++)m.box(1.44*k,11.38,1.04*s,.32,.11,1.36,C.cedar,M.wood);
    }
    const train=m.act();
    coach(train.at(0,0,6.21),11.83,true,C.terra,C.honey);
    coach(train.at(0,0,-6.11),11.84,false,C.ivory,C.terra);
    train.box(0,1.06,0,2.71,1.32,1.07,C.ink,M.metal);
    if(m.near)for(const d of both)train.line([.51*d,4.31,5.82],[.51*d,5.41,7.02],.068,C.steel);
  });

  // 49. The viaduct follows the surveyed arc. Run at constant speed until
  // the last fifth, then brake into the terminal. The lead car passes the
  // rider on either heading. This is separate from the local train display.
  function railCar(p,c,offset=0){
    const t=p<.8?p/.9:1-(1-p)**2/.36;
    const [x,y,z,yaw]=c.along(-91+182*t+offset,22.4);
    return [x,17.42+y,z,yaw];
  }
  scene("express","express",sky(159.7,28.7,{station:24,side:1,lead:74,aim:17.4,draft:4,
    path:(p,w,r,c)=>railCar(p,c,10.21)}),m=>{
    const {along}=m.ctx;
    const rail=(d,lane,h)=>{
      const [x,y,z]=along(d*m.ctx.sign,lane);
      return [x,y+h,z];
    };
    const n=m.n(53,38,27);
    for(const s of both) {
      const lane=22.4+s*2.67;
      curve(m,n,u=>rail(230*u-115,22.4+s*.83,17.31),.117,.117,C.iron,M.metal,4);
      curve(m,n,u=>rail(230*u-115,lane,16.83),.54,.54,C.steel,M.metal,6);
      for(let j=0;j<n;j++){
        const a=230*j/n-115,b=230*(j+1)/n-115;
        const k=(d,x,y)=>rail(d,22.4+s*x,y);
        m.quad(k(a,0,17.21),k(b,0,17.21),k(b,2.81,17.21),k(a,2.81,17.21),C.slate,M.rock);
        m.quad(k(a,0,15.77),k(b,0,15.77),k(b,2.81,15.77),k(a,2.81,15.77),C.iron,M.metal);
        m.quad(k(a,2.81,17.21),k(b,2.81,17.21),k(b,2.81,15.77),k(a,2.81,15.77),C.paper,M.paint);
        if(m.mid)m.line(k(a,2.83,16.52),k(b,2.83,16.52),.097,C.lagoon);
        if(Math.abs((a+b)*.5)>67.1) {
          m.quad(k(a,2.71,17.13),k(b,2.71,17.13),k(b,2.71,23.72),k(a,2.71,23.72),C.navy,M.metal);
          m.quad(k(a,0,24.07),k(b,0,24.07),k(b,2.87,23.61),k(a,2.87,23.61),C.steel,M.metal);
          m.line(k(a,2.94,22.69),k(b,2.94,22.69),.149,C.cyan,M.light);
        }
      }
    }
    // Place long outriggers on unobstructed bank piles, with no free
    // columns in either of the driving lanes or on a reserved shore site.
    const {track:t}=m.ctx.world;
    const plots=t.plan.anchors.filter(a=>a.layer==="shore"||a.layer==="water");
    const piers=[];
    for(const target of [-101,-71,-30,9,47,83,106]) {
      for(const adjust of [0,5,-5,9,-9,14,-14,19,-19]) {
        const d=target+adjust;
        if(Math.abs(d)>111||piers.some(v=>Math.abs(v-d)<11))continue;
        const [u,v,w]=rail(d,50.4,0),[x,,z]=m.point(u,v,w);
        if(plots.some(a=>hypot(a.pose.x-x,a.pose.z-z)<a.footprint.radius+3.4))continue;
        piers.push(d);
        m.post(u,w,v-3.83,v+16.07,1.72,C.slate,M.rock,1.14);
        m.post(u,w,v-.69,v+1.86,2.77,C.rock,M.rock,2.64);
        m.line(rail(d,50.4,15.93),rail(d,20.33,15.93),.88,C.steel);
        m.line(rail(d,50.4,5.73),rail(d,45.43,15.26),.721,C.iron);
        m.line(rail(d,45.43,15.27),rail(d,23.71,15.82),.67,C.iron);
        m.line(rail(d,50.4,15.38),rail(d,47.41,11.31),.341,C.steel);
        break;
      }
    }
    for(let j=-1;j<=1;j++) {
      const car=m.act(p=>railCar(p,m.ctx,j*10.21));
      coach(car,9.98,j===1,0xe0f3f6,C.lagoon);
      if(j!==1)car.box(0,1.74,5.13,2.73,2.39,.71,C.iron,M.metal);
      if(!j) {
        for(const s of both)car.line([s*.94,4.26,-.97],[s*.94,5.27,.06],.069,C.navy);
        car.line([-.96,5.27,.05],[.96,5.27,.05],.069,C.navy);
      }
    }
  });
  scene("express","signal",shore(12.1,21.6,{
    layout:t=>t.length<1700?{station:88.4,side:1}:null
  }),m=>{
    m.box(0,.11,0,17.46,4.62,10.71,C.slate,M.rock);
    for(const s of both){
      m.post(s*5.28,0,1.61,15.47,.37,C.steel);
      m.post(s*5.28,0,1.26,3.63,.93,C.iron);
      m.line([5.27*s,7.84,0],[0,13.77,0],.16,C.iron);
      if(m.mid)for(let i=0;i<8;i++)m.box(5.28*s,2.81+1.31*i,.02,.78,.31,.74,i%2?C.amber:C.ink,M.paint);
    }
    m.box(0,14.74,0,14.16,1.11,1.11,C.steel,M.metal);
    const arm=m.at(0,14.59,.67).act((p,w)=>[0,0,0,0,0,-1.03*show(p,w,.043,.31)]);
    arm.box(-3.16,0,0,7.64,1.21,.48,C.scarlet,M.paint);
    for(const s of both)arm.box(-5.84,0,s*.269,.91,1.25,.126,C.paper,M.paint);
    arm.line([0,0,-.31],[0,0,.62],.84,C.ink);
    for(let i=0;i<3;i++) {
      const h=12.13-2.37*i;
      m.box(0,h,0,3.82,2.48,1.81,C.ink,M.paint);
      m.rod([0,h,.91],[0,h,1.27],1.09,.98,C.navy,M.metal,11,true);
      const lamp=m.act((p,w)=>{
        const lift=[1-show(p,w,0,.113),w*pulse(p,.043,.246),show(p,w,.194,.284)][i];
        return [0,0,.51*lift];
      });
      lamp.line([0,h,.61],[0,h,1.08],.82,[C.scarlet,C.amber,C.mint][i],M.light);
    }
    m.box(0,7.08,0,12.61,.48,3.86,C.iron,M.metal);
    if(m.mid)m.ladder(5.29,1.01,2.26,14.91);
  });
  scene("express","windows",shore(20.3,24.7,{
    layout:t=>t.difficulty==="rookie"?{station:50.7,side:1}:null
  }),m=>{
    m.box(0,.17,0,33.2,4.83,15.76,C.slate,M.rock);
    for(let i=-2;i<=2;i++) {
      const h=8.92+2.36*(2-i),d=4.72+.963*sin(i);
      const f=m.at(6.11*i,2.42,-.89);
      f.box(0,h*.5,0,6.06,h,d*2,0x2d3f5b,M.rock);
      f.box(0,h+.34,0,6.21,.76,d*2+.21,C.steel,M.metal);
      const bands=f.act((p,w)=>[0,0,.47*show(p,w,.074*(i+2),.074*(i+2)+.087)]);
      const rows=Math.floor(h/2.6);
      for(let j=0;j<rows;j++){
        const y=1.31+2.36*j;
        f.box(0,y,d,5.41,1.66,.19,C.navy,M.glass);
        bands.box(0,y,d-.3,5.23,1.47,.071,i%2?C.cyan:C.honey,M.light);
        if(m.mid)for(const s of both)f.box(s*.84,y,d+.29,.14,1.81,.16,C.iron,M.metal);
      }
      const shaft=f.at(-2.87,0,d+.31);
      shaft.box(0,h*.5,0,.17,h,.26,C.slate,M.metal);
      const neon=shaft.act((p,w)=>[0,0,.37*show(p,w,.291,.527)]);
      neon.box(0,h*.5,-.21,.16,h,.13,[C.lagoon,C.rose,C.honey,C.mint,C.rose][i+2],M.light);
      if(m.near)for(const s of both){
        f.box(1.39*s,h+1.27,0,1.91,1.17,2.31,C.iron,M.metal);
        f.post(1.39*s,0,h+1.21,h+2.56,.73,C.steel);
      }
    }
  });

  // 78. A second-level local bus exits a lift terminal. Its lower
  // service ramp crosses under the same span before the road spirals up.
  scene("kobe","bus",shore(29.9,22.9,{
    layout:t=>t.difficulty==="sport"||t.difficulty==="pro"?{station:t.venue.split-1,side:1}:null,
    path:p=>[19.1-38.2*ease(p),13.96,0,-PI*.5],
  }),m=>{
    for(const level of [0,1]) {
      const road=m.at(0,5.08+level*8.01,0,level?0:PI*.5);
      const length=level?51.6:34.73;
      road.box(0,0,0,length,1.71,7.27,C.slate,M.rock);
      for(let j=-5;j<=5;j++)road.box(j*.081*length,.87,0,length*.037,.035,.23,C.ivory,M.paint);
      for(const s of both){
        road.box(0,.92,3.54*s,length,.81,.31,C.steel,M.metal);
        road.box(0,.27,3.69*s,length,.48,.21,level?C.terra:C.cane,M.paint);
        for(const z of both) {
          road.box(.314*length*s,-.5*(5.08+level*8.01),z*2.39,1.89,8.31+level*8.01,1.44,C.iron,M.metal);
          road.box(.314*length*s,-3.91-level*8.01,z*2.39,3.87,2.88,3.21,C.bone,M.rock);
        }
      }
      if(m.mid)for(let k=-4;k<=4;k++)road.post(.107*length*k,-3.62,.94,3.51,.091,C.iron);
    }
    const bus=m.act();
    bus.car(C.amber,"bus");
    bus.box(0,3.37,0,2.26,1.74,9.34,C.scarlet,M.paint);
    bus.box(0,3.59,0,2.29,.94,9.37,C.glass,M.glass);
    bus.box(0,4.31,0,2.37,.19,9.48,C.ivory,M.paint);
    for(const s of both){
      bus.box(0,2.61,4.71*s,1.75,.41,.068,C.ink,M.paint);
      for(let j=-3;j<=3;j++)bus.box(1.146*s,3.52,1.34*j,.105,1.28,.157,C.scarlet,M.paint);
      for(let i=0;i<4;i++)bus.box((i-1.5)*.37,2.61,4.766*s,.23,.14,.08,C.honey,M.light);
    }
  });
  scene("kobe","restaurant",sea(15.7,22.8),m=>{
    m.post(0,0,-4.05,2.27,12.76,C.slate,M.rock,12.4,12);
    m.post(0,0,2.09,12.07,5.08,C.paper,M.rock,3.74,12);
    const n=m.n(18,12,9);
    for(let i=0;i<8;i++){
      const leg=m.at(0,0,0,i*TAU/8);
      leg.line([0,2.11,8.54],[0,11.06,5.46],.43,C.scarlet);
      leg.line([0,3.12,8.35],[2.43,10.48,4.83],.163,C.amber);
    }
    const room=m.at(0,11.24,0).act((p,w,r)=>[0,0,0,(r?.64:1.93)*ease(p,.04,.94)]);
    room.turn([[-1.85,4.36,C.navy],[-.28,12.11,C.steel],[.36,12.11,C.ivory],[.61,11.81,C.amber]],
      n,M.metal);
    room.post(0,0,.49,5.22,5.39,C.glass,M.glass,5.82,n);
    room.post(0,0,5.06,5.85,12.49,0x92341d,M.paint,12.59,n);
    room.post(0,0,5.78,8.83,12.61,C.terra,M.paint,2.86,n);
    room.post(0,0,8.71,9.67,1.71,C.honey,M.light,1.39,n);
    for(let i=0;i<n;i++) {
      const table=room.at(0,0,0,i*TAU/n);
      table.post(0,11.24,.33,5.53,.129,C.steel);
      table.post(0,8.49,.6,1.57,.196,C.iron);
      table.post(0,8.49,1.57,1.69,.874,C.ivory,M.paint);
      table.post(0,8.49,1.7,2.44,.177,i%3?C.honey:C.rose,M.light);
      if(m.near&&i%2===0)table.at(.96,.57,8.52,-PI*.5).person(i%3?C.lagoon:C.cane,{crouch:.28});
      if(m.mid) {
        table.post(0,9.97,4.03,5.41,.054,C.steel);
        table.orb(0,3.9,9.97,.41,.52,.41,i%3?C.terra:C.honey,M.light,6);
      }
    }
    const sign=room.at(0,2.29,11.54);
    sign.box(0,0,0,5.26,3.44,.42,C.scarlet,M.paint);
    sign.line([-1.87,.41,.26],[1.87,.41,.26],.21,C.ivory);
    for(const s of both)sign.line([s*1.72,.39,.27],[s*.86,-.84,.27],.19,C.ivory);
    sign.line([-.96,-.84,.27],[.96,-.84,.27],.17,C.ivory);
    sign.line([.23,.43,.27],[1.39,1.49,.27],.099,C.ivory);
  });

  // 79. This passenger pontoon unfolds laterally from its hinge. The
  // larger gangway built into the fan terminal works at the same time.
  scene("yokohama","gangway",sea(19.2,14.7,{
    layout:t=>["novice","pro","legend"].includes(t.difficulty)?{station:27,side:-1}:null,
  }),m=>{
    m.box(0,.22,-7.11,29.88,4.47,8.84,C.slate,M.rock);
    m.box(0,2.46,-7.11,29.89,.71,9.07,C.bone,M.rock);
    m.at(-6.41,2.81,-7.34).cabin(12.81,5.76,7.22,C.paper);
    m.box(-6.41,9.11,-7.36,13.07,.91,8.17,C.amber,M.metal);
    const arm=m.at(2.12,3.84,-2.61).act((p,w)=>[0,0,0,-1.34*(1-show(p,w,.083,.613))]);
    arm.post(0,0,-3.41,2.41,1.37,C.steel);
    arm.box(0,-.09,6.32,3.61,.62,13.94,C.iron,M.metal);
    for(const s of both) {
      arm.box(1.67*s,1.41,6.32,.19,.24,13.74,C.amber,M.paint);
      for(let j=0;j<7;j++){
        arm.post(s*1.67,j*2.14,.19,1.51,.084,C.steel);
        arm.line([1.66*s,.33,j*2.14],[1.66*s,1.44,j*2.14+1.93],.063,C.steel);
      }
      arm.box(s*1.64,.27,6.32,.23,.31,13.74,C.paper,M.metal);
    }
    if(m.mid)for(let j=0;j<17;j++)arm.box(0,.24,.71*j,2.94,.062,.157,C.steel,M.metal);
    const platform=m.at(2.12,0,12.68);
    platform.box(0,.43,0,9.41,5.61,4.14,C.navy,M.metal);
    platform.box(0,3.33,0,9.52,.47,4.28,C.steel,M.metal);
    for(const s of both){
      platform.post(s*4.11,1.42,3.56,4.63,.32,C.amber);
      const beacon=platform.act((p,w)=>[0,.62*show(p,w,.511,.643),0]);
      beacon.post(s*4.11,1.42,4.11,4.56,.29,C.mint,M.light);
      if(m.mid)platform.at(2.06*s,3.52,0,PI).person(s>0?C.amber:C.navy,{cap:C.ivory});
    }
  });
  // Split-flap deck indicators reveal arrows from top to bottom. The
  // illustrated liner at the left of the board identifies the terminal.
  scene("yokohama","departures",shore(17.3,18.3),m=>{
    m.box(0,.47,0,27.56,4.31,10.16,C.slate,M.rock);
    for(const s of both)m.post(9.71*s,-.93,2.31,17.41,.76,C.steel);
    m.box(0,10.93,0,25.39,11.72,1.08,C.ink,M.metal);
    for(const s of both)m.box(0,10.93+5.88*s,.09,25.61,.47,1.43,C.amber,M.paint);
    m.quad([-11.67,10,.63],[-5.47,10,.63],[-6.78,8.73,.63],[-10.46,8.73,.63],C.paper,M.light);
    for(let j=0;j<3;j++) m.box(-8.66,10.71+.79*j,.71,4.86-j*.99,.69,.14,C.cyan,M.light);
    for(let j=0;j<4;j++) {
      const drop=m.at(2.91,14.69-2.56*j,.68).act((p,w)=>{
        const start=.077*j;
        return [0,0,.18,0,(1-show(p,w,start,start+.16))*PI];
      });
      drop.box(0,0,0,16.51,2.33,.137,C.navy,M.metal);
      const c=j===1?C.amber:C.mint;
      for(const s of both)drop.line([6.17,.77*s,.13],[7.56,0,.13],.141,c,M.light);
      drop.line([4.91,0,.13],[7.61,0,.13],.124,c,M.light);
      const stamp=["1205","1218","1233","1306"][j];
      for(let i=0;i<4;i++) {
        const face=drop.at(-6.43+2.18*i+(i>1?.84:0),0,.136);
        const code=[119,36,93,109,46,107,123,37,127,111][+stamp[i]];
        face.box(0,0,-.061,1.76,1.99,.052,C.ink,M.paint);
        for(let l=0;l<7;l++)if(code&(1<<l)) {
          const x=[0,-.57,.57,0,-.57,.57,0][l],y=[.78,.41,.41,0,-.41,-.41,-.78][l];
          face.box(x,y,0,x?.14:1.04,x?.65:.14,.071,C.honey,M.light);
        }
      }
      for(const s of both)drop.box(-2.75,.4*s,.126,.19,.19,.089,C.ivory,M.light);
    }
  });
  scene("yokohama","liner",sea(49.1,28.6,{draft:7.84,aim:11,returnTime:16,
    layout:t=>t.difficulty==="pro"||t.difficulty==="legend"?{station:t.venue.merge,side:-1}:null,
    path:p=>{
      const f=ease(p,.02,.99);
      return [-19.11+37.21*f,.05,12.96*f*f-5.22,atan2(37.21,25.92*f),-.018*sin(f*PI),.064*sin(f*PI)];
    },
  }),m=>{
    for(let j=-3;j<=3;j++){
      const x=8.91*j;
      m.box(x,.46,-12.78,9.04,3.63,3.91,C.slate,M.rock);
      m.post(x,-11.27,.33,3.21,.39,C.iron);
      m.post(x,-11.27,2.96,3.23,.54,C.amber);
    }
    const ship=m.craft(42.4,9.17,2.48);
    const deck=ship.hull(42.4,9.17,4.43,2.48,C.navy);
    ship.wake(42.4,11.24);
    for(let j=0;j<3;j++) {
      const bridge=deck.at(0,2.92*j,-1.18-1.87*j);
      bridge.cabin(8.27-.42*j,2.89,32.36-5.38*j,C.ivory,j===2?C.lapis:C.navy);
      for(const s of both) {
        const rail=bridge.at(s*(4.15-.21*j),1.24,0,PI*.5*s);
        for(let i=-5+j;i<=5-j;i++)rail.box(i*2.61,0,.037,.97,.56,.11,C.glass,M.glass);
      }
    }
    for(const s of both){
      const f=deck.at(0,8.81,-5.62+3.41*s);
      f.post(0,0,0,4.14,1.44,C.terra,M.paint,1.26);
      f.post(0,0,4.08,4.73,1.27,C.ink,M.metal);
      plume(f.at(0,4.72,0),6.32,2.31,C.iron,.061,-1);
      for(let k=-2;k<=2;k++)
        deck.orb(s*4.24,5.88,k*4.63,.7,.54,1.84,C.amber,M.paint,7);
    }
    deck.at(0,8.87,4.11).mast(6.84,C.terra);
    deck.line([0,1.64,18.94],[0,14.73,4.28],.059,C.iron);
    deck.line([0,1.61,-18.96],[0,14.73,4.27],.059,C.iron);
  });

  // 97. Twin quay clocks illuminate on a copper lantern. The crowns
  // stay silhouetted against the shell rather than replacing the dial.
  scene("stockholm","clock",shore(13.4,28.2),m=>{
    m.post(0,0,-3.95,2.74,11.02,C.slate,M.rock,10.42,8);
    m.box(0,5.94,0,12.67,7.42,10.91,0x9d462d,M.rock);
    m.box(0,10.12,0,14.37,1.02,12.12,C.sand,M.rock);
    m.box(0,15.46,0,11.21,10.46,10.96,C.pine,M.metal);
    m.post(0,0,20.23,24.76,8.17,0x527e6a,M.metal,2.63,8);
    m.post(0,0,24.62,27.06,.18,C.cane);
    m.orb(0,27.26,0,.47,.47,.47,C.honey,M.light);
    for(const s of both){
      const f=m.at(0,15.47,s*5.59,s<0?PI:0);
      dial(f,4.69);
      for(let i=-1;i<=1;i++) {
        const crest=f.at(i*3.48,-9.41,0);
        crest.box(0,0,0,2.37,.65,.41,C.honey,M.metal);
        for(let j=-1;j<=1;j++)crest.post(j*.97,0,.28,1.02,.29,C.honey,M.metal,.16,5);
      }
    }
  });

  function pine(m,h,green=C.pine) {
    m.post(0,0,0,.84*h,.032*h,C.cedar,M.wood,.018*h);
    for(let i=0;i<3;i++) {
      const y=(.19+.23*i)*h;
      m.post(0,0,y,y+.36*h,h*(.22-.042*i),tint(green,.81+.13*i),M.leaf,.018*h,m.n(9,7,5));
    }
  }
  scene("stockholm","moose",shore(13.2,15.6,{aim:5,path:p=>{
    const u=ease(p,.026,.81);
    return [-4.43+7.61*u,1.77+.041*cos(14*PI*u),-2.33+5.22*u,.97,0,.019*sin(PI*14*u)];
  }}),m=>{
    m.post(0,0,-3.61,1.47,11.4,C.rock,M.rock,10.33,13);
    m.post(0,0,1.46,1.81,10.42,C.fern,M.leaf,9.72,13);
    for(let i=0;i<6;i++)pine(m.at(-6.41+2.55*i,1.61,-5.42+1.04*sin(4*i)),9.18+2.36*cos(i*2.91));
    for(const s of both)pine(m.at(s*7.04,1.62,1.21),7.21,0x4b7757);
    for(const x of [-5.47,-3.91])pine(m.at(x,1.62,.82),7.49,0x567851);
    const hide=0x5d3c28,coat=0x78503a;
    const body=m.act();
    body.orb(0,1.47,-.28,.413,.567,.948,hide,M.matte);
    body.orb(0,1.73,.38,.44,.68,.641,hide,M.matte);
    body.line([0,1.81,.38],[0,2.26,.98],.361,hide,M.matte,.214);
    const head=body.at(0,2.28,1.09).act(p=>[0,0,0,-.89*ease(p,.46,.88),.51*pulse(p,.07,.87)]);
    head.orb(0,-.058,0,.248,.347,.349,coat);
    head.orb(0,-.167,.37,.228,.273,.324,hide);
    head.orb(0,-.26,.56,.237,.153,.151,C.ink);
    for(const s of both) {
      head.orb(s*.178,.027,.194,.058,.068,.071,C.ink,M.glass,4);
      head.line([s*.16,.18,-.21],[s*.37,.41,-.27],.108,hide,M.matte,.063);
      head.tube([[s*.12,.16,-.02],[s*.45,.369,.06],[s*.79,.58,.13],[s*.92,.97,.06]],.069,C.cane);
      for(let j=0;j<4;j++)head.line([s*(.45+.13*j),.34+.109*j,.079],[s*(.57+.112*j),.68+.107*j,.21],
        .061,C.sand,M.wood,.027);
      for(const z of both) {
        const limb=body.at(.238*s,1.41,.62*z-.27).act((p,w)=>{
          const u=ease(p,.026,.81);
          return [0,0,0,0,.31*sin(PI*14*u)*s*z];
        });
        limb.line([0,0,0],[0,-.66,.08*z],.137,coat,M.matte,.092);
        limb.line([0,-.66,.08*z],[0,-1.29,-.019*z],.088,hide,M.matte,.074);
        limb.box(0,-1.321,.05,.17,.174,.241,C.ink,M.matte);
      }
    }
  });

  Object.assign(SeaRace.sceneryKit.vignettes,{
    wings,driftLeaves,cloudBank,curtain,pine,transit,bollards,sash,gable,struck,
  });
})();
