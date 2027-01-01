(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,mix,tint,stream,forms:{orb}}=k;
  const {atlas,both,adult,turf,ashlar,crown,sprays}=k.shore;
  const {sin,cos,PI,abs,hypot}=Math;
  const tea=0x185d50,jade=0x139985,bud=0x89b635,leaf=0x398342,fern=0x7ab439;
  const peat=0x3c3028,teak=0x774329,cedar=0xab6431,sap=0xf1ba6d;
  const brass=0xba7333,honey=0xffb523,gold=0xffdb70,ivory=0xffefd8;
  const plum=0x8e1854,cherry=0xd51b65,pink=0xf653a8,peach=0xffacbf;
  const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));
  const beam=(m,a,b,r,c,mat=M.wood,n=5)=>m.rod(a,b,r,r,c,mat,n);

  // Carry the previous cross section around a bend. A root can grow
  // sideways and then straight down without a discontinuity in its bark.
  function limb(m,path,c,mat=M.wood,n=7,bark=false){
    let u;
    const rows=path.map(([x,y,z,r,col=c],j)=>{
      const a=path[j-1]||path[j],b=path[j+1]||path[j];
      let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      const len=hypot(dx,dy,dz);
      dx/=len;dy/=len;dz/=len;
      u??=abs(dx)<.85?[1,0,0]:[0,0,1];
      const dot=u[0]*dx+u[1]*dy+u[2]*dz;
      let p=u[0]-dx*dot,q=u[1]-dy*dot,s=u[2]-dz*dot;
      const d=hypot(p,q,s);
      p/=d;q/=d;s/=d;u=[p,q,s];
      const l=q*dz-s*dy,h=s*dx-p*dz,f=p*dy-q*dx;
      return ring(n,(angle,i)=>{
        const t=angle+(bark?.116*j:0),radius=bark?r*(1+.09*sin(i*2.7+j*.39)):r;
        const A=radius*cos(t),B=radius*sin(t);
        const grain=bark?.86+.14*cos(i*3.1)+.09*sin(t*4+j*.48):1;
        return [x+A*p+B*l,y+A*q+B*h,z+A*s+B*f,tint(col,grain)];
      });
    });
    m.skin(rows,mat);
    m.cap(rows.at(-1),[...path.at(-1).slice(0,3),path.at(-1)[4]??c],mat);
    if(bark&&n>=9){
      // Narrow raised flutes follow the twist of the living cambium.
      // Their width changes along the length of the buttress.
      const ridge=(j,i,t)=>{
        const a=rows[j][i],b=rows[j][(i+1)%n],scale=1.018;
        return [0,1,2].map(d=>path[j][d]+(a[d]-path[j][d]+t*(b[d]-a[d]))*scale);
      };
      for(let j=1;j<path.length;j++)for(let i=0;i<n;i+=3){
        const further=u=>.291+.136*sin(u*1.704+i);
        m.quad(ridge(j-1,i,0),ridge(j,i,0),ridge(j,i,further(j)),ridge(j-1,i,further(j-1)),
          i%2?0x533824:0xba8452,M.wood);
      }
    }
  }

  // Strapped leaves have a recessed midrib and two slightly different
  // margins. The young leaves stand more upright at the heart of a clump.
  function rosette(m,q,r,n=10){
    for(let i=0;i<n;i++){
      const p=m.at(0,0,0,i*2.4+q(-.16,.16)),u=i/n;
      const c=mix(tea,bud,q(.03,.59)+u*.28),w=r*q(.122,.19),l=r*q(.86,1.08)*(1-.59*u*u);
      const h=r*(.25+.84*u),bend=r*q(.17,.5),skew=r*q(-.22,.22);
      const point=(t,v)=>{
        const f=sin(t*3.044+.042),s=f**.658;
        return [skew*t*t+w*v*s,h*t+bend*f+w*abs(v)*s*(.52+.42*sin(t*5+i)),
          l*t-.09*l*v*f,tint(c,.68+t*.48+(v===0?.12:.08*v))];
      };
      for(let j=0;j<4;j++){
        const a=j*.25,b=a+.25;
        for(const v of [-1,0])p.quad(point(a,v),point(b,v),point(b,v+1),point(a,v+1),null,M.leaf);
      }
    }
  }

  // An eroded shelf with a dark line of soaked stone and scalloped
  // overhangs. Each shore has its own footprint, slope and high point.
  function bank(m,q,world,w,d,h,bend=0,wet=false){
    const phi=q(0,TAU),count=w>14?48:26;
    const contour=ring(count,(a,i)=>{
      const r=.931+.069*sin(3*a+phi)+.045*sin(7*a+.7)+q(-.032,.023);
      const x=cos(a)*r,z=sin(a)*r+bend*x*x;
      return [x*w,z*d,q(-.114,.09),q(.79,1.13),i%4];
    });
    const row=(s,y,c,v=1)=>contour.map(([x,z,l,g,j])=>[x*s,y+h*l*v,z*s,tint(c,g+.032*j)]);
    const foot=row(1,.17,wet?0x514139:0x756050,.44),grass=wet?0x637430:0x7b9837;
    const ledge=row(.82,h*.85,grass,.82),flat=row(.681,h,0x829e40,0);
    m.skin([row(.961,-3.86,0x354039),row(.98,-.19,0x3d3b31,.35),foot,
      row(.97,.28*h,wet?0x76604a:0xc79568),row(.921,.47*h,0x87664d),
      row(.963,.556*h,0x948266),row(.94,.69*h,0x8c7c53),ledge],M.rock,false);
    m.skin([ledge,flat],turf);
    m.cap(flat,[0,h,0,grass],turf);
    const seed=stream(phi*1e7);
    for(let j=0;j<count;j+=2){
      const [x,,z]=foot[j],a=Math.atan2(x*d*d,z*w*w);
      world.circle(m.at(x*.89,0,z*.89),Math.min(w*.21,d*.39));
      if(j%4===0){
        const p=m.at(x*.975,0,z*.975,a),r=q(.47,.98),y=q(.29,.64)*h;
        p.turn([[-1.42,r*.91,0x44453a],[y*.6,r,wet?0x736047:0xaa8967],
          [y,r*.72,wet?0x6a8636:0xb99772,.16,0,.91]],6,M.rock,false);
        // Anchor each trailing cluster to its own uneven lip. Leave the
        // ceremonial steps and the head of the stream free of creepers.
        if((w>14&&z>0&&abs(x)<5.3)||(h>5&&z>0&&x> -4&&x<1))continue;
        const [u,v,t]=ledge[j],sprig=m.at(u,v-.12,t,a);
        const size=seed(.83,1.43),color=mix(tea,fern,seed(.22,.74));
        crown(sprig,seed,0,.07,0,Math.min(1.11,size),size*.55,color,5);
        sprays(sprig,0,.07,0,size,size*.59,color,5);
        rosette(sprig,seed,size*1.14,3);
        if(h>1.5){
          const end=[0,-h*.35,size*.844];
          beam(sprig,[0,0,0],end,.051,leaf,M.leaf,4);
          hanging(sprig.at(...end),seed,seed(.21,.56)*h);
        }
      }
    }
    return m.at(0,h,0);
  }

  // The dorsal and two lower sepals sit behind the broad paired petals.
  // Each cross section folds back on itself, keeping the petal dimensional
  // on the reverse run. The lip curls out and down from the yellow column.
  function blade(m,a,r,w,c,depth,flare,fine=false){
    const X=sin(a),Y=cos(a),n=fine?12:8;
    const rows=(fine?[0,.18,.37,.57,.72,.86,.96,1]:[0,.31,.59,.79,.96,1]).map(t=>{
      const s=sin(.086+t*3.035)**.63*(.65+.56*t);
      const along=r*t,back=r*(depth+t*flare+.147*sin(t*PI*1.14));
      return ring(n,(b,i)=>{
        const v=cos(b),h=sin(b),side=w*s*v;
        const fold=r*s*(.124*v*v+.044*h+.031*cos(5.2*v)*t);
        const tone=mix(mix(plum,c,Math.min(1,t*2.01)),ivory,.13+.45*t*t+.21*abs(v));
        const col=i===n/4?mix(tone,ivory,.33):tint(tone,h<-.1?.73:.97);
        return [X*along+Y*side,Y*along-X*side,back+fold,col];
      });
    });
    m.skin(rows,M.paint);
  }

  function orchid(m,r,c,fine=false){
    blade(m,0,r,.373*r,c,-.135,.018,fine);
    for(const s of both){
      blade(m,s*2.43,r*.91,r*.323,c,-.114,.006,fine);
      blade(m,s*1.222,r*1.086,r*.513,c,-.041,.133,fine);
    }
    const lip=[[-.42,.155,.532,cherry],[-.33,.25,.58,plum],[-.17,.169,.441,honey],
      [-.044,.18,.26,gold],[.066,.118,.165,ivory],[.103,.045,.112,gold]];
    m.turn(lip.map(([y,w,z,col])=>[y*r,w*r,col,0,z*r,.581]),fine?12:7,M.paint);
    orb(m,0,.069*r,.24*r,.097*r,.104*r,0xffd953,M.paint,1,fine?9:5);
    for(const s of both){
      const p=m.at(.083*r*s,-.22*r,.449*r,s*.197);
      blade(p,s*1.224,r*.288,r*.129,cherry,0,.36,fine);
      if(fine){
        for(let i=0;i<5;i++){
          const a=.417+i*.307;
          orb(m,s*(.17+.197*sin(a))*r,(.05+.173*cos(a))*r,.194*r,r*.021,r*.036,
            0xac2046,M.paint,.72,4);
        }
        m.rod([.158*s*r,-.329*r,.598*r],[.151*s*r,-.231*r,.67*r],.041*r,.009*r,gold,M.paint,6,true);
      }
    }
  }

  function raceme(m,q,h,r,c,buds=true){
    const t=q(-1.9,1.9);
    const path=[[0,-.41,0,.059*h,tea],[-t*.51,h*.31,-.23,.043*h],
      [t*.57,h*.65,-.84,.032*h],[t,h*.88,-.43,.027*h],[t,h,0,.019*h]];
    limb(m,path,0x538535,M.leaf,7);
    rosette(m,q,Math.min(h*.526,4.27));
    orchid(m.at(t,h,0),r,c);
    if(buds){
      const z=-.51,x=t*.57;
      limb(m,[[x,h*.65,-.84,.157],[x-r*.635,h*.708,z,.117],
        [x-r,h*.767,.16,.073]],0x819d37,M.leaf,5);
      for(const s of [.61,1]){
        const y=h*(.637+.13*s);
        orb(m,x-r*s,y+.24,.29*s-.16,.141*r,.197*r,mix(c,bud,s*.66),M.leaf,.77,6);
      }
    }
  }

  function sixPetals(m){
    const p=m.at(0,4.27,0);
    for(let i=0;i<6;i++)blade(p,i*TAU/6,4.18,1.66,i%2?pink:0xf13468,-.075,.174,true);
    for(const s of both){
      orb(p,0,0,s*.667,1.31,1.24,honey,M.paint,.713,11);
      for(let j=0;j<9;j++){
        const a=j*TAU/9;
        const A=[.89*cos(a),.89*sin(a),s*1.13],B=[1.11*cos(a),1.11*sin(a),s*1.75];
        p.rod(A,B,.077,.116,plum,M.paint,5,true);
        p.rod(B,[B[0],B[1],s*1.88],.18,.165,gold,M.paint,5,true);
      }
    }
  }

  function orchidMark(m){
    orchid(m.at(0,3.98,.02),4.37,pink,true);
    m.turn([[.13,.45,tea],[1.6,.38,leaf,.15],[3.36,.31,bud,0,-.44],[4.12,.22,tea,0,-.46]],7,M.paint);
    for(const s of both)blade(m.at(0,.29,-.31),s*.925,3.59,.929,leaf,-.063,.17);
  }

  // Wing roots follow a single butterfly trajectory. The symmetric halves
  // beat about their own hinge while the body banks into the next turn.
  function butterfly(m,world,s,col){
    const flight=(t,side)=>{
      const a=t*.94,u=sin(a),v=cos(a);
      return [s*2.83*u,s*(.72*sin(2.23*a)+.14*sin(16*t)),s*1.21*v,
        .97+.72*v,.332+.194*sin(1.7*a),.23*u+side*(.569+.659*cos(16*t))];
    };
    const body=world.move(m,t=>flight(t,0));
    body.rod([0,0,-.73*s],[0,0,.57*s],.076*s,.129*s,0x35202f,M.matte,6,true);
    for(const side of both){
      const f=world.move(m,t=>flight(t,side));
      const p=(x,z,y=0)=>[side*x*s,y*s,z*s];
      beam(body,p(0,.51,0),p(.227,.958,.31),.019*s,peat,M.matte,4);
      const wing=[[.053,.44],[.71,.96],[1.29,1.089],[1.55,.97],[1.41,.331],
        [1.052,-.153],[1.196,-.715],[.961,-.961],[.59,-.883],[.039,-.37]];
      const at=(i,t)=>p(.18+t*(wing[i][0]-.18),wing[i][1]*t,.12*t*t);
      for(let i=0;i<wing.length;i++){
        const j=(i+1)%wing.length;
        f.quad(at(i,.81),at(i,1),at(j,1),at(j,.81),0x241d37);
        f.tri(at(i,0),at(i,.81),at(j,.81),i%3?col:tint(col,.73),M.paint);
      }
      for(const [x,z,r] of [[1.14,.706,.126],[.971,-.453,.09],[.823,.83,.078]])
        orb(f,side*x*s,.113*s,z*s,r*s,.043*s,ivory,M.paint,1,5);
    }
  }

  // The seven vaulted galleries fan out from the drum. Each petal is a
  // closed shell of coloured panes. A diagrid transfers their weight to
  // two curved side ribs, terminating in a common springing ring.
  function gallery(m,r,h,w,hue){
    const l=hypot(h,r),n=12,outline=[.29,.49,.705,.902,1,.953,.788,.49,.066];
    const panel=(j,i)=>{
      const t=j/8,a=TAU*i/n,s=outline[j],v=sin(a),u=cos(a);
      const bend=sin(t*PI)*2.1;
      const offset=s*(.39*w*v+.13*w*u*u)+bend;
      const c=mix(0x3e4766,hue,Math.min(1,t*2));
      return [u*s*w,9.85+h*t-r*offset/l,3.83+r*t+h*offset/l,
        mix(c,0xffd5da,Math.min(.83,.11*t+.27*abs(u)+.29*t*t))];
    };
    const rows=outline.map((_,j)=>ring(n,(_,i)=>panel(j,i)));
    // Narrow ruby panes down each meridian disperse the sky reflection.
    // The seams meet at every panel corner, including on the inner face.
    for(let j=0;j<8;j++)for(let i=0;i<n;i++){
      const b=(i+1)%n,a=rows[j][i],d=rows[j][b],u=rows[j+1][i],v=rows[j+1][b];
      const stripe=i%6===2||i%6===3;
      m.quad(a,u,v,d,null,stripe?M.paint:M.glass);
      if(i%6===3){
        const amber=j<2?0xd54724:0xff7081;
        beam(m,a,u,.071,amber,M.light,4);
      }
    }
    m.cap(rows.at(-1),[0,9.85+h,3.83+r,ivory],M.paint);
    for(let i=0;i<n;i+=2){
      const edge=i===0||i===6;
      limb(m,rows.map(row=>[...row[i].slice(0,3),edge?.158:.092]),edge?0xd89a62:gold,edge?M.light:M.metal,5);
    }
    for(const j of [1,3,5,7]){
      for(let i=0;i<n;i++){
        const next=(i+1)%n;
        beam(m,rows[j][i],rows[j][next],.091,j===1?ivory:brass,M.metal,4);
        if(i%2===0&&j<7)beam(m,rows[j][i],rows[j+2][next],.054,ivory,M.metal,4);
      }
    }
    for(const s of both){
      const [x,y,z]=rows[3][s>0?0:6];
      limb(m,[[s*1.3,1.3,9.73,.27,brass],[s*1.67,7.2,9.21,.231],
        [s*2.15,8.43,8.94,.18],[x,y,z,.144]],ivory,M.metal,6);
    }
  }

  function atrium(m,q){
    const ribs=20,theta=TAU/ribs;
    const profile=[[0,10.43,0x405e56],[1.08,10.41,0x8eac98],[1.22,10.56,ivory],
      [1.47,10.52,ivory],[1.56,10.21,tea]];
    m.turn(profile,40,ashlar,false,false);
    const at=(i,y,r,c)=>[sin((i-.5)*theta)*r,y,cos((i-.5)*theta)*r,c];
    const levels=[[1.49,10.17],[4.51,10.17],[6.79,10.17],[7.54,10.08],[9.93,8.58],
      [11.14,7.06],[12.15,5.63],[13.07,5.66],[15.35,5.66]];
    for(let i=0;i<ribs;i++){
      const p=m.at(0,0,0,i*theta);
      const sections=levels.map(([y,r],j)=>{
        const pane=mix(j<3?0x0b434b:0x14828d,j<3?0x52dbbc:0xb8deea,q(.134,.6));
        return [at(i,y,r,tint(pane,.78)),at(i+1,y,r,pane)];
      });
      for(let j=1;j<levels.length;j++){
        const [a,b]=sections[j-1],[u,v]=sections[j];
        m.quad(a,b,v,u,null,M.glass);
        const ridge=j===3||j===6||j===8;
        beam(m,u,v,ridge?.131:.058,ridge?gold:0x297266,M.metal,4);
        if(j>=4&&j<=6)beam(m,i%2?a:b,i%2?v:u,.052,0xf4d896,M.metal,4);
      }
      limb(m,sections.map(([pt])=>[...pt.slice(0,3),.115]),i%2?0xa66936:ivory,M.metal,6);
      if(!i)continue;
      p.box(0,1.5,10.08,2.88,.127,.44,gold,M.metal);
      p.box(0,4.2,10.115,.081,5.31,.117,0x5ca994,M.metal);
      for(const s of both){
        limb(p,[[1.43*s,4.48,10.06,.104],[1.32*s,5.48,10.12,.107],
          [.91*s,6.17,10.09,.09],[0,6.73,10.061,.073]],0xe9aa61,M.light,4);
      }
      const col=m.at(0,0,0,(i-.5)*theta).at(0,0,10.18);
      col.turn([[0,.29,tea],[1.04,.308,0x39716c],[1.34,.31,ivory],
        [1.53,.174,brass],[5.81,.129,0xeccf8f],[6.653,.22,gold],[6.822,.32,brass]],7,M.metal);
    }
    m.turn([[6.75,10.22,tea],[7.13,10.484,tea],[7.262,10.46,gold],[7.39,10.227,tea]],40,M.metal,false,false);
    // Warm central lantern and its overlapping folded sepals.
    m.turn([[15.3,5.66,brass],[15.65,5.82,honey],[16.36,5.4,0x96411b],[18.4,4.32,0xc57328],
      [20.81,2.49,0xe89c39],[22.14,.36,0xffd697],[22.71,.12,brass]],20,M.light,false);
    for(let i=0;i<10;i++){
      const f=m.at(0,0,0,i*TAU/10);
      limb(f,[[0,15.4,5.79,.154],[0,16.39,5.47,.128],[0,18.43,4.34,.115],
        [0,20.84,2.51,.116],[0,22.17,.09,.116]],ivory,M.paint,5);
    }
    // A projecting double vestibule, two pairs of doors, a rose window
    // and a folded copper canopy keep the entrance visible at water level.
    const gate=m.at(0,0,10.55);
    gate.box(0,2.31,.347,6.34,4.64,2.64,0x174d4e,M.metal);
    for(const s of both){
      gate.box(3.2*s,2.49,1.54,.399,4.98,.65,ivory,ashlar);
      for(let i=0;i<2;i++){
        const x=s*(.756+1.463*i);
        gate.box(x,2.09,1.711,1.378,4.01,.22,brass,M.metal);
        gate.box(x,2.381,1.827,1.155,3.01,.117,0x22666c,M.glass);
        gate.box(x,3.21,1.914,1.19,.112,.087,gold,M.metal);
        gate.box(x-s*.459,1.593,1.983,.063,.583,.094,ivory,M.metal);
      }
      const a=[3.51*s,4.34,2.35],b=[3.51*s,4.31,-.992],c=[0,5.88,-1.23],d=[0,5.89,2.35];
      gate.quad(a,b,c,d,0x269382,M.metal);
      beam(gate,a,d,.153,ivory,M.metal);
      gate.tri(a,d,[0,4.28,2.31],tea,M.paint);
      beam(gate,a,[0,4.36,2.34],.155,gold,M.metal);
    }
    orchid(gate.at(0,5.49,2.73),1.964,peach);
  }

  function conservatory(m,q,world){
    const p=bank(m,q,world,19.41,18.23,1.32,.031);
    p.turn([[-.31,13.07,0x916a4b],[.68,13.19,0xe1bb92],[.91,13.43,ivory],[1.06,13.39,0xd7b28d]],48,ashlar,false);
    const hall=p.at(0,1.06,0);
    atrium(hall,q);
    gallery(hall.at(0,0,0,PI),8.43,22.67,5.32,pink);
    for(const s of both){
      gallery(hall.at(0,0,0,s*2.14),13.11,18.01,6.12,0xe72283);
      gallery(hall.at(0,0,0,s*1.209),15.43,10.27,5.51,0xd4215e);
      gallery(hall.at(0,0,0,s*.533),12.4,3.98,4.52,0xff538a);
    }
    for(let i=0;i<12;i++){
      const y=2.4-.17*i,z=12.872+i*.437,w=6.9+i*.149;
      m.box(0,y-.81,z,w,1.62,.45,i%2?0xd4ad87:0xe9c69e,ashlar);
      m.box(0,y,z,w+.112,.071,.48,ivory,ashlar);
    }
    for(const s of both){
      const at=(j,y)=>[s*(3.28+j*.069),2.402-.17*j+y,12.87+j*.437];
      for(const i of [0,3,6,9,11])beam(m,at(i,-.01),at(i,1.16),.087,brass,M.metal);
      beam(m,at(0,1.151),at(11,1.151),.097,gold,M.metal);
      for(const j of [1,9]){
        const [x,y,z]=at(j,0),b=m.at(x+s*.128,y-.09,z);
        b.turn([[0,.36,tea],[.37,.35,brass],[.65,.116,tea],[2.312,.077,tea],[2.49,.253,gold]],7,M.metal);
        orb(b,0,2.821,0,.331,.462,0xffe09d,M.light,1,7);
      }
      raceme(p.at(9.26*s,-.18,11.11,.48*s),q,6.5+.81*s,2.32,s>0?pink:0xff9f35);
      for(let j=0;j<7;j++){
        const a=s*(.324+j*.389),b=p.at(sin(a)*14.78,-.236,cos(a)*14.78,a);
        rosette(b,q,q(1.63,2.977),8);
        if(j%2)k.shore.blooms(b,q,1.26,j===1?ivory:pink,18);
      }
    }
    adult(m.at(1.86,2.409,12.997,.39),1.67,0xf53f34);
    adult(m.at(-1.48,1.732,14.61,2.82),1.77,jade,0x3e4231,1);
    butterfly(m.at(-6,9.41,14.72),world,1.168,0xff9111);
    butterfly(m.at(8.73,12.97,15.04),world,.75,0x18cdfa);
  }

  function platform(m,q,w,d,n,base=1.76){
    for(let i=0;i<n;i++)
      m.box(0,base-.101,d*((i+.5)/n-.5),w,.2,d/n-.014,tint(cedar,q(.82,1.21)),M.wood);
    for(const s of both){
      const x=s*(w/2-.245);
      m.box(x,base-.32,0,.26,.314,d+.09,teak,M.wood);
      for(const side of both){
        const z=side*(d/2-.266);
        m.rod([x,-2.61,z],[x,base+.436,z],.216,.179,teak,M.wood,7,true);
        m.rod([x,base+.39,z],[x,base+.462,z],.188,.192,sap,M.wood,7,true);
        beam(m,[x,-.15,z],[x,base-.33,-z],.101,teak);
      }
    }
  }

  function hanging(m,q,l,size=1){
    const shift=q(-.711,.59),n=Math.max(2,Math.floor(l/1.26));
    const at=i=>[shift*sin(i*3/n),-l*i/n,.42*sin(4*i/n),.061*size];
    limb(m,Array.from({length:n+1},(_,i)=>at(i)),0x4d6128,M.leaf,4);
    for(let j=0;j<n;j++){
      const [x,y,z]=at(j),r=q(.276,.569)*size;
      for(const s of both){
        const tip=[x+s*r,y-.82*r,z+.28*r];
        const a=[x,y,z],b=[x+.56*r*s,y-.09*r,z+.31*r],c=[x+.18*r*s,y-.68*r,z+.17*r];
        m.tri(a,b,tip,fern,M.leaf);m.tri(a,tip,c,leaf,M.leaf);
      }
    }
  }

  function flowerShore(m,q,i,world){
    if(i===0){
      // A hanging garden on a two-tier spring. The water makes a short
      // run over the lip and breaks into narrow ribbons as it drops.
      const p=bank(m,q,world,12.53,7.77,5.51,-.246);
      for(let j=0;j<13;j++){
        const w=q(.27,.49),x=.316*j-3.46,r=q(-.116,.116);
        const course=[[5.72,1.51],[5.735,4.74],[5.59,6.31],[5.26,7.28],[4.67,7.83],
          [3.65,8.17],[2.22,8.59],[.11,9.01],[-.79,9.19]];
        const row=(l,d)=>[x+w*d+.092*sin(l+j),course[l][0]+r,
          course[l][1]+r+.043*cos(l*2+j)];
        for(let l=0;l<8;l++)m.quad(row(l,0),row(l,1),row(l+1,1),row(l+1,0),
          (l+j)%4?0xa9e5e8:0xe9fafa,M.falls);
        orb(m,x,.163,9.11+r*3,.649,.213+.079*sin(j),0xd3f4e3,M.falls,1.32,4);
      }
      raceme(p.at(3.42,0,-.8,.34),q,8.94,3.892,pink);
      raceme(p.at(-5.84,0,-1.31,-.27),q,5.56,2.77,0xffbd36);
      for(const s of both){
        const f=m.at(s*3.42-1.42,0,6.56);
        f.turn([[-1,2.28,peat],[1.44,2.12,0x796149],[1.746,2.34,0x917455],
          [3.71,1.74,0x876b4e],[4.43,1.81,0x958459],[5.362,1.64,0x669233]],9,M.rock,false);
        rosette(f.at(0,5.307,.09),q,1.81,8);
        for(const x of [-.69,0,.711])hanging(f.at(x,5.196,1.456),q,q(2.83,4.91),1.3);
      }
      rosette(p.at(-.23,-.13,-2.8),q,2.97);
    }else if(i===1){
      // Two pale, mature blooms on a crescent of limestone, with waxy
      // lily pads sheltering the still water on its concave side.
      const p=bank(m,q,world,12.36,5.277,2.22,.69);
      raceme(p.at(-4.62,0,.62,-.63),q,10.96,4.66,peach);
      raceme(p.at(3.57,0,-.42,.51),q,8.05,3.864,0xffe6d9);
      for(let j=0;j<9;j++){
        const u=(j-4)*2.427;
        const a=m.at(u,-.083,7.68+q(-1.5,1.69),q(-2,3));
        const r=q(1.07,2.06),pts=ring(13,t=>[r*cos(t),r*(.217+.05*cos(6*t)),r*sin(t)*.84]);
        for(let g=1;g<13;g++)
          a.tri(pts[g],pts[g-1],[0,.037,0],g%2?0x5da138:0x84b43e,M.leaf);
        if(j%3===0)rosette(a,q,r*.83,6);
      }
      for(const s of both)k.shore.reeds(m.at(s*9.34,0,6.51),q,27,1.78);
    }else if(i===2){
      const p=bank(m,q,world,9.79,10.76,3.21,.209);
      raceme(p.at(-.33,0,-.81,.18),q,10.57,5.02,0xec176c);
      for(const s of both){
        k.palm(p.at(s*3.94,0,-4.06,s>0?-.47:3.64),9.16+s*1.55,q,true);
        rosette(p.at(s*4.68,-.1,2.522),q,2.98);
        k.shore.blooms(p.at(s*4.21,.011,4.16),q,1.95,peach);
      }
      butterfly(m.at(.37,10.09,6.323),world,1.103,0x24cede);
    }else if(i===3){
      // Nursery jetty. A split bamboo frame and a sagging reed blind
      // shelter young plants at the foot of the parent cluster.
      const p=bank(m,q,world,10.89,8.76,1.81,-.32);
      raceme(p.at(4.41,0,-.71,.56),q,11.86,4.593,0xd990ff);
      raceme(p.at(-4.26,0,-1.19,-.27),q,7.32,3.33,0xff4d96);
      const jetty=m.at(-1.76,0,9.81);
      platform(jetty,q,8.54,8.14,21,1.96);
      for(const s of both){
        for(const z of [-2.4,1.51])beam(jetty,[3.49*s,1.56,z],[3.49*s,5.43,z],.103,brass);
        beam(jetty,[3.49*s,5.36,-2.82],[3.49*s,5.36,1.96],.12,teak);
      }
      for(let j=0;j<15;j++){
        const point=(u,z)=>[u*7.5-3.75,5.47-.714*sin(u*PI),z];
        const a=j/15,b=a+.061;
        jetty.quad(point(a,-2.75),point(a,2.086),point(b,2.086),point(b,-2.75),j%3?sap:brass,M.fabric);
      }
      for(const x of [-2.93,-1.71,2.29]){
        const pot=jetty.at(x,1.959,.13);
        pot.turn([[0,.256,teak],[.68,.413,0xb8572e],[.78,.44,0xd89853]],7,ashlar);
        rosette(pot.at(0,.747,0),q,1.04,7);
      }
      adult(jetty.at(.347,1.961,.41,-.92),1.64,ivory);
    }else{
      // The tallest spike emerges behind two smaller ones, instead of
      // lining the three plants up in one plane along the course.
      const p=bank(m,q,world,12.91,9.63,2.25,.04,true);
      for(const [x,z,r,h,a,c] of [[.62,-3.76,4.21,11.1,.022,0xff9421],
        [-6.25,.773,3.32,7.14,-.733,0xff486b],[5.01,2.94,2.63,5.1,.833,peach]])
        raceme(p.at(x,0,z,a),q,h,r,c,false);
      for(const s of both)k.shore.reeds(m.at(s*3.88,0,8.62),q,23,1.56);
    }
  }

  // Broken limbs expose pale end grain, a cracked heart and a few long
  // splinters. Root wood turns darker as it reaches the flood line.
  function stump(m,r,h,n){
    const cuts=ring(n,(a,i)=>[cos(a),sin(a),1+.093*sin(5*a),1+.129*sin(i*2.35)+.054*cos(i*4.6)]);
    const row=(t,w,col,k=1)=>cuts.map(([x,z,b,f],i)=>{
      const u=w*r*b;
      return [u*x+.27*r*t,h*t*(1+(f-1)*k),u*z-.17*r*t,tint(col,.898+.147*cos(i*1.77))];
    });
    const rim=row(1,.79,cedar);
    m.skin([row(-.41,1.31,peat,0),row(.081,1.156,0x44332b),row(.367,.898,teak),
      row(.87,.833,0x92623a),rim],M.wood,false);
    const inner=row(.918,.152,teak,.74);
    m.skin([rim,row(1,.651,sap),row(.98,.532,0xce8c51),row(.963,.447,sap),
      row(.94,.307,brass),inner],M.wood,false);
    m.cap(inner,[.27*r,.832*h,-.17*r,peat],M.wood);
    for(let i=1;i<n;i+=4){
      const [x,y,z]=rim[i];
      m.tri(rim[i],rim[(i+1)%n],[x+.158*r,y+.442*r,z-.123*r],sap,M.wood);
    }
  }

  function snag(m){
    stump(m,1.743,6.033,16);
    for(let j=0;j<7;j++){
      const a=j*TAU/7,f=m.at(0,0,0,a);
      const h=1.92+.83*cos(a*3),r=3.823+.49*sin(j*4);
      limb(f,[[.632,h,-.469,.773],[1.84,h*.877,.15,.608],
        [r*.694,1.1,.721,.411],[r,.137,.351,.23]],teak,M.wood,7,true);
      if(j%2){
        const y=4.799+sin(2*a);
        limb(f,[[.403,y,-.101,.55],[1.93,y+.62,.639,.394],[3.22,y+1.93,.385,.27],
          [3.62,y+2.42,.155,.206,sap]],cedar,M.wood,7,true);
        limb(f,[[1.878,y+.59,.618,.188],[2.378,y+1.61,1.3,.12],
          [2.192,y+2.169,1.316,.088,sap]],teak,M.wood,5);
      }
    }
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,j*.422-.4).at(0,2.7+.326*j,1.38);
      f.turn([[-.144,.103,ivory],[0,.762,sap],[.119,.61,brass],[.18,.21,cedar]],6,M.wood);
    }
  }

  // A tufted owl on its perch. Disks of pale facial feathers surround
  // two forward-facing amber irises. The beak bends under the brow.
  function owl(m){
    const dark=0x311e18,cream=0xffe6ad;
    limb(m,[[-4.7,1.64,.13,.31],[-2.65,.78,.39,.39],[.75,.65,.263,.426],
      [3.29,1.16,.119,.243],[4.34,1.86,.239,.131,sap]],teak,M.wood,7,true);
    m.turn([[.89,.677,dark],[1.47,1.443,teak],[2.52,1.824,0x9b622f],
      [3.56,1.968,cedar],[4.651,1.486,teak],[5.28,1.13,dark]],13,M.matte);
    orb(m,0,3.151,1.45,1.438,1.941,0xecc88a,M.matte,.439,9);
    m.turn([[4.257,1.222,teak],[4.872,2.23,cedar],[6.121,2.537,teak],
      [7.03,2.147,0x804823],[7.513,1.16,teak]],13,M.matte);
    for(const s of both){
      const x=s*1.115;
      m.turn([[1.241,.111,teak,s*1.46,-.44],[2.511,.602,0x4b2d21,s*1.79,-.076],
        [3.964,.728,teak,s*1.648],[4.621,.409,0x835026,s*1.247]],8,M.matte);
      m.turn([[6.237,.872,teak,s*1.381],[7.347,.567,0xad7536,s*1.991],
        [8.36,.063,dark,s*2.436]],7,M.matte);
      orb(m,x,5.846,1.679,1.209,1.303,cream,M.matte,.519,8);
      const eye=(u,v,r,col,n=11)=>m.rod([x,5.971,u],[x,5.971,v],r,r,col,M.matte,n,true);
      eye(1.964,2.314,.815,dark);
      eye(2.309,2.39,.707,honey);
      eye(2.388,2.479,.439,0x140e0e);
      orb(m,x-.112,6.161,2.49,.129,.143,ivory,M.light,.362,5);
      limb(m,[[.08*s,6.173,2.19,.119],[x,6.866,2.13,.221],[2.322*s,7.218,1.14,.102]],
        0x512e1a,M.matte,6);
      for(let j=0;j<3;j++){
        const toe=s*(.516+j*.232);
        limb(m,[[toe,1.392,.803,.106],[toe,1.06,.955,.111],
          [toe,.773,.759,.057]],honey,M.matte,4);
      }
    }
    limb(m,[[0,5.833,2.074,.243],[0,5.44,2.591,.324],[0,4.889,2.523,.026]],honey,M.paint,7);
    for(let row=0;row<4;row++){
      const n=row===3?3:4;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*.49,y=4.033-.608*row;
        const z=1.48+.65*Math.sqrt(1-(x/1.49)**2-((y-3.151)/2.07)**2);
        for(const s of both)m.tri([x,y-.23,z+.019],[x+s*.211,y+.077,z-.021],
          [x,y-.064,z+.044],teak);
      }
    }
  }

  // The main buttress forks in the air. Fine roots branch again below
  // the knee. Submerged ends register only their own small patch of foam.
  function archRoot(m,q,world,r,h,w,drift,split=true){
    const at=(u,v,z,t)=>[r*u,h*v,drift*z,w*t];
    const knee=at(.62,.821,1,.567);
    const points=[at(.02,.42,0,.857),at(.128,.76,.14,.993),at(.324,.979,.427,.83),
      at(.462,.98,.703,.667),knee,at(.778,.381,.871,.416),at(.843,.143,.559,.369),
      [r*.967,-.27,.33*drift,.296*w,0x483a2d],[r,-2.16,.481*drift,.24*w,peat]];
    limb(m,points,0x8c5a36,M.wood,10,true);
    world.circle(m.at(.963*r,0,.33*drift),w*.491);
    if(split){
      const end=drift>0?drift+1.917:drift-1.917;
      limb(m,[[...knee.slice(0,3),.38*w],at(.67,.532,1.494,.278),
        [.753*r,.318*h,end,.213*w],[.761*r,-.41,end-.19,.158*w,peat],
        [.707*r,-2,end+.51,.156*w,peat]],teak,M.wood,7,true);
      world.circle(m.at(.761*r,0,end-.19),w*.307);
      const p=points[2];
      rosette(m.at(p[0],p[1]+w*.587,p[2]),q,w*.783,7);
    }
    for(const i of [3,4]){
      const [x,y,z]=points[i];
      hanging(m.at(x,y,z),q,y*q(.46,.93),.94);
    }
  }

  function foliage(m,q,r,c,detail=1){
    const count=detail?7:4;
    for(let i=0;i<count;i++){
      const t=2.4*i,h=i?r*q(.216,.4):r*.483;
      const d=i?r*q(.39,.72):0;
      const x=d*sin(t),y=i?r*q(-.24,.11):r*.23,z=d*cos(t);
      const w=i?r*q(.41,.64):r*.737;
      const color=tint(c,i?q(.73,1.18):1.23);
      crown(m,q,x,y,z,w,h,color,detail?7:5);
      sprays(m,x,y,z,w,h,color,detail?12:5);
      if(detail&&i%3===2)hanging(m.at(x,y-.116*h,z),q,r*q(.719,1.61),1.221);
    }
  }

  // Each tread follows the same helix as the handrail and both sloping
  // stringers. Its outer edge is longer to keep the risers radial.
  function staircase(m,q){
    const count=66,rise=11.77/count,step=TAU*1.25/count;
    const at=(i,r,j=i,v=0)=>[r*sin(i*step),1.68+rise*j+v,r*cos(i*step)];
    for(let i=0;i<count;i++){
      const a=(r,y)=>at(i,r,i+1,y),b=(r,y)=>at(i+1,r,i+1,y);
      const color=tint(0xcc8140,q(.881,1.161)),l=2.213,r=4.973;
      m.quad(a(l,0),a(r,0),b(r,0),b(l,0),color,M.wood);
      m.quad(a(l,0),a(l,-.153),a(r,-.153),a(r,0),sap,M.wood);
      m.quad(a(r,-.153),b(r,-.153),b(r,0),a(r,0),color,M.wood);
      m.quad(a(l,-.153),b(l,-.153),b(r,-.153),a(r,-.153),teak,M.wood);
      if(i%2===0)for(const d of [l+.117,r-.078]){
        beam(m,at(i,d,i,-.213),at(i+2,d,i+2,-.213),.166,teak);
        beam(m,at(i,d,i,1.153),at(i+2,d,i+2,1.153),.104,sap);
        if(d>4){
          beam(m,at(i,d+.083,i,1.185),at(i+2,d+.083,i+2,1.185),.043,0xee9228,M.light,4);
          if(i%6===0){
            const [x,y,z]=at(i,d,i,1.393);
            orb(m,x,y,z,.139,.194,0xffcb61,M.light,1,5);
          }
        }
        beam(m,at(i,d,i,.543),at(i+2,d,i+2,.543),.053,0x946435,M.wood,4);
        beam(m,at(i,d,i,-.23),at(i,d,i,1.269),.098,cedar);
        beam(m,at(i,d,i,.094),at(i,d,i,.204),.116,brass,M.metal,6);
      }
      if(i%6===1){
        const f=m.at(0,0,0,step*i),y=1.68+i*rise;
        beam(f,[0,y-.211,1.44],[0,y-.21,4.961],.184,teak);
        beam(f,[0,y-1.943,1.21],[0,y-.249,4.48],.166,cedar);
      }
    }
    for(const r of [2.33,4.895])beam(m,at(count,r,count,-.174),at(count,r,count,1.25),.11,cedar);
  }

  function rail(m,w,h=1.36,n=8){
    for(const y of [.274,h])m.box(0,y,0,w+.142,.131,.173,sap,M.wood);
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5);
      m.box(x,h*.483,0,.129,h+.179,.145,cedar,M.wood);
      if(i){
        const d=w/n;
        for(const s of both)beam(m,[x-d,.703+s*.395,0],[x,.703-s*.395,0],.047,0xeca94d,M.wood,4);
      }
    }
  }

  function lantern(m,world,phase,scale){
    const glow=world.move(m,t=>[0,0,0,.113*sin(t+phase),.084*cos(1.37*t+phase),.19*sin(t*1.52+phase)]);
    const c=phase>1?0xff7431:0xffc15a;
    const at=(y,r,col)=>[scale*y,scale*r,col];
    glow.turn([at(-2.885,.159,teak),at(-2.67,.258,honey),at(-2.47,.221,teak),
      at(-2.281,.488,teak),at(-2.205,.471,gold)],8,M.metal);
    glow.turn([at(-2.204,.418,c),at(-1.645,.552,c),at(-1.013,.44,c)],8,M.light);
    glow.turn([at(-1.034,.587,teak),at(-.812,.31,brass),at(-.786,.246,teak),
      at(-.66,.044,peat),at(.029,.049,peat)],8,M.wood);
    for(let i=0;i<8;i++){
      const b=glow.at(0,0,0,i*TAU/8);
      const point=(y,z)=>[0,y*scale,z*scale,.029*scale];
      limb(b,[point(-2.22,.433),point(-1.647,.556),point(-1.027,.448)],teak,M.wood,4);
    }
  }

  // Split bamboo shutters, frames, glowing patterned screens and a small
  // projecting lintel are built in a local wall frame.
  function casement(m,w,open,door=false){
    const h=door?3.56:2.448,y=door?1.79:2.639;
    m.box(0,y,.034,w+.303,h+.266,.25,peat,M.wood);
    m.box(0,y,.178,w,h,.08,door?0x196555:0xc2722a,door?M.paint:M.light);
    for(const s of both){
      m.box(0,y+s*(h/2+.116),.206,w+.52,.196,.428,sap,M.wood);
      m.box(s*w/2,y,.209,.124,h,.163,0xf2a343,M.wood);
    }
    if(door){
      for(const s of both){
        m.box(s*w*.232,y+.37,.241,.385*w,h*.5,.04,0xe89b41,M.light);
        m.box(s*w*.226,y-.979,.287,.37*w,.547,.077,0x103e36,M.paint);
        m.box(s*.157,y-.161,.331,.074,.391,.17,honey,M.metal);
      }
    }else if(open)for(const s of both){
      const f=m.at(s*(w/2+.112),y,.128,-s*1.071);
      f.box(s*w*.24,0,.146,.49*w,h,.122,0x0c5d53,M.wood);
      for(let j=0;j<6;j++)f.box(s*w*.238,j*.35-.862,.226,w*.38,.148,.096,0x25846b,M.paint);
    }
    for(const s of [-1,0,1])m.box(0,y+s*h*.245,.319,w,.067,.093,teak,M.wood);
    m.box(0,y,.329,.101,h,.113,cedar,M.wood);
  }

  // A pair of concave roof slopes turns up along the ridge and over
  // each gable. The scalloped tile courses, bargeboards, rafters and
  // pierced front panel all share the same curved eaves.
  function saddleRoof(m){
    const peak=(u,t,v=0)=>{
      const x=u*6.811,z=t*6.039;
      const y=5.37+5.917*(1-abs(u))**1.31+(2.07-1.6*abs(u))*t*t+v;
      return [x,y,z];
    };
    for(const s of both){
      for(let j=0;j<14;j++){
        const a=s*j/14,b=s*(j+1)/14;
        for(let l=0;l<12;l++){
          const t=l/6-1,u=(l+1)/6-1;
          const c=tint(0xa73519,.912+.076*cos(l*3.09+j)+.091*sin(j*4.18));
          const A=peak(a,t),B=peak(a,u),C=peak(b,u,.046),D=peak(b,t,.046);
          if(s===1)m.quad(A,B,C,D,c,k.shore.tile);
          else m.quad(D,C,B,A,c,k.shore.tile);
          m.quad(C,D,peak(b,t,-.112),peak(b,u,-.112),0x6a2c15,M.wood);
          m.quad(peak(a,t,-.131),peak(a,u,-.131),peak(b,u,-.136),
            peak(b,t,-.136),teak,M.wood);
        }
      }
      for(const t of [-1,1]){
        const end=m.at(0,0,t*6.035,t===1?0:PI);
        const point=u=>[s*6.811*u,peak(u,1)[1],.13];
        for(let i=0;i<8;i++){
          const j=i/8,l=(i+1)/8;
          const a=point(j),b=point(l);
          end.quad(a,b,[b[0],5.63,.068],[a[0],5.63,.068],i%2?0xa4572a:cedar,M.wood);
          end.box(a[0],(a[1]+5.53)/2,.155,.091,a[1]-5.519,.161,brass,M.wood);
          beam(end,a,b,.194,sap,M.wood,6);
          beam(end,[a[0],a[1]-.489,.233],[b[0],b[1]-.489,.233],.101,0x58231a);
          const x=s*(i*.709+.483);
          end.tri([x,5.291,.264],[x-.291,5.972,.264],[x+.291,5.972,.264],honey,M.paint);
        }
        beam(end,[0,12.919,.146],[s*1.051,14.61,.376],.126,sap);
        end.box(3.229*s,5.78,.107,6.51,.391,.647,teak,M.wood);
        beam(end,[0,6.11,.184],[s*4.196,7.277,.174],.099,sap);
      }
      for(let i=0;i<=10;i++){
        const t=i*.2-1;
        const path=Array.from({length:7},(_,j)=>[...peak(s*j/6,t,-.161),.122]);
        limb(m,path,t===1||t===-1?sap:teak,M.wood,5);
      }
    }
    const ridge=Array.from({length:17},(_,j)=>[...peak(0,j/8-1),.291]);
    limb(m,ridge,0xf8b948,M.metal,9);
    for(const s of both){
      const f=m.at(0,0,s*6.237,s>0?0:PI);
      f.rod([0,8.29,.019],[0,8.29,.262],1.406,1.399,tea,M.wood,20,true);
      f.rod([0,8.29,.234],[0,8.29,.31],1.117,1.124,gold,M.light,16,true);
      for(let j=0;j<10;j++){
        const a=j*TAU/10;
        beam(f,[0,8.29,.333],[1.274*sin(a),8.29+1.274*cos(a),.323],.056,teak);
      }
      f.rod([0,8.29,.301],[0,8.29,.429],.373,.389,0x913d1c,M.wood,9,true);
    }
  }

  function lodge(m,q,world){
    for(let j=0;j<37;j++){
      const z=12.8*((j+.5)/37-.5);
      m.box(0,-.153,z,14.06,.31,.334,tint(cedar,q(.783,1.17)),M.wood);
    }
    for(const z of [-5.983,-1.62,2.52,6.011])m.box(0,-.509,z,14.269,.603,.423,teak,M.wood);
    for(const s of both){
      m.box(6.898*s,-.297,0,.29,.651,12.76,teak,M.wood);
      const side=m.at(5.193*s,0,0,PI*s/2);
      for(const z of [-2.276,2.276])casement(side.at(z,0,0),2.144,true);
      for(let j=0;j<15;j++){
        const y=.18+.358*j,c=tint(0xcd773a,q(.822,1.061));
        m.box(0,y,4.528*s,10.36,.34,.267,c,M.wood);
        m.box(5.063*s,y,0,.276,.34,9.054,c,M.wood);
      }
      const face=m.at(0,0,4.663*s,s>0?0:PI);
      casement(face,2.21,false,true);
      for(const e of both){
        casement(face.at(3.217*e,0,0),1.81,s<0||e<0);
        const x=5.842*e,z=1.114;
        beam(face,[x,-.29,z],[x,6.477,z],.212,teak,M.wood,8);
        for(const y of [.59,4.273,4.483,5.327])beam(face,[x,y,z],[x,y+.129,z],.251,brass,M.metal,8);
        beam(face,[x,4.486,z],[x-e*1.268,5.679,z],.171,cedar);
        beam(face,[x,4.486,z],[x,5.612,z-1.179],.141,cedar);
        face.box(e*5.11,2.581,.01,.309,5.462,.314,teak,M.wood);
      }
      if(s<0)rail(face.at(0,0,1.597),13.886,1.37,14);
      else{
        // The break in the front rail leads directly to the loading bay.
        rail(face.at(-2.401,0,1.597),9.083,1.37,9);
        rail(face.at(5.641,0,1.597),2.602,1.37,3);
      }
    }
    rail(m.at(6.912,0,0,PI/2),12.47,1.37,11);
    for(const [z,w] of [[-2.067,8.323],[5.836,.841]])
      rail(m.at(-6.928,0,z,-PI/2),w,1.37,Math.ceil(w));
    // The pair of front posts are tied to the ridge by the upper gallery.
    saddleRoof(m);
    for(const s of both)lantern(m.at(5.188*s,5.739,6.128),world,s>0?1.365:.316,1.14);
    adult(m.at(-1.911,0,5.353,-.33),1.729,jade);
    for(const s of both)rosette(m.at(s*5.847,-.12,5.49),q,1.606,8);
  }

  function basketLift(m,q,world){
    platform(m,q,4.85,4.65,14,1.682);
    for(let i=0;i<6;i++)m.box(0,13.314,-3.117+i*.331,2.491,.262,.312,i%2?cedar:sap,M.wood);
    // Twin taut cables and a self-hauling car. Cable drums and side
    // guides travel with the woven basket between the two landings.
    for(const s of both){
      beam(m,[s*1.38,1.56,0],[s*1.38,16.201,0],.07,0x514539,M.metal);
      beam(m,[s*1.38,16.23,-5.181],[s*1.38,16.23,.56],.184,teak);
      beam(m,[s*1.38,13.47,-3.82],[s*1.38,16.11,-.68],.154,sap);
      beam(m,[s*1.38,1.36,-.63],[s*1.38,2.112,-.63],.241,cedar);
      rail(m.at(s*1.157,13.442,-2.324,PI/2),1.811,1.211,2);
    }
    const f=world.move(m,t=>[0,7.574-5.73*sin(.39*t),0]);
    f.box(0,.026,0,2.637,.201,2.44,cedar,M.wood);
    for(const s of both){
      const x=s*1.38;
      f.box(x,.587,0,.253,1.362,.416,0x533527,M.wood);
      f.rod([x,.69,-.337],[x,.69,.383],.263,.274,brass,M.metal,8,true);
      f.rod([x,.69,.334],[x,.69,.463],.145,.145,honey,M.metal,8,true);
    }
    f.turn([[.091,.783,cedar],[.318,.944,sap],[1.246,1.028,0xcd8737],[1.32,1.06,brass]],14,M.wood);
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      beam(f,[.817*sin(a),.129,.817*cos(a)],[1.07*sin(a),1.341,1.07*cos(a)],.049,teak);
      if(j<5){
        const y=.324+.207*j;
        f.turn([[y,.967+y*.088,teak],[y+.048,.967+y*.088,teak]],14,M.wood,false,false);
      }
      if(j<7)orb(f,.567*cos(j*2.39),1.32,.633*sin(j*2.39),.282,.274,j%2?honey:fern,M.leaf,1,6);
    }
  }

  function treeHouse(m,q,world){
    // One emergent tree. The broad fork behind the helix and the rising
    // river-side branch carry the floor beams of the dwelling.
    const tree=m.at(-4.52,0,1.51);
    limb(tree,[[0,-3.7,0,2.669,peat],[0,.3,0,2.03,0x44332b],[-.273,2.83,0,1.692],
      [-.038,6.422,-.089,1.774],[.027,10.22,-.27,1.69],[-.23,14.334,0,1.842],
      [-1.76,18.75,.41,1.412],[-2.15,21.787,.11,1.31],[-1.28,27.23,-.88,1.056],
      [-2.633,30.77,-1.757,.71],[-2.09,33.884,-2.36,.355]],0x886141,M.wood,19,true);
    world.circle(tree,2.24);
    const supports=[[[-4.67,6.95,1.44,1.479],[-2.44,8.52,.23,1.463],[1.488,9.481,-1.82,1.311],
      [6.921,12.12,-4.341,1.164],[7.661,13.43,-4.474,.416]],
      [[5.146,-3.01,-5.482,2.437,peat],[4.991,1.521,-5.811,2.327],[6.423,7.53,-5.971,1.742],
      [8.321,10.81,-4.91,1.214],[10.61,12.96,-2.311,.839]]];
    for(const path of supports)limb(m,path,teak,M.wood,13,true);
    const rear=m.at(5.15,0,-5.481);
    world.circle(rear,2.27);
    for(const [a,r,h,w,t] of [[-1.383,13.83,4.188,1.871,1.7],[-2.441,13.54,3.892,1.92,-2.67],
      [-.722,14.29,3.54,1.646,-.87]]){
      archRoot(tree.at(0,0,0,a-PI/2),q,world,r,h,w,t);
    }
    for(const [a,r,h,w,t] of [[.031,11.44,6.812,1.951,1.861],[-.722,10.48,4.34,1.827,-1.611],
      [1.035,9.623,4.417,1.516,.78]])
      archRoot(rear.at(0,0,0,a),q,world,r,h,w,t);
    // Stagger the outer canopy over the open stair, rather than clipping
    // the swept gables. Lianas descend into the gaps between branches.
    for(const [x,y,z,dx,dy,dz,r,c,high] of [
      [-7.1,30.7,-.31,-6.69,33.23,-.36,5.92,0x638d2d,1],
      [-6.6,25.9,.85,-12.619,29.52,2.52,5.68,0x467c32,1],
      [-6.6,21.72,1.65,-14.29,23.51,4.126,4.03,0x779539,0],
      [-6.7,27.9,.25,.641,30.58,2.37,5.197,0x699a37,1],
      [-6.3,25.5,.4,-5.46,27.14,-8.6,5.776,0x38783e,0],
      [-6.4,28.9,-1.81,3.83,31.261,-6.51,4.37,0x548532,0]]){
      const a=[x,y,z,.926],b=[dx*.58+x*.42,dy-1.841,dz*.59+z*.41,.492];
      limb(m,[a,[x*.73+dx*.27,y+.216,z*.72+dz*.28,.733],b,[dx,dy,dz,.146]],teak,M.wood,9,true);
      foliage(m.at(dx,dy,dz),q,r,c,high);
    }
    for(const [x,y,z,r] of [[-7.11,18.39,1.81,2.36],[-6.415,22.17,.52,3.111],
      [-4.713,14.893,.769,2.21],[-10.38,21.965,2.974,1.836]])
      rosette(m.at(x,y,z),q,r);
    staircase(tree,q);
    const start=tree.at(0,0,6.606);
    platform(start,q,5.82,8.293,21,1.694);
    rail(start.at(-2.716,1.702,1.05,PI/2),5.741,1.126,5);
    for(const s of both)world.circle(start.at(s*2.519,0,3.72),.481);
    const deck=m.at(7.91,13.45,-2.386);
    lodge(deck,q,world);
    for(const s of both){
      // A forked brace reaches each outer corner of the overhanging deck.
      for(const side of both){
        const x=7.91+s*6.11,z=-2.386+5.881*side;
        const a=s>0?[6.383,7.895,-5.914]:[-2.762,8.39,.33];
        beam(m,a,[x,12.983,z],.361,teak,M.wood,8);
        beam(m,[(x+a[0])/2,(12.983+a[1])/2,(z+a[2])/2],[x-3.79*s,12.983,z],.217,cedar);
      }
    }
    for(let i=0;i<8;i++)m.box(-.696,13.295,1.411-i*.353,3.152,.31,.341,cedar,M.wood);
    rail(m.at(-.693,13.452,-1.103),3.161,1.263,3);
    basketLift(m.at(11.151,0,7.191),q,world);
    const water=bank(m.at(4.09,0,-6.691),q,world,7.122,7.773,1.551,-.08,true);
    for(const s of both)rosette(water.at(4.198*s,-.133,2.27),q,2.774);
    for(const [x,z] of [[-12.781,9.39],[-14.39,-3.43],[15.138,-4.74]])
      k.shore.reeds(m.at(x,0,z),q,31,2.26);
  }

  function rootShore(m,q,i,world){
    // Exposed arches over open water. The root composition changes from
    // a single long vault to interlaced forks and a tall broken snag.
    if(i===0){
      const p=bank(m.at(-7.49,0,-1.83),q,world,5.3,6.17,2.648,.214,true);
      stump(p,1.921,8.45,12);
      archRoot(m.at(-8.26,0,-1.76),q,world,19.94,10.76,2.463,2.113);
      archRoot(m.at(10.98,0,1.416,PI+.51),q,world,14.072,6.632,1.537,-.418);
      foliage(p.at(.39,8.446,0),q,5.29,0x548c33);
      rosette(p.at(2.42,-.071,2.617),q,2.587);
      k.shore.reeds(m.at(9.96,0,2.36),q,34,2.19);
    }else if(i===1){
      for(const s of both){
        const f=m.at(7.98*s,0,-1.873*s,s===1?PI:0);
        const h=10.62+s*1.964;
        stump(f,2.162,h,15);
        world.circle(f,2.61);
        archRoot(f.at(0,0,0,.396),q,world,16.31,h*.91,1.807,-1.873);
        archRoot(f.at(0,0,0,-.967),q,world,11.96,h*.466,1.333,.147,false);
        foliage(f.at(.061,h,0),q,4.413,s===1?0x648f37:0x326e39,0);
        rosette(f.at(-1.043,h*.336,1.111),q,2.21);
      }
      for(let j=0;j<7;j++){
        const x=j*2.34-6.77,z=-.235*x;
        const y=8.927+.222*x-.957*cos(x*.241);
        const a=[x,y,z],b=[x+2.34,8.927+.222*(x+2.34)-.957*cos((x+2.34)*.241),z-.55];
        beam(m,a,b,.141,fern,M.leaf);
        hanging(m.at(...a),q,q(1.717,4.39));
      }
    }else if(i===2){
      const p=bank(m.at(.64,0,-2.6),q,world,10.623,7.761,2.41,.03,true);
      stump(p,3.62,11.39,19);
      for(const a of [-.261,1.181,2.343,4.516]){
        const f=m.at(.612,0,-2.617,a);
        archRoot(f,q,world,10.648,5.41+1.79*sin(a),1.767,.74);
      }
      for(const [x,y,z] of [[.96,13.069,-2.689],[-1.47,7.19,-1.229],[4.89,2.3,-4.39]])
        rosette(m.at(x,y,z),q,3.147);
      for(const s of both){
        const f=m.at(4.928*s,0,7.06,s*.237);
        stump(f,1.457,2.826+s*.779,11);
        world.circle(f,1.83);
        k.shore.reeds(f,q,23,1.883);
      }
    }else if(i===3){
      // A fishing landing and a suspended lamp tucked beneath a root.
      const f=m.at(-7.65,0,-2.671);
      stump(f,2.681,12.677,16);
      world.circle(f,3.05);
      archRoot(f,q,world,18.391,11.49,2.297,1.716);
      archRoot(f.at(0,0,0,-1.373),q,world,12.71,6.567,1.784,.45);
      foliage(f.at(.378,12.118,-.773),q,4.798,0x78a03a);
      const platformFrame=m.at(2.763,0,4.881,.367);
      platform(platformFrame,q,7.15,5.613,17);
      rail(platformFrame.at(0,1.752,-2.666),7.05,1.13,7);
      lantern(m.at(.681,11.29,-1.55),world,.383,1.496);
      adult(platformFrame.at(.327,1.77,2.287,.42),1.74,0xd66a39);
      beam(platformFrame,[.623,2.814,2.531],[2.617,5.641,5.671],.043,sap);
      beam(platformFrame,[2.617,5.641,5.671],[2.819,-.77,5.799],.013,ivory,M.matte,3);
    }else{
      // A flood-bent tree breaks through a raft of roots at the bend.
      const p=bank(m.at(4.161,0,2.277),q,world,7.71,6.926,1.836,-.274,true);
      limb(p,[[0,-1.79,0,1.841],[0,2.21,0,1.533],[-1.376,5.263,-.718,1.309],
        [-6.29,8.031,-1.86,.912],[-8.26,10.741,-1.93,.511],[-8.96,12.21,-.739,.288]],teak,M.wood,10,true);
      foliage(p.at(-8.96,12.17,-.739),q,5.631,0x52863d);
      for(const [a,r,h] of [[PI-.178,15.422,8.428],[2.312,10.591,6.381],
        [1.28,10.47,4.651],[.226,8.911,4.136]]){
        archRoot(m.at(4.39,0,1.151,a),q,world,r,h,1.529,1.083);
      }
      for(const s of both)rosette(p.at(3.742*s,0,-1.911),q,3.416,8);
    }
  }

  atlas.add("orchid",{
    main:conservatory,shore:flowerShore,emblem:orchidMark,barrier:sixPetals,
    view:{distance:73,x:3.71,angle:-.223,width:54.6}
  });
  atlas.add("roots",{
    main:treeHouse,shore:rootShore,emblem:owl,barrier:snag,
    view:{distance:72,x:1.75,angle:-.172}
  });
})();
