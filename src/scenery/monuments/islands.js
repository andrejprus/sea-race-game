(() => {
  "use strict";

  const { register, episode, M, TAU, sin, cos, PI, span, mix, along, abs, lerp } = SeaRace.monumentKit;
  const ivory = 0xffefcb, teak = 0x97633b, snow = 0xf1fbfe, ochre = 0xd79248;

  // T13 • Harbours, garrisons and gate guardians
  const patina=0x4a8476, shadow=0x2d4944, gold=0xe4b34a, copper=0xaa6437,
    umber=0x643a28, crimson=0xaf3025, ink=0x252f35, chalk=0xddd2b9;

  function rhodes(m) {
    // A bronze harbour guardian on two independent breakwaters. The far
    // mesh keeps the stepped sandals, striding tunic, sun crown and brazier.
    for(const s of [-1,1]){
      const foot=m.at(s*16,0,0,-.32*s);
      foot.turn([[-4,12,0x897358],[4,10.5,0xc0ad88],[6,9,0xc8be9f],[8,9.45,chalk]],8,M.rock,false);
      foot.box(0,8.52,1,6.7,1.08,11.38,gold,M.metal);
      foot.oval(0,10,1,3.8,2.4,6.2,patina,M.metal);
      m.tube([[16*s,10,0,.79],[14*s,16,-.6,.81],[12*s,21,.14],
        [10.5*s,25,1.7,.93],[6*s,35,0,1.38]],3.71,patina,M.metal);
      m.line([14*s,14,0],[12*s,23,1],3.7,shadow,M.metal,4.14);
      m.line([12*s,22.4,.65],[12*s,23.5,.9],4.24,gold,M.metal);
      if(m.mid){
        foot.panes(0,.29,10.44,12,3,4,1,0x7d6146,M.rock);
        for(let i=0;i<4;i++)foot.oval(-2.2+i*1.41,10,6,.87,.94,1.18,patina,M.metal,6);
      }
    }
    m.turn([[28,11,0x355d51,0,0,.74],[30,11.8,gold,0,0,.71],[31,11.53,patina,0,0,.72],
      [39,7.5,patina,0,0,.78],[40,7.5,gold,0,0,.78],[42,7.6,patina,0,0,.78],
      [48,10.83,patina,-1,0,.66],[52,10,patina,-.4,0,.62],[53,5.51,patina]],m.n(21,13,9),M.metal,false);
    if(m.mid)for(let i=0;i<14;i++){
      const a=i*TAU/14;
      m.line([11*cos(a),29,8*sin(a)],[7*cos(a),39,5.4*sin(a)],.61,0x458378,M.metal,.3);
    }
    m.post(0,0,51,56,3,patina,M.metal);
    m.oval(0,59,0,4.76,6.74,4.14,patina,M.metal);
    m.oval(0,61,-1,5,5.1,4.87,shadow,M.metal);
    m.post(0,0,61,62,5.42,gold,M.metal);
    for(let i=0;i<8;i++){
      const a=TAU*i/8;
      m.line([4.3*cos(a),61.3,4.3*sin(a)],[9.1*cos(a),66.8,9.1*sin(a)],.96,gold,M.metal,.14);
    }
    m.line([0,60,3.8],[0,57.4,5.43],.84,patina,M.metal,1.22);
    for(const x of [-1.8,1.8])m.oval(x,59.1,3.72,1.2,.43,.43,shadow,M.metal,6);
    m.tube([[-8,49,0],[-13,49,0,1.13],[-17,56,2],[-16,62,4,.78],[-14,68,6,.81]],
      3,patina,M.metal);
    m.tube([[7.3,49,0],[12,48,0,.94],[15.1,40,.8,.82],[9,39,4,.62]],3.41,patina,M.metal);
    m.line([-16,62,4],[-15,64,5],2.7,gold,M.metal);
    m.oval(-14,68,6,2.86,3.17,2.79,patina,M.metal);
    m.post(-14,6,63,71,1.29,copper,M.metal);
    m.post(-14,6,70,72,2.72,gold,M.metal,5.86,10);
    m.pivot(-14,72,6,episode(1,(u,p,t)=>[.41*sin(t),0,0,0,0,0,.37+.63*u]),torch=>{
      torch.turn([[0,4.8,0xf27825],[3,3.22,0xff9a22],[7,.19,0xffda49,3]],9,M.lava);
    });
    if(m.mid){
      m.girder([[12,47,-2],[13,38,-8],[11,28,-10]],9,.83,crimson,M.fabric,[0,0,1]);
      m.girder([[9,52,1],[4,49,6.8],[-1,45,6.5],[-5,40,4]],2.56,.86,crimson,M.fabric,[0,0,1]);
      m.oval(5,49,6.9,1.71,1.71,.89,gold,M.metal);
    }
  }

  function crete(m) {
    // A Minoan palace cut by two flooded courts. Corbels face both entries.
    for(const x of [-24,0,24]){
      const p=m.at(x,0,0);
      p.box(0,3,0,13,10,32,0xc4a479,M.rock);
      p.box(0,8,0,14.7,.91,32.53,chalk,M.rock);
      for(const z of [-14,-6,6,14]){
        for(const s of [-5,5]){
          p.post(s,z,8,16,.91,crimson,M.paint,1.52,9);
          p.post(s,z,16,17,1.94,ink,M.rock,1.87,9);
          if(p.mid)p.post(s,z,8.2,8.92,1.34,ink,M.rock,1.34,9);
        }
      }
      p.box(0,18,0,16,2.64,34,teak,M.wood);
      p.box(0,19.5,0,17,.91,35,chalk,M.rock);
      if(x!==0)for(const yaw of [0,PI]){
        const face=p.at(0,0,0,yaw);
        face.box(0,4,16.05,9,6.6,.41,0x3e7794,M.paint);
        face.pivot(0,7.3,16.58,episode(1,u=>[0,0,0,0,0,0,1-.94*u]),slats=>{
          for(let j=0;j<7;j++)slats.box(0,-.48-j*.92,0,9,.84,.29,j%2?teak:umber,M.wood);
        });
        if(m.mid)for(let i=0;i<4;i++){
          const start=i*2-4;
          face.tri([start,2.36,16.29],[start+2,2.36,16.29],[start+1,6.71,16.29],ivory,M.paint);
        }
      }
    }
    for(const s of [-1,1]) {
      for(let j=0;j<3;j++){
        m.box(s*(30-4*j),2.26-j*.8,21+j*3,14,8,2.8,j&1?ochre:chalk,M.rock);
        m.box(s*(23-4*j),2.26-j*.8,23+j*3,2.5,8,6,0xb48761,M.rock);
      }
      m.box(s*12,18,0,13,2.8,9,teak,M.wood);
      m.tube([[s*3,26,0],[s*7,26,.1],[s*12,29,1,.62],[s*12.4,32.984,.8,.08]],1.62,ivory,M.rock);
      m.oval(s*3,25.4,2.46,.86,.51,1.24,gold,M.metal);
    }
    m.oval(0,25,0,5.38,6.1,4.1,0x504335,M.rock);
    m.oval(0,23,3,3.35,2.52,4.64,0x765741,M.rock);
    m.ring(0,21.6,7.17,1.78,1.78,.41,gold);
  }

  function antigua(m) {
    // A pale fracture in the timber exposes the lower decks. A succession
    // of open square stern lights reads even at the waterline in reverse.
    const bow=m.at(-17,0,0,.11), stern=m.at(18,0,0,-.22);
    bow.hull([[-4,-13,7,5,0x562b20],[1,-16,8,6.5,umber],[7,-20,9,8.7,teak],
      [10,-21,9,9.6,0x52321f]],teak,M.wood);
    stern.hull([[-3,-7,15,7,umber],[6,-8,17,9,teak],[12,-9,18,10.5,umber]],teak,M.wood);
    stern.box(10,14,0,14,4.31,18,0x744126,M.wood);
    stern.box(10,16.51,0,15,.74,19,teak,M.wood);
    for (const y of [0,PI]){
      const face=stern.at(10,10,0,y);
      face.panes(0,2.47,9.08,12,3.27,5,1,0xffcd6a,M.light);
      if(m.mid)for(let i=0;i<6;i++)face.post(-6+i*2.39,9.12,2,6,.27,gold,M.paint,.23,5);
    }
    for(const s of [-1,1]){
      for(let j=0;j<7;j++){
        const x=1.6+1.16*sin(j*3.7);
        bow.line([7,.2+1.53*j,s*5],[9+x,j*1.57+.39,s*5],.38,ochre,M.wood);
        stern.line([-6,.4+1.85*j,s*4],[-9-x,j*1.86+.52,s*4],.42,ochre,M.wood);
      }
      if(m.mid){
        for(const p of [bow,stern])for(let i=0;i<6;i++){
          const x=-4+i*2;
          p.rod([x,7.9,s*7.5],[x,7.9,s*9.4],.67,.67,ink,M.metal,7,true);
        }
      }
    }
    const mast=(p,h,lean,w)=>{
      const head=[lean*h,h,0];
      p.line([0,7,0],head,.66,umber,M.wood,.32);
      for(const z of [-6.9,6.9])p.line([lean*h,h-4,0],[3,9,z],.12,chalk,M.fabric);
      const n=p.n(13,9,5);
      const edge=(t,v)=>{
        const x=2*t-1,y=h-4-v*10+.46*x*x;
        return [lean*y+w*x*(1+.14*v),y-(v&&t<.53?1.86*abs(sin(t*22)):0),
          3.2*(1-x*x)+.7*v];
      };
      p.pivot(0,h-4,0,episode(1,u=>[0,0,0,0,0,0,1-.64*u]),canvas=>{
        const cloth=canvas.at(0,4-h,0);
        cloth.sheet(span(n,t=>edge(t,0)),span(n,t=>edge(t,1)),ivory,M.fabric);
        if(p.mid)for(const t of [.22,.5,.75])cloth.line(edge(t,0),edge(t,1),.09,0xb27540,M.fabric);
      });
      p.line(edge(0,0),edge(1,0),.34,teak,M.wood);
      p.line([lean*h,h-1,0],[lean*h-5,h-2,1],.91,crimson,M.flag,.13);
      if(p.mid){
        p.tube(span(n,t=>edge(t,0)),.23,teak,M.wood);
      }
    };
    mast(bow,38.94,.16,10.4);
    mast(stern.at(-1,0,0),28,-.38,8.9);
    bow.line([-12,9,0],[-24,17,0],.49,umber,M.wood);
    bow.line([-24,17,0],[5.3,37,0],.17,chalk,M.fabric);
    if(m.mid)bow.tri([-22,17,0],[2,34,0],[-5,13,0],0xe9c389,M.fabric);
  }

  function jamaica(m){
    const masonry=0xb9a17c;
    for(const s of [-1,1]){
      const fort=m.at(23*s,0,0);
      fort.turn([[-3,20,0x514433],[7,17,0x6a644f],[23,14,0x917456]],8,M.rock,false);
      fort.post(0,0,18,32,14,masonry,M.rock,12.4,9);
      fort.post(0,0,31.8,33.6,13.2,0xd7bd8a,M.rock,13.7,9);
      for(let i=0;i<13;i++){
        const a=i*TAU/13;
        const wall=fort.at(11.9*sin(a),33,11.9*cos(a),a);
        wall.box(0,1.46,0,3.23,2.98,2.81,masonry,M.rock);
        if(m.mid){
          wall.rod([0,-6,-2],[0,-6,3.34],1,.77,ink,M.metal,7,true);
          wall.box(0,-6,1,2.51,3.41,.4,0x4f3d2e,M.rock);
        }
      }
      fort.post(0,0,32,s<0?44:38,6.84,ochre,M.rock);
      fort.post(0,0,s<0?44:38,s<0?50:43,8,crimson,M.paint,.61,9);
      if(m.mid)for(let i=0;i<3;i++){
        const islet=m.at(s*(22-5*i),0,17+4*i,i);
        islet.post(0,0,-4,3,7,0x677644,M.rock,5.2);
        islet.palm(14+2.7*sin(i));
      }
    }
    m.box(0,24,0,35,6.44,13,teak,M.wood);
    m.at(0,12,0).arch(21,8,12,2,masonry);
    if(m.mid){
      const signal=m.at(23,40,0);
      signal.post(0,0,-1,3.8,1.31,ink,M.metal,1.81,7);
      signal.pivot(0,3.31,0,episode(1,(u,p)=>[p*PI,0,0,0,0,0,.026+.974*u]),smoke=>{
        for(let i=0;i<5;i++){
          const r=.72+.47*i;
          smoke.oval(i*.62,1.46*i,sin(i*1.6),r,r,r,
            i===0?0xffab2b:i<3?0x675e58:0xb8b3a5,i?M.matte:M.light,7);
        }
      });
    }
    m.post(-23,0,46,53,.38,ink,M.metal);
    m.quad([-23,52.7,0],[-14,52,1],[-13,48,1],[-23,48.6,0],ink,M.flag);
    if(m.mid){
      for(const s of [-1,1]){
        m.line([-20,52+s*.26,1.31],[-16,49-s*.26,1.31],.19,ivory);
        m.line([7*s,24,6.64],[7*s,15,20],.24,ink);
      }
      m.girder([[0,18,4],[0,15,20]],14,.86,umber,M.wood);
    }
  }

  function okinawa(m) {
    const red=0x9e492d, mane=0xb26032, stone=0xdd9854;
    for(const s of [-1,1]){
      const p=m.at(19*s,0,0,-.22*s);
      p.post(0,0,-4,7,12.5,0x897868,M.rock,10.5,8);
      p.box(0,7.43,0,19,1.64,19,chalk,M.rock);
      p.box(0,10.67,0,16,5.2,17,red,M.rock);
      p.box(0,13.87,0,19,1.47,19,chalk,M.rock);
      p.oval(0,21,-1,7.2,7.1,7.4,stone,M.rock);
      p.tube([[3,17,-4],[7,21,-9],[6,26,-11],[2,29,-9],[1,27,-7,.41]],2,mane,M.rock);
      for(const sign of [-1,1]){
        p.line([sign*4,24,0],[sign*4,15,5],2.1,stone,M.rock);
        p.oval(sign*4,15.41,6,2.87,1.63,3.5,stone,M.rock);
      }
      const locks=p.mid?10:7;
      for(let i=0;i<locks;i++){
        const a=i*TAU/locks;
        p.oval(6.7*cos(a),28.36+6.6*sin(a),3,2.73,2.72,3.13,mane,M.rock,m.n(9,7,5));
      }
      p.oval(0,28.17,5,7.33,6.41,6.73,stone,M.rock);
      for(const side of [-1,1]){
        p.line([side*4,32,3],[side*6,37.889,2],2.58,red,M.rock,.34);
        p.oval(side*2.7,30.21,10.6,1.83,1.92,1.46,ivory,M.rock);
        p.oval(side*2.7,30.18,11.7,.83,1.21,.69,ink,M.rock);
        p.oval(side*2.19,27.26,11,2.93,1.89,2.6,0xdca772,M.rock);
        if(m.mid)p.line([side*1,31.6,11.4],[side*4.81,33.4,9.72],.68,mane,M.rock,1.15);
      }
      p.oval(0,27.9,12.7,1.84,1.08,1.62,ink,M.rock);
      p.oval(0,24.8,11,3.9,s>0?.46:1.55,1.73,0x542a20,M.rock);
      if(s<0)for(const x of [-2,2])p.post(x,12.3,24.16,26.24,.17,ivory,M.rock,.51,5);
    }
    m.at(0,7,0).arch(22,4,8,2,red);
    if(m.mid)for(const z of [-6,6]){
      m.line([0,13,0],[0,13,z],.41,ink,M.wood);
      m.pivot(0,13,z,episode(1,(u,p)=>[0,0,.064*u*sin(TAU*p)]),lamp=>{
        lamp.post(0,0,-2.36,0,.14,ink,M.wood);
        lamp.turn([[-6,.26,gold],[-5.61,1.31,red],[-3.14,1.61,red],[-2.4,.61,gold]],9,M.light);
        for(const y of [-5.42,-3.3])lamp.ring(0,y,0,1.58,1.58,.23,ink,M.wood,true,9);
      });
      m.pivot(0,9,z,episode(1,u=>[0,0,0,0,-.17,0,.14+.86*u]),glow=>{
        glow.post(0,0,-1.27,1.17,1.53,0xffd16a,M.light,1.67,9);
      });
    }
    m.box(0,13.8,0,27,1.33,9.3,gold,M.metal);
    for(const z of [-4,4]){
      m.line([-9,17,z],[9,17,z],.27,red,M.wood);
      for(let i=-8;i<=8;i+=4)m.post(i,z,14,17,.28,red,M.wood);
    }
  }
  register({ rhodes, crete, antigua, jamaica, okinawa });


  // T14 • Terraced gardens. Bled and Chiloé keep their local building forms.
  function karst(m) {
    const slate=0x326e60, jade=0x599976, dark=0x183f38;
    const back=t=>[29*cos(t),25*sin(t),-5+4*sin(2*t),.77+.3*sin(t)];
    m.tube(span(m.n(32,23,16),t=>back(t*PI)),6.9,slate,M.rock,m.n(13,9,7));
    const n=m.n(18,12,8);
    for(let i=0;i<n;i++) {
      const t=PI*(i+.48)/n;
      const [x,y,z,k]=back(t);
      const shell=[x+5.9*k*cos(t),y+5.9*k*sin(t),z];
      const tip=[x+10.4*k*cos(t+.05),y+9.4*k*sin(t+.04),z-1.42];
      m.line(shell,tip,1.52,i%2?jade:gold,M.rock,.09);
      if(m.mid)for(const u of [-1,1]){
        for(let row=0;row<2;row++){
          const a=t+row*.049;
          const [x,y,z]=back(a);
          const edge=u*(row?4.7:5.7);
          const plate=(xShift,yShift,lift)=>[x+xShift*sin(a)+yShift*cos(a),
            y-xShift*cos(a)+yShift*sin(a),z+edge+u*lift];
          const ridge=plate(-.42,row*3,2.4);
          const pts=[plate(2.67,row*3,0),plate(.4,row*3+2,.2),plate(-3.1,row*3,.4),
            plate(.5,row*3-2,.2)];
          for(let j=0;j<4;j++)m.tri(pts[j],pts[(j+1)%4],ridge,j%2?jade:slate,M.rock);
        }
      }
    }
    for(const s of [-1,1]){
      const palm=m.at(s*29,0,0);
      palm.oval(0,2,-1,7.3,6.1,7,slate,M.rock);
      for(const x of [-4,0,4]) {
        palm.tube([[x,4,0],[x,4,7],[x*.91,1,11,.73],[x*.86,-1,13,.4]],2.53,jade,M.rock);
        palm.line([x,3,8.4],[x*.8,-.4,15],1.61,ivory,M.rock,.14);
      }
    }
    const head=m.at(0,27,6,-.19);
    head.oval(0,1.3,-1,9.3,8.41,10,slate,M.rock,m.n(16,12,9));
    head.oval(0,-2.36,8,7.64,4.29,8.62,jade,M.rock);
    head.oval(0,-6,9,6.09,1.89,6.75,dark,M.rock);
    head.oval(0,-8,8,6.3,1.48,7.31,slate,M.rock);
    for(const s of [-1,1]){
      const horn=[[5*s,6,-3],[10*s,10,-6,.76],[13*s,12.4,-12,.51],[15*s,14.82,-15,.08]];
      head.tube(horn,2.12,gold,M.rock);
      head.line([9.1*s,9.9,-6],[8.7*s,13.4,-7],1.1,ivory,M.rock,.21);
      head.girder([[s*6,2,-2],[s*13,5,-4],[s*17,8,-9,.22,.11]],5.1,3.2,jade,M.rock);
      head.oval(s*5,2.36,6.6,2.76,2.67,2.83,gold,M.glass);
      head.oval(s*5,2.44,9.14,.61,1.91,.54,ink,M.rock);
      head.tube([[s*2,3.17,8],[s*7,6.4,6],[s*13,6.9,2,.17]],1.37,dark,M.rock);
      head.oval(s*3,.14,14.3,1.28,.97,1.32,dark,M.rock);
      head.post(s*4.2,12,-8.22,-4.2,.11,ivory,M.rock,1.04,6);
      const whisker=span(m.n(18,12,8),t=>[s*(5+14*t+6*sin(PI*t)), -2+5*sin(TAU*t)-17*t,
        14+2.7*sin(t*PI)-5*t,.98-.79*t]);
      head.tube(whisker,.69,gold,M.rock,5);
      if(m.near)for(let i=0;i<5;i++){
        head.girder([[s*6,3-i*1.52,0],[s*11,5-i*1.42,-1],[s*(17-i),8-i*2.7,-3,.05,.11]],2,2.2,slate,M.rock);
      }
    }
    // A bronze striker just behind the pearl swings with the gong cue.
    head.post(0,9,-11,-8,.57,gold,M.metal);
    if(m.mid)head.pivot(0,-8,2.1,episode(1,(u,p)=>[0,-.55*sin(TAU*p)]),mallet=>{
      mallet.post(0,0,-6,0,.39,copper,M.metal);
      mallet.line([-2.3,-5.7,0],[2.3,-5.7,0],.93,crimson,M.wood);
    });
    head.oval(0,-13.7,9,3.74,3.74,3.74,0xffefcf,M.light);
    if(m.mid)head.ring(0,-13.7,9,4.1,4.1,.28,gold);
  }

  function terraces(m) {
    const rim=0xf6eece, pool=0x3bb8c2;
    const bowls=[[-21,9,5,20],[13,16,6,24],[-14,-8,11,21],[14,2,13,16],[-16,4,13,13],
      [15,-13,19,21],[-9,-14,22,18],[0,-20,26,12]];
    for (const [x,z,y,r] of bowls) {
      const p=m.at(x,0,z,x*.031);
      const sides=m.n(20,14,9);
      const band=(height,rad,shade)=>span(sides,t=>{
        const a=t*TAU, k=1+.13*sin(3*a+x)+.05*cos(6*a);
        return [rad*k*cos(a),height,rad*k*sin(a)*.74,shade];
      }).slice(0,-1);
      const rows=[band(-3,r*.61,0xaf865b),band(y-2.2,r*.89,0xe3caa5),band(y-.9,r,ivory),
        band(y,r,rim),band(y,r*.89,snow),band(y-.63,r*.88,pool)];
      p.skin(rows,M.rock,false);
      p.cap(rows.at(-1),[0,y-.61,0,0x21768d],M.glass);
      for(const a of [1,1.81]){
        const edge=t=>[r*(1+.13*sin(3*t+x)+.05*cos(6*t))*cos(t),y+.08,r*(1+.13*sin(3*t+x)+.05*cos(6*t))*sin(t)*.74];
        const high=span(p.n(6,4,3),t=>edge(a+t*.35));
        const low=high.map(([x,y,z])=>[x*1.24,-1,z*1.31]);
        p.sheet(high,low,0x86dbe5,M.falls);
        if(m.mid)p.tube(high,.24,snow,M.falls,4);
      }
    }
    if(m.mid){
      m.petals(-11,21,-24,8,10,2,[0xf4aac3,0xe36197,snow]);
      m.pivot(0,25.58,-20,episode(1,u=>[0,0,0,0,1.04*u]),lake=>{
        lake.turn([[-.72,10.1,pool,0,0,.75],[0,10.68,0x78dfd9,0,0,.73]],14,M.glass);
      });
      m.pivot(0,26.36,-12,episode(1,u=>[0,0,0,0,0,0,.014+.986*u]),weir=>{
        for(let i=-3;i<=3;i++){
          const x=i*1.26;
          weir.tube([[x,0,-1],[x,-1.26,1.46],[x,-14,5]],.83,i%2?snow:pool,M.falls,4);
        }
      });
    }
    m.box(0,27.23,-21,8,4.2,6,snow,M.paint);
    m.oval(0,29,-21,3.74,3,3.41,0x307eaf,M.glass);
    if(m.mid)for(let i=0;i<5;i++)m.at(-17+i*3,21.5,-21).pine(6+sin(i));
  }

  function bled(m) {
    const green=0x54843e, tile=0xb44c2f, stucco=0xffe6bc;
    m.turn([[-4,34,0x73684c],[4,32,0x638445],[7,28,green,0,-1,.91],
      [11,23,0x89a354,0,-3,.86]],m.n(19,13,9),M.rock,false);
    const church=m.at(1,11,-4,.23);
    church.box(4,5,0,22,10,15,stucco,M.paint);
    church.at(4,10,0).roof(24,7,17,tile,M.paint,.81);
    church.post(15,0,0,9,6,stucco,M.paint);
    church.post(15,0,9,14,6.8,tile,M.paint,.36,9);
    const bell=church.at(-9,0,0);
    bell.box(0,12,0,9,24,9,stucco,M.paint);
    bell.box(0,24,0,10,1.24,10,snow,M.paint);
    bell.turn([[24.6,7,0x4c6b5b],[29,3.41,0x687a6f],[32,2.71,0x476853],
      [36,.41,0x4c694e]],4,M.metal,false,true,PI/4);
    bell.post(0,0,35,38,.22,gold,M.metal);
    bell.line([-.96,37,0],[.96,37,0],.22,gold);
    for(let i=0;i<4;i++){
      const side=bell.at(0,0,0,i*PI/2);
      side.rod([0,20,4.5],[0,20,4.72],2.96,2.96,ivory,M.paint,11,true);
      if(m.mid){
        side.line([0,20,4.84],[2.1,20,4.84],.23,ink);
        side.line([0,20,4.84],[0,21.64,4.84],.22,ink);
        side.ring(0,20,4.67,2.64,2.64,.24,copper,M.paint,false,12);
        side.panes(0,11,4.57,6,5,2,1,0x62544b,M.wood);
        side.pivot(0,15.7,4.81,episode(1,(u,p)=>[0,0,.55*sin(2*TAU*p)]),chime=>{
          chime.turn([[-3,1.58,gold],[-2.8,1.47,copper],[-2.1,1.07,copper],[-.66,.86,gold],[0,.28,copper]],7,M.metal);
          chime.oval(0,-3.14,0,.42,.51,.42,gold,M.metal,6);
        });
      }
    }
    for(const yaw of [0,PI]){
      const side=church.at(4,0,0,yaw);
      side.panes(0,3.1,7.53,18,5,5,1,ink,M.glass);
      const bridge=m.at(0,0,0,yaw);
      const steps=m.n(19,12,5);
      for(let j=0;j<steps;j++){
        const height=(j+1)*11.3/steps;
        bridge.box(0,height/2-.2,37-(j+.5)*18/steps,7,height+.46,18/steps,chalk,M.rock);
      }
      bridge.box(0,10.95,15.5,7,.7,7,chalk,M.rock);
    }
    const count=m.n(23,16,10);
    for(let i=0;i<count;i++){
      const a=i*TAU/count;
      if(abs(cos(a))<.25)continue;
      m.at(cos(a)*24,7,sin(a)*19,a).pine(8+4.51*cos(i*4.6),i%2?green:shadow);
    }
  }

  function hakone(m) {
    const vermilion=0xe53e22;
    const post=(p,h)=>{
      const w=h*.46;
      for(const s of [-1,1]){
        p.line([s*w,-3,0],[s*w*.84,h*.89,0],h*.049,vermilion,M.wood,h*.035);
        p.post(s*w,0,-3,h*.17,h*.072,ink,M.rock,h*.066,8);
        p.post(s*w*.855,0,h*.81,h*.87,h*.057,ink,M.rock);
        if(m.mid || h>30){
          const x=s*w*.57;
          p.post(x,0,h*.51,h*.71,.15,gold,M.metal);
          p.oval(x,h*.49,0,h*.066,h*.089,h*.064,0xffbb39,M.light,7);
        }
      }
      p.box(0,h*.684,0,w*2.2,h*.046,h*.077,vermilion,M.wood);
      p.box(0,h*.77,0,h*.083,h*.22,1.38,ink,M.wood);
      p.box(0,h*.87,0,w*2.59,h*.067,h*.11,vermilion,M.wood);
      p.girder(span(p.n(13,9,6),t=>[w*2.86*(t-.5),h*(.911+.06*(2*t-1)**4),0]),h*.121,h*.058,ink,M.wood);
    };
    for(let i=0;i<5;i++)post(m.at(9*sin(i*1.35),0,26-i*13,.16*cos(i*1.1)),[19,25,39,24,15][i]);
    if(m.mid)for(const s of [-1,1]){
      const bank=m.at(27*s,0,1);
      bank.post(0,0,-3,3,9.81,0x546449,M.rock,8.6);
      bank.petals(-3*s,9,3,9,18,1,[0xffd2dd,0xf991ae,0xe84e84]);
      for(let i=0;i<4;i++){
        const tree=bank.at(4*sin(i*1.51),3,5*cos(i*1.6));
        tree.post(0,0,0,8,.53,umber,M.wood);
        tree.oval(0,8.76,0,5.6,3.4,4.1,i%2?0xf9aec1:0xd97089,M.leaf,8);
      }
    }
  }

  function chiloe(m) {
    const paint=[0x3a788c,0xeba138,0xba3d35,0x3d907d,0xc45c38,0xeac961,0x547eaf,0xb03d36,0x56a780];
    for(let j=0;j<3;j++){
      const y=2+5*j;
      const z=13-13*j;
      const x0=[-6,5,-3][j];
      for(let i=0;i<3;i++){
        const x=x0+(i-1)*12;
        const p=m.at(x,y,z);
        for(const dx of [-3.6,3.6])for(const dz of [-3.3,3.3]){
          p.post(dx,dz,-y-3,0,.49,umber,M.wood,.42,5);
          if(m.mid)p.line([dx,-y+1,dz],[-dx,-.6,dz],.26,teak,M.wood);
        }
        p.box(0,-.28,0,12,.73,12,teak,M.wood);
        p.box(0,2.5,0,10.5,5,8,paint[j*3+i],M.wood);
        p.at(0,5,0,PI/2).roof(9,3,11.38,i===1?crimson:ink,M.paint,1);
        for(const yaw of [0,PI]){
          const side=p.at(0,0,0,yaw);
          side.panes(-1.3,1.2,4.11,6.56,3,3,1,snow,M.paint);
          side.box(3,1.85,4.1,1.78,3.7,.25,umber,M.wood);
          if(m.mid){
            side.box(0,1.19,5.63,12,.21,.23,ivory,M.wood);
            for(let k=-5;k<=5;k+=2)side.post(k,5.63,0,1.2,.14,chalk,M.wood,.14,4);
            if(m.near)for(let k=0;k<3;k++)side.box(-3.49+k*2.18,2.68,4.21,.17,2,.12,ink,M.glass);
          }
        }
      }
      if(j===0&&m.mid){
        // Keep the pulley and the basket bottom tied to the same stroke.
        const post=m.at(-6,0,22);
        post.box(0,6.43,-2,.42,.43,5.3,umber,M.wood);
        post.post(0,-3.7,1.83,6.4,.31,teak,M.wood);
        post.pivot(0,6.32,0,episode(1,u=>[0,0,0,0,0,0,1+2.6*u]),line=>{
          line.post(0,0,-1,0,.09,teak,M.wood);
        });
        post.pivot(0,5.32,0,episode(1,u=>[0,0,0,0,-2.6*u]),basket=>{
          basket.post(0,0,-1.34,0,1.1,ochre,M.wood,1.41,9);
          for(const y of [-.22,-.86])basket.ring(0,y,0,1.38+y*.21,1.38+y*.21,.11,umber,M.wood,true,9);
        });
      }
      if(j<2){
        const x=j===0?18:-20;
        const run=[[x0+Math.sign(x)*15,y,z],[x,y,z],[x,y+5,z-13],[[5,-3][j]+Math.sign(x)*15,y+5,z-13]];
        m.girder(run,2.4,.43,teak,M.wood);
        m.tube(run.map(([x,y,z])=>[x,y+1.41,z]),.18,ivory,M.wood);
        for(const [x,y,z] of run)m.post(x,z,-2,y+1.42,.27,umber,M.wood);
      }
    }
  }
  register({ karst, terraces, bled, hakone, chiloe });


  // T15 • Illuminated structures
  const cyan=0x5de6ec, pink=0xf54c9f, violet=0x9861d7, cobalt=0x2d416c,
    night=0x262844, jadeGlass=0x397d89;

  function neon(m) {
    for(const [x,z,h] of [[-29,-11,28],[-16,9,24],[0,-9,17],[16,8,19],[32,-6,32]]){
      const p=m.at(x,0,z);
      p.box(0,h/2-2,0,13,h+4,11,cobalt,M.glass);
      p.box(0,h,0,13.3,.96,11.3,x<0?cyan:pink,M.light);
      if(p.mid){
        p.box(0,h+.84,0,8,1,7,night,M.metal);
        p.post(0,0,h+1,h+3.4,1.93,violet,M.light,.47);
        p.pivot(0,0,0,episode(2,u=>[0,0,0,0,0,0,1-.996*u]),lights=>{
          for(const yaw of [0,PI])lights.at(0,0,0,yaw).panes(0,2,5.55,11,h-4,5,8,0x8292c0,M.light);
        });
        for(const yaw of [0,PI])p.at(0,0,0,yaw).panes(0,1.21,5.57,11,.81,4,1,gold,M.light);
      }
    }
    // A wire hologram, with real gaps between luminous sections instead
    // of an opaque blue ellipsoid. The tail dissolves into discrete lights.
    // Sweep across the skyline within the bank reservation. The pose
    // returns through a full arc and never translates the venue root.
    m.pivot(0,46,0,episode(1,(u,p,t)=>[.09*sin(.38*t)+.91*sin(p*PI),0,0,
      1.4*sin(t*.4)-2.4*sin(p*PI),-1.6+1.6*cos(.6*t)]),whale=>{
      const sections=[[-40,0,2.1],[-38,1,5.8],[-32,2,9.3],[-24,2.9,11.4],
        [-13,3,12],[-4,2,11],[6,-1,8.5],[14,-3.3,6.6],[21,-4,4.7],[29,-2.3,3.3],[34,2,2.6],[36,6,2.2]];
      const ring=([x,y,r],a)=>[x,y+r*sin(a),r*cos(a)*.87];
      for(const [i,t] of sections.entries()){
        const col=mix(cyan,pink,i/(sections.length-1));
        whale.tube(span(m.n(16,12,8),u=>ring(t,u*TAU)),m.n(.46,.61,.86),col,M.light,4);
        if(m.near&&i){
          const half=along(sections[i-1],t,.5);
          whale.tube(span(13,u=>ring(half,u*TAU)),.19,col,M.light,4);
        }
      }
      const lines=m.n(13,10,6);
      for(let j=0;j<lines;j++){
        whale.tube(sections.map(t=>ring(t,j*TAU/lines)),m.n(.37,.54,.8),j%3?0x79aeda:cyan,M.light,4);
      }
      for(const s of [-1,1]){
        whale.oval(-26,1,9.9*s,1.37,1.37,1.08,snow,M.light,6);
        whale.tube([[-39,-1,.3*s],[-32,-1,8*s],[-24,-2.3,8.4*s],[-18,-2.4,9*s]],.38,snow,M.light,5);
        whale.girder([[-15,-4,6*s],[-9,-9,12*s],[4,-16,16*s,.17]],7.3,1.62,cyan,M.light);
        const outer=[42,14,13*s],inner=[34,10,8*s];
        whale.tri([36,4,0],inner,outer,violet,M.light);
        for(let i=0;i<6;i+=m.mid?1:2){
          whale.oval(39+i,12.5+i*.86,(8+i*1.6)*s,.42,.42,.42,pink,M.light,5);
        }
      }
      whale.tri([-7,12,0],[-2,18,0],[4,8,0],pink,M.light);
    });
  }

  function laser(m) {
    const centre=m.at(0,30,0);
    centre.box(0,26,0,9,4,14,cobalt,M.metal);
    centre.box(0,26,0,7,1.3,14.31,cyan,M.light);
    for(const s of [-1,1]) {
      const rail=m.at(29*s,0,0);
      rail.turn([[-3,9,night],[12,7,cobalt],[26,5,night,0,0,1.5],[32,5,cobalt],
        [47,1.41,cyan,4*s],[53,.37,cyan,5*s]],7,M.metal,false);
      for(const z of [-1,1]){
        const tube=rail.at(0,30,0,PI*.5);
        tube.ring(z*4,0,0,5.2,5.2,1.3,cyan,M.light,false,10);
      }
      centre.ring(0,0,6*s,26,26,1.96,night,M.metal,false,m.n(32,24,12));
      centre.ring(0,0,7.9*s,26,26,.42,pink,M.light);
      centre.ring(0,0,7.7*s,23.5,23.5,.51,cyan,M.light);
      centre.line([2.5*s,0,0],[30*s,0,0],.57,s===1?cyan:pink,M.light);
      if(m.mid)for(const y of [-1,1]){
        centre.line([2*s,1*y,0],[24*s,9*y,0],.23,y>0?0x9cff73:0xff9d49,M.light);
      }
    }
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      centre.line([26*sin(a),26*cos(a),-6],[26*sin(a),26*cos(a),6],.51,0x648097);
      if(m.mid){
        const x=23.51*sin(a), y=23.51*cos(a);
        centre.line([x,y,-7.7],[x,y,7.7],.34,violet,M.light);
      }
    }
    centre.pivot(0,0,0,episode(1,(u,p,t)=>[t*.43+TAU*p]),crystal=>{
      crystal.turn([[-14,.13,cyan],[-1,8,0x39b3dc],[5,7.6,0x735fe2],[14,.13,pink]],
        5,M.glass,false);
      for(let i=0;i<5;i++){
        const a=i*TAU/5;
        crystal.tube([[0,-14,0],[8*cos(a),-1,8*sin(a)],[7.6*cos(a),5,7.6*sin(a)],[0,14,0]],
          .34,i%2?pink:cyan,M.light,4);
      }
    });
  }

  function tokyo(m) {
    const towers=[[-32,-7,14,62],[-19,11,11,42],[-12,-17,13,91],[7,-9,15,74],[26,8,17,52],[35,-12,16,85]];
    for(const [j,[x,z,w,h]] of towers.entries()){
      const p=m.at(x,0,z,.08*j);
      const trim=[pink,gold,cyan][j%3];
      p.box(0,h/2-2,0,w,h+4,w,j%2?night:cobalt,M.glass);
      p.box(0,h,0,w+.7,1.33,w+.7,trim,M.light);
      for(const s of [-1,1]){
        p.box(w*.49*s,h*.54,w*.49*s,1,h*.92,1,trim,M.light);
        const side=p.at(.52*s,0,0,s===1?0:PI);
        if(m.mid)side.panes(0,4,w/2+.24,w-2,h-6,m.n(6,3),m.n(21,12),j%2?0x436a9e:0x516684,M.glass);
        const panel=side.at(0,h*.61,w*.52);
        panel.box(0,0,.7,w*.93,h*.41,1.2,cobalt,M.metal);
        const count=p.n(8,6,4);
        for(let i=0;i<count;i++){
          const bar=h*(.12+.25*abs(sin(i*1.5+j)));
          panel.box(w*.84*((i+.5)/count-.5),bar*.5-h*.187,1.41,w*.61/count,bar,.36,i%2?trim:ivory,M.light);
        }
      }
      if(j===2){
        p.post(0,0,h,h+14,1.72,pink,M.light,.3,6);
        p.ring(0,h+5,0,6,6,.91,cyan,M.light,true);
      }
      if(j===5){
        p.box(0,h+2,0,w*.8,4,w*.8,cobalt,M.glass);
        p.post(0,0,h+4,h+10,.48,pink,M.light);
        p.pivot(0,h+10,0,t=>[t*.61],dish=>{
          dish.girder([[-6,0,0],[0,2,0],[6,0,0]],.9,.92,cyan,M.light);
          dish.line([-6,0,0],[6,0,0],.83,pink,M.light);
        });
      }
    }
    m.girder([[-32,51,-7],[-12,53,-17],[7,50,-9],[35,52,-12]],6.8,4.4,cobalt,M.glass);
    m.girder([[-32,53,-7],[-12,55,-17],[7,52,-9],[35,54,-12]],7.2,.56,pink,M.light);
    const rail=m.at(0,0,24);
    rail.girder([[-38,16,0],[-13,21,0],[13,21,0],[37,16,0]],6,2.71,0x667597);
    for(const x of [-35,35])rail.post(x,0,-4,16,1.31,night,M.metal,2.36);
    rail.pivot(0,24,0,episode(2,(u,p,t)=>[0,0,0,5.5*sin(t*.53)+.43*u,3.71*u]),train=>{
      train.tube([[-7,0,0,.21],[-5,0,0],[5,0,0],[7,0,0,.21]],1.92,snow,M.paint);
      for(const z of [-1.77,1.77])train.box(0,.27,z,10.54,1.4,.51,cyan,M.light);
    });
    rail.box(0,20.31,0,26,1.2,6.5,pink,M.light);
  }

  function jeddah(m) {
    m.post(0,0,-6,12,34,cobalt,M.glass,28,12);
    m.post(0,0,12,15,29,cyan,M.light,27,12);
    m.post(0,0,15,148,11.91,night,M.glass,8,12);
    const n=m.n(42,27,15);
    const deck=t=>[14+134*t,22.4-3.8*t+2.7*sin(t*PI*2),4.4*t];
    for(let i=0;i<n;i++){
      const [y,r,a]=deck(i/n),h=134/n;
      const floor=m.at(0,0,0,a);
      floor.box(0,y+h*.51,0,r*2,h*.94,r*1.21,jadeGlass,M.glass);
      floor.box(0,y+h*.11,0,2.1*r,h*.31,r*1.28,cobalt,M.metal);
      if(m.mid)floor.box(0,y+h*.21,0,2.13*r,.42,r*1.29,i%5?0x7d93bc:cyan,M.light);
    }
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const rib=span(n,t=>{
        const [y,r,a]=deck(t),x=1.071*r*sx,z=.63*r*sz;
        return [cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x];
      });
      m.tube(rib,1.18,sx===sz?pink:cyan,M.light,6);
    }
    m.post(0,0,147,150,13,cobalt,M.glass,8,9);
    m.post(0,0,149,154,2.31,pink,M.light,.46,7);
    if(m.mid)m.pivot(0,0,0,episode(2,(u,p)=>{
      const [y,r,a]=deck(.06+.88*sin(PI*p));
      return [a,0,0,1.071*r*cos(a)+.63*r*sin(a),y,.63*r*cos(a)-1.071*r*sin(a)];
    }),signal=>signal.oval(0,0,0,2.17,4.84,2.17,gold,M.light,8));
    m.pivot(24.6,14,0,episode(1,u=>{
      const [y,r,a]=deck(.05+.9*u);
      return [a,0,0,r*1.1*cos(a)-24.6,y-14,-r*1.1*sin(a)];
    }),cabin=>{
      cabin.box(0,0,0,5.3,6,8.3,night,M.metal);
      cabin.box(0,0,0,5.5,4,8.61,gold,M.light);
    });
  }

  function singapore(m) {
    for(const [j,x] of [-32,0,32].entries()){
      const base=m.at(x,0,0,.09*(j-1));
      for(const s of [-1,1]){
        const path=span(m.n(19,12,7),t=>[0,126*t,-s*(4.4+9*(1-t)**3),1-.26*sin(t*PI)]);
        base.girder(path,18.3,8.73,jadeGlass,M.glass,[0,0,1]);
        for(const u of [-1,1]){
          base.tube(path.map(([x,y,z,k])=>[x+9.1*u*k,y,z-4*s*k]),.89,s===u?cyan:snow,M.light,m.mid?5:3);
        }
        const count=m.n(31,16,4);
        for(let i=1;i<count;i++){
          const t=i/count,k=1-.26*sin(t*PI);
          base.box(0,126*t,-s*(4.4+9*(1-t)**3+4.3*k),18.3*k,.73,1.21,0x6da5a9,M.metal);
        }
      }
      base.box(0,123,0,22,6,20,snow,M.paint);
    }
    m.hull([[123,-46,42,10,night],[126,-52,47,12,cobalt],[132,-60,54,13.5,snow],
      [134,-63,54,13.61,cyan]],0x557c3d,M.paint);
    for(let i=-5;i<=5;i++){
      const x=8.6*i;
      m.at(x,134,-2,1.8*i).palm(7+1.41*cos(i));
      if(m.mid)m.oval(x,135.41,3,5.92,2.3,3.4,i%2?0x527940:0x307256,M.leaf,7);
    }
    if(m.mid)for(const x of [-35,17,35]){
      m.post(x,9,134,139,.37,0x4d7041,M.wood);
      m.pivot(x,139,9,episode(1,u=>[0,0,0,0,0,0,.22+.78*u]),canopy=>{
        canopy.turn([[0,.44,0x2d683a],[2.7,4.31,0x589853],[4.5,6.25,0x91cf65],[5,4.78,0x72ad51]],9,M.leaf);
      });
    }
    m.box(-10,136,0,15,4,11,cobalt,M.glass);
    m.oval(-10,138,0,7,7,5.71,0x78b2c1,M.glass);
    if(m.mid)for(const s of [-1,1])m.at(0,133,4*s).ring(0,0,0,44,6,.29,snow,M.light,true,30);
  }
  register({ neon, laser, tokyo, jeddah, singapore });


  // T16 • Derelict machinery
  const pineWood=0x875333, ashWood=0x6a5546, rust=0x924629, moss=0x57623d;
  function pine(m) {
    for(const s of [-1,1]){
      const pier=m.at(s*23,0,0,s===1?0:PI);
      for(const x of [-7,6]){
        for(const z of [-4,4]){
          pier.line([x,z===4?-2:-3,z*1.6],[x,18,z],.94,ashWood,M.wood,.78);
          pier.line([x,3,z*1.41],[-x,16,z],.59,pineWood,M.wood);
          pier.line([x,1,z*1.4],[x,16,-z],.52,teak,M.wood);
          if(m.mid)pier.line([x,9,z*1.46],[x,9,-z*1.46],.62,pineWood,M.wood);
        }
        pier.box(x,17,0,2.1,1.8,14,teak,M.wood);
      }
      const fractured=s===1?[[-10,18],[-13,14],[-14,6]]:[[-10,18],[-15,16],[-20,12]];
      for(const z of [-3,3]){
        const route=[[12,19,z],[-10,19,z],...fractured.slice(1).map(([x,y])=>[x,y,z])];
        pier.girder(route,1.1,.83,ink,M.metal);
        if(m.mid)pier.tube(route.map(([x,y,z])=>[x,y+.55,z]),.16,0xb6b8a2,M.metal,4);
        for(let i=0;i<4;i++)pier.line([i*3-9,17.92,z],[i*3-12,9-i,z],.39,teak,M.wood);
      }
      for(let j=0;j<10;j++)pier.box(-10+j*2.37,18,0,1.72,.88,11,j%2?teak:ashWood,M.wood);
      pier.box(-12,16,0,1.6,.89,10,ashWood,M.wood);
      if(s>0) {
        if(m.mid){
          pier.box(5,21.51,2,13,.44,2.4,ink,M.metal);
          for(const x of [-1.25,11.25])pier.box(x,20.36,2,.34,2.35,2.33,ashWood,M.wood);
          pier.box(5,19.37,3,12.37,.37,4.7,ashWood,M.wood);
        }
        for(let j=0;j<3;j++){
          const roll=episode(2,(_,p)=>{
            const t=Math.min(1,Math.max(0,(p-.24)/.54));
            const dunk=Math.max(0,(p-.78)/.22);
            // The log disappears below the surface. Its next reset is
            // inside the tin loading hood above the conveyor.
            const away=3.63*Math.min(1,p/.24)+7.08*t;
            return [0,away/.82,0,0,-20.3*t*t-2.37*dunk,away];
          });
          const build=log=>{
            log.rod([-1,0,0],[11,0,0],.83,.81,pineWood,M.wood,7,true);
            log.rod([10.92,0,0],[11.03,0,0],.71,.69,ochre,M.wood,7,true);
            if(m.mid)log.line([-.7,.63,.54],[10.61,.62,.54],.095,umber,M.wood);
          };
          if(j===2)pier.pivot(0,20.36,2,roll,build);
          else build(pier.at(0,20.36,2*(j-1)));
        }
      }
      for(const x of [-5,5]){
        const z=s>0?-9:9;
        pier.post(x,z,-2,2,6,moss,M.rock,4,5);
        pier.at(x,2,z).pine(x===-5?20:14,moss);
      }
    }
    if(m.mid)for(let i=0;i<6;i++)m.rod([-15,.1,15+i*1.6],[-4,.36,16+i*1.8],.72,.65,pineWood,M.wood,8,true);
  }

  function cedar(m) {
    const red=0x9b4832;
    m.box(-10,1,-7,42,6,21,0x646358,M.rock);
    for(const x of [-22,-3]){
      const p=m.at(x,4,-8);
      p.box(0,6,0,17.92,12,16,red,M.wood);
      p.at(0,12,0,PI/2).roof(18,6.37,19,ashWood,M.wood,1);
      p.box(0,5,8.05,8,10,.29,ink,M.wood);
      if(m.mid)for(const yaw of [0,PI]){
        const face=p.at(0,0,0,yaw);
        face.panes(0,8.5,8.37,17,3.8,7,1,0x90956d,M.glass);
        face.box(0,11.8,8.5,18,.48,.56,teak,M.wood);
        for(const s of [-7,7])face.post(s,8.4,0,12,.37,umber,M.wood);
      }
    }
    m.post(-12,-15,2,31,2.5,0xa05637,M.rock,1.75,8);
    m.post(-12,-15,29,30.6,2.29,ink,M.metal);
    const drums=[[20,0,12],[-16,17,6]];
    for(const [x,z,r] of drums){
      const p=m.at(x,r,z,-.2);
      for(const s of [-1,1]) {
        p.line([-r,-r*1.3,6*s],[0,.2,6*s],1.22,ashWood,M.wood);
        p.line([r,-r*1.3,6*s],[0,.2,6*s],1.22,ashWood,M.wood);
      }
      p.rod([0,0,-6.8],[0,0,6.8],1.65,1.65,ink,M.metal,9,true);
      p.pivot(0,0,0,episode(2,(u,p,t)=>[0,0,.26*sin(.76*t)+TAU*p]),drum=>{
        drum.rod([0,0,-4],[0,0,4],r*.72,r*.72,ochre,M.wood,14,true);
        for(const z of [-4,4]){
          drum.ring(0,0,z,r,r,.73,rust);
          for(let i=0;i<8;i++){
            const a=i*PI/4;
            drum.line([0,0,1.11*z],[r*cos(a),r*sin(a),1.11*z],.43,rust);
          }
        }
        if(m.mid)drum.tube(span(m.n(104,68),t=>[r*.73*sin(t*TAU*7),r*.73*cos(t*TAU*7),7*t-3.5]),.38,0xc0ad76,M.fabric,4);
      });
    }
    for(const x of [-25,-16,-7]){
      m.tube(span(m.n(14,9,6),t=>[lerp(x,20,t),lerp(17,21,t)-9*sin(PI*t),.8]),.21,ochre,M.fabric,4);
    }
    if(m.mid)for(const x of [-29,7,13]){
      m.post(x,-15,-3,3,5,moss,M.rock,4,5);
      m.at(x,3,-15).pine(19+4*cos(x));
    }
  }

  function gust(m) {
    for(const [x,z,h,r,phase] of [[-36,-8,32,14,.77],[0,-19,47,22,0],[36,1,29,16,-.58]]){
      const site=m.at(x,0,z,.12*x/18);
      site.post(0,0,-4,4,4.8,0x536065,M.rock,4.1,8);
      site.post(0,0,4,h,3.06,0xc0c0b1,M.metal,1.08,9);
      site.post(0,0,4,10,3.17,rust,M.paint,2.95,9);
      site.box(0,h,0,4.1,3.6,7.1,ivory,M.metal);
      // The broken blade remains feathered. Only the intact rotors catch the gust.
      const speed=x===-36?()=>[0]:episode(1,(u,p,t)=>[0,0,t*.42+TAU*p]);
      site.pivot(0,h,4,speed,rotor=>{
        rotor.oval(0,0,0,2.31,2.24,2.27,0xd58432,M.paint);
        for(let i=0;i<3;i++){
          const a=i*TAU/3+phase;
          const point=(t,w)=>[t*r*sin(a)+w*cos(a),t*r*cos(a)-w*sin(a),.69*t];
          const reach=m.mid?1-.49/r:Math.sqrt(1-(.85/r)**2);
          const blade=span(5,t=>point(t*reach,-2*t*(1-t)));
          if(i===2&&x===-36)blade.splice(3);
          const edge=blade.map((_,i)=>point(i/5*reach,.85+4.5*sin(PI*i/5)));
          rotor.sheet(blade,edge,0xe3e6dc,M.metal);
          if(m.mid){
            rotor.tube(blade,.23,0x63767b,M.metal,4);
            rotor.line(blade.at(-1),edge.at(-1),.47,rust,M.paint);
          }
        }
      });
      if(m.mid)site.ladder(.1,2.62,3.5,12,ochre);
    }
    // A toppled tower is a shell with two open ends, not a capped cylinder.
    const tube=m.at(0,6.5,21,-.51);
    const sections=m.n(18,12,8);
    for(let i=0;i<sections;i++){
      const a=i*TAU/sections,b=(i+1)*TAU/sections;
      const panel=t=>[[10*cos(t),10*sin(t),-15],[8*cos(t),8*sin(t),15]];
      tube.sheet(panel(a),panel(b),i%4?0x97aaa6:moss,M.metal);
    }
    for(const z of [-15,15])tube.ring(0,0,z,z<0?10:8,z<0?10:8,.73,rust);
  }

  function valdes(m) {
    const bone=0xe5cc9d;
    for(const z of [-11,11]){
      for(let i=-3;i<=3;i++){
        const x=i*9;
        m.girder([[x,-3,z],[x,27,z],[x,36,0]],1.35,1.69,rust,M.metal,[1,0,0]);
        if(i!==3&&(i<=-1||z<0&&i!==1)) {
          m.quad([x,26,z],[x+9,26,z],[x+9,36,0],[x,36,0],i%2?ashWood:0x814531,M.metal);
        }
        if(i<3){
          m.line([x,27,z],[x+9,27,z],.57,rust);
          if(i<0||i>1)m.line([x,20,z],[x+9,27,z],.43,rust);
        }
        if(m.mid)for(let j=0;j<4;j++)m.line([x,24+j,z],[x+2.7+.61*sin(i+j),24+j,z],.23,0x9f4d2d);
      }
      m.box(0,3,z,57,4,2,0x803a23,M.rock);
    }
    m.post(-25,-14,-4,39,2.47,rust,M.metal,1.57,8);
    m.post(-25,-14,37,38.3,2.1,ink,M.metal);
    m.box(0,0,0,61,3,29,0x5c4b38,M.rock);
    if(m.mid){
      const jetty=m.at(12,1.9,14);
      jetty.box(0,0,2,9,.81,4,pineWood,M.wood);
      jetty.pivot(0,0,4,episode(3,u=>[0,.91*u,.082*u,0,-.61*u]),deck=>{
        for(let i=-4;i<=4;i++)deck.box(i*.98,0,5,.9,.61,10.1,ashWood,M.wood);
        for(const x of [-3.6,3.6])deck.box(x,-.53,5,.63,.69,10.61,rust,M.metal);
      });
      jetty.pivot(0,.68,2,episode(1,(_,p)=>{
        const advance=sin(PI*p)**2, swim=Math.max(0,Math.min(1,(p-.4)/.2));
        const fall=Math.min(1,Math.max(0,(advance-.72)/.28));
        const heading=PI*(swim+Math.max(0,(p-.84)/.16));
        return [heading,1.02*sin(PI*fall),0,1.82*sin(PI*swim),-3.52*fall**2,18.16*advance];
      }),lion=>{
        lion.tube([[0,.01,-3,.29],[0,.51,0],[0,1.1,1.2],[0,2.1,1.7,.64]],1.2,0x67452e,M.matte,7);
        lion.oval(0,2.41,2.1,.94,.88,1.06,0x735134,M.matte,7);
        for(const s of [-1,1]){
          lion.line([s*.61,.52,.7],[s*1.81,-.12,1.2],.44,0x432819,M.matte,.21);
          lion.oval(s*.51,2.51,2.91,.16,.17,.13,ink,M.matte,4);
        }
      });
    }
    const beast=m.at(0,14,0);
    const spine=t=>[23-t*44,6*sin(t*PI),sin(10*t)];
    beast.tube(span(m.n(20,14,10),spine),1.41,bone,M.rock);
    for(let i=0;i<10;i++){
      const t=.14+.061*i,[x,y,z]=spine(t);
      const rib=beast.at(x,y,z);
      rib.line([0,0,0],[1,4+i*.44,0],1.12,bone,M.rock,.09);
      for(const s of [-1,1])rib.tube([[0,0,0],[-1,-3,5*s,.83],[-1,-9,6.6*s,.7],[1,-14+4*t,2*s,.33]],
        .91,bone,M.rock,5);
      if(i===2||i===8)rib.post(0,0,-13-y,0,.57,ink,M.metal);
    }
    beast.oval(-22,2,0,6.4,5.6,5.1,bone,M.rock);
    beast.oval(-28,.5,0,5.3,3.5,3.91,bone,M.rock);
    for(const s of [-1,1]){
      beast.oval(-24,2.7,s*4.3,2.1,2.29,.94,ink,M.rock);
      beast.tube([[-20,5,s*2],[-16,8,s*4],[-12,14,s*3,.11]],1.21,bone,M.rock);
      beast.line([-30,-1,s*2],[-31,-5,s*3],.91,ivory,M.rock,.12);
    }
  }

  function mauritius(m) {
    function gear(p,r,n) {
      p.ring(0,0,0,r,r,.91,copper);
      p.ring(0,0,0,r-1.6,r-1.6,.93,rust);
      p.rod([0,0,-2],[0,0,2],2.42,2.42,copper,M.metal,8,true);
      for(let i=0;i<n;i++){
        const a=i*TAU/n;
        const point=k=>[cos(a)*k,sin(a)*k,0];
        p.line(point(r-.42),point(r+1.93),1.17,copper,M.metal,1.22);
        if(i%3===0)p.line([0,0,0],point(r-1),.63,rust);
      }
      if(p.mid)for(const z of [-1,1])p.ring(0,0,z,r-.6,r-.6,.38,gold);
    }
    m.box(0,2,-2,58,8,26,0x827054,M.rock);
    m.box(0,8,-14,58,8,3,0x93603d,M.rock);
    m.post(19,-12,4,35,3.6,rust,M.rock,2.21,9);
    m.post(19,-12,31.8,33.2,2.71,chalk,M.rock);
    for(let i=-3;i<=3;i++){
      const x=9*i;
      m.line([x,6,-13],[x,27,0],.73,umber,M.wood);
      m.line([x,6,11],[x,27,0],.68,ashWood,M.wood);
      if(i<0){
        m.quad([x,18,-6],[x+9,18,-6],[x+9,27,0],[x,27,0],ashWood,M.wood);
        m.quad([x,18,5],[x+9,18,5],[x+9,27,0],[x,27,0],rust,M.metal);
      }
    }
    m.line([-27,27,0],[27,27,0],.74,umber,M.wood);
    for(const [x,y,r,n,d] of [[-11,16,11,24,1],[9,14,7,15,-1]]){
      m.rod([x,y,-13],[x,y,15],1.87,1.87,ink,M.metal,9,true);
      // Both gears advance by equal numbers of teeth in opposite senses.
      m.pivot(x,y,15,episode(1,(u,p,t)=>[0,0,d*(t*3.1+16*u)/n+(d<0?PI/n:0)]),g=>gear(g,r,n));
      for(const s of [-1,1])m.rod([x,y,10],[x+4*s,5,10],.94,.97,rust,M.metal,6,true);
    }
    if(m.mid){
      for(const x of [-13,-5,3,11]){
        m.box(x,4,-18,2,16,4,0x9f845f,M.rock);
        m.at(x+4,10,-18).arch(6,4,4,1.7,0xbca373);
      }
      m.box(19,5,-18,2,14,4,0x9f845f,M.rock);
    }
  }

  register({ pine, cedar, gust, valdes, mauritius });

})();
