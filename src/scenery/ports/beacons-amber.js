(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, mix, forms: { orb, ring } } = k;
  const { atlas, both, ashlar, rubble, turf, brick, tile, stucco, adult, face, ledge, arch, crown, flag } = k.shore;
  const { sin, cos, PI } = Math;
  const chalk = 0xfff6df, granite = 0x918679, salt = 0xe7d2ab, sand = 0xeabb76;
  const iron = 0x263345, steel = 0x566879, oak = 0x633626, pine = 0x386f46;
  const wine = 0x8e3020, red = 0xe03424, indigo = 0x163855, teal = 0x16877b;
  const brass = 0xc07d2c, gilding = 0xfabd37, candle = 0xffbf57, glass = 0x2d6876;
  const amber = 0xff8d0b, honey = 0xffcd39, resin = 0xb54b09, straw = 0xffed91;

  const wire = (m,a,b,r,c,mat=M.metal) => m.rod(a,b,r,r,c,mat,5);

  // The bedding dips towards one side of the stack. Break up the cliff
  // with a thin seam, projecting slabs and tide-darkened fallen blocks.
  function bluff(m,q,world,w,d,h,ochre=false) {
    const n=w>15?44:w>7?24:w>2.82?15:9, phase=q(0,TAU);
    const dry=ochre?0xbd7543:0x9b9589, wet=ochre?0x78442f:0x3e4b54;
    const lip=ochre?0xf5bd74:0xd9cdb2, sod=ochre?0xe5ae69:0x99a33d;
    const ribs=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+q(-.138,.138))/n;
      const r=.952+.044*sin(3*a+phase)+.032*sin(7*a)+q(-.049,.039);
      const x=cos(a)*w,z=sin(a)*d;
      // Recess the seaward lip under the stairs. The stair flights start
      // at different setbacks on the cape and the gallery esplanade.
      const cut=w>15?Math.min(z,(ochre?8.016:9.569)+1.413*Math.max(0,Math.abs(x)-(ochre?6.147:2.9))):z;
      return [x,cut,r,.106*cos(a+phase)+q(-.042,.042),q(.75,1.08)];
    });
    const row=(height,size,c,tilt,rough=1)=>ribs.map(([x,z,r,y,l])=>{
      const s=size+rough*(r-.952+q(-.017,.017));
      return [x*s,height+h*y*tilt,z*s,tint(c,l)];
    });
    const tide=row(.08,.938,wet,.096), level=row(h,.816,sod,0,0);
    const rock=[
      row(-3.9,.918,wet,0),tide,row(h*.22,.917,mix(dry,wet,.57),.47),
      row(h*.448,.893,dry,.94),row(h*.486,.863,tint(dry,.71),.94),
      row(h*.506,.915,lip,.94),row(h*.546,.918,dry,.94),
      row(h*.783,.871,dry,.76),row(h*.929,.851,lip,.26,.45)
    ];
    m.skin(rock,M.rock,false);
    m.skin([rock.at(-1),level],ochre?M.sand:turf);
    m.cap(level,[0,h,0,sod],ochre?M.sand:turf);
    world.shoreline(m,tide,Math.min(w,d),1);
    for(let i=0;i<n;i+=w>15?2:n===9?5:3) {
      const [x,,z]=tide[i], size=q(.61,1.28)*Math.min(1,d*.22);
      const top=q(.34,.918)*Math.min(h,4.45);
      const a=m.at(x*.937,0,z*.923,q(0,TAU));
      if(w>15&&z>0&&Math.abs(x)<(ochre?5.876:2.771))continue;
      a.turn([[-2.8,size,wet],[top*.34,size*.96,wet,0,0,.79],
        [top*.9,size*.83,dry,size*.19,0,.64],[top,size*.53,lip,size*.24,0,.73]],6,M.rock,false);
    }
    return m.at(0,h,0);
  }

  function fence(m,length,n,wood=false) {
    const c=wood?oak:iron;
    for(let i=0;i<=n;i++)m.box(length*(i/n-.5),.543,0,.102,1.11,.107,c,wood?M.wood:M.metal);
    for(const y of [.5,1.056])m.box(0,y,0,length+.18,.092,.093,wood?salt:steel,wood?M.wood:M.metal);
  }

  function lanternPost(m,h) {
    m.turn([[-.17,.31,iron],[.298,.313,steel],[.61,.14,iron],[h,.078,iron],
      [h+.18,.328,brass]],7,M.metal);
    m.turn([[h+.18,.27,amber],[h+.681,.342,straw]],6,M.light);
    m.turn([[h+.678,.41,iron],[h+.937,.12,steel],[h+1.031,.076,brass]],6,M.metal);
  }

  // Windswept stone pine. Exposed trunks bend downwind and branch
  // horizontally into several overlapping flattened crowns.
  function parasol(m,q,h) {
    m.turn([[-.81,h*.061,oak],[h*.27,h*.043,0x76513a,h*.077],
      [h*.66,h*.034,oak,h*.045],[h*.91,h*.021,oak,h*.161]],7,M.wood,false);
    for(let i=0;i<5;i++) {
      const a=2.4*i,r=q(.221,.337)*h,x=r*cos(a)+h*.175,z=r*sin(a);
      const y=h*(.692+.063*i),width=q(.179,.263)*h;
      const c=mix(pine,0x93a433,q(.047,.6));
      m.rod([.06*h,.542*h,0],[x,y,z],h*.024,h*.01,oak,M.wood,5);
      crown(m,q,x,y,z,width,h*.114,c,6);
    }
  }

  // 27. Each lighthouse has a stationary gallery, lantern mullions and
  // bonnet. Two stepped bull's-eye lenses and the shutter rotate together.
  function optics(m,world,s,i) {
    const n=i?14:18, body=i<0?wine:i?indigo:red;
    const hue=i<0?0xff932d:i?0x65efef:0xffe98a;
    const lathe=(rows,mat,faceted=false)=>m.turn(rows.map(([y,r,c])=>[y*s,r*s,c]),n,mat,!faceted);
    lathe([[-3.29,2.411,steel],[-2.876,2.79,iron],[-2.69,3.396,steel],
      [-2.496,3.534,iron],[-2.29,3.434,body]],M.metal);
    lathe([[-2.29,2.28,iron],[-1.631,2.16,body],[-1.43,2.21,brass]],M.paint);
    for(let j=0;j<n;j++) {
      const f=m.at(0,0,0,TAU*j/n);
      const p=(a,y,r)=>[s*r*sin(a),s*y,s*r*cos(a)];
      f.rod(p(0,-2.27,3.28),p(0,-1.067,3.28),.061*s,.051*s,iron,M.metal,5);
      for(const y of [-1.724,-1.104])wire(f,p(0,y,3.28),p(TAU/n,y,3.28),s*.059,y<-1.2?iron:chalk);
      wire(f,p(0,-3.499,2.079),p(0,-2.62,3.308),.115*s,steel);
      if(j%2===0) {
        wire(f,p(0,-1.528,2.062),p(0,1.541,2.062),s*.071,iron);
        wire(f,p(0,1.894,2.297),p(0,3.155,.548),s*.062,brass);
      }
    }
    lathe([[1.421,2.116,iron],[1.572,2.441,steel],[1.793,2.488,body],
      [1.961,2.273,body],[2.537,1.683,body],[3.173,.574,body],[3.33,.327,brass]],M.paint);
    m.rod([0,1.556*s,0],[0,1.414*s,0],2.103*s,2.097*s,iron,M.metal,n,true);
    lathe([[3.28,.319,steel],[3.624,.319,iron],[3.96,.144,gilding],[5.042,.047,steel]],M.metal);
    orb(m,0,4.07*s,0,.214*s,.197*s,brass,M.metal,1,7);
    const lamp=world.move(m,t=>[0,0,0,t*(.891+i*.148)+1.146*i]);
    lamp.turn([[-1.45*s,.61*s,brass],[-1.26*s,.98*s,brass],[-1.16*s,.986*s,iron],
      [1.184*s,.993*s,iron],[1.401*s,.761*s,brass]],12,M.metal);
    for(const side of both) {
      const a=lamp.at(0,0,0,side>0?0:PI), point=z=>[0,0,z*s];
      a.rod(point(.128),point(.921),.73*s,1.241*s,brass,M.metal,14);
      a.rod(point(.911),point(1.284),1.228*s,1.151*s,hue,M.light,14,true);
      // Annular prisms step forwards towards the optical axis.
      for(let j=0;j<4;j++) {
        const d=1.285+.119*j,r=(1.017-.217*j)*s;
        a.rod(point(d-.004),point(d+.123),r,r*.843,j%2?hue:chalk,M.light,12,true);
      }
      a.box(1.008*s,0,0,.171*s,2.597*s,1.451*s,body,M.paint);
      a.box(1.104*s,0,0,.048*s,2.06*s,.184*s,hue,M.light);
    }
  }

  function tower(m,world,i) {
    const s=i<0?.716:i?.815:1, h=i<0?15.418:i?19.23:26.961;
    const r=i<0?2.617:i?3.034:3.817, n=i<0?12:i?8:28;
    const trim=i<0?0xe27326:i?indigo:red, neck=h-3.1*s;
    const radius=y=>r+(2.19*s-r)*Math.min(1,y/neck);
    const walls=i<0?[chalk,trim,chalk]:i?[chalk,indigo,chalk,indigo,chalk]:[chalk,red,chalk,red,chalk,red];
    m.turn([[-.68,r+.527,granite],[.684,r+.523,granite],[.847,r+.331,salt],
      [1.121,r+.237,steel],[1.318,r+.123,salt]],n,ashlar,!i,true,PI/n);
    for(let j=0;j<walls.length;j++) {
      const a=1.295+(neck-1.295)*j/walls.length;
      const b=1.295+(neck-1.295)*(j+1)/walls.length;
      const c=walls[j];
      m.turn([[a,radius(a),tint(c,.871)],[b,radius(b),c]],n,ashlar,!i,false,PI/n);
      if(j>0)m.turn([[a-.09,radius(a)+.045,tint(c,.69)],[a+.09,radius(a)+.034,c]],n,
        stucco,!i,false,PI/n);
    }
    // Apertures have a deeper lintel to meet the taper of the wall.
    const floors=i?3:5;
    for(let j=0;j<floors;j++)for(let f=0;f<4;f++) {
      const a=m.at(0,0,0,f*PI/2+(j%2&&i===0?PI/7:0));
      const y=(neck-1.42)*(j+.59)/floors+1.53;
      const d=radius(y-.884)*cos(PI/n)+.042;
      const width=i?.856:1.04;
      ledge(a,0,y,d-.337,width+.388,1.966,.377,salt,ashlar);
      face(a,0,y,d+.056,width,1.554,iron);
      face(a,0,y,d+.072,width-.124,1.42,(f+j)%3?candle:glass,(f+j)%3?M.light:51);
      face(a,0,y,d+.086,.081,1.475,indigo);
      face(a,0,y+.217,d+.099,width,.076,indigo);
      ledge(a,0,y-.954,d-.116,width+.58,.18,.362,steel);
    }
    const door=m.at(0,0,0,i===0?PI*.254:-.252*i);
    door.box(0,1.395,r-.026,1.845,2.787,1.139,granite,ashlar);
    door.box(0,2.833,r-.01,2.186,.242,1.416,salt,ashlar);
    arch(door,0,.19,r+.547,1.211,2.462,salt,indigo,.138,.143,8);
    door.box(0,.039,r+.752,1.839,.314,.683,granite,ashlar);
    for(const y of [.65,1.627])face(door,0,y,r+.584,.797,.716,teal,M.wood);
    optics(m.at(0,h,0),world,s,i);
  }

  function keeper(m,w,stories) {
    const d=2.771,y=stories*3.23+.618, rise=2.582;
    m.box(0,.382,0,w,1.204,d*2,granite,rubble);
    m.box(0,y*.5+.416,0,w-.136,y-.824,d*2-.156,chalk,stucco);
    m.box(0,y-.19,0,w+.226,.357,2*d+.236,salt,ashlar);
    for(const s of both) {
      const a=m.at(0,0,0,s>0?0:PI);
      const z=d-.067;
      a.quad([-w/2-.397,y,d+.442],[w/2+.397,y,d+.442],[w/2+.397,y+rise,0],[-w/2-.397,y+rise,0],red,tile);
      a.box(0,y-.053,d+.388,w+.917,.197,.224,wine,M.wood);
      for(let j=0;j<stories;j++) {
        for(const i of [-1,0,1]) {
          const x=w*.326*i,h=2.254+j*3.212;
          if(!i&&!j) {
            ledge(a,0,1.438,z,1.741,2.867,.14,indigo,M.wood);
            face(a,0,1.437,z+.153,1.346,2.656,teal,M.wood);
            face(a,0,2.221,z+.18,.913,.64,candle,M.light);
            ledge(a,0,2.992,z,2.24,.192,.513,salt);
            continue;
          }
          ledge(a,x,h,z,1.431,1.923,.136,indigo);
          face(a,x,h,z+.147,1.186,1.679,i?candle:glass,i?M.light:51);
          face(a,x,h,z+.163,.092,1.68,chalk);
          face(a,x,h+.19,z+.181,1.208,.103,chalk);
          for(const j of both)ledge(a,x+j*.941,h,z,.424,1.818,.103,teal,M.wood);
          ledge(a,x,h-.927,z,1.591,.145,.284,salt,ashlar);
        }
      }
      const b=a.at(0,0,0,PI/2);
      b.tri([-d,y-.064,w/2-.068],[d,y-.064,w/2-.068],[0,y+rise,w/2-.068],chalk,stucco);
      b.rod([0,y+.777,w/2-.098],[0,y+.777,w/2+.064],.512,.467,indigo,M.metal,12,true);
      for(const j of both) {
        wire(b,[j*(d+.45),y,w/2+.32],[0,y+rise,w/2+.32],.143,wine,M.wood);
        for(let l=0;l<stories;l++) {
          const u=2.338+3.19*l;
          ledge(b,j*1.14,u,w/2-.076,1.465,1.893,.123,steel);
          face(b,j*1.14,u,w/2+.083,1.121,1.611,candle,M.light);
          face(b,j*1.14,u,w/2+.094,.09,1.611,indigo);
        }
      }
      // Blue and white ceramic frieze.
      const count=Math.floor(w/.428);
      for(let j=0;j<count;j++) {
        const x=w*((j+.5)/count-.5);
        face(a,x,y-.559,z,w/count,.39,j%2?teal:indigo);
        a.quad([x-.157,y-.56,z+.017],[x,y-.714,z+.017],[x+.157,y-.56,z+.017],
          [x,y-.409,z+.017],chalk,M.glass);
      }
    }
    wire(m,[-w/2-.447,y+rise,0],[w/2+.447,y+rise,0],.168,red,tile);
    m.box(-w*.283,y+1.816,.758,1.08,3.334,.97,wine,brick);
    m.box(-w*.283,y+3.469,.758,1.238,.268,1.161,salt);
  }

  function landing(m,y,world) {
    // Unequal stringers sit on the sloping rock. Each tread meets the
    // next riser, with a working landing ladder below the tidal range.
    const n=19, stair=8.09, depth=4.26, base=1.069;
    const run=stair/n,rise=(y-base)/n;
    for(let i=0;i<n;i++)m.box(0,y-(i+.55)*rise,stair*(i+.5)/n,
      3.14,rise+.047,run+.041,salt,ashlar);
    for(const s of both) {
      for(let j=0;j<=4;j++) {
        const height=y-j*.25*(y-base);
        m.box(s*1.443,height+.457,j*stair*.25,.126,1.237,.127,iron,M.metal);
        if(j<4)m.box(s*1.399,height*.5-1.11,j*stair*.25,.286,height+1.828,.306,oak,M.wood);
      }
      wire(m,[s*1.443,y+1.032,0],[s*1.443,base+1.032,stair],.078,steel);
      wire(m,[s*1.401,y-.323,-.308],[s*1.401,base-.456,stair],.194,granite,ashlar);
      for(const z of [0,depth-.272]) {
        const a=m.at(s*2.174,0,stair+z);
        a.turn([[-3,.253,iron],[.38,.211,oak],[1.449,.23,oak],[1.512,.229,red]],7,M.wood);
        world.circle(a,.229);
      }
    }
    for(let i=0;i<14;i++)m.box(0,base-.137,stair+(i+.5)*depth/14,4.633,.271,depth/14-.012,
      i%3?0xad7844:0xcb975c,M.wood);
    m.ladder(.281,stair+depth+.067,-2.62,base,brass);
    ring(m,-1.301,.852,stair+depth+.196,.442,.105,red,M.paint,0,TAU,13);
    adult(m.at(1.079,base,stair+2.993,.682),1.823,candle);
  }

  function cape(m,q,world) {
    const h=4.42, a=bluff(m,q,world,19.65,14.4,h);
    tower(a.at(0,0,-4.793),world,0);
    tower(a.at(-12.071,0,.532),world,-1);
    tower(a.at(12.144,0,-.669),world,1);
    keeper(a.at(-1.41,0,3.682),12.492,2);
    a.box(0,.026,8.059,19.692,.137,2.911,0xc0ad8e,ashlar);
    for(const s of both) {
      const strip=a.at(s*6.168,0,9.33);
      fence(strip.at(0,.086,0),8.839,8);
      lanternPost(strip.at(-s*4.387,.089,0),2.185);
      lanternPost(strip.at(s*4.318,.09,0),2.185);
      for(let j=0;j<2;j++) {
        const f=a.at(s*(7.812-j*2.109),0,-5.844+j*1.367);
        parasol(f,q,q(4.227,7.263));
      }
    }
    landing(m.at(0,0,9.003),h+.077,world);
    for(const [x,z,r,h] of [[-13.609,8.278,3.531,4.716],[14.635,7.783,3.293,3.341],
      [-9.267,12.475,2.772,1.862],[7.812,13.553,3.321,2.676]])bluff(m.at(x,0,z),q,world,r,r*.75,h);
    // Two maritime signal flags with chequered fields.
    const pole=a.at(6.217,0,3.061);
    wire(pole,[0,0,0],[0,12.38,0],.082,steel);
    for(let j=0;j<2;j++) {
      const tip=(i,row)=>[.273*i,12.086-row*.812-2.067*j-.123*i/10+.079*sin(i*.735),
        sin(i*.786+row*.324)*i*.032];
      for(let i=0;i<10;i++)for(let row=0;row<2;row++) {
        const bright=(i<5)===(row===0);
        pole.quad(tip(i,row+1),tip(i+1,row+1),tip(i+1,row),tip(i,row),
          j?(bright?indigo:gilding):(bright?chalk:red),M.flag);
      }
    }
    adult(a.at(4.667,.092,8.244,-.915),1.784,teal,iron,1);
    adult(a.at(-3.472,.092,8.55,.76),1.68,wine,iron,-1);
  }

  // Follow the parabolic tongue as it leaves the lip. Each ribbon
  // spreads on impact, breaking into a lower fan and a crown of spray.
  function cascade(m,q,h,width,reach) {
    const n=11;
    const falls=Array.from({length:13},(_,i)=>{
      const speed=q(.897,1.046),phase=q(0,TAU),u=(i-6)/12;
      const k=u+q(-.022,.022);
      return Array.from({length:n+1},(_,j)=>{
        const t=j/n,wobble=sin(t*12+phase)*t;
        const c=i%3?0x6bbbd6:0xb8ecee;
        return [k*width*(1+.418*t*t)+.079*wobble,h-(h+.41)*t*t,
          reach*t*speed+.084*wobble,tint(c,.871+.24*t)];
      });
    });
    const start=i=>[1.182*falls[i][0][0],h-.034,-2.337];
    for(let i=0;i<12;i++) {
      const a=falls[i],b=falls[i+1];
      for(let j=0;j<n;j++)m.quad(a[j],a[j+1],b[j+1],b[j],null,M.falls);
      m.quad(a[0],b[0],start(i+1),start(i),0x6db8c1,M.falls);
      if(i%3===1)for(let j=2;j<n;j++)
        m.rod(a[j],a[j+1],.036+.006*j,.042+.006*j,0xb7e6f4,M.falls,4);
      for(let j=0;j<5;j++) {
        const x=a[n][0]+q(-.367,.363),z=a[n][2]+q(-.38,.68);
        const tip=[x+q(-.663,.691),q(.261,1.31),z+q(.04,.79)];
        m.tri([x-.31,-.46,z],[x+.337,-.32,z+.133],tip,0xc0e8ee,M.falls);
        m.tri([x+.326,-.32,z+.133],[x,.073,z+.49],tip,chalk,M.falls);
      }
    }
    for(let i=0;i<3;i++) {
      const x=(i-1)*width*.479;
      m.at(x,0,reach+.243).turn([[-.614,width*.32,0x538f97],[.173,width*.421,0xabdfec],
        [q(.196,.42),width*.277,0xcfebe4]],9,M.falls);
    }
  }

  function scrub(m,q,r) {
    const c=q()>.41?0x978e75:0x6c736b;
    m.turn([[-.461*r,r*.742,c],[.33*r,r*.786,c,0,0,.721],
      [.618*r,r*.449,tint(c,1.417),r*.162,.087,.643]],6,M.rock,false);
    for(let i=0;i<12;i++) {
      const a=2.4*i,x=r*cos(a)*.847,z=r*sin(a)*.717;
      const end=[x*1.36+r*.173,r*q(.294,.924),z*1.467];
      const col=i%3?0x779134:0xc2b34a;
      m.tri([x-.14,-.098,z+.057],[x+.141,-.063,z-.154],end,col,M.leaf);
    }
  }

  function spring(m,q,world,r,h,w) {
    const a=bluff(m,q,world,r,r*.872,h);
    const reach=2.27+r*.224;
    cascade(m.at(0,0,r*.69),q,h+.079,w,reach);
    for(let i=0;i<6;i++) {
      const t=PI*((i<3?.014:.756)+.112*(i%3));
      scrub(a.at(r*.743*cos(t),0,r*.649*sin(t)),q,q(.64,1.071));
    }
    for(const s of both) {
      const x=s*(w*.55+r*.19);
      const z=r*.392;
      const b=bluff(m.at(x,0,z),q,world,r*.291,r*.33,h*q(.58,.942));
      crown(b,q,0,.396,0,1.13,.683,pine,6);
    }
    return a;
  }

  function glide(m,world,r,h,phase) {
    const a=world.move(m,t=>{
      const u=t*.651+phase;
      return [r*cos(u),h+.674*sin(u*2),r*sin(u),-u,0,.246+.17*cos(u)];
    });
    orb(a,0,0,0,.148,.176,chalk,M.paint,2.796,6);
    a.rod([0,.076,.276],[0,.117,.679],.146,.017,gilding,M.paint,6);
    for(const s of both) {
      a.quad([0,.036,.311],[0,.046,-.31],[s*.793,.327,-.216],[s*.723,.339,.128],chalk,M.paint);
      a.quad([s*.723,.339,.128],[s*.793,.327,-.216],[s*1.201,.142,-.328],[s*1.291,.164,-.142],chalk,M.paint);
      a.tri([s*1.291,.164,-.142],[s*1.201,.142,-.328],[s*1.624,.028,-.592],iron);
      a.tri([0,.061,-.137],[s*.263,.143,-.761],[0,.056,-.641],salt);
    }
  }

  // Extruded elliptical vault, with open ends bearing on the springers.
  // Read the voussoirs from both approaches and shade the soffit.
  function vault(m,w,h,band,depth,n,a,b=a,mat=ashlar) {
    const p=(j,r,s)=>{
      const u=PI*j/n;
      return [(w+r)*cos(u),(h+r)*sin(u),s*depth*.5];
    };
    for(let i=0;i<n;i++) {
      const col=i%2?a:b;
      const A=p(i,0,1),B=p(i,band,1),C=p(i+1,band,1),D=p(i+1,0,1);
      const E=p(i,0,-1),F=p(i,band,-1),G=p(i+1,band,-1),H=p(i+1,0,-1);
      m.quad(A,B,C,D,col,mat);
      m.quad(E,H,G,F,col,mat);
      m.quad(A,D,H,E,tint(col,.65),mat);
      m.quad(B,F,G,C,tint(col,1.067),mat);
    }
  }

  function skerries(m,q,i,world) {
    if(i===0) {
      // The end of a stone aqueduct, broken above the outfall.
      const a=spring(m.at(-2.741,0,-1.839,-.2),q,world,9.792,8.739,3.98);
      for(const s of both) {
        vault(a.at(3.017*s,2.638,-.776),2.437,2.71,.676,2.311,13,salt,granite);
        parasol(a.at(s*5.033,0,2.001),q,s>0?5.624:3.781);
      }
      for(const x of [-6.027,0,6.027])a.box(x,1.327,-.776,1.342,2.687,2.419,granite,rubble);
      a.box(0,6.034,-.776,13.376,.688,2.59,salt,ashlar);
      for(const s of both)a.box(0,6.577,-.776+s*1.151,13.365,.708,.362,granite,rubble);
      bluff(m.at(8.676,0,3.335),q,world,4.478,3.71,4.26);
      glide(m.at(0,0,2.228),world,9.849,16.479,.1);
    }else if(i===1) {
      const a=bluff(m.at(4.484,0,-3.479,-.403),q,world,8.334,6.627,4.159);
      keeper(a,9.338,1);
      lanternPost(a.at(3.744,0,3.305),1.762);
      const b=spring(m.at(-6.692,0,1.127,.29),q,world,6.131,11.284,2.613);
      parasol(b.at(-1.733,0,-.461),q,5.118);
      bluff(m.at(2.893,0,5.183),q,world,3.688,3.421,2.03);
    }else if(i===2) {
      const a=spring(m.at(2.193,0,-3.114,-.482),q,world,8.763,5.84,4.901);
      flag(a,11.978,3.961,[gilding,indigo]);
      for(const s of both) {
        wire(a,[0,8.078,0],[s*4.336,0,2.818],.051,steel);
        wire(a,[0,8.078,0],[s*4.336,0,-2.818],.051,steel);
        wire(a,[0,7.823,0],[s*3.732,7.823,0],.118,chalk);
        const x=s*2.886;
        wire(a,[x,7.823,0],[x,4.73,0],.047,steel);
        for(let l=0;l<(s>0?2:1);l++)orb(a,x,5.663+l*1.281,0,.532,.567,s>0?red:teal,M.light,1,7);
      }
      for(const [x,z,r,h] of [[-8.855,1.33,4.738,9.2],[-7.31,7.542,2.991,3.221],[7.267,5.793,4.148,8.251]]) {
        const f=bluff(m.at(x,0,z),q,world,r,r*.788,h);
        parasol(f,q,q(3.573,6.713));
      }
    }else if(i===3) {
      const h=10.707;
      for(const s of both) {
        const a=spring(m.at(8.509*s,0,-2.02,.216*s),q,world,5.802,h,s>0?2.36:3.68);
        parasol(a.at(1.412*s,0,-.379),q,s>0?6.281:4.472);
        lanternPost(a.at(-2.232*s,0,1.854),1.54);
      }
      const y=x=>h+.183-1.621*(1-(x/5.817)**2);
      for(let j=0;j<20;j++) {
        const x=11.634*(j/20-.5),u=x+.5817;
        m.box((x+u)/2,y((x+u)/2)-.112,-2.02,.56,.235,1.936,0xb78050,M.wood);
        for(const z of [-2.919,-1.121]) {
          wire(m,[x,y(x)+1.04,z],[u,y(u)+1.04,z],.081,oak,M.wood);
          wire(m,[x,y(x)-.19,z],[u,y(u)-.19,z],.12,steel);
          if(!(j%2))wire(m,[x,y(x)-.232,z],[x,y(x)+1.04,z],.064,oak,M.wood);
        }
      }
      adult(m.at(0,y(0),-2.02,-.6),1.693,candle);
      glide(m.at(0,0,7.21),world,5.583,12.41,1.22);
    }else{
      const a=spring(m.at(-3.346,0,-3.772,.483),q,world,8.479,10.324,4.41);
      for(let j=0;j<3;j++)parasol(a.at(j*3.401-3.328,0,-1.47+j*.263),q,7.55-j*1.674);
      const b=bluff(m.at(4.829,0,4.681,-.223),q,world,6.812,6.419,4.064);
      b.box(0,.15,0,7.274,.339,6.181,oak,M.wood);
      fence(b.at(0,.312,2.95),7.143,7,true);
      for(const s of both) {
        lanternPost(b.at(s*3.438,.294,2.961),1.769);
        fence(b.at(s*3.521,.312,0,PI/2),5.961,5,true);
        adult(b.at(s*1.363,.32,1.876,-s*.31),1.65,s>0?red:chalk);
      }
      glide(m.at(0,0,8.33),world,4.551,12.35,2.747);
    }
  }

  function stripedMark(m) {
    m.turn([[0,2.657,iron],[.461,2.66,iron],[.893,2.141,salt]],16,ashlar);
    for(let i=0;i<5;i++) {
      const color=i%2?chalk:red;
      m.turn([[.873+1.198*i,2.071-i*.151,color],[2.071+1.198*i,1.92-i*.151,color]],16,M.paint,true,false);
    }
    m.turn([[6.852,1.327,iron],[7.131,2.138,iron],[7.412,2.098,indigo]],16,M.metal);
    m.turn([[7.412,1.123,amber],[8.802,1.147,straw]],10,M.light);
    for(let j=0;j<12;j++) {
      const f=m.at(0,0,0,j*PI/6);
      if(!(j%2))f.box(0,8.116,1.222,.157,1.468,.156,iron,M.metal);
      f.box(0,7.672,1.936,.106,.595,.104,iron,M.metal);
      wire(f,[0,7.97,1.936],[.968,7.97,1.677],.087,iron);
      if(j%3===0)f.box(0,3.831,1.786,.668,1.056,.197,indigo);
    }
    m.turn([[8.779,1.543,wine],[9.071,1.586,red],[9.982,.338,red],[10.629,.109,iron]],16,M.paint);
  }

  function binoculars(m) {
    m.box(0,5.788,0,4.712,1.633,1.576,brass,M.metal);
    m.rod([0,3.938,0],[0,7.291,0],.674,.694,iron,M.metal,10,true);
    for(let j=0;j<4;j++)m.rod([0,6.11+j*.266,0],[0,6.219+j*.266,0],.792,.792,brass,M.metal,10);
    for(const s of both) {
      const point=t=>[s*(2.94-1.354*t),2.153+6.317*t,2.331-4.763*t];
      const tube=(a,b,u,v,c)=>m.rod(point(a),point(b),u,v,c,M.metal,14,true);
      tube(-.031,.076,2.178,2.183,brass);
      tube(.068,.606,2.091,1.426,indigo);
      tube(.562,.667,1.606,1.565,brass);
      tube(.663,.973,1.516,1.198,iron);
      tube(.911,1.02,1.341,1.363,gilding);
      tube(1.015,1.116,1.143,1.162,iron);
      m.rod(point(.128),point(-.04),2.15,2.152,brass,M.metal,16,true);
      m.rod(point(-.034),point(-.09),1.833,1.632,0x236088,M.glass,16,true);
      m.rod(point(-.091),point(-.142),1.501,1.317,0x54abcc,M.glass,16,true);
      m.rod(point(-.141),point(-.167),1.146,.96,teal,M.glass,14,true);
    }
  }

  atlas.add("beacons", {
    main:cape,shore:skerries,barrier:stripedMark,emblem:binoculars,view:{distance:72,x:6.6}
  });

  // 28. Stagger the facets in each course. Pale inclusions sit in the
  // upper facets, with warmer honey and dark garnet near the lower cut.
  // The collet, chain and stone all hang from the same pin.
  function pendant(m,s,full=false) {
    const n=full?15:9;
    const profile=[
      [-4.33,.047,resin],[-4.203,.292,amber],[-3.822,.69,honey],
      [-3.229,1,amber],[-2.63,.982,amber],[-2.04,.678,honey],[-1.147,.214,amber]
    ];
    const point=(j,i)=>{
      const [y,r,c]=profile[j], a=(i+.477*(j%2))*TAU/n;
      return [cos(a)*r*s,y*s,sin(a)*r*s,c];
    };
    for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++) {
      const a=point(j,i),b=point(j+1,i),c=point(j+1,i+1),d=point(j,i+1);
      const shade=(i*17+3*j)%7,ref=(i*i+2*j)%9;
      const col=[resin,0xec6b06,0xbf4a03,0xd77401,0xf5980c,0xe88903,0xae4302][shade];
      const glow=[0xfe9500,0xffb019,0xd55909,straw,amber,0xf58307,0xffa915,0xffc636,amber][ref];
      // Body colour transmitted by resin, alternating with reflective
      // cuts at the girdle. A glass-only surface would mirror the sky.
      const finish=j!==5&&j!==0&&shade===1?M.glass:M.light;
      const seam=mix(col,resin,j<2?.53:.23);
      const amberFace=(u,v,w,c0,c1,c2,mat)=>m.tri(
        [u[0],u[1],u[2],c0],[v[0],v[1],v[2],c1],[w[0],w[1],w[2],c2],null,mat);
      if(j%2) {
        amberFace(a,b,d,col,mix(col,honey,.616),seam,finish);
        amberFace(b,c,d,glow,mix(glow,straw,.294),seam,M.light);
      }else{
        amberFace(a,b,c,glow,seam,mix(glow,straw,.373),M.light);
        amberFace(a,c,d,seam,mix(col,amber,.472),col,finish);
      }
    }
    const turn=(rows,mat)=>m.turn(rows.map(([y,r,c])=>[s*y,s*r,c]),n,mat);
    turn([[-1.63,.489,brass],[-1.498,.441,gilding],[-1.194,.326,brass],
      [-1.12,.364,gilding],[-1.02,.246,iron],[-.923,.163,gilding]],M.metal);
    wire(m,[0,.09*s,0],[0,-.967*s,0],.073*s,brass);
    if(!full)return;
    for(let i=0;i<3;i++)ring(m.at(0,0,0,i*PI/2),0,-s*(.164+i*.315),0,s*.164,s*.037,
      gilding,M.metal,0,TAU,9);
    for(let i=0;i<5;i++) {
      const a=m.at(0,0,0,i*TAU/5);
      const p=(u,v,w)=>[s*u,s*v,s*w];
      for(const d of both) {
        wire(a,p(0,-1.266,.326),p(.123*d,-1.526,.473),.037*s,gilding);
        wire(a,p(.123*d,-1.526,.473),p(0,-1.91,.713),.036*s,brass);
      }
      orb(a,0,-1.507*s,.491*s,.072*s,.122*s,teal,M.glass,.481,6);
      orb(a,0,-1.901*s,.699*s,.047*s,.084*s,gilding,M.metal,1,5);
    }
    turn([[-4.436,.053,brass],[-4.339,.152,gilding],[-4.265,.184,brass]],M.metal);
  }

  function hang(m,world,s,phase,full=false) {
    const speed=full?.854:1.393+.086*phase, sway=full?.103:.172;
    const a=world.move(m,t=>[0,0,0,t*.213+phase,.041*cos(t*speed*.831+phase),sway*sin(t*speed+phase)]);
    pendant(a,s,full);
  }

  function finial(m,h) {
    m.turn([[-.21*h,.181*h,iron],[.093*h,.173*h,teal],[.141*h,.128*h,teal],
      [.286*h,.082*h,indigo],[.341*h,.146*h,brass],[.52*h,.108*h,teal],
      [.78*h,.028*h,indigo],[h,.012*h,gilding]],8,M.metal,false);
    orb(m,0,.812*h,0,.058*h,.054*h,gilding,M.metal,1,7);
  }

  function lancet(m,w,h,near) {
    const depth=.111;
    face(m,0,h*.5,.014,w,h,iron);
    const ww=w*.787;
    face(m,0,h*.441,.026,ww,.822*h,glass,51);
    for(const s of both) {
      ledge(m,s*w*.511,.5*h,0,.153,h+.094,depth,salt,ashlar);
      m.tri([0,h+.28*w,.027],[0,h*.779,.027],[s*w*.393,h*.779,.027],teal,M.glass);
      if(near) {
        wire(m,[s*w*.556,h,.109],[0,h+.326*w,.109],.107,salt,ashlar);
        face(m,.191*w*s,h*.439,.042,.058,.809*h,brass);
      }
    }
    face(m,0,h*.625,.055,ww,.12,salt);
    face(m,0,h*.264,.053,ww,.077,iron);
    ledge(m,0,-.043,.038,w+.421,.173,.224,salt,ashlar);
  }

  // Brick merchant halls flank the open span. The stepped gables stand
  // proud of the tiled roofs. Every step has a coping protecting its brick.
  function hall(m,s) {
    const w=7.686,d=11.371,h=s>0?16.151:14.97;
    const wall=s>0?0xc5592e:0xa84825;
    m.box(0,1.81,0,w,4.7,d,granite,rubble);
    m.box(0,(h+3.983)*.5,0,w,h-3.983,d,wall,brick);
    for(const y of [4.261,8.231,12.436,h-.129]) {
      m.box(0,y,0,w+.407,.297,d+.441,salt,ashlar);
      m.box(0,y-.229,0,w+.293,.141,d+.339,wine,brick);
    }
    for(const side of both) {
      const f=m.at(0,0,side*(d/2+.011),side<0?PI:0);
      arch(f,0,.139,.029,2.911,3.874,salt,indigo,.326,.274,12);
      for(const t of both) {
        ledge(f,t*.662,1.414,.036,1.282,2.656,.069,oak,M.wood);
        for(const y of [.793,1.921])ledge(f,t*.652,y,.113,.963,.826,.073,0x85482a,M.wood);
        ledge(f,t*3.481,h*.496,0,.71,h+.13,.492,tint(wall,1.12),brick);
        for(let l=0;l<12;l++)ledge(f,t*3.44,l*1.311+.348,.489,.832,.419,.068,salt,ashlar);
      }
      for(let j=-1;j<=1;j++)for(let l=0;l<3;l++) {
        const a=f.at(j*1.882,4.967+l*3.86,0);
        lancet(a,1.141,l===2?1.796:2.182,true);
      }
      for(let j=-3;j<=3;j++) {
        const rise=8.064-Math.abs(j)*1.927,x=j*1.101;
        f.box(x,h+rise*.5,.043,1.113,rise,.584,wall,brick);
        f.box(x,h+rise+.125,.045,1.287,.278,.822,salt,ashlar);
        ledge(f,x,h+rise*.471,.33,.544,rise*.813,.073,0x7d311e,brick);
        face(f,x,h+rise*.52,.419,.336,rise*.607,indigo,M.glass);
        if(Math.abs(j)%2===0)finial(f.at(x,h+rise+.281,.047),j===0?2.731:1.652);
      }
      ring(f,0,h+3.153,.609,1.039,.176,salt,M.paint,0,TAU,16);
      f.rod([0,h+3.153,.381],[0,h+3.153,.694],1.049,.896,teal,M.metal,16,true);
      orb(f,0,h+3.153,.727,.637,.681,amber,M.light,.57,9);
      const a=m.at(side*(w*.5+.009),0,0,side*PI/2);
      for(let j=-2;j<=2;j++) {
        for(let l=0;l<3;l++)lancet(a.at(j*2.206,4.954+l*3.871,0),1.024,l===2?1.791:2.154,false);
        if(j%2===0)arch(a,j*2.206,.612,.032,1.649,3.003,salt,glass,.165,.172,7);
      }
      const e=w*.5+.16;
      a.quad([-d*.5,h,e-w*.5],[d*.5,h,e-w*.5],[d*.5,h+7.257,-w*.5],
        [-d*.5,h+7.257,-w*.5],wine,tile);
      for(const z of [-2.641,2.641]) {
        a.box(z,h+1.273,-.664,1.361,1.866,1.406,wall,brick);
        a.box(z,h+2.239,-.661,1.712,.284,1.624,teal,M.metal);
        face(a,z,h+1.438,.069,.962,1.186,indigo,M.glass);
        a.tri([z-.87,h+2.371,.156],[z+.87,h+2.371,.156],[z,h+3.164,.156],teal,M.metal);
      }
    }
    wire(m,[0,h+7.238,-d/2],[0,h+7.238,d/2],.176,wine,tile);
  }

  // Wind-polished lumps with a darker, opaque crust below the cut.
  function nodule(m,r,h) {
    const phase=h*4.3+r*5.7;
    const rim=(j,y,f,c)=>Array.from({length:7},(_,i)=>{
      const a=i*TAU/7+j*.146,d=r*f*(1+.19*sin(7.84*i+phase));
      const v=h*(y+.107*cos(.733*i+phase));
      return [cos(a)*d+.114*r*j*sin(phase),v,.829*d*sin(a),tint(c,.84+.271*cos(i*2.7+j))];
    });
    const edge=rim(1,.223,1,0x972d07);
    m.skin([rim(0,-.478,.92,0x793b20),edge],M.rock,false);
    const peak=rim(3,1,.467,0xe98b0a);
    m.skin([edge,rim(2,.673,.869,0xb95e0b),peak],M.light,false);
    m.cap(peak,[.318*r*sin(phase),h+.037,0,straw],M.glass);
  }

  function amberGallery(m,q,world) {
    const h=3.271;
    const a=bluff(m,q,world,19.561,13.757,h-.595,true);
    const deck=m.at(0,h,0);
    // Foundation piers extend through the sloping bank. Deep returns
    // are visible from around the bend and from the reverse approach.
    for(const s of both) {
      const quay=deck.at(s*11.756,0,0);
      quay.box(0,-2.631,0,10.09,5.016,15.097,0x89776a,rubble);
      quay.box(0,-.17,0,10.392,.352,15.389,0xcfa777,ashlar);
      for(const d of both) {
        const f=quay.at(0,0,d*7.58,d<0?PI:0);
        for(let i=-1;i<=1;i++) {
          f.box(3.43*i,-1.69,0,.652,3.027,.387,salt,ashlar);
          f.box(3.43*i,-1.182,.243,.338,.42,.162,iron,M.metal);
          ring(f,3.43*i,-1.546,.418,.294,.063,iron,M.metal,0,TAU,8);
        }
      }
      hall(deck.at(s*12.361,0,-.93),s);
    }
    a.box(0,-1.982,0,15.148,4.027,16.086,granite,rubble);
    a.box(0,.248,0,16.847,.71,16.317,salt,ashlar);
    const spring=11.721,wide=6.874,rise=10.724;
    const archway=deck.at(0,spring,0);
    vault(archway,wide,rise,1.799,5.819,33,0xbd5a27,0xd9903e,brick);
    vault(archway,wide-.171,rise-.17,.396,6.331,35,salt,0xf7dfaf);
    vault(archway,wide+.514,rise+.524,.542,6.149,33,0xea7410,0xfb960e,M.light);
    vault(archway,wide+1.451,rise+1.467,.56,6.552,35,teal,0x348e7c,M.metal);
    const foot=wide+.861;
    for(const s of both) {
      const p=deck.at(s*foot,0,0);
      p.box(0,spring*.5,0,1.743,spring,5.864,0xbe562a,brick);
      p.box(-s*.793,spring*.5,0,.371,spring,6.363,salt,ashlar);
      for(const d of both) {
        const f=p.at(0,0,3.076*d,d<0?PI:0);
        f.turn([[.36,.63,granite],[1.281,.631,brass],[1.556,.481,honey],
          [spring-1.024,.413,amber],[spring-.911,.47,brass],[spring-.547,.61,gilding]],9,M.glass,false);
        for(let j=0;j<4;j++) {
          const y=2.163+j*2.293;
          f.turn([[y,.489,brass],[y+.168,.527,gilding],[y+.313,.512,brass]],9,M.metal);
        }
      }
      for(const y of [.336,1.024,spring-.379])p.box(0,y,0,2.284,.746,7.452,salt,ashlar);
      p.box(0,spring-.149,0,2.531,.319,7.694,teal,M.metal);

      // Copper cusps and amber cabochons are fixed to the archivolt,
      // leaving a wide opening for the moving chain and stone.
      const f=archway.at(0,0,3.081*s,s<0?PI:0);
      for(let j=1;j<=19;j++) {
        const u=PI*j/20,x=(wide+.805)*cos(u),y=(rise+.796)*sin(u);
        const outer=[x+.691*cos(u),y+.691*sin(u),.086];
        const inner=[x-.679*cos(u),y-.679*sin(u),.094];
        for(const t of both) {
          const elbow=[x+.334*t*sin(u),y-.334*t*cos(u),.251];
          wire(f,inner,elbow,.072,brass);
          wire(f,elbow,outer,.079,salt);
        }
        orb(f,x,y,.223,.181,.207,j%2?teal:honey,M.glass,.816,6);
      }
    }
    // A cross-ribbed inner barrel above the chain's pivot.
    for(const z of [-2.526,0,2.526])vault(archway.at(0,0,z),wide-.292,rise-.309,.179,.35,22,brass,gilding,M.metal);
    const peak=deck.at(0,spring+rise+1.789,0);
    peak.box(0,-.481,0,2.862,1.181,6.362,salt,ashlar);
    peak.box(0,.183,0,3.091,.398,6.54,teal,M.metal);
    finial(peak.at(0,.355,0),6.744);
    for(const s of both) {
      const f=peak.at(0,0,s*3.366,s<0?PI:0);
      f.rod([0,-.916,-.38],[0,-.916,.323],1.263,1.167,brass,M.metal,16,true);
      orb(f,0,-.916,.309,.931,.923,amber,M.light,.45,10);
      finial(peak.at(0,.334,s*2.492),3.49);
    }
    hang(deck.at(0,spring+rise-.264,0),world,3.306,0,true);

    // Low promenade over the foreshore, with a central flight to the water.
    for(let i=0;i<12;i++) {
      const height=h-.194*(i+1);
      m.box(0,height*.5-.483,8.231+.443*i,9.663,height+.966,.456,
        i%2?0xa4764b:0xc68953,ashlar);
    }
    for(const s of both) {
      const p=deck.at(s*9.944,0,7.271);
      fence(p,9.389,8);
      lanternPost(p.at(-s*4.837,0,0),2.784);
      lanternPost(p.at(s*4.883,0,0),2.784);
      wire(deck,[s*4.707,1.043,8.023],[s*4.707,-1.289,13.392],.098,brass);
      for(let i=0;i<=4;i++)deck.box(s*4.707,.497-i*.583,8.04+i*1.336,.167,1.211,.177,iron,M.metal);
      const rock=bluff(m.at(s*10.023,0,11.599),q,world,4.657,3.698,1.991,true);
      for(let i=0;i<6;i++) {
        const x=i*.999-2.461,z=1.521*sin(i*1.714);
        nodule(rock.at(x,.025,z),q(.421,.787),q(.488,1.424));
      }
      const lantern=deck.at(3.383*s,0,4.297);
      lantern.turn([[-.141,.963,iron],[.273,1.1,salt],[.577,.744,teal],[.728,.922,brass]],11,M.metal);
      for(let i=0;i<3;i++)crown(lantern,q,.466*cos(i*2.1),1.277,.466*sin(i*2.1),.681,1.011,pine,6);
    }
    for(const [x,z,c] of [[-2.469,6.177,teal],[-1.363,6.883,wine],[8.628,5.862,red],[11.3,5.617,chalk]])
      adult(deck.at(x,0,z,x*.41),1.731,c,iron,1);
  }

  function amberBay(m,world,s,phase,moving,variant) {
    const rise=variant===1?3.11:variant===2?6.381:4.617;
    const h=variant===1?5.819:4.533;
    const r=3.501, center=m.at(0,h*s,0);
    const col=[wine,teal,0xca6837,granite,indigo][variant];
    const material=variant===1||variant===4?M.metal:variant===3?rubble:brick;
    vault(center,r*s,rise*s,.929*s,2.184*s,17,col,variant===3?salt:tint(col,1.255),material);
    vault(center,(r-.079)*s,(rise-.096)*s,.275*s,2.392*s,15,0xd56b06,0xffa01e,M.light);
    vault(center,(r+.785)*s,(rise+.827)*s,.247*s,2.49*s,17,salt,sand,ashlar);
    for(const d of both) {
      const p=m.at(d*s*(r+.457),0,0);
      if(variant%2)p.turn([[0,.87*s,iron],[s*.881,.664*s,col],[s*(h-.531),.514*s,col],
        [s*h,.736*s,brass]],8,M.metal);
      else p.box(0,h*.5*s,0,1.121*s,h*s,2.137*s,col,material);
      for(const y of [.312,h-.294])p.box(0,y*s,0,1.617*s,.636*s,2.488*s,salt,ashlar);
      for(const side of both) {
        const z=side*1.086*s;
        wire(p,[0,.592*s,z],[0,(h-.396)*s,z],.146*s,brass);
        if(variant%2)p.box(0,h*s*.5,z*.51,.17*s,h*s*.86,.979*s,col,M.metal);
      }
    }
    const key=center.at(0,rise*s,0);
    if(variant!==3)finial(key.at(0,.841*s,0),s*(variant===4?3.921:2.021));
    key.box(0,.467*s,0,1.371*s,1.071*s,2.589*s,brass,M.metal);
    if(variant===0||variant===2) {
      for(const d of both) {
        const f=center.at(0,0,1.164*s*d,d<0?PI:0);
        for(let i=1;i<10;i++) {
          const a=PI*i/10,x=cos(a),y=sin(a);
          f.quad([x*(r+.542)*s-.195*s*y,y*(rise+.542)*s+.195*s*x,-.037*s],
            [x*(r+.126)*s,y*(rise+.126)*s,.083*s],
            [x*(r+.542)*s+.195*s*y,y*(rise+.542)*s-.195*s*x,-.037*s],
            [x*(r+.927)*s,y*(rise+.927)*s,.061*s],honey,M.metal);
        }
      }
    }else if(variant===1) {
      for(const d of both)for(const side of both) {
        const z=side*1.178*s;
        wire(center,[d*3.94*s,.17*s,z],[d*2.616*s,2.68*s,z],.086*s,brass);
        wire(center,[d*3.94*s,.17*s,z],[d*3.061*s,1.417*s,z],.086*s,salt);
      }
    }else if(variant===3) {
      for(const d of both)for(let j=0;j<4;j++) {
        const x=d*(3.681-j*.853)*s;
        const y=(rise+.559)*Math.sqrt(1-(x/(4.214*s))**2)*s;
        center.box(x,y+.314*s,0,.873*s,.781*s,2.107*s,granite,rubble);
      }
    }
    const pin=key.at(0,-.041*s,0);
    if(moving)hang(pin,world,1.416*s,phase);
    else pendant(pin,1.28*s);
  }

  function amberShores(m,q,i,world) {
    if(i===0) {
      const a=bluff(m.at(0,0,-1.333,.11),q,world,13.553,8.29,3.874,true);
      for(const s of both) {
        amberBay(a.at(4.542*s,0,0),world,1.05,s,s>0,i);
        fence(a.at(5.061*s,0,3.892),6.898,6);
        lanternPost(a.at(8.343*s,0,3.876),2.393);
        adult(a.at(2.42*s,0,2.151,-s*.59),1.683,s>0?red:indigo);
      }
      bluff(m.at(-2.884,0,7.611),q,world,4.217,3.811,2.551,true);
    }else if(i===1) {
      for(const s of both) {
        const a=bluff(m.at(s*5.736,0,s*4.716,.434*s),q,world,6.918,4.526,s>0?1.893:5.258,true);
        amberBay(a,world,s>0?1.156:.92,1.2*s,s<0,i);
        for(const x of [-3.261,2.631])crown(a,q,x,.539,1.879,1.341,.836,pine,6);
      }
      const a=bluff(m.at(-5.628,0,5.972),q,world,4.863,4.238,2.683,true);
      lanternPost(a,3.621);
      fence(a.at(0,0,1.835,-.323),5.202,4,true);
    }else if(i===2) {
      // High eastern portal and its smaller return wing.
      const a=bluff(m.at(3.627,0,-2.631,.114),q,world,9.186,7.101,2.293,true);
      amberBay(a,world,1.158,1.671,true,i);
      const b=bluff(m.at(-6.355,0,.733,-.849),q,world,6.604,5.378,2.926,true);
      amberBay(b,world,.789,.618,false,i);
      for(const s of both) {
        const c=bluff(m.at(6.736*s,0,7.026),q,world,4.172,3.593,1.65,true);
        for(let l=0;l<4;l++)nodule(c.at(l*1.124-1.697,.021,.568*cos(l*3.1)),1.043,[1.34,2.67,1.919,.814][l]);
      }
    }else if(i===3) {
      // Two tiers on a fissured ledge, joined by a flight of stairs.
      const a=bluff(m.at(-4.476,0,-3.817,-.291),q,world,8.591,6.528,7.012,true);
      const b=bluff(m.at(4.751,0,3.429,.269),q,world,8.617,6.361,2.011,true);
      amberBay(a,world,1.038,1.71,false,i);
      amberBay(b,world,.928,3.41,true,i);
      const stairs=m.at(.612,0,-1.321,-.62);
      for(let j=0;j<16;j++) {
        const h=7.014-j*.313;
        stairs.box(-3.541+.47*j,h*.5,0,.487,h,2.517,sand,ashlar);
      }
      for(const s of both)lanternPost(b.at(s*4.368,0,2.698),1.917);
    }else{
      const a=bluff(m.at(0,0,1.311,-.064),q,world,13.194,8.582,2.801,true);
      for(const s of both) {
        amberBay(a.at(5.167*s,0,-.799,-.278*s),world,1.012,2.749*s,s<0,i);
        const b=bluff(m.at(s*5.926,0,-6.574),q,world,4.063,4.159,5.821,true);
        parasol(b,q,7.218);
      }
      a.box(0,.249,2.782,12.284,.489,3.692,salt,ashlar);
      fence(a.at(0,.49,4.372),11.724,8);
      for(const s of both) {
        adult(a.at(s*.914,.486,3.089,-s*.73),1.734,s>0?teal:wine);
        lanternPost(a.at(s*5.798,.489,4.311),2.146);
      }
    }
  }

  function amberMark(m) {
    vault(m.at(0,3.061,0),3.37,4.572,1.918,3.416,19,0xe86a07,0xe9990d,M.light);
    vault(m.at(0,3.061,0),3.221,4.429,.411,3.682,17,gilding,resin,M.metal);
    vault(m.at(0,3.061,0),4.975,6.228,.374,3.693,19,resin,amber,M.metal);
    for(const s of both) {
      const x=s*4.281;
      m.box(x,1.541,0,2.019,3.082,3.419,0xe86a07,M.light);
      for(const y of [.393,2.762])m.box(x,y,0,2.532,.628,3.816,resin,M.metal);
      for(const d of both)orb(m,x,1.529,d*1.713,.584,.718,honey,M.glass,.632,7);
      orb(m,0,8.307,1.696*s,.873,1.054,amber,M.glass,.747,9);
    }
    m.box(0,8.294,0,1.856,2.215,3.621,resin,M.metal);
  }

  function sunGate(m) {
    vault(m.at(0,4.193,0),4.079,4.319,1.122,1.721,19,teal,indigo,M.metal);
    vault(m.at(0,4.193,0),3.968,4.213,.298,1.927,17,brass,gilding,M.metal);
    for(const d of both) {
      m.box(d*4.598,2.132,0,1.338,4.264,1.793,teal,M.metal);
      for(const y of [.281,4.014])m.box(4.598*d,y,0,1.729,.56,2.167,gilding,M.metal);
    }
    for(let i=0;i<16;i++) {
      const p=(n,r,z)=>[r*cos(TAU*n/16),4.39+r*sin(TAU*n/16),z];
      const a=p(i-.482,1.659,0),b=p(i+.482,1.659,0),c=p(i,i%2?3.191:4.19,0);
      for(const s of both) {
        const d=p(i,2.011,.461*s);
        m.tri(a,c,d,honey,M.metal);
        m.tri(d,c,b,amber,M.metal);
        m.tri(a,d,b,brass,M.metal);
      }
    }
    orb(m,0,4.39,0,1.924,1.924,amber,M.light,.519,14);
    for(const s of both)ring(m,0,4.39,.51*s,1.642,.161,gilding,M.metal,0,TAU,13);
  }

  atlas.add("amber", {
    main:amberGallery,shore:amberShores,barrier:amberMark,emblem:sunGate,view:{distance:68,x:6.4}
  });
})();
