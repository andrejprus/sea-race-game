(() => {
  "use strict";

  const X = SeaRace.sceneryKit.exhibits, define = X.library("fleet");
  const { TAU, M, C, mix, tint, both, moving, line, arc, oval, person, windows, cargo, pennant, truss, car } = X;
  const { sin, cos, atan2, PI, hypot } = Math;

  // Frame +Z is the bow. Gunwale cross sections narrow both above and below
  // the chine, keeping the visible draft independent of the beam and length.
  function hull(m, lod, length, beam, freeboard, draft, paint, pointed = true) {
    const outline = pointed
      ? [[-.72,-1],[.72,-1],[1,-.72],[1,.38],[.77,.71],[.19,.982],[.015,1],[-.19,.982],[-.77,.71],[-1,.38],[-1,-.72]]
      : [[-.87,-1],[.87,-1],[1,-.83],[1,.86],[.78,1],[-.78,1],[-1,.86],[-1,-.83]];
    const rings = [[-draft,.59,.84,0x542a2f],[Math.min(.03,freeboard*.065),.86,.968,tint(paint,.66)]];
    if (lod < 2) rings.push([freeboard*.12,.91,.975,C.cream],[freeboard*.18,.93,.983,paint]);
    rings.push([freeboard*.9,1,1,paint],[freeboard,.98,1,C.white]);
    const sections = rings.map(([h,w,l,c])=>outline.map(([u,v])=>
      [u*w*beam*.5,h+(pointed?.08*Math.max(h,0)*v*v:0),v*l*length*.5,c]));
    m.skin(sections,M.paint,false);
    m.cap(sections[0],[0,-draft,0,0x452a28],M.metal,true);
    m.cap(sections.at(-1),[0,freeboard,0,tint(paint,.78)],M.metal);
    const deck = m.at(0,freeboard,0);
    if (!lod && beam > 3) for (const sign of both) {
      for (let i=-3; i<=3; i++) {
        const z=length*i*.052;
        deck.rod([beam*.45*sign,-freeboard*.39,z],[beam*.488*sign,-freeboard*.39,z],
          .144,.134,C.navy,M.glass,7,true);
      }
      deck.box(sign*beam*.38,.1,-length*.37,.3,.19,.68,C.iron,M.metal);
    }
    return deck;
  }

  function cabin(m, lod, w, h, d, wall = C.white, glass = C.glass) {
    m.box(0,h*.31,0,w,h*.62,d,wall,M.paint);
    m.box(0,h*.773,d*.021,w*1.016,h*.33,d*1.06,glass,M.glass);
    m.box(0,h*.954,d*.02,w*1.075,h*.115,d*1.12,wall,M.paint);
    if (!lod) for (const s of both) {
      const n = Math.ceil(d/1.94);
      for (let i=0;i<=n;i++) m.box(s*w*.507,h*.771,d*(i/n-.48),.095,h*.38,.108,wall,M.metal);
      for (let i=-2;i<=2;i++) m.box(i*w*.218,h*.77,d*(s*.533+.02),.098,h*.336,.093,wall,M.metal);
    }
    return m.at(0,h,0);
  }

  function mast(m, lod, h, paint=C.cream, radar = true) {
    m.rod([0,0,0],[0,h,0],h*.039,h*.012,paint,M.metal,6,true);
    m.box(0,h*.68,0,h*.49,h*.045,.13,paint,M.metal);
    if (radar) oval(m,0,h*.87,0,h*.119,h*.11,h*.119,C.white,M.paint,lod?5:8);
    if (!lod) {
      line(m,[[-h*.235,h*.68,0],[0,h*.23,0],[h*.235,h*.68,0]],.045,paint);
      m.box(0,h+.053,0,.151,.127,.134,C.red,M.light);
      pennant(m.at(0,.52*h,0),C.red,h*.104);
    }
  }

  function wakeRibbon(m, length, beam, lod) {
    const count = lod === 0 ? 8 : 4;
    for (const side of both) {
      function wave(i, outer) {
        const t = i/count;
        return [side*(beam*(.265+t*.7)+outer*(.12+.27*sin(t*PI))),.095+.056*sin(t*7),-length*(.47+.35*t)];
      }
      for(let i=0;i<count;i++) m.quad(wave(i,0),wave(i,1),wave(i+1,1),wave(i+1,0),
        mix(0xdafff9,0x4a959d,i/count),M.falls);
    }
  }

  // A complete trailing orbit has no hidden jump. The yaw is the tangent of
  // the ellipse and the heel uses lateral acceleration, not an arbitrary sine.
  function cruising(speed, rx, rz, phase) {
    const omega = speed / Math.sqrt(rx * rz);
    return t => {
      const a = omega*t+phase, c = cos(a), s = sin(a);
      const yaw = atan2(rx*c,-rz*s);
      const acc = rx*rz*omega*omega/hypot(rx*c,rz*s);
      return [rx*s,0,rz*c,yaw,-.012,Math.min(.166,acc/66)];
    };
  }

  function cruise(m, ctx, spec, speed, rx, rz, foam = true) {
    const { world, phase, lod } = ctx;
    const path = cruising(speed,rx,rz,phase);
    const boat = moving(world,m,path,spec);
    if (foam && lod !== 2) wakeRibbon(moving(world,m,path,{foam:true}),spec.length,spec.beam,lod);
    return boat;
  }

  // Pairs of bollards on the pier keep the hull clear. Line slack constrains
  // fore-and-aft travel and yaw at the cleats, even on a long passenger deck.
  function berthPath(span,slack,phase) {
    return t=>[slack*.4*sin(t*.58+phase),0,slack*cos(t*.71+phase),slack*.56*sin(.33*t+phase)/span];
  }
  function moor(m, ctx, spec, dock=true) {
    const { length, beam } = spec;
    const { lod, phase, world } = ctx;
    const span = length*.335, slack = Math.min(.25,beam*.031), pier = beam*.5+1.45;
    const berth = m.at(0,0,0,PI*.5);
    const ship = moving(world,berth,berthPath(span,slack,phase),spec);
    if (!dock) return ship;
    berth.box(pier,.78,0,1.44,.36,span*2+.95,C.plank,M.wood);
    for (const sign of both) {
      const z=span*sign;
      berth.rod([pier,-3.3,z],[pier,1.4,z],.18,.16,C.iron,M.metal,6,true);
      if (lod===2) continue;
      const lead=[.46*beam, spec.freeboard+.14,z];
      ship.box(...lead,.15,.25,.255,C.orange,M.metal);
      X.rig(world,ship,lead,berth,[pier,1.24,z],.049,C.cream);
      if (!lod) {
        const fender = berth.at(pier-.789,.53,z*.7,PI*.5);
        arc(fender,.42,.49,.108,C.dark,10);
      }
    }
    return ship;
  }

  function vessel(id, length, beam, freeboard, draft, height, paint, detail, options = {}) {
    const { speed, rx, rz, pointed=true, dock=true, radius } = options;
    const spec = {length,beam,freeboard,draft};
    const limit = radius ?? Math.ceil(speed ? Math.max(rx,rz)+hypot(length*.88,beam)+1
      : hypot(length*.52,beam*.5+2.35)+.5);
    define(id,"water",limit,height,speed ? "cruise" : "moored",(m,ctx)=>{
      const body = speed ? cruise(m,ctx,spec,speed,rx,rz) : moor(m,ctx,spec,dock);
      const deck = hull(body,ctx.lod,length,beam,freeboard,draft,paint,pointed);
      detail(deck,ctx,body);
    },{ draft, length, beam });
    if (speed && !["gondola","flat-bottom-boat","sailing-yacht","tourist-submersible"].includes(id)) {
      X.voice(id,id==="hovercraft"?"propeller":"diesel",148+length*2,phase=>cruising(speed,rx,rz,phase));
    }
  }

  // Pilot fleet. Scenery motion remains entirely inside the occupied pocket.
  vessel("oil-tanker",62,11.4,3.8,3.6,18,C.brick,(m,{lod})=>{
    const wheelhouse = cabin(m.at(0,0,-20),lod,8.85,7.36,8.1);
    mast(wheelhouse.at(0,0,1.7),lod,5.3);
    for(const s of both) {
      const stack = m.at(s*2.7,0,-25);
      stack.turn([[0,1.18,C.navy],[6.3,1.17,C.navy],[6.57,1.15,C.orange],[8.29,1.07,C.orange],
        [8.52,1.06,C.iron]],lod?6:9,M.metal);
      for (const x of lod===2 ? [2.4] : [1.73,3.24]) {
        line(m,[[s*x,.32,-15],[s*x,1.27,-14],[s*x,1.27,19],[s*x,.31,20]],.33,s<0?C.gold:C.steel,M.metal,6);
      }
      for(let i=-1;i<=1;i++) {
        const z=i*11+3;
        m.rod([s*2.56,.16,z],[s*2.56,.83,z],1.7,1.58,0x773837,M.metal,7,true);
        m.rod([s*2.56,.78,z],[s*2.56,1.72,z],.35,.35,C.orange,M.metal,6,true);
        if (!lod) {
          arc(m.at(s*2.56,1.73,z),.51,.51,.055,C.red,9,0,TAU,M.metal,true);
          line(m,[[s*3.96,.29,z],[s*3.96,2.38,z],[s*.31,2.38,z],[s*.31,.1,z]],.11,C.steel);
        }
      }
    }
    m.box(0,2.33,2,.97,.175,38.5,C.cream,M.metal);
    for (const z of [-14,-8,0,8,16]) m.box(0,1.13,z,.44,2.31,.45,C.rust,M.metal);
    m.rod([0,.31,23],[0,6.52,23],.15,.12,C.white,M.metal);
  });

  vessel("tug",13,5.2,1.3,1.6,8.6,C.blue,(m,{lod})=>{
    mast(cabin(m.at(0,0,.82),lod,3.64,3.54,4.2,C.cream),lod,2.92);
    for (const s of both) {
      m.rod([s*1.165,0,-2.62],[s*1.165,4.19,-2.89],.427,.42,C.red,M.metal,6,true);
      for (let i=-2; i<=2; i++) {
        const r = m.at(s*2.5,-.51,i*1.73,PI*.5);
        arc(r,.66,.68,.191,C.dark,lod?6:10);
        if (!lod) line(r,[[-.48,.5,0],[0,.8,.085],[.48,.5,0]],.048,C.gold);
      }
    }
    m.box(0,.57,-4.73,2.28,1.22,.84,C.iron,M.metal);
  },{speed:3.4,rx:11,rz:8.5,pointed:false});

  vessel("barge",25,7.4,1.36,1.4,4.9,C.rust,(m,{lod})=>{
    for(const s of both) m.box(s*3.33,.79,0,.43,1.61,19.65,C.iron,M.metal);
    for (let i = -2; i <= 2; i++) {
      const z = i * 3.65;
      m.turn([[.09,3.02,0x443936,0,z,.786],[1.77,2.67,0x6a5850,0,z,.777],
        [2.42+.4*cos(i*3),.82,C.concrete,.37*sin(i),z,.73]],lod?6:9,M.rock,false);
    }
    cabin(m.at(0,0,-10.51),lod,3.16,2.53,2.13,C.orange);
  },{speed:2.08,rx:16,rz:13,pointed:false});

  vessel("airboat",6.12,2.69,.49,.21,4.3,C.pine,(m,{world,lod})=>{
    m.box(0,.18,0,1.03,.37,1.11,C.plank,M.wood);
    m.box(0,.75,-.4,1.03,.97,.16,C.blue,M.fabric);
    m.box(0,.52,.76,.98,.92,.35,C.iron,M.metal);
    person(m,lod,C.gold,{crouch:.4,lean:.19,hands:[[-.21,1,.65],[.21,1,.65]],cap:C.red});
    const hub=m.at(0,1.48,-1.917);
    for(const sign of both) {
      arc(hub.at(0,0,sign*.314),1.42,1.42,.061,C.iron,lod?9:17);
      line(hub,[[sign*.87,-1.45,.1],[0,0,0],[sign*1.15,-1.45,-.04]],.076,C.steel);
    }
    const rails = lod===0 ? 14 : 7;
    for(let i=0;i<rails;i++) {
      const x=1.42*cos(TAU*i/rails), y=1.42*sin(TAU*i/rails);
      line(hub,[[x,y,.32],[x,y,-.32],[0,0,-.32]],.036,C.steel);
    }
    hub.rod([0,0,.43],[0,0,-.43],.216,.196,C.red,M.metal,7,true);
    const prop = moving(world,hub,t=>[0,0,0,0,0,t*8.46]);
    for(const s of both) prop.rod([0,0,0],[1.25*s,0,0],.15,.079,C.plank,M.wood,5);
  },{pointed:false,dock:false});

  X.voice("airboat","propeller",142,phase=>{
    const route=berthPath(6.12*.335,2.69*.031,phase);
    return t=>{
      const [x,y,z,a]=route(t);
      return [z-1.917*cos(a),y+.49+1.48,-x+1.917*sin(a)];
    };
  });

  Object.assign(X,{hull,cabin,mast,vessel,cruise,moor,wakeRibbon});

  // A glass observation pod, with an open protection frame around the
  // propeller. Side ballast tanks are mechanically connected by the spine.
  vessel("tourist-submersible",8.13,3.12,.41,1.25,4.3,C.gold,(d,{lod},m)=>{
    oval(m,0,.7,0,1.38,1.46,3.15,C.gold,M.paint,lod?7:11);
    for(const sign of both) {
      m.rod([sign*1.32,-.17,-2.51],[sign*1.32,-.17,2.42],.42,.51,C.gold,M.metal,7,true);
      for(let i=-1;i<=1;i++) {
        const f=m.at(sign*1.09,.92,i*1.37,sign*PI*.5);
        f.rod([0,0,-.19],[0,0,.275],.52,.464,C.iron,M.metal,lod?6:10,true);
        f.rod([0,0,.281],[0,0,.35],.378,.354,C.aqua,M.glass,lod?6:10,true);
      }
    }
    oval(m,0,1.128,2.17,.774,.72,1.04,C.glass,M.glass,lod?7:10);
    m.turn([[1.74,.64,C.navy],[2.12,.61,C.steel],[2.38,.46,C.gold]],lod?7:11,M.metal);
    line(m,[[0,2.25,0],[0,3.41,0],[0,3.41,.54]],.124,C.iron);
    arc(m.at(0,.63,-3.32),.86,.86,.137,C.iron,[14,10,7][lod]);
  },{speed:1.75,rx:9.6,rz:7.7});

  function pontoon(id,w,d,h,build,color = 0xbbbfa6) {
    const spec={length:d,beam:w,draft:1.05};
    define(id,"water",Math.ceil(hypot(w*.5,d*.5)+1.55),h,"moored",(m,c)=>{
      const {phase}=c;
      const barge=moving(c.world,m,t=>[.17*sin(t*.71+phase),0,.136*cos(t*.57),.007*cos(t*.34)],spec);
      barge.box(0,-.29,0,w,1.48,d,C.iron,M.metal);
      barge.box(0,.55,0,w+.09,.28,d+.09,color,M.wood);
      for(const sign of both) for(let i=0;i<=(c.lod===2 ? 2 : 5);i++){
        const f=barge.at(w*(i/(c.lod===2 ? 2 : 5)-.5)*.88,.18,sign*(d*.5+.09));
        f.rod([0,-.61,0],[0,.39,0],.197,.208,C.blue,M.paint,c.lod?5:7,true);
      }
      build(barge.at(0,.69,0),c);
    },spec);
  }

  pontoon("floating-hotel",23.4,11.31,14.4,(m,{lod})=>{
    for(let i=0;i<3;i++) {
      const d=m.at(0,3.43*i,-.44*i);
      d.box(0,1.58,0,19.92-3.74*i,3.21,8.16-i*.43,C.cream,M.paint);
      d.box(0,3.24,0,21.16-3.74*i,.4,9.86-i*.43,C.white,M.paint);
      for (const sign of both) {
        const wall=d.at(0,0,sign*(4.09-i*.215),sign<0?PI:0);
        windows(wall,19.65-3.74*i,3.24,8-i*2,1,C.glass,C.timber,lod);
        if(lod<2) wall.box(0,1.15,.76,19.63-3.74*i,.112,.12,C.plank,M.wood);
      }
    }
    m.turn([[10.31,5.27,C.blue,0,-1,.76],[12.72,.45,0x39a394,0,-1,.75]],lod?7:12,M.paint);
  });
  Object.assign(X,{pontoon});

  vessel("research-vessel",28.6,7.36,2.4,2.52,15.9,C.orange,(m,{lod})=>{
    const f=cabin(m.at(0,0,3.1),lod,6.61,4.34,8.6);
    mast(cabin(f.at(0,0,2.2),lod,6.17,2.21,4.31),lod,5.62);
    oval(f,0,1.4,-1.88,1.42,1.4,1.42,C.white,M.matte,lod?6:9);
    for(const s of both) {
      const x=2.76*s;
      line(m,[[x,.22,-7.41],[x,6.52,-12.1],[0,6.52,-12.1]],.228,C.gold);
      line(m,[[x,.18,-11.91],[x,6.52,-12.1]],.157,C.gold);
    }
    m.rod([0,6.42,-12.1],[0,3.5,-12.1],.062,.056,C.iron,M.metal);
    oval(m,0,2.65,-12.1,.64,.97,.64,C.blue,M.paint,lod?5:8);
    if(lod<2)for(let i=-1;i<=1;i++) {
      const z=-5.4+i*1.41;
      m.rod([-1.23,.69,z],[1.23,.69,z],.57,.57,C.aqua,M.metal,6,true);
      if(!lod) for (const s of both) arc(m.at(s*1.15,.69,z,PI*.5),.67,.67,.092,C.dark,10);
    }
  });

  function table(m,lod,r=.62,shade=false) {
    m.rod([0,.02,0],[0,.8,0],.125,.074,C.iron,M.metal,5,true);
    m.rod([0,.74,0],[0,.83,0],r,r,C.cream,M.wood,lod?6:9,true);
    for(const s of both) {
      m.box(r*1.35*s,.43,0,.49,.11,.44,C.plank,M.wood);
      m.box(r*1.63*s,.68,0,.08,.52,.45,C.timber,M.wood);
      m.rod([r*1.35*s,0,0],[r*1.35*s,.41,0],.091,.081,C.iron,M.metal,4);
    }
    if(shade) {
      m.rod([0,.82,0],[0,2.63,0],.052,.049,C.iron,M.metal,5);
      const n=lod?8:12;
      for(let j=0;j<n;j++) {
        const a=TAU*j/n, b=TAU*(j+1)/n;
        m.tri([0,2.66,0],[1.56*cos(a),2.24,1.56*sin(a)],[1.56*cos(b),2.24,1.56*sin(b)],
          j&1?C.cream:shade,M.fabric);
      }
    }
    if(!lod) for(const s of both)m.rod([s*.31,.83,0],[s*.31,.857,0],.169,.149,C.aqua,M.paint,8,true);
  }

  function canopy(m,w,d,lod,shade) {
    const n=lod===2 ? 4 : 10;
    for(let i=0;i<n;i++) {
      const c=i&1?C.cream:shade, x=w*(i/n-.5), dx=w/n;
      for (const s of both) {
        const z=s*d*.5;
        m.quad([x,.72,0],[x+dx,.72,0],[x+dx,0,z],[x,0,z],c,M.fabric);
        if(!lod) m.quad([x,0,z],[x+dx,0,z],[x+dx,-.31,z],[x,-.31,z],c,M.fabric);
      }
    }
  }

  vessel("gondola",10.88,1.65,.42,.394,2.85,0x151b28,(d,{lod,world})=>{
    for(const s of both) {
      const a=s*5.25;
      line(d,[[0,.03,.69*a],[0,.43,a],[0,.93,a*1.06],[0,1.17,a]],.139,C.dark);
      if(s>0) for(let j=0;j<5;j++) d.box(0,.51+j*.1,a+.28,.068,.035,.28,C.steel,M.metal);
      d.box(0,.16,s*1.43,1.31,.32,.54,C.red,M.fabric);
      d.box(0,.41,s*1.64,1.27,.53,.13,C.gold,M.paint);
      d.rod([s*.53,0,1.67],[s*.59,.97,1.7],.058,.064,C.gold,M.metal,5,true);
    }
    const pilot=d.at(.03,.07,-3.12);
    person(pilot,lod,C.white,{hands:[[-.12,1.37,.28],[.39,1.12,.17]],cap:C.gold});
    const sweep=moving(world,pilot,t=>[0,0,0,.23*sin(t*1.85)]);
    sweep.rod([-.27,1.47,.34],[2.46,-.57,-.47],.054,.064,C.plank,M.wood,5);
    sweep.rod([2.12,-.33,-.37],[2.79,-.79,-.6],.133,.096,C.brick,M.wood,5,true);
    if(!lod) for(let j=-1;j<=1;j++)pilot.box(0,1.11+j*.127,.189,.39,.052,.084,C.blue,M.fabric);
  },{speed:1.75,rx:14,rz:8.6});

  vessel("paddle-steamer",29.52,6.45,1.91,1.46,12.55,C.cream,(m,{world,lod})=>{
    cabin(m.at(0,0,-1),lod,5.59,2.7,17.92,C.white);
    cabin(m.at(0,2.7,-1.1),lod,5.54,2.51,13.21,C.white);
    cabin(m.at(0,5.24,2.94),lod,3.98,2.05,3.85,C.cream);
    for(const s of both) {
      const f=m.at(s*3.94,-.46,-1,s*PI*.5);
      const wheel=moving(world,f,t=>[0,0,0,0,0,s*t*1.26]);
      const n=[14,10,7][lod];
      arc(wheel,2.42,2.42,.126,C.red,n);
      for(let i=0;i<n;i++) {
        const a=TAU*i/n,x=2.39*cos(a),y=2.39*sin(a);
        wheel.rod([0,0,0],[x,y,0],.129,.116,C.red,M.metal,4);
        wheel.box(x,y,0,.38,.38,1.18,C.brick,M.wood);
      }
      arc(f,2.87,2.87,.249,C.cream,n,0,PI);
      m.rod([0,-.46,-1],[s*4.29,-.46,-1],.36,.41,C.gold,M.metal,6,true);
      const stack=m.at(s*1.56,5.25,-2.36);
      stack.turn([[0,.53,C.iron],[3.58,.53,C.dark],[4,.67,C.red],[4.78,.74,C.dark]],lod?6:10,M.metal);
      if(lod<2)for(let j=-4;j<=4;j++)m.box(2.94*s,1.52,2.12*j-.98,.092,2.96,.122,C.brick,M.paint);
    }
  },{speed:3.37,rx:23,rz:17.4});

  pontoon("floating-restaurant",17.1,10.38,6.67,(m,{lod})=>{
    cabin(m.at(0,0,-2.5),lod,14.4,3.35,4.14,C.brick);
    for(const s of both) m.box(7.14*s,1.72,3.3,.16,3.47,.16,C.plank,M.wood);
    canopy(m.at(0,3.32,1.56),15.67,5.59,lod,C.red);
    for(let j=-2;j<=2;j++) table(m.at(3.21*j,0,1.87),lod);
    if(!lod)for(const s of both) oval(m,s*7.09,2.73,3.73,.27,.39,.29,C.lamp,M.light,7);
    m.rod([0,3.24,-3.26],[0,5.49,-3.25],.23,.3,C.iron,M.metal,5,true);
  });

  pontoon("floating-house",12.17,8.36,8.64,(m,{lod})=>{
    for(let i=0;i<2;i++) {
      const f=m.at(0,2.49*i,-.98);
      f.box(0,1.22,0,8.82,2.52,5.57,i?0x73c7b5:0x468d95,M.wood);
      for(const s of both)windows(f.at(s*2.39,0,2.794),3.29,2.5,4,1,C.navy,C.white,lod);
      if(!lod)for(let j=0;j<5;j++) f.box(0,.42*j+.19,2.792,8.826,.055,.04,C.cream,M.wood);
    }
    for (const s of both) {
      m.quad([-4.78,4.93,3.57*s-.94],[4.78,4.93,3.57*s-.94],[4.78,6.91,-.94],[-4.78,6.91,-.94],C.brick,M.rock);
      m.tri([4.41*s,4.92,1.81],[4.41*s,4.92,-3.76],[4.41*s,6.9,-.94],C.cream,M.wood);
      m.box(5.41*s,.48,2.87,.17,.97,.17,C.white,M.paint);
    }
    m.box(0,1.01,2.04,1.31,2.07,.26,C.orange,M.wood);
    m.box(0,1,3.68,11.21,.104,.127,C.white,M.paint);
    for(let i=-4;i<=4;i++)m.box(1.34*i,.49,3.68,.083,.99,.083,C.cream,M.paint);
  });

  pontoon("floating-shop",11,7.2,5.36,(m,{lod})=>{
    m.box(0,1.4,-1.37,8.52,2.86,3.1,C.pine,M.wood);
    m.box(0,1.43,.2,7.93,2.3,.33,C.navy,M.glass);
    m.box(0,.57,1.18,7.82,1.12,1.46,C.plank,M.wood);
    canopy(m.at(0,2.92,-.49),9.14,6.2,lod,C.aqua);
    for(let i=-2;i<=2;i++) {
      const f=m.at(i*1.42,1.11,1.19,i*.19);
      f.box(0,.16,0,1.23,.31,1.07,C.timber,M.wood);
      for(let j=0;j<(lod?2:6);j++) oval(f,.36*cos(j),.33,.29*sin(j),.24,.23,.23,
        [C.lime,C.orange,C.cream,C.gold,C.red][i+2],M.matte,lod?4:6);
    }
  });
  Object.assign(X,{table,canopy});

  vessel("passenger-ferry",37.4,8.51,2.81,2.05,15.43,C.blue,(m,{lod})=>{
    for(let i=0;i<2;i++){
      const d=m.at(0,i*2.91,-2+i*.4);
      d.box(0,1.35,0,7.18,2.76,25.28-i*3,C.cream,M.paint);
      d.box(0,2.78,0,8.02,.29,27.56-i*3,C.white,M.metal);
      for(const s of both) windows(d.at(3.602*s,0,0,s*PI*.5),24.38-i*3,2.76,11-i,1,C.glass,C.steel,lod);
    }
    const roof=cabin(m.at(0,5.82,6.34),lod,7.67,2.77,5.22);
    mast(roof,lod,3.41,C.iron,false);
    for(const s of both) {
      const vent=m.at(s*2.19,5.88,-9.54);
      vent.turn([[0,1.02,C.blue],[2.12,1.06,C.blue],[2.44,1.08,C.red],[3.32,1.07,C.dark]],lod?6:9,M.metal);
      if(lod<2)oval(m,2.83*s,6.11,.21,.83,.68,2.47,C.orange,M.paint,lod?5:8);
    }
  });

  pontoon("floating-solar-plant",25.58,13.61,4.86,(m,{lod})=>{
    for(let i=-3;i<=3;i++) for(let j=-1;j<=1;j++) {
      const f=m.at(3.49*i,0,4.2*j);
      f.quad([-1.63,.43,1.8],[1.63,.43,1.8],[1.63,1.84,-1.81],[-1.63,1.84,-1.81],
        i&1?0x21395e:0x21406d,M.glass);
      f.box(0,.66,0,.23,1.33,.23,C.steel,M.metal);
      if(lod===2)continue;
      for (let k=-1;k<=1;k++) {
        f.rod([1.62*k,.45,1.8],[1.62*k,1.86,-1.81],.024,.025,C.steel,M.metal,4);
        if(!lod)f.rod([-1.61,1.17-.69*k,1.78*k],[1.61,1.17-.69*k,1.78*k],.018,.018,C.ice,M.metal,4);
      }
    }
    mast(m.at(0,0,-1.73),lod,3.71,C.orange,false);
  });

  // Open frames, two independent hull sides and a cut-back gunwale instead
  // of a solid tilted box. X is the keel. The opened bays have no end caps
  // or deck across the breach, even at the most distant detail level.
  function wreck(m,lod,length,beam,kind) {
    const capsized=kind==="capsized", liner=kind==="liner", broken=kind==="broken"||liner;
    const rusting=kind==="rusty"||kind==="sunk", half=kind==="half";
    const alloy=rusting?0x953e26:liner?0xccccb8:0x506677, keel=0x5e302d;
    const count=[22,16,12][lod], freeboard=beam*.43;
    const tilt=half?.261:liner?.154:.087;
    const datum=kind==="sunk"?beam*.33:capsized ? .17:-.35;
    for(const s of both) {
      const pivot=m.at(0,0,broken?s*beam*.28:0,broken?s*.21:0);
      const slice=(u,j,side)=>{
        const grow=1-.81*Math.max(0,(u-.69)/.31)**2;
        const x=s*length*(u*.5+(broken?.06:0)), y=datum+tilt*(broken?1:s)*u*length*.5;
        let z=side*beam*[0,.26,.45,.5][j]*grow;
        let h=freeboard*[-.91,-.77,.16,1][j];
        if(capsized) { z=z*.956-h*.292; h=-h*.956-z*.292; }
        if(rusting&&j===3)h*=.76+.22*cos(u*18.75);
        return [x,y+h,z];
      };
      const n=count/2;
      for(let i=0;i<n;i++) {
        const a=i/n,b=(i+1)/n;
        for(const side of both) {
          const g=(v,j)=>slice(v,j,side);
          for(let j=0;j<3;j++){
            if(j===2&&((broken&&i===0)||(rusting&&a>.09&&a<.44)))continue;
            const paint=j===0?keel:j===1&&liner?C.navy:alloy;
            pivot.quad(g(a,j),g(b,j),g(b,j+1),g(a,j+1),tint(paint,.82+.16*sin(i*3.1)),M.metal);
          }
          if(lod<2||i%2===0) line(pivot,[g(a,0),g(a,1),g(a,2),g(a,3)],beam*.022,
            rusting?0x552f21:C.rust,M.metal);
          if(!lod)line(pivot,[g(a,3),g(b,3)],beam*.018,C.steel);
        }
        if(!capsized&&a>.26&&(!rusting||a>.61))
          pivot.quad(slice(a,3,-1),slice(b,3,-1),slice(b,3,1),slice(a,3,1),0x6d5943,M.wood);
      }
      if(!capsized && !rusting && (s===1 || liner)) {
        const num=liner?3:1;
        for(let j=0;j<num;j++){
          const ox=s*length*((broken?.06:0)+.29-.021*j);
          const base=datum+tilt*(broken?1:s)*length*.29+freeboard+j*2.35;
          const cabin=pivot.at(ox,base-.57,0), wid=length*(.23-.031*j);
          cabin.box(0,1.3,0,wid,2.6,.79*beam,C.cream,M.paint);
          for(const d of both) windows(cabin.at(0,0,d*.397*beam,d===1?0:PI),wid,2.36,8,1,
            C.dark,C.rust,lod);
          if(j===num-1) {
            cabin.rod([0,2.31,0],[-2.13,7.36,0],beam*.16,beam*.138,C.red,M.metal,7,true);
            cabin.rod([-1.9,6.99,0],[-2.27,7.93,0],beam*.14,beam*.14,C.dark,M.metal,7,true);
          }
        }
      } else if(capsized&&s===1) {
        const hub=pivot.at(length*.42,datum+.087*length*.42+beam*.41,-.49);
        hub.rod([-1.4,0,0],[1.21,.42,0],.348,.231,C.iron,M.metal,6,true);
        for(let i=0;i<4;i++) {
          const a=TAU*i/4;
          hub.rod([1,.32,0],[1.11,.34+2.03*cos(a),2.03*sin(a)],.196,.411,C.rust,M.metal,lod?4:6,true);
        }
      } else if(s===1) {
        const f=pivot.at(.34*length,datum+.11*length*.3+freeboard*.66,0);
        line(f,[[0,-.52,0],[-4.32,beam*.79,-.56],[-5.21,beam*.91,.42]],.173,keel);
        line(f,[[-3.72,beam*.68,.24],[3.1,-.28,1.27]],.053,C.plank);
      }
    }
  }

  define("wrecked-liner","water",39.32,24.73,"static",(m,c)=>wreck(m,c.lod,61.34,10.8,"liner"),{draft:5.7});
  define("wreck-half-sunk","water",18.28,18.3,"static",(m,c)=>wreck(m,c.lod,30.23,7.05,"half"),{draft:6.7});
  define("wreck-capsized","water",17.1,10.3,"static",(m,c)=>wreck(m,c.lod,28.49,8.62,"capsized"),{draft:6.6});
  define("wreck-broken","water",21.81,17.41,"static",(m,c)=>wreck(m,c.lod,33.96,6.12,"broken"),{draft:4.7});
  define("wreck-rusty","water",22.13,12.41,"static",(m,c)=>wreck(m,c.lod,38.52,7.84,"rusty"),{draft:4.7});

  vessel("car-ferry",34.31,10.93,1.37,2.17,12.77,0x4589af,(m,{lod})=>{
    for(const s of both) {
      for(let i=-2;i<=2;i++) m.box(s*4.86,2.06,5.75*i,.32,4.23,.29,C.white,M.metal);
      m.box(s*4.98,4.39,0,.24,.71,29.24,C.blue,M.paint);
      m.box(0,.61,s*16.99,8.16,1.23,.33,C.gold,M.metal);
    }
    m.box(0,4.13,0,10.14,.36,28.98,C.cream,M.metal);
    for(let i=0;i< (lod===2 ? 3:6);i++) {
      const x=i&1?1.87:-1.87, z=(Math.floor(i*.5)-1)*6.12;
      car(m.at(x,0,z),Math.max(1,lod),[C.white,C.red,C.gold][i%3]);
      if(lod!==2) car(m.at(-x,4.32,z-1.42),1,i&1?C.red:C.blue);
    }
    const bridge=cabin(m.at(0,4.27,10.21),lod,8.39,3.54,5.32);
    mast(bridge,lod,3.29,C.cream,false);
  },{pointed:false});
  Object.assign(X,{wreck});

  vessel("flat-bottom-boat",7.86,2.31,.53,.215,2.87,C.plank,(d,{lod})=>{
    for(let j=-1;j<=1;j++) d.box(0,.15,j*2.19,2.16,.19,.48,C.timber,M.wood);
    for(const s of both) d.box(s*1.01,.26,0,.15,.4,6.65,C.pine,M.wood);
    person(d.at(-.28,0,-1.12),lod,C.gold,{lean:.17,hands:[[-.61,1.53,.39],[-.73,1.21,.17]]});
    d.rod([-.51,1.92,-.45],[-1.78,-1.22,-2.14],.052,.042,C.timber,M.wood,lod?4:6,true);
    if(lod<2) for(const s of both) d.rod([s*.38,.12,.52],[s*.38,.84,.52],.31,.41,C.sand,M.wood,6,true);
  },{pointed:false,speed:1.55,rx:9.11,rz:6.84});

  pontoon("floating-market",21.54,11.31,5.52,(m,{lod})=>{
    for(let j=-1;j<=1;j++) {
      const f=m.at(j*6.86,0,1.17*cos(j*3),j*-.15);
      canopy(f.at(0,3.21,0),6.34,6.97,lod,[C.gold,C.blue,C.red][j+1]);
      for(const s of both)for(const v of both)f.box(s*2.67,1.69,v*2.91,.132,3.51,.131,C.plank,M.wood);
      f.box(0,.59,1.31,5.31,1.14,1.44,C.timber,M.wood);
      for(let k=-2;k<=2;k++) {
        const col=[C.red,C.lime,C.sand,C.gold,C.orange][k+2];
        f.rod([k*.94,1.17,1.31],[k*.94,1.62,1.31],.34,.46,C.plank,M.wood,lod?5:7,true);
        oval(f,k*.94,1.65,1.31,.419,.27,.39,col,M.matte,lod?4:6);
      }
      if(lod<2)person(f.at(-.43,0,.16),lod,C.cream,{cap:C.red});
    }
  });

  function helipad(m,lod,r) {
    m.rod([0,-.14,0],[0,.04,0],r,r,0x34605c,M.paint,lod?9:16,true);
    arc(m.at(0,.067,0),r*.81,r*.81,.095,C.cream,lod?9:16,0,TAU,M.paint,true);
    for(const s of both)m.box(s*r*.239,.082,0,r*.135,.065,r*.87,C.gold,M.paint);
    m.box(0,.084,0,r*.58,.07,r*.14,C.gold,M.paint);
  }

  function radar(m,lod,world,h) {
    for(const s of both) line(m,[[s*1.41,0,0],[s*.41,h,0],[-s*1.41,0,0]],.159,C.steel);
    m.box(0,h,0,2.38,.26,1.52,C.iron,M.metal);
    const dish=moving(world,m,t=>[0,h+.25,0,t*1.24]);
    dish.rod([0,0,0],[0,1.18,0],.17,.169,C.iron,M.metal,6,true);
    dish.box(0,1.18,0,4.76,.81,.41,C.white,M.metal);
    if(!lod) for(let j=-5;j<=5;j++) dish.box(j*.406,1.18,.24,.055,.83,.08,C.iron,M.metal);
  }

  // Distinct silhouettes: through-deck carrier, double island cruiser,
  // inward-sloping superstructure, fast cutter and a well deck with ramp.
  vessel("aircraft-carrier",65.54,12.58,4.42,3.8,20.36,0x536e79,(m,{world,lod})=>{
    const deck=m.at(0,1.37,0);
    deck.box(-2.41,-.49,0,13.43,1,65.82,C.steel,M.metal);
    deck.box(6.51,-.49,6.27,4.4,1,53.27,C.steel,M.metal);
    deck.box(6.51,-.49,-30.67,4.4,1,4.34,C.steel,M.metal);
    for(const s of both) deck.box(-4.83+s*3.48,.06,0,.218,.088,63.91,C.cream,M.paint);
    const lift=moving(world,deck,t=>[6.51,-1.23*(.5+.5*cos(.427*t)), -24.44]);
    lift.box(0,-.15,0,4.37,.37,8.19,C.gold,M.metal);
    X.jet(lift.at(0,.67,0),lod,.82,true);
    const tower=cabin(deck.at(5.58,0,-1.21),lod,4.93,6.52,10.64,C.iron);
    radar(tower,lod,world,5.48);
    mast(tower.at(0,0,3.24),lod,5.84,C.steel);
    for(let i=0;i<3;i++)X.jet(deck.at(4.22,.71,9.33+i*8.15,-.38),lod,.86,true);
    for(let j=-4;j<=4;j++) deck.box(-4.83,.078,6.25*j,.221,.084,3.44,C.white,M.paint);
    if(!lod) for(let i=0;i<7;i++)deck.box(-7.47+i*.88,.06,-29.53,.39,.09,3.52,C.cream,M.paint);
  },{radius:35.94});

  vessel("cruiser",48.6,8.46,3.34,2.66,20.68,0x728697,(m,{lod,world})=>{
    helipad(m.at(0,.31,-17.91),lod,3.84);
    const bridge=cabin(m.at(0,0,5.32),lod,6.53,6.2,9.46,C.steel);
    radar(bridge,lod,world,7.77);
    const aft=cabin(m.at(0,0,-8),lod,6.1,4.27,6.93,0x637886);
    mast(aft,lod,8.74,C.iron);
    for(const s of both) {
      m.rod([s*1.47,.22,-2],[s*1.47,6.72,-3.69],1.03,.86,C.iron,M.metal,lod?6:9,true);
      if(!lod) oval(m,s*2.85,5.27,6.66,.81,.81,.81,C.white,M.matte,7);
    }
    m.rod([0,0,15],[0,1.26,15],2.08,1.51,C.steel,M.metal,7,true);
    oval(m,0,2.04,15,1.38,1.31,1.38,C.white,M.matte,[9,7,5][lod]);
  });

  vessel("destroyer",44.52,7.88,2.82,2.46,18.75,0x394857,(m,{lod})=>{
    const edge=[[-1,-1],[1,-1],[1,.73],[.72,1],[-.72,1],[-1,.73]];
    const rings=[[0,3.52,10.09,C.steel],[5.28,2.88,7.68,C.iron],[5.98,2.91,7.46,C.glass],
      [6.91,2.73,7.14,C.steel],[12.32,.81,2.03,C.steel]];
    m.skin(rings.map(([h,w,l,c])=>edge.map(([x,z])=>[x*w,h,z*l+h*.34,c])),M.metal,false);
    m.box(0,12.35,4.11,1.63,.37,4.13,C.dark,M.metal);
    m.rod([0,12.39,4],[0,15.26,4],.138,.061,C.iron,M.metal,5,true);
    helipad(m.at(0,.19,-15.08),lod,3.34);
    for(const s of both) {
      m.box(s*2.38,7.01,4.69,.2,1.61,2.73,C.iron,M.metal);
      if(lod<2)for(let i=-1;i<=1;i++) m.box(s*3.25,2.25,i*2,.09,.62,1.59,C.dark,M.glass);
    }
    if(!lod) mast(m.at(0,.16,17.92),lod,3.14,C.iron,false);
  },{dock:false});

  vessel("patrol-ship",19.1,4.53,1.51,1.18,9.68,C.white,(m,{lod})=>{
    const tower=cabin(m.at(0,0,.41),lod,3.72,2.78,5.92);
    mast(tower,lod,4.61,C.iron,false);
    m.box(0,2.96,2.06,1.13,.314,.33,C.blue,M.light);
    for(const s of both) {
      const x=2.28*s;
      m.quad([x,-1.19,.67],[x,-1.19,2.19],[x,0,3.17],[x,0,1.67],0x207e9d,M.paint);
      m.rod([s*1.17,.44,-7.12],[s*1.17,.44,-3.65],.388,.34,C.red,M.paint,lod?5:7,true);
    }
  },{speed:4.71,rx:22.45,rz:14.66});

  vessel("landing-ship",35.37,9.41,1.94,1.72,11.91,C.steel,(m,{lod,world})=>{
    const bridge=cabin(m.at(0,0,-12.07),lod,7.93,4.43,5.42,C.iron);
    mast(bridge,lod,4.61,C.iron,false);
    for(const s of both) {
      m.box(s*4.14,.79,2,.81,1.97,27.87,0x607a77,M.metal);
      car(m.at(s*1.89,0,-2.36),lod,C.pine,"truck");
      if(!lod) m.box(s*3.63,.032,5,.31,.078,20.64,C.cream,M.paint);
    }
    const ramp=moving(world,m,t=>[0,.134,17.28,0,-.78+.78*cos(t*.32)]);
    ramp.box(0,0,3.2,7.37,.31,6.44,C.iron,M.metal);
    for(const s of both) ramp.box(3.43*s,.19,3.13,.26,.12,6.33,C.gold,M.paint);
    if(lod<2)for(let j=0;j<9;j++)ramp.box(0,.19,.72*j,6.45,.06,.12,C.steel,M.metal);
  },{pointed:false,radius:25.48});

  define("giant-submarine","water",29.86,12.88,"dive",(m,{world,lod})=>{
    const f=moving(world,m,t=>[0,-.56-3.84*(.5+.5*cos(t*.257))**3,.71*sin(t*.17),0,.054*cos(t*.35)],
      {length:54,beam:7.74,draft:4.35});
    oval(f,0,0,0,3.92,3.88,26.24,0x223342,M.metal,[15,10,7][lod]);
    f.box(0,5.42,4.17,2.16,4.74,7.33,C.iron,M.metal);
    f.box(0,7.74,4.17,2.31,.27,7.52,C.dark,M.metal);
    f.box(0,5.94,4.91,11.34,.38,1.86,C.dark,M.metal);
    for(const s of both) {
      f.rod([s*.72,7.85,5.11],[s*.72,10.45+s*.56,5.11],.155,.146,C.iron,M.metal,5);
      f.box(s*.72,10.45+s*.56,5.39,.31,.32,.72,C.steel,M.metal);
      f.quad([0,0,-24.4],[0,0,-18],[0,s*6.37,-22],[0,s*6.53,-25.13],C.iron,M.metal);
      f.box(4.22*s,0,-21.3,5.27,.35,1.91,C.iron,M.metal);
    }
    f.rod([0,0,-21],[0,0,-27],.98,.49,C.dark,M.metal,6,true);
    const prop=moving(world,f,t=>[0,0,-26.91,0,0,3.6*t]);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      prop.rod([0,0,0],[2.49*cos(a),2.49*sin(a),.28],.47,.33,0x967447,M.metal,lod?4:6,true);
    }
    if(!lod)for(let j=-3;j<=3;j++)f.box(0,3.76,-1.74+j*1.86,1.31,.12,.87,C.rust,M.paint);
  },{draft:9.55,length:54,beam:7.74});

  vessel("rescue-ship",24.84,6.91,1.77,1.48,12.6,0xe55726,(m,{lod})=>{
    const roof=cabin(m.at(0,0,.57),lod,5.48,4.42,8.41,C.cream);
    mast(roof,lod,5.23,C.blue);
    for(const s of both) {
      line(m,[[2.71*s,.42,-5.18],[2.71*s,4.22,-8.11],[0,4.22,-8.11]],.19,C.gold);
      const lifebelt=m.at(2.83*s,2.21,2.74,s*PI*.5);
      arc(lifebelt,.77,.77,.19,C.orange,lod?7:13);
      if(lod<2)for(const d of both)lifebelt.box(.77*d,0,0,.43,.33,.41,C.cream,M.paint);
    }
    hull(m.at(0,.81,-7.69),lod,5.73,2.97,.5,.5,C.gold);
  });

  vessel("police-boat",9.91,3.42,.83,.64,4.49,C.blue,(m,{lod})=>{
    const roof=cabin(m.at(0,0,-.18),lod,2.64,1.83,3.82);
    roof.box(0,.13,1.34,1.28,.19,.41,C.iron,M.metal);
    for(const s of both)roof.box(s*.33,.26,1.34,.61,.2,.39,s<0?C.red:C.blue,M.light);
    roof.rod([0,.09,-.98],[0,1.56,-1.13],.034,.021,C.iron,M.metal,4);
  },{speed:4.21,rx:14,rz:9.8});

  vessel("medical-boat",11.92,4.02,1.18,.84,5.94,C.white,(m,{lod})=>{
    const roof=cabin(m.at(0,0,-.63),lod,3.51,2.94,6.04,C.cream);
    for(const s of both) {
      const mark=m.at(s*1.78,.97,-1.53,s*PI*.5);
      for(let j=0;j<3;j++) {
        const a=j*PI/3;
        mark.rod([-.73*cos(a),-.73*sin(a),0],[.73*cos(a),.73*sin(a),0],.146,.146,C.blue,M.paint,4,true);
      }
    }
    mast(roof,lod,1.37,C.iron,false);
    roof.box(0,.27,2.11,1.49,.31,.5,C.aqua,M.light);
  });

  vessel("customs-boat",8.65,3.02,.92,.6,5.76,0x218466,(m,{lod})=>{
    mast(cabin(m.at(0,0,-1.03),lod,2.65,2.07,3.17),lod,2.39,C.cream,false);
    for(const s of both)line(m,[[1.24*s,.1,.76],[1.24*s,.81,.76],[s*.71,.81,3.14],[0,.62,3.71]],.049,C.cream);
    m.box(0,.42,1.94,1.45,.88,1.28,C.plank,M.wood);
  });

  vessel("fire-boat",11.58,4.34,1.14,.71,6.32,C.red,(m,{world,lod})=>{
    const deck=cabin(m.at(0,0,-1),lod,3.01,2.13,3.83,C.red);
    const pump=moving(world,deck,t=>[0,.03,.57,.97*sin(.614*t)]);
    line(pump,[[0,0,0],[0,1.21,0],[0,1.64,.74],[0,1.92,1.87]],.193,C.gold);
    pump.rod([0,1.64,.74],[0,2.04,2.26],.234,.091,C.iron,M.metal,6,true);
    for(const s of both) {
      const hose=m.at(1.33*s,.86,2.89,PI*.5);
      for(let j=0;j<(lod?1:3);j++)arc(hose.at(0,0,.17*j),.69,.69,.131,j===1?C.red:C.cream,lod?7:11);
    }
  });
  Object.assign(X,{helipad,radar});

  vessel("gas-carrier",54.81,10.94,3.54,3.07,16.76,C.blue,(m,{lod})=>{
    const f=cabin(m.at(0,0,-18.48),lod,8.48,6.76,8.33,C.cream);
    mast(f,lod,5.81,C.steel);
    for(let i=0;i<4;i++) {
      const z=9.18*i-8.54;
      m.rod([0,0,z],[0,2.1,z],4.33,4.4,0xacc6ce,M.metal,lod?7:12,true);
      oval(m,0,2.18,z,4.42,4.58,4.42,0xd1dad0,M.metal,[11,8,5][lod]);
      m.rod([0,6.16,z],[0,7.23,z],.41,.4,C.iron,M.metal,6,true);
      if(!lod)arc(m.at(0,2.28,z),4.47,4.47,.128,C.orange,14,0,TAU,M.paint,true);
    }
    for(const s of both) line(m,[[s*4.68,.62,-13.21],[s*4.68,1.29,-10.51],
      [s*4.68,1.29,15.78],[s*3.71,.14,18.79]],.191,C.gold);
  });

  vessel("giant-container-ship",68.54,13.93,4.52,4.17,19.74,C.rust,(m,{lod})=>{
    const f=cabin(m.at(0,0,-24.12),lod,11.44,9.12,8.31);
    mast(f,lod,4.91,C.steel);
    const colors=[C.blue,0x476f5f,C.red,0x9d7034,C.cream,0xbb542e];
    for(let i=-2;i<=2;i++) for(let j=0;j<7;j++){
      if(j===6&&Math.abs(i)===2)continue;
      const n=2+((i-j+7)%3);
      for(let k=0;k<n;k++) {
        const f=m.at(2.48*i,2.61*k,6.21*j-16.21);
        const hue=colors[(7+3*i+j+2*k)%colors.length];
        if(lod===0&&Math.abs(i)===2&&k===n-1)cargo(f,hue,1);
        else if(lod===2) {
          if(k===0)f.box(0,1.3*n,0,2.43,2.59*n,6.11,hue,M.paint);
        } else f.box(0,1.29,0,2.44,2.57,6.09,hue,M.paint);
      }
    }
  });

  function jib(m,{lod,world},gain=1) {
    const f=moving(world,m,t=>[0,0,0,.42*sin(.22*t)]);
    f.turn([[0,2.13,C.iron],[3.46,1.91,C.gold],[4.51,2.76,C.iron]],lod?7:11,M.metal);
    cabin(f.at(0,4.42,-.57),lod,3.32,2.73,3.51,C.gold);
    for(const s of both) {
      truss(f,[s*1.41,5.32,-1.47],[s*.89,15.26,14.57],1.53,0,lod?6:11,.155,C.gold);
      line(f,[[s*1.31,6.12,-1.66],[s*.84,17.47,-2.14],[s*.76,16.64,13.74]],.104,C.iron);
    }
    f.box(0,16.57,14.41,2.93,1.23,1.4,C.orange,M.metal);
    const hook=moving(world,f,t=>[0,7.58+gain*2.15*sin(t*.71),14.45]);
    arc(hook,1.11,1.21,.196,C.dark,lod?7:12,-PI*.93,.39);
    hook.box(0,1.14,0,1.56,1.16,.71,C.brick,M.paint);
    for(const s of both) {
      const cable=moving(world,f,t=>[s*.53,16.26,14.46,0,0,0,7.74-gain*2.15*sin(t*.71)]);
      cable.rod([0,0,0],[0,-1,0],.011,.011,C.iron,M.metal,4);
    }
  }

  vessel("floating-crane",27.26,11.21,1.93,1.53,20.44,C.steel,(m,c)=>{
    jib(m.at(0,0,-5.24),c);
    m.box(0,1.26,-9.41,7.44,2.57,4.71,C.iron,M.metal);
    for(const s of both) m.box(4.63*s,.41,1.76,.39,.78,15.35,C.orange,M.paint);
  },{pointed:false,radius:18.58});

  define("floating-dock","water",20.61,12.41,"moored",(m,c)=>{
    const spec={length:32.7,beam:18.23,draft:2.26,freeboard:1.04};
    const dock=moor(m,c,spec,false);
    dock.box(0,-2.74,0,18.31,.86,32.27,C.iron,M.metal);
    for(const s of both) {
      const f=dock.at(7.46*s,0,0);
      f.box(0,2.09,0,3.62,10.21,32.24,0x5c706b,M.metal);
      f.box(0,.27,0,3.72,.46,32.43,C.rust,M.paint);
      f.box(0,7.2,0,3.86,.24,32.83,C.gold,M.paint);
      for(let j=-3;j<=3;j++) {
        f.box(-s*1.89,3.92,j*4.79,.27,6.81,.46,C.iron,M.metal);
        if(c.lod<2) f.box(s*1.89,3.92,j*4.79,.27,6.81,.46,C.iron,M.metal);
      }
      cabin(f.at(0,7.24,-3.65*s),c.lod,3.58,3.26,4.92);
      if(!c.lod)for(let k=0;k<8;k++) f.box(0,1.17+k*.61,16.34,1.06,.08,.54,C.cream,M.metal);
    }
  },{draft:3.37,length:32.7,beam:18.23});

  vessel("hovercraft",15.13,7.21,1.18,.32,6.68,C.orange,(m,{world,lod})=>{
    for(const s of both) {
      const x=s*2.14, rotor=m.at(x,2.27,-5.34);
      arc(rotor,1.95,1.95,.233,C.iron,[17,12,8][lod]);
      X.propeller(rotor,world,lod,1.72,2,s*25);
      m.rod([x,.07,-5.34],[x,2.27,-5.34],.21,.19,C.steel,M.metal,6);
      m.rod([s*3.21,-.51,-6.27],[s*3.21,-.49,4.76],.813,.71,C.dark,M.matte,lod?6:8,true);
      if(!lod) for(let j=-4;j<=4;j++)m.box(3.96*s,-.52,1.09*j,.21,.78,.28,C.iron,M.metal);
    }
    cabin(m.at(0,.22,.59),lod,5.24,2.76,7.66,C.cream);
  },{speed:6.25,rx:23.48,rz:18.72,pointed:false});

  const foilRoute=[7.19,26.61,19.44];
  define("hydrofoil","water",45.1,8.46,"cruise",(m,c)=>{
    const f=cruise(m,c,{length:17.52,beam:4.7,draft:.73},...foilRoute);
    const d=hull(f.at(0,1.87,0),c.lod,17.52,4.7,1.69,1.31,C.blue);
    cabin(d.at(0,0,-1.27),c.lod,4.48,2.46,10.07,C.cream);
    for(const s of both) for(const end of both) {
      const z=end*5.11;
      line(f,[[1.04*s,1.97,z],[3.71*s,.64,z-.57],[2.65*s,-.42,z-.87],[0,-.41,z-.91]],.147,C.steel);
    }
    if(!c.lod) mast(d.at(0,2.46,-3.42),0,1.81,C.iron,false);
  },{length:17.52,beam:4.7,draft:.73});

  pontoon("garbage-platform",13.41,9.84,5.41,(m,{lod,world})=>{
    cabin(m.at(-3.51,.05,-2.1),lod,3.43,2.93,3.17,C.lime);
    m.box(2.37,1.39,-1.81,6.48,2.73,4.69,C.pine,M.metal);
    m.box(2.37,2.82,-1.81,6.72,.21,4.88,C.lime,M.metal);
    const rotor=moving(world,m,t=>[0,.34,4.42,PI*.5,0,t*1.92]);
    for(let j=0;j<8;j++){
      const a=j*TAU/8;
      rotor.rod([1.13*cos(a),1.13*sin(a),-4.91],[1.13*cos(a),1.13*sin(a),4.91],.129,.129,
        j&1?C.iron:C.gold,M.metal,4);
    }
    for(const s of both) {
      const f=m.at(s*5.12,.34,4.42,PI*.5);
      arc(f,1.24,1.24,.146,C.iron,lod?7:12);
      if(lod<2) line(m,[[s*5.17,0,3.19],[s*5.17,1.43,4.42],[s*5.17,.23,5.17]],.094,C.orange);
    }
  });
  Object.assign(X,{jib});

  function squareSail(m,lod,h,w,color,striped=true) {
    const n=[12,8,6][lod];
    m.rod([-w*.54,h,0],[w*.54,h,0],.109,.112,C.timber,M.wood,5);
    const pt=(i,j)=>{
      const u=i/n-.5,v=j*.25;
      return [u*w*(.83+.17*v),v*h+.44*u*u,.24*w*sin(PI*v)*(1-.68*u*u)];
    };
    for(let i=0;i<n;i++)for(let j=0;j<4;j++)
      m.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),striped&&i&1?C.cream:color,M.flag);
    for(const s of both) line(m,[[s*w*.415,.12,0],[s*w*.28,-1.34,.84]],.037,C.timber,M.fabric);
  }

  function prow(m,lod,color) {
    line(m,[[0,0,0],[0,.87,.74],[0,2.38,.84],[0,3.05,.37]],.177,color,M.wood);
    oval(m,0,3.17,.77,.27,.39,.66,C.gold,M.wood,lod?5:7);
    for(const s of both) {
      m.rod([s*.18,3.33,.43],[s*.31,3.89,.16],.086,.034,C.cream,M.wood,4);
      if(!lod)oval(m,s*.16,3.36,.98,.089,.092,.091,C.red,M.paint,5);
    }
  }

  vessel("drakkar",18.84,4.52,1.04,1.27,13.47,C.timber,(d,{lod})=>{
    d.rod([0,.02,0],[0,11.38,0],.216,.124,C.plank,M.wood,6,true);
    squareSail(d.at(0,2.71,0,.26),lod,7.88,9.37,C.brick);
    prow(d.at(0,0,8.48),lod,C.timber);
    arc(d.at(0,.62,-8.84,PI*.5),.69,1.14,.161,C.plank,lod?7:13,-1.34,2.93,M.wood);
    for(const s of both) {
      line(d,[[0,.54,s*8.46],[0,10.87,0]],.056,C.plank,M.fabric);
      for(let j=-4;j<=4;j++) {
        const f=d.at(s*2.12,-.16,j*1.21,s*PI*.5);
        f.rod([0,0,0],[0,0,.144],.571,.574,j&1?C.blue:C.red,M.wood,lod?6:9,true);
        if(lod<2) f.rod([0,0,.14],[0,0,.33],.188,.141,C.gold,M.metal,6,true);
        if(!lod)f.rod([0,-.27,-.82],[2.16,-1.41,1.84],.064,.078,C.plank,M.wood,5);
      }
    }
  });
  Object.assign(X,{prow,squareSail});

  vessel("pirate-galleon",32.85,8.79,3.98,2.1,25.9,0x623720,(d,{lod})=>{
    const f=d.at(0,0,-12.17);
    f.box(0,1.26,0,6.91,2.61,6.19,C.timber,M.wood);
    f.box(0,2.57,0,7.44,.36,6.43,C.plank,M.wood);
    for(const s of both) {
      windows(f.at(3.47*s,.52,0,s*PI*.5),5.99,1.73,6,1,C.lamp,C.timber,lod);
      const x=4.36*s;
      d.box(x,-1.62,-.09,.16,.32,19.82,C.plank,M.wood);
      for(let j=-4;j<=4;j++) d.box(x,-1.21,j*2.08,.24,.68,.78,C.dark,M.metal);
    }
    for(const [z,h,s] of [[-8.42,14.61,.7],[.84,20.44,1],[9.24,15.77,.8]]){
      const mast=d.at(0,0,z,.46);
      mast.rod([0,0,0],[0,h,0],.25,.134,C.timber,M.wood,lod?5:7,true);
      squareSail(mast.at(0,.29*h,0),lod,h*.32,12.41*s,0xeee0bf,false);
      squareSail(mast.at(0,.68*h,0),lod,h*.2,9.73*s,C.cream,false);
      for (const sign of both) {
        line(mast,[[3.41*sign,0,1.71],[0,h*.73,0],[2.12*sign,0,-2.14]],.048,C.timber,M.fabric);
        if(!lod) for(let j=1;j<=6;j++) {
          const y=j*1.41, x=sign*(1-y/(h*.73));
          mast.rod([x*3.41,y,x*1.71],[x*2.12,y,-x*2.14],.039,.039,0x624131,M.wood,4);
        }
      }
      pennant(mast.at(0,h-.63,0),C.dark,1.61);
    }
    d.rod([0,0,13.33],[0,2.79,20.11],.264,.179,C.timber,M.wood,6,true);
    d.tri([0,2.79,19.62],[0,14.18,9.26],[0,3.21,11.44],C.cream,M.flag);
    if(lod<2) {
      const flag=d.at(0,19.61,.79,.42);
      flag.quad([0,0,0],[5.01,.22,.46],[4.77,-2.74,.51],[0,-3.11,0],C.dark,M.flag);
      for(let j=0;j<4;j++) {
        const a=PI*.5*j;
        flag.tri([2.11,-1.4,.48],[2.72,-1.24,.47],[2.44+1.24*cos(a),-1.42+1.24*sin(a),.58],C.cream,M.flag);
      }
    }
  },{radius:22.31});

  vessel("dragon-boat",15.42,2.17,.71,.46,5.13,C.red,(d,{lod})=>{
    prow(d.at(0,0,6.73),lod,C.pine);
    d.rod([0,.66,5.37],[0,1.29,5.37],.58,.61,C.red,M.wood,8,true);
    for(let i=0;i<5;i++){
      const z=3.19-i*1.93;
      d.box(0,.11,z,1.93,.19,.41,C.plank,M.wood);
      for(const s of both){
        d.rod([s*.47,.39,z-.63],[s*2.46,-.91,z+.81],.063,.068,C.plank,M.wood,5);
        d.rod([s*2.03,-.57,z+.41],[s*2.61,-.94,z+.87],.154,.17,C.gold,M.wood,5,true);
        if(lod<2)oval(d,s*1.02,-.16,z,.144,.21,.53,C.gold,M.paint,lod?4:6);
      }
    }
    line(d,[[0,0,-6.74],[0,1.53,-7.41],[0,1.17,-8.32]],.243,C.pine,M.wood);
    if(!lod) pennant(d.at(0,1.38,-7.41),C.red,1.18);
  });

  vessel("carved-wooden-boat",9.36,2.18,.72,.44,3.37,C.timber,(d,{lod})=>{
    for(const s of both) {
      line(d,[[0,0,3.98*s],[0,.69,4.52*s],[.09,1.57,4.11*s]],.152,C.plank,M.wood);
      for(let j=-3;j<=3;j++) {
        const f=d.at(s*1.07,-.166,.81*j,s*PI*.5);
        f.tri([-.39,.12,.02],[.39,.12,.02],[0,-.25,.02],j&1?C.red:C.sand,M.wood);
        if(!lod) f.box(0,-.15,.027,.059,.22,.031,C.gold,M.wood);
      }
    }
    for(let j=-1;j<=1;j++)d.box(0,.11,1.31*j,1.93,.17,.38,C.plank,M.wood);
    d.rod([-1.53,.61,-1.32],[1.68,.21,1.51],.037,.063,C.timber,M.wood,5);
    d.rod([1.51,.21,1.43],[2.12,.18,2.01],.116,.153,C.plank,M.wood,5,true);
  });

  vessel("superyacht-helipad",47.24,9.97,3.39,2.38,18.16,C.navy,(f,{lod})=>{
    const n=[18,13,9][lod];
    for(let i=0;i<3;i++) {
      const w=4.73-i*.49,l=13.93-i*3.23;
      const d=f.at(0,i*2.881,1.56-i*1.52);
      d.turn([[-.17,w,C.cream,0,0,l/w],[1.21,w,C.white,0,-.21,l/w],
        [1.32,w*.99,C.glass,0,-.26,l/w],[2.43,w*.966,C.navy,0,-.91,l*.96/w],
        [2.54,w*1.024,C.white,0,-.88,l*.98/w],[2.91,w*1.014,C.white,0,-.91,l*.984/w]],n,M.paint,false);
      if(!lod)for(const s of both) for(let j=-2;j<=2;j++) {
        const a=.27*j;
        d.rod([w*.99*s*cos(a),1.27,l*sin(a)-.28],[w*.965*s*cos(a),2.57,l*.913*sin(a)-.92],
          .081,.063,C.cream,M.metal,5);
      }
    }
    const deck=f.at(0,.52,-17.81);
    deck.rod([0,-.51,0],[0,-.08,0],4.22,5.08,C.cream,M.paint,n,true);
    helipad(deck,lod,5.09);
    mast(f.at(0,8.52,-2.62),lod,4.92);
    for(const s of both) {
      oval(f,2.02*s,9.41,-5.17,.805,.91,.816,C.white,M.paint,[9,7,5][lod]);
      if(lod<2)line(f,[[4.49*s,.88,-9.86],[4.58*s,.88,7.99],[3.22*s,.91,15.77],[0,1.06,22.64]],
        .056,C.white);
      if(!lod)for(let j=-2;j<=1;j++)
        f.rod([4.56*s,.03,4.5*j],[4.56*s,.88,4.5*j],.041,.039,C.steel,M.metal,4);
    }
    if(!lod)person(f.at(0,.187,16.54),lod,C.cream,{cap:C.navy});
  });

  // Bathing basin: four independent floats around an open water-filled well.
  // An opaque slab across the pool would intersect the water at high tide.
  define("floating-pool","water",11.87,4.81,"moored",(m,c)=>{
    const {world,lod,phase}=c;
    const f=moving(world,m,t=>[0,0,.142*sin(t*.4+phase),.007*sin(t*.61)],{length:11,beam:18,draft:1.04});
    for(const s of both) {
      f.box(0,-.321,s*4.29,18,1.43,2.42,C.blue,M.paint);
      f.box(0,.423,s*4.29,18.042,.19,2.47,C.cream,M.wood);
      f.box(s*7.37,-.31,0,3.28,1.44,6.17,C.aqua,M.paint);
      f.box(s*7.37,.431,0,3.31,.2,6.128,C.plank,M.wood);
      for(const end of both) {
        const x=7.21*s;
        X.recliner(f.at(x,.532,1.52*end,s*1.39),lod,end>0?C.red:C.blue);
        if(lod<2)line(f,[[s*6.38,.49,.28*end],[s*6.38,1.21,.28*end],
          [s*5.29,1.21,.28*end],[s*5.29,-1.34,.28*end]],.064,C.steel);
      }
      if(!lod)for(let i=0;i<4;i++)f.rod([s*5.29,.29-.374*i,-.28],[s*5.29,.29-.374*i,.28],
        .057,.057,C.steel,M.metal,5);
    }
    if(lod<2)for(let i=-5;i<=5;i++)
      oval(f,i*.94,.113,0,.196,.181,.166,i&1?C.red:C.cream,M.paint,lod?4:6);
    X.umbrella(f.at(-5.22,.526,-4.11),lod,1.72,C.pink);
    X.umbrella(f.at(4.39,.526,4.11),lod,1.58,C.gold);
  },{draft:1.44});

  function tubes(m,lod,w,len,r,color) {
    const n=[10,7,5][lod];
    for(const s of both) {
      const x=w*.5*s, v=len*.5-w*.49;
      m.rod([x,0,-v],[x,0,v],r,r,color,M.paint,n);
      for(const end of both)arc(m.at(0,0,v*end),w*.5,w*.5,r,color,n,
        end*(s>0?0:PI*.5),end*(s>0?PI*.5:PI),M.paint,true);
    }
  }

  const dinghyRoute=[2.52,7.55,5.42];
  define("inflatable-boat","water",12.46,2.54,"cruise",(m,c)=>{
    const {lod}=c;
    const f=cruise(m,c,{length:4.81,beam:2.06,draft:.251},...dinghyRoute);
    hull(f,lod,4.41,1.77,.164,.243,C.dark,false);
    tubes(f.at(0,.211,0),lod,1.51,4.39,.298,C.orange);
    for(const s of both) {
      for(const z of [-1.23,.18,1.17])
        f.rod([.755*s,.21,z],[.755*s,.21,z+.138],.309,.309,C.iron,M.matte,lod?6:9);
      if(!lod)line(f,[[s*.966,.433,-1.197],[s*1.094,.25,-.47],[s*.966,.433,.209],
        [s*1.09,.24,.71],[s*.966,.433,1.21]],.022,C.white);
    }
    f.box(0,.321,-.69,1.37,.17,.46,C.plank,M.wood);
    f.box(0,.388,-2.23,.49,.86,.49,C.navy,M.metal);
    f.box(0,.768,-2.214,.53,.112,.53,C.red,M.paint);
    f.box(0,.68,.079,.54,.87,.42,C.steel,M.paint);
    person(f.at(0,.18,-.651),lod,C.lime,{crouch:.589,stride:.13,lean:.16,cap:C.gold,
      hands:[[-.193,.861,.612],[.193,.861,.612]],feet:[[-.168,.064,.43],[.168,.064,.43]]});
  },{draft:.36});

  function swimfloat(f,lod,r,paint) {
    arc(f,r,r,.247*r,paint,[18,12,8][lod],0,TAU,M.paint,true);
    if(!lod)for(const s of both)
      f.rod([r*s,.09,-.298*r],[r*s,.09,.298*r],r*.23,r*.23,C.cream,M.paint,6);
  }

  function flamingo(bird,lod,pink=0xf45891) {
    swimfloat(bird,lod,.751,pink);
    line(bird,[[0,.03,.74],[0,.468,1.02],[0,1.01,.92],[0,1.27,1.195]],.123,pink,M.paint,lod?6:8);
    oval(bird,0,1.254,1.23,.211,.215,.239,pink,M.paint,[9,7,5][lod]);
    bird.rod([0,1.251,1.374],[0,1.18,1.63],.13,.089,C.cream,M.paint,7,true);
    bird.rod([0,1.18,1.61],[0,.997,1.65],.092,.024,C.dark,M.paint,6,true);
    for(const s of both) {
      oval(bird,.737*s,.121,0,.188,.181,.37,0xf88eaf,M.paint,[8,6,4][lod]);
      if(lod<2)oval(bird,.167*s,1.317,1.336,.034,.036,.039,C.dark,M.paint,5);
    }
  }
  function mattress(bed,lod,paint=C.blue) {
    for(let i=-2;i<=2;i++)
      bed.rod([.213*i,0,-.91],[.213*i,0,.917],.127,.124,i&1?C.white:paint,M.paint,[7,6,5][lod],true);
    oval(bed,0,.14,-.764,.53,.149,.246,paint,M.paint,[8,6,4][lod]);
  }
  function towable(banana,lod) {
    banana.rod([0,0,-1.98],[0,0,1.42],.337,.316,C.gold,M.paint,[9,7,5][lod],true);
    banana.rod([0,0,1.38],[0,.51,2.01],.324,.247,C.gold,M.paint,[9,7,5][lod],true);
    banana.rod([0,.508,1.97],[0,.89,2.09],.246,.112,C.lime,M.paint,lod?5:8,true);
    for(const s of both)
      banana.rod([.405*s,-.141,-1.91],[.405*s,-.141,1.27],.177,.179,C.blue,M.paint,6,true);
    for(let j=0;j<3;j++)
      banana.rod([-.223,.376,j*.934-.97],[.223,.376,j*.934-.97],.061,.058,C.red,M.metal,5);
  }
  const flamingoHull={length:1.98,beam:1.71,draft:.126};
  const mattressHull={length:1.98,beam:1.08,draft:.118};

  define("inflatables","water",4.56,2.08,"moored",(m,{world,lod,phase})=>{
    flamingo(moving(world,m,t=>[-1.85,.125,1.04,.277*sin(.52*t+phase)],flamingoHull),lod);
    mattress(moving(world,m,t=>[1.49,.082,.92,.16*cos(.61*t+phase)],mattressHull),lod);
    towable(moving(world,m,t=>[0,.13,-1.79,1.56+.112*cos(.47*t+phase)],{length:4.69,beam:1.11,draft:.174}),lod);
  },{draft:.38});

  // Independent anchoring at the beach, with the neck and tail free to turn
  // on the tether. The mattress vendor uses a separate shallow landing rack.
  define("inflatable-flamingo","water",5.66,2.62,"moored",(m,{world,lod,phase})=>{
    for(let i=-1;i<=1;i++) {
      const x=3.12*i, z=1.11*cos(i*2.37);
      m.rod([x,-2.62,z-1.47],[x,.67,z-1.47],.142,.125,C.cream,M.paint,lod?5:7,true);
      const f=moving(world,m,t=>[x,.139,z,.39*sin(phase+t*.43+i)],flamingoHull);
      flamingo(f,lod,i===0?0xfd7897:0xf44783);
      if(lod<2)X.rig(world,m,[x,.42,z-1.47],f,[0,0,-.751],.046,C.orange);
    }
  },{draft:.68});
  define("air-mattress","water",6.18,2.51,"moored",(m,{world,lod,phase})=>{
    m.box(0,.37,-1.9,8.52,.23,1.26,C.plank,M.wood);
    for(const s of both){
      m.rod([s*3.94,-2.35,-1.9],[s*3.94,1.24,-1.9],.12,.15,C.timber,M.wood,6,true);
      if(!lod) m.box(0,.488,-1.91+s*.22,8.52,.022,.035,C.timber,M.wood);
    }
    for(let j=-2;j<=2;j++){
      const x=1.56*j,paint=[C.violet,C.gold,C.blue,C.red,C.lime][j+2];
      const f=moving(world,m,t=>[x,.091,.47+.104*sin(t*.61+j),.125*cos(.67*t+phase+j)],mattressHull);
      mattress(f,lod,paint);
      if(!lod)X.rig(world,m,[x,.43,-1.4],f,[0,.12,-.91],.026,C.white);
    }
  },{draft:.51});
  Object.assign(X,{towable});

  function bounce(f,lod,r,paint) {
    arc(f,r,r,.327,paint,[24,15,10][lod],0,TAU,M.paint,true);
    f.rod([0,-.041,0],[0,.039,0],r-.199,r-.199,C.navy,M.fabric,[20,13,9][lod],true);
    if(lod<2)arc(f.at(0,.046,0),r*.5,r*.5,.027,C.aqua,14,0,TAU,M.fabric,true);
  }
  define("trampoline","water",4.56,2.19,"moored",(m,{lod,world,phase})=>{
    const f=moving(world,m,t=>[.07*cos(.37*t+phase),.277,0,.013*sin(.52*t)],{length:6.11,beam:6.01,draft:.191});
    bounce(f,lod,2.93,C.orange);
    for(const s of both)line(f,[[s*.37,-.76,3.81],[s*.37,.78,3.72],[s*.37,.75,2.91],[s*.37,.11,2.89]],.073,C.blue);
    for(let i=0;i<3;i++)f.box(0,.319-.42*i,3.77,.788,.089,.242,C.cream,M.paint);
  },{draft:.61});
  pontoon("floating-park",18.84,8.11,5.22,(m,{lod})=>{
    const k=lod?6:9;
    bounce(m.at(-5.69,.303,0),lod,2.87,C.lime);
    for(const s of both) {
      m.rod([3.46*s,.316,-2.34],[3.46*s,.316,2.34],.37,.36,C.gold,M.paint,k,true);
      m.rod([.09,.34,s*2.34],[3.46,.34,s*2.34],.37,.36,C.gold,M.paint,k,true);
      const f=m.at(7.84,.33,s*2.32);
      for(let j=0;j<4;j++) f.rod([-.88*j,0,0],[-.88*j,3.89-.83*j,0],.474,.497,j&1?C.red:C.aqua,M.paint,k,true);
      line(m,[[-2.49,.18,1.77*s],[-2.42,2.14,1.77*s],[-.08,2.27,1.77*s],[0,.18,1.77*s]],.241,C.blue,M.paint,k);
      for(let j=0;j<2;j++)
        m.rod([-1.38,.35,.41*s+j*.676*s],[2.19,.35,.41*s+j*.676*s],.32,.318,j&1?C.orange:C.red,M.paint,k,true);
    }
    for(let j=0;j<6;j++)
      m.rod([3.55+j*.808,.31+j*.661,-1.88],[3.55+j*.808,.31+j*.661,1.88],.579,.579,j&1?C.gold:C.blue,M.paint,k,true);
  },0x69c8af);
  Object.assign(X,{tubes,bounce,swimfloat});

  // Detailed inshore companions to the original offshore traffic. Reuse
  // physical hull, deck and rigging dimensions at all three distances.
  vessel("liner",67.29,12.84,5.08,4.11,23.88,C.navy,(deck,{lod})=>{
    for(let i=0;i<4;i++) {
      const row=deck.at(0,i*2.813,1.14-i*.91),length=48.24-3.68*i,w=11.98-.31*i;
      row.box(0,1.36,0,w,2.77,length,C.white,M.paint);
      row.box(0,2.772,0,w+.66,.189,length+.71,C.cream,M.paint);
      for(const s of both) {
        const glass=row.at(s*(w*.5+.011),0,0,s*PI*.5);
        windows(glass,length,2.83,18-i*2,1,C.glass,C.white,lod);
        if(!lod)glass.box(0,.52,.174,length*.987,.087,.093,C.steel,M.metal);
      }
    }
    const top=deck.at(0,11.31,0);
    for(const s of both) {
      const d=top.at(0,0,-6.8+6.32*s);
      d.turn([[0,2.15,C.orange,0,0,1.1],[4.12,1.961,C.red,0,-.741,1.18],
        [4.23,1.96,C.iron,0,-.747,1.18],[5.36,1.93,C.dark,0,-.918,1.11]],lod?7:11,M.metal,false);
      for(let j=0;j<(lod===2?3:6);j++) {
        const z=lod===2?10*(j-1):5.51*j-13.84;
        const pod=deck.at(s*6.37,3.04,z);
        oval(pod,0,0,0,.679,.56,2.24,C.orange,M.paint,lod?5:7);
        if(!lod)pod.box(0,.38,0,1.018,.686,3.14,C.cream,M.paint);
      }
    }
    cabin(top.at(0,0,10.15),lod,10.38,2.61,4.37);
    mast(top.at(0,2.64,10.11),lod,4.14,C.cream,true);
  });

  vessel("motor-yacht",14.77,4.89,1.64,.967,7.99,C.cream,(deck,{lod})=>{
    const f=deck.at(0,0,-.441);
    f.turn([[0,2.19,C.white,0,0,2.24],[1.24,2.16,C.white,0,-.12,2.21],
      [1.32,2.14,C.navy,0,-.11,2.21],[2.23,1.99,C.glass,0,-.661,1.904],
      [2.41,2.124,C.cream,0,-.682,1.945]],[14,10,7][lod],M.paint,false);
    cabin(f.at(0,2.37,-1.47),lod,2.61,1.51,2.77,C.white,C.glass);
    mast(f.at(0,3.83,-1.8),lod,1.95,C.iron,false);
    for(const s of both) {
      line(deck,[[2.09*s,.721,-5.38],[2.13*s,.74,2.11],[1.64*s,.88,4.77],[0,1.104,7.24]],.058,C.cream);
      if(!lod)for(let j=-2;j<2;j++)
        deck.rod([2.11*s,.028,j*1.72],[2.11*s,.729,j*1.72],.041,.039,C.steel,M.metal,4);
    }
    deck.box(0,.25,-6.38,3.06,.233,1.46,C.plank,M.wood);
  },{speed:4.24,rx:23.69,rz:16.55});

  vessel("launch",7.31,2.37,.91,.523,3.84,C.orange,(deck,{lod})=>{
    const f=deck.at(0,0,-.189);
    f.box(0,.464,.53,1.49,.927,.862,C.white,M.paint);
    f.box(0,1.16,.65,1.611,.51,.092,C.ice,M.glass);
    for(const s of both) {
      line(f,[[.878*s,0,-1.91],[.874*s,1.89,-1.51],[.874*s,1.89,.63],[.874*s,.31,1.19]],.064,C.steel);
      f.box(.82*s,.47,-1.09,.43,.815,2.92,C.cream,M.paint);
    }
    X.canopy(f.at(0,1.894,-.412),1.987,2.61,lod,C.blue);
    person(f.at(0,0,-.408),lod,C.navy,{lean:.18,cap:C.red,hands:[[-.187,.974,.559],[.187,.974,.559]]});
    f.box(0,.286,-3.41,.648,.817,.64,C.navy,M.metal);
    if(!lod)f.box(0,.772,-3.416,.66,.171,.651,C.white,M.paint);
  },{speed:4.72,rx:16.34,rz:11.63});

  function marconi(m,lod,h,main,fore,color) {
    m.rod([0,0,0],[0,h,0],.081,.061,C.cream,M.metal,6,true);
    const n=[12,8,5][lod];
    for(const s of both) {
      const frame=m.at(0,0,0,s>0?.24:-.171),len=s>0?fore:main;
      const point=(u,v)=>{
        const lift=.86+(h-.86)*v,shade=1-v*.967;
        return [s*.538*shade*sin(PI*u),lift-.343*u*shade,len*s*shade*u];
      };
      for(let j=0;j<n;j++)for(let k=0;k<4;k++){
        const a=j/n,b=(j+1)/n,u=k*.25,v=u+.25;
        frame.quad(point(u,a),point(u,b),point(v,b),point(v,a),
          (j===n-3||k===3&&s===1)?color:C.white,M.flag);
      }
      frame.rod(point(0,0),point(1,0),.062,.037,C.iron,M.metal,4);
      line(m,[[0,h*.976,0],[0,.41,len*s]],.025,C.cream,M.fabric);
    }
    pennant(m.at(0,h-.51,0),color,.66);
  }
  define("catamaran","water",31.64,14.36,"cruise",(m,c)=>{
    const f=cruise(m,c,{length:11.37,beam:5.68,draft:.67},3.18,19.41,14.73);
    for(const s of both) {
      hull(f.at(2.26*s,0,0),c.lod,11.37,1.16,.851,.674,C.aqua);
      f.box(0,.93,s*2.61,4.92,.264,.321,C.iron,M.metal);
      if(!c.lod)for(let i=0;i<8;i++)f.rod([s*2.26,1.01,i*.338],[0,1.01,i*.338],.019,.021,C.cream,M.fabric,3);
    }
    f.box(0,1.02,-1.684,4.86,.223,3.76,C.white,M.paint);
    cabin(f.at(0,1.11,-2.16),c.lod,3.68,1.46,2.39);
    marconi(f.at(0,1.13,.124),c.lod,12.48,4.76,4.43,C.orange);
  },{draft:.74});

  vessel("sailing-yacht",16.61,4.27,1.44,1.11,21.13,C.glass,(deck,{lod})=>{
    cabin(deck.at(0,.04,-1.87),lod,3.12,1.47,3.57,C.cream,C.navy);
    marconi(deck.at(0,.31,.772),lod,18.16,7.11,6.42,C.blue);
    for(const s of both)line(deck,[[0,14.68,.74],[1.96*s,.146,-1.34]],.024,C.steel);
    if(!lod)person(deck.at(-.29,.136,-5.424),lod,C.cream,{cap:C.red});
  },{speed:3.74,rx:24.48,rz:17.65});

  vessel("trawler",23.62,6.82,1.97,1.83,13.43,C.blue,(deck,{lod})=>{
    const top=cabin(deck.at(0,.12,3.43),lod,5.51,4.41,5.39,C.orange);
    mast(top,lod,5.82,C.cream);
    for(const s of both) {
      const cable=[s*5.31,6.68,-7.49];
      deck.rod([1.66*s,.03,-1.49],cable,.137,.109,C.gold,M.metal,5,true);
      line(deck,[[0,8.74,3.41],cable,[s*2.41,1.161,-10.51]],.056,C.iron);
      deck.quad([s*2.371,.62,-10.47],cable,[s*2.02,.37,-3.27],[s*1.63,.19,-5.07],
        0x385b56,M.fabric);
      if(lod<2)for(let j=0;j<5;j++)
        oval(deck,s*(2.37+.614*j),.65+1.215*j,-10.48+.59*j,.16,.184,.174,C.orange,M.paint,lod?4:6);
    }
    for(let j=0;j<4;j++)deck.box(0,.46+j*.217,-5.61,3.58,.22,4.17,j&1?C.plank:C.timber,M.wood);
  });

  vessel("icebreaker",42.89,10.54,4.93,3.52,20.86,C.red,(deck,{lod})=>{
    const service=cabin(deck.at(0,0,-1.71),lod,9.91,4.17,13.86,C.white,C.navy);
    const bridge=cabin(service.at(0,0,2.16),lod,9.39,3.42,6.69,C.gold,C.glass);
    mast(bridge,lod,6.84);
    for(const s of both) {
      const x=3.41*s;
      deck.rod([x,-.39,-11.89],[x,7.67,-12.63],.934,.818,C.red,M.metal,lod?6:9,true);
      deck.rod([x,7.593,-12.61],[x,8.819,-12.81],.825,.828,C.iron,M.metal,lod?6:9,true);
      line(deck,[[s*4.29,.89,6.72],[s*3.59,1.13,13.401],[0,1.46,21.14]],.111,C.white);
      if(!lod)for(let i=0;i<4;i++)
        deck.rod([s*3.92,.18,7.11+i*1.47],[s*(4.236-.149*i),.924+i*.053,7.11+i*1.47],.071,.068,C.steel,M.metal,5);
    }
    deck.rod([0,0,11.54],[0,3.63,11.54],.94,.683,C.gold,M.metal,7,true);
    truss(deck,[0,3.411,11.54],[0,5.47,17.41],.484,0,lod?4:7,.111,C.gold);
    deck.rod([0,5.47,17.41],[0,2.11,17.41],.047,.048,C.iron,M.metal,4);
  });

  vessel("junk",19.43,5.44,1.677,1.43,15.11,C.timber,(deck,{lod})=>{
    cabin(deck.at(0,0,-6.92),lod,4.12,2.46,3.84,C.timber,C.navy);
    for(const [z,h,w,yaw] of [[-2.57,12.46,5.19,.281],[4.21,9.82,3.82,.143]]) {
      const f=deck.at(0,0,z,yaw);
      f.rod([0,0,0],[0,h,0],.124,.081,C.iron,M.metal,6,true);
      const n=[8,6,5][lod];
      const p=(j,u)=>{
        const t=j/n,r=(.86+.25*sin(PI*t)-.22*t*t);
        return [.59*sin(PI*u)*r,2.83+t*(h-3.31)-.47*u+.32*t*u,w*(.233-u)*r];
      };
      for(let j=0;j<=n;j++){
        f.rod(p(j,0),p(j,1),.072,.061,C.plank,M.wood,5);
        if(j<n)for(let k=0;k<4;k++){
          const a=k*.25,b=a+.25;
          f.quad(p(j,a),p(j,b),p(j+1,b),p(j+1,a),j&1?0xab3829:0xcc532b,M.flag);
        }
      }
      if(!lod)for(let j=1;j<=n;j+=2)line(f,[p(j,.93),[0,.21,-3.71]],.021,C.cream);
    }
    for(const s of both)line(deck,[[s*2.04,1.3,-9.41],[s*2.41,.91,.34],[s*1.35,1.51,7.14],[0,2.12,9.43]],
      .168,C.gold,M.wood);
  });

  X.voice("hydrofoil","diesel",188,phase=>cruising(...foilRoute,phase));
  X.voice("inflatable-boat","diesel",111,phase=>cruising(...dinghyRoute,phase));
})();
