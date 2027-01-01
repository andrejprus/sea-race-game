(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,mix}=k;
  const {atlas,ashlar,stucco,rubble,both,adult,arch,face,ledge,relief}=k.shore;
  const {sin,cos,abs,PI}=Math;
  const ivory=0xfff0cf,white=0xfffaf0,brass=0xc37a25,gold=0xffc541,fire=0xf84a28;
  const ink=0x17223a,lapis=0x175b90,marine=0x073853,aqua=0x0ccac0,wine=0x942335;
  const cord=0xb99862,wood=0x784128,cane=0xc48242,bark=0x472521;
  const clay=0xcc6643,rust=0x8c402e,rose=0xffa970,light=0xffda98,dusk=0x542a2a;
  const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*TAU/n,i));
  const line=(m,a,b,r,c,mat=M.wood,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,y,z,h,r,c,mat=M.wood,n=6)=>line(m,[x,y,z],[x,y+h,z],r,c,mat,n);
  function oval(m,x,y,z,w,h,d,c,mat,n=6){
    m.turn([[-.95,.36,.71],[-.44,.95,.89],[.28,1,1],[.89,.59,1.08],[1,.11,1.08]]
      .map(([u,r,l])=>[y+u*h,w*r,tint(c,l),x,z,d/w]),n,mat);
  }

  // At low tide the dark outer lip follows the surf. Bend the middle
  // of a sand spit away from the straight line joining its two tips.
  function shore(m,q,world,w,d,h,bend,beach=false){
    const c=beach?0xffdfa1:0xefaf76,n=w>16?50:30;
    const rim=ring(n,a=>{
      const u=cos(a),v=sin(a);
      const f=1+.026*sin(3*a+1.3)+.023*sin(7*a)+q(-.019,.02);
      return [u*w*f,d*(v*f+bend*u*u),q(-.074,.089),q(.82,1.1)];
    });
    const row=(t,y,color,j=1)=>rim.map(([x,z,l,g])=>
      [x*t,y+h*l*j,z*t,tint(color,1+(g-1)*(.49+.51*j))]);
    const edge=row(.984,.16,beach?0xc49661:0x985e48);
    const crest=row(.803,h,c,0),brow=row(.857,.91*h,tint(c,.93),.65);
    m.skin([row(.97,-3.6,0x514342),row(1,-.38,0x61514b),edge,
      row(.94,h*.286,beach?0xe7b56c:0xb76f44),row(.894,h*.56,beach?0xffcb82:0xf8ad68),
      row(.899,h*.66,beach?0xffda92:0xc5794a),brow],beach?M.sand:rubble,beach);
    m.skin([brow,crest],M.sand);
    m.cap(crest,[0,h,0,c],M.sand);
    for(let i=0;i<n;i+=2){
      const [x,,z]=edge[i];
      world.circle(m.at(x*.86,0,z*.84),Math.min(w*.16,d*.347));
      if(i%6===0&&beach)continue;
      const r=q(.33,.86),height=h*q(.46,.93);
      const b=m.at(x*.943,-.16,z*.943,i*.91);
      b.turn([[-1.95,r,0x5a4540],[height*.43,r*1.1,0x966049],
        [height*.87,r*.83,0xc88456,.18],[height,r*.59,0xffcb89,.21]],5,rubble,false);
    }
    return m.at(0,h,0);
  }

  // A wind-eroded buttress. Fold each vein continuously around the
  // formation, preserving sharp vertical fractures through the layers.
  function strata(m,q,w,h,d,lean=0,large=false){
    const tintRock=q(.97,1.16),phase=q(0,TAU);
    const edge=ring(large?17:10,(a,i)=>{
      const r=q(.83,1.02),x=cos(a),z=sin(a);
      return [x*r,z*r,.036*sin(2*a+phase)+.035*z,q(-.09,.04),q(.71,1.1),i%4];
    });
    const bands=[[-.17,.97,0x663735],[.11,1,0x894327],[.17,.93,0xbf6038],
      [.19,.94,0xec9757],[.27,.91,0x9e492d],[.31,.96,0xe8894a],[.51,.91,0xbe5c34],
      [.53,.85,0xf6a868],[.56,.86,0xbb5c3a],[.62,.83,0x90412e],[.69,.88,0xd66e41],
      [.82,.83,0xe0884d],[.85,.78,0xffb76b],[.87,.81,0xa85439],[.96,.71,0xe38855],[1,.51,0xefaf75]];
    const rows=bands.map(([t,r,c])=>edge.map(([x,z,s,f,l,i])=>{
      const b=r+(i===2?.04:0)+.023*sin(10*t+4*x);
      const y=t+s*sin(2*t+.42)+f*Math.max(0,4*t-3);
      return [x*b*w+lean*t,h*y,z*b*d,tint(c,l*tintRock)];
    }));
    m.skin(rows,M.sand,false);
    m.cap(rows.at(-1),[lean,h*1.022,0,light],M.sand);
  }

  function aloe(m,q,s){
    for(let j=0;j<15;j++){
      const p=m.at(0,0,0,j*2.39996),f=j/15;
      const x=s*(.25+.81*f),y=s*q(.86,1.14)*(1.02-.62*f);
      const l=[x*.59,y*.77,-s*.091],r=[l[0],l[1],-l[2]],tip=[x,y,0],heel=[0,-.073,0];
      const rib=[x*.39,y*.83,0],c=mix(0xb7bd4b,0x385234,f);
      p.quad(heel,l,tip,rib,c,50);
      p.quad(heel,rib,tip,r,tint(c,.78),50);
    }
  }

  // Phoenix dactylifera. Old frond bases leave ribs in the trunk.
  // Fold each pair of leaflets down from a curved, drooping rachis.
  function palm(m,q,h,lean,full=false){
    const w=.193+h*.012,r=h*.049+2.18;
    const profile=[[-.52,w*1.62,wood],[h*.18,w,0x92603e,lean*.06]];
    const n=full?14:7;
    for(let j=1;j<=n;j++){
      const t=.18+.805*j/n;
      for(const [u,f,c]of [[t-.019,1.03,0xb47c48],[t,.88,0x6a4330]])
        profile.push([u*h,w*f,c,lean*u*u]);
    }
    profile.push([h,w*1.57,0x706029,lean]);
    m.turn(profile,full?8:6,M.wood,false);
    const f=m.at(lean,h,0);
    for(let j=0;j<(full?22:14);j++){
      const high=j%4,l=q(.91,1.21)*r*(1.16-high*.157);
      const archHeight=(.36+high*.184)*r,fall=(.82-.146*high)*r;
      const b=f.at(0,-.095,0,j*2.3999+lean),steps=full?8:5;
      const color=tint([0x57621c,0x41662e,0x6c8628,0x98a438][high],q(.83,1.1));
      const at=(u,side=0)=>[l*u,archHeight*u*(2-u)-fall*u*u-abs(side)*.26,
        side*(.047+.313*sin(u*PI))];
      for(let i=0;i<steps;i++){
        const a=i/steps,t=(i+1)/steps;
        for(const s of both){
          const c=tint(color,(s>0?1:.76)*(.85+.3*a));
          b.quad(at(a),at(t),at(t,s*.63),at(a,s*.65),c,50);
          b.tri(at(a,s*.56),at(t,s*.56),at(t+.052,s*q(.9,1.43)),tint(c,1.09),50);
        }
      }
    }
    for(let j=0;j<(full?5:3);j++){
      const b=f.at(0,0,0,j*2.399);
      b.rod([0,.1,0],[.52,-.72,.1],.066,.049,0xac7133,M.wood,4);
      oval(b,.55,-.84,.12,.17,.364,.152,j%2?0xb6511b:0xf9921d,M.matte,5);
    }
  }

  // A narrow local skiff with raked bow, a painted rubbing strake,
  // inner planking, canopy frames and a separate tiller.
  function skiff(m,world,c,sail=false){
    const p=world.move(m,t=>[0,.01*sin(t),0,.018*sin(.62*t),0,.019*sin(1.7*t)],
      {length:7.66,beam:2.4,draft:.54});
    const stations=[[-3.39,.77,.24],[-2.44,1,.1],[-1.23,1.13,.052],
      [.17,1.12,.036],[1.56,1,.094],[2.78,.65,.27],[3.69,.104,.57]];
    const row=(r,y,f,color)=>both.flatMap(s=>(s>0?stations:[...stations].reverse())
      .map(([u,v,h])=>[s*v*r,h+y,u*f,color]));
    p.skin([row(.45,-.66,.84,0x372631),row(.89,-.11,.94,marine),row(.99,.33,.988,c),
      row(1,.44,.997,ivory),row(1.044,.52,1,wood),row(1.045,.64,1,c),
      row(.92,.644,.989,ivory),row(.77,.03,.934,bark)],M.wood);
    p.box(0,.162,0,1.44,.1,4.74,wood,M.wood);
    for(const z of [-2.46,-1.29,.75,1.88])p.box(0,.49,z,1.91,.132,.332,cane,M.wood);
    for(const s of both){
      for(const z of [-2.32,1.4])post(p,.87*s,.55,z,1.86,.04,ivory,M.metal);
      line(p,[s*.87,2.4,-2.36],[s*.87,2.4,1.45],.054,c);
      line(p,[s*.87,1.16,-2.29],[s*.87,2.4,-1.44],.037,white);
      p.quad([0,2.63,-2.61],[0,2.63,1.83],[1.16*s,2.402,1.83],[1.16*s,2.402,-2.61],s>0?ivory:c,M.fabric);
      p.box(1.16*s,2.344,-.39,.046,.169,4.44,c,M.fabric);
      for(const z of [-1.77,.84]){
        line(p,[s*1.1,.69,z],[s*1.31,.44,z],.037,cord);
        oval(p,s*1.31,.266,z,.139,.29,.135,ivory,M.paint);
      }
    }
    p.box(0,.427,-3.5,.51,.813,.61,marine,M.metal);
    p.box(0,.64,-3.54,.55,.18,.64,white,M.paint);
    adult(p.at(-.34,.212,-.384),1.691,fire,lapis,1);
    if(!sail)return;
    const base=[0,2.51,.1],a=[0,1.38,3.54],b=[0,8.35,-3.21],e=[0,3.02,-2.91];
    line(p,base,[0,7.36,.1],.081,cane);
    line(p,a,b,.073,wood);
    line(p,[0,7.35,.1],[0,1.24,3.5],.024,cord);
    line(p,[0,7.35,.1],[0,1,-3.25],.024,cord);
    const point=(u,t)=>[.66*sin(PI*u)*sin(PI*t),a[1]+u*(b[1]-a[1])+t*(e[1]-b[1])*u,
      a[2]+u*(b[2]-a[2])+t*(e[2]-b[2])*u];
    for(let j=0;j<9;j++)for(let i=0;i<6;i++){
      const u=(j+1)/9,v=j/9,s=i/6,t=(i+1)/6;
      const tone=j===7||i===5?c:j%2?white:ivory;
      if(j)p.quad(point(v,s),point(u,s),point(u,t),point(v,t),tone,M.fabric);
      else p.tri(a,point(u,s),point(u,t),tone,M.fabric);
    }
  }

  // Aqaba's rock portico is a fantasy landmark. Its broken pediment,
  // round upper shrine and stone urn quote the Nabataean façades at Petra.
  function star(m,r,c,n=8,mat=M.metal){
    const edge=ring(n*2,(a,i)=>[sin(a)*r*(i%2?.414:1),cos(a)*r*(i%2?.414:1),0]);
    for(let i=0;i<edge.length;i++){
      const a=edge[i],b=edge[(i+1)%edge.length];
      m.tri(a,b,[0,0,r*.31],i%2?c:tint(c,.73),mat);
      m.tri(b,a,[0,0,-r*.23],i%2?tint(c,.92):c,mat);
    }
  }

  function lamp(m,s,n=6){
    const glass=0xff9918;
    const ring=(y,r,c)=>[y*s,r*s,c];
    m.turn([ring(0,.27,brass),ring(.13,.5,dusk),ring(.21,.56,gold),
      ring(.55,.41,brass),ring(.63,.64,bark),ring(.72,.67,gold)],n,M.metal,false);
    m.turn([ring(.71,.552,glass),ring(1.11,.745,0xffd84c),ring(1.78,.612,0xffda73),
      ring(1.94,.434,glass)],n,M.light,false);
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      const at=(x,y)=>[x*s*cos(a),y*s,x*s*sin(a)];
      line(m,at(.59,.65),at(.78,1.11),.048*s,bark,M.metal);
      line(m,at(.78,1.11),at(.51,1.94),.049*s,brass,M.metal);
    }
    m.turn([ring(1.87,.47,bark),ring(2,.73,brass),ring(2.07,.72,gold),
      ring(2.12,.54,dusk),ring(2.41,.331,brass),ring(2.56,.126,brass),ring(2.72,.056,gold)],n,M.metal);
    oval(m,0,2.7*s,0,.098*s,.16*s,.098*s,gold,M.metal);
  }

  function lantern(m){
    lamp(m,3,10);
    for(let j=0;j<10;j++){
      const p=m.at(0,0,0,j*PI/5+PI/10);
      p.turn([[3.09,.16,brass,0,2.21],[4.12,.62,0x307278,0,2.072,.19],
        [4.94,.1,gold,0,1.991]],6,M.glass,false);
      star(p.at(0,4.14,2.211),.401,gold);
    }
    for(let j=0;j<14;j++){
      const pt=i=>[.859*sin(TAU*i/14),9.24-.859*cos(TAU*i/14),0];
      line(m,pt(j),pt(j+1),.093,brass,M.metal);
    }
  }

  function shaft(m,h,r,detail){
    const section=(t,f,c)=>[t*h,r*f,c];
    m.turn([section(0,1.34,rust),section(.049,1.38,light),section(.062,1.06,clay),
      section(.084,1.23,light),section(.101,1,rose),section(.454,.97,0xffbb7a),
      section(.827,.839,0xffc892),section(.849,1.019,light),section(.879,.94,rust),
      section(.938,1.31,rose),section(.974,1.29,light)],detail?12:7,ashlar);
    m.box(0,.986*h,0,2.82*r,.055*h,2.82*r,light,ashlar);
    if(!detail)return;
    for(let j=0;j<10;j++){
      const b=m.at(0,0,0,j*TAU/10);
      // The curled palm leaves flare out of the capital and catch the sun.
      const root=[0,.85*h,.94*r],tip=[0,.962*h,1.577*r];
      const middle=[0,.91*h,1.33*r];
      for(const s of both){
        b.quad(root,[s*.303*r,.919*h,1.143*r],tip,middle,s>0?rose:light,ashlar);
        b.tri([s*.303*r,.919*h,1.143*r],tip,[0,.949*h,1.612*r],clay,M.rock);
      }
      b.rod([0,.12*h,.982*r],[0,.824*h,.831*r],r*.072,r*.056,0xffda92,ashlar,4);
    }
  }

  function pediment(m,w,h,d){
    const apex=[0,h,d],back=[0,h,-d];
    for(const s of both){
      const f=m.at(0,0,0,s>0?0:PI);
      f.tri([-w,0,d],[w,0,d],apex,clay,ashlar);
      f.tri([-.742*w,.36,d+.017],[.742*w,.36,d+.017],[0,h*.84,d+.017],rust,M.rock);
      m.quad([s*w,0,d],apex,back,[s*w,0,-d],rose,ashlar);
      line(m,[s*w,0,d],[0,h,d],.17,light,ashlar,6);
      line(m,[s*w,.27,d+.005],[0,h+.27,d+.005],.072,light,ashlar,5);
    }
    m.box(0,-.116,0,2*w+.324,.31,2*d+.301,light,ashlar);
  }

  function gate(m){
    m.box(0,.26,0,9.21,.52,3.8,rust,ashlar);
    m.box(0,.65,0,8.83,.28,3.56,light,ashlar);
    for(const x of [-3.61,-1.62,1.62,3.61])shaft(m.at(x,.78,0),5.41,.522,false);
    m.box(0,6.56,0,8.881,.743,2.36,clay,ashlar);
    for(const s of both){
      const p=m.at(0,0,0,s>0?0:PI);
      for(let j=-5;j<=5;j++)ledge(p,j*.781,6.63,1.166,.379,.372,.16,light);
      star(p.at(0,7.991,1.631),1.088,gold);
    }
    pediment(m.at(0,7,0),4.674,2.862,1.45);
  }

  function sanctuary(m){
    // Inset lintelled doorways in the cut wall, with a continuous
    // shadow band on the soffit of the projecting colonnade.
    m.box(0,12.41,-2.14,22.07,25,7.12,clay,rubble);
    m.box(0,6.656,1.63,20.87,10.847,.66,rust,ashlar);
    for(const x of [-7.513,0,7.513]){
      const w=x?2.45:4.19,h=x?5.27:8.33;
      const p=m.at(x,1.21,1.976);
      face(p,0,h*.5,0,w,h,0x26171b);
      for(const s of both){
        ledge(p,s*(w*.5+.213),h*.5,0,.416,h,.514,rose,ashlar);
        ledge(p,s*(w*.5+.515),h*.5,0,.186,h,.29,clay,ashlar);
        ledge(p,s*(w*.5-.127),h*.5,0,.25,h,.284,dusk);
      }
      for(const [dy,widen,d,c]of [[0,1.23,.56,light],[.364,1.49,.612,clay],[.61,1.72,.77,rose]])
        ledge(p,0,h+dy,0,w+widen,.369,d,c,ashlar);
      if(x)pediment(p.at(0,h+.993,.32),2.02,.989,.46);
    }
    for(let j=0;j<7;j++){
      const depth=10.053-.449*j;
      m.box(0,j*.184+.044,depth/2-.397,23.05-.35*j,.214,depth,j%2?0xdf8b5a:rose,ashlar);
    }
    for(const s of both){
      for(const x of [3.02,6.34,9.41])shaft(m.at(s*x,1.232,5.02),9.92,.767,true);
    }
    for(const [y,h,w,d,c]of [[11.36,.41,21.34,5.38,light],[11.74,.44,21,5.08,rust],
      [12.16,.45,21.343,5.29,rose],[12.592,.421,21.75,5.667,light]]){
      m.box(0,y,3.527,w,h,d,c,ashlar);
    }
    for(let j=-15;j<=15;j++)ledge(m,j*.677,11.798,6.04,.337,.359,.193,rose,ashlar);
    pediment(m.at(0,12.91,4.159),7.968,2.445,2.14);
    star(m.at(0,13.933,6.392),.896,light);
    // Upper tholos, finial and two deeply cut half-gables.
    m.box(0,14.18,1.84,20.59,3.49,2.76,0xb85e3f,ashlar);
    m.box(0,15.77,2.883,21.314,.46,4.28,light,ashlar);
    for(const s of both){
      const x=s*7.303;
      m.box(x,19.886,2.02,5.664,8.22,1.648,rust,ashlar);
      const n=m.at(x,16.381,2.868);
      arch(n,0,.197,0,2.29,5.618,rose,dusk,.341,.273,10);
      // Eroded relief inside a narrow niche.
      n.turn([[.136,.632,clay],[.71,.737,rose],[2.5,.389,clay,.196],[3.638,.637,rose],
        [3.93,.336,light]],7,M.rock,false);
      oval(n,0,4.28,.16,.336,.464,.32,rose,M.rock);
      for(const u of both)shaft(m.at(x+1.864*u,16,4.46),7.559,.615,true);
      m.box(x,23.902,2.88,6.237,.783,5.17,rose,ashlar);
      m.box(x,24.35,3.09,6.406,.277,5.37,light,ashlar);
      const a=[s*10.548,24.51,5.3],b=[s*4.29,26.75,5.3],c=[s*4.29,24.51,5.3];
      m.tri(a,b,c,clay,ashlar);
      m.quad(a,b,[b[0],b[1],.361],[a[0],a[1],.361],rose,ashlar);
      m.quad(c,b,[b[0],b[1],.361],[c[0],c[1],.361],rust,ashlar);
      line(m,a,b,.243,light,M.rock,7);
      oval(m,s*4.75,26.937,5.021,.39,.62,.374,rose,M.rock);
    }
    const p=m.at(0,15.58,3.315);
    const layers=[[0,3.55,rust],[.44,3.62,light],[.712,3.14,clay],[.85,3.42,rose]];
    p.turn(layers,24,ashlar);
    p.turn([[.82,1.97,dusk],[7.865,1.97,0x753323]],20,rubble);
    for(let j=-2;j<4;j++){
      const a=(j-.5)*TAU/8;
      shaft(p.at(sin(a)*2.807,.8,cos(a)*2.807),7.422,.519,true);
    }
    p.turn([[8.076,3.45,rust],[8.437,3.72,light],[8.559,3.53,clay],[9.1,3.48,rose],
      [9.18,3.77,light],[9.51,3.87,rose],[11.353,.707,clay],[11.46,.823,light],
      [11.77,.56,rust],[12.409,1.099,rose],[13.112,.951,light],[13.53,.39,clay],
      [13.71,.646,light],[14.12,.128,rose]],24,M.rock);
    for(let j=0;j<22;j++){
      const a=j*TAU/22;
      const b=p.at(0,0,0,a);
      b.box(0,8.867,3.533,.41,.38,.38,light,ashlar);
      line(b,[0,9.488,3.832],[0,11.367,.757],.048,light,M.rock,4);
    }
    // A bronze star suspended on a crossbar clear of the columns.
    for(const s of both)line(p,[s*1.33,7.67,3.515],[s*1.21,8.35,3.268],.087,brass,M.metal);
    line(p,[-1.33,7.67,3.515],[1.33,7.67,3.515],.107,brass,M.metal);
    for(const s of both)line(p,[s*.674,7.67,3.54],[s*.521,5.5,3.54],.035,gold,M.metal);
    star(p.at(0,4.32,3.52),2.381,gold);
    star(p.at(0,4.32,3.714),1.812,0xffac20,8,M.light);
    oval(p,0,4.32,4.202,.414,.414,.209,0xfff4a3,M.light,10);
  }

  function aqaba(m,q,world){
    const b=shore(m,q,world,19.21,14.281,1.86,.069);
    for(const [x,z,w,h,d,l]of [[-12.31,-5.24,5.34,31,6.12,1.2],[-15.74,-.13,4.49,24.4,5.81,.94],
      [-12.87,3.63,2.91,18.16,4.41,-.371],[13.56,-4.41,6.07,33.85,6.927,-.694],
      [14.698,1.316,4.38,29,5.402,1.15],[12.517,4.73,2.29,20.071,4.51,.67],
      [16.74,5.23,2.466,14.651,3.26,-.531],[-6.081,-6.69,6.6,32,5.816,1.317],
      [4.391,-6.28,8.551,30.77,6.71,1.146],[.172,-9.821,6.02,26.684,4.041,-.372]])
      strata(b.at(x,0,z),q,w,h,d,l,true);
    sanctuary(b);
    for(const s of both){
      palm(b.at(s*11.515,-.32,8.067),q,s>0?7.22:9.33,s*1.52,true);
      for(let j=0;j<5;j++)aloe(b.at(s*(11.41+j*1.38),-.36-j*.171,8.77-j*.784),q,q(.64,1.26));
      const p=b.at(s*6.548,0,9.967);
      p.turn([[0,.521,rust],[.35,.431,light],[1.593,.32,clay],[1.848,.492,light]],8,ashlar);
      lamp(p.at(0,1.84,0),.514);
      for(let j=0;j<3;j++)adult(b.at(s*(3.52+j*.716),.188,9.12-s*j*.088,s*(j-.71)),1.68+.093*j,
        [ivory,aqua,fire][j],j?ink:ivory,s);
    }
    const plinth=b.at(-.115,0,10.38);
    plinth.box(0,.248,0,8.16,.525,1.044,rust,ashlar);
    relief(plinth.at(0,.621,.156),"AQABA",1.397,ivory,M.paint);
    skiff(m.at(9.493,0,14.719,1.264),world,0x149aab,true);
  }

  function mosque(m){
    const whiteStone=0xfffaeb,shadow=0xd6c6ad;
    m.box(0,2.978,0,13.13,6.19,9.12,ivory,stucco);
    for(const s of both){
      const f=m.at(0,0,0,s>0?0:PI),side=m.at(0,0,0,s*PI/2);
      for(let j=-2;j<=2;j++){
        const w=j?1.54:2.11,h=j?3.16:4.758;
        const x=2.477*j,base=j?1.18:.16;
        arch(f,x,base,4.59,w,h,whiteStone,marine,.3,.203,7);
        if(j){
          face(f,x,base+1.33,4.602,.072,2.614,shadow);
          face(f,x,base+2.01,4.603,w,.075,shadow);
        }
        f.box(x+1.21,2.66,4.632,.263,5.49,.368,whiteStone,ashlar);
      }
      for(let j=-1;j<2;j++)arch(side,j*2.868,.94,6.59,1.691,3.54,whiteStone,marine,.235,.207,6);
      for(let i=0;i<15;i++){
        const x=.877*(i-7);
        f.box(x,6.39,4.52,.62,.48,.41,whiteStone,ashlar);
        f.rod([x,6.52,4.52],[x,6.948,4.52],.382,.06,whiteStone,stucco,4);
      }
    }
    m.box(0,5.511,0,13.65,.177,9.76,shadow,ashlar);
    m.box(0,5.953,0,13.91,.331,9.828,whiteStone,ashlar);
    const dome=m.at(-.58,6.083,-.38);
    dome.turn([[0,4.02,whiteStone],[1.271,3.877,ivory],[1.496,3.996,shadow],[1.63,4.052,whiteStone],
      [2.431,3.967,whiteStone],[3.57,3.521,white],[4.539,2.493,ivory],[5.28,1.196,white],
      [5.516,.134,whiteStone]],24,stucco);
    for(let i=0;i<18;i++){
      const p=dome.at(0,0,0,i*TAU/18);
      face(p,0,.794,3.938,.596,.825,lapis,M.glass);
      line(p,[0,1.633,4.052],[0,2.431,3.974],.071,shadow);
      line(p,[0,2.431,3.974],[0,3.57,3.544],.07,shadow);
      line(p,[0,3.57,3.544],[0,4.539,2.501],.056,whiteStone);
    }
    const min=m.at(5.632,0,.721);
    min.turn([[0,1.381,whiteStone],[8.081,1.266,ivory],[8.473,1.55,white],[8.938,1.595,shadow],
      [9.018,.848,whiteStone],[12.714,.83,white],[13.097,1.07,shadow],[13.45,1.09,whiteStone],
      [13.66,.57,ivory],[15.18,.564,white],[16.36,.103,white]],10,stucco,false);
    for(let j=0;j<10;j++){
      const b=min.at(0,0,0,j*TAU/10);
      face(b,0,11.081,.847,.304,1.999,marine);
      b.box(0,9.264,1.489,.083,.814,.083,white,stucco);
      b.box(0,9.657,1.49,.99,.11,.14,white,stucco);
    }
    for(const p of [dome.at(0,5.373,0),min.at(0,16.187,0)]){
      post(p,0,0,0,.836,.046,brass,M.metal);
      oval(p,0,.51,0,.175,.185,.175,gold,M.metal);
      for(let j=0;j<10;j++){
        const pt=i=>[.341*sin(i*.46-.8),1.157-.341*cos(i*.46-.8),0];
        line(p,pt(j),pt(j+1),.061,brass,M.metal);
      }
    }
  }

  function fort(m,world){
    m.box(0,2.38,-1.69,14.61,4.91,8.314,0xcb8d5c,ashlar);
    for(const s of both){
      const f=m.at(s*7.148,0,2.188);
      f.turn([[-.35,2.927,rust],[1.35,2.568,0xd18d59],[5.876,2.37,0xf2bc7f],
        [6.054,2.531,clay],[6.359,2.544,light]],14,ashlar,false);
      for(let i=0;i<14;i++){
        const b=f.at(0,0,0,i*TAU/14);
        b.box(0,6.684,2.211,.618,.838,.604,i%3?rose:light,ashlar);
        if(i%2)face(b,0,4.583,2.459,.205,.824,dusk);
      }
      for(let i=0;i<7;i++)m.box(s*(.55+i*1.013),5.176,-5.669,.625,.821,.628,light,ashlar);
    }
    m.box(0,3.49,2.95,6.169,7.094,1.143,light,ashlar);
    arch(m,0,.175,3.538,3.3,4.77,rose,dusk,.52,.462);
    for(let i=-3;i<=3;i++)m.box(i*.853,7.27,3.017,.504,.612,1,rose,ashlar);
    for(const s of both)face(m,s*2.541,4.561,3.54,.19,1.051,rust);
    const p=m.at(-3.218,0,4.531);
    post(p,0,0,0,17.245,.108,white,M.metal,9);
    // The Great Arab Revolt banner, with the green stripe in the centre.
    const flag=world.move(p.at(0,16.988,0),t=>[0,0,0,.131*sin(1.09*t)+.042*sin(2.42*t)]);
    const at=(u,v)=>[8*u,-4*v-.31*u+.07*sin(8*u),.47*sin(11*u+v*.49)*u];
    const split=v=>.792*Math.min(v,1-v);
    for(let j=0;j<12;j++){
      const a=j/12,b=a+1/12;
      const pt=(i,v)=>at(split(v)+(1-split(v))*i/10,v);
      if(!j)flag.tri(at(0,a),at(0,b),pt(0,b),0xc21528,M.flag);
      else if(j===11)flag.tri(at(0,a),at(0,b),pt(0,a),0xc21528,M.flag);
      else flag.quad(at(0,a),at(0,b),pt(0,b),pt(0,a),0xc21528,M.flag);
      for(let i=0;i<10;i++)flag.quad(pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a),
        [0x181926,0x138449,white][Math.floor(j/4)],M.flag);
    }
  }

  function arcade(m,w,h,d,c){
    for(const s of both){
      const f=m.at(s*(w+.55*d),0,0);
      f.box(0,h*.5,0,1.1*d,h,2*d,c,ashlar);
      f.box(0,h-.201,0,1.24*d,.406,2.143*d,light,ashlar);
    }
    const at=(i,r,z)=>[r*cos(i*PI/13),h+r*sin(i*PI/13),z];
    for(let i=0;i<13;i++){
      const v=w+d*(i===6?1.31:1.021),a=i+.007,b=i+.993;
      for(const s of both)m.quad(at(a,w,s*d),at(a,v,s*d),at(b,v,s*d),at(b,w,s*d),i%2?c:rose,ashlar);
      for(const r of [w,v])m.quad(at(a,r,d),at(b,r,d),at(b,r,-d),at(a,r,-d),r===w?rust:light,ashlar);
      for(const j of [a,b])m.quad(at(j,w,d),at(j,v,d),at(j,v,-d),at(j,w,-d),clay,ashlar);
    }
  }

  function dock(m,w,d,y){
    m.box(0,y-.21,0,w,.238,d,wood,M.wood);
    const n=Math.ceil(w/.366);
    for(let j=0;j<n;j++)
      m.box((j+.5-n/2)*w/n,y-.062,0,w/n-.012,.116,d,j%3?cane:0xab6739,M.wood);
    for(const s of both){
      for(const v of both){
        const x=s*(w/2-.224),z=v*(d/2-.229);
        post(m,x,-2.61,z,y+3.146,.146,wood);
        post(m,x,y+.224,z,.19,.158,cord,M.fabric);
        line(m,[x,-.18,z],[x*.489,y-.22,z],.086,bark);
      }
      m.box(0,y-.31,s*d*.473,w+.125,.261,.181,bark,M.wood);
    }
  }

  function jordan(m,q,i,world){
    const p=shore(m,q,world,14.048,[11.762,11.115,8.51,7.11,9.451][i],
      [1.01,1.194,2.041,1.346,1.48][i],[.031,-.209,.151,-.316,.337][i]);
    if(i===0){
      mosque(p.at(-.16,0,-.96,.122));
      palm(p.at(-7.23,0,2.56),q,8.19,-1.723);
      adult(p.at(-1.28,0,5.63),1.747,white,ivory);
    }
    if(i===1){
      fort(p.at(.449,0,-.36,-.073),world);
      palm(p.at(9.167,0,-2.844),q,9.2,1.283);
      for(let j=0;j<3;j++)adult(p.at(.719*j,0,5.149,-.46*j),1.638,[ivory,lapis,wine][j]);
    }
    if(i===2){
      for(let j=-2;j<=2;j++){
        const h=[9.278,15.675,7.387,11.662,6.322][2+j];
        strata(p.at(j*4.237,0,-1.62+1.57*cos(5*j)),q,4.684,h,4.203,-.731);
      }
      strata(p.at(3.76,0,3.156),q,4.319,5.614,2.861,.643);
      palm(p.at(-2.436,0,4.271),q,6.981,1.536);
    }
    if(i===3){
      dock(m.at(1.62,0,5.956),6.69,6.7,1.378);
      skiff(m.at(-5.116,0,9.147,1.251),world,0x18a39e,true);
      skiff(m.at(6.228,0,9.861,1.702),world,0xd93924);
      const f=p.at(-3.922,0,-.917);
      for(const s of both)for(const d of both)post(f,4.21*s,0,2.29*d,3.81,.138,bark);
      for(let j=-5;j<=5;j++)f.box(j*.911,3.64,0,.905,.24,5.638,j%2?ivory:lapis,M.fabric);
      for(let j=0;j<6;j++){
        const box=f.at(j*1.177-3.74,0,1.728,q(-.076,.13));
        box.box(0,.452,0,1.129,.904,1,wood,M.wood);
        for(let l=0;l<3;l++)box.box(0,.142+l*.295,.509,1.14,.242,.112,cane,M.wood);
      }
      palm(p.at(6.133,0,-1.95),q,10.681,1.616);
      adult(p.at(2.072,.043,7.421,.938),1.737,ivory);
    }
    if(i===4){
      // A low excavation in the ochre rock at the old town of Ayla.
      strata(p.at(6.73,0,-3.072),q,5.785,10.31,4.481,.549);
      arcade(p.at(-3.459,0,-.76,-.28),2.073,3.358,1.249,0xe2a262);
      for(const s of both){
        const f=p.at(1.051*s,0,1.496,s*.357);
        for(let j=0;j<8;j++)for(let l=0;l<1+((5*j+1)%4);l++)
          f.box(s*(1.304*j-.246*(l%2)),.24+l*.54,2.35,1.294,.529,1.04,tint(rose,q(.82,1.17)),ashlar);
        shaft(p.at(s*3.969,0,5.352),s>0?6.58:4.38,.543,false);
      }
      palm(p.at(-8.495,0,-.159),q,8.74,-.31);
    }
    for(const s of both)for(let j=0;j<4;j++){
      const z=[5.7,5.2,3.34,.82,4.19][i]-j*.627;
      aloe(p.at(s*(6.617+j*1.194),-.147,z+.456*sin(3.34*j*s)),q,q(.64,1.19));
    }
  }

  atlas.add("aqaba",{main:aqaba,shore:jordan,barrier:gate,emblem:lantern,
    view:{distance:69,x:-3.6,width:41,height:37,angle:.096}});

  // Dahab. The deck, feet, boom and sheet share a local frame. Both
  // ends of the board lift clear of the water and the centre has a rail.
  function board(m,s,c){
    const row=(t,f,color)=>ring(20,a=>{
      const x=cos(a),z=sin(a);
      return [s*f*x,s*(t+.115*x**4),s*.268*f*z*(1+.18*x),color];
    });
    const deck=row(.062,.927,ivory);
    m.skin([row(-.024,.82,marine),row(.008,1,c),row(.051,.985,c),deck],M.paint);
    m.cap(deck,[0,.062*s,0,c],M.paint);
    m.cap(row(-.024,.82,marine),[0,-.024*s,0,marine],M.paint,true);
    for(const x of [-.54,-.22,.221])m.box(x*s,.089*s,0,s*.199,.026*s,s*.348,marine,M.fabric);
  }

  function windsurf(m,s,c,crew){
    board(m,s*1.656,c);
    const pt=(x,y,z=0)=>[x*s,y*s,z*s];
    const at=(u,t)=>{
      const w=2.41*(1-t**1.493)+.213;
      const sweep=.534-t*.713+.21*sin(PI*t);
      return pt(sweep-w*u,.152+5.366*t+(1-t)*u*(1.243+.123*sin(PI*t)),
        .156*t+.35*sin(PI*u)*sin(2.07*t+.547));
    };
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8;
      line(m,at(0,a),at(0,b),s*.061,ink,M.metal);
      line(m,at(1,a),at(1,b),s*.034,ink,M.metal);
      for(let i=0;i<5;i++){
        const u=i/5,v=(i+1)/5;
        let fill=j%4===0?ivory:c;
        if(!i)fill=ink;
        else if(i===4)fill=j%2?gold:ivory;
        else if(j>0&&j<4)fill=j===3?0x398fab:0x9de8e7;
        else if(i+j===8)fill=gold;
        m.quad(at(u,a),at(v,a),at(v,b),at(u,b),fill,M.fabric);
        if(!i||j%2)line(m,at(u,b),at(v,b),s*.022,marine,M.metal,4);
      }
    }
    for(const d of both){
      const clew=at(1,0),grip=pt(-.486,1.421,d*.435);
      line(m,pt(.513,1.476,.028),grip,s*.043,ink,M.metal);
      line(m,grip,clew,s*.038,ink,M.metal);
    }
    if(!crew)return;
    const hip=pt(-1.026,.851,.591),neck=pt(-.864,1.505,.74);
    for(const v of both){
      const knee=pt(-.587+.31*v,.588,.33);
      m.rod(pt(-.612+.44*v,.141,.129),knee,.071*s,.113*s,ink,M.fabric);
      m.rod(knee,hip,.11*s,.14*s,marine,M.fabric);
      m.rod(pt(-.91+.177*v,1.424,.71),pt(-.455+.284*v,1.411,.382),s*.086,s*.048,ink,M.fabric);
    }
    m.rod(hip,neck,.213*s,.261*s,fire,M.fabric,8);
    oval(m,-.83*s,1.71*s,.788*s,.144*s,.194*s,.153*s,0xb67544,M.matte,7);
    oval(m,-.847*s,1.818*s,.781*s,.176*s,.123*s,.17*s,gold,M.paint,7);
  }

  function sailEmblem(m){
    m.turn([[0,1.046,marine,0,0,.62],[.624,2.482,lapis,0,0,.492],
      [1.052,2.73,aqua,0,0,.417],[1.257,1.712,white,0,0,.642]],12,M.paint);
    windsurf(m.at(0,1.251,0),1.826,fire,false);
  }

  // A pressurised leading edge holds the wing in an arch. Camber, seams
  // and transverse struts follow the same surface as the cloth panels.
  function foil(m,w,c,accent,detailed){
    const n=detailed?24:16;
    const at=(u,v)=>{
      const a=u*1.339,t=abs(u),billow=sin(v*PI);
      return [w*(sin(a)*(1-.091*v)+u*.062*billow),
        w*(.88*(cos(a)-1)-v*(.401-.113*t)+.079*billow),
        w*(v*(.483-.156*t)-.201+.217*t*t+.076*billow)];
    };
    for(let i=0;i<n;i++){
      const a=(i*2-n)/n,b=a+2/n;
      const edge=abs((a+b)*.5);
      const rim=edge>.84?ink:edge>.659?accent:c;
      line(m,at(a,0),at(b,0),w*.043,rim,M.fabric,7);
      line(m,at(a,1),at(b,1),w*.017,ink,M.fabric,4);
      for(let j=0;j<6;j++){
        const u=j/6,v=(j+1)/6;
        let color=edge>.793?ink:edge>.668?accent:c;
        if(!j)color=rim;
        if(j===5||edge>.925)color=ink;
        else if(edge>.152+.052*j&&edge<.29+.052*j)color=white;
        else if(edge<.093)color=accent;
        m.quad(at(a,u),at(b,u),at(b,v),at(a,v),color,M.fabric);
        if(i%4===0||i===n-1){
          const x=i===n-1?b:a;
          m.rod(at(x,u),at(x,v),w*(.025-.016*u),w*(.025-.016*v),ink,M.fabric,4);
        }
      }
    }
    return at;
  }

  function windWindow(m,world,h,w,c,trim,phase,tilt){
    // Pivot through the centre of the control bar. Both bridles, their
    // attachment points and the canopy move together under the same gust.
    const b=world.move(m,t=>[0,0,0,.157*sin(.866*t+phase),.081+.044*sin(t*.71+phase),
      tilt+.074*sin(t*.871+phase)+.013*sin(t*1.65)]);
    const at=foil(b.at(0,h,0),w,c,trim,true);
    line(b,[-.611,0,0],[.611,0,0],.067,ink,M.metal);
    for(const s of both){
      const join=[w*.716*s,h-w*1.11,0],end=[s*.504,0,0];
      const wing=(u,v)=>{const [x,y,z]=at(s*u,v);return [x,y+h,z]};
      line(b,end,join,.023,ivory,M.fabric,4);
      line(b,[s*.22,0,0],wing(.49,.12),.018,marine,M.fabric,4);
      line(b,join,wing(.827,0),.023,ivory,M.fabric,4);
      line(b,join,wing(.997,.963),.022,ink,M.fabric,4);
      line(b,end,[s*.504,.48,0],.051,s>0?fire:aqua,M.fabric);
    }
  }

  function kiteMark(m){
    m.turn([[0,.728,marine],[.461,1.532,lapis],[.832,1.212,aqua]],8,M.paint);
    const b=m.at(0,8.666,0);
    const at=foil(b,4.104,fire,gold,false);
    for(const s of both){
      const x=s*3.569;
      line(m,[s*.69,.69,0],[x,4.58,0],.086,marine,M.metal);
      for(const t of [0,1])line(b,[x,-4.086,0],at(s*(t?.993:.751),t),.079,ink,M.metal);
      // A curling streamer stitched to each tip.
      const [u,v,z]=at(s,1);
      const knot=(i,off)=>[u+s*(.425*sin(i*1.03)+off),v-i*.52,z+.624*sin(.74*i)];
      for(let j=0;j<8;j++)b.quad(knot(j,-.148),knot(j,.147),knot(j+1,.147),knot(j+1,-.148),
        j%2?fire:gold,M.fabric);
    }
  }

  function cushions(m,w,c,coffee){
    m.box(0,.086,0,2*w,.172,1.492,bark,M.wood);
    m.box(0,.228,0,2*w,.152,1.442,c,M.fabric);
    m.box(0,.531,-.63,2*w,.66,.23,tint(c,.73),M.fabric);
    for(let i=0;i<5;i++){
      const b=m.at((i-2)*w*.38,.321,-.26,.084*cos(2*i));
      b.box(0,.231,0,w*.347,.467,.34,i%2?ivory:c,M.fabric);
      for(const s of both)face(b,s*w*.107,.23,.176,.052,.428,i%2?fire:gold,M.fabric);
      if(!coffee||i%2===0)continue;
      const d=b.at(0,-.331,1.316);
      d.turn([[0,.32,brass],[.148,.165,bark],[.39,.309,wood],[.422,.426,brass],[.529,.412,cane]],8,M.wood);
      d.turn([[.53,.129,brass],[.68,.145,gold],[.791,.069,brass],[.827,.107,gold]],7,M.metal);
      d.rod([.081,.661,0],[.252,.814,0],.047,.023,brass,M.metal,5);
    }
  }

  // Woven lengths are laid along the ridge. Sew a peaked shade from
  // adjacent panels and let the unsupported edges and seams sag between
  // the poles. The fascia has a diamond weave and knotted tassels.
  function tent(m,w,d,h,c,accent,big=false){
    const p=big?.355:0,side=big?3.671:3.162;
    const at=(u,v)=>{
      const x=abs(u),z=abs(v),t=x<=p&&p?1-x/p:(x-p)/(1-p);
      const ridge=x<p?h-1.42*(1-(x/p)**2):h-(h-side-.197)*(t+.561*t*(1-t));
      const y=side+(ridge-side)*(1-z)**1.976+.125*cos(PI*u*2)
        -.352*sin(PI*x)-.186*sin(PI*z);
      return [u*w*(.93+.07*z*z),y,v*d*(.93+.07*x*x)];
    };
    const n=big?28:20,rows=big?16:12;
    for(let j=0;j<rows;j++){
      const a=j*2/rows-1,b=a+2/rows,edge=Math.min(j,rows-1-j);
      const tone=[accent,c,c,ivory,c,tint(c,.71),c,accent][edge];
      for(let i=0;i<n;i++){
        const u=2*i/n-1,v=u+2/n;
        m.quad(at(u,b),at(v,b),at(v,a),at(u,a),tint(tone,i%2?.946:1),M.fabric);
        if(i===n-1||i%5===0){
          const x=i===n-1?v:u;
          line(m,at(x,a),at(x,b),.047,ivory,M.fabric,4);
        }
      }
    }
    const cut=(u,z,t)=>{const [x,y,v]=at(u,z);return [x,y-t,v+.018*z*t]};
    for(const s of both){
      for(let j=0;j<n;j++){
        const u=2*j/n-1,v=u+2/n,a=(u+v)*.5;
        m.quad(cut(u,s,0),cut(v,s,0),cut(v,s,.558),cut(u,s,.558),j%2?c:tint(c,.82),M.fabric);
        const point=(x,y)=>{const [l,t,f]=cut(x,s,y);return [l,t,f+.037*s]};
        m.quad(point(u,.271),point(a,.028),point(v,.271),point(a,.501),j%2?ivory:gold,M.fabric);
        m.tri(cut(u,s,.548),cut(a,s,.831),cut(v,s,.548),accent,M.fabric);
      }
      // Ropes in tension travel from the roof corners to the pier.
      for(const u of [-1,0,1]){
        const [x,y,z]=at(u,s);
        line(m,[x,0,z],[x,y+.16,z],.086,wood);
        if(u)line(m,[x,y,z],[x*.806,0,z],.039,cord,M.fabric,4);
      }
      for(let j=0;j<9;j++){
        const x=s*w*(.944-.044*j/9);
        const z=d*(-.964+.128*j);
        m.box(x,1.166,z,.081,2.351,.128*d,j%3===0?ivory:c,M.fabric);
      }
    }
    for(const u of big?[-p,p]:[0]){
      const [x,y,z]=at(u,0);
      post(m,x,0,z,y+.292,.136,cane);
      for(let j=0;j<4;j++)post(m,x,.561*j+.817,z,.169,.149,j%2?ivory:wood,M.fabric);
      oval(m,x,y+.31,z,.197,.238,.197,gold,M.metal);
    }
    m.box(0,1.427,-d*.887,w*1.86,2.894,.136,0x542632,M.fabric);
    for(let j=-6;j<=6;j++){
      const x=j*.138*w;
      face(m,x,1.355,-d*.886+.078,w*.119,2.676,j%2?c:accent,M.fabric);
      face(m,x,1.355,-d*.886+.091,.047,2.666,ivory,M.fabric);
    }
    // A woven rug and two runs of low bench seating.
    m.box(0,.012,.3,w*1.58,.036,d*1.5,wine,M.fabric);
    for(let j=-4;j<=4;j++)m.box(0,.033,d*j*.157+.298,w*1.56,.012,.081,j%2?ivory:c,M.fabric);
    for(const s of both){
      cushions(m.at(s*w*.456,.036,-d*.519),w*.394,s>0?fire:lapis,true);
      if(big)cushions(m.at(s*w*.718,.03,d*.163,-s*PI/2),1.9,s>0?lapis:wine,false);
      const [x,y,z]=at(s*.571,1);
      const a=m.at(x,0,z-.12);
      post(a,0,y-1.481,0,1.477,.032,bark);
      lamp(a.at(0,y-1.822,0),.296,5);
    }
  }

  function pennants(m,a,b){
    const at=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-1.166*sin(t*PI),a[2]+t*(b[2]-a[2])];
    const n=17;
    for(let j=0;j<n;j++){
      const p=at(j/n),v=at((j+1)/n),[x,y,z]=at((j+.5)/n);
      line(m,p,v,.033,cord,M.fabric,4);
      m.tri(p,v,[x+.157,y-.56,z+.28],[ivory,fire,gold,aqua][j%4],M.flag);
    }
  }

  function boards(m,n){
    for(let i=0;i<n;i++){
      const p=m.at((i-(n-1)/2)*.883,0,0,.181*sin(2*i));
      const c=[aqua,white,fire,lapis,gold,wine][i%6];
      p.turn([[-.049,.241,ink,0,0,.393],[.34,.376,c,0,0,.28],[1.16,.421,ivory,0,-.117,.261],
        [1.451,.418,c,0,-.153,.266],[2.816,.331,c,0,-.273,.284],[3.41,.039,ivory,0,-.313,.433]],10,M.paint);
      line(p,[0,.337,.103],[0,2.953,-.174],.031,marine,M.paint,5);
    }
    for(const s of both)post(m,s*n*.448,-.11,-.332,2.26,.091,wood);
    m.box(0,1.94,-.344,n*.891,.142,.197,wood,M.wood);
  }

  function dahab(m,q,world){
    const b=shore(m,q,world,19.812,8.35,1.261,-.183,true);
    for(const [x,z,r,h]of [[-6.012,-4.839,4.611,6.314],[-1.064,-5.623,4.748,10.721],
      [3.119,-5.358,3.966,8.1],[5.104,-4.52,3.111,4.311]])
      strata(b.at(x,0,z),q,r,h,3.241,-1.3);
    for(const [x,z,h,l]of [[-13.136,-2.628,10.369,-1.31],[-10.186,-3.252,13.921,1.526],
      [8.827,-3.048,10.871,-1.814],[14.163,-2.831,8.935,1.473]])
      palm(b.at(x,0,z),q,h,l,true);
    for(const s of both)for(let j=0;j<6;j++)
      aloe(b.at(s*(7.4+j*1.388),-.115,-1.714+1.053*cos(j)),q,q(.86,1.55));
    const level=1.531;
    for(const [x,z,w,d,h,color,trim,big]of [[-.888,4.715,6.981,4.181,8.496,0xb82e28,gold,true],
      [-12.614,2.655,3.578,3.092,5.763,marine,aqua,false],[11.346,2.743,4.076,3.487,6.213,0x47202a,fire,false]]){
      const p=m.at(x,0,z);
      dock(p,2*w+1.137,2*d+1.82,level);
      tent(p.at(0,level,0),w,d,h,color,trim,big);
      for(const s of both)for(const v of both){
        const u=s*(w-.331),y=v*(d-.027);
        line(p,[u,-.28,y],[u*.527,level-.164,y],.093,wood);
        post(p,u,-2.184,y,level+2.18,.173,wood);
      }
    }
    const p=m.at(-.842,level,9.743);
    p.box(0,.634,0,6.862,1.364,.216,marine,M.wood);
    for(const y of [.072,1.217])p.box(0,y,.119,6.981,.087,.13,cane,M.wood);
    relief(p.at(0,.242,.118),"DAHAB",.826,ivory,M.paint,1.32);
    for(const s of both){
      const a=[s*15.571,7.416,3.831],v=[s*6.574,6.791,9.11];
      for(const [x,y,z]of [a,v])post(m,x,.611,z,y-.587,.093,wood);
      pennants(m,a,v);
      adult(m.at(s*5.31-.823,level,8.893,-.65*s),1.762,s>0?aqua:ivory,marine,s);
    }
    boards(m.at(-11.712,level,6.112),5);
    m.at(3.535,0,9.91).ladder(0,.031,-.63,level);
    // Launch from the end of the pier, where the control lines clear
    // both tents even at the canopy's lowest point in the gust.
    const trainer=(x,z,h,w,c,trim,phase,tilt)=>{
      const base=m.at(x,level,z);
      const hip=[0,.894,-.099],neck=[0,1.422,-.124];
      base.rod(hip,neck,.181,.254,c,M.fabric,8);
      oval(base,0,1.628,-.094,.139,.191,.132,0xb67544,M.matte,7);
      oval(base,0,1.729,-.103,.149,.112,.14,ink,M.paint,7);
      for(const s of both){
        const knee=[s*.148,.477,s*.201+.053],elbow=[s*.287,1.224,.229];
        base.rod([s*.214,.037,s*.282],knee,.071,.089,ink,M.fabric);
        base.rod(knee,hip,.089,.148,marine,M.fabric);
        base.rod([s*.19,1.368,-.089],elbow,.089,.072,c,M.fabric);
        base.rod(elbow,[s*.308,1.517,.457],.071,.054,0xb67544,M.matte);
      }
      windWindow(base.at(0,1.509,.454),world,h,w,c,trim,phase,tilt);
    };
    trainer(-4.688,9.269,20.938,7.034,fire,gold,.57,.047);
    trainer(11.042,6.748,16.987,5.228,aqua,0xd7fe2d,-.748,.113);
    const surfer=world.move(m.at(6.553,0,15.683,.169),
      t=>[1.82*sin(t*.372),0,.41*cos(.372*t),.186*sin(t*.372),.009,.028*sin(t*1.461)],
      {length:2.989,beam:1.04,draft:.19});
    windsurf(surfer,1.107,fire,true);
  }

  function hammock(m,q){
    for(const s of both)palm(m.at(4.271*s,0,0),q,s>0?10.16:13.33,-s*.887);
    const at=(u,v)=>[u*4.211,.687+1.529*u*u+.279*abs(v),v*(1-u*u)*1.273];
    for(let i=0;i<16;i++){
      const u=i/8-1,t=u+.125;
      for(let j=0;j<9;j++){
        const a=j*2/9-1,b=a+2/9,c=[fire,gold,lapis][j%3];
        if(!i)m.tri(at(u,0),at(t,a),at(t,b),c,M.fabric);
        else if(i===15)m.tri(at(u,a),at(t,0),at(u,b),c,M.fabric);
        else m.quad(at(u,a),at(t,a),at(t,b),at(u,b),c,M.fabric);
      }
      for(const s of both)line(m,at(u,s),at(t,s),.046,cord,M.fabric,4);
    }
    for(const s of both)line(m,at(s,0),at(s,1),.093,wood);
  }

  function diving(m){
    m.box(0,2.38,-1.34,11.67,4.84,5.615,0xffdb9e,stucco);
    m.box(0,4.881,-1.34,12.068,.253,6.072,lapis,stucco);
    m.box(0,5.282,-1.34,11.934,.581,5.738,ivory,stucco);
    for(const s of both){
      arch(m,s*3.48,.91,1.49,2.086,2.688,ivory,marine,.204,.248,8);
      for(let k=-2;k<=2;k++)face(m,s*3.48+k*.346,2.346,1.511,.079,2.107,lapis);
      post(m,s*5.57,0,4.341,3.414,.122,wood);
    }
    arch(m,0,.138,1.492,2.019,3.051,lapis,ink,.216,.199,8);
    for(let j=-6;j<=6;j++){
      const x=j*.92;
      m.quad([x-.463,3.476,4.439],[x+.463,3.476,4.439],[x+.463,4.119,1.467],
        [x-.463,4.119,1.467],j%2?white:aqua,M.fabric);
      face(m,x,3.332,4.437,.93,.316,j%2?white:aqua,M.fabric);
    }
    relief(m.at(0,4.231,1.717),"DIVE",.902,marine);
    for(let i=0;i<6;i++){
      const f=m.at(1.71+i*.628,0,3.886,i*.028);
      f.turn([[0,.201,ink],[.177,.238,ink],[.209,.233,white],[.852,.225,0xb7c7d4],
        [.917,.225,gold],[1.021,.17,gold],[1.082,.071,ink]],8,M.metal);
      f.box(0,1.107,0,.284,.081,.077,lapis,M.paint);
      line(f,[.133,1.097,0],[.281,.926,.21],.032,ink,M.fabric);
      line(f,[.281,.926,.21],[.186,.394,.14],.032,ink,M.fabric);
    }
    for(let i=0;i<4;i++){
      const p=m.at(-4.558+i*.561,.021,3.568);
      p.turn([[0,.181,ink,0,0,.611],[.296,.194,ink,0,0,.726],[.426,.152,aqua,0,-.031,.662],
        [1.315,.264,i%2?fire:aqua,0,-.189,.294]],7,M.paint);
    }
  }

  function camel(m){
    const tawny=0xc68a50,cream=0xe6b77c;
    oval(m,0,1.523,0,1.072,.572,.431,tawny,M.matte,9);
    oval(m,-.18,1.951,0,.697,.546,.424,tawny,M.matte,7);
    for(const s of both){
      for(const t of both){
        const hip=[s*.71,1.584,t*.241],knee=[s*.872+t*.119,.859,t*.282];
        const ankle=[s*.634+t*.204,.168,t*.274];
        oval(m,hip[0],hip[1],hip[2],.281,.412,.194,tawny,M.matte);
        m.rod(hip,knee,.195,.088,tawny,M.matte,6);
        m.rod(knee,ankle,.093,.069,cream,M.matte,6);
        oval(m,ankle[0]+.051,.105,ankle[2],.159,.096,.103,wood,M.matte,5);
      }
      m.box(-.188,1.75,s*.44,1.22,.921,.091,wine,M.fabric);
      for(let j=-2;j<=2;j++)m.box(-.188+.212*j,1.747,s*.492,.075,.919,.024,j%2?ivory:gold,M.fabric);
      line(m,[s*.399-.131,1.651,.5],[s*.399-.131,1.651,-.5],.097,wood);
    }
    oval(m,-.194,2.348,0,.617,.219,.484,wine,M.fabric,7);
    line(m,[-.799,1.886,0],[-1.28,.679,-.154],.041,cane);
    m.rod([.722,1.341,0],[1.276,1.826,0],.313,.209,tawny,M.matte,7);
    m.rod([1.276,1.826,0],[1.418,2.742,0],.213,.154,tawny,M.matte,7);
    oval(m,1.516,2.752,0,.296,.206,.167,cream,M.matte);
    oval(m,1.779,2.671,0,.241,.124,.159,tawny,M.matte);
    for(const s of both){
      oval(m,1.562,2.819,s*.139,.041,.039,.037,ink,M.matte,4);
      m.rod([1.349,2.849,s*.115],[1.268,3.027,s*.155],.065,.024,tawny,M.matte,4);
      line(m,[1.769,2.766,s*.129],[1.732,2.568,s*.141],.029,wine);
    }
    line(m,[1.732,2.568,.151],[1.273,1.693,.176],.024,cord);
  }

  function reedHut(m,q,h,r){
    m.turn([[-.07,r,wood],[h,r,cane]],12,M.wood,false);
    for(let j=0;j<22;j++){
      const p=m.at(0,0,0,j*TAU/22);
      post(p,0,0,r*.985,h,.063,wood);
      if(j%5===0)face(p,0,h*.53,r+.013,1.014,h*.492,ink);
    }
    face(m,0,1.168,r+.019,1.399,2.336,bark);
    m.turn([[h-.125,r*1.229,bark],[h+.171,r*1.277,0xc0894a],
      [h+2.457,r*.251,0xe2be71],[h+2.861,.251,cord]],16,M.wood,false);
    for(let i=0;i<64;i++){
      const f=m.at(0,0,0,i*TAU/64);
      f.tri([-.31,h+.106,r*1.298],[.31,h+.106,r*1.298],[.06,h-q(.144,.516),r*1.308],
        i%2?cane:cord,M.wood);
      f.rod([0,h+.033,r*1.268],[0,h+2.51,.203*r],.147,.044,tint(0xcc9b56,q(.75,1.15)),M.wood,4);
    }
  }

  function sinai(m,q,i,world){
    const b=shore(m,q,world,14.18,[8.841,10.89,9.273,7.353,7.06][i],
      [.88,1.254,1.021,.962,1.134][i],[.36,-.16,.14,-.38,.118][i],true);
    if(i===0){
      hammock(b.at(-1.54,0,1.622,.253),q);
      palm(b.at(7.783,0,-1.44),q,8.802,.894);
      strata(b.at(2,0,-3.176),q,5.164,4.421,3.873,-1.536);
      cushions(b.at(-1.274,.036,4.31,PI),2.474,lapis,false);
    }
    if(i===1){
      diving(b.at(-1.316,0,-1.694));
      palm(b.at(6.136,0,-.181),q,9.252,1.115);
      adult(b.at(-.916,0,4.178),1.786,aqua,ink,1);
      const f=m.at(1.248,0,9.36);
      dock(f,3.631,6.953,1.321);
      f.ladder(1.13,3.459,-.73,1.321);
    }
    if(i===2){
      for(const [x,z,r,h]of [[-7.11,-.93,5.681,10.43],[-1.718,-2.951,5.031,15.416],
        [3.534,-2.741,4.133,8.916],[-5.124,1.928,4.916,4.546]])
        strata(b.at(x,0,z),q,r,h,r*.66,-.817);
      palm(b.at(6.472,0,2.297),q,9.84,.646);
      camel(b.at(1.87,0,3.797,.543));
      adult(b.at(4.137,0,2.74,-.172),1.815,ivory,white,1);
    }
    if(i===3){
      boards(b.at(-5.23,0,2.113),6);
      palm(b.at(-6.919,0,-1.365),q,11.91,-.463);
      palm(b.at(5.734,0,-1.894),q,9.729,1.644);
      for(const s of both)windsurf(b.at(2.121+2.063*s,0,2.358+s*.714,.273*s),.993,s>0?gold:aqua,false);
      const p=world.move(m.at(-.642,0,10.749,-.213),
        t=>[2.531*sin(.48*t),0,.1*sin(t),.163*sin(.52*t),0,.033*sin(t)],
        {length:2.891,beam:1.04,draft:.189});
      windsurf(p,1.091,wine,true);
    }
    if(i===4){
      reedHut(b.at(3.627,0,-1.106),q,3.35,2.731);
      reedHut(b.at(-2.861,0,1.087),q,2.914,2.191);
      skiff(m.at(-2.152,0,10.325,1.784),world,lapis);
      palm(b.at(-7.448,0,-.599),q,9.762,-.912);
      adult(b.at(4.44,0,3.268,-.33),1.781,fire,ivory,-1);
    }
    for(const s of both)for(let j=0;j<4;j++)
      aloe(b.at(s*(7.623+j*1.108),-.121,1.191*sin(j*.93)+.207),q,q(.89,1.271));
  }

  atlas.add("dahab",{main:dahab,shore:sinai,barrier:kiteMark,emblem:sailEmblem,
    view:{distance:61,x:-2.1,width:39,height:26,angle:.161}});
})();
