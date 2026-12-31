(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,stream,tint}=k;
  const {cities,spot,riverside,neighborhoods,ashlar,brick,tile,stucco,slate,both,
    face,ledge,windowBay,arch,flag,adult,relief,light,seat,car,coat,pick,
    paints,low,high,moor,landing}=k.shore;
  const white=0xfffaeb, steel=0x46525b, cable=0x342d29, bronze=0xba873d,
    oak=0xa26838, blue=0x19354c, red=0xb43e2a, glass=0x305562;
  const band=[0xf9b627,0x087450,0xc12834];

  // Light cables and spar stays include the outside face only.
  const line=(m,a,b,r=.037,c=cable,mat=M.matte)=>m.rod(a,b,r,r,c,mat,4);
  function circle(m,x,y,z,r,c,mat,n=12){
    const p=i=>[x+r*Math.cos(i*TAU/n),y+r*Math.sin(i*TAU/n),z];
    for(let i=0;i<n;i++)m.tri([x,y,z],p(i),p(i+1),c,mat);
  }

  // The sheer and flare increase toward the stem. Fair the deck to the
  // same stations as the rubbing strake, taffrail and boot stripe.
  const stations=[[-23.3,1.3,1.83],[-22,2.52,1.38],[-20,3.54,.87],[-17,4.14,.42],
    [-13,4.42,.09],[-9,4.49,0],[-4,4.5,0],[1,4.5,0],[6,4.48,0],
    [11,4.35,.15],[15,3.9,.45],[18,3.17,.79],[21,2.1,1.12],[23,1.11,1.52],[24.8,.08,1.94]];
  function topsides(m) {
    const offsets=[
      [-3.1,.09,.16,0,0x1d303c],[-1.42,.68,.67,.06,blue],[-.44,.81,.76,.14,blue],
      [.36,.86,.81,.28,0x1e3547],[.52,.88,.845,.35,red],[2.78,.958,.94,.691,white],
      [2.83,.994,.94,.69,bronze],[3,1,.95,.72,0x63442c],[3.07,.971,.95,.74,bronze],
      [4.34,1,1,1,white],[4.42,1.01,1,1,oak],[4.51,1.01,1,1,0x583625]
    ];
    const hull=(a,j,s)=>{
      const [x,w,lift]=a,[y,b,cut,u]=offsets[j];
      return [x*Math.max(cut,1-Math.max(0,Math.abs(x)-14)*.046),y+lift*u+lift*(1-u)*Math.max(0,Math.abs(x)-19)*.133,s*w*b];
    };
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      for(const s of both){
        for(let j=1;j<offsets.length;j++)m.quad(hull(a,j-1,s),hull(b,j-1,s),
          hull(b,j,s),hull(a,j,s),offsets[j][4],M.paint);
        const l=hull(a,11,s),r=hull(b,11,s);
        const n=Math.ceil((r[0]-l[0])/1.28);
        for(let j=0;j<n;j++){
          const [x,y,z]=l.map((v,k)=>v+(r[k]-v)*j/n);
          line(m,[x,y,z],[x,y+.91,z],.05,white,M.metal);
        }
        for(const y of [.46,.91])line(m,[l[0],l[1]+y,l[2]],[r[0],r[1]+y,r[2]],y>.5?.072:.031,y>.5?oak:white);
      }
      m.quad(hull(a,11,1),hull(b,11,1),hull(b,11,-1),hull(a,11,-1),0xc69b69,M.wood);
      if(i===1||i===stations.length-1){
        const c=i===1?a:b;
        for(let j=1;j<offsets.length;j++)m.quad(hull(c,j-1,1),hull(c,j,1),hull(c,j,-1),hull(c,j-1,-1),offsets[j][4],M.paint);
        line(m,hull(c,11,-1),hull(c,11,1),.072,oak);
      }
    }
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      for(let j=-7;j<=7;j++){
        const x=j*1.72;
        const z=4.499-Math.max(0,Math.abs(x)-5)*.021;
        circle(f,x,3.72,z,.27,bronze,M.metal);
        circle(f,x,3.72,z+.015,.202,j%3?blue:0xf7cb84,j%3?M.glass:M.light);
        if(j%2===0)circle(f,x,2.2,z-.073,.211,blue,M.glass);
      }
      const bow=f.at(18.5*s,4.25,3.07,s*.36);
      bow.box(0,.27,0,5.02,.812,.22,white,M.paint);
      relief(bow.at(0,.09,.117),"MERIDIANAS",.4,blue,M.paint,1.11);
      const hook=f.at(s*20.8,2.56,2.26,s*.47);
      circle(hook,0,.7,0,.37,steel,M.metal);
      line(hook,[-s*.17,-.37,.19],[0,.7,.12],.178,steel,M.metal);
      for(const h of both)line(hook,[-s*.17,-.37,.19],[h*.76,.15,.25],.13,steel,M.metal);
      for(const x of [-14,-4,7,13]){
        const w=Math.abs(x)>11?4.21:4.54;
        line(f,[x,5.46,w],[x,1.71,w+.14],.052);
        f.rod([x,1.4,w+.11],[x,2.37,w+.14],.24,.19,blue,M.paint,8,true);
      }
    }
  }

  function deck(m,q) {
    m.box(-3.65,5.48,0,21.49,2.53,5.48,white,M.paint);
    for(const s of both){
      const f=m.at(-3.65,0,2.75*s,s<0?Math.PI:0);
      for(let i=-6;i<=6;i++){
        face(f,1.59*i,5.81,.02,1.47,1.43,glass,51);
        face(f,1.59*i,6.17,.04,1.47,.069,white);
        if(i%4===0)line(f,[1.59*i,4.48,1.22],[1.59*i,6.92,1.15],.063,white);
      }
      f.box(0,6.61,.378,5.78,1.06,.15,white);
      relief(f.at(0,6.36,.459),"MERIDIANAS",.5,blue,M.paint,1.096);
      for(let j=-3;j<=3;j++)f.box(j*2.99,6.78,.96,.46,.115,.14,0xffcf78,M.light);
      for(let j=0;j<=4;j++)adult(f.at(q(-9.8,9.8),4.52,1,q(-.42,.42)),q(1.61,1.88),pick(q,coat));
    }
    m.box(-3.65,6.86,0,22.07,.28,7.88,oak,M.wood);
    m.box(-3.65,7,0,22.26,.084,7.99,white,M.paint);
    m.box(-9.55,7.93,0,6.28,1.98,4.77,0x854325,M.wood);
    for(const s of both){
      const a=m.at(-9.55,7.54,s*2.39,s<0?Math.PI:0);
      for(let j=-2;j<=2;j++)face(a,1.166*j,.64,.04,1.04,1.02,0x486571,51);
      for(let j=0;j<20;j++){
        const x=-14.52+1.14*j;
        line(m,[x,7,3.79*s],[x,8,3.79*s],.037,white);
      }
      for(const h of [7.54,8])line(m,[-14.52,h,3.79*s],[7.14,h,3.79*s],.048,h>7.6?oak:white);
    }
    m.box(-9.55,8.95,0,6.84,.22,5.34,white,M.paint);
    for(let i=0;i<5;i++){
      const x=-4.17+i*2.3,z=i%2?1.87:-1.85;
      line(m,[x,7,z],[x,7.88,z],.09,slate);
      m.rod([x,7.81,z],[x,7.94,z],.68,.67,white,M.paint,9,true);
      adult(m.at(x-.69,7,z+.58,.83),1.69,pick(q,coat));
    }
    // Pair of longboats on the after davits.
    for(const s of both){
      const skiff=m.at(-17.86,6.52,s*2.89);
      for(const dx of both)line(skiff,[1.43*dx,-1.62,0],[1.43*dx,.51,0],.094,white);
      skiff.turn([[-.57,.79,red,0,0,.4],[0,2.32,0xc64b2a,0,0,.346],
        [.26,2.32,white,0,0,.347],[.32,2.1,0xd18d56,0,0,.342]],12,M.paint,true,true);
    }
    flag(m.at(-21.09,5.84,0,Math.PI),6.31,4.31,band);
    m.box(13.45,5.09,0,5.86,.94,5.57,white,M.paint);
    for(const z of both){
      line(m,[16.35,5.1,z*2.55],[16.36,6.34,z*2.55],.15,steel);
      m.rod([16.35,6.25,z*2.55],[16.35,6.43,z*2.55],.26,.26,steel,M.metal,9,true);
    }
  }

  // Bilinear cut of a sail. Wind fills the belly and bends the foot,
  // while all four earing points remain fixed to the spars and sheets.
  function canvas(m,foot,clew,throat,peak,belly,sag=.34,n=10){
    const p=(u,v)=>{
      const billow=Math.sin(Math.PI*u)*(.32+.68*Math.sin(Math.PI*v))*(1-v*v);
      const pleat=.08*Math.sin(u*n*TAU)*(1-v);
      return foot.map((a,i)=>a*(1-u)*(1-v)+clew[i]*u*(1-v)+throat[i]*(1-u)*v+
        peak[i]*u*v+belly[i]*(billow+pleat)-(i===1?sag*Math.sin(u*Math.PI)*(1-v):0));
    };
    for(let i=0;i<n;i++)for(let j=0;j<6;j++){
      const u=i/n,b=(i+1)/n,v=j/6,t=(j+1)/6;
      const a=p(u,v),d=p(u,t);
      m.quad(a,p(b,v),p(b,t),d,tint(0xfff8de,(i%3===0?.955:.994)*(1-.035*Math.cos(i*.72))),M.fabric);
      if(!i||j===0||!(i%2))line(m,a,i&&j===0?p(b,v):d,i&&j?.016:.029,0xb6a382,M.fabric);
      if(i===n-1)line(m,p(b,v),p(b,t),.029,0xb6a382,M.fabric);
    }
    line(m,throat,peak,.041,oak);
  }

  function rig(m,x,deck,h,yard,span){
    const f=m.at(x,0,0),lower=h*.641;
    f.rod([0,deck,0],[0,lower,0],.321,.244,oak,M.wood,10,true);
    f.rod([.13,lower-1.6,0],[0,h,0],.21,.109,0x986937,M.wood,8,true);
    f.rod([0,h-.19,0],[0,h+.25,0],.172,.152,bronze,M.metal,7,true);
    f.turn([[lower-.31,.42,steel],[lower,1.39,oak],[lower+.12,1.38,white]],10,M.wood,false,true);
    for(const s of both){
      const base=[-1.68,deck,3.98*s],end=[.56,deck,3.98*s];
      const top=[0,lower+.76,.67*s];
      for(const a of [base,end,[-.59,deck,3.98*s]])line(f,a,top,.048);
      for(let j=1;j<=28;j++){
        const t=j/31;
        const at=a=>a.map((v,i)=>v+(top[i]-v)*t);
        line(f,at(base),at(end),.024,0x685039);
      }
      line(f,[-4.31,deck,3.53*s],[0,h-2.6,.15*s]);
      line(f,[.14,lower+.25,1.14*s],[0,h-.39,.14*s]);
      line(f,[.05,lower,0],[.15,lower,1.53*s],.076,white);
    }
    if(yard){
      // Stagger the five square sails on the foremast in depth and reef
      // the lower edge slightly to keep a gap above the next yard.
      const g=f.at(.48,0,0,1.01);
      for(let j=0;j<5;j++){
        const y=h-2.05-j*4.85,w=4.62+j*.72,l=w+.34;
        g.rod([-w-.78,y,0],[w+.78,y,0],.117,.117,oak,M.wood,7,true);
        canvas(g,[-l,y-4.07,0],[l,y-4.07,0],[-w,y,0],[w,y,0],[0,0,1.53],.39);
        for(const s of both){
          const tip=[s*(w+.76),y,0],u=[s*l,y-4.08,0];
          line(g,tip,[0,y+1.93,0]);
          line(g,tip,u,.043);
          line(g,tip,[s*(w+1.43),j===4?deck:y-4.83,0],.04);
        }
      }
    }else{
      const head=h-8.6,heel=deck+3.1;
      const throat=[-.32,head-4.29,0],peak=[-span,head,.29];
      const a=[-.36,heel,0],b=[-span-1.03,heel+.96,.31];
      line(f,a,b,.149,oak,M.wood);line(f,throat,peak,.121,oak,M.wood);
      line(f,[0,h-.44,0],peak,.044);line(f,peak,b,.04);
      canvas(f,b,a,peak,throat,[0,0,1.68],.24);
      canvas(f,[-span+.41,head+.46,.35],[-.38,head-3.68,0],[-.64,h-1.21,.19],[-.28,h-1.21,0],[0,0,.81],.084);
    }
  }

  function meridianas(world,anchor) {
    const m=world.move(anchor,t=>[.07*Math.sin(t*.218),0,.136*Math.cos(.26*t),.005*Math.sin(t*.28)],
      {length:8.99,beam:46.96,draft:2.25});
    topsides(m);
    deck(m,stream(world.seed+134));
    rig(m,-12.1,7.14,31.54,false,8.52);
    rig(m,1.65,7,36.57,false,11.31);
    rig(m,12.58,5.51,35.86,true);
    // Staysails and headsails rise to different points on the forestay.
    m.rod([19.08,5.41,0],[32.15,9.12,0],.26,.111,oak,M.wood,9,true);
    line(m,[32.15,9.12,0],[23.43,2.38,0],.079);
    for(let j=0;j<3;j++){
      const base=22.12+j*4.85,top=24.13+j*4.87;
      const a=[base,6.37+j*1.35,.03],b=[12.56,top,0];
      line(m,a,b,.052);
      canvas(m,[base-6.02,6.48+j*2.7,.1],a,b,[b[0]+.25,b[1]-.66,0],[0,0,1.06],.27,8);
    }
    line(m,[1.65,36.49,0],[-12.1,31.54,0],.05);
    line(m,[1.65,36.49,0],[12.58,35.86,0],.048);
    for(const s of both){
      line(m,[-12.1,31.12,0],[-22.13,6.15,2.66*s]);
      line(m,[1.65,35.36,0],[12.8,5.34,2.82*s]);
    }
    const colors=[0xf1ba34,0x195d9f,0xf26a40,white,0x29867d,0xc32529];
    for(let j=0;j<22;j++){
      const a=j/23,x=31.64-18.9*a,y=9.18+24.5*a;
      m.tri([x,y,.17],[x-.58,y+.74,.17],[x+1.02,y+.61,.36],colors[j%6],M.flag);
    }
    flag(m.at(1.65,35.57,0,Math.PI),2.71,3.83,band);
    return m;
  }

  function storehouse(m,q,w,levels,color,whitewash) {
    // The short end faces the river. Exposed studs, braces, infill,
    // a projecting hoist and pairs of loading doors distinguish each loft.
    const half=w*.5,h=levels*3.68+.46,oak=0x5b382e,wall=whitewash?stucco:brick;
    m.box(0,h/2-.17,-7,w,h+.34,14,color,wall);
    const roof=tint(0xa5432e,q(.79,1.21));
    for(const z of [0,-14])m.tri([-half,h,z],[half,h,z],[0,h+6.46,z],color,wall);
    for(const s of both){
      m.quad([s*(half+.52),h-.18,.48],[s*(half+.52),h-.18,-14.5],
        [0,h+6.72,-14.5],[0,h+6.72,.48],roof,tile);
      line(m,[0,h+6.7,.48],[s*(half+.62),h-.27,.48],.186,whitewash?oak:white);
      for(let j=0;j<levels;j++)for(let i=0;i<4;i++){
        const d=m.at(s*half,j*3.68+2.18,-i*3.14-2.37,Math.PI*.5*s);
        windowBay(d,0,0,.03,1.21,1.9,white,glass,false);
      }
    }
    const bays=4,step=w/bays;
    for(let i=0;i<=bays;i++){
      const x=step*i-half,top=h+6.4*(1-Math.abs(x)/half);
      ledge(m,x,top/2,.016,.276,top,.18,oak,M.wood);
      if(i===bays)break;
      for(let j=0;j<levels;j++){
        const cx=x+.5*step,y=j*3.68;
        windowBay(m,cx,y+2.24,.037,1.31,1.74,white,glass);
        if(whitewash)for(const d of both)line(m,[cx+d*step*.46,y+.28,.08],
          [cx+d*.86,y+1.23,.08],.116,oak);
      }
    }
    for(let j=0;j<=levels;j++)ledge(m,0,j*3.68+.35,.04,w+.27,.31,.227,oak,M.wood);
    for(const y of [2.78,4.91])ledge(m,0,h+y,.02,(6.46-y)*w/6.46,.21,.157,oak,M.wood);
    for(const s of both){
      line(m,[s*half,h+.42,.103],[0,h+6.2,.103],.114,oak);
      line(m,[s*half*.58,h+.46,.116],[s*half*.429,h+2.71,.116],.123,oak);
      ledge(m,s*.907,h+1.48,.133,1.74,2.1,.09,0x683728,M.wood);
      line(m,[s*.093,h+.55,.251],[s*1.65,h+2.36,.251],.088,0xc79962);
    }
    ledge(m,0,h+3.28,.151,.22,.3,1.95,oak,M.wood);
    line(m,[0,h+4.18,.18],[0,h+3.41,1.99],.081);
    line(m,[0,h+3.21,1.86],[0,h+.64,1.86]);
    arch(m,0,0,.246,2.07,3.54,white,0x482f28,.22);
    m.box(-half*.59,h+3.09,-11.91,1.01,4.03,1.12,0x8d3c28,brick);
    m.box(-half*.59,h+5.23,-11.91,1.28,.39,1.39,steel,ashlar);
  }

  function gangway(m,x){
    const l=10.6;
    for(let i=0;i<26;i++){
      const t=i/25,a=x+t*l-5.3,y=low+t*3.31,z=-9.34+t*5.8;
      m.at(a,y,z,-.501).box(0,0,0,.52,.159,1.82,i%2?oak:0xbc8550,M.wood);
      if(!(i%5))for(const s of both)line(m,[a,y,z+s*.881],[a,y+1,z+s*.881],.063,white);
    }
    for(const s of both)for(const y of [0,1])line(m,[x-l/2,low+y,-9.34+s*.881],
      [x+l/2,4.65+y,-3.54+s*.881],y?.067:.146,y?oak:white);
  }

  function quay(m,q){
    const plaster=[0xe9dcba,0xb65b39,0xf2cc87,0xa84c34,0xd1b795,0xe68c54,0xb3573f];
    for(let i=0;i<7;i++){
      const x=i*14.64-43.9;
      storehouse(m.at(x,high,-42.47-q(.28,3.63)),q,q(12.8,14.4),i%3===0?2:3,plaster[i],i%3!==1);
    }
    for(let i=-5;i<=5;i++){
      const x=i*7.7;
      m.rod([x,-1.34,-8.71],[x,1.82,-8.71],.342,.3,steel,M.metal,9,true);
      m.rod([x,1.74,-8.71],[x,1.881,-8.71],.436,.421,0xeda626,M.paint,10,true);
      if(i%2!==0)light(m.at(x,low,-11.71),5.18,1.32);
    }
    for(const s of both){
      gangway(m,s*11.41);
      line(m,[s*18,5.87,-2.61],[s*30.8,1.74,-8.71],.076,0x6a4830);
      seat(m.at(s*28,low,-10.07));
      for(let j=0;j<3;j++)adult(m.at(s*(24.75+j*1.04),low,-10.65,q(-1.5,1.5)),1.76,pick(q,coat));
    }
  }

  function ironBridge(m,q){
    // A rotating span on a central capstan above a narrow side basin.
    // The entrance and both stone piers stay clear of the race channel.
    for(const s of both){
      const a=m.at(s*16.5,0,0);
      a.box(0,.15,-4,14,4.41,28,0x98887b,ashlar);
      a.box(0,2.32,-4,14.3,.28,28.22,0xddcbb0,ashlar);
      for(let i=0;i<=5;i++)a.box(i*2.52-6.3,1.15,10.06,.37,2.24,.26,0x786355,ashlar);
      light(a.at(4*s,2.32,4),5.34);
      seat(a.at(s,2.48,7.19));
      storehouse(a.at(0,2.41,-3.16),q,12.67,s===1?2:3,s===1?0xeed4a7:0xcc743f,s===1);
    }
    m.turn([[-2,1.88,steel],[1.6,1.73,0x62584f],[1.79,1.64,steel],[2.12,1.21,slate]],14,M.metal,false,true);
    for(let i=0;i<53;i++)m.box((i-26)*.388,2.29,0,.362,.28,4.14,tint(oak,q(.86,1.26)),M.wood);
    for(const s of both){
      const z=1.94*s;
      m.box(0,2.12,z,20.78,.44,.28,steel,M.metal);
      m.box(0,3.53,z,20.39,.12,.17,0x2d3f41,M.metal);
      for(let i=-9;i<=9;i++)line(m,[i,2.42,z],[i,3.51,z],.05,steel);
      m.rod([0,2.24,z],[0,9.95,z],.244,.169,steel,M.metal,8,true);
      for(const d of both){
        let prev=[0,9.63,z];
        for(let i=1;i<=16;i++){
          const t=i/16,next=[9.64*d*t,9.63-7.22*t-.52*Math.sin(t*Math.PI),z];
          line(m,prev,next,.093,steel,M.metal);
          m.rod([next[0],next[1]-.116,z],[next[0],next[1]+.116,z],.137,.14,bronze,M.metal,5,true);
          prev=next;
        }
        line(m,[0,7.82,z],[d*5,2.37,z],.104,steel);
      }
      m.rod([0,9.83,z],[0,10.16,z],.25,.25,0xffdb94,M.light,6,true);
    }
    line(m,[0,9.7,-2.43],[0,9.7,2.43],.2,steel);
    for(let i=0;i<5;i++)adult(m.at(q(-8,8),2.43,q(-1.4,1.4),q(-1.5,1.5)),q(1.6,1.91),pick(q,coat));
  }

  const freight=[0xb44832,0xc08629,0x366381,0x39716c,0x9a4034,0xd3c099];
  function container(m,c,detail){
    m.box(0,1.31,0,11.86,2.52,2.45,c,M.paint);
    if(!detail)return;
    for(let i=0;i<20;i++)face(m,-5.51+i*.58,1.31,1.239,.156,2.44,tint(c,.73),M.metal);
    for(const s of both){
      m.box(5.96*s,1.31,0,.063,2.37,2.33,tint(c,.71),M.paint);
      for(const d of both)m.box(6.02*s,1.31,d*.49,.077,2.27,.086,steel,M.metal);
    }
    face(m,-3.83,1.77,1.26,2.1,.64,white);
  }

  function loader(m,color,size=1) {
    // Lattice jib with base pivot, A-frame, suspended counterweight
    // and a reeved pair of cables leading down to a spreader.
    for(const s of both)for(const d of both){
      const x=4.5*s,z=d*3.51;
      m.rod([x,0,z],[x*.45,11,z*.52],.599,.54,color,M.paint,6,true);
      m.box(x,.446,z,3.39,.94,1.32,steel,M.metal);
      line(m,[x,1,z],[-x*.52,9,z*.495],.132,steel);
    }
    m.turn([[10.6,3.66,steel],[11.3,3.77,steel],[11.5,2.86,color],[12.17,2.67,color]],12,M.metal,false,true);
    m.box(0,12.41,0,11.4,.74,6.08,color,M.paint);
    m.box(-4.46,14.5,0,3.51,4.2,5.46,steel,M.metal);
    m.box(3.84,14.54,2.81,3.15,3.68,2.42,color,M.paint);
    for(let j=0;j<3;j++)face(m,2.91+j*.956,15.2,4.037,.813,1.6,glass,51);
    m.box(3.84,16.45,2.81,3.46,.17,2.74,white,M.paint);
    const reach=24*size,top=14.1+19*size;
    const at=(i,d,a=0)=>[3+reach*i/12-a*1.22,13.4+(top-13.4)*i/12+a*2.15,d*(1.55-i*.069)];
    for(const d of both){
      line(m,[-4.8,13.8,d*2.22],[.42,26.6,d*1.62],.414,color);
      line(m,[4.27,12.51,d*2.04],[.42,26.6,d*1.62],.34,color);
      line(m,[.42,26.6,d*1.62],at(11,d,1),.072);
      line(m,[.42,26.6,d*1.62],at(6,d,1),.063);
      for(let j=0;j<12;j++){
        for(const a of [0,1])line(m,at(j,d,a),at(j+1,d,a),.185,color,M.paint);
        line(m,at(j,d,j%2),at(j+1,d,1-j%2),.129,color,M.paint);
        line(m,at(j,d),at(j,-d,1),.088,color);
      }
      line(m,at(12,d),at(12,d,1),.18,color);
      line(m,at(12,d),[reach+3,10,d*.73],.067);
    }
    line(m,[.42,26.6,-1.62],[.42,26.6,1.62],.3,steel);
    m.rod([.42,26.43,0],[.42,27.56,0],.17,.179,0xff4332,M.light,6);
    m.box(reach+3,9.78,0,8.9,.45,1.91,steel,M.metal);
    container(m.at(reach+3,6.93,0),0xa14d31,true);
  }

  function yard(m,q) {
    m.box(0,.29,-8,101,4.75,35,0x827264,ashlar);
    m.box(0,2.63,-8,101.4,.47,35.42,0xd1b793,ashlar);
    for(let j=-10;j<=10;j++){
      m.box(j*4.86,1.1,9.72,.87,3.77,.41,steel,M.metal);
      m.box(j*4.86,2.25,9.97,.94,.46,.115,j%3?0xffb025:white,M.paint);
    }
    for(let j=-3;j<=3;j++)for(let d=0;d<3;d++){
      const n=Math.floor(q(1.7,4.9));
      for(let h=0;h<n;h++)container(m.at(j*12.11,2.9+h*2.591,-5.21-d*2.61),pick(q,freight),!d);
    }
    loader(m.at(-32,2.91,1.84,.249),0xf79616,.82);
    loader(m.at(4,2.91,1.84,.193),0x357990,1.16);
    for(let i=-1;i<=1;i++)light(m.at(i*33,2.88,-19.67),18.6,4.41);
  }

  function ferry(world,port,q) {
    const m=world.move(port,t=>[15.2*Math.sin(.124*t),0,.23*Math.cos(.17*t),.013*Math.sin(.13*t)],
      {length:10.3,beam:34.1,draft:1.55});
    const gondola=(y,x,z,c)=>[[x,y,z,c],[x,y,-z,c],[-x,y,-z,c],[-x,y,z,c]];
    m.skin([gondola(-2.41,12.7,3.84,blue),gondola(.45,15.66,4.85,blue),
      gondola(.6,15.81,4.96,red),gondola(2.62,17.35,5.2,red)],M.paint,false);
    m.box(0,2.71,0,34.96,.28,10.58,0x7d8b8b);
    const h=7.21;
    for(const s of both){
      const f=m.at(0,0,s*4.88,s<0?Math.PI:0);
      f.box(0,3.42,0,32.88,1.16,.38,red,M.paint);
      f.box(0,4,.09,32.92,.17,.48,white,M.paint);
      for(let j=-3;j<=3;j++){
        f.box(j*4.46,5.23,0,.31,4.47,.31,white,M.paint);
        line(f,[j*4.46,1.55,.65],[j*4.46,3.51,.59],.244,steel);
        if(Math.abs(j)<3)car(f.at(j*5.16,2.84,-2.61,TAU/4),pick(q,paints));
      }
      m.box(17.37*s,3.2,0,.32,1.12,9.94,bronze);
    }
    m.box(0,h,0,28.61,.425,10.71,white,M.paint);
    m.box(0,h+1.5,0,21.35,3.05,6.82,white,M.paint);
    m.box(-4,h+4.21,0,7.44,2.54,9.24,white,M.paint);
    m.box(-4,h+5.68,0,7.83,.24,9.54,red,M.paint);
    for(const s of both){
      const f=m.at(0,h,s*3.43,s<0?Math.PI:0);
      for(let j=-7;j<=7;j++)face(f,j*1.37,1.91,.068,1.179,1.45,glass,51);
      for(let j=-2;j<=2;j++)face(f,-4*s+j*1.37,4.34,1.226,1.21,1.52,glass,51);
      for(let j=-11;j<=11;j++)line(f,[1.22*j,0,1.81],[1.22*j,1.21,1.81],.051,white);
      line(f,[-13.55,1.17,1.81],[13.55,1.17,1.81],.069,white);
      for(let i=0;i<4;i++)adult(f.at(q(-12.2,12.2),.18,q(.49,1.31)),q(1.58,1.93),pick(q,coat));
    }
    flag(m.at(-4,h+5.78,0),5.87,3.14,band);
    m.turn([[h+3,1.21,red,6],[h+5.53,1.1,red,6],[h+6.29,1,steel,6]],12,M.paint,false,true);
    for(const s of both)line(m,[-7.23,h+5.8,s*4.2],[-7.23,h+7.82,s*4.23],.078,steel);
  }

  function beacon(m){
    m.turn([[-2,5.61,steel],[2.5,5.16,steel],[3,4.81,white],[4.32,3.72,white],
      [4.32,2.79,white],[8.49,2.61,white],[8.51,2.61,red],[13.08,2.27,red],
      [13.1,2.27,white],[17.71,2.08,white],[17.73,2.08,red],[22.33,1.94,red],
      [22.35,1.94,white],[26.36,1.79,white],[26.41,1.79,steel],
      [26.91,2.64,steel],[27.36,2.64,steel],[27.41,1.34,white],
      [28.67,1.34,white],[28.69,1.34,0xffc33e],[30.98,1.34,0xffc33e],
      [31.16,1.65,steel],[31.49,1.65,steel],[32.5,.23,steel]],20,M.paint,false,true);
    for(let i=0;i<12;i++){
      const f=m.at(0,0,0,i*TAU/12);
      line(f,[0,27.29,2.55],[0,28.61,2.55],.073,white);
      line(f,[0,27.4,1.32],[0,31.12,1.32],.112,steel);
      line(f,[0,28.61,2.55],[1.275,28.61,2.208],.084,white);
      f.box(0,29.79,1.254,.484,1.82,.12,0xffd989,M.light);
    }
    for(let j=0;j<5;j++){
      const f=m.at(0,0,0,j*.57-.88);
      windowBay(f,0,6.82+j*4.54,2.736-j*.229,.521,1.21,steel,glass);
    }
    flag(m.at(0,32.21,0),4.47,3.73,band);
  }

  function towers(m,q){
    // The pair of folded façades change direction halfway up. One
    // exposes a glazed curtain, the other staggered slots in red clinker.
    const clinker=0xae5039,frame=0x51616a;
    m.box(0,4.2,-2,67,9.12,26,clinker,brick);
    for(let i=-6;i<=6;i++){
      const x=i*4.86;
      windowBay(m,x,2.1,11.06,4.16,4.43,frame,glass);
      windowBay(m,x,6.53,11.06,4.16,3.54,frame,0x356478);
      line(m,[x-2.27,.1,11.25],[x+2.25,8.52,11.25],.14,frame);
    }
    for(const s of both){
      const a=m.at(18.9*s,8.72,-1.8,s<0?-.127:.253);
      const base=s<0?8.7:12.1,step=s<0?2.99:3.26;
      const edge=j=>s<0?base+.536*Math.abs(j-9):-base-.771*(9-Math.abs(j-9));
      const width=j=>Math.abs(edge(j)+s*13.4);
      const point=(j,u,z)=>[s*13.4*(1-u)+u*edge(j),step*j,z];
      for(let j=0;j<18;j++){
        for(const z of [-10.2,10.2]){
          const wall=s>0?clinker:0x366280;
          a.quad(point(j,0,z),point(j,1,z),point(j+1,1,z),point(j+1,0,z),wall,s>0?brick:51);
          const front=z*1.005,middle=j+.56;
          if(s<0){
            for(let i=0;i<10;i++){
              const u=i/10;
              line(a,point(j,u,front),point(j+1,u,front),.058,frame);
            }
            line(a,point(j,0,front),point(j,1,front),.194,frame);
            for(const f of [.024,.957])a.quad(point(j,f,front),point(j,f+.036,front),
              point(j+1,f+.036,front),point(j+1,f,front),clinker,brick);
          }else{
            const count=j%3===0?3:5;
            for(let i=0;i<count;i++){
              const x=point(middle,(i+.55)/count,front);
              face(a,...x,width(j)/count*q(.53,.89),1.71,pick(q,[glass,0x406575,0x355f6a]),51);
            }
          }
        }
        for(const u of [0,1]){
          a.quad(point(j,u,-10.2),point(j,u,10.2),point(j+1,u,10.2),point(j+1,u,-10.2),
            u?0x2d4d62:clinker,u?51:brick);
          line(a,point(j,u,-10.2),point(j,u,10.2),.151,frame);
          if(u)for(let l=-4;l<=4;l++)line(a,point(j,1,l*2.39),point(j+1,1,l*2.39),.104,frame);
        }
      }
      a.quad(point(18,0,-10.2),point(18,1,-10.2),point(18,1,10.2),point(18,0,10.2),frame);
      a.box(3,18*step+.77,0,10.6,1.52,11.6,slate);
      for(const u of [0,1]){
        line(a,point(18,u,10.2),point(18,u,-10.2),.183,steel);
        for(const z of [-10,10]){
          const [x,y]=point(18,u,z);
          line(a,[x,y,z],[x,y+1,z],.081,steel);
          a.rod([x,y+.92,z],[x,y+1.23,z],.161,.161,0xff3f18,M.light,6);
        }
      }
    }
  }

  function farmstead(world,m,q){
    const tar=0x5c3626,reed=0xba873d,paint=0x3e6682;
    for(let i=0;i<3;i++){
      const a=m.at(17.5*(i-1),0,-5.7-Math.abs(i-1)*3.1,.42*(1-i));
      const c=[0x92573e,0x743c2e,0x996c49][i],w=i===1?8.46:6.16,h=i===1?4.63:3.58;
      a.box(0,.27,0,2*w+1.01,1.56,8.52,0x887567,ashlar);
      a.box(0,h/2+.63,0,2*w,h,8.1,c,M.wood);
      for(let j=0;j<13;j++)ledge(a,0,.81+h*j/13,4.062,2*w,.042,.049,tar);
      for(const s of both){
        const x=s*w;
        const g=a.at(x,0,0,s*TAU/4);
        g.tri([-4.04,h+.52,0],[4.04,h+.52,0],[0,h+5.23,0],c,M.wood);
        for(let l=-3;l<=3;l++){
          const top=h+5.14-Math.abs(l)*1.01;
          ledge(g,.92*l,(top+.68)*.5,.02,.079,top-.68,.07,tar);
        }
        windowBay(g,0,h+2.35,.17,1.22,1.69,white,glass);
        for(const z of both)line(g,[z*4.79,h+.22,.47],[-z*.88,h+6.36,.47],.121,white,M.paint);
        for(let j=0;j<6;j++){
          const low=j/6,top=low+1/6;
          const p=(u,d)=>[d*(w+.7),h+.15+5.19*u,s*4.88*(1-u)];
          a.quad(p(low,-1),p(low,1),p(top,1),p(top,-1),tint(reed,.79+.041*j),M.wood);
        }
        for(let j=0;j<(i===1?3:2);j++){
          const pane=s*(2.27+j*2.35);
          ledge(a,pane,2.77,4.12,2.07,1.94,.09,paint,M.wood);
          windowBay(a,pane,2.74,4.24,1.33,1.48,white,glass);
        }
        line(a,[-w-.65,h+.24,4.82*s],[w+.65,h+.24,4.82*s],.226,tar,M.wood);
      }
      a.box(0,h+5.27,0,2*w+1.65,.311,.51,tar,M.wood);
      ledge(a,0,2.29,4.17,1.89,2.83,.21,paint,M.wood);
      line(a,[-.76,1.1,4.47],[.76,3.54,4.47],.086,white,M.paint);
      for(let j=0;j<5;j++)a.box(0,.964-j*.216,4.52+j*.315,2.41,.231,.34,0x93806a,ashlar);
      a.box(2.16,h+4.38,.88,1.55,4.32,1.24,0x94472f,brick);
      a.box(2.16,h+6.42,.88,1.94,.381,1.73,slate);
    }

    // Drying nets hung in folds between wooden posts. Each crossing
    // follows the sag of the upper cord and the pull of the sinkers.
    const rail=spot(world,.312,54.46,.022,-world.outside).at(0,low,0);
    for(let j=0;j<=4;j++){
      const x=-9.2+4.6*j;
      rail.rod([x,-.39,0],[x,4.82,.29],.172,.092,oak,M.wood,7,true);
      if(j===4)break;
      const p=(u,v)=>[x+4.6*u,.48+3.89*v-(.27+.54*v)*Math.sin(u*Math.PI),
        .56*v-.34*Math.sin(Math.PI*(u+j))+.13*Math.cos(TAU*v)];
      for(let a=0;a<8;a++)for(let b=0;b<8;b++){
        const u=a/8,v=b/8,t=u+1/8,w=v+1/8;
        const left=p(u,v),right=p(t,w);
        line(rail,left,right,.018,0x38362b);
        line(rail,p(u,w),p(t,v),.018,0x433524);
        if(!b||b===7){
          const h=b===7?1:0,c=p(u+.0625,h);
          line(rail,p(u,h),p(t,h),.055,tar);
          if(!(a%2))rail.rod(c,[c[0]+.157,c[1]+.067,c[2]],.123,.133,b?0xe58142:steel,M.paint,6,true);
        }
      }
    }
    adult(rail.at(-8.56,-.012,1.21,.841),1.73,0x416585);
    adult(rail.at(-7.59,-.012,1.36,-.77),1.82,0xdb862b);

    const boat=m.at(6,.83,4.14,.11);
    for(const s of both)boat.box(s*2.56,-.57,0,.718,1.1,3.71,oak,M.wood);
    boat.turn([[-.43,4.61,tar,0,0,.24],[.14,6,0x753a22,0,0,.22],[.84,7.44,tar,0,0,.227],
      [1.01,7.53,white,0,0,.231],[1.14,7.54,paint,0,0,.231]],16,M.wood,false,true);
    for(let j=-2;j<=2;j++)boat.box(j*1.94,1.19,0,.51,.17,3.08-.21*j*j,oak,M.wood);
    line(boat,[1.76,1.1,0],[1.76,17.81,0],.148,tar,M.wood);
    line(boat,[1.71,15.46,0],[-6.33,12.48,0],.104,tar,M.wood);
    canvas(boat,[-5.74,2.89,0],[1.46,2.16,0],[-6.22,12.45,0],[1.46,15.33,0],[0,0,.72]);
    canvas(boat,[1.98,2.44,0],[7,2.11,0],[1.98,14.61,0],[2.25,14.09,0],[0,0,.56]);
    flag(boat.at(1.76,16.3,0),2.15,3.72,[red,white,red]);
    for(let j=0;j<8;j++)adult(m.at(q(-17,-2),0,q(.82,3.25),q(-2,2)),q(1.52,1.87),pick(q,coat));
  }

  function anchorMark(m) {
    // The flukes taper into two forged arms beneath a brass stock.
    const tip=i=>[4*Math.sin(i),4.56-3.48*Math.cos(i),0];
    for(let i=0;i<20;i++)line(m,tip(i*.14-1.4),tip(i*.14-1.26),.391,steel,M.metal);
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:Math.PI);
      const u=[2.5,3.54,.12],v=[4.72,3.14,.12],w=[4.22,5.28,.12];
      for(const z of both)f.tri([u[0],u[1],u[2]*z],[v[0],v[1],v[2]*z],[w[0],w[1],w[2]*z],steel,M.metal);
      line(m,[0,6.52,s*.38],[s*3.15,6.52,s*.38],.23,bronze,M.metal);
      m.rod([s*2.88,6.52,.4*s],[s*3.37,6.52,.4*s],.46,.41,bronze,M.metal,9,true);
    }
    m.rod([0,.31,0],[0,8.12,0],.54,.38,steel,M.metal,9,true);
    for(let i=0;i<16;i++){
      const p=a=>[1.14*Math.sin(a),8.83+1.14*Math.cos(a),0];
      line(m,p(i*TAU/16),p((i+1)*TAU/16),.226,bronze,M.metal);
    }
    for(const y of [2.26,2.64,3.02,6.43,7.44])
      m.rod([0,y,0],[0,y+.21,0],.55,.55,white,M.paint,10,true);
  }

  function sailMark(m){
    m.turn([[.17,3.61,red,0,0,.26],[1.13,5.37,red,0,0,.251],
      [1.32,5.46,blue,0,0,.25],[2.25,5.87,white,0,0,.24]],12,M.paint,false,true);
    for(let i=-1;i<=1;i++){
      const x=2.78*i,h=i===-1?7.46:i?9.13:10.23;
      line(m,[x,2.23,0],[x,h,0],.145,bronze);
      for(let j=0;j<2;j++){
        const top=h-.47-j*(h-2.7)/2,y=top-(h-3.54)/2;
        line(m,[x-1.262,top,0],[x+1.262,top,0],.11,oak);
        canvas(m,[x-1.26,y,.12],[x+1.26,y,.12],[x-1,top,0],[x+1,top,0],[0,0,.56],.145,4);
      }
    }
    line(m,[5.42,2.26,0],[6.79,3.48,0],.12,oak);
    canvas(m,[4.31,2.9,0],[6.72,3.45,0],[3.17,8.4,0],[3.49,8.14,0],[0,0,.41],.07,5);
    for(let i=-3;i<=3;i++)circle(m,i*1.12,1.81,1.42,.197,blue,M.paint,9);
  }

  cities.klaipeda=world=>{
    const q=stream(world.seed+912);
    const ship=spot(world,.119,65.41,-.073),swing=spot(world,.472,69),
      freight=spot(world,.6,68),boat=spot(world,.799,65),tower=spot(world,.957,62);
    const pair=spot(world,.218,98,-.19),harbor=spot(world,.393,63);
    const farm=spot(world,.312,91,.02,-world.outside);
    // Straighten only the occupied quay segments. For every radial ray,
    // find its intersection with the actual berth, then ease the ends
    // back to the original bank so the promenade stays continuous.
    const docks=[[ship,42,8.67],[swing,29,16.05],[freight,54,10.07],[boat,47,14],[tower,11,1.26],
      [harbor,26,8.4]];
    for(const [m,w] of docks)world.occupy(m,w+5,1);
    riverside(world,{
      plant:(world,points,side)=>{
        if(side<0)return;
        for(let i=0;i<points.length;i++){
          const at=points[i],[X,,Z]=at(0,0),[a,,b]=at(1,0);
          for(const [m,w,d] of docks){
            const z=(X-m.x)*m.s+(Z-m.z)*m.c;
            const rate=(a-X)*m.s+(b-Z)*m.c;
            if(Math.abs(z)>42||rate>-.63)continue;
            const delta=(z+d)/-rate;
            if(delta<=0)continue;
            const [u,,v]=at(delta,0);
            const x=Math.abs((u-m.x)*m.c-(v-m.z)*m.s);
            const t=Math.max(0,Math.min(1,(w+28-x)/23));
            if(!t)continue;
            const retreat=delta*t*t*(3-2*t);
            points[i]=(off,y)=>at(off+retreat,y);
            break;
          }
        }
      },
      bridge:(x,z)=>Math.hypot(x-farm.x,z-farm.z)<47||docks.some(([m,w])=>Math.hypot(m.x-x,m.z-z)<w+12),
    });
    const first=ship.batch.count,moving=world.parts.length;
    meridianas(world,ship);
    SeaRace.scenicView?.landmark(world,ship,first,moving);
    if(world.viewpoint){
      // Keep the bowsprit and the town sign in shot through the orbit.
      const v=world.viewpoint;
      v.distance=83;
      v.x+=16*ship.c;
      v.z-=16*ship.s;
      v.height*=1.18;
      v.width=71;
    }
    quay(ship,q);
    relief(ship.at(33.1,low+.132,-8.92),"KLAIPĖDA",2.57,white,M.light,.849);
    ironBridge(swing,q);
    yard(freight,q);
    ferry(world,boat,q);
    beacon(tower);
    world.occupy(pair,38,1);
    towers(pair.at(0,high,0),q);
    world.occupy(farm,30,1);
    farmstead(world,farm.at(0,high,0),q);
    for(let i=-2;i<=2;i++){
      const x=i*7;
      moor(world,harbor.at(x,0,1,.25),q,pick(q,freight),blue,i%2===0);
      const finger=harbor.at(x-2.67,0,-3.49);
      finger.box(0,.61,0,1.31,.38,12.41,oak,M.wood);
      for(const z of [-4.47,-1.1,2.24,5.63]){
        finger.rod([0,-1.54,z],[0,1.1,z],.144,.13,steel,M.metal,6,true);
        finger.rod([0,1.04,z],[0,1.23,z],.152,.142,white,M.light,6,true);
      }
    }
    for(let i=0;i<6;i++)world.occupy(ship.at(-40+i*16.1,0,-48.12),12.8,1);
    neighborhoods(world,{blocks:.492,tall:(m,i,q)=>{
      if(i>=48&&i<=72&&i%5===0){
        loader(m.at(0,high,0,q(.37,1.18)),i%2?0xa63727:0x466775,q(.9,1.418));
        return true;
      }
    }});
    for(const t of [.223,.691,.888])landing(world,spot(world,t,49.12),q,2);
  };

  Object.assign(k.shore,{meridianas,anchorMark,sailMark,beacon});
})();
