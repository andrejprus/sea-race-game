(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,tint,stream,mix,forms:{orb}}=k;
  const {atlas,both,brick,rubble,ashlar,face,ledge,adult}=k.shore;
  const {cos,sin,PI,hypot,atan2,abs}=Math;
  const glass=0x17142b, plum=0x352342, jet=0x161322, lilac=0x9160e8, opal=0xceaeff;
  const flint=0x544758, pumice=0x766367, carbon=0x2d262c, cinder=0x463d3c;
  const rust=0x923e22, bronze=0xb86b31, brass=0xedab53, silver=0xacb9bc;
  const ember=0xba290b, fire=0xff4b0d, sun=0xffad27, whiteHot=0xffdd85;
  const steel=0x48535a, iron=0x262b34, ochre=0xd27d23, yellow=0xfda728;
  const clay=0x99533c, buff=0xbe8a63, cream=0xe6c490, slate=0x30424c;
  const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));
  const line=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const polar=(a,r,z)=>[cos(a)*r,sin(a)*r,z];

  // Solid rings cut on a lathe, including both bevels and the inside wall.
  // Local axis is Z, so the faces catch different light on each bank.
  function rim(m,r,w,z,d,c,mat=M.metal,n=36) {
    const bevel=Math.min(.18*w,.21*d);
    const profile=[[r-w/2,z-d/2+bevel],[r-w/2+bevel,z-d/2],
      [r+w/2-bevel,z-d/2],[r+w/2,z-d/2+bevel],[r+w/2,z+d/2-bevel],
      [r+w/2-bevel,z+d/2],[r-w/2+bevel,z+d/2],[r-w/2,z+d/2-bevel]];
    const rings=profile.map(([u,v])=>loop(n,a=>[...polar(a,u,v),c]));
    for(let i=0;i<rings.length;i++){
      const lo=rings[i],hi=rings[(i+1)%rings.length];
      for(let j=0;j<n;j++){
        const next=(j+1)%n;
        m.quad(lo[j],lo[next],hi[next],hi[j],c,mat);
      }
    }
  }

  // Shelving shingle, an uneven seam of weathered clinker and a low
  // black-sand beach at the foot of the cliff. The face exposed to the sea
  // descends faster than the sheltered coves behind the projecting points.
  function strand(m,q,world,w,d,h,ash=false,large=false) {
    const a0=q(0,TAU),n=large?68:w<7?18:28;
    const wet=ash?0x3e3332:0x24202e,sand=ash?0x8c7f75:0x403842;
    const stone=ash?0x695754:0x514359;
    const edge=loop(n,a=>{
      const elong=.072*cos(3*a+a0)+.054*sin(5*a-a0)+.029*cos(11*a);
      return [cos(a)*w,sin(a)*d,elong+q(-.03,.026),.089*sin(6*a)+q(-.084,.078),q(.69,1.19)];
    });
    const row=(r,y,c,f=1)=>edge.map(([x,z,u,v,l])=>[x*(r+f*u),h*(y+f*v),z*(r+f*u),tint(c,l)]);
    const surf=row(.926,.018,wet),seam=row(.798,.48,stone,.68),top=row(.66,1,sand,0);
    m.skin([row(.907,-2.36,wet),surf,row(.854,.31,sand,.81),seam],M.sand);
    m.skin([seam,row(.786,.63,tint(stone,.8),.64),row(.762,.686,stone,.69),
      row(.746,.831,tint(sand,1.12),.52),top],ash?rubble:M.rock,false);
    m.cap(top,[0,h,0,tint(sand,.76)],M.sand);
    world.shoreline(m,surf,Math.min(w,d*1.35),1);
    // Talus clusters follow the measured rim, above and below the water.
    for(let j=0;j<n;j++){
      const [x,y,z]=j%3?seam[j]:surf[j];
      const b=m.at(x*.98,y-.07,z*.98,j*2.39);
      const r=q(.26,.94)*(large?1.52:1),v=q(.49,1.61)*r;
      const c=tint(stone,q(.57,1.24));
      b.turn([[-h-.4,r*.9,wet],[v*.31,r,c,0,0,.81],[v,r*.57,tint(c,1.14),r*.23,0,.79]],
        5,ash?rubble:M.rock,false);
      if(large||j%3===0)for(let l=0;l<3;l++){
        const dx=q(-.14,.88)*r,dz=q(-.64,.72)*r;
        const rad=q(.16,.42)*r;
        b.at(dx,.03,dz,l).turn([[-h,rad,wet],[rad*.5,rad,c],[rad*1.4,rad*.58,stone]],4,M.rock,false);
      }
    }
    return m.at(0,h,0);
  }

  // A brittle edge is built out of individual triangular fracture planes.
  // The conchoidal ripple marks recede towards the point of percussion.
  function shard(m,q,w,h,lean=0,depth=.77,vein=false,rich=false) {
    const n=rich?9:6,cut=q(.46,.59),phase=q(0,1.65);
    const shape=loop(n,a=>{
      const u=a+phase+q(-.087,.087);
      return [w*cos(u)*q(.88,1.04),w*depth*sin(u)*q(.86,1.06),q(-.11,.105)];
    });
    const band=(y,r,x,drift,offset)=>shape.map(([u,v,o])=>[x+r*u,h*(y+o*drift),v*r+offset]);
    const rings=[band(-.13,1.09,0,0,0),band(.12,1,0,.6,.03*w),
      band(cut,.87,lean*.41,1.2,-.08*w),band(.79,.62,lean*.77,.88,.13*w),
      band(.955,.26,lean*.928,.32,-.06*w)];
    const tip=[lean,h,.04*w];
    const palette=[0x302440,0x211735,0x110e1f,0x453359,0x171328,0x504369,0x21152c];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      const c=palette[Math.floor(q()*palette.length)];
      for(let l=0;l<rings.length-1;l++){
        const a=rings[l][i],b=rings[l+1][i],d=rings[l][j],e=rings[l+1][j];
        const shade=mix(c,lilac,l===3?.24:q(.02,.122));
        m.tri(a,b,d,tint(c,q(.65,1.09)),(i+l)%3?M.paint:M.glass);
        m.tri(b,e,d,shade,(i+l)%3===1?M.rock:M.glass);
        if((i+l)%3===0||rich){
          const luster=i%2?tint(shade,1.32):0x9a8ebd;
          const radius=w*(rich?.014:.023);
          m.rod(a,b,radius,radius*.46,luster,M.glass,3);
        }
        if(l!==1||!rich||i%2)continue;
        // Interpolate on the triangle itself so the incisions don't drift
        // away from a leaning slab. A tiny outward bias catches the light.
        const p=(s,t)=>[0,1,2].map(k=>a[k]+(b[k]-a[k])*s+(d[k]-a[k])*t+(
          k===0?.025*(shape[i][0]+shape[j][0])/w:k===2?.025*(shape[i][1]+shape[j][1])/w:0));
        for(let band=0;band<4;band++) {
          const point=(u,delta)=>p(.14+.056*band+.17*u*u+delta,.024+.51*u);
          for(let u=0;u<4;u++){
            const l=u/4,r=(u+1)/4;
            m.quad(point(l,0),point(l,.011),point(r,.009),point(r,0),
              mix(c,0xb7afca,.236-.036*band),M.paint);
          }
        }
      }
      m.tri(rings[4][i],tip,rings[4][j],i%2?0x6a587c:0x3e3551,M.glass);
      if(vein&&i%3===0){
        for(let l=0;l<4;l++){
          const a=rings[l][i],b=rings[l+1][i];
          const r=w*(.047-l*.008);
          m.rod(a,b,r,r*.79,l===1?0xff8222:fire,M.lava,4);
        }
      }
    }
  }

  // Ropes of lava, with the incandescent centre shielded by dark, wrinkled
  // edges. Each cross-section follows the slope over the lip and down to sea.
  function melt(m,q,path) {
    const bed=[];
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      const steps=Math.ceil(hypot(b[1]-a[1],b[2]-a[2])/.55);
      for(let l=0;l<steps;l++){
        const p=a.map((v,k)=>v+(b[k]-v)*l/steps);
        if(l)p[0]+=q(-.084,.084);
        bed.push(p);
      }
    }
    bed.push(path.at(-1));
    const rows=bed.map(([x,y,z,w],j)=>{
      const a=bed[j-1]||bed[j],b=bed[j+1]||bed[j],u=atan2(a[1]-b[1],b[2]-a[2]);
      w*=1+.146*sin(j*1.35)+.049*sin(j*.677);
      return loop(10,(v,i)=>{
        const c=i===7||i===8?mix(fire,sun,q(.4,.96)):i===9||i===6?fire:ember;
        const d=-sin(v)*.36*w;
        return [x+cos(v)*w*q(.94,1.07),y+d*cos(u),z+d*sin(u),c];
      });
    });
    m.skin(rows,M.lava);
    // Break the two margins independently. The advancing lip can still
    // be seen through cooling plates where two neighbouring crusts part.
    for(const j of [5,0]){
      for(let i=0;i<rows.length-1;i++){
        const thickness=q(.026,.139),color=q()<.54?0x63242a:carbon;
        if(sin(i*1.41+j)*.5+thickness<-.12)continue;
        const edge=(row,f)=>{
          const a=rows[row][j],b=rows[row][j?7:8];
          return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+thickness,
            a[2]+(b[2]-a[2])*f+thickness];
        };
        const cut=t=>.417+.172*cos(t*1.236+j)+.087*sin(t*4.177);
        m.quad(rows[i][j],edge(i,cut(i)),edge(i+1,cut(i+1)),rows[i+1][j],color,M.rock);
      }
    }
  }

  // A polisher's brilliant cut, with a star crown, girdle and long pavilion.
  function jewel(m,w,h,accent) {
    const n=10;
    const ring=(y,r,turn=0)=>loop(n,a=>[r*w*cos(a+turn),h*y,r*w*sin(a+turn)]);
    const top=ring(.47,.51,PI/n),mid=ring(.271,1),base=ring(.195,.97),toe=[0,-.56*h,0];
    const face=mix(glass,accent,.49);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      m.tri(top[j],top[i],[0,h*.47,0],plum,M.glass);
      m.tri(mid[i],top[i],mid[j],i%2?plum:face,M.glass);
      m.tri(mid[j],top[i],top[j],i%2?accent:glass,i%2?M.paint:M.glass);
      m.quad(base[i],mid[i],mid[j],base[j],accent,M.light);
      m.tri(toe,base[i],base[j],i%2?glass:face,i%2?M.paint:M.glass);
      m.rod(base[i],toe,.026*w,.008*w,i%2?accent:opal,M.light,3);
      line(m,mid[i],top[i],.021*w,opal,M.glass,3);
    }
  }

  // Each sector has a recessed channel for the moving index, two bronze
  // cheeks and a separately cut glass voussoir with a projecting crown.
  function gateSector(m,q,i) {
    const a=i*TAU/24,step=PI/24-.008,lo=a-step,hi=a+step;
    const r=10.82+q(-.123,.191)+(i%6===0?.86:0);
    const c=i%2?plum:glass;
    const side=(a,z)=>[polar(a,8.52,z*.96),polar(a,8.79,z*1.22),
      polar(a,r-.27,z*1.16),polar(a,r,z*.73),polar(a,r,-z*.73),
      polar(a,r-.27,-z*1.16),polar(a,8.79,-z*1.22),polar(a,8.52,-z*.96)];
    const u=side(lo,1),v=side(hi,1);
    for(let l=0;l<u.length;l++){
      const next=(l+1)%u.length;
      m.quad(u[l],u[next],v[next],v[l],l%4===0?bronze:l%2?c:flint,
        l%4===0?M.metal:l===1||l===5?M.paint:M.glass);
    }
    for(const s of both){
      const f=s===1?v:u;
      for(let j=1;j<f.length-1;j++)m.tri(f[0],f[j],f[j+1],jet,M.rock);
      const p=polar(a,r-.92,s*1.47),h=polar(a,r-.33,1.175*s);
      const b=polar(a,8.89,s*1.213),d=polar(a-.069,9.54,s*1.212),e=polar(a+.069,9.54,s*1.212);
      m.tri(h,d,p,0x8b7ab8,M.glass);
      m.tri(p,e,h,plum,M.glass);
      m.tri(e,p,b,0x564071,M.paint);
      m.tri(b,p,d,0x6c4a98,M.paint);
      for(const t of [lo+.024,hi-.024]){
        line(m,polar(t,8.86,s*1.228),polar(t,r-.38,s*1.201),.053,brass,M.metal,4);
        m.rod(polar(t,9.12,s*1.19),polar(t,9.12,s*1.32),.127,.106,bronze,M.metal,6,true);
      }
      line(m,polar(a-.074,9.62,s*1.241),polar(a,8.896,s*1.235),.054,opal,M.light,4);
      line(m,polar(a+.074,9.62,s*1.241),polar(a,8.896,s*1.235),.054,lilac,M.light,4);
    }
  }

  function orrery(m,q,world) {
    for(let i=0;i<24;i++)gateSector(m,q,i);
    rim(m,9.64,.92,0,1.25,bronze,M.metal,48);
    rim(m,8.49,.34,0,1.95,bronze,M.metal,48);
    rim(m,8.26,.19,0,1.68,lilac,M.light,48);
    for(const s of both)rim(m,8.46,.11,s*.962,.165,brass,M.metal,48);
    // Bearings bridge the gap to a slowly turning dial with unequal ticks.
    const dial=world.move(m,t=>[0,0,0,0,0,t*.163]);
    rim(dial,7.77,.573,0,.632,bronze,M.metal,48);
    rim(dial,7.433,.172,0,.32,opal,M.light,48);
    for(let i=0;i<48;i++){
      const a=i*TAU/48,major=i%6===0;
      for(const s of both)line(dial,polar(a,7.54,s*.318),polar(a,7.93,s*.318),
        major?.121:.037,major?whiteHot:brass,major?M.light:M.metal,4);
      if(!major)continue;
      m.rod(polar(a,8.13,-.39),polar(a,8.13,.37),.147,.147,steel,M.metal,9,true);
      for(const s of both){
        const p=polar(a,6.42,0);
        line(dial,polar(a+s*.141,7.46,0),p,.115,brass);
        dial.tri(p,polar(a,7.48,.21),polar(a+.115*s,7.47,0),s>0?plum:lilac,M.glass);
        dial.tri(p,polar(a,7.48,-.21),polar(a+.115*s,7.47,0),s>0?lilac:plum,M.glass);
      }
    }
    // A black cut stone turns about its own vertical trunnions. Leave
    // a generous open annulus to see the sea through the portal.
    for(const s of both){
      line(m,[0,s*8.81,-.776],[0,s*2.02,-.776],.094,brass);
      m.rod([0,s*3.48,-.776],[0,s*2.656,-.776],.251,.474,bronze,M.metal,10,true);
    }
    const gem=world.move(m.at(0,0,-.776),t=>[0,0,0,.58*t]);
    jewel(gem,2.44,5.51,lilac);
  }

  // Cooled lobes support the fresh flow all the way to the water. Register
  // the outlet with the surf even when it projects past the sand beach.
  function vent(m,q,world,w,h,d,run,tide,side) {
    const n=w>4?27:16;
    const edge=loop(n,a=>[w*sin(a),d*cos(a),q(.933,1.08),q(-.084,.093),q(.72,1.24)]);
    const profile=[[1.03,-.31,carbon],[1,.061,flint],[.73,.34,cinder],[.65,.43,0x563034],
      [.618,.51,plum],[.461,.83,carbon],[.382,.96,0x75392a],[.288,1,0xa7471a],[.26,.84,ember]];
    const rows=profile.map(([r,y,c])=>edge.map(([x,z,f,v,l])=>{
      const drift=abs(x/w)<.26&&z>0?.976:f;
      return [x*r*drift,h*(y+v*drift*.53),z*r*drift,tint(c,l)];
    }).reverse());
    m.skin(rows,M.rock,false);
    m.at(0,h*.956,0).turn([[-.374,w*.292,ember],[0,w*.294,fire],[.018,w*.11,sun]],16,M.lava);
    for(let i=1;i<=n-1;i++){
      const [x,z,f]=edge[i];
      if(z>0&&abs(x)<w*.36)continue;
      const r=q(.49,.87),height=h*q(.23,.48),size=w*q(.076,.171);
      m.at(x*r,-.56,z*r,f*4.9).turn([[-tide,size,carbon],[height*.5,size*1.14,cinder],
        [height,size*.76,i%3?flint:0x934135,-.12]],5,M.rock,false);
    }
    const width=Math.min(w*.16,.91);
    const channel=[[0,h*.943,d*.061,width*.61],[.06,h*1.012,d*.375,width*.71],
      [-.12*side,h*.835,d*.46,width*.647],[.47*side,h*.529,d*.638,width*.894],
      [.35*side,h*.383,d*.73,width],[.08,.22,d,width*1.04]];
    for(let i=0;i<=7;i++){
      const t=i/7,v=.35-t*t*(tide+.73),z=d+.18+(run-d)*t;
      const x=side*t*1.25+.26*sin(t*9),r=width*q(1.48,2.13);
      m.at(x,0,z).turn([[-tide-1,r,carbon],[v-.16,r,0x592c31],[v-.057,r*.66,0x9a3521]],6,M.rock,false);
      channel.push([x,v+.67*t*(1-t),z,width*q(.68,1.07)]);
    }
    melt(m,q,channel);
    world.circle(m.at(1.25*side,-tide,run),1.46);
  }

  function spindrift(m,q,world,reach,y) {
    // Fulmars bank together in the updraft. The bent wings are thickest
    // above the shoulder and carry a separate row of dark flight feathers.
    const birds=world.move(m,t=>{
      const a=t*.34;
      return [sin(a)*reach,y+.78*sin(2*a),cos(a)*reach,a+PI/2,-.067*cos(2*a),-.29];
    });
    for(let i=0;i<3;i++){
      const f=birds.at(i===0?0:i%2?1.67:-1.6,q(-.42,.421),-i*1.725,q(-.083,.12));
      const pale=0xefe9dc;
      orb(f,0,0,0,.131,.111,pale,M.matte,2.7,6);
      orb(f,0,.047,.29,.117,.117,pale,M.matte,1.18,5);
      f.rod([0,.039,.384],[0,.029,.531],.046,.012,brass,M.matte,5,true);
      for(const s of both){
        const p=[s*.47,.167,.089],tip=[s*.966,.018,-.179];
        f.quad([0,.024,.18],p,[s*.486,.144,-.172],[0,.01,-.21],silver,M.matte);
        f.tri(p,tip,[s*.461,.144,-.178],0xb3b6bf,M.matte);
        f.tri([s*.706,.097,-.014],tip,[s*.884,.037,-.245],iron,M.matte);
        f.tri([0,.052,-.15],[s*.17,.026,-.426],[0,.006,-.408],pale,M.matte);
      }
    }
  }

  function blackBeach(m,q,world) {
    const f=strand(m,q,world,18.3,17.8,2.32,false,true);
    const center=f.at(0,0,1.17);
    // The treads widen at the foot. The central spine cradles the dial
    // and the two shoulders carry its weight down into the rock.
    center.turn([[-1.28,8.86,jet,0,0,.665],[.62,8.72,flint,0,0,.665],
      [.75,8.79,bronze,0,0,.665],[.94,8.58,plum,0,0,.665],[1.84,7.58,glass,0,0,.663],
      [1.97,7.8,bronze,0,0,.66],[2.12,7.56,flint,0,0,.647]],16,ashlar,false);
    for(let j=0;j<9;j++){
      const h=2.12-j*.234;
      center.box(0,h*.5-.24,4.87+j*.506,6.54+j*.094,h+.48,.53,j%2?plum:flint,ashlar);
      center.box(0,h-.049,5.144+j*.506,6.58+j*.094,.088,.071,bronze,M.metal);
    }
    for(const s of both) {
      const x=12.92*s;
      shard(f.at(x,-.61,-2.16,s*.03),q,4.376,s===1?28.35:31.54,-s*3.13,.97,true,true);
      shard(f.at(15.27*s,-1.47,-3.62),q,2.684,s<0?18.9:22.45,3.98*s,.81,false,true);
      shard(f.at(9.97*s,-.938,-6.22),q,2.974,s<0?22.14:23.3,-4.58*s,.78,false,true);
      shard(f.at(13.45*s,-.61,2.94),q,2.117,s<0?16.8:15.9,1.92*s,.78,true,true);
      const side=center.at(0,0,0,s===1?0:PI);
      for(const dz of both){
        side.rod([6.43,.822,dz*2.7],[9.78,8.71,dz*1.65],1.091,.63,glass,M.paint,6,true);
        line(side,[6.66,1.04,dz*3.46],[9.91,8.87,dz*2.131],.172,bronze);
      }
      const foot=center.at(4.543*s,0,6.13);
      foot.turn([[-.53,.968,plum],[.91,1.021,glass],[1.1,1.033,bronze],[1.138,.777,brass],
        [2.91,.537,plum],[3.16,.728,bronze],[3.27,.641,brass]],8,M.paint,false);
      jewel(foot.at(0,3.96,0),.671,1.727,opal);
      for(let j=0;j<8;j++){
        const a=.348*j-1.22,u=cos(a),v=sin(a);
        shard(f.at((11.68+4.41*u)*s,-1.63,(v*9.29)-1.44,.27*j),q,q(.86,1.96),
          q(4.27,10.38),s*q(-.921,2.67),q(.63,.98),!j);
      }
      vent(f.at(9.9*s,0,4.28,s*.221),q,world,3.94,s<0?5.23:4.15,3.82,10.14,2.32,-s);
    }
    // The stone treads end in rough, offset stepping stones, on a fan of
    // black gravel well below the two channels of molten rock.
    for(let j=0;j<4;j++)for(let l=-3;l<=3;l++){
      const y=-j*.207,dx=1.074*l+.36*(j%2),z=9.458+1.108*j;
      const p=center.at(dx,y,z,.043*sin(dx+z));
      const color=tint(flint,.78+.23*cos(dx*17.53+z*2.39));
      p.box(0,-.669,0,1.013,1.427,1.061,color,ashlar);
      if(abs(l)===3)p.box(0,.098,0,.878,.108,.947,bronze,M.metal);
    }
    for(let j=0;j<14;j++){
      const a=j*TAU/14,v=1.97*cos(a),z=sin(a)*2.262;
      const x=(j%2?1:-1)*5.807+v;
      const p=center.at(x,-.627,8.977+z,a);
      const r=.706+.35*cos(j*2.227);
      p.turn([[-1.52,r,jet],[.586,r*1.227,carbon],[r+.314,.821*r,flint,.15],
        [r+.443,.737*r,pumice,.18]],6,M.rock,false);
    }
    orrery(center.at(0,13.421,0),q,world);
    spindrift(f,q,world,15.77,26.01);
  }

  // The headlands are independent. Ribbed rock spans the water only above
  // the high-tide mark. Both ends of the passage have a complete intrados.
  function seaWindow(m,q,world) {
    for(const s of both){
      const rock=strand(m.at(7.78*s,0,0,.135*s),q,world,5.76,7.47,2.09);
      shard(rock.at(s*.73,-1.14,.11),q,3.59,s>0?13.27:15.29,s*1.14,1.17,false,true);
      for(let j=0;j<3;j++)
        shard(rock.at(s*q(.85,1.8),-1.53,3.64-j*3.7),q,1.78,q(6.6,10.2),s*1.824,.86,j===1);
    }
    const n=19;
    const rows=Array.from({length:n},(_,i)=>{
      const u=i/(n-1),a=PI*u;
      return loop(10,v=>{
        const r=6.26+(2.43+.58*sin(a))*cos(v)*q(.92,1.13);
        return [cos(a)*r,1.924+sin(a)*r*1.322+q(-.211,.23),3.49*sin(v)*q(.93,1.15),
          tint(v<PI?plum:flint,q(.61,1.28))];
      }).reverse();
    });
    m.skin(rows,M.rock,false);
    for(let i=2;i<n-2;i++){
      const a=PI*i/(n-1),x=cos(a),y=sin(a);
      const b=m.at(x*7.81,1.89+9.84*y,.43*i%2-.87);
      b.turn([[-1.88,1.34,glass],[1.046,1.462,plum],[q(1.23,3.53),.563,flint,x*.638]],5,M.glass,false);
      if(i%2===0)m.rod(rows[i][5],[x*4.08,.719+4.39*y,.541],.528,.06,glass,M.glass,5,true);
      if(i%3!==0){
        const [u,v,z]=rows[i][7];
        m.rod([u,v,z-.178],[u*.944,v-.97,z+.064],.399,.047,flint,M.glass,5,true);
        line(m,rows[i][7],rows[i+1][7],.07,0x755071,M.glass,4);
      }
    }
  }

  function cutter(m,q,world) {
    // An abandoned stone cutter's derrick. A travelling grab grips
    // a block by its two metal dogs above a wooden cradle.
    for(const u of both){
      m.box(u*1.43,.16,0,.48,.54,3.58,0x5e3d2c,M.wood);
      m.rod([u*1.43,.312,0],[0,9.24,0],.218,.133,0x93603d,M.wood,7);
      line(m,[u*1.73,.22,-1.3],[0,9.24,0],.081,steel);
    }
    line(m,[0,.12,0],[0,11.46,0],.243,iron,M.metal,9);
    line(m,[0,3.13,0],[6.58,8.21,0],.264,bronze,M.metal,8);
    line(m,[0,11.35,0],[6.58,8.21,0],.066,jet);
    line(m,[0,11.35,0],[-4.86,.24,-1.18],.07,iron);
    m.rod([6.58,8.21,-.37],[6.58,8.21,.357],.425,.425,iron,M.metal,9,true);
    rim(m.at(.02,1.719,.634),1.26,.19,0,.175,rust,M.metal,19);
    for(let i=0;i<8;i++)line(m.at(.02,1.719,.634),[0,0,0],polar(i*PI*.25,1.23,0),.114,steel);
    m.rod([0,1.72,-.755],[0,1.72,.846],.581,.581,bronze,M.metal,12,true);
    const lift=world.move(m.at(6.58,8.11,0),t=>[0,0,0,0,0,.086*sin(t*1.12)]);
    line(lift,[0,0,0],[0,-3.37,0],.073,iron);
    for(const s of both){
      line(lift,[0,-3.31,0],[s*1.27,-4.661,0],.076,iron);
      lift.box(s*1.251,-5.27,0,.188,1.29,.37,bronze,M.metal);
    }
    lift.box(0,-5.51,0,2.395,1.773,1.87,glass,M.glass);
    for(const t of both)lift.box(.568*t,-6.51,0,.165,.22,2.12,rust,M.metal);
    for(const t of both)m.box(6.58,.247,.75*t,4.27,.5,.534,0x91482d,M.wood);
    for(let i=0;i<4;i++){
      const a=m.at(q(2.42,4.64),0,q(1.4,2.8),q(0,PI));
      a.box(0,.307,0,1.172,.644,1.374,plum,M.glass);
    }
  }

  function cliffLamp(m,world) {
    m.turn([[-.25,2.153,flint],[.42,2.215,plum],[.88,1.806,flint],
      [3.76,1.38,0xc5ac88],[4.13,1.48,plum],[6.69,1.169,0xc5ac88],
      [6.94,1.494,bronze],[7.24,1.732,jet]],12,ashlar,false);
    m.turn([[7.23,1.733,jet],[7.37,1.783,bronze],[7.45,1.571,bronze]],16,M.metal);
    m.turn([[9.77,1.337,bronze],[10.082,1.256,glass],[11.27,.184,bronze],
      [11.77,.061,brass]],12,M.metal,false);
    for(let i=0;i<10;i++){
      const a=TAU*i/10;
      const b=m.at(0,7.374,0,a);
      line(b,[0,0,1.57],[0,.81,1.57],.06,bronze);
      line(b,[0,.81,1.57],[1.57*sin(TAU/10),.81,1.57*cos(TAU/10)],.053,bronze);
      if(i%2===0)line(b,[0,0,1.014],[0,2.47,1.014],.095,iron);
    }
    const lens=world.move(m.at(0,8.53,0),t=>[0,0,0,1.15*t]);
    lens.rod([0,0,-.52],[0,0,.52],.646,.714,bronze,M.metal,12,true);
    lens.rod([0,0,.524],[0,0,.651],.621,.558,opal,M.light,14,true);
    orb(lens,0,0,.665,.474,.474,whiteHot,M.light,.628,8);
    m.ladder(0,1.538,.21,7.39,brass);
  }

  function blackShore(m,q,i,world) {
    if(i===1){seaWindow(m.at(0,0,0,.176),q,world);return}
    const [w,d,h,angle]=[[13.31,7.14,1.69,-.38],null,[12.78,11.81,1.94,.27],
      [13.16,9.43,2.18,-.21],[10.43,12.32,2.57,.82]][i];
    const f=strand(m.at(0,0,0,angle),q,world,w,d,h);
    if(i===0){
      for(let l=-4;l<=4;l++){
        const x=2.29*l,z=q(-.62,.68),y=15-2.31*abs(l)+q(-1.32,1.23);
        shard(f.at(x,-1.31,z,.122*l),q,q(1.83,2.68),y,3.42,.87,l===2,l%3===0);
        shard(f.at(x+q(-.45,.65),-1.18,2.19),q,1.28,y*q(.21,.57),1.97,.91);
      }
      spindrift(f,q,world,9.32,14.87);
    }else if(i===2){
      vent(f.at(0,0,-1.98),q,world,8.67,9.36,8.29,13.276,h,1);
      for(const s of both)for(let l=0;l<4;l++)
        shard(f.at(s*(4.34+l*1.26),-1.37,4.53-l*2.46),q,1.841,q(4.174,8.468),s*.924,.89,l===1);
      for(let j=0;j<2;j++){
        const sparks=world.move(f.at(0,9.11,-1.98),t=>{
          const u=(t*.455+j*.5)%1;
          return [u*(j?1.18:-1.64),20.31*u*(1-u)-.76,u*.72,6*u];
        });
        for(let l=0;l<8;l++){
          const r=q(.065,.236);
          sparks.at(q(-.65,.65),q(-.51,.34),q(-.68,.64)).turn([
            [-r,r*.61,fire],[0,r,sun],[1.53*r,.34*r,ember]],4,M.lava,false);
        }
      }
    }else if(i===3){
      cutter(f.at(-2.28,0,1.88,-.08),q,world);
      for(let l=-3;l<=3;l++){
        const x=l*2.6,z=l<-1?-.7:-3.36;
        shard(f.at(x,-1.44,z,.41*l),q,2.47,8.33-l*1.15,-2.43,.754,l===0,l===-2);
      }
    }else{
      f.turn([[-.811,6.17,carbon],[2.29,5.01,flint],[2.57,5.13,plum],
        [3.93,3.72,pumice],[4.13,3.48,flint]],11,M.rock,false);
      cliffLamp(f.at(0,4.1,0,-.51),world);
      for(let l=0;l<12;l++){
        const a=l*TAU/12;
        shard(f.at(cos(a)*5.35,-1.49,sin(a)*5.12,-a),q,q(1.35,2.46),
          6.37-3.54*sin(a)+q(-.96,1.25),1.556,.68,l%4===0);
      }
    }
  }

  function glassBuffer(m) {
    const q=stream(8871);
    m.turn([[0,3.27,jet],[.667,3.734,flint],[1.299,2.82,plum]],9,M.rock,false);
    shard(m.at(-.286,.82,.22),q,2.047,8.34,.961,.84,true,true);
    for(let i=0;i<5;i++){
      const a=TAU*i/5;
      shard(m.at(1.758*cos(a),.998,1.758*sin(a),-a),q,1.11,q(2.54,4.68),1.86,.88,i%2===0);
    }
  }

  function cutGlass(m) {
    // The girdle seats in four gold claws on an open-backed setting.
    jewel(m.at(0,4.83,0),4.058,8.21,lilac);
    for(const s of both){
      rim(m.at(0,4.99,0),4.94,.208,s*.63,.29,bronze,M.metal,27);
      for(const z of both){
        line(m,[s*4.72,6.17,z*.64],[s*3.85,6.61,z*1.17],.244,brass);
        line(m,[s*3.86,6.61,z*1.17],[s*3.34,7.58,z*1.23],.184,bronze);
      }
    }
  }

  atlas.add("obsidian",{main:blackBeach,shore:blackShore,emblem:cutGlass,barrier:glassBuffer,
    view:{distance:61,x:1.04,angle:.309}});

  // The ironworks. Every shaft and vessel has a bore, even on the return
  // route when the caps can be seen against the mountain behind the port.
  function pipe(m,path,r,c,n=8) {
    // The points lie in a vertical plane. The section normal is the
    // bisector at each elbow, so the two lengths share a welded seam.
    const rows=path.map(([z,y],i)=>{
      const a=path[i-1]||path[i],b=path[i+1]||path[i],t=atan2(b[1]-a[1],b[0]-a[0]);
      return loop(n,v=>[cos(v)*r,y-sin(v)*cos(t)*r,z+sin(v)*sin(t)*r,c]);
    });
    m.skin(rows,M.metal);
  }

  function wheel(m,r,n=13) {
    const hoop=loop(n,a=>polar(a,r,0));
    for(let i=0;i<n;i++)line(m,hoop[i],hoop[(i+1)%n],r*.114,0xda4923,M.paint,4);
    for(let j=0;j<4;j++)line(m,[0,0,0],polar(j*PI/2,r,0),r*.072,rust,M.paint,4);
    m.rod([0,0,-.42*r],[0,0,.207*r],.23*r,.23*r,brass,M.metal,6,true);
  }

  function gallery(m,r,c,n=16) {
    m.turn([[-.17,r,iron],[-.016,r,steel],[.024,r-.041,c]],n,M.metal,false);
    for(let i=0;i<n;i++){
      const f=m.at(0,0,0,i*TAU/n);
      const z=r-.084;
      line(f,[0,0,z],[0,.946,z],.05,c,M.paint,4);
      for(const y of [.44,.941])
        line(f,[0,y,z],[sin(TAU/n)*z,y,cos(TAU/n)*z],.052,c,M.paint,4);
    }
  }

  function craneRail(m,w,n,guard=true) {
    for(const s of both){
      for(const y of [-.51,.51])m.box(0,y,.412*s,w,.173,.176,ochre,M.paint);
      m.box(0,0,.412*s,w,.92,.116,0x98501e,M.metal);
      for(let j=0;j<n;j++){
        const x=w*(j/n-.5),u=w*((j+1)/n-.5),a=j%2===0?.49:-.49;
        line(m,[x,a,.512*s],[u,-a,.512*s],.074,yellow,M.paint,4);
        if(guard&&j%2===0)line(m,[x,.42,.437*s],[x,1.396,.437*s],.046,steel);
      }
      if(guard){
        line(m,[-w*.5,1.381,.437*s],[w*.5,1.381,.437*s],.058,steel);
        line(m,[w*.5,.414,.437*s],[w*.5,1.387,.437*s],.046,steel);
      }
    }
    m.box(0,.451,0,w,.18,.826,steel,M.metal);
    m.box(0,-.471,0,w,.123,.945,iron,M.metal);
  }

  function quay(m,q,world) {
    const edge=[[12.62,-12.63],[16.8,-7.41],[16.8,8.17],[12.35,13.74],
      [-11.87,13.74],[-16.91,8.51],[-16.91,-8.07],[-11.47,-12.63]];
    const belt=(u,y,c)=>edge.map(([x,z])=>[x*u,y,z*u,c]);
    const top=belt(1,2.073,0x8d7f72);
    m.skin([belt(.98,-3.64,carbon),belt(.982,.217,0x362e31),belt(.993,.63,cinder),
      belt(.99,.88,0x73605a),belt(.988,1.72,0x82716a),belt(1.004,1.83,buff),top],ashlar,false);
    m.cap(top,[0,2.073,0,0x695a55],rubble);
    world.shoreline(m,top,17.42,1);
    for(let i=0;i<edge.length;i++){
      const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length];
      const length=hypot(u-x,v-z),yaw=atan2(v-z,x-u);
      const count=Math.ceil(length/3.82);
      for(let j=0;j<count;j++){
        const s=(j+.5)/count;
        const f=m.at(x+(u-x)*s,0,z+(v-z)*s,yaw);
        world.circle(f.at(0,0,-1.69),1.84);
        f.box(0,.464,.033,.338,3.54,.339,0x3e3330,M.wood);
        f.box(0,1.73,.064,.414,.278,.387,iron,M.metal);
        f.box(0,.583,.08,.381,.148,.367,rust,M.metal);
        if(i===3&&j%2===0){
          const tire=f.at(.69,.837,.228);
          rim(tire,.431,.287,0,.291,0x181b1e,M.matte,12);
          for(const d of both)line(tire,[.27*d,.42,0],[.27*d,1.243,-.352],.061,steel,M.metal,4);
          f.at(0,2.074,-.589).turn([[0,.436,iron],[.099,.409,steel],[.142,.265,iron],
            [.613,.243,rust],[.661,.337,ochre],[.78,.336,yellow]],8,M.metal);
        }
        if(i===3&&j===3)f.ladder(.94,.164,-.872,2.076,yellow);
        if(i===0||i===2||i===4||i===6){
          for(let l=0;l<4;l++){
            const r=q(.55,1.18),h=q(.24,1.12);
            f.at(q(-1.54,1.54),0,q(.28,1.76),j+l).turn([[-2,r,jet],[.04,r,carbon],
              [h,r*.67,flint,.15,0,.74]],5,M.rock,false);
          }
        }
      }
    }
    return m.at(0,2.073,0);
  }

  function chimney(m,h,c) {
    // Brickwork tapers from a square pedestal. A banded brick corbel
    // supports the crown and a soot-blackened flue drops below its lip.
    m.box(0,2.32,0,5.64,4.76,5.63,c,brick);
    m.box(0,.411,0,5.89,.851,5.76,cinder,ashlar);
    m.box(0,4.72,0,5.8,.387,5.81,buff,ashlar);
    const r=y=>2.474-(y-4.9)/(h-4.9)*1.038;
    const profile=[[4.853,2.655,carbon],[5.416,2.613,buff],[5.613,r(5.613),c],
      [h-7.64,r(h-7.64),c],[h-7.61,r(h-7.61),cream],[h-6.46,r(h-6.46),cream],
      [h-6.43,r(h-6.43),0xb54825],[h-5.06,r(h-5.06),0xb54825],
      [h-5.03,r(h-5.03),cream],[h-3.68,r(h-3.68),cream],
      [h-3.65,r(h-3.65),rust],[h-2.27,r(h-2.27),cinder],
      [h-2.17,1.68,cinder],[h-1.78,1.71,0x673e31],[h-1.72,1.836,buff],
      [h-1.49,1.832,cinder],[h-1.36,1.91,cinder],[h-.51,1.91,carbon],
      [h-.32,2.06,iron],[h,2.047,carbon],[h,1.278,jet],[h-2.67,1.151,jet]];
    m.turn(profile,18,brick);
    for(let j=0;j<6;j++){
      const y=6.874+j*(h-9.74)/5,rad=r(y);
      m.turn([[y-.091,rad+.054,iron],[y+.1,rad+.048,steel]],18,M.metal,true,false);
    }
    for(let j=0;j<12;j++){
      const b=m.at(0,0,0,j*TAU/12);
      b.box(0,h-2.087,1.694,.237,.764,.214,tint(c,.73),brick);
      if(j%2===0)line(b,[0,h-4.312,r(h-4.312)],[0,h-3.08,2.297],.09,steel,M.metal,4);
    }
    gallery(m.at(0,h-3.02,0),2.494,yellow,14);
    const ladder=m.at(0,0,0,.241);
    for(const d of both)line(ladder,[d*.333,4.861,2.73],[d*.333,h-2.22,2.043],.057,iron);
    const steps=Math.ceil((h-7.61)/.387);
    for(let j=0;j<steps;j++){
      const t=(j+.511)/steps,z=2.73-.687*t;
      face(ladder,0,4.861+(h-7.081)*t,z+.025,.704,.076,j%4?steel:yellow,M.paint);
    }
    // Ladder stand-offs and safety hoops straddle the sloping brick taper.
    for(let i=0;i<6;i++){
      const t=.037+.149*i,y=4.861+(h-7.081)*t,z=2.73-.687*t;
      const p=a=>[.449*cos(a),y,z+.584*sin(a)];
      for(let j=0;j<5;j++)line(ladder,p(j*PI/5),p((j+1)*PI/5),.037,steel,M.metal,4);
      for(const s of both)line(ladder,[s*.454,y,z],[s*.454,y,r(y)-.107],.049,steel,M.metal,4);
    }
    // Warm clinker and mottled repairs immediately below the crown.
    for(let i=0;i<18;i++){
      const f=m.at(0,0,0,(i+.5)*TAU/18);
      const h1=h-2.502-.512*cos(i*4.169);
      f.tri([-.166,h-1.812,1.693],[.17,h-1.812,1.693],
        [.093,h1,Math.cos(PI/18)*r(h1)+.027],0x492f2b,brick);
    }
    const cap=m.at(0,h-3.154,-2.116);
    line(cap,[0,0,0],[0,4.069,0],.061,steel);
    cap.turn([[3.482,.173,iron],[3.58,.173,0xff3611],[3.858,.136,0xff3611],
      [3.95,.081,iron]],7,M.light);
  }

  // Recessed segmental-headed factory windows. Fanlights and bars start
  // below the springing line, with their own shadows under the arch.
  function lightBay(m,w,h,lit,n=8) {
    const arc=(a,r,z)=>[cos(a)*r*w*.5,h-w*.34+sin(a)*r*w*.34,z];
    const r=w*.5,b=h-w*.34,c=lit?0xfe8a26:0x335365;
    const mat=lit?M.light:51;
    ledge(m,0,-.081,0,w+.57,.213,.38,buff,ashlar);
    for(const s of both)ledge(m,s*(r+.099),b*.5,0,.227,b,.279,clay,brick);
    face(m,0,b*.5,.014,w,b,c,mat);
    if(lit){
      // Cast glass darkens near the jambs. Dust and reflections vary by
      // sash, including the portions above the solid spandrels.
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        const k=.5+.5*sin(i*1.791+j*3.214+m.x*.091+m.z*.024);
        const v=1-abs(i-1.5)/2;
        const color=mix(0xbb480f,0xffcb53,k*.549+v*.439);
        face(m,(i-1.5)*w/4,(j+.5)*b/4,.033,w*.239,b*.242,color,M.light);
      }
    }
    for(let i=0;i<n;i++){
      const a=PI*i/n,p=PI*(i+1)/n;
      const color=i%2===0?buff:clay;
      m.tri([0,b,.014],arc(a,1,.014),arc(p,1,.014),lit?sun:slate,mat);
      m.quad(arc(a,1,.281),arc(a,1.213,.281),arc(p,1.213,.281),arc(p,1,.281),color,brick);
      m.quad(arc(a,1,.021),arc(a,1,.281),arc(p,1,.281),arc(p,1,.021),carbon,M.rock);
      m.quad(arc(a,1.213,.281),arc(a,1.213,0),arc(p,1.213,0),arc(p,1.213,.281),color,brick);
      if(i&&i%2===0)line(m,[0,b,.052],arc(a,1,.052),.036,iron,M.metal,4);
    }
    for(const x of [-.494,0,.494])face(m,x*r,b*.5,.071,.091,b,iron,M.metal);
    for(let j=0;j<4;j++)face(m,0,b*(1-j/4),.081,w,.095,iron,M.metal);
  }

  function ventilator(m,world) {
    m.rod([0,0,-.212],[0,0,.088],2.352,2.352,jet,M.matte,32,true);
    rim(m,2.23,.215,.233,.424,bronze,M.metal,32);
    const rotor=world.move(m,t=>[0,0,.249,0,0,1.48*t]);
    for(let i=0;i<8;i++){
      const a=i*TAU/8,lo=polar(a,.392,0),hi=polar(a+.519,.539,.05);
      const outer=polar(a+.306,2.037,.048),edge=polar(a+.768,1.767,-.092);
      rotor.quad(lo,outer,edge,hi,0x98a7ab,M.metal);
      rotor.tri(outer,edge,polar(a+.548,2.081,-.027),cream,M.metal);
      line(rotor,lo,outer,.061,ochre,M.paint,4);
    }
    rotor.rod([0,0,-.22],[0,0,.371],.672,.41,rust,M.metal,12,true);
    for(const s of both)line(m,[-1.54,s*1.54,.731],[1.54,-s*1.54,.731],.056,iron);
    m.rod([0,0,.588],[0,0,.834],.34,.31,ochre,M.paint,10,true);
  }

  function ladle(m,r,h,n=12) {
    // Firebrick lining behind the lip of an iron shell. The trunnion
    // pins are at the centre of load, well below the surface of the melt.
    m.turn([[0,.678*r,carbon],[.053*h,.753*r,iron],[.16*h,.783*r,steel],
      [.196*h,.769*r,iron],[.43*h,.846*r,rust],[.451*h,.921*r,iron],
      [.596*h,.946*r,steel],[.61*h,.91*r,iron],[.88*h,.982*r,rust],
      [.902*h,1.04*r,bronze],[h,1.021*r,carbon],[h,.838*r,bronze],
      [.827*h,.786*r,ember]],n,M.metal);
    for(const s of both){
      m.rod([s*.854*r,.514*h,0],[s*1.381*r,.514*h,0],.204*r,.167*r,bronze,M.metal,8,true);
      m.rod([s*1.243*r,.514*h,0],[s*1.361*r,.514*h,0],.245*r,.24*r,steel,M.metal,8,true);
    }
    m.turn([[.872*h,.782*r,ember],[.945*h,.813*r,fire],[.968*h,.688*r,sun],
      [.971*h,.384*r,whiteHot]],n,M.lava);
  }

  function casting(m,q,world) {
    // A refractory chimney on the back of the recessed casting floor.
    // A brick-lined trough projects through the mouth of the tap hole.
    m.box(0,4.117,-2.62,8.94,8.237,2.526,0x542a24,brick);
    m.turn([[0,2.84,carbon],[1.81,3.012,rust],[2.28,3.17,cinder],
      [4.72,2.911,0x85412f],[5.131,3.188,carbon],[5.47,3.243,bronze],
      [8.121,2.134,iron]],18,brick);
    for(let i=0;i<5;i++){
      const y=2.79+.356*i;
      m.at(0,y,2.77).box(0,0,0,3.198-.167*i,.359,.686,0xfc5218,brick);
    }
    const mouth=m.at(0,3.84,3.016);
    mouth.rod([0,0,0],[0,0,.251],1.193,1.061,ember,M.metal,16,true);
    mouth.rod([0,0,.248],[0,0,.313],.861,.831,sun,M.light,16,true);
    for(const s of both){
      m.box(s*.636,3.591,4.114,.264,.51,2.463,carbon,M.rock);
      m.box(s*2.941,3.753,1.064,.258,7.53,.357,iron,M.metal);
      pipe(m.at(s*3.13,0,0),[[-.56,6.818],[2.14,6.79],[2.61,6.52],[2.84,6.11],
        [2.84,2.08],[2.47,1.61],[.06,1.61]],.273,bronze);
      wheel(m.at(s*3.13,3.346,3.284),.451);
    }
    m.box(0,3.334,4.127,1.527,.264,2.478,rust,M.rock);
    for(const s of both)line(m,[s*.615,1.907,3.01],[s*.615,3.282,5.057],.114,steel);
    // The cart runs into the nave along a pair of steel rails.
    for(const s of both){
      m.box(s*1.253,.054,7.974,.157,.181,8.374,steel,M.metal);
      for(const z of [5.36,7.062]){
        m.rod([s*1.097,.419,z],[s*1.481,.419,z],.314,.314,iron,M.metal,8,true);
      }
    }
    m.box(0,.691,6.173,3.153,.357,2.914,iron,M.metal);
    ladle(m.at(0,.851,6.164),1.346,1.847);
    melt(m,q,[[0,3.685,3.032,.474],[0,3.68,5.21,.474],
      [0,3.572,5.503,.436],[0,3.257,5.759,.321],[0,2.578,5.851,.274]]);
    for(let i=0;i<2;i++){
      const sparks=world.move(m.at(0,2.494,5.854),t=>{
        const u=(t*1.269+i*.5)%1;
        return [(i?.769:-.828)*u,4.107*u*(1-u)-.213,.26*u,2*u];
      });
      for(let j=0;j<12;j++){
        const x=q(-.23,.23),y=q(-.149,.176),z=q(-.46,.46);
        sparks.rod([x,y,z],[x+.038,y+.123,z],.037,.018,j%2?whiteHot:sun,M.light,3,true);
      }
    }
  }

  function gable(m,w,d,y,rise,peak=false) {
    const h=y+rise;
    for(const s of both){
      const g=m.at(0,0,s*d/2,s>0?0:PI);
      g.tri([-w/2,y,0],[w/2,y,0],[0,h,0],clay,brick);
      g.box(0,y,.128,w+.221,.32,.322,buff,brick);
      for(const t of both)line(g,[t*w/2,y,.166],[0,h,.166],.137,cream,M.paint,5);
      const wing=m.at(0,0,0,s>0?0:PI);
      const span=w*.5+.317;
      const z=d*.5+.314;
      wing.quad([0,h+.164,z],[span,y-.028,z],[span,y-.028,-z],[0,h+.164,-z],slate,M.metal);
      wing.box(span,y-.087,0,.266,.317,d+.607,iron,M.metal);
      for(let i=0;i<=10;i++)line(wing,[0,h+.178,z*(1-i*.2)],
        [span,y+.009,z*(1-i*.2)],.061,steel,M.metal,4);
      if(peak){
        const roof=g.at(0,h-1.42,.118);
        for(let l=-1;l<=1;l++)face(roof,0,.19*l,.013,1.7-l*.46,.127,iron,M.metal);
      }
    }
    line(m,[0,h+.153,-.5*d-.54],[0,h+.153,.5*d+.54],.161,steel);
  }

  function hall(m,q,world) {
    const span=10.14;
    // Two bays of the rolling mill flank the open casting nave.
    for(const s of both){
      const wing=m.at(9.12*s,0,0);
      wing.box(0,4.628,0,8.324,9.321,span,clay,brick);
      wing.box(0,.481,0,8.432,1.026,span+.164,0x64504a,ashlar);
      wing.box(0,4.745,0,8.491,.331,span+.284,buff,brick);
      gable(wing,8.324,span,9.193,2.862);
      const vent=wing.at(0,11.914,-.679);
      vent.box(0,.141,0,1.287,.863,5.984,carbon,M.metal);
      vent.box(0,.716,0,1.554,.282,6.17,steel,M.metal);
      for(const t of both){
        const side=vent.at(t*.664,0,0,t*PI/2);
        for(let l=0;l<3;l++)ledge(side,0,.114+l*.163,0,5.846,.079,.119,iron,M.metal);
      }
      for(const t of both){
        const side=wing.at(0,0,span*t*.5,t===1?0:PI);
        for(const x of [-3.796,0,3.796]){
          side.box(x,4.516,.114,.476,9.17,.392,tint(clay,1.16),brick);
          side.box(x,8.902,.156,.592,.394,.57,buff,ashlar);
        }
        for(const x of [-1.912,1.912]){
          lightBay(side.at(x,1.21,.021),2.491,3.016,q()<.75,7);
          lightBay(side.at(x,5.343,.021),2.314,3.093,q()<.4,7);
        }
        // Slotted louvres sit just behind the eaves on the leeward side.
        for(let l=0;l<4;l++)ledge(side,0,9.813+l*.318,.071,3.282-l*.527,.19,.184,steel,M.metal);
      }
      const end=wing.at(4.162*s,0,0,PI*s*.5);
      for(const x of [-3.25,0,3.25]){
        lightBay(end.at(x,1.31,.026),2.08,6.716,x===0,6);
      }
      for(const dz of both){
        // A looped blast main returns through the back of the hall.
        const b=m.at(14.057*s,0,0,dz===1?0:PI);
        pipe(b,[[-3.63,1.07],[-3.63,7.661],[-3.46,8.183],[-2.92,8.685],
          [-2.341,8.738],[-.65,8.738],[-.114,8.471],[.13,7.893],[.13,6.42]],.402,bronze);
        for(const y of [2.12,3.074,5.318,6.68])
          b.at(0,y,-3.63).turn([[0,.501,iron],[.176,.501,steel]],10,M.metal);
        b.box(0,.576,-3.574,1.241,1.209,1.293,carbon,ashlar);
        line(b,[0,6.42,.13],[-s*dz*1.38,6.42,.13],.396,bronze,M.metal,8);
      }
    }
    const center=m.at(0,0,.516);
    center.box(0,10.414,0,9.957,5.17,11.174,clay,brick);
    center.box(0,7.886,0,10.142,.374,11.524,iron,M.metal);
    center.box(0,8.388,0,10.138,.274,11.411,buff,brick);
    for(const s of both){
      const ends=center.at(0,0,5.587*s,s<0?PI:0);
      for(const x of [-4.7,4.7]){
        ends.box(x,6.482,.06,.644,13.07,.752,buff,brick);
        ends.box(x,.784,.074,.791,1.631,.833,cinder,ashlar);
        ends.box(x,12.737,.124,.914,.382,.882,cream,ashlar);
        line(ends,[x,6.024,.082],[x*.621,7.953,.082],.157,steel);
        lightBay(ends.at(x*.737,9.212,.015),1.282,2.973,s>0,6);
      }
      if(s>0)ventilator(ends.at(0,11.087,.031),world);
      else {
        ends.box(0,4.541,-.377,9.624,9.11,.771,clay,brick);
        for(let j=-1;j<2;j++)lightBay(ends.at(2.742*j,1.321,.041),1.81,5.314,j===0,6);
        for(let j=-1;j<2;j++)lightBay(ends.at(1.575*j,9.17,.021),1.02,2.94,j===0,6);
      }
    }
    gable(center,9.966,11.174,12.958,3.717,true);
    casting(m,q,world);
  }

  function transporter(m,world) {
    craneRail(m.at(0,7.109,0),26.353,18);
    for(const s of both){
      const g=m.at(s*11.83,0,0);
      for(const z of both){
        g.rod([0,.16,z*1.421],[0,6.854,z*.372],.254,.202,ochre,M.paint,6);
        g.box(0,.343,1.421*z,.859,.73,.886,cinder,ashlar);
        line(g,[0,4.121,z*.83],[-s*2.492,6.59,z*.414],.151,steel,M.metal,4);
      }
      for(let i=0;i<4;i++){
        const a=i%2?1:-1;
        line(g,[0,.82+1.415*i,(1.27-i*.233)*a],[0,2.235+1.415*i,(1.037-i*.233)*-a],.119,iron,M.metal,4);
      }
    }
    const trolley=world.move(m,t=>[7.43*sin(.341*t),0,0]);
    trolley.box(0,6.401,0,3.831,.644,1.571,iron,M.metal);
    trolley.box(0,6.028,0,2.77,.52,1.422,ochre,M.paint);
    for(let j=0;j<7;j++){
      const x=-1.349+.387*j;
      trolley.quad([x,5.794,.72],[x+.184,5.794,.72],[x+.424,6.235,.72],[x+.24,6.235,.72],jet,M.paint);
    }
    for(const s of both){
      trolley.rod([s*1.424,6.695,-.912],[s*1.424,6.695,.912],.321,.321,steel,M.metal,8,true);
      for(const z of both){
        line(trolley,[s*.801,5.831,z*.318],[s*1.276,3.954,z*.41],.055,iron);
        line(trolley,[s*1.276,3.954,z*.41],[s*1.276,3.284,z*.41],.129,steel);
      }
      trolley.box(s*1.276,3.233,0,.23,.163,.98,iron,M.metal);
    }
    trolley.box(0,3.588,0,4.784,.534,.65,fire,M.lava);
    for(let i=-5;i<=5;i++){
      const x=i*.397,v=.137*sin(i*6.831);
      const color=abs(i)>3?ember:i%2===0?0xff8114:fire;
      trolley.quad([x-.184,3.342,.337],[x+.176,3.342,.337],[x+.188+v,3.711,.337],
        [x-.154+v,3.786,.337],color,M.lava);
    }
    for(const s of both)trolley.box(2.39*s,3.586,0,.083,.423,.534,sun,M.light);
  }

  function stackBridge(m) {
    // Access on the lee side. The X braces support a pair
    // of parallel service mains beneath a narrow inspection walkway.
    for(const s of both){
      const f=m.at(0,0,0,s===1?0:PI),w=6.871;
      f.box(5.2,0,0,w,.214,1.747,steel,M.metal);
      for(const side of both){
        const z=side*.784;
        for(const y of [-1.174,.561,1.03])
          line(f,[1.507,y,z],[8.859,y,z],y>0?.05:.093,y>0?yellow:iron,M.paint,4);
        for(let j=0;j<=4;j++){
          const x=1.768+j*w*.25;
          line(f,[x,-1.167,z],[x,1.086,z],.057,steel,M.metal,4);
          if(j<4)for(const d of both)line(f,[x,-.587+d*.58,z],
            [x+w*.25,-.587-d*.58,z],.073,iron,M.metal,4);
        }
        line(f,[1.419,-.628,z*.431],[8.94,-.628,z*.431],.248,bronze,M.metal,9);
        for(const x of [3.434,6.928]){
          f.rod([x,-.628,z*.431],[x+.147,-.628,z*.431],.321,.321,rust,M.metal,8);
        }
      }
    }
  }

  function serviceYard(m) {
    // A bank of pig-iron moulds by the roller track. The pair of return
    // pipes is anchored to the dock with flanged steel saddles.
    for(const s of both){
      const racks=m.at(s*4.988,0,10.994);
      for(const z of both)racks.box(0,.141,z*.639,2.312,.283,.364,carbon,M.wood);
      for(let l=-1;l<=1;l++)for(let j=0;j<3;j++){
        const x=l*.647,y=.389+.241*j;
        racks.box(x,y,0,.564,.153,2.411,steel,M.metal);
        racks.box(x,y+.073,0,.273,.127,2.273,iron,M.metal);
      }
      const yard=m.at(15.241*s,0,s<0?-.981:1.168);
      yard.turn([[-.141,.886,cinder],[.397,.889,iron],[.478,.749,ochre],[1.129,.946,bronze],
        [1.328,.994,iron],[3.308,.968,0x964623],[3.568,1.029,iron],[4.199,.882,bronze],
        [4.668,.357,steel],[4.842,.372,iron]],13,M.metal);
      wheel(yard.at(0,2.498,1.12),.47);
      const p=yard.at(0,0,0,-s*PI/2);
      pipe(p,[[0,4.72],[0,6.119],[.114,6.487],[.42,6.61],[2.219,6.612]],.19,ochre);
      for(const t of both){
        const a=yard.at(0,0,0,t>0?0:PI);
        pipe(a,[[.54,.996],[2.893,.996],[3.41,.647],[3.41,-.119]],.219,steel);
        a.box(0,.481,2.679,.668,.758,.371,iron,M.metal);
        a.rod([0,.996,2.469],[0,.996,2.801],.278,.278,bronze,M.metal,8);
      }
    }
    // Sleepers follow the gauge of the rails under the ladle truck.
    for(let i=0;i<9;i++)m.box(0,.023,4.316+.923*i,3.167,.121,.215,cinder,M.wood);
    for(const s of both){
      const f=m.at(1.261*s,0,12.129);
      f.box(0,.271,0,.382,.469,.36,ochre,M.metal);
      f.box(0,.494,.019,.517,.181,.437,iron,M.metal);
    }
  }

  function ironworks(m,q,world) {
    const dock=quay(m,q,world);
    for(const [x,h,c] of [[-10.391,25.273,clay],[0,33.119,0xad572f],[10.391,29.247,clay]])
      chimney(dock.at(x,0,-8.32),h,c);
    hall(dock,q,world);
    transporter(dock.at(0,0,9.163),world);
    stackBridge(dock.at(0,18.729,-8.32));
    serviceYard(dock);
    for(const s of both){
      const worker=dock.at(8.612*s,0,7.411,s*.637);
      adult(worker,1.808,ochre,slate,s);
      worker.at(0,1.634,0).turn([[0,.186,yellow],[.029,.184,yellow],[.051,.15,yellow],
        [.183,.091,yellow]],7,M.paint);
      for(let j=0;j<3;j++){
        const z=11.933-1.049*j;
        const load=dock.at(7.921*s,0,z);
        for(let i=0;i<3-j;i++) {
          const x=(i-1+j*.5)*1.087;
          load.at(x,0,0).turn([[0,.462,carbon],[.114,.48,rust],[.672,.466,iron],
            [.756,.511,steel],[1.2,.473,ochre],[1.26,.517,iron]],9,M.metal);
        }
      }
    }
  }

  // Split trunks: one continuous twisting core, projecting roots and
  // splintered, branching leaders. Small pale seams reveal the heartwood.
  function snag(m,q,h,stump=false) {
    const r=stump?.42:h*.039,dx=q(-.16,.19)*h,dz=q(-.069,.113)*h;
    const burn=tint(0x342628,q(.71,1.22));
    const exposed=q()<.65?0x92614a:0xbf7643;
    const axis=t=>[dx*t+.49*r*sin(9*t),h*t,dz*t-.38*r*sin(13*t)];
    const n=7;
    const sections=[[-.163,1.64,jet],[.043,1.37,carbon],[.129,1.01,burn],[.344,.946,burn],
      [.56,.752,carbon],[.762,.683,jet],[.93,.562,burn],[1,.456,burn]];
    const rows=sections.map(([t,f,c],i)=>{
      const [x,y,z]=axis(t);
      return loop(n,(a,j)=>{
        const u=a+t*.37,radius=r*f*q(.87,1.1),split=i===7?q(-.049,.066)*h:0;
        const color=i>4&&j===3?exposed:tint(c,q(.77,1.24));
        return [x+radius*cos(u),y+split,z+radius*sin(u),color];
      });
    });
    m.skin(rows,M.wood,false);
    m.cap(rows.at(-1),[...axis(.972),exposed],M.wood);
    // Open seams interrupt the charred surface. Each strip lies over a
    // single facet so it follows both the taper and twist of its trunk.
    for(let i=1;i<6;i++)for(const j of [1,4,6]){
      const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][(j+1)%n];
      const p=[b[0]+(c[0]-b[0])*.23,b[1],b[2]+(c[2]-b[2])*.23];
      const t=j*TAU/n+sections[i][0]*.37;
      m.tri(a,[b[0]+r*.117*cos(t),b[1],b[2]+r*.117*sin(t)],p,
        i===3&&j===1?exposed:jet,M.wood);
    }
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      m.rod(axis(.104),[2.993*r*cos(a),-.107,2.994*r*sin(a)],r*.544,r*.163,burn,M.wood,4);
    }
    if(stump)return;
    for(let i=0;i<5;i++){
      const a=i*2.39+q(-.35,.35),t=.279+i*.141;
      const p=axis(t),span=q(.108,.264)*h;
      const joint=[p[0]+span*.52*cos(a),p[1]+h*q(.02,.086),p[2]+span*.52*sin(a)];
      const tip=[p[0]+span*cos(a),p[1]+h*q(.094,.22),p[2]+span*sin(a)];
      const twig=[joint[0]+.31*span*sin(a),joint[1]+.131*h,joint[2]-.51*span*cos(a)];
      m.rod(p,joint,r*.447,r*.277,burn,M.wood,5);
      m.rod(joint,tip,r*.297,r*.079,jet,M.wood,4,true);
      if(i%2===0){
        m.rod(joint,twig,r*.21,r*.084,carbon,M.wood,4,true);
        m.rod(twig,[twig[0]+.14*span*cos(a),twig[1]+h*.068,twig[2]+.16*span*sin(a)],
          r*.105,r*.027,jet,M.wood,3,true);
      }
      if(i!==4){
        const breakOff=[tip[0]+cos(a+.57)*span*.22,tip[1]+.077*h,tip[2]+sin(a+.57)*span*.22];
        m.rod(tip,breakOff,r*.117,r*.038,burn,M.wood,3,true);
      }
    }
  }

  function ashBed(m,i,w,d) {
    // The dead sticks lie on shallow ash fans. A few rust-coloured
    // sword grasses survive in cracks on the downwind edge of the bank.
    const q=stream(172281+i);
    for(let j=0;j<14;j++){
      const a=TAU*(j+.083)/14;
      const f=m.at(cos(a)*w*.611,0,sin(a)*d*.601,-a);
      const r=q(.481,1.298),h=q(.109,.513);
      f.turn([[-.83,r,cinder],[.017,r*1.016,0x594e47],[h,r*.516,0x91837a,.131,0,.734]],6,M.sand);
      const p=[-.326,h*.24,-.361],u=[.37,h*.64,.611];
      f.rod(p,u,.146,.083,carbon,M.wood,4,true);
      if(j%3!==0)continue;
      for(let l=0;l<9;l++){
        const x=q(-.452,.391),z=q(-.279,.316);
        f.tri([x-.116,-.081,z],[x+.146,.014,z],
          [x+q(-.09,.371),q(.545,1.212),z+q(-.217,.294)],l%2?0xa57439:0x765030,M.matte);
      }
    }
  }

  function wreck(m,q) {
    // Four charred posts, two standing rafters, the rest having fallen
    // inward. Red brickwork is exposed where the timber wall has burnt.
    for(const s of both){
      for(const z of both){
        const [u,v]=[s*3.48,z*2.18];
        m.box(u,1.713,v,.286,3.682,.286,carbon,M.wood);
        line(m,[u,3.409,v],[u,3.409,-v*.14],.172,jet,M.wood,4);
      }
      for(let j=0;j<4;j++){
        const z=2.18-j*1.436;
        const tip=s<0&&j>0?1.416:5.748;
        line(m,[s*3.541,3.397,z],[0,tip,z-.146],.138,cinder,M.wood,4);
      }
      for(let j=0;j<9;j++){
        const h=q(.75,3.434),z=2.129-j*.512;
        m.box(3.478*s,h*.5,z,.216,h,.447,tint(0x453132,q(.63,1.43)),M.wood);
      }
    }
    m.box(0,1.438,-2.16,6.826,2.95,.364,clay,brick);
    m.box(.914,3.078,-1.647,1.381,6.163,1.461,clay,brick);
    m.box(.914,6.17,-1.647,1.588,.309,1.591,cinder,brick);
    for(let j=0;j<8;j++){
      const x=q(-2.362,2.32),z=q(.217,3.38),r=q(.21,.573);
      m.at(x,0,z,q(0,PI)).turn([[-.782,r,carbon],[r*.919,r,cinder],[r*1.39,r*.42,clay]],5,M.rock,false);
    }
  }

  function outlet(m,q,world,h) {
    // Cooling-water main. The arched discharge follows a ballistic path
    // from the lip, rooted in the pipe even where the tide crosses it.
    m.box(0,2.573,-1.3,9.296,5.318,4.872,clay,brick);
    m.box(0,5.227,-1.3,9.734,.327,5.183,cinder,ashlar);
    for(const s of both){
      lightBay(m.at(3.072*s,1.537,1.16),1.736,2.987,s<0);
      const d=m.at(s*2.1,0,0);
      pipe(d,[[-1.8,5.095],[-1.8,7.63],[-1.53,8.015],[-1.093,8.24],
        [1.451,8.24],[1.969,7.886],[2.219,7.324],[2.219,1.113]],.393,rust);
      d.at(0,1.373,2.219).turn([[-1.441,.666,iron],[.805,.6,steel],[1.091,.405,rust]],9,M.metal);
      wheel(d.at(0,4.179,2.744),.66);
    }
    m.box(0,1.591,4.423,2.071,3.224,1.074,cinder,ashlar);
    m.rod([0,3.162,.233],[0,3.162,6.806],1.228,1.177,steel,M.metal,13);
    for(const z of [1.477,3.373,5.726,6.736]){
      m.rod([0,3.162,z-.111],[0,3.162,z+.116],1.312,1.313,bronze,M.metal,13);
      if(z>6)rim(m.at(0,3.162,z),1.096,.44,.049,.218,carbon,M.metal,16);
    }
    const fall=world.move(m.at(0,3.162,6.64),t=>[.059*sin(2*t),.046*sin(1.59*t),.019*cos(2*t)]);
    const rows=Array.from({length:13},(_,i)=>{
      const t=i/12,rv=.896-.368*t;
      return loop(10,a=>{
        const u=rv*q(.89,1.07)*cos(a);
        return [u,-(h+4.325)*t*t-.164-rv*sin(a),3.765*t,
          tint(0x9bdce3,q(.74,1.18))];
      });
    });
    fall.skin(rows,M.falls);
    world.circle(m.at(0,-h,9.83),1.498);
  }

  function hopper(m,q,world) {
    // Inclined haulage, a laced frame and gravity-fed steel bins.
    for(const s of both){
      for(const z of both){
        m.box(4.521+s*1.7,4.294,z*1.693,.331,8.641,.341,rust,M.metal);
        for(let l=0;l<2;l++)line(m,[4.521+s*1.7,l*4.29,z*1.693],
          [4.521-s*1.7,l*4.29+4.16,z*1.693],.091,steel);
      }
      line(m,[-7.484,.591,1.114*s],[4.024,8.725,1.114*s],.184,steel,M.metal,6);
      for(let j=0;j<4;j++){
        const u=-7.467+j*2.869,h=.581+j*2.026;
        line(m,[u,0,s*1.116],[u,h,s*1.116],.113,rust);
        line(m,[u,0,s*1.116],[u+2.86,h+2.026,s*1.116],.085,steel);
      }
    }
    for(let i=0;i<=14;i++){
      const x=-7.48+i*.824,h=.48+i*.58;
      line(m,[x,h,-1.282],[x,h,1.282],.112,cinder,M.wood,4);
    }
    const bin=m.at(4.512,0,0,PI/4);
    bin.turn([[3.211,.735,iron],[3.658,.761,bronze],[6.434,2.462,rust],
      [6.671,2.534,iron],[8.892,2.369,ochre],[9.071,2.457,iron],
      [9.163,2.273,steel],[8.556,2.191,carbon]],4,M.metal,false);
    // A drive sprocket sits on each side of the upper axle, with a
    // return chain beneath the rails clear of the travelling bucket.
    for(const s of both){
      line(m,[-7.329,.389,1.352*s],[3.417,7.99,1.352*s],.071,carbon);
      const drive=m.at(3.441,8.126,s*1.42);
      drive.rod([0,0,-.183],[0,0,.18],.503,.503,iron,M.metal,10,true);
      drive.rod([0,0,-.223],[0,0,.221],.298,.298,bronze,M.metal,10,true);
      for(let l=0;l<10;l++) {
        const a=l*TAU/10;
        line(drive,polar(a,.443,0),polar(a,.587,0),.084,steel,M.metal,4);
      }
    }
    const car=world.move(m,t=>{
      const u=.5-.5*cos(.67*t);
      return [-6.19+8.554*u,1.873+6.053*u,0,0,0,.615];
    });
    car.box(0,.086,0,2.521,.436,2.693,iron,M.metal);
    car.box(0,.822,0,2.624,1.218,2.517,ochre,M.paint);
    for(const s of both){
      car.rod([.761*s,-.203,-1.216],[.761*s,-.203,1.216],.294,.294,steel,M.metal,8,true);
      car.box(0,1.364,s*1.274,2.67,.173,.121,iron,M.metal);
    }
    for(let j=0;j<7;j++){
      const x=q(-.83,.82),z=q(-.84,.84),r=q(.32,.54);
      car.at(x,1.339,z,j).turn([[-.11,r,jet],[r*.713,r*.951,cinder],[r,r*.61,carbon]],5,M.rock,false);
    }
  }

  function ruin(m,q) {
    // Daylight passes between the arch piers. Only the fire wall and a
    // few roof trusses remain, with pieces of tile caught on the purlins.
    for(const s of both){
      const wall=m.at(0,0,s*2.432,s<0?PI:0);
      for(const x of [-5.097,-1.699,1.699,5.097]){
        wall.box(x,2.792,0,.717,5.668,.831,clay,brick);
        wall.box(x,.394,0,.942,.792,.991,flint,rubble);
        wall.box(x,5.631,0,1.057,.332,1.076,buff,brick);
      }
      for(let j=-1;j<=1;j++){
        const c=wall.at(j*3.398,5.674,0);
        for(let i=0;i<7;i++){
          const a=PI*i/7,b=PI*(i+1)/7;
          const r=i===3?1.926:1.817;
          const color=i%2?clay:buff;
          for(const d of both)c.quad(polar(a,1.294,d*.413),polar(a,r,d*.413),
            polar(b,r,d*.413),polar(b,1.294,d*.413),color,brick);
          for(const v of [1.294,r])
            c.quad(polar(a,v,-.413),polar(a,v,.413),polar(b,v,.413),polar(b,v,-.413),color,brick);
        }
      }
      wall.box(0,7.628,0,10.837,.724,.792,cinder,brick);
      for(let i=0;i<6;i++)wall.box(4.48-i*1.666,7.903,.016,1.696,q(.314,1.192),.705,clay,brick);
      for(const x of [-5.1,-1.697,1.699,5.1]){
        line(wall,[x,7.903,0],[x,10.114,-2.437],.171,jet,M.wood,4);
        line(wall,[x,7.859,0],[x,7.859,-2.436],.137,carbon,M.wood,4);
      }
    }
    line(m,[-5.223,10.117,0],[5.234,10.117,0],.18,carbon,M.wood,5);
    for(let j=0;j<9;j++)m.at(q(-4.81,4.79),q(.014,.428),q(-2.137,3.913),q(0,TAU))
      .box(0,0,0,1.26,.507,.718,j%2?clay:cinder,brick);
  }

  function waterTower(m,q) {
    const wood=0x774b36;
    for(let j=0;j<6;j++){
      const t=m.at(0,0,0,j*TAU/6);
      t.rod([0,.063,2.641],[0,8.739,1.841],.253,.183,wood,M.wood,6);
      t.box(0,.455,2.604,.798,1.053,.791,cinder,rubble);
      for(let l=0;l<2;l++){
        const z=2.584-l*.391;
        line(t,[0,l*4.034+.572,z],[.866*(z-.391),l*4.034+4.593,.5*(z-.391)],.128,wood,M.wood,4);
        line(t,[0,l*4.034+.572,z],[.866*z,l*4.034+.572,z*.5],.164,carbon,M.wood,4);
      }
    }
    gallery(m.at(0,8.724,0),3.779,bronze,14);
    m.turn([[8.739,2.742,carbon],[9.163,2.887,wood],[13.164,2.778,wood],
      [13.293,2.912,carbon]],16,M.wood,false);
    for(let j=0;j<23;j++){
      const b=m.at(0,0,0,j*TAU/23);
      b.box(0,11.156,2.777,.463,3.976,.095,tint(wood,q(.72,1.361)),M.wood);
    }
    for(let j=0;j<4;j++)
      m.turn([[9.041+1.279*j,2.947,steel],[9.217+1.279*j,2.947,iron]],18,M.metal,true,false);
    m.turn([[13.252,3.275,rust],[13.451,3.29,carbon],[15.172,.442,slate],
      [15.226,.46,steel]],16,M.metal,false);
    m.ladder(0,3.681,-.13,8.748,yellow);
    pipe(m.at(-1.41,0,0),[[.447,9.38],[.447,1.724],[.784,1.217],[1.224,1.17],
      [4.91,1.17],[5.212,.886],[5.212,-.47]],.298,rust);
    wheel(m.at(-1.41,2.671,.869),.532);
  }

  function ashShore(m,q,i,world) {
    const [w,d,h,angle]=[[13.37,8.44,1.23,.368],[12.72,10.633,2.09,-.154],
      [13.64,7.768,1.614,-.316],[13.124,10.303,2.145,.28],[11.643,12.623,1.76,-.85]][i];
    const f=strand(m.at(0,0,0,angle),q,world,w,d,h,true);
    ashBed(f,i,w,d);
    const trees=[
      [[-7.5,-1,12.48],[-4.7,2.46,8.641],[-3.541,-3.714,10.03],[2.417,-3.84,8.86],
        [7.651,-1.737,10.53],[6.937,2.3,6.6],[-1.433,4.101,1.68],[4.39,3.73,2.19]],
      [[-6.57,-1,11.36],[-6.62,3.107,6.71],[6.15,2.69,1.943],[6.49,-2.18,7.47]],
      [[-6.53,-2.917,9.141],[-2.279,-3.104,6.712],[-5.74,2.943,1.479],[7.38,1.35,2.97]],
      [[-7.282,-1.708,11.19],[-6.685,2.61,4.163],[6.568,1.952,7.633],[5.25,4.62,1.117]],
      [[-5.127,-.516,10.105],[3.573,-5.7,7.823],[-2.845,5.179,6.843],[4.822,4.681,1.378]]
    ][i];
    for(const [x,z,height] of trees)
      snag(f.at(x,-.238,z,q(0,TAU)),q,height,height<3.36);
    if(i===0){
      wreck(f.at(.938,0,-.653,.13),q);
      line(f,[-6.31,.197,3.624],[1.536,.271,4.643],.276,carbon,M.wood,7);
    }
    if(i===1)outlet(f,q,world,h);
    if(i===2)hopper(f,q,world);
    if(i===3)ruin(f,q);
    if(i===4)waterTower(f.at(.516,0,-.687,-.291),q);
  }

  function flueBlock(m) {
    m.box(0,.911,0,8.666,1.822,3.596,cinder,ashlar);
    m.box(0,1.883,0,8.928,.307,3.743,ochre,M.paint);
    for(const s of both){
      for(let j=-3;j<=3;j++){
        const f=m.at(1.163*j,.849,s*1.818,s<0?PI:0);
        f.quad([-.48,-.421,0],[.112,-.421,0],[.48,.421,0],[-.111,.421,0],yellow,M.paint);
      }
    }
    for(let j=-1;j<=1;j++){
      const h=7.553-1.397*j*j+.942*j;
      const c=m.at(j*2.817,0,-.29*j);
      c.turn([[1.92,1.319,steel],[2.479,1.297,rust],[2.618,1.117,clay],[h-1.74,.922,clay],
        [h-1.708,.921,cream],[h-1.021,.874,cream],[h-.997,.87,rust],[h-.428,.867,rust],
        [h-.351,1.027,steel],[h,1.067,carbon],[h,.732,jet],[h-.68,.652,jet]],10,brick);
      c.turn([[2.81,1.161,iron],[2.991,1.161,steel]],10,M.metal,true,false);
      c.ladder(0,1.107,2.048,h-.376,yellow);
    }
  }

  function furnace(m) {
    // An open crucible with two lifting lugs and folding tongues of flame.
    ladle(m,3.726,5.447,15);
    for(let i=-2;i<=2;i++){
      const h=4.736-.746*abs(i)+.216*i,x=i*1.065;
      m.at(x,5.183,.594*cos(i*2.41)).turn([
        [0,.781,sun],[.23*h,.954,whiteHot,-.06],[.41*h,.769,sun,.18],
        [.56*h,.697,fire,.031],[.74*h,.438,fire,-.37],[h,.063,sun,.433]
      ],7,M.lava);
    }
    for(let i=0;i<12;i++){
      const f=m.at(0,0,0,i*TAU/12);
      f.rod([0,2.816,3.347],[0,2.816,3.647],.176,.154,brass,M.metal,6,true);
    }
  }

  atlas.add("ash",{main:ironworks,shore:ashShore,emblem:furnace,barrier:flueBlock,
    view:{distance:57,x:-.64,angle:-.39}});
})();
