(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, mix, stream, forms: { orb } } = k;
  const { atlas, both, slate, ashlar, rubble, tile, face, ledge, adult, relief } = k.shore;
  const { sin, cos, PI, hypot } = Math;
  const basalt = 0x4c4149, coal = 0x282133, tuff = 0x927162, stone = 0xaa8569;
  const umber = 0x692f20, copper = 0xb94f20, gold = 0xf8a22a, straw = 0xffdf85;
  const jade = 0x16766a, red = 0xb72719, orange = 0xff5611, flare = 0xffcc37;
  const steel = 0x52769a, navy = 0x172b48, white = 0xe9f8ff, frost = 0xa2d7f0;
  const mint = 0x50f7cc, cyan = 0x24b8d5, lilac = 0xab86fd, vermilion = 0xe44527;

  // Tapered feathers, brasswork and insulated pipes. Each hoop shares the
  // tangent bisector of the two straight runs meeting at that joint.
  function bend(m, path, color, mat = M.metal, n = 6) {
    const rows = path.map(([x, y, z, r, c = color], j) => {
      const a = path[j - 1] || path[j], b = path[j + 1] || path[j];
      const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2];
      const u = Math.atan2(dy,dx), v = Math.atan2(dz,hypot(dx,dy));
      return Array.from({length:n}, (_,i) => {
        const p = cos(TAU*i/n)*r, h = sin(TAU*i/n)*r;
        return [x+p*sin(u)-h*cos(u)*sin(v), y-p*cos(u)-h*sin(u)*sin(v), z+h*cos(v), c];
      });
    });
    m.skin(rows,mat);
    const [x,y,z,,c=color] = path.at(-1);
    m.cap(rows.at(-1),[x,y,z,c],mat);
  }

  // The surf breaks against the first row of joints rather than a smooth
  // stone drum. Faults run through successive beds, with rusty weathering
  // on the seaward faces and dark, wet bands down at the waterline.
  function joint(m, q, r, h, hot = false, slope = .05, short = false) {
    const lean = q(-slope,slope), cut = q(.43,.69), dip = q(-.19,.18);
    const ash = tint(basalt,q(.74,1.31)), warm = hot ? copper : tint(ash,1.27);
    const rim = hot ? 0x8e3932 : mix(tuff,ash,.43);
    const profile = [
      [-3.35,1.08,coal], [.163,1,0x44333d], [h*cut-.13,.984,ash],
      [h*cut,.933,warm], [h*cut+.08,.984,ash], [h*.94,.94,ash], [h,.819,rim]
    ];
    const corners = Array.from({length:6}, (_,j) => {
      const a = (j+q(-.058,.058))*TAU/6;
      return [cos(a)*r,sin(a)*r,q(.85,1.16)];
    });
    const beds = short ? [profile[0],profile[1],profile[4],profile[5],profile[6]] : profile;
    const rows = beds.map(([y,w,c],i) => corners.map(([x,z,l]) => [
      x*w+lean*Math.max(0,y), y+(i>1?x*dip+z*.067:0), z*w, tint(c,l)
    ]));
    m.skin(rows,M.rock,false);
    m.cap(rows.at(-1),[lean*h,h+.053,0,rim],M.rock);
  }

  function shelf(m,q,world,large) {
    const n = large?48:23, r = large?20.5:13.9, h = large?3:1.75;
    const ring = Array.from({length:n}, (_,j) => {
      const a = TAU*j/n, f = r*q(.93,1.005);
      return [cos(a)*f,0,sin(a)*f*(large?.95:.82),q(.79,1.19)];
    });
    const layers = [[-4,.93,coal],[.12,.99,basalt],[h*.76,.985,basalt],[h,.921,tuff]];
    const rows = layers.map(([y,w,c]) => ring.map(([x,,z,l])=>[x*w,y,z*w,tint(c,l)]));
    m.skin(rows,M.rock,false);
    m.cap(rows.at(-1),[0,h,0,0x78605a],rubble);
    world.shoreline(m,rows[1],r,1);
    for(let i=0;i<n;i++) {
      const [x,,z] = ring[i];
      const high = h*q(.53,1.24);
      joint(m.at(x*.957,0,z*.957,i*.34),q,q(.93,1.45),high,false,.083,!large);
    }
    return m.at(0,h,0);
  }

  function magma(m,path) {
    // Break the incandescent ribbon into a hotter core and cooling
    // margins. The narrow, uneven crust tears open at the spill edge.
    const q = stream(9721+path[0][0]*374391+path.length);
    const trail = [path[0]];
    for(let i=1;i<path.length;i++) {
      const end = path[i], start = path[i-1];
      const steps = Math.ceil(hypot(end[1]-start[1],end[2]-start[2])/.857);
      for(let j=1;j<steps;j++) {
        const [x,y,z,w] = start.map((v,k)=>v+(end[k]-v)*j/steps);
        trail.push([x+w*q(-.174,.174),y,z,w*q(.827,1.19)]);
      }
      trail.push(end);
    }
    const rows = trail.map(([x,y,z,w],j) => {
      const a = trail[j-1] || trail[j], b = trail[j+1] || trail[j];
      const t = Math.atan2(a[1]-b[1],b[2]-a[2]);
      return Array.from({length:12},(_,i) => {
        const u = cos(i*TAU/12), f = -sin(i*TAU/12), d = f*w*.264;
        const c = Math.abs(u)>.8 ? 0x7d210e : i===9 ? (q()<.71?0xff9816:orange) :
          mix(0x9b1608,orange,q(.19,1));
        return [x+u*w,y+d*cos(t),z+d*sin(t),c];
      });
    });
    m.skin(rows,M.lava);
    for(let i=0;i<rows.length-1;i+=2) {
      const s = q()<.5?1:-1;
      const a=rows[i][9+s*2], b=rows[i+1][9+s*2];
      const p=rows[i][9+s], r=rows[i+1][9+s];
      m.tri(a,b,[(p[0]+r[0])*.5,(p[1]+r[1])*.5+.036,(p[2]+r[2])*.5+.036],0x592021,M.rock);
    }
  }

  function flame(m,h,n=6) {
    for(let i=0;i<n;i++) {
      const a = i*2.4, u = i?h*(.09+.056*cos(a)) : 0;
      const v = i?h*(.567+.22*cos(a*3)) : h, r = h*(i?.085:.154);
      m.at(u*sin(a),0,u*cos(a),a).turn([
        [-.06*h,r*.63,0xff4104],[v*.2,r,flare],[v*.36,r*.93,0xff9218,.26*r],
        [v*.63,r*.633,orange,-.48*r],[v*.81,r*.38,0xfb3c06,-.37*r],
        [v,r*.053,0xffa517,r*.61]
      ],7,M.lava);
    }
  }

  // Wind bends the crown about its base. The smaller tongues, blown in
  // the same direction, have a much shorter oscillation period.
  function hearth(m,world,h) {
    const crown = world.move(m,t=>[0,.13*sin(t*4.6),0,.38*sin(2*t),.105*sin(t*3),-.12+.11*sin(t*4)]);
    flame(crown,h,8);
    const q = stream(7752);
    for(let i=0;i<3;i++) {
      const sparks = world.move(m,t=>{
        const u=(t*.371+i/3)%1;
        return [u*u*1.58,u*10.283-.46,.182*sin(t*4),u*2.813+i,.07*cos(t*3)];
      });
      for(let j=0;j<7;j++) {
        const a = TAU*j/7, r = q(.106,.29)*h, y = q(-1.33,.342), x = sin(a)*r, z = cos(a)*r;
        sparks.rod([x,y,z],[x+.079,y+.216,z],.062,.026,j%3?flare:orange,M.light,3,true);
      }
    }
  }

  function fronds(m,q,h) {
    const top = .153*h;
    bend(m,[[0,-.7,0,h*.031],[h*.07,h*.43,0,h*.022],[top,h*.87,0,h*.019],
      [top,h,0,h*.019,0x597733]],0x684839,M.wood);
    for(let j=0;j<11;j++) {
      const a = j*2.4, w = h*q(.35,.566), d = j/11;
      const c = mix(0x235131,0x90b53c,d), f = m.at(top,h,0,a);
      const leaf = (t,s=0) => {
        const b = Math.sin(t*PI)*w*.16;
        return [s*b,w*(t*(.35+.85*d)-.868*t*t)-Math.abs(s)*b*.72,w*t*(1-.46*d)];
      };
      for(let i=0;i<6;i++) {
        const v = i/6;
        for(const s of both) {
          const root = leaf(v), tip = leaf(v+1/6), l = leaf(v+.026,s), u = leaf(v+.149,s);
          f.quad(root,tip,u,l,tint(c,q(.78,1.23)),50);
        }
      }
    }
  }

  // A cut-corner plinth and projecting mouldings, in half dimensions.
  function course(m,x,z,chamfer,profile,mat=ashlar) {
    const rows = profile.map(([y,offset,c]) => {
      const w = x+offset, d = z+offset, b = chamfer;
      return [[w,-d+b],[w,d-b],[w-b,d],[-w+b,d],[-w,d-b],[-w,-d+b],[-w+b,-d],[w-b,-d]]
        .map(([u,v])=>[u,y,v,c]);
    });
    m.skin(rows,mat,false);
    const [y,,c] = profile.at(-1);
    m.cap(rows.at(-1),[0,y,0,c],mat);
  }

  function lotus(m,r) {
    m.turn([[0,r*.62,umber],[r*.24,r*.54,gold],[r*.47,r*.56,copper],
      [r*.57,r*.731,straw],[r*.73,r*.96,copper],[r*.9,r*.982,gold],
      [r,r,copper],[r*1.045,r*1.019,straw],[r*1.09,r*.89,gold],
      [r*.97,r*.837,red]],24,M.metal);
    for(let i=0;i<16;i++) {
      const f = m.at(0,0,0,i*TAU/16);
      f.turn([[r*.448,r*.026,copper,0,r*.585],[r*.695,r*.148,gold,0,r*.899,.64],
        [r*.914,r*.113,straw,0,r*.984,.55],[r*1.179,r*.014,gold,0,r*1.045]],
        5,M.metal,false);
    }
    m.turn([[r*.934,r*.866,orange],[r*1.011,r*.84,flare]],20,M.lava);
  }

  function spire(m,levels) {
    course(m,2.52,2.52,.47,[[-.38,.16,coal],[.32,.16,tuff],[.5,-.137,basalt],
      [1.73,-.14,tuff],[1.97,.097,stone],[2.12,.09,basalt]]);
    const room = m.at(0,2.12,0);
    for(const s of both)for(const t of both) {
      const post = room.at(1.62*s,0,1.62*t);
      post.turn([[0,.41,tuff],[.45,.341,gold],[.65,.23,red],[3.14,.231,umber],
        [3.427,.409,gold],[3.51,.49,straw]],8,M.wood,false);
    }
    room.turn([[0,1.22,basalt],[.71,1.13,stone],[.9,1.38,gold],[1.1,.9,copper]],8,ashlar,false);
    flame(room.at(0,1.1,0),1.9,4);
    for(let i=0;i<levels;i++) {
      const d = 3.17-i*.44, f = room.at(0,3.54+i*2.54,0);
      // The sweep is highest at the four corners, lowest at each eave.
      const ring = (w,y,rise,c) => Array.from({length:24},(_,j) => {
        const a = j*PI/12, x = cos(a), z = sin(a), l = 1/Math.max(Math.abs(x),Math.abs(z));
        return [w*x*l,y+(l-1)*rise*2.414,w*z*l,c];
      });
      const eave = ring(d,.19,.82,gold);
      f.skin([ring(d*.66,-.16,.33,umber),ring(d-.01,.015,.82,copper),eave],M.metal,false);
      f.skin([eave,ring(d*.73,.596,.323,basalt),ring(d*.31,2.17,.06,0x564756)],tile,false);
      f.turn([[1.96,d*.439,umber],[2.29,d*.46,gold],[2.42,d*.328,red],[2.62,d*.33,umber]],4,M.wood,false,true,PI/4);
      for(const s of both)for(const t of both){
        const x = s*d,z = t*d;
        bend(f,[[.68*x,.89,.68*z,.12],[x,.95,z,.12],[x+.21*s,1.47,z+.21*t,.033]],gold,M.metal,4);
        if(levels===4 && t>0) {
          const bell = f.at(x*.931,.39,z*.931);
          bell.turn([[-1.371,.034,red],[-1.111,.189,copper],[-.673,.251,straw],
            [-.44,.151,orange],[-.411,.033,umber],[.382,.031,umber]],6,M.lava,false);
        }
      }
    }
    const crown = room.at(0,3.54+2.54*levels,0);
    crown.turn([[-.21,.87,umber],[.19,.71,straw],[.37,.64,red],[.77,.31,gold],
      [1.18,.54,copper],[1.61,.27,gold],[2.87,.041,straw]],9,M.metal);
  }

  function stair(m,rise,run,width,n) {
    const dy = rise/n, dz = run/n;
    for(let i=0;i<n;i++) {
      const z = run-dz*(i+.48);
      m.box(0,dy*(i+.33),z,width,dy*1.34,dz*1.04,i%4?stone:tuff,ashlar);
      m.box(0,dy*(i+.94),z+.502*dz,width+.02,.13*dy,.09,i%4?straw:gold,M.matte);
    }
    for(const s of both) {
      const x = s*(width*.5+.31);
      const a = [x,rise+.48,0], b = [x,.48,run];
      const flank = (x,h) => [[x,-.15,run],[x,-.15,0],[x,rise+h,0],[x,h,run]];
      for(const d of both)m.quad(...flank(x+d*.36,.48),d>0?tuff:stone,ashlar);
      m.rod(a,b,.49,.49,basalt,ashlar,8,true);
      m.rod([x,a[1]+.45,0],[x,.93,run],.18,.18,gold,M.metal,6,true);
      for(let j=0;j<=4;j++){
        const f = m.at(x,(1-j/4)*rise,run*j/4);
        f.box(0,.68,0,.81,1.59,.67,tuff,ashlar);
        f.turn([[1.39,.51,umber],[1.51,.58,gold],[1.66,.47,copper],[2.26,.058,straw]],6,M.metal,false);
        if(n>25)f.turn([[1.641,.361,red],[1.798,.275,orange],[2.237,.063,flare]],6,M.lava);
      }
    }
  }

  // Winged bronze finials also serve as spillways. The hot stream passes
  // through the gap between the beak and the lower jaw.
  function guardian(m) {
    course(m,.951,.81,.2,[[-.6,.24,basalt],[.44,.2,tuff],[.81,0,stone],[1.84,0,basalt]]);
    m.turn([[.71,.86,umber,0,.47],[.89,.93,gold,0,.73,.96],[1.11,.911,copper,0,.59]],8,M.metal);
    m.turn([[1.99,.951,copper,0,.46],[2.43,1.08,gold,0,.16],
      [3.05,.831,0xc8761d],[3.233,.53,straw]],8,M.metal);
    m.rod([0,2.3,.83],[0,1.821,1.94],.51,.059,straw,M.metal,6,true);
    for(const s of both) {
      orb(m,s*.606,2.531,.816,.256,.269,coal,M.rock,.7,7);
      orb(m,s*.606,2.573,.941,.137,.138,flare,M.light,.5,6);
      for(let j=0;j<3;j++) {
        const h = 2.2+j*.426;
        bend(m,[[s*.569,h,0,.226,umber],[s*(1.11-j*.161),h+.32,-.13,.263,gold],
          [s*(1.552-j*.381),h+.941,-.431,.034,straw]],gold,M.metal,5);
      }
    }
  }

  function sanctuary(m) {
    course(m,4.814,4.635,.95,[[0,.31,coal],[.39,.31,gold],[.65,.042,copper],
      [.92,.04,stone],[1.13,.229,straw]]);
    course(m,3.54,3.1,.61,[[1.11,.15,coal],[5.49,0,basalt],[5.78,.16,stone]]);
    for(let i=0;i<4;i++) {
      const wall = m.at(0,0,0,i*PI/2);
      const z = i%2?3.7:3.26;
      wall.box(0,3.243,z,2.956,4.271,.16,coal,M.wood);
      for(const s of both) {
        const f = wall.at(1.71*s,1.114,z+.36);
        f.box(0,2.131,0,.581,4.25,.84,0xb85d32,ashlar);
        f.box(0,2.131,.441,.16,4.25,.14,gold,M.metal);
        for(let l=0;l<=5;l++)f.box(0,.271+.735*l,.46,.694,.172,.31,straw,ashlar);
        wall.box(.665*s,3.23,z+.09,1.274,4.074,.12,umber,M.wood);
        for(let l=0;l<3;l++) {
          const y = 1.86+l*1.35;
          ledge(wall,.668*s,y,z+.155,.998,.999,.093,jade,M.metal);
          wall.rod([.668*s,y,z+.23],[.668*s,y,z+.38],.34,.311,gold,M.metal,4,true);
        }
      }
      wall.box(0,5.391,z+.45,4.27,.661,.83,copper,ashlar);
      wall.box(0,5.691,z+.531,4.75,.291,1.11,straw,ashlar);
      for(let l=-3;l<=3;l++){
        wall.rod([l*.56,5.381,z+.861],[l*.56,5.381,z+1.14],.241,.22,gold,M.metal,4,true);
      }
      const pier = wall.at(3.968,1.11,3.737);
      pier.turn([[0,.841,tuff],[.36,.782,straw],[.501,.592,umber],[.701,.613,gold],
        [.849,.498,jade],[3.493,.49,jade],[3.76,.598,gold],[4.12,.62,copper],[4.63,.88,stone]],
        8,ashlar,false);
      for(let j=0;j<8;j++){
        const edge = pier.at(0,0,0,j*PI/4);
        edge.rod([0,.72,.496],[0,3.64,.497],.068,.064,straw,M.metal,4);
      }
    }
    course(m,5,4.98,1.12,[[5.67,0,basalt],[5.98,.297,stone],[6.22,.297,gold],
      [6.36,-.31,umber],[6.78,-.31,copper],[7.29,-1.13,basalt],[7.48,-1.09,gold]]);
    for(let j=0;j<4;j++) {
      const f = m.at(0,6.15,0,j*PI/2);
      for(let i=-5;i<=5;i++) {
        const h = i%2?1.06:.676;
        f.turn([[0,.34,umber,i*.781,4.59],[.27,.41,gold,i*.781,4.66],
          [h,.032,straw,i*.781,4.72]],5,M.metal,false);
      }
    }
  }

  function temple(m,q,world) {
    const land = shelf(m,q,world,true);
    const altar = land.at(0,0,-2.61);
    for(let i=0;i<5;i++) {
      const f = altar.at(0,i*2.52,0), x = 12.35-1.59*i, z = 11.2-1.55*i;
      course(f,x,z,1.56,[[-.13,.118,coal],[.21,.13,basalt],[.47,-.06,tuff],
        [1.73,-.193,stone],[1.894,-.03,basalt],[2.052,.11,umber],
        [2.26,.152,copper],[2.379,.173,straw],[2.52,.092,tuff]]);
      for(let j=0;j<4;j++){
        const wall = f.at(0,0,0,j*PI/2);
        const w = j%2?z:x, d = j%2?x:z;
        const cells = Math.floor((w-1.66)/1.44), gap = (w-1.66)/cells;
        for(let l=-cells;l<cells;l++) {
          const u = gap*(l+.5);
          if(!j && Math.abs(u)<3.15)continue;
          const c = l%3 ? stone : tuff;
          ledge(wall,u,1.084,d-.19,gap*.946,1.188,.24,c,ashlar);
          face(wall,u,1.09,d+.061,gap*.71,.78,0x684738,ashlar);
          wall.rod([u,1.09,d+.045],[u,1.09,d+.222],.401,.249,l%2?gold:straw,M.metal,4,true);
        }
      }
    }
    stair(altar.at(0,0,5.192),12.6,14.22,5.13,54);
    for(const s of both) {
      spire(land.at(s*15.22,0,-3.36,.051*s),4);
      guardian(land.at(s*3.01,0,16.9));
      const spout = land.at(s*8.112,7.56,3.898);
      guardian(spout);
      magma(spout,[[0,1.35,.49,.611],[0,1.31,1.271,.661],[0,.881,2.13,.523],
        [.044,.025,2.516,.466],[.154,-1.79,2.633,.551],[.041,-2.347,3.75,.601],
        [-.06,-3.61,4.14,.522],[-.04,-4.906,4.582,.67],[.13,-5.112,5.308,.654],
        [.086,-7.371,5.966,.411],[-.35,-7.485,7.32,.82],[.06,-7.466,8.94,.761],
        [.74,-7.447,10.332,.622],[.68,-7.481,11.771,.878],[.41,-7.631,13.07,.842],
        [.37,-8.245,14.005,.818],[.3,-11.63,14.45,.456]]);
      for(let j=0;j<3;j++) {
        const x = s*(12.189+j*1.361), z = 10.77-j*1.78;
        fronds(land.at(x,0,z,s*(.971+j*1.49)),q,[5.7,9.38,7.22][j]);
      }
      for(let j=0;j<5;j++) {
        const x = s*(4.17+j*.235), z = 15.18-j*1.52;
        joint(land.at(x,0,z),q,.735,q(1.1,2.14));
      }
      adult(altar.at(s*2.27,12.616,4.05,s*.23),1.75,red,straw,s);
    }
    sanctuary(altar.at(0,12.6,0));
    const brazier = altar.at(0,20.07,0);
    lotus(brazier,4.04);
    for(const s of both) {
      bend(brazier,[[s*3.731,3.47,0,.351],[s*5.31,4.62,0,.249,straw],
        [s*6.124,4.15,0,.25],[s*5.99,3.01,0,.239],[s*4.771,1.941,0,.29],
        [s*2.489,1.86,0,.391,copper]],gold,M.metal,8);
    }
    hearth(brazier.at(0,3.973,0),world,8.51);
  }

  // A hollow crater with shared contours down the inside wall, liquid
  // surface and a visible spill notch. Hot veins follow its eroded ridges.
  function vent(m,q,r,h,n) {
    const rim = Array.from({length:n}, (_,j)=>{
      const a = TAU*j/n;
      return [cos(a),sin(a),q(.851,1.059),q(-.063,.113)-.263*Math.max(0,sin(a))**22];
    });
    const row = (y,w,c,s=0) => rim.map(([x,z,l,d]) => [
      x*w*r*l,(y+s*d)*h,z*w*r*l,tint(c,.73+l*.29)
    ]);
    const shell = [row(-.11,1,coal),row(.27,.861,basalt,.21),row(.64,.622,0x703639,.38),
      row(.763,.602,basalt,.606),row(1,.441,0x833732,1),row(.99,.356,0xff6532,1),
      row(.837,.327,red,.41)];
    m.skin(shell,M.rock,false);
    m.cap(shell.at(-1),[0,h*.898,0,flare],M.lava);
    for(let j=1;j<n;j+=3) {
      const bands = shell.slice(0,6).map((layer,i)=>{
        const [x,y,z] = layer[j], w = r*q(.008,.053), a = TAU*j/n;
        const f = (s,l,c)=>[x*l+w*s*sin(a),y+.023,z*l-w*s*cos(a),c];
        return [f(-1,1.009,red),f(.08,1.033,i%2?flare:orange),f(1,1.009,orange),f(0,.956,red)];
      });
      m.skin(bands,M.lava);
    }
  }

  function lavaShore(m,q,i,world) {
    if(i===2) {
      // The centre remains open to the tide under a collapsed ceremonial path.
      for(const s of both) {
        world.circle(m.at(8.9*s,0,0),5.41);
        for(let j=0;j<17;j++) {
          const d = 4.77*Math.sqrt(j/17), u = d*cos(j*2.4), v = d*sin(j*2.4);
          joint(m.at((9.6+u)*s,0,v),q,1.585,12.124-.963*d+q(-1.3,1.311));
        }
      }
      m.box(0,10.813,0,17,.91,4.3,basalt,ashlar);
      for(let j=0;j<15;j++) {
        const p = (a,w,z)=>[cos(a)*w,4.06+sin(a)*w,z];
        const a = PI*j/15,b = PI*(j+1)/15;
        for(const s of both)
          m.quad(p(a,5.84,2.25*s),p(a,7.15,2.25*s),p(b,7.15,2.25*s),p(b,5.84,2.25*s),
            j%2?stone:tuff,ashlar);
        m.quad(p(a,5.84,-2.25),p(a,5.84,2.25),p(b,5.84,2.25),p(b,5.84,-2.25),basalt,rubble);
        for(const s of both) {
          m.box(j-7,11.402,s*1.886,.963,.371,.41,stone,ashlar);
          if(j%2)m.box(j-7,12.084,s*1.886,.46,1.431,.49,copper,ashlar);
        }
      }
      for(const s of both) {
        m.box(0,12.81,s*1.886,13.86,.239,.36,stone,ashlar);
        fronds(m.at(9.6*s,11.33,-.36),q,5.72);
      }
      adult(m.at(-2.41,11.288,.631),1.66,straw,red,1);
      return;
    }
    const land = shelf(m,q,world,false);
    if(i===0) {
      // A broken lava tube cuts through organ pipes of black basalt.
      for(let t=-4;t<=4;t++)for(let j=0;j<3;j++){
        const v = 12.9+.76*t-1.75*j;
        joint(land.at(t*2.386,0,-4.2+2.11*j),q,1.508,
          Math.min(16.1,v+q(-1.79,.811)),Math.abs(t)<2,.05,j<2);
      }
      for(const s of both) {
        magma(land,[[s*.24,13.31,-4.98,.771],[s*.21,13.084,-2.336,.59],
          [s*.39,11.123,-.281,.71],[s*.605,10.45,1.31,.619],
          [s*.671,7.452,1.793,.637],[s*.732,.21,2.169,.651],
          [s*1.153,.14,4.812,.795],[s*2.737,.121,6.978,.904],
          [s*3.671,.16,9.109,1.037],[s*3.56,-.11,11.379,.875],[s*3.751,-3,11.7,.73]]);
      }
    } else if(i===1) {
      vent(land,q,10,9.7,29);
      const ash = world.move(land,t=>{
        const u = t%2.11;
        return [1.127*u,6.18+10.3*u-4.9*u*u,.621*u,u*2.13,u*.47];
      });
      for(let j=0;j<8;j++) {
        const x = q(-1.89,1.831),z = q(-1.16,1.153),w = q(.124,.466);
        ash.at(x,q(-.881,.66),z).turn([[-w,w*.466,orange],[0,w,flare],[w,w*.314,red]],5,M.lava,false);
      }
      for(let j=0;j<9;j++)
        joint(land.at(cos(j*.377)*9.11,0,sin(j*.377)*7.42),q,1.41,q(1.1,3.92),true);
    } else if(i===3) {
      // Twin halves of a split temple gate, inner edges unfinished.
      for(const s of both) {
        for(let t=0;t<6;t++) {
          const x = s*(5.921-.386*t),w = 3.34-.386*t;
          const f = land.at(x,t*2.04,-2.217);
          course(f,w,w,.51,[[0,.062,basalt],[.27,.06,stone],[1.62,-.13,tuff],
            [1.81,-.02,coal],[1.96,.28,gold],[2.04,.28,basalt]]);
          for(let l=-1;l<=1;l++)f.rod([l*w*.61,.94,w-.159],[l*w*.61,.94,w+.189],
            .422,.34,jade,M.metal,4,true);
        }
        land.at(3.958*s,12.19,-2.217).turn([[0,1.35,basalt],[.53,1.11,gold],
          [1.87,.39,copper],[2.38,.67,straw],[3.9,.05,gold]],7,M.metal,false);
        guardian(land.at(s*4.92,0,5.36));
        magma(land,[[s*4.95,1.386,5.892,.51],[s*4.95,1.21,6.841,.47],
          [s*4.98,.14,7.631,.523],[s*5.079,.115,9.648,.615],[s*4.79,-.116,11.04,.74],
          [s*4.899,-2.45,11.602,.731]]);
      }
    } else {
      const seat = land.at(-4.3,2.32,-1.23,.09);
      course(seat,3.33,3.33,.75,[[-2.49,.491,coal],[-1.733,.332,basalt],[-.22,.121,stone],[0,.164,gold]]);
      spire(seat,2);
      stair(seat.at(0,-2.32,3.511),2.32,4.89,3.04,13);
      for(let j=0;j<3;j++){
        const f = land.at(4.79+j*1.641,0,3.08-2.161*j,1.5*j);
        fronds(f,q,[8.78,12.731,7.59][j]);
      }
      adult(land.at(-1.08,0,5.78),1.75,orange,umber,1);
    }
  }

  function phoenix(m) {
    for(const s of both) {
      for(let j=0;j<7;j++){
        const x = s*(5.19-j*.448),y = 5.17+.693*j;
        bend(m,[[s*.25,3.84,0,.249,red],[s*1.89,4.32+j*.29,.09,.392,gold],
          [x*.759,y-.83,-.386,.388,j%2?orange:red],[x,y,-.294,.037,straw]],red,j%2?M.lava:M.metal);
      }
      for(let j=0;j<3;j++){
        const x = s*(.33+j*.734);
        bend(m,[[0,4,.34,.399,copper],[x*.74,2.33,.02,.427,orange],
          [x,.108+.43*j,-.33,.043,straw]],copper,M.metal,5);
      }
    }
    bend(m,[[0,2.16,.19,.076],[0,4,.84,.811,copper],[0,5.13,1.078,.976,gold],
      [.278,6.63,1.166,.379],[-.18,7.31,1.221,.424]],red,M.metal,8);
    orb(m,-.241,7.58,1.286,.648,.687,gold,M.metal);
    m.rod([-.531,7.56,1.41],[-1.76,7.133,1.646],.365,.037,straw,M.metal,6,true);
    for(const s of both)orb(m,-.376,7.72,1.286+s*.612,.137,.137,coal,M.glass,.52,6);
    for(let j=0;j<3;j++)m.rod([0,7.932,1.233],[.22+j*.52,9.22-j*.429,1.081],.169,.024,orange,M.lava,5,true);
  }

  atlas.add("volcano", {
    main:temple, shore:lavaShore, emblem:phoenix, view:{distance:64,x:3.7,angle:.2},
    barrier(m) {
      vent(m,stream(781),4.99,5.26,21);
      flame(m.at(0,4.339,0),3.7,6);
    }
  });

  // Ice grows along oblique cleavage planes. Its coloured core gives way
  // to a pale crust, with a different fracture on every upright prism.
  function prism(m,q,w,h,lean,c) {
    const n = 6, phase = q(0,TAU), split = q(.481,.716), dx = w*q(-.163,.163);
    const axes = Array.from({length:n}, (_,j)=>{
      const a = TAU*j/n+phase;
      return [cos(a)*w,sin(a)*w*q(.67,.886),q(.69,1.136),q(-.115,.11)];
    });
    const row = (y,f,t,b=0) => axes.map(([x,z,l,d])=>{
      const v = y+d*b;
      return [x*f+v*h*lean,v*h,z*f+dx*v,tint(t,l)];
    });
    const cut = row(.849,.78,mix(c,white,.43),.81);
    const rows = [row(-.46,.92,navy),row(.121,1,tint(c,.67)),row(split,.91,c,.67),
      row(split+.023,.92,mix(c,white,.53),.67),row(split+.051,.9,c,.67),cut];
    m.skin(rows,M.ice,false);
    const tip = [lean*h+w*.259,h,dx*.741,white];
    m.cap(cut,tip,M.ice);
    for(let i=0;i<6;i+=2){
      const a = cut[i], b = cut[(i+1)%6], d = rows[1][i];
      const p = s=>a.map((v,j)=>v+(b[j]-v)*s);
      m.tri(d,p(.057),a,mix(c,white,.69),M.light);
    }
  }

  function crystalBed(m,q,h,n,color) {
    prism(m,q,h*.135,h,.047,color);
    for(let j=1;j<=n;j++){
      const a = 2.4*j, d = h*(.094+.164*j/n), r = h*q(.049,.119);
      const c = j%3 ? mix(color,white,.09) : j%2 ? lilac : mint;
      prism(m.at(d*cos(a),0,d*sin(a),-a),q,r,h*q(.411,.79),q(.14,.37),c);
    }
  }

  function floe(m,q,world,r,d,h,c=cyan) {
    const n = r>15?43:25;
    const edge = Array.from({length:n},(_,i) => {
      const a = i*TAU/n, f = q(.89,1.022);
      return [f*r*cos(a),f*d*sin(a),q(-.13,.09),q(.78,1.123)];
    });
    const row = (y,w,t,s=1) => edge.map(([x,z,u,l])=>[x*w,h*(y+u*s),z*w,tint(t,l)]);
    const foot = row(.033,1,tint(c,.751),.44), crest = row(.891,.912,frost,.56);
    m.skin([row(-2.97,.92,navy),foot,row(.481,.94,c),row(.52,.929,white),
      row(.63,.944,c),crest],M.ice,false);
    const top = row(1,.861,white,0);
    m.skin([crest,top],M.snow);
    m.cap(top,[0,h,0,white],M.snow);
    world.shoreline(m,foot,r,1);
    for(let j=0;j<n;j+=2) {
      const [x,z] = edge[j];
      const w = q(.44,1.198), v = h*q(.25,.68);
      m.at(x*.981,0,z*.981,j*1.64).turn([[-2,w,c],[.063,w,frost],
        [v*.89,w*.861,white,.121,0,.81],[v,w*.731,white,.153,0,.74]],5,M.ice,false);
    }
    return m.at(0,h,0);
  }

  function rail(m,w,n,color=vermilion) {
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,.51,0,.071,1.081,.076,color,M.metal);
    for(const y of [.498,1.053])m.box(0,y,0,w+.093,.073,.086,color,M.paint);
  }

  function gantry(m,h,tiers) {
    // All four sides meet in the same tapering corner rails.
    const d = y=>1.139-.708*y/h;
    for(let j=0;j<4;j++) {
      const f = m.at(0,0,0,j*PI/2);
      for(let i=0;i<tiers;i++) {
        const a = h*i/tiers, b = h*(i+1)/tiers, color = i%2?white:vermilion;
        const u = d(a), v = d(b);
        f.rod([u,a,u],[v,b,v],.098,.097,color,M.paint,6);
        f.rod([-v,b,v],[v,b,v],.068,.068,color,M.paint,4);
        for(const s of both)f.rod([s*u,a,u],[-s*v,b,v],.043,.044,color,M.paint,4);
      }
    }
    m.box(0,h,0,1.16,.128,1.16,navy,M.metal);
    m.rod([0,h,0],[0,h+1.816,0],.083,.049,white,M.metal,6);
    orb(m,0,h+1.867,0,.221,.243,0xff4121,M.light,1,7);
    for(let i=0;i<3;i++) {
      const y = h*(.691+i*.113), f = m.at(0,y,0,i*PI*.52);
      f.box(0,0,.769,3.718,.088,.09,steel,M.metal);
      for(const s of both)f.box(s*1.721,0,.77,.1,.869,.116,white,M.metal);
    }
  }

  function lab(m,w,d,h,n,color,door=-1) {
    // Insulated panels sit on a raised steel underframe. Deep seals around
    // the glazing separate its warm interiors from the cold siding.
    m.box(0,.18,0,w+.13,.53,d+.12,navy,M.metal);
    m.box(0,h/2,0,w,h,d,color,M.paint);
    m.box(0,h-.19,0,w+.161,.22,d+.159,navy,M.metal);
    m.box(0,h+.016,0,w+.389,.23,d+.36,white,M.snow);
    for(let j=0;j<4;j++) {
      const f = m.at(0,0,0,j*PI/2);
      const span = j%2?d:w, z = (j%2?w:d)*.5, count = j%2?Math.max(2,Math.floor(d/2)):n;
      const gap = span/count;
      f.box(0,.581,z,span,.165,.143,white,M.paint);
      for(let i=0;i<count;i++) {
        const x = (i+.5-count/2)*gap;
        f.box(x-gap*.5,.48*h,z,.115,.89*h,.14,steel,M.metal);
        if(!j && i===door) {
          ledge(f,x,1.53,z,1.845,2.973,.141,navy,M.metal);
          ledge(f,x,1.51,z+.131,1.542,2.78,.09,white,M.paint);
          face(f,x,2.073,z+.238,1.091,.967,navy,M.glass);
          f.box(x+.591,1.113,z+.27,.061,.635,.143,steel,M.metal);
          f.box(x,3.098,z+.198,.931,.18,.342,mint,M.light);
          continue;
        }
        const u = gap*.761, v = h*.378;
        ledge(f,x,.537*h,z,u+.171,v+.229,.113,navy,M.metal);
        face(f,x,.537*h,z+.123,u,v,(i+2*j)%5===0?0x477395:0xffb95c,
          (i+2*j)%5===0?M.glass:M.light);
        f.box(x,.537*h,z+.139,.079,v,.074,navy,M.metal);
        f.box(x,.627*h,z+.16,u,.079,.081,navy,M.metal);
        f.box(x,.537*h-v*.5-.062,z+.136,u+.282,.093,.237,frost,M.paint);
      }
    }
  }

  function reflector(m,world) {
    // The azimuth bearing carries the entire fork. Both trunnions on the
    // elevation axis stay coincident with their cheeks as the dish tips.
    const az = t=>.587+.866*sin(.226*t);
    const fork = world.move(m,t=>[0,0,0,az(t)]);
    const dish = world.move(m,t=>[0,0,0,az(t),-.551-.165*sin(t*.297)]);
    fork.turn([[-6.06,3.54,navy],[-5.691,3.54,white],[-5.33,3.162,steel],[-4.86,3.09,navy]],
      24,M.metal,false);
    for(const s of both) {
      const side = fork.at(s*2.311,0,0);
      side.box(0,-2.671,0,.951,4.997,1.861,steel,M.metal);
      side.box(s*.471,-2.381,0,.148,4.596,.586,white,M.paint);
      for(const d of both) {
        side.rod([0,-4.886,d*1.71],[0,-.561,d*.529],.296,.217,white,M.metal,6,true);
      }
      side.rod([s*(-.73),0,0],[s*.68,0,0],1.203,1.196,navy,M.metal,16,true);
      side.rod([s*.672,0,0],[s*.811,0,0],.94,.939,vermilion,M.paint,16,true);
      side.rod([s*.81,0,0],[s*.89,0,0],.606,.606,white,M.metal,12,true);
      for(let i=0;i<10;i++) {
        const y = .783*sin(i*TAU/10), z = .783*cos(i*TAU/10);
        side.rod([s*.801,y,z],[s*.92,y,z],.086,.082,steel,M.metal,5,true);
      }
    }
    dish.rod([-2.672,0,0],[2.672,0,0],.641,.64,white,M.metal,14,true);
    dish.rod([0,0,-1.747],[0,0,2.05],1.019,1.693,navy,M.metal,18,true);
    dish.box(0,0,-1.781,2.461,2.41,.551,vermilion,M.paint);
    // Offset from the pivot, z = z0 + r²/4f. The ribs follow the same
    // parabola as the jointed reflector skin, and meet at the feed.
    const R = 10.831, sectors = 36, f = 8.16;
    const point = (r,a,d=0)=>[cos(a)*r,sin(a)*r,2.124+r*r/(4*f)+d];
    const bands = [.81,2.91,4.93,6.94,8.941,R];
    for(let i=0;i<sectors;i++) {
      const a = i*TAU/sectors, b = (i+1)*TAU/sectors;
      for(let j=1;j<bands.length;j++) {
        const u = bands[j-1], v = bands[j];
        const c = [white,0xc0e0f5,0xd4eafa,0xf5fbff][(i+3*j)%4];
        dish.quad(point(u,a),point(v,a),point(v,b),point(u,b),c,M.paint);
        dish.quad(point(u,b,-.22),point(v,b,-.22),point(v,a,-.22),point(u,a,-.22),steel,M.metal);
        dish.rod(point(u,a),point(v,a),.055,.052,frost,M.metal,4);
        dish.rod(point(v,a),point(v,b),.047,.047,steel,M.metal,4);
        if(i%2===0) {
          dish.rod(point(u,a,-.33),point(v,a,-.33),.14,.134,white,M.metal,5);
          dish.rod(point(u,a,-.41),point(v,a,-1.109),.077,.076,frost,M.metal,4);
          dish.rod(point(u,a,-1.109),point(v,a,-1.109),.124,.113,steel,M.metal,5);
        }
      }
      dish.quad(point(R,a),point(R,a,-.726),point(R,b,-.726),point(R,b),i%9?white:vermilion,M.paint);
      dish.rod(point(R,a),point(R,b),.123,.125,mint,M.light,6);
      if(i%2===0) {
        const u = 8.96;
        const back = point(u,a,-1.109);
        dish.rod([1.1*cos(a),1.1*sin(a),.31],back,.162,.114,steel,M.metal,6);
        dish.rod(back,point(u,a+2*TAU/sectors,-1.109),.14,.14,white,M.metal,5);
        dish.rod(back,point(R,a,-.325),.085,.087,navy,M.metal,5);
      }
    }
    const focus = 2.124+f;
    dish.rod([0,0,1.86],[0,0,2.531],1.287,1.136,navy,M.metal,18,true);
    dish.rod([0,0,focus-1.446],[0,0,focus+.023],1.294,.529,steel,M.metal,18,true);
    dish.rod([0,0,focus-.184],[0,0,focus+.994],.684,.686,vermilion,M.paint,18,true);
    dish.rod([0,0,focus+.992],[0,0,focus+1.354],.697,.433,white,M.metal,18,true);
    orb(dish,0,0,focus+1.437,.202,.191,flare,M.light,1,8);
    for(let j=0;j<4;j++) {
      const a = PI/4+PI*j/2, x = .416*cos(a), y = .416*sin(a);
      for(const s of both) {
        dish.rod(point(9.685,a+s*.142),[x,y,focus+.137],.116,.078,navy,M.metal,6);
        dish.rod(point(9.685,a+s*.142),[x,y,focus-1.279],.048,.043,white,M.metal,5);
      }
    }
  }

  function foundation(m) {
    const c = (i,y,r)=>[r*cos(TAU*i/12),y,r*sin(TAU*i/12)];
    m.turn([[-.17,4.98,navy],[.389,4.98,white],[.74,4.21,steel],
      [3.91,2.88,steel],[4.32,3.63,navy],[4.55,3.77,white],[4.81,3.77,vermilion],
      [4.989,3.49,navy]],24,M.metal,false);
    for(let j=0;j<12;j++) {
      m.rod(c(j,.31,4.926),c(j,4.63,3.61),.159,.141,white,M.metal,6);
      for(const s of both)m.rod(c(j,.5,4.731),c(j+s,4.5,3.467),.083,.084,frost,M.metal,4);
    }
  }

  function fieldCrew(m,coat,s=1) {
    adult(m,1.8,coat,navy,s);
    orb(m,0,1.644,-.044,.181,.18,coat,M.fabric,.96,7);
    m.box(0,1.64,.134,.269,.093,.064,navy,M.glass);
    m.box(0,1.171,-.196,.402,.551,.211,steel,M.fabric);
  }

  function access(m,h,n) {
    const rise = h/n, run = n*.344;
    for(let j=0;j<n;j++)m.box(0,(j+1)*rise-.079,run-.344*(j+.5),2.464,.158,.361,steel,M.metal);
    for(const s of both) {
      const x = s*1.18;
      for(const y of [-.141,.51,1.029])m.rod([x,y,run],[x,h+y,0],
        y<0?.153:.057,y<0?.154:.057,y<0?navy:orange,M.paint,5,true);
      for(let j=0;j<=n;j+=3)m.box(x,j*rise+.459,run-.344*j,.078,1.169,.087,orange,M.paint);
    }
  }

  function weatherVane(m,world) {
    const rotor = world.move(m,t=>[0,0,0,t*2.71]);
    for(let j=0;j<3;j++) {
      const arm = rotor.at(0,0,0,j*TAU/3);
      arm.rod([0,0,0],[1.648,0,0],.066,.061,steel,M.metal,5);
      arm.rod([1.467,0,-.237],[1.467,0,.223],.136,.433,vermilion,M.paint,9);
      arm.rod([1.467,0,.217],[1.467,0,.297],.442,.441,white,M.metal,9,true);
    }
    orb(rotor,0,0,0,.226,.221,orange,M.metal,1,7);
  }

  function tractor(m) {
    for(const s of both) {
      // A low tracked snow groomer with flanged wheels and a plough.
      const track = m.at(0,0,s*.931);
      track.box(0,.521,0,3.966,.971,.609,navy,M.matte);
      for(let j=0;j<5;j++) {
        const x = (j-2)*.945;
        track.rod([x,.524,-.342],[x,.524,.342],.486,.486,navy,M.matte,9,true);
        track.rod([x,.524,s*.332],[x,.524,s*.391],.322,.312,steel,M.metal,8,true);
        track.rod([x,.524,s*.384],[x,.524,s*.42],.183,.178,gold,M.paint,6,true);
      }
      for(let j=0;j<15;j++)track.box((j-7)*.268,.969,0,.141,.161,.743,0x354956,M.matte);
    }
    m.box(0,1.293,0,4.27,.618,2.079,vermilion,M.paint);
    m.box(.736,1.962,0,1.958,1.094,1.989,navy,M.glass);
    m.box(.739,2.565,0,2.137,.189,2.217,white,M.snow);
    m.box(-1.222,1.693,0,1.63,.439,1.927,orange,M.paint);
    m.box(2.746,.481,0,.206,.93,3.52,gold,M.paint);
    orb(m,.227,2.767,0,.178,.181,orange,M.light,1,7);
    for(const s of both) {
      m.box(-.12,2.061,s*.986,.142,.96,.167,vermilion,M.paint);
      m.box(1.64,2.061,s*.986,.142,.96,.167,vermilion,M.paint);
      m.box(2.14,1.438,s*.76,.135,.172,.336,straw,M.light);
      m.rod([1.62,1.217,s*.746],[2.748,.392,s*1.206],.097,.097,steel,M.metal);
    }
  }

  function station(m,q,world) {
    const land = floe(m,q,world,20.48,18.96,2.61);
    const deck = land.at(-1.024,2.116,-1.741);
    for(let i=-3;i<=3;i++) {
      for(const s of both) {
        const x = i*4.477, z = s*5.87;
        deck.box(x,-1.333,z,.61,2.443,.61,steel,M.metal);
        deck.box(x,-1.994,z,1.473,.427,1.472,navy,M.metal);
        if(i<3)deck.rod([x,-2.14,z],[x+4.477,-.19,z],.143,.141,frost,M.metal,5);
      }
    }
    deck.box(0,-.224,0,28.46,.449,14.578,steel,M.metal);
    deck.box(0,-.038,0,28.65,.103,14.678,white,M.snow);
    lab(deck.at(-3.872,0,-.518),19.866,10.784,4.933,8,0x285684,6);
    lab(deck.at(9.59,0,-1.325),6.917,8.726,4.32,3,vermilion,1);
    lab(deck.at(9.59,4.467,-1.325),6.889,8.668,3.917,3,vermilion);
    const top = deck.at(-4.489,5.067,-1.152);
    foundation(top);
    reflector(top.at(0,11.027,0),world);
    for(const s of both) {
      rail(deck.at(s*14.024,0,0,s*PI/2),14.439,10,white);
      rail(deck.at(-4.6,0,s*7.116),18.86,13);
    }
    rail(deck.at(11.25,0,7.116),5.497,4);
    access(deck.at(6.642,-2.116,7.216),2.116,12);
    deck.ladder(11.917,3.241,0,8.721,straw);
    for(let i=0;i<5;i++){
      const vent = deck.at(3.564,5.162,i*1.36-4.044);
      vent.turn([[0,.448,navy],[.215,.442,white],[.403,.33,steel],[1.049,.32,frost],
        [1.124,.467,navy],[1.328,.411,white]],8,M.metal,false);
    }
    deck.box(-8.72,4.308,4.978,7.881,.989,.132,navy,M.metal);
    relief(deck.at(-8.72,3.906,5.061),"NORD-12",.747,white,M.light);
    const roof = deck.at(11.26,8.51,-1.33);
    gantry(roof,14.71,7);
    for(const s of both)for(const d of both) {
      roof.rod([s*.711,9.98,d*.711],[s*3.06-1.67,0,d*3.878],.042,.042,steel,M.metal,3);
      roof.box(s*3.06-1.67,.171,d*3.878,.46,.384,.46,steel,M.metal);
    }
    fieldCrew(deck.at(1.141,.03,5.694,.309),vermilion);
    fieldCrew(deck.at(2.269,.03,5.788,-.914),gold,-1);
    fieldCrew(land.at(-.693,0,10.219,.758),vermilion);
    tractor(land.at(-6.134,0,10.891,.227));
    crystalBed(land.at(-16.563,0,4.69),q,7.77,7,mint);
    crystalBed(land.at(13.293,0,7.962),q,6.136,6,lilac);
    crystalBed(land.at(15.31,0,-6.933),q,8.91,6,cyan);
    const mast = deck.at(-12.931,5.076,-3.16);
    mast.rod([0,0,0],[0,4.92,0],.149,.108,white,M.metal,7,true);
    weatherVane(mast.at(0,4.82,0),world);
  }

  function iceBridge(m,q,world) {
    // The arch is a broken shelf, sliced transversely. Its inside and
    // outside walls meet at the same irregular lip above the channel.
    for(const s of both) {
      const foot = m.at(9.19*s,0,0);
      floe(foot,q,world,5.089,6.869,1.398);
      for(let j=0;j<3;j++)
        prism(foot.at(s*(1.3-j),1.259,3.591+j*.911,.491*j),q,1.38,7.21-j*1.377,.19,s<0?lilac:cyan);
    }
    const slab = Array.from({length:31},(_,j)=>{
      const a = PI*j/30, c = cos(a), s = sin(a), t = q(.86,1.089);
      const p = (r,z,shade)=>[r*c,r*s*1.121+1.031,z+.6*sin(3*a),shade];
      const h = 12.491*t, v = 6.426*t, d = q(2.681,4.123);
      return [p(v,d*.713,cyan),p(v+.74,d,mint),p(h-.36,d*.827,0x6199d1),p(h,d*.617,white),
        p(h,-d*.678,white),p(h-.543,-d,frost),p(v+.36,-d*.75,lilac),p(v,-d*.648,steel)];
    });
    m.skin(slab.slice().reverse(),M.ice,false);
    for(let j=3;j<28;j++) {
      const [x,y,z] = slab[j][0];
      const h = q(.8,2.511);
      for(let i=0;i<3;i++) {
        const u=x+i*.173,v=z-i*.511;
        m.rod([u,y+.511,v],[u,y-h*(1-.18*i),v],.219,.018,i?frost:white,M.ice,5);
      }
    }
    for(let j=0;j<4;j++) {
      const [x,y,z] = slab[10+j*3][3];
      prism(m.at(x,y-1.071,z-1.182),q,1.089,q(2.38,3.441),-.321,j%2?mint:lilac);
    }
  }

  function radome(m) {
    m.turn([[-.17,5.27,navy],[.328,5.31,white],[3.851,5.312,steel],
      [4.23,5.589,frost],[4.424,5.286,navy]],18,M.metal,false);
    for(let i=0;i<18;i++) {
      const f = m.at(0,0,0,i*TAU/18);
      if(!i) {
        f.box(0,1.615,5.25,1.75,3.21,.241,vermilion,M.paint);
        f.box(0,2.383,5.418,1.128,.756,.177,navy,M.glass);
      } else {
        f.box(0,2.427,5.252,1.551,1.863,.186,navy,M.metal);
        face(f,0,2.427,5.362,1.313,1.641,i%3?straw:frost,M.light);
      }
    }
    // Offset triangular rows meet at a shallow snow cap. A second,
    // continuous shell is visible through the gaps between insulated panels.
    const n = 16, R = 6.33, h = 8.116;
    const rings = Array.from({length:9},(_,i) => Array.from({length:n},(_,j) => {
      const a = TAU*(j+.5*i)/n, b = -.641+2.031*i/8;
      return [R*cos(a)*cos(b),h+R*sin(b),R*sin(a)*cos(b),steel];
    }));
    m.skin(rings,M.metal,false);
    const plate = (a,b,c,t) => {
      const lift = p=>p.map((e,i)=>(e-(i===1?h:0))*.941+
        ((a[i]+b[i]+c[i])/3-(i===1?h:0))*.087+(i===1?h:0));
      m.tri(lift(a),lift(b),lift(c),t,M.paint);
    };
    for(let i=0;i<8;i++)for(let j=0;j<n;j++){
      const k = (j+1)%n, a = rings[i], b = rings[i+1];
      plate(a[j],b[j],a[k],(i+j)%3?white:frost);
      plate(a[k],b[j],b[k],(i+j)%4?frost:white);
    }
    m.cap(rings.at(-1),[0,h+R,0,white],M.snow);
  }

  function seal(m,s) {
    m.turn([[-.149,.21,slate],[.078,.61,0x514f57,0,0,1.992],
      [.466,.53,0x7d7a80,0,.19,1.613],[.603,.151,steel,0,.27]],8,M.matte);
    orb(m,0,.531,.899,.341,.37,0x596371,M.matte,.95,8);
    orb(m,0,.481,1.134,.236,.163,0xa9a59e,M.matte,.669,7);
    for(const d of both){
      m.rod([0,.198,-.622],[d*.334,.041,-1.624],.261,.133,slate,M.matte,5,true);
      m.rod([d*.39,.309,.5],[d*.811,.081,.236*s],.159,.088,slate,M.matte,5,true);
      orb(m,d*.168,.622,1.141,.054,.051,coal,M.glass,.62,5);
    }
  }

  function polarShore(m,q,i,world) {
    if(i===1)return iceBridge(m,q,world);
    if(i===4) {
      // A tilted pressure ridge and two detached seal haul-outs.
      const shelf = floe(m.at(-.779,0,-3.73,-.17),q,world,11.19,4.21,1.873,lilac);
      for(let j=-4;j<=4;j++) {
        const h = 8.56+5.312*cos(j*.586);
        prism(shelf.at(j*2.243,0,q(-1.31,1.27)),q,2.252,h,-.33,j%2?lilac:cyan);
      }
      for(const s of both) {
        const ledge = floe(m.at(s*5.083,0,s>0?5.012:7.291,s*.42),q,world,4.761,3.56,1.306);
        seal(ledge.at(-1.679,0,-.111,s*.82),s);
        seal(ledge.at(.939,0,.621,-s*.411),s);
      }
      return;
    }
    const land = floe(m,q,world,14.136,11.14,1.939);
    if(i===0) {
      crystalBed(land.at(-2.973,0,-1.89),q,16.284,13,lilac);
      crystalBed(land.at(6.224,0,1.83),q,11.668,9,mint);
      crystalBed(land.at(-8.041,0,4.973),q,5.483,5,cyan);
    } else if(i===2) {
      const hut = land.at(-3.621,0,0,.208);
      lab(hut,9.976,5.149,3.773,4,0xe36a1c,2);
      gantry(land.at(5.261,0,-1.21),13.619,6);
      for(const s of both) {
        const x = s*2.78;
        hut.rod([x,3.746,0],[x,6.374,0],.131,.098,white,M.metal,6);
        weatherVane(hut.at(x,6.416,0),world);
      }
      fieldCrew(hut.at(1.411,0,4.12),red);
      crystalBed(land.at(7.138,0,4.016),q,6.925,6,lilac);
    } else {
      radome(land.at(-2.341,0,-.671));
      crystalBed(land.at(6.571,0,.071),q,10.346,8,cyan);
      crystalBed(land.at(-8.17,0,4.73),q,6.864,6,lilac);
      fieldCrew(land.at(-1.231,0,6.231),vermilion);
    }
  }

  // Tilt each orbital plane about a different line through the centre.
  function orbit(m,r,tilt,axis,bore,color,n) {
    const p = a => {
      const x = r*cos(a), y = r*sin(a)*sin(tilt), z = r*sin(a)*cos(tilt);
      return [x*cos(axis)-y*sin(axis),y*cos(axis)+x*sin(axis),z];
    };
    for(let i=0;i<n;i++)
      m.rod(p(TAU*i/n),p(TAU*(i+1)/n),bore,bore,i%7?color:white,M.light,6);
    return p;
  }

  function planet(m) {
    const core = m.at(0,4.521,0);
    const bands = [steel,0x196181,0x638dad,0x213f7b,0x124572,0x592fa6,0x492484,
      0x715ba1,0x346591,0x15879b,steel];
    core.turn(bands.map((c,i)=>{
      const a = (i/(bands.length-1)-.5)*3.041;
      return [3.23*sin(a),3.431*cos(a),c];
    }),18,M.light);
    const arc = orbit(core,5.336,.251,.421,.184,0x1ccb94,36);
    orbit(core,4.691,.251,.421,.101,0x9664db,30);
    orb(core,...arc(.456),.831,.831,white,M.snow,1,10);
    orb(core,...arc(3.776),.467,.465,0xf5bd56,M.metal,1,7);
  }

  function gyroscope(m) {
    const core = m.at(0,4.717,0);
    m.turn([[0,2.579,navy],[.32,2.615,steel],[.603,2.123,mint],[1.049,1.411,navy]],12,M.metal,false);
    for(const s of both) {
      orbit(core,4.071,1.049,s*.871,.298,s<0?0x148b78:0x7d3db7,30);
      m.rod([s*.99,.69,0],[s*2.38,1.761,0],.307,.223,steel,M.metal,6,true);
    }
    orb(core,0,0,0,1.547,1.55,cyan,M.ice,1,12);
    orbit(core,1.901,.089,0,.211,white,22);
    for(const s of both)core.rod([0,s*1.197,0],[0,s*3.592,0],.382,.099,white,M.metal,7,true);
  }

  atlas.add("aurora", {
    main:station, shore:polarShore, emblem:planet, barrier:gyroscope,
    view:{distance:64,x:2.06}
  });
})();
