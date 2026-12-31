(() => {
  "use strict";
  const kit = SeaRace.sceneryKit;
  const {
    TAU,
    M,
    tint,
    forms: { radial, orb, ring, ray },
  } = kit;
  const ivory = 0xffefcf,
    iron = 0x284256,
    gold = 0xffba39,
    glass = 0x22607f,
    lamp = 0xffdd88,
    wood = 0x8c4c28;
  const both = [-1, 1],
    pi = Math.PI;
  function panel(m, x, y, z, w, h, color, mat = M.matte) {
    const l=x-w*.5, r=x+w*.5, b=y-h*.5, t=y+h*.5;
    m.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],color,mat);
  }
  function hall(m, w, h, d, c, cap, floors = 2) {
    const trim=kit.mix(c,ivory,.62), dark=tint(c,.6);
    const storey=h/floors, height=Math.min(3.14,storey*.767);
    const door=Math.min(w*.41,3.8);
    const plaster=kit.shore?.stucco ?? M.matte;
    m.box(0,h*.5,0,w,h,d,c,plaster);
    m.box(0,.27,0,w+.18,.54,d+.18,dark,kit.shore?.ashlar ?? M.rock);
    m.box(0,h-.09,0,w+.46,.22,d+.46,tint(iron,.68),M.metal);
    m.box(0,h+.17,0,w+.87,.35,d+.87,cap,M.metal);
    m.box(0,h+.39,0,w+.34,.12,d+.34,trim);
    radial(m,4,(side,index)=>{
      const span=index%2?d:w, z=(index%2?w:d)*.5;
      const count=Math.max(2,Math.round((span-.86)/2.52));
      const pitch=(span-.75)/count, win=pitch*.73, high=Math.min(storey*.56,3.59);
      side.box(span*.5-.19,h*.5,z+.068,.31,h-.24,.16,trim);
      for(let i=0;i<floors;i++){
        const y=storey*(i+.54);
        for(let j=0;j<count;j++){
          const x=(j-(count-1)*.5)*pitch;
          if(!i&&!index&&Math.abs(x)<(door+win)*.5)continue;
          const value=.73+.46*(.5+.5*Math.sin(13.81*j+i*57.17+index*27));
          panel(side,x,y,z+.022,win+.22,high+.23,dark);
          panel(side,x,y,z+.051,win,high,tint(glass,value),51);
          panel(side,x,y+high*.24,z+.083,win,.086,trim);
          if(win>1.3)panel(side,x,y,z+.091,.084,high,trim);
        }
        if(i||index)side.box(0,y-high*.5-.132,z+.131,span-.42,.145,.29,trim);
      }
    });
    m.box(0,height*.5,d*.5+.09,door+.34,height+.26,.25,iron,M.metal);
    for(const dir of both){
      panel(m,dir*door*.248,height*.53,d*.5+.227,.438*door,.87*height,0x243b43,M.glass);
      panel(m,dir*.086,height*.44,d*.5+.27,.061,.55,lamp,M.metal);
    }
    m.box(0,height+.23,d*.5+.36,door+.77,.17,.81,cap,M.metal);
  }

  // A square timber pavilion. Its four hips meet the same ridge on every
  // level. The turned-up corners carry a bell and a lantern on a short cord.
  function pavilion(m, roof, accent) {
    const jade=kit.mix(roof,0x15353c,.5), red=kit.mix(accent,0x671917,.46);
    const shadow=0x291e1a, bronze=0xad7337, trim=0xe7bd70, base=0x9f9282;
    const stone=kit.shore?.ashlar ?? M.rock, tile=kit.shore?.tile ?? M.paint;
    m.box(0,.49,0,17.4,1.04,17.4,base,stone);
    m.box(0,1.09,0,17.72,.23,17.72,ivory,stone);
    radial(m,4,side=>{
      for(let j=0;j<6;j++){
        const height=1.2-.2*j;
        side.box(0,height*.5,9.036+.355*j,4.4,height,.36,base,stone);
      }
      for(const s of both) {
        side.rod([s*2.35,1.17,8.66],[s*2.35,.13,10.94],.25,.25,ivory,stone,4,true);
        side.box(s*2.35,1.58,8.65,.42,.81,.42,ivory,stone);
      }
    });
    for(let storey=0;storey<4;storey++){
      const top=storey===3;
      const level=m.at(0,1.21+storey*6.28,0);
      const r=6.18-1.11*storey, deck=r+1.49, span=deck+2.03;
      const high=top?4.03:4.39;
      level.box(0,high*.5,0,r*2,high,r*2,shadow,M.wood);
      level.box(0,high-.19,0,deck*2+.44,.39,deck*2+.44,red,M.wood);
      if(storey){
        level.box(0,-.17,0,deck*2+.52,.35,deck*2+.52,0x653123,M.wood);
        level.box(0,-.037,0,deck*2+.647,.092,deck*2+.647,bronze,M.metal);
      }
      radial(level,4,side=>{
        const bays=top?3:5, size=2*r/bays;
        for(let i=0;i<bays;i++){
          const x=(i-(bays-1)*.5)*size;
          const open=i===(bays-1)/2;
          panel(side,x,1.88,r+.031,size-.21,3.42,open?0x201c19:0xd9b57a,open?M.wood:51);
          panel(side,x,3.54,r+.044,size-.15,.72,0x2d594a,M.paint);
          panel(side,x,3.48,r+.06,size-.36,.19,bronze,M.metal);
          if(!open){
            panel(side,x,.58,r+.06,size-.19,1.12,red,M.wood);
            for(let j=-1;j<=1;j++){
              panel(side,x+size*j*.21,2.1,r+.079,.087,2.18,red,M.wood);
              panel(side,x,2.16+j*.56,r+.086,size-.16,.091,red,M.wood);
            }
          }
          side.box(x+size*.5,high*.5,r+.126,.24,high,.26,tint(red,.8),M.wood);
        }
        for(const y of [1.01,3.2,3.88]){
          if(!storey&&y<2)continue;
          side.box(0,y,r+.142,2*r+.22,.126,.22,bronze,M.wood);
        }
        const rail=deck-.068;
        for(const s of both) {
          const part=storey?deck:deck-1.87;
          const center=s*(deck-part*.5);
          for(const y of [.34,.86]){
            side.box(center,y,rail,part,.122,.17,y<.5?red:bronze,M.wood);
          }
          for(let j=0;j<4;j++)side.box(s*(deck-part*j/3),.473,rail,.114,.95,.135,red,M.wood);
        }
        const posts=top?4:6;
        for(let i=0;i<posts-1;i++){
          const x=(2*i/(posts-1)-1)*(deck-.39);
          const pillar=side.at(x,0,deck-.39);
          pillar.turn([[0,.261,base],[.27,.268,base],[.34,.192,bronze],[.46,.17,red],
            [high-.86,.156,red],[high-.74,.22,bronze],[high-.57,.22,red]],7,M.wood,false,false);
          pillar.box(0,high-.55,0,.68,.269,.56,0x175c55,M.wood);
          pillar.box(0,high-.33,.14,1.02,.185,.88,bronze,M.wood);
        }
        // Swept tile rows, including a dark underside and brass drip edge.
        const end=top?.12:r-1.05;
        const point=(u,v)=>{
          const w=span+(end-span)*v;
          const rise=(top?4.25:1.75)*v*v+.47*v;
          return [u*w,high+rise+.91*u**4*(1-v),w];
        };
        for(let col=0;col<10;col++){
          const a=col*.2-1,b=a+.2;
          const u=point(a,0),v=point(b,0);
          const low=(p,y)=>[p[0],p[1]-y,p[2]];
          side.quad(low(u,.17),low(v,.17),v,u,bronze,M.metal);
          side.quad(low(u,.17),[a*r,high-.31,r],[b*r,high-.31,r],low(v,.17),shadow,M.wood);
          for(let row=0;row<4;row++){
            const s=row*.25,t=s+.25;
            side.quad(point(a,s),point(b,s),point(b,t),point(a,t),tint(jade,.91+.041*row),tile);
          }
        }
        for(let j=0;j<4;j++)side.rod(point(1,j*.25),point(1,(j+1)*.25),.126,.132,bronze,M.metal);
        const eave=point(1,0);
        side.rod(eave,[span+.38,eave[1]+.65,span+.38],.146,.041,trim,M.metal);
        const lamp=side.at(span-.39,high-.41,span-.39);
        lamp.rod([0,.66,0],[0,1.12,0],.047,.048,bronze,M.metal,4);
        lamp.turn([[-.86,.05,bronze],[-.44,.15,gold],[-.27,.34,0xb52114],
          [.23,.34,0xff6038],[.44,.15,red],[.66,.08,bronze]],8,M.paint);
        lamp.turn([[-.126,.348,0xff9935],[.068,.348,0xff6234]],8,M.light,false,false);
      });
    }
    const crown=m.at(0,28.76,0);
    crown.rod([0,-.39,0],[0,3.67,0],.176,.041,bronze,M.metal,8);
    for(let i=0;i<5;i++){
      const y=.21+i*.55;
      crown.turn([[y,.65-.087*i,bronze],[y+.21,.38-.05*i,trim],[y+.33,.09,gold]],10,M.metal);
    }
    orb(crown,0,3.47,0,.189,.29,trim,M.metal);
  }
  function drum(m, r, h, c, cap, n = 12) {
    m.turn(
      [
        [0, r, c],
        [h * 0.69, r, c],
        [h * 0.7, r, glass],
        [h - 0.8, r, glass],
        [h - 0.65, r + 0.6, cap],
        [h, r + 0.6, cap],
      ],
      n,
      M.paint,
      false,
    );
    radial(m, n, (f) => {
      f.box(0, h * 0.84, r, 0.36, h * 0.3, 0.4, ivory);
      f.box(0, h * 0.45, r * 0.98, Math.min(1.48, r * 0.46), h * 0.3, 0.48, glass, M.glass);
    });
  }
  function tent(m, r, y, h, c, n = 8) {
    m.turn(
      [
        [y, r, c],
        [y + 0.6, r, c],
        [y + h, 0.44, tint(c, 1.24)],
      ],
      n,
      M.paint,
      false,
      true,
      pi / n,
    );
    m.rod([0, y + h, 0], [0, y + h + 2.6, 0], 0.36, 0.09, gold, M.metal);
  }
  function wheel(m, r, n, c, b = 0.44) {
    ring(m, 0, 0, 0, r, b, c, M.metal, 0, TAU, n);
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n;
      m.rod([0, 0, 0], [r * Math.cos(a), r * Math.sin(a), 0], 0.24, 0.17, c, M.metal);
    }
    m.rod([0, 0, -1.7], [0, 0, 1.6], 0.97, 0.97, gold, M.metal, 12, true);
  }
  function clock(m, r) {
    m.rod([0, 0, -0.2], [0, 0, 0.1], r, r, ivory, M.light, 24, true);
    ring(m, 0, 0, 0.1, r, 0.42, gold);
    for (let i = 0; i < 12; i++)
      m.box(0.8 * r * Math.cos((i * pi) / 6), 0.8 * r * Math.sin((i * pi) / 6), 0.32, 0.42, 0.49, 0.28, iron);
    m.rod([0, 0, 0.48], [0.44 * r, 0.27 * r, 0.48], 0.3, 0.21, iron, M.metal);
    m.rod([0, 0, 0.48], [-0.41 * r, 0.54 * r, 0.48], 0.24, 0.14, iron, M.metal);
  }
  function frame(m, h, w, c) {
    for (const s of both)
      for (const t of both) {
        m.rod([s * w, 0, t * w], [s * w * 0.58, h, t * w * 0.58], 0.55, 0.42, c, M.metal);
        m.rod([s * w, 0, t * w], [-s * w * 0.58, h, t * w * 0.58], 0.23, 0.23, c, M.metal);
      }
    m.box(0, h, 0, w * 1.6, 0.8, w * 1.6, c);
  }
  function flag(m, h, c) {
    m.rod([0, 0, 0], [0, h, 0], 0.22, 0.14, iron, M.metal);
    m.tri([0, h, 0], [0, h - 3, 0], [6, h - 1, 0], c, M.flag);
  }
  function spin(world, m, speed) {
    return world.move(m, (t) => [0, 0, 0, 0, 0, t * speed]);
  }
  kit.buildings = { hall, drum, flag, frame, clock, spin };
  kit.architecture = {
    karst(m, { roof, accent }) {
      pavilion(m,roof,accent);
    },
    coral(m, { accent, roof }) {
      drum(m, 12, 10, ivory, roof);
      orb(m, 0, 10, 0, 10, 10, 0x33c6d9, M.glass);
      radial(m, 10, (f) => f.rod([0, 8, 11], [0, 21, 3], 0.65, 0.3, ivory, M.paint));
      // School of fish above the aquarium.
      for (const s of [-1, 0, 1]) {
        const f = m.at(s * 6, 25 - s * s * 3, 0);
        f.rod([0, -6, 0], [0, 0, 0], 0.18, 0.18, iron, M.metal);
        orb(f, 0, 0, 0, 3.3, 1.9, accent, M.paint, 0.39);
        f.tri([-2, 0, 0], [-5, 2, 0], [-5, -2, 0], gold, M.metal);
        orb(f, 1.6, 0.48, 1, 0.37, 0.37, iron);
      }
    },
    harbor(m, { accent, roof }) {
      hall(m, 26, 10, 12, ivory, roof);
      const f = m.at(-4, 0, 1);
      hall(f, 11, 26, 12, accent, ivory, 4);
      radial(f, 4, (g) => clock(g.at(0, 20, 6.3), 4.15));
      tent(f, 9, 26, 10, roof, 4);
    },
    mangrove(m, { roof, accent }) {
      for (const s of both) {
        const f = m.at(7 * s, s > 0 ? 6 : 11, 0, s * 0.21);
        radial(f, 6, (g) => g.rod([0, -11, 6], [0, 1, 5], 0.49, 0.4, wood, M.wood));
        drum(f, 5.9, 7, accent, wood, 8);
        tent(f, 8.2, 7, 8, roof);
        f.ladder(0, 6, -6, 1);
        radial(f, 7, (g) => orb(g, 0, 6.2, 7, 0.6, 1, 0xff6821, M.light));
      }
      m.rod([-7, 11, 6], [7, 6, 6], 0.69, 0.69, wood, M.wood);
    },
    canyon(m, { accent, ground }) {
      hall(m, 26, 13, 14, ground, ivory);
      for (const s of both) {
        const f = m.at(s * 10, 0, 1);
        drum(f, 5, 21, 0xc96b42, ivory, 8);
        radial(f, 8, (g) => g.box(0, 22, 4.6, 2.1, 2.3, 1.75, ground));
        flag(f.at(0, 21, 0), 9, accent);
      }
      ring(m, 0, 6, 7.5, 4, 0.63, ivory, M.rock, 0, pi);
      m.box(0, 4, 7.3, 7, 8, 0.35, wood);
    },
    dunes(m, { accent, roof }) {
      hall(m, 20, 11, 15, ivory, gold);
      orb(m, 0, 13, 0, 8, 9, accent, M.metal);
      ring(m, 0, 24, 0, 2.3, 0.72, gold, M.light, 0.7, 5.6);
      for (const s of both) {
        const f = m.at(s * 12, 0, -2);
        drum(f, 2.6, 24, ivory, roof);
        tent(f, 3.2, 24, 7, gold);
      }
    },
    pine(m, { roof, accent }, world) {
      hall(m.at(-3, 0, -2), 21, 13, 13, wood, accent);
      tent(m.at(-3, 0, -2), 16, 13, 9, roof, 4);
      const f = spin(world, m.at(6, 7.1, 8), -0.42);
      wheel(f, 7.3, 14, wood, 0.68);
      for (let j = 0; j < 14; j++)
        f.box(
          7.4 * Math.cos((TAU * j) / 14),
          7.4 * Math.sin((TAU * j) / 14),
          0,
          1.2,
          1.1,
          3.6,
          0xda9239,
          M.wood,
        );
      for (let i = 0; i < 5; i++) m.rod([-14, i + 1, 9], [-4, i + 1, 9], 0.68, 0.68, wood, M.wood, 8, true);
    },
    fjord(m, { roof, accent }) {
      hall(m, 19, 10, 15, wood, roof);
      for (const s of both) {
        m.rod([s * 11, 8, 0], [0, 24, 0], 7, 7, roof, M.wood, 4);
        m.rod([s * 12, 7, 9], [0, 25, 9], 0.65, 0.65, accent, M.metal);
        m.rod([0, 23, 9], [s * 4, 29, 9], 0.43, 0.2, accent, M.metal);
        for (let j = 0; j < 4; j++)
          m.rod(
            [s * (j * 2 + 1.6), 6, 7.4],
            [s * (j * 2 + 1.6), 6, 8.4],
            1,
            1,
            j % 2 ? ivory : accent,
            M.paint,
            10,
            true,
          );
      }
    },
    ice(m, { accent, roof }) {
      for (const i of [-2, -1, 0, 1, 2]) {
        const f = m.at(i * 5, 0, -i * i);
        const h = 27 - 4 * Math.abs(i);
        f.turn(
          [
            [0, 4, roof],
            [h - 8, 3.3, 0xeaffff],
            [h, 0.18, accent],
          ],
          6,
          M.ice,
          false,
        );
        f.box(0, h * 0.42, 3.2, 1, h * 0.64, 0.22, accent, M.light);
      }
      ring(m, 0, 2, 5, 8, 1.2, ivory, M.ice, 0, pi);
    },
    whaling(m, { roof, accent }) {
      hall(m, 24, 10, 14, roof, ivory);
      for (let j = -3; j <= 3; j++)
        ring(m, j * 3.4, 10, 0, 5 + 0.45 * (3 - Math.abs(j)), 0.68, accent, M.rock, 0, pi, 9);
      for (const s of both) {
        m.rod([0, 11, -4], [s * 3, 23, -4], 3.7, 1.7, iron, M.paint);
        m.tri([0, 20, -4], [s * 15, 27, -4], [s * 7, 18, -4], iron, M.paint);
      }
    },
    volcano(m, { roof, accent }) {
      for (let j = 0; j < 6; j++) {
        const w = 24 - 3 * j;
        m.box(0, 1.6 + 3.1 * j, 0, w, 3.2, w, roof, M.rock);
        m.box(0, 3 + 3.1 * j, 0, w + 0.2, 0.35, w + 0.2, accent, M.lava);
      }
      for (let j = 0; j < 14; j++) m.box(0, j * 0.63, 15 - j * 0.76, 5, 1.27, 1.46, 0x8d6450, M.rock);
      m.turn(
        [
          [18, 3, gold],
          [21, 6, iron],
          [22, 6, accent],
          [26, 3, 0xff9920],
          [32, 0.2, gold, 2],
        ],
        10,
        M.lava,
        false,
      );
    },
    aurora(m, { accent, roof }, world) {
      hall(m, 21, 8, 16, roof, accent);
      const f = world.move(m.at(0, 8, 0), (t) => [0, 0, 0, t * 0.32]);
      frame(f, 14, 5, ivory);
      f.turn(
        [
          [13, 2, roof],
          [15, 9, ivory],
          [20, 13, accent],
          [20.6, 12.6, ivory],
          [16, 8, glass],
          [14, 2, glass],
        ],
        18,
        M.metal,
      );
      radial(f, 3, (g) => g.rod([0, 20, 12], [0, 29, 0], 0.31, 0.2, ivory, M.metal));
      orb(f, 0, 29, 0, 1.3, 1.3, accent, M.light);
    },
    marina(m, { accent, roof }) {
      for (let j = 0; j < 7; j++) {
        const f = m.at(j * 0.68 - 2, 4.5 * j, -j * 0.62);
        drum(f, 11 - j * 0.88, 4.5, ivory, j % 2 ? accent : roof);
      }
      flag(m.at(3, 31, -4), 8, accent);
      for (const s of both) m.rod([s * 12, 1, 3], [s * 3, 32, -4], 0.79, 0.49, ivory, M.paint);
    },
    industrial(m, { accent, roof }) {
      hall(m.at(-5, 0, -3), 16, 11, 13, roof, accent);
      frame(m.at(5, 0, 3), 23, 6, accent);
      m.box(0, 24, 3, 35, 2.2, 2.5, accent);
      m.box(12, 26, 3, 6, 4, 4, iron);
      m.rod([5, 31, 3], [-17, 25, 3], 0.3, 0.3, iron, M.metal);
      m.box(5, 27, 3, 1, 8, 1, accent);
      for (const s of both) m.box(-11 + s * 3, 21, 3, 0.18, 7, 0.18, iron);
      m.box(-11, 16, 3, 9, 4, 4, 0xe54323);
    },
    neon(m, { accent, roof }, world) {
      for (const s of both) {
        const f = m.at(s * 7, 0, -3);
        hall(f, 9, s > 0 ? 30 : 37, 10, roof, accent, 7);
        f.box(-s * 4, 17, 5.2, 0.53, 30, 0.4, 0x16f7fc, M.light);
      }
      const f = spin(world, m.at(0, 19, 5), 0.52);
      ring(f, 0, 0, 0, 10, 0.64, accent, M.light, 0.24, 5.52);
      ring(f, 0, 0, 0, 7, 0.47, 0x48fbff, M.light, 3, 8.4);
      ray(f, 0, 0, 0, 5, 2, ivory, M.light, 4);
    },
    stadium(m, { accent, roof }) {
      drum(m, 14, 9, ivory, roof, 20);
      m.turn(
        [
          [9, 7, iron],
          [12, 4, gold],
          [19, 4, gold],
          [23, 10, gold],
          [29, 11, lamp],
          [30, 11, gold],
        ],
        16,
        M.metal,
      );
      for (const s of both) ring(m, 9 * s, 24, 0, 5, 0.88, gold);
      ray(m, 0, 25, 11, 3.9, 1.8, accent);
    },
    pearl(m, { accent, roof }) {
      drum(m, 12, 7, ivory, roof);
      for (let j = -5; j <= 5; j++) {
        const a = j * 0.244;
        m.rod(
          [0, 5, -4],
          [15 * Math.sin(a), 11 + 15 * Math.cos(a), -6],
          0.56,
          2.7,
          j % 2 ? ivory : accent,
          M.paint,
          8,
          true,
        );
      }
      orb(m, 0, 14, 2, 7.3, 7.3, 0xfff1de, M.paint, 1, 18);
      orb(m, 2.84, 17.1, 7.8, 1.27, 1.67, 0xfffcf6, M.light);
      ring(m, 0, 8, 2, 10, 0.64, gold, M.metal, pi, TAU);
    },
    spinnaker(m, { accent, roof }) {
      hall(m, 24, 7, 15, ivory, roof);
      for (let j = -1; j <= 1; j++) {
        const h = 34 - j * j * 8,
          x = 8 * j;
        m.box(x, h / 2, 1, 0.48, h, 0.48, iron);
        m.quad([x, 8, 1], [x + 7, 9, 3], [x + 5, h * 0.76, 4], [x, h, 1], j ? ivory : accent, M.fabric);
        m.tri([x, 8, 1], [x, h, 1], [x - 6, 9, 0], j ? accent : roof, M.fabric);
      }
    },
    delta(m, { accent, roof }) {
      for (const s of both) {
        hall(m.at(s * 10, 0, 0), 7, 17, 11, ivory, roof, 3);
        m.box(s * 6, 10, 5, 1, 20, 1, iron);
      }
      m.box(0, 19, 4, 27, 2, 4, accent);
      for (let j = 0; j < 7; j++) m.box(0, 8 + j, 4, 12, 0.87, 1.3, roof);
      for (let j = -5; j <= 5; j++) m.box(j, 4, 4, 0.86, 8, 0.21, 0x60ddff, M.falls);
      wheel(m.at(0, 22, 4), 3.7, 8, accent);
    },
    fan(m, { accent, roof }) {
      for (let j = -4; j <= 4; j++) {
        const f = m.at(0, 0, -6, j * 0.365);
        const h = 23 - Math.abs(j) * 3;
        hall(f.at(0, 0, 11), 4, h, 8, ivory, roof, 3);
        f.rod([0, 7, 3], [0, h + 3, 16], 0.74, 1.6, accent, M.metal, 5, true);
      }
    },
    cedar(m, { accent, roof }) {
      for (const s of both) {
        const f = m.at(s * 7, 0, 0);
        hall(f, 11, 8, 15, wood, roof);
        for (const t of both) {
          f.quad([t * 8, 6, 9], [0, 22, 9], [0, 22, -9], [t * 8, 6, -9], roof, M.paint);
          f.rod([t * 8, 6, 9], [0, 22, 9], 0.56, 0.56, ivory, M.wood);
        }
        f.tri([-6, 8, 8], [6, 8, 8], [0, 21, 8], glass, M.glass);
        f.box(3, 10, -4, 2, 20, 2, accent);
      }
      for (let j = 0; j < 3; j++) orb(m, 0, 3 + j * 4, 11, 2, 2, j % 2 ? ivory : accent, M.wood);
      m.box(0, 12, 11, 10, 0.95, 1.6, wood);
    },
    copper(m, { accent, roof }, world) {
      hall(m.at(-6, 0, -3), 15, 9, 12, roof, accent);
      frame(m.at(4, 0, 1), 26, 8, 0xac5e37);
      wheel(spin(world, m.at(4, 26, 6), 0.54), 6, 10, accent, 0.65);
      for (const s of both) m.rod([4 + s * 6, 26, 6], [4 + s * 6, 4, 6], 0.16, 0.16, iron, M.metal);
      m.box(10, 5, 6, 5, 6, 4, gold);
    },
    backwater(m, { accent, roof }) {
      for (let j = -1; j <= 1; j++) {
        const f = m.at(9 * j, 0, 2 * j * j, j * 0.2);
        frame(f, 5, 4, wood);
        hall(f.at(0, 5, 0), 8, 6, 9, ivory, accent, 1);
        tent(f, 7.7, 11, 5, roof, 4);
        f.rod([0, 8, 5], [0, 17, 12], 0.26, 0.14, wood, M.wood);
        f.rod([0, 17, 12], [0, 5, 12], 0.08, 0.08, iron, M.metal);
        f.turn(
          [
            [3, 2, accent, 0, 12],
            [5, 0.21, ivory, 0, 12],
          ],
          7,
          M.fabric,
        );
      }
    },
    gust(m, { accent, roof }, world) {
      drum(m, 8, 10, ivory, roof);
      frame(m.at(0, 10, 0), 17, 4, iron);
      const f = world.move(m.at(0, 28, 0), (t) => [0, 0, 0, t * 1.52]);
      radial(f, 4, (g) => {
        g.box(0, 0, 5, 0.46, 0.54, 10, ivory);
        g.rod([-2, 0, 10], [2, 0, 10], 0.5, 2.6, accent, M.metal, 10, true);
      });
      for (const s of both) {
        const p = m.at(s * 12, 0, 0);
        p.box(0, 10, 0, 0.4, 20, 0.4, iron);
        for (let i = 0; i < 5; i++)
          p.rod(
            [i, 19 - i * 0.26, 0],
            [i + 1, 19 - (i + 1) * 0.26, 0],
            1.3 - i * 0.2,
            1.1 - i * 0.2,
            i % 2 ? ivory : accent,
            M.fabric,
            9,
          );
      }
    },
    terraces(m, { accent, roof }) {
      for (let i = 0; i < 4; i++) {
        const f = m.at(i * 1.7, 6 * i, -i * 2);
        hall(f, 25 - 4 * i, 6, 17 - i * 2, ivory, accent, 1);
        for (let j = -2; j <= 2; j++) f.box(j * (4.6 - 0.8 * i), 3, 9 - i, 0.8, 4, 0.3, roof);
      }
      orb(m, 5, 24, -6, 5.5, 5.7, accent, M.paint);
      for (let j = 0; j < 15; j++) m.box(-10, j * 0.43, 13 - j * 0.83, 4, 0.9, 1.2, ivory, M.rock);
    },
    salt(m, { accent, roof }) {
      hall(m.at(0, 0, -4), 26, 9, 12, ivory, roof);
      for (const i of [-1, 0, 1]) {
        const f = m.at(i * 9, 0, 4);
        f.turn(
          [
            [0, 3.8, roof],
            [3, 4, accent],
            [5, 4, ivory],
            [16 - i * i * 3, 4, ivory],
            [20 - i * i * 3, 1, accent],
          ],
          10,
          M.paint,
          false,
        );
        f.ladder(0, 4, 0, 16 - i * i * 3);
      }
      m.rod([-13, 15, 4], [13, 15, 4], 0.61, 0.61, iron, M.metal);
    },
    beacons(m, { accent, roof }) {
      hall(m, 25, 7, 11, ivory, roof);
      for (const i of [-1, 0, 1]) {
        const h = 33 - i * i * 11,
          f = m.at(i * 9, 7, 0);
        f.turn(
          [
            [0, 4, ivory],
            [h * 0.42, 3.3, accent],
            [h * 0.77, 2.3, ivory],
            [h * 0.78, 3.9, iron],
            [h * 0.8, 3.9, iron],
          ],
          12,
          M.paint,
        );
        f.turn(
          [
            [h * 0.8, 2.4, gold],
            [h * 0.95, 2.4, lamp],
          ],
          12,
          M.light,
        );
        tent(f, 3.4, h * 0.95, 3, roof);
      }
    },
    amber(m, { accent, roof }) {
      for (const s of both) hall(m.at(10 * s, 0, 0), 7, 13, 12, roof, accent, 3);
      for (const z of [-5, 0, 5]) ring(m, 0, 12, z, 10, 2.1, accent, M.rock, 0, pi);
      m.rod([0, 21, 1], [0, 16, 1], 0.32, 0.32, gold, M.metal);
      m.turn(
        [
          [5, 0.3, gold],
          [12, 4, accent],
          [14, 4, 0xffdf77],
          [17, 0.4, accent],
        ],
        6,
        M.glass,
        false,
      );
    },
    glacier(m, { accent, roof }) {
      hall(m, 24, 9, 14, ivory, roof);
      for (const s of both) {
        const f = m.at(s * 9, 0, -3);
        frame(f, 25, 4, iron);
        f.rod([0, 24, 0], [0, 31, -13], 0.22, 0.22, iron, M.metal);
        f.rod([0, 27, -6], [0, 22, -6], 0.3, 0.3, iron, M.metal);
        hall(f.at(0, 16, -6), 6, 6, 6, accent, ivory, 1);
      }
      m.box(0, 24, -3, 26, 2, 2, accent);
    },
    bear(m, { accent, roof }) {
      drum(m, 10, 11, wood, roof);
      tent(m, 13, 11, 7, accent);
      // Carved bear and cub at the lodge.
      for (const i of [0, 1]) {
        const f = m.at(i * 8 - 3, 0, 10),
          r = i ? 2.45 : 4.7;
        orb(f, 0, 1.2 * r, 0, r, 1.5 * r, roof, M.wood);
        orb(f, 0, 2.95 * r, 0, r, r, wood, M.wood);
        orb(f, 0, 2.75 * r, 0.76 * r, r * 0.59, 0.49 * r, ivory);
        orb(f, 0, 2.88 * r, 1.29 * r, r * 0.23, r * 0.16, iron);
        for (const s of both) {
          orb(f, s * 0.6 * r, 0.39 * r, 0.72 * r, 0.42 * r, 0.35 * r, wood, M.wood);
          orb(f, s * r, 1.64 * r, 0.1 * r, 0.39 * r, 0.78 * r, wood, M.wood);
          orb(f, s * 0.7 * r, 3.6 * r, 0, 0.38 * r, 0.38 * r, roof);
          orb(f, s * 0.39 * r, 3.15 * r, 0.94 * r, r * 0.12, r * 0.12, iron);
        }
      }
    },
    breaker(m, { accent, roof }) {
      for (const s of both) {
        hall(m.at(s * 11, 0, 0), 6, 16, 16, roof, accent, 3);
        m.rod([s * 11, 16, 6], [s * 7, 26, 6], 1.2, 1, ivory, M.metal);
      }
      m.box(0, 26, 6, 20, 2, 3, accent);
      m.turn(
        [
          [0, 3, iron, 0, 2],
          [9, 8, accent, 0, 0, 1.55],
          [10, 8, ivory, 0, 0, 1.55],
        ],
        7,
        M.paint,
        false,
        true,
        pi / 2,
      );
      hall(m.at(0, 10, -4), 10, 10, 7, ivory, accent);
    },
    polaris(m, { accent, roof }, world) {
      drum(m, 12, 12, roof, ivory);
      orb(m, 0, 12, 0, 11, 9, 0x68a1cf, M.metal);
      const f = spin(world, m.at(0, 24, 2), 0.23);
      ray(f, 0, 0, 0, 13, 4, accent, M.light, 8);
      ring(f, 0, 0, 0, 9, 0.51, lamp, M.light);
    },
    bridges(m, { accent, roof }) {
      for (const s of both) {
        hall(m.at(11 * s, 0, 0), 6, 22, 10, ivory, roof, 4);
        tent(m.at(11 * s, 0, 0), 5.4, 22, 6, roof, 4);
        m.rod([s * 11, 8, 5], [s * 2, 15, 5], 0.86, 0.86, accent, M.metal);
        m.rod([s * 11, 21, 5], [s * 2, 15, 5], 0.24, 0.24, iron, M.metal);
      }
      for (const z of [-3, 3]) ring(m, 0, 1, z, 9, 1, accent, M.metal, 0, pi);
    },
    docklands(m, { accent, roof }) {
      for (let j = -1; j <= 1; j++)
        for (let i = 0; i < 4 + j; i++) {
          const f = m.at(j * 9, 4 * i, (i % 2) * 2);
          const c = [accent, roof, gold, iron][(j + 4 + i) % 4];
          f.box(0, 2, 0, 8.7, 3.8, 13, c, M.metal);
          for (let k = -2; k <= 2; k++) f.box(k * 1.5, 2, 6.6, 0.24, 3.6, 0.28, ivory);
        }
      hall(m.at(0, 16, -3), 12, 7, 6, iron, accent, 1);
      m.box(0, 9, 10, 25, 1.6, 2, gold);
      for (const s of both) m.box(12 * s, 4, 10, 1.4, 9, 2, iron);
    },
    carnival(m, { accent, roof }, world) {
      drum(m, 12, 6, ivory, roof);
      const f = world.move(m.at(0, 6, 0), (t) => [0, 0, 0, t * 0.29]);
      f.box(0, 8, 0, 2, 16, 2, gold);
      radial(f, 12, (g, i) => {
        const c = i % 2 ? ivory : accent;
        g.tri([-3.7, 12, 13], [3.7, 12, 13], [0, 21, 0], c, M.fabric);
        g.box(0, 11, 13, 7, 2, 0.48, c);
        g.box(0, 6, 10, 0.4, 12, 0.4, gold);
        orb(g, 0, 3.8, 10, 2.1, 1.3, i % 2 ? roof : gold, M.paint, 0.68);
        orb(g, 0, 11, 13.3, 0.44, 0.44, lamp, M.light);
      });
      flag(f.at(0, 20, 0), 7, accent);
    },
    laser(m, { accent, roof }, world) {
      for (const s of both) {
        const f = m.at(10 * s, 0, 0);
        hall(f, 8, 18, 14, roof, accent, 4);
        f.rod([0, 18, 0], [-5 * s, 37, 0], 3.1, 0.29, accent, M.light, 4);
      }
      const f = world.move(m.at(0, 20, 0), (t) => [0, 0, 0, t * 0.86]);
      f.turn(
        [
          [-9, 0.11, accent],
          [0, 6, 0xf526e4],
          [9, 0.11, accent],
        ],
        4,
        M.light,
        false,
      );
      radial(f, 4, (g) => g.rod([0, -9, 0], [0, 0, 6], 0.2, 0.2, ivory, M.light));
    },
    obsidian(m, { accent, roof }) {
      for (const i of [-1, 0, 1]) {
        const f = m.at(9 * i, 0, 4 * i * i);
        const h = 35 - 12 * i * i;
        f.turn(
          [
            [0, 6, roof],
            [h * 0.8, 5, 0x423e62, -i * 3],
            [h, 0.18, 0x151b33, -i * 4],
          ],
          5,
          M.glass,
          false,
        );
        for (let j = 1; j < 6; j++) f.box(-i * j * 0.44, (h * j) / 7, 4.6, 6, 0.35, 0.46, accent, M.light);
      }
      ring(m, 0, 7, 10, 6, 0.9, accent, M.glass);
    },
    ash(m, { accent, roof }) {
      hall(m, 23, 13, 15, roof, accent);
      for (const i of [-1, 0, 1]) {
        const f = m.at(7 * i, 0, -2);
        const h = 29 + i * 6;
        f.turn(
          [
            [12, 3, iron],
            [h - 7, 1.9, roof],
            [h - 5, 1.9, ivory],
            [h - 3, 1.9, accent],
            [h, 2.3, iron],
          ],
          9,
          M.metal,
        );
        f.ladder(0, 2.6, 11, h);
      }
      for (const s of both) m.rod([9 * s, 7, 7], [9 * s, 1, 13], 1.3, 1.3, accent, M.metal, 9, true);
    },
    caldera(m, { accent, roof }) {
      for (const s of both) {
        const f = m.at(7 * s, 0, 0);
        f.turn(
          [
            [0, 7, iron],
            [6, 6, roof],
            [16, 4, 0xb45339],
            [23, 6, roof],
            [24, 6, accent],
          ],
          14,
          M.metal,
        );
        radial(f, 7, (g) => g.rod([0, 21, 5], [0, 3, 6.6], 0.41, 0.4, accent, M.lava));
      }
      hall(m.at(0, 0, 9), 16, 7, 6, iron, accent, 1);
      ring(m, 0, 9, 10, 5, 1.1, gold, M.lava, 0, pi);
    },
    thunder(m, { accent, roof }) {
      hall(m, 23, 8, 14, roof, ivory);
      for (const s of both) {
        const f = m.at(s * 8, 8, 0);
        f.box(0, 9, 0, 2, 18, 2, iron);
        for (let j = 0; j < 6; j++)
          f.turn(
            [
              [2 + j * 2, 4, roof],
              [3 + j * 2, 3, accent],
            ],
            10,
            M.metal,
          );
        orb(f, 0, 18, 0, 4, 4, accent, M.metal);
      }
      const p = [
        [-7, 26, 0],
        [-1, 30, 0],
        [-3, 24, 0],
        [4, 28, 0],
        [7, 26, 0],
      ];
      for (let j = 1; j < p.length; j++) m.rod(p[j - 1], p[j], 0.38, 0.38, 0xc0fbff, M.light);
    },
    orchid(m, { accent, roof }) {
      drum(m, 11, 8, ivory, roof);
      radial(m, 7, (g) => {
        orb(g, 0, 12, 8, 5, 8, 0x60baba, M.glass);
        g.rod([0, 8, 13], [0, 23, 2], 0.54, 0.32, ivory, M.metal);
        g.rod([0, 21, 0], [0, 26, 8], 1.1, 3.4, accent, M.paint, 8, true);
      });
      orb(m, 0, 25, 0, 4, 4, gold);
    },
    roots(m, { accent, roof }) {
      radial(m, 9, (g) => g.rod([0, 0, 12], [0, 18, 3], 1.64, 0.8, wood, M.wood));
      drum(m.at(0, 13, 0), 9, 7, accent, roof);
      tent(m, 12, 20, 9, roof);
      for (let j = 0; j < 25; j++)
        m.at(0, 0, 0, j * 0.26).box(0, j * 0.56, 10, 3.2, 0.5, 4, 0xe29d52, M.wood);
      m.turn(
        [
          [14, 2.5, wood],
          [31, 2, wood],
          [34, 7, 0x459834],
          [38, 2, 0x72bc45],
        ],
        8,
        M.leaf,
        false,
      );
    },
    gulls(m, { accent, roof }) {
      hall(m, 20, 13, 11, ivory, roof);
      frame(m.at(0, 13, 0), 11, 4, iron);
      drum(m.at(0, 24, 0), 6, 6, accent, ivory);
      for (const s of both) {
        m.tri([0, 14, 7], [s * 16, 22, 6], [s * 9, 13, 5], ivory, M.paint);
        m.tri([s * 16, 22, 6], [s * 9, 13, 5], [s * 18, 16, 0], roof, M.paint);
      }
      flag(m.at(0, 30, 0), 7, accent);
    },
    mills(m, { accent, roof }, world) {
      for (const s of both) {
        const f = m.at(s * 8, 0, s * 4);
        drum(f, 5, 16 + s * 4, ivory, roof, 8);
        tent(f, 7, 16 + s * 4, 7, accent);
        const g = spin(world, f.at(0, 15 + s * 4, 7), s * 0.64);
        for (let j = 0; j < 4; j++) {
          const a = (j * pi) / 2,
            x = Math.cos(a),
            y = Math.sin(a);
          g.rod([0, 0, 0], [x * 9, y * 9, 0], 0.28, 0.21, wood, M.wood);
          g.quad(
            [x * 2, y * 2, 0],
            [x * 9, y * 9, 0],
            [x * 9 - y * 2, y * 9 + x * 2, 0],
            [x * 2 - y * 2, y * 2 + x * 2, 0],
            ivory,
            M.fabric,
          );
        }
        orb(g, 0, 0, 0, 1.36, 1.36, accent);
      }
    },
    moon(m, { accent, roof }) {
      drum(m, 12, 7, roof, accent);
      radial(m, 8, (f) => f.box(0, 12, 9, 1, 11, 1, ivory));
      drum(m.at(0, 17, 0), 10, 4, ivory, roof);
      ring(m, 0, 29, 0, 9, 2.4, 0xffefb5, M.light, 1, 5.25);
      ray(m, 3, 31, 0, 4, 1.4, accent, M.light, 4);
    },
    regatta(m, { accent, roof }) {
      hall(m, 26, 8, 15, ivory, roof);
      hall(m.at(0, 8, -2), 15, 9, 11, roof, accent);
      for (let i = -1; i <= 1; i++) {
        const f = m.at(i * 7, 17, 0);
        flag(f, 13 - i * i * 3, i ? accent : 0xe5472c);
        f.box(0, 7, 0, 7, 0.28, 0.35, ivory);
        for (let j = -1; j <= 1; j++)
          f.box(j * 2.15, 5.6, 0, 1.6, 2.4, 0.33, [roof, ivory, accent][j + 1], M.flag);
      }
      wheel(m.at(0, 10, 8), 5, 8, accent);
    },
    fiesta(m, { accent, roof }) {
      hall(m, 23, 7, 12, ivory, roof);
      for (const i of [-1, 0, 1]) {
        const f = m.at(10 * i, 7, -4 * i * i);
        const y = 19 - 7 * i * i;
        orb(f, 0, y, 0, 6.7, 9, i ? gold : accent, M.fabric);
        f.turn(
          [
            [y - 2, 6.6, roof],
            [y, 6.83, ivory],
            [y + 2, 6.6, roof],
          ],
          10,
          M.fabric,
          true,
          false,
        );
        f.box(0, y - 11, 0, 4, 3, 4, wood);
        for (const s of both) f.rod([s * 2, y - 11, 0], [s * 4, y - 5, 0], 0.17, 0.17, iron, M.metal);
        f.rod([0, 0, 0], [0, y - 10, 0], 0.18, 0.18, iron, M.metal);
      }
    },
    watch(m, { accent, roof }, world) {
      frame(m, 21, 8, roof);
      drum(m.at(0, 21, 0), 8, 8, ivory, accent);
      const f = world.move(m.at(0, 31, 0), (t) => [0, 0, 0, t * 0.75]);
      f.box(0, 0, 0, 17, 4, 1.8, accent);
      for (let j = -3; j <= 3; j++) f.box(j * 2.4, 0, 0, 0.24, 4.2, 2, ivory);
      f.box(0, 1, 0, 0.48, 12, 0.48, iron);
      orb(f, 0, 7, 0, 0.74, 0.74, 0xff4426, M.light);
      m.ladder(0, 5, 0, 21);
    },
    express(m, { accent, roof }, world) {
      hall(m.at(0, 0, -5), 25, 18, 9, roof, accent, 4);
      hall(m.at(0, 18, -5), 12, 8, 9, roof, gold, 1);
      clock(m.at(0, 21, 0), 4.3);
      m.box(0, 9, 7, 34, 1.4, 6, iron);
      for (const s of [-12, 0, 12]) m.box(s, 4.5, 7, 2, 9, 3, ivory);
      const f = world.move(m.at(0, 10, 7), (t) => [5 * Math.sin(0.63 * t), 0, 0]);
      for (const s of both) {
        f.box(s * 5, 2, 0, 9.7, 4, 4, ivory);
        f.box(s * 5, 1, 0, 9.8, 0.65, 4.2, accent, M.light);
        for (let j = 1; j <= 4; j++) f.box(s * j * 2, 2.7, 2, 1.45, 1.4, 0.24, glass, M.glass);
      }
    },
    crown(m, { accent, roof }) {
      drum(m, 14, 12, ivory, roof, 16);
      m.turn(
        [
          [12, 10, accent],
          [15, 11, lamp],
          [19, 11, accent],
        ],
        16,
        M.metal,
      );
      radial(m, 9, (g, i) => {
        const h = i % 3 ? 28 : 34;
        g.tri([-4.4, 18, 10], [4.4, 18, 10], [0, h, 14], accent, M.metal);
        g.rod([0, 16, 10], [0, h, 14], 1.1, 0.4, accent, M.metal);
        orb(g, 0, h, 14, 1.7, 1.8, lamp, M.light);
        orb(g, 0, 16, 11, 1.53, 2, 0xe22350, M.glass);
      });
    },
  };
})();
