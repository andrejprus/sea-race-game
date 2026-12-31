(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, stream, mix, forms: { orb, ring } } = k;
  const { atlas, both, face, ledge, adult, flag, relief, rubble, ashlar, turf, stairs } = k.shore;
  const { sin, cos, PI, abs } = Math;
  const snow = 0xf2ffff, frost = 0xc3f7ff, rime = 0x7ae1fc, blue = 0x279ac3;
  const cobalt = 0x124775, aquamarine = 0x12cfd4, polar = 0x196293, shadow = 0x0d334b;
  const amber = 0xffb93c, gold = 0xffdf8b, brass = 0xc6832c, fire = 0xff6623;
  const slate = 0x263645, steel = 0x70858b, timber = 0x733e29, cedar = 0xb96232;
  const red = 0xc52e22, ivory = 0xfff0ce, bone = 0xf1dfbc, shell = 0xe7ede9, hull = 0x122334;

  // A smooth sweep for tapered surfaces in a vertical plane. The cross
  // section twists with the tangent and narrows independently in depth.
  function sweep(m, path, color, mat, n = 7) {
    const rows = path.map(([x,y,z,r,d=r,c=color],i) => {
      const a=path[i-1] || path[i], b=path[i+1] || path[i];
      const v=Math.atan2(b[0]-a[0],b[1]-a[1]);
      return Array.from({length:n},(_,j)=>{
        const u=j*TAU/n;
        return [x+r*cos(u)*cos(v), y-r*cos(u)*sin(v), z+d*sin(u), c];
      });
    });
    m.skin(rows,mat);
    for(const i of [0,path.length-1]){
      const [x,y,z,,,c=color]=path[i];
      m.cap(rows[i],[x,y,z,c],mat,i===0);
    }
  }

  // An angular calving front. At the re-entrant corners the same crack
  // changes direction from bed to bed. The wet core is exposed behind
  // projecting shoulders of compressed blue ice and a crust of white firn.
  function shelf(m,q,world,r,d,h,large=false) {
    const n=large?15:9;
    const edge=[];
    for(let i=0;i<n;i++){
      const a=i*TAU/n, b=sin(3*a+.44), drift=q(-.054,.031);
      const width=q(.8,1.08);
      for(const [da,depth,cut] of [[-.31,.96,0],[-.077,.98,.17],[-.023,.958,.54],
        [.018,q(.74,.858),1],[.078,.94,.46],[.173,.97,0]]){
        edge.push([a+TAU/n*da*width,depth+drift+b*.019,cut,q(-.056,.054)]);
      }
    }
    const rows=[
      [-3.6,.89,cobalt],[-.14,.99,polar],[.054*h,.998,blue],[.16*h,.935,rime],
      [.294*h,.967,blue],[.573*h,.966,0x68cde7],[.61*h,.958,frost],[.74*h,.953,rime],
      [.941*h,.928,frost],[h,.888,snow]
    ].map(([y,s,c],j)=>edge.map(([a,l,cut,tip],i)=>{
      const step=j<2?0:j===9?1:j/9;
      const dip=h*(.058*sin(3*a-.43)+.038*sin(7*a+.6)+tip);
      const angle=a+.061*sin(7*step+1.6)+.02*step;
      const f=l*s+cut*.073*step;
      const shade=mix(c,j<6?shadow:polar,cut*.97);
      const lip=j<2||j===9?0:dip*(j===2?.33:j===8?.271:1);
      return [cos(angle)*r*f,y+lip,sin(angle)*d*f,tint(shade,.98+.058*cos(i))];
    }));
    m.skin(rows.slice(0,-1),M.ice,false);
    m.skin(rows.slice(-2),M.snow,false);
    m.cap(rows.at(-1),[0,h,0,snow],M.snow);
    world.shoreline(m,rows[2],r,1);
    return m.at(0,h,0);
  }

  function crystal(m,q,w,h,lean=0) {
    const n=6, phase=q(0,TAU);
    const rows=[[-.16,1,cobalt],[.34,.92,blue],[.38,.956,rime],[.74,.81,frost],
      [.96,.24,rime],[1,.045,snow]].map(([v,r,c],j)=>Array.from({length:n},(_,i)=>{
        const a=i*TAU/n+phase;
        return [lean*v+r*w*cos(a), (v+(j===3?.08*sin(a):0))*h, r*w*sin(a)*.78,
          mix(c,i%2?frost:polar,.21)];
      }));
    m.skin(rows,M.ice,false);
    m.cap(rows.at(-1),[lean,h,0,snow],M.snow);
  }

  function icicle(m,q,x,y,z,w,h) {
    const a=q(-.27,.27)*w;
    m.at(x,y,z).turn([[-h,w*.045,snow,a],[-.72*h,w*.29,rime,a*.87],
      [-.21*h,w*.71,blue],[w*.32,w,frost]],4,M.ice,false,false);
  }

  function iceCrest(m) {
    const q=stream(9786);
    m.turn([[0,3.8,polar],[.37,4.23,blue],[1.16,3.63,frost],[1.3,3.22,snow]],10,M.ice,false);
    for(let i=-3;i<=3;i++){
      const a=i/3;
      crystal(m.at(a*2.99,.91,q(-.38,.38),a),q,q(.81,1.22),7.2-abs(a)*4.4+q(-1,1.38),a*1.41-.34);
    }
    for(let i=0;i<9;i++){
      const a=TAU*i/9;
      crystal(m.at(2.6*cos(a),.84,2.4*sin(a),-a),q,.74,q(1.37,3.62),.82);
    }
  }

  // Six arms share a continuous ridge and two orders of forked needles.
  // The pendant in the palace runs on the central axle behind the jewel.
  function snowflake(m,r,lit=false) {
    const c=lit?gold:frost, core=lit?amber:blue, prism=lit?M.light:M.ice;
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      const p=(x,y,z=0)=>[r*(x*cos(a)+y*sin(a)), r*(y*cos(a)-x*sin(a)),r*z];
      m.rod(p(0,.053),p(0,.95),.091*r,.05*r,c,prism,6,true);
      for(const s of both){
        for(const [v,w] of [[.414,.236],[.645,.163]]){
          m.rod(p(0,v),p(s*w,v+w*.87),r*.061,r*.031,lit?amber:rime,prism,5,true);
        }
        m.rod(p(0,.307),p(.26*s,.15),.041*r,.029*r,core,M.metal,5);
        for(const t of both){
          const l=p(0,.733), b=p(s*.105,.879), h=p(0,1), d=p(0,.871,t*.095);
          m.tri(l,b,d,c,prism);
          m.tri(b,h,d,core,prism);
        }
      }
    }
    for(const s of both){
      m.rod([0,0,0],[0,0,r*.1*s],.249*r,.209*r,lit?brass:cobalt,M.metal,12);
      m.rod([0,0,r*.096*s],[0,0,r*.235*s],.194*r,.046*r,core,lit?M.light:M.ice,6,true);
    }
  }

  // Cross sections follow an eroded arch from one ice foot to the other.
  // The intrados turns dark at mid-depth and opens onto the far side.
  function glacierArch(m,q,r,rise,thick,d,lean,cut=0) {
    const n=20;
    const profile=[[1,0,polar],[.93,.48,blue],[.749,.834,rime],[.46,1,frost],
      [.06,.947,rime],[-.17,.992,frost],[-.45,.903,rime],[-.53,.929,frost],
      [-.86,.782,frost],[-1,.32,snow],[-.97,-.34,snow],[-.8,-.81,frost],
      [-.19,-1,rime],[.31,-.93,blue],[.7,-.81,rime],[.94,-.53,blue]];
    const cells=Array.from({length:n+1},(_,i)=>{
      const t=i*PI/n-PI/2;
      const shift=lean*cos(t), g=1+.09*sin(4*t+cut)+q(-.084,.07);
      const x=r*sin(t)+shift, y=rise*cos(t)-.44;
      const split=i===5+cut||i===15-cut;
      return profile.map(([a,b,c])=>{
        const groove=split&&a<.87&&a>-.86;
        const f=thick*g*(a+q(-.095,.071));
        return [x-sin(t)*f, y-cos(t)*f, d*(b+q(-.051,.045))*(groove?.676:1),
          tint(groove?cobalt:c,q(.89,1.06))];
      });
    });
    m.skin(cells,M.ice,false);
    for(let j=3;j<=16;j++){
      const a=cells[j][2], b=cells[j+1][2];
      for(const u of r<5?[.23,.7]:[.14,.41,.8]){
        const w=q(.109,.324), v=1-u;
        icicle(m,q,a[0]*v+b[0]*u,a[1]*v+b[1]*u+.19,a[2]*v+b[2]*u-.094,
          w,Math.min(a[1]-.31,w*q(4.3,11)));
      }
    }
  }

  // A pointed double lancet with a recessed light, a projecting surround
  // and a second leaf of tracery across the upper pane.
  function lancet(m,w,h,light) {
    const arch=[[-.5,0],[-.5,.694],[-.34,.849],[0,1],[.34,.849],[.5,.694],[.5,0]];
    const p=(i,t,z)=>[w*arch[i][0]*t,h*(.45+(arch[i][1]-.45)*t),z];
    for(let i=0;i<6;i++){
      const c=i%2?frost:rime;
      m.quad(p(i,1,.161),p(i+1,1,.161),p(i+1,1.19,.25),p(i,1.19,.25),c,M.ice);
      m.quad(p(i,1.19,.25),p(i+1,1.19,.25),p(i+1,1.19,-.02),p(i,1.19,-.02),blue,M.ice);
      m.quad(p(i,.83,.03),p(i+1,.83,.03),p(i+1,1,.161),p(i,1,.161),cobalt,M.ice);
      if(i>0&&i<5)m.tri(p(i+1,.83,.03),p(i,.83,.03),[0,h*.45,.03],light,51);
    }
    face(m,0,h*.364,.03,w*.83,h*.576,light,51);
    ledge(m,0,.03,.004,w*1.35,.154,.37,frost,M.ice);
    ledge(m,0,h*.422,.033,w*.085,h*.706,.073,polar,M.metal);
    const jewel=light===gold?0xffb03a:rime;
    m.quad([0,h*.62,.082],[.163*w,h*.761,.082],[0,h*.913,.082],
      [-.163*w,h*.761,.082],jewel,M.light);
    for(const s of both)m.rod([0,h*.73,.061],[s*.414*w,h*.586,.061],.038,.052,polar,M.metal,4);
  }

  function pinnacledHall(m,q,r,h,central=false) {
    const roof=h*.589, n=8, phase=PI/n;
    const z=r*cos(phase), b=r*sin(phase);
    const body=[[-1.171,1.19,cobalt],[.53,1.17,blue],[1.02,1.125,frost],
      [1.71,1,blue],[roof*.48,1,rime],[roof*.509,1.045,frost],[roof*.533,1.061,polar],
      [roof*.55,1,frost],[roof*.763,1,blue],[roof-.94,1,rime],
      [roof-.69,1.093,cobalt],[roof-.31,1.121,rime],[roof,1.161,snow]];
    m.turn(body.map(([y,w,c])=>[y,w*r,c]),n,M.ice,false,false,phase);
    const tiers=[[0,1.16,polar],[.067,1.14,blue],[.163,.873,aquamarine],
      [.412,.613,polar],[.62,.36,blue],[.67,.323,frost],[.69,.351,cobalt],
      [.87,.15,rime],[.984,.025,snow]];
    const folds=tiers.map(([t,l,c])=>Array.from({length:n*2},(_,i)=>{
      const a=phase+i*PI/n, w=r*l*(i%2?.788:1);
      return [cos(a)*w,roof+t*(h-roof),sin(a)*w,i%2?mix(c,cobalt,.48):c];
    }));
    m.skin(folds,M.ice,false);
    m.rod([0,h*.928,0],[0,h,0],.143,.031,gold,M.metal,7,true);
    orb(m,0,h*.958,0,.213,.318,gold,M.light,1,7);
    m.turn([[roof-.577,r*1.126,0x1897c8],[roof-.433,r*1.137,rime]],n,M.light,false,false,phase);
    for(let i=0;i<n;i++){
      const f=m.at(0,0,0,i*TAU/n).at(0,0,z);
      const corner=f.at(b,0,0,phase);
      corner.turn([[0,.166*r,blue],[roof*.31,.129*r,cobalt,0,.122],
        [roof-.924,.101*r,rime],[roof+.54,.154*r,frost],[roof+.72,.142*r,blue],
        [roof+r*.75,.022*r,snow]],5,M.ice,false);
      for(let j=0;j<3;j++){
        const [v,s]=tiers[j], [w,l]=tiers[j+1];
        corner.rod([0,roof+v*(h-roof),r*(s-1)],[0,roof+w*(h-roof),r*(l-1)],
          .104-j*.017,.087-j*.017,frost,M.ice,5);
      }
      const c=(i===0||q()>.43)?gold:0x47bbe5;
      lancet(f.at(0,roof*.599,.019),b*1.076,roof*.283,c);
      lancet(f.at(0,roof*.174,.019),b*.904,roof*.267,central?aquamarine:c);
      ledge(f,0,roof*.548,.015,b*1.941,.158,.154,gold,M.metal);
      if(i<3||i>5){
        for(let l=0;l<5;l++){
          icicle(f,q,b*(l-2)*.339,roof-.076,z*.134,.116,q(.37,1.26));
        }
      }
    }
  }

  function iceGallery(m,q,w) {
    m.box(0,3.614,0,w,7.46,3.96,blue,M.ice);
    m.box(0,7.39,0,w+.26,.336,4.49,snow,M.snow);
    for(let j=-1;j<=1;j++){
      const x=j*w*.296;
      for(const s of both){
        const f=m.at(x,0,s*1.984,s>0?0:PI);
        lancet(f.at(0,1.14,.015),1.196,4.761,j?cobalt:gold);
        crystal(f.at(.911,0,.31),q,.489,8.88,.059);
        icicle(f,q,0,7.286,.18,.16,q(.51,1.42));
      }
    }
    for(let j=-4;j<=4;j++){
      const h=2.706-.211*abs(j);
      m.box(j*w/9,7.508+h*.5,0,w*.102,h,2.974,j%2?polar:rime,M.ice);
      m.box(j*w/9,7.581+h,0,w*.11,.173,3.2,snow,M.snow);
    }
  }

  function iceTorch(m) {
    m.turn([[0,.414,polar],[.22,.412,frost],[.44,.214,rime],[2.43,.134,blue],
      [2.78,.41,frost],[2.917,.384,brass]],6,M.ice,false);
    m.turn([[2.91,.331,amber],[3.42,.373,gold],[3.62,.286,amber]],6,M.light);
    m.turn([[3.61,.451,brass],[3.74,.394,cobalt],[4.12,.038,rime]],6,M.ice,false);
    for(let j=0;j<4;j++)m.at(0,0,0,j*PI/2).box(0,3.24,.342,.053,.774,.064,brass,M.metal);
  }

  function citadel(m,q,world) {
    const f=shelf(m,q,world,20.8,18.48,3.09,true);
    pinnacledHall(f.at(0,0,-3.82),q,4.53,34.94,true);
    for(const s of both){
      pinnacledHall(f.at(s*7.51,0,1.84),q,2.957,25.9);
      pinnacledHall(f.at(s*13.966,0,-.769),q,2.371,18.45);
      iceGallery(f.at(s*10.83,0,.769,s*.394),q,6.39);
      iceGallery(f.at(s*4.44,0,-2.61,-s*.59),q,6.79);
      for(let j=0;j<5;j++){
        const h=q(4.9,10.01)-j*.41;
        crystal(f.at(s*(4.866+j*.965),0,6.318+j*.516),q,.96,h,s*.38);
      }
      for(let j=0;j<3;j++){
        const z=8.96+j*2.623;
        iceTorch(f.at(3.802*s,0,z));
        if(j)f.rod([3.802*s,1.061,z],[3.802*s,1.061,z-2.623],.058,.064,brass,M.metal,6);
      }
    }
    // A real open hall between the towers with a suspended turning rose.
    const porch=f.at(0,0,5.46);
    glacierArch(porch,q,5.24,13.43,1.42,2.23,0);
    porch.box(0,.697,-.833,8.233,1.62,6.55,polar,M.ice);
    porch.box(0,1.57,-.77,8.328,.153,6.72,frost,M.snow);
    stairs(porch.at(0,0,7.69),6.23,1.65,5.2);
    for(const s of both){
      porch.at(s*3.1,1.65,.69).turn([[0,.83,cobalt],[.59,.66,blue],
        [4.8,.348,polar],[7.81,.58,frost],[9.532,.052,rime]],6,M.ice,false);
    }
    // Studded oak doors in the central tower, seen through the vault.
    const door=f.at(0,0,.436);
    door.box(0,3.911,0,4.479,5.491,.457,cobalt,M.ice);
    for(const s of both){
      const leaf=door.at(1.014*s,1.654,.238);
      leaf.box(0,2.273,0,1.991,4.649,.299,0x563028,M.wood);
      for(let j=0;j<7;j++){
        ledge(leaf,(j-3)*.279,2.311,.15,.254,4.633,.072,tint(timber,1+.11*sin(j*4)),M.wood);
      }
      for(const h of [.481,3.983]){
        ledge(leaf,0,h,.224,1.99,.192,.088,brass,M.metal);
        for(let l=-3;l<=3;l++)leaf.rod([l*.267,h,.311],[l*.267,h,.36],.035,.04,gold,M.metal,4,true);
      }
      ring(leaf,-.711*s,1.39,.327,.218,.048,gold,M.metal,0,TAU,10);
    }
    porch.rod([0,11.3,0],[0,13.86,0],.083,.116,brass,M.metal,7);
    ring(porch,0,8.522,0,3.044,.126,brass,M.metal,0,TAU,32);
    const spindle=world.move(porch.at(0,8.522,0),t=>[0,0,0,0,0,t*.284]);
    snowflake(spindle,2.989,true);
    for(let j=0;j<5;j++){
      const x=(j%2?-1:1)*q(4.79,7.44), z=q(10.47,12.07);
      adult(f.at(x,0,z,q(-1.3,1.3)),q(1.53,1.86),[fire,slate,amber,red,polar][j],slate,j%2);
    }
    for(let i=0;i<24;i++){
      const a=i*2.4;
      crystal(m.at(17.91*cos(a),.04,15.92*sin(a),-a),q,q(.57,1.34),q(1.92,5.424),q(.17,1.23));
    }
  }

  function shelter(m,s,color) {
    const rows=[[-.16,1],[.33,.977],[.744,.717],[.957,.39],[1,.124]];
    m.turn(rows.map(([y,w])=>[y*s,w*s,color,0,0,.79]),10,M.fabric);
    for(let i=0;i<6;i++) {
      const a=i*PI/3+PI/6;
      const p=([y,w])=>[cos(a)*w*s,y*s,sin(a)*w*.79*s];
      for(let j=1;j<rows.length;j++)m.rod(p(rows[j-1]),p(rows[j]),.05,.049,slate,M.metal,4);
      m.rod(p(rows[2]),[1.42*s*cos(a),0,1.3*s*sin(a)],.021,.021,gold,M.fabric,4);
    }
    const l=[-.318*s,.024,.809*s],r=[.318*s,.024,.809*s],h=[0,.764*s,.509*s];
    m.tri(l,r,h,shadow,M.fabric);
    for(const a of [l,r])m.rod(a,h,.057,.043,ivory,M.fabric,4);
  }

  function seal(m,s) {
    sweep(m,[[-1.28*s,.131*s,0,.091*s,.179*s,slate],[-.65*s,.28*s,0,.331*s,.394*s],
      [-.23*s,.383*s,0,.447*s,.577*s],[.44*s,.427*s,0,.427*s,.461*s],
      [.727*s,.682*s,0,.279*s,.324*s],[.756*s,.951*s,0,.294*s,.311*s],
      [.983*s,1.07*s,0,.263*s,.259*s],[1.236*s,1.04*s,0,.121*s,.169*s,shell]],steel,M.matte,9);
    for(const t of both){
      m.rod([.417*s,.355*s,.308*s*t],[.798*s,.046*s,.691*s*t],.12*s,.058*s,slate,M.matte,6,true);
      m.rod([-.956*s,.118*s,.042*s*t],[-1.48*s,.067*s,.245*s*t],.086*s,.124*s,slate,M.matte,6,true);
      orb(m,1.097*s,1.1*s,.207*s*t,.048*s,.049*s,hull,M.glass,1,5);
    }
  }

  function capsule(m,world) {
    for(const s of both){
      const x=6.9*s;
      for(const z of [-1.4,1.4]){
        m.rod([x,-.21,z],[x,10.2,0],.17,.094,fire,M.paint,6);
        m.rod([x*1.27,0,z*1.5],[x,9.71,0],.032,.032,slate,M.metal,4);
      }
      for(let j=0;j<4;j++){
        const z=1.4-j*.287;
        m.rod([x,j*2.08,-z],[x,j*2.08,z],.086,.086,amber,M.metal,4);
      }
      m.box(x,9.63,0,1.216,.6,1.27,red,M.paint);
      m.rod([x,10.243,-.31],[x,10.243,.31],.396,.396,steel,M.metal,8,true);
    }
    m.rod([-6.91,10.631,0],[6.91,10.631,0],.061,.061,hull,M.metal,6);
    const f=world.move(m.at(0,10.63,0),t=>[4.72*sin(.419*t),0,0,0,0,.076*cos(.838*t)]);
    for(const s of both)f.rod([s*.64,0,0],[s*.69,-1.718,0],.093,.082,slate,M.metal,5);
    f.box(0,-.076,0,1.73,.266,.521,slate,M.metal);
    f.turn([[-4.34,1.13,red],[-3.97,1.528,fire],[-3.36,1.591,amber],
      [-3.23,1.612,ivory],[-2.116,1.512,shadow],[-1.836,1.446,fire],
      [-1.713,.866,red]],8,M.paint,false);
    for(let j=0;j<8;j++){
      const b=f.at(0,0,0,j*PI/4);
      b.rod([0,-3.35,1.642],[0,-1.872,1.519],.064,.051,ivory,M.paint,5);
    }
  }

  function iceShore(m,q,i,world) {
    const [r,d,h,angle]=[[14.75,11.38,1.9,-.33],[14.65,10.92,1.47,.17],
      [13.61,12.41,2.38,-.16],[14.68,9.24,2.04,.25],[14.97,10.81,1.41,.4]][i];
    const f=shelf(m.at(0,0,0,angle),q,world,r,d,h);
    if(i===0){
      glacierArch(f.at(-1.32,0,-1.466),q,7.44,13.4,2.17,3.719,.94,1);
      shelter(f.at(-2.431,0,3.442,.278),2.22,fire);
      shelter(f.at(3.77,0,3.1,-.162),1.65,amber);
      adult(f.at(.937,0,5.1),1.73,red);
      flag(f.at(6.31,0,4,.236),5.03,2.18,[red,gold,red]);
    }else if(i===1){
      for(const s of both)glacierArch(f.at(4.991*s,0,-1.38,s*.292),q,4.76,s<0?9.147:11.2,1.57,2.738,s*.866);
      seal(f.at(-4.84,0,4.45,-.66),1.27);
      seal(f.at(-1.218,0,5.98,-.19),.77);
      seal(f.at(2.118,0,3.17,-2.712),1.85);
    }else if(i===2){
      glacierArch(f.at(-.824,0,-3.869,.135),q,7.3,12.81,2.27,2.989,-1.41,2);
      capsule(f.at(0,0,3.46),world);
      adult(f.at(4.657,0,5.106,.11),1.67,fire);
      adult(f.at(3.966,0,6.061,-1.122),1.74,amber);
    }else if(i===3){
      glacierArch(f.at(4.33,0,.102,.28),q,5.24,11.42,2.59,3.612,-1.8);
      for(let j=0;j<9;j++){
        crystal(f.at(-5.3-j*.581,0,q(-3.87,3.18)),q,q(1.195,2.46),q(6.8,15.95),q(-2.74,1.42));
      }
      for(let j=0;j<3;j++)iceTorch(f.at(2.16+j*1.77,0,5.715));
    }else{
      glacierArch(f.at(-3.61,0,-1.621,-.395),q,5.68,10.77,1.816,2.51,.74,2);
      const cabin=f.at(5.41,0,.318,.545);
      cabin.box(0,1.91,0,5.14,4.01,4.66,polar,M.metal);
      cabin.box(0,4.14,0,5.54,.56,4.95,snow,M.snow);
      for(const s of both){
        const w=cabin.at(0,0,0,s*PI/2);
        ledge(w,0,2.74,2.561,3.796,1.216,.122,amber,51);
        for(let l=-1;l<=1;l++)ledge(w,l*1.11,2.74,2.682,.091,1.31,.136,shell);
      }
      ledge(cabin,0,1.31,2.324,1.68,2.68,.125,fire,M.paint);
      face(cabin,0,1.86,2.462,.948,.639,shadow,M.glass);
      cabin.rod([0,4,0],[0,9.28,0],.196,.141,slate,M.metal,6);
      const radar=world.move(cabin.at(0,9.229,0),t=>[0,0,0,t*1.636]);
      radar.box(0,.177,0,4.771,.653,.644,shell,M.paint);
      radar.box(0,.24,.347,3.613,.246,.055,red,M.paint);
      flag(cabin.at(-1.79,4.41,1.17,.1),3.12,1.648,[blue,snow,fire]);
      adult(cabin.at(1.31,0,3.051),1.78,amber);
    }
    for(let j=0;j<7;j++){
      const a=j*2.399;
      crystal(f.at(10.726*cos(a),-.52,6.474*sin(a),-a),q,q(.51,1.318),q(1.91,5.53),q(.17,1.326));
    }
    // Wind-scoured snow banks run across the cliff lip on the lee side.
    // Keep an open approach to the tents, seal colony and cable towers.
    for(let j=0;j<12;j++){
      const a=PI*(j/10-.98)+.64*(i%2?1:-1);
      const drift=f.at(.736*r*cos(a),0,.695*d*sin(a),PI/2-a);
      const l=q(.981,1.91), h=q(.197,.86);
      drift.turn([[-.673,l,blue,0,0,.62],[h*.301,l*.892,frost,0,0,.539],
        [h,l*.492,snow,.139,-.223,.516]],6,M.snow);
    }
  }

  atlas.add("ice", {
    main:citadel, shore:iceShore, barrier:iceCrest,
    emblem:m=>snowflake(m.at(0,4.64,0),4.64),
    view:{distance:74,x:-.64}
  });

  // A whale fluke is two swept hydrofoils with a central notch, a rounded
  // leading edge and a much thinner trailing edge. The front is piebald
  // like the exposed underside of a diving humpback. The back is slate.
  function flukes(m,s,detail=1) {
    const metal=detail===2, mat=metal?M.metal:M.paint;
    const dark=metal?0x0b414d:0x182b3c, teal=metal?0x187577:0x365466;
    const light=metal?0xffd184:0xe9f7f5;
    const profile=[
      [0,.438,.816,.142],[.045,.427,.923,.111],[.099,.451,.984,.096],
      [.18,.537,1.015,.084],[.28,.607,1.037,.076],[.39,.672,1.032,.073],
      [.5,.715,1.023,.072],[.61,.774,1.032,.066],[.71,.812,1.047,.061],
      [.812,.866,1.082,.054],[.884,.931,1.119,.043],[.942,1.018,1.159,.032],
      [.982,1.108,1.209,.018],[1,1.223,1.24,.006]
    ];
    const n=metal?18:detail?12:8;
    for(const side of both){
      const samples=detail?profile:profile.filter((a,j)=>j%2===0||j===profile.length-1);
      const rows=samples.map(([u,base,edge,depth],j)=>{
        const lift=.034*side*u+.012*sin(14*u+.8*side)*Math.min(1,u*8);
        const camber=.102*u*u+.058*side*u;
        return Array.from({length:n},(_,i)=>{
          const a=i*TAU/n, f=(1-cos(a))*.5, p=side*sin(a);
          const z=camber+depth*p*(1.17-.52*f)+.024*f;
          const y=base+(edge-base)*f+lift+.009*f*cos(35*u+side);
          const mark=p>.12&&u>.125+.034*sin(16*f+side)&&u<.879-.039*cos(8*f)&&
            f>.172+.087*sin(21*u+side)&&f<.817+.101*sin(31*u+side);
          let c=mark?light:mix(dark,teal,.29+.2*cos(u*18+side)+.3*f);
          if(f>.966)c=metal?0xcd863a:teal;
          return [u*s*side,y*s,z*s,tint(c,.92+.079*cos(5.89*j+a))];
        });
      });
      m.skin(rows,mat);
      const end=rows.at(-1), y=(end[0][1]+end[n/2][1])*.5;
      m.cap(end,[side*s,y,(end[0][2]+end[n/2][2])*.5,teal],mat);
      if(!metal)continue;
      // The museum bronze is made in panels. Thin raised seams follow
      // the leading edge and engraved stars trace the darker tip marks.
      for(let j=1;j<rows.length;j++){
        m.rod(rows[j-1][0],rows[j][0],.092,.088,brass,M.metal,6);
        m.rod(rows[j-1][n/2],rows[j][n/2],.093,.082,gold,M.paint,5);
      }
      const q=stream(11784+side);
      for(let j=0;j<20;j++){
        const a=rows[3+j%8][side>0?4+(j%3):n-4-(j%3)];
        const r=q(.039,.157);
        orb(m,a[0]+q(-.168,.168),a[1]+q(-.221,.221),a[2]+.025,r,r,teal,mat,.63,5);
      }
    }
    const root=[[0,.257,dark,0,-.153,1.31],[.091,.222,teal,-.012,-.082,1.252],
      [.231,.149,dark,-.023,-.026,1.19],[.367,.121,dark,-.012,-.009,1.13],
      [.49,.173,teal,0,.002,.818],[.61,.271,dark,0,.014,.298]];
    m.turn(root.map(([h,w,c,x,z,d])=>[s*h,s*w,c,s*x,s*z,d]),n,mat);
    if(metal){
      for(const side of both){
        sweep(m,[[.17*side*s,0,.063*s,.114],[.128*s*side,.112*s,.101*s,.129],
          [.062*s*side,.226*s,.14*s,.113],[.051*s*side,.323*s,.117*s,.119],
          [.101*s*side,.44*s,.128*s,.117]],gold,M.metal,6);
      }
    }
  }

  function whaleTail(m){
    m.turn([[0,2.4,cobalt],[.51,2.97,blue],[1.09,2.57,rime],[1.21,2.057,frost]],12,M.ice,false);
    flukes(m.at(0,.733,0),5.273);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const f=m.at(0,0,0,a);
      f.turn([[.58,.65,rime,0,2.071],[1.361,.557,frost,0,1.931],
        [1.971+.43*sin(i*1.852),.053,snow,0,2.64]],5,M.ice,false);
    }
  }

  function humpback(m) {
    // Anatomical side profile including the arched back, ventral grooves,
    // a small hooked dorsal fin and long tapered pectorals below the jaw.
    const sections=[[-4.87,3.291,.151,.30],[-4.7,3.226,.484,.694],[-4.12,3.096,.918,.998],
      [-3.34,3.076,1.214,1.291],[-2.273,3.104,1.449,1.427],[-1.11,3.073,1.599,1.536],
      [.148,3.062,1.331,1.31],[1.087,3.122,1.036,1.0],[1.962,3.286,.734,.676],
      [2.695,3.73,.442,.422],[3.102,4.211,.327,.278]];
    const rows=sections.map(([x,y,h,r],i)=>Array.from({length:16},(_,j)=>{
      const a=j*PI/8;
      const f=cos(a);
      return [x,y-h*f,r*sin(a),f>(i<8?.23:.53)?shell:f>-.12?slate:0x386077];
    }));
    m.skin(rows,M.paint);
    m.cap(rows[0],[-4.91,3.29,0,slate],M.paint,true);
    for(const side of both){
      const jaw=rows.slice(0,5).map(a=>[...a[side>0?4:12].slice(0,3),.054]);
      sweep(m,jaw,0x101c27,M.matte,5);
      const z=side*1.416;
      orb(m,-2.36,3.288,z,.152,.154,hull,M.glass,.711,6);
      orb(m,-2.41,3.323,z*1.062,.049,.048,snow,M.light,1,5);
      sweep(m,[[-1.51,2.992,1.316*side,.247,.188],[-1.184,2.562,1.669*side,.374,.169],
        [-.698,1.741,1.817*side,.401,.143,shell],[.04,1.061,1.961*side,.302,.117,shell],
        [.692,.644,2.217*side,.134,.097,shell],[1.119,.49,2.488*side,.046,.054,shell]],steel,M.paint,7);
    }
    for(const j of [1,2,3,13,14,15]){
      const path=rows.slice(1,7).map(a=>[...a[j].slice(0,3),.032]);
      sweep(m,path,steel,M.matte,4);
    }
    sweep(m,[[.399,4.161,0,.44,.176],[.768,4.54,0,.301,.106],[1.35,4.714,0,.041,.046]],slate,M.paint,7);
    flukes(m.at(3.045,3.944,0,.74),1.713,0);
    for(const s of both){
      sweep(m,[[-2.04,4.392,0,.126],[-2.043+s*.069,5.206,.089*s,.163],
        [-2.114+s*.42,5.91,.197*s,.256],[-2.14+s*1.098,6.163,.321*s,.197],
        [-2.131+s*1.604,5.891,.39*s,.032]],rime,M.ice,6);
      orb(m,-2.15+s*1.224,5.477,.301*s,.084,.173,snow,M.ice,1,5);
    }
  }

  // Vertebrae have separate neural spines and transverse processes. Paired
  // ribs curl down from their articulations, with a shorter trailing pair.
  function ribs(m,n,r,spacing) {
    for(let i=0;i<n;i++){
      const t=i/(n-1), x=(t-.5)*(n-1)*spacing;
      const h=r*(.941+.11*sin(t*PI)-.224*t*t), w=r*(.46+.16*sin(PI*t)-.181*t*t);
      const y=h-.149*cos(4*t), z=.419*sin(4*t);
      m.rod([x-.52*spacing,y,z],[x+.52*spacing,y-.072*t,z],.081*r,.084*r,bone,M.matte,7,true);
      m.rod([x,y+.027*r,z],[x+.26*spacing,y+.202*r,z],.056*r,.027*r,ivory,M.matte,5,true);
      for(const s of both){
        const f=m.at(x,0,z,-s*PI/2);
        const b=r*(.043-.008*t);
        m.rod([x,y,z],[x,y-.026*r,z+s*w*.41],.047*r,.029*r,0xc2a079,M.matte,5,true);
        sweep(f,[[-.112*w,y,b*.122,1.091*b,b*1.12,0xb4926d],[-.486*w,y-.033*h,0,b*.881],
          [-.85*w,y-.156*h,0,b*.966],[-.997*w,y-.361*h,.046*r*s,b],
          [-.932*w,y-.646*h,.078*r*s,.79*b],[-.717*w,y-.857*h,.103*r*s,.711*b],
          [-.448*w,y-h-.126,.119*r*s,.38*b]],bone,M.matte,6);
      }
    }
  }

  function gull(m,size) {
    const s=size;
    sweep(m,[[0,.013,0,.056*s],[.064*s,.047*s,.012*s,.13*s],[.103*s,.119*s,0,.083*s]],shell,M.matte,5);
    m.rod([0,.09*s,.079*s],[0,.069*s,.271*s],s*.037,s*.013,amber,M.matte,4);
    for(const t of both){
      sweep(m,[[0,.06*s,0,.104*s,.197*s],[.271*s*t,.196*s,-.013*s,.089*s,.218*s],
        [.554*s*t,.259*s,-.039*s,.062*s,.174*s],[.817*s*t,.141*s,-.082*s,.041*s,.091*s,steel],
        [s*t,.063*s,-.206*s,.013*s,.016*s,hull]],shell,M.matte,5);
    }
  }

  function railing(m,w,n) {
    for(let i=0;i<=n;i++)m.rod([w*(i/n-.5),0,0],[w*(i/n-.5),1.219,0],.063,.052,slate,M.metal,5);
    for(const h of [.46,.866,1.236]){
      const r=h>1?.067:.031;
      m.rod([-w*.5,h,0],[w*.5,h,0],r,r,h>1?cedar:steel,M.metal,5,true);
    }
  }

  // Whale-watch launch. Raked stem and chines are continuous from the
  // transom to the bow. Each passenger moves with the vessel's own frame.
  function launch(m,world) {
    const boat=world.move(m,t=>[.102*sin(.47*t),0,.068*cos(.773*t),.046*sin(.38*t)],
      {beam:3.64,length:10.73,draft:.67});
    const stations=[[-5.131,.774],[-4.36,.931],[-2.8,1.024],[-.31,1.072],[1.394,1.031],
      [2.78,.864],[3.951,.609],[4.914,.286],[5.49,.018]];
    const water=[[-1.42,.43,slate],[-.14,.877,hull],[.104,.901,ivory],[.243,.911,red],
      [.958,1,red],[1.094,1.026,shell],[1.173,1.041,hull],[1.339,.992,slate]];
    const rows=water.map(([y,w,c])=>both.flatMap(s=>(s<0?stations.slice().reverse():stations).map(([z,e])=>{
      const bow=Math.max(0,z*.186);
      return [s*1.75*w*e,y+bow*bow*.448,z+Math.min(0,y)*bow*.797,c];
    })));
    boat.skin(rows,M.paint,false);
    boat.cap(rows.at(-1),[0,1.339,0,steel],M.metal);
    boat.box(0,1.916,.947,2.526,1.172,4.236,shell,M.paint);
    boat.box(0,2.98,.643,2.426,1.249,3.151,ivory,M.paint);
    boat.box(0,3.719,.663,2.808,.274,3.59,red,M.paint);
    boat.box(0,3.867,.664,2.916,.064,3.681,shell,M.paint);
    for(const side of both){
      const f=boat.at(side*1.224,0,.621,side*PI/2);
      for(let j=-1;j<=1;j++){
        ledge(f,j*.94,3.031,0,.892,.932,.066,shadow,M.glass);
        ledge(f,j*.94,2.976,.067,.89,.053,.041,steel,M.metal);
      }
      const a=boat.at(0,0,side>0?2.232:-.942,side>0?0:PI);
      for(const l of both)ledge(a,l*.55,3.064,.014,1.015,.873,.034,shadow,M.glass);
      boat.rod([1.37*side,3.824,.39],[1.37*side,4.021,.39],.147,.118,side>0?0x00b68b:red,M.light,6,true);
      for(let i=1;i<stations.length;i++){
        const rail=([z,w],v)=>[side*w*1.761,1.331+.445*Math.pow(Math.max(0,z*.181),2)+v,z];
        const e=stations[i];
        boat.rod(rail(e,0),rail(e,.904),.038,.036,steel,M.metal,4);
        boat.rod(rail(stations[i-1],.904),rail(e,.904),.041,.039,shell,M.metal,5);
      }
      ring(f,-.318,1.854,.17,.431,.091,fire,M.paint,0,TAU,13);
      adult(boat.at(.622*side,1.382,-2.681,.742*side),1.741,side>0?amber:blue);
      orb(boat,1.91*side,.977,1.188,.176,.394,slate,M.matte,1,6);
    }
    boat.rod([0,3.893,.24],[0,6.176,.021],.064,.049,slate,M.metal,5);
    boat.box(0,4.833,.193,1.578,.242,.329,shell,M.metal);
    boat.box(0,5.63,.092,.979,.053,.052,steel,M.metal);
    orb(boat,0,6.172,.019,.098,.147,ivory,M.light,1,6);
    boat.box(0,1.741,-4.43,2.244,.652,.819,cedar,M.wood);
    for(const s of both)boat.box(.728*s,.562,-5.34,.737,1.037,.616,slate,M.metal);
  }

  function museumPier(m,q,world) {
    const w=16.763,d=10.892,h=2.631;
    for(let j=-4;j<=4;j++){
      const x=j*4;
      for(let l=-3;l<=3;l++){
        const z=l*3.437;
        const f=m.at(x,0,z);
        f.rod([0,-3.416,0],[0,h-.136,0],.276,.249,timber,M.wood,7);
        if(abs(l)<3&&abs(j)<4)continue;
        f.rod([0,-1.521,0],[0,.666,0],.284,.276,0x354346,M.wood,7);
        f.rod([0,1.683,0],[0,1.84,0],.27,.271,steel,M.metal,7);
        world.circle(f,.64);
        if(j<4&&abs(l)===3){
          f.rod([.135,.379,0],[3.818,2.283,0],.103,.123,timber,M.wood,5);
          f.rod([3.818,.412,.16],[.161,2.269,.16],.116,.114,cedar,M.wood,5);
        }
      }
      m.box(x,2.147,0,.454,.419,2*d-.226,timber,M.wood);
    }
    m.box(0,h-.238,0,2*w,.423,2*d,0x4b3225,M.wood);
    for(let i=0;i<99;i++){
      const a=w*(i*2/99-1),b=a+.332;
      m.quad([a,h,d],[b,h,d],[b,h,-d],[a,h,-d],tint(0xb3825b,q(.77,1.12)),M.wood);
    }
    const deck=m.at(0,h,0);
    for(let i=0;i<4;i++){
      const side=i%2, f=deck.at(0,0,0,i*PI/2).at(0,0,side?w:d), len=side?d:w;
      f.box(0,-.191,0,2*len,.344,.143,cedar,M.wood);
      f.box(0,-.41,.03,2*len,.114,.166,slate,M.metal);
      if(i)railing(f.at(0,0,-.176),2*len-.341,side?9:14);
      else{
        railing(f.at(-8.1,0,-.176),16.876,9);
        railing(f.at(13.13,0,-.176),6.789,4);
      }
    }
    for(const x of [-14,-8,-2,2,9,14]){
      const f=deck.at(x,0,d);
      f.rod([0,-.163,-.317],[0,.397,-.317],.138,.118,slate,M.metal,7);
      f.rod([-.226,.355,-.317],[.237,.355,-.317],.072,.076,steel,M.metal,6,true);
      ring(f,0,-1.1,.195,.487,.146,hull,M.matte,0,TAU,11);
      for(const s of both)f.rod([.147*s,-.21,.039],[.21*s,-.682,.182],.043,.034,bone,M.fabric,4);
    }
    deck.ladder(5.41,d+.161,-3.08,.054,amber);
    return deck;
  }

  // The roof is built like an upturned boat, with continuous transverse
  // laminations, overhanging copper seams and exposed end-grain on the ribs.
  function boathouse(m,q) {
    const n=20, w=14.45, d=6.997;
    const roof=(x,z)=>6.647+6.84*(1-.83*(x/w)**2)+.368*cos(z*.294+x*.118);
    const p=(x,z,h)=>[x,roof(x,z)+h,z];
    for(let i=0;i<10;i++){
      const a=i*1.562-7.81,b=a+1.562;
      for(let j=0;j<n;j++){
        const x=(j/n-.5)*30.367,y=x+30.367/n;
        const c=tint(0x207c76,q(.816,1.034));
        m.quad(p(x,a,.41),p(x,b,.41),p(y,b,.41),p(y,a,.41),c,M.metal);
        m.quad(p(x,a,0),p(y,a,0),p(y,b,0),p(x,b,0),timber,M.wood);
        if(!j)m.quad(p(x,a,0),p(x,b,0),p(x,b,.41),p(x,a,.41),cedar,M.wood);
        if(j===n-1)m.quad(p(y,a,0),p(y,a,.41),p(y,b,.41),p(y,b,0),cedar,M.wood);
        m.rod(p(x,a,.412),p(y,a,.412),.079,.078,0x4ca391,M.metal,4);
        if(!i||i===9){
          const z=i===9?b:a;
          m.quad(p(x,z,0),p(y,z,0),p(y,z,.41),p(x,z,.41),cedar,M.wood);
          m.rod(p(x,z,.012),p(y,z,.012),.202,.202,0x9b4726,M.wood,6);
        }
      }
      for(const s of both){
        const x=w*s,c=i%2?0xa64e27:0xd68143;
        m.quad([x,0,a],[x,0,b],p(x,b,0),p(x,a,0),c,M.wood);
        m.rod([x,-.09,a],p(x,a,.117),.163,.169,timber,M.wood,5);
        const f=m.at(x,0,a+.806,s*PI/2);
        for(const y of [2.4,5.686]){
          ledge(f,0,y,.006,1.176,1.814,.093,ivory,M.paint);
          ledge(f,0,y,.107,.991,1.583,.082,shadow,M.glass);
          ledge(f,0,y+.112,.19,1.043,.088,.058,cedar,M.wood);
        }
      }
    }
    for(const s of both){
      const f=m.at(0,0,s*d,s===-1?PI:0);
      for(let j=0;j<n;j++){
        const x=(j/n-.5)*2*w, y=x+2*w/n;
        const c=tint(j%3?0x10425b:0x2d6878,q(.76,1.12));
        const top=u=>roof(u*s,d*s);
        f.quad([x,0,0],[y,0,0],[y,top(y),0],[x,top(x),0],c,j%3?51:M.glass);
        const center=(x+y)/2, side=j<4||j>15;
        if(side){
          for(let l=0;l<11;l++){
            ledge(f,center,.164+l*.325,.06,2*w/n-.026,.303,.096,tint(cedar,q(.774,1.102)),M.wood);
          }
          f.rod([center,2.14,.136],[center,2.14,.21],.517,.517,brass,M.metal,11,true);
          f.rod([center,2.14,.207],[center,2.14,.24],.417,.421,shadow,M.glass,11,true);
        }
        for(let l=1;l<4;l++){
          const a=top(x)*l/4,b=top(y)*l/4;
          f.rod([x,a,.062],[y,b,.062],.054,.057,ivory,M.metal,4);
        }
        if(j%2){
          f.rod([x,0,.048],[x,top(x),.048],.072,.072,slate,M.metal,4);
          continue;
        }
        const u=x*1.064, h=top(x);
        const rib=[[x,-.1,.19,.272],[x*1.018,h*.512,.243,.211],
          [u,h*.811,.614,.214],[u,h-.11,.819,.278]];
        sweep(f,rib,0xbe6b31,M.wood,6);
        f.box(x,.349,.221,.656,.719,.622,slate,M.metal);
      }
      f.box(0,3.8,.296,2*w,.368,.519,cedar,M.wood);
      f.box(0,4.118,.302,2*w,.159,.593,ivory,M.paint);
      // The entrance and its canopy follow the central bay.
      for(let j=-1;j<=1;j++){
        const x=j*1.673;
        ledge(f,x,1.814,.061,1.662,3.644,.36,slate,M.metal);
        ledge(f,x,1.816,.424,1.516,3.422,.103,0x237981,M.glass);
        ledge(f,x,1.168,.527,1.512,.128,.071,brass,M.metal);
        ledge(f,x+.52,1.61,.532,.064,.807,.145,ivory,M.metal);
      }
      f.box(0,3.911,1.477,8.314,.28,2.99,0x1d6965,M.metal);
      for(const sign of both){
        const x=sign*3.517;
        f.rod([x,0,2.544],[x,3.914,2.544],.124,.129,brass,M.metal,6);
        f.rod([x,3.987,2.64],[x,5.866,.271],.049,.039,steel,M.metal,5);
        f.box(x,3.698,1.21,.809,.116,.71,gold,M.light);
      }
    }
    const front=m.at(0,0,d);
    front.box(0,7.672,.71,16.33,2.381,.493,0x102e3e,M.paint);
    for(const s of both){
      front.box(0,7.672+s*1.13,.947,16.123,.133,.103,brass,M.metal);
      const f=front.at(s*11.26,6.961,.318);
      ring(f,0,0,0,1.657,.153,ivory,M.paint,0,TAU,22);
      ring(f,0,0,0,.378,.132,brass,M.metal,0,TAU,10);
      for(let l=0;l<8;l++){
        const a=l*PI/4;
        f.rod([.39*cos(a),.39*sin(a),0],[1.731*cos(a),1.731*sin(a),0],.064,.081,cedar,M.wood,5);
      }
    }
    relief(front.at(.09,6.939,.967),"WHALE BAY",1.497,ivory,M.paint,1.043);
    for(const s of both){
      const g=front.at(s*9.169,0,1.296);
      g.box(0,4.061,0,9.114,.378,2.764,timber,M.wood);
      railing(g.at(0,4.253,1.191),9.065,8);
      for(const x of [-3,0,3]){
        g.rod([x,.631,-.961],[x,4.047,1.123],.141,.163,timber,M.wood,6);
      }
      adult(g.at(-1.169,4.267,.29),1.726,s>0?red:amber);
      adult(g.at(1.476,4.267,.521,-.169),1.867,s>0?blue:shell);
    }
  }

  // An articulated cetacean skeleton hangs in the clerestory. Its lower
  // jaws close in on the rostrum, while the vertebrae taper into the tail.
  function specimen(m) {
    const f=m.at(-1.447,9.441,2.214);
    ribs(f,11,2.236,.497);
    const centers=[];
    for(let i=0;i<13;i++){
      const u=i/12, x=2.811+u*5.829;
      const y=1.647-.819*sin(u*3.073)-.318*u;
      centers.push([x,y,.419*sin(4+3.717*u),.223-.114*u]);
    }
    for(let j=1;j<centers.length;j++){
      const a=centers[j-1],b=centers[j],r=a[3];
      f.rod(a,b,r,.91*r,0xcbbb99,M.matte,7,true);
      f.rod(a,[a[0]+.084,a[1]+.184*r,a[2]],r*1.211,r*1.319,ivory,M.matte,6,true);
      f.rod(a,[a[0]+.214,a[1]+r*2.821,a[2]],.606*r,.211*r,bone,M.matte,5,true);
    }
    for(const s of both){
      sweep(f,[[-2.413,1.923,0,.32,.377],[-2.758,2.019,s*.501,.46,.467],
        [-3.34,1.779,s*.644,.386,.297],[-4.076,1.513,s*.561,.241,.287],
        [-5.081,1.051,s*.272,.118,.181],[-5.631,.876,s*.133,.084,.127]],bone,M.matte);
      sweep(f,[[-2.626,1.813,s*.543,.226],[-2.776,.833,s*.656,.133],
        [-3.549,.457,s*.699,.128],[-4.812,.535,s*.443,.113],[-5.636,.792,s*.087,.072]],ivory,M.matte);
      const arm=[[-1.972,1.451,s*1.149,.226],[-1.671,.887,s*1.184,.154],
        [-.918,.456,s*1.211,.107],[-.264,.202,s*1.028,.055]];
      for(let j=1;j<arm.length;j++)f.rod(arm[j-1],arm[j],arm[j-1][3],arm[j][3],bone,M.matte,6,true);
    }
    for(const [x,y,z] of [[-3.137,1.951,.303],[1.133,2.013,0],centers[9]]){
      const end=[x,3.546-.027*(x-1.447)**2,.077];
      f.rod([x,end[1],-2.283],end,.109,.094,cedar,M.wood,6,true);
      f.rod([x,end[1]-.843,-2.246],end,.068,.074,brass,M.metal,5);
      f.rod([x,y,z],end,.036,.034,slate,M.metal,4);
      f.rod(end,[x,end[1]-.238,-.201],.118,.141,amber,M.light,5,true);
    }
  }

  function museum(m,q,world) {
    const deck=museumPier(m,q,world), hall=deck.at(0,0,-.725);
    boathouse(hall,q);
    specimen(hall.at(0,0,6.994));
    const crest=hall.at(-.444,13.269,-.499,.103);
    crest.turn([[-1.821,4.441,slate],[.58,4.071,0x155456],[.751,4.194,brass],
      [1.124,3.88,0x18605e],[1.379,3.736,gold]],22,M.metal);
    flukes(crest.at(0,.873,0),13.372,2);
    for(const s of both){
      const mast=deck.at(s*15.361,0,7.177,.107*s);
      flag(mast,12.12,3.174,s<0?[red,ivory,red]:[blue,ivory,blue]);
      for(const z of [-3,2]){
        mast.rod([0,.021,z],[0,9.734,.011],.043,.038,ivory,M.fabric,4);
      }
    }
    for(let j=0;j<7;j++){
      const x=[-13.124,-11.944,-5.469,-4.131,.644,1.833,7.191][j];
      adult(deck.at(x,0,q(8.119,9.973),q(-2,1.3)),q(1.61,1.852),
        [gold,slate,fire,red,rime,blue,cedar][j],slate,j%2?1:-1);
    }
    launch(m.at(4.683,0,14.627,PI/2-.127),world);
    const flock=world.move(m.at(0,0,.163),t=>[15.011*sin(.281*t),20.193+1.101*sin(.631*t),
      11.736*cos(.281*t),PI/2+.281*t,0,-.192]);
    gull(flock,1.319);
    gull(flock.at(1.9,-1.311,-2.16,-.16),.918);
    gull(flock.at(-1.758,.378,-2.961,.118),1.18);
  }

  // Tide-cut slate skerries with rusty iron seams and a grassy crown.
  function skerry(m,q,world,r,d,h) {
    const n=31;
    const edge=Array.from({length:n},(_,i)=>{
      const a=i*TAU/n+q(-.03,.03);
      const f=.942+.038*sin(4*a)+q(-.046,.034);
      return [f*r*cos(a),f*d*sin(a),.071*sin(a)+q(-.044,.039),q(.76,1.128)];
    });
    const layers=[[-4,.914,slate],[.018,.993,0x354046],[.197*h,.945,0x576369],
      [.314*h,.978,0x806252],[.377*h,.968,0x56545a],[.72*h,.953,0x71706d],
      [.814*h,.916,0x9b816e],[.916*h,.873,0x775541],[h,.809,0x879144]];
    const rings=layers.map(([y,w,c],j)=>edge.map(([x,z,dip,s])=>{
      const v=w+(j===2?-.23*dip:.08*dip);
      return [x*v,y+(j<2||j===8?0:h*dip),z*v,tint(c,s)];
    }));
    m.skin(rings.slice(0,-1),M.rock,false);
    m.skin(rings.slice(-2),turf);
    m.cap(rings.at(-1),[0,h,0,0x829146],turf);
    world.shoreline(m,rings[1],r,1);
    for(let i=0;i<16;i++){
      const a=i*2.399, x=cos(a), z=sin(a), w=q(.642,1.552),u=q(.413,.954)*h;
      const f=m.at(r*.899*x,-.23,d*.899*z,a);
      f.turn([[-2,w,slate],[u*.42,w*1.163,0x605958],[u*.93,w*.787,0x827b75,.17],
        [u,w*.647,i%3?0x989461:0x949399]],6,rubble,false);
    }
    return m.at(0,h,0);
  }

  function spruce(m,q,h) {
    m.rod([0,-.253,0],[.143,h,0],h*.034,h*.004,timber,M.wood,5);
    for(let i=0;i<7;i++){
      const y=h*(.123+.118*i), w=h*(.217-.021*i);
      const c=i%2?0x2d5944:0x214737;
      const top=y+h*(.329-.016*i);
      const rows=[[y,w,c],[y+h*.043,w*.881,0x46725a],[top,w*.073,0x598263]].map(([u,r,k])=>
        Array.from({length:7},(_,j)=>{
          const a=j*TAU/7+i*2.4,f=r*q(.71,1.241);
          return [f*cos(a)+.143*i/6,u+q(-.161,.031)*r,f*sin(a),tint(k,q(.74,1.19))];
        }));
      m.skin(rows,50,false);
    }
  }

  function lighthouse(m,world) {
    m.turn([[-.316,2.52,slate],[.61,2.41,steel],[.872,2.271,ivory],[7.365,1.632,shell],
      [7.481,1.603,red],[9.727,1.392,red],[9.976,1.719,ivory],[10.23,1.964,slate]],10,ashlar,false);
    m.turn([[10.214,1.367,slate],[10.562,1.347,steel],[10.729,1.289,slate],
      [12.361,1.29,gold],[12.592,1.53,red],[13.486,.241,red]],10,M.metal,false);
    for(let j=0;j<10;j++){
      const f=m.at(0,0,0,j*PI/5);
      f.rod([0,10.167,1.821],[0,11.316,1.821],.042,.042,slate,M.metal,4);
      f.rod([0,11.321,1.821],[1.069,11.321,1.473],.064,.061,slate,M.metal,4);
      f.rod([0,10.721,1.289],[0,12.363,1.289],.07,.062,slate,M.metal,4);
      if(j%2===0)ledge(f,0,5.291,1.879,.673,1.101,.113,shadow,M.glass);
    }
    const beam=world.move(m.at(0,11.57,0),t=>[0,0,0,t*1.25]);
    for(const s of both)beam.rod([0,0,0],[0,0,s*1.364],.62,.559,amber,M.light,9,true);
    ledge(m,0,1.437,2.195,1.127,2.876,.171,slate,M.wood);
    ledge(m,0,1.68,2.378,.716,.741,.018,amber,51);
  }

  function jaw(m,r) {
    for(const s of both){
      sweep(m,[[.114*s*r,.074*r,0,.103*r,.142*r,0xc0ad8e],
        [.276*s*r,.112*r,.094*r,.133*r,.112*r],[.328*s*r,.212*r,.081*r,.079*r],
        [.271*s*r,.496*r,.041*r,.057*r],[.158*s*r,.78*r,.024*r,.038*r],
        [.004*s*r,r,.016*r,.027*r]],ivory,M.matte,8);
    }
  }

  function lookout(m) {
    m.box(0,1.811,0,5.597,3.713,4.267,red,M.wood);
    for(const s of both){
      const f=m.at(0,0,s*2.153,s>0?0:PI);
      f.tri([-2.8,3.619,0],[2.8,3.619,0],[0,6.32,0],red,M.wood);
      f.rod([-2.884,3.602,.119],[0,6.451,.119],.128,.128,shell,M.paint,5);
      f.rod([2.884,3.602,.119],[0,6.451,.119],.128,.128,shell,M.paint,5);
      f.rod([0,4.506,0],[0,4.506,.126],.446,.446,ivory,M.metal,10,true);
      f.rod([0,4.506,.131],[0,4.506,.163],.377,.377,shadow,M.glass,10,true);
      m.quad([3.061*s,3.599,-2.432],[0,6.414,-2.432],[0,6.414,2.432],[3.061*s,3.599,2.432],slate,M.metal);
      const side=m.at(2.799*s,0,0,s*PI/2);
      for(const x of [-1.1,1.1]){
        ledge(side,x,2.141,.017,1.411,1.549,.099,ivory);
        ledge(side,x,2.141,.119,1.239,1.376,.051,shadow,M.glass);
        ledge(side,x,2.141,.171,.095,1.366,.063,shell);
      }
      for(let j=0;j<8;j++){
        const x=s*(.961+j*.241);
        ledge(f,x,1.801,0,.043,3.615,.084,0xdf4233,M.wood);
      }
      ledge(f,0,1.296,.01,1.55,2.61,.111,ivory);
      ledge(f,0,1.234,.137,1.326,2.469,.056,shadow,M.wood);
      ledge(f,0,1.65,.204,.994,.772,.049,gold,51);
    }
    m.box(1.43,5.827,-.866,.587,2.043,.623,timber,rubble);
  }

  function wrack(m,q,r,d,phase) {
    // Lichen-stained boulders and marram settle in different patches on
    // top of the skerries, following the edge rather than a square grid.
    for(let j=0;j<9;j++){
      const a=phase+j*2.399+q(-.23,.23), w=q(.382,.912), h=q(.246,.837);
      const b=m.at(.695*r*cos(a),0,.686*d*sin(a),.83-a);
      b.turn([[-.669,w,slate],[h*.393,w*.904,0x806759,.043,.019,.841],
        [h,w*.59,0x9ea14f,.131,.164,.72]],5,rubble,false);
      for(let l=0;l<7;l++){
        const x=q(-.644,.291)-w*.826,z=q(-.672,.173),h=q(.312,.875);
        const tip=[x+.29,h,z+q(-.42,.129)];
        b.tri([x-.156,-.113,z],[x+.146,-.113,z+.12],tip,
          tint(0xccad51,q(.541,1.1)),50);
      }
    }
  }

  function whaleShore(m,q,i,world) {
    const [r,d,h,a]=[[14.87,10.39,3.312,.21],[14.58,11.22,2.39,-.31],[14.17,8.48,1.473,.16],
      [14.61,11.31,2.361,.26],[13.91,12.59,4.45,-.54]][i];
    const site=m.at(0,0,0,a);
    const f=skerry(site,q,world,r,d,h);
    if(i===0){
      const k=f.at(-1.424,0,.149,.143);
      ribs(k,11,6.772,1.143);
      for(const s of both){
        sweep(k,[[5.67,.318,s*1.744,.438],[6.218,.593,s*2.139,.626],
          [7.63,.917,s*1.736,.429],[9.211,.645,s*1.067,.323],
          [10.686,.152,s*.319,.237]],bone,M.matte,6);
      }
      spruce(f.at(-7.661,0,-2.916),q,11.183);
      spruce(f.at(-4.937,0,-4.967),q,7.416);
      adult(f.at(3.127,0,4.711,PI),1.817,fire);
      adult(f.at(4.451,0,4.715,PI),1.662,rime);
    }else if(i===1){
      lighthouse(f.at(-4.536,0,-.616),world);
      ribs(f.at(4.051,0,1.16,.486),6,4.746,1.033);
      flag(f.at(-1.37,0,4.028),5.18,2.228,[red,ivory,red]);
      adult(f.at(-3.33,0,3.119),1.74,amber);
      for(let j=0;j<3;j++)spruce(f.at(1.193+j*2.117,0,-4.713),q,q(6.39,9.17));
    }else if(i===2){
      ribs(f.at(-3.47,0,-1.013,-.118),8,4.669,1.131);
      seal(f.at(4.514,0,2.221,-.717),1.431);
      seal(f.at(6.119,0,.562,-.511),.948);
      const dive=world.move(site.at(.48,0,10.72),t=>{
        const u=.764*t;
        return [.491*sin(u),1.627*cos(u)-1.671,.626*cos(u),.124*sin(u),.117*cos(u),.061*sin(u)];
      });
      flukes(dive,5.39);
      world.circle(site.at(.48,0,10.72),1.393);
      spruce(f.at(-8.931,0,-.54),q,7.978);
    }else if(i===3){
      ribs(f.at(-5.641,0,-1.073,.269),5,4.341,1.086);
      jaw(f.at(-.693,0,3.759,.183),9.164);
      lookout(f.at(4.327,0,-1.539,-.221));
      for(let j=0;j<3;j++)spruce(f.at(-1.56+j*3.47,0,-5.923),q,8.523+q(-1,4));
      adult(f.at(2.149,0,4.229),1.721,red);
    }else{
      ribs(f.at(1.266,0,.537,-.19),8,5.924,1.262);
      for(let j=0;j<6;j++){
        const x=1.337*j-8.433;
        spruce(f.at(x,0,-4.552+q(-1.303,1.712)),q,q(6.469,13.11));
      }
      shelter(f.at(-6.026,0,2.96,.144),2.447,red);
      adult(f.at(-4.971,0,5.327,.148),1.676,amber);
      const birds=world.move(site,t=>[8.91*sin(.643*t),12.614+1.131*sin(t),6.411*cos(.643*t),.643*t+PI/2,0,-.264]);
      gull(birds,1.647);
      gull(birds.at(-1.715,-.791,-1.42),1.216);
    }
    wrack(f,q,r,d,.724*i);
  }

  atlas.add("whaling", {
    main:museum, shore:whaleShore, barrier:whaleTail, emblem:humpback,
    view:{distance:69,x:-1.07}
  });
})();
