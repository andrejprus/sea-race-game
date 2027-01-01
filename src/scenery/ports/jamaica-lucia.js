(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix,stream,forms:{orb}}=k;
  const {atlas,both,rubble,ashlar,stucco,turf,face,ledge,windowBay,hip,adult,crown,sprays,relief}=k.shore;
  const {PI,sin,cos}=Math;
  const cream=0xfff0cc,teak=0x9d5736,pole=0x563325,brass=0xc5803c,gold=0xffbe29;
  const steel=0x8e9ba1,iron=0x273440,black=0x101421,green=0x008453,red=0xe3412b;
  const jade=0x137868,aqua=0x33d1cf,coral=0xe58a70,stone=0x74675b;

  // A low beach shelves into the water on the channel side. A volcanic
  // headland instead has a dark notch and short buttresses at the waterline.
  function bank(m,q,world,r,d,h,rock=false){
    const n=r>16?44:26,phase=q(0,TAU);
    const wet=rock?0x383e42:0xb78d63,dry=rock?0x887965:0xf8db9c;
    const ground=rock?0x688746:0xa2ae58;
    const plan=Array.from({length:n},(_,j)=>{
      const a=TAU*(j+q(-.15,.15))/n;
      return [cos(a),sin(a),.918+.044*sin(a*3+phase)+.021*cos(a*7)+q(-.029,.009),
        q(.74,1.15),q(-.082,.112)];
    });
    const row=(y,w,c,f=1)=>plan.map(([x,z,b,g,v])=>{
      const s=w+(b-.944)*f;
      return [r*s*x,h*(y+v*f),d*s*z,tint(c,g)];
    });
    const rim=row(.035,.944,wet),lip=row(.925,.809,dry,.7),top=row(1,.756,ground,.23);
    const bed=rim.map(([x,,z,c])=>[x*.99,-3.6,z*.99,c]);
    if(rock){
      m.skin([bed,rim,row(.19,.921,wet),row(.28,.906,0x645c54),
        row(.35,.931,stone),row(.78,.846,dry),lip],rubble,false);
    }else{
      m.skin([bed,rim,row(.21,.905,0xe7be82),row(.26,.901,dry),lip],M.sand);
    }
    m.skin([lip,top],turf);
    m.cap(top,[0,h,0,ground],turf);
    world.shoreline(m,rim,r,1);
    for(let i=0;i<n;i+=rock?2:4){
      const [x,,z]=rim[i];
      if(!rock&&z>0&&Math.abs(x)<.57*r)continue;
      const foot=m.at(x*.966,0,z*.966,Math.atan2(x,z)+q(-.24,.24));
      const b=q(.68,1.32),y=h*q(.42,1.19),c=tint(rock?stone:0xc2a177,q(.83,1.18));
      foot.turn([[-2,b*1.52,wet,0,0,.62],[y*.23,b*1.33,wet,0,0,.63],
        [y*.82,b,c,b*.21,-.37,.68],[y,b*.57,tint(c,1.13),.27,-.55,.69]],5,M.rock,false);
    }
    // Break the tidal line with a few drifts of coral and low sea grapes.
    const brush=stream(16819*r+3571*d);
    for(let i=1;i<n;i+=r<16?4:3){
      const [x,,z]=rim[i];
      if(Math.abs(x)<.463*r&&z>0)continue;
      const s=brush(.49,.97);
      crown(m,brush,.817*x,h-.071,.817*z,s,s*1.29,0x538534,5);
      const edge=m.at(x*.97,0,z*.97,Math.atan2(x,z));
      const size=brush(.331,.914);
      edge.turn([[-1,size,wet,0,0,.728],[size*.43,size,rock?0x71624e:0xd9b484,0,0,.765],
        [size*.78,.58*size,dry,.17,-.06,.741]],5,M.rock,false);
    }
    return m.at(0,h,0);
  }

  function fruit(m,hue){
    m.rod([0,.33,-.74],[0,0,0],.053,.055,0x77903c,50,5);
    for(let j=0;j<3;j++){
      for(let i=0;i<5;i++){
        const f=m.at(0,-j*.25,0,(i+j*.47)*TAU/5);
        f.turn([[0,.067,0x7d931e,0,.13],[.12,.114,hue,0,.28],
          [.37,.064,0xffdb49,0,.373],[.42,.022,pole,0,.373]],4,M.leaf);
      }
    }
    m.turn([[-.95,.016,0x792241],[-.71,.133,0xad3452],[-.48,.086,0x5b7835],
      [.23,.052,0x72933b]],5,50);
  }

  // The pseudostem leans into the light. The young rolled leaf points up
  // while older blades bend over and split on either side of the midrib.
  function banana(m,q,h,bunch=false){
    const bend=.145*h;
    m.turn([[-.46,.079*h,0x513728],[h*.29,.065*h,0x796137,bend*.56],
      [h*.68,.051*h,0x9b973e,bend*.91],[h,.032*h,0xafbd53,bend]],7,M.wood);
    const top=m.at(bend,h,0);
    top.rod([0,-.3,0],[-.074*h,.62*h,.079*h],h*.052,h*.011,0x99be42,M.leaf,5,true);
    for(let j=0;j<9;j++){
      const blade=top.at(0,-h*(j*.019),0,j*2.399+q(-.21,.21));
      const l=q(.65,.94)*h,rise=.85-.117*j,leaf=tint(j>6?0x44813a:0x68a72b,q(.76,1.21));
      const point=(t,s)=>{
        const w=s*.142*l*Math.pow(Math.sin(PI*t),.65);
        return [w+.036*l*t*t,l*((rise+.73)*t-t*t*.98)-Math.abs(w)*.36,
          l*(.49+.049*j)*t-.53*Math.abs(w)];
      };
      for(const s of both)for(let i=0;i<4;i++){
        const a=i/4,b=(i+1)/4,c=tint(leaf,(s<0?.85:1.04)+.034*i);
        const p=point(a,0),u=point(b,0),v=point(a+.023,s),w=point(b-.004,s);
        if(s<0)blade.quad(p,v,w,u,c,50);
        else blade.quad(p,u,w,v,c,50);
      }
    }
    if(bunch)fruit(top.at(0,-.38,.67),0xe9c521);
  }

  function palm(m,q,h){
    const f=h/10;
    m.turn([[-.37,.49*f,pole],[.97*f,.338*f,0x8c633e,.29*f],
      [h*.43,.24*f,0xa08357,1.57*f],[h*.81,.187*f,0xa78358,2.14*f],
      [h,.19*f,0x766332,2.08*f]],7,M.wood);
    const t=m.at(2.08*f,h,0);
    for(let j=0;j<12;j++){
      const b=t.at(0,0,0,j*2.4),l=f*q(3.14,4.76),lift=.77-j*.089;
      const node=(i,s=0)=>{
        const p=i/5,w=.19*l*sin(PI*p);
        return [s*w,l*((lift+.68)*p-1.11*p*p)-Math.abs(s)*w*.76,p*l+Math.abs(s)*w*.71];
      };
      for(const s of both)for(let i=0;i<5;i++){
        const a=node(i),u=node(i+1),v=node(i+.09,s),w=node(i+.89,s);
        const color=tint(j>7?0x326e35:0x5c972f,q(.83,1.12));
        if(s<0)b.quad(a,v,w,u,color,50);
        else b.quad(a,u,w,v,color,50);
      }
    }
    for(const s of both)orb(t,.19*f*s,-.22*f,0,.24*f,.33*f,0x887735,M.leaf,1,5);
  }

  function jetty(m,w,d,h){
    const b=Math.ceil(w/.46);
    for(let j=0;j<b;j++)
      m.box(-w/2+(j+.5)*w/b,h-.109,0,w/b-.012,.216,d,tint(teak,.88+.13*cos(j*22.71)),M.wood);
    for(const s of both){
      m.box(0,h-.34,s*(d/2-.63),w,.29,.26,pole,M.wood);
      for(let i=0;i<=Math.ceil(w/4);i++){
        const a=m.at((w-.43)*(i/Math.ceil(w/4)-.5),0,s*(d/2-.37));
        a.turn([[-2,.19,0x302d28],[.4,.201,pole],[h+.48,.19,teak],
          [h+.59,.21,cream]],6,M.wood);
      }
    }
  }

  // Rims, bevels, grooves and recessed cones are lathed about the local
  // horizontal spindle. A partial sweep gives a reflection in the shellac.
  function radial(m,n,rows,mat,from=0,to=TAU){
    const p=(j,[r,z])=>[r*cos(from+(to-from)*j/n),r*sin(from+(to-from)*j/n),z];
    for(let i=0;i<n;i++)for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j];
      m.quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),a[2],mat);
    }
  }

  function record(m,r,badge=false){
    const n=badge?24:48;
    m.rod([0,0,-r*.071],[0,0,r*.063],r,r,0x131320,M.paint,n,true);
    m.rod([0,0,0],[0,0,-r*.071],r*.95,r*.95,black,M.paint,n,true);
    for(const s of both){
      const a=m.at(0,0,r*.071*s,s<0?PI:0);
      radial(a,n,[[1,-.01,brass],[.99,.008,gold],[.963,.009,black]].map(([x,y,c])=>[x*r,y*r,c]),M.metal);
      const grooves=badge?[.78,.53]:[.93,.89,.83,.76,.72,.67,.59,.56,.47,.42];
      for(const g of grooves)radial(a,n,[[g*r,.002,0x40495e],[(g-.012)*r,.004]],M.metal);
      for(const v of [0,PI]){
        radial(a,6,[[r*.93,.019,0x8794ae],[r*.4,.017]],M.metal,v+.65,v+.83);
        radial(a,4,[[r*.91,.021,0xb0c3cd],[r*.58,.017]],M.metal,v+.89,v+.93);
      }
      a.rod([0,0,-.19],[0,0,.071],r*.37,r*.37,gold,M.paint,n,true);
      for(let j=0;j<4;j++){
        const v=j*PI/2-.632;
        for(let i=0;i<6;i++){
          const p=t=>[r*.328*cos(v+t*.21),r*.328*sin(v+t*.21),.091];
          a.tri([0,0,.091],p(i),p(i+1),j%2?green:black,M.paint);
        }
      }
      a.rod([0,0,.079],[0,0,.27],r*.082,r*.073,cream,M.metal,10,true);
    }
  }

  function stack(m){
    for(let i=0;i<3;i++){
      const box=m.at(0,5.55*i,0),c=[green,gold,red][i];
      box.box(0,2.77,0,5.63,5.53,4.2,0x522f26,M.wood);
      box.box(0,2.78,2.09,5.37,5.17,.23,black,M.fabric);
      for(const s of both){
        box.box(2.74*s,2.77,2.16,.16,5.55,.29,c,M.paint);
        box.box(0,2.77+2.67*s,2.16,5.49,.18,.29,c,M.paint);
        // Handholds, rear terminals and steel road-case corners.
        for(const z of [-1.22,1.22]){
          box.box(s*2.824,2.9,z,.044,.86,.61,iron,M.metal);
          box.box(s*2.86,2.91,z,.084,.093,.55,steel,M.metal);
        }
        for(const y of [.23,5.31])for(const z of [-1.98,2.14])
          box.box(s*2.657,y,z,.39,.39,.38,0xadb6b4,M.metal);
        box.box(s*.71,2.67,-2.14,.91,.34,.12,black);
        box.box(1.34*s,.48,2.23,2.3,.33,.15,0x38414c,M.metal);
        face(box,1.34*s,.48,2.32,2.11,.225,0x080a12);
      }
      const b=box.at(0,2.965,2.25);
      radial(b,24,[[2.295,0,iron],[2.248,.146,steel],[2.179,.197,c],[1.92,.17,iron],
        [1.79,.235,0x38444f],[1.66,.25,0x12131a],[1.57,.14,0x3a4046],[.81,.022,0x1f252d],
        [.675,.111,c],[.584,.13,iron],[.438,.29,0x56606d],[.16,.347,iron],[.026,.35]],M.metal);
      radial(b,24,[[2.152,.213,mix(c,cream,.21)],[2.026,.205]],M.light);
      b.rod([0,0,.24],[0,0,.352],.061,.059,steel,M.metal,6,true);
      for(let j=0;j<8;j++){
        const a=(j+.5)*PI/4;
        b.box(2.07*cos(a),2.07*sin(a),.21,.102,.102,.058,cream,M.metal);
      }
    }
    const horns=m.at(0,16.65,0);
    horns.box(0,1.13,0,5.21,2.26,3.8,iron,M.metal);
    for(const s of both){
      const f=horns.at(s*1.25,1.13,1.91);
      f.box(0,0,0,2.37,1.84,.12,gold,M.paint);
      for(const t of both){
        f.quad([-1.07,t*.82,.23],[1.07,t*.82,.23],[.49,t*.21,.074],[-.49,t*.21,.074],brass,M.metal);
        f.quad([t*1.07,-.82,.23],[t*1.07,.82,.23],[t*.49,.21,.074],[t*.49,-.21,.074],0xf29826,M.metal);
      }
      face(f,0,0,.077,.98,.44,black);
    }
  }

  function lamp(m,c){
    m.rod([0,0,-.8],[0,0,0],.33,.53,iron,M.metal,9);
    m.rod([0,0,-.04],[0,0,.13],.48,.44,c,M.light,9,true);
    for(const s of both)m.box(s*.49,.26,-.37,.071,.73,.11,steel,M.metal);
    m.box(0,.61,-.37,1.02,.12,.17,iron,M.metal);
  }

  function shell(m,world){
    // Steel arch with paired chords and laced cross-bracing, anchored
    // behind the speaker cabinets. The membrane sags between the ribs.
    const n=24;
    const at=(i,z,r=13)=>[r*cos(PI*i/n),12.28+r*.964*sin(PI*i/n),z];
    for(const s of both)for(const z of [-5,3]){
      const f=m.at(13*s,0,z);
      for(const a of both)f.box(.57*a,6.14,0,.28,12.28,.32,steel,M.metal);
      for(let j=0;j<8;j++){
        const u=(j%2?-.57:.57);
        f.rod([u,j*1.53,0],[-u,j*1.53+1.53,0],.091,.091,iron,M.metal,5);
      }
      f.box(0,.4,0,1.73,.8,1.35,iron,M.metal);
    }
    for(let i=0;i<n;i++){
      for(const z of [-5,3]){
        for(const r of [12.42,13.55])
          m.rod(at(i,z,r),at(i+1,z,r),.151,.151,steel,M.metal,7);
        const inside=i%2?12.42:13.55;
        m.rod(at(i,z,inside),at(i+1,z,25.97-inside),.079,.079,steel,M.metal,5);
      }
      m.rod(at(i,3,13.54),at(i,-5,13.54),.12,.12,iron,M.metal,6);
      const c=[red,gold,green,cream][Math.floor(i/2)%4];
      for(const [z,u] of [[-5,-1],[-1,3]]){
        const p=(j,v)=>at(j,v,v===-1?12.88:13.46);
        m.quad(p(i,z),p(i,u),p(i+1,u),p(i+1,z),c,M.fabric);
      }
      if(i%2===1){
        const [x,y,z]=at(i,3.13,12.42);
        lamp(m.at(x,y-.56,z,.14*cos(i)),i%4===1?0xffba39:0xfff0bf);
      }
    }
    for(const s of both){
      const mast=m.at(13*s,0,3);
      mast.rod([0,11.8,0],[0,22.72,0],.136,.069,iron,M.metal,7,true);
      // A folded fabric pennant flying outside the sound wall.
      const cloth=world.move(mast.at(0,22.42,0),t=>[0,0,0,.19*sin(1.64*t+s),0,.031*sin(2.14*t)]);
      const p=(i,t)=>[s*i*.493,-t*2.42-i*.051+.09*sin(i*1.4),.072*i*cos(1.19*i+.82*t)];
      for(let j=0;j<3;j++)for(let i=0;i<7;i++)
        cloth.quad(p(i,j/3),p(i+1,j/3),p(i+1,(j+1)/3),p(i,(j+1)/3),[green,gold,red][j],M.flag);
    }
  }

  function band(m,q){
    // Mixing desk with twin decks, faders, VU bars, a keyboard and
    // angled monitor cabinets. The drum kit is a separate instrument riser.
    m.box(0,.73,0,5.24,1.46,1.57,0x283244,M.metal);
    m.box(0,1.47,0,5.49,.1,1.89,steel,M.metal);
    for(const s of both){
      const platter=m.at(s*1.49,1.52,0);
      platter.turn([[0,.693,iron],[.086,.679,black],[.09,.24,red]],16,M.metal);
      platter.box(.588,.201,.032,.072,.097,.96,black,M.metal);
      m.box(s*1.92,.86,.822,.95,.373,.13,black);
      for(let j=0;j<6;j++)face(m,s*1.92+(j-2.5)*.136,.851,.894,.071,.19,j===5?red:gold,M.light);
    }
    for(let j=-5;j<=5;j++){
      const x=j*.121;
      m.box(x,1.54,0,.036,.034,.785,black);
      m.box(x,1.61,q(-.29,.29),.083,.112,.103,j%3?cream:red,M.paint);
      m.box(x*1.97,.28+q(.08,.34),.823,.142,q(.31,.59),.095,[green,gold,red][Math.abs(j)%3],M.light);
    }
    adult(m.at(0,0,-1.16),1.96,red);
    for(const s of both){
      const f=m.at(s*4.52,0,.26,-s*.34);
      f.box(0,.39,0,2.127,.77,1.31,iron,M.fabric);
      f.box(0,.455,.661,1.94,.39,.075,black,M.metal);
      f.box(0,.431,.708,.53,.114,.037,gold,M.light);
    }
    const drums=m.at(-4.23,0,-3.3,.42);
    drums.box(0,.28,0,3.65,.56,3.01,pole,M.wood);
    drums.rod([0,1.33,-.32],[0,1.33,.71],.784,.783,red,M.paint,15,true);
    drums.rod([0,1.33,.68],[0,1.33,.76],.71,.71,cream,M.fabric,15,true);
    for(const s of both){
      const d=drums.at(s*.533,1.89,.43);
      d.turn([[0,.443,iron],[.13,.442,red],[.562,.443,steel],[.61,.39,cream]],10,M.metal);
      const cymbal=drums.at(s*1.24,.56,-.11);
      cymbal.turn([[0,.29,iron],[.12,.043,steel],[2.436,.032,steel]],6,M.metal);
      cymbal.turn([[2.166,.51,brass],[2.21,.5,gold],[2.31,.123,brass]],12,M.metal);
    }
    adult(drums.at(0,.56,-.83),1.871,gold);
    const keys=m.at(4.32,0,-2.39,-.44);
    adult(keys.at(0,0,-.61),1.82,green);
    for(const s of both)keys.rod([s,-.01,0],[-s,1.06,0],.067,.067,iron,M.metal,5);
    keys.box(0,1.12,0,2.69,.184,.69,cream,M.paint);
    for(let j=0;j<17;j++)if(j%7!==2&&j%7!==6)keys.box((j-8)*.144,1.24,.13,.073,.12,.414,black);
  }

  function soundSystem(m,q,world){
    const deck=bank(m,q,world,21.74,16.9,1.63);
    for(const s of both){
      palm(deck.at(s*12,0,-6,s*.51),q,11.54);
      for(let j=0;j<3;j++)banana(deck.at(s*(13.9+j*.63),0,j*3.59-3.52,s*1.24),q,5.81-j*.48,j===2);
    }
    deck.box(0,.67,1,27.7,1.4,16.3,0x724532,M.wood);
    for(let i=0;i<39;i++)
      deck.box(0,1.421,1+(i-19)*.417,27.84,.14,.407,tint(teak,q(.85,1.14)),M.wood);
    const stage=deck.at(0,1.49,0);
    shell(stage,world);
    for(const s of both)stack(stage.at(10.21*s,0,5.41,s*.094));
    stage.box(0,9.13,-4.88,25.35,18.32,.56,0x193e34,M.wood);
    for(let i=-6;i<=6;i++){
      const x=i*1.91;
      stage.box(x,8.78,-4.54,1.69,17.41,.18,i%2?0x20503b:0x133b36,M.wood);
      stage.box(x,8.78,-4.416,.093,17.46,.079,gold,M.paint);
    }
    // The back of the stage is visible from the bend too. A loading
    // gallery gives access to the lighting truss and the motor service bay.
    const back=stage.at(0,0,-5.168,PI);
    for(let i=-4;i<=4;i++){
      const x=i*2.896;
      back.box(x,9,0,.26,18.26,.34,teak,M.wood);
      if(i<4){
        const c=[red,gold,green,gold][(i+4)%4];
        back.box(x+1.448,15.46,.13,2.571,5.21,.117,c,M.paint);
        back.tri([x+.192,12.86,.211],[x+2.704,12.86,.211],[x+1.448,17.71,.211],black,M.paint);
        windowBay(back,x+1.448,9.88,.17,1.94,2.519,cream,0x174854);
        back.box(x+1.448,7.23,1.637,2.912,.073,.086,steel,M.metal);
      }
      back.box(x,6.574,1.637,.113,1.366,.122,iron,M.metal);
      back.rod([x,4.031,0],[x,5.921,1.508],.136,.129,teak,M.wood,5);
    }
    back.box(0,5.967,.884,24.21,.281,1.76,teak,M.wood);
    for(const s of both){
      ledge(back,4.27*s,2.065,.149,5.331,4.133,.168,iron,M.metal);
      for(let j=0;j<14;j++)face(back,4.27*s,.221+j*.263,.34,5.12,.184,steel,M.metal);
      for(const z of [-.11,.831])back.box(s*4.27,4.311,z,5.62,.218,1.213,cream,M.paint);
      for(let j=0;j<3;j++)crate(back.at(8.344*s,1.097*j,1.109));
    }
    back.ladder(-.26,1.774,.041,5.994);
    for(const s of both)for(const z of [-4.6,3.23])
      stage.box(s*6.79,4.01,z,.42,8.01,.44,teak,M.wood);
    stage.box(0,6.82,0,14.7,.45,10.96,pole,M.wood);
    stage.box(0,6.44,5.43,14.62,2.624,.19,0x044b3d,M.paint);
    for(const s of both)stage.box(0,6.44+1.29*s,5.56,14.74,.139,.24,gold,M.light);
    relief(stage.at(-2.436,5.62,5.57),"JAMA",1.651,cream,M.light,1.108);
    relief(stage.at(1.872,5.62,5.57),"I",1.651,cream,M.light,.849);
    relief(stage.at(4.703,5.62,5.57),"CA",1.651,cream,M.light,1.108);
    for(let i=-4;i<=4;i++)lamp(stage.at(1.51*i,4.49,5.3),i%2?gold:cream);
    band(stage.at(0,0,5.72),q);
    // The flywheel is cable-braced behind its hub. A fixed stylus reaches
    // the outer groove while the highlights and painted label turn below it.
    const hub=stage.at(0,14.96,5.24);
    hub.rod([0,0,-10.26],[0,0,.27],.724,.724,steel,M.metal,12);
    for(const s of both){
      hub.rod([0,0,-1.26],[s*6.65,-7.95,-1.94],.3,.3,iron,M.metal,7);
      hub.rod([0,0,-1.26],[s*7.44,7.36,-2.33],.112,.112,steel,M.metal,6);
    }
    record(world.move(hub,t=>[0,0,0,0,0,-t*.849]),6.7);
    hub.rod([6.83,6.36,-2.2],[6.83,6.36,1.226],.51,.459,gold,M.metal,14,true);
    hub.rod([6.83,6.36,1.1],[5.16,1.63,1.1],.148,.168,cream,M.metal,7);
    hub.rod([5.16,1.63,1.1],[4.3,.989,1.1],.226,.347,red,M.paint,7,true);
    hub.rod([4.3,.989,1.1],[4.3,.989,.502],.092,.043,steel,M.metal,6);

    jetty(m.at(0,0,12.32),22.59,6.49,1.571);
    for(let i=0;i<7;i++)deck.box(0,.114+i*.207,11.32-.349*i,7.71,.23,.391,teak,M.wood);
    for(const s of both){
      const f=m.at(8.27*s,1.571,12.37);
      for(let j=0;j<6;j++){
        adult(f.at(s*(j%3-1)*1.287,0,1.967*Math.floor(j/3)-1,q(2.64,3.61)),
          q(1.61,1.992),[cream,green,gold,red,aqua,coral][j],iron,j%2?-1:1);
      }
      for(const z of [-1.66,1.18]){
        const b=deck.at(12.99*s,0,6.96+z);
        crown(b,q,0,.374,0,1.57,1.43,0x448326,6);
        sprays(b,0,.374,0,1.61,1.5,0x89a632,13);
      }
    }
    m.ladder(5.71,15.63,-.44,1.571);
  }

  function cottage(m,w,d,h,wall,roof){
    m.box(0,h*.5-.24,0,w,h+.48,d,wall,stucco);
    m.box(0,h-.097,0,w+.57,.23,d+.57,cream,M.wood);
    hip(m,0,h,0,w+.76,d+.76,h*.42,w*.34,roof,M.paint);
    for(const s of both){
      windowBay(m,w*.311*s,1.66,d*.5+.011,w*.179,1.55,cream,0x35616b);
      const side=m.at(s*(w/2+.011),0,0,s*PI/2);
      windowBay(side,0,1.66,0,d*.28,1.56,cream,0x275360);
    }
    ledge(m,0,1.17,d*.5,1.23,2.38,.056,cream,M.wood);
    ledge(m,0,1.09,d*.5+.058,.998,2.28,.074,jade,M.wood);
    m.box(.337,1.02,d*.5+.193,.115,.115,.12,gold,M.metal);
    for(const s of both)m.box(s*w*.452,1.38,d*.5+1.414,.159,3.54,.162,cream,M.wood);
    for(let i=0;i<11;i++){
      const x=w*(i/11-.5),u=x+w/11,c=i%2?roof:cream;
      m.quad([x,3.36,d*.5],[x,2.77,d*.5+1.72],[u,2.77,d*.5+1.72],[u,3.36,d*.5],c,M.fabric);
      face(m,(u+x)*.5,2.626,d*.5+1.72,w/11,.29,c,M.fabric);
    }
  }

  function market(m,q){
    for(const s of both){
      const a=m.at(s*3.812,0,0,-s*.162);
      cottage(a,7.19,4.84,3.89,s<0?0xfdc249:0x28a38a,s<0?red:jade);
      a.box(0,.569,4.26,6.12,1.126,1.025,teak,M.wood);
      for(const x of [-2,0,2]){
        a.box(x,1.19,4.26,1.862,.147,.986,0xba7442,M.wood);
        for(let j=0;j<5;j++){
          const r=q(.149,.238);
          a.at(x+(j-2)*.34,1.262,q(4.09,4.43)).turn([[0,r*.59,gold],[r,r,x<0?green:gold],
            [r*1.71,r*.68,x<0?0x90ad20:0xffae0e]],5,M.leaf);
        }
      }
      fruit(a.at(s*2.08,2.383,3.994),0xfebd21);
      adult(a.at(-1.06,0,3.19),1.767,gold);
    }
  }

  function beacon(m,world){
    m.turn([[-.1,2.56,stone],[.42,2.47,cream],[.52,2.01,cream]],16,ashlar);
    for(let j=0;j<5;j++){
      const z=2.01-j*.122,c=j%2?red:cream;
      m.turn([[.51+2.24*j,z,c],[.51+2.24*(j+1),z-.122,c]],18,stucco,true,false);
      const f=m.at(0,0,0,j*.57);
      if(!j)ledge(f,0,1.11,z-.1,.81,2.17,.16,iron,M.wood);
      else windowBay(f,0,1.61+2.24*j,z-.047,.53,1.06,iron,0x465965,false);
    }
    m.turn([[11.64,1.45,red],[11.95,2,cream],[12.28,2.09,cream],
      [12.42,1.24,iron],[12.75,1.22,iron]],16,stucco);
    m.turn([[14.22,1.343,iron],[14.5,1.41,red],[15.211,.352,red],[15.694,.09,gold]],16,M.metal);
    for(let i=0;i<12;i++){
      const a=m.at(0,0,0,i*TAU/12);
      a.box(0,13.486,1.169,.092,1.637,.092,iron,M.metal);
      a.box(0,12.79,1.941,.07,1.1,.07,iron,M.metal);
      a.rod([0,13.33,1.941],[.97,13.33,1.681],.063,.063,red,M.metal,5);
    }
    const lens=world.move(m.at(0,13.46,0),t=>[0,0,0,t*TAU/10]);
    lens.turn([[-.71,.66,iron],[.76,.66,iron]],10,M.metal);
    lens.rod([0,0,.49],[0,0,.92],.48,.597,0xfffcdd,M.light,12,true);
  }

  function crate(m){
    m.box(0,.5,0,1.74,1,1.09,0xb57b3d,M.wood);
    for(const s of both){
      m.box(s*.744,.51,0,.135,1.08,1.14,0xe4b576,M.wood);
      for(const y of [.23,.47,.71])face(m,0,y,.551,1.344,.042,pole);
    }
    face(m,.14,.53,.564,.67,.39,green,M.paint);
  }

  function raft(m,world){
    const b=world.move(m,t=>[.37*sin(.46*t),.013,.16*sin(.59*t),.048*sin(.52*t)],
      {beam:1.75,length:8.43,draft:.18});
    for(let j=-4;j<=4;j++){
      const z=(j%3)*.07;
      b.rod([j*.211,0,-4.22+z],[j*.211,0,4.22-z],.109,.111,j%2?0xa78a41:0xd9b552,M.wood,7,true);
    }
    for(const z of [-3.61,-2.14,-.94,.39,2.14,3.61])b.box(0,.11,z,1.99,.129,.124,pole,M.wood);
    adult(b.at(0,.123,-2.78),1.87,cream);
    b.rod([-.73,2.51,-3.96],[-1.28,-.43,-1.16],.05,.05,teak,M.wood,5);
    for(let j=0;j<3;j++)crate(b.at(0,.153,-.81+j*1.21));
    fruit(b.at(.18,1.08,2.57),0x94b635);
  }

  function portAntonio(m,q,i,world){
    const top=bank(m,q,world,[15.44,14.51,13.64,15.46,13.7][i],[11.46,8.52,12.52,8.86,9.41][i],
      [1.32,1.26,2.49,1.34,1.54][i],i===2);
    if(i===0){
      market(top.at(0,0,-2.03),q);
      palm(top.at(4.76,0,-4.78,-1.17),q,11.31);
      for(const s of both)banana(top.at(8.47*s,0,1.03,-s*.33),q,5.98,true);
    }else if(i===1){
      for(let j=0;j<6;j++){
        const a=top.at(-8.27+j*3.18,0,q(-2.8,2.82),q(-1.3,1.3));
        banana(a,q,q(4.36,7.04),j%2===0);
      }
      palm(top.at(-2.31,0,-4.41,1.23),q,12.31);
      raft(m.at(.73,0,10.48,1.53),world);
    }else if(i===2){
      beacon(top.at(-2.13,0,0),world);
      cottage(top.at(4.28,0,-.11,-.236),5.08,4.62,3.49,cream,red);
      banana(top.at(-6.48,0,1.13),q,5.04,true);
      banana(top.at(5.27,0,-3.16),q,5.47);
      palm(top.at(7.21,0,-1.27,-1.51),q,9.11);
    }else if(i===3){
      // The wharf derrick slews its load out over the waiting berth.
      cottage(top.at(-3.62,0,-1.02),8.06,6.31,4.81,0xd18c52,jade);
      jetty(m.at(.6,0,7.38),18.62,5.48,1.369);
      const crane=top.at(4.28,0,4.17);
      crane.turn([[0,1.41,iron],[.86,1.09,iron],[1.23,.414,teak],[10.78,.256,teak],[11.04,.28,gold]],9,M.wood);
      const jib=world.move(crane,t=>[0,0,0,-.413+.488*sin(.66*t)]);
      jib.rod([0,1.42,0],[0,7.31,5.79],.232,.177,teak,M.wood,8);
      jib.rod([0,10.81,0],[0,7.31,5.79],.061,.061,iron,M.metal,6);
      for(const s of both)crane.rod([0,10.81,0],[3*s,.09,-3.47],.067,.067,iron,M.metal,6);
      const load=jib.at(0,2.81,5.79);
      crate(load);
      for(const s of both)load.rod([s*.72,.87,0],[0,1.59,0],.059,.059,iron,M.metal,6);
      jib.rod([0,7.31,5.79],[0,4.4,5.79],.042,.042,iron,M.metal,6);
      for(let j=0;j<6;j++)crate(m.at(-5.96+2.04*(j%3),1.37+1.08*Math.floor(j/3),7.046));
      adult(m.at(.33,1.37,7.12),1.88,gold);
      for(const s of both)banana(top.at(s*8.46,0,-.17),q,6.09,true);
      palm(top.at(4.82,0,-3.09,-.44),q,10.2);
    }else{
      // Beach kitchen and a pair of steel drum grills.
      const shed=top.at(3.21,0,-.46,-.24);
      cottage(shed,7.71,5.36,3.96,0xefa837,green);
      shed.box(0,3.269,4.421,4.114,.957,.15,red,M.paint);
      relief(shed.at(.081,2.948,4.517),"JERK",.691,cream);
      for(const s of both){
        banana(top.at(-6,0,s*2.81),q,5.8,true);
        const drum=top.at(-2.52,0,s*1.62,.44);
        for(const x of both){
          drum.box(.701*x,.47,0,.111,.96,.371,iron,M.metal);
          drum.rod([0,1.06,0],[.96*x,1.06,0],.462,.462,x<0?iron:black,M.metal,9,true);
        }
        drum.box(0,1.14,.47,1.33,.102,.136,brass,M.metal);
        drum.box(-.621,1.47,-.047,.204,.814,.204,black,M.metal);
      }
      palm(top.at(-7.31,0,-1.81,-2.63),q,9.91);
      palm(top.at(.71,0,-4.34,-1.91),q,10.71);
      adult(top.at(-.69,0,1.06,-.693),1.756,cream);
    }
  }

  function drum(m){
    m.turn([[0,2.32,pole],[.29,2.49,teak],[.47,2.26,brass],[2.37,1.32,teak],[2.58,1.33,pole],
      [3.71,2.28,teak],[5.06,2.84,0x9b4726],[6.26,2.934,teak]],18,M.wood);
    for(const [h,c] of [[5.47,green],[5.72,gold],[5.97,red],[6.22,pole],[6.47,cream]])
      m.turn([[h,3.11,c],[h+.25,3.11,c]],18,M.fabric,true,h===6.47);
    for(let i=0;i<16;i++){
      const a=m.at(0,0,0,i*TAU/16);
      for(const s of both){
        a.rod([0,2.48,1.41],[.521*s,4.87,2.873],.083,.076,cream,M.fabric,5);
        a.rod([.521*s,4.87,2.873],[.571*s,6.35,3.136],.075,.071,cream,M.fabric,5);
      }
    }
    for(const s of both){
      m.rod([-.31*s,6.63,.18*s],[4.19*s,9.39,.18*s],.184,.157,teak,M.wood,7,true);
      orb(m,4.19*s,9.39,.18*s,.39,.39,cream,M.fabric,1,6);
    }
  }

  atlas.add("jamaica",{
    main:soundSystem,shore:portAntonio,emblem:drum,
    barrier(m){
      m.turn([[0,1.48,iron],[.34,1.38,gold],[.58,.81,iron],[1.51,.49,steel]],12,M.metal);
      record(m.at(0,4.71,0),4.09,true);
    },
    // Keep both pennants inside the frame through the preview camera arc.
    view:{distance:66,x:4.73,width:43.9,height:30.25}
  });

  // The Soufrière skyline seen from the sea, with the narrow Petit Piton
  // on the north side and the broader, slightly higher Gros Piton opposite.
  // Continue the same eroded ribs down through the forest to the foreshore.
  function piton(m,q,h,r,steep,detail=1,world){
    const n=[9,16,23][detail],lean=steep?-.193:.245;
    const forest=steep?0x438340:0x65943d;
    const phase=q(0,TAU);
    const plan=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.18,.18))/n;
      const fluting=.891+.13*cos(a*5+phase)+q(-.157,.081);
      return [cos(a),sin(a),fluting,q(-.051,.045),q(.79,1.14)];
    });
    const contour=(y,w,c)=>{
      const t=y/h;
      return plan.map(([x,z,b,f,g])=>{
        const s=r*b*w*q(.861,1.118);
        const rock=b<.85&&t>.18&&t<.84;
        return [s*x+lean*r*(t*.8+.28*sin(5*t)),y+f*h*(.16+.63*sin(PI*t)),
          s*z*.91+t*.061*r,tint(rock?mix(c,0x645f55,.87):c,g)];
      });
    };
    const rim=contour(0,1.029,0x464444),coast=contour(h*.081,.965,0x676258);
    if(world){
      world.shoreline(m,rim,r,1);
      const base=rim.map(([x,,z,c])=>[x,-3.38,z,c]);
      m.skin([base,rim,coast],rubble,false);
    }else m.skin([rim,coast],M.rock,false);
    const rows=[coast];
    const levels=steep?[[.18,.847],[.32,.727],[.49,.62],[.68,.514],[.8,.426],[.89,.312],[.973,.142]]
      :[[.18,.908],[.32,.783],[.46,.658],[.61,.544],[.73,.411],[.886,.273],[.968,.168]];
    for(const [t,w] of levels){
      rows.push(contour(t*h,w,mix(0x1d582e,forest,t)));
    }
    // Rain gullies expose the core of each spire in long narrow strips.
    // Where the slope relents the upper edge carries a crest of leaf crowns.
    for(let j=1;j<rows.length;j++){
      for(let i=0;i<n;i++){
        const b=(i+1)%n;
        const a=rows[j-1][i],u=rows[j][i],v=rows[j][b],w=rows[j-1][b];
        const scar=detail&&(plan[i][2]<.786||plan[b][2]<.801)&&j>=2&&j<=5;
        const material=scar?M.rock:detail?50:turf;
        const color=scar?mix(a[3],0x947b62,.637):a[3];
        m.tri(a,u,v,color,material);
        m.tri(a,v,w,mix(color,w[3],.356),material);
      }
    }
    m.cap(rows.at(-1),[lean*r*.57,h,.061*r,forest],turf);
    if(!detail)return;
    const density=detail===1?8:18;
    for(let i=0;i<density;i++){
      const level=1+(i*5+Math.floor(i/6))%6;
      const [x,y,z,c]=rows[level][(i*7+level)%n];
      const width=r*q(.12,.178)*(1-level*.041);
      const leaf=mix(c,forest,q(.39,.91));
      crown(m,q,x,y,z,width,width*q(.92,1.54),leaf,5);
    }
    for(let i=0;i<n;i+=2){
      const j=(i+1)%n;
      const wall=(level,dist,side)=>{
        const a=rows[level][i],b=rows[level][j];
        const mixCoord=axis=>a[axis]+side*(b[axis]-a[axis]);
        return [mixCoord(0)*dist,mixCoord(1),mixCoord(2)*dist];
      };
      for(let k=1;k<7;k++){
        const ridge=l=>wall(l,1.07+.211*sin(l*PI/7),.471);
        const edge=(l,t)=>wall(l,.953,t);
        const c=tint(k>4?0x648942:0x5d6452,1.05+.19*cos(i*2.623));
        m.quad(edge(k,-.177),edge(k+1,-.177),ridge(k+1),ridge(k),c,M.rock);
        m.quad(ridge(k),ridge(k+1),edge(k+1,1.201),edge(k,1.201),tint(c,.704),M.rock);
        if(k===6)m.tri(edge(7,-.177),edge(7,1.201),ridge(7),forest,50);
      }
    }
    for(let i=0;i<n;i+=3){
      const [x,,z]=coast[i],s=q(.117,.246)*r,cap=q(.135,.435)*h;
      const face=m.at(x*.868,0,z*.868,Math.atan2(x,z));
      face.turn([[-.83,s,0x454239],[.61,s*.89,stone,.16,0,.81],
        [cap*.63,s*.71,0x736d59,-.15,-.34*s,.78],[cap,s*.44,0x567138,-.18,-s,.52]],5,rubble,false);
    }
  }

  // A pierced copper cage around a blown-glass shade. Pivot at the chain's
  // ceiling attachment so the lower finial follows the same pendulum arc.
  function pendant(m,s,c,ornate=true){
    const n=ornate?12:7;
    const row=(y,r,col)=>[y*s,r*s,col];
    m.turn([row(-.41,.63,brass),row(-.291,.62,gold),row(-.22,.19,brass),
      row(-.12,.129,iron),row(.067,.093,iron)],n,M.metal);
    m.turn([row(-1.946,.22,c),row(-1.559,.612,c),row(-.839,.694,0xffda73),
      row(-.381,.521,c)],n,M.light);
    m.turn([row(-2.349,.051,brass),row(-2.213,.156,gold),row(-2.061,.103,brass),
      row(-1.921,.411,brass),row(-1.824,.499,gold)],n,M.metal);
    if(!ornate)return;
    for(let i=0;i<8;i++){
      const f=m.at(0,0,0,i*PI/4);
      const p=(y,z)=>[0,y*s,z*s];
      for(const [y,z,u,w] of [[-.35,.563,-.83,.719],[-.83,.719,-1.57,.641],[-1.57,.641,-1.886,.416]]){
        f.rod(p(y,z),p(u,w),.036*s,.036*s,brass,M.metal,5);
      }
    }
    for(const [y,w] of [[-.861,.73],[-1.561,.659]])
      m.turn([row(y-.034,w,brass),row(y+.037,w,gold)],12,M.metal,true,false);
  }

  function suspension(m,world){
    // Curved hand rails follow a slightly cambered walkway. Each hanger is
    // cut to meet the cable at the same station as its deck post.
    const n=20;
    const arch=t=>.71*(1-t*t);
    const rope=t=>2.14+3.038*t*t;
    const p=(i,y,z)=>[i*.619,y(i/10),z];
    for(let i=-10;i<10;i++){
      const t=(i+.5)/10;
      m.box(t*6.19,arch(t)-.143,0,.624,.29,2.77,i%2?0xa8663d:teak,M.wood);
      for(const s of both){
        const z=1.309*s;
        for(const [rise,b,c] of [[-.32,.17,pole],[.68,.046,gold],[1.18,.083,teak]]){
          const a=t=>arch(t)+rise;
          m.rod(p(i,a,z),p(i+1,a,z),b,b,c,M.wood,6);
        }
        m.rod(p(i,rope,z),p(i+1,rope,z),.083,.083,brass,M.metal,6);
        if(i%2===0){
          m.rod(p(i,arch,z),p(i,rope,z),.044,.044,iron,M.metal,5);
          m.box(i*.619,arch(i/10)+.47,z,.113,1.49,.112,pole,M.wood);
        }
      }
    }
    for(const s of both)for(const z of [-1.309,1.309]){
      const f=m.at(6.191*s,0,z);
      f.turn([[-.49,.21,pole],[4.89,.156,teak],[5.28,.197,brass],[5.541,.078,gold]],7,M.wood);
    }
    for(let j=-1;j<=1;j++){
      const scale=j===0?2.45:1.393,drop=j===0?.85:.509;
      const hook=m.at(j*3.25,arch(j*3.25/6.19)-.394,.913);
      const lamp=world.move(hook,t=>[0,0,0,.129*sin(.793*t+j),.067*sin(1.471*t+j),
        .128*sin(Math.sqrt(9.81/(drop+1.23*scale))*t+j*.69)]);
      lamp.rod([0,.137,0],[0,-drop,0],.059,.063,iron,M.metal,6);
      pendant(lamp.at(0,-drop,0),scale,j?0xff831d:0xff9d24);
    }
    adult(m.at(-2.18,arch(-2.18/6.19),-.181,1.41),1.741,cream);
  }

  function flowers(m,q,w){
    m.box(0,.27,0,w,.53,.614,0x90472c,M.wood);
    m.box(0,.521,0,w+.089,.103,.694,0xc67341,M.wood);
    for(let i=-1;i<=1;i++){
      const x=i*.292*w;
      crown(m,q,x,.669,.146,w*.207,.488,0x3f742c,5);
      sprays(m,x,.659,.276,w*.242,.489,0xd5355c,6);
    }
  }

  function suite(m,q,s,w,pool,bridge){
    // The sea-facing side stays open. Sliding jalousies fold against the
    // end walls, leaving a clear line past the bed to the infinity lip.
    const half=w*.5,back=-4.14;
    m.box(0,2.16,-2.698,w,4.32,2.88,coral,stucco);
    for(const t of both){
      const side=m.at(half*t,0,-2.58,t*PI/2);
      windowBay(side,0,2.06,.013,1.42,2.336,cream,0x314d52);
      const room=m.at(t*half*.53,0,-1.25);
      ledge(room,0,1.78,0,3.54,3.47,.14,pole,M.wood);
      face(room,0,1.79,.154,3.23,3.151,0x356162,51);
      for(let i=-1;i<=1;i++)
        room.box(i*.81,1.81,.184,.078,3.26,.058,teak,M.wood);
      room.box(0,2.64,.188,3.34,.103,.085,teak,M.wood);
      if(!bridge||t===s){
        const panel=m.at((half-.227)*t,0,-1.31,-t*.159);
        panel.box(0,1.842,1.327,.12,3.66,2.741,pole,M.wood);
        for(let j=0;j<10;j++)
          panel.box(.064*t,.313+.335*j,1.36,.137,.178,2.543,teak,M.wood);
      }
      const rear=m.at(t*w*.236,0,back-.015,PI);
      windowBay(rear,0,2.04,0,1.741,2.47,cream,0x2a545a);
    }
    const bed=m.at(1.598*s,0,.71);
    bed.box(0,.33,0,3.331,.651,2.41,pole,M.wood);
    bed.box(0,.793,0,3.39,.309,2.463,cream,M.fabric);
    bed.box(0,.94,.658,3.456,.147,.791,0x36b5ae,M.fabric);
    for(const t of both)bed.box(t*.741,1.047,-.722,1.21,.227,.732,0xfff7dc,M.fabric);
    m.box(0,4.03,1.124,w-.019,.363,5.714,0x764331,M.wood);
    m.box(0,3.945,3.914,w+.15,.322,.293,cream,M.wood);
    for(const t of both){
      const pole=m.at(t*(half-.24),0,3.88);
      pole.turn([[0,.242,stone],[.42,.28,cream],[.67,.164,teak],
        [3.39,.139,teak],[3.77,.223,cream],[4.313,.236,teak]],7,M.wood);
      pole.rod([0,2.91,0],[-t*.91,3.91,0],.117,.103,teak,M.wood,5);
    }
    // A clipped ellipse lets each pool bulge out beyond the room.
    const u=half+.19;
    const row=(y,depth,c)=>[
      [u,y,back-.23,c],
      ...Array.from({length:13},(_,i)=>[u*cos(i*PI/12),y,3.133+depth*sin(i*PI/12),c]),
      [-u,y,back-.23,c]
    ];
    const lip=row(0,2.94,cream),soffit=row(-.652,2.73,stone);
    const trim=row(-.161,2.94,0xffdca1);
    m.skin([soffit,row(-.509,2.912,0xd7b38c),trim],stucco,false);
    m.skin([trim,lip],M.light,false);
    m.cap(soffit,[0,-.652,0,stone],stucco,true);
    m.cap(lip,[0,0,0,cream],stucco);
    if(pool){
      const c=s<0?0x0daba9:0x19889c;
      const rim=(y,d,r,hue)=>Array.from({length:11},(_,i)=>{
        const a=i*PI/10;
        return [r*cos(a),y,3.229+d*sin(a),hue];
      });
      const top=rim(.672,2.811,half-.16,aqua);
      m.skin([rim(.01,2.84,half-.133,c),rim(.563,2.834,half-.145,c),top],M.glass,false);
      const water=rim(.56,2.852,half-.125,aqua);
      m.skin([water,rim(.637,2.852,half-.125,aqua)],M.light,false);
      for(let i=0;i<10;i++)
        m.tri(top[i+1],top[i],[0,.672,3.229],aqua,M.glass);
      m.box(0,.33,3.211,w-.309,.672,.193,c,M.glass);
    }else{
      for(let j=0;j<12;j++){
        const a=lip[j+1],b=lip[j+2];
        m.box(a[0],.563,a[2],.109,1.123,.111,teak,M.wood);
        m.rod([a[0],1.085,a[2]],[b[0],1.085,b[2]],.084,.084,teak,M.wood,5);
      }
      flowers(m.at(s*(half-.983),0,3.968,s*.31),q,1.64);
    }
    if(!bridge){
      const shade=m.at(-1.95*s,0,.681);
      shade.turn([[0,.437,brass],[.084,.442,teak],[.674,.121,teak],
        [.76,.612,brass],[.851,.62,teak]],9,M.wood);
      pendant(shade.at(0,3.88,0),.573,0xffbf42,false);
    }
  }

  function villa(m,q,s){
    const floors=s<0?4:5;
    m.box(0,1.37,.153,10.48,3.26,9.78,0x69584c,rubble);
    m.box(0,2.78,.41,10.77,.296,10.018,cream,ashlar);
    for(let j=0;j<floors;j++){
      const room=m.at(0,3.41+j*4.32,2.193-j*.697);
      suite(room,q,s,10.394-.338*j,j%2===0,j===3);
    }
    const roof=m.at(0,3.41+4.32*floors,2.193-(floors-1)*.697);
    roof.box(0,.07,0,10.871,.296,9.23,cream,M.wood);
    hip(roof,0,.19,0,11.38,9.7,3.217,4.57,jade,M.metal);
    roof.box(0,3.39,0,2.446,.179,.31,brass,M.metal);
    for(const side of both)for(const z of both){
      const h=3.41+4.32*floors+1.093+(side*z>0?1.477:0);
      const pillar=m.at(side*5.28,0,z*3.481-.079+(z===1&&side===-s?1.146:0));
      pillar.turn([[-.52,.829,stone],[2.5,.861,stone],[h-1.09,.61,0x988475],
        [h-.57,.636,0xac9580],[h,.401,stone]],7,rubble,false);
      pillar.turn([[h-.056,.479,brass],[h+.227,.477,cream],[h+.686,.099,brass]],7,M.metal);
      if(z===1)for(let j=0;j<floors;j++){
        const y=4.097+j*4.32;
        pillar.box(0,y,.628,.491,.921,.318,teak,M.wood);
        pillar.box(0,y,.801,.293,.687,.12,0xffbe6a,M.light);
      }
    }
  }

  function skiff(m,world,sail=false){
    const deck=world.move(m,t=>[.105*sin(.68*t),.05,.036*cos(.741*t),.027*sin(.794*t)],
      {beam:sail?3.81:1.98,length:7.88,draft:.431});
    function hull(a,w){
      const shape=[[-.61,-3.69],[.61,-3.69],[.96,-2.14],[1,.89],
        [.76,2.38],[.031,4.14],[-.031,4.14],[-.76,2.38],[-1,.89],[-.96,-2.14]];
      const ring=(y,b,c)=>shape.map(([x,z])=>[x*b*w,y+.028*z*z,z*b,c]);
      const rail=ring(.69,1,cream);
      a.skin([ring(-.73,.744,0x762928),ring(-.11,.932,0x184854),ring(.32,.983,jade),
        ring(.398,.99,cream),ring(.52,.993,coral),rail],M.paint,false);
      a.skin([rail,ring(.69,.921,teak),ring(.263,.844,pole)],M.wood,false);
      a.cap(ring(.262,.844,teak),[0,.262,0,teak],M.wood);
      for(const z of [-2.341,-1.13,.411,1.89])a.box(0,.58,z,1.631*w,.097,.382,cream,M.wood);
    }
    if(!sail){
      hull(deck,1);
      adult(deck.at(0,.27,-.286,1.51),1.724,coral);
      deck.box(0,.63,-3.812,.647,1.264,.556,iron,M.metal);
      return;
    }
    for(const s of both)hull(deck.at(1.48*s,0,0),.48);
    deck.box(0,.821,-.14,3.83,.23,5.49,cream,M.paint);
    deck.rod([0,.839,.686],[0,12.681,.686],.124,.077,steel,M.metal,7,true);
    for(const s of both)
      deck.rod([1.51*s,.91,0],[0,11.38,.68],.026,.026,steel,M.metal,4);
    for(const s of both){
      const p=(j,i)=>{
        const t=j/12,u=i/6,r=(1-t)*u;
        return [s*.513*sin(u*PI)*Math.sqrt(1-t),2.19+t*(s<0?10.182:8.83),
          .681+s*(.033+(s<0?4.019:3.26)*r)];
      };
      for(let j=0;j<12;j++)for(let i=0;i<6;i++){
        const c=j===4||j===11?jade:j>=5&&j<7?gold:cream;
        if(j===11)deck.tri(p(j,i),p(j,i+1),p(j+1,i),c,M.fabric);
        else deck.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c,M.fabric);
      }
    }
    adult(deck.at(.67,.951,-1.13),1.819,red);
  }

  function resort(m,q,world){
    for(const s of both){
      const point=m.at(4.29*s,0,-9.41);
      piton(point,q,s<0?35.85:38.44,s<0?6.657:7.343,s<0,2,world);
      const head=bank(m.at(10.49*s,0,1.61),q,world,8.94,12.18,2.719,true);
      villa(head,q,s);
      palm(head.at(6.44*s,0,.61,s*1.57),q,8.41);
      for(let j=0;j<4;j++){
        const x=(j-1.5)*2.481,z=8.09-.187*x*x;
        crown(head,q,x,.496,z,1.59,1.211,0x427337,6);
        sprays(head,x,.894,z,1.531,1.163,j===2?0xc22c53:0x97ae3c,21);
      }
      flowers(head.at(0,1.37,5.169),q,3.72);
    }
    suspension(m.at(0,19.089,3.84),world);
    jetty(m.at(7.119,0,12.818),12.79,4.64,1.516);
    for(let i=0;i<7;i++)
      m.box(6.41,1.57+i*.184,11.241-.392*i,2.631,.202,.412,0xcdb283,ashlar);
    adult(m.at(3.92,1.521,13.43),1.754,red);
    skiff(m.at(5.39,0,17.119,PI/2-.157),world);
  }

  function cascade(m,q){
    const pool=m.at(0,0,0);
    for(let i=0;i<8;i++){
      const b=pool.at((i-3.5)*.49,0,q(-.43,0));
      const lip=9.38+.364*sin(i*1.53);
      b.turn([[-1,.91,stone],[3.86,.97,0x51534c,0,-.653],[lip,.67,0x456840,0,-1.741]],6,rubble,false);
      const points=[[lip,.11,-1.79],[lip-.161,.14,-.96],[lip-.471,.281,-.587],
        [lip-2.179,.094,-.067],[3.353,-.387,.31],[2.98,-.481,1.114],
        [2.717,-.379,1.746],[.12,.326,2.28],[-1,.481,2.44]];
      for(let j=1;j<points.length;j++){
        const p=(k,s)=>[points[k][1]+.337*s,points[k][0],points[k][2]];
        b.quad(p(j,-1),p(j,1),p(j-1,1),p(j-1,-1),i%3?0x90d5d3:0xecfff8,M.falls);
      }
      orb(b,.188,.166,2.32,.633,.383,0xf5ffff,M.falls,.89,6);
    }
  }

  function soufriere(m,q,i,world){
    const scale=[15.43,14.61,14.88,12.917,14.343][i],d=[11.3,9.6,10.48,8.14,11.51][i];
    const h=[1.619,1.75,1.777,1.221,3.143][i];
    const coast=bank(m,q,world,scale,d,h,i!==3);
    const peaks=[[-6,3.1,14.826,5.28,5.76,-1.41,17.106,7.618],
      [-4.71,-1.91,15.77,5.57,4.121,-1.124,13.519,6.34],
      [-6.141,-3.862,11.62,4.86,3.617,-3.787,14.38,6.71],
      [-4.381,-1.131,12.17,5.014,4.318,-2.44,15.477,5.849],
      [-4.885,-3.18,15.24,5.637,4.179,-1.626,13.46,6.709]][i];
    for(const j of [0,4]){
      const [x,z,height,r]=peaks.slice(j,j+4);
      piton(coast.at(x,-.361,z),q,height,r,!j,1);
    }
    if(i===0){
      // A saddle of evergreen crowns and a sandy cove under the steep wall.
      for(let j=0;j<7;j++){
        const y=1.893+2.11*sin(j*PI/6);
        crown(coast,q,j-3,y,-.643,1.357,2.768,0x528231,5);
      }
      palm(coast.at(2.171,0,6.12,.731),q,7.63);
      banana(coast.at(7.261,0,4.638),q,4.29);
    }else if(i===1){
      cascade(coast.at(0,0,2.74),q);
      for(const s of both)for(const x of [3.58,6.7])banana(coast.at(x*s,0,3.82,-s*.43),q,x*.394+2.93);
    }else if(i===2){
      for(const s of both)cottage(coast.at(s*5.73,0,3.199,-s*.194),5.41,4.046,3.84,s<0?gold:coral,s<0?jade:red);
      const steeple=coast.at(0,0,3.39);
      steeple.box(0,3.964,0,4.27,8.03,4.01,cream,stucco);
      for(let j=0;j<4;j++){
        const a=steeple.at(0,0,0,j*PI/2);
        a.box(0,6.43,2.138,1.63,2.44,.151,iron,M.wood);
        for(let l=0;l<6;l++)a.box(0,5.41+l*.347,2.269,1.739,.187,.241,teak,M.wood);
      }
      ledge(steeple,0,1.71,2.05,2.643,3.423,.159,teak,M.wood);
      steeple.box(0,7.998,0,4.78,.31,4.649,coral,stucco);
      hip(steeple,0,8.121,0,4.731,4.61,5.143,2.35,jade,M.metal);
      steeple.box(0,13.489,0,.142,1.98,.134,gold,M.metal);
      steeple.box(0,13.923,0,1.23,.157,.147,gold,M.metal);
    }else if(i===3){
      skiff(m.at(1.79,0,10.97,1.229),world,true);
      palm(coast.at(-3.71,0,3.983,-1.082),q,8.14);
      palm(coast.at(-6.31,0,2.872,1.658),q,9.46);
    }else{
      const pavilion=coast.at(-2.218,0,4.163,.057);
      for(const s of both)for(const t of both)pavilion.box(3.61*s,2.08,t*2.39,.31,4.82,.31,teak,M.wood);
      pavilion.box(0,4.121,0,8.027,.387,5.49,cream,M.wood);
      hip(pavilion,0,4.296,0,8.61,5.91,3.141,2.731,jade,M.metal);
      for(const j of [-2,0,2])pendant(pavilion.at(j,4,0),.89,0xff983a,false);
      palm(coast.at(5.88,0,3.921,-.63),q,9.73);
      adult(pavilion.at(1.63,0,1.82),1.824,cream);
      for(let j=0;j<12;j++)
        m.box(-2.34,h+.04-j*.273,6.931+j*.397,3.164,.402,.433,stone,ashlar);
    }
  }

  function peaks(m){
    const q=stream(7643);
    m.turn([[0,4.873,0x146f83,0,0,.56],[.393,5.1,aqua,0,0,.544],
      [.57,4.847,cream,0,0,.53]],18,M.glass);
    const sun=m.at(0,5.358,-1.993);
    sun.rod([0,0,-.21],[0,0,.21],3.24,3.24,gold,M.light,22,true);
    sun.rod([0,0,0],[0,0,-.21],3.24,3.24,gold,M.light,22,true);
    for(let i=0;i<13;i++){
      const angle=i*PI/12;
      sun.rod([3.44*cos(angle),3.44*sin(angle),0],[4.12*cos(angle),4.12*sin(angle),0],.139,.084,brass,M.metal,5,true);
    }
    piton(m.at(-2.092,.47,.438),q,7.73,2.54,true,0);
    piton(m.at(2.187,.47,-.183),q,8.301,2.87,false,0);
  }

  function lanterns(m){
    const q=stream(2247);
    for(const s of both){
      const a=m.at(3.267*s,0,0);
      piton(a,q,s<0?6.32:7.671,1.813,s<0,0);
      a.rod([0,4.27,0],[0,9.97,0],.207,.153,teak,M.wood,6,true);
      a.rod([0,7.788,0],[-1.171*s,9.519,0],.128,.128,brass,M.metal,5);
      a.rod([0,9.84,0],[0,10.166,0],.263,.091,gold,M.metal,7,true);
    }
    m.box(0,9.489,0,7.991,.409,.426,teak,M.wood);
    for(const j of [-1,0,1]){
      const y=j?8.97:7.55;
      m.rod([2*j,9.36,0],[2*j,y,0],.079,.079,iron,M.metal,5);
      pendant(m.at(2*j,y,0),j?.991:1.623,j?0xffdd52:0xff6a13,!j);
    }
  }

  atlas.add("lucia",{
    main:resort,shore:soufriere,emblem:peaks,barrier:lanterns,
    view:{distance:74,x:1.381}
  });
})();
