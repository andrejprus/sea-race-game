"use strict";

// Swept sections in metres. The two sides share the sampled tangents and
// vertical datum of the rail capsules. Never extrude a city block down the
// chord of a bend. Regular sections are about three metres long.
SeaRace.linings=(()=>{
  const {M,mix,tint}=SeaRace.sceneryKit;
  const pair=[-1,1],warm=0xffdba0,white=0xf5f2da,ink=0x1e2c36;
  const smooth=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
  function edge(row,side,x,y) {
    const d=side*(row.sill+x);
    return [row.x+row.rx*d,row.y+y,row.z+row.rz*d];
  }
  function car(m,body,detail) {
    m.box(0,.64,0,1.77,.68,3.8,body,M.paint);
    m.box(0,.95,0,1.73,.14,3.65,body,M.paint);
    m.box(0,1.24,.23,1.61,.46,2.1,0x1f3848,M.glass);
    m.box(0,1.51,.24,1.66,.14,2.13,body,M.paint);
    m.box(0,.54,-1.92,1.79,.15,.13,ink,M.matte);
    for(const s of pair) {
      m.box(s*.61,.78,-1.92,.47,.16,.09,white,M.glass);
      if(!detail)continue;
      m.rod([s*.79,1,-1.19],[s*.74,1.49,-.77],.056,.044,body,M.paint,4);
      m.box(s*.82,1.22,.44,.059,.42,.12,ink,M.metal);
    }
    for(const z of [-1.23,1.23])m.rod([-.913,.34,z],[.913,.34,z],.325,.325,0x242c2a,M.matte,detail?8:4,true);
  }
  // Delta. Hollow floors one above the other with spaces for daylight.
  // The transverse bars, the peaked diagonal and the broken red pipe read
  // as infrastructure from both ends of the old entrance ramp.
  function parking(m,t,c,a,b,side,j,lod) {
    const near=lod<2,detail=lod===0,outer=side===t.venue.side;
    const h=c.clearance,deep=outer?5.27:Math.min(5.27,Math.max(1.4,Math.min(a.space,b.space)-8.5));
    const x=-c.thickness,concrete=0xa29783,brown=0x76513b,ash=0x525051,yellow=0xffb324;
    const P=(u,y)=>edge(a,side,u,y),Q=(u,y)=>edge(b,side,u,y);
    const band=(u,y,z,col,mat=M.matte)=>m.quad(P(u,y),Q(u,y),Q(u,z),P(u,z),col,mat);
    const shelf=(u,v,y,col)=>m.quad(P(u,y),P(v,y),Q(v,y),Q(u,y),col,M.matte);
    const pipe=(u,y,r,col,mat=M.metal)=>m.rod(P(u,y),Q(u,y),r,r,col,mat,6,false);
    const spur=j+(side>0?2:0);
    band(x,-3,.64,0x514138,M.matte);
    band(x,.64,1.17,brown);
    band(x,1.17,1.44,concrete);
    band(deep,-3,1.44,ash);
    shelf(x,deep,1.44,0x7d7a6a);
    if(near){
      pipe(x-.07,.82,.078,0x333735);
      pipe(x+.07,1.91,.068,ink);
      pipe(x+.07,2.47,.085,0xc0ad7b);
      m.rod(P(0,1.43),P(0,2.53),.046,.046,ink,M.metal,4);
    }
    for(const u of [h*.34,h*.68,h]) {
      const wasFlooded=u<h*.5;
      shelf(x,deep,u,0x88816f);
      shelf(x,deep,u+.79,concrete);
      band(x,u,u+.79,wasFlooded?0xb7a58d:0x9b9d91);
      band(deep,u,u+.79,ash);
      if(near) {
        band(x-.02,u,u+.14,ash);
        band(x-.021,u+.29,u+.48,wasFlooded?yellow:0x307775,M.paint);
        if(u!==h)pipe(x+.29,u+1.23,.076,ink);
      }
    }
    const steel=outer?0x395456:0x777a6e;
    if(spur%3===0) {
      const foot=P(x+.4,0);
      const pier=m.at(foot[0],foot[1],foot[2],a.yaw);
      pier.box(0,h*.5,0,.92,h+1,.97,concrete,M.matte);
      pier.box(0,.26,0,1.05,3.6,1.15,brown,M.matte);
      pier.box(0,2.95,0,1.04,1.8,1.12,yellow,M.paint);
      if(near)for(const z of pair)for(const y of [2.4,3.17])
        pier.rod([-.48,y-.24,z*.586],[.48,y+.24,z*.586],.132,.132,ink,M.matte,4);
      if(near&&deep>3.1)
        pier.box(-side*(deep+.12),h*.5,0,.62,h+1,.74,steel,M.matte);
    }
    if(!near)return;
    const level=spur%4===0?h*.68+.79:h*.34+.79;
    if(spur%3===1&&deep>4.9) {
      const fleet=[0xf1dfba,0xb3412d,0xced8cf,0x276d83,0x6a4846,0xc58a1f];
      const p=smooth(P(2.42,level),Q(2.42,level),.5);
      const chassis=m.at(...p,a.yaw-side*Math.PI*.5+.074*Math.sin(spur));
      car(chassis,fleet[Math.floor(spur/3)%fleet.length],detail);
    }else if(spur%5===1) {
      const y=h*.35;
      band(deep*.85,1.44,y,0x253641);
      band(deep*.85,y+.74,h,steel);
      if(detail)for(let k=0;k<6;k++)band(deep*.85-.02,1.56+k*.36,1.59+k*.36,0x5b6d6a);
    }
    if(spur%4===2||spur%4===1) {
      const power=spur%4===1?white:0xbadad9;
      m.rod(P(x+.33,h*.34-.17),Q(x+.33,h*.34-.17),.06,.06,power,M.light,4);
    }
    if(detail) {
      pipe(x-.056,h*.68-.29,.112,0xad4932);
      pipe(x-.046,h*.68-.56,.064,0x9a7960);
      if(spur%6===0) {
        m.rod(P(x-.063,h*.68-.27),P(x-.063,h*.68-1.6),.118,.118,brown,M.metal,6,true);
        const p=P(x-.13,h*.34-.7);
        m.at(...p,a.yaw).box(0,0,0,.16,.28,.32,warm,M.light);
      }
    }
  }
  // Facets are sampled at a station shared by adjacent sections. This
  // includes the LOD boundary. The joint at each springing lies outside
  // the rail and the lowest point of a corbel is above the clear box.
  // A fringe of pneumatophores marks the submerged root mat. The high bank
  // is deliberately broken around the buttresses to leave long through views.
  function rootMat(m,t,c,a,b,side,j,lod) {
    const outer=side===t.venue.side;
    function profile(r) {
      const sway=Math.sin(.77*r.s+1.15*side),rise=Math.cos(.36*r.s+side*.61);
      const h=.63+.28*rise+.16*sway;
      const reach=outer?2.45+.8*sway:1.04+.27*sway;
      return [edge(r,side,-.55,-4),edge(r,side,-.47,.05+.08*sway),
        edge(r,side,-.16+.31*sway,h),edge(r,side,reach*.63,h+.16*sway),
        edge(r,side,reach+.05,-2.14)];
    }
    const p=profile(a),q=profile(b);
    const green=mix(0x465323,0x879a3b,.44+.34*Math.sin(.69*a.s+side));
    const tones=[0x302d22,0x5d452e,green,0x36592d];
    for(let i=0;i<4;i++)m.quad(p[i],q[i],q[i+1],p[i+1],tones[i],i===2?M.leaf:M.rock);
    const phase=.46*a.s+2.17*side;
    const bank=smooth(p[2],q[2],.54);
    const bush=m.at(...bank,a.yaw);
    if(outer && Math.sin(phase)>.27) {
      const high=2.16+1.81*Math.abs(Math.sin(.3*phase));
      const lurch=.61+.37*Math.cos(phase);
      const joint=[-side*lurch,high*.7,-.66];
      bush.rod(joint,[-side*1.22,high+.46,.41],.31,.15,0x623620,M.wood,5);
      for(const flip of pair) {
        const elbow=[-.39*side,high*.35,flip*.94];
        bush.rod(joint,elbow,.24,.15,0x845834,M.wood,5);
        bush.rod(elbow,[.22*side,-1.23,1.42*flip],.15,.095,0x482f22,M.wood,5);
      }
      bush.turn([[high-.57,.63,0x234821,-side],[high+.45,1.73,0x4d8439,-side*1.46,.48],
        [high+1.27,.45,0x86a944,-side*1.71,.32]],lod?5:7,M.leaf,false,true);
    }
    if(lod===2)return;
    const trunk=smooth(p[2],q[2],.28);
    // Branchlets run into the mud on both sides of the mat, not across the lane.
    for(let k=0;k<(lod?2:4);k++) {
      const f=(.47+k+.37*Math.sin(k*14+phase))/(lod?2:4);
      const lo=smooth(p[1],q[1],f);
      const spur=smooth(trunk,lo,.52);
      spur[1]+=.31+.55*Math.abs(Math.sin(phase+k));
      lo[1]-=.72;
      m.rod(trunk,spur,.116,.085,0x644529,M.wood,4);
      m.rod(spur,lo,.085,.043,0x4c3019,M.wood,4);
    }
    for(let k=0;k<(lod?5:11);k++) {
      const r=phase+2.4*k,x=-side*(.35+.34*Math.cos(r)),z=1.2*Math.sin(r);
      const y=.42+.47*Math.sin(r*.82);
      bush.tri([x-.087,-.37,z-.056],[x+.087,-.37,z+.056],
        [x-.13*side,y,z+.32*Math.sin(r)],k%2?0xa9ba54:0x729738,M.leaf);
    }
  }

  // Industrial side quay. The gantry runs on these worn rails. A break
  // between freight stacks keeps the cranes legible from the main channel.
  function quay(m,t,c,a,b,side,j,lod) {
    const outer=side===t.venue.side;
    const shelf=outer?4.7:Math.max(.7,Math.min(1.38,Math.min(a.space,b.space)-8.45));
    const p=(u,v)=>edge(a,side,u,v),q=(u,v)=>edge(b,side,u,v);
    function band(u,y,v,z,col,mat=M.matte) {m.quad(p(u,y),q(u,y),q(v,z),p(v,z),col,mat);}
    band(-.55,-4,-.55,.38,0x54443a);
    band(-.55,.38,-.55,1.62,0x8e8980);
    band(-.55,1.62,-.55,1.86,j%2?0x202327:0xf5b025,M.paint);
    band(-.55,1.86,shelf,1.86,0x847d73);
    band(shelf,1.86,shelf,-3,0x534e49);
    for(const x of outer?[.12,3.83]:[.12]){
      band(x-.11,1.86,x-.11,2.1,0x59535a,M.metal);
      band(x-.11,2.1,x+.11,2.1,0xb5b3ab,M.metal);
      band(x+.11,2.1,x+.11,1.86,0x59535a,M.metal);
    }
    if(j%3===0) {
      const u=m.at(...p(-.61,.91),a.yaw);
      u.box(0,0,0,.32,2.85,.56,0x282a2d,M.matte);
      if(!lod)for(const y of pair)
        u.rod([-.21*side,y,0],[-.13*side,y,0],.089,.09,0xb2a19a,M.metal,6,true);
    }
    if(!outer||a.window||b.window)return;
    if(j%5===1) {
      const yard=m.at(...p(5.43,1.86),a.yaw);
      const stack=[0xaa4325,0xa49a80,0x197367,0x3f6793,0xbf8534];
      const count=Math.floor(2.49+1.32*Math.sin(.33*a.s));
      for(let i=0;i<count;i++){
        const hue=stack[(j+i*3)%stack.length];
        const unit=yard.at(0,i*2.52,0);
        unit.box(0,1.26,0,2.35,2.51,7.88,hue,M.paint);
        if(lod===2)continue;
        for(const z of pair) {
          unit.box(0,1.26,z*3.952,2.19,2.33,.06,tint(hue,.78),M.metal);
          for(const x of pair)unit.box(.46*x,1.26,z*4,.09,2.4,.11,0xd1c9b9,M.metal);
        }
        if(!lod)for(let k=-7;k<=7;k++)
          unit.box(side*1.18,1.27,k*.49,.14,2.27,.21,tint(hue,.85),M.paint);
      }
    }
  }

  const geology={
    // core, air pockets, cap, vein, underside rise, outer profile, material
    tube: [0x4088ba,0x68bbd4,0xd7f6fc,0xd0ffff,3.8,1.42,M.ice],
    station: [0x376d9a,0x97c6eb,0xe3f4fd,0xc3ebee,1.85,1.93,M.ice],
    snow: [0x467c9c,0x98b9d1,0xf5fcff,0xd4eafa,2.4,1.14,M.snow],
    lava: [0x292537,0x443746,0x302935,0xff682f,5.25,1.72,M.rock],
    vault: [0x38222b,0x513638,0x33262b,0xfca122,2.67,1.28,M.rock],
    crust: [0x393e4b,0x47535d,0x494652,0xff4c20,1.74,2.07,M.rock],
    grotto: [0x203345,0x445667,0x949399,0x94eed2,5.1,1.15,M.rock],
    ledge: [0x302c40,0x654855,0xb99776,0xe59a57,2.8,1.87,M.rock],
    cavern: [0x253445,0x4a5567,0x645f75,0x74d9dc,4.52,1.55,M.rock],
    paw: [0x314441,0x4a7662,0x95b5a4,0x78e4b6,2.75,1.29,M.rock],
  };
  function section(c,r,side,g) {
    const [, , , ,rise,spread]=g,h=c.clearance;
    const P=(x,y)=>edge(r,side,x,y);
    const wave=Math.sin(r.s*.278+side*2.7),burst=Math.sin(r.s*1.17+side*.62);
    const lean=wave*spread;
    const foot=h*(.213+.11*burst);
    const shoulder=h*(.66+.065*Math.sin(r.s*.303+side));
    const key=h+rise+.63+.5*Math.sin(.48*r.s);
    const crown=key+1.6+.77*Math.cos(.27*r.s);
    const crest=h+rise+1.77+1.22*wave+.55*burst;
    const p0=P(-.55,-4),p1=P(-.55,.47*wave+.62);
    const p2=P(.03+.54*burst,foot),p3=P(.02+.49*wave,shoulder);
    const p4=P(-.55,h+.14);
    const p5=P(-.32*r.sill,h+rise*(.42+.2*burst)+.24);
    const p6=P(-.66*r.sill,h+rise*(.86+.12*wave)+.23);
    const p7=P(-r.sill,key);
    const p8=P(-r.sill,crown),p9=P(-r.sill*.63,crest+.4*burst);
    const p10=P(.55+.35*wave,crest),p11=P(2.81+lean,shoulder),p12=P(1.69,-4);
    return [p0,p1,p2,p3,p4,p5,p6,p7,p8,p9,p10,p11,p12];
  }
  function stratum(m,t,c,a,b,side,j,lod,g) {
    const [foot,wall,cap,vein,,,base]=g;
    const frozen=base!==M.rock, hot=c.style==="basalt";
    const mat=hot?M.crust:frozen?M.blueIce:base;
    const near=lod<2,detail=!lod;
    const P=section(c,a,side,g),Q=section(c,b,side,g);
    const roof=a.core&&b.core&&a.s>=c.first&&b.s<=c.last;
    const index=side<0?j:j-1;
    const phase=.5+.5*Math.sin(index*1.01+side*2.45),batch=index+(side<0?3:0);
    function facet(i,col,material=mat) {
      const n=i+1,shift=(j*.69+side*2.4)*2;
      if(!near) {
        m.quad(P[i],Q[i],Q[n],P[n],col,material);
        return;
      }
      const gain=Math.sin(shift+i*2.29)*.175;
      const shade=tint(col,1+gain+.111*Math.sin(shift*.3));
      m.tri(P[i],Q[i],Q[n],shade,material);
      m.tri(P[i],Q[n],P[n],tint(col,.96-gain*.46),material);
    }
    facet(0,tint(foot,.65));
    facet(1,foot);
    facet(2,wall);
    facet(3,mix(wall,cap,.3));
    if(roof){
      facet(4,frozen?mix(foot,wall,.56):foot);
      facet(5,mix(wall,foot,.39));
      facet(6,tint(wall,frozen?1.14:.86));
      facet(8,cap,frozen?M.snow:mat);
      facet(9,cap,frozen?M.snow:mat);
    }else{
      m.quad(P[4],Q[4],Q[10],P[10],cap,mat);
    }
    facet(10,wall);
    facet(11,foot);
    // Terminate a cut face at a reveal instead of leaving thin walls
    // and a torn edge of the roof visible from the common waterway.
    const filled=k=>k>=0&&k<c.rows.length-1&&c.rows[k].fraction>=c.from&&c.rows[k+1].fraction<=c.to&&
      !c.rows[k].window&&!c.rows[k+1].window;
    const covered=k=>filled(k)&&c.rows[k].core&&c.rows[k+1].core&&c.rows[k].s>=c.first&&c.rows[k+1].s<=c.last;
    for(const [v,k] of [[P,j-2],[Q,j]]) {
      if(!filled(k)||side!==t.venue.side&&!(c.rows[k].core&&c.rows[k+1].core)){
        for(let l=0;l<=3;l++)m.tri(v[11],v[l],v[l+1],l===1?foot:wall,mat);
        m.tri(v[11],v[4],v[10],wall,mat);
        m.tri(v[11],v[0],v[12],foot,mat);
      }
      if(roof&&!covered(k)) {
        m.quad(v[4],v[5],v[9],v[10],cap,mat);
        m.tri(v[5],v[6],v[9],mix(wall,cap,.55),mat);
        m.quad(v[6],v[7],v[8],v[9],cap,mat);
      }
    }
    if(!near)return;
    if(frozen) {
      // Air inclusions collect in the compressed blue ice near the base.
      if(detail&&batch%3===0) {
        for(let i=0;i<5;i++){
          const r=.052+.044*Math.sin(i+3*phase);
          const p=smooth(P[1],Q[2],.24+i*.133);
          const v=m.at(p[0]-side*a.rx*r,p[1],p[2]-side*a.rz*r);
          v.turn([[-r,.016,foot],[0,r,cap],[r,.014,vein]],5,M.glass,true);
        }
      }
    }
    if(roof&&phase>.77) {
      const col=hot?vein:frozen?0xddfbff:0x8e929e,mat=hot?M.lava:M.ice;
      const seam=smooth(P[5],Q[6],.33);
      m.rod(P[5],seam,.035,.092,col,mat,4);
      m.rod(seam,P[6],.092,.023,col,mat,4);
      if(detail)m.rod(seam,smooth(P[5],Q[6],.8),.065,.01,col,mat,3);
    }
    if(roof&&detail&&batch%4!==1) {
      const rad=.09+.16*phase;
      const p=smooth(P[6],Q[6],.33);
      const tip=a.y+c.clearance+.22+phase*.97;
      if(p[1]>tip+.23)m.rod([p[0],p[1]+.64,p[2]],[p[0]+.31*side,tip,p[2]],
        rad*2,.011,hot?foot:mix(cap,wall,.39),mat,5,true);
    }
    // Sparse physical splits remain visible on the software renderer.
    if(hot&&phase>.68){
      const p=smooth(P[2],P[3],.65);
      const mid=smooth(P[2],Q[3],.32);
      m.rod(p,mid,.013,.067,0xf7701f,M.lava,4);
      m.rod(mid,P[2],.067,.029,0xde4118,M.lava,4);
    }
    if(!hot||batch%4!==0)return;
    const contact=smooth(P[1],Q[1],.32);
    const ledge=m.at(contact[0]-side*a.rx*.19,contact[1],contact[2]-side*a.rz*.19,a.yaw);
    ledge.turn([[-2.2,.88,foot,0,0,1.3],[.68,.7,wall,.09*side,0,1.1],
      [.79,.61,vein,0,.12,1.26],[1,.64,foot,0,.1,1.32],[1.2+phase*2,.52,wall,0,.16,1.13]],6,M.rock,false);
    if(detail)ledge.rod([0,.71,0],[0,.86,0],.72,.69,vein,M.lava,6);
  }
  return {parking,stratum,geology,rootMat,quay};

})();
