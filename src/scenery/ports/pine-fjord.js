(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, mix, forms: { orb } } = k;
  const { atlas, rubble, turf, brick, ashlar, face, adult, pick, spruce, reeds, hip, both } = k.shore;
  const { sin, cos, PI, hypot } = Math;
  const tar = 0x412c26, pine = 0x9c5c32, oak = 0xc98b4e, endgrain = 0xffce81;
  const rust = 0xaf3523, ochre = 0xe58924, milk = 0xffeed0, iron = 0x303e43;
  const gilt = 0xffc15b, slate = 0x295664, red = 0xd33828, ice = 0xe3fbff;
  const needles = [0x315d43, 0x2a5953, 0x467043, 0x527837, 0x487351];
  const granite = [0x616d77, 0x687981, 0x818481, 0x60646c, 0x8f928e];

  // Timbers squared off on the saw. The thin sides keep their orientation
  // even where the frame changes rake, for example along the ship's gunwale.
  function timber(m, a, b, w, d, c, mat = M.wood) {
    const x = b[0]-a[0], y = b[1]-a[1], z = b[2]-a[2], u = hypot(x,z), l = hypot(u,y);
    const ca = u ? x/u : 1, sa = u ? z/u : 0;
    const p = (f,s,t) => [f[0]-s*w*.5*y*ca/l - t*d*.5*sa,
      f[1]+s*w*.5*u/l, f[2]-s*w*.5*y*sa/l + t*d*.5*ca];
    const section = f => [p(f,-1,1),p(f,1,1),p(f,1,-1),p(f,-1,-1)];
    const A = section(a), B = section(b);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      m.quad(A[i], B[i], B[j], A[j], i===3?tint(c,.73):c, mat);
    }
    m.quad(...A,c,mat);
    m.quad(...B.reverse(),c,mat);
  }

  function crag(m,q,r,h,depth=1,snow=false) {
    const n=8, c=pick(q,granite), lean=q(-.21,.21);
    const cuts=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n+q(-.14,.14), radius=q(.74,1.04)*r;
      return [cos(a)*radius,sin(a)*radius*depth,q(-.09,.035),q(.79,1.16)];
    });
    const row=(f,width,color,shift=0)=>cuts.map(([x,z,dy,shade])=>[
      x*width+lean*r*f, (f+dy)*h, z*width+shift*r, tint(color,shade)
    ]);
    const crown=row(.86,.64,c,-.044);
    m.skin([row(-.32,1,tint(c,.46)),row(.126,1,c),row(.28,.91,tint(c,.83),-.034),
      row(.306,.94,tint(c,1.11)),row(.64,.79,c),crown],M.rock,false);
    const peak = row(.966,.47,snow?ice:tint(c,1.16),-.031);
    const top=snow?M.snow:M.rock;
    m.skin([crown,peak],top,false);
    m.cap(peak,[lean*r,h,.03*r,snow?ice:c],top);
  }

  // The convex building terrace gives way to coves and spits at the
  // waterline. Use the same shore points to place foam, wrack and boulders.
  function terrace(m,q,world,r,d,h,green,rocky=false,cove=-1) {
    const n = r>15 ? 44 : 26, phase=q(0,TAU);
    const rays=Array.from({length:n},(_,j)=>{
      const a=j*TAU/n;
      const f=cove<0?.959+.056*sin(a*3+phase)+.029*cos(5*a)+q(-.027,.023)
        :.891+.102*sin(a*3+cove*1.824)+.087*cos(a*5-cove*.89)+q(-.049,.064);
      return [r*cos(a),d*sin(a),f,q(-.13,.14),q(.73,1.13)];
    });
    const row=(y,scale,c,rough=1)=>rays.map(([x,z,f,v,t])=>{
      const s=scale+(f-.956)*rough;
      const inset=cove<0?0:rough*(cove===1?.036*x:0);
      return [x*s,y+v*rough,z*s+inset,tint(c,t)];
    });
    const water=row(.057,.95,0x57534b), grass=row(h,.809,green,0);
    const lip=row(h*.84,.85,rocky?0x88918e:0x798339,cove>=0?.22:.49);
    m.skin([row(-4,.88,0x343d42),row(-.45,.96,0x46423b),water,
      row(h*.28,.929,rocky?0x6a726e:0xb49978),row(h*.49,.897,0x827760,.87),lip],rubble,false);
    m.skin([lip,grass],turf);
    m.cap(grass,[0,h,0,green],turf);
    world.shoreline(m,water,Math.min(r,d),1);
    for(let j=0;j<n;j+=3) {
      const [x,,z]=water[j], b=m.at(x*.928,0,z*.931,q(0,TAU));
      const size=q(.52,1.15);
      b.turn([[-1.93,size,0x43403a],[h*.19,size,0x6e6e62],[h*q(.33,.72),size*.69,
        pick(q,granite),.19,.08,.72]],6,M.rock,false);
    }
    if(cove>=0) {
      // Shingle beaches, exposed roots and low fissured outcrops interrupt
      // the green edge. Keep the reed beds aligned with their own coves.
      for(let j=0;j<n;j++) {
        const [x,,z]=water[j],b=m.at(x*.944,0,z*.944,j*TAU/n);
        if((j+2*cove)%4===0) {
          const size=q(.69,1.228);
          b.turn([[-1.42,size,0x453e30],[h*.416,size*1.21,0x857359],
            [h*.747,size*.853,0x988772,.12,.17,.721],[h*.841,size*.58,0x7f883b,.19,.28,.81]],7,M.rock,false);
        }
        if((j+3*cove)%5===1) {
          for(let l=0;l<14;l++) {
            const u=q(-.344,.34), v=q(-1.504,1.5);
            b.tri([u,-.327,v-.126],[u,.124,v+.147],[u+q(.04,.31),q(.543,1.674),v+.051],
              l%2?0x927535:0x77873d,M.leaf);
          }
        }
      }
    }
    return m.at(0,h,0);
  }

  // Wind-pruned pines. The bent crown grows from a pale, flaking bole.
  // Separate whorls leave glimpses of the branches against the sky.
  function tree(m,q,h,near=false,dense=false) {
    const col=pick(q,needles);
    if(!near) return spruce(m,q,h,h*q(.119,.176),col,dense?1:0);
    const lean=q(-.041,.039), point=t=>[lean*h*t,h*t,t*t*h*.044];
    for(const [a,b,r,s,c] of [[-.065,.24,.028,.018,tar],[.24,.49,.018,.014,0x935438],
      [.49,.74,.014,.009,0xb77241],[.74,.94,.009,.003,pine]])
      m.rod(point(a),point(b),h*r,h*s,c,M.wood,6);
    for(let i=0;i<11;i++) {
      const a=i*2.399, f=.28+.058*i, w=h*(.123-.004*i)*q(.74,1.14);
      const [x,y,z]=point(f), end=[x+w*cos(a),y+h*(i<2?.023:.076),z+w*sin(a)];
      m.rod([x,y,z],end,h*.0084,h*.0026,i<2?tar:pine,M.wood,4);
      if(i<2)continue;
      const r=h*q(.091,.123)*(1-i*.039);
      const tips=Array.from({length:7},(_,j)=>{
        const u=a+j*TAU/7;
        return [end[0]+r*cos(u),end[1]-h*q(.021,.071),end[2]+r*sin(u),tint(col,q(.65,1.3))];
      });
      k.whorl(m,[end[0],end[1]+.085*h,end[2],tint(col,1.34)],tips,i%3===0,50);
    }
    const [x,y,z]=point(.67);
    spruce(m.at(x,y,z),q,.33*h,.126*h,tint(col,1.153),0);
    if(!dense)return;
    for(let j=0;j<7;j++) {
      const t=.39+j*.071, a=j*2.38+1.93, [u,v,w]=point(t);
      const r=h*q(.102,.166)*(1-j*.048);
      const tips=Array.from({length:8},(_,i)=>{
        const angle=i*TAU/8+a;
        return [u+r*cos(angle),v-q(.021,.071)*h,w+r*sin(angle),tint(col,q(.65,1.124))];
      });
      k.whorl(m,[u,v+.147*h,w,tint(col,1.15)],tips,j%2===1,50);
    }
  }

  function berries(m,q,count) {
    for(let j=0;j<count;j++) {
      const a=j*2.399, x=cos(a)*q(.38,1.43), z=sin(a)*q(.39,1.04);
      const h=q(.58,1.23), leaf=pick(q,[0x557328,0x97a03a,0x769336]);
      m.at(x,0,z).turn([[-.21,.32,0x3c532b],[.53*h,.74,leaf],[h,.37,tint(leaf,1.3),.15]],5,50);
      for(let i=0;i<6;i++) {
        const d=a+i*2.4, u=x+.46*cos(d)+.09, v=z+.46*sin(d), y=h*q(.81,1.03);
        const c=j%3?0xe33622:0x5559ac;
        m.tri([u-.136,y,v],[u+.115,y,v],[u,y+.179,v],c,M.leaf);
        m.tri([u,y,v+.12],[u,y,v-.119],[u+.02,y+.182,v],tint(c,1.29),M.leaf);
      }
    }
  }

  // Bark, pale sapwood, heartwood and two radial seasoning cracks on the
  // cut ends. The anchor is at mid-length with the trunk along local Z.
  function log(m,r,l,c=pine,near=false,n=near?12:8) {
    m.rod([0,0,-l/2],[0,0,l/2],r,r*.964,c,M.wood,n);
    for(const s of both) {
      const f=m.at(0,0,s*l/2,s===1?0:PI), end=s<0?r:r*.964;
      f.rod([0,0,-.013],[0,0,.012],end,end,tar,M.wood,n,true);
      f.rod([0,0,.012],[0,0,.024],end*.84,end*.84,endgrain,M.wood,n,true);
      if(near) {
        f.rod([.04*r,0,.025],[.04*r,0,.036],r*.54,r*.52,oak,M.wood,9,true);
        for(const t of [.6,3.8]) {
          const x=r*cos(t),y=r*sin(t);
          f.tri([x*.84,y*.84,.038],[x*.45,y*.38,.038],[x*.52,y*.57,.038],tar,M.wood);
        }
      }
    }
    if(!near)return;
    for(let j=0;j<n-5;j++) {
      const a=j*TAU/(n-5),x=cos(a)*r,z=sin(a)*r;
      m.rod([x*.96,z*.96,-.38*l],[x*.941,z*.941,.41*l],r*.053,r*.032,
        j%2?tint(c,1.33):tint(c,.73),M.wood,3);
    }
  }

  function boards(m,q,w,h,d,c,gable=0) {
    m.box(0,h*.5,0,w,h,d,tint(c,.73),M.wood);
    for(const side of both) {
      const f=m.at(0,0,side*d*.5,side<0?PI:0);
      if(gable)f.tri([-w/2,h,0],[w/2,h,0],[0,h+gable,0],c,M.wood);
      for(const [wall,span,rise] of [[f,w,gable],[m.at(side*w*.5,0,0,side*PI/2),d,0]]) {
        const n=Math.ceil(span/.48);
        for(let i=0;i<n;i++) {
          const x=((i+.5)/n-.5)*span, y=h+rise*(1-2*Math.abs(x)/span);
          face(wall,x,y/2,.017,span/n-.013,y,tint(c,q(.865,1.096)),M.wood);
          if(!(i%3))wall.box(x,y*.5,.043,.082,y,.068,tint(c,1.13),M.wood);
        }
        for(const s of both)wall.box(s*(span/2-.121),h*.5,.051,.251,h,.169,milk,M.wood);
        for(const y of [.123,h-.136])wall.box(0,y,.094,span,.25,.164,milk,M.wood);
      }
    }
  }

  function window(m,w,h,near=true,c=milk) {
    face(m,0,0,.102,w+.29,h+.29,tar,M.wood);
    face(m,0,0,.127,w,h,0x527988,51);
    for(const s of both) {
      m.box(s*w/2,0,.193,.133,h+.31,.176,c,M.wood);
      m.box(0,s*h/2,.201,w+.61,.157,.29,c,M.wood);
    }
    face(m,0,0,.163,.086,h,c,M.wood);
    for(const s of both)face(m,0,s*h*.165,.163,w,.068,c,M.wood);
    if(near) {
      for(const s of both) {
        face(m,s*.237*w,.352*h,.15,.376*w,.212*h,0x85b2b4,M.glass);
        m.box(s*(w/2+.198),h/2-.138,.143,.179,.31,.162,tint(c,.86),M.wood);
      }
      m.box(0,-h/2-.146,.248,w+.44,.178,.42,tint(c,.83),M.wood);
    }
  }

  // A folded ridge cap and standing seams over the raised roof boards.
  function gable(m,w,d,h,c,near=false) {
    for(const s of both) {
      const f=m.at(0,0,0,s===1?0:PI);
      const pt=(t,z,y=0)=>[w*t/2,h*(1-t)+y,z];
      const a=pt(0,-d/2),b=pt(0,d/2),u=pt(1,d/2),v=pt(1,-d/2);
      f.quad(a,b,u,v,c,M.metal);
      f.quad(pt(1,-d/2,-.18),pt(1,d/2,-.18),pt(0,d/2,-.18),pt(0,-d/2,-.18),tar,M.wood);
      f.box(w/2,-.09,0,.26,.38,d,milk,M.wood);
      for(const t of both) {
        timber(f,pt(0,t*d*.5),pt(1,t*d*.5),.44,.32,milk);
        timber(f,pt(0,t*d*.5,.211),pt(1,t*d*.5,.211),.106,.36,tint(c,1.2),M.metal);
      }
      if(near) {
        for(let i=1;i<d;i++) {
          const z=d/2-i;
          timber(f,pt(.011,z,.024),pt(.99,z,.024),.065,.104,tint(c,1.36),M.metal);
        }
        f.rod([w*.511,0,-d/2],[w*.511,0,d/2],.109,.109,iron,M.metal,7,true);
      }
    }
    m.box(0,h+.016,0,.46,.34,d+.41,tint(c,1.22),M.metal);
  }

  function plat(m,q,w,d,h,n,rail=false) {
    m.box(0,h-.352,0,w,.37,d,tar,M.wood);
    const steps=Math.ceil(w/.42);
    for(let i=0;i<steps;i++)
      m.box(((i+.5)/steps-.5)*w,h-.105,0,w/steps-.012,.21,d,tint(oak,q(.76,1.08)),M.wood);
    for(const side of both) {
      const f=m.at(0,0,side*(d/2-.28),side>0?0:PI);
      for(let i=0;i<=n;i++) {
        const x=(i/n-.5)*(w-.59);
        f.rod([x,-3,0],[x,h+(rail?1.09:.43),0],.25,.211,tar,M.wood,8,true);
        f.rod([x,.07,0],[x,.71,0],.262,.253,iron,M.metal,8);
        if(i)timber(f,[x,-.01,0],[x-(w-.59)/n,h-.41,0],.197,.23,pine);
      }
      if(rail)for(const y of [.48,1.048])f.box(0,h+y,0,w,.118,.168,pine,M.wood);
    }
  }

  // The two shrouds, their iron tyres, buckets, spokes and axle rotate as
  // one assembly. Only the bearing blocks and trestle stay on the bank.
  function millWheel(m,world) {
    const f=world.move(m,t=>[0,0,0,0,0,t*.32]);
    const r=7.59, count=36;
    const p=(a,r,z,t=0)=>[r*cos(a)-t*sin(a),r*sin(a)+t*cos(a),z];
    for(const s of both) {
      const z=1.491*s;
      for(let j=0;j<count;j++) {
        const a=j*TAU/count,b=(j+1)*TAU/count;
        const wood=j%3?oak:0xab6a3c;
        for(const [v,w,h,c,mat] of [[6.211,6.91,.158,wood,M.wood],
          [6.187,6.31,.183,iron,M.metal],[6.81,6.969,.202,tar,M.metal]]) {
          const A=p(a,v,z-h),B=p(b,v,z-h),C=p(b,w,z-h),D=p(a,w,z-h);
          const E=p(a,v,z+h),F=p(b,v,z+h),G=p(b,w,z+h),H=p(a,w,z+h);
          f.quad(A,B,C,D,c,mat);
          f.quad(H,G,F,E,c,mat);
          f.quad(D,C,G,H,c,mat);
          f.quad(E,F,B,A,tint(c,.7),mat);
        }
        if(j%3===0) {
          timber(f,p(a,.42,z),p(a,6.52,z),.47,.375,pine);
          for(const d of both)timber(f,p(a,4.228,z),p(a+d*.177,6.305,z),.174,.312,oak);
          f.rod(p(a,6.58,z),p(a,6.58,z+.261*s),.125,.125,gilt,M.metal,7,true);
          f.rod(p(a,1.02,z),p(a,1.02,z+.29*s),.124,.124,iron,M.metal,7,true);
        }
      }
      for(const [b,r,c] of [[.132,1.39,oak],[.238,.87,iron],[.35,.573,ochre]])
        f.rod([0,0,z],[0,0,z+b*s],r,r,c,M.metal,18,true);
    }
    for(let j=0;j<count;j++) {
      const a=j*TAU/count;
      const bucket=(u,v,t)=>p(a,6.56+u*1.03,v*1.79,-u*.28+t*.083);
      const corners=(t)=>[bucket(0,-1,t),bucket(1,-1,t),bucket(1,1,t),bucket(0,1,t)];
      const left=corners(-1),right=corners(1);
      const c=j%3?0xce8038:0xe49940;
      f.quad(...left,c,M.wood);
      f.quad(...right.slice().reverse(),tint(c,.78),M.wood);
      for(let i=0;i<4;i++) {
        const l=(i+1)%4;
        f.quad(left[l],left[i],right[i],right[l],i===1?endgrain:pine,M.wood);
      }
      for(const z of both)f.rod(p(a,6.91,z*1.44,.21),p(a,r-.08,z*1.44,-.15),.066,.054,iron,M.metal,5);
    }
    f.rod([0,0,-7.77],[0,0,3.54],.435,.435,iron,M.metal,14,true);
    f.rod([0,0,3.55],[0,0,3.66],.306,.296,gilt,M.metal,10,true);
    const frame=m.at(0,0,2.77);
    frame.box(0,-.298,0,2.155,1.13,1.035,tar,M.wood);
    frame.box(0,.334,0,1.388,.714,1.139,iron,M.metal);
    frame.rod([0,0,0],[0,0,.616],.603,.598,0x9e845c,M.metal,15,true);
    for(const s of both) {
      timber(frame,[s*3.65,-9,0],[s*.57,-.641,0],.475,.608,pine);
      frame.box(s*.84,-.3,0,.144,1.226,1.063,iron,M.metal);
      frame.rod([s*.84,.254,0],[s*.84,.511,0],.113,.113,gilt,M.metal,6,true);
    }
    frame.box(0,-4.72,0,5.128,.311,.749,tar,M.wood);
  }

  function splash(m,q,w) {
    for(let i=0;i<27;i++) {
      const a=i*2.4, r=w*q(.12,.87), x=r*cos(a),z=r*sin(a)*.59;
      const h=q(.26,1.27),c=i%3?0xc2f9fb:0x88cede;
      const peak=[x*1.17,h,z+.19];
      m.tri([x-.31,-.23,z],[x+.26,-.32,z+.41],peak,c,M.falls);
      m.tri(peak,[x+.26,-.32,z+.41],[x-.06,.088,z+.58],ice,M.falls);
    }
  }

  function sluice(m,q) {
    const x=15.36,z=9.51;
    crag(m.at(x,0,-.7),q,4.62,19.82,1.31);
    crag(m.at(x+2.55,0,2.4),q,2.79,11.1);
    crag(m.at(x-.78,0,-5),q,3.8,20.44,.95);
    m=m.at(0,1.65,0);
    for(const s of both) {
      const X=x+s*1.38;
      for(const d of [4.1,z+1.24]){
        m.box(X,6.12,d,.48,19.38,.47,tar,M.wood);
        for(const y of [2.26,6.51,10.75,15.2])m.box(X,y,d,.501,.33,.507,iron,M.metal);
      }
      for(let j=0;j<3;j++){
        const y=2.26+j*4.24;
        timber(m,[x+1.38*s,y,z+1.24],[x-1.38*s,y+4.24,z+1.24],.21,.224,pine);
        timber(m,[X,y,4.1],[X,y+4.24,z+1.24],.24,.25,pine);
        timber(m,[X,y,z+1.24],[X,y+4.24,4.1],.24,.25,pine);
        m.box(X,y,z-2.08,.38,.27,7.1,oak,M.wood);
        if(s===1)m.box(x,y,z+1.24,3.4,.28,.34,oak,M.wood);
      }
      timber(m,[X,10.07,z+1.24],[10.62,15.35,z+1.24],.46,.402,tar);
      m.box(X,15.31,z,.46,.352,3.022,tar,M.wood);
      m.box(x+s*1.34,16.12,3.78,.245,1.26,8.74,pine,M.wood);
      m.box(10.98,16.019,z+s*1.285,11.89,1.071,.231,oak,M.wood);
      m.box(10.98,16.59,z+s*1.285,12.14,.167,.279,tar,M.wood);
      for(let j=0;j<8;j++) {
        const u=5.29+j*1.6;
        m.box(u,16.066,z+s*1.285,.143,1.25,.285,iron,M.metal);
        m.rod([u,16.28,z+s*1.41],[u,16.28,z+s*1.48],.086,.075,gilt,M.metal,6,true);
      }
    }
    m.box(x,15.64,4.015,2.801,.386,8.43,tar,M.wood);
    m.box(10.98,15.572,z,11.896,.424,2.804,tar,M.wood);
    m.box(x,16.13,4.068,2.41,.2,8.55,0x83cbe4,M.falls);
    m.box(11.02,16.064,z,11.897,.199,2.432,0x9fe0ee,M.falls);
    // Flow leaves the lip tangentially and curves into the upper buckets.
    for(let i=0;i<12;i++) {
      const u=z+(i-6)*.195, c=pick(q,[ice,0x97eafd,0x7cc4d5,0xd4fbff]);
      const speed=q(2.49,3.114);
      const p=(t,d)=>[5.13-t*speed,16.14-4.483*t*t+.06*sin(i+d),u+.195*d+.096*t*sin(i)];
      for(let j=0;j<6;j++) {
        m.quad(p(j/6,0),p((j+1)/6,0),p((j+1)/6,1),p(j/6,1),c,M.falls);
        if(i===11||i===0)m.rod(p(j/6,1),p((j+1)/6,1),.266,.295,c,M.falls,6);
      }
    }
    splash(m.at(4.3,-1.65,z),q,3.12);
    for(let i=0;i<13;i++) {
      const x=q(1.071,2.759), y=q(10.03,12.531);
      m.rod([x,y,z+1.91],[x-.419,y-q(.417,1.961),z+1.981],.087,.029,
        i%3?ice:0x84e8f4,M.falls,4);
    }
  }

  function sawmill(site,q,world) {
    const m=site.at(0,0,0,.264);
    const base=terrace(m.at(0,0,-4),q,world,18.86,12.94,2.3,0x768337);
    const hall=base.at(-5.65,0,2.06);
    hall.box(0,.162,0,14.18,1.63,14.29,0x89776a,rubble);
    const walls=hall.at(0,.96,0);
    boards(walls,q,14,11,14,0xcf3f29,6.76);
    gable(walls.at(0,10.56,0),16.01,16.29,7.58,0x246057,true);
    for(const angle of [0,PI,PI/2,-PI/2]) {
      const f=walls.at(0,0,0,angle).at(0,0,7);
      f.box(0,5.17,.169,14,.241,.236,milk,M.wood);
      for(const x of [-4.56,0,4.56]) {
        window(f.at(x,7.944,0),2.27,3,angle===0);
        if(angle===0)continue;
        window(f.at(x,2.707,0),2.18,2.69,false);
      }
      if(angle===0||angle===PI) {
        if(angle===0) {
          const dial=f.at(0,12.798,.212);
          // A saw-toothed brass clock above the loading bay.
          dial.rod([0,0,-.139],[0,0,.138],1.636,1.636,iron,M.metal,28,true);
          dial.rod([0,0,.138],[0,0,.219],1.366,1.366,endgrain,M.paint,28,true);
          for(let j=0;j<24;j++) {
            const a=j*TAU/24, pt=(r,t,z)=>[r*cos(a+t),r*sin(a+t),z];
            dial.tri(pt(1.529,0,.13),pt(1.939,.002,.131),pt(1.573,.248,.15),gilt,M.metal);
            if(!(j%2))dial.rod(pt(1.134,0,.241),pt(1.284,0,.241),.043,.056,tar,M.metal,5,true);
          }
          for(const [a,r] of [[.874,1.066],[2.67,.807]])
            dial.rod([0,0,.276],[r*cos(a),r*sin(a),.276],.077,.058,tar,M.metal,6,true);
          dial.rod([0,0,.283],[0,0,.369],.139,.137,red,M.metal,8,true);
        } else window(f.at(0,12.834,0),2.1,2.48,false);
        for(const s of both)timber(f,[6.866*s,11.05,.19],[0,17.334,.19],.252,.236,milk);
      }
    }
    const lintel=walls.at(0,0,7);
    // Loading bay with two boarded sliding doors, a braced canopy, and
    // a reciprocating gang saw between two guides above the log carriage.
    face(lintel,0,2.5,.111,10.79,4.87,0x352722,M.wood);
    lintel.box(0,4.811,.316,13.731,.128,.26,iron,M.metal);
    for(const s of both) {
      const f=lintel.at(s*5.36,0,.172);
      f.box(0,2.32,0,2.741,4.5,.245,tint(rust,1.16),M.wood);
      for(const y of [.29,4.36])f.box(0,y,.169,2.73,.226,.198,milk,M.wood);
      timber(f,[-1.28*s,.44,.173],[1.28*s,4.32,.173],.218,.18,milk);
      f.box(0,2.331,4.656,.395,5.13,.392,tar,M.wood);
      timber(f,[0,3.11,4.656],[-1.591*s,4.492,4.656],.22,.257,oak);
      f.box(0,4.77,2.451,.321,.29,5.041,tar,M.wood);
      f.box(0,3.271,5.038,.171,.171,.91,iron,M.metal);
      lamp(f.at(0,3.227,5.386),.816);
      for(const x of [-4.56,0,4.56]) {
        const pane=lintel.at(x,7.944,.153);
        for(let l=-1;l<=1;l++)face(pane,s*.555,l*.889,0,.978,.751,0xfaac47,51);
      }
    }
    timber(lintel,[0,5.742,0],[0,4.766,5.52],.242,13.371,0x2d675d,M.metal);
    lintel.box(0,4.744,5.517,13.568,.34,.272,milk,M.wood);
    plat(m.at(-6.363,0,8.74),q,14.787,7.481,3.26,5);
    const carriage=m.at(-6.45,3.26,8.97);
    for(const s of both) {
      carriage.box(0,.39,s*.696,9.1,.33,.262,iron,M.metal);
      carriage.box(0,1.97,s*.922,.374,4.164,.357,tar,M.wood);
      for(const x of [-3.88,-1.7,1.7,3.88])carriage.box(x,.188,s*.694,.343,.412,.313,pine,M.wood);
    }
    log(carriage.at(0,.99,0,PI/2),.49,8.734,0x9b5b37,true);
    const saw=world.move(carriage,t=>[0,.34*sin(t*4.8),0]);
    for(const y of [2.14,3.32])saw.box(0,y,0,.48,.225,2.324,ochre,M.metal);
    saw.box(0,1.769,0,.225,3.181,.065,0xb3c3ca,M.metal);
    for(let j=0;j<14;j++){
      const y=.18+j*.208;
      saw.tri([-.1,y,0],[-.103,y+.192,0],[-.23,y-.01,0],milk,M.metal);
    }
    for(const s of both)adult(carriage.at(s*4.37,0,1.59,-s*.59),1.81,s>0?ochre:0x5782b4);
    // Lower gear shed behind the exposed shaft.
    const gear=base.at(6.054,0,1.789);
    gear.box(0,.073,0,9.77,1.65,11.448,0x97857c,rubble);
    boards(gear.at(0,.862,0),q,9.57,7.168,11.38,0xa13c28,3.92);
    gable(gear.at(0,7.89,0),10.75,12.45,4.235,0x235b53,true);
    for(const s of both)window(gear.at(s*2.91,4.91,5.69),1.77,2.071,false);
    const stack=base.at(-10.153,0,-1.824);
    stack.box(0,12,0,2.078,24,2.117,0x954233,brick);
    for(const y of [17.12,20.9,22.64,23.68])stack.box(0,y,0,2.44,.381,2.49,0xa75a41,brick);
    stack.box(0,24.197,0,2.51,.417,2.497,0x6a5a51,ashlar);
    for(const s of both)stack.rod([s*.545,24.38,0],[s*.545,25.25,0],.387,.352,iron,M.metal,9,true);
    for(const [x,z,h] of [[-13,-8,18],[-16,2,20.82],[-15,7,13.4],[-7,-10,21.5],
      [1,-10,17.53],[6,-10,20.91],[10,-7,15.13],[12,-5,18.25]])
      tree(base.at(x,-.61,z),q,h,true,true);
    tree(base.at(-13.964,-.41,-5.11),q,16.12,true,true);
    tree(base.at(-8.491,-.88,-9.821),q,14.597,true,true);
    for(const z of [2.414,7.365]) {
      m.box(-15.033,1.467,z,3.959,.336,.385,tar,M.wood);
      for(const x of [-16.689,-13.513])m.box(x,.249,z,.327,4.857,.365,pine,M.wood);
    }
    for(const [x,y] of [[-15.621,2.163],[-14.518,2.173],[-15.142,3.126]])
      log(m.at(x,y,4.817,.143),.557,6.041,tar,true,9);
    berries(base.at(-14.18,-.21,6.4),q,7);
    berries(base.at(-13.2,0,-1),q,5);
    millWheel(m.at(5.56,7.134,9.51),world);
    sluice(m,q);
    const boom=world.move(m.at(-7.57,0,15.041),t=>[.123*sin(.45*t),.067,.181*cos(.51*t),.043*sin(.4*t)],
      {beam:7.7,length:4.6,draft:.361});
    for(let i=0;i<7;i++)log(boom.at(0,0,(i-3)*.755,PI/2),.384,q(7.23,8.72),tint(pine,q(.7,1.11)),true);
    for(const s of both)boom.box(s*2.773,.369,0,.165,.197,5.39,tar,M.wood);
    for(const x of [-12.756,-2.747])m.rod([x,-3,14.19],[x,1.27,14.19],.149,.122,tar,M.wood,7,true);
  }

  function lookout(m,q) {
    for(const s of both) {
      for(const t of both) {
        const f=m.at(0,0,0,(s<0?PI:0)+(t<0?PI/2:0));
        const post=(y,d)=>[d*(3.46-y*.119),y,3.46-y*.119];
        timber(f,post(-.665,-1),post(10.24,-1),.37,.4,pine);
        for(let j=0;j<3;j++) {
          const y=j*3.22;
          timber(f,post(y,-1),post(y,1),.274,.317,oak);
          for(const d of both)timber(f,post(y,d),post(y+3.22,-d),.193,.159,tar);
        }
      }
      timber(m,[s*.536,.034,1.81],[s*.536,10.06,2.733],.133,.113,tar);
      for(let j=0;j<6;j++)m.box(s*3.166,10.22,(j-2.5)*1.21,.12,1.158,.12,milk,M.wood);
      m.box(s*3.166,10.783,0,.124,.134,6.52,milk,M.wood);
    }
    for(let i=0;i<27;i++)m.box(0,.27+i*.361,1.83+i*.033,1.087,.093,.162,oak,M.wood);
    m.box(0,9.662,0,6.629,.36,6.632,tar,M.wood);
    m.box(0,11.347,0,4.682,3.163,4.682,rust,M.wood);
    for(let j=0;j<4;j++) {
      const wall=m.at(0,0,0,j*PI/2);
      window(wall.at(0,11.687,2.352),3.893,1.539,false);
      for(const y of [10.225,10.775])wall.box(0,y,3.156,6.52,.092,.122,milk,M.wood);
    }
    hip(m,0,12.929,0,6.12,6.12,2.06,2.97,iron,M.metal);
    m.box(0,12.91,0,6.15,.168,6.15,milk,M.wood);
    adult(m.at(1.468,9.85,2.766),1.752,ochre);
    const flag=m.at(2.943,9.85,2.873);
    flag.rod([0,0,0],[0,6.878,0],.081,.059,iron,M.metal,6,true);
    const pt=(i,t)=>[i*.157,6.718-t*.157-.147*i/18,.144*sin(i*.563+t*.134)*i/18];
    for(let i=0;i<18;i++)for(const [u,v] of [[0,4],[4,7],[7,11]])
      flag.quad(pt(i,v),pt(i+1,v),pt(i+1,u),pt(i,u),(u===4||i>=5&&i<8)?0x164f94:milk,M.flag);
  }

  function camp(m,q,world) {
    for(const s of both) {
      const a=m.at(4.31*s,0,-1.15*s,-s*.468);
      const c=s===1?ochre:0x287a68;
      for(const t of both) {
        const f=a.at(0,0,0,t>0?0:PI), u=2.697;
        f.quad([0,3.381,-2.61],[0,3.381,2.61],[u,0,2.61],[u,0,-2.61],c,M.fabric);
        f.rod([0,3.621,2.661],[u+.69,0,3.62],.036,.027,milk,M.fabric,4);
        f.tri([-u,0,2.61],[u,0,2.61],[0,3.381,2.61],tint(c,.87),M.fabric);
        f.tri([-1.134,0,2.622],[1.134,0,2.622],[0,2.798,2.622],tar,M.fabric);
        timber(f,[0,3.46,2.68],[u,0,2.68],.129,.091,milk);
      }
    }
    const fire=m.at(0,.045,2.575);
    for(let i=0;i<10;i++) {
      const a=i*TAU/10;
      const b=fire.at(1.1*cos(a),0,1.1*sin(a),a);
      b.turn([[-.242,.39,iron],[.172,.38,pick(q,granite)],[.36,.213,0x8e8378]],5,M.rock,false);
      fire.rod([.81*cos(a),0,.81*sin(a)],[0,.625,0],.115,.098,tar,M.wood,5);
    }
    const flames=world.move(fire,t=>[0,.043*sin(7*t),0,t*1.78]);
    for(let i=0;i<10;i++) {
      const a=i*2.4;
      flames.rod([.44*cos(a),.068,.44*sin(a)],[.25*sin(a),q(.51,1.251),.23*cos(a)],
        .171,.013,i%2?ochre:red,M.light,5);
    }
    adult(m.at(-1.983,0,3.021,1.76),1.78,rust);
    adult(m.at(2.48,0,3.616,-2.446),1.57,0xffd149);
  }

  function canoe(m,world) {
    const f=world.move(m,t=>[.194*sin(.47*t),-.244,.085*cos(.33*t),.048*sin(.671*t)],
      {beam:6.19,length:1.55,draft:.195});
    const p=(u,s,t)=>[u*(3.28+.317*t),u**4*.535+.754*t,s*(.433+.321*t)*(1.02-u*u)];
    for(let j=0;j<14;j++) {
      const a=j/7-1,b=a+1/7;
      for(const s of both) {
        const row=[p(a,s,0),p(b,s,0),p(b,s,1),p(a,s,1)];
        if(s<0)row.reverse();
        f.quad(...row,red,M.paint);
        f.rod(p(a,s,1),p(b,s,1),.057,.059,milk,M.wood,5);
      }
      f.quad(p(a,1,0),p(b,1,0),p(b,-1,0),p(a,-1,0),oak,M.wood);
    }
    for(const s of both) {
      f.box(1.332*s,.56,0,.316,.093,1.181,pine,M.wood);
      f.rod([-1.56*s,.836,-.37],[1.45*s,.847,.489],.044,.044,oak,M.wood,5);
      f.rod([1.36*s,.853,.471],[1.947*s,.862,.616],.089,.168,gilt,M.wood,6,true);
    }
  }

  function derrick(m,world) {
    const top=[0,12.66,4.781];
    for(const s of both) {
      timber(m,[s*2.114,-.34,0],[s*.42,10.33,0],.42,.451,pine);
      timber(m,[s*1.527,.828,0],top,.39,.491,oak);
      m.rod([s*2.7,.115,-4.917],top,.071,.071,iron,M.metal,5);
      m.rod([s*.19,12.57,4.776],[s*.446,12.57,4.776],.5,.5,iron,M.metal,12,true);
    }
    for(const y of [1.71,4.26,6.825,9.39])m.box(0,y,0,4.94-.32*y,.26,.312,tar,M.wood);
    m.rod([0,1.4,-1.881],top,.074,.074,iron,M.metal,5);
    const hook=world.move(m.at(...top),t=>[0,0,0,0,.047*cos(t*.62),.101*sin(t*.71)]);
    hook.rod([0,0,0],[0,-5.88,0],.069,.072,iron,M.metal,6);
    hook.box(0,-5.812,0,.512,.81,.418,ochre,M.metal);
    log(hook.at(0,-8.04,0,PI/2),.637,9.79,pine,true);
    for(const s of both) {
      hook.rod([0,-6,0],[s*3.02,-7.814,0],.061,.071,tar,M.fabric,5);
      hook.rod([s*2.9,-8.04,0],[s*3.16,-8.04,0],.667,.668,iron,M.metal,12);
    }
  }

  function elk(m) {
    const brown=0x663c28;
    orb(m,0,2.026,0,1.605,.783,brown,M.matte,.389,8);
    m.rod([.899,2.123,0],[1.637,2.847,0],.684,.454,tar,M.matte,7);
    m.rod([1.489,2.953,0],[2.491,2.419,0],.469,.345,brown,M.matte,7,true);
    for(const s of both) {
      for(const t of both) {
        const knee=[s*.946+t*.182,1.039,t*.394],hoof=[s*1.294+t*.171,0,t*.382];
        m.rod([s*.897,2.12,t*.393],knee,.272,.116,brown,M.matte,6);
        m.rod(knee,hoof,.116,.094,0xb88f6d,M.matte,5);
        m.rod(hoof,[hoof[0]+.063,.21,hoof[2]],.145,.116,tar,M.matte,5);
      }
      m.rod([1.29,3.132,s*.241],[1.158,3.541,s*.609],.147,.061,brown,M.matte,5,true);
      orb(m,1.932,2.887,s*.373,.079,.081,iron,M.glass,.88,5);
      m.rod([1.637,3.175,s*.127],[1.212,3.698,s*1.31],.083,.112,endgrain,M.wood,6);
      for(let j=0;j<5;j++) {
        const t=j*.157;
        m.rod([1.54-t*.483,3.308+t*.568,s*(.42+t*1.37)],
          [1.744-t,3.731+t*.64,s*(.472+t*1.74)],.084,.018,endgrain,M.wood,5);
      }
    }
  }

  function forest(m,q,i,world) {
    const h=[1.573,1.24,1.78,1.91,2.492][i];
    const width=[12.27,12.98,12.67,12.34,12.71][i],depth=[11.96,10.32,10.46,10.59,11.84][i];
    const a=terrace(m.at(0,0,-.87,i*.108-.19),q,world,width,depth,h,i===4?0x99a143:0x788b3f,false,i);
    if(i===0)lookout(a.at(.86,0,0,-.37),q);
    if(i===1) {
      camp(a,q,world);
      canoe(m.at(2.431,0,11.917,-.021),world);
    }
    if(i===2) {
      derrick(a.at(0,0,-1.29,.19),world);
      for(let j=0;j<6;j++) {
        const f=a.at((j%3-1)*1.082-5.77,.554+1.068*Math.floor(j/3),1.18,.091);
        log(f,.542,8.48,tint(pine,q(.72,1.096)));
      }
      adult(a.at(2.68,0,3.84,-1.14),1.82,ochre);
    }
    if(i===3) {
      const b=a.at(.92,0,-1.34,-.24);
      boards(b,q,9.31,4.22,7.521,0xbd6236,3.39);
      gable(b.at(0,4.01,0),10.618,8.48,3.731,0x344c51);
      b.box(2.48,6.672,-1.423,1.044,3.875,.961,0x8c4837,brick);
      b.box(2.48,8.689,-1.423,1.285,.234,1.196,iron,M.metal);
      b.box(0,1.517,3.871,1.644,2.983,.223,tar,M.wood);
      for(let j=0;j<6;j++)face(b,(j-2.5)*.251,1.517,3.992,.227,2.723,0xa56944,M.wood);
      b.box(.392,1.493,4.055,.122,.489,.151,gilt,M.metal);
      b.box(0,3.41,4.127,2.68,.167,1.156,iron,M.metal);
      lamp(b.at(-1.417,3.31,4.261),.709);
      window(b.at(0,5.341,3.773),1.136,1.095,false);
      for(let j=0;j<8;j++)b.box(0,.044,4.123+j*.316,1.786,.117,.301,oak,M.wood);
      for(const s of both)window(b.at(s*2.876,2.34,3.771),1.783,1.676,false);
      const jetty=a.at(-1.101,-h,7.67,-.24);
      plat(jetty,q,4.01,10.61,h,2);
      jetty.ladder(0,5.537,-.65,h,milk);
      adult(jetty.at(.434,h,3.622),1.74,0x8acde7);
    }
    if(i===4) {
      elk(a.at(-1.813,0,2.357,-.357));
      elk(a.at(4.277,0,-.702,PI+.68));
      log(a.at(2.52,.397,5.847,1.674),.417,6.51,tar,true);
      crag(a.at(-5.189,0,2),q,2.51,3.337);
    }
    const trees=[[-7,-3],[-4,-6],[0,-7.7],[4,-6],[8,-3],[8,2],[-8,2]];
    for(const [j,[x,z]] of trees.entries()) {
      if((j===0||j===6)&&i===2)continue;
      if(j===5&&i===1)continue;
      const h=q(10.25,15.913);
      tree(a.at(x,-.34,z),q,h,j%3===0,true);
    }
    for(const [x,z] of [[-6,5.54],[6,5.53],[8,-1]])berries(a.at(x,0,z),q,5);
    for(let j=0;j<6;j++) {
      const x=-8.22+3.323*j,z=(i===3?5.68:6.37)-x*x*.048;
      if(i===3&&Math.abs(x)<3)continue;
      if(i===1&&j>2)continue;
      for(let k=0;k<11;k++) {
        const u=x+q(-1.34,1.34), v=z+q(-.579,.579);
        a.tri([u-.132,0,v],[u+.149,0,v],[u+.178,q(.321,.779),v+.209],
          k%2?0x969e35:0x628331,M.leaf);
      }
    }
    if(i!==3&&i!==1)reeds(m.at(0,0,10.11),q,21,1.57);
  }

  function bundledLogs(origin) {
    const m=origin.at(0,.222,0);
    for(let j=0;j<3;j++)for(let i=0;i<3-j;i++) {
      const x=(i-1+j*.5)*2.453,y=1.216+j*2.144;
      log(m.at(x,y,0),1.223,7.84-.38*((i+2*j)%3),j?pine:0x84401e,true,8);
    }
    for(const z of both) {
      const a=m.at(0,0,z*2.352);
      for(const [x,y,t] of [[-2.45,1.216,7*PI/6],[0,5.504,PI/2],[2.45,1.216,-PI/6]]) {
        const p=(u,v=0)=>[x+1.248*cos(t-u),y+1.248*sin(t-u),v];
        for(let i=0;i<5;i++)a.rod(p((i-2.5)*TAU/15),p((i-1.5)*TAU/15),.17,.17,ochre,M.fabric,5);
      }
      for(const s of both)a.rod([3.526*s,1.84,0],[1.086*s,6.129,0],.173,.173,ochre,M.fabric,6);
      a.rod([-2.451,0,0],[2.451,0,0],.172,.172,ochre,M.fabric,6);
    }
  }

  function oars(m) {
    for(const s of both) {
      const a=m.at(0,4.671,.242*s), p=(u,v=0,d=0)=>[s*u*.751-v*.66,u*.66+s*v*.751,d];
      a.rod(p(-6.032),p(3.55),.221,.269,oak,M.wood,10,true);
      a.rod(p(-6.058,-.641),p(-6.058,.641),.171,.174,tar,M.wood,7,true);
      for(const y of [-3.63,-3.41,1.09,2.41])a.rod(p(y),p(y+.221),.271,.28,gilt,M.metal,9);
      const profile=[[2.41,.289,oak],[3.32,1.034,ochre],[4.56,1.223,rust],
        [4.919,1.198,milk],[5.41,1.12,rust],[6.092,.94,ochre],[6.41,.57,oak]];
      const rows=profile.map(([u,r,c])=>Array.from({length:10},(_,i)=>
        [...p(u,r*cos(i*TAU/10),.178*sin(i*TAU/10)),c]));
      a.skin(rows,M.wood);
      a.cap(rows.at(-1),[...p(6.582),oak],M.wood);
      a.rod(p(2.42,0,.179),p(5.81,0,.182),.127,.074,endgrain,M.wood,6,true);
    }
    m.rod([0,4.684,-.526],[0,4.684,.592],.68,.674,iron,M.metal,12,true);
    m.rod([0,4.684,.58],[0,4.684,.756],.444,.415,gilt,M.metal,10,true);
  }

  atlas.add("pine",{main:sawmill,shore:forest,barrier:bundledLogs,emblem:oars,
    view:{distance:71,x:4.26,height:28.11}});

  // Spherical boss over a hollow, slightly dished shield. An iron rim
  // returns around the plank core. Alternating paint follows the curvature.
  function shield(m,r,redField=red,light=gilt,large=false) {
    const n=large?24:r<.81?8:12;
    const at=(i,w,z)=>[r*w*cos(i*TAU/n),r*w*sin(i*TAU/n),r*z];
    const bands=large?[[1,-.114,tar],[1,.018,iron],[.944,.074,gilt],[.87,.074,iron],
      [.847,.046,tar],[.33,.115,null],[.278,.147,gilt],[.211,.159,iron],[.153,.27,gilt],[.076,.318,gilt]]:
      [[1,-.074,tar],[1,.071,gilt],[.859,.091,iron],[.232,.119,null],[.183,.172,gilt],[.085,.269,gilt]];
    for(let i=0;i<n;i++) {
      const field=Math.floor(4*i/n)%2?redField:light;
      for(let j=1;j<bands.length;j++) {
        const [u,v]=bands[j-1], [w,z,c]=bands[j];
        m.quad(at(i,u,v),at(i+1,u,v),at(i+1,w,z),at(i,w,z),c??field,
          c===null?M.paint:c===tar?M.wood:M.metal);
      }
      m.tri(at(i,1,bands[0][1]),[0,0,-.116*r],at(i+1,1,bands[0][1]),pine,M.wood);
      const [w,z]=bands.at(-1);
      m.tri(at(i,w,z),at(i+1,w,z),[0,0,r*(z+.028)],gilt,M.metal);
      if(!large)continue;
      if(i%3===0)m.rod(at(i,.905,.064),at(i,.905,.104),.029*r,.023*r,milk,M.metal,6,true);
      if(i%(n/4)===0) {
        const p=at(i,.788,.068), a=at(i+2,.533,.111),b=at(i-2,.533,.111);
        const t=at(i,.346,.13),peak=at(i,.509,.171);
        m.tri(p,a,peak,gilt,M.metal);
        m.tri(a,t,peak,ochre,M.metal);
        m.tri(t,b,peak,gilt,M.metal);
        m.tri(b,p,peak,ochre,M.metal);
      }
    }
  }

  // Swept neck, paired horns and opening jaws. The profile also appears
  // on the longship's stem and on its miniature above the timing gantry.
  function serpent(m,size,near=true) {
    const p=(x,y,z=0)=>[x*size,y*size,z*size];
    const path=[[0,0,.29],[.76,.47,.312],[1.16,1.26,.419],[1.06,2.1,.38],[1.386,2.65,.364],
      [1.943,2.798,.483],[2.637,2.505,.309],[3.335,2.635,.223]];
    const rings=path.map(([x,y,r],j)=>{
      const [u,v]=path[j-1]??path[j], [w,h]=path[j+1]??path[j];
      const a=Math.atan2(h-v,w-u);
      return Array.from({length:8},(_,i)=>{
        const t=i*TAU/8, b=r*cos(t);
        return [...p(x-b*sin(a),y+b*cos(a),.83*r*sin(t)),i===0?gilt:i===4?rust:ochre];
      });
    });
    m.skin(rings,M.wood);
    m.cap(rings.at(-1),[...p(3.43,2.66),gilt],M.wood);
    const spar=(a,b,r,s,c)=>m.rod(p(...a),p(...b),size*r,size*s,c,M.wood,6,true);
    spar([1.62,2.498],[2.19,2.081],.196,.181,ochre);
    spar([2.19,2.081],[3.19,2.003],.181,.097,gilt);
    spar([1.676,2.962],[.933,3.966],.201,.018,gilt);
    if(!near)return;
    for(const s of both) {
      spar([1.993,2.782,.321*s],[2.007,2.79,.427*s],.207,.167,tar);
      spar([2.032,2.794,.421*s],[2.058,2.812,.451*s],.085,.082,ice);
      spar([2.87,2.439,.134*s],[2.74,2.143,.127*s],.103,.016,milk);
      spar([1.469,2.784,.192*s],[.44,3.159,.251*s],.164,.018,gilt);
      for(let j=1;j<=4;j++) {
        const [x,y,r]=path[j];
        spar([x,y,s*r*.647],[x,y,s*r*.918],r*.59,r*.42,tar);
        spar([x,y,s*r*.902],[x,y,s*r*.971],r*.297,r*.225,gilt);
      }
    }
    for(let j=2;j<=4;j++) {
      const [x,y]=path[j];
      spar([x-.238,y],[x-.956,y+.277],.203,.019,red);
    }
  }

  function lamp(m,r=1) {
    const rings=[[-1.28,.173,iron],[-1.127,.485,gilt],[-.988,.521,iron],[-.338,.432,0xff9632],
      [-.212,.476,iron],[-.068,.183,gilt],[0,.141,iron]];
    const scaled=rings.map(([y,w,c])=>[y*r,w*r,c]);
    for(let j=1;j<scaled.length;j++)m.turn(scaled.slice(j-1,j+1),8,j===3?M.light:M.metal,false,false);
    for(let i=0;i<8;i++){
      const a=TAU*i/8;
      m.rod([.5*r*cos(a),-r,.5*r*sin(a)],[.44*r*cos(a),-.31*r,.44*r*sin(a)],
        .035*r,.035*r,iron,M.metal,4);
    }
  }

  // Each rock lip has a horizontal streambed, a series of independent
  // water curtains with ragged edges, and a wide broken tail at the foot.
  function falls(m,q,world,w,h) {
    const stone=0x5c6974;
    const lip=h*.946, width=w*.63;
    const bank=(y,r,z,c)=>[[r,y,-2.61,c],[r,y,z,c],[-r,y,z,c],[-r,y,-2.61,c]];
    const crest=bank(lip,width,.067,0x899499);
    m.skin([bank(-3.2,w,.92,iron),bank(1.82,width*1.41,.822,stone),bank(h*.56,width*1.07,-.63,stone),
      bank(h*.842,width,-.29,0x46525b),crest],rubble,false);
    m.cap(crest,[0,lip,-1.34,0x899499],rubble);
    for(const s of both) {
      const b=m.at(s*(w*.53+1.846),0,-1.12,-.29*s);
      crag(b,q,2.819,h*(s===1?1.01:.941),1.37,true);
      crag(m.at(s*(w*.59+2.42),0,1.65),q,2.45,h*q(.38,.72),.87);
      crag(m.at(s*(w*.6+1.175),0,3.611),q,1.368,h*.208,1.163);
    }
    const n=Math.ceil(w*3.86);
    for(let i=0;i<n;i++){
      const t=i/n, drift=.16*sin(t*19.31), ramp=.952+.079*sin(t*13.17);
      const c=pick(q,[0x81d0ed,0x9eddff,ice,0x79c4df,0xbbe9f0,0xb5eaff]);
      const pt=(j,d)=> {
        const f=j/8;
        const v=t+d/n;
        const x=((v-.5)*w)*(1+f*f*.383)+f*drift;
        const y=lip+.096+.08*sin(41*v)-f*f*(lip+.64);
        const z=4.19*ramp*f+.361*sin(11*f+17*t)*f+.102*sin(v*21);
        return [x,y,z,j>6?ice:j<2?tint(c,.87):c];
      };
      for(let j=0;j<8;j++)m.quad(pt(j,0),pt(j+1,0),pt(j+1,1.11),pt(j,1.11),null,M.falls);
      if(i%2===0) {
        const end=pt(8,.46);
        m.rod(pt(7,.438),[end[0],.119,end[2]+.536],.121,.39,ice,M.falls,4);
      }
      const a=pt(0,0),b=pt(0,1.11);
      m.quad(a,b,[b[0],lip+.19,-2.57],[a[0],lip+.19,-2.57],c,M.falls);
    }
    splash(m.at(0,0,4.27),q,w);
    world.circle(m.at(0,0,-.18),w*.81);
  }

  function eaves(m,q,side) {
    // The ridge dips midway along the hall while the lower walls bow out.
    // Split each roof course into irregular bronze-edged wooden shingles.
    const count=21, courses=15;
    const pt=(u,f,lift=0)=>{
      const z=11.219*u, tip=u*u, x=(9.901-.831*tip)*f;
      const y=18.487+1.276*tip-f*(12.42+tip*.419)+f*f*1.449;
      return [side*x,y+lift,z];
    };
    for(let j=0;j<count;j++) {
      const u=-1+2*j/count, v=-1+2*(j+1)/count;
      m.quad(pt(u,0,-.47),pt(u,1,-.47),pt(v,1,-.47),pt(v,0,-.47),tar,M.wood);
      for(let l=0;l<courses;l++) {
        const f=l/courses, g=(l+1)/courses;
        const c=l===courses-1?0x93492b:tint(mix(0x24414b,0x3c656a,q()),q(.82,1.04));
        const a=pt(u,f),b=pt(v,f),d=pt(u,g,.079),e=pt(v,g,.079);
        const tip=pt((u+v)/2,g+.009,.071);
        if(side>0) {
          m.quad(a,b,e,d,c,M.wood);
          m.tri(d,e,tip,tint(c,.82),M.wood);
        } else {
          m.quad(b,a,d,e,c,M.wood);
          m.tri(e,d,tip,tint(c,.82),M.wood);
        }
        m.quad(d,e,pt(v,g,-.025),pt(u,g,-.025),tint(c,.67),M.wood);
      }
      for(const [f,w,d,c] of [[1,.61,.34,pine],[.99,.18,.61,gilt],[.166,.164,.138,0x628284]]) {
        const y=f===1?-.216:.134;
        timber(m,pt(u,f,y),pt(v,f,y),w,d,c);
      }
      if(!(j%3)) {
        for(let l=0;l<4;l++)timber(m,pt(u,l/4,.124),pt(u,(l+1)/4,.124),.227,.254,0x704132);
      }
      if(side>0)timber(m,pt(u,0,.241),pt(v,0,.241),.561,.612,tar);
    }
    for(const s of both) {
      for(let j=0;j<7;j++) {
        const f=j/7, g=(j+1)/7;
        timber(m,pt(s,f),pt(s,g),.923,.65,pine);
        for(const y of [-.361,.361])timber(m,pt(s,f,y),pt(s,g,y),.116,.758,gilt,M.metal);
      }
    }
  }

  function greatHall(m,q,world) {
    const pad=terrace(m,q,world,19.1,17.42,2.32,0x728240,true);
    const court=pad.at(-1.04,0,-1.39,.468);
    court.box(0,.554,0,17.66,1.43,20.33,0x756f69,ashlar);
    court.box(0,1.212,0,18.11,.316,20.69,0xb1a288,ashlar);
    const house=court.at(0,1.351,0);
    for(const s of both) {
      eaves(house,q,s);
      const side=house.at(0,0,0,s*PI/2);
      for(let j=0;j<9;j++) {
        const u=(j-4)*2.241, bulge=7.784-.57*(u/9.3)**2;
        const f=side.at(u,0,bulge,.127*u/9);
        f.box(0,5.171,-.294,2.44,10.421,.571,pine,M.wood);
        for(let l=0;l<5;l++)face(f,(l-2)*.446,3.968,.018,.424,7.982,tint(oak,q(.63,.91)),M.wood);
        timber(f,[-1.113,0,1.015],[-1.113,7.44,.038],.433,.423,tar);
        f.box(0,1.07,.145,2.412,.281,.228,tar,M.wood);
        f.box(0,5.42,.133,2.412,.244,.237,gilt,M.wood);
        window(f.at(.094,6.212,0),1.434,.892,false,oak);
        shield(f.at(.092,3.362,.296),.942,j%2?red:slate,j%2?milk:gilt);
      }
      const g=house.at(0,0,0,s>0?0:PI).at(0,0,10.03);
      g.box(0,4.104,-.252,14.54,8.201,.483,tar,M.wood);
      g.tri([-7.27,8.201,0],[7.27,8.201,0],[0,19.81,0],pine,M.wood);
      for(let i=-16;i<=16;i++) {
        const x=i*.434, h=19.63-1.347*Math.abs(x);
        face(g,x,h*.5,.038,.412,h,tint(pine,q(.864,1.131)),M.wood);
      }
      for(const y of [.322,3.331,6.593,8.949])g.box(0,y,.178,14.62,.363,.369,tar,M.wood);
      for(const t of both) {
        for(const x of [2.47,6.941])g.box(t*x,4.748,.221,.393,9.52,.411,tar,M.wood);
        for(let j=0;j<3;j++) {
          const x=t*(3.092+1.612*j);
          shield(g.at(x,4.881,.563),.834,j%2?slate:red,j%2?gilt:milk);
          face(g,x,7.781,.254,.934,1.43,0x57372c,51);
          face(g,x,7.77,.262,.074,1.471,oak,M.wood);
        }
        timber(g,[t*7.874,9.183,.39],[0,19.31,.39],.518,.401,tar);
        timber(g,[t*6.842,9.221,.37],[0,16.573,.37],.342,.464,gilt);
        timber(g,[t*4.055,9.014,.31],[0,14.638,.31],.413,.512,red);
        const beast=g.at(0,19.573,1.17,t<0?PI:0);
        serpent(beast,1.536);
      }
      // A circular sun window with raised spokes and two enamel bands.
      const rose=g.at(0,12.436,.66);
      rose.rod([0,0,-.61],[0,0,.036],1.953,1.953,tar,M.wood,24,true);
      rose.rod([0,0,.037],[0,0,.088],1.727,1.699,gilt,M.metal,24,true);
      rose.rod([0,0,.089],[0,0,.117],1.508,1.506,0xbc6c28,51,24,true);
      for(let j=0;j<12;j++) {
        const a=j*PI/6;
        rose.rod([0,0,.164],[1.56*cos(a),1.56*sin(a),.164],.08,.06,tar,M.wood,5);
      }
      shield(rose.at(0,0,.247),.59,red,gilt);
      portal(g,world,s>0);
    }
    court.box(0,.451,11.741,10.581,1.799,3.57,0x827867,ashlar);
    for(let j=0;j<9;j++) {
      const h=2.451-j*.291,z=13.476+j*.563;
      court.box(0,h-1.389,z,6.86+j*.311,.716,.631,tint(0xa19281,q(.87,1.11)),ashlar);
      court.box(0,h*.5-1.692,z,6.71+j*.311,h+1.21,.623,0x6a6158,rubble);
    }
    for(const s of both) {
      const f=court.at(s*4.732,1.351,12.623);
      f.turn([[0,.521,tar],[.32,.594,pine],[.398,.419,gilt],[2.11,.297,tar],[2.28,.478,gilt]],8,M.wood);
      lamp(f.at(0,3.469,0));
      adult(court.at(s*2.569,1.354,11.859,-s*1.053),1.859,s>0?rust:slate);
    }
    falls(m.at(-14.65,0,1.86,.239),q,world,3.184,17.53);
    crag(m.at(-12.818,0,-5),q,4.381,22.047,1.169,true);
    for(const [x,z,h] of [[10,-8,13.7],[13,-4,16.42],[12,3,11.75],[-13,5,8.64],[-10,9,10.48]])
      tree(pad.at(x,-.523,z),q,h,true);
    for(const [x,z,r,h] of [[-14,7,3.89,6.14],[-9,12,3.621,4.647],[13,8,4.73,5.861],
      [15,-5,4.141,7.82],[2,15,2.217,2.283],[-5,14,2.731,3.141]])crag(m.at(x,0,z),q,r,h,.981);
  }

  function portal(m,world,front) {
    face(m,0,3.012,.431,4.478,6.072,0x231d1b,M.wood);
    for(const s of both) {
      // A paired leaf on long iron pintles, below an interwoven lintel.
      const door=m.at(s*1.029,0,.49);
      for(let j=0;j<5;j++)door.box((j-2)*.397,2.788,.012,.377,5.547,.136,
        j%2?0x823c2a:0x9b4832,M.wood);
      for(const y of [.873,2.837,4.689]) {
        door.box(0,y,.145,1.976,.179,.146,iron,M.metal);
        for(const x of [-.658,.658])door.rod([x,y,.176],[x,y,.269],.096,.088,gilt,M.metal,6,true);
      }
      door.rod([-s*.59,2.54,.195],[-s*.59,2.54,.352],.23,.211,gilt,M.metal,10,true);
      const post=m.at(s*2.311,0,.727);
      post.turn([[0,.551,tar],[.334,.542,oak],[.641,.398,gilt],[5.29,.374,pine],
        [5.521,.561,gilt],[5.793,.517,tar],[6.281,.479,oak]],10,M.wood,false);
      for(let j=0;j<8;j++) {
        const y=.727+.582*j;
        for(const d of both)timber(post,[d*.229,y,.281],[-d*.229,y+.581,.281],.096,.23,
          d>0?gilt:0xdf5c21);
      }
      if(!front)continue;
      timber(m,[s*3.101,6.766,.164],[s*3.101,6.766,2.434],.242,.251,pine);
      timber(m,[s*3.101,5.627,.344],[s*3.101,6.649,1.954],.207,.183,tar);
      const fixture=world.move(m.at(s*3.101,6.673,2.218),t=>[0,0,0,0,.085*sin(t*1.52+s),.173*cos(t*1.91+s*.71)]);
      fixture.rod([0,0,0],[0,-1.118,0],.064,.061,iron,M.metal,6);
      lamp(fixture.at(0,-1.111,0),1.31);
      // Two-colour swallowtail banners hung outboard of the shield row.
      const banner=m.at(s*7.731,0,1.34);
      banner.rod([0,0,0],[0,9.653,0],.139,.125,tar,M.wood,7,true);
      banner.rod([-1.056,8.783,0],[1.056,8.783,0],.107,.11,gilt,M.metal,6,true);
      const at=(u,t)=>[u*.937,8.731-t*(6.912+Math.abs(u)*1.267),.173+.179*sin(u*4+t*2)+t*.29];
      for(let i=0;i<8;i++) {
        const u=(i-4)/4,v=u+.25;
        for(let l=0;l<5;l++)banner.quad(at(u,(l+1)/5),at(v,(l+1)/5),at(v,l/5),at(u,l/5),
          i===0||i===7||l===0?gilt:red,M.flag);
      }
    }
    m.box(0,6.244,.693,5.812,.851,1.118,rust,M.wood);
    m.box(0,6.779,.831,6.394,.224,1.671,gilt,M.wood);
    for(let i=0;i<11;i++) {
      const x=(i-5)*.49;
      m.quad([x-.238,6.251,1.268],[x,5.917,1.294],[x+.238,6.251,1.268],[x,6.546,1.294],
        i%2?gilt:milk,M.metal);
    }
    for(const s of both) {
      timber(m,[0,9.573,1.252],[s*4.291,6.89,1.252],.487,1.763,tar);
      timber(m,[0,9.801,2.098],[s*4.351,7.088,2.098],.211,.181,gilt);
      timber(m,[0,9.083,2.093],[s*3.476,6.889,2.093],.191,.206,oak);
    }
    shield(m.at(0,7.913,1.27),.908,red,gilt);
  }

  function ship(m,scale,full) {
    // Layered clinker hull. The flaring stem and keel share the same
    // sheer curve. The red sail bellies towards the channel between stays.
    const p=(x,y,z=0)=>[x*scale,y*scale,z*scale];
    const n=full?24:14;
    const frame=(u,side,height)=>{
      const x=u*(4.97+.354*height);
      const w=(.803+.44*height)*(1-.953*u*u);
      return p(x,.246+1.489*u**4+1.462*height,w*side);
    };
    for(let j=0;j<n;j++) {
      const u=2*j/n-1,v=u+2/n;
      for(const s of both) {
        for(let k=0;k<4;k++) {
          const a=k/4,b=(k+1)/4;
          const c=[tar,pine,0x753e23,oak][k];
          const row=[frame(u,s,a),frame(v,s,a),frame(v,s,b),frame(u,s,b)];
          if(s<0)row.reverse();
          m.quad(...row,c,M.wood);
        }
        m.rod(frame(u,s,1),frame(v,s,1),.101*scale,.101*scale,gilt,M.metal,5);
      }
      m.quad(frame(u,1,.921),frame(v,1,.921),frame(v,-1,.921),frame(u,-1,.921),pine,M.wood);
      m.quad(frame(u,-1,0),frame(v,-1,0),frame(v,1,0),frame(u,1,0),tar,M.wood);
    }
    for(const s of both) {
      const prow=m.at(...p(s*5.31,3.11),s>0?0:PI);
      serpent(prow,.611*scale,full);
      m.rod(p(s*4.849,1.714),p(s*5.364,3.428),scale*.097,scale*.164,tar,M.wood,6,true);
      for(let j=-3;j<=3;j++) {
        const a=j*.978;
        const z=1.255-.047*a*a;
        const f=m.at(...p(a,1.419+.00179*a**4,s*z),s<0?PI:0);
        if(full)shield(f,.482*scale,j%2?slate:red,milk);
        else {
          f.rod([0,0,-.139*scale],[0,0,.104*scale],.463*scale,.457*scale,j%2?red:milk,M.paint,8,true);
          f.rod([0,0,.091*scale],[0,0,.169*scale],.128*scale,.084*scale,gilt,M.metal,6,true);
        }
        if(full) {
          m.rod(p(a-.348,1.978,.196*s),p(a+.283,.359,2.631*s),.051*scale,.052*scale,oak,M.wood,5);
          m.rod(p(a+.283,.359,2.631*s),p(a+.395,.124,3.125*s),.104*scale,.177*scale,pine,M.wood,6,true);
        }
      }
      m.rod(p(0,8.968),p(s*5.081,3.12),.036*scale,.036*scale,tar,M.fabric,4);
    }
    m.rod(p(0,1.563),p(0,9.536),scale*.169,scale*.112,tar,M.wood,8,true);
    m.rod(p(-3.937,8.314),p(3.937,8.314),scale*.108,scale*.104,oak,M.wood,7,true);
    m.tri(p(0,8.624),p(2.086,8.951),p(0,9.52),gilt,M.flag);
    const cloth=(u,t)=>p(u*(3.74-.212*t),8.261-t*(5.631+.425*u*u),
      .158+.826*sin(t*PI)*(1-.57*u*u)+.372*t);
    const count=full?9:5;
    for(let j=0;j<9;j++) {
      const u=j*2/9-1,v=u+2/9;
      for(let l=0;l<count;l++)m.quad(cloth(u,(l+1)/count),cloth(v,(l+1)/count),cloth(v,l/count),
        cloth(u,l/count),j%2?milk:red,M.fabric);
    }
  }

  function tower(m,world) {
    m.turn([[-.721,2.283,iron],[.478,2.751,0x878583],[1.046,2.448,0x6a7579],
      [7.56,1.861,0x9a9682],[7.761,2.327,0xd3c0a3],[8.014,2.379,iron]],9,ashlar,false);
    m.turn([[7.98,1.455,rust],[8.499,1.455,tar]],9,M.wood,false);
    for(let j=0;j<9;j++) {
      const f=m.at(0,0,0,j*TAU/9);
      f.box(0,9.491,1.433,.197,2.89,.187,tar,M.wood);
      f.box(0,8.603,2.136,.119,1.19,.119,tar,M.metal);
      f.rod([0,9.13,2.136],[1.373,9.13,1.636],.061,.061,gilt,M.metal,5);
      if(!(j%3))window(f.at(0,4.65,2.079),.736,1.153,false);
    }
    m.turn([[10.748,2.39,tar],[10.973,2.369,gilt],[12.863,.354,0x485153],[13.385,.081,gilt]],9,M.metal,false);
    const beacon=world.move(m.at(0,9.563,0),t=>[0,0,0,t*1.36]);
    beacon.rod([0,0,-1.113],[0,0,1.264],.37,.37,iron,M.metal,10,true);
    beacon.rod([0,0,1.25],[0,0,1.602],.462,.667,gilt,M.metal,12);
    beacon.rod([0,0,1.595],[0,0,1.691],.667,.651,milk,M.light,12,true);
  }

  function fjell(m,q,i,world) {
    if(i===0) {
      const a=terrace(m.at(-3.9,0,-7.05),q,world,8.24,5.57,1.414,0x85924e,true);
      falls(m.at(2.592,0,-5.112),q,world,4.361,14.7);
      crag(m.at(-6.557,0,-6.117),q,4.991,16.3,1,true);
      tree(a.at(1.772,0,1.02),q,10.718);
      const boat=world.move(m.at(-.647,0,6.42,-.22),t=>[.66*sin(t*.283),-.739,.131*cos(t*.391),.044*cos(t*.416)],
        {length:4.29,beam:18.3,draft:.428});
      ship(boat,1.498,true);
      return;
    }
    const a=m.at(0,1.872,-1.71);
    if(i===1) {
      falls(m.at(-4.979,0,-1.232,-.324),q,world,4.663,17.843);
      falls(m.at(5.546,0,-1.446,.252),q,world,3.16,13.624);
      for(const s of both)crag(m.at(s*9.234,0,3.144),q,3.247,s>0?6.886:9.354);
      // A footbridge curves over the joined torrents between two crags.
      const bridge=(u,y,s)=>[9.342*u,4.209-2.33*u*u+y,4.619+s*.932];
      for(let j=0;j<31;j++) {
        const u=(j-15)/15.5;
        m.box(...bridge(u,0,0),.583,.32,2.183,tint(oak,q(.76,1.115)),M.wood);
        for(const s of both) {
          if(j%3===0)timber(m,bridge(u,-.201,s),bridge(u,1.631,s),.14,.135,tar);
          if(j>0)for(const y of [1.507,-.239])timber(m,bridge(u-1/15.5,y,s),bridge(u,y,s),.142,.149,pine);
        }
      }
      adult(m.at(...bridge(.13,.196,0),1.14),1.745,red);
    }
    if(i===2) {
      terrace(m.at(4.85,0,-1.71),q,world,8.06,9.724,1.872,0x758045,true);
      tower(a.at(4.599,0,1.373),world);
      falls(m.at(-4.92,0,1.734,-.07),q,world,4.386,12.979);
      crag(m.at(2.957,0,-4.891),q,4.422,16.332,.912,true);
      for(let j=0;j<5;j++)tree(a.at(8.771-.48*j,0,3.84-2*j),q,q(6.991,11.551),j===1);
    }
    if(i===3) {
      falls(m.at(1.047,0,-4.84),q,world,4.421,16.75);
      for(const s of both) {
        terrace(m.at(s*6.384,0,.041),q,world,5.921,7.284,1.872,0x80873e,true);
        const shed=a.at(s*5.434,0,3.796,-s*.264);
        boards(shed,q,5.734,3.471,4.971,s>0?rust:ochre,2.951);
        gable(shed.at(0,3.198,0),6.816,5.831,3.396,iron);
        window(shed.at(1.281,1.998,2.491),1.569,1.347,false);
        shed.box(-1.222,1.367,2.566,1.489,2.753,.195,tar,M.wood);
        tree(a.at(s*8.416,0,-2.631),q,11.533,true);
      }
      plat(m.at(0,0,7.73),q,15.486,4.632,1.87,5);
      for(const s of both) {
        const rack=m.at(s*4.857,1.87,7.782);
        for(const t of both)for(const d of both)timber(rack,[1.769*t,0,d*.936],[1.769*t,2.883,0],.147,.132,pine);
        rack.box(0,2.817,0,4.26,.158,.176,oak,M.wood);
        for(let j=0;j<10;j++) {
          const x=(j-4.5)*.34, y=q(1.347,1.863);
          rack.rod([x,2.761,0],[x,y,0],.079,.169,0xd39b57,M.wood,6,true);
          rack.tri([x,2.601,.08],[x+.159,2.84,.077],[x-.157,2.84,.077],endgrain,M.fabric);
        }
      }
      adult(m.at(.37,1.87,8.033,.819),1.799,ochre);
    }
    if(i===4) {
      terrace(m.at(-4.05,0,-1.71),q,world,8.06,9.724,1.872,0x788e54,true);
      falls(m.at(5.878,0,-1.411,.46),q,world,3.663,16.155);
      for(let j=0;j<4;j++) {
        const f=a.at(-7.431+j*2.91,0,.386+j*.943,j*.229-.371);
        const h=[5.233,9.916,6.313,4.117][j];
        f.turn([[-.344,1.827,iron,0,0,.531],[h*.19,1.387,0x817767,0,0,.664],
          [h*.844,1.149,0x837b65,0,0,.691],[h,.812,0xa2967a,.126,0,.631]],7,rubble,false);
        for(let t=0;t<3;t++) {
          const y=h*(.25+.189*t), z=.933-.076*t;
          timber(f,[0,y,z],[0,y+.151*h,z],.086,.072,gilt);
          for(const s of both)timber(f,[0,y+.089*h,z],[s*.515,y+.138*h,z],.131,.073,rust);
        }
        shield(f.at(0,h*.819,.849),.803,j%2?red:slate,gilt);
      }
      for(let j=0;j<5;j++)tree(a.at(-8.129+j*2.512,0,-4.88),q,q(8,15.7),j%2===0);
    }
    for(const s of both)for(let j=0;j<3;j++)
      crag(m.at((7.743+j)*s,0,6.25-j*.814),q,q(1.26,2.121),q(2.39,4.11));
  }

  function roundShield(m) {
    for(const s of both) {
      const f=m.at(0,4.318,s*.459,s<0?PI:0);
      shield(f,4.24,red,0x1d5262,true);
    }
    m.rod([0,4.318,-.187],[0,4.318,.186],4.243,4.243,iron,M.metal,24);
  }

  atlas.add("fjord",{main:greatHall,shore:fjell,barrier:roundShield,emblem:m=>ship(m,.94,false),
    view:{distance:71,x:2.73,height:31.53}});
})();
