(() => {
  "use strict";
  const {shore,TAU,M,tint,mix,palm}=SeaRace.sceneryKit;
  const {atlas,ashlar,face,tile,stucco,turf,both}=shore;
  const {sin,cos,abs,min,max,PI,pow}=Math;
  const coal=0x323340,slate=0x586371,pine=0x395d49,lichen=0x9ca05d;
  const snow=0xeffbff,firn=0xafdbe8,ice=0x76bdcf,frost=0xd6f4f6;
  const limestone=0xecdbbc,chalk=0xfff6df,ochre=0xc28b60,clay=0x98675d;
  const terrace=0xb3ded0,brine=0xda8e89,dusk=0x9d776f;
  const timber=0x71463a,metal=0x506273,lamp=0xffdc94;
  const pick=(q,list)=>list[Math.floor(q(0,list.length))];
  const lerp=(a,b,t)=>a.map((v,i)=>i<3?v+(b[i]-v)*t:v);
  const post=(m,a,b,r,c,mat=M.wood)=>m.rod(a,b,r,r*.936,c,mat,5);

  // A segmented ridge with an eroded windward face. Strike, folds and
  // snow line extend down the same rock ribs, including the reverse side.
  // The snow follows saddles and gullies instead of a horizontal band.
  function divide(m,q,r,h,near,style){
    const arctic=style==="polaris",lake=style==="glacier";
    const low=style==="bear";
    const n=near?25:20;
    const rise=q(.736,1.091);
    const gap=q(-.62,.664),ridge=q(-.688,.419);
    const cuts=q(2.73,5.723),phase=q(0,TAU),shoulder=q(.07,.22);
    const saddle=i=>.723+.107*sin(phase+i*cuts)+.124*cos(phase+i*cuts*2.35)+q(-.081,.087);
    const lines=[];
    for(let i=0;i<=n;i++){
      const u=i/n,x=u*2-1;
      const valley=abs(x-gap);
      const rib=q(.386,1.037),wind=q(-.51,.018);
      const peak=1-abs(x-ridge)*.557;
      const notch=1.1-.484*max(0,1-valley*3.86);
      const height=h*rise*(shoulder+max(0,peak)*notch*saddle(x))*(1-.38*pow(abs(x),4));
      const z=sin(phase+x*4)*.111+wind*.34;
      const width=pow(max(.022,1-x*x),.482);
      const lean=q(-.051,.042)+sin(x*4.631+phase)*.063;
      const foot=q(.896,1.034);
      const s=(y,k,mask,change)=>[
        r*(x*.934+lean*k),y,
        r*(z*(1-mask)+width*(foot*mask+change)),slate];
      const pt=(t,w,v)=>s(height*t,t,w,v);
      const melt=low?.898:lake?.756:.667;
      const fall=min(.932,max(.293,melt+(rib-.654)*.492+q(-.135,.098)));
      const seam=min(.964,fall+q(.036,.122));
      const dl=.231*width;
      const d=q(.188,.39);
      const pts=[s(-4.532,0,.732,0),s(.066,0,.794,0),
        pt(.112,.662,rib*.053),pt(.239,.599,rib*.083),
        pt(fall*.737,.429,rib*.106),pt(fall,d,rib*.083),
        pt(seam,d*.85,rib*.081),pt(.959,.038,rib*.018),pt(1,0,0),
        pt(.756,-.276,-dl*.181),pt(.368,-.426,-dl*.442),
        pt(.127,-.648,0),s(-4.83,0,-.726,0)];
      lines.push({pts,rib,fall});
    }
    const skin=low?0x746e64:arctic?0x48576c:0x51535e;
    for(let i=0;i<n;i++){
      const {pts:a,rib}=lines[i],b=lines[i+1].pts;
      for(let j=0;j<a.length-1;j++){
        const white=j===8||j===7||j===6&&(!low||rib<.743);
        const rock=low&&j<3?mix(pine,skin,q(.135,.633)):j<2?slate:skin;
        const tintA=(j<1?.49:j===1?.772:1)*(.822+rib*.257);
        const c=white?mix(firn,snow,rib):mix(rock,arctic?ice:0xa69b8a,rib*.218);
        const mat=white?M.snow:M.rock;
        const shade=tint(c,tintA*q(.865,1.163));
        const l=a[j],u=a[j+1],v=b[j+1],d=b[j];
        m.tri(l,d,v,shade,mat);
        m.tri(l,v,u,tint(shade,q(.814,1.173)),mat);
        if((near||j>3)&&j>1&&j<=5&&rib<.748){
          const x=lerp(l,d,.126),y=lerp(u,v,.438);
          const z=lerp(l,d,.493),bump=.012*r;
          const ridge=[(x[0]+y[0])*.5,(x[1]+y[1])*.5,(x[2]+y[2])*.5+bump];
          const col=j>=4&&rib<.611?firn:tint(shade,.716);
          m.tri(x,z,ridge,col,col===firn?M.snow:mat);
          m.tri(z,y,ridge,tint(col,.898),mat);
        }
      }
    }
    for(const i of [0,n]){
      const row=lines[i].pts;
      const p=lerp(row[2],row[10],.5);
      m.cap(row,[...p.slice(0,3),skin],M.rock,i===0);
    }
    // Side cuts and small fans keep neighbouring mountains from sharing
    // the same contour at the edge of the water.
    const count=near?6:3;
    for(let i=0;i<count;i++){
      const t=q(-.734,.752),v=q(.1,.356),w=r*q(.069,.193);
      const a=m.at(r*t,0,r*(.528-.48*t*t));
      const col=low?0x5c6456:0x737d87;
      const size=h*v,dx=w*q(-.56,.54);
      a.turn([[-2.81,w,coal],[.071,w*1.03,slate],[size*.27,w*.926,col],
        [size*.766,w*.491,col,dx*.79],[size*.913,w*.462,low?lichen:firn,dx],
        [size,w*.191,low?lichen:snow,dx*.988]],6,M.rock,false);
    }
    return lines.map(a=>a.pts[1]).concat(lines.map(a=>a.pts.at(-1)).reverse());
  }

  // Both rings share an inclination so snow follows the tilt of each loose slab.
  function slab(m,q,r,h,depth,c,thin){
    const cuts=[[-.84,-.73],[-.38,-1],[.82,-.82],[1,.29],
      [.56,.89],[-.12,1],[-.88,.67],[-1,-.28]];
    const lean=q(-.452,.43),slope=q(-.216,.282),pitch=q(-.09,.167);
    const pts=cuts.map(([x,z])=>[x*q(.88,1.08),z*q(.81,1.123),q(.852,1.111)]);
    const row=(t,d,col)=>pts.map(([x,z,k])=>[r*(x*d+t*lean),
      h*(t+max(0,t)*(x*slope+pitch*z)),z*d*depth,tint(col,k)]);
    const foot=row(thin?-.79:-.468,.91,0x217293);
    const waist=row(.137,1,c);
    const shoulder=row(.824,.81,ice);
    const lip=row(.956,.767,firn);
    const lid=row(1,.633,frost);
    m.skin([foot,waist,shoulder,lip],M.ice,false);
    m.skin([lip,lid],M.snow,false);
    m.cap(lid,[lean*r,h*1.059,0,snow],M.snow);
  }

  // The flow runs out to sea along local +Z, sheared into neighbouring
  // tongues. Their exposed sides have tide notches below the old ice.
  function floe(m,q,r,h,near,style){
    const polar=style==="polaris",shelf=style==="breaker";
    const n=near?(shelf?17:24):14;
    const depth=q(.439,.636)*r;
    const phase=q(0,TAU),rate=q(2.916,5.76),swell=q(.073,.172);
    const shoulder=q(-.584,.477),slope=q(-.236,.238);
    const shade=pick(q,[0x398aa4,0x24617c,0x398ba9]);
    const cols=[],cracks=new Set();
    for(let i=2;i<n-1;i+=Math.floor(q(3,7)))cracks.add(i);
    const peak=q(.563,.936)*(shelf?.62:1);
    for(let i=0;i<=n;i++){
      const x=2*(i+(i&&i<n?q(-.288,.265):0))/n-1;
      const flank=pow(max(.006,1-x*x*.993),.564),edge=1-.581*pow(abs(x),4);
      const cut=cracks.has(i)?q(.167,.39):0;
      const rib=q(-.071,.056)+.076*sin(phase+x*9.821);
      const arch=peak+slope*x+swell*cos(phase+x*rate);
      const level=h*max(.134,arch)*edge;
      const inc=1-.243*abs(x-shoulder);
      const v=level*max(.371,inc+rib-cut);
      const z=depth*flank*(.927+rib-cut);
      const w=depth*flank*(.986+rib*.52);
      const lean=q(-.033,.036)*r;
      const wash=q(.012,.036)*r;
      const at=(y,k,d,c)=>[x*r*.899+lean*k,y,d,tint(c,q(.862,1.08)*(1-cut))];
      const seam=v*(.416+.088*sin(phase+x*4.3)+rib*.36);
      const lip=v*(.91-.146*cut);
      const crown=level*(.978+rib*.559-cut*.848);
      cols.push([
        at(-3.89,0,z*.812,shade),at(.012,0,z*.879,0x317f9d),
        at(v*.081,.089,z*.977,0x72c7d7),at(v*.173,.163,z+wash,0x9adde2),
        at(v*.204,.218,z-wash*.813,0x225d7e),at(v*.272,.393,z-wash*.204,0x3e95b8),
        at(seam,.481,z*.961,ice),at(seam+v*.025,.482,z*.962,0x438eae),
        at(v*.731,.776,z*.978,0x78bcd5),at(lip,.887,z*.934,ice),
        at(v*.958,.919,z*.944,firn),at(v,.983,z*.878,frost),
        at(crown*.969,1,z*.438,snow),at(crown,1,.022*w,snow),
        at(level*.897,.872,-w*.461,frost),at(level*.836,.694,-w*.778,firn),
        at(level*.728,.658,-w*.88,ice),at(level*.226,.162,-w*.953,0x318eac),
        at(-3.821,0,-w*.857,shade)
      ]);
    }
    for(let i=0;i<n;i++){
      const a=cols[i],b=cols[i+1];
      for(let j=0;j<a.length-1;j++){
        const white=j>=10&&j<15;
        const split=(cracks.has(i)||cracks.has(i+1))&&j<14;
        const mat=white&&!split?M.snow:M.ice;
        m.quad(a[j],b[j],b[j+1],a[j+1],null,mat);
      }
      if(!near)continue;
      if(cracks.has(i)){
        // A shelf on the sheltered side of each crevasse.
        const p=cols[i+1][6];
        const w=r*q(.04,.083);
        slab(m.at(p[0],p[1]*.288,p[2]-.086*r,q(-.48,.553)),q,
          w,max(1.29,b[10][1]*q(.555,1.071)),w*1.659,shade,false);
      }
      if(!shelf&&q()<.462){
        for(let k=0;k<4;k++){
          const t=lerp(a[10],b[10],q(.092,.921));
          const width=min(.165,r*q(.003,.012));
          m.rod(t,[t[0]-.043,t[1]-q(.117,.394)*min(h,11),t[2]+width],
            width,.014,frost,M.ice,4);
        }
      }
    }
    for(const i of [0,n]){
      const row=cols[i],p=lerp(row[6],row[16],.5);
      m.cap(row,[p[0],p[1],p[2],ice],M.ice,i===n);
    }
    const size=shelf?1:near?9:4;
    for(let i=0;i<size;i++){
      const idx=1+Math.floor(q(.04,.96)*(n-1));
      const p=cols[idx][i%3===0?12:13];
      const width=r*q(.065,.179);
      const v=h*q(.12,polar?.644:.471)*(shelf?.427:1);
      const a=m.at(p[0],p[1]-v*.279,p[2],q(-.366,.53));
      slab(a,q,width,v,width*q(.688,1.483),ice,false);
    }
    if(!near)return;
    for(let i=0;i<8;i++){
      const p=cols[1+Math.floor(q(.11,.88)*(n-1))][1];
      const s=min(.41*h,2.15,r*q(.028,.095));
      const z=min(.811*r,p[2]+r*q(.067,.277));
      slab(m.at(p[0],-.077,z,q(-PI,PI)),q,s,q(.268,1.173)*s,
        s*q(.466,.91),0x92d6e5,true);
    }
    return cols.map(row=>row[1]).concat(cols.map(row=>row.at(-1)).reverse());
  }

  // Atlantic sandstone, turf-lined headlands and travertine shelves
  // share an eroded foot. Individual mineral beds stay continuous around
  // corners, with an overhanging lip above the steepest exposed bed.
  function promontory(m,q,r,h,near,style){
    const white=style==="terraces",cold=style==="bear"||style==="breaker";
    const n=near?25:20;
    const pal=white?[limestone,0xc0ad90,0xf5ebd6,0xe3c7a6,0xfffcf1]:
      cold?[0x464646,0x64635a,0x616659,0x827d70,0x737362]:
      [0x514342,0x7d6757,0xb08a6b,0x73594b,0xe5bb88];
    const top=cold?(style==="breaker"?frost:0x5d7349):white?0xb5aa67:0x9a9e55;
    const dx=q(-.197,.168),dz=q(-.209,.057),phase=q(0,TAU);
    const depth=q(.548,.781);
    const points=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n+q(-.034,.037),f=q(.882,1.017);
      return {x:f*cos(a),z:f*depth*sin(a),d:q(.791,1.055),s:q(-.026,.041),c:q(.802,1.113),
        y:.781+.128*sin(a*2+phase)+.093*sin(a*3+phase)+q(-.085,.057)};
    });
    function row(level,scale,color,drift,warp,fix){
      return points.map(({x,z,d,s,c,y})=>{
        const f=scale+warp*s;
        return [r*(x*f+drift*dx),fix??(h*level*(1+(y-1)*level)+h*.17*s),
          r*(z*f*(1+(d-1)*warp)+dz*drift),tint(color,c)];
      });
    }
    const rows=[row(0,.923,coal,0,1,-3.04),row(0,1,pal[0],0,1,.057),
      row(.109,.931,pal[0],.07,1.31),row(.132,.931,pal[1],.11,1.04),
      row(.217,.829,pal[2],.18,1.07),row(.384,.736,pal[1],.313,1.7),
      row(.414,.781,pal[3],.368,1.2),row(.687,.714,pal[2],.593,.76),
      row(.744,.757,pal[4],.617,.63),row(.929,.663,pal[2],.823,.83),
      row(.983,.619,pal[4],.914,.948)];
    m.skin(rows,white?ashlar:M.rock);
    const crest=row(1,.572,top,.966,.891);
    m.skin([rows.at(-1),crest],cold&&style==="breaker"?M.snow:turf,false);
    m.cap(crest,[dx*r,h*.861,dz*r,top],cold&&style==="breaker"?M.snow:turf);
    const blocks=near?9:4;
    for(let i=0;i<blocks;i++){
      const index=Math.floor(q(0,n)),foot=rows[1][index],end=rows[8][index];
      const size=r*q(.044,.144),v=h*q(.153,.694);
      const c=pal[i%5];
      const a=m.at(foot[0]*.824,0,foot[2]*.827);
      const x=(end[0]-foot[0])*.336,z=(end[2]-foot[2])*.363;
      a.turn([[-2,size,pal[0]],[.05,size,pal[1]],[v*.312,size*.88,pal[0],x*.34,z*.27],
        [v*.568,size*1.013,pal[1],x*.44,z*.48],[v*.679,size*.923,c,x*.57,z*.61],
        [.974*v,size*.747,pal[2],x,z],[v,size*.645,pal[4],x,z]],5,M.rock,false);
    }
    if(near){
      for(let i=1;i<n;i+=3){
        const p=crest[i],t=crest[i-1];
        const w=min(r*.113,q(1.13,3.21));
        const c=white?0x758248:cold?0x384f45:0x78623c;
        atlas.clump(m,q,p[0],p[1]+w*.123,p[2],w,w*.68,tint(c,q(.77,1.08)),false);
        if(!cold)atlas.clump(m,q,t[0],t[1],t[2],w*.531,w*.467,i%3===1?0x958837:c,false);
      }
    }
    return {center:m.at(dx*r,h*.861,dz*r),crest,foot:rows[1]};
  }

  function windbreak(m,q,r,h,near,style){
    const {crest,center,foot}=promontory(m,q,r,h,near,style);
    const icy=style==="breaker";
    const n=near?10:6;
    for(let i=0;i<n;i++){
      const t=crest[Math.floor(i*crest.length/n)];
      const size=min(12.261,r*.337)*(icy?.682:1)*q(.477,1.14);
      const a=m.at(t[0],t[1]-.169,t[2],q(0,TAU));
      atlas.spruce(a,q,size,icy,near&&i%3===0);
    }
    if(near&&q()<.39){
      const a=center.at(0,-.517,0,q(-.613,.584));
      const col=icy?0xb23729:0x713e2e;
      a.box(0,1.118,0,6.78,4.387,4.518,col,M.wood);
      for(const s of both){
        const z=2.49*s;
        a.tri([-3.56,3.24,z],[3.56,3.24,z],[0,5.561,z],tint(col,.843),M.wood);
        a.quad([0,5.591,2.658],[s*3.794,3.127,2.658],[s*3.794,3.127,-2.658],[0,5.591,-2.658],icy?snow:slate,icy?M.snow:tile);
        a.box(s*3.353,1.629,0,.169,3.284,4.683,col,M.wood);
        const b=a.at(0,0,s*2.282,s<0?PI:0);
        for(let j=-1;j<=1;j++){
          const x=j*2.239;
          face(b,x,1.839,.025,1.277,1.508,chalk,M.wood);
          face(b,x,1.839,.062,1.084,1.314,j?lamp:slate,j?M.light:M.glass);
          face(b,x,1.839,.101,.081,1.378,chalk,M.wood);
        }
      }
      a.box(-1.734,4.56,-.726,.539,3.281,.53,coal,M.rock);
    }
    return foot;
  }

  function cairn(m,q,r,h,near){
    const b=promontory(m,q,r,h,near,"beacons");
    if(!near||q()<.383)return b.foot;
    const a=b.center.at(0,-.442,0,q(-1.17,.72));
    const col=pick(q,[chalk,0xbd986b,0xb05539]);
    const v=min(r*.197,5.22);
    a.turn([[-1.872,v*.64,slate],[v*.426,v*.524,col],[1.261*v,v*.46,col],
      [1.328*v,v*.572,limestone],[1.479*v,v*.523,slate]],9,ashlar,false);
    a.turn([[v*1.472,v*.478,timber],[v*1.863,v*.111,clay]],10,tile,false);
    for(let i=0;i<8;i++){
      const w=a.at(0,0,0,i*PI*.25);
      face(w,0,.969*v,.521*v,.17*v,.384*v,coal);
    }
    const path=b.crest;
    for(let i=0;i<path.length;i++){
      const p=path[i],to=path[(i+1)%path.length];
      const head=v=>[v[0],v[1]+1.255,v[2]];
      post(m,p,head(p),.086,timber);
      post(m,head(p),head(to),.064,timber);
    }
    return b.foot;
  }

  function spring(m,q,w,z,level){
    const shape=Array.from({length:15},(_,j)=>{
      const t=TAU*j/15,len=q(.867,1.069);
      return [cos(t)*w*len,sin(t)*z*len];
    });
    const row=(s,y,c)=>shape.map(([x,z])=>[x*s,y,z*s,tint(c,q(.938,1.049))]);
    const rim=row(1,level-.054,0xf9eedf);
    const inside=row(.849,level-.081,0x82c4b8);
    m.skin([row(1.121,-1.529,dusk),row(.937,level*.264,limestone),
      row(.961,level*.672,chalk),rim,row(.916,level,chalk),inside],ashlar);
    m.cap(inside,[0,level-.097,0,0x369c9c],M.glass);
  }

  function spa(m,q,r,h,near){
    const {center,crest,foot}=promontory(m,q,r,h,near,"terraces");
    const count=near?3:2;
    for(let i=0;i<count;i++){
      const y=(count-i)*min(h*.169,3.26);
      const z=r*(.311+i*.087);
      spring(m.at((i%2?.164:-.117)*r,0,z),q,r*(.42-i*.051),r*.189,y);
    }
    for(let i=0;i<5;i++){
      const a=crest[(i*4+1)%crest.length],v=q(3.008,7.88);
      const p=m.at(a[0],a[1]-.514,a[2]);
      p.rod([0,-.118,0],[0,v*.59,0],.242,.119,timber,M.wood,5);
      p.turn([[v*.128,v*.049,pine],[v*.41,v*.123,0x44593b],[v*.831,v*.057,pine],
        [v,.105,0x73845c]],6,50);
    }
    if(near&&h>7.5){
      const n=q()<.396?2:3;
      const dome=q()<.42;
      for(let i=0;i<n;i++){
        const w=min(4.382,r*.144),v=q(3.927,6.174);
        const a=center.at(w*(i-(n-1)/2)*1.926,-.21*v,q(-.129,.119)*r,q(-.1,.139));
        const col=pick(q,[chalk,0xffe6be,0xffeee0]);
        a.box(0,v*.336,0,w*1.877,v*1.352,w*1.266,col,stucco);
        a.box(0,v,0,w*1.976,.236,w*1.334,chalk,ashlar);
        a.box(-.489*w,v+.431,-w*.261,.491,.987,.42,clay,M.wood);
        for(const s of both){
          const b=a.at(0,0,0,s===1?0:PI),side=a.at(0,0,0,s*PI*.5);
          for(let j=-1;j<=1;j++){
            const x=w*.563*j;
            face(b,x,v*.624,.638*w,w*.396,v*.387,0x337984,M.wood);
            face(b,x,v*.626,.642*w,w*.232,v*.297,0x2a4157,M.glass);
          }
          face(side,0,v*.624,.946*w,w*.569,v*.412,0xc0ad90);
          face(side,0,v*.629,.953*w,w*.311,v*.352,0x2a4157,M.glass);
        }
        a.box(0,.411*v,.674*w,w*1.664,.178,.483,chalk,ashlar);
        if(i%2===1&&dome){
          a.turn([[v,.816*w,chalk],[v+.306,.749*w,0x226fa8],
            [v+.458*w,.603*w,0x228cc3],[v+.751*w,.297*w,0x459adb],[v+.842*w,.081,0x2479a5]],12,M.paint);
        }
      }
    }
    return foot;
  }

  // Crystals build up on shallow banks between the evaporation cells.
  // Mature brine turns coral pink, younger basins still reflect the sky.
  function pans(a,q,r,wide,near){
    const cols=wide?4:2;
    const span=r*(wide?1.098:.637);
    const cell=span/cols,d=r*q(.144,.223);
    const v=q(.232,.442);
    for(let i=0;i<cols;i++){
      const x=(i-(cols-1)/2)*cell;
      for(let j=0;j<2;j++){
        const p=a.at(x,0,(d+.246)*j);
        const water=mix(brine,terrace,q(.001,1));
        const tone=i===0||q()>.63?M.glass:M.matte;
        const w=cell*.489;
        p.box(0,v*.42,0,cell-.122,v,d+.261,ochre,M.sand);
        p.box(0,v,0,cell-.326,.091,d,water,tone);
        for(const s of both){
          p.box(0,v+.092,s*d*.503,cell-.135,.246,.269,chalk,ashlar);
          p.box((w-.187)*s,v+.092,0,.236,.227,d,chalk,ashlar);
          if(!near)continue;
          for(let k=0;k<4;k++){
            const l=(k/4-.44)*cell;
            p.tri([l,v+.088,s*d*.493],[l+.369*w,v+.145,s*d*.503],
              [l+.13*w,v+.096,s*d*q(.218,.391)],chalk,M.snow);
          }
        }
      }
    }
  }

  function stack(a,q,r,h,near){
    const n=near?12:7,turn=q(-.511,.492),lean=q(-.297,.325);
    const arr=Array.from({length:n},(_,i)=>{
      const t=TAU*i/n+q(-.067,.07),d=q(.821,1.173);
      return [cos(t)*d,sin(t)*d*.843,q(.838,1.07),q(.849,1.114)];
    });
    const row=(t,d,c)=>arr.map(([x,z,k,l])=>
      [r*(d*x+t*lean),t*h*k,r*(z*d+t*turn),tint(c,l)]);
    const c=pick(q,[chalk,0xf5dbc6,0xffeed9,0xffefe9]);
    const tip=row(.963,q(.124,.297),chalk);
    a.skin([row(-.293,1.137,dusk),row(.061,1.048,limestone),row(.283,.866,c),
      row(.381,.841,c),row(.763,.452,chalk),tip],M.snow);
    a.cap(tip,[r*lean,h,r*turn,0xfffdf3],M.snow);
  }

  function pumpingHouse(a,q,r,col){
    const size=min(3.21,r*.152),h=size*q(1.131,1.613);
    a.box(0,h*.426,0,size*2.159,h*1.126,size*1.629,col,stucco);
    a.box(0,h,0,size*2.233,.192,size*1.731,limestone,ashlar);
    a.box(0,h+.153,-.471*size,2.117*size,.182,.345,ochre,ashlar);
    a.turn([[h,.354*size,limestone,-.494*size],[h+.436*size,.321*size,chalk,-.494*size],
      [h+.533*size,.298*size,metal,-.494*size]],9,M.metal);
    for(const s of both){
      const f=a.at(0,0,0,s<0?PI:0);
      for(const x of [-.738,.738]){
        face(f,x*size,h*.589,.82*size,.439*size,.367*h,limestone);
        face(f,x*size,h*.589,.825*size,.327*size,.248*h,0x236377,M.glass);
      }
      f.box(0,h*.356,size*.816,.579*size,.786*h,.164,0x227e8d,M.wood);
      f.quad([-.872*size,.818*h,.81*size],[.872*size,.818*h,.81*size],
        [.872*size,.606*h,1.45*size],[-.872*size,.606*h,1.45*size],0x36797b,M.fabric);
      for(const u of both)post(f,[u*.819*size,0,1.428*size],[u*.819*size,.646*h,1.428*size],.081,timber);
      const side=a.at(0,0,0,s*PI*.5);
      face(side,0,h*.577,1.086*size,1.067*size,.348*h,0x634436);
      for(const u of both){
        face(side,.26*size*u,h*.576,1.097*size,.413*size,.29*h,0x306175,M.glass);
        post(side,[u*.69*size,0,1.07*size],[u*.69*size,h*.945,1.07*size],.058,timber);
      }
      for(let j=0;j<3;j++)
        face(side,0,h*(.521+.083*j),1.102*size,1.018*size,.016*h,limestone,M.wood);
    }
  }

  function belt(m,r,h){
    const span=1.124*r;
    const carrier=t=>[(t-.5)*span,2.694+(1-t)*min(6.78,h*.682),.047];
    for(let i=0;i<=9;i++){
      const v=carrier(i/9);
      if(i%3===0)for(const s of both)post(m,[v[0],-.39,.649*s],v,.143,metal,M.metal);
      if(i===9)break;
      const t=carrier((i+1)/9);
      const lift=w=>[w[0],w[1]+.744,w[2]];
      post(m,v,t,.341,coal,M.metal);
      post(m,lift(v),lift(t),.086,ochre,M.metal);
      post(m,lift(v),t,.072,metal,M.metal);
    }
    const p=carrier(.999);
    m.box(p[0],1.293,0,1.66,2.857,1.872,clay,M.metal);
    m.box(p[0],2.587,0,1.757,.318,1.972,limestone,M.metal);
  }

  function saltern(m,q,r,h,near,id,i){
    const kind=i==null?Math.floor(q(0,5)):((i%5)+5)%5;
    const sides=near?27:16;
    const phase=q(0,TAU),ratio=q(.652,.774),bent=q(-.154,.154);
    const ring=Array.from({length:sides},(_,i)=>{
      const a=i*TAU/sides+q(-.062,.062);
      const u=cos(a),v=sin(a);
      const b=q(.945,1.016)+.078*sin(phase+3*a)+.069*cos(phase-5*a);
      return [u*r*b,r*(v*b*ratio+bent*u*u),q(.835,1.1),q(.773,1.083)];
    });
    const rim=(s,y,c,f)=>ring.map(([x,z,k,b])=>[s*x*(1+f*(b-1)),y,s*z*(1+f*(b-1)),tint(c,k)]);
    const upper=rim(.874,1.126,0xffd5c6,.06);
    const foot=rim(1,.038,0xa8876f,.37);
    m.skin([rim(.918,-2.163,dusk,.72),foot,
      rim(.982,.28,0xd69f79,.22),rim(.946,.62,0x98675d,.21),
      rim(.924,.84,0xebd2a3,.57),upper],M.sand);
    m.cap(upper,[0,1.126,0,0xf5cda9],M.sand);
    const a=m.at(0,1.126,0);
    if(near){
      for(let j=0;j<sides;j+=2){
        const [x,y,z]=upper[j];
        const w=min(2.353,r*q(.031,.119));
        if((j+kind)%3===1){
          atlas.clump(m,q,x,y+.09,z,w*.839,w*.421,pick(q,[pine,lichen,0x9d8e52]),false);
        }else{
          m.at(x*.992,y-.557,z*1.045,q(-1.43,1.59)).turn(
            [[-1.144,w,dusk],[.091,w,0xb58868],[w*.394,w*.798,limestone],[w*.546,w*.324,chalk]],
            6,M.rock,false);
        }
      }
      // Salt blooms and exposed wet sand along the receding tide.
      for(let j=0;j<sides;j++){
        const [x,y,z]=upper[j];
        const next=upper[(j+1)%sides];
        const edge=(t,k,c)=>[(x+(next[0]-x)*t)*k,y+.026,(z+(next[2]-z)*t)*k,c];
        const pale=q()>.51?chalk:0xffe6d2;
        const brown=q()>.6?0xd4a979:0xde9987;
        const t=q(.38,.698);
        m.quad(edge(0,1,pale),edge(0,.923,brown),edge(t,q(.651,.963),0xffcfb3),
          edge(t,1,pale),null,M.snow);
        m.tri(edge(t,1,pale),edge(t,.879,limestone),edge(1,1,pale),null,M.snow);
      }
      if(r>14&&kind!==2){
        const hut=kind===1||kind===4;
        const sign=hut?-1:1;
        const b=a.at(r*.553*sign,0,.269*r,q(-.43,.57));
        const w=min(.045*r,1.361);
        for(let j=0;j<4;j++){
          const x=(j%3)*w*1.13,z=j===3?.188:0,y=j===3?1.614:.516;
          const col=pick(q,[timber,0x8e5536,0xb57748]);
          const f=b.at(x,y*w,z,j===3?.164:0);
          f.box(0,0,0,w,w,w,col,M.wood);
          for(const s of both){
            f.box(s*w*.394,0,0,w*.103,w*1.084,w*1.091,0xd1a16f,M.wood);
            f.box(0,s*w*.374,0,w*1.013,w*.09,w*1.074,0xc79962,M.wood);
          }
        }
      }
    }
    if(kind===1||kind===3){
      const backs=kind===1?2:4;
      for(let j=0;j<backs;j++){
        const x=(j-(backs-1)/2)*r*(kind===1?.438:.283);
        stack(a.at(x,0,q(-.244,-.073)*r,q(-.223,.342)),q,r*q(.141,.258),max(2.59,h*q(.374,.947)),near);
      }
      if(kind===3){
        belt(a.at(.083*r,0,.131*r),r,h);
      }else if(near){
        pumpingHouse(a.at(-.282*r,0,.216*r,.234),q,r,0xf1ad78);
        palm(a.at(.31*r,0,.163*r,-.4),min(.335*r,9.75),q);
      }
    }else if(kind===2){
      if(near){
        for(const s of both)pumpingHouse(a.at(s*.202*r,0,-.076*r,s*.211),q,r,s>0?limestone:0xc59367);
        for(let j=0;j<3;j++)palm(a.at(.424*r,0,(j-1)*r*.189,1.05+j),min(r*.364,12)*q(.617,1.021),q);
      }else{
        stack(a,q,.331*r,max(h*.622,3.737),false);
      }
    }else{
      const wide=kind===0;
      pans(a.at(wide?0:-.241*r,0,-.021*r),q,r,wide,near);
      const n=wide?3:2;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*.331*r;
        const w=r*q(.149,.198);
        stack(a.at(x,0,(-.232+.061*abs(x/r))*r,q(-.68,.64)),q,w,min(w*1.267,max(1.43,h*.593)),near);
      }
      if(!wide&&near){
        pumpingHouse(a.at(.287*r,0,.082*r,.231),q,r,0xe89a63);
        palm(a.at(.47*r,0,-.071*r,PI),min(.31*r,8.36),q);
      }
    }
    return foot;
  }

  function arctic(m,q,r,h,near,id,i){
    if(id==="breaker"){
      if(h>=6&&i%3===1)return windbreak(m,q,r,h*.518,near,id);
      return floe(m,q,r,min(h*.585,14),near,id);
    }else if(id==="bear"){
      if(!near)return divide(m,q,r,h,false,id);
      return windbreak(m,q,r,min(h*.581,21.392),true,id);
    }
    if(near?i%6===1:id==="glacier"||i%4!==0)return divide(m,q,r,h,near,id);
    return floe(m,q,r,min(h*.686,id==="polaris"?34.156:23.519),near,id);
  }
  function region(id,sky,renderer,count,scale){
    const salt=id==="salt",white=id==="terraces",cape=id==="beacons";
    atlas.panorama([id],{
      count,sky,
      far(m,q,r,h,i){renderer(m,q,r,h,false,id,i)},
      middle(m,q,r,d,world,k){
        if(!salt&&!cape&&q()<(white?.149:.114))return false;
        const h=q(.463,1.116)*scale*k;
        const line=renderer(m,q,r,max(3.836,h),true,id,Math.round((d-7)/26));
        world.shoreline(m,line.filter((p,j)=>j%3===0),r,1);
        return true;
      },
      quay(m,q,r,biome,i,lod,world){
        let line;
        if(salt&&i%4===0&&r>12){
          line=saltern(m,q,r,q(4.899,9.151),true);
        }else if(white&&i%5===1&&r>13){
          line=spa(m,q,r,q(6.327,13.667),true);
        }else if(cape&&i%4!==2&&r>10){
          line=cairn(m,q,r,min(27,r*q(.83,1.763)),i%2===1);
        }else if(id==="polaris"&&i%4===2&&r>10){
          // Leave level pack ice on the approach to the planetarium.
          const site=world.viewpoint;
          const close=site&&Math.hypot(m.x-site.x,m.z-site.z)<r+site.distance;
          line=close?floe(m,q,r,1.187,true,"breaker"):
            floe(m,q,r,min(18.35,r*q(.708,1.612)),true,id);
        }else return false;
        world.shoreline(m,line,r,lod);
        return true;
      }
    });
  }
  region("terraces",[37,21,46,19,32,28,63,29],spa,27,17);
  region("salt",[4,12,6,21,13,15,6,9],saltern,19,9);
  region("beacons",[36,42,87,27,16,0,66,47],cairn,25,32);
  region("glacier",[67,147,94,81,31,53,98,126],arctic,31,38);
  region("bear",[53,119,124,71,106,38,86,67],arctic,29,30);
  region("breaker",[9,13,0,3,21,35,21,28],arctic,24,16);
  region("polaris",[47,52,84,119,41,77,43,11],arctic,30,37);
  atlas.ecology(["terraces","salt"],{});
})();
