(() => {
  "use strict";

  const { register, episode, M, TAU, sin, cos, PI, span, along, abs, lerp } = SeaRace.monumentKit;
  const ivory = 0xffefcb, teak = 0x97633b, snow = 0xf1fbfe, ochre = 0xd79248;

  // T17 • Resorts
  const red=0xc83934, gold=0xf6b534, turquoise=0x1abab9, ink=0x273945,
    navy=0x20486b, bronze=0x97633c, basil=0x467445;
  function marina(m){
    const paths=[
      t=>[13*cos(3.2*PI*t),29-25*t,14*sin(3.2*PI*t)],
      t=>[16*cos(3*PI*t+2),29-25*t,15*sin(3*PI*t+2)],
      t=>[17*cos(3.4*PI*t+4),29-25*t,17*sin(3.4*PI*t+4)],
    ];
    m.post(0,0,-4,4,8.5,navy,M.paint);
    m.post(0,0,4,30,4,turquoise,M.paint,4.1,10);
    for(const y of [10,17,24,30])m.post(0,0,y,y+.71,y===30?15:5.11,snow,M.paint);
    for(let i=0;i<3;i++){
      const route=paths[i], c=[0xff5746,0x71d53b,0x00b7de][i];
      const tube=span(m.n(43,27,17),route);
      m.tube(tube,1.94,c,M.paint,m.n(9,7,5));
      for(const t of [.22,.52,.85]){
        const [x,y,z]=route(t);
        m.post(x,z,-3,y-.92,.49,navy,M.metal);
        if(m.mid)m.line([x,y-1.11,z],[x*.5,y-3,z*.5],.26,snow);
      }
      const [x,y,z]=route(1);
      m.tube([[x,y,z],[x*1.27,y*.44,z*1.27],[x*1.45,.1,z*1.45]],1.56,0xaae9fa,M.falls);
      if(m.near)m.tube(tube.map(([x,y,z])=>[x,y+1.83,z]),.23,ivory,M.paint,4);
    }
    const spiral=m.at(21,0,-8);
    spiral.post(0,0,-3,26,1.08,snow,M.metal);
    spiral.girder([[-10,29,0],[0,26,0],[6,24,0]],3.62,.87,gold,M.paint);
    spiral.tube(span(m.n(60,37,23),t=>[8.3*cos(5*PI*t),24-22*t,9*sin(5*PI*t)]),
      1.67,gold,M.paint,6);
    for(const x of [-4,4])m.post(x,-2,30,39,.51,navy,M.metal);
    m.line([-4,37.59,-2],[4,37.59,-2],.42,navy);
    // Pour about a pin on the rear rim. The entire swing clears the deck.
    m.pivot(0,37.59,-2,episode(2,(u,p)=>[0,1.58*sin(p*PI)]),joint=>{
      const bucket=joint.at(0,-2.81,2);
      bucket.post(0,0,-1.6,3.8,1.78,red,M.paint,2.71,10);
      bucket.post(0,0,3.3,4,2.84,gold,M.paint,2.84,10);
      bucket.post(0,0,3.98,4.06,2.4,turquoise,M.glass);
    });
  }

  function santorini(m) {
    const blue=0x236fb8;
    m.turn([[-4,53,0x535057,0,0,.57],[8,47,0x96796e,0,-4,.51],
      [19,40,0xc0ad8e,-4,-12,.4],[35,27,0xd1c4a4,-8,-22,.37],
      [42,13,0xc7b99b,-9,-22,.54]],m.n(19,14,9),M.rock,false);
    for(let tier=0;tier<4;tier++){
      const n=[7,6,5,3][tier],z=20-13*tier;
      for(let j=0;j<n;j++){
        const x=12*(j+.5-n/2)-tier*2;
        const h=14+tier*9+3.26*cos(j*2.7+tier);
        const p=m.at(x,0,z-4*sin(.81*j),.23*sin(j));
        p.box(0,h-8,0,12.4,16,13,snow,M.paint);
        p.box(0,h-1,0,12.9,.52,13.71,ivory,M.paint);
        if((j+tier)%3===1){
          p.post(0,0,h-.3,h+3.46,4.24,snow,M.paint);
          p.oval(0,h+3.56,0,4.69,4.54,4.71,blue,M.paint);
        } else {
          p.box(0,h+.14,0,8.3,.33,8.1,turquoise,M.glass);
          p.box(0,h+.19,5.94,12.4,.51,.51,blue,M.paint);
        }
        for(const yaw of [0,PI]){
          const face=p.at(0,h,0,yaw);
          face.panes(0,-7.41,6.53,10.5,5.8,3,1,blue,M.glass);
          if(m.mid){
            face.box(0,-7.3,7,10,.34,2,ivory,M.paint);
            if(m.near && !yaw)for(const x of [-4,0,4]){
              face.turn([[-7.3,.51,0x458155,x,7.4],[-6.85,1.37,0xc23a78,x,7.5],
                [-6.13,.53,0xe15591,x,7.6]],5,M.leaf,false);
            }
          }
        }
      }
    }
    const dome=m.at(-17,41,-17);
    dome.post(0,0,-6,9,6.6,ivory,M.paint);
    dome.oval(0,9,0,7.5,7.5,7.5,blue,M.paint);
    dome.post(0,0,15,20,.36,snow,M.paint);
    dome.line([-1.46,18.3,0],[1.46,18.3,0],.32,snow);
    if(m.mid){
      for(let j=0;j<5;j++){
        const terrace=m.at(-31+j*13,0,-22-7*sin(.72*j),PI);
        const h=12+8*sin(.72*j);
        terrace.box(0,h/2,0,13,h,11,snow,M.paint);
        terrace.panes(0,2,5.63,11,h-3,3,3,blue);
        terrace.box(0,h+.14,0,9,.5,7,turquoise,M.glass);
      }
      const belfry=m.at(4,38,-17);
      for(const x of [-4,4])belfry.box(x,6,0,2.1,14.4,6.1,snow,M.paint);
      belfry.at(0,13,0).arch(6.1,3.8,6.1,1.2,snow,M.rock);
      belfry.post(0,0,17.92,18.37,5.6,blue,M.paint);
      belfry.pivot(0,14.51,0,episode(1,(u,p)=>[0,0,.62*u*sin(p*TAU*3)]),bell=>{
        bell.turn([[-5.7,2.41,bronze],[-4.8,1.74,0xc3894b],[-1.3,1.24,bronze],[-.7,.42,gold]],9,M.metal);
        bell.post(0,0,-6.61,.71,.24,gold,M.metal);
        bell.oval(0,-6.34,0,.53,.61,.53,gold,M.metal,6);
      });
      const road=m.at(26,0,15,-.21);
      for(let i=0;i<20;i++)road.box(-.32*i,8+i*.51,18-i*.84,9,.71,1.42,snow,M.rock);
    }
  }

  function barbados(m) {
    const hues=[0xe95158,0xffaf36,0x61b95b,0x1eaaa5,0xb7317d];
    for(const s of [-1,1]){
      const stage=m.at(s*20,0,-3,-s*.29);
      stage.post(0,0,-3,3,16,navy,M.paint,16.3,13);
      stage.post(0,0,3,4,16.5,gold,M.paint,16.5,13);
      for(let j=-4;j<=4;j++){
        const a=j*.27, c=hues[j+4>=5?j-1:j+4];
        const from=[0,5,-4],to=[18*sin(a),15+14*cos(a),-6];
        if(m.mid)stage.line(from,to,.52,gold,M.paint);
        stage.oval(...to,2.55,2,1.93,c,M.paint,m.mid?7:5);
        stage.girder([from,[15*sin(a),11+11*cos(a),-5],to],3.72,1.4,c,M.fabric,[0,0,1]);
      }
      const drum=(p,y,r,c)=>{
        const n=p.mid?12:8;
        p.rod([0,y,0],[0,y,5],r,r,c,M.paint,n,true);
        p.rod([0,y,5],[0,y,5.6],r*.95,r*.95,ivory,M.fabric,n,true);
        if(p.mid)p.ring(0,y,5.6,r,r,.51,gold);
        if(m.mid)for(let j=0;j<8;j++){
          const a=j*PI/4;
          p.line([r*cos(a),y+r*sin(a),0],[r*cos(a+.23),y+r*sin(a+.23),5],.22,snow,M.fabric);
        }
      };
      drum(stage,12.1,8.3,red);
      for(const x of [-9,9])drum(stage.at(x,0,5),7.3,3.94,turquoise);
      for(const dir of [-1,1]){
        stage.pivot(dir*1.3,12,6.8,episode(1,(u,p)=>{
          const beat=(.5+.5*dir*cos(p*TAU*5+s*1.34))*u;
          return [0,.38*(1-beat),-.19*dir*u];
        }),stick=>{
          stick.line([0,0,0],[-dir*5.7,7,0],.33,teak,M.wood);
          stick.oval(-dir*5.7,7,0,1.11,1.11,1.11,red,M.paint,7);
        });
      }
      if(m.mid)for(const yaw of [-1,1]){
        const pennant=stage.at(13*yaw,4,-3);
        pennant.post(0,0,0,14,.32,teak,M.wood);
        pennant.tri([0,13,0],[0,8,0],[6*yaw,10,1],hues[yaw+2],M.flag);
      }
    }
  }

  function tahiti(m) {
    const bark=0x603829;
    m.turn([[-2,33,ink,0,0,.58],[2,34,bark,0,0,.6],[4,35,teak,0,0,.6]],m.n(18,14,10),M.wood,false);
    for(const s of [-1,1]) {
      const curtain=m.at(s*22,4,0,-s*.31);
      curtain.box(0,7,0,10,14,6,0xc69545,M.wood);
      curtain.at(0,14,0).roof(14,7,10,0xb8552a,M.wood,.15);
      for(const x of [-2,2])curtain.oval(x,9,3,1.78,1.91,.73,ivory,M.rock);
      curtain.box(0,4.1,3.12,6.4,2.31,.45,bark,M.wood);
      if(m.mid)curtain.at(3*s,0,-6,.41).palm(19);
    }
    m.pivot(0,16,0,t=>[.41*sin(.41*t)],mask=>{
      mask.turn([[-12,6,bark,0,0,.62],[-7,9,0xad6a39,0,0,.61],[2,12,teak,0,0,.51],
        [8,11.4,0x834724,0,0,.54],[10,9,bark,0,0,.52]],m.n(13,10,8),M.wood,false);
      for(const yaw of [0,PI]){
        const face=mask.at(0,0,0,yaw);
        for(const s of [-1,1]){
          face.oval(s*5,3,5,4,3.7,1.92,bark,M.wood);
          face.oval(s*5,3,6.72,2.28,2.51,.71,turquoise,M.light);
          face.oval(s*5,3,7,1.03,1.62,.84,ink,M.rock);
          face.line([s,5,6],[s*10,8,4],1.21,ochre,M.wood,.91);
        }
        face.line([0,4,6],[0,-3,7.4],1.21,teak,M.wood,2.72);
        face.oval(0,-7,4.38,6.31,2.6,1.57,bark,M.wood);
        for(let i=-2;i<=2;i++)face.box(i*1.56,-6.76,5.84,1.14,2,.56,ivory,M.rock);
      }
    });
    for(const s of [-1,1]) {
      m.pivot(0,21,0,episode(1,u=>[0,0,s*.53*(1-u),0,-3.3*(1-u)]),fan=> {
        const mask=fan.at(0,-5,0);
        for(let j=s<0?-5:1;j<=(s<0?0:5);j++){
          const a=j*.21,c=j%2?red:gold;
          const tip=[19*sin(a),18.985*cos(a)+1,0];
          mask.girder([[0,5,0],[12*sin(a),14*cos(a),0],tip],2.96,2.4,c,M.fabric,[0,0,1]);
          if(m.mid)mask.line([0,5,1.1],tip,.14,ivory,M.fabric);
        }
      });
    }
  }

  function monaco(m) {
    const stucco=0xecc997, slate=0x465b68;
    for(const s of [-1,1]){
      const wing=m.at(24*s,0,0);
      wing.box(0,12,0,20,27,27,stucco,M.rock);
      wing.box(0,25.8,0,21,1.2,28,ivory,M.rock);
      wing.at(0,26,0).roof(21,6,28,slate,M.rock,.7);
      wing.post(s*6,0,19,32,8.67,stucco,M.rock);
      wing.oval(s*6,32,0,9,7,9,slate,M.metal);
      wing.post(s*6,0,38,42,.53,gold,M.metal,.16);
      for(const yaw of [0,PI]){
        const face=wing.at(0,0,0,yaw);
        face.panes(0,3,13.56,17,20,4,3,0xf6cd66,M.light);
        for(const x of [-8,-4,0,4,8]){
          face.post(x,14,1,23,.71,ivory,M.rock);
          if(m.mid)face.post(x,14,22,23,1.22,gold,M.metal);
        }
        face.box(0,13,14,19,.93,2.7,ivory,M.rock);
        if(m.mid)face.at(0,23,14).roof(19,3.8,3,ivory,M.rock,.08);
      }
    }
    m.at(0,3,0).arch(29,14,22,6,stucco);
    const lining=z=>span(m.n(28,16,12),t=>[14.5*cos(PI*t),3-14*sin(PI*t),z]);
    m.sheet(lining(-14),lining(14),0x6a483d,M.rock);
    m.at(0,23,0).roof(31,8.88,21,slate,M.paint,.28);
    m.box(0,23,0,32,.8,23,ivory,M.paint);
    for(const yaw of [0,PI]){
      const face=m.at(0,0,0,yaw);
      // The alternating sectors follow a real circular tunnel. The gold
      // bead can orbit the trim while the clear mouth stays open.
      for(let i=0;i<36;i++){
        const at=(k,r)=>[r*cos(k*PI/18),3+r*sin(k*PI/18),14];
        face.quad(at(i,12),at(i,17),at(i+1,17),at(i+1,12),i%2?ink:red,M.paint);
        if(m.mid)face.line(at(i,12),at(i,17),.16,gold);
      }
      for(const r of [12,17])face.ring(0,3,14,r,r,.53,gold,M.metal,false,m.n(42,32,24));
      // The bottom of the circular track is below the waterline.
      face.pivot(0,3,14.4,episode(1,(u,p)=>[0,0,TAU*p]),ball=>ball.oval(14,0,0,1.17,1.17,1.17,snow,M.light,7));
      face.rod([0,24,7],[0,24,12],3.62,3.62,ivory,M.paint,10,true);
      if(m.mid){
        face.ring(0,24,12.2,3.6,3.6,.41,gold);
        face.line([0,24,12.4],[2.11,24,12.4],.28,ink);
        face.line([0,24,12.4],[0,27,12.4],.27,ink);
      }
    }
  }
  register({ marina, santorini, barbados, tahiti, monaco });


  // T18 • Alpine lake architecture
  const balustrade=0xe6cf9e, copper=0x5e9488, mist=0xd7faff, granite=0x737572;
  function como(m) {
    const villa=m.at(0,0,-13);
    villa.box(0,9,0,49,22,22,0xc0ad8e,M.rock);
    villa.box(0,24,0,47,10,19,balustrade,M.paint);
    villa.at(0,29,0).roof(50,5,22,0xae5236,M.paint,.72);
    villa.post(0,0,30,36,7.3,ivory,M.rock);
    villa.oval(0,36,0,7.7,7.2,7.7,copper,M.metal);
    villa.post(0,0,43,44,.61,gold,M.metal);
    for(let i=0;i<5;i++){
      const court=villa.at(16-i*8,0,-12,PI);
      court.box(-4,7,0,2.1,17,3.8,balustrade,M.rock);
      if(i===4)court.box(4,7,0,2.1,17,3.8,balustrade,M.rock);
      court.at(0,14,0).arch(6,4,3.8,1.63,balustrade);
      court.panes(0,2,-.91,6,14,1,1,navy);
    }
    for(const yaw of [0,PI]){
      const facade=villa.at(0,0,0,yaw);
      facade.panes(0,19,9.54,44,10,13,2,navy);
      for(let i=-3;i<=3;i++)facade.post(i*2.7,11,19,29,.61,snow,M.rock,.51,7);
      facade.at(0,29,11).roof(20,5,4,0xe3c686,M.rock,.07);
    }
    for(const s of [-1,1]){
      const bank=m.at(26*s,0,3,-.25*s);
      bank.box(0,3.8,0,8,13,21,0x829362,M.rock);
      if(m.mid)for(const z of [-8,-3,2,7])bank.at(0,10,z).pine(12+4*sin(z),0x526e40);
    }
    // A broad crescent of jets, falling first into a series of travertine
    // bowls and finally into the lake. No disconnected splash sprites.
    for(let i=0;i<4;i++){
      const p=m.at(0,0,3+9*i),height=20-5*i, r=8+1.93*i;
      p.post(0,0,-4,height-2,4,0xb4a287,M.rock,3.1,8);
      p.turn([[height-3,r*.51,0xd1ae83,0,0,.54],[height,r,ivory,0,0,.58],
        [height+.47,r,balustrade,0,0,.58],[height+.51,r*.91,turquoise,0,0,.59]],m.n(20,12,8),M.rock,false);
      for(const s of [-1,1]){
        const source=[s*(r-2),height+.55,0];
        const target=[s*2,height-4.61,9];
        p.tube(span(m.n(17,11,6),t=>{
          const [x,y,z]=along(source,target,t);
          return [x,y+(10-i*1.24)*sin(PI*t),z];
        }),.51,0x82cddd,M.falls,5);
      }
      // Only the jets that land in the same bowl vary in height. The
      // arcs above keep touching both bowls throughout the pressure wave.
      if(m.mid)p.pivot(0,height+.53,0,episode(1,u=>[0,0,0,0,0,0,.03+.97*Math.max(0,Math.min(1,2*u-.31*i))]),jet=>{
        for(const s of [-1,1])jet.tube(span(m.n(15,9),t=>
          [s*lerp(.6,r*.72,t),(17-i*1.57)*4*t*(1-t),1.33*t]),.47,mist,M.falls,5);
      });
      const n=m.n(8,5,3);
      for(let j=0;j<n;j++){
        const a=PI*(j+1)/(n+1);
        p.tube([[r*.88*cos(a),height+.51,r*.51*sin(a)],[r*cos(a),height,r*.59*sin(a)],
          [r*cos(a),height-6.1,r*.63*sin(a)]],.29,0x8bcbd9,M.falls,4);
      }
    }
  }

  function lugano(m){
    const scarp=m.at(31,0,0);
    scarp.turn([[-4,22,granite],[14,20,0x596f5a],[24,18.3,granite,1],[43,15,0x81766b,3],
      [49,15.8,0x59924c,2]],8,M.rock,false);
    scarp.box(0,53,0,25,9,18,0xc97642,M.paint);
    scarp.at(0,57.5,0).roof(29,6,21,navy,M.metal);
    scarp.post(0,0,62,66,.31,ink,M.metal);
    if(m.mid)for(const yaw of [0,PI])scarp.at(0,0,0,yaw).panes(0,51,9.13,22,6,6,1);
    const start=m.at(-38,0,0);
    start.post(0,0,-4,4,15,granite,M.rock,14,9);
    start.box(0,10,0,14,13,19,balustrade,M.paint);
    start.at(0,16,0).roof(18,4,22,red,M.paint);
    for(const x of [-23,-7,7]){
      const h=14+.59*(x+33);
      for(const z of [-6,6]){
        m.line([x,-3,z*1.62],[x,h,z],.97,ink);
        m.line([x,3,z*1.5],[x,h-2,-z],.41,bronze);
      }
      m.box(x,h,0,3.61,1.4,19,ink,M.metal);
    }
    const rail=t=>[-33+58*t,14+t*34.22];
    for(const s of [-1,1]){
      const z=4*s;
      m.girder([[-33,14,z],[25,48.22,z]],6.71,.89,ink,M.metal);
      for(const dz of [-1.6,1.6]){
        m.line([-33,14.61,z+dz],[25,48.83,z+dz],.26,0xabb7bb);
      }
      const [x,y]=rail(.5+s*.22);
      m.pivot(x,y,z,episode(1,(u,p)=>{
        const [a,b]=rail(.5+s*.31*cos(TAU*p));
        return [0,0,0,a-x,b-y];
      }),car=>{
        const colour=s>0?red:gold;
        car.girder([[-5,-1.23,0],[5,4.67,0]],6,2.52,colour,M.paint);
        for(let i=-1;i<=1;i++){
          car.box(i*3.1,4+i*1.83,0,3.21,3.63,5.51,navy,M.glass);
          car.box(i*3.1,5.76+i*1.83,0,3.24,.42,6.11,snow,M.paint);
          if(car.mid)car.box(i*3.1,4.1+i*1.83,0,.23,3.1,5.67,colour,M.paint);
        }
      });
    }
    if(m.mid)for(let i=0;i<6;i++)m.at(26+i*2,46,-7,1.34*i).pine(13+3.1*sin(i));
  }

  function garda(m){
    const stone=0xbab397, capping=0xe1ce9b;
    for(const x of [-21,21])for(const z of [-14,14]){
      const tower=m.at(x,0,z);
      const h=x<0&&z<0?43:27+(x===z*1.5?4:0);
      tower.box(0,h/2-2,0,11,h+4,11,stone,M.rock);
      tower.box(0,h-.6,0,13,2.2,13,capping,M.rock);
      for(let j=0;j<4;j++){
        const side=tower.at(0,h,0,j*PI/2);
        side.panes(0,-h+6,5.53,8,h-12,2,3,0x443832,M.wood);
        for(const x of [-4,0,4]){
          side.box(x,.93,6,2.91,2,1.21,capping,M.rock);
          for(const s of [-1,1])side.tri([x,1.8,6.37],[x+s*1.42,1.8,6.37],[x+s*1.42,4,6.37],capping,M.rock);
        }
        if(m.mid)for(const x of [-4,-2,0,2,4])side.line([x,-4,5.1],[x,-1,6.1],.43,0x8a8269,M.rock);
      }
    }
    for(const s of [-1,1]){
      m.box(21*s,8,0,5,19,25,stone,M.rock);
      for(const z of [-14,14])m.box(13*s,9,z,10,20,5,stone,M.rock);
      const gate=m.at(0,0,0,s===1?0:PI);
      gate.at(0,9,14).arch(16,7,5,3,stone);
      gate.line([-8.5,2,17],[8.5,2,17],.94,bronze);
      gate.box(0,19,14,35,1.2,6,capping,M.rock);
      for(let i=-5;i<=5;i++)gate.box(i*3.1,20.23,16.3,1.76,2,1.36,stone,M.rock);
      gate.pivot(0,0,14,episode(1,u=>[0,0,0,0,13*u,0,1-.67*u]),grille=>{
        for(let x=-7;x<=7;x+=2)grille.post(x,0,0,12.2,.23,ink,M.metal,.3,5);
        for(const y of [2,6,10])grille.box(0,y,0,15,.39,.61,bronze,M.metal);
      });
      gate.pivot(0,2,17,episode(1,u=>[0,-1.31*(1-u)]),bridge=>{
        bridge.box(0,0,7.5,13,.91,15,0x744932,M.wood);
        for(const x of [-6.1,6.1])bridge.box(x,.51,7.5,.51,.51,15,ink,M.metal);
        if(m.near)for(let i=1;i<15;i++)bridge.box(0,.52,i,12,.21,.76,teak,M.wood);
      });
      gate.post(12,21,-4,3.11,4.6,0x8d9a64,M.rock,4.4,6);
      if(m.mid)gate.at(12,3,21).pine(14.1);
    }
  }

  function leman(m) {
    const jet=m.at(-5,0,0);
    jet.post(0,0,-4,2,6,granite,M.rock);
    jet.post(0,0,2,4,3.31,copper,M.metal);
    jet.pivot(0,4,0,episode(1,u=>[0,0,0,0,0,0,.81+.19*u]),plume=>{
      const jet=plume.at(0,-4,0);
      jet.turn([[4,1.71,0xd9fbff],[54,2.46,0xcae7fa,1],[91,3.5,mist,2],
        [115,5.5,snow,4],[126,6.3,0xd1f2ff,7],[130,1.8,snow,9]],m.n(14,9,7),M.falls);
      // At altitude the column separates into a fan. Keep the principal
      // ribbons broad enough to see the downwind arc from the starting line.
      const n=m.n(20,14,9);
      for(let j=0;j<n;j++){
        const a=j*TAU/n;
        const column=span(m.n(20,13,9),u=>{
          const t=u*(1.46+.12*cos(3*a)),peak=107+17*sin(5*a);
          const spread=1.19+t*4.8+t*t*7.81;
          const size=.26+1.66*sin(u*PI)**1.39+.29*u;
          return [cos(a)*spread+3.86*t*t,4+peak*t*(2-t),sin(a)*spread,size];
        });
        jet.tube(column,m.n(.88,1.09,1.46),j%2?snow:mist,M.falls,5);
        if(m.mid){
          const [x,y,z]=column.at(-1);
          for(let i=0;i<5;i++){
            const r=.31+.44*cos(a+i)**2;
            jet.line([x+2*sin(i),y-i*4.4,z+2*cos(i)],
              [x+2*sin(i),y-i*4.4-2*r,z+2*cos(i)],r,mist,M.falls,.25*r);
          }
        }
      }
    });
    // Wind and splashes catch the sunlight above the pump house.
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      jet.tube(span(m.n(13,9,7),t=>{
        const radius=2+22*t;
        return [radius*cos(a),3+(31+6*sin(3*a))*4*t*(1-t),radius*sin(a),.77+sin(t*PI)];
      }),.89,mist,M.falls,4);
    }
    m.girder([[-33,1,-7],[-13,1,-5],[-5,1,0]],8.1,3.11,granite,M.rock);
    m.box(-23,6,-6,12,8,9,ivory,M.paint);
    m.at(-23,10,-6).roof(14,4,11,0xb46138,M.paint,.75);
    if(m.mid)m.panes(-23,4,-1.4,10,4,3,1,navy,M.glass);
  }

  function bariloche(m) {
    const hill=m.at(-30,0,-6);
    hill.turn([[-4,20,granite],[14,18,0x38634d],[33,13,granite],[49,11,snow]],8,M.rock,false);
    hill.box(0,55,0,14,12,13,teak,M.wood);
    hill.at(0,61,0).roof(17,6.38,15,snow,M.snow,.83);
    hill.post(-4,0,64,69,.31,ink,M.metal);
    hill.tri([-4,68.9,0],[-4,65,0],[1,67,0],red,M.flag);
    for(const yaw of [0,PI])hill.at(0,0,0,yaw).panes(0,52,6.55,11.38,6,4,1);
    const rail=(t,z)=>[-24+68*t,5+51*(1-t)**2.1+3.61*t**8,z];
    if(m.mid)for(const side of [-1,1]){
      const slide=episode(1,(_,p)=>{
        const t=Math.max(0,Math.min(1,(p-(side<0?.12:0))/.82));
        const [x,y,z]=rail(t*t,side*7.6);
        const slope=(-107.1*(1-t*t)**1.1+28.88*t**14)/68;
        const drop=11*Math.max(0,(t-.79)/.21)**2;
        const emerge=Math.min(1,12*t);
        return [0,0,Math.atan(slope),x-5*(1-emerge),y+1.01-drop,lerp(-5,z,emerge)+side*drop*.38];
      });
      m.pivot(0,0,0,slide,slush=>{
        for(let i=0;i<7;i++){
          const r=.64+.47*sin(i*1.54)**2;
          slush.oval(i-3,.14*cos(i),sin(i),r,r,r,snow,M.snow,5);
        }
      });
    }
    const count=m.n(28,16,9);
    m.girder(span(count,t=>rail(t,0)),14,2.21,teak,M.wood);
    m.girder(span(count,t=>rail(t,0).map((v,i)=>v+(i===1?1.26:0))),14.41,.63,snow,M.snow);
    for(const z of [-6.6,6.6]){
      m.tube(span(count,t=>rail(t,z).map((v,i)=>v+(i===1?2:0))),.44,red,M.paint,5);
      if(m.mid)for(let i=0;i<=12;i++){
        const [x,y]=rail(i/12,z);
        m.post(x,z,y+.91,y+2,.28,teak,M.wood,.28,4);
      }
      for(let i=1;i<=6;i++){
        const top=rail(i/6,z*.79),lead=rail((i-1)/6,z*.79);
        m.line([top[0],-2,top[2]],top,.97,0x533527,M.wood);
        m.line([lead[0],3,lead[2]],top,.56,teak,M.wood);
        if(m.mid)m.line([top[0],3,top[2]],lead,.57,teak,M.wood);
      }
    }
    if(m.mid)for(let i=0;i<8;i++){
      const site=hill.at(11*cos(.82*i),37,12*sin(.82*i));
      site.pine(14+2.7*sin(i));
    }
  }
  register({ como, lugano, garda, leman, bariloche });


  // T19 • Ocean and sails
  function whaling(m) {
    const bone=0xe7d8b6, patina=0xcbb998;
    for(const z of [-5,5]){
      m.box(0,.29,z,37,2.1,3.8,navy,M.paint);
      m.box(0,1.52,z,37.1,.42,4,teak,M.wood);
      if(m.mid)for(let i=-16;i<=16;i+=4)m.box(i,.3,z,.43,2.2,3.91,snow,M.paint);
    }
    if(m.mid)m.pivot(-6,-1.23,15,episode(1,(_,p)=>[0,0,.14*sin(PI*p),0,0,0,.014+.986*sin(PI*p)**2]),blow=>{
      for(let i=-4;i<=4;i++){
        const stream=span(7,t=>[i*1.81*t*t,13.43*(1-(1-1.42*t)**2),2*sin(i*3.1)*t*t,.93-.68*t]);
        blow.tube(stream,.41,i%2?snow:0x84cdde,M.falls,4);
      }
    });
    const back=t=>[-9+27*t,11.8+1.77*sin(t*TAU)-2*t,0];
    m.tube(span(m.n(22,16,10),t=>back(t)),.73,bone,M.rock);
    m.oval(-10,11.51,0,3.54,2.1,3.54,bone,M.rock,8);
    for(let i=0;i<12;i++){
      const t=.045+i*.055, p=m.at(...back(t));
      const size=.61+.39*sin(i*PI/11);
      p.line([0,0,0],[.41,2.37,0],.73,patina,M.rock,.24);
      if(p.mid)p.rod([-.52,0,0],[.54,0,0],1.13,1.17,bone,M.rock,7,true);
      // Twelve matched pairs. The tips curve back toward the sternum.
      for(const s of [-1,1]){
        const arch=span(m.n(10,7,5),t=>[1.21*t,-9.6*size*t,s*5.2*size*sin(t*PI*.86),1-.51*t]);
        p.tube(arch,.42,bone,M.rock,p.mid?5:3);
      }
    }
    for(const s of [-1,1]){
      const cheek=[[-7,12,0],[-10,13,3*s],[-13,11.5,4*s],[-19.8,9,.27*s,.31]];
      const jaw=[[-9,9.3,1*s],[-13,6.6,3*s],[-17,6.7,2*s,.74],[-20,8,.35*s,.43]];
      m.tube(cheek,1.5,bone,M.rock);
      m.tube(jaw,.94,bone,M.rock);
      m.oval(-10,11.5,s*2.9,2.1,1.71,.69,ink,M.rock);
      m.tube([[12,8.5,0],[17,9,s*1.2],[17.71,12.41,s*6],[17.16,15.927,s*8,.14]],.97,bone,M.rock);
      if(m.mid){
        m.tube([[-3,11,s*3],[-2,8,s*6],[3,5,s*8.52],[7,4.6,s*9,.29]],.42,bone,M.rock);
        for(let j=0;j<4;j++)m.line([2.7,5.3,8.3*s],[7.6,5+j*.29,(9-j*.42)*s],.24,bone,M.rock,.12);
      }
    }
    for(const x of [-10,4,14]){
      m.rod([x,1.3,-4.5],[x,1.3,4.5],.53,.53,ink,M.metal,6,true);
      m.post(x,0,1.3,back((x+9)/27)[1],.42,ink,M.metal);
    }
  }

  function stadium(m) {
    const ring=(r,h,angle)=>[r*cos(angle),h,r*.67*sin(angle)];
    for(let tier=0;tier<3;tier++){
      const r=35+tier*8,h=6+tier*8;
      const n=m.n(45,28,18),gap=.27+.14*tier;
      const curve=(t,y=h,q=r)=>ring(q,y,PI/2+gap+(TAU-gap*2)*t);
      const path=span(n,t=>curve(t));
      m.girder(path,10.6,5.93,tier===1?navy:snow,M.paint);
      m.tube(span(n,t=>curve(t,h-1.42,r+5.41)),.61,tier===1?turquoise:red,M.light,5);
      for(let j=0;j<=n;j++){
        const [x,y,z]=path[j];
        const node=m.at(x,y,z);
        if(tier===0 && j%2===0)node.post(0,0,-9,-2,2.73,ink,M.metal,2.43);
        if(tier>0){
          const below=ring(r-8,h-8,PI/2+gap+(TAU-gap*2)*j/n);
          m.line(below,path[j],1.46,0x82919c);
        }
      }
      if(m.mid)m.pivot(0,0,0,episode(1,(u,p)=>[0,0,0,0,.54*u*(.5+.5*sin(p*TAU*3-tier*1.1)),0]),spectators=>{
        for(let j=0;j<=n;j++){
          const crowd=[0xf08e50,0x338cbe,0xf5c240,0xcf4845];
          const node=spectators.at(...path[j]);
          node.box(0,3.47,0,2.51,2.16,1.62,crowd[j%4],M.fabric);
          if(m.near)node.turn([[4.33,.68,0xb87149],[5,.81,0xd18c66],[5.61,.39,0x512e1a]],5,M.paint,false);
        }
      });
    }
    const dais=m.at(0,0,21);
    dais.post(0,0,-3,16,9,navy,M.paint,8,12);
    dais.post(0,0,16,20,10.2,snow,M.paint);
    dais.post(0,0,20,21,10.2,gold,M.paint);
    dais.turn([[21,6,bronze],[24,3,gold],[27,2.42,gold],[30,6.41,bronze],
      [36,8.5,gold],[44,10,0xffdb73]],m.n(21,14,9),M.metal);
    for(const s of [-1,1])dais.tube([[8*s,42,0],[13*s,42,0],[15*s,39,0],[12*s,34,0],[6*s,31,0]],1.21,gold,M.metal);
  }

  function spinnaker(m) {
    for(const x of [-17,0,17]){
      const hull=m.at(x,0,0,PI/2),k=x===0?1:.77;
      hull.hull([[-4,-20*k,19*k,1.82,navy],[.1,-25*k,21*k,2.33,navy],
        [2,-26*k,22*k,3.12,snow],[5.3,-27*k,23*k,3.31,snow]],ivory);
      if(m.mid)for(const yaw of [0,PI])hull.at(0,0,0,yaw).panes(1,2.4,3.16,24*k,2,7,1);
      for(const z of [-7,6])m.line([x,4,z],[x*.87,12,z],1.23,snow,M.metal);
    }
    for(const z of [-7,6]){
      m.box(0,12.1,z,37,1.61,4.26,snow,M.paint);
      m.line([-16,8,z],[16,8,z],.41,navy,M.metal);
      for(let i=-4;i<4;i++)m.line([4*i,8,z],[4*i+2,12,z],.31,snow);
      for(let i=-4;i<4;i++)m.line([4*i+2,12,z],[4*i+4,8,z],.29,snow);
    }
    m.box(0,13,0,24,1,16,teak,M.wood);
    m.box(-4,15,-3,12,3,7,navy,M.glass);
    m.box(-4,16.91,-3,14,.91,9,snow,M.paint);
    m.post(-4,0,13,51,.84,snow,M.metal,.37,8);
    const canvas=(u,v)=>[-4+24*u*(1-v),17+32*v,2+8.8*sin(u*PI)*(1-v)-5*u];
    const panels=m.n(15,9,6);
    m.pivot(0,17,0,episode(1,u=>[0,0,0,0,0,0,.34+.66*u]),cloth=>{
      const textile=cloth.at(0,-17,0);
      for(let j=0;j<panels;j++){
        const e=k=>span(m.n(9,6,4),t=>canvas(k/panels,t*.99));
        textile.sheet(e(j),e(j+1),j<2?red:j>panels-3?turquoise:snow,M.fabric);
      }
    });
    m.tri([-4,49,1],[-5,19,1],[-21,12,13],navy,M.fabric);
    m.line([-4,50,0],[-21,12,13],.17,ivory,M.fabric);
    m.line([-4,50,0],[0,6,25],.21,ivory,M.fabric);
    m.line([-4,17,2],[20,17,-3],.38,ink);
    m.line([20,17,-3],[17,7,-9],.19,snow,M.fabric);
  }

  function regatta(m) {
    m.hull([[-4,-21,23,6,red],[1,-28,24,7,navy],[2,-32,25,9,snow],
      [8,-34,29,9.63,ivory]],teak);
    const house=m.at(6,0,0);
    house.box(0,12,0,22,9,16,snow,M.paint);
    house.box(0,18,0,26,4,18,navy,M.glass);
    house.box(0,20.68,0,27,1.63,19,gold,M.paint);
    for(const yaw of [0,PI]){
      const wall=house.at(0,0,0,yaw);
      wall.panes(0,10,8.1,21,4,7,1,navy);
      if(m.mid){
        for(let x=-10;x<=10;x+=4)wall.box(x,18,9.04,.46,4.1,.51,ivory,M.paint);
        wall.box(0,14.7,8.43,24,.82,1.7,gold,M.metal);
      }
    }
    const colours=[red,navy,turquoise,gold,ivory];
    for(const [x,h] of [[-18,33],[8,45],[24,26]]){
      m.post(x,0,8,h,.52,ink,M.metal,.32,6);
      m.pivot(x,h-1,0,episode(1,(u,p)=>[.89*sin(TAU*p),0,-.52*u]),flag=>{
        flag.line([0,0,0],[5,-1,1],.21,snow);
        flag.quad([0,0,0],[5,-1,1],[5,-5,1],[0,-4,0],x===8?red:gold,M.flag);
      });
    }
    for(const [x,y,z,h] of [[-31,9,-18,31],[-18,31,8,43],[8,43,24,26]]) {
      const rail=t=>[lerp(x,z,t),lerp(y,h,t)-3*sin(PI*t),0];
      m.tube(span(8,rail),.19,ink,M.metal,4);
      for(let i=1;i<=5;i++){
        const t=i/6,[a,b]=rail(t);
        m.tri(rail(t-.069),rail(t+.069),[a+.62,b-5,1.3],colours[i-1],M.flag);
      }
    }
    if(m.mid){
      for(const z of [-7,7]){
        m.line([-21,9.8,z],[25,9.8,z],.14,snow);
        for(let i=-20;i<=24;i+=4)m.post(i,z,8,10,.17,navy,M.metal,.17,4);
      }
      for(const x of [-8,18])m.oval(x,23,0,2.1,2.4,2.1,snow,M.paint,6);
    }
  }

  function dahab(m) {
    // All five boards use a common rotating frame, preserving the angle of
    // both lines between the rider's bar and the tips of the wind window.
    const rigs=[[-24,-1,33,-.74,0xef4449],[-8,-19,43.77,.08,gold],
      [16,-16,38,.44,0x2ed7b4],[23,7,27,1.38,0xc93271],[0,23,31,2.73,0x699ef3]];
    m.ring(0,.27,0,23,23,1.06,0x9fe5eb,M.falls,true,28);
    m.ring(0,.16,0,18,18,1.01,0x337eb0,M.falls,true,20);
    m.pivot(0,0,0,episode(2,(u,p,t)=>[-t*.54-TAU*p]),swirl=>{
      for(let j=0;j<3;j++){
        const curl=span(m.n(19,14,10),u=>{
          const angle=TAU*(u*.67+j/3),r=13.7*u+2.2;
          return [r*cos(angle),.19+.44*u,r*sin(angle),.11+u];
        });
        swirl.tube(curl,1.15,j===1?mist:0x3389a3,M.falls,4);
      }
    });
    m.pivot(0,0,0,episode(1,(u,p,t)=>[t*.14+.7*u]),group=>{
      for(const [x,z,h,yaw,col] of rigs){
        const p=group.at(x,0,z,yaw);
        p.oval(0,.29,0,2.76,.36,1.17,col,M.paint,7);
        p.line([-.57,.49,0],[-.87,1.7,0],.21,ink);
        p.line([.66,.47,0],[-.63,1.72,0],.24,ink);
        p.line([-.76,1.58,0],[-1.3,2.87,0],.56,col,M.fabric,.47);
        p.oval(-1.25,3.18,0,.39,.45,.39,0xcb8d5b,M.paint,6);
        for(const s of [-1,1]){
          p.line([-1.14,2.6,.37*s],[.44,2.71,.63*s],.19,0xc7834d);
          p.line([.39,2.62,s*.63],[8*s,h-7,1],p.n(.11,.21,.43),snow,M.fabric);
        }
        p.line([.4,2.62,-1],[.4,2.62,1],.13,ink);
        const canopy=(t,v)=>[8*sin(t*PI/2),h-7+7*cos(t*PI/2)-v*(2.45+.49*cos(t*PI)),1+v*5.34];
        const n=p.n(12,8,6);
        for(let i=-n;i<n;i++){
          const a=i/n,b=(i+1)/n;
          p.quad(canopy(a,0),canopy(b,0),canopy(b,1),canopy(a,1),abs(a)>.79?ivory:col,M.fabric);
        }
        p.tube(span(n,t=>canopy(t*2-1,0)),.23,col,M.fabric,4);
        if(p.mid)p.tube([[0,.35,-1],[.5,.21,-4],[-1.2,.27,-8,.14]],.36,snow,M.falls,4);
      }
    });
  }
  register({ whaling, stadium, spinnaker, regatta, dahab });


  // T20 • Aerial stonework
  const iris=0x9d8dcc, moonlit=0x8debe4, slate=0x555274;
  function gulls(m) {
    // Suspended talus narrows like a beak under the concentric winding nest.
    m.turn([[9,1.58,gold,7],[14,7,slate,6],[24,18,0x897e94,2,0,.94],
      [34,28,0xae9b94,0,0,.72],[39,27,0xd5c5b4,0,0,.71],[41,24,basil,0,0,.76]],m.n(15,10,7),M.rock,false);
    for(const s of [-1,1]){
      const shelf=m.at(s*33,0,11*s);
      shelf.turn([[13,1.2,iris],[18,6,0xc0ad8e],[21,7.66,ivory],[22,7.59,basil]],6,M.rock,false);
      if(m.mid)shelf.at(0,22,0).pine(9.71);
      m.turn([[22,1.8,gold,13*s],[26,6,iris,14*s],[33,7.12,ivory,16*s]],6,M.rock,false);
    }
    const twigs=m.n(9,6,4);
    for(let i=0;i<twigs;i++){
      const radius=17.51+i*.61;
      m.tube(span(m.n(18,14,9),t=>[radius*cos(TAU*t),41+i*7/twigs+1.26*sin(4*PI*t+1.1*i),
        radius*.69*sin(TAU*t)]),1.31,i%2?teak:bronze,M.wood,5);
    }
    for(const [x,z,r] of [[-8,4,7],[5,4,5],[0,-5,9]]){
      m.turn([[43,2,mist,x,z],[46,.81*r,0xd0ecec,x,z],[46+r*.53,.87*r,snow,x,z],
        [48+r*1.03,.14*r,ivory,x,z]],m.n(12,9,7),M.ice);
    }
    // The wings hinge at the shoulders of one bird. The inner and outer
    // feather fans overlap the leading edge even at the upstroke.
    const bird=m.at(0,58,8,.35);
    bird.oval(0,0,0,4.6,4.12,8.52,snow,M.paint);
    bird.oval(0,4.31,5,3.71,3.69,3.52,snow,M.paint);
    bird.line([0,3.79,7],[0,2.77,12.41],1.61,gold,M.paint,.19);
    for(const s of [-1,1]){
      bird.oval(s*2.24,4.87,7.53,.61,.68,.59,ink,M.glass,6);
      bird.tri([0,-1,-5],[s*4,-1,-5],[s*6,1,-14],mist,M.fabric);
      bird.pivot(s*3,.5,0,episode(1,(u,p,t)=>[0,0,s*.081*sin(1.7*t+2*TAU*p)]),wing=>{
        wing.girder([[0,0,0],[s*10,-3,1],[s*23,4,-1],[s*36,-4,-7,.16]],
          6.7,1.91,snow,M.fabric);
        for(let i=0;i<wing.n(8,5,3);i++){
          const a=i/wing.n(8,5,3),b=(i+1)/wing.n(8,5,3);
          const edge=u=>[s*(19+13*u),4-6*u,-1-5*u];
          const tip=[s*(27+10*a),-1-4*a,-8-4*a];
          wing.tri(edge(a),edge(b),tip,i%2?navy:ink,M.fabric);
          if(wing.mid)wing.line(edge(a),tip,.57,navy,M.fabric,.12);
        }
      });
    }
  }

  function moon(m){
    const n=m.n(47,32,18);
    // Difference of two eccentric circular arcs, with volume and an open
    // cusp. Both rims are continuous when seen edge-on in the channel.
    const rib=(inner,t,z)=>{
      const s=sin(PI*t),a=(.5+t)*PI;
      const x=34*cos(a)*(inner?.58:1)+8+(inner?8:-.12)*s;
      return [x,37+34*sin(a),z*(.26+5.73*s)];
    };
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n;
      for(const s of [-1,1]){
        const edge=(t,z)=>rib(false,t,z), inset=(t,z)=>rib(true,t,z);
        const u=(i+1)/n;
        if(i===0)m.tri(edge(a,s),edge(b,s),inset(b,s),ivory,M.light);
        else if(i===n-1)m.tri(edge(a,s),edge(b,s),inset(a,s),ivory,M.light);
        else m.quad(edge(a,s),edge(b,s),inset(u,s),inset(a,s),0xffd789,M.light);
      }
      for(const inside of [false,true])m.quad(rib(inside,a,-1),rib(inside,a,1),rib(inside,b,1),rib(inside,b,-1),
        inside?gold:0x9e8dd2,M.glass);
    }
    // The star passes behind the crescent at the peak of the eclipse.
    m.pivot(11,38,0,episode(1,(u,p,t)=>[0,0,t*.32,-26*u,0,-12*u]),star=>{
      for(let i=0;i<10;i++){
        const a=i*PI/5,b=(i+1)*PI/5;
        const p=[15*cos(a),15*sin(a),0],q=[15*cos(b),15*sin(b),0];
        const d=[6*cos((a+b)/2),6*sin((a+b)/2),0];
        for(const z of [-3,3]){
          star.tri([0,0,z],p,d,moonlit,M.light);
          star.tri([0,0,z],d,q,mist,M.light);
        }
      }
    });
    for(let i=0;i<3;i++)m.ring(0,1.8+i*2.21,0,18+6*i,17+4*i,.82,iris,M.light,true);
    if(m.mid)for(let i=0;i<12;i++){
      const a=TAU*i/12;
      const p=m.at(27*cos(a),0,23*sin(a));
      const h=7+4*sin(4*a);
      p.post(0,0,-1,h,.61,iris,M.rock,.34,6);
      p.oval(0,h,0,2.41,1.6,2.34,moonlit,M.light,6);
    }
  }

  function crown(m) {
    const ruby=0xbe245e;
    m.turn([[-4,32,navy,0,0,.81],[5,36,copper,0,0,.82],[7,37,gold,0,0,.86],
      [9,36,ivory,0,0,.87]],m.n(18,14,9),M.metal,false);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const tower=m.at(26*cos(a),9,22*sin(a));
      tower.post(0,0,0,13,4.53,ivory,M.rock,4,8);
      tower.post(0,0,13,15,5.63,gold,M.metal);
      tower.oval(0,15,0,5.39,7,5.39,copper,M.glass);
      tower.post(0,0,20,25,.66,gold,M.metal,.16,5);
      if(m.mid)for(const yaw of [0,PI])tower.at(0,0,0,yaw).panes(0,3,4.23,4,8,2,2,navy);
    }
    m.post(0,0,9,28,16,0x537291,M.rock,13,10);
    m.post(0,0,26,32,18,gold,M.metal,19.5,12);
    m.pivot(0,31,0,episode(2,u=>[.42*u,0,0,0,0,0,.31+.69*u]),bezel=>{
      for(let i=0;i<10;i++){
        const a=i*TAU/10;
        const tooth=bezel.at(19*sin(a),0,19*cos(a),a);
        tooth.tri([-6,0,0],[6,0,0],[0,9,2],gold,M.metal);
        tooth.oval(0,7.7,1.94,1.94,2.41,1.94,ruby,M.glass,7);
      }
    });
    const shaft=m.at(0,0,-1);
    shaft.pivot(0,0,0,episode(1,u=>[0,0,0,0,-9*(1-u)]),trident=>{
      trident.post(0,0,31,76,2.38,gold,M.metal,1.6,9);
      for(const s of [-1,1]){
        trident.tube([[0,45,0],[12*s,47,0],[18*s,53,0],[20*s,67,0]],2.46,gold,M.metal);
        trident.post(20*s,0,66,74,4.12,gold,M.metal,.14,4);
      }
      trident.post(0,0,70,82,5,gold,M.metal,.17,4);
      trident.oval(0,46,2,3.97,5.2,2.1,moonlit,M.light);
    });
  }

  function naxos(m){
    for(const s of [-1,1]){
      const column=m.at(23*s,0,0);
      column.turn([[-3,9.3,slate],[4,10,iris],[5,9.11,snow]],7,M.rock,false);
      column.box(0,15,0,11,15,13,ivory,M.rock);
      column.pivot(0,26,0,episode(1,u=>[s*.71*(1-u),0,0,0,0,0,1+.73*u]),stone=>{
        stone.box(0,0,0,8,4.81,10.5,0xcebbbe,M.rock);
      });
      column.box(0,41,0,11,21,13,ivory,M.rock);
      column.box(0,52,0,16,3,15,snow,M.rock);
      column.box(0,54,0,18,1.42,16,gold,M.metal);
      for(const y of [7.6,22.4,30.7])column.box(0,y,0,11.38,.56,13.23,moonlit,M.light);
      if(m.mid)for(const z of [-6.6,6.6]){
        column.tube([[-3,37,z],[2,39,z],[1,40.5,z],[5,45,z]],.26,iris,M.rock,4);
        for(let i=0;i<3;i++)column.post(i*2.9-2.9,z,9,20,.43,0xc7c0b9,M.rock,.43,4);
      }
      if(m.mid)for(let i=0;i<4;i++){
        const fragment=column.at(s*(4+i*1.39),19+i*4,-5.7+i*2,.24*i);
        fragment.box(0,0,0,2.2,2.3,3.1,ivory,M.rock);
      }
    }
    m.box(0,60,0,68,8,16,snow,M.rock);
    m.box(0,56.2,0,68.9,.8,17,gold,M.metal);
    m.ring(0,33,1,16,16,1.54,gold);
    m.pivot(0,33,0,episode(2,(u,p,t)=>[0,0,t*.14+.94*u]),disc=>{
      disc.rod([0,0,-2],[0,0,2],9,9,0xffd96c,M.light,18,true);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        disc.line([cos(a)*8,sin(a)*8,0],[cos(a)*14,sin(a)*14,0],.92,gold,M.metal,.24);
      }
    });
    if(m.mid)for(const yaw of [0,PI]){
      const face=m.at(0,0,0,yaw);
      for(let i=-6;i<=6;i++)face.box(i*4.86,60,8.05,2.71,5,.31,0xc7c8d1,M.rock);
    }
  }

  function seychelles(m) {
    const stone=0x798273, scale=0x668270, clover=0x52863f;
    m.turn([[-6,21,0x485a52,0,0,.82],[5,29,stone,0,0,.78],[11,28,0xaab287,0,0,.77],
      [20,18,scale,0,0,.78],[25,8,clover,0,0,.82]],m.n(20,14,9),M.rock,false);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      const plate=m.at(19*sin(a),11,15.1*cos(a),a);
      const c=i%2?0x729378:0x899969;
      plate.turn([[-4,9.34,0x485a52,0,0,1.22],[-1,9.47,c,0,0,1.22],
        [10,6.14,c,0,-5,1.31],[12,4.33,clover,0,-6,1.33]],6,M.rock,false);
    }
    m.turn([[19,15,0x4f634f],[25,14.61,scale],[27,13.34,clover]],6,M.rock,false);
    m.at(-4,27,-3).pine(21,clover);
    for(const [x,z] of [[3,-8],[6,3],[-6,4],[0,6]])m.at(x,27,z,x).palm(12+4*cos(x));
    m.pivot(22,4,11,episode(1,(u,p,t)=>[0,0,.11+.43*u+.036*sin(.61*t)]),head=>{
      head.tube([[0,0,0],[7,2,2],[13,3,3,.88]],5.26,stone,M.rock);
      head.oval(14,3,3,8.51,7.42,7.41,0x839667,M.rock);
      head.oval(19,1,3,4.74,3.21,6.62,0xacac7e,M.rock);
      for(const s of [-1,1]){
        head.oval(16,5,s*6.32+3,2.22,2.13,1.44,gold,M.rock);
        head.oval(16.6,5,s*7.27+3,1.46,1.46,.86,ink,M.glass);
        head.line([16,.41,3+s*5.61],[23,.41,3+s*2.72],.37,ink);
      }
    });
    for(const s of [-1,1])for(const x of [-1,1]){
      const arm=m.at(x*13,1,11*s);
      arm.tube([[0,0,0,1,1],[7*x,1,9*s,1.5,.87],[14*x,0,15*s],
        [18*x,-3,19*s,.41,.42]],4,stone,M.rock);
      if(m.mid)for(let j=0;j<3;j++)arm.line([8*x,4,j*2+9*s],[14*x,.3,15*s],.44,0x94a48a,M.rock);
    }
  }

  register({ gulls, moon, crown, naxos, seychelles });

})();
