(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, tint, forms:{ring} }=k;
  const { both, turf, rubble, reeds, rocks, birch, elm, leaves, pick, adult, coat }=k.shore;
  const mast=0xb3b6b5, white=0xfffaeb, navy=0x20324b, wood=0x885434;
  const cable=(m,a,b,r=.028,c=mast)=>m.rod(a,b,r,r,c,M.metal,4);

  function islet(world,m,q,w,d,lift,green=0x88a442,n=61,plant) {
    const cols=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n;
      const r=1+.031*Math.sin(5*a)+.016*Math.cos(9*a)+q(-.019,.019);
      const x=w*r*Math.cos(a),z=d*r*Math.sin(a);
      return [x,z];
    });
    const row=(height,ratio,c)=>cols.map(([x,z])=>[x*ratio,height,z*ratio,tint(c,q(.88,1.08))]);
    const edge=row(.37,.961,0x92856b),steps=row(lift,.821,green);
    m.skin([row(-4,1.027,0x645542),row(.06,.983,0x806950),edge],rubble);
    m.skin([edge,row(lift*.73,.917,green),steps],turf);
    m.cap(steps,[0,lift,0,green],turf);
    for(let i=0;i<n;i++){
      const [x,z]=cols[i];
      const f=m.at(x*.99,0,z*.99,Math.atan2(x/w,z/d));
      if(i%4===0)world.circle(f,1.46);
      if(plant?.(i,x,z)===false)continue;
      if(!(i%5))reeds(f,q,16,q(1.81,2.77));
      if(i%7===1)rocks(f,q,q(.62,1.26),4);
    }
    return m.at(0,lift,0);
  }

  function spinney(m,q,n,r,h) {
    for(let i=0;i<n;i++){
      const d=q(.12,r),a=i*2.39;
      const t=m.at(Math.sin(a)*d,-.44,Math.cos(a)*d);
      if(i%5===1)birch(t,q,q(.61,1.15)*h);
      else elm(t,q,q(.62,1.17)*h,q(.19,.32)*h,pick(q,leaves),i%3===0);
    }
  }

  function jetty(m,q,length,width=3.12,rise=0,rails=true,people=3) {
    const wood=0x9d6943,frame=0x6a462d;
    const steps=Math.ceil(length/.32),n=Math.ceil(length/3.22);
    const at=(x,y,j)=>[x,y+rise*j/n,length*j/n];
    for(let j=0;j<steps;j++){
      const f=(j+.5)/steps;
      m.box(0,rise*f-.087,length*f,width,.17,.959*length/steps,tint(wood,q(.82,1.21)),M.wood);
    }
    for(const s of both){
      const x=(width*.5-.19)*s;
      for(let j=0;j<=n;j++){
        m.rod(at(x,-4,j),at(x,rails?1.09:.35,j),.157,.134,frame,M.wood,7,true);
        m.rod(at(x,rails?1.08:.29,j),at(x,rails?1.16:.38,j),.15,.151,white,M.paint,7,true);
        if(j===n)continue;
        m.rod(at(x,-.29,j),at(x,-.29,j+1),.213,.202,frame,M.wood,5);
        m.rod(at(x,-1.69,j),at(x,-.41,j+1),.133,.128,frame,M.wood,5);
        if(rails){
          for(const y of [.53,1.02])m.rod(at(x,y,j),at(x,y,j+1),.089,.091,wood,M.wood,6);
          for(let l=1;l<4;l++)m.rod(at(x,0,j+l/4),at(x,1,j+l/4),.05,.049,frame,M.wood,4);
        }
      }
    }
    for(let j=0;j<people;j++)adult(m.at(...at(q(-.28,.28)*width,.01,q(.05,.96)*n),q(0,TAU)),q(1.4,1.82),pick(q,coat));
  }

  // Draw the cloth with a different amount of twist from tack to head.
  // The broad seam tape catches the light on the windward side.
  function yacht(m,color,trim=navy,reef=true) {
    const sections=[[-4.7,.73,.81],[-3.46,1.29,.68],[-.83,1.62,.65],[1.41,1.45,.76],
      [3.56,.74,.92],[4.93,.038,1.18]];
    const hull=sections.map(([z,w,y])=>[
      [0,-.619,z,trim],[-w*.57,-.39,z,trim],[-w,.28,z,white],[-w,y,z,white],
      [-w*.92,y+.089,z,0xf1dfc2],[w*.92,y+.089,z,0xf1dfc2],
      [w,y,z,white],[w,.28,z,white],[w*.57,-.39,z,trim],
    ]);
    m.skin(hull,M.paint,false);
    m.cap(hull[0],[0,.17,-4.7,white],M.paint,true);
    for(const s of both)for(let j=0;j<sections.length;j++){
      const at=(i,h)=>[sections[i][1]*s,sections[i][2]+h,sections[i][0]];
      m.rod(at(j,0),at(j,.59),.027,.023,mast,M.metal,5);
      if(j===0)continue;
      cable(m,at(j,.59),at(j-1,.59));
      m.rod(at(j,-.081),at(j-1,-.081),.062,.062,trim,M.paint,6);
    }
    m.box(0,1.02,-.26,2.13,.77,3.54,white,M.paint);
    m.box(0,1.326,-.26,2.164,.32,3.61,0x325173,51);
    m.box(0,1.56,-.27,2.21,.19,3.68,white,M.paint);
    for(const s of both){
      for(const z of [-1.26,-.41,.46,1.07])m.box(s*1.092,1.347,z,.051,.37,.104,white);
      cable(m,[s*1.27,.77,-.7],[0,11.31,1]);
      m.rod([s*.87,.61,-3.45],[s*.87,.61,-2.36],.246,.201,wood,M.wood,6);
    }
    ring(m,0,1.16,-2.41,.39,.069,mast,M.metal,0,TAU,11);
    m.rod([0,.66,1],[0,13.69,1],.098,.072,mast,M.metal,7,true);
    m.rod([0,2.17,1],[.374,2.28,-4.73],.084,.078,mast,M.metal,7,true);
    cable(m,[0,.82,-4.44],[0,13.57,1]);
    cable(m,[0,1.11,4.91],[0,13.57,1]);
    k.pennant(m.at(0,13.11,1),color,.578);
    if(!reef)return;
    for(const s of both){
      const p=(u,t)=>{
        const lift=s<0?2.36:1.55,h=s<0?10.83:10.91;
        const chord=(s<0?5.51:3.64)*(1-t*.982);
        return [.074+chord*(.186*Math.sin(u*Math.PI)+u*(.067+t*.28)),
          lift+t*h+.141*u*(1-t),1+s*(.13+u*chord)];
      };
      for(let j=0;j<9;j++)for(let i=0;i<6;i++){
        const a=i/6,b=(i+1)/6,t=j/9,u=(j+1)/9;
        const c=j===1||j===6||i===5?color:j===0||j===7?trim:white;
        m.quad(p(a,t),p(a,u),p(b,u),p(b,t),tint(c,.87+.11*Math.sin(a*3.14)),M.fabric);
        if(j%2)m.quad(p(a,t),p(b,t),p(b,t+.007),p(a,t+.007),tint(c,.753),M.fabric);
      }
    }
  }

  function moor(world,m,q,color,trim,reef=true) {
    const phase=q(0,6.28);
    const f=world.move(m,t=>[.07*Math.sin(t*.36+phase),0,.14*Math.cos(.64*t),.036*Math.sin(.28*t+phase)],
      {length:8.83,beam:2.86,draft:.55});
    yacht(f,color,trim,reef);
    adult(f.at(.43,.893,-3.07,1.61),1.69,pick(q,coat));
  }
  Object.assign(k.shore,{jetty,moor,yacht,spinney,islet});
})();
