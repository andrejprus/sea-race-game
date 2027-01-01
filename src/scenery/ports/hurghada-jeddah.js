(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,ashlar,stucco,rubble,face,arch,adult,windowBay,relief}=k.shore;
  const {cos,sin,PI,abs}=Math;
  const both=[-1,1], cloud=0xfffaeb, limestone=0xecce9c, rose=0xd97550;
  const shade=0x18283a, steel=0x526576, nickel=0xb9cdd0, brass=0xe69127, gold=0xffcd48;
  const amber=0xffb400, lemon=0xffda19, red=0xe04023, ink=0x142440, lagoon=0x11858f;
  const sapphire=0x144c7b, sky=0x58def0, ice=0xbaeff5, jade=0x2bffb4, wood=0x885735;
  const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));
  const beam=(m,a,b,r,c,mat=M.metal)=>m.rod(a,b,r,r,c,mat,5);

  // The cut stone edge changes direction at the landings. Patches of dark
  // rock below the coping make the local high tide visible from the course.
  function quay(m,q,world,edge,h,c=0xdbb788,center=0){
    const row=(y,s,t)=>edge.map(([x,z])=>[x*s,y,z*s,t]);
    const top=row(h,.997,c),band=row(h-.24,1,tint(c,.73));
    const wet=edge.map(([x,z])=>[x*.99,q(.17,.61),z*.99,tint(c,q(.47,.67))]);
    m.skin([row(-3,.997,0x413f3a),row(-.19,.992,0x6a5849),wet,
      row(h-.29,.981,tint(c,.82)),band,row(h-.1,1,cloud),top],ashlar,false);
    m.cap(top,[0,h,center,c],ashlar);
    for(let i=0;i<edge.length;i++){
      const [x,z]=edge[i],[X,Z]=edge[(i+1)%edge.length];
      const d=Math.hypot(x-X,z-Z),n=Math.ceil(d/4.5);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=x+t*(X-x),v=z+t*(Z-z);
        world.circle(m.at(u-2.1*(Z-z)/d,0,v+2.1*(X-x)/d),2.51);
      }
    }
    return m.at(0,h,0);
  }

  function railing(m,w,h,c=nickel){
    const n=Math.ceil(w/1.76);
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,h*.5,0,.071,h,.071,c,M.metal);
    for(const f of [.48,1])m.box(0,h*f,0,w+.064,.071,.071,c,M.metal);
  }

  function palm(m,q,h,lean){
    const x=h*lean, y=h*.86;
    const trunk=Array.from({length:9},(_,i)=>{
      const t=i/8;
      return [t*y,h*(.041-.021*t+.013*t**8),i%2?0xa37344:wood,x*t*t,0];
    });
    m.turn(trunk,7,M.wood,false);
    for(let i=0;i<17;i++){
      const a=i*2.4,f=m.at(x,y,0,a);
      const r=h*q(.23,.36),b=h*(.042+.016*i),s=h*q(.133,.194);
      const col=mix(0x356330,0x94b635,i/20);
      const pt=(t,w=0)=>[r*t,b*t-s*t*t-abs(w)*.3,w];
      for(let j=0;j<5;j++){
        const t=j/5,u=t+.2;
        for(const d of both){
          const w=h*.052*d;
          f.quad(pt(t),pt(t+.04,w*(.5+.51*sin(PI*t))),pt(u+.035,w*(.11+.86*sin(PI*u))),
            pt(u),tint(col,q(.83,1.14)),M.leaf);
        }
      }
    }
    for(let i=0;i<4;i++){
      const p=m.at(x,y,0,i*PI/2);
      p.rod([0,0,0],[.21,-.57,.14],.09,.18,0xc07423,M.leaf,5,true);
    }
  }

  // Ribbed cupolas with a drum, a finial and individual eaves.
  function dome(m,r,c,n=18){
    const band=tint(c,.72),y=r*.32;
    m.turn([[-.06,r*1.04,limestone],[y*.23,r,cloud],[y*.81,r*.97,cloud],
      [y,r*1.04,band],[y+.1,r,tint(c,1.21)]],n,M.paint,false,false);
    const shell=Array.from({length:8},(_,j)=>{
      const a=j*1.54/7;
      return [y+.09+r*sin(a),r*cos(a),tint(c,.92+.21*sin(a))];
    });
    m.turn(shell,n,M.paint);
    for(let i=0;i<n;i++){
      const p=m.at(0,0,0,i*TAU/n);
      p.box(0,y*.49,r*.98,.136*r,.49*y,.046,0x32677b,M.glass);
      if(r>2.6&&i%2===0)for(let j=1;j<shell.length;j++){
        const [u,a]=shell[j-1],[v,b]=shell[j];
        beam(p,[0,u,a],[0,v,b],.043,tint(c,1.32),M.paint);
      }
    }
    m.turn([[y+r,.068*r,brass],[r*1.4,.09*r,gold],[r*1.47,.05*r,brass],
      [r*1.57,.068*r,gold],[r*1.78,.008*r,brass]],7,M.metal);
  }

  function minaret(m,h,c){
    const u=h/22;
    const section=[[0,1.56,limestone],[.21,1.48,cloud],[.22,1.17,c],[.46,1.03,cloud],
      [.49,1.52,limestone],[.512,1.58,cloud],[.514,.94,c],[.666,.87,cloud],
      [.685,1.27,limestone],[.705,1.33,cloud],[.706,.72,c],[.8,.66,cloud],
      [.818,.96,limestone],[.833,.93,cloud],[.835,.53,c],[.86,.51,c],
      [.886,.64,c],[.916,.51,c],[.952,.107,brass],[.968,.196,gold],[1,.023,brass]];
    m.turn(section.map(([y,r,col])=>[y*h,r*u,col]),12,stucco,false);
    for(const [f,r] of [[.512,1.47],[.705,1.23],[.833,.86]]){
      const a=m.at(0,h*f,0);
      a.turn([[.58*u,r*u,limestone],[.74*u,r*u,cloud]],12,M.paint,false,false);
      for(let i=0;i<12;i++){
        const p=a.at(0,0,0,i*TAU/12);
        p.box(0,.29*u,r*u,.106*u,.63*u,.12*u,cloud,M.paint);
      }
    }
    for(let i=0;i<8;i++){
      const p=m.at(0,0,0,i*PI/4);
      for(const [f,r] of [[.378,1.11],[.612,.91],[.767,.699]]){
        p.box(0,h*f,r*u,.314*u,1.28*u,.05,lagoon,M.glass);
        p.box(0,h*f+.64*u,r*u,.48*u,.15*u,.13*u,limestone,M.paint);
      }
    }
  }

  // A local X axis lathe, used for both the display hull and the angelfish.
  // The height and two section radii let the keel and back follow
  // separate curves. The rear and front sections are closed independently.
  function hull(m,profile,n,mat){
    const rows=profile.map(([x,y,r,d,c])=>ring(n,a=>[x,y+r*cos(a),-d*sin(a),c]));
    m.skin(rows,mat);
    for(const j of [0,profile.length-1]){
      const [x,y,,,c]=profile[j];
      m.cap(rows[j],[x,y,0,c],mat,j===0);
    }
  }

  function lens(m,r,n=14){
    const row=(f,z,c)=>ring(n,a=>[r*f*cos(a),r*f*sin(a),r*z,c]);
    const rim=[row(1,0,steel),row(.98,.17,shade),row(.93,.26,cloud),
      row(.79,.26,nickel),row(.745,.16,ink),row(.64,.26,sapphire),row(.39,.34,0x348eae)];
    m.skin(rim.slice(0,5).reverse(),M.metal);
    m.skin(rim.slice(4).reverse(),M.glass);
    m.cap(rim.at(-1),[0,0,r*.39,sapphire],M.glass,true);
    m.tri([-.36*r,.12*r,r*.365],[-.12*r,.32*r,r*.367],[-.44*r,.31*r,r*.31],ice,M.light);
  }

  function scope(m,s){
    const a=m.at(0,0,0,-.31);
    a.turn([[0,.32*s,brass],[.21*s,.31*s,lemon],[.24*s,.19*s,shade],
      [1.71*s,.19*s,steel],[1.84*s,.22*s,amber]],9,M.metal);
    a.rod([-.16*s,1.74*s,0],[.87*s,1.74*s,0],.25*s,.312*s,amber,M.paint,10,true);
    a.rod([.81*s,1.74*s,0],[.91*s,1.74*s,0],.23*s,.224*s,ink,M.glass,10,true);
  }

  function submarine(m,world){
    hull(m,[[-12.52,0,.49,.5,steel],[-11.8,0,.81,.82,brass],[-10.6,0,1.47,1.53,amber],
      [-9.41,0,2.25,2.17,amber],[-8.75,0,2.49,2.51,lemon],[-7.96,0,2.62,2.67,lemon],
      [7.89,0,2.62,2.67,lemon],[8.95,0,2.61,2.64,amber],[10.23,0,2.34,2.46,lemon],
      [11.02,0,1.85,1.98,lemon],[11.68,0,1.13,1.19,amber],[11.92,0,.39,.39,amber]],28,M.paint);
    for(const s of both){
      const p=m.at(0,0,0,s===1?0:PI);
      for(let i=-3;i<=3;i++){
        const bay=p.at(i*2.38,.05,2.47);
        lens(bay,1.022,16);
        for(let l=0;l<8;l++){
          const a=l*PI/4;
          bay.box(.88*cos(a),.88*sin(a),.269,.073,.073,.045,steel,M.metal);
        }
      }
      p.box(0,-1.27,2.29,16.45,.24,.21,ink,M.paint);
      p.box(0,1.23,2.32,16.25,.095,.173,cloud,M.paint);
      p.rod([-7.14,1.82,1.76],[7.14,1.82,1.76],.246,.246,amber,M.paint,9,true);
      railing(p.at(0,2.69,.99),14.6,.72,shade);
      const end=m.at(s*6.28,2.63,0);
      end.turn([[0,.92,shade],[.58,.86,amber],[.62,1,ink],[.77,.91,lemon]],12,M.paint,false);
      beam(end,[-.34,.83,0],[.34,.83,0],.062,steel);
      m.rod([9.49,1.33,s*1.7],[10.38,1.44,s*1.72],.321,.284,shade,M.metal,9,true);
      m.rod([10.34,1.44,s*1.72],[10.41,1.44,s*1.72],.233,.231,cloud,M.light,9,true);
      // Stern planes meet the rudder above and below the shaft.
      m.quad([-9.7,.16,s],[-11.83,.16,s*4.21],[-12.7,.16,s*4.18],[-11.71,.16,0],amber,M.paint);
      m.quad([-9.21,s*1.57,.06],[-11.78,s*3.59,.06],[-12.43,s*3.52,.06],[-11.9,0,.06],lemon,M.paint);
      beam(m,[-11.8,3.54*s,.06],[-12.39,.38*s,.06],.138,red,M.paint);
      beam(m,[-11.81,.16,s*4.18],[-12.58,.16,s*4.18],.123,steel,M.paint);
      beam(m,[-11.78,3.59*s,.06],[-12.44,3.54*s,.06],.115,red,M.paint);
    }
    for(const s of both){
      const bands=[[-.13,2.59,2.64,brass],[-.086,2.68,2.721,amber],[.086,2.68,2.721,lemon],[.13,2.59,2.64,brass]];
      m.skin(bands.map(([u,r,d,c])=>ring(28,a=>[s*8.224+u,r*cos(a),-d*sin(a),c])),M.paint);
    }
    m.box(0,2.543,0,15.89,.32,2.17,red,M.paint);
    const cabin=m.at(1.34,2.63,0);
    cabin.turn([[0,2.51,amber,0,0,.53],[1.06,2.24,lemon,0,0,.51],[1.21,2.27,steel,0,0,.51],
      [2.28,2.32,sapphire,0,0,.52],[2.43,2.54,amber,0,0,.53],[2.68,2.43,lemon,0,0,.53]],18,M.paint,false);
    for(let i=0;i<18;i++){
      const a=i*TAU/18;
      beam(cabin,[2.24*cos(a),1.1,1.17*sin(a)],[2.35*cos(a),2.42,1.23*sin(a)],.064,cloud);
    }
    scope(cabin.at(.69,2.59,0),1.27);
    cabin.rod([-1.07,2.68,0],[-1.42,5.15,0],.092,.043,shade,M.metal,7,true);
    const drive=m.at(-12.4,0,0,PI/2);
    drive.rod([0,0,-1.78],[0,0,0],.14,.32,shade,M.metal,9,true);
    const prop=world.move(drive.at(0,0,-1.14),t=>[0,0,0,0,0,t*1.85]);
    prop.rod([0,0,.26],[0,0,-.52],.373,.238,brass,M.metal,10,true);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      const p=(u,r,z)=>[r*cos(a+u),r*sin(a+u),z];
      prop.quad(p(-.27,.13,.11),p(-.35,1.36,.16),p(-.17,1.74,-.08),p(.21,.98,-.19),gold,M.metal);
      prop.tri(p(-.27,.13,.11),p(.21,.98,-.19),p(.41,.19,-.12),brass,M.metal);
    }
    lens(m.at(11.62,0,0,PI/2),1.11,18);
  }

  // A timber launch with a curved stem, cabin, open working deck and
  // overhead shade. Longer hulls carry a lateen yard and a set of stays.
  function launch(m,world,sail,c){
    const p=world.move(m,t=>[.07*sin(t*.71),0,.05*cos(t*.92),.031*sin(t*.57)],
      {beam:2.79,length:9.2,draft:.67});
    const edge=[[-.09,4.92],[-.92,3.54],[-1.42,1.53],[-1.39,-2.16],[-1.08,-4.32],
      [1.08,-4.32],[1.39,-2.16],[1.42,1.53],[.92,3.54],[.09,4.92]];
    const level=(y,f,color)=>edge.map(([x,z])=>[x*f,y+Math.max(0,z-2)**2*.065,z*f,color]);
    const deck=level(.82,.962,0xc2834b);
    p.skin([level(-.85,.61,shade),level(.07,.87,ink),level(.23,.94,cloud),level(.62,1,c),
      level(.73,1.005,limestone),level(.82,1.01,wood),deck],M.paint,false);
    p.cap(deck,[0,.82,0,wood],M.wood);
    for(const s of both){
      p.box(s*1.14,1.62,-1.03,.085,1.79,.084,cloud,M.metal);
      p.box(s*1.14,1.62,-3.55,.085,1.79,.084,cloud,M.metal);
      const hoop=a=>[1.23*s,1.43+.38*cos(a),-2.29+.38*sin(a)];
      const clip=a=>[1.19*s,1.76,-2.29+.19*a];
      beam(p,[s*1.14,1.76,-3.55],[s*1.14,1.76,-1.03],.031,nickel);
      for(const d of both)beam(p,clip(d),hoop(.466*d),.043,cloud);
      for(let j=0;j<16;j++)beam(p,hoop(j*PI/8),hoop((j+1)*PI/8),.079,j%4?red:cloud,M.paint);
      for(const z of [-2.28,-.45,1.19]){
        p.rod([1.37*s,.92,z],[1.46*s,.26,z],.085,.137,cloud,M.matte,6,true);
      }
    }
    p.box(0,2.52,-2.19,2.7,.16,3.14,c,M.fabric);
    p.box(0,1.12,-.45,1.36,.63,.69,cloud,M.paint);
    p.box(0,1.64,-.25,1.43,.49,.089,0x296e87,M.glass);
    adult(p.at(.39,.82,-1.43,-.31),1.58,cloud);
    p.box(0,1.01,2.77,1.81,.33,.79,c,M.wood);
    if(!sail){
      adult(p.at(.69,.82,1.19,2.94),1.7,red);
      adult(p.at(-.58,.82,1.99,2.71),1.62,gold);
      p.box(0,2.76,-2.84,.951,.37,.31,cloud,M.metal);
      beam(p,[0,2.6,-2.98],[0,3.8,-3.27],.056,steel);
      return;
    }
    p.rod([0,.66,1.1],[0,9.24,.63],.128,.074,wood,M.wood,7);
    beam(p,[-.28,1.56,4.68],[-.28,11.27,-1.21],.081,wood,M.wood);
    const cloth=(u,t)=>{
      const x=-.28-sin(t*PI)*sin(u*PI)*1.48;
      const y=1.79+9.32*u,z=4.52-5.73*u;
      return [x,y*(1-t)+t*3.1,z*(1-t)-4*t];
    };
    for(let i=0;i<10;i++)for(let j=0;j<5;j++){
      const u=i/10,v=(i+1)/10,t=j/5,b=(j+1)/5;
      const col=i===0||i===9?c:i%2?0xf9d599:cloud;
      if(j===4)p.tri(cloth(u,t),cloth(v,t),cloth(v,1),col,M.fabric);
      else p.quad(cloth(u,t),cloth(v,t),cloth(v,b),cloth(u,b),col,M.fabric);
    }
    for(const s of both)beam(p,[0,9.22,.62],[1.31*s,.84,-1.22],.028,shade);
    beam(p,[-.28,3.1,-4],[0,.91,-4.21],.029,wood);
  }

  function awning(m,w,d,c){
    const n=Math.ceil(w/.56);
    for(let j=0;j<n;j++){
      const x=w*(j/n-.5),u=x+w/n,cloth=j%2?c:cloud;
      m.quad([x,-.44,d],[u,-.44,d],[u,0,0],[x,0,0],cloth,M.fabric);
      m.quad([x,-.44,d],[x,-.641,d],[u,-.641,d],[u,-.44,d],cloth,M.fabric);
      m.tri([x,-.641,d],[(x+u)/2,-.773,d],[u,-.641,d],cloth,M.fabric);
    }
    for(const s of both)beam(m,[s*w*.49,-1.61,0],[s*w*.49,-.47,d],.045,wood);
  }

  function arcade(m,n,wall,trim){
    const w=3.15*n+.59;
    m.box(0,3.67,0,w,7.34,6.53,wall,stucco);
    for(const [h,y,c] of [[.38,.19,limestone],[.21,3.8,cloud],[.35,7.07,limestone],[.16,7.34,cloud]])
      m.box(0,y,0,w+.34,h,6.91,c,ashlar);
    for(let i=0;i<4;i++){
      const a=m.at(0,0,0,i*PI/2),b=i%2?2:n,d=(i%2?w:6.53)/2+.024;
      for(let j=0;j<b;j++){
        const x=(j-(b-1)/2)*3.15;
        if(!i){
          arch(a,x,.14,d,2.12,3.24,cloud,ink,.23,.178,8);
          face(a,x,1.24,d+.018,1.82,2.14,0x236484,M.glass);
          a.box(x,1.31,d+.083,.078,2.34,.09,wood,M.wood);
          a.box(x,2.31,d+.082,2.18,.118,.115,wood,M.wood);
          for(const s of both)a.box(x+.15*s,1.17,d+.126,.062,.5,.093,brass,M.metal);
          awning(a.at(x,3.55,d+.2),2.79,1.11,trim);
        }else windowBay(a,x,1.97,d,1.71,2.49,limestone,ink);
        windowBay(a,x,5.51,d,1.52,2.04,cloud,sapphire);
        for(const s of both)a.box(x+1.008*s,5.51,d+.092,.443,2.11,.153,trim,M.wood);
        if(!i)for(const y of [4.67,5.04,5.41,5.78,6.15,6.46])
          for(const s of both)face(a,x+s*1.008,y,d+.184,.382,.052,shade);
      }
      if(!i){
        a.box(0,4.35,d+.46,w-.32,.18,1.13,limestone,ashlar);
        railing(a.at(0,4.41,d+.96),w-.39,.92,wood);
        for(const s of both)railing(a.at(s*(w-.39)/2,4.41,d+.48,PI/2),.947,.92,wood);
      }
    }
  }

  function marina(m,q,world){
    const h=1.86;
    const port=quay(m,q,world,[[20,5],[16,10],[11,10],[9,8],[-11,8],[-13,11],
      [-17,11],[-20,6],[-20,-6],[-14,-15],[-9,-18],[11,-17],[17,-12],[20,-5]],h);
    // Warm shophouses at either end of the arcade. Pale twin towers rise
    // above the building behind, as at the northern end of the marina.
    port.box(0,4.33,-8.51,25.9,8.66,8.17,0xe3b991,stucco);
    port.box(0,8.67,-8.51,26.38,.31,8.53,cloud,ashlar);
    for(const s of both){
      const wing=port.at(14.23*s,0,-8.14);
      wing.box(0,3.54,0,5.63,7.08,6.32,limestone,ashlar);
      wing.box(0,7.11,0,5.81,.27,6.58,cloud,ashlar);
      const flank=wing.at(0,0,0,s*PI/2);
      for(const x of [-1.87,0,1.87]){
        arch(flank,x,.37,2.83,1.31,3.32,cloud,lagoon,.121,.11,7);
        windowBay(flank,x,5.38,2.83,1.08,1.89,cloud,lagoon);
      }
      minaret(port.at(15.71*s,0,-7.76),24.8,limestone);
      arcade(port.at(s*13.58,0,-.8),2,s===1?rose:0xf7a64e,s===1?lagoon:red);
      dome(port.at(s*13.85,7.38,-1.02),2.14,s===1?0x49bebb:limestone,16);
      palm(port.at(16.58*s,0,4.35),q,s===1?8.23:9.76,.054*s);
      for(let i=0;i<8;i++){
        const x=(i-3.5)*3.1;
        windowBay(port.at(0,0,-8.51,s===1?0:PI),x,6.17,4.117,1.42,2.35,cloud,lagoon);
      }
    }
    arcade(port.at(0,0,.2),6,0xffcb82,lagoon);
    port.box(0,7.6,2.16,20.53,1.98,3.79,ink,M.paint);
    for(const y of [6.61,8.58])port.box(0,y,2.13,20.81,.19,4.19,gold,M.paint);
    relief(port.at(.23,6.91,4.081),"HURGHADA",1.33,cloud,M.light,1.31);
    // Forked bearing saddles transfer the weight of the exhibit onto
    // the two reinforced walls. The model's lowest belly is at 10.96.
    for(const x of [-6.18,6.18]){
      const p=port.at(x,0,1.49);
      p.box(0,8.19,0,2.45,1.61,4.81,0x386981,M.metal);
      for(const s of both){
        p.rod([0,8.7,.92*s],[0,11.97,2.18*s],.63,.47,sapphire,M.metal,9);
        beam(p,[0,8.9,0],[0,11.29,s*1.61],.19,lemon);
      }
      p.box(0,10.94,0,2.31,.41,3.43,steel,M.metal);
    }
    submarine(port.at(0,13.58,1.49),world);
    for(const x of [-14.22,-9.41,-5.17,-2.18,3.16,5.36,8.12,14.01]){
      const b=port.at(x,0,q(4.99,6.03),q(-2.51,2.69));
      adult(b,q(1.59,1.87),x<0?cloud:x>6?lagoon:red,shade,x>4?1:-1);
    }
    for(const x of [-8,6]){
      for(const s of both)railing(port.at(x+1.58*s,0,7.59),2.01,.94,lagoon);
      m.ladder(x,8.27,-.23,h);
    }
    for(const x of [-9.88,-4.21,3.71,8.54]){
      m.box(x,.83,8.04,.47,1.9,.26,shade,M.matte);
      m.rod([x,h-.02,7.13],[x,h+.55,7.13],.187,.235,brass,M.metal,7,true);
      beam(m,[x-.41,h+.44,7.13],[x+.41,h+.44,7.13],.112,shade);
    }
    launch(m.at(-1.6,0,11.12,1.46),world,false,lagoon);
    for(const s of both){
      const f=port.at(s*14.64,0,7.24);
      f.turn([[0,1.23,wood],[.55,1.4,rose],[.68,1.42,limestone]],9,ashlar);
      palm(f.at(0,.68,0),q,6.04,-.11*s);
    }
  }

  // Raised reef shelves. The lip is shallow and undercut on one side,
  // with pale dry edges on the beach and purple encrustations on the reef.
  function bank(m,q,world,r,d,h,beach=false){
    const c=beach?0xffdfa1:0xb27265,cap=beach?0xffe6b5:0xce956d;
    const points=ring(31,a=>{
      const w=q(.84,.95)+.05*cos(3*a+.16);
      return [cos(a)*r*w,sin(a)*d*w,q(.82,1.12)];
    });
    const row=(s,y,color,dry=false)=>points.map(([x,z,t])=>{
      const k=s+(dry?0:q(-.026,.026));
      return [x*k,y+(dry?0:h*q(-.071,.053)),z*k,tint(color,t)];
    });
    const rim=row(.952,0,0x844b48),surface=row(.71,h,cap,true);
    m.skin([row(.97,-3.21,shade),rim,row(beach?.892:.984,h*.36,c),
      row(.83,h*.84,tint(c,1.21)),surface],beach?M.sand:rubble,beach);
    m.cap(surface,[0,h,0,cap],beach?M.sand:rubble);
    for(let i=0;i<points.length;i+=3){
      const [x,z]=points[i],p=m.at(x*.84,0,z*.84,i*.41);
      const size=q(.61,1.43);
      p.turn([[-1,size,shade],[h*.46,size,c],[h*q(.57,1.13),size*.55,cap,.18,0,.79]],6,rubble,false);
      world.circle(m.at(x*.76,0,z*.76),Math.min(2.77,d*.41));
    }
    return m.at(0,h,0);
  }

  function fan(m,q,h,c){
    // Gorgonian growth, forking in a single gently curved plane. Cross
    // branches join neighbouring fans and make the characteristic net.
    const tip=mix(c,0xffdb69,.66);
    const point=(t,u)=>[h*t*.59*sin(u),h*t*cos(u),h*t*(.14*sin(u*3)+.057*t)];
    for(let j=0;j<9;j++){
      const u=(j-4)*.281,r=q(.81,1.06);
      let a=[0,-.17,0];
      for(let i=1;i<=5;i++){
        const t=i*.2*r,b=point(t,u+.049*sin(j+i));
        const col=mix(c,tip,t*.89);
        m.rod(a,b,h*(.04-.006*i),h*(.033-.0053*i),col,M.paint,4);
        if(i>1){
          const bud=point(t+.094,u+(i%2?.17:-.16));
          m.rod(a,bud,h*.014,h*.004,tip,M.paint,4);
          if(j<8&&i<5)beam(m,b,point(t*.95,u+.28),h*.0064,col,M.paint);
        }
        a=b;
      }
    }
  }

  function umbrella(m,c,r){
    m.rod([0,0,0],[0,2.77,0],.066,.054,wood,M.wood,6,true);
    const t=(a,f,y)=>[cos(a)*r*f,y,sin(a)*r*f];
    for(let i=0;i<12;i++){
      const a=i*PI/6,b=a+PI/6,col=i%2?c:cloud;
      m.tri(t(a,1,2.13),[0,2.81,0],t(b,1,2.13),col,M.fabric);
      m.tri(t(a,1,2.13),t(b,1,2.13),t(a+PI/12,.973,1.91),col,M.fabric);
    }
    for(const s of both){
      const p=m.at(s*.73,0,.75,-.12*s);
      p.box(0,.29,0,.79,.18,2.12,c,M.fabric);
      for(const z of [-.79,.79])p.box(0,.124,z,.71,.24,.14,wood,M.wood);
      p.quad([-.39,.36,-.31],[.39,.36,-.31],[.39,.96,-1.05],[-.39,.96,-1.05],cloud,M.fabric);
    }
  }

  function egyptShore(m,q,i,world){
    if(i===0){
      const b=bank(m,q,world,14,9,1.14);
      for(const s of both){
        const p=b.at(5.11*s,-.22,.47,s*.39);
        p.turn([[-1,3.54,0x8e5748],[3.17,2.18,0xd99070],[4.12,3,limestone,-s*.63],
          [5.06,2.14,0xe89c66,-s*1.14]],9,rubble,false);
        fan(p.at(-s*.89,4.87,0),q,s>0?7:9.19,s>0?red:0xff832e);
      }
      b.turn([[3.62,1.41,0x984a43,0,0,1.45],[4.42,4,0xb56243,0,0,.67],
        [5.17,3.51,0xefaf73,0,0,.51]],10,rubble,false);
      fan(b.at(.41,.01,3.33,-.44),q,3.35,0xd43a55);
    }else if(i===1){
      const p=quay(m,q,world,[[13,3],[8,5],[-11,5],[-14,-3],[-9,-10],[8,-13],[13,-7]],1.61);
      arcade(p.at(0,0,-2.14),4,rose,0x9b3024);
      palm(p.at(-8.14,0,1.11),q,8.96,.14);
      for(let j=0;j<6;j++){
        const b=p.at(5.64+j%3,Math.floor(j/3)*.51,3.44);
        b.box(0,.25,0,.91,.49,.79,wood,M.wood);
        for(const y of [.09,.42])b.box(0,y,0,.98,.08,.84,0xdeaf65,M.wood);
      }
      launch(m.at(-2,0,8.59,1.28),world,true,red);
    }else if(i===2){
      const b=bank(m,q,world,14.53,11.44,1.22,true);
      for(let j=0;j<3;j++){
        const p=b.at((j-1)*4.91,0,j===1?2.54:1.04,-.22+j*.21);
        umbrella(p,j===1?red:lagoon,2.13);
      }
      for(const s of both){
        palm(b.at(4*s,0,-3.11),q,9.21+s*1.74,s*.184);
        fan(b.at(s*8.15,-.43,1.82,s*.6),q,4.42,0xd64540);
      }
    }else if(i===3){
      const b=bank(m.at(-2.41,0,-2.71,-.28),q,world,10.05,7.87,1.56);
      fan(b.at(-2.53,0,-1.23,.14),q,12.12,0xcf2938);
      fan(b.at(2.94,0,.99,-.35),q,8.63,0xff7c39);
      // A heeled wreck. The spars project above the small reef shelf.
      const a=m.at(2.34,0,5.51,.19);
      a.turn([[-2.09,6.21,shade,0,0,.34],[1.35,7.39,wood,0,.81,.31],
        [1.71,7.54,0xb4713f,0,.91,.31],[1.79,7.22,0x483633,0,.91,.29]],10,M.wood,false);
      beam(a,[-2,.51,.51],[4.2,12.51,2.13],.19,wood,M.wood);
      beam(a,[-1.85,9.73,1.38],[5.41,6.1,1.63],.16,wood,M.wood);
      for(const s of both)beam(a,[4.2,12.41,2.13],[s*6.79,1.47,.72],.041,shade);
      a.tri([-.51,9.04,1.52],[.79,8.42,1.48],[-2.04,6.31,1.44],limestone,M.fabric);
    }else{
      const a=quay(m,q,world,[[9,3],[4,6],[-8,4],[-11,-5],[-3,-11],[8,-7]],1.32);
      a.turn([[0,3.73,limestone],[1.61,3.44,rose],[1.81,3.5,cloud],[5.49,2.72,cloud],
        [8.44,2.23,red],[11.03,1.89,cloud],[11.37,2.56,shade],[11.72,2.58,limestone],
        [11.81,1.64,ink],[13.88,1.64,gold],[14.07,2.03,red],[15.81,.15,red]],14,stucco,false);
      for(let j=0;j<12;j++){
        const t=a.at(0,0,0,j*PI/6);
        t.box(0,12.82,1.63,.151,2.08,.114,shade,M.metal);
        t.box(0,12.14,2.44,.083,.9,.09,steel,M.metal);
        if(j%2===0)t.box(0,6.92,2.53,.61,1.17,.24,ink,M.glass);
      }
      a.turn([[12.53,2.49,nickel],[12.62,2.49,shade]],18,M.metal,false,false);
      const lamp=world.move(a.at(0,12.83,0),t=>[0,0,0,t*1.48]);
      lamp.box(0,0,1.74,.61,1.08,.24,cloud,M.light);
      for(const s of both)fan(a.at(6.11*s,0,.51,s*.44),q,5.73,s>0?0xd83643:0xfe7832);
    }
  }

  function bathyscaphe(m){
    m.turn([[0,1.58,ink],[.31,2.1,steel],[1.56,2.94,lemon],[2.92,3.11,amber],
      [4.23,2.89,lemon],[5.16,2.16,amber],[5.43,1.32,lemon],[6.06,1.18,amber],
      [6.12,1.29,shade],[6.32,1.23,gold]],16,M.paint);
    scope(m.at(0,6.21,0),1.46);
    for(let i=0;i<4;i++){
      const p=m.at(0,3.17,0,i*PI/2);
      lens(p.at(0,0,2.74),1.36,12);
      for(const s of both)p.rod([1.37*s,-.91,2.18],[1.49*s,-1.03,2.69],.141,.177,ice,M.light,6,true);
      beam(p,[1.76,-1.03,1.76],[2.53,-2.93,2.48],.121,steel);
      beam(p,[2.53,-2.93,2.48],[2.53,-2.93,-2.49],.181,shade);
    }
  }

  function angelfish(m){
    // Blue eye mask, fine gold bands and trailing dorsal and anal fins.
    const rows=[[-4.37,3.54,.18,.16,gold],[-3.61,3.84,.92,.44,gold],
      [-3.23,4.14,1.28,.6,ink],[-2.82,4.19,1.69,.75,ink],[-2.59,4.26,1.84,.81,sky],
      [-2.39,4.29,1.98,.85,gold]];
    for(let i=0;i<23;i++){
      const x=-2.21+i*.209,r=1-x*x*.083;
      rows.push([x,4.31-.042*x,2.54*r,1.09*r,i%3===0?lemon:i%3===1?0x1143a6:sapphire]);
    }
    rows.push([2.94,4.06,.59,.42,ink],[3.25,4.06,.47,.29,sky],[4.63,4.06,1.66,.08,lemon]);
    hull(m,rows,16,M.paint);
    for(const s of both){
      const eye=m.at(-3.08,4.59,.66*s,s>0?0:PI);
      eye.rod([0,0,0],[0,0,.13],.301,.27,sky,M.paint,10,true);
      eye.rod([0,0,.12],[0,0,.17],.19,.18,shade,M.glass,10,true);
      m.tri([-1.57,4.24,s*.81],[.84,3.01,s*1.89],[.17,4.5,s*1.28],amber,M.paint);
      beam(m,[-1.59,4.21,s*.87],[.88,2.98,s*1.91],.062,sky);
      const fin=(t,f)=>[-2.31+5.23*t,4.2+s*(1.71+1.09*sin(PI*t)-t+f*(.27+2.67*t)),.1*f];
      for(let j=0;j<12;j++){
        const a=j/12,b=a+1/12;
        m.quad(fin(a,0),fin(b,0),fin(b,1),fin(a,1),j%2?sapphire:0x2765ac,M.paint);
        beam(m,fin(a,1),fin(b,1),.072,sky);
        beam(m,fin(a,0),fin(a,1),.042,gold);
      }
    }
  }

  atlas.add("hurghada",{
    main:marina,shore:egyptShore,barrier:bathyscaphe,emblem:angelfish,
    view:{distance:61,x:1.55,angle:.09}
  });

  // An interpretation of the proposed Diamond Tower. A continuous
  // helical envelope carries the light strips. Each floor has its own
  // indented curtain wall, projecting balcony and glazed balustrade.
  function diamond(m,q){
    const floors=18,panels=24,step=1.44;
    const edge=(t,a,k=1)=>{
      const u=t/floors,b=a+3.46*u-.51;
      const r=k*(5.14-.73*u+.24*sin(u*PI))*(1+.197*cos(3*a));
      return [cos(b)*r,t*step,sin(b)*r];
    };
    const row=(t,k,c)=>ring(panels,a=>[...edge(t,a,k),c]);
    const glass=(j,i)=>{
      const reflection=.54+.24*sin(i*.79+j*.32)+.09*sin(i*1.83-j*.07);
      return mix(0x102c45,0x5badcb,reflection*q(.75,1.04));
    };
    for(let j=0;j<floors;j++){
      const cut=(h,r,c)=>row(j+h,r,c);
      const balcony=[cut(-.067,.81,ink),cut(-.06,.977,steel),cut(-.017,1,nickel),
        cut(.061,1,cloud),cut(.083,.844,shade)];
      m.skin(balcony,M.metal,false);
      m.skin([cut(.08,.982,0x0e4464),cut(.33,.995,0x3592a9)],M.glass,false);
      m.skin([cut(.329,.997,ice),cut(.37,.999,cloud)],M.metal,false);
      const lower=cut(.071,.844,shade),upper=cut(.94,.844,steel);
      for(let i=0;i<panels;i++){
        const next=(i+1)%panels,a=i*TAU/panels,b=(i+1)*TAU/panels;
        m.quad(lower[i],upper[i],upper[next],lower[next],glass(j,i),M.glass);
        const point=(h,u)=>edge(j+h,a+u*(b-a),.855);
        m.quad(point(.089,0),point(.923,0),point(.923,.067),point(.089,.067),ink,M.metal);
        if(q()<.31){
          const c=q()<.67?0xffcb76:ice;
          m.quad(point(.39,.14),point(.814,.14),point(.814,.76),point(.39,.76),c,M.light);
        }
      }
      for(let l=0;l<3;l++){
        const a=l*TAU/3;
        const p=(u,v,r=1.015)=>edge(j+u,a+v,r);
        for(const s of both){
          m.quad(p(0,s*.037),p(1,s*.037),p(1,s*.101),p(0,s*.101),cloud,M.metal);
          m.quad(p(0,s*.101),p(1,s*.101),p(1,s*.101,.81),p(0,s*.101,.81),nickel,M.metal);
        }
        m.quad(p(0,-.037),p(1,-.037),p(1,.037),p(0,.037),l===1?gold:jade,M.light);
      }
    }
    const last=row(floors,1,cloud);
    m.skin([row(floors-.11,.846,steel),row(floors-.09,1,lagoon),last],M.metal,false);
    m.cap(last,[0,floors*step,0,steel],M.metal);
    const y=floors*step;
    const top=m.at(0,y,0);
    top.turn([[0,3.21,ink],[1.68,2.77,sapphire],[1.81,2.77,ice],[2.98,1.8,lagoon],
      [3.38,1.66,shade],[4.12,.93,steel],[4.47,.83,nickel],[4.66,.47,steel],
      [6.68,.09,cloud],[6.88,.094,red]],16,M.metal,false);
    for(let i=0;i<12;i++){
      const base=edge(floors,i*TAU/12),a=i*TAU/12+3.38;
      const b=[cos(a)*2.21,y+3.31,sin(a)*2.21];
      beam(m,base,b,i%4?.089:.168,i%4?nickel:jade,i%4?M.metal:M.light);
      beam(m,b,[0,y+4.83,0],.086,cloud);
    }
  }

  // On the Corniche, a sail-shaped glass neighbour with the exposed
  // inclined lift on the water-facing edge and a projecting circular roof.
  function sailTower(m,q,world){
    const levels=14,rise=1.28;
    const side=(u,s)=>s===1?4.6-.252*u:-4.6+.78*sin(PI*u/levels);
    const point=(u,t,s,k=1)=>[k*(side(u,-1)*(1-t)+side(u,1)*t),rise*u,
      s*(2.18+.96*sin(t*PI))*(1-.013*u)*k];
    const plate=(u,k,c)=>{
      const points=[];
      for(const s of both)for(let i=0;i<=7;i++){
        const t=s<0?i/7:1-i/7;
        points.push([...point(u,t,s,k),c]);
      }
      return points;
    };
    for(let i=0;i<levels;i++){
      const band=[plate(i,1,ink),plate(i+.011,1.05,steel),plate(i+.134,1.05,nickel),plate(i+.146,1,shade)];
      m.skin(band,M.metal,false);
      const p=band.at(-1),r=plate(i+1,1,sapphire);
      for(let j=0;j<p.length;j++){
        const l=(j+1)%p.length;
        m.quad(p[j],r[j],r[l],p[l],mix(0x134057,0x45b7ca,q(.37,.97)),M.glass);
        if(j!==7&&j!==15){
          beam(m,p[j],r[j],.041,nickel);
          if(q()<.32)beam(m,p[j],p[l],.06,gold,M.light);
        }
      }
    }
    const h=levels*rise;
    m.cap(plate(levels,1.04,cloud),[-1,h,0,steel],M.metal);
    for(const s of both){
      beam(m,[side(0,-1)-.13,0,2.21*s],[side(levels,-1)-.13,h,1.81*s],.184,cloud);
      beam(m,[side(0,1)+.14,0,2.19*s],[side(levels,1)+.14,h,1.79*s],.118,ice,M.light);
      beam(m,[side(0,1)+.43,0,.76*s],[side(levels,1)+.43,h,.76*s],.096,steel);
      for(let j=0;j<levels;j++){
        beam(m,[-4.73,j*rise,s*(2.21-.4*j/levels)],point(j,0,s),.084,cloud);
        const rib=u=>point(u,.085+.62*(u/levels)**1.37,s,1.064);
        beam(m,rib(j),rib(j+1),.124,cloud,M.metal);
        const accent=u=>point(u,.137+.62*(u/levels)**1.37,s,1.065);
        beam(m,accent(j),accent(j+1),.063,gold,M.light);
      }
    }
    const lift=world.move(m,t=>{
      const u=6.9+5.88*sin(t*.4);
      return [side(u,1)+.97,u*rise,0];
    });
    lift.box(0,0,0,.97,2.01,1.88,sapphire,M.glass);
    for(const s of both){
      lift.box(0,.98*s,0,1.13,.14,2.14,gold,M.light);
      lift.box(0,.04,s*.953,.76,1.52,.071,ice,M.glass);
      lift.box(.512,0,.93*s,.115,1.97,.112,cloud,M.metal);
    }
    m.at(-1.88,h,0).turn([[0,2.51,shade],[.62,2.31,sapphire],[1,3.55,nickel],
      [1.32,3.58,cloud],[1.43,3.4,steel]],20,M.metal,false);
    m.rod([-4.59,h,0],[-4.59,h+3.73,0],.18,.041,nickel,M.metal,8);
  }

  function floatingMosque(m,world){
    const deck=m.at(0,1.82,0);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      const x=i*2.35,z=j*4.01;
      const a=m.at(x,0,z);
      a.turn([[-3,.47,steel],[.36,.47,limestone],[1.23,.41,cloud],[1.62,.76,cloud]],8,ashlar,false);
      world.circle(a,.62);
    }
    deck.box(0,-.224,0,11.44,.45,10.01,cloud,ashlar);
    deck.box(0,-.28,0,11.55,.14,10.09,limestone,ashlar);
    deck.box(0,1.99,0,9.25,4,7.88,cloud,stucco);
    deck.box(0,4.01,0,9.81,.28,8.33,limestone,ashlar);
    deck.box(0,4.26,0,9.99,.27,8.52,cloud,stucco);
    for(let i=0;i<4;i++){
      const a=deck.at(0,0,0,i*PI/2);
      const n=i%2?4:5,d=(i%2?4.625:3.94)+.024;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*1.79;
        arch(a,x,.14,d,1.29,2.99,limestone,0x26526a,.23,.123,7);
        face(a,x,1.33,d+.024,.115,2.26,cloud);
        face(a,x,2.28,d+.023,1.26,.112,cloud);
        a.box(x,3.57,d+.056,1.54,.18,.17,lagoon,M.paint);
      }
    }
    dome(deck.at(0,4.32,0),3.28,0x1eaaa7,24);
    for(const x of [-3.48,3.48])dome(deck.at(x,4.33,2.73),1.01,cloud,12);
    minaret(deck.at(3.84,0,-2.98),15.85,lagoon);
    railing(deck.at(0,0,4.81),11.04,.64,limestone);
    for(const s of both)railing(deck.at(5.58*s,0,0,PI/2),9.74,.64,limestone);
  }

  function corniche(m,q,world){
    const plaza=quay(m,q,world,[[6,0],[6,9],[4,12],[0,13],[-5,12],[-12,9],[-18,9],
      [-20,4],[-20,-5],[-18.7,-10.9],[-16,-12],[-8,-17],[.4,-20],[7,-17],[15,-14],[17,-10],[17,-5.7],[6,-5.7]],1.82,0xeac6a0,-6.61);
    const base=plaza.at(-6.38,0,-3.81);
    base.box(0,1.51,0,24.09,3.05,13.43,0xb88967,ashlar);
    for(const y of [.27,2.83,3.16])base.box(0,y,0,24.37,.213,13.74,y===2.83?brass:limestone,M.metal);
    for(let i=0;i<4;i++){
      const p=base.at(0,0,0,i*PI/2),n=i%2?8:15,d=i%2?12.067:6.74;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*1.56;
        face(p,x,1.53,d,1.368,2.14,0x1d485d,M.glass);
        p.box(x+.7,1.47,d+.13,.118,2.34,.33,cloud,M.paint);
        p.box(x,2.32,d+.055,1.37,.105,.15,j%3?jade:gold,M.light);
        for(let l=0;l<4;l++)face(p,x,2.04-.37*l,d+.057,1.37,.052,nickel);
      }
    }
    const level=base.at(0,3.267,0);
    diamond(level.at(5.51,0,-.22),q);
    sailTower(level.at(-6.41,0,.49,.21),q,world);
    floatingMosque(m.at(12.69,0,.31),world);
    const neck=plaza.at(12.43,0,-5.17);
    neck.box(0,-.18,0,4.17,.36,1.68,cloud,ashlar);
    for(const s of both)railing(neck.at(s*2.03,0,0,PI/2),1.62,.69,limestone);
    const board=base.at(6.23,1.16,7.06);
    board.box(0,.53,0,10.67,2.16,.37,ink,M.paint);
    for(const s of both)board.box(0,.53+s*1.08,0,10.78,.086,.41,gold,M.metal);
    relief(board.at(.19,-.146,.212),"JEDDAH",1.393,cloud,M.light,1.09);
    for(let i=0;i<3;i++){
      const x=-15.82+i*3.63;
      plaza.box(x,.24,7.17,2.24,.48,1.83,limestone,ashlar);
      plaza.box(x,.5,7.17,2.17,.09,1.72,0x638d37,M.leaf);
      palm(plaza.at(x,.54,7.17),q,6.02+.72*i,-.063);
    }
    for(const x of [-14.04,-10.51,-5.66,-3.91,.72,2.42,3.68]){
      const z=x<-10?6.14:9.11;
      adult(plaza.at(x,0,z,q(-2,2)),q(1.58,1.76),x>1?ink:cloud,steel,x<0?1:-1);
    }
    railing(plaza.at(-15.11,0,8.73),5.67,1,steel);
    launch(m.at(9.58,0,15,1.68),world,false,0x2577ad);
  }

  function sponge(m,h,r,c,dx){
    const rim=mix(c,ice,.61);
    const section=[[-.09,.73,ink],[.27,.91,sapphire],[.47,.84,c],[.67,.88,lagoon],
      [.88,1.08,c],[.93,1.17,rim],[1,1.12,rim],[.98,.84,c],[.78,.6,ink]];
    const shape=section.map(([f,w,col])=>ring(11,(a,i)=>{
      const x=dx*f**2+cos(a)*r*w,z=r*w*sin(a)*.95;
      return [x,f*h+.043*h*sin(a*3)*f,z,tint(col,i%2?1:.86)];
    }));
    m.skin(shape.slice(0,6),M.rock);
    m.skin(shape.slice(5,8),M.light);
    m.skin(shape.slice(7),M.rock);
    m.cap(shape.at(-1),[dx*.63,h*.68,0,ink],M.matte);
    for(let i=0;i<8;i++){
      const a=i*PI/4,t=.49+.12*sin(2*a);
      m.rod([dx*t*t+r*.72*cos(a),h*t,r*.72*sin(a)],
        [dx*t*t+r*.91*cos(a),h*t,r*.89*sin(a)],r*.073,r*.102,rim,M.light,5,true);
    }
  }

  function fountain(m,q,world){
    m.turn([[-3,3.98,ink],[.42,3.76,steel],[.61,4.35,limestone],[.82,4.34,cloud],
      [1.01,2.52,lagoon],[1.73,1.14,ink],[2.12,.84,brass]],18,M.metal,false);
    world.circle(m,4.1);
    // Jets share a base point. The mist drifts independently of the
    // main column. The shorter return streams land inside the basin.
    for(let i=0;i<18;i++){
      const p=m.at(0,0,0,TAU*i/18);
      const a=t=>[0,1.11+11.7*t*(1-t),.82+2.67*t];
      for(let j=0;j<7;j++)p.rod(a(j/7),a((j+1)/7),.067,.071,i%2?ice:sky,M.falls,4);
      p.box(0,.92,3.91,.37,.11,.31,ice,M.light);
    }
    const plume=world.move(m.at(0,2.04,0),t=>[0,0,0,0,.042*cos(t*.62),.031*sin(t*.71)]);
    const layer=(y,r,x,c)=>ring(14,a=>[x+cos(a)*r,y+q(-.16,.22),r*sin(a),c]);
    plume.skin([layer(0,.36,0,sky),layer(5,.54,0,ice),layer(10,.87,0,cloud),
      layer(13.71,1.31,.76,ice),layer(14.86,1.12,1.29,cloud),layer(15.43,.44,1.55,ice)],M.falls);
    const spray=world.move(m.at(0,15.46,0),t=>[.5*sin(t*.66),.48*cos(t*1.94),.43*cos(t*.83)]);
    for(let i=0;i<52;i++){
      const y=q(-5.43,1.82),a=i*2.39,r=q(1.34,2.19)-.31*y;
      const x=r*cos(a)+2.4-y*.48,z=r*sin(a);
      spray.rod([x,y,z],[x+.26,y-q(.19,.62),z+.04],.074,.042,ice,M.falls,4);
    }
    for(const s of both){
      const p=m.at(7.21*s,0,3.42);
      const b=bank(p,q,world,4.74,4.62,.83);
      sponge(b,q(3,5),1.31,s===1?jade:sky,s*.84);
    }
  }

  function roshan(m,n,c){
    // Projected wooden casements on a coral masonry tower house.
    const h=3.14*n+3.46;
    m.box(0,h/2,0,6.52,h,6.13,0xefd6ad,ashlar);
    m.box(0,h+.16,0,6.89,.38,6.5,cloud,stucco);
    for(let i=0;i<4;i++){
      const p=m.at(0,0,0,i*PI/2),z=(i%2?3.26:3.065)+.019;
      if(!i)arch(p,0,.09,z,1.87,2.94,cloud,wood,.21,.17,9);
      for(const s of both){
        windowBay(p,s*2.23,1.88,z,1.01,1.48,cloud,shade);
        for(let l=0;l<n;l++){
          const b=p.at(s*1.48,l*3.14+3.36,z);
          if(i){
            windowBay(b,0,1.53,0,1.59,2,c,shade,false);
            continue;
          }
          b.box(0,1.56,.43,2.27,2.91,.94,c,M.wood);
          b.box(0,.13,.54,2.49,.18,1.19,tint(c,.71),M.wood);
          b.box(0,2.91,.47,2.53,.24,1.24,tint(c,.84),M.wood);
          face(b,0,1.53,.918,2,2.38,shade);
          for(let j=-1;j<=1;j++)b.box(j*.66,1.51,.973,.11,2.41,.111,tint(c,1.4),M.wood);
          for(let j=0;j<11;j++)face(b,0,.47+j*.21,.98,2.1,.105,tint(c,1.26),M.wood);
          for(const d of both)beam(b,[d*.81,-.39,0],[d*.81,.11,.79],.087,wood,M.wood);
        }
      }
    }
  }

  function walkway(m,q,world){
    for(const s of both){
      const p=bank(m.at(s*9.39,0,0),q,world,5.86,7.44,2.01,true);
      palm(p.at(1.34*s,0,-2.61),q,6.84,s*.114);
      sponge(p.at(.79*s,0,2.54),4.63,1.11,sky,s*.64);
    }
    for(const s of both){
      const a=m.at(0,0,s*1.42);
      const p=u=>[u,2.16+1.24*cos(PI*u/18),0];
      const cable=u=>[u,5.14+.09*u*u,0];
      for(let j=-9;j<9;j++){
        const [x,y]=p(j),[u,v]=p(j+1);
        a.quad([x,y,0],[u,v,0],[u,v,-s*1.43],[x,y,-s*1.43],wood,M.wood);
        a.quad([x,y,0],[u,v,0],[u,v-.32,0],[x,y-.32,0],nickel,M.metal);
        beam(a,[x,y+.91,0],[u,v+.91,0],.062,ice,M.light);
        if(j>=-8&&j<8){
          beam(a,cable(j),cable(j+1),.115,cloud);
          beam(a,p(j),cable(j),.046,steel);
        }
      }
      for(const d of both){
        a.rod([8*d,1.7,0],[8*d,11.27,0],.311,.183,cloud,M.metal,7,true);
        beam(a,[8*d,10.89,0],[d*11,2.11,0],.111,steel);
      }
    }
    for(const x of [-4.3,-1.8,2.1,3.42])
      adult(m.at(x,2.16+1.24*cos(PI*x/18),.64*sin(x),x>1?1.57:-1.57),1.62,x>0?ink:red,steel,1);
  }

  function arabiaShore(m,q,i,world){
    if(i===0){
      const b=bank(m,q,world,14.57,9.24,1.27);
      for(let j=0;j<7;j++){
        const x=(j-3)*2.61,z=3.01*sin(j*2.51);
        const c=[0x2989cf,0x149a94,0x465cd2][j%3];
        sponge(b.at(x,0,z),q(5.62,13.43),q(1.21,1.88),c,.28*x);
      }
    }else if(i===1){
      fountain(m,q,world);
    }else if(i===2){
      const b=quay(m,q,world,[[13,5],[9,9],[-6,9],[-13,4],[-13,-7],[-2,-13],[12,-9]],1.54);
      for(let j=0;j<3;j++)
        roshan(b.at((j-1)*7.08,0,j===1?-2.13:-.94),j===1?4:j===2?2:3,[wood,0x205d61,0x742f25][j]);
      for(const s of both)sponge(b.at(7.21*s,0,5.63),3.49,1.03,lagoon,s*.62);
      for(const x of [-1.6,.01,2.16])adult(b.at(x,0,4.38,x*.64),1.67,x>0?ink:cloud);
    }else if(i===3){
      walkway(m,q,world);
    }else{
      const b=bank(m.at(0,0,-2.91),q,world,13.75,9.12,1.12,true);
      for(const s of both){
        palm(b.at(5.12*s,0,-1.84),q,10.07,s*.17);
        sponge(b.at(6.71*s,0,2.44),5.31+s*1.25,1.33,s>0?sky:jade,.81*s);
        umbrella(b.at(s*2.71,0,.48),s===1?0x158fa9:brass,2.31);
      }
      launch(m.at(-.94,0,9.12,1.44),world,true,lagoon);
    }
  }

  function spiral(m){
    m.turn([[0,2.88,ink],[.31,2.74,nickel],[.49,1.77,steel],[.61,.91,lagoon],
      [7.77,.91,sapphire],[8.49,.74,ice],[9.46,.1,sky]],12,M.glass,false);
    for(let i=0;i<11;i++){
      const p=m.at(0,.61+i*.69,0,i*.34),w=3.72-.11*i;
      const row=(y,r,c)=>ring(8,a=>[r*w*cos(a+PI/8),y,r*w*sin(a+PI/8)*.55,c]);
      const low=row(-.138,.96,ink),hi=row(.212,.96,ice);
      p.skin([low,row(-.05,1,lagoon),row(.128,1,sky),hi],M.glass,false);
      p.cap(low,[0,-.138,0,ink],M.glass,true);
      p.cap(hi,[0,.212,0,lagoon],M.glass);
      for(const s of both){
        p.box(w*.923*s,.061,0,.089,.211,w*.421,s>0?gold:jade,M.light);
        const a=.34;
        if(i<10)beam(p,[s*w*.84,.14,0],[s*(w-.11)*.84*cos(a),.62,-s*(w-.11)*.84*sin(a)],.074,cloud);
      }
    }
  }

  function lantern(m){
    // Pierced brass cage with a separate luminous glass core, ogee
    // shoulders, diamond fretwork and a ring handle.
    m.turn([[0,1.68,shade],[.36,2.25,brass],[.52,2.21,gold],[.8,1.61,brass],
      [1.32,2.7,gold],[1.51,2.67,shade],[1.62,1.41,brass]],8,M.metal,false);
    m.turn([[1.46,1.52,brass],[2.67,1.74,gold],[4.41,1.63,0xffedb6],
      [5.26,1.45,gold],[5.86,1.69,brass]],12,M.light);
    m.turn([[5.62,2.72,shade],[5.82,2.86,gold],[6.06,2.64,brass],
      [6.74,1.48,lagoon],[7.24,.81,lagoon],[7.68,.48,brass],[7.94,.56,gold]],8,M.metal,false);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const p=m.at(0,0,0,a);
      beam(p,[0,1.41,2.64],[0,5.75,2.69],.115,brass);
      beam(p,[0,5.91,2.71],[0,6.76,1.49],.093,gold);
      beam(p,[0,6.76,1.49],[0,7.88,.41],.079,gold);
      const b=p.at(0,0,0,PI/8);
      for(const s of both){
        beam(b,[0,1.64,2.47],[s*1.03,3.54,2.47],.071,gold);
        beam(b,[s*1.03,3.54,2.47],[0,5.61,2.47],.071,gold);
        beam(b,[s*1.03,1.61,2.47],[0,2.58,2.47],.061,brass);
        beam(b,[s*1.03,5.69,2.47],[0,4.61,2.47],.061,brass);
      }
      b.quad([0,2.58,2.47],[.46,3.53,2.47],[0,4.61,2.47],[-.46,3.53,2.47],sky,M.glass);
    }
    const p=a=>[.78*cos(a),8.62+.78*sin(a),0];
    for(let i=0;i<14;i++)beam(m,p(i*TAU/14),p((i+1)*TAU/14),.138,gold);
  }

  atlas.add("jeddah",{
    main:corniche,shore:arabiaShore,barrier:spiral,emblem:lantern,
    view:{distance:64,x:-1,angle:-.283}
  });
})();
