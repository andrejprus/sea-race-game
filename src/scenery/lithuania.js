(() => {
  "use strict";
  const kit = SeaRace.sceneryKit;
  const { TAU, M, pine, forms: { radial, ring, orb, ray }, buildings: { hall, frame, clock },
    botany: { grove, tree, reeds, bloom, crag }, fittings: { pole, cage, wheel } } = kit;
  const both = [-1, 1], yellow = 0xffc42c, green = 0x006947, red = 0xc12738;
  const chalk = 0xfff7de, brick = 0xb34227, slate = 0x21394b, wood = 0x854529, glass = 0x156988;

  // Shoreline, landmark colours, obstacle envelope and the five sightings
  // along each lap. Signed stations select opposite banks in both directions.
  const ports = {
    vilnius: [
      [yellow, 0x99381f, 0x799a46, 2.01, 3.2, [17,-46,79]],
      ["harbor", "pine", [["balloon",7],["wharf",-21],["villas",44],["mill",-69],["balloon",83]]],
      ["pillar", .79, "shelf", 0xa58463, 0x579739],
    ],
    kaunas: [
      [0x67e4d8, 0x226866, 0x94af52, 2.16, 3.54, [-18,52,-86]],
      ["harbor", "harbor", [["wharf",6],["mill",-27],["villas",41],["sail",-60],["taxi",90]]],
      ["sail", .73, "roots", 0xc5ac86, 0x537b37],
    ],
    panevezys: [
      [0xff7530, 0x773736, 0x789550, 2.17, 2.91, [21,-42,-84]],
      ["industrial", "pine", [["lodge",7],["terminal",-24],["wharf",47],["mill",-70],["trawler",86]]],
      ["dock", .69, "shelf", 0x877666, 0x326753],
    ],
    alytus: [
      [chalk, 0x489c96, 0x53865c, 2.22, 3.18, [-16,-49,88]],
      ["pine", "pine", [["lodge",-9],["wharf",22],["balloon",-43],["lodge",67],["hut",-89]]],
      ["timber", 1.21, "roots", 0x7d7e63, 0x14613a],
    ],
    druskininkai: [
      [0x67df40, 0x15725b, 0x64865a, 2.05, 3.76, [19,53,-80]],
      ["pine", "harbor", [["hut",9],["lodge",-29],["ferris",45],["lodge",-68],["wharf",81]]],
      ["grove", 1.06, "fang", 0x878e72, 0x19563e],
    ],
    trakai: [
      [0xff6435, 0x9f2421, 0x69a648, 2.03, 3.68, [-17,48,82]],
      ["pine", "pine", [["sail",6],["lodge",-26],["wharf",48],["sail",-61],["lodge",87]]],
      ["timber", .82, "shelf", 0x917455, 0x387039],
    ],
    siauliai: [
      [yellow, 0xa86519, 0xb39646, 2.25, 3.1, [20,-52,-83]],
      ["harbor", "pine", [["balloon",-8],["stadium",21],["mill",-40],["wharf",64],["bleachers",-85]]],
      ["arena", .66, "fan", 0xc9a96f, 0x6f9328],
    ],
    zarasai: [
      [0x65dfff, 0x335889, 0x93c5db, 2.08, 3.37, [-19,44,86]],
      ["pine", "ice", [["lodge",8],["ice",-27],["observatory",42],["lodge",-71],["wharf",88]]],
      ["crystal", .95, "shards", 0xa2bac3, 0x2a6672],
    ],
    palanga: [
      [0xffab1c, 0xb85a16, 0xd9bf82, 2.29, 2.94, [16,49,-83]],
      ["dunes", "pine", [["sail",-6],["lighthouse",26],["wharf",-41],["ferris",63],["sail",-84]]],
      ["sail", .72, "shelf", 0xdbc799, 0x73893b],
    ],
    klaipeda: [
      [0x39e3fd, 0x962d27, 0x72836c, 2.21, 3.66, [-22,-50,81]],
      ["harbor", "industrial", [["lighthouse",6],["cargo",-25],["wharf",49],["sail",-62],["terminal",86]]],
      ["dock", .78, "basalt", 0x7f8486, 0x426e5b],
    ],
  };
  for (const [id, [site, destination, coast]] of Object.entries(ports)) {
    const [accent, roof, ground, radius, top, stations] = site;
    const [gate, relief, reef, stone, foliage] = coast;
    SeaRace.places.sites[id] = { accent, roof, ground, radius, top, stations };
    kit.destinations[id] = destination;
    const skyline = id === "palanga" ? ["dunes", [4, 11]] : ["pine", [5, 15]];
    SeaRace.coasts.styles[id] = { gate, relief, reef, stone, foliage, skyline };
  }

  SeaRace.places.sites.palanga.waterLevel = 0;
  SeaRace.places.sites.alytus.waterLevel = 0;
  SeaRace.places.sites.klaipeda.waterLevel = -.92;

  function banner(m, h, width) {
    pole(m, h + .4, slate, .14);
    for (const [i, color] of [yellow, green, red].entries()) {
      const y = h - i * width / 5, low = y - width / 5;
      const panel = [[0,y,0], [0,low,0], [width,low,.1], [width,y,.1]];
      m.quad(...panel, color, M.flag);
      m.quad(...panel.reverse(), color, M.flag);
    }
  }

  function turret(m, r, h, color) {
    m.turn([[0,r,brick],[h-1,r,brick],[h,r+.4,color],[h+.25,r+.65,color],
      [h+r*1.65,.18,color]], 10, M.paint, false);
    radial(m, 10, f => f.box(0, h - 2.8, r - .06, .52, 1.88, .22, slate));
    pole(m.at(0,h+r*1.65,0), 1.4, yellow, .16);
  }

  function wagon(m, color) {
    m.box(0, 2.9, 0, 8.6, 3.1, 4.2, color, M.paint);
    m.box(0, 4.6, 0, 9.2, .4, 4.6, slate, M.metal);
    for (const side of both) {
      for (let x = -3; x <= 3; x += 2)
        m.box(x, 3.25, 2.1 * side, 1.4, 1.2, .13, 0xffd883, M.light);
      for (const x of both)
        m.rod([x*2.7,1,1.9*side], [x*2.7,1,2.25*side], .86, .86, slate, M.metal, 10, true);
    }
  }

  function pavilion(m, roof) {
    for (const x of both) for (const z of both) pole(m.at(x*2.8,0,z*2.8), 5, chalk, .23);
    m.turn([[4.8,4.7,roof],[5.3,4.7,roof],[8.6,.19,roof]], 4, M.paint, false, true, TAU / 8);
  }

  function dial(m, r) {
    ring(m, 0, 0, 0, r, .14 * r, yellow);
    ray(m, 0, 0, .1, r*.8, r*1.6, yellow, M.light, 12);
    orb(m, 0, 0, .2, r*.55, r*.55, 0xff7c14);
  }

  Object.assign(kit.architecture, {
    // Gediminas' octagonal tower, its tricolour and the remains of the wall.
    vilnius(m) {
      m.turn([[0,17,0x596e35],[5,14,0x8db23a],[8,10,0x97be4c]], 12, M.rock, false);
      const tower = m.at(-2,8,1);
      tower.turn([[0,8,0x946d53],[3,7.6,brick],[15,7.4,brick],[15.4,7.8,slate],
        [16.4,7.8,brick]], 8, M.matte, false, true, TAU/16);
      radial(tower, 8, face => {
        for (const y of [3.2,8.2,14.4]) face.box(0,y,7.09,5.87,.32,.38,0xe29c63);
        for (const y of [5,10.6]) {
          face.box(0,y,7.08,1.75,2.9,.26,slate);
          face.rod([0,y+1.4,6.9],[0,y+1.4,7.22],.87,.87,slate,M.paint,10,true);
        }
        face.box(0,17,7.1,5.9,1.1,.38,brick);
      });
      banner(tower.at(0,16,0), 10, 7.5);
      for (let i=0;i<5;i++) m.box(9+i,5,6-3*i,2,5+i,3.2,i&1?brick:0x9b4432);
    },
    // The white town hall spire at the confluence.
    kaunas(m, style, world, q) {
      hall(m.at(0,0,-3),23,9,13,chalk,red,2);
      const a=m.at(0,0,4);
      a.turn([[0,6,chalk],[14,6,chalk],[15,6.4,slate],[16,5.4,chalk],[21,5.4,chalk],
        [22,5.7,green],[24,3.2,chalk],[29,3.2,chalk],[30,4,green],[32,2.4,green],
        [38,.15,green]],8,M.paint,false,true,TAU/16);
      radial(a,4,f=>{
        clock(f.at(0,18.3,5.1),2.27);
        f.box(0,26.4,3.05,1.55,3,.25,slate);
        f.box(0,8.5,5.56,2,4.1,.24,glass,M.glass);
      });
      orb(a,0,38.3,0,.7,.7,yellow);
      for (const s of both) tree(m.at(s*13,0,5),6,4,0x65943d,q);
    },
    panevezys(m, style, world) {
      hall(m.at(-2,0,-4),22,7,9,0xf5c373,style.roof);
      hall(m.at(-2,0,-3),8,11,9,0xffdb94,style.roof,3);
      clock(m.at(-2,9,1.7),2);
      for (const s of both) m.box(0,.1,8+s*1.45,34,.24,.31,slate,M.metal);
      const train = world.move(m.at(0,.16,8), t=>[6*Math.sin(.47*t),0,0]);
      wagon(train.at(-4.9,0,0),green);
      wagon(train.at(4.9,0,0),red);
      m.rod([14,0,4],[14,10,4],.28,.28,slate,M.metal);
      m.box(12,9.1,4,5,1.2,.6,red);
      orb(m,14,10,4,.86,.86,0x73ffe6,M.light);
    },
    alytus(m) {
      // Twin ribs and vertical hangers of the White Rose bridge.
      for (const s of both) {
        const point = i => [i * 1.94, 3 + 15 * (1 - (i/10)**2), s*3.1];
        for (let i=-10;i<10;i++) {
          m.rod(point(i),point(i+1),.69,.69,chalk,M.metal);
          if (i%2 && i!==-9 && i!==9)
            m.rod(point(i),[i*1.94,8,s*3.1],.13,.13,slate,M.metal);
        }
        m.box(0,8.8,s*3,40,.35,.37,0xf9cd73,M.light);
        m.box(s*16,3,0,4,9,8,0xb8c1ad,M.rock);
        crag(m.at(s*16,0,0),5,3.8,0x69795d);
      }
      m.box(0,7.6,0,40,.9,6.5,chalk,M.metal);
      for (const x of both) bloom(m.at(x*15,7,0),2,3.2,chalk,9);
    },
    druskininkai(m, style, world, q) {
      for (const s of both) {
        frame(m.at(s*14,0,-2),22,3.2,slate);
        m.box(s*14,22,-2,3,.6,10,style.accent);
        const z=3*s-2;
        m.rod([-14,22,z],[14,22,z],.13,.13,slate,M.metal);
        const car = world.move(m.at(0,22,z), t=>[s*11.4*Math.sin(.54*t),0,0,0,0,.034*s*Math.cos(.54*t)]);
        car.box(0,-1.7,0,.26,3.4,.28,slate,M.metal);
        car.box(0,-5,0,5.4,4.6,3.6,s>0?style.accent:yellow);
        car.box(0,-4.7,0,5.6,2.8,3.9,glass,M.glass);
        car.box(0,-4.7,0,.22,2.9,4,slate);
        for (let j=0;j<3;j++) pine(m.at((5+j*3)*s,0,7),q(8,14),q);
      }
    },
    trakai(m, { roof }) {
      hall(m.at(0,0,-3),22,12,12,brick,roof,3);
      m.box(0,3.4,6,25,6.8,2,brick);
      for (const s of both) {
        turret(m.at(12*s,0,6),4.6,12,roof);
        turret(m.at(11*s,0,-9),3.7,15,roof);
        for(let i=0;i<4;i++) m.box(s*(2.5+i*2),7.1,6,1.2,1.5,2,brick);
      }
      turret(m.at(0,0,1),5.2,21,roof);
      m.box(0,2.3,7,4.1,4.6,.4,wood,M.wood);
      banner(m.at(0,29.4,1),6,5.5);
    },
    // The solar clock, with a gilded archer at the head of the gnomon.
    siauliai(m) {
      m.turn([[0,15,0xc6aa72],[1,15,0xe8c891],[1.3,13,0xe8c891]], 24, M.rock);
      radial(m,12,f=>f.box(0,1.42,11,.59,.22,3.8,slate));
      m.turn([[1,3.4,slate],[3,2.4,slate],[4,1.4,yellow],[19,.9,yellow],[20,2.1,slate],
        [21,2.1,yellow]],10,M.metal);
      const a=m.at(0,21,0);
      const limb=(p,q,r=.42)=>a.rod([...p,0],[...q,0],r,r*.75,yellow,M.metal,7,true);
      for(const s of both) limb([s*2,0],[0,4],.55);
      limb([0,4],[.6,7],.89);
      orb(a,.7,8.2,0,.92,1,yellow,M.metal);
      limb([.5,6.6],[-2.8,7.3]);
      limb([-2.8,7.3],[.4,7.7]);
      limb([.5,6.6],[5,7.6]);
      ring(a,0,7.6,0,5,.22,yellow,M.metal,-1.2,1.2,16);
      for(const s of both)limb([1.81,7.6+s*4.66],[.4,7.7],.1);
      limb([-.5,7.65],[6.8,7.65],.12);
      a.tri([6.7,7,0],[8.5,7.65,0],[6.7,8.3,0],yellow,M.metal);
    },
    zarasai(m) {
      const n=32;
      for(let j=0;j<n;j++){
        const point=(k,r,y)=>[r*Math.sin(k*TAU/n),y,r*Math.cos(k*TAU/n)];
        for(const r of [10.6,14]){
          const a=point(j,r,12),b=point(j+1,r,12);
          m.rod(a,b,.47,.47,0x36665e,M.metal);
          m.rod(a,point(j,r,14),.12,.12,chalk,M.metal);
          m.rod(point(j,r,14),point(j+1,r,14),.16,.16,0x97eaff,M.light);
          if(!(j%4))m.rod(point(j,r-3,0),a,.53,.42,slate,M.metal);
        }
        m.quad(point(j,10.6,12),point(j+1,10.6,12),point(j+1,14,12),point(j,14,12),wood,M.wood);
      }
      for(let j=0;j<20;j++)m.box(-8+j*.8,1+j*.56,4,1.1,.69,3.1,chalk);
      banner(m.at(0,12,-12),9,7);
    },
    palanga(m) {
      for (let j=-4;j<=4;j++){
        const x=4*j;
        for(const side of both) {
          m.box(x,3,side*2.7,.64,9,.64,wood,M.wood);
          m.box(x,7.5,side*2.75,.32,2.7,.32,chalk);
          if (j<4) m.rod([x,.2,side*2.7],[x+4,6.3,side*2.7],.26,.26,wood,M.wood);
        }
        if(!(j%2)) {
          pole(m.at(x,6,-2.7),7,slate,.17);
          orb(m,x,13,-2.7,.84,1.1,0xffd070,M.light);
        }
      }
      m.box(0,6.4,0,37,1,6.2,wood,M.wood);
      for (const s of both)m.box(0,8.65,s*2.7,36,.4,.4,chalk);
      m.box(14,6.4,-5,7,1,14,wood,M.wood);
      for(const s of both) m.box(14+s*2.7,2.1,-10,.8,10,.8,wood,M.wood);
      pavilion(m.at(14,6.8,-8),red);
      // Amber sun sign on the rail.
      pole(m.at(-4,6,-2.5),6,slate);
      dial(m.at(-4,13,-2.5),3.2);
    },
    klaipeda(anchor, style, world) {
      const m = world.move(anchor, t => [0, .28*Math.sin(t*.85), 0, 0, .026*Math.sin(t*.65), .02*Math.cos(t*.65)]);
      // Three masts, horizontal yards, bowed canvas and a long bowsprit.
      const keel=[[-17,4],[-14,1],[-9,0],[11,0],[18,6]];
      for (const side of both) {
        for(let i=0;i<keel.length-1;i++){
          const [a,y]=keel[i],[b,z]=keel[i+1];
          m.quad([a,y,2*side],[b,z,2*side],[b,7,4.1*side],[a,7,4.1*side],chalk,M.paint);
          m.box((a+b)*.5,6.5,4.1*side,b-a,.68,.24,slate);
        }
        for(let i=-6;i<=6;i++)orb(m,2*i,5.6,3.95*side,.36,.36,yellow,M.light);
      }
      m.quad([-17,4,-2],[-17,4,2],[-17,7,4.1],[-17,7,-4.1],chalk,M.paint);
      m.quad([18,6,-2],[18,6,2],[18,7,4.1],[18,7,-4.1],chalk,M.paint);
      m.box(0,7,0,34,.52,8.2,wood,M.wood);
      m.rod([11,6,0],[22,10,0],.46,.21,wood,M.wood);
      for (let i=-1;i<=1;i++) {
        const mast=m.at(i*10,7,0),h=i===0?27:i>0?22:19;
        mast.rod([0,0,0],[0,h,0],.39,.17,slate,M.metal);
        for (const s of both) mast.rod([0,h-.6,0],[s*7,0,s*3.7],.08,.08,wood,M.wood);
        for(let j=0;j<3;j++){
          const y=h-3-j*(h-5)/3,w=3.1+j*.55,low=y-(h-6)/3;
          mast.rod([-w-.4,y,0],[w+.4,y,0],.17,.17,wood,M.wood);
          for(const s of both)
            mast.quad([s*w,y,0],[s*(w-.4),low,.3],[0,low,1.7],[0,y,.7],chalk,M.fabric);
        }
      }
      banner(m.at(-14,7,0),8,5.2);
    },
  });

  // Shorter silhouettes at the water's edge keep the route readable.
  Object.assign(kit.reserves, {
    vilnius(m,s,q) {
      grove(m,q,5,(f,i)=>tree(f,q(6,9),q(2,4),i%2?0xd3692b:0xecaa27,q));
      crag(m,4,4,0x9b6246);
    },
    kaunas(m,s,q) {
      grove(m,q,4,f=>tree(f,6,3,0x74a240,q),7);
      pavilion(m,s.roof);
    },
    panevezys(m,s,q) {
      reeds(m,q,21,4,0xb87730);
      for(const t of both) m.box(0,.35,t*1.6,15,.41,.42,slate,M.metal);
      wagon(m.at(0,.45,0),s.roof);
    },
    alytus(m,s,q) {
      grove(m,q,9,(f,i)=>bloom(f,q(1.7,4.7),i?1.7:3.3,chalk,7));
    },
    druskininkai(m,s,q) {
      grove(m,q,6,(f,i)=>pine(f,q(9,17),q,i===0));
      reeds(m,q,12,2,0x94b932);
    },
    trakai(m,s,q,i) {
      reeds(m,q,17,3.4,0xc58339);
      if (i%2) turret(m,3.4,6,s.roof);
      else grove(m,q,4,f=>tree(f,6,3.5,0x69a236,q));
    },
    siauliai(m,s,q) {
      grove(m,q,9,f=>bloom(f,q(3,6),2,yellow,9));
    },
    zarasai(m,s,q) {
      grove(m,q,5,f=>pine(f,q(7,14),q,true));
      crag(m,3,4,0xccf5ff,1,M.ice);
    },
    palanga(m,s,q) {
      reeds(m,q,24,2.4,0xeacf93);
      grove(m,q,5,f=>crag(f,2.2,q(2,5),0xff9618,.7,M.paint),5);
    },
    klaipeda(m,s,q) {
      grove(m,q,6,f=>crag(f,3,q(3,5),0x756964));
      m.turn([[0,2.3,chalk],[5,2,red],[9,1.75,chalk],[13,1.6,red],
        [13.5,2.2,slate],[15.4,1.8,yellow],[16,2.2,slate],[18,.2,red]],10,M.paint,false);
    },
  });

  Object.assign(kit.fittings.barriers, {
    vilnius(m) {
      m.turn([[0,3.2,brick],[5,3.2,brick],[5.3,3.7,slate],[6.2,3.7,brick]],8,M.paint,false);
      radial(m,8,f=>f.box(0,3.3,3.05,.73,1.9,.38,slate));
      banner(m.at(0,6,0),4,4);
    },
    kaunas(m) {
      m.box(0,3,0,6,7,3,chalk);
      clock(m.at(0,4,1.55),2.65);
      m.turn([[6,4,green],[10,.25,green]],6,M.metal,false);
    },
    panevezys(m) {
      wheel(m.at(0,4,0),3.7,red,9);
      m.box(0,.45,0,8,1.25,4,slate);
    },
    alytus(m) { bloom(m,4,4,chalk,8,M.paint); },
    druskininkai(m,s) {
      m.box(0,3,0,6,6,5,s.accent);
      m.box(0,3.7,0,6.2,3.2,5.2,glass,M.glass);
      ring(m,0,7,0,1.65,.42,slate);
    },
    trakai(m,s) { turret(m,3.6,5,s.roof); },
    siauliai(m) { pole(m,5,slate); dial(m.at(0,5,0),3); },
    zarasai(m) { cage(m,3.1,6,0x24b8c6,10); ring(m,0,7,0,2,.41,chalk); },
    palanga(m) { crag(m,4.6,7.2,0xff8a0a,1.9,M.paint); },
    klaipeda(m) {
      pole(m,9,slate,.62);
      m.box(0,6,0,7,1,.8,slate);
      ring(m,0,9,0,1.5,.44,yellow);
      ring(m,0,5,0,4,.63,slate,M.metal,Math.PI,TAU);
    },
  });

  Object.assign(kit.emblems.models, {
    vilnius(s) {
      s.block(0,3.8,7.8,7.6,brick);
      for(const x of [-2,0,2]) s.block(x,4.6,1,2.4,slate,.6);
      for(const [i,c] of [yellow,green,red].entries())s.block(0,10-i,8,1,c);
    },
    kaunas(s) {
      s.block(0,3,5,6,chalk);
      s.plate(green,[-3,6,0,11,3,6]);
      s.oval(0,3.6,2,2,yellow,.52);
      s.bar(0,3.6,.02,5,.25,slate,.25,1.9);
      s.bar(0,3.6,1.3,3.2,.27,slate,.25,1.9);
    },
    panevezys(s) {
      s.block(0,4,10,3,green);
      s.block(-3,7,4,4,red);
      s.block(-3,7,2.3,2.4,chalk,.6);
      s.block(3,6.6,1.7,2.7,slate);
      for(const x of [-3,0,3])s.oval(x,2,1.37,1.37,yellow,.6);
    },
    alytus(s) {
      for(let j=0;j<7;j++){
        const a=TAU*j/7;
        s.oval(3*Math.sin(a),5+3*Math.cos(a),1.85,1.91,chalk);
      }
      s.oval(0,5,2,2,yellow,1);
    },
    druskininkai(s) {
      s.bar(-6,8,6,10,.37,slate);
      s.bar(0,9,0,5,.38,slate);
      s.block(0,3.5,8,6,0x79d127);
      for (const x of both) s.block(1.7*x,4.3,2.7,2.5,glass,.6);
    },
    trakai(s) {
      s.block(0,2,9,4,brick);
      for(const x of [-4,0,4]){
        const h=x?5:7;
        s.block(x,h/2,3,h,brick);
        s.plate(red,[x-2,h,x,h+3.4,x+2,h]);
        s.block(x,h-1.6,.9,1.8,chalk,.7);
      }
    },
    siauliai(s) {
      for(let i=0;i<12;i++){
        const a=TAU*i/12;
        s.bar(2.7*Math.cos(a),5+2.7*Math.sin(a),5*Math.cos(a),5+5*Math.sin(a),.49,yellow,.16);
      }
      s.oval(0,5,2.65,2.65,0xff8217);
    },
    zarasai(s) {
      s.arc(0,5,4,0x27dbef,.65);
      s.arc(0,5,2.7,chalk,.32);
      for(const x of both)s.bar(5*x,0,2*x,8,.35,slate,.22,.85);
    },
    palanga(s) {
      s.plate(yellow,[-5,6,-3,9,3,9,5,6,0,0]);
      s.plate(0xf8720d,[-2,6,0,9,2,6,0,.4],1);
      s.bar(-5,6,5,6,.22,chalk,.22,1.6);
    },
    klaipeda(s) {
      s.bar(0,2,0,10,.35,yellow);
      s.plate(chalk,[-.6,3,-.6,9,-4.7,3]);
      s.plate(0x20c7ff,[.6,3,.6,8,4.7,3]);
      s.plate(red,[-5.7,2.5,5.7,2.5,3.9,0,-3.9,0]);
    },
  });
})();
