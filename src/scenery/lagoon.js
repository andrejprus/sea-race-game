"use strict";

// Keep the near faces aligned with the two guide walls. The clear span
// follows the tangent of B. All opaque structure is outside that span.
SeaRace.lagoon=(()=>{
  const {M,tint,mix}=SeaRace.sceneryKit;
  const sea=0x218086,foam=0xebf6e5,glass=0x41bdb2,navy=0x124452,brass=0xc99758;
  const sides=[-1,1];
  function edge(row,s,x,y) {
    const d=s*(row.sill+x);
    return [row.x+d*row.rx,row.y+y,row.z+d*row.rz];
  }
  function tape(m,a,b,s,profile) {
    let l,r;
    for(const [x,y,t,mat] of profile){
      const p=edge(a,s,x,typeof y==="function"?y(a):y);
      const q=edge(b,s,x,typeof y==="function"?y(b):y);
      if(l)m.quad(l,r,q,p,t,mat);
      l=p;r=q;
    }
  }
  function bank(m,c,a,b,s,j,lod) {
    const r=q=>Math.sin(.65*q.s)+.4*Math.cos(1.17*q.s);
    const t=c.thickness,life=.85+.14*Math.cos(.92*j+1.68*s);
    const peach=tint(0xee917b,life);
    tape(m,a,b,s,[
      [-.28,-4.8],[-t,-.49,0x714249,M.rock],
      [-t,q=>.41+.22*r(q),0xc2635d,M.rock],
      [-.26,q=>.83+.15*r(q),peach,M.rock],
      [.25,q=>1+.2*r(q),0xf5c49e,M.rock],
      [t,q=>.62+.23*r(q),peach,M.rock],[t,-4.8,0x91555b,M.rock]
    ]);
    if(lod===2)return;
    const origin=edge(a,s,0,.49);
    const bud=m.at(...origin,a.yaw);
    const count=lod?2:5;
    for(let i=0;i<count;i++){
      const depth=i/count*2.7;
      const radius=.26+.19*Math.cos(j*2.14+i*1.14);
      const height=.55+radius*1.29+.08*Math.sin(j-i);
      const x=.21*Math.cos(j*2+i);
      const coral=mix(0xa63656,0xff8167,.54+.4*Math.cos(j+3.46*i+s));
      bud.turn([[-.28,.25,0xa25451,x,depth],[.14,.23,coral,x,depth],
        [height-.21,radius,coral,x,depth],[height,radius*.76,0xffdb9c,x,depth],
        [height-.072,.08,coral,x,depth]],lod?4:6,M.rock,false);
    }
  }
  // Flat sea fans in opposing pairs. Stagger the stem and the tips so
  // both mouths have a distinct branching silhouette from the water.
  function antlers(m,a,c,k,lod) {
    const density=lod===0?8:lod===1?6:4;
    for(const s of sides) {
      const col=s<0?0xc64c50:0xe65759;
      const x=(a.sill+.06)*s,angle=k*.86+s;
      const y=2.2+.22*Math.sin(1.48*k);
      const cut=s*Math.sin(angle)*.42;
      const tip=0xfff1cc;
      m.rod([x,-1.7,0],[x,y,cut],.62,.39,0xa75548,M.rock,7);
      const forks=lod===0?3:2;
      for(let j=0;j<density;j++){
        const f=j/(density-1)*2-1;
        const to=x+.35*Math.sin(2.4*j+angle);
        const Y=y+4.4-1.6*f*f+.8*Math.cos(1.84*k+j);
        const Z=3.23*f+cut;
        const tone=mix(col,0xff977c,.36+.28*Math.sin(angle+j));
        const start=[x,y-.74,cut];
        const node=[to,y+.54,Z*.66];
        const stem=[x+(to-x)*.71,Y-.72,Z*.91];
        const end=[to,Y,Z];
        m.rod(start,node,.33,.23,col,M.rock,5);
        m.rod(node,stem,.24,.14,tone,M.rock,5);
        m.rod(stem,end,.15,.115,tone,M.rock,5);
        m.rod(end,[to,Y+.29,Z],.125,.11,tip,M.rock,5,true);
        if(lod===2)continue;
        for(let l=0;l<forks;l++){
          const side=(j+l)%2?1:-1;
          const h=Y-1.66+.52*l;
          const q=[to-.12*side,h+.34,Z*.81+side*.4];
          const w=[to-.33*side,h+.86,q[2]+side*.19];
          m.rod([node[0],h,Z*.78],q,.113,.1,tone,M.rock,4);
          m.rod(q,w,.109,.081,tone,M.rock,5);
          m.rod(w,[w[0],h+1.13,w[2]],.084,.062,tip,M.rock,4,true);
        }
      }
    }
  }

  function gallery(m,c,a,b,s,j,lod,full) {
    const t=c.thickness,h=c.clearance;
    tape(m,a,b,s,[[-t,-3.3],[-t,.46,navy,M.metal],[-t,.71,sea,M.paint],
      [-.28,.95,foam,M.paint],[.32,.95,foam,M.paint],[t,.64,navy,M.metal],[t,-3.3,sea,M.metal]]);
    if(!full)return;
    // A single pane is shared by the exterior and the passage. The
    // chrome handrail defines the opening even in reduced detail.
    tape(m,a,b,s,[[0,.95],[0,h+.43,glass,M.pane]]);
    for(const y of [1.01,h+.42]){
      m.rod(edge(a,s,0,y),edge(b,s,0,y),.16,.16,foam,M.paint,5);
    }
    const bar=x=>m.rod(edge(a,s,x,.87),edge(a,s,x,h+.47),.078,.078,navy,M.metal,5);
    if(lod!==2||j%3===0)bar(0);
    if(!lod) {
      m.rod(edge(a,s,-.15,1.58),edge(b,s,-.15,1.58),.054,.054,brass,M.metal,5);
      m.rod(edge(a,s,-.13,h-.24),edge(b,s,-.13,h-.24),.036,.036,0xeccf8a,M.light,4);
    }
    if(j%3===0) {
      m.rod(edge(a,s,.28,h+.44),edge(b,s,.28,h+2.01),.31,.16,foam,M.paint,6);
      m.rod(edge(a,s,.28,h+2.1),edge(b,s,.28,h+2.01),.074,.074,glass,M.metal,5);
    }
  }
  // The roof is cambered across the passage. Its white leading edge curls
  // back down towards the spine like the fins of the hotel above.
  function arch(w,h,u) {
    return h+.43+Math.sin(u*Math.PI)*1.44+u*1.15+.09*Math.sin(u*w);
  }
  function wing(m,c,a,b,j,lod) {
    const h=c.clearance,steps=6;
    for(const s of sides) {
      const point=(r,u)=>edge(r,s,-u*r.sill,arch(r.sill,h,u));
      let p=point(a,0),q=point(b,0);
      for(let i=1;i<=steps;i++){
        const u=i/steps,P=point(a,u),Q=point(b,u);
        if(i===steps||i===1)m.quad(p,q,Q,P,i===1?foam:navy,M.paint);
        else m.quad(p,q,Q,P,i%2?0x2c8a9e:glass,M.pane);
        if(i<steps&&lod!==2)m.rod(P,Q,i===2?.105:.06,i===2?.105:.06,i===2?foam:sea,M.metal,5);
        if(lod===0&&j%3===0)m.rod(p,P,.06,.06,foam,M.paint,4);
        p=P;q=Q;
      }
    }
  }
  function spar(m,a,c,j,lod) {
    const w=a.sill,h=c.clearance,k=10;
    for(const s of sides) {
      const x=s*w;
      m.rod([x,-2.5,0],[x,1.31,0],.48,.46,navy,M.metal,7,true);
      for(const dir of sides) {
        const elbow=[x,.56*h,dir*.44],top=[x,h+.43,dir*1.68];
        m.rod([x,.88,0],elbow,.37,.22,foam,M.paint,7);
        m.rod(elbow,top,.24,.1,foam,M.paint,7);
        m.rod([x,h+.43,0],top,.25,.13,sea,M.metal,6);
      }
      const point=u=>[s*w*(1-u),arch(w,h,u),0];
      let p=point(0);
      for(let i=1;i<=k;i++){
        const P=point(i/k);
        m.rod(p,P,.33,.33,i<3?navy:foam,M.paint,7);
        if(!lod)m.rod([p[0],p[1]-.23,.22],[P[0],P[1]-.23,.22],.052,.052,0xb0f2ec,M.light,5);
        p=P;
      }
      if(j%2||lod===2)continue;
      // Oval observation room on the outside of either lip.
      const pane=0x15525e;
      m.turn([[h+.3,.31,navy,x],[h+1.15,1.41,foam,x],[h+1.57,1.79,foam,x],
        [h+2.68,1.72,pane,x],[h+3.04,1.41,foam,x],[h+3.17,.23,foam,x]],12,M.glass,false);
      for(let i=0;i<8;i++){
        const u=i*Math.PI/4,y=h+1.57,X=1.79*Math.cos(u),Z=1.79*Math.sin(u);
        m.rod([x+X,y,Z],[x+X*.96,h+2.72,Z*.96],.052,.051,brass,M.metal,5);
      }
    }
  }
  return {bank,antlers,gallery,wing,spar};
})();
