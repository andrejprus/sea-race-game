(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint, mix }=k;
  const { cities, brick, rubble, tile, stucco, turf, ashlar, face, ledge, arch, windowBay,
    hip, flag, elm, adult, both, slate, trim, riverside, neighborhoods, light, car, pick,
    coat, leaves, paints, high }=k.shore;
  const red=0xb75c40, stone=0x93816f, white=0xfff9ea, gold=0xffc653;
  const phase=TAU/16, metal=0x46525b, copper=0x456658;
  const nation=[0xffbf02,0x007048,0xc22535];
  const radials=(m,count,draw)=>{
    for(let i=0;i<count;i++)draw(m.at(0,0,0,i*TAU/count),i);
  };

  function cross(m,h,c) {
    m.box(0,h*.48,0,h*.132,h,h*.125,c);
    m.box(0,h*.708,0,h*.61,h*.117,h*.117,c);
  }

  function hill(m,q,height,w,d,top,grass) {
    const n=33;
    const sections=[[0,1,.71],[.14,.919,.89],[.49,.761,1],[.84,.564,.91],[1,top,1.05]];
    const radii=Array.from({length:n},()=>q(.927,1.058));
    const rows=sections.map(([y,r,c],j)=>Array.from({length:n},(_,i)=>{
      const a=i*TAU/n, b=j===4?1:radii[i];
      // The castle occupies an elongated plateau, the monuments of the
      // second hill stand on a narrower wooded knoll.
      const dx=top>.4 ? -.13*y*w : 0;
      const rx=top>.4 ? [1,.946,.834,.712,.607][j] : r;
      return [dx+w*Math.cos(a)*rx*b,height*(y+(j===0||j===4?0:q(-.026,.028))),
        d*Math.sin(a)*r*b,tint(grass,q(.9,1.04)*c)];
    }));
    m.skin(rows,turf);
    m.cap(rows.at(-1),[0,height,0,grass],turf);
    return m.at(0,height,0);
  }

  // The three storeys step back slightly. Each jamb is separate from the
  // dark opening. The upper parapet carries a walk, rail and glazed hood.
  function gediminas(m,q) {
    const base=0x948377;
    m.turn([[-1.3,9.3,base],[2.65,8.85,base],[3.3,8.7,0x816451]],8,rubble,false,true,phase);
    m.turn([[2.87,8.72,0x8e4736],[3.5,8.72,red],[8,8.72,0xc26045],
      [8.14,8.54,0x993c2d],[13.93,8.54,red],[14.12,8.36,0x933f2d],
      [20.4,8.36,0xc86644],[20.7,8.48,red],[21.72,8.48,0xb25032]],8,brick,false,true,phase);
    for(const [h,w] of [[8.04,8.76],[13.98,8.59],[20.58,8.54],[21.7,8.58]]){
      m.turn([[h-.073,w,0x5c4235],[h+.087,w,0x826a56]],8,M.matte,false,false,phase);
    }
    radials(m,8,(f,i)=>{
      for(let j=0;j<3;j++){
        const z=(8.72-.18*j)*Math.cos(phase)+.014,y=[3.78,8.73,14.61][j];
        const w=i===0&&j===0?2.16:1.41;
        arch(f,0,y,z,w,[3.07,2.88,3.54][j],0x974332,0x211c1c,.17,.276,11);
        face(f,0,y+1.068,z+.015,w*.7,2.08,0x323535,M.glass);
        for(const s of both)face(f,s*.238*w,y+1.032,z+.027,.063,2.05,0x201c1c);
        if(!j)continue;
        for(const s of both){
          const x=s*2.39;
          face(f,x,y+1.58,z+.016,.197,.68,0x643a2d);
          face(f,x,y+1.58,z+.021,.107,.46,0x251e1a);
        }
      }
      for(let b=0;b<6;b++){
        const x=-2.77+b*1.08;
        face(f,x,21.04,7.86,.42,.3,b===3?0x503329:0x9a4935);
        if(b%2===0)f.rod([x,21.76,7.51],[x,22.69,7.51],.054,.05,metal,M.metal,5);
      }
      for(const h of [22.12,22.71])f.box(0,h,7.51,6.32,.076,.084,metal,M.metal);
      if(i%2===0)adult(f.at(q(-1.83,1.83),21.76,6.18,q(-.6,.6)),1.71,pick(q,coat));
    });
    m.box(-2.01,22.3,-1.7,5.67,1.26,3.98,0x416579,M.glass);
    hip(m,-2.01,22.93,-1.7,6.24,4.52,1.12,2.9,0x4c6974,M.metal);
    for(let i=-2;i<=2;i++)m.box(-2.01+i*1.36,22.48,.29,.117,1.14,.15,slate);
    flag(m.at(1.09,21.76,1.13,-.09),11.91,8.42,nation);
  }

  function upperCastle(m,q) {
    const f=m.at(-27.3,-.03,-5,.11);
    f.box(0,2.22,0,20.8,5.4,9.43,stone,rubble);
    f.box(0,6.86,0,20.7,4.02,9.31,0xc76c46,brick);
    hip(f,0,8.83,0,21.59,10.55,3.7,1.31,0xc26035);
    for(const s of both){
      const a=f.at(9.52*s,0,2.97);
      a.box(0,5.71,0,6.18,13.2,6.37,0x99897a,rubble);
      a.box(0,10.2,0,6.24,4.4,6.44,red,brick);
      hip(a,0,12.41,0,7.08,7.26,3.38,3.5,0xb9542f);
      for(const b of [a,a.at(0,0,0,s*TAU/4)]){
        arch(b,0,8.78,3.24,2.02,2.77,0x9b442e,0x392824,.21,.23,7);
        face(b,0,5.04,3.218,.47,1.83,0x382a26);
      }
    }
    for(let i=-2;i<=2;i++){
      arch(f,i*2.51,5.02,4.69,1.21,2.88,0x924637,0x33231c,.16,.23,7);
      f.rod([i*2.51,7.07,4.61],[i*2.51,8.87,5.38],.155,.155,0x482f27,M.wood,5);
    }
    for(let j=0;j<17;j++){
      const x=j*3.17-39,y=1.27+.79*Math.sin(j*.77);
      const z=5.8+Math.sin(j*.14)*4.04;
      const wall=m.at(x,0,z,-Math.atan(.18*Math.cos(j*.14)));
      wall.box(0,y/2-.72,0,3.36,y+2.6,1.92,stone,rubble);
      wall.box(0,y+.61,0,3.26,.28,2.04,0xa69b87,rubble);
    }
  }

  function railway(world,m) {
    const point=(t,x=0,y=0)=>[-21+8.8*t+x,1.36+20.29*t+y,33.8-18.7*t];
    for(const x of [-1.4,1.4]){
      for(const y of [.22,1.57])m.rod(point(0,x,y),point(1,x,y),.094,.088,metal,M.metal,5);
    }
    for(let j=0;j<29;j++) {
      const t=j/28;
      m.rod(point(t,-1.53),point(t,1.53),.14,.14,0x615044,M.wood,5);
      if(j%2===0)for(const x of [-1.4,1.4])
        m.rod(point(t,x),point(t,x,1.6),.061,.061,slate,M.metal,5);
      if(j%4===0) {
        const [x,y,z]=point(t);
        m.box(x,y/2-.27,z,1.9,y+.54,.89,0x848682,ashlar);
      }
    }
    const station=m.at(...point(.997,0,.24),-.44);
    station.box(0,1.88,-1.42,4,3.8,2.52,0x405d68,M.glass);
    station.box(0,3.88,-1.31,4.61,.26,3.81,metal,M.metal);
    for(const s of both) {
      station.box(s*1.86,1.85,-.06,.22,3.8,.26,slate);
      station.box(s*.66,1.84,-.09,.12,3.64,.18,0x89969d);
      station.box(0,1.87,-.077,4,.13,.154,slate);
    }
    const a=world.move(m,t=>[...point(.49-.417*Math.cos(t*.269),0,1.05),-.44]);
    a.box(0,.35,0,2.46,1.5,2.46,0xb83124,M.paint);
    a.box(0,1.78,0,2.44,1.45,2.43,0x223e4b,M.glass);
    a.box(0,2.53,0,2.57,.14,2.68,0xb7b9b5,M.metal);
    a.box(0,1.79,1.217,.083,1.46,.096,slate);
    for(const y of [.23,.89])face(a,0,y,1.24,2.37,.078,trim);
    for(const s of both)a.rod([s*.73,.61,1.24],[s*.73,.61,1.32],.136,.122,0xffcf82,M.light,7,true);
    for(const s of both)for(const j of both)a.box(1.19*s,1.82,j*1.18,.117,1.64,.12,0xcacfce);
  }

  function clocktower(m) {
    m.turn([[0,6.36,0xaea490],[3.4,6,0xc4bda8],[5.3,5.6,white],[17.5,5.03,white],
      [18.6,5.51,0xe7dcca],[18.88,5.51,white]],22,stucco);
    const tiers=[[18.82,5.38,27.28],[27.36,4.85,33.73],[33.84,4.48,39.6]];
    for(const [i,[low,r,high]] of tiers.entries()){
      m.turn([[low,r,trim],[high,r,white],[high+.35,r+.38,trim],[high+.57,r+.38,0xc4c7bc]],8,stucco,false,true,phase);
      radials(m,8,(f,j)=>{
        const z=r*Math.cos(phase)+.03;
        ledge(f,r*.32,(low+high)*.5,z,.23,high-low,.17,white);
        if(i===2 && !(j%2)){
          const y=low+2.98;
          f.rod([0,y,z],[0,y,z+.23],1.66,1.66,gold,M.metal,20,true);
          f.rod([0,y,z+.23],[0,y,z+.26],1.55,1.55,0x172b32,M.matte,20,true);
          for(let t=0;t<12;t++){
            const a=t*TAU/12;
            f.rod([Math.sin(a)*1.21,y+Math.cos(a)*1.21,z+.28],
              [Math.sin(a)*1.45,y+Math.cos(a)*1.45,z+.28],.059,.059,gold,M.metal,4);
          }
          for(const [x,dy] of [[-.83,.64],[.83,.98]])f.rod([0,y,z+.29],[x,y+dy,z+.29],.084,.053,gold,M.metal,5);
        }else arch(f,0,low+1.04,z,1.56,high-low-1.89,0xe9e5d7,i===0?0x4e5053:0x798188);
      });
    }
    radials(m,12,f=>face(f,0,12.46,5.34,.36,1.35,0x5c6055));
    m.turn([[40,4.93,copper],[41.63,3.07,copper],[44.64,2.25,copper],
      [45.71,1.12,copper],[47,1.08,copper],[49.99,.23,copper]],8,M.metal,false,true,phase);
    m.turn([[49.6,.27,gold],[50.18,.57,gold],[50.69,.13,gold]],8,M.metal);
    cross(m.at(0,50.33,0),2.32,gold);
  }

  function cathedral(m) {
    m.box(0,8.48,-6,32,17.1,43,white,stucco);
    hip(m,0,17,-6,33.6,44.39,7.13,.53,0x556b65,M.metal);
    for(const s of both) {
      const a=m.at(s*16.14,0,-6,s*TAU/4);
      for(let i=-4;i<=4;i++) {
        arch(a,4.48*i,6.3,.04,2.68,6.96,trim,0x445661,.21,.26);
        ledge(a,i*4.48+1.96,7.78,.01,.58,15.51,.48,white);
      }
      const c=m.at(13.71*s,0,-22.18);
      c.box(0,9.8,0,13,19.65,14,trim,stucco);
      c.turn([[19.6,6.11,white],[22.7,6,white],[23.41,6.47,trim]],12,stucco,false);
      c.turn([[23.39,6.66,copper],[25.6,5.94,copper],[28.42,3.91,copper],
        [29.5,1.36,copper],[31,1.04,copper]],20,M.metal);
      cross(c.at(0,30.82,0),2.5,gold);
    }
    for(let i=0;i<5;i++)m.box(0,.14+i*.25,21.5-i*.36,35-i*.26,.27,13-.62*i,0xc7c0b3,ashlar);
    face(m,0,8.48,15.51,31.98,14.55,0xb6b8af,stucco);
    for(let j=-1;j<=1;j++){
      const x=j*10.83;
      ledge(m,x,5.56,15.53,5.39,9.2,.39,0xded7c5);
      face(m,x,5.13,15.94,4.26,8.39,0x49362a,M.wood);
      for(let i=0;i<4;i++)for(const s of both)ledge(m,x+s*1.024,2.39+1.76*i,15.96,1.55,1.38,.05,0x604636);
    }
    for(let j=0;j<6;j++){
      const a=m.at((j-2.5)*5.73,1.16,22.01);
      a.turn([[0,1.48,0xbab5a5],[.44,1.41,white],[.69,1.17,0xdcd6c7],[1.04,1.16,white],
        [12.69,1,white],[13.32,1,0xcac5b9],[13.57,1.26,trim],[13.98,1.49,white]],16,stucco);
      a.box(0,14.23,0,3.16,.52,3.18,white);
      radials(a,12,f=>f.rod([0,.85,1.15],[0,13.26,.992],.078,.062,0xd0cdc2,M.matte,4));
    }
    m.box(0,15.88,19.88,33.5,.34,9.71,0xbdb9ae);
    m.box(0,16.97,19.9,33.5,1.89,9.61,white,stucco);
    m.box(0,17.96,20,34.34,.4,10.13,0xe7e3d6);
    m.tri([-17,18.1,24.77],[17,18.1,24.77],[0,24.56,24.77],0xd9d3c4,stucco);
    for(let j=-12;j<=12;j++)m.box(j,16.74,24.78,.48,1.44,.2,0xe6e1d5);
    for(const s of both) {
      m.rod([0,24.36,24.88],[s*17.27,18.12,24.88],.43,.43,white,M.matte,6);
      m.quad([s*17.28,18.1,24.9],[0,24.47,24.9],[0,24.47,13.6],[s*17.28,18.1,13.6],white,stucco);
    }
    for(let j=-5;j<=5;j++) {
      const x=j*2.16;
      const h=4.18-Math.abs(j)*.57;
      m.rod([x,18.22,24.97],[x,18.22+h,24.97],.72*h/4,.34,white,M.matte,6,true);
    }
    for(let j=-1;j<=1;j++){
      const a=m.at(j*15.3,j===0?24.55:18.97,24.55);
      a.box(0,.34,0,2.32,.75,1.67,white);
      a.turn([[.68,.74,white],[2.68,.51,white],[3.3,.67,white],[3.48,.315,white],
        [3.99,.41,white],[4.43,.14,white]],7,stucco);
      a.rod([-.5,3.11,0],[-1.24,3.64,0],.25,.134,white,M.matte,6);
      if(!j)cross(a.at(-1.25,2.37,0),5,gold);
    }
  }

  // King Mindaugas Bridge. Only the two abutments reach ground level.
  // Leave the entire swept course open beneath both load-bearing arches.
  function bridge(world,m,q) {
    const bow=x=>9.95 + 18.86*(1-(x/60)**2);
    const deck=x=>11.78-.00052*x*x;
    const steel=0x9ba5a9;
    for(const s of both) {
      const z=5.61*s;
      m.box(s*66.9,4.36,0,9.08,9.47,18,0x948e84,ashlar);
      m.box(s*66.9,9.15,0,10.06,.73,19.1,0xcac9c2);
      m.rod([s*63,3.8,z],[s*54,9.28,z],1.04,1.15,steel,M.metal,6);
      for(let i=0;i<32;i++){
        const a=i/16*60-60,b=a+3.75;
        const span=(x,h,d)=>[x,bow(x)+h,z+s*d];
        m.quad(span(a,-.84,.49),span(b,-.84,.49),span(b,.89,.49),span(a,.89,.49),steel,M.metal);
        m.quad(span(b,-.84,-.49),span(a,-.84,-.49),span(a,.89,-.49),span(b,.89,-.49),steel,M.metal);
        for(const t of both) {
          const y=t>0?.89:-.84;
          m.quad(span(a,y,.56),span(b,y,.56),span(b,y,-.56),span(a,y,-.56),t>0?0xcbd6d9:0x536170,M.metal);
        }
        m.rod(span(a,-.82,.52),span(b,-.82,.52),.068,.068,0x4d565f,M.metal,5);
        if(i%2===0)m.box(a,bow(a)-.74,z+s*.54,.47,.12,.15,0xffdca3,M.light);
        if(i>2&&i<30&&!(i%2)){
          m.rod([a,deck(a)-.6,z],span(a,-.82,0),.089,.089,slate,M.metal,7);
          m.box(a,deck(a)+.11,z,.41,1.79,.49,0x6a737c,M.metal);
        }
      }
    }
    for(let i=-16;i<16;i++){
      const a=i*4.5,b=a+4.5;
      const at=(x,y,z)=>[x,deck(x)+y,z];
      m.quad(at(a,0,8),at(b,0,8),at(b,0,-8),at(a,0,-8),0x6d7273);
      m.quad(at(a,-1.47,-8),at(b,-1.47,-8),at(b,-1.47,8),at(a,-1.47,8),0x434e55);
      m.box(a,deck(a)-1.51,0,.33,.31,15.92,0x535e64,M.metal);
      for(const s of both) {
        const z=8*s;
        m.quad(at(a,-1.47,z),at(b,-1.47,z),at(b,0,z),at(a,0,z),0xb9c0c3,M.metal);
        m.rod(at(a,-.37,z),at(b,-.37,z),.14,.14,0xe2e1d8,M.metal,4);
        for(let l=0;l<=3;l++){
          const y=.18+.322*l;
          m.rod(at(a,y,z),at(b,y,z),.051,.051,0xabb9c2,M.metal,4);
        }
        for(const x of [a,(a+b)*.5])m.rod(at(x,.015,z),at(x,1.2,z),.065,.065,metal,M.metal,4);
        if(i%4===0)light(m.at(...at(a,0,s*6.66),s>0?Math.PI:0),6.17,2.1);
        if(i%7===1)adult(m.at(...at(a,0,s*7.42),1.57*s),1.75,pick(q,coat),slate,s);
      }
    }
    for(const side of both) {
      // Continue down the approach behind the embankment before wrapping.
      const moving=world.move(m,t=>{
        const u=(t*8.64+(side>0?53:151))%204-102;
        const x=u*side, offset=Math.max(0,Math.abs(x)-70);
        const y=offset ? deck(70)+(high-deck(70))*offset/38 : deck(x);
        const gradient=offset ? -.112*Math.sign(u) : -.00104*u;
        return [x,y,side*2.83,side*TAU/4,-Math.atan(gradient)];
      });
      car(moving,pick(q,paints));
    }
    for(const s of both){
      const road=m.at(s*70,0,0,s*TAU/4);
      const end=deck(70);
      road.quad([-8,high,38],[8,high,38],[8,end,0],[-8,end,0],0x636a6f);
      for(const j of both)road.quad([j*8,high,38],[j*8,4,38],[j*8,4,0],[j*8,end,0],0x857f72,ashlar);
    }
  }

  function skyline(m,q,h,w,glass) {
    const walls=0xb3b6b3;
    m.box(0,h*.5,0,w,h,w*.86,glass,M.glass);
    for(let j=0;j<4;j++) {
      const side=j%2!==0,b=side?w*.86:w,z=(side?w:w*.86)/2+.029;
      const f=m.at(0,0,0,j*TAU/4);
      for(let y=2;y<h;y+=3.18){
        face(f,0,y,z,b,.59,0x819199,M.metal);
        face(f,0,y-.51,z,b,.33,0x213c4d);
        if(q()<.42)face(f,q(-b*.3,b*.3),y+1.15,z+.02,b*.32,1.59,0xd4ac70,51);
      }
      for(let j=-4;j<=4;j++)face(f,j*b/8,h*.5,z+.073,.19,h,walls,M.metal);
      ledge(f,-b/2+.24,h*.5,z,.45,h+1,.24,0xd2d4d2);
    }
    m.box(0,h+.25,0,w+.74,.51,w*.86+.8,walls,M.metal);
    m.box(-w*.1,h+1.56,0,w*.58,2.93,w*.47,0x758186);
  }

  // The two flower beds on opposite banks of the Neris answer one
  // another. Lay the stems on the real graded surface, not on a billboard.
  const strokes={
    A:[[[0,0],[.5,1],[1,0]],[[.24,.42],[.76,.42]]],
    Š:[[[1,.93],[.71,1],[.18,.97],[0,.8],[.09,.61],[.9,.45],[1,.21],[.87,.06],[.44,0],[0,.06]],
      [[.19,1.3],[.52,1.16],[.83,1.3]]],
    T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
    V:[[[0,1],[.5,0],[1,1]]],
    E:[[[1,1],[0,1],[0,0],[1,0]],[[0,.5],[.82,.5]]],
    M:[[[0,0],[0,1],[.5,.4],[1,1],[1,0]]],
    Y:[[[0,1],[.5,.5],[1,1]],[[.5,.5],[.5,0]]],
    L:[[[0,1],[0,0],[1,0]]],
    I:[[[.5,1],[.5,0]]],
    U:[[[0,1],[0,.22],[.17,.03],[.5,0],[.83,.03],[1,.22],[1,1]]],
    R:[[[0,0],[0,1],[.76,1],[1,.86],[1,.61],[.7,.5],[0,.5]],[[.43,.5],[1,0]]],
  };
  function flowers(world,points,side) {
    const m=world.base, n=points.length, q=stream(world.seed+side*64);
    const text=side>0?"AŠ TAVE MYLIU":"IR AŠ TAVE";
    const median=world.frame(world.track.length*.152).at(side*world.outside*(world.waterWidth+15),0,0);
    const path=points.map(f=>f(8,3)), used=new Set();
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
    const start=median.point(0,0,0);
    let pivot=0;
    for(let i=1;i<n;i++)if(dist(path[i],start)<dist(path[pivot],start))pivot=i;
    const inset=side>0?.763:.82;
    const at=(d,h,lift)=>{
      let i=pivot;
      for(;d<0;){
        const prev=(i+n-1)%n;
        d+=dist(path[prev],path[i]);i=prev;
      }
      while(d>dist(path[i],path[(i+1)%n])){
        d-=dist(path[i],path[(i+1)%n]);i=(i+1)%n;
      }
      const j=(i+1)%n, u=d/dist(path[i],path[j]), t=.06+.68*h;
      const a=points[i](5.3+t*6.1,1.43+t*3.24+lift);
      const b=points[j](5.3+t*6.1,1.43+t*3.24+lift);
      used.add(i);
      return a.map((v,k)=>v+(b[k]-v)*u);
    };
    let x=-.5*inset*text.length*3.84;
    for(const letter of text){
      for(const row of strokes[letter]??[]){
        for(let j=1;j<row.length;j++){
          const [a,b]=row[j-1],[u,v]=row[j];
          const count=Math.ceil(Math.hypot((u-a)*2.7,(v-b)*4.7)/.294);
          const point=(k,l,r=0)=>at(x+(a+(u-a)*k/count)*2.52*inset+r,b+(v-b)*k/count,l);
          for(let t=0;t<count;t++){
            m.rod(point(t,.107),point(t+1,.107),.32,.32,0x542a22,stucco,5);
            m.rod(point(t,.29),point(t+1,.29),.256,.254,0xe22f43,M.matte,5);
            const c=point(t,.45,q(-.136,.136));
            m.rod(c,[c[0]+.019,c[1]+.17,c[2]],.14,.11,q()<.5?0xff6653:0xff354b,M.matte,4,true);
          }
        }
      }
      x+=3.84*inset;
    }
    return used;
  }

  function skiff(world,quay,q) {
    const paint=pick(q,[0x8c3323,0x086087,0x2d6555]);
    const boat=world.move(quay,t=>[.07*Math.sin(t*.6),.256,.09*Math.sin(t*.37),.026*Math.sin(t*.63)],
      {length:5.7,beam:1.75,draft:.34});
    const hull=(y,w,d,c)=>[[-.64*w,y,-d,c],[.64*w,y,-d,c],[w,y,-.4*d,c],
      [.91*w,y,.4*d,c],[.63*w,y,.73*d,c],[0,y,d,c],[-.63*w,y,.73*d,c],
      [-.91*w,y,.4*d,c],[-w,y,-.4*d,c]];
    const top=hull(.57,.942,2.95,trim);
    boat.skin([hull(-.83,.36,1.71,slate),hull(-.14,.76,2.56,paint),
      hull(.42,.91,2.89,paint),top,hull(.48,.81,2.77,0x463526),hull(.08,.72,2.61,0x80644d)],M.paint,false);
    boat.box(0,.01,0,1.47,.16,4.52,0xa58461,M.wood);
    for(const z of [-1.47,.03,1.47])boat.box(0,.44,z,1.63,.092,.45,0xc39872,M.wood);
    for(const s of both) {
      boat.rod([s*.59,.78,-1.96],[s*1.14,.62,1.64],.043,.051,0x704128,M.wood,6);
      boat.box(s*1.14,.62,1.62,.24,.046,.74,0xcf9769,M.wood);
    }
    boat.box(0,.33,-2.83,.51,.73,.61,slate,M.paint);
    boat.box(0,.56,-2.84,.54,.11,.63,0xcf3124,M.paint);
  }

  cities.vilnius = (world) => {
    const q=stream(world.seed+377);
    const spot=(f,d,turn=0)=>world.frame(world.track.length*f)
      .at(world.outside*d,0,0,turn-world.outside*TAU/4);
    const crossing=world.frame(71);
    const under=(x,z)=>Math.abs((x-crossing.x)*crossing.s+(z-crossing.z)*crossing.c)<12;
    riverside(world,{bridge:under,plant:flowers});
    bridge(world,crossing,q);
    for(const side of both)world.occupy(crossing.at(side*89,0,0),21,1);

    // Keep the focus on the flag and tower rather than measuring the
    // neighbouring roofscape as part of one enormous camera subject.
    const castle=spot(.152,106);
    world.occupy(castle,49,1);
    const mound=castle.at(-9,high-.75,-4);
    const crest=hill(mound,q,20.53,61,31,.484,0x8eaa4c);
    const first=castle.batch.count;
    gediminas(crest.at(13,0,0,.134),q);
    SeaRace.scenicView?.landmark(world,castle,first,world.parts.length);
    // The bell tower is closer to the water than the castle.
    if(world.viewpoint) {
      const v=world.viewpoint;
      v.height+=4;
      v.x+=castle.c*12;
      v.z-=castle.s*12;
      v.distance=107;
    }
    upperCastle(crest,q);
    railway(world,mound);
    for(let j=0;j<28;j++){
      const x=-35+j*1.67;
      const front=10.36+1.4*Math.cos(x*.106);
      for(const y of [.49,1.19])crest.rod([x,y,front],[x+1.67,y,10.36+1.4*Math.cos((x+1.67)*.106)],.065,.065,metal,M.metal,4);
      crest.box(x,.57,front,.124,1.32,.132,slate);
      if(j%5===1)adult(crest.at(x,.19,front-.9,.53),q(1.61,1.82),pick(q,coat));
    }
    for(let i=0;i<24;i++){
      const x=-62+i*4.64;
      if((x>-26&&x< -9)||i%5===1)continue;
      elm(mound.at(x,.6,q(26,31)),q,q(5.89,14.61),q(2.74,4.28),pick(q,leaves),2);
    }
    k.shore.terrace(mound.at(-36,.65,27.1,.08),q,16,2,0xf5ebca,0xc36840);
    k.shore.terrace(mound.at(11,.47,26.24,-.042),q,15,2,0xffe6bc,0xb8522f);
    const basilica=castle.at(49,high,-7,-.31);
    world.occupy(basilica,35,1);
    cathedral(basilica);
    clocktower(basilica.at(-21.18,0,24.5,.17));
    const park=spot(.042,121);
    world.occupy(park,41,1);
    const ridge=hill(park.at(0,high-1,0),q,31,45,41,.29,0x6b8e3f);
    for(let j=-1;j<=1;j++){
      const c=ridge.at(j*4.11,0,0,j*.22);
      c.box(0,1.24,0,4.38,2.81,3.4,white,stucco);
      cross(c.at(0,2.54,0),j?8.86:11.15,white);
    }
    for(let j=0;j<33;j++){
      const a=q(0,TAU),r=q(.47,.95);
      elm(park.at(r*Math.cos(a)*42,high+(1-r)*27,r*Math.sin(a)*39),q,10,q(2.8,4.3),pick(q,leaves),1);
    }

    // Broad glass façades and stepped roofs mark the newer right bank.
    for(const [i,t] of [.486,.535,.581,.839,.877,.914].entries()) {
      const block=spot(t,109);
      world.occupy(block,23,1);
      skyline(block.at(0,high,0,.21),q,[43,66,33,49,71,35][i],18,0x256582);
      skyline(block.at(20,high,-13,-.25),q,q(22,39),16,0x458599);
    }
    neighborhoods(world);
    // A lower sequence of trees fills the gaps between street blocks.
    for(let i=0;i<83;i++){
      const f=spot(.264+.67*i/83,82);
      if(!world.available(f,2.05,.78)||under(f.x,f.z))continue;
      elm(f.at(0,high-.18,0),q,q(6.7,11.38),q(2.51,3.69),pick(q,leaves),i%4?1:2);
    }
    for(const d of [112,241,476,551,739,822]) {
      const quay=world.frame(d).at(world.outside*(world.waterWidth+3.46),0,0);
      if(world.clearance(quay.x,quay.z)>2.94)skiff(world,quay,q);
    }
    k.balloon(world,world.frame(381).at(0,6,0),0xc43e28,.45);
    k.balloon(world,world.frame(726).at(0,11,0),0xe3aa42,2.21);
  };

  function towerMark(m) {
    m.turn([[0,3.37,stone],[1.37,3.34,stone],[1.63,3.24,red],[5.87,3.15,red],
      [6.08,3.31,slate],[6.58,3.31,red]],8,brick,false,true,phase);
    radials(m,8,f=>{
      for(const y of [1.71,3.93])arch(f,0,y,3.02,.82,1.44,0x8c412b,0x232527,.13,.14,6);
      ledge(f,0,3.51,2.95,2.5,.14,.12,stone);
      f.box(0,6.99,2.84,2.36,.1,.12,slate);
      f.box(-1.11,6.75,2.84,.076,.52,.082,slate);
    });
    flag(m.at(0,6.63,0),3.51,3.25,nation);
  }
  Object.assign(k.shore,{towerMark,gediminas});
})();
