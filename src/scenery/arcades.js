"use strict";

// Cross-sections in the actual frame of each bent reach. x is port, z the
// heading of canonical travel. The reported opening fits *under* the crown,
// even in the rock galleries: no solid plate through the waterway.
SeaRace.arcades=(()=>{
  const {M,TAU,mix,tint}=SeaRace.sceneryKit;
  const white=0xfaf1d9,ink=0x20323b,rust=0xa96033,lantern=0xffdc92;
  const pair=[-1,1];
  function curve(m,n,sample,r,tip,col,mat=M.rock,facets=5) {
    let a=sample(0);
    for(let i=1;i<=n;i++) {
      const t=i/n,b=sample(t);
      m.rod(a,b,r+(tip-r)*(i-1)/n,r+(tip-r)*t,col,mat,facets,i===n);
      a=b;
    }
  }
  function wheel(m,x,y,z,r,cols,detail) {
    const n=detail?16:9;
    curve(m,n,f=>[x+r*Math.cos(TAU*f),y+r*Math.sin(TAU*f),z],.15,.15,cols[0],M.metal);
    for(let i=0;i<6;i++) {
      const dx=Math.cos(i*TAU/6),dy=Math.sin(i*TAU/6);
      m.rod([x,y,z],[x+r*dx,y+r*dy,z],.085,.07,cols[1],M.metal,4);
    }
    m.rod([x,y,z-.32],[x,y,z+.32],.32,.32,cols[1],M.metal,7,true);
  }
  function fan(m,x,y,z,r,col,mat,n) {
    for(let k=0;k<n;k++){
      const a=TAU*k/n,dx=Math.sin(a),dz=Math.cos(a);
      const leaf=tint(col,.83+.17*Math.cos(3*a));
      const b=[x+dx*r*.47,y+.36*r,z+dz*r*.47];
      m.tri([x,y,z],b,[x+dx*r*.64+dz*.22*r,y+.13*r,z+dz*r*.64-dx*.22*r],leaf,mat);
      m.tri(b,[x+dx*r,y-.14*r,z+dz*r],[x+dx*r*.64+dz*.22*r,y+.13*r,z+dz*r*.64-dx*.22*r],leaf,mat);
    }
  }
  function beam(m,w,y,d,col,hot,detail) {
    m.box(0,y+.23,0,2*w,.46,d,col,M.metal);
    m.box(0,y+2.25,0,2*w,.32,d,col,M.metal);
    const count=Math.ceil(w*.62);
    for(let i=0;i<count;i++) {
      const x=-w+i*w*2/count,to=-w+(i+1)*w*2/count;
      for(const z of detail?[-d*.43,d*.43]:[0]) {
        m.rod([x,y+.39,z],[to,y+2.13,z],.138,.124,col,M.metal,4);
        if(detail)m.rod([to,y+.39,z],[x,y+2.13,z],.1,.11,hot,M.metal,4);
      }
    }
  }
  function post(m,x,y,d,color,mat,width=.95) {
    m.box(x,y*.5-1,0,width,y+2,d,color,mat);
    m.box(x,.43,0,width+.21,.34,d+.18,mix(color,ink,.44),mat);
    m.box(x,y-.4,0,width+.24,.97,d+.22,tint(color,1.08),mat);
  }
  function rib(m,t,a,i,lod) {
    const d=t.venue,c=t.plan.runtime.passage,style=c.style;
    const w=a.sill,h=c.clearance,g=d.ground,k=d.trim,shadow=mix(g,ink,.64);
    const detail=!lod,near=lod!==2,rr=near?7:4;
    const phase=i*2.399,accent=near&&i%3===0;
    const mid=Math.sin(phase),flip=i%2?1:-1;
    const width=Math.min(c.spacing*.78,10);
    if(d.passage==="manta")return SeaRace.lagoon.spar(m,a,c,i,lod);
    if(style==="coral")return SeaRace.lagoon.antlers(m,a,c,i,lod);
    switch(style) {
      case "garage": {
        // Split-level car park. Raking ramps and the former flood line on
        // the supports survive the distant LOD.
        const concrete=0xa99e8e;
        for(const s of pair) {
          post(m,s*w,h,1.82,concrete,M.matte,1.08);
          m.box(s*w,2.38,0,1.13,.37,1.88,0x75553d,M.rock);
          m.box(s*w,3,0,1.17,.71,1.95,0xe29d3d,M.paint);
          if(near)for(const dz of pair){
            const z=dz*.995;
            m.rod([s*w-.43,2.66,z],[s*w+.15,3.34,z],.125,.125,ink,M.paint,4);
          }
        }
        m.box(0,h+.5,0,2*w+1.6,1,1.86,shadow,M.matte);
        m.box(0,h+1.2,0,2*w+2,.46,width,concrete,M.rock);
        m.box(0,h+1.66,0,2*w+1,.05,.22,k,M.paint);
        if(near){
          m.box(0,h+.23,1,3.7,.32,.16,lantern,M.light);
          m.box(0,h+.23,-1,3.7,.32,.16,lantern,M.light);
          const x=w*mid*.65;
          if(i%2===0) {
            m.box(x,h+1.96,0,4,.86,1.9,i%4?k:0xa3b7b2,M.paint);
            m.box(x+.2,h+2.57,0,2.3,.67,1.62,0x254556,M.glass);
            m.box(x+.2,h+2.96,0,2.5,.15,1.8,white,M.paint);
            for(const s of pair)m.rod([x+s*1.16,h+1.78,-1.03],[x+s*1.16,h+1.78,1.03],.35,.35,ink,M.matte,8,true);
          }
          if(detail)for(const s of pair)m.box(s*w*.91,h+1.81,0,.24,.8,width,white,M.matte);
        }
        break;
      }
      case "ice":case "snow":case "basalt":case "cavern":
      case "slate":case "timber":case "crystal":case "falls":
      case "rocks":case "salt":case "palisade": {
        const ice=style==="ice"||style==="snow", fire=style==="basalt", log=style==="timber";
        const mat=ice?M.ice:log?M.wood:M.rock;
        const rock=ice?0x8bc2e3:fire?0x453944:style==="salt"?0xf2ccbe:log?0x694837:g;
        const vein=ice?0xe7fbff:fire?0xff5420:style==="slate"?0x61ae90:mix(rock,white,.43);
        const ridge=c.overhead?h:5.7+3.4*mid;
        for(const s of pair){
          const seam=SeaRace.linings.geology[d.passage];
          const x=s*(w+(seam?.85:.52)),y=ridge+2.1+s*.66*mid;
          m.turn([[-2.8,1.1,shadow,x,0,2.6],[.64,1,mix(rock,ink,.3),x,.2,2.5],
            [ridge*.45,.93,rock,x,.3*mid,2.7],[y-.7,1.23,tint(rock,1.2),x,.21,2.1],
            [y,.52,vein,x-.51*s,0,2.3]],near?6:4,mat,false);
          if(near&&!seam) {
            const start=s*(w-.61),end=s*(w-.88);
            m.rod([start,1.04,-.9],[end,y*.61,.4],.065,.16,vein,fire?M.lava:mat,4);
            m.rod([end,y*.61,.4],[start-.15*s,y*.81,1],.16,.045,vein,fire?M.lava:mat,4);
            if(style==="falls")m.rod([start,y,0],[start-.21*s,-1,.21],.45,.84,0x9cebfa,M.falls,6);
          }
        }
        if(!c.overhead) break;
        // Only the two reveals have a full arch ring. Between them the
        // sampled shell carries the roof without rows of identical beams.
        if(SeaRace.linings.geology[d.passage]&&i>0&&i<c.spans.length-1)break;
        // Vault has two shoulders and a raised key. Keep all teeth and
        // fracture ends above the design clearance.
        const z=mid*1.3;
        for(const s of pair) {
          const key=s>0?vein:rock;
          curve(m,near?5:3,f=>[s*(w+.2)*(1-f),h+1.75+2.7*Math.sin(Math.PI*f*.5),z*f],
            1.21,1.73,ice?mix(rock,key,.28):tint(rock,1.12-.12*s),mat,5);
          if(near) {
            const count=detail?4:2;
            for(let j=0;j<count;j++) {
              const u=(j+.37)/count;
              const x=s*(.38+.51*u)*w;
              const col=ice?0xcdeff5:fire&&j===0?k:vein;
              m.rod([x,h+3.46,z*.45],[x+.25*mid,h+.23+1.3*u,z*.45+.17],.35+.3*u,.034,
                col,fire&&j===0?M.lava:mat,5);
            }
          }
        }
        if(ice&&near)m.rod([-w*.71,h+3.5,-.35],[w*.32,h+3.6,.27],.11,.048,0xf6ffff,M.ice);
        break;
      }
      case "roots": {
        // The tree on the outside of this bend carries the high canopy.
        // Its opposite buttress joins from below, over the vertical limit.
        const lean=mid*w*.36,tip=h+2.55+1.23*Math.cos(.58*phase);
        for(const s of pair) {
          const bark=s>0?0x613d2b:0x754936;
          const bend=.86+.59*Math.sin(phase+s*.89);
          const crown=[lean,tip,.6*Math.cos(phase)];
          const heel=[s*(w+.52),-.85,s*1.41];
          const hip=[s*(w+.69+bend),h*.52,.72*s+1.77*mid];
          const elbow=[s*(w+.13),h+1.34+.63*s*mid,-1.02*s];
          const limb=[.44*elbow[0]+.56*lean,tip+1.04+mid*.9,-.73*s+mid];
          const ring=[heel,hip,elbow,limb,crown];
          for(let j=1;j<ring.length;j++)
            m.rod(ring[j-1],ring[j],1.17-.16*j,1.08-.16*j,bark,M.wood,near?7:5,true);
          // Splayed aerial roots of different lengths meet the wet fringe.
          if(near)for(const d of pair) {
            const high=[hip[0]-.21*s,hip[1]+1.54*d,hip[2]];
            curve(m,6,f=>[high[0]+s*(.68*Math.sin(4*f)-.15*f),
              high[1]-(high[1]+2)*Math.pow(f,1.23),high[2]+d*f*(2.43+bend)],
              .41,.18,tint(bark,d>0?.76:1.04),M.wood,5);
          }
          if(near){
            const frond=3.24+2.5*bend;
            fan(m,elbow[0],elbow[1]+.5,elbow[2],frond,s>0?0x50923b:0x92a743,M.leaf,8);
            curve(m,6,f=>[elbow[0]+(lean-elbow[0])*f,h+1.4+1.8*f-1.6*Math.sin(f*3.1),-.93*s+f*(.93*s+crown[2])],
              .084,.048,0x6e8e36,M.leaf,4);
            if(detail)for(let k=0;k<6;k++){
              const x=s*(w-.37+.56*Math.sin(phase+k)),z=k*.33-1.02;
              const y=1.28+1.16*(1+Math.cos(phase+k*3));
              curve(m,4,f=>[x+.19*s*Math.sin(9*f+k),h+.8-(h+.8-y)*f,z+.14*Math.cos(k+15*f)],
                .066,.034,0x819d57,M.leaf,4);
              fan(m,x,y+.8,z,.85,0x72a13c,M.leaf,4);
            }
          }
          if(i%3!==1||s===flip) {
            const radius=3.46+1.3*bend;
            const y=elbow[1]+2.11;
            const green=mix(0x447235,0x203e26,.5+.48*Math.sin(phase+s));
            const canopy=m.at(elbow[0],y,elbow[2]+mid*1.7);
            canopy.turn([[-1.42,radius*.35,0x234225],[-.81,radius,green,0,0,1.34],
              [1.73,radius*.76,0x669739,-s*1.71,0,1.12],[3.23,radius*.19,0xa3bc59,-s*1.41]],
              near?9:5,M.leaf,false,true);
          }
        }
        fan(m,lean,tip,.6*Math.cos(phase),5.24+1.82*mid,0x325e37,M.leaf,near?8:4);
        break;
      }
      case "crane": {
        // One travelling hoist in the middle. Short trestles between the
        // working bays carry separate inspection walks, never a cross beam.
        const centre=i===Math.floor(c.spans.length/2);
        const gantry=centre||i===0||i===c.spans.length-1||i%4===0;
        const steel=0x215782,alt=0x0d334e;
        const height=centre?h+9.4:gantry?h+.3:h*(i%3===1?.37:.56);
        for(const s of pair){
          const x=s*w;
          post(m,x,height+1.02,gantry?2.12:.9,steel,M.metal,gantry?1.13:.59);
          m.box(x,2.38,0,1.36,.74,gantry?2.24:1.45,0xf6a321,M.paint);
          if(!gantry) {
            m.box(x,height+.8,0,1.58,.44,1.42,0xf6a321,M.paint);
            m.box(x,height+1.19,0,1.16,.41,1.18,0xffdb9c,M.light);
          } else if(near) {
            if(detail && s===flip)m.ladder(x,2.94,1.26,height);
            for(const z of pair) {
              m.rod([x-.36*s,3.8,z],[x+.54*s,height*.53,z],.12,.12,alt,M.metal,4);
              m.rod([x+.54*s,height*.53,z],[x-.36*s,height,z],.12,.12,alt,M.metal,4);
              if(centre)
                m.rod([x,height-5,z],[x-3.1*s,height+.1,z],.3,.28,steel,M.metal,5);
            }
          }
        }
        if(!gantry)break;
        beam(m,w+1.04,height,centre?3.5:2.2,steel,alt,detail);
        m.box(-w*flip,height+2.8,0,3.2,2.1,2.7,k,M.paint);
        m.box(-w*flip,height+3,0,3.27,.77,2.76,0x274152,M.glass);
        m.box(0,height+2.7,0,2*w+1,.37,.62,0xe79027,M.paint);
        if(near)for(const z of pair) {
          m.box(0,height+2.32,z*1.74,2*w+.8,.27,.68,0xdda130,M.paint);
          m.box(0,height+3.46,z*1.93,2*w+.8,.074,.08,0xedbe5a,M.paint);
          for(let j=-Math.trunc(w/2);j<=Math.trunc(w/2);j++)
            m.box(j*2,height+2.88,z*1.93,.074,1.2,.08,0xd18c27,M.paint);
        }
        break;
      }
      case "bridge":case "rig":case "rail":case "trestle":
      case "wheel":case "cable":case "hangar":case "dock":case "wreck": {
        const wood=style==="trestle",steel=
          style==="wreck"?0x8f4e3c:wood?0x80563b:mix(g,ink,.22);
        for(const s of pair) {
          const x=w*s;
          post(m,x,h+1,1.66,steel,wood?M.wood:M.metal);
          m.box(x,h*.27,0,1.12,1.4,1.83,k,M.paint);
          if(near) {
            m.rod([x,.72,.93],[x,h*.91,.93],.1,.1,white,M.metal,4);
            m.rod([x,h*.68,0],[x-.35*s,h+.23,0],.28,.3,steel,M.metal,5);
            if(detail&&s===flip)m.ladder(x,1.05,1,h+.9);
          }
        }
        beam(m,w+.74,h,2.2,steel,shadow,detail);
        if(style==="rig") {
          m.box(-w*flip,h+2.8,0,3.2,2.1,2.7,k,M.paint);
          m.box(-w*flip,h+3,0,3.27,.77,2.76,0x274152,M.glass);
          m.box(0,h+2.7,0,2*w+1,.37,.62,0xe79027,M.paint);
        }
        if(style==="rail") {
          for(const s of pair)m.box(0,h+2.65,s*.83,2*w,.55,.3,0x8b9698,M.metal);
          if(accent) m.box(0,h+4.2,0,w*1.54,2.7,2.4,0xd95634,M.metal);
          if(accent) m.box(0,h+4.42,0,w*1.55,1.28,2.47,ink,M.glass);
        }
        if(style==="trestle") {
          for(const s of pair)m.box(s*w*.71,h+2.8,0,.44,.74,width,shadow,M.metal);
          if(d.passage==="gears")wheel(m,w*flip*.51,h+5,0,3.1,[rust,steel],near);
          else for(let j=0;j<3;j++)m.rod([-w*.91,h+2.7,j*.78-1],[w*.91,h+2.7,j*.78-1],.41,.4,0x77533b,M.wood,5,true);
        }
        if(style==="hangar"||style==="dock") {
          m.box(0,h+2.58,0,2*w+2,.39,width,steel,M.metal);
          m.box(0,h+1.15,0,2*w+.8,.55,2.43,k,M.paint);
        }
        if(style==="wheel"||style==="cable")
          wheel(m,flip*w*.72,h+3.7,0,3,[k,white],near);
        break;
      }
      case "arcade":case "market":case "aqueduct":case "temple":
      case "ruins":case "fort":case "woodbridge":case "torii": {
        const color=style==="torii"?0xb43422:style==="woodbridge"?0x966d49:g;
        const wood=style==="torii"||style==="woodbridge",mat=wood?M.wood:M.rock;
        const high=style==="aqueduct"?2:style==="market"?1:0;
        for(const s of pair){
          post(m,w*s,h+1.6,2.1,color,mat,1.05);
          if(style==="ruins"||style==="temple") {
            m.rod([w*s,1,1.13],[w*s,h+.63,1.13],.48,.33,white,M.rock,8);
            for(const y of [1,h])m.box(w*s,y,1,1.32,.56,1.18,shadow,M.rock);
          }
          if(!wood) {
            curve(m,rr,f=>[s*(w-.24)*Math.cos(f*Math.PI*.5),h+.77+Math.sin(f*Math.PI*.5)*3,0],.67,.66,
              mix(color,white,.28),M.rock,6);
            if(detail)for(let j=1;j<=6;j++) {
              const u=j*Math.PI/14;
              m.rod([s*(w-.24)*Math.cos(u),h+.77+Math.sin(u)*3,-.67],
                [s*(w-.24)*Math.cos(u),h+.77+Math.sin(u)*3,.67],.55,.55,j%2?white:g,M.rock,6,true);
            }
          }
        }
        if(wood) {
          m.box(0,h+.5,0,2*w+2,1,1,color,M.wood);
          m.box(0,h+2.35,0,2*w+3,.67,1.4,color,M.wood);
          m.box(0,h+2.83,0,2*w+3.4,.4,1.8,ink,M.wood);
          if(style==="woodbridge"){
            m.box(0,h+1,.83,w*2,.4,width,0x76513d,M.wood);
            for(let j=-4;j<=4;j++)m.box(j*w*.24,h+1.56,0,.24,1.49,.22,color,M.wood);
          }
        }else {
          m.box(0,h+4.91,0,w*2+1.5,1.14,2.91,tint(color,1.14),mat);
          if(style==="fort") for(let j=-4;j<=4;j++)m.box(j*w/4,h+6.34,0,1.42,1.8,2.3,color,M.rock);
          if(style==="temple") for(let j=0;j<3;j++)
            m.box(0,h+5.88+j*.74,0,2*w-j*5,.74,2.8-j*.19,tint(g,1-j*.1),M.rock);
        }
        if(high) {
          const y=h+5.36;
          for(let j=-2;j<=2;j++){
            const x=j*w*.5;
            m.box(x,y+1.66,0,.48,3.8,2.12,color,M.rock);
            if(j===2)continue;
            if(style==="market") {
              const cloth=(j+i)%2?k:0xf2bc63;
              m.box(x+.25*w,y+2.82,0,.5*w,1.04,3.8,cloth,M.fabric);
              if(near)for(const dz of pair)m.box(x+.25*w,y+2.34,dz*1.9,.45*w,.29,.26,white,M.fabric);
            } else if(near) {
              curve(m,6,f=>[x+w*.25*(1-Math.cos(f*Math.PI)),y+2.08+Math.sin(f*Math.PI),0],
                .31,.31,white,M.rock,5);
            }
          }
          m.box(0,y+3.7,0,2*w+1.5,.65,2.16,tint(color,.73),mat);
        }
        break;
      }
      case "stilts":case "ropes":case "ribs":case "shell":case "hulls":
      case "sails":case "canoes":case "wing": {
        const bone=style==="shell"?0xffcbbe:white;
        for(const s of pair){
          if(style==="hulls"||style==="canoes") {
            m.turn([[-2,.32,shadow,s*w,0,4],[-.25,.78,ink,s*w,0,4],[.72,.99,k,s*w,0,4],
              [style==="canoes"?1.63:5,.94,white,s*w,0,4.76]],near?8:5,M.paint,false);
            if(style==="hulls"&&near)for(let j=-2;j<=2;j++) {
              m.rod([s*w,3.63,j*1.1],[s*(w-1),3.63,j*1.1],.32,.32,ink,M.glass,6,true);
            }
            if(style==="canoes") {
              m.rod([s*w,.9,-2],[s*w,6,-2],.09,.07,rust,M.wood);
              m.tri([s*w,5.9,-2],[s*w,2.3,-1.7],[s*w,2.3,1.7],k,M.fabric);
              continue;
            }
          }
          if(style==="ribs"||style==="shell") {
            const arch=u=>[s*w*(.16+.84*Math.cos(u*1.57)),h+.72+1.23*Math.sin(u*1.57),u*2+1];
            m.rod([s*w,-2,0],arch(0),.66,.48,bone,M.rock,6);
            curve(m,rr,arch,.48,.19,bone,M.rock,6);
            if(style==="shell"){
              m.quad([s*w,0,0],[s*w,2,3],[s*w,h+1,3],[s*w,h+.8,0],bone,M.rock);
              m.quad([s*w,h+.8,0],[s*w,h+1,3],[s*w*.3,h+2.5,3],[s*w*.5,h+2,0],bone,M.rock);
            }
            continue;
          }
          if(style==="sails"){
            m.rod([w*s,-2,0],[w*s,12+mid*3,0],.31,.1,white,M.metal);
            m.tri([s*w,11+mid*3,0],[s*w,4,0],[s*(w+1.66),3,5],s>0?white:k,M.fabric);
            continue;
          }
          m.rod([s*w,-2,0],[s*w,h+.51,0],.53,.39,style==="hulls"||style==="wing"?white:rust,M.wood);
          if(near) for(const y of [2.4,h-.55])m.rod([s*w,y,0],[s*w,y+.36,0],.58,.58,white,M.fabric);
          if(style==="stilts"){
            const x=w*s;
            m.box(x,h+2,0,3.1,3.41,4.82,s>0?k:0x507f64,M.wood);
            for(const dz of pair)m.box(x,h+2.16,dz*2.45,1.41,1.83,.23,white,M.paint);
            for(const j of pair)m.quad([x+2*j,h+3.7,-2.67],[x,h+5,-2.67],
              [x,h+5,2.67],[x+2*j,h+3.7,2.67],0x725652,M.wood);
          }
        }
        if(style==="ribs"||style==="shell")m.rod([-w*.4,h+1.68,3],[w*.4,h+1.68,3],.45,.36,bone,M.rock);
        else if(style==="ropes"){
          for(const j of pair)curve(m,rr,f=>[(2*f-1)*w,h+1.72-1.42*Math.sin(f*Math.PI),j],
            .18,.18,0xc09557,M.fabric);
        } else if(style==="wing") {
          m.box(0,h+.61,0,w*2+2,1.2,5.6,0xc4d3d9,M.metal);
          m.box(-w*flip,h+1.26,0,3.42,.22,5.65,k,M.paint);
          m.rod([w*.69*flip,h+1.61,-4],[w*.69*flip,h+1.61,4],1.28,.96,ink,M.metal,9,true);
        } else if(c.overhead) {
          m.box(0,h+.36,0,w*2,.72,style==="hulls"?4.8:1.9,white,M.wood);
          m.box(0,h+1.6,0,w*2,.28,.18,rust,M.wood);
          if(near)for(let j=-4;j<=4;j++)m.box(j*w*.25,h+1.1,0,.22,1.1,.17,rust,M.wood);
        }
        break;
      }
      case "chute":case "ski":case "glass":case "prism":case "roulette":
      case "arena":case "halo":case "tiles":case "helix":case "screens": {
        const halo=style==="halo"||style==="helix";
        const blue=style==="glass"||style==="prism";
        const glass=blue?0x75babb:g;
        const paint=style==="roulette"?0xdc3734:k;
        const material=blue?M.glass:M.metal;
        for(const s of pair){
          const x=w*s;
          if(style==="screens"){
            m.box(x,h*.5-1,0,1,h+2,width,ink,M.glass);
            m.box(x-.56*s,h*.5,0,.13,h*.81,width*.81,0x166092,M.light);
            for(let band=0;band<(near?8:3);band++) {
              const y=2+band*h*.09;
              m.box(x-.65*s,y,0,.12,.43,width*(.31+.3*Math.sin(band+phase)),k,M.light);
            }
          } else if(style==="arena") {
            post(m,x,h,width,white,M.paint);
            for(let j=0;j<4;j++)m.box(x+.4*s*j,h+.52+j,0,1+j*.82,1,width*.91,j%2?paint:ink,M.paint);
          } else {
            const z=halo?s*mid*1.6:0;
            const arc=u=>[s*w*Math.cos(u*1.571),h+1+1.46*Math.sin(u*1.571),u*z];
            m.rod([s*w,-2,0],arc(0),.62,.62,glass,material,6);
            curve(m,rr,arc,.62,.61,glass,material,6);
            if(near){
              const strip=u=>[s*(w-.48)*Math.cos(u*1.571),h+.22+1.56*Math.sin(u*1.571),u*z+.54];
              m.rod([s*(w-.48),0,.54],strip(0),.13,.14,paint,M.light,4);
              curve(m,rr,strip,.13,.13,paint,M.light,4);
            }
          }
        }
        if(style==="roulette") {
          for(let j=0;j<12;j++)m.box((j-5.5)*w/6,h+.34,0,w/6-.06,.66,width,j%2?ink:paint,M.paint);
          for(const s of pair)m.box(0,h+.42,width*.5*s,w*2,.94,.18,0xe9b057,M.metal);
        } else if(style==="chute"||style==="ski") {
          m.box(0,h+1,0,w*2,.61,2.7,g,M.matte);
          curve(m,rr,u=>[(2*u-1)*w,h+2.7+Math.sin(u*6+phase)*1.3,Math.sin(3*u)*3],.74,.81,paint,M.paint,6);
        } else if(halo||style==="tiles"){
          const x=style==="helix"?mid*w*.63:0;
          m.turn([[h+.32,.1,paint,x],[h+1.38,1.46,glass,x],[h+3.7,.04,paint,x]],6,M.glass,false);
        } else {
          m.box(0,h+.66,0,w*2,1,2.7,glass,material);
          m.box(0,h+.38,0,w*2,.36,2.84,paint,M.light);
        }
        break;
      }
      case "sluice":case "pipes":case "copper":case "jets": {
        const copper=style==="copper"||style==="jets";
        const metal=copper?0xb4693a:mix(shadow,0xc0caca,.58);
        for(const s of pair) {
          const x=s*w;
          if(style==="sluice"){
            post(m,x,h+3,2,shadow,M.metal);
            m.box(x,h*.55,0,1.22,h*.88,2.4,metal,M.metal);
            for(let j=0;j<(near?8:4);j++){
              const y=1+j*(h-2)/(near?8:4);
              m.box(x-.61*s,y,0,.18,.28,j%2?1.12:2.28,j%2?0x343e45:white,M.paint);
            }
            if(near)wheel(m,x,h+3.46,0,1.62,[rust,k],detail);
          } else {
            const n=near?3:1;
            for(let j=0;j<n;j++){
              const z=(j-(n-1)*.5)*1.21;
              const y=(c.overhead?h:5)+2+2*Math.cos(j+phase);
              m.rod([x,-1.7,z],[x,y,z],.55,.47,metal,M.metal,6,true);
              m.rod([x,y-.45,z],[x,y+.16,z],.55,.64,k,M.metal,7,true);
            }
            if(style==="jets") {
              curve(m,rr,u=>[x-s*2.9*u,7+2*mid+u*5-15*u*u,-3*u],.1,.22,0xc7eefa,M.falls);
            }
          }
        }
        if(c.overhead) {
          beam(m,w+1,h,1.84,metal,k,detail);
          for(const j of pair)m.rod([-w,h+1,.88*j],[w,h+1,.88*j],.31,.31,white,M.metal,6,true);
        }
        break;
      }
      case "lilies":case "dishes":case "trees":case "terrace": {
        for(const s of pair) {
          const x=s*(w+.45),y=4.8+1.86*mid;
          if(style==="lilies"){
            m.rod([x,-2,0],[x,1.43,0],.28,.19,0x538951,M.leaf);
            m.turn([[.58,1.15,0x316249,x],[1.3,1.45,0x79a546,x],
              [1.73,1.44,0x92be55,x]],9,M.leaf,false);
            fan(m,x,1.62,0,1.13,0xe68c9d,M.fabric,6);
          }else if(style==="terrace"){
            for(let j=0;j<4;j++)m.turn([[-1+j*1.4,1.25,shadow,x,0,2.2],
              [.21+j*1.4,1.21,g,x,0,2.1],[.47+j*1.4,1.38,k,x,0,2.1]],6,M.rock,false);
          }else if(style==="trees"){
            m.turn([[-2,.84,ink,x],[13,.61,g,x],[24.4,2.3,k,x],[26,5.9,0x348b6a,x]],8,M.metal,false);
            fan(m,x,26,0,7,0x46aa62,M.leaf,8);
            for(let j=0;j<4;j++){
              const u=j*Math.PI*.5;
              m.rod([x,3,0],[x+5*Math.sin(u),26,5*Math.cos(u)],.08,.24,k,M.light);
            }
          }else {
            m.rod([x,-2,0],[x,y,0],.55,.46,shadow,M.metal);
            m.turn([[y,.43,g,x],[y+1,2.4,0xb7d2ef,x],[y+1.31,2.72,white,x]],
              near?12:6,M.metal,false,false);
            m.rod([x,y-.1,0],[x,y+3.12,0],.13,.14,ink,M.metal);
          }
        }
        break;
      }
      default:throw Error(t.id+" unknown structural section "+style);
    }
  }
  SeaRace.sceneryKit.curve=curve;
  SeaRace.sceneryKit.spokes=wheel;
  SeaRace.sceneryKit.fronds=fan;
  return Object.freeze({rib});
})();
