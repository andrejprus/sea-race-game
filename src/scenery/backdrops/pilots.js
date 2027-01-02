(() => {
  "use strict";
  const {record,M,C,TAU,both}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;

  // T06 · the line of parked cars continues through the old ground floor.
  function busShelter(m,w) {
    for (const x of both) for (const z of [-1.16,1.16])
      m.post(x*(w*.5-.21),z,-.95,2.52,.087,C.rust);
    m.box(0,2.56,0,w+.48,.24,2.96,0xa34b2c,M.metal);
    m.box(0,1.24,-1.15,w-.36,2.4,.09,0x44685d,M.glass);
    m.box(0,.27,-.55,w*.73,.14,.71,C.wood,M.wood);
    for (const x of both) m.box(w*.32*x,-.23,-.55,.14,1,.6,C.iron,M.metal);
    const marker=m.at(w*.5+.64,0,1.8);
    marker.post(0,0,-.89,4.27,.1,C.rust);
    marker.box(0,3.98,0,1.59,1.67,.16,0x206aaf,M.paint);
    for (const s of both) {
      const f=marker.at(0,3.99,s*.077,s<0?PI:0);
      f.panel(0,0,.02,1.18,1.22,C.bone);
      f.panel(0,.06,.034,.88,.84,C.navy);
      f.panel(0,.19,.04,.68,.38,C.glass,M.glass);
      if (m.mid) for (const x of both) {
        f.panel(.27*x,-.41,.054,.15,.24,C.black);
        f.panel(.25*x,-.17,.063,.133,.094,C.cream);
      }
    }
    if (m.mid) {
      m.box(-w*.26,2.38,-.88,1.42,.15,.25,C.iron,M.metal);
      m.box(-w*.26,2.29,-.79,1.25,.13,.23,0xffd586,M.light);
      m.box(-w*.26,1.4,-1.07,1.05,1.53,.083,C.cream,M.paint);
      m.box(w*.21,1.3,-1.13,.124,2.52,.17,C.rust,M.metal);
      if (m.near) {
        for (let i=0;i<6;i++) m.panel(-w*.26,1.91-.17*i,-1.014,.69,.067,i===0?C.red:C.navy);
        for (let i=0;i<16;i++)
          m.box(w*(i/15-.5),2.71,0,.098,.084,2.88,i%4?C.rust:0x684139,M.metal);
      }
    }
  }

  record("delta",[2.85,.12,3.24,-.41],{
    busStop(m) {
      busShelter(m.at(-1,.11,-1,-.14),7.83);
      for (let i=0;i<m.n(17,11,6);i++) {
        const a=i*2.39,x=(3.19+i*.29)*cos(a),z=3.76+2.42*sin(a);
        m.at(x,.071,z,a).lotus(.52+.28*cos(i*.52),i%4?C.pink:C.bone);
      }
      for (const s of both) m.at(6.32*s,.14,-1).grass(1.75,0x5e962a);
    },
    office(m) {
      m.box(0,4.59,-1,15.92,10.94,7.27,0xd3c4a4,M.rock);
      for (const s of both) {
        const face=m.at(0,-.73,-1+s*3.64,s<0?PI:0);
        face.face(15.85,10.43,8,4,0x2d6370,C.concrete);
        m.at(7.96*s,-.6,-1,PI*.5*s).face(7.26,10.29,4,4);
        for (let i=0;i<4;i++) face.box(0,i*2.6+.02,.07,16.33,.26,.54,C.concrete,M.rock);
        if (m.near) for (let j=0;j<7;j++) face.box(-7.3+j*2.43,5.08,.083,.16,10.44,.19,C.stone,M.rock);
      }
      m.box(0,10.16,-1,16.56,.36,7.9,C.iron,M.rock);
      const lift=m.at(2.84,0,3.73);
      lift.box(0,5.43,0,3.98,12.58,2.38,C.iron,M.metal);
      for (const s of both) {
        lift.box(s*.9,5.53,1.21,1.66,11.86,.13,0x50898a,M.glass);
        lift.post(s*1.98,1.26,-.77,12.18,.16,C.rust);
        if (m.mid) for (let i=0;i<4;i++) lift.box(s*.94,i*2.6+1.6,1.34,1.96,.14,.12,C.gold,M.paint);
      }
      lift.box(0,11.94,0,4.4,.37,2.82,C.concrete,M.rock);
      if (m.mid) m.at(-5.43,10.21,.1).mast(2.44,C.steel,null);
    },
    zebra(m) {
      // The road sinks in three slabs, keeping the tyres in contact.
      for (const [i,h] of [-1.71,-2.14,-2.58].entries()) {
        const x=(i-1)*3.62;
        m.at(x,0,0).footing(h,3.62,10.46,C.iron);
        for (const dx of both) m.box(x+dx*.83,h+.018,.2,.79,.032,2.22,0xe5d6a5,M.paint);
        const z=i===1?2.91:-2.93;
        m.at(x,h+.002,z,i===1?3.16:i===0?.14:-.087).car([0x9b3631,0x526557,0xb99d58][i]);
        if (m.mid) for (const s of both) m.box(x+s*1.71,h+.021,0,.064,.03,10,C.cream);
      }
    },
    semaphore(m) {
      const tower=m.at(.79,0,-6.8);
      tower.turn([[-.9,3.42,C.concrete],[3,2.63,C.stone],[9.4,.71,C.concrete],
        [10.15,3.58,C.red],[11.3,3.52,C.navy],[11.87,2.68,C.bone],[12.52,.54,C.steel]],m.n(18,12,8),M.metal);
      tower.post(0,0,12.46,17.55,.29,C.bone,M.metal,.087);
      tower.post(0,0,17.49,17.83,.167,0xff391e,M.light);
      for (let j=0;j<3;j++) tower.post(0,0,13+j*1.38,13.43+j*1.38,.29,C.red,M.paint);
      for (const s of both) {
        m.at(7.9*s,0,4.5*s).signal(5.37,s<0);
        m.post(4.46*s,2,-.91,6.51,.21,C.steel);
      }
      m.box(0,6.37,2,9.23,.33,.41,C.iron,M.metal);
      for (const x of [-2.84,0,2.84]) {
        const f=m.at(x,0,2);
        f.box(0,5.31,0,1.11,1.98,.63,C.navy,M.paint);
        for (const s of both) for (let i=0;i<3;i++)
          f.at(0,5.91-i*.59,s*.31,s<0?PI:0).disc(.253,.105,i===2?0x4eff94:C.iron,i===2?M.light:M.glass);
      }
      if (m.mid) for (let i=-3;i<=3;i++)
        m.at(i*1.08,.063,5.51).lotus(.49,i%2?C.pink:C.bone);
    },
    echo(m) {
      busShelter(m.at(.47,-.03,-.43,.34),4.8);
      for (const s of both) m.at(3.43*s,.045,2.35).lotus(.77);
    },
  });

  // T02 · cut face, pack ice and blue keel.
  function iceWall(m,w,h) {
    for (let i=0;i<5;i++) {
      const x=w*(i-2)*.195,y=h*(1-.09*Math.abs(i-2));
      const f=m.at(x,0,-.33*cos(i*2.1),.115*cos(i*2.7));
      const shade=i%2?0x63c7fa:0x79d6ef;
      const edge=(a,b,c,skew,prism)=>[
        [-.109*w+a,c+skew,-2.62,prism],[.118*w+a,c-skew*.7,-2.76,prism],
        [.102*w+a,c+skew,b,prism],[-.114*w+a,c-.6*skew,b,prism],
      ];
      const ridge=.63*cos(2*i+1);
      const rows=[edge(0,2.63,-.69,0,0x325594),edge(0,2.32,y*.21,.19,0x4ea2d9),
        edge(.15,2.34,y*.74,ridge*.43,shade),edge(.31,2.47,y-.24,ridge,C.ice)];
      f.skin(rows,M.ice,false);
      const snow=edge(.24,2.56,y,ridge,C.snow);
      f.skin([rows.at(-1),snow],M.snow,false);
      f.cap(snow,[.14,y+.21,-.37,C.white],M.snow);
      if (m.mid && i%2===0) f.at(0,y-.23,-1.47,.37).rock(.15*w,1.6,y*.15,C.ice,M.ice);
      if (m.mid) {
        f.line([[-.073*w,y,2.4],[-.029*w,y*.71,2.39],[-.041*w,y*.61,2.38],
          [.033*w,y*.4,2.38]],.048,C.white,M.ice);
        for (let j=0;j<m.n(9,4,0);j++) {
          const r=.07+.039*(j%3);
          f.bead(.066*w*cos(j*2.4+i*.7),y*(.26+.54*j/9),2.366,r,r*1.22,r*.33,0xbcecff,M.snow);
        }
        // The rear facet cuts obliquely across the back of each prism.
        // Embed the air inclusions in that plane for the reverse view.
        const back=(u,v)=>[w*(u*.227-.109)+v*.18,y*v,-2.628-u*.14];
        f.line([back(.24,.91),back(.68,.56),back(.54,.44),back(.73,.31)],.046,C.white,M.ice);
        for(let j=0;j<m.n(7,3,0);j++) {
          const r=.078+.039*(j%3),point=back(.5+.32*sin(3.4*j+i),.19+.57*j/7);
          f.bead(...point,r,r*1.3,.062,0xc9f2ff,M.snow);
        }
      }
      if (m.near) for (let j=0;j<3;j++)
        f.rod([(j-1)*w*.05,y,2.52],[(j-1)*w*.05,y-1.31-.53*cos(i*j),2.38],.16,.025,C.white,M.ice,5);
    }
  }

  record("ice",[4.71,-.25,3.78,.44],{
    bubbles(m) {
      m.floe(10.49,5.57,.96);
      iceWall(m.at(.3,0,-1.1),16.7,9.45);
      for (let i=-1;i<=1;i++) m.at(i*4.06,.87,2.69).rock(2.06,1.38,1.68-.5*i,C.ice,M.ice);
    },
    penguins(m) {
      for (const [i,[x,z,w,h]] of [[-8.1,-.21,3.08,.73],[-3.4,4.1,2.68,1.05],[.21,-1.4,3.71,1.67],
        [5.67,3.47,2.88,.75],[8.65,-2.79,3.03,1.26]].entries()) {
        const f=m.at(x,0,z,.42*cos(i)).floe(w,w*.77,h);
        for (let j=0;j<(i%2?1:3);j++) f.at((j-1)*.84,0,.27*sin(j),.55*cos(i+j)).penguin(j===1?.83:1.26);
      }
    },
    keel(m) {m.keel(0x67c4f6);},
    vane(m) {
      const f=m.floe(8.44,6.36,1.03);
      f.post(0,0,0,6.26,.24,C.red);
      for (let i=0;i<3;i++) f.post(0,0,1.29+i*1.51,1.99+i*1.51,.247,C.bone,M.paint);
      f.box(0,6.36,0,1.77,.68,1.77,C.orange,M.paint);
      f.post(0,0,6.67,7.17,.297,C.lamp,M.light);
      f.at(0,5.92,0).flag(1.02,C.orange);
      f.at(-1.4,.11,-.92).plume(7.37,C.snow,1.83,true);
    },
    echo(m) {
      const f=m.floe(6.1,3.84,.77);
      for(const s of both) {
        const a=f.at(2.42*s,0,0,.34*s);
        a.turn([[-.21,2.24,0x3178a8],[1.92,1.49,C.ice,-.41*s],
          [4.38,.98,C.snow,-1.69*s],[5.15,.66,C.white,-2.36*s]],m.n(8,6,5),M.ice,false);
        for(let i=0;i<m.n(12,6,3);i++) {
          const y=i*.23+.56;
          a.bead(-s*y*.29,y,1.91-y*.3,.13,.16,.09,C.white,M.snow);
        }
      }
    },
  });

  // T07 · high stilt street and its low-water landing.
  function stilt(m,color,h=2.92) {
    const f=m.deck(3.93,4.53,h,2);
    f.at(0,0,-.51).hut(3.31,2.9,2.64,color,C.straw,.49);
    if (m.mid) {
      f.at(-.84,0,2.16).rail(1.76,.96,2,C.oak);
      if (m.near) f.ladder(1.16,2.25,-h-.16,0,C.wood);
    }
  }
  function heron(m) {
    for (const s of both) {
      m.line([[.13*s,-.11,.16*s],[.13*s,.52,-.17],[.12*s,.97,.06*s]],.038,C.iron,M.paint);
      if (m.mid) m.rod([.13*s,0,.16*s],[.14*s,.02,.16*s+.23],.055,.019,C.gold,M.paint,4);
    }
    m.oval(0,.97,0,.29,.327,.61,C.white);
    m.rod([0,.98,.14],[0,1.28,.57],.236,.118,C.white,M.fabric,7);
    m.line([[0,1.26,.55],[0,1.45,.59],[0,1.83,.34],[0,2.01,.5]],.094,C.white,M.fabric,6);
    m.oval(0,2.04,.59,.146,.15,.23,C.white);
    m.rod([0,2.04,.73],[0,1.93,1.37],.09,.013,C.gold,M.paint,5,true);
    if (m.mid) for (const s of both) {
      m.bead(.129*s,2.077,.659,.034,.035,.034,C.black);
      m.rod([.05*s,2.11,.47],[.08*s,2.08,.14],.067,.012,C.snow,M.fabric,4);
      for (let k=0;k<m.n(4,2,0);k++) {
        const x=(.187+.022*k)*s;
        m.rod([x,1.11-k*.057,.18],[x*.69,1.09-k*.077,-.84+k*.062],
          .151-.008*k,.027,k%2?C.snow:C.white,M.fabric,5);
      }
    }
  }
  record("mangrove",[3.94,.37,4.39,-.44],{
    huts(m) {
      for (const [i,x] of [-8.22,-4.14,0,4.14,8.22].entries()) {
        const z=-2.72+.082*x*x;
        stilt(m.at(x,0,z,-.107*x),[0xad6333,0xdda64b,0x48846a,0xb9552b,0xec985a][i],3.24+i%2*.47);
      }
      const f=m.at(0,0,3.72);
      f.deck(13.4,1.4,3.14,4);
      for (const s of both) {
        for (const u of both) f.post(s*5.96,u*.61,2.98,5.89,.129,C.timber,M.wood);
        const lamp=f.at(s*5.96,5.84,.61);
        lamp.post(0,0,.01,.14,.196,C.iron);
        lamp.post(0,0,.12,.58,.164,0xffb655,M.light);
        lamp.post(0,0,.56,.77,.27,C.rust,M.metal,.043);
        if(m.near)for(const d of both)lamp.post(.167*d,0,.13,.59,.028,C.iron);
        f.line([[-5.96,5.86,s*.61],[-2.88,4.47,s*.61],[0,4.19,s*.61],[2.88,4.47,s*.61],
          [5.96,5.86,s*.61]],.071,C.cream,M.fabric);
        f.box(s*6.32,3.04,-1.01,1.39,.24,2.51,C.oak,M.wood);
        if (m.mid) for (const x of [-4,-2,0,2,4])
          f.post(x,s*.61,3.13,4.16+.04*x*x,.059,C.straw,M.fabric);
      }
      for (const x of [-5,0,4]) m.at(x,.2,6.14).grass(1.54);
    },
    airboat(m) {
      for (let i=0;i<9;i++) m.at(1.67*(i-4),.1,-3.3-.43*sin(i)).grass(3.34+.87*cos(i),0x6a913b);
      const f=m.at(.13,0,1.15,1.08);
      const b=f.float(7.93,3.34,.31);
      b.hull(7.93,3.34,.57,0xe98928,.48,0xb0a65e);
      // Elevated seat, open footwell and the rudder control in reach.
      b.box(0,1.06,1.07,1.63,.98,.46,C.pine,M.metal);
      b.box(0,1.81,1.21,1.59,.66,.095,C.glass,M.glass);
      b.box(0,1.61,-.31,1.08,.19,.91,C.straw,M.fabric);
      b.box(0,2.04,-.73,1.08,.94,.18,C.cream,M.fabric);
      for (const s of both) {
        const x=.44*s;
        b.line([[x,.55,-.77],[x,1.57,-.61],[x,1.57,.02],[x,.55,.44]],.075,C.iron);
        if (m.mid) {
          b.post(.78*s,1.18,1.5,2.16,.045,C.steel);
          b.line([[s*1.36,.56,-1.03],[s*1.41,.84,-.81],[s*1.32,.89,1.85],
            [s*1.23,.6,2.16]],.047,C.iron);
        }
      }
      if (m.near) {
        b.line([[-.64,1.57,-.16],[-.65,1.88,.27],[-.67,2.21,.38]],.055,C.iron);
        b.bead(-.67,2.21,.38,.085,.12,.08,C.red);
        b.box(0,.85,.58,1.59,.135,.55,C.iron,M.metal);
        b.box(0,1.61,1.03,1.13,.14,.12,C.black,M.metal);
      }
      const rotor=b.at(0,2.37,-2.23);
      for (const side of both) {
        rotor.at(0,0,side*.37).ring(1.64,1.64,.084,C.iron);
        b.rod([side*1.12,.52,-1.03],[side*1.36,1.61,-2.23],.113,.092,C.iron,M.metal,6);
        // Hinges are outside the propeller cage and bolted to the stern.
        const rudder=rotor.at(.63*side,0,-.55,.18);
        rudder.post(0,0,-1.79,1.41,.078,C.iron);
        rudder.box(0,0,-.43,.123,2.43,.84,C.orange,M.paint);
        if (m.mid) {
          rudder.box(0,.72,-.44,.145,.27,.87,C.bone,M.paint);
          for (const u of both) rotor.rod([.63*side,1.37*u,-.55],
            [.63*side,1.52*u,-.37],.077,.072,C.iron,M.metal,5);
        }
      }
      rotor.box(0,0,.73,1.02,.91,.72,C.iron,M.metal);
      for (const s of both) {
        b.rod([.81*s,.56,-1.42],[.43*s,2.26,-1.51],.089,.079,C.steel,M.metal,5);
        if (m.near) for(let j=0;j<4;j++)rotor.box(.52*s,.16*j-.21,.73,.11,.08,.51,C.steel,M.metal);
      }
      const p=rotor.moving(t=>[0,0,0,0,0,-t*4.31]);
      for (let i=0;i<4;i++) {
        const a=i*PI/2;
        p.rod([0,0,0],[1.45*cos(a),1.45*sin(a),0],.198,.08,C.bone,M.paint,5,true);
      }
      rotor.rod([0,0,-.57],[0,0,.58],.25,.25,C.red,M.paint,7,true);
      if (m.mid) for (let i=0;i<m.n(14,7,0);i++) {
        const a=TAU*i/m.n(14,7,1),x=1.65*cos(a),y=1.65*sin(a);
        rotor.line([[0,0,.37],[x,y,.37],[x,y,-.37],[0,0,-.37]],.036,C.steel);
      }
      f.cleat(b,4.72,.69,-2.66);
    },
    fry(m) {
      m.silt(-2.47,6.41,6.83,0x434d30);
      for (const sign of both) {
        for (let j=0;j<4;j++) {
          const f=m.at(sign*(j*1.77-2.51),0,sign*(3.74+.59*cos(j*2.77)),.68*cos(j*1.7));
          const shoulder=-.48+.21*cos(1.3*j+sign);
          const knots=[[-1,-2.82,.25],[-.69,-1.33,.27],[-.51,shoulder-.37,.12],[.1,shoulder,0],[.57,-1,-.3],[1.37,-2.77,.1]];
          for(let k=1;k<knots.length;k++)f.rod(knots[k-1],knots[k],.18+.04*cos(k),.16+.084*sin(j+k),C.timber,M.wood,5);
          if(m.mid) f.line([[.1,shoulder,0],[-.39,-1.14,-.38],[-.33,-2.88,-1.44]],.115,0x54412c,M.wood);
          if (m.mid) f.line([[0,-.31,0],[.36,-1.11,-.58],[.62,-2.74,-.83]],.08,C.wood,M.wood);
        }
      }
      m.at(0,-1.07,0).school(25,0xfec958,.79);
      for (let i=-2;i<=2;i++) m.at(i*1.63,-2.54,0).grass(1.13,0x459466);
    },
    heron(m) {
      m.bank(11.45,5.19,.67,0x66823e,M.rock);
      for (let i=-5;i<=5;i++) {
        m.at(1.94*i,.49,-1.6+.34*sin(i)).grass(2.69+.87*cos(i*1.7),0x76a631,16);
        if (m.mid && i%2) m.at(1.87*i,.45,1.44).grass(1.31,0x5f7937);
      }
      heron(m.at(1.07,.67,2.94,1.27));
      for (const s of both) for(let j=0;j<m.n(11,7,3);j++) {
        const reed=m.at((4.41+j*.49)*s,.42,1.87+.61*sin(j*2.39));
        const h=1.42+.63*cos(j*3.4);
        reed.post(0,0,0,h,.037,0x899f36,M.leaf);
        reed.post(0,0,h-.14,h+.27,.076,0x864424,M.wood);
      }
      if (m.mid) for (let j=0;j<4;j++) m.at(j*1.74-3.54,.06,5.92).lotus(.7,C.bone);
    },
    echo(m) {
      stilt(m,0x9f4e32,2.14);
      for (const s of both) m.at(s*3.48,.06,-1.1).grass(2.72);
    },
  });

  // T09 · A flat-sided tanker with two continuous strakes of painted
  // plating. The strakes follow the flared bow, stem and transom.
  function tankerHull(b) {
    const body=0x354956, beam=3.645, length=14.665;
    const side=b.mid?[[.76,-1],[.96,-.91],[1,-.74],[1,.54],[.87,.76],[.52,.91],[.08,1]]:
      [[.8,-1],[1,-.74],[1,.54],[.7,.88],[.06,1]];
    const outline=side.concat(side.slice().reverse().map(([x,z])=>[-x,z]));
    const row=(y,c)=>outline.map(([x,z])=>{
      const u=Math.max(0,z-.54);
      return [beam*x*(y<0?.72:1),y+u*u*3.1*Math.max(0,y/3.72),
        length*z*(y<0?.87:1)-u*(3.72-y)*.34,c];
    });
    const paint=[[-1.22,C.rust],[.17,body],[1.13,0xb03d24],[1.61,body],[1.97,C.bone],[2.34,body],[3.57,C.cream],[3.72,C.iron]];
    for(let i=1;i<paint.length;i++){
      const [y,c]=paint[i-1];
      b.skin([row(y,c),row(paint[i][0],c)],M.paint);
    }
    b.cap(row(-1.22,C.rust),[0,-1.22,0,C.rust],M.paint,true);
    b.cap(row(3.72,C.iron),[0,3.72,0,C.iron],M.metal);
  }

  record("industrial",[3.41,.08,4.19,-.24],{
    tug(m) {
      const f=m.at(.57,0,.36,1.29), b=f.float(14.7,5.3,.91);
      b.tug(14.7,5.3,0xb93c23);
      f.cleat(b,-8.07,1.78,-3.61);
      f.cleat(b,8.07,1.78,-3.61);
    },
    shed(m) {
      const q=m.quay(19.7,12.15,1.27,0x756960);
      q.box(0,3.16,-.71,18.3,6.34,9.18,0xa84b28,M.rock);
      for (let i=0;i<4;i++) {
        const f=q.at(4.57*(i-1.5),6.28,-.71);
        const h=2.64;
        for (const s of both) {
          const z=s*4.62;
          f.tri([-2.29,0,z],[2.29,0,z],[1.37,h,z],C.rust,M.metal);
          const wall=f.at(0,-6.27,z,s<0?PI:0);
          wall.panel(0,2.53,.027,3.67,4.84,0x3c4748,M.metal);
          wall.panel(0,4.39,.065,3.42,.61,C.glass,M.glass);
          wall.panel(0,5.36,.06,1.34,.192,i===1?0xff932d:0xffe6a8,M.light);
          if (m.mid) wall.box(0,5.51,.111,1.58,.116,.34,C.iron,M.metal);
          if (m.mid) for (const side of both) wall.box(side*1.98,2.66,.081,.176,5.44,.15,C.gold,M.metal);
          if (m.near) for (let j=0;j<8;j++) wall.panel(0,.49+j*.39,.057,3.6,.062,C.steel,M.metal);
        }
        f.quad([-2.3,0,4.66],[1.37,h,4.66],[1.37,h,-4.66],[-2.3,0,-4.66],C.iron,M.metal);
        f.quad([1.37,h,4.66],[2.3,0,4.66],[2.3,0,-4.66],[1.37,h,-4.66],0x68bada,M.glass);
        if (m.mid) f.box(1.37,h,0,.29,.21,9.54,C.steel,M.metal);
      }
      if (m.near) q.ladder(-8.63,3.98,.01,6.29);
    },
    dockGrid(m) {
      m.footing(-2.045,10.46,10.5,0x3c444b,M.metal);
      for (let i=-2;i<=2;i++) for (let j=-2;j<=2;j++) {
        const c=(i+j)%3===0?0x634936:0x777268;
        const p=m.at(i*2,-2.09,j*2);
        p.box(0,.22,0,1.92,.51,1.93,c,M.rock);
        if (m.mid) {
          p.box(-.94,.59,0,.098,.43,1.96,C.rust,M.metal);
          p.box(0,.59,-.94,1.95,.43,.089,C.rust,M.metal);
          if (m.near) p.box(.58,.46,.54,.27,.078,.49,0x395441,M.rock);
        }
      }
      for (const sign of both) {
        const x=sign*3.5;
        m.line([[x,-1.64,-4],[x,-.44,-4],[x,-.44,4],[x,-1.64,4]],.23,C.rust);
      }
    },
    tanker(m) {
      const q=m.at(0,0,0,1.45),b=q.float(29.33,7.29,1.22);
      tankerHull(b);
      b.box(0,5.37,-7.11,5.82,3.28,5.18,0xd9d3bb,M.metal);
      b.at(0,6.97,-7.02).wheelhouse(6.33,4.28,2.14);
      b.at(.87,9.22,-7.11).mast(4.78,C.iron);
      b.post(-1.39,-10.68,4.12,9.07,.96,C.red,M.paint);
      b.post(-1.39,-10.68,9.02,9.79,.96,C.black);
      for (const s of both) {
        const f=b.at(s*3.645,0,-1.52,s*PI*.5);
        f.panel(-7.93*s,1.84,.022,1.3,3.29,C.navy);
        for (let i=0;i<9;i++) f.panel(s*(-7.93+(i%2?.21:0)),.39+i*.361,.047,i%2?.45:.89,.158,C.white);
        if (m.mid) {
          f.at(0,3.73,-.28).rail(18,.83,10);
          for (let i=0;i<4;i++) b.post(s*1.38,-2.79+i*3.34,3.69,4.68,1.17,C.rust);
        }
        b.rod([s*.47,4.49,-4.82],[s*.47,4.49,8.5],.26,.26,C.steel,M.metal,7,true);
      }
      if (m.near) {
        b.ladder(2.48,-4.47,3.72,7.06);
        for (let i=-4;i<=7;i++) b.box(0,4.18,i,.38,.72,.24,C.iron,M.metal);
      }
      q.cleat(b,-14.62,4.05,-4.15);
    },
    echo(m) {
      const f=m.at(0,0,0,-1.31),b=f.float(9.74,3.8,.72);
      b.hull(9.74,3.8,1.13,C.red,.72);
      b.at(0,1.17,0).wheelhouse(2.63,4.17,2.16,C.cream);
      b.post(0,-2.83,1.21,4.33,.47,C.black);
      for (const s of both) b.at(s*1.87,.88,0,s*PI*.5).ring(.51,.46,.165,C.black);
      f.cleat(b,-5.27,1.38,-2.68);
    },
  });

  // T03 · cooling towers mark the change from crater to factory.
  function cooling(m,h,r) {
    m.turn([[h*.13,r,C.stone],[h*.49,r*.63,C.concrete],[h*.77,r*.51,C.bone],[h,r*.65,C.concrete],
      [h+.027,.58*r,C.iron],[h*.89,r*.52,C.black]],m.n(16,12,8),M.rock);
    for (const s of both) {
      m.post(s*.61*r,0,h-.08,h+.17,.144,C.iron);
      m.post(s*.61*r,0,h+.155,h+.45,.104,0xff391e,M.light);
    }
    for (let j=0;j<m.n(12,9,6);j++) {
      const f=m.at(0,0,0,TAU*j/m.n(12,9,6));
      f.rod([0,0,r*1.09],[r*.24,h*.14,r*.94],.14,.12,C.rust,M.metal,4);
      if (m.near) f.rod([0,0,r*1.09],[-r*.24,h*.14,r*.94],.105,.106,C.rust,M.metal,4);
    }
    if (m.mid) {
      m.at(0,h*.96,0).ring(.64*r,.64*r,.078,C.red,M.paint,true);
      m.at(0,h*.55,0).ring(.602*r,.602*r,.069,C.rust,M.metal,true);
    }
  }
  record("caldera",[4.03,.39,4.61,-.08],{
    crater(m) {
      m.at(-1.61,0,-1.63).crater(8.93,7.23);
      m.at(4.64,0,3.17).crater(4.36,3.87);
      if (m.mid) for (let i=0;i<6;i++)
        m.at(-8+i*1.52,0,4.87+.62*cos(i)).rock(1.2,1.54,2.12+1.12*sin(i),C.basalt);
    },
    chillers(m) {
      const q=m.quay(17.33,12.2,1.44,0x514b45);
      cooling(q.at(-4.21,0,-.6),10.57,3.87);
      cooling(q.at(4.44,0,.72),8.06,3.37);
      for (const y of [1.02,1.94]) {
        q.line([[-6.3,0,3.91],[-6.3,y,4.6],[6.68,y,4.6],[6.68,0,4.52]],.282,C.rust,M.metal,7);
        if (m.mid) for (const x of [-4,-1,1,4]) {
          q.box(x,y,4.6,.092,.68,.68,C.gold,M.metal);
          q.box(x,y*.5,4.57,.11,y,.141,C.iron,M.metal);
        }
      }
    },
    cone(m) {
      m.silt(-2.51,7.23,7.27,0x3c2b34);
      m.at(-.87,-2.12,-.1).crater(5.56,1.94);
      m.at(3.46,-2.42,2.34).crater(2.73,1.35);
      if (m.mid) for (let i=-2;i<=2;i++)
        m.at(i*1.6,-2.31,-4.6).rock(1,1.21,1.43+.4*sin(i),C.basalt);
    },
    vents(m) {
      m.bank(12.52,10.6,1.23,0x513a3c,M.rock);
      for (let i=0;i<6;i++) {
        const f=m.at(0,0,0,TAU*i/6).at(0,1.1,6.84);
        const h=2.19+.45*cos(i);
        f.crater(2.5,h);
        if (i%2||m.mid) f.at(0,h*.6,0).plume(2.74+i*.44,C.snow,1.42);
      }
      const f=m.at(0,1.22,0);
      f.post(0,0,0,7.42,1.26,C.steel);
      for (const y of [1.42,3.46,5.5]) f.post(0,0,y,y+.77,1.29,C.red,M.paint);
      f.post(0,0,7.39,7.79,1.46,C.iron);
    },
    echo(m) {
      const f=m.quay(8.76,6.67,.91,0x645755);
      cooling(f,5.32,2.88);
      if (m.mid) f.line([[-3.81,0,2.1],[-3.81,2,2.1],[-1.33,2,2.1]],.2,C.rust);
    },
  });
})();
