(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,forms:{orb,ring}}=k;
  const {atlas,ashlar,rubble,tile,stucco,turf,brick,face,ledge,arch,adult,crown,sprays,relief,both}=k.shore;
  const {sin,cos,PI}=Math;
  const ivory=0xffefca,grain=0xd6ac77,umber=0x663821,oak=0x965730,coal=0x26222a;
  const red=0xec361a,oxblood=0x872316,lapis=0x163b66,sea=0x24adbb,bronze=0xad6227,gold=0xfbbc47;

  // Cove rock is built up as a set of uneven beds. Cracks wander between
  // strata but the sandstone and the darker seams dip in the same direction.
  function outcrop(m,q,r,d,h,c,slope=0){
    const n=h<4?7:10,phase=q(0,TAU);
    const plan=Array.from({length:n},(_,i)=>{
      const a=phase+TAU*(i+q(-.16,.16))/n;
      return [cos(a)*r,sin(a)*d,q(.72,1),q(.73,1.13)];
    });
    const row=(y,f,col)=>plan.map(([x,z,a,g])=>[
      x*a*f+Math.max(y,0)*slope,y*h+h*.075*sin(x*.5+.35*z)+q(-.094,.088),
      z*a*f,tint(col,g)]);
    const layers=[row(-.38,.96,tint(c,.49)),row(.18,1,c)];
    for(const t of [.33,.71]){
      layers.push(row(t-.041,.87,tint(c,.81)),row(t,.965,tint(c,1.21)),row(t+.13,.91,c));
    }
    const last=row(.98,.57,tint(c,1.1));
    m.skin([...layers,last],M.rock,false);
    m.cap(last,[slope,h*1.013,0,tint(c,1.19)],M.rock);
  }

  // The headland has a broad, level centre for the buildings. Erosion
  // scallops the waterline in a succession of notches and rock fingers.
  function headland(m,q,world,r,d,h,creek=false){
    const n=r>17?47:23,phase=q(0,TAU),stone=creek?0xb9855f:0x736d67;
    const top=creek?0xe4c28a:0x7d8138;
    const points=Array.from({length:n},(_,j)=>{
      const a=TAU*(j+q(-.15,.15))/n,cut=.885+.064*sin(a*3+phase)+.026*cos(a*8)+q(-.024,.016);
      return [r*cos(a),d*sin(a),cut,q(.84,1.12)];
    });
    const row=(w,y,c,flat=0)=>points.map(([x,z,cut,g])=>{
      const a=w*(cut+flat*(.851-cut))*(1-(creek?.034:.127)*(.5+.5*cos(.45*x+.25*z+phase)));
      return [x*a,y+h*(1-flat)*(.071*sin(z)+.047*cos(x)),z*a,tint(c,g)];
    });
    const shore=row(1,.012,tint(stone,.68)),lip=row(.984,h*.82,stone,.62);
    m.skin([row(.964,-3.71,tint(stone,.5)),shore,row(.955,h*.23,stone),
      row(.972,h*.35,tint(stone,1.24)),row(.933,h*.67,tint(stone,.75)),lip],M.rock,false);
    const platform=row(.957,h,top,1);
    m.skin([lip,platform],creek?M.sand:turf);
    m.cap(platform,[0,h,0,top],creek?M.sand:turf);
    for(let i=0;i<n;i+=3){
      const [x,,z]=shore[i];
      if(creek&&r<17&&z>5&&Math.abs(x)<4.618)continue;
      world.circle(m.at(x*.86,0,z*.86),d*.182);
      const c=tint(stone,q(.83,1.09)),a=q(.61,1.38);
      m.at(x*.92,-.31,z*.92,q(-2,2)).turn([[-1,a,tint(c,.55)],[a*.62,a,c],
        [a*1.34,.66*a,tint(c,1.08),.24,0,.7]],6,M.rock,false);
    }
    return m.at(0,h,0);
  }

  // Crete • the north portico, timber lacing and painted beam ends.
  function cypress(m,q,h){
    const c=tint(0x38582b,q(.77,1.15));
    m.rod([0,-.58,0],[.15,h*.66,0],h*.024,h*.01,umber,M.wood,5);
    const form=[[.11,.03],[.22,.075],[.35,.105],[.62,.092],[.82,.063],[1,.007]];
    m.turn(form.map(([t,r])=>[t*h,r*h,tint(c,.75+t*.47),.36*t,.18*sin(5*t)]),8,50);
    for(let j=0;j<5;j++){
      const a=TAU*j/5;
      crown(m,q,.09+.041*h*sin(a),h*q(.33,.64),.04*h*cos(a),h*.055,h*.211,c,5);
    }
  }

  function olive(m,q,h){
    const wood=0x655441;
    m.turn([[-.5,h*.1,wood],[h*.22,h*.072,wood,-.21],[h*.42,h*.051,wood,.18]],6,M.wood,false);
    for(let j=0;j<5;j++){
      const a=j*2.39,x=h*.27*cos(a),z=h*.27*sin(a),y=h*q(.52,.78);
      const c=tint(0x849044,q(.76,1.18));
      m.rod([.13,h*.36,0],[x,y,z],h*.046,h*.018,wood,M.wood,5);
      crown(m,q,x,y,z,h*.212,h*.217,c,6);
      sprays(m,x,y,z,h*.21,h*.21,c,6);
    }
  }

  function oleander(m,q,n){
    const pink=q()<.39?0xf9a8b7:0xd43a69;
    for(let i=0;i<n;i++){
      const x=q(-.44,.44),y=q(.6,1.31),z=q(-.46,.46);
      crown(m,q,x,y*.74,z,.55,y*.65,0x557431,5);
      for(let j=0;j<5;j++){
        const a=j*2.39;
        m.at(x+.42*sin(a),y+.24*sin(j*12.1),z+.42*cos(a)).turn([
          [0,.121,tint(pink,.66)],[.17,.23,pink],[.28,.067,tint(pink,1.29)]],4,M.leaf);
      }
    }
  }

  function pithos(m,h){
    const clay=0xd58947,dark=0x79391d;
    m.turn([[0,.201,clay],[.074,.211,clay],[.32,.303,clay],[.41,.331,dark],
      [.44,.335,clay],[.74,.34,clay],[.79,.335,dark],[.82,.332,clay],[.93,.245,clay],
      [.96,.256,dark],[1,.257,grain],[1,.18,dark],[.872,.163,coal]].map(([y,r,c])=>[y*h,r*h,c]),10,stucco);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*PI*.5);
      f.rod([.276*h,.858*h,0],[.413*h,.81*h,0],.07,.066,clay,stucco,5);
      f.rod([.413*h,.81*h,0],[.32*h,.64*h,0],.068,.068,clay,stucco,5);
    }
  }

  function column(m,h,r=1){
    const profile=[[0,.69,0xb18457],[.04,.7,ivory],[.084,.53,ivory],[.086,.526,coal],
      [.109,.53,oxblood],[.178,.55,red],[.735,.85,0xff4023],[.78,.872,red],
      [.781,.874,oxblood],[.796,.872,coal],[.806,.923,gold],[.823,.925,red],
      [.83,.91,coal],[.868,1.15,0x39242a],[.904,1.17,coal],[.938,1.03,coal]];
    m.turn(profile.map(([y,w,c])=>[y*h,w*r,c]),12,M.paint,true,false);
    m.box(0,h*.965,0,2.38*r,h*.075,2.38*r,coal,M.wood);
  }

  function horns(m,s){
    m.box(0,.6*s,0,7.65*s,1.22*s,2.38*s,ivory,stucco);
    for(const sign of both){
      const shape=[[.8,1.87,1.91],[1.29,1.65,2.11],[1.98,1.26,2.56],[2.99,.91,3.02],
        [4.15,.6,3.33],[5.49,.33,3.64],[6.76,.04,3.937]];
      m.turn(shape.map(([y,r,x])=>[y*s,r*s,mix(0xc5a77c,0xfffae6,y*.14),
        x*s*sign,.072*y*s,Math.min(1,1.14/r)]),12,stucco);
    }
  }

  // A sculpted charging bull. The sloping neck and lifted tail cast
  // their own silhouettes on the blue ground between the two red bands.
  function fresco(m){
    m.box(0,0,0,5.61,4.87,.129,lapis,stucco);
    face(m,0,0,.073,5.36,4.39,0x6ccce2,stucco);
    for(const s of both){
      ledge(m,0,s*2.25,.075,5.52,.184,.072,red);
      for(let j=-4;j<=4;j++){
        const x=j*.58,y=s*1.896;
        m.tri([x-.28,y,.081],[x+.28,y,.081],[x,y+.24*s,.081],ivory,M.paint);
      }
    }
    const hide=0x57291e,shadow=0x341e21;
    for(const s of both){
      const u=s*.96;
      for(const i of both){
        const x=u+.54*i,x2=u+.98*i;
        m.rod([u,.12,.19],[x,-.83,.21],.255,.122,hide,M.paint,6);
        m.rod([x,-.83,.21],[x2,-1.47,.22],.119,.061,hide,M.paint,6);
        m.box(x2-.082,-1.5,.22,.26,.136,.14,shadow);
      }
    }
    orb(m,.22,.24,.18,1.52,.735,hide,M.paint,.13);
    orb(m,-.779,.245,.21,.76,.807,shadow,M.paint,.23);
    orb(m,-1.523,-.091,.232,.512,.49,hide,M.paint,.38);
    orb(m,-1.86,-.365,.29,.347,.216,0xbf7951,M.paint,.43);
    for(const s of both){
      m.rod([-1.546,.191,.29],[-1.53+s*.67,.61,.276],.142,.092,ivory,M.paint,6);
      m.rod([-1.53+s*.67,.61,.276],[-1.46+s*.77,1.203,.27],.092,.007,ivory,M.paint,6);
    }
    orb(m,-1.642,-.054,.441,.08,.075,gold,M.paint,.6,6);
    m.rod([1.37,.51,.182],[1.87,1.12,.182],.094,.071,hide,M.paint);
    m.rod([1.87,1.12,.182],[2.41,.472,.182],.067,.111,shadow,M.paint);
  }

  function portal(m,h,w=2.14){
    face(m,0,h*.5,.014,w,h,0x231f29);
    for(const s of both){
      ledge(m,s*(w*.5+.119),h*.5,0,.247,h,.23,umber,M.wood);
      ledge(m,s*(w*.5+.119),.223,0,.294,.446,.256,grain,ashlar);
      const door=m.at(s*w*.5,0,.064,s*.75);
      door.box(-s*w*.184,h*.46,0,.37*w,h*.92,.129,oak,M.wood);
      for(const y of [.12,.78])door.box(-s*w*.184,h*y,.079,.37*w,.13,.057,bronze,M.metal);
    }
    ledge(m,0,h-.136,0,w+.89,.377,.27,umber,M.wood);
    ledge(m,0,h+.124,0,w+1.12,.155,.29,ivory,stucco);
  }

  function gallery(m,q,w,d,n,h,back){
    const rise=h-1.11,step=(w-3.74)/(n-1);
    m.box(0,rise/2,-1.98,w,rise,d-3.96,0xeccd9b,stucco);
    // Square pier blocks to the rear, red cypress posts towards the sea.
    for(const sign of both){
      const side=m.at(sign*w*.5,0,-1.98,sign*PI/2);
      ledge(side,0,.53,.012,d-3.96,1.06,.08,0xb58863,ashlar);
      for(const u of [-.3,.3]){
        const x=u*(d-3.96);
        ledge(side,x,rise*.52,.016,1.87,rise*.53,.08,umber,M.wood);
        face(side,x,rise*.52,.112,1.49,rise*.44,coal);
        ledge(side,x,rise*.293,.09,2,.19,.33,ivory,stucco);
      }
      const wing=m.at(0,0,sign===1?d*.5-3.96:-d*.5,sign===1?0:PI);
      ledge(wing,0,.76,0,w,1.52,.121,0xb26945,stucco);
      ledge(wing,0,1.52,0,w,.19,.17,umber,M.wood);
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*step;
        ledge(wing,x,rise*.5,0,.32,rise,.185,umber,M.wood);
        if(j===0)continue;
        const b=wing.at(x-step*.5,0,.16);
        if(sign>0&&back&&j===n/2)fresco(b.at(0,rise*.51,0));
        else portal(b,sign>0?rise*.79:rise*.67,Math.min(2.4,step*.42));
      }
    }
    for(let j=0;j<n;j++)column(m.at((j-(n-1)*.5)*step,0,d*.5-1.39),rise,n===3?1.12:.945);
    // Reveal, cornice and two rows of lintel logs in alternating colours.
    m.box(0,rise+.155,0,w+.34,.31,d+.18,0x372329,M.wood);
    m.box(0,rise+.507,0,w+.49,.433,d+.37,0x793623,M.wood);
    m.box(0,rise+.82,0,w+.688,.214,d+.51,ivory,stucco);
    m.box(0,rise+.996,0,w+.83,.221,d+.64,lapis,M.paint);
    for(const s of both){
      const edge=m.at(0,rise,s*(d*.5+.18),s>0?0:PI);
      ledge(edge,0,.958,.164,w+.612,.202,.048,sea,M.paint);
      const count=Math.floor(w/.966);
      for(let j=0;j<count;j++){
        const x=w*((j+.5)/count-.5);
        edge.rod([x,.516,-.161],[x,.516,.092],.199,.204,ivory,M.wood,6,true);
        edge.rod([x,.516,.09],[x,.516,.119],.118,.118,j%2?red:sea,M.paint,5,true);
      }
      for(let j=0;j<Math.ceil(d/1.53);j++)
        m.box(s*(w*.5+.303),rise+.51,-d*.5+.68+j*1.53,.174,.389,.842,tint(grain,q(.84,1.14)),M.wood);
    }
  }

  function brazier(m,world,phase){
    const f=world.move(m,t=>[0,0,0,0,.048*cos(2*t+phase),.13*sin(1.81*t+phase)]);
    for(let i=0;i<3;i++){
      const a=i*TAU/3;
      f.rod([0,0,0],[.576*cos(a),-1.77,.576*sin(a)],.038,.033,bronze,M.metal,5);
    }
    f.turn([[-2.35,.194,bronze],[-2.02,.512,gold],[-1.9,.61,bronze],[-1.77,.645,gold],
      [-1.752,.519,bronze],[-1.725,.463,0xff9834]],12,M.metal);
    f.turn([[-1.74,.365,0xff6216],[-1.47,.242,0xffb835],[-1.048,.024,0xffe188,.124]],7,M.light);
  }

  // Soaring over Kourtaliotiko. The tangent of the ellipse gives the
  // heading. Primary feathers open like fingers at each upturned wingtip.
  function griffon(m,world,rx,rz,s,phase=0){
    const f=world.move(m,t=>{
      const a=.317*t+phase;
      return [rx*sin(a),.73*cos(a*2),rz*cos(a),Math.atan2(rx*cos(a),-rz*sin(a)),.067*sin(2*a),.21+.172*cos(a)];
    });
    orb(f,0,0,0,.17*s,.16*s,umber,M.leaf,3.16,7);
    f.rod([0,0,.34*s],[0,.061*s,.682*s],.132*s,.079*s,ivory,M.matte,6,true);
    f.rod([0,.063*s,.667*s],[0,-.017*s,.86*s],.068*s,.013*s,gold,M.matte,5,true);
    for(const side of both){
      const p=(x,y,z)=>[x*s*side,y*s,z*s];
      f.quad(p(.08,.02,.319),p(.08,.021,-.367),p(.953,.14,-.24),p(.873,.2,.35),0x935633,M.leaf);
      f.quad(p(.88,.193,.35),p(.949,.14,-.238),p(1.44,.263,-.327),p(1.548,.372,.113),umber,M.leaf);
      for(let j=0;j<5;j++){
        const z=j*.109-.319;
        f.tri(p(1.255,.265,z),p(1.968-.081*Math.abs(j-2),.38,z*1.69),p(1.31,.27,z+.179),coal,M.leaf);
      }
      f.tri(p(0,0,-.124),p(.28,.071,-.674),p(0,.065,-.735),coal,M.leaf);
    }
  }

  function stairs(m,w,rise,run,n){
    const l=run/n,h=rise/n;
    for(let i=0;i<n;i++){
      const y=rise-i*h;
      m.box(0,y*.5-.093,l*(.5+i),w,y+.186,l+.006,i%3?grain:0xe9c999,ashlar);
      m.box(0,y-.041,l*(.5+i),w+.062,.088,l+.058,ivory,stucco);
    }
    for(const s of both){
      const x=s*(w*.5+.29);
      for(let j=0;j<4;j++){
        const y=rise*(1-j*.25)+.43;
        m.box(x,y*.5-.22,run*(j+.5)/4,.58,y+.44,run*.25,0xc1976a,ashlar);
        m.box(x,y,run*(j+.5)/4,.682,.17,run*.25+.087,ivory,stucco);
      }
    }
  }

  function knossos(m,q,world){
    headland(m,q,world,21.82,20.13,2.29,true);
    const low=m.at(0,0,-.34);
    low.box(0,2.917,0,29.03,5.17,20.56,0xaa7b54,rubble);
    low.box(0,5.65,0,29.34,.32,20.96,ivory,ashlar);
    // Hand-laid facing blocks vary in length between courses. Split them
    // around the landing so that the steps can meet the coping directly.
    for(const side of both){
      const f=low.at(side*9.39,2.23,10.255);
      for(let i=0;i<4;i++){
        const n=i%2?5:4;
        for(let j=0;j<n;j++)
          ledge(f,10.17*((j+.5)/n-.5),.767*(i+.5),0,10.17/n-.033,.731,q(.104,.24),
            tint(0xc69b71,q(.77,1.15)),ashlar);
      }
      for(const z of [-8,-2,4,8]){
        const a=low.at(14.55*side,0,z,side*PI/2);
        a.box(0,2.712,0,1.58,5.43,.93,0xba845c,rubble);
        a.box(0,5.449,0,1.85,.29,1.08,grain,ashlar);
      }
    }
    const foot=m.at(0,0,15.46);
    foot.box(0,.15,0,9.79,2.23,9.158,0x9b7756,ashlar);
    foot.box(0,1.305,0,9.91,.146,9.248,grain,ashlar);
    for(const x of [-3,0,3])world.circle(foot.at(x,0,3.52),1.27);
    stairs(m.at(0,1.37,10.07),7.14,4.441,7.77,20);
    const levels=[
      [0,5.81,-.52,27.56,18.75,5,6.51],
      [-1.34,12.32,-1.92,22.72,15.86,4,6.75],
      [-2.46,19.07,-3.74,16.04,12.13,3,7.37]
    ];
    for(const [x,y,z,w,d,n,h] of levels){
      const a=m.at(x,y,z);
      gallery(a,q,w,d,n,h,n===4);
      for(const s of both){
        const edge=a.at(s*(w*.5-.11),h,-.35);
        edge.box(0,.39,0,.51,.788,d-.39,grain,stucco);
        edge.box(0,.8,0,.623,.118,d-.34,ivory,stucco);
      }
    }
    for(const s of both){
      brazier(m.at(s*8.92,11.23,7.43),world,s*1.72);
      brazier(m.at(-2.46+s*3.1,25.35,.965),world,s*2.166);
    }
    // A projecting magazine, a stepped wing and an independent staircase
    // interrupt the silhouette on the east side of the upper courtyard.
    const magazine=m.at(12.034,12.32,-2.14);
    magazine.box(0,2.576,0,3.55,5.15,11.65,0xd78c5c,stucco);
    magazine.box(0,5.21,0,3.82,.38,12.06,lapis,M.paint);
    magazine.box(0,5.538,0,4,.28,12.23,ivory,stucco);
    for(let i=-1;i<=1;i++)portal(magazine.at(1.775,0,3.61*i,PI/2),3.488,1.67);

    for(const x of [-.97,.97])pithos(magazine.at(x,5.682,4.44),1.931);
    stairs(m.at(12.034,12.32,3.682),2.22,5.685,5.346,22);
    for(const z of [-4.26,-6.11])pithos(m.at(7.971,19.072,z),1.885);
    const apex=m.at(-2.46,26.438,.74);
    apex.box(0,.29,-.13,9.2,.58,2.912,ivory,stucco);
    apex.box(0,.649,-.13,8.615,.189,2.667,red,M.paint);
    horns(apex.at(0,.74,-.13),.975);
    for(const s of both){
      for(const z of [-6.91,-2.43,2.21])cypress(m.at(s*16.41,1.62,z),q,q(10.61,18.98));
      olive(m.at(s*13.21,1.79,10.97),q,6.72);
      for(const x of [6.09,9.39,11.33])oleander(m.at(s*x,1.96,11.79),q,2);
      adult(m.at(s*4.44,5.81,9.34,-s*.85),1.74,s>0?lapis:0xe28434,coal,s);
      for(let j=0;j<2;j++)pithos(m.at(s*(10.4-1.6*j),5.81,8.46),1.837-j*.33);
    }
    pithos(m.at(3.21,12.32,6.562),2.08);
    pithos(m.at(-11.29,12.32,6.61),1.814);
    griffon(m.at(0,34.69,0),world,16.3,12.44,1.47,1.22);
    griffon(m.at(0,29.133,11.3),world,13.07,5.8,1.22,4.32);
  }

  // A spring emerges over a lip in the fault. Width increases as the
  // separate falls meet, then the stream curls around scree to the sea.
  function springs(m,q,world,h,w,bend,n){
    const path=[[-7.6,h+.07,.72],[-4.3,h,.86],[-3.1,h-.138,.783],[-2.4,h*.829,.69],
      [-1.326,1.729,.62],[-.988,1.463,.73],[.812,1.359,.87],[3.62,1.177,.93],
      [6.51,1.078,1.1],[9.1,.926,1.132],[10.23,.338,1.124],[10.667,-1.7,1.071]];
    const flow=path.map(([z,y,r],j)=>{
      const x=bend*sin((j-4)*.43);
      return Array.from({length:n+1},(_,i)=>{
        const c=i===0||i===n?0xe0fffb:i%3===0?0x71fff2:0x079898;
        return [x+r*w*(2*i/n-1),y+q(-.056,.058),z+q(-.14,.14),c];
      });
    });
    for(let j=1;j<path.length;j++){
      const top=flow[j-1],base=flow[j];
      for(let i=1;i<=n;i++){
        const falling=j>=2&&j<=5||j>9;
        m.quad(top[i-1],base[i-1],base[i],top[i],null,falling?M.falls:M.glass);
        if(falling&&i%3===1){
          const p=top[i],b=base[i];
          m.rod([p[0],p[1],p[2]+.065],[b[0],b[1],b[2]+.071],.087,.052,0xe5ffff,M.falls,4);
        }
      }
      for(const i of [0,n]){
        const p=top[i],b=base[i];
        m.quad([p[0],-.9,p[2]],p,b,[b[0],-1,b[2]],0x947056,rubble);
      }
    }
    for(const row of [5,10]){
      const points=flow[row];
      for(let j=1;j<points.length;j++){
        const [x,y,z]=points[j];
        orb(m,x,y,z,q(.16,.56),q(.17,.41),0xe2fffa,M.falls,1.3,5);
      }
    }
    world.circle(m.at(bend*.55,0,9.33),w*.834);
  }

  function datePalm(m,q,h){
    const bend=h*q(-.172,.174),trunk=0x9a6f47;
    const rows=[];
    for(let i=0;i<=12;i++){
      const a=i/12;
      rows.push([a*h-.212,(1-a*.37)*.339,trunk,bend*a*a],
        [a*h-.067,(1-a*.37)*.401,0xc69463,bend*a*a]);
    }
    m.turn(rows,6,M.wood,false,false);
    const root=m.at(bend,h-.215,0,q(0,TAU));
    for(let j=0;j<11;j++){
      const f=root.at(0,0,0,2.393*j),length=h*q(.317,.49),rise=q(.13,.74),green=tint(0x5c8831,.76+rise*.69);
      const leaf=(a,w)=>[w*length*.124*sin(PI*a),length*(rise*a-.976*a*a+.47*a)-.16*Math.abs(w),a*length];
      for(let i=0;i<6;i++){
        const a=i/6,b=a+.166;
        for(const s of both){
          const p=leaf(a,0),r=leaf(b,0),tip=leaf(b+.102,s);
          f.tri(p,r,tip,tint(green,s<0?.85:1.04),M.leaf);
          if(i)f.tri(p,tip,leaf(a+.096,s),green,M.leaf);
        }
      }
    }
  }

  function bridge(m){
    const point=(a,z)=>[4.886*cos(a),1.16+4.18*sin(a),z];
    for(let j=0;j<17;j++){
      const a=j*PI/17,b=(j+1)*PI/17;
      for(const sign of both){
        const z=sign*1.47,p=point(a,z),r=point(b,z);
        const t=x=>[4.886*cos(x),5.537+.74*sin(x),z];
        m.quad(p,r,t(b),t(a),j%3?0xc19464:0xd9ae79,ashlar);
        m.rod(t(a),t(b),.21,.21,ivory,stucco,6);
      }
      m.quad(point(a,1.47),point(b,1.47),point(b,-1.47),point(a,-1.47),0x926543,rubble);
      const pt=(t,s)=>[4.886*cos(t),5.537+.74*sin(t),1.47*s];
      m.quad(pt(a,1),pt(b,1),pt(b,-1),pt(a,-1),grain,ashlar);
    }
    for(const s of both)m.box(6.359*s,3.056,0,3.14,5.01,2.94,0x9f7753,rubble);
    adult(m.at(1.19,6.28,0,.77),1.73,red,coal,1);
  }

  function chapel(m){
    m.box(0,1.724,0,4.77,3.612,6.17,ivory,stucco);
    arch(m,0,.11,3.101,1.45,2.71,0xd3a35f,0x2a292e);
    for(const s of both){
      for(const z of [-1.26,1.26])arch(m.at(2.39*s,0,z,s*PI/2),0,1.29,.02,.69,1.71,grain,lapis,.12,.136,7);
      m.tri([-2.386,3.518,3.085*s],[2.386,3.518,3.085*s],[0,4.79,3.085*s],ivory,stucco);
      m.quad([2.641*s,3.41,3.357],[0,4.81,3.357],[0,4.81,-3.357],[2.641*s,3.41,-3.357],oxblood,tile);
    }
    const tower=m.at(0,4.265,2.74);
    for(const s of both)tower.box(.741*s,.858,0,.394,2.612,.673,ivory,stucco);
    tower.box(0,2.225,0,1.963,.417,.81,ivory,stucco);
    tower.turn([[.64,.521,bronze],[.77,.41,gold],[1.5,.302,bronze],[1.716,.076,gold]],10,M.metal);
    tower.box(0,1.862,0,.082,.38,.085,coal);
    tower.box(0,3.146,0,.129,1.424,.17,umber);
    tower.box(0,3.366,0,.863,.133,.179,umber);
  }

  function kourtaliotiko(m,q,i,world){
    const [rise,w,bend,yaw]=[[12.51,3.04,.71,.09],[3.18,2.36,-1.04,-.35],[5.41,2.12,1.36,.41],
      [2.351,3.37,-1.12,-.19],[8.49,2.19,.9,.22]][i];
    const g=m.at(0,0,0,yaw);
    headland(g,q,world,[15.49,14.43,15.37,14.49,15.54][i],[11.27,12.3,11.73,12.34,11.49][i],.876,true);
    outcrop(g.at(-bend,0,-7.579),q,6.37,4.189,rise-.19,0xad8065);
    // A lip of dark limestone stops just behind the falling water.
    g.at(-bend*.65,0,-5.24).turn([[-1,w*1.622,0x886553,0,0,.57],
      [rise*.64,w*1.537,0x654a36,0,0,.61],[rise-.117,w*1.49,0x937253,0,0,.43]],9,M.rock,false);
    springs(g,q,world,rise,w,bend,i===0?15:9);
    for(const s of both){
      const h=[[15.678,17.13],[8.26,7.19],[12.67,7.084],[4.12,6.834],[10.43,13.87]][i][s>0?1:0];
      const offset=[-2.43,-2.92,-3.19,-3.03,-3.67][i];
      outcrop(g.at(7.147*s,0,offset),q,5.06,7.476,h,0xd3986c,s*.453);
      if(i!==3)outcrop(g.at(10.301*s,0,-2.266),q,3.911,4.329,h*.727,0x986955,s*1.039);
      outcrop(g.at(8.47*s,0,4.634),q,4.51,4.162,i===0?h*.618:3.26,0xd2ab81);
      outcrop(g.at(s*5.34,0,8.227),q,2.79,2.21,2.01,0xbe8464);
      oleander(g.at(s*4.931,1.82,8.181),q,1);
    }
    if(i===0){
      cypress(g.at(-7.23,8.27,5.31),q,7.27);
      griffon(g.at(.17,16.26,7.11),world,9.87,3.071,1.023,.88);
    }else if(i===1){
      bridge(g.at(.08,0,3.117));
      for(const s of both)cypress(g.at(s*8.12,5.123,.12),q,s>0?10.893:8.421);
    }else if(i===2){
      const a=g.at(7.554,6.961,-2.27,-.23);
      a.box(0,-1.15,0,6.54,2.48,7.826,0xbe9268,rubble);
      chapel(a.at(0,.09,0));
      cypress(g.at(-7.03,10.43,-1.29),q,7.233);
    }else if(i===3){
      for(const s of both){
        datePalm(g.at(7.73*s,2.49,5.042),q,s>0?9.813:7.624);
        datePalm(g.at(5.82*s,2.81,-1.023),q,s>0?11.05:9.073);
      }
    }else{
      const a=g.at(-7.142,10.324,-3.47);
      a.box(0,-1.441,0,6.528,3.087,6.824,grain,rubble);
      for(const s of both){
        column(a.at(s*2.17,.09,2.342),5.031,.718);
        pithos(a.at(s*1.119,.09,.532),2.194);
      }
      a.box(0,5.321,2.342,6.52,.47,1.729,umber,M.wood);
      horns(a.at(0,5.557,2.342),.41);
      olive(g.at(8.84,2.92,5.641),q,5.43);
    }
  }

  function consecration(m){
    m.box(0,.483,0,8.56,.969,3.269,oxblood,M.paint);
    m.box(0,1.06,0,8.23,.267,3.19,gold,M.metal);
    horns(m.at(0,1.184,0),1);
    for(const s of both){
      const f=m.at(0,0,1.639*s,s>0?0:PI);
      for(let j=-3;j<=3;j++){
        const x=1.08*j;
        f.quad([x-.495,.483,0],[x,.104,.116],[x+.495,.483,0],[x,.881,.116],j%2?ivory:gold,M.metal);
      }
    }
  }

  // A votive labrys with rolled socket, chased margins and a ground
  // bevel. Each blade thickens at its centre and narrows at the shaft.
  function labrys(m){
    m.turn([[0,.436,gold],[.217,.436,bronze],[.29,.334,umber],[5.77,.346,oak],
      [5.813,.521,gold],[8.038,.521,gold],[8.103,.369,bronze],[8.82,.184,gold]],12,M.metal);
    for(let j=0;j<7;j++)m.turn([[.54+.33*j,.361,lapis],[.68+.33*j,.365,lapis]],10,M.paint,true,false);
    for(const s of both){
      const f=m.at(0,6.85,0,s<0?PI:0);
      const edge=(u,v,t)=>[.238+u*(4.97-.76*v*v),v*(.83+2.42*u),t*(.078+.396*(1-u)+.15*(1-v*v))];
      for(let j=0;j<12;j++){
        const a=j/6-1,b=a+1/6;
        for(const t of both){
          for(const [x,y,c] of [[0,.265,bronze],[.265,.593,0xe49125],[.593,.637,umber],[.637,.812,gold],
            [.812,.86,0xc38432],[.86,1,0xffe593]])
            f.quad(edge(x,a,t),edge(y,a,t),edge(y,b,t),edge(x,b,t),c,M.metal);
        }
        f.quad(edge(1,a,1),edge(1,a,-1),edge(1,b,-1),edge(1,b,1),ivory,M.metal);
        const x=j/12,y=x+1/12;
        for(const t of both)f.quad(edge(x,t,1),edge(y,t,1),edge(y,t,-1),edge(x,t,-1),bronze,M.metal);
      }
      orb(f,0,0,.441,.634,.873,lapis,M.glass,.49,9);
      orb(f,0,0,.711,.392,.584,sea,M.glass,.34,8);
    }
  }

  atlas.add("crete",{main:knossos,shore:kourtaliotiko,barrier:consecration,emblem:labrys,
    view:{distance:65,x:2.11,height:34.79,angle:-.234}});

  // Bergen • vertical clapboard, merchant marks, glazed casements,
  // cantilevered lofts and the windlasses above the timber wharf.
  const pine=0x5c3829,tar=0x332427,slate=0x303944,salt=0xfff3db,iron=0x384043;
  const ochre=0xee9824,rust=0xb63321,teal=0x28645e,linen=0xf5ddb7;

  function autumn(m,q,h,c){
    const x=q(-.081,.081)*h,z=q(-.057,.057)*h,white=0xf1edd7;
    const trunk=(u,r,col)=>[u*h,h*r,col,x*u*u,z*u];
    const bark=[trunk(-.04,.031,0x6a5641),trunk(.064,.028,white)];
    for(let i=0;i<8;i++){
      const t=.096+i*.067+q(0,.026),r=.026-.024*t;
      bark.push(trunk(t,r,white),trunk(t+.002,r,tar),trunk(t+.012,r*.97,tar),trunk(t+.015,r,white));
    }
    bark.push(trunk(.86,.006,white));
    m.turn(bark,5,M.wood,false,false);
    for(let j=0;j<5;j++){
      const a=q(-.27,.27)+2.4*j,u=q(.29,.438)+j*.069;
      const r=h*q(.111,.179),dx=r*sin(a),dz=r*cos(a);
      const start=[x*u*u,h*u,z*u],end=[dx+x*u,h*(u+.19),z*u+dz];
      m.rod(start,end,.114,.046,white,M.wood,5);
      const leaf=mix(c,j<2?0xa35b12:0xf9d829,q(.1,.51));
      crown(m,q,...end,h*.134,h*.186,leaf,5);
      sprays(m,...end,h*.134,h*.186,leaf,5);
      // Drooping leaf clusters follow the tips of the long branches.
      for(const sign of both){
        const [p,y,b]=end;
        const px=p+dx*.44+sign*.31,pz=b+dz*.47;
        m.rod(end,[px,y-.12*h,pz],.041,.014,pine,M.wood,4);
        m.at(px,y,pz).turn([[-.166*h,.073,c],[-.089*h,h*.041,leaf],[0,h*.031,leaf]],4,50);
      }
    }
    crown(m,q,x,h*.841,z,h*.139,h*.175,tint(c,1.08),6);
    sprays(m,x,h*.841,z,h*.139,h*.175,c,9);
  }

  function pitchRoof(m,w,d,eave,rise,c,roof,trim,large=true,mat=M.wood){
    const width=w*.5,edge=width+(large?.248:.08),depth=d*.5+(large?.286:.124);
    const peak=eave+rise,y=eave-rise*(edge-width)/width;
    for(const s of both){
      const f=m.at(0,0,s*d*.5,s>0?0:PI);
      f.tri([-width,eave,0],[width,eave,0],[0,peak,0],c,mat);
      const p=[s*edge,y,depth],a=[s*edge,y,-depth];
      m.quad(p,[0,peak,depth],[0,peak,-depth],a,tint(roof,s<0?.91:1),tile);
      m.quad(p,a,[s*edge,y-.132,-depth],[s*edge,y-.132,depth],trim,M.wood);
      for(const t of both){
        const x=edge*t,z=depth-d*.5;
        f.quad([x,y,z],[0,peak,z],[0,peak-.274,z],[x,y-.274,z],trim,M.wood);
        if(large){
          f.rod([x,y-.062,z+.043],[0,peak-.062,z+.043],.073,.074,salt,M.paint,5,true);
          f.quad([x,y-.251,z],[0,peak-.251,z],[0,peak-.251,-.11],[x,y-.251,-.11],tar,M.wood);
        }
      }
      if(large){
        ledge(f,0,eave-.066,.006,w+.09,.142,.206,trim,M.wood);
        for(let i=-6;i<=6;i++){
          const x=i*w/14,h=rise*(1-Math.abs(x)/width)-.27;
          if(h>.2)face(f,x,eave+h*.5,.014,.081,h,tint(c,.73),M.wood);
        }
      }
    }
    if(large)m.rod([0,peak,-depth],[0,peak,depth],.153,.154,tint(roof,1.12),M.metal,7,true);
  }

  function casement(m,q,x,y,w,h,trim,near=true){
    const glass=q()<.16?0xf9b858:q()<.44?0x648f94:0x284859;
    face(m,x,y,.048,w+.289,h+.298,tar,M.wood);
    ledge(m,x,y,.049,w+.167,h+.213,.105,trim,M.paint);
    face(m,x,y,.172,w-.102,h-.088,glass,51);
    face(m,x,y,.186,.059,h-.032,trim,M.paint);
    face(m,x,y+.193*h,.188,w-.063,.059,trim,M.paint);
    if(near){
      face(m,x,y-.166*h,.19,w-.063,.055,trim,M.paint);
      ledge(m,x,y-.506*h-.091,.067,w+.351,.111,.276,trim,M.wood);
      ledge(m,x,y+.518*h+.072,.076,w+.281,.121,.137,trim,M.wood);
    }
  }

  function barrel(m,h){
    m.turn([[0,.32,pine],[.047,.352,iron],[.108,.353,iron],[.117,.337,oak],[.462,.398,oak],
      [.467,.409,iron],[.537,.409,iron],[.55,.398,oak],[.867,.346,oak],[.881,.367,iron],
      [.956,.36,iron],[1,.336,oak]].map(([u,r,c])=>[h*u,h*r,c]),8,M.wood);
  }

  function crate(m,w,h,d){
    m.box(0,h*.498,0,w,h,d,oak,M.wood);
    for(const s of both){
      m.box(s*w*.391,h*.506,0,w*.092,h*1.04,d*1.057,grain,M.wood);
      const f=m.at(0,0,s*(d*.5+.021),s<0?PI:0);
      for(const y of [.11,.89])face(f,0,h*y,.052,w,.126,grain,M.wood);
      f.rod([-w*.364,.136*h,.05],[w*.364,.864*h,.05],.094,.091,grain,M.wood,4);
    }
  }

  function apron(m,w,d,top,trim){
    const n=9;
    for(let i=0;i<n;i++){
      const x=w*(i/n-.5),r=x+w/n,c=i%2?trim:top;
      m.quad([x,0,0],[x,-.537,d],[r,-.537,d],[r,0,0],c,M.fabric);
      m.quad([x,-.537,d],[r,-.537,d],[r,-.75,d],[x,-.75,d],c,M.fabric);
      m.tri([x,-.75,d],[r,-.75,d],[(x+r)*.5,-.83,d],c,M.fabric);
    }
    for(const s of both)m.rod([s*w*.49,-1.62,0],[s*w*.49,-.54,d],.061,.059,iron,M.metal,5);
  }

  function shop(m,q,w,trim,shade){
    ledge(m,0,.2,.043,w,.41,.162,pine,M.wood);
    for(const s of both){
      const x=w*.292*s;
      casement(m,q,x,1.639,w*.258,2.117,trim);
      ledge(m,x,2.938,.015,w*.298,.27,.273,trim,M.wood);
      m.box(s*.778,1.45,.177,.144,2.821,.173,trim,M.wood);
    }
    ledge(m,0,1.456,.032,1.399,2.85,.119,tar,M.wood);
    face(m,0,1.913,.171,1.028,1.427,0x375364,51);
    face(m,0,1.727,.188,.064,1.892,trim,M.paint);
    ledge(m,.463,1.204,.181,.079,.336,.143,gold,M.metal);
    ledge(m,0,.112,.082,1.839,.226,.501,0x837969,rubble);
    if(shade)apron(m.at(0,3.349,.051),w*.938,1.43,shade,salt);
  }

  function sheave(m,r){
    for(const s of both){
      ring(m,0,0,s*.14,r,.091,tar,M.metal,0,TAU,13);
      for(let j=0;j<4;j++){
        const a=j*PI*.25;
        m.rod([-r*cos(a),-r*sin(a),s*.094],[r*cos(a),r*sin(a),s*.094],.053,.053,oak,M.wood,4);
      }
    }
    m.rod([0,0,-.42],[0,0,.401],.15,.151,bronze,M.metal,8,true);
  }

  // Closed-loop rope between a rooftop wheel and a small return block.
  // The travelling bridle follows one fall of the rope. Its vertical
  // displacement is also the arc length paid out by the upper wheel.
  function windlass(m,world,h,phase){
    const z=2.774,r=.69;
    const canopy=m.at(0,h+.222,1.266);
    canopy.box(0,.206,0,2.249,.397,3.671,pine,M.wood);
    pitchRoof(canopy,2.286,3.727,.396,1.721,oxblood,slate,salt,false);
    for(const s of both){
      m.box(.717*s,h-.284,1.477,.19,.373,3.05,pine,M.wood);
      m.rod([.714*s,h-2.27,.057],[.714*s,h-.43,2.19],.124,.126,pine,M.wood,5);
    }
    const fall=m.at(-r,0,z);
    m.box(-r,h-.36,z-.336,.279,1.294,.245,tar,M.wood);
    const top=h-.867,base=.417,travel=(top-3.746)*.5;
    const lift=t=>travel*(1-cos(.637*t+phase));
    const winch=world.move(fall.at(0,top,0),t=>[0,0,0,0,0,lift(t)/r]);
    sheave(winch,r);
    for(const s of both){
      fall.rod([r*s,base,0],[r*s,top,0],.042,.042,tar,M.fabric,5);
      fall.box(r*s,base,z*.011,.186,base*2,.292,iron,M.metal);
    }
    fall.box(0,base,0,1.642,.278,.476,pine,M.wood);
    const hook=world.move(m.at(0,.716,z),t=>[0,lift(t),0]);
    crate(hook,1.835,1.368,1.292);
    for(const s of both){
      hook.rod([0,2.473,0],[s*.734,1.271,0],.057,.058,grain,M.fabric,5);
      hook.box(s*.734,.684,0,.083,1.477,1.407,tar,M.metal);
    }
    ring(hook,0,2.47,0,.168,.052,bronze,M.metal,0,TAU,7);
  }

  function warehouse(m,q,world,j,w,d,h,rise,c,trim,roof,phase){
    // Ground floor set back behind the overhanging offices. The longer
    // side walls run back from the quay at slightly different depths.
    m.box(0,1.745,-.202,w-.114,3.49,d-.404,tint(c,.7),M.wood);
    m.box(0,(h+3.46)*.5,0,w,h-3.46,d,c,M.wood);
    pitchRoof(m,w,d,h,rise,c,roof,trim);
    const levels=h>13?3:2,dy=(h-3.49)/levels;
    for(const side of both){
      const f=m.at(0,0,d*.5*side,side>0?0:PI);
      const near=side>0;
      if(near)shop(f.at(0,0,-.404),q,w,trim,phase===null?(j===2?teal:rust):0);
      else{
        ledge(f,0,1.623,.024,2.31,3.236,.091,tar,M.wood);
        for(const s of both){
          ledge(f,.511*s,1.532,.126,.936,3.081,.142,oak,M.wood);
          f.rod([.092*s,.247,.32],[.841*s,2.717,.32],.099,.101,grain,M.wood,4);
        }
      }
      for(let i=0;i<19;i++){
        const x=w*((i+.5)/19-.5);
        face(f,x,(h+3.529)*.5,.018,w/20,h-3.51,tint(c,q(.86,1.118)),M.wood);
      }
      for(const s of both){
        ledge(f,s*(w*.5-.119),(h+3.47)*.5,.022,.219,h-3.47,.173,trim,M.wood);
        ledge(f,s*(w*.5-.19),1.753,near?-.394:.02,.221,3.49,.211,trim,M.wood);
      }
      for(let i=0;i<levels;i++){
        const y=3.452+i*dy,cols=near&&j%2===0?4:3;
        ledge(f,0,y,.031,w+.079,.162,.225,trim,M.wood);
        for(let u=0;u<cols;u++){
          const x=w*((u+.5)/cols-.5);
          casement(f,q,x,y+dy*.514,w*(cols===4?.138:.178),1.607,trim,near);
        }
      }
      if(!near||phase===null){
        casement(f,q,0,h+1.293,1.431,1.727,trim,near);
        f.rod([0,h+2.791,.031],[0,h+2.791,.247],.346,.362,trim,M.wood,9,true);
        f.rod([0,h+2.791,.248],[0,h+2.791,.28],.241,.242,tar,M.wood,9,true);
      }else windlass(f,world,h+.628,phase);
      const sideWall=m.at(side*w*.5,0,0,side*PI/2);
      const exposed=j===side*2;
      for(let i=0;i<=levels;i++){
        const y=i===0?1.683:3.47+(i-.5)*dy;
        const level=sideWall.at(0,y,i===0?-.05:0);
        ledge(level,0,1.54,.02,d,.141,.184,pine,M.wood);
        for(let u=-2;u<=2;u++){
          if(exposed)casement(level,q,d*.185*u,0,1.067,1.53,trim,false);
          else if(u%2)face(level,d*.185*u,0,.033,.924,1.49,tar,M.wood);
        }
      }
      if(exposed)for(let l=-3;l<=3;l++){
        sideWall.box(l*d*.136,1.663,-.124,.194,3.39,.673,tar,M.wood);
        sideWall.rod([l*d*.136,2.579,.089],[l*d*.136,3.55,.497],.102,.1,pine,M.wood,4);
      }
    }
    // A projecting dormer admits daylight above each open end gallery.
    // Its back is let into the pitch, leaving the painted bargeboards free.
    if(Math.abs(j)===2)for(const z of [-3.23,3.83]){
      const dormer=m.at(j*w*.152,h+.96,z,j*PI*.25);
      dormer.box(0,.71,0,1.77,1.613,1.717,c,M.wood);
      pitchRoof(dormer,1.792,1.739,1.496,1.217,c,roof,trim,false);
      casement(dormer.at(0,0,.881),q,0,.853,.827,.887,trim,false);
    }
    const chimney=m.at(j%2?.966:-.853,h+rise-.536,-d*.24);
    chimney.box(0,1.08,0,.737,3.599,.829,0x804332,brick);
    chimney.box(0,2.873,0,.971,.26,1.09,slate,M.rock);
    chimney.box(0,3.027,0,.49,.107,.602,tar);
  }

  function piles(m,w,d,h,n,foot=-2){
    m.box(0,h-.232,0,w,.463,d,pine,M.wood);
    const count=Math.ceil(w/.388);
    for(let i=0;i<count;i++){
      const left=w*(i/count-.5),right=left+w/count;
      m.quad([left,h+.008,d*.5],[right,h+.008,d*.5],[right,h+.008,-d*.5],[left,h+.008,-d*.5],
        i%3?0x976541:0xb6895c,M.wood);
    }
    for(const s of both){
      const f=m.at(0,0,(d*.5-.19)*s,s<0?PI:0);
      f.box(0,h-.626,0,w,.323,.318,tar,M.wood);
      for(let j=0;j<=n;j++){
        const step=(w-.642)/n,x=step*(j-n*.5);
        const stake=f.at(x,0,0);
        stake.turn([[foot,.259,tar],[.343,.256,0x414038],[.57,.246,pine],
          [h-.42,.234,pine],[h+.421,.232,oak],[h+.51,.206,iron]],7,M.wood,false);
        if(j<n)f.rod([x,.07,0],[x+step,h-.711,0],.115,.11,pine,M.wood,5);
      }
    }
  }

  // A clinker-built boat. Each strake has its own sheer. Open hull,
  // thwarts, rudder and two-colour boot top remain visible on the roll.
  function faering(m,world,s,sail){
    const f=world.move(m,t=>[.129*sin(.76*t),.013,.16*sin(.393*t),.057*cos(.526*t)],{
      length:8.33*s,beam:2.613*s,draft:.381*s});
    const p=(u,a,y,side)=>[side*a*s*(1-u*u),s*(y+.579*u*u),s*4.178*u];
    const bands=[[.127,-.424,tar],[.915,-.083,oxblood],[1.118,.163,red],[1.185,.238,salt],
      [1.32,.557,teal],[1.403,.66,oak],[1.234,.648,grain],[1.117,.348,pine],[.873,.056,umber]];
    for(const t of both){
      for(let i=0;i<14;i++){
        const a=i/7-1,b=(i+1)/7-1;
        for(let l=1;l<bands.length;l++){
          const [w,y,c]=bands[l],[last,h]=bands[l-1];
          f.quad(p(a,last,h,t),p(b,last,h,t),p(b,w,y,t),p(a,w,y,t),c,M.wood);
        }
      }
      f.rod(p(t,.1,-.28,t),p(t,.1,1.062,t),.123*s,.069*s,pine,M.wood,6,true);
    }
    f.box(0,.14*s,0,1.454*s,.16*s,4.104*s,tar,M.wood);
    for(let j=-1;j<=1;j++)f.box(0,.576*s,j*1.94*s,(2.57-.54*j*j)*s,.146*s,.543*s,grain,M.wood);
    if(!sail){
      for(const side of both)f.rod([-.59*side*s,.692*s,-2*s],[1.379*side*s,.752*s,1.829*s],.078,.042,oak,M.wood,5);
      return;
    }
    f.rod([0,.31*s,1.343*s],[0,9.12*s,1.343*s],.105*s,.068*s,oak,M.wood,7);
    f.rod([0,2.1*s,-3.47*s],[0,2.22*s,1.38*s],.085,.06,pine,M.wood,6);
    const point=(u,v)=>[s*(.19*u+.722*sin(u*PI)*sin(v*PI)),s*(2.23+v*(6.603-2.17*u)),s*(1.171-4.52*u)];
    for(let i=0;i<8;i++)for(let j=0;j<5;j++){
      const a=i/8,b=a+.125,v=j*.2;
      f.quad(point(a,v),point(b,v),point(b,v+.2),point(a,v+.2),j===1||j===3?rust:linen,M.fabric);
    }
    f.rod(point(0,1),point(1,1),.061,.071,pine,M.wood,5);
    f.rod([0,9*s,1.343*s],[0,1.07*s,4.14*s],.038,.036,grain,M.fabric,4);
  }

  function market(m,q,c){
    for(const s of both){
      m.box(s*2.52,1.61,0,.142,3.24,.148,teal,M.wood);
      m.rod([s*2.52,2.27,0],[s*2.52,2.76,-1.624],.07,.08,pine,M.wood,4);
    }
    m.box(0,3.29,0,5.61,.12,.171,teal,M.wood);
    for(const s of both)apron(m.at(0,3.36,0,s<0?PI:0),5.58,1.83,c,salt);
    m.box(0,.538,0,5.041,1.07,1.728,0x6a4835,M.wood);
    m.box(0,1.12,0,5.253,.174,1.924,grain,M.wood);
    for(let j=-4;j<=4;j++){
      const f=m.at(j*.48,1.237,.091,q(-.48,.152));
      const hue=j%3?0x98b9be:0xd98657;
      orb(f,0,0,-.067,.181,.166,hue,M.metal,3.044,5);
      f.tri([-.213,0,.648],[.216,.061,.649],[0,.051,.223],slate,M.leaf);
    }
  }

  function merchantFish(m){
    m.rod([0,-.071,0],[0,2.184,0],.081,.041,bronze,M.metal,6,true);
    const f=m.at(0,1.377,0,.137);
    const snout=[-.862,.025,0],tail=[.641,0,0];
    f.rod(snout,[-.34,0,0],.058,.349,gold,M.metal,8);
    f.rod([-.34,0,0],tail,.351,.065,gold,M.metal,8);
    f.tri([-.215,.221,0],[.386,.481,0],[.247,.111,0],bronze,M.metal);
    for(const s of both){
      f.tri([.484,0,0],[1.179,.522*s,0],[.969,0,.081*s],gold,M.metal);
      orb(f,-.525,.056,.245*s,.077,.079,tar,M.paint,.447,5);
    }
  }

  function bryggen(m,q,world){
    m.box(0,-.54,-2.515,35.298,5.143,16.343,0x756b60,rubble);
    m.box(0,2.106,-2.515,35.511,.174,16.429,0xb7a286,ashlar);
    for(const s of both){
      m.box(16.46*s,-.467,-.375,4.398,4.799,11.803,0x827467,rubble);
      m.box(16.46*s,2.009,-.375,4.66,.224,11.994,0x787347,turf);
      autumn(m.at(18.023*s,2.063,-.718),q,9.647,s>0?0xf9aa1d:0xc85318);
      world.circle(m.at(15.43*s,0,1.74),3.29);
      world.circle(m.at(13.13*s,0,-6.028),4.72);
    }
    piles(m.at(0,0,8.716),34.903,6.413,2.191,15);
    for(let j=-2;j<=2;j++){
      m.box(j*7,1.457,8.728,.439,.548,6.647,tar,M.wood);
      world.circle(m.at(7*j,0,9.47),2.75);
    }
    world.circle(m.at(0,0,-1.78),8.271);
    const row=[
      [6.476,15.46,10.63,4.894,rust,salt,slate,null],
      [6.672,15.917,13.691,5.03,ochre,salt,0x793f2c,.31],
      [6.261,16.53,14.61,5.649,0xf6e9ca,rust,slate,null],
      [6.569,15.833,13.74,5.236,0xc4361e,salt,0x573732,3.58],
      [6.473,14.908,10.433,4.933,0xd97525,0xffe6bc,slate,null]
    ];
    const qy=m.at(0,2.193,0);
    row.forEach(([w,d,h,r,c,t,roof,phase],i)=>{
      const x=(i-2)*7;
      const front=5.341+.541*sin(1.76*i-.421);
      warehouse(qy.at(x,0,front-d*.5,.014*cos(i*2.15)),q,world,i-2,w,d,h,r,c,t,roof,phase);
      if(i===2){
        merchantFish(qy.at(x,h+r,front-.65));
        const sign=qy.at(x,3.434,front+.349);
        sign.box(0,0,0,6.166,1.017,.249,teal,M.wood);
        relief(sign.at(.126,-.326,.133),"BRYGGEN",.658,salt,M.paint,1.15);
      }
    });
    for(const s of both){
      for(let i=0;i<3;i++)barrel(qy.at(s*(15.766-i*.942),0,8.77+.479*(i%2)),1.228);
      crate(qy.at(10.378*s,0,8.268,s*.143),1.838,1.37,1.631);
      crate(qy.at(10.412*s,1.371,8.318,-s*.105),1.414,1.051,1.124);
      adult(qy.at(3.136*s,0,7.838,-2.4*s),1.771,s>0?rust:ochre,slate,s);
      adult(qy.at(12.088*s,0,9.537,1.17*s),1.721,teal,tar,-s);
      const post=qy.at(4.683*s,0,10.916);
      post.turn([[0,.317,iron],[.481,.218,iron],[.595,.11,iron],[3.484,.089,iron],[3.681,.387,iron],
        [4.261,.318,iron],[4.561,.069,iron]],7,M.metal,false);
      post.turn([[3.683,.396,0xfad680],[4.222,.348,0xffefb7]],7,M.light,false,false);
    }
    qy.ladder(-9.831,12.137,-2.51,.279,iron);
    qy.ladder(7.085,12.137,-2.51,.279,iron);
    faering(m.at(-1.36,0,15.033,1.476),world,1.129,false);
  }

  // The two cars of Fløibanen. Cabins step down in three bays
  // while all four axle ends follow the exact rake of the rails.
  function funicular(m,q,world){
    const grade=.46,bed=x=>7.487+grade*x;
    const z=3.186;
    for(const side of both){
      const offset=z+side*2.445;
      m.rod([-12.124,bed(-12.124)-.41,offset],[12.124,bed(12.124)-.41,offset],.268,.268,tar,M.wood,5);
      for(let j=0;j<6;j++){
        const x=3.719*(j-3);
        m.rod([x,1.026,offset],[x+3.719,bed(x+3.719)-.54,offset],.192,.21,pine,M.wood,5);
      }
    }
    for(let i=-6;i<=6;i++){
      const x=1.86*i,h=bed(x);
      m.box(x,(h-1.621)*.5,-1.639,1.884,h-1.565,6.188,0x6c6451,M.rock);
      if(i%2===0){
        m.box(x,(h-1.067)*.5,z,1.179,h-1.188,6.43,0x797267,ashlar);
        m.box(x,h-.827,z,1.591,.718,6.918,0xc2b59b,ashlar);
      }
      m.box(x,h-.324,z,.231,.28,6.67,tar,M.wood);
    }
    for(const side of both){
      const offset=z+1.57*side;
      for(const t of both){
        const u=offset+t*.81;
        m.rod([-12.073,bed(-12.073),u],[12.073,bed(12.073),u],.114,.114,iron,M.metal,6);
      }
      const car=world.move(m,t=>{
        const x=side*9.163*cos(t*.416);
        return [x,bed(x),offset];
      });
      const c=side>0?0xe3361c:0x155fbc;
      for(const j of [-1,0,1]){
        const x=1.508*j,h=x*grade;
        car.box(x,h+1.589,0,1.519,2.471,2.321,c,M.paint);
        car.box(x,h+2.812,0,1.641,.142,2.451,iron,M.metal);
        car.box(x,h+1.899,0,1.362,1.374,2.374,0x243b51,M.glass);
        car.box(x,h+.956,0,1.528,.116,2.35,salt,M.paint);
        if(j)for(const t of both){
          car.rod([x,h+.35,t*.694],[x,h+.35,t*.931],.267,.267,tar,M.metal,8,true);
          car.box(x+j*.769,h+1.847,t*.48,.117,1.372,.883,0x244962,M.glass);
          car.box(x+j*.781,h+.811,t*.82,.095,.154,.318,0xffe893,M.light);
        }
      }
      for(const s of both){
        for(let i=-1;i<=1;i++){
          const pane=car.at(i*1.508,1.899+i*1.508*grade,s*1.211,s<0?PI:0);
          face(pane,0,.043,0,.08,1.299,iron,M.metal);
          face(pane,0,.238,.011,1.382,.073,salt,M.paint);
        }
        car.rod([-2.26,1.886,s*1.25],[2.259,3.966,s*1.25],.099,.098,slate,M.metal,5);
      }
      const end=side*11.87;
      m.box(end,bed(end)+.468,offset,.32,1.021,2.381,tar,M.wood);
    }
    outcrop(m.at(6.156,0,-4.891),q,6.413,4.198,10.926,0x72695e);
    autumn(m.at(4.911,8.655,-4.401),q,8.92,0xff9f22);
    autumn(m.at(-6.131,2.812,-3.241),q,11.741,0xe47519);
  }

  function hall(m){
    m.box(0,4.99,0,8.86,10.362,13.475,0x93806e,rubble);
    pitchRoof(m,8.931,13.58,10.139,4.661,0xbcb09c,slate,0x9b8064,false,ashlar);
    for(const s of both){
      const f=m.at(0,0,6.952*s,s<0?PI:0);
      for(let i=-4;i<=4;i++){
        const h=5.649-Math.abs(i);
        f.box(i,9.968+h*.5,-.106,1.015,h,.531,0xb89c7c,ashlar);
        f.box(i,9.968+h,-.106,1.097,.187,.762,0x605851,rubble);
      }
      arch(f,0,.228,.062,2.053,4.714,0xd3bea1,tar,.217,.364,9);
      arch(f,0,6.256,.271,2.497,4.972,0xe1caaa,0x202c3a,.187,.315,11);
      for(const t of [-1,0,1])face(f,t*.61,8.279,.372,.128,3.945,grain);
      const side=m.at(4.45*s,0,0,s*PI/2);
      for(let i=-2;i<=2;i++){
        arch(side,i*2.704,5.998,.043,1.236,3.392,0xe8cba6,0x192c37,.17,.172,7);
        face(side,i*2.704,2.373,.031,.339,1.427,0x221f23);
      }
    }
  }

  function stockfish(m){
    for(const side of both){
      m.box(3.849*side,2.776,0,.261,5.66,.266,tar,M.wood);
      m.rod([3.849*side,0,1.384],[3.849*side,3.399,0],.127,.106,oak,M.wood,5);
    }
    for(const h of [2.529,5.176]){
      m.box(0,h,0,8.28,.215,.246,grain,M.wood);
      for(let j=-5;j<=5;j++){
        const a=m.at(j*.639,h-.039,.046,.342*sin(j));
        a.turn([[-1.814,.083,bronze],[-1.581,.229,grain],[-.646,.129,linen],[-.289,.062,grain],
          [-.168,.171,0xb98d56]].map(row=>[...row,0,0,.51]),5,M.matte);
        a.rod([0,-.337,.043],[.052,.101,0],.041,.033,pine,M.fabric,4);
      }
    }
  }

  function fjord(m,q,i,world){
    const b=m.at(0,0,0,[-.241,.493,-.15,-.441,.292][i]);
    const bank=headland(b,q,world,15.14,[9.47,12.354,11.434,8.436,10.473][i],1.672);
    // Exposed skerries. The tree line breaks above a tidemark of
    // folded granite slabs, with gaps at the jetty and market counters.
    for(let j=0;j<8;j++){
      const a=.1+i*.462+TAU*j/8,x=10.63*cos(a),z=(i===1?8.21:6.11)*sin(a);
      if((i===2&&x>3)||(i===3&&z>0)||(i===1&&Math.abs(x)<3)||(i===4&&z>2))continue;
      const rock=b.at(x,0,z,a);
      const u=q(1.47,2.48),c=tint(0x656666,q(.77,1.12));
      rock.turn([[-1.68,1.65,tint(c,.52)],[.51,2.358,c],[u,1.571,tint(c,1.3),-.69,0,.63]],7,M.rock,false);
      crown(rock,q,-.51,u+.119,0,.886,.632,j%3?0x8e952f:0xbd651b,5);
    }
    if(i===0){
      const hut=bank.at(-4.042,0,-.326);
      hut.box(0,3.197,0,6.682,6.43,8.435,rust,M.wood);
      pitchRoof(hut,6.682,8.435,6.394,3.776,rust,tar,salt);
      for(const side of both){
        const f=hut.at(0,0,4.23*side,side<0?PI:0);
        casement(f,q,0,5.03,1.467,1.521,salt);
        f.box(0,1.933,.085,3.98,3.862,.15,pine,M.wood);
        for(const t of both){
          f.box(2.121*t,2.011,.169,.186,4.032,.154,linen,M.paint);
          f.rod([1.895*t,3.729,.201],[.108*t,.157,.201],.126,.129,oak,M.wood,4);
        }
      }
      stockfish(bank.at(4.74,0,4.235,-.11));
      autumn(bank.at(5.58,0,-3.3),q,13.681,0xf8a422);
      autumn(bank.at(-9.123,0,-1.382),q,10.923,0xd75c13);
      barrel(bank.at(-.51,0,4.933),1.376);
    }else if(i===1){
      hall(bank.at(.367,0,-.337));
      autumn(bank.at(-6.862,0,2.74),q,11.813,0xe8631d);
      autumn(bank.at(6.881,0,-4.896),q,13.923,0xffb20c);
      stairs(bank.at(.367,0,6.821),2.437,.339,1.014,3);
    }else if(i===2){
      funicular(b,q,world);
    }else if(i===3){
      outcrop(b.at(-5.641,0,-2.287),q,6.418,5.081,6.787,0x635952);
      autumn(bank.at(5.248,0,-2.266),q,14.4,0xe36618);
      autumn(b.at(-5.636,6.226,-2.391),q,10.863,0xffb420);
      piles(b.at(-6.073,0,6.654),3.17,7.629,1.665,3);
      faering(b.at(2.184,0,10.825,1.503),world,1.052,true);
      adult(bank.at(-6.019,0,8.792,.834),1.75,ochre,slate,-1);
    }else{
      for(const s of both){
        market(bank.at(s*3.018,0,4.16),q,s>0?rust:teal);
        adult(bank.at(s*1.622,0,2.879,-.324),1.748,s>0?teal:rust,slate,s);
        autumn(bank.at(7.787*s,0,-2.92),q,s>0?14.082:12.14,s>0?0xfead11:0xdb5723);
      }
      autumn(bank.at(-.492,0,-4.01),q,10.661,0xcc6c14);
      barrel(bank.at(-6.998,0,4.194),1.187);
    }
  }

  function littleLoft(m,w,h,c,trim,sign){
    const d=sign?2.846:4.617;
    m.box(0,h*.5,0,w,h,d,c,M.wood);
    pitchRoof(m,w,d,h,w*.66,c,slate,trim,false);
    for(const s of both){
      const f=m.at(0,0,d*.5*s,s<0?PI:0);
      for(const t of both){
        ledge(f,w*.449*t,h*.51,0,.182,h,.137,trim,M.wood);
        face(f,t*w*.198,h*.714,.024,.98,h*.289,trim);
        face(f,t*w*.198,h*.714,.045,.698,h*.197,0x29465a,M.glass);
        face(f,t*w*.198,h*.714,.062,.066,h*.244,trim);
      }
      ledge(f,0,h*.246,0,w*.5,h*.492,.123,tar,M.wood);
      f.rod([0,h+.514,.082],[0,h+.514,.21],.334,.334,gold,M.light,7,true);
      if(!sign){
        f.box(0,h*.958,.681,.188,.196,1.361,tar,M.wood);
        f.rod([0,h*.956,1.295],[0,h*.413,1.295],.061,.061,pine,M.fabric,5);
        crate(f.at(0,h*.412-.827,1.295),1.154,.827,.988);
      }
    }
  }

  function warehouses(m){
    littleLoft(m.at(-2.086,0,-.41),3.915,5.449,rust,linen,false);
    littleLoft(m.at(2.086,0,.41),3.894,6.77,ochre,salt,false);
  }

  function pier(m){
    piles(m.at(0,0,0),10.768,4.394,1.192,4,0);
    for(let j=-1;j<=1;j++)
      littleLoft(m.at(3.381*j,1.186,j%2?-.21:.339),3.127,6.213-Math.abs(j)*1.472,[rust,ochre,teal][j+1],salt,true);
  }

  atlas.add("bergen",{main:bryggen,shore:fjord,barrier:warehouses,emblem:pier,
    view:{distance:57,x:2.34,height:26.41,width:43.93,angle:-.163}});
})();
