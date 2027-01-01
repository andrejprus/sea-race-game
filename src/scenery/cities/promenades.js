(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, forms: { radial, ring } } = k;
  const { stucco, ashlar, trim, slate, both, hip, dial, pick, adult, coat, elm, leaves, blooms, spruce } = k.shore;
  const { copper, ink, clay, gold, block, portico, dome, line, ball, turret, pennant } = k.quarters;

  function gazebo(m, q, world, s) {
    m.turn([[-.3,6.1,s.roof],[.31,6.1,s.roof],[.51,5.75,trim]], 8, ashlar, false);
    radial(m, 8, f => {
      f.rod([0,.42,5], [0,5.8,5], .24, .17, trim, M.paint, 8);
      for (const sign of both) line(f, [0,4.28,5], [sign*1.6,5.81,4.43], .11, trim);
    });
    m.turn([[5.66,6.84,trim],[5.97,6.86,s.roof],[7.3,3.8,s.roof],[9.6,.64,s.roof]], 8, M.metal, false);
    pennant(m.at(0,9.5,0), 2.85, s.accent);
    for (let i=0; i<5; i++) adult(m.at(q(-3,3),.52,q(-2,3),q(-2,2)), 1.72, pick(q, coat));
    for (const sign of both) {
      elm(m.at(8*sign,0,-1), q, 9.9, 3.26, pick(q, leaves));
      blooms(m.at(sign*7,0,3.4), q, 2.1, s.accent);
    }
  }

  function market(m, q, world, s) {
    for (const sign of both) {
      const shop=m.at(sign*5.19,0,-1.7,-sign*.17);
      block(shop, 8.86, 6.43, 2, sign>0?0xffdda4:0xf5c1a8, s.roof, { h:3, cut:.46, arcade:true });
      for (let i=0; i<11; i++) {
        const x=(i-5)*.8, c=i%2 ? trim : s.accent;
        shop.quad([x-.4,3.65,3.22], [x-.4,2.77,6.33], [x+.4,2.77,6.33], [x+.4,3.65,3.22], c, M.fabric);
        shop.box(x,2.61,6.33,.79,.34,.12,c,M.fabric);
      }
      shop.box(0,.54,5.32,7.88,1.08,1.03,0x855937,M.wood);
      for(let j=0; j<32; j++)
        ball(shop, q(-3.64,3.6), q(1.19,1.38), q(4.98,5.71), .186, pick(q,[0xcc4628,0x75b13c,gold]));
      for(let i=0; i<3; i++) adult(shop.at(q(-3,3),0,6.89,3.1),1.75,pick(q,coat));
    }
  }

  function mill(m, q, world, s) {
    m.turn([[-.44,4.82,0x938063],[.91,4.7,0x8e7563],[1.13,4.54,trim],[11.3,3.15,0xf4ddaf]], 12, stucco);
    m.turn([[11.2,3.87,s.roof],[12.68,3.32,s.roof],[14.77,.22,s.roof]], 12, M.wood, false);
    const blades = world ? world.move(m,t=>[0,10.15,4.82,0,0,t*.32]) : m.at(0,10.15,4.82);
    line(m, [0,10.15,2.89], [0,10.15,4.99], .43, slate);
    ball(blades, 0,0,0,.61,s.accent);
    for (let j=0; j<4; j++) {
      const a=j*TAU/4+.48;
      const at=(d,w)=>[d*Math.cos(a)-w*Math.sin(a),d*Math.sin(a)+w*Math.cos(a),0];
      line(blades, at(.21,0), at(8.61,0), .13, 0x684433, M.wood);
      blades.quad(at(2.4,.13),at(8.58,.13),at(8.58,1.52),at(2.4,1.03),trim,M.fabric);
      for (let i=0; i<5; i++) line(blades, at(3+i*1.28,-.43),at(3+i*1.28,1.18+i*.102),.061,clay,M.wood);
    }
    for (const sign of both) spruce(m.at(sign*7.7,0,-2),q,q(6,11),2.27,0x42633a);
  }

  function bandstand(m, q, world, s) {
    portico(m.at(0,0,1.65),17,6.84,7);
    portico(m.at(0,0,-1.65,Math.PI),17,6.84,7);
    dome(m.at(0,7.61,0),4.19,4.2,s.roof);
    for (const side of both) for(let j=0;j<3;j++)
      adult(m.at(side*q(3,8),0,q(5.42,7.67),q(-1,1)),1.71,pick(q,coat));
  }

  function yard(m, q, world, s) {
    block(m.at(-3,0,-2),12,8,2,0xa55738,slate,{arcade:true,cut:.37,h:3.26});
    for (let j=0; j<8; j++) {
      const c=pick(q,[s.accent,0x3c878a,clay,0xcbaa59]);
      const f=m.at(4.9+(j%2)*2.87,Math.floor(j/4)*2.42,Math.floor((j%4)/2)*5.7-3);
      f.box(0,1.2,0,2.74,2.38,5.48,c,M.metal);
      for (let i=0; i<7; i++) f.box(.32*(i-3),1.2,2.76,.097,2.11,.094,tint(c,.74),M.metal);
    }
    const a=m.at(-2,0,5);
    for (const side of both) line(a, [side*2.7,0,0], [0,9,0], .37, gold);
    line(a, [-3,8,0], [8,14,0], .38, gold);
    line(a, [-2.4,8.3,0], [1,13.4,0], .1, ink);
    line(a, [1,13.4,0], [8,14,0], .1, ink);
    line(a, [7,13.56,0], [7,6.8,0], .072, ink);
    a.box(7,6.2,0,2.3,1.51,1.86,s.roof,M.wood);
  }

  function grove(m, q, world, s) {
    for (let i=0; i<7; i++) {
      const f=m.at(2.74*(i-3),0,q(-3,1));
      if (i%2) spruce(f,q,q(10,17),2.6,0x315640);
      else elm(f,q,q(6,11),q(2.3,3.7),pick(q,leaves));
      blooms(f.at(0,0,4.4),q,1.83,i%2 ? trim : s.accent);
    }
  }

  function beacon(m, q, world, s) {
    m.turn([[0,3.48,slate],[1.37,3.34,slate],[1.39,3,trim],[5,2.52,trim],
      [5.02,2.52,clay],[9.3,2.28,clay],[9.32,2.28,trim],[13,1.87,trim],
      [13.21,2.86,ink],[13.62,2.86,ink],[13.68,1.54,gold],[16,1.54,gold]],12,M.paint);
    m.turn([[16,2.23,s.roof],[17.78,.11,s.roof]],12,M.metal);
    radial(m,8,f=>line(f,[0,13.4,1.54],[0,16.3,1.54],.095,ink));
    ball(m,0,14.7,1.54,.56,0xfffdcc);
    block(m.at(6.6,0,-.8),6.4,6,1,0xf9dfaa,s.roof,{pitch:2.33});
  }

  function garden(m, q, world, s) {
    const pool=0x218fa2;
    m.turn([[-.26,6.61,trim],[.75,6.61,trim],[.79,6.2,pool]],24,ashlar);
    m.turn([[.79,.75,copper],[2.5,.51,copper],[3.14,3.62,copper],[3.39,3.65,pool],
      [3.4,.46,copper],[5.83,.34,gold],[6.07,1.75,gold]],16,M.metal);
    radial(m,12,f=>{
      const at=i=>[0, 3.33+1.86*i-.624*i*i, 3.46+.64*i];
      for(let i=0;i<7;i++)line(f,at(i*.57),at((i+1)*.57),.086,0x94edff,M.falls);
    });
    for(const side of both) {
      elm(m.at(side*8.46,0,-2.46), q, 10.1, 3.58, 0x849f3c);
      blooms(m.at(side*6.41,0,4.21),q,2.24,s.accent,42);
    }
  }

  function fort(m, q, world, s) {
    m.box(0,3.92,0,15,8.11,4.23,0xa96849,ashlar);
    for (let j=-4; j<=4; j++) m.box(j*1.6,8.55,0,.85,1.24,4.23,0x995637,ashlar);
    for (const side of both) turret(m.at(side*7,0,0),3.29,11.38,0xc19872,s.roof,5.71);
    dial(m.at(0,5.18,2.17),1.38);
  }
  Object.assign(k.quarters.stops,{ gazebo, market, mill, bandstand, yard, grove, beacon, garden, fort });
})();
